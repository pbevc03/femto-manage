# Načrt: Dodelitev vloge mentorja

## Obstoječe stanje

- Backend že ponuja `GET /api/admin/accounts?email=...` in potrjeni `POST /api/admin/accounts/mentor`.
- Endpointa dovolita samo skrbniško sejo; iskanje vrne samo e-pošto in vlogo.
- Frontend ima tip `User` z vlogo `ADMIN`, vendar nima skrbniškega zaslona.
- Obstoječi `mentor-assignment.spec.ts` preverja API neposredno, ne pa uporabniškega vmesnika.

## Spremembe

1. Dodati tipizirane frontend API funkcije za iskanje in potrjeno dodelitev z obstoječim `request` helperjem, ki pošilja sejo in CSRF.
2. Dodati zaslon `admin/MentorAssignmentScreen`, ki omogoča natančno iskanje, stanje brez zadetkov, prikaz trenutne vloge, potrditev in poročanje o napakah.
3. Povezati zaslon iz nastavitev samo za `ADMIN`; ne spreminjati backend avtorizacije.
4. Posodobiti Playwright test, da se prijavi testni skrbnik in preveri iskanje, potrditev in uspešno dodelitev skozi UI; API preverjanje idempotentnosti ostane vključeno.
5. Dodati ta spec/plan/tasks v kazalo agentnega dela v README.

## Preverjanje

- `npm run lint`, `npm run build`, `npm run test:e2e:isolated` v `frontend-fm/`.
- `./mvnw --batch-mode validate` in `./mvnw --batch-mode verify` v `backend-fm/`, ker se zanašamo na avtorizacijo in API pogodbo.
- V testu preveriti, da neobstoječ račun vrne prazno stanje, uporabnik brez admin seje pa API še vedno ne more uporabiti.

## Varnost in dostopnost

- Skrbniški dostop v navigaciji je samo uporabniška izkušnja; dejansko dovoljenje uveljavlja backend.
- Potrditev je ločen gumb po prikazu najdenega računa.
- V UI se prikažeta samo e-pošta in vloga, brez dodatnih podatkov o računu.
