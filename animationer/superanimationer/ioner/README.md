# Ioner (samlet 5. dec. 2026, tredje generation)

Superanimation til Kemibogen C 2.1 "Ioner" og 2.2 "Ioners navne": fra atom til ion, ladningen ud fra hovedgruppen, ionernes navne begge veje og ionerne i hverdagen, også de sammensatte. Ikke ionforbindelser. Åbn `index.html`. Bygget efter `../REGELSAET.md` (generation 3-opskriften) på `../faelles/opgavemotor.js` og `../faelles/highscore.js`, uden panel og uden Kemichael.

**I menuen** som C2 nr. 1 (`emne: 'ioner'`, kemiformler.dk/a/ioner) fra 5. dec. 2026. Den afløser `ioner` og `ioners_navne`, som blev bygget samme dag og aldrig kom i menuen. De ligger i `../../kemi-c-filer/arkiv/ioner_oldversion/` og `ioners_navne_oldversion/` (stierne til `../faelles/` virker ikke dér). Den samlede blev bygget i mappen `ioner_samlet` og omdøbt til `ioner`, da Niels sagde ja.

## Runde T28c (5. dec. 2026): highscore på egen fane, slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Highscoren har sin egen fane 5, "Highscore" (R26).** Navne på tid er
  flyttet fra fane 4 og har **Spil på tid** og **Øv uden tid**. Fane 4
  peger videre til den. Listen `ioner` og rekorden er de samme som før, og
  `#spil` og `#highscore` åbner den nye fane.
* **Udfordringen er frivillig (R29).** Den står sidst på fane 4 og tilbydes
  med "Udfordring →".
* **Spørgsmålsloftet (R14).** Fane 1-3 havde 14, 15 og 13 lette valg. Niels:
  "Nej reducer gerne bare nu. Det er fint at efterlade 1-2 opgaver som
  frivillige udfordringer." Nu er "Ionens størrelse" ekstraopgave på fane 1
  (12 spørgsmål), "Carbon og neon" og "Jern" udfordringer på fane 2 (11) og
  "Find fejlen" udfordring på fane 3 (10). De står sidst i rækken med "+" og
  er låst, til fanens obligatoriske opgaver er klaret.
* **Slutfejring (R30)** med knappen "Highscore →" og **Nulstil alt (R31)**.

Selvtest ALT OK (211 påstande), 5. dec. 2026 (T28c).

## Bestillingen

Niels 5. dec. 2026 om de to nye animationer Ioner og Ionernes navne: "det er som om, vi reducerer vores animationsfaner til små miniopgaver. Jeg ved ikke om man kunne samle nogle af opgaverne i en fane.. og så slå begge animationer sammen til 1 animation." Bagefter: "Saml animationer til en animation, og forsøg at salvage så meget som muligt, men hav fokus på at strukturen er logisk i den nye udgave".

1. **Pointen.** En ion er et atom, der har afgivet eller optaget elektroner. Ladningen kan forudsiges ud fra hovedgruppen. Navnet følger bogens rutediagram, og de seks sammensatte ioner læres udenad. I hverdagen siger man "natrium" og "fluor", men kemisk set er det ioner.
2. **Hvad den afløser.** `ioner` og `ioners_navne` (samme dag), nu i arkivet.
3. **Naboerne.** `sc2.2_saltbygger` ejer ionforbindelser og deres navne. Den røres ikke.
4. **Loftet.** Fire faner, højst fem opgaver pr. fane.
5. **Layoutet.** Scenen er stjernen. Kortet står øverst i midten.

| # | Fane | Slags | Opgaver | Kommer fra |
|---|------|-------|---------|------------|
| 1 | Fra atom til ion | begreb, fuldt stilladseret (R12) | Natrium, Chlor, Magnesium, Oxygen, Ionens størrelse | Ioner fane 1 og opgave 4 på Ioners fane 3 |
| 2 | Hovedgruppen | ladningen ud fra hovedgruppen, stilladset aftager | Kalium, Svovl, Fire grundstoffer, Carbon og neon, Jern | Ioner fane 2 uændret |
| 3 | Ionernes navne | fra formel til navn, slutter med en udfordring (R29) | Na⁺, Cl⁻, Fe³⁺, S²⁻, Find fejlen (med bly) | Ionernes navne fane 1 og 4 |
| 4 | Ioner i hverdagen | én hylde, der vokser, fra navn til formel, sammensatte ioner, udfordring og highscore (R26) | Grundstof eller ion?, Mineralvandet, Sammensatte ioner, Udfordring, Navne på tid | Ioners fane 3, Ionernes navnes fane 2, 3 og spillet |

Rækkefølgen følger bogen: ionen dannes (2.1), ladningen forudsiges (2.1), navnene (2.2), og til sidst bruges det hele på ting fra hverdagen, også de sammensatte ioner, som kun giver mening, når navnereglerne er på plads.

**Fane 1 og 2** er Ioners, uændret. Ionens størrelse er flyttet hertil som sidste opgave, fordi den bygger på skallerne. Fanen skifter selv til kuglerne i den opgave (`js/flere.js`).

**Fane 3** er Ionernes navnes rutediagram med plakaten med det periodiske system. Cu⁺ er taget ud, så Find fejlen kan være femte opgave. Find fejlen har fået bly som sit tredje trin: en femte linje på elevens liste, "Pb²⁺ hedder ?", med noten "Bly danner både Pb²⁺ og Pb⁴⁺" og uden hovedgruppe.

**Fane 4** er ny (`js/sim_hylde.js`) og svarer på Niels' indvending om miniopgaver: én scene, der vokser gennem alle fire opgaver (R13). Til venstre en hylde, hvor varerne kommer frem én ad gangen og bliver stående: natriummetal, cornflakes og tandpasta øverst, mineralvand, kridt og salmiak nederst. I midten luppen, der viser ionerne i den vare, eleven klikker på. En ion, eleven ikke har navngivet endnu, er en kugle med "?". Til en sammensat ion zoomer luppen ind på kuglemodellen i en klamme med ladningen. Til højre bogens skema fra 2.2 ("I hverdagen ... Ionen ... Formel"), som får én række pr. ion, efterhånden som eleven finder den. Plakaten med det periodiske system hænger mellem hylderne. Til sidst spillet på tid på sin egen scene.

## Hvad der er reddet, og hvad der er skåret

Reddet: alle opgaver på Ioners fane 1 og 2, rutediagrammet, plakaten og det periodiske system, Find fejlen, bly, spillet med 24 ioner, kuglemodellerne af de sammensatte ioner, cornflakes, tandpasta, natriummetal, mineralvand, kridt og salmiak med deres tekster.

Skåret:
* Cu⁺ på rutediagrammet (Fe³⁺ viser allerede romertallet).
* Mælk og bananer (Ca²⁺ og K⁺). Calcium kommer i stedet i udfordringen med kridt.
* Ioners gamle udfordring (12 protoner og 10 elektroner). Den nye udfordring har samme form med kridtets calciumion (20 protoner og 18 elektroner) og spørger bagefter om navnet.
* Gips, afløbsrens, gødning og tænder som opgaver. Sulfat findes nu i mineralvandet. Hydroxid, nitrat og phosphat er kun med i spillet og i teorien.
* Bly(IV)ion som eget spørgsmål.
* Etikettens natrium- og fluorid-opgave på mineralvandet (natrium og fluor kommer fra cornflakes og tandpastaen).

## Afvigelser fra bogen

* Spillet har ioner fra bogens bilag *Ioner og fældningstabellen*, som 2.2 ikke nævner: Ag⁺ (sølv(I)ion), Zn²⁺ (zink(II)ion), Br⁻, I⁻ og N³⁻. Skrivemåden er bilagets.
* Bogens skema i 2.2 har andre hverdagseksempler end hylden. Kolonnerne er de samme.

## Highscore

Listen `ioner` venter i `.claude/highscore/NAESTE.md` (den afløser `ioners_navne`, som aldrig kom i scriptet). Indtil scriptet kender den, huskes rekorden kun i browseren.

## Figurer

Natriummetal, cornflakes og tandpasta er Ioners ChatGPT-figurer, mineralvandet Ionernes navnes (R27, prompts og originaler i `~/NK_Undervisning/animationsforslag/ioner-figurer/`). Kridt og salmiak er bogens billeder fra `sammensatte-ioner.svg` med hvid baggrund gjort gennemsigtig.

## Filer

```
index.html            rammen: fire faner, teorien (2.1 og 2.2), det periodiske system og rundvisningen
css/stil.css, js/kerne.js   som Ionernes navne
js/hj.js              tegnehjælp: atomKugle, ionModel (kuglemodellen i klammen), figurerne og deres etiketter
js/flere.js           én fane med flere scener (NK.SimFlere); opgaven vælger med feltet scene
js/data_ioner.js      fane 1 og 2 (Ioners opgaver og ionens størrelse)
js/data_navne.js      fane 3 (rutediagrammet, Find fejlen og bly)
js/data_hverdag.js    fane 4 (hylden og spillet)
js/periodisk.js       det periodiske system: plakaterne i scenen og arket (NK.Periodisk)
js/sim_atom.js        fane 1, atomet og ladningsregnskabet
js/sim_hverdag.js     fane 1, ionens størrelse (scenen "kugler")
js/sim_gruppe.js      fane 2, det periodiske system og tabellen
js/sim_rute.js        fane 3, rutediagrammet
js/sim_spil.js        fane 3 elevens liste (scenen "liste") og fane 4 spillet (scenen "spil")
js/sim_hylde.js       fane 4, hylden, luppen og skemaet (SimHylde.RAEKKER, VARER, ZOOM)
js/rundvisning.js, app.js   rundvisningen, faneskift, genveje, tegneløkke
_selvtest.html        udviklerværktøj (148 påstande, ALT OK 5. dec. 2026)
```

Gemte fremskridt: `nk-ioner2-atom`, `nk-ioner2-gruppe`, `nk-ioner2-navne`, `nk-ioner2-hverdag`. Selvtest: `node ../../.claude/spoergsmaal-og-start/selvtest.mjs ioner` fra `superanimationer/`.
