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
        baegerglas: { over: "baegerglas_streger.svg", ob: 160, oh: 200 },
        glas1l: { over: "glas1l_streger.svg", ob: 180, oh: 240 },
        kar: { over: "kar_streger.svg", ob: 300, oh: 360 },
        maalekolbe: {},
        flaske: {},
        pulverglas: {},
        spatel: {},
        pipette: {},
        sproejteflaske: {},
        vandhane: {},
        vaegt: {},
        vejebaad: {}
    };
    /* Fotos uden en gammel SVG: hentes af sig selv og tegnes med NK.Sprites.foto */
    var FOTO = {};
    ["vandroer", "vejebaad_for", "pulver", "stang", "fod", "klemme"].forEach(function (n) {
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
        /* Karret paa fane 1: det indre, rumfangsskalaen, hanens tud og haandtag */
        /* (indR var 12 i SVG'en; ChatGPT-karret fra figurrunde 4. dec. har naesten skarpe hjoerner) */
        kar: { b: 314, h: 365.4, indV: 30, indH: 230, indTop: 13.24, indBund: 290, indR: 3, prL: 240, tudX: 294.0, tudY: 283.1, hanX: 282.0, hanY: 254.8, sokkel: 310.44, bund: 365.4 },
        /* Vandhanen: tuden og knappen */
        vandhane: { b: 143, h: 221, tudX: 9.4, tudY: 220.5, knapX: 136.6, knapY: 128.8, roerV: 79.0, roerH: 93.8 },
        /* Maalekolben: halsen, boblen og maerket */
        maalekolbe: { b: 120, h: 260, halsV: 53.84, halsH: 66.16, halsTop: 5.2, halsBund: 128.32, bobleX: 60, bobleY: 201.85, bobleR: 50, bundY: 244.26, maerke: 92.32, tekstY: 216, bund: 255.88, indre: [[130.0, 8.5], [134.1, 10.3], [138.2, 12.7], [142.3, 15.7], [146.4, 19.2], [150.6, 22.7], [154.7, 26.3], [158.8, 29.8], [162.9, 33.0], [167.0, 36.1], [171.1, 38.8], [175.2, 41.4], [179.3, 43.5], [183.4, 45.5], [187.5, 47.2], [191.6, 48.6], [195.7, 49.8], [199.8, 50.9], [203.9, 51.5], [208.0, 51.8], [212.1, 51.7], [216.2, 51.5], [220.3, 50.9], [224.4, 50.1], [228.5, 48.8], [232.6, 47.2], [236.7, 45.4], [240.8, 43.0], [244.6, 25.7]] },
        /* Fuldpipetten: stilken, maerket, boblen og spidsen */
        pipette: { b: 40, h: 262, stilkV: 18.2, stilkH: 21.8, maerke: 37.85, bobleX: 20, bobleY: 131.1, bobleRx: 10, bobleRy: 29.4, bobleTop: 101.69, nedreTop: 161.2, spids: 259.81, indre: [[99.6, 1.7], [101.7, 1.7], [103.8, 2.34], [105.8, 3.89], [107.9, 5.62], [110.0, 7.01], [112.1, 8.04], [114.1, 8.74], [116.2, 9.08], [118.3, 9.26], [120.4, 9.08], [122.5, 9.08], [124.5, 9.26], [126.6, 9.26], [128.7, 9.26], [130.8, 9.26], [132.8, 9.26], [134.9, 9.26], [137.0, 9.26], [139.1, 9.08], [141.1, 9.08], [143.2, 8.91], [145.3, 9.26], [147.4, 8.91], [149.4, 8.39], [151.5, 7.53], [153.6, 6.31], [155.7, 4.58], [157.7, 2.94], [159.8, 1.82], [161.9, 1.7]] },
        /* Baegerglasset paa fane 4 (400 mL) */
        baegerglas: { b: 160, h: 205.1, indV: 18, indH: 142, indTop: 16, indBund: 186, indR: 8, prmL: 0.35, bund: 203.76 },
        /* Baegerglasset paa 1 L paa fane 2: det indre, rumfangsskalaen og tuden */
        glas1l: { b: 180, h: 242.8, indV: 22, indH: 158, indTop: 18, indBund: 222, indR: 10, prL: 180, tudX: 14, tudY: 12, bund: 241.48 },
        /* Flasken med stamopløsningen (som sc7.2) */
        flaske: { b: 90, h: 151.0, indV: 5.5, indH: 84.62, indTop: 48.67, indBund: 137.25, vaeskeTop: 67.39, etiketV: 4.75, etiketH: 85.37, etiketTop: 84.62, etiketBund: 120.03, bund: 148.48, halsY: 7.49 },
        /* Sproejteflasken (som sc7.4) */
        sproejteflaske: { b: 101, h: 129.9, tudX: 1.5, tudY: 46.3, midtX: 75.4, midtY: 83.8, etiket: [54.4, 68.8, 96.5, 102.8], bund: 129.9 },
        /* Krukken, vaegten og vejebaaden (som sc5.5) */
        pulverglas: { b: 100, h: 131.4, indV: 5.74, indH: 94.26, indTop: 40.6, indBund: 118.81, indR: 7, etiketV: 3.98, etiketH: 96.02, etiketTop: 54.65, etiketBund: 102.2, bund: 129.01 },
        vaegt: { b: 240, h: 85.9, skaalX: 120, skaalY: 2.2, skaalB: 156, dispV: 64.9, dispH: 175.6, dispTop: 29.9, dispBund: 56.9, bund: 85.4 },
        vejebaad: { b: 120, h: 35.4, indV: 12, indH: 108, indBund: 21, bund: 35 },
        /* Spatlen og luppen (som sc2.1) */
        spatel: { b: 160, h: 13.1, bladX: 12, bladY: 6, spidsX: 1, endeX: 159 },
        lup: { b: 140, h: 140, midtX: 52, midtY: 52, r: 38 }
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
            if (window.console) console.warn("sc6.1: kunne ikke indlaese " + sti);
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
