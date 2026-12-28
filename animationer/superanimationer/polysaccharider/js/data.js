/* =====================================================================
   data.js - det, de tre faner har til faelles (gen 3, 19. dec. 2026)

   Ordene og tallene er Kemibogens (B7.3 Disaccharider og polysaccharider):
   kondensation, glykosidbinding, α-1,4-, α-1,6- og β-1,4-glykosidbinding,
   maltose C₁₂H₂₂O₁₁, polysaccharid, (C₆H₁₀O₅)ₙ, amylose, amylopectin,
   glykogen, cellulose, hydrogenbindinger mellem cellulosekaederne, amylase,
   der spalter stivelse til maltose, hydrolyse, kostfibre, iodopløsning og
   triiodidioner, I₃⁻, inde i spiralen af amylose.
   Opgaverne staar i data_kaede.js, data_gren.js og data_iod.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* Afstanden mellem to glucoseenheder i en kaede (i ringens enheder,
       som bogens figurer af amylose og cellulose) */
    D.AFSTAND = 3.1;
    /* Amylose snor sig med seks glucoseenheder pr. omgang. Spiralen ses lidt
       skraat, saa hver omgang er en loekke (maal i sekskantens radius h) */
    D.PR_OMGANG = 6;
    D.SPIRAL = { dx: 1.25, Ry: 3.6, Rx: 3.65 };
    D.spiralPunkt = function (i, h) {
        var phi = 2 * Math.PI * (i + 0.5) / D.PR_OMGANG;    /* saa er tre enheder forrest og tre bagest */
        return { x: i * D.SPIRAL.dx * h + D.SPIRAL.Rx * h * Math.sin(phi), y: -D.SPIRAL.Ry * h * Math.cos(phi), z: Math.sin(phi) };
    };

    /* Fane 2: de tre molekyler i kaploebet har lige mange glucoseenheder.
       Hver kaede er en vej i et sekskantnet: E er et skridt til hoejre, UR skraat
       op til hoejre og DR skraat ned til hoejre (en forgrening, α-1,6). fra er
       den enhed, kaeden sidder paa. Hovedkaeden begynder til venstre ved den
       ende, der ikke spaltes. */
    D.ANTAL_GREN = 30;
    function E(n) { var a = []; for (var i = 0; i < n; i++) a.push("E"); return a.join(" "); }
    D.MOLEKYLER = [
        { id: "amylose", navn: "Amylose", spiral: true },
        { id: "amylopectin", navn: "Amylopectin", kaeder: [
            { fra: null, vej: E(14) },
            { fra: [4, 0], vej: "UR UR " + E(6) },
            { fra: [9, 0], vej: "DR DR " + E(5) }
        ] },
        { id: "glykogen", navn: "Glykogen", kaeder: [
            { fra: null, vej: E(8) },
            { fra: [1, 0], vej: "UR E" },
            { fra: [2, 0], vej: "DR E" },
            { fra: [4, 0], vej: "UR E E E" },
            { fra: [5, 0], vej: "DR E E" },
            { fra: [2, -1], vej: "UR E E" },
            { fra: [6, -1], vej: "UR E" },
            { fra: [2, 1], vej: "DR E E" },
            { fra: [6, 1], vej: "DR E" }
        ] }
    ];

    /* Farverne paa proeverne (det, man ser) */
    D.GULBRUN = "#c8892a";
    D.BLAASORT = "#1f2340";

    D.stor = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

    NK.Data = D;
}());
