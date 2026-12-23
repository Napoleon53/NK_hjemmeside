# Forsøg: Fældning

To faner: **Dråbeforsøg** (dryp på en folie, se bundfaldet i luppen, find formlen) og **Ukendt salt** (fire
sværhedsgrader op til Kemi-OL). Bygget 22. dec. 2026, da Niels bad om at få Ukendt salt flyttet hertil fra
Fældningsreaktioner "som en fane 2" og om et løft af hovedfanen "med figurer osv".

Koden i links er `faeldning`, som før. Den gamle udgave ligger urørt i den frosne `v2/superlab/faeldning/`; intet i
menuen peger på den længere. Direkte adresser: `#ukendt-salt` og `#kemi-ol`.

## Afhænger af Fældningsreaktioner

Fældningstabellen, formellæseren, fotokoden og grundstilarket hentes fra `../faeldningsreaktioner/` (`js/kerne.js`,
`data.js`, `formel.js`, `tabel.js`, `foto.js` og `css/stil.css`), så der kun er én fældningstabel. Rettes de, køres
begge selvtester. `foto.js` henter altid fotos fra den side, der er åben, altså denne mappes `foto/`.

## Fanen Dråbeforsøg

- **Kemien** er den gamle: ni flasker, tolv felter, ni bundfald, og Na₂S og Fe(NO₃)₃ med det frie forsøg, når alle felter
  er fyldt. Den bor i sit eget navnerum `NKD` (`js/draabe_hjaelp.js`), så de to faners data ikke støder sammen.
  Selvtesten tjekker, at de er enige med fældningstabellen.
- **Fotos:** Folie, dråbe, bundfald, lup, papir og dråbeflaske er ChatGPT-fotos, og bordet er set skråt oppefra
  (`fotorum.js`, `oppefra`). Bundfaldets foto er hvidt og farves af koden. Prompter, originaler og værktøj:
  `~/NK_Undervisning/animationsforslag/draabeforsoeg-figurer/`.
- **To opstillinger** (`OPSTILLING` i `draabe_scene.js`): `bred` med flaskerne til venstre for folien og `smal` med
  flaskerne bagved. Lærredets form afgør, hvilken der bruges.
- **Spørgsmålene** står på papirkortet over bordet og ikke i panelet: Hvilke to ioner danner bundfaldet, og hvad er
  formlen. Tallene i formlen starter som "?". Kortet har samme højde i alle tilstande.
- **Luppens cirkel** står i panelet. Positive ioner er røde og negative blå, tilskuerionerne lysere. De opløste ioner
  viger op over bundfaldet, så det kan ses.
- **Ingen ventetid:** Klik på felter står i kø og går hurtigere. Tager eleven en ny flaske, lander resten med det samme.
- **Ude i forhold til den gamle:** Kemichael, skemaet i panelet (folien er skemaet) og låsen på de ekstra flasker, som nu
  først kommer frem, når de kan bruges.

## Fanen Ukendt salt (22. dec. 2026)

Niels bad om en ny fane, hvor eleven finder et ukendt salt, med fire sværhedsgrader. Den sværeste skulle være
"ala kemiolympiaden", på tid og tilfældigt lavet med mindst 10 muligheder, og det komplicerede skulle først
være der, når den er valgt. Direkte adresser: `#ukendt-salt` og `#kemi-ol`.

- **Let:** Fire salte på kortet med deres ioner, tre reagenser. Efter hvert forsøg siger eleven, hvilke salte der ikke
  passer. Når ét er tilbage, vælger eleven selv, hvad X er.
- **Middel:** Seks salte, fem reagenser. Eleven kan strege ud på listen i panelet og trykker "Jeg er klar til at gætte";
  bundfaldets farve tæller med.
- **Svær:** Ingen liste. Seks reagenser og flammeprøven, eleven skriver formlen. Ioner i tabellens kant kan streges ud.
- **Kemi-OL:** Seks flasker, der kun kan blandes med hinanden, otte salte på listen (to er ikke i flaskerne) og to
  af fem hjælpemidler (salpetersyre, ammoniakvand, vandbad, pH-papir, flammeprøve). Et klik på en af de to
  flasker igen begynder på et nyt glas. **Skemaet er udfyldt fra start** med de 15 blandinger (Niels 23. dec. 2026: "mere en grubler,
  end det handler om at være hurtigt med kliks"). Et klik på et felt stiller blandingen i glasset, så bundfaldet falder igen
  (genvej til den præcise observation), og et klik på et spørgsmålstegn i kolonnen Prøv selv laver prøven med hjælpemidlet. Alt kan
  stadig gøres i hånden på bordet. Hjælpemidlernes resultater er med vilje ikke udfyldt: Blandingerne alene løste 0 af 240 opgaver,
  men med pH og flamme på forhånd var de fleste løst fra start. "Spil på tid" (1000 point, minus 1 pr. sekund og 60 pr. forkert aflevering, mindst 50) eller
  "Øv uden tid" (med hint). "Giv op" er der i begge og skal holdes nede i 1 sekund (Niels 23. dec.; en knap til nye flasker undervejs er fravalgt). I menuen under en flaske kan eleven strege salte ud med ✕; er der højst to tilbage, står de i feltet med spørgsmålstegn. Spillet streger aldrig selv ud. Hver opgave laves tilfældigt; en test gav 200 forskellige af 200.

**Et svar godkendes først, når elevens egne forsøg afgør det** (Let, Middel og Svær). Ellers siger kortet, hvilket
andet salt der også passer. Kemi-OL har ikke den regel; dér koster et gæt point.

**Niels' feedback samme aften:** Listen i højre side forvirrede på Let, så den er der kun på Middel. Et løst salt
fejres (etiketten får formlen, flasken hopper, lidt fyrværkeri). Kortet tæller aldrig elevens forsøg op eller siger, at
det kunne gøres med færre. Der er ingen ventetid på flaskerne: I Middel og Svær står klikkene i kø og går hurtigere, i
Kemi-OL bliver det igangværende færdigt med det samme (`Bord.skynd`).

**Intet overskud** (Niels 22. dec. 2026: "lidt forvirrende, at man kan tilsætte det samme 2 gange"): Al(OH)₃ og Pb(OH)₂,
der går i opløsning igen i mere NaOH, var med i den første udgave og afgjorde 65 af 200 opgaver. Generatoren klarer sig
uden. Sæt det ikke ind igen.

**Kemien** er regler i `js/ukendt_kemi.js` (`U.se`), ikke en liste af svar. Opløsningerne er 0,1 M (Al₂(SO₄)₃
0,05 M). Ud over fældningstabellen: ÷-parrene (Ag₂O, NH₃,
CO₂, I₂), syre, ammoniakkomplekser, blysaltene i varmt vand (gyldent regnvejr) og CuO. Alt det står på arket
"Særlige reaktioner" i Kemi-OL som et skema med en række pr. reaktion (det, man ser, og reaktionsskemaet; Niels 22. dec.).
Det, man ser, hentes fra `U.se`. Elevens skema bliver stående under løsningen, og et klik på et felt markerer reaktionen. Det går ud over C-bogen med vilje.

**Hver opgave har præcis én løsning.** Generatoren prøver alle fordelinger af listens salte på flaskerne.
Ag₂SO₄ og CaSO₄ er på grænsen ved 0,1 M og afgør derfor aldrig noget (`GRAENSE`). `FORBUDT_MED` og de forbudte par
i `U.maaVaere` holder blandinger ude, hvor virkeligheden er for uklar. I Kemi-OL skal fældningstabellen alene
efterlade mindst fire løsninger, og højst én flaske må være farvet. Forenklinger:
Fe²⁺ iltes ikke, og flammefarver fra natriumurenheder er udeladt.

**Ingen hjælpemidler til pynt** (Niels 23. dec. 2026: "hvis der er et kemikalie, så er det mindst brugbart for 1 flaske"):
I Kemi-OL er begge hjælpemidler nødvendige i hver opgave; uden det ene er der mindst én flaske, man ikke kan afgøre
(`U.godOL`). På Middel skal hvert reagens skille mindst ét af de seks salte fra de andre.

**Farvekoden** (Niels 23. dec.): Teorien viser alle bundfald, der ikke er hvide, med prik og farveord (`teoriFarver` i
`ukendt.js`, farverne fra `D.bundfald`). Arket Særlige reaktioner har de samme prikker: rund er bundfald, firkantet er væske.

**To kategorier** (Niels 23. dec. 2026: "meget nemmere at få en god score med flammefarver"): Uden flammeprøve og Med
flammeprøve vælges på startkortet, og hver har sin rekord og sin onlineliste (`KAT` i `ukendt.js`): `faeldning-ol-uden` og
`faeldning-ol` (med; her ligger også resultaterne fra før delingen). Knappen Highscore i toplinjen er `../faelles/highscoreknap.js`
og viser begge lister. `NK.aktivHighscore` fortæller den, hvornår den skal være fremme.

**Onlinelisten** hedder `faeldning-ol` og vises først, når highscore-scriptet kender den (se
`.claude/highscore/NAESTE.md`). Den er udrullet 22. dec. 2026. Uden net gemmes rekorden kun i browseren (`nk-faeldning-ukendt`).

**Fotos:** Dråbeflaske, bundfald (sky og lag, farves af koden), gyldne krystaller, fem flammefarver og pH-rulle er nye
ChatGPT-fotos; stativ, reagensglas, brænder, vandbad og kemikalieflaske er fra de andre animationer. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/faeldningsreaktioner-figurer/`.

## Filer

```
index.html          de to faner, Om forsøget, teori, rundvisning
js/draabe_*.js      Dråbeforsøget: hjælp (navnerum), data, scene, mikro, forsøg, opgave (kortet)
js/draabe.js        fanen Dråbeforsøg: panel, knapper, tastatur
js/ukendt_kemi.js   Ukendt salt: kemien, opgaverne og entydigheden
js/ukendt.js        Ukendt salt: bordet, kortet, panelet og forløbet
js/app.js           faneskift, tastatur, tegneløkke
_selvtest.html      node .claude/spoergsmaal-og-start/selvtest.mjs faeldning
```
