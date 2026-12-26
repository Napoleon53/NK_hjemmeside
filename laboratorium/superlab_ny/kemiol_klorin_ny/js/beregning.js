/* beregning.js - opgaverne i journalen; motoren er kemiol_faelles/js/regnestykke.js */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, post = R.post, svar = R.svar, fast = R.fast;

    R.opsaet({
        S: {
            m: { s: "m(KIO₃)", v: post("s0m"), e: R.MASSE, g: "g", tol: 0.0001 },
            M: { s: "M(KIO₃)", v: fast(214.00), e: R.MOLAR, g: "g/mol", tol: 0.0011 },
            ns: { s: "n(KIO₃)", v: svar("nkio"), e: R.MOL, g: "mol", tol: 0.004 },
            Vk: { s: "V(målekolbe)", v: fast(0.25), e: R.VOL, g: "L", tol: 0.0001 },
            cs: { s: "c(KIO₃)", v: svar("ckio"), e: R.KONC, g: "M", tol: 0.004 },
            Vp: { s: "V(pipette)", v: fast(0.025), e: R.VOL, g: "L", tol: 0.0001 },
            nt: { s: "n(S₂O₃²⁻)", v: svar("nthio"), e: R.MOL, g: "mol", tol: 0.004 },
            v1: { s: "V(Na₂S₂O₃)", v: post("b1v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            v2: { s: "V(Na₂S₂O₃)", v: post("b2v", 0.001), e: R.VOL, g: "L", tol: 0.0004 },
            c1: { s: "c₁", v: svar("c1"), e: R.KONC, g: "M", tol: 0.004 },
            c2: { s: "c₂", v: svar("c2"), e: R.KONC, g: "M", tol: 0.004 },
            c: { s: "c(Na₂S₂O₃)", v: function () { return R.cT(); }, e: R.KONC, g: "M", tol: 0.004 },
            V: { s: "V(Na₂S₂O₃)", v: function () { return M.forbrug() * 0.001; }, e: R.VOL, g: "L", tol: 0.0006 },
            nk: { s: "n(ClO⁻)", v: svar("nclo"), e: R.MOL, g: "mol", tol: 0.004 },
            Vkl: { s: "V(klorin)", v: fast(0.002), e: R.VOL, g: "L", tol: 0.0001 },
            ck: { s: "c(NaClO)", v: svar("cclo"), e: R.KONC, g: "M", tol: 0.004 },
            Mk: { s: "M(NaClO)", v: fast(74.44), e: R.MOLAR, g: "g/mol", tol: 0.0011 }
        },
        OPG: [
            { id: "afio3", afsnit: "b", fast: true, afstem: { v: [[1, "IO₃⁻", { I: 1, O: 3 }, -1], [5, "I⁻", { I: 1 }, -1], [6, "H⁺", { H: 1 }, 1]],
                                                h: [[3, "I₂", { I: 2 }, 0], [3, "H₂O", { H: 2, O: 1 }, 0]] } },
            { id: "nkio", afsnit: "b", kol: "s0", ud: "n(KIO₃)", over: ["m"], under: ["M"], brikker: ["M", "Vk", "m"], enhed: "mol", dec: 6 },
            { id: "ckio", afsnit: "b", kol: "s0", ud: "c(KIO₃)", over: ["ns"], under: ["Vk"], brikker: ["Vk", "Vp", "ns"], enhed: "M", dec: 5, konc: true },
            { id: "nio3", afsnit: "b", kol: "s0", ud: "n(IO₃⁻)", over: ["cs", "Vp"], under: [], brikker: ["Vk", "cs", "Vp"], enhed: "mol", dec: 7 },
            { id: "ni2", afsnit: "b", kol: "s0", ud: "n(I₂)", ens: "nio3", lig: "n(IO₃⁻)", faktor: 3 },
            { id: "nthio", afsnit: "b", kol: "s0", ud: "n(S₂O₃²⁻)", ens: "ni2", lig: "n(I₂)", faktor: 2 },
            { id: "c1", afsnit: "b", kol: "b1", ud: "c(Na₂S₂O₃)", over: ["nt"], under: ["v1"], brikker: ["v1", "Vp", "nt"], enhed: "M", dec: 4, konc: true },
            { id: "c2", afsnit: "b", kol: "b2", ekstra: true, ud: "c(Na₂S₂O₃)", over: ["nt"], under: ["v2"], brikker: ["v2", "Vp", "nt"], enhed: "M", dec: 4, konc: true },
            { id: "cgen", afsnit: "b", ekstra: true, ud: "c(Na₂S₂O₃)", plus: ["c1", "c2"], enhed: "M", dec: 4 },

            { id: "afclo", afsnit: "e", fast: true, afstem: { v: [[1, "ClO⁻", { Cl: 1, O: 1 }, -1], [2, "I⁻", { I: 1 }, -1], [2, "H⁺", { H: 1 }, 1]],
                                                h: [[1, "Cl⁻", { Cl: 1 }, -1], [1, "I₂", { I: 2 }, 0], [1, "H₂O", { H: 2, O: 1 }, 0]] } },
            { id: "nth", afsnit: "e", ud: "n(S₂O₃²⁻)", over: ["c", "V"], under: [], brikker: ["V", "Vkl", "c"], enhed: "mol", dec: 6 },
            { id: "ni", afsnit: "e", ud: "n(I₂)", ens: "nth", lig: "n(S₂O₃²⁻)", faktor: 0.5, ord: "½" },
            { id: "nclo", afsnit: "e", ud: "n(ClO⁻)", ens: "ni", lig: "n(I₂)" },
            { id: "cclo", afsnit: "e", ud: "c(NaClO)", over: ["nk"], under: ["Vkl"], brikker: ["Vkl", "V", "nk"], enhed: "M", dec: 3, konc: true },
            { id: "gam", afsnit: "e", ud: "γ(NaClO)", over: ["ck", "Mk"], under: [], brikker: ["Mk", "Vkl", "ck"], enhed: "g/L", dec: 1 }
        ],
        efter: function (o) {
            var S = R.SVAR, x;
            if (o.id === "cgen" && S.c1 && S.c2) {
                x = Math.abs(S.c1.tal - S.c2.tal) / S.cgen.tal * 100;
                return T.afvigC.replace("{x}", M.komma(x, 1)) + (x > 2.5 ? " " + T.afvigCstor : "");
            }
            if (o.id === "c1" && !M.ekstra("b")) return T.flaskeC + " " + (Math.abs(S.c1.tal - 0.1) > 0.006 ? T.flaskeCstor : T.flaskeCok);
            if (o.id === "nth" && M.ekstra("e")) {
                x = Math.abs(M.tal("e1v") - M.tal("e2v"));
                return T.afvigE.replace("{x}", M.komma(x, 1)) + (x > 0.31 ? " " + T.afvigEstor : "");
            }
            if (o.id === "gam") {
                x = Math.abs(S.gam.tal - 45) / 45 * 100;
                return T.slutE.replace("{x}", M.komma(S.gam.tal, 1)).replace("{y}", M.komma(x, 1)) + (x > 7 ? " " + T.slutEstor : "");
            }
            return "";
        }
    });
}());
