# sc5.6 Mængdeberegning

Superanimation om mængdeberegningsskemaet: fra gram til gram går vejen
altid over mol, og kender man to masser, bestemmer det stof, der slipper op
først, hvor meget der dannes. Åbn `index.html`. Mappen henter kun filer inde
fra sig selv. Ingen `fetch` og ingen moduler, så den virker fra harddisken.

## Bestillingen

1. **Pointen:** koefficienterne gælder stofmængder, ikke masser. Vejen fra
   gram til gram går derfor over mol (m → n → n → m), og ved to kendte
   masser bestemmer det stof, der slipper op først, resten.
2. **Afløser** `kemi-c-filer/c5.5_opgave_mængdeberegningsskema.html`. Med fra
   den gamle: skemaet med m, M og n under hver formel, de fem opgaver (kul,
   methan, Haber-Bosch, magnesium og saltsyre, propan) med nye tal hver gang
   og knappen Nye tal, afstemning først, felter der låses op ét ad gangen og
   en fri udgave (den gamle "øvet-tilstand"), valget af det begrænsende stof,
   massebevarelsen og mellemregningerne som pæne beregninger. Ud: konfettien.
   Mentorboksen er blevet til linjen i opgavekortet, hvor hintene også står.
3. **Naboerne:** `c1.4` ejer afstemning, `sc5.1` molarmassen alene, `sc5.2`
   m = n · M og N, `c5.3` n = m / M alene og `sc5.4` forholdet i mol. Her
   bruges de sammen. `c5.10` ejer betydende cifre.
4. **Loftet:** 3 faner og 12 reaktioner. Fane 1: 4 opgaver, 2 vægte, højst
   4 poser pr. side. Fane 2: 5 opgaver, skålvægten i 2 af dem. Fane 3: 6
   opgaver, højst 6 poser af hvert stof.
5. **Layoutet:** scene plus panel som `sc5.1`, `sc5.2` og `sc5.4`. Tavlen med
   skemaet er stjernen; under den et bord, der går ned til scenens bund.

Brugerens valg (25. sept. 2026): tre faner uden knapper til præsentationen.
9. okt. 2026: Kemichael ved katederet er taget helt ud (han hører til i
laboratoriet), scenen har fået hans bånd, og hintknappen er blevet gul, så
eleven altid kan finde hjælpen selv.

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Mængdeberegningsskemaet (`#vej` virker stadig) | svarer i kortet på tre opgaver, ét felt i skemaet ad gangen (se "Runde T12" nederst) | pulver bliver til poser med 1 mol, poserne går gennem pilen i forholdet, og det nye stof vejes |
| 2 | Hele skemaet | afstemmer, regner molarmasserne og udfylder hele skemaet, trinvis eller frit | skemaet som i en rapport; massen er bevaret |
| 3 | Begrænsende mængde | regner to stofmængder, vælger hvem der slipper op først, og regner produktet | poserne reagerer i hele sæt, og resten ligger tilbage |

**Vejen.** Fire reaktioner med faste stoffer, så begge sider kan vejes: jern
og svovl, magnesium, aluminium og jern af jernoxid (forholdet 1 : 1, 2 : 2,
2 : 4 og 4 : 2). Det andet stof er i overskud og har en grå streg i skemaet.
Molarmasserne står i skemaet og på krukkerne. Når n af det kendte er rigtig,
bliver pulveret på vægten til poser med 1 mol. Når n af det søgte er rigtig,
går poserne ind i reaktionspilen, og det nye stofs poser kommer ud i
forholdet. Når massen er rigtig, kommer poserne på vægten til højre, og
displayet tæller op. Pilene på tavlen viser vejen: / M ned, forholdet på
tværs og · M op.

**Skemaet.** Kul (uden afstemning, O₂ regnes der ikke på), Haber-Bosch,
methan, propan og fotosyntesen (produktet er kendt, og CO₂ skal findes). Ved
methan og propan skal alle felter udfyldes, og en skålvægt står foran
tavlen: reaktanterne i venstre skål, produkterne i højre. Hver masse, der er
fundet, lægges i sin skål, og vægten står lige, når den sidste er fundet.
Summerne står på skiltene ved siden af og i beregningerne. Trinvis åbner ét
felt ad gangen (den gamles standard); Frit åbner dem alle (huskes i
browseren).

**Begrænsende mængde.** Jern og svovl, magnesium og saltsyre (den gamle
opgave 4), knaldgas, Haber-Bosch, methan i en lukket beholder og aluminium og
chlor. Masserne står på skilte på bordet. Når en stofmængde er rigtig, står
stoffet som poser. Så vælger eleven, hvem der slipper op først (knapperne i
opgavekortet eller et klik på poserne). Poserne reagerer i hele sæt; det,
der er til overs, får en orange ring, og det andet er "sluppet op".
Produktets poser kommer først ud af pilen, når eleven har regnet dets
stofmængde, så antallet af poser ikke afslører svaret. Et
forkert valg afvises ikke: reaktionen viser, hvad der slap op, og linjen i
opgavekortet forklarer ud fra fejlen (færrest mol, men koefficienterne er ikke brugt).
Begrundelsen står som pæn beregning: n(Mg)/1 og n(HCl)/2.

**Linjen i opgavekortet** siger, hvor man er, og næste skridt, fx "Fra gram
til gram går vejen over mol. Skriv stofmængden af Fe.", og bagefter fejlen
(rød), rosen (grøn) og hvad der skete. Et klik på en vægt eller en pose giver
et kort svar i samme linje, som forsvinder igen efter fire sekunder.

**Hint og svar.** Den gule knap i opgavekortet er hjælpen: Giv hint skriver
hintet i linjen lige over knappen og lader det, hintet handler om, lyse op i
skemaet; knappen bliver så til Vis svaret (kun et omrids, så den ikke
frister), der udfylder feltet og skriver beregningen og næste skridt i
linjen. Efter et forkert svar lyser den gule knap stille op, til linjen
skifter igen. Der er ingen Kemichael og ingen knapper til præsentationen.

Direkte links: `index.html#skema` og `index.html#begr`.

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning ·
<kbd>R</kbd> nye tal · <kbd>Enter</kbd> tjek feltet eller næste opgave ·
<kbd>Esc</kbd> luk.

### Det nye i forhold til den gamle animation

* **Vejen er en scene:** vægte, poser med 1 mol og reaktionspilen viser, hvad
  hvert tal i skemaet betyder.
* **Pilene i skemaet** viser, hvor hvert tal kommer fra.
* **Skålvægten** viser massebevarelsen i stedet for en sætning om den.
* **Det begrænsende stof** ses som poser, der reagerer i hele sæt, og et
  forkert valg har en konsekvens i stedet for "prøv igen".
* **Fejlbeskederne kender fejlene:** ganget i stedet for divideret, brøken
  vendt om, koefficienterne brugt på gram, koefficienten regnet med i
  molarmassen, tallet efter et grundstof glemt, massen skrevet af og kommaet.
* **Fotosyntesen** er ny: produktet er kendt, og en reaktant skal findes.
* **Magnesium og saltsyre** er flyttet til fane 3 sammen med fem andre.
* **Hjælpen er én gul knap:** Giv hint, så Vis svaret. En opgave, der er løst
  uden at se svaret, får en stjerne.

## Papirkortet (6. nov. 2026)

Alle tre faner har ét lyst papirkort øverst i midten af scenen (`js/fane.js`,
`../faelles/papirkort.css/js`). Kortet har opgaven med etiketten "Opgave 2 af 4",
næste skridt, fejlen, Giv hint (gul kant) og Indsend svar (grå, til der står et
tal i feltet). Tallene skrives stadig i felterne i skemaet; Enter eller Indsend
svar sender feltet ind. På fanen Begrænsende mængde vælger svarene og poserne kun.
Når opgaven eller valget er klaret, bliver kortet stående med forklaringen, og
Næste står, hvor Indsend svar stod. Panelet har beregningerne, opgavelisten og
Nye tal. Ingen statuslinje nederst. Rundvisningen peger nu på kortet i scenen
(`#vej-skort` osv.; de gamle ankre `#vej-kort` fandtes ikke længere).
Molekylnavnene var allerede dioxygen, dinitrogen, dihydrogen og dichlor.

## Filer

```
index.html          markup for de tre faner, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc5.4's). NB: decimaltal med PUNKTUM i CSS
sprites/            vægten, vejebåden og pulverglasset (som sc5.2), skålvægten (som sc5.1)
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred, tal (som sc5.4)
js/data.js          atommasserne, stofferne, reaktionerne, opgaverne og replikkerne
js/tjek.js          tjek af molarmasser, stofmængder, masser og koefficienter; beskederne ved fejl
js/sprites.js       indlæser SVG-filerne; MAAL har koordinaterne i dem
js/tegning.js       rummet, tavlen, krukken, vægten, pulveret, posen med 1 mol, pilene og skålvægten
js/skema.js         skemaet på tavlen: modellen for hver celle, felterne, pilene, hint og beregninger
js/fane.js          det, fanerne deler: opgavelisten, knappen, tjekket, linjen i kortet og hintene
js/vej_opgaver.js   fane 1: opgaverne, trinene, kortet, hint, fri leg (runde T12)
js/sim_vej.js       fane 1: scenen, skemaet, arket og vægtene
js/sim_skema.js     fane 2
js/sim_begr.js      fane 3
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, teorien, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
_sprites.html       udviklerværktøj: viser tegningerne alene
```

## At rette i den

**Atommasserne** står i `D.ATOMMASSE` i `js/data.js` i hundrededele; alle
molarmasser regnes af dem og formlen. **Stofferne** står i `D.STOFFER` med
navn, farve (pose og pulver) og tilstand. **Reaktionerne** står i `R`.
**Opgaverne** står i `D.VEJ`, `D.SKEMA` og `D.BEGR`: `n` er de stofmængder,
opgaven kan starte med (masserne skal gå op i hele hundrededele, og ved
skålvægten skal hver masse gøre det), `spoerg` er felterne i den rækkefølge,
de låses op. Fane 3 har `std`, tallene første gang, og "Nye tal" trækker
blandt dem, `muligeTal` i `sim_begr.js` giver (1 til 3 hele sæt, 0,5 til 2
mol til overs, højst `D.BEGR_MAKS` poser). **Hintet til afstemningen** står i
`D.AFSTEM_HINT`, **linjerne i opgavekortet** i `D.INTRO`, `D.FAERDIG`, `D.ROS`
og `D.ROS_OPGAVE`.

**Fejlbeskederne** står i `js/tjek.js`. Et tal godkendes, når det højst er
1 % fra facit (molarmassen 0,3 %).

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at skemaerne er
afstemt med de mindste hele tal, at de 22 molarmasser passer med tabellen,
at masserne går op i hele hundrededele, at massen er bevaret for alle tal,
at det begrænsende stof er det rigtige for alle tal og for 30 træk med nye
tal, at 18 typiske fejl giver den rigtige besked, at sproget holder
reglerne (også alle linjer, opgavekortet siger undervejs), at alle tre faner
kan gennemføres ved at skrive i felterne (også frit og bagfra, med hint og
svar og med et forkert valg), at vægtene og skålvægten ender rigtigt, at
hint og svar kun kommer, når eleven trykker på den gule knap, at knappen
lyser op efter en fejl, og at layoutet holder fra 520 × 380
til 1500 × 900. Den kræver en lokal server eller Chrome med
`--allow-file-access-from-files`. Den lægger elevens gemte fremskridt tilbage
bagefter. Sidst kørt 9. oktober 2026: ALT OK (101 påstande).

## Forenklinger

* Atommasserne har to decimaler (som sc5.1), så M(CH₄) er 16,05 g/mol og
  ikke 16,04 som i den gamle. Til gengæld går massebevarelsen op på
  hundrededele.
* Masser og molarmasser skrives med to decimaler, stofmængder med tre
  betydende cifre. c5.10 ejer betydende cifre, så et svar med flere cifre
  godkendes.
* Posen med 1 mol er et billede af en portion, ikke en rigtig pose. En halv
  pose er 0,5 mol.
* I fane 1 er begge stoffer faste, så de kan vejes. Gasser og væsker står kun
  i skemaet og som poser.
* Hydrogenchlorid regnes som stoffet HCl, ikke som saltsyrens opløsning
  (som i den gamle).
* På skålvægten ligger masserne som poser med massen på; vægten tipper efter
  forskellen på de kendte masser (samme fysik som sc5.1).
* I fane 3 reagerer poserne i hele sæt på én gang. Der er ingen hastighed
  eller ligevægt.

## I menuen

I menuen fra 26. sept. 2026 som c5.5 i `kemi-c-filer/samling_c5.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c5.5_opgave_mængdeberegningsskema_oldversion.html`.

## Opgavelisten låser titlerne op (21. nov. 2026)

Listen viser kun titlen på de løste opgaver og den, eleven er ved; de kommende står som et nummer med en grå streg og kan ikke klikkes, til de er nået (`aabenOpgave` i `js/fane.js`).

## Runde T12: fane 1 uden panel (27. nov. 2026)

Niels: "Kan du begynde på T12 (også selvom vi ikke er helt færdige med T11?)".
Som ved T11 er det et første udkast efter REGELSAET uden forslag først.
Gennemgangen 21. nov. dømte fanen "lidt meget": kort, tavle, to krukker, to
vægte og pilen var fremme på én gang, og det halvfede spørgsmål spurgte efter
slutresultatet, mens trinet ("Skriv stofmængden af Fe") kun stod i den lille
linje. Svarene blev skrevet i felter på tavlen, og beregningerne og
opgavelisten stod i panelet.

* **Intet panel** (regel 2-3). Tre opgaver i rækken øverst med Start forfra
  og Fri leg (regel 57), kortet centreret under rækken med en fast plads, der
  måles i en usynlig kopi (regel 4). Motoren er `js/vej_opgaver.js`, en
  kopi af sc4.7's `vand_opgaver.js` (T11) med to slags trin: "valg" (tre
  svar) og "regn" (formlen blandt tre knapper og tallet i et felt i kortet).
  Fanen bruger ikke længere `js/fane.js`; fane 2 og 3 gør.
* **Tre opgaver** i stedet for fire (regel 51, 61): Jern og svovl (tre svar
  på hvert trin, de forkerte er typiske fejl med hver sin forklaring), Mere
  jern (samme reaktion, nu formlen og tallet selv) og Aluminium brænder, som
  begynder med et kort trin om den nye reaktion: "Hvor mange mol
  aluminiumoxid dannes der af 4 mol aluminium?" (regel 42). Magnesium og
  jern af jern(III)oxid er med i den fri leg.
* **Spørgsmålet følger feltet** (regel 5, 43): "Hvor mange mol jern er
  111,70 g jern?", "Hvor mange mol jern(II)sulfid dannes der af 2,00 mol
  jern?", "Hvor mange gram er 2,00 mol jern(II)sulfid?". Efter et rigtigt
  svar bliver kortet på spørgsmålet med forklaringen, og eleven trykker selv
  videre. Hinttrappe med tre hint og så Vis svaret.
* **Skemaet viser "?"** med gul ramme i den celle, kortet spørger om, og
  tomme stiplede pladser i de andre (regel 28, 38). Rækkerne har ordet over
  symbolet: Masse / m (g), Molarmasse / M (g/mol), Stofmængde / n (mol)
  (regel 34). Pilene for vejen er · 1/M, · forholdet og · M med vandret
  brøkstreg (Niels 24. nov.: "aldrig '/' som division"; gælder alle tre
  faner, også hintet og fejlbeskederne via `NK.Tjek.htmlBesked`).
* **Beregningen på et lyst ark** til højre for skemaet, der vokser linje for
  linje med et navn i ord over hver linje (regel 28-29). Før første linje er
  arket en stiplet plads. Bliver en linje for lang, brydes den før et
  lighedstegn (regel 50). På en skærm smallere end 900 px er der ikke plads
  til arket.
* **Delene på bordet dukker op, når de bruges** (regel 13): reaktionspilen,
  når stofmængden af det kendte stof er fundet (i opgave 3 fra start), og
  vægten til højre er en stiplet plads, til stofmængden af det søgte stof er
  fundet. Ingen gul bue-pil fra pulveret mere. Scenen står samlet i midten
  (regel 32), og et klik i scenen under et spørgsmål får kortet til at blinke.
* **Fri leg:** rækken viser de fire reaktioner og Nye tal i stedet for
  opgaverne, kortet har et rødt kryds, og det grønne kort fører til nye tal.
  Efter sidste opgave er fri leg slået til uden grøn knap (som T10 og T11).
* **Teorien** er det lyse ark med henvisning til Kemibogen C 5.5 (regel 31).
* **Sprog:** jern(II)sulfid som i C 5.5 (også fane 3), fanen hedder Fra gram
  til gram (regel 46). Rettelserne står i `.claude/spoergsmaal-og-start/ret/t12.json`.
* Selvtesten tester den nye fane med klik i kortet (spørgsmålene, svarene,
  formlerne, feltet, fejlbeskederne, hinttrappen, Vis svaret, stjernen,
  låste titler, fri leg, Start forfra og kortets plads i alle trin i 1400 ×
  860, 1100 × 760 og 1000 × 640). Fane 1's layout testes fra 1000 × 640
  (regel 47). ALT OK (146 påstande) 27. nov. 2026.

## Runde T12b: grafikken fortæller det (1. dec. 2026)

Niels: "Undgå gram til gram.. bare kald det mængdeberegningsskemaet. Pas på med at ændre for meget, for det er
grundlæggende allerede rigtig godt ... de små sække er meget små.. og det er ikke helt tydeligt at det er 2 mol ...
få skemaet til at spille lidt mere sammen med grafikken. I fanen med begrænsende mængde.. så bliver grafikken lidt
hurtigt og vupti nede i bunden.. man når ikke at forstå den logik der ligger bag". To nye regler i REGELSAET: 71
(gennemføres uden at læse teksten) og 72 (ingen animation, mens eleven kigger et andet sted).

* **Navne:** fane 1 hedder Mængdeberegningsskemaet. Fane 2 hed Skemaet og hedder nu Hele skemaet, så de to kan
  skelnes (Claudes valg). `#vej` og `#skema` virker stadig.
* **Fane 1, poserne** er fire gange så høje som før (120 px mod 29 px på Niels' skærm, 1536 × 690), står på bordet mellem vægten og
  pilen og har massen på ("1 mol, 55,85 g"). Over dem er der et skilt som feltet i skemaet: "? mol" med gul ramme under
  spørgsmålet og "2,00 mol" med grøn ramme bagefter. Før svaret står én pose og "× ?". Vægten til venstre tømmes 55,85 g
  ad gangen, og til højre fyldes den 87,91 g ad gangen. Stiplede omrids viser, hvor poserne stod.
* **Fane 1, filmen** (regel 72): svaret flyver fra kortet ned i skemaet (`vej-flyver`), derfra flytter poserne sig, og til
  sidst kommer linjen på arket og forklaringen med Næste. Imens siger kortet kun "✓ Rigtigt" (tilstanden `film` i
  `js/vej_opgaver.js`, `startFilm` og `slutFilm` i `js/sim_vej.js`). Et klik eller Enter springer til slutningen.
* **Fane 3:** hvert stof har sin hylde, og poserne kommer ud af feltet i skemaet, hvor eleven lige har skrevet. Efter
  valget sker der intet af sig selv: eleven klikker på bakken og fylder ét sæt ad gangen. Klikket efter det sidste hele sæt
  viser den plads, der mangler (orange), og det andet stof går tilbage som "til overs". Begrundelsen i panelet kommer
  først bagefter. Under valget står kun spørgsmålet på kortet, så tavlen ikke hopper. Hintet har brøkstreg.
* Rækkernes ord (Masse, Molarmasse, Stofmængde) står også i skemaet på en lav skærm, og arkets skrift bliver mindre, hvis
  linjerne ellers ikke kan være der.
* Selvtesten: ALT OK (153 påstande), også i 1536 × 690.

## Runde T12c: se igen, og tåler zoom (1. dec. 2026)

Niels: "Jeg synes stadig at animationen sker så snart man trykker på svovl.. og man kan ikke få lov til at se den igen.
Desuden er animationen ret sårbar overfor scrolling."

* **Se igen** (`.se-igen` på bordets forkant, fane 1 og 3): på fane 3 kører alle sæt én gang til af sig selv med en pause
  før hvert (`a.fase` 3), og på fane 1 vises den sidste film igen. Kortet er urørt imens.
* **Fane 3:** kun et klik på bakken starter et sæt. Et klik på sækkene gør ingenting, mens bakken venter, og et klik
  for meget springer ikke et sæt over.
* **Zoom og scroll:** `../faelles/skala.js` lægger siden ud i mindst 1100 × 640 punkter og skalerer den ned, så intet
  overlapper, når man zoomer ind (Ctrl og scroll), eller vinduet er lille. Siden og scenen kan ikke scrolles. Under 700 px
  (telefon) er alt som før. Selvtesten kører også
  1229 × 552, 1024 × 460 og 768 × 384. ALT OK (164 påstande).

Venter på Niels' feedback.

## Figurrunde 4. dec. 2026

Nye ChatGPT-figurer (R27):

- Vægten (fane 1): `bil/vaegt.webp`. Cifrene står i displayets vindue x 72-168,5, y 63-89 i kassen 240 x 130.
- Krukkerne (fane 1): `bil/krukke.webp` med blank etiket i x 8,7-91,2, y 54,8-106,5.
- Skålvægten (fane 2): `bil/skaal_fod.webp`, `bil/skaal_arm.webp`, `bil/skaal_skaal.webp`. Viseren går til skalaY 243 (+ 8).
- Sækkene med 1 mol (fane 1 og 3): `bil/saek.webp`, bleget jute, der farves med stoffets farve. Gasserne har stadig den lyse, klare pose, og de stiplede omrids tegnes som før.
- Vejebåden (fane 1): `bil/vejebaad.webp` (hele bakken) og `bil/vejebaad_for.webp` (kun forkanten). Bakken tegnes først, så bunken og til sidst forkanten. Kassen er 120 x 44 (bakken står på y 43,4), og bunken står på bundens forkant i y 27 (`BIL_MAAL.vejebaad`).

Spritene kommer fra den fælles mappe `~/NK_Undervisning/animationsforslag/vaegt-og-krukker-figurer/` (prompter, originaler og `proces.py`) og er de samme i sc5.1, sc5.2, sc5.4 og sc5.6. De er lagt i de gamle SVG-filers kasser, så tallene i `MAAL` passer til begge; de tal, der kun gælder billederne (displayets vindue, knapperne, etiketten, skalaen, vejebåden), står i `BIL_MAAL` i `js/sprites.js`. Er et billede ikke hentet, tegnes SVG-filen som før. Tal, tekst, indhold og molekyler tegnes stadig af animationen.
