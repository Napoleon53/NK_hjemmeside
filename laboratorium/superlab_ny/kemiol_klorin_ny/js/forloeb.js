/* =====================================================================
   forloeb.js - vejledningens trin som betingelser
   Byggestenene staar i kemiol_faelles/js/trin.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, FS = NK.FORSOEG, H = NK.TRIN;
    var trin = H.trin, post = H.post, V = H.V, A = "del1", E = "del2";

    /* Maalekolben med det afvejede kaliumiodat; er den brugt, er trinnet gjort */
    function kolbe(b, krav) { return M.over("b1") || M.har("b1e") || (M.harMasse("b1") && FS.masse.gram(b.g.maalekolbe) > 0.4 && krav(b.g.maalekolbe)); }
    function std(b, krav) { return M.over("b1") || H.portion(b, "b", krav); }
    function pr(b, krav) { return M.over("e1") || H.portion(b, "e", krav); }
    function ki(c) { return FS.iodid(c) > 7500; }
    function syre(c) { return M.n(c, "SO42-") > 8000; }
    /* Titreret ned til lysegul, eller stivelsen er allerede i */
    function gul(k) {
        return function (b) {
            var c = M.glas(b);
            return !!M.TILSTAND["omslag_" + k] || M.har(k + "e") || (M.over(k) && M.kolonne(b) === k && M.titrant(c) > 3 && FS.diiod(c) < FS.GUL);
        };
    }
    function stivelse(k) {
        return function (b) { return !!M.TILSTAND["omslag_" + k] || M.har(k + "e") || (M.over(k) && M.kolonne(b) === k && M.titrant(M.glas(b)) > 1 && FS.stivelse(M.glas(b)) > 4); };
    }
    function klar(b, k) { return M.over(k) || M.klar(b, k); }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. Et trin venter aldrig paa, at
           et tal er skrevet ned: bordet husker massen og aflaesningerne. */
        raekkefoelge: {
            portion1: [], skyl1: ["portion1"], skylv1: ["skyl1"], halvt: ["skylv1"], maerke: ["halvt"], vend: ["maerke"],
            fyld: [], spids: ["fyld"], pip25: ["vend"], ki1: ["pip25"], syre1: ["ki1"], klar1: ["syre1", "spids"],
            start1: ["klar1"], gul1: ["klar1"], stiv1: ["gul1"], titrer1: ["klar1"], slut1: ["titrer1"],
            klar2: ["slut1"], start2: ["klar2"], titrer2: ["klar2"], slut2: ["titrer2"],
            start3: ["klar3"], gul3: ["klar3"], stiv3: ["gul3"], titrer3: ["klar3"], slut3: ["titrer3"],
            klar4: ["slut3"], start4: ["klar4"], titrer4: ["klar4"], slut4: ["titrer4"], regne: ["forbrug3"]
        },
        trin: [
            post(A, "afvej1", "s0m", "kio3"),
            trin(A, "portion1", "s0", function (b) { return kolbe(b, function () { return true; }); }, "maalekolbe"),
            trin(A, "skyl1", "s0", function (b) { return kolbe(b, function (c) { return V(b.g.baad) > 0.5 || V(c) > 1; }); }, "vand"),
            trin(A, "skylv1", "s0", function (b) { return kolbe(b, function (c) { return H.baadTom(b) && V(c) > 1; }); }, "baad"),
            trin(A, "halvt", "s0", function (b) { return kolbe(b, function (c) { return V(c) > 90 && M.n(c, "KIO3(s)") < 4; }); }, "vand"),
            trin(A, "maerke", "s0", function (b) { return kolbe(b, function (c) { return Math.abs(V(c) - 250) < 1.2 || c.blandetV > 20; }); }, "vand"),
            trin(A, "vend", "s0", function (b) { return kolbe(b, function (c) { return c.blandetV > 20 && V(c) <= c.blandetV + 0.3; }); }, "prop"),
            trin(A, "fyld", null, function (b) { return M.over("b1") || V(b.g.buret) > b.g.buret.type.nominel - 0.5 && M.titrant(b.g.buret) > 0.9 * V(b.g.buret); }, "titrant"),
            trin(A, "spids", null, function (b) { return M.over("b1") || H.buretKlar(b, 23); }, "buret"),
            trin(A, "pip25", "b1", function (b) { return std(b); }, "pipette25"),
            trin(A, "ki1", "b1", function (b) { return std(b, ki); }, "ki"),
            trin(A, "syre1", "b1", function (b) { return std(b, function (c) { return ki(c) && syre(c); }); }, "syre"),
            trin(A, "klar1", "b1", function (b) { return klar(b, "b1"); }, "roerer"),
            post(A, "start1", "b1s", "buret"),
            trin(A, "gul1", "b1", gul("b1"), "buret"),
            trin(A, "stiv1", "b1", stivelse("b1"), "stivelse"),
            H.omslag(A, "titrer1", "b1"),
            post(A, "slut1", "b1e", "buret"),
            H.ekstra("b", trin(A, "klar2", "b2", function (b) { return klar(b, "b2"); }, "pipette25")),
            H.ekstra("b", post(A, "start2", "b2s", "buret")),
            H.ekstra("b", H.omslag(A, "titrer2", "b2")),
            H.ekstra("b", post(A, "slut2", "b2e", "buret")),
            H.beregn(post(A, "forbrug1", "b1v", "svar")),
            H.ekstra("b", H.beregn(post(A, "forbrug2", "b2v", "svar"))),
            H.beregn(trin(A, "regnc", null, function () { return NK.REGN.cT() !== null; }, "journalknap2")),

            trin(E, "fyldE", null, function (b) { return M.over("e1") || (H.titreret("b") && H.buretKlar(b, 27)); }, "titrant"),
            trin(E, "ki3", "e1", function (b) {
                return pr(b, ki) || M.kolber(b).some(function (c) { return ki(c) && FS.ox(c) < 50 && V(c) > 15; });
            }, "ki"),
            trin(E, "pip2", "e1", function (b) { return pr(b); }, "pipette2"),
            trin(E, "syre3", "e1", function (b) { return pr(b, function (c) { return ki(c) && syre(c); }); }, "syre"),
            trin(E, "klar3", "e1", function (b) { return klar(b, "e1"); }, "roerer"),
            post(E, "start3", "e1s", "buret"),
            trin(E, "gul3", "e1", gul("e1"), "buret"),
            trin(E, "stiv3", "e1", stivelse("e1"), "stivelse"),
            H.omslag(E, "titrer3", "e1"),
            post(E, "slut3", "e1e", "buret"),
            H.ekstra("e", trin(E, "klar4", "e2", function (b) { return klar(b, "e2"); }, "ki")),
            H.ekstra("e", post(E, "start4", "e2s", "buret")),
            H.ekstra("e", H.omslag(E, "titrer4", "e2")),
            H.ekstra("e", post(E, "slut4", "e2e", "buret")),
            H.beregn(post(E, "forbrug3", "e1v", "svar")),
            H.ekstra("e", H.beregn(post(E, "forbrug4", "e2v", "svar"))),
            H.ekstra("e", H.beregn(post(E, "gen", "gen", "svar"))),
            H.beregn(trin(E, "regne", null, function () { return NK.REGN.har("gam"); }, "journalknap2"))
        ],
        udloesere: [
            H.galt("forkertGlas", "maalekolbe", function (b) { return M.kolber(b).concat([b.g.affald, b.g.maaleglas]).some(function (c) { return M.n(c, "KIO3(s)") > 300; }); }),
            H.galt("formeget", "vaegt", function (b) { return NK.Stof.gram(b.g.baad.indhold, "KIO3(s)") > 0.8; }),
            H.galt("overMaerket", "maalekolbe", function (b) { var c = b.g.maalekolbe; return FS.masse.gram(c) > 0.3 && V(c) > 252; }),
            H.galt("syreFoerst", "ki", function (b) { return M.kolber(b).some(function (c) { return FS.klor(c) > 500 && M.n(c, "SO42-") > 500 && FS.iodid(c) < 1000; }); }),
            H.galt("tidligStivelse", "stivelse", function (b) { return M.kolber(b).some(function (c) { return FS.stivelse(c) > 1 && FS.diiod(c) > 3; }); }),
            H.galt("udenStivelse", "stivelse", function (b) { var c = M.glas(b); return !!M.aktiv() && !!c && M.titrant(c) > 5 && FS.stivelse(c) < 1 && FS.diiod(c) < 0.12; }),
            H.galt("overtitreret", "buret", function (b) {
                var c = M.glas(b);
                return !!M.aktiv() && !!c && M.titrant(c) > 5 && FS.stivelse(c) > 1 && M.n(c, "S2O32-") > 60;
            }),
            H.galt("ufortyndet", "pipette2", function (b) { return M.kolber(b).some(function (c) { return FS.klor(c) > 4000; }); }),
            H.galt("alleTitrant", "affald", function (b) { return M.titrant(b.g.affald) > 15; })
        ],
        flagFraKode: [],
        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
