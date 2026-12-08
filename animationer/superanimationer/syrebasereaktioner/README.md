# Syre/base-reaktioner (tidligere sc7.1)

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun
filer inde fra sig selv, bortset fra papirkortet og teorien i `../faelles/` og
Kemichael (`../../v2/kemichael/` og `../kemichael/`), som kun er med for
kaffekoppens skyld på fane 1 (se "Den lette gennemgang" nedenfor).

Den afløser `animationer/kemi-c-filer/c7.1_syrebase_reaktioner.html` og er i
menuen fra 26. sept. 2026; den gamle ligger i `kemi-c-filer/arkiv/`.

## Bestillingen (september 2026)

1. **Pointen:** I en syre-base-reaktion flytter én hydron (H⁺) fra syren til
   basen. Syren bliver til sin korresponderende base, og basen til sin
   korresponderende syre.
2. **Afløser c7.1.** Med fra den gamle: de otte reaktioner, spørgsmålet om,
   hvem der er syren, produkterne med en forklaring på hvert forkert svar,
   hydronen, der flyver fra syren til basen, parrene i to farver (blå og
   lilla) og skemaet med alle parrene til sidst. Brugerens ønsker: mere
   træning, og at man selv kan trække hydronen fra syren over til basen.
3. **Naboerne:** pH-skalaen (c7.2), pH-beregninger (c7.3) og titreringen
   (c7.4 og sb3.2) røres ikke. Syrestyrke og pKs vises ikke; tabelværdierne
   bruges kun inde i modellen.
4. **Loftet:** tre faner. To partikler på scenen i fane 1, ti faste
   reaktioner der. Fane 2 og 3 har tre sværhedsgrader og laver selv nye
   reaktioner (Let 10, Middel 30, Svær 33 forskellige).
5. **Layoutet:** scene plus panel. Molekylerne fylder scenen i fane 1, en
   tavle fylder den i fane 2 og 3.

## Tre faner

**1 Hydronen** (`#hydron`). To partikler står som strukturformler med frie
elektronpar (gule prikker, som i sc3.1); syren står altid til venstre. Eleven
tager fat i et H og slipper det på den anden partikel. Den venter lige uden
for det frie elektronpar, til eleven trykker Indsend svar. Når H'et løftes, bliver bindingens elektronpar
hjemme som et frit par, og atomet får en minusladning mere: det, der flyver,
er H⁺. Slippes hydronen på basen, lander den på det nærmeste frie par, og
basen får en plusladning mere. Først da kommer produkterne og parrene i
skemaet under scenen. Ti reaktioner fra HCl + H₂O til HCO₃⁻ + OH⁻: de otte
gamle minus HF og HBr (de er i træningen) plus HCl + NH₃, H₃O⁺ + OH⁻ og
CH₃COOH + OH⁻. Kortet Syre/base-par samler parrene fra de løste reaktioner
(den gamle sluttabel, men udfyldt undervejs).

* Et H fra basen sluppet på syren hopper tilbage med en forklaring:
  "NH₃ afgiver ikke en hydron …" eller for en amfolyt "H₂O kan godt afgive
  en hydron, men over for HCl optager den en".
* Et H på C (eddikesyre) sidder fast og ryster.
* Knappen: Giv hint → Vis svaret → Næste reaktion. Efter alle ti går den
  videre til Parrene. Tallene 1-10 i panelet springer til en reaktion.
* Påskeægget: en hydron sluppet i kaffekoppen på bordet. Kemichael kommer ind
  med en af tre replikker (`D.KAFFE_SUR`), og hydronen flyver hjem.

**2 Parrene** (`#par`). En hel reaktion på tavlen. Fire mærkater (syre, base,
korresponderende base, korresponderende syre; "korresp." kun på en meget smal
skærm, hvor ordet ikke kan stå fire gange) skal hen under de rigtige formler, trukket
eller med to klik. Mærkaterne har parrenes farver fra start. Produkterne
står i tilfældig orden, så parrene ikke altid står over hinanden.

**3 Produkterne** (`#produkter`). En reaktion på tavlen med to tomme
pladser efter pilen. Nederst sidder formler som magneter: de to rigtige og
de fejl, elever laver. Træk (eller klik) dem op. Et forkert svar hopper
tilbage med en forklaring, der passer til fejlen. Tavlen tæller, hvor mange
der er løst i træk uden fejl og uden Vis svaret, og husker rekorden pr.
sværhedsgrad.

Parrene kommer før Produkterne fra 8. dec. 2026 (brugerens valg): først gøres
det med molekyler, så aflæses en færdig reaktion, og til sidst finder eleven
selv produkterne.

Sværhedsgraden er fælles for fane 2 og 3:

| Niveau | Reaktionerne |
|--------|--------------|
| Let | en syre eller en base med vand (HCl, HBr, HF, HNO₃, CH₃COOH, HCOOH, NH₃, CH₃COO⁻, HCOO⁻, F⁻) |
| Middel | en syre og en base uden vand (også H₃O⁺, NH₄⁺ og OH⁻) |
| Svær | svovlsyre, phosphorsyre og kulsyre og deres ioner, med vand, H₃O⁺, OH⁻, NH₃, NH₄⁺ eller eddikesyre |

## Modellen

`js/model.js` regner alt ud af `js/data.js`; intet svar er skrevet i hånden.

* **Stofferne** hedder `familie:n`, fx `po4:3` (H₃PO₄). n er antallet af
  hydroner, og ladningen er n + q0. Den korresponderende base er n − 1.
  Formlen skrives ud fra familien (`NK.Syrebase.formel`).
* **Hvem er syren?** For begge retninger regnes logK = pKs(basens
  korresponderende syre) − pKs(syren). Den største vinder. Selvtesten tjekker,
  at det giver den syre, hver af de ti reaktioner i fane 1 har.
* **Træningens par** (`NK.Syrebase.gyldig`): ikke to fra samme familie
  (undtagen H₃O⁺ + OH⁻); kan begge afgive, skal den ene retning være mindst
  10⁶ gange bedre (derfor er HCO₃⁻ + H₂O ikke med); uden vand skal
  reaktionen forløbe (logK > 0); med vand må den være svag, men ikke under
  logK = −11 (derfor er SO₄²⁻ + H₂O ikke med).
* **De forkerte svar** (`NK.Syrebase.forkerte`): ladningen glemt (Cl, H₃O),
  fortegnet vendt (Cl⁺), rollerne byttet (H₂Cl⁺, OH⁻ fra vandet), to hydroner
  (HPO₄²⁻ fra H₃PO₄) og H₂ eller H⁺. Hver har sin forklaring.
* **Mærkaterne** (`NK.Syrebase.maerkeFejl`): forklaringen afhænger af fejlen:
  syre eller base efter pilen, korresponderende før pilen, syre på en amfolyt,
  der her optager en hydron, osv.
* **Strukturerne** (`NK.Mol`): atomer og bindinger står i `D.STRUKTUR`. Antallet
  af frie par er (valenselektroner − ladning − bindinger) / 2, og de lægges i
  de største huller mellem bindingerne. Når et H fjernes, falder atomets
  ladning med 1 (parret bliver), og når et H sættes på et frit par, stiger
  basens atoms ladning med 1. Selvtesten tjekker oktetreglen for alle
  strukturer og for alle 34 måder, en hydron kan flyttes på.

## Filer

```
index.html            tre faner, panelerne, teorien og rundvisningen
css/stil.css          alt udseende (som sc4.6 plus tal-knapper, parlisten og
                      sværhedsgraden). NB: decimaltal med PUNKTUM i CSS
js/kerne.js           NK-navnerum, formler, lærred, localStorage (som sc4.6)
js/data.js            familierne, pKs, sværhedsgraderne, strukturerne og de ti
                      reaktioner (tekst, goer eller spm, hint)
js/model.js           NK.Syrebase (roller, træning, forkerte svar, mærkater)
                      og NK.Mol (strukturerne og de frie par)
js/tegning.js         rum og bord, strukturformler, hydronen, skemaet med
                      klammerne, tavlen, brikker og pladser
js/sprites.js         lageret til ChatGPT-figurerne i bil/ (tavle, svamp, kridt);
                      kemichael.js lægger koppen og Kemichael til
js/tavle.js           det, fane 2 og 3 deler: layout, brikker, sværhedsgrad
js/skort.js           papirkortet i scenen (samme fil i sc7.1, sc7.2 og sc7.3)
js/sim_hydron.js      fane 1
js/sim_produkter.js   fane 3 (Produkterne)
js/sim_par.js         fane 2 (Parrene)
js/laerer.js          Kemichael og kaffekoppen på fane 1 (kun påskeægget)
js/rundvisning.js     rundvisningen bag "?"
js/app.js             faneskift, teori, tastatur og tegneløkken
bil/                  ChatGPT-figurerne (WebP); er de ikke klar, tegner
                      js/tegning.js den gamle tavle
_selvtest.html        udviklerværktøj, se nedenfor
```

## At rette i den

* **En ny reaktion i fane 1:** en linje i `D.HYDRON` (a, b, syre, tekst, goer eller
  spm, hint). `goer` er handlingen, der står fedt på sin egen linje ("Træk
  hydronen fra HCl over på vandmolekylet."); har reaktionen et spørgsmål (`spm`),
  står det fedt, og efter det "Svar ved at trække et H fra syren over på basen".
  og strukturer i `D.STRUKTUR` for de stoffer, der ikke har en. Koordinaterne
  er i bindingslængder med y nedad. Syrens H og basens frie par vender helst
  mod +x; molekylet til højre spejles.
* **Flere stoffer i træningen:** en familie i `D.FAM`, pKs i `D.PKS` og
  stoffet i en liste i `D.NIVEAUER`. Modellen finder selv de gyldige par.

## Forenklinger

* Alle reaktioner skrives med ⟶. Om en reaktion er en ligevægt, og hvor langt
  den forløber, hører til pH og syrestyrke. pKs bruges kun til at afgøre, hvem
  der er syren, og hvilke par træningen må bruge.
* Strukturerne tegnes plant med frie par som prikpar. Svovl og phosphor tegnes
  med dobbeltbindinger til O (udvidet oktet), og i salpetersyre står NO₂ som
  en gruppe, så der ikke skal vises formelle ladninger.
* Hydronen lander på det frie par, den slippes nærmest. I carboxylat og
  hydrogencarbonat er det altid det negative O.
* I fane 1 flytter kun én hydron pr. reaktion, også i kulsyre og phosphorsyre.

## Den lette gennemgang (8. dec. 2026)

Efter REGELSAET.md, "Den lette gennemgang". Motoren, fanerne og forløbet er
de samme; det her er rettet:

* **Kemichael er taget ud, undtagen ved kaffen:** præsentationen (Start
  præsentation / Nej tak, tasten K) og rosen efter ti er væk. Kaffekoppen på
  fane 1 og påskeægget med hydronen i kaffen er blevet (brugeren 8. dec. 2026:
  "kaffekoppen skulle blive i de 2 forsøg hvor den spillede sammen med resten
  af animationen"). `js/laerer.js` har kun det tilbage, og
  `../kemichael/superanimation.js` lader koppen stå, fordi `K.paa` får
  `kopBestilt: true`. På Parrene og Produkterne er der ingen kop.
* **Fane 1 er venligere:** syren står altid til venstre, og en sluppet hydron
  venter lige uden for det frie elektronpar, så prikkerne kan ses (brugeren
  8. dec. 2026).
* **Parrene før Produkterne** (se Tre faner).
* **Første opgave kan forstås uden at læse:** fane 1 har handlingen fedt på
  sin egen linje (`goer`); fane 2 og 3 har spørgsmålet først og fedt.
* **Bogens ord (Kemibogen C 7.1):** syre/base-reaktion, syre/base-par,
  optage en hydron (ikke "tage imod"), korresponderende skrevet ud på
  mærkaterne og i parlisten. Teorien slutter med amfolytter.
* **Ny tavle fra ChatGPT (R27):** tavlen med ramme og kridtholder, svampen og
  kridtet i `bil/`. Tavlen tegnes i ni stykker (`niStykker` i `js/tegning.js`),
  så hjørnerne holder formen, og den grønne flade strækkes til scenen.
  Kilderne og prompterne ligger i
  `NK_Undervisning/animationsforslag/syrebasereaktioner-figurer/`.

## Genveje

<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> fane · <kbd>R</kbd> forfra · <kbd>H</kbd> rundvisning ·
<kbd>T</kbd> teori · <kbd>Enter</kbd> næste · <kbd>Esc</kbd> luk

## Selvtest

`_selvtest.html` skal åbnes gennem en lokal server med `animationer/` som rod
(papirkortet hentes fra `../faelles/`). Den tjekker formlerne, rollerne mod pKs,
træningens par, strukturerne før og efter hver mulig overførsel, de forkerte
svar, alle mærkater på alle stoffer, forløbet i de tre faner med musen, at
præsentationen og rosen er væk, at koppen og påskeægget virker på fane 1, at
syren står til venstre, at hydronen venter uden for parret, bogens ord, sproget og layoutet fra
520 × 380 til 1500 × 900, også at tavlens ramme holder sig i scenen.
Sidst kørt: ALT OK, 8. december 2026 (den lette gennemgang).

## Papirkortet (6. nov. 2026)

Brugerens beslutning 4. nov. 2026: alle aktive animationer har papirkortet
(`../faelles/papirkort.css` og `papirkort.js`, `<body class="papirkort">`).
Kortet bygges af `js/skort.js`; pladsen og opbygningen står sidst i
`css/stil.css`. Beskrivelserne ovenfor af knappen i opgavekortet og linjen
under scenen gælder den gamle udgave; nu gælder dette:

* På alle tre faner står opgaven, hintet, beskeden ved en fejl, forklaringen
  og knapperne på ét lyst kort øverst i midten af scenen (`#hydron-skort`,
  `#prod-skort`, `#par-skort`). Der er ingen linje nederst. Giv hint er en
  stille knap med gul kant (Giv hint, Vis svaret).
* **Indsend svar** bedømmer. Fane 1: en hydron sluppet på den anden partikel
  bliver ved det nærmeste frie elektronpar (lyser gult), til eleven trykker
  Indsend svar; først da reagerer basen, eller hydronen flyver hjem med
  forklaringen. Den ventende hydron kan trækkes videre eller klikkes hjem.
  Fane 2: formlerne på pladserne vælger kun; et klik på en plads tømmer den.
  Fane 3: mærkaterne vælger kun; et klik på et mærkat under en formel sender
  det tilbage. Indsend svar er grå, til begge pladser eller alle fire
  mærkater er fyldt. Et rigtigt svar bliver stående, et forkert ryger af med
  sin forklaring. Enter er Indsend svar.
* Efter et rigtigt svar bliver kortet på opgaven med forklaringen, og
  Næste reaktion eller Ny reaktion står, hvor Indsend svar stod (efter alle
  ti på fane 1: Videre til Parrene). Et klik i scenen imens får kortet til
  at blinke. Start forfra ligger i panelet.
* Panelet har tallene 1 til 10 (fane 1), sværhedsgraden og tælleren I træk
  uden fejl (fane 2 og 3).
* Lærredet sætter pladsen øverst af til kortet (`kortZone`); selvtesten
  måler kortets højde i alle tilstande ved 1400 × 860 og 1100 × 700.
* Molekylenavne: ingen at rette (H₂ står kun som formel på en forkert brik).

## I menuen

I menuen fra 26. sept. 2026 som c7.1 i `kemi-c-filer/samling_c7.html`. Den gamle
ligger i `kemi-c-filer/arkiv/c7.1_syrebase_reaktioner_oldversion.html`.
