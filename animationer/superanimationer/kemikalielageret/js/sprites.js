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
        /* Det indre, som stoffet fylder, og feltet til etiketten */
        pulverglas: { b: 100, h: 130, indV: 10, indH: 90, indTop: 34, indBund: 126, indR: 9,
                      etiketV: 12, etiketH: 88, etiketTop: 54, etiketBund: 108 },
        /* Displayet, tastaturet (3 x 10 taster) og spraekken til etiketten */
        etiketmaskine: { b: 240, h: 150, lcdV: 30, lcdH: 210, lcdTop: 24, lcdBund: 64,
                         tastV: 32, tastTop: 78, tastB: 15, tastH: 11, tastMellem: 3, tastSoejler: 10, tastRaekker: 3,
                         slidsX: 6, slidsTop: 34, slidsBund: 58 },
        /* Kanten, glassene falder ned over, og midten af maerkatet */
        kasse: { b: 170, h: 130, kantY: 34, aabningV: 12, aabningH: 158, maerkeX: 85, maerkeY: 80 }
    };

    /* ----- ChatGPT-figurerne i bil/ (figurrunde 4. dec. 2026) -----------------
       Glasset (den tomme krukke fra sc5.4), etiketmaskinen og papkassen er
       tegnet af ChatGPT og ligger som WebP i bil/. SVG'erne bruges, indtil
       billederne er hentet. BILMAAL har de samme felter som MAAL, maalt i
       billederne og regnet om til SVG'ens enheder (se
       ~/NK_Undervisning/animationsforslag/diverse-figurer/vaerktoej/proces.py).
       bil: rektanglet, billedet tegnes i (kan gaa lidt uden for kassen). */
    var BILMAAL = {
        /* Krukken er 400 x 520 (samme forhold som pulverglasset): laaget y 2-21,
           kroppen x 8-92 fra y 37; det indre og etiketten er som i SVG'en */
        pulverglas: { bil: "krukke", x: 0, y: 0, b: 100, h: 130 },
        /* Etiketmaskinen 1532 x 943 strakt til 240 x 150: displayet x 29-212,
           y 23-59, tasterne 3 x 10 fra (29, 72), spalten ved x 16 */
        etiketmaskine: { bil: "etiketmaskine", x: 0, y: 0, b: 240, h: 150,
                         M: { b: 240, h: 150, lcdV: 29.1, lcdH: 211.7, lcdTop: 23.2, lcdBund: 59,
                              tastV: 29, tastTop: 71.9, tastB: 16.9, tastH: 14.2, tastMellem: 1.7, tastSoejler: 10, tastRaekker: 3,
                              slidsX: 16.4, slidsTop: 25.4, slidsBund: 57.3 } },
        /* Papkassen: forsiden x 10-160 med kanten i y 34; flapperne gaar ud over
           kassen. Maerkatet (det hvide papir) har midte i (83.6, 82.3) */
        kasse: { bil: "kasse", x: -7.06, y: -13.8, b: 185.4, h: 143.8,
                 M: { b: 170, h: 130, kantY: 34, aabningV: 12, aabningH: 158, maerkeX: 83.6, maerkeY: 82.3, lige: true } }
    };
    var BIL = {};
    Object.keys(BILMAAL).forEach(function (n) {
        var im = new Image();
        im.src = "bil/" + BILMAAL[n].bil + ".webp";
        BIL[n] = im;
    });
    function bilKlar(n) { var im = BIL[n]; return !!(im && im.complete && im.naturalWidth > 0); }

    /* ----- Reolen og samlebaandet (ChatGPT, 8. dec. 2026, ikke godkendt endnu) --
       Begge skifter bredde og hoejde med skaermen, saa billederne er skaaret i
       stykker, der strakkes hver for sig (tegning.js: T.reol, T.braet, T.baand
       og T.ben). Stykkerne ligger under hinanden i bil/reol.webp og
       bil/baand.webp; STYKKE er [x, y, b, h] i billedet. Lavet af
       ~/NK_Undervisning/animationsforslag/sc2.3_kemikalielageret-figurer/
       vaerktoej/proces.py, som ogsaa skriver tallene.
       reol: top (topbraettet med enderne), bag (bagvaeggen i et rum), hylde,
       bund, side_v og side_h (stolperne). baand: v og h (enderne med rullen),
       midte (et stykke ramme med én bolt, gentages), ben og fod. */
    var STYKKE = {
        reol: { top: [3, 3, 1084, 32], bag: [3, 41, 1012, 188], hylde: [3, 235, 1012, 34], bund: [3, 275, 1012, 38],
                side_v: [3, 319, 26, 644], side_h: [3, 969, 26, 644] },
        baand: { v: [3, 3, 62, 53], h: [3, 62, 63, 53], midte: [3, 121, 167, 53], ben: [3, 180, 19, 250], fod: [3, 436, 32, 12] }
    };
    var ATLAS = {};
    Object.keys(STYKKE).forEach(function (n) {
        var im = new Image();
        im.src = "bil/" + n + ".webp?v=lager8dec";
        ATLAS[n] = im;
    });
    function atlasKlar(n) { var im = ATLAS[n]; return !!(im && im.complete && im.naturalWidth > 0); }

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* Faremaerkerne: FN's GHS-piktogrammer, kopieret fra laboratoriet i
       NK_Undervisning (kilde og licens i sprites/ghs/KILDE.md). Romben
       fylder hele filens kvadrat. */
    FILER.ghs_giftig = { fil: "GHS-pictogram-skull.svg", mappe: "sprites/ghs/", b: 64, h: 64 };
    FILER.ghs_sundhedsskadelig = { fil: "GHS-pictogram-exclam.svg", mappe: "sprites/ghs/", b: 64, h: 64 };

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc2.3: kunne ikke indlaese " + sti);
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

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. */
        /* Maalene for navn: billedets, naar det er hentet, ellers SVG'ens */
        maal: function (navn) {
            var B = BILMAAL[navn];
            return B && B.M && bilKlar(navn) ? B.M : MAAL[navn];
        },

        tegn: function (ctx, navn, x, y, b, h) {
            var B = BILMAAL[navn];
            if (B && bilKlar(navn)) {
                var f0 = FILER[navn], kx = b / f0.b, ky = (h === undefined ? b * f0.h / f0.b : h) / f0.h;
                ctx.drawImage(BIL[navn], x + B.x * kx, y + B.y * ky, B.b * kx, B.h * ky);
                return true;
            }
            var p = lager[navn], f = FILER[navn];
            if (!p || !p.klar || !f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        },

        /* Er stykkerne til reolen eller baandet hentet? */
        stykkerKlar: function (navn) { return atlasKlar(navn); },

        /* Stykket del af navn (reol, baand): [b, h] i billedet */
        stykkeMaal: function (navn, del) { var r = STYKKE[navn][del]; return { b: r[2], h: r[3] }; },

        /* Tegner stykket del af navn i rektanglet (x, y, b, h) */
        stykke: function (ctx, navn, del, x, y, b, h, u0, u1) {
            var r = STYKKE[navn][del];
            if (b <= 0 || h <= 0) return;
            /* u0 og u1: kun en vandret del af stykket (px i billedet) */
            var sx = r[0], sb = r[2];
            if (u0 !== undefined) { sx = r[0] + u0; sb = u1 - u0; }
            ctx.drawImage(ATLAS[navn], sx, r[1], sb, r[3], x, y, b, h);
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
