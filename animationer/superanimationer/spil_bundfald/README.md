# Bundfald (spil_bundfald)

Forklaringer på fagord synker ned gennem et bægerglas, og eleven skriver
fagordet, før forklaringen når bunden. Et rigtigt svar danner farvet bundfald;
en forklaring, der når bunden, gør væsken mere uklar. Kategorien Spil, ikke i
menuen. Bygget 27. nov. 2026 på Niels' bestilling: "et slags gravityspil med
fagord til kemisiden", der kan spille sammen med Kemibogens fagordssider, hvor
man selv vælger fagordene, "lidt ala Organisk sortering". Navnet, glasset og
reglerne er Claudes valg.

Niels' dom 30. nov. 2026: "rigtig godt", og designet er "nok fint" (papirkortene
bliver). Rettet samme dag efter hans ønsker: kortet står stille i 2 sekunder (først 1), før
det synker; bundfaldet er belønningen (før var det straffen, og rigtige svar
blev opløst); ordbanken kan slås til og fra undervejs; spillet er mere
tilgivende over for stavning, bøjninger og andre ord for det samme.

## Bestillingen

1. **Pointen:** eleven kan genkalde fagordet ud fra bogens forklaring og stave
   det. Det er det modsatte af Quiz: fem hurtige og Kort og godt, hvor fagordet
   står på skærmen og skal genkendes.
2. **Afløser og hvad der er med:** afløser intet. Med fra Organisk sortering:
   ting, der falder, niveauer med mere fart, liv (her uklarheden), point,
   rekord og panelet med det sidste fagord. Fagordene og deres tekster er
   Kemibogens fagordslister, samme brik (højst 90 tegn) som Kort og godt.
3. **Naboerne:** Kort og godt (`spil_kemikort`) ejer vendekort og parring,
   Syregalgen ejer gæt ét bogstav ad gangen, Kemi-Millionær og bogens quiz ejer
   at vælge blandt fire. Her skrives fagordet.
4. **Loftet:** én side, ingen faner. Højst tre kort i glasset, fem trin
   uklarhed, otte niveauer, tre tempoer.
5. **Layoutet:** scene plus panel som Organisk sortering. Scenen er glasset med
   svarfeltet på bordet nedenunder; panelet er point, uklarhed, niveau, det
   sidste fagord og listerne Rigtige og Drillede.

## Fagordene

- **Fra bogen:** flisen Bundfald i trin 2 på fagordslisterne (`stil/fagord.html`
  i `NK_Undervisning/Kemibogen`) åbner `index.html#kort=<sættet>` i en ny fane,
  præcis det samme sæt som Kort og godt (base64 af `Sæt:`, `Sider:` og en linje
  pr. fagord med tabulator). `&parring` efter sættet gør ingen skade, så et link
  til Kort og godt virker også her, når mappenavnet byttes. Står alle fagordene
  i spillets lister, bliver adressen straks kort (se Korte links).
- **Vælg selv:** `js/fagord.js` er bogens fagordslister for C (kapitel 1 til 8
  og temaerne) og B (B1 til B8), 481 fagord. Eleven vælger kapitler, og under
  "Vælg afsnit og enkelte fagord" afsnit og enkelte ord. A-bogen er ikke med.
  `#b` åbner Kemi B, `#c4` og `#b4` vælger et kapitel, `#tema-klima` et tema,
  `#tempo=hurtigt` tempoet.
- **Egne fagord:** fagord, tabulator (eller `|` eller `;`) og forklaring, én
  linje pr. fagord, som Quizlet og Kort og godt. Højst 60 tegn i fagordet og 220
  i forklaringen.
- **Opdatér bogens fagord:** `python _lav_fagord.py` læser `fagord/*.qmd` og
  `b/fagord/*.qmd` i Kemibogen og skriver `js/fagord.js` igen. Det låner
  reglerne for brikken fra bogens `vaerktoej/tjek_fagord.py`. Kør det, når
  fagordslisterne er rettet, og kør selvtesten bagefter. Fra et link slår
  spillet den lange forklaring op i `js/fagord.js` til panelet; findes den ikke,
  står brikken. Scriptet skriver også `js/fagord_nr.js` (se herunder).

## Korte links

2. dec. 2026, Niels: med egne valgte fagord fra bogen gav adresselinjen "et
megalink" (5.000-7.000 tegn). Nu er linket kort:

- **Faste numre:** `js/fagord_nr.js` giver hvert af bogens fagord et fast nummer
  pr. bog. Nøglen er afsnittets nummer og fagordet (`4.2|alkan`). Listen bliver
  kun længere: `_lav_fagord.py` sætter nye fagord bagest og sletter aldrig, så et
  gammelt link peger på de samme fagord. Er et fagord flyttet til et andet afsnit,
  finder spillet det på ordet i samme bog. Ret aldrig i filen i hånden.
- **Formen:** et helt kapitel er `#c4`, `#b7` eller `#tema-klima`; ellers numrene
  i base 36 med punktum imellem og bindestreg for flere i træk:
  `#c=0-2.4-9.b-g.i-14` (kapitel 1 uden tre fagord) eller `#b=4u-4w.55-5a`.
- **Adresselinjen følger valget** (`history.replaceState`), så linket kan tages
  direkte fra browseren. Knappen **Kopiér link** (til højre under valget, når der
  er fagord nok) giver det samme. Kan browseren ikke kopiere, står linket i et felt.
- **Bogens link** (`#kort=`) bliver til det korte, når alle fagordene står i én af
  bøgerne (navnet "Kemibogen B" vælger B, når et fagord er i begge). Forklaringen
  behøver ikke passe, for bogens byggede side kan være ældre end spillets lister.
- **Egne fagord** får kun et kort link, når både fagordene og forklaringerne er
  bogens (fx sat ind fra bogens Quizlet-knap). Med egne forklaringer står hele
  teksten i linket (`#kort=`), og adresselinjen er uden link. Et kort link til helt
  egne fagord ville kræve en server, der gemmer sættet.

## Reglerne

- Kortet glider ned i væsken, står stille i 2 sekunder (`D.STAAR` i `js/spil.js`)
  og synker så i et fast antal sekunder (`D.FALDTID`) fra startpladsen til
  bunden, uanset hvor højt bundfaldet er.
- Halvvejs nede kommer første bogstav og en streg pr. bogstav (ord på et eller
  to bogstaver får kun streger). Før det giver et fagord 100 point, bagefter 50,
  plus 10 pr. rigtigt svar i træk (højst 100 ekstra).
- Et rigtigt svar: kortet bliver grønt med fagordet, og i dets sted dannes en
  farvet sky, der synker som korn og lægger sig som bundfald. Alle sættets
  fagord fylder 26 % af væskens højde. Hver fjerde fagord skifter farven: gul
  (blyiodid), blå (kobber(II)hydroxid), hvid (sølvchlorid), rødbrun
  (jern(III)hydroxid), grøn (nikkel(II)hydroxid), orange (antimon(III)sulfid),
  rosa (cobalt(II)carbonat) og sort (kobber(II)sulfid).
- Et kort på bunden standser spillet. Eleven skriver fagordet af (i ordbanken:
  Fortsæt), og væsken bliver et trin mere uklar. Fagordet kommer igen efter tre
  andre. Femte gang er væsken for uklar, og spillet slutter. Fem rigtige i træk
  giver guldregn og gør væsken et trin klarere.
- Ordbanken vælges på startkortet (trin 3) eller slås til og fra undervejs med
  knappen ved svarfeltet, og kortet på bunden tilbyder den. Et kort, der har
  været i glasset, mens ordbanken var åben, giver 50 point.
- Et forkert fagord får alle kort til at synke 5 % af vejen. Det gør tilfældige
  klik i ordbanken dyre. Et svar tæt på koster ikke noget: kortet lyser gult,
  og spillet siger for eksempel "Tæt på. Tjek stavningen."
- Nyt niveau for hver 4 rigtige fagord. Kort på én gang: 1 på niveau 1-2, 2 på
  3-5 og 3 fra 6, men aldrig flere end banerne (en smal skærm har to).
- Slut: alle fagord fældet ud. Tre stjerner med klar væske, to med højst to trin
  uklarhed, ellers én. Slutkortet viser de fagord, der drillede, med
  forklaringen og knappen "Øv dem, der drillede", som starter et nyt spil med
  kun dem.
- Rekorden hører til sættet (de samme fagord) og tempoet og ligger i browseren
  (`nk-bundfald`). Ingen fælles top 10.

## Hvad der godtages som svar

`NK.Ord.find` prøver i rækkefølge, og alle giver fulde point:

1. Fagordet selv. Store og små bogstaver, mellemrum, bindestreg, skråstreg og en,
   et, den, det, de foran er ligegyldige, ae/oe/aa er æ/ø/å, sænkede og hævede
   tal er tal, græske bogstaver kan skrives som navnet eller bogstavet. Står der
   et synonym i parentes efter fagordet ("mobil fase (løbevæske)", bogens form fra
   2. dec. 2026), er synonymet lige så rigtigt som hovedordet (`NK.Ord.hoved` og
   `NK.Ord.synonymer` i `js/ord.js`). Hjælpebogstaverne, ordbanken og afskriften
   bruger hovedordet. (Kemihammeren havde en kopi af `js/fagord.js` til sin
   fagordsudgave, som er taget ud 11. dec. 2026; den skal ikke kopieres mere.)
2. Et andet ord for det samme (`js/synonymer.js`, 903 ord til 357 fagord,
   gennemgået 30. nov. 2026, tilpasset 27. dec. 2026): E og trans for trans-form, kovalent binding for
   elektronparbinding, kulilte for carbonmonoxid. Spillet svarer "Bogens ord er
   ...". Et ord, der kan læses i forklaringen, er ikke med.
3. En anden stavemåde, der lyder ens (klorid, etanol, fenolftalein, koeficient).
4. En anden bøjning (isotop, isotopen, polære bindinger).
5. Stavefejl: 1 i ord på 4 til 7 tegn, 2 fra 8, 3 fra 12 og 4 fra 17 (et
   ombyttet bogstavpar er én). Spillet viser så, hvordan ordet staves.

Trin 3 til 5 gælder aldrig, når svaret er et andet fagord i C eller B, et andet
ord for et af dem eller et af ordene i `NK.ANDRE_ORD` (nitrit, carbondioxid),
eller når det er lige så tæt på et af dem: alken er ikke en stavefejl for alkan,
og upolær binding ikke for polær binding. `NK.Ord.taet` finder bagefter de svar,
der var tæt på: lidt for mange stavefejl, en del af fagordet (syre for stærk
syre) og vinkene i `NK.TAET` (trans for E: "Der spørges om bogstavet").

| Niveau | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|--------|---|---|---|---|---|---|---|---|
| Roligt, s | 32 | 29 | 26 | 24 | 22 | 20 | 19 | 18 |
| Normalt, s | 24 | 21 | 19 | 17 | 15 | 13,5 | 12,5 | 11,5 |
| Hurtigt, s | 16 | 14 | 12,5 | 11 | 10 | 9 | 8 | 7,5 |

Roligt er valgt fra start (Organisk sortering blev for hurtigt for dem, der
gerne vil øve, 4. okt. 2026).

## Filerne

| Fil | Indhold |
|-----|---------|
| `index.html` | siden: scene, svarlinje, panel og reglerne |
| `css/stil.css` | mørk toplinje og panel som de andre spil, lys scene, kortene som papir i Lexend (`../faelles/lexend`) |
| `js/synonymer.js` | andre svar, der også er rigtige, vink til svar tæt på, og ord, der ikke er stavefejl; skrevet i hånden |
| `sprites/baegerglas.svg` | glasset (viewBox 1000 × 800; indersiden x 78 til 922, overfladen y 112, bunden y 758) |
| `js/fagord.js` | bogens fagord, lavet af `_lav_fagord.py`; ret ikke i hånden |
| `js/fagord_nr.js` | faste numre til de korte links, lavet af `_lav_fagord.py`; slet aldrig linjer |
| `js/ord.js` | stavning, bøjning, sammenligning, hjælpen, sæt som tekst og linket |
| `js/spil.js` | reglerne uden tegning; alle tal i `NK.Spil.D` |
| `js/scene.js` | glasset, kortene (DOM), bundfaldet, uklarheden og effekterne (to canvas) |
| `js/lyd.js` | lydene, lavet med Web Audio |
| `js/app.js` | startkortet, svarfeltet, panelet, pause og slut |
| `_selvtest.html` | 103 tjek: bogens data, stavningen, alle fagord mod alle, sæt og link, reglerne, siden i en iframe og de korte links; kør over en server |

## Ikke lavet

- Ikke i menuen. Kommer det i menuen, får mappen et nummer
  (det næste ledige; 10 er Kemihammeren), linjen til `til_panelet.js` og en `data-emne`, og
  adressen `BUNDFALD` i bogens `stil/fagord.html` skal rettes med.
- Ingen Kemichael, ingen rundvisning, ingen musik.

27. dec. 2026 (Niels: "opdater alle fagordene i Bundfaldsspillet"): `_lav_fagord.py` er kørt, så listen følger bogens
(C 251 og B 230 fagord). Nye i B: kædeisomeri, mild oxidation, kraftig oxidation og faktisk udbytte. Ude: hastighedsudtryk,
hastighedskonstant, forskudt mod højre og venstre, tungtopløselig, bundfald, fældningsreaktion, kædeisomerer, reduktion,
pufferområde, reducerende sukker, forsæbningstal, destillation og destillat. `js/synonymer.js` er rettet med, og gamle links
beholder deres numre. Selvtest: ALT OK (103).
