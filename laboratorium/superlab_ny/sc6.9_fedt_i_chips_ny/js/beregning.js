/* beregning.js - beregningen trin for trin i vinduet; motoren er
   ../kemiol_faelles/js/regnestykke.js og vinduet regnevindue.js. Ordene
   staar i js/tekst.js (regn), og tallene er elevens egne i skemaet. */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar;

    function forskel(a, b) { return M.rund(M.tal(a) - M.tal(b), 2); }

    R.opsaet({
        afsnit: ["e"],
        S: {
            mf: { s: "m(fedt)", v: svar("mfedt"), e: R.MASSE, g: "g", tol: 0.0001 },
            mc: { s: "m(chips)", v: post("mChips"), e: R.MASSE, g: "g", tol: 0.0001 },
            mr: { s: "m(petriskål med rest)", v: post("mRest"), e: R.MASSE, g: "g", tol: 0.0001 }
        },
        OPG: [
            { id: "mfedt", afsnit: "e", felt: true, enhed: "g",
              ok: function (x) { return Math.abs(x - forskel("mRest", "mSkaal")) < 0.006; },
              fejl: function (x) { return Math.abs(x - M.tal("mRest")) < 0.006 ? T.opgaver.mfedt.rest : null; },
              linje: function () { return "m(fedt) = " + M.komma(M.tal("mRest"), 2) + " g − " + M.komma(M.tal("mSkaal"), 2) + " g"; } },
            { id: "pct", afsnit: "e", ud: "fedtindhold", over: ["mf"], under: ["mc"], brikker: ["mc", "mr", "mf"], gange: "· 100 %", faktor: 100, enhed: "%", dec: 1 }
        ]
    });
}());
