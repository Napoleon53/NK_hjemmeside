/* =====================================================================
   forloeb.js - vejledningens trin som betingelser
   Byggestenene staar i kemiol_faelles/js/trin.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, FS = NK.FORSOEG, H = NK.TRIN;
    var trin = H.trin, post = H.post, V = H.V, A = "del1", E = "del2";

    /* Baegerglasset med den afvejede calciumcarbonat, og maalekolben bagefter */
    function brugt() { return M.over("b1") || M.har("b1e"); }
    function kolbe(b, krav) { return brugt() || (M.harMasse("b1") && FS.calcium(b.g.maalekolbe) > 1200 && (!krav || krav(b.g.maalekolbe))); }
    function glas(b, krav) { return kolbe(b) || (FS.calcium(b.g.baeger) > 1200 && (!krav || krav(b.g.baeger))); }
    function std(b, krav) { return brugt() || H.portion(b, "b", krav); }
    function pr(b, krav) { return M.over("e1") || H.portion(b, "e", krav); }
    function puffer(c) { return M.n(c, "NH3") > 15000; }
    function ebt(c) { return puffer(c) && FS.ind(c) > 0.1; }
    function klar(b, k) { return M.over(k) || M.klar(b, k); }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. Et trin venter aldrig paa, at
           et tal er skrevet ned: bordet husker massen og aflaesningerne. */
        raekkefoelge: {
            portion1: [], vand1: ["portion1"], syre1: ["vand1"], oploes1: ["syre1"], over1: ["oploes1"], skyl1: ["over1"],
            skylv1: ["skyl1"], maerke: ["skylv1"], vend: ["maerke"], fyld: [], spids: ["fyld"],
            pip25: ["vend"], puffer1: ["pip25"], ebt1: ["puffer1"], klar1: ["ebt1", "spids"],
            start1: ["klar1"], titrer1: ["klar1"], slut1: ["titrer1"],
            klar2: ["slut1"], start2: ["klar2"], titrer2: ["klar2"], slut2: ["titrer2"],
            start3: ["klar3"], titrer3: ["klar3"], slut3: ["titrer3"],
            klar4: ["slut3"], start4: ["klar4"], titrer4: ["klar4"], slut4: ["titrer4"], regne: ["forbrug3"]
        },
        trin: [
            post(A, "afvej1", "s0m", "caco3"),
            trin(A, "portion1", "s0", function (b) { return glas(b); }, "baad"),
            trin(A, "vand1", "s0", function (b) { return glas(b, function (c) { return V(c) > 15; }); }, "vand"),
            trin(A, "syre1", "s0", function (b) { return glas(b, function (c) { return V(c) > 15 && (M.n(c, "Cl-") > 5500 || M.n(c, "CaCO3(s)") < 8); }); }, "syre"),
            trin(A, "oploes1", "s0", function (b) { return glas(b, function (c) { return V(c) > 15 && M.n(c, "CaCO3(s)") < 8; }); }, "baeger"),
            trin(A, "over1", "s0", function (b) { return kolbe(b, function () { return V(b.g.baeger) < 12; }); }, "baeger"),
            trin(A, "skyl1", "s0", function (b) { return kolbe(b, function (c) { return V(b.g.baeger) > 8 || FS.calcium(b.g.baeger) < 8; }); }, "vand"),
            trin(A, "skylv1", "s0", function (b) { return kolbe(b, function () { return V(b.g.baeger) < 2 && FS.calcium(b.g.baeger) < 8; }); }, "baeger"),
            trin(A, "maerke", "s0", function (b) { return kolbe(b, function (c) { return Math.abs(V(c) - 250) < 1.2 || c.blandetV > 20; }); }, "vand"),
            trin(A, "vend", "s0", function (b) { return kolbe(b, function (c) { return c.blandetV > 20 && V(c) <= c.blandetV + 0.3; }); }, "prop"),
            trin(A, "fyld", null, function (b) { return M.over("b1") || V(b.g.buret) > b.g.buret.type.nominel - 0.5 && M.titrant(b.g.buret) > 0.9 * V(b.g.buret); }, "titrant"),
            trin(A, "spids", null, function (b) { return M.over("b1") || H.buretKlar(b, FS.kraever.b); }, "buret"),
            trin(A, "pip25", "b1", function (b) { return std(b); }, "pipette25"),
            trin(A, "puffer1", "b1", function (b) { return std(b, puffer); }, "puffer"),
            trin(A, "ebt1", "b1", function (b) { return std(b, ebt); }, "ebt"),
            trin(A, "klar1", "b1", function (b) { return klar(b, "b1"); }, "roerer"),
            post(A, "start1", "b1s", "buret"),
            H.omslag(A, "titrer1", "b1"),
            post(A, "slut1", "b1e", "buret"),
            H.ekstra("b", trin(A, "klar2", "b2", function (b) { return klar(b, "b2"); }, "pipette25")),
            H.ekstra("b", post(A, "start2", "b2s", "buret")),
            H.ekstra("b", H.omslag(A, "titrer2", "b2")),
            H.ekstra("b", post(A, "slut2", "b2e", "buret")),
            H.beregn(post(A, "forbrug1", "b1v", "svar")),
            H.ekstra("b", H.beregn(post(A, "forbrug2", "b2v", "svar"))),
            H.beregn(trin(A, "regnc", null, function () { return NK.REGN.cT() !== null; }, "journalknap2")),

            trin(E, "fyldE", null, function (b) { return M.over("e1") || (H.titreret("b") && H.buretKlar(b, FS.kraever.e)); }, "titrant"),
            trin(E, "pip50", "e1", function (b) { return pr(b); }, "pipette25"),
            trin(E, "puffer3", "e1", function (b) { return pr(b, puffer); }, "puffer"),
            trin(E, "ebt3", "e1", function (b) { return pr(b, ebt); }, "ebt"),
            trin(E, "klar3", "e1", function (b) { return klar(b, "e1"); }, "roerer"),
            post(E, "start3", "e1s", "buret"),
            H.omslag(E, "titrer3", "e1"),
            post(E, "slut3", "e1e", "buret"),
            H.ekstra("e", trin(E, "klar4", "e2", function (b) { return klar(b, "e2"); }, "pipette25")),
            H.ekstra("e", post(E, "start4", "e2s", "buret")),
            H.ekstra("e", H.omslag(E, "titrer4", "e2")),
            H.ekstra("e", post(E, "slut4", "e2e", "buret")),
            H.beregn(post(E, "forbrug3", "e1v", "svar")),
            H.ekstra("e", H.beregn(post(E, "forbrug4", "e2v", "svar"))),
            H.ekstra("e", H.beregn(post(E, "gen", "gen", "svar"))),
            H.beregn(trin(E, "regne", null, function () { return NK.REGN.har("haard"); }, "journalknap2"))
        ],
        udloesere: [
            H.galt("forkertGlas", "baeger", function (b) { return M.kolber(b).concat([b.g.affald, b.g.maaleglas, b.g.maalekolbe]).some(function (c) { return M.n(c, "CaCO3(s)") > 300; }); }),
            H.galt("formeget", "vaegt", function (b) { return NK.Stof.gram(b.g.baad.indhold, "CaCO3(s)") > 0.26; }),
            H.galt("overMaerket", "maalekolbe", function (b) { var c = b.g.maalekolbe; return FS.calcium(c) > 300 && V(c) > 252; }),
            H.galt("udenPuffer", "puffer", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && !!FS.kolonneAf(c) && M.titrant(c) > 1 && M.n(c, "NH3") < 1000; }),
            H.galt("udenIndikator", "ebt", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && !!FS.kolonneAf(c) && M.titrant(c) > 1 && M.n(c, "NH3") > 1000 && FS.ind(c) < 0.05; }),
            H.galt("megetIndikator", "ebt", function (b) { return M.kolber(b).some(function (c) { return FS.ind(c) > 4; }); }),
            H.galt("overtitreret", "buret", function (b) {
                var c = M.glas(b);
                return !!M.aktiv() && !!c && M.titrant(c) > 5 && FS.blaa(c) > 0.85 && M.n(c, "H2Y2-") - FS.frit(c) > 10;
            }),
            H.galt("alleTitrant", "affald", function (b) { return M.titrant(b.g.affald) > 15; })
        ],
        flagFraKode: [],
        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
