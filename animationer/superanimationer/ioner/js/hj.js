/* =====================================================================
   hj.js - det, de tre scener har til faelles: grundstofferne, atom-
   modellen med skaller, ladningsregnskabet, kuglerne, arket, skiltene
   og ChatGPT-figurerne i bil/

   Ny 5. dec. 2026 (den samlede animation Ioner, Kemibogen C 2.1 og 2.2; Ioners hj.js
   med kuglemodellen fra Ionernes navne).
   Tegnehjaelperne (tekst, formel, papir, skilt) er sc2.2's (T44).
   Atommodellen er bogens figur natriumion.svg, og regnskabet er
   ladningsregnskab.svg: én roed kugle med plus pr. proton og én blaa
   kugle med minus pr. elektron.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = NK.Hj = {};

    H.F = { KAT: "#fbd9d3", KAT_K: "#c0392b", KAT_T: "#7f1d12", AN: "#d9e6fb", AN_K: "#2b5fc7", AN_T: "#163c86",
            PAPIR: "#fbfaf6", PAPIR_K: "#d9d4c6", TEKST: "#1d2433", MAT: "#5f5a4c", GUL: "#f2c53d", GUL_L: "#fff8e1",
            GUL_M: "#8a6510", GROEN: "#0f766e", GROEN_L: "#dcf2ee", LYS: "#e9eef4", GRAA: "#e6e8ec", GRAA_K: "#8b93a1",
            SKAL: "#0f766e", NY: "#e8731a" };
    var F = H.F;

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;
    H.rundt = rundt;

    /* ----- Grundstofferne 1-36 (navnene er bogens) ------------------------------------------
       g: hovedgruppe 1-8, 0 = undergruppe. p: periode. */
    var LISTE = [
        [1, "H", "hydrogen", 1, 1], [2, "He", "helium", 8, 1],
        [3, "Li", "lithium", 1, 2], [4, "Be", "beryllium", 2, 2], [5, "B", "bor", 3, 2], [6, "C", "carbon", 4, 2],
        [7, "N", "nitrogen", 5, 2], [8, "O", "oxygen", 6, 2], [9, "F", "fluor", 7, 2], [10, "Ne", "neon", 8, 2],
        [11, "Na", "natrium", 1, 3], [12, "Mg", "magnesium", 2, 3], [13, "Al", "aluminium", 3, 3], [14, "Si", "silicium", 4, 3],
        [15, "P", "phosphor", 5, 3], [16, "S", "svovl", 6, 3], [17, "Cl", "chlor", 7, 3], [18, "Ar", "argon", 8, 3],
        [19, "K", "kalium", 1, 4], [20, "Ca", "calcium", 2, 4], [21, "Sc", "scandium", 0, 4], [22, "Ti", "titan", 0, 4],
        [23, "V", "vanadium", 0, 4], [24, "Cr", "chrom", 0, 4], [25, "Mn", "mangan", 0, 4], [26, "Fe", "jern", 0, 4],
        [27, "Co", "cobalt", 0, 4], [28, "Ni", "nikkel", 0, 4], [29, "Cu", "kobber", 0, 4], [30, "Zn", "zink", 0, 4],
        [31, "Ga", "gallium", 3, 4], [32, "Ge", "germanium", 4, 4], [33, "As", "arsen", 5, 4], [34, "Se", "selen", 6, 4],
        [35, "Br", "brom", 7, 4], [36, "Kr", "krypton", 8, 4]
    ];
    H.ELEM = LISTE.map(function (r) { return { Z: r[0], s: r[1], navn: r[2], g: r[3], p: r[4] }; });
    var EFTER = {};
    H.ELEM.forEach(function (e) { EFTER[e.s] = e; });
    H.el = function (s) { return EFTER[s] || null; };
    /* Elektronerne i skallerne (2, 8, 8, 2 som i bogen C 1.3) for Z op til 20 */
    H.skaller = function (Z) {
        var ud = [], rest = Z, kap = [2, 8, 8, 2];
        for (var i = 0; i < kap.length && rest > 0; i++) { var n = Math.min(kap[i], rest); ud.push(n); rest -= n; }
        return ud;
    };
    H.stort = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    H.ion = function (s, q) { return s + NK.ladningHaevet(q); };
    /* Ladningen ud fra formlen: "SO₄²⁻" giver -2, "Na⁺" giver 1 */
    H.ladningAf = function (f) {
        var m = /([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/.exec(f || "");
        if (!m) return 0;
        var n = m[1] ? +m[1].replace(/./g, function (c) { return "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c); }) : 1;
        return m[2] === "⁺" ? n : -n;
    };

    /* ----- Tekst ------------------------------------------------------------------------- */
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

    /* Et lyst ark som i bogen */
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

    /* ----- En formel med haevet og saenket skrift (sc2.2) ---------------------------------- */
    var SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", SUPN = "0123456789+−";
    function dele(t) {
        var ud = [], i, c, k;
        for (i = 0; i < t.length; i++) {
            c = t[i];
            if ((k = SUB.indexOf(c)) >= 0) ud.push({ t: String(k), s: "sub" });
            else if ((k = SUP.indexOf(c)) >= 0) ud.push({ t: SUPN[k], s: "sup" });
            else ud.push({ t: c, s: "n" });
        }
        var saml = [];
        ud.forEach(function (d) {
            if (saml.length && saml[saml.length - 1].s === d.s) saml[saml.length - 1].t += d.t;
            else saml.push({ t: d.t, s: d.s });
        });
        return saml;
    }
    H.formelBredde = function (ctx, t, px, v) {
        var b = 0;
        dele(t).forEach(function (d) {
            ctx.save();
            ctx.font = font(d.s === "n" ? px : Math.round(px * 0.66), v || "600");
            b += ctx.measureText(d.t).width;
            ctx.restore();
        });
        return b;
    };
    H.formel = function (ctx, t, x, y, px, farve, just, v) {
        var b = H.formelBredde(ctx, t, px, v), x0 = just === "left" ? x : (just === "right" ? x - b : x - b / 2);
        ctx.save();
        ctx.fillStyle = farve || F.TEKST;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        dele(t).forEach(function (d) {
            var lille = d.s !== "n";
            ctx.font = font(lille ? Math.round(px * 0.66) : px, v || "600");
            var dy = d.s === "sub" ? px * 0.32 : (d.s === "sup" ? -px * 0.38 : 0);
            ctx.fillText(d.t, x0, y + dy);
            x0 += ctx.measureText(d.t).width;
        });
        ctx.restore();
        return b;
    };

    /* Et skilt: lyst, rødt (positiv), blåt (negativ), grønt (ok) eller gult (spørgsmål) */
    H.skilt = function (ctx, t, x, y, px, slags, minB) {
        var bg = F.PAPIR, fg = F.TEKST, kant = F.PAPIR_K;
        if (slags === "ok") { bg = F.GROEN_L; fg = F.GROEN; kant = F.GROEN; }
        if (slags === "kat") { bg = F.KAT; fg = F.KAT_T; kant = F.KAT_K; }
        if (slags === "an") { bg = F.AN; fg = F.AN_T; kant = F.AN_K; }
        if (slags === "graa") { bg = F.GRAA; fg = "#3a414d"; kant = F.GRAA_K; }
        if (slags === "spm") { bg = F.GUL_L; fg = F.GUL_M; kant = "#e0a91a"; }
        ctx.save();
        var b = Math.max(minB || 0, px * 2.2, H.formelBredde(ctx, t, px, "600") + px * 1.1), h = px * 1.8;
        ctx.fillStyle = bg;
        rundt(ctx, x - b / 2, y - h / 2, b, h, 8);
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.lineWidth = slags === "spm" ? 3 : 1.8;
        ctx.stroke();
        H.formel(ctx, t, x, y + 1, px, fg, "center", "600");
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* ----- Kuglerne (R22: én blank kugle pr. ion med formlen inde i) ----------------------
       q > 0 roed, q < 0 blaa, q = 0 graa (et atom), q = null graa med "?" */
    var KUGLE = { kat: ["#ff9f92", "#c23a2d"], an: ["#93d2ff", "#1c68a6"], atom: ["#f4f5f7", "#9aa1ad"], spm: ["#fff3c4", "#c99a1c"] };
    H.kugle = function (ctx, t, q, x, y, r, opt) {
        opt = opt || {};
        var f = KUGLE[q === null ? "spm" : (q > 0 ? "kat" : (q < 0 ? "an" : "atom"))];
        ctx.save();
        ctx.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(1, f[1]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x, y, r + 5, 0, Math.PI * 2);
            ctx.stroke();
        }
        var tt = q === null ? "?" : t;
        var px = opt.px || Math.max(13.5, Math.min(r * 0.8, 1.6 * r / Math.max(1, H.formelBredde(ctx, tt, 20, "700") / 20)));
        H.formel(ctx, tt, x, y + px * 0.02, px, q === 0 ? "#2b313c" : (q === null ? F.GUL_M : "#ffffff"), "center", "700");
        ctx.restore();
    };

    /* En lille kugle med plus (proton) eller minus (elektron), som i ladningsregnskab.svg.
       slags: "p" roed plus, "e" blaa minus, "ny" orange minus, "tom" stiplet cirkel */
    H.ladningKugle = function (ctx, x, y, r, slags) {
        ctx.save();
        if (slags === "tom") {
            ctx.setLineDash([3, 3]);
            ctx.strokeStyle = "rgba(43, 95, 199, 0.75)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x, y, r - 0.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            return;
        }
        var f = slags === "p" ? ["#f08a7e", "#b8321f"] : (slags === "ny" ? ["#ffc58a", "#d4640f"] : ["#7fb3f0", "#2152b5"]);
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(1, f[1]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1.6, r * 0.2);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - r * 0.5, y); ctx.lineTo(x + r * 0.5, y);
        if (slags === "p") { ctx.moveTo(x, y - r * 0.5); ctx.lineTo(x, y + r * 0.5); }
        ctx.stroke();
        ctx.restore();
    };

    /* En elektron i atommodellen: lyseblaa i de inderste skaller, moerkeblaa i den yderste,
       orange, naar den lige er optaget (bogens natriumion.svg og chloridion.svg) */
    H.elektron = function (ctx, x, y, r, slags, lys) {
        ctx.save();
        if (lys) {
            ctx.fillStyle = "rgba(242, 197, 61, 0.55)";
            ctx.beginPath();
            ctx.arc(x, y, r + 7, 0, Math.PI * 2);
            ctx.fill();
        }
        var f = slags === "ny" ? ["#ffc58a", "#d4640f"] : (slags === "inde" ? ["#c9dcfb", "#6f97dc"] : ["#7fb3f0", "#2152b5"]);
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(1, f[1]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(20, 40, 90, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    };

    /* Kernen med atomnummeret og plus */
    H.kerne = function (ctx, x, y, r, Z) {
        ctx.save();
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, "#f08a7e");
        g.addColorStop(1, "#b8321f");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        H.tekst(ctx, Z + "+", x, y + 1, Math.round(r * 0.72), "#ffffff", "center", "700");
    };

    /* ----- ChatGPT-figurerne i bil/ (R27) -------------------------------------------------
       Kilde: NK_Undervisning/animationsforslag/ioner-figurer (mineralvand) og Kemibogens figur
       sammensatte-ioner.svg (de seks hverdagsting). Etiketterne er tomme, saa
       animationen selv skriver paa dem. ETIKET er etikettens plads i broekdele af billedet. */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "bil/" + navn + ".webp"; }
        return b;
    };
    H.klar = function (im) { return im && im.complete && im.naturalWidth > 0; };
    H.MAAL = { cornflakes: [359, 520], tandpasta: [520, 377], natriummetal: [286, 520], mineralvand: [200, 700], kridt: [259, 178], salmiak: [259, 190] };
    H.ETIKET = { cornflakes: [0.05, 0.095, 0.82, 0.27], natriummetal: [0.09, 0.49, 0.78, 0.21], mineralvand: [0.06, 0.43, 0.88, 0.45] };
    Object.keys(H.MAAL).forEach(H.bil);

    /* Tegn en figur med bunden paa y og hoejden h. Giver kassen. Reserve: en enkel kasse. */
    H.figur = function (ctx, navn, cx, bund, h, lys) {
        var m = H.MAAL[navn], b = h * m[0] / m[1], x = cx - b / 2, y = bund - h, im = H.bil(navn);
        if (H.klar(im)) ctx.drawImage(im, x, y, b, h);
        else {
            ctx.save();
            ctx.fillStyle = "#d8d2c2";
            rundt(ctx, x + b * 0.1, y + h * 0.1, b * 0.8, h * 0.9, 8);
            ctx.fill();
            ctx.restore();
        }
        var k = { x: x, y: y, b: b, h: h };
        if (lys) {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            rundt(ctx, x - 6, y - 6, b + 12, h + 12, 12);
            ctx.stroke();
            ctx.restore();
        }
        return k;
    };
    H.etiketKasse = function (navn, k) {
        var e = H.ETIKET[navn];
        return e ? { x: k.x + e[0] * k.b, y: k.y + e[1] * k.h, b: e[2] * k.b, h: e[3] * k.h } : null;
    };

    /* ----- Kuglemodellen af en sammensat ion (bogens sammensatte-ioner.svg) ------------- */
    var ATOMF = { O: ["#ff8a7a", "#c0281a", "#fff"], S: ["#ffe58a", "#c99a14", "#3a2c00"], C: ["#8a8f99", "#2f333b", "#fff"],
                  N: ["#8fb0ff", "#2346b8", "#fff"], P: ["#ffc07a", "#d56a12", "#3a1c00"], H: ["#ffffff", "#c3c8d0", "#2b313c"] };
    H.atomKugle = function (ctx, s, x, y, r) {
        var f = ATOMF[s] || ATOMF.C;
        ctx.save();
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(1, f[1]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, s, x, y + 1, Math.round(r * 0.8), f[2], "center", "700");
    };
    /* model: { midt: "S", rundt: ["O","O","O","O"], q: -2 } eller OH: { midt: "O", rundt: ["H"], q: -1 } */
    H.ionModel = function (ctx, m, cx, cy, sk) {
        sk = sk || 1;
        /* Atomerne roerer hinanden og gaar lidt ind i hinanden, som i en kalotmodel
           (Niels 5. dec. 2026: intet mellemrum mellem H og N) */
        var n = m.rundt.length, R = 30 * sk, r0 = 34 * sk, pos = [], i, v;
        var rOm = m.rundt[0] === "H" ? R * 0.72 : R, d = (r0 + rOm) * 0.86;
        if (n === 1) pos = [[d, 0]];
        else if (n === 3) for (i = 0; i < 3; i++) { v = -Math.PI / 2 + i * 2 * Math.PI / 3; pos.push([d * Math.cos(v), d * Math.sin(v)]); }
        else for (i = 0; i < 4; i++) { v = -3 * Math.PI / 4 + i * Math.PI / 2; pos.push([d * Math.cos(v), d * Math.sin(v)]); }
        var mx = n === 1 ? -d / 2 : 0;
        /* Bagerste foerst: de oeverste kugler */
        var alle = pos.map(function (p, k) { return { s: m.rundt[k], x: cx + mx + p[0], y: cy + p[1], r: rOm }; });
        alle.filter(function (a) { return a.y < cy; }).forEach(function (a) { H.atomKugle(ctx, a.s, a.x, a.y, a.r); });
        H.atomKugle(ctx, m.midt, cx + mx, cy, r0);
        alle.filter(function (a) { return a.y >= cy; }).forEach(function (a) { H.atomKugle(ctx, a.s, a.x, a.y, a.r); });
        var ud = 0, op = r0;
        alle.forEach(function (a) { ud = Math.max(ud, Math.abs(a.x - cx) + a.r); op = Math.max(op, Math.abs(a.y - cy) + a.r); });
        ud = Math.max(ud, Math.abs(mx) + r0);
        /* Klammen og ladningen (rammen viser, at ladningen gaelder hele ionen) */
        var bx = ud + 12, by = op + 10;
        var kat = m.q > 0;
        ctx.save();
        ctx.strokeStyle = kat ? F.KAT_K : F.AN_K;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - bx + 12, cy - by); ctx.lineTo(cx - bx, cy - by); ctx.lineTo(cx - bx, cy + by); ctx.lineTo(cx - bx + 12, cy + by);
        ctx.moveTo(cx + bx - 12, cy - by); ctx.lineTo(cx + bx, cy - by); ctx.lineTo(cx + bx, cy + by); ctx.lineTo(cx + bx - 12, cy + by);
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, NK.ladningstekst(m.q), cx + bx + 6, cy - by + 6, 24 * Math.min(1, sk + 0.2), kat ? F.KAT_K : F.AN_K, "left", "700");
        return { x: cx - bx, y: cy - by, b: 2 * bx, h: 2 * by };
    };

    var MAAL_CTX = null;
    H.maalCtx = function () { if (!MAAL_CTX) MAAL_CTX = document.createElement("canvas").getContext("2d"); return MAAL_CTX; };
    H.ease = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    H.inde = function (pt, r, m) { m = m || 0; return pt.x >= r.x - m && pt.x <= r.x + r.b + m && pt.y >= r.y - m && pt.y <= r.y + r.h + m; };
    H.froe = function (s) {
        var x = s >>> 0;
        return function () {
            x = (x + 0x6D2B79F5) >>> 0;
            var t = x;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    };
}());
