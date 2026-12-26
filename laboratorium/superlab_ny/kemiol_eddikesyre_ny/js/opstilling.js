/* =====================================================================
   opstilling.js - bordet til "Syre-basetitrering: Eddikesyre i eddike"

   Vejledningens apparatur og kemikalier (Kemiolympiaden, oevelse 1).
   Alt er data; udstyret staar i laboratoriet/js/udstyr.js, og det, som
   fuldpipetter, maalekolbe, omroerer og pH-meter kan, i
   laboratoriet/js/titrerudstyr.js.

   Tallene: 0,180 g benzoesyre er 1,474 mmol og kraever 14,7 mL 0,100 M
   NaOH. Eddike paa 5,00 % er 0,833 M, saa 2,00 mL kraever 16,7 mL.
   Fortyndet 10 gange kraever 25,00 mL af den 20,8 mL NaOH.

   FLASKERNE ER IKKE HELT DET, DER STAAR PAA DEM: natriumhydroxiden er
   0,0975-0,1015 M og eddiken 4,85-5,15 %. Derfor skal NaOH indstilles, og
   derfor er elevens resultat hans eget. Tallene trækkes, foerste gang
   siden aabnes, og igen ved Start forfra; de huskes sammen med
   journalen, saa en genindlaesning ikke bytter flasker midt i det hele.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }
    function r(a, b) { return a + Math.random() * (b - a); }

    /* ----- Flaskernes indhold ------------------------------------------ */
    var NOEGLE = "nk-kemiol1-flasker" + (/[?&]proeve/.test(window.location.search) ? "-proeve" : "");
    var F = NK.FLASKER = {
        c: 0.1, procent: 5,
        /* Eddikesyren i eddike med masseprocenten p, i mM (densitet 1,00) */
        eddikeMM: function () { return F.procent * 10 / 60.05 * 1000; },
        nye: function () {
            F.c = r(0.0975, 0.1015);
            F.procent = r(4.85, 5.15);
            try { window.localStorage.setItem(NOEGLE, JSON.stringify({ c: F.c, p: F.procent })); } catch (e) { /* uden lager */ }
        },
        hent: function () {
            try {
                var t = JSON.parse(window.localStorage.getItem(NOEGLE));
                if (t && t.c > 0.09 && t.c < 0.11 && t.p > 4 && t.p < 6) { F.c = t.c; F.procent = t.p; return true; }
            } catch (e) { /* uden lager */ }
            return false;
        }
    };
    if (!F.hent()) F.nye();
    F.naoh = function () { return opl(250, { "Na+": F.c * 1000, "OH-": F.c * 1000 }); };
    F.eddike = function () { return opl(250, { "HAc": F.eddikeMM() }); };

    /* ----- Bordets maal ------------------------------------------------ */
    var BREDDE = 1150;
    var HOEJDE = 650;
    var BORD = 500;
    var DYBDE = 64;
    var FORREST = BORD + DYBDE;
    var BOBLE = { x: 172, y: 232 };
    var BOBLE_R = 135;
    var HYLDE = 250;
    var KEMICHAEL = { y: 358, skala: NK.PLAN.bagBord };

    /* Pipetten paa 2 mL er de andres mindste soester (titrerudstyr.js) */
    NK.Udstyr.tilfoej("fuldpipette2", {
        sprite: null, b: 14, h: 180, anker: { x: 0, y: 0 },
        kan: { pipette: true }, mL: 2, spredning: 0.008, laengde: 180, krop: { y0: 86, y1: 110, b: 7.5 },
        glas: true, fylder: 1, skalaklasse: "fri",
        friFordi: "en fuldpipette på 2 mL er over 30 cm lang; den er tegnet i knap halv længde, så den kan hænge på skinnen",
        titel: "pipetten på 2 mL", overskrift: "fuldpipette, 2 mL"
    });

    /* Pulverglassets skala og grunden er sb2.4's og sc2.7's (F73, M8). En
       spatelfuld benzoesyre er 38-49 mg, saa fire giver 0,152-0,196 g. */
    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";

    /* sigterBredt: maa slippes hvor som helst paa det glas, der haeldes i
       (titrerudstyr.js) */
    NK.OPSTILLING = [
        /* ----- Bageste raekke ------------------------------------------- */
        { navn: "vaegt", type: "vaegt", p: { x: 44, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true, nulstillerSelv: true },
        { navn: "baad", type: "vejebaad", sigterBredt: true, paa: "vaegt", x: 114, spatelGram: [0.004, 0.012], modtager: 3, bliverPaa: true, flaskeHjem: true, fyldGram: true },
        { navn: "benzoesyre", type: "pulverglas", x: 240, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "benzoesyre", titel: "glasset med benzoesyre", overskrift: "glas med benzoesyre",
          indhold: { V: 0, T: 20, umol: { "benzoesyre(s)": 30000000 } }, pulverMaks: 30000000, spatelGram: [0.038, 0.049] },

        /* Buretten staar over magnetomroereren. Den fyldes i ét traek, og
           de foerste 0,3 mL af det overskydende fylder spidsen. */
        { navn: "roerer", type: "magnetroerer", x: 395, y: BORD + 6 },
        { navn: "buret", type: "buret", x: 380, roerer: "roerer", tragtSelv: true, holdHane: true, aflaesBund: true, luft: 0.3,
          overskrift: "burette" },
        { navn: "affald", type: "baegerLille", underBuret: "buret", x: 395, magnet: false, maerkat: { tekst: "affald", x: 21, y: 56, b: 31, str: 9 },
          titel: "affaldsbægeret", overskrift: "affaldsbæger" },

        /* Mellem buretten og maaleglasset er der plads til det glas, der
           flyttes fra omroereren (ledigtSted) */
        { navn: "maaleglas", type: "maaleglas50", sigterBredt: true, x: 566 },
        { navn: "kolbe1", type: "kolbe", x: 652, modtager: 40, titel: "kolbe 1", overskrift: "konisk kolbe 1",
          maerkat: { tekst: "1", x: 48, y: 47, b: 17 } },
        { navn: "kolbe2", type: "kolbe", x: 754, modtager: 40, titel: "kolbe 2", overskrift: "konisk kolbe 2",
          maerkat: { tekst: "2", x: 48, y: 47, b: 17 } },
        { navn: "maalekolbe", type: "maalekolbe", x: 848, titel: "målekolben", overskrift: "målekolbe, 100 mL" },
        { navn: "vand", type: "sproejteflaske", sigterBredt: true, x: 1100, y: 330, titel: "sprøjteflasken med demineraliseret vand",
          overskrift: "sprøjteflaske med demineraliseret vand", etiket: ["H₂O", "vand"], indhold: opl(500, {}) },
        { navn: "puffer7", type: "pufferglas", x: 760, y: HYLDE, puffer: 7, etiket: ["puffer", "pH 7,00"],
          titel: "glasset med puffer pH 7,00", overskrift: "glas med puffer, pH 7,00",
          indhold: opl(40, { "Na+": 50, "Cl-": 50 }) },
        { navn: "puffer4", type: "pufferglas", x: 828, y: HYLDE, puffer: 4, etiket: ["puffer", "pH 4,00"],
          titel: "glasset med puffer pH 4,00", overskrift: "glas med puffer, pH 4,00",
          indhold: opl(40, { "HAc": 100, "Ac-": 17.45, "Na+": 17.45 }) },

        /* ----- Flaskehylden paa vaeggen ---------------------------------- */
        { navn: "naoh", type: "flaske", sigterBredt: true, x: 500, y: HYLDE, etiket: ["NaOH", "ca. 0,1 M"],
          titel: "flasken med natriumhydroxid", overskrift: "flaske med natriumhydroxid", indhold: F.naoh() },
        /* Vejebaaden skylles fra en sproejteflaske, som man goer det i virkeligheden */
        { navn: "ethanol", type: "sproejteflaske", sigterBredt: true, x: 562, y: HYLDE, etiket: ["ethanol", "50 %"],
          skala: 0.85, skalaFordi: "en sprøjteflaske på 250 mL er mindre end den på 500 mL med vand",
          titel: "sprøjteflasken med 50 % ethanol", overskrift: "sprøjteflaske med 50 % ethanol", indhold: opl(250, { "EtOH": 8560 }) },
        { navn: "phph", type: "draabeflaske", sigterBredt: true, x: 624, y: HYLDE, etiket: ["phenol-", "phthalein"],
          titel: "dråbeflasken med phenolphthalein", overskrift: "dråbeflaske med phenolphthalein", indhold: opl(60, { "phph": 30 }) },
        { navn: "eddike", type: "flaske", sigterBredt: true, x: 690, y: HYLDE, etiket: ["eddike", "5 %"],
          titel: "flasken med husholdningseddike", overskrift: "flaske med husholdningseddike", indhold: F.eddike() },

        /* ----- Pipetterne og pH-meteret i klemmerne ----------------------- */
        { navn: "ophaeng", type: "ophaeng", p: { x: 930, y: 196, v: 0 }, pladser: 3, afstand: 42 },
        { navn: "pipette2", type: "fuldpipette2", ophaeng: "ophaeng", krog: 0 },
        { navn: "pipette10", type: "fuldpipette10", ophaeng: "ophaeng", krog: 1 },
        { navn: "pipette25", type: "fuldpipette25", ophaeng: "ophaeng", krog: 2 },
        /* pH-meteret sidder paa burettens stativ med elektroden ved siden af */
        { navn: "elektrodeholder", type: "ophaeng", p: { x: 338, y: 284, v: 0 }, pladser: 1, paaStativ: 336 },
        { navn: "phmeter", type: "phelektrode", ophaeng: "elektrodeholder", krog: 0, kalibreres: true, skylles: { med: "vand", over: "dunk" }, decimaler: 2, meter: { x: 270, y: 352, stang: 336 } },

        /* ----- Forreste raekke ------------------------------------------- */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 292, y: FORREST - 2 },
        { navn: "prop", type: "prop", x: 848, y: FORREST, skala: 0.62, skalaFordi: "målekolbens hals er 15 mm bred, og proppen passer til en kolbehals på 25 mm",
          titel: "proppen til målekolben", overskrift: "prop til målekolben" },
        { navn: "dunk", type: "affaldsdunk", x: 1050, y: FORREST, etiket: ["AFFALD", "kemikalier"],
          titel: "affaldsbeholderen", overskrift: "affaldsbeholder" },
        { navn: "papir", type: "koekkenrulle", x: 372, y: FORREST }
    ];

    /* Ingen kaffekop i dette laboratorium: bordet laver den kun, naar
       billedet findes */
    delete NK.Sprites.FILER.kaffekop;

    /* ----- Bord og zoom ---------------------------------------------------
       Phenolphthalein, natrium og sprit er tilskuere i zoomboblen; syren,
       dens base og hydroxid er det, der titreres. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [{ x0: 470, x1: 866, y: HYLDE }, { x0: 1056, x1: 1144, y: 330 }],
        bagBord: KEMICHAEL,
        roligHaand: 1.7,           /* det skvulper foerst ved voldsom rystning */
        boble: BOBLE, bobleR: BOBLE_R, bobleViger: true, bobleIndhold: 0.9, partikler: 10, partikelRef: 20,
        /* Hydroxid er brugt op, saa snart draaben er blandet, og vises foerst,
           naar der ikke er mere syre. Ethanol er kun oploesningsmiddel og
           vises, hvis eleven vil se tilskuerne. */
        bobleUsynlig: { "OH-": ["benzoesyre(s)", "HBz", "HAc"] },
        tilskuere: { centrale: ["benzoesyre(s)", "HBz", "Bz-", "HAc", "Ac-", "OH-"], ogsaaFaa: true, med: ["EtOH"] }
    };
}());
