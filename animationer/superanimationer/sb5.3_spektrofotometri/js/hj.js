/* =====================================================================
   hj.js - det, de fire scener har til faelles (runde T29, 5. dec. 2026)

   sb5.3 bygget om paa ../faelles/opgavemotor.js. Grundstykkerne (skrift,
   papir, skilte, koeen af bevaegelser) er sb5.1's hj.js, og arket med
   regnestykkerne er koncentrations H.Ark. Nyt her:

     * spektrofotometeret (ChatGPT-figuren spektro20 fra figurrunden 4. dec.)
       med displayet og bølgelængden skrevet af koden
     * kuvetterne og stativet (kuvette, stativ_v, stativ_m, stativ_h)
     * flasken, maalepipetten, maalekolben og sproejteflasken (nye ChatGPT-
       figurer, R27, i NK_Undervisning/animationsforslag/sb5.3-figurer)
     * standardkurven: absorbansen som funktion af koncentrationen med
       punkter, regnearkets linje, ligningen og aflaesningen (bogens figurer
       sodavand-graf-1 og -2 i B5.3)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = {};

    H.FARVE = { PAPIR: "#fbfaf6", KANT: "#d9d4c6", TEKST: "#1d2433", MAT: "#4f5868", SVAG: "#8a93a0",
        GUL: "#f2c53d", GUL_M: "#8a6510", GROEN: "#1f7a4d", ROED: "#b4232a", LINJE: "#cfc9b9",
        PUNKT: "#b42a4a", KURVE: "#1a5a94", LYS: "#e9eef4" };
    var F = H.FARVE;

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;
    H.rundt = rundt;

    H.tekst = function (ctx, t, x, y, px, farve, just, v, alfa) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.font = font(px, v || "500");
        ctx.fillStyle = farve || F.TEKST;
        ctx.textAlign = just || "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y);
        ctx.restore();
    };
    H.bredde = function (ctx, t, px, v) {
        ctx.save();
        ctx.font = font(px, v);
        var b = ctx.measureText(t).width;
        ctx.restore();
        return b;
    };
    /* Tekst i dele, hvor en del kan vaere kursiv: [["Koncentration "], ["c", 1], ["(E129) / µM"]] */
    H.dele = function (ctx, dele, x, y, px, farve, just, v) {
        var b = 0;
        dele.forEach(function (d) { b += H.bredde(ctx, d[0], px, d[1] ? (v || "600") : v); });
        var x0 = just === "left" ? x : (just === "right" ? x - b : x - b / 2);
        ctx.save();
        ctx.fillStyle = farve || F.TEKST;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        dele.forEach(function (d) {
            ctx.font = (d[1] ? "italic " : "") + font(px, v);
            ctx.fillText(d[0], x0, y);
            x0 += ctx.measureText(d[0]).width;
        });
        ctx.restore();
        return b;
    };

    /* Lyst papir i scenen */
    H.papir = function (ctx, x, y, b, h, alfa) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        rundt(ctx, x + 4, y + 6, b, h, 12);
        ctx.fill();
        ctx.fillStyle = F.PAPIR;
        rundt(ctx, x, y, b, h, 12);
        ctx.fill();
        ctx.strokeStyle = F.KANT;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    };

    /* Et lille felt med "?" og gul ramme midt paa (x, y): det, kortet spoerger om */
    H.spm = function (ctx, x, y, px, bred, alfa) {
        var b = Math.max(px * 1.7, bred || 0), h = px * 1.55;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.fillStyle = "#fff8e1";
        rundt(ctx, x - b / 2, y - h / 2, b, h, 6);
        ctx.fill();
        ctx.strokeStyle = "#e0a91a";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = F.GUL_M;
        ctx.font = font(px, "600");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", x, y + 1);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* Et skilt: slags "spm" giver gul ramme, "god" groen, "moerk" et moerkt skilt paa bordet */
    H.skilt = function (ctx, t, x, y, px, slags, alfa, v) {
        var bg = "#fbfaf6", fg = F.TEKST, kant = "#cfc9b9";
        if (slags === "spm") { bg = "#fff8e1"; fg = F.GUL_M; kant = "#e0a91a"; }
        if (slags === "god") { bg = "#e3f3ea"; fg = "#1f4d35"; kant = "#2b7d51"; }
        if (slags === "roed") { bg = "#fbe9e7"; fg = "#8f1d1d"; kant = "#c0392b"; }
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.font = font(px, v || "600");
        var b = Math.max(px * 2.2, ctx.measureText(t).width + px * 1.0), h = px * 1.7;
        ctx.fillStyle = bg;
        rundt(ctx, x - b / 2, y - h / 2, b, h, 7);
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.lineWidth = slags === "spm" ? 3 : 1.5;
        ctx.stroke();
        ctx.fillStyle = fg;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y + 1);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* En gul ramme om noget, musen er over (det, der maa klikkes paa) */
    H.over = function (ctx, x, y, b, h) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
        ctx.lineWidth = 2;
        rundt(ctx, x, y, b, h, 8);
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Koeen af bevaegelser (som sb5.1) ------------------------------------------ */
    H.Koe = function () { this.l = []; };
    H.Koe.prototype.paa = function (dur, fn, slut, start) { this.l.push({ d: dur, fn: fn, slut: slut, start: start, t: 0 }); return this; };
    H.Koe.prototype.opdater = function (dt) {
        var a = this.l[0];
        if (!a) return;
        if (!a.i) { a.i = true; if (a.start) a.start(); }
        a.t += dt / a.d;
        if (a.fn) a.fn(NK.blod(Math.min(1, a.t)), Math.min(1, a.t));
        if (a.t >= 1) { this.l.shift(); if (a.slut) a.slut(); }
    };
    H.Koe.prototype.gang = function () { return this.l.length > 0; };
    H.Koe.prototype.tom = function () { this.l = []; };
    H.Koe.prototype.spring = function () {
        var n = 0;
        while (this.l.length && n++ < 400) {
            var a = this.l.shift();
            if (!a.i && a.start) a.start();
            if (a.fn) a.fn(1, 1);
            if (a.slut) a.slut();
        }
    };

    H.inden = function (pt, s, luft) {
        luft = luft || 0;
        return !!pt && !!s && pt.x >= s.x - luft && pt.x <= s.x + s.b + luft && pt.y >= s.y - luft && pt.y <= s.y + s.h + luft;
    };
    H.fri = function (sim) { return !!sim.motor && sim.motor.erFri && sim.motor.erFri(); };

    /* Tal med komma og et bestemt antal decimaler: H.k(0.143, 3) -> "0,143" */
    H.k = function (v, d) { return v.toFixed(d).replace(".", ","); };
    /* Koncentrationer som bogen skriver dem: 5,00 og 10,0 µM */
    H.c3 = function (v) { return v < 10 ? H.k(v, 2) : (v < 100 ? H.k(v, 1) : H.k(v, 0)); };

    /* ----- Arket med regnestykkerne (koncentrations H.Ark) ------------------------------- */
    H.Ark = function (lag, x, y, b) {
        this.e = document.createElement("div");
        this.e.className = "om-ark sb53-ark";
        this.e.style.left = x + "px";
        this.e.style.top = y + "px";
        this.e.style.width = b + "px";
        lag.appendChild(this.e);
        this.sidst = null;
    };
    H.Ark.prototype.saet = function (h) {
        if (h === this.sidst) return;
        this.sidst = h;
        this.e.innerHTML = h;
        this.e.hidden = !h;
    };
    H.Ark.prototype.find = function (id) { return this.e.querySelector('[data-id="' + id + '"]'); };

    H.rig = NK.Opgavemotor.rig;
    /* Et tal paa arket i stoerrelsens farve, eller "?" med gul ramme.
       Slagsene: c (koncentration), V (rumfang), A (absorbans), a (hældning), g (γ), e (ε) */
    H.tal = function (kl, tekst, spm, id) {
        return '<span class="om-tal ' + kl + (spm ? " spm" : "") + '"' + (id ? ' data-id="' + id + '"' : "") + ">" + (spm ? "?" : H.rig(tekst)) + "</span>";
    };
    H.linje = function (navn, regn, id) {
        return '<div class="om-linje"' + (id ? ' data-id="' + id + '"' : "") + '><span class="om-navn">' + H.rig(navn) + "</span>" +
            [].concat(regn).map(function (r) { return '<span class="om-regn">' + r + "</span>"; }).join("") + "</div>";
    };
    H.broek = function (a, b) { return '<span class="om-broek"><span>' + a + "</span><span>" + b + "</span></span>"; };
    H.i = function (s) { return "<i>" + s + "</i>"; };

    /* ----- ChatGPT-figurerne i bil/ (R27) ------------------------------------------------- */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "bil/" + navn + ".webp"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["spektro20", "kuvette", "stativ_v", "stativ_m", "stativ_h", "draabeflaske", "sodavand", "sodavand_inde",
     "flaske", "pipette", "maalekolbe", "maalekolbe_inde", "sproejteflaske"].forEach(H.bil);

    /* Maalt med vaerktoej/proces.py i sb5.3-figurer og spektro-figurer (broekdele af billedet) */
    var MAAL = {
        spektro20: { b: 900, h: 463, display: [0.0722, 0.2937, 0.5544, 0.6436], aabning: [0.7378, 0.0173, 0.8178, 0.121],
                     skilt: [0.0489, 0.7387, 0.3744, 0.8575], panel: [0.6133, 0.2916, 0.9633, 0.8596] },
        kuvette: { b: 172, h: 520, ix0: 0.0988, ix1: 0.9012, bund: 0.9481, top: 0.0519 },
        stativ: { b: 181, h: 134, hulV: 0.1436, hulH: 0.8564, hulBund: 0.4328, vb: 26, hb: 25 },
        draabeflaske: { b: 80, h: 240, etiket: [0.025, 0.4542, 0.975, 0.875] },
        sodavand: { b: 98, h: 320, etiket: [0.0204, 0.6188, 0.949, 0.7937], vTop: 0.4 },
        flaske: { b: 236, h: 540, ix0: 0.062, ix1: 0.942, bund: 0.925, top: 0.37, etiket: [0.105, 0.42, 0.895, 0.70] },
        pipette: { b: 99, h: 900, ix0: 0.405, ix1: 0.515, boldBund: 0.209, top0: 0.25, bund0: 0.93, spids: 0.995 },
        maalekolbe: { b: 234, h: 600, maerke: 0.3367, hals: [0.4359, 0.5684], bund: 0.9817 },
        sproejteflaske: { b: 182, h: 360, spids: [0.005, 0.122] }
    };
    H.MAAL = MAAL;

    H.figur = function (ctx, navn, x, y, b, h, reserve, alfa) {
        var im = H.bil(navn);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (H.klar(im)) ctx.drawImage(im, x, y, b, h);
        else if (reserve) reserve(ctx, x, y, b, h);
        ctx.restore();
    };
    function reserveKasse(ctx, x, y, b, h) {
        ctx.strokeStyle = "rgba(220, 230, 235, 0.6)";
        ctx.lineWidth = 2;
        rundt(ctx, x, y, b, h, 6);
        ctx.stroke();
    }
    H.reserve = reserveKasse;

    /* ----- Farverne paa vaeskerne ---------------------------------------------------------- */
    /* E129 i en kuvette: jo stoerre absorbans, jo kraftigere roed. Nitritfarvestoffet er rosa-lilla. */
    H.vaeske = function (slags, A) {
        var s = NK.klamp(A, 0, 1.4);
        if (slags === "vand") return "rgba(205, 225, 240, 0.32)";
        if (slags === "reagens") return "rgba(236, 232, 196, 0.42)";
        if (slags === "groen") return "rgba(46, 150, 70, 0.85)";
        if (slags === "nitrit") return "rgba(" + Math.round(222 - 40 * s) + ", " + Math.round(70 - 30 * s) + ", " + Math.round(150 - 20 * s) + ", " + (0.16 + 0.62 * Math.min(1, s / 0.8)) + ")";
        return "rgba(" + Math.round(225 - 35 * s) + ", " + Math.round(40 - 20 * s) + ", " + Math.round(70 - 30 * s) + ", " + (0.14 + 0.72 * Math.min(1, s / 0.7)) + ")";
    };

    /* ----- Spektrofotometeret -------------------------------------------------------------
       I = { x, y, b }: bredden bestemmer hoejden. o = { lambda, A (tal eller null), nul (true:
       nulstillet), maaler (true: "..."), over }. Giver aabningen (hvor kuvetten skal ned)
       og kassen. */
    H.spektroGeo = function (I) {
        var M = MAAL.spektro20, h = I.b * M.h / M.b;
        function R(f) { return { x: I.x + f[0] * I.b, y: I.y + f[1] * h, b: (f[2] - f[0]) * I.b, h: (f[3] - f[1]) * h }; }
        return { x: I.x, y: I.y, b: I.b, h: h, aab: R(M.aabning), disp: R(M.display), panel: R(M.panel), skilt: R(M.skilt) };
    };
    H.spektro = function (ctx, I, o) {
        var g = H.spektroGeo(I);
        H.figur(ctx, "spektro20", g.x, g.y, g.b, g.h, function (c, x, y, b, h) {
            c.fillStyle = "#cfd3d8"; rundt(c, x, y + h * 0.12, b, h * 0.88, 10); c.fill();
            c.fillStyle = "#b9bec5"; rundt(c, x + b * 0.6, y, b * 0.36, h * 0.16, 6); c.fill();
            c.fillStyle = "#0b120c"; rundt(c, g.disp.x, g.disp.y, g.disp.b, g.disp.h, 6); c.fill();
        });
        /* Displayet */
        var d = g.disp, gr = "#7ef0a0", px = d.h * 0.3;
        H.tekst(ctx, "λ = " + o.lambda + " nm", d.x + d.b * 0.08, d.y + d.h * 0.22, d.h * 0.16, "#9fdcb2", "left", "600");
        var at;
        if (o.maaler) at = "A = …";
        else if (o.A === null || o.A === undefined) at = "A = –";
        else at = "A = " + H.k(o.A, 3);
        H.tekst(ctx, at, d.x + d.b * 0.08, d.y + d.h * 0.56, px, o.A === null || o.A === undefined ? "#e6c06a" : gr, "left", "700");
        H.tekst(ctx, o.nul ? "nulstillet" : "ikke nulstillet", d.x + d.b * 0.08, d.y + d.h * 0.85, d.h * 0.14, o.nul ? "#9fdcb2" : "#f09a8a", "left", "600");
        /* Bølgelængden i panelet til hoejre */
        var p = g.panel;
        H.tekst(ctx, "Bølgelængde", p.x + p.b / 2, p.y + p.h * 0.2, Math.min(p.h * 0.13, p.b * 0.13), "#3a4250", "center", "600");
        ctx.save();
        ctx.fillStyle = "#1d2329";
        rundt(ctx, p.x + p.b * 0.14, p.y + p.h * 0.36, p.b * 0.72, p.h * 0.3, 6);
        ctx.fill();
        ctx.restore();
        H.tekst(ctx, o.lambda + " nm", p.x + p.b / 2, p.y + p.h * 0.51, p.h * 0.17, o.lambdaSkift ? "#ffe07a" : "#9fdcb2", "center", "700");
        /* Skiltet */
        var s = g.skilt;
        H.tekst(ctx, "Spektrofotometer", s.x + s.b / 2, s.y + s.h / 2 + 1, Math.min(s.h * 0.62, s.b * 0.1), "#e7eaee", "center", "600");
        if (o.over) H.over(ctx, g.x - 4, g.y - 4, g.b + 8, g.h + 8);
        return g;
    };

    /* ----- Kuvetten: vaesken tegnes bag figuren ------------------------------------------------
       (cx, y) er midten foroven, h hoejden. v = { farve, niveau (0-1 af indersiden) } */
    H.kuvette = function (ctx, cx, y, h, v, alfa) {
        var M = MAAL.kuvette, b = h * M.b / M.h, x = cx - b / 2;
        var ix0 = x + M.ix0 * b, ix1 = x + M.ix1 * b, bund = y + M.bund * h, top = y + M.top * h;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (v && v.farve) {
            var yv = bund - (bund - top) * (v.niveau === undefined ? 0.8 : v.niveau);
            ctx.fillStyle = v.farve;
            ctx.fillRect(ix0, yv, ix1 - ix0, bund - yv);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(ix0 + 1, yv + 0.5); ctx.lineTo(ix1 - 1, yv + 0.5); ctx.stroke();
        }
        H.figur(ctx, "kuvette", x, y, b, h, reserveKasse);
        ctx.restore();
        return { x: x, y: y, b: b, h: h };
    };

    /* ----- Stativet til kuvetterne: en venstre ende, ét stykke pr. plads og en hoejre ende.
       Hullet i hvert stykke straekkes til kuvettens bredde (kb). Giver pladsernes midter. */
    H.stativGeo = function (x0, yTop, n, S, sh) {
        var M = MAAL.stativ, ve = sh * M.vb / M.h, he = sh * M.hb / M.h, ud = { x0: x0, y: yTop, h: sh, ve: ve, he: he, S: S, n: n, midt: [] };
        for (var i = 0; i < n; i++) ud.midt.push(x0 + ve + S * (i + 0.5));
        ud.b = ve + n * S + he;
        return ud;
    };
    function stativStykke(ctx, im, x, y, S, sh, kb, fra) {
        var M = MAAL.stativ, W = im.naturalWidth, Hh = im.naturalHeight, sy = fra * Hh, dy = y + fra * sh, hh = sh * (1 - fra);
        var vB = (S - kb) / 2;
        var a = M.hulV * W, b = M.hulH * W;
        ctx.drawImage(im, 0, sy, a, Hh - sy, x, dy, vB, hh);
        ctx.drawImage(im, a, sy, b - a, Hh - sy, x + vB, dy, kb, hh);
        ctx.drawImage(im, b, sy, W - b, Hh - sy, x + vB + kb, dy, S - vB - kb, hh);
    }
    /* foran: tegn kun forkanten (oven paa kuvetterne) */
    H.stativ = function (ctx, g, kb, foran) {
        var M = MAAL.stativ, iv = H.bil("stativ_v"), im = H.bil("stativ_m"), ih = H.bil("stativ_h");
        var fra = foran ? M.hulBund : 0;
        if (!(H.klar(iv) && H.klar(im) && H.klar(ih))) {
            if (foran) return;
            ctx.save();
            ctx.fillStyle = "#9ea4ac";
            rundt(ctx, g.x0, g.y + g.h * 0.3, g.b, g.h * 0.7, 6);
            ctx.fill();
            ctx.restore();
            return;
        }
        var W = iv.naturalWidth, Hh = iv.naturalHeight;
        ctx.drawImage(iv, 0, fra * Hh, W, Hh * (1 - fra), g.x0, g.y + fra * g.h, g.ve, g.h * (1 - fra));
        for (var i = 0; i < g.n; i++) stativStykke(ctx, im, g.x0 + g.ve + i * g.S, g.y, g.S, g.h, kb, fra);
        W = ih.naturalWidth; Hh = ih.naturalHeight;
        ctx.drawImage(ih, 0, fra * Hh, W, Hh * (1 - fra), g.x0 + g.ve + g.n * g.S, g.y + fra * g.h, g.he, g.h * (1 - fra));
    };

    /* ----- Dråbeflasken med et navn under ---------------------------------------------------- */
    H.draabe = function (ctx, cx, bund, h, navn, over) {
        var M = MAAL.draabeflaske, b = h * M.b / M.h, x = cx - b / 2, y = bund - h;
        H.figur(ctx, "draabeflaske", x, y, b, h, reserveKasse);
        if (over) H.over(ctx, x - 6, y - 6, b + 12, h + 12);
        return { x: x, y: y, b: b, h: h };
    };

    /* ----- Sodavandsflasken: vaesken tegnes gennem masken fra skulderen --------------------- */
    var maskeL = null;
    function iMaske(ctx, maske, x, y, b, h, farve, top) {
        if (!H.klar(maske)) return false;
        var W = Math.max(1, Math.ceil(b)), Hh = Math.max(1, Math.ceil(h));
        if (!maskeL) maskeL = document.createElement("canvas");
        if (maskeL.width < W || maskeL.height < Hh) { maskeL.width = Math.max(maskeL.width, W); maskeL.height = Math.max(maskeL.height, Hh); }
        var mc = maskeL.getContext("2d");
        mc.clearRect(0, 0, maskeL.width, maskeL.height);
        mc.globalCompositeOperation = "source-over";
        mc.drawImage(maske, 0, 0, W, Hh);
        mc.globalCompositeOperation = "source-in";
        mc.fillStyle = farve;
        mc.fillRect(0, Math.max(0, top - y), W, Hh);
        mc.globalCompositeOperation = "destination-in";
        mc.fillStyle = "#000";
        mc.fillRect(0, Math.max(0, top - y), W, Hh);
        mc.globalCompositeOperation = "source-over";
        ctx.drawImage(maskeL, 0, 0, W, Hh, x, y, W, Hh);
        return true;
    }
    H.sodavand = function (ctx, cx, bund, h, farve, tekst) {
        var M = MAAL.sodavand, b = h * M.b / M.h, x = cx - b / 2, y = bund - h;
        iMaske(ctx, H.bil("sodavand_inde"), x, y, b, h, farve, y + M.vTop * h);
        H.figur(ctx, "sodavand", x, y, b, h, reserveKasse);
        if (tekst) {
            var e = M.etiket;
            H.tekst(ctx, tekst, x + b * (e[0] + e[2]) / 2, y + h * (e[1] + e[3]) / 2 + 1, Math.min(h * (e[3] - e[1]) * 0.6, b * 0.26), F.TEKST, "center", "700");
        }
        return { x: x, y: y, b: b, h: h };
    };

    /* ----- Flasken med stamopløsningen: etiket med to linjer ------------------------------------ */
    H.flaske = function (ctx, cx, bund, h, farve, linjer, niveau, over) {
        var M = MAAL.flaske, b = h * M.b / M.h, x = cx - b / 2, y = bund - h;
        var ix0 = x + M.ix0 * b, ix1 = x + M.ix1 * b, yb = y + M.bund * h, yt = y + M.top * h;
        if (farve && niveau > 0) {
            var yv = yb - (yb - yt) * niveau;
            ctx.save();
            ctx.fillStyle = farve;
            rundt(ctx, ix0, yv, ix1 - ix0, yb - yv, Math.min(10, (yb - yv) / 2));
            ctx.fill();
            ctx.restore();
        }
        H.figur(ctx, "flaske", x, y, b, h, reserveKasse);
        var e = M.etiket, ex = x + b * (e[0] + e[2]) / 2, ey0 = y + h * e[1], eh = h * (e[3] - e[1]);
        if (linjer && linjer.length) {
            H.tekst(ctx, linjer[0], ex, ey0 + eh * 0.36, Math.min(eh * 0.34, b * 0.2), F.TEKST, "center", "700");
            if (linjer[1]) H.tekst(ctx, linjer[1], ex, ey0 + eh * 0.72, Math.min(eh * 0.24, b * 0.15), F.TEKST, "center", "600");
        }
        if (over) H.over(ctx, x - 6, y - 6, b + 12, h + 12);
        return { x: x, y: y, b: b, h: h, hals: { x: cx, y: y + h * 0.05 }, yv: farve ? yb - (yb - yt) * niveau : yb };
    };

    /* ----- Maalepipetten med pipettebold: v = rumfanget i pipetten (mL af 25) --------------- */
    H.pipetteGeo = function (cx, top, h) {
        var M = MAAL.pipette, b = h * M.b / M.h;
        return { cx: cx, x: cx - b / 2, y: top, b: b, h: h, spids: top + M.spids * h, y25: top + M.top0 * h, y0: top + M.bund0 * h };
    };
    H.pipette = function (ctx, g, v, farve, over) {
        var M = MAAL.pipette;
        if (v > 0.001 && farve) {
            var yv = g.y0 - (g.y0 - g.y25) * NK.klamp(v / 25, 0, 1.04);
            var ix0 = g.x + M.ix0 * g.b, ix1 = g.x + M.ix1 * g.b;
            ctx.save();
            ctx.fillStyle = farve;
            ctx.fillRect(ix0, yv, ix1 - ix0, g.y0 - yv);
            ctx.beginPath();
            ctx.moveTo(ix0, g.y0); ctx.lineTo(ix1, g.y0);
            ctx.lineTo(g.cx + 0.6, g.spids - 2); ctx.lineTo(g.cx - 0.6, g.spids - 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        H.figur(ctx, "pipette", g.x, g.y, g.b, g.h, reserveKasse);
        if (over) H.over(ctx, g.x - 8, g.y - 6, g.b + 16, g.h + 12);
    };

    /* ----- Maalekolben: vaesken gennem masken op til et niveau -------------------------------
       Rumfanget fordeles efter maskens bredde (en kolbe er rund), saa 5 mL ligger i bunden.
       andel = 1 er op til maerket. */
    var profil = null;
    function kolbeProfil() {
        if (profil) return profil;
        var m = H.bil("maalekolbe_inde");
        if (!H.klar(m)) return null;
        var c = document.createElement("canvas"), W = m.naturalWidth, Hh = m.naturalHeight;
        c.width = W; c.height = Hh;
        var cx = c.getContext("2d");
        cx.drawImage(m, 0, 0);
        var d;
        try { d = cx.getImageData(0, 0, W, Hh).data; } catch (e) { return null; }
        var rad = [], sum = 0, cum = [];
        for (var y = Hh - 1; y >= 0; y--) {
            var n = 0;
            for (var x = 0; x < W; x++) if (d[(y * W + x) * 4] > 128) n++;
            var r = n / 2;
            sum += r * r;
            rad.push(y); cum.push(sum);
        }
        profil = { y: rad, cum: cum, tot: sum, H: Hh };
        return profil;
    }
    /* y-broekdelen af billedet, hvor vaesken staar, naar andel af rumfanget op til maerket er fyldt */
    H.kolbeNiveau = function (andel) {
        var p = kolbeProfil(), M = MAAL.maalekolbe;
        if (!p) return M.bund - (M.bund - M.maerke) * Math.pow(NK.klamp(andel, 0, 1), 0.6);
        var maal = NK.klamp(andel, 0, 1) * p.tot;
        for (var i = 0; i < p.cum.length; i++) if (p.cum[i] >= maal) return p.y[i] / p.H;
        return M.maerke;
    };
    H.kolbeGeo = function (cx, bund, h) {
        var M = MAAL.maalekolbe, b = h * M.b / M.h;
        return { cx: cx, x: cx - b / 2, y: bund - h, b: b, h: h, hals: { x: cx, y: bund - h }, maerke: bund - h + M.maerke * h };
    };
    H.kolbe = function (ctx, g, andel, farve, tekst, over) {
        if (andel > 0.001 && farve) iMaske(ctx, H.bil("maalekolbe_inde"), g.x, g.y, g.b, g.h, farve, g.y + H.kolbeNiveau(andel) * g.h);
        H.figur(ctx, "maalekolbe", g.x, g.y, g.b, g.h, reserveKasse);
        if (tekst) H.tekst(ctx, tekst, g.cx, g.y + g.h * 0.83, Math.max(13, g.h * 0.045), "#1d2433", "center", "700", 0.85);
        if (over) H.over(ctx, g.x - 6, g.y - 6, g.b + 12, g.h + 12);
    };

    /* ----- Sproejteflasken med demineraliseret vand ------------------------------------------ */
    H.sproejte = function (ctx, x, bund, h, over, vip) {
        var M = MAAL.sproejteflaske, b = h * M.b / M.h, y = bund - h;
        ctx.save();
        if (vip) {
            var px = x + b * 0.5, py = bund;
            ctx.translate(px, py); ctx.rotate(-vip); ctx.translate(-px, -py);
        }
        H.figur(ctx, "sproejteflaske", x, y, b, h, reserveKasse);
        ctx.restore();
        if (over) H.over(ctx, x - 6, y - 6, b + 12, h + 12);
        return { x: x, y: y, b: b, h: h };
    };

    /* ----- Standardkurven (bogens figurer i B5.3) -------------------------------------------------
       r = { x, y, b, h } er papiret. o = {
         xmax, xtrin, ymax, ytrin, xtitel (dele til H.dele), titel, titelSpm,
         punkter: [{ c, A, ny (0-1, punktet popper frem), roed }],
         linje: { a, b, til (0-1) }, ligning: { t, spm, x, y },
         aflaes: { A, f (0-2: vandret, saa lodret), spm (true: "?" ved førsteaksen), c },
         knap: { t, over } (en knap paa arket, fx Lineær regression) }
       Giver g med c2x, a2y og kassen for knappen. */
    H.kurve = function (ctx, r, o) {
        var g = { x0: r.x + 76, x1: r.x + r.b - 26, y0: r.y + 72, y1: r.y + r.h - 64 };
        g.c2x = function (c) { return g.x0 + c / o.xmax * (g.x1 - g.x0); };
        g.x2c = function (x) { return (x - g.x0) / (g.x1 - g.x0) * o.xmax; };
        g.a2y = function (a) { return g.y1 - a / o.ymax * (g.y1 - g.y0); };
        H.papir(ctx, r.x, r.y, r.b, r.h);
        ctx.save();
        /* Titlen */
        if (o.titelSpm) {
            var bt = H.bredde(ctx, o.titelEfter || "", 18, "700");
            H.spm(ctx, r.x + r.b / 2 - bt / 2 - 10, r.y + 24, 17, 70);
            H.tekst(ctx, o.titelEfter || "", r.x + r.b / 2 + 32, r.y + 24, 18, F.TEKST, "center", "700");
            g.titel = { x: r.x + r.b / 2 - bt / 2 - 45, y: r.y + 10, b: 70, h: 28 };
        } else if (o.titel) H.tekst(ctx, o.titel, r.x + r.b / 2, r.y + 24, 18, F.TEKST, "center", "700");
        /* Gitteret */
        ctx.strokeStyle = "#e4e0d4";
        ctx.lineWidth = 1;
        var dec = o.ytrin < 0.1 ? 2 : 1;
        for (var a = 0; a <= o.ymax + 1e-9; a += o.ytrin) {
            var y = g.a2y(a);
            ctx.beginPath(); ctx.moveTo(g.x0, y); ctx.lineTo(g.x1, y); ctx.stroke();
            H.tekst(ctx, H.k(a, dec), g.x0 - 10, y, 14, F.MAT, "right", "500");
        }
        /* Tallet paa førsteaksen skjules, hvor aflæsningens skilt staar */
        var skiltX = o.aflaes && o.aflaes.f >= 2 && (o.aflaes.spm || o.aflaes.ctekst) ? g.c2x(o.aflaes.c) : null;
        for (var c = 0; c <= o.xmax + 1e-9; c += o.xtrin) {
            var x = g.c2x(c);
            ctx.beginPath(); ctx.moveTo(x, g.y0); ctx.lineTo(x, g.y1); ctx.stroke();
            if (skiltX === null || Math.abs(x - skiltX) > 40) H.tekst(ctx, String(Math.round(c * 10) / 10).replace(".", ","), x, g.y1 + 18, 14, F.MAT, "center", "500");
        }
        ctx.strokeStyle = "#3a4250";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(g.x0, g.y0 - 8); ctx.lineTo(g.x0, g.y1); ctx.lineTo(g.x1 + 6, g.y1); ctx.stroke();
        /* Aksetitlerne: fede og sorte, andenaksens vandret over aksen */
        H.dele(ctx, o.xtitel, (g.x0 + g.x1) / 2, g.y1 + 44, 16, F.TEKST, "center", "700");
        H.tekst(ctx, o.ytitel || "Absorbans", g.x0 - 8, g.y0 - 22, 16, F.TEKST, "left", "700");
        /* Linjen fra regnearket */
        if (o.linje && o.linje.til > 0.001) {
            var l = o.linje, xe = (l.xslut || o.xmax * 0.96) * l.til;
            ctx.save();
            ctx.beginPath();
            ctx.rect(g.x0, g.y0 - 10, g.x1 - g.x0, g.y1 - g.y0 + 10);
            ctx.clip();
            ctx.strokeStyle = F.KURVE;
            ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(g.c2x(0), g.a2y(l.b || 0)); ctx.lineTo(g.c2x(xe), g.a2y((l.b || 0) + l.a * xe)); ctx.stroke();
            ctx.restore();
        }
        /* Aflaesningen: vandret fra andenaksen til linjen, saa lodret ned til førsteaksen */
        if (o.aflaes) {
            var af = o.aflaes, ya = g.a2y(af.A), xc = g.c2x(af.c);
            ctx.save();
            ctx.setLineDash([7, 5]);
            ctx.strokeStyle = "#c0392b";
            ctx.lineWidth = 2.2;
            var f1 = NK.klamp(af.f, 0, 1), f2 = NK.klamp(af.f - 1, 0, 1);
            if (f1 > 0) { ctx.beginPath(); ctx.moveTo(g.x0, ya); ctx.lineTo(g.x0 + (xc - g.x0) * f1, ya); ctx.stroke(); }
            if (f2 > 0) { ctx.beginPath(); ctx.moveTo(xc, ya); ctx.lineTo(xc, ya + (g.y1 - ya) * f2); ctx.stroke(); }
            ctx.restore();
            if (af.Askilt) H.skilt(ctx, "A = " + H.k(af.A, 3), g.x0 + 58, ya - 17, 13, null);
            if (f2 >= 1) {
                if (af.spm) g.cspm = H.spm(ctx, xc, g.y1 + 20, 15, 56);
                else if (af.ctekst) H.skilt(ctx, af.ctekst, xc, g.y1 + 20, 13, "god");
            }
        }
        /* Punkterne */
        (o.punkter || []).forEach(function (p) {
            var s = p.ny === undefined ? 1 : NK.klamp(p.ny, 0, 1);
            if (s <= 0) return;
            var px = g.c2x(p.c), py = g.a2y(p.A), rr = 6.5 * (s < 1 ? 0.6 + 0.9 * Math.sin(s * Math.PI) + 0.4 * s : 1);
            if (s < 1) {
                ctx.strokeStyle = "rgba(180, 42, 74, " + (1 - s) + ")";
                ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(px, py, 8 + 20 * s, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.fillStyle = p.roed ? "#c0392b" : F.PUNKT;
            ctx.beginPath(); ctx.arc(px, py, rr, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
        });
        /* Ligningen fra regnearket */
        if (o.ligning) {
            var lg = o.ligning, lx = lg.x || g.x0 + 20, ly = lg.y || g.y0 + 14;
            if (lg.spm) g.lspm = H.spm(ctx, lx + 60, ly, 16, 120);
            else {
                ctx.save();
                ctx.font = font(16, "700");
                var bl = ctx.measureText(lg.t).width + 20;
                ctx.fillStyle = "rgba(251, 250, 246, 0.92)";
                rundt(ctx, lx - 6, ly - 15, bl, 30, 6);
                ctx.fill();
                ctx.restore();
                H.tekst(ctx, lg.t, lx + 4, ly, 16, F.KURVE, "left", "700");
            }
        }
        /* En knap paa arket (Lineær regression) */
        if (o.knap) {
            var kb = H.bredde(ctx, o.knap.t, 15, "600") + 28, kx = g.x1 - kb, ky = g.y0 - 50;
            ctx.fillStyle = o.knap.over ? "#2c6fb0" : "#1a5a94";
            rundt(ctx, kx, ky, kb, 32, 8);
            ctx.fill();
            H.tekst(ctx, o.knap.t, kx + kb / 2, ky + 16, 15, "#ffffff", "center", "600");
            g.knap = { x: kx, y: ky, b: kb, h: 32 };
        }
        ctx.restore();
        g.inde = function (pt) { return pt.x >= g.x0 - 4 && pt.x <= g.x1 + 4 && pt.y >= g.y0 - 10 && pt.y <= g.y1 + 30; };
        return g;
    };

    NK.Hj = H;
}());
