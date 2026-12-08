# Specifikacija: Lastne kategorije in cilji

## Namen

Uporabnik lahko ustvari in vzdržuje svoje kategorije ter za vsako določi dnevni časovni cilj. Kategorije so na voljo pri beleženju njegovih aktivnosti, pretekli zapisi pa ostanejo ohranjeni tudi po odstranitvi kategorije.

## Uporabniška zgodba

Kot uporabnik želim upravljati svoje kategorije in njihove dnevne časovne cilje, da lahko spremljam porabo časa glede na svoje prioritete.

## Sprejemna merila

1. Prijavljen uporabnik lahko ustvari kategorijo z imenom in pozitivnim dnevnim ciljem, shranjenim kot celo število minut, ter vidi seznam svojih kategorij. Prazno ime ali cilj, manjši ali enak nič, se zavrne z razumljivim sporočilom.
2. Uporabnik lahko spremeni ime in dnevni cilj svoje kategorije. Po shranjevanju se seznam kategorij in prikaz doseganja ciljev osvežita brez ponovnega nalaganja aplikacije.
3. Uporabnik lahko odstrani svojo kategorijo. Sistem jo deaktivira, zato ni več na voljo za nove aktivnosti; obstoječe aktivnosti ohranijo zgodovinski zapis in povezavo do kategorije.
4. Aktivna lastna kategorija je na voljo pri ustvarjanju in urejanju lastne aktivnosti. Uporabnik ne more prek API-ja prebrati, spremeniti ali odstraniti kategorije drugega uporabnika.
5. Obstoječe skupne kategorije ostanejo na voljo skladno z obstoječim vedenjem. Upravljanje skupnih kategorij ostane ločeno in ni del te zgodbe.

## Izven obsega

- Skrbniško upravljanje skupnih kategorij (US-15).
- Nova pravila izračuna in celovita izvedba pregleda doseganja ciljev iz US-17. Obstoječi prikaz pa mora po spremembi cilja uporabiti shranjeno vrednost in se osvežiti, kot zahteva sprejemno merilo 2.
- Google Calendar, AI in spremembe drugih delov dnevnika.

## Opombe

Izvorna uporabniška zgodba je v `docs/05-uporabniske-zgodbe.md` pod US-16. Cilj se shranjuje kot pozitivno celo število minut. Brisanje pomeni deaktivacijo kategorije, ne fizičnega izbrisa, da aktivnosti ohranijo zgodovinsko povezavo. Izvedba mora uveljavljati lastništvo na backendu; skrit gumb v vmesniku ni varnostni ukrep.
