# sb2.2 Ikke-ligevægt og indgreb

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun filer inde fra
sig selv og fra `../faelles/` og virker også, når den åbnes direkte fra harddisken. Den står i
menuen som nr. 2 i B2 Ligevægt (`b2.2`) og hører til afsnit B2.3 Ikke-ligevægt og indgreb i
Kemibogen B.

## Fotoudstyret (19. dec. 2026)

Niels valgte fotostilen som den foretrukne for alle animationer og bad om en runde i kemi B.
De to beholdere, gasflasken, hanen, lungerne, musklen, blodåren og bjerget er ægte fotos i `foto/`,
lavet uden den gamle figur som forlæg, og bordet er laboratoriet fra `../faelles/fotorum.js`. Væsker,
partikler, molekyler, tal og etiketternes tekst tegnes af koden. Opgaver og tekster er uændrede. Det, der står
om `bil/` i de ældre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/ret_indgreb_b.py`). Selvtesten: ALT OK (164
påstande).

## Runde T28c (5. dec. 2026): slutfejring og Nulstil alt

Brugeren 5. dec. 2026 om reglerne fra `sb5.1`: "ret gerne de andre allerede nu".
Reglerne står i `../REGELSAET.md`.

* **Slutfejring (R30).** Når alle faner er klaret, kommer et fyrværkeri i
  flammefarver og et slutkort med fire punkter under "Det kan du nu" (`M.slut`
  i `js/app.js`). Med Rolig fart kommer kun kortet.
* **Nulstil alt (R31)** står yderst til højre i toplinjen. Den kom af sig
  selv fra `../faelles/opgavemotor.js`.
* **Spørgsmålsloftet (R14)** er talt af `../faelles/_selvtest_t28.js`, som
  selvtesten kører til sidst.

Selvtest ALT OK (164 påstande), 5. dec. 2026 (T28c).

## Bestillingerne

* **22. okt. 2026** (første udgave): en animation i tråd med bogens opgaver om ikke-ligevægt
  og indgreb, med oxygen i blodet, "både en kvalitativ og kvantitativ del".
* **30. nov. 2026, den lette fane:** "Jeg savner faktisk en lidt lettere animation til indgreb i
  ligevægte ... stiladserer det med LeChatelier.. Gerne med ordenene "indgreb" og "modvirke" og
  der skal være pile og så videre og det skal gå langsomt. Gerne til en lidt svagere elev."
* **30. nov. 2026, samme dag:** "Jeg synes de andre faner er lidt trælse.. og kan være lidt svære
  at forstå. Kan du ikke lave en gennemgang af dem og gøre dem nemmere for en svag elev.. Begræns
  gerne grafikken." De tre gamle faner (beholderen med flyvende molekyler og panel, lungerne,
  musklen og luppen, og tavlen med fem reaktioner) er bygget om fra bunden. De ligger i git før
  30. nov. 2026 kl. 16 (`sim_indgreb.js`, `sim_blod.js`, `sim_regn.js`).

Formen er Claudes udformning; brugeren har ikke set ombygningen endnu.

## Runde T26 (3. dec. 2026): bygget om på opgavemotoren

Niels: "Vi er lige nu i gang med animation b1.1 og b1.4. Kan du køre en ny session med den
næste animation i rækkefølgen?" Hele animationen er bygget om efter `REGELSAET.md` R1-R27 på
`../faelles/opgavemotor.js` (samme motor som `sc8.7` og `sb1.1`). Første udkast; Niels har
ikke set det endnu.

* **Ingen paneler og ingen Kemichael.** Kortet øverst spørger, scenen viser det, og
  betjeningen sidder på tingene: gasflasken, hanen, beholderen, lungerne, musklen og bjerget.
* **Nye ChatGPT-figurer (R27)** i `bil/`: beholderen, gasflasken, hanen, lungerne, musklen,
  blodåren og bjerget. Mål i `bil/maal.json`. Prompter og originaler ligger i
  `~/NK_Undervisning/animationsforslag/sb2.2-figurer/`.
* **Fane 1 og 2:** et klik på beholderen (eller blodet) lader ét sæt molekyler reagere, og
  atomerne kan følges. Retningen er kemiens (den, der bringer *Y* nærmere *K*). Orange pil er
  indgrebet, blå pil er det, reaktionen gør ("modvirker"). Den blå vokser frem, mens eleven
  klikker (T26b nedenfor). Retningspilen ("mod højre") kommer først, når eleven har svaret
  (R13); den står under ⇌ på fane 1 og midt i blodet på fane 2.
* **Fane 3 (Y og K)** er bogens tallinje (figuren `indgreb-tallinje.svg` i B2.3) med én række
  pr. øjeblik: "Lige efter blandingen" eller "Før indgrebet", "Lige efter indgrebet" og
  "Bagefter". Brøken står med produkterne grønne over og reaktanterne blå under som i bogens
  eksempel. Teksten under en række kommer, når eleven har svaret.
* **Fane 4 (Regn på Y)** følger bogens eksempel "Hvilken vej går reaktionen?" med de fire trin
  Reaktionsbrøken, Tallene, Sammenligningen og Konklusion på et ark, der vokser linje for linje
  (R24). Opgave 2 har Nye tal (tre varianter, én af dem i ligevægt), og opgave 3 er
  2 SO₂ + O₂ ⇌ 2 SO₃ med eksponenter og enheden M⁻¹ (andre tal end opgave B2.3.3).
* Intet spil (R26 er frivillig). "Hvilken vej?" på tid kunne være et spil på fane 3.
* Selvtest ALT OK (138 påstande), også start med gemte og ødelagte fremskridt.

## Runde T26b (4. dec. 2026): modvirker-pilen og Klik igen

Niels: "Jeg kunne godt tænke mig.. at der måske også kom en pil, der viste "modvirker", når man
klikker.. Så man helt visuelt bedre kan se Le Chateliers princip i aktion." Og: "det er faktisk
lidt uklart, at man skal trykke flere gange for at se ligevægten [...] så der skal nok være en
større highlight af at, den endnu ikke er i ligevægt.. tryk igen".

* **Den blå pil vokser med reaktionen** på fane 1 og 2: fra antallet lige efter indgrebet til
  antallet nu, blødt med molekylet, der forlader søjlen eller sætter sig (`antalNu`). Etiketten
  "modvirker" toner frem ved spidsen. Se igen viser den vokse igen.
* **Klik igen.** Motoren viser kun boblen "Klik" før første klik. Mens reaktionstrinet er åbent,
  er skiltet i beholderen stort og gult ("ikke i ligevægt", efter et klik "ikke i ligevægt
  endnu"), animationen tegner selv boblen "Klik igen" ved beholderen, og kortet skifter til
  "Der er ikke ligevægt endnu. Klik på beholderen igen." Ved ligevægt er skiltet stort og grønt
  et øjeblik og skrumper så blødt. Skiltet skubbes til højre, hvis det støder ind i "indgreb".
* To klik kræves i Tilsæt CO, I lungerne og I musklen; resten kræver ét.
* Spørgsmålene "Hvad gjorde reaktionen ved indgrebet?" (Fjern H₂) og "Hvad gør en ligevægt..."
  (Le Chateliers princip) er blevet lettere, fordi ordet "modvirker" nu står i scenen. Uændret.
* `faelles/` urørt. Selvtest ALT OK (146 påstande, 8 nye om pilen og Klik igen). ?v=t26b på
  `data.js` og `sim_soejler.js`.

Niels 4. dec. 2026: "Jeg synes den er god og færdig." Godkendt. Om de lette spørgsmål: "Det er
okay at fane 1 er komisk nem.. det er jo også for at give svage elever en succes, og for at vise
princippet.. Fane 1 er mere en slags animation til undervisningen, mens de øvrige faner er mere
træning.. Det er fint med denne progression"

## De fire faner

| Fane | Adresse | Opgaver |
|:--|:--|:--|
| 1 Modvirk indgrebet | `#modvirk`, `#lechatelier` | CO + H₂O ⇌ CO₂ + H₂ som søjler af molekyler: tilsæt CO, tilsæt H₂, fjern H₂ (hanen), Le Chateliers princip |
| 2 Dioxygen i blodet | `#blod`, `#dioxygen` | Hb + O₂ ⇌ HbO₂: i lungerne, i musklen, når du løber, højdetræning |
| 3 Y og K | `#yk`, `#indgreb` | Y mindre end K, Y større end K, tilsæt H₂ (bogens indgreb), tilsæt CO (eleven regner Y) |
| 4 Regn på Y | `#regn`, `#y` | Bogens eksempel, nye tal, svovltrioxid |

Fane 1 er fuldt stilladseret (kun valg mellem tre). Første opgave på fane 2, 3 og 4 begynder med
en handling, og fane 3 og 4 har felter til tal.

## Tallene

* Fane 1: *K* = 4,0 (530 °C som bogens eksempel) præcist før og efter hvert indgreb med hele
  molekyler, fx tilsæt CO: (1, 6, 4, 6) + 4 CO → (3, 4, 6, 8).
* Fane 2: [HbO₂] / ([Hb] · [O₂]) = 0,5 præcist. Hb har kun ét bindingssted (bogens forenkling).
  Lungerne (6, 2, 6) + 4 O₂ → (4, 4, 8); musklen (2, 8, 8) − 7 O₂ → (4, 3, 6).
* Fane 3: alle fire 0,30 M (*Y* = 1,0) og 0,10 / 0,10 / 0,50 / 0,50 M (*Y* = 25) ender begge i
  0,20 / 0,20 / 0,40 / 0,40 M. Bogens indgreb: [H₂] 0,20 → 0,45 M (*Y* = 9,0) → 0,42 M.
  Tilsæt CO: [CO] 0,20 → 0,50 M (*Y* = 1,6) → 0,43 M. Tallinjen er logaritmisk (0,2 til 40).
* Fane 4: bogens *Y* = 9,0; nye tal *Y* = 3,0, 6,0 og 4,0; SO₃: (0,40 M)² / ((0,20 M)² · 0,10 M)
  = 40 M⁻¹ mod *K* = 280 M⁻¹ ved 727 °C.
* Ligevægten regnes af `ligevaegtX` i `js/sim_yk.js` (halvering), ikke af opgaverne.

## Filer

| Fil | Indhold |
|:--|:--|
| `js/hj.js` | farver, molekyler, pile, skilte, arket, figurerne i `bil/` |
| `js/sim_soejler.js` | fane 1 og 2: søjlerne, indgrebet og reaktionen ét sæt ad gangen |
| `js/sim_yk.js` | fane 3 og det, fane 4 deler med den (beholderen, skiltene, kemien) |
| `js/sim_regn.js` | fane 4: arket med de fire trin |
| `js/data.js`, `js/data_yk.js` | opgaverne på fane 1 og 2, og på fane 3 og 4 |
| `js/kerne.js`, `js/rundvisning.js`, `js/app.js` | hjælpere, rundvisning, faneskift (fra `sc8.7`) |
| `css/stil.css` | stilarket fra `sc8.7` og arket på fane 4 |
| `bil/` | ChatGPT-figurerne (WebP) og `maal.json` |
| `_selvtest.html` | selvtesten (udviklerværktøj) |

Genveje: 1 til 4 skifter fane, R begynder opgaven forfra, H viser rundt, T åbner teorien.

## Selvtest

`_selvtest.html` gennem en lokal server med `animationer/` som rod. 3. dec. 2026 (T26): ALT OK
(138 påstande); 4. dec. 2026 (T26b): ALT OK (146). Den kontrollerer kemien (alle tal ender i *Y* = *K*), loftet og sproget, at alle
opgaver kan løses (rigtigt, med forkerte svar og med Vis svaret), at svaret ikke står i scenen
før (R13), at kun det, kortet beder om, kan klikkes, og kortet og arket i fire skærme.

## Historik

Udgaven fra 30. nov. 2026 (fane.js, let.js, sim_brok.js, tegning.js, data_blod.js, data_y.js) og
den første udgave ligger i git.

### Hvad gennemgangen 30. nov. 2026 fandt

1. For meget på én gang: molekyler, der fløj rundt, fire mærkater, brøk, tallinje med to pile
   og et panel med en tabel på fem rækker og tre kolonner.
2. *Y* og *K* blev brugt fra første opgave, før eleven havde mødt indgreb og modvirke.
3. Gæt før hvert forsøg og "hvorfor"-spørgsmål, der krævede, at eleven selv koblede brøken,
   tallinjen og panelet.
4. Blodet havde sin egen grafik (lunger, muskel, årer, bjerge, lup) og sin egen måde at svare på.
5. Regn på *Y* havde fire felter og et svar med enhed på én gang og fem reaktioner.

Nu er der én ting ad gangen på et lyst ark, samme form på alle faner, og de to første faner er
uden *Y* og *K*.

