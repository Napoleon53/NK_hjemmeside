# sc6.3 Mohrtitrering

Superanimation til Kemibogen C 6.3 Titrering: sølv(I)ioner fra en burette fælder chloridionerne i en prøve, indikatoren viser omslaget, og forbruget giver saltindholdet. Åbn `index.html`. Indikatoren vælges i toplinjen (dichlorfluorescein fra start, kaliumchromat som Mohr brugte) eller med tasten <kbd>I</kbd>.

## Runde T18 (2. dec. 2026): hele animationen bygget om

Niels: "Sc6.2 er fint. Du må gerne gå i gang med sc6.3". Titreringen (T18), Beregningen og Fejlkilder er taget i samme omgang efter `../REGELSAET.md` R1-R26. Den gamle udgave (paneler, havvand fra seks steder, Kemichaels præsentation og påskeæg, formler skrevet i felter) ligger i git før 2. dec. 2026 (commit `6211b923`) med sin README.

Alle tre faner kører på den fælles motor `../faelles/opgavemotor.js` og har intet panel.

| # | Fane | Slags | Opgaver | Pointe |
|---|------|-------|---------|--------|
| 1 | Titreringen | forsøg og begreb | Sølv møder chlorid, Omslaget, Forbruget, Ækvivalenspunktet | hver Ag⁺ fælder én Cl⁻; omslaget kommer, når der ikke er flere Cl⁻; ved ækvivalenspunktet er *n*(Ag⁺) = *n*(Cl⁻) |
| 2 | Beregningen | regning | Salt i chips, Salt i havvand, Øjenskyllevand, Passer varedeklarationen?, Hvad bliver forbruget? | bogens fire trin fra forbruget til masseprocenten, også baglæns |
| 3 | Fejlkilder | begreb og et spil | Mere vand, Mindre prøve, Postevand, Spildt prøve, Titrer på tid (highscore) | kun antallet af Cl⁻ i kolben ændrer forbruget; postevand og spild giver forkerte resultater |

**Det, der er nyt i forhold til før**

* **Fane 1 er Kemibogens figur `mohr-trin` gjort levende.** Kolben er stor, og Cl⁻ og indikatoren er tegnet direkte i væsken (R22). Et klik på hanen sender én Ag⁺ ned i en dråbe. Den svømmer hen til den nærmeste Cl⁻, og de bliver til en hvid klods AgCl, der lægger sig på bunden. Ved de sidste Ag⁺ kommer der lyserøde skyer, der forsvinder igen. Når der ikke er flere Cl⁻, giver knappen 1 dråbe omslaget: indikatoren sætter sig på bundfaldet og bliver lyserød, og der svømmer én Ag⁺ i overskud (med kaliumchromat fælder to Ag⁺ en CrO₄²⁻ som rødbrunt Ag₂CrO₄).
* **Fane 1 er fuldt stilladseret** (R12): fire opgaver med to til fire trin, og hvert svar er et valg mellem tre. Arket til højre samler reaktionen, antalsforholdet 1 : 1, omslaget, forbruget og ækvivalenspunktet, linje for linje. Luppen ved buretten kommer, når der skal aflæses (hver lille streg er 0,1 mL).
* **Fane 2 følger bogens figur `titrering-beregning`**: vejen *V* → *n*(AgNO₃) → *n*(NaCl) → *m*(NaCl) → *m*%(NaCl) står øverst på arket, og det trin, der regnes nu, er gult. Tallene står på skilte i scenen i samme farve som på arket (volumen grønblå, koncentration orange, masse lilla). Eksemplerne er bogens: 2,00 g chips og 9,60 mL giver 1,40 %, opgave 6.3.3-6.3.5 (havvand, 3,51 %), opgave 6.3.mad.1 og mad.2 (varedeklarationen, afvigelsen 8,3 %) og øvelse 6.3a (øjenskyllevand med aflæsning før og efter). Den sidste opgave regner baglæns fra masseprocenten til forbruget og titrerer bagefter, så eleven kan se, at det passer. Formlen vælges blandt tre, og tallet skrives i feltet (R8).
* **Fane 3 har to opstillinger med ionerne tegnet i kolberne.** Kolbe A er titreret. Eleven titrerer kolbe B, sammenligner buretterne (en stiplet linje viser, hvor A stoppede) og svarer på, hvorfor forbruget blev, som det blev, og hvordan masseprocenten bliver. Postevandets ekstra Cl⁻ har en stiplet ring.
* **Highscore** (R26): "Titrer på tid" er opgave 5 på fane 3. Ti prøver med ukendt ækvivalenspunkt (4-9 mL). Eleven åbner og lukker hanen med et klik, drypper med 1 dråbe og klikker på kolben ved omslaget. Klikkes der, mens der stadig er Cl⁻, er det "For tidligt"; mere end to dråber for meget er "For sent". Listen `sc6.3` venter i `.claude/highscore/NAESTE.md`.
* **Kemichael er væk**, også præsentationen, kaffekoppen og påskeæggene (R25).
* **Ordene er bogens**: burette, indikator, omslag, ækvivalenspunkt, forbrug, antalsforhold 1 : 1 og sølv(I)nitrat. Prøven på fane 1 er bogens 2,00 g chips og ikke havvand.
* **Tal i potensform** godkendes nu i alle animationer på motoren ("4,8e-4", "4,8·10^-4", "4,8 · 10⁻⁴"), fordi stofmængderne her er små. Ændringen er i `laesTal` i `../faelles/opgavemotor.js`.

## Filer

```
index.html            rammen: tre tomme faner, indikatorvalget, teorien og rundvisningen
css/stil.css          grundstilarket fra sc6.2 og nederst det, der er særligt her
js/kerne.js           hjælpere, tal og lærred (som sc6.2)
js/data.js            tallene og alle opgaver og tekster (feltforklaring øverst i ../faelles/opgavemotor.js)
js/tegning.js         kolben, buretten, stativet, dråberne, klodserne, indikatoren, skyerne, prøverne og luppen ved buretten
js/hj.js              arket, skiltene og ionerne (sc6.2's hj.js med Ag⁺ og CrO₄²⁻)
js/kolbe.js           én titrering: buretten, væsken, farven, ionerne og klodserne (bruges af alle tre faner)
js/sim_tit.js, sim_ber.js, sim_fejl.js   de tre scener (fast mål 1200 x 400)
js/rundvisning.js, app.js   rundvisningen bag ?, faneskift, indikatoren, genveje, tegneløkke
../faelles/opgavemotor.js, highscore.js   motoren og spillet
_selvtest.html        udviklerværktøj (ALT OK 2. dec. 2026), også i 1229 x 552, 1536 x 690, 1920 x 1080 og 1024 x 460
```

Mappen `sprites/` og `_sprites.html` er væk; alt tegnes i `js/tegning.js`.

**Gemte fremskridt** ligger under nye navne (`nk-sc6.3-tit2`, `-ber2` og `-fejl2`), fordi opgaverne er nye. Valget af indikator huskes som før (`nk-sc6.3-indikator`). `?indikator=chromat` eller `?indikator=dcf` vælger uden at huske. De gamle adresser `#beregning`, `#fejlkilder`, `#kolber` og `#forbrug` virker stadig.

**At rette i den:** tallene på fane 1 står i `D.TIT` i `js/data.js` (6 Cl⁻, omslaget ved 9,60 mL), prøverne på fane 2 i `tal` under hver opgave i `D.BER`, og kolbe B på fane 3 i `B` under hver opgave i `D.FEJL` (antal Cl⁻, ækvivalenspunktet og vandet). Indikatorens farver står i `T.IND` i `js/tegning.js`.

## Forenklinger

* Kolben er tegnet meget større i forhold til buretten end i virkeligheden, og ionerne er tegnet i den, som i bogens figur. Hver Cl⁻ på fane 1 svarer til 1,60 mL sølv(I)nitrat, og et klik på hanen lader netop så meget løbe ud. Na⁺ og NO₃⁻ er ikke tegnet, fordi de ikke reagerer.
* Ækvivalenspunktet ligger 0,02 mL under omslaget, og dråberne er 0,05 mL. Omslaget kommer derfor ved den første hele dråbe efter ækvivalenspunktet (9,58 mL giver 9,60 mL som i bogens eksempel).
* Ved omslaget er der én Ag⁺ i overskud på tegningen (bogens figur). I virkeligheden er overskuddet en brøkdel af én dråbe.
* Hvorfor dichlorfluorescein sætter sig på bundfaldet, er ikke vist (bogen går heller ikke i dybden).
* Massen af NaCl er regnet med fire betydende cifre som i bogens eksempel (0,02805 g), resten med tre.
* Postevandet på fane 3 har 113 mg Cl⁻ pr. liter, så 25 mL giver netop én Cl⁻ mere på tegningen (1,60 mL mere i forbruget).
* Øjenskyllevand har samme densitet som vand (5,00 mL vejer 5,00 g), som i øvelse 6.3a.

## I menuen

Ja (`data-emne="c6.3"` i `../../panel/menu.js`). Den gamle animation ligger i `../../kemi-c-filer/arkiv/c6.5_eksperiment_mohrtitrering_oldversion.html`.
