/* =====================================================================
   sprites.js - fotoudstyret i foto/ (19. dec. 2026, R27)

   Fotoene hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er et foto ikke klar
   endnu, springes det bare over i det billede. Prompter, originaler og
   vaerktoej: NK_Undervisning/animationsforslag/loeft-19-dec
   (lav_montre.py og ret_lager.py).

   ../../v2/kemichael/kemichael.js tilfoejer laererens sprites (og
   kaffekoppen) med deres egen mappe, derfor startes indlaesningen
   foerst fra app.js.

   MAAL er tingens ramme og det, koden skriver eller tegner i fotoet,
   i rammens enheder. foto: [fil, x, y, b, h] er fotoets plads i rammen
   (det kan gaa lidt uden for).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAAL = {
        /* Det indre, som stoffet fylder, og feltet til etiketten */
        pulverglas: { b: 100, h: 130, indV: 5.8, indH: 94.2, indTop: 40, indBund: 117.5, indR: 8,
                      etiketV: 4, etiketH: 96, etiketTop: 52, etiketBund: 106, foto: ["pulverglas", 0, 0, 100, 131] },
        /* Displayet, tastaturet (3 x 10 taster) og spraekken til etiketten */
        etiketmaskine: { b: 240, h: 142.5, lcdV: 27.6, lcdH: 224.4, lcdTop: 12, lcdBund: 48,
                         tastV: 11.6, tastTop: 55.6, tastB: 19.4, tastH: 15.7, tastMellem: 2.58, tastSoejler: 10, tastRaekker: 3,
                         slidsX: 15.7, slidsTop: 10.5, slidsBund: 50, foto: ["etiketmaskine", 0, 0, 240, 142.5] },
        /* Papkassen: kanten, glassene falder ned bag, og midten af det hvide papir */
        kasse: { b: 170, h: 124, kantY: 34, aabningV: 12, aabningH: 158, maerkeX: 85.5, maerkeY: 77.2, maerkeB: 74,
                 foto: ["papkasse", -9.7, -34.1, 191.6, 158.4] }
    };

    var BIL = {};
    function hent(n) {
        var im = new Image();
        im.src = "foto/" + n + ".webp?v=19dec";
        BIL[n] = im;
    }
    function bilKlar(n) { var im = BIL[n]; return !!(im && im.complete && im.naturalWidth > 0); }
    Object.keys(MAAL).forEach(function (n) { hent(MAAL[n].foto[0]); });

    /* Reolen og samlebaandet skifter bredde og hoejde med skaermen, saa
       fotoene er delt i stykker, der strækkes hver for sig (tegning.js:
       T.reol, T.braet, T.baand og T.ben). STYKKE er [x, y, b, h] i fotoet.
       reol: top (topbraettet med enderne), bag (bagvaeggen i et rum), hylde,
       bund, side_v og side_h (stolperne). baand: v og h (enderne med rullen)
       og midte (et stykke ramme med tre ruller, gentages). */
    var STYKKE = {
        reol: { top: [0, 0, 1471, 32], bag: [32, 34, 1408, 176], hylde: [32, 210, 1408, 28], bund: [32, 609, 1408, 29],
                side_v: [0, 32, 27, 577], side_h: [1445, 32, 26, 577] },
        baand: { v: [0, 0, 330, 142], h: [1030, 0, 478, 142], midte: [330, 0, 525, 142] },
        ben: { ben: [0, 0, 40, 260] }
    };
    Object.keys(STYKKE).forEach(hent);

    var FILER = {};

    /* Faremaerkerne: FN's GHS-piktogrammer, kopieret fra laboratoriet i
       NK_Undervisning (kilde og licens i sprites/ghs/KILDE.md). Romben
       fylder hele filens kvadrat. */
    FILER.ghs_giftig = { fil: "GHS-pictogram-skull.svg", mappe: "sprites/ghs/", b: 64, h: 64 };
    FILER.ghs_sundhedsskadelig = { fil: "GHS-pictogram-exclam.svg", mappe: "sprites/ghs/", b: 64, h: 64 };

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || "sprites/") + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("kemikalielageret: kunne ikke indlaese " + sti);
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
            if (MAAL[navn]) return bilKlar(MAAL[navn].foto[0]);
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. */
        maal: function (navn) { return MAAL[navn]; },

        tegn: function (ctx, navn, x, y, b, h) {
            if (MAAL[navn]) {
                var M = MAAL[navn], F = M.foto, kx = b / M.b, ky = h / M.h;
                if (!bilKlar(F[0])) return false;
                ctx.drawImage(BIL[F[0]], x + F[1] * kx, y + F[2] * ky, F[3] * kx, F[4] * ky);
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
        stykkerKlar: function (navn) { return bilKlar(navn); },

        /* Stykket del af navn (reol, baand): [b, h] i billedet */
        stykkeMaal: function (navn, del) { var r = STYKKE[navn][del]; return { b: r[2], h: r[3] }; },

        /* Tegner stykket del af navn i rektanglet (x, y, b, h) */
        stykke: function (ctx, navn, del, x, y, b, h, u0, u1) {
            var r = STYKKE[navn][del];
            if (b <= 0 || h <= 0) return;
            /* u0 og u1: kun en vandret del af stykket (px i billedet) */
            var sx = r[0], sb = r[2];
            if (u0 !== undefined) { sx = r[0] + u0; sb = u1 - u0; }
            ctx.drawImage(BIL[navn], sx, r[1], sb, r[3], x, y, b, h);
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
