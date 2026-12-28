# Organisk syntese (gen 3)

En superanimation i sin egen mappe. Åbn **`index.html`**. Bygget som gen 3-udkast 19. dec. 2026 i
`~/NK_Undervisning/gen3/` (køen, nr. 22) efter `../REGELSAET.md`. Fane 1 og 2 kører på den fælles opgavemotor
`../faelles/opgavemotor.js` med fotorummet `../faelles/fotorum.js` og henter molekylemotoren fra
`../../molekylemotor/`. Fane 3 Fabrikken er et planlægningsspil i uger (`fabrik.html`) i en iframe. Der er ingen Kemichael.
Rettet 27. dec. 2026 efter Niels' første gennemsyn, se afsnittet nedenfor.

Afsnittene i Kemibogen B er **B4.5 Estere** (esterens navn, svovlsyre og varme) og **B4.7 Overblik** ("En syntese
kræver ofte flere trin", syntesekortet og eksemplet fra ethen til ethyl(ethanoat)). Naboen `estersyntese` ejer
kondensationen trin for trin, tegningen af esteren, laboratoriet og udbyttet; her bruges navnet baglæns.

**Pointen i én sætning:** En ester laves af den carboxylsyre og den alkohol, navnet siger, med svovlsyre og varme,
og mangler syren, laves den ved at oxidere en primær alkohol, så syntesen planlægges baglæns på syntesekortet.

## Niels' rettelser 27. dec. 2026

- **Færre tvungne trin på fane 1.** "Det er måske lidt meget at man laver samme animation 3 gange med svovlsyre og
  det hele. Så hellere dvæl ved at den sidste har 5 C-atomer.. og spørg i stedet ind til opløseligheden." Esteren laves
  kun i kolben i den første ordre. Romkugler er ét spørgsmål, og Pærebolsjer handler om de fem carbonatomer og vand.
- **Syntesekortet viser kun det nødvendige.** Esteren står alene fra start med mærket "mål", og resten kommer frem i
  sit trin. Alken er kun med i Fra ethen. "Ordre fra juicebaren" over kolben er væk; skiltet dér siger, hvilket forsøg
  eleven er i gang med.
- **Butansyren renses.** Oxidationen er forsøg 1, derefter skilles butansyren fra vandet, og esteren laves som forsøg 2
  i en ren kolbe. Et spørgsmål handler om, hvorfor vandet skulle væk.
- **Antallet af trin** bliver der ikke spurgt om mere: "det kommer an på hvad man tæller med".
- **Fabrikken** er et taktisk spil uden ur: "lad det være et taktisk spil, hvor det ikke handler om at være hurtig, men
  om at optimere". Serie, børs, tilbud, lån og kassen, der voksede, er væk.

## Sjælen fra gen 2, som er flyttet med

- Kunderne, der kun siger navnet ("Neglesalonen vil have ethyl(ethanoat) til neglelakfjerner"), prisen og stemplet
  Leveret.
- Reaktoren med svaler, svovlsyre og varme, og tavlen (`js/morf.js`), hvor syrens OH og alkoholens H flytter sig og
  bliver til vand. På fane 1 står tavlen på lyst papir i bogens farver (`js/tavle_lys.js`).
- Butansyre er udsolgt ("den lugter af opkast"), så den laves ved oxidation af butan-1-ol. Permanganaten er violet og
  bliver næsten farveløs. Propan-2-ol giver propanon (acetone).
- Fabrikken med butikken, esterkortet, udstyret, titlerne og påskeæggene (diethylether og "en dyr måde at lave
  sodavand på") er fane 3 og kan spilles frit.

## Fanerne

| Fane | Slags | Nye fagord | Opgaver |
|:--|:--|:--|:--|
| 1 Ordren | Forsøg og begreb | udgangsstof, katalysator | Neglelakfjerner (ethyl(ethanoat): alkoholen, syren, lav esteren i kolben, svovlsyrens rolle), Romkugler (ethyl(methanoat), ét spørgsmål), Pærebolsjer (propyl(ethanoat): antallet af carbonatomer, esteren i vand, den upolære del, den mest opløselige ester) |
| 2 Syntesekortet | Forsøg og begreb | syntese i flere trin, oxidation, primær og sekundær alkohol, aldehyd, keton, addition | Ananasjuice (ethyl(butanoat): syren, alkoholen, forsøg 1 oxidation, rensning, forsøg 2 kondensation, hvorfor vandet skulle væk), Acetone (propanon af propan-2-ol, ingen reaktion videre), Fra ethen (bogens eksempel). Udfordring: propyl(propanoat) af propan-1-ol alene |
| 3 Fabrikken | Træning og spil (legeanimation) | | planlæg en uge ad gangen med størst muligt overskud; tæller ikke med i slutfejringen |

Fane 1 har 9 trin, heraf 7 spørgsmål. Fane 2 har 13 obligatoriske trin og 5 i udfordringen. Begge er fuldt stilladseret
med valg mellem tre og handlinger.

**Ingen highscore (R26):** Fabrikken er spillet, hvor færdigheden (fra navn til udgangsstoffer og ruten) øves frit.
En highscore på tid ville være det modsatte af det, Niels bad om.

**Bogen:** Fane 1 er B4.5, og syntesekortet er B4.7. B4.6 er Aminer. Forslag: flyt animationen til B4.7 i menuen.

## Filerne

```
index.html          gen 3: toplinjen, fane 1 og 2 på motoren, fane 3 (iframe), teorien og rundvisningen
fabrik.html         ugespillet. Indlejret skjules titlen og Teori (body.indlejret)
css/stil3.css       gen 3 (kopieret fra estersyntese)       css/stil.css   gen 2 og Fabrikken
js/kerne.js         fælles hjælpere (begge sider)
js/data.js, kemi.js stofferne, reglerne og ruterne fra gen 2 (begge sider)
js/morf.js          tavlen fra gen 2. Farverne følger bogen (syre grøn, alkohol orange); flagene udenIkoner,
                    udenTrivialnavne og udenPuls sættes af js/tavle_lys.js
js/tavle_lys.js     tavlen på lyst papir på fane 1 (kun index.html)
js/hj.js            skrift, papir, skilte, fotoene og esteren i bogens farver (fra estersyntese)
js/lab.js           laboratoriebordet: flaskerne, rundkolben, varmekappen og svaleren
js/sim_ordre.js     fane 1             js/data_ordre.js    opgaverne på fane 1
js/vand.js          esteren i vand på fane 1 (Pærebolsjer)
js/sim_kort.js      fane 2             js/data_kort.js     opgaverne på fane 2
js/app3.js, js/rundvisning3.js    gen 3 (app.js og rundvisning.js er Fabrikkens)
js/plan.js          Fabrikkens uger og det bedst mulige overskud (prøver alle valg af ordrer og udstyr)
js/reaktor.js, fabrik.js, butik.js, esterkort.js, fane.js, fx.js    Fabrikken
foto/               fotoene (R27)       bil/, sprites/   gen 2's figurer (kun butikkens facade bruges stadig)
_selvtest.html      selvtesten (kører også _selvtest_fabrik.html, selvtesten af Fabrikken)
```

## Fotoene (R27)

Rundkolben, svaleren og varmekappen er `estersyntese`'s fotos, og flasken, stativet og klemmen er fra kittet
(`loeft-19-dec/kit/`); rummet er laboratoriet fra `../faelles/fotorum.js`. Ingen nye ChatGPT-billeder: det, der
skulle bruges, fandtes. Fabrikkens apparat (`foto/apparat_foto.webp`, nu uden vandbad) og flaskerne med etiket i
stofklassens farve (`foto/flaske_*.webp`) er sat sammen af de samme fotos med
`~/NK_Undervisning/animationsforslag/organisk_syntese-figurer/lav_fabrik.py`, som også skriver målene til
`GEO_BIL` i `js/reaktor.js`. Gen 2's tegning er ikke brugt som forlæg. Væsker, damp, bobler, slanger, etiketter,
molekyler og tal tegnes af koden. Butikkens facade (`bil/butik.webp`) er stadig fra 4. dec.

## Forenklinger

- Reaktionerne løber helt til produktet (som i gen 2). Ligevægten står i `estersyntese` og B2.
- Syntesekortet har kun de seks stofklasser, Fabrikken bruger. Alkan, halogenalkan og polymer fra bogens kort er
  ikke med.
- Rensningen af butansyren er ét klik. Hvordan den foregår (fx destillation), er ikke med.

## Selvtesten

`node ~/NK_Undervisning/gen3/vaerktoej/selvtest.mjs organisk_syntese`. Sidst kørt 27. dec. 2026: ALT OK (113
påstande), heraf Fabrikkens 100 påstande som én.

---

# Fabrikken

## Spillet (nyt 27. dec. 2026)

En uge er en opgave: Fire til seks ordrer med faste priser er synlige fra start, kolben kan køre tre til fem gange, og
eleven skal vælge de ordrer, der giver det største overskud. Intet følger et ur.

- **Overskuddet** er det, kunderne betaler, minus råvarer og leje. Man må gerne være i minus undervejs, så ingen går i stå.
- **Kolben** kan køre et bestemt antal gange. Fra uge 2 er der plads til to portioner i samme kørsel. En forkert blanding
  koster råvarerne, men ingen kørsel.
- **Udstyret** lejes for en uge, højst ét stykke: kundekort (20 % rabat), ekstra kørsel og vandudskiller (25 % mere for estere).
- **Stjernerne:** det bedst mulige overskud giver tre, 90 % giver to og 60 % giver én. Titlerne følger stjernerne
  (0, 4, 9, 15). Et resultat bliver aldrig dårligere af at prøve igen.
- **Resultatet** viser elevens overskud og det bedst mulige. Først kan eleven få et råd, derefter se den bedste plan.
- **Uge 1 til 6** er lagt fast i `FABRIK.uger` i `js/data.js`, og hver uge har én ny idé. Fra uge 7 laves ugen ud fra sit
  nummer, så den er ens hver gang, og så det aldrig er nok at tage de dyreste ordrer først. `js/plan.js` regner det bedste ud.
- **Ordrekortet** viser prisen på råvarerne og antallet af kørsler for de stoffer, eleven har lavet før.
- **Esterkortet** er som før, men giver ingen penge.

Fabrikken huskes i browseren (`nk-orgsyn3-fabrik`). Esterkortet fra den gamle nøgle `nk-sb4.5-fabrik2` følger med.

# Historik: gen 2's README (sb4.5, oktober til december 2026)

Gen 3 har ændret farverne til bogens (syre grøn, alkohol orange), apparatet og flaskerne til fotostil, og fra 27. dec.
er spillet det ovenfor. Omtale af serie, børs, tilbud, lån og kasse nedenfor er historie.

Superanimation til Organisk B (`kemi-b-filer/samling_b4,5,6.html`, knap 5). Den afløser
`kemi-b-filer/Eb5_breakingbad.html` ("Sælg kemikalier", Syntese-Tycoon 2.1), som nu ligger
i `kemi-c-filer/arkiv/Eb5_breakingbad_oldversion.html`. Bygget 2. oktober 2026 på
brugerens bestilling: "lav sb4.5 om til en superanimation (og put den direkte på
hjemmesiden)".

Bygget om 9. oktober 2026 efter brugerens første test: "lav den lidt mere spændende i
designet. Butikken må gerne være lidt mere shop-agtig. Det hele skal foregå på en fane.
Det er fint med reaktionsskemaet, men det må gerne fylde lidt mindre (tavlen skal være
mindre), og lav plads til mere spændende spil-elementer". De to faner (Reaktoren uden
penge og Fabrikken) er nu ét spil. Claude valgte selv spil-elementerne (serien,
esterkortet, udstyret, dagens tilbud og titlerne efter det tjente).

## Bestillingen

1. **Pointen i én sætning.** En ester laves af en carboxylsyre og en alkohol, hvor syrens
   OH og alkoholens H bliver til vand, og mangler man syren, laver man den ved at oxidere
   en primær alkohol; esterens navn siger, hvilke to stoffer den er lavet af.
2. **Hvad den afløser, og hvad der er med.** Fra den gamle: lageret, butikken som et
   vindue oven på laboratoriet, penge, reaktoren med to pladser, svovlsyre (H⁺) som
   katalysator, varme, kaliumpermanganat til oxidation, missionerne, børsen med høj
   efterspørgsel hvert 30. sekund, duftene (pære, banan, ananas), aspirin og titlerne.
   Nyt: tavlen med strukturformler, ordrer, der kun giver navnet, kurven i butikken,
   serien, esterkortet og udstyret.
3. **Naboerne.** b5.2 (Estersyntese) ejer forsøget i laboratoriet, b5.3 (Oxidation af
   alkohol) ejer oxidationstallene, b5.1 ejer påvisningen af aldehyder, tegnebrættet ejer
   navngivningen af alt andet, og Organiske grupper ejer stofklasserne. Her er der ingen
   oxidationstal og ingen opstilling trin for trin.
4. **Loftet.** Én fane. Butikken fører 7 alkoholer, 3 syrer og kaliumpermanganat; fire
   syrer og propanon kan kun laves. Tre åbne ordrer (fire med reklameskiltet). Tre slags
   udstyr. Esterkortet har de 49 estere, reglerne giver, og tre særlige stoffer.
5. **Layoutet.** Toplinjen har kassen, titlen, serien og udstyret. Scenen: lageret med
   flasker og døren til butikken øverst, ordren på én linje, kolben med knapperne og
   tavlen (højst 600 × 390), statuslinjen nederst. Panelet: kunderne, børsen og det lille
   esterkort.

## Reglerne (`js/kemi.js`)

Kemien er regler, ikke en opskriftsliste. Molekylerne kommer fra molekylemotoren
(`../../molekylemotor/`), og produkterne bygges som grafer og navngives af den:

- **Ester:** et stof med COOH og et stof med OH (alkohol eller ringens OH på salicylsyre).
  Kræver svovlsyre og varme. Mangler en af dem, sker der intet, og blandingen bliver i
  kolben, til eleven har rettet det.
- **Oxidation:** alkohol + kaliumpermanganat med varme. Primær: aldehyd og så carboxylsyre.
  Sekundær: keton. Syrer, ketoner og estere oxideres ikke.
- **Ingen reaktion** (to syrer, to alkoholer, syre + permanganat): blandingen hældes ud,
  og pengene er tabt.
- **Påskeæg:** ethanol + ethanol med svovlsyre og varme giver diethylether ("en ether, ikke
  en ester"). Methansyre + permanganat bliver til CO₂ og vand ("en dyr måde at lave
  sodavand på").

## Hjælpen

Ingen Kemichael (som `afstemning` og `spil_kemikort`). Papirkortet øverst i scenen
siger ordren, næste skridt og hvad der gik galt, og har hintknappen: tre hint og så svaret. Hintene
bygges af den vej, reglerne finder (`NK.Kemi.rute`): navnets to dele, hvilke stoffer de
kommer fra, og om syren skal laves først. Hintene gælder den ordre, eleven har valgt i
panelet. Vis svaret skriver opskriften på kortet. Et klik på tavlen
springer animationen over.

## Filerne

```
index.html          siden: toplinjen, scenen, panelet, butikken, esterkortet og teorien
css/stil.css        grundlaget fra sc1.4 plus alt det, der er særligt for fabrikken
bil/                ChatGPT-figurerne (figurrunden 4. dec. 2026): apparatet, flaskerne og døren
sprites/reaktor.svg det gamle apparat, som bruges, til bil/apparat_e.webp er hentet
js/kerne.js         fælles hjælpere (som sc1.4)
js/data.js          stofferne, priserne, duftene, kunderne, ordrerne og spillets tal
js/kemi.js          reglerne, ruterne og navnets to dele
js/morf.js          tavlen: billederne af atomerne og bevægelsen mellem dem
js/reaktor.js       lagerets flasker, pladserne, kontakterne, kolben og Start
js/fane.js          statuslinjen og hinttrappen
js/fx.js            mønter, konfetti, tal, der stiger op, og skiltet ved en ny titel
js/esterkort.js     esterkortet, lille og stort
js/butik.js         butikken med reoler, kurv og ekspedient
js/fabrik.js        spillet: ugen, ordrerne, udstyret og resultatet
js/rundvisning.js   rundvisningen på ? (som sc1.4)
js/app.js           overlays, taster og tegneløkken
_selvtest.html      udviklerværktøj
```

Ret i `js/data.js` for stoffer, priser, dufte, ordrer og spillets tal. Et nyt stof i butikken skal have en
SMILES-streng, motoren kan navngive; selvtesten tjekker navnet.

## Forenklinger

- Esterdannelsen er en ligevægt (K ≈ 4), men i spillet bliver én portion syre og én portion
  alkohol til én portion ester. Ligevægten står i teorien og hører til B2.
- Vandudskilleren giver flere penge, ikke flere portioner: én portion syre og én portion
  alkohol bliver stadig til én portion ester.
- Temperaturen er varme til eller fra. Den gamle havde temperaturvinduer pr. reaktion
  (fx 55 til 95 °C), som var opfundne.
- Aspirin laves her af salicylsyre og ethansyre. I fabrikken bruger man ethansyreanhydrid,
  fordi ringens OH reagerer langsomt med en syre; det står i teorien.
- Oxidationen af en primær alkohol går altid helt til syren (tilbagesvaling). Methanol
  bliver til methansyre; at methansyre kan oxideres videre til CO₂, er påskeægget.
- Kun ethanol + ethanol giver en ether. Andre par af alkoholer giver ingen reaktion.
- Salicylsyre reagerer ikke med sig selv i spillet.
- Duftene er lærebøgernes: methylethanoat lim, ethylethanoat neglelakfjerner, propylethanoat
  pære, pentylethanoat banan, octylethanoat appelsin, ethylmethanoat rom, methylbutanoat
  æble, ethylbutanoat ananas, pentylbutanoat abrikos, pentylpentanoat grønt æble,
  methylsalicylat vintergrøn. Den gamle kaldte ethylethanoat for pære.

## Papirkortet (6. nov. 2026)

Al tekst står på ét lyst papirkort øverst i midten af scenen (`faelles/papirkort.css` og
`papirkort.js`): etiketten Ordre, kundens ordre, næste skridt, og nederst hint, fejl og ros
med hintknappen (gul kant). Ordrelinjen over kolben og statuslinjen nederst er væk. Efter en
levering bliver kortet på den leverede ordre: forklaringen står i en grøn boks, og Næste
ordre står, hvor hintknappen stod. Imens er reaktoren låst, og et klik på Start, kontakterne
eller lageret får kortet til at blinke. Forfra ligger nederst i panelet. Spillet har ingen
svarknapper: Start ▶ i reaktoren er det, der sender ind. Påbegyndt 4. nov. og gjort færdigt
6. nov. 2026. Molekylenavnene (dioxygen osv.) er tjekket: ingen steder at rette.

## Selvtesten

`_selvtest.html` gennem en lokal server med rod i `animationer/` (molekylemotoren ligger
uden for mappen). 77 påstande: navnene fra motoren, alle 49 par af syre og alkohol (esteren
er syre + alkohol − H₂O atom for atom), oxidationen, de forkerte par, påskeæggene, første
ordre som en elev (butikken, kurven, klik og træk), de ti første ordrer med hintenes
opskrift og pengene krone for krone, serien, titlerne, børsen, tilbuddet, udstyret, lånet,
esterkortet, tavlen, layoutet og butikken fra 1100 × 650 til 1600 × 950, sproget og
skriftstørrelsen, og papirkortet (i scenen, ikke i panelet, ingen statuslinje, Forfra i
panelet, bliv på den leverede ordre, låsen og kortZone). Sidst kørt: ALT OK (91 påstande),
4. dec. 2026 (tre nye påstande om ChatGPT-figurerne).

## Menulinjen

```html
<button class="tab-btn" data-emne="eb5" data-beskrivelse="…" onclick="visAnimation(this, '../superanimationer/organisk_syntese/index.html')" title="Organisk syntese"><span class="btn-num">5</span><span class="btn-text">Organisk syntese</span></button>
```

## Figurrunde 4. dec. 2026

Niels: "Her kan udstyret tilsvarende godt upgraderes". Tegningerne er skiftet ud med ChatGPT-figurer
(regel R27), lavet med `codex exec`. Prompter, originaler og `vaerktoej/proces.py` (skærer til, måler
og gemmer som WebP i `bil/`) ligger i `~/NK_Undervisning/animationsforslag/sb4.5-figurer/`.

- **Apparatet** (`bil/apparat_e.webp`, original `reaktor_e`): kuglekøler med slanger, stor rundkolbe,
  krystalliserskål som vandbad, varmeplade med knap og lampe, stativ med to klemmer. Koden tegner
  stadig væsken i kolben, boblerne, H⁺, vandet i skålen, dampen, dråberne (bag glasset), gløden
  på pladen og den røde lampe oven på. Målene står i `GEO_BIL` i `js/reaktor.js` (kasse 222,6 × 440;
  kolbens midte 117,5; 283,0 og indre radius 69,5; vandet ved y 315,9; pladen y 386,0 til 394,2;
  lampen 36,1; 415,0) og i `vaerktoej/maal.json`. Skålens vægge er målt i hånden (`SKAAL` i
  `proces.py`), fordi et lysglimt og slangen bag skålen snyder målingen. Indtil billedet er hentet,
  tegnes `sprites/reaktor.svg` som før (`GEO_SVG`).
- **Større apparat:** kolbens spalte er 212 px (før 168). Fra 1500 × 900 er den 290 px, og
  reaktoren er højst 580 px høj. Kolben er større end i den gamle tegning: ca. 131 px i diameter
  mod 103 px i 1536 × 690 og ca. 88 mod 73 px i 1229 × 552.
- **Flaskerne** på lageret og i butikken (`bil/flaske_blaa`, `_orange`, `_lilla`, `_groen`, `_graa`):
  brune glasflasker med tom etiket; låget har stofklassens farve. På lageret står navnet og
  formlen under flasken (R21). Hylden er 66 px høj, tom eller ej, og to rækker kan ses.
- **Butikkens dør** (`bil/butik.webp`): facade med markise og vindue; navnet og dagens tilbud står på
  det tomme bræt. Vinduets nederste hylde er skåret ud i `proces.py`, så brættet er højt nok.
- Klasserne `bil-flasker` og `bil-butik` på `<body>` slår CSS-billederne til, når de er hentet
  (`css/stil.css`, afsnittet FIGURRUNDE); uden dem vises de gamle CSS-flasker og den gamle dør.
- Afvist: `reaktor_a` og `reaktor_b` (for brede til spalten, mindre kolbe), `reaktor_c` (grå dis i
  kolben og skålen) og `reaktor_d` (var online kort tid 4. dec., men kolben var mindre end i den
  gamle tegning). `reaktor_e` er lavet ud fra `reaktor_d` med `-i`.

