/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites (og
   kaffekoppen) med deres egen mappe, derfor startes indlaesningen
   foerst fra app.js.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Akrylkuben: proeven staar i forsidens indre */
        kube: { b: 60, h: 60, indV: 8, indH: 48, indTop: 14, indBund: 54 },
        /* Ampullen: omridset staar i AMPUL i tegning.js */
        ampul: { b: 40, h: 100 },
        /* Glasset med olie */
        olie: { b: 44, h: 80, indV: 6, indH: 38, indTop: 22, indBund: 76, indR: 5 },
        /* Reagensflasken paa fane 2 */
        flaske: { b: 100, h: 150, indV: 13, indH: 87, indTop: 56, indBund: 143, indR: 9,
                  etiketV: 18, etiketH: 82, etiketTop: 78, etiketBund: 128 }
    };

    /* ----- ChatGPT-figurerne i bil/ (figurrunde 4. dec. 2026) -----------------
       Tavlen, kassen med proeverne og flasken paa fane 2 er tegnet af ChatGPT
       (flasken er sc6.1's) og ligger som WebP i bil/. De gamle tegninger
       bruges, indtil billederne er hentet. Maalene er brøkdele af billedet,
       maalt med ~/NK_Undervisning/animationsforslag/diverse-figurer/vaerktoej/proces.py. */
    var BILMAAL = {
        /* Tavlen: rammen er 3,2 % af bredden i siderne, 7,1 % af hoejden foroven
           og 7,9 % forneden (med kridtrenden); den tegnes i ni stykker */
        tavle: { v: 55 / 1710, h: 55 / 1710, top: 58 / 815, bund: 64 / 815 },
        /* Kassen: forsiden begynder i 50 % af hoejden; enderne (7,4 % af bredden
           i hver side) strækkes ikke i bredden */
        kasse: { for: 338 / 677, ende: 160 / 2155 },
        /* Flasken (360 x 560) tegnes 150 hoej midt i MAAL.flaske; etiketten
           x 10-90, y 72-121 i flaskens enheder, det indre som i SVG'en */
        flaske: { etiketV: 11, etiketH: 89, etiketTop: 73, etiketBund: 120 }
    };
    var BIL = {};
    Object.keys(BILMAAL).forEach(function (n) {
        var im = new Image();
        im.src = "bil/" + n + ".webp";
        BIL[n] = im;
    });
    function bilKlar(n) { var im = BIL[n]; return !!(im && im.complete && im.naturalWidth > 0); }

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
            if (window.console) console.warn("sc1.2: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,
        BILMAAL: BILMAAL,
        BIL: BIL,
        bilKlar: bilKlar,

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
