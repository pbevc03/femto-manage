---
name: feature-verification
description: Use when planning or implementing a FemtoManage user story that needs backend or frontend tests, or when preparing a feature for review.
---

# Preverjanje funkcionalnosti

1. Iz sprejemnih meril naredi seznam vedenj, vključno z napakami, robnimi primeri in dovoljenji.
2. Backend API spremembe pokrij z obstoječim vzorcem Spring integracijskih testov v `backend-fm/src/test/java/`.
3. Uporabniške tokove pokrij z Playwright testi v `frontend-fm/tests/`; za izoliran backend uporabi `npm run test:e2e:isolated`.
4. Preveri, ali testi ostanejo izolirani, ne potrebujejo produkcijskih poverilnic in preverjajo vidno vedenje oziroma pogodbo API-ja.
5. Za frontend iz `frontend-fm/` zaženi `npm run lint`, `npm run build` in `npm run test:e2e:isolated`.
6. Za backend iz `backend-fm/` zaženi `./mvnw --batch-mode validate` in `./mvnw --batch-mode verify`.
7. Pred predajo primerjaj vsako sprejemno merilo z implementacijo in testom. Poročaj o rezultatih, neizvedenih preverjanjih in razlogih.

Ne odstranjuj ali oslabi testov zato, da bi preverjanje postalo zeleno.
