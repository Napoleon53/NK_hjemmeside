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

## Kapløbet

Tre bægerglas står side om side på hver sit papir med et kryds og ses skråt
oppefra, så krydset ses gennem bunden. Et klik på et af måleglassene hælder
saltsyren i alle tre glas på én gang. Det fælles ur går i almindelig tid, så
kapløbet tager 20 s (41 s i køleskabet). "Væk efter 20,0 s" kommer under glasset, idet dets kryds
forsvinder, og uret stopper selv, når det sidste kryds er væk. Eleven skal ikke
ramme et øjeblik.

Krydset er tegnet med sort tusch på papiret under væsken. Væsken går fra klar
til mælket gullig, og krydset bliver sløret og svagere, til det er helt dækket
ved 1500 µM svovl.

Det, kun sb1.4 har: Krydset forsvinder ved den samme mængde svovl (1500 µM), så
tiden måler reaktionshastigheden, *v* = 1500 µM / Δ*t*; blandingen giver
koncentrationen i glasset; forsøget ved forskellige temperaturer.

### Fane 1: Koncentration (fuldt stilladseret, kun valg)

0,10, 0,20 og 0,40 M thiosulfat ved 20 °C: 20, 10 og 5 s og 75, 150 og 300 µM/s
som i bogens tabel (B1.2).

1. **Kapløbet** (6 trin): forsøget præsenteres med "Hvad er forskelligt i de tre
   glas?" (thiosulfatet), før syren hældes i; hæld, se, hvad der gør væsken uklar
   (fast svovl, med "?" i reaktionsskemaet på arket), hvorfor glas 3 vandt (flest
   sammenstød pr. sekund), og at der er lige meget svovl i alle tre glas, når
   krydset er væk.
2. **Reaktionshastigheden:** *v* i glas 1 (1500 µM / 20,0 s), glas 3 med 4 gange så
   kort tid, og dobbelt så stor koncentration giver dobbelt så stor *v*.
3. **Blandingen:** volumenet i glas 2 (50 mL), [S₂O₃²⁻] = 0,50 M · 20 mL / 50 mL og
   10 mL thiosulfat til glas 1. Glas 2's koncentration står som "?" imens.

Fri leg bagefter: kapløbet kan køres igen.

### Fane 2: Temperatur

0,10 M thiosulfat med et termometer i hvert glas.

1. **Varmere glas** (20, 30 og 40 °C): hæld, se, hvorfor 40 °C vandt (flere
   sammenstød har energi nok), ca. 2 gange så stor *v* ved 30 °C, og *v* omtrent
   fordobles for hver 10 °C.
2. **Køleskabet** (et nyt kapløb med 10, 20 og 30 °C): forudsig tiden ved 10 °C
   (40 s, felt), afprøv, og mælk i køleskabet (5 °C mod 25 °C, 2 · 2 = 4 gange).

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

* **Hastigheden:** *v* = *k* · [S₂O₃²⁻] · [H⁺] / ([H⁺] + 0,02 M). Første orden i
  thiosulfat og kun en lille afhængighed af syren, når der er syre nok, som
  skoleforsøg viser. Den rigtige mekanisme er mere indviklet.
* ***k* ved 20 °C** er 9,0 · 10⁻⁴ s⁻¹, valgt så 0,10 M og 0,10 M tager 20 s.
* **Temperaturen:** Arrhenius med Eₐ = 50 kJ/mol: × 1,97 fra 20 til 30 °C, 30 °C
  giver 10,2 s, 40 °C 5,4 s og 10 °C 41,3 s. Tallet er valgt, ikke målt.
* **Krydset** er væk ved 1500 µM svovl, når ca. 1 % af thiosulfatet er brugt, så
  hastigheden regnes konstant og svovlet som *v* · *t*. Krydsets synlighed er
  (1 − *f*)^0,7, hvor *f* er svovlet i forhold til 1500 µM.
* Alle glas har 50 mL og 5 mL af den samme 1,0 M saltsyre ([H⁺] = 0,10 M).
* Tiderne er modellens, uden spredning, og temperaturen holder sig under hele
  forsøget.

## Filer

| Fil | Indhold |
|---|---|
| `index.html` | faner, teori-ark, rundvisning |
| `js/kemi.js` | modellen (blanding, *k*(*T*), *v*, Δ*t*) |
| `js/kaploeb.js` | kapløbet: papir og kryds, tre glas, måleglas, termometre, ur |
| `js/sim_kap.js` | scenen på begge faner: etiketterne under glassene og arket |
| `js/hj.js` | arket, tal, brøker, etiketter, køen af bevægelser, billederne |
| `js/data.js` | alle opgaver, hint og forklaringer |
| `js/app.js`, `rundvisning.js`, `kerne.js` | faner, tastatur, rundvisning |
| `_selvtest.html` | selvtesten |

Gemte fremskridt: `nk-sb1.4-konc3` og `nk-sb1.4-temp3`. Gamle adresser `#krydset`,
`#kryds`, `#koncentration` og `#temperatur` virker stadig.

## Selvtesten

`_selvtest.html` (70 påstande, alle grønne 3. dec. 2026): bogens tal, fordobling
pr. 10 °C, fortyndingen, kapløbet (rækkefølgen, tiderne, almindelig tid, også
41 s ved 10 °C), præsentationen før syren (R12 kræver kun en handling først på de
andre faner), loftet og
sproget, alle opgaver løst rigtigt, med fejl og med Vis svaret, R13, gemte
fremskridt og fire skærme.

## I menuen

I menuen fra 26. sept. 2026 som b1.4 i `animationer/panel/menu.js`. Kemibogens
B1.2 linker hertil med "Lav forsøget med krydset, og stop selv uret"; den linje
passer ikke længere (uret stopper selv nu) og kan rettes til fx "Lav kapløbet med
tre kryds".
