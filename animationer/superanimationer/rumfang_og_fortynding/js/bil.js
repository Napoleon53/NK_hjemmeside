/* =====================================================================
   bil.js - ChatGPT-figurerne i bil/ (figurrunde 4. dec. 2026)

   glas: cylinderens glas paa fane 1 (det samme som i sc5.7), stempel:
   skiven, stangen og haandtaget, baeger: maaleglasset paa fane 2 (sc6.3's
   godkendte baegerglas med tuden til venstre). Prompter, originaler og
   proces.py: ~/NK_Undervisning/animationsforslag/gas-figurer/.

   Glassene tegnes i ni felter: hjoernerne (randens ender med tuden og
   bundens hjoerner) i fast skala, vaeggene strakt lodret og randen og
   bunden strakt vandret, saa de passer til alle stoerrelser. Tallene i BIL
   er spritets pixel. Er et billede ikke hentet (eller fejler det), tegner
   js/tegning.js den gamle tegning som hidtil.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var BIL = {
        /* ydV/ydH: ydervaeggene, indV/indH: inderkanterne, kolV/kolH: hjoernefelternes
           graenser (genskinnene er med i dem), top: randens top, baandT/baandB: randens
           og bundens baand, indBund: indersidens bund, bund: ydersidens bund */
        glas: { W: 495, H: 812, ydV: 21, indV: 40.5, kolV: 96, kolH: 418.5, indH: 454.5, ydH: 473.2,
                top: 7.5, baandT: 40.5, baandB: 753, indBund: 765, bund: 800.2 },
        baeger: { W: 322, H: 357, ydV: 18, indV: 30, kolV: 90, kolH: 255, indH: 300, ydH: 310,
                  top: 1, baandT: 30, baandB: 325, indBund: 336, bund: 353 },
        /* Stemplet: haandtaget (hV-hH, hT-hB), stangen (sV-sH), skiven (dV-dH, dT-dB)
           og skivens ender (til kapV og fra kapH), som ikke strækkes */
        stempel: { W: 235, H: 376, hV: 35.5, hH: 201.5, hT: 3, hB: 26.5, sV: 107, sH: 128,
                   dV: 3, dH: 231.5, dT: 305.5, dB: 373.5, kapV: 26, kapH: 208.5 }
    };
    var lager = {};
    Object.keys(BIL).forEach(function (n) {
        lager[n] = new Image();
        lager[n].src = "bil/" + n + ".webp";
    });

    function bil(navn) {
        var im = lager[navn];
        return im && im.complete && im.naturalWidth > 0 ? im : null;
    }

    NK.Bil = {
        BIL: BIL,
        bil: bil,

        /* Glasset navn i ni felter, saa inderkanterne lander i xIndV og xIndH, randens
           top i yTop og indersidens bund i yIndBund. f: skalaen for hjoernerne.
           Giver false, hvis billedet ikke er hentet. */
        tegnGlas: function (ctx, navn, xIndV, xIndH, yTop, yIndBund, f) {
            var im = bil(navn), A = BIL[navn];
            if (!im) return false;
            var xs = [0, A.kolV, A.kolH, A.W], ys = [0, A.baandT, A.baandB, A.H];
            var x0 = xIndV - A.indV * f, x1 = x0 + A.kolV * f;
            var x3 = xIndH + (A.W - A.indH) * f, x2 = x3 - (A.W - A.kolH) * f;
            if (x2 < x1) { x1 = x2 = (x1 + x2) / 2; }
            var y0 = yTop - A.top * f, y1 = y0 + A.baandT * f;
            var y3 = yIndBund + (A.H - A.indBund) * f, y2 = y3 - (A.H - A.baandB) * f;
            if (y2 < y1) { y1 = y2 = (y1 + y2) / 2; }
            var xd = [x0, x1, x2, x3], yd = [y0, y1, y2, y3];
            for (var i = 0; i < 3; i++) {
                for (var j = 0; j < 3; j++) {
                    if (xd[i + 1] - xd[i] < 0.5 || yd[j + 1] - yd[j] < 0.5) continue;
                    ctx.drawImage(im, xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j],
                                  xd[i], yd[j], xd[i + 1] - xd[i] + 0.4, yd[j + 1] - yd[j] + 0.4);
                }
            }
            return true;
        },

        /* Stemplets skive i (x, y, b, h): enderne i skivens egen skala, midten strakt.
           stang: { b, h, hb, hh } tegner stangen og haandtaget oven paa skiven. */
        tegnStempel: function (ctx, x, y, b, h, stang) {
            var im = bil("stempel"), A = BIL.stempel;
            if (!im) return false;
            var k = h / (A.dB - A.dT);
            var kv = (A.kapV - A.dV) * k, kh = (A.dH - A.kapH) * k;
            if (kv + kh > b * 0.6) { kv = kh = b * 0.3; }
            if (stang) {
                var cx = x + b / 2, top = y - stang.h;
                ctx.drawImage(im, A.sV, A.hB, A.sH - A.sV, A.dT - A.hB, cx - stang.b / 2, top, stang.b, stang.h + 1);
                ctx.drawImage(im, A.hV, A.hT, A.hH - A.hV, A.hB - A.hT, cx - stang.hb / 2, top - stang.hh + 1, stang.hb, stang.hh);
            }
            ctx.drawImage(im, A.dV, A.dT, A.kapV - A.dV, A.dB - A.dT, x, y, kv, h);
            ctx.drawImage(im, A.kapV, A.dT, A.kapH - A.kapV, A.dB - A.dT, x + kv, y, b - kv - kh, h);
            ctx.drawImage(im, A.kapH, A.dT, A.dH - A.kapH, A.dB - A.dT, x + b - kh, y, kh, h);
            return true;
        }
    };
}());
