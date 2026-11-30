/* =====================================================================
   data_y.js - opgaverne paa fane 3, Y og K, og fane 4, Regn på Y

   D.REAK: reaktionerne. over og under: stofferne i broeken (s er noeglen,
   f formlen, n koefficienten), orden: raekkefoelgen af koncentrationerne
   paa arket. K, Ktekst og enhed ("" uden enhed).

   Fane 3 er uden beregning: Y staar paa en tallinje, og eleven ser, hvilken
   vej Y skal. Fane 4 regner Y ud: klik tallene ind, regn paa lommeregner,
   sammenlign med K. Trinene er forklaret i sim_brok.js.
   ===================================================================== */
(function () {
    "use strict";

    var D = window.NK.Data;
    var SE_BLAA = ["Den blå pil står midt på arket, under ⇌.",
        "Klik på den blå pil under ⇌.",
        "Klik på den blå pil, og vent, til Y står ved K på tallinjen."];

    D.REAK = {
        co: {
            skema: "CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g)",
            over: [{ s: "CO2", f: "CO₂", n: 1 }, { s: "H2", f: "H₂", n: 1 }],
            under: [{ s: "CO", f: "CO", n: 1 }, { s: "H2O", f: "H₂O", n: 1 }],
            orden: ["CO", "H2O", "CO2", "H2"],
            K: 4.0, Ktekst: "4,0", enhed: ""
        },
        no2: {
            skema: "N₂O₄(g) ⇌ 2 NO₂(g)",
            over: [{ s: "NO2", f: "NO₂", n: 2 }],
            under: [{ s: "N2O4", f: "N₂O₄", n: 1 }],
            orden: ["N2O4", "NO2"],
            K: 0.20, Ktekst: "0,20 M", enhed: "M"
        }
    };

    function sammenlign(ok, f) {
        return ["Y er mindre end K", "Y er lig med K", "Y er større end K"].map(function (t, j) {
            return j === ok ? { t: t, ok: true } : { t: t, f: f };
        });
    }
    function vej(ok, fV, fH, fI) {
        return [["← Mod venstre", fV], ["Mod højre →", fH], ["Ingen af vejene", fI]].map(function (p, j) {
            return j === ok ? { t: p[0], ok: true } : { t: p[0], f: p[1] };
        });
    }
    var MOD_HOEJRE = "Mod højre bliver der dannet produkter. Så bliver tallet over brøkstregen større, og Y bliver større.";
    var MOD_VENSTRE = "Mod venstre bliver der forbrugt produkter. Så bliver tallet over brøkstregen mindre, og Y bliver mindre.";
    var IKKE_LIGE = "Y er ikke lig med K, så reaktionen forløber i en af retningerne.";

    /* ===================================================================
       FANE 3: Y OG K
       =================================================================== */
    D.I_MAAL = [
        {
            id: "ymindre", navn: "Y og K", r: "co", Y0: 1.0,
            linjer: [
                { navn: "Sammenlign", kl: "yk", t: "Y er mindre end K." },
                { navn: "Ændring", kl: "yk", t: "Y skal blive større." },
                { navn: "Retning", kl: "mod", t: "Derfor forløber reaktionen mod højre." }
            ],
            vis0: ["y"],
            trin: [
                {
                    del: "spm", vis: ["linje1"], om: ["tallinje"],
                    intro: "Y er brøkens værdi lige nu. K er brøkens værdi ved ligevægt.",
                    tekst: "Er Y mindre end, lig med eller større end K?",
                    svar: sammenlign(0, "Find Y på tallinjen. Tallene bliver større mod højre."),
                    hint: ["Find Y og K på tallinjen nederst på arket.",
                        "Y står til venstre for K. Tallene til venstre er mindre.",
                        "Y = 1,0 er mindre end K = 4,0."],
                    godt: "Y = 1,0 er mindre end K = 4,0. Blandingen er ikke i ligevægt."
                },
                {
                    del: "spm", vis: ["linje2"], om: ["tallinje"],
                    intro: "Reaktionen forløber, til Y er lig med K.",
                    tekst: "Hvad skal der ske med Y, så Y bliver lig med K?",
                    svar: [
                        { t: "Y skal blive mindre", f: "Så kommer Y længere væk fra K. Se på tallinjen." },
                        { t: "Y skal blive større", ok: true },
                        { t: "Y skal ikke ændre sig", f: "Så bliver Y ved med at være 1,0, og K er 4,0." }
                    ],
                    hint: ["Y er 1,0, og K er 4,0.", "Y skal flytte sig mod højre på tallinjen.", "Y skal blive større."],
                    godt: "Y skal vokse fra 1,0 til 4,0."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    intro: "Produkterne CO₂ og H₂ står over brøkstregen.",
                    tekst: "Hvilken vej skal reaktionen forløbe, så Y bliver større?",
                    svar: vej(1, "Mod venstre bliver der forbrugt CO₂ og H₂. Så bliver tallet over brøkstregen mindre.", "", IKKE_LIGE),
                    hint: ["Y bliver større, når tallet over brøkstregen bliver større.",
                        "Over brøkstregen står CO₂ og H₂. De bliver dannet, når reaktionen forløber mod højre.",
                        "Reaktionen skal forløbe mod højre."],
                    godt: MOD_HOEJRE
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Når Y er mindre end K, forløber reaktionen mod højre, til Y er lig med K."
        },
        {
            id: "ystoerre", navn: "Et andet Y", r: "co", Y0: 9.0,
            linjer: [
                { navn: "Sammenlign", kl: "yk", t: "Y er større end K." },
                { navn: "Ændring", kl: "yk", t: "Y skal blive mindre." },
                { navn: "Retning", kl: "mod", t: "Derfor forløber reaktionen mod venstre." }
            ],
            vis0: ["y"],
            trin: [
                {
                    del: "spm", vis: ["linje1"], om: ["tallinje"],
                    intro: "Beholderen har fået en ny blanding.",
                    tekst: "Er Y mindre end, lig med eller større end K?",
                    svar: sammenlign(2, "Find Y på tallinjen. Tallene bliver større mod højre."),
                    hint: ["Find Y og K på tallinjen nederst på arket.",
                        "Y står til højre for K. Tallene til højre er større.",
                        "Y = 9,0 er større end K = 4,0."],
                    godt: "Y = 9,0 er større end K = 4,0. Blandingen er ikke i ligevægt."
                },
                {
                    del: "spm", vis: ["linje2"], om: ["tallinje"],
                    tekst: "Hvad skal der ske med Y, så Y bliver lig med K?",
                    svar: [
                        { t: "Y skal blive mindre", ok: true },
                        { t: "Y skal blive større", f: "Så kommer Y længere væk fra K. Se på tallinjen." },
                        { t: "Y skal ikke ændre sig", f: "Så bliver Y ved med at være 9,0, og K er 4,0." }
                    ],
                    hint: ["Y er 9,0, og K er 4,0.", "Y skal flytte sig mod venstre på tallinjen.", "Y skal blive mindre."],
                    godt: "Y skal falde fra 9,0 til 4,0."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    intro: "Produkterne CO₂ og H₂ står over brøkstregen.",
                    tekst: "Hvilken vej skal reaktionen forløbe, så Y bliver mindre?",
                    svar: vej(0, "", "Mod højre bliver der dannet CO₂ og H₂. Så bliver tallet over brøkstregen større.", IKKE_LIGE),
                    hint: ["Y bliver mindre, når tallet over brøkstregen bliver mindre.",
                        "Over brøkstregen står CO₂ og H₂. De bliver forbrugt, når reaktionen forløber mod venstre.",
                        "Reaktionen skal forløbe mod venstre."],
                    godt: MOD_VENSTRE
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Når Y er større end K, forløber reaktionen mod venstre, til Y er lig med K."
        },
        {
            id: "ytilCO", navn: "Tilsæt CO", r: "co", ind: { s: "CO", vej: 1, knap: "Tilsæt CO", Y: 2.0 },
            linjer: [
                { navn: "Indgreb", kl: "ind", t: "[CO] bliver større." },
                { navn: "Y og K", kl: "yk", t: "[CO] står under brøkstregen, så Y bliver mindre end K." },
                { navn: "Forskydning", kl: "mod", t: "Derfor forløber reaktionen mod højre." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Blandingen er i ligevægt. Derfor står Y lige ved K.",
                    tekst: "Klik på den orange pil for at tilsætte CO.",
                    set: "Indgrebet gjorde koncentrationen af CO større. Den skrives [CO] og står under brøkstregen.",
                    hint: ["Den orange pil står til venstre for brøken.",
                        "Klik på den orange pil med teksten Tilsæt CO.",
                        "Klik på Tilsæt CO, og se på [CO] i brøken."]
                },
                {
                    del: "spm", vis: ["linje2", "y"], om: ["brok"],
                    intro: "[CO] står under brøkstregen og er blevet større.",
                    tekst: "Hvad sker der med Y, når tallet under brøkstregen bliver større?",
                    svar: [
                        { t: "Y bliver større", f: "Prøv med tal. 8 divideret med 2 er 4, men 8 divideret med 4 er kun 2." },
                        { t: "Y ændrer sig ikke", f: "[CO] er med i brøken, så Y ændrer sig, når [CO] ændrer sig." },
                        { t: "Y bliver mindre", ok: true }
                    ],
                    hint: ["Prøv med nogle nemme tal, fx 8 divideret med 2 og 8 divideret med 4.",
                        "8 divideret med 2 er 4. 8 divideret med 4 er kun 2.",
                        "Y bliver mindre."],
                    godt: "Der bliver divideret med et større tal. Derfor bliver Y mindre end K. Følg Y på tallinjen."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej forløber reaktionen, når Y er mindre end K?",
                    svar: vej(1, "Mod venstre bliver Y endnu mindre. Y skal blive større.", "", IKKE_LIGE),
                    hint: ["Y skal blive større for at blive lig med K.",
                        "Y bliver større, når der bliver dannet CO₂ og H₂.",
                        "Reaktionen forløber mod højre."],
                    godt: MOD_HOEJRE
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    set: "Y er lig med K igen, så der er ligevægt. Ligevægten er blevet forskudt mod højre.",
                    hint: SE_BLAA
                },
                {
                    del: "spm", om: ["brok"],
                    intro: "Indgrebet gjorde [CO] større.",
                    tekst: "Hvad skete der med [CO], da reaktionen forløb mod højre?",
                    svar: [
                        { t: "[CO] blev større", f: "Mod højre bliver CO forbrugt. Se den blå pil ved [CO] i brøken." },
                        { t: "[CO] blev mindre", ok: true },
                        { t: "[CO] ændrede sig ikke", f: "Mod højre bliver CO forbrugt. Se den blå pil ved [CO] i brøken." }
                    ],
                    hint: ["Se på den blå pil ved [CO] i brøken.", "Når reaktionen forløber mod højre, bliver CO forbrugt.", "[CO] blev mindre."]
                }
            ],
            loest: "[CO] blev større ved indgrebet og mindre bagefter. Ligevægten modvirker altså indgrebet."
        },
        {
            id: "ytilH2", navn: "Tilsæt H₂", r: "co", ind: { s: "H2", vej: 1, knap: "Tilsæt H₂", Y: 8.0 },
            linjer: [
                { navn: "Indgreb", kl: "ind", t: "[H₂] bliver større." },
                { navn: "Y og K", kl: "yk", t: "[H₂] står over brøkstregen, så Y bliver større end K." },
                { navn: "Forskydning", kl: "mod", t: "Derfor forløber reaktionen mod venstre." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Blandingen er i ligevægt. Derfor står Y lige ved K.",
                    tekst: "Klik på den orange pil for at tilsætte H₂.",
                    set: "Indgrebet gjorde [H₂] større. [H₂] står over brøkstregen.",
                    hint: ["Den orange pil står til venstre for brøken.",
                        "Klik på den orange pil med teksten Tilsæt H₂.",
                        "Klik på Tilsæt H₂, og se på [H₂] i brøken."]
                },
                {
                    del: "spm", vis: ["linje2", "y"], om: ["brok"],
                    intro: "[H₂] står over brøkstregen og er blevet større.",
                    tekst: "Hvad sker der med Y, når tallet over brøkstregen bliver større?",
                    svar: [
                        { t: "Y bliver større", ok: true },
                        { t: "Y ændrer sig ikke", f: "[H₂] er med i brøken, så Y ændrer sig, når [H₂] ændrer sig." },
                        { t: "Y bliver mindre", f: "Prøv med tal. 8 divideret med 2 er 4, og 16 divideret med 2 er 8." }
                    ],
                    hint: ["Prøv med nogle nemme tal, fx 8 divideret med 2 og 16 divideret med 2.",
                        "8 divideret med 2 er 4. 16 divideret med 2 er 8.",
                        "Y bliver større."],
                    godt: "Tallet over brøkstregen er blevet større. Derfor bliver Y større end K. Følg Y på tallinjen."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej forløber reaktionen, når Y er større end K?",
                    svar: vej(0, "", "Mod højre bliver Y endnu større. Y skal blive mindre.", IKKE_LIGE),
                    hint: ["Y skal blive mindre for at blive lig med K.",
                        "Y bliver mindre, når der bliver forbrugt CO₂ og H₂.",
                        "Reaktionen forløber mod venstre."],
                    godt: MOD_VENSTRE
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Y er lig med K igen. Ligevægten blev forskudt mod venstre, og noget af det tilsatte H₂ blev forbrugt."
        },
        {
            id: "yfjernH2", navn: "Fjern H₂", r: "co", ind: { s: "H2", vej: -1, knap: "Fjern H₂", Y: 2.0 },
            linjer: [
                { navn: "Brøken", kl: "ind", t: "[H₂] over brøkstregen bliver mindre." },
                { navn: "Y og K", kl: "yk", t: "Derfor bliver Y mindre end K." },
                { navn: "Forskydning", kl: "mod", t: "Derfor forløber reaktionen mod højre." }
            ],
            valg: [
                { foer: "[H₂]", ord: ["over", "under"], efter: "brøkstregen bliver mindre.", ok: 0,
                  f: "Find [H₂] i brøken på arket. Står [H₂] over eller under stregen?" },
                { foer: "Derfor bliver Y", ord: ["større", "mindre"], efter: "end K.", ok: 1,
                  f: "Tallet over brøkstregen er blevet mindre. 8 divideret med 2 er 4, men 4 divideret med 2 er 2." },
                { foer: "Derfor forløber reaktionen mod", ord: ["venstre", "højre"], efter: ".", ok: 1,
                  f: "Y skal blive større igen. Det bliver Y, når der bliver dannet CO₂ og H₂." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind",
                    intro: "Blandingen er i ligevægt. Derfor står Y lige ved K.",
                    tekst: "Klik på den orange pil for at fjerne H₂.",
                    set: "Indgrebet gjorde [H₂] mindre. Nu skal du selv lave forklaringen.",
                    hint: ["Den orange pil står til venstre for brøken.",
                        "Klik på den orange pil med teksten Fjern H₂.",
                        "Klik på Fjern H₂, og se på [H₂] i brøken."]
                },
                {
                    del: "felter", slags: "linjer", vis: ["linje1", "linje2", "linje3", "y", "retning"],
                    intro: "Forklaringen står til højre for brøken.",
                    tekst: "Vælg det rigtige ord i hver af de tre linjer.",
                    hint: ["Find [H₂] i brøken. Står [H₂] over eller under brøkstregen?",
                        "Når tallet over brøkstregen bliver mindre, bliver Y mindre.",
                        "[H₂] står over brøkstregen, Y bliver mindre, og reaktionen forløber mod højre."],
                    godt: "Y er blevet mindre end K. Reaktionen forløber mod højre, så Y bliver større igen."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    set: "Ligevægten er blevet forskudt mod højre. Der blev dannet noget H₂ igen.",
                    hint: SE_BLAA
                },
                {
                    del: "spm", om: ["tallinje"],
                    tekst: "Hvornår stopper forskydningen?",
                    svar: [
                        { t: "Når Y er lig med K", ok: true },
                        { t: "Når Y er 0", f: "Se på tallinjen. Hvor står Y, når forskydningen er slut?" },
                        { t: "Når alt H₂ er forbrugt", f: "H₂ bliver dannet, når reaktionen forløber mod højre." }
                    ],
                    hint: ["Se på tallinjen. Hvor står Y nu?", "Y og K står samme sted.", "Forskydningen stopper, når Y er lig med K."]
                }
            ],
            loest: "Et indgreb flytter Y væk fra K. Ligevægten forskydes, til Y er lig med K igen."
        }
    ];
    D.FAERDIG.i = "Alle fem opgaver er løst.";
    D.I_FANE = { navn: "i", naesteFane: "fane-r", naesteNavn: "fane 4", maal: D.I_MAAL, regn: false };

    /* ===================================================================
       FANE 4: REGN PÅ Y
       =================================================================== */
    function saet(intro) {
        return {
            del: "felter", slags: "saet", vis: ["talbrok"], om: ["chips"],
            intro: intro,
            tekst: "Klik på det tal, der skal stå i det gule felt.",
            hint: ["Det gule felt står samme sted i brøken som en af koncentrationerne til venstre.",
                "Find koncentrationen i brøken til venstre, og klik på den med samme formel.",
                "Klik på koncentrationerne i samme rækkefølge, som de står i brøken."],
            godt: "Alle tal står rigtigt i brøken."
        };
    }

    D.R_MAAL = [
        {
            id: "regn1", navn: "Find Y", r: "co", c: { CO: 0.10, H2O: 0.20, CO2: 0.40, H2: 0.10 }, Y: 2.0,
            linjer: [
                { navn: "Reaktionsbrøken", kl: "yk", t: "Y = 2,0" },
                { navn: "Sammenlign", kl: "yk", t: "Y er mindre end K." },
                { navn: "Retning", kl: "mod", t: "Derfor forløber reaktionen mod højre." }
            ],
            trin: [
                saet("Koncentrationerne i brøken skal skrives som tal."),
                {
                    del: "spm", vis: ["linje1", "y", "res"], om: ["midtrad"],
                    intro: "Regn brøken ud på din lommeregner.",
                    tekst: "Hvad er Y?",
                    svar: [
                        { t: "Y = 0,50", f: "Brøken er vendt. Divider det øverste tal med det nederste." },
                        { t: "Y = 2,0", ok: true },
                        { t: "Y = 20", f: "Regn igen. 0,10 · 0,20 er 0,020 under brøkstregen." }
                    ],
                    hint: ["Regn først tallene over brøkstregen. 0,40 · 0,10 = 0,040.",
                        "Regn så tallene under brøkstregen. 0,10 · 0,20 = 0,020.",
                        "0,040 divideret med 0,020 er 2,0."],
                    godt: "0,040 divideret med 0,020 er 2,0. Enhederne går ud med hinanden."
                },
                {
                    del: "spm", vis: ["linje2"], om: ["tallinje"],
                    tekst: "Er Y mindre end, lig med eller større end K?",
                    svar: sammenlign(0, "Find Y og K på tallinjen. Tallene bliver større mod højre."),
                    hint: ["Y er 2,0, og K er 4,0.", "Y står til venstre for K på tallinjen.", "Y er mindre end K."],
                    godt: "2,0 er mindre end 4,0. Blandingen er ikke i ligevægt."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej forløber reaktionen, når Y er mindre end K?",
                    svar: vej(1, "Mod venstre bliver Y endnu mindre. Y skal blive større.", "", IKKE_LIGE),
                    hint: ["Y skal blive større for at blive lig med K.", "Y bliver større, når der bliver dannet produkter.", "Reaktionen forløber mod højre."],
                    godt: MOD_HOEJRE
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Du fandt Y, sammenlignede med K og fandt retningen. Reaktionen forløb mod højre, til Y var lig med K."
        },
        {
            id: "regn2", navn: "Nye tal", r: "co", c: { CO: 0.10, H2O: 0.10, CO2: 0.20, H2: 0.45 }, Y: 9.0,
            fTal: "Regn igen. Over brøkstregen er 0,20 · 0,45 = 0,090, og under er 0,10 · 0,10 = 0,010.",
            linjer: [
                { navn: "Reaktionsbrøken", kl: "yk", t: "Y = 9,0" },
                { navn: "Sammenlign", kl: "yk", t: "Y er større end K." },
                { navn: "Retning", kl: "mod", t: "Derfor forløber reaktionen mod venstre." }
            ],
            trin: [
                saet("Beholderen har fået en ny blanding."),
                {
                    del: "felter", slags: "tal", vis: ["linje1", "y", "res"], om: ["midtrad"],
                    intro: "Regn brøken ud på din lommeregner.",
                    tekst: "Hvad er Y?",
                    hint: ["Regn først tallene over brøkstregen. 0,20 · 0,45 = 0,090.",
                        "Regn så tallene under brøkstregen. 0,10 · 0,10 = 0,010.",
                        "0,090 divideret med 0,010 er 9,0."],
                    godt: "0,090 divideret med 0,010 er 9,0."
                },
                {
                    del: "spm", vis: ["linje2"], om: ["tallinje"],
                    tekst: "Er Y mindre end, lig med eller større end K?",
                    svar: sammenlign(2, "Find Y og K på tallinjen. Tallene bliver større mod højre."),
                    hint: ["Y er 9,0, og K er 4,0.", "Y står til højre for K på tallinjen.", "Y er større end K."],
                    godt: "9,0 er større end 4,0. Blandingen er ikke i ligevægt."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej forløber reaktionen, når Y er større end K?",
                    svar: vej(0, "", "Mod højre bliver Y endnu større. Y skal blive mindre.", IKKE_LIGE),
                    hint: ["Y skal blive mindre for at blive lig med K.", "Y bliver mindre, når der bliver forbrugt produkter.", "Reaktionen forløber mod venstre."],
                    godt: MOD_VENSTRE
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Y var større end K. Reaktionen forløb mod venstre, til Y var lig med K."
        },
        {
            id: "regn3", navn: "Et indgreb", r: "co", c: { CO: 0.10, H2O: 0.10, CO2: 0.20, H2: 0.20 },
            efter: { CO: 0.20, H2O: 0.10, CO2: 0.20, H2: 0.20 }, ind: { s: "CO", vej: 1, knap: "Tilsæt CO", Y: 2.0 }, Y: 2.0,
            fTal: "Regn igen. Over brøkstregen er 0,20 · 0,20 = 0,040, og under er 0,20 · 0,10 = 0,020.",
            linjer: [
                { navn: "Indgreb", kl: "ind", t: "[CO] bliver større." },
                { navn: "Y og K", kl: "yk", t: "Y = 2,0, som er mindre end K." },
                { navn: "Forskydning", kl: "mod", t: "Derfor forløber reaktionen mod højre." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Blandingen er i ligevægt, så Y er lig med K.",
                    tekst: "Klik på den orange pil for at tilsætte CO.",
                    set: "Indgrebet gjorde [CO] større. Den steg fra 0,10 M til 0,20 M.",
                    hint: ["Den orange pil står efter koncentrationerne.",
                        "Klik på den orange pil med teksten Tilsæt CO.",
                        "Klik på Tilsæt CO, og se på [CO]."]
                },
                saet("Nu skal Y regnes ud lige efter indgrebet."),
                {
                    del: "felter", slags: "tal", vis: ["linje2", "y", "res"], om: ["midtrad"],
                    intro: "Regn brøken ud på din lommeregner.",
                    tekst: "Hvad er Y lige efter indgrebet?",
                    hint: ["Regn først tallene over brøkstregen. 0,20 · 0,20 = 0,040.",
                        "Regn så tallene under brøkstregen. 0,20 · 0,10 = 0,020.",
                        "0,040 divideret med 0,020 er 2,0."],
                    godt: "Y faldt fra 4,0 til 2,0, fordi [CO] under brøkstregen blev større."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    intro: "Y er 2,0, og K er 4,0.",
                    tekst: "Hvilken vej forskydes ligevægten?",
                    svar: vej(1, "Mod venstre bliver Y endnu mindre. Y skal blive større.", "", IKKE_LIGE),
                    hint: ["Er Y mindre eller større end K?", "Y skal blive større for at blive lig med K.", "Ligevægten forskydes mod højre."],
                    godt: "Y er mindre end K. Derfor forskydes ligevægten mod højre, og Y bliver større igen."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Ligevægten blev forskudt mod højre. Der blev forbrugt noget af det tilsatte CO, så indgrebet blev modvirket."
        },
        {
            id: "regn4", navn: "NO₂ i anden", r: "no2", c: { N2O4: 0.050, NO2: 0.20 }, Y: 0.80,
            fTal: "Regn igen. 0,20 · 0,20 = 0,040 står over brøkstregen, og 0,050 står under.",
            linjer: [
                { navn: "Reaktionsbrøken", kl: "yk", t: "Y = 0,80 M" },
                { navn: "Sammenlign", kl: "yk", t: "Y er større end K." },
                { navn: "Retning", kl: "mod", t: "Derfor forløber reaktionen mod venstre." }
            ],
            trin: [
                {
                    del: "spm", om: ["midtrad"],
                    intro: "Arket viser en ny reaktion.",
                    tekst: "Hvorfor står [NO₂] i anden i brøken?",
                    svar: [
                        { t: "Der står 2 i N₂O₄", f: "Det lille 2-tal i N₂O₄ hører til formlen. Se på tallet foran NO₂ i skemaet." },
                        { t: "Der står 2 foran NO₂", ok: true },
                        { t: "NO₂ er en gas", f: "N₂O₄ er også en gas, men [N₂O₄] står ikke i anden." }
                    ],
                    hint: ["Se på reaktionsskemaet øverst på arket.", "Tallet foran et stof i skemaet bliver til en eksponent i brøken.", "Der står 2 foran NO₂ i skemaet."],
                    godt: "Tallet 2 foran NO₂ i skemaet bliver til eksponenten 2 i brøken."
                },
                saet("Koncentrationerne i brøken skal skrives som tal."),
                {
                    del: "felter", slags: "tal", vis: ["linje1", "y", "res"], om: ["midtrad"],
                    intro: "Regn brøken ud på din lommeregner. I anden betyder 0,20 · 0,20.",
                    tekst: "Hvad er Y?",
                    hint: ["Regn først tallet over brøkstregen. 0,20 · 0,20 = 0,040.",
                        "Under brøkstregen står 0,050.",
                        "0,040 divideret med 0,050 er 0,80."],
                    godt: "0,040 divideret med 0,050 er 0,80. Enheden er M² divideret med M, altså M."
                },
                {
                    del: "spm", vis: ["linje2"], om: ["tallinje"],
                    tekst: "Er Y mindre end, lig med eller større end K?",
                    svar: sammenlign(2, "Find Y og K på tallinjen. Tallene bliver større mod højre."),
                    hint: ["Y er 0,80 M, og K er 0,20 M.", "Y står til højre for K på tallinjen.", "Y er større end K."],
                    godt: "0,80 M er større end 0,20 M. Blandingen er ikke i ligevægt."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej forløber reaktionen, når Y er større end K?",
                    svar: vej(0, "", "Mod højre bliver Y endnu større. Y skal blive mindre.", IKKE_LIGE),
                    hint: ["Y skal blive mindre for at blive lig med K.", "Y bliver mindre, når der bliver forbrugt NO₂.", "Reaktionen forløber mod venstre."],
                    godt: "Mod venstre bliver der forbrugt NO₂. Så bliver tallet over brøkstregen mindre, og Y bliver mindre."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og følg Y på tallinjen.",
                    hint: SE_BLAA
                }
            ],
            loest: "Y var større end K. Reaktionen forløb mod venstre, og der blev dannet N₂O₄, til Y var lig med K."
        }
    ];
    D.FAERDIG.r = "Alle fire opgaver er løst.";
    D.R_FANE = { navn: "r", naesteFane: "fane-p", naesteTekst: "Tilbage til fane 1 →", maal: D.R_MAAL, regn: true };
}());
