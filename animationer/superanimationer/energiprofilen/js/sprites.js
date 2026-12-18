/* =====================================================================
   sprites.js - SVG-figurerne i sprites/ (vandbadet i to lag,
   baegerglasset og termometeret)

   Hentes med <img>, ikke med fetch, saa de ogsaa virker fra harddisken.
   Er en fil ikke klar endnu, springes den over i det billede.
   Koordinaterne staar i kommentaren oeverst i hver SVG-fil og bruges i
   js/sim_temp.js og js/tegning.js. _sprites.html viser figurerne alene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var FILER = {
        vandbad_bag: { b: 320, h: 300 },
        vandbad_for: { b: 320, h: 300 },
        baegerglas: { b: 130, h: 176 },
        termometer: { b: 26, h: 250 }
    };
    var lager = {};

    /* ChatGPT-figurerne (18. dec. 2026) i bil/, skaaret til SVG'ernes kasser
       (animationsforslag/energiprofilen-figurer/vaerktoej/proces.py). Er et
       billede ikke hentet endnu, tegnes SVG'en. Baegerglasset og termometeret
       er tomme: vaesken, skalaen og den roede kugle tegnes i js/sim_temp.js og
       js/tegning.js. Vandbadet (vandbad og vandbad_for) tegnes i P.vandbad. */
    var BILLEDER = ["vandbad", "vandbad_for", "baegerglas", "termometer"];
    var I_STEDET = { baegerglas: true, termometer: true };
    var bilLager = {};
    function bil(navn) {
        var im = bilLager[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    NK.Sprites = {
        FILER: FILER,
        start: function () {
            Object.keys(FILER).forEach(function (navn) {
                if (lager[navn]) return;
                var p = lager[navn] = { img: new Image(), klar: false };
                p.img.addEventListener("load", function () { p.klar = true; });
                p.img.src = "sprites/" + navn + ".svg";
            });
            BILLEDER.forEach(function (n) {
                if (bilLager[n]) return;
                bilLager[n] = new Image();
                bilLager[n].src = "bil/" + n + ".webp?v=18dec";
            });
        },
        /* ChatGPT-billedet, naar det er hentet, ellers null */
        bil: bil,
        klar: function (navn) { return !!(lager[navn] && lager[navn].klar); },
        /* Tegner figuren med oeverste venstre hjoerne i (x, y) og skalaen k */
        tegn: function (c, navn, x, y, k) {
            var p = lager[navn], f = FILER[navn];
            var im = I_STEDET[navn] ? bil(navn) : null;
            if (im) {
                c.drawImage(im, x, y, f.b * k, f.h * k);
                return true;
            }
            if (!p || !p.klar) return false;
            c.drawImage(p.img, x, y, f.b * k, f.h * k);
            return true;
        }
    };
}());
