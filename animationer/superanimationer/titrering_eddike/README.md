# Titrering af eddike (7.5)

Superanimation til Kemibogen C 7.5 Syre/base-titrering: natriumhydroxid fra en burette titrerer eddiken, phenolphthalein viser omslaget, og forbruget giver masseprocenten af eddikesyre. Åbn `index.html`. Mappen henter kun filer inde fra sig selv og fra `../faelles/`. Ingen `fetch` og ingen moduler, så den virker fra harddisken.

## Gen 3 (19. dec. 2026): hele animationen på opgavemotoren

Bygget i gen 3-køen (`~/NK_Undervisning/gen3/`) efter `../REGELSAET.md` R1-R33. Gen 2 (paneler, Kemichaels præsentation, formler skrevet i felter) ligger i `~/NK_Undervisning_tungt/gen2-arkiv/`, når udkastet er godkendt. Fotoudstyret fra samme formiddag (`foto/`) er genbrugt; pH-metret, elektroden og sprøjteflasken er kittets fotos fra `loeft-19-dec/kit` (de samme som i `ph_skalaen`). Der er ingen nye ChatGPT-figurer, fordi animationen fik fotos samme dag (`LAERT.md`).

| # | Fane | Slags | Opgaver | Nye fagord | Spørgsmål |
|---|------|-------|---------|------------|-----------|
| 1 | Titreringen | forsøg og begreb | Reaktionen, Omslaget, Forbruget, Titrerkurven | reaktionen og hydronen, forholdet 1 : 1, omslaget, forbruget, ækvivalenspunktet, titrerkurven | 8 |
| 2 | Beregningen | regning (R33) | Husholdningseddike, Din egen titrering, Æblecidereddike | ingen (stofmængde, molarmasse og masseprocent er fra C 5 og 6) | 2 små spørgsmål; resten skrives på tavlen |
| 3 | Sammenligning af forsøg | forsøg og begreb | Mere vand, Halvt så meget eddike, Spildt eddike, Overtitrering, udfordringen Den forkerte flaske | overtitrering, fejlkilde | 8 (+2) |
| 4 | Highscore | træning og spil | Titrer på tid | | |

**Fane 1** er bogens figur med de tre kolber gjort levende: Et klik på hanen lader natriumhydroxid løbe til den næste CH₃COOH i luppen, og OH⁻ tager hydronen. Der kommer lyserøde skyer, der bliver længere tæt på omslaget. Efter seks klik er der én CH₃COOH tilbage, og knappen 1 dråbe giver omslaget: Den sidste CH₃COOH reagerer, der er én OH⁻ i overskud, og kolben bliver svagt lyserød. Arket til højre samler reaktionen, forholdet, omslaget, forbruget og ækvivalenspunktet, linje for linje. Luppen på menisken kommer, når der skal aflæses (bunden af menisken, 0,1 mL mellem stregerne). Opgave 4 sætter pH-metrets elektrode i kolben, tilsætter 25 mL og tegner bogens titrerkurve med båndet "her skifter phenolphthalein farve". Alle svar er valg mellem tre (R12).

**Fri leg på fane 1** er gen 2's titrering: en ny eddike med "? %", skyderen ved hanen (lukket, dryp, løb), 1 dråbe, luppen, kurven og datatabellen til Excel. Lukker eleven hanen ved lyserød, kommer luppen på menisken, og målingen gemmes til fane 2. Går eleven for langt, siger kortet, at forbruget er for stort. Påskeægget fra gen 2 er med: "Du har tømt hele buretten ned i kolben. Eddikesyren var brugt op for længe siden."

**Fane 2** skriver tavlen op som bogens eksempel: kendte størrelser (uden farver, Niels 20. dec. 2026: "farvekodet informationer, som bare er forvirrende"), reaktionsskemaet, de fire linjer med navn og regnestykke og konklusionen. Kontakten **Trin for trin / Regn selv** (R33, den fælles motor) ligger øverst til højre på tavlen (`regnSelv.paaTavlen`, Niels 20. dec. 2026: på kortet stod den ikke "på en optimal måde"). Kortet viser formålet som en rolig linje, og sætningen under beder om det samme som det åbne felt på tavlen: formlen, tallene eller facit (`formaal` og `OPGAVE` i `js/data.js`, samme dag: "en mere naturlig tekst som binder det hele sammen"). Eleven skriver selv hver linje op i tre skridt, og kun det ene er åbent ad gangen: **formlen** med symboler (*c* · *V* eller *V* · *c*), **mellemregningen** med tal (volumenet skal regnes om til liter) og **facit** med knapperne Vis facit og Tjek facit (Niels 20. dec. 2026: "Det er netop mellemregningen der er svær at skrive op, så der skal eleven være mere på banen"). Ved masseprocenten (linje 4) står formlen færdig på tavlen som i bogen, og eleven sætter kun de to masser ind (Niels 21. dec. 2026: "Det er lidt en underlig formel at opskrive, fordi den findes i mange udgaver"). Molarmassen kommer først frem under Kendte størrelser, når *m* = *n* · *M* er skrevet. Opgave 1 (bogens 2,00 g, 0,100 M, 17,0 mL, 5,10 %) begynder i Trin for trin: titrer, find det kendte, linje 1, forholdet 1 : 1, linje 3 og linje 4. Opgave 2 regner på elevens egen måling fra fane 1 (ellers en klassekammerats) og sammenligner med eddikens rigtige masseprocent, også på hundrededelen som gen 2's påskeæg. Opgave 3 er bogens opgave 7.5.mad.1 (5,00 g æblecidereddike, 0,200 M, 20,8 mL, 5,00 %). Fra opgave 2 begynder de i Regn selv: Kortet viser kun opgaven, og linjerne kommer én ad gangen på tavlen. Gen 2's fejlbeskeder er med (mL i stedet for L, molarmassen for NaOH, brøkdelen uden 100 %, brøken vendt om). Nye tal giver nye målinger, når en opgave er løst.

**Fane 3** (Sammenligning af forsøg, Niels 19. dec. 2026) er gen 2's to kolber efter bogens tabel: Eleven titrerer selv kolbe A i den første opgave (17,00 mL, 5,10 %; Niels 19. dec. 2026: det var "lidt indforstået", at den var titreret fra start), og ændrer så kolbe B (hælder 40 mL vand i med sprøjteflasken, hælder 1,00 g eddike i, spilder lidt eddike på bordet eller titrerer 0,50 mL for langt, vist i en lup på burette B), titrerer B med ét klik og sammenligner. En stiplet linje på burette B viser, hvor A stoppede (R21). Tabellen har A og B ved siden af hinanden, og det ændrede er gult. Ved Halvt så meget eddike (`B.regning`) står formlen for masseprocenten og regnestykkerne for A og B under tabellen, når der spørges; B's resultat kommer efter svaret. Eddikeflasken hælder uden låg (`aaben` i `Tg.eddike`) fra højre side af kolbens hals, ikke hen over buretten. Udfordringen (R29): Buretten indeholdt 0,200 M, men der regnes med 0,100 M.

**Fane 4** er highscoren Titrer på tid (R26): én titrering ad gangen (`runder: 1`; Niels 19. dec. 2026: ti i træk er "for voldsomt"). 1,70-2,50 g husholdningseddike med ca. 5 % eddikesyre (4,60-5,20 %), så omslaget kommer mellem ca. 13 og 22 mL. Massen står under kolben, men forbruget står ikke på skærmen: Det må eleven selv regne ud (Niels 19. dec. 2026). Skyderen, 1 dråbe og et klik på kolben ved omslaget, som i fri leg. Point (Niels 24. dec. 2026): 590 på dråben, 100 mindre for hver dråbe for lidt eller for meget (over fem dråber giver 0), op til 400 for fart (10 pr. sekund i 40 s) og 4,375 pr. mL frem til omslaget. Det sidste er 105 % af det, én mL koster i tid med helt åben hane (2,4 mL/s), så en stor titrering er en anelse bedre end en lille. Stopuret på bordet er et foto (`foto/stopur.webp`, prompt i `~/NK_Undervisning/animationsforslag/titrering_eddike-figurer/`) med cifre fra koden (`Tg.stopur`); det er slukket i Øv uden tid. Listen `titrering_eddike` skal i `.claude/highscore/NAESTE.md`.

**Slutfejringen** (R30) kommer, når fane 1-3 er klaret, med knappen Highscore →. **Nulstil alt** (R31) og **Rolig fart** (`../faelles/rolig.js`) er med, og siden skalerer med `../faelles/skala.js`.

### Opskrift, ikke dogme

* **Ingen Kemichael.** Præsentationen er væk (R25), og han kommer heller ikke ved påskeæggene. De to påskeæg fra gen 2 står nu som tekst på kortet, fordi hans replikker var det, eleverne huskede.
* **Fane 1 bruger hanens klik, ikke skyderen.** Skyderen kræver øvelse og hører til i fri leg og highscoren; i opgaverne er der ét skridt pr. klik (R5).
* **Opgave 2 og 3 på fane 2 har tre trin i Trin for trin.** *n*(CH₃COOH) skrives af tavlen, når *n*(NaOH) er regnet, fordi forholdet 1 : 1 er vist i opgave 1. I Regn selv skriver eleven også forholdet.
* **Formlen skrives af eleven** i to små felter med prikken og enhederne givet. Svaret på "Hvad er kendt?" skriver ikke noget på tavlen.
* **Kolbens farve** skifter tydeligt ved omslaget (`K.kolbeFarve`), så det kan ses i den store figur og ikke kun i luppen.
* **Spørgsmålene på fane 3 kommer efter forsøget (R15)**, ikke som et gæt før som i gen 2.

## Filer

```
index.html            rammen: fire tomme faner, teorien, datatabellen og rundvisningen
css/stil.css          mohrtitreringens grundlag, gen 2's datatabel og nederst arket, tavlen og tabellen
js/kerne.js           hjælpere, tal og lærred (som gen 2)
js/kemi.js            modellen: stofmængde, forbrug, omslaget (K.omslag), pH af ladningsbalancen, phenolphthaleins farve
js/data.js            alle opgaver, hint og fejlbeskeder (felterne er forklaret øverst i ../faelles/opgavemotor.js)
js/sprites.js         fotoene i foto/ og de gamle SVG'er i sprites/ som reserve
js/tegning.js         stativ, burette, kolbe, omrører, eddikeflaske, skyder, pH-meter, elektrode, sprøjteflaske
js/lup.js             luppen med eddikesyren (8 CH₃COOH, OH⁻ tager hydronen)
js/graf.js            titrerkurven og luppen på menisken, tegnet i scenen
js/titrering.js       én burette over én kolbe: dråberne, skyerne, farven, kurven og luppen (alle fire faner)
js/sim_tit.js, sim_ber.js, sim_kolber.js, sim_spil.js   de fire scener (fast mål 1200 x 400)
js/rundvisning.js, app.js   rundvisningen bag ?, faneskift, tabellen, genveje, tegneløkke
_selvtest.html        udviklerværktøj
_sprites.html         udviklerværktøj: de gamle SVG-tegninger alene
```

**Gemte fremskridt:** `nk-titrering-eddike-tit`, `-ber`, `-kolber`, `-spil` (motoren), `-maade` (Trin for trin eller Regn selv), `-proeve` (eddikens masseprocent på fane 1) og `-maaling` (elevens måling til fane 2). Gen 2's nøgler (`nk-sc7.4-intro-*`, `nk-sc7.4-ros-*`) bruges ikke mere. De gamle adresser `#beregning`, `#kolber` og `#forbrug` virker stadig.

**At rette i den:** tallene i `js/kemi.js` (molarmasse, pKs, dråbe), opgaverne i `js/data.js` (fane 3's ændringer i `B` på hver opgave), tavlens linjer i `P.linje` i `js/sim_ber.js`, felterne, hintene og fejlbeskederne til dem i `regnFelter` og `HINT` i `js/data.js`.

## Forenklinger

* Alt ved 25 °C uden aktivitetskoefficienter. pKs = 4,76 og *M* = 60,05 g/mol.
* Eddikens eget volumen regnes som 1 mL pr. gram, og eddiken indeholder kun eddikesyre og vand.
* Phenolphthalein regnes som en indikator med pKs 9,4. Omslaget er den første hele dråbe, der gør kolben lyserød (17,00 mL for bogens eddike).
* Luppen viser 8 CH₃COOH. Hanens klik på fane 1 lader natriumhydroxid løbe til den næste; det syvende klik løber til dråben før omslaget. Den sidste CH₃COOH reagerer med omslagets dråbe, og så er der én OH⁻ i overskud (som bogens figur). Vand, der dannes, forsvinder i vandet.
* Kolben er tegnet større i forhold til buretten end i virkeligheden.
* Masseprocenten for kolbe B på fane 3 er den, eleven ville regne (med 2,00 g og den koncentration, eleven tror, der er).

## I menuen

Ja (`emne: 'titrering_eddike'`, nr. 7.5 i `../../panel/menu.js`). Den gamle c7.4 ligger i `kemi-c-filer/arkiv/`.

Selvtest ALT OK (187 påstande), 20. dec. 2026, også i 1229 x 552, 1536 x 690 og 1920 x 1080 og med ødelagte og gemte fremskridt.
