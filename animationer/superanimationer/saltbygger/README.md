# sc2.2 Saltbyggeren

Superanimation om, hvordan et salt er sat sammen af ioner. Åbn `index.html`. Mappen henter kun
filer inde fra sig selv og fra `../faelles/` og virker også, når den åbnes direkte fra
harddisken. Den står i menuen som `c2.2` (`panel/menu.js`) og hører til afsnit 2.3
Ionforbindelser i Kemibogen C.

## Fotoudstyret (19. dec. 2026)

Niels bad om fotos i de otte animationer, hvor glasset stadig var tynde streger. Saltglassene, spatlen, glasstaven, bægerglasset og bordet er fotos i `foto/`, lavet
uden den gamle figur som forlæg, og rummet er laboratoriet fra `../faelles/fotorum.js`. Væsker, partikler,
formler, tal og etiketternes tekst tegnes af koden. Opgaver, tekster og forløb er uændrede. Det, der
står om `bil/` i de andre afsnit, gælder ikke længere. Prompter, originaler og værktøj:
`~/NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/` (`ret_saltbygger.py`). Selvtesten: ALT OK (151 påstande).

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
* **Den ukendte ion er en frivillig udfordring (R29)**, så fane 3 har 12
  spørgsmål i stedet for 15. Niels: "Nej reducer gerne bare nu. Det er fint at
  efterlade 1-2 opgaver som frivillige udfordringer." Fane 1 har 13 lette
  spørgsmål.

Selvtest ALT OK (151 påstande), 5. dec. 2026 (T28c).

## Bestillingen

1. **Pointen:** et salt består af hele ioner i det mindste forhold, hvor ladningerne går lige op.
2. **Afløser** den gamle c2.2 (26. sept. 2026). Med fra den gamle: en neutral forbindelse af én
   positiv og én negativ ion, frit byggeri og opgaver på samme bord.
3. **Naboerne:** `sc2.1_salt_i_vand` ejer opløseligheden (hvor meget, varme, mætning),
   `kemikalielageret` ejer at skrive formler og navne i begge retninger, og
   `faeldningsreaktioner` ejer bundfald og ionskemaer. Her er formlen og navnet sidste
   trin i en byggeopgave, og der blandes ingen opløsninger.
4. **Fane 3** blev valgt af brugeren ud af tre forslag (den ukendte ion). Rækkefølgen er byg,
   opløs, ukendt ion.

## Runde T44 (4. dec. 2026): bygget om på opgavemotoren

Niels: "Kan du ikke lave en animationsgennemgang af ... c2.2". Hele animationen er bygget om
efter `REGELSAET.md` R1-R27 på `../faelles/opgavemotor.js` (samme motor som `sb2.2`,
`sb1.1` og `sc8.7`). Første udkast; Niels har ikke set det endnu. Den gamle udgave (panel,
Kemichael, hylder, 27 ukendte ioner) ligger i git før 4. dec. 2026 kl. 19
(`bord.js`, `opgave.js`, `laerer.js`, `sim_ukendt.js`, `tegning.js`, `sprites.js`).

* **Ingen paneler og ingen Kemichael** (R1, R25). Kortet øverst spørger, scenen viser det, og
  betjeningen sidder på tingene: klodserne, krukken, bægerglasset og varmepladen.
* **Fane 1, Byg salte** er Kemibogens ladningsklodser (C 2.3) gjort levende på et lyst ark:
  positive ioner i den røde række foroven, negative i den blå forneden, ét plus eller minus
  pr. ladning. Hvert plus, der har et minus som partner, får en grøn streg (lynlåsen), og
  tænder uden partner lyser gult. Skiltet til højre viser den samlede ladning ("+1 i alt",
  "0 neutral"). Krukken til højre har saltets navn, og formlen flyver op på etiketten, når
  eleven har svaret. Fem opgaver: CaCl₂ (med den klassiske fejl Cl₂²⁻), Al₂O₃ (+6 i alt),
  MgO (det mindste forhold), Ca(NO₃)₂ og Al₂(SO₄)₃ (parentes). Fuldt stilladseret (R12):
  handlinger og valg mellem tre.
* **Byggetrinet er et svar med hænderne** (R11): eleven klikker på den ion, der mangler. Et
  klik på den forkerte glider roligt tilbage med en forklaring ("Det er minus, der mangler").
  Trinet bliver grønt af sig selv, når ladningerne går lige op (R9).
* **Fane 2, Opløs i vand:** krukken, spatlen, bægerglasset og glasstaven til venstre, luppen
  med kegle fra bunden af glasset til højre (R22). Krystallen går fra hinanden én formelenhed
  ad gangen, når eleven rører rundt. Sammensatte ioner er én kugle med formlen inde i og
  holder sammen. Fire opgaver: NaCl, CaCl₂ (tæl 12 Cl⁻), Na₂SO₄ (SO₄²⁻ holder sammen, tre
  ioner og ikke syv atomer) og et ukendt salt på varmepladen, hvor eleven finder formlen ved
  at tælle ionerne, inddamper og ser, at forholdet er det samme i krystallen.
* **Fane 3, Ukendt ion:** krukken har formlen, men den ene ions ladning er ukendt. Et klik på
  krukken deler formlen i klodser. Eleven svarer først på den kendte ladning i alt (målet, R9)
  og trækker så i den ukendte klods med "?", til lynlåsen lukker. Trækket bedømmes, når det
  slippes. Fire opgaver: Cu(NO₃)₂, SnO₂, Fe₂O₃ (to jernioner deler −6) og K₂CrO₄, hvor den
  ukendte er den negative ion, og eleven bagefter bruger chromat til at skrive BaCrO₄.
  Romertallet er ladningen og ikke antallet (de typiske fejl i svarene).
* **Fri leg** (R18) på fane 1 (8 positive og 8 negative ioner, klik på en klods i rækken
  fjerner den) og fane 2 (fire krukker). Fane 3 har ingen Fri leg.
* **R13:** formlen, summerne, navnet og ionernes klodser kommer først, når eleven er nået til
  dem; den næste plads står som en stiplet ramme med "?".
* **Nye ChatGPT-figurer (R27)** i `bil/`: saltbunken (farves efter saltet), glasstaven og
  varmepladen med knap og lampe, der lyser, mens vandet fordamper. Bægerglasset er sc6.3's
  godkendte glas (som før), og krukken og spatlen er sc2.1's. Prompter og originaler
  ligger i `~/NK_Undervisning/animationsforslag/sc2.2-figurer/`.
* **Intet spil** (R26 er frivillig). "Byg saltet på tid" på fane 1 kunne være et spil senere.
* Selvtest ALT OK (117 påstande), også klik og træk med musen, start med gemte og ødelagte
  fremskridt og fire skærmstørrelser.

## Runde T44b (5. dec. 2026): Niels' seks punkter

Niels: "Skide gode opgraderinger!!" og seks punkter, alle rettet:

1. **Normalt tempo fra start.** `faelles/rolig.js` læser nu `data-start="normal"` på sit
   script-tag. Så starter animationen med Rolig fart slået fra, selvom den er husket fra
   en anden animation. Knappen virker som før.
2. **Puljerne står hver for sig.** Ca²⁺-klodserne står øverst og Cl⁻-klodserne nederst i en
   venstre spalte med "Positive ioner" og "Negative ioner" under sig og en stiplet streg
   mellem puljerne og saltet.
3. **Teksten følger med, og løste delopgaver fejres.** Kortets spørgsmål skifter til "Nu går
   ladningerne lige op. Saltet er neutralt.", når saltet er færdigt (også i fane 3). Ny
   frivillig `fejr: true` i opgavemotoren: kortet hopper kort ved hvert rigtigt svar, og
   der kommer konfetti, når en hel opgave er løst (ikke med Rolig fart). Skiltet "0
   neutral" popper med en grøn ring.
4. **"Positiv ladning i alt" er omformuleret** til fx "Hvor stor er ladningen på de to Al³⁺
   tilsammen?". Summen står som "+6" og "−6" ved rækkerne.
5. **Ladningen står på kuglerne** i luppen i fane 2 (Na⁺, Cl⁻, SO₄²⁻ osv.), før og efter.
6. **Formlen viser én kobberion.** Fane 3 har et nyt trin før summen: "Hvor mange
   kobberioner viser formlen Cu(NO₃)₂?" (1, 2, 3). Derefter står skiltet "1 ion" ved
   klodsen, og trækket siger "Der er én kobberion. Træk i den …". Samme for Sn og Fe
   (to jernioner).

Selvtest ALT OK (124 påstande); skærmbilleder i 1229x552, 1536x690 og 1920x1080.

Bagefter, "Det ukendte salt" på fane 2: Niels prøvede 2 Mg²⁺ og 4 NO₃⁻, men foretrak 6 og
12 igen. I stedet er rækkefølgen vendt: 1) Hvor mange NO₃⁻ for hver Mg²⁺, 2) Hvilket salt
(formlen flyver op på glasset), 3) Hvad sker der med ionerne, når vandet fordamper? Det
rigtige svar ("De samler sig i et iongitter") sætter fordampningen i gang som `film`;
varmepladen klikkes ikke længere. Vandet forsvinder helt fra glasset (før stod 12 % tilbage).

**Idé til senere (Niels'):** en blød gennemgang af de andre animationer, hvor kortets tekst
bliver forvirrende efter et rigtigt svar, og hvor `fejr: true` kunne slås til.

## Forenklinger

* **Todimensionalt gitter** i luppen (`js/gitter.js`, uændret fra den gamle udgave): et
  skakbræt, hvor modsatte ladninger rører hinanden og ens ladninger ikke gør. Rigtige
  krystaller er tredimensionale.
* **Størrelserne** i luppen har tre trin i samme rækkefølge som ionradierne (metalioner
  mindst, sammensatte negative ioner størst), men er ikke i skala.
* **SnO₂ og Fe₂O₃** regnes som salte af ioner, som lærebøgerne gør på dette niveau.
* Antallet af ioner i luppen er altid et helt antal formelenheder, så tallene i opgaverne
  passer (6 CaCl₂ giver 12 Cl⁻).

## Filer

| Fil | Indhold |
|-----|---------|
| `index.html` | Faneknapperne, de tre scener, teoriarket og rundvisningen |
| `js/kerne.js` | Fælles hjælpere (`NK.el`, `NK.ladningHaevet`, `NK.saenket`, `NK.gcd`, `NK.fortegn`) |
| `js/ioner.js` | Ionerne, formel, navn og det mindste forhold (`NK.Ioner`) |
| `js/hj.js` | Tegnehjælp: klodserne, kuglerne, krukken, saltbunken, papiret (`NK.Hj`) |
| `js/gitter.js` | Krystalgitteret i luppen |
| `js/sim_bord.js` | Klodsbordet på fane 1 og 3 (`NK.SimBord("byg")` og `("ukendt")`) |
| `js/sim_vand.js` | Krukken, bægerglasset, varmepladen og luppen på fane 2 |
| `js/data.js` | Opgaverne på de tre faner |
| `js/rundvisning.js` | Rundvisningen på hjælpeknappen |
| `js/app.js` | Binder fanerne sammen, tastatur og adresser (`#bord`, `#vand`, `#ukendt`) |
| `_selvtest.html` | Udviklerværktøj, se nedenfor |

Fremskridtet gemmes under `nk-sc2.2-bord44`, `nk-sc2.2-vand44` og `nk-sc2.2-ukendt44`.

## Selvtesten

`_selvtest.html` (eller `node .claude/spoergsmaal-og-start/selvtest.mjs saltbygger`)
tjekker kemien (formler, navne, alle 64 salte i Fri leg), loftet og sproget, at alle opgaver
kan løses rigtigt, ved forkerte svar og ved Vis svaret, at svaret ikke står i scenen før
(R13), og at kortet er højst 168 px og to linjer i fire skærme. Den lægger elevens gemte
fremskridt tilbage bagefter.
