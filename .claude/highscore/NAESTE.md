# Spil, der venter på at komme i highscore-scriptet

Niels lægger en ny version af scriptet op, når flere spil er klar. Når det skal ske: skriv
linjerne ind i `SPIL` i `highscore.gs`, byg `OPDATERING.html` igen, og slet dem her.

## Udrullet (30. nov. 2026)

sb3.4 (2 lister), sb3.5 (2), Syntesemester (3) og Kemihammeren (9) er skrevet ind i
`highscore.gs`, og `OPDATERING.html` er bygget med dem (26 lister i alt). Niels udrullede 30. nov.; alle 26 svarer.
Spillene viser selv listerne, når scriptet kender dem.

## Venter

- sc6.1 (`koncentration`) fanen Highscore (fane 5) "Ram koncentrationen" (1. dec. 2026, egen fane fra 5. dec.): ti runder, højst 100 point hver, niveau = antal rigtige.
  `'sc6.1': { navn: 'Ram koncentrationen (sc6.1)', maks: 1000, pointPrSekund: 150 },`
- sc6.2 (`formel_og_aktuel`) fanen Highscore (fane 4) "Find flasken" (1. dec. 2026, egen fane fra 5. dec.): ti runder, højst 100 point hver, niveau = antal rigtige.
  `'sc6.2': { navn: 'Find flasken (sc6.2)', maks: 1000, pointPrSekund: 150 },`
- sc6.3 (`mohrtitrering`) fanen Highscore (fane 4) "Titrer på tid" (2. dec. 2026, egen fane fra 5. dec.): ti runder, højst 100 point hver, niveau = antal rigtige.
  `'sc6.3': { navn: 'Titrer på tid (sc6.3)', maks: 1000, pointPrSekund: 150 },`
- sb4.4 fanen Highscore (fane 4) "Sortér alkoholerne på tid" (5. dec. 2026, egen fane samme dag): ti runder, højst 100 point hver, niveau = antal rigtige.
  `'sb4.4-typer': { navn: 'Sortér alkoholerne (sb4.4)', maks: 1000, pointPrSekund: 150 },`
- ioner (`superanimationer/ioner`, Ioner og Ionernes navne samlet) fanen Highscore (fane 5) "Navne på tid" (5. dec. 2026): ti runder,
  højst 100 point hver, niveau = antal rigtige. Afløser listen `ioners_navne`, som aldrig kom i scriptet.
  I menuen som C2 nr. 1 fra 5. dec. 2026.
  `'ioner': { navn: 'Ionernes navne (C2)', maks: 1000, pointPrSekund: 150 },`
- alkoholer_og_syrer fanen Highscore (fane 5) "Navne på tid" (8. dec. 2026, runde T33): ti runder, højst 100 point hver, niveau = antal rigtige.
  Hver anden runde er molekylet en zigzagformel. I menuen som C4 nr. 5.
  `'alkoholer_og_syrer': { navn: 'Alkoholer og syrer, navne (C4)', maks: 1000, pointPrSekund: 150 },`
- Kemihammeren, fagordsudgaven (2. dec. 2026, Niels: "Hvis man tager hele kapitlet ... så skal der også være en highscore til hvert
  kapitel"): rekorden med et helt kapitels fagord, én liste pr. kapitel i C og B (16). Point som kategorierne, niveau = antal rigtige + 1.
  `'spil10-c1': { navn: 'Kemihammeren fagord C1 Atomer (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c2': { navn: 'Kemihammeren fagord C2 Ionforbindelser (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c3': { navn: 'Kemihammeren fagord C3 Molekyler (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c4': { navn: 'Kemihammeren fagord C4 Organisk kemi C (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c5': { navn: 'Kemihammeren fagord C5 Mængdeberegning (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c6': { navn: 'Kemihammeren fagord C6 Koncentration (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c7': { navn: 'Kemihammeren fagord C7 Syrer og baser (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-c8': { navn: 'Kemihammeren fagord C8 Redoxreaktioner (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b1': { navn: 'Kemihammeren fagord B1 Reaktionshastighed (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b2': { navn: 'Kemihammeren fagord B2 Kemisk ligevægt (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b3': { navn: 'Kemihammeren fagord B3 Intermolekylære bindinger og isomeri (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b4': { navn: 'Kemihammeren fagord B4 Funktionelle grupper (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b5': { navn: 'Kemihammeren fagord B5 Spektroskopi (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b6': { navn: 'Kemihammeren fagord B6 Syrer og baser (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b7': { navn: 'Kemihammeren fagord B7 Fødevarer (spil10)', maks: 300000, pointPrSekund: 1500 },`
  `'spil10-b8': { navn: 'Kemihammeren fagord B8 Medicin (spil10)', maks: 300000, pointPrSekund: 1500 },`
