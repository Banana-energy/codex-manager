use std::path::{Path, PathBuf};

use rusqlite::Connection;
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SqliteSyncResult {
    pub database_present: bool,
    pub provider_rows_updated: usize,
}

pub fn detect_state_db(codex_home: &Path) -> Option<PathBuf> {
    let nested = codex_home.join("sqlite").join("state_5.sqlite");
    if nested.exists() {
        return Some(nested);
    }

    let legacy = codex_home.join("state_5.sqlite");
    if legacy.exists() {
        return Some(legacy);
    }

    None
}

pub fn update_sqlite_provider(
    codex_home: &Path,
    target_provider: &str,
) -> Result<SqliteSyncResult, String> {
    let Some(path) = detect_state_db(codex_home) else {
        return Ok(SqliteSyncResult {
            database_present: false,
            provider_rows_updated: 0,
        });
    };

    let conn = Connection::open(path).map_err(|error| error.to_string())?;
    let updated = conn
        .execute(
            "UPDATE threads SET model_provider = ?1 WHERE COALESCE(model_provider, '') <> ?1",
            [target_provider],
        )
        .map_err(|error| error.to_string())?;

    Ok(SqliteSyncResult {
        database_present: true,
        provider_rows_updated: updated,
    })
}
