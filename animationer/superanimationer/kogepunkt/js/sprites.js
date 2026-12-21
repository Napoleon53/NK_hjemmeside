/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   Alle sprites er tegnet til sc4.1.
   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites (og
   kaffekoppen) med deres egen mappe, derfor startes indlaesningen
   foerst fra app.js.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med.

   Figurrunde 4. dec. 2026 (regel R27): kammeret og reagensglasset er nu
   ChatGPT-figurer, bil/kammer.webp og bil/reagensglas.webp, de samme som
   i sb3.2 (Intermolekylaere bindinger). tegn() tegner billedet, naar det
   er hentet, og ellers SVG-filen som foer, i samme kasse. MAAL.kammer og
   MAAL.reagensglas er derfor maalt i billederne (se BIL nedenfor);
   SVG-filerne er kun reserven og passer ikke helt.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    /* Kammeret, reagensglasset og termometeret er fotoene i faelles/fotokammer.js
       (19. dec. 2026), som ogsaa har deres maal. SVG-filerne er reserven,
       indtil fotoene er hentet. */
    var FK = NK.Fotokammer;
    var MAAL = {
        reagensglas: FK.MAAL.reagensglas,
        kammer: FK.MAAL.kammer,
        termometer: FK.MAAL.termometer,
        taendstikaeske: { b: 80, h: 32.3 },
        /* Vandbadet paa fane 2 (langt og lavt) */
        vandbad: { b: 800, h: 120, indV: 14, indH: 786, bund: 110, rand: 6, fod: 116 }
    };

    /* Fotoene, der tegnes i samme kasse som SVG'en (termometeret og vandbadet tegnes for sig) */
    var BIL = { reagensglas: "glas", taendstikaeske: "taendstikaeske", vandbad: "vandbad" };

    /* Vandbadet (1466 x 194) tegnes i tre stykker af tegnBad, saa enderne beholder
       deres form, hvor langt badet end er. Tallene er i enheder, hvor badet er 120
       hoejt: indersiden begynder indV fra venstre kant, den indre bund er i y bund,
       staalkanten slutter i y 18, vandet staar i y vand, og badet staar i y fod. */
    var BAD = { pxB: 1466, pxH: 194, h: 120, indV: 14, indHr: 14, bund: 96, rand: 18, vand: 25, fod: 120, ende: 165 };
    function bilKlar(im) { return !!(im && im.complete && im.naturalWidth > 0); }

    function foto(navn) { return BIL[navn] ? FK.bil(BIL[navn]) : null; }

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
            if (window.console) console.warn("sc4.1: kunne ikke indlaese " + sti);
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
        },

        klar: function (navn) {
            var p = lager[navn];
            return bilKlar(foto(navn)) || !!(p && p.klar);
        },

        /* Er fotoet hentet? */
        bilKlar: function (navn) { return FK.klar(BIL[navn] || navn); },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y): fotoet,
           naar det er hentet, ellers SVG-filen. Uden h foelger hoejden af
           filens eget forhold; uden b bruges filens egen stoerrelse. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn], im = foto(navn);
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            if (bilKlar(im)) {
                ctx.drawImage(im, x, y, b, h);
                return true;
            }
            if (!p || !p.klar) return false;
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        },

        BAD: BAD,

        /* Vandbadet i (x, y, b, h): fotoet i tre stykker, ellers SVG'en */
        tegnBad: function (ctx, x, y, b, h) {
            var im = FK.bil("vandbad");
            if (!bilKlar(im)) return NK.Sprites.tegn(ctx, "vandbad", x, y, b, h);
            var k = h / BAD.pxH, e = BAD.ende / BAD.h * BAD.pxH;   /* endestykket i billedets pixels */
            var eb = Math.min(e * k, b / 2);
            ctx.drawImage(im, 0, 0, e, BAD.pxH, x, y, eb, h);
            ctx.drawImage(im, e, 0, BAD.pxB - 2 * e, BAD.pxH, x + eb - 0.5, y, b - 2 * eb + 1, h);
            ctx.drawImage(im, BAD.pxB - e, 0, e, BAD.pxH, x + b - eb, y, eb, h);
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
