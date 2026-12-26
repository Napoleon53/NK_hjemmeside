/* =====================================================================
   forloeb.js - vejledningens trin i mohrtitreringen

   Del 1 er bogens Øvelse 6.3a (oejenskyllevand), Del 2 er 6.3b (chips).
   Byggestenene er forklaret i kemiol_faelles/js/trin.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, FS = NK.FORSOEG, H = NK.TRIN;
    var trin = H.trin, post = H.post, V = H.V, A = "del1", E = "del2";

    function b1(b, krav) { return M.over("b1") || H.portion(b, "b", krav); }
    function e1(b, krav) { return M.over("e1") || H.portion(b, "e", krav); }
    function klar(b, k) { return M.over(k) || (M.klar(b, k) && !!b.g.roerer.omroerer); }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Intet trin venter
           paa et nedskrevet tal */
        raekkefoelge: {
            spids: ["fyld"], pip1: [], vand1: ["pip1"], ind1: ["pip1"], dex1: ["pip1"],
            klar1: ["vand1", "ind1", "dex1", "spids"], start1: ["klar1"], titrer1: ["klar1"], slut1: ["titrer1"],
            afvej3: [], portion3: [], vand3: ["portion3"], klar3: ["vand3"], ind3: ["portion3"], dex3: ["portion3"],
            start3: ["klar3", "ind3", "dex3"], titrer3: ["klar3", "ind3", "dex3"], slut3: ["titrer3"], regne: ["forbrug3"]
        },
        trin: [
            trin(A, "fyld", null, function (b) { return M.over("b1") || V(b.g.buret) > b.g.buret.type.nominel - 0.5 && M.titrant(b.g.buret) > 0.9 * V(b.g.buret); }, "titrant"),
            trin(A, "spids", null, function (b) { return M.over("b1") || H.buretKlar(b, 24); }, "buret"),
            trin(A, "pip1", "b1", function (b) { return b1(b); }, "pipette5"),
            trin(A, "vand1", "b1", function (b) { return b1(b, function (c) { return V(c) > 24; }); }, "vand"),
            trin(A, "ind1", "b1", function (b) { return b1(b, FS.harIndikator); }, "indikator"),
            trin(A, "dex1", "b1", function (b) { return b1(b, FS.harDextrin); }, "dextrin"),
            trin(A, "klar1", "b1", function (b) { return klar(b, "b1"); }, "roerer"),
            post(A, "start1", "b1s", "buret"),
            H.omslag(A, "titrer1", "b1"),
            post(A, "slut1", "b1e", "buret"),
            H.beregn(post(A, "forbrug1", "b1v", "svar")),
            H.beregn(trin(A, "regnc", null, function () { return NK.REGN.har("pctb"); }, "journalknap2")),

            trin(E, "fyldE", null, function (b) { return M.over("e1") || (H.titreret("b") && H.buretKlar(b, 24)); }, "titrant"),
            post(E, "afvej3", "e1m", "chips"),
            trin(E, "portion3", "e1", function (b) { return M.over("e1") || (M.harMasse("e1") && e1(b)); }, "baad"),
            trin(E, "vand3", "e1", function (b) { return e1(b, function (c) { return V(c) > 44; }); }, "vand"),
            trin(E, "klar3", "e1", function (b) { var c = M.glas(b); return M.over("e1") || (!!c && FS.kolonneAf(c) === "e" && !!b.g.roerer.omroerer && FS.udtrukket(c)); }, "roerer"),
            trin(E, "ind3", "e1", function (b) { return e1(b, FS.harIndikator); }, "indikator"),
            trin(E, "dex3", "e1", function (b) { return e1(b, FS.harDextrin); }, "dextrin"),
            post(E, "start3", "e1s", "buret"),
            H.omslag(E, "titrer3", "e1"),
            post(E, "slut3", "e1e", "buret"),
            H.beregn(post(E, "forbrug3", "e1v", "svar")),
            H.beregn(trin(E, "regne", null, function () { return NK.REGN.har("pcte"); }, "journalknap2"))
        ],
        udloesere: [
            H.galt("formeget", "vaegt", function (b) { return NK.Stof.gram(b.g.baad.indhold, "chips") > 3; }),
            H.galt("udenIndikator", "indikator", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && !!FS.kolonneAf(c) && M.titrant(c) > 1 && !FS.harIndikator(c); }),
            H.galt("hastvaerk", "roerer", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && FS.kolonneAf(c) === "e" && M.titrant(c) > 1 && !FS.udtrukket(c); }),
            H.galt("overtitreret", "buret", function (b) { var c = M.glas(b); return !!M.aktiv() && !!c && M.titrant(c) > 3 && M.n(c, "Ag+") > 75; }),
            H.galt("alleTitrant", "affald", function (b) { return M.titrant(b.g.affald) > 15; })
        ],
        flagFraKode: [],
        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
