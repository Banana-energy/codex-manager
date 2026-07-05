use std::path::PathBuf;

use serde::Serialize;
use serde_json::json;

use super::backup::create_switch_backup;
use super::config_toml::{
    codex_config_path, prepare_provider_live_config, read_config_text,
    read_current_provider_from_config_text, set_root_provider_in_config_text, write_config_text,
};
use super::provider_store::{load_store, save_store, CodexProvider};
use super::session_sync::{collect_session_changes, rewrite_session_files_to_provider};
use super::sqlite_sync::update_sqlite_provider;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SwitchCodexProviderResult {
    pub provider_id: String,
    pub previous_provider_id: String,
    pub config_updated: bool,
    pub warnings: Vec<String>,
}

#[tauri::command]
pub fn get_codex_providers() -> Result<Vec<CodexProvider>, String> {
    Ok(load_store()?.providers.into_values().collect())
}

#[tauri::command]
pub fn get_current_codex_provider() -> Result<String, String> {
    Ok(load_store()?.current_provider_id)
}

#[tauri::command]
pub fn get_current_codex_provider_snapshot(
    codex_home: Option<String>,
) -> Result<CodexProvider, String> {
    let codex_home = codex_home.map(PathBuf::from);
    let config_path = codex_config_path(codex_home)?;
    let config_text = read_config_text(&config_path)?;
    let current = read_current_provider_from_config_text(&config_text)?;
    let store = load_store()?;

    if let Some(provider) = store.providers.get(&current.provider) {
        return Ok(provider.clone());
    }

    Ok(CodexProvider {
        id: current.provider.clone(),
        name: current.provider,
        settings_config: json!({ "config": config_text }),
        website_url: None,
        category: None,
        created_at: None,
        sort_index: None,
        notes: None,
        icon: None,
        icon_color: None,
    })
}

#[tauri::command]
pub fn upsert_codex_provider(provider: CodexProvider) -> Result<(), String> {
    let mut store = load_store()?;
    store.providers.insert(provider.id.clone(), provider);
    save_store(&store)
}

#[tauri::command]
pub fn delete_codex_provider(id: String) -> Result<(), String> {
    let mut store = load_store()?;
    store.providers.remove(&id);
    save_store(&store)
}

#[tauri::command]
pub fn switch_codex_provider(
    id: String,
    codex_home: Option<String>,
) -> Result<SwitchCodexProviderResult, String> {
    let codex_home = codex_home.map(PathBuf::from);
    let config_path = codex_config_path(codex_home)?;
    let original_config = read_config_text(&config_path)?;

    let previous = read_current_provider_from_config_text(&original_config)?;
    let mut store = load_store()?;
    let provider = store
        .providers
        .get(&id)
        .ok_or_else(|| format!("Provider \"{id}\" is not saved in Codex Manager"))?;
    let provider_config = prepare_provider_live_config(&provider.settings_config)?;
    let next_config = set_root_provider_in_config_text(&provider_config, &id)?;
    let codex_home_path = config_path
        .parent()
        .ok_or_else(|| "Cannot resolve Codex config directory".to_string())?
        .to_path_buf();

    create_switch_backup(&codex_home_path, &original_config)?;
    write_config_text(&config_path, &next_config)?;

    let changes = collect_session_changes(&codex_home_path, &id)?;
    rewrite_session_files_to_provider(&changes, &id)?;
    update_sqlite_provider(&codex_home_path, &id)?;

    store.current_provider_id = id.clone();
    save_store(&store)?;

    Ok(SwitchCodexProviderResult {
        provider_id: id,
        previous_provider_id: previous.provider,
        config_updated: true,
        warnings: Vec::new(),
    })
}
