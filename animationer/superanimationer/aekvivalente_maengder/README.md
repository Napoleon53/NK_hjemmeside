# sc5.5 Ækvivalente mængder

Superanimation om ækvivalente mængder: koefficienterne i et afstemt
reaktionsskema er forholdet mellem stofmængderne. Åbn `index.html`. Mappen
henter kun filer inde fra sig selv, bortset fra Kemichael
(`../../v2/kemichael/kemichael.js` og de fælles filer i `../kemichael/`). Ingen `fetch` og ingen moduler, så den
virker fra harddisken.

## Figurrunde 4. dec. 2026: ChatGPT-figurer (R27)

Niels om de tegnede figurer: "billige og trælse". Pølsevognen på fane 1 og kammeret og kasserne på fane 2 er nu detaljerede ChatGPT-figurer (lavet med `codex exec`) i rolig lærebogsstil. Opgaver, tekster, layout og klikfelter er uændrede. Den gamle SVG tegnes stadig, til billedet er hentet. Papirsedlerne (opskriften, ordren og reaktionsskemaet), tallene, dampen, de færdige hotdogs og burgere og molekylerne tegnes stadig af koden.

| Figur i `bil/` | Bruges |
|---|---|
| `gryde`, `kurv`, `kurv_bolle`, `stegeplade`, `ostepakke` | beholderne på disken (`Tg.beholder`); billedet passes ind i den gamle figurs kasse med bunden på disken. Bollerne bruger `kurv_bolle` (`js/sim_hotdog.js`) |
| `agurkglas` | agurkeglasset: lagen og skiverne tegnes først inde i glasset, så glasset ovenpå; etiketten "Agurker" skrives af koden. Et tomt glas (ordre 2) er helt tomt, også uden lage |
| `braet` | brættet, tegnet i ni stykker, så hjørnerne ikke strækkes, når brættet er bredt |
| `klokke` | klokken; den hopper og lyser som før |
| `poelse`, `broed`, `agurk`, `bolle`, `boef`, `ost` | de små ting på brættet og i opskriften (`Tg.ting`), skåret ud af ét billede (`ting.png`) |
| `kammer` | reaktionskammeret på fane 2: glaskasse på metalsokkel; Start-knappen tegnes af koden på soklen |
| `kasse` | de to kasser med molekyler; kassen strækkes på højden, og forkanten tegnes igen oven på molekylerne, så de ligger i kassen. Formlen på skiltet skrives af koden |

Prompter, originaler og `vaerktoej/proces.py` ligger i `~/NK_Undervisning/animationsforslag/sc5.5-figurer/`. Et nyt billede skal skrives på listen `BILLEDER` i `js/sprites.js`. Billederne hentes med `?v=18dec` (før `?v=4dec2`); skift det, hvis et billede får nyt indhold under samme navn.

**Tal, der binder koden til billederne** (`FIG` i `js/tegning.js`, målt af `proces.py`):

* `braet.kant`: hjørnerne og kanten er 0,07 af billedets højde.
* `agurkglas`: glassets indre går fra 0,074 til 0,924 af bredden og fra 0,147 til 0,905 af højden.
* `kammer.sokkel`: soklen begynder ved 0,84 af højden; billedet fylder den gamle figurs kasse.
* `kasse`: forkanten er 0,135 af højden; stykket fra 0,3 til 0,9 strækkes, resten bevarer formen.
* `hoejde.poelse`: pølsen tegnes 0,21 af bredden høj (de andre ting har billedets eget forhold).

Selvtest ALT OK (198 påstande) før og efter.

## Bestillingen

1. **Pointen:** koefficienterne i et afstemt reaktionsskema er forholdet
   mellem stofmængderne, der reagerer og dannes. Kender man én stofmængde,
   kender man dem alle.
2. **Afløser** `kemi-c-filer/c5.4_opgaver_ækvivalente_mængder.html`. Med fra
   den gamle: hotdogopskriften (1 pølse + 1 brød + 2 agurker ⟶ 1 hotdog) og
   dens fire spørgsmål, de fire reaktioner (vand, ammoniak, methan og
   propan) med skiftende kendt stof, felterne under formlerne, det grønne
   felt for den kendte stofmængde og afstemningen først (nu kun på Svær).
   Ud: pointtavlen, velkomst- og overgangskortene, de tilfældige prikker i
   baggrunden og hjælpepanelet i siden (afløst af hint på knappen og teorien).
3. **Naboerne:** `c1.4` ejer afstemning, `c5.3` regningen mellem masse og
   stofmængde og `c5.5` skemaet med masser og den begrænsende mængde i kemi.
   Her regnes kun i mol. `sc5.2` ejer, at 1 mol er et antal. Brugerens valg
   (24. sept. 2026): tre faner, afstemning kun på Svær, eleven skriver kun
   tallet, og beregningen står bagefter. 25. sept. 2026 bad brugeren om
   den begrænsende ingrediens og overskud i hotdogdelen og om et eksempel
   med skævere tal (dobbeltburgeren); i kemi ejer c5.5 stadig begreberne.
4. **Loftet:** 3 faner, 4 reaktioner og 8 stoffer. Fane 1: 2 opskrifter med
   3 beholdere hver, højst 12 af hver ting på brættet (også i opgaverne, så
   alt kan ses), 10 ordrer. Fane 2: 2 kasser, højst 16
   figurer i kammeret, 5 mål. Fane 3: 12 opgaver i 3 niveauer.
5. **Layoutet:** scene plus panel, som `sc5.1` og `sc5.2`.

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Pølsevognen | lægger ingredienserne på brættet og ringer med klokken; regner, hvor meget der skal bruges; finder det begrænsende, antallet og overskuddet | en opskrift har et fast forhold, og det, der slipper op først, bestemmer, hvor mange man kan lave |
| 2 | Molekylerne | fylder et reaktionskammer med molekyler og trykker Start; fra opgave 4 er hver figur 1 mol | koefficienterne tæller molekyler, og derfor også mol |
| 3 | Tavlen | skriver stofmængderne under formlerne; på Svær først koefficienterne; ekstraopgaver med den begrænsende faktor | n(X) = k<sub>X</sub>/k<sub>K</sub> · n(K) |

**Pølsevognen.** Opskriften hænger på væggen med tegninger af tingene:
først 1 pølse + 1 brød + 2 agurkeskiver ⟶ 1 hotdog, senere 1 bolle + 2
bøffer + 3 skiver ost ⟶ 1 dobbeltburger. Beholderne står lige under deres
ting på opskriften. Eleven klikker på en beholder (eller trækker en ting hen på
skærebrættet; et klik på en ting på brættet lægger den tilbage) og ringer med
klokken. Indtil eleven har lagt noget på brættet i en ordre, står der en gul
ramme om beholderne og en boble med "Klik". Så samles retterne på bakken efter
opskriften. Det, der ikke passer, bliver liggende med en orange ramme og
mærkaten "overskud". Passer det ikke med ordren, sender kunden dem tilbage.
Brættet har plads til 12 af hver ting, og tingene pakkes i 1-3 rækker, så de
aldrig ligger oven i hinanden; alle ordrer holder sig under 12.

Otte ordrer i tre slags (ti indtil 18. dec. 2026). *På brættet*: 2 hotdogs,
så mange som 6 agurkeskiver rækker til (glasset er tomt) og 2 dobbeltburgere.
*Hvor meget*: 6 hotdogs; kortet spørger om én ting ad gangen ("Hvor mange pølser
skal du bruge til 6 hotdogs?") med feltet på kortet, og brættet fyldes og
serverer. *Begrænsende*: 10/10/10 (den gamles spørgsmål; her kommer
begreberne), 8 pølser/10 brød/12 skiver (færrest pølser, men agurkerne
slipper op), 5 boller/8 bøffer/9 skiver ost (flest skiver ost, men de slipper
op) og 6/7/12, hvor også den begrænsende har rest (1 bøf er ikke nok til en
burger mere). I de begrænsende vælger eleven først ingrediensen (svarene på
papirkortet eller et klik på rækken på brættet) og trykker på Indsend svar, og
rækken markeres "begrænsende". Så skriver eleven antallet og overskuddet i
feltet på kortet, og brættet serverer. Et forkert valg får at vide, hvor langt
ingrediensen rækker ("Der er færrest pølser, men de rækker til 8 hotdogs").
Kortet Ordrerne springer til hotdogs, burgere eller frit valg med begge
opskrifter.

**Molekylerne.** Skiltet viser reaktionsskemaet med lige så mange figurer
under hver formel, som koefficienten siger. Eleven trækker figurer fra
kasserne ind i kammeret og trykker Start. Så reagerer de i hele sæt: i hvert
sæt samles molekylerne, atomerne flytter hen til produkterne, og produkterne
flyver videre. Det, der ikke passer ind i et helt sæt, får en orange ring.
Er der ikke nok til ét sæt, sker der intet, og beskeden siger, hvad skemaet
kræver. Tabellen i panelet viser før og efter. Fra opgave 4 er hver figur en
pose med 1 mol, og plakaten skifter fra "1 figur = 1 molekyle" til "1 figur =
1 mol = 6,02 · 10²³ molekyler". Opgaverne (i koden `D.MAAL`; eleven ser ordet
opgave fra 18. dec. 2026): 2 H₂O, 6 H₂O, 4 NH₃ ud fra 2 N₂, 4 mol H₂O og 2 mol
methan brændt uden rester. Bagefter er der frit valg af
reaktion og enhed.

**Tavlen.** Reaktionsskemaet står på en tavle. Under hver formel er en søjle:
koefficienten er en stiplet stabel af blokke, og stofmængden er fyldet i
samme målestok. Den kendte stofmængde (den grønne boks) fylder netop sine
blokke. Et rigtigt svar fylder også netop sine blokke og bliver blåt; et
forkert svar står rødt og er for højt eller for lavt, så den omvendte brøk
ses som en søjle, der er fire gange for høj. Hintet giver brøken og hvad én
blok er ("1 blok = 1,5 mol"). Svarene står bagefter som pæne beregninger i
panelet: n(O₂) = ½ · n(H₂) = ½ · 3,0 mol = 1,5 mol. Tre niveauer: *Let* (hele
tal), *Middel* (decimaltal og kendte produkter) og *Svær* (skemaet står uden
koefficienter, og eleven afstemmer det først). En opgave, der er løst uden
at se svaret, får en stjerne.

**Ekstraopgaverne på tavlen** (18. dec. 2026, `js/regn_ekstra.js`, R14) låses
op, når de tolv opgaver er løst; Næste opgave efter den tolvte går dertil. Tre
opgaver med den begrænsende faktor i kemi: bogens eksempel 4,0 mol H₂ + 3,0 mol
O₂, 1,5 mol N₂ + 6,0 mol H₂ og 5,0 mol H₂ + 2,0 mol O₂ (`D.BEGR_OPGAVER`), så
H₂, N₂ og O₂ hver er den begrænsende faktor én gang. Tre trin på kortet: "Hvad
er den begrænsende faktor?" (to knapper med formlerne), "Hvor stor en
stofmængde H₂O dannes der?" (feltet "Der dannes __ mol H₂O") og "Hvor stor en
stofmængde O₂ bliver der tilovers?". Begge kendte stofmængder står i grønne
bokse og produktet i en boks med "?". Når den begrænsende faktor er fundet,
fyldes reaktanternes søjler i samme målestok: den begrænsende fylder netop
sine blokke (mærkaten "begrænsende faktor"), og den anden når over sine, og
den del er orange ("overskud", til sidst "tilovers: 1,0 mol"). Søjlerne er
tomme før, ellers ville de røbe svaret. Konklusionen har bogens ord:
"Dihydrogen er den begrænsende faktor, og der dannes 4,0 mol vand. Dioxygen er
i overskud, og der bliver 1,0 mol tilovers." Beregningerne står i panelet som
i bogen ("4,0 mol H₂ skal bruge n(O₂) = 1/2 · 4,0 mol = 2,0 mol. Der er 3,0 mol
O₂, men der bruges kun 2,0 mol, så H₂ er den begrænsende faktor."). De gemmes
som "e0"-"e2" under samme nøgle som tavlens opgaver.

**Kemichael** har ingen præsentation længere (taget ud ved den lette gennemgang
18. dec. 2026, se nederst). Han kommer kun ind af sig selv, når en hel fane er klaret (brugerens
regel 4. nov. 2026), én gang: efter alle otte ordrer ("Du har lavet alle otte
ordrer. Opskriften holder, også når noget slipper op."), efter alle fem
opgaver med molekyler ("Du har løst alle fem opgaver. Opskriften er den samme
for molekyler og for mol.") og efter alle tolv opgaver på tavlen ("Du har løst alle tolv opgaver
på tavlen. Jeg skriver det ind i regnskabet."). Rosen efter hvert niveau på
tavlen er fjernet. Kaffekoppen på disken og bordet er det fælles påskeæg.
**Påskeæg:** ringer eleven med lutter agurker på brættet, kommer Kemichael én
gang pr. besøg: "Der ligger kun agurker på brættet. Det er en salat og ikke en
hotdog."

Direkte links: `index.html#molekyler` og `index.html#regn`.

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning ·
<kbd>R</kbd> tøm brættet, kammeret eller opgaven · <kbd>Enter</kbd> ring med
klokken, Start eller næste · <kbd>Esc</kbd> luk eller send Kemichael ud.

### Det nye i forhold til den gamle animation

* **Pølsevognen er en scene**, ikke et flervalg. Eleven bygger retterne og
  ser overskuddet, før der skal regnes. Den begrænsende ingrediens og
  overskuddet er kommet til, og dobbeltburgeren har skævere tal (1 : 2 : 3).
  Festivalen med 40 hotdogs er taget ud, fordi den ikke kunne ses.
* **Partikelniveauet er nyt og regnet af modellen.** Den gamle havde prikker,
  der flød rundt i baggrunden uden at vise noget. Nu reagerer molekylerne i
  hele sæt, atomerne bevares, og resterne ses.
* **Springet til mol vises**: samme opskrift, men hver figur er 1 mol.
* **Søjlerne på tavlen** viser forholdet, så et forkert svar har en synlig
  konsekvens.
* **Afstemningen er kun på Svær** (c1.4 ejer den). Beskeden tæller atomerne:
  "Der er 8 H til venstre og 6 H til højre."
* **Fejlbeskederne kender fejlene:** brøken vendt om, den kendte stofmængde
  skrevet af, kun ganget eller kun divideret, koefficienten i stedet for
  stofmængden, et andet stofs svar og kommaet.
* **Ti ordrer ved pølsevognen og tolv opgaver på tavlen** i stedet for fire og otte, heraf tre, hvor et produkt er kendt.
* **Hjælpen er én knap:** Giv hint, så Vis svaret. Pointtavlen er væk.

## Papirkortet (6. nov. 2026)

Alle tre faner har ét lyst papirkort øverst i midten af scenen (`js/kort.js`,
samme fil som i sc5.2, og `../faelles/papirkort.css/js`). Opgavekortene i
panelet og statuslinjen nederst er fjernet. Kortet har opgaven med en etiket
("Ordre 4 af 8", "Opgave 1 af 5", "Svær, opgave 2 af 4"), linjen med næste
skridt, fejl og hint, Giv hint (gul kant, derefter Vis svaret) og Indsend svar
(grå, til der er noget at sende). Et rigtigt svar lægger ikke kortet om: ordren,
målet eller opgaven bliver stående med forklaringen, og Næste står, hvor
Indsend svar stod.

- Pølsevognen: Indsend svar ringer med klokken (brættet sendes ind), sender
  feltet på kortet ind (Enter virker også) eller sender valget af den
  begrænsende faktor. Valget står som svar på kortet; et klik på kortet
  eller på en række på brættet vælger kun. Feltet står på kortet under
  spørgsmålet, ét ad gangen (fra 18. dec. 2026; før stod felterne i panelet).
  Mens der regnes, er brættet låst, og kortet blinker.
- Molekylerne: Indsend svar sætter reaktionen i gang og bedømmer den (samme
  som Start på kammeret). Start opgaverne forfra står i panelet under frit valg.
- Tavlen: felterne bliver på tavlen; Enter eller Indsend svar sender feltet
  (eller koefficienterne) ind. Regn opgaven igen står i panelet, når en løst
  opgave vises.

Skiltene, bonen, plakaten og tavlen begynder under kortet (`kortZone` i hver
sim). Selvtesten tjekker kortet i scenen, Indsend svar grå og klar, at et valg
ikke bedømmer, Næste samme sted og kortZone ved 1400 × 860 og 1280 × 640.
Molekylnavnene var allerede dihydrogen, dioxygen og dinitrogen; synlig tekst
bruger ellers kun formler.

## Filer

```
index.html          markup for de tre faner, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc5.2's). NB: decimaltal med PUNKTUM i CSS
sprites/            pølsen, brødet, agurkeskiven, bollen, bøffen og osten set oppefra,
                    gryden, kurven, glasset, stegepladen, osten på bræt, klokken og
                    reaktionskammeret (egne tegninger)
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred, tal (som sc5.2)
js/data.js          stofferne og deres atomer, reaktionerne, ordrerne, målene, opgaverne,
                    hints til afstemningen og replikkerne
js/tjek.js          tjek af antal, koefficienter og stofmængder; beskederne ved fejl
js/sprites.js       indlæser SVG-filerne; MAAL har koordinaterne i dem
js/tegning.js       rummet, opskriften, bonen, disken, tingene og hotdoggen, molekylerne,
                    poserne med 1 mol, kasserne, kammeret, skiltet, plakaten, tavlen og søjlerne
js/kort.js          papirkortet øverst i scenen (NK.SceneKort, samme fil som i sc5.2)
js/sim_hotdog.js    fane 1 (pølsevognen)
js/sim_molekyler.js fane 2
js/sim_regn.js      fane 3
js/regn_ekstra.js   fane 3: ekstraopgaverne med den begrænsende faktor
js/laerer.js        Kemichael på alle tre faner og påskeægget (præsentationen er den
                    fælles i ../kemichael/praesentation.js)
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, teorien, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
_sprites.html       udviklerværktøj: viser tegningerne alene
```

## At rette i den

**Reaktionerne** står i `R` i `js/data.js` som venstre og højre side med
koefficienter. **Stofferne** står i `D.STOFFER` med atomerne som
`[grundstof, x, y]`; antallet af atomer regnes ud derfra, og selvtesten
tjekker, at det passer med formlen. **Opskrifterne** står i `D.OPSKRIFTER`
og **ordrerne** i `D.ORDRER` (slags "disk", "tal" eller "begr"; det
begrænsende, antallet og overskuddet regnes ud; højst 12 af hver ting),
**målene** på fane 2 i `D.MAAL` (`krav` er det, der skal dannes) og
**opgaverne** i `D.OPGAVER` som `[niveau, reaktion, kendt stof, stofmængde]`
og **ekstraopgaverne** i `D.BEGR_OPGAVER` som `[reaktion, n(første reaktant),
n(anden reaktant)]` (den begrænsende faktor, produktet og det, der bliver
tilovers, regnes ud).
Svarene regnes ud og får lige så mange betydende cifre som den kendte
stofmængde. **Hintet til afstemningen** står i `D.AFSTEM_HINT`.

**Fejlbeskederne** står i `js/tjek.js`. En stofmængde godkendes, når den
højst er 1 % fra facit.

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at skemaerne er
afstemt med de mindste hele tal, at molekylerne har de atomer, formlen siger,
at de 12 opgaver og de fire med den begrænsende har de svar, der står i facit,
at ingen ordre bruger over 12 af en ting, at 11 typiske fejl i stofmængden og
25 ved pølsevognen giver den rigtige besked, at ekstraopgaverne kan løses, at sproget holder reglerne, at
alle tre faner kan gennemføres (fane 1 og 2 også med musen), at 12 af hver
ting ligger på brættet uden at røre hinanden, at atomerne i kammeret er de
samme før og efter reaktionen, at
Kemichael kun kommer ind af sig selv, når en hel fane er klaret, at
præsentationen virker på alle faner (den fælles test
`NK.Praesentation.selvtest`), og at layoutet holder fra 520 × 380 til
1500 × 900. Den kræver en lokal server eller Chrome med
`--allow-file-access-from-files`. Den lægger elevens gemte fremskridt tilbage
bagefter. Sidst kørt 6. november 2026: ALT OK (198 påstande, med papirkortet).

## Forenklinger

* Molekylerne er kuglemodeller i 2D med de sædvanlige farver (H hvid, C sort,
  N blå, O rød). Størrelser og vinkler er skematiske.
* I kammeret reagerer alle hele sæt fuldstændigt og på én gang. Der er ingen
  hastighed, ligevægt eller aktiveringsenergi; det hører til andre emner.
* Posen med 1 mol viser fem molekyler, men står for 6,02 · 10²³.
* Den begrænsende og overskuddet kommer kun ved pølsevognen, i hverdagsform.
  I kemi ejer c5.5 begreberne, så kammeret kalder resten overskud uden at
  regne på den begrænsende reaktant.
* Afstemning godkendes kun med de mindste hele tal.
* Svarene har samme antal betydende cifre som den kendte stofmængde, men
  c5.10 ejer betydende cifre, så et svar med færre cifre godkendes også.

## Tilbuddet om præsentationen (taget ud 18. dec. 2026)

Start præsentation og Nej tak, `D.INTRO_*`, den fælles
`../kemichael/praesentation.js` og `.css` og genvejen K er taget ud ved den
lette gennemgang (se nederst).

## I menuen

I menuen fra 26. sept. 2026 som c5.4 i `kemi-c-filer/samling_c5.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c5.4_opgaver_ækvivalente_mængder_oldversion.html`.

## Let gennemgang 18. dec. 2026

Efter REGELSAET.md ("Den lette gennemgang"; fanerne, pølsevognen, kammeret,
tavlen, påskeægget og Kemichaels besøg, når en hel fane er klaret, er
uændrede). Bygget i en kopi i scratchpad.

* **Præsentationen er taget ud** (R25): Start præsentation og Nej tak,
  `D.INTRO_*`, `praesentation.js` og `.css`, `NK.Praesentation.kobl` i hver
  `sim_*.js`, `NK.Praesentation.trin` og `introFelt` i `js/laerer.js` og
  genvejen K. Fanerne begynder i ordre 1, mål 1 og opgave 1.
* **Stort spørgsmål og stor handling** (R6): `body.stort`. Handlingen står
  halvfed på sin egen linje som et spørgsmål (`handling` i `NK.SceneKort.vis`,
  `js/kort.js`): "Læg det, der skal bruges, på brættet, og ring med klokken."
  og "Lav 2 vandmolekyler, så der ikke bliver noget tilovers."
* **Kortet følger trinnet ved den begrænsende faktor.** Før stod "Hvor mange
  hotdogs kan du lave?" også, mens eleven skrev overskuddet. Nu spørger kortet
  om det, feltet spørger om: først "Hvad slipper op først, ...?", så "Hvor
  mange hotdogs kan du lave af ...?" og så "Hvor mange pølser bliver der
  tilovers, når du laver 5 hotdogs?" (`D.ordreTekst` i `js/data.js`).
* **Panelet røbede svaret** (R13): rækkerne med overskud stod fremme fra
  start, og den ingrediens, der ikke havde en række, var den begrænsende.
  Nu kom en række først frem, når eleven nåede til den (afløst samme aften:
  feltet står nu på kortet, ét ad gangen).
* **✓ Rigtigt efter hvert svar** (R10): på hele ordren, målet og opgaven
  (`bliv` med mærket Rigtigt) og på hvert trin og felt med udregningen bagefter
  (`.sk-bund.god .b-maerke` sidst i `css/stil.css`).
* **Bogens ord** (R7, R28, C 5.4): "den begrænsende faktor" i stedet for "den
  begrænsende ingrediens", "overskud" og "tilovers"; tavlen spørger "Hvor
  store stofmængder af H₂ og H₂O er ækvivalente med 2,0 mol O₂?" og slutter med
  "Stofmængderne står i forholdet 2 : 1 : 2 ligesom koefficienterne, så de er
  ækvivalente." Teorien har fået bogens definition af ækvivalente mængder.
* **Ingen skråstreg som division**: "2/1" og "10/2" på kortet får vandret
  brøkstreg (`fast` i `js/kort.js`), og hint og svar på pølsevognen er skrevet
  om ("10 agurkeskiver rækker til 10/2 = 5 hotdogs").
* **Tre skærmstørrelser** (R3): `../faelles/skala.js` med `data-h="690"` som i
  `stofmaengde`; lærredet og musen deles med `NK_SKALA` (`js/kerne.js`), og
  rundvisningen også. På en stor skærm vokser tavlens blokke (op til 96 px) og
  formler (op til 52 px), så tavlen ikke har et stort tomt hul; den rigtige
  søjle fylder højst halvdelen af højden, og intet bliver mindre end før.
* **Fejl rettet**: en løst opgave, der vises igen på tavlen, havde tomme søjler.
* **Roen** (R23): molekylerne i kammeret bevæger sig ca. 40 px/s uden rysten
  (målt med 16 poser i kammeret). Intet er ændret.
* Ingen nye figurer: gryden, kurven, glasset, brættet, kammeret og kasserne er
  fra figurrunden 4. dec. 2026.

**Afvigelser, der stod tilbage** (rettet samme aften, se næste afsnit):
felterne på pølsevognen stod i panelet (R1), og den begrænsende faktor blev
kun regnet ved pølsevognen. Tavlens beregninger står stadig i panelet.
"Naboerne" ovenfor er fra før, bogen flyttede den begrænsende faktor ind i 5.4.

Selvtest ALT OK med nye påstande (ingen præsentation, `body.stort`, panelets
trin, kortets spørgsmål pr. trin, ✓ Rigtigt, brøkstreg, blokkene på en stor
skærm, fyldte søjler i en løst opgave). Start med gemte, færdige og ødelagte
fremskridt er prøvet uden fejl.

## Niels' rettelser 18. dec. 2026

Niels sagde ja til de tre spørgsmål efter den lette gennemgang og havde fire
punkter mere. Bygget i kopien, selvtest ALT OK. **Godkendt 18. dec. 2026**
(Niels: "Ja det er fint. Den er godtkendt").

* **Felterne på kortet** (R1): pølsevognens felter står på kortet under
  spørgsmålet, ét ad gangen (`felt` i `NK.SceneKort.vis`, `js/kort.js`; Enter i
  feltet er Indsend svar). Panelets kort Dine svar er væk; i frit valg står
  kortet Opskrift med valget af hotdog eller dobbeltburger.
* **Den begrænsende faktor i kemi**: tre ekstraopgaver på tavlen (se
  "Ekstraopgaverne på tavlen" ovenfor).
* **"Den begrænsende faktor"** også ved pølsevognen (var allerede rettet).
* **Otte ordrer i stedet for ti** ("10 er lige i overkanten"): 12 pølser, 5 brød
  og 12 agurkeskiver (det, der er færrest af, slipper op, så den lærte intet
  nyt) og 4 dobbeltburgere med felter (som ordre 3) er taget ud. Fælderne er
  tilbage. Gemt fremskridt fra før oversættes (`v: 2` i hukommelsen).
* **Tydeligt, hvor man klikker**: beholderne står lige under deres ting på
  opskriften (`pladser` fra `Tg.opskrift`); på en stor skærm rykker opskriften
  ned over dem. En gul ramme om beholderne og boblen "Klik" (som i
  `../faelles/opgavemotor.js`) står, til eleven har lagt noget på brættet i
  ordren; et klik på boblen eller i rammen tæller som et klik på en beholder
  (R20). Pilen fra gryden til brættet er væk.
* **Nye agurker** ("Agurkerne er lidt grimme"): en frisk agurkeskive i stedet
  for den syltede og et fyldt agurkglas (`bil/agurkglas_fuld.webp`, tegnes ved
  6 skiver eller flere; ellers det tomme glas med skiverne). ChatGPT via Codex;
  prompter og originaler i `~/NK_Undervisning/animationsforslag/sc5.5-figurer/`
  (`*_18dec`). Billederne hentes nu med `?v=18dec`.
* **Opgave, ikke mål** på fane 2: "Opgave 1 af 5", "Næste opgave", "Start
  opgaverne forfra" og "Der skal laves 4 H₂O".
