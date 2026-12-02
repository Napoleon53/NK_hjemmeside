# Kemihammeren (sc_spil10_kemihammer)

Almen udgave af fane 1 i Syntesemester (`sb4.7_syntesemester`) i to dele:

* **Fagord** (fanen længst til venstre, 2. dec. 2026): alle kapitler i Kemi C og Kemi B.
  Forklaringen står på det grønne bånd, og eleven slår det fagord, der passer. Det er den
  udgave, Kemibogens fagordssider åbner med de valgte fagord. Niels 2. dec. 2026: "der skal
  være en udgave til alle kapitler i fagordpanelerne.. hvor man vælger.. fag.. Hvis man tager
  hele kapitlet (altså fx c.1.1-1.4), så skal der også være en highscore til hvert kapitel.
  Det er okay hvis der er en særudgave af b4.7".
* **Kategorier** (fanerne 1 til 8, 30. nov. 2026): de otte kapitler i Kemi C med egne kort,
  "Slå alle halogener". Niels' bestilling: "en mere almenudgave til kategorien spil.. hvor man
  også kan træne fagord til de andre emner" og "ja byg den almene udgave".

Kategorien Spil, nr. 10 i menuen (`spil.kemihammer`). Navnet, kategorierne, niveauerne og
fagordsudgavens regler er Claudes valg.

1. **Pointen:** Fagord: eleven kender fagordet ud fra forklaringen. Kategorier: eleven kan
   afgøre, om et stof, en ion, et skema eller en formel hører til et fagord (polært molekyle,
   amfolyt, oxidation).
2. **Afløser:** intet. Reglerne er som fane 1 i Syntesemester, som Niels har godkendt
   ("fane 1 virker nu", "Tempoet er fint").
3. **Naboerne:** Organiske grupper (`sc_spil4`) ejer sorteringen i spande, Bundfald ejer at
   skrive fagordet, Kort og godt ejer vendekort, Syntesemester ejer organisk kemi på B
   (særudgaven til B4 er fane 1 i Syntesemester og har ingen flise på bogens fagordsside;
   Niels 2. dec. 2026: "Syntesemester skal udgå fra fagordslisten").
4. **Loftet:** Fagord og otte kapitler som faner i toplinjen. Kategorier: 6 eller 7 niveauer
   pr. kapitel, 8-9 slag pr. niveau, højst tre mål på et niveau. Fagord: ét niveau pr. afsnit
   (små afsnit lagt sammen), ét slag pr. forklaring.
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
* `#k1` til `#k8` åbner et kapitel med kategorier.

### Fagord

* **Standard:** niveauerne er bogens afsnit; et afsnit med under 5 fagord lægges sammen med
  det næste, så længe niveauet højst har 16 (5.2 til 5.4). Hvert fagord er på båndet én gang.
  Fagordet kommer frem i hullerne med sandsynligheden 0,32 og senest efter 3 andre kort, og
  hver forklaring har 4 faste forkerte kort, helst fra samme niveau, så fagordet ikke kan
  kendes på, at det er det eneste, der kommer igen. Ord, der betyder det samme (salt og
  ionforbindelse, `F.SAMME` i `js/fagordsaet.js`), står aldrig som forkerte for hinanden. Et
  forkert slag forklarer det slåede fagord uden at sige svaret; forklaringen bliver på båndet
  og kommer én gang til senere i niveauet ("4 af 10"). Ingen boks mellem to forklaringer, kun
  et kort ophold. Gemmes i `nk-kemihammer-fagord-klaret` efter niveauets navn.
* **Synonymer** (bogens lister fra 2. dec. 2026): "ionforbindelse (salt)". En parentes til
  sidst med mellemrum foran er synonymer (`F.del`, samme regel som `NK.Ord.hoved` i Bundfald).
  Kortet viser hovedordet, et synonym er aldrig et forkert kort, og forkert slag viser det hele.
  "jern(II)ion" er ét fagord.
* **Rekord:** alle sættets fagord i tilfældig orden, begynder i Hurtig, hvert rigtigt slag er
  3 % hurtigere og giver 2 s. Ellers som rekorden ovenfor. Top 10 kun for hele kapitler:
  `spil10-c1` til `-c8` og `spil10-b1` til `-b8`. Et udvalg har kun rekorden i browseren
  (nøglen `f-` og et aftryk af sættet).
* **Links:** `#c1` til `#c8` og `#b1` til `#b8` (hele kapitlet, med top 10), `#kort=<sæt>`
  (det valgte på bogens fagordsside, samme tekst som Kort og godt og Bundfald) og `#fagord`
  (det sidste sæt). Kapitlet vælges også i overskriften på startkortet.

## Indholdet

`js/data.js`: hvert kapitel har puljer af kort ("tekst | forklaring | mærker"), mål og
niveauer. Et mærke med ? foran betyder, at svaret ikke er entydigt; kortet kommer så ikke på
bordet. Bogens tabeller er brugt: elektronegativiteterne (3.3), fældningstabellen (2.4,
samme som sc2.4), syrerne og baserne (7.2) og spændingsrækken (8.2). Zigzagformlerne i
kapitel 4 tegnes af molekylemotoren. `D.SPIL.FAGORD` er tallene til fagordsudgaven.

`js/fagord.js` er en **kopi** af Bundfalds (`sc_spil_bundfald/js/fagord.js`, lavet af bogens
fagordslister med `_lav_fagord.py` dér). Når bogens lister er rettet: kør Bundfalds script, og
kopiér filen hertil. Selvtesten siger til, når de to ikke er ens. `js/fagordsaet.js` laver
sættene: kapitlerne, linket fra bogen og niveauerne.

## Selvtesten

`_selvtest.html` over en server: alle mål har mindst 4 kort, der passer, og 5, der ikke gør;
skemaerne er regnet efter (atomer og ladning), betydende cifre, koncentrationer,
fortyndinger, ækvivalente mængder, temperaturer, elektronegativiteter, elektroner i ioner og
spændingsrækken er regnet efter, molekylerne er navngivet af motoren, alle kort kan stå på
papirkortet på 1280 × 650, og alle otte kapitler spilles igennem. Fagordene: 16 kapitler med
niveauer på 3 til 16 fagord, de forkerte kort til hvert fagord, synonymerne mod Bundfalds
`js/synonymer.js`, kopien af `js/fagord.js`, linket fra bogen (også at teksten i linket ikke
bliver til HTML), et kapitel spillet igennem, rekorden, top 10 og at startkortet ikke skal
rulles i nogen af de 16 kapitler, og synonymerne i parentes. 2. dec. 2026: ALT OK, 98 påstande.

## Menuen

I menuen som Spil nr. 10 fra 30. nov. 2026 (Niels: "Læg dem begge ud på passende steder").
Uden # (som fra menuen) åbner fagordene i det sidst valgte kapitel, første gang C1 (Niels 2. dec.
2026: "Det er vel her man nemmest kan åbne fagordene"); kategorierne har `#k1` til `#k8`. Flisen Kemihammeren står på alle Kemibogens
fagordssider (`stil/fagord.html`, 2. dec. 2026) og åbner fagordsudgaven med de valgte fagord;
er hele kapitlet valgt og intet andet, åbner den `#c1` eller `#b4` med top 10. Flisen
Syntesemester på B4 er fjernet igen samme dag. Flisen kommer, næste gang bogen bygges.
