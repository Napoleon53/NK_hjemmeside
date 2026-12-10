# sc3.4: Blandbarhed

> **I fryseren fra 10. dec. 2026.** Taget ud af animationspanelet og NV-panelet. Niels: "Jeg synes stadig at quizzen er lidt invasive.. jeg ville måske gerne have at det var en, som man nemmere kunne fravælge.. lige nu virker animationen bare ikke særligt godt for mig.. Måske kan vi lige tage den ud indtil videre.. kan man putte den i en fryser?" Mappen er urørt og kan ses med `index.html?alene`. Links til den viser Vand eller heptan (`GAMMEL` i `../../panel/panel.js`). Tages den frem igen: fjern `//` foran linjen i `../../panel/menu.js`, linjen `'blandbarhed'` i `GAMMEL` (og sæt `'c3.4'` tilbage til `'blandbarhed'`), kommentaren om knappen i `../../samling_NV.html`, og kør `node animationer/panel/lav_korte_links.js`. Den står bagerst i køen i `../REGELSAET.md`.

Superanimation, der afløser `animationer/kemi-c-filer/c3.4_molekyler_blandbarhed.html`.
I menuen fra 26. sept. 2026.

## Bestillingen

Skrevet, før der blev skrevet kode (se "Bestillingen, før der skrives kode" i
`../README.md`). Den kasserede `../blandbarhed_inaktiv/` voksede fra
emnet; denne er bygget tæt på den gamle c3.4.

1. **Pointen:** polariteten afgør, om der bliver ét lag eller to, og tætheden
   afgør kun rækkefølgen. Rystning og varme ændrer ikke på det.
2. **Afløser c3.4, og det her kommer med:** bassinet med molekylerne som kugler,
   der fylder næsten hele billedet; vand, ethanol og olie i de samme farver (blå,
   lilla, gul); knapperne, der hælder dem i; Ryst; temperaturskyderen fra 20 til
   120 °C med 78 og 100 °C markeret; køling foroven, så dampen falder tilbage;
   Tøm; quizzen med fem spørgsmål. Det, den gamle gjorde godt visuelt: stor
   scene, tydelige farver, damp, der stiger op og falder tilbage.
   **Det, der rettes:** der var for få kugler, og de fyldte aldrig bassinet,
   især når man zoomede ud; blandbarheden var tvunget frem (rystningen flyttede
   kuglerne), og olien lå altid øverst, også på ethanol, som er lettere.
3. **Naboerne:** `c3.3` ejer elektronegativitet og polære bindinger. `c3.5` ejer
   forsøget med stoffer i vand og heptan. Destillation er et andet emne; her er
   kun iagttagelsen fra den gamle, at ethanol koger før vand, og (fra 27. sept.
   2026, brugerens ønske) at man ikke kan adskille vand og ethanol helt ved at
   destillere. Der er ingen opgaver om destillation.
4. **Loftet:** 3 stoffer. 1 scene, ingen faner. På scenen 1 bassin med 1 køler,
   1 forlag og 1 lille glas; højst 1320 kugler i bassinet og 462 i forlaget plus
   dampen. 6 opgaver og 5 quizspørgsmål. Ingen flasker, man hælder med musen,
   intet stativ, intet affaldsglas, ingen uheld.
5. **Layoutet:** toplinje, scene og panel. Bassinet er stjernen og fylder
   scenen; det lille glas står i hjørnet og viser det, øjet ser. Panelet har
   knapperne, der hælder i, rystning og temperatur, og opgavekortet.

## Hvad viser den

Åbn **`index.html`**. Mappen er selvstændig bortset fra `../../v2/kemichael/`, som
Kemichael hentes fra. Ingen `fetch` og ingen moduler, så den virker fra harddisken.

* **Bassinet** er et glas væske, forstørret, så molekylerne ses. Hver kugle er et
  molekyle, og væsken er altid tæt: tre portioner fylder ni rækker, elleve
  portioner fylder bassinet (1320 kugler), og mere løber over kanten. Det er det
  samme, hvor stort vinduet er. Bassinet starter med to portioner vand. Musen over en kugle viser, hvad den er ("Ethanol,
  C₂H₅OH, polær"). Træk i bassinet for at ryste det.
* **Låget** har to halse: en tragt med hane, som der hældes i (hanen står
  lodret, mens der hældes), og en hals, som køleren sidder på.
* **Køleren** er en tilbagesvaler: en lille kuglekøler med tre kugler, trykket
  sammen, så den ikke fylder. Dampen trækkes mod halsen, fortætter i køleren og
  drypper tilbage. Knappen **Destillation** (eller <kbd>D</kbd>) bytter den ud
  med et destillationshoved og en skrå Liebigkøler, hvor dampen fortætter på
  vej ned. Dråberne løber ned i **forlaget** til højre, et glas med sit eget
  lille gitter (14 × 33), så destillatet ses som kugler: mest ethanol, men altid
  med lidt vand. Forlaget bliver stående, når man skifter tilbage, så længe der
  er noget i det. Tøm tømmer begge, og en opgave sætter tilbagesvaleren på igen.
* **Glasset** er det samme bassin i almindelig størrelse, set med det blotte
  øje: vand og ethanol er klare, olien er lysegul, grænsen mellem to lag er en
  tynd lys streg, og en emulsion er mælket. Det er tegnet skarpt, felt for felt,
  ud fra den samme model, og viser kun bassinet, ikke køleren eller forlaget.
  Det står nede ved bassinet og glider op i hjørnet, når forlaget er fremme.
* **Panelet:** tre knapper hælder en portion vand, ethanol eller olie i (en
  stråle gennem tragten). Ryst bassinet. Temperaturen fra 20 til 120 °C med
  kogepunkterne for ethanol (78 °C) og vand (100 °C) i stoffernes farver.
  Tilbagesvaling eller destillation, og under knapperne, hvor meget der er i
  destillatet. Tøm.
* **Opgaverne** står på papirkortet øverst i scenen (se "Papirkortet" nedenfor).
  De seks opgaver kommer i rækkefølge, fordi de bygger på hinanden:
  1. olie i vand (forudsig)
  2. ethanol i vand (forudsig)
  3. olie i ethanol (forudsig: olien lægger sig nederst)
  4. ryst olie og vand (forudsig)
  5. få olien til at ligge nederst uden at tømme bassinet (byg: ethanol i og ryst)
  6. varm vand og ethanol til 90 °C (forudsig: det koger, og dampen er mest ethanol)

  I en forudsigelse vælger eleven først, og så sker det i bassinet. Et forkert
  valg giver forklaringen til netop den fejl. Byg-opgaven er løst, når olien har
  ligget nederst i halvandet sekund.
* **Quiz** (fem spørgsmål) og **Teori** ligger bag knapper i toplinjen, **?** giver
  rundvisningen.
* **Kemichael** har ingen præsentation længere (let gennemgang 10. dec. 2026,
  se nedenfor). Han kommer kun forbi med én replik, når en stor oliedråbe
  hænger midt i blandingen (påskeægget, en af tre i `D.REPLIK.svaever`), højst
  én gang pr. sidevisning. Det er ikke et besøg på tid.

Påskeæg: lige dele vand og ethanol vejer 0,926 g/mL, næsten det samme som olie
(0,92). Hæld lige meget af hver, så olie, og ryst: oliedråberne hænger længe midt
i blandingen, før de når op (15-20 s). Med fire portioner vand og fem ethanol
(0,915 g/mL) synker de i stedet langsomt. Ingen blanding af hele portioner vejer
præcis som olie, så olien svæver aldrig helt stille. Olie flyder altså oven på
vand og ethanol, når der er mindst lige så meget vand som ethanol.

Genveje: <kbd>V</kbd> <kbd>E</kbd> <kbd>O</kbd> hæld i · <kbd>mellemrum</kbd> ryst ·
<kbd>↑</kbd> <kbd>↓</kbd> temperatur · <kbd>D</kbd> tilbagesvaling eller destillation · <kbd>R</kbd> tøm · <kbd>Q</kbd> quiz ·
<kbd>T</kbd> teori · <kbd>H</kbd> rundvisning · <kbd>Esc</kbd> luk.

### Taget med og nyt

Fra den gamle c3.4: bassinet som scene, de tre stoffer og deres farver, knapperne,
rystningen, temperaturen med 78 og 100 °C, dampen, der stiger op og falder
tilbage i den kolde zone, tømning og en quiz med fem spørgsmål (omskrevet, så de
forkerte svar er typiske fejl; spørgsmålet om destillation er byttet ud med
ethanol og olie, fordi varmen nu har sin egen opgave).

Nyt: modellen (se nedenfor), det lille glas, opgavekortet, Kemichael,
rundvisningen, teorien og mængden i bassinet under knapperne. Fra 27. sept.
2026 (brugerens ønske): låget med tragt, tilbagesvaleren i stedet for den kolde
zone foroven og destillationen med forlaget.

## Modellen

`js/model.js`. Bassinet er et gitter på 40 × 33 pladser i tæt pakning (hver
anden række forskudt en halv plads). Fire ting flytter kuglerne:

1. **Diffusion.** To naboer bytter plads med Metropolis-sandsynlighed ud fra, hvor
   godt de holder fast i deres naboer før og efter (`D.BINDING`), ved den
   temperatur, der er skruet op for. Kan to stoffer blandes, blander de sig af sig
   selv; kan de ikke, samler de sig, og grænsen bliver skarp. Det går hurtigere,
   når det er varmt.
2. **Opdrift.** Tyngden virker kun mellem to faser, ikke inde i en fase. En fases
   tæthed er tætheden af hele blandingen i den (`D.faseTaethed`). Små dråber stiger
   eller synker som én klump, og det, de skubber til side, glider uden om. Store
   lag flader ud.
3. **Overfladen og dampen.** Kugler falder ned i huller. Hvert stof fordamper
   fra overfladen efter sit partialtryk, og væsken koger, når summen af
   partialtrykkene når 1 atm: så dannes der bobler inde i væsken, oftest af det
   stof, der fordamper lettest (Raoults lov med aktivitetskoefficienter, se
   nedenfor). Dampen stiger og trækkes mod halsen i låget. I røret over halsen
   (`js/apparat.js`) følger den rørets vej og bliver til dråber, hvor køleren
   sidder, og under kogepunktet også undervejs. I tilbagesvaleren løber dråberne
   tilbage og drypper fra halsen. I destillationen løber det, der fortætter i
   Liebigkøleren, frem og drypper fra spidsen ned i forlaget; det, der fortætter
   i destillationshovedet, løber tilbage.
4. **Eleven.** Det, der hældes i, falder gennem tragten i en rolig stråle (75
   kugler i sekundet) og trykkes op til 8 rækker ned i væsken. En rystning er mange små hvirvler:
   en ring af kugler om et tilfældigt punkt drejer et par pladser rundt, og
   kuglerne glider i en bue. Hvirvlerne folder lagene ind i hinanden, så olien
   bliver til dråber, uden at kuglerne springer på kryds og tværs.

Tempoet er skruet ned efter brugerens første afprøvning (24. september 2026):
kuglerne er en femtedel mindre, vibrerer halvt så meget og langsommere, bytter
plads halvt så ofte, og dråberne vandrer mindre. Det tager stadig 5 til 9
sekunder, før en rystet blanding af olie og vand ligger i to rene lag. Efter
anden afprøvning blev rystningen til hvirvler (før byttede kugler plads over op til
8 rækker), bassinet svajer langsommere, og hældningen er halvt så hurtig og
mindre dyb.

Hvem der kan blandes, står ingen steder i koden: det følger af `D.BINDING`
(`D.blandbar`), og faserne regnes ud af det.

### Tallene og kilderne

| | tæthed | kogepunkt | fordampningsvarme | kilde |
|---|---|---|---|---|
| vand | 0,998 g/mL | 100 °C | 40,7 kJ/mol | Databogen |
| ethanol | 0,789 g/mL | 78,3 °C | 38,6 kJ/mol | Databogen |
| olie (rapsolie) | 0,92 g/mL | koger ikke | | Databogen |

Damptrykket over vand og ethanol: Raoults lov, p = x · γ · p*, med molbrøken
(regnet med tæthed og molar masse, 18,02 og 46,07 g/mol) og γ fra van Laars
ligning med de gængse konstanter for ethanol og vand ved 1 atm (A12 = 1,68,
A21 = 0,92). Det rammer de målte kogepunkter inden for en halv grad: molbrøk
0,07 ethanol koger ved 88,5 °C (målt 89,0), 0,24 ved 82,5 °C (målt 82,7), og
dampen over 0,24 har molbrøken 0,55 (målt 0,54). Lige dele (rumfang) koger ved
ca. 83 °C, og dampen er ca. 80 % ethanol regnet i rumfang. Destilleres 3
portioner vand og 3 portioner ethanol ved 90 °C, bliver destillatet ca. 76 %
ethanol, og der er ca. 8 % ethanol tilbage i bassinet.

Blandinger af vand og ethanol: målt tæthed ved 20 °C i trin på 10 masseprocent
(CRC Handbook, "Concentrative properties of aqueous solutions: ethanol"). Lige
dele (rumfang) vejer 0,926 g/mL; 2 dele vand og 3 dele ethanol 0,904 g/mL.

### Forenklinger, valgt med vilje

* Alle kugler er lige store. Et oliemolekyle er i virkeligheden omkring 50 gange så
  stort som et vandmolekyle. Det står i teorien.
* En kugle er et fast rumfang af det rene stof, som det blev hældt i. Rumfanget
  trækker sig ikke sammen, når vand og ethanol blandes, men tætheden er den målte.
* `D.BINDING` er valgt, ikke målt. Kun rækkefølgen er kemi: hydrogenbindinger er
  stærkest, London-kræfter mellem olie svagere, polær mod upolær svagest.
* Ethanol og olie blandes slet ikke. I virkeligheden kan lidt ethanol opløses i
  olie, og mere, når det er varmt.
* Tyngden er gjort meget stærkere end i et rigtigt glas med 30 molekyler i
  bredden, ellers ville overfladespændingen holde lagene skæve. Små dråber bevæger
  sig med forskellen i tæthed opløftet i 0,6 i stedet for 1 (Stokes), så man ikke
  skal vente et halvt minut. Under 0,003 g/mL står de stille; det nås ikke med
  hele portioner.
* Et dampmolekyle fylder det samme som et i væsken, så der er meget damp i
  bassinet og røret, mens det koger (op mod en femtedel af kuglerne). Dampen
  trækkes mod halsen af en strøm, der er valgt, ikke regnet.
* Røret har ingen luft og ingen varmetab: dampen fortætter kun i køleren, og i
  destillationshovedet kun, når væsken ikke koger. Temperaturen er den samme i
  hele bassinet, og der er ikke noget termometer i destillationshovedet.
* Tæthederne ændrer sig ikke med temperaturen.

## Filer

```
index.html            toplinje, scene, panel, teori, quiz og rundvisning
css/stil.css          alt udseende. NB: decimaltal med PUNKTUM i CSS
sprites/bassin.webp   bassinet med låg, tragt, hals og en streg pr. portion;
                      det samme sprite bruges til det lille glas
sprites/tilbagesvaler.webp, destillation.webp, forlag.webp
                      køleren i de to udgaver og forlaget; kassen er i
                      bassinets enheder (A.SPRITE i js/apparat.js)
js/kerne.js           NK-navnerum, lærred, tekst (samme som sc2.4)
js/data.js            stofferne, BINDING, tætheden af vand-ethanol, damptryk
js/tekster.js         opgaverne, quizzen og Kemichaels replikker
js/model.js           gitteret og de fire ting, der flytter kuglerne
js/apparat.js         målene på låget, køleren og forlaget, rørets vej til
                      modellen, kølevandet og hanen
js/sprites.js         indlæser glasset; Kemichael lægger sine sprites her
js/tegning.js         kuglerne som stempler, det lille glas, navneskiltet
js/scene.js           placering, tegning, musen og hændelserne til Kemichael
js/opgaver.js         papirkortet med opgaverne og tjekket til byg-opgaven
js/quiz.js            quizzen
js/laerer.js          Kemichaels besøg ved påskeægget
js/rundvisning.js     rundvisningen bag ?
js/app.js             panelet, genvejene og tegneløkken
_selvtest.html        udviklerværktøj, indgår ikke i animationen
```

Bassinets inderside i spritet (x 20-670, y 30-604,4 i en tegning på 690 × 686,
der går fra y -60) svarer til gitteret: 40,5 × 35,79 kuglediametre. Ændres
gitteret i `js/model.js`, skal spritet og målene øverst i `js/scene.js` følge med.

Køleren og forlaget er lagt efter målene i `js/apparat.js` (`A.vaegge`,
`A.SPRITE`), så kuglerne altid er inde i røret. Rettes et mål der, skal de tre
sprites laves om (se "Glasset").

## Glasset

Fra 28. nov. 2026 er glasset tegnet af ChatGPT (realistisk laboratorieglas set
lige forfra) i stedet for de gamle SVG'er, som brugeren syntes var en klar
forbedring. Kun glasset er skiftet; kuglerne, dampen, kølevandets prikker,
hanens håndtag og teksterne tegnes stadig af animationen.

* ChatGPT tegnede glasset på helt sort bund med den gamle tegning som forlæg.
  Sort er gjort gennemsigtigt (alfa = den stærkeste farvekanal), så kuglerne ses
  gennem glasset, og det ser ud som på billedet på scenens mørke bund.
* Hvert billede er foldet ind i den gamle kasse med målte punkter: bassinets
  inderside x 20-670 og y 30-604,4 (16,05 enheder pr. kuglediameter), tragtens
  stilk i x 250 med hanen i y -2 og åbningen i y -50, halsen i x 440 til y -20,
  tilbagesvalerens tre kugler i y -50, -88 og -126 og kappen fra -24 til -150,
  destillationens vej `DS.vej` og kappen 0,2-0,88 af vejen, forlagets inderside
  x 713,6-946,4 og y 115-604,4. Billederne er i dobbelt opløsning (2 pixels pr.
  enhed).
* Stregerne (én pr. portion i bassinet, én pr. 10 mL i forlaget) er tegnet på
  igen de gamle steder.
* Bassinets væg er tykkere end før og går ud til ca. x 688 (før 676).

Værktøj, prompter, forlæg og før/efter-billeder ligger i
`~/NK_Undervisning/animationsforslag/c3.4-glas/` (README og `vaerktoej/proces.py`,
der har punkterne). ChatGPT's billeder i fuld opløsning ligger kun lokalt i
`~/NK_Undervisning_tungt/animationsforslag/c3.4-glas/`. De gamle SVG'er findes i
git-historikken.

## At rette i den

* **Et nyt stof** er ét objekt i `D.STOFFER` og én række og søjle i `D.BINDING`.
  Knappen i `index.html` og farven i `css/stil.css` skal tilføjes i hånden.
* **Modellens tal** står i `NK.Model.PARAM` øverst i `js/model.js` med en
  forklaring ved hvert.
* **Opgaverne, quizzen og replikkerne** er tekst i `js/tekster.js`.

## Selvtesten

`_selvtest.html` åbner `index.html` i en iframe og kontrollerer tabelværdierne og
tætheden af blandingerne, at blandbarheden følger af `D.BINDING`, at bassinet
altid er tæt og løber over ved tolv portioner, at vand og ethanol giver ét lag og
olie to (øverst på vand, nederst på ethanol), at en emulsion skiller sig ad igen,
at dampen fra vand og ethanol er mest ethanol, og at alt falder tilbage, at olien
synker, når blandingen bliver lettere end 0,92 g/mL, at kogepunktet og dampen
over lige dele passer med de målte, at tilbagesvaleren intet mister, at en
destillation giver et destillat med mest ethanol og lidt vand og lader lidt
ethanol blive tilbage, at knappen, D og Tøm virker, at alle seks opgaver og
quizzen kan gennemføres, og at sproget overholder reglerne. Påskeægget (olien
flyder langsomt op i lige dele) er medianen af seks forsøg, fordi tiden svinger
meget fra gang til gang. Chrome kræver
`--allow-file-access-from-files`.

## I menuen

I menuen fra 26. sept. 2026 som c3.4 i `kemi-c-filer/samling_c3.html` og i
`samling_NV.html`. Den gamle ligger i
`kemi-c-filer/arkiv/c3.4_molekyler_blandbarhed_oldversion.html`.

## Tilbuddet om præsentationen

Fra 24. september til 10. december 2026 stod der Start præsentation og Nej tak
første gang, og Kemichael præsenterede bassinet med den fælles
`../kemichael/praesentation.js`. Begge dele er taget ud ved den lette
gennemgang (se nedenfor).

## Papirkortet (6. nov. 2026)

De seks opgaver står på ét lyst papirkort øverst i midten af scenen
(`../faelles/papirkort.css` og `papirkort.js`, `js/opgaver.js`), ikke i panelet.
Et svar vælges kun; **Indsend svar** sender ind og er grå, til der er noget at
sende. Under en forudsigelse er panelet og bassinet låst, og et klik får kortet til
at blinke. Ved det første Indsend svar sker det i bassinet, rigtigt eller ej; et
forkert svar giver forklaringen til netop den fejl, og eleven vælger igen. Byg-opgaven
(olien nederst) løses ikke længere af sig selv: eleven trykker Indsend svar, når
olien ligger nederst. **Giv et hint** er en stille knap med gul kant (Giv et hint, Vis
svaret). Efter et rigtigt svar bliver kortet på opgaven med forklaringen og **Næste
opgave** (til sidst **Afslut opgaverne**). En opgave tæller som løst, når det første
svar var rigtigt og uden hint. Panelet har tallet og **Start forfra**. Bassinet står
under kortet (`NK.kortZone`), og Kemichaels tilbud om præsentationen står under
kortet. Fire svarmuligheder er kortet ned til højst 34 tegn. Quizzen i vinduet er
uændret. Selvtesten (afsnit 9 og 9b) måler kortet i 1400x860 og 1100x700.

Molekylenavnene (6. nov. 2026): ingen ændringer; hydrogen står kun i
hydrogenbindinger.

## Let gennemgang 10. dec. 2026

Efter REGELSAET.md (let gennemgang, ingen ombygning; modellen, bassinet,
glasset, panelet, de seks opgaver, quizzen og påskeægget er uændrede):

* **Præsentationen er taget ud** (R25): Start præsentation og Nej tak,
  `D.INTRO`, den fælles `praesentation.js` og `.css` og genvejen K.
  Kemichael bliver kun for påskeæggets skyld (som kaffekoppen i
  `syrebasereaktioner`).
* **Kortet begynder som før** med indledningen og Start opgave 1, så eleven
  kan lege frit først. Udkastet samme dag begyndte i opgave 1 med bassinet
  låst (R18), men det gjorde legepladsen til en quiz. Niels 10. dec. 2026:
  "det er sådan en lege animation, som er blevet gjort meget bundet.. og nu
  er det bare en quiz.. Den her egner sig ikke til det nye format." Den
  står derfor bagerst i køen i REGELSAET.md som en særlig animation, der
  kræver et større stykke arbejde.
* **Spørgsmålet står stort og halvfedt på sin egen linje** (R6), også
  handlingen i opgave 5 ("Få olien til at ligge nederst uden at tømme
  bassinet."). Hver opgave har nu `ind` (indledningen) og `spm` i
  `js/tekster.js`. `body.stort` giver det store grønne **✓ Rigtigt** (R10).
* **Bogens ord** (R7, R28, afsnit 3.4): Bogen nævner hverken hydrogenbindinger
  eller emulsion, så det gør animationen heller ikke længere. Ethanol er polær
  efter tommelfingerreglen for polaritet ("Der skal 4 carbonatomer til at
  ophæve virkningen af én polær gruppe, og ethanol har kun 2"), og "vandmolekylerne
  holder sig til hinanden og skubber olien ud" som i bogen. Teorien følger
  bogens Kort sagt. Forklaringerne efter et rigtigt svar gentager ikke svaret,
  som allerede står grønt på knappen.
* **Tre skærmstørrelser** (R3): `../faelles/skala.js` med `data-h="690"`, så
  panelet ikke skæres af ved 1229 x 552. Lærredet tegnes skarpt
  (`NK_SKALA` i `NK.Laerred`), og musen og rundvisningen deler med `NK_SKALA`.
  Det smalle panel (380 px) bruges kun, når siden ikke skaleres efter højden,
  så "+ Ethanol" og "100 °C 120 °C" ikke støder sammen. Kortets plads er 218 px
  på høje skærme og ved 1100 x 700, ellers 194 px.
* Glasset er ikke tegnet om (ChatGPT-glasset fra 28. nov. 2026 er nyt nok).

Selvtesten tjekker nu også, at kortet begynder med indledningen og et frit bassin, at spørgsmålet står
halvfedt på egen linje og fylder højst to linjer, at et rigtigt svar giver ✓
Rigtigt, at der ingen præsentation er, at panelet kan ses i 1229 x 552, 1536 x
690 og 1920 x 1080, og at ordene hydrogenbinding og emulsion ikke står i
elevteksten.

