/* =====================================================================
   sprites.js - fotoudstyret i foto/ (19. dec. 2026, R27)

   Fotoene hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er et foto ikke klar
   endnu, springes det bare over i det billede. Prompter, originaler og
   vaerktoej: NK_Undervisning/animationsforslag/loeft-19-dec
   (lav_montre.py og ret_grundstof.py).

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites (og
   kaffekoppen) med deres egen mappe, derfor startes indlaesningen
   foerst fra app.js.

   MAAL er beholdernes ramme og det indre i rammens enheder.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAAL = {
        /* Akrylkuben: fotoet fylder hele rammen */
        kube: { b: 60, h: 60, indV: 5, indH: 54.4, indTop: 5, indBund: 54.2 },
        /* Den tilsmeltede ampul: fotoet x 2-26; omridset staar i tegning.js */
        ampul: { b: 28, h: 100 },
        /* Praeparatglasset med olie og sort laag: fotoet x 0,85-39,15 */
        olie: { b: 40, h: 80, indV: 3.2, indH: 36.4, indTop: 25, indBund: 75, indR: 5 },
        /* Reagensflasken paa fane 2 */
        flaske: { b: 100, h: 150 }
    };

    /* Maalene i fotoene (brøkdele af billedet) */
    var BILMAAL = {
        /* Tavlen tegnes i ni stykker, saa rammen ikke strækkes */
        tavle: { v: 28 / 1497, h: 30 / 1497, top: 25 / 651, bund: 34 / 651 },
        /* Kassen: forsiden begynder i 30 % af hoejden; enderne strækkes ikke i bredden */
        kasse: { for: 122 / 409, ende: 0.105 },
        /* Reolens stykker [x, y, b, h] i px: udstillingen er bygget af dem */
        reol: { ramme: [0, 0, 1471, 638, 27, 32, 26, 29], rum: [130, 34, 1200, 176] },
        /* Flasken til vaesker og glasset til pulver, i fotoets egen bredde 90 og 100 */
        flaske: { b: 90, h: 166.5, indV: 4.66, indH: 85.34, indTop: 59.92, indBund: 149.25, niveau: 75.8, etiketV: 5.72, etiketH: 84.28, etiketTop: 94.16, etiketBund: 131.27 },
        pulverglas: { b: 100, h: 131.4, indV: 5.74, indH: 94.26, indTop: 40.6, indBund: 118.81, niveau: 62, etiketV: 3.98, etiketH: 96.02, etiketTop: 54.65, etiketBund: 102.2 },
        /* De 26 faste grundstoffer efter atomnummer: 7 felter a 200 x 170 px i hver raekke */
        proever: { b: 200, h: 170, soejler: 7 },
        kube: {}, ampul: {}, praeparatglas: {}
    };
    var BIL = {};
    Object.keys(BILMAAL).forEach(function (n) {
        var im = new Image();
        im.src = "foto/" + n + ".webp?v=19dec";
        BIL[n] = im;
    });
    function bilKlar(n) { var im = BIL[n]; return !!(im && im.complete && im.naturalWidth > 0); }

    /* Kemichaels filer (kemichael.js) */
    var FILER = {};

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || "sprites/") + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("grundstofudstilling: kunne ikke indlaese " + sti);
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
            if (navn === "olie") navn = "praeparatglas";
            if (BIL[navn]) return bilKlar(navn);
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
