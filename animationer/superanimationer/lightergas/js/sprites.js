/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/ (som sc5.11)

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites med deres
   egen mappe, derfor startes indlaesningen foerst fra app.js.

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
        /* Lighteren uden haette, pind og gasknap. Bunden staar paa y 178. */
        lighter: { b: 64, h: 180, bund: 178, midtX: 32,
                   tank: { x0: 9, x1: 55, y0: 56, y1: 174 },
                   dyse: { x: 24, y: 20 }, ring: { x: 24, y: 41 },
                   hjul: { x: 46, y: 30, r: 9 }, knap: { x0: 36, x1: 60, y0: 40, y1: 47 },
                   haette: { x: 10, y: 14, b: 28, h: 34 } },
        haette: { b: 28, h: 34 },
        /* Maaleglasset paa 250 mL, vendt paa hovedet: indersiden x 9-51 fra
           y 22 til 326, og V mL staar ved y = 22 + 1,1 · V */
        maaleglas: { b: 60, h: 330, ind0: 9, ind1: 51, top: 22, mund: 326, prML: 1.1 },
        /* Karret: indersiden x 14-306, y 12-238, bunden staar paa y 248 */
        kar: { b: 320, h: 250, ind0: 14, ind1: 306, indTop: 12, indBund: 238, bund: 248, vand: 40 },
        /* Stativet: klemmens midte (30, 60), stangen x 232-240, foden paa y 440 */
        stativ: { b: 260, h: 440, klemX: 30, klemY: 60, bund: 440 },
        /* Vaegten (som sc5.11) */
        vaegt: { b: 240, h: 130, skaalX: 120, skaalY: 13, skaalB: 156, dispV: 72, dispH: 168, dispTop: 68, dispBund: 94, bund: 128 },
        /* Luppen (som sc5.11) */
        lup: { b: 140, h: 140, midtX: 52, midtY: 52, r: 38 }
    };

    /* ----- ChatGPT-figurerne (figurrunde 4. dec. 2026) --------------------------
       Billederne i bil/ er tegnet af ChatGPT (prompter, originaler og proces.py:
       ~/NK_Undervisning/animationsforslag/gas-figurer/). Lighteren, haetten,
       karret, maaleglasset og stativet er foldet ind i samme kasse som SVG-filen
       med samme navn, saa tallene i MAAL passer til begge. x0, y0, b og h er
       billedets kasse i SVG'ens enheder, naar den er stoerre end SVG'ens (glassets
       fod og vaegge, stativets stang og skrue stikker ud). Er billedet hentet,
       tegner tegn() det i stedet for SVG-filen; ellers tegnes SVG-filen som hidtil.
       vaegt er den faelles vaegt fra sc5.1 (som sc5.9): displayets vindue, knapperne
       og tekstlinjen. kar: indervaeggene (x, y)-(x, y) og indersidens bund, som
       vandet i karret foelger. rulle og ark (koekkenrullen) har ingen SVG-fil;
       de tegnes af tegning.js med bil(). */
    var BIL = {
        lighter: {},
        haette: {},
        kar: { vaegV: [12.2, 13.1, 22.9, 232.6], vaegH: [307.5, 13.1, 297.1, 232.6], indBund: 236.2 },
        maaleglas: { x0: -25, y0: -10, b: 102, h: 340 },
        stativ: { x0: -6, y0: -12, b: 296, h: 454 },
        vaegt: { dispV: 72, dispH: 168.5, dispTop: 63, dispBund: 89, knapV: [48.7, 76.1], knapH: [191.1, 76.1],
                 knapPx: 7, tekstY: 101, tekst: "Max 2200 g   d = 0,01 g" },
        rulle: {},
        ark: {}
    };
    var bilLager = {};

    function bilKlar(navn) {
        var im = bilLager[navn];
        return !!(im && im.complete && im.naturalWidth > 0);
    }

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
            if (window.console) console.warn("sc5.9: kunne ikke indlaese " + sti);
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
            return bilKlar(navn) ? bilLager[navn] : null;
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
            var bb = BIL[navn];
            if (bb && navn !== "vaegt" && bilKlar(navn)) {
                /* ChatGPT-billedet i SVG'ens kasse (eller den stoerre kasse i BIL) */
                var sx = b / f.b, sy = h / f.h;
                ctx.drawImage(bilLager[navn], x + (bb.x0 || 0) * sx, y + (bb.y0 || 0) * sy,
                              (bb.b || f.b) * sx, (bb.h || f.h) * sy);
                return true;
            }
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
