use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde_json::Value;

#[derive(Debug, Clone)]
pub struct SessionChange {
    pub path: PathBuf,
    pub next_text: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RewriteResult {
    pub applied_files: usize,
}

fn collect_jsonl_files(dir: &Path, files: &mut Vec<PathBuf>) -> Result<(), String> {
    if !dir.exists() {
        return Ok(());
    }

    for entry in fs::read_dir(dir).map_err(|error| error.to_string())? {
        let path = entry.map_err(|error| error.to_string())?.path();
        if path.is_dir() {
            collect_jsonl_files(&path, files)?;
        } else if path
            .extension()
            .is_some_and(|extension| extension == "jsonl")
        {
            files.push(path);
        }
    }

    Ok(())
}

fn rewrite_line_provider(line: &str, target_provider: &str) -> Result<Option<String>, String> {
    let mut value: Value = serde_json::from_str(line).map_err(|error| error.to_string())?;
    let Some(payload) = value
        .get_mut("payload")
        .and_then(|payload| payload.as_object_mut())
    else {
        return Ok(None);
    };
    let Some(current_provider) = payload.get("model_provider").and_then(|item| item.as_str())
    else {
        return Ok(None);
    };
    if current_provider == target_provider {
        return Ok(None);
    }

    // 只改 Codex rollout 元数据中的 model_provider，避免误改用户消息内容。
    payload.insert(
        "model_provider".to_string(),
        Value::String(target_provider.to_string()),
    );
    serde_json::to_string(&value)
        .map(Some)
        .map_err(|error| error.to_string())
}

pub fn collect_session_changes(
    codex_home: &Path,
    target_provider: &str,
) -> Result<Vec<SessionChange>, String> {
    let mut files = Vec::new();
    collect_jsonl_files(&codex_home.join("sessions"), &mut files)?;
    collect_jsonl_files(&codex_home.join("archived_sessions"), &mut files)?;

    let mut changes = Vec::new();
    for file in files {
        let original = fs::read_to_string(&file).map_err(|error| error.to_string())?;
        let mut changed = false;
        let mut next_lines = Vec::new();

        for line in original.lines() {
            match rewrite_line_provider(line, target_provider)? {
                Some(next_line) => {
                    changed = true;
                    next_lines.push(next_line);
                }
                None => next_lines.push(line.to_string()),
            }
        }

        if changed {
            let trailing_newline = if original.ends_with('\n') { "\n" } else { "" };
            changes.push(SessionChange {
                path: file,
                next_text: format!("{}{}", next_lines.join("\n"), trailing_newline),
            });
        }
    }

    Ok(changes)
}

pub fn rewrite_session_files_to_provider(
    changes: &[SessionChange],
    _target_provider: &str,
) -> Result<RewriteResult, String> {
    for change in changes {
        fs::write(&change.path, &change.next_text).map_err(|error| error.to_string())?;
    }

    Ok(RewriteResult {
        applied_files: changes.len(),
    })
}
