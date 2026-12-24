/* =====================================================================
   graf.js - titrerkurven og luppen paa menisken, tegnet i scenen

   Gen 3 (19. dec. 2026): Panelet er vaek (R1), saa begge tegnes nu paa
   scenens laerred i et felt { x, y, b, h } i scenens faste maal. Foer havde
   de hver sit lille laerred i panelet.

   NK.Graf.kurve(ctx, felt, punkter, opt)   titrerkurven som i bogens figur
       (C 7.5): pH i kolben op ad aksen, V(NaOH) / mL hen ad aksen og et
       lyserødt baand, hvor phenolphthalein skifter farve. opt.aek: mL ved
       aekvivalenspunktet (en stiplet linje ned til aksen), opt.baand: vis
       baandet, opt.spm: "?" i stedet for kurven.
   NK.Graf.menisk(ctx, felt, v, opt)   buretten omkring menisken: 1,8 mL i
       hoejden med en streg pr. 0,1 mL. Tallene vokser nedad.
   NK.Graf.tabel(punkter, trin)   raekkerne til datatabellen (Excel).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SKRIFT = "Lexend, 'Segoe UI', sans-serif";
    function font(v, px) { return v + " " + px + "px " + SKRIFT; }
    var G = {};
    var X_MAKS = 25, Y_MIN = 0, Y_MAKS = 14;

    /* ----- Titrerkurven ------------------------------------------------------------ */
    G.kurve = function (ctx, f, punkter, opt) {
        opt = opt || {};
        var px = opt.px || 17;
        var r = { l: f.x + 58, r: f.x + f.b - 18, t: f.y + 46, b: f.y + f.h - 50 };
        function X(v) { return r.l + (r.r - r.l) * v / X_MAKS; }
        function Y(ph) { return r.b - (r.b - r.t) * (NK.klamp(ph, Y_MIN, Y_MAKS) - Y_MIN) / (Y_MAKS - Y_MIN); }
        ctx.save();
        /* Papiret */
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        NK.rundtRekt(ctx, f.x + 4, f.y + 6, f.b, f.h, 12);
        ctx.fill();
        ctx.fillStyle = "#fbfaf6";
        ctx.strokeStyle = opt.lys ? "rgba(242, 197, 61, 0.95)" : "#d9d4c6";
        ctx.lineWidth = opt.lys ? 3 : 1.5;
        NK.rundtRekt(ctx, f.x, f.y, f.b, f.h, 12);
        ctx.fill();
        ctx.stroke();
        /* Gitter */
        ctx.strokeStyle = "rgba(29, 36, 51, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        var v, ph;
        for (v = 5; v <= X_MAKS; v += 5) { ctx.moveTo(X(v), r.t); ctx.lineTo(X(v), r.b); }
        for (ph = 2; ph <= Y_MAKS; ph += 2) { ctx.moveTo(r.l, Y(ph)); ctx.lineTo(r.r, Y(ph)); }
        ctx.stroke();
        /* Phenolphthaleins omslag (pH 8-10) */
        if (opt.baand) {
            ctx.fillStyle = "rgba(232, 58, 150, 0.16)";
            ctx.fillRect(r.l, Y(10), r.r - r.l, Y(8) - Y(10));
            ctx.fillStyle = "#a3236a";
            ctx.font = font("600", px - 2);
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText("her skifter phenolphthalein farve", r.l + 10, (Y(10) + Y(8)) / 2);
        }
        /* Akserne med fede, sorte titler. pH-titlen staar vandret over aksen. */
        ctx.strokeStyle = "#1d2433";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r.l, r.t - 8);
        ctx.lineTo(r.l, r.b);
        ctx.lineTo(r.r + 4, r.b);
        ctx.stroke();
        ctx.fillStyle = "#1d2433";
        ctx.font = font("500", px - 1);
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (v = 0; v <= X_MAKS; v += 5) ctx.fillText(String(v), X(v), r.b + 5);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (ph = 0; ph <= Y_MAKS; ph += 2) ctx.fillText(String(ph), r.l - 7, Y(ph));
        ctx.font = font("700", px);
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText("pH i kolben", f.x + 14, r.t - 14);
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText("V(NaOH) / mL", r.r, f.y + f.h - 6);

        if (opt.spm) {
            ctx.fillStyle = "#8a6510";
            ctx.font = font("700", px * 2.2);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("?", (r.l + r.r) / 2, (r.t + r.b) / 2);
        }
        /* Kurven */
        if (punkter && punkter.length > 1) {
            ctx.strokeStyle = "#2a76ac";
            ctx.lineWidth = 3;
            ctx.lineJoin = "round";
            ctx.beginPath();
            punkter.forEach(function (p, i) { ctx[i ? "lineTo" : "moveTo"](X(Math.min(p.v, X_MAKS)), Y(p.ph)); });
            ctx.stroke();
        }
        if (opt.aek !== undefined && opt.aek !== null) {
            var ax = X(opt.aek), ay = Y(opt.aekPh || 8.7);
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = "#1d2433";
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax, r.b);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "#1d2433";
            ctx.beginPath();
            ctx.arc(ax, ay, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = font("600", px - 2);
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            ctx.fillText("ækvivalenspunktet", ax - 8, r.b - 14);
        }
        var sidste = punkter && punkter[punkter.length - 1];
        if (sidste && !opt.udenPrik) {
            ctx.fillStyle = "#e6892a";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(X(Math.min(sidste.v, X_MAKS)), Y(sidste.ph), 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
        return r;
    };

    /* Raekkerne i datatabellen: en vaerdi for hvert trin (mL) og det sidste punkt */
    G.tabel = function (p, trin) {
        var ud = [];
        if (!p.length) return ud;
        var sidste = p[p.length - 1];
        function naermest(v) {
            var bedst = null, bd = 1e9;
            p.forEach(function (q) { var d = Math.abs(q.v - v); if (d < bd) { bd = d; bedst = q; } });
            return bd <= 0.03 ? bedst : null;
        }
        for (var v = 0; v <= sidste.v + 1e-9; v += trin) {
            var q = naermest(v);
            if (q) ud.push([Math.round(v * 100) / 100, q.ph]);
        }
        var s = ud[ud.length - 1];
        if (!s || Math.abs(s[0] - sidste.v) > 0.01) ud.push([sidste.v, sidste.ph]);
        return ud;
    };

    /* ----- Luppen paa buretten ved menisken -------------------------------------------
       felt: en cirkel { cx, cy, R }. 1,8 mL i hoejden; de lange streger er hele mL
       med tallet, de mellemlange 0,5 mL og de korte 0,1 mL. */
    G.menisk = function (ctx, f, v, opt) {
        opt = opt || {};
        var cx = f.cx, cy = f.cy, R = f.R, H = 2 * R;
        var prML = H / 1.8;
        function y(m) { return cy + (m - v) * prML; }
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.arc(cx + 4, cy + 6, R + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#e9eef2";
        ctx.fillRect(cx - R, cy - R, H, H);
        var x0 = cx - R * 0.52, x1 = cx + R * 0.52;
        if (v < 26.5) {
            var hv = 0.16 * prML;
            ctx.fillStyle = "rgba(160, 200, 232, 0.6)";
            ctx.beginPath();
            ctx.moveTo(x0, cy - hv);
            ctx.quadraticCurveTo(cx, cy + hv, x1, cy - hv);
            ctx.lineTo(x1, cy + R);
            ctx.lineTo(x0, cy + R);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#2f5f86";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x0, cy - hv);
            ctx.quadraticCurveTo(cx, cy + hv, x1, cy - hv);
            ctx.stroke();
        }
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillRect(x0 + 8, cy - R, 6, H);
        ctx.strokeStyle = "#8ea3b4";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x0, cy - R); ctx.lineTo(x0, cy + R);
        ctx.moveTo(x1, cy - R); ctx.lineTo(x1, cy + R);
        ctx.stroke();
        /* Inddelingen */
        ctx.strokeStyle = "#1c1f26";
        ctx.fillStyle = "#1c1f26";
        ctx.font = font("700", opt.px || 20);
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        var fra = Math.floor((v - 1.1) * 10), til = Math.ceil((v + 1.1) * 10);
        for (var i = fra; i <= til; i++) {
            if (i < 0 || i > 260) continue;
            var m = i / 10, yy = y(m);
            var hel = i % 10 === 0, halv = i % 5 === 0;
            var l = (x1 - x0) * (hel ? 0.62 : (halv ? 0.4 : 0.24));
            ctx.lineWidth = hel ? 2.4 : 1.4;
            ctx.beginPath();
            ctx.moveTo(x0, yy);
            ctx.lineTo(x0 + l, yy);
            ctx.stroke();
            if (hel && m <= 25) ctx.fillText(String(Math.round(m)), x0 + l + 8, yy);
        }
        /* Den stiplede linje: hvor den anden burette stoppede (opt.maerke, mL) */
        if (opt.maerke !== undefined) {
            ctx.strokeStyle = "#c98a00";
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 5]);
            ctx.beginPath();
            /* Linjen springer stregerne og tallet over */
            ctx.moveTo(cx - R, y(opt.maerke));
            ctx.lineTo(x0, y(opt.maerke));
            ctx.moveTo(x0 + (x1 - x0) * 0.62 + (opt.px || 20) * 1.8, y(opt.maerke));
            ctx.lineTo(cx + R, y(opt.maerke));
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#3b404c";
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = opt.lys ? 3.5 : 1.5;
        ctx.strokeStyle = opt.lys ? "rgba(242, 197, 61, 0.95)" : "rgba(242, 197, 61, 0.55)";
        ctx.beginPath();
        ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    NK.Graf = G;
}());
