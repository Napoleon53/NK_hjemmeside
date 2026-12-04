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

    /* Tallene for kammeret og glasset er maalt i ChatGPT-figurerne af
       proces.py i ~/NK_Undervisning/animationsforslag/sb3.2_intermolekylaere_bindinger-figurer/
       (4. dec. 2026) og er de samme som i sb3.2. SVG-filernes egne tal
       staar i kommentaren oeverst i hver SVG-fil. */
    var MAAL = {
        /* Reagensglasset (bil/reagensglas.webp, 200 hoejt): det indre (vaegge,
           randens underkant, bundens halvcirkel), randens midte, hvor ballonen
           sidder (mundY), og glassets ydre bund (ydreBund) */
        reagensglas: { b: 45.31, h: 200, indV: 6.32, indH: 38.99, indTop: 4.44, bundMidte: 180.11, bundR: 16.34,
                       mundY: 2.22, mundV: 0, mundH: 45.31, ydreBund: 200 },
        /* Kammeret (bil/kammer.webp, 240 bredt): rummet bag ruden (aabningen i
           billedet), kraven paa toppen (hul), kroppens top (loft), displayet
           og bunden af foedderne. Glasset staar med den ydre bund i glasBund
           og er glasH hoejt, saa det stikker op gennem kraven. */
        kammer: { b: 240, h: 303.9, rumV: 26.3, rumH: 208.6, rumTop: 37.1, rumBund: 225.3, hulV: 97.4, hulH: 142.8, loft: 16.4,
                  dispV: 71.9, dispH: 167.9, dispTop: 242.3, dispBund: 271.9, bund: 303.9, glasBund: 219, glasH: 240 },
        /* Termometeret: soejlen og skalaen */
        termometer: { b: 36, h: 480, soejleV: 16, soejleH: 20, soejleBund: 456, skalaTop: 16, skalaBund: 432, kugleY: 460 },
        taendstikaeske: { b: 80, h: 44, stikV: 50, stikH: 72, stikY: 8, bund: 42 },
        /* Vandbadet paa fane 2 (langt og lavt) */
        vandbad: { b: 800, h: 120, indV: 14, indH: 786, bund: 110, rand: 6, fod: 116 }
    };

    /* ChatGPT-figurerne (WebP). Hentes med <img> som SVG-filerne */
    var BIL_MAPPE = "bil/";
    var BIL = { kammer: null, reagensglas: null };
    function bilKlar(im) { return !!(im && im.complete && im.naturalWidth > 0); }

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
            Object.keys(BIL).forEach(function (navn) {
                if (BIL[navn]) return;
                BIL[navn] = new Image();
                BIL[navn].src = BIL_MAPPE + navn + ".webp";
            });
        },

        klar: function (navn) {
            var p = lager[navn];
            return bilKlar(BIL[navn]) || !!(p && p.klar);
        },

        /* Er ChatGPT-figuren hentet? */
        bilKlar: function (navn) { return bilKlar(BIL[navn]); },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y): ChatGPT-figuren,
           naar den er hentet, ellers SVG-filen. Uden h foelger hoejden af
           filens eget forhold; uden b bruges filens egen stoerrelse. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn], im = BIL[navn];
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            if (bilKlar(im)) { ctx.drawImage(im, x, y, b, h); return true; }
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
