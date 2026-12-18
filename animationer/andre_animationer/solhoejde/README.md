# Solhøjden ved middag

Generation 3-superanimation (REGELSAET.md i `../../superanimationer/`) til fysik.
Lavet 18. dec. 2026 ud fra Niels' slide "Altitude Angle β_N at Solar Noon" (figur 4.9)
og billedet af Jordens bane med solhvervene. Ligger i `andre_animationer/` og er
ikke linket nogen steder.

Kører på den fælles opgavemotor i `../../superanimationer/faelles/`.

## Fanerne

| Fane | Slags | Indhold |
|---|---|---|
| 1 Byg figuren | Byg figuren, så valg | To lag med fem fagord: på Jorden (ækvator, breddegraden L, horisonten) og ved solstrålen (deklinationen δ, solhøjden β). Først når figuren er bygget, kommer spørgsmålene: formlen β = 90° − L + δ (personen trækkes til ækvator, hvor β = 90°, går så op på 40°, og solen løftes δ), og Danmark til sommersolhverv. Zenit, jordaksen og længdegraden blev taget ud 18. dec. (Niels: "man bliver bombarderet med fagord"). |
| 2 Årstiderne | Jorden trækkes i banen, skrivefelter | Sommersolhverv (hvilken vej hælder Nordpolen, δ), vintersolhverv (δ og β skrives selv), jævndøgn, hele året (grafen og forskellen 47°). Ekstra: din fødselsdag. |
| 3 Rundt om Jorden | Personen flyttes, regning baglæns | Vendekredsen (L = 23,5°, ingen skygge), polarcirklen (L = 66,5°), find stedet ud fra β = 40°. Udfordringer: Nordkap (solen står ikke op) og Sydney (solen står mod nord). |

Fri leg på alle faner: personen og solen (fane 1) eller Jorden (fane 2 og 3) trækkes,
og tavlen regner solhøjden ud.

Formlen har 7 trin (R14 siger 6): efter "β ved ækvator er 90°" trækker eleven selv personen op
til 40° N. Før fløj personen derop af sig selv lige efter svaret (Niels 18. dec. 2026: "ingen når
at læse hvad der sker"). Det ekstra trin er en handling, ikke et spørgsmål.

## Fysikken

* β = 90° − L + δ. Står solen mod nord ved middag (kun syd for 23,5° N), er β = 90° − (δ − L).
* Jordaksens hældning er 23,5° som på sliden.
* Banen er en cirkel med solhverv og jævndøgn på faste datoer (20. marts, 21. juni,
  22. september, 21. december) og jævn fart imellem. sin δ = sin 23,5° · sin λ.
  δ afrundes til én decimal.

## Tilgivende (Niels 18. dec. 2026)

* Tal må rundes til hele grader: ±0,5° godtages overalt (også på fødselsdagen).
* Det sted, en opgave beder eleven trække hen til, har en bred magnet: 5° for personen og
  solen, 10 dage for Jorden. Andre steder er magneten smal, så Fri leg kan stille alt.
* Et fagord sættes, når enten musen eller ordets midte er over pladsen.

## Afvigelser fra sliden

* β skrives uden N (motoren kan ikke sænke skrift efter β).
* Solen er ikke tegnet ved globussen i fane 2 og 3. Den står i banen.
* Ingen highscore.

## ChatGPT-figurerne (R27, 18. dec. 2026)

Kloden, solen, personen, jorden i udsigten og stjernehimlen er ChatGPT-figurer i `bil/`
(WebP). Vinkler, linjer, tal og navne tegnes stadig i `js/scene.js`, og den tegnede
figur er reserve, til billedet er hentet. Prompter, originaler og `vaerktoej/proces.py`
(beskæring og målene i `MAAL`) ligger i
`~/NK_Undervisning/animationsforslag/solhoejde-figurer/`.

* Kloden er set lidt over ækvator med Amerika i midten, så Skandinavien står ved højre rand,
  hvor personen står på 56° N. I Sydney-udfordringen er kloden set fra Det Indiske Ocean
  (`bil/jorden_oest.webp`, `maerke.klode = "oest"`), så Sydney står på Australiens østkyst.
  Kloden er jævnt belyst; natsiden lægges på i koden med en blød overgang.
* Personen ser mod højre og skygger for øjnene, så den kigger mod solen.
* Udsigten er set skråt oppefra fra øst (Niels: "er det 2D? ... er solen så faktisk i øst?"):
  personen står på en rund jordplade (`bil/plade.webp`) med Nord til venstre, Syd til højre,
  Øst forrest og Vest bagest. Projektionen er skrå, så den lodrette flade gennem nord-syd-linjen
  står i sand størrelse og β ved middag har sin rigtige vinkel. Solens bane over dagen er en
  svag prikket bue.
* Fane 2 og 3: Jorden står til venstre og banen med Solen til højre, så solstrålerne kommer
  fra Solens side (før stod Solen til venstre, og strålerne kom fra højre).

## Filer

* `js/sol.js` fysikken (deklination, solhøjde, datoer)
* `js/scene.js` scenen (banen, Jorden med personen, fagordene, tavlen, udsigten og grafen)
* `js/opgaver.js` opgaverne på de tre faner
* `js/app.js` fanerne, teorien og tegneløkken
* `_selvtest.html` udviklerværktøj: fysikken, sproget, alle opgaver med musen og Vis svaret,
  R13, fri leg, kortet i fire skærme, slutfejring og Nulstil alt
