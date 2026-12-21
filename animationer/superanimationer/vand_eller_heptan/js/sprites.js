/* =====================================================================
   sprites.js - fotoudstyret i foto/ (19. dec. 2026, R27)

   Fotoene hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er et foto ikke klar
   endnu, springes det bare over i det billede. Prompter, originaler og
   vaerktoej: NK_Undervisning/animationsforslag/loeft-19-dec
   (lav_stativ.py og ret_vandheptan.py).

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites med deres
   egen mappe, derfor startes indlaesningen foerst fra app.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Glasset: indersiden og bunden (vaesken tegnes i glas.js) */
        reagensglas: { b: 60, h: 360, bund: 354, mund: 12 },
        /* Stativet staar foran glassene; de hviler paa den nederste liste (y 207) */
        stativ: { b: 240, h: 230, hul: [70, 170], fod: 207 },
        /* Pipetten haenger i spidsen, spatlen i skeen */
        pipette: { b: 30, h: 170, anker: { x: 15, y: 170 } },
        spatel: { b: 150, h: 24, anker: { x: 16, y: 12 } },
        /* Proeveglasset: indersiden og etiketten */
        proeveglas: { b: 90, h: 110, indV: 11, indH: 79, indTop: 16, indBund: 103,
                      etiketV: 15, etiketH: 75, etiketTop: 52, etiketBund: 80 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* BIL_MAAL er fotoets plads (x, y, b, h) i rammens enheder, saa det,
       koden tegner, passer i fotoet:
         reagensglas     indersiden x 9-51 og bunden inderst y 351 som i glas.js
         stativ          glassenes midte i x 70 og 170, foden paa bordet y 230
         pipette         spidsen i (15, 170); ind er det stykke af stilken
                         [y, venstre, hoejre], hvor koden farver vaesken
         spatel          skeens midte i (16, 12)
         proeveglas      indersiden x 11-79 og bunden inderst y 103; etiketten
                         tegnes af koden (T.proeveglas) */
    var BIL_MAAL = {
        reagensglas: { x: 4.3, y: 4, b: 51.2, h: 355.6 },
        stativ: { x: 0, y: 15.2, b: 240, h: 214.8 },
        pipette: { x: 7.7, y: 2, b: 14.6, h: 168,
                   ind: [[92, 12.2, 17.8], [121, 12.2, 17.8], [124, 12.5, 17.5], [145, 13.4, 16.6], [168, 14.3, 15.8]] },
        spatel: { x: 4.3, y: 6.1, b: 146, h: 11.9 },
        proeveglas: { x: 1.13, y: 1.05, b: 87.7, h: 112.4 }
    };
    var BIL = {};

    function hentBil(navn) {
        if (BIL[navn]) return;
        var im = new Image();
        im.addEventListener("error", function () {
            if (window.console) console.warn("vand_eller_heptan: kunne ikke indlaese foto/" + navn + ".webp");
        });
        im.src = "foto/" + navn + ".webp?v=19dec";
        BIL[navn] = im;
    }

    /* Billedet, hvis det er hentet, ellers null */
    function bil(navn) {
        var im = BIL[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    function indlaes(navn, f) {
        if (BIL_MAAL[navn] && !f.mappe) return;
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("vand_eller_heptan: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,
        BIL_MAAL: BIL_MAAL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
            Object.keys(BIL_MAAL).forEach(hentBil);
        },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Er fotoet hentet? */
        bil: function (navn) { return !!bil(navn); },

        /* Tegner fotoet med rammens oeverste venstre hjoerne i (x, y) */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn];
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            var im = bil(navn), r = BIL_MAAL[navn];
            if (im && r) {
                var sx = b / f.b, sy = h / f.h;
                ctx.drawImage(im, x + r.x * sx, y + r.y * sy, r.b * sx, r.h * sy);
                return true;
            }
            if (!p || !p.klar) return false;
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        },

        /* Tegner spritet drejet om ankerpunktet, der staar i positur p.
           efter(ctx): tegnes i spritets enheder oven paa fotoet (vaesken i pipetten) */
        tegnPositur: function (ctx, navn, p, anker, alfa, skala, efter) {
            var f = FILER[navn];
            if (!f) return;
            var k = skala || 1;
            ctx.save();
            if (alfa !== undefined) ctx.globalAlpha *= NK.klamp(alfa, 0, 1);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.v);
            ctx.scale(k, k);
            NK.Sprites.tegn(ctx, navn, -anker.x, -anker.y, f.b, f.h);
            if (efter) {
                ctx.save();
                ctx.translate(-anker.x, -anker.y);
                efter(ctx);
                ctx.restore();
            }
            ctx.restore();
        }
    };
}());
