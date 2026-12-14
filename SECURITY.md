# Security Policy

## Supported Versions

Only the latest published OmniMem release line receives security updates.

The [latest published release](https://github.com/SergioSuarezGil/OmniMem-IDE-RAM-Monitor/releases/latest) determines the supported minor line. For example, publishing 1.2.0 moves support from 1.1.x to 1.2.x.

## Reporting a Vulnerability

**Do not** open a public GitHub issue, discussion, or pull request with vulnerability details.

Please report privately via **GitHub Private Vulnerability Reporting**:

1. Open the repository **Security** tab.
2. Choose **Report a vulnerability**.

If that form is unavailable, open a public issue titled `Security contact request` **without** vulnerability details and wait for a private channel.

### Please include

- OmniMem version
- Host editor and version (VS Code, Grok Build / Cursor, VSCodium, etc.)
- OS and architecture
- Steps to reproduce and expected vs actual behavior
- Impact (what an attacker could do) and any proof of concept

### What to expect

This project is maintained by a single maintainer on a best-effort basis:

- Acknowledgment within **7 business days**
- Initial assessment when capacity allows
- Coordinated disclosure: fix first, then advisory / release notes
- Credit in the advisory/CHANGELOG unless you prefer to remain anonymous

## Scope

**In scope:** OmniMem extension code, packaging, and release artifacts published from this repository.

**Out of scope:** vulnerabilities only in third-party dependencies (report upstream when possible), the host editor itself, and generic resource-exhaustion findings without a concrete OmniMem impact.
