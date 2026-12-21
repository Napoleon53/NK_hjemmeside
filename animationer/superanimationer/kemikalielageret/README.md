# sc2.3 Kemikalielageret

Superanimation om at skrive ionforbindelser: fra navn til formel og fra formel
til navn. Åbn `index.html`. Mappen henter kun filer inde fra sig selv, bortset
fra Kemichael (`../../v2/kemichael/kemichael.js` og `../kemichael/`). Ingen `fetch` og ingen
moduler, så den virker fra harddisken.

## Fotoudstyret (19. dec. 2026)

Niels bad om fotos i de otte animationer, hvor glasset stadig var tynde streger. Pulverglassene, reolen, etiketmaskinen, papkassen, samlebåndet og stålbenene er fotos i `foto/`. Reolen og båndet er delt i stykker, der strækkes hver for sig (`STYKKE` i `js/sprites.js`), lavet
uden den gamle figur som forlæg, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
formler, tal og etiketternes tekst tegnes af koden. Opgaver, tekster og forløb er uændrede. I `sprites/` bruges kun faremærkerne i `ghs/`. Det, der
står om `bil/` i de andre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/` (`ret_lager.py` og `lav_montre.py`). Selvtesten: ALT OK.

## Bestillingen

1. **Pointen:** navnet fortæller, hvilke ioner stoffet er bygget af, og
   ladningerne afgør, hvor mange der er af hver.
2. **Afløser** `kemi-c-filer/c2.3_Ionforbindelser_navngivning.html`. Med fra den
   gamle: 30 opgaver i tre slags, trinene (ionerne først, så formel eller navn),
   at eleven selv skriver svaret, hjælp i grader, det periodiske system, frit
   valg af opgave og facit på løste opgaver.
3. **Naboerne:** `saltbygger` ejer lynlåsen og at bygge et salt med musen,
   `c2.1` ejer opløsningen, `c2.4` fældningen og `sc1.1` elektronoverførslen, der
   giver ionerne deres ladning. Intet af det kopieres herind.
4. **Loftet:** 2 faner. 30 glas ad gangen på reolen; lageret har 127 stoffer
   (89 med ioner fra kemi C og 39 med ioner fra kemi B, 5. dec. 2026).
   Samlebåndet trækker fra hele lageret. På scenen højst 30 glas, 2 plakater,
   etiketmaskinen og Kemichael.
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

**Leveringer (5. dec. 2026).** Reolen er en levering på 30 glas fra lageret.
Den første levering er de 30 glas, der altid har stået der. Er alle 30 løst,
siger kortets knap *Ny levering af glas →*, og knappen *Ny levering af glas*
under plakaterne gør det samme når som helst (Sikker? kun, når eleven er i
gang med reolen). En ny levering er 30 andre glas: først stoffer, der ikke
står på reolen nu, og som eleven ikke har løst. På hver hylde står de lette
først. Leveringen huskes i browseren (`nk-sc2.3-levering`, én for C og én for
B). Med Sværere ioner er mindst fem glas på hver hylde stoffer med ioner fra
kemi B (på hylden *Skriv formlen* kun de to, der er: BeO og SrCl₂).

**Sværere ioner** (ionerne fra kemi B). Kontakten er slået fra som
udgangspunkt. Til 5. dec. 2026 stod den i toplinjen, hvor den var "for godt
gemt" (brugeren); nu står den på lageret på skuffepladen under bordet under
plakaterne og på samlebåndet i panelet lige under Start/Spil igen. De to
kontakter er den samme indstilling. På samlebåndet er den låst, mens båndet
kører eller holder pause. Med Sværere ioner giver hvert rigtigt svar på
samlebåndet 50 % bonuspoint. Det står med vilje ingen steder; bonussen popper
op i orange under pointene ("+15 bonus"). Begge slags spil står på samme
highscoreliste. Så holder glassene sig til det,
kompendiet til kapitel 2 bruger: hovedgrupperne
blandt de første 20 grundstoffer plus Br, I og Ba, metalionerne Fe, Cu, Ag og Zn
og de seks vigtige sammensatte ioner (OH⁻, NO₃⁻, SO₄²⁻, CO₃²⁻, PO₄³⁻, NH₄⁺).
Slås den til, bytter elleve glas plads med sværere stoffer: SrCl₂ for CaCl₂,
BeO for MgO, PbO₂ for CuO, SnF₂ for Ag₂S, HgO for FeCl₂, KMnO₄ for NH₄Cl,
Na₂S₂O₃ for K₂CO₃, NaHCO₃ for KNO₃, K₂CrO₄ for BaSO₄, Pb(NO₃)₂ for CuSO₄ og
NaClO₃ for Al₂(SO₄)₃. Det er den første levering med ioner fra kemi B; de
næste leveringer og samlebåndet trækker fra alle 127 stoffer. De ti
sammensatte ioner fra kemi B (NO₂⁻, HCO₃⁻, MnO₄⁻, ClO⁻, ClO₃⁻, CN⁻, SO₃²⁻,
S₂O₃²⁻, C₂O₄²⁻ og CrO₄²⁻) kommer på plakaten, der så står i to
kolonner. Metalionerne fra kemi B er Be²⁺, Sr²⁺, Mn²⁺, Mn⁴⁺, Cr³⁺, Co²⁺, Ni²⁺,
Sn²⁺, Sn⁴⁺, Pb²⁺, Pb⁴⁺ og Hg²⁺. Chromat står på K₂CrO₄, PbCrO₄ (chromgult) og
Ag₂CrO₄ (Mohr-titreringen). Kontakten og fremskridtet huskes for alle 127
stoffer, så intet går tabt ved at slå den til og fra.

**Ingen dichromat (brugeren 9. dec. 2026).** Dichromat er taget ud af B-bogen
og animationerne, fordi man ikke må lave øvelser med det; kun animationen
oxidationstal beholder det. Her er K₂Cr₂O₇ i den første levering blevet til
NaClO₃ (natriumchlorat, ukrudtsmidlet), (NH₄)₂Cr₂O₇ er slettet, og Cr₂O₇²⁻ er
væk fra plakaten og fejlbeskederne. Gemt fremskridt huskes pr. stof, så det
går ikke tabt; en gemt levering med K₂Cr₂O₇ giver blot den første levering.

Beryllium står blandt de første 20 grundstoffer, men er en sværere ion
(brugerens valg 27. sept. 2026), så BeO er flyttet bag kontakten, og MgO
(magnesia) har taget pladsen. De fire nye sammensatte ioner er dem, der bruges
på B-niveau: permanganat i redoxtitrering, thiosulfat og syre og chromat som
indikator i Mohr-titrering (dichromat i den gamle alkoholtest var med til
9. dec. 2026).

**Faremærkerne.** Et glas med et farligt stof har et GHS-piktogram på skulderen
over etiketten, og musen over glasset på reolen siger, hvad det betyder. Kun to
af de ni piktogrammer er med: dødningehovedet (GHS06, akut giftig) og
udråbstegnet (GHS07, sundhedsskadelig). Et glas har højst ét; har stoffet
GHS06, får det ikke også GHS07 (CLP's forrangsregel). Stoffer, der kun er
ætsende (NaOH, Na₂O), brandnærende (KNO₃) eller miljøfarlige (ZnO), har intet
af de to og får intet mærke. Klassificeringen står i `FARE` i `js/data.js`: CLP
bilag VI, hvor stoffet står der, ellers leverandørernes sikkerhedsdatablade for
det rene, faste stof.

**Kemichael** præsenterer ikke fanerne (præsentationen er taget ud 9. dec. 2026,
se "Den lette gennemgang" nederst).

Han kommer kun ind af sig selv to steder. Når alle 30 glas på lageret
har fået etiketter, siger han `D.LAGER_FAERDIGT` (én gang pr. gennemførelse).
Når spillet på samlebåndet er slut, siger han kun noget ved ny rekord eller
når alle glas endte i kassen uden et eneste rigtigt svar (`D.SLUT_REPLIK`).
Rosen af en enkelt hylde og replikkerne efter et almindeligt spil er taget ud
4. nov. 2026. Kaffekoppen er skjult som i de andre superanimationer
(`../kemichael/superanimation.js`, 8. dec. 2026).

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
<kbd>H</kbd> rundvisning · <kbd>Enter</kbd> næste glas · <kbd>Esc</kbd> luk.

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
js/data.js          grundstofferne, ionerne, de 127 stoffer, leveringerne, faremærkerne, trinene og hjælpen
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
have ti glas. `S` er den første levering. Dem med ioner fra kemi B i den
første levering står i `SVAER` med pladsen på hylden som sidste tal; de tager
den plads, når kontakten er slået til. Resten af lageret står i `EKSTRA_C`
(kun kompendiets ioner) og `EKSTRA_B` (mindst én ion fra kemi B), uden plads;
de kommer på reolen med en ny levering og på samlebåndet. Et nyt stof skrives
bare dér. Kommer der en ny ion fra kemi B, rettes `D.SVAER_IONER`, så
kontaktens forklaring passer. En ny sammensat ion skal også i
`D.PLAKAT_IONER` og, hvis den kun hører til kemi B, i `PLAKAT_SVAER`.
Fakta-linjen er højst 70 tegn og slutter med punktum. Et langt navn med
retningen `formel` (navnet står på etiketten) skal kunne stå på hyldens etiket
ved 1920 × 1080; selvtesten siger til.

**Faremærkerne** står i `FARE` i `js/data.js` med stoffets formel som nøgle.

**Hjælpen** står i `D.hjaelp` i `js/data.js`, én gren pr. slags felt.

**Fejlbeskederne** står i `js/tjek.js`. Forvekslinger (sulfid for sulfat osv.)
står i `FORVEKSLING`, hverdagsnavne i `HVERDAG`, stavemåder, der godkendes med en
bemærkning, i `STAVNING`.

**Niveauerne på samlebåndet** står i `NIVEAUER` i `js/sim_baand.js`: tiden er den
tid, et glas er om at køre hele båndet, og `max` er antal glas på båndet ad
gangen.

**Kemichaels replikker** står nederst i `js/data.js`.

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at alle 127 formler
går op med de mindste tal og har parentes de rigtige steder, at alle rigtige svar
godkendes (også med hævet skrift og mellemrum), at grundsættet kun bruger
kompendiets ioner, at beryllium og de elleve sammensatte ioner fra kemi B kun er
med bag kontakten, at kontakten bytter de elleve glas og kan slås fra igen uden
tab, at en ny levering giver 30 andre glas med de lette først og huskes, at
Afslut spillet viser arket med listen, at faremærkerne kun er de to piktogrammer, at over 50 typiske fejl giver
den rigtige besked, at der er hint og svar til alle 165 felter, at sproget
holder reglerne, at begge faner kan gennemføres, at løste glas på hylden har
formlen på etiketten, at samlebåndets hylde har plads til otte glas, at
præsentationen er væk, og at K ikke henter Kemichael ind, at niveau 1-3 begynder med de lette stoffer, at glassene på
båndet er mindst 130 px på en skærm på 1366 × 768, at den revne etiket på
båndet altid har tekst (alle 127 stoffer), og at layoutet holder
fra 520 × 480 til 1500 × 900 (og på 1229 × 552 i den brede opstilling), og at papirkortet virker og holder sig i kortZone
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

## Tilbuddet om præsentationen (fjernet 9. dec. 2026)

Fra 24. sept. til 9. dec. 2026 stod der Start præsentation og Nej tak på
samlebåndet, og K viste Kemichaels præsentation på begge faner. Den er taget
ud i den lette gennemgang (nederst), og fanerne indlæser ikke længere
`../kemichael/praesentation.js` og `.css`.

## I menuen

Siden 23. september 2026 er den c2.3 i `animationer/kemi-c-filer/samling_c2.html`
(knappen med `data-emne="c2.3"`, der peger på
`../superanimationer/kemikalielageret/index.html`). Delte links via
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
* **Det første glas på hver hylde har tre svar** (regel 14; fra 9. dec. 2026 de to første, og kontakten Valgmuligheder, se nederst). De forkerte er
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

## Udbygget lager (5. dec. 2026)

Brugeren: "man møder mange af de samme salte. Kan du ikke udbygge lageret, så
man kan møde forskellige ioner ... en knap, hvor man udbygger ionerne til
B-niveau ... hvori chromat skal ligge. Jeg savner også en afslut spil knap,
så man kan komme direkte til highscore."

* **Lageret har 127 stoffer.** 89 med ioner fra kemi C (de 30 + 59 nye, fx KCl,
  CaF₂, Mg₃N₂, CuI, Ag₂O, ZnS, Ca(OH)₂, NH₄NO₃, CaCO₃, Fe₂(SO₄)₃ og Zn₃(PO₄)₂) og
  38 med ioner fra kemi B (de 11 + 27 nye, fx MnO₂, Cr₂O₃, CoCl₂, NiCl₂, PbI₂,
  HgS, NaNO₂, NaClO, KClO₃, NaCN, CaC₂O₄, PbCrO₄ og Ag₂CrO₄; (NH₄)₂Cr₂O₇ er
  taget ud 9. dec. 2026).
  NaCl er bevidst ikke med (påskeægget "Det står i et andet skab").
* **Leveringer** på reolen, se Lageret. Knappen *Sæt alle glas tilbage* er
  blevet til *Ny levering af glas*.
* **Samlebåndet** trækker fra hele lageret (C eller C + B), ikke kun fra reolen.
* **Kontakten** hedder stadig *Sværere ioner* og er flyttet ned i scenen og
  panelet; den giver 50 % bonus på samlebåndet (se Sværere ioner).
* **Kassen** på samlebåndet har mærkatet "SORTERES / SNART / skrevet i 2009"
  (før "UKENDT / siden 2009"), så eleverne kan se, at det er sarkastisk.
* **Afslut spillet** står i panelet under Pause, mens båndet kører eller holder
  pause. Det stopper spillet og viser arket med resultatet, navnefeltet og
  listen. Samme highscoreliste som før for både C og B (en liste for B kræver
  en ny liste i Apps Script).
* **Lange navne på små glas.** På båndet rykker rivekanten ned, til navnet kan
  læses, og natrium / hydrogen- / carbonat og kalium / per- / manganat deles
  på tre linjer, når det er nødvendigt (`FORSTAVELSE` i `js/tegning.js`).
* **Faremærkerne** for de nye stoffer er et bedste skøn ud fra CLP og
  sikkerhedsdatablade, som de gamle.
* De nye ioner ClO⁻, ClO₃⁻, NO₂⁻, SO₃²⁻, CN⁻ og C₂O₄²⁻ har forvekslinger i
  `js/tjek.js` (nitrit for nitrat, sulfit for sulfat, hypochlorit for chlorid).
* Rettet: uden adresse til listen tegnede arket ikke forfra, når listen ikke
  fandtes (selvtestens ene fejl fra før).

Selvtesten: 439 påstande, ALT OK.

### Større glas på bordet (5. dec. 2026)

Brugeren: teksten på lageret er "lidt for småt ... den aktuelle flaske og ioner
må gerne være større ... måske skal hylderne rykkes lidt op". Reolen er lavere
(`storMin` = H · 0,32 − 80, mellem 130 og 380), skuffepladen under bordet er
lidt lavere (`bordY`), og glasset på bordet må blive op til 400 px. Det har den
brede etiket fra samlebåndet (`bredEtiket`, `opgave`) og `stor: true`, så
navnet må blive op til 30 px og formlen op til 42 px. Ionkuglerne må blive op
til radius 46, ionnavnet under kuglen op til 21 px og summerne op til 25 px.
Hyldeglassene er ca. 10 % mindre på mellemstore skærme (1536 × 864: 81 px mod
89 px før; glasset på bordet 178 px mod 130 px). Selvtesten kræver nu, at
glasset på bordet er mindst 1,3 gange så højt som hyldeglassene; grænsen for
hyldeglassene er sænket til 95 / 70 px. 442 påstande, ALT OK (?v=lager5dec3).

### Sværere ioner vælges før spillet (5. dec. 2026)

Brugeren: en kontakt, der ikke kan slås til og fra undervejs, "giver ikke
mening"; den skal kun være der, når man starter spillet (en slags hardcore
mode). Kontakten i panelet er nu skjult, mens båndet kører eller holder pause,
og står under Start/Spil igen, når båndet står stille. Kontakten på lageret kan
altid slås til og fra; et spil, der er i gang, trækker stadig fra det sæt, det
blev startet med (`svaerSpil` i `traek`), og bonussen følger også det. ?v=lager5dec4,
selvtest 444 påstande, ALT OK.

### Sværere ioner ved Spil igen, og Spring over (5. dec. 2026)

Brugeren: kontakten skal være "ved siden af spil igen", og man skal kunne
"skippe highscore, hvis man ikke har lyst til at taste sit navn ind".
Kontakten er flyttet fra panelet ind på arket over båndet, lige til venstre for
Start samlebåndet / Spil igen (`knapper()` i sim_baand.js, lys udgave
`.ark-kontakt`). Arket er kun fremme, når båndet står stille, så kontakten kan
ikke slås til under et spil. Begge kontakter bruger `NK.saetSvaer` (app.js).
Ved navnefeltet står Spring over ved siden af Sæt på listen: feltet forsvinder,
og der står "Resultatet kommer ikke på listen." Rettet samtidig: kunne et
resultat ikke sendes, kunne man ikke prøve igen. ?v=lager5dec5, selvtest 448
påstande, ALT OK.

### Lette første niveauer, Sværere ioner slået fra (5. dec. 2026)

Brugeren: "Sværere ioner skal default være slået fra", og de første to niveauer
skal være nemme forbindelser med de almindelige ioner, der går nemt op, gerne
dem, bogen nævner mest; næste niveau Al³⁺ og ikke-metallerne med "lidt
uregelmæssige ionnavne", "så bliver man ikke ydmyget ved første glas".

* Sværere ioner huskes ikke længere og er slået fra, hver gang siden åbnes.
* Niveauerne: 1 Skriv formlen og 2 Skriv navnet med metaller fra hovedgruppe 1
  og 2 og fluorid, chlorid, bromid eller iodid (`let_` i sim_baand.js); 3 "Oxid,
  nitrid og Al³⁺" (resten af den øverste hylde); 4 "Navne med romertal"; 5
  Sammensatte ioner; 6-12 blandet; 13 umenneskeligt. Blandet-niveauerne er
  syv i stedet for ni (5,8 s til 2,7 s), så en perfekt spiller stadig når
  niveau 13 efter 6-7 minutter.
* Blandt lige lette stoffer kommer dem, kemibogen C nævner flere gange, først
  (`I_BOGEN`: KCl, KI, NaF, MgCl₂, CaCl₂, MgO, CaO, Na₂O, Al₂O₃, AlCl₃; optalt i
  kapitler og opgaver). Det første glas er altid KCl, KI eller NaF.
* Et stof, der har været med i spillet, kommer sidst i posen (`sete`), så de
  tolv første glas er tolv forskellige stoffer.

?v=lager5dec6, selvtest ALT OK.

### Langsomt tempo (5. dec. 2026)

Brugeren: "en skilpaddemode ... I langsomt tempo går båndet i ½ hastighed, og
hastigheden accelererer også kun med ½ progression. Hvis man ... har ramt den
rigtige, så kommer den ny med det samme ... I langsomt tempo får man ikke
points, men der bliver talt streaks.. så man kommer ikke på highscore".

* Kontakten Langsomt tempo står på arket til venstre for Sværere ioner og er
  slået fra, når siden åbnes (`NK.indstil.langsom`, huskes ikke). Valget gælder
  hele spillet (`this.langsom`, sat i `start`).
* `tempo()` er 2 i langsomt tempo: `tid` og `hvert` fordobles på hvert niveau,
  så farten er halv, også når den stiger.
* Et rigtigt svar giver ingen point; stimen tæller, og `bedsteStime` huskes i
  spillet ("Stime 5", "Stime 10" popper op). Er båndet tomt efter et rigtigt
  svar, kommer det næste glas med det samme.
* Panelet viser Stime / bedste i stedet for Point / rekord, kortet viser
  "Langsomt tempo · stime · liv · bedste stime". Ved slut: "Bedste stime: N
  rigtige i træk", ingen rekord, intet navnefelt, intet sendes. Klares niveau
  13, er spillet "klaret" (ingen robot).
* Rettet en test, der kunne fejle tilfældigt: "samlebåndet trækker også sværere
  stoffer" bruger nu et blandet niveau, fordi niveau 1-2 kun har lette salte.

?v=lager5dec7, selvtest ALT OK.


## Reol og samlebånd fra ChatGPT (8. dec. 2026, godkendt af Niels samme aften: "Ja tak det er fint")

Niels: "kig gerne C-niveaubogens animationer fra kapitel 1-4, og se om der ikke
er nogen her som bare lige kan upgraderes lidt med nogle chatgpt-animationer".
Reolen på fane 1 og samlebåndet på fane 2 var flade rektangler ved siden af
ChatGPT-krukkerne, -kassen og -maskinen.

* **Reolen** (`T.reol`) er en ChatGPT-reol af egetræ med bagvæg af lodrette
  brædder. Den skifter bredde og højde med skærmen (318-1228 px bred, brætterne
  9-14 px), så billedet er skåret i stykker, der strækkes hver for sig:
  bagvæggen i hvert rum, hyldebrætterne, bunden, stolperne og topbrættet (i tre
  dele, så enderne ikke strækkes, `T.braet`). Hylderne, skiltene og glassene står
  præcis, hvor de stod.
* **Hylden på væggen** på fane 2 er reolens topbræt (`T.braet`).
* **Samlebåndet** (`T.baand`) er en ChatGPT-transportør: stålramme med bolte,
  ruller i enderne og stålben med fodplade (`T.ben`). Rammen er gentaget med én
  bolt ad gangen, så boltene ikke bliver ovale. Det tynde gummibånd ovenpå har
  stadig stregerne, der viser, at det kører. Båndet er 26 px højt (før 24).
  Kassens to ben er de samme stålben.
* Stykkerne ligger i `bil/reol.webp` (21 KB) og `bil/baand.webp` (5 KB);
  pladserne står i `STYKKE` i `js/sprites.js`. Prompterne, originalerne og
  `vaerktoej/proces.py`, der skærer og skriver tallene, ligger i
  `~/NK_Undervisning/animationsforslag/sc2.3_kemikalielageret-figurer/`.
* Er billederne ikke hentet, tegnes den gamle reol og det gamle bånd.

?v=lager8dec (sprites.js, tegning.js, sim_baand.js), selvtest ALT OK.

## Den lette gennemgang (9. dec. 2026)

Kø nr. 7 i "Den lette gennemgang" i `../REGELSAET.md`: præsentationen ud,
første opgave forståelig, layoutet i 1229 × 552, 1536 × 690 og 1920 × 1080.

* **Præsentationen er væk.** Tilbuddet i samlebåndets panel, tasten K,
  `startIntro`, `springIntro` og `opdaterIntro` i begge faner, trinnene
  (`D.INTRO_LAGER`, `D.INTRO_BAAND`) og hooks i `js/laerer.js` er fjernet.
  Kemichaels to replikker (hele lageret har etiketter; ny rekord eller alle glas
  i kassen) er der stadig.
* **Den brede opstilling på lageret** (`lay.bred` i `js/sim_lager.js`): på en
  lav og bred scene, hvor glassene på hylden ellers ville blive under 40 px (fx
  1229 × 552, en bærbar med 125 % skalering, og 1366 × 640), står reolen i fuld
  højde til venstre, og plakaterne (side om side), Ny levering, det store glas,
  kuglerne og etiketmaskinen står til højre for den. Før dækkede hyldeskiltene
  glassene, og plakaterne var masede. 1536 × 690 og større er uændret.
* **Startkortet på samlebåndet** er en kolonne, hvor highscorelisterne bliver
  lavere og kan rulles, så Langsomt tempo, Sværere ioner og Start altid kan ses.
  På en smal scene (under 1000 px) er der 100 px til Kemichael ved siden af
  arket i stedet for 170, og på et lavt ark kan knapperne bryde om.
* Figurerne er ikke fornyet: reolen og båndet kom fra ChatGPT 8. dec. 2026, og
  glassene, kassen og maskinen 4. dec.

?v=lager9dec (stil.css, data.js, sim_lager.js, sim_baand.js, laerer.js, app.js),
selvtest ALT OK.

## Kontakten Valgmuligheder (9. dec. 2026)

Niels: "i de første 2 glas bare får valgmuligheder.. herefter skifter togglen
automatisk til at man selv skriver.. og hvis man så ikke føler man er klar, så
skal det være tydeligt, at man kan selv kan toggle den tilbage til
valgmuligheder."

* Kontakten **Valgmuligheder** står i lagerets korts øverste højre hjørne, mens
  et spørgsmål står på kortet. Slået til vælger eleven mellem tre svar, slået fra
  skriver eleven selv i feltet. Den skifter også det spørgsmål, eleven står i.
* Har eleven ikke rørt den, har de to første glas på hver hylde tre svar, og
  resten har feltet. På det første glas på en hylde, hvor den selv er skiftet
  til at skrive, står beskeden "Nu skriver du selv svaret. Slå Valgmuligheder
  til, hvis du hellere vil vælge." i svarrækken, og kontakten har en gul ramme
  (én gang pr. hylde pr. besøg).
* Har eleven rørt den, gælder elevens valg alle glas og huskes i browseren
  (`nk-sc2.3-valg`), til der kommer en ny levering. Så styrer den sig selv igen.
* Kode: `medValg`, `valgAuto`, `skiftValg` og `glemValg` i `js/sim_lager.js`;
  udseendet `.kort-kontakt` i `css/stil.css`. Stjernen gives som før.

?v=lager9decb (stil.css, sim_lager.js), selvtest ALT OK.
