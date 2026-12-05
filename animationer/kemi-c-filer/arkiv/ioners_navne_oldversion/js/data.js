/* =====================================================================
   data.js - opgaverne paa de fire faner i Ionernes navne

   Ny 5. dec. 2026 efter Generation 3-opskriften (REGELSAET R1-R29) paa
   ../faelles/opgavemotor.js. Ordene og reglerne er Kemibogens (C 2.2):
   navn og ion, romertal, -id, hovedgruppe 1, 2 eller 3, undergruppe,
   de seks sammensatte ioner, ladningen gaelder hele ionen.

   Begge veje: fane 1 gaar fra formel til navn (bogens rutediagram),
   fane 3 fra navn til formel (mineralvandets etiket), fane 2 og spillet
   paa fane 4 begge veje. De forkerte svar er typiske elevfejl: romertal
   paa en ion fra hovedgruppe 1, 2 eller 3, intet romertal paa jern og
   kobber, grundstoffets navn i stedet for ionens, -id paa en positiv
   ion, et molekyle i stedet for den sammensatte ion.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    function tre(svar) { return [{ t: svar[0], ok: true }, svar[1], svar[2]]; }

    /* =====================================================================
       FANE 1: RUTEDIAGRAMMET (fra formel til navn, fuldt stilladseret)
       ===================================================================== */
    var POS = "Ladningen er den hævede plus eller minus efter symbolet.";
    function ladning(f, pos, slut) {
        var navn = pos ? "positiv" : "negativ", modsat = pos ? "negativ" : "positiv";
        return { type: "valg", spm: "Hvilken ladning har ionen " + f + "?", til: "boks-A",
            svar: tre([navn,
                { t: modsat, forkl: "Se på tegnet efter symbolet. " + (pos ? "Et plus betyder positiv ladning." : "Et minus betyder negativ ladning.") },
                { t: "ingen ladning", forkl: "En ion har altid en ladning. Det hævede tegn efter symbolet viser den." }]),
            start: function (s) { s.spm = "A"; },
            efter: function (s) { s.spm = null; s.gaa(pos ? "pos" : "neg"); },
            hint: [POS, "Se på ionen til venstre.", "Ionen " + f + " er " + navn + "."],
            slut: slut };
    }
    function gruppe(navn, ja, svar, hint, slut) {
        return { type: "valg", spm: "Står " + navn + " i hovedgruppe 1, 2 eller 3?", til: "boks-B",
            svar: tre(svar),
            start: function (s) { s.spm = "B"; },
            efter: function (s) { s.spm = null; s.gaa(ja ? "ja" : "nej"); },
            hint: hint, slut: slut };
    }
    function navnet(f, kasse, svar, hint, slut) {
        return { type: "valg", spm: "Hvad hedder ionen " + f + "?", til: "eks-" + kasse,
            svar: tre(svar),
            start: function (s) { s.navnSpm = true; },
            efter: function (s) { s.navnSpm = false; s.navnVist = true; },
            hint: hint, slut: slut };
    }
    var EKS = [["J", "Na⁺", "natriumion"], ["N", "Cl⁻", "chlorid"], ["U", "Fe³⁺", "jern(III)ion"], ["N", "S²⁻", "sulfid"]];

    D.RUTE_OPG = [
        { id: "na", navn: "Natriumionen", ion: { f: "Na⁺", q: 1, navn: "natriumion" }, info: "natrium", foer: [],
          trin: [ladning("Na⁺", true, "Na⁺ er en positiv ion. Diagrammet spørger nu om hovedgruppen."),
                 gruppe("natrium", true,
                     ["ja, i hovedgruppe 1", { t: "nej, i en undergruppe", forkl: "Natrium står i hovedgruppe 1 helt til venstre i det periodiske system." },
                                             { t: "nej, i hovedgruppe 7", forkl: "Hovedgruppe 7 er halogenerne, fx chlor. Natrium er et metal i hovedgruppe 1." }],
                     ["Åbn det periodiske system, der hænger under ionen.", "Hovedgruppernes numre står over søjlerne.", "Natrium står i hovedgruppe 1."],
                     "Natrium står i hovedgruppe 1 og danner kun én slags ion."),
                 navnet("Na⁺", "J",
                     ["natriumion", { t: "natrium", forkl: "Natrium er grundstoffet, et blødt metal. Ionen hedder metallets navn efterfulgt af ordet ion." },
                                    { t: "natrid", forkl: "Endelsen -id er til negative ioner. Na⁺ er positiv." }],
                     ["Se, hvad der står i kassen, du er nået til.", "Kassen siger navn og ion.", "Metallets navn efterfulgt af ion."],
                     "Na⁺ hedder natriumion. Metallerne i hovedgruppe 1, 2 og 3 danner kun én slags ion, så ladningen står ikke i navnet.")],
          faerdig: function (s) { s.alt(["pos", "ja"]); } },

        { id: "cl", navn: "Chloridionen", ion: { f: "Cl⁻", q: -1, navn: "chlorid" }, info: "chlor", foer: EKS.slice(0, 1),
          trin: [ladning("Cl⁻", false, "Cl⁻ er en negativ ion. Vejen går direkte til kassen med -id."),
                 navnet("Cl⁻", "N",
                     ["chlorid", { t: "chlor", forkl: "Chlor er grundstoffet, en giftig gas. Navnet på en negativ ion ender på -id." },
                                 { t: "chlor(I)id", forkl: "Ikke-metallerne danner kun én slags ion, så ladningen står ikke i navnet." }],
                     ["Se, hvad der står i kassen, du er nået til.", "Navnet ender på -id.", "Chlor + id."],
                     "Cl⁻ hedder chlorid. Ordet ion behøver ikke at komme med.")],
          faerdig: function (s) { s.alt(["neg"]); } },

        { id: "fe", navn: "Jern(III)ionen", ion: { f: "Fe³⁺", q: 3, navn: "jern(III)ion" }, info: "jern", foer: EKS.slice(0, 2),
          trin: [ladning("Fe³⁺", true, "Fe³⁺ er en positiv ion. Diagrammet spørger nu om hovedgruppen."),
                 gruppe("jern", false,
                     ["nej, i en undergruppe", { t: "ja, i hovedgruppe 3", forkl: "Tallet 3 i Fe³⁺ er ladningen, ikke hovedgruppen. Jern står i en undergruppe." },
                                               { t: "ja, i hovedgruppe 2", forkl: "Jern står i en undergruppe i midten af det periodiske system." }],
                     ["Åbn det periodiske system, der hænger under ionen.", "Undergrupperne er de grå felter i midten.", "Jern står i en undergruppe."],
                     "Jern står i en undergruppe. Jern danner både Fe²⁺ og Fe³⁺."),
                 navnet("Fe³⁺", "U",
                     ["jern(III)ion", { t: "jernion", forkl: "Jern danner både Fe²⁺ og Fe³⁺. Uden romertal ved man ikke, hvilken af dem det er." },
                                      { t: "jern(II)ion", forkl: "Romertallet er ladningen. Fe³⁺ har ladningen +3, som skrives III." }],
                     ["Kassen siger navn, romertal og ion.", "Romertallet er ladningen.", "Ladningen +3 skrives III."],
                     "Fe³⁺ hedder jern(III)ion og udtales jern-tre-ion. Romertallet i parentesen er ladningen.")],
          faerdig: function (s) { s.alt(["pos", "nej"]); } },

        { id: "s", navn: "Sulfidionen", ion: { f: "S²⁻", q: -2, navn: "sulfid" }, info: "svovl|på latin sulfur", foer: EKS.slice(0, 3),
          trin: [ladning("S²⁻", false, "S²⁻ er en negativ ion. Vejen går direkte til kassen med -id."),
                 navnet("S²⁻", "N",
                     ["sulfid", { t: "svovlid", forkl: "Navnet bygger på det latinske navn. Svovl hedder sulfur på latin." },
                                { t: "sulfat", forkl: "Sulfat er den sammensatte ion SO₄²⁻. Navnet på en negativ ion af ét atom ender på -id." }],
                     ["Navnet ender på -id.", "Navnet bygger på det latinske navn, som står under ionen.", "Sulfur bliver til sulf + id."],
                     "S²⁻ hedder sulfid. Navnet bygger på det latinske sulfur.")],
          faerdig: function (s) { s.alt(["neg"]); } },

        { id: "cu", navn: "Kobber(I)ionen", ion: { f: "Cu⁺", q: 1, navn: "kobber(I)ion" }, info: "kobber", foer: EKS,
          trin: [ladning("Cu⁺", true, "Cu⁺ er en positiv ion. Diagrammet spørger nu om hovedgruppen."),
                 gruppe("kobber", false,
                     ["nej, i en undergruppe", { t: "ja, i hovedgruppe 1", forkl: "Ladningen +1 er ikke hovedgruppen. Kobber står i en undergruppe." },
                                               { t: "ja, i hovedgruppe 2", forkl: "Kobber står i en undergruppe i midten af det periodiske system." }],
                     ["Åbn det periodiske system, der hænger under ionen.", "Undergrupperne er de grå felter i midten.", "Kobber står i en undergruppe."],
                     "Kobber står i en undergruppe og danner både Cu⁺ og Cu²⁺."),
                 navnet("Cu⁺", "U",
                     ["kobber(I)ion", { t: "kobberion", forkl: "Kobber danner både Cu⁺ og Cu²⁺. Uden romertal ved man ikke, hvilken af dem det er." },
                                      { t: "kobber(II)ion", forkl: "Romertallet er ladningen. Cu⁺ har ladningen +1, som skrives I." }],
                     ["Kassen siger navn, romertal og ion.", "Romertallet er ladningen.", "Cu⁺ har ladningen +1, som skrives I."],
                     "Cu⁺ hedder kobber(I)ion. Også ladningen +1 skrives som romertal, når metallet står i en undergruppe.")],
          faerdig: function (s) { s.alt(["pos", "nej"]); } }
    ];

    /* =====================================================================
       FANE 2: SAMMENSATTE IONER (begge veje, bogens sammensatte-ioner.svg)
       Tingene kommer frem én ad gangen (R13) i et gitter paa kortet.
       ===================================================================== */
    var CX = [87, 214, 341], BUND = [150, 330];
    function ting(i, navn, titel, lille, salt, model, ionNavn, f) {
        return { navn: navn, cx: CX[i % 3], bund: BUND[Math.floor(i / 3)], h: 112, maxB: 108, titel: titel, lille: lille, salt: salt,
                 model: model, ionNavn: ionNavn, f: f };
    }
    var TING = [
        ting(0, "gips", "Gips", "gips", "calciumsulfat", { midt: "S", rundt: ["O", "O", "O", "O"], q: -2 }, "sulfat", "SO₄²⁻"),
        ting(1, "kridt", "Kridt", "kridt", "calciumcarbonat", { midt: "C", rundt: ["O", "O", "O"], q: -2 }, "carbonat", "CO₃²⁻"),
        ting(2, "afloebsrens", "Afløbsrens", "afløbsrens", "natriumhydroxid", { midt: "O", rundt: ["H"], q: -1 }, "hydroxid", "OH⁻"),
        ting(3, "salmiak", "Salmiak", "salmiak", "ammoniumchlorid", { midt: "N", rundt: ["H", "H", "H", "H"], q: 1 }, "ammonium", "NH₄⁺"),
        ting(4, "goedning", "Gødning", "gødning", "kaliumnitrat", { midt: "N", rundt: ["O", "O", "O"], q: -1 }, "nitrat", "NO₃⁻"),
        ting(5, "tand", "Tænder", "tænder", "calciumphosphat", { midt: "P", rundt: ["O", "O", "O", "O"], q: -3 }, "phosphat", "PO₄³⁻")
    ];
    function klikTing(t, hint) {
        return { type: "handling", spm: "Klik på " + t.lille + " for at se ionen i " + t.salt + ".", el: "ting-" + t.navn, boble: "Klik",
            maal: function (s) { return s.valgt === t.navn; },
            goer: function (s) { s.klik("ting-" + t.navn); },
            hint: hint };
    }
    function hvilken(t, svar, hint, slut) {
        return { type: "valg", spm: "Hvilken sammensat ion er der i " + t.salt + "?", til: "ion",
            svar: tre(svar),
            start: function (s) { s.valgt = t.navn; s.spm = "ion"; },
            efter: function (s) { s.spm = null; s.vist[t.navn] = true; },
            hint: hint, slut: slut };
    }
    function H(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function loest(n) { return function (s) { TING.slice(0, n).forEach(function (t) { s.vist[t.navn] = true; }); s.valgt = TING[n - 1].navn; }; }

    D.SAMMENSAT_OPG = [
        { id: "gips", navn: "Sulfat i gips", ting: TING.slice(0, 1), gaelder: true,
          trin: [klikTing(TING[0], ["Gipsen står på kortet til venstre.", "Klik på billedet af gips.", "Klik inden for den gule ramme."]),
                 hvilken(TING[0],
                     ["sulfat, SO₄²⁻", { t: "sulfid, S²⁻", forkl: "Sulfid er en ion af ét svovlatom. Modellen viser et svovlatom med fire oxygenatomer." },
                                      { t: "sulfit, SO₃²⁻", forkl: "Sulfit har tre oxygenatomer. Tæl oxygenatomerne i modellen." }],
                     ["Navnet calciumsulfat ender på ionens navn.", "Calcium er den positive ion. Den sammensatte ion er resten af navnet.", "Modellen viser ét S og fire O."],
                     "Gips indeholder sulfat, SO₄²⁻: et svovlatom og fire oxygenatomer med en fælles ladning."),
                 { type: "valg", spm: "Hvad gælder ladningen 2− i sulfat, SO₄²⁻, for?", til: "gaelder",
                   svar: tre(["hele ionen", { t: "hvert oxygenatom", forkl: "Klammen om modellen viser, at ladningen gælder for hele gruppen af atomer." },
                                            { t: "svovlatomet", forkl: "Svovlatomet har ikke ladningen alene. Klammen om modellen viser, hvad ladningen gælder for." }]),
                   start: function (s) { s.valgt = "gips"; s.vist.gips = true; s.spm = "gaelder"; },
                   efter: function (s) { s.spm = null; s.gaelder = "hele ionen"; },
                   hint: ["Se på klammen om modellen.", "Ladningen står uden for klammen.", "Klammen omslutter alle fem atomer."],
                   slut: "Ladningen 2− gælder for hele ionen. En sammensat ion opfører sig som én samlet partikel." }],
          faerdig: function (s) { loest(1)(s); s.gaelder = "hele ionen"; } },

        { id: "kridt", navn: "Carbonat i kridt", ting: TING.slice(0, 2),
          trin: [klikTing(TING[1], ["Kridtet er kommet frem på kortet.", "Klik på billedet af kridt.", "Klik inden for den gule ramme."]),
                 hvilken(TING[1],
                     ["carbonat, CO₃²⁻", { t: "carbondioxid, CO₂", forkl: "CO₂ er et molekyle uden ladning. Modellen har tre oxygenatomer og en ladning." },
                                        { t: "carbid, C⁴⁻", forkl: "Et navn på -id er en ion af ét atom. Modellen viser et carbonatom med tre oxygenatomer." }],
                     ["Navnet calciumcarbonat ender på ionens navn.", "Calcium er den positive ion.", "Modellen viser ét C og tre O."],
                     "Kridt indeholder carbonat, CO₃²⁻.")],
          faerdig: loest(2) },

        { id: "afloeb", navn: "Hydroxid i afløbsrens", ting: TING.slice(0, 3),
          trin: [klikTing(TING[2], ["Afløbsrensen er kommet frem på kortet.", "Klik på flasken med afløbsrens.", "Klik inden for den gule ramme."]),
                 hvilken(TING[2],
                     ["hydroxid, OH⁻", { t: "oxid, O²⁻", forkl: "Oxid er en ion af ét oxygenatom. Modellen viser et oxygenatom og et hydrogenatom." },
                                      { t: "vand, H₂O", forkl: "Vand er et molekyle uden ladning. Modellen har ét hydrogenatom og en ladning." }],
                     ["Navnet natriumhydroxid ender på ionens navn.", "Natrium er den positive ion.", "Modellen viser ét O og ét H."],
                     "Afløbsrens indeholder hydroxid, OH⁻.")],
          faerdig: loest(3) },

        { id: "salmiak", navn: "Ammonium i salmiak", ting: TING.slice(0, 4),
          trin: [klikTing(TING[3], ["Salmiakken er kommet frem på kortet.", "Klik på salmiakpastillerne.", "Klik inden for den gule ramme."]),
                 hvilken(TING[3],
                     ["ammonium, NH₄⁺", { t: "ammoniak, NH₃", forkl: "Ammoniak er et molekyle uden ladning. Modellen har fire hydrogenatomer og en ladning." },
                                       { t: "chlorid, Cl⁻", forkl: "Chlorid er også i salmiak, men den består af ét atom. Den sammensatte ion er den positive." }],
                     ["I ammoniumchlorid er chlorid den negative ion.", "Den sammensatte ion er den positive.", "Modellen viser ét N og fire H."],
                     "Salmiak indeholder ammonium, NH₄⁺. Ammonium er den eneste positive ion blandt de seks.")],
          faerdig: loest(4) },

        { id: "gtand", navn: "Nitrat og phosphat", ting: TING,
          trin: [klikTing(TING[4], ["Gødningen er kommet frem på kortet.", "Klik på sækken med gødning.", "Klik inden for den gule ramme."]),
                 hvilken(TING[4],
                     ["nitrat, NO₃⁻", { t: "nitrid, N³⁻", forkl: "Nitrid er en ion af ét atom. Tæl atomerne i modellen." },
                                     { t: "nitrat, NO₃²⁻", forkl: "Nitrat har ladningen −1. Se ladningen ved klammen." }],
                     ["Navnet kaliumnitrat ender på ionens navn.", "Kalium er den positive ion.", "Modellen viser ét N og tre O og ladningen −1."],
                     "Gødning indeholder nitrat, NO₃⁻."),
                 klikTing(TING[5], ["Tænderne er kommet frem på kortet.", "Klik på billedet af tænderne.", "Klik inden for den gule ramme."]),
                 hvilken(TING[5],
                     ["phosphat, PO₄³⁻", { t: "phosphid, P³⁻", forkl: "Phosphid er en ion af ét atom. Tæl atomerne i modellen." },
                                        { t: "phosphat, PO₄²⁻", forkl: "Phosphat har ladningen −3. Se ladningen ved klammen." }],
                     ["Navnet calciumphosphat ender på ionens navn.", "Calcium er den positive ion.", "Modellen viser ét P og fire O og ladningen 3−."],
                     "Tænderne indeholder phosphat, PO₄³⁻. Det var de seks sammensatte ioner.")],
          faerdig: loest(6) }
    ];

    /* =====================================================================
       FANE 3: MINERALVANDET (fra navn til formel, bogens indledning til 2.2)
       ===================================================================== */
    function formel(rad, navn, svar, hint, slut) {
        return { type: "valg", spm: navn, til: "f",
            svar: tre(svar),
            start: function (s) { s.valgt = true; s.spm = "f"; },
            efter: function (s) { s.find(); },
            hint: hint, slut: slut };
    }
    function fundet(s) { if (s.fundet.indexOf(s.rad) < 0) s.find(); s.film = 0; }

    D.ETIKET_OPG = [
        { id: "na", navn: "Natrium", rad: 0,
          trin: [{ type: "valg", spm: "Mineralvandet indeholder natriumioner. Hvad er symbolet for natrium?", til: "f",
                   svar: tre(["Na", { t: "N", forkl: "N er nitrogen. Symbolet for natrium kommer af det latinske natrium." },
                                    { t: "Ne", forkl: "Ne er neon. Natrium har symbolet Na." }]),
                   start: function (s) { s.valgt = true; s.spm = "sym"; },
                   efter: function (s) { s.symbol = "Na"; s.spm = "f"; },
                   hint: ["Natrium står i hovedgruppe 1.", "Symbolet har to bogstaver.", "Na."],
                   slut: "Symbolet for natrium er Na. Nu mangler ladningen." },
                 formel(0, "Natrium står i hovedgruppe 1. Hvordan skrives natriumionen?",
                     ["Na⁺", { t: "Na⁻", forkl: "Natrium er et metal og afgiver en elektron. Ionen er positiv." },
                             { t: "Na²⁺", forkl: "I hovedgruppe 1 afgiver atomet 1 elektron. Ladningen er +1." }],
                     ["Metaller danner positive ioner.", "I hovedgruppe 1 er ladningen +1.", "Er ladningen 1, skrives kun fortegnet."],
                     "Natriumionen skrives Na⁺. Formlen er kommet på etiketten, og ionerne er kommet frem i luppen.")],
          faerdig: fundet },

        { id: "mg", navn: "Magnesium", rad: 1,
          trin: [formel(1, "Magnesium står i hovedgruppe 2. Hvordan skrives magnesiumionen?",
                     ["Mg²⁺", { t: "Mg⁺", forkl: "I hovedgruppe 2 afgiver atomet 2 elektroner. Ladningen er +2." },
                              { t: "Mg²⁻", forkl: "Magnesium er et metal og afgiver elektroner. Ionen er positiv." }],
                     ["Metaller danner positive ioner.", "I hovedgruppe 2 er ladningen +2.", "Tallet står før fortegnet."],
                     "Magnesiumionen skrives Mg²⁺.")],
          faerdig: fundet },

        { id: "cl", navn: "Chlorid", rad: 2,
          trin: [formel(2, "Chlorid er navnet på en ion. Hvordan skrives chlorid?",
                     ["Cl⁻", { t: "Cl₂", forkl: "Cl₂ er dichlor, et molekyle af to chloratomer. Endelsen -id betyder en negativ ion." },
                             { t: "Cl⁺", forkl: "Endelsen -id betyder en negativ ion." }],
                     ["Endelsen -id betyder en negativ ion af ikke-metallet.", "Chlor står i hovedgruppe 7 og optager 1 elektron.", "Er ladningen 1, skrives kun fortegnet."],
                     "Chlorid skrives Cl⁻.")],
          faerdig: fundet },

        { id: "f", navn: "Fluorid", rad: 3,
          trin: [formel(3, "Fluorid er navnet på en ion. Hvordan skrives fluorid?",
                     ["F⁻", { t: "F₂", forkl: "F₂ er difluor, et molekyle af to fluoratomer. Endelsen -id betyder en negativ ion." },
                            { t: "F²⁻", forkl: "Fluor står i hovedgruppe 7 og optager 1 elektron. Ladningen er −1." }],
                     ["Endelsen -id betyder en negativ ion af ikke-metallet.", "Fluor står i hovedgruppe 7.", "Er ladningen 1, skrives kun fortegnet."],
                     "Fluorid skrives F⁻. Det er den ion, der kaldes fluor i tandpasta.")],
          faerdig: fundet },

        { id: "so4", navn: "Sulfat", rad: 4,
          trin: [formel(4, "Sulfat er en sammensat ion. Hvordan skrives sulfat?",
                     ["SO₄²⁻", { t: "S²⁻", forkl: "S²⁻ hedder sulfid. Sulfat er den sammensatte ion med fire oxygenatomer." },
                               { t: "SO₄⁻", forkl: "Sulfat har ladningen 2−." }],
                     ["Sulfat er en af de seks sammensatte ioner.", "Den har et svovlatom og fire oxygenatomer.", "Ladningen er 2−."],
                     "Sulfat skrives SO₄²⁻. I luppen står en sammensat ion som én kugle med formlen på.")],
          faerdig: fundet }
    ];

    /* =====================================================================
       FANE 4: NAVNESPILLET (udfordringer og highscore, R26 og R29)
       ===================================================================== */
    D.SPIL_OPG = [
        { id: "fejl", navn: "Find fejlen", slags: "fejl",
          trin: [{ type: "handling", erSvar: true, spm: "Klik på linjen med det forkerte navn.",
                   el: null, tillad: ["linje-0", "linje-1", "linje-2", "linje-3"],
                   klik: function (s, id) {
                       var i = +id.slice(6), l = NK.SimSpil.LISTE[i];
                       if (!l) return;
                       if (!l.ok) { s.fundet = true; return; }
                       if (s.motor) s.motor.sceneFejl(l.f + " hedder " + l.navn + ". " + l.hvorfor + " Find fejlen.");
                   },
                   maal: function (s) { return s.fundet; },
                   goer: function (s) { s.fundet = true; },
                   svarTekst: "Fejlen er calcium(II)ion.",
                   hint: ["Gå navnene igennem med rutediagrammet.", "Se efter et romertal, der ikke skal være der.", "Calcium står i hovedgruppe 2."],
                   slut: "Calcium står i hovedgruppe 2 og danner kun én slags ion. Derfor skal der ikke romertal i navnet." },
                 { type: "valg", spm: "Hvad hedder Ca²⁺?", til: "ret",
                   svar: tre(["calciumion", { t: "calcium", forkl: "Calcium er grundstoffet, et metal. Ionen hedder metallets navn efterfulgt af ion." },
                                            { t: "calcid", forkl: "Endelsen -id er til negative ioner. Ca²⁺ er positiv." }]),
                   start: function (s) { s.fundet = true; },
                   efter: function (s) { s.rettet = true; },
                   hint: ["Calcium står i hovedgruppe 2.", "Rutediagrammet giver navn og ion.", "Calcium + ion."],
                   slut: "Ca²⁺ hedder calciumion." }],
          faerdig: function (s) { s.fundet = true; s.rettet = true; } },

        { id: "bly", navn: "Bly", slags: "bly",
          trin: [{ type: "valg", spm: "Bly danner både Pb²⁺ og Pb⁴⁺. Hvad hedder Pb²⁺?", til: "bly",
                   svar: tre(["bly(II)ion", { t: "blyion", forkl: "Bly danner to slags ioner. Uden romertal ved man ikke, hvilken af dem det er." },
                                            { t: "bly(IV)ion", forkl: "Romertallet er ladningen. IV betyder +4, og Pb²⁺ har ladningen +2." }]),
                   efter: function (s) { s.blyVist = true; },
                   hint: ["Bly danner to slags ioner, ligesom jern.", "Romertallet er ladningen.", "Ladningen +2 skrives II."],
                   slut: "Pb²⁺ hedder bly(II)ion. Bly får romertal, fordi det danner flere slags ioner." },
                 { type: "valg", spm: "Hvordan skrives ionen bly(IV)ion?", til: "blyIV",
                   svar: tre(["Pb⁴⁺", { t: "Pb⁴⁻", forkl: "Bly er et metal og danner positive ioner." },
                                      { t: "Pb²⁺", forkl: "Pb²⁺ er bly(II)ion. IV betyder ladningen +4." }]),
                   start: function (s) { s.blyVist = true; s.blyTo = true; },
                   efter: function (s) { s.blyIV = true; },
                   hint: ["Romertallet er ladningen.", "IV er 4.", "Metaller danner positive ioner."],
                   slut: "Bly(IV)ion skrives Pb⁴⁺." }],
          faerdig: function (s) { s.blyVist = true; s.blyTo = true; s.blyIV = true; } },

        { id: "spil", navn: "Navne på tid", slags: "spil",
          trin: [{ type: "spil", start: function (s) { s.spilKlar(); },
                   spil: { liste: "ioners_navne", titel: "Ionernes navne på tid", runder: 10, bonusTid: 10,
                           regel: "Klik på det rigtige navn eller den rigtige formel. Hver anden runde går den anden vej. Jo hurtigere du er, jo flere point får du.",
                           tillad: ["svar-0", "svar-1", "svar-2"],
                           ny: function (s, nr) { s.spilNy(nr); },
                           spm: function (s) { return s.spilSpm(); } } }],
          faerdig: function (s) { s.spilKlar(); } }
    ];
}());
