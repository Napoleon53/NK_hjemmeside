# sb6.5 pH i syrer og baser

Superanimation til afsnit B6.5 pH i opløsninger af syrer og B6.6 pH i
opløsninger af baser i Kemibogen B. Bygget 12. nov. 2026 efter brugerens
ønske:

> Afsnit B6.5 pH i syrer (og B6.6 pH i baser). Hele B6.4 til B6.6 står uden
> animation. I beskrivelsen af animationen Kₛ og pKₛ står der udtrykkeligt, at
> pH i svage syrer og basestyrke ikke er med. Det er de beregninger, der
> fylder mest i kapitlet. Idé: Et skema med start, ændring og ligevægt, som
> fyldes ud trin for trin, mens luppen viser syren. Eleven vælger selv
> fremgangsmåde ud fra pKₛ (stærk, svag eller middelstærk). En ekstra fane har
> baser og salte med pOH.

**I menuen fra 13. nov. 2026 som B6 knap 2 (koden `b3.5`); mappen er ikke omdøbt.** Før det: Den ligger kun i sin egen mappe, til brugeren siger til.
Linjen til menuen: B6 i `kemi-b-filer/samling_b3.html`, mellem Kₛ og pKₛ og
Titreringssimulatoren (bogens rækkefølge), fx

```html
<button class="tab-btn" data-emne="b3.5" data-beskrivelse="Udfyld skemaet med start, ændring og ligevægt, mens luppen viser syren, vælg fremgangsmåden ud fra pKₛ, og regn pH i baser og salte over pOH." onclick="visAnimation(this, '../superanimationer/sb6.5_ph_i_syrer_og_baser/index.html')" title="pH i syrer og baser"><span class="btn-num">2</span><span class="btn-text">pH i syrer og baser</span></button>
```

Kommer den i menuen, skal `index.html` have linjen til `til_panelet.js`
(med samme `data-emne`), navnet i `FEEDBACK_EMNER`, og mappen kan omdøbes
efter sin plads i panelet (sb6.2, så titreringssimulatoren bliver sb6.3).

## Bestillingen

1. **Pointen:** pH følger af, hvor stor en del af syren der har afgivet sin
   hydron: al syren i en stærk syre, [H₃O⁺] fra skemaet og Kₛ i de andre (og
   for en svag syre er [H₃O⁺] så lille i forhold til cₛ, at genvejen gælder),
   og for en base går vejen over [OH⁻] og pOH.
2. **Afløser** ingen: B6.4 til B6.6 havde ingen animation. Med fra
   naboerne: sb6.1's papirkort, tavle, lup, kolbe, farver (syre og base blå,
   vand og oxonium lilla) og rammer, der bygges op; sb2.4's måde at læse
   elevens udtryk (her med [H₃O⁺] i stedet for x, se nedenfor).
3. **Naboerne:** `sb6.1_syrestyrke` ejer Kₛ og pKₛ, regningen mellem dem og
   den ukendte syre ud fra en målt pH (den modsatte vej). `sb6.2_titreringssimulator`
   ejer titrerkurven og ækvivalenspunktet (B6.8). `sb2.4_ligevaegtsberegninger`
   ejer skemaet og CAS for ligevægte generelt. `sc7.3_ph_beregninger` ejer
   pH = −log [H₃O⁺] i kemi C. Basestyrken (B6.4) er her kun med som
   pK_b = 14,00 − pKₛ for natriumethanoat.
4. **Loftet:** tre faner. Fane 1: tre syrer, seks trin (syv for den første),
   100 molekyler i luppen. Fane 2: seks syrer, to eller tre trin. Fane 3: fire
   baser, tre eller fire trin.
5. **Layoutet:** scene plus panel som sb6.1, papirkortet øverst over en tavle.

## Fanerne

* **1 Skemaet** (`js/sim_skema.js`). Tre middelstærke syrer: methansyre
  0,0100 M (bogens eksempel, pH 2,90), phosphorsyre 0,100 M (1,63) og
  mælkesyre 0,0500 M (2,59). Under reaktionsskemaet (med H⁺-buen fra sb6.1)
  står rækkerne Start, Ændring og Ligevægt. Eleven skriver én række ad
  gangen i tre felter på kortet (et for hvert stof), og det skrevne står med
  det samme på en lys blå seddel i rækken; det, der mangler, har den gule
  ring. Første syre har spørgsmålet "Den ubekendte" (hvor meget stiger
  [H₃O⁺] fra start til ligevægt?) før rækken Ændring. Så Kₛ-brøken (tæller og nævner i felter med
  rigtig brøkstreg), CAS (knappen Løs ligningen med CAS, så de to løsninger på
  kortet), den negative løsning forkastes, og pH. Luppen viser 100 af syrens
  molekyler: ved Start er alle hele, og når rækken Ændring er rigtig, hopper
  hydronerne én ad gangen over på vand. Under luppen står tællingen med
  luppens tegn (fx 88 HCOOH, 12 HCOO⁻, 12 H₃O⁺), som svarer til rækken
  Ligevægt.
* **2 Vælg vejen** (`js/sim_vej.js`). Seks syrer: salpetersyre 0,025 M og
  saltsyre 0,0050 M (stærke), ethansyre 0,100 M og ammonium 0,100 M fra
  ammoniumchlorid (svage, genvejen) og hydrogenfluorid 0,0100 M og methansyre
  0,00100 M (middelstærke, valgt så genvejen giver et mærkbart forkert tal:
  2,59 mod 2,64 og 3,38 mod 3,47). Syren står på bogens pKₛ-skala øverst på
  tavlen. Eleven vælger fremgangsmåden (bogens figur b6-hvilken-formel) og
  regner pH. Luppen åbner først, når vejen er valgt, og viser, hvorfor vejen
  er den rigtige. Trinnet med CAS kommer kun ind for de middelstærke og først,
  når vejen er valgt, så panelet ikke røber svaret.
* **3 Baser og salte** (`js/sim_base.js`). Bogens fire eksempler i B6.6:
  natriumhydroxid 0,020 M (12,30), calciumhydroxid 0,0050 M (tæl
  hydroxidionerne, 12,00), ammoniak 0,0500 M (vælg genvejen, 10,97) og
  natriumethanoat 0,0500 M (hvilken ion er basen, pK_b = 14,00 − pKₛ,
  genvejen, 8,73). Reaktionsskemaet står øverst (natriumethanoat får
  ethanoats reaktion med vand, når ionen er fundet), rammerne følger bogens
  regnevej (figuren b6-base-vej), og nederst står pH-skalaen fra −1 til 15
  med udtonede ender. Skriver eleven pOH som pH, står det forkerte svar med
  rødt i den sure ende, og kortet siger "Husk det sidste trin".

Papirkortet fra start, ingen Kemichael, hintknappen på kortet, Begynd forfra
i panelet. Syrerne og baserne i panelet kan klikkes. Teorien bag knappen
Teori har bogens skala med fremgangsmåden under hver gruppe.

## Filerne

| Fil | Indhold |
|:--|:--|
| `index.html` | siden, de tre faner, teorien og rundvisningen |
| `css/stil.css` | kopieret fra sb6.1; nyt nederst under SB6.5 (tre felter på række, brøkfeltet) |
| `js/kerne.js`, `js/formel.js` | som sb6.1 |
| `js/data.js` | syrerne og baserne, modellen, tallene og læsningen af elevens tal og udtryk med [H₃O⁺] |
| `js/tegning.js` | som sb6.1; nyt nederst: rammerne, etiketten, luppens kegle og pH-skalaen |
| `js/lup.js` | som sb6.1, men koncentrationen er flaskens, og hydronerne hopper én ad gangen |
| `js/fane.js` | som sb6.1, plus `efterKort` (felterne får elevens tekst tilbage uden om HTML) |
| `js/trin.js` | den fælles trinmotor: kortet, felterne, Indsend svar, hint, Vis svaret, CAS og panelet |
| `js/sim_skema.js`, `js/sim_vej.js`, `js/sim_base.js` | de tre faner med hver sin tabel over trinnene (tekster, fejl og hint) |
| `js/rundvisning.js`, `js/app.js` | rundvisningen og fanerne |
| `sprites/` | flasken, kolben og pH-metret fra sb6.1; `_sprites.html` viser dem alene |
| `_selvtest.html` | selvtesten (kræver en server med `animationer/` som rod) |

## Tallene og forenklingerne

* Kₛ regnes af tabellens pKₛ og afrundes til tre betydende cifre som i
  bogens eksempel (1,78 · 10⁻⁴ M for methansyre). [H₃O⁺] afrundes til tre
  betydende cifre, og pH regnes af den afrundede [H₃O⁺] (bogen:
  −log(1,25 · 10⁻³) = 2,90). Svar godtages inden for 0,01.
* Luppen regner omdannelsesgraden med den uafrundede Kₛ og viser det
  afrundede antal af 100. Ammonium viser 0 af 100 (modellen siger 0,0075).
* Fremgangsmåden følger bogens figur: stærk under pKₛ 0, ligningen fra 0 til
  4, genvejen over 4 (også for de meget svage). Fra 30. nov. 2026 spørger
  kortet "Hvor stærk er ..., og hvordan beregnes pH?", for ligningen giver
  også den rigtige pH for en svag syre (halvrigtigt svar). Svaret for en svag
  syre viser formlen i stedet for ordet genvejen.
* Phosphorsyre regnes som en monohydron syre (kun første trin), som i bogens
  tabel.
* Fane 3 har ingen lup: bogen viser baserne med regnevejen, og en lup med
  calciumhydroxid ville have to hydroxidioner pr. formelenhed. Claudes valg.
* Ved start skal [H₃O⁺] være 0 M; 10⁻⁷ M får bogens sætning om vands
  selvionisering.
* Elevens tal læses med komma eller punktum, med M, og i potensform kun med
  et gangetegn foran 10 (ellers blev 0,0100 læst som 0,0 · 10⁰; sb6.1 har
  samme læsning uden gangetegnet, men dens tal rammer det ikke).

## Selvtesten

`_selvtest.html` (ALT OK, 39 påstande): bogens tal i B6.5 og B6.6 (eksemplerne,
tabellen over genvejen og tabellen over baserne), at fane 2 har to af hver
slags syre, og at genvejen er mærkbart forkert for de middelstærke, at
elevens tal og udtryk læses, alle tre faner gennemført med de typiske fejl
(hver med sin forklaring), at intet løses uden Indsend svar, at luppen først
reagerer ved rækken Ændring (fane 1) og først åbner med den rigtige vej (fane
2), stjernerne, sproget (loftet over tekstlængder, ingen tankestreger,
ASCII-dansk eller 1+/1−), at startbilledet står stille, og at kortet og
tavlens indhold kan være der i alle trin fra 1100 × 620 til 1600 × 950.

## Opgavelisten (21. nov. 2026)

Listen med syrer og baser og trinlisten låser titlerne op i takt: kun de løste og den, eleven
er ved, har titel, og de kommende er et nummer med en grå streg, der ikke kan klikkes (`visListe` i
`js/trin.js`). Selvtesten afsnit 8 tjekker det (ALT OK, 54 påstande).

## [H₃O⁺] i stedet for x (3. dec. 2026)

Brugeren 3. dec. 2026: "Måske skal du bare rette hele sb6.5 til .. så den regner med [H₃O⁺]".
Kemibogen B6.3 og B6.4 regner uden x (Kₛ = [H₃O⁺]² / (cₛ − [H₃O⁺]), løses for [H₃O⁺] med CAS),
og animationen gør nu det samme:

* Fane 1: rækken Ændring er −[H₃O⁺], +[H₃O⁺], +[H₃O⁺], rækken Ligevægt cₛ − [H₃O⁺], [H₃O⁺], [H₃O⁺],
  ligningen Kₛ = [H₃O⁺]² / (cₛ − [H₃O⁺]), og CAS giver "[H₃O⁺] = ...". Spørgsmålet "Hvad angiver x?"
  er afløst af "Den ubekendte": hvor meget stiger [H₃O⁺] fra start til ligevægt (med [H₃O⁺], fordi
  [H₃O⁺] er 0 M ved start). Skemaet med Start, Ændring og Ligevægt er beholdt; det var brugerens idé
  til animationen, selv om bogen nu går direkte til koncentrationerne.
* Fane 2: ligningen og CAS-trinnet for de middelstærke syrer skriver [H₃O⁺], og forklaringerne til
  genvejen siger "[H₃O⁺] er meget mindre end cₛ".
* Eleven skriver [H₃O⁺] med knappen [H₃O⁺] til højre for felterne (den skriver, hvor markøren står)
  eller som [H3O+], H3O+, [H3O] eller [H₃O⁺]; `D.udtryk` gør dem alle til den ubekendte
  `D.UBEKENDT`. Skriver eleven x, beder kortet om [H₃O⁺] i stedet. Tavlen viser elevens tekst
  som [H₃O⁺]. Kortets HTML går gennem `D.sub`, så ₃ og ⁺ i egenskaber (placeholder,
  `data-indsaet`) skrives som `&#...;` (`attr` i `js/trin.js`).
* Syrens søjle i skemaet er bredere end basens og oxoniums (1,3 mod 0,85), så
  cₛ − [H₃O⁺] kan stå i samme skrift som resten.
* Koden regner stadig med x internt (`r.xpR`, `D.oxonium`); eleven ser det aldrig.
* Teorien bag knappen Teori skriver [B] = [H₃O⁺] og [S] = cₛ − [H₃O⁺] som bogen.

Selvtesten (ALT OK, 56 påstande) læser [H₃O⁺] i alle former, afviser x og prøver knappen.

## Figurrunde 4. dec. 2026

De små Erlenmeyerkolber ved skemaerne er nu en ChatGPT-tegning (`bil/kolbe_lys2.webp`),
den samme som kolben A i sb6.1. Prompter, originaler og `vaerktoej/proces.py` ligger i
`~/NK_Undervisning/animationsforslag/titrering-figurer/`, fælles for sc7.4, sb6.1, sb6.2 og
sb6.5. Indtil billedet er hentet, tegnes den gamle SVG fra `sprites/`.

- Kolben er `bil/kolbe_lys2.webp` (kl. 12.50, tykkere glas
  med mere dybde end de første udgaver, der lignede stregtegninger).
- `T.sprite` i `js/tegning.js` prøver først `bilSprite`. Væsken tegnes af koden bag glasset
  fra y 720 med den halve indre bredde 106 + 0,41 · (y - 331) pixel (højst 389, indre bund
  y 1112 af 1161, halsens midte x 451).
