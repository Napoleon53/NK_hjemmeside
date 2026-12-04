/* =====================================================================
   sprites.js - glasset og stativet som ChatGPT-tegninger (stilprøve T18b)

   bil/kolbe.png: den koniske kolbe paa sort, gjort gennemsigtig (glas = lys
   oven i sort). bil/buret.png: stativ, klemme og burette i ét billede, som
   tegnes i vandrette skiver, saa roeret og stangen kan straekkes.

   Maalene er maalt i ChatGPT's originaler (kolbe 1254 x 1254, buret
   1024 x 1536). Udsnittene i bil/ er beskaaret og skaleret (se KOL og BUR).
   Overskriver kolbeGeo, kolbeSti, kolbeVaeske, kolbeGlas, buretGeo, buret,
   haneSted og stativ i tegning.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, T = NK.Tegn;
    var KOL = { src: "bil/kolbe.png", x0: 230, y0: 30, s: 0.6, cx: 627.5, rand: 38, bund: 950, ib: 926 };
    var BUR = { src: "bil/buret.png", x0: 60, y0: 40, s: 0.5, cx: 629.5, ind: 11.5, stang: 191 };
    var STRAEK = 1.3;          /* kolben er tegnet bredere end i virkeligheden, saa ionerne kan vaere der */

    function hent(o) {
        o.img = new Image();
        o.img.onload = function () { o.klar = true; };
        o.img.src = o.src;
    }
    hent(KOL);
    hent(BUR);

    function lerp(a, b, u) { return a + (b - a) * u; }

    /* Den indvendige halve bredde i originalens pixels i hoejden Y */
    function hwS(Y) {
        if (Y < 44 || Y > KOL.ib) return 0;
        if (Y < 245) return 85;
        if (Y < 300) return lerp(85, 109, (Y - 245) / 55);
        var w = 147 + 0.383 * (Math.min(Y, 880) - 400);
        if (Y > 880) { var d = Y - 880, r = 46; w -= r - Math.sqrt(Math.max(0, r * r - d * d)); }
        return w;
    }

    T.kolbeGeo = function (cx, bund, h, b, Vfuld) {
        var g = { cx: cx, bund: bund, h: h };
        g.sy = h / (KOL.bund - KOL.rand);
        g.sx = g.sy * STRAEK;
        g.Y = function (y) { return KOL.bund - (bund - y) / g.sy; };
        g.yy = function (Y) { return bund - (KOL.bund - Y) * g.sy; };
        g.top = bund - h;
        g.b = 2 * 352 * g.sx;
        g.nb = 2 * 85 * g.sx;
        g.halsBund = g.yy(245);
        g.keglBund = g.yy(880);
        g.ib = g.yy(KOL.ib);
        g.r = 46 * g.sy;
        g.hw = function (y) { return Math.max(0, hwS(g.Y(y)) * g.sx - 1); };
        g.Vfuld = Vfuld || 40;
        g.niveau = function (V) {
            return g.ib - g.h * 0.42 * Math.min(1.65, Math.pow(Math.max(0, V) / g.Vfuld, 0.6));
        };
        return g;
    };

    /* Indersiden (ind) eller ydersiden af kolben som sti */
    function sti(ctx, g, ind) {
        var y, ud = ind ? 0 : 36 * g.sx, y0 = g.top + 6 * g.sy, step = 2;
        ctx.beginPath();
        ctx.moveTo(g.cx - g.hw(y0 + 1) - ud, y0);
        for (y = y0; y <= g.ib; y += step) ctx.lineTo(g.cx - g.hw(y) - ud, y);
        ctx.lineTo(g.cx, g.ib + (ind ? 0 : 24 * g.sy));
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
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.ellipse(g.cx, y, hw, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    T.kolbeGlas = function (ctx, g, lys) {
        if (!KOL.klar || !g.sx) return;
        ctx.save();
        if (lys) {
            sti(ctx, g, false);
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.3 * lys) + ")";
            ctx.lineWidth = 14;
            ctx.lineJoin = "round";
            ctx.stroke();
        }
        var im = KOL.img, W = im.width / KOL.s, H = im.height / KOL.s;
        ctx.drawImage(im, g.cx - (KOL.cx - KOL.x0) * g.sx, g.yy(KOL.y0), W * g.sx, H * g.sy);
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
       Skiverne (originalens raekker): A roer over klemmen (toner ud foroven), B klemmen,
       C roeret (straekkes), D hanen, E spidsen (60 %), F stangen, G foden. */
    T.buretGeo = function (cx, top, y0, prML, hane, bord) {
        var g = { cx: cx, y0: y0, prML: prML, hane: hane, bord: bord || 372, sb: 0.36 };
        var sb = g.sb;
        g.b = 59 * sb;
        g.iw = 2 * BUR.ind * sb;
        g.dTop = hane - (763 - 680) * sb;
        g.eTop = g.dTop + 110 * sb;
        g.spids = g.eTop + 105 * sb * 0.6;
        g.bBund = y0 - 5;
        g.bTop = g.bBund - 100 * sb;
        g.roerBund = g.dTop + 12 * sb;
        g.stang = cx + (BUR.stang - BUR.cx) * sb;
        g.y = function (V) { return y0 + V * prML; };
        return g;
    };

    function skive(ctx, g, Y0, Y1, y, h, a) {
        var im = BUR.img, s = BUR.s, sb = g.sb;
        if (h <= 0) return;
        ctx.globalAlpha = a === undefined ? 1 : a;
        ctx.drawImage(im, 0, (Y0 - BUR.y0) * s, im.width, (Y1 - Y0) * s,
            g.cx - (BUR.cx - BUR.x0) * sb, y, im.width / s * sb, h + 0.6);
        ctx.globalAlpha = 1;
    }

    T.buret = function (ctx, g, v) {
        if (!BUR.klar) return;
        var cx = g.cx, sb = g.sb, iw = g.iw;
        ctx.save();
        /* Vaesken bag glasset (sølv(I)nitrat er farveløs; svagt blaa, saa den kan ses) */
        var ny = g.y(v.V);
        ctx.fillStyle = "rgba(160, 200, 236, 0.55)";
        if (ny < g.roerBund) ctx.fillRect(cx - iw / 2, ny, iw, g.roerBund - ny);
        ctx.beginPath();
        ctx.moveTo(cx - iw / 2, g.roerBund);
        ctx.lineTo(cx - 2, g.dTop + 40 * sb);
        ctx.lineTo(cx - 1.5, g.spids - 2);
        ctx.lineTo(cx + 1.5, g.spids - 2);
        ctx.lineTo(cx + 2, g.dTop + 40 * sb);
        ctx.lineTo(cx + iw / 2, g.roerBund);
        ctx.closePath();
        ctx.fill();
        /* Glasset og stativet i skiver */
        var n = 10, yA = -50, hA = g.bTop - yA;
        for (var i = 0; i < n; i++) skive(ctx, g, 60 + (240 * i) / n, 60 + (240 * (i + 1)) / n, yA + hA * i / n, hA / n, Math.min(1, (i + 0.5) / (n * 0.7)));
        skive(ctx, g, 300, 400, g.bTop, g.bBund - g.bTop);
        skive(ctx, g, 400, 680, g.bBund, g.dTop - g.bBund);
        skive(ctx, g, 680, 790, g.dTop, g.eTop - g.dTop);
        skive(ctx, g, 790, 895, g.eTop, g.spids - g.eTop);
        var fod = 50 * sb, fBund = g.bord - fod;
        skive(ctx, g, 1000, 1010, g.spids, fBund - g.spids);
        skive(ctx, g, 1480, 1530, fBund, fod);
        /* Inddelingen: en streg pr. mL, lange streger og tal for hver 5 mL */
        var x0 = cx - iw / 2;
        ctx.strokeStyle = "rgba(244, 248, 252, 0.9)";
        for (var m = 0; m <= 25; m++) {
            var y = g.y(m), lang = m % 5 === 0;
            ctx.lineWidth = lang ? 1.5 : 0.9;
            ctx.beginPath();
            ctx.moveTo(x0, y);
            ctx.lineTo(x0 + (lang ? iw + 2 : iw * 0.6), y);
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
            T.rundt(ctx, cx - 26 * sb * 2.2, g.hane - 20, 120 * sb + 14, 40, 8);
            ctx.stroke();
        }
        ctx.restore();
    };

    T.haneSted = function (g) {
        var sb = g.sb || 0.36;
        return { x: g.cx - 65 * sb, y: g.hane - 22, b: 150 * sb, h: 44, luft: 4, side: "hoejre" };
    };


    /* ----- Prøverne og bægerglasset (3. dec. 2026) ---------------------------------------
       VARER: billede og etikettens plads som broekdele af billedet (x0, x1, y0, y1). */
    var VARER = {
        skaal: { src: "bil/skaal.png" },
        havvand: { src: "bil/havvand.png", et: [0.10, 0.90, 0.48, 0.71] },
        oeje: { src: "bil/oeje.png", et: [0.12, 0.89, 0.47, 0.82] },
        pose: { src: "bil/pose.png", et: [0.22, 0.79, 0.37, 0.69] },
        salt: { src: "bil/salt.png", et: [0.09, 0.93, 0.39, 0.74] },
        baeger: { src: "bil/baeger.png", ind: [0.098, 0.933, 0.03, 0.94], tud: [0.02, 0.035] }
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
        ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
        ctx.beginPath();
        ctx.ellipse(x + 3, bund - 1, b * 0.46, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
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
    T.baegerMaal = function (h) { var v = VARER.baeger; return { b: h * (v.klar ? v.img.width / v.img.height : 0.9), h: h }; };
    T.baeger = function (ctx, x, bund, h, fyld, farve, linjer, vinkel, lys) {
        var v = VARER.baeger;
        if (!v.klar) return;
        var m = T.baegerMaal(h), b = m.b, x0 = -b / 2, y0 = -h;
        var tx = b / 2 - v.tud[0] * b, ty = -h + v.tud[1] * h;   /* tuden (spejlet) */
        ctx.save();
        ctx.translate(x, bund);
        if (vinkel) { ctx.translate(tx, ty); ctx.rotate(vinkel); ctx.translate(-tx, -ty); }
        var ix0 = x0 + (1 - v.ind[1]) * b, ix1 = x0 + (1 - v.ind[0]) * b, iy0 = y0 + v.ind[2] * h, iy1 = y0 + v.ind[3] * h;
        if (fyld > 0.002) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(ix0, iy0, ix1 - ix0, iy1 - iy0);
            ctx.clip();
            var top = iy1 - (iy1 - iy0) * 0.62 * fyld;
            ctx.fillStyle = T.rgba(farve, 0.8);
            ctx.fillRect(ix0, top, ix1 - ix0, iy1 - top);
            ctx.restore();
        }
        ctx.scale(-1, 1);
        ctx.drawImage(v.img, x0, y0, b, h);
        ctx.scale(-1, 1);
        if (linjer && linjer.length && !vinkel) {
            var ew = (ix1 - ix0) * 0.92, eh = 14 + 16 * linjer.length, ey = y0 + h * 0.42;
            ctx.fillStyle = "#fbfaf5";
            ctx.fillRect(-ew / 2, ey, ew, eh);
            ctx.strokeStyle = "#a79e88";
            ctx.lineWidth = 1;
            ctx.strokeRect(-ew / 2, ey, ew, eh);
            linjer.forEach(function (l, j) {
                var px = NK.passendeSkrift(ctx, l, ew - 8, 14, 10, j ? "500" : "600");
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

    var gammeltStativ = T.stativ;
    T.stativ = function () { if (!BUR.klar) gammeltStativ.apply(null, arguments); };
}());
