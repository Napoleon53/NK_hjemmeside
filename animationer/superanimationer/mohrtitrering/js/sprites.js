/* =====================================================================
   sprites.js - udstyret som fotos (19. dec. 2026, R27)

   foto/kolbe: den koniske kolbe. foto/buret tegnes i vandrette skiver, saa
   roeret kan straekkes; stang, fod, klemme og greb er egne fotos (de samme
   som i titrering_eddike). Proeverne og baegerglasset staar i VARER.
   Prompter, originaler og vaerktoej: NK_Undervisning/animationsforslag/
   loeft-19-dec (ret_mohr.py, lav_proever.py).

   Maalene er i originalfotoenes pixels (1024 x 1536).
   Overskriver kolbeGeo, kolbeSti, kolbeVaeske, kolbeGlas, buretGeo, buret,
   haneSted og stativ i tegning.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, T = NK.Tegn;
    /* Kolben: billedet er fotoet fra (50, 64), 924 x 1416. INDRE: halve indvendige bredder */
    var KOL = { src: "foto/kolbe.webp?v=19dec", x0: 50, y0: 64, b: 924, h: 1416, cx: 510.5, rand: 74, bund: 1471, ib: 1405 };
    var INDRE = [[80, 138], [374, 138], [424, 147], [524, 180], [624, 214], [724, 247], [824, 281], [924, 314], [1024, 347],
                 [1124, 379], [1174, 394], [1224, 408], [1274, 420], [1324, 424], [1364, 414], [1390, 388], [1405, 350]];
    var VAEG = 22;             /* glassets tykkelse */
    /* Buretten: billedet er fotoet fra (440, 14), 144 bredt. Roerets inderside er 491-534 */
    var BUR = { src: "foto/buret.webp?v=19dec", x0: 440, y0: 14, b: 144, cx: 512.3, ind: 21.5 };
    var DELE = {};
    ["stang", "fod", "klemme", "greb", "greb_lys"].forEach(function (n) { DELE[n] = { src: "foto/" + n + ".webp?v=19dec" }; });
    var STRAEK = 1.38;         /* kolben er bredere end i virkeligheden, saa ionerne kan vaere der */

    function hent(o) {
        o.img = new Image();
        o.img.onload = function () { o.klar = true; };
        o.img.src = o.src;
    }
    hent(KOL);
    hent(BUR);
    Object.keys(DELE).forEach(function (n) { hent(DELE[n]); });
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }

    function lerp(a, b, u) { return a + (b - a) * u; }

    /* Den indvendige halve bredde i originalens pixels i hoejden Y */
    function hwS(Y) {
        if (Y < INDRE[0][0] || Y > KOL.ib) return 0;
        for (var i = 1; i < INDRE.length; i++) {
            if (Y <= INDRE[i][0]) return lerp(INDRE[i - 1][1], INDRE[i][1], (Y - INDRE[i - 1][0]) / (INDRE[i][0] - INDRE[i - 1][0]));
        }
        return 0;
    }

    T.kolbeGeo = function (cx, bund, h, b, Vfuld) {
        var g = { cx: cx, bund: bund, h: h };
        g.sy = h / (KOL.bund - KOL.rand);
        g.sx = g.sy * STRAEK;
        g.Y = function (y) { return KOL.bund - (bund - y) / g.sy; };
        g.yy = function (Y) { return bund - (KOL.bund - Y) * g.sy; };
        g.top = bund - h;
        g.b = 2 * 446 * g.sx;
        g.nb = 2 * 138 * g.sx;
        g.halsBund = g.yy(374);
        g.keglBund = g.yy(1324);
        g.ib = g.yy(KOL.ib);
        g.r = 81 * g.sy;
        g.hw = function (y) { return Math.max(0, hwS(g.Y(y)) * g.sx - 1); };
        g.Vfuld = Vfuld || 40;
        g.niveau = function (V) {
            return g.ib - g.h * 0.42 * Math.min(1.65, Math.pow(Math.max(0, V) / g.Vfuld, 0.6));
        };
        return g;
    };

    /* Indersiden (ind) eller ydersiden af kolben som sti */
    function sti(ctx, g, ind) {
        var y, ud = ind ? 0 : VAEG * g.sx, y0 = g.top + 6 * g.sy, step = 2;
        ctx.beginPath();
        ctx.moveTo(g.cx - g.hw(y0 + 1) - ud, y0);
        for (y = y0; y <= g.ib; y += step) ctx.lineTo(g.cx - g.hw(y) - ud, y);
        ctx.lineTo(g.cx, g.ib + (ind ? 0 : 60 * g.sy));
        for (y = g.ib; y >= y0; y -= step) ctx.lineTo(g.cx + g.hw(y) + ud, y);
    }
    T.kolbeSti = sti;

    var gammelVaeske = T.kolbeVaeske;
    T.kolbeVaeske = function (ctx, g, v) {
        if (!g.sx) { gammelVaeske(ctx, g, v); return; }
        ctx.save();
        sti(ctx, g, true);
        ctx.closePath();
        ctx.clip();
        var y = v.niveau, sA = v.slutA || 0, m = 0.5 * (v.maelk || 0), i, c = [];
        for (i = 0; i < 3; i++) {
            c[i] = v.farve[i] + (250 - v.farve[i]) * m;
            if (sA > 0) c[i] += (v.slut[i] - c[i]) * Math.min(1, 0.9 * sA);
        }
        var w = g.b;
        var lg = ctx.createLinearGradient(0, y, 0, g.bund);
        lg.addColorStop(0, T.rgba(c, (v.alfa === undefined ? 0.85 : v.alfa) * 0.9));
        lg.addColorStop(1, T.rgba(c, v.alfa === undefined ? 0.85 : v.alfa));
        ctx.fillStyle = lg;
        ctx.fillRect(g.cx - w, y, 2 * w, g.bund - y);
        /* Overfladen: en lys, flad ellipse */
        var hw = g.hw(y);
        ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
        ctx.beginPath();
        ctx.ellipse(g.cx, y, hw, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    T.kolbeGlas = function (ctx, g, lys) {
        if (!KOL.klar || !g.sx) return;
        ctx.save();
        skygge(ctx, g.cx, g.bund - 1, g.b * 1.05);
        if (lys) {
            sti(ctx, g, false);
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.3 * lys) + ")";
            ctx.lineWidth = 14;
            ctx.lineJoin = "round";
            ctx.stroke();
        }
        ctx.drawImage(KOL.img, g.cx - (KOL.cx - KOL.x0) * g.sx, g.yy(KOL.y0), KOL.b * g.sx, KOL.h * g.sy);
        if (lys) {
            sti(ctx, g, false);
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            ctx.lineJoin = "round";
            ctx.stroke();
        }
        ctx.restore();
    };

    /* ----- Buretten og stativet ---------------------------------------------------------
       cx: aksen, top: ubrugt, y0: stregen ved 0 mL, prML: enheder pr. mL, hane: hanens midte.
       Skiverne (originalens raekker): kanten 14-120, roeret 120-1270, hanen 1270-1370
       (dens midte er 1331) og spidsen 1370-1522. */
    T.buretGeo = function (cx, top, y0, prML, hane, bord) {
        var g = { cx: cx, y0: y0, prML: prML, hane: hane, bord: bord || 372, sb: 0.37 };
        var sb = g.sb;
        g.b = 57 * sb;
        g.iw = 2 * BUR.ind * sb;
        g.dTop = hane - 61 * sb;
        g.eTop = hane + 39 * sb;
        g.spids = g.eTop + 26;
        g.klemme = y0 - 23;
        g.roerBund = g.dTop;
        g.stang = cx - 158;
        g.y = function (V) { return y0 + V * prML; };
        return g;
    };

    function skive(ctx, g, Y0, Y1, y, h) {
        if (h <= 0) return;
        ctx.drawImage(BUR.img, 0, Y0 - BUR.y0, BUR.b, Y1 - Y0, g.cx - (BUR.cx - BUR.x0) * g.sb, y, BUR.b * g.sb, h + 0.6);
    }

    /* Stang, fod, muffe og arm. Klemmens baand foran buretten tegnes i T.buret */
    var KS = 0.29;             /* klemmens stoerrelse: enheder pr. pixel i klemme.webp (560 x 62) */
    function tegnStativ(ctx, g) {
        var x = g.stang, b = 11, st = DELE.stang, fb = 100, fh = fb * 32 / 424, kl = DELE.klemme;
        skygge(ctx, x + 22, g.bord, fb);
        if (st.klar) {
            var fra = g.klemme - 34;
            ctx.drawImage(st.img, x - b / 2, fra, b, g.bord - fra - fh * 0.5);
        }
        if (DELE.fod.klar) ctx.drawImage(DELE.fod.img, x - 28, g.bord - fh, fb, fh);
        if (kl.klar) {
            var ky = g.klemme - 31 * KS, aV = x + 37 * KS, aH = g.cx - 130 * KS;
            ctx.drawImage(kl.img, 0, 0, 131, 62, x - 94 * KS, ky, 131 * KS, 62 * KS);
            ctx.drawImage(kl.img, 146, 0, 168, 62, aV - 0.5, ky, aH - aV + 1, 62 * KS);
        }
    }

    T.buret = function (ctx, g, v) {
        if (!BUR.klar) return;
        var cx = g.cx, sb = g.sb, iw = g.iw;
        ctx.save();
        tegnStativ(ctx, g);
        /* Vaesken bag glasset (sølv(I)nitrat er farveløs; svagt blaa, saa den kan ses) */
        var ny = g.y(v.V);
        ctx.fillStyle = "rgba(160, 200, 236, 0.55)";
        if (ny < g.roerBund) ctx.fillRect(cx - iw / 2, ny, iw, g.roerBund - ny);
        ctx.beginPath();
        ctx.moveTo(cx - iw / 2, g.roerBund);
        ctx.lineTo(cx - 4, g.dTop + 26 * sb);
        ctx.lineTo(cx - 4, g.eTop);
        ctx.lineTo(cx - 1.5, g.spids - 2);
        ctx.lineTo(cx + 1.5, g.spids - 2);
        ctx.lineTo(cx + 4, g.eTop);
        ctx.lineTo(cx + 4, g.dTop + 26 * sb);
        ctx.lineTo(cx + iw / 2, g.roerBund);
        ctx.closePath();
        ctx.fill();
        /* Glasset i skiver: kanten, roeret, hanen og spidsen */
        var yA = g.klemme - 62, yB = yA + 106 * sb;
        skive(ctx, g, 14, 120, yA, yB - yA);
        skive(ctx, g, 120, 1270, yB, g.dTop - yB);
        skive(ctx, g, 1270, 1370, g.dTop, g.eTop - g.dTop);
        skive(ctx, g, 1370, 1522, g.eTop, g.spids - g.eTop + 0.5);
        if (DELE.klemme.klar) ctx.drawImage(DELE.klemme.img, 350, 0, 210, 62, cx - 130 * KS, g.klemme - 31 * KS, 210 * KS, 62 * KS);
        /* Grebet: vandret er lukket, lodret er aaben */
        var gr = v.haneLys && DELE.greb_lys.klar ? DELE.greb_lys : DELE.greb;
        if (gr.klar) {
            ctx.save();
            ctx.translate(cx, g.hane);
            ctx.rotate(-Math.max(0, Math.min(1, v.aaben || 0)) * Math.PI / 2);
            ctx.drawImage(gr.img, -28, -28 * 70 / 307, 56, 56 * 70 / 307);
            ctx.restore();
        }
        /* Inddelingen: en streg pr. mL, lange streger og tal for hver 5 mL */
        var x0 = cx - iw / 2;
        ctx.strokeStyle = "rgba(244, 248, 252, 0.9)";
        for (var m = 0; m <= 25; m++) {
            var y = g.y(m), lang = m % 5 === 0;
            ctx.lineWidth = lang ? 1.5 : 0.9;
            ctx.beginPath();
            ctx.moveTo(x0, y);
            ctx.lineTo(x0 + (lang ? iw * 0.75 : iw * 0.4), y);
            ctx.stroke();
        }
        if (v.tal !== false) {
            for (m = 0; m <= 25; m += 5) T.tekst(ctx, String(m), cx + g.b / 2 + 4, g.y(m), 13, "#dde3ea", "left", "500");
        }
        /* Menisken */
        if (ny < g.y(25) + 4) {
            ctx.strokeStyle = "rgba(225, 240, 252, 0.95)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx - iw / 2, ny - 1.5);
            ctx.quadraticCurveTo(cx, ny + 2, cx + iw / 2, ny - 1.5);
            ctx.stroke();
        }
        if (v.foer !== undefined && v.foer !== null) {
            ctx.strokeStyle = "#f2c53d";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(cx - g.b / 2 - 12, g.y(v.foer));
            ctx.lineTo(cx + g.b / 2 + 2, g.y(v.foer));
            ctx.stroke();
            ctx.setLineDash([]);
        }
        if (v.haneLys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
            ctx.lineWidth = 3;
            T.rundt(ctx, cx - 34, g.hane - 20, 68, 40, 8);
            ctx.stroke();
        }
        ctx.restore();
    };

    T.haneSted = function (g) {
        var sb = g.sb || 0.36;
        void sb;
        return { x: g.cx - 32, y: g.hane - 20, b: 64, h: 40, luft: 4, side: "hoejre" };
    };


    /* ----- Prøverne og bægerglasset (3. dec. 2026) ---------------------------------------
       VARER: billede og etikettens plads som broekdele af billedet (x0, x1, y0, y1). */
    var VARER = {
        skaal: { src: "foto/skaal.webp?v=19dec" },
        havvand: { src: "foto/havvand.webp?v=19dec", et: [0.03, 0.975, 0.44, 0.735] },
        oeje: { src: "foto/oeje.webp?v=19dec", et: [0.03, 0.97, 0.565, 0.885] },
        pose: { src: "foto/pose.webp?v=19dec", et: [0.13, 0.855, 0.345, 0.64] },
        salt: { src: "foto/salt.webp?v=19dec", et: [0.02, 0.98, 0.44, 0.73] },
        baeger: { src: "foto/baegerglas.webp?v=19dec", form: 1, ind: [0.1125, 0.8875, 0.078, 0.907], tud: [0.01, 0.07] }
    };
    Object.keys(VARER).forEach(function (k) { hent(VARER[k]); });
    T.VARER = VARER;

    /* En proeve: x midten, bund bordet, h hoejden. linjer: tekst paa etiketten. Giver kassen. */
    T.vare = function (ctx, navn, x, bund, h, linjer, lys, a) {
        var v = VARER[navn];
        if (!v || !v.klar) return { x: x - h * 0.3, y: bund - h, b: h * 0.6, h: h };
        var b = h * v.img.width / v.img.height, x0 = x - b / 2, y0 = bund - h;
        ctx.save();
        ctx.globalAlpha = a === undefined ? 1 : a;
        skygge(ctx, x, bund - 1, b);
        ctx.drawImage(v.img, x0, y0, b, h);
        if (v.et && linjer && linjer.length) {
            var ex0 = x0 + v.et[0] * b, ex1 = x0 + v.et[1] * b, ey0 = y0 + v.et[2] * h, ey1 = y0 + v.et[3] * h;
            var bb = ex1 - ex0, hh = ey1 - ey0, n = linjer.length, lh = Math.min(19, hh / (n + 0.4));
            linjer.forEach(function (l, j) {
                var px = NK.passendeSkrift(ctx, l, bb - 8, Math.min(17, lh * 0.95), 10, j ? "500" : "700");
                T.tekst(ctx, l, (ex0 + ex1) / 2, (ey0 + ey1) / 2 + (j - (n - 1) / 2) * lh, px, "#14181f", "center", j ? "500" : "700");
            });
        }
        if (lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3;
            T.rundt(ctx, x0 - 8, y0 - 8, b + 16, h + 14, 10);
            ctx.stroke();
        }
        ctx.restore();
        return { x: x0, y: y0, b: b, h: h };
    };

    /* Bægerglasset: x midten, bund, h hoejden, fyld 0-1, farve [r,g,b], linjer paa etiketten,
       vinkel (radianer, med uret) om tuden. Tuden vender mod hoejre (billedet spejles). */
    T.baegerMaal = function (h) { var v = VARER.baeger; return { b: h * v.form, h: h }; };
    T.baeger = function (ctx, x, bund, h, fyld, farve, linjer, vinkel, lys) {
        var v = VARER.baeger;
        if (!v.klar) return;
        var m = T.baegerMaal(h), b = m.b, x0 = -b / 2, y0 = -h;
        var tx = b / 2 - v.tud[0] * b, ty = -h + v.tud[1] * h;   /* tuden (spejlet) */
        ctx.save();
        if (!vinkel) skygge(ctx, x, bund - 1, b * 0.88);
        ctx.translate(x, bund);
        if (vinkel) { ctx.translate(tx, ty); ctx.rotate(vinkel); ctx.translate(-tx, -ty); }
        var ix0 = x0 + (1 - v.ind[1]) * b, ix1 = x0 + (1 - v.ind[0]) * b, iy0 = y0 + v.ind[2] * h, iy1 = y0 + v.ind[3] * h;
        if (fyld > 0.002) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(ix0, iy0, ix1 - ix0, iy1 - iy0);
            ctx.clip();
            var top = iy1 - (iy1 - iy0) * 0.62 * fyld;
            ctx.fillStyle = T.rgba(farve, 0.5);
            ctx.fillRect(ix0, top, ix1 - ix0, iy1 - top);
            ctx.fillStyle = "rgba(235, 245, 255, 0.35)";
            ctx.beginPath();
            ctx.ellipse((ix0 + ix1) / 2, top, (ix1 - ix0) / 2 - 1, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.scale(-1, 1);
        ctx.drawImage(v.img, x0, y0, b, h);
        ctx.scale(-1, 1);
        if (linjer && linjer.length && !vinkel) {
            var ew = ix1 - ix0 + 2, eh = 14 + 16 * linjer.length, ey = y0 + h * 0.42;
            ctx.fillStyle = "#fbfaf5";
            ctx.fillRect(-ew / 2, ey, ew, eh);
            ctx.strokeStyle = "#a79e88";
            ctx.lineWidth = 1;
            ctx.strokeRect(-ew / 2, ey, ew, eh);
            linjer.forEach(function (l, j) {
                var px = NK.passendeSkrift(ctx, l, ew - 4, 14, 9, j ? "500" : "600");
                T.tekst(ctx, l, 0, ey + 15 + j * 16, px, "#14181f", "center", j ? "500" : "600");
            });
        }
        if (lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3;
            T.rundt(ctx, x0 - 7, y0 - 7, b + 14, h + 12, 9);
            ctx.stroke();
        }
        ctx.restore();
        return { x: x - b / 2, y: bund - h, b: b, h: h, tud: { x: x + tx, y: bund + ty } };
    };

    /* Stativet hoerer til buretten og tegnes sammen med den */
    T.stativ = function () {};
}());
