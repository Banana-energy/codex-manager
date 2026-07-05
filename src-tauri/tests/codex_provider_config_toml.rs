use app_lib::codex_provider::config_toml::{
    config_declares_provider, list_configured_provider_ids, read_current_provider_from_config_text,
    set_root_provider_in_config_text,
};

#[test]
fn implicit_provider_is_openai_when_root_field_missing() {
    let result =
        read_current_provider_from_config_text("sandbox_mode = \"danger-full-access\"\n").unwrap();

    assert_eq!(result.provider, "openai");
    assert!(result.implicit);
}

#[test]
fn invalid_toml_returns_error_when_reading_current_provider() {
    assert!(read_current_provider_from_config_text("model_provider = ").is_err());
}

#[test]
fn explicit_model_provider_must_be_non_empty_string() {
    assert!(read_current_provider_from_config_text("model_provider = 1\n").is_err());
    assert!(read_current_provider_from_config_text("model_provider = \"   \"\n").is_err());
}

#[test]
fn configured_provider_ids_include_openai_and_custom_tables() {
    let input = r#"
[model_providers.apigather]
base_url = "https://example.com"

[model_providers.newapi]
base_url = "https://new.example.com"
"#;

    assert_eq!(
        list_configured_provider_ids(input).unwrap(),
        vec![
            "apigather".to_string(),
            "newapi".to_string(),
            "openai".to_string()
        ]
    );
    assert!(config_declares_provider(input, "apigather").unwrap());
    assert!(!config_declares_provider(input, "missing").unwrap());
}

#[test]
fn model_providers_must_be_table_when_present() {
    assert!(list_configured_provider_ids("model_providers = \"bad\"\n").is_err());
}

#[test]
fn root_provider_is_inserted_before_first_table() {
    let input = "# comment\nsandbox_mode = \"danger-full-access\"\n\n[features]\n";
    let next = set_root_provider_in_config_text(input, "apigather").unwrap();

    assert!(next.starts_with(
        "# comment\nsandbox_mode = \"danger-full-access\"\n\nmodel_provider = \"apigather\"\n[features]"
    ));
}

#[test]
fn root_provider_is_updated_without_touching_provider_tables() {
    let input =
        "model_provider = \"openai\"\n[model_providers.apigather]\nbase_url = \"https://example.com\"\n";
    let next = set_root_provider_in_config_text(input, "apigather").unwrap();

    assert!(next.starts_with("model_provider = \"apigather\""));
    assert!(next.contains("[model_providers.apigather]"));
}

#[test]
fn inserted_provider_escapes_quotes_and_backslashes_without_rewriting_tables() {
    let input = "sandbox_mode = \"danger-full-access\"\n[model_providers.apigather]\nbase_url = \"https://example.com/path\\\\kept\"\n";
    let next = set_root_provider_in_config_text(input, "api\\\"gather").unwrap();

    assert!(next.starts_with(
        "sandbox_mode = \"danger-full-access\"\nmodel_provider = \"api\\\\\\\"gather\"\n[model_providers.apigather]"
    ));
    assert!(next.ends_with("base_url = \"https://example.com/path\\\\kept\"\n"));
}

#[test]
fn inserted_provider_preserves_crlf_line_endings() {
    let input = "sandbox_mode = \"danger-full-access\"\r\n\r\n[features]\r\n";
    let next = set_root_provider_in_config_text(input, "apigather").unwrap();

    assert!(next.starts_with(
        "sandbox_mode = \"danger-full-access\"\r\n\r\nmodel_provider = \"apigather\"\r\n[features]"
    ));
}

#[test]
fn multiline_string_content_before_tables_is_not_rewritten_or_treated_as_table() {
    let input = "notes = '''\nmodel_provider = \"fake\"\n[not_a_table]\n'''\n\n[features]\n";
    let next = set_root_provider_in_config_text(input, "apigather").unwrap();

    assert!(next.starts_with(
        "notes = '''\nmodel_provider = \"fake\"\n[not_a_table]\n'''\n\nmodel_provider = \"apigather\"\n[features]"
    ));
}
