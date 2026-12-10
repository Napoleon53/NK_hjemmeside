/* =====================================================================
   data.js - det, de fire faner deler

   Runde T28 (5. dec. 2026): opgaverne staar nu i hver sin fil
   (data_lys.js, data_spektrum.js, data_konj.js og data_chrom.js) paa
   ../faelles/opgavemotor.js. Her staar kun tabelvaerdierne for
   farvestofferne paa fane 4 (λmax og spektrets toppe). Farven regnes af
   toppene i js/farve.js, og selvtesten tjekker, at den passer til svaret.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* Fane 4: toppene er tabelvaerdier (λmax i nm), farve er svaret i opgaven */
    D.CH = [
        { id: "stilben", navn: "Stilben", toppe: [{ c: 295, w: 16, h: 1.25 }, { c: 229, w: 10, h: 0.55 }], lmax: 295, farve: "Farveløs" },
        { id: "smoergult", navn: "Smørgult", toppe: [{ c: 408, w: 40, h: 1.3 }, { c: 250, w: 14, h: 0.4 }], lmax: 408, farve: "Gul" },
        { id: "betacaroten", navn: "β-caroten",
          toppe: [{ c: 425, w: 13, h: 0.95 }, { c: 451, w: 14, h: 1.3 }, { c: 478, w: 13, h: 1.12 }, { c: 275, w: 12, h: 0.15 }], lmax: 451, farve: null },
        { id: "indigo", navn: "Indigo", toppe: [{ c: 606, w: 40, h: 1.3 }, { c: 286, w: 14, h: 0.6 }], lmax: 606, farve: "Blå" },
        { id: "allura", navn: "E129", toppe: [{ c: 509, w: 36, h: 1.3 }, { c: 445, w: 30, h: 0.4 }, { c: 320, w: 16, h: 0.45 }], lmax: 504, farve: "Rød" }
    ];

    NK.Data = D;
}());
