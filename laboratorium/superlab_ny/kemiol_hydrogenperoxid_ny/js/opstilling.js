/* =====================================================================
   opstilling.js - bordet til "Permanganattitrering: Hydrogenperoxid"

   Vejledningens apparatur og kemikalier (Kemiolympiaden, oevelse 3).
   Alt er data; udstyret staar i laboratoriet/js/udstyr.js, og det, som
   pipetten, omroereren og elkedlen kan, i laboratoriet/js/titrerudstyr.js.

   Tallene: 0,180 g kaliumoxalat-monohydrat er 0,977 mmol og kraever
   19,5 mL 0,0200 M kaliumpermanganat. Hydrogenperoxid paa 3,00 % er
   0,882 M, saa 1,00 mL kraever 17,6 mL. Vejledningen fortynder den 10
   gange og titrerer 10,00 mL; det er den samme stofmaengde.

   FLASKERNE ER IKKE HELT DET, DER STAAR PAA DEM: kaliumpermanganaten er
   0,0194-0,0206 M og hydrogenperoxiden 2,90-3,08 %. Tallene trækkes,
   foerste gang siden aabnes, og igen ved Start forfra; de huskes sammen
   med journalen.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }
    function r(a, b) { return a + Math.random() * (b - a); }

    /* ----- Flaskernes indhold ------------------------------------------ */
    var NOEGLE = "nk-kemiol3-flasker" + (/[?&]proeve/.test(window.location.search) ? "-proeve" : "");
    var F = NK.FLASKER = {
        c: 0.02, procent: 3,
        nye: function () {
            F.c = r(0.0194, 0.0206);
            F.procent = r(2.9, 3.08);
            try { window.localStorage.setItem(NOEGLE, JSON.stringify({ c: F.c, p: F.procent })); } catch (e) { /* uden lager */ }
        },
        hent: function () {
            try {
                var t = JSON.parse(window.localStorage.getItem(NOEGLE));
                if (t && t.c > 0.018 && t.c < 0.022 && t.p > 2.5 && t.p < 3.5) { F.c = t.c; F.procent = t.p; return true; }
            } catch (e) { /* uden lager */ }
            return false;
        },
        /* Hydrogenperoxid i mM (densitet 1,00) */
        h2o2: function () { return F.procent * 10 / 34.01 * 1000; }
    };
    if (!F.hent()) F.nye();
    F.indhold = {
        titrant: function () { return opl(250, { "K+": F.c * 1000, "MnO4-": F.c * 1000 }); },
        /* Natriumionerne hoerer til det stof, der stabiliserer opløsningen.
           forsoeg.js kender portionen paa dem, naar hydrogenperoxiden er
           brugt op. */
        h2o2: function () { return opl(250, { "H2O2": F.h2o2(), "Na+": 20, "Cl-": 20 }); }
    };

    /* ----- Bordets maal ------------------------------------------------ */
    var BREDDE = 1150, HOEJDE = 650, BORD = 500, DYBDE = 64, FORREST = BORD + DYBDE, HYLDE = 250;

    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";

    NK.OPSTILLING = [
        /* ----- Bageste raekke ------------------------------------------- */
        { navn: "vaegt", type: "vaegt", p: { x: 44, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true, nulstillerSelv: true },
        /* En spatelfuld kaliumoxalat er 38-49 mg, saa fire giver 0,152-0,196 g */
        { navn: "baad", type: "vejebaad", sigterBredt: true, paa: "vaegt", x: 114, spatelGram: [0.004, 0.012], modtager: 3, bliverPaa: true, flaskeHjem: true, fyldGram: true },
        { navn: "oxalat", type: "pulverglas", x: 240, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "K₂C₂O₄", titel: "glasset med kaliumoxalat", overskrift: "glas med kaliumoxalat-monohydrat",
          indhold: { V: 0, T: 20, umol: { "K2C2O4(s)": 60000 } }, pulverMaks: 60000, spatelGram: [0.038, 0.049] },

        { navn: "roerer", type: "magnetroerer", x: 395, y: BORD + 6 },
        { navn: "buret", type: "buret", x: 380, roerer: "roerer", tragtSelv: true, holdHane: true, aflaesKant: true, luft: 0.3, overskrift: "burette" },
        { navn: "affald", type: "baegerLille", underBuret: "buret", x: 395, magnet: false, maerkat: { tekst: "affald", x: 21, y: 56, b: 31, str: 9 },
          titel: "affaldsbægeret", overskrift: "affaldsbæger" },

        { navn: "maaleglas", type: "maaleglas50", sigterBredt: true, x: 566, tauLuft: 600, varmtVand: true },
        { navn: "kolbe1", type: "kolbe", x: 642, modtager: 60, tauLuft: 900, varmtVand: true, titel: "kolbe 1", overskrift: "konisk kolbe 1", maerkat: { tekst: "1", x: 48, y: 47, b: 17 } },
        { navn: "kolbe2", type: "kolbe", x: 736, modtager: 60, tauLuft: 900, varmtVand: true, titel: "kolbe 2", overskrift: "konisk kolbe 2", maerkat: { tekst: "2", x: 48, y: 47, b: 17 } },
        /* Elkedlen er lige kogt og holder vandet varmt */
        { navn: "kedel", type: "kedel", sigterBredt: true, x: 846, holderT: 95, titel: "elkedlen", overskrift: "elkedel med varmt vand", indhold: { V: 900, T: 95, mM: {} } },
        { navn: "vand", type: "sproejteflaske", sigterBredt: true, x: 1096, y: 330, titel: "sprøjteflasken med demineraliseret vand",
          overskrift: "sprøjteflaske med demineraliseret vand", etiket: ["H₂O", "vand"], indhold: opl(500, {}) },

        /* ----- Flaskehylden paa vaeggen ---------------------------------- */
        { navn: "titrant", type: "flaske", sigterBredt: true, x: 520, y: HYLDE, etiket: ["KMnO₄", "ca. 0,02 M"],
          titel: "flasken med kaliumpermanganat", overskrift: "flaske med kaliumpermanganat", indhold: F.indhold.titrant() },
        { navn: "syre", type: "flaske", sigterBredt: true, x: 610, y: HYLDE, etiket: ["H₂SO₄", "2 M"],
          titel: "flasken med svovlsyre", overskrift: "flaske med svovlsyre", indhold: opl(250, { "H+": 4000, "SO42-": 2000 }) },
        { navn: "h2o2", type: "flaske", sigterBredt: true, x: 700, y: HYLDE, etiket: ["H₂O₂", "3 %"],
          titel: "flasken med hydrogenperoxid", overskrift: "flaske med hydrogenperoxid", indhold: F.indhold.h2o2() },

        { navn: "ophaeng", type: "ophaeng", p: { x: 976, y: 176, v: 0 }, pladser: 2, afstand: 42 },
        { navn: "pipette1", type: "fuldpipette1", ophaeng: "ophaeng", krog: 0 },
        { navn: "termometer", type: "termometer", ophaeng: "ophaeng", krog: 1 },

        /* ----- Forreste raekke ------------------------------------------- */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 292, y: FORREST - 2 },
        { navn: "dunk", type: "affaldsdunk", x: 1050, y: FORREST, etiket: ["AFFALD", "kemikalier"], titel: "affaldsbeholderen", overskrift: "affaldsbeholder" },
        { navn: "papir", type: "koekkenrulle", x: 372, y: FORREST }
    ];

    delete NK.Sprites.FILER.kaffekop;

    /* ----- Bord og zoom ---------------------------------------------------- */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [{ x0: 470, x1: 760, y: HYLDE }, { x0: 1048, x1: 1144, y: 330 }],
        bagBord: { y: 358, skala: NK.PLAN.bagBord },
        roligHaand: 1.7,
        boble: { x: 172, y: 232 }, bobleR: 135, bobleViger: true, bobleIndhold: 0.9, partikler: 10, partikelRef: 20,
        tilskuere: { centrale: ["K2C2O4(s)", "C2O42-", "H2O2", "MnO4-", "Mn2+", "H+"], ogsaaFaa: true, med: [] }
    };
}());
