# sc4.1 Alkaners kogepunkt

Superanimation om alkaners kogepunkt: jo mere molekylerne rører hinanden, jo
højere koger stoffet. Åbn `index.html`. Mappen henter kun filer inde fra sig
selv, bortset fra Kemichael (`../../v2/kemichael/kemichael.js`). Ingen `fetch`
og ingen moduler, så den virker fra harddisken.

## Bestillingen

1. **Pointen:** jo mere molekylerne rører hinanden, jo stærkere holder de
   sammen, og jo højere er kogepunktet. Lange kæder koger ved højere
   temperatur end korte, og forgrenede koger lavere end lige.
2. **Afløser** `kemi-c-filer/c4.1_alkaner_kogepunkt.html`, brugerens første
   animation. Med fra den gamle: temperaturen, man skruer på, mærkerne for
   smeltepunkt og kogepunkt, molekylerne som kæder af kugler, farverne efter
   tilstand (grå fast stof, orange væske, blå gas), metan, pentan,
   2,2-dimethylpropan og octan, blandingerne (nu spillet på fane 3),
   pauseknappen og knappen "Antænd damp" (nu en tændstik, der er et påskeæg).
3. **Naboerne:** `c4.2` ejer zigzagformler, `c4.3` at bygge og genkende
   isomerer, `c4.4` navngivning (de tre samles i `zigzagformler`) og
   `c3.4` polaritet og blandbarhed. Her bruges navnene og formlerne kun til at
   vise, hvilket stof der er tale om.
4. **Loftet:** 3 faner og 13 stoffer (metan til decan, icosan og to isomerer af
   pentan). Højst ca. 50 molekyler og 130 kugler i et zoomvindue.
5. **Layoutet:** scene plus panel, og mikroniveauet i centrum. Fane 1: et
   stort zoomvindue i midten, udstyret (en lille reol med glassene og et
   mindre kammer) i en smal kolonne til venstre og et højt termometer til
   højre, kurven i panelet. Fane 2: tre store zoomvinduer, glassene små i et
   lavt vandbad under dem, termometeret til højre. Fane 3: som fane 1, med
   forklaringen af stofferne øverst i venstre kolonne, svarene i panelet.

Brugerens første test (24. september 2026): udstyret fyldte for meget og
mikroniveauet for lidt. Layoutet blev lagt om, så zoomvinduerne fylder
mindst 30 % af scenen (selvtesten tjekker det).

Brugeren valgte de tre anbefalinger: tre faner, tændstikken som påskeæg og
stofferne metan til decan plus paraffin (icosan).

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Varm op | sætter en alkan i kammeret, skruer på temperaturen og ser den smelte, koge og fortætte; hvert kogepunkt kommer på en kurve | jo længere kæde, jo højere kogepunkt |
| 2 | Formen | gætter, hvilken af tre isomerer af C₅H₁₂ der koger først, varmer vandbadet op og svarer på hvorfor | samme atomer, men den kugleformede rører sine naboer mindst |
| 3 | Hvem koger først? | gætter, hvilket stof i en blanding der koger først; kammeret varmer op og viser det | kædelængden betyder mest, formen afgør det ved samme antal C |

**Varm op.** Elleve reagensglas med en ballon på står i en lille reol ved
stuetemperatur, så gasserne (C₁ til C₄) har fyldt deres ballon, væskerne står
i bunden, og icosan er fast. Et glas trækkes ned i temperaturkammeret (et klik
virker også). Termometeret er knappen: eleven trækker i håndtaget fra −200 til
360 °C, piletasterne flytter én grad. Kammeret rimer til, når det er koldt, og
varmelegemet gløder, når det er varmt. Zoomvinduet viser molekylerne i glasset:
fast stof i ordnede rækker, væske i bunden, gas, der farer rundt. Over
kogepunktet river molekylerne sig løs ét ad gangen, glasset bobler, og
ballonen fyldes (mere, jo varmere gassen er). Første gang et stof koger eller
fortætter, kommer kogepunktet på kurven i panelet, og termometeret får et
mærke (også for smeltepunktet). Fire mål: få pentan til at koge, find tre
andre kogepunkter, gæt decans kogepunkt ved at trække et ? på kurven og mål
det, og kog icosan. Eleven trykker Indsend svar på papirkortet, når målet er
nået; termometeret løser aldrig et mål af sig selv.

**Formen.** Pentan, 2-methylbutan og 2,2-dimethylpropan står i hver sit glas
i et lavt vandbad, hvert med sit store zoomvindue over sig og sin ballon i hver
sin farve. Varmt vand får små varmebølger over sig. Eleven gætter først (på
papirkortet eller ved at klikke på et glas, og så Indsend svar) og varmer så vandbadet fra 0 til 50 °C
med termometeret. Ballonerne fyldes i rækkefølgen 9,5, 27,9 og 36,1 °C. Så
kommer spørgsmålet hvorfor. De forkerte svar er de typiske fejl: færre atomer,
lettere og "stoffet består af ioner". Til sidst går knappen på
kortet videre til fane 3; Forsøget forfra i panelet og <kbd>R</kbd> starter
forfra.

Parrene er en valgfri boks bag knappen "Se, hvor molekylerne rører hinanden"
under kogepunkterne: to molekyler af hvert stof, lagt så tæt sammen, som de
kan, med gule prikker, hvor de rører hinanden (9, 5 og 3 steder). Brugeren
syntes, at "berøringer" midt i scenen var for indforstået (24. september
2026).

**Hvem koger først?** En blanding af to eller tre alkaner i kammeret,
molekylerne i hver sin farve. Eleven vælger på papirkortet eller ved at klikke på
et molekyle og trykker Indsend svar. Så varmer kammeret op til midt mellem de to laveste kogepunkter,
og det første stof koger væk og fylder ballonen. Tre niveauer: *Kædelængde*,
*Formen* (kun C₅H₁₂) og *Begge dele*, hvor en forgrenet med flere C-atomer
står mod en kortere lige kæde (butan mod 2,2-dimethylpropan). En runde er ni
blandinger, tre fra hvert niveau, fra 16. Forklaringen passer til fejlen
(`D.hvorfor`). Et svar, man har set, giver ikke point. Rekorden huskes.

**Tændstikken** (påskeæg, fane 1). En tændstik trukket op af æsken brænder.
Rører den en fuld ballon, brænder gassen: en ildkugle, ballonen er væk, og i
zoomvinduet bliver hvert molekyle til CO₂ og H₂O efter
CₙH₂ₙ₊₂ + O₂ → n CO₂ + (n + 1) H₂O. Kemichael kommer, siger noget tørt, sætter
et nyt glas med en ny ballon i og går. Det tæller i hans regnskab over uheld.
En tom ballon brænder ikke: "Ballonen er tom. Stoffet er lukket inde i
glasset."

**Kemichael** præsenterer ikke fanerne længere (taget ud ved den lette
gennemgang 12. dec. 2026, se nedenfor), og kaffekoppen er skjult (fælles for
alle superanimationer fra 8. dec.).

Han kommer kun ind af sig selv, når en hel fane er klaret, og når
tændstikken antænder ballonen:

* fane 1, alle fire mål er nået: "Du har nået alle fire mål, og stearinlyset
  har overlevet."
* fane 2, hvorfor er besvaret rigtigt (kun første gang i browseren): "Du har
  kogt forklaringen ned til molekylernes form."
* fane 3, runden med ni blandinger er slut: én replik efter antallet af
  rigtige (`D.RUNDE_REPLIK`) eller en ny rekord (`D.REKORD_REPLIK`)
* påskeægget med tændstikken (se ovenfor): `D.BRAND`, derefter `D.BRAND_IGEN`,
  og `D.NY_BALLON`, når han har sat et nyt glas i

Direkte links: `index.html#form` og `index.html#spil`.

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning ·
<kbd>↑</kbd> <kbd>↓</kbd> temperaturen (med Skift ti grader) · <kbd>P</kbd>
pause · <kbd>R</kbd> nyt glas, forfra eller ny runde · <kbd>Enter</kbd> næste
· <kbd>Esc</kbd> luk eller send Kemichael ud.

### Papirkortet (6. nov. 2026)

Alle tre faner har det lyse papirkort øverst i scenen (`js/skort.js`, fælles
`../faelles/papirkort.css` og `papirkort.js`): målet eller spørgsmålet, svarene,
hint (gul kant: Giv et hint, Vis svaret), beskeden ved forkert svar og
forklaringen. Svar og klik i scenen vælger kun; **Indsend svar** sender (grå,
til der er noget at sende). Efter et rigtigt svar bliver kortet stående med
forklaringen, og Næste står, hvor Indsend svar stod. Start forfra står aldrig
på kortet, men i panelet (Start målene forfra, Forsøget forfra, Ny runde).
Statuslinjen nederst er væk. Under gættet og spørgsmålet på fane 2 og 3 er
termometeret låst, og et klik på det får kortet til at blinke.

Lærredet giver plads øverst efter `D.ZONE` (almindelig og lav skærm).
På en lav scene (under 560 px, fx en smal skærm) står kortet på fane 1 til
højre for reolen, så reolen kan begynde helt oppe. Selvtesten måler det
højeste kort i hver fane mod zonen ved 1400 × 860 og 1100 × 700.

### Det nye i forhold til den gamle animation

* **Glas med ballon.** Den gamle viste kun partiklerne. Nu er der et glas i et
  kammer, og ballonen viser, at gassen fylder, når stoffet koger. Ballonen
  holder trykket på 1 atm, så kogepunktet er det normale kogepunkt.
* **Eleven finder kogepunkterne selv.** Mærkerne på termometeret og punkterne
  på kurven kommer først, når stoffet har kogt eller fortættet.
* **Molekylerne rører hinanden.** Kuglerne tiltrækker hinanden, hvor de
  næsten rører (gule prikker), og fast stof ligger i ordnede rækker. Den
  gamle lod kuglerne falde og hoppe uden tiltrækning.
* **Damp under kogepunktet.** Lige under kogepunktet er nogle molekyler damp
  over væsken, efter damptrykket. Den gamle havde alt eller intet.
* **Kurven, gættet og hverdagen.** Ti alkaner og icosan i stedet for fire, så
  kurven får nok punkter til at gætte på, og så der er gasser, væsker og et
  fast stof ved stuetemperatur.
* **Blandingerne er blevet et spil**, og "Antænd damp" er blevet en tændstik
  med rigtig forbrænding (den gamle lavede halvdelen til CO₂ og halvdelen til
  H₂O, satte temperaturen til "PLASMA / ILD" og viste en alert).
* **Smeltepunkt for 2,2-dimethylpropan.** Den gamle brugte −17 °C og et
  kogepunkt på 10 °C; tabellen siger −16,5 og 9,5 °C.

## Runde T9: fane 1 efter regelsættet (22. nov. 2026)

Niels sagde ja til forslaget ("Ja det er cool. Det gør du bare"). Reglerne står
i `../REGELSAET.md`; numrene nedenfor henviser dertil.

* **Intet panel** (regel 2-3). Fem opgaver står i en række øverst med
  "↺ Start forfra" og "Fri leg" yderst til højre. Titlerne låses op i takt
  (regel 17). Kortet står under rækken mellem hylden og kurven med en fast
  plads (regel 4): `D.ZONE.varm`, 26 px mere, når kortet er smallere end
  640 px. Kurven står på et lyst papir til højre (regel 29) med fede, sorte
  aksetitler og y-titlen vandret over aksen. Zoomvinduet og termometeret står
  samlet i midten under kortet.
* **Opgaverne** står i `D.OPG_VARM` i `js/data.js`, motoren i
  `js/varm_opgaver.js` (mønster: `sc3.3`'s `en_opgaver.js`) med trintyperne
  valg, handling (går selv videre ca. 1 s efter, at scenen står på målet,
  regel 33) og indsend (gættet på kurven). Rækkefølgen følger Kemibogen C 4.1:
  1. Pentan koger: tilstandsformen ved 20 °C, varm op, til pentan koger, og
     hvad der sker med molekylerne.
  2. Gasserne på hylden: hvilke alkaner er gasser ved 20 °C (ballonerne), koger
     butan lavere eller højere end pentan, træk butan ned, og køl, til den
     fortætter.
  3. Længere kæder: find kogepunktet for hexan og octan, og hvad sker der med
     kogepunktet, når kæden bliver længere.
  4. Gæt decan: træk ? på kurven, og mål decan.
  5. Stearinlyset: icosans tilstandsform, varm op, til det koger, og hvorfor
     icosan koger så højt.
  Bagefter fri leg med alle glas og "Videre til Formen".
* **Delene dukker op, når de bruges** (regel 13, 38): hylden og kurven er
  stiplede pladser i opgave 1, forklaringen af farverne (fast stof, væske,
  gas) er skjult, mens kortet spørger om tilstandsformen, og kurven kommer
  først frem efter spørgsmålet om molekylerne.
* **Kun det, kortet beder om, kan bruges** (regel 19a-21): under et spørgsmål
  har termometeret intet håndtag, og glassene kan ikke trækkes (et greb får
  kortet til at blinke). En handling har gul ramme eller ring og en boble med
  pil ("Træk: varm op", "Træk: til kammeret", "Træk: dit gæt"), og glassene får
  en stiplet bue til kammeret.
* Tændstikæsken og pauseknappen står kun i den fri leg. Kemichaels tilbud om
  præsentationen er væk på fane 1 (K viser den stadig). Han roser første gang
  alle fem opgaver er løst.
* **Rolige molekyler** (regel 26): gassen farer halvt så hurtigt som før
  (`KT_GAS` 80 til 20, `FART_MAKS` 40 til 22 i `js/model.js`), også på fane 2
  og 3.
* **methan** som i Kemibogen (før "metan") på alle tre faner. Id'et er stadig
  `metan`, så gemte fremskridt virker. Rettelsen står i
  `../../../.claude/spoergsmaal-og-start/ret/t9.json`.
* **Teorien** er et kort, lyst ark (`../faelles/teori.css`, regel 31) med en
  tabel over gas, væske og fast stof og en henvisning til C 4.1.
* **Selvtesten** går de fem opgaver igennem med musen (termometeret, glassene
  og gættet på kurven), forkerte svar, hinttrappen og Vis svaret. Den måler
  kortet i hvert trin i 1400 × 860, 1100 × 700 og 860 × 700. Zoomvinduet på
  fane 1 måles nu mod midten under kortet (mindst 40 %) og skal være større
  end kurven; de gamle 30 % af hele scenen kan ikke nås med rækken, kortet og
  kurven i scenen. Fane 1 testes fra 1000 × 640; ved 860 px bryder overskriften
  i to linjer, og vinduet bliver for lille. Sidst kørt 22. nov. 2026: ALT OK.

Fane 2 og 3 er ikke ændret ud over methan og de roligere molekyler.

### Runde T9b (22. nov. 2026)

Niels: "Godt arbejde." Rettet efter hans tre kommentarer (REGELSAET 58-59):

* **Kemichael siger noget klart** (regel 58). Rosen: "Du har løst alle fem
  opgaver. Kogepunktet stiger, når kæden bliver længere." Tændstikken: "Gassen
  i ballonen brændte. Alkanen reagerede med dioxygen i luften og blev til
  carbondioxid og vand." Stearinlyset og fødselsdagsballonen er væk.
  Niels: "han siger at gas brænder.. men det er for uklart fra en kemilærer."
* **Slutkortet** siger "Kogepunktet stiger, når kæden bliver længere. Nu kan du
  selv varme alle glassene op." Knappen "Videre til Forgrenede kæder" virker nu
  (`NK.visFane` i `js/app.js` manglede). Fane 2 hedder **Forgrenede kæder** i
  stedet for Formen (regel 46); `#form` virker stadig.
* **Hylden** (regel 59): glassene er tegnet om som vektorer (`T.proppetGlas` og
  `T.hyldeGlasMaal` i `js/tegning.js`), bredere og skarpere, lukket med en
  prop af kork og stillet i et træstativ. Navn og formel står under hvert glas
  (Lexend). Glassene er så store, som der er plads til over kammeret. Ballonen
  kommer først på i kammeret, og glasset i kammeret har samme skarpe tegning
  (`udenProp`). En gas er usynlig og fylder hele glasset, så opgave 2 spørger
  nu ud fra, hvilke glas der ikke har noget i bunden. Væsken er lidt tydeligere.

## Filer

```
index.html          markup for de tre faner, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc5.2's). NB: decimaltal med PUNKTUM i CSS
bil/                ChatGPT-figurerne: temperaturkammeret og reagensglasset (som sb3.2)
sprites/            reagensglasset, temperaturkammeret, termometeret (langt og smalt),
                    tændstikæsken og vandbadet (langt og lavt); kammeret og glasset
                    her er reserven, til billederne i bil/ er hentet
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred (som sc5.2)
js/data.js          stofferne, målene, spørgsmålet, blandingerne og replikkerne
js/model.js         formerne, det bedste par og proeven: tilstandene og fysikken
js/sprites.js       indlæser billederne og SVG-filerne; MAAL har koordinaterne i dem
js/tegning.js       rummet, reolen, glasset med ballon, kammeret, termometeret,
                    vandbadet, zoomvinduet, parret, tændstikken og kurven
js/termostat.js     temperaturen, som eleven trækker i termometeret
js/sim_varm.js      fane 1 (scenen)
js/varm_opgaver.js  opgavemotoren for fane 1 og 2: rækken, trinene og kortet (runde T9;
                    fane 2 med 12. dec. 2026)
js/sim_form.js      fane 2 (scenen; opgaverne står i D.OPG_FORM i js/data.js)
js/skort.js         papirkortet på fane 3
js/sim_spil.js      fane 3
js/laerer.js        Kemichael på alle tre faner: rosen, når en fane er klaret,
                    og påskeægget med tændstikken
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, teorien, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
```

## At rette i den

**Stofferne** står i `S` øverst i `js/data.js`: id, navn, formel, antal C,
smeltepunkt, kogepunkt og form. `ANTAL` er antallet af molekyler i glasset på
fane 1. **Målene** står i `D.MAAL`, **spørgsmålet** på fane 2 i `D.HVORFOR`
og **blandingerne** i `D.BLANDINGER` (stofferne og starttemperaturen, hvor de
alle er væsker; kammeret varmer op til midt mellem de to laveste
kogepunkter).

**Modellen** står i `js/model.js`. Farten, stofferne skifter tilstand med,
er `fart` (lige over kogepunktet koger det stille, 12 grader over på lidt over
et sekund). Tiltrækningen er `E_TIL`, gassens temperatur `KT_GAS`, væskens i
`kT`.

**`_selvtest.html`** åbner index.html i en iframe og tjekker, at smelte- og
kogepunkterne passer med tabellen, at damptrykket er 1 atm ved kogepunktet, at
det bedste par rører mest for pentan og mindst for 2,2-dimethylpropan, at alle
elleve alkaner er gas, væske og fast stof ved de rigtige temperaturer (og
fryser på plads uden at overlappe), at alle 16 blandinger starter som væsker og
koger i den rigtige rækkefølge, at alle tre faner kan gennemføres (fane 1 også
med musen, med tændstikken og Kemichael), at Kemichael ikke præsenterer
fanerne, men stadig roser (fra 12. dec. 2026), at
sproget holder reglerne, og at layoutet holder fra 520 × 380 til 1500 × 900.
Den kræver en lokal server eller Chrome med `--allow-file-access-from-files`
og lægger elevens gemte fremskridt tilbage bagefter. Sidst kørt 4. november
2026: ALT OK (128 påstande).

## Forenklinger

* **Hvert C-atom med sine H-atomer er én kugle**, og molekylerne er flade
  (2D). 2,2-dimethylpropan er tegnet som et kryds, der skal ligne en kugle.
  Berøringerne i parret er talt i den flade model; rækkefølgen er den samme
  som for de rigtige overflader.
* **Tilstanden kommer fra tabellen, ikke fra bevægelsen.** Over kogepunktet
  går molekylerne til gassen ét ad gangen, hurtigere jo varmere det er.
  Kuglernes bevægelse og tiltrækning er en lille fysik, der viser det, men
  den regner ikke selv kogepunktet ud.
* **Damptrykket** under kogepunktet regnes med Troutons regel
  (88 J/(mol·K)), og højst 12 % af molekylerne vises som damp. For pentan ved
  20 °C giver reglen 0,56 atm; målt er 0,57 atm.
* **Glasset med ballonen** holder trykket på 1 atm. Luften er ikke med:
  glasset indeholder kun stoffet.
* **Blandingerne koger, som om stofferne var hver for sig**: hvert stof koger
  ved sit eget kogepunkt, og dampen er rent det ene stof. I virkeligheden
  koger en blanding ved en temperatur imellem (Raoults lov), og dampen er kun
  beriget med det flygtigste. Rækkefølgen er den samme, og det er den, fane 3
  spørger om.
* **Temperaturen skiftes med det samme**, når termometeret trækkes. Der er
  ingen opvarmningskurve med et plateau under kogningen.
* **Gassens fart** følger √(T/M): tunge molekyler farer langsommere. Farten
  er skaleret, så den kan ses.
* Kammeret kan i modellen gå fra −200 til 360 °C. Et rigtigt kammer kan ikke
  begge dele.

## I menuen

I menuen fra 26. sept. 2026 som c4.1 i `kemi-c-filer/samling_c4.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c4.1_alkaner_kogepunkt_oldversion.html`.

## Figurrunde 4. dec. 2026

Temperaturkammeret skulle ligne varmeblokken i sb3.2 (Intermolekylære bindinger).

* **ChatGPT-figurer (R27):** Temperaturkammeret (`bil/kammer.webp`, med dør, hængsler, håndtag, krave på toppen og tomt display) og reagensglasset (`bil/reagensglas.webp`). Det er de samme filer som i sb3.2, kopieret hertil. Der er ikke lavet nye billeder. `NK.Sprites.tegn` i `js/sprites.js` tegner billedet, når det er hentet, og ellers den gamle SVG-fil i `sprites/` i samme kasse. Rummet bag ruden er skåret ud af billedet, så animationen stadig tegner kulden, varmen, varmetråden og rimen. Væsken, boblerne, ballonen og tallene i displayet tegnes som før af animationen.
* **Hvor:** Kammeret og glasset i det på fane 1 og 3 og de tre glas i vandbadet på fane 2. På fane 1 er glasset i kammeret nu ChatGPT-glasset (før det skarpe hyldeglas uden prop); er billedet ikke hentet, tegnes hyldeglasset som før. Glassene på hylden og glassene, der flyver mellem hylden og kammeret, er de skarpe glas med prop fra runde T9b (R21). Vandbadet er stadig den tegnede SVG-fil.
* **Tallene**, der binder koden til billederne, står i `MAAL` i `js/sprites.js` og er målt af `proces.py` til sb3.2. Kammeret er 240 × 303,9 enheder, rummet bag ruden x 26,3-208,6 og y 37,1-225,3, displayet x 71,9-167,9 og y 242,3-271,9, glasset står med bunden i y 219 og er 240 højt (`K.glas()` i `js/tegning.js`). Glasset er 45,31 × 200 enheder med indersiden x 6,32-38,99 fra y 4,44, bundens halvcirkel med midte i y 180,11 og radius 16,34 og randen (ballonen) i y 2,22. `T.glasMaal(x, y, h)` har nu glassets ydre bund i y.
* **Størrelsen:** Layoutet er det samme. Højden til kammer, glas og fuld ballon kommer fra figurerne (`Tg.kammerHoejde(1.6)`, før tallet 420). På 1229 × 552 og 1536 × 690 er der ikke plads til et større kammer under reolen og forklaringen. På en stor skærm må kammeret vokse lidt. Loftet er 0,95 på fane 1 (før 0,8) og 1 på fane 3 (før 0,85, og 90 % af kolonnen i stedet for 80 %). Ved 1920 × 1080 er det ca. 15 % større.
* **Displayet:** Teksten gøres mindre, hvis "−200 °C" ellers ikke kan være i et lille kammer.
* **Selvtesten:** To nye påstande. Kammeret og glasset er ChatGPT-figurerne fra `bil/`. Glasset står i kammerets rum, og kammeret med glas og fuld ballon rører hverken reolen, forklaringen, tændstikæsken eller zoomvinduet i 1229 × 552, 1536 × 690 og 1920 × 1080. ALT OK (184 påstande, før 182).
* Prompterne, ChatGPT's originaler og `proces.py` ligger i `~/NK_Undervisning/animationsforslag/sb3.2_intermolekylaere_bindinger-figurer/`.

## ChatGPT-figurer 8. dec. 2026 (godkendt af Niels samme aften: "Ja tak det er fint")

Bygget i en kopi efter Niels' ønske om at opgradere C-animationerne i kapitel 1-4
med ChatGPT-figurer. Prompterne, originalerne og `vaerktoej/proces.py` ligger i
`~/NK_Undervisning/animationsforslag/kogepunkt-figurer/`.

* **Termometeret** (alle tre faner) er ChatGPT-termometeret fra sc2.1 og
  `alkoholer_og_syrer` (`baegerglas-figurer`), så alle termometre på siden er
  ens: glasrør med en hvid strimmel bag kapillaret og en rød kugle. Røret er
  strakt, så det passer til SVG'ens 36 x 480. `BIL_RAMME.termometer` i
  `js/sprites.js`: røret x 11-25 som før, strimlen om x 18 (koden tegner den
  røde søjle oven på den), kuglens midte i y 452,5 og bunden i y 473. Kuglen er
  lidt større end SVG'ens. En streg på skalaen (og et mærke til venstre), der ville ramme
  kuglen eller halsen, rykkes ud, så den begynder 2 px uden for glasset
  (`KUGLE` i `js/tegning.js`, glassets målte halve bredde); teksten følger med.
* **Vandbadet** (fane 2) er en ny ChatGPT-glasbakke (`bad_a`, `bil/vandbad.webp`,
  1443 x 239). Det tegnes i tre stykker (`NK.Sprites.tegnBad`), så enderne
  beholder deres form, og kun midterstykket strækkes. `T.badMaal` regner nu
  indersiden, bunden og vandstanden ud fra `NK.Sprites.BAD` (enheder, hvor badet
  er 120 højt). SVG'en er stadig reserven.
* Cacheversion `?v=kog8dec` (scripts og billederne i `bil/`).
* Ikke ændret: hylderne i Fri leg og tændstikæsken.

## Let gennemgang 12. dec. 2026

Efter "Den lette gennemgang" i `../REGELSAET.md` (nr. 11 i køen). Fane 1 var
løftet i runde T9 og fik figurer 8. dec., så der er ikke lavet nye figurer.
Fane 2 og 3 beholder deres panel til højre, og fane 3 beholder spillet med
rekord.

* **Præsentationen er taget ud** på alle tre faner: knapperne "Start
  præsentation" (`#form-tilbud`, `#spil-tilbud`), tasten K, `INTRO_*` i
  `js/data.js` og den fælles `praesentation.js`/`.css`. Rosen, når en fane er
  klaret, og påskeægget med tændstikken er der stadig.
* **Stort spørgsmål og tydeligt ✓ Rigtigt**: `<body class="papirkort stort">`.
  Kortene er højere, så zonerne til dem er hævet
  (`D.ZONE = { varm: [212, 178], form: [192, 180], spil: [176, 154] }`).
* **Kortere og skarpere tekst**: forklaringen til det rigtige svar på fane 2
  ("To kugleformede molekyler rører kun hinanden på et lille sted. Derfor
  holder de svagest fast i hinanden."), svaret til "Molekylet er lettest"
  (alle tre har formlen C₅H₁₂), forklaringerne i spillet (`D.hvorfor`) og
  spørgsmålet om icosan på fane 1. Efter gættet på fane 2 står kun "Dit gæt:
  pentan." (før stod "Varm vandbadet op" to gange).
* **Etiketterne over vinduerne på fane 2** måles nu. Er der ikke plads til
  navn, nummer og kogepunkt (1229 × 552), falder nummeret væk og derefter
  kogepunktet, som også står i panelet. De tre etiketter vælger samme form
  og samme skrift.
* **Kemichaels taleboble** gik ind under kortet på en lav skærm (1229 × 552),
  fordi boblen står over hovedet, og halsen står fast 392 enheder fra
  toppen. `laererDy` i `js/laerer.js` skubber ham så meget ned, at en boble
  på tre linjer når under kortet. Kortet på fane 1 står 40 px lavere på en
  smal skærm (`kortTop` i `js/sim_varm.js`).
* Cacheversion `?v=kog12dec` på de rettede filer.
* Ikke ændret: bogen skriver 10 °C for 2,2-dimethylpropans kogepunkt,
  animationen 9,5 °C (tabelværdien). Termometeret på fane 2 har en gul ring
  og en pil, men ingen "Træk"-boble.
* Selvtesten: præsentationsafsnittet er afløst af "Kemichael uden
  præsentation" (han kommer ikke ind ved faneskift, K gør intet, rosen
  kommer), og der er påstande om, at knapperne, `NK.Praesentation` og
  `INTRO_*` er væk, og at `body.stort` er sat. ALT OK 12. dec. 2026.

## Større gennemgang af fane 1 og 2 (12. dec. 2026)

Niels efter den lette gennemgang: "Der sker for meget på den animaiton fane
2.. man kommer ind og så skal man forholde sig til alt muligt.. måske skal
der være byg figuren elementer.. jeg synes den her vibrerer for meget" og om
fane 1: "pludselig dukker de bare op samtidig med grafen.. der må gerne være
lidt mere bygfiguren elementer.. så tingene ikke bare selv spawner". Han
valgte "Fane 1 og 2". Fane 3 er ikke ændret.

**Roen (R23).** Væsken rystede på stedet (ca. 2,4 kugleradier pr. sekund frem
og tilbage). Nu glider den roligt: `VAESKE_KT = 0.15` og `VAESKE_GAM = 10` i
`js/model.js` (ca. 0,5 radier pr. sekund). For at væsken ikke starter i
gitterets rækker og ligner et fast stof, røres den kraftigt i `forvarm`
(`URO`), før den vises. De gule prikker, hvor molekylerne rører hinanden, er
væk, og den hvide ring ved et tilstandsskift er svagere (0,3).

**Fane 1: hylden og kurven bygges (R13).**
* Opgave 2 begynder med en tom hylde med en stiplet række. Eleven klikker, og
  glassene i rækken glider ind ét ad gangen; tre klik fylder hylden
  (`saetHylde`, `naesteRaekke`, `hyldeKlar` i `js/sim_varm.js`).
* Kurvens papir er væk, til den bruges. Et fundet kogepunkt venter øverst til
  højre på papiret, til eleven trækker det hen på "?" på kurven
  (`tilKurven` i `js/data.js`, `paaKurven` og `slipPunkt` i
  `js/sim_varm.js`). I den fri leg og i en opgave, der er løst før, kommer
  punktet selv.

**Fane 2: tre opgaver i trin, intet panel.** Rækken øverst og kortet som på
fane 1 (samme motor, `NK.KogOpgaver`). Glassene venter i et stativ til venstre
og trækkes (eller klikkes) ned i vandbadet; et vindue kommer først, når
glasset er landet.
1. *Samme formel*: pentan står i badet. Eleven sætter 2,2-dimethylpropan i,
   peger på det forgrenede molekyle, gætter, varmer op og ser, at det
   forgrenede stof koger ved den laveste temperatur.
2. *Kontaktfladen*: vinduerne viser to molekyler af hvert stof. Eleven lægger
   det mørke molekyle på den stiplede plads op ad det lyse, og kontaktfladen
   lyser gul som i bogens figur. Alle par har samme målestok, så fladerne kan
   sammenlignes. Så spørgsmålene om den mindste flade og hvorfor.
3. *2-methylbutan*: det tredje glas sættes i midten, kogepunktet forudsiges og
   måles, og parret lægges sammen. Til sidst står bogens figur med alle tre
   par.
Vinduerne er dobbelt så brede som høje (`KASSE` 30 × 15), så kuglerne er
større under kortet. Kemichael står yderst til venstre ved stativet, når han
roser til sidst. Er der luft til overs (1229 × 552), rykker vinduerne til højre
for ham; på en bred skærm dækker han en kort stund en del af det første
vindue, for vinduerne bliver aldrig mindre for hans skyld. Boksen "Se, hvor molekylerne rører
hinanden" og panelet er væk.

**Andet.** Zoomvinduets titel på fane 1 står en linje over forklaringen af
farverne, når der ikke er plads ved siden af (1229 × 552). Rundvisningen
følger de nye faner. `D.ZONE.form` er målt til `[206, 176]` (kortet er højst
201 og 172 px). Cacheversion `?v=kog12decb`.

**Ikke ændret.** Bogen skriver 10 °C for 2,2-dimethylpropan, animationen
9,5 °C. Gættet på fane 2 er bevaret som et trin uden rigtigt og forkert.
Ingen nye ChatGPT-figurer.

**Selvtesten.** Afsnit 6 og 7 er skrevet om til de nye trin (hylden række for
række, punkterne trukket ind på kurven, glasset fra stativet, parrene lagt
sammen, intet "Rigtigt" efter en handling), og der er et nyt afsnit 7b om
roen (væsken under 1 radius pr. sekund og ikke i faste rækker). ALT OK
12. dec. 2026.

## Fane 2: termometeret, zigzagformlerne og kogepunkterne (12. dec. 2026, aften)

Niels: "kan det ikke bare stå på 0, når man ikke må pille ved det.. og så lad
det være tydeligt, når man må pille ved det", "Jeg savner en lille smule, at
man også kan se molekylernes zigzagformel.. over boldmodellen (der hvor der
nu bare står pentan)" og "kogepunkterne skal fremgå på de 2 andre, når det er
meningen man skal gætte på mellem 2 tal.. det virkede lidt som et random gæt".

* **Termometeret.** Håndtaget er der kun, når termometeret må bruges
  (`udenHaandtag`, REGELSAET 19a, som på fane 1), og så har det gul ramme om
  rør og tal, pil og boble. Når det næste trin begynder (dets `opsaet:
  koelNed`), køles vandbadet roligt ned til 0 °C (`KOEL` 6 °C/s, efter
  `KOEL_VENT` 0,6 s), så termometeret står på 0, når det ikke må bruges.
* **Zigzagformlerne.** Over hvert vindue står navnet med ballonens farve og
  til højre stoffets zigzagformel, tegnet som i bogens
  `figurer/isomerer-c5.svg` (`ZIGZAG` og `tegnZigzag` i `js/sim_form.js`).
  Overskriften er én linje (`lay.titel`), og luften under vinduet er
  mindre (`under` +6 i stedet for +14), så vinduerne har samme størrelse som
  før ved 1229 × 552.
* **Kogepunkterne.** Over vinduet står "kogepunkt 36,1 °C" efter navnet, når
  kogepunktet kendes (kun "36,1 °C", hvor der ikke er plads). Opgave 2 og 3
  kender pentans og 2,2-dimethylpropans kogepunkt fra opgave 1
  (`kendKp`, `kpKendt`), så gættet i opgave 3 står mellem to synlige tal.
  Kortet siger "Kogepunkterne for de to andre stoffer står over vinduerne."

Cacheversion `?v=kog12dece`. Selvtesten har fået tjek af nedkølingen, de
kendte kogepunkter og et termometer, der slipper midt i et træk.

**Senere samme aften.** Niels: "så snart jeg ramte kogepunktet på 27 °C kom en
masse grafik jeg ikk nåede at se før temperaturen faldt og animationen gik
videre". Målingerne (opgave 1 og 3) har nu `bliv: true` i motoren: kortet
bliver stående med forklaringen og Næste, og vandbadet bliver varmt, så
eleven kan se stofferne koge. Først ved Næste køles der ned. Et vindue glider
roligt over fra væsken til parret (`PAR_FADE` 0,4 s). I opgave 3 viser kun
2-methylbutans vindue parret; når eleven har lagt det, kommer de to andre par
frem ét ad gangen (`visFaerdigePar`), og Kemichael roser først bagefter
(2,4 s). Et træk i termometeret fortsætter, til eleven slipper, også hvis
trinet bliver løst undervejs.

## Fane 3: det kogende stof skubber sig løs (12. dec. 2026, aften)

Niels: "i fane 3 hvor man har blandinger, så må molekyler, som har overskredet
kogepunktet gerne få mere energi, så de kan skubbe sig løs." Med den rolige
væske (`VAESKE_KT 0.15`, `VAESKE_GAM 10`) sad gasmolekylerne fast nede i de
andre stoffers væske; i metan + ethan sad alle 13 metanmolekyler fast i over
10 s. I `js/model.js`:
* Et gasmolekyle, der rører væske eller fast stof (`iVaeske`), får et skub
  opad (`LOEFT` 130) og glider op gennem væsken som en boble: stødet mod
  væsken er blødt (`LOES_BLOED` 0,15), dæmpningen 3 og farten højst 8, så det
  ikke løfter væsken med op eller giver den hårde stød.
* Væsken af et stof over sit kogepunkt får mere uro (`KOGE_URO` 4,
  `KOGE_GAM` 3): ca. 1 radius pr. sekund mod 0,5 (før roen var det 2,4).
Målt 7-10 s efter svaret i alle 16 blandinger: i gennemsnit under 3 fangede
gasmolekyler i alt (før 118). Selvtesten tjekker fire af blandingerne.
Cacheversion `?v=kog12decf`.

## Fotoudstyret (19. dec. 2026)

Niels om figurerne fra de foregående dage: "meget svage moderationer", og om fotoprøven: "Ja wauvv!!!".
Kammeret, glassene med prop, hylden, stativet, ballonerne, termometeret, vandbadet, tændstikkerne og ilden er
fotos fra `../faelles/fotokammer.js` (fælles med `intermolekylaere_bindinger`), og rummet er laboratoriet fra
`../faelles/fotorum.js`. Ballonen er fotograferet hvid og farves af koden. Navnet under glasset yderst til
venstre bliver ikke længere skåret af. Væsker, tal, streger og etiketternes tekst tegnes af koden. Er et foto
ikke hentet, tegnes de gamle SVG-figurer. Opgaver, tekster og forløb er uændrede. Det, der står om `bil/` i de
ældre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_kogepunkt.py` og `lav_kammer.py`).
Selvtesten: ALT OK.
