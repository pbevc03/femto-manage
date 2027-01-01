import json
import subprocess
import sys
import tomllib
from pathlib import Path

SCANNER = "snyk-agent-scan==0.7.5"
SKILLS = Path(".agents/skills")
CODEX_CONFIG = Path(".codex/config.toml")
MCP_JSON = Path("agent-scan-mcp.json")
REPORT = Path("agent-scan-report.md")
FAIL_SCORE = 600  # 100 nizko, 300 srednje, 600 visoko, 1000 kritično


def clean(text):
    return " ".join(str(text).split()).replace("|", "\\|").replace("<", "&lt;").replace("@", "@\u200b")


def finish(passed, lines):
    status = "Uspešno" if passed else "Neuspešno"
    REPORT.write_text("\n".join([f"## Snyk Agent Scan: {status}", "", *lines, ""]), encoding="utf-8")
    sys.exit(0 if passed else 1)


targets = []
expected_skills = len(list(SKILLS.glob("*/SKILL.md")))
if expected_skills:
    targets.append(str(SKILLS))

# Skener kot argument sprejme MCP konfiguracijo v JSON, Codex pa uporablja TOML.
servers = {}
if CODEX_CONFIG.exists():
    servers = tomllib.loads(CODEX_CONFIG.read_text(encoding="utf-8")).get("mcp_servers", {})
if servers:
    MCP_JSON.write_text(json.dumps({"mcpServers": servers}), encoding="utf-8")
    targets.append(str(MCP_JSON))

if not targets:
    finish(True, ["Ni konfiguracij za pregled."])

# Zaprt stdin zavrne zagon vsakega MCP strežnika. Ne dodajaj --dangerously-run-mcp-servers.
result = subprocess.run(
    ["pipx", "run", "--spec", SCANNER, "snyk-agent-scan", "scan", "--json", *targets],
    stdin=subprocess.DEVNULL,
    stdout=subprocess.PIPE,
    text=True,
)
if result.returncode != 0:
    finish(False, [f"Pregled ni bil izveden (izhodna koda {result.returncode}). Podrobnosti so v dnevniku."])

try:
    responses = json.loads(result.stdout)["scan_path_responses"]
except (json.JSONDecodeError, KeyError):
    finish(False, ["Skener ni vrnil veljavnega poročila."])

rows, errors = [], []
found_skills = found_servers = 0
passed = True


def add_error(name, error):
    # Zavrnjen zagon MCP strežnika je pričakovan, vse druge napake niso.
    if error and error.get("is_failure") and error.get("category") != "user_declined":
        errors.append(f"- {clean(name)}: {clean(error.get('message'))}")


for response in responses:
    add_error(response["path"], response.get("error"))
    skills, mcp = response.get("skill_risks", []), response.get("server_risks", [])
    found_skills += len(skills)
    found_servers += len(mcp)
    for kind, components in (("skill", skills), ("MCP", mcp)):
        for component in components:
            add_error(component["name"], component.get("error"))
            for risk, detail in component.get("risk_indexes", {}).items():
                passed = passed and detail["score"] < FAIL_SCORE
                rows.append(
                    f"| {kind} | {clean(component['name'])} | {risk} | {detail['score']} | {clean(detail['evidence'])} |"
                )

if found_skills < expected_skills or found_servers < len(servers):
    errors.append("- Skener ni pregledal vseh pričakovanih komponent.")

lines = [
    f"Pregledani skilli: {found_skills}/{expected_skills}, MCP konfiguracije: {found_servers}/{len(servers)}.",
    "MCP strežniki niso bili zagnani, zato njihova orodja niso bila pregledana.",
    "",
]
if rows:
    lines += ["| Vrsta | Ime | Tveganje | Ocena | Razlaga |", "|---|---|---|---:|---|", *rows, ""]
else:
    lines += ["Tveganj ni zaznanih.", ""]
if errors:
    lines += ["### Napake pregleda", *errors, ""]
lines.append(f"Preverjanje pade pri oceni {FAIL_SCORE} ali več in pri napaki pregleda.")
finish(passed and not errors, lines)
