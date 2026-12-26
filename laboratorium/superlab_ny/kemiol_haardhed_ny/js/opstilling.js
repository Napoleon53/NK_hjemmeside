/* =====================================================================
   opstilling.js - bordet til "EDTA-titrering: Vandets hårdhed"

   Vejledningens apparatur og kemikalier (Kemiolympiaden, oevelse 4).
   Alt er data; udstyret staar i laboratoriet/js/udstyr.js, og det, som
   pipetten, maalekolben og omroereren kan, i
   laboratoriet/js/titrerudstyr.js.

   Tallene: 0,200 g calciumcarbonat i 250 mL er 7,99 mM. 25,00 mL af den
   kraever 20,8 mL EDTA paa 0,0096 M. Postevandet har 3,2 mM
   calciumioner og 0,37 mM magnesiumioner, altsaa 20 °dH, og 50,00 mL af
   det kraever 18,6 mL.

   EDTA-FLASKEN: c er den koncentration af EDTA, der er fri til at binde
   metalioner (0,0093-0,0099 M). Oven i er der 0,5 mM EDTA, som allerede
   har bundet magnesium; det er det, der goer omslaget tydeligt. Tallene
   trækkes, foerste gang siden aabnes, og igen ved Start forfra; de huskes
   sammen med journalen.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }
    function r(a, b) { return a + Math.random() * (b - a); }

    /* ----- Flaskernes indhold ------------------------------------------ */
    var NOEGLE = "nk-kemiol4-flasker" + (/[?&]proeve/.test(window.location.search) ? "-proeve" : "");
    var F = NK.FLASKER = {
        c: 0.0096, ca: 3.2, mg: 0.37, MGY: 0.5,
        nye: function () {
            F.c = r(0.0093, 0.0099);
            F.ca = r(3.1, 3.3);
            try { window.localStorage.setItem(NOEGLE, JSON.stringify({ c: F.c, ca: F.ca })); } catch (e) { /* uden lager */ }
        },
        hent: function () {
            try {
                var t = JSON.parse(window.localStorage.getItem(NOEGLE));
                if (t && t.c > 0.008 && t.c < 0.011 && t.ca > 2.5 && t.ca < 4) { F.c = t.c; F.ca = t.ca; return true; }
            } catch (e) { /* uden lager */ }
            return false;
        }
    };
    if (!F.hent()) F.nye();
    F.indhold = {
        titrant: function () { return opl(250, { "Na+": 2 * (F.c * 1000 + F.MGY), "H2Y2-": F.c * 1000, "MgY2-": F.MGY }); },
        postevand: function () { return opl(80, { "Ca2+": F.ca, "Mg2+": F.mg, "Na+": 1, "Cl-": 1 + 2 * (F.ca + F.mg) }); }
    };

    /* ----- Bordets maal ------------------------------------------------ */
    var BREDDE = 1150, HOEJDE = 650, BORD = 500, DYBDE = 64, FORREST = BORD + DYBDE, HYLDE = 250;

    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";

    NK.OPSTILLING = [
        /* ----- Bageste raekke ------------------------------------------- */
        { navn: "vaegt", type: "vaegt", p: { x: 44, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true, nulstillerSelv: true },
        /* En spatelfuld calciumcarbonat er 48-53 mg, saa fire giver 0,192-0,212 g */
        { navn: "baad", type: "vejebaad", sigterBredt: true, paa: "vaegt", x: 114, spatelGram: [0.006, 0.016], modtager: 3, bliverPaa: true, flaskeHjem: true, fyldGram: true },
        { navn: "caco3", type: "pulverglas", x: 240, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "CaCO₃", titel: "glasset med calciumcarbonat", overskrift: "glas med calciumcarbonat",
          indhold: { V: 0, T: 20, umol: { "CaCO3(s)": 100000 } }, pulverMaks: 100000, spatelGram: [0.048, 0.053] },

        { navn: "roerer", type: "magnetroerer", x: 395, y: BORD + 6 },
        { navn: "buret", type: "buret", x: 380, roerer: "roerer", tragtSelv: true, holdHane: true, aflaesBund: true, luft: 0.3, overskrift: "burette" },
        { navn: "affald", type: "baegerLille", underBuret: "buret", x: 395, magnet: false, maerkat: { tekst: "affald", x: 21, y: 56, b: 31, str: 9 },
          titel: "affaldsbægeret", overskrift: "affaldsbæger" },

        { navn: "maaleglas", type: "maaleglas50", sigterBredt: true, x: 556 },
        { navn: "baeger", type: "baegerLille", haeldAlt: true, haeldMl: 0, sigterBredt: true, x: 630, magnet: false, titel: "bægerglasset", overskrift: "bægerglas" },
        { navn: "kolbe1", type: "kolbe", x: 724, modtager: 40, titel: "kolbe 1", overskrift: "konisk kolbe 1", maerkat: { tekst: "1", x: 48, y: 47, b: 17 } },
        { navn: "kolbe2", type: "kolbe", x: 822, modtager: 40, titel: "kolbe 2", overskrift: "konisk kolbe 2", maerkat: { tekst: "2", x: 48, y: 47, b: 17 } },
        { navn: "maalekolbe", modtager: 60, type: "maalekolbe250", sigterBredt: true, x: 922, titel: "målekolben", overskrift: "målekolbe, 250 mL" },
        { navn: "vand", type: "sproejteflaske", sigterBredt: true, x: 1094, y: 330, titel: "sprøjteflasken med demineraliseret vand",
          overskrift: "sprøjteflaske med demineraliseret vand", etiket: ["H₂O", "vand"], indhold: opl(500, {}) },
        { navn: "postevand", type: "baeger100", x: 1008, magnet: false, maerkat: { tekst: "postevand", x: 26.5, y: 42, b: 46, str: 9 },
          titel: "bægerglasset med postevand", overskrift: "bægerglas med postevand", indhold: F.indhold.postevand() },

        /* ----- Flaskehylden paa vaeggen ---------------------------------- */
        { navn: "titrant", type: "flaske", sigterBredt: true, x: 500, y: HYLDE, etiket: ["EDTA", "ca. 0,01 M"],
          titel: "flasken med EDTA", overskrift: "flaske med EDTA", indhold: F.indhold.titrant() },
        { navn: "syre", type: "flaske", sigterBredt: true, x: 560, y: HYLDE, etiket: ["HCl", "2 M"],
          titel: "flasken med saltsyre", overskrift: "flaske med saltsyre", indhold: opl(250, { "H+": 2000, "Cl-": 2000 }) },
        { navn: "puffer", type: "flaske", sigterBredt: true, x: 620, y: HYLDE, etiket: ["puffer", "pH 10"],
          titel: "flasken med ammoniakpuffer", overskrift: "flaske med ammoniakpuffer", indhold: opl(250, { "NH4+": 1000, "Cl-": 1000, "NH3": 5600 }) },
        { navn: "ebt", type: "pulverglas", x: 688, y: HYLDE, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "EBT", titel: "glasset med eriochromsort T", overskrift: "glas med eriochromsort T i natriumchlorid",
          indhold: { V: 0, T: 20, umol: { "EBT-blanding": 20000000 } }, pulverMaks: 20000000, spatelGram: [0.052, 0.068] },

        { navn: "ophaeng", type: "ophaeng", p: { x: 1002, y: 180, v: 0 }, pladser: 1, afstand: 42 },
        { navn: "pipette25", type: "fuldpipette25", ophaeng: "ophaeng", krog: 0 },

        /* ----- Forreste raekke ------------------------------------------- */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 292, y: FORREST - 2 },
        { navn: "prop", type: "prop", x: 922, y: FORREST, skala: 0.7, skalaFordi: "målekolbens hals er smallere end den kolbehals, proppen er tegnet til",
          titel: "proppen til målekolben", overskrift: "prop til målekolben" },
        { navn: "dunk", type: "affaldsdunk", x: 1096, y: FORREST, etiket: ["AFFALD", "kemikalier"], titel: "affaldsbeholderen", overskrift: "affaldsbeholder" },
        { navn: "papir", type: "koekkenrulle", x: 372, y: FORREST }
    ];

    delete NK.Sprites.FILER.kaffekop;

    /* ----- Bord og zoom ----------------------------------------------------
       EDTA er bundet, saa snart draaben er blandet, og vises foerst, naar
       der ikke er flere frie metalioner. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [{ x0: 470, x1: 750, y: HYLDE }, { x0: 1044, x1: 1144, y: 330 }],
        bagBord: { y: 358, skala: NK.PLAN.bagBord },
        roligHaand: 1.7,
        boble: { x: 172, y: 232 }, bobleR: 135, bobleViger: true, bobleIndhold: 0.9, partikler: 10, partikelRef: 20,
        bobleUsynlig: { "H2Y2-": ["Ca2+", "MgEBT", "CaEBT"] },
        tilskuere: { centrale: ["CaCO3(s)", "Ca2+", "Mg2+", "H2Y2-", "CaY2-", "MgY2-", "MgEBT", "CaEBT", "EBT"], ogsaaFaa: true, med: ["NH3", "EBT-blanding"] }
    };
}());
