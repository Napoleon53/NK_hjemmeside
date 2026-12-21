# sc6.3 Mohrtitrering

Superanimation til Kemibogen C 6.3 Titrering: sølv(I)ioner fra en burette fælder chloridionerne i en prøve, indikatoren viser omslaget, og forbruget giver saltindholdet. Åbn `index.html`. Indikatoren vælges i toplinjen (dichlorfluorescein fra start, kaliumchromat som Mohr brugte) eller med tasten <kbd>I</kbd>.

## Fotoudstyret (19. dec. 2026)

Niels bad om fotos i de otte animationer, hvor glasset stadig var tynde streger. Buretten, stativet, kolberne, bægerglasset og prøverne (chips, havvand, øjenskyllevand og saltvand) er fotos i `foto/`, lavet
uden den gamle figur som forlæg, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
formler, tal og etiketternes tekst tegnes af koden. Opgaver, tekster og forløb er uændrede. Samtidig rettet: "før" og "efter" ved buretten stod oven i hinanden, før titreringen begyndte. Det, der
står om `bil/` i de andre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/` (`ret_mohr.py` og `lav_proever.py`). Selvtesten: ALT OK (202 påstande).

## Runde T28c (5. dec. 2026): highscore på egen fane, slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Highscoren har sin egen fane 4, "Highscore" (R26).** Titrer på tid er
  flyttet fra fane 3 og har **Spil på tid** og **Øv uden tid**. Fane 3
  peger videre til den. Listen `sc6.3` og rekorden er de samme som før.
  Spillets regel siger nu "farvede skyer", så den passer til begge
  indikatorer.
* **Spørgsmålsloftet (R14):** Alle faner er under ca. 12; bordet på fane 2
  tælles som den største af prøverne.
* **Slutfejring (R30)** med knappen "Highscore →" og **Nulstil alt (R31)**.

Selvtest ALT OK (202 påstande), 5. dec. 2026 (T28c).

## Runde T18c (3. dec. 2026): procent uden at dele med 100 %, og den kendte opløsning

Niels: "jeg bryder mig ikke om din måde at regne med procent. Skriv gerne blot 5 g ∙ 0,90 % = ikke del med 100%" og "% er ikke en enhed.. blot en forkortelser for 1/100". Om saltvandet: "bør det ikke være tydligere, at hele øvelsen handler om at, man kan beregne på hvor meget sølvnitrat man skal bruge, hvis man titrerer på en kendt opløsning".

* Opgave 5 på fane 2 hedder Kendt opløsning (før Hvad bliver forbruget?). Den begynder med spørgsmålet "Saltvandet har 0,90 % NaCl. Hvad kan du beregne, før du titrerer?" (Forbruget af sølv(I)nitrat), og arket har øverst linjen "Forbruget af 0,0500 M sølv(I)nitrat til 5,00 g saltvand med 0,90 % NaCl" med *V*(AgNO₃) = ?. Til sidst står det beregnede forbrug og buretten ved omslaget på samme linje, og kortet siger, at beregningen passer. 5 trin.
* Massen regnes direkte: *m*(NaCl) = *m*(saltvand) · *m*%(NaCl) = 5,00 g · 0,90 % = 0,0450 g. Hint og fejlbeskeder siger "0,90 % er det samme som 0,0090, for % betyder 1/100", aldrig "del med 100 %". Pilen på vejen hedder "*m*(saltvand) ·". Formlen for masseprocenten (· 100 %) er som i bogen.
* **Fejl rettet samme dag:** Åbnede fane 2 direkte på bordet (chipsene klaret ved et tidligere besøg), havde scenen ingen kolbe. Det gav en fejl i hvert billede, og tegningen stoppede på alle tre faner (Niels: "jeg ser kun sort skærm og kortet i alle faner"). `bord()` i `js/sim_ber.js` laver nu kolben selv, og tegneløkken i `js/app.js` (også sc7.2) bestiller næste billede først, så en fejl i én fane ikke stopper de andre. Selvtesten åbner bordet med gemte fremskridt.
* Selvtest ALT OK (160 påstande).

## Runde T18b (3. dec. 2026): ChatGPT-glas, færre spørgsmål, bordet og kolbe B trin for trin

Niels om første udkast: "voldsom grim animation. Brug eventuelt chatgpt til at lave nogle pænere figurer. Gør dig umage", "lidt mange spørgsmål i fane 1", "et bord, hvor man selv kan vælge hvad man titrerer på", "akavet at se en lang titreringsvideo i fane 3" og "for meget talesprog". Han sagde "begynd" til listen over ændringer.

* **Tegningerne er ChatGPT's** i samme udformning som bogens nye figurer i C 6.3 (titreropstillingen med 25 mL-burette og blå hane, kolberne i `mohr-trin`), men på sort bund: stativ og burette, den koniske kolbe, et bægerglas og fem prøver (`bil/`). `js/sprites.js` tegner dem og overskriver glasset i `js/tegning.js`. Kolbens inderside er målt i billedet, så væsken og ionerne ligger inde i glasset. Kolben er tegnet 1,3 gange bredere end i virkeligheden, og buretten toner ud foroven, fordi den ikke kan være i fuld højde over en stor kolbe. Originalerne, prompterne og værktøjet ligger i `~/NK_Undervisning/animationsforslag/sc6.3-glas/`.
* **Fane 1 har 3 opgaver og 8 trin** (før 4 og 13): Fældningen (åbn hanen, hvilket stof, hvor mange Cl⁻ fældede den ene Ag⁺), Omslaget (fæld alle Cl⁻, tilsæt én dråbe, hvorfor blev opløsningen lyserød) og Forbruget (aflæs buretten, hvad gælder, når alle Cl⁻ netop er fældet). Optællingen af Ag⁺, spørgsmålet om, hvad forbruget er volumenet af, "Hvornår skal hanen lukkes?" og 4,00 g chips er taget ud. Arket skriver "Forbruget af 0,0500 M AgNO₃".
* **Fane 2 har et bord.** Chipsene regnes trin for trin. Derefter står havvand, øjenskyllevand, chips med varedeklaration og saltvand (baglæns) på bordet, og eleven vælger selv. Fanen er klaret efter én prøve fra bordet; resten er frivillige. Hver prøve titreres først med et klik på hanen. Bordet er en ny, valgfri del af `../faelles/opgavemotor.js` (`opt.bord`, `D.BORD` i `js/data.js`); sc6.1 og sc6.2 er uændrede (selvtest ALT OK).
* **Fane 3 bygger op.** Kolbe A står titreret uden burette. Eleven hælder selv bægerglasset i kolbe B (25 mL vand mere, 1,00 g chips, prøven i postevand, eller en prøve, hvor lidt bliver spildt i en pyt på bordet), titrerer B med ét klik på hanen pr. Cl⁻ som på fane 1 og sammenligner. Arket viser antallet af Cl⁻, forbruget og masseprocenten i A og B. Den lange film efter ét klik er væk.
* **Sproget** er rettet til bogens (R7 siger nu igen "intet talesprog"): "Tilsæt én dråbe sølv(I)nitrat", "de Cl⁻, der ikke har reageret". Selvtesten fanger "kom én dråbe", "løb ud", "svømmer", "frie Cl⁻" og "når farven bliver".
* **Highscoren bliver.** Niels var i tvivl og bad Claude vurdere (R26 er blødt op). Spillet Titrer på tid er det eneste sted, hvor eleven selv styrer hanen og øver det, der er svært i laboratoriet: hurtigt først, luk ved de lyserøde skyer, så én dråbe ad gangen. Det er frivilligt og sidst på fane 3.
* **Gemte fremskridt** hedder nu `nk-sc6.3-tit3`, `-ber3` og `-fejl3`, fordi opgaverne er nye.
* Selvtest ALT OK (156 påstande), også i 1229 x 552, 1536 x 690 og 1920 x 1080.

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
js/tegning.js         dråberne, klodserne, indikatoren, skyerne og luppen ved buretten (og det gamle, tegnede glas)
js/sprites.js         ChatGPT-glasset (kolbe, stativ og burette, bægerglas) og prøverne fra bil/ (T18b)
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

## Godkendt 5. dec. 2026

Niels: "Mohrtitreringen er god. Jeg undrer mig lidt over at det demineraliseret vand er gult." Bægerglasset på fane 3 fik indikatorens farve, også med demineraliseret vand i (opgave 1, Mere vand). Nu er vandet klart i samme farve som strålen (`glasF` i `js/sim_fejl.js`). Selvtest ALT OK (160).
