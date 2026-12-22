# Fældningsreaktioner

Superanimation om at opskrive fældningsreaktioner. Åbn `index.html`. Mappen
henter kun filer inde fra sig selv og virker også, når den åbnes direkte fra
harddisken.

Den afløser den gamle c2.4, som nu ligger i
`animationer/kemi-c-filer/arkiv/c2.4_afstem_faeldning_oldversion.html`. Knappen i
`samling_c2.html` peger direkte på denne `index.html` (23. sept. 2026). Mappen hed
`sc2.4_faeldningsreaktioner` til 10. dec. 2026; den gamle adresse og koden `c2.4`
sendes stadig videre (se "I menuen").

## Bruges også af Forsøg: Fældning (22. dec. 2026)

`../faeldning/` henter `js/kerne.js`, `data.js`, `formel.js`, `tabel.js`, `foto.js` og `css/stil.css` herfra. Kør begge
selvtester, når en af dem rettes. Fanen Ukendt salt lå her nogle timer 22. dec. og bor nu i Forsøg: Fældning. Bundfaldet i
bægerglassene er et foto, som koden farver (`js/foto.js`, `foto/bundfald_*.webp`).

## Fotoudstyret (19. dec. 2026)

Niels bad om fotos i de otte animationer, hvor glasset stadig var tynde streger. De tre bægerglas og bordet er fotos i `foto/`. Glasset til venstre er spejlvendt, så begge tude vender ind mod det store glas. Ionerne tegnes foran glassets genskin, så formlerne kan læses, lavet
uden den gamle figur som forlæg, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
formler, tal og etiketternes tekst tegnes af koden. Opgaver, tekster og forløb er uændrede. SVG'erne i `sprites/` bruges ikke længere. Det, der
står om `bil/` i de andre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/` (`ret_faeldning.py`). Selvtesten: ALT OK.

## Bestillingen

1. **Pointen:** når to saltopløsninger blandes, finder ionerne nye partnere.
   Fældningstabellen afgør, om et af de nye par er tungtopløseligt, og
   reaktionsskemaet viser kun det par.
2. **Afløser** den gamle c2.4. Med fra den gamle: de fire trin (ionerne, de nye
   par, tilstandsformen, afstemningen), og at de forkerte svarmuligheder er
   typiske fejl (Ba⁺, Cl₂⁻, K₂⁺). Nyt: fældningstabellen, blandinger uden
   bundfald, tre faner og bægerglas med ionerne.
3. **Naboerne:** `saltbygger` ejer at bygge formlen ud fra ladningerne,
   `kemikalielageret` navngivningen, `c2.5` og `c2.7` forsøgene. Her er formlen ét trin,
   ikke emnet, og der er ingen dråbeflasker, uheld eller forløb i laboratoriet.
4. **Loftet:** 3 faner. En tabel med 12 positive og 8 negative ioner,
   40 opløsninger. På scenen 3 bægerglas med højst 20 ioner.
5. **Layoutet:** scene plus panel. Scenen er tekstboksen med opgaven
   øverst, arbejdsbordet med reaktionsskemaet lige under og bægerglassene
   nederst (fra 4. nov. 2026; før stod glassene øverst og spørgsmålet
   nederst). Panelet har trinene, knappen Ny opgave og fældningstabellen.

## Tre faner med samme opgave

Brugeren ønskede, at det skal være tydeligt, at det er den samme opgave.
Tekstboksen begynder med blandingen ("Sølvnitrat og natriumphosphat blandes.")
på alle tre faner, og panelet viser fire trin. Til 10. dec. 2026 hed fanerne
Let, Middel og Svær, og alle tre endte med ionskemaet. Brugeren 10. dec.: "Jeg
synes den svære ikke skal bruge ionskemaer.. den skal lægge op til fulde
reaktionsskemaer", og fanerne skulle hedde noget i retning af "introduktion,
ionskemaet, fulde skema". Den sidste hedder Reaktionsskemaet, bogens ord i
trin 4. Hver fane har stadig en lille måler (1, 2 og 3 streger) og en linje om,
hvad eleven selv gør. Direkte links: `#introduktion`, `#ionskemaet`,
`#reaktionsskemaet` (de gamle `#let`, `#middel`, `#svaer` virker stadig). I
koden hedder fanerne `tabel`, `vaelg` og `skriv`.

| Fane | Eleven | Ender med |
|------|--------|-----------|
| Introduktion · slå op i tabellen | finder de to nye par i opslaget og siger, hvad der falder ud; ionerne er givet, formlen og ionskemaet vises på hvert sit kort (trin 3 og 4) | ionskemaet (vist) |
| Ionskemaet · vælg svarene | går fire trin igennem med svarmuligheder og Indsend svar; forkerte svar er typiske fejl med forklaring | ionskemaet, fx 3 Ag⁺(aq) + PO₄³⁻(aq) → Ag₃PO₄(s) |
| Reaktionsskemaet · skriv selv | går bogens fire trin igennem og skriver selv ionerne, begge nye salte og hele skemaet; skrivefeltet sætter tallene og bogstaverne rigtigt, og fejlen bliver genkendt | hele reaktionsskemaet, fx Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq) |

Introduktion har blandinger med ét bundfald (55 %), intet bundfald (30 %) og to
bundfald (15 %); trin 1 står som "givet" og trin 3 og 4 som "vises" i
trinlisten (`givet` i `js/niveauer.js`).

**Introduktion går også gennem trin 3 og 4** (17. dec. 2026). Brugeren: spillet
"blev ved med at sidde fast i 2 - bundfaldet". Det frøs ikke, men efter trin 2
kom knappen Ny opgave, og den nye opgave stod igen på trin 2, så trin 3 og 4
aldrig kom på kortet. Nu giver trin 2 Næste trin, og trin 3 og 4 vises på hvert
sit kort med Næste trin (`vises` i `js/niveauer.js`, motoren i `frem` i
`js/opgave.js`). Trin 3 siger bundfaldets formel med ladningsregnskabet, og
glasset får navnet; trin 4 sætter ionskemaet på tavlen og nævner
tilskuerionerne. Kortets tekst er stille grå, ikke grøn, for det er ingen
bedømmelse, og trinet lyser i trinlisten, mens kortet står på det. Uden bundfald
slutter opgaven stadig efter trin 2 ("intet bundfald", "ingen reaktion").

Ionskemaet og Reaktionsskemaet har
altid ét bundfald, og de svære forhold (3 : 1, 3 : 2) kommer først, når eleven
har løst to lette. Hintknappen i tekstboksen er `Giv et hint` → `Vis svaret`.
Et vist svar tæller ikke med i "løst".

**Ionskemaet** har trinene Ionerne, Bundfaldet, Formlen og Ionskemaet:

1. **Ionerne.** Eleven vælger alle fire ioner blandt otte og trykker Indsend
   svar. Er et forkert valg med, godkendes intet: de forkerte bliver røde med
   forklaring, og de rigtige bliver stående som valgt. Når begge ioner fra ét
   salt er godkendt, dukker de op i det salts glas.
2. **Bundfaldet.** Eleven slår op i fældningstabellen og klikker på det
   tungtopløselige par (se Opslaget nedenfor). Så hældes glassene sammen,
   bundfaldet klumper sammen og synker. Fra nu af står kun ionskemaet på
   tavlen, større og alene (`kunSkema`); de to salte og deres ioner forsvinder.
   Brugeren 10. dec.: Det var "lidt underligt" med to rækker.
3. **Formlen.** Bundfaldets formel, med ladningsregnskab i forklaringen.
4. **Ionskemaet.** Tal foran med + og − vandret om tallet og (aq)/(s) som knap.

**Reaktionsskemaet** følger bogens fire trin:

1. **Ionerne.** Eleven skriver de fire ioner. Når et salts ioner er rigtige,
   dukker de op i glasset.
2. **Bundfaldet.** Eleven klikker på begge nye par i fældningstabellen
   (brugeren: "her skal man klikke 2 gange"). Hvert fundet par kommer ind efter
   pilen med L eller T, og så hældes glassene sammen.
3. **Formlerne.** Eleven skriver formlen for begge nye salte. Står det andet
   pars formel i feltet, siger beskeden det.
4. **Reaktionsskemaet.** Fire talfelter og fire valg af tilstandssymbol; et
   tomt talfelt betyder 1. `F.vurderReaktionsskema` tæller hver ion på begge
   sider ("Til venstre for pilen er der 1 I⁻, men til højre er der 2."),
   kræver de mindste hele tal og genkender fejl i tilstandssymbolerne (bundfaldet
   er et fast stof, det andet salt er letopløseligt, saltene er opløst før
   blandingen).

## Tekstboksen og opslaget (4. nov. 2026)

Brugeren: det var "lidt svært at gætte sig til at man skal klikke på
fældningstabellen". Opgaveteksten skulle stå inde i hovedanimationen og være
tydeligere, tekstboksen skulle bede eleven slå op i tabellen, og knappen skulle
give tabellen i næsten fuld skærm sammen med reaktionsskemaet. Når de rigtige
er klikket, er man tilbage ved den almindelige skærm.

**Tekstboksen** er papirkortet fra `../faelles/papirkort.css` (lyst kort,
Lexend), øverst midt i scenen som i de andre superanimationer. Al tekst står
dér: "Trin 2 af 4" som indlejret overskrift, blandingen, spørgsmålet,
svarmulighederne, beskeden (hint, forkert svar) og knapperne. Der er ingen
tekstlinje på arbejdsbordet længere; under tavlen står kun ladningsknapperne
på Reaktionsskemaet. Svarknapperne vælger kun, og **Indsend svar** sender ind (grå, til
noget er valgt). Enter i et felt på tavlen er det samme som Indsend svar.
Efter et rigtigt svar bliver kortet på spørgsmålet: svaret bliver grønt,
forklaringen står under, og **Næste trin →** står, hvor Indsend svar stod
(til sidst **Ny opgave →**). Felterne på tavlen er låst imens. Ny opgave i
panelet giver en anden blanding.

**Opslaget.** I trinet med tabellen siger tekstboksen "Slå op i
fældningstabellen", og hovedknappen hedder det samme. Knappen, eller et klik
på tabellen i panelet, åbner opslaget: tekstboksen med det, eleven skal finde,
reaktionsskemaet med ionerne og fældningstabellen i næsten fuld skærm. På
Introduktion og Reaktionsskemaet finder eleven de to nye par; hvert fundet par
kommer ind efter pilen med L eller T. På Ionskemaet klikker eleven på det
tungtopløselige par. Hint og
Vis svaret virker også i opslaget og markerer række og søjle i tabellen. Når
det rigtige er fundet, står opslaget 1,7 sekund med beskeden i grønt og
lukker så af sig selv; tabellen flytter tilbage i panelet. Bægerglassene står
stille, mens opslaget er åbent, så eleven ser dem blive hældt sammen
bagefter. Luk tabellen, Esc og et klik ved siden af lukker opslaget uden at
miste det fundne. Tabellen er ét element, der flyttes ind og ud
(`Opslag` i `js/opgave.js`).

### Skrivefeltet på Reaktionsskemaet

Eleven skal kunne skrive kemiske symboler uden at lede efter hævet og sænket
skrift. `NK.Formel.formater` i `js/formel.js` retter, mens der tastes, og hvert
tegn bliver til præcis ét tegn, så markøren bliver stående:

* Tal efter et symbol eller en parentes bliver sænket: `Ca3(PO4)2` → Ca₃(PO₄)₂.
* Store og små bogstaver rettes, når det skrevne passer på kendte ioner:
  `no3-` → NO₃⁻, `ag3po4` → Ag₃PO₄, som i kemiautocorrect.
* Parenteser sættes ind som i kemiautocorrect, når en sammensat ion med et tal
  efter står sammen med en anden ion: `ca3po42` → Ca₃(PO₄)₂, `feoh3` → Fe(OH)₃,
  `nh42so4` → (NH₄)₂SO₄. En ion alene får ingen parentes, for i `so42-` er
  2-tallet ladningen. Kommer der en parentes til, flyttes markøren med.
* `+` og `-` til sidst bliver til ladning. Tallet lige før fortegnet er ladningen
  (`Fe3+` → Fe³⁺, `PO43-` → PO₄³⁻), medmindre formlen med tallet er en kendt ion
  (`NO3-` → NO₃⁻, `NH4+` → NH₄⁺). Opslaget er ligeglad med store og små
  bogstaver. Skriver eleven `PO4-`, bliver det PO₄⁻ med
  forkert ladning, ikke PO⁴⁻.
* Ladningsknapperne sætter ladningen på det felt, man står i, og tager et
  sænket tal med, hvis det var ment som ladning (Fe₃ + 3+ → Fe³⁺).
* Et tal skrevet foran formlen i skemaet flyttes over i talfeltet.

`vurderIon`, `vurderSalt` og `vurderReaktionsskema` finder den typiske fejl og
svarer på den: det lille tal regnet med til ionen (Na₃⁺, Cl³⁻ ud fra FeCl₃), manglende
ladning eller forkert fortegn, en sammensat ion delt (P³⁻), manglende parentes
(Ca₃PO₄₂), tallene byttet om, ikke mindste forhold, positiv ion sidst,
ladninger skrevet i saltets formel, store og små bogstaver, det andet pars
formel i det forkerte felt og et skema, der ikke går op. `vurderSkema` (ionskemaet
med tilskuerioner) bruges ikke længere af fanerne, men står i selvtesten. Beskeden om store og
små bogstaver kommer kun, når det skrevne ikke passer på kendte ioner.

## Fældningstabellen

L = letopløseligt, T = tungtopløseligt, ÷ = findes ikke. Grænsen er 1 g pr.
100 mL vand ved 20 °C, som i `salt_i_vand`. Tallene er fra CRC Handbook of Chemistry
and Physics (opløselighed i vand). De salte, der ligger tæt på grænsen:

| Salt | g pr. 100 mL | I tabellen |
|------|--------------|------------|
| Ca(OH)₂ | 0,17 | T |
| CaSO₄ | 0,2 | T |
| Ag₂SO₄ | 0,8 | T (som i c2.5) |
| PbBr₂ | 0,97 | T |
| PbCl₂ | 0,99 | T |
| Ba(OH)₂ | 3,9 | L |

÷ står ved NH₄⁺ + OH⁻, Ag⁺ + OH⁻, Al³⁺ og Fe³⁺ + CO₃²⁻ og Fe³⁺ og Cu²⁺ + I⁻.
Dér sker der noget andet end en fældning, og holder man musen over feltet,
står det i tabellens infolinje. Par med ÷ kommer aldrig i en opgave.

## Forenklinger

* T betyder, at der dannes bundfald. Koncentrationen er ikke med.
* Bundfaldet af Cu²⁺ og CO₃²⁻ kaldes CuCO₃. I virkeligheden er det et basisk
  kobbercarbonat.
* Ionerne er tegnet store og ikke i skala. Mængderne i glassene følger det fulde
  saltskema (3 AgNO₃ til 1 Na₃PO₄), så der er præcis nok til hele formelenheder
  af bundfaldet, og tilskuerionerne bliver tilbage.
* Bundfaldets farve (hvidt, gult, rødbrunt, lyseblåt) og opløsningernes farve
  (Cu²⁺ blå, Fe³⁺ gulbrun, Fe²⁺ lysegrøn) er med. Falder den farvede ion ud,
  mister opløsningen farven.

Påskeæg: klik på blandingen, og der røres rundt. Bundfaldet hvirvles op og
synker igen; det går ikke i opløsning af at blive rørt.

## Filer

```
index.html        toplinje, scene, panel, teori og rundvisning
css/stil.css      alt udseende. NB: decimaltal med PUNKTUM i CSS
js/kerne.js       NK-navnerum, hævet og sænket skrift, canvas
js/data.js        ionerne, fældningstabellen, opløsningerne, opgaverne,
                  formler og de forkerte svarmuligheder
js/formel.js      skrivefeltet: formatering, læsning og genkendelse af fejl
js/tabel.js       fældningstabellen i panelet
js/baeger.js      de tre bægerglas med ionerne og bundfaldet
js/opgave.js      motoren: trin, tekstboksen, Indsend svar, Næste trin,
                  tavlen, opslaget og fælles hændelser
js/niveauer.js    de tre sværhedsgrader og deres trin
js/rundvisning.js rundvisningen bag ?
js/app.js         faneskift, tastatur, tegneløkke
bil/              bægerglasset (sc6.3's ChatGPT-glas, se Figurrunde 4. dec.)
sprites/          stregerne på glasset og reserveglasset
_selvtest.html    udviklerværktøj, indgår ikke i animationen
```

## At rette i den

**Tabellen** er strengene i `TABEL` i `js/data.js`, én pr. positiv ion, med
søjlerne i rækkefølgen NO₃⁻ Cl⁻ Br⁻ I⁻ OH⁻ SO₄²⁻ CO₃²⁻ PO₄³⁻. Et nyt ÷ skal have
en tekst i `FINDES_IKKE`. **Opløsningerne**, opgaverne laves af, står i
`D.OPLOESNINGER`; opgaverne er alle par af dem, hvor ionerne kan bytte partner.
En ny ion kræver en linje i `D.IONER`, en plads i `KAT_ORDEN` eller `AN_ORDEN`
og et bogstav i hver række af `TABEL`.

**De forkerte svar** laves af `D.ionAtrapper` (Ionskemaet, trin 1) og
`D.formelVarianter` (Ionskemaet, trin 3). Rækkefølgen i dem er vigtig: den første
fejl, der passer på opgaven, kommer med. `D.formelKatalog` bruger de samme
forklaringer til at genkende elevens egne formler på Reaktionsskemaet.

**Et trin** er et objekt i `js/niveauer.js` med `spm`, `hint`, `vis` og det, der
skal til for at svare: `muligheder` og `bedoem` (svarknapper og Indsend svar,
`flere` når der vælges flere), `tabelKlik` og `opslagSpm` (opslaget) eller
`tjek` (felterne på tavlen). `vaerktoej` er HTML under tavlen. Motoren i
`js/opgave.js` står for resten; hovedkommentaren dér har hele listen.

## Selvtesten

`_selvtest.html` skal åbnes gennem en lokal server. Den tjekker tabellen, at
alle 533 par har rigtigt udfald og et afstemt fuldt skema, at svarmulighederne
har præcis ét rigtigt svar med forklaring, at skrivefeltet formaterer alle 20
ioner rigtigt, at de typiske fejl bliver genkendt, at det rigtige svar
godkendes i alle opgaver (også begge formler og hele reaktionsskemaet), at
alle tre faner kan gennemføres (med Indsend svar og Næste trin), at Ionskemaet
kun viser ionskemaet, når bundfaldet er fundet, at fejlene i reaktionsskemaet
får den rigtige besked, at bundfaldet lander i glasset, at tekstboksen står
øverst og er højst 215 px høj (kortet blev større og glassene mindre 4. nov.), at opslaget åbner, svarer og lukker,
at der ingen præsentation og ingen Kemichael er, at handlingen står halvfed på
egen linje i alle trin, at et rigtigt svar giver ✓ Rigtigt, at sproget
overholder reglerne (bogens ord, ingen "svømmer" eller "bytter partner"), og at
alt kan ses ved 1229 x 552: skalering, tabellen, ingen overlap, glas på mindst
80 px og det længste reaktionsskema på én linje. Kør den med `node .claude/spoergsmaal-og-start/selvtest.mjs faeldningsreaktioner`
fra `NK_hjemmeside`.

## Let gennemgang 10. dec. 2026

Efter REGELSAET.md (let gennemgang, ingen ombygning; motoren, fanerne og
påskeægget er uændrede):

* **Præsentationen er taget ud** (R25): Start præsentation, Kemichael,
  `js/laerer.js`, `js/sprites.js`, `D.INTRO` og genvejen K. Den første opgave
  forklarer sig selv.
* **Handlingen står halvfed på egen linje og større** (R6). Kortet har først
  blandingen og evt. en kort indledning, så spørgsmålet i `.sk-spm.sk-linje`
  (`kortTekst` i `js/opgave.js`), også i opslaget. `body.stort` giver det store
  spørgsmål og det grønne **✓ Rigtigt** (R10, `rigtigtTekst`).
* **Bogens ord** (R7, afsnit 2.4): trinene i teorien og på kortene følger bogens
  fire trin ("Sæt ionerne sammen i nye par, og slå parrene op i
  fældningstabellen.", "Skriv formlen for bundfaldet. Tag så mange af hver ion,
  at ladningerne går lige op."). "Tilstandsform" om (aq) og (s) hedder
  tilstandssymbol, og "ionerne svømmer" er blevet til "Ionerne bevæger sig frit
  rundt mellem vandmolekylerne."
* **Tre skærmstørrelser** (R3): `../faelles/skala.js` med `data-h="690"`, så
  tabellen ikke skæres af ved 1229 x 552. Koordinater fra musen og rundvisningen
  deles med `NK_SKALA`, og lærredet tegnes skarpt. + og − står vandret om tallet,
  så glassene på Middel trin 4 ikke bliver klemt, og bundfaldsfeltet på Svær er
  bredt nok til Ca₃(PO₄)₂.

Samme aften fik fanerne nye navne og Svær nyt indhold (se "Tre faner med samme
opgave"). Brugeren havde også et "overaggresivt autofill", der skrev Na⁺ i
feltet til I⁻. Det var hans egen Espanso-regel (`na+` → Na⁺), ikke
animationen.

Afvigelser fra bogen, som ikke er rettet: Bogens tabel har L/T for PbCl₂,
PbBr₂ og Ag₂SO₄, her T. Bogens grænse er 2 g pr. 100 mL, animationens 1 g.

## I menuen

Linjen står i `animationer/panel/menu.js` med `nr: '2.4'` og koden
`faeldningsreaktioner` (`samling_alt.html?emne=faeldningsreaktioner`, kort
adresse `a/faeldningsreaktioner.html`). Den gamle kode `c2.4` sendes videre af
`GAMMEL` i `panel/panel.js`, og den gamle mappeadresse
`superanimationer/sc2.4_faeldningsreaktioner/...` af `404.html`. Kemibogens
2.4, bilaget Ioner, B2.6 og slides til kapitel 2 linker til den nye mappe.

## Figurrunde 4. dec. 2026

De tre bægerglas er nu sc6.3's godkendte ChatGPT-glas (`bil/baegerglas.webp`) i den gamle ramme på 200 x 240 med indersiden på x 21-179 og bunden på y 229 (`GLAS` i `js/baeger.js`). Stregerne og tallene ligger i `sprites/baegerglas_streger.svg` og tegnes oven på. Indtil billedet er hentet, tegnes `sprites/baegerglas.svg`.

Billederne, prompterne og `proces.py` ligger samlet for hele gruppen af animationer med bægerglas (sc2.1, sc2.2, sc2.4, sc7.5, sc8.2, sc6.1, sc6.2) i `~/NK_Undervisning/animationsforslag/baegerglas-figurer/`.
