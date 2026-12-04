/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/ (som sc7.4)

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites (og
   kaffekoppen) med deres egen mappe, derfor startes indlaesningen foerst
   fra app.js.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. _sprites.html
   viser dem alle alene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    /* Figurrunde 4. dec. 2026: glassene er ChatGPT-tegninger (bil/<navn>.webp).
       Hvert billede har samme ramme som SVG'en, og glassets inderside er
       foldet ind, saa den ligger praecis, hvor MAAL siger (se
       ~/NK_Undervisning/animationsforslag/baegerglas-figurer/vaerktoej/proces.py).
       over: stregerne og tallene (og karrets sokkel og hane) som SVG oven paa
       billedet. Indtil billedet og stregerne er hentet, tegnes SVG'en som foer. */
    var BIL = {
        baegerglas: { over: "baegerglas_streger.svg" }
    };

    function hentBil(post, navn, b) {
        var mangler = b.over ? 2 : 1;
        function hentet() {
            mangler -= 1;
            if (mangler === 0) { post.bilKlar = true; post.klar = true; }
        }
        post.bil = new Image();
        post.bil.addEventListener("load", hentet);
        post.bil.src = "bil/" + navn + ".webp";
        if (b.over) {
            post.over = new Image();
            post.over.addEventListener("load", hentet);
            post.over.src = MAPPE + b.over;
        }
    }

    /* Baegerglasset er det samme som i sc2.1 og sc7.2 */
    var MAAL = {
        baegerglas: { b: 200, h: 240, indV: 21, indH: 179, bund: 229, top: 10, pr100mL: 120 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc8.1: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
        if (BIL[navn] && !f.mappe) hentBil(post, navn, BIL[navn]);
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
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
            if (p.bilKlar) {
                ctx.drawImage(p.bil, x, y, b, h);
                if (p.over) ctx.drawImage(p.over, x, y, b, h);
            } else {
                ctx.drawImage(p.img, x, y, b, h);
            }
            return true;
        },

        /* Tegner spritet med midten i (x, y), drejet v og i bredden b
           (bruges af Kemichael) */
        tegnMidt: function (ctx, navn, x, y, b, v) {
            var f = FILER[navn];
            if (!f) return false;
            var h = b * f.h / f.b;
            if (!v) return NK.Sprites.tegn(ctx, navn, x - b / 2, y - h / 2, b, h);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(v);
            var ud = NK.Sprites.tegn(ctx, navn, -b / 2, -h / 2, b, h);
            ctx.restore();
            return ud;
        },

        /* Tegner spritet drejet om ankerpunktet, der staar i positur p
           (bruges af Kemichael) */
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
