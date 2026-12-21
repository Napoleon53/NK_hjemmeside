/* =====================================================================
   sprites.js - fotoudstyret i foto/ (19. dec. 2026, R27)

   Fotoene hentes med <img>, saa de ogsaa virker, naar siden aabnes
   direkte fra harddisken (file://). Er et foto ikke klar endnu, springes
   det bare over i det billede. Prompter, originaler og vaerktoej:
   NK_Undervisning/animationsforslag/loeft-19-dec (ret_saltivand.py).

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites med deres egen
   mappe, derfor startes indlaesningen foerst fra app.js.

   MAAL er fotoenes maal i tegneenheder: b og h er rammen, resten er
   maalt paa fotoet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "foto/", UDGAVE = ".webp?v=19dec";

    var MAAL = {
        baegerglas: { b: 200, h: 256.25, indV: 22.5, indH: 177.5, bund: 232.4, fod: 254, rand: 20, ml100: 112 },
        varmeplade: { b: 240, h: 82.6, pladeV: 10.3, pladeH: 229.7, pladeTop: 0, pladeBund: 9,
                      lampeVarme: [107, 47.5], lampeRoer: [133, 47.5], lampeR: 4.5,
                      knapVarme: [57.9, 48.3], knapRoer: [182.6, 48.3], knapR: 14, display: [93.6, 36, 52.8, 22.6] },
        termometer: { b: 15, h: 200, soejleV: 6.5, soejleH: 8.5, soejleBund: 189, nul: 172, hundrede: 18, stribeV: 5.1, stribeH: 9.9 },
        spatel:     { b: 160, h: 13, bladX: 12, bladY: 6.5, spidsX: 0, skaftX: 160 },
        pulverglas: { b: 90, h: 118.35, pulverV: 5.2, pulverH: 84.8, pulverTop: 64, pulverBund: 107, fod: 116.2, etiketX: 45, etiketY: 69,
                      etiket: [3.6, 49.7, 82.8, 42] },
        lup:        { b: 160, h: 160, linseX: 52, linseY: 52, linseR: 38 }
    };

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + UDGAVE, b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc2.1: kunne ikke indlaese " + sti);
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
            return !!(p && p.klar);
        },
        /* Er fotoet hentet? (til selvtesten) */
        bilKlar: function (navn) {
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

        /* Drejeknappen fra varmepladens foto, drejet v om sin midte (k = {x, y, r}, skala = pixels pr. enhed) */
        knap: function (ctx, k, navn, skala, v) {
            var p = lager.varmeplade, M = MAAL.varmeplade, c = navn === "roer" ? M.knapRoer : M.knapVarme;
            if (!p || !p.klar) return;
            var q = p.img.naturalWidth / M.b, r = M.knapR;
            ctx.save();
            ctx.translate(k.x, k.y);
            ctx.rotate(v);
            ctx.beginPath();
            ctx.arc(0, 0, r * skala * 0.93, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(p.img, (c[0] - r) * q, (c[1] - r) * q, 2 * r * q, 2 * r * q, -r * skala, -r * skala, 2 * r * skala, 2 * r * skala);
            ctx.restore();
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
