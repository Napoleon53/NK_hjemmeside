# sc5.1 Molarmasse

Superanimation om molarmasse: atommasserne fra det periodiske system lagt
sammen for alle atomerne i formlen. Åbn `index.html`. Mappen henter kun filer
inde fra sig selv, bortset fra Kemichael (`../../v2/kemichael/kemichael.js`).
Ingen `fetch` og ingen moduler, så den virker fra harddisken.

## Bestillingen

1. **Pointen:** molarmassen er summen af atommasserne: hvert grundstofs
   atommasse ganges med antallet af atomer i formlen, og det er massen af
   1 mol. Det er atommasserne, der vejer, ikke antallet af atomer.
2. **Afløser** `kemi-c-filer/c5.1_opgave_molarmasse.html`. Med fra den gamle:
   at bygge molekylet af klik på grundstofferne, atomerne der samler sig til
   molekylet med bindinger, regnestykket linje for linje, fejldiagnosen
   (komma, decimaler, et grundstof glemt, antallet glemt), de seks gamle
   molekyler (H₂O, CO₂, SO₂, CH₄, C₆H₁₄, ethanol), gættekonkurrencens anden
   del (fra molarmasse til molekyle), stimen og rekorden, og teorien med CO₂
   som eksempel.
3. **Naboerne:** `c5.2` ejer sammenhængen mellem masse, stofmængde og
   molarmasse (m = n · M) og antallet af atomer i et mol. `c5.3` ejer
   regningen fra masse til stofmængde. `sc1.2_grundstofmontren` ejer
   atomtællingen i formler (fane 2). `c5.10` ejer betydende cifre. Derfor er
   gættekonkurrencens første del (M = m/n) ikke med. Brugerens valg.
4. **Loftet:** 3 faner. 29 grundstoffer på plakaten, 12 stoffer på vægten,
   14 par på skålvægten (9 pr. runde), 12 flasker med 4 etiketter hver. På
   scenen højst plakaten, vægten eller skålvægten, ét molekyle pr. skål,
   flasken med mærket, tavlen med fire etiketter, Kemichael og koppen.
5. **Layoutet:** scene plus panel. Plakaten med det periodiske system hænger
   øverst på alle tre faner. Fane 1: vægten på bordet, panelet er
   regnestykket. Fane 2: skålvægten og kortene, panelet er de tre svar.
   Fane 3: den brune flaske med mærket og korktavlen, panelet er opgavekortet.

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Vægten | bygger ét molekyle på vægten, skriver atommassen for hvert grundstof og til sidst M | M er summen af atommasserne, og det er, hvad 1 mol vejer i gram |
| 2 | Skålvægten | gætter, hvilken side der synker med 1 mol på hver side | det er atommasserne, der vejer, ikke antallet af atomer |
| 3 | Ukendt stof | finder den etiket, hvis molarmasse passer med mærket | molarmassen kan kende stoffer fra hinanden, når man regner med to decimaler |

**Vægten.** Et klik på et grundstof i det periodiske system lægger et atom på
vægten, og et klik på en kugle tager den af igen. Et forkert grundstof
blokeres ikke; beskeden siger "Vand har ingen N". Når atomerne passer med
formlen, samler de sig til molekylet med bindinger. Så kommer én række pr.
grundstof med antallet foran (2 · ___), og eleven slår atommassen op og
skriver den. Rækken regner bidraget ud, og kuglerne for grundstoffet lyser.
Til sidst skriver eleven M. Vægten viser 0,00 g, så længe der ligger ét
molekyle på den. Er M rigtig, forsvinder molekylet, og 1 mol af stoffet
kommer på: vand, ethanol og hexan i et bægerglas (rumfanget følger
massefylden: 18, 58 og 132 mL), pulver i en vejebåd og gas i en ballon på
24 L. Displayet tæller op til M gram. Tolv stoffer i tre niveauer: *Tal efter
symbolet*, *Mange atomer* og *Salte og parenteser*.

**Skålvægten.** Vægten er låst med to stolper under skålene. Et skilt på
bordets forside har én linje pr. skål (pilen peger mod skålen) med stoffet og
beregningen af massen af 1 mol, skrevet som en pæn beregning (brugerens
ønske): først `m = 1 mol · M(H₂O)`, med hintet
`m = 1 mol · (2 · 1,01 + 16,00) g/mol` og efter svaret `... = 18,02 g`.
Beregningerne står under hinanden, så de kan sammenlignes. Skiltet afløste
et kort under hver skål, fordi de lange beregninger (H₂SO₄, ethanol) ikke kunne
være på et kort på små skærme. Opgavekortet siger det hele ud (brugerens ønske
29. sept. 2026, "Hvilken side synker? 1 mol i hver skål." var for indforstået):
"I hver skål ligger 1 mol af et stof. Skiltet på bordet viser, hvilke stoffer
det er. Vægten er låst. Gæt, hvilken skål der synker, når låsen slippes."
Eleven svarer Venstre, Står lige eller Højre (også med piletasterne). Så
falder stolperne, armen svinger og falder til ro, og en linje forklarer
parret og siger, hvilket stof der vejer mest. Parrene er valgt efter fejlen "flest atomer vejer mest":
CH₄ mod O₂, H₂ mod He, Fe mod butan og K mod Ar (K har størst atomnummer, Ar
størst atommasse). I de svære par er forskellen 0,07-0,51 g, og CO mod N₂ står
lige. En runde er ni par, tre fra hvert niveau, i tilfældig rækkefølge og på
tilfældig side. Hintet sætter atommasserne ind i beregningen. Rekorden huskes.

**Ukendt stof.** Etiketten er faldet af en brun flaske, så man ikke kan se
stoffet. Mærket om halsen siger kun molarmassen. Fire etiketter hænger på en
korktavle. En forkert etiket flyver hen til flasken, falder af igen og hænger
bagefter streget ud med sin molarmasse, og beskeden siger, hvor langt den er
fra ("Det er 0,04 g/mol for lidt"). Tolv flasker i tre niveauer: *Tydelig
forskel* (mindst 5 g/mol), *Tæt på* (0,3-3 g/mol) og *To decimaler* (højst
0,1 g/mol: C₂H₄, N₂, CO og Si ligger alle omkring 28). En flaske, der er
løst i første forsøg uden at se svaret, får en stjerne.

**Plakaten** er et periodisk system med hovedgrupperne i periode 1-4 og tre
overgangsmetaller (Fe, Cu, Zn). Hvert felt har atomnummeret foroven og
atommassen forneden. Hullet i periode 1 forklarer, hvilket tal der er hvad,
fordi atomnummeret i stedet for atommassen er den hyppigste fejl. Musen over
et felt viser navnet.

**Kemichael** præsenterer ikke længere fanerne. Knapperne Start præsentation
og Nej tak, `D.INTRO_*` og tasten K blev taget ud ved den lette gennemgang
10. dec. 2026 (se nederst).

Han kommer kun ind af sig selv, når en hel fane er gennemført
(brugerens regel 4. nov. 2026): når alle tolv stoffer er vejet ("Du har vejet
alle tolv stoffer og kan nu regne molarmassen ud for et stof ud fra
formlen."), når alle tolv flasker har fået etiket ("Alle tolv flasker har fået
den rigtige etiket, og du fandt hvert stof ud fra molarmassen.") og efter en
runde på skålvægten med ni rigtige af ni ("Du har svaret rigtigt på alle ni
par. Du ved, hvad der gør 1 mol af et stof tungt."). Rosen efter hvert niveau og
kommentaren efter hver runde (efter antal rigtige og ved ny rekord) er taget
ud; resultatet af runden står i opgavekortet. Kaffekoppen er skjult som i de
andre superanimationer, og klik på ham giver de fælles svar.

Direkte links: `index.html#skaal` og `index.html#ukendt`.

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning ·
<kbd>R</kbd> start stoffet eller runden forfra · <kbd>Enter</kbd> næste ·
<kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> svar på skålvægten · <kbd>Esc</kbd>
luk eller send Kemichael ud.

### Det nye i forhold til den gamle animation

* **Eleven slår selv atommasserne op.** Før skrev regnestykket sig selv, og
  eleven skrev kun summen. Nu står antallet foran, og eleven skriver
  atommassen. Brugerens valg.
* **Fejlbeskederne kender flere fejl:** atomnummeret i stedet for atommassen
  (8 for O), alle atomerne i én række (32 for 2 O), et andet grundstofs masse,
  decimaler der mangler (12 for C, 35,5 for Cl), kommaet flyttet, antallet
  ikke ganget med, et grundstof glemt, hvert grundstof talt én gang og
  atomnumrene lagt sammen. Beskeden kommer ved første fejl, ikke først ved
  anden.
* **Vægten og 1 mol er nye.** Det viser, hvad molarmassen betyder: ét
  molekyle kan vægten ikke mærke, 1 mol vejer M gram.
* **Skålvægten er ny** og går efter misforståelsen, at flest atomer vejer
  mest.
* **Gættekonkurrencen er blevet til Ukendt stof** uden M = m/n. Etiketterne
  er valgt, så de tætte kræver to decimaler.
* **Seks nye stoffer på vægten** (O₂, glucose, NaCl, CaCO₃, Ca(OH)₂, Al₂(SO₄)₃),
  så parenteser og salte er med.
* **XP-bjælken og titlerne (Lærling, Professor) er erstattet** af stjerner pr.
  stof og flaske, og fremskridtet huskes i browseren.
* **Hjælpen er én knap:** Giv hint, så Vis svaret.

## Papirkortet (6. nov. 2026)

Alle tre faner har ét lyst papirkort øverst i midten af scenen (`js/kort.js`,
`../faelles/papirkort.css/js`). Kortet har opgaven, svarene, Giv hint (gul kant),
Indsend svar (grå, til der er noget at sende), beskeden og forklaringen. Efter et
rigtigt svar bliver kortet på spørgsmålet, og Næste står, hvor Indsend svar stod.
Skålvægtens svarknapper og etiketterne på tavlen vælger kun. På vægten skriver
eleven tallene i regnestykket i panelet, og Enter eller Indsend svar tjekker
feltet. Panelet har regnestykket, fremskridtet og Start forfra. Ingen statuslinje
nederst. Lærredet begynder under kortet (`kortZone()`, ZONE i hver `sim_*.js`).
Når panelet står under scenen (højst 860 px bred), er scenen mindst 590 px høj,
så kortet, plakaten og vægten kan stå under hinanden; siden ruller da.
Molekylnavnene var allerede dioxygen, dihydrogen, dinitrogen og dichlor.
Selvtestens afsnit 13c tjekker kortet.

## Filer

```
index.html          markup for de tre faner, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc1.2's). NB: decimaltal med PUNKTUM i CSS
sprites/            vægten, skålvægtens fod, arm og skål, vejebåden,
                    bægerglasset (fra sc2.4) og reagensflasken (fra sc1.2)
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred, tal med komma
js/data.js          grundstofferne, stofferne med strukturer, parrene, gåderne, replikkerne
js/tjek.js          tjek af atommasse og molarmasse; beskederne ved fejl
js/sprites.js       indlæser SVG-filerne; MAAL har koordinaterne i dem
js/tegning.js       plakaten, kuglerne og molekylerne, vægten, 1 mol, skålvægten,
                    flasken, etiketterne, mærket og korktavlen
js/sim_vaegt.js     fane 1
js/sim_skaal.js     fane 2
js/sim_ukendt.js    fane 3
js/laerer.js        Kemichael på alle tre faner
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, teorien, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
```

## At rette i den

**Atommasserne** står i `G` øverst i `js/data.js` i hundrededele (1,01 er 101)
sammen med den præcise værdi, som også godkendes, hvis eleven skriver den.
Molarmasserne regnes ud af formlen, så de følger med.

**Stofferne** står i `S` i `js/data.js`: formlen med almindelige tal, navnet
og for stofferne på vægten formen (`vaeske`, `pulver`, `gas`), farven,
massefylden og en linje om stoffet. Strukturerne (atomernes plads i
bindingslængder og bindingerne) står i `STRUKTUR`; alkaner laves af
`alkan(n)`.

**Stofferne på vægten** står i `D.NIVEAUER`, **parrene** i `D.PAR` (med
forklaringen) og **gåderne** i `D.GAADER` (det rigtige stof først).
Skålvægtens følsomhed er `D.FOELSOMHED` (5 hundrededele = 0,05 g).

**Fejlbeskederne** står i `js/tjek.js`.

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at de 29
atommasser passer med IUPAC's tabel rundet til to decimaler, at de 48
molarmasser passer med en håndregning, at formlerne tælles rigtigt (også
parenteser og samme symbol flere steder), at strukturerne har formlens atomer
uden at kuglerne falder oven i hinanden, at 12 typiske fejl i atommassen og 14
i molarmassen giver den rigtige besked, at parrene synker til den rigtige side,
og at mindst fire af dem har flest atomer på den lette side, at gåderne har den
afstand, niveauet siger, at sproget holder reglerne, at alle tre faner kan
gennemføres, hvornår Kemichael kommer af sig selv (kun når en hel fane er
gennemført), at præsentationen er væk, og at layoutet holder fra
520 × 380 til 1500 × 900. Den kræver en
lokal server eller Chrome med `--allow-file-access-from-files`. Den lægger
elevens gemte fremskridt tilbage bagefter.

## Forenklinger

* Atommasserne har to decimaler (IUPAC 2021, rundet), og molarmasserne er
  regnet med dem. Det giver fx 16,05 g/mol for CH₄, hvor den præcise værdi er
  16,04. Afvigelsen er under 0,05 g/mol for alle stofferne (størst for
  saccharose, 0,04).
* Plakaten har kun hovedgrupperne og Fe, Cu og Zn af overgangsmetallerne.
* Et salt vises som én formelenhed med ionerne ved siden af hinanden, og
  molekylerne er tegnet fladt.
* 1 mol gas fylder ca. 24 L ved stuetemperatur. Ballonen vejes, som om luften
  ikke løftede den (ingen opdrift).
* Skålvægten kan mærke 0,05 g. Mindre forskelle står lige, og hældningen
  vokser med forskellen, men højst til ca. 14 grader.

## I menuen

I menuen fra 26. sept. 2026 som c5.1 i `kemi-c-filer/samling_c5.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c5.1_opgave_molarmasse_oldversion.html`.

## Figurrunde 4. dec. 2026

Nye ChatGPT-figurer (R27):

- Vægten (fane 1): `bil/vaegt.webp`. Cifrene står i displayets vindue x 72-168,5, y 63-89 i kassen 240 x 130; "T", "I/O" og "Max 600 g  d = 0,01 g" tegnes af koden.
- Skålvægten (fane 2): `bil/skaal_fod.webp`, `bil/skaal_arm.webp`, `bil/skaal_skaal.webp`. Viseren går til skalaY 243 (+ 8).
- Den brune flaske (fane 3): `bil/flaske.webp`. Den brune fyldning tegnes ikke, når billedet er hentet; etiketten og "?" tegnes som før.
- Vejebåden (fane 1, pulver): `bil/vejebaad.webp` (hele bakken) og `bil/vejebaad_for.webp` (kun forkanten). Bakken tegnes først, så bunken og til sidst forkanten. Kassen er 120 x 44 (bakken står på y 43,4), og bunken står på bundens forkant i y 27 (`BIL_MAAL.vejebaad`).
- Bægerglasset (fane 1, væsker): `bil/baegerglas.webp`, set lidt oppefra. Væsken tegnes med ellipser som bund og overflade, og stregerne og tallene for 50, 100 og 150 mL tegnes af koden på glassets forside. Glasset har 1 enhed pr. mL (SVG-glasset 1,2), så 150 mL står under randen.
- Korktavlen (fane 3): `bil/kork.webp`, tegnet i ni felter (rammen 8 px på skærmen, korken strækkes). Det indre felt til etiketterne er det samme som før.

Spritene kommer fra den fælles mappe `~/NK_Undervisning/animationsforslag/vaegt-og-krukker-figurer/` (prompter, originaler og `proces.py`) og er de samme i sc5.1, sc5.2, sc5.4 og sc5.6. De er lagt i de gamle SVG-filers kasser, så tallene i `MAAL` passer til begge; de tal, der kun gælder billederne (displayets vindue, knapperne, etiketten, skalaen, vejebåden), står i `BIL_MAAL` i `js/sprites.js`. Er et billede ikke hentet, tegnes SVG-filen som før. Tal, tekst, indhold og molekyler tegnes stadig af animationen.

## Let gennemgang 10. dec. 2026

Efter REGELSAET.md (let gennemgang, ingen ombygning; fanerne, vægten,
skålvægten, flaskerne, regnestykket og Kemichaels besøg, når en hel fane er
klaret, er uændrede):

* **Præsentationen er taget ud** (R25): Start præsentation og Nej tak,
  `D.INTRO_*`, den fælles `praesentation.js` og `.css`, `startIntro` på de tre
  faner og genvejen K. `js/laerer.js` er skåret ned som i
  `grundstofudstilling`.
* **Fane 1 har et spørgsmål** (R6, R7): "H₂O Byg molekylet på vægten. **Hvad vejer
  1 mol vand?**" (Niels' valg 10. dec. 2026 frem for "Hvad er molarmassen af
  vand?", fordi det er pointen med vægten) (formelenheden for saltene). Før stod der kun en
  opgavetekst uden spørgsmål. Fane 2 og 3 havde allerede spørgsmålet på egen
  linje.
* **Stort spørgsmål og ✓ Rigtigt** (R6, R10): `body.stort`. Skålvægtens
  "Ikke rigtigt" (`bliv nej`) får ikke det grønne flueben (regel sidst i
  `css/stil.css`).
* **Tre skærmstørrelser** (R3): `../faelles/skala.js` med `data-h="690"`. Ved
  1229 × 552 var det periodiske system klemt, så tal og symboler løb ind i
  hinanden, og panelet på fane 1 var skåret af. Lærredet tegnes skarpt
  (`NK_SKALA` i `tilpas`), og musen og rundvisningen deles med `NK_SKALA`.
  Prøvet med rigtige klik på H og O ved skala 0,8.
* Ingen nye figurer: vægten, skålvægten, flasken og korktavlen er fra
  figurrunden 4. dec. 2026.

Selvtest ALT OK med nye påstande (ingen præsentation, intet besøg ved
faneskift, spørgsmålet på fane 1, `body.stort`). Bygget i kopi i scratchpad.
