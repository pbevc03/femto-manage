#!/usr/bin/env python3
"""Lint changed source files after Codex applies a patch."""

import json
import subprocess
import sys
from pathlib import Path


def emit_context(message: str) -> None:
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PostToolUse",
            "additionalContext": message,
        }
    }))


root = Path(__file__).resolve().parents[2]


def git_files(*args: str) -> set[str]:
    result = subprocess.run(
        ["git", *args], cwd=root, text=True, capture_output=True, check=False
    )
    return set(result.stdout.splitlines()) if result.returncode == 0 else set()


changed = git_files("diff", "HEAD", "--name-only", "--diff-filter=ACMR")
changed |= git_files("ls-files", "--others", "--exclude-standard")
frontend = sorted(
    path for path in changed
    if path.startswith("frontend-fm/src/")
    and Path(path).suffix in {".js", ".jsx", ".ts", ".tsx"}
)
backend_changed = any(
    path.startswith("backend-fm/src/") and path.endswith(".java")
    for path in changed
)

commands: list[tuple[list[str], Path]] = []
if frontend:
    eslint = root / "frontend-fm/node_modules/.bin/eslint"
    if eslint.exists():
        commands.append(([str(eslint), *frontend], root / "frontend-fm"))
    else:
        emit_context("Samodejni frontend lint je preskočen: namesti odvisnosti z npm ci v frontend-fm/.")
if backend_changed:
    wrapper = root / "backend-fm/mvnw"
    if wrapper.exists():
        commands.append(([str(wrapper), "--batch-mode", "validate"], root / "backend-fm"))

for command, cwd in commands:
    result = subprocess.run(command, cwd=cwd, text=True, capture_output=True, check=False)
    if result.returncode != 0:
        detail = (result.stdout + result.stderr).strip()[-4000:]
        print(json.dumps({
            "decision": "block",
            "reason": f"Samodejni lint ni uspel. Popravi napake pred nadaljevanjem.\n{detail}",
        }))
        raise SystemExit(0)

if commands:
    emit_context("Samodejni lint spremenjene izvorne kode je uspel.")
