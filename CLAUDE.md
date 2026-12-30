# kemiformler.dk

Kemi-undervisningssite: HTML/CSS/vanilla JS, ingen build-proces.
Superanimationerne (interaktive canvas-simulationer med opgaver) ligger i
`animationer/superanimationer/`, de gamle laboratorieforsøg og motoren bag
dem i `animationer/v2/`, statiske sider i roden, downloads i `downloads/`.

## Det virtuelle laboratorium: laboratorium/

Siden 26. december 2026 er laboratorieøvelser og animationer adskilt (brugeren: "Fra nu af adskilles animationer og
laboratoriearbejde"). Laboratoriet har sit eget panel på kemiformler.dk/laboratorium. Mappen `laboratorium/` er en **ren
kopi**: Ret i `~/NK_Undervisning/virtuelt_laboratorium/`, og kør dér `python3 panel/laeg_paa_hjemmesiden.py`, når brugeren
har godkendt. Programmet laver også forsøgenes korte adresser (`a/<emne>.html`).

- Et laboratorieforsøg kommer aldrig i `animationer/panel/menu.js`. Forsøg: Fældning, Natron, Lightergas, Mohrtitrering og
  Titrering af eddike er animationer, til brugeren vil have dem lavet om.
- De syv gamle forsøg i `animationer/v2/superlab/` sender videre til de nye, fordi Kemibogen, slides og delte links peger
  på dem. Gamle koder (`?emne=c2.7`) sendes videre af `LABORATORIET` i `panel/panel.js`.
- Laboratoriet linker til kemibogen.dk (brugeren 26. dec. 2026). Der er ikke noget link til laboratoriet på
  kemiformler.dk's egne sider endnu, kun i Kemibogens øvelsesoversigter ("i første omgang").
- Elever kan have deres navn i adressen (`?navn=`). Derfor tæller GoatCounter kun, når adressen ikke har noget efter `?`.

## Frosset: animationer/v2/ bortset fra superanimation/

Hele `animationer/v2/` er frosset 20. september 2026 og må ikke rettes her:
`laboratoriet/`, `kemichael/`, `superlab/` og `superlab_ny/`. Laboratoriesporet
udvikles i `C:\NK_Undervisning\virtuelt_laboratorium\`, som har sin egen
kopi af de fire mapper. Siden 21. september er den automatiske commit
(`autocommit.ps1`) slået fra, og dermed også spærren, der tog rettede filer
i dem ud af commit'en igen. Synkroniser committer alt, så mapperne skal
holdes urørte. Eneste undtagelse indtil nu: ved kapitelbyttet 16. okt. 2026
gav brugeren lov til at omdøbe `superlab/sc6.8_substitution` og
`sc6.9_fedt_i_chips`, og 4. dec. 2026 mistede `knaldgas`, `substitution`,
`fedt_i_chips` og `jern_i_staaluld` deres numre (se navnene nedenfor).
11. nov. 2026 fik de otte forsøg i `superlab/` én linje øverst i `<head>`
(`til_panelet.js`, se animationspanelet nedenfor), også med brugerens lov.

Mapperne bliver stående her, fordi de otte gamle laboratorieforsøg i
`superlab/` og de superanimationer, der henter `../../v2/kemichael/kemichael.js`
(bl.a. `salt_i_vand`, `saltbygger`, `kemikalielageret`, `blandbarhed`,
`blandbarhed_inaktiv`, `molarmasse`, `stofmaengde`, `aekvivalente_maengder`, `lightergas`, `kogepunkt`, `fedtstoffer`, `syrebasereaktioner`, `ph_skalaen`, `ph_beregninger` og `spaendingsraekken`),
indlæser filer fra `laboratoriet/` og `kemichael/`. Fjernes de, går
animationerne i sort på kemiformler.dk.

Skal Kemichael opføre sig anderledes i superanimationerne (prik,
baggrundsliv), rettes det i `animationer/superanimationer/kemichael/superanimation.js`,
som alle superanimationer indlæser lige efter den frosne `kemichael.js`.
Kaffekoppen er skjult i alle superanimationer fra den fil (brugeren 8. dec. 2026:
"Kemichael siger en masse sluder som er lidt cringe"). Sæt den ikke ind igen, og
skriv ikke nye vittigheder til ham. Undtagelsen er de to påskeæg, hvor koppen
spiller sammen med animationen: `syrebasereaktioner` (hydron i kaffen) og
`spaendingsraekken` (metalstang i kaffen); deres `laerer.js` giver `K.paa` valget
`kopBestilt: true` (brugeren 8. dec. 2026).

**Superanimationerne er flyttet ud af `v2/`** og ligger igen i
`animationer/superanimationer/` (20. september). De er ikke frosne og rettes
som hidtil. Den gamle `animationer/v2/superanimation/` skal slettes af
brugeren; intet peger på den.

Skal en fejl i en af de otte gamle animationer rettes, rettes den her, ét
sted, og bakkes ikke til NK_Undervisning. De to kopier skal ikke holdes i
sync; denne er færdig.

## Besøgstæller (GoatCounter)

Siden 22. nov. 2026 har alle HTML-sider (undtagen den frosne `animationer/v2/` og viderestillinger) disse to linjer lige
før `</head>`. Nye sider skal også have dem. Kontoen napoleon53.goatcounter.com tæller både kemiformler.dk og
kemibogen.dk, derfor står domænet foran siden. Ingen cookies, så intet cookiebanner.

```html
<script>window.goatcounter = {path: function (p) { return location.host + p; }};</script>
<script data-goatcounter="https://napoleon53.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
```

## Om brugeren

- Brugeren vibecoder og programmerer aldrig selv. Tal direkte og uden kodejargon,
  og gør arbejdet i stedet for at forklare, hvordan det gøres.
- Er der et reelt valg, så giv valgmulighederne med din anbefaling først og en
  kort begrundelse. Brugeren følger som regel anbefalingen.

## Sprog og tone

- Dansk, forklarende men formelt og skarpt.
- Undgå em-dash (–/—) og overforklarende talesprog. Skriv som en lærebog, ikke en samtale.
- Kort og saglig tekst. Slet sælgende formuleringer ("helt uden indsats", buzzwords)
  og gentagelser af det, overskriften allerede siger.
- Ikke-tekniske forklaringer til brugeren (ikke kodearbejde): kort, uden filnavne,
  sprogkoder eller kildelister. Giv konklusionen og hvad der skal gøres; tekniske
  detaljer kun hvis der bedes om det.

## Opgaver og hints i animationerne

- Undgå at fylde teoritekst ind i animationerne. Eleven skal lære ved at prøve,
  ikke ved at læse en forklaring først.
- Lav i stedet korte hints knyttet til den konkrete opgave — vis dem når eleven
  sidder fast, ikke som fast forklaringstekst før opgaven.
- Eleverne klikker, før de læser (brugeren 9. okt. 2026). Skal eleven gætte
  eller stille en hypotese, før forsøget begynder, står gættet stort midt i
  scenen over forsøget, ikke kun i panelet, og et klik på forsøget før
  gættet får kortet til at blinke.
  Spørgsmålene bagefter står samme sted, så eleven ikke skal lede i panelet,
  og forklaringen til det rigtige svar og knappen Næste opgave står i samme
  kort. Al tekst (også hint og forklaringen til et forkert svar) er samlet
  over animationen; der er ingen tekstlinje nederst i scenen.
  Mønster: scenekortet (`kortHTML` og `gaetBlink`) i
  `animationer/superanimationer/staerke_og_svage_syrer/js/fane.js`.
- Opgavelisten viser kun titlerne på de løste opgaver og den, eleven er ved
  (brugeren 21. nov. 2026, "husk dette"). De kommende står som et nummer uden
  titel og låses op i takt med, at eleven kommer videre. Eleven må gerne kunne
  se, hvor mange opgaver der kommer, men ser ikke alle overskrifter på én gang.
  Titlerne er sigende, gerne med en kort undertekst i mindre skrift. Der spørges
  aldrig om det, der står i titlen (i opgaven "Ethanol" svarer eleven ikke ethanol).
  Så rettes spørgsmålet, ikke titlen (brugeren 8. dec. 2026; REGELSAET R32).
- Klik-opfordringer ("Hæld", gul ramme og boble) står kun, når eleven
  skal klikke dér (brugeren 21. nov. 2026, "husk det"). Mens kortet stiller et
  spørgsmål, er de væk eller højst et svagt pejlemærke. Når de står, er de
  tydelige: gul ramme om tingen og en boble med pil, som krukken i
  `koncentration` fane 1.
- Teksten står meget tydeligt øverst i midten, aldrig i højre hjørne, og en
  opgave må sjældent kunne løses ved tilfældigt at klikke på skydere og
  knapper (brugeren 24. okt. 2026, "husk dette"). Som minimum er der en knap
  **Indsend svar**: en skyder, et termometer eller en kontakt løser aldrig
  en opgave af sig selv, og svarknapper vælger kun. Stjerne kun for første
  forsøg; gerne "vælg alle, der passer". Et gæt er gratis. Præciseret 1. dec.
  2026 (REGELSAET R9 og R10): Træk bedømmes, når det slippes, et mål i scenen
  bliver selv grønt efter ½-1 sekund, når eleven først har svaret på, hvad målet
  er, og i et spil er klikket svaret. Eleven trykker altid selv Næste. Mønster:
  `animationer/superanimationer/intermolekylaere_bindinger/js/fane.js`.
- Et klik på klik-boblen ("Klik", "Træk") eller inden for den gule ramme tæller som
  et klik på selve tingen (brugeren 5. dec. 2026, "husk det"). I animationerne på
  `faelles/opgavemotor.js` sker det af sig selv (`hvadHer`); animationer med egen
  boble rettes, når de løftes til generation 3. En knap står ved det, den virker
  på, ikke på bordkanten (REGELSAET R20).
- Opskriften og reglerne er ikke dogmer. Ved hver regel tænkes der over, om den giver
  mening i netop denne animation eller bliver påtaget; ellers droppes den, og det
  nævnes (brugeren 5. dec. 2026, "husk det": "den store ulempe ved regler, er at det
  nogle gange forhindrer dig i at tage gode valg"). Eksempel: sb1.4 har ingen udfordring.
- Svaret flyver kun ned i scenen ("hopper ned"), når det udfylder et "?" dér: et
  felt i skemaet, en linje på arket, en etiket. Ellers bliver det på kortet, aldrig
  hen til et tilfældigt glas (brugeren 5. dec. 2026, "husk det"; REGELSAET R13).
  I `faelles/opgavemotor.js` er det trinnets felt `til`.
- "Start forfra" står aldrig samme sted som "Næste opgave" (brugeren 3. nov.
  2026, "husk det"). Det grønne korts knap går altid fremad (næste opgave,
  næste fane); at begynde forfra ligger på en knap et andet sted, fx i
  panelet, så ingen nulstiller ved at trykke videre en gang for meget.
- Scenekortet er et lyst papirkort med skriften Lexend (brugeren 3. nov. 2026:
  det gamle kort var "aggressivt og svært at læse", og "det er faktisk lidt
  stressende at opgaverne skifter så hurtigt"). Mørk tekst på lyst papir, kun
  det valgte svar har farve, ingen versaler eller puls, Indsend svar er
  hovedknappen og Giv et hint en stille knap med gul kant. Efter et rigtigt
  svar bliver kortet på spørgsmålet: svaret bliver grønt, dér hvor eleven
  klikkede, forklaringen står under svarene, og Næste står, hvor Indsend svar
  stod. Rosen til et svar står aldrig under det næste spørgsmål. Udseendet og
  skriften ligger ét sted, `animationer/superanimationer/faelles/papirkort.css`
  og `papirkort.js`; mønstre: `isomerjagten`, `staerke_og_svage_syrer`
  og `byg_figuren_c1`. Alle 27 animationer med scenekortet har det; nye
  animationer får det fra start.

## Superanimationer

- Er brugerens svar på et spørgsmål uklart eller tvetydigt, så spørg igen med
  to konkrete muligheder, og vælg den mindste af dem. Vælg aldrig den store
  løsning på et uklart svar.
- Skal en superanimation bygges eller rettes, så læs
  `animationer/superanimationer/README.md` først. Afsnittet "Bestillingen, før
  der skrives kode" er bindende.
- Skal en superanimation bygges, bygges om eller gennemgås, så læs også
  `animationer/superanimationer/REGELSAET.md`, generation 3-opskriften (R1-R32, en tjekliste og rækkefølgen af animationer, der mangler at blive løftet;
  samlet 1. dec. og gennemgået 5. dec. 2026 efter brugerens ja). Brugerens ord og de gamle numre står i
  `REGELSAET_BILAG.md`. Hvor regelsættet siger noget andet end README'en eller
  denne fil, vinder regelsættet. Hele animationen tages ad gangen.
  Brugeren 3. dec. 2026 ("husk det"): En gennemgang laver altid nye, detaljerede
  ChatGPT-figurer af glas, flasker og apparater i scenen (R27). Fra 19. dec. 2026 er
  fotostilen den foretrukne ("Ja wauvv!!!"): ægte fotos af udstyr og rum, lavet uden den
  gamle figur som forlæg, så de ikke bliver varianter af den. Mønster: `koncentration`.
  Brugeren 3. dec. 2026 ("Husk også dette"): Elementer afsløres først, når man
  kommer dertil, også glas, forsøg og rækker i tabeller (R13), og et skift til
  næste forsøg er tydeligt ("Forsøg 1 er færdigt").
- Brugeren 1. dec. 2026 ("husk følgende"): Fane 1 i en superanimation er som
  udgangspunkt fuldt stilladseret, også den sidste opgave, og en af de senere
  opgaver har mulighed for en highscore (`faelles/highscore.js`), når der er en færdighed
  at øve (blødt op 3. dec. 2026, fra 5. dec. på sin egen fane, R26). "✓ Rigtigt"
  gives kun for et svar, aldrig for en handling som at hælde vand i
  (REGELSAET R10, R12 og R26).
- Brugeren 5. dec. 2026 ("husk dette", "husk det", "generel regel"): Højst ca. 12
  spørgsmål i en fanes obligatoriske program; resten bliver ekstraopgaver, der låses
  op, når det obligatoriske er klaret (R14). Highscoren er aldrig gemt inde i en fane,
  men har sin egen fane "Highscore" med både Spil på tid og Øv uden tid, som ikke
  kommer på listen (R26); er færdigheden ikke værd at øve, slettes spillet (sb5.1).
  Når alt i en animation er klaret, kommer en slutfejring og et slutkort (R30).
  Knappen Nulstil alt står yderst til højre i toplinjen (R31). Alle fire findes i
  `faelles/opgavemotor.js` og `highscore.js`; mønster `koncentration`.
- Kemichael præsenterer ikke fanerne i en superanimation (brugerens valg 27.
  sept. 2026: præsentationerne blev ofte indforståede), og han sidder ikke
  længere ved et kateder i bunden (brugerens valg 9. okt. 2026: Kemichael
  hører primært til i laboratoriet, måske med et lille cameo hist og pist).
  Nye superanimationer får ham ikke. Hjælpen er en hintknap på kortet, der
  altid kan ses (Giv hint, Næste hint, Vis svaret), og den lyser stille op
  efter et forkert svar. På papirkortet er den en stille knap med gul kant. Se superanimationernes README under
  "Kemichael".
- Hvor Kemichael stadig er med (brugerens regler 4. nov. 2026): han taler altid
  formelt, i hele sætninger som i Kemibogen, også i kaffe og påskeæg. Præsentationen
  har to til fire trin med to til fire sætninger og to knapper, Næste og Spring
  præsentationen over (fælles kode i `animationer/superanimationer/kemichael/praesentation.js`).
  Han kommer kun ind af sig selv, når en fane eller animationen er gennemført, når
  eleven gør noget vildt, eller når han har noget sjovt at sige (højst én gang pr.
  fane). Se `animationer/superanimationer/kemichael/README.md`.
- Punkterne om superlab-animationer, `laboratoriet/` og `kemichael/`
  gælder i NK_Undervisning, ikke her: de mapper er frosne (se ovenfor).
  Punkterne om superanimationer gælder som hidtil og arbejdes i
  `animationer/superanimationer/`.
- Læs `animationer/v2/README.md`, før der arbejdes i en af mapperne. Den Den
  skelner mellem superanimationer (et begreb i op til fire faner, Kemichael kan
  komme på besøg) og superlab-animationer (et forsøg på `laboratoriet/`,
  Kemichael er fast), og den har kravene til begge. Punkterne nedenfor om
  forsøg, laboratoriet og uheld gælder superlab-animationerne.
- En ny superanimation eller superlab-animation ligger kun i sin egen mappe, til
  brugeren siger til. Først da kommer den i menuen (én linje i `animationer/panel/menu.js`,
  se animationspanelet nedenfor) og får linjen til `til_panelet.js`, og først da flyttes en gammel animation, den afløser, til
  `arkiv/`. Ret samtidig kolonnen "I menuen" i superanimationernes README.
- Ingen løbende liste af iagttagelser i panelet. Forsøget opsummeres i stedet
  som en tegneserie i en pop-up bag en knap, der først låses op, når forsøget
  er slut (mønster: `superlab/substitution/js/tegneserie.js`).
- Resultatskemaet for forsøget står i tegneseriens sidste rude, ikke som et
  kort i panelet.
- Zoomboblen med mikroniveauet må gerne være lidt større end i de første
  superanimationer, så partiklerne kan ses.
- Sammensatte ioner i zoomboblen tegnes som én kugle med formlen på (fx NO₃⁻),
  ikke som flere kugler, der sidder sammen.
- Fælles kode for laboratorieforsøgene ligger i `laboratoriet/` (kerne,
  rundvisning, grundstilark). Forsøgets egen `css/stil.css` har kun det, der
  er særligt for forsøget. Se `laboratoriet/README.md`.
- Nye laboratorieforsøg bygges på genstandsmodellen i `laboratoriet/js/`
  (stof, udstyr, beholder, bord): alt kan gribes, sættes ned og bruges på alt,
  og hvad der sker, afgøres af udstyrets egenskaber, ikke af forsøgets kode.
  Klik viser, træk gør: et klik vælger kun til aflæsning og zoom, handlinger
  sker ved at trække. Zoomboblen står i panelet, ikke på scenen.
  Mønster: `laboratoriet/proevebord/`.
- Det, der lige er brugt (flaske, dråbeflaske, sprøjteflaske, spatel), bliver
  hængende over glasset, flasken i hældepositur med en gul ring ved siden af;
  klik gentager, træk væk sætter det hjem. En portion er højst en femtedel af
  glasset. Ingen hånd tegnes.
- Flere rum (pile, luge, stinkskab) ligger i `laboratoriet/js/rum.js`, mønster
  `laboratoriet/proeverum/`. Superanimationerne bruger ét rum.
- Kemien er data, ikke kode: nye stoffer, reaktioner og redoxpar skrives i
  `laboratoriet/js/stoftabel.js` (pKa, Ksp, E°, ΔH, farve), aldrig som
  særtilfælde i et forsøg. Efter ændringer køres
  `laboratoriet/proevebord/_kombinationer.html` og læses igennem. Faremærker
  og Kemichaels advarsel om et stof er også data der (`fare`).
- Sidepanelet er 430 px bredt (`--panel-bredde` i `laboratoriet/css/grund.css`).
  Prøvebordet har 473 px, fordi zoomboblen står i panelet.
- **Animationspanelet** (`animationer/samling_alt.html`, nyt 28. nov. 2026, brugerens
  valg af udkast 3): startsiden er et lyst bibliotek med alle animationer, en søgning
  og skiftet mellem kemi C og B (et almindeligt klik; skiftet findes kun i biblioteket, 28. nov. 2026). En åben animation
  fylder hele skærmen; knappen ☰ i hjørnet åbner en skuffe med kapitlets
  animationer, Kopiér link og Feedback. Indholdet står ét sted, `animationer/panel/menu.js`
  (kapitler, animationer, beskrivelser; feedbacklisten bygges derfra), koden i
  `panel/panel.js` og `panel/panel.css`. Animationen får altid klassen `samling-fuld`
  på `<html>` og skal give plads til knappen (`.samling-fuld .top { padding-left: 56px; }`).
  Ved siden af ☰ sidder ‹ og › (forrige og næste animation, brugeren 9. dec. 2026; navnet
  står på en seddel ved musen, også over kapitelskift, men ikke ind i Spil og Byg figuren),
  og slutkortet i `faelles/opgavemotor.js` får "Næste animation" via `window.NK_PANEL`.
  Panelet gør selv pladsen i alle `.samling-fuld`-regler 97 px bredere (64 px før linkknappen) (også ved `skala.js`),
  så animationerne beholder reglen med 56px. Logoet foran titlen (`h1 > .ikon`) skjules af
  panelet ("logoet skal forsvinde", 8. dec. 2026); nye animationer får intet logo.
  `samling_alt_b.html` og de gamle kapitelsider (`kemi-c-filer/samling_c*.html`,
  `kemi-b-filer/samling_b*.html`, som Kemibogen linker til) sender kun videre til
  panelet; de har intet indhold længere. Adresser: `?emne=afstemning#kugler`, `?side=kemi-c-filer/samling_c7.html`,
  `?kapitel=c7`, `?niveau=b`. Koderne er mappens navn, også i kemi B (fra 10. dec. 2026; gamle koder som `b5.1`
  sendes videre af `GAMMEL` i `panel/panel.js`, oversigt i superanimationernes README). Linjen om Novo Nordisk Fonden og fondens logo (fra
  fondens presseside) står i biblioteket og skuffen. `samling_NV.html` og
  `Historie/` er egne paneler i den gamle stil.
- Links (brugeren 11. nov. 2026): et link til en bestemt
  animation (`samling_alt.html?emne=afstemning` eller den korte kemiformler.dk/a/afstemning,
  som Kopiér link laver) åbner animationen, og fanen (`#kugler`) følger med. Den korte adresse er en lille side `a/<kode>.html` i roden (punktum bliver til bindestreg: `a/b5-1.html`) med animationens navn som titel, så Lectio og andre viser navnet og ikke "Kemi-animationer" (brugeren 9. dec. 2026). Siderne laves af `node animationer/panel/lav_korte_links.js`, som skal køres efter hver ændring i `panel/menu.js`. Kopiér link sidder både i skuffen og som linkknap til højre for ‹› (☰‹›🔗, 9. dec. 2026), og panelet gør pladsen i animationerne 97 px bredere i stedet for 64. Tasten F giver fuld skærm for hele panelet, når en animation er åben (brugeren 9. dec. 2026, "ligesom slides"), men ikke i skrivefelter og ikke i animationer, der selv bruger F (`EGEN_F` i `panel/panel.js`, nu kun Fældning `c2.5`). Et klik giver stadig ikke fuld skærm. Et direkte link til animationen selv (fx fra
  Kemibogen) sendes videre dertil af `animationer/til_panelet.js`, som hver
  animation i menuen indlæser øverst i `<head>`:
  `<script src="../../til_panelet.js" data-panel="samling_alt.html" data-emne="afstemning"></script>`.
  Kommer en ny animation i menuen, får den linjen med sin `data-emne`. Det sker
  kun på kemiformler.dk og ikke inde i panelet; `index.html?alene` viser
  animationen alene, og `?tilpanel` afprøver videresendelsen lokalt. De otte
  forsøg i den frosne `v2/superlab/` har også linjen (brugerens lov 11. nov. 2026).
- **Navne uden numre** (kemi C fra 4. dec. 2026, kemi B og C's kapitel 2 fra 10. dec. 2026):
  en animations mappe hedder animationens navn (`superanimationer/afstemning`,
  `superanimationer/reaktionshastighed`, `byg_figuren_b2`, `spil_pacman`), og koden i links
  (`data-emne`, `?emne=`) er det samme navn. **Nummeret i panelet er bogens afsnit** (`nr: '2.4'`
  i `panel/menu.js`; brugeren 10. dec. 2026: numrene skal "følge kemibogens kapitel-nummerering"),
  og i hvert kapitel står teorien først i afsnittenes rækkefølge og derefter forsøgene (brugeren:
  "teori før eksperimenter"; Korrosion sidst i C8). Mapper og koder omdøbes ikke igen; nye animationer
  får en mappe uden nummer fra start. Gamle koder sendes videre af `GAMMEL` i `panel/panel.js`,
  gamle mappeadresser og de korte adresser `/a/<navn>` af `404.html` i roden. Den sidste,
  `faeldningsreaktioner` (før `sc2.4_faeldningsreaktioner`, kode `c2.4`), fulgte efter sin lette
  gennemgang samme aften. Regler og oversigt i superanimationernes README.
- Knappen **Rolig fart** (brugeren 28. nov. 2026: "begrænset grafik", så øjnene kan
  slappe af) hører til i den enkelte animation, hvor noget bevæger sig af sig selv,
  ikke i panelet. Én linje i `<head>` før animationens egne scripts:
  `<script src="../faelles/rolig.js"></script>`. Knappen sættes selv ind foran Teori i
  topbjælken; slået til kører alt med en fjerdedel af farten og uden glød, og valget
  huskes på tværs af animationerne. Det virker, fordi animationerne regner fart ud fra
  rAF-tidsstemplet (dt); tæller en animation billeder, skal den rettes til dt.
- Superanimationer om laboratorieforsøg har en intro-popup, der kort siger, hvad
  forsøget undersøger, og hvad eleven skal gøre. Den åbner af sig selv første
  gang og igen med knappen Om forsøget (mønster: `#intro` i
  `superlab/substitution/index.html`, `aabnIntro` i `js/app.js`).
- Forkerte handlinger i et forsøg afvises ikke med en besked, når det kan
  undgås. De udføres og giver et uheld, og Kemichael kommer og rydder op
  (`kemichael/`). Kun det, der fysisk ikke kan lade sig gøre, afvises.
- Alt glasudstyr (reagensglas, bægerglas, kolber, termometre, glasstave osv.)
  skal kunne gribes og flyttes med musen, og det skal virke at slippe det
  over det, det skal bruges på. Klik virker stadig som genvej.
- Eleven skal kunne bevæge sig frit i forsøget og lave vanvittige fejl.
  Kemichael lader det ske og kommer med en sarkastisk bemærkning om, at man
  nok bør starte et nyt forsøg, men eleven kan altid fortsætte.

## Layout

- Kompakte layouts, få lag af overskrifter. Grupper i rammer med en lille,
  diskret etiket (små versaler) frem for en h2 i fuld størrelse.
- Én overskriftsskala på hele sitet: sidetitel = standard-h1, afsnitsoverskrift
  = h2 (maks. 1,5 rem), korttitel = 1,2 rem. Ingen lokale størrelses-overrides.
- Genbrug eksisterende klasser (`.gruppe`, `.gruppe-hoved`, `.kort.kompakt`,
  `.henvisning` fra `assets/style.css`) frem for at stable nye sektioner.

## Kemisk notation

- En ion med ladning ±1 skrives som **+** eller **−** alene, aldrig 1+/1− (Na⁺,
  ikke Na¹⁺). Gælder alle steder ladning vises: canvas-tegninger, løbende tekst,
  beregnede beskeder, tooltips og fejlbeskeder bygget af strengsammensætning.
  Mønster: `ladningHaevet`/`ladningstekst` i
  `animationer/v2/superanimation/saltbygger/js/kerne.js`.

## Filstruktur

- Licensen er CC BY-NC 4.0 fra 25. okt. 2026 (før AGPL): `LICENSE`, siden
  `licens.html` og en linje nederst i sidefoden (`.footer-bund`) på alle sider i
  roden. En ny side i roden skal have samme sidefod. Se "Licens" i `README.md`.
- `downloads/` er en almindelig, git-sporet mappe — ikke en junction. Nyt
  offentligt download lægges direkte her.
- `files/Kildefiler/` er upubliceret materiale (kildefiler, .bak-filer) — ikke
  til offentliggørelse.
- Kemibogen ligger fra 15. okt. 2026 på kemibogen.dk i sit eget repo (`~/NK_Kemibogen`,
  Napoleon53/NK_Kemibogen) og ikke her. `kemibogen/index.html` og et lille script
  øverst i `404.html` sender gamle links til kemiformler.dk/kemibogen/... videre til
  samme side på kemibogen.dk. Læg ikke bogen her igen.
  Brugeren 9. okt. 2026: "Uden links dertil indtil videre", så lav ingen links
  til bogen fra resten af sitet, før brugeren beder om det.
- `sig-ikke-det-samme/` er familieudgaven af legen (brugeren 21. dec. 2026: så den kan deles). Ret ikke i mappen:
  den skrives over fra `NK_Undervisning/Selskabsleg/kilde` med `python3 byg.py`. Der er ingen links til den fra resten af sitet.
- `noegleskoven/` er et regnespil for børn (brugeren 30. dec. 2026: en skjult side, der kan deles med en ven). Ret ikke i mappen:
  den skrives over fra `NK_Undervisning/Noegleskoven/kilde` med `python3 byg.py`. Der er ingen links til den fra resten af sitet,
  og siden beder søgemaskinerne om at springe den over (noindex). Lav ingen links til den, før brugeren beder om det.
- `kompendier/` er en kopi af siden, hvor en lærer sætter sit eget kompendium
  til Kemibogen sammen og får en PDF til print (kemiformler.dk/kompendier). Ret
  ikke i mappen: den skrives over fra `NK_Undervisning/Kemibogen` med
  `python kompendier/laeg_paa_hjemmesiden.py`. Brugeren 13. okt. 2026: siden skal
  ligge på hjemmesiden, men "det behøver ikke blive aktivt", så lav ingen links
  til den fra resten af sitet, før brugeren beder om det.

## Løbende opdatering

Brugeren skriver "husk det" når noget generelt skal tilføjes her. Hold denne
fil kort og konkret — kun regler der gælder på tværs af flere filer/sessioner,
ikke enkeltrettelser.
