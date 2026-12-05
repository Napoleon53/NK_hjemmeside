# Ionernes navne (ny 5. dec. 2026, tredje generation)

**Arkiveret 5. dec. 2026.** Samme dag samlet med sin søster til `superanimationer/ioner` (Niels: "Saml animationer til en animation"). Kom aldrig i menuen. Stierne til `../faelles/` virker ikke i arkivet.

Superanimation til Kemibogen C 2.2 "Ioners navne": navngivning af ioner begge veje, fra formel til navn og fra navn til formel, og de seks sammensatte ioner. Ikke ionforbindelser. Åbn `index.html`. Bygget direkte efter `../REGELSAET.md` (generation 3-opskriften) på `../faelles/opgavemotor.js` og `../faelles/highscore.js`, uden panel og uden Kemichael.

**Ikke i menuen endnu.** Den ligger kun i sin egen mappe, til Niels siger til. Så får den en linje i `../../panel/menu.js` (kapitel C2, efter `ioner`) og linjen til `til_panelet.js` med `data-emne="ioners_navne"`.

## Bestillingen

Niels 5. dec. 2026: "Der skal også være en animation, der træner navngivning af ioner .. altså ikke ionforbindelser, men blot ionerne. Både den ene vej og den anden vej. Lidt ala oversigten i slutningen af kapitel 2.2."

1. **Pointen.** En positiv ion hedder metallets navn og ion, med romertal, når metallet danner flere slags ioner. En negativ ion ender på -id. De seks sammensatte ioner læres udenad, og ladningen gælder hele ionen.
2. **Hvad den afløser.** Intet.
3. **Naboerne.** `ioner` ejer, hvordan ionerne dannes, og ladningen ud fra hovedgruppen. `sc2.2_saltbygger` ejer ionforbindelser og deres navne. De røres ikke.
4. **Loftet.** Fire faner, højst fem opgaver pr. fane, 24 ioner i spillet.
5. **Layoutet.** Scenen er stjernen. Kortet står øverst i midten.

| # | Fane | Slags | Opgaver | Bogens figur |
|---|------|-------|---------|--------------|
| 1 | Fra formel til navn | begreb, fuldt stilladseret (R12) | Na⁺, Cl⁻, Fe³⁺, S²⁻, Cu⁺ | navne-rutediagram (gjort levende) |
| 2 | Sammensatte ioner | begge veje, stilladset aftager | Sulfat i gips, Carbonat i kridt, Hydroxid i afløbsrens, Ammonium i salmiak, Nitrat og phosphat | sammensatte-ioner |
| 3 | Fra navn til formel | navn til formel | Natrium, Magnesium, Chlorid, Fluorid, Sulfat | mineralvandet i indledningen |
| 4 | Navnespillet | udfordring (R29) og highscore (R26) | Find fejlen, Bly, Navne på tid | teksten om bly |

**Fane 1:** ionen står til venstre med grundstoffets navn, og rutediagrammet fylder resten. Under ionen hænger en plakat med det periodiske system (`js/periodisk.js`), som eleven selv kan åbne for at finde hovedgruppen, også mens kortet spørger. Det er bogens `periodesystem-hovedgrupper.svg` med navne: hovedgruppe 1-8, Undergrupper, trappen fra bor til astat, og grundstoffet i opgaven er markeret. Eleven kan også svare uden at åbne det. Hvert svar sender en lille kopi af ionen ad pilen til den næste kasse, og vejen bliver farvet. I slutkassen står "Na⁺ hedder ?", til eleven har valgt navnet. De tidligere ioner står som eksempler i kasserne.

**Fane 2:** de seks ting fra bogens figur kommer frem én ad gangen. Et klik på tingen viser kuglemodellen af den sammensatte ion i en klamme med ladningen. Atomerne rører hinanden uden mellemrum. Gips spørger desuden, hvad ladningen gælder for.

**Fane 3:** eleven klikker ikke på rækken; den, der spørges om, er markeret. Flasken har en kegle ud til den forstørrede etiket og en lup med ionerne i vandet. Når formlen er fundet, kommer den på etiketten, og ionerne kommer frem i luppen (en sammensat ion som én kugle med formlen på).

**Fane 4:** "Find fejlen" er en elevs liste med fire navne, hvor calcium(II)ion er forkert. Bly: "Bly danner både Pb²⁺ og Pb⁴⁺" uden hovedgruppen. Pb²⁺ står til venstre, og når der spørges om bly(IV)ion, kommer en ny kugle med "?" til højre. Spillet har ti runder, skiftevis formel til navn og navn til formel, tre svarplader, og klikket er svaret.

## Afvigelser fra bogen

* Spillet har ioner fra bogens bilag *Ioner og fældningstabellen*, som 2.2 ikke nævner: Ag⁺ (sølv(I)ion), Zn²⁺ (zink(II)ion), Br⁻, I⁻ og N³⁻. Skrivemåden er bilagets.
* Sulfit, SO₃²⁻, er et forkert svar på fane 2, selv om bogen ikke nævner den. Forklaringen beder eleven tælle oxygenatomerne.

## Runde 2 (5. dec. 2026): Niels' første rettelser

* "i fane 1.. så skal eleven selv kunne åbne et periodisk system ... med navne og hovedgrupper og trappe": plakaten og arket ovenfor. Hovedgruppen står ikke længere under ionen.
* "ved sammensatte ioner må der ikke være mellemrum mellem fx H og N": modellerne er tætpakkede og større.
* "i fane 3 .. behøver man ikke klikke på rækken": klikket er væk.
* "Der er for konfetti": konfetti kun én gang, når hele fanen er klaret, og færre stykker (`../faelles/opgavemotor.js`, gælder også `ioner` og `sc2.2_saltbygger`). Kortet hopper stadig let ved hvert rigtigt svar.
* Bly: ingen hovedgruppe, og bly(IV)ion får sin egen kugle.

## Highscore

Listen `ioners_navne` venter i `.claude/highscore/NAESTE.md`. Indtil scriptet kender den, huskes rekorden kun i browseren.

## Figurer

Tingene på fane 2 er bogens billeder fra `sammensatte-ioner.svg` med hvid baggrund gjort gennemsigtig. Flasken med mineralvand er en ny ChatGPT-figur via Codex (R27), prompts og original i `~/NK_Undervisning/animationsforslag/ioner-figurer/`.

## Filer

```
index.html            rammen: fire faner, teorien og rundvisningen
css/stil.css, js/kerne.js   som ioner
js/hj.js              som ioner, plus atomKugle og ionModel (kuglemodellen i klammen)
js/data.js            alle opgaver og tekster
js/periodisk.js       det periodiske system: plakaten i scenen og arket (NK.Periodisk)
js/sim_rute.js        fane 1, rutediagrammet
js/sim_sammensat.js   fane 2, tingene og kuglemodellen
js/sim_etiket.js      fane 3, flasken, etiketten og luppen (SimEtiket.RAEKKER)
js/sim_spil.js        fane 4, elevens liste, bly og spillet (SimSpil.ION, SimSpil.LISTE)
js/rundvisning.js, app.js   rundvisningen, faneskift, genveje, tegneløkke
_selvtest.html        udviklerværktøj (105 påstande, ALT OK 5. dec. 2026): reglerne for navnene, det periodiske system, modellerne, spillet, fire skærmstørrelser
```

Gemte fremskridt: `nk-ionnavne-rute1`, `nk-ionnavne-sammensat1`, `nk-ionnavne-etiket1`, `nk-ionnavne-spil1`.
