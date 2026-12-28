# Polysaccharider (B7.3), generation 3

Åbn **`index.html`**. Animationen henter sine egne filer og `../faelles/`. Den hørte
før til `sb7.3_polysaccharider` (9. nov. 2026, gen 2). Gen 3-udkastet er bygget
19. dec. 2026 i gen 3-køen på `../faelles/opgavemotor.js` efter
`REGELSAET.md` R1-R33. Gen 2's kode ligger i `~/NK_Undervisning_tungt/gen2-arkiv/`,
når udkastet er godkendt.

**Pointen i én sætning:** Stivelse, glykogen og cellulose er alle kæder af
glucose bundet sammen ved kondensation, og bindingerne gør forskellen:
α-1,4 giver en spiral, α-1,6 giver forgreninger, og β-1,4 giver lige kæder,
der binder sig til fibre og ikke kan spaltes af kroppens enzymer.

## Sjælen fra gen 2, der er flyttet med

- Eleven bygger selv kæden: vælger α- eller β-glucose, klikker på OH-grupperne,
  ser vandet blive fraspaltet og trækker i den nye β-glucose for at vende den om.
- **Byg videre:** kæden vokser, ses på afstand som sekskanter og snor sig som en
  spiral (amylose) eller lægger sig side om side med hydrogenbindinger (cellulose).
- **Kapløbet** mellem amylose, amylopectin og glykogen med 30 enheder og 1, 3 og 9
  ender, hvor et enzym spalter én enhed af ad gangen fra hver ende.
- **Lupperne** med triiodidionerne inde i spiralen af amylose, amylase, der spalter
  spiralen til maltose med et vandmolekyle pr. spaltning, og amylase, der preller af
  på cellulosen.
- Kartoffel og vat som de to prøver.

## Fanerne

| Fane | Slags | Nye fagord | Spørgsmål |
|---|---|---|---|
| 1 Byg kæden | Forsøg og begreb | kondensation, glykosidbinding, α-1,4, maltose, polysaccharid, amylose, (C₆H₁₀O₅)ₙ, cellulose, β-1,4, hydrogenbinding mellem kæderne | 11 |
| 2 Forgreninger | Forsøg og begreb | amylopectin, α-1,6, forgrening, glykogen, ender | 4 |
| 3 Spyt og iod | Forsøg og begreb | iodopløsning, triiodidion, blåsort og gulbrun, amylase, hydrolyse, kostfibre | 5 |

Ingen fane er en regnefane, så ingen har kontakten Trin for trin / Regn selv (R33).

**1 Byg kæden** (`js/sim_kaede.js`, `js/data_kaede.js`), fuldt stilladseret med klik,
træk og valg mellem tre:
1. *Maltose* (bogens figur b7-maltose-dannelse gjort levende): klik på OH-gruppen på
   carbonatom 1 i den venstre glucose og på carbonatom 4 i den højre (et forkert klik
   siger, hvilket carbonatom det var), ringene glider sammen, og vandet står som "?"
   til højre for ringene (maltose + H₂O, aldrig ved navnet maltose, som først kommer, når
   vandet er på plads); hvilket molekyle fraspaltes (H₂O), hvad hedder bindingen (α-1,4, flyver op over
   bindingen), og maltoses formel C₁₂H₂₂O₁₁.
2. *Amylose* begynder med maltose: klik på α-glucose (β-glucose giver gen 2's
   forklaring), den bindes på af sig selv; hvor sidder oxygenatomerne (under ringene);
   Byg kæden videre (18 enheder, spiral); molekylformlen (C₆H₁₀O₅)ₙ.
3. *Cellulose*: klik på β-glucose, træk i den nye ring for at vende den om (slippes den
   før halvvejen, drejer den tilbage); hvor sidder oxygenatomerne (skiftevis over og
   under); Byg kæden videre; hvad hedder bindingen mellem to OH-grupper,
   de røde prikker (hydrogenbinding).
4. Ekstraopgaven *Tre glucoseenheder*: to vandmolekyler og C₁₈H₃₂O₁₆.

**2 Forgreninger** (`js/sim_gren.js`, `js/data_gren.js`):
1. *Amylopectin*: haworthformler med numre; hvad hedder bindingen i forgreningen (α-1,6).
2. *Kapløbet*: hvilket molekyle har flest forgreninger, eleven sætter et enzym på hver ende,
   gætter, hvilket molekyle der først bliver spaltet helt (gratis gæt), og først da begynder
   spaltningen i halv fart efter godt et sekunds ro. Placeringerne står først efter gættet
   (R13), og "Se igen" viser spaltningen forfra. Til sidst hvorfor (flest ender).

**3 Spyt og iod** (`js/sim_iod.js`, `js/data_iod.js`), den sidste faglige fane:
1. *Iodprøven*: kartoffelskive og vat i petriskåle; dryp iodopløsning med dråbeflasken;
   lupperne kommer frem over prøverne; hvor ligger triiodidionerne, og hvorfor bliver
   vattet ikke blåsort.
2. *Spyt*: kogt stivelse og vat i vand i to reagensglas i stativet; tilsæt spyt med
   pipetten, sæt glassene i vandbadet ved 37 °C (skiltet viser 10 minutter, lupperne viser
   amylase og vandet), dryp iodopløsning i; hvorfor ikke blåsort, hydrolyse, og hvorfor
   amylase ikke kan spalte cellulose (kostfibre).
3. Udfordringen *Tre hvide stoffer* (R29): glas A, B og C med glucose, stivelse og
   cellulose i vand. Kun B bliver blåsort, og cellulosen ligger uopløst i C.
4. Bonusopgaven *Det hele samlet* (`js/sim_bonus.js`) prøver stoffet fra alle tre faner af:
   tre spørgsmål om bindingen i den gule ring på et kædestykke uden numre (β-1,4, α-1,4 og
   α-1,6), hvilket af molekylerne A, B og C der bliver blåsort, hvilket amylase ikke kan
   spalte, og hvor meget vand der bruges til at hydrolysere en kæde med fem enheder.

Der er ingen highscore. Spillet *Hvilken binding?* blev til de tre første spørgsmål i
bonusopgaven (Niels 27. dec. 2026).

## Figurerne (R27)

Nye fotos 19. dec. 2026 uden gen 2's figurer som forlæg: kartoffelskiven, vattet og
petriskålen (`foto/kartoffel.webp`, `vat.webp`, `petriskaal.webp`; prompter, originaler og
`vaerktoej/lav_poly.py` i `~/NK_Undervisning/animationsforslag/polysaccharider-figurer/`).
Reagensglas, stativ, vandbad, varmeplade, dråbeflaske og pipette er fra de løftede
B-animationer (`dnph_og_tollens`, `oxidation_af_alkoholer`). Laboratoriet er
`faelles/fotorum.js`. Molekylerne, spiralen, enzymerne, ionerne og væskerne tegnes af koden. Sekskanterne er matte
med en mørk kant og små røde oxygenatomer uden glans, og spiralen har de tre bageste enheder i
hver omgang i en bleg farve (27. dec. 2026: "mindre bolsche-agtige").
Vattet i reagensglasset i udfordringen er fotoet af vattet, klippet ind i glasset.

## Filerne

```
index.html          siden og teorien
css/stil.css        kopieret fra dnph_og_tollens; teoriens tegning nederst
js/kerne.js         fælles hjælpere (uændret)
js/data.js          spiralen, kapløbets molekyler og farverne
js/data_*.js        opgaverne på hver fane
js/hj.js            skrift, papir, skilte, fotoene, reagensglasset og køen (fra dnph_og_tollens)
js/enhed.js         en glucoseenhed som haworthformel og sekskant, cellulosekæderne side om side
js/tegning.js       rammer, enzymer, triiodidioner, vand, lupper (gen 2, uden tavlen)
js/sim_*.js         scenerne; sim_bonus.js tegner bonusopgaven inde i sim_iod.js
js/rundvisning.js   rundvisningen (kun TURE er ny)
js/app.js           faneskift, teorien, tastatur og tegneløkken
_selvtest.html      selvtesten
```

## Forenklinger (som i gen 2)

- Kæden vokser ved, at en hel glucose bindes på enden. I planterne bygges kæden af enzymer.
- Haworthformlerne har ingen hydrogenatomer på ringen, som i bogen.
- Spiralen har seks enheder pr. omgang (skrevet efter hukommelsen i gen 2).
- Kapløbet: 30 enheder pr. molekyle, og enzymerne kaldes bare enzymer.
- Amylase spalter spiralen i stykker med præcis to enheder (maltose).
- 10 minutter ved 37 °C for spyt på stivelse er skrevet efter hukommelsen.

## Selvtest

`node ~/NK_Undervisning/gen3/vaerktoej/selvtest.mjs polysaccharider`: modellen mod bogen
(formlerne, bindingerne under ringene i amylose og skiftevis i cellulose, seks enheder pr.
omgang, 1, 3 og 9 ender, glykogen først), vandets plads ved maltosen, gættet før kapløbet og
den halve fart, bonusopgavens seks figurer, alle opgaver kan gennemføres, forkerte klik og svar
forklares, R13-pladserne, sproget, titlerne (R32), kortets højde og spørgsmålets linjer i
1229 x 552, 1536 x 690 og 1920 x 1080, start med ødelagte fremskridt og gen 2's nøgler, og
de fælles regler fra `faelles/_selvtest_t28.js`.

## Status

Gen 3-udkast bygget 19. dec. 2026 i køen. Rettet 27. dec. 2026 efter Niels' gennemsyn (vandets
plads, spørgsmålet om hydrogenbinding, roligere tegninger, gæt og halv fart i kapløbet, bonusopgave
i stedet for highscore). Godkendt og sat ind 27. dec. 2026.
