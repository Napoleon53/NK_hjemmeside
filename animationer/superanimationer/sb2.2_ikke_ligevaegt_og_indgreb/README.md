# sb2.2 Ikke-ligevægt og indgreb

En superanimation i sin egen mappe. Åbn **`index.html`**. Mappen henter kun filer inde fra
sig selv og fra `../faelles/` og virker også, når den åbnes direkte fra harddisken. Den står i
menuen som nr. 2 i B2 Ligevægt (`b2.2`) og hører til afsnit B2.3 Ikke-ligevægt og indgreb i
Kemibogen B.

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

## Hvad gennemgangen fandt

1. For meget på én gang: molekyler, der fløj rundt, fire mærkater, brøk, tallinje med to pile
   og et panel med en tabel på fem rækker og tre kolonner.
2. *Y* og *K* blev brugt fra første opgave, før eleven havde mødt indgreb og modvirke.
3. Gæt før hvert forsøg og "hvorfor"-spørgsmål, der krævede, at eleven selv koblede brøken,
   tallinjen og panelet.
4. Blodet havde sin egen grafik (lunger, muskel, årer, bjerge, lup) og sin egen måde at svare på.
5. Regn på *Y* havde fire felter og et svar med enhed på én gang og fem reaktioner.

Nu er der én ting ad gangen på et lyst ark, samme form på alle faner, og de to første faner er
uden *Y* og *K*.

## De fire faner

| Fane | Adresse | Indhold |
|:--|:--|:--|
| 1 Modvirk indgrebet | `#modvirk`, `#lechatelier` | CO + H₂O ⇌ CO₂ + H₂ som søjler af molekyler. Fire indgreb |
| 2 Dioxygen i blodet | `#blod`, `#dioxygen` | Hb + O₂ ⇌ HbO₂ som søjler: i lungerne, i musklen, når du løber, højdetræning |
| 3 Y og K | `#indgreb` | Brøken og en tallinje uden beregning: Y mindre og større end K, tilsæt CO, tilsæt H₂, fjern H₂ |
| 4 Regn på Y | `#regn` | Klik tallene ind ét ad gangen, regn på lommeregner, sammenlign med K. Tre gange CO og én gang NO₂ |

Fælles: opgaverne i en række øverst (intet panel), trin ("Trin 2 af 5"), Indsend svar, hint i tre
trin, og en forklaring til højre, der vokser med én linje ad gangen. I nogle opgaver vælger eleven
selv ordene i forklaringen. Orange er indgrebet, blåt er det, ligevægten gør, og grønt er K.

**Fane 1 og 2:** Den orange pil går fra niveauet før til niveauet lige efter indgrebet, og den blå
ved siden af går den modsatte vej og er altid kortere. Indgrebet er ét molekyle ad gangen, og
ligevægten modvirker med ét sæt molekyler ad gangen (4,6 s), hvor atomerne kan følges.

**Fane 3 og 4:** Y står på tallinjen. Et indgreb flytter Y væk fra K (orange pil), og reaktionen
flytter Y tilbage (blå pil, 6,5 s). Lige efter et indgreb står der Y = ?, til eleven har svaret.
På fane 4 kommer tallinjen først, når Y er regnet ud.

## Tallene

* Fane 1: K = 1,0 (omkring 830 °C) præcist før og efter hvert indgreb.
* Fane 2: [HbO₂] / ([Hb]·[O₂]) = 0,5 præcist, og blodet løber rundt: lungerne (4, 3, 6) ›
  (2, 8, 8), musklen tilbage igen. Hb har kun ét bindingssted (bogens forenkling).
* Fane 3 og 4: bogens K = 4,0 og koncentrationer på 0,10 til 0,45 M. Tallinjen er logaritmisk.

## Filer

| Fil | Indhold |
|:--|:--|
| `css/stil.css`, `css/let.css` | stilarket fra `sc7.5`, og den lette ramme |
| `js/fane.js` | kortet, trinene, hint og hukommelsen (som `sb2.6`) |
| `js/let.js` | det, de fire faner har til fælles: opgaverækken, forklaringen, arkene |
| `js/sim_soejler.js` | søjlerne på fane 1 og 2 |
| `js/sim_brok.js` | brøken og tallinjen på fane 3 og 4 |
| `js/data.js`, `js/data_blod.js`, `js/data_y.js` | alle opgaver og tekster |
| `js/tegning.js`, `js/kerne.js`, `js/rundvisning.js`, `js/app.js` | atomer, hjælpere, rundvisning, faneskift |
| `_selvtest.html` | selvtesten (udviklerværktøj) |

Genveje: 1 til 4 skifter fane, R begynder opgaven forfra, H viser rundt, T åbner teorien.

## Selvtest

`_selvtest.html` gennem en lokal server med `animationer/` som rod. 30. nov. 2026: ALT OK
(190 påstande) på Windows. Den kontrollerer ligevægtene, at alle 17 opgaver kan løses (selv, med
forkerte svar først og med Vis svaret), at kun det, kortet beder om, kan klikkes, teksterne og
pladsen fra 1100 × 620 til 1920 × 1023.
