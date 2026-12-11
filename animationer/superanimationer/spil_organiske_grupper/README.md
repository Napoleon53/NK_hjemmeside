# Organiske grupper (spil_organiske_grupper)

Molekyler falder ned, og eleven trækker dem ned i spanden med den rigtige
stofklasse. Kategorien Spil. To udgaver i samme mappe:

| Udgave | Link | Stofklasser | Afløser |
|--------|------|-------------|---------|
| Kemi C | `index.html` (eller `#c`) | alkan, alken, alkyn, cycloalkan, aromat, alkohol, carboxylsyre | `kemi-c-filer/c_spil_organiske_grupper.html` |
| Kemi B | `index.html#b` | alkan, alkohol, carboxylsyre, aromat, amin, keton, aldehyd, ester | `kemi-c-filer/b_spil_organiske_grupper.html` (Organisk Sortering) |

Skiftet sker med linket, som i `spil_jeopardy`. Der er ingen knap til at
skifte på siden, så C-menuen åbner C og B-menuen B.

## Bestillingen

1. **Pointen:** stofklassen ses på bindingerne mellem C-atomerne og på den
   funktionelle gruppe: dobbelt- og tripelbindinger, ring og benzenring (C), OH,
   COOH, NH₂, C=O for enden eller inde i kæden og COO mellem to C (B).
2. **Afløser og hvad der er med:** de to gamle spil. Med er det hele: molekylerne,
   der falder og trækkes i spandene (og tæller, hvis de falder rigtigt af sig selv),
   tre liv, 3 s stilstand efter et forkert molekyle, niveauer, der låser nye
   stofklasser op og rydder skærmen, turboniveauerne, katalysatoren (halve point
   for alt på skærmen), inhibitoren (7 s med 30 % fart, kan fjernes), +1 pause (nu
   +1 liv, se nedenfor), én pause pr. spil, turboboost med fem tryk og de fem beskeder, hjælpelinjen de
   første 6 s af et nyt niveau, Stofgruppemester ved 14.000 point og den uendelige
   del bagefter, og i B den personlige rekord (uge og alle tider) og den fælles top
   10. Balancen er den gamle, bortset fra tempoet på niveau 3 til 9 (se nedenfor).
   Nyt: molekylerne tegnes af molekylemotoren som i bogen, gruppen, der afgør
   stofklassen, vises i spandens farve, når molekylet er sorteret, og et forkert
   molekyle giver et kort med gruppen og en linje, der passer til fejlen. En ny
   stofklasse kommer med et eksempel. Panelet viser det sidste molekyle med navn
   og stofklasserne, man har mødt. Kemichael, reglerne og stofklasserne bag knapper,
   rundvisningen og lyd.
3. **Naboerne:** `zigzagformler` ejer at læse og navngive zigzagformler og
   `tegnebraet` at tegne dem. Her er der kun genkendelse af stofklassen; navnet
   vises først, når molekylet er sorteret, fordi endelsen (-ol, -al, -on) ellers
   afslører svaret. Opløselighed hører til sc4.2 fane 4 og sc3.5.
4. **Loftet:** én side, ingen faner. Fem molekyler pr. stofklasse (C 35, B 40),
   højst fem spande ad gangen, ti niveauer som i de gamle.
5. **Layoutet:** scene plus panel. Scenen er de faldende molekyler og spandene,
   panelet er spillet (point, liv, niveau, knappen og turboboost), det sidste
   molekyle, stofklasserne og i B top 10.

## Balancen (de gamle spils tal, med roligere tempo på niveau 3 til 9)

Alle tal står i `js/data.js`, og selvtesten sammenligner dem med tallene fra de
gamle filer.

**Tempoet, rettet 4. okt. 2026.** I de gamle spil steg tempoet jævnt fra niveau 2,
så farten, de nye stofklasser og de flere spande kom på samme tid. Det sorterede
dem fra, der gerne vil øve stofklasserne, men ikke er hurtige med musen. Nu stiger
tempoet næsten ikke, mens de nye stofklasser kommer (niveau 3 til 5), lidt på
niveau 6 og 7 og først derefter op til det gamle sluttempo på niveau 10. Niveau 1,
2 og 10 er uændrede.

| Niveau | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|--------|---|---|---|---|---|---|---|---|---|----|
| ms mellem molekylerne | 2200 | 1980 | 1900 | 1850 | 1800 | 1600 | 1350 | 1050 | 800 | 600 |
| før | 2200 | 1980 | 1760 | 1540 | 1320 | 1100 | 880 | 660 | 600 | 600 |
| fart C | 1,32 | 1,32 | 1,32 | 1,3 | 1,35 | 1,45 | 1,60 | 1,80 | 2,00 | 2,15 |
| før | 1,32 | 1,32 | 1,44 | 1,3 | 1,4 | 1,55 | 1,70 | 1,85 | 2,00 | 2,15 |
| fart B | 1,1 | 1,1 | 1,15 | 1,2 | 1,25 | 1,35 | 1,50 | 1,75 | 2,00 | 2,15 |
| før | 1,1 | 1,1 | 1,2 | 1,3 | 1,4 | 1,55 | 1,70 | 1,85 | 2,00 | 2,15 |

Stofgruppemester (14.000 point) nås på niveau 7, hvor tempoet nu svarer til det
gamle niveau 5. B's fælles top 10 har stadig resultater fra det gamle tempo.

* Faldfarten er grundfarten, 70 enheder pr. s, gange fart pr. niveau (`fart`).
  Tiden mellem molekylerne står pr. niveau (`nyt`). Niveau 6 til 10 er turbo.
* Pointgrænser 0, 1000, 2500, 4500, 7000, 10000, 13500, 17500, 22000, 27000. 100
  point pr. molekyle.
* 1 s ekstra mellem molekylerne lige efter et nyt niveau, der glider ud over 5 s
  (turbo 1 s, første turbo 15 s).
  Farten glider fra 60 % til fuld over 10 s (turbo 2 s, første turbo 25 s). Hvert
  molekyle får 80 til 120 % af farten.
* Hjælpere fra niveau 2, første efter 20 s, så hvert 25. til 45. s, én ad gangen.
  Inhibitor med 80 % sandsynlighed, når der er to molekyler på skærmen; ellers +1
  liv med 20 %, hvis eleven har mistet et liv, og ellers katalysator.

**+1 liv i stedet for +1 pause, 3. dec. 2026.** En elev skrev 30. nov. 2026, at +1 pause
ikke har nogen betydning, fordi man allerede kan holde pause. En pause giver ingen
point. Brugeren valgte +1 liv: den er rød, kommer kun, når eleven har mistet et liv, og
der er højst tre liv. Man har nu én pause pr. spil og kan ikke samle flere.
* Turboboost: +35 % pr. tryk i C og +25 % i B, 15 s hvert, højst fem.
* Efter 14.000 point: 10 % flere molekyler for hver 1000 point.

**Nye spande ryddes skærmen, rettet 3. dec. 2026.** I C skifter spandene også på
turboniveauerne (10.000, 13.500, 17.500, 22.000 og 27.000 point). Før blev skærmen
ikke ryddet dér, så et molekyle lige over sin spand kunne lande i en anden spand,
når de flyttede sig (elevfeedback 30. nov. 2026: "det burde den bare gøre hver gang
der skiftes kasser"). Nu ryddes skærmen, hver gang spandene skifter, og linjen
siger "Nye spande og højere hastighed". I B er spandene de samme på
turboniveauerne, så dér ryddes intet.

**Skærmen:** den gamle regnede i pixels op til 900 høj, så spillet var sværere på
en lav skærm. Nu er scenen altid 900 enheder høj (på en lav skærm ned til 640, og
så falder alt tilsvarende langsommere). Faldtiden er derfor den samme overalt,
den gamle på en stor skærm.

## Stofklasserne

Farverne er de gamle spils, bortset fra aldehyd i B, der er turkis i stedet for
lyserød, så den ikke ligner keton. "Aren" (C) og "aromater" (B) hedder nu aromat
begge steder, som molekylemotoren og resten af siden.

Molekylerne står som SMILES i `js/data.js`. Motoren giver navnet og stofklassen,
og selvtesten tjekker, at det er det, der står. C har de 16 fra den gamle plus
hexan, 2-methylpropan, but-2-en, pent-2-en, 2-methylpropen, but-2-yn, pent-1-yn,
pent-2-yn, cyclopentan, methylcyclohexan, ethylbenzen, propylbenzen,
1,4-dimethylbenzen, propan-1-ol, propan-2-ol, butan-1-ol, butansyre, pentansyre og
hexansyre. B har de 39 fra den gamle plus pentan-3-on. Toluen hedder
methylbenzen (toluen).

`js/kemi.js` finder gruppen i hvert molekyle: dobbelt- eller tripelbindingen, ringen,
C–O(H), C–N(H₂), C=O og COOH og C(=O)–O–C. En alkan har hele skelettet som gruppe.

**Forklaringen ved en fejl** står i `D.FORVEKSLING` for de typiske forvekslinger
(alken og aromat, aldehyd og keton, ester og keton, syre og alkohol). Findes parret
ikke, bruges den rigtige klasses kendetegn.

## Kemichael

Præsenterer spillet med tilbuddet Start præsentation / Nej tak, én gang pr. udgave
(K viser den igen). Præsentationen er den fælles fra 4. nov. 2026
(`../kemichael/praesentation.js` og `praesentation.css`): trinnene står i
`D.UDGAVER[..].intro` (C tre trin, B fire med top 10), to til fire hele sætninger
hver, og han peger på det, der blinker med en gul ramme: spandene, kortet
Stofklasser, knapperne Regler og Stofklasserne og i B midterkortet med top 10 (listen
er skjult, mens han taler; før 11. dec. 2026 navnefeltet).
Taleboblen har Næste (på sidste trin Afslut) og Spring præsentationen over; Enter
og pil til højre er Næste, Esc springer over, og han går aldrig videre af sig selv.

Af sig selv kommer han kun, når spillet er slut med en ny rekord, eller når eleven
bliver Stofgruppemester (`D.SLUT`, én replik), aldrig midt i et spil. En ny rekord
giver kun en replik første gang og derefter hver fjerde gang i samme besøg
(brugerens valg 4. nov. 2026); Stofgruppemester giver altid én.

## Påskeægget

Fra niveau 3 falder der én gang pr. spil, sjældent, en kop kaffe. Klikkes den, er det
Kemichaels. Lander den i en spand, er kaffe ikke en stofklasse. Den koster intet.

## Top 10

B bruger den gamle udgaves Google-regneark med Apps Script (opsætningen står i
`.claude/b_spil_organiske_grupper_HIGHSCORE_SETUP.txt`). Hver score over 0 sendes
med navnet, som eleven skriver på slutkortet. Den personlige rekord bruger de gamle nøgler
(`orgSortering_*`), så elevernes rekorder følger med. Selvtesten sætter `NK.ingenNet`,
så den aldrig sender en score.

27. nov. 2026 (Niels: "når man er på siden, så tror man ikke at det er væk"): listen
lå nederst i panelet under skærmkanten og blev ikke set. Nu står Top 10 denne uge og
Top 10 alle tider side om side på midterkortet ved start og slut (`#mk-liste`,
klassen `med-liste` gør kortet bredere), som arket på samlebåndet i sc2.3. Mens
Kemichael taler, skjules listen, og kortet rykker ned som før. Panelkortet og
fanerne Denne uge / Alle tider er fjernet.

11. dec. 2026 (Niels: "Måske skal man have ĺov til at skrive sit navn efter man har lavet highscore.. og ikke inden man starter"): navnefeltet står ikke længere på startkortet. Når
pointene kommer på ugens eller alle tiders top 10, står "Du er på top 10. Skriv dit navn
til listen" med feltet og Sæt på listen på slutkortet, og statuslinjen siger det samme.
Resultatet venter på navnet og sendes med knappen eller Enter, eller når eleven går videre
(Spil igen, den anden udgave, en anden side; `pagehide` og `keepalive`). Uden plads på
listen, eller når listen ikke kunne hentes, sendes det med det samme som før.
`index.html?ingenNet` slår forbindelsen fra fra start (selvtesten).

C bruger det fælles script til spillene (`.claude/highscore/highscore.gs`, samme
adresse som samlebåndet) under navnet `spil4c`. Listen og navnefeltet kommer først,
når scriptet svarer med en liste. Før den nye version er lagt op, svarer det "ukendt
spil", og C ser ud som før med kun den personlige rekord. Spillet sender point,
niveau og sekunder (spillets egen tid uden pauser). Vejledningen til at lægge den nye
version op: `.claude/highscore/OPDATERING.html`.

## Filer

| Fil | Indhold |
|-----|---------|
| `index.html` | toplinje, scene, panel, kortene, reglerne og rundvisningen |
| `css/stil.css` | grundreglerne fra Ion-Tetris plus kortene og panelet |
| `js/kerne.js` | fælles hjælpefunktioner (kopi fra Ion-Tetris) |
| `js/data.js` | stofklasserne, molekylerne, niveauerne, balancen og alle tekster |
| `js/kemi.js` | molekylerne fra molekylemotoren, gruppen og tegningerne |
| `js/topliste.js` | rekorderne og de fælles top 10 (B's gamle ark, C's fælles script) |
| `js/spil.js` | ét spil: faldet, spandene, point, liv, niveauer, hjælperne (tegner ikke) |
| `js/tegning.js` | tegner scenen |
| `js/lyd.js` | små lyde lavet i koden (`NK.Spillyd`) |
| `js/laerer.js`, `js/sprites.js` | Kemichael (præsentationen er fælles: `../kemichael/praesentation.js`) |
| `js/rundvisning.js` | rundvisningen bag ? |
| `js/app.js` | udgaven, panelet, kortene, tasterne og tegneløkken |
| `_selvtest.html` | selvtesten |

Molekylerne tegnes af `../../molekylemotor/` (molekyle, navngivning, smiles, layout,
struktur). Retter man i motoren, skal denne selvtest også køres.

## Forenklinger

* Aldehydets H tegnes ikke; det er zigzagformlen, som i bogen. Aldehyd og keton
  skilles af, om C=O sidder for enden eller inde i kæden.
* Benzen tegnes med skiftevis dobbelt- og enkeltbindinger (som bogen og resten af
  siden), ikke med en cirkel som i den gamle C-udgave.
* En carboxylsyre og en ester har aldrig spand på samme tid i B (som i den gamle).

## Tastatur

Enter start eller fortsæt, P pause (bruger en pause), T turboboost, I fjern
inhibitor, S stofklasserne, R reglerne, H rundvisning, K Kemichael, M lyd, Esc luk.
Stofklasserne, reglerne og rundvisningen midt i et spil koster en pause.

## Test

`_selvtest.html` gennem en lokal server med `animationer/` som rod. Sidst: ALT OK
(11. dec. 2026).

## I menuen

I menuen fra 26. sept. 2026: Kemi C som spil.organiske (nr. 4) i
`kemi-c-filer/samling_c_spil.html`, Kemi B som `b.spil.organiske` (nr. 9) i
`kemi-b-filer/samling_b4,5,6.html` med `index.html#b`; begge i `FEEDBACK_EMNER`.
De gamle ligger i `kemi-c-filer/arkiv/c_spil_organiske_grupper_oldversion.html`
og `kemi-c-filer/arkiv/b_spil_organiske_grupper_oldversion.html`.
