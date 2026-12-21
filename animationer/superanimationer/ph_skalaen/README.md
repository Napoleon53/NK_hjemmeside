# sc7.2 pH-skalaen

Superanimation om pH-skalaen: ét pH-trin er en faktor ti. Åbn `index.html`.
Mappen henter kun filer inde fra sig selv, bortset fra Kemichael
(`../../v2/kemichael/kemichael.js` og `../kemichael/`). Ingen `fetch` og ingen moduler, så den
virker fra harddisken.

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

Selvtest ALT OK (110 påstande), 5. dec. 2026 (T28c).

## Runde T19 (3. dec. 2026): hele animationen bygget om

Niels om sc6.3 samme nat: "Når du er færdig med denne animation, må du forresten gerne køre udkastet til næste animation ... Bare tag den næste på listen." T19 (Fortyndingen) og T37 (Luppen) er taget i samme omgang med fane 1 efter `../REGELSAET.md` R1-R26. Første udkast, som Niels ikke har set. Den gamle udgave (paneler, tolv stoffer på to hylder med gæt, Kemichaels præsentation og påskeæg, kravlegården på fane 3) ligger i git før 3. dec. 2026 og beskrives nedenfor under "Bestillingen" og frem.

Alle tre faner kører på den fælles motor `../faelles/opgavemotor.js` og har intet panel og ingen Kemichael.

| # | Fane | Slags | Opgaver | Pointe |
|---|------|-------|---------|--------|
| 1 | Skalaen | forsøg og begreb, fuldt stilladseret | Citronsaft, Afløbsrens, Rent vand, Hvilken er surest? | pH under 7 er surt, 7 er neutralt, over 7 er basisk, og jo lavere pH, jo surere |
| 2 | Luppen | begreb | Ét trin, To trin, pH 2, Basisk | ét trin er 10 gange så mange H₃O⁺; to trin er 100 gange, fem trin 100.000 gange; over 7 er der flest OH⁻ |
| 3 | Fortyndingen | begreb og regning | Saltsyren, Til pH 5, Bliver den basisk?, Natriumhydroxiden | 10 gange fortyndet er ét trin mod 7; fire fortyndinger er 10.000 gange; syren nærmer sig 7 og bliver aldrig basisk |

* **Fane 1:** Syv stoffer står på bordet (citronsaft, cola, kaffe, mælk, demineraliseret vand, natron i vand, afløbsrens) og pH-metret til højre. Et klik på et stof sender elektroden derhen, displayet ruller til stoffets pH, og et lille billede af stoffet lægger sig under skalaen ved sin pH. Kortet spørger bagefter, om opløsningen er sur, neutral eller basisk (R15: gør først, forklar bagefter). Arket er en lille tabel med sur, neutral og basisk. I Fri leg kan alle syv måles. Gættet fra den gamle fane er taget ud (R15).
* **Fane 2:** Eleven trækker pH-mærket (et klik på skalaen virker også) til den pH, kortet beder om, og svarer bagefter på, hvor mange gange så mange ioner der er. Luppen er den gamle (`js/lup.js`, 1 prik = 1 ion, zoomer selv). Arket samler "ét trin, to trin, fem trin".
* **Fane 3:** Hvert glas står på bordet under sin pH med en stiplet streg op til skalaen. Knapperne Fortynd saltsyren og Fortynd natriumhydroxiden på bordkanten laver et nyt glas, der glider hen under sin nye pH, og luppen viser det nyeste glas. Tæt ved 7 rykker glassene til siden, og stregen knækker hen til dem. Opgave 2 har et felt (10.000 gange).
* **Ingen highscore.** R26 er blødt op samme nat; fanerne har ingen færdighed, det giver mening at øve på tid.
* **Tal med tusindtalspunktum** ("10.000") godkendes nu i alle animationer på motoren (`laesTal` i `../faelles/opgavemotor.js`).
* **Gemte fremskridt** hedder `nk-sc7.2-skala2`, `-lup2` og `-fortynd2`.
* `js/skort.js` og `js/laerer.js` er slettet; `js/hj.js` (arket og hjælperne) og `css/stil.css` er sc6.3's. `js/kemi.js`, `js/lup.js`, `js/tegning.js`, `js/sprites.js` og `sprites/` er de gamle.
* Selvtest ALT OK (89 påstande), også i 1229 x 552, 1536 x 690 og 1920 x 1080.

## Figurrunde 4. dec. 2026: ChatGPT-figurer (R27)

Niels om de tegnede figurer: "billige og trælse". Tingene på bordet og glassene er nu detaljerede ChatGPT-figurer (lavet med `codex exec`) i rolig lærebogsstil. Opgaver, tekster, layout og farverne på væskerne er uændrede. Den gamle SVG i `sprites/` tegnes stadig, til billedet er hentet.

| Figur i `bil/` | Bruges på |
|---|---|
| `citron`, `cola`, `kaffe`, `maelk`, `natron`, `afloebsrens` | fane 1: bordet og de små billeder under skalaen (ingen tekst eller mærker; colaen er en rød dåse uden skrift, afløbsrensen har faresymbolet for ætsende) |
| `phmeter`, `elektrode` | fane 1: pH-metret og elektroden; tallene i displayet og ledningen tegnes stadig af koden |
| `baegerglas` | glasset med rent vand (fane 1), fane 2 og glassene på fane 3; væsken og skalastregerne (hver 25 mL, tal ved 50, 100 og 150 i store glas) tegnes af koden |

Prompter, originaler og `vaerktoej/proces.py` ligger i `~/NK_Undervisning/animationsforslag/sc7.2-figurer/`. Billederne `phmeter` og `phmeter2` blev ikke brugt; `proces.py` gemmer `phmeter3` som `bil/phmeter.webp`. Billederne hentes med `?v=4dec2`, så browseren ikke viser det gamle pH-meter fra cachen; skift tallet, hvis et billede får nyt indhold under samme navn.

**Tal, der binder koden til billederne** (`js/tegning.js`, målt af `proces.py`):

* `PHM`: displayets vindue i pH-metret som brøkdele af billedet: venstre 0,121, højre 0,881, top 0,178, bund 0,473. Om eftermiddagen kom et nyt pH-meter (`phmeter3` i `sc7.2-figurer/billeder/`) med et stort, tomt display, fordi tallene var for små. Tallene starter ved 0,7 af displayets højde og gøres kun mindre, hvis de ellers bliver bredere end 0,88 af displayet. Stikket til ledningen sidder øverst i midten. Tallene måles i den skrift, de tegnes med, så "--,--" ikke stikker ud af displayet.
* `GLAS`: bægerglasset er 0,88 af bredden `b` bredt; det indre går fra 0,110 til 0,931 af bredden, og bunden indeni ligger ved 0,960 af højden. Væsken tegnes først og glasset ovenpå. 100 mL er stadig 0,6 `b` højt som før, så luppens kegle og pH-skiltene på fane 3 passer.
* `STOF_BIL`: tingenes højde i forhold til kassen (citron 0,6, cola 0,8, kaffe 0,74, mælk 1, natron 0,8, afløbsrens 0,98), så de får rigtige størrelsesforhold. Kassen, man klikker på, er den samme som før.

Selvtest ALT OK (89 påstande) før og efter.

## Bestillingen

1. **Pointen:** ét pH-trin er en faktor ti. Jo lavere pH, jo flere H₃O⁺ og jo
   færre OH⁻, og skalaen fra 0 til 14 spænder derfor over en faktor 10¹⁴.
2. **Afløser** `kemi-c-filer/c7.2_ph_skalaen.html`. Den gamle talte prikker
   (1 prik = 10⁻⁷ M) og kunne derfor kun dække pH 4 til 10. Med fra den gamle:
   pH-skyderen (nu et mærke på skalaen fra −1 til 15), prikkerne for H₃O⁺ og
   OH⁻ (nu i en lup, der zoomer), koncentrationerne i panelet, øl, blod og
   sæbevand (nu blandt tolv hverdagsstoffer) og quizzens spørgsmål (nu som mål
   i fanerne; vands ionprodukt står i teorien). Ud: vippen med de to glas og
   grafen over summen af ionerne.
3. **Naboerne:** `c7.1` ejer syre-base-reaktionerne, og `c7.3` ejer
   beregningerne med log (find pH, find [H₃O⁺], stærke syrer og baser). Her
   regner eleven ikke med log, men tæller, sammenligner og ganger med 10.
   Brugerens valg (25. sept. 2026): tre faner, Skalaen, Luppen og
   Fortyndingen, og 1 prik = 1 ion i luppen.
4. **Loftet:** 3 faner. Fane 1: 12 stoffer, 6 ad gangen. Fane 2: 1 glas, 1
   lup, der selv zoomer i 7 trin (højst ca. 100 prikker af den ion, der er
   flest af), 5 mål. Fane 3: 2 flasker, højst 9 fortyndinger af hver, 1 lup,
   5 mål.
5. **Layoutet:** scene plus panel, som `sc5.1`, `sc5.2` og `sc5.4`. Skalaen
   står øverst i alle tre faner.

## Hvad den viser

| # | Fane | Hvad man gør | Pointe |
|---|------|--------------|--------|
| 1 | Skalaen | trækker hverdagsstoffer op på skalaen, der hvor man tror, de hører til, og pH-metret måler dem | skalaen går fra stærkt surt til stærkt basisk, og hverdagen spænder over det hele |
| 2 | Luppen | trækker pH-mærket; luppen zoomer selv i trin af ti | ét trin er 10 gange flere H₃O⁺ og 10 gange færre OH⁻; hvert trin væk fra 6 eller 8 er ét zoom |
| 3 | Fortyndingen | fortynder saltsyre og natriumhydroxid 10 gange ad gangen, ét mål ad gangen | 10 gange mere vand er ét trin mod 7 og ét zoom ud, og syren bliver aldrig basisk |

**Skalaen.** Skalaen fra −1 til 15 i universalindikatorens farver står øverst.
På bordet står seks hverdagsstoffer. Eleven trækker et stof op på skalaen og
slipper det der, hvor det tror, stoffet hører til; imens står gættet over
skalaen. Så flyver stoffet hen til pH-metret, elektroden dykker ned, tallet
ruller, og stoffet flyver op til sin rigtige plads over skalaen med pH under
sig. Gættet står som en trekant under skalaen med en bue hen til den rigtige
plads, grøn når det var højst 1 fra. Panelet viser stoffet, gættet, hvor mange
gange så mange H₃O⁺ eller OH⁻ der er som i rent vand ("Ca. 50.000 gange så
mange H₃O⁺ som i rent vand."), og én linje om stoffet. Listen "Gæt og målt"
samler hylden. Hylde 1 er køkkenet (citronsaft, cola, kaffe, mælk, natron i
vand, afløbsrens), hylde 2 er resten (mavesaft, øl, regnvand, blod, sæbevand,
klorin). Hylde 1 bliver stående blegt, mens hylde 2 måles, så skalaen til
sidst har alle tolv. Knappen giver hyldens hint og så svaret (resten måles
uden gæt). En pil viser vejen, så længe intet er målt.

**Luppen.** Et bægerglas med vand og universalindikator og en lup, der viser
et lille rum af væsken. 1 prik = 1 ion: røde er H₃O⁺, blå er OH⁻. Eleven
trækker pH-mærket på skalaen (et klik på skalaen får mærket til at glide
derhen; hele tal trækker lidt i mærket). Luppen zoomer selv: den viser altid
over 10 og højst ca. 100 af den ion, der er flest af. I rent vand er der 10
af hver; ved pH 6 er der 100 H₃O⁺ i samme rum, og ved pH 5,9 zoomer den ind.
Et zoom varsles med en gul ring om det rum, der bliver det nye, prikkerne
glider ud, og skiltet "10 gange mindre rum" står i luppen. Luppen tager ét
zoom ad gangen, så man kan tælle dem. Under luppen står tallene og "Zoomet 3
gange ind: rummet er 1.000 gange mindre" (i forhold til rent vand). Rummet er
aldrig større end i rent vand (550 nm), så ionerne kan aldrig ses med det blotte
øje, og der er ingen tåge. En enkelt ion blandt mange får en gul ring. Fem
mål i små bidder: 10 gange så mange H₃O⁺ (pH 6, samme rum), træk videre til
pH 5 (det første zoom), gå til pH 2 og tæl zoomene (tre), hvor mange gange så
mange H₃O⁺ er der ved pH 2 end i rent vand (valg: 5, 50, 10.000 eller
100.000), og pH 12 (nu er det OH⁻, luppen følger). Et pH-mål er nået, når
mærket er sluppet på den rigtige pH, og luppen er færdig med at zoome.

**Fortyndingen.** Skalaen hænger over et langt bord. Saltsyren (0,1 M) står
ved pH 1 og natriumhydroxiden (0,1 M) ved pH 13. Knappen Fortynd 10 gange under hver
af dem laver et nyt glas: pipetten tager 1 mL fra det sidste glas, og
sprøjteflasken fylder op med 9 mL vand. Det nye glas står under sin pH på
skalaen med en streg op til den, så hver fortynding er ét trin mod 7. Tæt ved
7 står glassene på klodser bag hinanden, syren fra venstre og basen fra højre
(6,79, 6,98, 7,00, 7,00 og 7,21, 7,02, 7,00, 7,00). Et klik på et glas viser
det i luppen. Luppen zoomer selv (som i fane 2): efter en fortynding viser den
først det nye glas i samme rum (10 gange færre H₃O⁺), og efter et sekund
zoomer den ud til et 10 gange større rum med 100 igen. Tæt ved 7 zoomer den
ikke længere ud, og til sidst er der 10 af hver. Fanen er en kravlegård: kun
den knap, målet skal bruge, er tændt, buddet skal vælges før fortyndingen, og
der kan ikke fortyndes forbi målet (et klik på en slukket knap siger hvorfor).
Svaret kommer, når luppen har zoomet. Fem mål: gæt pH efter én fortynding
(pH 0,1, 1,1, 2 eller 10), fortynd til pH 5, hvor mange gange er det
(10.000), fortynd til basisk (det kan ikke lade sig gøre) og natriumhydroxiden
1.000 gange (pH 16, 13, 10 eller 7).

**Kemichael** præsenterer hver fane, når eleven trykker Start præsentation.
Præsentationen er den fælles fra 4. nov. 2026 (`../kemichael/praesentation.js`):
tre trin pr. fane med to til fire hele sætninger, en taleboble med Næste og
Spring præsentationen over, og en gul ramme om det, han peger på. På fane 3
står han midt på bordet, mens han præsenterer, så han ikke dækker saltsyren,
knappen under den og luppen. <kbd>K</kbd> viser præsentationen igen.

Han kommer kun ind af sig selv, når en hel fane er gennemført, og ved
påskeægget (brugerens regler 4. nov. 2026):

* **Fane 1:** når begge hylder er målt (`D.ROS_SKALA`), ikke efter den første.
* **Fane 2 og 3:** efter det sidste mål (`D.LUP_FAERDIG`, `D.FORTYND_FAERDIG`).
* **Påskeæg:** et gæt på fane 1, der rammer inden for 0,1, én gang pr. besøg
  (`D.AEG_PRAECIS`: "Dit gæt rammer pH præcist. Du har vel ikke smagt på
  stoffet?").

Rosen efter hylde 1 ("Køkkenet er målt. Også min kaffe.") og replikken ved det
basiske mål på fane 3 ("Det er vand nu. Meget dyrt vand.") er taget ud 4. nov.
2026. Kaffekoppen på bordet er det fælles påskeæg.

Direkte links: `index.html#lup` og `index.html#fortynd`.

Genveje: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> faner · <kbd>T</kbd> teori ·
<kbd>H</kbd> rundvisning · <kbd>K</kbd> Kemichaels præsentation ·
<kbd>R</kbd> forfra eller tøm bordet · <kbd>Enter</kbd> næste eller fortynd ·
<kbd>←</kbd> <kbd>→</kbd> pH ±0,1 og <kbd>↑</kbd> <kbd>↓</kbd> hele tal (fane 2) ·
<kbd>F</kbd> fortynd (fane 3) · <kbd>Esc</kbd> luk eller send Kemichael ud.

### Det nye i forhold til den gamle animation

* **Hele skalaen** i alle tre faner: fra −1 til 15 i stedet for 4 til 10.
* **Luppen zoomer selv i trin af ti**, så der altid er 10 til 100 at se ved
  alle pH. Hvert pH-trin væk fra 6 eller 8 er ét zoom.
* **1 prik = 1 ion** i et rum af en bestemt størrelse, i stedet for 1 prik =
  10⁻⁷ M.
* **Tolv hverdagsstoffer**, som eleven selv placerer, før de måles.
* **Fortyndingen er ny:** ét trin pr. fortynding, og syren bliver aldrig
  basisk, regnet med vandets egne ioner.
* **Quizzen er blevet til mål** i fanerne, og de forkerte svar er de fejl,
  elever laver: to trin er dobbelt så meget, fortynding gør pH mindre, 4
  fortyndinger er 40 gange.
* **Hjælpen er én knap:** Giv hint, så Vis svaret.

## Filer

```
index.html          markup for de tre faner, teorien og rundvisningen
css/stil.css        alt udseende (grundlaget er sc5.4's). NB: decimaltal med PUNKTUM i CSS
sprites/            de tolv hverdagsstoffer, pH-metret, reagensflasken, pipetten og
                    sprøjteflasken (egne tegninger) og bægerglasset (fra sc2.1)
js/kerne.js         NK-navnerum, hævet og sænket skrift, hukommelse, lærred, tal (som sc5.4)
js/kemi.js          modellen: pH, koncentrationer, luppens rum, fortyndet syre og base,
                    universalindikatorens farver og tallene i ord
js/data.js          stofferne og deres pH, hylderne, målene i fane 2 og 3 og replikkerne
js/sprites.js       indlæser SVG-filerne; MAAL har koordinaterne i dem
js/skort.js         papirkortet i scenen (samme fil i sc7.1, sc7.2 og sc7.3)
js/tegning.js       rummet, skalaen og mærket, stofferne, pH-metret, glassene, flasken,
                    pipetten, sprøjteflasken, luppen, ionerne og knapperne
js/lup.js           luppen med prikkerne og dens autozoom: fælles for fane 2 og 3
js/sim_skala.js     fane 1
js/sim_lup.js       fane 2
js/sim_fortynd.js   fane 3
js/laerer.js        Kemichael på alle tre faner og påskeægget (præsentationen er fælles:
                    ../kemichael/praesentation.js og .css)
js/rundvisning.js   rundvisningen bag ? (koden er sc1.1's)
js/app.js           faneskift, teorien, genveje, tegneløkke
_selvtest.html      udviklerværktøj, indgår ikke i animationen
_sprites.html       udviklerværktøj: viser tegningerne alene
```

## At rette i den

**Stofferne** står i `D.STOFFER` i `js/data.js` med navn, pH, hylde og én
linje (`note`). Et nyt stof skal have en tegning i `sprites/` med samme navn
som `id` (100 × 120, bunden i y 118) og en linje i `MAAL` i `js/sprites.js`.
**Hyldernes hint** står i `D.HYLDER`. **Målene i luppen** står i
`D.LUP_MAAL` med start og mål (pH), eller som valg (`slags: "valg"`).
**Målene i fortyndingen** står i `D.FORTYND_MAAL`; de forkerte valg har hver
sin forklaring, og tal-opgavens typiske fejl står i `fejl`.

**Modellen** står i `js/kemi.js`. Luppens rum ved zoom z er 10^z / N_A liter,
så antallet af en ion er c · 10^z. `K.autoZoom` vælger z, så der er over 10
og højst ca. 100 af den ion, der er flest af (z fra 1 ved pH −1 og 15 til 8 i
rent vand). `js/lup.js` tager ét zoom ad gangen mod det rum; er den bagud,
tegnes højst 300 prikker, til den er fremme.

**`_selvtest.html`** åbner index.html i en iframe og tjekker vands ionprodukt,
pH for fortyndet saltsyre og natriumhydroxid (1, 2, ..., 6,79, 6,98, 7,00) mod
tabelværdierne, at syren aldrig kommer over 7, antallet af ioner i luppen,
terningens størrelse, at tallene skrives rigtigt (10.000, 3,2 millioner, 10
milliarder, 1 billion), at målene kan nås, at 9 skrivemåder af 10.000
godkendes og 7 typiske fejl giver den rigtige besked, at sproget holder
reglerne, at luppen ved alle pH viser 10 til 100 af den ion, der er flest af,
og zoomer ét trin ad gangen (tre gange fra pH 5 til 2, fire ud og fire ind fra
pH 2 til 12), at kravlegården i fane 3 spærrer de rigtige knapper, at alle
tre faner kan gennemføres (fane 1, 2 og 3 også med musen), at Kemichael kan
vises og sendes ud på alle faner (den fælles test af præsentationen,
`NK.Praesentation.selvtest`), og at layoutet holder fra 520 × 380 til
1500 × 900. Den kræver en lokal server eller Chrome med
`--allow-file-access-from-files`. Den lægger elevens gemte fremskridt tilbage
bagefter. Sidst kørt 6. november 2026: ALT OK (med påstande om papirkortet).

## Forenklinger

* Alt er ved 25 °C, hvor vands ionprodukt er 1,0 · 10⁻¹⁴ M². Skalaen går fra
  −1 til 15 (brugerens ønske 29. sept. 2026), så eleven ser, at den ikke stopper
  ved 0 og 14. Universalindikatorens farve er den samme under 0 og over 14.
* Hverdagsstoffernes pH er typiske værdier fra opslagsværker. Den varierer
  fra produkt til produkt (fx afløbsrens 13 til 14, sæbevand 9 til 10).
  Regnvand er ren regn med CO₂ fra luften (5,6). Natron i vand er en 0,1 M
  opløsning af NaHCO₃ (8,3).
* Luppen viser det gennemsnitlige antal ioner, rundet til et helt tal. I et
  rigtigt lille rum svinger antallet. Vandmolekylerne er ikke tegnet.
* Luppen er en tegning af en terning: ét zoom gør terningens side 2,15 gange
  (10^(1/3)) større eller mindre, og den gule ring har den radius.
* Universalindikatorens farver er omtrentlige, og skalaen i den ender i
  samme farve fra 12 til 14.
* Fortyndingen regner saltsyre og natriumhydroxid som stærke og fuldstændigt
  protolyserede. Vandets egne ioner er med: [H₃O⁺] = c/2 + √(c²/4 + K<sub>w</sub>)
  for syren og det samme for [OH⁻] for basen. Pipetten tager 1 mL og
  sprøjteflasken 9 mL, men glassene er tegnet lige fulde.
* Klorin er brugt som navn for klorholdigt rengøringsmiddel med
  natriumhydroxid.

## Tilbuddet om præsentationen

Kemichael kommer ikke af sig selv. Første gang en fane åbnes, står der Start
præsentation og Nej tak midt foroven i scenen. Start sender ham ind, Nej tak og
Esc husker valget, og K viser præsentationen uden at spørge. Tilbuddet
forsvinder også, når eleven har gjort noget på fanen. Koden er den fælles
`../kemichael/praesentation.js`, koblet med `NK.Praesentation.kobl` i hver
`sim_*.js` og `NK.Praesentation.trin` i `js/laerer.js`.

## Luppen bygget om (29. sept. 2026)

Brugeren: luppen var forvirrende i praksis, især i fane 2. Med zoomknapperne
blev hele luppen en rød eller blå tåge, når der var over 1.000 af én slags, og
zoom helt ud ("et sandkorn", påskeægget "Den kan man næsten se") fik det til
at se ud, som om man kunne se H₃O⁺ med det blotte øje. Brugerens forslag var
en lup, der zoomer selv, og fane 3 skulle være mere en kravlegård end fri
leg. Nu: ingen zoomknapper, intet musehjul, ingen tåge; luppen zoomer selv ét
trin ad gangen med ring og skilt; fane 2 har nye mål i små bidder, og fane 3
spærrer de knapper, målet ikke bruger.

## Papirkortet (6. nov. 2026)

Brugerens beslutning 4. nov. 2026: alle aktive animationer har papirkortet
(`../faelles/papirkort.css` og `papirkort.js`, `<body class="papirkort">`).
Kortet bygges af `js/skort.js`; pladsen og opbygningen står sidst i
`css/stil.css`. Beskrivelserne ovenfor af opgavekortet i panelet, knappen og
linjen under scenen gælder den gamle udgave; nu gælder dette:

* På alle tre faner står hylden eller målet, svarene, hintet, beskeden ved en
  fejl, forklaringen og knapperne på ét lyst kort øverst i midten af scenen
  (`#skala-skort`, `#lup-skort`, `#fortynd-skort`). Der er ingen linje
  nederst; det, linjen sagde (fx at luppen zoomer), står på kortet, når der
  ikke er en anden besked. Giv hint er en stille knap med gul kant.
* Skalaen har ingen Indsend svar: et gæt er gratis og bedømmes ikke, og
  stoffet måles, når det slippes på skalaen. Når hylden er målt, bliver
  kortet med "Færdig", resultatet og Næste hylde (Videre til luppen).
* Luppen: pH-mærket og svarknapperne vælger kun. Et pH-mål bedømmes, når
  eleven trykker Indsend svar (knappen viser "Indsend svar: pH 6,0"), og
  luppen er færdig med at zoome; et forkert sted siger, hvilken vej mærket
  skal. Under valg-målet og mens kortet venter på Næste mål, er mærket låst,
  og kortet blinker ved et klik.
* Fortyndingen: buddet vælges på kortet og sendes med Indsend svar, før der
  fortyndes; det bedømmes, når luppen har zoomet. Tallet i mål 3 skrives i
  et felt på kortet (Enter er Indsend svar). Målene "fortynd til pH 5" og
  "fortynd til basisk" er forsøg og er nået, når fortyndingen er gjort. Et
  klik på Fortynd, mens pipetten arbejder, får kortet til at blinke.
* Efter et rigtigt svar bliver kortet på målet med forklaringen, og Næste
  mål står, hvor Indsend svar stod. Start målene forfra ligger i panelet
  (kortet Målene), aldrig på kortet.
* Lærredet sætter pladsen øverst af (`kortZone`); selvtesten måler kortets
  højde i alle mål ved 1400 × 860 og 1100 × 700. På smalle skærme er scenen
  mindst 560 px høj. Tilbuddet om præsentationen står nederst i scenen.
* Molekylenavne: ingen at rette. Klorin (et rengøringsmiddel) blev stående.

## I menuen

I menuen fra 26. sept. 2026 som c7.2 i `kemi-c-filer/samling_c7.html` (navnet
"pH-skalaen"). Den gamle ligger i
`kemi-c-filer/arkiv/c7.2_ph_skalaen_oldversion.html`.

## Runde T19b (5. dec. 2026)

Niels: "pH skala er også god." Rettet efter hans punkter:

* **Fane 1:** "ved 25 °C" står diskret under 7-tallet på skalaen ("så det fremgår i forhold til den krakilske lærer").
* **Fane 2:** Arket med "ét trin ned" og "10 gange så mange" er afløst af en tæller: hvor mange H₂O der er pr. H₃O⁺ og pr. OH⁻ ved mærkets pH (`K.prH2O` i `js/kemi.js`). Vand er 55,5 mol/L, så pH 7 giver 1 pr. 555 millioner, pH 4 1 pr. 555.000 og pH 1 1 pr. 555. Forenkling: Vandets koncentration regnes som i rent vand ved alle pH (i 10 M saltsyre er der nærmere 1 H₃O⁺ pr. 3-4 H₂O). Ny opgave 4 "pH 4 og pH 1": træk til pH 4 (tælleren husker tallet), træk til pH 1, og "Hvor mange gange så mange H₃O⁺ er der ved pH 1 som ved pH 4?" (1.000 gange). Basisk er nu opgave 5. Gemt fremskridt hedder `nk-sc7.2-lup3`.
* **Fane 2 og 3:** Luppen skriver aldrig "0" ioner, men "under 1". Fane 3 viser ikke længere "H₃O⁺ 100 OH⁻ 0" under luppen; arket har i stedet tælleren for det glas, luppen viser. Arkets gamle linjer ("Hvert nyt glas", "pH ét trin mod 7") er væk; kun regnestykket med "?" i opgave 2 er tilbage.
* **Fane 3:** Knappen Fortynd står ved siden af det nyeste glas (syren til højre, basen til venstre) og er skjult, mens kortet spørger. Opgave 3 siger "Fortynd saltsyren med en faktor 1.000 igen."
* **Alle animationer på motoren:** Et klik på boblen "Klik" eller inden for den gule ramme tæller som et klik på tingen (`hvadHer` i `../faelles/opgavemotor.js`).

Selvtest ALT OK (93), også for de ni andre animationer på motoren.

## Fotoudstyret (19. dec. 2026)

Niels om figurerne fra de foregående dage: "meget svage moderationer", og om fotoprøven: "Ja wauvv!!!".
Tingene på bordet (citron, cola, kaffe, mælk, natron og afløbsrens), bægerglasset, pH-meteret og elektroden er
fotos i `foto/`, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, tal, streger og etiketternes
tekst tegnes af koden. Er et foto ikke hentet, tegnes de gamle SVG-figurer. Opgaver, tekster og forløb er
uændrede. Det, der står om `bil/` i de ældre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_ph.py`). Selvtesten: ALT OK (110
påstande).
