/* =====================================================================
   tegning.js - det, fanerne tegner

   Fra sc7.2: rummet og bordet, hverdagsstofferne, pH-metret med
   elektroden og reagensflasken, og hylden til pH-metret. Funktionerne
   tegner én ting et bestemt sted og husker intet selv; fanen bestemmer,
   hvor tingene staar. Beregningen staar paa tavlen (js/tavle.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = {};
    var MAAL = NK.Sprites.MAAL;
    var SKRIFT = "'Segoe UI', sans-serif";

    function font(vaegt, px) { return vaegt + " " + px + "px " + SKRIFT; }
    T.font = font;

    /* ----- Rummet og bordet (som sc7.2) -------------------------------------- */
    T.rum = function (ctx, W, H, gulvY) {
        var g = ctx.createLinearGradient(0, 0, 0, gulvY);
        g.addColorStop(0, "#262833");
        g.addColorStop(1, "#1b1d24");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, gulvY);
        ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
        for (var x = 0; x < W; x += 64) ctx.fillRect(x, 0, 1, gulvY);
        ctx.fillStyle = "#121318";
        ctx.fillRect(0, gulvY, W, H - gulvY);
        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        ctx.fillRect(0, gulvY, W, 2);
    };

    T.bord = function (ctx, x0, x1, y, gulv) {
        var plade = 12;
        ctx.fillStyle = "#2a2e37";
        ctx.fillRect(x0, y + plade, x1 - x0, gulv - y - plade);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
        ctx.lineWidth = 1;
        var doer = Math.max(120, (x1 - x0) / 6);
        for (var x = x0 + doer; x < x1 - 20; x += doer) {
            ctx.beginPath();
            ctx.moveTo(Math.round(x) + 0.5, y + plade + 6);
            ctx.lineTo(Math.round(x) + 0.5, gulv);
            ctx.stroke();
        }
        ctx.fillStyle = "#3b404c";
        ctx.fillRect(x0, y, x1 - x0, plade);
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(x0, y, x1 - x0, 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(x0, y + plade, x1 - x0, 4);
    };

    /* ----- Hylden, pH-metret staar paa --------------------------------------- */
    T.hylde = function (ctx, x0, x1, y) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(x0 + 3, y + 9, x1 - x0 - 6, 5);
        ctx.fillStyle = "#4a4f5c";
        NK.rundtRekt(ctx, x0, y, x1 - x0, 9, 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 2);
        ctx.restore();
    };

    /* ----- Hverdagsstofferne (som sc7.2) ---------------------------------------- */
    T.stofBredde = function (h) { return h * 100 / 120; };

    /* Figurrunde 4. dec. 2026: ChatGPT-figurerne i bil/ (de seks første er
       de samme som i sc7.2). Tallet er figurens hoejde i forhold til kassens
       hoejde h; brede figurer begraenses af kassens bredde. */
    var STOF_BIL = { citron: 0.72, cola: 0.9, kaffe: 0.84, maelk: 1, natron: 0.86, afloebsrens: 1,
        mavesaft: 0.92, oel: 1, regnvand: 1, blod: 0.96, saebevand: 0.86, klorin: 1,
        energidrik: 0.82, danskvand: 0.96 };
    T.STOF_BIL = STOF_BIL;

    T.stof = function (ctx, id, cx, bund, h, v) {
        v = v || {};
        var b = T.stofBredde(h);
        var top = bund - h * 118 / 120;
        ctx.save();
        if (v.alfa !== undefined) ctx.globalAlpha *= NK.klamp(v.alfa, 0, 1);
        if (v.lys) {
            var g = ctx.createRadialGradient(cx, bund - h * 0.45, h * 0.1, cx, bund - h * 0.45, h * 0.62);
            g.addColorStop(0, "rgba(242, 197, 61, " + (0.4 * v.lys) + ")");
            g.addColorStop(1, "rgba(242, 197, 61, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(cx - h * 0.7, bund - h * 1.1, h * 1.4, h * 1.2);
        }
        var im = STOF_BIL[id] ? NK.Sprites.bil(id) : null;
        if (im) {
            /* Figuren staar paa bordet med en blød skygge under sig */
            var bh = h * STOF_BIL[id], bb = bh * im.width / im.height;
            if (bb > b * 1.12) { bb = b * 1.12; bh = bb * im.height / im.width; }
            ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
            ctx.beginPath();
            ctx.ellipse(cx, bund - 1, bb * 0.46, Math.max(2, h * 0.03), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(im, cx - bb / 2, bund - bh, bb, bh);
        } else NK.Sprites.tegn(ctx, id, cx - b / 2, top, b, h);
        ctx.restore();
    };

    /* Navnet under et stof */
    T.navn = function (ctx, tekst, cx, y, px, v) {
        v = v || {};
        NK.tekst(ctx, tekst, cx, y, {
            font: font(v.vaegt || "700", px), justering: "center", linje: "top",
            farve: v.farve || "#dde3ea", kant: true, kantBredde: 3
        });
    };

    /* ----- pH-metret og elektroden (som sc7.2) -------------------------------------
       Figurrunde 4. dec. 2026: pH-metret og elektroden fra ChatGPT (de samme
       billeder som i sc7.2). Displayets vindue (venstre, hoejre, top, bund) og
       stikket foroven er maalt i billedet som broekdele af bredden og hoejden. */
    var PHM = { dV: 0.121, dH: 0.881, dT: 0.178, dB: 0.473, stikX: 0.5, stikY: 0.01 };
    T.phmeter = function (ctx, x, bund, h, tekst, v) {
        v = v || {};
        var im = NK.Sprites.bil("phmeter");
        if (im) return T.phmeterBil(ctx, im, x, bund, h, tekst, v);
        var m = MAAL.phmeter, k = h / m.h, b = m.b * k;
        var x0 = x - b / 2, y0 = bund - h;
        NK.Sprites.tegn(ctx, "phmeter", x0, y0, b, h);
        var dx = x0 + m.displayX * k, dy = y0 + m.displayY * k;
        ctx.save();
        ctx.fillStyle = "#26311f";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var s = NK.passendeSkrift(ctx, tekst, m.displayB * k * 0.86, m.displayH * k * 0.62, 9, "700");
        ctx.font = "700 " + s + "px Consolas, 'Courier New', monospace";
        ctx.fillText(tekst, dx + 3 * k, dy + 3 * k);
        if (v.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.4 + 0.5 * v.lys) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, x0 - 3, y0 - 3, b + 6, h + 6, 14 * k + 3);
            ctx.stroke();
        }
        ctx.restore();
        return { x: x0 + m.ledning.x * k, y: y0 + m.ledning.y * k };
    };

    T.phmeterBil = function (ctx, im, x, bund, h, tekst, v) {
        var b = h * im.width / im.height, x0 = x - b / 2, y0 = bund - h;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath();
        ctx.ellipse(x, bund - 1, b * 0.46, Math.max(2, h * 0.025), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(im, x0, y0, b, h);
        /* Tallene i displayet */
        var dx0 = x0 + PHM.dV * b, dx1 = x0 + PHM.dH * b, dy0 = y0 + PHM.dT * h, dy1 = y0 + PHM.dB * h;
        ctx.fillStyle = "#1f2a1c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        /* Skriften maales i den skrift, der tegnes med, saa "--,--" ikke stikker ud */
        var s = (dy1 - dy0) * 0.7;
        ctx.font = "700 " + s + "px Consolas, 'Courier New', monospace";
        var tb = ctx.measureText(tekst).width;
        if (tb > (dx1 - dx0) * 0.88) {
            s = Math.max(8, s * (dx1 - dx0) * 0.88 / tb);
            ctx.font = "700 " + s + "px Consolas, 'Courier New', monospace";
        }
        ctx.fillText(tekst, (dx0 + dx1) / 2, (dy0 + dy1) / 2 + 1);
        if (v.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.4 + 0.5 * v.lys) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, x0 - 3, y0 - 3, b + 6, h + 6, b * 0.16);
            ctx.stroke();
        }
        ctx.restore();
        return { x: x0 + PHM.stikX * b, y: y0 + PHM.stikY * h };
    };

    T.elektrode = function (ctx, fra, x, y, l) {
        var top = y - l;
        ctx.save();
        ctx.strokeStyle = "#2a2d33";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fra.x, fra.y);
        ctx.bezierCurveTo(fra.x, fra.y - 60, x, top - 70, x, top);
        ctx.stroke();
        var im = NK.Sprites.bil("elektrode");
        if (im) {
            /* ChatGPT's elektrode: toppen ved ledningen, kuglen i (x, y) */
            var eb = l * im.width / im.height;
            ctx.drawImage(im, x - eb / 2, top, eb, l);
            ctx.restore();
            return;
        }
        ctx.fillStyle = "#2a2d33";
        NK.rundtRekt(ctx, x - 4, top - 4, 8, l * 0.28 + 4, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(220, 236, 248, 0.35)";
        ctx.strokeStyle = "rgba(220, 236, 248, 0.9)";
        ctx.lineWidth = 1.3;
        NK.rundtRekt(ctx, x - 3.5, top + l * 0.28, 7, l * 0.72 - 5, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - 4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Reagensflasken (som sc7.2) ---------------------------------------------
       Bunden i (cx, bund), bredden b. linjer: etikettens tekst [{ t, px, vaegt }] */
    /* Figurrunde 4. dec. 2026: reagensflasken fra ChatGPT med en blank
       etiket og klar vaeske (samme for alle syrer og baser). Etiketten
       (venstre, hoejre, top, bund) og halsen er maalt i billedet som
       broekdele af bredden og hoejden. */
    var FLASKE = { eV: 0.062, eH: 0.936, eT: 0.549, eB: 0.841, hals: 0.18 };
    T.flaske = function (ctx, cx, bund, b, linjer, farve, v) {
        v = v || {};
        var m = MAAL.flaske, k = b / m.b, h = m.h * k;
        var x0 = cx - b / 2, y0 = bund - m.bund * k;
        var im = NK.Sprites.bil("flaske");
        if (im) {
            var fh = h * 0.98, fb = fh * im.width / im.height, fx = cx - fb / 2, fy = bund - fh;
            ctx.save();
            if (v.lys) {
                ctx.strokeStyle = "rgba(242, 197, 61, " + (0.45 + 0.5 * v.lys) + ")";
                ctx.lineWidth = 3;
                NK.rundtRekt(ctx, fx - 5, fy + fh * 0.2, fb + 10, fh * 0.8 + 4, 12 * k);
                ctx.stroke();
            }
            ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
            ctx.beginPath();
            ctx.ellipse(cx, bund - 1, fb * 0.46, Math.max(2, fh * 0.025), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(im, fx, fy, fb, fh);
            /* Teksten paa etiketten */
            var ex = fx + (FLASKE.eV + FLASKE.eH) / 2 * fb, eb = (FLASKE.eH - FLASKE.eV) * fb * 0.86;
            var sum = 0;
            linjer.forEach(function (l) { sum += l.px * 1.2; });
            var ly = fy + (FLASKE.eT + FLASKE.eB) / 2 * fh - sum / 2;
            linjer.forEach(function (l) {
                ctx.fillStyle = l.farve || "#1c1f26";
                ctx.textAlign = "center";
                ctx.textBaseline = "top";
                NK.passendeSkrift(ctx, l.t, eb, l.px, 8, l.vaegt || "700");
                ctx.fillText(l.t, ex, ly);
                ly += l.px * 1.2;
            });
            ctx.restore();
            return { x: fx, y: fy, b: fb, h: fh, halsY: fy + FLASKE.hals * fh };
        }
        ctx.save();
        if (v.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.45 + 0.5 * v.lys) + ")";
            ctx.lineWidth = 3;
            NK.rundtRekt(ctx, x0 + 4 * k, y0 + 18 * k, b - 8 * k, (m.bund - 14) * k, 12 * k);
            ctx.stroke();
        }
        ctx.fillStyle = farve || "rgba(214, 234, 248, 0.22)";
        NK.rundtRekt(ctx, x0 + m.indV * k, y0 + 58 * k, (m.indH - m.indV) * k, (m.indBund - 58) * k, 8 * k);
        ctx.fill();
        ctx.restore();
        NK.Sprites.tegn(ctx, "flaske", x0, y0, b, h);
        var ex = x0 + (m.etiketV + m.etiketH) / 2 * k;
        var eb = (m.etiketH - m.etiketV) * k;
        var ialt = 0;
        linjer.forEach(function (l) { ialt += l.px * 1.2; });
        var y = y0 + (m.etiketTop + m.etiketBund) / 2 * k - ialt / 2;
        linjer.forEach(function (l) {
            ctx.save();
            ctx.fillStyle = l.farve || "#1c1f26";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            NK.passendeSkrift(ctx, l.t, eb * 0.9, l.px, 8, l.vaegt || "700");
            ctx.fillText(l.t, ex, y);
            ctx.restore();
            y += l.px * 1.2;
        });
        return { x: x0, y: y0, b: b, h: h, halsY: y0 + 22 * k };
    };

    NK.Tegn = T;
}());
