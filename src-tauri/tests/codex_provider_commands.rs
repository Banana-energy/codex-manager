use app_lib::codex_provider::commands::get_current_codex_provider_snapshot;
use tempfile::tempdir;

#[test]
fn current_provider_snapshot_uses_live_config_when_store_has_no_provider() {
    let codex_home = tempdir().unwrap();
    let config_text = "model_provider = \"codex-manager-snapshot-test\"\nmodel = \"gpt-5.4\"\n";
    std::fs::write(codex_home.path().join("config.toml"), config_text).unwrap();

    let provider =
        get_current_codex_provider_snapshot(Some(codex_home.path().to_string_lossy().to_string()))
            .unwrap();

    assert_eq!(provider.id, "codex-manager-snapshot-test");
    assert_eq!(provider.name, "codex-manager-snapshot-test");
    assert_eq!(
        provider.settings_config["config"].as_str().unwrap(),
        config_text
    );
}
