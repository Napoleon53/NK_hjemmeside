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

    /* ----- Fotoudstyret i foto/ (19. dec. 2026, R27) -----------------------------------------
       Spektrofotometer, kuvette, stativ, draabeflaske, sodavand, flaske, pipette, maalekolbe
       og sproejteflaske er fotos uden den gamle tegning som forlaeg (NK_Undervisning/
       animationsforslag/loeft-19-dec, ret_spektro.py). Glassene er gennemsigtige: vaesken
       tegnes foerst, og glasset laegges ovenpaa. Tallene i displayet og paa etiketterne
       tegnes her. */
    /* ------------------------------------------------- */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["spektro", "kuvette", "stativ", "draabeflaske", "sodavand", "flaske", "pipette", "maalekolbe", "sproejteflaske", "stang", "fod", "klemme"].forEach(H.bil);

    /* Maalt i fotoene (broekdele af billedet) */
    var MAAL = {
        spektro: { b: 1100, h: 433, display: [0.094, 0.305, 0.4585, 0.795], aabning: [0.699, 0.069, 0.8246, 0.1686], skilt: [0.62, 0.5, 0.93, 0.68] },
        kuvette: { b: 260, h: 950, ix0: 0.15, ix1: 0.85, bund: 0.945, top: 0.03 },
        stativ: { b: 972, h: 119, hulBund: 44, S: 129.75, midt: [97.5, 230, 360.5, 489.5, 618, 747.5, 876] },
        draabeflaske: { b: 154, h: 640 },
        sodavand: { b: 300, h: 1141, etiket: [0.02, 0.459, 0.98, 0.748], vTop: 0.3,
                    indre: [[0.27, 0.17], [0.3, 0.215], [0.333, 0.36], [0.36, 0.42], [0.386, 0.447], [0.43, 0.45], [0.93, 0.45], [0.945, 0.42]] },
        flaske: { b: 90, h: 151, ix0: 0.061, ix1: 0.94, bund: 0.909, top: 0.322, fod: 0.983, etiket: [0.053, 0.56, 0.949, 0.795] },
        pipette: { b: 40, h: 262, maerke: 37.85, stilk: 1.8, bobleTop: 101.69, nedreTop: 161.2, spids: 0.9916,
                   indre: [[99.6, 1.7], [103.8, 2.34], [105.8, 3.89], [107.9, 5.62], [110, 7.01], [112.1, 8.04], [114.1, 8.74], [116.2, 9.08], [143.2, 8.91],
                           [147.4, 8.91], [149.4, 8.39], [151.5, 7.53], [153.6, 6.31], [155.7, 4.58], [157.7, 2.94], [159.8, 1.82], [161.9, 1.7]] },
        maalekolbe: { b: 120, h: 260, hals: 6.16, halsTop: 5.2, halsBund: 128.32, maerke: 92.32, bund: 244.26, fod: 255.88,
                      indre: [[130, 8.5], [134.1, 10.3], [138.2, 12.7], [142.3, 15.7], [146.4, 19.2], [150.6, 22.7], [154.7, 26.3], [158.8, 29.8], [162.9, 33],
                              [167, 36.1], [171.1, 38.8], [175.2, 41.4], [179.3, 43.5], [183.4, 45.5], [187.5, 47.2], [191.6, 48.6], [195.7, 49.8], [199.8, 50.9],
                              [203.9, 51.5], [208, 51.8], [212.1, 51.7], [216.2, 51.5], [220.3, 50.9], [224.4, 50.1], [228.5, 48.8], [232.6, 47.2], [236.7, 45.4],
                              [240.8, 43], [244.6, 25.7]] },
        sproejteflaske: { b: 404, h: 520, spids: [0.0149, 0.3564], midt: 0.745 }
    };
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }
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
        var M = MAAL.spektro, h = I.b * M.h / M.b;
        function R(f) { return { x: I.x + f[0] * I.b, y: I.y + f[1] * h, b: (f[2] - f[0]) * I.b, h: (f[3] - f[1]) * h }; }
        return { x: I.x, y: I.y, b: I.b, h: h, aab: R(M.aabning), disp: R(M.display), skilt: R(M.skilt) };
    };
    H.spektro = function (ctx, I, o) {
        var g = H.spektroGeo(I);
        skygge(ctx, g.x + g.b / 2, g.y + g.h - 2, g.b * 0.96);
        H.figur(ctx, "spektro", g.x, g.y, g.b, g.h, function (c, x, y, b, h) {
            c.fillStyle = "#cfd3d8"; rundt(c, x, y + h * 0.12, b, h * 0.88, 10); c.fill();
            c.fillStyle = "#b9bec5"; rundt(c, x + b * 0.6, y, b * 0.36, h * 0.16, 6); c.fill();
            c.fillStyle = "#0b120c"; rundt(c, g.disp.x, g.disp.y, g.disp.b, g.disp.h, 6); c.fill();
        });
        /* Displayet */
        var d = g.disp, gr = "#7ef0a0", px = Math.min(d.h * 0.36, d.b * 0.165);
        H.tekst(ctx, "λ = " + o.lambda + " nm", d.x + d.b * 0.08, d.y + d.h * 0.18, d.h * 0.21, o.lambdaSkift ? "#ffe07a" : "#9fdcb2", "left", "600");
        var at;
        if (o.maaler) at = "A = …";
        else if (o.A === null || o.A === undefined) at = "A = –";
        else at = "A = " + H.k(o.A, 3);
        H.tekst(ctx, at, d.x + d.b * 0.08, d.y + d.h * 0.52, px, o.A === null || o.A === undefined ? "#e6c06a" : gr, "left", "700");
        H.tekst(ctx, o.nul ? "nulstillet" : "ikke nulstillet", d.x + d.b * 0.08, d.y + d.h * 0.84, d.h * 0.175, o.nul ? "#9fdcb2" : "#f09a8a", "left", "600");
        /* Navnet trykt paa kabinettet */
        var s = g.skilt;
        H.tekst(ctx, "Spektrofotometer", s.x + s.b / 2, s.y + s.h / 2, s.b * 0.117, "#3c414c", "center", "600");
        if (o.over) H.over(ctx, g.x - 4, g.y - 4, g.b + 8, g.h + 8);
        return g;
    };

    /* ----- Kuvetten: vaesken tegnes bag figuren ------------------------------------------------
       (cx, y) er midten foroven, h hoejden. v = { farve, niveau (0-1 af indersiden) }. klip: forkanten
       af hullet, kuvetten staar i (det, der er under den, ses ikke) */
    H.kuvette = function (ctx, cx, y, h, v, alfa, klip) {
        var M = MAAL.kuvette, b = h * M.b / M.h, x = cx - b / 2;
        var ix0 = x + M.ix0 * b, ix1 = x + M.ix1 * b, bund = y + M.bund * h, top = y + M.top * h;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (klip !== undefined) { ctx.beginPath(); ctx.rect(x - 20, y - 20, b + 40, klip - y + 20); ctx.clip(); }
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

    /* ----- Stativet til kuvetterne: syv huller med afstanden S. x0 er venstre kant, bund er bordet.
       klip er hullernes forkant. Giver pladsernes midter. */
    H.stativGeo = function (x0, bund, S) {
        var M = MAAL.stativ, k = S / M.S, h = M.h * k;
        return { x0: x0, y: bund - h, b: M.b * k, h: h, S: S, klip: bund - h + (M.hulBund - 3) * k,
                 midt: M.midt.map(function (m) { return x0 + m * k; }) };
    };
    H.stativ = function (ctx, g) {
        skygge(ctx, g.x0 + g.b / 2, g.y + g.h - 2, g.b);
        H.figur(ctx, "stativ", g.x0, g.y, g.b, g.h, reserveKasse);
    };
    /* Laboratoriestativet bag pipetten: stangen ved x, foden fra fx0 til fx1, klemmen i hoejden yk hen til gx */
    H.labstativ = function (ctx, x, top, bund, fx0, fx1, yk, gx) {
        var st = H.bil("stang"), fo = H.bil("fod"), kl = H.bil("klemme");
        if (!H.klar(st) || !H.klar(fo) || !H.klar(kl)) return;
        var fh = (fx1 - fx0) * 32 / 424;
        skygge(ctx, (fx0 + fx1) / 2, bund, fx1 - fx0);
        ctx.drawImage(st, x - 3.5, top, 7, bund - top - fh * 0.5);
        ctx.drawImage(fo, fx0, bund - fh, fx1 - fx0, fh);
        var B = kl.naturalWidth, Hk = kl.naturalHeight, s = 0.15, hb = Hk * s, v = B * 0.235 * s, f = B * 0.375 * s, slut = gx - f * 0.62;
        ctx.drawImage(kl, 0, 0, B * 0.235, Hk, x - v * 0.72, yk - hb / 2, v, hb);
        ctx.drawImage(kl, B * 0.26, 0, B * 0.3, Hk, x + v * 0.28 - 0.5, yk - hb / 2, Math.max(1, slut - x - v * 0.28 + 1), hb);
        ctx.drawImage(kl, B * 0.625, 0, B * 0.375, Hk, slut, yk - hb / 2, f, hb);
    };

    /* ----- Dråbeflasken med et navn under ---------------------------------------------------- */
    H.draabe = function (ctx, cx, bund, h, navn, over) {
        var M = MAAL.draabeflaske, b = h * M.b / M.h, x = cx - b / 2, y = bund - h;
        if (navn) skygge(ctx, cx, bund - 1, b);
        H.figur(ctx, "draabeflaske", x, y, b, h, reserveKasse);
        if (over) H.over(ctx, x - 6, y - 6, b + 12, h + 12);
        return { x: x, y: y, b: b, h: h };
    };

    /* Vaesken i et rundt glas: indre er [y, halv bredde] oppefra og ned, saa fyldes fra top og ned.
       Dybden er lidt moerkere ud mod vaeggen, og overfladen er en tynd, lys oval. */
    function vaeskeI(ctx, cx, indre, top, farve, oval) {
        var n = indre.length, i, bund = indre[n - 1][0], m = 0, ht = null;
        for (i = 0; i < n; i++) {
            m = Math.max(m, indre[i][1]);
            if (ht === null && indre[i][0] >= top) {
                var p = indre[Math.max(0, i - 1)], q = indre[i];
                ht = q[0] === p[0] ? q[1] : p[1] + (q[1] - p[1]) * NK.klamp((top - p[0]) / (q[0] - p[0]), 0, 1);
            }
        }
        if (ht === null) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - ht, top); ctx.lineTo(cx + ht, top);
        for (i = 0; i < n; i++) if (indre[i][0] > top) ctx.lineTo(cx + indre[i][1], indre[i][0]);
        for (i = n - 1; i >= 0; i--) if (indre[i][0] > top) ctx.lineTo(cx - indre[i][1], indre[i][0]);
        ctx.closePath();
        ctx.fillStyle = farve;
        ctx.fill();
        ctx.clip();
        var g = ctx.createLinearGradient(cx - m, 0, cx + m, 0);
        g.addColorStop(0, "rgba(10, 16, 30, 0.35)"); g.addColorStop(0.2, "rgba(10, 16, 30, 0)");
        g.addColorStop(0.8, "rgba(10, 16, 30, 0)"); g.addColorStop(1, "rgba(10, 16, 30, 0.35)");
        ctx.fillStyle = g;
        ctx.fillRect(cx - m, top, m * 2, bund - top);
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.ellipse(cx, top, ht, Math.max(0.8, ht * (oval === undefined ? 0.09 : oval)), 0, 0, Math.PI * 2);
        ctx.fillStyle = farve; ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.28)"; ctx.fill();
        ctx.restore();
    }

    /* ----- Sodavandsflasken ------------------------------------------------------------------ */
    H.sodavand = function (ctx, cx, bund, h, farve, tekst) {
        var M = MAAL.sodavand, b = h * M.b / M.h, x = cx - b / 2, y = bund - h;
        skygge(ctx, cx, bund - 1, b * 0.95);
        vaeskeI(ctx, cx, M.indre.map(function (p) { return [y + p[0] * h, p[1] * b]; }), y + M.vTop * h, farve);
        H.figur(ctx, "sodavand", x, y, b, h, reserveKasse);
        if (tekst) {
            var e = M.etiket;
            H.tekst(ctx, tekst, x + b * (e[0] + e[2]) / 2, y + h * (e[1] + e[3]) / 2 + 1, Math.min(h * (e[3] - e[1]) * 0.6, b * 0.31), F.TEKST, "center", "700");
        }
        return { x: x, y: y, b: b, h: h };
    };

    /* ----- Flasken med stamopløsningen: etiket med to linjer ------------------------------------ */
    H.flaske = function (ctx, cx, bund, h, farve, linjer, niveau, over) {
        var M = MAAL.flaske, b = h * M.b / M.h, x = cx - b / 2, y = bund - h * M.fod;
        var ix0 = x + M.ix0 * b, ix1 = x + M.ix1 * b, yb = y + M.bund * h, yt = y + M.top * h;
        skygge(ctx, cx, bund - 1, b);
        if (farve && niveau > 0) {
            var yv = yb - (yb - yt) * niveau;
            var hb = (ix1 - ix0) / 2, r = h * 0.05;
            vaeskeI(ctx, (ix0 + ix1) / 2, [[yt, hb], [yb - r, hb], [yb - r * 0.3, hb - r * 0.3], [yb, hb - r]], yv, farve, 0.05);
        }
        H.figur(ctx, "flaske", x, y, b, h, reserveKasse);
        var e = M.etiket, ex = x + b * (e[0] + e[2]) / 2, ey0 = y + h * e[1], eh = h * (e[3] - e[1]);
        if (linjer && linjer.length) {
            H.tekst(ctx, linjer[0], ex, ey0 + eh * 0.36, Math.min(eh * 0.4, b * 0.2), F.TEKST, "center", "700");
            if (linjer[1]) H.tekst(ctx, linjer[1], ex, ey0 + eh * 0.74, Math.min(eh * 0.33, b * 0.15), F.TEKST, "center", "600");
        }
        if (over) H.over(ctx, x - 6, y - 6, b + 12, h + 12);
        return { x: x, y: y, b: b, h: h, hals: { x: cx, y: y + h * 0.05 }, yv: farve ? yb - (yb - yt) * niveau : yb };
    };

    /* ----- Fuldpipetten. fyld: 0-1 op til maerket; bred: breddefaktor (en pipette til 15 mL er
       tykkere end en til 5 mL) ------------------------------------------------------------- */
    H.pipetteGeo = function (cx, top, h, bred) {
        var M = MAAL.pipette, k = h / M.h, kx = k * (bred || 1), b = M.b * kx;
        return { cx: cx, x: cx - b / 2, y: top, b: b, h: h, k: k, kx: kx, spids: top + M.spids * h };
    };
    H.pipette = function (ctx, g, fyld, farve, over) {
        var M = MAAL.pipette;
        if (fyld > 0.001 && farve) {
            var f = NK.klamp(fyld, 0, 1.02), s = M.spids * M.h, yy, L;
            if (f <= 0.08) yy = s - (s - M.nedreTop) * (f / 0.08);
            else if (f <= 0.92) yy = M.nedreTop - (M.nedreTop - M.bobleTop) * ((f - 0.08) / 0.84);
            else yy = M.bobleTop - (M.bobleTop - M.maerke) * ((f - 0.92) / 0.08);
            L = [[M.maerke - 4, M.stilk]].concat(M.indre, [[238, M.stilk], [s - 1, 0.9]]).map(function (p) { return [g.y + p[0] * g.k, p[1] * g.kx]; });
            vaeskeI(ctx, g.cx, L, g.y + yy * g.k, farve, 0.12);
        }
        H.figur(ctx, "pipette", g.x, g.y, g.b, g.h, reserveKasse);
        if (over) H.over(ctx, g.x - 8, g.y - 6, g.b + 16, g.h + 12);
    };

    /* ----- Maalekolben -----------------------------------------------------------------------
       Rumfanget fordeles efter glassets indre bredde (en kolbe er rund), saa 5 mL ligger i
       bunden. andel = 1 er op til maerket. */
    var KOLBE = [[MAAL.maalekolbe.halsTop, MAAL.maalekolbe.hals], [MAAL.maalekolbe.halsBund, MAAL.maalekolbe.hals]].concat(MAAL.maalekolbe.indre);
    var profil = null;
    function kolbeProfil() {
        if (profil) return profil;
        var M = MAAL.maalekolbe, sum = 0, ud = [], y, i = KOLBE.length - 1;
        for (y = M.bund; y >= M.maerke; y -= 0.5) {
            while (i > 1 && KOLBE[i - 1][0] > y) i--;
            var p = KOLBE[i - 1], q = KOLBE[i], r = p[1] + (q[1] - p[1]) * NK.klamp((y - p[0]) / (q[0] - p[0]), 0, 1);
            sum += r * r;
            ud.push([y, sum]);
        }
        profil = ud;
        return ud;
    }
    /* y-broekdelen af billedet, hvor vaesken staar, naar andel af rumfanget op til maerket er fyldt */
    H.kolbeNiveau = function (andel) {
        var p = kolbeProfil(), M = MAAL.maalekolbe, maal = NK.klamp(andel, 0, 1) * p[p.length - 1][1];
        for (var i = 0; i < p.length; i++) if (p[i][1] >= maal) return p[i][0] / M.h;
        return M.maerke / M.h;
    };
    H.kolbeGeo = function (cx, bund, h) {
        var M = MAAL.maalekolbe, k = h / M.h, b = M.b * k, y = bund - M.fod * k;
        return { cx: cx, x: cx - b / 2, y: y, b: b, h: h, k: k, hals: { x: cx, y: y }, maerke: y + M.maerke * k };
    };
    H.kolbe = function (ctx, g, andel, farve, tekst, over) {
        var M = MAAL.maalekolbe;
        skygge(ctx, g.cx, g.y + M.fod * g.k, 84 * g.k);
        if (andel > 0.001 && farve) vaeskeI(ctx, g.cx, KOLBE.map(function (p) { return [g.y + p[0] * g.k, p[1] * g.k]; }), g.y + H.kolbeNiveau(andel) * g.h, farve);
        H.figur(ctx, "maalekolbe", g.x, g.y, g.b, g.h, reserveKasse);
        if (tekst) H.tekst(ctx, tekst, g.cx, g.y + g.h * 0.83, Math.max(13, g.h * 0.045), "#1d2433", "center", "700", 0.85);
        if (over) H.over(ctx, g.x - 6, g.y - 6, g.b + 12, g.h + 12);
    };

    /* ----- Sproejteflasken med demineraliseret vand ------------------------------------------ */
    H.sproejte = function (ctx, x, bund, h, over, vip) {
        var M = MAAL.sproejteflaske, b = h * M.b / M.h, y = bund - h;
        if (bund > 0 && over !== "loeftet") skygge(ctx, x + b * M.midt, bund - 1, b * 0.48);
        ctx.save();
        if (vip) {
            var px = x + b * 0.5, py = bund;
            ctx.translate(px, py); ctx.rotate(-vip); ctx.translate(-px, -py);
        }
        H.figur(ctx, "sproejteflaske", x, y, b, h, reserveKasse);
        ctx.restore();
        if (over === true) H.over(ctx, x - 6, y - 6, b + 12, h + 12);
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
