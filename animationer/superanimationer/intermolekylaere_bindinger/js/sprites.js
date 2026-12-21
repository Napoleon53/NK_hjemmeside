/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   Reagensglasset, temperaturkammeret og termometeret er tegnet til
   sc4.1 (Alkaners kogepunkt) og kopieret hertil, saa eleverne kender
   dem fra C-niveau. MAAL er de koordinater, der staar i kommentaren
   oeverst i hver SVG-fil. Aendres en fil, skal tallene her foelge med.

   Figurrunde 4. dec. 2026 (regel R27): kammeret og reagensglasset er nu
   ChatGPT-figurer, bil/kammer.webp og bil/reagensglas.webp. tegn() tegner
   billedet, naar det er hentet, og ellers SVG-filen som foer, i samme
   kasse. MAAL.kammer og MAAL.reagensglas er derfor maalt i billederne
   (se BIL nedenfor); SVG-filerne er kun reserven og passer ikke helt.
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
    var MAAL = { reagensglas: FK.MAAL.reagensglas, kammer: FK.MAAL.kammer, termometer: FK.MAAL.termometer };
    var BIL = { reagensglas: "glas" };
    function bilKlar(im) { return !!(im && im.complete && im.naturalWidth > 0); }

    function foto(navn) { return BIL[navn] ? FK.bil(BIL[navn]) : null; }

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
            if (window.console) console.warn("sb4.4: kunne ikke indlaese " + sti);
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
           naar det er hentet, ellers SVG-filen */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn], im = foto(navn);
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            if (bilKlar(im)) { ctx.drawImage(im, x, y, b, h); return true; }
            if (!p || !p.klar) return false;
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        }
    };
}());
