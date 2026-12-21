/* =====================================================================
   hj.js - det, de fire scener har til faelles (runde T31, 6. dec. 2026)

   sb8.4 bygget om paa ../faelles/opgavemotor.js. Grundstykkerne (skrift,
   papir, skilte, "?"-felter, koeen af bevaegelser og arket med
   regnestykkerne) er sb5.3's hj.js. Nyt her:

     * H.formel: tekst med saenket (_F) og haevet (^+) skrift i laerredet
     * H.kugle: bogens kugler. Laegemidlet orange (b8-fordeling-octanol),
       den uladede form graa og ionen blaa (B⁻) eller roed (S⁺) med gloed
       (b8-membran og b8-syre-base-former), formlen inde i kuglen (R22)
     * H.Graf: log D som funktion af pH (bogens b8-logd-kurve og
       b8-logd-syre-base) med kroppens tre steder som stiplede linjer
       (b8-opg-4-kurve) og pH-skyderen paa pH-aksen
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = {};

    H.FARVE = { PAPIR: "#fbfaf6", KANT: "#d9d4c6", TEKST: "#1d2433", MAT: "#4f5868", SVAG: "#8a93a0",
        GUL: "#f2c53d", GUL_M: "#8a6510", GROEN: "#1f7a4d", ROED: "#b4232a", LINJE: "#e6e1d3",
        OCT: "#8a6a12", VAND: "#1f5f99", SYRE: "#b33a2a", BASE: "#2457c5", PUNKT: "#13756b" };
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

    /* ----- Tekst med saenket og haevet skrift: "K_F", "S^+", "B^-", "log _P_" (kursiv) --------
       _x saenker ét tegn, ^x haever ét tegn, og *ord* er kursiv. "-" i haevet skrift er "−". */
    function dele(s) {
        var ud = [], i = 0, kursiv = false;
        while (i < s.length) {
            var c = s.charAt(i);
            if (c === "*") { kursiv = !kursiv; i++; continue; }
            if ((c === "_" || c === "^") && i + 1 < s.length) {
                ud.push({ t: s.charAt(i + 1).replace("-", "−"), sub: c === "_", sup: c === "^", kursiv: kursiv });
                i += 2;
            } else { ud.push({ t: c, kursiv: kursiv }); i++; }
        }
        return ud;
    }
    function maalDele(ctx, d, px, v) {
        var b = 0;
        d.forEach(function (del) {
            ctx.font = (del.kursiv ? "italic " : "") + font(del.sub || del.sup ? px * 0.68 : px, v);
            del.w = ctx.measureText(del.t).width;
            del.x = b;
            b += del.w;
        });
        return b;
    }
    H.formelBredde = function (ctx, s, px, v) {
        ctx.save();
        var b = maalDele(ctx, dele(s), px, v || "600");
        ctx.restore();
        return b;
    };
    H.formel = function (ctx, s, x, y, px, farve, just, v, alfa) {
        var d = dele(s);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        var b = maalDele(ctx, d, px, v || "600");
        var x0 = just === "left" ? x : (just === "right" ? x - b : x - b / 2);
        ctx.fillStyle = farve || F.TEKST;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        d.forEach(function (del) {
            ctx.font = (del.kursiv ? "italic " : "") + font(del.sub || del.sup ? px * 0.68 : px, v || "600");
            var dy = del.sub ? px * 0.3 : (del.sup ? -px * 0.36 : 0);
            ctx.fillText(del.t, x0 + del.x, y + dy);
        });
        ctx.restore();
        return { x: x0, b: b };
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

    /* Et skilt: slags "spm" giver gul ramme, "god" groen, "moerk" et moerkt skilt paa bordet.
       Teksten maa have saenket og haevet skrift (H.formel). */
    H.skilt = function (ctx, t, x, y, px, slags, alfa, v) {
        var bg = "#fbfaf6", fg = F.TEKST, kant = "#cfc9b9";
        if (slags === "spm") { bg = "#fff8e1"; fg = F.GUL_M; kant = "#e0a91a"; }
        if (slags === "god") { bg = "#e3f3ea"; fg = "#1f4d35"; kant = "#2b7d51"; }
        if (slags === "moerk") { bg = "#2a3342"; fg = "#ffffff"; kant = "#475163"; }
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        var tb = H.formelBredde(ctx, t, px, v || "600");
        var b = Math.max(px * 2.2, tb + px * 1.0), h = px * 1.7;
        ctx.fillStyle = bg;
        rundt(ctx, x - b / 2, y - h / 2, b, h, 7);
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.lineWidth = slags === "spm" ? 3 : 1.5;
        ctx.stroke();
        ctx.restore();
        H.formel(ctx, t, x, y + 1, px, fg, "center", v || "600", alfa);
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

    /* En tynd gul kant om det, eleven skal taelle i (R6) */
    H.gulKant = function (ctx, x, y, b, h, r) {
        ctx.save();
        ctx.strokeStyle = "#f2c53d";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        rundt(ctx, x, y, b, h, r || 8);
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Koeen af bevaegelser (som sb5.3) ------------------------------------------ */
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

    /* Tal med komma og et bestemt antal decimaler: H.k(1.2, 1) -> "1,2", og minus som − */
    H.k = function (v, d) {
        var s = Math.abs(v) < Math.pow(10, -d) / 2 ? (0).toFixed(d) : v.toFixed(d);
        return s.replace(".", ",").replace("-", "−");
    };

    /* ----- Arket med regnestykkerne (sb5.3's H.Ark) ------------------------------- */
    H.Ark = function (lag, x, y, b) {
        this.e = document.createElement("div");
        this.e.className = "om-ark sb84-ark";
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
       Slagsene: c (koncentration), k (K_F og D), l (log P og log D), p (pH og pKₛ) */
    H.tal = function (kl, tekst, spm, id) {
        return '<span class="om-tal ' + kl + (spm ? " spm" : "") + '"' + (id ? ' data-id="' + id + '"' : "") + ">" + (spm ? "?" : tekst) + "</span>";
    };
    H.linje = function (navn, regn, id) {
        return '<div class="om-linje"' + (id ? ' data-id="' + id + '"' : "") + '><span class="om-navn">' + H.rig(navn) + "</span>" +
            [].concat(regn).map(function (r) { return '<span class="om-regn">' + r + "</span>"; }).join("") + "</div>";
    };
    H.broek = function (a, b) { return '<span class="om-broek"><span>' + a + "</span><span>" + b + "</span></span>"; };
    H.i = function (s) { return "<i>" + s + "</i>"; };
    /* Formlerne paa arket */
    H.KF = "<i>K</i><sub>F</sub>";
    H.logP = "log <i>P</i>";
    H.logD = "log <i>D</i>";
    H.pKs = "p<i>K</i><sub>s</sub>";
    H.pot = function (grund, eks) { return grund + "<sup>" + eks + "</sup>"; };

    /* ----- Fotoudstyret i foto/ (19. dec. 2026, R27) ------------------------------------------------- */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };

    /* ----- Kuglerne -------------------------------------------------------------------- */
    var KUGLE = {
        laeg: { lys: "#ffd9a0", midt: "#ef9733", moerk: "#b35d12", kant: "#8a4a10", tekst: "#3a1d04" },
        uladet: { lys: "#ffffff", midt: "#e6e9ee", moerk: "#aab3be", kant: "#6b7683", tekst: "#1d2433" },
        neg: { lys: "#a9c9ff", midt: "#4a86e3", moerk: "#2152a8", kant: "#173d82", tekst: "#ffffff", gloed: "74, 134, 227" },
        pos: { lys: "#ffb3a8", midt: "#d9574a", moerk: "#9e2a1e", kant: "#7a1f16", tekst: "#ffffff", gloed: "217, 87, 74" }
    };
    /* Formen paa en kugle: "S" og "B" er uladede, "B^-" negativ og "S^+" positiv. "X" er laegemidlet */
    H.slags = function (form) { return form === "X" ? "laeg" : (form === "B^-" ? "neg" : (form === "S^+" ? "pos" : "uladet")); };
    H.kugle = function (ctx, x, y, r, form, alfa) {
        var k = KUGLE[H.slags(form)], a = alfa === undefined ? 1 : alfa;
        if (a < 0.01) return;
        ctx.save();
        ctx.globalAlpha *= a;
        if (k.gloed) {
            var gl = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.7);
            gl.addColorStop(0, "rgba(" + k.gloed + ", 0.34)");
            gl.addColorStop(1, "rgba(" + k.gloed + ", 0)");
            ctx.fillStyle = gl;
            ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, Math.PI * 2); ctx.fill();
        }
        var g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
        g.addColorStop(0, k.lys);
        g.addColorStop(0.55, k.midt);
        g.addColorStop(1, k.moerk);
        ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
        ctx.shadowBlur = r * 0.35;
        ctx.shadowOffsetY = r * 0.1;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = k.kant;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
        if (form !== "X") {
            var fs = r * 1.15, b = H.formelBredde(ctx, form, fs, "700");
            if (b > r * 1.6) fs *= r * 1.6 / b;
            H.formel(ctx, form, x, y + 0.5, fs, k.tekst, "center", "700", a);
        }
    };

    /* =====================================================================
       H.Graf: log D som funktion af pH paa et lyst papir (bogens
       b8-logd-kurve). o = { x, y, b, h } er papiret. Akserne: pH 0-14 og
       log D fra −5 til 3. Under pH-aksen staar pH-skyderen.
       ===================================================================== */
    H.Graf = function (o) {
        this.px = o.x; this.py = o.y; this.pb = o.b; this.ph = o.h;
        this.x0 = o.x + 64; this.x1 = o.x + o.b - 46;
        this.y0 = o.y + (o.top || 50); this.y1 = o.y + o.h - (o.bund || 86);
        this.ymin = -5; this.ymax = o.ymax || 3;
        this.skDy = o.skyder || 48;
    };
    var G = H.Graf.prototype;
    G.X = function (pH) { return this.x0 + (this.x1 - this.x0) * pH / 14; };
    G.Y = function (v) { return this.y1 - (this.y1 - this.y0) * (v - this.ymin) / (this.ymax - this.ymin); };
    G.pH = function (x) { return NK.klamp((x - this.x0) / (this.x1 - this.x0) * 14, 0, 14); };

    G.papir = function (ctx) {
        var mig = this, v, p;
        H.papir(ctx, this.px, this.py, this.pb, this.ph);
        ctx.save();
        ctx.strokeStyle = F.LINJE;
        ctx.lineWidth = 1;
        for (v = this.ymin; v <= this.ymax; v++) { ctx.beginPath(); ctx.moveTo(this.x0, this.Y(v)); ctx.lineTo(this.x1, this.Y(v)); ctx.stroke(); }
        for (p = 0; p <= 14; p += 2) { ctx.beginPath(); ctx.moveTo(this.X(p), this.y0); ctx.lineTo(this.X(p), this.y1); ctx.stroke(); }
        /* log D = 0 og akserne */
        ctx.strokeStyle = "#7d8592";
        ctx.lineWidth = 1.4;
        if (this.ymin <= 0 && this.ymax >= 0) { ctx.beginPath(); ctx.moveTo(this.x0, this.Y(0)); ctx.lineTo(this.x1, this.Y(0)); ctx.stroke(); }
        ctx.strokeStyle = F.TEKST;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(this.x0, this.y0 - 6); ctx.lineTo(this.x0, this.y1); ctx.lineTo(this.x1 + 6, this.y1); ctx.stroke();
        ctx.restore();
        for (v = this.ymin; v <= this.ymax; v++) H.tekst(ctx, v < 0 ? "−" + (-v) : String(v), this.x0 - 10, this.Y(v), 15, F.TEKST, "right", "500");
        for (p = 0; p <= 14; p += 2) H.tekst(ctx, String(p), this.X(p), this.y1 + 16, 15, F.TEKST, "center", "500");
        /* Aksetitlerne: fede og sorte, log D vandret over aksen (bogens figurer) */
        H.formel(ctx, "log *D*", this.x0 - 8, this.y0 - 26, 17, F.TEKST, "center", "700");
        H.tekst(ctx, "pH", this.x1 + 16, this.y1 + 16, 16, F.TEKST, "left", "700");
        void mig;
    };

    /* Kurven for fn(pH) fra pH a til b */
    G.kurve = function (ctx, fn, a, b, farve, bredde, alfa, stiplet) {
        if (b <= a) return;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (stiplet) ctx.setLineDash([9, 7]);
        ctx.beginPath();
        ctx.rect(this.x0, this.y0 - 4, this.x1 - this.x0 + 2, this.y1 - this.y0 + 4);
        ctx.clip();
        ctx.strokeStyle = farve;
        ctx.lineWidth = bredde || 3.5;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        var forrige = null;
        for (var p = a; p <= b + 1e-9; p += 0.05) {
            var v = fn(Math.min(p, b));
            if (v < this.ymin - 0.3) { if (forrige !== null) { ctx.lineTo(this.X(p), this.Y(this.ymin - 0.3)); forrige = null; } continue; }
            if (forrige === null) ctx.moveTo(this.X(p), this.Y(v)); else ctx.lineTo(this.X(p), this.Y(v));
            forrige = v;
        }
        ctx.stroke();
        ctx.restore();
    };

    /* Et punkt paa kurven (bogens groenne prik) */
    G.punkt = function (ctx, pH, v, farve, r) {
        var x = this.X(pH), y = this.Y(v);
        r = r || 8;
        ctx.save();
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
        g.addColorStop(0, "#7fd6c8");
        g.addColorStop(1, farve || F.PUNKT);
        ctx.fillStyle = g;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        return { x: x, y: y };
    };

    /* En lodret stiplet linje ved pH med et navn foroven: kroppens steder */
    G.sted = function (ctx, pH, navn, fremhaev, alfa, dx) {
        var x = this.X(pH);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.strokeStyle = fremhaev ? "#13756b" : "#8a93a0";
        ctx.lineWidth = fremhaev ? 2 : 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(x, this.y0); ctx.lineTo(x, this.y1); ctx.stroke();
        ctx.restore();
        return H.skilt(ctx, navn, x + (dx || 0), this.y0 - 22, 14, fremhaev ? "god" : null, alfa);
    };

    /* pH-skyderen: et spor under pH-aksen og en knap ved pH */
    G.skyderY = function () { return this.y1 + this.skDy; };
    /* Sporet, der kan gribes (hele sporet: et klik flytter knappen derhen) */
    G.spor = function () { return { x: this.x0 - 16, y: this.skyderY() - 20, b: this.x1 - this.x0 + 32, h: 40 }; };
    G.skyder = function (ctx, pH, opt) {
        opt = opt || {};
        var y = this.skyderY(), x = this.X(pH);
        ctx.save();
        var g = ctx.createLinearGradient(this.x0, 0, this.x1, 0);
        ["#d6453d", "#e8833a", "#e9c23a", "#7cbf4a", "#3fae8f", "#3d7fd1", "#6a4fc4"].forEach(function (f, i, l) { g.addColorStop(i / (l.length - 1), f); });
        ctx.fillStyle = g;
        rundt(ctx, this.x0, y - 5, this.x1 - this.x0, 10, 5);
        ctx.fill();
        /* Det stykke, kurven er tegnet paa */
        if (opt.fra !== undefined && opt.til > opt.fra) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
            rundt(ctx, this.X(opt.fra), y - 2, this.X(opt.til) - this.X(opt.fra), 4, 2);
            ctx.fill();
        }
        /* Den lodrette linje fra knappen op gennem grafen */
        ctx.strokeStyle = "rgba(29, 36, 51, 0.35)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(x, this.y0); ctx.lineTo(x, this.y1); ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = F.TEKST;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        H.skilt(ctx, "pH " + H.k(pH, 1), x, y + 27, 14, "moerk");
        return { x: x - 18, y: y - 18, b: 36, h: 36 };
    };

    NK.Hj = H;
}());
