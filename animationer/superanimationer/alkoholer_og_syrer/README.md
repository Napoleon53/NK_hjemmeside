# Alkoholer og carboxylsyrer (tredje generation 8. dec. 2026)

En superanimation i sin egen mappe. Åbn **`index.html`**. Den henter kun filer
fra sin egen mappe og `../faelles/`. Den hører til Kemibogen C afsnit 4.5
**Alkoholer og carboxylsyrer** og hed `sc4.7_alkoholer_og_syrer`, før
C-mapperne mistede numrene.

**Pointen i én sætning:** Den funktionelle gruppe (OH eller COOH) afgør
stofklassen og navnets endelse, og de polære grupper holder molekylerne fast i
hinanden og i vandet, så alkoholer og syrer koger højere end alkaner, og kun
korte alkoholer og syrer kan blandes med vand (4 carbonatomer pr. polær
gruppe).

**I menuen** som C4 nr. 5 "Alkoholer og syrer" (koden `c4.alkoholer`) fra 13.
nov. 2026.

## Fotoudstyret (19. dec. 2026)

Niels bad om fotos i de otte animationer, hvor glasset stadig var tynde streger. Reagensglasset med prop, træstativet (fane 3) og termometeret (fane 4) er fotos i `foto/`. Ét lag eller To lag står nu over glasset, så stativet kan stå på bordet, og termometeret har et mørkt felt bag sig på papiret, lavet
uden den gamle figur som forlæg, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
formler, tal og etiketternes tekst tegnes af koden. Opgaver, tekster og forløb er uændrede. SVG'erne i `sprites/` bruges ikke længere. Det, der
står om `bil/` i de andre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/` (`ret_alkoholer.py` og `lav_stativ.py`). Selvtesten: ALT OK (204 påstande).

## Runde T33 (8. dec. 2026): generation 3

Bygget om efter `../REGELSAET.md` (R1-R31) på `../faelles/opgavemotor.js` og
`../faelles/highscore.js`, som `ioner` og `sb4.4`. Intet panel, ingen
Kemichael, ingen kontakt Alle atomer / Zigzag på pladen (zigzag er en opgave
på fane 1 og en del af highscoren). Første udkast; brugeren har ikke set det.

| Fane | Opgaver | Bogens stof |
|---|---|---|
| 1 Grupperne | Ethanol (træk OH hen på ethan, stofklassen, hvad eth- fortæller), Ethansyre (træk O hen på ethanol, stofklassen, antal C, hvorefter navnet kommer frem), Zigzagformler (klik Zigzag, hvilke H står stadig, antal C i en zigzagformel, navnet) | funktionel gruppe, stofklasse, hydroxygruppe, carboxylgruppe, figuren ethan/ethanol/ethansyre, zigzagformlen |
| 2 Navnene | Propan-1-ol og propan-2-ol (+, hvad tallet 1 fortæller, flyt OH-gruppen til midten, hvilken ende der tælles fra), Butansyre (forlæng ethansyre med +), Methansyre (gør ethansyre kortere med −); udfordring Pentan-3-ol | navnene med tal, C i COOH tæller med, eksemplet propan-2-ol |
| 3 I vand | Alkoholer i vand (+ til to lag, træk vand hen på OH, træk polær og upolær), En syre i to lag (træk COOH på, antal C ved grænsen, byg pentansyre), Glycerol i vand (vand til tre OH-grupper, hvad viser glasset) | tommelfingerreglen 4 C pr. polær gruppe, glycerol |
| 4 Kogepunktet | Propan og ethanol (mål, gas/væske ved 20 °C, mål, hvad får ethanol til at koge højere), Methansyre (mål, hvor mange er væsker); udfordring Pentan og butan-1-ol | bogens tabel propan −42 °C, ethanol 78 °C, methansyre 101 °C; "vejer næsten det samme" |
| 5 Highscore | Navne på tid: ti molekyler, klik på det rigtige navn, hver anden runde en zigzagformel (R26, Øv uden tid) | |

* Fane 1 er fuldt stilladseret (kun valg og handlinger, R12). Første opgave på
  fane 2, 3 og 4 begynder med en handling. Ingen opgave slutter med en
  handling (R10).
* Alt afsløres, når man kommer dertil (R13): ethansyre og butansyre står der
  ikke under spørgsmålene før dem, arket med alkanernes navne og tallene på
  carbonatomerne kommer på fane 2, når de bruges, luppen og
  tommelfingerreglen på fane 3, glasset først efter svaret, og på fane 4
  kommer stofferne og luppen ét ad gangen. Svar flyver kun ned i et "?".
* Udfordringerne (R14, R29) er Pentan-3-ol på fane 2 og Pentan og butan-1-ol
  på fane 4. Højst 11 trin på en fane.
* Fri leg på fane 2 (alle tre grupper, Alle atomer / Zigzag, arket), fane 3
  (glasset og luppen til ethvert molekyle) og fane 4 (de tre termometre).
  Fane 1 og 5 har ingen fri leg.
* Slutkortet har fire punkter (R30); Nulstil alt kommer fra motoren (R31).
* Luppen på fane 3 er T11's (`js/lup_vand.js`): eleven trækker selv vandet
  hen på OH-gruppen, og hydrogenbindingerne er tynde og fint stiplede. Luppen
  på fane 4 tegner to molekyler af hvert stof med den samme stiplede linje
  (ingen i propan, én i ethanol, to i methansyre).

### Afvigelser og valg

* **Ordet hydrogenbinding** står ikke i C-bogen; 4.5 siger "holde bedre fast
  i hinanden". Her står det kun i forklaringerne efter et rigtigt svar på fane
  3 og 4 ("Den stiplede linje er en hydrogenbinding."), som i T11, som brugeren
  godkendte. Spørgsmålene og svarknapperne bruger det ikke.
* **Ethansyre bygges af ethanol** ved at trække et dobbeltbundet O hen på
  carbonatomet med OH-gruppen. Det er en tegneforenkling, ikke en reaktion
  (oxidationen er sb4.4's).
* **Fane 4 spørger, hvor mange af de tre stoffer der er væsker ved 20 °C**, i
  stedet for at bede eleven forklare kogepunktet en gang til.
* **Glycerol har tre svar** (Ét lag, To lag, Kun delvist); T11b havde to.
* **R27:** reagensglasset, proppen og termometeret er ChatGPT-figurerne fra
  figurrunden 4. dec. (termometeret er sc2.1's). De blev ikke lavet om, og
  Niels fandt glasset på fane 3 grimt (se T33b).
* Bogens 4.5 har ingen Prøv selv-linje til animationen.

## Runde T33b (8. dec. 2026): Niels' første feedback

* **Fane 1:** "der er 2 ethan ved siden af hinanden.. og man skal trække OH hen
  til ethan.. men ikke den hvor der står ethan." Nu står der kun én ethan, og OH
  slippes på den. En kopi glider ud til højre og bliver til ethanol (og =O på
  ethanol giver ethansyre på samme måde).
* **Fane 2:** "mere logisk at trække OH-gruppen der allerede sidder på atomet, så
  man flytter gruppen." I propan-2-ol og udfordringen pentan-3-ol gribes
  OH-gruppen på molekylet (`gruppe-OH`); mens den holdes, står dens plads svag
  og stiplet. Hylden er væk i de to opgaver, men er med i fri leg.
* **Fane 2:** "spurgt om butansyre.. men visuelt kigger man på ethan.. virker
  forvirrende. Gælder også ved methansyre." Begge syreopgaver begynder med
  ethansyre ("Ethansyre har 2 carbonatomer." over spørgsmålet), og eleven gør
  den til butansyre med + og til methansyre med −. Navnet er "?", mens der
  bygges.
* **Under en carboxylsyre** står "heraf 1 i COOH-gruppen" (methansyre: "Det sidder
  i COOH-gruppen") under "4 carbonatomer i alt", på fane 2, 3 og i fri leg.
* **Fane 3:** "Polær må gerne bliver trukket helt hen til OH-gruppen." Ordene kan
  slippes på selve kæden og OH-gruppen i luppen eller i sætningerne. Kortet siger
  "Træk polær og upolær hen på kæden og OH-gruppen."
* **Highscoren:** "er der et tilpas stort repituare af molekyler ... Kan man
  evenutelt lave de sidste 2 som ekstra svære?" Der er 36 stoffer, hver i to
  formler, og alkoholerne står tilfældigt spejlvendt. Runde 9 og 10 er "Ekstra
  svær": en alkohol med 5-8 carbonatomer og OH-gruppen inde i kæden, hvor de
  forkerte navne er talt fra den forkerte ende (hexan-5-ol) eller har én
  carbonatom for meget eller for lidt.
* **Figuren på fane 3** er grim; den nye ChatGPT-figur venter på
  `~/NK_Undervisning/animationsforslag/TODO-chatgpt-figurer.md` (ChatGPT var
  ikke til rådighed). R27 blev sprunget over i T33 og må ikke springes over igen.
* **Kogepunktsfanen:** Niels var i tvivl, om den skal blive. Han sagde ja til at beholde den kort (T33c).
* Selvtest ALT OK (200).

## Runde T33c (8. dec. 2026): titlerne og butansyre

* Niels: "Det er fint" om at beholde kogepunktsfanen kort.
* **Ny regel R32** (Niels: "der aldrig må blive spurgt til noget som er navnet på
  fanen.. fx skal man svare ethanol i fanen om ethanol"). Titlerne er ændret:
  Ethanol → En OH-gruppe på ethan, Ethansyre → Et dobbeltbundet O,
  Propan-1-ol og propan-2-ol → Tallet i navnet, Pentan og butan-1-ol → Alkan mod
  alkohol. Id'erne (og dermed gemt fremskridt) er de samme. Selvtesten tjekker,
  at intet rigtigt svar står i en titel.
* **Butansyre:** "lave den der +-knap hvor man skal forlænge syren indtil det er
  butansyre". Opgaven er nu ét trin: "Forlæng ethansyre med +, til den er
  butansyre." Navnet er "?", mens der bygges, så eleven skal bruge arket.
  Methansyre er lavet på samme måde ("Gør ethansyre kortere med −, til den er
  methansyre."), så der ikke spørges om ét stof, mens pladen viser et andet.
* Selvtest ALT OK (201).

## Runde T33d (8. dec. 2026): spørgsmålene i stedet for titlerne

* Niels: "Jeg synes faktisk ikke det var fanerne der skulle ændres.. Det var nok
  nærmere spørgsmålene.. Synes heller ikke et fanenavn som "tallet i navnet" eller
  de andre forslag var særligt gode fanenavne."
* Titlerne fra T33c er taget tilbage: Ethanol, Ethansyre, Propan-1-ol og
  propan-2-ol, Pentan og butan-1-ol. Spørgsmålene er rettet i stedet:
  * Ethanol: "Hvad hedder alkoholen?" → "Hvad fortæller eth- i ethanol?"
    (Der er 2 carbonatomer / 1 carbonatom / en OH-gruppe). Navnet står under
    stoffet fra spørgsmålets start, for spørgsmålet nævner det.
  * Ethansyre: navnespørgsmålet er væk. Navnet kommer frem under stoffet, når
    carbonatomerne er talt, og forklaringen siger det. Opgaven har nu 3 trin.
  * Propan-1-ol og propan-2-ol: "Hvad hedder alkoholen nu?" (to gange) →
    "Hvad fortæller tallet 1 i propan-1-ol?" og "Fra hvilken ende skal
    carbonatomerne tælles i propan-2-ol?" (Det er lige meget). Ingen af de
    nye svar flyver ned, for de udfylder ikke et "?" (R13).
  * Udfordringen på fane 4 er uændret; titlen nævner begge svarmuligheder.
* R32 er omformuleret: ret spørgsmålet, aldrig titlen. Selvtesten melder kun,
  når et rigtigt svar står alene i titlen.
* Selvtest ALT OK (203).

## Runde T33e (8. dec. 2026): glasset på fane 3

* Niels: "Figuren i fane 3 er grim". Det viste sig, at glasset slet ikke blev
  tegnet: kaldet `NK.Sprites.start()` faldt ud af `js/app.js` ved ombygningen
  i T33, så kun væsken stod på pladen. Kaldet er sat ind igen, og selvtesten
  tjekker, at glasset er hentet.
* Nyt ChatGPT-glas med prop i ét billede (`bil/reagensglas.webp`, `glas_a` i
  `NK_Undervisning/animationsforslag/alkoholer_og_syrer-figurer/`, målt med
  `vaerktoej/proces.py`): tydelige kanter på den lyse plade. Det gamle
  sc3.5-glas var næsten usynligt dér. `bil/prop.webp` er slettet; proppen er
  med i glasset. `BIL_MAAL.reagensglas` i `js/sprites.js`.
* Selvtest ALT OK (204).

## Filerne

* `js/data.js` stofferne og modellen (`NK.Data.stof(gruppe, n, plads)`,
  kogepunkterne, tommelfingerreglen, teksterne til luppen og påskeæggene).
* `js/opgaver.js` alle opgaverne og teksterne til de fem faner.
* `js/sim_grupper.js`, `sim_navn.js`, `sim_vand.js`, `sim_kog.js`,
  `sim_spil.js` scenerne til fane 1-5 (motorens sim-grænseflade).
* `js/byg.js` byggepladen (kæden, − og +, grupperne, der trækkes på, Alle
  atomer / Zigzag), `js/formel.js` stregformler og zigzagformler med tal,
  `js/hj.js` tegnehjælpere, brikkerne og termometeret.
* `js/lup_vand.js`, `js/kugler.js`, `js/instrument.js` (glasset),
  `js/sprites.js` (figurerne i `bil/`), `js/tegning.js`, `js/kerne.js` som før.
* `js/app.js` fanerne, motorerne, slutkortet og de gamle adresser (`#navn`,
  `#kogepunkt`, `#vand` m.fl.).
* `css/stil.css` det fælles stilark (det samme som i sc2.2 og sb4.4).
* `_selvtest.html` udviklerværktøj: kemien mod bogen, loftet og sproget, alle
  opgaver løst med musen, forkerte svar, hint og Vis svaret, R12 og R13,
  trækkene på fane 2 og 3, highscoren, kortets højde i fire skærmstørrelser og
  ødelagt gemt fremskridt. ALT OK, 203 påstande, 8. dec. 2026 (T33d).

De gamle filer `fane.js`, `sim.js`, `plade.js`, `lup.js`, `rundvisning.js` og
`vand_opgaver.js` er slettet; den gamle udgave ligger i git-historikken.

## Historik

* **12. nov. 2026** bestilt: "Eleven sætter en gruppe (–H, –OH eller –COOH) på
  en kulstofkæde og gør kæden længere. Navnet, kogepunktet og opløseligheden
  i vand ændrer sig undervejs, og luppen viser hydrogenbindingerne." Bygget
  fra bunden med tre faner (Navnet, Kogepunktet, I vand), 14 opgaver.
* **13. nov. 2026** brugerens rettelser; i menuen som C4 nr. 5.
* **21. nov. 2026** opgavelisten låser titlerne op i takt.
* **27.-28. nov. 2026** runde T11 og T11b: fane 3 uden panel, eleven bygger
  selv hydrogenbindingerne, stort spørgsmål og tydeligt rigtigt. Niels: "Super
  Den er færdig nu. De nye stiplede hydrogenbindinger er gode!"
* **4. dec. 2026** figurrunden: reagensglasset og proppen blev ChatGPT-figurer
  (`bil/`, prompterne i
  `~/NK_Undervisning/animationsforslag/reagensglas-figurer/`).
* **8. dec. 2026** runde T33 (ovenfor): hele animationen på opgavemotoren med
  fem faner.
* **18. dec. 2026** godkendt efter runde T33e. Niels: "Den er godkendt og
  færdig nu."
