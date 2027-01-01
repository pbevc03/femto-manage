---
name: Spec and ADR compliance
description: Po združitvi PR preveri skladnost sprememb s specifikacijami in ADR-ji.

on:
  pull_request:
    types: [closed]
    branches: [main]
  workflow_dispatch:
    inputs:
      pr_number:
        description: Številka združenega PR
        required: true
        type: string

if: github.event_name == 'workflow_dispatch' || github.event.pull_request.merged == true

concurrency:
  job-discriminator: ${{ github.event.pull_request.number || inputs.pr_number }}

permissions:
  contents: read
  issues: read
  pull-requests: read
  copilot-requests: none

engine: copilot
timeout-minutes: 20

checkout:
  ref: main
  fetch-depth: 0
  pull-request: false

network: defaults

tools:
  github:
    toolsets: [repos, pull_requests, issues]

safe-outputs:
  create-issue:
    title-prefix: "[skladnost] "
    max: 1
  add-comment:
    target: "*"
    max: 1
  noop:
    report-as-issue: false
---

# Preverjanje skladnosti združenega PR

Preglej združeni pull request #${{ github.event.pull_request.number || inputs.pr_number }} v repozitoriju ${{ github.repository }}.

1. Preberi `.agents/skills/spec-adr-compliance/SKILL.md` in natančno sledi postopku v njem.
2. Če PR ni združen v `main`, ne ustvari issue ali komentarja in končaj z `noop`.
3. Če najdeš vsaj eno odstopanje, poišči odprt issue za isti PR z naslovom, ki se začne z `[skladnost]`. Če ga ni, ustvari en issue z naslovom `PR #<številka>: <kratek opis>` in celotnim poročilom.
4. Če odstopanj ni, issue ne ustvari, tudi kadar česa ni mogoče oceniti.
5. Vedno dodaj en komentar na pregledani PR: povzetek, število odstopanj in vse, česar ni mogoče oceniti.
