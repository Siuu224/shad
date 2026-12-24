#!/usr/bin/env python3
"""Validate Shadowrocket config, modules, Egern YAML, regexes, and JS syntax."""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHADOWROCKET_CONF = ROOT / "shadowrocket" / "shadowrocket.conf"
MODULES_DIR = ROOT / "shadowrocket" / "modules"
EGERN_YAML = ROOT / "egern" / "egern.yaml"
SCRIPTS_DIR = ROOT / "scripts"

BUILTIN_POLICIES = {"DIRECT", "PROXY", "REJECT", "REJECT-DICT", "REJECT-ARRAY", "REJECT-200", "REJECT-IMG", "REJECT-TINYGIF", "REJECT-DROP", "REJECT-NO-DROP"}
NESTED_QUANTIFIER_RE = re.compile(r"\((?:[^()]*[+*][^()]*)\)(?:[+*]|\{\d*,\d*\})")


def check_regex(pattern: str, context: str, errors: list[str]) -> None:
    try:
        re.compile(pattern)
    except re.error as exc:
        errors.append(f"[REGEX] Invalid regex in {context}: {pattern!r} ({exc})")
        return

    if NESTED_QUANTIFIER_RE.search(pattern):
        errors.append(f"[REDOS] Potential nested quantifier in {context}: {pattern!r}")


def check_security_text(path: Path, text: str, errors: list[str], warnings: list[str]) -> None:
    rel = path.relative_to(ROOT)
    if re.search(r"^\s*ca[-_]p12\s*[:=]\s*\S+", text, flags=re.MULTILINE | re.IGNORECASE):
        errors.append(f"[SECURITY] Hardcoded ca-p12 found in {rel}")
    if re.search(r"^\s*ca[-_]passphrase\s*[:=]\s*\S+", text, flags=re.MULTILINE | re.IGNORECASE):
        errors.append(f"[SECURITY] Hardcoded ca-passphrase found in {rel}")
    if "mirror.ghproxy.com" in text:
        warnings.append(f"[SECURITY] Third-party proxy mirror.ghproxy.com in {rel}")
    if re.search(r"http://(?!www\.gstatic\.com/generate_204|127\.0\.0\.1|localhost)", text):
        warnings.append(f"[SECURITY] Plain HTTP URL found in {rel}")
    if "max-size=-1" in text:
        warnings.append(f"[PERF] Unbounded max-size=-1 found in {rel}")
    if "script-update-interval=0" in text:
        warnings.append(f"[SECURITY] Aggressive script-update-interval=0 found in {rel}")
    if "vuong2023" in text:
        errors.append(f"[REF] Old upstream URL vuong2023 left in {rel}")


def validate_shadowrocket_conf(errors: list[str], warnings: list[str]) -> None:
    text = SHADOWROCKET_CONF.read_text(encoding="utf-8")
    check_security_text(SHADOWROCKET_CONF, text, errors, warnings)

    sections: dict[str, list[str]] = {}
    current: str | None = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or line.startswith(";"):
            continue
        m = re.match(r"^\[([^\]]+)\]$", line)
        if m:
            current = m.group(1).strip()
            sections.setdefault(current, [])
            continue
        if current:
            sections[current].append(line)

    defined_groups: set[str] = set()
    for line in sections.get("Proxy Group", []):
        if "=" not in line:
            errors.append(f"[CONF] Invalid Proxy Group line: {line}")
            continue
        name, rhs = [part.strip() for part in line.split("=", 1)]
        defined_groups.add(name)
        m_filter = re.search(r"policy-regex-filter=(.+)$", rhs)
        if m_filter:
            check_regex(m_filter.group(1).strip(), f"shadowrocket.conf [Proxy Group] {name}", errors)
        if rhs.startswith("select,"):
            parts = [p.strip() for p in rhs.split(",")[1:] if p.strip()]
            seen_select = [p for p in parts if p.lower() == "select"]
            if seen_select:
                errors.append(f"[CONF] Duplicate 'select' token inside group {name}: {line}")

    all_policies = BUILTIN_POLICIES | defined_groups

    for line in sections.get("Proxy Group", []):
        name, rhs = [part.strip() for part in line.split("=", 1)]
        if rhs.startswith("select,"):
            for target in [p.strip() for p in rhs.split(",")[1:] if p.strip()]:
                if "=" in target:
                    continue
                if target not in all_policies:
                    errors.append(f"[CONF] Unknown policy {target!r} referenced in group {name!r}")

    for line in sections.get("Rule", []):
        parts = [p.strip() for p in line.split(",")]
        if len(parts) < 2:
            errors.append(f"[CONF] Invalid rule line: {line}")
            continue
        rule_type = parts[0]
        policy = parts[1] if rule_type == "FINAL" else parts[2] if len(parts) >= 3 else None
        if not policy:
            errors.append(f"[CONF] Missing policy in rule: {line}")
            continue
        if policy not in all_policies:
            errors.append(f"[CONF] Unknown policy {policy!r} in rule: {line}")

    for line in sections.get("URL Rewrite", []):
        pattern = line.split()[0]
        check_regex(pattern, "shadowrocket.conf [URL Rewrite]", errors)


def validate_modules(errors: list[str], warnings: list[str]) -> None:
    for path in sorted(MODULES_DIR.glob("*.sgmodule")):
        text = path.read_text(encoding="utf-8")
        check_security_text(path, text, errors, warnings)
        for line in text.splitlines():
            m = re.search(r"pattern=([^,\s]+)", line)
            if m:
                check_regex(m.group(1), f"{path.relative_to(ROOT)}", errors)
            m_script = re.search(r"script-path=https://raw\.githubusercontent\.com/Siuu224/shad/main/([^,\s]+)", line)
            if m_script:
                target = ROOT / m_script.group(1)
                if not target.exists():
                    errors.append(f"[REF] Module {path.name} points to missing file: {m_script.group(1)}")


def validate_egern_yaml(errors: list[str], warnings: list[str]) -> None:
    text = EGERN_YAML.read_text(encoding="utf-8")
    check_security_text(EGERN_YAML, text, errors, warnings)

    ruby_script = "require 'yaml'; require 'json'; puts JSON.generate(YAML.load_file(ARGV[0]))"
    proc = subprocess.run(["ruby", "-e", ruby_script, str(EGERN_YAML)], capture_output=True, text=True)
    if proc.returncode != 0:
        errors.append(f"[YAML] Failed to parse egern.yaml: {proc.stderr.strip()}")
        return

    data = json.loads(proc.stdout)

    # DNS check
    upstreams = (data.get("dns") or {}).get("upstreams") or {}
    for upstream_name, urls in upstreams.items():
        for url in urls:
            if url != url.strip():
                errors.append(f"[YAML] Leading/trailing whitespace in dns.upstreams.{upstream_name}: {url!r}")

    # Policy groups & cycle check
    groups: dict[str, list[str]] = {}
    for entry in data.get("policy_groups") or []:
        if not isinstance(entry, dict) or len(entry) != 1:
            errors.append(f"[YAML] Malformed policy_groups entry: {entry}")
            continue
        cfg = next(iter(entry.values()))
        name = cfg.get("name")
        if not name:
            errors.append(f"[YAML] Policy group missing name: {cfg}")
            continue
        groups[name] = list(cfg.get("policies") or [])
        if "filter" in cfg:
            check_regex(cfg["filter"], f"egern.yaml policy_groups.{name}", errors)

    all_policies = BUILTIN_POLICIES | set(groups.keys())
    for name, policies in groups.items():
        for target in policies:
            if target not in all_policies:
                errors.append(f"[YAML] Unknown policy {target!r} referenced by group {name!r}")

    # Simple DFS cycle check across policy groups
    def has_cycle(node: str, visiting: set[str], visited: set[str]) -> bool:
        if node in visiting:
            return True
        if node in visited or node not in groups:
            return False
        visiting.add(node)
        for nxt in groups[node]:
            if has_cycle(nxt, visiting, visited):
                return True
        visiting.remove(node)
        visited.add(node)
        return False

    visited: set[str] = set()
    for name in groups:
        if has_cycle(name, set(), visited):
            errors.append(f"[YAML] Circular policy group reference involving {name!r}")
            break

    # Rules check
    for entry in data.get("rules") or []:
        cfg = next(iter(entry.values()))
        policy = cfg.get("policy")
        if policy not in all_policies:
            errors.append(f"[YAML] Unknown policy {policy!r} in rule: {entry}")

    # Header rewrites check
    for entry in data.get("header_rewrites") or []:
        cfg = next(iter(entry.values()))
        if "match" in cfg:
            check_regex(cfg["match"], "egern.yaml header_rewrites", errors)

    # Scriptings check
    for entry in data.get("scriptings") or []:
        cfg = next(iter(entry.values()))
        if "match" in cfg:
            check_regex(cfg["match"], f"egern.yaml scriptings.{cfg.get('name', '?')}", errors)
        interval = cfg.get("update_interval")
        if isinstance(interval, (int, float)) and interval < 3600:
            warnings.append(f"[PERF] Short update_interval ({interval}s) for script {cfg.get('name', '?')}")
        url = cfg.get("script_url", "")
        m_local = re.search(r"raw\.githubusercontent\.com/Siuu224/shad/main/([^?\s]+)", url)
        if m_local and not (ROOT / m_local.group(1)).exists():
            errors.append(f"[REF] egern.yaml script_url points to missing file: {m_local.group(1)}")

    # Modules check
    for mod in data.get("modules") or []:
        url = str(mod.get("url", ""))
        if not url.startswith("https://"):
            errors.append(f"[YAML] Module {mod.get('name')} has non-HTTPS or invalid URL: {url!r}")


def validate_scripts(errors: list[str]) -> None:
    for path in sorted(SCRIPTS_DIR.glob("*.js")):
        proc = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        if proc.returncode != 0:
            errors.append(f"[JS] Syntax error in {path.relative_to(ROOT)}: {proc.stderr.strip()}")


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    validate_shadowrocket_conf(errors, warnings)
    validate_modules(errors, warnings)
    validate_egern_yaml(errors, warnings)
    validate_scripts(errors)

    for w in warnings:
        print(f"WARN: {w}")
    for e in errors:
        print(f"ERROR: {e}")

    if errors:
        print(f"\nValidation FAILED with {len(errors)} error(s) and {len(warnings)} warning(s).")
        return 1

    print(f"Validation PASSED with 0 errors and {len(warnings)} warning(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
