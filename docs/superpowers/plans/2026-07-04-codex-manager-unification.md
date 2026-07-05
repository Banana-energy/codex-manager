# Codex Manager Unification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `codex-auth-manager`、`codex-provider-sync`、`cc-switch` 中约定范围内的能力统一迁移到 `D:/Work/codex-manager/codex-manager`。

**Architecture:** 以 `codex-auth-manager` 的 Tauri + React + Zustand 应用作为蓝本初始化目标项目，保留账号/auth 管理业务能力，但所有界面组件统一改为 shadcn/ui。新增一个 Codex Provider 模块，负责 provider CRUD、Codex `config.toml` 切换、session JSONL 与 SQLite provider 元数据同步；`cc-switch` 只迁移 Codex provider 切换相关模型、TOML 写入逻辑和 UI，不迁移代理、MCP、多应用、会话管理、用量仪表盘等能力。前端与配置代码只允许 TypeScript/TSX，不新增或保留 JS/JSX/MJS/CJS 文件。

**Tech Stack:** Tauri 2、React 19、TypeScript 5.9、Zustand、shadcn/ui、lucide-react、Rust 2021、`toml_edit`、`rusqlite`、ESLint；这是 React/Tauri 项目，TypeScript 校验运行 `tsc -b`。

---

## Source Scope

- `D:/Work/codex-manager/codex-auth-manager`: 作为目标应用蓝本，迁移全部现有账号/auth 管理能力、托盘、快速登录、用量刷新、备份导入导出、Codex 进程重启。
- `D:/Work/codex-manager/codex-provider-sync`: 只作为行为参考迁移 Codex provider 同步能力，包括 `config.toml` 根级 `model_provider` 切换、session rollout JSONL 重写、`state_5.sqlite` 同步、锁、备份、恢复、状态统计；实现必须落在 Rust/TypeScript 中，不复制任何 `.js` 文件到目标项目。
- `D:/Work/codex-manager/cc-switch`: 只迁移 Codex provider 切换所需能力，包括 `Provider` 数据模型中 Codex 相关字段、Codex provider 预设、Codex TOML live 写入逻辑、provider 列表/新增/编辑/切换 UI 的必要子集；可复用 shadcn/ui TSX 组件。

## File Structure

- Create/replace: `D:/Work/codex-manager/codex-manager/package.json`  
  以 `codex-auth-manager/package.json` 为基础，补充 shadcn/ui、Provider UI、测试与 TypeScript ESLint 配置所需依赖；执行时如依赖未安装，先向用户确认安装。
- Delete: `D:/Work/codex-manager/codex-manager/eslint.config.js`
- Create: `D:/Work/codex-manager/codex-manager/eslint.config.ts`  
  ESLint 配置必须使用 TypeScript，配合 `jiti` 让 ESLint 读取 TS 配置。
- Create/replace: `D:/Work/codex-manager/codex-manager/src-tauri/Cargo.toml`  
  以 `codex-auth-manager/src-tauri/Cargo.toml` 为基础，增加 `toml_edit`、`toml`、`rusqlite`、`tempfile` dev 依赖。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/mod.rs`  
  Codex provider 模块入口，导出 config、store、sync、backup、commands 子模块。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/config_toml.rs`  
  从 `codex-provider-sync/src/config-file.js` 和 `cc-switch/src-tauri/src/codex_config.rs` 迁移 Codex `config.toml` 读取、provider 枚举、根级 `model_provider` 写入。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/provider_store.rs`  
  新增本应用 provider 存储文件，落在应用数据目录 `codex-manager/providers.json`。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/session_sync.rs`  
  从 `codex-provider-sync/src/session-files.js` 迁移 session JSONL 扫描与 `model_provider` 重写。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/sqlite_sync.rs`  
  从 `codex-provider-sync/src/sqlite-state.js` 迁移 `state_5.sqlite` 检测、provider 统计、事务更新。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/backup.rs`  
  从 `codex-provider-sync/src/backup.js` 迁移备份、恢复、保留数量清理。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`  
  Tauri 命令边界：provider CRUD、switch、status、restore。
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs`  
  保留 auth manager 现有命令，并注册 Codex provider 命令。
- Create: `D:/Work/codex-manager/codex-manager/src/types/provider.ts`  
  前端 provider 类型，保留 `cc-switch/src/types.ts` 中 Codex provider 需要的字段。
- Create: `D:/Work/codex-manager/codex-manager/src/utils/codexProviderApi.ts`  
  Tauri provider API 封装。
- Create: `D:/Work/codex-manager/codex-manager/src/stores/useCodexProviderStore.ts`  
  Codex provider 状态管理。
- Create: `D:/Work/codex-manager/codex-manager/src/lib/utils.ts`  
  shadcn/ui 的 `cn()` 工具函数，优先从 `cc-switch/src/lib/utils.ts` 迁移。
- Create: `D:/Work/codex-manager/codex-manager/src/components/ui/*.tsx`  
  shadcn/ui 基础组件，优先从 `cc-switch/src/components/ui` 迁移本计划需要的 `button`、`dialog`、`input`、`textarea`、`label`、`badge`、`card`、`tabs`、`select`、`switch`、`checkbox`、`tooltip`、`dropdown-menu`、`alert`、`scroll-area`。
- Modify: `D:/Work/codex-manager/codex-manager/src/components/*.tsx`  
  `codex-auth-manager` 复制来的全部 auth/account UI 组件都要替换为 shadcn/ui 组件，不保留手写基础按钮、弹窗、输入框、选择器、开关、提示条。
- Create: `D:/Work/codex-manager/codex-manager/src/components/providers/CodexProviderPanel.tsx`  
  Provider 列表、当前 provider 标记、切换入口；使用 shadcn/ui 组件，不手写基础按钮和弹窗控件。
- Create: `D:/Work/codex-manager/codex-manager/src/components/providers/CodexProviderFormModal.tsx`  
  新增/编辑 Codex provider；使用 shadcn/ui `Dialog`、`Input`、`Textarea`、`Button`、`Label`。
- Modify: `D:/Work/codex-manager/codex-manager/src/App.tsx`  
  在账号管理主界面增加“账号 / Provider”切换视图。
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_config_toml.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_sync.rs`
- Create: `D:/Work/codex-manager/codex-manager/tests/codexProviderStore.test.ts`

---

### Task 1: Initialize Target Project From `codex-auth-manager`

**Files:**
- Create/replace: `D:/Work/codex-manager/codex-manager/*`

- [ ] **Step 1: Confirm target directory is empty**

Run:

```powershell
Get-ChildItem -LiteralPath D:\Work\codex-manager\codex-manager -Force
```

Expected: command prints no files. If files exist, stop and inspect them before copying.

- [ ] **Step 2: Copy the blueprint app into target**

Run:

```powershell
Copy-Item -LiteralPath D:\Work\codex-manager\codex-auth-manager\* -Destination D:\Work\codex-manager\codex-manager -Recurse -Force
```

Expected: `D:/Work/codex-manager/codex-manager/package.json` and `D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs` exist.

- [ ] **Step 3: Verify copied metadata matches target name**

Run:

```powershell
Get-Content -LiteralPath D:\Work\codex-manager\codex-manager\package.json
Get-Content -LiteralPath D:\Work\codex-manager\codex-manager\src-tauri\tauri.conf.json
Get-Content -LiteralPath D:\Work\codex-manager\codex-manager\src-tauri\Cargo.toml
```

Expected: package name is `codex-manager`, Tauri product name is `Codex Manager`, Rust package name is `codex-manager`.

- [ ] **Step 4: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager
git commit -m "chore: initialize unified codex manager"
```

Expected: commit succeeds in the repository that owns the target directory. If there is no git repository, record that no commit was made.

---

### Task 2: Add Dependencies for Provider Migration

**Files:**
- Modify: `D:/Work/codex-manager/codex-manager/package.json`
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/Cargo.toml`

- [ ] **Step 1: Ask before installing missing dependencies**

The execution agent must ask the user before installing these dependencies because the project does not currently include them:

```text
前端：lucide-react、class-variance-authority、clsx、tailwind-merge、@radix-ui/react-dialog、@radix-ui/react-label、@radix-ui/react-slot、@radix-ui/react-tabs、@radix-ui/react-select、@radix-ui/react-switch、@radix-ui/react-checkbox、@radix-ui/react-tooltip、@radix-ui/react-dropdown-menu、@radix-ui/react-scroll-area、@testing-library/react、@testing-library/jest-dom、@testing-library/user-event、vitest、jsdom、jiti
后端：toml_edit、toml、rusqlite、tempfile
```

Expected: continue only after the user approves installation.

- [ ] **Step 2: Install approved frontend dependencies**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npm install lucide-react class-variance-authority clsx tailwind-merge @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-slot @radix-ui/react-tabs @radix-ui/react-select @radix-ui/react-switch @radix-ui/react-checkbox @radix-ui/react-tooltip @radix-ui/react-dropdown-menu @radix-ui/react-scroll-area
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event jiti
```

Expected: `package-lock.json` updates and `node_modules/.bin/vitest.cmd` exists.

- [ ] **Step 2.5: Copy shadcn/ui primitives from `cc-switch`**

Run:

```powershell
New-Item -ItemType Directory -Force -Path D:\Work\codex-manager\codex-manager\src\lib
New-Item -ItemType Directory -Force -Path D:\Work\codex-manager\codex-manager\src\components\ui
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\lib\utils.ts -Destination D:\Work\codex-manager\codex-manager\src\lib\utils.ts -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\button.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\button.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\dialog.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\dialog.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\input.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\input.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\textarea.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\textarea.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\label.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\label.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\badge.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\badge.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\card.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\card.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\tabs.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\tabs.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\select.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\select.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\switch.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\switch.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\checkbox.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\checkbox.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\tooltip.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\tooltip.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\dropdown-menu.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\dropdown-menu.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\alert.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\alert.tsx -Force
Copy-Item -LiteralPath D:\Work\codex-manager\cc-switch\src\components\ui\scroll-area.tsx -Destination D:\Work\codex-manager\codex-manager\src\components\ui\scroll-area.tsx -Force
```

Expected: copied components compile after alias paths are adjusted in the next step.

- [ ] **Step 2.6: Adjust shadcn import aliases if target project has no `@/*` alias**

In copied shadcn files under `D:/Work/codex-manager/codex-manager/src/components/ui`, replace the copied alias import for `cn` with the target project's relative utility import:

```ts
import { cn } from "../../lib/utils";
```

Expected: no copied shadcn/ui component keeps the copied alias import for `cn` unless the target project explicitly defines `@/*` in `tsconfig.app.json` and `vite.config.ts`.

- [ ] **Step 2.7: Convert ESLint config from JavaScript to TypeScript**

Rename `D:/Work/codex-manager/codex-manager/eslint.config.js` to `D:/Work/codex-manager/codex-manager/eslint.config.ts` and keep the same typed flat config content:

```ts
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist', 'src-tauri/target']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
]);
```

Then delete the JavaScript config file:

```powershell
Remove-Item -LiteralPath D:\Work\codex-manager\codex-manager\eslint.config.js
```

Expected: `eslint.config.ts` exists and `eslint.config.js` does not exist.

- [ ] **Step 3: Add Rust dependencies**

Edit `D:/Work/codex-manager/codex-manager/src-tauri/Cargo.toml`:

```toml
[dependencies]
serde_json = "1.0"
serde = { version = "1.0", features = ["derive"] }
log = "0.4"
tauri = { version = "2.10.0", features = ["tray-icon"] }
tauri-plugin-log = "2"
tauri-plugin-dialog = "^2.7"
tauri-plugin-shell = "2"
dirs = "5.0"
tokio = { version = "1", features = ["process", "io-util", "time"] }
notify = "6.1.1"
reqwest = { version = "0.12", default-features = false, features = ["json", "rustls-tls", "socks"] }
chrono = { version = "0.4", default-features = false, features = ["clock"] }
toml = "0.8"
toml_edit = "0.22"
rusqlite = { version = "0.31", features = ["bundled", "backup"] }

[dev-dependencies]
tempfile = "3"
```

Expected: `cargo metadata` succeeds from `D:/Work/codex-manager/codex-manager/src-tauri`.

- [ ] **Step 4: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/package.json D:/Work/codex-manager/codex-manager/package-lock.json D:/Work/codex-manager/codex-manager/src-tauri/Cargo.toml D:/Work/codex-manager/codex-manager/src-tauri/Cargo.lock
git commit -m "chore: add provider migration dependencies"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 3: Implement Codex Config TOML Module

**Files:**
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/mod.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/config_toml.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_config_toml.rs`

- [ ] **Step 1: Create module entry**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/mod.rs`:

```rust
pub mod backup;
pub mod commands;
pub mod config_toml;
pub mod provider_store;
pub mod session_sync;
pub mod sqlite_sync;
```

- [ ] **Step 2: Write failing tests for TOML behavior**

Create `D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_config_toml.rs`:

```rust
use app_lib::codex_provider::config_toml::{
    config_declares_provider, list_configured_provider_ids, read_current_provider_from_config_text,
    set_root_provider_in_config_text,
};

#[test]
fn implicit_provider_is_openai_when_root_field_missing() {
    let result = read_current_provider_from_config_text("sandbox_mode = \"danger-full-access\"\n");

    assert_eq!(result.provider, "openai");
    assert!(result.implicit);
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
        vec!["apigather".to_string(), "newapi".to_string(), "openai".to_string()]
    );
    assert!(config_declares_provider(input, "apigather").unwrap());
    assert!(!config_declares_provider(input, "missing").unwrap());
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
    let input = "model_provider = \"openai\"\n[model_providers.apigather]\nbase_url = \"https://example.com\"\n";
    let next = set_root_provider_in_config_text(input, "apigather").unwrap();

    assert!(next.starts_with("model_provider = \"apigather\""));
    assert!(next.contains("[model_providers.apigather]"));
}
```

- [ ] **Step 3: Run tests and verify failure**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --test codex_provider_config_toml
```

Expected: FAIL because `codex_provider::config_toml` does not exist.

- [ ] **Step 4: Implement TOML module**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/config_toml.rs`:

```rust
use std::collections::BTreeSet;
use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use toml_edit::{value, DocumentMut};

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
    Ok(codex_home.unwrap_or(default_codex_home()?).join("config.toml"))
}

pub fn read_config_text(config_path: &Path) -> Result<String, String> {
    fs::read_to_string(config_path).map_err(|error| error.to_string())
}

pub fn write_config_text(config_path: &Path, config_text: &str) -> Result<(), String> {
    fs::write(config_path, config_text).map_err(|error| error.to_string())
}

pub fn read_current_provider_from_config_text(config_text: &str) -> CurrentProvider {
    match config_text.parse::<DocumentMut>() {
        Ok(doc) => doc
            .get("model_provider")
            .and_then(|item| item.as_str())
            .map(str::trim)
            .filter(|provider| !provider.is_empty())
            .map(|provider| CurrentProvider {
                provider: provider.to_string(),
                implicit: false,
            })
            .unwrap_or_else(|| CurrentProvider {
                provider: DEFAULT_PROVIDER.to_string(),
                implicit: true,
            }),
        Err(_) => CurrentProvider {
            provider: DEFAULT_PROVIDER.to_string(),
            implicit: true,
        },
    }
}

pub fn list_configured_provider_ids(config_text: &str) -> Result<Vec<String>, String> {
    let doc = config_text
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;
    let mut ids = BTreeSet::from([DEFAULT_PROVIDER.to_string()]);

    if let Some(providers) = doc.get("model_providers").and_then(|item| item.as_table()) {
        for key in providers.iter().map(|(key, _)| key.get().to_string()) {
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

pub fn set_root_provider_in_config_text(
    config_text: &str,
    provider: &str,
) -> Result<String, String> {
    let mut doc = config_text
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;

    // 根级 model_provider 是 Codex 当前 provider 的唯一切换开关。
    doc["model_provider"] = value(provider);

    Ok(doc.to_string())
}
```

- [ ] **Step 5: Export module from Rust lib**

Modify `D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs` near the top:

```rust
pub mod codex_provider;
```

- [ ] **Step 6: Run tests and verify pass**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --test codex_provider_config_toml
```

Expected: PASS.

- [ ] **Step 7: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_config_toml.rs
git commit -m "feat: add codex provider config parser"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 4: Add Provider Store and Tauri CRUD Commands

**Files:**
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/provider_store.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs`

- [ ] **Step 1: Write provider store implementation**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/provider_store.rs`:

```rust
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
```

- [ ] **Step 2: Write Tauri CRUD commands**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`:

```rust
use std::path::PathBuf;

use serde::Serialize;

use super::config_toml::{
    codex_config_path, config_declares_provider, read_config_text,
    read_current_provider_from_config_text, set_root_provider_in_config_text, write_config_text,
};
use super::provider_store::{load_store, save_store, CodexProvider};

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
pub fn switch_codex_provider(id: String, codex_home: Option<String>) -> Result<SwitchCodexProviderResult, String> {
    let codex_home = codex_home.map(PathBuf::from);
    let config_path = codex_config_path(codex_home)?;
    let original_config = read_config_text(&config_path)?;

    if !config_declares_provider(&original_config, &id)? {
        return Err(format!("Provider \"{id}\" is not available in config.toml"));
    }

    let previous = read_current_provider_from_config_text(&original_config);
    let next_config = set_root_provider_in_config_text(&original_config, &id)?;
    write_config_text(&config_path, &next_config)?;

    let mut store = load_store()?;
    store.current_provider_id = id.clone();
    save_store(&store)?;

    Ok(SwitchCodexProviderResult {
        provider_id: id,
        previous_provider_id: previous.provider,
        config_updated: true,
        warnings: Vec::new(),
    })
}
```

- [ ] **Step 3: Register commands in `lib.rs`**

Modify `D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs`:

```rust
use codex_provider::commands::{
    delete_codex_provider, get_codex_providers, get_current_codex_provider,
    switch_codex_provider, upsert_codex_provider,
};
```

Add these commands inside `tauri::generate_handler![...]`:

```rust
get_codex_providers,
get_current_codex_provider,
upsert_codex_provider,
delete_codex_provider,
switch_codex_provider,
```

- [ ] **Step 4: Run Rust command compilation**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --lib
```

Expected: PASS or existing unrelated tests pass. Compilation errors in newly added command names must be fixed in this task.

- [ ] **Step 5: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider D:/Work/codex-manager/codex-manager/src-tauri/src/lib.rs
git commit -m "feat: add codex provider crud commands"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 5: Port Provider Sync Status and Switch Transaction

**Files:**
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/session_sync.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/sqlite_sync.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/backup.rs`
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`
- Create: `D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_sync.rs`

- [ ] **Step 1: Write sync integration test**

Create `D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_sync.rs`:

```rust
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
```

- [ ] **Step 2: Run test and verify failure**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --test codex_provider_sync
```

Expected: FAIL because sync module does not exist.

- [ ] **Step 3: Implement session sync**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/session_sync.rs`:

```rust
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
        } else if path.extension().is_some_and(|extension| extension == "jsonl") {
            files.push(path);
        }
    }

    Ok(())
}

fn rewrite_line_provider(line: &str, target_provider: &str) -> Result<Option<String>, String> {
    let mut value: Value = serde_json::from_str(line).map_err(|error| error.to_string())?;
    let Some(payload) = value.get_mut("payload").and_then(|payload| payload.as_object_mut()) else {
        return Ok(None);
    };
    let Some(current_provider) = payload.get("model_provider").and_then(|item| item.as_str()) else {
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

pub fn collect_session_changes(codex_home: &Path, target_provider: &str) -> Result<Vec<SessionChange>, String> {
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

pub fn rewrite_session_files_to_provider(changes: &[SessionChange], _target_provider: &str) -> Result<RewriteResult, String> {
    for change in changes {
        fs::write(&change.path, &change.next_text).map_err(|error| error.to_string())?;
    }

    Ok(RewriteResult {
        applied_files: changes.len(),
    })
}
```

- [ ] **Step 4: Implement minimal SQLite sync**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/sqlite_sync.rs`:

```rust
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

pub fn update_sqlite_provider(codex_home: &Path, target_provider: &str) -> Result<SqliteSyncResult, String> {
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
```

- [ ] **Step 5: Implement backup module**

Create `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/backup.rs`:

```rust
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
    fs::write(dir.join("config.toml"), config_text).map_err(|error| error.to_string())?;
    Ok(dir)
}
```

- [ ] **Step 6: Integrate sync into switch command**

Modify `switch_codex_provider` in `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`:

```rust
use super::backup::create_switch_backup;
use super::session_sync::{collect_session_changes, rewrite_session_files_to_provider};
use super::sqlite_sync::update_sqlite_provider;
```

Replace the body after `original_config` is read:

```rust
    if !config_declares_provider(&original_config, &id)? {
        return Err(format!("Provider \"{id}\" is not available in config.toml"));
    }

    let previous = read_current_provider_from_config_text(&original_config);
    let next_config = set_root_provider_in_config_text(&original_config, &id)?;
    let codex_home_path = config_path
        .parent()
        .ok_or_else(|| "Cannot resolve Codex config directory".to_string())?
        .to_path_buf();

    create_switch_backup(&codex_home_path, &original_config)?;
    write_config_text(&config_path, &next_config)?;

    let changes = collect_session_changes(&codex_home_path, &id)?;
    rewrite_session_files_to_provider(&changes, &id)?;
    update_sqlite_provider(&codex_home_path, &id)?;
```

Expected: provider switch updates config first, creates a config backup before mutation, rewrites rollout files, then syncs SQLite.

- [ ] **Step 7: Run sync test and command compilation**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --test codex_provider_sync
cargo test --lib
```

Expected: PASS.

- [ ] **Step 8: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider D:/Work/codex-manager/codex-manager/src-tauri/tests/codex_provider_sync.rs
git commit -m "feat: sync codex provider metadata on switch"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 6: Add Frontend Provider Types and API

**Files:**
- Create: `D:/Work/codex-manager/codex-manager/src/types/provider.ts`
- Create: `D:/Work/codex-manager/codex-manager/src/utils/codexProviderApi.ts`
- Create: `D:/Work/codex-manager/codex-manager/src/stores/useCodexProviderStore.ts`
- Create: `D:/Work/codex-manager/codex-manager/tests/codexProviderStore.test.ts`

- [ ] **Step 1: Add frontend provider type**

Create `D:/Work/codex-manager/codex-manager/src/types/provider.ts`:

```ts
export type CodexProviderCategory =
  | 'official'
  | 'cloud_provider'
  | 'aggregator'
  | 'third_party'
  | 'custom';

export interface CodexProvider {
  id: string;
  name: string;
  settingsConfig: {
    auth?: Record<string, unknown>;
    config: string;
  };
  websiteUrl?: string;
  category?: CodexProviderCategory;
  createdAt?: number;
  sortIndex?: number;
  notes?: string;
  icon?: string;
  iconColor?: string;
}

export interface SwitchCodexProviderResult {
  providerId: string;
  previousProviderId: string;
  configUpdated: boolean;
  warnings: string[];
}
```

- [ ] **Step 2: Add API wrapper**

Create `D:/Work/codex-manager/codex-manager/src/utils/codexProviderApi.ts`:

```ts
import { invoke } from '@tauri-apps/api/core';
import type { CodexProvider, SwitchCodexProviderResult } from '../types/provider';

export async function getCodexProviders(): Promise<CodexProvider[]> {
  return invoke<CodexProvider[]>('get_codex_providers');
}

export async function getCurrentCodexProvider(): Promise<string> {
  return invoke<string>('get_current_codex_provider');
}

export async function upsertCodexProvider(provider: CodexProvider): Promise<void> {
  await invoke('upsert_codex_provider', { provider });
}

export async function deleteCodexProvider(id: string): Promise<void> {
  await invoke('delete_codex_provider', { id });
}

export async function switchCodexProvider(id: string): Promise<SwitchCodexProviderResult> {
  return invoke<SwitchCodexProviderResult>('switch_codex_provider', { id });
}
```

- [ ] **Step 3: Add Zustand store**

Create `D:/Work/codex-manager/codex-manager/src/stores/useCodexProviderStore.ts`:

```ts
import { create } from 'zustand';
import type { CodexProvider } from '../types/provider';
import {
  deleteCodexProvider,
  getCodexProviders,
  getCurrentCodexProvider,
  switchCodexProvider,
  upsertCodexProvider,
} from '../utils/codexProviderApi';

interface CodexProviderState {
  providers: CodexProvider[];
  currentProviderId: string;
  isLoading: boolean;
  error: string | null;
  loadProviders: () => Promise<void>;
  saveProvider: (provider: CodexProvider) => Promise<void>;
  removeProvider: (id: string) => Promise<void>;
  switchProvider: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useCodexProviderStore = create<CodexProviderState>((set) => ({
  providers: [],
  currentProviderId: 'openai',
  isLoading: false,
  error: null,

  loadProviders: async () => {
    set({ isLoading: true, error: null });
    try {
      const [providers, currentProviderId] = await Promise.all([
        getCodexProviders(),
        getCurrentCodexProvider(),
      ]);
      set({ providers, currentProviderId, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '加载 Codex Provider 失败',
      });
    }
  },

  saveProvider: async (provider) => {
    await upsertCodexProvider(provider);
    const providers = await getCodexProviders();
    set({ providers });
  },

  removeProvider: async (id) => {
    await deleteCodexProvider(id);
    const providers = await getCodexProviders();
    set({ providers });
  },

  switchProvider: async (id) => {
    const result = await switchCodexProvider(id);
    const providers = await getCodexProviders();
    set({ providers, currentProviderId: result.providerId });
  },

  clearError: () => set({ error: null }),
}));
```

- [ ] **Step 4: Add store test**

Create `D:/Work/codex-manager/codex-manager/tests/codexProviderStore.test.ts`:

```ts
import { describe, expect, it } from 'vitest';

describe('Codex provider store contract', () => {
  it('uses openai as the explicit initial current provider', async () => {
    const { useCodexProviderStore } = await import('../src/stores/useCodexProviderStore');

    expect(useCodexProviderStore.getState().currentProviderId).toBe('openai');
  });
});
```

- [ ] **Step 5: Run frontend tests**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npx vitest run tests/codexProviderStore.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src/types/provider.ts D:/Work/codex-manager/codex-manager/src/utils/codexProviderApi.ts D:/Work/codex-manager/codex-manager/src/stores/useCodexProviderStore.ts D:/Work/codex-manager/codex-manager/tests/codexProviderStore.test.ts
git commit -m "feat: add codex provider frontend state"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 7: Refactor Auth and Account UI to shadcn/ui

**Files:**
- Modify: `D:/Work/codex-manager/codex-manager/src/App.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/Header.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/AccountCard.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/AccountFilters.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/AddAccountModal.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/SettingsModal.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/QuickLoginModal.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/ConfirmDialog.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/CloseBehaviorDialog.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/SwitchRestartDialog.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/Toast.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/EmptyState.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/StatsSummary.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/components/UsageBar.tsx`

- [ ] **Step 1: Apply the component replacement map**

Replace copied auth/account UI primitives with shadcn/ui imports according to this exact map:

```text
raw button / *-btn class       -> Button from src/components/ui/button
modal overlays                 -> Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter from src/components/ui/dialog
text/password/file inputs      -> Input from src/components/ui/input
textarea                       -> Textarea from src/components/ui/textarea
label text for fields          -> Label from src/components/ui/label
select/dropdown filters        -> Select, SelectTrigger, SelectContent, SelectItem, SelectValue from src/components/ui/select
binary settings                -> Switch from src/components/ui/switch
checkbox confirmations         -> Checkbox from src/components/ui/checkbox
status tags                    -> Badge from src/components/ui/badge
account/stat containers        -> Card, CardHeader, CardContent, CardFooter, CardTitle, CardDescription from src/components/ui/card
toast/error/warning panels     -> Alert, AlertTitle, AlertDescription from src/components/ui/alert
icon menus / header actions    -> DropdownMenu primitives from src/components/ui/dropdown-menu
long modal body scroll areas   -> ScrollArea from src/components/ui/scroll-area
hover explanations             -> Tooltip primitives from src/components/ui/tooltip
```

Expected: every auth/account component imports shadcn/ui components for UI primitives. Plain layout tags like `div`, `main`, `section`, `span`, `p`, `svg`, and `footer` may remain.

- [ ] **Step 2: Refactor `Header.tsx`**

Use shadcn `Button` for all actions and `DropdownMenu` for grouped secondary actions. Keep the existing props and event callbacks unchanged:

```tsx
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
```

Expected: `Header.tsx` has no raw `<button>` and no `primary-btn`/`secondary-btn`/`icon-btn` classes.

- [ ] **Step 3: Refactor account list components**

Use `Card` and `Badge` in `AccountCard.tsx`, `StatsSummary.tsx`, and `EmptyState.tsx`. Use `Button` for all commands. Keep `UsageBar.tsx` as a semantic progress display, but remove any button/input primitives from it.

Expected: account cards still show alias, email, plan, active state, usage, refresh, switch, and delete actions.

- [ ] **Step 4: Refactor filters and settings**

Use `Select` for plan/expiry/limit filters in `AccountFilters.tsx`; use `Switch`, `Input`, `Select`, and `Button` in `SettingsModal.tsx`.

Expected: filter values still use `DEFAULT_ACCOUNT_FILTERS`, `PlanFilterValue`, and `LimitFilterValue` without adding fallback values.

- [ ] **Step 5: Refactor auth dialogs**

Use shadcn `Dialog` in `AddAccountModal.tsx`, `QuickLoginModal.tsx`, `ConfirmDialog.tsx`, `CloseBehaviorDialog.tsx`, and `SwitchRestartDialog.tsx`. Use `Textarea` for auth JSON paste, `Input` for alias/Codex path/proxy URL, `Checkbox` for remember-choice confirmations, and `Button` for actions.

Expected: dialog open/close props and submit callbacks stay identical; no auth workflow behavior changes.

- [ ] **Step 6: Refactor app-level alert and tab shell**

In `App.tsx`, replace the raw error alert with shadcn `Alert` and `Button`. Do not introduce any JavaScript files while moving JSX.

Expected: app-level `error` still clears through `clearError`, and existing account initialization/loading/empty/account-list branches remain behaviorally unchanged.

- [ ] **Step 7: Scan for remaining non-shadcn UI primitives outside `components/ui`**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
rg -n "<button|<input|<textarea|<select|primary-btn|secondary-btn|icon-btn|form-input|form-textarea|dash-card" src -g "*.tsx" -g "!src/components/ui/**"
```

Expected: no output. If output appears, replace those occurrences with shadcn/ui before continuing.

- [ ] **Step 8: Run frontend checks**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npm run lint -- --fix
npm run lint
npx tsc -b
```

Expected: PASS.

- [ ] **Step 9: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src/App.tsx D:/Work/codex-manager/codex-manager/src/components D:/Work/codex-manager/codex-manager/src/lib D:/Work/codex-manager/codex-manager/eslint.config.ts
git commit -m "refactor: migrate auth ui to shadcn"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 8: Add Provider UI and Wire It Into App

**Files:**
- Create: `D:/Work/codex-manager/codex-manager/src/components/providers/CodexProviderPanel.tsx`
- Create: `D:/Work/codex-manager/codex-manager/src/components/providers/CodexProviderFormModal.tsx`
- Modify: `D:/Work/codex-manager/codex-manager/src/App.tsx`

- [ ] **Step 1: Create provider panel**

Create `D:/Work/codex-manager/codex-manager/src/components/providers/CodexProviderPanel.tsx`:

```tsx
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import type { CodexProvider } from '../../types/provider';

interface CodexProviderPanelProps {
  providers: CodexProvider[];
  currentProviderId: string;
  isLoading: boolean;
  onAdd: () => void;
  onRefresh: () => void;
  onSwitch: (provider: CodexProvider) => void;
  onDelete: (provider: CodexProvider) => void;
}

export function CodexProviderPanel({
  providers,
  currentProviderId,
  isLoading,
  onAdd,
  onRefresh,
  onSwitch,
  onDelete,
}: CodexProviderPanelProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-sm">Codex Provider</CardTitle>
          <p className="mt-1 text-xs text-[var(--dash-text-muted)]">当前 provider：{currentProviderId}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="icon" onClick={onRefresh} aria-label="刷新 Provider">
            <RefreshCw className={isLoading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
          </Button>
          <Button type="button" onClick={onAdd}>
            <Plus className="h-4 w-4" />
            <span>新增</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => {
            const isCurrent = provider.id === currentProviderId;
            return (
              <Card key={provider.id} className="shadow-none">
                <CardHeader className="flex-row items-start justify-between space-y-0 p-4 pb-2">
                  <div>
                    <CardTitle className="text-sm">{provider.name}</CardTitle>
                    <p className="mt-1 text-xs text-[var(--dash-text-muted)]">{provider.id}</p>
                  </div>
                  {isCurrent && <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">当前</Badge>}
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 p-4 pt-2">
                  <Button type="button" variant="outline" disabled={isCurrent} onClick={() => onSwitch(provider)}>
                    切换
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => onDelete(provider)}
                    aria-label={`删除 ${provider.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
```

Expected: provider panel uses shadcn/ui `Card`、`Button`、`Badge` and lucide icons; no `primary-btn`、`secondary-btn`、`icon-btn` dependency remains in this file.

- [ ] **Step 2: Create provider form modal**

Create `D:/Work/codex-manager/codex-manager/src/components/providers/CodexProviderFormModal.tsx`:

```tsx
import { useState } from 'react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import type { CodexProvider } from '../../types/provider';

interface CodexProviderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (provider: CodexProvider) => Promise<void>;
}

export function CodexProviderFormModal({ isOpen, onClose, onSave }: CodexProviderFormModalProps) {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [config, setConfig] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSave({
        id,
        name,
        settingsConfig: {
          auth: apiKey.trim() ? { OPENAI_API_KEY: apiKey } : {},
          config,
        },
        category: 'custom',
        createdAt: Date.now(),
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) onClose();
    }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>新增 Codex Provider</DialogTitle>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-id">Provider ID</Label>
            <Input id="codex-provider-id" value={id} onChange={(event) => setId(event.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-name">名称</Label>
            <Input id="codex-provider-name" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-api-key">API Key</Label>
            <Input id="codex-provider-api-key" value={apiKey} onChange={(event) => setApiKey(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-config">config.toml 片段</Label>
            <Textarea
              id="codex-provider-config"
              className="min-h-48 font-mono text-xs"
              value={config}
              onChange={(event) => setConfig(event.target.value)}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>取消</Button>
            <Button type="submit" disabled={isSaving}>保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

Expected: provider modal uses shadcn/ui `Dialog`、`Input`、`Textarea`、`Button`、`Label`; no custom modal overlay or raw form controls remain in this file.

- [ ] **Step 3: Wire provider view into `App.tsx`**

Modify `D:/Work/codex-manager/codex-manager/src/App.tsx`:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { CodexProviderPanel } from './components/providers/CodexProviderPanel';
import { CodexProviderFormModal } from './components/providers/CodexProviderFormModal';
import { useCodexProviderStore } from './stores/useCodexProviderStore';
```

Inside `App()` state declarations:

```tsx
  const [activeView, setActiveView] = useState<'accounts' | 'providers'>('accounts');
  const [showProviderForm, setShowProviderForm] = useState(false);
  const codexProviderStore = useCodexProviderStore();
```

Inside load effect:

```tsx
      await codexProviderStore.loadProviders();
```

Wrap the `<main className="max-w-7xl mx-auto px-6 py-8">...</main>` contents with shadcn tabs. Move the already shadcn-refactored account-management JSX from Task 7 into `TabsContent value="accounts"` in this exact order: current error alert block, `isInitializing` block, initial `isLoading` block, `EmptyState` block, account-list card block.

```tsx
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Tabs value={activeView} onValueChange={(value) => setActiveView(value as 'accounts' | 'providers')}>
            <TabsList className="mb-5">
              <TabsTrigger value="accounts">账号</TabsTrigger>
              <TabsTrigger value="providers">Provider</TabsTrigger>
            </TabsList>

            <TabsContent value="accounts" className="mt-0">
              {error && errorAlert}
              {isInitializing && accounts.length === 0 && initializingState}
              {isLoading && accounts.length === 0 && !isInitializing && loadingState}
              {hasLoadedAccounts && !isLoading && !isInitializing && accounts.length === 0 && emptyState}
              {accounts.length > 0 && accountListCard}
            </TabsContent>

            <TabsContent value="providers" className="mt-0">
              <CodexProviderPanel
                providers={codexProviderStore.providers}
                currentProviderId={codexProviderStore.currentProviderId}
                isLoading={codexProviderStore.isLoading}
                onAdd={() => setShowProviderForm(true)}
                onRefresh={codexProviderStore.loadProviders}
                onSwitch={(provider) => {
                  void codexProviderStore.switchProvider(provider.id);
                }}
                onDelete={(provider) => {
                  void codexProviderStore.removeProvider(provider.id);
                }}
              />
            </TabsContent>
          </Tabs>
        </main>
```

If moving large JSX blocks makes `App.tsx` hard to read, extract them into local constants immediately before `return (`. Those constants must use shadcn components introduced in Task 7 and must not introduce raw `button`、`input`、`textarea`、`select` elements outside `src/components/ui`.

Add modal near existing modals:

```tsx
      <CodexProviderFormModal
        isOpen={showProviderForm}
        onClose={() => setShowProviderForm(false)}
        onSave={codexProviderStore.saveProvider}
      />
```

Expected: top-level view switching uses shadcn/ui `Tabs`; provider panel is visible only on the Provider tab; account JSX behavior is unchanged except for being inside `TabsContent value="accounts"`.

- [ ] **Step 4: Run frontend checks**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npm run lint -- --fix
npm run lint
npx tsc -b
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src/App.tsx D:/Work/codex-manager/codex-manager/src/components/providers
git commit -m "feat: add codex provider management ui"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 9: Replace Minimal Switch With Provider Live Config Write

**Files:**
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/config_toml.rs`
- Modify: `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/provider_store.rs`

- [ ] **Step 1: Add live config writer**

Append to `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/config_toml.rs`:

```rust
use serde_json::Value;

pub fn prepare_provider_live_config(settings_config: &Value) -> Result<String, String> {
    let config = settings_config
        .get("config")
        .and_then(|value| value.as_str())
        .ok_or_else(|| "Codex provider settingsConfig.config is required".to_string())?;

    config
        .parse::<DocumentMut>()
        .map_err(|error| error.to_string())?;

    Ok(config.to_string())
}
```

- [ ] **Step 2: Write provider config during switch**

Modify `switch_codex_provider` in `D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider/commands.rs`:

```rust
use super::config_toml::prepare_provider_live_config;
```

Replace config preparation:

```rust
    let store = load_store()?;
    let provider = store
        .providers
        .get(&id)
        .ok_or_else(|| format!("Provider \"{id}\" is not saved in Codex Manager"))?;
    let provider_config = prepare_provider_live_config(&provider.settings_config)?;
    let next_config = set_root_provider_in_config_text(&provider_config, &id)?;
```

Keep backup, file write, session rewrite, SQLite sync, then update store current provider.

Expected: switching a saved provider writes that provider's `settingsConfig.config` into `~/.codex/config.toml`, then enforces root `model_provider = "<id>"`.

- [ ] **Step 3: Re-run Rust tests**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --test codex_provider_config_toml
cargo test --test codex_provider_sync
cargo test --lib
```

Expected: PASS.

- [ ] **Step 4: Commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager/src-tauri/src/codex_provider
git commit -m "feat: write saved codex provider live config"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

### Task 10: Final Verification

**Files:**
- All changed files under `D:/Work/codex-manager/codex-manager`

- [ ] **Step 1: Run ESLint auto-fix**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npm run lint -- --fix
```

Expected: command exits 0 or fixes lint issues.

- [ ] **Step 2: Run ESLint**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npm run lint
```

Expected: PASS.

- [ ] **Step 3: Run TypeScript check**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npx tsc -b
```

Expected: PASS.

- [ ] **Step 4: Run targeted frontend tests**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npx vitest run tests/codexProviderStore.test.ts
```

Expected: PASS.

- [ ] **Step 5: Verify there are no JavaScript source/config files**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
rg --files -g "!node_modules/**" -g "!dist/**" -g "!src-tauri/target/**" | rg "\.(js|jsx|mjs|cjs)$"
```

Expected: no output. If any `.js`、`.jsx`、`.mjs`、`.cjs` file appears, convert it to TypeScript/TSX or remove it before continuing.

- [ ] **Step 6: Verify app UI uses shadcn primitives**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
rg -n "<button|<input|<textarea|<select|primary-btn|secondary-btn|icon-btn|form-input|form-textarea|dash-card" src -g "*.tsx" -g "!src/components/ui/**"
```

Expected: no output. If output appears, replace the raw primitive or legacy class with the corresponding shadcn/ui component.

- [ ] **Step 7: Run targeted Rust tests**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager\src-tauri
cargo test --test codex_provider_config_toml
cargo test --test codex_provider_sync
cargo test --lib
```

Expected: PASS.

- [ ] **Step 8: Run the app for manual smoke test**

Run:

```powershell
Set-Location D:\Work\codex-manager\codex-manager
npm run tauri:dev
```

Expected: app opens, account management loads with shadcn/ui components, auth dialogs use shadcn dialogs/inputs/buttons, Provider tab loads, adding a provider saves it, switching provider updates `~/.codex/config.toml` and does not overwrite `~/.codex/auth.json`.

- [ ] **Step 9: Final commit**

Run:

```bash
git add D:/Work/codex-manager/codex-manager
git commit -m "feat: unify codex manager tools"
```

Expected: commit succeeds or no-op is recorded when outside git.

---

## Self-Review

Spec coverage:
- `codex-auth-manager` as blueprint: Task 1 copies the app, Task 7 preserves auth/account behavior while replacing all UI primitives with shadcn/ui.
- `codex-provider-sync` migration: Tasks 3, 5, and 9 cover config provider switching, rollout JSONL sync, SQLite sync, backup, and status-ready primitives.
- `cc-switch` limited migration: Tasks 2, 6, 8, and 9 cover shadcn/ui primitives plus only Codex provider type/API/UI/live config write; excluded multi-app, proxy, MCP, session manager, failover, model-test, and usage dashboard.
- TypeScript-only requirement: Task 2 converts ESLint config to TypeScript, Task 5 implements provider sync in Rust instead of copying JS, and Task 10 scans for `.js/.jsx/.mjs/.cjs` files.

Placeholder scan:
- No task uses TBD, TODO, “implement later”, or unspecified fallback fields.
- Ambiguous provider fields are not defaulted. `settingsConfig.config` is required and errors when missing.

Type consistency:
- Frontend `CodexProvider.settingsConfig.config` matches backend `settings_config.config`.
- Tauri command names in `codexProviderApi.ts` match `commands.rs`.
- Switch result fields use camelCase consistently across Rust serde and TypeScript.
