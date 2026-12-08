/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. _sprites.html
   viser dem alle alene.

   Siden figurrunden 4. dec. 2026 tegnes reagensglasset med ChatGPT-
   figuren i bil/ (BIL_MAAL nedenfor); SVG'en er reserven, til billedet
   er hentet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Reagensglasset med prop fra sc4.6, tegnet til en lys baggrund.
           Inderside x 12-48, rund bund med midte (30, 200) og radius 18. */
        reagensglas: { b: 60, h: 230, indV: 12, indH: 48, top: 40, bundC: 200, r: 18 },
        /* Termometeret fra sc4.1. Soejlen er x 16-20, skalaen gaar fra
           y 16 (oeverst) til y 432 (nederst), kuglen har midte (18, 460). */
        termometer: { b: 36, h: 480, soejleX0: 16, soejleX1: 20, skalaTop: 16, skalaBund: 432, kugleX: 18, kugleY: 460, kugleR: 13 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* ----- ChatGPT-figurerne (figurrunde 4. dec. 2026) ------------------------
       Reagensglasset er det samme som i sc3.5 (bil/reagensglas.webp), saa
       alle reagensglas paa siden er ens. Prompterne og originalerne ligger i
       NK_Undervisning/animationsforslag/reagensglas-figurer/ (og sc3.5-
       figurer/) sammen med vaerktoej/proces.py, der har skaaret og maalt det.
       Er billedet hentet, tegner NK.Sprites.tegn det i stedet for SVG'en;
       indtil da tegnes SVG'en som foer.

       BIL_MAAL er billedets plads (x, y, b, h) i SVG'ens enheder (60 x 230):
       indersiden x 12-48 og bunden inderst y 218 som i SVG'en, saa vaesken
       fra instrument.js passer. Glasset gaar fra x 4,9 til 52,5, kanten er i y 14,
       og bunden yderst i y 222.
       ChatGPT-glasset har ingen prop. Proppen er sit eget ChatGPT-billede
       (prop) og tegnes lige bag glasset, saa glassets kant ligger uden om
       den. BIL_MAAL.prop er som proppen i SVG'en: toppen 42 bred i y 2
       (x 9-51), bunden i y 38. Er den ikke hentet, tegnes SVG'ens prop af
       koden (tegnProp). */
    /* 8. dec. 2026 (T33d): Niels: "Figuren i fane 3 er grim". sc3.5-glasset var
       naesten usynligt paa den lyse plade, saa fane 3 har nu sit eget ChatGPT-glas
       med tydelige kanter og proppen i samme billede (glas_a i NK_Undervisning/
       animationsforslag/alkoholer_og_syrer-figurer/, maalt af vaerktoej/proces.py).
       Indersiden x 12-48 og bunden inderst y 218 som i SVG'en; proppen gaar op
       til y -0,9, bunden yderst er y 220,8. */
    var BIL_MAAL = {
        reagensglas: { x: 4.09, y: -0.92, b: 49.28, h: 221.68 }
    };
    var BIL = {};

    function hentBil(navn) {
        if (BIL[navn]) return;
        var im = new Image();
        im.addEventListener("error", function () {
            if (window.console) console.warn("sc4.7: kunne ikke indlaese bil/" + navn + ".webp (den gamle figur bruges)");
        });
        im.src = "bil/" + navn + ".webp?v=t33e";   /* nyt glas i T33e */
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

    function indlaes(navn, f) {
        var sti = MAPPE + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc4.7: kunne ikke indlaese " + sti);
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

        /* Er ChatGPT-figuren hentet? */
        bil: function (navn) { return !!bil(navn); },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold. Er ChatGPT-figuren hentet,
           tegnes den (og proppen) i stedet for SVG'en. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn];
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            var im = bil(navn), r = BIL_MAAL[navn];
            if (im && r) {
                var sx = b / f.b, sy = h / f.h;
                if (navn === "reagensglas" && BIL_MAAL.prop) {
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.scale(sx, sy);
                    tegnProp(ctx);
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
