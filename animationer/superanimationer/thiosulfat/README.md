# sb1.4 Thiosulfat og syre

Superanimation om forsøget med thiosulfat og syre, hvor et kryds under glasset
forsvinder, når der er dannet nok svovl. Åbn `index.html`. Mappen henter sine egne
filer og de fælles filer i `../faelles/`.

Ny 24. sept. 2026, i menuen fra 26. sept. 2026. Bygget om på den fælles opgavemotor
`../faelles/opgavemotor.js` efter `../REGELSAET.md` (R1-R27) i runde T24 (3. dec.
2026). Samme aften blev den til **kapløbet (T24b)** efter Niels: Det var
frustrerende selv at stoppe uret, krydset kunne ikke ses oppefra, ventetiden var
lang, og sb1.1 og sb1.2 dækker allerede koncentrationen og 10 °C-reglen. Den
gamle udgave og T24 med tre faner ligger i git-historikken.

I **T24c** (samme aften, Niels) går uret i almindelig tid, så kapløbet tager 20,
10 og 5 s, krydset forsvinder roligt under væsken, og kapløbet begynder med et
spørgsmål, der præsenterer forsøget. Et ekstra forsøg med ét glas blev prøvet og
fravalgt: "det er fint med alle 3 på en gang, det var bare tempoet".

**Runde T24e** (5. dec. 2026, Niels): Etiketterne siger [S₂O₃²⁻] = 0,10 M, og
svaret "Koncentrationen af thiosulfat" (ikke "Thiosulfatet", som var indforstået).
Svaret flyver kun hen, hvor det udfylder et "?" (skemaet og arket), ikke til et
tilfældigt glas. Under glasset står "Krydset er væk efter 5,0 s". 2,0 mM i
stedet for 1500, så tallene er nemme, og glas 3 regnes på arket med sin egen
mellemregning. Blandingen med koncentrationsberegninger er taget ud ("ikke
centrale her"). Køleskabet med 40 s ventetid er afløst af et fjerde glas ved
50 °C ved siden af de tre færdige: "man kan ikke gætte det hvis man ikke har de
andre glas til sammenligning". *k* fordobledes præcis for hver 10 °C (ændret igen i T24g).

**Godkendt 5. dec. 2026 efter runde T24f.** "Flest sammenstød pr. sekund" blev til
"Partiklerne støder oftest sammen" (Niels: "der bliver nok dannet lige mange, hvis
man venter lang nok tid.. måske skal der bare stå hurtigst"; "hurtigst" kan læses
som hurtigere partikler, og det er temperaturens forklaring). Ingen udfordring
(R29): "det er som sådan også fint nok" (opskrift, ikke dogme).

**Runde T24g** (5. dec. 2026, Niels): mM i stedet for µM ("nu hvor vi faktisk har
så store tal"): 2,0 mM og 0,10, 0,20 og 0,40 mM/s. Bogens B1.2, kompendiet og
slides til B1 er rettet til de samme tal. På temperaturfanen er tommelfingerreglen
tydeligt grov ("lave lidt mere disclaimer med at skrive ca."): svarene siger
"ca.", modellen er igen Arrhenius (20,0, 10,2, 5,4 og 3,0 s), forudsigelsen ved
50 °C er ca. 2,7 s, og eleven ser bagefter, at krydset var væk efter 3,0 s.

## Næsten lineært (27. dec. 2026)

Niels: "Vi kan eventulet godt tilpasse forsøget, så det ikke præcis bliver linearitet, men at det i teksten nævnes
som noget nær linearitet." Reaktionsordenen hører fra nu af kun til A-bogen. Glassene på fane 1 giver 20,0, 10,5 og
5,5 s og 0,10, 0,19 og 0,36 mM/s som bogens B1.2, og det sidste spørgsmål har svaret "Den bliver næsten fordoblet".
Fane 2 er uændret. Teori-arket sagde stadig 1500 µM og siger nu 2,0 mM som resten. Selvtesten: ALT OK (86 påstande).

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
Bægerglassene set oppefra, måleglassene, stopuret, termometrene, papiret, krydset og bordet er ægte fotos i
`foto/`, lavet uden den gamle figur som forlæg, og bordet er laboratoriet fra `../faelles/fotorum.js`. Væsker,
partikler, molekyler, tal og etiketternes tekst tegnes af koden. Opgaver og tekster er uændrede. Det, der står
om `bil/` i de ældre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_thiosulfat.py`). Selvtesten: ALT OK (86
påstande).

## Runde T28c (5. dec. 2026): slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Slutfejring (R30).** Når alle faner er klaret, kommer et fyrværkeri i
  flammefarver og et slutkort med fire punkter under "Det kan du nu" (`M.slut`
  i `js/app.js`). Med Rolig fart kommer kun kortet.
* **Nulstil alt (R31)** står yderst til højre i toplinjen. Den kom af sig
  selv fra `../faelles/opgavemotor.js`.
* **Spørgsmålsloftet (R14)** er talt af `../faelles/_selvtest_t28.js`, som
  selvtesten kører til sidst.

Selvtest ALT OK (86 påstande), 5. dec. 2026 (T28c).

## Kapløbet

Tre bægerglas står side om side på hver sit papir med et kryds og ses skråt
oppefra, så krydset ses gennem bunden. Et klik på et af måleglassene hælder
saltsyren i alle tre glas på én gang. Det fælles ur går i almindelig tid, så
kapløbet tager 20 s. "Krydset er væk efter 20,0 s" kommer under glasset, idet dets kryds
forsvinder, og uret stopper selv, når det sidste kryds er væk. Eleven skal ikke
ramme et øjeblik.

Krydset er tegnet med sort tusch på papiret under væsken. Væsken går fra klar
til mælket gullig, og krydset bliver sløret og svagere, til det er helt dækket,
når [S₂O₃²⁻] er faldet med 2,0 mM.

Det, kun sb1.4 har: Krydset forsvinder ved det samme fald i [S₂O₃²⁻] (2,0 mM), så
tiden måler reaktionshastigheden, *v* = 2,0 mM / Δ*t*, og forsøget ved
forskellige temperaturer.

**Bogen:** B1.2 sagde 1,5 mM og 75, 150 og 300 µM/s. Bogen, kompendiet og slides
er rettet til animationens 2,0 mM (Niels 5. dec. 2026); hastighederne er 0,10, 0,19 og 0,36 mM/s fra 27. dec. 2026.

### Fane 1: Koncentration (fuldt stilladseret, kun valg)

[S₂O₃²⁻] = 0,10, 0,20 og 0,40 M ved 20 °C: 20,0, 10,5 og 5,5 s og 0,10, 0,19 og 0,36 mM/s.

1. **Kapløbet** (6 trin): forsøget præsenteres med "Hvad er forskelligt i de tre
   glas?" (koncentrationen af thiosulfat), før syren hældes i; hæld, se, hvad der gør væsken uklar
   (fast svovl, med "?" i reaktionsskemaet på arket), hvorfor glas 3 vandt (partiklerne
   støder oftest sammen), og at [S₂O₃²⁻] er faldet lige meget i alle tre glas, når
   krydset er væk (linjen "Krydset er væk, når [S₂O₃²⁻] er faldet med 2,0 mM" kommer på arket).
2. **Reaktionshastigheden:** *v* i glas 1 (2,0 mM / 20,0 s) og glas 3 (2,0 mM / 5,5 s),
   begge med "?" på arket, og dobbelt så stor koncentration giver næsten dobbelt så stor *v*.

Fri leg bagefter: kapløbet kan køres igen.

### Fane 2: Temperatur

0,10 M thiosulfat med et termometer i hvert glas.

1. **Varmere glas** (20, 30 og 40 °C): hæld, se, hvorfor 40 °C vandt (flere
   sammenstød har energi nok), 2 gange så stor *v* ved 30 °C, og *v*
   fordobles ca. for hver 10 °C (en grov tommelfingerregel).
2. **Ved 50 °C:** De tre glas fra opgave 1 står færdige med deres tider, og et
   fjerde glas ved 50 °C er kommet til. Eleven forudsiger tiden med tommelfingerreglen (ca. 2,7 s, felt med
   "?" på arket), hælder syren i det fjerde glas alene og ser det, og til sidst
   mælk i køleskabet (5 °C mod 25 °C, 2 · 2 = 4 gange).

Ingen highscore (R26): der er ingen færdighed at øve på tid.

## Figurerne (R27)

`bil/` har ChatGPT-figurerne fra 3. dec. 2026: `baegerglas_oppefra` (bægerglasset
skråt oppefra, lavet til kapløbet), `maaleglas` og `stopur`. Originalerne,
promptene og beskæringen (`vaerktoej/proces.py`) ligger i
`NK_Undervisning/animationsforslag/sb1.4-figurer/`. Papiret, krydset, væsken,
uklarheden, termometrene, viseren og tallene tegnes oven på billederne i
`js/kaploeb.js`; målene i billederne står øverst i filen. Indtil et billede er
hentet, tegnes en enkel figur.

## Modellen og forenklingerne

Reaktionen som i bogen: S₂O₃²⁻(aq) + 2 H⁺(aq) → S(s) + SO₂(aq) + H₂O(l). Tallene
står i `js/kemi.js`.

* **Hastigheden:** *v* = *k* · 0,10 M · ([S₂O₃²⁻] / 0,10 M)^0,93 · [H⁺] / ([H⁺] + 0,02 M). Næsten
  første orden i thiosulfat (en fordobling giver 1,9 gange så stor hastighed) og kun en lille afhængighed af syren, når der er syre nok, som
  skoleforsøg viser. Den rigtige mekanisme er mere indviklet.
* ***k* ved 20 °C** er 1,2 · 10⁻³ s⁻¹, valgt så 0,10 M og 0,10 M tager 20 s.
* **Temperaturen:** Arrhenius med Eₐ = 50 kJ/mol, så 20, 30, 40 og 50 °C giver
  20,0, 10,2, 5,4 og 3,0 s: ca. en fordobling pr. 10 °C, men ikke præcis, så
  tommelfingerreglen ses som grov (T24g; i T24e var fordoblingen præcis).
* **Krydset** er væk, når [S₂O₃²⁻] er faldet med 2,0 mM (som i bogen). Det er
  ca. 2 % af thiosulfatet i glas 1, så hastigheden regnes konstant og svovlet som
  *v* · *t*. Krydsets synlighed er (1 − *f*)^0,7, hvor *f* er faldet i forhold til 2,0 mM.
* Alle glas har 50 mL og 5 mL af den samme 1,0 M saltsyre ([H⁺] = 0,10 M).
* Tiderne er modellens, uden spredning, og temperaturen holder sig under hele
  forsøget.

## Filer

| Fil | Indhold |
|---|---|
| `index.html` | faner, teori-ark, rundvisning |
| `js/kemi.js` | modellen (blanding, *k*(*T*), *v*, Δ*t*) |
| `js/kaploeb.js` | kapløbet: papir og kryds, tre eller fire glas (færdige glas bliver stående), måleglas, termometre, ur |
| `js/sim_kap.js` | scenen på begge faner: etiketterne under glassene og arket |
| `js/hj.js` | arket, tal, brøker, etiketter, køen af bevægelser, billederne |
| `js/data.js` | alle opgaver, hint og forklaringer |
| `js/app.js`, `rundvisning.js`, `kerne.js` | faner, tastatur, rundvisning |
| `_selvtest.html` | selvtesten |

Gemte fremskridt: `nk-sb1.4-konc4` og `nk-sb1.4-temp4` (T24e, opgaverne er nye). Gamle adresser `#krydset`,
`#kryds`, `#koncentration` og `#temperatur` virker stadig.

## Selvtesten

`_selvtest.html` (86 påstande, alle grønne 27. dec. 2026): tallene (0,10, 0,19 og
0,36 mM/s; 20,0, 10,2, 5,4 og 3,0 s), fordobling pr. 10 °C, kapløbet (rækkefølgen,
tiderne, almindelig tid, og ved 50 °C hældes der kun i det fjerde glas), præsentationen før syren (R12 kræver kun en handling først på de
andre faner), loftet og
sproget, alle opgaver løst rigtigt, med fejl og med Vis svaret, R13, gemte
fremskridt og fire skærme.

## I menuen

I menuen fra 26. sept. 2026 som b1.4 i `animationer/panel/menu.js`. Kemibogens
B1.2 linker hertil med "Lav forsøget med krydset, og stop selv uret"; den linje
passer ikke længere (uret stopper selv nu) og kan rettes til fx "Lav kapløbet med
tre kryds".
