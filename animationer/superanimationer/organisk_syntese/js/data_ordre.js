/* =====================================================================
   data_ordre.js - opgaverne paa fane 1 Ordren (gen 3, 19. dec. 2026)

   Fuldt stilladseret (R12): valg mellem tre og handlinger i scenen.
   Nye fagord: udgangsstof og katalysator (svovlsyre). Kondensationen,
   esterens navn og delene er B4.5 og estersyntese's fane 1; her bruges de
   baglaens: fra navnet til de stoffer, der skal i kolben (B4.7: "En syntese
   planlaegges baglaens"). Ordrerne er gen 2's tre foerste kunder.

   27. dec. 2026 (Niels: "Det er måske lidt meget at man laver samme animation
   3 gange med svovlsyre og det hele"): Esteren laves kun i kolben i foerste
   opgave. Romkugler er ét spoergsmaal om navnet, og Pærebolsjer handler om
   de fem carbonatomer og esterens opløselighed i vand.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;

    D.ORDRE = [
        { id: "neglelak", maal: "ethyl(ethanoat)", kunde: "Neglesalonen", brug: "til neglelakfjerner", pris: 180, alk: "ethanol", syre: "ethansyre" },
        { id: "rom", maal: "ethyl(methanoat)", kunde: "Bageriet", brug: "til romkugler", pris: 220, alk: "ethanol", syre: "methansyre" },
        { id: "paere", maal: "propyl(ethanoat)", kunde: "Slikfabrikken", brug: "til pærebolsjer", pris: 250, alk: "propan1ol", syre: "ethansyre" }
    ];

    /* Et valg, hvis svar kommer frem under navnet paa arket */
    function del(hvad, spm, svar, hint, slut) {
        return { type: "valg", spm: spm, svar: svar, hint: hint, slut: slut,
            start: function (s) { s.spm = hvad; },
            til: hvad,
            efter: function (s) { s.spm = null; s.svar[hvad] = true; s.vis(hvad); } };
    }
    var FLASKER = ["alk", "syre", "svovl"];

    D.ORDRE_OPG = [
        /* ----- 1. Neglelakfjerner: hele forsoeget, den eneste gang ---------------------- */
        { id: "neglelak", navn: "Neglelakfjerner",
          trin: [
              del("alk", "Hvilken alkohol giver alkoholdelen ethyl i esteren?",
                  [{ t: "Ethanol", ok: true },
                   { t: "Ethan", forkl: "Ethan er en alkan uden OH-gruppe. Alkoholdelen kommer fra en alkohol." },
                   { t: "Methanol", forkl: "Methanol har ét carbonatom og giver methyl. Ethyl har to." }],
                  ["Alkoholdelen er den orange del af navnet.", "Eth- betyder to carbonatomer.", "Alkoholen med to carbonatomer hedder ethanol."],
                  "Alkoholdelen ethyl kommer fra ethanol. Ethanol er det ene udgangsstof."),
              del("syre", "Hvilken carboxylsyre giver syredelen ethanoat?",
                  [{ t: "Ethansyre", ok: true },
                   { t: "Ethanol", forkl: "Ethanol er en alkohol. Syredelen kommer fra en carboxylsyre." },
                   { t: "Methansyre", forkl: "Methansyre har ét carbonatom og giver methanoat. Ethanoat har to." }],
                  ["Syredelen er den grønne del i parentesen.", "Syredelen får endelsen -oat i esterens navn.", "Ethanoat kommer fra carboxylsyren med to carbonatomer."],
                  "Ethanol og ethansyre er udgangsstofferne. Det er de stoffer, syntesen begynder med."),
              { type: "handling",
                spm: "Hæld ethanol, ethansyre og lidt koncentreret svovlsyre i rundkolben, og tænd for varmekappen.",
                boble: function (s) { return s.haeldt(FLASKER) ? "Tænd" : "Klik på flasken"; },
                el: function (s) { return s.naeste(FLASKER) || "kappe"; },
                start: function (s) { FLASKER.forEach(function (id) { s.vis(id); }); },
                maal: function (s) { return s.reageret(); },
                goer: function (s) {
                    FLASKER.forEach(function (id) { if (!s.lab.fl[id].brugt) { s.lab.haeld(id); s.lab.spring(); } });
                    s.lab.saet({ koger: 1 }); s.reaktion(true);
                },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Den gule ramme viser, hvad der skal klikkes på nu.", "Klik på flaskerne én ad gangen. De hælder sig selv i kolben.", "Klik på varmekappen, når alle tre stoffer er i kolben."] },
              { type: "valg", spm: "Hvilken rolle har svovlsyren i forsøget?",
                svar: [{ t: "Katalysator", ok: true },
                       { t: "Udgangsstof", forkl: "Ingen del af esteren kommer fra svovlsyren. Esteren er lavet af ethanol og ethansyre." },
                       { t: "Produkt", forkl: "Produkterne er esteren og vand. Svovlsyren blev hældt i kolben fra start." }],
                hint: ["Se på tavlen: Hvilke stoffer reagerer, og hvilke stoffer dannes?", "Svovlsyren er hverken blandt de stoffer, der reagerer, eller dem, der dannes.", "Et stof, der får en reaktion til at gå hurtigere uden selv at blive brugt, er en katalysator."],
                seIgen: function (s) { s.seIgen(); },
                efter: function (s) { s.lever(); },
                slut: "Svovlsyren får kondensationen til at gå hurtigere og bliver ikke selv brugt." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        /* ----- 2. Romkugler: raekkefoelgen i navnet, uden et nyt forsoeg -------------------- */
        { id: "rom", navn: "Romkugler",
          trin: [
              { type: "valg", spm: "Hvilke to stoffer skal bruges til at lave ethyl(methanoat)?",
                svar: [{ t: "Ethanol og methansyre", ok: true },
                       { t: "Methanol og ethansyre", forkl: "De to stoffer giver methyl(ethanoat). Alkoholdelen står først i navnet." },
                       { t: "Ethanol og ethansyre", forkl: "Ethansyre giver syredelen ethanoat. Syredelen methanoat har ét carbonatom." }],
                hint: ["Alkoholdelen står først, og syredelen står i parentesen.", "Ethyl kommer fra alkoholen med to carbonatomer.", "Methanoat kommer fra carboxylsyren med ét carbonatom."],
                start: function (s) { s.spm = "begge"; },
                efter: function (s) {
                    s.spm = null; s.svar.alk = s.svar.syre = true;
                    FLASKER.forEach(function (id) { s.vis(id); });
                    s.lab.saet({ niv: 0.6, koger: 1, brugt: FLASKER });
                    s.reaktion(true); s.lever();
                },
                slut: "Byttes der om på delene, bliver det en anden ester. Methanol og ethansyre giver methyl(ethanoat)." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- 3. Paerebolsjer: fem carbonatomer og oploeseligheden i vand ------------------ */
        { id: "paere", navn: "Pærebolsjer",
          trin: [
              { type: "valg", spm: "Hvor mange carbonatomer har propyl(ethanoat)?", fastOrden: true,
                svar: [{ t: "2", forkl: "Ethanoat har to carbonatomer, og propyl har tre. Esteren har dem alle." },
                       { t: "3", forkl: "Propyl har tre carbonatomer, og ethanoat har to. Esteren har dem alle." },
                       { t: "5", ok: true }],
                hint: ["Tæl hjørnerne og enderne i esterens zigzagformel.", "Den orange del har tre carbonatomer.", "Den grønne del har to carbonatomer."],
                start: function (s) { s.vandforsoeg(); },
                slut: "Propyl har tre carbonatomer, og ethanoat har to." },
              { type: "handling", spm: "Hæld propan-1-ol i det ene glas vand og propyl(ethanoat) i det andet.", boble: "Klik på flasken",
                el: function (s) { return s.naeste(["alkohol", "ester"]); },
                start: function (s) { s.ark = "to"; s.vis("alkohol"); s.vis("ester"); },
                maal: function (s) { return s.haeldt(["alkohol", "ester"]); },
                goer: function (s) { s.lab.faerdig(); },
                hint: ["Flasken med gul ramme skal hældes i vandet.", "Klik på flasken. Den hælder sig selv i glasset.", "Klik på flaskerne én ad gangen."] },
              { type: "valg", spm: "Hvorfor opløses propyl(ethanoat) dårligere i vand end propan-1-ol?",
                svar: [{ t: "Den har en større upolær del", ok: true },
                       { t: "Den har ingen polær gruppe", forkl: "Estergruppen COO er polær. Den fylder bare lidt i forhold til de fem carbonatomer." },
                       { t: "Den har en lavere densitet", forkl: "Densiteten afgør kun, hvilket lag der ligger øverst. Den afgør ikke, om stoffet opløses." }],
                hint: ["Sammenlign de to zigzagformler på arket.", "Begge stoffer har én polær gruppe.", "Esteren har fem carbonatomer, og propan-1-ol har tre."],
                efter: function (s) { s.ark = "grupper"; },
                slut: "En ester har én polær gruppe. Med fem carbonatomer er propyl(ethanoat) overvejende upolær og hydrofob." },
              { type: "valg", spm: "Hvilken af de tre estere er mest opløselig i vand?", fastOrden: true,
                svar: [{ t: "Pentyl(ethanoat)", forkl: "Pentyl(ethanoat) har syv carbonatomer og dermed den største upolære del af de tre." },
                       { t: "Propyl(ethanoat)", forkl: "Propyl(ethanoat) har fem carbonatomer. En af de andre estere har en mindre upolær del." },
                       { t: "Methyl(ethanoat)", ok: true }],
                hint: ["Alle tre estere har den samme polære gruppe.", "Jo færre carbonatomer, jo mindre er den upolære del.", "Tæl carbonatomerne: Pentyl har fem, propyl har tre, og methyl har ét."],
                start: function (s) { s.ark = "tre"; },
                efter: function (s) { s.ark = "tal"; s.lever(); },
                slut: "Kun de mindste estere er nævneværdigt opløselige i vand." }
          ],
          faerdig: function (s) { s.faerdig(2); } }
    ];
}());
