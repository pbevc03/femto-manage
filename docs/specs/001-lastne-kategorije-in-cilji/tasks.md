# Naloge: Lastne kategorije in cilji

Načrt je pregledan. Dnevni cilj se shranjuje kot pozitivno celo število minut; brisanje lastne kategorije jo deaktivira in ohrani zgodovinske povezave.

## Podatki in backend

- [x] Pred spremembo migracije pridobiti izrecno uporabnikovo potrditev, skladno z `AGENTS.md`.
- [x] Dodati Flyway migracijo za `owner_id` in `daily_goal_minutes`; obstoječe kategorije ohraniti kot skupne, brez sprememb njihovih ID-jev.
- [x] Razširiti entiteto in repozitorij za lastne ter skupne kategorije, aktivnost, lastništvo in pozitivne cilje v minutah.
- [x] Implementirati API/storitev za seznam lastnih kategorij in CRUD/deaktivacijo; lastnika določiti iz prijavljene seje.
- [x] Omejiti uporabo kategorije pri ustvarjanju/urejanju aktivnosti na aktivno skupno ali lastno kategorijo.
- [x] Dodati backend teste za validacijo, CRUD, izolacijo med uporabniki, skupne kategorije, deaktivacijo in ohranitev zgodovinske povezave.

## Frontend

- [x] Dodati tipe in API klice za lastne kategorije.
- [x] Zamenjati statične vzorčne kategorije in cilje z dejanskimi podatki.
- [x] Dodati obrazec za ustvarjanje/urejanje in potrditev deaktivacije kategorije; jasno prikazati enoto minut.
- [x] Po shranjevanju posodobiti seznam in prikaz doseganja ciljev brez ponovnega nalaganja; osvežiti izbiro kategorij v obrazcih aktivnosti.
- [x] Prikazati nalaganje, prazno stanje, validacijske napake in napake strežnika.
- [x] Dodati Playwright teste za upravljanje kategorij in njihovo izbiro pri aktivnosti.

## Pregled in predaja

- [x] Posodobiti ustrezno projektno dokumentacijo ter preveriti vsa sprejemna merila US-16, vključno z osvežitvijo prikaza doseganja ciljev.
- [x] Zagnati frontend lint in build.
- [ ] Izolirani Playwright test `categories.spec.ts` ni prišel do izvajanja: Microsoft Edge ni nameščen, Playwright Chromium pa se v tem macOS okolju zapre zaradi zavrnjene Mach IPC registracije.
- [x] Zagnati backend validate in verify.
- [x] Pregledati sprejemna merila, CI delovne tokove in končni diff pred PR.
