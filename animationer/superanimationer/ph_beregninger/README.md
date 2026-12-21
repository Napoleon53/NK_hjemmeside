# sc7.3 pH-beregninger

Superanimation, hvor eleven selv regner mellem pH, [H₃O⁺] og [OH⁻] og fra en
stærk syre eller base til pH. Den har en indbygget lommeregner, der viser,
hvordan den har læst det tastede, og som kan vise det samme som Maple-kode.
Åbn `index.html`. Mappen henter kun filer inde fra sig selv, bortset fra
Kemichael (`../../v2/kemichael/kemichael.js`). Ingen `fetch` og ingen moduler,
så den virker fra harddisken.

Ny 25. sept. 2026. I menuen fra 26. sept. 2026. **Ombygget 19. dec. 2026**
(tavlen, pH-skalaen og Regn selv, se det sidste afsnit). Ældre afsnit her om
regnevejen, etiketten og kortet Regnestykket er historik.

## Figurrunde 4. dec. 2026: ChatGPT-figurer (R27)

Niels om de tegnede figurer: "billige og trælse". Tingene på bordet er nu detaljerede ChatGPT-figurer (lavet med `codex exec`) i rolig lærebogsstil. Opgaver, tekster og layout er uændrede. Den gamle SVG i `sprites/` tegnes stadig, til billedet er hentet.

| Figur i `bil/` | Bruges |
|---|---|
| `citron`, `cola`, `kaffe`, `maelk`, `natron`, `afloebsrens` | stoffet på bordet på fane 1 og 2 (de samme billeder som i sc7.2, gemt større) |
| `mavesaft`, `oel`, `regnvand`, `blod`, `saebevand`, `klorin` | de seks andre stoffer på fane 1 og 2: en opskåret mavesæk med saften i bunden, en ølflaske og en blodpose med blanke etiketter, en tragt over et måleglas under en regnsky, en skål med sæbeskum og en gul klorindunk med faresymbolet for ætsende. Navnet står under stoffet som før |
| `energidrik`, `danskvand` | bogens to eksempler (C 7.4), de første opgaver på fane 1 og 2: en slank, mørkeblå dåse med et sølvbånd og ingen skrift og en plastflaske med bobler, lyseblå skruelåg og blank lyseblå etiket. Lavet 18. dec. 2026 i `sc7.3-figurer` |
| `phmeter`, `elektrode` | pH-metret med det store display og elektroden (de samme som i sc7.2); tallene i displayet og ledningen tegnes af koden |
| `flaske` | flasken på fane 3: en reagensflaske med klar væske og blank etiket; formlen og koncentrationen skrives af koden |

Prompterne og `vaerktoej/proces.py` ligger i `~/NK_Undervisning/animationsforslag/sc7.3-figurer/`. **pH-metret, elektroden og de seks første hverdagsting ligger i `sc7.2-figurer/billeder/`**; `proces.py` henter dem derfra. Flasken og de seks andre stoffer ligger i `sc7.3-figurer/billeder/`. Billederne hentes med `?v=4dec2`; skift tallet, hvis et billede får nyt indhold under samme navn.

**Tal, der binder koden til billederne** (`js/tegning.js`):

* `PHM`: displayets vindue i pH-metret som brøkdele af billedet: venstre 0,121, højre 0,881, top 0,178, bund 0,473. Om eftermiddagen kom et nyt pH-meter (`phmeter3` i `sc7.2-figurer/billeder/`) med et stort, tomt display, fordi tallene var for små. Tallene starter ved 0,7 af displayets højde og gøres kun mindre, hvis de ellers bliver bredere end 0,88 af displayet. Tallene måles i den skrift, de tegnes med, så "--,--" ikke stikker ud af displayet.
* `FLASKE`: etiketten går fra 0,062 til 0,936 af bredden og fra 0,549 til 0,841 af højden; halsen (hvor snoren til kortet sidder) ligger ved 0,18. Flasken er 0,98 af den gamle højde.
* `STOF_BIL`: stoffets højde i forhold til kassen (fx citron 0,72, mavesaft 0,92, sæbevand 0,86, øl, regnvand og klorin 1); brede figurer begrænses af kassens bredde.

Selvtest ALT OK (214 påstande) før og efter. Påstanden "fane 3: syrer og baser kan løses hele vejen til pH" fejler af og til, uafhængigt af figurerne: de otte opgaver trækkes tilfældigt, og en gang blev det otte baser.

## Bestillingen

1. **Pointen:** pH og [H₃O⁺] er det samme tal skrevet på to måder,
   pH = −log[H₃O⁺] og [H₃O⁺] = 10⁻ᵖᴴ. Til [OH⁻] kommer man via vands
   ionprodukt, og ved en stærk syre eller base står koncentrationen på flasken.
2. **Afløser** `kemi-c-filer/c7.3_pH_beregninger.html`. Med fra den gamle: de
   fem niveauer (find pH, find [H₃O⁺], find [OH⁻], stærke syrer, stærke
   baser, nu fordelt på tre faner), hverdagsstofferne, trinene for stærke
   baser (afstem, [OH⁻], [H₃O⁺], pH), felterne med "· 10" og eksponenten for
   sig, og lommeregner-tippet, der nu er en rigtig lommeregner. Ud: point og
   streak, historikken og de lange indledninger om hvert stof.
3. **Naboerne:** `sc7.2` ejer skalaen og "ét trin er en faktor ti" (uden
   log). `c7.1` ejer syre-base-reaktionerne. Svage syrer, pOH og puffere er
   ikke med.
4. **Loftet:** 3 faner. De 12 hverdagsstoffer fra sc7.2 med samme pH. 2
   stærke syrer og 4 stærke baser. På scenen: ét glas eller én flaske, én
   etiket, ét pH-meter og regnevejen med 3 stationer (5 på fane 3). Højst 4
   trin i en opgave.
5. **Layoutet:** scene plus panel som sc7.2. Lommeregneren står i panelet
   under opgavekortet på alle tre faner.

Brugerens valg (25. sept. 2026): faner efter retning, lommeregneren med én
linje som på en TI og linjen "læst som" under, Maple i lommeregneren og i
svarene, og hjælpen i tre trin (hint, tasterne, svaret). Samme dag gav
brugeren en tilbagemelding på sc7.4 om, at eleven selv skal skrive formlerne
og kun få dem som hint.

Brugerens tilbagemelding efter første udgave (25. sept. 2026): for mange pile
fra starten, Kemichael og teksterne var for indforståede for en svag elev
(fx "Cola. Tallene står på etiketten."), og opgaverne skulle hakkes op i små
bider med et tydeligt næste skridt. Derfor: regnevejen vokser med opgaven,
hvert trin er delt i tre bider (vælg formlen, tast, skriv), lommeregneren
siger til, når tallet er rigtigt, og alle tekster siger næste skridt ligeud.

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Find pH | opgaven giver [H₃O⁺], eleven regner pH, og pH-metret måler bagefter | pH = −log[H₃O⁺] |
| 2 | Find koncentrationen | pH-metret har målt, eleven regner [H₃O⁺] og så [OH⁻] | [H₃O⁺] = 10⁻ᵖᴴ, og K<sub>v</sub> giver [OH⁻] |
| 3 | Stærke syrer og baser | flasken siger fx 0,050 M HCl eller 0,015 M Ca(OH)₂, eleven regner trin for trin frem til pH, og pH-metret måler | en stærk syre giver [H₃O⁺] = c; en stærk base giver [OH⁻] = n · c |

**Tavlen** viser, hvordan opgaven skrives op, som i bogens eksempler (C 7.4):
størrelsens fulde navn, formlen, tallet sat ind, svaret og konklusionen.
Under den ligger **bogens pH-skala** med en gul streg ved opgavens væske.
Til venstre står væsken eller flasken på bordet og **pH-metret** på en hylde;
det måler til sidst på fane 1 og 3 og først på fane 2.

Der er to måder at regne på: **Trin for trin** (kortet, én bid ad gangen) og
**Regn selv** (intet kort, felterne står på tavlen). Alt om dem står i det
sidste afsnit.

**Opgavekortet** deler hvert trin i små bider, én ad gangen:

1. **Vælg formlen**: tre knapper (fire ved pH af en base), hvor de forkerte er
   de typiske fejl (uden minus, den modsatte vej, gange i stedet for dele,
   −log[OH⁻]). En forkert formel streges ud og forklares.
2. **Tast udregningen**: "Skriv 5,0 · 10⁻³ i stedet for [H₃O⁺] i formlen …".
   Når lommeregneren giver det rigtige tal, siger panelet det ("Rigtigt regnet.
   Lommeregneren viser 2,301029996"), og bidden får et flueben. Giver den en
   typisk fejl (fx −2,30), siger panelet, hvad der er galt.
3. **Skriv svaret**: rund af, og skriv det. pH i ét felt; en koncentration i
   to: tallet foran "· 10" i det store felt og eksponenten i det lille. Det
   store felt tager også hele tallet (0,00038, 3,8e-4, 3,8·10^-4, 3,8 · 10⁻⁴).

Feltet kan bruges, så snart formlen er valgt, så en elev med sin egen
lommeregner kan springe bid 2 over, og regner eleven rigtigt uden at vælge
formlen, er formlen klaret. Trin uden formel (afstemningen) har kun bid 3, og
trin uden regning ([H₃O⁺] = c) har ikke bid 2. Et rigtigt trin bliver til den
pæne beregning på én linje, fx `pH = −log(5,0 · 10⁻³) = 2,30` og
`[OH⁻] = 1,0 · 10⁻¹⁴ M² / 3,8 · 10⁻⁴ M = 2,6 · 10⁻¹¹ M` (med brøkstreg), og
det næste trin kommer. Linjen under scenen siger altid næste skridt ("Trin 2
af 4: tast udregningen på lommeregneren, og tryk =.").

**Knappen** hjælper med den bid, man er ved: **Giv hint** (i almindelige ord),
og så **Vis formlen**, **Vis tasterne** (lommeregneren taster selv, én tast
pr. 0,4 s, og tasterne lyser op) eller **Vis svaret**. Til sidst **Ny
opgave**, altid en anden end den forrige. "Løst" tæller opgaver, hvor Vis
svaret ikke er brugt.

**Et forkert svar** får en forklaring, der passer til fejlen: minusset foran
log mangler, ln i stedet for log, log kun af mantissen, positiv eksponent,
kun tierpotensen, 14 − pH, 10^(+pH), e^(−pH), kun heltallet af pH, cifrene
rigtige men tierpotensen forkert, ganget med K<sub>v</sub> i stedet for delt,
brøken vendt om, manglende parentes om nævneren (1,0 · 10⁻¹⁴/4,0 · 10⁻¹² =
2,5 · 10⁻²⁷), K<sub>v</sub> uden minus, [H₃O⁺] i stedet for [OH⁻], glemt at
gange med 2 ved Ca(OH)₂ og −log[OH⁻] som pH. Ellers: "Se i lommeregneren,
hvordan den har læst det, du tastede." Rigtigt med én decimal eller et andet
antal betydende cifre giver en note om to decimaler eller to betydende cifre.

## Lommeregneren

Én lommeregner, som `app.js` flytter ind i den aktive fanes panel, så Ans og
det tastede følger med fra fane til fane.

* **Linje 1** er det tastede på én linje som på en TI: `−log(5,0·10^(−3))`.
  Markøren blinker, og ◀ ▶ og ⌫ retter midt i. En ) for meget står rød.
* **Linje 2, "læst som"**, er det samme, som lommeregneren har læst det:
  eksponenter hævet, division som brøk, og en parentes, den selv lukker, er
  bleg. Uden parentes om nævneren ses det straks, at 10⁻¹² står uden for
  brøken. Et manglende tal vises som □. Efter = står resultatet med 10 cifre.
* **Taster:** log, 10ˣ (skriver `10^(`), ( ), cifre, komma, / · − +, Ans, ⌫,
  AC, ◀ ▶ og =. Efter = regner et regnetegn videre med Ans; − starter forfra,
  fordi mange udtryk her begynder med −log.
* **Fejl** står under linje 2: log af et negativt tal ("Skal minusset stå
  foran log?"), log(0), dele med 0, to kommaer, tom parentes, manglende tal.
* **Tastaturet** går til lommeregneren, når man ikke står i et svarfelt: cifre,
  komma og punktum, + - * / ^ ( ), L er log, A er Ans, Enter er =, Backspace,
  Delete er AC, pilene flytter markøren. Tasterne på skærmen tager ikke fokus
  fra et svarfelt.

**Maple** (knappen på lommeregneren eller M) viser det tastede som Maple-kode
med rødt input og blåt resultat, som i Maple: `-log10(5.0*10^(-3));` giver
2.301029996. Koden skrives ud fra det, lommeregneren har læst, med de
parenteser, Maple skal have, så den regner det samme: `1.0*10^(-14)/4.0*10^(-12)`
uden parentes, `1.0*10^(-14)/(4.0*10^(-12))` med. Ans bliver til `%`.
Er der intet komma i udtrykket, regner Maple eksakt; feltet viser så en brøk
(`10^(-3)` giver 1/1000) eller "et eksakt udtryk med ln" og en note om at
skrive 5.0 eller bruge evalf( ). Når Maple er slået til, har hint og svar
også Maple-linjen. Valget huskes i browseren.

## Kemichael

Præsentationen er taget ud ved den lette gennemgang 18. dec. 2026 (R25, se
sidste afsnit). Han kommer kun ind af sig selv to steder:

* Efter fem opgaver, som eleven selv har regnet på en fane (én gang pr.
  browser), roser han tørt: "Du har selv regnet pH rigtigt i fem opgaver.
  pH-metret er begyndt at kede sig." (fane 1), "Du har selv regnet koncentrationerne i
  fem væsker. Så mange korrekte tal har tavlen sjældent set." (fane 2) og "Du har regnet pH for fem flasker uden at åbne en eneste. Sådan skal
  stærke syrer og baser behandles." (fane 3).
* **Påskeæg:** giver lommeregneren 42, siger han "Lommeregneren viser 42. Det er
  svaret på alt, men ikke på denne opgave." (én gang pr. besøg).

Kaffekoppen er det fælles påskeæg.

Direkte links: `index.html#konc` og `index.html#staerk`.

Genveje: <kbd>T</kbd> teori · <kbd>H</kbd> rundvisning · <kbd>M</kbd> Maple ·
<kbd>Esc</kbd> luk. Resten af tastaturet går til lommeregneren (derfor skifter
1, 2 og 3 ikke fane her), undtagen når et svarfelt på kortet har fokus.

### Det nye i forhold til den gamle animation

* **Lommeregneren** med linjen "læst som" og Maple-koden. Den gamle skrev kun
  et tip som tekst.
* **Tavlen**, der viser, hvordan opgaven skrives op.
* **pH-metret** måler og giver samme tal som elevens svar.
* **Forklaringer på de typiske fejl** i stedet for "Forkert [OH⁻]".
* **Hjælpen er én knap** i tre trin, og Vis tasterne viser, hvordan det tastes.
* **Opgaverne varierer** (pH ± 0,25 omkring stoffets typiske værdi), så
  der ikke er fem faste opgaver pr. niveau.

## Filer

```
index.html          markup for de tre faner, lommeregneren, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc7.2's). NB: decimaltal med PUNKTUM i CSS
sprites/            de tolv hverdagsstoffer, pH-metret og reagensflasken (fra sc7.2)
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred, tal (som sc7.2)
js/regner.js        lommeregneren: tokens, parser, regning, linje 2, Maple-koden og Vis tasterne
js/kemi.js          modellen: pH og koncentrationerne, trinene, tjekket og de typiske fejl
js/data.js          stofferne, flaskerne, teksterne under scenen og replikkerne
js/sprites.js       indlæser SVG-filerne; MAAL har koordinaterne i dem
js/skort.js         papirkortet i scenen (samme fil i sc7.1, sc7.2 og sc7.3)
js/tavle.js         tavlen med opskrivningen (NK.Tavle) og bogens pH-skala (NK.Phskala)
js/tegning.js       rummet, stofferne, hylden, pH-metret, elektroden og flasken
js/sim_regn.js      de tre faner (én klasse, tre underklasser): opgaverne, de to måder at regne på og scenen
js/laerer.js        Kemichael på alle tre faner og påskeægget
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, lommeregneren flyttes, teorien, tastaturet, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
```

## At rette i den

**Stofferne** står i `D.STOFFER` i `js/data.js` (sc7.2's tolv og bogens energidrik og danskvand) og
**flaskerne** i `D.SYRER` og `D.BASER` med deres koncentrationer. De første
opgaver på hver fane står i `D.START_PH`, `D.START_KONC` og `D.START_STAERK`.
**Trinene** bygges i `js/kemi.js` (`K.trinPhAfH`, `K.trinHAfPh`,
`K.trinOhAfH`, `K.trinHAfOh`, `K.trinHAfSyre`, `K.trinNOh`, `K.trinOhAfBase`).
Hvert trin har sit hint, sin pæne beregning, Maple-koden, tasterne og listen
over typiske fejl (`fejl`: tal og besked) og det, tavlen skriver (`dele`).
**Replikkerne** står i `D.ROS` og `D.AEG_42`.

**`_selvtest.html`** åbner index.html i en iframe og tjekker tallene (pH, K<sub>v</sub>,
to betydende cifre), at lommeregneren læser udtrykkene rigtigt (brøk uden
parentes, manglende parentes, gange uden tegn, hul, fejlbeskeder, Ans), at
Maple-koden er rigtig (også eksakt uden komma), at svarene kan skrives på
mange måder, at 28 typiske fejl giver den rigtige forklaring, at tasterne i Vis
tasterne og Maple-koden giver facit i alle trin i 180 opgaver, at alle tre
faner kan gennemføres i små bider (formelvalg, lommeregnerens besked, hjælpen til hver bid, og regnevejen, der vokser), at
tastaturet går til lommeregneren og ikke til svarfeltet, at sproget holder
reglerne, at Kemichaels præsentation viser trinnene ét ad gangen med Næste
og Spring præsentationen over på alle faner (den fælles test), at rammen
står om lommeregneren, at påskeægget venter under præsentationen, og at
layoutet holder fra 520 × 380 til 1500 × 900. Den kræver en lokal server eller Chrome med
`--allow-file-access-from-files`. Den lægger elevens gemte fremskridt tilbage
bagefter. Sidst kørt 6. november 2026: ALT OK (med påstande om papirkortet).

## Forenklinger

* Alt er ved 25 °C, hvor K<sub>v</sub> = 1,0 · 10⁻¹⁴ M².
* Hverdagsstoffernes pH er typiske værdier (som i sc7.2); opgaven lægger op til
  0,25 til eller fra, så tallene varierer.
* Saltsyre og salpetersyre regnes som helt protolyserede, og baserne som helt
  opløste og dissocierede. Vandets egne ioner er ikke med; det ejer sc7.2
  (fortyndingen). Koncentrationerne er så store, at det ikke betyder noget.
* Calciumhydroxid kan kun opløses til ca. 0,02 M, derfor højst 0,020 M.
* Et trin regner videre med det afrundede tal fra trinet før (sådan som
  eleven skriver det). Tjekket godkender også tallet regnet uden afrunding
  (3 % for koncentrationer, 0,02 for pH).
* Maple-feltet efterligner Maples resultat med 10 cifre. Maple viser nogle
  gange flere nuller (0.040 i stedet for 0.04), og et eksakt udtryk med ln
  skrives ikke ud.
* Vands ionprodukt skrives som i C-bogens afsnit 7.4, uden symbol:
  [H₃O⁺] · [OH⁻] = 1,0 · 10⁻¹⁴ M², og formlen til den anden ion har
  1,0 · 10⁻¹⁴ M² over en vandret brøkstreg (18. dec. 2026; 3. dec. stod
  K<sub>v</sub> i stedet for Basiskemis K<sub>w</sub>, men formelknapperne havde stadig K<sub>w</sub>).

## Tilbuddet om præsentationen (taget ud 18. dec. 2026)

Tilbuddet Start præsentation og Nej tak, `D.INTRO`, `praesentation.js` og
`.css`, `NK.Praesentation.kobl` og `.trin` og genvejen K er taget ud ved den
lette gennemgang (R25). Gamle `nk-sc7.3-intro-*` i browseren bruges ikke.

## Papirkortet (6. nov. 2026)

Brugerens beslutning 4. nov. 2026: alle aktive animationer har papirkortet
(`../faelles/papirkort.css` og `papirkort.js`, `<body class="papirkort">`).
Kortet bygges af `js/skort.js`; pladsen og opbygningen står sidst i
`css/stil.css`. Beskrivelserne ovenfor af opgavekortet og linjen under
scenen gælder den gamle udgave; nu gælder dette:

* Opgaven ("Opgave 3"), trinet ("Trin 2 af 4") og den bid, eleven er ved,
  står på ét lyst kort øverst i midten af scenen (`#ph-skort`, `#konc-skort`,
  `#staerk-skort`) med beskeden, Giv hint (gul kant; Vis formlen, Vis
  tasterne, Vis svaret) og Indsend svar. Der er ingen linje nederst; et klik
  på regnevejen, etiketten eller pH-metret svarer på kortet.
* Formlerne er svarknapper på kortet: et klik vælger, Indsend svar sender.
  En forkert formel streges ud med sin forklaring. Er den rigtig, bliver
  kortet med formlen i grønt og Næste, og pilen kommer på regnevejen.
* Lommeregneren og feltet til svaret står i panelet (kortet Regnestykket,
  som også har de regnede trin). Feltet kommer frem, når formlen er valgt.
  Indsend svar på kortet eller Enter i feltet sender; ✓-knappen ved feltet
  er væk. Et rigtigt trin bliver stående med beregningen og Næste trin; efter
  det sidste trin måler pH-metret, og kortet får Ny opgave.
* "Kortet" på bordet hedder nu etiketten i teksterne, så det ikke forveksles
  med papirkortet.
* Lærredet sætter pladsen øverst af (`kortZone`, 204 px / 188 px på lave
  skærme, fordi formelhintene er lange); selvtesten måler kortets højde i
  alle bider af otte opgaver pr. fane ved 1400 × 860 og 1100 × 700. På smalle
  skærme er scenen mindst 600 px høj.
* Molekylenavne: ingen at rette.

## Opgavelisten (21. nov. 2026)

Ingen opgaveliste: opgaverne trækkes én ad gangen, og panelet viser kun regnestykket.
Reglen om låste opgavetitler (21. nov. 2026) har derfor intet at låse.

## I menuen

I menuen fra 26. sept. 2026 som c7.3 i `kemi-c-filer/samling_c7.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c7.3_pH_beregninger_oldversion.html`.

## Let gennemgang 18. dec. 2026

Efter REGELSAET.md ("Den lette gennemgang"). Fanerne, lommeregneren, Maple,
regnevejen, hverdagsstofferne og figurerne fra 4. dec. er uændrede.
NB: Kopien i scratchpad var et link til den rigtige mappe, så der blev bygget
direkte her.

* **Præsentationen er taget ud** (R25). Kemichael kommer kun med rosen efter
  fem opgaver og påskeægget med 42.
* **Stort spørgsmål eller stor handling** (R6, `body.stort`): Hver bid har én
  stor linje på kortet: "Hvilken formel går fra [H₃O⁺] til pH?", "Regn pH ud på
  lommeregneren med [H₃O⁺] = 5,0 · 10⁻³." og "Rund af til to decimaler, og
  skriv pH i feltet." Opgaven står over den i almindelig skrift, og trinet står
  i etiketten foran ("Opgave 2 · Trin 3 af 4"). ✓ Rigtigt er stort og grønt
  efter en formel, et trin og hele opgaven (R10).
* **Feltet til svaret står på kortet** (R1), nederst til venstre for Giv hint
  og Indsend svar, og beskeden står over dem i hele kortets bredde. Det, eleven
  har skrevet, bliver stående, når kortet skifter bid, og feltet får fokus, når
  svaret skal skrives (`felt` og `p-feltplads` i `js/skort.js`). Panelet har kun
  de regnede trin og lommeregneren. Reaktionsskemaet til syren står på kortet,
  mens formlen vælges.
* **Bogens skrivemåde** (R7, R28, C 7.4): pH = −log₁₀[H₃O⁺] og
  [H₃O⁺] = 10⁻ᵖᴴ M i formler og beregninger (tasten hedder stadig log);
  vands ionprodukt uden symbol og med vandret brøkstreg, og pilen mellem
  [OH⁻] og [H₃O⁺] hedder "vands ionprodukt" som i bogens figur af regnevejen;
  [H₃O⁺] = c(HCl) og [OH⁻] = c(NaOH) i stedet for c alene; "to betydende
  cifre" og "syrens formelle koncentration". Ingen skråstreg som brøkstreg på
  kortet (kun i beskrivelsen af tasterne).
* **Fane 3 begynder med bogens tal**: 0,020 M HCl (pH 1,70) og 0,010 M NaOH
  (pH 12,00) fra eksemplerne og 0,050 M KOH fra opgave 7.4.6. Før var fjerde
  flaske Ca(OH)₂.
* **Fane 3's regnevej står på én række** som i bogens figur: c → [OH⁻] →
  [H₃O⁺] → pH, og en syre går direkte fra c til [H₃O⁺]. Før stod c over
  rækken, og flasken og pH-metret blev små på en lav skærm.
* **Tre skærmstørrelser** (R3): `../faelles/skala.js` med `data-h="690"`;
  lærredet, musen, kortets plads og rundvisningen regner med `NK_SKALA`. På en
  stor skærm vokser stationerne, stoffet og pH-metret. Kortets plads er 204 px
  (lav skærm) og 222 px (før 188 og 204), fordi spørgsmålet er større.
* **Roen** (R23): Stationen og pilen, eleven er ved, pulserer ikke længere,
  den stiplede pil står stille, og pH-metret viser ikke tilfældige tal under
  målingen, men glider roligt fra 7,00 til facit.

**Afvigelser, der står tilbage:** Calcium- og bariumhydroxid (to OH⁻ pr.
formelenhed) står ikke i C-bogen. De kommer stadig blandt de tilfældige
flasker efter de fire første. Opgaverne har ingen opgaveliste og intet loft (R14).
(Hverdagsstofferne var fra sc7.2 og ikke bogens; rettet samme aften, se nedenfor.)

Selvtest ALT OK (187 påstande, nye: ingen præsentation, skala.js, stort
spørgsmål, stort ✓ Rigtigt, feltet på kortet og ikke i panelet, det skrevne
bliver stående, fokus, bogens tal på fane 3, regnevejen på én række, vands
ionprodukt, log₁₀, brøkstreg, c(HCl), roligt pH-meter). Start med gemte og
ødelagte fremskridt (også gamle `nk-sc7.3-intro-*`) giver ingen fejl.

## Niels' svar 18. dec. 2026: bogens eksempler først

Niels sagde ja til begge spørgsmål efter den lette gennemgang: "Ja til begge,
lav dem". Bygget i en rigtig kopi (ikke en genvej), selvtest ALT OK (189 påstande).

* **Calcium- og bariumhydroxid bliver** på fane 3 efter bogens fire flasker.
* **Bogens eksempler er de første opgaver:** energidrik med [H₃O⁺] = 0,0025 M
  (pH 2,60) på fane 1 og danskvand med pH 4,30 ([H₃O⁺] = 5,0 · 10⁻⁵ M) på
  fane 2 (`D.START_PH` og `D.START_KONC`). De er også med blandt de
  tilfældige stoffer, så der er nu 14. Citronsaften og colaen, som før stod
  først, er stadig med blandt de tilfældige.
* **Den første opgave på fane 1 skriver 0,0025 M** som bogen, ikke
  2,5 · 10⁻³ M. Beregningen bliver −log₁₀(0,0025) = 2,60, og Vis tasterne
  taster −log(0,0025) som bogens lommeregnerboks (`kommatal` i
  `K.trinPhAfH`). De næste opgaver skriver tierpotens som før.
* **Nye ChatGPT-figurer** af energidrikken og danskvandet (R27) med
  reservetegninger i `sprites/`, som de andre stoffer.
* **Lommeregnerens linje "læst som"**: et udtryk uden mellemrum, som
  −log(0,0025) eller 10^(−4,30), stod oven i resultatet. Nu rykker resultatet
  ned på næste linje, og en brøks tæller og nævner knækker ikke midt i tallet
  (`.r-udtryk` i `css/stil.css`). Fejlen fandtes før, men sås først med 0,0025.

## Ombygget 19. dec. 2026: tavlen, pH-skalaen og Regn selv

Niels om fane 1: figuren er "meget indforstået og ikke særligt pædagogisk i
forhold til hvilke størrelser man arbejder med især [H₃O⁺]". Han savnede "en
mere fri mode, så alt ikke bliver låst op i kortet. Det kan man godt blive lidt
træt af, når man bare skal regne" og spurgte, om man kan lave "en lidt mere
spændende og flot opskrivning på tavlen, der viser hvordan opgaverne skal
skrives op". Lommeregneren "elsker" han; den er uændret.

* **Regnevejen, etiketten og kortet Regnestykket er væk.** I stedet:
* **Tavlen** (`js/tavle.js`, billedet `bil/tavle.webp` fra ChatGPT som
  `border-image`). Én linje pr. størrelse med nummer, fuldt navn
  ("Koncentrationen af oxoniumioner") og beregningen i dele: formlen, tallet
  sat ind, svaret med to streger under. Under delene står, hvad de er, når der
  er højst to trin. Øverst det kendte (på fane 3 også reaktionsskemaet), nederst
  konklusionen. Det nye skrives roligt frem. [H₃O⁺], [OH⁻] og pH har samme farve
  på tavlen som deres række i skalaen. Skriften er den største, hvor hele den
  færdige opskrivning kan være der (`passer`), så den ikke skifter undervejs.
* **Bogens pH-skala** (figuren i C 7.3) under tavlen: pH, [H₃O⁺] / M og på fane
  2 og for baser [OH⁻] / M. Stregen står, så snart en af størrelserne er kendt,
  så eleven kan se, om svaret passer (bogens egen kontrol i 7.4).
* **To måder at regne på** (REGELSAET R33), valgt på et kort i panelet. Uden et
  valg er fanens første opgave i Trin for trin og resten i Regn selv (Niels:
  "Første opgave i trin, så frit"); på fane 3 er de to første i trin, den første
  syre og den første base, fordi de regnes på hver sin måde (`TRIN_FOERST`).
  Vælger eleven selv, huskes valget på alle faner (`nk-sc7.3-maade`). Et skift
  midt i en opgave beholder opgaven, det regnede og det skrevne. R33 vil have
  kontakten på kortet; her står den i panelet, fordi kortet er væk i Regn selv.
  * **Trin for trin**: papirkortet som før, og tavlen skrives,
    efterhånden som eleven svarer. Linjerne kommer, når opgaven når dem; kun det,
    der skal findes til sidst, står der fra start, uden nummer.
  * **Regn selv**: intet kort. Opgaven, felterne, Giv hint og Indsend svar står
    på tavlen. På fane 3 må eleven nøjes med pH; så skriver tavlen selv
    mellemregningerne, uden ✓. Et forkert svar får samme forklaring som på kortet,
    og mangler mellemregningerne, rådes der til at skrive dem. Hintene gælder den
    første linje, der mangler: Giv hint, Vis formlen, Vis tasterne, Vis svaret.
    Lommeregneren blander sig ikke. Ny opgave er klar med det samme.
* **Fane 3 skriver 0,020 M** på tavlen og i felterne som bogen og flasken, ikke
  2,0 · 10⁻² M (`enkelt` og `kommatal` i `js/kemi.js`).
* **Væsken eller flasken** står i en smal spalte til venstre med pH-metret på en
  hylde, så ledningen ikke går hen over scenen. Under 640 px scenebredde er
  spalten væk.
* Kemichael går foran tavlen og har derfor sit eget lærred (`p-over`).

Ældre udgaver: i den første (`arkiv/c7.3_pH_beregninger_oldversion.html`) stod
formel, opgave og felt fremme på én gang; Regn selv er den tanke igen, nu med
tavlen, hint og forklaringer på fejl.

Selvtest ALT OK (233 påstande, nye: tavlens dele er den samme beregning som
facit, tavlen følger kortet, skalaen, Regn selv på alle tre faner, skift midt i
en opgave, og at hele opskrivningen kan være på tavlen i fem størrelser).

### Efter Niels' to ønsker samme dag

Niels: "Det ser meget bedre ud. men 1) kan du ikke altid stille spørgsmål på en
ny linje? især når der er plads. 2) Jeg synes ikke det er 100% klart hvor man
forventer inputtet her."

* **Spørgsmålet på sin egen linje** også på tavlen: opgaven har `foer` (det, den
  giver) og `spm` (spørgsmålet), og spørgsmålet står stort og halvfedt.
* **Felterne på tavlen er tomme og hvide** med mørk tekst. Eksemplet stod før inde
  i feltet og lignede et tal, der allerede var skrevet. Nu står den gule boble
  "Skriv svaret her" ved ét felt ad gangen med eksemplet under (`herHtml` i
  `js/sim_regn.js`, `visHer` i `js/tavle.js`). Den går til næste linje, når
  linjen er skrevet færdig. På fane 3 står den ved pH, fordi mellemregningerne er
  frivillige, og ved den første linje efter et hint. Eksemplerne (`FX`) er tal,
  ingen opgave har som svar.
* Det tomme felt på kortet i Trin for trin har samme gule kant.

Selvtest ALT OK (238 påstande).

**Godkendt af Niels 19. dec. 2026.**
