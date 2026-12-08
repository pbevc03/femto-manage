# Tehnični načrt: Lastne kategorije in cilji

## Trenutno stanje

- `Category` ima `id`, `code`, `name` in `active`; lastništva in dnevnega cilja še nima.
- `GET /api/categories` vrača vse aktivne skupne kategorije.
- Ustvarjanje in urejanje aktivnosti preverjata, ali je kategorija aktivna, vendar ne preverjata, ali pripada prijavljenemu uporabniku ali je skupna.
- Zaslon ciljev v `frontend-fm/src/WorkspaceScreen.tsx` in `DailyBalance` uporabljata statične vzorčne podatke. Upravljalni API za kategorije ne obstaja.
- Shemo upravlja Flyway; testni profil uporablja H2. Aktivnosti shranjujejo `category_id`, zato mora odstranitev kategorije ohraniti zgodovinsko povezavo.

## Odločeni tehnični pristop

1. **Podatkovni model:** razširi kategorijo z neobveznim lastnikom in neobveznim ciljem `daily_goal_minutes`; cilj lastne kategorije je pozitivno celo število minut, skupne obstoječe kategorije pa ostanejo brez lastnika. `owner_id = null` predstavlja skupno kategorijo. Deaktivacija lastne kategorije ohrani `activity.category_id` in zgodovinski zapis. Dodaj novo Flyway migracijo; že objavljenih migracij ne spreminjaj.
2. **Dostop do podatkov:** loči seznam lastnih kategorij za upravljanje od seznama aktivnih kategorij, ki jih uporabnik sme uporabiti pri aktivnosti (skupne in lastne). Dodaj poizvedbe za lastništvo in aktivnost; nikoli ne izpostavi kategorij drugega uporabnika.
3. **API in storitev:** dodaj končne točke za seznam, ustvarjanje, posodobitev in deaktivacijo lastnih kategorij. Lastnika vedno določi iz seje. Validiraj neprazno ime in pozitiven cilj v minutah; preveri lastništvo pri vseh spremembah ter pri uporabi kategorije v aktivnosti. Ohranitev vedenja skupnih kategorij preveri z obstoječimi testi.
4. **Frontend:** dodaj tipizirane API metode; zamenjaj vzorčne kategorije in cilje z naloženimi podatki. Dodaj obrazec za ustvarjanje in urejanje, potrditev deaktivacije, stanja nalaganja/praznega seznama ter prikaz napak. Po spremembi osveži seznam za upravljanje, prikaz doseganja ciljev in izbiro kategorij pri aktivnosti brez ponovnega nalaganja aplikacije.
5. **Testi:** pokrij validacijo in CRUD API, lastništvo pri neposrednih zahtevah, odstranitev kategorije z zgodovinsko aktivnostjo ter prikaz in uporabo lastnih kategorij v Playwright toku.
6. **Dokumentacija:** po potrebi dopolni opis kategorij in API-ja v uporabniško dokumentacijo. V README ohrani zemljevid agentnih datotek.

## Varnost in migracija

Obstoječe kategorije ostanejo skupne (`owner_id = null`) in ohranijo obstoječe ID-je. Migracija doda stolpca za lastnika in cilj; stare vrstice dobijo `daily_goal_minutes = null`, lastne kategorije pa morajo imeti pozitiven cilj. Za zgodovino aktivnosti se `category_id` ne spreminja. Uporabnik je izrecno potrdil dodajanje nove migracije. Migracije ne zaganjaj na zunanji ali produkcijski bazi; preveri jo v lokalnem testnem profilu. Ohraniti je treba CSRF in zaščito sej.

## Pregled načrta

Uporabnik je potrdil shranjevanje dnevnega cilja v minutah in deaktivacijo namesto fizičnega brisanja. `tasks.md` je usklajen s tema odločitvama. Izrecna potrditev za novo migracijo je bila pridobljena pred implementacijo.
