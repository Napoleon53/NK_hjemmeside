/* =====================================================================
   hj.js - det, de tre scener har til faelles: skrift, papir, skilte,
   pile, ChatGPT-figurerne, reagensglasset og koeen af bevaegelser

   Runde T27 (5. dec. 2026): sb4.4 bygget om paa ../faelles/opgavemotor.js
   (moensteret er sb2.2's hj.js). Atomfarverne paa strukturformlerne er
   Niels' valg fra 3. nov. 2026: H blaa, C sort og O roed.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = {};

    H.FARVE = { PAPIR: "#fbfaf6", KANT: "#d9d4c6", TEKST: "#1d2433", MAT: "#5d6878", SVAG: "#9aa3b0",
        GUL: "#f2c53d", GUL_M: "#8a6510", TEAL: "#0f8a8a", TEAL_L: "rgba(15, 138, 138, 0.12)",
        ROED: "#b4232a", OX: "#b8560f", RED: "#2a5fd6", KOEF: "#0f766e", LYS: "#e9eef4" };
    var F = H.FARVE;
    /* Atomernes farver paa fane 1 (Niels 3. nov. 2026) */
    H.ATOM = { H: "#2563eb", C: "#1d2433", O: "#d23b2c" };

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;
    H.rundt = rundt;
    H.rig = NK.Opgavemotor.rig;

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

    /* En stiplet plads med "?" (R13: kun den naeste, uden navn) */
    H.plads = function (ctx, x, y, b, h, alfa) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#e0a91a";
        ctx.fillStyle = "rgba(255, 248, 225, 0.92)";
        rundt(ctx, x, y, b, h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = F.GUL_M;
        ctx.font = font(Math.min(26, h * 0.6), "600");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", x + b / 2, y + h / 2 + 1);
        ctx.restore();
    };

    /* Et lille felt med "?" og gul ramme midt paa (x, y): det, kortet spoerger om */
    H.spm = function (ctx, x, y, px, bred) {
        var b = Math.max(px * 1.7, bred || 0), h = px * 1.55;
        ctx.save();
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

    /* Et skilt paa en snor eller et glas: "Glas A", "pH 8". slags: "spm" giver gul ramme */
    H.skilt = function (ctx, t, x, y, px, slags, alfa) {
        var bg = "#fbfaf6", fg = F.TEKST, kant = "#cfc9b9";
        if (slags === "spm") { bg = "#fff8e1"; fg = F.GUL_M; kant = "#e0a91a"; }
        if (slags === "god") { bg = "#e3f3ea"; fg = "#1f4d35"; kant = "#2b7d51"; }
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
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

    /* En tynd reaktionspil fra x1 til x2 som i bogens figurer, med tekst over */
    H.pil = function (ctx, x1, x2, y, farve, over, under, alfa, tyk) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.strokeStyle = ctx.fillStyle = farve || F.TEKST;
        ctx.lineWidth = tyk || 2.4;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2 - 12, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y);
        ctx.lineTo(x2 - 15, y - 6.5);
        ctx.lineTo(x2 - 15, y + 6.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (over) H.tekst(ctx, over, (x1 + x2) / 2, y - 17, 17, farve || F.TEKST, "center", "600", alfa);
        if (under) H.tekst(ctx, under, (x1 + x2) / 2, y + 18, 15, farve || F.MAT, "center", "500", alfa);
    };

    /* En ring om et atom: gul, naar kortet spoerger, ellers bogens groenblaa */
    H.ring = function (ctx, x, y, r, kant, fyld, b) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        if (fyld) { ctx.fillStyle = fyld; ctx.fill(); }
        ctx.strokeStyle = kant;
        ctx.lineWidth = b || 3;
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Romertal og fortegn (bogens oxidationstal: −I, +III) -------------------------- */
    var ROM = ["0", "I", "II", "III", "IV", "V", "VI", "VII"];
    H.rom = function (n) { return n === 0 ? "0" : (n > 0 ? "+" : "−") + ROM[Math.abs(n)]; };
    H.fortegn = function (n) { return n === 0 ? "0" : (n > 0 ? "+" : "−") + Math.abs(n); };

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
    /* Spring hele koeen over: alle slut-funktioner koeres, saa scenen staar, som den skal */
    H.Koe.prototype.spring = function () {
        var n = 0;
        while (this.l.length && n++ < 200) {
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

    /* Det trin, kortet staar ved (null i fri leg) */
    H.trin = function (sim) { return sim.motor && sim.motor.trin ? sim.motor.trin() : null; };

    /* ----- Fotoudstyret i foto/ (19. dec. 2026, R27) --------------------------------------
       Reagensglas, stativer, varmebad, varmeplade, draabeflaske og pipette er fotos uden den
       gamle tegning som forlaeg (NK_Undervisning/animationsforslag/loeft-19-dec, ret_oxidation.py).
       Glassene er gennemsigtige: vaesken, draaberne og bundfaldet tegnes foerst. Hentes alle med
       det samme; tegnefunktionerne tegner en enkel reserve, indtil billedet er klar. */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["reagensglas", "stativ", "varmebad", "varmeplade", "draabeflaske", "pipette", "stang", "fod", "klemme"].forEach(H.bil);
    H.skygge = function (ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); };
    /* Laboratoriestativet bag et glas: stangen ved x, foden fra fx0 til fx1, klemmen i hoejden yk hen til gx */
    H.labstativ = function (ctx, x, top, bund, fx0, fx1, yk, gx) {
        var st = H.bil("stang"), fo = H.bil("fod"), kl = H.bil("klemme");
        if (!H.klar(st) || !H.klar(fo) || !H.klar(kl)) return;
        var fh = (fx1 - fx0) * 32 / 424;
        H.skygge(ctx, (fx0 + fx1) / 2, bund, fx1 - fx0);
        ctx.drawImage(st, x - 3.5, top, 7, bund - top - fh * 0.5);
        ctx.drawImage(fo, fx0, bund - fh, fx1 - fx0, fh);
        var B = kl.naturalWidth, Hk = kl.naturalHeight, s = 0.2, hb = Hk * s, v = B * 0.235 * s, f = B * 0.375 * s, slut = gx - f * 0.62;
        ctx.drawImage(kl, 0, 0, B * 0.235, Hk, x - v * 0.72, yk - hb / 2, v, hb);
        ctx.drawImage(kl, B * 0.26, 0, B * 0.3, Hk, x + v * 0.28 - 0.5, yk - hb / 2, Math.max(1, slut - x - v * 0.28 + 1), hb);
        ctx.drawImage(kl, B * 0.625, 0, B * 0.375, Hk, slut, yk - hb / 2, f, hb);
    };

    /* ----- Reagensglasset --------------------------------------------------------------
       Glasset tegnes i et felt paa b x h (60 x 200 i bil-glassets enheder):
       indersiden er x 13-47, bunden inderst y 189 (som sprites/*.svg i den
       gamle udgave). BIL_MAAL er billedets plads i de enheder. Vaesken, farven og
       bundfaldet tegnes af koden (R27). */
    var BIL_MAAL = { x: 8.64, y: 5, b: 42.72, h: 190.6 };
    /* v = { farve, top (y i glassets enheder, fx 110), bund: brunsten 0-1, klar } */
    H.reagensglas = function (ctx, x, y, b, h, v, alfa) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.translate(x, y);
        ctx.scale(b / 60, h / 200);
        if (v && v.farve) {
            var top = v.top || 110;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(13, top);
            ctx.lineTo(47, top);
            ctx.lineTo(47, 172);
            ctx.arc(30, 172, 17, 0, Math.PI);
            ctx.closePath();
            ctx.clip();
            var g = ctx.createLinearGradient(13, 0, 47, 0);
            g.addColorStop(0, v.farve);
            g.addColorStop(0.45, v.lys || v.farve);
            g.addColorStop(1, v.farve);
            ctx.globalAlpha *= v.alfa === undefined ? 0.92 : v.alfa;
            ctx.fillStyle = g;
            ctx.fillRect(13, top, 34, 200 - top);
            /* Dybden: lidt moerkere ud mod glasset */
            var gd = ctx.createLinearGradient(13, 0, 47, 0);
            gd.addColorStop(0, "rgba(10, 14, 28, 0.42)"); gd.addColorStop(0.22, "rgba(10, 14, 28, 0)");
            gd.addColorStop(0.78, "rgba(10, 14, 28, 0)"); gd.addColorStop(1, "rgba(10, 14, 28, 0.42)");
            ctx.fillStyle = gd;
            ctx.fillRect(13, top, 34, 200 - top);
            /* Et lag oeverst (fx violette draaber, der ikke reagerer) */
            if (v.band && v.band.h > 0.2) {
                /* Laget kan have sin egen alfa (violette draaber paa en farveloes vaeske, 9. dec. 2026) */
                if (v.band.alfa !== undefined) ctx.globalAlpha = (alfa === undefined ? 1 : alfa) * v.band.alfa;
                var gb = ctx.createLinearGradient(13, 0, 47, 0);
                gb.addColorStop(0, v.band.farve);
                gb.addColorStop(0.45, v.band.lys || v.band.farve);
                gb.addColorStop(1, v.band.farve);
                ctx.fillStyle = gb;
                ctx.fillRect(13, top, 34, v.band.h);
                var gf = ctx.createLinearGradient(0, top + v.band.h - 3, 0, top + v.band.h + 4);
                gf.addColorStop(0, v.band.farve);
                gf.addColorStop(1, "rgba(0, 0, 0, 0)");
                ctx.fillStyle = gf;
                ctx.fillRect(13, top + v.band.h - 3, 34, 7);
            }
            ctx.globalAlpha = (alfa === undefined ? 1 : alfa);
            /* Brunsten (MnO₂): sky i vaesken og korn paa bunden */
            if (v.sky) {
                ctx.fillStyle = "rgba(58, 36, 18, " + (0.85 * v.sky).toFixed(3) + ")";
                ctx.fillRect(13, top, 34, 200 - top);
            }
            if (v.bund) {
                var bh = 26 * v.bund;
                /* Finkornet brunsten, der har lagt sig: overfladen er ujaevn */
                var gm = ctx.createLinearGradient(0, 189 - bh, 0, 190), i;
                gm.addColorStop(0, "#4a2f18"); gm.addColorStop(0.35, "#2c1b0d"); gm.addColorStop(1, "#160d06");
                ctx.fillStyle = gm;
                ctx.beginPath();
                ctx.moveTo(13, 200);
                for (i = 0; i <= 17; i++) ctx.lineTo(13 + i * 2, 189 - bh * (0.86 + 0.05 * Math.sin(i * 0.62 + 0.4) + 0.025 * Math.sin(i * 1.5 + 1)) - 2 * Math.pow((i - 8.5) / 8.5, 2));
                ctx.lineTo(47, 200);
                ctx.closePath();
                ctx.fill();
                for (i = 0; i < 70 * v.bund; i++) {
                    var kx = 14 + (i * 7.37) % 32, ky = 189 - bh * 0.8 + ((i * 0.618) % 1) * bh * 0.9;
                    ctx.fillStyle = i % 3 ? "rgba(112, 76, 42, 0.5)" : "rgba(8, 4, 2, 0.55)";
                    ctx.beginPath(); ctx.arc(kx, ky, 0.45 + (i % 4) * 0.16, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
            ctx.save();
            ctx.globalAlpha *= 0.85;
            ctx.beginPath();
            ctx.ellipse(30, top, 17, 3, 0, 0, Math.PI * 2);
            ctx.fillStyle = v.overflade || "rgba(255, 255, 255, 0.35)";
            ctx.fill();
            ctx.restore();
        }
        var im = H.bil("reagensglas");
        if (H.klar(im)) ctx.drawImage(im, BIL_MAAL.x, BIL_MAAL.y, BIL_MAAL.b, BIL_MAAL.h);
        else {
            ctx.strokeStyle = "rgba(220, 232, 240, 0.85)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(11, 6);
            ctx.lineTo(11, 172);
            ctx.arc(30, 172, 19, Math.PI, 0, true);
            ctx.lineTo(49, 6);
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Farver blandes: "#rrggbb" og "#rrggbb" med u fra 0 til 1 */
    function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    H.bland = function (a, b, u) {
        var x = rgb(a), y = rgb(b);
        return "#" + [0, 1, 2].map(function (i) { var v = Math.round(x[i] + (y[i] - x[i]) * u); return (v < 16 ? "0" : "") + v.toString(16); }).join("");
    };

    /* Et bogstav eller et kort ord paa en hvid tape paa glasset (R21) */
    H.tape = function (ctx, t, x, y, px, alfa) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        ctx.font = font(px, "700");
        var b = Math.max(px * 1.25, ctx.measureText(t).width + px * 0.5), h = px * 1.3;
        ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
        rundt(ctx, x - b / 2, y - h / 2, b, h, 3);
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#14181f";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y + 1);
        ctx.restore();
    };

    /* Et billede i en kasse; hvis det ikke er hentet, tegnes reserve(ctx) */
    H.figur = function (ctx, navn, x, y, b, h, reserve, alfa) {
        var im = H.bil(navn);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        if (H.klar(im)) ctx.drawImage(im, x, y, b, h);
        else if (reserve) reserve(ctx, x, y, b, h);
        ctx.restore();
    };
    /* Billedets hoejde ved en given bredde (eller reserven, hvis det ikke er hentet) */
    H.forhold = function (navn, reserve) {
        var im = H.bil(navn);
        return H.klar(im) ? im.naturalHeight / im.naturalWidth : reserve;
    };

    /* ----- Molekylerne fra molekylemotoren ------------------------------------------------- */
    var MOL = {};
    H.mol = function (navn) {
        if (!MOL[navn]) MOL[navn] = NK.NavnLaeser.laes(navn).mol;
        return MOL[navn];
    };
    /* Zigzagformlen med midten i (cx, cy). s er bindingslaengden. fremhaev: id'er, der
       tegnes i bogens groenblaa farve (den funktionelle gruppe). Giver geometrien. */
    H.zigzag = function (ctx, navn, cx, cy, s, v) {
        v = v || {};
        var mol = v.mol || H.mol(navn);
        var opt = { skala: s, ox: 0, oy: 0, stil: "zigzag", farve: v.farve || F.TEKST, skrift: v.skrift || Math.max(13, s * 0.5),
            linje: v.linje || NK.klamp(s * 0.06, 1.8, 3) };
        if (v.fremhaev) opt.atomFarve = function (id) { return v.fremhaev.indexOf(id) >= 0 ? F.TEAL : null; };
        if (v.fremhaev) opt.bindingFarve = function (bd) { return v.fremhaev.indexOf(bd.a) >= 0 && v.fremhaev.indexOf(bd.b) >= 0 ? F.TEAL : null; };
        var g0 = NK.Struktur.geometri(mol, opt);
        opt.ox = cx - (g0.x0 + g0.x1) / 2;
        opt.oy = cy - (g0.y0 + g0.y1) / 2;
        var g = NK.Struktur.geometri(mol, opt);
        if (ctx) {
            ctx.save();
            if (v.alfa !== undefined) ctx.globalAlpha *= v.alfa;
            NK.Struktur.tegnGeo(ctx, g);
            ctx.restore();
        }
        return g;
    };

    NK.Hj = H;
}());
