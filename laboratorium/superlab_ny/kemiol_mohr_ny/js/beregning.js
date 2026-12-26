/* =====================================================================
   beregning.js - regnestykkerne i mohrtitreringen: bogens fire trin,
   foerst for oejenskyllevandet og derefter for chipsene
   (regnestykke.js har opbygningen)
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar, fast = R.fast;
    function del(s) {
        return [
            { id: "nag" + s, afsnit: s, ud: "n(AgNO₃)", over: ["c", "V" + s], under: [], brikker: ["V" + s, "M", "c"], enhed: "mol", dec: 6 },
            { id: "nna" + s, afsnit: s, ud: "n(NaCl)", ens: "nag" + s, lig: "n(AgNO₃)" },
            { id: "mna" + s, afsnit: s, ud: "m(NaCl)", over: ["n" + s, "M"], under: [], brikker: ["M", "V" + s, "n" + s], enhed: "g", dec: 4 },
            { id: "pct" + s, afsnit: s, ud: "m%(NaCl)", over: ["m" + s], under: ["p" + s], brikker: ["p" + s, "M", "m" + s], gange: "· 100 %", faktor: 100, enhed: "%", dec: 2 }
        ];
    }
    R.opsaet({
        S: {
            c: { s: "c(AgNO₃)", v: fast(0.05), e: R.KONC, g: "M", tol: 0.0001 },
            M: { s: "M(NaCl)", v: fast(58.44), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            Vb: { s: "V(AgNO₃)", v: post("b1v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            nb: { s: "n(NaCl)", v: svar("nnab"), e: R.MOL, g: "mol", tol: 0.004, navn: "n" },
            mb: { s: "m(NaCl)", v: svar("mnab"), e: R.MASSE, g: "g", tol: 0.004, navn: "m" },
            pb: { s: "m(øjenskyllevand)", v: fast(5), e: R.MASSE, g: "g", tol: 0.0001 },
            Ve: { s: "V(AgNO₃)", v: post("e1v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            ne: { s: "n(NaCl)", v: svar("nnae"), e: R.MOL, g: "mol", tol: 0.004, navn: "n" },
            me: { s: "m(NaCl)", v: svar("mnae"), e: R.MASSE, g: "g", tol: 0.004, navn: "m" },
            pe: { s: "m(chips)", v: post("e1m"), e: R.MASSE, g: "g", tol: 0.0006 }
        },
        OPG: del("b").concat(del("e")),
        /* Afvigelsen fra pakken, naar masseprocenten er beregnet */
        efter: function (o) {
            var S = R.SVAR, b = o.id === "pctb", f = b ? 0.9 : 1.3, x;
            if (!b && o.id !== "pcte") return "";
            x = (S[o.id].tal - f) / f * 100;
            return T[b ? "slutB" : "slutE"].replace("{x}", M.komma(S[o.id].tal, 2)).replace("{y}", M.komma(Math.abs(x), 1)) + (Math.abs(x) > 6 ? " " + T.slutStor : "");
        }
    });
}());
