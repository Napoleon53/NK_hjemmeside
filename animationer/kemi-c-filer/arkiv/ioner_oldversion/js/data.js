/* =====================================================================
   data.js - opgaverne paa de tre faner i Ioner

   Ny 5. dec. 2026 efter Generation 3-opskriften (REGELSAET R1-R29) paa
   ../faelles/opgavemotor.js. Ordene er Kemibogens (C 2.1 og 2.2): ion,
   afgive og optage elektroner, yderste skal, ædelgasreglen, hovedgruppe,
   undergruppe, samlet ladning, grundstof eller ion.

   Fane 1 er fuldt stilladseret (R12): handlinger og valg mellem tre.
   Fane 2 bygger bogens tabel op, og trinene bliver faerre opgave for
   opgave. Fane 3 er bogens hverdagseksempler og slutter med en
   udfordring (R29). De forkerte svar er typiske elevfejl: ladningen
   med forkert fortegn, periodens nummer eller atomnummeret som ladning,
   ionen forvekslet med ædelgassen, grundstoffet i stedet for ionen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    /* =====================================================================
       FANE 1: FRA ATOM TIL ION (forsoeg og begreb, fuldt stilladseret)
       Bogens figurer natriumion.svg, chloridion.svg og ladningsregnskab.svg
       ===================================================================== */
    function afgivKlik(spm, hint) {
        return { type: "handling", spm: spm, el: "e-ud", boble: "Klik",
            maal: function (s) { return !s.kanAfgive(); },
            goer: function (s) { s.goerAlt(); },
            hint: hint };
    }
    function optagKlik(spm, hint) {
        return { type: "handling", spm: spm, el: "e-ind", boble: "Klik",
            maal: function (s) { return !s.kanOptage(); },
            goer: function (s) { s.goerAlt(); },
            hint: hint };
    }
    function antalE(spm, svar, hint, slut) {
        return { type: "valg", spm: spm, til: "e-antal",
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            start: function (s) { s.spm = "e"; },
            efter: function (s) { s.spm = null; s.vis.eAntal = true; },
            hint: hint, slut: slut };
    }
    function ladning(spm, svar, hint, slut) {
        return { type: "valg", spm: spm, til: "ladning",
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            start: function (s) { s.spm = "q"; s.vis.eAntal = true; },
            efter: function (s) { s.spm = null; s.vis.ladning = true; },
            hint: hint, slut: slut };
    }
    function ionen(spm, svar, hint, slut) {
        return { type: "valg", spm: spm, til: "navn",
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            start: function (s) { s.spm = "navn"; s.vis.eAntal = s.vis.ladning = true; },
            efter: function (s) { s.spm = null; s.vis.navn = true; },
            hint: hint, slut: slut };
    }

    D.ATOM_OPG = [
        { id: "na", navn: "Natrium", el: "Na", afgiv: 1,
          trin: [afgivKlik("Natriumatomet afgiver en elektron. Klik på elektronen i yderste skal.",
                     ["Natrium har 1 elektron i yderste skal.", "Den yderste skal er den største cirkel.", "Klik på den mørkeblå elektron til højre."]),
                 antalE("Hvor mange elektroner har natriumionen nu?",
                     ["10", { t: "11", forkl: "Natriumatomet havde 11 elektroner. Én elektron er afgivet, så der er færre nu." },
                            { t: "12", forkl: "Natriumatomet har afgivet en elektron og ikke optaget en. Der er færre elektroner end før." }],
                     ["Tæl de blå kugler i rækken med elektroner.", "Den stiplede cirkel er den afgivne elektron.", "11 elektroner minus 1 afgivet elektron."],
                     "Natriumionen har 10 elektroner. Protonerne bliver i kernen, så der er stadig 11 protoner."),
                 ladning("Hvad er den samlede ladning på natriumionen?",
                     ["+1", { t: "−1", forkl: "Der er 11 plusser og 10 minusser. Der er ét plus i overskud, så ladningen er positiv." },
                            { t: "0", forkl: "Ladningen er 0, når der er lige mange protoner og elektroner. Natriumionen har 11 protoner og 10 elektroner." }],
                     ["Ladningen er antallet af protoner minus antallet af elektroner.", "Der er 11 protoner og 10 elektroner.", "11 − 10 = 1. Der er ét plus i overskud."],
                     "11 protoner minus 10 elektroner giver ét plus i overskud. Natriumionen har ladningen +1."),
                 ionen("Hvordan skrives natriumionen?",
                     ["Na⁺", { t: "Na⁻", forkl: "Minus betyder flere elektroner end protoner. Natriumionen har ét plus i overskud." },
                             { t: "Ne", forkl: "Natriumionen har samme elektronstruktur som neon, men kernen har stadig 11 protoner. Det er natrium." }],
                     ["Ladningen skrives hævet efter atomsymbolet.", "Er ladningen 1, skrives kun fortegnet.", "Ladningen er +1."],
                     "Natriumionen skrives Na⁺. Er ladningen 1, skrives kun fortegnet.")],
          faerdig: function (s) { s.faerdig(true); } },

        { id: "cl", navn: "Chlor", el: "Cl", optag: 1,
          trin: [optagKlik("Chloratomet optager en elektron. Klik på den orange elektron.",
                     ["Chlor har 7 elektroner i yderste skal.", "Den orange elektron ligger til højre for chloratomet.", "Klik på den orange elektron."]),
                 antalE("Hvor mange elektroner har chloridionen nu?",
                     ["18", { t: "17", forkl: "Chloratomet havde 17 elektroner. Det har optaget én mere, så der er flere nu." },
                            { t: "16", forkl: "Chloratomet har optaget en elektron og ikke afgivet en. Der er flere elektroner end før." }],
                     ["Tæl kuglerne i rækken med elektroner.", "Den orange kugle er den optagne elektron.", "17 elektroner plus 1 optaget elektron."],
                     "Chloridionen har 18 elektroner og 8 i yderste skal. Kernen har stadig 17 protoner."),
                 ladning("Hvad er den samlede ladning på chloridionen?",
                     ["−1", { t: "+1", forkl: "Der er 17 plusser og 18 minusser. Der er ét minus i overskud, så ladningen er negativ." },
                            { t: "0", forkl: "Ladningen er 0, når der er lige mange protoner og elektroner. Chloridionen har 17 protoner og 18 elektroner." }],
                     ["Ladningen er antallet af protoner minus antallet af elektroner.", "Der er 17 protoner og 18 elektroner.", "17 − 18 = −1. Der er ét minus i overskud."],
                     "17 protoner minus 18 elektroner giver ét minus i overskud. Chloridionen har ladningen −1."),
                 ionen("Hvordan skrives chloridionen?",
                     ["Cl⁻", { t: "Cl⁺", forkl: "Plus betyder flere protoner end elektroner. Chloridionen har ét minus i overskud." },
                             { t: "Ar", forkl: "Chloridionen har samme elektronstruktur som argon, men kernen har stadig 17 protoner. Det er chlor." }],
                     ["Ladningen skrives hævet efter atomsymbolet.", "Er ladningen 1, skrives kun fortegnet.", "Ladningen er −1."],
                     "Chloridionen skrives Cl⁻. Ikke-metaller optager elektroner og bliver til negative ioner.")],
          faerdig: function (s) { s.faerdig(true); } },

        { id: "mg", navn: "Magnesium", el: "Mg", afgiv: 2,
          trin: [{ type: "valg", spm: "Hvad gør magnesiumatomet for at få 8 elektroner i yderste skal?", til: "skal",
                   svar: [{ t: "afgiver 2 elektroner", ok: true },
                          { t: "optager 6 elektroner", forkl: "Det er lettere at afgive 2 elektroner end at optage 6. Metaller afgiver elektroner." },
                          { t: "afgiver 8 elektroner", forkl: "Magnesiumatomet har kun 2 elektroner i yderste skal. Når de er afgivet, er 2. skal med 8 elektroner den yderste." }],
                   efter: function (s) { s.vis.lysYderst = true; },
                   hint: ["Magnesium er et metal i hovedgruppe 2.", "Metaller afgiver elektroner.", "Når de 2 yderste elektroner er afgivet, er 2. skal den yderste, og den har 8."],
                   slut: "Magnesiumatomet afgiver de 2 elektroner i yderste skal. Så har 2. skal 8 elektroner, og ædelgasreglen er opfyldt." },
                 afgivKlik("Klik på de to elektroner i magnesiumatomets yderste skal.",
                     ["De to elektroner i yderste skal lyser gult.", "Klik på den ene og så på den anden.", "Begge elektroner i den største cirkel skal afgives."]),
                 ladning("Hvad er den samlede ladning på magnesiumionen?",
                     ["+2", { t: "−2", forkl: "Der er 12 plusser og 10 minusser. Der er to plusser i overskud, så ladningen er positiv." },
                            { t: "+1", forkl: "Magnesiumatomet har afgivet 2 elektroner. Der er 12 protoner og 10 elektroner." }],
                     ["Ladningen er antallet af protoner minus antallet af elektroner.", "Der er 12 protoner og 10 elektroner.", "12 − 10 = 2."],
                     "12 protoner minus 10 elektroner giver to plusser i overskud. Magnesiumionen har ladningen +2."),
                 ionen("Hvordan skrives magnesiumionen?",
                     ["Mg²⁺", { t: "Mg²⁻", forkl: "Minus betyder flere elektroner end protoner. Magnesiumionen har to plusser i overskud." },
                              { t: "Mg₂", forkl: "Et lille tal forneden er et antal atomer. Ladningen skrives hævet efter atomsymbolet." }],
                     ["Ladningen skrives hævet efter atomsymbolet.", "Tallet står før fortegnet.", "Ladningen er +2."],
                     "Magnesiumionen skrives Mg²⁺. Tallet står før fortegnet.")],
          faerdig: function (s) { s.faerdig(true); } },

        { id: "o", navn: "Oxygen", el: "O", optag: 2, skjulPulje: true,
          trin: [{ type: "valg", spm: "Hvad gør oxygenatomet for at få 8 elektroner i yderste skal?", til: "skal",
                   svar: [{ t: "optager 2 elektroner", ok: true },
                          { t: "afgiver 6 elektroner", forkl: "Det er lettere at optage 2 elektroner end at afgive 6. Ikke-metaller optager elektroner." },
                          { t: "optager 8 elektroner", forkl: "Oxygenatomet har allerede 6 elektroner i yderste skal og mangler kun 2 for at have 8." }],
                   efter: function (s) { s.visPulje(); },
                   hint: ["Oxygen er et ikke-metal i hovedgruppe 6.", "Ikke-metaller optager elektroner.", "6 + 2 = 8."],
                   slut: "Oxygenatomet optager 2 elektroner. Så har yderste skal 8 elektroner, og ædelgasreglen er opfyldt." },
                 optagKlik("Klik på de to orange elektroner, så oxygenatomet optager dem.",
                     ["De orange elektroner ligger til højre for oxygenatomet.", "Klik på den ene og så på den anden.", "Begge orange elektroner skal optages."]),
                 ladning("Hvad er den samlede ladning på ionen af oxygen?",
                     ["−2", { t: "+2", forkl: "Der er 8 plusser og 10 minusser. Der er to minusser i overskud, så ladningen er negativ." },
                            { t: "−1", forkl: "Oxygenatomet har optaget 2 elektroner. Der er 8 protoner og 10 elektroner." }],
                     ["Ladningen er antallet af protoner minus antallet af elektroner.", "Der er 8 protoner og 10 elektroner.", "8 − 10 = −2."],
                     "8 protoner minus 10 elektroner giver to minusser i overskud. Ionen af oxygen har ladningen −2."),
                 ionen("Hvordan skrives ionen af oxygen?",
                     ["O²⁻", { t: "O²⁺", forkl: "Plus betyder flere protoner end elektroner. Ionen af oxygen har to minusser i overskud." },
                             { t: "O₂", forkl: "O₂ er et molekyle af to oxygenatomer, dioxygen. Ladningen skrives hævet efter atomsymbolet." }],
                     ["Ladningen skrives hævet efter atomsymbolet.", "Tallet står før fortegnet.", "Ladningen er −2."],
                     "Ionen af oxygen skrives O²⁻ og hedder oxidion. Ikke-metaller bliver til negative ioner.")],
          faerdig: function (s) { s.faerdig(true); } }
    ];

    /* =====================================================================
       FANE 2: HOVEDGRUPPEN (begreb, stilladset aftager)
       Bogens figur ioner-hovedgrupper.svg og tabellen over undergruppernes metaller
       ===================================================================== */
    function find(s0, navn, hint, slut) {
        return { type: "handling", erSvar: true, spm: "Find " + navn + " i det periodiske system. Klik på grundstoffet.",
            el: null, tillad: function (s) { return s.alle(); },
            start: function (s) { s.findStart(s0); },
            klik: function (s, id) {
                if (id === "pt-" + s0) { s.vaelg(s0); return; }
                var e = NK.Hj.el(id.slice(3));
                if (e && s.motor) s.motor.sceneFejl("Det er " + e.navn + ", " + e.s + ". Find " + navn + ".");
            },
            maal: function (s) { return s.valgt === s0; },
            goer: function (s) { s.vaelg(s0); },
            svarTekst: H(navn) + " er fundet i det periodiske system.",
            hint: hint, slut: slut };
    }
    function H(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function celle(g, rad, spm, svar, hint, slut, eks) {
        return { type: "valg", spm: spm, til: "celle-" + g + "-" + rad,
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            flyvTekst: rad === "eks" ? eks : undefined,
            start: function (s) { s.spoerg(g, rad); },
            efter: function (s) { s.vis(g, rad, eks); },
            hint: hint, slut: slut };
    }
    /* Ét grundstof, hvor hele søjlen kommer frem, når ionen er fundet */
    function ion(s0, g, spm, svar, hint, slut) {
        return { type: "valg", spm: spm, til: "celle-" + g + "-eks",
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            start: function (s) { s.vaelg(s0); s.spoerg(g, "eks"); },
            efter: function (s) { s.fyldSoejle(g, [svar[0]]); s.spm = null; },
            hint: hint, slut: slut };
    }
    var FOER = [[[1, ["K⁺"]]], [[1, ["K⁺"]], [6, ["S²⁻"]]],
                [[1, ["K⁺"]], [6, ["S²⁻"]], [2, ["Mg²⁺"]], [3, ["Al³⁺"]], [5, ["N³⁻"]], [7, ["F⁻"]]],
                [[1, ["K⁺"]], [6, ["S²⁻"]], [2, ["Mg²⁺"]], [3, ["Al³⁺"]], [5, ["N³⁻"]], [7, ["F⁻"]], [4, []], [8, []]]];

    D.GRUPPE_OPG = [
        { id: "k", navn: "Kalium", foer: [],
          trin: [find("K", "kalium", ["Symbolet for kalium er K.", "Kalium er et metal i hovedgruppe 1.", "K står nederst i hovedgruppe 1, i periode 4."],
                      "Kalium, K, står i hovedgruppe 1."),
                 celle(1, "e", "Hvor mange elektroner har kaliumatomet i yderste skal?",
                       ["1", { t: "4", forkl: "4 er periodens nummer og antallet af skaller. Hovedgruppens nummer er antallet af elektroner i yderste skal." },
                             { t: "19", forkl: "19 er atomnummeret og dermed alle kaliumatomets elektroner. Kun 1 er i yderste skal." }],
                       ["Se på kortet med kalium.", "Hovedgruppens nummer er antallet af elektroner i yderste skal.", "Kalium står i hovedgruppe 1."],
                       "Kalium står i hovedgruppe 1 og har 1 elektron i yderste skal."),
                 celle(1, "vil", "Hvad gør kaliumatomet for at få 8 elektroner i yderste skal?",
                       ["afgiver 1 elektron", { t: "optager 7 elektroner", forkl: "Det er lettere at afgive 1 elektron end at optage 7. Metaller afgiver elektroner." },
                                             { t: "deler elektroner", forkl: "Grundstofferne i hovedgruppe 4 deler elektroner. Kalium er et metal med kun 1 elektron i yderste skal." }],
                       ["Kalium er et metal.", "Metaller afgiver elektroner.", "Når den ene elektron er afgivet, har den næste skal 8."],
                       "Kaliumatomet afgiver sin ene elektron. Så har den næste skal 8 elektroner."),
                 celle(1, "eks", "Hvilken ion danner kalium?",
                       ["K⁺", { t: "K⁻", forkl: "Kaliumatomet afgiver en elektron og får flere protoner end elektroner. Ionen er positiv." },
                              { t: "K⁴⁺", forkl: "4 er periodens nummer. Ladningen følger hovedgruppens nummer." }],
                       ["Kaliumatomet afgiver 1 elektron.", "Ét plus i overskud.", "Er ladningen 1, skrives kun fortegnet."],
                       "Kalium danner K⁺. I hovedgruppe 1 får ionen ladningen +1.", "K⁺")],
          faerdig: function (s) { s.vaelg("K"); s.fyldSoejle(1, ["K⁺"]); } },

        { id: "s", navn: "Svovl", foer: FOER[0],
          trin: [find("S", "svovl", ["Symbolet for svovl er S.", "Svovl er et ikke-metal i hovedgruppe 6.", "S står i hovedgruppe 6, i periode 3."],
                      "Svovl, S, står i hovedgruppe 6 og har 6 elektroner i yderste skal."),
                 celle(6, "vil", "Hvad gør svovlatomet for at få 8 elektroner i yderste skal?",
                       ["optager 2 elektroner", { t: "afgiver 6 elektroner", forkl: "Det er lettere at optage 2 elektroner end at afgive 6. Ikke-metaller optager elektroner." },
                                               { t: "optager 6 elektroner", forkl: "Svovlatomet har 6 elektroner i yderste skal og mangler kun 2 for at have 8." }],
                       ["Svovl står i hovedgruppe 6 og har 6 elektroner i yderste skal.", "Ikke-metaller optager elektroner.", "6 + 2 = 8."],
                       "Svovlatomet optager 2 elektroner og får 8 i yderste skal."),
                 celle(6, "eks", "Hvilken ion danner svovl?",
                       ["S²⁻", { t: "S²⁺", forkl: "Svovlatomet optager elektroner og får flere elektroner end protoner. Ionen er negativ." },
                               { t: "S⁶⁺", forkl: "Svovlatomet afgiver ikke sine 6 elektroner. Det optager 2 og får to minusser i overskud." }],
                       ["Svovlatomet optager 2 elektroner.", "To minusser i overskud.", "Tallet står før fortegnet."],
                       "Svovl danner S²⁻. I hovedgruppe 6 optager atomet 2 elektroner.", "S²⁻")],
          faerdig: function (s) { s.vaelg("S"); s.fyldSoejle(6, ["S²⁻"]); } },

        { id: "fire", navn: "Fire grundstoffer", foer: FOER[1],
          trin: [ion("Mg", 2, "Hvilken ion danner magnesium?",
                     ["Mg²⁺", { t: "Mg²⁻", forkl: "Magnesium er et metal og afgiver elektroner. Ionen er positiv." },
                              { t: "Mg³⁺", forkl: "3 er periodens nummer. Magnesium står i hovedgruppe 2 og afgiver 2 elektroner." }],
                     ["Se, hvilken hovedgruppe magnesium står i.", "Magnesium står i hovedgruppe 2.", "Metaller afgiver elektroner."],
                     "Magnesium står i hovedgruppe 2 og danner Mg²⁺."),
                 ion("Al", 3, "Hvilken ion danner aluminium?",
                     ["Al³⁺", { t: "Al³⁻", forkl: "Aluminium er et metal og afgiver elektroner. Ionen er positiv." },
                              { t: "Al¹³⁺", forkl: "13 er atomnummeret. Aluminium afgiver kun de 3 elektroner i yderste skal." }],
                     ["Se, hvilken hovedgruppe aluminium står i.", "Aluminium står i hovedgruppe 3.", "Metaller afgiver elektroner."],
                     "Aluminium står i hovedgruppe 3 og danner Al³⁺."),
                 ion("N", 5, "Hvilken ion danner nitrogen?",
                     ["N³⁻", { t: "N⁵⁺", forkl: "Nitrogen afgiver ikke sine 5 elektroner. Det optager 3 og får 8 i yderste skal." },
                             { t: "N³⁺", forkl: "Nitrogen er et ikke-metal og optager elektroner. Ionen er negativ." }],
                     ["Nitrogen står i hovedgruppe 5 og har 5 elektroner i yderste skal.", "Ikke-metaller optager elektroner.", "5 + 3 = 8."],
                     "Nitrogen står i hovedgruppe 5, optager 3 elektroner og danner N³⁻."),
                 ion("F", 7, "Hvilken ion danner fluor?",
                     ["F⁻", { t: "F⁷⁺", forkl: "Fluor afgiver ikke sine 7 elektroner. Det optager 1 og får 8 i yderste skal." },
                            { t: "F⁺", forkl: "Fluor er et ikke-metal og optager elektroner. Ionen er negativ." }],
                     ["Fluor står i hovedgruppe 7 og har 7 elektroner i yderste skal.", "Ikke-metaller optager elektroner.", "7 + 1 = 8."],
                     "Fluor står i hovedgruppe 7, optager 1 elektron og danner F⁻.")],
          faerdig: function (s) { s.vaelg("F"); [[2, "Mg²⁺"], [3, "Al³⁺"], [5, "N³⁻"], [7, "F⁻"]].forEach(function (x) { s.fyldSoejle(x[0], [x[1]]); }); } },

        { id: "c-ne", navn: "Carbon og neon", foer: FOER[2],
          trin: [{ type: "valg", spm: "Carbonatomet har 4 elektroner i yderste skal. Hvad gør carbonatomet?", til: "celle-4-vil",
                   svar: [{ t: "deler elektroner", ok: true },
                          { t: "afgiver 4 elektroner", forkl: "Det sker sjældent, for 4 elektroner er mange at afgive. Carbon deler i stedet elektroner med andre atomer." },
                          { t: "optager 4 elektroner", forkl: "Det sker sjældent, for 4 elektroner er mange at optage. Carbon deler i stedet elektroner med andre atomer." }],
                   start: function (s) { s.vaelg("C"); s.spoerg(4, "vil"); },
                   efter: function (s) { s.fyldSoejle(4, []); s.spm = null; },
                   hint: ["Carbon står i hovedgruppe 4.", "At afgive eller optage 4 elektroner sker sjældent.", "Carbon danner molekyler, som kapitel 3 handler om."],
                   slut: "Carbon deler elektroner med andre atomer, så der dannes molekyler. Hovedgruppe 4 danner sjældent ioner." },
                 { type: "valg", spm: "Hvilken ion danner neon?", til: "celle-8-q",
                   svar: [{ t: "ingen ion", ok: true },
                          { t: "Ne⁸⁻", forkl: "Neon har allerede 8 elektroner i yderste skal og optager ingen elektroner." },
                          { t: "Ne⁸⁺", forkl: "Neon er en ædelgas med 8 elektroner i yderste skal. Den afgiver ingen elektroner." }],
                   start: function (s) { s.vaelg("Ne"); s.spoerg(8, "q"); },
                   efter: function (s) { s.fyldSoejle(8, []); s.spm = null; },
                   hint: ["Neon står i hovedgruppe 8.", "Neon har 8 elektroner i yderste skal.", "Ædelgasreglen er allerede opfyldt."],
                   slut: "Neon er en ædelgas og har allerede 8 elektroner i yderste skal. Ædelgasserne danner ingen ioner." }],
          faerdig: function (s) { s.vaelg("Ne"); s.fyldSoejle(4, []); s.fyldSoejle(8, []); } },

        { id: "fe", navn: "Jern", foer: FOER[3],
          trin: [find("Fe", "jern", ["Symbolet for jern er Fe.", "Jern står i en undergruppe.", "Fe står i periode 4 mellem hovedgruppe 2 og 3."],
                      "Jern, Fe, står i en undergruppe. Ædelgasreglen kan ikke bruges på undergruppernes metaller."),
                 { type: "valg", spm: "Hvilke ioner danner jern?", til: "kort-ion",
                   svar: [{ t: "Fe²⁺ og Fe³⁺", ok: true },
                          { t: "Fe⁸⁺", forkl: "For at få samme elektronstruktur som en ædelgas skulle jern afgive 8 elektroner. Det er alt for mange." },
                          { t: "Fe²⁻ og Fe³⁻", forkl: "Jern er et metal og afgiver elektroner. Ionerne er positive." }],
                   start: function (s) { s.spmKortIon = true; },
                   efter: function (s) { s.spmKortIon = false; s.ionerKort = "Fe²⁺ og Fe³⁺"; s.under = true; },
                   hint: ["Jern er et metal og danner positive ioner.", "Undergruppernes metaller afgiver kun 1, 2, 3 eller 4 elektroner.", "Jern kan danne mere end én slags ion."],
                   slut: "Jern danner Fe²⁺ og Fe³⁺. Flere af undergruppernes metaller kan danne mere end én slags ion." }],
          faerdig: function (s) { s.vaelg("Fe"); s.ionerKort = "Fe²⁺ og Fe³⁺"; s.under = true; } }
    ];

    /* =====================================================================
       FANE 3: GRUNDSTOF ELLER ION? (begreb og udfordring)
       Bogens tabel i C 2.2 og figuren ion-stoerrelse.svg
       ===================================================================== */
    function klikTing(navn, spm, hint) {
        return { type: "handling", spm: spm, el: "ting-" + navn, boble: "Klik",
            maal: function (s) { return s.lup === navn && !s.iGang(); },
            goer: function (s) { s.aabnLup(navn); },
            hint: hint };
    }
    function hvilke(navn, spm, svar, hint, slut) {
        return { type: "valg", spm: spm, til: "lup",
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            efter: function (s) { s.lupVist[navn] = true; },
            hint: hint, slut: slut };
    }
    var HYLDE = {
        na: [{ navn: "natriummetal", cx: 120, h: 220, etiket: "Natrium, Na|grundstoffet", ion: "Na⁺", q: 1, klik: false },
             { navn: "cornflakes", cx: 380, h: 320, etiket: "Indeholder|natrium", ion: "Na⁺", q: 1 }],
        ca: [{ navn: "maelk", cx: 200, h: 300, etiket: "Indeholder|calcium", ion: "Ca²⁺", q: 2 },
             { navn: "banan", cx: 560, h: 170, skilt: "Indeholder kalium", ion: "K⁺", q: 1 }],
        f: [{ navn: "tandpasta", cx: 470, h: 250, etiket: "Med fluor", ion: "F⁻", q: -1 }]
    };

    D.HVERDAG_OPG = [
        { id: "cornflakes", navn: "Cornflakes", slags: "hylde", ting: HYLDE.na,
          trin: [klikTing("cornflakes", "Pakken siger natrium. Klik på cornflakespakken, og se indholdet i luppen.",
                     ["Cornflakespakken står i midten.", "Luppen viser partiklerne i cornflakes.", "Klik på cornflakespakken."]),
                 hvilke("cornflakes", "Cornflakespakken siger natrium. Hvilke partikler viser luppen?",
                     ["natriumioner, Na⁺", { t: "natriumatomer, Na", forkl: "Natriumatomer er grundstoffet natrium, et blødt metal, der reagerer voldsomt med vand. Det står i glasset til venstre." },
                                          { t: "neonatomer, Ne", forkl: "Natriumionen har samme elektronstruktur som neon, men kernen har stadig 11 protoner. Det er natrium." }],
                     ["Grundstoffet natrium er et blødt metal, der reagerer voldsomt med vand.", "I maden er natrium til stede som ioner.", "Natrium står i hovedgruppe 1 og danner Na⁺."],
                     "Cornflakes indeholder natriumioner, Na⁺. Grundstoffet natrium er et metal og hører ikke hjemme i maden."),
                 { type: "valg", spm: "Hvor mange protoner har natriumionen Na⁺ i kernen?", til: "skilt",
                   svar: [{ t: "11", ok: true },
                          { t: "10", forkl: "10 er antallet af elektroner i Na⁺. Protonerne bliver i kernen." },
                          { t: "12", forkl: "Natriumatomet afgiver en elektron og optager ikke en proton. Kernen har stadig 11 protoner." }],
                   start: function (s) { s.skiltSpm = true; },
                   efter: function (s) { s.skiltSpm = false; s.skilt = "Na⁺: 11 protoner"; },
                   hint: ["Natrium har atomnummer 11.", "Det er elektronerne, der afgives.", "Protonerne bliver i kernen."],
                   slut: "Natriumionen har 11 protoner ligesom natriumatomet. Antallet af protoner afgør grundstoffet, så Na⁺ er stadig natrium." }],
          faerdig: function (s) { s.aabnLup("cornflakes"); s.film = 0; s.lupVist.cornflakes = true; s.skilt = "Na⁺: 11 protoner"; } },

        { id: "maelk", navn: "Mælk og bananer", slags: "hylde", ting: HYLDE.ca,
          trin: [klikTing("maelk", "Klik på mælken, og se indholdet i luppen.",
                     ["Mælken står til venstre.", "Luppen viser partiklerne i mælken.", "Klik på mælkekartonen."]),
                 hvilke("maelk", "Mælken indeholder calcium. Hvilke partikler viser luppen?",
                     ["calciumioner, Ca²⁺", { t: "calciumatomer, Ca", forkl: "Calciumatomer er grundstoffet calcium, et metal. I mælken er calcium til stede som ioner." },
                                           { t: "calciumioner, Ca²⁻", forkl: "Calcium står i hovedgruppe 2 og afgiver 2 elektroner. Ionen er positiv." }],
                     ["Calcium er et metal i hovedgruppe 2.", "I maden er calcium til stede som ioner.", "Metaller afgiver elektroner og bliver til positive ioner."],
                     "Mælken indeholder calciumioner, Ca²⁺."),
                 klikTing("banan", "Klik på bananerne, og se indholdet i luppen.",
                     ["Bananerne ligger til højre.", "Luppen viser partiklerne i bananerne.", "Klik på bananerne."]),
                 hvilke("banan", "Bananerne indeholder kalium. Hvilke partikler viser luppen?",
                     ["kaliumioner, K⁺", { t: "kaliumatomer, K", forkl: "Kaliumatomer er grundstoffet kalium, et blødt metal ligesom natrium. I bananer er kalium til stede som ioner." },
                                        { t: "kaliumioner, K⁻", forkl: "Kalium står i hovedgruppe 1 og afgiver 1 elektron. Ionen er positiv." }],
                     ["Kalium er et metal i hovedgruppe 1.", "I maden er kalium til stede som ioner.", "Kalium afgiver 1 elektron."],
                     "Bananerne indeholder kaliumioner, K⁺.")],
          faerdig: function (s) { s.aabnLup("banan"); s.film = 0; s.lupVist.maelk = s.lupVist.banan = true; } },

        { id: "tandpasta", navn: "Tandpasta", slags: "hylde", ting: HYLDE.f,
          trin: [klikTing("tandpasta", "Klik på tandpastaen, og se indholdet i luppen.",
                     ["Tandpastaen ligger på bordet.", "Luppen viser partiklerne i tandpastaen.", "Klik på tandpastatuben."]),
                 hvilke("tandpasta", "Tandpastaen indeholder fluor. Hvilken ion viser luppen?",
                     ["F⁻", { t: "F⁺", forkl: "Fluor står i hovedgruppe 7 og optager 1 elektron. Ionen er negativ." },
                            { t: "F₂", forkl: "F₂ er grundstoffet fluor, en giftig gas. I tandpastaen er fluor til stede som ioner." }],
                     ["Fluor er et ikke-metal i hovedgruppe 7.", "Ikke-metaller optager elektroner.", "Fluoratomet optager 1 elektron."],
                     "Tandpastaen indeholder ionen F⁻."),
                 { type: "valg", spm: "Hvad hedder ionen F⁻?", til: "skilt",
                   svar: [{ t: "fluorid", ok: true },
                          { t: "fluor", forkl: "Fluor er grundstoffets navn. Navnet på en negativ ion ender på -id." },
                          { t: "fluor(I)id", forkl: "Ikke-metaller danner kun én slags ion, så ladningen står ikke i navnet." }],
                   start: function (s) { s.skiltSpm = true; },
                   efter: function (s) { s.skiltSpm = false; s.skilt = "F⁻ hedder fluorid"; },
                   hint: ["F⁻ er en negativ ion.", "Navnet på en negativ ion ender på -id.", "Chlor bliver til chlorid."],
                   slut: "I hverdagen siger man fluor i tandpastaen. Kemisk set er det fluorid, F⁻." }],
          faerdig: function (s) { s.aabnLup("tandpasta"); s.film = 0; s.lupVist.tandpasta = true; s.skilt = "F⁻ hedder fluorid"; } },

        { id: "stoerrelse", navn: "Ionens størrelse", slags: "kugler",
          trin: [{ type: "handling", spm: "Klik på natriumatomet, så det afgiver sin yderste elektron.", el: "na-atom", boble: "Klik",
                   maal: function (s) { return s.na === "ion"; }, goer: function (s) { s.klik("na-atom"); },
                   hint: ["Natriumatomet er den grå kugle til venstre.", "Natrium afgiver 1 elektron.", "Klik på natriumatomet."] },
                 { type: "valg", spm: "Natriumatomet blev til en natriumion. Hvad skete der med størrelsen?", til: "na-ion",
                   svar: [{ t: "Den blev mindre", ok: true },
                          { t: "Den blev større", forkl: "Plustegnet betyder ikke, at ionen er større. Natriumionen har afgivet sin yderste elektron, og den yderste skal er tom." },
                          { t: "Den er uændret", forkl: "Natriumionens elektroner fylder kun to skaller, når den yderste elektron er afgivet." }],
                   efter: function (s) { s.naSvar = true; },
                   hint: ["Den stiplede cirkel viser natriumatomets størrelse.", "Sammenlign natriumionen med den stiplede cirkel.", "Natriumionens elektroner fylder kun to skaller."],
                   slut: "Natriumionen er mindre end natriumatomet, fordi dens elektroner kun fylder to skaller." },
                 { type: "handling", spm: "Klik på chloratomet, så det optager en elektron.", el: "cl-atom", boble: "Klik",
                   maal: function (s) { return s.cl === "ion"; }, goer: function (s) { s.klik("cl-atom"); },
                   hint: ["Chloratomet er den grå kugle til højre.", "Chlor optager 1 elektron.", "Klik på chloratomet."] },
                 { type: "valg", spm: "Chloratomet blev til en chloridion. Hvad skete der med størrelsen?", til: "cl-ion",
                   svar: [{ t: "Den blev større", ok: true },
                          { t: "Den blev mindre", forkl: "Minustegnet betyder ikke, at ionen er mindre. Den ekstra elektron gør chloridionen større." },
                          { t: "Den er uændret", forkl: "Den ekstra elektron får elektronerne i yderste skal til at frastøde hinanden mere." }],
                   efter: function (s) { s.clSvar = true; },
                   hint: ["Den stiplede cirkel viser chloratomets størrelse.", "Sammenlign chloridionen med den stiplede cirkel.", "Elektronerne i yderste skal frastøder hinanden."],
                   slut: "Chloridionen er større end chloratomet. Den ekstra elektron får elektronerne i yderste skal til at frastøde hinanden mere." }],
          faerdig: function (s) { s.na = s.cl = "ion"; s.naSvar = s.clSvar = true; } },

        { id: "udfordring", navn: "Udfordring", slags: "kugler", udfordring: true,
          trin: [{ type: "valg", spm: "En ion har 12 protoner og 10 elektroner. Hvilken ion er det?", til: "uk",
                   svar: [{ t: "Mg²⁺", ok: true },
                          { t: "Ne", forkl: "Ionen har 10 elektroner ligesom neon, men neon har 10 protoner. 12 protoner er magnesium." },
                          { t: "Mg²⁻", forkl: "Der er 2 protoner mere end elektroner. Ladningen er +2." }],
                   efter: function (s) { s.ukVist = true; },
                   hint: ["Antallet af protoner afgør grundstoffet.", "Grundstoffet med atomnummer 12 er magnesium.", "Ladningen er protoner minus elektroner."],
                   slut: "12 protoner er magnesium, og 12 − 10 giver ladningen +2. Ionen er Mg²⁺." },
                 { type: "valg", spm: "Er magnesiumionen Mg²⁺ større eller mindre end magnesiumatomet?",
                   svar: [{ t: "mindre", ok: true },
                          { t: "større", forkl: "Magnesiumatomet har afgivet sine 2 elektroner i yderste skal. Ionen har én skal mindre." },
                          { t: "lige så stor", forkl: "Magnesiumionens elektroner fylder kun to skaller, mens magnesiumatomet har tre." }],
                   efter: function (s) { s.ukAtom = true; },
                   hint: ["Magnesium afgiver elektroner ligesom natrium.", "Den yderste skal bliver tom.", "Natriumionen var mindre end natriumatomet."],
                   slut: "Magnesiumionen er mindre end magnesiumatomet, fordi den yderste skal er tom." }],
          faerdig: function (s) { s.ukVist = s.ukAtom = true; } }
    ];
}());
