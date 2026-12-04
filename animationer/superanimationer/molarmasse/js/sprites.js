/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/ og ChatGPT-
   figurerne fra bil/ (figurrunde 4. dec. 2026, se BIL nedenfor)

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
        /* Den digitale vaegt: skaalens overflade og displayet */
        vaegt: { b: 240, h: 130, skaalX: 120, skaalY: 13, skaalB: 156, dispV: 72, dispH: 168, dispTop: 68, dispBund: 94, bund: 128 },
        /* Skaalvaegten: foden med knivsaeggen, armen og en skaal */
        skaal_fod: { b: 200, h: 300, aegX: 100, aegY: 36, skalaY: 232, bund: 296 },
        skaal_arm: { b: 400, h: 40, midtX: 200, midtY: 20, krogV: 12, krogH: 388 },
        skaal_skaal: { b: 160, h: 170, krogX: 80, krogY: 6, fladeY: 146, fladeB: 148 },
        /* Vejebaaden til pulver og baegerglasset til vaesker */
        vejebaad: { b: 120, h: 36, indV: 16, indH: 104, indBund: 14, bund: 34 },
        baegerglas: { b: 200, h: 240, indV: 21, indH: 179, bund: 229, randY: 10, mlY: 1.2 },
        /* Reagensflasken paa fane 3 */
        flaske: { b: 100, h: 150, indV: 13, indH: 87, indTop: 56, indBund: 143, indR: 9,
                  etiketV: 18, etiketH: 82, etiketTop: 78, etiketBund: 128 }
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
            if (window.console) console.warn("sc5.1: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    /* ----- ChatGPT-figurerne (figurrunde 4. dec. 2026) --------------------------
       Billederne i bil/ er tegnet af ChatGPT og lagt i samme kasse som
       SVG-filen med samme navn, saa tallene i MAAL passer til begge. De er
       de samme i sc5.1, sc5.2, sc5.4 og sc5.6 (prompter, originaler og
       proces.py: ~/NK_Undervisning/animationsforslag/vaegt-og-krukker-figurer/).
       Er billedet hentet, tegner tegn() det i stedet for SVG-filen; ellers
       tegnes SVG-filen som hidtil. BIL_MAAL har de tal, der kun gaelder
       billedet (displayets vindue, knapperne, etiketten). EKSTRA er billeder
       uden SVG-fil; de tegnes med tegnBil(). */
    var BIL_MAPPE = "bil/";
    var BIL = { vaegt: "vaegt", skaal_fod: "skaal_fod", skaal_arm: "skaal_arm", skaal_skaal: "skaal_skaal", flaske: "flaske",
                vejebaad: "vejebaad", baegerglas: "baegerglas" };
    var EKSTRA = ["vejebaad_for", "kork"];
    var BIL_MAAL = {
        /* Vejebaaden er en dybere bakke: kassen er 44 hoej, og bunken staar paa bundens
           forkant (y 27). vejebaad_for er kun forkanten og tegnes oven paa bunken. */
        vejebaad: { h: 44, bund: 43.4, indV: 21.3, indH: 96.8, indBund: 24.5, forkant: 27 },
        /* Baegerglasset er set lidt oppefra: bunden og randen er ellipser (ry), og
           stregerne tegnes af tegning.js. 1 enhed pr. mL, saa 150 mL er under randen. */
        baegerglas: { indV: 29.6, indH: 170.4, bund: 211.9, randY: 32.8, mlY: 1, ryBund: 9.5, ryRand: 13.6, randMidt: 19.2 },
        vaegt: { dispV: 72, dispH: 168.5, dispTop: 63, dispBund: 89, knapV: [48.7, 76.1], knapH: [191.1, 76.1],
                 knapPx: 7, tekstY: 101, tekst: "Max 600 g   d = 0,01 g" },
        skaal_fod: { skalaY: 243 }
    };
    var billeder = {}, blandet = {};

    function hentBil(fil) {
        if (!billeder[fil]) {
            billeder[fil] = new Image();
            billeder[fil].src = BIL_MAPPE + fil + ".webp";
        }
        return billeder[fil];
    }

    function bilErKlar(fil) {
        var im = billeder[fil];
        return !!(im && im.complete && im.naturalWidth > 0);
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
            for (var n in BIL) {
                if (Object.prototype.hasOwnProperty.call(BIL, n)) hentBil(BIL[n]);
            }
            EKSTRA.forEach(hentBil);
        },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Er ChatGPT-billedet til SVG-filen navn hentet? */
        bilKlar: function (navn) {
            return !!BIL[navn] && bilErKlar(BIL[navn]);
        },

        /* MAAL for navn. Tegnes billedet, gaelder dets egne tal i BIL_MAAL. */
        maal: function (navn) {
            if (!BIL_MAAL[navn] || !NK.Sprites.bilKlar(navn)) return MAAL[navn];
            if (!blandet[navn]) {
                var ud = {}, k;
                for (k in MAAL[navn]) ud[k] = MAAL[navn][k];
                for (k in BIL_MAAL[navn]) ud[k] = BIL_MAAL[navn][k];
                blandet[navn] = ud;
            }
            return blandet[navn];
        },

        /* Billedet fil (uden SVG-fil), eller null, hvis det ikke er hentet */
        billede: function (fil) {
            return bilErKlar(fil) ? billeder[fil] : null;
        },

        /* Tegner billedet fil i (x, y, b, h). Giver false, hvis det ikke er hentet. */
        tegnBil: function (ctx, fil, x, y, b, h) {
            if (!bilErKlar(fil)) return false;
            ctx.drawImage(billeder[fil], x, y, b, h);
            return true;
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn];
            var bil = BIL[navn] && bilErKlar(BIL[navn]);
            if (!f || (!bil && (!p || !p.klar))) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            ctx.drawImage(bil ? billeder[BIL[navn]] : p.img, x, y, b, h);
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
