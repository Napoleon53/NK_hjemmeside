/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. _sprites.html
   viser dem alle alene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Braenderen: roerets munding (40, 18), gashanen (64, 168), bunden y 186 */
        bunsen: { b: 80, h: 190, mundY: 18, bund: 186, haneX: 64, haneY: 168 },
        /* Trefoden i to lag (trefod_bag og trefod_for, samme maal): ringen
           i y 22, trekantens forreste roer i y 29 fra x 34 til 136, benene
           paa y 157 */
        trefod: { b: 170, h: 160, bund: 157, ringY: 22, roerY: 29, roerV: 34, roerH: 136 },
        /* Diglen: randen (45, 10), indersidens aabning rx 35, ry 6,5, bunden y 74 */
        digel: { b: 90, h: 76, randY: 10, indRx: 35, indRy: 6.5, bund: 74 },
        /* Tangen: kaeberne i (6, 22) */
        tang: { b: 180, h: 44, kaebeX: 6, kaebeY: 22 },
        /* Natronglasset: det staar paa y 101 */
        natron: { b: 80, h: 104, bund: 101 },
        /* Vaegten (som sc5.5) */
        vaegt: { b: 240, h: 130, skaalX: 120, skaalY: 13, skaalB: 156, dispV: 72, dispH: 168, dispTop: 68, dispBund: 94, bund: 128 },
        /* Luppen (som sc2.1) */
        lup: { b: 140, h: 140, midtX: 52, midtY: 52, r: 38 }
    };

    /* Filerne. Trefoden har to filer med samme maal. */
    var FILER = {};
    ["bunsen", "digel", "tang", "natron", "vaegt", "lup"].forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });
    FILER.trefod_bag = { fil: "trefod_bag.svg", b: MAAL.trefod.b, h: MAAL.trefod.h };
    FILER.trefod_for = { fil: "trefod_for.svg", b: MAAL.trefod.b, h: MAAL.trefod.h };

    /* ChatGPT-figurerne (figurrunde 4. dec. 2026) i bil/. Tallene er spritets
       egne pixel (maalt paa originalerne, se README og
       animationsforslag/braender-figurer/vaerktoej/proces.py). Er et billede
       ikke hentet endnu, tegnes SVG'en ovenfor som hidtil.
       braender: roerets munding (mundX, mundY), luftkraven (kraveY, kraveH,
       kraveB), slangestudsens spids (slangeX, slangeY), bunden y bund.
       trefod: midten x, det forreste roer i y roerY (x roerV-roerH), benene
       paa y bund. digel: randen udvendig (randY, randRx), aabningen (indY,
       indRx, indRy), bunden y bund. natron: glasset x v-hoe, den tomme
       etiket y etiketTop-etiketBund, bunden y bund. */
    var BIL = {
        /* Den faelles vaegt fra sc5.1 (bil/vaegt.webp, 960 x 520) i SVG'ens kasse
           240 x 130: displayets vindue, knapperne og tekstlinjen */
        vaegt: { dispV: 72, dispH: 168.5, dispTop: 63, dispBund: 89, knapV: [48.7, 76.1], knapH: [191.1, 76.1],
                 knapPx: 7, tekstY: 101, tekst: "Max 2200 g   d = 0,01 g" },
        braender: { b: 315, h: 758, mundX: 168, mundY: 9.4, roerB: 67.7, kraveY: 517.3, kraveH: 89.7, kraveB: 90.8,
                    slangeX: 5.5, slangeY: 612.7, fodB: 286, bund: 754.6 },
        trefod: { b: 696, h: 710, midtX: 349.7, ringY: 98, roerY: 129, roerV: 160.6, roerH: 538.8, bund: 706.2 },
        digel: { b: 335, h: 325, midtX: 167.4, randY: 38.2, randRx: 164.9, indY: 34.2, indRx: 147.6, indRy: 24.8, bund: 323.3 },
        natron: { b: 224, h: 380, v: 2.1, hoe: 220.8, etiketX: 112.5, etiketTop: 153.9, etiketBund: 310.8, etiketB: 210, bund: 378 },
        /* Digeltangen (den samme som i sc8.1), vandret med kaeberne til hoejre:
           grebenes ender i x grebX, kaebernes spids i x spidsX, aksen i y midtY */
        tang: { b: 432, h: 50, grebX: 2.1, spidsX: 430.5, midtY: 24.8 }
    };
    var BILLEDER = ["braender", "trefod_bag", "trefod_for", "digel", "natron", "vaegt", "tang"];
    var bilLager = {};

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc5.7: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,

        BIL: BIL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
            BILLEDER.forEach(function (n) {
                if (bilLager[n]) return;
                bilLager[n] = new Image();
                bilLager[n].src = "bil/" + n + ".webp";
            });
        },

        /* ChatGPT-billedet, naar det er hentet, ellers null */
        bil: function (navn) {
            var im = bilLager[navn];
            return im && im.complete && im.naturalWidth > 0 ? im : null;
        },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn];
            if (!p || !p.klar || !f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        },

        /* Tegner spritet drejet om ankerpunktet, der staar i positur p. */
        tegnPositur: function (ctx, navn, p, anker, alfa, skala) {
            var f = FILER[navn];
            if (!f) return;
            var k = skala || 1;
            ctx.save();
            if (alfa !== undefined) ctx.globalAlpha *= NK.klamp(alfa, 0, 1);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.v);
            ctx.scale(k, k);
            NK.Sprites.tegn(ctx, navn, -anker.x, -anker.y, f.b, f.h);
            ctx.restore();
        }
    };
}());
