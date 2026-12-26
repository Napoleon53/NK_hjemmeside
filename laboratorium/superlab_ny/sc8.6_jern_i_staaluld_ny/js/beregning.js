/* beregning.js - beregningen trin for trin i vinduet; motoren er
   ../kemiol_faelles/js/regnestykke.js og vinduet regnevindue.js. Ordene
   staar i js/tekst.js (regn), og tallene er elevens egne i skemaet. */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar, fast = R.fast;

    function forskel(a, b) { return M.rund(M.tal(a) - M.tal(b), 2); }

    R.opsaet({
        afsnit: ["e"],
        S: {
            c: { s: "c(KMnO₄)", v: fast(M.C), e: R.KONC, g: "M", tol: 0.0001 },
            V: { s: "V(KMnO₄)", v: function () { return forskel("vSlut", "vStart") * 0.001; }, e: R.VOL, g: "L", tol: 0.0004 },
            nf: { s: "n(Fe)", v: svar("nfe"), e: R.MOL, g: "mol", tol: 0.004 },
            M: { s: "M(Fe)", v: fast(55.85), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            mf: { s: "m(Fe)", v: svar("mfe"), e: R.MASSE, g: "g", tol: 0.004 },
            ms: { s: "m(ståluld)", v: post("mStaal"), e: R.MASSE, g: "g", tol: 0.0001 }
        },
        OPG: [
            { id: "vf", afsnit: "e", felt: true, enhed: "mL",
              ok: function (x) { return Math.abs(x - forskel("vSlut", "vStart")) < 0.006; },
              fejl: function (x) { return M.tal("vStart") > 0.01 && Math.abs(x - M.tal("vSlut")) < 0.006 ? T.opgaver.vf.slut : null; },
              linje: function () { return "V(KMnO₄) = " + M.komma(M.tal("vSlut"), 2) + " mL − " + M.komma(M.tal("vStart"), 2) + " mL"; } },
            { id: "nmn", afsnit: "e", ud: "n(MnO₄⁻)", over: ["c", "V"], under: [], brikker: ["V", "M", "c"], enhed: "mol", dec: 7 },
            { id: "nfe", afsnit: "e", ud: "n(Fe²⁺)", ens: "nmn", lig: "n(MnO₄⁻)", faktor: 5 },
            { id: "mfe", afsnit: "e", ud: "m(Fe)", over: ["nf", "M"], under: [], brikker: ["V", "M", "nf"], enhed: "g", dec: 4 },
            { id: "pct", afsnit: "e", ud: "jernindhold", over: ["mf"], under: ["ms"], brikker: ["ms", "M", "mf"], gange: "· 100 %", faktor: 100, enhed: "%", dec: 1 }
        ]
    });
}());
