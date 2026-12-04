# sc4.3 Forbrænding

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun
filer inde fra sig selv (og papirkortet i `../faelles/`) og virker også, når
den åbnes direkte fra harddisken. Der er ingen Kemichael. Al tekst står på
papirkortet øverst midt i scenen, og den gule hintknap sidder på kortet.

Den hører til Kemibogens afsnit 4.3 (Alkaners reaktioner) og er bygget fra
bunden: afsnittet linkede kun til den almindelige afstemning (`sc1.4`), og
intet viste forskellen på fuldstændig og ufuldstændig forbrænding. Mappen
hedder 4.3 efter afsnittet. Den er ikke i menuen.

## Bestillingen (12. november 2026)

Brugeren: "Lav følgende nye superanimation: Afsnit 4.3 Alkaners reaktioner
... Idé: En brænder med luftregulering, som giver en gul, sodende flamme eller
en blå flamme. Luppen viser carbonmonoxid og sod, når der er for lidt
dioxygen. Bagefter afstemmer eleven forbrændingen i rækkefølgen C, H, O."

1. **Pointen:** Er der dioxygen nok, bliver alt carbon i et carbonhydrid til
   carbondioxid og alt hydrogen til vand (blå flamme); er der for lidt,
   bliver noget af carbonet til carbonmonoxid og sod (gul, sodende flamme).
   Forbrændingen afstemmes i rækkefølgen C, H og O.
2. **Hvad den afløser:** intet. Bygget fra bunden. Tegnestilen er bogens:
   figuren `forbraending-flammer` (to flammer og en lup med kuglemodeller) og
   `propan-afstem-trin-1` til `4` (skemaet, kuglerne under og regnskabet med
   før og efter).
3. **Naboerne:** `sc1.4_afstemning` ejer afstemning i det hele taget (alle
   slags reaktioner, kugler der reagerer, fri rækkefølge); her er der kun
   forbrændinger, og rækkefølgen C, H, O er låst. `v2/superlab/sc4.8_substitution`
   (Substitution i benzin, C4 knap 7) ejer substitutionen, så den er ikke med.
   `sc5.10_lightergas` ejer butan som mængde, og `sc5.9_staaluld` forbrænding
   af jern.
4. **Loftet:** to faner, ti opgaver (5 + 5). Fane 1: én brænder med methan,
   én luftregulering med fem trin, én ske på et stativ og én lup. Fane 2: ét
   reaktionsskema med fire led, kuglemodeller (højst 8 af hvert stof) og ét
   regnskab.
5. **Layoutet:** scene plus panel. Øverst i scenen et lavt kort som i sc4.6.
   Fane 1: brænderen, skeen og luftreguleringen til venstre, luppen til
   højre. Fane 2: en lys tavle med skemaet og regnskabet til højre.

### Brugerens første dom (13. november 2026)

* "Spørgsmål 2 er lidt akavet.. man trykket OK .. og så står der bare godt..
  og så skal man trykke næste spørgsmål... her skal lige springes et trin
  over" (også opgave 4): et forsøg på fane 1 fører nu direkte til
  spørgsmålet (`direkte: true` i `js/data.js`), også når skeen kommer sort
  tilbage i opgave 1.
* "senere kommer der er spørgsmål der nærmest svarer på sig selv" (opgave 5
  nævnte carbonmonoxid i spørgsmålet): opgave 5 spørger nu, hvilket stof fra
  den gule flamme der er en giftig gas, og hverken spørgsmålet eller navnet i
  listen siger carbonmonoxid. Samme rettelse i opgave 1 (spørgsmålet siger
  ikke sod) og opgave 2 (indledningen sagde, at luften blandes med gassen).
  Det rigtige svar står ikke længere altid først.
* "reaktionsskemaerne.. må gerne fejres ordentligt når man er helt færdig":
  konfetti fra tavlen, når et skema er afstemt, og når alle er afstemt, fører
  kortets knap Se din medalje → til en medalje (guld, sølv eller bronze efter
  stjernerne) med alle skemaerne og konfettiregn, som i sb3.3.
* "en mulighed for at afstemme reaktionsskemaerne almindeligt (uden tegninger
  og uden trin)... men bare direkte indsættelse.. vælge øvet eller uøvet":
  niveauet vælges i panelet. Øvet har seks skemaer med et felt foran hvert
  stof.
* "ved den nuværende uøvet.. så skal teksten her være større, og det skal
  være tydeligt, at vi først kun er i gang med at kigge på C-atomer": kortets
  tekst er større på fane 2, en stor linje øverst på tavlen siger "Trin 1 af
  3: Kig kun på carbonatomerne, C", og i kuglerne og regnskabet er de andre
  atomer tonet ned.

Stop-listen er overholdt: der hældes ikke, og der er intet affaldsglas, intet
uheld og intet forløb trin for trin. Trinnene på fane 2 er afstemningens
fremgangsmåde, ikke et forsøg.

## Fanerne

**1 Brænderen** (`#braender`). En bunsenbrænder med methan, CH₄. Et klik
tænder den. Knappen på luftreguleringen trækkes mellem lukket og åben (fem
trin, også med piletasterne); hullet i luftkraven bliver større, og to blå
pile viser luften, der suges ind. En kold ske sidder på en arm på et stativ;
et klik skubber den ind i flammen et øjeblik (tørret af først), og den
kommer selv tilbage, sort, hvis flammen soder. Luppen over flammens spids
viser, hvad der kommer op. Fem opgaver:

1. Den gule flamme: tænd, hold skeen ind i flammen; hvad består det sorte lag
   af? (carbon fra methan)
2. Den blå flamme: stil luftreguleringen, så flammen ikke soder, og indsend;
   hvorfor soder flammen ikke, når luftreguleringen er åben? (dioxygen nok
   til alt carbon)
3. Luppen over den blå flamme: vælg alle stoffer, der passer (CO₂ og H₂O)
4. Luppen over den gule flamme: stil luften, så flammen soder mest, og
   indsend; hvilke stoffer var der ikke over den blå flamme? (CO og C)
5. Den giftige gas: hvilket stof fra den gule flamme er en giftig gas? (CO)

Når forsøget er gjort, kommer spørgsmålet med det samme (intet kort, der kun
siger Godt).

Luppen er skjult i opgave 1 og 2 (som sb8.6: ingen levende model, før den
spørges om); knappen Vis luppen viser den alligevel. Panelet samler, hvad
eleven har fundet ud af om de to flammer, som bogens figur med to flammer.

**2 Afstem forbrændingen** (`#afstem`). To niveauer, som vælges i panelet og
huskes i browseren: **Uøvet** (trin for trin med kugler) og **Øvet** (hele
skemaet på én gang). Hvert niveau har sin egen liste, og det løste huskes for
hvert skema for sig.

*Uøvet* har fem forbrændinger: methan (brænderen
på fane 1), propan (bogens eksempel), pentan, ethan (3½ O₂, som i bogen) og
methan med for lidt dioxygen (CH₄ + 1½ O₂ → CO + 2 H₂O, ganget med 2). Hvert
skema afstemmes i tre trin, carbon, hydrogen og oxygen, og et fjerde, når O₂
får et halvt tal (spørgsmålet "Hvad gør du, så alle tal bliver hele tal?").
Kun feltet foran det stof, trinnet handler om, er gult og kan stilles (pilene
over og under feltet, piletasterne og på oxygentrinnet knappen ½). Indsend
svar sender tallet. Et klik på et andet led siger rækkefølgen. Øverst på
tavlen siger en stor linje trinnet og atomet ("Trin 1 af 3: Kig kun på
carbonatomerne, C"; grøn, når trinnet er løst), og i kuglerne og regnskabet
er de andre atomer tonet ned (`fokusAtom`, `fokus` i `T.molekyle`).

Kuglemodellerne under formlerne følger tallet med det samme (et halvt O₂ er
ét O-atom med en stiplet ring, hvor det andet skulle sidde). Regnskabet til
højre følger de indsendte tal, og ved det tal, trinnet spørger om, står der
et spørgsmålstegn, til tallet er sendt. Så løser regnskabet ikke opgaven af
sig selv, men et forkert tal står bagefter med rødt og ✗, og forklaringen
siger, hvad der ikke passer. De typiske fejl har deres egen forklaring: 8
H₂O til 8 hydrogenatomer (hvert H₂O har 2), 10 O₂ til 10 oxygenatomer, og O₂
afstemt uden oxygenatomerne i H₂O.

*Øvet* har seks skemaer uden kugler, trin og regnskab: propan, butan, heptan,
octan, ethan og propan med for lidt dioxygen (2 C₃H₈ + 7 O₂ → 6 CO + 8 H₂O).
Eleven skriver tallene i felterne foran stofferne (Tab og Enter virker) og
trykker Indsend svar. Et tomt felt tæller som 1. Fejlen siger det første
grundstof, der ikke passer, i rækkefølgen C, H, O ("Oxygen passer ikke: 14
oxygenatomer før pilen og 13 efter"), at tallene kan forkortes, eller at der
skal stå hele tal. Hintene følger rækkefølgen C, H, O.

**Fejringen.** Konfetti fra skemaet, når et helt skema er afstemt uden Vis
svaret. Når alle skemaer på niveauet er afstemt, fører kortets knap til en
medalje (guld med alle stjerner, sølv med mindst to tredjedele, ellers
bronze), alle de afstemte skemaer og konfettiregn. Gå efter guld åbner det
første skema uden stjerne; Luk og Esc lukker.

## Modellen

* **Luftreguleringen** (`D.LUFT` i `js/data.js`): fem trin. `gul` er, hvor
  meget af flammen der er gul (1, 0,78, 0,4, 0, 0), `sod` hvor hurtigt skeen
  bliver sort. Den blå flamme soder ikke fra trin 3 (næsten åben).
* **Luppen** (`js/lup.js`): 13 faste pladser, otte med vand og fem til det,
  carbonatomerne bliver til (`kul`): lukket CO₂, CO, sod, CO, sod; lidt åben
  CO₂, CO, sod, CO₂, sod; halvt åben CO₂, CO, sod, CO₂, CO₂; næsten og helt
  åben fire CO₂. Pladserne skifter så lidt som muligt, og et skift toner over
  på 0,6 s. Molekylerne stiger langsomt op (ca. 20 s gennem luppen). Intet er
  tilfældigt, så luppen altid passer med luftreguleringen.
* **Skemaerne** regnes af formlen (`D.facit`): tallet foran CO₂ (eller CO) er
  antallet af C, foran H₂O antallet af H divideret med 2, og foran O₂
  oxygenatomerne efter pilen divideret med 2. Teksterne, hintene og
  forklaringerne bygges af de samme tal (`lavMaal`, `D.aFejl`).
* **Kuglerne** er bogens: C mørkegrå, O rød, H hvid og 0,62 gange så stor,
  med bogstavet på (`T.atom` og `T.FORM` i `js/tegning.js`). Sod er en klump
  af syv C-kugler som i bogens figur.

## Forenklingerne

* Luppen viser kun det, der kommer op fra flammen (ikke dinitrogen og
  overskud af dioxygen fra luften), som bogens figur.
* Antallet af molekyler i luppen er ikke støkiometrisk: en klump sod tæller
  som én af de fem pladser til carbon, og vandet er altid otte. Det, der
  passer, er hvilke stoffer der er, og at der er mere CO og sod, jo mindre
  luft der kommer ind.
* Gassen er methan (naturgas). Mange skoler har propan eller butan på flaske;
  flammen opfører sig ens.
* Skeen bliver sort i den gule flamme og ren i den blå. Dug fra vandet på en
  kold ske er ikke tegnet.

## Filerne

* `index.html`, `css/stil.css` (fra sc4.6; nyt nederst: fire svar på en
  række, panelet med de to flammer og rækkefølgen).
* `js/data.js`: luftreguleringen, de ti opgaver og alle tekster.
* `js/braender.js`: brænderen, flammen, luftkraven, luftreguleringens knap og
  skeen med stativet. `js/lup.js`: luppen over flammen.
* `js/tegning.js`: kuglemodellerne (også et halvt O₂) og det fælles fra sc4.6
  (bordet, luppens ramme, tavlen, ringe, skilte og knapper på lærredet).
* `js/sim_braender.js`: fane 1. `js/sim_afstem.js`: fane 2 med begge
  niveauer, den store linje, Øvet-felterne (HTML i `#a-oevet`) og medaljen.
* `js/fane.js`: kortet, låsen og hintene fra sc4.6, rettet til delene i en
  liste (`o.dele`), "vælg alle, der passer" (`flere: true`), Indsend svar i et
  forsøg pr. del (`indsend: true`), kortet bliver på opgaven også efter et
  forsøg, men går direkte til spørgsmålet med `direkte: true`, stjerne kun
  uden fejl, en anden liste i samme fane (`skiftOpgaver`), knappen til
  medaljen (`visSejr`) og konfettien (`NK.konfetti`, `NK.konfettiRegn`).
* `js/kerne.js`, `js/sprites.js`, `js/rundvisning.js`, `js/app.js` fra sc4.6
  (app.js giver fanen piletasterne og Enter via `tast`).
* `sprites/`: `braender.svg` (efter sc5.9's `bunsen.svg`, uden luftkrave,
  fordi hullet åbner og lukker) og `ske.svg`. `_sprites.html` viser dem alene.
* `_selvtest.html`: kemien (alle skemaer afstemt, også efter hele tal),
  luppen ved hvert trin af luftreguleringen, teksterne (længder, æ, ø og å,
  dioxygen, ingen tankestreger), begge faner med musen (forkerte svar, vælg
  alle, låsen, stjernen, Vis svaret, piletaster og Enter) og fire
  skærmstørrelser (kortets højde i alle dele med hvert hint og hvert forkert
  svar; brænderen, luppen, skemaet og regnskabet), og fra 13. nov. springet
  til spørgsmålet, spørgsmål, der ikke svarer på sig selv, den store linje og
  de nedtonede atomer, Øvet (fejl, forkortelige tal, kommatal, tomme felter,
  Enter, Vis svaret, skift mellem niveauerne) og medaljen. ALT OK (219) 13.
  nov. 2026.

## Papirkortet

Kortet er det lyse papirkort fra start og lavt som i sc4.6: opgaveteksten med
Giv et hint og Indsend svar ved siden af, svarene på samme række, og et hint
eller en forklaring på en række for sig. Efter et rigtigt svar eller et
klaret trin på fane 2 bliver kortet på opgaven: forklaringen står under, og
Næste står, hvor Indsend svar stod. Et forsøg på fane 1 går direkte til
spørgsmålet. På fane 2 er kortets tekst større (1,14 rem). Luftreguleringen, skeen og pilene løser aldrig
en opgave af sig selv; Indsend svar viser, hvad der sendes ("luften helt
åben", "3½ O₂"). Start forfra står i panelet, aldrig på kortet.

## I menuen

I menuen fra 13. nov. 2026 som C4 knap 3 (koden `c4.forbraending`, linjen til `til_panelet.js` i `index.html`); Tegnebræt er flyttet sidst som knap 10. Det, der står herunder, var planen.

Ikke i menuen. Når brugeren siger til: C4 i `kemi-c-filer/samling_c4.html`
(pladsen som knap 3 svarer til afsnit 4.3, hvor Tegnebræt står nu; det afgør
brugeren), `FEEDBACK_EMNER`, linjen til `til_panelet.js` øverst i `<head>` i
`index.html` og kolonnen "I menuen" i superanimationernes README. Kemibogens
afsnit 4.3 kan få en Prøv selv-linje hertil, men kun hvis brugeren beder om
det.

## Opgavelisten låser titlerne op (21. nov. 2026)

Listen viser kun titlen på de løste opgaver og den, eleven er ved; de kommende står som et nummer med en grå streg og kan ikke klikkes, til de er nået (`aabenOpgave` i `js/fane.js`).

## Figurrunde 4. dec. 2026

Bunsenbrænderen er en ChatGPT-figur (`bil/braender.webp`), den samme som i
`sc5.8` og `sc5.9`. Prompter og originaler ligger i den fælles mappe
`~/NK_Undervisning/animationsforslag/braender-figurer/` (`prompts/`,
`billeder/`, `vaerktoej/proces.py`). SVG'en `sprites/braender.svg` er reserve,
til billedet er hentet.

* Tallene står i `BIL.braender` i `js/sprites.js` (spritets egne pixel):
  mundingen (168; 9,4), luftkravens midte y 517,3 (89,7 høj, 90,8 bred),
  slangestudsens spids (5,5; 612,7), bunden y 754,6. Spritet tegnes, så
  mundingen og bunden står, hvor SVG'ens gjorde (`Tg.braenderGeo`), og
  luftkraven (`g.krave`) regnes nu fra billedet, så knappen, stangen og
  luftpilene sidder ved kraven.
* Hullet i kraven (`Tg.lufthul`, bredere jo mere luft), flammen, soden,
  gasslangen og skyggen tegnes stadig af koden.
* Stativet er tre ChatGPT-billeder fra samme original (`stativ.png`), så
  stangen kan strækkes til opstillingens højde: `stativ_fod` (fodpladen med
  stangens midte i x 175,2), `stativ_stang` (stangen uden muffen, 14,4 px
  tyk, strækkes fra toppen ned til foden) og `stativ_muffe` (midte y 21,4,
  skruen til højre). Stangen er 3,8 k tyk, og foden og muffen følger samme
  skala. Armen fra skaftet ind i muffen tegnes stadig af koden, nu i højde
  med skaftets ende.
* Skeen (`bil/ske.webp`): skålens midte (79,8; 18,5), skaftets ende
  (473,5; 22,4). Skaftet er lige så langt som SVG'ens (`g.skaftL`), så
  armen og stativet står, hvor de stod. Soden lægges på skålen med
  `source-atop` i et lag for sig, så kun skeen bliver sort (tykkest under
  skålen og tyndere mod skaftet). `sprites/ske.svg` og den tegnede stang er
  reserve, til billederne er hentet.
