/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   Alle sprites er tegnet til sc4.6.
   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites (og
   kaffekoppen) med deres egen mappe, derfor startes indlaesningen
   foerst fra app.js. (Samme fil som i sc4.1; kun MAAL er ny.)

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Maalt i fotoene (19. dec. 2026). Koeleskabet med fryseren: de to rum
           og de to flader, glassene staar paa (fryserens bund og glaspladen
           over groentsagsskuffen) */
        koeleskab: { b: 208, h: 520, rumV: 14, rumH: 194, fryserTop: 19, fryserGulv: 136,
                     koeleTop: 163, koeleGulv: 399, baand: 151, bund: 520 },
        /* Vinduet: karmen og solen */
        vindue: { b: 240, h: 373.5, karmV: 11, karmH: 229, karmY: 360, solX: 181.5, solY: 68 },
        /* Glasset: det indre og laaget */
        glas: { b: 60, h: 84, indV: 5.2, indH: 54.8, indTop: 18, indBund: 75.5, indR: 5,
                laagTop: 1, laagBund: 15, bund: 82 }
    };

    /* ----- Fotoene i foto/ (19. dec. 2026) ------------------------------------------
       Koeleskabet, vinduet, glasset og det hvide laag (farves i tegning.js).
       SVG'erne bruges, indtil fotoene er hentet. Prompter, originaler og
       vaerktoej (lav_ting.py, ret_fedt.py):
       ~/NK_Undervisning/animationsforslag/loeft-19-dec/. */
    var FOTO = ["koeleskab", "vindue", "smoerglas", "smoerlaag"];
    var BIL = {};
    function bilKlar(navn) {
        var im = BIL[navn];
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
            if (window.console) console.warn("sc4.6: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,
        bilKlar: bilKlar,
        bil: function (navn) { return BIL[navn]; },

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
            FOTO.forEach(function (n) {
                if (BIL[n]) return;
                BIL[n] = new Image();
                BIL[n].src = "foto/" + n + ".webp?v=19dec";
            });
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
            ctx.drawImage(bilKlar(navn) ? BIL[navn] : p.img, x, y, b, h);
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
