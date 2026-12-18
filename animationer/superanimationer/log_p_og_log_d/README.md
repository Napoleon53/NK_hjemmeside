# sb8.4 Log P og log D

En superanimation i sin egen mappe. Åbn **`index.html`**. Den henter kun
filer fra sin egen mappe og `../faelles/`. Afsnittet i Kemibogen B er
**B8.2 Log *P* og log *D*** (`b8-2-log-p-og-log-d.qmd`, før B8.3 og B8.4); mappen beholder
navnet sb8.4 fra dengang, afsnittet hed B8.4 (B-mapperne beholder numrene).

**Pointen i én sætning:** Kun den uladede form går over i octan-1-ol, så
log P beskriver den uladede form, mens log D er den faktiske fordeling ved en
bestemt pH og falder 1 pr. pH-enhed, når stoffet er næsten helt ladet.

## 18. dec. 2026: tre faner og en tegnefane

Bygget sammen med udforskeren `logD.html` (Niels' fil i Dropbox med kendte
stoffer, egen kurve og "fra struktur til log P"). Niels: højst tre faner,
færre gentagne spørgsmål, og en fane, hvor man tegner og får et overslag over
kurven for log D. Afsnittet hedder nu **B8.2** i bogen. Ikke set af Niels endnu.

| Fane | Opgaver | Opstilling |
|---|---|---|
| 1 Log P | uændret (4 opgaver, 11 svar) | skilletragt og lup |
| 2 Log D og pH | Tragt A, Tragt B (opgave B8.2.7), Kurven for en syre, Mavesæk og blod, En base (5 opgaver, 12 svar) | først de to tragte, så kurven (`js/sim_skift.js`) |
| 3 Tegn et lægemiddel | En carboxylsyre, Carbonkæden, En amin (6 svar), udfordringerne Gennem membranen og Beregn log D | tavlen fra `../../molekylemotor/`, overslaget og grafen; udfordring 2 er den gamle fane 4 |

* **Tegnefanen** (`js/sim_tegn.js`): eleven tegner på molekylemotorens tavle.
  `js/overslag.js` lægger gruppernes bidrag sammen til log P (carbonatomer,
  benzenring, COOH, OH, amin, ester, amid, keton, ether, halogen; grupper tæt
  på hinanden tæller mindre) og giver en typisk pKₛ: carboxylsyre 4,8
  (4,2 på en benzenring), phenol 10,0, amin 10,5 (4,6 på en benzenring).
  Kurven er bogens formel med de tal. Kurven fra før står svagt grå, så en
  ændring kan ses. Kun opgavens værktøj er fremme (R13); i fri leg alle ni
  og et navnefelt (navnelæseren tegner fx ibuprofen).
* Overslaget rammer inden for ca. 0,5 for de fleste stoffer (middelafvigelse
  0,19 for 39 stoffer). Kendte skævheder: acetylsalicylsyre 1,9 (bogen 1,2),
  salicylsyre 1,2 (målt 2,3), glucose −3,9 (−3,0). Aminers pKₛ er altid 10,5,
  så lidocain (7,9) og morfin (8,2) får for høj pKₛ. Et stof med både COOH og
  amin regnes ladet ved alle pH (glycin ca. −7).
* **Stoflisten** (`js/stoffer.js`, 48 stoffer fra `logD.html`, bogens tal for
  bogens stoffer) er fri leg på fane 2: vælg et stof på listen, og de tre
  seneste kurver bliver stående.
* **Væk for at undgå gentagelser:** "Hvilken form er i vandlaget", "Log P
  eller log D" (glucose), "Hvorfor falder log D ved høj pH" på kurven,
  mavesækken som eget spørgsmål, og fra den gamle fane 4: acetylsalicylsyre
  med formlen, tilnærmelsen, ibuprofen i tyndtarmen og CAS-udfordringen.
  Bogen har siden 13. dec. kun formlen i udfordringsopgave B8.2.12, så
  beregningen (amfetamin i tyndtarmen, −1,6) er nu en udfordring.
* Fra `logD.html` er "Egen kurve" og benzenring-fanen ikke med som egne
  dele: tegnefanen dækker begge.
* Animationens egen strukturtegner hedder nu `NK.StofTegning`
  (`js/struktur.js`), fordi molekylemotoren bruger navnet `NK.Struktur`.
* Gemt fremskridt: fane 2 og 3 har nye nøgler (`…logd32`, `…tegn32`); fane 1
  beholder sin. Gamle adresser (`#kurve`, `#base`, `#regn`) virker stadig.
* Selvtesten (200 påstande) løser alle opgaver med klik og træk, også på
  tavlen, og tjekker overslaget mod ti kendte stoffer.

Det følgende beskriver udgaven med fire faner fra 6.-12. dec.

## Runde T31 (6. dec. 2026): generation 3

Bygget om efter `../REGELSAET.md` (R1-R31) på `../faelles/opgavemotor.js`, som
sb5.3. Ingen paneler, ingen kontakt Svær og ingen egne ekstraopgaver uden
hints længere. Godkendt 12. dec. 2026 efter skærmbilleder, også formlen på fane 4. Samme dag: mærket "log D = log P = 1,2" kommer først frem i Mavesæk og blod, når log D i mavesækken er besvaret (svaret stod fremme).

Fire faner, hver med højst 12 spørgsmål i det obligatoriske:

| Fane | Opgaver | Bogens stof |
|---|---|---|
| 1 Log P | Ryst skilletragten (10 i octan-1-ol, 1 i vand), Fordelingskonstanten (0,010 M / 0,0010 M = 10), Log P (= 1), Glucose eller ibuprofen (stof X, 10.000 gange) | fordelingskonstanten, log P, hydrofob/hydrofil, octan-1-ol ligner cellemembranen |
| 2 Log D | Tragt A med lav pH (S, log D = log P = 1), Tragt B med høj pH (10 S i octan-1-ol, 1 S og 9 B⁻ i vandet, D = 10/(1 + 9) = 1, log D = 0), Log P eller log D (glucose −3,0) | opgave B8.3.5 med tragtene, *D*-formlen med [S] og [B] |
| 3 Kurven | Kurven for en syre (træk pH-knappen 0 til 14; vandret i log P = 1,2, falder 1 pr. pH-enhed), Mavesæk og blod (1,2 og −2,7), En base (amfetamin, tyndtarmen) | figurerne b8-logd-kurve og b8-logd-syre-base |
| 4 Beregn log D | Acetylsalicylsyre i blodet (−2,7) og mavesækken (1,2) med formlen, Tilnærmelsen (amfetamin i blodet, −0,7), Ibuprofen i tyndtarmen (1,9), udfordring: hvornår er log D = 0 (pH 4,7 med CAS) | eksemplet "Log D for acetylsalicylsyre", tilnærmelsen og amfetamin |

* Fane 1 er fuldt stilladseret (kun valg og handlinger, R12). Første opgave på
  hver fane begynder med en handling.
* Alt afsløres, når man kommer dertil (R13): tragt B, kuglerne før
  rystningen, skemaets kolonner, kurven (tegnes, hvor pH-knappen har været),
  stederne på grafen, arkets linjer og resultaterne på stedernes kort. Svar
  flyver kun ned i et "?".
* Udfordringen på fane 4 er den eneste ekstraopgave (R14, R29). Der er ingen
  highscore (R26): at regne log D er ikke en færdighed, der skal drilles på
  tid.
* Fri leg på fane 1 (vælg et stof på log P-skalaen, ryst) og fane 3 (fire
  stoffer, træk pH-knappen). Fane 2 og 4 har ingen fri leg.
* Slutkortet har fire punkter (R30); Nulstil alt kommer fra motoren (R31).

### Afvigelser og valg

* **Formlen på fane 4.** Brugeren skrev 13. nov., at formlen måske slet ikke
  skulle bruges og i hvert fald skulle bag en kontakt Svær. Bogens B8.3 har
  siden fået formlen og eksemplet med acetylsalicylsyre som kernestof, så fane
  4 følger bogen. Fane 1-3 er stadig kvalitative.
* **Notationen følger bogen:** S og B for syreform og baseform, også S⁺ og B
  for amfetamin (tidligere HA/A⁻ og BH⁺/B).
* **Udfordringen** bruger den fulde formel med CAS, fordi pH 4,7 kun ligger
  1,2 fra pKₛ, så tilnærmelsen ikke må bruges (bogen kræver mindst 1,5).
  Svaret er 4,67, og 4,7 godtages.
* **Ingen af bogens opgavetal** er brugt på fane 4 (ibuprofen i tyndtarmen og
  log D = 0 er nye). Fane 1 spørger om ibuprofens 10.000 gange, som også står
  i opgave B8.3.3b; det er en grundlæggende pointe og er beholdt.
* **R27:** Skilletragten, stativet og bægerglasset er ChatGPT-figurerne fra
  figurrunden 4. dec. (`bil/`). De er ikke lavet om denne gang; de er to dage
  gamle og i den nye stil (reglen er ikke et dogme).
* Ionen går slet ikke over i octan-1-ol, som bogens formel antager. Luppen
  på fane 3 har 12 molekyler fordelt med største rest (`NK.Model.fordeling`).
* Bogens B8.3 har ingen Prøv selv-linje til animationen.

## Filerne

* `js/model.js` stofferne (log P, pKₛ), kroppens steder (mavesæk 1,5,
  tyndtarm 6,5, blod 7,4), log D, tilnærmelsen og fordelingen af kuglerne.
* `js/data.js` alle opgaverne og teksterne (`NK.Data.LOGP_OPG`, `LOGD_OPG`,
  `KURVE_OPG`, `REGN_OPG`).
* `js/sim_logp.js`, `sim_logd.js`, `sim_kurve.js`, `sim_regn.js` scenerne til
  fane 1-4 (motorens sim-grænseflade).
* `js/tragt.js` skilletragten med figurerne og luppen; `js/struktur.js`
  strukturformlerne; `js/hj.js` tegnehjælpere, arket, grafen og pH-knappen.
* `js/app.js` fanerne, motorerne, slutkortet og de gamle adresser
  (`#logp`, `#logd`, `#base`, `#syre`, `#kurve`, `#regn`, `#svaer` m.fl.).
* `js/kerne.js`, `js/rundvisning.js`, `css/stil.css` som før; det nye i
  stilarket står nederst under sb84.
* `_selvtest.html` udviklerværktøj: bogens tal, loftet og sproget, alle
  opgaver løst med klik og træk, forkerte svar, hint og Vis svaret, R13,
  udfordringen, fri leg, slutfejringen, Nulstil alt, fire skærmstørrelser og
  ødelagt gemt fremskridt. ALT OK, 195 påstande, 6. dec. 2026.

## Historik

* **12. nov. 2026** bestilt: "B8.4 log P og log D, hvor skilletragten med
  octanol og vand får en pH-skyder". Bygget fra bunden med tre faner og
  ekstraopgaver bag kontakten Svær.
* **13. nov. 2026** brugerens første dom: "Det er en god animation, men jeg
  savner lidt at molekyleformlerne inddrages ... Måske skal formlen slet ikke
  bruges ... gemme den vanvittige formel til en toggle, som er markeret svær
  ... Der må gerne være nogle ekstraopgaver, som ikke er stilladseret."
  Rettet samme dag. I menuen fra 13. nov. (koden `b8.1` i dag).
* **21. nov. 2026** opgavelisten låser titlerne op i takt.
* **4. dec. 2026** figurrunden: skilletragten (fælles med sb4.2), stativet og
  bægerglasset blev ChatGPT-figurer. Prompterne og originalerne ligger i
  `~/NK_Undervisning/animationsforslag/sb8.4-figurer/`; tragtens profil er
  målt med `vaerktoej/skilletragt.py` og står nu i `js/tragt.js`.
* **6. dec. 2026** runde T31 (ovenfor). De gamle filer `fane.js`, `scene.js`,
  `tegning.js`, `ekstra.js` og `_skud.html` er slettet; den gamle udgave
  ligger i git-historikken.
