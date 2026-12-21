# sb1.1 Reaktionshastighed

Superanimation om reaktionshastighed (Kemibogen B 1.1). Åbn `index.html`;
`index.html?alene` viser den uden for animationspanelet.

Bygget forfra 3. dec. 2026 (runde T22/T23, første udkast, og T22b, T22c og T22d
efter Niels' gennemgang samme aften) på den fælles opgavemotor `../faelles/opgavemotor.js`
efter `../REGELSAET.md` (R1-R27).
Den gamle udgave fra 24. sept. 2026 (bromat og bromid, lineal som tangent,
skydere for A og B) er afløst; den ligger i git-historikken.

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
Bægerglassene, glaskarret, gaskammeret med stempel, flasken og laboratorieuret er ægte fotos i `foto/`, lavet
uden den gamle figur som forlæg, og bordet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
molekyler, tal og etiketternes tekst tegnes af koden. Partiklernes plads i karret (`MAAL.glas_bredt`) er
uændret, så forsøgene giver de samme tal som før; fotoet er lagt uden om den plads (`H.karRekt`). Opgaver og
tekster er uændrede. Det, der står om `bil/` i de ældre afsnit, gælder ikke længere. Prompter, originaler og
værktøj: `~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_reaktion.py`). Selvtesten: ALT OK
(94 påstande).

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

Selvtest ALT OK (94 påstande), 5. dec. 2026 (T28c).

## Bestillingen

1. **Pointen:** reaktionshastigheden er, hvor hurtigt koncentrationen ændrer
   sig. Den falder undervejs, fordi reaktanterne bliver brugt op og støder
   sjældnere sammen. En højere koncentration og en større overflade giver flere
   sammenstød.
2. **Bogens eksempler:** brilliant blue (E133) og klorin med kurven for
   [E133] (bogen skiftede til dette eksempel; bromat-reaktionen og tangenten
   er ikke med), N₂ + 3 H₂ → 2 NH₃ om hastigheder for forskellige stoffer, og
   magnesium som klump og pulver.
3. **Naboerne:** b1.2 ejer energidiagram, aktiveringsenergi og temperatur, b1.3
   ejer katalyse, og `thiosulfat` ejer forsøget med krydset og
   *v* = *k* · [S₂O₃²⁻]. Hastighedsudtrykket står i bogens B1.2 efter
   thiosulfatforsøget og kan blive en fane i sb1.4 (se runde T22d). Teorien
   henviser til bogen med én linje.
4. **Loftet:** 2 faner, højst 4 opgaver pr. fane og højst 6 trin pr. opgave.
5. **Ingen highscore og ingen Kemichael.** Fri leg kun på fane 1 (et klik på
   flasken gentager forsøget). Niels sagde nej til fri leg på fane 2 og nej
   til en highscore (3. dec. 2026). Frøene i `FRI_FROE` bruges kun af
   selvtesten (`fri: null` i `js/app.js`).

## De to faner

| Fane | Slags | Eleven | Pointen |
|------|-------|--------|---------|
| 1 Kurven | forsøg og begreb, fuldt stilladseret | hælder klorin i brilliant blue og ser kurven tegne sig; aflæser, regner Δ[E133] og v; tæller ved NH₃ | hastigheden falder; gennemsnitshastigheden er −Δc/Δt; hastigheder forholder sig som antalsforholdet |
| 2 Sammenstød | forsøg og begreb | hælder og tæller sammenstød eller H₂ i to glas | to partikler reagerer kun ved sammenstød; højere koncentration og større overflade giver flere sammenstød |

Direkte links: `#kurve`, `#sammenstoed` (gamle `#k`, `#s` virker stadig; fane 3's
`#udtryk`, `#h` og `#hastighedsudtryk` viser fane 2).

### Fane 1: Kurven

1. **Glasset bliver blegere:** klik på flasken, kurven tegnes (40 s pr. sekund),
   hvornår faldt koncentrationen hurtigst, og hvorfor går det langsommere.
2. **Det første minut:** hvad 1 µM er i M (10⁻⁶ M), aflæs 5,0 µM ved 60 s,
   hvor meget koncentrationen falder (5,0 µM; arket viser bagefter, at
   Δ[E133] = −5,0 µM), v = 0,083 µM/s.
3. **Det andet minut:** kun to trin, fordi aflæsningen og formlen er kendt:
   faldet 2,5 µM og hastigheden halvt så stor.
4. **Ammoniak:** ét N₂ reagerer med tre H₂ til to NH₃ i en beholder; derfra
   3 gange så hurtigt og 2,0 µM/s.

Modellen: [E133] = 10 µM · 2^(−t/60 s). Glasset skjules i opgave 2 og 3, så
arket kan stå til venstre for grafen.

### Fane 2: Sammenstød

Partiklerne bevæger sig i faste skridt på 1/120 s med faste frø (`FROE`), og
regningen bruger kun + − · / og kvadratrod, så alle browsere giver de samme tal.
Partiklerne står stille (de vipper kun lidt), indtil der bliver hældt, så det er
ligegyldigt, hvor længe eleven venter. Et klik og en løst opgave giver derfor de
samme tal: fortyndet 28, ufortyndet 50 sammenstød; klump 11, pulver 20 H₂ på
12 s. Et sammenstød mellem E133 og ClO⁻ får en ravgul ring og reagerer med
sandsynlighed 0,3 (0,12 i opgave 2, så E133 ikke slipper op i det ufortyndede
glas). H⁺ kan kun ramme Mg-atomer, der ikke er dækket. Mg²⁺ glider gennem H⁺, men
støder fra hinanden og fra atomerne. Væsken er lys, så de blå E133 kan ses.

1. **Sammenstød:** klorin i brilliant blue; hvad skal der ske, og hvorfor går
   det langsommere.
2. **Fortyndet og ufortyndet:** 8 og 16 ClO⁻; 12 brilliant blue i begge.
3. **Klump og pulver:** saltsyre på en klump (36 Mg), overfladen, knus den
   højre klump til ni korn, saltsyre i begge, hvor blev der dannet flest H₂, og hvorfor.

## Filerne

| Fil | Indhold |
|-----|---------|
| `js/data.js` | alle opgaver og tekster |
| `js/hj.js` | tegnehjælp: partikler, ChatGPT-figurerne (`H.bil`, `H.MAAL`, `H.vaeske`, `H.glasOver`, `H.stopur`, `H.flaske`), graf |
| `bil/` | ChatGPT-figurerne som WebP (R27); originaler, prompter og `proces.py` i `~/NK_Undervisning/animationsforslag/sb1.1-figurer/` |
| `js/sim_kurve.js` | fane 1 |
| `js/sim_stoed.js` | fane 2 |
| `js/app.js` | fanerne og motorerne |
| `js/rundvisning.js` | rundvisningen under ? |
| `_selvtest.html` | udviklerværktøj: model, loft, sprog, alle svar, fire skærme; fane 2 giver samme tal ved klik og løst opgave, alle frø til fri leg virker, partiklerne står stille før hældningen, ventetid ændrer intet; figurerne er hentet; fane 3 er væk |

## Runde T22/T23 (3. dec. 2026): første udkast

Hele animationen bygget forfra uden forslag først.

## Runde T22b (3. dec. 2026): Niels' gennemgang af første udkast

Niels' syv punkter og hvad der er gjort:

1. **"skal skrive at den ændrer sig med minusfortegn.. det er lidt tricky"**:
   Spørgsmålet er nu, hvor meget koncentrationen *falder* (5,0 µM). Arket viser
   bagefter, at ændringen er negativ, Δ[E133] = −5,0 µM, så formlen med minus
   stadig står der.
2. **"Det skal være en del af gennemgangen at du laver nye detaljerede
   chatgpt-figurer. (husk det)"**: Ny regel R27. Bægerglas, bredt glas,
   gasbeholder, beholder til ammoniak, flaske og stopur er ChatGPT-figurer (se
   `bil/` og figurmappens README).
3. **"hvad µM svarer til ... og det kunne komme tidligere"**: Omregningen til
   M/s er væk. Første trin i "Det første minut" spørger, hvad 1 µM er i M.
4. **"Det andet minut er lidt stenet"**: To trin i stedet for fire.
5. **"blå på blå"**: Lys væske på fane 2, ravgule ringe om sammenstødene og grå
   produktpartikler.
6. **Fortyndet 23, ufortyndet 21**: Partiklerne bevægede sig, før der blev
   hældt, så ventetiden virkede som et tilfældigt frø, og E133 slap op i det
   ufortyndede glas. Nu står partiklerne stille til hældningen, regningen er ens
   i alle browsere, sandsynligheden er 0,12, og frøene er valgt blandt 1000. Det
   giver 28 og 50.
7. **"pludselig skifter forsøg ... ikke noget farveskift på makrofiguren"**: Gas-
   opgaverne er nu reaktioner med den brune NO₂ (2 NO + O₂ og NO₂ + CO), så
   beholderen bliver brun eller blegere. Første trin siger, hvilken reaktion det
   er, og hvad man ser.

Også: sproget strammet (ingen påhængt ", og", "antalsforhold" og "volumen", "ét
NO₂ med ét CO" i stedet for koefficienter).

## Runde T22c (3. dec. 2026): forsøgene ét ad gangen

Niels: "jeg synes stadig i fane 3, at det må være lidt tydeligt når man skifter
forsøg. Måske komme med en Forsøg færdigt.. klar til næste forsøg. Måske i
opgave 2 i fane 3.. så skal 3. glas og 3. række i tabellen først afsløres når
man kommer dertil (det er god skik først at afsløre elementer når man kommer
dertil, Husk også dette)". Nej til fri leg på fane 2 og nej til highscore.

- Forsøg og tabelrækker kommer frem i det trin, der bruger dem (R13, skrevet
  tydeligere ind i regelsættet). Et nyt forsøg glider op og toner frem.
- Et færdigt forsøg får etiketten "færdigt", der popper op, når forsøget slutter.
  Rækken for det forsøg, der skal laves, er gul.
- Kortene: "Forsøg 1 er færdigt. I forsøg 2 er [NO] fordoblet." og "Forsøg 3
  er klar. Her er [O₂] fordoblet."
- I opgave 2 og 3 laver eleven selv forsøg 1, så farveskiftet ses fra start
  (6 trin hver).
- Klik-boblen står over glasset, så den ikke dækker nabo-glassets etiket.
- Selvtesten tjekker antallet af forsøg og rækker i hvert trin på fane 3 og
  at et glas, der ikke er fremme, ikke kan klikkes (92 påstande).

## Runde T22d (3. dec. 2026): fane 3 er taget ud

Niels: "Jeg tror stadig at fane 3 føles underligt .. fordi der bare dropper
nogle forsøg ind.. og så skal man klikke .. og så kommer der nogle
måleresulatater.. .men det hele føles bare ret indforforstået". Opgave 1 var
desuden det samme thiosulfatforsøg med de samme tal som i `thiosulfat`,
bogen henviser kun til fane 1 og 2, og fanen skiftede reaktion tre gange (R14
siger højst én). Niels valgte "Fjern fane 3".

- Fanen, `js/sim_udtryk.js`, opgaverne `UDTRYK_OPG` og `bil/gasglas.webp` er
  taget ud og ligger i `~/NK_Undervisning/animationsforslag/sb1.1-fane3-arkiv/`
  (med en README om hvorfor). Runde T22 til T22c er ikke lagt i git.
- Teoriarket regner eksemplet i µM/s (0,083 µM/s) og nævner ikke længere
  hastighedsudtrykket. Tastaturgenvejen er 1-2.
- Selvtesten tjekker, at fane 3 er væk (78 påstande).
- Hastighedsudtrykket med eksponent 0, 1 og 2 kan senere blive en fane i sb1.4.
  Lad i så fald eleven selv vælge, hvad der ændres, og vis, hvordan hastigheden
  bliver målt.

## Runde T22e (5. dec. 2026): godkendt med to rettelser

Niels: "b1.1 er også okay" med to rettelser på fane 2:

* **Fortyndet og koncentreret** (opgave 2, før "Fortyndet og ufortyndet"): Det højre glas hedder koncentreret klorin og har fire gange så mange ClO⁻ (24 mod 6). Partiklerne bevæger sig med fart 10 i stedet for 52, og sammenstødene tælles i 20 s i stedet for 12 s (`K_E2`, `FART_E2`, `MAAL_E2` i `js/sim_stoed.js`). Det giver ca. 10 og 40 sammenstød, ca. 2 i sekundet i det koncentrerede glas, så et menneske kan følge dem. Svarene hedder "Koncentreret klorin" og "Fortyndet klorin".
* **Klump og pulver** (opgave 3): "lidt meget mg ... normalvis tilsætter man jo h+ i overskud". Klumpen er 6 × 4 = 24 Mg-atomer (før 36), og pulveret er tolv korn med to atomer. Der hældes 60 H⁺ i (`N_HP`), og 24 Mg bruger 48, så saltsyren er i overskud (før 36 Mg og 40 H⁺). `P_MG` er sat ned fra 0,3 til 0,07, så forsøget går roligt: ca. 10 og 15 H₂ på 12 s. Alle afprøvede startværdier giver mindst 1,5 gange så mange H₂ fra pulveret.

Selvtest ALT OK (78).
