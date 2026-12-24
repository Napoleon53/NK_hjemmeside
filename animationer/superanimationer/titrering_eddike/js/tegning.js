/* =====================================================================
   tegning.js - det, fanerne tegner

   Rummet og bordet, stativet, buretten med hanen og skyderen, kolben
   paa magnetomroereren, draaberne, eddikeflasken, keglen hen til luppen
   og smaa skilte. Funktionerne tegner én ting et bestemt sted og husker
   intet selv; fanerne bestemmer, hvor tingene staar.

   En opstilling (T.opstilling) er stativ, burette, kolbe og omroerer
   samlet om én lodret akse. Den bruges af fane 1 (én stor) og fane 3
   (to mindre ved siden af hinanden).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = {};
    var MAAL = NK.Sprites.MAAL;
    var SKRIFT = "'Segoe UI', sans-serif";

    function font(vaegt, px) { return vaegt + " " + px + "px " + SKRIFT; }
    T.font = font;

    /* ----- Fotoudstyret (19. dec. 2026) ---------------------------------------------
       Maalene er i originalfotoenes pixels (1024 x 1536). Vaesken, menisken,
       inddelingen, tallene og draaberne tegnes her.

       Buretten: F enheder (som i MAAL.buret) pr. pixel, saa roerets ydre bredde
       (x 484-541) er 16 enheder, og aksen x 512,3 er x = 20. Skiver (raekker):
         A 14-120     kanten (naturlig stoerrelse)
         B 120-1270   roeret (strakt, saa 0-25 mL passer med inddelingen)
         C 1270-1370  hanen (naturlig; dens midte 1331 er y 533)
         D 1370-1522  spidsen (strakt, saa den ender i y 596) */
    var F = 16 / 57;
    var BUR = { y0: 14, b: 144, x0: 440 };
    var yA0 = 2 + (14 - 17) * F, yA1 = 2 + (120 - 17) * F;
    var yC0 = 533 - (1331 - 1270) * F, yC1 = 533 + (1370 - 1331) * F;
    var sD = (596 - yC1) / (1518 - 1370);
    var SKIVER = [[14, 120, yA0, yA1], [120, 1270, yA1, yC0], [1270, 1370, yC0, yC1], [1370, 1522, yC1, yC1 + 152 * sD]];
    function bx(X) { return 20 + (X - 512.3) * F; }
    var IV = 491, IH = 534;             /* roerets inderside */
    /* Vaesken bag glasset: roeret, stilken gennem hanen og spidsen */
    var BUR_IND = [[bx(IV), 8], [bx(IH), 8], [bx(IH), yC0], [bx(524), yC0 + 26 * F], [bx(524), yC1],
                   [bx(517), yC1 + 144 * sD], [bx(507), yC1 + 144 * sD], [bx(500), yC1], [bx(500), yC0 + 26 * F], [bx(IV), yC0]];
    /* Hanens greb foran proppen: vandret er lukket, lodret (langs roeret) er aaben */
    var GREB = { b: 58, h: 58 * 70 / 307 };
    /* Klemmen (560 x 62): muffe og skrue om stangen (0-131, stangen i 94), armen
       (146-314, strakt) og baandet foran buretten (350-560, midt i 480) */
    var KL = { b: 560, h: 62, s: 0.22 };
    /* Kolben: billedet er fotoet x 50-974, raekke 64-1480. Foden (1471) staar i
       y 197, og den indre bund (1405) er y 187. INDRE: halve indvendige bredder. */
    var FK = 0.154;
    var KOL = { x0: 50, y0: 64, b: 924, h: 1416, midt: 510.5, fod: 1471 };
    var INDRE = [[110, 138], [374, 138], [424, 147], [524, 180], [624, 214], [724, 247], [824, 281], [924, 314], [1024, 347],
                 [1124, 379], [1174, 394], [1224, 408], [1274, 420], [1324, 424], [1364, 414], [1390, 388], [1405, 350]];
    /* Eddikeflasken: etikettens felt, eddikens overflade, vaeskens sider og bund og
       hjoernerne, alt som broek af billedets bredde og hoejde */
    var EDD = { etTop: 0.494, etBund: 0.784, vaeske: 0.372, vx: 0.066, vb: 0.872, vbund: 0.944, vr: 0.06 };
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }

    function bil() { return !!(NK.Bil && NK.Bil.klar.apply(null, arguments)); }
    function im(n) { return NK.Bil.im(n); }

    /* ----- Rummet og bordet (som sc7.2) ----------------------------------------- */
    var fotorum = false;
    T.rum = function (ctx, W, H, gulvY) {
        fotorum = !!(NK.Fotorum && NK.Fotorum.tegn(ctx, W, H, gulvY - 12, NK.klamp(H / 640, 0.6, 1.3)));
        if (fotorum) return;
        var g = ctx.createLinearGradient(0, 0, 0, gulvY);
        g.addColorStop(0, "#262833");
        g.addColorStop(1, "#1b1d24");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, gulvY);
        ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
        for (var x = 0; x < W; x += 64) ctx.fillRect(x, 0, 1, gulvY);
        ctx.fillStyle = "#121318";
        ctx.fillRect(0, gulvY, W, H - gulvY);
        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        ctx.fillRect(0, gulvY, W, 2);
    };

    T.bord = function (ctx, x0, x1, y, gulv) {
        if (fotorum) return;
        var plade = 12;
        ctx.fillStyle = "#2a2e37";
        ctx.fillRect(x0, y + plade, x1 - x0, gulv - y - plade);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
        ctx.lineWidth = 1;
        var doer = Math.max(120, (x1 - x0) / 6);
        for (var x = x0 + doer; x < x1 - 20; x += doer) {
            ctx.beginPath();
            ctx.moveTo(Math.round(x) + 0.5, y + plade + 6);
            ctx.lineTo(Math.round(x) + 0.5, gulv);
            ctx.stroke();
        }
        ctx.fillStyle = "#3b404c";
        ctx.fillRect(x0, y, x1 - x0, plade);
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(x0, y, x1 - x0, 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(x0, y + plade, x1 - x0, 4);
    };

    /* ----- Opstillingen ------------------------------------------------------------
       cx: buretteakse, bordY: bordets overflade, topY: det hoejeste,
       opstillingen maa naa. s: burettens skala (sprite-enheder -> px).
       Kolben er 1,15 og omroereren 1,0 af burettens skala: kolben er
       stoerre end i virkeligheden, fordi det er den, farven skal ses i. */
    var HOEJDE = 870;          /* hele opstillingen i burettens enheder */

    /* kf (gen 3): kolben i forhold til buretten (1,15 som i gen 2). En stoerre kolbe
       goer opstillingen hoejere, saa buretten bliver lidt mindre. */
    T.opstilling = function (cx, bordY, topY, sMaks, kf) {
        kf = kf || 1.15;
        var s = Math.min((bordY - topY) / (654 + 179 * kf), sMaks || 1.2);
        var k = s * kf, ko = s;
        var mb = MAAL.buret, mk = MAAL.kolbe, mo = MAAL.omroerer;
        var g = { cx: cx, s: s, k: k, ko: ko, bordY: bordY };
        g.omr = { x: cx - mo.b * ko / 2, y: bordY - mo.bund * ko, b: mo.b * ko, h: mo.h * ko };
        g.pladeY = g.omr.y + mo.plade * ko;
        g.kolbe = { x: cx - mk.b * k / 2, y: g.pladeY - 197 * k, k: k };
        g.spids = { x: cx, y: g.kolbe.y + 18 * k };
        g.buret = { x: cx - mb.b * s / 2, y: g.spids.y - mb.spids.y * s, s: s };
        g.hane = { x: cx, y: g.buret.y + mb.hane.y * s };
        g.stang = { x: cx - 64 * s, top: g.buret.y - 14 * s };
        g.klemme = g.buret.y + 150 * s;
        g.bunden = g.buret.y + mb.roerBund * s;
        return g;
    };

    /* Menisken ved et forbrug v (mL): y i pixels */
    T.niveauY = function (g, v) {
        var mb = MAAL.buret;
        return g.buret.y + (mb.nulY + NK.klamp(v, -1.5, 29) * mb.prML) * g.s;
    };

    /* Kolbens vaeskeoverflade ved et rumfang (mL), i pixels. Forenklet:
       1,4 enheder pr. mL fra bunden, saa niveauet kan ses. */
    T.kolbeOverflade = function (g, mL) {
        var mk = MAAL.kolbe;
        var y = Math.max(mk.halsBund - 4, mk.bundY - mL * 1.4);
        return g.kolbe.y + y * g.k;
    };

    /* Stativet: fod, stang og klemmen om buretten. Med billederne tegnes
       klemmens muffe og arm her og gummikaeberne foran buretten i T.buret. */
    T.stativ = function (ctx, g) {
        var s = g.s, x = g.stang.x;
        if (bil("stang", "fod", "klemme")) {
            var fb = 150 * s, fh = fb * 32 / 424, kl = im("klemme"), ks = KL.s * s, ky = g.klemme - KL.h / 2 * ks;
            skygge(ctx, x - 44 * s + fb / 2, g.bordY, fb);
            ctx.drawImage(im("stang"), x - 4 * s, g.stang.top, 8 * s, g.bordY - g.stang.top - fh * 0.5);
            ctx.drawImage(im("fod"), x - 44 * s, g.bordY - fh, fb, fh);
            /* Klemmens muffe om stangen og armen hen mod buretten */
            var aV = x + (131 - 94) * ks, aH = g.cx - (480 - 350) * ks;
            ctx.drawImage(kl, 0, 0, 131, KL.h, x - 94 * ks, ky, 131 * ks, KL.h * ks);
            ctx.drawImage(kl, 146, 0, 168, KL.h, aV - 0.5, ky, Math.max(1, aH - aV + 1), KL.h * ks);
            return;
        }
        ctx.save();
        /* Foden */
        ctx.fillStyle = "#3a3f48";
        NK.rundtRekt(ctx, x - 44 * s, g.bordY - 9 * s, 150 * s, 9 * s, 3 * s);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(x - 44 * s, g.bordY - 9 * s, 150 * s, 1.5 * s);
        /* Stangen */
        var sg = ctx.createLinearGradient(x - 4 * s, 0, x + 4 * s, 0);
        sg.addColorStop(0, "#8b939c");
        sg.addColorStop(0.5, "#d3d8dd");
        sg.addColorStop(1, "#7a828b");
        ctx.fillStyle = sg;
        ctx.fillRect(x - 4 * s, g.stang.top, 8 * s, g.bordY - 9 * s - g.stang.top);
        /* Klemmen: muffe paa stangen og en arm hen til buretten */
        var ky = g.klemme;
        ctx.fillStyle = "#4a5059";
        NK.rundtRekt(ctx, x - 9 * s, ky - 9 * s, 18 * s, 18 * s, 3 * s);
        ctx.fill();
        ctx.fillStyle = "#5c636d";
        ctx.fillRect(x + 9 * s, ky - 3.5 * s, g.cx - x - 20 * s, 7 * s);
        ctx.strokeStyle = "#6b737d";
        ctx.lineWidth = 4 * s;
        ctx.beginPath();
        ctx.arc(g.cx, ky, 11 * s, Math.PI * 0.55, Math.PI * 1.45, true);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(g.cx, ky, 11 * s, Math.PI * 0.6, Math.PI * 1.4, false);
        ctx.stroke();
        ctx.restore();
    };

    /* Buretten med vaesken. v: forbruget (mL, menisken), a: hanens
       aabning 0-1, v.tal: tallene ved inddelingen, v.lys: glorie,
       v.etiket: tekst paa et skilt oeverst (fx "NaOH 0,100 M") */
    T.buret = function (ctx, g, v, a, opt) {
        if (bil("buret")) { buretBil(ctx, g, v, a, opt || {}); return; }
        opt = opt || {};
        var mb = MAAL.buret, s = g.s, x0 = g.buret.x, y0 = g.buret.y;
        var farve = opt.farve || "rgba(150, 196, 236, 0.62)";
        ctx.save();
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.45 + 0.5 * opt.lys) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, x0 + 6 * s, y0, 28 * s, mb.spids.y * s + 4, 8 * s);
            ctx.stroke();
        }
        /* Vaesken fra menisken ned til spidsen */
        var ny = T.niveauY(g, v);
        if (v < K_BURET_TOM()) {
            ctx.fillStyle = farve;
            ctx.fillRect(x0 + mb.indV * s, ny, (mb.indH - mb.indV) * s, (mb.roerBund - (ny - y0) / s) * s);
            ctx.fillRect(x0 + 15.5 * s, y0 + 522 * s, 9 * s, 24 * s);
            ctx.beginPath();
            ctx.moveTo(x0 + 16 * s, y0 + 546 * s);
            ctx.lineTo(x0 + 24 * s, y0 + 546 * s);
            ctx.lineTo(x0 + 21 * s, y0 + 594 * s);
            ctx.lineTo(x0 + 19 * s, y0 + 594 * s);
            ctx.closePath();
            ctx.fill();
            /* Menisken: en tynd bue med bunden ved niveauet */
            ctx.strokeStyle = "rgba(235, 245, 252, 0.9)";
            ctx.lineWidth = Math.max(1, 1.2 * s);
            ctx.beginPath();
            ctx.moveTo(x0 + mb.indV * s, ny - 2.2 * s);
            ctx.quadraticCurveTo(g.cx, ny + 2.2 * s, x0 + mb.indH * s, ny - 2.2 * s);
            ctx.stroke();
        }
        NK.Sprites.tegn(ctx, "buret", x0, y0, mb.b * s, mb.h * s);

        /* Tallene ved de lange streger */
        if (opt.tal !== false) {
            var px = NK.klamp(13 * s, 11, 13);
            for (var m = 0; m <= 25; m += 5) {
                NK.tekst(ctx, String(m), x0 + 31 * s, y0 + (mb.nulY + m * mb.prML) * s, {
                    font: font("700", px), linje: "middle", farve: "#dde3ea", kant: true, kantBredde: 3
                });
            }
        }

        /* Haandtaget paa hanen: vandret er lukket, det drejer op, naar den aabnes */
        var hx = g.hane.x, hy = g.hane.y;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(-NK.klamp(a, 0, 1) * Math.PI * 0.42);
        ctx.fillStyle = opt.haneLys ? "#5fb3ec" : "#2f7fc0";
        ctx.strokeStyle = "#1d4f78";
        ctx.lineWidth = 1;
        NK.rundtRekt(ctx, 4 * s, -3.8 * s, 26 * s, 7.6 * s, 3.5 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d8e6f2";
        ctx.beginPath();
        ctx.arc(0, 0, 5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* Skiltet oeverst */
        if (opt.etiket) {
            var ep = NK.klamp(12.5 * s + 2, 12, 14);
            ctx.font = font("700", ep);
            var eb = ctx.measureText(opt.etiket).width + 12;
            var ex = g.cx - eb / 2, ey = y0 + 60 * s;
            ctx.fillStyle = opt.etiketFarve || "#fbfaf5";
            NK.rundtRekt(ctx, ex, ey, eb, ep + 8, 4);
            ctx.fill();
            ctx.strokeStyle = "#b9b4a2";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = "#1c1f26";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(opt.etiket, g.cx, ey + (ep + 8) / 2 + 0.5);
        }
        ctx.restore();
    };

    function K_BURET_TOM() { return 26.5; }

    /* Buretten med fotoet: vaesken bag glasset, glasset i skiver,
       inddelingen, tallene, klemmens kaeber foran, grebet og skiltet */
    function buretBil(ctx, g, v, a, opt) {
        var mb = MAAL.buret, s = g.s, x0 = g.buret.x, y0 = g.buret.y;
        var farve = opt.farve || "rgba(150, 196, 236, 0.62)";
        function X(u) { return x0 + u * s; }
        function Y(u) { return y0 + u * s; }
        ctx.save();
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.45 + 0.5 * opt.lys) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, x0 + 6 * s, y0, 28 * s, mb.spids.y * s + 4, 8 * s);
            ctx.stroke();
        }
        /* Vaesken fra menisken ned til spidsen, klippet til glassets inderside */
        var ny = T.niveauY(g, v);
        if (v < K_BURET_TOM()) {
            ctx.save();
            ctx.beginPath();
            BUR_IND.forEach(function (p, i) { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); });
            ctx.closePath();
            ctx.clip();
            ctx.fillStyle = farve;
            ctx.fillRect(X(0), ny, 40 * s, Y(600) - ny);
            ctx.restore();
        }
        /* Glasset i fire skiver */
        var b = im("buret");
        SKIVER.forEach(function (k) {
            ctx.drawImage(b, 0, k[0] - BUR.y0, BUR.b, k[1] - k[0], X(bx(BUR.x0)), Y(k[2]), BUR.b * F * s, (k[3] - k[2]) * s + 0.6);
        });
        /* Inddelingen: en streg pr. mL, lange streger ved hver 5. mL (som i SVG'en) */
        var iv = bx(IV) + 0.4;
        ctx.lineCap = "round";
        for (var m = 0; m <= 25; m++) {
            var lang = m % 5 === 0, y = Y(mb.nulY + m * mb.prML);
            ctx.strokeStyle = lang ? "rgba(244, 249, 253, 0.85)" : "rgba(244, 249, 253, 0.6)";
            ctx.lineWidth = Math.max(0.8, (lang ? 1 : 0.8) * s);
            ctx.beginPath();
            ctx.moveTo(X(iv), y);
            ctx.lineTo(X(iv + (lang ? 9.5 : 5)), y);
            ctx.stroke();
        }
        /* Menisken: en tynd bue med bunden ved niveauet */
        if (v < K_BURET_TOM() && ny < Y(yC0)) {
            ctx.strokeStyle = "rgba(235, 245, 252, 0.9)";
            ctx.lineWidth = Math.max(1, 1.2 * s);
            ctx.beginPath();
            ctx.moveTo(X(bx(IV)), ny - 2.2 * s);
            ctx.quadraticCurveTo(g.cx, ny + 2.2 * s, X(bx(IH)), ny - 2.2 * s);
            ctx.stroke();
        }
        /* Tallene ved de lange streger */
        if (opt.tal !== false) {
            var px = NK.klamp(13 * s, 11, 13);
            for (m = 0; m <= 25; m += 5) {
                NK.tekst(ctx, String(m), x0 + 31 * s, y0 + (mb.nulY + m * mb.prML) * s, {
                    font: font("700", px), linje: "middle", farve: "#dde3ea", kant: true, kantBredde: 3
                });
            }
        }
        /* Klemmens baand foran roeret */
        if (g.klemme && bil("klemme")) {
            var ks = KL.s * s;
            ctx.drawImage(im("klemme"), 350, 0, 210, KL.h, g.cx - 130 * ks, g.klemme - KL.h / 2 * ks, 210 * ks, KL.h * ks);
        }
        /* Grebet paa hanen: vandret er lukket, og det drejer op langs roeret, naar hanen aabnes */
        var gr = im(opt.haneLys && bil("greb_lys") ? "greb_lys" : "greb");
        if (gr && gr.complete && gr.naturalWidth > 0) {
            ctx.save();
            ctx.translate(X(20), Y(533));
            ctx.rotate(-NK.klamp(a, 0, 1) * Math.PI / 2);
            ctx.drawImage(gr, -GREB.b * s / 2, -GREB.h * s / 2, GREB.b * s, GREB.h * s);
            ctx.restore();
        }
        /* Skiltet oeverst */
        if (opt.etiket) {
            var ep = NK.klamp(12.5 * s + 2, 12, 14);
            ctx.font = font("700", ep);
            var eb = ctx.measureText(opt.etiket).width + 12;
            var ex = g.cx - eb / 2, ey = y0 + 60 * s;
            ctx.fillStyle = opt.etiketFarve || "#fbfaf5";
            NK.rundtRekt(ctx, ex, ey, eb, ep + 8, 4);
            ctx.fill();
            ctx.strokeStyle = "#b9b4a2";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = "#1c1f26";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(opt.etiket, g.cx, ey + (ep + 8) / 2 + 0.5);
        }
        ctx.restore();
    }

    /* Omroereren */
    T.omroerer = function (ctx, g) {
        if (bil("omroerer")) {
            skygge(ctx, g.cx, g.bordY, g.omr.b);
            ctx.drawImage(im("omroerer"), g.omr.x, g.pladeY, g.omr.b, g.bordY - g.pladeY);
            return;
        }
        NK.Sprites.tegn(ctx, "omroerer", g.omr.x, g.omr.y, g.omr.b, g.omr.h);
    };

    /* Kolbens indre som sti (i pixels), til at klippe vaesken */
    function kolbeIndre(ctx, g) {
        var k = g.k, x = g.kolbe.x, y = g.kolbe.y;
        if (bil("kolbe")) {
            /* Indersiden maalt i fotoet */
            var fk = FK * k, cx = x + 75 * k, n;
            ctx.beginPath();
            for (n = 0; n < INDRE.length; n++) ctx[n ? "lineTo" : "moveTo"](cx - INDRE[n][1] * fk, y + 197 * k - (KOL.fod - INDRE[n][0]) * fk);
            for (n = INDRE.length - 1; n >= 0; n--) ctx.lineTo(cx + INDRE[n][1] * fk, y + 197 * k - (KOL.fod - INDRE[n][0]) * fk);
            ctx.closePath();
            return;
        }
        ctx.beginPath();
        ctx.moveTo(x + 60 * k, y + 4 * k);
        ctx.lineTo(x + 60 * k, y + 62 * k);
        ctx.lineTo(x + 15 * k, y + 180 * k);
        ctx.quadraticCurveTo(x + 13 * k, y + 192 * k, x + 24 * k, y + 192 * k);
        ctx.lineTo(x + 126 * k, y + 192 * k);
        ctx.quadraticCurveTo(x + 137 * k, y + 192 * k, x + 135 * k, y + 180 * k);
        ctx.lineTo(x + 90 * k, y + 62 * k);
        ctx.lineTo(x + 90 * k, y + 4 * k);
        ctx.closePath();
    }

    /* Kolben med vaesken. mL: rumfang, farve: vaeskens farve (css),
       loppe: magnetloppens vinkel, skyer: lyserøde skyer, hvor draaberne
       rammer ([{ x, y, r, a }] i pixels), v.lys: glorie */
    T.kolbe = function (ctx, g, mL, farve, loppe, skyer, opt) {
        opt = opt || {};
        var k = g.k, x = g.kolbe.x, y = g.kolbe.y;
        var ov = T.kolbeOverflade(g, mL);
        ctx.save();
        kolbeIndre(ctx, g);
        ctx.clip();
        if (mL > 0) {
            ctx.fillStyle = farve;
            ctx.fillRect(x, ov, 150 * k, y + 200 * k - ov);
            (skyer || []).forEach(function (sk) {
                var rg = ctx.createRadialGradient(sk.x, sk.y, 0, sk.x, sk.y, sk.r);
                rg.addColorStop(0, "rgba(232, 58, 150, " + (0.75 * sk.a) + ")");
                rg.addColorStop(1, "rgba(232, 58, 150, 0)");
                ctx.fillStyle = rg;
                ctx.fillRect(sk.x - sk.r, Math.max(ov, sk.y - sk.r), sk.r * 2, sk.r * 2);
            });
            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
            ctx.fillRect(x, ov, 150 * k, Math.max(1, 1.4 * k));
            /* Magnetloppen set fra siden: den drejer rundt */
            var l = 34 * k * Math.max(0.28, Math.abs(Math.cos(loppe || 0)));
            ctx.fillStyle = "#f4f6f8";
            ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
            ctx.lineWidth = 1;
            NK.rundtRekt(ctx, g.cx - l / 2, y + 179 * k, l, 7 * k, 3.5 * k);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
        /* Det, der staar i kolben (elektroden), tegnes mellem vaesken og glasset */
        if (opt.mellem) opt.mellem(ov);
        if (opt.lys) {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.45 + 0.5 * opt.lys) + ")";
            ctx.lineWidth = 3;
            kolbeIndre(ctx, g);
            ctx.stroke();
            ctx.restore();
        }
        if (bil("kolbe")) {
            var fk = FK * k;
            ctx.drawImage(im("kolbe"), x + 75 * k - (KOL.midt - KOL.x0) * fk, y + 197 * k - (KOL.fod - KOL.y0) * fk, KOL.b * fk, KOL.h * fk);
        } else {
            NK.Sprites.tegn(ctx, "kolbe", x, y, 150 * k, 200 * k);
        }
        return ov;
    };

    /* Draaberne paa vej ned: [{ x, y }] i pixels */
    T.draaber = function (ctx, draaber, g, farve) {
        var r = Math.max(2, 3.2 * g.s);
        ctx.save();
        ctx.fillStyle = farve || "rgba(214, 234, 248, 0.85)";
        draaber.forEach(function (d) {
            ctx.beginPath();
            ctx.ellipse(d.x, d.y, r * 0.85, r * 1.15, 0, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    };

    /* En sammenhaengende straale fra spidsen ned i vaesken */
    T.straale = function (ctx, g, bundY, styrke) {
        if (styrke <= 0) return;
        ctx.save();
        ctx.strokeStyle = "rgba(214, 234, 248, " + (0.35 + 0.4 * styrke) + ")";
        ctx.lineWidth = Math.max(1.2, (1 + 1.6 * styrke) * g.s);
        ctx.beginPath();
        ctx.moveTo(g.spids.x, g.spids.y);
        ctx.lineTo(g.spids.x, bundY);
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Skyderen ved hanen ------------------------------------------------------
       sk = { x0, x1, y }: sporet. a: 0-1. dryp: hvor "dryp" staar.
       v.lys: musen er over den, v.puls: den banker */
    T.skyder = function (ctx, sk, a, dryp, opt) {
        opt = opt || {};
        var px = sk.px || 13;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "#3a3f4a";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(sk.x0, sk.y);
        ctx.lineTo(sk.x1, sk.y);
        ctx.stroke();
        var kx = sk.x0 + (sk.x1 - sk.x0) * NK.klamp(a, 0, 1);
        if (a > 0) {
            ctx.strokeStyle = "#3d9ee0";
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(sk.x0, sk.y);
            ctx.lineTo(kx, sk.y);
            ctx.stroke();
        }
        /* Maerket ved dryp */
        var dx = sk.x0 + (sk.x1 - sk.x0) * dryp;
        ctx.strokeStyle = "rgba(221, 227, 234, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(dx, sk.y + 7);
        ctx.lineTo(dx, sk.y + 11);
        ctx.stroke();
        /* Knappen */
        if (opt.puls) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.35 + 0.6 * opt.puls) + ")";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(kx, sk.y, 14 + 4 * opt.puls, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.fillStyle = opt.lys ? "#fff6d6" : "#f2f3f5";
        ctx.strokeStyle = opt.lys ? "#f2c53d" : "#1c1f26";
        ctx.lineWidth = opt.lys ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.arc(kx, sk.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        var f = font("600", px);
        NK.tekst(ctx, "lukket", sk.x0, sk.y + 14, { font: f, justering: "center", linje: "top", farve: a < 0.02 ? "#ffffff" : "#a9b0ba" });
        NK.tekst(ctx, "dryp", dx, sk.y + 14, { font: f, justering: "center", linje: "top", farve: a > 0.02 && a < 0.5 ? "#ffffff" : "#a9b0ba" });
        NK.tekst(ctx, "løb", sk.x1, sk.y + 14, { font: f, justering: "center", linje: "top", farve: a >= 0.5 ? "#ffffff" : "#a9b0ba" });
    };

    /* En knap som en pille med tekst. v.lys, v.puls, v.slukket */
    T.pilleKnap = function (ctx, kn, tekst, opt) {
        opt = opt || {};
        ctx.save();
        if (opt.slukket) ctx.globalAlpha *= 0.4;
        if (opt.puls) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.35 + 0.6 * opt.puls) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, kn.x - 3 - 2 * opt.puls, kn.y - 3 - 2 * opt.puls, kn.b + 6 + 4 * opt.puls, kn.h + 6 + 4 * opt.puls, kn.h / 2 + 4);
            ctx.stroke();
        }
        ctx.fillStyle = opt.lys ? "#3d9ee0" : "#2a76ac";
        ctx.strokeStyle = opt.lys ? "#f2c53d" : "#3d9ee0";
        ctx.lineWidth = 1.5;
        NK.rundtRekt(ctx, kn.x, kn.y, kn.b, kn.h, kn.h / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = font("700", kn.px || 13);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, kn.x + kn.b / 2, kn.y + kn.h / 2 + 0.5);
        ctx.restore();
    };

    /* Eddikeflasken med bunden i (cx, bund) og hoejden h. linjer: tekst
       paa etiketten */
    T.eddike = function (ctx, cx, bund, h, linjer, opt) {
        opt = opt || {};
        var m = MAAL.eddike, k = h / m.h, b = m.b * k;
        var x0 = cx - b / 2, y0 = bund - m.bund * k;
        if (opt.lys) {
            ctx.save();
            var gl = ctx.createRadialGradient(cx, bund - h * 0.45, h * 0.1, cx, bund - h * 0.45, h * 0.62);
            gl.addColorStop(0, "rgba(242, 197, 61, " + (0.4 * opt.lys) + ")");
            gl.addColorStop(1, "rgba(242, 197, 61, 0)");
            ctx.fillStyle = gl;
            ctx.fillRect(cx - h * 0.6, bund - h * 1.1, h * 1.2, h * 1.2);
            ctx.restore();
        }
        var eb, y, ialt = 0;
        linjer.forEach(function (l) { ialt += l.px * 1.15; });
        if (bil("eddike")) {
            /* Fotoet: eddiken tegnes bag glasset, teksten paa
               etikettens cremefarvede felt */
            var e = im("eddike");
            b = h * e.naturalWidth / e.naturalHeight;
            x0 = cx - b / 2;
            y0 = bund - h * 0.996;
            if (opt.skygge !== false) skygge(ctx, cx, bund, b);
            ctx.save();
            ctx.fillStyle = "rgba(243, 239, 216, 0.32)";
            NK.rundtRekt(ctx, x0 + b * EDD.vx, y0 + h * EDD.vaeske, b * EDD.vb, h * (EDD.vbund - EDD.vaeske), b * EDD.vr);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
            ctx.fillRect(x0 + b * (EDD.vx + 0.02), y0 + h * EDD.vaeske, b * (EDD.vb - 0.04), Math.max(1, h * 0.006));
            ctx.restore();
            /* opt.aaben: laaget er skruet af (fotoets øverste 9 %), naar der haeldes */
            if (opt.aaben) {
                ctx.save();
                ctx.beginPath();
                ctx.rect(x0 - 2, y0 + h * 0.092, b + 4, h);
                ctx.clip();
                ctx.drawImage(e, x0, y0, b, h);
                ctx.restore();
            } else ctx.drawImage(e, x0, y0, b, h);
            eb = b;
            /* Bogstaverne (ikke linjernes luft) midt paa det cremefarvede felt */
            y = y0 + (EDD.etTop + EDD.etBund) / 2 * h - ialt / 2 + (linjer.length ? linjer[0].px * 0.15 : 0);
        } else {
            NK.Sprites.tegn(ctx, "eddike", x0, y0, b, h);
            eb = (m.etiketH - m.etiketV) * k;
            y = y0 + (m.etiketTop + m.etiketBund) / 2 * k - ialt / 2;
        }
        linjer.forEach(function (l) {
            ctx.save();
            ctx.fillStyle = l.farve || "#1c1f26";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            NK.passendeSkrift(ctx, l.t, eb * 0.95, l.px, 8, l.vaegt || "700");
            ctx.fillText(l.t, cx, y);
            ctx.restore();
            y += l.px * 1.15;
        });
        return { x: x0, y: y0, b: b, h: h };
    };

    /* ----- Luppen -------------------------------------------------------------------- */
    /* Kegle fra et lille felt i vaesken hen til luppen (som sc7.2) */
    T.zoomKegle = function (ctx, px, py, cx, cy, R) {
        var dx = cx - px, dy = cy - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var a = Math.atan2(dy, dx);
        if (d < R + 4) return;
        ctx.save();
        var g = ctx.createLinearGradient(px, py, cx, cy);
        g.addColorStop(0, "rgba(242, 197, 61, 0.24)");
        g.addColorStop(1, "rgba(242, 197, 61, 0.05)");
        ctx.fillStyle = g;
        var v1 = a - Math.PI / 2, v2 = a + Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx + R * Math.cos(v1), cy + R * Math.sin(v1));
        ctx.lineTo(cx + R * Math.cos(v2), cy + R * Math.sin(v2));
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.5)";
        ctx.lineWidth = 1.3;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx + R * Math.cos(v1), cy + R * Math.sin(v1));
        ctx.moveTo(px, py);
        ctx.lineTo(cx + R * Math.cos(v2), cy + R * Math.sin(v2));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
        ctx.lineWidth = 2;
        ctx.strokeRect(px - 3.5, py - 3.5, 7, 7);
        ctx.restore();
    };

    /* ----- Skilte ----------------------------------------------------------------------
       Et moerkt skilt med tekst, centreret om (x, y). v.farve: tekstens
       farve, v.kant: kantens farve, v.px: skriften */
    T.skilt = function (ctx, x, y, tekst, opt) {
        opt = opt || {};
        var px = opt.px || 14;
        ctx.save();
        ctx.font = font(opt.vaegt || "700", px);
        var b = ctx.measureText(tekst).width + 16, h = px + 12;
        ctx.fillStyle = opt.bund || "rgba(20, 20, 28, 0.92)";
        NK.rundtRekt(ctx, x - b / 2, y - h / 2, b, h, 7);
        ctx.fill();
        ctx.strokeStyle = opt.kant || "#4a4a58";
        ctx.lineWidth = opt.kantBredde || 1.2;
        ctx.stroke();
        ctx.fillStyle = opt.farve || "#f2f3f5";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, x, y + 0.5);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* ----- pH-metret og elektroden (gen 3, 19. dec. 2026) ------------------------------
       Kittets fotos som i ph_skalaen: displayets vindue (venstre, hoejre, top, bund) og
       stikket foroven er maalt i billedet som broekdele af bredden og hoejden. Metret
       staar med bunden i (x, bund) og hoejden h. Giver, hvor ledningen gaar ud. */
    var PHM = { dV: 0.169, dH: 0.828, dT: 0.167, dB: 0.515, stikX: 0.5, stikY: 0.004 };
    T.phmeter = function (ctx, x, bund, h, tekst, opt) {
        opt = opt || {};
        var b = h * 256 / 560, x0 = x - b / 2, y0 = bund - h;
        ctx.save();
        if (bil("phmeter")) {
            skygge(ctx, x, bund, b);
            ctx.drawImage(im("phmeter"), x0, y0, b, h);
        } else {
            ctx.fillStyle = "#2a2d33";
            NK.rundtRekt(ctx, x0, y0, b, h, b * 0.16);
            ctx.fill();
            ctx.fillStyle = "#a9b59a";
            ctx.fillRect(x0 + PHM.dV * b, y0 + PHM.dT * h, (PHM.dH - PHM.dV) * b, (PHM.dB - PHM.dT) * h);
        }
        var dx0 = x0 + PHM.dV * b, dx1 = x0 + PHM.dH * b, dy0 = y0 + PHM.dT * h, dy1 = y0 + PHM.dB * h;
        ctx.fillStyle = "#1f2a1c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var s = (dy1 - dy0) * 0.62;
        ctx.font = "700 " + s + "px Consolas, 'Courier New', monospace";
        var tb = ctx.measureText(tekst).width;
        if (tb > (dx1 - dx0) * 0.88) { s = Math.max(8, s * (dx1 - dx0) * 0.88 / tb); ctx.font = "700 " + s + "px Consolas, 'Courier New', monospace"; }
        ctx.fillText(tekst, (dx0 + dx1) / 2, (dy0 + dy1) / 2 + 1);
        ctx.font = font("600", Math.max(9, h * 0.075));
        ctx.fillText("pH", (dx0 + dx1) / 2, dy0 - h * 0.06);
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.4 + 0.5 * opt.lys) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, x0 - 3, y0 - 3, b + 6, h + 6, b * 0.16);
            ctx.stroke();
        }
        ctx.restore();
        return { x: x0 + PHM.stikX * b, y: y0 + PHM.stikY * h };
    };

    /* Stopuret (foto 19. dec. 2026, prompt i animationsforslag/titrering_eddike-figurer) med
       LCD-cifre, tegnet af koden. tekst "0:23"; tom tekst er et slukket ur. b er bredden. */
    var UR = { dV: 0.108, dH: 0.901, dT: 0.162, dB: 0.575, hb: 0.783 };
    var SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
    function ciffer(ctx, n, x, y, b, h, t) {
        function vandret(yy) { ctx.beginPath(); ctx.moveTo(x + t * 0.6, yy); ctx.lineTo(x + t, yy - t / 2); ctx.lineTo(x + b - t, yy - t / 2); ctx.lineTo(x + b - t * 0.6, yy); ctx.lineTo(x + b - t, yy + t / 2); ctx.lineTo(x + t, yy + t / 2); ctx.fill(); }
        function lodret(xx, y0, y1) { ctx.beginPath(); ctx.moveTo(xx, y0 + t * 0.1); ctx.lineTo(xx + t / 2, y0 + t * 0.6); ctx.lineTo(xx + t / 2, y1 - t * 0.6); ctx.lineTo(xx, y1 - t * 0.1); ctx.lineTo(xx - t / 2, y1 - t * 0.6); ctx.lineTo(xx - t / 2, y0 + t * 0.6); ctx.fill(); }
        var v = x + t / 2, hoe = x + b - t / 2, o = y + t / 2, m = y + h / 2, n0 = y + h - t / 2;
        "abcdefg".split("").forEach(function (s) {
            ctx.globalAlpha = SEG[n].indexOf(s) >= 0 ? 0.92 : 0.05;
            if (s === "a") vandret(o); else if (s === "g") vandret(m); else if (s === "d") vandret(n0);
            else if (s === "b") lodret(hoe, o, m); else if (s === "c") lodret(hoe, m, n0);
            else if (s === "f") lodret(v, o, m); else lodret(v, m, n0);
        });
    }
    T.stopur = function (ctx, x, bund, b, tekst) {
        var h = b * UR.hb, x0 = x - b / 2, y0 = bund - h;
        ctx.save();
        if (bil("stopur")) {
            skygge(ctx, x, bund, b);
            ctx.drawImage(im("stopur"), x0, y0, b, h);
        } else {
            ctx.fillStyle = "#2a2d33";
            NK.rundtRekt(ctx, x0, y0, b, h, b * 0.1);
            ctx.fill();
            ctx.fillStyle = "#7f8b7c";
            ctx.fillRect(x0 + UR.dV * b, y0 + UR.dT * h, (UR.dH - UR.dV) * b, (UR.dB - UR.dT) * h);
        }
        if (tekst) {
            var dx = x0 + UR.dV * b, dy = y0 + UR.dT * h, db = (UR.dH - UR.dV) * b, dh = (UR.dB - UR.dT) * h;
            var ch = dh * 0.72, cb = ch * 0.56, t = ch * 0.13, mel = cb * 0.28, kol = cb * 0.5;
            var dele = tekst.split(""), br = -mel;
            dele.forEach(function (c) { br += (c === ":" ? kol : cb) + mel; });
            var cx = dx + (db - br) / 2, cy = dy + (dh - ch) / 2;
            ctx.fillStyle = "#141b14";
            dele.forEach(function (c) {
                if (c === ":") {
                    ctx.globalAlpha = 0.92;
                    ctx.fillRect(cx + kol / 2 - t / 2, cy + ch * 0.28, t, t);
                    ctx.fillRect(cx + kol / 2 - t / 2, cy + ch * 0.62, t, t);
                    cx += kol + mel;
                } else { ciffer(ctx, +c, cx, cy, cb, ch, t); cx += cb + mel; }
            });
        }
        ctx.restore();
    };

    /* Elektroden: et glasroer med kuglen forneden i (x, y) og ledningen fra metret */
    T.elektrode = function (ctx, fra, x, y, l) {
        var top = y - l;
        ctx.save();
        ctx.strokeStyle = "#0d0e11";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fra.x, fra.y);
        ctx.bezierCurveTo(fra.x, fra.y - 60, x, top - 60, x, top);
        ctx.stroke();
        if (bil("elektrode")) {
            var e = im("elektrode"), eb = l * e.naturalWidth / e.naturalHeight;
            ctx.drawImage(e, x - eb / 2, top, eb, l);
        } else {
            ctx.fillStyle = "#2a2d33";
            NK.rundtRekt(ctx, x - 4, top, 8, l * 0.28, 3);
            ctx.fill();
            ctx.fillStyle = "rgba(220, 236, 248, 0.35)";
            ctx.strokeStyle = "rgba(220, 236, 248, 0.9)";
            ctx.lineWidth = 1.3;
            NK.rundtRekt(ctx, x - 3.5, top + l * 0.28, 7, l * 0.72, 3);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Sproejteflasken med demineraliseret vand (fane 3). Bunden i (cx, bund), hoejden h.
       Tuden peger til venstre. v: vinkel (vippes, naar der haeldes). Giver tudens spids. */
    T.sproejteflaske = function (ctx, cx, bund, h, v, opt) {
        opt = opt || {};
        var b = h * 404 / 520;
        ctx.save();
        if (!v) skygge(ctx, cx, bund, b * 0.6);
        ctx.translate(cx, bund);
        ctx.rotate(v || 0);
        if (bil("sproejteflaske")) ctx.drawImage(im("sproejteflaske"), -b / 2, -h, b, h);
        else {
            ctx.fillStyle = "rgba(225, 232, 238, 0.85)";
            NK.rundtRekt(ctx, -b * 0.25, -h * 0.75, b * 0.55, h * 0.75, 10);
            ctx.fill();
        }
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, -b * 0.3, -h * 0.8, b * 0.62, h * 0.8, 10);
            ctx.stroke();
        }
        var tud = { x: -b / 2 + b * 0.02, y: -h + h * 0.4 };
        var c = Math.cos(v || 0), sn = Math.sin(v || 0);
        ctx.restore();
        return { x: cx + tud.x * c - tud.y * sn, y: bund + tud.x * sn + tud.y * c };
    };

    NK.Tegn = T;
}());
