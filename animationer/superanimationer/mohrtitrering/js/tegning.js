/* =====================================================================
   tegning.js - glasudstyret i Mohrtitreringen

   Runde T18 (2. dec. 2026): tegnet forfra efter Kemibogens figurer i C 6.3
   (titrering-opstilling og mohr-trin). Den koniske kolbe er stor, fordi
   ionerne tegnes direkte i vaesken som i bogens figur (R22). Buretten har
   tallene for hver 5 mL, og luppen ved menisken viser hver 0,1 mL.

   Funktionerne tegner én ting et bestemt sted og husker intet selv. Al
   bevaegelse styres af kolbe.js og fanerne. Maal er i scenens faste maal
   (1200 x 400, se ../faelles/opgavemotor.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = {};
    var SKRIFT = "Lexend, 'Segoe UI', sans-serif";

    function font(px, v) { return (v || "600") + " " + px + "px " + SKRIFT; }
    T.font = font;

    /* Et fast pseudo-tilfaeldigt tal, saa ting ikke danser */
    function froe(n) {
        var s = (Math.abs(Math.round(n)) * 7919 + 104729) % 233280;
        return function () {
            s = (s * 9301 + 49297) % 233280;
            return s / 233280;
        };
    }
    T.froe = froe;

    function rundt(ctx, x, y, b, h, r) {
        r = Math.min(r, b / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + b, y, x + b, y + h, r);
        ctx.arcTo(x + b, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + b, y, r);
        ctx.closePath();
    }
    T.rundt = rundt;

    function tekst(ctx, t, x, y, px, farve, just, v) {
        ctx.save();
        ctx.font = font(px, v || "600");
        ctx.fillStyle = farve || "#1c1f26";
        ctx.textAlign = just || "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y);
        ctx.restore();
    }
    T.tekst = tekst;

    /* ----- Farverne ------------------------------------------------------------------
       Indikatorens farver er taget fra Kemibogens figur mohr-trin (dichlorfluorescein)
       og fra den gamle animation (kaliumchromat). */
    T.IND = {
        dcf: { vaeske: [226, 236, 166], skyF: [240, 128, 166], slutF: [244, 168, 194],
               pille: { a: "#eef5b8", b: "#cfe07a", k: "#8e9a2c", tf: "#3c4206" },
               pilleOm: { a: "#fde0e8", b: "#f4a3bb", k: "#b9466c", tf: "#5a1027" } },
        chromat: { vaeske: [246, 226, 120], skyF: [176, 72, 36], slutF: [206, 122, 74],
                   pille: { a: "#fff4b8", b: "#f0cf3a", k: "#9a7d08", tf: "#3f3200" },
                   pilleOm: { a: "#f2c0a6", b: "#c8653a", k: "#7a3012", tf: "#3a1204" } }
    };
    function rgba(c, a) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")"; }
    T.rgba = rgba;

    /* ----- Den koniske kolbe ---------------------------------------------------------
       cx: midten, bund: bordet, h: hoejden, b: bredden forneden. Giver geometrien:
       hw(y) er den indvendige halve bredde i hoejden y, niveau(V) er vaeskens
       overflade, naar der er V mL i kolben (bogens figur: vaesken naar lidt
       under skuldrene). */
    T.kolbeGeo = function (cx, bund, h, b, Vfuld) {
        var g = { cx: cx, bund: bund, h: h, b: b };
        g.top = bund - h;
        g.nb = Math.max(44, b * 0.19);
        g.halsBund = g.top + h * 0.22;
        g.keglBund = bund - h * 0.1;
        g.ib = bund - 4;
        g.r = h * 0.075;
        g.hw = function (y) {
            if (y < g.halsBund) return g.nb / 2 - 3.5;
            var u = Math.min(1, (y - g.halsBund) / (g.keglBund - g.halsBund)), w = g.nb / 2 + (b / 2 - g.nb / 2) * u - 4;
            if (y > g.ib - g.r) {
                var d = y - (g.ib - g.r);
                w -= g.r - Math.sqrt(Math.max(0, g.r * g.r - d * d));
            }
            return Math.max(0, w);
        };
        /* Vaeskens hoejde: Vfuld mL naar op til 55 % af kolben (bogens figur), og vaesken
           stiger langsommere, jo mere der er (kolben er bredest forneden) */
        g.Vfuld = Vfuld || 40;
        g.niveau = function (V) {
            return g.ib - g.h * 0.55 * Math.min(1.35, Math.sqrt(Math.max(0, V) / g.Vfuld));
        };
        return g;
    };

    function kolbeSti(ctx, g, ind) {
        var d = ind ? 3.5 : 0, x0 = g.cx - g.nb / 2 + d, x1 = g.cx + g.nb / 2 - d, bL = g.cx - g.b / 2 + d, bR = g.cx + g.b / 2 - d, y1 = g.bund - d;
        ctx.beginPath();
        ctx.moveTo(x0, g.top);
        ctx.lineTo(x0, g.halsBund);
        ctx.lineTo(bL, g.keglBund);
        ctx.quadraticCurveTo(bL - 2, y1, bL + g.r * 2, y1);
        ctx.lineTo(bR - g.r * 2, y1);
        ctx.quadraticCurveTo(bR + 2, y1, bR, g.keglBund);
        ctx.lineTo(x1, g.halsBund);
        ctx.lineTo(x1, g.top);
    }
    T.kolbeSti = kolbeSti;

    /* Vaesken i kolben. v: { niveau (y), farve [r,g,b], alfa, maelk (0-1, hvidt AgCl),
       slut [r,g,b], slutA (0-1, omslagsfarven) } */
    T.kolbeVaeske = function (ctx, g, v) {
        ctx.save();
        kolbeSti(ctx, g, true);
        ctx.closePath();
        ctx.clip();
        var y = v.niveau, b = g.b, sA = v.slutA || 0, m = 0.5 * (v.maelk || 0), i, c = [];
        /* Én blandet farve: indikatoren, saa hvidt AgCl, saa omslagsfarven. Saa bliver
           lyserød lyserød og ikke brun paa den moerke baggrund. */
        for (i = 0; i < 3; i++) {
            c[i] = v.farve[i] + (250 - v.farve[i]) * m;
            if (sA > 0) c[i] += (v.slut[i] - c[i]) * Math.min(1, 0.9 * sA);
        }
        ctx.fillStyle = rgba(c, v.alfa === undefined ? 0.85 : v.alfa);
        ctx.fillRect(g.cx - b / 2, y, b, g.bund - y);
        /* Overfladen */
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.fillRect(g.cx - b / 2, y - 1, b, 2.5);
        ctx.restore();
    };

    /* Glasset, tegnes efter indholdet. lys: gul glorie (det, der skal klikkes eller toelles i) */
    T.kolbeGlas = function (ctx, g, lys) {
        ctx.save();
        var lg = ctx.createLinearGradient(g.cx - g.b / 2, 0, g.cx + g.b / 2, 0);
        lg.addColorStop(0, "rgba(212, 235, 250, 0.22)");
        lg.addColorStop(0.18, "rgba(212, 235, 250, 0.04)");
        lg.addColorStop(0.82, "rgba(212, 235, 250, 0.04)");
        lg.addColorStop(1, "rgba(212, 235, 250, 0.18)");
        kolbeSti(ctx, g, false);
        ctx.closePath();
        ctx.fillStyle = lg;
        ctx.fill();
        if (lys) {
            kolbeSti(ctx, g, false);
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.35 * lys) + ")";
            ctx.lineWidth = 14;
            ctx.lineJoin = "round";
            ctx.stroke();
        }
        kolbeSti(ctx, g, false);
        ctx.strokeStyle = lys ? "rgba(242, 197, 61, 0.95)" : "rgba(228, 240, 249, 0.95)";
        ctx.lineWidth = 4.5;
        ctx.lineJoin = ctx.lineCap = "round";
        ctx.stroke();
        /* Kanten foroven */
        ctx.strokeStyle = "rgba(240, 248, 255, 0.95)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(g.cx - g.nb / 2 - 4, g.top);
        ctx.lineTo(g.cx + g.nb / 2 + 4, g.top);
        ctx.stroke();
        /* Et blik paa glasset */
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(g.cx + g.nb / 2 - 8, g.top + 8);
        ctx.lineTo(g.cx + g.nb / 2 - 8, g.halsBund - 4);
        ctx.stroke();
        ctx.restore();
    };

    /* En etiket paa kolben (store sorte bogstaver, R21). stor: et bogstav foran, linjer: én eller to */
    T.etiket = function (ctx, x, y, linjer, stor, bMaks) {
        var to = linjer.length > 1, h = to ? 50 : 30, px = to ? 17 : 18;
        ctx.save();
        ctx.font = font(px);
        var b = 0;
        linjer.forEach(function (l) { b = Math.max(b, ctx.measureText(l).width); });
        b = Math.min(bMaks || 999, b + 20 + (stor ? 40 : 0));
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(x - b / 2 + 2, y - h / 2 + 3, b, h);
        ctx.fillStyle = "#fbfaf5";
        ctx.fillRect(x - b / 2, y - h / 2, b, h);
        ctx.strokeStyle = "#a79e88";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x - b / 2, y - h / 2, b, h);
        var tx = x;
        if (stor) {
            tekst(ctx, stor, x - b / 2 + 21, y + 1, to ? 36 : 24, "#14181f", "center", "700");
            tx = x + 19;
        }
        linjer.forEach(function (l, i) {
            var p = NK.passendeSkrift(ctx, l, b - 16 - (stor ? 40 : 0), px, 12, "600");
            tekst(ctx, l, tx, y + 1 + (to ? (i - 0.5) * 22 : 0), p, "#14181f", "center", "600");
        });
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* ----- Buretten ---------------------------------------------------------------------
       cx: aksen, top: glassets top, y0: stregen ved 0 mL, prML: pixels pr. mL,
       hane: hanens hoejde. Spidsen naar 30 enheder under hanen. */
    T.buretGeo = function (cx, top, y0, prML, hane) {
        var g = { cx: cx, top: top, y0: y0, prML: prML, hane: hane };
        g.b = 22;
        g.roerBund = hane - 11;
        g.spids = hane + 30;
        g.y = function (V) { return y0 + V * prML; };
        return g;
    };

    /* v: { V (aflaesningen i mL), aaben (0-1), lys, haneLys, foer (mL, stiplet linje), tal } */
    T.buret = function (ctx, g, v) {
        var cx = g.cx, b = g.b, x0 = cx - b / 2, iw = 13;
        ctx.save();
        /* Vaesken (sølv(I)nitrat er farveløs; svagt blaa, saa den kan ses) */
        var ny = g.y(v.V), maks = g.y(25) + 4;
        if (ny < g.roerBund) {
            ctx.fillStyle = "rgba(170, 206, 236, 0.5)";
            ctx.fillRect(cx - iw / 2, ny, iw, g.roerBund - ny + 4);
        }
        ctx.fillStyle = "rgba(170, 206, 236, 0.5)";
        ctx.fillRect(cx - 3, g.roerBund, 6, g.spids - g.roerBund - 4);
        /* Roeret */
        ctx.strokeStyle = v.lys ? "rgba(242, 197, 61, 0.95)" : "rgba(228, 240, 249, 0.92)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x0, g.top);
        ctx.lineTo(x0, g.roerBund - 4);
        ctx.quadraticCurveTo(x0, g.roerBund + 3, cx - 5, g.roerBund + 5);
        ctx.moveTo(x0 + b, g.top);
        ctx.lineTo(x0 + b, g.roerBund - 4);
        ctx.quadraticCurveTo(x0 + b, g.roerBund + 3, cx + 5, g.roerBund + 5);
        ctx.stroke();
        ctx.fillStyle = "rgba(212, 235, 250, 0.08)";
        ctx.fillRect(x0, g.top, b, g.roerBund - g.top);
        /* Spidsen under hanen */
        ctx.beginPath();
        ctx.moveTo(cx - 5, g.hane + 7);
        ctx.lineTo(cx - 2, g.spids);
        ctx.moveTo(cx + 5, g.hane + 7);
        ctx.lineTo(cx + 2, g.spids);
        ctx.stroke();
        /* Inddelingen: en streg pr. mL, lange streger og tal for hver 5 mL */
        ctx.strokeStyle = "rgba(240, 248, 255, 0.85)";
        for (var m = 0; m <= 25; m++) {
            var y = g.y(m), lang = m % 5 === 0;
            ctx.lineWidth = lang ? 1.6 : 1;
            ctx.beginPath();
            ctx.moveTo(x0 + 2, y);
            ctx.lineTo(x0 + (lang ? 13 : 7), y);
            ctx.stroke();
        }
        if (v.tal !== false) {
            for (m = 0; m <= 25; m += 5) tekst(ctx, String(m), x0 + b + 6, g.y(m), 14, "#dde3ea", "left", "500");
        }
        /* Menisken */
        if (ny < maks) {
            ctx.strokeStyle = "rgba(235, 245, 252, 0.95)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx - iw / 2, ny - 2);
            ctx.quadraticCurveTo(cx, ny + 2.5, cx + iw / 2, ny - 2);
            ctx.stroke();
        }
        /* Niveauet foer titreringen som stiplet linje (R21) */
        if (v.foer !== undefined && v.foer !== null) {
            ctx.strokeStyle = "#f2c53d";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(x0 - 12, g.y(v.foer));
            ctx.lineTo(x0 + b + 2, g.y(v.foer));
            ctx.stroke();
            ctx.setLineDash([]);
        }
        /* Hanen: grebet ligger vandret, naar den er lukket, og drejer op, naar den aabnes */
        var a = NK.klamp(v.aaben || 0, 0, 1);
        ctx.fillStyle = "#e9eef3";
        ctx.strokeStyle = "#7d8a97";
        ctx.lineWidth = 1;
        rundt(ctx, cx - 9, g.hane - 7, 18, 14, 4);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, g.hane);
        ctx.rotate(-a * Math.PI * 0.45);
        if (v.haneLys) {
            ctx.fillStyle = "rgba(242, 197, 61, 0.35)";
            rundt(ctx, 2, -9, 40, 18, 8);
            ctx.fill();
        }
        ctx.fillStyle = "#2f7fc0";
        ctx.strokeStyle = "#1d4f78";
        rundt(ctx, 6, -4.5, 30, 9, 4.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#d8e6f2";
        ctx.strokeStyle = "#1d4f78";
        ctx.beginPath();
        ctx.arc(cx, g.hane, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    };

    /* Det sted paa hanen, der kan klikkes (i scenens maal) */
    T.haneSted = function (g) { return { x: g.cx - 16, y: g.hane - 16, b: 64, h: 32, luft: 4, side: "hoejre" }; };

    /* Stativet: fod, stang og klemme. x: stangen, top: stangens top, bund: bordet, ky: klemmen */
    T.stativ = function (ctx, x, top, bund, ky, buretX) {
        ctx.save();
        ctx.fillStyle = "#3a3f48";
        rundt(ctx, x - 40, bund - 9, 150, 9, 3);
        ctx.fill();
        var sg = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
        sg.addColorStop(0, "#7f8790");
        sg.addColorStop(0.5, "#c9ced4");
        sg.addColorStop(1, "#6f7780");
        ctx.fillStyle = sg;
        ctx.fillRect(x - 4, top, 8, bund - 9 - top);
        ctx.fillStyle = "#4a5059";
        rundt(ctx, x - 9, ky - 9, 18, 18, 3);
        ctx.fill();
        ctx.fillStyle = "#5c636d";
        var s = buretX > x ? 1 : -1;
        ctx.fillRect(Math.min(x, buretX) + (s > 0 ? 9 : 14), ky - 3.5, Math.abs(buretX - x) - 23, 7);
        ctx.strokeStyle = "#6b737d";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(buretX, ky, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Dråben, klodserne, pillerne og skyerne -------------------------------------------- */
    /* En dråbe med spidsen opad. (x, y) er midten af den runde del. */
    T.draabe = function (ctx, x, y, r, a) {
        ctx.save();
        ctx.globalAlpha *= a === undefined ? 1 : a;
        ctx.beginPath();
        ctx.moveTo(x, y - r * 2.1);
        ctx.bezierCurveTo(x + r * 0.35, y - r * 1.5, x + r, y - r * 0.8, x + r, y);
        ctx.arc(x, y, r, 0, Math.PI);
        ctx.bezierCurveTo(x - r, y - r * 0.8, x - r * 0.35, y - r * 1.5, x, y - r * 2.1);
        ctx.closePath();
        var gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.4);
        gr.addColorStop(0, "rgba(255, 255, 255, 0.55)");
        gr.addColorStop(1, "rgba(170, 206, 236, 0.4)");
        ctx.fillStyle = gr;
        ctx.fill();
        ctx.strokeStyle = "rgba(225, 238, 250, 0.9)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
    };

    /* En klods bundfald som i bogens figur: lys forside, top og side. (x, y) er forsidens midte */
    T.klods = function (ctx, x, y, b, h, t, slags, a) {
        var d = h * 0.24, f = slags === "Ag2CrO4" ? ["#c8653a", "#e0895e", "#a44c24", "#2f0f02"] :
            (slags === "lys" ? ["#fbe3ea", "#fff2f6", "#e8c2cf", "#3a1d26"] : ["#f7f8fa", "#ffffff", "#d3d8de", "#1c1f26"]);
        ctx.save();
        ctx.globalAlpha *= a === undefined ? 1 : a;
        var x0 = x - b / 2, y0 = y - h / 2;
        ctx.fillStyle = f[1];
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + d, y0 - d);
        ctx.lineTo(x0 + b + d, y0 - d);
        ctx.lineTo(x0 + b, y0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = f[2];
        ctx.beginPath();
        ctx.moveTo(x0 + b, y0);
        ctx.lineTo(x0 + b + d, y0 - d);
        ctx.lineTo(x0 + b + d, y0 + h - d);
        ctx.lineTo(x0 + b, y0 + h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = f[0];
        ctx.fillRect(x0, y0, b, h);
        ctx.strokeStyle = "rgba(60, 66, 76, 0.75)";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x0, y0, b, h);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + d, y0 - d);
        ctx.lineTo(x0 + b + d, y0 - d);
        ctx.lineTo(x0 + b + d, y0 + h - d);
        ctx.lineTo(x0 + b, y0 + h);
        ctx.moveTo(x0 + b, y0);
        ctx.lineTo(x0 + b + d, y0 - d);
        ctx.stroke();
        ctx.fillStyle = f[3];
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        NK.passendeSkrift(ctx, t, b - 6, h * 0.62, 11, "600");
        ctx.fillText(t, x, y + 1);
        ctx.restore();
    };

    /* Indikatoren som en pille med ordet "indikator" (bogens figur). c: { a, b, k, tf } */
    T.pille = function (ctx, x, y, b, h, t, c, a, lys) {
        ctx.save();
        ctx.globalAlpha *= a === undefined ? 1 : a;
        if (lys > 0.02) {
            rundt(ctx, x - b / 2 - 4, y - h / 2 - 4, b + 8, h + 8, h / 2 + 4);
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.95 * lys) + ")";
            ctx.lineWidth = 5;
            ctx.stroke();
        }
        var g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
        g.addColorStop(0, c.a);
        g.addColorStop(1, c.b);
        rundt(ctx, x - b / 2, y - h / 2, b, h, h / 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = c.k;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = c.tf;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        NK.passendeSkrift(ctx, t, b - 12, h * 0.6, 11, "500");
        ctx.fillText(t, x, y + 1);
        ctx.restore();
    };

    /* En sky, hvor dråben rammer (lyserød eller rødbrun). a: 0-1 */
    T.sky = function (ctx, x, y, r, c, a) {
        if (a <= 0.01) return;
        ctx.save();
        var g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
        g.addColorStop(0, rgba(c, 0.75 * a));
        g.addColorStop(0.6, rgba(c, 0.38 * a));
        g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y + r * 0.15, r * 1.25, r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* En straale fra spidsen ned til vaesken (naar hanen staar aaben) */
    T.straale = function (ctx, x, y0, y1, b, tid) {
        if (y1 <= y0) return;
        ctx.save();
        ctx.fillStyle = "rgba(200, 225, 246, 0.75)";
        var w = Math.sin((tid || 0) * 20) * 0.4;
        ctx.beginPath();
        ctx.moveTo(x - b / 2, y0);
        ctx.lineTo(x + b / 2, y0);
        ctx.lineTo(x + b * 0.35 + w, y1);
        ctx.lineTo(x - b * 0.35 + w, y1);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };

    /* ----- Proeverne paa bordet --------------------------------------------------------------- */
    /* En pose chips: x er midten, bund er bordet. linjer: tekst paa posen */
    T.chipsPose = function (ctx, x, bund, h, linjer) {
        var b = h * 0.72, y0 = bund - h;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath();
        ctx.ellipse(x + 4, bund - 2, b * 0.48, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - b / 2, y0 + 8);
        for (var i = 0; i <= 8; i++) ctx.lineTo(x - b / 2 + b * i / 8, y0 + (i % 2 ? 0 : 8));
        ctx.quadraticCurveTo(x + b / 2 + 6, y0 + h * 0.5, x + b / 2, bund - 8);
        for (i = 8; i >= 0; i--) ctx.lineTo(x - b / 2 + b * i / 8, bund - (i % 2 ? 0 : 8));
        ctx.quadraticCurveTo(x - b / 2 - 6, y0 + h * 0.5, x - b / 2, y0 + 8);
        ctx.closePath();
        var g = ctx.createLinearGradient(x - b / 2, 0, x + b / 2, 0);
        g.addColorStop(0, "#d8a52a");
        g.addColorStop(0.45, "#f3cf5a");
        g.addColorStop(1, "#c08d1c");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "#7d5a0c";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        /* Et chips paa forsiden */
        ctx.fillStyle = "#f8e3a0";
        ctx.strokeStyle = "#b9891e";
        ctx.beginPath();
        ctx.ellipse(x, y0 + h * 0.33, b * 0.24, b * 0.15, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        tekst(ctx, "Chips", x, y0 + h * 0.62, Math.round(h * 0.16), "#4a2c00", "center", "700");
        (linjer || []).forEach(function (l, j) { tekst(ctx, l, x, y0 + h * 0.8 + j * 16, 14, "#3a2400", "center", "600"); });
        ctx.restore();
        return { x: x - b / 2, y: y0, b: b, h: h };
    };

    /* En flaske (havvand eller øjenskyllevand) med etiket: farve [r,g,b] for vaesken */
    T.flaske = function (ctx, x, bund, h, farve, linjer) {
        var b = h * 0.42, hals = b * 0.36, y0 = bund - h;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - hals / 2, y0);
        ctx.lineTo(x - hals / 2, y0 + h * 0.16);
        ctx.quadraticCurveTo(x - b / 2, y0 + h * 0.22, x - b / 2, y0 + h * 0.34);
        ctx.lineTo(x - b / 2, bund - 6);
        ctx.quadraticCurveTo(x - b / 2, bund, x - b / 2 + 6, bund);
        ctx.lineTo(x + b / 2 - 6, bund);
        ctx.quadraticCurveTo(x + b / 2, bund, x + b / 2, bund - 6);
        ctx.lineTo(x + b / 2, y0 + h * 0.34);
        ctx.quadraticCurveTo(x + b / 2, y0 + h * 0.22, x + hals / 2, y0 + h * 0.16);
        ctx.lineTo(x + hals / 2, y0);
        ctx.closePath();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = rgba(farve, 0.55);
        ctx.fillRect(x - b / 2, y0 + h * 0.3, b, h);
        ctx.restore();
        ctx.strokeStyle = "rgba(228, 240, 249, 0.92)";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = "#3d6fa0";
        rundt(ctx, x - hals / 2 - 3, y0 - 12, hals + 6, 14, 3);
        ctx.fill();
        if (linjer && linjer.length) {
            var eh = 18 + 17 * linjer.length, ey = y0 + h * 0.48;
            ctx.fillStyle = "#fbfaf5";
            ctx.fillRect(x - b / 2 + 3, ey, b - 6, eh);
            ctx.strokeStyle = "#a79e88";
            ctx.lineWidth = 1;
            ctx.strokeRect(x - b / 2 + 3, ey, b - 6, eh);
            linjer.forEach(function (l, j) {
                var p = NK.passendeSkrift(ctx, l, b - 12, 15, 11, j ? "500" : "600");
                tekst(ctx, l, x, ey + 17 + j * 17, p, "#14181f", "center", j ? "500" : "600");
            });
        }
        ctx.restore();
        return { x: x - b / 2, y: y0, b: b, h: h };
    };

    /* ----- Luppen ved menisken ---------------------------------------------------------------
       (x, y, r): luppen. V: det, buretten viser. zoom: pixels pr. mL. Viser hver 0,1 mL,
       tallene ved hver hele mL og menisken med bunden ved V. foer: en stiplet linje. */
    T.buretLup = function (ctx, x, y, r, V, opt) {
        opt = opt || {};
        var z = opt.zoom || 92, iw = r * 0.95;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.arc(x + 4, y + 6, r + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#eef3f8";
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
        /* Glasroeret */
        ctx.fillStyle = "rgba(205, 226, 244, 0.55)";
        ctx.fillRect(x - iw / 2, y - r, iw, 2 * r);
        /* Vaesken under menisken */
        var my = y + (V - V) * z, kant = 0.055 * z;
        ctx.fillStyle = "rgba(150, 196, 236, 0.75)";
        ctx.beginPath();
        ctx.moveTo(x - iw / 2, my - kant);
        ctx.quadraticCurveTo(x, my + kant, x + iw / 2, my - kant);
        ctx.lineTo(x + iw / 2, y + r);
        ctx.lineTo(x - iw / 2, y + r);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#2a5d8f";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x - iw / 2, my - kant);
        ctx.quadraticCurveTo(x, my + kant, x + iw / 2, my - kant);
        ctx.stroke();
        /* Stregerne: lange ved hele mL, mellem ved 0,5 og korte ved 0,1 */
        var fra = Math.floor((V - r / z) * 10) - 1, til = Math.ceil((V + r / z) * 10) + 1;
        ctx.strokeStyle = "#1c2633";
        for (var i = fra; i <= til; i++) {
            if (i < 0) continue;
            var yy = y + (i / 10 - V) * z, l = i % 10 === 0 ? iw * 0.62 : (i % 5 === 0 ? iw * 0.42 : iw * 0.26);
            ctx.lineWidth = i % 10 === 0 ? 2.4 : 1.4;
            ctx.beginPath();
            ctx.moveTo(x - iw / 2, yy);
            ctx.lineTo(x - iw / 2 + l, yy);
            ctx.stroke();
            if (i % 10 === 0) tekst(ctx, String(i / 10), x - iw / 2 + l + 8, yy, 20, "#1c2633", "left", "600");
        }
        if (opt.foer !== undefined && opt.foer !== null) {
            var fy = y + (opt.foer - V) * z;
            ctx.strokeStyle = "#c8960e";
            ctx.lineWidth = 2.5;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(x - r, fy);
            ctx.lineTo(x + r, fy);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        /* Glassets vaegge */
        ctx.strokeStyle = "rgba(120, 140, 160, 0.9)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - iw / 2, y - r);
        ctx.lineTo(x - iw / 2, y + r);
        ctx.moveTo(x + iw / 2, y - r);
        ctx.lineTo(x + iw / 2, y + r);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = opt.lys ? "#e0a91a" : "#c9d3de";
        ctx.lineWidth = opt.lys ? 5 : 4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#6f7b89";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    NK.Tegn = T;
}());
