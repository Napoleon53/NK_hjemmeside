# sb3.5 Spejlbilledeisomeri

En superanimation i sin egen mappe. Åbn **`index.html`**. Den henter
molekylemotoren fra `../../molekylemotor/` (fane 2) og virker også, når den
åbnes direkte fra harddisken.

Den afløser `animationer/kemi-b-filer/b6.2_spejlbilledeisomeri.html` og står
fra 26. okt. 2026 i menuen B3 som knap 3 "Spejlbilledeisomeri". Den gamle ligger
i `kemi-c-filer/arkiv/b6.2_spejlbilledeisomeri_oldversion.html`.

## Bestillingen (2. oktober 2026)

Brugeren: "lav sb.4.7 om til en superanimation". sb3.5 er knap 7 i B4.

1. **Pointen:** Et C-atom med fire forskellige grupper giver to molekyler, der
   er hinandens spejlbilleder og ikke kan drejes over i hinanden. R og S siger
   hvilket, ud fra prioriteterne set med gruppe 4 vendt væk.
2. **Afløser b6.2, og det skal med:** kuglemodellen, der drejes med musen,
   bromchlorfluormethan, prioriteternes numre (①-④, "Vis tal (CIP)"), Skift
   enantiomer (nu: byt to grupper på fane 1), Auto-orienter (nu: Vis svaret i
   trinnet Drej på fane 3) og buen 1 → 2 → 3 med det store R eller S. Nyt:
   spejlet (fane 1), at finde det asymmetriske C-atom i rigtige molekyler
   (fane 2), og at eleven selv nummererer, drejer og svarer.
3. **Naboerne:** `sb4.6` ejer E og Z og prioriteten ved en dobbeltbinding.
   `sc4.2` og molekylemotoren ejer navngivningen. Her bruges motoren kun til
   at tegne molekylerne på fane 2. Optisk aktivitet og polarimetri er ikke med.
4. **Loftet:** tre faner (fire fra 30. nov. 2026, hvor Spillet kom til). Fane 1 har seks molekyler, fane 2 tretten, fane 3
   syv (hvert som R eller S). Tolv grupper: H, F, Cl, Br, I, OH, NH₂, CH₃,
   CH₂CH₃, CH₂OH, CHO og COOH. (Fane 1 har fire molekyler fra 30. nov. 2026.)
5. **Layoutet:** scene plus panel som sc1.4, svarknapperne i scenen over
   statuslinjen.

## Papirkortet (6. nov. 2026)

Al tekst står på ét lyst papirkort øverst i midten af scenen (`faelles/papirkort.css` og
`papirkort.js`, fælles kode i `js/fane.js`): etiketten (Opgave 2 af 6, trin 1 af 3), opgaven,
svarknapperne og nederst hint, fejl og forklaring med hintknappen (gul kant) og **Indsend
svar**. Den mørke statuslinje nederst, opgavekortet i panelet og knapperne under figuren er væk.

- Svarknapperne vælger kun; Indsend svar (eller Enter) sender. Indsend svar er grå, til der
  er noget at sende, og skjult i skridt, der er en handling i scenen. Et forkert svar bliver
  rødt og kan ikke vælges igen. Tasterne vælger kun.
- Handlinger virker straks og er blå knapper på kortet: Vis alle H.
- Klik i figuren, der var svar, vælger nu kun (blå ring), og Indsend svar sender: grupperne, der skal have nummer, i R eller S.
- Efter et rigtigt svar bliver kortet på opgaven: svaret er grønt, forklaringen står under
  svarene, og Næste opgave (eller Videre til næste fane) står, hvor Indsend svar stod. Efter
  sidste opgave på sidste fane er der ingen knap. Et klik i scenen får kortet til at blinke.
- Samme opgave forfra ligger nederst i panelet.
- Find C-atomet: Tjek er blevet til Indsend svar. En stjerne fjerner valget af "ingen", og omvendt.
- R eller S: R og S står først på kortet i sidste trin. Drejningen klikker stadig selv på
  plads, når gruppe 4 peger væk; det er et mellemtrin, ikke svaret.

Molekylenavnene (dioxygen osv.) er tjekket: kun grundstofnavne (atomnumre, prioritet) og
navneled (dichlorethen, bromchlormethan), så intet er rettet.

## Nemmere fane 1 og ringe på fane 2 (30. nov. 2026)

Niels: opgaverne, hvor man bytter rundt på atomer, er træls; regn med, at ingen læser
opgaveteksten; fane 1 skal være nemmere og venligere, så eleverne kommer videre til fane 2.
På fane 2: en grafik med ring om de fire grupper, og det skal være tydeligere, hvor man
trykker, når der ingen asymmetriske C-atomer er.

## Fane 1: Spejlbilledet

Til venstre molekylet, til højre spejlbilledet og et spejl imellem. Spørgsmålet er ét og
det samme: kan molekylet drejes, så det bliver magen til spejlbilledet? Svaret er **Ja** eller
**Nej**. Eleven kan dreje med musen (det klikker på plads inden for 70°) eller trykke på den
gule knap under molekylet (Drej for mig, derefter Prøv en anden drejning). Grønne og røde
ringe viser, hvilke grupper der passer. Efter et svar drejer molekylet selv hen, hvor flest
grupper passer, så grunden kan ses, også efter et forkert svar.

* Fire opgaver: bromchlormethan og propan-2-ol (ja), bromchlorfluormethan og butan-2-ol
  (nej). Byt to grupper og alanin er taget ud.

Påskeæg: et klik på spejlet fortæller om carvon, der dufter af mynte eller kommen.

## Fane 2: Find C-atomet

Molekylet på en tavle som zigzagformel, tegnet af molekylemotoren. Svage pletter viser, hvor
der kan klikkes. Et klik på et C-atom giver en stjerne og sætter ring om dets grupper, alle i
samme lyse farve, med gruppens formel ved siden af (H tegnes med). Efter svaret, og ved hint
3, får fire forskellige grupper hver sin farve, og ens grupper bliver røde. Et C i en ring får
ingen ringe. Svaret **Der er ingen asymmetriske C-atomer** er en stor hvid knap nederst på
tavlen, og Vis alle H står øverst til højre på tavlen. 13 molekyler: butan-2-ol, propan-2-ol,
2-chlorbutan, 2-methylbutan, mælkesyre, alanin, butanon, 3-methylhexan, 3-methylpentan,
glyceraldehyd, vinsyre (to), citronsyre (ingen) og ibuprofen (lagt ned, så det fylder tavlen).

De asymmetriske C-atomer regnes af `js/kiral.js` ud fra grafen: et C med fire
grupper, der alle er forskellige som træer (ringe lukkes, så de to veje rundt i
en ring kan skelnes). Et forkert C-atom får grunden: tre H, to H, en
dobbeltbinding eller to ens grupper med formlen (to ens grupper: CH₂COOH og
CH₂COOH). Hint 2 slår Vis alle H til; hint 3 lyser det C-atom op, det handler om.

## Fane 3: R eller S

Kuglemodellen i tre bidder, vist som trin i opgavekortet:

1. **Nummer:** eleven klikker på grupperne i prioritetens rækkefølge. Den
   sidste får nummer 4 af sig selv. Et forkert klik siger, hvilke grupper der
   er tilbage, med deres første atom.
2. **Drej:** eleven drejer, til gruppe 4 peger væk. Tæt på (inden for ca. 25°)
   klikker det på plads.
3. **R eller S:** knapperne R (med uret) og S (mod uret). Bagefter tegnes buen
   1 → 2 → 3 og bogstavet.

Rækkefølgen er ikke låst: et rigtigt svar godtages når som helst. Et forkert
svar får en besked efter, hvor eleven er (ikke nummereret, ikke drejet, eller
gruppe 4 peger mod en). Molekylet er tilfældigt R eller S og tilfældigt drejet,
hver gang opgaven begynder.

## Fane 4: Spillet (30. nov. 2026)

Niels: b3.4 og b3.5 "skal have en fane, hvor man kan sætte highscores". Bygget efter spillet i
sb3.4 med de samme tal: 15 molekyler, 50 point for et rigtigt svar og op til 50 for fart, en
stime og rangerne fra Kemi-novice til Nobelpris-kandidat. To emner, hver med sin rekord:

* **C-atomer:** Hvor mange asymmetriske C-atomer har molekylet? Ingen, ét eller to (fem af
  hver pr. spil, 48 molekyler i puljerne i `js/sim_spil.js`; antallet regnes af `kiral.js`).
  Bonussen falder på 10 s. Efter svaret får de asymmetriske C-atomer en ring.
* **R og S:** kuglemodellen står, så gruppen med lavest prioritet peger væk. R, S eller hverken
  (to ens grupper); seks R, seks S og tre uden. Bonussen falder på 15 s. Efter svaret kommer
  numrene og buen 1 → 2 → 3. Intet skal byttes eller trækkes.

Uden tid fra start (svaret sendes med Indsend svar). **På tid** vælges i panelet: tre store
felter, ét klik eller tasterne (I, E, T og R, S, I) svarer, og næste molekyle kommer af sig selv
efter et rigtigt svar. Top 10 (kun på tid, `js/topliste.js`, listerne `sb3.5-c` og `sb3.5-rs`)
står på tavlen ved start og slut, når det fælles script kender spillet. `index.html?ingenNet`
slår forbindelsen fra. Navnet skrives på tavlen efter spillet og kun, når pointene kommer på
top 10 (11. dec. 2026, som Geometrisk isomeri). Direkte link: `#spil`.

## Forenklinger

* Prioriteten er den korte udgave af Cahn-Ingold-Prelog som i sb4.6. En C=O
  tæller som to O, så COOH slår CHO, der slår CH₂OH.
* Kuglemodellen har et regulært tetraeder og faste længder; grupperne er én
  kugle hver.
* R og S regnes som fortegnet på v1 · (v2 × v3) (negativt er R i et system med
  y nedad og z ind i skærmen). Selvtesten tjekker det mod det, man ser på
  skærmen.

## Filer

```
index.html         toplinje, de tre faner, teori og rundvisning
css/stil.css       udseende (samme som sb4.6)
js/kerne.js        NK-navnerum, lærred og tekst (som sc1.4)
js/data.js         grupperne, molekylerne og opgaverne
js/tegning.js      tavlen, stemplet og kuglerne (som sb4.6)
js/rum.js          kvaternioner, tetraederet, justeringerne og tegningen
js/kiral.js        prioriteten, R og S og de asymmetriske C-atomer
js/fane.js         papirkortet, Indsend svar, hintknappen, listen og musen (som sb4.6)
js/sim_spejl.js    fane 1
js/sim_find.js     fane 2
js/sim_rs.js       fane 3
js/topliste.js     top 10 i spillet på tid
js/sim_spil.js     fane 4
js/rundvisning.js  rundvisningen bag ?
js/app.js          faneskift, tastatur og tegneløkken
_selvtest.html     udviklerværktøj, se nedenfor
```

Fra molekylemotoren: `molekyle.js`, `navngivning.js`, `smiles.js`,
`layout.js` og `struktur.js`.

## Genveje

<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> fane · <kbd>R</kbd> forfra ·
<kbd>H</kbd> rundvisning · <kbd>T</kbd> teori · <kbd>Enter</kbd> indsend svar eller næste ·
<kbd>Esc</kbd> luk. Direkte links: `#spejl`, `#find`, `#rs` og `#spil`.

## Selvtest

`_selvtest.html` skal åbnes gennem en lokal server med `animationer/` som rod.
Den tjekker prioriteten, at R er med uret på skærmen i 300 tilfældige
stillinger, at R og S ikke ændrer sig ved en drejning men skifter i et spejl og
ved et bytte, de 12 justeringer, at fire forskellige grupper højst giver 2 af 4,
startstillingen, de asymmetriske C-atomer og grundene på fane 2, at alle
opgaver kan løses selv og med Vis svaret, sproget, papirkortet (Indsend svar,
valg bedømmer ikke, bliv på spørgsmålet med Næste, forfra i panelet, blink,
kortZone med alle hint) og layoutet fra 1100 × 650 til 1600 × 950.
Sidst kørt: ALT OK (218 påstande), 11. december 2026.

## I menuen

I menuen fra 26. okt. 2026 (brugerens ønske): `kemi-b-filer/samling_b_bindinger_isomeri.html`,
knap 3 i B3 (`data-emne="b6spejl"`). Den gamle ligger i
`kemi-c-filer/arkiv/b6.2_spejlbilledeisomeri_oldversion.html`.

