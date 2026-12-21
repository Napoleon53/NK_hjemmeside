/* =====================================================================
   hj.js - det, de fire scener har til faelles: molekylerne, pilene,
   skiltene, arket, ChatGPT-figurerne og koeen af bevaegelser

   Runde T26 (3. dec. 2026): sb2.2 bygget om paa ../faelles/opgavemotor.js.
   Farverne er de samme som i udgaven fra 30. nov.: orange er indgrebet,
   blaat er det, ligevaegten goer (modvirker), og groent er K.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = {};

    H.FARVE = { ORANGE: "#d9730d", ORANGE_M: "#a85405", ORANGE_L: "#fdeedd", BLAA: "#1f6fb5", BLAA_M: "#15508a", BLAA_L: "#e4eff9",
        GROEN: "#0f766e", GROEN_L: "#dcf2ee", PAPIR: "#fbfaf6", KANT: "#d9d4c6", TEKST: "#1d2433", MAT: "#6b6656",
        LYS: "#e9eef4", SVAG: "#aab3bf", GUL: "#f2c53d" };
    var F = H.FARVE;

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;
    H.rundt = rundt;
    H.rig = NK.Opgavemotor.rig;

    H.tekst = function (ctx, t, x, y, px, farve, just, v) {
        ctx.save();
        ctx.font = font(px, v || "500");
        ctx.fillStyle = farve || F.LYS;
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

    /* En lille pille med tekst: "i ligevægt", "indgreb", "modvirker" */
    H.pille = function (ctx, t, x, y, px, bg, fg, kant) {
        ctx.save();
        ctx.font = font(px, "600");
        var b = ctx.measureText(t).width + px * 1.1, h = px * 1.65;
        ctx.fillStyle = bg;
        rundt(ctx, x - b / 2, y - h / 2, b, h, h / 2);
        ctx.fill();
        if (kant) { ctx.strokeStyle = kant; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = fg;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y + 1);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* Et skilt: "[CO] = 0,30 M". spm: gul ramme og "?" */
    H.skilt = function (ctx, t, x, y, px, slags) {
        var bg = "#fbfaf6", fg = F.TEKST, kant = "#cfc9b9";
        if (slags === "ind") { bg = F.ORANGE_L; fg = F.ORANGE_M; kant = F.ORANGE; }
        if (slags === "mod") { bg = F.BLAA_L; fg = F.BLAA_M; kant = F.BLAA; }
        if (slags === "spm") { bg = "#fff8e1"; fg = "#8a6510"; kant = "#e0a91a"; }
        if (slags === "K") { bg = F.GROEN_L; fg = F.GROEN; kant = F.GROEN; }
        ctx.save();
        ctx.font = font(px, "600");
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

    /* Lyst papir i scenen */
    H.papir = function (ctx, x, y, b, h) {
        ctx.save();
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

    /* ----- Atomer og molekyler ------------------------------------------------------
       Kemibogens farver: H hvid, O roed, C graa. Hb er hæmoglobin: moerk
       lilla uden dioxygen og klar roed med dioxygen. */
    var KUGLE = {
        H: ["#ffffff", "#e9eef0", "#a9b6b8", "#7f8c8e"],
        O: ["#ff9a86", "#e5533d", "#a93226", "#7c2219"],
        C: ["#9aa3ae", "#4b5563", "#262d38", "#151a22"],
        S: ["#fff3a6", "#e8c62c", "#a98a10", "#7a630b"],
        Hb: ["#dc9dbb", "#8f3c66", "#5b2041", "#c98bab"],
        HbO2: ["#ff9a8c", "#d8343c", "#8e1622", "#5e0d16"]
    };
    H.KUGLE = KUGLE;
    var R = { H: 5.8, O: 8.6, C: 8.2, S: 9.4, Hb: 10.5, HbO2: 10.5 };
    H.R = R;

    function blandF(a, b, u) {
        var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
        var r = Math.round(((pa >> 16) & 255) * (1 - u) + ((pb >> 16) & 255) * u);
        var g = Math.round(((pa >> 8) & 255) * (1 - u) + ((pb >> 8) & 255) * u);
        var bl = Math.round((pa & 255) * (1 - u) + (pb & 255) * u);
        return "rgb(" + r + "," + g + "," + bl + ")";
    }

    /* Én kugle. Hb kan glide fra moerk til roed (u = 0..1), naar O₂ binder sig. */
    H.kugle = function (ctx, x, y, r, a, alfa, u) {
        var f = KUGLE[a] || KUGLE.C;
        if (a === "Hb" && u) f = KUGLE.Hb.map(function (c, i) { return blandF(c, KUGLE.HbO2[i], u); });
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        var g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(0.45, f[1]);
        g.addColorStop(1, f[2]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = Math.max(0.8, r * 0.09);
        ctx.strokeStyle = f[3];
        ctx.stroke();
        var hb = a === "Hb" || a === "HbO2";
        ctx.font = font(Math.round(r * (a === "H" ? 1.18 : (hb ? 0.82 : 1.02))), "600");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = a === "H" ? "#2b3140" : (a === "S" ? "#3a2f05" : "#ffffff");
        ctx.fillText(hb ? "Hb" : a, x, y + r * 0.06);
        ctx.restore();
    };

    /* Atomernes pladser i hvert molekyle (i enheden k). Raekkefoelgen er den,
       atomerne tegnes i, og den, reaktionsfilmen foelger dem i. */
    var FORM = {
        CO: [["O", -6.6, 0], ["C", 6.6, 0]],
        H2O: [["H", -10, 3.4], ["H", 10, 3.4], ["O", 0, -1.6]],
        CO2: [["O", -13, 0], ["O", 13, 0], ["C", 0, 0]],
        H2: [["H", -5.4, 0], ["H", 5.4, 0]],
        Hb: [["Hb", 0, 0]],
        O2: [["O", -6.2, 0], ["O", 6.2, 0]],
        HbO2: [["O", 15.6, 0], ["O", 3.2, 0], ["Hb", -12, 0]]
    };
    H.FORM = FORM;
    /* Halv bredde og halv hoejde (k = 1), til at stable og ramme molekylerne */
    H.maal = function (slags) {
        var b = 0, h = 0;
        FORM[slags].forEach(function (d) { b = Math.max(b, Math.abs(d[1]) + R[d[0]]); h = Math.max(h, Math.abs(d[2]) + R[d[0]]); });
        return { b: b, h: h };
    };

    H.molekyle = function (ctx, slags, x, y, k, alfa) {
        FORM[slags].forEach(function (d) {
            H.kugle(ctx, x + d[1] * k, y + d[2] * k, R[d[0]] * k, d[0] === "Hb" && slags === "HbO2" ? "HbO2" : d[0], alfa);
        });
    };

    /* ----- Pile ------------------------------------------------------------------------- */
    /* En tyk lodret pil fra y1 til y2 (spidsen ved y2) */
    H.lodretPil = function (ctx, x, y1, y2, farve, b, alfa) {
        var op = y2 < y1 ? 1 : -1, l = Math.abs(y2 - y1);
        if (l < 3) return;
        b = b || 12;
        var hoved = Math.min(l, b * 1.4), hb = b * 1.15;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.beginPath();
        ctx.moveTo(x - b / 2, y1);
        ctx.lineTo(x - b / 2, y2 + op * hoved);
        ctx.lineTo(x - hb, y2 + op * hoved);
        ctx.lineTo(x, y2);
        ctx.lineTo(x + hb, y2 + op * hoved);
        ctx.lineTo(x + b / 2, y2 + op * hoved);
        ctx.lineTo(x + b / 2, y1);
        ctx.closePath();
        ctx.fillStyle = farve;
        ctx.fill();
        ctx.restore();
    };
    /* En tyk vandret pil fra x1 til x2 (spidsen ved x2) */
    H.vandretPil = function (ctx, x1, x2, y, farve, b, alfa) {
        var v = x2 > x1 ? 1 : -1, l = Math.abs(x2 - x1);
        if (l < 3) return;
        b = b || 12;
        var hoved = Math.min(l, b * 1.5), hb = b * 1.15;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.beginPath();
        ctx.moveTo(x1, y - b / 2);
        ctx.lineTo(x2 - v * hoved, y - b / 2);
        ctx.lineTo(x2 - v * hoved, y - hb);
        ctx.lineTo(x2, y);
        ctx.lineTo(x2 - v * hoved, y + hb);
        ctx.lineTo(x2 - v * hoved, y + b / 2);
        ctx.lineTo(x1, y + b / 2);
        ctx.closePath();
        ctx.fillStyle = farve;
        ctx.fill();
        ctx.restore();
    };

    /* En stiplet plads med "?" (R13: kun den naeste, uden navn) */
    H.plads = function (ctx, x, y, b, h) {
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#e0a91a";
        ctx.fillStyle = "rgba(255, 248, 225, 0.92)";
        rundt(ctx, x, y, b, h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#8a6510";
        ctx.font = font(Math.min(24, h * 0.62), "600");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", x + b / 2, y + h / 2 + 1);
        ctx.restore();
    };

    /* ----- Arket (HTML i laget) --------------------------------------------------------- */
    H.Ark = function (lag, x, y, b, kl) {
        this.e = document.createElement("div");
        this.e.className = "om-ark" + (kl ? " " + kl : "");
        this.e.style.left = x + "px";
        this.e.style.top = y + "px";
        this.e.style.width = b + "px";
        lag.appendChild(this.e);
        this.sidst = null;
        this.e.hidden = true;
    };
    H.Ark.prototype.saet = function (h) {
        if (h === this.sidst) return;
        this.sidst = h;
        this.e.innerHTML = h;
        this.e.hidden = !h;
    };
    H.Ark.prototype.find = function (id) { return this.e.querySelector('[data-id="' + id + '"]'); };

    /* ----- Tal ------------------------------------------------------------------------- */
    /* 0,30 / 9,0 / 180: komma og et passende antal cifre */
    H.tal = function (v, d) {
        if (d === undefined) d = Math.abs(v) >= 100 ? 0 : (Math.abs(v) >= 1 ? 1 : 2);
        return v.toFixed(d).replace(".", ",");
    };

    /* ----- Koeen af bevaegelser ------------------------------------------------------- */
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

    H.inden = function (pt, s, luft) {
        luft = luft || 0;
        return !!s && pt.x >= s.x - luft && pt.x <= s.x + s.b + luft && pt.y >= s.y - luft && pt.y <= s.y + s.h + luft;
    };

    /* Det trin, kortet staar ved (null i fri leg) */
    H.trin = function (sim) { return sim.motor && sim.motor.trin ? sim.motor.trin() : null; };

    /* ----- Fotos i foto/ (19. dec. 2026, R27) ---------------------------------------------
       Gaskammer, gasflaske, filter med hane, blodkar, lunger, muskel og bjerg er fotos uden de
       gamle tegninger som forlaeg (NK_Undervisning/animationsforslag/loeft-19-dec, ret_indgreb_b.py).
       Hentes alle med det samme; tegnefunktionerne tegner en enkel reserve, indtil fotoet er klar. */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["beholder", "beholder_lille", "gasflaske", "hane", "lunger", "muskel", "blodkar", "bjerg"].forEach(H.bil);

    /* Et billede i en kasse; hvis det ikke er hentet, tegnes reserve(ctx) */
    H.figur = function (ctx, navn, x, y, b, h, reserve, alfa) {
        var im = H.bil(navn);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (H.klar(im)) ctx.drawImage(im, x, y, b, h);
        else if (reserve) reserve(ctx, x, y, b, h);
        ctx.restore();
    };

    H.skygge = function (ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); };
    /* Et tyndt staalroer gennem punkterne */
    H.roer = function (ctx, pk) {
        ctx.save();
        ctx.lineCap = "butt"; ctx.lineJoin = "round";
        [["#59616b", 8, 0], ["#aab2bb", 5, -0.5], ["#f1f4f7", 1.5, -1.6]].forEach(function (l) {
            ctx.strokeStyle = l[0]; ctx.lineWidth = l[1];
            ctx.beginPath();
            pk.forEach(function (p, i) { ctx[i ? "lineTo" : "moveTo"](p.x + l[2], p.y + l[2]); });
            ctx.stroke();
        });
        ctx.restore();
    };

    NK.Hj = H;
}());
