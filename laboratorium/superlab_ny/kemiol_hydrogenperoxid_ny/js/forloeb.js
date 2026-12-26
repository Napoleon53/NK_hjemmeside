/* =====================================================================
   forloeb.js - vejledningens trin som betingelser
   Byggestenene staar i kemiol_faelles/js/trin.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, FS = NK.FORSOEG, H = NK.TRIN;
    var trin = H.trin, post = H.post, V = H.V, A = "del1", E = "del2";

    function std(b, krav) { return M.over("b1") || H.portion(b, "b", krav); }
    function pr(b, krav) { return M.over("e1") || H.portion(b, "e", krav); }
    function syre(c) { return M.n(c, "SO42-") > 24000; }
    function klar(b, k) { return M.over(k) || M.klar(b, k); }
    function varm(c) { return FS.temp(c) >= 60 && FS.temp(c) <= 82; }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. Et trin venter aldrig paa, at
           et tal er skrevet ned: bordet husker massen og aflaesningerne. */
        raekkefoelge: {
            spids: ["fyld"], afvej1: [], portion1: [], skyl1: ["portion1"], skylv1: ["skyl1"], syre1: ["portion1"], varm1: ["syre1"],
            klar1: ["skylv1", "varm1", "spids"], temp1: ["klar1"], start1: ["klar1"], foerste1: ["klar1"], titrer1: ["klar1"], slut1: ["titrer1"],
            afvej2: ["slut1"], klar2: ["slut1"], start2: ["klar2"], titrer2: ["klar2"], slut2: ["titrer2"],
            start3: ["klar3"], titrer3: ["klar3"], slut3: ["titrer3"],
            klar4: ["slut3"], start4: ["klar4"], titrer4: ["klar4"], slut4: ["titrer4"], regne: ["forbrug3"]
        },
        trin: [
            trin(A, "fyld", null, function (b) { return M.over("b1") || V(b.g.buret) > b.g.buret.type.nominel - 0.5 && M.titrant(b.g.buret) > 0.9 * V(b.g.buret); }, "titrant"),
            trin(A, "spids", null, function (b) { return M.over("b1") || H.buretKlar(b, 24); }, "buret"),
            post(A, "afvej1", "b1m", "oxalat"),
            trin(A, "portion1", "b1", function (b) { return M.over("b1") || (M.harMasse("b1") && std(b)); }, "baad"),
            trin(A, "skyl1", "b1", function (b) { return std(b, function (c) { return V(b.g.baad) > 0.5 || V(c) > 1; }); }, "vand"),
            trin(A, "skylv1", "b1", function (b) { return std(b, function (c) { return H.baadTom(b) && V(c) > 1; }); }, "baad"),
            trin(A, "syre1", "b1", function (b) { return std(b, syre); }, "syre"),
            trin(A, "varm1", "b1", function (b) { return std(b, function (c) { return V(c) > 52 && FS.temp(c) > 55; }); }, "kedel"),
            trin(A, "klar1", "b1", function (b) { return klar(b, "b1"); }, "roerer"),
            trin(A, "temp1", "b1", function (b) { var c = M.glas(b); return M.over("b1") || (M.klar(b, "b1") && b.g.termometer.i === c && b.g.termometer.T >= 60 && varm(c)); }, "termometer"),
            post(A, "start1", "b1s", "buret"),
            trin(A, "foerste1", "b1", function (b) {
                var c = M.glas(b);
                return !!M.TILSTAND.omslag_b1 || M.har("b1e") || (M.kolonne(b) === "b1" && M.titrant(c) > 1.5 && FS.violet(c) < 0.004);
            }, "buret"),
            H.omslag(A, "titrer1", "b1"),
            post(A, "slut1", "b1e", "buret"),
            H.ekstra("b", post(A, "afvej2", "b2m", "oxalat")),
            H.ekstra("b", trin(A, "klar2", "b2", function (b) { return klar(b, "b2"); }, "baad")),
            H.ekstra("b", post(A, "start2", "b2s", "buret")),
            H.ekstra("b", H.omslag(A, "titrer2", "b2")),
            H.ekstra("b", post(A, "slut2", "b2e", "buret")),
            H.beregn(post(A, "forbrug1", "b1v", "svar")),
            H.ekstra("b", H.beregn(post(A, "forbrug2", "b2v", "svar"))),
            H.beregn(trin(A, "regnc", null, function () { return NK.REGN.cT() !== null; }, "journalknap2")),

            trin(E, "fyldE", null, function (b) { return M.over("e1") || (H.titreret("b") && H.buretKlar(b, 21)); }, "titrant"),
            trin(E, "pip1", "e1", function (b) { return pr(b); }, "pipette1"),
            trin(E, "syre3", "e1", function (b) { return pr(b, syre); }, "syre"),
            trin(E, "vand3", "e1", function (b) { return pr(b, function (c) { return syre(c) && V(c) > 50; }); }, "vand"),
            trin(E, "klar3", "e1", function (b) { return klar(b, "e1"); }, "roerer"),
            post(E, "start3", "e1s", "buret"),
            H.omslag(E, "titrer3", "e1"),
            post(E, "slut3", "e1e", "buret"),
            H.ekstra("e", trin(E, "klar4", "e2", function (b) { return klar(b, "e2"); }, "pipette1")),
            H.ekstra("e", post(E, "start4", "e2s", "buret")),
            H.ekstra("e", H.omslag(E, "titrer4", "e2")),
            H.ekstra("e", post(E, "slut4", "e2e", "buret")),
            H.beregn(post(E, "forbrug3", "e1v", "svar")),
            H.ekstra("e", H.beregn(post(E, "forbrug4", "e2v", "svar"))),
            H.ekstra("e", H.beregn(post(E, "gen", "gen", "svar"))),
            H.beregn(trin(E, "regne", null, function () { return NK.REGN.har("pct"); }, "journalknap2"))
        ],
        udloesere: [
            H.galt("forkertGlas", "kolbe1", function (b) { return [b.g.affald, b.g.maaleglas].some(function (c) { return M.n(c, "K2C2O4(s)") > 200; }); }),
            H.galt("formeget", "vaegt", function (b) { return NK.Stof.gram(b.g.baad.indhold, "K2C2O4(s)") > 0.24; }),
            /* Farven bliver haengende, fordi reaktionen er for langsom */
            H.galt("kold", "kedel", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && FS.kolonneAf(c) === "b" && FS.ox(c) > 50 && FS.temp(c) < 45 && FS.violet(c) > 0.1; }),
            H.galt("hastvaerk", "buret", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && FS.kolonneAf(c) === "b" && FS.ox(c) > 50 && FS.temp(c) >= 45 && FS.violet(c) > 0.6; }),
            H.galt("udenSyre", "syre", function (b) { var c = M.glas(b); return !!c && c !== b.g.affald && !!FS.kolonneAf(c) && M.titrant(c) > 0.5 && M.n(c, "SO42-") < 1000; }),
            H.galt("overtitreret", "buret", function (b) {
                var c = M.glas(b);
                return !!M.aktiv() && !!c && M.titrant(c) > 5 && FS.ox(c) < 25 && M.n(c, "H2O2") < 25 && M.n(c, "MnO4-") > 22;
            }),
            H.galt("ufortyndet", "pipette1", function (b) { return M.kolber(b).some(function (c) { return M.n(c, "H2O2") > 2500; }); }),
            H.galt("alleTitrant", "affald", function (b) { return M.titrant(b.g.affald) > 15; })
        ],
        flagFraKode: [],
        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
