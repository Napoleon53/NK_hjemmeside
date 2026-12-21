# Vand eller heptan

Superanimation til Kemibogen C, afsnit 3.4 Polære molekyler og blandbarhed (i panelet
C3 nr. 3.4, koden `vand_eller_heptan`). Den afløste `kemi-c-filer/c3.5_eksperiment_blandbarhed.html`
("Gæt polaritet") 26. sept. 2026 og fik den store gennemgang 10. dec. 2026 efter
generation 3-opskriften (`../REGELSAET.md`). Den bygger på `../faelles/opgavemotor.js`.

## Fotoudstyret (19. dec. 2026)

Niels bad om fotos i de otte animationer, hvor glasset stadig var tynde streger. Reagensglassene, træstativet, pipetten, spatlen og prøveglassene er fotos i `foto/`. Den lyse flisevæg er blevet til fotolaboratoriet, og væskernes farver er valgt til det mørke rum, lavet
uden den gamle figur som forlæg, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
formler, tal og etiketternes tekst tegnes af koden. Opgaver, tekster og forløb er uændrede. SVG'erne i `sprites/` bruges ikke længere. Det, der
står om `bil/` i de andre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/` (`ret_vandheptan.py` og `lav_stativ.py`). Selvtesten: ALT OK (157 påstande).

## Stor gennemgang 10. dec. 2026

Niels, efter den lette gennemgang samme aften: "Jeg tror egentlig godt den her animation
kan bruge en større gennemgang". Han valgte fire faner. Alt er bygget om på opgavemotoren;
glassene, formlerne og ChatGPT-figurerne er de samme modeller som før.

* **Fire faner** (før to): Vand og heptan, Polære grupper, Tommelfingerreglen og Highscore.
* **Kemichael er væk**, også påskeægget og rundvisningen. Hjælpen er kortets Giv et hint.
* **Bogens ord** (R28): en polær gruppe har et oxygenatom, og der skal 4 carbonatomer til at
  ophæve virkningen af én polær gruppe. Urinstof (NH₂) er taget ud, fordi bogen kun kalder
  grupper med oxygen for polære grupper. Glucose tegnes i den åbne kæde, og C=O tæller som en
  polær gruppe.
* **Mere væske i glassene:** 6 mL opløsningsmiddel og 2 mL pr. pipette (før 5 og 1), så
  lagene kan ses.
* **Nyt reagensglas** fra ChatGPT (R27) med tydeligere kanter. Stativet er beholdt, fordi det
  nye var næsten magen til.
* **Slutfejring** (R30), **Nulstil alt** (R31) og **Fri leg** på fane 1.
* Overlap: glycerol og tommelfingerreglen findes også i `alkoholer_og_syrer` fane 3, fordi bogens
  afsnit 4.5 selv bruger reglen (Niels: "Det er vel fint"). Zigzagformlers fane Opløselighed var
  samme spørgsmål uden for sit afsnit (4.2) og er taget ud samme aften.

## Hvad viser den

Scenen: til venstre et stativ med et glas vand og et glas heptan. Ved hvert glas står
navnet og under det *polært* eller *upolært* (et "?", til eleven har svaret). I midten
prøveglasset med stoffet og en pipette (væsker) eller spatel (faste stoffer). Et klik
på et glas sender pipetten derover; den drypper, og glasset rystes af sig selv.
Resultatet står ved glasset (ét lag, to lag, opløst, opløses ikke). Til højre kortet
med stoffets navn og strukturformel og linjerne Polære grupper, Carbonatomer og
Carbonatomer pr. polær gruppe, der kommer frem én ad gangen (R13).

**Fane 1, Vand og heptan** (`#vand`, også `#forsoeg`). Fuldt stilladseret, kun valg
mellem tre svar (R12), 11 spørgsmål.

1. *Heptan i vand:* tilsæt heptan, blandes de, hvilken væske ligger øverst.
2. *Vandmolekylet:* hvilket atom er δ−, er vand polært (mærket flyver til glasset).
3. *Heptanmolekylet:* er C−H-bindingen polær, er heptan polært, hvorfor blandes de ikke.
4. *Glycerol:* tilsæt i begge glas, hvad blandes det med, hvad har glycerol og vand tilfælles.
5. *Diiod:* tilsæt, hvad opløses det i, hvad har diiod og heptan tilfælles.

**Fri leg** (knap i opgavelinjen): vælg et af tolv stoffer på kortet, og klik på glassene.

**Fane 2, Polære grupper** (`#grupper`). Forsøget først, så grupperne og tallene.
Hexan-1-ol (klik på den polære gruppe, tæl carbonatomerne, regn pr. polær gruppe),
glucose (tæl grupperne; C=O tæller med) og citronsyre (klik på alle fire grupper).
Et klik på C eller H blinker og forklarer, at de hører til carbonkæden.

**Fane 3, Tommelfingerreglen** (`#regel`). Tallet og forudsigelsen først, så viser
forsøget svaret: methanol, pentan-1-ol, ethan-1,2-diol og hexansyre.
**Udfordring** (frivillig): hvor mange carbonatomer kan en alkohol med to OH-grupper
højst have og være polær? Svaret 7 (3,5 pr. gruppe) testes med heptan-1,7-diol.

**Fane 4, Highscore** (`#spil`, også `#gaet`). Ti stoffer; klik på det glas, stoffet
blandes med. Spil på tid (listen `vand_eller_heptan`, rekorden i
`nk-rekord-vand_eller_heptan`) og Øv uden tid (R26).

Når de tre første faner er klaret, kommer slutfejringen "Det kan du nu" med fire punkter.
Teori (knappen i toplinjen) har blandbarhed og densitet, polære grupper og
tommelfingerreglen med et eksempel. Genveje: <kbd>1</kbd>-<kbd>4</kbd> faner,
<kbd>T</kbd> teori, <kbd>R</kbd> start forfra.

## Modellen

`js/glas.js`. Et glas har 6 mL opløsningsmiddel; en portion er 2 mL (en pipette)
eller en spatelspids, højst tre. Hvem der blandes med hvad, står kun ét sted:
`blandes` i `js/data.js`. Resten følger af det og af massefylden:

* **Væske, der blandes:** ligger først for sig med schlieren (over eller under
  efter massefylden) og bliver til ét lag, når glasset rystes.
* **Væske, der ikke blandes:** to lag, det tungeste nederst. En rystning giver en
  emulsion, der skiller sig ad igen på 1 til 2 sekunder.
* **Fast stof, der opløses:** kornene forsvinder, mens glasset rystes.
* **Fast stof, der ikke opløses:** kornene hvirvler op og lægger sig igen.
* **Diiod** farver heptan violet og vand kun svagt brunt.

`js/molekyle.js` læser strukturformlerne, som står tegnet som tekst i
`js/data.js`, og finder de polære grupper. Selvtesten kontrollerer sumformlen og
valensen af hvert atom.

### Tallene og kilderne

Massefylde ved 20 °C (Databogen): vand 0,998; heptan 0,684; glycerol 1,261;
hexan-1-ol 0,814; methanol 0,792; methansyre 1,22; ethan-1,2-diol 1,113;
pentan-1-ol 0,815; octan-1-ol 0,826; hexansyre 0,929 g/mL.

Opløselighed i vand ved stuetemperatur (CRC Handbook): hexan-1-ol ca. 6 g/L,
pentan-1-ol ca. 22 g/L, octan-1-ol ca. 0,5 g/L, hexansyre ca. 10 g/L, iod ca.
0,3 g/L. Glucose og citronsyre over 900 g/L. Methanol, methansyre,
ethan-1,2-diol og glycerol blandes med vand i alle forhold. I forsøget er der
2 mL i 6 mL, så de tungtopløselige giver to lag.

Heptan: methanol, methansyre, ethan-1,2-diol, glycerol og vand blandes ikke med
heptan ved stuetemperatur (methanol og heptan har to lag op til ca. 50 °C).
Hexan-1-ol, pentan-1-ol, octan-1-ol og hexansyre blandes med heptan. Iod
opløses i heptan med violet farve. Glucose og citronsyre opløses ikke.

Svarene passer med tommelfingerreglen i bogens afsnit 3.4 (under 4 carbonatomer pr.
polær gruppe giver vand, over 4 heptan), og intet stof ligger på grænsen. Selvtesten
kontrollerer det.


### Forenklinger, valgt med vilje

* Tungtopløselige stoffer (hexan-1-ol, diiod i vand) vises som ikke opløst. Den
  smule, der opløses, ses kun som diiods svage skær.
* Rumfanget trækker sig ikke sammen, når to væsker blandes.
* Glasset er tegnet bredere end et rigtigt reagensglas, så lagene kan ses.
* Glucose er tegnet i den åbne kæde, ikke som ring. C=O tæller som én polær gruppe.
* Carbonatomer tæller alle C-atomer, også C'et i COOH og C=O.
* Emulsionen skiller sig hurtigere ad end i et rigtigt glas, så man ikke skal vente.

## Figurerne

### Figurrunde 4. dec. 2026

Brugerens ønske: "Her kan reagensglas-stativet godt upgraderes lidt." Stativet,
de to reagensglas, prøveglasset (et lille bægerglas), pipetten og spatlen er nu
detaljerede ChatGPT-figurer (R27) i `bil/` (WebP med gennemsigtig baggrund).
SVG'erne i `sprites/` tegnes kun, indtil billederne er hentet. Væskerne, kornene,
dråberne, etiketten på prøveglasset og væsken i pipetten tegnes stadig af koden.
Bordet, fliserne og kortet med formlen er ikke ændret.

Prompterne, ChatGPT's originaler og `vaerktoej/proces.py`, der skærer og måler
billederne, ligger i `~/NK_Undervisning/animationsforslag/sc3.5-figurer/`.

`NK.Sprites.tegn` tegner billedet i stedet for SVG'en med samme navn. Pladsen står i
`BIL_MAAL` i `js/sprites.js` i SVG'ens enheder (x, y, b, h), så det, koden tegner, passer:

* **Reagensglasset:** indersiden x 9-51 og bunden inderst y 351 som i `js/glas.js`.
  Fra 10. dec. går glasset fra x -2,4 til 61,3 og ned til y 357,2 (se nedenfor).
* **Stativet:** hullernes midte i x 70 og 170, foden på bordet i y 230, og skålene i
  foden i y 211,2 lige under glassenes bund. `stativ_forkant.webp` er pladen foran
  hullerne med hullerne skåret ud; den tegnes oven på glassene, så de står i hullerne.
* **Pipetten:** spidsen i (15, 170). `ind` er glassets inderside, hvor
  koden i `js/scene.js` tegner væsken med stoffets farve.
* **Spatlen:** skeens midte i (16, 12), hvor kornene tegnes.
* **Prøveglasset:** indersiden x 11-79 og bunden inderst y 103. Etiketten tegnes af
  `T.proeveglas` i `js/tegning.js` på samme sted som før (x 15-75, y 52-80).

### Reagensglasset 10. dec. 2026

Ved den store gennemgang lavede ChatGPT to nye reagensglas og et nyt stativ (R27);
prompterne og billederne ligger i
`~/NK_Undervisning/animationsforslag/vand_eller_heptan-figurer-10dec/`. Reagensglas b er
valgt (tydeligere kanter mod fliserne) og skåret med det gamle `proces.py`
(`reagensglas=...`). Stativet er det gamle: det nye var næsten magen til, og
`proces.py` har det gamle stativs fod målt ind. Fordi glasset er lidt længere forneden,
er stativets fod gjort 20 pixels lavere (før 13), så skålene står under glassene.

## Filer

```
index.html             toplinje, fire faner og teori
css/stil.css           scenens eget udseende; kortet kommer fra ../faelles/
bil/                   ChatGPT-figurerne; pladsen står i BIL_MAAL i js/sprites.js
sprites/               SVG-reserverne, til billederne er hentet
js/kerne.js            NK-navnerum og tekst
js/data.js             stofferne, formlerne som tekst, D.SPIL, D.FRI, V_OPL, V_PORTION
js/sprites.js          indlæser sprites og bil/; målene står i MAAL og BIL_MAAL
js/molekyle.js         læser og tegner strukturformlerne, finder de polære grupper
js/glas.js             reagensglasset: modellen og tegningen af indholdet
js/tegning.js          rummet, bordet, prøveglasset og mærkaterne
js/scene.js            NK.SimVH: scenen på alle fire faner (glas, pipette, kort, fri leg, spil)
js/opgaver.js          opgaverne på de fire faner (D.OPG_VAND, OPG_GRUPPER, OPG_REGEL, SPIL_OPG)
js/app.js              fanerne, gemt fremgang (nk-vh-*4), slutfejringen og genvejene
_selvtest.html         udviklerværktøj, indgår ikke i animationen
```

Fælles filer: `../faelles/opgavemotor.js` og `.css`, `highscore.js`, `papirkort.css`,
`teori.css`, `rolig.js` og `skala.js`.

## At rette i den

* **Et nyt stof** er ét objekt i `D.STOFFER` i `js/data.js`: navn, formel, sumformel,
  tilstand, massefylde (`rho`), `blandes` og strukturformlen som tekst. Læg id'et i
  `D.FRI` og evt. `D.SPIL`. Vælg kun stoffer med et entydigt svar (ikke netop 4
  carbonatomer pr. polær gruppe).
* **En opgave** er et objekt i `js/opgaver.js`. Hjælperne `tilsaetBegge`, `prTrin`,
  `polTrin` og `blandTrin` laver de trin, der går igen.
* **Tempoet** i glassene står i `js/glas.js`.

## Selvtesten

`_selvtest.html` (kør `node .claude/spoergsmaal-og-start/selvtest.mjs vand_eller_heptan`
fra roden af hjemmesiden). 157 påstande i ti afsnit: kemien (sumformler, valens, polære
grupper, tommelfingerreglen giver samme svar som forsøget for alle stoffer), sproget og
spørgsmålsloftet, alle opgaver løst, forkerte svar, hint og Vis svaret, at glas og linjer
først kommer frem i deres trin (R13), fri leg, highscoren, tallene på kortet, kortets
højde i 1229 × 552, 1536 × 690, 1920 × 1080 og 1024 × 460, fællestesten NK_T28 og
ødelagt gemt fremgang. ALT OK 10. dec. 2026.

## I menuen

I panelet som C3 nr. 3.4 (`animationer/panel/menu.js`). Den gamle c3.5 ligger i
`kemi-c-filer/arkiv/c3.5_eksperiment_blandbarhed_oldversion.html`. Modulplanen til
kapitel 3 linker til `#forsoeg` og `#gaet`, som sendes til fane 1 og 4.

## Historien

Det, der står herunder, beskriver den udgave, der blev afløst 10. dec. 2026 (to faner,
Kemichael, skemaet og gættelegen). Det står her for at gemme Niels' ønsker.

### Bestillingen

Skrevet, før der blev skrevet kode (se "Bestillingen, før der skrives kode" i
`../README.md`). Brugerens ønske (25. september 2026): c3.5 skal være en
superanimation, ikke rigtig en superlab-animation, men det må gerne være lidt
tydeligt, at det er et forsøg.

1. **Pointen:** polære grupper (OH, COOH, C=O, NH₂) trækker et stof mod vand, og
   carbonkæden trækker det mod heptan; forholdet mellem dem afgør, hvad stoffet
   blandes med. Forsøget i reagensglasset viser det: ét lag eller to.
2. **Afløser c3.5, og det her kommer med:** molekylerne (vand, heptan, urinstof,
   hexan-1-ol, glucose, glycerol, citronsyre), klikket på de polære grupper med
   den blå boble, søjlen med C-atomer mod de fundne polære grupper, at man
   trækker stoffet ned i vand eller heptan (den gamle sagde rensebenzin), og
   point. Det, den gamle gjorde godt visuelt: stort molekyle, tydelig boble om
   grupperne, to væsker side om side.
   **Det, der rettes:** der skete intet i væsken (kun en besked om rigtigt eller
   forkert); man måtte ikke prøve, før alle grupper var fundet; atomerne var grå
   kugler uden H, ikke strukturformler som i bogen; sorbinsyre er taget ud (den
   opløses kun lidt i begge, så forsøget kan ikke vise pointen).
3. **Naboerne, der ejer resten:** `sc3.3` ejer elektronegativitet og polære
   bindinger. `sc3.4` ejer bassinet med molekylerne som kugler (partikelniveauet,
   tætheden og rækkefølgen af lagene med vand, ethanol og olie). `sc4.2` fane 5
   (den gamle 6.5) ejer reglen "C-atomer pr. polær gruppe mod 4", de store
   molekyler og svaret "begge". Her er derfor kun små stoffer med et entydigt
   svar; ethanol, propanol og butanol er med vilje ikke med.
4. **Loftet:** 14 stoffer (8 i forsøget, 6 nye i gættelegen). 2 faner. På scenen
   1 stativ med 2 reagensglas, 1 prøveglas med pipette eller spatel og 1 kort
   med formlen. Stativet og glassene er med efter brugerens ønske om, at det må
   ligne et forsøg; resten af stoplisten er holdt ude: ingen flasker, man
   hælder med, intet affaldsglas, ingen uheld, intet forløb trin for trin.
5. **Layoutet:** toplinje, scene og panel. Scenen er bordet med hvide fliser bag
   glassene (så lagene kan ses) og kortet med formlen på væggen. Panelet har
   skemaet (fane 1) eller svaret, runden og de sorterede stoffer (fane 2).

**Rettelse 22. okt. 2026.** Brugerens ønske: "inddrage lidt mere teori ... starte
med at forklare at vand er polært og heptan er upolært. Disse prædikater må gerne
komme ind på tegningen. Herfra skal man tilsætte stofferne. Lad være med at tilsætte
heptan. Det giver ikke mening, når det er opløsningsmidlet." Vand og heptan er taget
ud af stofferne (de er opløsningsmidlerne), og over hvert glas står navnet og
mærket *polært* eller *upolært*. Det første teorikort (HTML) er afløst 23. okt.

**Rettelse 23. okt. 2026.** Brugerens ønske: "Det er bare måden man bliver quizzet
på. Undgå at teksten står helt oppe i højre hjørne, men flyt teksten ind, så det får
bedre blikfang ... rart, hvis man selv skulle svare på flere ting eller markere
polære grupper. Helt fra start må man gerne starte med, at man selv skal angive at
vand er polært." Sådan blev det:

* Alt, eleven læser og svarer, står i en tekstboks på kortet med formlen midt i
  scenen (`js/tekstboks.js`): spørgsmålet, svarknapperne, én knap (Giv hint →
  Vis svaret → Næste) og en linje med forsøget, hint, fejl og ros. Spørgekortet i
  panelet og linjen nederst i scenen er væk.
* Fane 1 begynder med tre spørgsmål: er vand polært (vandmolekylet med δ− og δ+),
  er heptan polært, og hvad blandes et polært stof med. Et rigtigt svar sætter
  mærket på glasset. For hvert stof: test i begge glas → polært eller upolært? →
  klik på de polære grupper (iod: knappen Ingen polære grupper).
* Fane 2: find de polære grupper → polært eller upolært? → test svaret ved at
  trække pipetten ned i det glas, svaret passer til. Forsøget afgør, om svaret var
  rigtigt. Sorteret hedder nu Polære og Upolære.

### Let gennemgang 10. dec. 2026 (afløst samme aften)

Efter REGELSAET.md (let gennemgang, ingen ombygning; faner, forsøget og
påskeægget er uændrede). Niels: "Du må også gerne lave en gennemgang af denne
animation", efter at `blandbarhed` kom i fryseren, og bogens links til den nu
går hertil.

* **Præsentationen er taget ud** (R25): tilbuddet Start præsentation, `D.INTRO_*`,
  `NK.Praesentation` og genvejen K. Kemichael kommer stadig, når skemaet er fuldt,
  når en runde er god, og ved påskeægget.
* **Spørgsmålet og handlingen står stort** (R6, `body.stort`): spørgsmålet på sin
  egen linje, og "Test glycerol i begge glas." og "Klik på de polære grupper i …"
  står stort og halvfedt (`NK.Tekstboks.stor`). Et rigtigt svar giver det store
  grønne **✓ Rigtigt** (R10, `medMaerke` i `js/tekstboks.js`).
* **Bogens ord** (R7, afsnit 3.4): forklaringen til hvert stof bruger
  tommelfingerreglen ("Molekylet har én OH-gruppe og seks carbonatomer, så der er
  flere end 4 carbonatomer pr. polær gruppe") i stedet for "carbonkæden vinder",
  hintet på fane 2 siger "Der skal 4 carbonatomer til at ophæve virkningen af én
  polær gruppe", og teorien nævner ikke hydrogenbindinger, som C-bogen ikke har.
  NH₂ tæller stadig som polær gruppe (urinstof), selv om bogen kun nævner grupper
  med oxygen.
* **skala.js** (`data-h="690"`): siden skaleres ned på små skærme som 1229 × 552.
  Lærredet, musen og rundvisningen regner med `NK_SKALA`, og `kortZone` er 162
  (lave skærme) og 180 px, fordi det store spørgsmål gør kortet højere.
* Selvtesten tester ikke længere præsentationen, men at den er væk, at K intet gør,
  at ✓ Rigtigt og den store handling står, og at der ikke står hydrogenbinding
  eller "vinder". ALT OK.

