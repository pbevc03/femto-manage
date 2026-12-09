# FemtoManage MCP strežnik

Lokalni MCP strežnik omogoča agentu omejen dostop do obstoječega API-ja FemtoManage. Uporablja uradni TypeScript SDK (`@modelcontextprotocol/server`); backend in njegova podatkovna baza ostaneta edini vir podatkov.

## Zahteve in zagon

- Node.js 20 ali novejši in npm.
- Zagnan backend na naslovu `http://localhost:8080` (za običajen lokalni zagon glej korenski README).
- Ločen uporabniški račun FemtoManage za agenta. Ustvari ga prek običajne registracije in mu ne dodeli skrbniške vloge. V Codexu za prijavo uporabi namenske podatke tega računa; ne uporabi osebnega računa.

V mapi `mcp-server/`:

```sh
npm ci
cp .env.example .env
```

Uredi `mcp-server/.env` in nastavi `FEMTO_API_BASE_URL`, `FEMTO_AGENT_EMAIL` ter `FEMTO_AGENT_PASSWORD`. Datoteka `.env` je izključena iz Gita. Strežnik prijavne podatke prebere samo ob zagonu; prijava v backend poteka prek obstoječe seje in CSRF zaščite. Sejni piškotek ostane v pomnilniku procesa in se ne izpisuje.

V konfiguraciji Codexa je strežnik že dodan v `.codex/config.toml`. Zaupanja vreden repozitorij odpri v Codexu in uporabi `/mcp`, da preveriš, ali se `femto_manage` poveže. Klici orodij so nastavljeni na potrditev v Codexu. Strežnik uporablja stdio, zato so izpisi za odpravljanje napak na `stderr`, `stdout` pa ostane rezerviran za MCP protokol.

## Orodja

| Orodje | Namen | Vhodi |
|---|---|---|
| `list_my_categories` | Prebere kategorije in dnevne cilje namenskega računa. | Brez argumentov. |
| `get_daily_journal` | Prebere dnevni dnevnik računa. | `date` kot veljaven datum `YYYY-MM-DD`; `zone` kot veljaven IANA časovni pas. |
| `create_activity` | Ustvari potrjeno aktivnost za namenski račun. | `title` (1–160 znakov), `startAt` in `endAt` z UTC odmikom, `categoryId` (UUID), neobvezna `placeId` (UUID) in `description` (do 2000 znakov), `confirmOverlap` (boolean). Konec mora biti po začetku. |

`create_activity` trajno spremeni podatke, zato je označeno kot pisalno orodje; Codex pred klicem zahteva potrditev. Vsi klici uporabljajo backendovo preverjanje prijave, pravic, lastništva, CSRF in validacije. Orodja ne sprejemajo URL-jev ali poti API-ja od modela. Skrbniške poti niso izpostavljene.

## Vir

`femto://data-model` vsebuje kratek opis kategorij, potrjenih aktivnosti, dnevnega dnevnika in meja dostopa. Vsebina je v `resources/data-model.md`.

## Primer uporabe z agentom

Ko se backend in MCP povežeta, v Codexu zahtevaj:

> Uporabi `list_my_categories`, nato `get_daily_journal` za današnji datum v časovnem pasu Europe/Ljubljana. Povej, katere kategorije in aktivnosti so zabeležene. Ne spreminjaj podatkov.

Ta naloga zahteva najmanj dva klica orodij MCP. Za preizkus pisanja lahko agentu nato naročiš pripravo aktivnosti; pred `create_activity` preveri predlagani naslov, čas in kategorijo ter potrdi ali zavrni klic. Uporabi samo namenski testni račun.

## Razvoj in preverjanje

```sh
npm run check
npm test
```

Preverjanje MCP uporablja izoliran lažni HTTP backend. Testira seznam orodij in vira, dva bralna klica, validacijo vhodov ter potek seje/CSRF pri zapisu. Testi ne potrebujejo produkcijskih poverilnic ali dostopa do Supabase.
