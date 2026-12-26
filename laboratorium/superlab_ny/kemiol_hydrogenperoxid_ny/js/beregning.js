/* beregning.js - opgaverne i journalen; motoren er kemiol_faelles/js/regnestykke.js */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar, fast = R.fast;

    R.opsaet({
        S: {
            m: { s: "m(K₂C₂O₄·H₂O)", v: post("b1m"), e: R.MASSE, g: "g", tol: 0.0001 },
            m2: { s: "m(K₂C₂O₄·H₂O)", v: post("b2m"), e: R.MASSE, g: "g", tol: 0.0001, navn: "m" },
            M: { s: "M(K₂C₂O₄·H₂O)", v: fast(184.23), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            v1: { s: "V(KMnO₄)", v: post("b1v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            v2: { s: "V(KMnO₄)", v: post("b2v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            n1: { s: "n(MnO₄⁻)", v: svar("nmn"), e: R.MOL, g: "mol", tol: 0.004, navn: "nm" },
            n2: { s: "n(MnO₄⁻)", v: svar("nmn2"), e: R.MOL, g: "mol", tol: 0.004, navn: "nm" },
            c1: { s: "c₁", v: svar("c1"), e: R.KONC, g: "M", tol: 0.004 },
            c2: { s: "c₂", v: svar("c2"), e: R.KONC, g: "M", tol: 0.004 },
            c: { s: "c(KMnO₄)", v: function () { return R.cT(); }, e: R.KONC, g: "M", tol: 0.004 },
            V: { s: "V(KMnO₄)", v: function () { return M.forbrug() * 0.001; }, e: R.VOL, g: "L", tol: 0.0006 },
            Vh: { s: "V(H₂O₂)", v: fast(0.001), e: R.VOL, g: "L", tol: 0.0001 },
            nh: { s: "n(H₂O₂)", v: svar("nhyd"), e: R.MOL, g: "mol", tol: 0.004 },
            Mh: { s: "M(H₂O₂)", v: fast(34.01), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            mh: { s: "m(H₂O₂)", v: svar("mhyd"), e: R.MASSE, g: "g", tol: 0.004 },
            mo: { s: "m(opløsning)", v: fast(1), e: R.MASSE, g: "g", tol: 0.0001 }
        },
        OPG: [
            { id: "afox", afsnit: "b", fast: true, afstem: { v: [[2, "MnO₄⁻", { Mn: 1, O: 4 }, -1], [5, "C₂O₄²⁻", { C: 2, O: 4 }, -2], [16, "H⁺", { H: 1 }, 1]],
                                               h: [[2, "Mn²⁺", { Mn: 1 }, 2], [10, "CO₂", { C: 1, O: 2 }, 0], [8, "H₂O", { H: 2, O: 1 }, 0]] } },
            { id: "nox", afsnit: "b", kol: "b1", ud: "n(C₂O₄²⁻)", over: ["m"], under: ["M"], brikker: ["M", "v1", "m"], enhed: "mol", dec: 7 },
            { id: "nmn", afsnit: "b", kol: "b1", ud: "n(MnO₄⁻)", ens: "nox", lig: "n(C₂O₄²⁻)", faktor: 0.4, ord: "2/5" },
            { id: "c1", afsnit: "b", kol: "b1", ud: "c(KMnO₄)", over: ["n1"], under: ["v1"], brikker: ["v1", "M", "n1"], enhed: "M", dec: 5, konc: true },
            { id: "nox2", afsnit: "b", kol: "b2", ekstra: true, ud: "n(C₂O₄²⁻)", over: ["m2"], under: ["M"], brikker: ["M", "v2", "m2"], enhed: "mol", dec: 7 },
            { id: "nmn2", afsnit: "b", kol: "b2", ekstra: true, ud: "n(MnO₄⁻)", ens: "nox2", lig: "n(C₂O₄²⁻)", faktor: 0.4, ord: "2/5" },
            { id: "c2", afsnit: "b", kol: "b2", ekstra: true, ud: "c(KMnO₄)", over: ["n2"], under: ["v2"], brikker: ["v2", "M", "n2"], enhed: "M", dec: 5, konc: true },
            { id: "cgen", afsnit: "b", ekstra: true, ud: "c(KMnO₄)", plus: ["c1", "c2"], enhed: "M", dec: 5 },

            { id: "afhyd", afsnit: "e", fast: true, afstem: { v: [[2, "MnO₄⁻", { Mn: 1, O: 4 }, -1], [5, "H₂O₂", { H: 2, O: 2 }, 0], [6, "H⁺", { H: 1 }, 1]],
                                                h: [[2, "Mn²⁺", { Mn: 1 }, 2], [5, "O₂", { O: 2 }, 0], [8, "H₂O", { H: 2, O: 1 }, 0]] } },
            { id: "nperm", afsnit: "e", ud: "n(MnO₄⁻)", over: ["c", "V"], under: [], brikker: ["V", "Vh", "c"], enhed: "mol", dec: 7 },
            { id: "nhyd", afsnit: "e", ud: "n(H₂O₂)", ens: "nperm", lig: "n(MnO₄⁻)", faktor: 2.5, ord: "5/2" },
            { id: "mhyd", afsnit: "e", ud: "m(H₂O₂)", over: ["nh", "Mh"], under: [], brikker: ["Mh", "V", "nh"], enhed: "g", dec: 4 },
            { id: "pct", afsnit: "e", ud: "masseprocent", over: ["mh"], under: ["mo"], brikker: ["mo", "Mh", "mh"], gange: "· 100 %", faktor: 100, enhed: "%", dec: 2 }
        ],
        efter: function (o) {
            var S = R.SVAR, x;
            if (o.id === "cgen" && S.c1 && S.c2) {
                x = Math.abs(S.c1.tal - S.c2.tal) / S.cgen.tal * 100;
                return T.afvigC.replace("{x}", M.komma(x, 1)) + (x > 2.5 ? " " + T.afvigCstor : "");
            }
            if (o.id === "c1" && !M.ekstra("b")) return T.flaskeC + " " + (Math.abs(S.c1.tal - 0.02) > 0.0011 ? T.flaskeCstor : T.flaskeCok);
            if (o.id === "nperm" && M.ekstra("e")) {
                x = Math.abs(M.tal("e1v") - M.tal("e2v"));
                return T.afvigE.replace("{x}", M.komma(x, 1)) + (x > 0.31 ? " " + T.afvigEstor : "");
            }
            if (o.id === "pct") {
                x = Math.abs(S.pct.tal - 3) / 3 * 100;
                return T.slutE.replace("{x}", M.komma(S.pct.tal, 2)).replace("{y}", M.komma(x, 1)) + (x > 7 ? " " + T.slutEstor : "");
            }
            return "";
        }
    });
}());
