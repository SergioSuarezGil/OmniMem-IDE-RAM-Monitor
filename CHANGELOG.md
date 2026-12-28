## [1.2.3](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.2.2...v1.2.3) (2026-12-28)

### Security

- raise the `minimatch` override to `^11.0.25` (lockfile 11.0.28) to include the 11.0.23 fix for GHSA-69rp-mmxg-f33g and the 11.0.25 fix for GHSA-p9q2-3w37-w9wr

### Maintenance

- bump conventional-changelog-conventionalcommits to 10.4.3 (Dependabot via #53)
- pin `softprops/action-gh-release` to 3.1.1

## [1.2.2](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.2.1...v1.2.2) (2026-12-21)

### Security

- force patched `semver` 7.8.6 to clear GHSA-rfgr-cjwv-66j6 / CVE-2026-137201
- raise the `minimatch` override to `^11.0.14` (lockfile 11.0.20) to include the 11.0.14 fix for GHSA-x3pc-7mcg-p4r2

### Maintenance

- bump TypeScript to 7.1.2 (Dependabot via #48)
- pin `softprops/action-gh-release` to 3.0.6

## [1.2.1](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.2.0...v1.2.1) (2026-12-15)

### Fixes

- Handle malformed PowerShell process data without crashing the parser or displaying `NaN` memory usage.
- Apply display format changes to the current reading without launching another process capture.
- Remove the duplicate compatibility table from the README bundled with the extension.

## [1.2.0](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.1.5...v1.2.0) (2026-12-14)

### Compatibility

- Lower the VS Code API requirement to 1.106.0 and compile against that version.
- Verify VSIX installation, activation, both commands and memory readings on macOS in VS Code, Grok Build, Devin Desktop, Antigravity IDE and Qoder IDE.

### Refactoring

- Separate process capture, matching, formatting and editor UI.
- Read extension folders asynchronously when checking for duplicate versions.

### Documentation

- Document verified editors, candidates for testing and measurement limits in remote hosts and when processes share memory.
- Add an architecture guide and a checklist for testing multiple editors and windows.

### Maintenance

- Align `@types/node` with the Node.js 22 baseline used in CI.

## [1.1.5](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.1.4...v1.1.5) (2026-12-14)

### Maintenance

- bump ovsx to 1.5.0 and refresh @types/node / @types/vscode (Dependabot #34–#36 via #37)
- set engines.vscode and @types/vscode to ^1.146.0 so Grok Build desktop (Extension API ~1.147) is not blocked
- raise undici override to ^8.14.1 and add minimatch ^11.0.13 override to clear npm audit

## [1.1.4](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.1.3...v1.1.4) (2026-12-09)

### Maintenance

- adopt @vscode/vsce 4.1.1, ovsx 1.4.0, conventional-changelog 8.1.3, and conventional-changelog-conventionalcommits 10.4.1
- raise the Node.js toolchain pin from 20 to 22 (engines, .nvmrc, CI/release workflows, Alpine smoke image)
- fold Dependabot PRs #29–#32 into one release build

## [1.1.3](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.1.2...v1.1.3) (2026-12-09)

### Maintenance

- bump softprops/action-gh-release to 3.0.5 and actions/setup-node to 7.2.0
- refresh @types/node and @types/vscode within current ranges
- raise the undici override to ^7.30.5 and apply safe npm audit fixes
- add weekly npm coverage to Dependabot

## [1.1.2](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.1.1...v1.1.2) (2026-11-25)

### Bug Fixes

* avoid stacking /proc walks after a timed-out snapshot ([a4eb425](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/a4eb425b8f74bf5f66b2197704289560beef5352))

## [1.1.1](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.1.0...v1.1.1) (2026-11-25)

### Bug Fixes

* bound Linux /proc snapshot reads with a timeout ([4267de7](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/4267de7b606fb36f6686aedaecc4b5e1db5387c7))

## [1.1.0](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.7...v1.1.0) (2026-11-25)

### Features

* improve process detection accuracy and snapshot reliability ([10515c3](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/10515c3466687aa8ee239fa71c75a2d8f2da6833))

### Bug Fixes

* **ci:** pin release tags to push SHA and harden VSIX paths ([f276587](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/f276587eb6205762ace6fe4b9e89a5f0030b8c8f))

## [1.0.7](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.6...v1.0.7) (2026-11-10)

### Bug Fixes

* **ci:** pin release tags to push SHA and harden VSIX paths ([f276587](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/f276587eb6205762ace6fe4b9e89a5f0030b8c8f))

### Maintenance

- bump GitHub Actions dependencies (upload-artifact, setup-node, download-artifact, action-gh-release)
- sync develop with main before release preparation

## [1.0.6](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.5...v1.0.6) (2026-09-17)

### Security

- update the pinned GitHub Release action to v3.0.3
- force the patched undici 7.29.1 dependency in the release toolchain

### Maintenance

- update VS Code typings and changelog tooling

## [1.0.5](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.4...v1.0.5) (2026-08-18)

### Maintenance

- keep the README version badge synchronized automatically during release preparation
- avoid stale Marketplace versions caused by GitHub image caching

## [1.0.4](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.3...v1.0.4) (2026-08-17)

### Testing

- expand the unit suite from 36 to 46 tests
- raise line coverage from 87.67% to 97.73%, with additional branch and function coverage
- cover editor configuration, duplicate scanning, process snapshot errors, and release preparation

### Documentation

- replace the retired Marketplace version badge provider
- add an English social-media infographic for OmniMem

## [1.0.3](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.2...v1.0.3) (2026-08-17)

- ci improvements

## [1.0.2](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.1...v1.0.2) (2026-08-17)

### Features

- ci improvements

## [1.0.1](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/v1.0.0...v1.0.1) (2026-08-17)

### Features

- add marketplace publishing and extension icon ([2f98a4a](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/2f98a4a18bd364d86ed6afe4a9da4d72bb099d5a))
- automate release notes, changelog and marketplace publishing on main ([08b5f0e](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/08b5f0e69ecee8f23984f62e99e4b1b6f4442197))

### Bug Fixes

- **ci:** correct Open VSX conditional in release workflow ([47a3e27](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/47a3e27533ca498a7e1c4a02134fd77b8baab660))

## [1.0.0](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/compare/c85493623972e9e9428e5ce7d3055d2733069231...v1.0.0) (2026-08-17)

### Features

- Initial Release & Highlights ([c854936](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/commit/c85493623972e9e9428e5ce7d3055d2733069231))
