# Kemihammeren (spil_kemihammer)

Almen udgave af fane 1 i Syntesemester (`syntesemester`) til de otte kapitler i Kemi C, med
egne kort: "Slå alle halogener". Niels' bestilling 30. nov. 2026: "en mere almenudgave til
kategorien spil.. hvor man også kan træne fagord til de andre emner" og "ja byg den almene udgave".

Kategorien Spil, nr. 10 i menuen (`spil.kemihammer`). Navnet, kategorierne og niveauerne er
Claudes valg.

**11. dec. 2026, Niels:** "Den egner sig nok bedst til når der er et simpelt svar med mange
muligheder.. fx .. ved ioner.. og ved kategorier af metaller. Den egner sig faktisk ikke så godt
til fagord i den simple form.. Måske skal den udgå fra fagordsdelen". Derefter: "Den må gerne være
under spil.. men der skal være færre kategorier man kan vælge.. kun der hvor man træner noget.. Og
så skal lynhurtig nok fjernes som standard-kategori.. Det er for hurtigt". Samme dag er derfor:

* fanen **Fagord** (2. dec. 2026: bogens fagord, forklaringen på båndet) taget ud, og flisen
  Kemihammeren er fjernet fra Kemibogens fagordssider (`stil/fagord.html`, kommer med næste
  bygning). Koden findes i git før 11. dec. 2026;
* 17 af 52 niveauer taget ud (`ude: true` i `js/data.js`, valgt af Claude): tilbage er dem, hvor
  kortet er kort (et symbol, en ion, en formel, et navn) og afgøres med det, eleven ved. Ude er
  dem, hvor eleven skal regne, tælle atomer i et skema eller tegne molekylet i hovedet;
* Lynhurtig fjernet fra standard (rekorden begynder stadig i den);
* knappen på kortet før et niveau og i boksen med det næste mål låst i 2 sekunder, mens den
  fylder sig op ("Man skal have tid til at læse når kortet skifter fra start.. Man ender hurtigt
  med at komme til at klikke start og først der ser man kortet").

Anden runde samme dag, Niels: "måske skal automatisk skift kun have 2 indstillinger i
standardudgaven", "I rekord skal skiftene være lidt langsommere.. måske 1 sekund mere mellem hvert
skift", "Rekordudgaven må gerne begynde i hurtig", "Er rækkefølgen helt random? Jeg synes jeg fik
stærke syrer meget kort efter hinanden" og "Måske skal man have ĺov til at skrive sit navn efter man
har lavet highscore.. og ikke inden man starter". Derfor: automatisk skift Fra eller 5 s, boksen
med næste mål i rekorden 2,4 s (før 1,4), rekorden begynder i Hurtig, målene i rekorden kommer
fra en blandet bunke, og navnet skrives på slutkortet.

1. **Pointen:** eleven kan afgøre, om et stof, en ion, en formel eller et navn hører til et
   fagord (metal, halogen, negativ ion, alkohol, stærk syre, oxidationsmiddel).
2. **Afløser:** intet. Reglerne er som fane 1 i Syntesemester, som Niels har godkendt
   ("fane 1 virker nu", "Tempoet er fint").
3. **Naboerne:** Organiske grupper (`sc_spil4`) ejer sorteringen i spande, Bundfald ejer at
   skrive fagordet, Kort og godt ejer vendekort, Syntesemester ejer organisk kemi på B.
4. **Loftet:** otte kapitler som faner i toplinjen, 2 til 6 niveauer pr. kapitel, 8-9 slag pr.
   niveau, højst tre mål på et niveau.
5. **Layoutet:** scene plus panel. Det, der skal slås, står på det grønne bånd.

## Niveauerne

| Kapitel | Tilbage | Taget ud 11. dec. 2026 |
|---|---|---|
| 1 Atomer | Metaller og ikke-metaller, Hovedgrupper, Perioder og skaller, Valenselektroner, Elektronstruktur, Grundstof eller forbindelse | Afstemte skemaer |
| 2 Ioner | Positiv eller negativ, Ionernes ladning, Sammensatte ioner, Ionforbindelser, Formler for salte, Opløselighed | Ioner og ædelgasser |
| 3 Molekyler | Molekyle eller salt, Talforstavelser, Polære molekyler, Blandbarhed | Bindinger, Molekylers form, Polære bindinger |
| 4 Organisk | Organisk eller uorganisk, Alkan, alken, alkyn, Forgrenet eller ej, Mættet eller umættet, Alkoholer og syrer, Reaktion med dibrom | Isomerer |
| 5 Mængder | Størrelse, symbol, enhed, Enheder, Betydende cifre | Formler, Ækvivalente mængder, Temperatur |
| 6 Koncentration | Opløsning eller rent stof, Formel og aktuel | Enheder og formler, Koncentration, Fortynding, Analyser |
| 7 Syre/base | Syre, base, amfolyt, Stærke og svage syrer, Sur eller basisk, Phenolphthalein | Par og reaktioner, pH og koncentration |
| 8 Redox | Oxidation og reduktion, Oxidations- og reduktionsmidler, Spændingsrækken, Sker der en reaktion? | Oxidationstal, Redox eller ej |

Et niveau kommer tilbage ved at slette `ude: true`. Mål, der ikke er på noget niveau, får `ude`
og kommer heller ikke i rekorden.

## Reglerne

* **Standard:** intet ur, ingen liv og ingen point. Tre hastigheder (7 s, 4,5 s og 2,7 s
  fremme; `STANDARD` i `js/data.js`), som kan skiftes undervejs i panelet. Kortet mellem
  niveauerne og boksen mellem to mål venter på et klik eller på "Automatisk skift efter" 5 s
  (`AUTO`: Fra eller 5 s), og knappen virker først efter 2 s (`LAES_MS`). Et forkert slag forklarer kortet
  og målet. Alle kapitlets niveauer giver en stjerne i den langsomste hastighed, der er brugt.
  Gemmes i `nk-kemihammer-klaret` pr. kapitel efter niveauets plads i `js/data.js` (`plads`,
  også de udtagne), så det klarede ikke flytter over på et andet niveau.
* **Rekord:** begynder i Hurtig (2,7 s), 5-10 slag pr. mål, skifter uden klik (boksen med næste
  mål står 2,4 s, `SKIFT_MS`, og uret står stille imens), hvert skift er 5 % hurtigere og giver
  5 s. Målene kommer fra en blandet bunke: alle har været der, før et kommer igen, og aldrig det
  samme to gange i træk. Tre liv, 90 s, serie ×1 til ×5. Ét kapitel eller alle.
  Rekorden ligger i browseren (`nk-kemihammer-rekord`), og den fælles top 10
  (`js/topliste.js`, `spil10-k1` til `-k8` og `spil10-alle`) vises, når scriptet kender den.
  Navnet skrives på slutkortet, og kun når pointene kommer på ugens eller alle tiders top 10
  (`paaListen`). Resultatet sendes, når navnet er sat på, eller når eleven går videre (Spil igen,
  Til starten, panelets Start spil, et andet kapitel).
  De 16 lister til fagordsudgaven (`spil10-c1` til `-b8`, udrullet 10. dec. 2026) bruges ikke.
* **Links:** `#k1` til `#k8` åbner et kapitel. Uden # (som fra menuen) åbner kapitel 1. Gamle
  links fra bogens fagordsside: `#c1` til `#c8` åbner samme kapitel, `#b1`, `#kort=` og
  `#fagord` åbner kapitel 1.

## Indholdet

`js/data.js`: hvert kapitel har puljer af kort ("tekst | forklaring | mærker"), mål og
niveauer. Et mærke med ? foran betyder, at svaret ikke er entydigt; kortet kommer så ikke på
bordet. Bogens tabeller er brugt: elektronegativiteterne (3.3), fældningstabellen (2.4,
samme som sc2.4), syrerne og baserne (7.2) og spændingsrækken (8.2). Zigzagformlerne i
kapitel 4 tegnes af molekylemotoren.

## Selvtesten

`_selvtest.html` over en server (roden `animationer/`): alle mål, også de udtagne, har mindst 4
kort, der passer, og 5, der ikke gør; skemaerne er regnet efter (atomer og ladning), betydende
cifre, koncentrationer, fortyndinger, ækvivalente mængder, temperaturer, elektronegativiteter,
elektroner i ioner og spændingsrækken er regnet efter; 35 niveauer er tilbage med hver sin
plads; molekylerne er navngivet af motoren; alle kort kan stå på papirkortet på 1280 × 650;
standard har tre hastigheder og automatisk skift Fra eller 5 s; Start-knappen venter 2 s (klik
og Enter); alle otte kapitler spilles igennem, og det klarede gemmes på niveauets plads; rekorden
begynder i Hurtig, boksen står 2,4 s, målene kommer fra en blandet bunke og kun fra niveauerne;
top 10 med navnet på slutkortet; de gamle links. 11. dec. 2026: ALT OK, 75 påstande.

## Menuen

I menuen som Spil nr. 10 fra 30. nov. 2026 (Niels: "Læg dem begge ud på passende steder").
