/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites med deres
   egen mappe, derfor startes indlaesningen foerst fra app.js.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med.

   Siden figurrunden 4. dec. 2026 tegnes glassene, stativet, pipetten,
   spatlen og proeveglasset med ChatGPT-figurerne i bil/ (BIL_MAAL
   nedenfor); SVG'erne er reserven, til billederne er hentet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Glasset: indersiden og bunden (vaesken tegnes i glas.js) */
        reagensglas: { b: 60, h: 360, bund: 354, mund: 12 },
        /* Stativet: hullerne, foden, som glassene staar paa, og forkanten */
        stativ: { b: 240, h: 230, hul: [70, 170], fod: 209, forkantY: 22 },
        stativ_forkant: { b: 240, h: 14 },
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

    /* ----- ChatGPT-figurerne (figurrunde 4. dec. 2026) ------------------------
       Detaljerede figurer fra ChatGPT i bil/ (WebP med gennemsigtig baggrund).
       Prompterne og originalerne ligger i NK_Undervisning/animationsforslag/
       sc3.5-figurer/ sammen med vaerktoej/proces.py, der har skaaret og
       maalt dem.
       Er et billede hentet, tegner NK.Sprites.tegn det i stedet for SVG-
       spritet med samme navn; indtil da tegnes SVG'en som foer.

       BIL_MAAL er billedets plads (x, y, b, h) i SVG-spritets enheder, saa
       det, koden tegner, passer i figuren:
         reagensglas     indersiden x 9-51 og bunden inderst y 351 som i
                         glas.js (vaeggen er tykkere end i SVG'en, saa
                         glasset gaar fra x -2,4 til 61,3 og ned til y 357,2)
         stativ          hullernes midte i x 70 og 170, skaalene i foden lige
                         under glassenes bund (y 211,2), foden paa bordet y 230
         stativ_forkant  pladen foran hullerne med hullerne skaaret ud, i
                         stativ_forkant.svg's enheder (den staar i stativets y 22)
         pipette         spidsen i (15, 170); ind er glassets inderside
                         [y, venstre, hoejre], hvor koden tegner vaesken
         spatel          skeens midte i (16, 12)
         proeveglas      indersiden x 11-79 og bunden inderst y 103; etiketten
                         tegnes af koden (T.proeveglas) */
    var BIL_MAAL = {
        reagensglas: { x: -2.38, y: 3.89, b: 63.68, h: 353.34 },
        stativ: { x: -2.71, y: 10.04, b: 244.6, h: 219.96 },
        stativ_forkant: { x: -2.71, y: -6.66, b: 244.6, h: 21.18 },
        pipette: { x: 4.78, y: 2, b: 20.68, h: 168,
                   ind: [[112, 10.12, 20.58], [116, 10.12, 20.58], [124, 10.24, 20.23], [132, 11.63, 18.83],
                         [140, 13.02, 17.32], [148, 14.19, 16.05], [156, 14.65, 15.81], [166, 14.65, 15.93]] },
        spatel: { x: -0.04, y: 4.74, b: 146, h: 14.53 },
        proeveglas: { x: -5.9, y: 1.1, b: 93.37, h: 109.08 }
    };
    var BIL = {};

    function hentBil(navn) {
        if (BIL[navn]) return;
        var im = new Image();
        im.addEventListener("error", function () {
            if (window.console) console.warn("sc3.5: kunne ikke indlaese bil/" + navn + ".webp (den gamle figur bruges)");
        });
        im.src = "bil/" + navn + ".webp";
        BIL[navn] = im;
    }

    /* Billedet, hvis det er hentet, ellers null */
    function bil(navn) {
        var im = BIL[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc3.5: kunne ikke indlaese " + sti);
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

        /* Er ChatGPT-figuren hentet? (saa tegner koden det, SVG'en havde i sig) */
        bil: function (navn) { return !!bil(navn); },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y): ChatGPT-figuren,
           naar den er hentet, ellers SVG'en. */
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
           foer(ctx): tegnes i spritets enheder lige foer spritet (vaesken i pipetten) */
        tegnPositur: function (ctx, navn, p, anker, alfa, skala, foer) {
            var f = FILER[navn];
            if (!f) return;
            var k = skala || 1;
            ctx.save();
            if (alfa !== undefined) ctx.globalAlpha *= NK.klamp(alfa, 0, 1);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.v);
            ctx.scale(k, k);
            if (foer) {
                ctx.save();
                ctx.translate(-anker.x, -anker.y);
                foer(ctx);
                ctx.restore();
            }
            NK.Sprites.tegn(ctx, navn, -anker.x, -anker.y, f.b, f.h);
            ctx.restore();
        }
    };
}());
