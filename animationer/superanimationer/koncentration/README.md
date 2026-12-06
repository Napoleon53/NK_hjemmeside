# sc6.1 Koncentration

Superanimation om stofmængdekoncentration: c = n / V. Mere stof giver en højere koncentration, mere vand en lavere, og ved fortynding er stofmængden den samme. Hører til Kemibogen C 6.1. Åbn `index.html`. Ingen `fetch` og ingen moduler, så den virker fra harddisken. Link-kode `c6.1`; direkte links `#kar`, `#glas`, `#kolbe` og `#fortynd`.

## Runde T28c (5. dec. 2026): highscore på egen fane, slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Highscoren har sin egen fane 5, "Highscore" (R26).** Ram koncentrationen
  er flyttet fra fane 4 og har **Spil på tid** og **Øv uden tid**. Fane 4
  peger videre til den. Listen `sc6.1` og rekorden er de samme som før.
* **Ekstraopgaver (R14).** "Fra masse til koncentration" står sidst på fane 3
  med "+" og er frivillig, så fanen har 12 spørgsmål. Fane 1 havde 14 lette
  valg. 6. dec. 2026 (Niels: "du må gerne gøre en opgave frivillig") blev
  "Lav en opløsning" ekstraopgave, så fane 1 har 10. Fane 3 øver det samme
  med målekolben.
* **Slutfejring (R30)** med knappen "Highscore →" og **Nulstil alt (R31)**.

Selvtest ALT OK (187 påstande), 6. dec. 2026 (T28c).

## Runde T14 (1. dec. 2026): hele animationen bygget om

Niels: "Det er fint. Lav disse regelændringer og begynd på den næste animation" (T14, T15, T16 og Målekolben i samme omgang, efter `../REGELSAET.md` R1-R25). Niels 1. dec. om første udkast: "Det er gennemgående rigtig godt. Men der er også nogle rettelser." (se Runde T14b nedenfor). Den gamle udgave (paneler, formler i felter, 24 opgaver) ligger i git før 1. dec. 2026 kl. 20.50 (commit `4551bdab`).

Alle fire faner kører på den fælles motor `../faelles/opgavemotor.js` og har intet panel.

| # | Fane | Slags | Opgaver | Pointe |
|---|------|-------|---------|--------|
| 1 | Stof og vand (før Karret) | forsøg og begreb | 0,10 mol i 0,50 L, Mere stof, Mere vand, Tap ud, Lav 0,60 L 0,50 M | eleven gør noget, ser ionerne i luppen skifte og siger så koncentrationen |
| 2 | Stofmængde eller koncentration? (før c eller n?) | forsøg og begreb | Tre tal, Samme stofmængde, Hæld halvdelen over, To glas i ét, Tre glas | n er antallet af kugler, c er tætheden af ioner i luppen |
| 3 | Regn på opløsninger (før Målekolben) | regning | Find koncentrationen, Find stofmængden, Fra masse til koncentration, Hvor meget skal afvejes?, Lav opløsningen | formlen blandt tre, ét tal ad gangen, og eleven laver selv opløsningen |
| 4 | Fortynding | begreb, så regning og et spil | Ti gange tyndere, Koncentrationen efter, Hvor meget fra flasken?, Hvor meget vand?, Ram koncentrationen (highscore) | der er lige mange kugler før og efter |

**Det, der er nyt i forhold til før**

* **Gør først, forklar bagefter (R15):** gættene er væk. c er kendt før handlingen, bliver til "?" ved første klik, og før-tallet står i parentes.
* **Opgaverne kan ikke løses ved at klikke, til tallet passer (R9):** i "Lav 0,60 L 0,50 M" regner eleven først stofmængden og antallet af skefulde, og krukken og hanen stopper ved målet. I fortyndingen vælges målet og kolben, før pipetten kan bruges (T16).
* **Lupperne på fane 2 kommer først, når der spørges om koncentrationen (T15).** Én kugle i et glas er 0,05 mol (før 0,01 mol), så de kan tælles.
* **Enhederne** (Niels 29. sept.: mere træning i M og mol) er blevet et træk: mol, L og M trækkes hen til tre tal.
* **Formlerne vælges blandt tre**, arket sætter tallene ind, og eleven skriver resultatet. Mellemregningen i felter (29. sept.) er væk, fordi formler ikke skrives længere (R8), og fordi håndløsning er nedtonet. Nye tal findes på fane 3 og 4, når opgaven er løst.
* **Volumen** i stedet for rumfang, som Kemibogen C 6.1. Formlerne har rigtig brøkstreg, og V_før og V_efter har sænket skrift.
* **Ionerne** i luppen har formlen inde i kuglen, og der er ingen farveforklaring (R22). Ét par ioner pr. 0,10 M. Alle koncentrationer i opgaverne er hele tiendedele M, så antallet passer præcist.
* **Fra 24 til 20 opgaver.** Ud: Vand i glasset (er fane 1), Enhederne som regnestykker, To forskellige glas (blanding af to koncentrationer), Find rumfanget, Fra koncentration til masse (Na₂CO₃) og Fortyndingsformlen som sin egen opgave.

## Runde T14b (1. dec. 2026): Niels' rettelser

* **"Man skal ikke få en RIGTIGT bare fordi man putter vand i."** En handling giver ikke længere "✓ Rigtigt". Når scenen står stille, går kortet selv videre til spørgsmålet om den og blinker. Det, handlingen ændrede, er "?" imens, og Se igen kan bruges under spørgsmålet. Kun trækket med enhederne på fane 2 er et svar (`erSvar`).
* **"den sidste opgave i fane 1 er pludselig slet ikke stilladseret".** "Lav en opløsning" har seks trin: mol i 1,00 L, mol i 0,60 L, skefulde, kom stoffet i, fyld op, koncentrationen. Fane 1 har ingen felter. Opgave 1 har fået trinnene om stofmængden og om en hel liter, og opgave 2-4 spørger først om stofmængden og så om koncentrationen. Ingen opgave på nogen fane slutter med en handling.
* **Highscore:** "Ram koncentrationen" er opgave 5 på fane 4. Ti koncentrationer (syv forskellige kan laves af tre pipetter og tre kolber); eleven klikker på en pipette og en kolbe. 50 point for et rigtigt svar og op til 50 for fart (bonussen falder på 14 s). Rekorden huskes; top 10 vises, når listen `sc6.1` er i Apps Scriptet (venter i `.claude/highscore/NAESTE.md`).
* Kortets blink virkede ikke på den nye motor og er rettet.

## Filer

```
index.html            rammen: fire tomme faner, teorien og rundvisningen
css/stil.css          grundstilarket (en del regler er fra den gamle udgave og bruges ikke)
js/kerne.js           hjælpere, tal og lærred (Lexend)
js/data.js            stofferne og alle opgaver og tekster (feltforklaring øverst i ../faelles/opgavemotor.js)
js/sprites.js, tegning.js   tegningerne (karret, hanen, krukken, vægten, kolben, pipetten, glassene)
../faelles/opgavemotor.js, highscore.js   motoren og spillet
js/hj.js              arket, skiltene, kuglerne, luppen med ionerne og køen af bevægelser
js/sim_kar.js, sim_glas.js, sim_kolbe.js, sim_fortynd.js   de fire scener (fast mål 1200 x 400)
js/rundvisning.js, app.js   rundvisningen bag ?, faneskift, genveje, tegneløkke
_selvtest.html        udviklerværktøj (136 påstande, ALT OK 1. dec. 2026), også i 1229 x 552, 1536 x 690, 1920 x 1080 og 1024 x 460
_sprites.html         udviklerværktøj: tegningerne alene
```

**Gemte fremskridt** ligger under nye navne (`nk-sc6.1-kar2` osv.), fordi opgaverne er nye. Elever begynder forfra.

## Forenklinger

* Kobber(II)sulfat regnes som CuSO₄ (159,61 g/mol), og pulveret tegnes blåt. Vandfrit CuSO₄ er hvidt; det blå er pentahydratet.
* Volumenet af opløsningen er volumenet af vandet. Stoffet fylder ikke.
* Luppen viser ét Cu²⁺ og ét SO₄²⁻ for hver 0,10 M. Den er et billede af tætheden, ikke et antal.
* Kuglerne på fane 4 er én for hver 0,0025 mol; tallet står ikke, kun at der er lige mange.
* Pipetten og målekolben er præcise. Der er ingen aflæsningsfejl.

## Figurrunde 4. dec. 2026

Glassene er nu sc6.3's godkendte ChatGPT-glas, foldet ind i de gamle rammer, så indersiden ligger, hvor `MAAL` siger: bægerglasset på 400 mL (`bil/baegerglas.webp`, 160 x 200), glasset på 1 L (`bil/glas1l.webp`, 180 x 240, hælder som før) og karret (`bil/kar.webp`, 300 x 360). Stregerne og tallene ligger i `sprites/<navn>_streger.svg`. De tegnes oven på billedet. Indtil billederne er hentet, tegnes SVG'erne. Anden runde samme dag (Niels bad 27. nov. om en større stilændring): Karret er nu et ChatGPT-kar med hane og sokkel (`bil/kar.webp`); hanens tud og håndtag står, hvor `MAAL.kar` siger (håndtaget er spejlet, så det peger ind mod karret), og `sprites/kar_streger.svg` har kun stregerne og tallene. Karrets indre hjørner er næsten skarpe, så `MAAL.kar.indR` er 4 (var 12). Målekolben (`bil/maalekolbe.webp`), flasken (`bil/flaske.webp`, blank etiket, koden skriver teksten), krukken (`bil/pulverglas.webp`) og skeen (`bil/spatel.webp`) er også ChatGPT-tegninger. Målekolbens boble har ChatGPT-kolbens form: `MAAL.maalekolbe.indre` er boblens inderside målt i billedet, og `T.kolbe` klipper væsken til den (før en cirkel). Mærket ligger i `sprites/maalekolbe_streger.svg`.

Billederne, prompterne og `proces.py` ligger samlet for hele gruppen af animationer med bægerglas (sc2.1, sc2.2, sc2.4, sc7.5, sc8.2, sc6.1, sc6.2) i `~/NK_Undervisning/animationsforslag/baegerglas-figurer/`.
