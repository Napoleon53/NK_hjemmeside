# sc4.2 Zigzagformler

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter sine
egne filer, Kemichael fra `../../v2/kemichael/` og motoren til at tegne og
navngive molekyler fra `../../molekylemotor/`, som den deler med tegnebrættet
(`../tegnebraet/`).

Den samler tre gamle animationer fra `animationer/kemi-c-filer/`:
`c4.2_zigzag.html`, `c4.3_isomeri_alkaner.html` og `c4.4_byg_alkaner.html`.
De tre brugte den samme tegne- og navngivningskode, kopieret fra fil til fil.
Fane 4 var spillet fra `c4.5_spil_polaritet.html` (Molekylers opløselighed); den er
taget ud 10. dec. 2026 (se "Fanen Opløselighed er taget ud").
Nu er der én motor, og den er så stærk, at den også bærer tegnebrættet til
rapporter.

**Pointen i én sætning:** Zigzagformlen viser hele molekylet: ud fra den kan man
tælle atomerne, give molekylet navn og se, om to tegninger er det samme stof.

## Bestillingen

1. **Pointen:** som ovenfor.
2. **Afløser:** 6.2, 6.3 og 6.4. Alle seks øvelser fra de gamle er med (se
   nedenfor). Det gode fra de gamle: kæden bygges, når man trækker (fra 3. nov. 2026 står
   den som gråt forslag og tegnes ved slip, se molekylemotorens README); hovedkæden
   bliver grøn og sidegrupperne blå, når svaret er rigtigt; listen over løste og
   fundne molekyler med små tegninger.
3. **Naboer, der ikke røres:** c4.1 (kogepunkt), c4.6-c4.7
   (fedtstoffer og addition), b6.1 (E/Z-isomeri) og b6.2 (spejlbilledisomeri).
   Den simple cis/trans fra den gamle 6.4 er med; E/Z er ikke.
4. **Loftet:** fire faner. Opgaverne har højst 10 C (serier på ti), isomererne
   C₄ til C₇ (2, 3, 5 og 9). Opløselighed: 27 molekyler, 15 i hver bunke.
5. **Layout:** scene plus panel. Scenen er en tavle, man tegner på; opgaven og
   knapperne står i panelet.

Brugeren valgte fire faner og et tegnebræt, der også kan O, N, S og halogener
(24. september 2026). Den 25. september fik tegnebrættet sin egen side
(`../tegnebraet/`, brugerens valg): det er et værktøj til rapporter på både C og
B, ikke en øvelse, og det kan nu også navngive alkoholer, syrer, estre, aminer og
de andre stofklasser. Knappen **Tegnebræt ↗** i toppen åbner det i en ny fane.
Et gammelt link til `index.html#tegn` sendes derhen.

## Tre faner

Tasterne 1-3 følger rækkefølgen.

**1 Zigzag** (`#zigzag`), den gamle 6.2. To retninger:
*Strukturformel → zigzag*: strukturformlen med alle atomer hænger på et papir på
tavlen; eleven tegner zigzagformlen. *Zigzag → strukturformel*: eleven klikker på
hvert knæk og hver ende (C), klikker H på hvert C og skriver molekylformlen.

**2 Navne** (`#navne`), den gamle 6.4. *Byg ud fra navnet* eller *Giv navnet*,
for alkaner eller alkener. De sidste fem alkener har cis eller trans, og
tegningen skal vende rigtigt. (I den gamle kunne man kun bygge alkener, og kun
når de to andre faner var 10/10. Nu kan de også navngives, og intet er låst.)

**3 Isomerer** (`#isomerer`), den gamle 6.3. Find alle isomerer af C₄H₁₀,
C₅H₁₂, C₆H₁₄ og C₇H₁₆. Samme navn er samme stof, bare tegnet anderledes: dets
plads i listen lyser orange (fra 12. dec. 2026 i stedet for at ryste). Alle formler kan vælges (i den gamle var de låst).

### Papirkortet (6. nov. 2026)

Alle tre faner har opgaver, så alle tre har ét lyst papirkort øverst midt i
scenen (`.scenekort`, `../faelles/papirkort.css` og `papirkort.js`). Kortet
har opgaveteksten med "Molekyle 3 af 10" (Isomerer: "Fundet 2 af 5") som
indlejret overskrift, en nederste række med det næste skridt, hint eller
forklaringen til et forkert svar, en stille hintknap med gul kant (Giv et hint
→ Vis svaret, på Isomerer Vis en isomer) og **Indsend svar** som hovedknap.
Indsend svar er grå, til der er noget at sende: en kæde tegnet (på Navne og Isomerer alle C-atomer), H-atomer
sat eller et svar i feltet. Tegningen og H-atomerne
bedømmes aldrig af sig selv. Felterne til formlen og navnet står stadig
i panelet, og Enter i feltet er Indsend svar. Efter et rigtigt svar (eller et
vist svar, i gult) bliver kortet på opgaven med forklaringen under teksten og
den grønne knap (Næste molekyle, Ny serie, Tegn den næste, Videre til C₆H₁₄)
dér, hvor Indsend svar stod. Start forfra (Nye molekyler) ligger kun i panelet. Statuslinjen nederst i scenen er væk; dens tekster
(`D.STATUS`) står i kortets nederste række. Tavlen begynder under
`kortZone()` (`js/opgavefane.js`), og
et klik på tavlen, mens kortet er løst, får kortet til at blinke. Panelet
beholder tællerne, serien og forfra-knappen.

Molekylenavne (6. nov. 2026): animationen har ingen grundstofmolekyler (O₂,
H₂ osv.); fluor, chlor, brom og iod står kun som navneled i tjekket af navne.

**Kemichael** præsenterer ikke fanerne. Præsentationen (Start præsentation og
Nej tak, `D.INTRO_*` og tasten K) blev taget ud ved den lette gennemgang
12. dec. 2026 (se nederst); hver fane begynder i sin første opgave.

Han kommer kun ind af sig selv, når en hel fane er klaret (`D.ROS`):
på Zigzag, Navne og Isomerer, når fanens sidste klistermærke bliver låst op. Han roser ikke en enkelt serie eller et enkelt
isomer-niveau; klistermærket og vinduet fra skuffen er rosen dér. Kaffekoppen
er skjult som i de andre superanimationer.

Kæder tegnes ved at trække fra et atom, eller ved at klikke på enden: hvert klik
gør kæden ét C længere og fortsætter zigzaggen. Et startpunkt har en lille
animation, der viser en kæde, der trækkes ud. Enderne af en tegnet kæde har
ingen prik; kun det atom, musen er over eller trækker fra, bliver markeret.

**Fanen Opløselighed er taget ud** 10. dec. 2026. Niels var bange for overlap mellem
animationerne, hvor man afgør polaritet af organiske molekyler ("Det kan også være
forvirrende med for mange animationer"), og sagde "fjern gerne opløselighedstab fra
zigzagformler". Bogens afsnit 4.2 handler ikke om opløselighed; tommelfingerreglen
(4 carbonatomer pr. polær gruppe) ejes af `vand_eller_heptan` (afsnit 3.4) og
`alkoholer_og_syrer` fane 3 I vand (afsnit 4.5). Et gammelt link til `#oploeselighed`,
`#oploselighed` eller `#polaritet` sendes til `../alkoholer_og_syrer/index.html#vand`.
Når den sidste isomerformel er klaret, går kortets knap til næste animation i panelet
(alene: Videre til Tegnebrættet). Det gamle c4.5-spil ligger stadig i `kemi-c-filer/arkiv/`, og den
ombyggede fane (27 molekyler, bægerglasset med lagene) findes i git-historikken før 10. dec. 2026.

### Kemichaels skuffe og fejringen

Der er ti quizzer: to serier på Zigzag, fire på Navne og fire isomer-niveauer.
Hver giver et klistermærke fra Kemichaels skuffe
(`../../molekylemotor/js/klistermaerker.js`), som kan sættes på tegnebrættet og
kommer med i billedet: kaffekoppen, gloøjne, festhatten, Bunsen (kaktussen),
overskægget, stemplet "Godkendt af Michael", chipsposen, navneskiltet med "KE",
øjenbrynet fra 1994 og til sidst Kemichael selv (C₇H₁₆). En serie tæller, når
højst tre svar er vist; et isomer-niveau, når højst halvdelen er vist. Ellers
åbner skuffen sig ikke, og forklaringen på papirkortet slutter med kravet
(`D.KLISTER_KRAV`): "Serien er klaret, men klistermærket kræver, at du højst
har set tre af svarene." eller "Isomererne af C₅H₁₂ er fundet, men
klistermærket kræver, at du højst har set halvdelen af svarene." Kemichael kommer kun, når fanens sidste klistermærke er
låst op (se ovenfor); klistermærkernes egne replikker i
`../../molekylemotor/js/klistermaerker.js` bliver ikke sagt længere.

Et rigtigt svar giver ingen konfetti (fra 12. dec. 2026). En klaret quiz giver stor konfetti over
tavlen og et vindue under kortet med klistermærket og knappen
**Prøv den på tegnebrættet ↗**, der åbner tegnebrættet i en ny fane med
klistermærket klar (`../tegnebraet/index.html#klister=kaffekop`). Quizzen bliver
stående. Det, der er låst op, huskes i browseren under `nk-skuffe`, som begge
sider læser (indtil 25. sept. 2026 `nk-sc4.2-skuffe`; den gamle flyttes over).

Kaffekoppen står næsten gemt i scenens nederste højre hjørne og er den samme på
alle tre faner: har Kemichael hentet den, er den væk på dem alle, til siden
åbnes igen.

## Motoren

Molekylet, navngivningen, tegningen, tavlen og skuffen ligger i
`../../molekylemotor/` og deles med tegnebrættet. Læs `molekylemotor/README.md`,
før der rettes i dem, og kør begge selvtests bagefter. Navngivningen kan siden
25. sept. 2026 også de funktionelle grupper; quizzerne her bruger kun
carbonhydriderne, så det ændrer intet på fanerne.

## Filer

```
index.html            markup: tre faner, panelerne, teorien, rundvisningen
css/stil.css          alt udseende. NB: decimaltal med PUNKTUM i CSS
js/kerne.js           NK-navnerum, tekst, tal, laerred (samme som sc5.2)
js/opgaver.js         sværhedstrinnene (de gamle 6.2 og 6.4) og isomerlisterne
js/data.js            Kemichaels replikker, rosen, det næste skridt på papirkortet
js/tjek.js            tjek af formel, navn og tegning med beskeder til fejlene
js/opgavefane.js      det, fanerne har til fælles (mus, besked, tegning, konfetti,
                      vinduet med et nyt klistermærke)
js/sim_zigzag.js      fane 1
js/sim_navne.js       fane 2
js/sim_isomerer.js    fane 3
js/laerer.js          Kemichael på alle tre faner: kun rosen, når en fane er klaret
js/rundvisning.js     rundvisningen bag ?
js/sprites.js         lageret til Kemichaels sprites (animationen har ingen egne)
js/app.js             faneskift, teori, tastatur, tegneløkken
_selvtest.html        udviklerværktøj, se nedenfor
```

## At rette i den

* **Sværhedsgraden** står i trinnene i `js/opgaver.js` (`ZIGZAG`, `ATOMER`,
  `ALKANER`, `ALKENER`): kædelængde, antal og størrelse af sidegrupper, og om
  dobbeltbindingen sidder for enden eller har cis/trans.
* **Replikker og det næste skridt på papirkortet** står i `js/data.js`.
* **Beskederne ved fejl** står i `js/tjek.js`.
* **Navngivningen og tegningens udseende** står i motoren
  (`../../molekylemotor/js/navngivning.js` og `struktur.js`) og gælder også
  tegnebrættet.

## Forenklinger

* Navngivning efter 1979/1993-reglerne, ikke 2013 (hvor den længste kæde vinder
  over dobbeltbindingen). Det er gymnasiebøgernes regler.
* Kun den klassiske cis/trans. E/Z hører til b6.1.
* Atommasserne er IUPAC 2021 med to decimaler, H 1,01, som i sc5.1. Ethanol er
  derfor 46,08 g/mol.
* På opgavefanerne kan et C kun have én dobbeltbinding, og kun enderne kan
  slettes (som i de gamle).

## Selvtest

`_selvtest.html` kræver en lokal server med `animationer/` som rod (motoren
hentes fra `../../molekylemotor/`, Kemichael fra `../../v2/kemichael/`). Den
kontrollerer navngivningen af carbonhydrider (også alle isomerer af C₄ til C₉),
molekylformel og molarmasse, seks serier af hvert sværhedstrin, tjekkets beskeder
ved de typiske fejl, tavlens regler på quizfanerne, at alle tre faner kan
gennemføres, at fanen Opløselighed og dens filer er væk, at knappen efter den
sidste isomer går videre, klistermærkerne (også at vinduet åbner tegnebrættet med det nye
klistermærke), den lette gennemgang (ingen præsentation, det store spørgsmål,
✓ Rigtigt, hintene, intet ryster), sproget, layoutet fra 520 × 380 til
1500 × 900 og papirkortet (i scenen, ingen statuslinje, Indsend svar grå uden
svar, intet bedømmes af sig selv, kortet bliver på opgaven, Start forfra ikke
på kortet, blink, og kortets højde i kortZone ved 1400 × 860, 1400 × 640 og
1024 × 640). Slutlinjen skal være ALT OK (12. dec. 2026: 141 påstande; 10. dec. 157 med
præsentationen; før fanen blev taget ud 194).
Tegnebrættet og resten af motoren testes i `../tegnebraet/_selvtest.html`.

## I menuen

Ja, fra 25. september 2026 som c4.2 i `animationer/kemi-c-filer/samling_c4.html`
(åbner på Zigzag). De gamle ligger i `kemi-c-filer/arkiv/` som
`c4.2_zigzag_oldversion.html`, `c4.3_isomeri_alkaner_oldversion.html`,
`c4.4_byg_alkaner_oldversion.html` og (fra 26. sept. 2026, fane 4)
`c4.5_spil_polaritet_oldversion.html` (spillet var fane 4 indtil 10. dec. 2026).

26. sept. 2026 blev C4 (dengang C6) omnummereret uden huller: 1 Alkaners kogepunkt, 2
Zigzagformler, 3 Tegnebræt, 4 Byg et fedtstof (`fedtstoffer`), 5
Umættet fedt?, 6 Substitution i benzin (`sc4.8`), 7 Fedt i chips (`sc4.9`).
Mappenavnene har beholdt de gamle numre.

## Let gennemgang 12. dec. 2026

Efter REGELSAET.md (let gennemgang, ingen ombygning; fanerne, tegnemotoren,
klistermærkerne i skuffen og Kemichaels besøg, når en hel fane er klaret, er
uændrede, og der er ingen nye figurer):

* **Præsentationen er taget ud** (R25): Start præsentation og Nej tak,
  `D.INTRO_*`, den fælles `praesentation.js` og `.css`, `startIntro` og
  genvejen K. `js/laerer.js` er skåret ned til rosen.
* **Stort spørgsmål og ✓ Rigtigt** (R6, R10): `body.stort`, og kortet bygger
  spørgsmålet med `spmHtml` og `NK.Papir.bliv` (`js/opgavefane.js`). Et vist
  svar får ikke fluebenet. Spørgsmålene: "Tegn molekylet på papiret som
  zigzagformel.", "Sæt et C på hvert carbonatom i zigzagformlen.", "Sæt de
  H-atomer på, som zigzagformlen ikke viser.", "Hvad er molekylformlen?",
  "Tegn 2-methylbutan (C₅H₁₂) som zigzagformel.", "Hvad hedder molekylet på
  tavlen?" og "Tegn en isomer af C₄H₁₀.". Beskederne begynder ikke længere med
  "Rigtigt.", fordi fluebenet siger det.
* **Zigzag → strukturformel har et mellemtrin** (R10, R20): rigtige H-atomer
  giver ✓ Rigtigt og "Et carbonatom har altid fire bindinger, så H-atomerne
  sidder på de bindinger, der ikke er tegnet.", og eleven trykker selv
  **Videre til molekylformlen**. Før sprang kortet videre af sig selv.
* **Bogens ord og ingen indledning** (R6, R7, R28): det næste skridt på kortet
  (`D.STATUS`) siger, at hver ende og hvert knæk er et C-atom, og på Isomerer,
  at isomerer har samme molekylformel, men forskellig strukturformel (bogens
  definition i 4.2). Tippet følger tegningen (`tegneStatus`): dobbeltbinding,
  sidegruppe eller bare videre. Ingen "Husk" eller "altså" i tjekkets beskeder.
* **Navne har hint i to trin** (R17): først hovedkæden, så sidegrupperne og
  cis/trans (Giv et hint → Næste hint → Vis svaret). Det holder kortet i
  kortZone i alle tre størrelser.
* **Intet ryster** (R23): et forkert felt får en rød kant i stedet for at
  ryste, en isomer, der allerede er fundet, lyser orange i listen,
  klistermærket i vinduet vrikker ikke, og knappen til næste formel i panelet
  pulserer ikke længere (kortets knap er vejen videre). Startpunktets lille
  animation med en kæde, der trækkes ud, er bevaret; den er rolig og forsvinder,
  når eleven begynder at tegne.
* **Rettede fejl:** vinduet med klistermærket dækkede kortets knapper (står nu
  under kortet), et tomt grønt felt efter en rigtig tegning på Navne, og den
  lille konfetti efter hvert svar.
* **Teorien** har fået alkenerne og cis/trans med et link til bogens 4.4.
* **Zigzag har intet loft ved molekylets antal C** (Niels samme dag: "næsten for
  nem ... så bliver man stoppet når man rammer loftet"). Eleven tæller selv
  C-atomerne i stregformlen. Tælleren i panelet viser kun, hvor mange der er
  tegnet ("5", ikke "5 af 7"), tippet på kortet siger "Tæl C-atomerne i
  stregformlen, og tryk Indsend svar, når zigzagformlen er færdig." (`tegnTael`),
  og Indsend svar kan trykkes, så snart der er en kæde. Et forkert antal giver
  "Zigzagformlen har 5 C-atomer. Det er for mange, så tæl C-atomerne i
  stregformlen på papiret." (eller for få) uden at røbe tallet. Tavlens grænse
  er 20 C (`LOFT` i `js/sim_zigzag.js`). Navne og Isomerer beholder loftet, fordi
  formlen står i spørgsmålet dér.

Afvigelser fra bogen (R28): cis/trans står i B-bogens B3.4, ikke i C-bogen, og
alkenerne er C-bogens 4.4. Felterne til formlen og navnet står stadig i panelet.

## Kortet Tavlen 17. dec. 2026

Niels godkendte den lette gennemgang ("zigzag er fint, men jeg synes nogle gange det kan være for svært at slette formlerne igen. Der må gerne være et lille panel ude i siden der froklarer genvejer/regler... og måske herunder en rengør-tavle-funktion").

* Panelet har på alle tre faner kortet **Tavlen** under opgavekortet: genvejene (Træk fra et C-atom: ny binding; Klik på en binding: dobbelt eller enkelt; Højreklik på en ende: slet den; Ctrl + Z: fortryd) og knappen **Ryd tavlen** (samme som tasten R, kan fortrydes med Ctrl+Z).
* Zigzag → stregformel viser i stedet genvejene til C og H (klik: sæt et C / et H mere; højreklik: fjern det igen), og Ryd tavlen fjerner de satte C-atomer (trin 1) eller H-atomer (trin 2), ikke zigzagformlen.
* Navne: kortet kun ved Byg ud fra navnet, linjen om dobbeltbindingen kun ved alkenerne. Isomerer: ingen linje om dobbeltbindingen.
* Ryd tavlen er grå, når der intet er at rydde, og når opgaven er løst (`kanRydde()` i hver fane, knappen kobles på i `opgavefane.js`).
* Lave skærme (højde under 620 px) får et tættere kort, så Serien stadig kan ses ved 1229 × 552.
* Selvtesten har 13 nye påstande om kortet ("Tavlen: ..."). ?v=17dec på de rettede filer.
