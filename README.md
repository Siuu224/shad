# shad

Clean, hardened **Shadowrocket** and **Egern** configurations optimized for Vietnam. All bundled scripts are audited and hosted directly in this repository — no external third-party script dependencies remain.

## Import Links

Each link sits in its own block so you can use GitHub's **one-click copy button**.

### Main Profiles

**Shadowrocket**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/shadowrocket.conf
```

**Egern**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/egern/egern.yaml
```

### Shadowrocket Modules

**Locket Gold**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/Locket_ohb.sgmodule
```

**BeautyPlus**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/BeautyPlus.sgmodule
```

**Camera360**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/Camera360.sgmodule
```

**SODA**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/SODA.sgmodule
```

**SNOW**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/snow.sgmodule
```

### Egern Modules

**Locket Gold**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/locket_gold.yaml
```

**BeautyPlus**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/beautyplus.yaml
```

**Camera360**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/camera360.yaml
```

**SODA**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/soda.yaml
```

**SNOW**
```text
https://raw.githubusercontent.com/Siuu224/shad/main/egern/modules/snow.yaml
```

> `scripts/PicArt.js` is kept as a standalone script without a bundled module.

## Quick Start

1. Copy a main profile URL above and import it into **Shadowrocket** or **Egern**.
2. Add your own proxy nodes or subscription inside the app (no nodes are bundled).
3. If you enable modules that intercept HTTPS, generate and trust your own CA certificate in the app first, then turn on `MITM`.

## Security Notes

- No `ca-p12` certificates or passphrases are stored in this repository.
- `MITM`, `http_captures`, and all Egern modules are **disabled by default**.
- All module scripts (`Locket`, `BeautyPlus`, `Camera360`, `SODA`, `SNOW`) are hosted and audited locally under `scripts/`.
- Removed `itunes.sgmodule` (upstream `iTunes.js` contains `jsjiami.com.v5` obfuscated code and can break App Store sign-in) and `YouTube Enhance` (referenced unpinned `master` scripts calling an external Cloudflare Worker).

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
├── scripts/                  # Audited, self-hosted JS scripts
└── tools/
    └── validate.py           # Syntax, regex/ReDoS, security, and URL validator
```

## Local Validation

```bash
python3 tools/validate.py
python3 tools/validate.py --check-urls
```

Requirements: `python3`, `node`, and either `PyYAML` or `ruby` (preinstalled on macOS and GitHub runners).
