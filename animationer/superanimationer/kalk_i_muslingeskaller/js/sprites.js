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
        /* Maalene foelger fotoene i foto/ (19. dec. 2026). Den koniske kolbe:
           halsen er 33 bred ned til y 43, overfladen af de 20 mL staar i y 173,
           og indersidens bund er y 191 */
        kolbe: { b: 120.3, h: 200, bund: 199 },
        morter: { b: 140, h: 111, bund: 109 },
        muslingeskal: { b: 120, h: 80, bund: 78.5 },
        vaegt: { b: 240, h: 85.9, skaalX: 120, skaalY: 2.2, skaalB: 156, dispV: 64.9, dispH: 175.6, dispTop: 29.9, dispBund: 56.9, bund: 85.4 },
        vejebaad: { b: 120, h: 35.4, indV: 12, indH: 108, indBund: 21, bund: 35 },
        spatel: { b: 160, h: 13.1, bladX: 12, bladY: 6, spidsX: 1, endeX: 159 },
        lup: { b: 140, h: 140, midtX: 52, midtY: 52, r: 38 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* Fotoudstyret (19. dec. 2026) i foto/. Er et billede ikke hentet endnu,
       tegnes SVG'en. Se README, "Fotoudstyret". */
    var BILLEDER = ["bord", "kolbe", "vaegt", "vaegt_spejl", "vejebaad", "vejebaad_for", "spatel", "morter", "morter_spejl",
        "muslingeskal", "muslingeskal_spejl", "pulver", "stykker", "lupring"];
    var bilLager = {};

    function bil(navn) {
        var im = bilLager[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    /* Vaegtens bogstaver og tekstlinje som i SVG'en (ChatGPT tegner ikke tekst) */
    function vaegtTekst(ctx, x, y, k) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(k, k);
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#4b5058";
        ctx.font = "600 6.6px Segoe UI, sans-serif";
        ctx.fillText("Max 2200 g   d = 0,01 g", 120, 74);
        ctx.restore();
    }

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc5.11: kunne ikke indlaese " + sti);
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
            BILLEDER.forEach(function (n) {
                if (bilLager[n]) return;
                bilLager[n] = new Image();
                bilLager[n].src = "foto/" + n + ".webp?v=19dec";
            });
        },

        /* ChatGPT-billedet, naar det er hentet, ellers null */
        bil: bil,

        /* Tegner kun ChatGPT-billedet (fx vejebaadens forkant), hvis det er hentet */
        tegnBil: function (ctx, navn, x, y, b, h) {
            var im = bil(navn);
            if (!im) return false;
            ctx.drawImage(im, x, y, b, h);
            return true;
        },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. ChatGPT-billedet tegnes i SVG'ens sted, naar det
           er hentet; kunSvg tvinger SVG'en frem. */
        tegn: function (ctx, navn, x, y, b, h, kunSvg) {
            var p = lager[navn], f = FILER[navn];
            if (!f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            var im = kunSvg ? null : bil(navn);
            if (im) {
                ctx.drawImage(im, x, y, b, h);
                if (navn === "vaegt") vaegtTekst(ctx, x, y, b / f.b);
                return true;
            }
            if (!p || !p.klar) return false;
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
