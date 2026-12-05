# sc8.7 Korrosion

Mappen fik nyt nummer 13. nov. 2026, da Redoxreaktioner blev knap 1 i C8 (nummeret er knappens plads i panelet; se superanimationernes README).

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun
filer inde fra sig selv og papirkortet fra `../faelles/` (`papirkort.css`,
`papirkort.js` og skriften Lexend). Der er ingen Kemichael: hjælpen står på
kortet øverst i scenen (se "Papirkortet" nedenfor).

Den er bygget fra bunden og afløser ingen gammel animation. I menuen er den
knap 6 i `kemi-c-filer/samling_c8.html` (c8.6). Forsøget "Jern i ståluld" i
`../../v2/superlab/jern_i_staaluld/` har samme nummer i mappenavnet fra
før omnummereringen, men er knap 5 (c8.5) og har intet med denne at gøre.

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

Selvtest ALT OK (118 påstande), 5. dec. 2026 (T28c).

## Runde T20c (3. dec. 2026): intet ark på fane 1 og 2, roligere skib

Niels om T20b: Arket stod for tæt på kalenderen og var "hverken fugl eller fisk"; han valgte "Væk på fane 1 og 2". Og "når man trykker på skibet så flyver animationen lidt for hurtigt igennem. man når ikke at se hvad der sker".

* **Resultatet står som en etiket i scenen** (`P.resultat()` i `sim_roer.js` og `sim_skib.js`): "hul efter 10 år", "hul efter 20 år", "zinkrøret tæres" og "intet hul på 20 år" over samlingen; "36 % rust", "60 % rust", "zinken er mindre", "brugt op på under 2 år" og "3 zinkklodser" på skibet. Den viser "?" med gul ramme, til eleven har svaret (R13), og kun når opstillingen passer til resultatet. Svarene flyver dertil (`til`).
* **Spændingsrækken** står kun som en stribe øverst, mens kortet spørger om uædel og ædel (trin med `rk: true` i `data.js`, `H.raekke` i `hj.js`). Ligningerne ox, red, cuion og zn står ikke længere på fane 1 og 2; fane 3 har stadig arket til skemaerne.
* Kalenderen på fane 1 er flyttet til x 900, så etiketten ikke står op ad den.
* Skibet sejler langsommere: 3 s pr. år (før 1,3), elektroner 2,2 s og ioner 2,8 s om vejen, en portion hvert 0,9 s, en brugt klods falder på 1,8 s.
* Selvtest ALT OK (101), også start med gemte og ødelagte fremskridt. `?v=t20c` på de rettede filer i `index.html`.
* Niels: "Bagefter er den godkendt". **sc8.7 godkendt 3. dec. 2026.**

## Runde T20b (3. dec. 2026): ChatGPT-figurer og intet indforstået

Niels om første udkast: "Jeg er måske lidt bange for at disse gennemgange også kan medføre lidt indforstået sprog, når de simplificeres.. fx kobber først, så jern? Kan du ikke også bruge ChatGpt til at lave pænere figurer".

* **Sproget:** Alle elevrettede tekster er læst igennem. Arket siger nu "Vandet løber fra kobberrøret ind i jernrøret", "Skib med zinkklods efter 3 år" osv.; spørgsmål med "nu", "det første rør" og "de to elektroner" nævner selv tingen ("Hvor gik jernatomets to elektroner hen?"); svarknapperne er samme slags ting som spørgsmålet ("Dråben med saltvand").
* **Figurerne** er ChatGPT's (Codex, gennemsigtig baggrund) i `bil/*.webp`: rørvægge i kobber, jern og zink, muffe i messing og plast, skibet, kajen, kassen, klodserne, seks rustpletter, jernpladen, pipetten, saltbøssen og glasklokken. Originaler, prompts og `proces.py` ligger i `NK_Undervisning/animationsforslag/sc8.7-figurer/`. `H.bil` i `js/hj.js` henter dem; den gamle tegning bruges, indtil et billede er klar.
* Rørene er større (Y0 262, Y1 362, væg 22); væggen tegnes kolonne for kolonne fra billedet, så tæringen ses. Skibets vandlinje er flyttet til 175, så den passer til billedet; rusten tegnes i et lærred for sig med `source-atop`, så den kun ligger på stålet under vandlinjen. Kalenderen på fane 2 er flyttet til x 640 (styrehuset står, hvor den stod). Pipetten er større.
* Selvtest ALT OK (95), også start med gemte og ødelagte fremskridt.

## Runde T20 (3. dec. 2026): hele animationen bygget om

Næste animation i animationsrunden (Niels: "Kan du ikke tage næste animation i vores animationsrunde?"). T20 (Rørene), T21 (Skibet) og T39 (Rusten) er taget i samme omgang efter `../REGELSAET.md` R1-R26. Første udkast, som Niels ikke har set. Den gamle udgave (paneler, papirkort med egne knapper, Kemichael) ligger i git før 3. dec. 2026 og beskrives nedenfor under "Bestillingen" og frem.

Alle tre faner kører på den fælles motor `../faelles/opgavemotor.js` og har intet panel og ingen Kemichael.

| # | Fane | Slags | Opgaver | Pointe |
|---|------|-------|---------|--------|
| 1 | Rørene | forsøg og begreb, fuldt stilladseret | Kobber og jern, Elektronerne, Zink og jern, Vandets retning, Plastmuffen | det mest uædle metal tæres; jern afgiver elektroner, dioxygen optager dem ved kobberet; kobberioner i vandet giver hul efter 10 år i stedet for 20 |
| 2 | Skibet | forsøg og begreb | Uden beskyttelse, Zinkklodsen, Kobberklodsen, Magnesium, Ti år uden rust | en offeranode af et mere uædelt metal beskytter skroget og bliver brugt op; kobber gør det værre |
| 3 | Rusten | begreb og regning | Dråben, Uden dioxygen, Skemaerne, Salt | oxidation midt under dråben, reduktion ved kanten, rust i en ring; uden dioxygen ingen rust; skemaerne afstemmes med 2, 4, 4 og 2; saltvand tærer tre gange så hurtigt |

* **Fane 1:** To rør er skruet sammen, og vandet løber fra venstre. Et klik på kalenderen lader 20 år gå (4 år pr. sekund), og væggen tæres kolonne for kolonne efter `K.tab`. Når der går hul, sprøjter vandet ud. I opgave 2 og 4 viser en lup ved samlingen atomerne: et jernatom bliver til Fe²⁺ og sender 2 e⁻ over i kobberet, og ved to atomer optager O₂ og 2 H₂O de fire elektroner og bliver til 4 OH⁻. I opgave 4 tager en Cu²⁺ fra vandet to elektroner fra et jernatom. Arket har højst tre punkter og spændingsrækken med Zn, Fe og Cu fremhævet.
* **Fane 2:** Skibet M/S REDOX med propel af bronze og skrog af jern. Klodserne ligger på kajen og trækkes hen på den stiplede plads. I opgave 5 stopper året, når zinkklodsen er brugt op, klodsen falder i kassen "brugte", og eleven sætter en ny på; feltet spørger om antallet (3).
* **Fane 3:** En jernplade over hele scenen, en pipette, en glasklokke med kun dinitrogen og en saltbøsse. Hvert klik på kalenderen er én dag; en omgang i dråben viser Fe → Fe²⁺ + 2 e⁻ midt under, O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻ ved kanten og rust, hvor de mødes. Ordene oxidation og reduktion kommer på pladen, når eleven har svaret. Opgave 3 har fire felter (skemaerne).
* **Ingen highscore.** R26 er blødt op; fanerne har ingen færdighed, det giver mening at øve på tid.
* **Gemte fremskridt** hedder `nk-sc8.7-roer2`, `-skib2` og `-rust2`.
* `js/fane.js`, `js/mikro.js` og `js/tegning.js` er slettet. `js/hj.js` (arket og hjælperne, nu med ioner, atomer, elektroner, molekyler og kalender) og `css/stil.css` er sc7.2's. `js/kemi.js` og `js/kerne.js` er de gamle. `js/sim_roer.js`, `js/sim_skib.js`, `js/sim_rust.js`, `js/data.js`, `js/app.js` og `js/rundvisning.js` er nye.
* Selvtest ALT OK (95 påstande), også i 1229 x 552, 1536 x 690, 1920 x 1080 og 1024 x 460.

## Bestillingen (3. oktober 2026)

Brugeren: "Kan du lave en helt ny superanimation. Den skal omhandle korrosion
af metaller. Der skal vises eksempler fra reallife - såsom metalrør, der rører
hinanden og offermetaller i forbindelse med skibe. Der skal også være en fane,
der med lidt sværere kemi forsøger at forklare med nogenlunde simpelt kemi
hvordan jern ruster. Og hvordan vand og salt påvirker processen. Her skal
naturligvis inddrages reaktionsskemaer. Animation skal skubbes ind i
samlingsfilerne som en sc8.6 fil."

1. **Pointen:** Korrosion er en redoxreaktion: det mindst ædle metal afgiver
   elektroner og tæres, når der er vand til ionerne og ilt til at optage
   elektronerne.
2. **Afløser intet.** Alt er nyt.
3. **Naboerne:** `sc8.1` ejer spændingsrækken (eleven stiller den op af
   forsøg med metal og metalion); her bruges rækken, som den står i bogen.
   `sc8.2` ejer oxidationstal, som ikke bruges her (oxidation er at afgive
   elektroner). `sc8.4` og `sc8.5` ejer afstemning af redoxreaktioner med
   oxidationstal; her afstemmes fire korte skemaer ved at tælle atomer og
   ladning. `sc5.8` ejer jern, der brænder i ilt. Forsøget med jern i ståluld
   er en titrering.
4. **Loftet:** tre faner, fire metaller (magnesium, zink, jern, kobber), 17
   mål (6 + 5 + 6) og fire reaktionsskemaer.
5. **Layoutet:** scene plus panel, og scenen er stjernen på alle tre faner.

### Tilføjelsen 5. oktober 2026: vandets retning

Brugeren spurgte, hvor længe der går, før der er hul, når 2 m kobberrør
efterfølges af 2 m jernrør, om det er anderledes med jernrøret først, og
hvordan det er med 4 m jern og 4 m kobber, og bad om at få svaret bygget ind
her: "Kan du ikke implementere denne viden i sc8.6". Svaret var forholdet
mellem de fire: kobber først ca. en fjerdedel af jern alene, jern først ca.
det halve, jern alene 1 og kobber alene 3 til 5 gange så længe eller mere.

Claude valgte den mindste løsning uden at spørge: ingen ny fane og ingen ny
knap. Vandet løber fra venstre mod højre på fane 1, rækkefølgen får betydning
i modellen, og der er ét nyt mål (Vandets retning). Plastmuffen er nu sidste
mål og har jernrøret først. Pointen er den samme sætning som før: kobberionen
optager elektroner fra jernet, som er mindre ædelt. Reaktionen mellem metal og
metalion ejer `sc8.1`; her bruges den kun.

## Fane 1: Rørene

To vandrør i en kælder, skruet sammen på midten og skåret igennem, så vandet
og rørenes væg kan ses. Vandet løber fra venstre mod højre (en pil i hvert
rør), så det venstre rør er det første. Eleven vælger metal under hvert rør
(kobber, jern, zink) og trykker på Lad tiden gå. 20 år går på 16 sekunder. Det mindst ædle
rør tæres indefra, mest ved samlingen, og er forskellen stor nok, går der hul:
vandet sprøjter ud, og tiden standser. Luppen over samlingen viser atomerne i
rørenes væg med vandet over: et atom går i vandet som en ion og efterlader to
elektroner, der går gennem metallet til det ædle rør, hvor dioxygen og vand optager
dem og bliver til OH⁻.

Sidder kobberrøret først, har vandet kobberioner med. Tre Cu²⁺ følger vandet
gennem luppen, lander på jernet, tager to elektroner fra et jernatom og bliver
siddende som kobber, mens jernatomet går i vandet som Fe²⁺. Luppen viser dem
først fra målet om vandets retning (`visIoner` i `js/sim_roer.js`), så de to
første mål kun handler om elektronerne.

Seks mål:

1. **Kobber og jern.** Et gæt først, så forsøget med kobberrøret først: hul i
   jernrøret efter 10 år.
2. **Elektronerne.** Hvilken vej går de? Fra jernet over i kobberet.
3. **To ens rør.** Eleven finder selv to rør, hvor samlingen ikke tæres mere
   end resten, og svarer på hvorfor.
4. **Zink og jern.** Et gæt først. Nu er det zinkrøret, der tæres, og
   jernrøret er beskyttet. Spændingsrækken kommer frem i panelet.
5. **Vandets retning.** Rørene er byttet om, så jernrøret sidder først. Et
   gæt, så forsøget: hullet kommer først efter 20 år. Så sætter eleven selv
   kobberrøret først igen, ser kobberionerne i luppen og svarer på hvorfor.
6. **Plastmuffen.** Kontakten Plastmuffe kommer frem. Med jernrøret først og
   plast imellem kan elektronerne ikke komme over, og jernrøret ruster kun
   langsomt. Med kobberrøret først og plast imellem går der hul efter 13 år,
   for plasten standser ikke kobberionerne, og linjen siger det.

Panelet husker de rør, der er prøvet, med resultatet. Kobber + jern og
Jern + kobber er to forskellige linjer.

## Fane 2: Skibet

Agterenden af et skib i havvand. Skroget er af jern, propellen af bronze. På
kajen ligger klodser af zink, magnesium og kobber, som trækkes ned på to
pladser på skroget (eller klik på stablen og så på pladsen). Et klik på en
klods tager den af. Sejl 1 år lader et år gå: det mindst ædle metal på skibet
afgiver elektronerne, som går gennem skroget til propellen, og ionerne går ud
i havvandet. Enten ruster skroget ved propellen, eller også svinder klodsen.

Fem mål:

1. **Uden beskyttelse.** Sejl 3 år og se, hvor skroget ruster. Hvorfor mest
   ved propellen?
2. **Beskyt skroget.** Eleven prøver selv klodserne. Kobber gør det værre,
   magnesium er væk efter halvandet år, zink holder. Ordet offeranode kommer
   til sidst.
3. **Hvor bliver zinken af?** Zn → Zn²⁺ + 2 e⁻.
4. **Magnesium.** Et gæt først: holder den længere eller kortere end zink?
5. **Ti år uden rust.** Hvor få klodser kan man nøjes med? Fire, hvis man
   skifter klodsen hvert tredje år; tre, hvis den nye sættes på den anden
   plads, mens den gamle bruges helt op.

På værft giver et nyt skrog uden klodser. Ved 100 % rust er skroget tæret
igennem.

## Fane 3: Rusten

En jernplade set helt tæt på: jernatomerne i et gitter, en dråbe vand og luft
med O₂ og N₂. Tre kontakter: Vand, Dioxygen og Salt (Salt kommer frem i den
sidste opgave). Med både vand og dioxygen forlader jernatomerne pladen midt under dråben som
Fe²⁺, elektronerne går gennem jernet ud til dråbens kant, hvor ét O₂ optager
fire ad gangen og bliver til 4 OH⁻, Fe²⁺ og 2 OH⁻ mødes og bliver til Fe(OH)₂,
og for hver fire Fe(OH)₂ kommer ét O₂ mere og gør dem til rust. Et klik på en
partikel siger, hvad den er. Boksen til højre under kortet viser pladen i
almindelig størrelse og tælleren.

Seks mål:

1. **Vand og dioxygen.** Et gæt, så de fire muligheder med de to kontakter.
   Skemaet i panelet husker, hvad der er prøvet.
2. **Jern afgiver elektroner.** Fe → Fe²⁺ + _ e⁻
3. **Dioxygen optager elektroner.** O₂ + 2 H₂O + _ e⁻ → _ OH⁻
4. **Det samlede skema.** _ Fe + O₂ + 2 H₂O → _ Fe²⁺ + _ OH⁻
5. **Fra Fe²⁺ til rust.** _ Fe(OH)₂ + O₂ → _ FeO(OH) + _ H₂O
6. **Salt.** Et gæt, så sammenligningen med og uden salt (24 og 72 jernatomer
   pr. minut) og et spørgsmål om hvorfor.

Skemaerne skrives på en tavle under scenen. Et skema, der ikke passer, får en
besked, der kun bruger elevens egne tal (hvilket atom eller ladningen, og
hvor mange der står på hver side). Et tomt felt er intet svar. Når et skema er
afstemt, kommer det i panelet, og stedet i scenen får sit navn (oxidation
midt under dråben, reduktion ved kanten).

## Papirkortet (6. nov. 2026)

Niels' beslutning 4. nov. 2026: alle aktive animationer får papirkortet. Al
tekst står nu på ét lyst kort øverst i midten af hver fanes scene: opgaven
("Opgave 2 af 6" som indlejret overskrift), gættet, spørgsmålet med svarene,
hint, forklaringen til et forkert svar, forklaringen til det rigtige svar og
knapperne Giv et hint og Indsend svar. Statuslinjen nederst og opgavekortet i
panelet er væk. Panelet har målingerne, opgavelisten og forfra-knappen (Nye
rør, På værft, Ny plade). Tiden (Lad tiden gå, Sejl 1 år) står under kortet:
som en søjle til venstre for luppen på fane 1 og til højre over skibet på fane
2. Kontakterne og jernpladen står under kortet på fane 3, og jernpladens boks
er gjort lav, så den kan stå i luften over dråben.

* **Gættet** er gratis og går videre med det samme. Imens er forsøget låst:
  tiden, metalvalget, klodserne og kontakterne sætter intet i gang, og kortet
  blinker blødt.
* **Spørgsmål:** et svar vælger kun, Indsend svar sender det ind (grå, til der
  er valgt). Et forkert svar bliver rødt og kan ikke vælges igen.
* **Tiden løser aldrig en opgave af sig selv.** Er opgaven at finde noget, sender
  eleven det ind med Indsend svar: to rør, der ikke tæres ved samlingen
  (opgave 3 på fane 1), klodsen efter 3 år uden rust (opgave 2 på fane 2) og
  skibet efter 10 år uden rust (opgave 5 på fane 2). Er opgaven at gøre noget i
  forsøget og se, hvad der sker (lad tiden gå med de rør, der står der, sejl 3
  år, sæt magnesium på, prøv de fire muligheder, slå salt til og fra), er den
  klaret, når det er gjort. Der er intet at sende ind, og kortet siger "Godt"
  i stedet for "Rigtigt".
* **Tavlen** på fane 3 har ingen Tjek-knap mere: Indsend svar på kortet (eller
  Enter i et felt) tjekker skemaet. Indsend svar er grå, til der står et tal i
  hvert felt.
* **Bliv på spørgsmålet:** efter et rigtigt svar bliver kortet stående, svaret
  bliver grønt, forklaringen står under svarene, og Næste står, hvor Indsend
  svar stod. Har opgaven en del mere (et forsøg og så et spørgsmål), står der
  Næste, og spørgsmålet kommer først, når eleven trykker. Rosen står aldrig
  under det næste spørgsmål. Kortets grønne knap går altid fremad.
* **Pladsen:** scenen begynder under den plads, kortet har fået (`ZONE` i
  `js/fane.js`: 212 px, 176 px på en lav skærm og 200 px på en lav, smal skærm).
  For at kortet kan være der, er nogle svar og forklaringer gjort kortere
  (fx "Ens metaller holder lige godt på elektronerne"), og tre spørgsmål har
  mistet en indledende sætning.

Teorien ligger bag knappen Teori, rundvisningen bag `?`.

Molekylenavnene (6. nov. 2026): stoffet O₂ hedder dioxygen overalt i den
synlige tekst (kontakten Dioxygen, "Vand og dioxygen", "Dioxygen optager
elektroner", "luft uden dioxygen", "dioxygenmolekyle"), og N₂ hedder
dinitrogen. Ordet ilt er ikke brugt mere. Grundstofnavnene bliver, hvor
atomerne menes ("Tæl O-atomerne", "NaCl består af natrium og chlor", svaret
"Salt indeholder oxygen").

Lithium (7. nov. 2026): spændingsrækken i panelet og i teorien begynder med
lithium efter brugerens ønske ("gælder alle steder"), som i bogen: Li K Ca Na
Mg Al Zn Fe Ni Sn Pb H Cu Ag Hg Pt Au (`K.RAEKKE` i `js/kemi.js`). Rækken i
panelet har derfor 17 kolonner (`.rk` i `css/stil.css`), og i det smalle panel
under 1320 px er skriften og mellemrummet lidt mindre, så Mg, Na og Hg kan være
i deres felt. Lithium er kun med i rækken; metallerne i forsøgene er de samme.

Påskeæg: et klik på vandpytten under det utætte rør og et klik på fisken
under skibet.

## Opgavelisten (21. nov. 2026)

Listerne på alle tre faner låser titlerne op i takt (`aabenOpgave` i `js/fane.js`): de kommende opgaver er et nummer med en grå streg og kan ikke klikkes.
En opgave åbner, når alle før den er løst (Vis svaret tæller), når den er løst før, eller når eleven har været der; selvtesten afsnit 11 tjekker det.

## Forenklinger

* **Farten er valgt, retningen er regnet.** Hvem der afgiver elektroner til
  hvem, følger af E° (Databogen, samme tal som sc8.1). Farten ved samlingen
  er rørets egen fart plus 0,0455 mm pr. år plus 0,025 mm pr. år pr. volt
  forskel. Sidder kobberrøret først, kommer der 0,16 mm pr. år pr. volt
  oveni fra kobberionerne. Væggen er 2,5 mm. I virkeligheden afhænger farten
  også af arealerne, vandet og belægningerne.
* **Forholdet 1 : 2 : 4.** Tallene er valgt, så kobber først giver hul efter
  10 år, jern først efter 20 år, og jern alene ville holde ca. 40 år (halvt
  tæret efter de 20). Det svarer til det grove skøn for drikkevand: en
  fjerdedel, det halve og 1. Rækkefølgen er sikker, årstallene er ikke.
* **Kun kobber giver ioner med vandet.** Jernioner bliver til rust, før de
  når frem, og zink er det mindst ædle af de tre. Derfor er rækkefølgen lige
  meget for zink og jern. Kobberionerne virker med samme rækkevidde som
  samlingen; i virkeligheden sætter de sig længere nede ad røret.
* **Rørenes længde er ikke med.** I drikkevand når virkningen fra samlingen
  kun få centimeter, så 2 m og 4 m rør giver næsten samme tid til hul.
* **Det ædle rør er helt beskyttet** i modellen, og kobberrørets væg tegnes
  ikke tyndere: kobber alene holder 3 til 5 gange så længe som jern, og det
  kan ikke ses på 20 år. Jern alene ruster 0,06 mm pr. år, zink 0,02.
* **Aluminium er ikke med.** Oxidlaget gør, at det i praksis opfører sig
  mere ædelt, end pladsen i spændingsrækken siger (i havvand er zink mindre
  ædelt end aluminium).
* **Bronze regnes som kobber**, og skroget er umalet jern. Rigtige skibe er
  malede, og rusten begynder, hvor malingen er skadet. 12 procentpoint rust
  pr. år er valgt, så tre år kan ses.
* **Klodsernes levetid** er 26 % pr. år pr. volt op til kobber: zink tre et
  halvt år, magnesium knap halvandet. Rækkefølgen passer med praksis
  (magnesium bruges for hurtigt i havvand), tallene er valgt.
* **Elektroner og ioner på skibet** er tegnet i overstørrelse oven på skibet.
* **Dråben:** jernet opløses midt under dråben og dioxygenet optager elektronerne
  ved kanten, hvor den lettest når ind (dråbeforsøget). Vandmolekylerne er
  ikke tegnet enkeltvis.
* **Rust skrives FeO(OH)**, jern(III)oxidhydroxid. Fe₂O₃·H₂O er det samme
  skrevet på en anden måde. Vejen fra Fe²⁺ til rust er ét skema.
* **Salt:** tre gange så hurtigt er valgt, så forskellen kan ses. At chlorid
  også nedbryder beskyttende lag, er ikke med.
* **Uden dioxygen** er luften ren dinitrogen. **Uden vand** sker der intet: at jern
  reagerer med dioxygen ved høj temperatur, ejer `sc5.8`.

## Filer

```
index.html          toplinje, de tre faner, teori og rundvisning
css/stil.css        grundlaget fra sc1.4 og sb4.4 og nederst tidsknappen,
                    kontakterne, metalvalget, tavlen og spændingsrækken.
                    NB: decimaltal med PUNKTUM i CSS
js/kerne.js         NK-navnerum, tekst og lærred (som sc1.4)
js/kemi.js          modellen: metallerne og E°, rørene (K.roerpar, K.tab, K.ionDel),
                    skibet (K.sejl), rusten (K.rustFart) og skemaerne
js/data.js          målene på de tre faner, beskederne og D.skemaFejl
js/mikro.js         partikelbilledet: gitteret, vandet, elektronerne,
                    ionerne, O₂, rusten og kobberionerne fra det første rør
                    (luppen på fane 1, scenen på fane 3)
js/tegning.js       farver, mærkater, zoomrammen og spændingsrækken til panelet
js/fane.js          det fælles: listen, opgavernes dele, papirkortet, Indsend
                    svar, hintknappen, låsen under gættet, musen
js/sim_roer.js      fane 1
js/sim_skib.js      fane 2
js/sim_rust.js      fane 3
js/rundvisning.js   rundvisningen bag ?
js/app.js           faneskift, tastatur og tegneløkken
_selvtest.html      udviklerværktøj, se nedenfor
```

Et nyt metal er én linje i `K.METAL` (E°, farve, egen fart) og et navn i
`K.ROER.metaller` eller `K.SKIB.klodser`. Farterne står i `K.ROER`, `K.SKIB`
og `K.RUST`. Et mål er én post i `D.R_MAAL`, `D.S_MAAL` eller `D.J_MAAL`.

## Genveje

<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> fane · <kbd>Enter</kbd> indsend svar,
næste, lad tiden gå eller sejl et år · <kbd>R</kbd> forfra · <kbd>H</kbd> rundvisning ·
<kbd>T</kbd> teori · <kbd>Esc</kbd> luk. Direkte links: `#roerene`, `#skibet`
og `#rusten`.

## Selvtest

`_selvtest.html` skal åbnes gennem en lokal server med `animationer/` som rod.
Den tjekker spændingsrækken, tallene for rørene (også de to rækkefølger og
kobberionerne i luppen) og skibet, at de fire skemaer
er afstemt i atomer og ladning, at partikelbilledet følger skemaerne (afgivne
elektroner = optagne, 4 OH⁻ pr. O₂, rust fire ad gangen), at jern kun ruster
med både vand og dioxygen og tre gange så hurtigt med salt, alle 17 opgaver
(selv, med forkerte svar og med Vis svaret), at en klods kan trækkes ned på
skroget, sproget og layoutet fra 1100 × 700 til 1600 × 950. Papirkortet (6.
nov. 2026): kortet står i scenen og ikke i panelet, ingen statuslinje, Indsend
svar er grå uden valg, et valg bedømmer ikke af sig selv, tiden løser ikke en
opgave, forsøget er låst under gættet, rigtigt svar bliver på spørgsmålet med
Næste samme sted, forfra står i panelet, rundvisningen peger på ting, der
findes, og kortet holder sig i sin plads i alle dele af alle opgaver i 1100 ×
700, 1300 × 760, 1366 × 700, 1400 × 860 og 1600 × 950. Den tjekker også, at
rækken er bogens med lithium først. Sidst kørt 7. november 2026: ALT OK (169
påstande). Påstanden "der er stadig tre kobberioner i vandet"
fejler af og til (en kobberion i et tæret hul i væggen); modellen er ikke
ændret.

## Menuen

Lagt i menuen 3. oktober 2026 efter brugerens bestilling:

* `kemi-c-filer/samling_c8.html`: knap 6, `data-emne="c8.6"`, titel
  "Korrosion".
* `FEEDBACK_EMNER` i `samling_alt.html`: `{ nr: 6, navn: 'Korrosion' }`
  under C8.
* Rækken i `../README.md`.

Et gammelt link med `?emne=c8.6` (kopieret før 26. september 2026) gik til
Jern i ståluld og går nu til Korrosion.
