/* =====================================================================
   hj.js - det, scenerne har til faelles: arket, skiltene, "?"-pladserne,
   gruppebrikkerne og termometeret (runde T33, 8. dec. 2026)

   Moenstret er sc2.2's hj.js: lyst papir som i bogen, Lexend og en gul
   plads med "?", hvor svaret skal staa (R4, R13). Scenen er
   1200 x 400 enheder (../faelles/opgavemotor.js), og bordet er i y 372.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = NK.Hj = {};

    H.F = { PAPIR: "#fbfaf6", PAPIR_K: "#d9d4c6", TEKST: "#1d2433", MAT: "#5f5a4c", GUL: "#f2c53d", GUL_L: "#fff8e1",
            GUL_M: "#8a6510", GROEN: "#0f766e", GROEN_L: "#dcf2ee", LYS: "#e9eef4", GRAA: "#6b7280", BLAA: "#2a5d78" };
    var F = H.F;

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;
    H.rundt = rundt;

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
    /* Den stoerste skrift mellem stoerst og mindst, hvor teksten er hoejst b bred */
    H.passer = function (ctx, t, b, v, stoerst, mindst) {
        for (var s = stoerst; s > mindst; s -= 0.5) if (H.bredde(ctx, t, s, v) <= b) return s;
        return mindst;
    };

    H.inde = function (pt, r, luft) {
        luft = luft || 0;
        return !!r && !!pt && pt.x >= r.x - luft && pt.x <= r.x + r.b + luft && pt.y >= r.y - luft && pt.y <= r.y + r.h + luft;
    };

    /* Den tomme plads med "?" og gul ramme (R4, R13) */
    H.spm = function (ctx, x, y, b, h, px) {
        ctx.save();
        ctx.fillStyle = F.GUL_L;
        rundt(ctx, x, y, b, h, 7);
        ctx.fill();
        ctx.strokeStyle = "#e0a91a";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "?", x + b / 2, y + h / 2 + 1, px || 22, F.GUL_M, "center", "700");
    };

    /* Et stiplet omrids uden navn med "?" (R13: kun den naeste plads) */
    H.stiplet = function (ctx, x, y, b, h, farve, utenSpm) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = farve || "rgba(120, 110, 90, 0.7)";
        ctx.lineWidth = 2;
        rundt(ctx, x, y, b, h, 9);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        if (!utenSpm) H.tekst(ctx, "?", x + b / 2, y + h / 2, 24, farve || "rgba(120, 110, 90, 0.8)", "center", "600");
    };

    /* Arket (lyst papir som i bogen) */
    H.papir = function (ctx, x, y, b, h) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = F.PAPIR;
        rundt(ctx, x, y, b, h, 10);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = F.PAPIR_K;
        ctx.lineWidth = 1.5;
        rundt(ctx, x, y, b, h, 10);
        ctx.stroke();
        ctx.restore();
    };

    /* En rolig gul ring om det, spoergsmaalet handler om (fremhaev det, der spoerges om) */
    H.omRing = function (ctx, r, luft) {
        var m = luft === undefined ? 6 : luft;
        ctx.save();
        rundt(ctx, r.x - m, r.y - m, r.b + 2 * m, r.h + 2 * m, 12);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "rgba(242, 197, 61, 0.22)";
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#d39d12";
        ctx.stroke();
        ctx.restore();
    };

    /* En knap tegnet i scenen (−, + og Zigzag) */
    H.knap = function (ctx, r, tekst, o) {
        o = o || {};
        ctx.save();
        rundt(ctx, r.x, r.y, r.b, r.h, o.radius || 9);
        ctx.fillStyle = o.slukket ? "#e7e2d6" : (o.valgt ? "#2f3a4a" : (o.over ? "#2f6f8f" : (o.lys ? "#efe9dc" : F.BLAA)));
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = o.slukket ? "#cfc8b6" : (o.lys && !o.valgt ? "#c9c0ab" : "#1d4a62");
        ctx.stroke();
        ctx.font = font(o.px || 24, o.v || "600");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = o.slukket ? "#a9a291" : (o.lys && !o.valgt ? "#4b5260" : "#ffffff");
        ctx.fillText(tekst, r.x + r.b / 2, r.y + r.h / 2 + 1);
        ctx.restore();
    };

    /* ----- Gruppebrikkerne: −OH, −COOH, −H og =O ------------------------------------
       tilstand: "" (paa hylden), "over", "holdt" (foelger musen), "tom" (holdes lige
       nu, saa pladsen er stiplet) eller "paa" (sidder paa kaeden) */
    H.BRIK = {
        H: { f: "−H", t: "ingen gruppe" },
        OH: { f: "−OH", t: "hydroxygruppe" },
        COOH: { f: "−COOH", t: "carboxylgruppe" },
        O: { f: "=O", t: "dobbeltbundet O" }
    };
    H.brik = function (ctx, g, r, tilstand) {
        var T = H.BRIK[g];
        ctx.save();
        if (tilstand === "tom") {
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "#b9b09a";
            rundt(ctx, r.x, r.y, r.b, r.h, 9);
            ctx.stroke();
            ctx.restore();
            return;
        }
        if (tilstand === "holdt") {
            ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
        }
        rundt(ctx, r.x, r.y, r.b, r.h, 9);
        ctx.fillStyle = tilstand === "paa" ? "#dff0ec" : (tilstand === "over" ? "#ffffff" : "#fbf9f3");
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.lineWidth = tilstand === "paa" ? 2.2 : 1.5;
        ctx.strokeStyle = tilstand === "paa" ? F.GROEN : (tilstand === "over" ? "#8a8170" : "#cfc6b0");
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "700 " + Math.round(Math.min(26, r.h * 0.42)) + "px 'Segoe UI', sans-serif";
        ctx.fillStyle = g === "H" ? F.TEKST : F.GROEN;
        ctx.fillText(T.f, r.x + r.b / 2, r.y + r.h * 0.4);
        ctx.font = font(Math.round(Math.min(14, r.h * 0.24)), "500");
        ctx.fillStyle = "#5b6270";
        ctx.fillText(tilstand === "paa" ? "sidder på kæden" : T.t, r.x + r.b / 2, r.y + r.h * 0.79);
        ctx.restore();
    };

    /* ----- Termometeret (ChatGPT-figuren fra 4. dec. 2026, samme som sc2.1) -------------
       Billedet er 96 x 800: roeret fra 3 % til 90 % af hoejden, kuglen med midte i 93 %.
       Soejlen tegnes af animationen. Skalaen gaar fra lav til hoej (°C) langs roeret. */
    var TERMO = new Image();
    TERMO.src = "foto/termometer.webp?v=19dec";
    H.termometer = function (ctx, x, y, h, temp, lav, hoej) {
        var b = h * 96 / 800, cx = x + b / 2;
        var top = y + h * 0.06, bund = y + h * 0.88;
        var u = NK.klamp((temp - lav) / (hoej - lav), 0, 1), sy = bund - u * (bund - top);
        /* Et moerkt felt i papiret, saa fotoets glas kan ses */
        ctx.save();
        var g = ctx.createLinearGradient(x, 0, x + b, 0);
        g.addColorStop(0, "#151b25");
        g.addColorStop(0.5, "#2a3342");
        g.addColorStop(1, "#151b25");
        rundt(ctx, x, y - 2, b, h + 4, 8);
        ctx.fillStyle = g;
        ctx.fill();
        if (TERMO.complete && TERMO.naturalWidth) {
            /* Termometeret (48 x 1000): den hvide strimmel er 16-33 bred */
            var tb = h * 0.078, e = tb / 48, x0 = cx - 24.5 * e;
            ctx.drawImage(TERMO, x0, y, tb, h);
            ctx.strokeStyle = "rgba(40, 46, 58, 0.7)";
            for (var t = lav; t <= hoej; t += 10) {
                var yy = bund - (t - lav) / (hoej - lav) * (bund - top), stor = t % 50 === 0;
                ctx.lineWidth = stor ? 1.3 : 0.8;
                ctx.beginPath();
                ctx.moveTo(x0 + 16.5 * e, yy);
                ctx.lineTo(x0 + (stor ? 33 : 22) * e, yy);
                ctx.stroke();
            }
            ctx.fillStyle = "#cf2a20";
            ctx.fillRect(x0 + 21.5 * e, sy, 6 * e, y + h * 0.945 - sy);
        }
        ctx.restore();
        return { x: x, y: y, b: b, h: h, cx: cx, top: top, bund: bund, yAf: function (t) { return bund - NK.klamp((t - lav) / (hoej - lav), 0, 1) * (bund - top); } };
    };
}());
