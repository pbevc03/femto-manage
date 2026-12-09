# FemtoManage
[![CI/CD](https://github.com/pbevc03/femto-manage/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/pbevc03/femto-manage/actions/workflows/ci-cd.yml)

Za lokalni zagon z Docker Compose:

1. Kopiraj `.env.example` v `.env` in vnesi Supabase povezovalne podatke.
2. V korenu repozitorija zaženi:

   ```sh
   docker compose up --build
   ```

3. Odpri frontend na <http://localhost:5173>. Backend API je na <http://localhost:8080>.

Compose zažene frontend in backend v skupnem omrežju. Frontend posreduje klice `/api` backendu, ki se poveže na Supabase PostgreSQL. Zaustavitev: `docker compose down`. Za ponovni zagon brez ponovne gradnje uporabi `docker compose up`.

V korenskem `.env` obvezno nastavi `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` in `SPRING_DATASOURCE_SSLMODE=require`. Supabase podatkovna baza mora biti dosegljiva iz Docker okolja.

Več o projektu je v mapi [`docs/`](docs/).

Ročni vnos in urejanje potrjenih aktivnosti sta opisana v [navodilih za US-01](docs/09-rocni-vnos.md).

Izrecni razvojni ukaz za testne kraje in aktivnosti je opisan v [navodilih za razvojne podatke](docs/11-razvojni-testni-podatki.md).

Prepoznavanje znanega kraja je opisano v [navodilih za US-03](docs/12-prepoznavanje-kraja.md).

Dnevna časovnica in API sta opisana v [navodilih za US-06](docs/13-dnevna-casovnica.md).

Kontekstni predlog aktivnosti je opisan v [navodilih za US-04](docs/14-kontekstni-predlog.md).

Besedilni vnos in strežniška konfiguracija AI sta opisana v [navodilih za US-05](docs/15-besedilni-vnos.md).

Deljenje posnetkov in preklic dostopa sta opisana v [navodilih za US-07](docs/16-deljenje-povzetkov.md).

Registracija in API sta opisana v [navodilih za avtentikacijo](docs/08-avtentikacija.md).

## Agentno programiranje

Za delo v tem repozitoriju uporabljamo **Codex**. Odpri repozitorij v Codexu; navodila prebere iz korenskega `AGENTS.md`, ki določa projektno strukturo, ukaze, konvencije in varnostne meje.

- Ponovljivi postopki so v `.agents/skills/`: `adding-api-feature` za API in `feature-verification` za teste ter preverjanje.
- Codexove projektne nastavitve in MCP so v `.codex/config.toml`; varnostni in samodejni lint hooki so v `.codex/hooks.json` ter `.codex/hooks/`.
- Uporabniške zgodbe so v `docs/05-uporabniske-zgodbe.md`, arhitekturne odločitve v `docs/adr/`, funkcionalne specifikacije pa v `docs/specs/`.
- Za US-16 glej `docs/specs/001-lastne-kategorije-in-cilji/` (`spec.md`, `plan.md`, `tasks.md`); načrt je pregledan in potrjen.
- Za US-14 glej `docs/specs/002-dodelitev-vloge-mentorja/` (`spec.md`, `plan.md`, `tasks.md`); ta dopolnitev doda skrbniški uporabniški tok nad obstoječim API-jem.
- Aplikacijski MCP strežnik je v `mcp-server/`; navodila za lokalni zagon, poverilnice in orodja so v [`mcp-server/README.md`](mcp-server/README.md).
- GitHub MCP za issue-je in PR-je uporablja uradni lokalni Docker strežnik, nastavljen v `.codex/config.toml`. V Codexu zaupaj repozitoriju in preveri strežnik z `/mcp`. Ob prvi uporabi orodja strežnik sproži GitHub OAuth prijavo; po potrditvi preveri, da se orodja prikažejo. OAuth žeton se hrani samo v pomnilniku strežnika; skrivnosti ne vpisuj v repozitorij.
