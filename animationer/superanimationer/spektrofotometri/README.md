# sb5.3 Spektrofotometri

En superanimation i sin egen mappe. Åbn **`index.html`**. Fra 5. dec. 2026
(runde T29) kører den på den fælles opgavemotor `../faelles/opgavemotor.js`.
Der er ingen Kemichael: al tekst står på ét kort øverst i scenen, hjælpen er
den gule knap på kortet, og intet løses uden **Indsend svar** eller et klik i
scenen.

Nummeret er afsnittets i Kemibogen B: B5.3 Standardkurven. Fane 1-3 følger
bogens afsnit og dets eksempler med E129 i sodavand. Fane 4 er temaet T8.4
(nitrit i vand) med T7.5 (den grønne sodavand) som udfordring.

**Pointen i én sætning:** Standardopløsninger med kendte koncentrationer giver
en standardkurve, og med standardkurvens ligning findes koncentrationen i en
prøve ud fra prøvens absorbans.

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
Spektrofotometeret, kuvetterne, kuvettestativet, dråbeflaskerne, sodavanden, flasken, fuldpipetten, målekolben
og sprøjteflasken er ægte fotos i `foto/`, lavet uden den gamle figur som forlæg, og bordet er laboratoriet
fra `../faelles/fotorum.js`. Væsker, partikler, molekyler, tal og etiketternes tekst tegnes af koden. Bordet
er dybt (`sim.forkant`, nyt i `faelles/fotorum.js`): Apparatet og flaskerne står bagest og kuvettestativet
forrest. Kuvetten sænkes ned i apparatets åbning, dråbeflasken vender sig på vejen hen over kuvetten, og
pipetten går lodret ned gennem flaskens og kolbens hals. Bølgelængden står i displayet og bliver gul, når den
skifter. Opgaver og tekster er uændrede. Det, der står om `bil/` i de ældre afsnit, gælder ikke længere.
Prompter, originaler og værktøj: `~/NK_Undervisning/animationsforslag/loeft-19-dec/`
(`vaerktoej/ret_spektro.py`). Selvtesten: ALT OK (219 påstande).

## Runde T29b (5. dec. 2026, sent): fane 3 med flere hjælpespørgsmål

Brugeren om første udkast: "ellers en god animation". Ønskerne:

* **Fane 2 uden V_før.** "Jeg synes vi går lidt ud af et sidespor med
  V-før fortyndingerne ... Drop den sidste række spørgsmål her." Opgaven
  "Hvor meget stamopløsning?" er slettet. Fanen har Standard 1 og Standard 3.
* **Fane 3 med flere hjælpespørgsmål.** "Fane 3 er vigtig.. den hjælper
  elever, der hvor de synes det er svært. Så her må til gengæld gerne være
  flere hjælpespørgsmål". Fanen har nu 14 spørgsmål (loftet er hævet for
  fanen i selvtesten) i stadig 5 opgaver (R14):
  1. Regnearkets ligning: Lineær regression, "Hvad er på y-aksen?", "Hvad
     er på x-aksen?" og hældningen. y og x skrives ikke på arket ("undgå at
     opskrive Y og x"); arket bygger `? = a · ? + b` op til `A = a · [E129] + b`.
     Regnearkets ligning står kun på grafen, som regnearket skriver den.
  2. Enhederne og skæringen: enheden for A (ingen, skrives 1), enheden for
     koncentrationen i øvelsen (µM), enheden for hældningen (µM⁻¹), enheden
     for b (ingen) og hvorfor b er tæt på 0.
  3. Sodavanden: hvor 0,350 skal stå i ligningen, isolér [E129], beregn.
     Den gamle opgave "En ny sodavand" er blevet til Nye tal på denne opgave.
  4. Ekstinktionskoefficienten: "hjælp også gerne med at forstå hvorfor
     ε = a/l". Arket stiller A = a · [E129] + b over A = ε · l · [E129], og
     eleven svarer på, hvad a svarer til, før ε = a / l.
* **Aktuel koncentration.** "hvorfor bruger vi egentlig formel koncentration
  i denne øvelse? Er det ikke bare aktuelt? Jeg er med på at det er formelt i
  nitrit-opgaven". E129, E133 og E102 reagerer ikke, så animationen skriver
  [E129], [E133] og [E102]. Nitrit er stadig c(NO₂⁻), og fortyndingsformlen
  på fane 2 bruger stadig c_før og c_efter. Bogens B5.3 skriver c(E129).
* **A = 0,350 fremhævet** i ekstraopgaven ("det står skjult med gråt"):
  egen linje på arket, farvet tal i regnestykket og skilt på y-aksen. Skiltet
  står også i opgaven om sodavanden.
* **Nitrit:** massekoncentrationen stod uden for scenen og står nu på to
  linjer. Et klik på en af standarderne måler alle fem efter hinanden ("uden
  5 kliks"), og et punkt kommer først frem, når dets måling er færdig.
* **Bogen** (brugeren: "Gør som du anbefaler ved alle 3"): "Prøv selv" i B5.3
  peger på denne animation og fane 3 (`#ligningen`) i stedet for `sb5.2`, T8.4
  nævner brøndvandet i stedet for "fire vandprøver", og T7.5 linker med
  `#groen` direkte til udfordringen. Intet mikroniveau for nitrit.
* **Rettet samtidig:** Tallet 15 på førsteaksen skjules under skiltet
  "13,0 µM", og målekolbens navn står til venstre for halsen, så
  sprøjteflasken ikke dækker det.
* **Selvtesten** målte ikke arkene på nitritfanen: den så efter et skjult ark
  før tegningen, så et ark, der en gang var skjult, blev aldrig målt igen.
  Rettet, og selvtesten tjekker nu, at arkene på fane 2-4 bliver målt.
  ALT OK (219 påstande).

Afsnittet om T29 nedenfor beskriver første udkast.

## Runde T29 (5. dec. 2026): bygget om på opgavemotoren

Brugeren 5. dec. 2026: "Kan du ikke køre animationsgennemgangen for den næste
animation. Jeg har netop godkendt b5.1". Det er T29 i gennemgangen efter
`../REGELSAET.md` (R1-R31). Hele animationen er bygget om på opgavemotoren,
og første udkast er lagt ind uden et forslag først. Bogens B5.3, opgaverne
til B5.3 og temaerne T7.5 og T8.4 er læst (R28).

### Fanerne

1. **Standardrækken** (Forsøg og begreb, fuldt stilladseret, R12: kun valg
   mellem tre og klik). Bogens figur `standardraekke` gjort levende med
   SPEKTRO 20, stativet og kuvetterne. Opgave 1 Blindprøven (sæt den i, hvad
   indeholder den), opgave 2 Standard 1 (mål den, hvor står punktet), opgave 3
   Standard 2 til 5 (mål dem, punkterne ligger på en ret linje, grafen hedder
   en standardkurve) og opgave 4 Sodavanden (A = 0,350, den røde linje på
   grafen giver 13,0 µM). Fri leg: mål en vilkårlig kuvette.
2. **Standardopløsningerne** (Regning). Bogens eksempel "Koncentrationen i
   standard 1": en flaske med stamopløsning (100 µM E129), en pipette, en
   målekolbe og en sprøjteflaske med vand. Opgave 1 Standard 1: eleven
   pipetterer 5,00 mL, fylder op til mærket, svarer på, hvor meget opløsning
   der er i målekolben (100,0 mL, ikke 105,0 mL), og beregner c_efter = 5,00
   µM med fortyndingsformlen på arket. Opgave 2 Standard 3: 15,0 mL giver
   15,0 µM, og tabellen viser, at standard 5 skal have 25,0 mL. Opgave 3 Hvor
   meget stamopløsning? (opgave B5.3.3 vendt om) med Nye tal: eleven vælger
   formlen for V_før og regner (8,00 µM i 50,0 mL, 12,0 µM i 50,0 mL, 2,50 µM
   i 100,0 mL).
3. **Ligningen** (Regning). Bogens eksempel "Bestemmelse af E129 i
   sodavand" i bogens trin. Opgave 1 Regnearket: knappen Lineær regression
   tegner linjen og regnearkets ligning y = 0,0260x + 0,012, eleven finder
   hældningen og dens enhed µM⁻¹. Opgave 2 Sodavanden: isolér c, og beregn
   13,0 µM (linjen tegnes på grafen). Opgave 3 Ekstinktionskoefficienten: ε =
   a / l = 2,60 · 10⁴ M⁻¹ · cm⁻¹. Opgave 4 En ny sodavand med Nye tal (A =
   0,480, 0,298 og 0,558). Ekstraopgaven "Standardkurven i mg/L" (frivillig
   og låst, til de fire er klaret) er bogens figur `sodavand-gamma-graf`:
   hældningen 0,0524 (mg/L)⁻¹ og 6,45 mg/L.
4. **Nitrit** (Forsøg og begreb). Temaet T8.4 med bogens tal: A = 0,0500
   µM⁻¹ · c ved 540 nm, fem standarder fra 2,0 til 16,0 µM. Opgave 1 Farven:
   brøndvandet er farveløst og giver A = 0, eleven tilsætter sulfanilamid og
   koblingsreagens (kuvetten bliver rød), og én nitrition giver ét molekyle
   farvestof. Opgave 2 Standardkurven: blindprøven med reagenser, de fem
   standarder og ligningen. Opgave 3 Brøndvandet: 10,0 mL fortyndet til 25,0
   mL har A = 0,130, så 2,60 µM i kuvetten, 6,50 µM i brønden og 0,299 mg/L,
   og det er over grænseværdien 0,10 mg/L. Udfordringen Åvandet: A = 1,85 er
   uden for standardkurven, så prøven fortyndes mere (2,00 mL til 25,0 mL, A =
   0,410, 103 µM). Udfordringen Den grønne sodavand (T7.5): kuvetten måles ved
   630 nm (kun E133, 5,0 µM) og ved 427 nm (kun E102, 20 µM).

Slutkortet "Det kan du nu" kommer, når fane 1-4 er klaret (R30), og peger på
ekstraopgaven på fane 3 og udfordringerne på fane 4. Nulstil alt står yderst
til højre i toplinjen (R31).

### Afvigelser fra den gamle animation

* Fane 3 bruger bogens regression med skæringen b, så c = (A − b) / a. Den
  gamle regnede a = A / c ud fra ét punkt.
* Nitrit følger T8.4: hældningen 0,0500 µM⁻¹, fem standarder og brøndvandet.
  Den gamle havde 0,0463, seks standarder med 0-10 mL i 50 mL og to
  vandprøver.
* De to farvestoffer var en hel fane. Nu er det en udfordring på fane 4 med
  T7.5's tal, og eleven regner kun hver koncentration for sig (630 nm kun
  E133, 427 nm kun E102). At absorbanserne lægges sammen, er ikke med.
* Taget ud: mikroniveauet med fotoner og med nitrit → diazoniumion →
  azofarvestof, påskeægget med ufortyndet sodavand, ventetiden på 10
  minutter, quizzen og trækket af kuvetter op i holderen (nu et klik).
* Ny: fane 2 Standardopløsningerne og fane 3 Ligningen fra B5.3's eksempler.

### Regler, der er sprunget over

* **Ingen highscore (R26).** Som i `sb5.1` er der ikke en færdighed her, der
  er værd at øve på tid.
* **Træk (R11).** Alt sker med klik. Kuvetterne bliver ikke trukket op i
  holderen, for trækket lærer ikke noget om standardkurven.

### Figurer (R27)

Nye ChatGPT-figurer i `bil/`: `pipette`, `maalekolbe` med masken
`maalekolbe_inde`, `flaske` med masken `flaske_inde` og `sproejteflaske`.
SPEKTRO 20, kuvetten, stativet, sodavanden og dråbeflasken er fra
figurrunden 4. dec. Prompterne, originalerne og
værktøjet står i `~/NK_Undervisning/animationsforslag/sb5.3-figurer/`.
Maskerne skal have en alfakanal (`vaerktoej/proces.py` gemmer dem som RGBA).
En gråtonemaske, der er gjort til RGBA, er helt uigennemsigtig, og væsken
bliver en firkant.

## Filer

```
index.html            toplinje, de fire faner, teori og rundvisning
css/stil.css          udseende (NB: decimaltal med PUNKTUM i CSS)
js/kerne.js           NK-navnerum, hævet og sænket skrift
js/hj.js              tegningen: figurerne i bil/, spektrofotometret,
                      stativet, kuvetterne, grafen og arket (H.Ark, H.linje)
js/sim_lab.js         scenen på fane 1 og 4 (NK.SimLab("raekke"/"nitrit"))
js/sim_fortynd.js     scenen på fane 2 (pipette, målekolbe, sprøjteflaske)
js/sim_ligning.js     scenen på fane 3 (standardkurven og knappen)
js/data_raekke.js     opgaverne på fane 1
js/data_fortynd.js    opgaverne på fane 2
js/data_ligning.js    opgaverne på fane 3
js/data_nitrit.js     opgaverne på fane 4
js/rundvisning.js     rundvisningen bag ?
js/app.js             faneskift, slutfejringen, tastatur og løkken
_selvtest.html        udviklerværktøj, se nedenfor
```

`H.linje(navn, regn)` kører selv `rig` på navnet. Navnet skal derfor gives
som rå tekst med `*c*`, ikke som `rig("*c*")`, ellers står `<i>` på skærmen.

Fremskridtet gemmes under `nk-sb5.3-raekke29`, `-fortynd29`, `-ligning29` og
`-nitrit29`. De gamle nøgler bruges ikke.

## Genveje

<kbd>1</kbd>-<kbd>4</kbd> fane · <kbd>Enter</kbd> Indsend svar · <kbd>R</kbd>
forfra · <kbd>H</kbd> rundvisning · <kbd>T</kbd> teori · <kbd>Esc</kbd> luk.
Direkte links: `#standardkurven` og `#sodavand` (fane 1), `#fortynding` og
`#standarder` (fane 2), `#ligningen` og `#ekstinktion` (fane 3) og `#nitrit`
(fane 4). `#groen` (og `#grøn` og `#farvestoffer`) åbner udfordringen med den
grønne sodavand direkte, selv om den ellers er låst; bogens tema T7.5 linker
dertil. De gamle `#sodavand`, `#nitrit`, `#let`, `#middel`, `#svaer` og
`#quiz` virker stadig.

## Selvtest

`_selvtest.html` køres med `node .claude/spoergsmaal-og-start/selvtest.mjs
spektrofotometri`. Den tjekker bogens tal (standarderne, regressionen,
13,0 µM, ε, 6,45 mg/L, nitritkurven, brøndvandet, åvandet og den grønne
sodavand), loftet og sproget, at alle opgaver kan løses med rigtige klik i
scenen, forkerte svar, hint og Vis svaret, at svaret ikke står i scenen før
(R13), forkerte klik, at ekstraopgaven og udfordringerne er låst og
frivillige, at der ingen highscore er, fri leg på fane 1, talindlæsningen
("2,60e4", "2,60·10^4", "26.000"), slutfejringen og Nulstil alt, kortet og
arkene i fire skærme og en genindlæsning med ødelagt gemt fremskridt. Til
sidst tæller `../faelles/_selvtest_t28.js` spørgsmålene (R14).
Sidst kørt: ALT OK (219 påstande), 5. december 2026 (runde T29b).

## I menuen

I animationspanelet som B5 nr. 3 "Spektrofotometri" med koden `b5.3`
(`animationer/panel/menu.js`). `?emne=b9.2` og `?emne=b9.4` åbner den stadig.
De gamle `b9.2_forsøg_breezer.html` og `b9.4_nitritforsøg.html` ligger i
`kemi-c-filer/arkiv/` med `_oldversion` i navnet.

## Udgaven fra 2. okt. til 4. dec. 2026 (afløst)

Den første udgave samlede b9.2 (Breezer) og b9.4 (nitrit) i tre faner efter
sværhedsgrad: Sodavand (let), Nitrit (middel) og To farvestoffer (svær). Den
havde zoomboblen med fotoner, mikroniveauet for nitritreaktionen, kuvetter,
der blev trukket op i holderen, et regnestykke i tre bidder som sc6.1,
statuslinjen med hinttrappen, Ny prøve, påskeægget med ufortyndet sodavand og
fra 6. nov. papirkortet. Figurrunden 4. dec. gav SPEKTRO 20, kuvetten,
stativet, sodavanden og dråbeflaskerne. Koden (`js/data.js`, `forsoeg.js`,
`model.js`, `quiz.js`, `regning.js`, `scene.js`, `sprites/`) og beskrivelsen
af den står i git til og med commit d3d4de99.
