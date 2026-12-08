#!/usr/bin/env python3
"""Block selected dangerous commands, secret access, and protected-file edits."""

import json
import re
import sys


def block(reason: str) -> None:
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }
    }))


event = json.load(sys.stdin)
tool_input = event.get("tool_input", {})
command = tool_input.get("command", "")
tool_name = event.get("tool_name", "")

secret_path = re.compile(
    r"(?<![A-Za-z0-9_.-])\.env(?![A-Za-z0-9_.-])|"
    r"(?<![A-Za-z0-9_.-])(?:id_rsa|id_ed25519)(?![A-Za-z0-9_.-])|"
    r"\.(?:pem|p12|pfx|key)(?:$|[\s\"'])",
    re.I,
)

if tool_name == "Bash":
    if re.search(r"\brm\s+-(?:[^\s]*r[^\s]*f|[^\s]*f[^\s]*r)\b", command):
        block("Blocked by project policy: do not run recursive forced deletion.")
        raise SystemExit(0)
    if re.search(r"\bgit\s+push\b[^\n;&|]*--force(?:-with-lease)?\b", command):
        block("Blocked by project policy: force-push is not allowed.")
        raise SystemExit(0)
    template_copy = command.strip() == "cp .env.example .env"
    if secret_path.search(command) and not template_copy:
        block("Blocked by project policy: do not read or print secrets or private keys.")
        raise SystemExit(0)

protected_paths = (
    ".github/workflows/",
    "backend-fm/src/main/resources/db/migration/",
)
patch_targets = re.findall(
    r"^\*\*\* (?:Add|Update|Delete) File: (.+)$", command, re.M
)
if tool_name == "apply_patch":
    if any(secret_path.search(path) for path in patch_targets):
        block("Blocked by project policy: do not edit secrets or private keys.")
        raise SystemExit(0)
    if any(path in target for path in protected_paths for target in patch_targets):
        block("Blocked by project policy: workflow files and database migrations require explicit user approval before editing.")
        raise SystemExit(0)

mutation = re.search(
    r"\b(?:mv|cp|tee|sed\s+-i|perl\s+-i|git\s+(?:checkout|restore))\b|(?:>|>>)",
    command,
)
if tool_name == "Bash" and mutation and any(path in command for path in protected_paths):
    block("Blocked by project policy: workflow files and database migrations require explicit user approval before editing.")
