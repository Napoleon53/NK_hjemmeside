/* beregning.js - opgaverne i journalen; motoren er kemiol_faelles/js/regnestykke.js */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar, fast = R.fast;

    R.opsaet({
        S: {
            m: { s: "m(CaCO₃)", v: post("s0m"), e: R.MASSE, g: "g", tol: 0.0001 },
            M: { s: "M(CaCO₃)", v: fast(100.09), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            ns: { s: "n(CaCO₃)", v: svar("ncal"), e: R.MOL, g: "mol", tol: 0.004 },
            /* De to volumener deles med hinanden, saa de skal ikke omregnes til L */
            Vk: { s: "V(målekolbe)", v: fast(250), e: { mL: 1, ml: 1, L: 1000 }, g: "mL", tol: 0.1 },
            Vp: { s: "V(pipette)", v: fast(25), e: { mL: 1, ml: 1, L: 1000 }, g: "mL", tol: 0.01 },
            ny: { s: "n(EDTA)", v: svar("ned"), e: R.MOL, g: "mol", tol: 0.004 },
            v1: { s: "V(EDTA)", v: post("b1v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            v2: { s: "V(EDTA)", v: post("b2v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            c1: { s: "c₁", v: svar("c1"), e: R.KONC, g: "M", tol: 0.004 },
            c2: { s: "c₂", v: svar("c2"), e: R.KONC, g: "M", tol: 0.004 },
            c: { s: "c(EDTA)", v: function () { return R.cT(); }, e: R.KONC, g: "M", tol: 0.004 },
            V: { s: "V(EDTA)", v: function () { return M.forbrug() * 0.001; }, e: R.VOL, g: "L", tol: 0.0006 },
            /* Vandet regnes i mmol, for haardheden er i mmol/L */
            nm: { s: "n(Ca²⁺ + Mg²⁺)", v: function () { return R.SVAR.nmet ? R.SVAR.nmet.tal * 1000 : null; }, e: { mol: 1000, mmol: 1 }, g: "mmol", tol: 0.004 },
            Vv: { s: "V(vand)", v: fast(0.05), e: R.VOL, g: "L", tol: 0.0001 },
            cm: { s: "[Ca²⁺] + [Mg²⁺]", v: svar("cmet"), e: { "mmol/L": 1, mM: 1, M: 1000, "mol/L": 1000 }, g: "mmol/L", tol: 0.004 },
            grad: { s: "0,178 mmol/L", v: fast(0.178), e: { "mmol/L": 1, mM: 1, M: 1000, "mol/L": 1000 }, g: "mmol/L", tol: 0.0004 }
        },
        OPG: [
            { id: "ncal", afsnit: "b", kol: "s0", ud: "n(CaCO₃)", over: ["m"], under: ["M"], brikker: ["M", "Vk", "m"], enhed: "mol", dec: 6 },
            /* 1 CaCO3 giver 1 Ca2+, og 25,00 af de 250 mL er i kolben */
            { id: "ncap", afsnit: "b", kol: "s0", ud: "n(Ca²⁺)", over: ["ns", "Vp"], under: ["Vk"], brikker: ["Vk", "m", "ns", "Vp"], enhed: "mol", dec: 7 },
            { id: "ned", afsnit: "b", kol: "s0", ud: "n(EDTA)", ens: "ncap", lig: "n(Ca²⁺)" },
            { id: "c1", afsnit: "b", kol: "b1", ud: "c(EDTA)", over: ["ny"], under: ["v1"], brikker: ["v1", "Vp", "ny"], enhed: "M", dec: 6, konc: true },
            { id: "c2", afsnit: "b", kol: "b2", ekstra: true, ud: "c(EDTA)", over: ["ny"], under: ["v2"], brikker: ["v2", "Vp", "ny"], enhed: "M", dec: 6, konc: true },
            { id: "cgen", afsnit: "b", ekstra: true, ud: "c(EDTA)", plus: ["c1", "c2"], enhed: "M", dec: 6 },

            { id: "nedt", afsnit: "e", ud: "n(EDTA)", over: ["c", "V"], under: [], brikker: ["V", "Vv", "c"], enhed: "mol", dec: 7 },
            { id: "nmet", afsnit: "e", ud: "n(Ca²⁺ + Mg²⁺)", ens: "nedt", lig: "n(EDTA)" },
            { id: "cmet", afsnit: "e", ud: "[Ca²⁺] + [Mg²⁺]", over: ["nm"], under: ["Vv"], brikker: ["Vv", "V", "nm"], enhed: "mmol/L", dec: 2 },
            { id: "haard", afsnit: "e", ud: "hårdhed i °dH", over: ["cm"], under: ["grad"], brikker: ["grad", "Vv", "cm"], enhed: "°dH", dec: 1 }
        ],
        efter: function (o) {
            var S = R.SVAR, x;
            if (o.id === "cgen" && S.c1 && S.c2) {
                x = Math.abs(S.c1.tal - S.c2.tal) / S.cgen.tal * 100;
                return T.afvigC.replace("{x}", M.komma(x, 1)) + (x > 2.5 ? " " + T.afvigCstor : "");
            }
            if (o.id === "c1" && !M.ekstra("b")) return T.flaskeC + " " + (Math.abs(S.c1.tal - 0.0096) > 0.0006 ? T.flaskeCstor : T.flaskeCok);
            if (o.id === "nedt" && M.ekstra("e")) {
                x = Math.abs(M.tal("e1v") - M.tal("e2v"));
                return T.afvigE.replace("{x}", M.komma(x, 1)) + (x > 0.31 ? " " + T.afvigEstor : "");
            }
            if (o.id === "haard") {
                x = S.haard.tal;
                return T.slutE.replace("{x}", M.komma(x, 1)) + (Math.abs(x - 20) > 1.6 ? " " + T.slutEstor : "");
            }
            return "";
        }
    });
}());
