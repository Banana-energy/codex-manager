use std::collections::BTreeSet;
use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde_json::Value;
use toml_edit::DocumentMut;

const DEFAULT_PROVIDER: &str = "openai";

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CurrentProvider {
    pub provider: String,
    pub implicit: bool,
}

pub fn default_codex_home() -> Result<PathBuf, String> {
    dirs::home_dir()
        .map(|home| home.join(".codex"))
        .ok_or_else(|| "Cannot find home directory".to_string())
}

pub fn codex_config_path(codex_home: Option<PathBuf>) -> Result<PathBuf, String> {
    let codex_home = match codex_home {
        Some(codex_home) => codex_home,
        None => default_codex_home()?,
    };

    Ok(codex_home.join("config.toml"))
}

pub fn read_config_text(config_path: &Path) -> Result<String, String> {
    fs::read_to_string(config_path).map_err(|error| error.to_string())
}

pub fn write_config_text(config_path: &Path, config_text: &str) -> Result<(), String> {
    fs::write(config_path, config_text).map_err(|error| error.to_string())
}

pub fn prepare_provider_live_config(settings_config: &Value) -> Result<String, String> {
    let config = settings_config
        .get("config")
        .and_then(|value| value.as_str())
        .ok_or_else(|| "Codex provider settingsConfig.config is required".to_string())?;

    // 写入 live config 前先按 TOML 验证片段，避免把无效 provider 配置落到用户的 config.toml。
    config
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;

    Ok(config.to_string())
}

pub fn read_current_provider_from_config_text(
    config_text: &str,
) -> Result<CurrentProvider, String> {
    let doc = config_text
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;

    match doc.get("model_provider") {
        None => Ok(CurrentProvider {
            provider: DEFAULT_PROVIDER.to_string(),
            implicit: true,
        }),
        Some(item) => {
            let provider = item
                .as_str()
                .ok_or_else(|| "model_provider must be a string".to_string())?
                .trim();

            if provider.is_empty() {
                return Err("model_provider cannot be empty".to_string());
            }

            Ok(CurrentProvider {
                provider: provider.to_string(),
                implicit: false,
            })
        }
    }
}

pub fn list_configured_provider_ids(config_text: &str) -> Result<Vec<String>, String> {
    let doc = config_text
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;
    let mut ids = BTreeSet::from([DEFAULT_PROVIDER.to_string()]);

    if let Some(providers) = doc.get("model_providers") {
        let providers = providers
            .as_table()
            .ok_or_else(|| "model_providers must be a table".to_string())?;

        for key in providers.iter().map(|(key, _)| key.to_string()) {
            ids.insert(key);
        }
    }

    Ok(ids.into_iter().collect())
}

pub fn config_declares_provider(config_text: &str, provider: &str) -> Result<bool, String> {
    Ok(list_configured_provider_ids(config_text)?
        .iter()
        .any(|id| id == provider))
}

fn escape_toml_basic_string(value: &str) -> String {
    value.replace('\\', "\\\\").replace('"', "\\\"")
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum MultilineStringKind {
    Basic,
    Literal,
}

fn toggle_multiline_string_state(
    line: &str,
    mut state: Option<MultilineStringKind>,
) -> Option<MultilineStringKind> {
    // 在保留原始 TOML 排版时只做根区定位，因此这里跟踪多行字符串边界，避免把字符串内容误判为表头或根字段。
    let bytes = line.as_bytes();
    let mut index = 0;

    while index + 2 < bytes.len() {
        match state {
            None if bytes[index..].starts_with(b"'''") => {
                state = Some(MultilineStringKind::Literal);
                index += 3;
            }
            None if bytes[index..].starts_with(b"\"\"\"") => {
                state = Some(MultilineStringKind::Basic);
                index += 3;
            }
            Some(MultilineStringKind::Literal) if bytes[index..].starts_with(b"'''") => {
                state = None;
                index += 3;
            }
            Some(MultilineStringKind::Basic) if bytes[index..].starts_with(b"\"\"\"") => {
                state = None;
                index += 3;
            }
            _ => {
                index += 1;
            }
        }
    }

    state
}

fn first_table_offset(config_text: &str) -> usize {
    let mut offset = 0;
    let mut multiline_state = None;

    for line in config_text.split_inclusive('\n') {
        if multiline_state.is_none() && line.trim_start().starts_with('[') {
            return offset;
        }

        multiline_state = toggle_multiline_string_state(line, multiline_state);
        offset += line.len();
    }

    config_text.len()
}

fn split_line_ending(line: &str) -> (&str, &str) {
    if let Some(content) = line.strip_suffix("\r\n") {
        (content, "\r\n")
    } else if let Some(content) = line.strip_suffix('\n') {
        (content, "\n")
    } else {
        (line, "")
    }
}

fn is_root_model_provider_line(line: &str) -> bool {
    let trimmed = line.trim_start();
    let Some(rest) = trimmed.strip_prefix("model_provider") else {
        return false;
    };

    rest.trim_start().starts_with('=')
}

fn preferred_line_ending(config_text: &str) -> &'static str {
    if config_text.contains("\r\n") {
        "\r\n"
    } else {
        "\n"
    }
}

pub fn set_root_provider_in_config_text(
    config_text: &str,
    provider: &str,
) -> Result<String, String> {
    config_text
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;

    let assignment = format!(
        "model_provider = \"{}\"",
        escape_toml_basic_string(provider)
    );
    let table_offset = first_table_offset(config_text);
    let (root_text, table_text) = config_text.split_at(table_offset);
    let mut rewritten_root = String::with_capacity(root_text.len() + assignment.len() + 1);
    let mut multiline_state = None;
    let mut replaced = false;

    for line in root_text.split_inclusive('\n') {
        if multiline_state.is_none() && !replaced {
            let (line_content, line_ending) = split_line_ending(line);
            if is_root_model_provider_line(line_content) {
                rewritten_root.push_str(&assignment);
                rewritten_root.push_str(line_ending);
                replaced = true;
                continue;
            }
        }

        multiline_state = toggle_multiline_string_state(line, multiline_state);
        rewritten_root.push_str(line);
    }

    if !replaced {
        // 只在根区插入切换开关，后面的 provider 表保持原始内容，避免保存配置时重排用户配置。
        let line_ending = preferred_line_ending(config_text);
        if !rewritten_root.is_empty() && !rewritten_root.ends_with('\n') {
            rewritten_root.push_str(line_ending);
        }
        rewritten_root.push_str(&assignment);
        rewritten_root.push_str(line_ending);
    }

    rewritten_root.push_str(table_text);
    rewritten_root
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;

    Ok(rewritten_root)
}
