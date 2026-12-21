/* =====================================================================
   sprites.js - fotoudstyret i foto/ (19. dec. 2026, R27)

   Reagensglasset, proppen og stativet paa fane 3. Fotoene hentes med
   <img>, saa de ogsaa virker, naar siden aabnes direkte fra harddisken
   (file://). Er et foto ikke klar endnu, springes det bare over i det
   billede. Prompter, originaler og vaerktoej: NK_Undervisning/
   animationsforslag/loeft-19-dec (lav_stativ.py og ret_alkoholer.py).
   Termometeret paa fane 4 tegnes i hj.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var MAAL = {
        /* Inderside x 12-48, rund bund med midte (30, 200) og radius 18.
           Stativets fod er i y 240. */
        reagensglas: { b: 60, h: 230, indV: 12, indH: 48, top: 40, bundC: 200, r: 18, fod: 240 },
        termometer: { b: 36, h: 480, soejleX0: 16, soejleX1: 20, skalaTop: 16, skalaBund: 432, kugleX: 18, kugleY: 460, kugleR: 13 }
    };

    /* BIL_MAAL er fotoets plads (x, y, b, h) i rammens enheder (60 x 230) */
    var BIL_MAAL = {
        reagensglas: { x: 8, y: 18, b: 43.9, h: 207.5 },
        prop: { x: 10.5, y: -5, b: 39, h: 40.6 },
        stativ: { x: -25, y: 70, b: 110, h: 170 }
    };
    var BIL = {};

    function hentBil(navn) {
        if (BIL[navn]) return;
        var im = new Image();
        im.addEventListener("error", function () {
            if (window.console) console.warn("alkoholer_og_syrer: kunne ikke indlaese foto/" + navn + ".webp");
        });
        im.src = "foto/" + navn + ".webp?v=19dec";
        BIL[navn] = im;
    }

    /* Billedet, hvis det er hentet, ellers null */
    function bil(navn) {
        var im = BIL[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    NK.Sprites = {
        MAAL: MAAL,
        BIL_MAAL: BIL_MAAL,

        start: function () {
            Object.keys(BIL_MAAL).forEach(hentBil);
        },

        /* Er fotoet hentet? */
        bil: function (navn) { return !!bil(navn); },

        /* Tegner fotoet i rammen 60 x 230 med oeverste venstre hjoerne i (x, y) og skalaen k */
        tegn: function (ctx, navn, x, y, k) {
            var im = bil(navn), r = BIL_MAAL[navn];
            if (!im) return false;
            ctx.drawImage(im, x + r.x * k, y + r.y * k, r.b * k, r.h * k);
            return true;
        }
    };
}());
