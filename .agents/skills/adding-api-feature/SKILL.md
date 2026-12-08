---
name: adding-api-feature
description: Use when adding or changing a FemtoManage backend API endpoint, including its validation, ownership checks, service logic, persistence, and API tests.
---

# Dodajanje API funkcionalnosti

1. Preberi zgodbo in sprejemna merila, ustrezne dokumente v `docs/`, povezane ADR-je ter `backend-fm/README.md`.
2. Sledi obstoječi razdelitvi odgovornosti: kontrolerji in DTO-ji v `api/<feature>`, poslovna logika v `engine/<feature>`, entitete in repozitoriji v `persistence/<entity>`.
3. Pred spremembo podatkovnega modela preveri Flyway migracije, testni profil in uporabnike podatkov. Migracij ne spreminjaj brez izrecne potrditve uporabnika.
4. Vse zahteve, ki spreminjajo podatke, zaščiti z avtentikacijo, CSRF ter preverjanjem lastništva in vlog na backendu. Ne zaupaj identifikatorjem lastnika iz telesa zahteve.
5. Uporabi DTO-je za vhod/izhod, validiraj obvezna polja in vrni napake po obstoječem vzorcu v `api/error`.
6. Dodaj ali razširi API teste za uspeh, neveljaven vnos, pravice in pomembne robne primere.
7. Zaženi `./mvnw --batch-mode validate` in `./mvnw --batch-mode verify` iz `backend-fm/`; zapiši neizvedena preverjanja in razlog.

Ne vključuj nepovezanega preurejanja. Spremembe API pogodbe in pomembne podatkovne odločitve dokumentiraj.
