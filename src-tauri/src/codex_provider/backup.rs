use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub fn backup_root(codex_home: &Path) -> PathBuf {
    codex_home.join("backups_state").join("provider-sync")
}

pub fn create_switch_backup(codex_home: &Path, config_text: &str) -> Result<PathBuf, String> {
    let millis = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|error| error.to_string())?
        .as_millis();
    let dir = backup_root(codex_home).join(format!("switch-{millis}"));
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    // 切换 provider 前备份原始 config.toml，后续同步失败时用户仍可手动恢复根配置。
    fs::write(dir.join("config.toml"), config_text).map_err(|error| error.to_string())?;
    Ok(dir)
}
