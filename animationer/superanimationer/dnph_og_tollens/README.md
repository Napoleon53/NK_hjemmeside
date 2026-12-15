# sb4.11 DNPH og Tollens' test

En superanimation i sin egen mappe. Åbn **`index.html`**. Den henter
molekylemotoren fra `../../molekylemotor/` (molekylet, navngivningen,
navnelæseren, tegningen og tavlen) og virker også, når den åbnes direkte fra
harddisken. Der er ingen Kemichael: al tekst står på det lyse papirkort
øverst i scenen, hjælpen er den gule knap på kortet, og intet løses uden
**Indsend svar**, undtagen de sidste syv stoffer på fane 1, hvor ét klik er
svaret (se Rettelser 15. dec. 2026). Fra 15. dec. 2026 er der to faner;
Ukendte stoffer er taget ud.

Den afløser `animationer/kemi-b-filer/b5.1_eksperiment_dnph_tollens.html`
(B4 knap 3, koden `b5dnph`). Afsnittet i Kemibogen B er B4.3 Aldehyder og
ketoner, men `sb4.3` er optaget af Oxidation af alkoholer, og `sb4.4` til
`sb4.10` er også optaget. Derfor nummer 4.11.

**Pointen i én sætning:** DNPH reagerer med carbonylgruppen og giver bundfald
med både aldehyder og ketoner, og Tollens' test giver kun sølvspejl med
aldehyder, fordi kun aldehydets carbonatom i carbonylgruppen har et
hydrogenatom og kan oxideres videre.

## Bestillingen (7. november 2026)

Brugeren: "Kan du ikke lave DNPH og tollens animationen om til en
superanimation?" Den 3. november var DNPH/Tollens nævnt som en af de gamle
B4-animationer, der så slidte ud. Brugeren valgte tre faner (forslaget med
anbefalingen) frem for to: "Hvad viser testene?", "Reaktionerne" og
"Ukendte stoffer" efter journal 25.

1. **Pointen:** som ovenfor.
2. **Afløser b5.1.** Med fra den gamle: de seks stoffer (ethanal, propanon,
   benzaldehyd, ethansyre, vanillin og sprit), de to test, opvarmningen ved
   Tollens' test, reaktionsskemaerne med DNPH og Tollens' reagens og
   journalskemaet med DNPH, Tollens og stofklassen. Det gamle glas med
   orange bundfald og sølvspejl er tegnet om som bogens figur
   b4-dnph-tollens. Taget ud: "Rengør glas" og advarslen om det beskidte
   glas (det er laboratoriet, ikke begrebet), statuslinjen og beskederne
   nederst. Nyt: eleven forudsiger testene ud fra formlen, klikker selv på
   de atomer, der bliver til vand, afstemmer Tollens' reaktion i bogens trin
   og finder stofklassen i seks flasker ved at tænke over, hvad bundfaldet
   og sølvspejlet betyder (rutediagrammet fra bogen står i teorien).
3. **Naboerne:** `oxidation_af_alkoholer` ejer oxidationen af
   alkoholer og afstemningen med permanganat; her er det kun aldehydet, der
   oxideres af Ag⁺. `organiske_navne` ejer navnene; her giver motoren
   dem. `organisk_syntese` ejer syntesen og estere. Kondensationen er
   kendt fra estere (B4.5) og bliver kun navngivet her.
4. **Loftet:** tre faner. Fane 1: ti stoffer med to spørgsmål hver. Fane 2:
   tre opgaver (to med DNPH, én afstemning med Tollens' reagens). Fane 3: seks flasker,
   ét forsøg med én knap, seks spørgsmål om stofklassen og tre om stofferne.
5. **Layoutet:** scene plus panel som sb4.3. Scenen er papirkortet øverst og
   et whiteboard under det.

Stop-listen er overholdt: ingen flasker, man hælder med musen, intet
stativ, intet affaldsglas, ingen uheld og ingen oprydning. Dråberne kommer i
glassene af sig selv, når svaret er givet (fane 1) eller knappen Udfør
testene er trykket (fane 3).

## Fanerne

**1 Hvad viser testene?** (`js/sim_test.js`). Ti stoffer som zigzagformler
med aldehydets H tegnet, som i bogens figur b4-carbonyl. Hver opgave har to
spørgsmål: hvad sker der med DNPH, og hvad sker der i Tollens' test? De tre
svar er de samme ved begge test (Gult eller orange bundfald, Sølvspejl,
Ingen ændring), så eleven skal vide, hvilken test der giver hvad. Det glas,
kortet spørger om, har en gul ramme. Når svaret er rigtigt, kommer en
plastpipette med en dråbe af stoffet, og glasset viser resultatet: DNPH
bliver uklart, og bundfaldet samler sig i bunden; Tollens' glas står i et
vandbad, og sølvet sætter sig som et spejl. Carbonylgruppen bliver
grønblå, når DNPH er besvaret, og aldehydets H får en grønblå ring, når
Tollens' test er besvaret. Det første hint giver C=O en gul ring (også i
ethansyre og ethylethanoat, hvor C=O ikke er en carbonylgruppe i et aldehyd
eller en keton). Panelet har opgaverne (let, middel, svær) og tabellen Det
har du fundet med de fem stofklasser.

Stofferne: ethanal, propanon og ethanol (let); propanal, butanon, ethansyre
og benzaldehyd (middel); ethylethanoat, pentan-3-on og vanillin (svær).

**2 Reaktionerne** (`js/sim_reaktion.js`). Tre opgaver. Brugeren 7. nov.
2026: DNPH skal kun laves to gange, og der skal kun afstemmes én
redoxreaktion, for afstemningen er den samme for alle aldehyder. DNPH og
benzaldehyd og Tollens' reagens og benzaldehyd er derfor taget ud (og med
dem spørgsmålet om natriumhydroxid).

* *DNPH og ethanal og propanon:* stoffet står til venstre med
  C=O mod højre, og DNPH (2,4-dinitrophenylhydrazin) står til højre med
  NH₂-gruppen mod oxygen. Eleven klikker på de tre atomer, der bliver til
  vand (O fra C=O og de to H på NH₂), og trykker Indsend svar. Så trykker
  eleven på kortet, og reaktionen kører: vandet går af i en bue under DNPH,
  DNPH glider ind, og C=O bliver til C=N. Efter ethanal spørges der om
  navnet (kondensation), efter propanon om bindingen mellem C og N.
* *Tollens' reagens og ethanal:* skemaet står på tavlen med
  gule felter til koefficienterne. Eleven finder oxidationstallet for
  carbonylgruppens carbonatom før (+I) og efter (+III), antallet af Ag⁺
  (stigning 2, fald 1), OH⁻ (ladningen) og H₂O (hydrogen); oxygen er et
  tjek. Skemaet tegnes som afstemningsfigurerne i C-bogens afsnit 8.4
  (brugerens ønske 7. nov.): oxidationstal over atomerne, en orange pil fra
  carbonatom til carbonatom og en blå fra sølv til sølv, og "↑ 2" og
  "oxidation" (senere "1 ↑ 2 = 2") midt under reaktionspilen; grønblå
  koefficienter. Regnestykkerne står under hver sin side af skemaet:
  "Ladning venstre = 2 · (+1) = +2" under venstre side og "Ladning højre =
  −1" under højre. Når OH⁻ er fundet, bliver venstre side regnet om til
  "2 · (+1) + 3 · (−1) = −1". Det samme for H og til sidst O. Til sidst
  ammoniakkens opgave.

**3 Ukendte stoffer** (`js/sim_ukendt.js`). Brugerens journal 25
(Basiskemi B, Xperimentér 25, Dropbox/2025.2026/2y Ke): flaske A til F med
ethanal, propanon, benzaldehyd, ethansyre, vanillin og husholdningssprit
i tilfældig rækkefølge (vanillin afløser journalens mandelessens efter
brugerens ønske 7. nov. 2026). Udfør testene: én dråbe af hvert
stof i DNPH og i Tollens' reagens, Tollens' glas i et varmt vandbad.
Hver flaske står på sit eget kort i sit eget lille stativ. Så én flaske ad
gangen: hvad viser de to test om stoffet? Teksterne under glassene kommer
frem, når flasken er den aktuelle, og de kommende flasker er nedtonede. Eleven skal selv tænke over, hvad
bundfaldet og sølvspejlet betyder; hintene siger det og sætter en gul ramme
om det glas, de handler om. Rutediagrammet fra bogens figur b4-test-rute
står i teorien og ikke på tavlen (brugeren 7. nov. 2026: ellers bliver det
overvældende). Først i trin 3 rykker flaskerne op, og de seks stoffer med
strukturformler kommer frem i én række nederst. Så tre spørgsmål: hvilken
flaske er propanon (den eneste keton), hvilken af de to flasker uden aldehyd
og keton er husholdningssprit (den med meget lidt bundfald fra en smule
butanon), og kan testene vise, hvilken af de tre aldehyd-flasker der er
ethanal (nej, alle tre giver det samme; svarene er udsagn). Hint 2 om
husholdningssprit sætter gule rammer om DNPH-glassene, hint 1 om
aldehyderne om alle seks glas. Kortets knap "Se, hvad flaskerne indeholder"
afslutter runden: navnene glider ind på stofklassernes plads under
flaskerne én ad gangen, bogstaverne kommer frem på stofkortene, og det
regner med konfetti. Slutkortet har ingen knap (brugeren 7. nov. 2026: at
kortets knap startede en ny runde, var et antiklimaks). En ny runde begynder
med Begynd forfra i panelet eller R, og antallet af løste runder bliver
stående.

## Filerne

```
index.html          siden, teorien og rundvisningen
css/stil.css        kopieret fra sb4.3; det nye står nederst under SB4.11
js/kerne.js         fælles hjælpere (som sb4.3)
js/data.js          stofferne, svarene, opgaverne på fane 2, flaskerne og
                    teksterne
js/kemi.js          modellen: carbonylgruppen, de to test, bundfaldets farve,
                    kondensationen med DNPH, afstemningen af Tollens'
                    reaktion, flaskernes resultater og forklaringerne
js/glas.js          reagensglassene: væsken, skyen, kornene, bundfaldet,
                    sølvspejlet, vandbadet og pipetten
js/fane.js          scenekortet, hjælpeknappen, Indsend svar, musen og
                    konfettien (fra sb4.3, med skjulHint og farvede bindinger)
js/sim_test.js      fane 1
js/sim_reaktion.js  fane 2
js/sim_ukendt.js    den gamle fane 3 (indlæses ikke længere)
js/rundvisning.js   rundvisningen (kun TURE er ny)
js/app.js           faneskift, tastatur og tegneløkken
sprites/            reagensglasset (tomt, DNPH, DNPH med bundfald, Tollens'
                    reagens, sølvspejl), plastpipetten og rutediagrammet
                    (kopi af bogens b4-test-rute.svg, til teorien)
_selvtest.html      selvtesten (kræver en lokal server, se nedenfor)
```

## Det, man kan rette i

* **Et nyt stof på fane 1:** en linje i `D.STOFFER` i `js/data.js` med
  IUPAC-navnet (og `vist`, hvis eleven skal se et andet navn). Modellen
  regner resultatet ud; selvtesten tjekker, at det passer med motorens
  stofklasse.
* **Fane 2:** `D.REAKTIONER` og de ekstra spørgsmål i `D.EKSTRA`. DNPH's
  atomer og bindinger står i `K.DNPH_ATOMER` og `K.DNPH_BINDINGER` i
  `js/kemi.js`.
* **Flaskerne på fane 3:** `D.FLASKER` med indholdet ("meget" eller "lidt").
* **Farverne i glassene:** `D.GLASFARVE`; forløbet i tid i
  `NK.Glas.tilstand` i `js/glas.js`.

## Forenklinger

* Tollens' test er positiv for alle aldehyder og ingen andre stoffer.
  Methansyre og methylmethanoat, som også giver sølvspejl, er ikke med.
* Bundfaldet er orange, når carbonylgruppen sidder på en benzenring, og ellers
  gult (Basiskemi B: "gule eller orange").
* Husholdningssprit er ethanol med under 1 % butanon og under 1 % propan-2-ol
  (sikkerhedsdatabladet for dansk husholdningssprit, fx Borup 93 %; Skats
  opskrift på fuldt denatureret sprit har 1 L butanon pr. hL ethanol).
  Modellen giver derfor lidt gult bundfald med DNPH og intet sølvspejl.
  Det er ikke afprøvet i brugerens forsøg.
* Vanillin står i flasken som rent stof (i skolen opløses det fx i ethanol,
  som ikke giver udslag i testene).
* Nitrogrupperne i DNPH tegnes som NO₂. I grafen er de et atom med én binding.
* Under kondensationen glider DNPH vandret ind, og C=N−N står i en vinkel på
  120 grader. Mekanismen (addition og elimination) er ikke vist.
* Sølvet sætter sig som et spejl; det gråsorte bundfald, som også kan komme,
  er nævnt i teorien, men ikke tegnet.

## Det, der var mine valg (ikke brugerens)

* De ti stoffer på fane 1, niveauerne og at de tre svar er ens ved begge
  test.
* At DNPH og Tollens' test spørges om for alle stoffer, også dem uden
  carbonylgruppe (journalen tester alle stoffer med begge).
* De ekstra spørgsmål på fane 2 (kondensation, C=N og ammoniak). Koefficienterne vælges på kortet, ikke i felter i skemaet.
* At husholdningssprit giver lidt bundfald (se Forenklinger). Brugeren
  10. dec. 2026: det er fint at vise, men det er en negativ test.
* "Flaske A" til "Flaske F" som i bogens opgave B4.3.11.

## Selvtest

`_selvtest.html` skal åbnes gennem en lokal server med mappen `animationer/`
som rod (motoren hentes fra `../../molekylemotor/`). Den tjekker modellen mod
bogen (de ti stoffer, 13 andre stoffer mod motorens stofklasse, bogens skema
for ethanal), at kondensationen har de samme atomer før og efter, at
Tollens' skema er afstemt, at flaskerne giver journalens resultater, at alle
tre faner kan gennemføres, at forkerte svar får den rigtige forklaring og
koster stjernen, at intet løses uden Indsend svar, at teksterne er korte og
uden tankestreger og ASCII-dansk, og at kortet aldrig dækker whiteboardet
fra 1100 × 620 til 1600 × 950.
7. nov. 2026: ALT OK (128).

## I menuen

I menuen fra 12. nov. 2026 (brugeren: "Du må gerne sætte de nye animationer ind
i panelet"): knap nr. 3 "DNPH og Tollens' test" i `kemi-b-filer/samling_b4,5,6.html`
(koden `b5dnph`) peger på denne mappe, `FEEDBACK_EMNER` har det nye navn, og
`index.html` har linjen til `til_panelet.js`. Kilden til Kemibogen B (B4.3,
Prøv selv, og B4-slides) linker hertil fra samme dag, men den byggede bog på
kemibogen.dk linker stadig til den gamle `kemi-b-filer/b5.1_eksperiment_dnph_tollens.html`.
Den gamle bliver derfor liggende og flyttes først til arkivet, når bogen er
bygget og lagt ud.

## Papirkortet (7. nov. 2026)

Kortet er det lyse papirkort fra start (se Fælles krav i `../README.md`):
`../faelles/papirkort.css` og `../faelles/papirkort.js` er indlæst, og
`<body class="papirkort">`. Efter et rigtigt svar bliver kortet på
spørgsmålet: svaret er grønt, forklaringen står under svarene, og Næste står,
hvor Indsend svar stod. Mens reaktionen med DNPH kører, har kortet kun en
kort tekst og ingen knapper (`skjulIndsend` og `skjulHint`). Kortets grønne
knap går altid fremad; Begynd forfra står i panelet.

## Listerne låser titlerne op i takt (21. nov. 2026)

(15. dec. 2026: Reaktionerne er åbne fra start, se nedenfor.) Reaktionerne og trinene på Ukendte stoffer viste kun titlen på det løste og det, eleven er ved; det kommende står som et nummer med en grå streg og kan ikke klikkes (`aabenOpgave` i `js/sim_reaktion.js`, `aabenTrin` i `js/sim_ukendt.js`). Hvad viser testene? har kun numre og er uændret. Selvtesten: ALT OK (151 påstande).

## Figurrunde 4. dec. 2026

Brugeren: "Her kan reagensglas-stativet godt upgraderes lidt." Glassene, vandbadet, stativet og pipetten er nu ChatGPT-figurer (R27) i `bil/`. Prompterne, originalerne og `proces.py`, der skærer dem til, ligger i `~/NK_Undervisning/animationsforslag/sb4.11-figurer/`. Alle tegnes i `js/glas.js`; de gamle SVG-figurer i `sprites/` bliver tegnet, til billederne er hentet (og bruges stadig i teorien).

* **Reagensglasset** (`reagensglas.webp`): tykt glas med rund kant. Glassets ramme er stadig 60 × 200 enheder: kanten i 6, yderbunden i 189, væsken fra 92. Hulrummet, som væsken, bundfaldet og sølvspejlet fylder, står i tabellen `GLAS` (billedets pixel) og regnes om i `glasMaal()`.
* **Bægerglasset** (`baegerglas.webp`) er vandbadet ved Tollens' test: 92 enheder bredt, bunden i 193, vandet i 100 (`BAEGER`). Vandet tegnes af koden bag og foran glasset og kommer og går som før.
* **Træstativet** (`stativ.webp` og `stativ_for.webp`): ChatGPT tegnede et stativ med fire huller. Koden bygger et stativ med et hul under hvert glas af stykker af det (gavl, hul, strakt hyldestykke, hul ... gavl), hylden og bundbrættet med 0,45 enhed pr. pixel og det åbne stykke strakt i højden (`STATIV`). Hullernes midtlinje ligger i glassets enhed 50 og fordybningerne i bunden i 189. `stativ_for.webp` er hyldens forkant med hullerne skåret ud; den tegnes oven på glassene, så de står i hullerne. I `stativ.webp` er hullerne fyldt med træ, så det mørke hul ikke ses gennem glassenes tomme top. Stativet går 13,75 enheder ned under glassets ramme (`NK.Glas.STATIV_UNDER`), og teksterne under glassene er rykket lige så meget ned.
* **Plastpipetten** (`pipette.webp`); stoffet i stilken tegnes af koden.
* Fane 1 har nu et stativ med to huller, og Tollens' glas står i bægerglasset i stativet. På fane 3 står alle tolv glas i ét langt stativ, og glassene med Tollens' reagens får hver sit lille bægerglas, mens testen kører.
* Tegneordenen på fane 1 og 3: rammerne og navnene, stativet, glassene og pipetterne, hyldens forkant og til sidst teksterne.
* Størrelserne: på en stor skærm må glassene blive lidt større (fane 1 op til 290 i stedet for 240, fane 3 op til 200 i stedet for 170). På 1229 × 552 får glassene på fane 3 lidt mere af tavlen (op til 58 %), så resultaterne og stofklassen ikke længere går ind under stofkortene; glassene er 56 px høje, og stofkortene er lidt lavere.
* Selvtesten: ALT OK (153 påstande; to nye om stativet).

## Rettelser 10. dec. 2026

Brugeren: overlap i teksterne ved almindelig zoom, for mange oplysninger på én gang på fane 3, bedre adskillelse mellem de seks prøver, strukturformlerne måske bagefter, ingen forskellige slags bundfald ("I gymnasiet kan vi ikke adskille forskellige aldehyder ... Det er også en pointe ved metoden, at den ikke er entydig"), og husholdningssprits minibundfald "skal nok ses som en negativ test".

* **Ét slags bundfald:** `K.farve` er væk, `D.GLASFARVE.bundfald` og `sky` er én farve, og teksterne siger bare "bundfald" (fane 2 siger stadig "gult bundfald" om produktet).
* **Husholdningssprit:** `K.rute` regner "lidt" som negativ, så flasken er "hverken". Teksten under glasset er "meget lidt bundfald" i grå. Stofkortet viser ethanols strukturformel og "ethanol med lidt butanon" (`tegn` i `D.FLASKER`).
* **Fane 3:** seks kort med hvert sit stativ; teksterne kun fra flasken er den aktuelle, de kommende nedtonede (`visTekster`, `nedtonet`); stofferne kommer først i trin 3 (`stofA` glider fra 0 til 1 på 0,7 s); nye spørgsmål i trin 3 (propanon, husholdningssprit, aldehyderne med `D.ALDEHYD_SVAR`). På et lille kort udelades linjen om vanillin, hvis strukturformlen ellers ikke kan være der.
* **Fane 1:** tabellen "Det har du fundet" har en smallere første kolonne og mindre skrift i et smalt panel (container query), så "bundfald" og "sølvspejl" ikke går ind i hinanden ved 1280 px.
* Rundvisningen springer stofferne over, før de er fremme.
* Selvtesten: ALT OK (165 påstande). Set i 1536 × 790, 1536 × 690 og 1280 × 620.

**12. dec. 2026:** Niels så rettelserne på skærmbilleder: "Alt er godt og klar til godkendelse." Fane 3 er godkendt.

## Rettelser 15. dec. 2026

Brugeren: "fane 3 stadig er lidt underlig ... alt det man behøver at vide i
fane 1", "træt af at 10 gange skulle dobbeltsvare på kortet med samme
mønster", "det i fane 2 skal være muligt at spole hen til tollens", "mere
valgfrit om man helt selvstændigt vil tildele oxidationstal. Eller om man
vil have hjælp til gennemgang", "vende C-atomet korrekt ... og tegne
stregformler for ethanal og ethansyre". Midt i arbejdet: afstemningen "går
lidt hurtigt fremad", trin for trin skal også handle om oxidationstallene for
Ag⁺ og Ag, og en tringuide i siden skal vise, hvor i processen man er, som i
kapitel C8's animationer (redoxafstemning, De syv trin).

* **Fane 3 er taget ud.** Fanen, dens knap og `js/sim_ukendt.js` er fjernet
  fra `index.html`, `app.js` og rundvisningen; filen og `D.FLASKER` ligger
  stadig i mappen, så fanen kan komme tilbage. Tasterne er 1 og 2.
* **Fane 1, hurtig fra opgave 4** (`D.HURTIG_FRA = 3`): opgave 1-3 spørger om
  DNPH og Tollens hver for sig med Indsend svar. Fra opgave 4 er der ét
  spørgsmål med tre svar (`D.SVAR_BEGGE`: Bundfald og sølvspejl, Kun
  bundfald, Ingen ændring), og klikket er svaret; begge glas reagerer med
  det samme. Et bevidst brud på Indsend svar-reglen: eleven har lært
  mønsteret og skal hurtigt igennem resten.
* **Fane 2 er åben:** alle tre reaktioner kan vælges fra start (`aabenOpgave`
  giver altid sand), og `#tollens` i adressen åbner fanen. Et bevidst brud på
  reglen om titler, der låses op i takt.
* **Valget ved Tollens' reaktion** (`D.VEJ_SVAR`): "Jeg finder dem selv"
  (oxidationstallet før og efter) eller "Hjælp trin for trin"
  (`D.GENNEMGANG`: hvilket atom er mest elektronegativt, O og H, oxidationstallet
  før, ethanoat-ionens O, oxidationstallet efter). Begge veje bruger
  elektronegativitetsvejen fra C-bogens 8.3: elektronegativiteterne står i en
  boks, elektronparrene glider mod det mest elektronegative atom, og
  regnskabet ("2 e⁻ delvist afgivet til O +2" osv.) står under molekylerne.
  Hint og forklaringer siger det samme. Den guidede vej har 14 spørgsmål med
  ekstraspørgsmålet om ammoniak, lidt over loftet på 12, men den er valgt af
  eleven.
* **Resten af afstemningen er langsommere og ens for begge veje**
  (`D.AFSTEM`): oxidationstallene for Ag⁺ og Ag, hvilket atom der oxideres,
  stigning, fald, koefficienterne, ladningen på hver side, OH⁻ og H₂O.
  Klammerne under skemaet kommer først, når det oxiderede atom er fundet,
  med "?" indtil stigning og fald er fundet; ladningslinjerne har "?" indtil
  ladningen er fundet.
* **Stregformler:** ethanal og ethanoat-ionen tegnes med alle bindinger
  (`D.STREG`, `K.stregformel`), carbonylgruppens carbonatom på samme plads på
  begge sider og C=O opad. Produktet er ethanoat-ionen som i bogens skema
  B4.3, fordi opløsningen er basisk.
* **Tringuiden** (`#r-guide`, `D.AFSTEM_TRIN`): kortet "Afstemningen i trin"
  afløser Om opgaven i panelet ved Tollens' reaktion, med De syv trin fra
  redoxafstemning: Oxidationstal (med underpunkterne C i ethanal, C i
  ethanoat-ionen, Ag⁺ og Ag), Hvad oxideres?, Stigning og fald, Koefficienter,
  Ladningen, OH⁻ afstemmer ladningen, H₂O afstemmer H og til sidst
  Ammoniakken i reagenset. På en lav skærm ruller panelet selv til det
  aktive trin.
* `K.regnestykke` (bindinger talt) er afløst af `K.elektroner` og
  `K.oxForklaring`; `K.oxFejl` taler om elektronpar.
* Menuens beskrivelse er rettet (ingen ukendte flasker), og de korte links er
  lavet igen.
* Selvtesten: ALT OK (150 påstande). Testene af fane 3 er taget ud. Set i
  1536 × 790, 1536 × 690 og 1280 × 620.

**15. dec. 2026:** Brugeren: "DNPH og Tollens er helt færdig nu." Animationen er godkendt.
