# sb5.1 Absorptionsspektre

En superanimation i sin egen mappe. Åbn **`index.html`**. Fra 5. dec. 2026
(runde T28) kører den på den fælles opgavemotor `../faelles/opgavemotor.js`
med spillet fra `../faelles/highscore.js`. Der er ingen Kemichael: al tekst
står på ét kort øverst i scenen, hjælpen er den gule knap på kortet, og intet
løses uden **Indsend svar** eller et klik eller træk i scenen.

Den afløser `animationer/kemi-b-filer/b9_1.Absorbtionsspektrum.html`. Nummeret
er afsnittets i Kemibogen B: B5.1 Lys og farver. Spektret og λmax er fra B5.2,
og konjugeringen og de chromofore grupper er fra B5.1's "Hvorfor er
farvestoffer farvede?" og temaerne T7.1-T7.3.

**Pointen i én sætning:** Et stof har farve, fordi det absorberer en del af
det hvide lys, og vi ser komplementærfarven; jo flere konjugerede
dobbeltbindinger, jo længere bølgelængde absorberer stoffet.

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
Lommelygten, prismet, glassene, øjet, tomaten, lampen, detektoren, kuvetten, stativet og hylden er ægte fotos
i `foto/`, lavet uden den gamle figur som forlæg, og bordet er laboratoriet fra `../faelles/fotorum.js`.
Væsker, partikler, molekyler, tal og etiketternes tekst tegnes af koden. Måleglasset og dråbeflasken, der lå i
`bil/` uden at blive brugt, er ikke ført med over. Opgaver og tekster er uændrede. Det, der står om `bil/` i
de ældre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_absorption.py`). Selvtesten: ALT OK (230
påstande).

## Bestillingen (2. oktober 2026)

Brugeren: "Kan du lave b.9.1 om til en superanimation? (bemærk at lambert
beers lov beskrives i b.9.3, men inkluder til gengæld gerne konjugerede
dobbeltbindinger og chromofore grupper". Lambert-Beers lov, koncentrationer,
standardkurver og ε hører til naboerne `sb5.2`, `sb5.3` og `sb5.4`.

## Runde T28c (5. dec. 2026): godkendt uden highscore

Brugeren: "Godt arbejde. jeg synes egentlig ikke den færdighed der trænes i
denne highscore-fane 5 er det værd. Så jeg synes bare at vi skal slette fane
5, men så er den godkendt."

* Fane 5 med spillet Ram farven er slettet: fanen, spillets data og
  funktioner, rundvisningen, adresserne `#ramfarven`, `#spil` og
  `#highscore` og genvejen 5. Animationen har fire faner.
* Slutkortet har kun knappen "Luk". Teksten peger på ekstraopgaven på fane 2
  og udfordringerne på fane 4.
* Listen `sb5.1-farve` er slettet fra `.claude/highscore/NAESTE.md`.
* Afsnittet om T28b nedenfor beskriver fane 5, som den var.

## Runde T28b (5. dec. 2026): tyndere fane 2, highscore på egen fane, slutfejring

Brugeren om første udkast: "Fane 1 er bare god. Good job!" Resten af
feedbacken står ordret i `../REGELSAET_BILAG.md`. Fire ønsker blev til
generelle regler i `../REGELSAET.md` (R14, R26, R30 og R31), og de fælles
filer har fået det, så de andre animationer kan bruge det.

* **Fane 2 er tyndet ud (R14, nyt spørgsmålsloft på ca. 12).** Fanen havde
  11 spørgsmål og spillet. Nu har den 7 spørgsmål og 3 målinger: E133's
  spørgsmål om farven ved 630 nm er væk (kortet siger det i stedet), og Byg
  farven er en frivillig **ekstraopgave** med "+" i opgaverækken. Den er låst,
  til de tre obligatoriske opgaver er klaret, og kortet tilbyder den med
  "Ekstraopgave →".
* **Highscoren har sin egen fane 5, Ram farven (R26).** Spillet er flyttet fra
  fane 2. Fane 4 peger videre til den. Der er to knapper: **Spil på tid**
  (point, rekord og top 10) og **Øv uden tid** (intet tidspres, forklaringen
  efter hvert svar og ingen liste). Spektrofotometret er skjult, mens top 10
  står fremme, så de ikke overlapper.
* **Farvecirklen på fane 3 og 4 (R4, R13).** En lille farvecirkel på papir
  står under glasset i de trin, der spørger om farven (kæden med 8 og 11,
  stilben, smørgult og indigo). Under spørgsmålet er den uden markeringer.
  Efter svaret viser den det absorberede lys med en hvid ramme og pilen over
  til farven. I fri leg følger den kæden.
* **Lycopen:** "Klik på de 2 dobbeltbindinger, der ikke er konjugerede med
  resten." (før: "de to, der ikke er konjugerede", som også kunne være
  enkeltbindinger).
* **E129-udfordringen:** "Klik på en gruppe i E129, der næsten ikke ændrer
  farven, men gør stoffet opløseligt i vand." OH og OCH₃ er nu kaldt
  hjælpegrupper i hint og forklaringer, så den polære OH-gruppe ikke er et
  oplagt forkert svar.
* **Udfordringerne** hedder "Udfordring" i rækken, er låst som
  ekstraopgaven og tilbydes med "Udfordring →".
* **Slutfejring (R30).** Når fane 1-4 er klaret, kommer et fyrværkeri i
  flammefarver og et slutkort "Du har klaret hele animationen" med fire
  punkter under "Det kan du nu" og knappen "Ram farven →". Med Rolig fart
  kommer kun kortet.
* **Nulstil alt (R31)** yderst til højre i toplinjen. Den spørger først og
  bevarer rekorderne.

Fanernes slags: fane 1-4 er **Forsøg og begreb**, fane 5 er **Træning og
spil**. Antal spørgsmål i det obligatoriske program: fane 1 11, fane 2 7,
fane 3 7, fane 4 5 (plus to udfordringer).

## Runde T28 (5. dec. 2026): bygget om på opgavemotoren

Brugeren 5. dec. 2026: "Du må gerne begynde på den næste animation i
animationsgennemgange til generation 3". Det er T28 i gennemgangen efter
`../REGELSAET.md` (R1-R29). Hele animationen er bygget om på opgavemotoren,
og første udkast er lagt ind uden et forslag først. Bogens afsnit B5.1, B5.2,
opgaverne til B5.1 og temaerne T7.1-T7.3 er læst (R28).

### Fanerne

Alle fire faner er af slagsen **Forsøg og begreb** (`../REGELSAET.md`).

1. **Lys og farver** (fuldt stilladseret, R12: kun valg mellem tre og klik).
   Opgave 1 er bogens figur `lys-spektrum`: lommelygten sender hvidt lys
   gennem et prisme, og eleven svarer på, hvad hvidt lys består af, hvilken
   farve 650 nm har, hvad 350 nm hedder (ultraviolet), og hvilket lys der har
   mest energi. Opgave 2 er figuren `lys-absorption`: rød saft absorberer
   violet, blåt og grønt lys, og gult, orange og rødt når frem til øjet.
   Opgave 3 er figuren `farvecirkel`: permanganat absorberer grønt lys,
   eleven klikker på det grønne lys i ringen, og pilen tværs over viser lilla.
   Opgave 4 er bogens eksempel med kobber(II)sulfat i bogens tre trin
   (orange og rødt absorberes, blå og blågrøn står over for, opløsningen er
   turkis).
2. **Spektret.** Et spektrofotometer (lampe, kuvette og detektor) måler
   spektret, når eleven klikker på det (R12). Opgave 1 er bogens E129 fra
   B5.2: λmax = 504 nm (valg), lys ved 504 nm er blågrønt i farvecirklen, og
   pilen gennem midten ender i rød. Opgave 2 er E133 fra opgaverne til B5.1:
   eleven aflæser λmax = 630 nm i et felt, lys ved 630 nm er rødt, og E133 er
   blå. Opgave 3 er den grønne sodavand med E102 og E133 fra samme opgave: to
   toppe, begge ender af spektret absorberes, og sodavanden er grøn. Opgave 4
   "Byg farven": eleven svarer først på, hvilket lys en gul opløsning
   absorberer, og trækker så toppen derhen (R9: målet er kendt, før der
   trækkes). Det samme for blå, og til sidst vælger eleven, hvor toppen skal
   stå for en rød opløsning. Grebet på toppen er der kun, når den må trækkes. Opgave 5 er spillet
   "Ram farven på tid" (R26): ti runder, eleven klikker i spektret der, hvor
   toppen skal stå, så opløsningen får farven på kortet. Listen
   `sb5.1-farve` venter i `.claude/highscore/NAESTE.md`. Fri leg: træk toppen.
3. **Konjugeringen.** Opgave 1 begynder med et klik (R12): klik på
   enkeltbindingen mellem de to dobbeltbindinger i buta-1,3-dien (den grønne
   stribe viser det konjugerede system), tæl de to enkeltbindinger i
   penta-1,4-dien, og afgør, hvilket stof der er konjugeret. Opgave 2 er
   bogens figur `konjugering`: + giver kæden én dobbeltbinding mere, og pilen
   på bjælken "Absorberer mest ved" glider fra 217 nm til 258 nm. Eleven gør
   kæden længere, til stoffet i bægerglasset får farve. Det er en handling
   uden "✓ Rigtigt" (R10), og + låses ved 8. Så spørger kortet, hvilket lys
   kæden med 8 absorberer (violet, 413 nm), og kæden med 11 er orange (470 nm). Opgave 3 er opgave B5.1.11 og blegningen
   i T7.3: lycopen har 13 dobbeltbindinger, eleven klikker på de to i
   enderne, der ikke er konjugerede, tæller de 11 i et felt, adderer dibrom,
   til lycopen er farveløst, og svarer på hvorfor (rækkerne er for korte).
   Fri leg: kæden med + og −.
4. **Chromoforen** (T7.2). Eleven klikker på de chromofore grupper
   (benzenringe og grupper med en dobbeltbinding som C=C, C=O og N=N); et
   klik i en ring giver hele ringen. Stilben er trinvis (grupperne, 7
   konjugerede, farveløs), smørgult har azogruppen N=N og hjælpegruppen
   N(CH₃)₂ (gul), og indigo er i ét stykke (grupperne og farven, blå). To
   udfordringer (R29), begge frivillige: β-caroten, hvor en elev har talt 9
   konjugerede dobbeltbindinger og glemt de to i ringene (eleven klikker på
   dem og skriver 11), og E129, hvor eleven finder en sulfonatgruppe SO₃⁻, der
   gør stoffet opløseligt i vand, og familien (azofarvestoffer).

Fane 3 og 4 har ingen graf, men bjælken "Absorberer mest ved" med UV og
synligt lys fra bogens figur `konjugering`. Den svage pil viser, hvor stoffet
absorberede før.

### Ny i den fælles motor

`frivillig: true` på en opgave betyder, at fanen er gennemført uden den
(`alle()` i `../faelles/opgavemotor.js`). Det bruges til spillet (R26) og
udfordringerne (R29), som reglerne siger skal være frivillige.

Fra runde T28b er en frivillig opgave låst, til fanens obligatoriske opgaver
er klaret, og `knap` giver dens navn ("Udfordring →", ellers "Ekstraopgave
→"). `spilfane: true` giver en fane uden opgaverække til highscoren, og
`highscore.js` har fået **Øv uden tid**. `NK.Opgavemotor.slut({...})` i
`js/app.js` giver slutfejringen, og knappen Nulstil alt sættes selv ind i
toplinjen af alle animationer på motoren.

### Figurerne (R27)

Nye ChatGPT-figurer i `bil/`: lommelygten, prismet, drikkeglasset med saften,
tomaten og et måleglas. Prompterne, originalerne, logbøgerne og
`vaerktoej/proces.py` ligger i `~/NK_Undervisning/animationsforslag/sb5.1-figurer/`.
Lampen, kuvetten og øjet er fra figurrunden 4. dec., detektoren er fra
`sb5.2`, bægerglasset fra `sc2.1` og dråbeflasken fra `sb5.3`. Måleglasset og
dråbeflasken bruges ikke lige nu (de hørte til tomatregnbuen, se nedenfor).
Væskerne, strålerne, farvecirklen, graferne og molekylerne tegnes af koden.

Glassenes farve på fane 2-4 er en fast farve efter navnet fra farve.js
(`H.GLASFARVE` i `js/hj.js`). Modellen gav ellers et gyldent glas for kæden
med 11, som hedder orange, og et turkis glas for E133, som hedder blå; på
fane 1 hedder netop den farve turkis.

### Afvigelser og mine valg (ikke brugerens)

* Den gamle quiz og tomatregnbuen (lagene i tomatsaft med bromvand) er
  taget ud. Lycopen og dibrom på fane 3 viser blegningen ét molekyle ad
  gangen.
* Lycopen i glasset ved tomaten er orange, fordi kæden med 11 er orange i
  bogens T7.1. Tomater er røde, fordi lycopen sidder som krystaller i
  frugten. Det står ikke i animationen.
* Farvecirklen bruger bogens placering af bølgelængderne. E133's pil går fra
  midt i det orange og røde lys og ender i blå.
* Spillet bruger gul, rød, lilla og blå. Orange er ikke med, fordi en top kun
  giver orange i et smalt område på ca. 20 nm.
* Glassene på fane 1 har bogens farver. På fane 2-4 giver spektret navnet,
  og glasset får den faste farve for navnet.
* Fane 1 og 4 har ingen fri leg, fordi der ikke er noget at lege med ud over
  opgaverne (R18).
* Farverne er hele pointen, så R4's krav om forskel i lyshed kan ikke
  holdes. Navnene står altid ved farverne.

## Farvemodellen (`js/farve.js`)

Alle farver er regnet af spektret. Hvidt lys med lige meget af hver
bølgelængde sendes gennem opløsningen (T = 10^−A), og det, der slipper
igennem, lægges sammen med CIE 1931-farvefunktionerne (tilnærmelsen med
gausskurver fra Wyman, Sloan og Shirley, 2013) og regnes om til sRGB. Et stof,
der intet absorberer, er hvidt.

Navnet regnes af farvetonen h i CIELAB: under mætningen C = 18 er
opløsningen farveløs. Grænserne er sat efter sRGB-farverne med de samme
navne:

| Navn | h (grader) |
|------|------------|
| Rød | 345 til 45 |
| Orange | 45 til 85 |
| Gul | 85 til 118 |
| Grøn | 118 til 190 |
| Blå | 190 til 285 |
| Lilla | 285 til 345 |

Selvtesten tjekker, at modellen giver opgavernes svar (se Selvtest nedenfor).

### Polyenerne

λmax for en kæde med n konjugerede dobbeltbindinger: tabelværdierne for n = 1
til 5 (ethen 171, buta-1,3-dien 217, hexa-1,3,5-trien 258,
octa-1,3,5,7-tetraen 290 og deca-1,3,5,7,9-pentaen 334 nm, McMurry, Organic
Chemistry, tabel 14.2) og derefter kurven λ = 600 − 429 · e^(−0,119 · (n − 1)),
der rammer n = 6 (364), n = 8 (410), n = 10 (447) og lycopen (11, 470 nm)
inden for 6 nm. Hver kæde har tre toppe 1350 cm⁻¹ fra hinanden (som
carotenoiderne i hexan), og toppen er 0,15 · n høj, fordi ε vokser med
længden. Resultatet: farveløs til 7, gul fra 8 (tommelfingerreglen i
brugerens eget materiale), orange ved 11 og 12, rød ved 13.

Fra T28: glasset og kuvetten på fane 2-4 viser den faste farve for navnet
(se Figurerne ovenfor), mens navnet stadig regnes af spektret.

## Filer

```
index.html            toplinje, de fem faner, teori og rundvisning
css/stil.css          udseende (NB: decimaltal med PUNKTUM i CSS)
js/kerne.js           NK-navnerum, hævet og sænket skrift
js/farve.js           farvemodellen: CIE, sRGB, CIELAB, navnene og polyenerne
js/hj.js              tegningen: figurerne i bil/, strålerne, skalaen,
                      farvecirklen, grafen, bjælken og glassenes farver
js/molekyle.js        zigzagformlerne, konjugeringen og dibrom
js/data.js            tabelværdierne for farvestofferne på fane 4 (D.CH)
js/data_lys.js        opgaverne på fane 1
js/data_spektrum.js   opgaverne på fane 2
js/data_konj.js       opgaverne på fane 3
js/data_chrom.js      opgaverne på fane 4
js/sim_lys.js         scenen på fane 1
js/sim_spektrum.js    scenen på fane 2
js/sim_mol.js         scenen på fane 3 og 4 (molekylerne, kæden, bjælken, glasset)
js/rundvisning.js     rundvisningen bag ?
js/app.js             faneskift, tastatur og løkken
_selvtest.html        udviklerværktøj, se nedenfor
```

## Genveje

<kbd>1</kbd>-<kbd>4</kbd> fane · <kbd>Enter</kbd> Indsend svar · <kbd>R</kbd>
forfra · <kbd>H</kbd> rundvisning · <kbd>T</kbd> teori · <kbd>Esc</kbd> luk.
Direkte links: `#lys` og `#farvecirklen` (fane 1), `#farve` og `#spektrum`
(fane 2), `#konjugering` og `#lycopen` (fane 3) og `#chromofor` (fane 4). De
gamle `#farve`, `#konjugering`, `#chromofor` og `#quiz` virker stadig.

## Selvtest

`_selvtest.html` køres med `node .claude/spoergsmaal-og-start/selvtest.mjs
absorptionsspektre`. Den tjekker, at farve.js giver opgavernes svar
(E129 rød med top ved 504 nm, E133 blå ved 630 nm, sodavanden grøn, toppene i
Byg farven), farvecirklens pile, bogens tal for kæderne (217, 334,
413 og 470 nm; farveløs til 7, gul ved 8 og orange ved 11), lycopens 13 og 11
dobbeltbindinger, dibrom midt i rækken, de chromofore grupper i stilben,
indigo og β-caroten, loftet og sproget, at alle opgaver kan løses med
rigtige klik og træk i scenen, forkerte svar, hint og Vis svaret, at svaret
ikke står i scenen før (R13), forkerte klik i molekylerne, trækket i Byg
farven, at ekstraopgaven og udfordringerne er
låst og frivillige, farvecirklen på fane 3 og 4, slutfejringen og Nulstil
alt, fri leg, kortet i fire skærme og en genindlæsning med ødelagt gemt
fremskridt.
Sidst kørt: ALT OK (230 påstande), 5. december 2026 (runde T28c).

## I menuen

I animationspanelet som B5 nr. 1 "Absorptionsspektre" med koden `b5.1`
(`animationer/panel/menu.js`, siden `kemi-b-filer/samling_b9.html`). Den gamle
ligger i `kemi-c-filer/arkiv/b9_1.Absorbtionsspektrum_oldversion.html`.

## Udgaven fra 2. okt. til 4. dec. 2026 (afløst)

Den første udgave havde tre faner med et panel ved siden af scenen: Farven
(Byg farven og fem stoffer fra den gamle b9.1 med kuvetten dækket),
Konjugeringen (polyenet fra 3 til 13, lycopen, brom og tomatregnbuen) og
Chromoforen (otte molekyler, hvor eleven markerede det største konjugerede
system og valgte farven), en quiz med seks spørgsmål og sit eget scenekort
(`js/fane.js`). Papirkortet kom 6. nov., og lampen, kuvetten og øjet fra
figurrunden 4. dec. Beskrivelsen af den kode står i denne fil i git til og
med 4. dec. 2026.
