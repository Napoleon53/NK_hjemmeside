# sb3.4 Geometrisk isomeri

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun
filer inde fra sig selv og virker også, når den åbnes direkte fra harddisken.

Den afløser `animationer/kemi-b-filer/b6.1_geometrisk_isomeri.html` og står
fra 26. okt. 2026 i menuen B3 som knap 2 "Geometrisk isomeri". Den gamle ligger
i `kemi-c-filer/arkiv/b6.1_geometrisk_isomeri_oldversion.html`.

## Ombygningen 10. oktober 2026

Brugeren efter at have prøvet den med elever: "Kan du så lave en udgave hvor
spillet handler om cis eller trans (og så lad det være en ekstra valgfri
feature om man vil træne E/Z)? Jeg synes desuden opgaven er lidt forvirrende
med at vende molekylet ind i sig selv (fane 1 opgave 4) ... der er lidt for
mange knapper man kan trykke på, og der kommer for mange tekstbeskeder nede i
bunden (mens selve opgaven står beskrevet i højre øvre hjørne). Forsøg at gøre
animationen lidt mindre forvirrende ved at samle teksten 1 sted, og ikke lade
den køre rundt for meget."

Det blev til (udformningen er Claudes; brugeren har ikke set den endnu):

* **Spillet handler om cis og trans.** E og Z vælges i panelet ("Spillet
  handler om") og har sin egen rekord. Fanerne står nu i rækkefølgen
  Dobbeltbindingen, Cis eller trans?, E og Z (ekstra).
* **Al tekst på ét kort øverst i scenen** på alle tre faner: opgavens navn,
  det skridt, eleven er ved, og under det én linje til hint, fejl og
  forklaring, med den gule knap til højre. Statuslinjen nederst og
  opgavekortet i panelet er væk. Pladsen til kortet er sat af fra start, så
  figuren står stille.
* **Bytteopgaverne (fane 1, opgave 4 til 6)** fik A og B side om side. De er
  siden taget helt ud (30. nov. 2026, se nedenfor).
* Færre beskeder ved klik i scenen.

Afsnittene nedenfor er rettet til, så de beskriver animationen, som den er nu.

## Rettelserne 30. november 2026

Brugeren: "Kan du ikke gøre det sådan at fane 2 i default mode ikke er på tid.
i den første fane skal man bytte rundt på 2 bindinger... husk at de færreste
elever læser teksten.. så det må gerne være tydeligt, at det ikke er noget der
sker af sig selv. Kan du [nudge] det på denne måde?" Om fane 1: "så kommer den
nogle gange røde cirkler selvom man svarer rigtigt.. det giver en skør
fornemmelse." Om fane 2: "Lav forresten også fane 2 med en highscore" og "så
skal man bare have 3 store felter... hvor man ikke skal lave
bekræftigelsesklik". Udformningen er Claudes; brugeren har ikke set den endnu.

* **Ingen ombytning (fane 1, opgave 3 til 6):** brugeren samme dag: "Ja jeg
  synes faktisk det skal laves om.. så man ikke bare tror at man kan få lov til
  at bytte rundt på dem". Eleven bytter ikke længere grupper. A og B står
  færdige side om side, spørgsmålet er det samme i alle fire ("Er A og B det
  samme stof?"), og knappen Vend B om under B vender hele B. Er de det samme
  stof, vender B sig selv efter svaret, så det ses, at B ligner A.
* **Start helt forfra** (fane 1 og 3, nederst i panelet) sletter alle løste
  opgaver på fanen og går til opgave 1. Knappen kommer, når noget er løst, og
  spørger én gang: et klik mere inden for fem sekunder sletter.
* **Ringene** efter svaret er grønne (sidder som i A) og gule (gør ikke), aldrig røde.
* **Spillet er uden tid fra start.** Der tælles rigtige, og rangen følger antal
  rigtige (8, 11, 13 og 15). Svaret sendes med Indsend svar som før.
* **På tid** vælges i panelet: tre store felter, ét klik (eller C, T, I) svarer,
  og næste molekyle kommer af sig selv efter et rigtigt svar. Efter en fejl
  venter spillet med forklaringen. Bonussen falder jævnt fra 50 til 0 point på
  10 s (før i trin), fordi alle ellers let når loftet på 1500 med ét klik.
  Ranggrænserne er de gamle. Hver udgave har sin egen rekord.
* **Top 10 (kun på tid)** står på tavlen ved start og slut, én liste pr. emne
  (`js/topliste.js`). Den vises først, når det fælles script kender spillet;
  linjerne til scriptet står i `.claude/highscore/NAESTE.md`.
  `index.html?ingenNet` slår forbindelsen fra (selvtesten).
  Navnet skrives på tavlen efter spillet og kun, når pointene kommer på top 10
  (11. dec. 2026, Niels: navnet skal skrives "efter man har lavet highscore.. og ikke
  inden man starter"). Resultatet venter på navnet og sendes med Sæt på listen eller
  Enter, eller når eleven spiller igen, skifter emne eller forlader siden.

## Papirkortet (6. nov. 2026)

Al tekst står på ét lyst papirkort øverst i midten af scenen (`faelles/papirkort.css` og
`papirkort.js`, fælles kode i `js/fane.js`): etiketten (Opgave 2 af 6, trin 1 af 3), opgaven,
svarknapperne og nederst hint, fejl og forklaring med hintknappen (gul kant) og **Indsend
svar**. Den mørke statuslinje (klassen hed statuslinje, men stod øverst) og knapperne under figuren er væk.

- Svarknapperne vælger kun; Indsend svar (eller Enter) sender. Indsend svar er grå, til der
  er noget at sende, og skjult i skridt, der er en handling i scenen. Et forkert svar bliver
  rødt og kan ikke vælges igen. Tasterne vælger kun.
- Handlinger virker straks og er blå knapper på kortet: Vend B om.
- Klik i figuren, der var svar, vælger nu kun (blå ring), og Indsend svar sender: vinderen på hvert C-atom i E og Z.
- Efter et rigtigt svar bliver kortet på opgaven: svaret er grønt, forklaringen står under
  svarene, og Næste opgave (eller Videre til næste fane) står, hvor Indsend svar stod. Efter
  sidste opgave på sidste fane er der ingen knap. Et klik i scenen får kortet til at blinke.
- Samme opgave forfra ligger nederst i panelet.
- Butan (opgave 1) løses ikke længere af sig selv, når CH₃ står øverst: eleven trykker
  Indsend svar, som tjekker drejningen. But-2-en (opgave 2) har fået et spørgsmål: "Kan CH₃
  komme derop?" med svarene Ja, CH₃ kan drejes op og Nej, CH₃ fjedrer tilbage.
- Byg selv i E og Z: Tjek molekylet er blevet til Indsend svar.
- Spillet: svaret vælges og sendes med Indsend svar, og uret stopper ved Indsend svar (så
  bonussen for under 2 s er lidt sværere at få). Spillet går ikke længere selv videre efter
  et rigtigt svar; kortet bliver på molekylet med forklaringen og Næste molekyle. Start
  spillet står på kortet; Spil igen ligger i panelet.

Molekylenavnene (dioxygen osv.) er tjekket: kun grundstofnavne (atomnumre, prioritet) og
navneled (dichlorethen, bromchlormethan), så intet er rettet.

## Bestillingen (2. oktober 2026)

Brugeren: "Lav sb3.4 om til en superanimation". sb3.4 er knap 6 i B4.

1. **Pointen:** En dobbeltbinding kan ikke drejes, så grupperne kan sidde på
   to måder. Hvilken af dem, der er E og Z, afgøres af gruppen med højest
   prioritet på hvert C-atom, og har et C-atom to ens grupper, er der kun én
   form.
2. **Afløser b6.1, og det skal med:** de fire pladser omkring C=C, hvor et
   klik skifter gruppe; atomnummeret som prioritet; markeringen af de to
   vindere; E, Z og Ingen isomeri; spillet med 15 runder, 50 point og bonus
   for fart (2, 3, 4 og 10 sekunder), stimen og rangerne fra Kemi-novice til
   Nobelpris-kandidat med de samme grænser. Taget ud: konfettien og den
   opfundne regel, hvor ethyl havde atomnummer 7. Nyt: fane 1 (hvorfor der
   er to former) og den rigtige regel for næste atom, så CH₂CH₃ slår CH₃
   fordi C slår H.
3. **Naboerne:** `zigzagformler` ejer den klassiske cis/trans i navne
   på C-niveau, og molekylemotoren tegner kun den. `sb4.7` ejer
   spejlbilledisomeri og R/S. Her er der ingen navngivning af molekylerne.
4. **Loftet:** tre faner, ti grupper (H, CH₃, CH₂CH₃, CH₂OH, COOH, OCH₃, F,
   Cl, Br, I), fire pladser. Dobbeltbindingen har seks opgaver, E og Z tolv,
   spillet femten molekyler pr. spil.
5. **Layoutet:** scene plus panel. Kortet med al teksten står øverst i
   scenen, svarknapperne nederst under figuren.

## Fane 1: Dobbeltbindingen

Kuglemodellen af to C-atomer set lidt fra siden. Seks opgaver:

* **Butan:** eleven tager fat i den højre halvdel og drejer, til de to CH₃
  står på samme side. En enkeltbinding drejer frit.
* **But-2-en:** samme forsøg. Dobbeltbindingen drejer højst 20°, stregerne
  bliver røde, og den fjedrer tilbage. Et hårdt forsøg løser opgaven.
* **1,2-dichlorethen:** A (cis) og B (trans) side om side. Er de det samme
  stof? Svaret viser kogepunkterne, 60 °C og 48 °C.
* **Propen, but-2-en og 2-methylbut-2-en:** samme spørgsmål. I propen og
  2-methylbut-2-en er B bare A vendt om; i but-2-en er A cis og B trans (4 °C
  og 1 °C). Knappen Vend B om (eller et klik på B) vender hele molekylet.

En pulserende pil viser, hvad der kan trækkes, til eleven har rørt molekylet.

## Fane 2: Cis eller trans? (spillet)

Spillet fra den gamle med de samme tal. 15 molekyler: seks cis, seks trans og
tre uden cis/trans-isomeri. Reglen (`NK.CT` i `js/ez.js`): de to C-atomer har
en gruppe, der er ens; sidder de to ens grupper på samme side, er det cis.
Grupperne er H, CH₃, CH₂CH₃, Cl, Br, F og COOH, med H som den hyppigste. En
streg på tavlen viser tiden. Efter hvert svar ringes de to ens grupper ind; et
rigtigt svar går selv videre, et forkert venter på Næste molekyle. Tasterne C,
T og I.

Med **E og Z** valgt i panelet er det den gamles spil: seks E, seks Z og tre
uden isomeri, og tre af E og Z er fælder (den samme gruppe på begge C-atomer,
men den vinder kun det ene sted). Tasterne E, Z og I. Hvert emne har sin
rekord i browseren.

## Fane 3: E og Z (ekstra)

Strukturformlen på en tavle, som i bogen: C=C med grupperne i 120°, og det
atom, der binder, lige for enden af stregen (H₃C til venstre, CH₃ til højre).

* **Otte molekyler** (Let, Middel, Svær). Eleven klikker på vinderen på hvert
  C-atom i vilkårlig rækkefølge og vælger så E, Z eller Ingen E/Z-isomeri
  under tavlen. Kortet viser det trin, eleven er ved (Trin 1 af 3). Et rigtigt svar godtages
  også, før vinderne er fundet. Et forkert klik viser atomnumrene på den side.
* **Byg selv** (fire opgaver): grupperne trækkes fra rækken under tavlen hen
  på pladserne, et klik på en plads skifter gruppe som i den gamle, og en
  gruppe trukket af tavlen fjerner den. Kravene: Z med Br og Cl, E med de to
  CH₃ på samme side, ingen isomeri uden H, Z med fire forskellige grupper.

Panelet har atomnumrene for de otte grundstoffer.

## Beskederne

Alt er regnet af grupperne (`js/ez.js`):

| Fejlen | Beskeden |
|--------|----------|
| Z, når den samme gruppe sidder på samme side, men ikke vinder begge steder | De to CH₃ sidder på samme side, men det er ikke dem, der tæller … |
| Den lange gruppe valgt over et enkelt atom | Det er ikke gruppens størrelse, der tæller, men atomnummeret … |
| E eller Z, når et C-atom har to ens grupper | Det venstre C-atom har to ens grupper … |
| Ingen, når der er isomeri | Begge C-atomer har to forskellige grupper, så der findes to former |

Hjælpen er hinttrappen fra sc1.4 på papirkortet øverst i scenen: to eller tre trin
pr. skridt og så Vis svaret, som kun løser det skridt, man er ved. Der er
ingen lærer.

Påskeæg: fire H i Byg selv er ethen, der får bananer til at modne.

## Forenklinger

* Prioriteten er den korte udgave af Cahn-Ingold-Prelog: første atom, så de
  atomer, der sidder på det. Grupperne er valgt, så det altid er afgjort
  efter andet trin. En C=O tæller som to O.
* Kuglemodellen har faste bindingslængder og vinkler (120° og 109,5°), og
  CH₃ og de andre grupper er én kugle.
* Spillet med cis og trans har kun molekyler, hvor de to C-atomer har en
  gruppe, der er ens, eller hvor et C-atom har to ens grupper.

## Filer

```
index.html          toplinje, de tre faner, teori og rundvisning
css/stil.css        udseende (grundlaget er sc1.4; nederst knapperne i
                    scenen, trinlisten, atomnumrene og pointene)
js/kerne.js         NK-navnerum, lærred og tekst (som sc1.4)
js/data.js          grupperne, atomnumrene og opgaverne
js/ez.js            modellen: prioriteten, E og Z, cis og trans (NK.CT),
                    beskederne og hintene
js/tegning.js       tavlen, strukturformlen, brikkerne, stemplet og kuglerne
js/fane.js          kortet øverst i scenen, knappen, listen og musen
                    (Dobbeltbindingen og E og Z)
js/sim_drej.js      Dobbeltbindingen
js/sim_prioritet.js E og Z (ekstra)
js/topliste.js      top 10 i spillet på tid
js/sim_spil.js      spillet, cis og trans eller E og Z, uden tid eller på tid
js/rundvisning.js   rundvisningen bag ?
js/app.js           faneskift, tastatur og tegneløkken
_selvtest.html      udviklerværktøj, se nedenfor
```

## Genveje

<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> fane · <kbd>C</kbd> <kbd>T</kbd>
<kbd>I</kbd> svar (<kbd>E</kbd> <kbd>Z</kbd> <kbd>I</kbd> med E og Z) · <kbd>R</kbd> forfra · <kbd>H</kbd> rundvisning ·
<kbd>T</kbd> teori · <kbd>Enter</kbd> tjek eller næste · <kbd>Esc</kbd> luk.
Direkte links: `#drej`, `#spil` og `#ez`.

## Selvtest

`_selvtest.html` skal åbnes gennem en lokal server. Den tjekker prioriteten
for alle par, E og Z for alle 10 000 molekyler mod en uafhængig udregning,
opgavernes facit og byg-kravene, beskederne til fælderne, at alle opgaver
kan løses selv (med stjerne) og med Vis svaret (uden), hinttrapperne,
drejningen, fjederen og sammenligningen af A og B på fane 1, cis og trans
for alle molekyler, spillets point og fælder i begge emner, sproget, at
kortet øverst holder sig inden for kortZone, papirkortet (Indsend svar, valg
bedømmer ikke, bliv på spørgsmålet med Næste, forfra i panelet, blink) og
layoutet fra 1100 × 650 til 1600 × 950.
Sidst kørt: ALT OK (227 påstande), 11. december 2026.

## I menuen

I menuen fra 26. okt. 2026 (brugerens ønske): `kemi-b-filer/samling_b_bindinger_isomeri.html`,
knap 2 i B3 (`data-emne="b6geo"`). Den gamle ligger i
`kemi-c-filer/arkiv/b6.1_geometrisk_isomeri_oldversion.html`.

