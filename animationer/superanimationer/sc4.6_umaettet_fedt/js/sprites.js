/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. _sprites.html
   viser dem alle alene.

   Siden figurrunden 4. dec. 2026 tegnes reagensglassene og pipetten med
   ChatGPT-figurerne i bil/ (BIL_MAAL nedenfor); SVG'erne er reserven,
   til billederne er hentet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Reagensglas med prop. Indersiden: x 12-48, vaesken kan staa fra
           y 40 og ned til den runde bund (midte y 200, radius 18). */
        reagensglas: { b: 60, h: 230, indV: 12, indH: 48, top: 40, bundC: 200, r: 18 },
        /* Samme glas uden prop (det glas, der dryppes i). Vaesken kan staa fra y 24 */
        reagensglas_aaben: { b: 60, h: 230, indV: 12, indH: 48, top: 24, bundC: 200, r: 18 },
        /* Draabepipette. Spidsen er i (15, 131) */
        pipette: { b: 30, h: 132, spidsX: 15, spidsY: 131 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* ----- ChatGPT-figurerne (figurrunde 4. dec. 2026) ------------------------
       Reagensglasset og pipetten er de samme som i sc3.5 (bil/), saa alle
       reagensglas paa siden er ens. Prompterne og originalerne ligger i
       NK_Undervisning/animationsforslag/reagensglas-figurer/ (og sc3.5-
       figurer/) sammen med vaerktoej/proces.py, der har skaaret og maalt dem.
       Er et billede hentet, tegner NK.Sprites.tegn det i stedet for SVG'en;
       indtil da tegnes SVG'en som foer.

       BIL_MAAL er billedets plads (x, y, b, h) i SVG'ens enheder:
         reagensglas  (60 x 230) indersiden x 12-48 og bunden inderst y 218
                      som i SVG'en, saa vaesken fra glas.js passer. Glasset
                      gaar fra x 4,9 til 52,5, kanten er i y 14 og bunden
                      yderst i y 222. Bruges ogsaa til reagensglas_aaben
                      (uden prop). ChatGPT-glasset har ingen prop; proppen
                      er sit eget billede (prop) og tegnes lige bag glasset,
                      saa glassets kant ligger uden om den.
         prop         (60 x 230) som proppen i SVG'en: toppen 42 bred i y 2
                      (x 9-51), bunden i y 38. Er den ikke hentet, tegnes
                      SVG'ens prop af koden (tegnProp).
         pipette      (30 x 132) spidsen i (15, 131), gummibolden fra y 3.
                      ind er glassets inderside [y, venstre, hoejre] fra y 70
                      til spidsen; der tegner koden bromvandet (som SVG'en). */
    var BIL_MAAL = {
        reagensglas: { x: 4.89, y: 14, b: 47.58, h: 208 },
        prop: { x: 9, y: 2, b: 42, h: 36.04 },
        pipette: { x: 7.21, y: 3, b: 15.76, h: 128,
                   ind: [[70, 11.2, 19.25], [96, 11.2, 19.2], [98, 11.72, 18.45], [102, 12.43, 17.92], [106, 13.14, 17.04],
                         [110, 13.85, 16.5], [114, 14.38, 15.8], [118, 14.73, 15.71], [128, 14.73, 15.62]] }
    };
    /* Hvilket billede hvert SVG-sprite bruger, og om proppen skal med */
    var BIL_FOR = {
        reagensglas: { bil: "reagensglas", prop: true },
        reagensglas_aaben: { bil: "reagensglas", prop: false },
        pipette: { bil: "pipette" }
    };
    var BIL = {};

    function hentBil(navn) {
        if (BIL[navn]) return;
        var im = new Image();
        im.addEventListener("error", function () {
            if (window.console) console.warn("sc4.6: kunne ikke indlaese bil/" + navn + ".webp (den gamle figur bruges)");
        });
        im.src = "bil/" + navn + ".webp";
        BIL[navn] = im;
    }

    /* Billedet, hvis det er hentet, ellers null */
    function bil(navn) {
        var im = BIL[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    /* Proppen i spritets enheder (y 2-38): ChatGPT-proppen, ellers proppen fra reagensglas.svg */
    function tegnProp(ctx) {
        var im = bil("prop"), r = BIL_MAAL.prop;
        if (im) {
            ctx.drawImage(im, r.x, r.y, r.b, r.h);
            return;
        }
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(9, 4);
        ctx.quadraticCurveTo(9, 2, 11, 2);
        ctx.lineTo(49, 2);
        ctx.quadraticCurveTo(51, 2, 51, 4);
        ctx.lineTo(47.5, 36);
        ctx.quadraticCurveTo(47.3, 38, 45.5, 38);
        ctx.lineTo(14.5, 38);
        ctx.quadraticCurveTo(12.7, 38, 12.5, 36);
        ctx.closePath();
        var g = ctx.createLinearGradient(9, 0, 51, 0);
        g.addColorStop(0, "#9a6f45");
        g.addColorStop(0.45, "#c9996a");
        g.addColorStop(1, "#8a6240");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "#6d4c2f";
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(13, 10); ctx.lineTo(47, 10);
        ctx.moveTo(14, 19); ctx.lineTo(46, 19);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(109, 76, 47, 0.35)";
        ctx.stroke();
        ctx.restore();
    }

    /* Bromvandet i pipetten (som i pipette.svg), i spritets enheder */
    function tegnPipetteVaeske(ctx, ind) {
        var i;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ind[0][1], ind[0][0]);
        for (i = 1; i < ind.length; i++) ctx.lineTo(ind[i][1], ind[i][0]);
        for (i = ind.length - 1; i >= 0; i--) ctx.lineTo(ind[i][2], ind[i][0]);
        ctx.closePath();
        var g = ctx.createLinearGradient(11, 0, 19.5, 0);
        g.addColorStop(0, "#c45f1c");
        g.addColorStop(0.45, "#ee8a3a");
        g.addColorStop(1, "#b9561a");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
    }

    function indlaes(navn, f) {
        var sti = MAPPE + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc4.6: kunne ikke indlaese " + sti);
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

        /* Er ChatGPT-figuren til SVG-spritet hentet? */
        bil: function (navn) { return !!(BIL_FOR[navn] && bil(BIL_FOR[navn].bil)); },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold. Er ChatGPT-figuren hentet,
           tegnes den (med proppen eller bromvandet) i stedet for SVG'en. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn];
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            var bf = BIL_FOR[navn], im = bf ? bil(bf.bil) : null, r = bf ? BIL_MAAL[bf.bil] : null;
            if (im && r) {
                var sx = b / f.b, sy = h / f.h;
                if (bf.prop || r.ind) {
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.scale(sx, sy);
                    if (bf.prop) tegnProp(ctx);
                    if (r.ind) tegnPipetteVaeske(ctx, r.ind);
                    ctx.restore();
                }
                ctx.drawImage(im, x + r.x * sx, y + r.y * sy, r.b * sx, r.h * sy);
                return true;
            }
            if (!p || !p.klar) return false;
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        }
    };
}());
