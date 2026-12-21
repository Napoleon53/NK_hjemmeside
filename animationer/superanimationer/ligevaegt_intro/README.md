# sb2.0 — Dynamisk ligevægt: introduktion

Den første "superanimation": i modsætning til de øvrige animationer, som er én
enkelt HTML-fil, ligger denne i sin egen mappe med adskilt CSS, JavaScript og
sprites.

Åbn **`index.html`**. Mappen henter kun filer inde fra sig selv, bortset fra
laboratoriet og termometeret på fane 4 (`../faelles/`).

## Hvad viser den

Fire faner om den samme idé: *når to modsatrettede processer kører lige hurtigt,
står tallene stille, selvom der stadig sker noget.*

| # | Fane | Model | Pointe |
|---|------|-------|--------|
| 1 | Lillebæltsbroerne | Vejvalg: hver bilist vælger oftest broen med kortest rejsetid, skønnet som (biler på ruten + kø) / gennemstrømning. Den nye bro har tre spor og 110 km/t, den gamle ét spor og 70 km/t. Trafikken følger et døgnur. Indgreb: vejarbejde, bilulykke, storm (ny bro 50 km/t) | Når trafikken glider, tager næsten alle den nye bro. I myldretiden flytter en del over på den gamle, indtil rejsetiderne er omtrent lige lange |
| 2 | Rensdyr og føde | fødsler mod dødsfald, føde vokser logistisk | Samme slags balance, men **uden** ligevægtskonstant — den flytter sig med bæreevnen |
| 3 | Torvet | udbud S(p) mod efterspørgsel D(p) | Et indgreb giver en **ny** ligevægt, ikke den gamle |
| 4 | Kemien | N₂O₄ ⇌ 2 NO₂ med Arrhenius og van 't Hoff | Den rigtige vare, med koefficienten som eksponent i ligevægtsloven |

Fane 4 har en tabel, der oversætter fane 1 til kemi begreb for begreb.

Direkte link til en bestemt fane: `index.html#natur`, `#marked`, `#kemi`
(`#bro` eller ingenting giver fane 1).

Genveje: <kbd>1</kbd>–<kbd>4</kbd> faner · <kbd>mellemrum</kbd> pause ·
<kbd>R</kbd> nulstil fanen · <kbd>H</kbd> hjælp.

## Filer

```
index.html          markup for alle fire faner + hjælpe-overlay
css/stil.css        alt udseende. NB: decimaltal med PUNKTUM i CSS
js/kerne.js         NK-navnerum, tid, dansk talformat, DPR-skarpt canvas,
                    målere, Y-mod-K-bjælken, ligevægtsmærkaten
js/sprites.js       indlæser foto/*.webp med <img> (ikke fetch, så det
                    også virker over file://) og tegner dem drejet/skaleret
js/graf.js          grafmotoren: flere serier, gruppeskift, auto-y-akse,
                    stiplet referencelinje
js/sim_bro.js       fane 1     js/sim_natur.js   fane 2
js/sim_marked.js    fane 3     js/sim_kemi.js    fane 4
js/app.js           faneskift, tidsstyring, tastatur, tegneløkke
foto/*.webp         fotos (ChatGPT, 19. dec. 2026): luftfoto, broer, biler, vidde,
                    rensdyr, lav, torv, bod, bede, kunder, varer, gasbeholder
sprites/*.svg       de to molekyler
_selvtest.html      udviklerværktøj, indgår ikke i animationen (se nedenfor)
```

Hver simulation er et objekt med `tilpas()`, `opdater(dt)`, `tegn()` og
`nulstil()`. `app.js` kalder kun den aktive fane, så de tre andre koster
ingenting.

## At rette i den

**Fotoene** står i listerne øverst i `js/sprites.js`. Nogle filer er ark med flere
figurer (`ARK` og `UDSNIT`). Skiftes et foto ud, så skift også `UDGAVE`.

**Modellernes konstanter** står øverst i hver `sim_*.js` med en kommentar om,
hvad de gør. Vær opmærksom på et par ting:

* `sim_natur.js`: føden skal i balancepunktet ligge **over** halvdelen af
  bæreevnen, ellers bliver systemet en ustabil spiral, der kredser i stedet for
  at falde til ro. Derfor er bæreevnen loftet ved 2200.
* `sim_kemi.js`: `HASTIGHED_CAP` begrænser hvor hurtigt reaktionen må køre ved
  høj temperatur. Den skalerer k(frem) og k(tilbage) med samme faktor, så K
  forbliver rigtig — det er kun ventetiden, der bliver kortere.

**`_selvtest.html`** åbner `index.html` i en iframe og kører hver model
adskillige minutter frem i tiden uden at tegne, og skriver så resultatet på
skærmen. Brug den efter ændringer i modellerne: den viser, om hver fane stadig
rammer sin beregnede ligevægt, og om Le Chatelier-indgrebene flytter systemet
den rigtige vej. Filen bruges ikke af animationen og kan slettes.

## I menuen

I menuen fra 26. sept. 2026 som b2.0 (nr. 0, før Ligevægtsloven) i
`animationer/kemi-b-filer/samling_b2.html` og i `FEEDBACK_EMNER` i
`animationer/samling_alt_b.html` ("Dynamisk ligevægt").

## Fotoudstyret (19. dec. 2026)

Alle fire scener er fotos i stedet for flade tegninger. Modellerne, teksterne og panelet er uændrede.

* **Broerne:** et luftfoto af et bælt med de to broer set lige ovenfra. Det, der står stille, tegnes én gang i to
  lag (`faste()` i `js/sim_bro.js`) og kun igen, når vinduet ændrer størrelse. Bilerne kører under tårnenes
  tværbjælker. De langsomme køretøjer er lastbiler. Uheldet lyser roligt op i stedet for at blinke.
* **Rensdyrene:** to dyr går med to gangstillinger hver, et står, og et græsser. De nærmeste er størst og står forrest.
* **Torvet:** seks kunder med to gangstillinger hver; varerne stikker op af kurven, når de har handlet. Hvert bed har
  sin egen vare.
* **Kemien:** en glascylinder med stempel i laboratoriet fra `../faelles/fotorum.js`. Stangen er lige lang hele tiden.

Prompter, originaler og værktøj: `~/NK_Undervisning/animationsforslag/loeft-19-dec/` (`vaerktoej/lav_intro.py` og
`ret_ligevaegt_intro.py`). Selvtesten rammer de samme ligevægte som før.
