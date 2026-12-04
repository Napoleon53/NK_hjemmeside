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
        /* Bunsenbraenderen uden luftkrave. Mundingen er (45, 22), luftkraven
           tegnes om (45, 160) med bredden 26 og hoejden 22, bunden er y 216. */
        braender: { b: 90, h: 220, mundX: 45, mundY: 22, kraveY: 160, kraveB: 26, kraveH: 22, bund: 216 },
        /* Skeen: skaalens midte (28, 20), den indvendige flade har radius 22 og 10 */
        ske: { b: 170, h: 44, skaalX: 28, skaalY: 20, skaalRx: 22, skaalRy: 10 }
    };

    /* ChatGPT-figurerne (figurrunde 4. dec. 2026) i bil/. Tallene er spritets
       egne pixel (maalt paa originalen, se README og
       animationsforslag/braender-figurer/vaerktoej/proces.py). Braenderen er
       den samme som i sc5.8 og sc5.9: roerets munding (mundX, mundY),
       luftkraven med midten i kraveY (kraveH hoej, kraveB bred), slange-
       studsens spids (slangeX, slangeY) og bunden paa y bund. Er billedet
       ikke hentet endnu, tegnes SVG'en som hidtil. */
    var BIL = {
        braender: { b: 315, h: 758, mundX: 168, mundY: 9.4, roerB: 67.7, kraveY: 517.3, kraveH: 89.7, kraveB: 90.8,
                    slangeX: 5.5, slangeY: 612.7, fodB: 286, bund: 754.6 },
        /* Stativet i tre dele, saa stangen kan straekkes til opstillingens hoejde.
           stativ_fod: stangens midte i stangX, fodpladen fra v til hoe og fra top
           til bund. stativ_stang: stangen (stangB bred) med toppen i y top.
           stativ_muffe: om stangen (stangX) med midten i midtY, skruen til hoejre. */
        stativ_fod: { b: 255, h: 38, stangX: 175.2, v: 2.4, hoe: 252.4, top: 3.2, bund: 35.6 },
        stativ_stang: { b: 21, h: 498, midtX: 10.4, stangB: 14.4, top: 2 },
        stativ_muffe: { b: 70, h: 43, stangX: 22, midtY: 21.4 },
        /* Skeen: skaalens rand med midten i (skaalX, skaalY), aabningen indvendig
           skaalRx og skaalRy, skaftets ende (endeX, endeY), skaalens bund y bund */
        ske: { b: 476, h: 50, skaalX: 79.8, skaalY: 18.5, skaalRx: 70, skaalRy: 13.3, endeX: 473.5, endeY: 22.4, bund: 46.9 }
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
            if (window.console) console.warn("sc4.3: kunne ikke indlaese " + sti);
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

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold. */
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
