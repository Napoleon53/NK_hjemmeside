# sc2.3 Kemikalielageret

Superanimation om at skrive ionforbindelser: fra navn til formel og fra formel
til navn. Åbn `index.html`. Mappen henter kun filer inde fra sig selv, bortset
fra Kemichael (`../../v2/kemichael/kemichael.js` og `../kemichael/`). Ingen `fetch` og ingen
moduler, så den virker fra harddisken.

## Bestillingen

1. **Pointen:** navnet fortæller, hvilke ioner stoffet er bygget af, og
   ladningerne afgør, hvor mange der er af hver.
2. **Afløser** `kemi-c-filer/c2.3_Ionforbindelser_navngivning.html`. Med fra den
   gamle: 30 opgaver i tre slags, trinene (ionerne først, så formel eller navn),
   at eleven selv skriver svaret, hjælp i grader, det periodiske system, frit
   valg af opgave og facit på løste opgaver.
3. **Naboerne:** `sc2.2_saltbygger` ejer lynlåsen og at bygge et salt med musen,
   `c2.1` ejer opløsningen, `c2.4` fældningen og `sc1.1` elektronoverførslen, der
   giver ionerne deres ladning. Intet af det kopieres herind.
4. **Loftet:** 2 faner. 30 stoffer ad gangen (41 i alt med de 11 sværere), de
   samme på begge faner. På scenen højst 30 glas, 2 plakater, etiketmaskinen og
   Kemichael.
5. **Layoutet:** scene plus panel. Fane 1: scenen er lageret (reol, arbejdsbord,
   etiketmaskine), panelet er opgavekortet. Fane 2: scenen er samlebåndet med
   etiketmaskinen som tastatur, panelet er point og start.

## Hvad den viser

Lagerets 30 glas har mistet halvdelen af etiketten. De er de samme serieopgaver
som før, men hver opgave er nu et glas med et rigtigt stof i.

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Lageret | tager et glas ned, finder ionerne og skriver formlen eller navnet | ionerne lægges i det antal, der får plus og minus til at gå op |
| 2 | Samlebåndet | skriver den manglende halvdel, før glasset når kassen | det samme på tid, i begge retninger |

**Lageret.** Tre hylder à ti glas: *Skriv formlen* (hovedgrupperne, navn til
formel), *Skriv navnet* (metaller, hvis ladning skal regnes ud af formlen) og
*Sammensatte ioner* (begge veje). Et klik på et glas tager det ned på bordet.
Panelet har én række pr. ion og én til sidst. Hver ion, eleven finder, lægger
sig som en kugle ved glasset. Er formlen eller navnet rigtigt, kommer der
kugler til, så der står 2 Al³⁺ og 3 O²⁻ med +6 og −6, i alt 0. Kuglerne ryger
ned i glasset, etiketmaskinen printer en ny etiket, og papirkortet øverst i
scenen siger, hvor man møder stoffet. Et glas løst uden at se svaret får en stjerne. Tilbage på
hylden har glasset den nye etiket med formlen på. Er glassene store nok,
står navnet der også; ellers står formlen alene, og musen over glasset viser
begge dele. Reolen fylder så meget af scenen, som arbejdsbordet tillader, og
hyldeskiltene sidder på hyldebrættet, så glassene kan blive så store som
muligt. Plakaterne hænger i en smal søjle til højre.

**Samlebåndet.** Glassene kører mod kassen med halvdelen af etiketten. Svaret
skrives på etiketmaskinen og gælder altid det forreste glas (pilen). Rigtigt:
etiketten printes, og glasset ryger op på hylden, hvor navn og formel kan læses
(etiketten går lidt om på siderne). Hylden viser de sidste otte glas (flere på
en stor skærm). Forkert: samme forklaring som
på lageret, og stimen er væk. Et glas i kassen koster et liv, og efter tre er
spillet slut. Kassen viser bagefter facit på de glas, der røg i den. Hvert
femte rigtige svar giver et nyt niveau: formler, navne, sammensatte ioner og
til sidst det hele blandet i begge retninger og hurtigere.

19. nov. 2026 (brugeren kunne ikke se, hvad der stod på glasset): på en skærm
på 1366 × 768 var glassene på båndet kun 100 px, og så var navnet på den revne
etiket for småt til at blive tegnet. Etiketten stod blank. Nu er etiketten på
båndet selve opgaven (`opgave: true` i `Tg.glas`): den er den brede, navnet
får mere af papiret, står i mindst 13 px, når bredden tillader det, deles i
ionerne (kalium / iodid) og forsvinder aldrig. Båndet rykker ned mod
etiketmaskinen, når der er plads, så glassene er ca. 138 px på 1366 × 768.
De tre første niveauer begynder med de lette stoffer: få ioner i formlen
først (KI, MgO), så 1:2 og 2:1, og Al₂O₃, Li₃N og Ca₃P₂ til sidst. Det
blandede niveau trækker helt tilfældigt.

**Sværere ioner.** Kontakten i toplinjen er slået fra som udgangspunkt. Så
holder glassene sig til det, kompendiet til kapitel 2 bruger: hovedgrupperne
blandt de første 20 grundstoffer plus Br, I og Ba, metalionerne Fe, Cu, Ag og Zn
og de seks vigtige sammensatte ioner (OH⁻, NO₃⁻, SO₄²⁻, CO₃²⁻, PO₄³⁻, NH₄⁺).
Slås den til, bytter elleve glas plads med sværere stoffer: SrCl₂ for CaCl₂,
BeO for MgO, PbO₂ for CuO, SnF₂ for Ag₂S, HgO for FeCl₂, KMnO₄ for NH₄Cl,
Na₂S₂O₃ for K₂CO₃, NaHCO₃ for KNO₃, K₂CrO₄ for BaSO₄, Pb(NO₃)₂ for CuSO₄ og
K₂Cr₂O₇ for Al₂(SO₄)₃. HCO₃⁻, MnO₄⁻, S₂O₃²⁻, CrO₄²⁻ og Cr₂O₇²⁻ kommer på
plakaten, og samlebåndet trækker fra det samme sæt. Kontakten og fremskridtet
huskes for alle 41 stoffer, så intet går tabt ved at slå den til og fra.

Beryllium står blandt de første 20 grundstoffer, men er en sværere ion
(brugerens valg 27. sept. 2026), så BeO er flyttet bag kontakten, og MgO
(magnesia) har taget pladsen. De fire nye sammensatte ioner er dem, der bruges
på B-niveau: permanganat i redoxtitrering, thiosulfat og syre, chromat som
indikator i Mohr-titrering og dichromat i den gamle alkoholtest.

**Faremærkerne.** Et glas med et farligt stof har et GHS-piktogram på skulderen
over etiketten, og musen over glasset på reolen siger, hvad det betyder. Kun to
af de ni piktogrammer er med: dødningehovedet (GHS06, akut giftig) og
udråbstegnet (GHS07, sundhedsskadelig). Et glas har højst ét; har stoffet
GHS06, får det ikke også GHS07 (CLP's forrangsregel). Stoffer, der kun er
ætsende (NaOH, Na₂O), brandnærende (KNO₃) eller miljøfarlige (ZnO), har intet
af de to og får intet mærke. Klassificeringen står i `FARE` i `js/data.js`: CLP
bilag VI, hvor stoffet står der, ellers leverandørernes sikkerhedsdatablade for
det rene, faste stof.

**Kemichael** præsenterer fanen, når eleven vil (tilbuddet første gang og
<kbd>K</kbd>). Præsentationen er den fælles (`../kemichael/praesentation.js`,
brugerens regler 4. nov. 2026): tre trin på hver fane med to til fire hele
sætninger i Kemibogens sprog, en taleboble ved hans hoved med knapperne
**Næste** (på sidste trin **Afslut**) og **Spring præsentationen over**, og
en gul ramme om det, han peger på. Han går aldrig videre af sig selv. Enter
(også i feltet, hvor markøren står), pil til højre og Næste går videre, og Esc
sender ham ud. På samlebåndet sender Start ham også ud. Et faneskift midt i
præsentationen afslutter den. På lageret står han mellem det store glas og
etiketmaskinen, ved samlebåndet mellem maskinen og kassen. Trinnene står i
`D.INTRO_LAGER` og `D.INTRO_BAAND` i `js/data.js`.

Ellers kommer han kun ind af sig selv to steder. Når alle 30 glas på lageret
har fået etiketter, siger han `D.LAGER_FAERDIGT` (én gang pr. gennemførelse).
Når spillet på samlebåndet er slut, siger han kun noget ved ny rekord eller
når alle glas endte i kassen uden et eneste rigtigt svar (`D.SLUT_REPLIK`).
Rosen af en enkelt hylde og replikkerne efter et almindeligt spil er taget ud
4. nov. 2026. Kaffekoppen på arbejdsbordet er det fælles påskeæg.

**Plakaterne** med det periodiske system og de sammensatte ioner hænger på
væggen i begge faner og åbnes i stort format med et klik (eller <kbd>P</kbd> og
<kbd>I</kbd>). Panelerne har ingen knapper til opslag. På samlebåndet kører
båndet videre, mens man slår op.

**Etiketmaskinen** viser det, der skrives, som det kommer til at se ud. Står
markøren ikke i et felt, siger displayet "Skriv i feltet til højre →"; står den
i et felt, siger det, hvad der skal skrives ("Skriv ionen for natrium"). Et klik
på maskinen sætter markøren i feltet.

Direkte link: `index.html#baand` giver samlebåndet.

Genveje: <kbd>1</kbd> <kbd>2</kbd> faner · <kbd>P</kbd> periodisk system ·
<kbd>I</kbd> sammensatte ioner · <kbd>R</kbd> start glasset eller spillet forfra ·
<kbd>H</kbd> rundvisning · <kbd>K</kbd> Kemichaels præsentation · <kbd>Enter</kbd> næste glas ·
<kbd>Esc</kbd> luk eller send Kemichael ud.

### Det nye i forhold til den gamle animation

* **Opgaverne er glas med rigtige stoffer.** Glasset viser stoffets farve
  (rust, kobber(I)oxid, zinkoxid), og efter løsningen står én linje om, hvor man
  møder det: salmiak i lakrids, potaske i brunkager, bly(IV)oxid i bilbatteriet.
* **Formlen bliver vist, ikke kun tjekket.** Kuglerne med ladningstallene gør
  det synligt, hvorfor der skal to Al³⁺ og tre O²⁻ til.
* **Et forkert svar får en besked, der passer til fejlen**, i stedet for "Ikke
  helt rigtigt". Tjekket kender over 40 typiske fejl: ladningen glemt, fortegnet
  vendt, O⁶⁻ i stedet for O²⁻, tallene byttet om, parentesen glemt, ettal, -ion
  i stoffets navn, romertal glemt eller forkert, di- og tri-, sulfid for sulfat,
  nitrit for nitrat, ammoniak for ammonium og hverdagsnavne som rust og natron.
* **Hjælpen hentes med én knap**: Giv hint, så Vis svaret. Hintet hører til det
  felt, man står i, og kan få en plakat til at lyse op. Før stod hjælpeteksten
  fast under hvert felt.
* **Etiketmaskinen viser, hvad man skriver**, med sænkede og hævede tal. Man
  skriver `Al2(SO4)3` og ser Al₂(SO₄)₃, eller `Al2SO43` og ser, at det er forkert.
* **Store og små bogstaver tæller nu i formler** (CL er ikke Cl), med en besked
  om det. I navne er de ligegyldige.
* **Fejlen om Sn og Pb er rettet.** Den gamle kaldte dem undergruppemetaller. De
  står i hovedgruppe 4, men har flere mulige ladninger. Det periodiske system er
  nu det fulde (periode 1-6) med hovedgruppenumre og en markering af de metaller,
  der har flere ladninger.
* **Nogle stoffer er skiftet ud** med nogle, der findes i hverdagen, og nye
  mønstre er kommet til: KI (1:1), FeCl₃ (3:1), Ag₂S, AgBr, CuSO₄ og
  (NH₄)₂SO₄, hvor den positive ion står i parentes. Cs₃P, SrI₂, CaBr₂, NiBr₂,
  SnO, AgCl, Mg(NO₃)₂ og Li₃PO₄ er ude. De sværste er flyttet bag kontakten
  Sværere ioner.
* **Opgaveteksten er kortere.** "Denne forbindelse hedder natriumoxid. Bestem
  ionerne, og opskriv til sidst den samlede formel" er blevet til glassets
  etiket plus "Find ionerne, og skriv formlen". Rækkerne i panelet siger resten.
* **Fremskridtet huskes** i browseren, og samlebåndet er nyt.

## Filer

```
index.html          markup for begge faner, plakaterne i stort format og rundvisningen
css/stil.css        alt udseende. NB: decimaltal med PUNKTUM i CSS
sprites/            pulverglas, etiketmaskine og kasse (SVG)
sprites/ghs/        to GHS-piktogrammer; kilde og licens i KILDE.md
js/kerne.js         NK-navnerum, hævet og sænket skrift, formler, hukommelse, lærred
js/data.js          grundstofferne, ionerne, de 41 stoffer, faremærkerne, trinene og hjælpen
js/tjek.js          tjek af ion, ionnavn, formel og navn; beskederne ved fejl
js/sprites.js       indlæser SVG-filerne; MAAL har koordinaterne i dem
js/tegning.js       glas, etiketter, ionkugler, etiketmaskine, reol, plakater, bånd, kasse
js/opslag.js        det periodiske system og de sammensatte ioner i stort format
js/sim_lager.js     fane 1
js/sim_baand.js     fane 2
js/laerer.js        Kemichael på begge faner
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
```

## At rette i den

**Stofferne** står i `S` i `js/data.js`: positiv ion, negativ ion, retning,
hylde, farve, form og fakta-linjen. Formlen, navnet, trinene og hjælpen regnes
ud af ionerne. En ny ion skrives i listen over ioner lige over. Hver hylde skal
have ti glas. De sværere står i `SVAER` med pladsen på hylden som sidste tal;
de tager den plads, når kontakten er slået til. Skal der flere sværere stoffer
til, tilføjes de dér, og `D.SVAER_IONER` rettes, så kontaktens forklaring passer
(antallet i teksterne regnes selv ud). En ny sammensat ion skal også i
`D.PLAKAT_IONER` og, hvis den kun hører til de sværere, i `PLAKAT_SVAER`.

**Faremærkerne** står i `FARE` i `js/data.js` med stoffets formel som nøgle.

**Hjælpen** står i `D.hjaelp` i `js/data.js`, én gren pr. slags felt.

**Fejlbeskederne** står i `js/tjek.js`. Forvekslinger (sulfid for sulfat osv.)
står i `FORVEKSLING`, hverdagsnavne i `HVERDAG`, stavemåder, der godkendes med en
bemærkning, i `STAVNING`.

**Niveauerne på samlebåndet** står i `NIVEAUER` i `js/sim_baand.js`: tiden er den
tid, et glas er om at køre hele båndet, og `max` er antal glas på båndet ad
gangen.

**Kemichaels replikker** står nederst i `js/data.js`.

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at alle 41 formler
går op med de mindste tal og har parentes de rigtige steder, at alle rigtige svar
godkendes (også med hævet skrift og mellemrum), at grundsættet kun bruger
kompendiets ioner, at beryllium og de fem sværere sammensatte ioner kun er med
bag kontakten, at kontakten bytter de elleve glas og kan slås fra igen uden
tab, at faremærkerne kun er de to piktogrammer, at over 50 typiske fejl giver
den rigtige besked, at der er hint og svar til alle 165 felter, at sproget
holder reglerne, at begge faner kan gennemføres, at løste glas på hylden har
formlen på etiketten, at samlebåndets hylde har plads til otte glas, at
præsentationen virker på begge faner (den fælles test fra
`../kemichael/praesentation.js`), at tilbuddet står i panelet på
samlebåndet, at niveau 1-3 begynder med de lette stoffer, at glassene på
båndet er mindst 130 px på en skærm på 1366 × 768, at den revne etiket på
båndet altid har tekst, og at layoutet holder
fra 520 × 480 til 1500 × 900, og at papirkortet virker og holder sig i kortZone
ved 1400 × 860 og 1280 × 640. Den kræver en lokal server eller Chrome med
`--allow-file-access-from-files`. Den lægger elevens gemte fremskridt tilbage
bagefter.

## Papirkortet (6. nov. 2026)

Opgaven står på ét lyst papirkort øverst i scenen (`../faelles/papirkort.css`
og `papirkort.js`). Statuslinjen nederst og beskeden i panelet er væk.

* **Lageret** (ændret 22. nov. 2026, se Gennemgangen nederst: feltet står
  nu på kortet, og panelet er væk): kortet står over reolen og siger, hvad
  etiketten siger, og hvad der skal skrives nu ("Skriv ionen for natrium i
  feltet i panelet"). Felterne bliver i panelet. **Indsend svar** på kortet er
  grå, til der står noget i feltet, og Enter i feltet er det samme. **Giv et
  hint** (stille, gul kant) giver hintet og bliver til **Vis svaret**; efter et
  forkert svar lyser den stille op. Fejl, hint og svar står i kortets
  nederste række. Er glasset løst, bliver kortet på opgaven: forklaringen
  (svaret og fakta-linjen) står i en grøn boks (gul, når et svar blev vist), og
  **Næste glas** står, hvor Indsend svar stod. Et løst glas, man klikker på,
  har også Næste glas på kortet; **Øv glasset igen** står i panelet, og **Sæt
  alle glas tilbage** står også dér. Reolen begynder under kortet
  (`kortZone()` i `js/sim_lager.js`: 158 px, 136 px på lave skærme), og det
  store glas må være lidt mindre end før. Felternes lille ↵-knap er væk.
  Tilbuddet om præsentationen står nederst i scenen.
* **Samlebåndet:** kortet står over hylden, til venstre for plakaterne, med
  niveauet og opgaven. Forklaringen til et forkert svar og "Et glas røg i
  kassen" står i kortets nederste række, og **Indsend svar** er det samme som
  Enter (grå uden tekst). Kortet bliver ikke stående på et løst glas, og der
  er ingen hintknap: det er et spil på tid, og båndet kører videre. Start,
  Pause og Spil igen er i panelet. Hylden begynder under kortet (`kortZone()`
  i `js/sim_baand.js`: 116 px, 108 px på lave skærme).

Molekylenavne (6. nov. 2026): "luftens dinitrogen" i fakta-linjen om Li₃N.
Resten af animationen nævner grundstofferne (oxygen i SO₄²⁻, N er nitrogen),
og de bliver.

## Forenklinger

* Farverne er de vandfri stoffers (CuCl₂ er gulbrunt, ikke blågrønt som
  dihydratet).
* Fe(OH)₃ er skrevet som i bogen, selv om okker mest er FeO(OH).
* Kviksølv har kun Hg²⁺ med. Hg⁺ er i virkeligheden Hg₂²⁺ og hører ikke til
  C-niveau.
* Kalium, natrium og de andre metaller i hovedgrupperne har kun den ladning,
  hovedgruppen giver. Sn og Pb er markeret som metaller med flere ladninger.
* Sølv og zink danner kun én ion, men får romertal i navnet som i Kemibogen:
  sølv(I)ion, zink(II)oxid. Navnene uden romertal (sølvion, zinkoxid) og med
  ladningen som tal (sølv(1+)ion) godkendes også uden bemærkning (brugeren 18.
  okt. 2026: begge former skal godtages, når eleven skriver navnet). Animationen
  nævner hverken, at sølv og zink kun danner én ion, eller at formen uden
  romertal godkendes (brugeren samme dag: den alternative stavemåde er "dog ikke
  omtalt"), så eleven aldrig hører om en undtagelse fra reglen.

## Tilbuddet om præsentationen

Siden 24. september 2026 kommer Kemichael ikke af sig selv. Første gang en fane
åbnes, står der Start præsentation og Nej tak midt foroven i scenen (på
samlebåndet nederst i panelet). Start
sender ham ind, Nej tak og Esc husker valget, og K viser præsentationen uden at
spørge. Koden er den fælles `../kemichael/praesentation.js`, som i
`js/app.js` pakker fanernes egen `startIntro` ind (`NK.Praesentation.pakInd`),
og som i `js/laerer.js` lægger præsentationen på fanerne
(`NK.Praesentation.trin`). Den gamle `js/praesentation.js` og knappen
"Spring præsentationen over" midt i scenen er fjernet 4. nov. 2026.

## I menuen

Siden 23. september 2026 er den c2.3 i `animationer/kemi-c-filer/samling_c2.html`
(knappen med `data-emne="c2.3"`, der peger på
`../superanimationer/sc2.3_kemikalielageret/index.html`). Delte links via
`samling_alt.html?emne=c2.3` går hertil. Den gamle ligger i
`kemi-c-filer/arkiv/c2.3_Ionforbindelser_navngivning_oldversion.html`, og i
`FEEDBACK_EMNER` i `animationer/samling_alt.html` hedder den `'Kemikalielageret'`.

## Gennemgangen efter regelsættet (T7, 22. nov. 2026)

Lageret er bygget om efter `../REGELSAET.md`. Niels sagde ja til forslaget og
valgte, at glassene stadig kan tages ned frit: "Afvig helt sikkert fra reglen
i forhold til reolen!" (undtagelsen står ved regel 17).

* **Intet panel på lageret** (regel 1-3). Reolen er opgavelisten: tre hylder
  med skilt og 0/10, og stjernerne sidder på glassene. Scenen er bredere, og
  reolen og plakaterne står samlet i midten, også på 1920 × 1080 (regel 32).
  Glassene bliver ikke bredere, end højden tillader.
* **Feltet står på kortet** mellem spørgsmålet og knapperne, og hint og fejl
  står i samme række. Feltet er ét element (`this.felt`), som flyttes ind i
  kortet, hver gang kortet tegnes om, så tekst og markør bliver. Kortet står
  over reolen og plakaterne og er mindst 1100 px bredt, når scenen har plads.
* **Spørgsmålene kan stå alene** (regel 5-7), ét felt ad gangen: "Hvad er
  formlen for natriumionen?", "Hvad er formlen for natriumoxid?", "Hvilken ion
  er Cl i CuCl₂?", "Hvad hedder ionen Cl⁻?", "Hvad hedder CuCl₂?" (`spoergsmaal`
  i `js/sim_lager.js`). Over spørgsmålet står "Find ionerne i natriumoxid, og
  skriv formlen."
* **Det første glas på hver hylde har tre svar** (regel 14). De forkerte er
  typiske fejl (Na og Na⁻, NaO og NaO₂, jern(II)ion uden romertal), og
  forklaringen til hvert er den, tjekket giver, når fejlen bliver skrevet. Et
  klik vælger kun, Indsend svar tjekker, og et forkert svar bliver rødt og kan
  ikke vælges igen (`valgFor` og `kandidater`). Fra glas 2 skriver eleven selv.
  Selvtesten tjekker, at alle felter i alle 41 stoffer kan få tre forskellige
  svar med præcis ét rigtigt.
* **Etiketmaskinen peger ingen steder hen.** Displayet viser kun det, der er
  skrevet eller valgt ("Skriv i feltet til højre →" er væk).
* **Navnet på en fundet ion står ved kuglen** i scenen (det stod før i
  panelet), så det kan bruges, når stoffets navn skal skrives.
* **Øv glasset igen** står ved glasset på bordet, når et løst glas er taget
  ned, og **↺ Sæt alle glas tilbage** står stille under plakaterne (regel 16).
* **Tilbuddet om Kemichaels præsentation er fjernet** på lageret. K viser den
  stadig. Samlebåndet er uændret.
* **Linjen om stoffet har et grundled:** "Natriumoxid indgår i almindeligt
  vinduesglas." i stedet for "Indgår i almindeligt vinduesglas." 39 linjer,
  T7-1 til T7-39 i `~/NK_hjemmeside/.claude/spoergsmaal-og-start/ret/t7.json`
  (`python3 ret.py tilbage T7-5` sætter en enkelt tilbage).

## Mere spil på samlebåndet (22. nov. 2026)

Niels: "Tag samlebåndet i sc2.3 med mere spil ... Der skal laves et
appscript til at holde styr på highscore. Det skal være sådan at et spil
naturligt begynder at være færdigt efter 6-7 minutter, selvom man er
ekstremt god. (her skal der komme et umenneskeligt hurtigt niveau.. og hvis
man gennemfører det.. så skal der komme en besked om at man ikke kommer på
highscore, fordi man ikke er et menneske ;)"

* **Fast takt.** Glassene kommer højst hvert `hvert` sekund (`NIVEAUER` i
  `js/sim_baand.js`), så et hurtigt svar ikke fremskynder spillet. `max`
  holder antallet på båndet nede for en langsom spiller. Niveau 1-3 har 6
  glas, niveau 4-12 (det hele blandet) 7 glas, og takten går fra et glas
  hvert 6,5 s til hvert 2,7 s. En spiller, der svarer rigtigt med det samme,
  når niveau 13 efter 6-7 minutter (selvtesten tjekker det). Hvert glas
  beholder den fart, det kom ind med.
* **Niveau 13, Umenneskeligt hurtigt:** ti glas, ét pr. sekund, og et glas
  kører båndet igennem på 3,2 s. Før niveauet er der et pusterum på 2 s.
  Klares det, er spillet slut: Arket siger, at highscorelisten kun er for
  mennesker, resultatet sendes ikke og bliver ikke rekord, og Kemichael
  kommer ind (`D.SLUT_REPLIK.robot`). Dør man på niveau 13, siger arket, at
  man altså er et menneske.
* **Point:** (10 + 5 × niveau-1) × stimen (op til ×5 ved 12 i træk) plus op
  til 5 for et hurtigt svar. "Stime ×3" stiger op ved glasset, og "Ny
  rekord" kommer, når rekorden er slået. En robot kan højst nå ca. 19 100.
* **Tallene på kortet:** Under spillet står point, stime, liv og rekord på
  kortets første linje i stedet for opgaven (displayet og pilen siger den).
* **Arket over båndet** før start og ved slut: resultatet (niveau, tid og
  rigtige), navnefeltet med **Sæt på listen**, Top 10 denne uge og Top 10
  alle tider, og Start samlebåndet eller Spil igen. Et Enter lige efter slut
  starter ikke et nyt spil. Navnet huskes (`nk-spil-navn`, ellers navnet fra
  spillet om organiske grupper). Ved slut står Kemichael foran kassen, så han
  ikke dækker arket.
* **Highscorelisten** er et Google-regneark med et Apps Script, som Niels
  lægger op: `~/NK_hjemmeside/.claude/highscore/VEJLEDNING.html` og
  `highscore.gs`. Scriptet kan holde lister til flere spil (ét faneblad pr.
  spil), viser hvert navn én gang med det bedste resultat og afviser
  resultater over 20 000 point eller over 120 point pr. sekund. Adressen
  står i `ADRESSE` i `js/topliste.js` (Niels' webapp "Highscores til spil",
  udrullet 22. nov. 2026, version 2; "Hvem har adgang" skal være Alle).
  Kan listen ikke hentes, viser arket det og ellers kun elevens egen rekord.

## Figurrunde 4. dec. 2026

Glassene, etiketmaskinen og papkassen (fane 2) er ChatGPT-figurer i `bil/`. Glasset er den tomme krukke fra sc5.4 (`bil/krukke.webp`, samme forhold som `pulverglas.svg`, så stoffet og etiketten ligger, hvor de altid har ligget). Etiketmaskinen (`bil/etiketmaskine.webp`) og kassen (`bil/kasse.webp`) er nye. SVG'erne bruges, indtil billederne er hentet. Prompter og originaler: `~/NK_Undervisning/animationsforslag/diverse-figurer/` (`prompt_etiketmaskine`, `prompt_papkasse`).

`BILMAAL` i `js/sprites.js` har billedernes mål i SVG'ernes enheder, og `NK.Sprites.maal(navn)` giver dem, når billedet er hentet: maskinens display (x 29-212, y 23-59), tasterne (3 x 10 fra (29, 72), 16,9 x 14,2 med 1,7 imellem; de lyser op dér, hvor billedets taster er) og spalten (x 16, y 25-57), hvor etiketten kommer ud. Kassens forside har kanten i y 34 som før; flapperne går lidt ud over kassen, og mærkatets tekst står lige på billedets hvide papir.

Selvtesten: 315 påstande, ALT OK (som før).
