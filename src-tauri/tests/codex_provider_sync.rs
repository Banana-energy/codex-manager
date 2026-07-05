use std::fs;

use app_lib::codex_provider::session_sync::{
    collect_session_changes, rewrite_session_files_to_provider,
};
use tempfile::tempdir;

#[test]
fn rewrites_rollout_model_provider_metadata() {
    let root = tempdir().unwrap();
    let sessions = root.path().join("sessions");
    fs::create_dir_all(&sessions).unwrap();
    let file = sessions.join("conversation.jsonl");
    fs::write(
        &file,
        "{\"timestamp\":\"2026-07-04T00:00:00Z\",\"payload\":{\"model_provider\":\"openai\"}}\n",
    )
    .unwrap();

    let changes = collect_session_changes(root.path(), "apigather").unwrap();
    assert_eq!(changes.len(), 1);

    let result = rewrite_session_files_to_provider(&changes, "apigather").unwrap();
    assert_eq!(result.applied_files, 1);

    let text = fs::read_to_string(file).unwrap();
    assert!(text.contains("\"model_provider\":\"apigather\""));
}
