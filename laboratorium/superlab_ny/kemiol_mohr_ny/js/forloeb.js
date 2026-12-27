/* =====================================================================
   forloeb.js - vejledningens trin i mohrtitreringen

   Bogens Øvelse 6.3b (chips) i papirets raekkefoelge. Byggestenene er
   forklaret i kemiol_faelles/js/trin.js. Oejenskyllevandet har ingen
   trin: det er bonusopgaven (bonus.js).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, FS = NK.FORSOEG, H = NK.TRIN;
    var trin = H.trin, post = H.post, V = H.V, A = "del1";

    function b1(b, krav) { return M.over("b1") || H.portion(b, "b", krav); }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Intet trin venter
           paa et nedskrevet tal */
        raekkefoelge: {
            vand1: [], fyld: [], spids: ["fyld"], klar1: ["vand1"], ind1: ["vand1"], dex1: ["vand1"],
            start1: ["klar1", "ind1", "dex1", "spids"], titrer1: ["klar1", "ind1", "dex1", "spids"], slut1: ["titrer1"], regnc: ["forbrug1"]
        },
        trin: [
            post(A, "afvej1", "b1m", "chips"),
            trin(A, "vand1", "b1", function (b) { return b1(b, function (c) { return V(c) > 44; }); }, "vand"),
            trin(A, "fyld", null, function (b) { return M.over("b1") || V(b.g.buret) > b.g.buret.type.nominel - 0.5 && M.titrant(b.g.buret) > 0.9 * V(b.g.buret); }, "titrant"),
            trin(A, "spids", null, function (b) { return M.over("b1") || H.buretKlar(b, 24); }, "buret"),
            trin(A, "klar1", "b1", function (b) { var c = M.glas(b); return M.over("b1") || (!!c && FS.kolonneAf(c) === "b" && !!b.g.roerer.omroerer && FS.udtrukket(c)); }, "roerer"),
            trin(A, "ind1", "b1", function (b) { return b1(b, FS.indikatorI); }, "indikator"),
            trin(A, "dex1", "b1", function (b) { return b1(b, FS.dextrinKlar); }, "dextrin"),
            post(A, "start1", "b1s", "buret"),
            H.omslag(A, "titrer1", "b1"),
            post(A, "slut1", "b1e", "buret"),
            H.beregn(post(A, "forbrug1", "b1v", "svar")),
            H.beregn(trin(A, "regnc", null, function () { return NK.REGN.har("pctb"); }, "journalknap2"))
        ],
        udloesere: [
            H.galt("formeget", "vaegt", function (b) { return NK.Stof.gram(b.g.kolbe1.indhold, "chips") > 3; }),
            H.galt("udenIndikator", "indikator", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && !!FS.kolonneAf(c) && M.titrant(c) > 1 && !FS.indikatorI(c); }),
            H.galt("hastvaerk", "roerer", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && !!FS.kolonneAf(c) && M.titrant(c) > 1 && !FS.udtrukket(c); }),
            H.galt("overtitreret", "buret", function (b) { var c = M.glas(b); return !!M.aktiv() && !!c && M.titrant(c) > 3 && M.n(c, "Ag+") > 75; }),
            H.galt("alleTitrant", "affald", function (b) { return M.titrant(b.g.affald) > 15; })
        ],
        flagFraKode: [],
        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
