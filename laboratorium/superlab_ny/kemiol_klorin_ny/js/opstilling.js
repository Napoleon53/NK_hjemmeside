/* =====================================================================
   opstilling.js - bordet til "Iodometrisk titrering: Hypochlorit i klorin"

   Vejledningens apparatur og kemikalier (Kemiolympiaden, oevelse 2).
   Alt er data; udstyret staar i laboratoriet/js/udstyr.js, og det, som
   pipetterne, maalekolben og omroereren kan, i
   laboratoriet/js/titrerudstyr.js.

   Tallene: 0,700 g kaliumiodat i 250 mL er 0,01308 M. 25,00 mL af den
   giver 0,981 mmol diiod og kraever 19,6 mL 0,100 M natriumthiosulfat.
   Klorinen er omkring 0,60 M (45 g/L), saa 2,00 mL kraever 24 mL.
   Vejledningen fortynder klorinen 10 gange; her titreres der direkte paa
   2,00 mL, som i oevelse 1.

   FLASKERNE ER IKKE HELT DET, DER STAAR PAA DEM: natriumthiosulfaten er
   0,0970-0,1030 M og klorinen 0,585-0,620 M. Tallene trækkes, foerste gang
   siden aabnes, og igen ved Start forfra; de huskes sammen med journalen.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }
    function r(a, b) { return a + Math.random() * (b - a); }

    /* ----- Flaskernes indhold ------------------------------------------ */
    var NOEGLE = "nk-kemiol2-flasker" + (/[?&]proeve/.test(window.location.search) ? "-proeve" : "");
    var F = NK.FLASKER = {
        c: 0.1, klor: 0.6,
        nye: function () {
            F.c = r(0.097, 0.103);
            F.klor = r(0.585, 0.62);
            try { window.localStorage.setItem(NOEGLE, JSON.stringify({ c: F.c, k: F.klor })); } catch (e) { /* uden lager */ }
        },
        hent: function () {
            try {
                var t = JSON.parse(window.localStorage.getItem(NOEGLE));
                if (t && t.c > 0.09 && t.c < 0.11 && t.k > 0.5 && t.k < 0.7) { F.c = t.c; F.klor = t.k; return true; }
            } catch (e) { /* uden lager */ }
            return false;
        }
    };
    if (!F.hent()) F.nye();
    F.indhold = {
        titrant: function () { return opl(250, { "Na+": F.c * 2000, "S2O32-": F.c * 1000 }); },
        klorin: function () { return opl(250, { "Na+": F.klor * 2000, "ClO-": F.klor * 1000, "Cl-": F.klor * 1000 }); }
    };

    /* ----- Bordets maal ------------------------------------------------ */
    var BREDDE = 1150, HOEJDE = 650, BORD = 500, DYBDE = 64, FORREST = BORD + DYBDE, HYLDE = 250;

    NK.Udstyr.tilfoej("fuldpipette2", {
        sprite: null, b: 14, h: 180, anker: { x: 0, y: 0 },
        kan: { pipette: true }, mL: 2, spredning: 0.008, laengde: 180, krop: { y0: 86, y1: 110, b: 7.5 },
        glas: true, fylder: 1, skalaklasse: "fri",
        friFordi: "en fuldpipette på 2 mL er over 30 cm lang; den er tegnet i knap halv længde, så den kan hænge på skinnen",
        titel: "pipetten på 2 mL", overskrift: "fuldpipette, 2 mL"
    });

    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";

    NK.OPSTILLING = [
        /* ----- Bageste raekke ------------------------------------------- */
        { navn: "vaegt", type: "vaegt", p: { x: 44, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true, nulstillerSelv: true },
        /* En spatelfuld kaliumiodat er 0,16-0,18 g, saa fire giver 0,65-0,72 g */
        { navn: "baad", type: "vejebaad", sigterBredt: true, paa: "vaegt", x: 114, spatelGram: [0.012, 0.03], modtager: 3, bliverPaa: true, flaskeHjem: true, fyldGram: true },
        { navn: "kio3", type: "pulverglas", x: 240, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "KIO₃", titel: "glasset med kaliumiodat", overskrift: "glas med kaliumiodat",
          indhold: { V: 0, T: 20, umol: { "KIO3(s)": 60000 } }, pulverMaks: 60000, spatelGram: [0.164, 0.178] },

        { navn: "roerer", type: "magnetroerer", x: 395, y: BORD + 6 },
        { navn: "buret", type: "buret", x: 380, roerer: "roerer", tragtSelv: true, holdHane: true, aflaesBund: true, luft: 0.3, overskrift: "burette" },
        { navn: "affald", type: "baegerLille", underBuret: "buret", x: 395, magnet: false, maerkat: { tekst: "affald", x: 21, y: 56, b: 31, str: 9 },
          titel: "affaldsbægeret", overskrift: "affaldsbæger" },

        { navn: "maaleglas", type: "maaleglas50", sigterBredt: true, x: 566 },
        { navn: "kolbe1", type: "kolbe", x: 654, modtager: 40, titel: "kolbe 1", overskrift: "konisk kolbe 1", maerkat: { tekst: "1", x: 48, y: 47, b: 17 } },
        { navn: "kolbe2", type: "kolbe", x: 758, modtager: 40, titel: "kolbe 2", overskrift: "konisk kolbe 2", maerkat: { tekst: "2", x: 48, y: 47, b: 17 } },
        { navn: "maalekolbe", type: "maalekolbe250", sigterBredt: true, x: 868, titel: "målekolben", overskrift: "målekolbe, 250 mL" },
        { navn: "vand", type: "sproejteflaske", sigterBredt: true, x: 1088, y: 330, titel: "sprøjteflasken med demineraliseret vand",
          overskrift: "sprøjteflaske med demineraliseret vand", etiket: ["H₂O", "vand"], indhold: opl(500, {}) },

        /* ----- Flaskehylden paa vaeggen ---------------------------------- */
        { navn: "titrant", type: "flaske", sigterBredt: true, x: 500, y: HYLDE, etiket: ["Na₂S₂O₃", "ca. 0,1 M"],
          titel: "flasken med natriumthiosulfat", overskrift: "flaske med natriumthiosulfat", indhold: F.indhold.titrant() },
        { navn: "syre", type: "flaske", sigterBredt: true, x: 562, y: HYLDE, etiket: ["H₂SO₄", "1 M"],
          titel: "flasken med svovlsyre", overskrift: "flaske med svovlsyre", indhold: opl(250, { "H+": 2000, "SO42-": 1000 }) },
        { navn: "ki", type: "pulverglas", x: 634, y: HYLDE, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "KI", titel: "glasset med kaliumiodid", overskrift: "glas med kaliumiodid",
          indhold: { V: 0, T: 20, umol: { "KI(s)": 300000 } }, pulverMaks: 300000, spatelGram: [0.47, 0.53] },
        { navn: "stivelse", type: "draabeflaske", sigterBredt: true, x: 712, y: HYLDE, etiket: ["stivelse"],
          titel: "dråbeflasken med stivelse", overskrift: "dråbeflaske med stivelse", indhold: opl(60, { "stivelse": 30 }) },
        { navn: "klorin", type: "flaske", sigterBredt: true, x: 780, y: HYLDE, etiket: ["klorin", "45 g/L"],
          titel: "flasken med klorin", overskrift: "flaske med klorin", indhold: F.indhold.klorin() },

        { navn: "ophaeng", type: "ophaeng", p: { x: 952, y: 176, v: 0 }, pladser: 2, afstand: 42 },
        { navn: "pipette2", type: "fuldpipette2", ophaeng: "ophaeng", krog: 0 },
        { navn: "pipette25", type: "fuldpipette25", ophaeng: "ophaeng", krog: 1 },

        /* ----- Forreste raekke ------------------------------------------- */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 292, y: FORREST - 2 },
        { navn: "prop", type: "prop", x: 868, y: FORREST, skala: 0.7, skalaFordi: "målekolbens hals er smallere end den kolbehals, proppen er tegnet til",
          titel: "proppen til målekolben", overskrift: "prop til målekolben" },
        { navn: "dunk", type: "affaldsdunk", x: 1050, y: FORREST, etiket: ["AFFALD", "kemikalier"], titel: "affaldsbeholderen", overskrift: "affaldsbeholder" },
        { navn: "papir", type: "koekkenrulle", x: 372, y: FORREST }
    ];

    delete NK.Sprites.FILER.kaffekop;

    /* ----- Bord og zoom ----------------------------------------------------
       Thiosulfat er brugt op, saa snart draaben er blandet, og vises foerst,
       naar der ikke er mere diiod. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [{ x0: 470, x1: 822, y: HYLDE }, { x0: 1036, x1: 1144, y: 330 }],
        bagBord: { y: 358, skala: NK.PLAN.bagBord },
        roligHaand: 1.7,
        boble: { x: 172, y: 232 }, bobleR: 135, bobleViger: true, bobleIndhold: 0.9, partikler: 10, partikelRef: 20,
        bobleUsynlig: { "S2O32-": ["I2", "stivelseI2"], "stivelse": ["stivelseI2"] },
        tilskuere: { centrale: ["KIO3(s)", "IO3-", "ClO-", "I-", "I2", "S2O32-", "S4O62-", "stivelseI2"], ogsaaFaa: true, med: ["stivelse"] }
    };
}());
