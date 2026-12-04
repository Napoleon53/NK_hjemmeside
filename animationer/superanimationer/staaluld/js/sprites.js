/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   Indlaesningen startes fra app.js.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. _sprites.html
   viser dem alle alene. De tre billeder til det gratis gaet
   (gaet_*.svg) vises som <img> i kortene og hentes ikke her.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Vaegten (som sc5.5 og sc5.11) */
        vaegt: { b: 240, h: 130, skaalX: 120, skaalY: 13, skaalB: 156, dispV: 72, dispH: 168, dispTop: 68, dispBund: 94, bund: 128 },
        /* Bunsenbraenderen (som sc5.7): mundingen (40, 18), slangens ende (1, 184),
           bunden y 186. Den drejes om grebet (40, 100), naar den holdes vandret. */
        bunsen: { b: 80, h: 190, mundX: 40, mundY: 18, bund: 186, grebX: 40, grebY: 100, slangeX: 1, slangeY: 184 },
        /* Iltflasken: udtaget (15, 21), haandhjulet (40, 10), bunden y 218 */
        iltflaske: { b: 80, h: 220, bund: 218, udtagX: 15, udtagY: 21, hjulX: 40, hjulY: 10 },
        /* Luppen (som sc2.1) */
        lup: { b: 140, h: 140, midtX: 52, midtY: 52, r: 38 }
    };

    /* ChatGPT-figurerne (figurrunde 4. dec. 2026) i bil/. Tallene er spritets
       egne pixel (maalt paa originalerne, se README og
       animationsforslag/braender-figurer/vaerktoej/proces.py). Er et billede
       ikke hentet endnu, tegnes SVG'en eller den gamle tegning som hidtil.
       braender (den samme som i sc4.3 og sc5.8): roerets munding (mundX,
       mundY), luftkraven med midten i kraveY, slangestudsens spids (slangeX,
       slangeY), bunden paa y bund. staaluld: den taette del af klumpen
       (kerneX0-kerneX1, kerneY0-kerneY1). */
    var BIL = {
        /* Den faelles vaegt fra sc5.1 (bil/vaegt.webp, 960 x 520) i SVG'ens kasse
           240 x 130: displayets vindue, knapperne og tekstlinjen */
        vaegt: { dispV: 72, dispH: 168.5, dispTop: 63, dispBund: 89, knapV: [48.7, 76.1], knapH: [191.1, 76.1],
                 knapPx: 7, tekstY: 101, tekst: "Max 2200 g   d = 0,01 g" },
        braender: { b: 315, h: 758, mundX: 168, mundY: 9.4, roerB: 67.7, kraveY: 517.3, kraveH: 89.7, kraveB: 90.8,
                    slangeX: 5.5, slangeY: 612.7, fodB: 286, bund: 754.6 },
        staaluld: { b: 448, h: 228, kerneX0: 22.1, kerneY0: 19, kerneX1: 428.7, kerneY1: 222.4 },
        /* Iltflasken: kroppens midte i midtX, fra haandhjulets top (y top) til
           bunden (y bund). Udtagets spids (udtagX, udtagY), hjulet (hjulX, hjulY)
           og den tomme etiket (midte etiketX, etiketB bred, etiketTop-etiketBund),
           hvor O₂ og DIOXYGEN skrives med kode. */
        iltflaske: { b: 174, h: 617, midtX: 94.3, top: 3.4, bund: 613.2, udtagX: 3.8, udtagY: 80.6, hjulX: 96.6, hjulY: 18.5,
                     etiketX: 94.7, etiketB: 112.1, etiketTop: 313.7, etiketBund: 448.6 }
    };
    var bilLager = {};

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    function indlaes(navn, f) {
        var sti = MAPPE + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc5.8: kunne ikke indlaese " + sti);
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
            Object.keys(BIL).forEach(function (n) {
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

        /* Er alle ChatGPT-billederne hentet (eller fejlet)? */
        bilFaerdig: function () {
            return Object.keys(BIL).every(function (n) { return bilLager[n] && bilLager[n].complete; });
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
        }
    };
}());
