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

    /* Fotoudstyret (19. dec. 2026) i foto/. MAAL nedenfor er maalt i fotoene, saa
       vaesken staar inde i glasset. over: stregerne og tallene som SVG oven paa
       fotoet, i den ramme (ob x oh), de er tegnet i. Indtil et foto er hentet, tegnes
       den gamle SVG. Prompter, originaler og vaerktoej:
       ~/NK_Undervisning/animationsforslag/loeft-19-dec/ (lav_kit.py, ret_konc.py). */
    var BIL = {
        glas1l: { over: "glas1l_streger.svg", ob: 180, oh: 240 },
        maalekolbe: {},
        flaske: {},
        pulverglas: {},
        spatel: {},
        vaegt: {},
        vejebaad: {}
    };
    /* Fotos uden en gammel SVG: hentes af sig selv og tegnes med NK.Sprites.foto */
    var FOTO = {};
    ["vejebaad_for", "pulver", "baeger"].forEach(function (n) {
        FOTO[n] = new Image();
        FOTO[n].src = "foto/" + n + ".webp?v=19dec";
    });

    function hentBil(post, navn, b) {
        var mangler = b.over ? 2 : 1;
        function hentet() {
            mangler -= 1;
            if (mangler === 0) { post.bilKlar = true; post.klar = true; }
        }
        post.bil = new Image();
        post.bil.addEventListener("load", hentet);
        post.bil.src = "foto/" + navn + ".webp?v=19dec";
        if (b.over) {
            post.over = new Image();
            post.over.addEventListener("load", hentet);
            post.over.src = MAPPE + b.over;
        }
    }

    var MAAL = {
        /* Baegerglasset paa 1 L paa fane 1: det indre, skalaen og tuden */
        glas1l: { b: 180, h: 242.8, indV: 22, indH: 158, indTop: 18, indBund: 222, indR: 10, prL: 180, tudX: 14, tudY: 12, bund: 241.48 },
        /* Maalekolben paa fane 2: halsen, boblen og maerket */
        maalekolbe: { b: 120, h: 260, halsV: 53.84, halsH: 66.16, halsTop: 5.2, halsBund: 128.32, bobleX: 60, bobleY: 201.85, bobleR: 50, bundY: 244.26, maerke: 92.32, tekstY: 216, bund: 255.88, indre: [[130.0, 8.5], [134.1, 10.3], [138.2, 12.7], [142.3, 15.7], [146.4, 19.2], [150.6, 22.7], [154.7, 26.3], [158.8, 29.8], [162.9, 33.0], [167.0, 36.1], [171.1, 38.8], [175.2, 41.4], [179.3, 43.5], [183.4, 45.5], [187.5, 47.2], [191.6, 48.6], [195.7, 49.8], [199.8, 50.9], [203.9, 51.5], [208.0, 51.8], [212.1, 51.7], [216.2, 51.5], [220.3, 50.9], [224.4, 50.1], [228.5, 48.8], [232.6, 47.2], [236.7, 45.4], [240.8, 43.0], [244.6, 25.7]] },
        /* Flasken paa fane 2 */
        flaske: { b: 90, h: 166.5, indV: 4.66, indH: 85.34, indTop: 59.92, indBund: 149.25, vaeskeTop: 75.84, etiketV: 5.72, etiketH: 84.28, etiketTop: 94.16, etiketBund: 131.27, bund: 163.45, halsY: 17.45 },
        /* Krukken, vaegten, vejebaaden og spatlen */
        pulverglas: { b: 100, h: 131.4, indV: 5.74, indH: 94.26, indTop: 40.6, indBund: 118.81, indR: 7, etiketV: 3.98, etiketH: 96.02, etiketTop: 54.65, etiketBund: 102.2, bund: 129.01 },
        vaegt: { b: 240, h: 85.9, skaalX: 120, skaalY: 2.2, skaalB: 156, dispV: 64.9, dispH: 175.6, dispTop: 29.9, dispBund: 56.9, bund: 85.4 },
        vejebaad: { b: 120, h: 35.4, indV: 12, indH: 108, indBund: 21, bund: 35 },
        spatel: { b: 160, h: 13.1, bladX: 12, bladY: 6, spidsX: 1, endeX: 159 }
    };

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
            if (window.console) console.warn("sc6.2: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
        if (BIL[navn] && !f.mappe) hentBil(post, navn, BIL[navn]);
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
        },

        /* Et foto, eller null, til det er hentet */
        foto: function (navn) {
            var im = FOTO[navn];
            if (!im && lager[navn] && lager[navn].bilKlar) im = lager[navn].bil;
            return im && im.complete && im.naturalWidth > 0 ? im : null;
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
            if (p.bilKlar) {
                ctx.drawImage(p.bil, x, y, b, h);
                if (p.over) ctx.drawImage(p.over, x, y, b * BIL[navn].ob / f.b, h * BIL[navn].oh / f.h);
            } else {
                ctx.drawImage(p.img, x, y, b, h);
            }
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
