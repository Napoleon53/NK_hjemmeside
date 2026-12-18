/* =====================================================================
   data.js - fagordene og forklaringerne til kapitel B2

   Forklaringerne er kopieret ordret fra B-bogens fagordliste til
   kapitel B2 (NK_Undervisning/Kemibogen/b/fagord/kapitel-b2.qmd) den
   2. nov. 2026 med et lille script og igen 18. dec. 2026, hvor ordene
   indstille sig, forskudt og forskudt mod højre/venstre, som bogen ikke
   har som fagord, blev taget ud; saenkede tal er skrevet som tegn
   (Kₒ), og kursiv er taget af.
   Rettes en forklaring i bogen, skal den rettes her med. Selvtesten
   tjekker, at alle fagord fra listen sidder paa en plads, undtagen dem
   i NK.UDELADT.
   ===================================================================== */
var NK = window.NK || {};
NK.SORT_TEKST = true;                 /* ingen grå tekst i B (se SV.el i svg.js, 18. dec. 2026) */
window.NK = NK;

(function () {
    "use strict";

    /* Kapitlet og antallet af fagord i bogens liste (selvtesten tjekker det).
       Fagordene står i B2.1, B2.2, B2.3 og B2.6. Fanen loven har ord fra både B2.1 og B2.2
       (B2.2 Ligevægtskonstanten fra 3. dec. 2026). */
    NK.KAPITEL = "B2";
    NK.ANTAL_FAGORD = 14;

    /* Bogens 13 fagord (18. dec. 2026) og synonymet dynamisk ligevægt, som
       bogen skriver i parentes efter ligevægt og forklarer med samme tekst */
    NK.FORKLARING = {
        /* B2.1 Kemisk ligevægt */
        "reversibel": "Siges om en reaktion, der kan forløbe i begge retninger. Den skrives med en dobbeltpil.",
        "ligevægt": "Tilstand, hvor reaktionerne mod højre og mod venstre forløber med samme hastighed. Derfor er koncentrationerne af alle stoffer konstante, og kurverne over dem er vandrette.",
        "dynamisk ligevægt": "Tilstand, hvor reaktionerne mod højre og mod venstre forløber med samme hastighed. Derfor er koncentrationerne af alle stoffer konstante, og kurverne over dem er vandrette.",
        "reaktionsbrøk": "Produkternes koncentrationer ganget sammen og divideret med reaktanternes. Hver koncentration er opløftet i en potens lig med stoffets koefficient, og symbolet er Y.",
        "ligevægtskonstant": "Værdien af reaktionsbrøken, når koncentrationerne ikke længere ændrer sig. For en given reaktion afhænger den kun af temperaturen. Symbolet er K.",
        "ligevægtsloven": "Siger, at reaktionsbrøken er lig med K, når koncentrationerne ikke længere ændrer sig. Kort skrives den Y = K.",
        /* B2.3 Ikke-ligevægt og indgreb */
        "indgreb": "Ændring udefra, som bringer en blanding ud af ligevægt. Et stof kan for eksempel blive tilsat eller fjernet.",
        "Le Chateliers princip": "Huskeregel om, at en ligevægt forskydes i den retning, der modvirker et indgreb. Tilsættes et stof, forbruges noget af det.",
        /* B2.6 Opløselighedsprodukt */
        "opløselighedsligevægt": "Balance mellem et fast salt og saltets ioner i den omgivende væske. Ioner forlader iongitteret lige så hurtigt, som andre ioner bindes til det.",
        "mættet opløsning": "Vand med så meget opløst salt, som det kan rumme ved den temperatur. Det er i ligevægt med det faste salt.",
        "opløselighed": "Den mængde salt, som et bestemt volumen vand højst kan rumme ved en bestemt temperatur. Den angives typisk i gram pr. 100 mL.",
        "opløselighedsprodukt": "Ligevægtskonstanten for ligevægten mellem et fast salt og saltets ioner i vand. Symbolet er Kₒ.",
        "umættet opløsning": "Vand med opløst salt, som kan rumme mere af saltet. Reaktionsbrøken er mindre end Kₒ, og der dannes ikke bundfald.",
        "overmættet opløsning": "Vand med mere opløst salt, end det kan rumme. Reaktionsbrøken er større end Kₒ, og der dannes bundfald."
    };

    /* Afsnittene med fagord. Fanerne har ikke numrene 1 til 4, saa
       selvtesten tjekker numrene herfra. */
    NK.AFSNIT = ["B2.1", "B2.1-B2.2", "B2.3", "B2.6"];

    /* Alle fagord fra listen sidder paa en figur */
    NK.UDELADT = [];

    /* Ord fra bogen til C-niveau, afsnit 2.4 (fagordlisten til kapitel 2) */
    NK.TIDLIGERE = {
        "tungtopløselig": "Siges om et salt, der næsten ikke kan opløses i vand, for eksempel kalk. Normalt kan der opløses under 2 g i 100 mL vand, og i fældningstabellen står der T.",
        "bundfald": "Fast stof, der dannes, når to saltopløsninger hældes sammen. To af ionerne danner et tungtopløseligt salt.",
        "fældningsreaktion": "Det, der sker, når to saltopløsninger hældes sammen, og der dannes et bundfald."
    };

    Object.keys(NK.TIDLIGERE).forEach(function (o) { NK.FORKLARING[o] = NK.TIDLIGERE[o]; });

    /* Ingen fagord staar paa mere end én figur */
    NK.GENTAGET = [];

    /* De fire faner i samme raekkefoelge som afsnittene. hash er de
       adresser, der aabner fanen direkte: index.html#b2.4 */
    NK.FANER = [
        { id: "ligevaegt",     nr: "B2.1", titel: "Kemisk ligevægt",      hash: ["ligevaegt", "ligevægt", "kemisk-ligevaegt", "b2.1"] },
        { id: "loven",         nr: "B2.1-B2.2", titel: "Ligevægtsloven",  hash: ["loven", "ligevaegtsloven", "ligevægtsloven", "b2.2"] },
        { id: "indgreb",       nr: "B2.3", titel: "Indgreb",              hash: ["indgreb", "ikke-ligevaegt", "b2.3"] },
        { id: "oploeselighed", nr: "B2.6", titel: "Opløselighedsprodukt", hash: ["oploeselighed", "opløselighed", "oploeselighedsprodukt", "b2.6"] }
    ];

    /* Foerste saetning af en forklaring (som brikken i Kort og godt) */
    NK.foersteSaetning = function (s) {
        var m = /^(.+?[.!?])\s+(?=[A-ZÆØÅ"])/.exec(s);
        return m ? m[1] : s;
    };

    /* Figurerne lægger sig her: NK.FIGURER.ligevaegt = { ... } */
    NK.FIGURER = NK.FIGURER || {};
}());
