/* =====================================================================
   beregning.js - regnestykkerne i mohrtitreringen: bogens fire trin for
   chipsene (regnestykke.js har opbygningen)
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar, fast = R.fast;
    R.opsaet({
        afsnit: ["b"],
        S: {
            c: { s: "c(AgNO₃)", v: fast(0.05), e: R.KONC, g: "M", tol: 0.0001 },
            V: { s: "V(AgNO₃)", v: post("b1v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            M: { s: "M(NaCl)", v: fast(58.44), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            n: { s: "n(NaCl)", v: svar("nnab"), e: R.MOL, g: "mol", tol: 0.004 },
            m: { s: "m(NaCl)", v: svar("mnab"), e: R.MASSE, g: "g", tol: 0.004 },
            p: { s: "m(chips)", v: post("b1m"), e: R.MASSE, g: "g", tol: 0.0006 }
        },
        OPG: [
            { id: "nagb", afsnit: "b", ud: "n(AgNO₃)", over: ["c", "V"], under: [], brikker: ["V", "M", "c"], enhed: "mol", dec: 6 },
            { id: "nnab", afsnit: "b", ud: "n(NaCl)", ens: "nagb", lig: "n(AgNO₃)" },
            { id: "mnab", afsnit: "b", ud: "m(NaCl)", over: ["n", "M"], under: [], brikker: ["M", "V", "n"], enhed: "g", dec: 4 },
            { id: "pctb", afsnit: "b", ud: "m%(NaCl)", over: ["m"], under: ["p"], brikker: ["p", "M", "m"], gange: "· 100 %", faktor: 100, enhed: "%", dec: 2 }
        ],
        /* Afvigelsen fra posen, naar masseprocenten er beregnet */
        efter: function (o) {
            var x, f = NK.FLASKER.chips;
            if (o.id !== "pctb") return "";
            x = Math.abs(R.SVAR.pctb.tal - f) / f * 100;
            return T.slut.replace("{x}", M.komma(R.SVAR.pctb.tal, 2)).replace("{y}", M.komma(x, 1)) + (x > 6 ? " " + T.slutStor : "");
        }
    });
}());
