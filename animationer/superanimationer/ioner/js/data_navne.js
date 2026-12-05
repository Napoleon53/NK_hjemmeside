/* =====================================================================
   data_navne.js - fane 3 i den samlede Ioner (fra Ionernes navne, 5. dec. 2026)

   Ny 5. dec. 2026 efter Generation 3-opskriften (REGELSAET R1-R29) paa
   ../faelles/opgavemotor.js. Ordene og reglerne er Kemibogens (C 2.2):
   navn og ion, romertal, -id, hovedgruppe 1, 2 eller 3, undergruppe,
   de seks sammensatte ioner, ladningen gaelder hele ionen.

   Fanen gaar fra formel til navn (bogens rutediagram) og slutter med
   Find fejlen og bly. Fra navn til formel, de sammensatte ioner og
   spillet paa tid ligger paa fane 4 (js/data_hverdag.js). De forkerte svar er typiske elevfejl: romertal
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
          faerdig: function (s) { s.alt(["neg"]); } }
    ];

    /* Find fejlen afslutter fane 3 paa scenen "liste" (js/sim_spil.js, slags "fejl").
       Bly er blevet et tredje trin, som Niels foreslog i samme omgang. */
    D.RUTE_OPG.push(
        { id: "fejl", navn: "Find fejlen", frivillig: true, knap: "Udfordring →", scene: "liste", slags: "fejl",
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
                   hint: ["Gå navnene igennem med rutediagrammet fra de første opgaver.", "Se efter et romertal, der ikke skal være der.", "Calcium står i hovedgruppe 2."],
                   slut: "Calcium står i hovedgruppe 2 og danner kun én slags ion. Derfor skal der ikke romertal i navnet." },
                 { type: "valg", spm: "Hvad hedder Ca²⁺?", til: "ret",
                   svar: tre(["calciumion", { t: "calcium", forkl: "Calcium er grundstoffet, et metal. Ionen hedder metallets navn efterfulgt af ion." },
                                            { t: "calcid", forkl: "Endelsen -id er til negative ioner. Ca²⁺ er positiv." }]),
                   start: function (s) { s.fundet = true; },
                   efter: function (s) { s.rettet = true; },
                   hint: ["Calcium står i hovedgruppe 2.", "Rutediagrammet giver navn og ion.", "Calcium + ion."],
                   slut: "Ca²⁺ hedder calciumion." },
                 { type: "valg", spm: "Bly danner både Pb²⁺ og Pb⁴⁺. Hvad hedder Pb²⁺?", til: "bly",
                   svar: tre(["bly(II)ion", { t: "blyion", forkl: "Bly danner to slags ioner. Uden romertal ved man ikke, hvilken af dem det er." },
                                            { t: "bly(IV)ion", forkl: "Romertallet er ladningen. IV betyder +4, og Pb²⁺ har ladningen +2." }]),
                   start: function (s) { s.fundet = s.rettet = true; s.blyLinje = true; },
                   efter: function (s) { s.blyVist = true; },
                   hint: ["Bly danner to slags ioner, ligesom jern.", "Romertallet er ladningen.", "Ladningen +2 skrives II."],
                   slut: "Pb²⁺ hedder bly(II)ion. Bly får romertal, fordi det danner flere slags ioner." }],
          faerdig: function (s) { s.fundet = s.rettet = s.blyLinje = s.blyVist = true; } }
    );
}());
