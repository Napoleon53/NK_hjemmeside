/* =====================================================================
   hj.js - det, de fire scener har til faelles

   Runde T28 (5. dec. 2026): sb5.1 bygget om paa ../faelles/opgavemotor.js
   (moensteret er sb4.4's hj.js). Her staar skrift, papir, skilte, koeen af
   bevaegelser, ChatGPT-figurerne (R27) og de tegninger, der gaar igen:

     * straalerne: hvidt lys som seks farvede straaler (bogens figur
       lys-absorption i B5.1)
     * skalaen med det synlige lys (bogens figur lys-spektrum)
     * farvecirklen (bogens figur farvecirkel: roed oeverst, bølgelængderne
       inde i ringen, samme pladser som i bogen)
     * bjaelken "Absorberer mest ved" (bogens figur konjugering)
     * spektret: absorbansen som funktion af bølgelængden (B5.2)
     * glassene med vaesken tegnet bag figuren
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt, Fa = NK.Farve;
    var H = {};

    H.FARVE = { PAPIR: "#fbfaf6", KANT: "#d9d4c6", TEKST: "#1d2433", MAT: "#4f5868", SVAG: "#8a93a0",
        GUL: "#f2c53d", GUL_M: "#8a6510", TEAL: "#0f8a6a", GROEN: "#1f7a4d", ROED: "#b4232a", LINJE: "#cfc9b9" };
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

    /* Et skilt: slags "spm" giver gul ramme, "god" groen */
    H.skilt = function (ctx, t, x, y, px, slags, alfa, v) {
        var bg = "#fbfaf6", fg = F.TEKST, kant = "#cfc9b9";
        if (slags === "spm") { bg = "#fff8e1"; fg = F.GUL_M; kant = "#e0a91a"; }
        if (slags === "god") { bg = "#e3f3ea"; fg = "#1f4d35"; kant = "#2b7d51"; }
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

    /* "λmax" med max sænket (bogens λ~max~) og teksten efter. slags "god" giver et groent skilt.
       just "left": x er venstre kant. */
    H.lmax = function (ctx, efter, x, y, px, slags, just) {
        ctx.save();
        var bL = H.bredde(ctx, "λ", px, "700"), bM = H.bredde(ctx, "max", px * 0.68, "600"), bE = H.bredde(ctx, efter, px, "700");
        var b = bL + bM + bE, pad = slags ? px * 0.5 : 0;
        var x0 = just === "left" ? x + pad : x - b / 2;
        if (slags) {
            ctx.fillStyle = "#e3f3ea";
            rundt(ctx, x0 - pad, y - px * 0.85, b + 2 * pad, px * 1.7, 7);
            ctx.fill();
            ctx.strokeStyle = "#2b7d51";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
        var fg = slags ? "#1f4d35" : F.TEKST;
        H.tekst(ctx, "λ", x0, y + 1, px, fg, "left", "700");
        H.tekst(ctx, "max", x0 + bL + 1, y + px * 0.32, px * 0.68, fg, "left", "600");
        H.tekst(ctx, efter, x0 + bL + bM + 2, y + 1, px, fg, "left", "700");
        ctx.restore();
        return { x: x0 - pad, y: y - px * 0.85, b: b + 2 * pad, h: px * 1.7 };
    };

    /* En pil fra (x1, y1) til (x2, y2) */
    H.pil = function (ctx, x1, y1, x2, y2, farve, tyk, alfa) {
        var v = Math.atan2(y2 - y1, x2 - x1), sp = 13 + (tyk || 2.4);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.strokeStyle = ctx.fillStyle = farve || F.TEKST;
        ctx.lineWidth = tyk || 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2 - Math.cos(v) * sp * 0.8, y2 - Math.sin(v) * sp * 0.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - Math.cos(v - 0.42) * sp, y2 - Math.sin(v - 0.42) * sp);
        ctx.lineTo(x2 - Math.cos(v + 0.42) * sp, y2 - Math.sin(v + 0.42) * sp);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };

    /* ----- Koeen af bevaegelser (som sb4.4) ------------------------------------------ */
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
        return !!s && pt.x >= s.x - luft && pt.x <= s.x + s.b + luft && pt.y >= s.y - luft && pt.y <= s.y + s.h + luft;
    };
    H.trin = function (sim) { return sim.motor && sim.motor.trin ? sim.motor.trin() : null; };
    H.fri = function (sim) { return !!sim.motor && sim.motor.erFri && sim.motor.erFri(); };

    /* ----- Fotos i foto/ (19. dec. 2026, R27) ---------------------------------------------
       Lommelygte, prisme, drikkeglas, baegerglas, kuvette, lampehus, detektor, oeje, tomat,
       stativ og hylde er fotos uden de gamle tegninger som forlaeg (NK_Undervisning/
       animationsforslag/loeft-19-dec, ret_absorption.py). Glassene er gennemsigtige; vaesken og
       lyset tegnes her. Tegnefunktionerne tegner en enkel reserve, indtil fotoet er hentet. */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["lommelygte", "prisme", "drikkeglas", "tomat", "baegerglas", "lampe", "detektor", "kuvette", "oeje", "stang", "fod", "hylde"].forEach(H.bil);

    /* Maalt i fotoene (andel af billedets bredde og hoejde): vaeggenes inderside foroven (ix0, ix1)
       og ved bunden (bx0, bx1, hvis glasset er smallere forneden), bunden inderst (bund), kanten
       foroven (top) og hvor buet bunden og overfladen er (oval) */
    var MAAL = {
        drikkeglas: { b: 420, h: 1057, ix0: 0.06, ix1: 0.94, bx0: 0.115, bx1: 0.885, bund: 0.862, top: 0.02, oval: 0.035 },
        baegerglas: { b: 620, h: 856, ix0: 0.118, ix1: 0.955, bund: 0.928, top: 0.06, oval: 0.028 },
        lommelygte: { b: 900, h: 205 },
        prisme: { b: 700, h: 607 },
        tomat: { b: 500, h: 508 },
        oeje: { b: 480, h: 294 },
        lampe: { b: 560, h: 449, ly: 0.485 },
        detektor: { b: 400, h: 518, sy: 0.448 },
        kuvette: { b: 260, h: 950, ix0: 0.15, ix1: 0.85, bund: 0.945, top: 0.03 }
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
    /* Hylden under noget, der staar frit: y er braettets overkant */
    H.hylde = function (ctx, cx, y, w) {
        var im = H.bil("hylde"), s = 0.36;
        if (!H.klar(im)) return;
        var hb = w / 2 / s, ih = im.naturalHeight;
        ctx.drawImage(im, 0, 0, hb, ih, cx - w / 2, y, w / 2 + 0.5, ih * s);
        ctx.drawImage(im, im.naturalWidth - hb, 0, hb, ih, cx, y, w / 2, ih * s);
    };
    /* Et stativ bag en ting: stangen ved x fra y0 ned til foden paa bordet ved y1 */
    H.stativ = function (ctx, x, y0, y1, b) {
        var st = H.bil("stang"), fo = H.bil("fod");
        if (!H.klar(st) || !H.klar(fo)) return;
        var hf = b * fo.naturalHeight / fo.naturalWidth;
        if (NK.Fotorum) NK.Fotorum.skygge(ctx, x + b * 0.36, y1, b);
        ctx.drawImage(st, x - 5, y0, 10, y1 - hf * 0.7 - y0);
        ctx.drawImage(fo, x - b * 0.13, y1 - hf, b, hf);
    };
    function reserveKasse(ctx, x, y, b, h) {
        ctx.strokeStyle = "rgba(220, 230, 235, 0.6)";
        ctx.lineWidth = 2;
        rundt(ctx, x, y, b, h, 6);
        ctx.stroke();
    }

    /* Et glas med vaeske. Hoejden h bestemmer bredden. v = { farve (css), alfa,
       niveau (0-1 af indersiden), lag: [{ fra, til, farve }] (fra bunden, 0-1),
       spm (true: graa vaeske med "?") }. Giver indersiden og glassets kasse. */
    H.glas = function (ctx, navn, cx, y, h, v, alfa) {
        var M = MAAL[navn], b = h * M.b / M.h, x = cx - b / 2;
        var ix0 = x + M.ix0 * b, ix1 = x + M.ix1 * b, bund = y + M.bund * h, top = y + M.top * h;
        var ind = { x0: ix0, x1: ix1, top: top, bund: bund, x: x, y: y, b: b, h: h };
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (NK.Fotorum && alfa === undefined) NK.Fotorum.skygge(ctx, (ix0 + ix1) / 2, y + h - 1, (ix1 - ix0) * 1.2);
        if (v && (v.niveau || 0) > 0) {
            var hv = (bund - top) * v.niveau, yv = bund - hv, ov = (M.oval || 0) * b * 1.4, bx0 = M.bx0 ? x + M.bx0 * b : ix0, bx1 = M.bx1 ? x + M.bx1 * b : ix1;
            /* Vaeggen ved overfladen (drikkeglasset er smallere forneden) */
            var vx0 = bx0 + (ix0 - bx0) * v.niveau, vx1 = bx1 + (ix1 - bx1) * v.niveau, mx = (vx0 + vx1) / 2;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(vx0, yv); ctx.lineTo(vx1, yv); ctx.lineTo(bx1, bund);
            if (ov) ctx.ellipse((bx0 + bx1) / 2, bund, (bx1 - bx0) / 2, ov, 0, 0, Math.PI); else ctx.lineTo(bx0, bund);
            ctx.closePath();
            ctx.globalAlpha *= v.alfa === undefined ? 0.85 : v.alfa;
            ctx.fillStyle = v.spm ? "#9aa3ad" : (v.farve || "rgba(220, 235, 245, 0.35)");
            ctx.fill();
            ctx.clip();
            /* Dybden: lidt moerkere ud mod vaeggen */
            var gs = ctx.createLinearGradient(vx0, 0, vx1, 0);
            gs.addColorStop(0, "rgba(10, 16, 30, 0.35)"); gs.addColorStop(0.16, "rgba(10, 16, 30, 0)");
            gs.addColorStop(0.84, "rgba(10, 16, 30, 0)"); gs.addColorStop(1, "rgba(10, 16, 30, 0.35)");
            ctx.fillStyle = gs;
            ctx.fillRect(vx0, yv, vx1 - vx0, bund - yv + ov);
            ctx.restore();
            /* Overfladen */
            ctx.save();
            if (ov) {
                ctx.beginPath(); ctx.ellipse(mx, yv, (vx1 - vx0) / 2, ov, 0, 0, Math.PI * 2);
                ctx.fillStyle = v.spm ? "#9aa3ad" : (v.farve || "rgba(220, 235, 245, 0.35)"); ctx.fill();
                ctx.fillStyle = "rgba(255, 255, 255, 0.22)"; ctx.fill();
                ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"; ctx.lineWidth = 1.2; ctx.stroke();
            } else { ctx.fillStyle = "rgba(255, 255, 255, 0.6)"; ctx.fillRect(vx0, yv, vx1 - vx0, 1.6); }
            ctx.restore();
            ind.yv = yv;
        }
        H.figur(ctx, navn, x, y, b, h, reserveKasse);
        if (v && v.spm && (v.niveau || 0) > 0) H.spm(ctx, cx, (ind.yv + bund) / 2, Math.min(30, b * 0.3));
        ctx.restore();
        return ind;
    };

    /* ----- Lyset: bølgelængder, farver og straalerne ---------------------------------------
       De seks straaler i bogens figur lys-absorption. l er en bølgelængde midt i farven
       paa bogens skala (lys-spektrum: violet 400-450, blåt 450-495, grønt 495-570,
       gult 570-590, orange 590-620, rødt 620-700 nm). */
    H.STRAALER = [
        { id: "violet", ord: "violet", l: 425, css: "#7b2fe0" },
        { id: "blaa", ord: "blåt", l: 470, css: "#2f6ff0" },
        { id: "groen", ord: "grønt", l: 530, css: "#22b84c" },
        { id: "gul", ord: "gult", l: 580, css: "#e9d21a" },
        { id: "orange", ord: "orange", l: 605, css: "#f28a1c" },
        { id: "roed", ord: "rødt", l: 655, css: "#e8262a" }
    ];
    H.OMRAADER = [
        { ord: "violet", fra: 400, til: 450 }, { ord: "blåt", fra: 450, til: 495 }, { ord: "grønt", fra: 495, til: 570 },
        { ord: "gult", fra: 570, til: 590 }, { ord: "orange", fra: 590, til: 620 }, { ord: "rødt", fra: 620, til: 700 }
    ];
    H.lysOrd = function (l) {
        if (l < 400) return "ultraviolet";
        if (l > 700) return "infrarødt";
        for (var i = 0; i < H.OMRAADER.length; i++) if (l < H.OMRAADER[i].til) return H.OMRAADER[i].ord;
        return "rødt";
    };
    H.lysCss = function (l, alfa) { return Fa.css(Fa.lys(l), alfa); };

    /* En straale fra (x1, y1) til (x2, y2) med en svag glorie */
    H.straale = function (ctx, x1, y1, x2, y2, css, alfa, bred) {
        if (alfa !== undefined && alfa <= 0.002) return;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.lineCap = "round";
        ctx.strokeStyle = css;
        ctx.globalAlpha *= 0.25;
        ctx.lineWidth = (bred || 4.5) + 5;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.globalAlpha /= 0.25;
        ctx.lineWidth = bred || 4.5;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
    };
    /* En straale, der forsvinder gradvis mellem x1 og x2 (absorberes i glasset) */
    H.straaleUd = function (ctx, x1, y, x2, css, alfa, bred) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        var g = ctx.createLinearGradient(x1, 0, x2, 0);
        g.addColorStop(0, css);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.strokeStyle = g;
        ctx.lineCap = "butt";
        ctx.lineWidth = bred || 4.5;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
        ctx.restore();
    };

    /* ----- Skalaen med det synlige lys (bogens figur lys-spektrum) -------------------------
       r = { x, y, b }: hele skalaen fra ultraviolet til infrarødt. Den synlige del er 400-700 nm.
       o = { uv: tekst i det ultraviolette felt, ir: tekst i det infrarøde, titel } */
    H.strip = function (ctx, r, o) {
        o = o || {};
        var kasse = 78, x0 = r.x + kasse, x1 = r.x + r.b - kasse, hb = 34, y = r.y;
        var g = { x0: x0, x1: x1, y0: y, y1: y + hb };
        g.l2x = function (l) {
            if (l < 400) return r.x + kasse * (l - 300) / 100;
            if (l > 700) return x1 + kasse * (l - 700) / 100;
            return x0 + (l - 400) / 300 * (x1 - x0);
        };
        ctx.save();
        if (o.alfa !== undefined) ctx.globalAlpha *= o.alfa;
        /* Ultraviolet og infrarødt: graa felter */
        ctx.fillStyle = "#e6e9ee";
        ctx.fillRect(r.x, y, kasse, hb);
        ctx.fillRect(x1, y, kasse, hb);
        for (var px = x0; px < x1; px++) {
            ctx.fillStyle = H.lysCss(400 + (px - x0 + 0.5) / (x1 - x0) * 300);
            ctx.fillRect(px, y, 1.3, hb);
        }
        ctx.strokeStyle = "#5b6473";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(r.x, y, r.b, hb);
        ctx.beginPath();
        ctx.moveTo(x0, y); ctx.lineTo(x0, y + hb);
        ctx.moveTo(x1, y); ctx.lineTo(x1, y + hb);
        ctx.stroke();
        if (o.uv) H.tekst(ctx, o.uv, r.x + kasse / 2, y + hb / 2 + 1, 13, F.TEKST, "center", "600");
        if (o.ir) H.tekst(ctx, o.ir, x1 + kasse / 2, y + hb / 2 + 1, 13, F.TEKST, "center", "600");
        /* Paa den moerke scene (o.moerk) er tallene lyse */
        var tf = o.moerk ? "#e9eef4" : F.TEKST;
        for (var l = 400; l <= 700; l += 50) {
            var x = g.l2x(l);
            ctx.strokeStyle = o.moerk ? "#aab3c0" : "#5b6473";
            ctx.beginPath(); ctx.moveTo(x, y + hb); ctx.lineTo(x, y + hb + 6); ctx.stroke();
            H.tekst(ctx, String(l), x, y + hb + 18, 15, tf, "center", "500");
        }
        H.tekst(ctx, "Bølgelængde / nm", (x0 + x1) / 2, y + hb + 42, 16, tf, "center", "700");
        ctx.restore();
        return g;
    };

    /* En markering paa skalaen eller bjaelken: ▼ ved x og et skilt over den */
    H.mark = function (ctx, x, y, tekst, px, slags, alfa, farve) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.fillStyle = farve || F.TEKST;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 8, y - 13);
        ctx.lineTo(x + 8, y - 13);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = farve || F.TEKST;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 10); ctx.stroke();
        var s = tekst ? H.skilt(ctx, tekst, x, y - 13 - (px || 15) * 0.95, px || 15, slags) : null;
        ctx.restore();
        return s;
    };

    /* ----- Farvecirklen (bogens figur farvecirkel) ------------------------------------------
       Farvetonen staar paa sin vinkel med uret fra toppen (roed oeverst). Bølgelængderne
       inde i ringen staar, hvor bogen har dem: 400 nm ved 275 grader, 450 ved 240,
       500 ved 165, 550 ved 96, 600 ved 30 og 650 ved 0. */
    var LT = [[380, 285], [400, 275], [450, 240], [500, 165], [550, 96], [600, 30], [650, 0], [700, -8]];
    H.tone = function (l) {
        if (l <= LT[0][0]) return LT[0][1];
        for (var i = 1; i < LT.length; i++) {
            if (l <= LT[i][0]) {
                var a = LT[i - 1], b = LT[i];
                return ((a[1] + (b[1] - a[1]) * (l - a[0]) / (b[0] - a[0])) + 360) % 360;
            }
        }
        return 352;
    };
    H.NAVNE = [
        { ord: "rød", v: 0 }, { ord: "orange", v: 30 }, { ord: "gul", v: 60 }, { ord: "grøn", v: 125 },
        { ord: "blågrøn", v: 180 }, { ord: "blå", v: 213 }, { ord: "violet", v: 260 }, { ord: "lilla", v: 305 }
    ];
    /* Navnet paa farvetonen v (til et klik i ringen) */
    var SEKTOR = [["rød", 345, 15], ["orange", 15, 45], ["gul", 45, 92], ["grøn", 92, 152], ["blågrøn", 152, 196],
        ["blå", 196, 236], ["violet", 236, 282], ["lilla", 282, 345]];
    H.toneNavn = function (v) {
        v = ((v % 360) + 360) % 360;
        for (var i = 0; i < SEKTOR.length; i++) {
            var s = SEKTOR[i];
            if (s[1] < s[2] ? (v >= s[1] && v < s[2]) : (v >= s[1] || v < s[2])) return s[0];
        }
        return "rød";
    };
    function hsv(h, s, v) {
        var c = Fa.toneRGB(h, s, v);
        return "rgb(" + Math.round(c.r * 255) + "," + Math.round(c.g * 255) + "," + Math.round(c.b * 255) + ")";
    }
    H.toneCss = function (v) { return hsv(v, 0.85, 0.95); };
    function vinkel(v) { return (v - 90) * Math.PI / 180; }
    H.cirkelPunkt = function (c, v, r) { return { x: c.cx + Math.cos(vinkel(v)) * r, y: c.cy + Math.sin(vinkel(v)) * r }; };

    /* c = { cx, cy, R (yderst), r (inderst) }. o = { navne (true, eller liste der skjules: { ord: true }),
       nm, kryds: [{ fra, til }] (absorberet lys: hvid ramme om stykket af ringen),
       prik: v (den farve, vi ser: prik med glorie), pil: { fra, til, t }, spm: v ("?" ved v),
       over: v (musen over ringen), gul: true (gul ramme om ringen: der skal klikkes) } */
    H.cirkel = function (ctx, c, o) {
        o = o || {};
        var R = c.R, r = c.r, i;
        ctx.save();
        if (o.alfa !== undefined) ctx.globalAlpha *= o.alfa;
        /* Ringen i 120 stykker */
        for (i = 0; i < 120; i++) {
            var v0 = i * 3 - 1.6, v1 = i * 3 + 1.6;
            ctx.beginPath();
            ctx.arc(c.cx, c.cy, R, vinkel(v0), vinkel(v1));
            ctx.arc(c.cx, c.cy, r, vinkel(v1), vinkel(v0), true);
            ctx.closePath();
            ctx.fillStyle = H.toneCss(i * 3);
            ctx.fill();
        }
        ctx.strokeStyle = "#5f6f74";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(c.cx, c.cy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#f4f6f7";
        ctx.beginPath(); ctx.arc(c.cx, c.cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        /* Musen over ringen: et lyst stykke */
        if (o.over !== undefined && o.over !== null) {
            ctx.beginPath();
            ctx.arc(c.cx, c.cy, R + 3, vinkel(o.over - 9), vinkel(o.over + 9));
            ctx.arc(c.cx, c.cy, r - 3, vinkel(o.over + 9), vinkel(o.over - 9), true);
            ctx.closePath();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        /* Bølgelængderne inde i ringen */
        /* I en lille ring staar kun hvert andet tal, saa 600 og 650 ikke staar oven i hinanden (T28b) */
        if (o.nm !== false) {
            (r < 55 ? [400, 500, 600] : [400, 450, 500, 550, 600, 650]).forEach(function (l) {
                var v = H.tone(l), p = H.cirkelPunkt(c, v, r), q = H.cirkelPunkt(c, v, r - 6);
                ctx.strokeStyle = "#556766";
                ctx.lineWidth = 1.3;
                ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
                var t = H.cirkelPunkt(c, v, r - 20);
                H.tekst(ctx, String(l), t.x, t.y, Math.max(12, r * 0.2), "#262626", "center", "500");
            });
        }
        /* Det absorberede lys: hvid ramme om stykket af ringen */
        (o.kryds || []).forEach(function (k) {
            ctx.beginPath();
            ctx.arc(c.cx, c.cy, R + 4, vinkel(k.fra), vinkel(k.til));
            ctx.arc(c.cx, c.cy, r - 4, vinkel(k.til), vinkel(k.fra), true);
            ctx.closePath();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 5;
            ctx.stroke();
            ctx.strokeStyle = F.TEKST;
            ctx.lineWidth = 1.8;
            ctx.stroke();
        });
        /* Pilen tvaers over cirklen */
        if (o.pil) {
            var fra = H.cirkelPunkt(c, o.pil.fra, (R + r) / 2 - 10), til = H.cirkelPunkt(c, o.pil.til, r - 6);
            var t2 = o.pil.t === undefined ? 1 : o.pil.t;
            if (t2 > 0.02) H.pil(ctx, fra.x, fra.y, fra.x + (til.x - fra.x) * t2, fra.y + (til.y - fra.y) * t2, F.TEKST, 2.6);
        }
        /* Den farve, vi ser */
        if (o.prik !== undefined && o.prik !== null) {
            var p2 = H.cirkelPunkt(c, o.prik, (R + r) / 2);
            ctx.fillStyle = H.toneCss(o.prik);
            ctx.globalAlpha *= 0.55;
            ctx.beginPath(); ctx.arc(p2.x, p2.y, (R - r) * 0.85, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha /= 0.55;
            ctx.beginPath(); ctx.arc(p2.x, p2.y, (R - r) * 0.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        if (o.spm !== undefined && o.spm !== null) {
            var p3 = H.cirkelPunkt(c, o.spm, (R + r) / 2);
            H.spm(ctx, p3.x, p3.y, Math.max(16, (R - r) * 0.6));
        }
        /* Navnene uden for ringen */
        if (o.navne !== false) {
            H.NAVNE.forEach(function (n) {
                if (o.navne && o.navne[n.ord]) return;
                var p = H.cirkelPunkt(c, n.v, R + Math.max(16, R * 0.16));
                var s = Math.sin(vinkel(n.v) + Math.PI / 2);
                var just = Math.abs(p.x - c.cx) < R * 0.3 ? "center" : (p.x > c.cx ? "left" : "right");
                void s;
                H.tekst(ctx, n.ord, p.x, p.y, Math.max(14, R * 0.15), "#14201f", just, "700");
            });
        }
        if (o.gul) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(c.cx, c.cy, R + 8, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    };
    /* Farvetonen ved et punkt i ringen (null uden for) */
    H.cirkelTone = function (c, pt, luft) {
        var dx = pt.x - c.cx, dy = pt.y - c.cy, d = Math.sqrt(dx * dx + dy * dy);
        luft = luft || 6;
        if (d < c.r - luft || d > c.R + luft) return null;
        return ((Math.atan2(dy, dx) * 180 / Math.PI + 90) + 360) % 360;
    };

    /* ----- Bjaelken "Absorberer mest ved" (bogens figur konjugering) ---------------------------
       150-400 nm er graa (UV), 400-700 nm er regnbuen. o = { l (pilen), tekst, spm, alfa } */
    H.bar = function (ctx, x, y, b, o) {
        o = o || {};
        var h = 20, xs = x + b * 0.4;
        var g = { x0: x, x1: x + b, xs: xs, y: y, h: h };
        g.l2x = function (l) {
            if (l <= 400) return x + (Math.max(150, l) - 150) / 250 * (xs - x);
            return xs + (Math.min(700, l) - 400) / 300 * (x + b - xs);
        };
        ctx.save();
        if (o.alfa !== undefined) ctx.globalAlpha *= o.alfa;
        ctx.fillStyle = "#dcdee6";
        rundt(ctx, x, y, b, h, 5);
        ctx.fill();
        ctx.save();
        rundt(ctx, x, y, b, h, 5);
        ctx.clip();
        for (var px = xs; px < x + b; px++) {
            ctx.fillStyle = H.lysCss(400 + (px - xs + 0.5) / (x + b - xs) * 300);
            ctx.fillRect(px, y, 1.3, h);
        }
        ctx.restore();
        ctx.strokeStyle = "#8a93a0";
        ctx.lineWidth = 1.3;
        rundt(ctx, x, y, b, h, 5);
        ctx.stroke();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#6b7380";
        ctx.beginPath(); ctx.moveTo(xs, y - 26); ctx.lineTo(xs, y + h + 16); ctx.stroke();
        ctx.setLineDash([]);
        if (o.akse) {
            H.tekst(ctx, "UV", (x + xs) / 2, y + h + 14, 14, F.MAT, "center", "500");
            H.tekst(ctx, "synligt lys", (xs + x + b) / 2, y + h + 14, 14, F.MAT, "center", "500");
        }
        if (o.l !== undefined && o.l !== null) {
            var xm = g.l2x(o.l);
            ctx.fillStyle = F.TEKST;
            ctx.beginPath();
            ctx.moveTo(xm, y + 2); ctx.lineTo(xm - 8, y - 12); ctx.lineTo(xm + 8, y - 12);
            ctx.closePath();
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(xm, y); ctx.lineTo(xm, y + h); ctx.stroke();
            if (o.tekst) H.tekst(ctx, o.tekst, Math.max(x + 30, Math.min(x + b - 30, xm)), y - 26, 17, F.TEKST, "center", "700");
            g.xm = xm;
        }
        ctx.restore();
        return g;
    };

    /* ----- Spektret: absorbansen som funktion af bølgelængden (B5.2) ---------------------------
       r = { x, y, b, h } er papiret. o = { ymax, kurver: [{ A(l), fyld }], skjult, scan (l),
       lmax: { l, tekst, spm }, haandtag: { l, A, over }, titel } */
    H.graf = function (ctx, r, o) {
        o = o || {};
        var g = { x0: r.x + 74, x1: r.x + r.b - 24, y0: r.y + 52, y1: r.y + r.h - 74, ymax: o.ymax || 1.5 };
        g.l2x = function (l) { return g.x0 + (l - 400) / 300 * (g.x1 - g.x0); };
        g.x2l = function (x) { return 400 + (x - g.x0) / (g.x1 - g.x0) * 300; };
        g.a2y = function (a) { return g.y1 - Math.min(a, g.ymax * 1.06) / g.ymax * (g.y1 - g.y0); };
        g.inde = function (pt) { return pt.x >= g.x0 - 6 && pt.x <= g.x1 + 6 && pt.y >= g.y0 - 20 && pt.y <= g.y1 + 30; };
        H.papir(ctx, r.x, r.y, r.b, r.h);
        ctx.save();
        if (o.titel) H.tekst(ctx, o.titel, r.x + r.b / 2, r.y + 22, 18, F.TEKST, "center", "700");
        ctx.strokeStyle = "#e4e0d4";
        ctx.lineWidth = 1;
        var trinA = g.ymax > 1.6 ? 0.5 : 0.25;
        for (var a = 0; a <= g.ymax + 1e-9; a += trinA) {
            var y = g.a2y(a);
            ctx.beginPath(); ctx.moveTo(g.x0, y); ctx.lineTo(g.x1, y); ctx.stroke();
            H.tekst(ctx, a.toFixed(2).replace(".", ","), g.x0 - 10, y, 14, F.MAT, "right", "500");
        }
        for (var l = 400; l <= 700; l += 50) {
            var x = g.l2x(l);
            ctx.beginPath(); ctx.moveTo(x, g.y0); ctx.lineTo(x, g.y1); ctx.stroke();
            H.tekst(ctx, String(l), x, g.y1 + 30, 15, F.TEKST, "center", "500");
        }
        /* Regnbuen under aksen */
        for (var px = g.x0; px < g.x1; px++) {
            ctx.fillStyle = H.lysCss(g.x2l(px + 0.5));
            ctx.fillRect(px, g.y1 + 3, 1.3, 10);
        }
        ctx.strokeStyle = "#3a4250";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(g.x0, g.y0 - 6); ctx.lineTo(g.x0, g.y1); ctx.lineTo(g.x1, g.y1); ctx.stroke();
        H.tekst(ctx, "Bølgelængde / nm", (g.x0 + g.x1) / 2, g.y1 + 54, 16, F.TEKST, "center", "700");
        H.tekst(ctx, "Absorbans", g.x0 - 8, g.y0 - 22, 16, F.TEKST, "left", "700");
        /* Kurverne: arealet farves med lyset ved hver bølgelængde */
        if (o.skjult) H.tekst(ctx, "?", (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2, 64, "rgba(29, 36, 51, 0.12)", "center", "700");
        (o.kurver || []).forEach(function (k) {
            var slut = k.til === undefined ? 700 : k.til;
            ctx.save();
            ctx.beginPath();
            ctx.rect(g.x0, g.y0 - 8, g.l2x(slut) - g.x0, g.y1 - g.y0 + 8);
            ctx.clip();
            for (var xx = g.x0; xx < g.x1; xx += 2) {
                var ll = g.x2l(xx + 1), yy = g.a2y(k.A(ll));
                if (yy >= g.y1 - 0.5) continue;
                ctx.fillStyle = H.lysCss(ll, 0.45);
                ctx.fillRect(xx, yy, 2.4, g.y1 - yy);
            }
            ctx.beginPath();
            for (var x2 = g.x0; x2 <= g.x1; x2 += 1) {
                var y2 = g.a2y(k.A(g.x2l(x2)));
                if (x2 === g.x0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
            }
            ctx.strokeStyle = F.TEKST;
            ctx.lineWidth = 3;
            ctx.lineJoin = "round";
            ctx.stroke();
            ctx.restore();
        });
        if (o.scan !== undefined && o.scan !== null) {
            var xs = g.l2x(o.scan);
            ctx.strokeStyle = H.lysCss(o.scan);
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(xs, g.y0 - 4); ctx.lineTo(xs, g.y1); ctx.stroke();
        }
        if (o.lmax) {
            var xm = g.l2x(o.lmax.l);
            ctx.setLineDash([6, 5]);
            ctx.strokeStyle = "#3a4250";
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(xm, o.lmax.top || g.y0); ctx.lineTo(xm, g.y1); ctx.stroke();
            ctx.setLineDash([]);
            g.lmaxX = xm;
        }
        if (o.haandtag) {
            var hx = g.l2x(o.haandtag.l), hy = g.a2y(o.haandtag.A);
            ctx.beginPath();
            ctx.arc(hx, hy, o.haandtag.over ? 15 : 13, 0, Math.PI * 2);
            ctx.fillStyle = o.haandtag.over ? "#ffe18a" : "#f2c53d";
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#5a430a";
            ctx.stroke();
            H.tekst(ctx, "⇔", hx, hy + 1, 16, "#3a2c06", "center", "700");
            g.hx = hx; g.hy = hy;
        }
        ctx.restore();
        return g;
    };

    /* Gaussiske toppe: A(l) = sum h · exp(−((l − c)/w)² / 2) */
    H.A = function (toppe) {
        return function (l) {
            var s = 0;
            toppe.forEach(function (t) { var u = (l - t.c) / t.w; s += t.h * Math.exp(-0.5 * u * u); });
            return s;
        };
    };

    /* Glassets farve, regnet af spektret (js/farve.js): det lys, der slipper igennem */
    H.farveAf = function (toppe, faktor) { return Fa.css(Fa.farve(toppe, faktor || 1)); };

    /* Glassets farve paa fane 2-4: en fast farve efter navnet fra farve.js. Modellen giver
       ellers fx et gyldent glas for "orange" og et turkis glas for E133, der hedder blå. */
    H.GLASFARVE = { "farveløs": "#e8f0f6", "gul": "#f3cf1e", "orange": "#f0861a", "rød": "#d3262e",
        "grøn": "#3aa64a", "blå": "#2266c4", "lilla": "#8a3aa6" };
    H.glasFarve = function (toppe) {
        var navn = Fa.navn(Fa.farve(toppe)).toLowerCase();
        return H.GLASFARVE[navn] || H.farveAf(toppe);
    };

    NK.Hj = H;
}());
