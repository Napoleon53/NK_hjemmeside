# Kemihammeren (sc_spil10_kemihammer)

Almen udgave af fane 1 i Syntesemester (`sb4.7_syntesemester`) til de otte kapitler i Kemi C.
Kategorien Spil, nr. 10 i menuen (`spil.kemihammer`). Bygget 30. nov. 2026 på Niels' bestilling: "en mere
almenudgave til kategorien spil.. hvor man også kan træne fagord til de andre emner" og
"ja byg den almene udgave". Navnet, kategorierne og niveauerne er Claudes valg.

1. **Pointen:** eleven kan afgøre, om et stof, en ion, et skema eller en formel hører til et
   fagord (polært molekyle, amfolyt, oxidation). Kategorier og ikke definitioner, for med en
   forklaring er der kun ét rigtigt fagord at slå.
2. **Afløser:** intet. Reglerne er som fane 1 i Syntesemester, som Niels har godkendt
   ("fane 1 virker nu", "Tempoet er fint").
3. **Naboerne:** Organiske grupper (`sc_spil4`) ejer sorteringen i spande, Bundfald ejer at
   skrive fagordet, Kort og godt ejer vendekort, Syntesemester ejer organisk kemi på B.
4. **Loftet:** otte kapitler som faner i toplinjen, 6 eller 7 niveauer pr. kapitel, 8-9 slag
   pr. niveau, højst tre mål på et niveau.
5. **Layoutet:** scene plus panel. Det, der skal slås, står på det grønne bånd.

## Reglerne

* **Standard:** intet ur, ingen liv og ingen point. Fire hastigheder (7 s, 4,5 s, 2,7 s og
  1,7 s fremme), som kan skiftes undervejs i panelet. Kortet mellem niveauerne og boksen
  mellem to mål venter på et klik eller på "Automatisk skift efter" 3, 6 eller 10 s. Et
  forkert slag forklarer kortet og målet. Alle kapitlets niveauer giver en stjerne i den
  langsomste hastighed, der er brugt. Gemmes i `nk-kemihammer-klaret`.
* **Rekord:** begynder i Lynhurtig, 5-10 slag pr. mål, skifter uden klik, hvert skift er
  5 % hurtigere og giver 5 s. Tre liv, 90 s, serie ×1 til ×5. Ét kapitel eller alle.
  Rekorden ligger i browseren (`nk-kemihammer-rekord`), og den fælles top 10
  (`js/topliste.js`, én liste pr. kapitel og én for alle) vises, når scriptet kender den.
* `#k1` til `#k8` åbner et kapitel (kan bruges fra bogens fagordssider).

## Indholdet

`js/data.js`: hvert kapitel har puljer af kort ("tekst | forklaring | mærker"), mål og
niveauer. Et mærke med ? foran betyder, at svaret ikke er entydigt; kortet kommer så ikke på
bordet. Bogens tabeller er brugt: elektronegativiteterne (3.3), fældningstabellen (2.4,
samme som sc2.4), syrerne og baserne (7.2) og spændingsrækken (8.2). Zigzagformlerne i
kapitel 4 tegnes af molekylemotoren.

## Selvtesten

`_selvtest.html` over en server: alle mål har mindst 4 kort, der passer, og 5, der ikke gør;
skemaerne er regnet efter (atomer og ladning), betydende cifre, koncentrationer,
fortyndinger, ækvivalente mængder, temperaturer, elektronegativiteter, elektroner i ioner og
spændingsrækken er regnet efter, molekylerne er navngivet af motoren, alle kort kan stå på
papirkortet på 1280 × 650, og alle otte kapitler spilles igennem. 30. nov. 2026: ALT OK,
51 påstande.

## Menuen

I menuen som Spil nr. 10 fra 30. nov. 2026 (Niels: "Læg dem begge ud på passende steder").
Flisen Kemihammeren står på Kemibogens fagordssider til kapitel 1 til 8 (`stil/fagord.html`)
og kommer, næste gang bogen bygges. Ingen B-kapitler endnu.
