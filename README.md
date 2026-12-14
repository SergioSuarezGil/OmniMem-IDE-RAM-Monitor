<div align="center">

# ⚡ OmniMem – IDE RAM Monitor

**Monitor editor memory and find duplicate extension versions in VS Code and compatible desktop editors.**

[![Version](https://img.shields.io/badge/VS%20Marketplace-v1.2.0-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=SergioSuarezGil.omnimem)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20runtime-brightgreen.svg)]()
[![Tested with Node](https://img.shields.io/badge/tests-node%3Atest-informational.svg)]()
[![VS Code Marketplace](https://img.shields.io/badge/VS%20Code-Marketplace-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=SergioSuarezGil.omnimem)
[![Open VSX](https://img.shields.io/badge/Open%20VSX-Registry-C160EF?logo=eclipseide&logoColor=white)](https://open-vsx.org/extension/SergioSuarezGil/omnimem)
[![GitHub Releases](https://img.shields.io/badge/Download-VSIX-181717?logo=github&logoColor=white)](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/releases)

</div>

---

## 📖 Overview

**OmniMem** shows the summed memory of processes matching your editor’s executable or macOS app bundle. Multiple windows can contribute to the same reading. Shared memory can be counted more than once, so the percentage can exceed 100%.

OmniMem also checks the extensions directory for multiple installed versions of the same extension.

---

## 📸 Screenshots

<div align="center">
  <p><em>Status bar preview showing real-time memory consumption:</em></p>
  <img src="./assets/preview.png" alt="OmniMem Status Bar Preview" />
</div>

---

## ✨ Features

- **⚡ Real-Time RAM in Status Bar**: Shows summed RSS on macOS and Linux or summed working set on Windows.
- **🎨 Configurable Display Formats**: Choose how memory is formatted (`used/total`, `usedOnly`, `percentage`, or `compact`).
- **🔍 Duplicate Extension Detector**: Scans your active editor's extensions directory and reports extensions with multiple leftover versions on disk.
- **🚀 Zero Runtime Dependencies**: Uses the Node.js and VS Code APIs built into the host.
- **🔄 Live Hot-Reloading**: Configuration changes (refresh interval, format) apply immediately without restarting the editor.
- **🛠️ Click-to-Refresh**: Click the status bar item to refresh. Requests during a running scan are skipped.

---

## 🌐 Supported Editors

OmniMem 1.2.0 requires a Node.js extension host with VS Code API `^1.106.0` (1.106.0 or later within 1.x). Forks may use a different product version. Check the underlying VS Code version in **Help → About**. Browser-only extension hosts cannot run the process scanner.

| Desktop editor | VS Code API tested on macOS |
| --- | --- |
| Visual Studio Code | 1.150.0 |
| Grok Build (Cursor) | 1.147.0 |
| Devin Desktop (Windsurf) | 1.141.2 |
| Antigravity IDE | 1.107.0 |
| Qoder IDE | 1.106.3 |

On macOS, each editor above installed the VSIX in an isolated profile, activated OmniMem, ran both commands and returned a positive memory reading. The process count can include other windows of the same application. Windows and Linux CI exercise process capture independently of any specific editor.

| Desktop builds to test | Editors |
| --- | --- |
| Code OSS distributions and mainstream editors | VS Code Insiders, Code OSS, VSCodium, Kiro, TRAE, Positron |
| Other commercial editors | CodeBuddy IDE, CodeFlicker, Comate AI IDE, CodeArts Agent IDE |
| Regional editions | Qoder CN IDE, CodeBuddy CN |
| Community editors | CortexIDE, OpenCursor, Ren IDE, Lucid IDE, Parallax Desktop, Volt |

These builds are pending individual verification. Check the underlying VS Code API version first. For example, a Volt build based on Code OSS 1.105 falls below the 1.106.0 minimum. Verify regional editions separately because their extension policies and API versions can differ.

**Experimental remote setups** include code-server, OpenVSCode Server, Codespaces, Remote SSH and development containers. The status bar uses the extension host’s RAM total. If several sessions share a Node executable, the reported sum may include unrelated processes. The browser or local desktop can run on a different machine.

---------------------------- | :---------------------- | :----------- |
| **Visual Studio Code**        | macOS / Linux / Windows | Full Support |
| **Grok Build (Cursor)**       | macOS / Linux / Windows | Full Support |
| **Devin Desktop (Windsurf)**  | macOS / Linux / Windows | Full Support |
| **Antigravity IDE**           | macOS / Linux / Windows | Full Support |
| **TRAE**                       | macOS / Linux / Windows | Full Support |
| **VSCodium**                  | macOS / Linux / Windows | Full Support |
| **Positron**                  | macOS / Linux / Windows | Full Support |
| **Kiro**                      | macOS / Linux / Windows | Expected     |

Expected on other VS Code–compatible hosts that can install this VSIX or the Open VSX build (for example Qoder, CodeBuddy, CodeFlicker, Comate, CodeArts, Volt, and server hosts such as code-server). Path-based matching should work once the extension loads; those hosts are not separately smoke-tested for every release.

**Out of scope:** editors without the VS Code extension API (Zed, Lapce, Helix, JetBrains IDEs, Neovim, Emacs, Sublime, and similar), and agent/CLI apps that are not extension hosts.

Canonical product names: list **Grok Build (Cursor)** and **Devin Desktop (Windsurf)** once each — not as separate Cursor/Windsurf rows. Do not list archived or experimental Void-family forks as separate products; the Expected catch-all covers other Code-OSS / Open VSX hosts.

---

## ⚙️ Configuration

You can customize **OmniMem** via your editor's `settings.json` or through the Settings UI (`OmniMem`):

| Setting                           | Type     | Default        | Description                                                                                                                                                                            |
| :-------------------------------- | :------- | :------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `memoryMonitor.displayFormat`     | `string` | `"used/total"` | Format for the status bar. Options: <br>• `"used/total"` &rarr; `1.5GB/16.0GB`<br>• `"usedOnly"` &rarr; `1.5GB`<br>• `"percentage"` &rarr; `9.4%`<br>• `"compact"` &rarr; `1.5GB (9%)` |
| `memoryMonitor.refreshIntervalMs` | `number` | `5000`         | Refresh frequency in milliseconds (minimum: `1000`).                                                                                                                                   |

---

## ⌨️ Commands

Access these commands from the Command Palette (`Cmd+Shift+P` on macOS, `Ctrl+Shift+P` on Windows/Linux):

- `OmniMem: Refresh Memory Usage` &mdash; Instantly recalculates and updates the status bar.
- `OmniMem: Check Duplicate Extensions` &mdash; Checks your extensions folder for duplicate installed versions and opens a summary report.

---

## 🧠 How It Works (Under the Hood)

OmniMem identifies processes using runtime introspection rather than hardcoded process names:

- **macOS** groups processes by the outermost `.app` bundle containing the extension host. Outside a bundle, it uses the executable path.
- **Linux** matches the executable path at the start of the command line. If `ps` lacks the required options, OmniMem reads `/proc` in batches.
- **Windows** matches the executable path returned by PowerShell and sums working sets.
- **Duplicate detection** scans the parent directory of the installed OmniMem extension asynchronously. It reports versions on disk, including inactive versions.

Processes launched from other paths, including external compilers, can be missing from the sum. If the scanner cannot identify any matching processes, hover over the warning in the status bar for details.

See the [architecture guide](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/blob/develop/docs/architecture.md) for module boundaries and testing.

---

## 📦 Installation

### Marketplace Links

- VS Code Marketplace: https://marketplace.visualstudio.com/items?itemName=SergioSuarezGil.omnimem
- Open VSX Registry: https://open-vsx.org/extension/SergioSuarezGil/omnimem
- GitHub Releases (VSIX): https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/releases

### From GitHub Releases (recommended)

1. Open the repository Releases section.
2. Download the `.vsix` attached to the version you want (for example `omnimem-x.y.z.vsix`).
3. Install it from your editor UI (_Extensions -> Install from VSIX..._) or with CLI.

### From VSIX Package

1. Package or download the `.vsix` file:
   ```bash
   npm run package
   ```
2. Install it in your editor of choice via CLI or through the UI (_Extensions &rarr; Install from VSIX..._):

```bash
# VS Code
code --install-extension omnimem-x.y.z.vsix

# Grok Build (Cursor) — CLI may be `cursor` or `grok-build` depending on install
cursor --install-extension omnimem-x.y.z.vsix
# grok-build --install-extension omnimem-x.y.z.vsix

# Devin Desktop (Windsurf)
devin-desktop --install-extension omnimem-x.y.z.vsix

# Antigravity IDE
antigravity-ide --install-extension omnimem-x.y.z.vsix
```

---

## 🚀 Release Process

Development follows a lightweight Git Flow: feature branches are integrated into `develop`, releases are prepared locally, and only the maintainer promotes `develop` to `main`.

### Required marketplace secrets

`VSCE_PAT` and `OVSX_PAT` are configured as secrets on the GitHub Environment `marketplace-production` (used by the `publish-marketplaces` job), not as ordinary repository secrets alone:

- `VSCE_PAT`: Personal Access Token for VS Code Marketplace publishing.
- `OVSX_PAT`: Personal Access Token for Open VSX publishing.

### Actor gate

The release workflow publish path only runs when `github.actor == 'SergioSuarezGil'` (and the ref is `main`). Pushes or `workflow_dispatch` runs from any other actor are skipped by the job-level `if` condition.

### Preparing and publishing a release

Run the release script from a clean `develop` branch:

```bash
# Infer patch, minor, or major from commits since the latest version tag
npm run release

# Optionally request an equal or higher version increment
npm run release -- minor
```

The script verifies the branch history, runs tests, packages the extension, updates the version, and generates `CHANGELOG.md`. It does not commit, tag, push, merge, or publish anything.

After reviewing and committing the generated files, push `develop` and merge it into `main`. A push to `main` by the maintainer runs `.github/workflows/release.yml`, which validates the prepared version, publishes to both marketplaces, and creates the tag and GitHub Release (pinned to the committing SHA via `target_commitish`).

### About VS Code Marketplace vs other editors

- **VS Code / Grok Build (Cursor) / Devin Desktop (Windsurf) / Antigravity IDE / Kiro / TRAE / other VSIX hosts**: many forks can install VSIX directly, and some also consume Marketplace-compatible sources.
- **VSCodium** usually relies on **Open VSX**, not Microsoft Marketplace.
- Publishing to both **VS Code Marketplace** and **Open VSX** maximizes compatibility and avoids manual duplication.

## 🛠️ Development & Testing

### Prerequisites

- Node.js 22 or later. If you use `nvm`, run `nvm use` from the repository root.

```bash
# Install dependencies
npm install

# Run unit test suite
npm test

# Run tests with code coverage report
npm run test:coverage

# Build VSIX package
npm run package
```

### Commit types and release impact

The release process uses Conventional Commit types to determine whether a new version is required and which version component to increment.

| Commit type | Release impact |
| --- | --- |
| `feat:` | Minor |
| `fix:` | Patch |
| `perf:` | Patch |
| `refactor:` | Patch |
| `feat!:` or `BREAKING CHANGE:` | Major |
| `docs:` | No release |
| `test:` | No release |
| `ci:` | No release |
| `chore:` | Patch |
| `style:` | No release |
| `infra:` | No release |

Add `[skip release]` to a commit message when a normally publishable change should not create a new release:

```text
fix: adjust development-only diagnostics [skip release]
```

---

## 📄 License

MIT © 2026
