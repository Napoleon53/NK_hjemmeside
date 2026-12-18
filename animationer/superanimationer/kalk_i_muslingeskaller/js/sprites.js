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
        /* Den koniske kolbe (som sc7.4): aabningen (75, 4), indersidens bund y 192 */
        kolbe: { b: 150, h: 200, bund: 197 },
        /* Morteren og hjertemuslingen: de staar paa y 116 og 100 */
        morter: { b: 140, h: 120, bund: 116 },
        muslingeskal: { b: 120, h: 104, bund: 100 },
        /* Vaegten og vejebaaden (som sc5.5) */
        vaegt: { b: 240, h: 130, skaalX: 120, skaalY: 13, skaalB: 156, dispV: 72, dispH: 168, dispTop: 68, dispBund: 94, bund: 128 },
        vejebaad: { b: 120, h: 36, indV: 16, indH: 104, indBund: 14, bund: 34 },
        /* Spatlen og luppen (som sc2.1) */
        spatel: { b: 160, h: 40, bladX: 22, bladY: 20, spidsX: 3, endeX: 157 },
        lup: { b: 140, h: 140, midtX: 52, midtY: 52, r: 38 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* ChatGPT-figurerne (18. dec. 2026) i bil/, skaaret til SVG'ernes kasser
       (animationsforslag/kalk-figurer/vaerktoej/proces.py), saa MAAL ovenfor
       passer uden aendringer. Er et billede ikke hentet endnu, tegnes SVG'en
       som hidtil. Vejebaaden har to lag: hele baaden bag pulveret og
       forkanten (vejebaad_for) foran det, se T.bunke i tegning.js. */
    var BILLEDER = ["kolbe", "vaegt", "vejebaad", "vejebaad_for", "spatel", "morter", "muslingeskal", "lup"];
    var bilLager = {};

    function bil(navn) {
        var im = bilLager[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    /* Vaegtens bogstaver og tekstlinje som i SVG'en (ChatGPT tegner ikke tekst) */
    function vaegtTekst(ctx, x, y, k) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(k, k);
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#dfe4ea";
        ctx.font = "700 8px Segoe UI, sans-serif";
        ctx.fillText("T", 48, 83);
        ctx.fillText("I/O", 192, 83);
        ctx.fillStyle = "#aeb6c0";
        ctx.font = "600 7px Segoe UI, sans-serif";
        ctx.fillText("Max 2200 g   d = 0,01 g", 120, 109);
        ctx.restore();
    }

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc5.11: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
            BILLEDER.forEach(function (n) {
                if (bilLager[n]) return;
                bilLager[n] = new Image();
                bilLager[n].src = "bil/" + n + ".webp?v=18dec";
            });
        },

        /* ChatGPT-billedet, naar det er hentet, ellers null */
        bil: bil,

        /* Tegner kun ChatGPT-billedet (fx vejebaadens forkant), hvis det er hentet */
        tegnBil: function (ctx, navn, x, y, b, h) {
            var im = bil(navn);
            if (!im) return false;
            ctx.drawImage(im, x, y, b, h);
            return true;
        },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. ChatGPT-billedet tegnes i SVG'ens sted, naar det
           er hentet; kunSvg tvinger SVG'en frem. */
        tegn: function (ctx, navn, x, y, b, h, kunSvg) {
            var p = lager[navn], f = FILER[navn];
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            var im = kunSvg ? null : bil(navn);
            if (im) {
                ctx.drawImage(im, x, y, b, h);
                if (navn === "vaegt") vaegtTekst(ctx, x, y, b / f.b);
                return true;
            }
            if (!p || !p.klar) return false;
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
