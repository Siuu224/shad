# shad

Clean, hardened **Shadowrocket** and **Egern** configurations optimized for Vietnam.

## Import Links

### Main Profiles

| App | Raw URL |
| --- | --- |
| **Shadowrocket** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/shadowrocket.conf` |
| **Egern** | `https://raw.githubusercontent.com/Siuu224/shad/main/egern/egern.yaml` |

### Shadowrocket Modules

| Module | Raw URL | Script Source |
| --- | --- | --- |
| **Locket Gold** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/Locket_ohb.sgmodule` | This repo |
| **BeautyPlus** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/BeautyPlus.sgmodule` | This repo |
| **Camera360** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/Camera360.sgmodule` | Third-party (GitLab, SHA-pinned) |
| **SODA** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/SODA.sgmodule` | Third-party (GitHub, SHA-pinned) |
| **SNOW** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/snow.sgmodule` | Third-party (GitHub, SHA-pinned) |
| **iTunes** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/itunes.sgmodule` | Third-party (GitHub, SHA-pinned) |

### Egern Modules

| Module | Raw URL | Script Source |
| --- | --- | --- |
| **Locket Gold** | `https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/locket_gold.yaml` | This repo |
| **BeautyPlus** | `https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/beautyplus.yaml` | This repo |

> `scripts/PicArt.js` is kept as a standalone script without a bundled module.

## Quick Start

1. Copy a main profile URL above and import it into **Shadowrocket** or **Egern**.
2. Add your own proxy nodes or subscription inside the app (no nodes are bundled).
3. If you enable modules that intercept HTTPS, generate and trust your own CA certificate in the app first, then turn on `MITM`.

## Security Notes

- No `ca-p12` certificates or passphrases are stored in this repository.
- `MITM`, `http_captures`, and all Egern modules are **disabled by default**.
- Third-party scripts and modules (`Camera360`, `SODA`, `SNOW`, `iTunes`, `YouTube Enhance`) are **pinned to exact commit SHAs** to prevent unexpected upstream changes.

## Repository Layout

```text
shad/
├── .github/workflows/
│   └── validate.yml          # CI validation + weekly URL check
├── shadowrocket/
│   ├── shadowrocket.conf     # Main Shadowrocket profile
│   └── modules/              # Shadowrocket .sgmodule files
├── egern/
│   ├── egern.yaml            # Main Egern profile
│   └── modules/              # Standalone Egern YAML modules
├── scripts/                  # Cleaned JS scripts
└── tools/
    └── validate.py           # Syntax, regex/ReDoS, security, and URL validator
```

## Local Validation

```bash
python3 tools/validate.py
python3 tools/validate.py --check-urls
```

Requirements: `python3`, `node`, and either `PyYAML` or `ruby` (preinstalled on macOS and GitHub runners).
