/* =====================================================================
   tegning.js - atomerne og den gule ring om det, kortet handler om
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = {};

    /* En rolig gul ring om det, teksten paa kortet handler om */
    T.omRing = function (ctx, x, y, b, h, r) {
        ctx.save();
        NK.rundtRekt(ctx, x - 9, y - 9, b + 18, h + 18, (r || 14) + 2);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "rgba(242, 197, 61, 0.22)";
        ctx.stroke();
        NK.rundtRekt(ctx, x - 6, y - 6, b + 12, h + 12, r || 14);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#f2c53d";
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Kugler med lys og skygge ---------------------------------------------
       Farverne: lys, mellem, moerk og kant. Atomernes farver er Kemibogens
       (H hvid, O roed, C graa). */
    var KUGLE = {
        H: ["#ffffff", "#e9eef0", "#a9b6b8", "#7f8c8e"],
        O: ["#ff9a86", "#e5533d", "#a93226", "#7c2219"],
        C: ["#9aa3ae", "#4b5563", "#262d38", "#151a22"],
        Hb: ["#b46a86", "#6e2346", "#3d1028", "#2a0a1b"],
        HbO2: ["#ff9a8c", "#d8343c", "#8e1622", "#5e0d16"]
    };
    T.KUGLE = KUGLE;

    T.kugle = function (ctx, x, y, r, slags, alfa) {
        var f = KUGLE[slags] || KUGLE.C;
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha = alfa;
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
        ctx.restore();
    };

    NK.Tegn = T;
}());
