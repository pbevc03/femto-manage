# Specifikacija: Dodelitev vloge mentorja

## Namen

Skrbnik lahko prek aplikacije poišče obstoječi račun po celotnem e-poštnem naslovu in po izrecni potrditvi dodeli vlogo mentorja. Backend za iskanje in dodelitev že obstaja; ta specifikacija zajema skrbniški uporabniški tok.

## Uporabniška zgodba

Kot skrbnik želim obstoječemu računu dodeliti vlogo mentorja, da ga lahko uporabniki izberejo za prejemnika povzetkov.

## Sprejemna merila

1. Skrbnik ima v nastavitvah dostop do upravljanja mentorjev. Uporabniki in mentorji te možnosti ne vidijo.
2. Skrbnik poišče račun z vnosom celotnega e-poštnega naslova in vidi naslov ter trenutno vlogo. Ob neobstoječem računu se prikaže jasno sporočilo brez zadetkov.
3. Dodelitev se ne izvede brez ločene izrecne potrditve. Po uspehu se prikaže vloga MENTOR in pojasnilo, da se mentorski pregled uveljavi ob naslednji prijavi.
4. Že dodeljenega mentorja ni mogoče ponovno dodeliti iz vmesnika. Ponovni klic API-ja ostane idempotenten.
5. Napake omrežja in strežnika so vidne skrbniku; iskanje ne izpiše vsebine osebnega dnevnika ali drugih zasebnih podatkov.
6. Obstoječa zaščita API-ja ostane veljavna: samo skrbnik lahko išče in dodeljuje vloge, registracija pa uporabniku ne omogoča izbire privilegirane vloge.

## Izven obsega

- Spremembe backend API-ja ali podatkovne sheme; endpointa za iskanje in dodelitev že obstajata.
- Upravljanje drugih vlog ali ogled računov oziroma dnevnikov.

## Vir zahtev

Merila izvorne zgodbe US-14 so v `docs/05-uporabniske-zgodbe.md`. Ta implementacija zaključi manjkajoči uporabniški tok; API in njegova avtorizacija sta bila že implementirana.
