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

**Kemichael** præsenterer hver fane, når eleven trykker Start præsentation.
Præsentationen er den fælles fra 4. nov. 2026 (`../kemichael/praesentation.js`,
reglerne i `../kemichael/README.md`): tre trin pr. fane med to til fire hele
sætninger, en taleboble med Næste og Spring præsentationen over, og en gul
ramme om det, han peger på. Han går aldrig videre af sig selv. Under
præsentationen står han et andet sted end ellers (foran venstre del af
zoomvinduet på fane 1 og 3 og mellem de to første glas på fane 2), så han ikke
dækker kammeret, reolen eller glassene. <kbd>K</kbd> viser præsentationen igen.

Ellers kommer han kun ind af sig selv, når en hel fane er klaret, og når
tændstikken antænder ballonen:

* fane 1, alle fire mål er nået: "Du har nået alle fire mål, og stearinlyset
  har overlevet."
* fane 2, hvorfor er besvaret rigtigt (kun første gang i browseren): "Du har
  kogt forklaringen ned til molekylernes form."
* fane 3, runden med ni blandinger er slut: én replik efter antallet af
  rigtige (`D.RUNDE_REPLIK`) eller en ny rekord (`D.REKORD_REPLIK`)
* påskeægget med tændstikken (se ovenfor): `D.BRAND`, derefter `D.BRAND_IGEN`,
  og `D.NY_BALLON`, når han har sat et nyt glas i

Under præsentationen venter rosen, til han er færdig, og en brændt ballon
bliver skiftet uden ham. Kaffekoppen er det fælles påskeæg.

Direkte links: `index.html#form` og `index.html#spil`.

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning · <kbd>K</kbd> Kemichaels præsentation ·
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
js/varm_opgaver.js  fane 1: de fem opgaver, rækken og kortet (runde T9)
js/sim_form.js      fane 2
js/sim_spil.js      fane 3
js/laerer.js        Kemichael på alle tre faner (præsentationen er fælles:
                    ../kemichael/praesentation.js og praesentation.css)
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
med musen, med tændstikken og Kemichael), at Kemichaels præsentation virker
på alle tre faner (den fælles test i `../kemichael/praesentation.js`), at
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
