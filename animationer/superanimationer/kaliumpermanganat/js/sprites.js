/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. Her er kun
   urglasset og draabeflasken; vaesken, draaberne, luppen og
   partiklerne tegnes i kode (js/tegning.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Urglasset: kanten (110, 22), vaeskens overflade (110, 30) rx 84 ry 13, bunden y 72.
           bundInd: vaeskens laveste punkt, skaal: hvor en draabe lander i et tomt glas */
        urglas: { b: 220, h: 84, cx: 110, kant: 22, vy: 30, vrx: 84, vry: 13, bund: 72, bundInd: 63, skaal: 58 },
        /* Draabeflasken: tudens spids (32, 1), etiketten x 8-56, y 66-104 */
        draabeflaske: { b: 64, h: 128, tud: { x: 32, y: 1 }, etiket: { x: 8, y: 72, b: 48, h: 32 } }
    };

    /* ----- ChatGPT-figurerne i bil/ (figurrunde 4. dec. 2026) -----------------
       Urglasset, klinken, draabeflasken og luppen er tegnet af ChatGPT og
       ligger som WebP i bil/. SVG'erne og de tegnede figurer bruges, indtil
       billederne er hentet. BILMAAL er maalt i billederne med
       ~/NK_Undervisning/animationsforslag/diverse-figurer/vaerktoej/proces.py. */
    var BILMAAL = {
        /* Urglasset i samme enheder som MAAL.urglas (220 bredt, hviler i y 72):
           billedet tegnes i bil-rektanglet; kanten har midte i y 33 og rx 106,
           vaesken ligger under overfladen (110, 38) rx 86 ry 15 ned til y 69 */
        urglas: { b: 220, h: 84, cx: 110, kant: 33, vy: 38, vrx: 86, vry: 15, bund: 72, bundInd: 69, skaal: 64,
                  bil: { x: 4, y: 12.5, b: 212, h: 59.5 } },
        /* Klinken: 560 x 164; forkanten begynder i y 138 (fladen er 0-138) */
        klinke: { w: 560, h: 164, flade: 138 },
        /* Draabeflasken: 130 x 320 med tuden midt foroven; etiketten x 7-118, y 180-270,
           den roede streg oeverst paa etiketten */
        draabeflaske: { w: 130, h: 320, etiket: { x0: 7, y0: 180, x1: 118, y1: 270 } },
        /* Luppen: 620 x 639; ringens midte (263, 268.5), indre radius 243-249 */
        lup: { w: 620, h: 639, cx: 263, cy: 268.5, indre: 249 }
    };
    var BIL = {};
    function hentBil(navn) {
        var im = new Image();
        im.src = "bil/" + navn + ".webp";
        BIL[navn] = im;
    }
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
            if (window.console) console.warn("sc8.5: kunne ikke indlaese " + sti);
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
            Object.keys(BILMAAL).forEach(function (n) { if (!BIL[n]) hentBil(n); });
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
