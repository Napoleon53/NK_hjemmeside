# sb4.4 Oxidation af alkoholer

En superanimation i sin egen mappe. Åbn **`index.html`**. Fra 5. dec. 2026
(runde T27) kører den på den fælles opgavemotor `../faelles/opgavemotor.js`
med spillet fra `../faelles/highscore.js`, og den henter molekylemotoren fra
`../../molekylemotor/` (molekylet, navnelæseren og zigzagformlerne). Der er
ingen Kemichael: al tekst står på ét kort øverst i scenen, hjælpen er den gule
knap på kortet, og intet løses uden **Indsend svar**.

Den afløser `animationer/kemi-b-filer/b5.3_oxidation_alkohol_til_syre.html`
(B4 knap 4, koden `b5oxid`). Nummeret er afsnittets i Kemibogen B: B4.3
Aldehyder og ketoner, hvor oxidationen af alkoholer står.

**Pointen i én sætning:** Ved en oxidation mister carbonatomet med OH-gruppen
et hydrogenatom, så dets oxidationstal stiger med 2, og antallet af
hydrogenatomer på det carbonatom afgør, hvor mange gange alkoholen kan
oxideres.

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
Reagensglassene, træstativet, varmebadet på varmepladen, stativet med klemme, dråbeflasken og pipetten er ægte
fotos i `foto/`, lavet uden den gamle figur som forlæg, og bordet er laboratoriet fra `../faelles/fotorum.js`.
Væsker, partikler, molekyler, tal og etiketternes tekst tegnes af koden. På fane 2 sidder reagensglasset i en
klemme i stedet for i en træklods, så bundfaldet kan ses. Brunstenen er finkornet med en ujævn overflade.
Opgaver og tekster er uændrede. Det, der står om `bil/` i de ældre afsnit, gælder ikke længere. Prompter,
originaler og værktøj: `~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_oxidation.py`).
Selvtesten: ALT OK (190 påstande).

## Runde T28c (5. dec. 2026): highscore på egen fane, slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Highscoren har sin egen fane 4, "Highscore" (R26).** Sortér alkoholerne
  på tid er flyttet fra fane 2 og har **Spil på tid** og **Øv uden tid**.
  Fane 3 peger videre til den. Arket har alle tre rækker fra start
  (`SimTyper.nulstil` ser, at opgaven er et spil). Listen `sb4.4-typer` og
  rekorden er de samme som før.
* **Spørgsmålsloftet (R14):** Fane 1 og 2 har 13 lette valg; det er "ca. 12".
* **Slutfejring (R30)** med knappen "Highscore →" og **Nulstil alt (R31)**.

Selvtest ALT OK (190 påstande), 5. dec. 2026 (T28c).

## Bestillingen (3. november 2026)

Brugeren spurgte, om B4-animationerne var de nyeste, fordi de så slidte ud.
Tre af dem var gamle enkeltfiler. På spørgsmålet, om de skulle laves om til
superanimationer, svarede brugeren: "Ja. Lav gerne oxidation af alkoholer."

Efter første udkast samme dag (brugerens ord i anførselstegn): zoomet på fane
1 var "lidt for højt", kontakterne skulle have "mere sigende navne", og
EN-tallene stod "lidt skævt". På fane 2 skulle svarene nederst ikke komme
op, før typen er besvaret, og det var forvirrende, at dichromat både kunne
være mildt og kraftigt: "kan vi ikke bruge MnO₄⁻ som det kraftige
oxidationsmiddel". Og en tredje fane: "MnO₄⁻ på 3 'ukendte' alkoholer (ala
det gymnasieforsøg som findes på min computer)", hvor teorien bliver
"stilladseret i forhold til dette forsøg ... farveskift og pH". Forsøget er
Basiskemi B Xperimentér nr. 24 (Dropbox, 2y Ke). Brugeren valgte en
stilladseret opgave frem for forsøget trin for trin.

Anden runde samme dag: "Jeg synes stadig den er lidt svær." På fane 1 var
bindingerne for korte til at se elektronerne rykke ind mod C i C−H, og den
gamle b5.3 var lettere at se på, fordi molekylet var større; EN-tallene
skulle stå tættere på atomet, "måske kunne det løses lidt med farver". Fane
3 virkede "mere som en random quiz": eleven skal se resultaterne af de tre
glas, uden at noget er afsløret, spørgsmålene skal handle om ét glas ad
gangen, og der skal være hjælp til at redoxafstemme i trin "ala c8".

Tredje runde samme dag: på fane 1 var det forvirrende selv at klikke på
hydrogenatomet ("måske skal det bare automatisk gøres"). På fane 3 kørte man
stadig "lidt frem og tilbage": begynd med den tertiære, skub dens formel ud
til sit glas, og vis tydeligt, at man nu kun ser på den sekundære, mens den
primære venter, så det er "mindre indforstået og mindre forudsat at man
nærlæser teksten".

Fjerde runde samme dag: fane 1 er god. Fane 2: ny regel om, at "start
forfra" ikke står samme sted som næste opgave ("husk det", står i
hjemmesidens CLAUDE.md). Fane 3: pH var for høj ("når jeg laver forsøget,
så bliver pH ofte faktisk kun 6-8 i den primære.. og omkring 8-10 i den
sekundære"), den primære skal være mørkere "med henvisning til
reaktionsskemaet", der skal være mere stillads om den tertiære, før den
kobles, og fanen måtte gerne bygges helt forfra. Brugeren valgte
opstillingen "Fra molekyle til glas", og glassene skal være synlige hele
tiden, gerne med MnO₂, der falder til bunds, så man kan se, at den primære
danner mest bundfald.

Brugerens journal til forsøget ("Journaler til 24 oxidation af alkoholer og
25 DNPH, Tolles", Dropbox, 2y Ke) bruger de samme trin i afstemningen
(stigning og fald for C og Mn, koefficienter, ladning før OH⁻, til sidst
vand), tæller brunsten (MnO₂) og OH⁻ pr. 3 alkoholmolekyler og siger, at pH
ved den primære i praksis ofte ender omkring 6. Fane 3 bruger de ord og tal,
viser ladningen på hver side før OH⁻, og første runde har pH 6 hos den
primære.

Femte runde samme dag: den primære skal give pH 8 af pædagogiske grunde
("så er det lidt nemmere at forklare dannelsen af OH⁻"); stigning og fald
skal stå lige under reaktionspilen som i C-bogens kapitel 8; eleven skal
selv skrive koefficienterne for C og Mn; "Rigtigt"-linjen på kortet hørte
til det forrige spørgsmål og skal hellere stå, "der hvor der netop er
blevet indsat noget"; skemaet må ikke forsvinde, når det er afstemt; og det
er 3 alkoholmolekyler, der med 2 MnO₄⁻ giver 2 OH⁻.

1. **Pointen:** som ovenfor.
2. **Afløser b5.3.** Med fra den gamle: ethanol → ethanal → ethansyre med
   samme carbonskelet hele vejen, oxidationstallet som romertal udledt af
   elektronegativiteten i hver binding (ikke skrevet ind), elektronparrene i
   bindingerne, der rykker over til det mest elektronegative atom, prikkerne
   i farven fra det atom, elektronen kom fra, og elektronegativiteten ved
   atomerne. To af den gamles fire kontakter er slået sammen: prikkerne har
   altid ophavets farve. Nyt: eleven finder selv oxidationstallet og klikker
   på det hydrogenatom, oxidationsmidlet tager; propan-2-ol og
   2-methylpropan-2-ol viser de to andre typer; fane 2 med ti alkoholer.
3. **Naboerne:** `redoxafstemning` og `kaliumpermanganat` ejer
   afstemningen i almindelighed; fane 3 bruger bogens fem trin på to
   bestemte reaktioner. `oxidationstal` ejer oxidationstal i almindelighed
   (reglerne og elektronparrene i uorganiske stoffer); her er det kun
   carbonatomet med OH-gruppen. `sc8.4` og `sc8.5` ejer afstemningen og
   permanganatens farver; farveskiftet på fane 2 er her kun et tegn på, at
   der skete noget. `b5.1` (DNPH/Tollens) ejer påvisningen af aldehyder og
   ketoner. `organisk_syntese` ejer syntesen, hvor oxidationen er et
   redskab. `organiske_navne` ejer navnene; her giver motoren navnet.
4. **Loftet:** tre faner. Fane 1: tre alkoholer og seks stoffer i alt, ét
   molekyle ad gangen. Fane 2: ti alkoholer med fire svar hver. Fane 3: tre
   glas, fire spørgsmål, ét forsøg med én knap.
5. **Layoutet:** scene plus panel. Scenen er scenekortet øverst og et
   whiteboard under det.

**Godkendt 5. dec. 2026** (Niels: "sb4.4 er også godkendt").

## Runde T27 (5. dec. 2026): bygget om på opgavemotoren

Brugeren 5. dec. 2026: "Kan du ikke tage den næste animation, i
animationsgennemgange?" Det er T27 i gennemgangen efter `../REGELSAET.md`
(R1-R27). Hele animationen er bygget om på `../faelles/opgavemotor.js` som
sb2.2 (T26), og første udkast er lagt ind uden et forslag først. Brugerens
rettelser fra november er taget med, hvor de stadig passer: pH 10, 8 og 7,
afstemningen i C-bogens trin med stigning og fald under skemaet, eleven
skriver selv koefficienterne for C og Mn, og 3 alkoholmolekyler med 2 MnO₄⁻
giver 2 OH⁻.

### Fanerne

1. **Oxidationstallet** (fuldt stilladseret, R12: kun valg mellem tre og ét
   klik på pilen). Bogens figur `b4-oxidationstal` gjort levende: ethanol,
   ethanal og ethansyre med alle atomer side om side på et ark.
   Oxidationstallet findes ad elektronegativitetsvejen fra C-bogens 8.3 (se
   "Fane 1 ad elektronegativitetsvejen" nedenfor). Opgave 1: med
   elektronegativiteten i en boks på arket afgør eleven, hvor elektronparret
   ligger i C−H (parrene rykker hen til C), hvor mange elektroner carbonatomet
   med OH-gruppen har delvist optaget fra hydrogen (2), hvor parret ligger i
   C−O (det rykker hen til O), hvor mange det har delvist afgivet til oxygen
   (1), og oxidationstallet (−I). Opgave 2: klik på pilen "oxidation"; en
   kopi glider over, de to H, der forsvinder, får gule ringe, og C−O bliver
   til C=O. Carbonatomet har afgivet 2 elektroner, ethanal har +I, og
   oxidationstallet steg 2. Opgave 3: den anden oxidation, hvor et O kommer
   ind mellem C og H, hvor carbonatomet har afgivet 3 elektroner, giver +III, og ethansyre kan
   ikke oxideres videre på samme måde. Under hvert molekyle står et
   elektronregnskab i lidt mindre skrift ("2 e⁻ delvist optaget fra H −2",
   "1 e⁻ delvist afgivet til O +1", "oxidationstal −I"; Niels: "delvist" skal med,
   så det ikke forveksles med ioner) med "?", til eleven har svaret.
2. **Hvad dannes?** Bogens figur `b4-oxidation-oversigt` bygges op på et ark,
   én række ad gangen (R13). Ved siden af står et reagensglas med alkoholen
   og en dråbeflaske med kaliumpermanganat i neutral opløsning: violet
   permanganat bliver til et brunt bundfald af mangan(IV)oxid, når det
   oxiderer alkoholen (B4.2). Opgave 1 begynder med at dryppe (R12), så kommer bundfaldet,
   antallet af carbonatomer, som carbonatomet med OH-gruppen er bundet til
   (typen), antallet af H på det og stofklassen. Opgave 2 drypper igen:
   propanal bliver til propansyre, og propan-1-ol er oxideret to gange.
   Opgave 3: propan-2-ol bliver til propanon, og de nye dråber forbliver
   violette. Opgave 4: 2-methylpropan-2-ol forbliver violet. Opgave 5 er
   spillet "Sortér alkoholerne på tid" (R26): 14 nye alkoholer, ti runder,
   eleven klikker på den række på arket, alkoholen hører til. Listen
   `sb4.4-typer` venter i `.claude/highscore/NAESTE.md`.
3. **Ukendte alkoholer.** Øvelse B4.2 i bogen: glas A, B og C med
   propan-2-ol, propan-1-ol og 2-methylpropan-2-ol, kaliumpermanganat,
   varmebad og indikatorpapir. Opgave 1: dryp, varmebadet ("5 minutter"),
   hvilket glas er stadig violet, og hvilken alkohol er i glas C (kortet med
   navnet sættes på glasset). Opgave 2 er fanens ene skift (R14): badet og
   flasken går væk, og indikatorpapir og pipette kommer frem. pH 10, 8 og 7;
   hvilken ion dannes (OH⁻); hvorfor er pH lavere i glas B (alkoholen danner
   en syre, der afgiver sin hydron til OH⁻); og eleven trækker propan-1-ol og
   propan-2-ol hen på de rigtige glas. Et forkert træk glider tilbage med en
   forklaring. Opgave 3 er øvelsens efterbehandling, spørgsmål 2: skemaet for
   propan-2-ol og permanganat i glas A afstemmes i C-bogens trin (8.4):
   oxidationstallene 0 → +II og +VII → +IV med "↑ 2" og "↓ 3" under skemaet,
   koefficienterne 3 og 2 i felter, ladningen −2 på begge sider med 2 OH⁻ og
   til sidst 2 H₂O.

### Figurerne (R27)

Nye ChatGPT-figurer i `bil/`: træstativet med tre huller (`stativ3`),
varmebadet (bægerglas med vand), dråbeflasken og pipetten. Prompterne,
originalerne, logbøgerne og `vaerktoej/proces.py`, der har skåret og målt
figurerne, ligger i `~/NK_Undervisning/animationsforslag/sb4.4-figurer/`;
målene står også i `bil/maal.json` (koden bruger tallene direkte).
Reagensglasset er det fra figurrunden 4. dec. (`reagensglas-figurer`), og
træklodsen under reagensglasset på fane 2 er den fra `addition_og_plastik`.
Væskerne, bundfaldet, etiketterne (KMnO₄ (sur) og KMnO₄) og
indikatorpapiret tegnes af koden.

### Forenklinger og mine valg (ikke brugerens)

* Fane 2 og fane 3 bruger begge permanganat i neutral opløsning (violet til
  et brunt bundfald, som øvelsen). Fane 2 brugte sur opløsning (violet til
  farveløse mangan(II)ioner) indtil 14. dec. 2026, hvor brugeren slettede sur
  opløsning i B4.2 og bad om neutral opløsning i opgave B4.2.14 og her. Fane 2
  siger "mangan(IV)oxid" som bogen, fane 3 "brunsten" som øvelsen. Den
  gamle udgaves "mild" og "kraftig" oxidation er væk: en primær alkohol
  oxideres i to dryp, først til aldehydet og så til syren.
* **Ingen dichromat (Niels 9. dec. 2026).** Fane 2 brugte kaliumdichromat
  (orange til grøn) indtil 9. dec. 2026. Niels: dichromat skal helt ud af
  B-bogen og dens animationer, fordi man ikke må lave øvelser med det, og
  bogen siger derfor heller ikke, hvordan man laver et aldehyd i praksis.
  Den gamle udgave står i hjemmesidens git-historik (auto-commit 6. dec.
  2026).
* **Glas A og B får lige meget brunsten.** Øvelsen siger, at permanganaten
  bruges op i begge glas. Brugerens ønske 3. nov. om, at den primære er
  mørkere med mere bundfald, er ikke med i denne runde.
* pH 10, 8 og 7 er brugerens valgte tal (3. nov.), ikke regnet.
* Glassene kommer i varmebadet med en kort overtoning, fordi der ikke er plads
  til at løfte dem over bægerglassets kant.
* Arket med skemaet i opgave 3 på fane 3 dækker glas C.
* Oxidationen af aldehydet tegnes, som om et O sættes ind mellem C og H. Det
  er bogens billede, ikke mekanismen.
* Methanol er ikke med i spillet: methansyre kan oxideres videre til
  carbondioxid, og det ligger uden for bogen.
* Ingen ringe og ingen phenoler.

### Filerne

```
index.html            siden, teorien og rundvisningen
css/stil.css          sidens udseende (kortet og knapperne er fælles)
js/kerne.js           fælles hjælpere
js/data.js            de faste tal: elektronegativiteten, de tre molekyler
                      på fane 1, rækkerne og spillets alkoholer på fane 2,
                      glassene, pH og afstemningen på fane 3
js/kemi.js            modellen: oxidationstallet af elektronegativiteten,
                      typen, produktet og afstemningen (selvtesten bruger den)
js/hj.js              tegnehjælpere: papir, skilte, pile, reagensglasset med
                      væske og bånd, figurerne fra bil/
js/data_ox.js         opgaverne på fane 1     js/sim_ox.js       scenen
js/data_typer.js      opgaverne på fane 2     js/sim_typer.js    scenen
js/data_forsoeg.js    opgaverne på fane 3     js/sim_forsoeg.js  scenen
js/rundvisning.js     rundvisningen (?-knappen)
js/app.js             fanerne og motorerne (gemmes som nk-sb4.4-*27)
bil/                  figurerne (R27)
_selvtest.html        selvtesten
```

Den gamle kode (`js/fane.js`, `js/sim_oxtal.js`, `js/sim_produkt.js` og
`sprites/`) er slettet; den ligger i git til og med 4. dec. 2026.

### Selvtest

`_selvtest.html` køres gennem en lokal server med hjemmesidens rod som rod
(`node .claude/spoergsmaal-og-start/selvtest.mjs oxidation_af_alkoholer`).
Den tjekker, at modellen giver opgavernes svar (oxidationstallene,
typerne, produkterne, afstemningen og pH-rækkefølgen), loftet og sproget, at
alle opgaver kan løses rigtigt, med forkerte svar og med Vis svaret, spillet,
at svaret ikke står i scenen før (R13), trækket på fane 3, kortets højde i fire
skærme og at siden starter med ødelagt gemt fremskridt.
5. dec. 2026: ALT OK (143). Efter sprogrunden samme dag: ALT OK (143), og efter
elektronegativitetsvejen på fane 1: ALT OK (146). Er et
kort for højt, lister testen nu alle trin, hvor det sker, og ikke kun det højeste.

### Sprogrunden (5. dec. 2026, samme aften)

Niels efter første udkast: "teksten er blevet for kort ... det bliver for
indforstået", "vi er kommet over i talesprog igen", "Jeg ønsker kort og skarpt
sprog. 'hvad tæller de 2 bindinger' er alt for uskarpt". Alle tekster i de tre
faner er skrevet om (spørgsmål, svar, hint, forklaringer, beskederne ved et
forkert træk, spillets regel og rundvisningen på fane 1):

* Spørgsmålene nævner selv det, de handler om: "carbonatomet med OH-gruppen",
  "carbonatomet i aldehydgruppen/carboxylgruppen/carbonylgruppen" (B4.3) i stedet
  for "det markerede carbonatom", og alkoholens navn på fane 2.
* Bindingerne blev spurgt om som bidrag til oxidationstallet ("Hvad bidrager de
  2 bindinger til H med til oxidationstallet?"). Det er afløst af
  elektronegativitetsvejen, se næste afsnit.
* Talesprog er væk: "altså", "Husk", "Så var ... blevet", "rykket hen til",
  "væk", "noget nyt", "for koldt", "Dryp" (nu "Tilsæt ... til") og "passer".
* Kortets højde (168 px) sætter grænsen: Et spørgsmål på én linje er højst ca. 67
  tegn og kan have en forklaring på to linjer. Spørgsmål med alkoholens navn på
  fane 2 fylder to linjer og har derfor forklaringer på én linje. Stofnavne deles
  ikke ved bindestregerne (`hel()` i `data_typer.js` sætter et usynligt
  ordsamlertegn ind).

### Fane 1 ad elektronegativitetsvejen (5. dec. 2026, tredje udkast)

Niels om andet udkast: "jeg synes ikke at fane 1, animation 1 kommer særligt
heldigt ind på tildeling af oxidationstal. Jeg vil næsten foretrække, at man går
elektronegativitetsvejen, og så bagefter vurderer hvor mange elektroner, som
C-atomer har delvis afgivet... og så kan man tælle op. Ellers skal man gå vejen
med de 3 regler ... Lige nu er vi på en helt ny vej, som ikke er helt skarp og
nok ret forvirrende for de fleste elever."

Valgt: elektronegativitetsvejen, fordi de tre regler kun giver gennemsnittet for
to carbonatomer i samme molekyle. Ordene er C-bogens 8.3 ("delvist afgivet",
"delvist optaget", "Et positivt oxidationstal er et udtryk for, at et atom har
afgivet elektroner"). Ethanol går hele vejen i fem trin (C−H-parret, elektroner
optaget fra H, C−O-parret, elektroner afgivet til O, oxidationstallet). Ethanal og
ethansyre spørger kun om elektronerne til oxygen og om oxidationstallet. Hver
prik i et elektronpar har sit atoms farve, så eleven kan se, at carbonatomet kun
har afgivet sin egen elektron. Ved en dobbeltbinding står hvert par langs bindingen, så de to par ses som 2 x 2
(Niels), ved en enkeltbinding på tværs af stregen. Boksen med elektronegativiteten (H 2,1, C 2,5,
O 3,5) står øverst til venstre fra første trin. Fane 3's afstemning og teorien
bruger samme ord. B4.3 i bogen tæller stadig bindinger ("Hver binding til
hydrogen tæller −1"); det er ikke rettet.

## I menuen

I animationspanelet som B4 nr. 4 "Oxidation af alkoholer" med koden `b4.4`
(`animationer/panel/menu.js`; den gamle kode `b5oxid` sendes videre). Den gamle
`kemi-b-filer/b5.3_oxidation_alkohol_til_syre.html` er ikke flyttet til
arkivet, fordi den byggede Kemibogen B kan linke direkte til den.

## Udgaven fra 3. nov. til 4. dec. 2026 (afløst)

Den første udgave havde sit eget scenekort (`js/fane.js`), et panel ved siden
af scenen, fane 1 med tre alkoholer og en trappe fra +III til −III, fane 2
med ti alkoholer og fire formler at vælge imellem, og fane 3 "fra molekyle til
glas" med SVG-glas. Papirkortet kom 3. nov., de låste titler 21. nov. og
ChatGPT-reagensglasset 4. dec. Beskrivelsen af den kode står i denne fil i git
til og med 4. dec. 2026.
