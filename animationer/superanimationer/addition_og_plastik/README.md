# sc4.4 Addition og plastik

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun
filer inde fra sig selv og virker også, når den åbnes direkte fra harddisken.
Der er ingen Kemichael, og der står ingen tekst nederst i scenen: al tekst
står på ét kort øverst midt i scenen, som i `staerke_og_svage_syrer`,
og den gule hintknap sidder på kortet.

Den er bygget fra bunden og afløser ingen gammel animation. Den er i menuen
som nr. 4 i `samling_c4.html` fra 9. oktober 2026. Den hører til afsnit 4.4 i
Kemibogen (Alkener og addition).

## Bestillingen (9. oktober 2026)

Brugeren fik samme dag seks forslag til animationer, Kemibogen til kemi C
mangler, og bestilte dette: "kan du lave en animation til kemibogen" med
forslaget sat ind:

> Fane 1: trækker brom, hydrogen eller vand hen til dobbeltbindingen i ethen
> og ser den åbne sig og give ét produkt. Fane 2: ryster et glas bromvand med
> et ukendt carbonhydrid og afgør, om det er mættet eller umættet. Fane 3:
> sætter ethenmolekyler sammen til en kæde af polyethen. Hvorfor: Emnet har
> kun "Umættet fedt?", som er af den gamle type, og polymerisation findes
> ikke i nogen animation. Ulempe: Den skal holdes fri af Byg et fedtstof
> (hærdning) og forsøget Substitution i benzin.

1. **Pointen:** En dobbeltbinding kan åbne sig, så hvert af de to
   carbonatomer får en ledig plads. Sætter to atomer sig på, er det en
   addition med ét produkt; sætter nabomolekyler sig på, bliver det til
   plastik.
2. **Afløser intet.** Udgangspunktet er Kemibogens afsnit 4.4 og dens tre
   figurer (addition af brom til ethen som strukturformler, testen med
   bromvand i reagensglas, og polyethen med ét felt for hvert
   ethenmolekyle) og opgaverne 6.4.5 til 6.4.7 og 6.4.mad.2.
3. **Naboerne:** `c4.7` "Umættet fedt?" (nr. 6 i menuen) ejer bromvand på
   fedtstoffer og at tælle dråber. `fedtstoffer` ejer fedtsyrer, knæk
   og hærdning; derfor er der ingen fedtstoffer her, og addition af
   hydrogen vises kun på ethen og propen. `v2/superlab/substitution`
   ejer bromvand og hexan i lys og mørke, HBr og substitutionens gang;
   derfor er der hverken lampe, folie eller pH-papir her, og substitution
   nævnes kun med én sætning i teorien. `sc4.2` ejer navne og zigzagformler,
   og tegnebrættet tegner molekyler.
4. **Loftet:** tre faner, 16 opgaver (6 + 5 + 5). Fane 1: tre molekyler
   (ethen, ethan, propen) og tre små molekyler (brom, hydrogen, vand). Fane
   2: fem glas og én lup med seks molekyler og fire brommolekyler. Fane 3:
   højst 8 ethenmolekyler i kæden og seks løse.
5. **Layoutet:** scene plus panel. Øverst i scenen kortet med al tekst,
   under det tingene.

Stop-listen er overholdt: der hældes ikke, glassene står klar med bromvand
og carbonhydrid i fra start i hver sin klods, og der er hverken affald,
uheld eller et forløb trin for trin. Et glas rystes med et klik eller ved at
tage fat i det.

### Mønsteret fulgte med undervejs

Mens animationen blev bygget, og samme aften, gav brugeren seks
tilbagemeldinger på `staerke_og_svage_syrer`, og de gælder også her:

* Opgaven, spørgsmålene og svarene står på ét kort øverst i scenen, ikke i
  panelet.
* Forklaringen til det rigtige svar og knappen Næste opgave står på det
  grønne kort.
* Intet er indforstået: hver tekst nævner selv det molekyle, det glas eller
  den kæde, den handler om, og det får en rolig gul ring i scenen (`om` i
  `js/data.js`).
* Al tekst er samlet over animationen: der er ingen statuslinje nederst.
  Hint, forklaringen til et forkert svar og hintknappen er kortets nederste
  række.
* Forsøget er låst, til opgaven står der ("nogle gange er det muligt at
  starte animationen inden man har fået spørgsmålet"): eleven kan kun sætte
  noget i gang, mens kortet viser et forsøg, og kun det, opgaven beder om.
  Under et gæt, under et spørgsmål, og når kortet er grønt, blinker kortet i
  stedet (`this.spaer()` i `js/fane.js`, kaldt først i fanernes `nedScene`).
  Knapperne Zoom ud og Nyt molekyle er kun fremme, når de skal bruges.
* Lidt tekst på kortet ("stadig en smule for meget tekst"): et forsøg er
  højst 95 tegn, et spørgsmål 105, et svar 34, et hint 100, forklaringen til
  et forkert svar 110 og til det rigtige 160. Under et gæt er der ingen
  hintknap.

`js/fane.js` og grundlaget i `css/stil.css` er taget fra sc7.5. Ændres
mønsteret dér, hentes de to filer derfra igen. Det, der er rettet i
`fane.js` her, er nøglen til browserens hukommelse (`nk-sc4.4-`) og
tegningen på gætkortet (`figur`).

### Valg, brugeren ikke har taget stilling til

* **De fem væsker på fane 2** har alle seks carbonatomer: hex-1-en, hexan,
  cyclohexen, cyclohexan og benzen. Forslaget sagde kun "et ukendt
  carbonhydrid". Cyclohexan er med, fordi formlen C₆H₁₂ ligner en alkens,
  og benzen, fordi bogen siger, at benzen ikke affarver bromvand.
* **Ethan og propen på fane 1.** Forslaget nævnte kun ethen. Ethan viser,
  at intet kan sætte sig på uden en dobbeltbinding, og propen træner
  opgave 6.4.5 (læg atomerne sammen).
* **Zoom ud og fryseposen på fane 3**, og at brom ikke kan sætte sig på
  kæden (opgave 6.4.mad.2).
* **Kun fane 1 har en knap til at begynde forfra** (Nyt molekyle), og den
  kommer først frem, når eleven har brugt et andet molekyle end det,
  opgaven beder om. Ellers er det tasten R (kun i et forsøg) og et klik på
  opgaven i listen.
* **Et forkert molekyle i et forsøg giver sit produkt** (brom i opgaven om
  hydrogen giver 1,2-dibromethan) i stedet for at blive afvist. Det er en
  fejl inden for opgaven, og kortet siger, hvad der skete.

## Fane 1: Addition (`#addition`)

Midt i scenen ligger et molekyle som strukturformel med grundstoffernes
bogstaver, som i bogens figur. På hylden nederst ligger de små molekyler.
Eleven trækker et af dem hen til dobbeltbindingen (et klik på det virker
også): det svæver hen over de to carbonatomer, dobbeltbindingen åbner sig,
to gule, stiplede cirkler viser de ledige pladser, og molekylets to dele
sætter sig på. Under produktet kommer navnet og reaktionsskemaet, og
panelet husker skemaerne. Seks opgaver:

1. **Brom på ethen.** Et gæt først (ét stof, to stoffer eller ingenting).
   Så trækkes brom hen til dobbeltbindingen.
2. **Fire bindinger.** To spørgsmål om 1,2-dibromethan: dobbeltbindingen er
   blevet til en enkeltbinding, og hvert carbonatom har stadig fire
   bindinger.
3. **Hydrogen.** Hydrogen kommer på hylden. Produktet er ethan: et umættet
   stof er blevet mættet.
4. **Vand.** Vand kommer på hylden. Det sætter sig på som H og OH og giver
   ethanol.
5. **Ethan.** Et gæt først. Brom svæver hen over ethan, ryster ("ingen
   ledig plads") og kommer tilbage til hylden.
6. **Propen.** Brom på propen, og formlen for produktet (C₃H₆Br₂).

Bruger eleven et andet molekyle end det, opgaven beder om, sker additionen
alligevel, kortet siger, hvad produktet blev, og knappen Nyt molekyle kommer
frem og banker. Uden for et forsøg kan intet trækkes: kortet blinker.

## Fane 2: Bromvand (`#bromvand`)

Fem reagensglas med prop, A til E (`D.GLAS`). Nederst orange bromvand,
øverst et farveløst carbonhydrid. Et klik ryster glasset i halvandet
sekund; man kan også tage fat i det og ryste det med musen. Lagene blandes
og skiller igen. Med en alken er farven væk, ellers er den flyttet op i det
øverste lag. Kun det glas, opgaven handler om, kan rystes, og kun i
forsøget; et klik på et andet glas får kortet til at blinke og sige, hvilket
glas opgaven handler om (et færdigt glas vises i luppen igen). Så kan glas D
og E ikke rystes, før deres gæt er stillet.

* **Glas A, B og C** (hex-1-en, hexan, cyclohexen): eleven ryster, ser,
  svarer på, hvor brommet er blevet af, og afgør, om stoffet er mættet
  eller umættet. Så får glasset sit navn, og luppen over glassene viser det
  øverste lag: seks molekyler som zigzagformler eller ringe og fire
  brommolekyler, der sætter sig på dobbeltbindingerne eller bliver ved med
  at drive rundt.
* **Glas D og E** (cyclohexan og benzen) har fået deres etiket, og eleven
  gætter først med en tegning af ringen på kortet. Cyclohexan har samme
  formel som hex-1-en, men ingen dobbeltbinding. Benzen tegnes med tre
  dobbeltbindinger, men affarver ikke bromvand.

Det, eleven så, står alene på et grønt kort, før spørgsmålet kommer.
Panelet samler, hvad der skete i hvert glas.

## Fane 3: Plastik (`#plastik`)

1. **To ethenmolekyler.** Seks ethenmolekyler ligger i scenen. Eleven
   trækker et hen oven på et andet: dobbeltbindingerne åbner sig, og de to
   bliver til en kæde med en ledig plads i hver ende.
2. **Byg en kæde.** Flere sættes på i begge ender, til kæden er lavet af
   6. Hvert farvet felt kommer fra ét ethenmolekyle, som i bogens figur.
   Spørgsmålet: 12 C og 24 H.
3. **Zoom ud.** Kæden er nu et udsnit med prikker i enderne. Knappen Zoom
   ud viser en hel kæde som en lang, snoet streg med elevens stykke som en
   lille gul del, og en frysepose. Ordene polymer, polymerisation og
   polyethen.
4. **Fryseposen.** Et gæt først. Brom trækkes hen til kæden, ryster og
   kommer tilbage: der er kun enkeltbindinger.
5. **Udsnittet.** −CH₂−CH₂−, med de to typiske fejl som forkerte svar.

## Hjælpen

Kortet øverst har al tekst. Kortets nederste række viser hint (tre trin og
til sidst svaret), forklaringen til et forkert svar og svaret på et klik i
scenen, og dér sidder den gule hintknap (ikke under et gæt: gættet er
gratis). Det, der skal trækkes i eller
klikkes på, har en gul ring, der pulserer, og et lille gult skilt. Det, et
spørgsmål handler om, har en rolig gul ring. Et gæt står stort og gult, og
et klik på forsøget uden for et forsøg får kortet til at blinke (er kortet
grønt, er det knappen Næste, der blinker). Teorien ligger bag
knappen Teori, rundvisningen bag `?`.

Påskeæg: tredje gang noget trækkes hen til ethan i opgave 5, og fjerde
klik på et glas, opgaven ikke handler om.

## Modellen og forenklingerne

* **Additionen er tegnet som ét trin.** I virkeligheden går den over flere
  trin, hydrogen kræver en katalysator (fx nikkel), og vand kræver syre,
  varme og tryk. Intet af det er med; bogen har det heller ikke.
* **Atomerne går op.** `K.rig` bygger hver addition af alkenens og det
  lille molekyles atomer, og selvtesten tjekker, at produktet har præcis
  dem, og at hvert carbonatom har fire bindinger før og efter.
* **Vand på propen** giver propan-2-ol (OH på det midterste carbonatom),
  som er hovedproduktet. Reglen bag er ikke med, og ingen opgave spørger
  om det.
* **Bromvandet:** alt brom er brugt, når glasset med en alken er rystet
  færdigt (der er langt mere alken end brom), og produktet er
  dibromforbindelsen som i bogens skema. I virkeligheden dannes der også
  lidt bromhydrin i vandfasen.
* **Fordelingen** af brom mellem vand og carbonhydrid er valgt: 90 %
  flytter op (`K.FORDELING`). Brom opløses langt bedst i det upolære lag;
  tallet er ikke slået op.
* **Densiteterne** (hexan 0,66, hex-1-en 0,67, cyclohexan 0,78, cyclohexen
  0,81 og benzen 0,88 g/mL) er skrevet efter hukommelsen. De bruges kun
  til at vise, at alle fem væsker ligger øverst.
* **Lys er ikke med.** Et glas med en alkan blegner ikke, hvor længe det
  end står. Substitutionen i lys er `substitution`.
* **Benzen** bruges ikke i skolens laboratorium. Glasset er kun en model,
  og det siger et klik på det.
* **Kæden** har en ledig plads i hver ende, mens den bygges, og der er
  ingen starter eller katalysator. Kæden er lige; rigtig polyethen har
  også sidegrene.
* **5000 ethenmolekyler** i den lange kæde er valgt (`K.LANG_KAEDE`).
  Bogen siger mange tusinde. Elevens stykke fylder den rigtige brøkdel af
  stregen, dog mindst to punkter.

## Filer

```
index.html          toplinje, de tre faner, teori og rundvisning
css/stil.css        grundlaget fra sc7.5 (scenekortet, listen, den gule
                    hjælpeknap) og nederst det, der er særligt her.
                    NB: decimaltal med PUNKTUM i CSS
js/kerne.js         NK-navnerum, tekst og lærred (som sc7.5)
js/kemi.js          modellen: K.STOF, K.REAGENS, K.PRODUKT, K.rig (en
                    addition som start og slut), K.VAESKE, K.brom og
                    K.kaede
js/data.js          opgaverne på de tre faner, de fem glas og teksterne
js/sprites.js       indlæser sprites/ uden fetch
js/tegning.js       strukturformler (T.molekyle), ledige pladser,
                    zigzagformler og ringe (T.skelet, T.skeletSVG), den
                    rolige ring, det gule skilt
js/glas.js          et reagensglas med to lag, rystning og farver
js/lup.js           luppen på fane 2: molekylerne og brommolekylerne
js/fane.js          det fælles fra sc7.5: scenekortet, listen, opgavernes
                    dele, hintknappen, musen
js/sim_addition.js  fane 1
js/sim_bromvand.js  fane 2
js/sim_plastik.js   fane 3
js/rundvisning.js   rundvisningen bag ?
js/app.js           faneskift, tastatur og tegneløkken
sprites/            reagensglas.svg og frysepose.svg
_sprites.html       viser de to sprites alene
_selvtest.html      udviklerværktøj, se nedenfor
```

Et nyt molekyle på fane 1 er én post i `K.STOF` (atomernes pladser før og
efter, og de to ledige pladser) og produkterne i `K.PRODUKT`. En ny væske på
fane 2 er én linje i `K.VAESKE`, et bogstav i `D.GLAS` og en tegning i
`T.skeletGeo`. En opgave er én post i `D.A_MAAL`, `D.B_MAAL` eller
`D.P_MAAL`.

## Genveje

<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> fane · <kbd>R</kbd> forfra ·
<kbd>H</kbd> rundvisning · <kbd>T</kbd> teori · <kbd>Esc</kbd> luk. Direkte
links: `#addition`, `#bromvand` og `#plastik`.

## Selvtest

`_selvtest.html` skal åbnes gennem en lokal server. Den tjekker, at
atomerne går op i alle seks additioner, at hvert carbonatom har fire
bindinger før og efter, at kun alkenerne affarver bromvand, at brommet
aldrig forsvinder i regnskabet, at luppen viser det, modellen siger, alle
16 opgaver (selv med mus og klik, med forkerte svar og med Vis svaret), at
startbilledet på hver fane kun viser det, første trin har brug for, at der
ikke står tekst nederst i scenen, låsen (et gennemløb af alle dele af alle
opgaver, der klikker på hver ting i scenen: uden for et forsøg må intet
ændre sig, og kortet skal blinke), at intet er indforstået, at teksterne
holder længderne, sproget og layoutet fra 1100 × 620 til 1600 × 950
(kortets højde i alle dele af alle opgaver, også med hvert hint og hvert
forkert svar). Sidst kørt 9. oktober 2026: ALT OK (161 påstande).

## Menuen

I menuen fra 9. oktober 2026 (brugerens valg: som nr. 4 efter Tegnebræt, som
i Kemibogen):

* `kemi-c-filer/samling_c4.html`: knap nr. 4 med titlen "Addition og
  plastik". Link-koden er `data-emne="c4.addition"`. De fire knapper efter
  den (Byg et fedtstof, Umættet fedt?, Substitution i benzin og Fedt i
  chips) rykkede til nr. 5 til 8, men beholdt deres koder c4.4 til c4.7, så
  links, der er delt før, stadig åbner den samme animation.
* `FEEDBACK_EMNER` i `samling_alt.html` under C4 har de otte navne med de
  nye numre.
* Rækken i `../README.md` og punktet om link-koderne under Fælles opbygning.
* Kemibogen: boksen Prøv selv i `kapitler/6-4-alkener.qmd` linker til
  animationen.

## Papirkortet (3. nov. 2026)

Det lyse papirkort (se Fælles krav i `../README.md`) er slået til: `../faelles/papirkort.css`
og `../faelles/papirkort.js` er indlæst, og `<body class="papirkort">`. Et svar på
et spørgsmål vælger kun; det bedømmes med knappen Indsend svar (`indsendKlik` og
`visIndsend` i `js/fane.js`, knappen `x-indsend` i hver fanes nederste række på
kortet). Gættet er stadig gratis og virker med det samme. Et rigtigt svar lægger
ikke kortet om: spørgsmålet bliver stående med svaret grønt, forklaringen står
under svarene, og Næste står, hvor Indsend svar stod (`blivHTML`, som i sc7.5).
På lave skærme er Indsend svar ikke bredere end teksten (sidst i `css/stil.css`),
så kortet bliver i sin plads. Selvtesten svarer med `svar(X, j)`, der vælger og
trykker Indsend svar, måler kortet også med et valgt svar og tillader filerne i
`../faelles/`.

Start forfra står aldrig, hvor Næste står (brugeren 3. nov. 2026): når alle fem
opgaver på fanen Plastik er løst, har kortet ingen knap videre (før stod der
Start forfra ↺ på den grønne knap). Opgaverne kan åbnes igen i panelet
(`videreTekst` i `js/fane.js`). Kørt 3. nov. 2026: ALT OK (167 påstande).

## Molekylenavne (6. nov. 2026)

Br₂ hedder dibrom og H₂ dihydrogen, når stoffet menes: hylden ("dibrom, Br₂"), opgaverne
(Dibrom på ethen, Dihydrogen), dibrommolekylet, dibrommet i glassene, luppen og teorien.
Brom og hydrogen bliver, hvor atomerne menes (en binding til brom, bromatomer). Bromvand
bliver stående som reagensets navn. `D.REAGENS_FRA` og opgavernes id'er ("brom",
"hydrogen") er kode og er ikke ændret.

## Opgavelisten låser titlerne op (21. nov. 2026)

Listen viser kun titlen på de løste opgaver og den, eleven er ved; de kommende står som et nummer med en grå streg og kan ikke klikkes, til de er nået (`aabenOpgave` i `js/fane.js`).

## Figurrunde 4. dec. 2026

Reagensglassene i fane 2 er nu ChatGPT-figuren `bil/reagensglas.webp`, det samme glas som i sc3.5 (`reagensglas3`), gjort kortere, så det passer til `sprites/reagensglas.svg`. Prompterne, originalerne og `vaerktoej/proces.py`, der har skåret og målt figurerne, ligger i den fælles mappe `~/NK_Undervisning/animationsforslag/reagensglas-figurer/` (sammen med glassene til sc4.4, sc4.6, sc4.7, sb4.4 og sb7.8); originalerne selv er sc3.5's i `~/NK_Undervisning/animationsforslag/sc3.5-figurer/billeder/`.

* `js/sprites.js` tegner billedet i stedet for SVG'en, når det er hentet (ellers SVG'en som før). `BIL_MAAL.reagensglas` = x 4,89, y 14, b 47,58, h 208 i SVG'ens enheder (60 x 230): indersiden x 12-48 og bunden inderst y 218 som i SVG'en, så bromvandet og carbonhydridet fra `js/glas.js` passer. Kanten står i y 14, bunden yderst i y 222.
* Rystningen, lagene, dråberne og sedlen med bogstavet er uændrede.

Kl. 13 samme dag (ChatGPT virkede igen): proppen og klodsen er nu også ChatGPT-figurer, `bil/prop.webp` (original `prop2`) og `bil/traeklods.webp` med `bil/traeklods_forkant.webp` (original `traeklods`).

* Proppen tegnes af `tegnProp` i `js/sprites.js` lige bag glasset: `BIL_MAAL.prop` = x 9, y 2, b 42, h 36,04 (samme plads som SVG'ens prop). Er den ikke hentet, tegnes den gamle prop af koden.
* Klodsen (`tegnHolder` i `js/glas.js`) er 1,56 glasbredder bred (`KLODS_B`), så hullet (`hulB` 0,4808 af bredden) er lidt bredere end glasset; højden er bredden gange `forhold` 0,1629. `js/sim_bromvand.js` tegner hele klodsen bag et løftet glas, ellers klodsen bag glasset og `traeklods_forkant` (fra hullets midterlinje, `hulY` 0,1333, og ned, med hullets forreste halvdel skåret ud) foran, så glasset står i hullet. Er billederne ikke hentet, tegnes den gamle brune klods som før.

## ChatGPT-fryseposen (8. dec. 2026, godkendt af Niels samme aften: "Ja tak det er fint")

* Fryseposen på fane 3 (`sprites/frysepose.svg`, ses, når der er zoomet ud) er
  afløst af en ChatGPT-pose med frosne ærter: `bil/frysepose.webp` (`pose_a` i
  `NK_Undervisning/animationsforslag/addition_og_plastik-figurer/`).
  `BIL_MAAL.frysepose` i `js/sprites.js`: samme bredde som SVG'ens pose
  (x 16-134 af 150), bunden i y 170. SVG'en er reserven.
* `?v=fig8dec` på scripterne og billederne i `bil/`.
