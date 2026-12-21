# sb6.2 Titrering af en svag syre

En superanimation i sin egen mappe. Åbn **`index.html`**. Fra 5.-6. dec. 2026
(runde T30) kører den på den fælles opgavemotor `../faelles/opgavemotor.js`
(tredje generation, REGELSAET.md R1-R31). Første udkast, bygget uden
tekstark, mens Niels var væk. Godkendt 12. dec. 2026 efter skærmbilleder.

Menuen kalder den `b6.3` (Titreringssimulator). Indholdet følger bogens
B6.6 (titrerkurven for en svag syre) med bogens tal: 25,0 mL 0,100 M
ethansyre titreret med 0,100 M NaOH, pH 2,88 / 4,76 / 8,73 / 11,96,
ammonium pKₛ 9,25 og tabellens pKₛ fra B6.2.

**Pointen i én sætning:** Titrerkurven for en svag syre har fire områder,
ækvivalenspunktet giver syrens koncentration, halvækvivalenspunktet giver
syrens pKₛ, og indikatorens omslag skal ligge i springet.

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
Stativerne, buretten, klemmen, bægerglasset, magnetomrøreren, pH-meteret, elektroden og dråbeflasken med
indikator er ægte fotos i `foto/`, lavet uden den gamle figur som forlæg, og bordet er laboratoriet fra
`../faelles/fotorum.js`. Væsker, partikler, molekyler, tal og etiketternes tekst tegnes af koden. Opgaver og
tekster er uændrede. Det, der står om `bil/` i de ældre afsnit, gælder ikke længere. Prompter, originaler og
værktøj: `~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_titsim.py`). Der er ingen
selvtest til den; alle opgaver er set igennem på billeder uden fejl.

## Runde T30b (6. dec. 2026): pH = pKₛ i trin, mol eller mmol

Niels om første udkast: "Jeg synes ikke pH=pKs selv skal komme op så
hurtigt. Måske kan der her komme lidt flere spørgsmål." Antallet af
spørgsmål må følge kompleksiteten: op til 14 små spørgsmål, når hvert
spørgsmål er nyt, men ikke 10+ gentagende.

* **Fane 1** har nu 5 opgaver og 13 spørgsmål. Punkt 2 viser kun "pH 4,76",
  til eleven selv har fundet pH = pKₛ. "Puffersystemet" har fået
  spørgsmålet "Hvor stor en del er omdannet?" (halvdelen), og den nye
  opgave "Pufferligningen" bygger regningen op på et lille ark øverst til
  højre på kurvepapiret: hvilken ligning, brøken = 1 (tæl i luppen),
  log(1) = 0 og til sidst pH = pKₛ, som flyver ned på punkt 2.
* **Fane 2:** "Facit falder uden for skærmen". Linjen n(OH⁻) = c · V står
  nu på to rækker, så tallet bliver inde på arket. Øverst på arket vælger
  eleven, om stofmængden regnes i **mol** eller **mmol** ("nogle elever
  foretrækker dog mol, så valgmuligheden skal være der"). Med mmol står
  volumenerne i mL. Valget huskes (`nk-sb6.2-enhed`), mol fra start som
  i bogen. Svarer eleven i den anden enhed, siger beskeden det.

## Fanerne

1. **Titrerkurven** (forsøg og begreb, 5 opgaver, 13 spørgsmål). Bogens
   figur b6-titrerkurve gjort levende. Eleven måler pH og titrerer til
   12,5, 25,0 og 30,0 mL. Punkterne 1-4 kommer frem med pH, og områdets
   navn flyver ned på "?" ved punktet. Luppen viser 8 piller med
   CH₃COOH/CH₃COO⁻ og til sidst 2 OH⁻ som bogens figur. Fri leg: 2,5 mL
   pr. klik på hanen.
2. **Ukendt syre** (regning, 2 opgaver). 25,0 mL methansyre, 0,0736 M.
   Eleven klikker på ækvivalenspunktet (18,4 mL) og halvækvivalenspunktet
   (9,20 mL) på kurven, regner n og c på arket til højre og finder syren i
   bogens tabel. pKₛ vises som bogens 3,75 (pH = pKₛ), selv om den fulde
   ladningsbalance giver 3,76 ved 9,20 mL; punktet tegnes på kurven.
3. **Indikatoren** (forsøg og begreb, 3 opgaver og udfordring). Eleven
   drypper methylorange og phenolphthalein i ethansyren og ser, hvor
   farven skifter i forhold til springet. Ammoniak titreret med saltsyre:
   pH under 7 i ækvivalenspunktet, methylrødt passer, pKₛ for NH₄⁺ i
   halvækvivalenspunktet. Udfordringen "Syre X" er saltsyre, som eleven
   kender på kurvens form (bogens tabel stærk/svag syre).

Ingen highscore (ingen færdighed, der er værd at øve på tid). Slutfejring
og Nulstil alt (R30, R31). Gemmenøgler `nk-sb6.2-kurve30`,
`nk-sb6.2-ukendt30` og `nk-sb6.2-ind30`. De gamle adresser (#lab, #kurve,
#ukendt, #fordeling, #indikator) fører til den nye fane, der passer.

## Den gamle simulator

Den gamle animation med fem faner (fri titrering med valg af stoffer,
fordelingsdiagram, ukendte prøver) ligger uændret i **`simulator/`**, kun med
rettede stier. Teori-arket linker til den, og sådan bliver det (Niels 12. dec. 2026:
"Alt er godt" til anbefalingen om at beholde den bag linket).

## Filerne

* `js/titrering.js` (NK.Tit): stofferne med bogens pKₛ, indikatorerne og
  deres bånd, opstillingen (burette, bægerglas, pH-meter tegnet af
  `apparat.js` med ChatGPT-figurerne fra 4. dec.), papirgrafen, luppen og
  dråbeflaskerne.
* `js/sim_kurve.js`, `js/sim_ukendt.js`, `js/sim_ind.js`: de tre faner.
* `js/data.js`: opgaverne. `js/app.js`: faner og motorer.
  `js/rundvisning.js`: rundvisningen.
* `js/kemi.js`, `js/bord.js`, `js/apparat.js`: genbrugt fra den gamle
  simulator (ladningsbalancen, hanen og tegningen).
* `js/kerne.js`, `js/hj.js`, `css/stil.css`: fra mohrtitrering.

## Afvigelser fra opskriften

* Ingen nye ChatGPT-figurer (R27): opstillingen bruger figurerne fra
  figurrunden 4. dec. Dråbeflasken er fra sb4.4.
* Testet med automatisk gennemklikning af alle trin på 1229 x 552,
  1536 x 690 og 1920 x 1080, med genstart og med ødelagt gemt fremskridt.
  Ingen egen `_selvtest.html` endnu.
