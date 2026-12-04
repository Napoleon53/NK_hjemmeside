# sc8.2 Spændingsrækken

Mappen fik nyt nummer 13. nov. 2026, da Redoxreaktioner blev knap 1 i C8 (nummeret er knappens plads i panelet; se superanimationernes README).

Superanimation om spændingsrækken: et metal afgiver elektroner til ionerne af
et mere ædelt metal. Åbn `index.html`. Mappen henter kun filer inde fra sig
selv, bortset fra Kemichael (`../../v2/kemichael/kemichael.js` og
`../kemichael/superanimation.js`). Ingen `fetch` og ingen moduler, så den
virker fra harddisken.

Det er en superanimation, ikke en superlab-animation. Glassene og stængerne
er en model, eleven prøver af, og fanerne belyser den samme idé fra forsøget
over rækken til forudsigelsen. Der er ingen flasker at hælde fra, intet
affaldsglas, ingen uheld og intet forløb trin for trin: en stang, der kommer
op, er pudset, og glasset har frisk opløsning.

## Bestillingen

1. **Pointen:** et metal reagerer kun med ionerne af et metal, der står til
   højre for det i spændingsrækken. Det uædle metal afgiver elektroner og går
   i opløsning, og ionerne af det ædle optager dem og sætter sig som metal, og
   der afgives lige så mange elektroner, som der optages.
2. **Afløser** `kemi-c-filer/c8.1_eksperiment_spændingsrækken.html`. Med fra
   den gamle: de fem metaller (Mg, Zn, Fe, Cu, Ag) og deres opløsninger, en
   stang, der sænkes ned i et bægerglas, laget af metal på stangen, farven,
   der skifter, luppen med elektronerne, der springer fra stangens atomer til
   ionerne, spørgsmålet om, hvad man så, og afstemningen med koefficienter og
   tilstandsformer. Ud: rækken, der stod færdig i sidepanelet (beskrivelsen
   lovede, at eleven selv opstiller den), rullemenuerne, den låste stang og
   ventetiden, svaret om bobler af kogende vand og den ene afstemning, der
   altid var den samme.
3. **Naboerne:** c8.2 og c8.3 ejer oxidationstallene, c8.4 (`sc8.4_redoxafstemning`)
   afstemningen med oxidationstal, H⁺, OH⁻ og vand, c8.5 permanganatens farver
   og c8.6 jern i ståluld. Her afstemmes kun metal og ion (eller H⁺) ud fra
   ladningerne, uden oxidationstal. c2.x ejer ionerne og saltenes navne.
4. **Loftet:** 3 faner. Fane 1: 5 stænger, 6 glas, 1 lup, et skema med 25
   forsøg, 5 mål. Fane 2: 6 kort og 1 hylde. Fane 3: 1 glas, 1 lup, rækken
   med 15 grundstoffer (14 før 7. nov. 2026, se Lithium nedenfor) og 12
   opgaver, derefter tilfældige par af 8 metaller og 9 opløsninger.
5. **Layoutet:** scene plus panel, som sc7.4. Opgaven står på papirkortet
   øverst i scenen (se Papirkortet nedenfor), og panelet har skemaet eller
   listen over svarene.

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Forsøget | trækker stænger ned i glas, svarer på, hvad man så, og fylder skemaet | nogle par reagerer, andre ikke; i luppen går elektronerne fra metallet til ionerne |
| 2 | Rækken | stiller fem metaller og hydrogen i rækkefølge på en hylde | rækkefølgen følger af, hvem der afgiver elektroner til hvem |
| 3 | Forudsig | svarer ja eller nej, før stangen kommer ned, og afstemmer reaktionen | rækken forudsiger reaktionen, og elektronerne afgør koefficienterne |

**Forsøget.** Fem stænger står i en holder: Mg, Zn, Fe, Cu og Ag. På bordet står
seks glas med Mg²⁺, Zn²⁺, Fe²⁺, Cu²⁺, Ag⁺ og saltsyre (H⁺); skiltet under
glasset har ionen og saltets formel. Eleven trækker en stang ned i et glas, eller
klikker på stangen og så på glasset. Et klik på en stang i et glas sender den
hjem, og en ny stang i et glas sender den gamle hjem. Reagerer parret, sætter
der sig et lag på stangen (brunt kobber, sorte jernkorn, grå krystaller af
sølv), farven skifter (den blå forsvinder, eller væsken bliver blå), eller der
kommer bobler i syren. I syren bliver stangen også tyndere under overfladen
(magnesium hurtigst), fordi metallet går i opløsning, uden at noget sætter sig
på den. Linjen på kortet siger, hvad man ser, uden at navngive stoffet. Luppen viser det valgte glas: stangens atomer i et gitter til højre,
ionerne og tilskuerionerne (SO₄²⁻, NO₃⁻, Cl⁻) til venstre. Hver hændelse er én
gang den afstemte reaktion, fx ét Zn og én Cu²⁺ med to elektroner, eller ét Cu
og to Ag⁺. Reagerer parret ikke, svømmer ionerne hen til stangen og videre.
Efter 1,5 s står forsøget i skemaet (✓ eller –), som fane 2 også bruger.
Kortet øverst i scenen har fem mål: zink i Cu²⁺ (hvad sætter sig?), kobber i Ag⁺ (hvor
kommer den blå farve fra?), sølv i Cu²⁺ (hvad gør ionerne i luppen?), en stang
med bobler i syren (hvad er boblerne?) og resten af skemaet. De forkerte svar er
de typiske: rust, farvet zink, sølvnitrat, der bliver blåt af sig selv, dioxygen og
vanddamp fra kogende syre. Et forkert svar får en forklaring og kan ikke vælges
igen.

**Rækken.** Seks kort ligger blandet på bordet: de fem metaller og hydrogen.
Eleven trækker dem op på en hylde med pladser fra uædel til ædel (et klik sender
et kort op på den første ledige plads og ned igen). Når alle seks står på
hylden, og eleven trykker på Indsend svar, tjekkes rækkefølgen. Er den forkert, bliver to kort ved siden af
hinanden røde, og beskeden forklarer ud fra skemaet, fx "Zink står til højre
for jern. Men zink reagerede med jernionerne, så zink skal stå til venstre."
Hintet viser antallet af flueben i hver række af skemaet. Er rækken rigtig,
kommer den lange spændingsrække frem foroven, og de seks får deres plads i den.

**Forudsig.** Spændingsrækken hænger foroven: Li K Ca Na Mg Al Zn Fe Pb H Cu
Ag Hg Pt Au. Nikkel og tin er taget ud af rækken og opgaverne (brugerens ønske
3. oktober 2026: de bruges sjældent i undervisningen). En stang hænger i et
stativ over et glas. Eleven svarer ja eller
nej, stangen kommer ned, og glasset og luppen viser svaret. Rækken får mærkerne
"stangen" og "ionerne" og en pil med e⁻, når der sker noget. Sker der noget,
vælger eleven de to stoffer, der dannes (de forkerte er stangen og ionen,
som de var, og H som atomer), og afstemmer til sidst med fire tomme felter.
Beskederne siger, hvad der ikke passer: atomerne på hver side, ladningen før og
efter pilen eller tal, der kan forkortes. Et rigtigt svar tæller elektronerne:
"2 Al afgiver 6 e⁻, og 3 Cu²⁺ optager 6 e⁻." De første tolv opgaver går fra 1 : 1
over 1 : 2 og H₂ til 2 : 3 og 3 : 2; bagefter kommer tilfældige par. Listen i
panelet viser de seneste seks og antallet af rigtige gæt i første forsøg.
Reaktionsskemaet med de fire felter står på kortet øverst i scenen (før 6. nov.
2026 i et bredere panel), og Indsend svar sender felterne.

**Kemichael** præsenterer hver fane, når eleven trykker Start præsentation.
Præsentationen går ét trin ad gangen (brugerens ønske 3. oktober 2026, reglerne
står i `../kemichael/README.md`): han siger én ting, peger, og det, han peger
på, får en gul ramme, der blinker. Han bliver stående, til eleven trykker
Næste i taleboblen (Enter og pil til højre gør det samme), og han går aldrig
videre af sig selv. Linjerne siger kun, hvad fanen træner, og hvordan tingene
bruges, i hele sætninger og uden vittigheder: seks på fane 1, fem på fane 2 og
seks på fane 3 (`D.INTRO_*` i `js/data.js`). Taleboblen er under
præsentationen et HTML-element oven på scenen, så intet i tegningen kan dække
den, og den vælger den plads ved hans hoved, der dækker mindst af det, han
peger på. Kroppen tegnes bag stængerne og kortene, så de kan gribes, mens han
taler; hans taleboble på lærredet (ros og påskeæg) tegnes allersidst. Han
roser første gang skemaet er fyldt ud, første gang rækken står rigtigt og
efter den tolvte opgave, i almindelige sætninger. Påskeæg: en stang sluppet
over hans kaffe ("Ikke i kaffen. Den er sur nok i forvejen."). Kaffekoppen er
det fælles påskeæg.

Direkte links: `index.html#raekken` og `index.html#forudsig` (også `#forsoeg`).

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning · <kbd>K</kbd> Kemichaels præsentation ·
<kbd>R</kbd> forfra · <kbd>Enter</kbd> videre (under præsentationen: Næste,
også <kbd>→</kbd>) · <kbd>J</kbd> <kbd>N</kbd> ja og nej på fane 3 ·
<kbd>Esc</kbd> luk eller send Kemichael ud.

### Det nye i forhold til den gamle animation

* **Eleven opstiller selv rækken** (fane 2) ud fra sine egne forsøg. Den gamle
  viste rækken færdig i sidepanelet.
* **Seks glas på bordet** i stedet for to rullemenuer, og saltsyre som det
  sjette, så hydrogen får sin plads i rækken.
* **Skemaet** med alle 25 forsøg følger med til fane 2.
* **Luppen viser den afstemte reaktion**: 2 Al og 3 Cu²⁺ med 6 elektroner.
  Den gamle flyttede én elektron ad gangen uden at tælle.
* **Fane 3 er ny:** forudsig med den lange række, også aluminium, bly og
  guld, og afstem 1 : 2, 2 : 3 og 3 : 2.
* **Ingen ventetid:** stængerne kan flyttes hele tiden.
* **Hjælpen er én knap på kortet:** Giv hint, så Vis svaret.

## Filer

```
index.html          markup for de tre faner, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc7.4's). NB: decimaltal med PUNKTUM i CSS
sprites/            bægerglasset (fra sc2.1 og sc7.2)
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred, tal (som sc7.4)
js/kort.js          papirkortet øverst i scenen (kopi af sc5.4's fil)
js/kemi.js          modellen: stofferne med E°, rækken, hvem der reagerer, den afstemte
                    reaktion og tjekket af koefficienterne
js/data.js          stængerne og glassene, målene med spørgsmålene, de tolv opgaver,
                    beskederne til fejlene og replikkerne
js/sprites.js       indlæser SVG-filen; MAAL har koordinaterne i den
js/tegning.js       farverne, rummet, glassene, stængerne med laget, holderen, boblerne,
                    stativet, hylden, kortene, rækken, keglen og skiltene
js/lup.js           luppen: gitteret, ionerne og elektronerne (alle tre faner)
js/praesentation.js tilbuddet om Kemichaels præsentation, trinnene med Næste, taleboblen
                    oven på scenen og den gule ramme (NK.Fremhaev)
js/sim_forsoeg.js   fane 1 og skemaet (NK.Skema), som fane 2 læser
js/sim_raekken.js   fane 2
js/sim_forudsig.js  fane 3
js/laerer.js        Kemichael på alle tre faner: præsentationen trin for trin, ros og påskeæg
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, teorien, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
_sprites.html       udviklerværktøj: viser bægerglasset alene
```

## At rette i den

**Stofferne** står øverst i `js/kemi.js` (`K.STOF`: navn, E°, ladning, saltet
og tilskuerionen) sammen med rækken, de metaller, der findes som stang, og de
opløsninger, der findes som glas på fane 3. Nikkel og tin står stadig i
`K.STOF` og kommer med igen, hvis de skrives ind i `K.RAEKKE`, `K.STAENGER` og
`K.OPLOESNINGER` (rækken skal stå efter E°). **Kemichaels præsentation** står
i `D.INTRO_*` i `js/data.js`: en tekst og en selector for det, der skal blinke.
Hvor meget stangen bliver tyndere i syren, er `T.TAERET_MAKS` i
`js/tegning.js`. `K.MINDSTE_FORSKEL` holder par,
der ligger tættere end 0,2 V, ude af opgaverne. **Målene på fane 1** står i
`D.MAAL` i `js/data.js` (teksten, hintet, spørgsmålet, svarene med en forklaring
til hvert forkert og forklaringen bagefter), og **de tolv første opgaver** i
`D.OPGAVER`. **Farverne** (stængerne, laget, opløsningerne og ionerne i luppen)
står øverst i `js/tegning.js`, og ordene for det, man ser, i `D.BELAEG` og
`D.FARVE`.

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at rækken følger
E°, begynder med lithium og er uden nikkel og tin, at lithium hverken er stang,
glas, kort på hylden eller opgave, at skemaet har 25 forsøg med 13 reaktioner (Mg 5,
Zn 4, Fe 3, Cu 1, Ag 0), koefficienterne for ni reaktioner, at alle 63 mulige
opgaver har de mindste tal og lige mange elektroner begge veje, tjekket af
koefficienterne ved de typiske fejl, at luppen afgiver lige så mange
elektroner, som den optager, at sproget holder reglerne (702 tekster), at fane
1 og 2 kan gennemføres med musen, at stangen bliver tyndere i syren og er hel
igen i holderen, at alle tolv opgaver på fane 3 kan gennemføres, at felterne
er tomme fra start, at skemaet på fane 3 står på én linje, at Kemichaels
præsentation på alle tre faner går ét trin ad gangen (han venter 25 s uden at
gå videre, Næste viser hver linje, rammen står om det, han peger på, boblen
dækker det ikke, Afslut og Spring over sender ham ud), og at layoutet holder
fra 520 × 380 til 1500 × 900. Den kræver en lokal server
eller Chrome med `--allow-file-access-from-files`, og den lægger elevens valg
tilbage bagefter. Den tjekker også papirkortet (se nedenfor). Sidst kørt 7. november
2026: ALT OK (189 påstande).

## Forenklinger

* Rækkefølgen er standardreduktionspotentialerne ved 25 °C (Databogen): Li −3,04, Mg −2,37,
  Al −1,66, Zn −0,76, Fe −0,44, Pb −0,13, H 0, Cu +0,34, Ag +0,80, Au +1,50 V.
  Eleven ser dem ikke. Koncentrationen spiller ingen rolle.
* Et metal reagerer, når det står til venstre for ionernes metal, og ikke ellers.
  Par tættere end 0,2 V (bly og H⁺) kommer ikke med som opgaver.
* Rækken foroven er ikke hele bogens: nikkel og tin er udeladt.
* Oxidlaget på aluminium er ikke med, og magnesium reagerer ikke med vandet i
  opløsningerne. Bly i saltsyre er ikke med (for langsomt).
* I syren bliver stangen tyndere, i de andre glas dækker laget den. Hvor meget
  den bliver tyndere, følger kun, hvor meget af syren der er brugt (højst 60 %
  af bredden), ikke en rigtig masse.
* Syren skrives som H⁺, ikke H₃O⁺, som i de fleste bøger i redoxkapitlet.
* Jern bliver til Fe²⁺, og tin til Sn²⁺.
* Hvor hurtigt det går, afhænger kun af, hvor langt fra hinanden de står i
  rækken. Højst 75 % af ionerne bliver brugt, så farven aldrig forsvinder helt.
* En stang, der kommer op, er pudset, og glasset får frisk opløsning. En stang,
  der er blevet tyndere i syren, er først hel igen, når den står i holderen.
* Luppen er et udsnit: nye ioner svømmer ind fra venstre, og de nye metalioner
  svømmer ud igen, når der er mere end fem.

## Lithium (7. nov. 2026)

Lithium står først i rækken efter brugerens ønske ("Vi skal have lithium ind i
vores spændingsrække (gælder alle steder)"), som i bogen: Li K Ca Na Mg Al Zn Fe
Pb H Cu Ag Hg Pt Au, i rækken på fane 2 og 3 og i teorien. Lithium er kun med i
rækken, ligesom kalium, calcium og natrium: det reagerer selv med vandet, så det
er hverken stang, glas, kort på hylden eller opgave (`K.STAENGER`,
`K.OPLOESNINGER` og `D.RAEKKEN` er uændrede). Med 15 felter er kasserne lidt
smallere, så mærkerne "stangen" og "ionerne" rørte hinanden, når stangen og
ionerne står ved siden af hinanden (fx kobber i saltsyre). Nu skubbes de to
mærker fra hinanden, og spidsen peger stadig på kassen (`T.raekke` i
`js/tegning.js`).

## Papirkortet (6. nov. 2026)

Alle tre faner har ét lyst papirkort øverst i scenen (`js/kort.js`, kopi af
sc5.4's, og `../faelles/papirkort.css/js`). Opgavekortene i panelet og
statuslinjen nederst er fjernet; det, statuslinjen sagde (det, man ser i
glasset), står nu i kortets linje, når der ikke står et hint eller en fejl.
Kortet har etiketten ("Mål 2 af 5", "Rækken", "Opgave 3 af 12"), opgaven eller
spørgsmålet, Giv hint (gul kant, derefter Vis svaret) og Indsend svar (grå, til
der er noget at sende). Efter et rigtigt svar bliver kortet på spørgsmålet med
svaret grønt og forklaringen, og knappen videre står, hvor Indsend svar stod.
Start forfra og Bland kortene står i panelet.

- Forsøget: mens et forsøg skal laves, er der kun Giv hint (at sætte en stang i
  et glas er forsøget, ikke et svar). Svarene på spørgsmålet vælger kun; Indsend
  svar bedømmer. Et forkert svar bliver rødt og kan ikke vælges igen. Under
  spørgsmålet er stængerne låst, og et greb i en stang får kortet til at blinke.
  På en lav skærm (fx 1366 × 768) ville luppen blive for lille under kortet. Så
  står luppen helt oppe til højre, og kortet står øverst til venstre for den
  (`lay.ved` og `placerKort` i `js/sim_forsoeg.js`).
- Rækken: rækkefølgen tjekkes først, når alle seks står på hylden, og eleven
  trykker på Indsend svar. Efter et forkert tjek er Indsend svar grå, til et kort
  er flyttet.
- Forudsig: ja og nej vælger kun; Indsend svar sender stangen ned. Bagefter
  bliver kortet på spørgsmålet med svaret (rødt ved et forkert gæt) og Næste
  spørgsmål, når der sker noget, eller Næste opgave, når intet sker. Stofferne
  vælges (to ad gangen) og sendes med Indsend svar; de rigtige kommer i skemaet,
  de forkerte bliver røde. Ingen ros under det næste spørgsmål. Skemaet med de
  fire felter står på kortet under svarene og bliver stående, når opgaven er
  løst. Enter i et felt er Indsend svar. Et klik på glasset før svaret får kortet
  til at blinke. Panelet på fane 3 er nu lige så bredt som på de andre faner.

Luppen, hylden, rækken og glasset begynder under kortets plads (`kortZone` og
`ZONE` i hver `sim_*.js`), som er sat efter kortets højeste tilstand, så intet
flytter sig. Tilbuddet om præsentationen står nederst. På en smal skærm er
scenen højere (82vh, mindst 640 px). Præsentationen og rundvisningen peger på
kortet (`#fs-skort`, `#rk-skort`, `#fu-skort`).

**Molekylnavnene (6. nov. 2026):** H₂ som stof hedder dihydrogen og O₂ dioxygen
(svarene "Dihydrogen, H₂" og "Dioxygen, O₂" på fane 1, hintet og beskeden om H som
atomer på fane 3 og teorien). Hydrogen i spændingsrækken og på kortet på hylden
er grundstoffet og bliver. "Rust kræver dioxygen" (forklaringen til svaret Rust;
først "ilt", rettet 6. nov., så O₂ altid hedder dioxygen).

## Tilbuddet om præsentationen

Kemichael kommer ikke af sig selv. Første gang en fane åbnes, står der Start
præsentation og Nej tak nederst i scenen (foroven står papirkortet). Start sender ham ind, Nej tak og
Esc husker valget, og K viser præsentationen uden at spørge. Tilbuddet
forsvinder også, når eleven har gjort noget på fanen. Når han står der, kommer
taleboblen med Næste, trinnets nummer og Spring over. Koden er
`js/praesentation.js`, koblet med `NK.Praesentation.kobl` i hver `sim_*.js`;
filen er sc1.2's med trinnene, HTML-boblen og rammen lagt til, og den er
mønsteret for præsentationer efter reglerne fra 3. oktober 2026.

## Opgavelisten (21. nov. 2026)

Ingen opgaveliste: målene på fane 1 står ét ad gangen på kortet ("Mål 1 af 5"), og panelet viser skemaet og Dine svar.
Reglen om låste opgavetitler (21. nov. 2026) har derfor intet at låse.

## I menuen

I menuen fra 26. sept. 2026 som c8.1 i `kemi-c-filer/samling_c8.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c8.1_eksperiment_spændingsrækken_oldversion.html`.

## Figurrunde 4. dec. 2026

Bægerglassene er nu sc6.3's godkendte ChatGPT-glas (`bil/baegerglas.webp`) i den gamle ramme på 200 x 240, så indersiden ligger, hvor `MAAL.baegerglas` siger. Stregerne og tallene ligger i `sprites/baegerglas_streger.svg` og tegnes oven på. Anden runde samme dag: Stængerne (`bil/staenger.webp`), træklodsen (`bil/holder.webp`) og stativet (`bil/stativ.webp`) er ChatGPT-tegninger, lagt ind i `js/tegning.js` (`T.stang`, `T.holder`, `T.stativ`). Koden tegner stadig stangens omrids, tæringen, laget, klemmen og skiltet; billedet klippes til omridset. Al, Pb og Au findes ikke på ChatGPT-billedet og er Mg, Fe og Ag farvet med `T.METAL`. Stativets dele (fod, stang, muffe, arm, klemme) klippes ud af ét billede; tallene står i kommentaren over `T.stativ`. Indtil billederne er hentet, tegnes figurerne som før.

Billederne, prompterne og `proces.py` ligger samlet for hele gruppen af animationer med bægerglas (sc2.1, sc2.2, sc2.4, sc7.5, sc8.2, sc6.1, sc6.2) i `~/NK_Undervisning/animationsforslag/baegerglas-figurer/`.
