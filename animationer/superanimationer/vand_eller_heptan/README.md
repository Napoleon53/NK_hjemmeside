# sc3.5: Vand eller heptan

Superanimation, der afløser `animationer/kemi-c-filer/c3.5_eksperiment_blandbarhed.html`
("Gæt polaritet"). I menuen fra 26. sept. 2026.

## Bestillingen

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

## Hvad viser den

Åbn **`index.html`**. Mappen er selvstændig bortset fra `../../v2/kemichael/` og
de fælles filer i `../kemichael/`, som Kemichael hentes fra. Ingen `fetch` og ingen moduler, så den virker fra harddisken.

**Fane 1, Forsøget** (`#forsoeg`). Et glas vand og et glas heptan i et stativ.
Først tre spørgsmål på kortet (D.START i `js/data.js`); prøveglasset er ikke
fremme, og skemaet er dæmpet. Et rigtigt svar sætter *polært* eller *upolært* over
glasset. Så stofferne, ét ad gangen: eleven trækker pipetten (væsker) eller
spatlen (faste stoffer) ned i et glas og klikker på glasset for at ryste det (et
klik på et tomt glas er det samme som at trække pipetten derhen). Når glasset har
lagt sig, står iagttagelsen ved glasset og i skemaet: ét lag, to lag (med navnene
på lagene), opløst eller opløses ikke. Når begge glas er testet, spørger kortet:
er stoffet polært eller upolært? Et rigtigt svar skrives i skemaet. Til sidst
klikker eleven på de polære grupper; når alle er fundet, viser formlen polære
grupper blå og carbonkæden gul. Næste går til næste stof, der ikke er færdigt.
Seks stoffer, 12 felter. Skemaet er også valget af stof. Start forfra begynder
med vand igen.

**Fane 2, Gæt polaritet** (`#gaet`). Den gamle c3.5 med forsøget som facit. Et
stof ad gangen: eleven klikker på de polære grupper (blå boble; et klik på C eller
H blinker gråt), og søjlen stiller C-atomerne op mod de fundne grupper. Når alle
er fundet, spørger kortet: polært eller upolært? Svaret testes ved at trække
pipetten ned i det glas, et stof med den polaritet blandes med; et glas, der ikke
passer til svaret, giver en forklaring. Glasset rystes af sig selv, og når det har
lagt sig, er svaret afgjort. Derefter testes det andet glas også, og formlen viser
facit. En runde er ti stoffer, fem af hver slags; de seks nye er altid med. Knappen:
Giv hint (markerer alle polære grupper og siger tommelfingerreglen), Vis svaret,
Næste stof. Rekorden huskes.

**Kortet med formlen og papirkortet.** Kortet på væggen har navnet foroven og
formlen, på fane 2 også søjlen (den viger, når der ikke er plads). Spørgsmålene
og svarene står på papirkortet øverst i scenen (se "Papirkortet" nedenfor).
Bliver formlen for lille på et bredt layout, bruges det smalle med kortet
foroven (`beregnLayout` og `kortDele` i `js/bord.js`).

### Papirkortet (6. nov. 2026)

Opgaven, spørgsmålet, svarknapperne, hint, fejl og forklaring står på ét lyst
papirkort øverst i midten af scenen på begge faner (`../faelles/papirkort.css`
og `papirkort.js`; delene styres af `js/tekstboks.js`). Tekstboksen under
formlen og linjen nederst er væk, og alt på tegningen begynder under
`kortZone()` i `js/bord.js` (166 px, 140 px på lave skærme, mere på smalle).

* **Indsend svar** er hovedknappen. Et klik på Polært, Upolært, Vand, Heptan
  eller Ingen polære grupper vælger kun svaret, og Indsend svar er grå, til der
  er valgt noget. De polære grupper markeres i formlen (et nyt klik fjerner
  markeringen) og bedømmes først ved Indsend svar; mangler der grupper, siger
  kortet hvor mange, i rødt. Enter er Indsend svar eller Næste, og ← → vælger
  kun på fane 2.
* **Giv et hint** er den stille knap med gul kant: hint, derefter Vis svaret.
* **Efter et rigtigt svar** bliver kortet på spørgsmålet: det valgte svar er
  grønt, forklaringen står under svarene, og Næste (Test stofferne, Næste stof,
  Se resultatet) står, hvor Indsend svar stod. Det næste spørgsmål har ingen ros.
* Et klik på glassene eller prøven under et spørgsmål tilsætter intet, og
  kortet blinker blødt.
* **Start forfra** (fane 1) og **Ny runde** (fane 2) ligger i panelet, aldrig på
  kortet. Etiketten ("Spørgsmål 1 af 3", "Stof 1 af 10") er kortets chip.
* Rundvisningen peger på papirkortet og nævner
  Indsend svar og Giv et hint.

Molekylenavne (6. nov. 2026): stoffet I₂ hedder **diiod** i skemaet, på
etiketten og i alle tekster om stoffet ("Diiod opløses i heptan"). "Oxygen
trækker elektronerne til sig" og "Heptan består kun af carbon og hydrogen"
handler om grundstofferne og bliver.

**Kemichael** præsenterer ikke længere fanerne (taget ud ved den lette gennemgang 10. dec. 2026, se nedenfor).
Han kommer kun ind af sig selv, når en hel fane er klaret, eller ved
påskeægget (brugerens regel 4. nov. 2026): når skemaet er fuldt, én gang pr.
browser ("Du har udført alle tolv forsøg uden at knuse et eneste glas. Det
skriver jeg ned."), én gang pr. besøg, når en runde på fane 2 er slut med
mindst otte rigtige ("Du har gættet rigtigt på de fleste stoffer, så forsøget
havde ikke meget at tilføje.", ved ti rigtige "Du har ti rigtige ud af ti.
Glassene kunne være blevet stående i skabet." og ved en ny rekord "Det er en ny
rekord. Den skriver jeg ikke på tavlen."), og ved påskeægget, når et færdigt
glas rystes seks gange mere ("Glassets indhold er allerede blandet. Det bliver
ikke mere blandet af, at du ryster glasset igen." eller "Stofferne i glasset
blandes ikke, uanset hvor meget du ryster glasset. Det har jeg selv prøvet."). Rosen
efter en svag runde er fjernet.

**Teori** og **?** (rundvisningen) ligger i toplinjen.

Genveje: <kbd>1</kbd> <kbd>2</kbd> faner · <kbd>↑</kbd> <kbd>↓</kbd> stof og
<kbd>mellemrum</kbd> ryst (fane 1) · <kbd>←</kbd> polært eller vandglasset,
<kbd>→</kbd> upolært eller heptanglasset (fane 2) · <kbd>Enter</kbd> Indsend svar eller Næste · <kbd>R</kbd> nye glas eller ny runde ·
<kbd>T</kbd> teori · <kbd>H</kbd> rundvisning · <kbd>Esc</kbd> luk.

### Taget med og nyt

Fra den gamle: de syv molekyler (sorbinsyre taget ud), klikket på de polære
grupper med den blå boble og det grå svar på C og H, søjlen med C-atomer og
polære grupper, at man trækker stoffet ned i vand eller heptan, og point.

Nyt: forsøget i reagensglas, der er facit; strukturformler med alle atomer som i
bogen; iod og seks nye stoffer; skemaet; runden med rekord og de sorterede
stoffer; Kemichael, rundvisningen og teorien.

## Modellen

`js/glas.js`. Et glas har 5 mL opløsningsmiddel; en portion er 1 mL (en pipette)
eller en spatelspids, højst tre. Hvem der blandes med hvad, står kun ét sted:
`blandes` i `js/data.js`. Resten følger af det og af massefylden:

* **Væske, der blandes:** ligger først for sig med schlieren (over eller under
  efter massefylden) og bliver til ét lag, når glasset rystes.
* **Væske, der ikke blandes:** to lag, det tungeste nederst. En rystning giver en
  emulsion, der skiller sig ad igen på 1 til 2 sekunder.
* **Fast stof, der opløses:** kornene forsvinder, mens glasset rystes; én rystning
  opløser ca. én spatelspids, så tre kræver flere rystninger.
* **Fast stof, der ikke opløses:** kornene hvirvler op og lægger sig igen.
* **Iod** farver heptan violet og vand kun svagt brunt.

Resultatet kommer først, når glasset er rystet og har lagt sig.

`js/molekyle.js` læser strukturformlerne, som står tegnet som tekst i
`js/data.js`, og finder de polære grupper: COOH (med C'et), OH, H₂O, C=O og NH₂.
Selvtesten kontrollerer sumformlen og valensen af hvert atom.

### Tallene og kilderne

Massefylde ved 20 °C (Databogen): vand 0,998; heptan 0,684; glycerol 1,261;
hexan-1-ol 0,814; methanol 0,792; methansyre 1,22; ethan-1,2-diol 1,113;
pentan-1-ol 0,815; octan-1-ol 0,826; hexansyre 0,929 g/mL.

Opløselighed i vand ved stuetemperatur (CRC Handbook): hexan-1-ol ca. 6 g/L,
pentan-1-ol ca. 22 g/L, octan-1-ol ca. 0,5 g/L, hexansyre ca. 10 g/L, iod ca.
0,3 g/L. Glucose, urinstof og citronsyre over 900 g/L. Methanol, methansyre,
ethan-1,2-diol og glycerol blandes med vand i alle forhold. I forsøget er der
1 mL i 5 mL, så de tungtopløselige giver to lag.

Heptan: methanol, methansyre, ethan-1,2-diol, glycerol og vand blandes ikke med
heptan ved stuetemperatur (methanol og heptan har to lag op til ca. 50 °C).
Hexan-1-ol, pentan-1-ol, octan-1-ol og hexansyre blandes med heptan. Iod
opløses i heptan med violet farve. Glucose, urinstof og citronsyre opløses ikke.

Svarene passer med reglen i `sc4.2` fane 5 (C-atomer pr. polær gruppe under 4
giver vand, over 4 heptan), og intet stof ligger på grænsen. Selvtesten
kontrollerer det.

### Forenklinger, valgt med vilje

* Tungtopløselige stoffer (hexan-1-ol, iod i vand) vises som ikke opløst. Den
  smule, der opløses, ses kun som iodens svage skær.
* Rumfanget trækker sig ikke sammen, når to væsker blandes.
* Glasset er tegnet bredere end et rigtigt reagensglas, så lagene kan ses.
* Glucose er tegnet i den åbne kæde, ikke som ring. C=O tæller som én polær gruppe.
* I søjlen tæller alle C-atomer, også C'et i COOH og C=O.
* Emulsionen skiller sig hurtigere ad end i et rigtigt glas, så man ikke skal vente.

## Figurrunde 4. dec. 2026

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
  Væggen er tykkere end før, så glasset går fra x 0,7 til 56,2 og ned til y 355,7.
* **Stativet:** hullernes midte i x 70 og 170, foden på bordet i y 230, og skålene i
  foden i y 209,7 lige under glassenes bund. `stativ_forkant.webp` er pladen foran
  hullerne med hullerne skåret ud; den tegnes oven på glassene, så de står i hullerne.
* **Pipetten:** spidsen i (15, 170). `ind` er glassets inderside, hvor
  `tegnPipVaeske` i `js/bord.js` tegner væsken med stoffets farve.
* **Spatlen:** skeens midte i (16, 12), hvor kornene tegnes.
* **Prøveglasset:** indersiden x 11-79 og bunden inderst y 103. Etiketten tegnes af
  `T.proeveglas` i `js/tegning.js` på samme sted som før (x 15-75, y 52-80).

Selvtesten har seks nye påstande: billederne er hentet, pladserne passer med
væsken og stativet, og scenen tegner billederne (spatlen kun ved faste stoffer).

## Let gennemgang 10. dec. 2026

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

## Filer

```
index.html             toplinje, to faner, teori og rundvisning
css/stil.css           alt udseende (fælles del som sc5.2). NB: decimaltal med PUNKTUM i CSS
bil/                   ChatGPT-figurerne (figurrunde 4. dec. 2026); pladsen står i BIL_MAAL i js/sprites.js
sprites/reagensglas.svg    glasset; indholdet tegnes bag det (reserve for bil/)
sprites/stativ.svg         stativet bag glassene
sprites/stativ_forkant.svg pladens forkant, tegnes oven på glassene
sprites/pipette.svg        pasteurpipette med gummisut
sprites/spatel.svg         spatel til de faste stoffer
sprites/proeveglas.svg     glasset med stoffet og etiketten
js/kerne.js            NK-navnerum, lærred, tekst (samme som sc5.2)
js/data.js             stofferne, deres formler som tekst, replikkerne
js/sprites.js          indlæser sprites og bil/; målene står i MAAL og BIL_MAAL
js/molekyle.js         læser og tegner strukturformlerne, finder de polære grupper
js/glas.js             reagensglasset: modellen og tegningen af indholdet
js/tegning.js          rummet, bordet, kortet, søjlen, prøveglasset, mærkaterne
js/tekstboks.js        spørgsmålet, svarene og knappen på kortet i scenen
js/bord.js             scenen, begge faner deler: layout, pipetten, musen
js/sim_forsoeg.js      fane 1: skemaet og linjen under scenen
js/sim_gaet.js         fane 2: grupperne, polært/upolært og forsøget som facit
js/laerer.js           Kemichael (kun når en fane er klaret og ved påskeægget)
js/rundvisning.js      rundvisningen bag ?
js/app.js              faneskift, genveje og tegneløkken
_selvtest.html         udviklerværktøj, indgår ikke i animationen
```

## At rette i den

* **Et nyt stof** er ét objekt i `D.STOFFER` i `js/data.js`: navn, formel,
  sumformel, tilstand, massefylde, `blandes` og strukturformlen som tekst. Læg
  id'et i `D.FORSOEG` (fane 1) eller `D.GAET_NYE` (fane 2), og ret tallene i
  selvtesten. Vælg kun stoffer med et entydigt svar.
* **Replikkerne** står nederst i `js/data.js`, teorikortets tekster i `D.TEORI`
  og konklusionen i `D.konklusion` samme sted.
* **Tempoet** i glassene (rystning, emulsion, opløsning) står i `js/glas.js`.

## Selvtesten

`_selvtest.html` åbner `index.html` i en iframe og kontrollerer strukturformlerne
(sumformel, valens, afstand), de polære grupper og C-atomerne, reglen fra
nabo-animationen, alle 28 forsøg (rigtigt glas, lagenes rækkefølge, tempo),
spørgsmålene om vand og heptan (svar, hint, Vis svaret, mærkerne på glassene), fane 1
med musen, polært/upolært, de polære grupper og alle seks stoffer, fane 2 med musen,
gruppen, svaret, glasset, der ikke passer, hintet og en hel runde, at
Kemichael kun kommer ind af sig selv, når en hel fane er klaret, eller ved
påskeægget, præsentationen på begge faner (den fælles test
`NK.Praesentation.selvtest`), sproget (hver tekst nævner selv stoffet) og
layoutet fra 390 × 844 (og 520 × 480) til 1500 × 900. Papirkortet: det står i
scenen øverst i midten, ikke i panelet, der er ingen linje nederst, Indsend svar
er grå uden valg, et valg og markerede grupper bedømmes ikke af sig selv, et
rigtigt svar bliver på spørgsmålet med Næste i samme række, rosen står ikke
under det næste spørgsmål, Start forfra og Ny runde står ikke på kortet, og
kortet holder sig i `kortZone()` med de længste tekster uden at dække formlen,
glassene eller prøven (også ved 1400 × 860 og 1280 × 640). ALT OK 6. nov. 2026. Chrome kræver `--allow-file-access-from-files` eller
en lokal server.

## I menuen

I menuen fra 26. sept. 2026 som c3.5 i `kemi-c-filer/samling_c3.html` og i
`samling_NV.html`. Den gamle ligger i
`kemi-c-filer/arkiv/c3.5_eksperiment_blandbarhed_oldversion.html`.
