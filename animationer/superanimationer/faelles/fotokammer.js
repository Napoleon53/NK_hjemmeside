/* =====================================================================
   fotokammer.js - varmekammeret som foto (19. dec. 2026)

   Faelles for Alkaners kogepunkt og Intermolekylaere bindinger: kammeret,
   reagensglasset, ballonen, termometeret, vandbadet, hylden med stativet
   og proppen, taendstikkerne og ilden. Indlaeses efter fotorum.js og foer
   animationens sprites.js. Fotoene ligger i foto/kammer/ og er lavet af
   NK_Undervisning/animationsforslag/loeft-19-dec/vaerktoej/lav_kammer.py.

   MAAL har de samme navne som animationernes egne tal (js/sprites.js).
   Funktionerne tegner kun fotoet; vaesken, boblerne, varmen, kulden og
   tallene i displayet tegnes af animationens tegning.js. Indtil fotoene
   er hentet, svarer klar() false, og animationen tegner sine gamle SVG'er.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK = window.NK || {};
    var mappe = (document.currentScript && document.currentScript.src || "../faelles/fotokammer.js").replace(/fotokammer\.js.*$/, "foto/kammer/");
    var BIL = {};
    ["kammer", "kammer_for", "glas", "glas_kort", "termometer", "ballon", "ballon_glans", "slap", "vandbad",
        "prop", "hylde", "stativ", "taendstikaeske", "taendstik", "flamme", "ildkugle", "lupring"].forEach(function (n) {
        BIL[n] = new Image();
        BIL[n].src = mappe + n + ".webp?v=19dec";
    });
    function klar(n) {
        if (n) return BIL[n].complete && BIL[n].naturalWidth > 0;
        return Object.keys(BIL).every(function (k) { return klar(k); });
    }

    var F = {
        klar: klar,
        bil: function (n) { return BIL[n]; },

        MAAL: {
            /* Glasset, strakt til 200 hoejt: det indre (vaegge, bundens halvcirkel), randen og den ydre bund */
            reagensglas: { b: 39.85, h: 200, indV: 3.05, indH: 37.05, indTop: 5, bundMidte: 180.4, bundR: 17,
                           mundY: 1.5, mundV: 0, mundH: 39.85, ydreBund: 200 },
            /* Kammeret, 240 bredt: ruden (rum), kraven (hul), kassens top (loft), displayet og foedderne.
               Glasset staar i hullet i bunden og stikker op gennem kraven. */
            kammer: { b: 240, h: 361, rumV: 31.9, rumH: 208.6, rumTop: 71.8, rumBund: 243.6, hulV: 95.7, hulH: 144.3, loft: 16.6,
                      dispV: 33.1, dispH: 135.8, dispTop: 286, dispBund: 324.5, bund: 361, glasBund: 229, glasH: 252 },
            /* Termometeret: kapillaerroeret, skalaen paa den hvide strimmel og beholderen */
            termometer: { b: 36, h: 480, soejleV: 16, soejleH: 20, soejleBund: 456, skalaTop: 30, skalaBund: 432, kugleY: 467 }
        },
        /* Ballonens radius, naar den er fuld (28 i de gamle figurer), i glassets enheder */
        BALLON_R: 31,

        kammerBag: function (ctx, K) {
            if (NK.Fotorum) NK.Fotorum.skygge(ctx, K.xMidte, K.bund, K.b);
            ctx.drawImage(BIL.kammer, K.x, K.y, K.b, K.h);
        },
        kammerFor: function (ctx, K) { ctx.drawImage(BIL.kammer_for, K.x, K.y, K.b, K.h); },

        /* Ballonen paa glassets munding (mx, my). r: radius i px. oppust: 0 er den
           slappe ballon, 1 er pustet op. Ringen foelger glasset, og kroppen foelger r. */
        ballon: function (ctx, mx, my, s, r, oppust, farve) {
            var ring = 43 * s, bund = my + 5.5 * s, alfa = ctx.globalAlpha;
            if (oppust < 1) {
                var ks = ring / 688, im = farvet("slap", farve);
                ctx.globalAlpha = alfa * (oppust > 0.5 ? 2 * (1 - oppust) : 1);
                ctx.drawImage(im, mx - ring / 2, bund - 290 * ks, 864 * ks, 351 * ks);
            }
            if (oppust > 0) {
                ctx.globalAlpha = alfa * Math.min(1, oppust * 2);
                var b = farvet("ballon", farve), rs = ring / 351, bs = 2 * Math.max(r, 16 * s) / 682;
                /* Fotoets raekker 32-1005; ringen er 930-1005 */
                var yR = bund - 75 * rs, yT = my - 12 * s - 2.18 * r, q = b.height / 973;
                var strimler = [[32, 620]];
                for (var y = 620; y < 1005; y += 14) strimler.push([y, Math.min(1005, y + 14)]);
                strimler.forEach(function (st) {
                    var m = (st[0] + st[1]) / 2, t = NK.klamp((m - 620) / 280, 0, 1);
                    var sx = bs + (rs - bs) * t * t * (3 - 2 * t);
                    function py(v) { return v <= 930 ? yT + (v - 32) / 898 * (yR - yT) : yR + (v - 930) * rs; }
                    var y0 = py(st[0]), y1 = py(st[1]);
                    ctx.drawImage(b, 0, (st[0] - 32) * q, b.width, (st[1] - st[0]) * q, mx - 340.5 * sx, y0, 682 * sx, y1 - y0 + 0.6);
                });
            }
            ctx.globalAlpha = alfa;
        },

        /* Termometeret uden vaeske og uden tal: de sorte streger paa den hvide strimmel */
        termometer: function (ctx, TM) {
            var s = TM.s;
            ctx.drawImage(BIL.termometer, TM.x - 23.5 * s, TM.top - 3.2 * s, 46.7 * s, 486.4 * s);
        },
        streger: function (ctx, TM, trin, store) {
            ctx.save();
            ctx.strokeStyle = "rgba(24, 28, 36, 0.9)";
            for (var t = Math.ceil(TM.omr.min / trin) * trin; t <= TM.omr.max + 1e-6; t += trin) {
                var y = TM.yFor(t), stor = Math.abs(t % store) < 1e-6 || t === 0, b = (stor ? 5.2 : 3.6) * TM.s;
                ctx.lineWidth = stor ? 1.5 : 1;
                ctx.beginPath();
                ctx.moveTo(TM.x - b, y);
                ctx.lineTo(TM.x + b, y);
                ctx.stroke();
            }
            ctx.restore();
        },

        /* Staalringen om en lup med midte (x, y) og radius r */
        lupring: function (ctx, x, y, r) {
            var ry = r / 0.925;
            ctx.drawImage(BIL.lupring, x - ry, y - ry, 2 * ry, 2 * ry);
        },

        /* Det korte glas med prop paa hylden: (x, y) midten af bunden, u er px pr. pixel i fotoet */
        prop: function (ctx, x, top, s) {
            ctx.drawImage(BIL.prop, x - 26 * s, top - 15 * s, 52 * s, 38 * s);
        },
        glasKort: function (ctx, x, y, h) {
            var u = h / 1393;
            ctx.drawImage(BIL.glas_kort, x - 192.5 * u, y - h, 385 * u, h);
        },
        /* Hylden fra x0 til x1 med oversiden i y, og stativet foran glassene */
        hylde: function (ctx, x0, x1, y) {
            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
            ctx.fillRect(x0 + 4, y + 10, x1 - x0 - 4, 4);
            /* Kun selve plankens forkant: knaegtene ville staa bag navnene under glassene */
            ctx.drawImage(BIL.hylde, 0, 0, 1474, 37, x0, y, x1 - x0, 10);
            ctx.fillStyle = "rgba(255, 226, 190, 0.3)";
            ctx.fillRect(x0, y, x1 - x0, 1);
            ctx.restore();
        },
        stativ: function (ctx, x0, x1, yHylde, h) {
            var im = BIL.stativ, k = h / 286, p = 54, pb = p * k, yT = yHylde - h, lav = Math.max(3, 14 * k);
            ctx.drawImage(im, p, 25, 968 - 2 * p, 46, x0 + pb - 0.5, yT + 25 * k, x1 - x0 - 2 * pb + 1, 46 * k);
            ctx.drawImage(im, p, 250, 968 - 2 * p, 30, x0 + pb - 0.5, yHylde - lav, x1 - x0 - 2 * pb + 1, lav);
            ctx.drawImage(im, 0, 0, p, 286, x0, yT, pb, h);
            ctx.drawImage(im, 968 - p, 0, p, 286, x1 - pb, yT, pb, h);
        }
    };

    /* Den hvide ballon i animationens farve; glansen bliver hvid */
    var lager = {};
    function farvet(n, farve) {
        var id = n + farve;
        if (lager[id]) return lager[id];
        var im = BIL[n], c = document.createElement("canvas"), k = c.getContext("2d");
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        k.drawImage(im, 0, 0);
        k.globalCompositeOperation = "multiply";
        k.fillStyle = farve;
        k.fillRect(0, 0, c.width, c.height);
        k.globalCompositeOperation = "destination-in";
        k.drawImage(im, 0, 0);
        if (n === "ballon") {
            k.globalCompositeOperation = "source-over";
            k.drawImage(BIL.ballon_glans, 0, 0);
        }
        lager[id] = c;
        return c;
    }

    NK.Fotokammer = F;
}());
