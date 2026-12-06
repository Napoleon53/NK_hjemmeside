# sc6.2 Formel og aktuel koncentration

Superanimation om ionerne i en saltopløsning: Den formelle koncentration *c*(salt) er koncentrationen af det, der er hældt i. En ions aktuelle koncentration [ion] følger af antalsforholdet mellem saltet og ionen i reaktionsskemaet. Hører til Kemibogen C 6.2 (afsnittet "Prøv selv" og to links i kapitlets slides). Åbn `index.html`. Ingen `fetch` og ingen moduler, så den virker fra harddisken. Link-kode `c6.2`; direkte links `#opl`, `#ioner` og `#bland`.

## Runde T28c (5. dec. 2026): highscore på egen fane, slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Highscoren har sin egen fane 4, "Highscore" (R26).** Find flasken er
  flyttet fra fane 2 og har **Spil på tid** og **Øv uden tid**. Fane 3
  peger videre til den. Listen `sc6.2` og rekorden er de samme som før.
* **Ekstraopgaver (R14).** "Aluminiumsulfat" på fane 1, "Fra masse til ion"
  på fane 2 og "Husk antalsforholdet" på fane 3 er frivillige og står sidst.
  "To salte i ét glas" er en frivillig udfordring (R29). Fane 1 havde 13 lette
  valg. 6. dec. 2026 (Niels: "du må gerne gøre en opgave frivillig") blev
  "Sukker" også ekstraopgave, så fane 1 har 11.
* **Slutfejring (R30)** med knappen "Highscore →" og **Nulstil alt (R31)**.

Selvtest ALT OK (236 påstande), 6. dec. 2026 (T28c).

## Runde T17 (1. dec. 2026): hele animationen bygget om

Niels: "Du har netop lavet en fremragende 6.1... du må gerne gå videre til c6.2 nu". T17 (Opløsningen), T35 (Ionerne) og Blandinger er taget i samme omgang efter `../REGELSAET.md` R1-R26. Den gamle udgave (paneler, 15 salte, 13 opgaver) ligger i git før 1. dec. 2026 kl. 22 (commit `a86d1292`) med Niels' ord fra runde 2-5 (21. nov.) i sin README. Runde T17b nedenfor er Niels' første rettelser.

Alle tre faner kører på den fælles motor `../faelles/opgavemotor.js` og har intet panel.

| # | Fane | Slags | Opgaver | Pointe |
|---|------|-------|---------|--------|
| 1 | Fra salt til ioner (før Opløsningen) | forsøg og begreb | Natriumchlorid, Calciumchlorid, Natriumsulfat, Aluminiumsulfat, Sukker | hele formelenheder bliver til ioner, når eleven rører rundt, og ionerne kan tælles |
| 2 | Regn på ioner (før Ionerne) | regning og et spil | Vælg tallene, Skriv tallene, Fra ion til salt, Fra masse til ion, Find flasken (highscore) | hver CaCl₂ giver to Cl⁻, så [Cl⁻] = 2 · *c*(CaCl₂), også baglæns og fra massen |
| 3 | Blandinger | begreb, så regning | To glas i ét, Læg stofmængderne sammen, Husk antalsforholdet, To salte i ét glas | stofmængder lægges sammen, koncentrationer gør ikke |

**Det, der er nyt i forhold til før**

* **Fane 1 er bogens figur gjort levende** (figuren i C 6.2): Én skefuld er én formelenhed i luppen. Saltet ligger på bunden, og formelenhederne er hele, til eleven har rørt rundt med glasspatelen. Så slipper ionerne hinanden. Én formelenhed eller ion er 0,10 M, altså ét stykke af en søjle. Når eleven har svaret, flyver kuglerne fra luppen over i søjlen og stables. Farverne er bogens (kationer røde, Cl⁻ blå), og søjlerne er delt i "Hældt i" og "I opløsningen".
* **Ingen opgave kan løses ved at klikke, til en søjle rammer et mål** (R9). Målstregen og "Lav en opløsning, hvor [Cl⁻] = 0,30 M" er væk.
* **[NaCl] = 0 M** og **sukker** er nye, fordi de er pointer i C 6.2 (fokusspørgsmål 2 og 4).
* **Fane 1 er fuldt stilladseret** (R12): hver opgave har fire til seks trin, og hvert svar er et valg mellem tre.
* **Niveauerne Let, Middel og Svær er væk.** Opgaverne kommer i fast rækkefølge, og Nye tal findes på fane 2 og 3, når opgaven er løst (tre eller fire sæt med nye salte).
* **Blandinger:** Blandingsglasset står mellem A og B, så glassene hælder fra hver sin side. Opgave 1 er kun begreb: [Cl⁻] er den samme, og [Na⁺] halveres. Fra runde 2-5 er bevaret: klik på glas A og glas B, tydelige glas med etiket, den stiplede linje ved det gamle niveau, volumenet aflæses, og ingen tekst lægger volumener sammen.
* **Highscore** (R26): "Find flasken" er opgave 5 på fane 2. Ti ioner; eleven klikker på den af fem flasker, der har den aktuelle koncentration på sedlen. De forkerte flasker er typiske fejl (antalsforholdet glemt, ganget i stedet for divideret, en anden ion). Listen `sc6.2` venter i `.claude/highscore/NAESTE.md`.
* **Ordene er bogens:** formelenhed, reaktionsskema og volumen (før: opløsningsskema, tallet foran ionen, rumfang).
* **Phosphat, carbonat, jern(III) og bly er ude.** De første tre reagerer med vandet, så [ion] ikke passer med beregningen.

## Runde T17b (1. dec. 2026): Niels' rettelser

* **"Måske skal det være tydligere ved [NaCl] .. at man lige nu skal kigge på tegningen og tæller hvor mange sammensatte NaCl der er tilbage efter de er opløste."** Trin 6 i Natriumchlorid spørger nu "Hvor mange hele NaCl er der tilbage i luppen?". Et skilt viser, hvordan en hel NaCl ser ud, med feltet til svaret, og luppen har gul kant, mens der spørges om noget, der skal tælles. [NaCl] = 0 M følger af svaret. Calciumchlorid slutter med [CaCl₂] (samme skilt, uden felt), som figuren i bogen.
* **"Hm jeg er ikke helt vild med denne formulering.. for det handler jo ikke om koefficienter men antalsforhold."** Ordet koefficient er væk i hele animationen. Forklaringerne siger "Hver CaCl₂ giver to Cl⁻" og "Der er dobbelt så mange Cl⁻, som der var CaCl₂". Arket på fane 2 har antalsforholdet (1 : 1 : 2) under reaktionsskemaet.
* **"i fane 3.. så foretrækker jeg næsten at glassene er større og udelukkende er mikrotegninger.. så er det ikke så abstrakt som de loops gør dem til."** Lupperne er væk. Glassene er store, og ionerne er tegnet direkte i væsken som i bogens figur. Hver ion er 0,010 mol i alle fire opgaver. Ionerne følger med, når der hældes, og står svagt tilbage i det tomme glas ("før"). Glassene er på 250 mL, når blandingen er 200 mL, og ellers på 300 mL. Skalaens tal står uden for glasset, så de ikke ligger under ionerne.

## Filer

```
index.html            rammen: tre tomme faner, teorien og rundvisningen
css/stil.css          grundstilarket fra sc6.1 og nederst det, der er særligt her
js/kerne.js           hjælpere, tal og lærred (som sc6.1)
js/data.js            saltene og alle opgaver og tekster (feltforklaring øverst i ../faelles/opgavemotor.js)
js/sprites.js, tegning.js   krukken, vægten, målekolben, flasken, literglasset og spatlen (som sc6.1)
js/hj.js              arket, skiltene, reaktionsskemaet, ionerne (H.ION), luppen, bægerglasset og køen af bevægelser
js/sim_opl.js, sim_regn.js, sim_bland.js   de tre scener (fast mål 1200 x 400)
js/rundvisning.js, app.js   rundvisningen bag ?, faneskift, genveje, tegneløkke
../faelles/opgavemotor.js, highscore.js   motoren og spillet
_selvtest.html        udviklerværktøj (179 påstande, ALT OK 1. dec. 2026), også i 1229 x 552, 1536 x 690, 1920 x 1080 og 1024 x 460
_sprites.html         udviklerværktøj: tegningerne alene
```

**Gemte fremskridt** ligger under nye navne (`nk-sc6.2-opl2`, `-ioner2` og `-bland2`), fordi opgaverne er nye. Elever begynder forfra.

**At rette i den:** saltene står i `S` i `js/data.js`, ionernes farver og størrelser i `H.ION` i `js/hj.js`, spillets salte og koncentrationer i `D.SPIL` og `D.SPIL_MAAL`. Tallene på fane 3 skal give et helt antal ioner (0,010 mol pr. ion), højst ca. 6 ioner pr. 100 mL og højst 300 mL i blandingen.

## Forenklinger

* Alle salte regnes som helt opløst og helt delt i ioner. Der er ingen ionpar og ingen hydrolyse af Al³⁺.
* Luppen på fane 1 viser formelenheder, som bogens figur. Et fast salt er i virkeligheden et iongitter.
* Vandet fylder 1,00 L, også når saltet er i. På fane 3 er volumenet af en blanding summen af de to volumener; det passer godt i fortyndede opløsninger, og ingen tekst siger det som en regel.
* Luppen på fane 2 viser forholdet mellem ionerne og ikke koncentrationen. På fane 3 er hver tegnet ion 0,010 mol.
* Stofmængder fra en masse er afrundet til tre betydende cifre, før der regnes videre, så tallene passer med arket.

## Figurrunde 4. dec. 2026

Glasset på 1 L er nu sc6.3's godkendte ChatGPT-glas (`bil/glas1l.webp`, 180 x 240), foldet ind, så indersiden ligger, hvor `MAAL.glas1l` siger (x 22-158, y 18-222). Stregerne ligger i `sprites/glas1l_streger.svg` og tegnes oven på. Indtil billedet er hentet, tegnes `sprites/glas1l.svg`. Anden runde samme dag: Målekolben, flasken, krukken og skeen er de samme ChatGPT-tegninger som i sc6.1 (`bil/maalekolbe.webp`, `bil/flaske.webp`, `bil/pulverglas.webp`, `bil/spatel.webp`). Væsken i målekolben klippes til `MAAL.maalekolbe.indre` (boblens inderside målt i billedet); mærket ligger i `sprites/maalekolbe_streger.svg`. De store glas på fane 3 tegnes stadig af koden.

Billederne, prompterne og `proces.py` ligger samlet for hele gruppen af animationer med bægerglas (sc2.1, sc2.2, sc2.4, sc7.5, sc8.2, sc6.1, sc6.2) i `~/NK_Undervisning/animationsforslag/baegerglas-figurer/`.
