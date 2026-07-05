use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CodexProvider {
    pub id: String,
    pub name: String,
    pub settings_config: Value,
    pub website_url: Option<String>,
    pub category: Option<String>,
    pub created_at: Option<i64>,
    pub sort_index: Option<i64>,
    pub notes: Option<String>,
    pub icon: Option<String>,
    pub icon_color: Option<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CodexProviderStore {
    pub version: String,
    pub providers: BTreeMap<String, CodexProvider>,
    pub current_provider_id: String,
}

fn app_data_dir() -> Result<PathBuf, String> {
    dirs::data_local_dir()
        .map(|dir| dir.join("codex-manager"))
        .ok_or_else(|| "Cannot find app data directory".to_string())
}

pub fn provider_store_path() -> Result<PathBuf, String> {
    let dir = app_data_dir()?;
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir.join("providers.json"))
}

pub fn empty_store() -> CodexProviderStore {
    // providers.json 尚未创建时，只记录 Codex 默认 provider，具体配置仍以 config.toml 为准。
    CodexProviderStore {
        version: "1.0.0".to_string(),
        providers: BTreeMap::new(),
        current_provider_id: "openai".to_string(),
    }
}

pub fn load_store() -> Result<CodexProviderStore, String> {
    let path = provider_store_path()?;
    if !path.exists() {
        return Ok(empty_store());
    }

    let text = fs::read_to_string(&path).map_err(|error| error.to_string())?;
    serde_json::from_str(&text).map_err(|error| error.to_string())
}

pub fn save_store(store: &CodexProviderStore) -> Result<(), String> {
    let path = provider_store_path()?;
    let text = serde_json::to_string_pretty(store).map_err(|error| error.to_string())?;
    fs::write(path, text).map_err(|error| error.to_string())
}
