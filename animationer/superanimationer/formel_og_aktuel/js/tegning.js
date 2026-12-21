/* =====================================================================
   tegning.js - glasudstyret, fanerne tegner

   Krukken, spatlen, vaegten, maalekolben, flasken og literglasset.
   Funktionerne tegner én ting et bestemt sted og husker intet selv.
   Tegningerne er de samme som i sc6.1. Ionerne, luppen og baegerglassene
   paa fane 3 staar i hj.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = {};
    var MAAL = NK.Sprites.MAAL;
    var SKRIFT = "Lexend, 'Segoe UI', sans-serif";
    var DISPLAY = "Consolas, 'Courier New', monospace";

    function font(vaegt, px) { return vaegt + " " + px + "px " + SKRIFT; }
    T.font = font;

    /* ----- Farver --------------------------------------------------------- */
    function rgb(hex) {
        var h = hex.replace("#", "");
        return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
    }

    /* t > 0 blander mod hvid, t < 0 mod sort */
    function nuance(hex, t) {
        var c = rgb(hex), maal = t > 0 ? 255 : 0, a = Math.abs(t);
        return "rgb(" + c.map(function (v) { return Math.round(v + (maal - v) * a); }).join(",") + ")";
    }
    T.nuance = nuance;

    function rgba(hex, a) {
        var c = rgb(hex);
        return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
    }
    T.rgba = rgba;

    function lys(hex) {
        var c = rgb(hex);
        return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 150;
    }
    T.lys = lys;

    /* Et fast pseudo-tilfaeldigt tal, saa ting ikke danser */
    function froe(n) {
        var s = (n * 7919 + 104729) % 233280;
        return function () {
            s = (s * 9301 + 49297) % 233280;
            return s / 233280;
        };
    }
    T.froe = froe;

    /* Opløsningens farve: vand, der bliver mere farvet, jo hoejere c er.
       Farveløse stoffer ser ud som vand. */
    var VAND = [176, 212, 240];
    T.vaeske = function (st, c) {
        if (!st || !st.opl || !(c > 0)) return "rgba(" + VAND.join(",") + ",0.22)";
        var t = Math.pow(NK.klamp(c / st.cFuld, 0, 1), 0.6);
        var f = rgb(st.opl);
        var m = VAND.map(function (v, i) { return Math.round(v + (f[i] - v) * t); });
        return "rgba(" + m.join(",") + "," + (0.24 + 0.62 * t).toFixed(3) + ")";
    };

    T.krukkeBredde = function (h) { return h * MAAL.pulverglas.b / MAAL.pulverglas.h; };

    T.krukke = function (ctx, x, y, h, st, v) {
        v = v || {};
        var M = MAAL.pulverglas, k = h / M.h, b = M.b * k;
        var x0 = x - b / 2, y0 = y - M.bund * k;
        ctx.save();
        skygge(ctx, x, y, b);
        if (v.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.35 + 0.5 * v.lys) + ")";
            ctx.lineWidth = Math.max(2, 3 * k);
            NK.rundtRekt(ctx, x0 + 2 * k, y0 - 3 * k, b - 4 * k, h + 5 * k, 14 * k);
            ctx.stroke();
        }
        var iv = x0 + M.indV * k, ih = x0 + M.indH * k, it = y0 + M.indTop * k, ib = y0 + M.indBund * k;
        var fyld = v.fyld === undefined ? 0.9 : v.fyld;
        var top = ib - (ib - it) * fyld;
        ctx.save();
        NK.rundtRekt(ctx, iv, it, ih - iv, ib - it, M.indR * k);
        ctx.clip();
        var g = ctx.createLinearGradient(0, top, 0, ib);
        g.addColorStop(0, nuance(st.pulver, 0.1));
        g.addColorStop(1, nuance(st.pulver, -0.2));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(iv, top + 4 * k);
        ctx.quadraticCurveTo((iv + ih) / 2, top - 5 * k, ih, top + 3 * k);
        ctx.lineTo(ih, ib);
        ctx.lineTo(iv, ib);
        ctx.closePath();
        ctx.fill();
        var r = froe(st.id.length * 13 + st.M % 97);
        for (var i = 0; i < 70; i++) {
            var lyst = r() < 0.5;
            ctx.fillStyle = lyst ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.16)";
            ctx.fillRect(iv + r() * (ih - iv), top + r() * (ib - top), 1.4, 1.4);
        }
        ctx.restore();
        NK.Sprites.tegn(ctx, "pulverglas", x0, y0, b, h);
        var e = { x: x0 + M.etiketV * k, y: y0 + M.etiketTop * k, b: (M.etiketH - M.etiketV) * k, h: (M.etiketBund - M.etiketTop) * k };
        ctx.fillStyle = "#fbfbf7";
        NK.rundtRekt(ctx, e.x, e.y, e.b, e.h, 3 * k);
        ctx.fill();
        if (v.fremhaev) {
            ctx.fillStyle = "rgba(242, 197, 61, " + (0.45 * v.fremhaev) + ")";
            ctx.fill();
        }
        /* Papiret foelger krukkens runding */
        var pg = ctx.createLinearGradient(e.x, 0, e.x + e.b, 0);
        pg.addColorStop(0, "rgba(40, 46, 60, 0.42)");
        pg.addColorStop(0.1, "rgba(40, 46, 60, 0.1)");
        pg.addColorStop(0.3, "rgba(40, 46, 60, 0)");
        pg.addColorStop(0.72, "rgba(40, 46, 60, 0.04)");
        pg.addColorStop(0.9, "rgba(40, 46, 60, 0.16)");
        pg.addColorStop(1, "rgba(40, 46, 60, 0.48)");
        var papir = pg;
        ctx.strokeStyle = v.fremhaev ? "rgba(242, 197, 61, 0.95)" : "rgba(0, 0, 0, 0.25)";
        ctx.lineWidth = v.fremhaev ? 2.5 : 1;
        ctx.stroke();
        ctx.fillStyle = lys(st.pulver) ? "#9aa3ad" : st.pulver;
        ctx.fillRect(e.x + 1, e.y + 1, e.b - 2, Math.max(3, e.h * 0.1));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#1c1f26";
        var ib2 = e.b * 0.92, t0 = e.y + Math.max(3, e.h * 0.1);
        var rest = e.h - (t0 - e.y);
        NK.passendeSkrift(ctx, st.formel, ib2, NK.klamp(rest * 0.36, 12, 30), 10, "700");
        ctx.fillText(st.formel, e.x + e.b / 2, t0 + rest * 0.25);
        var l3 = v.linje3 !== undefined ? v.linje3 : NK.komma(st.M) + " g/mol";
        NK.passendeSkrift(ctx, st.navn, ib2, NK.klamp(rest * 0.22, 11, 16), 10, "600");
        ctx.fillStyle = "#4a4f5a";
        ctx.fillText(st.navn, e.x + e.b / 2, t0 + rest * (l3 ? 0.56 : 0.68));
        if (l3) {
            NK.passendeSkrift(ctx, l3, ib2, NK.klamp(rest * 0.24, 11, 16), 10, "700");
            ctx.fillStyle = v.linje3Farve || "#1d7a48";
            ctx.fillText(l3, e.x + e.b / 2, t0 + rest * 0.84);
        }
        ctx.fillStyle = papir;
        NK.rundtRekt(ctx, e.x, e.y, e.b, e.h, 3 * k);
        ctx.fill();
        ctx.restore();
        return { x: x0, y: y0, b: b, h: h, etiket: e };
    };

    /* ----- Vaegten og pulveret i vejebaaden (som sc5.5) ------------------------------ */
    /* Pulverets foto er graat og farves her, én gang pr. farve */
    var FARVET = {};
    function pulverFoto(farve) {
        if (FARVET[farve]) return FARVET[farve];
        var im = NK.Sprites.foto("pulver");
        if (!im) return null;
        var c = document.createElement("canvas"), x;
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        x = c.getContext("2d");
        x.drawImage(im, 0, 0);
        x.globalCompositeOperation = "multiply";
        x.fillStyle = farve;
        x.fillRect(0, 0, c.width, c.height);
        x.globalCompositeOperation = "destination-in";
        x.drawImage(im, 0, 0);
        return (FARVET[farve] = c);
    }
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }

    T.vaegtHoejde = function (b) { return MAAL.vaegt.h * b / MAAL.vaegt.b; };

    T.vaegt = function (ctx, x, y, b, tekst, v) {
        v = v || {};
        var M = MAAL.vaegt, k = b / M.b, h = M.h * k;
        var x0 = x - b / 2, y0 = y - M.bund * k;
        skygge(ctx, x, y, b);
        NK.Sprites.tegn(ctx, "vaegt", x0, y0, b, h);
        var dx = x0 + M.dispV * k, dy = y0 + M.dispTop * k, db = (M.dispH - M.dispV) * k, dh = (M.dispBund - M.dispTop) * k;
        ctx.save();
        ctx.fillStyle = v.lys ? "rgba(125, 240, 192, " + (0.1 + 0.12 * v.lys) + ")" : "rgba(125, 240, 192, 0.06)";
        ctx.fillRect(dx + 2, dy + 2, db - 4, dh - 4);
        ctx.fillStyle = v.roed ? "#ff9d8f" : "#7df0c0";
        ctx.shadowColor = v.roed ? "rgba(255, 140, 120, 0.6)" : "rgba(125, 240, 192, 0.6)";
        ctx.shadowBlur = 6;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        var px = NK.klamp(dh * 0.74, 12, 30);
        ctx.font = "700 " + px + "px " + DISPLAY;
        var t = tekst || "";
        while (px > 8 && ctx.measureText(t).width > db - 10) { px -= 0.5; ctx.font = "700 " + px + "px " + DISPLAY; }
        ctx.fillText(t, dx + db - 6, dy + dh / 2 + 1);
        ctx.restore();
        return { x: x, y: y0 + M.skaalY * k, b: M.skaalB * k, k: k, top: y0, h: h };
    };

    T.bunke = function (ctx, x, y, bb, st, t, hoejde, nr) {
        var M = MAAL.vejebaad, k = bb / M.b, h = M.h * k;
        var x0 = x - bb / 2, y0 = y - M.bund * k;
        var bundY = y0 + M.indBund * k;
        var tt = Math.sqrt(NK.klamp(t, 0, 1));
        var hh = hoejde * tt;
        var ix0 = x0 + (M.indV + 4) * k, ix1 = x0 + (M.indH - 4) * k;
        var bredde = (ix1 - ix0) * (0.45 + 0.55 * tt);
        var a0 = x - bredde / 2, a1 = x + bredde / 2;
        ctx.save();
        var foran = NK.Sprites.foto("vejebaad_for"), foto = pulverFoto(nuance(st.pulver, 0.06));
        if (foran) NK.Sprites.tegn(ctx, "vejebaad", x0, y0, bb, h);
        if (hh > 0.5 && foto) ctx.drawImage(foto, a0, bundY - hh, bredde, hh + 2 * k);
        else if (hh > 0.5) {
            var g = ctx.createLinearGradient(0, bundY - hh, 0, bundY);
            g.addColorStop(0, nuance(st.pulver, 0.12));
            g.addColorStop(1, nuance(st.pulver, -0.22));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(a0, bundY + 2);
            ctx.quadraticCurveTo(a0 + bredde * 0.18, bundY - hh * 0.55, x - bredde * 0.12, bundY - hh * 0.96);
            ctx.quadraticCurveTo(x, bundY - hh * 1.06, x + bredde * 0.12, bundY - hh * 0.96);
            ctx.quadraticCurveTo(a1 - bredde * 0.18, bundY - hh * 0.55, a1, bundY + 2);
            ctx.closePath();
            ctx.fill();
            ctx.save();
            ctx.clip();
            var r = froe((nr || 0) + 17);
            for (var i = 0; i < 110; i++) {
                var lyst = r() < 0.45;
                ctx.fillStyle = lyst ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.18)";
                var s = lyst ? 1.3 : 1.8;
                ctx.fillRect(a0 + r() * bredde, bundY - r() * hh * 1.05, s, s);
            }
            ctx.restore();
        }
        if (foran) ctx.drawImage(foran, x0, y0, bb, h);
        else NK.Sprites.tegn(ctx, "vejebaad", x0, y0, bb, h);
        ctx.restore();
    };

    /* En lille bunke pulver (paa spatlen, paa vej ned, paa bunden) */
    T.pulver = function (ctx, x, y, b, h, st, nr) {
        if (b < 1 || h < 0.5) return;
        var foto = pulverFoto(nuance(st.pulver, 0.06));
        if (foto) { ctx.drawImage(foto, x - b / 2, y - h, b, h); return; }
        ctx.save();
        var g = ctx.createLinearGradient(0, y - h, 0, y);
        g.addColorStop(0, nuance(st.pulver, 0.15));
        g.addColorStop(1, nuance(st.pulver, -0.2));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - b / 2, y);
        ctx.quadraticCurveTo(x - b * 0.3, y - h, x, y - h);
        ctx.quadraticCurveTo(x + b * 0.3, y - h, x + b / 2, y);
        ctx.closePath();
        ctx.fill();
        var r = froe((nr || 0) + 5);
        for (var i = 0; i < Math.min(60, b * 0.8); i++) {
            ctx.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.18)";
            ctx.fillRect(x - b * 0.4 + r() * b * 0.8, y - r() * h * 0.9, 1.3, 1.3);
        }
        ctx.restore();
    };

    /* En vandstraale fra (x, y0) ned til y1 */
    T.straale = function (ctx, x, y0, y1, b, farve, tid) {
        if (y1 <= y0) return;
        ctx.save();
        var g = ctx.createLinearGradient(x - b / 2, 0, x + b / 2, 0);
        g.addColorStop(0, farve || "rgba(170, 215, 250, 0.55)");
        g.addColorStop(0.5, "rgba(230, 245, 255, 0.85)");
        g.addColorStop(1, farve || "rgba(170, 215, 250, 0.55)");
        ctx.fillStyle = g;
        ctx.beginPath();
        var w = Math.sin((tid || 0) * 20) * 0.6;
        ctx.moveTo(x - b / 2, y0);
        ctx.lineTo(x + b / 2, y0);
        ctx.lineTo(x + b * 0.4 + w, y1);
        ctx.lineTo(x - b * 0.4 + w, y1);
        ctx.closePath();
        ctx.fill();
        /* Plask */
        ctx.fillStyle = "rgba(230, 245, 255, 0.6)";
        for (var i = 0; i < 3; i++) {
            var a = (tid * 7 + i * 2.1) % 1;
            ctx.beginPath();
            ctx.arc(x + (i - 1) * b * 0.9 * a, y1 - 3 * a, 1.6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    };

    /* ----- Spatlen: bladets midte i (x, y), b er bredden. pulver: 0-1 ------------ */
    T.spatel = function (ctx, x, y, b, vinkel, st, pulver) {
        var M = MAAL.spatel, k = b / M.b;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(vinkel || 0);
        NK.Sprites.tegn(ctx, "spatel", -M.bladX * k, -M.bladY * k, b, M.h * k);
        if (pulver > 0.01) T.pulver(ctx, 1 * k, 1 * k, 24 * k, 10 * k * Math.sqrt(pulver), st, 9);
        ctx.restore();
    };

    /* ----- Maalekolben ------------------------------------------------------------------
       (cx, y): midten og bunden. h: hoejden. v: { fyld (0-1 af rumfanget
       op til maerket; over 1 er over maerket), farve, tekst (rumfanget),
       etiket ([linjer] eller null), lys, pulver (mol paa bunden), st }. */
    T.kolbeGeo = function (cx, y, h) {
        var M = MAAL.maalekolbe, k = h / M.h, b = M.b * k;
        var x0 = cx - b / 2, y0 = y - M.bund * k;
        return { k: k, x0: x0, y0: y0, b: b, h: h, cx: cx,
                 hals: { x: cx, y: y0 + M.halsTop * k }, maerke: y0 + M.maerke * k,
                 boble: { x: cx, y: y0 + M.bobleY * k, r: M.bobleR * k }, bund: y0 + M.bundY * k };
    };

    /* Boblens inderside som sti (med uret, som rektanglet for halsen, saa de
       laegges sammen i klippet). MAAL.maalekolbe.indre er maalt i ChatGPT-kolben
       (figurrunde 4. dec. 2026); uden den er boblen en cirkel som i SVG'en. */
    function kolbeBoble(ctx, g) {
        var M = MAAL.maalekolbe, k = g.k, L = M.indre, i;
        if (!L) {
            ctx.arc(g.boble.x, g.boble.y, g.boble.r, 0, Math.PI * 2);
            return;
        }
        ctx.moveTo(g.cx - L[0][1] * k, g.y0 + L[0][0] * k);
        for (i = 0; i < L.length; i++) ctx.lineTo(g.cx + L[i][1] * k, g.y0 + L[i][0] * k);
        for (i = L.length - 1; i >= 0; i--) ctx.lineTo(g.cx - L[i][1] * k, g.y0 + L[i][0] * k);
        ctx.closePath();
    }

    function kolbeNiveau(g, f) {
        var M = MAAL.maalekolbe, k = g.k;
        var yb = M.bundY, yh = M.halsBund, ym = M.maerke;
        var y;
        if (f <= 0.88) y = yb - (yb - yh) * (f / 0.88);
        else y = yh - (yh - ym) * ((f - 0.88) / 0.12);
        return g.y0 + y * k;
    }

    T.kolbe = function (ctx, g, v) {
        var M = MAAL.maalekolbe, k = g.k;
        skygge(ctx, g.cx, g.y0 + M.bund * k, 84 * k);
        ctx.save();
        if (v.lys) {
            ctx.fillStyle = "rgba(242, 197, 61, " + (0.12 * v.lys) + ")";
            ctx.beginPath();
            ctx.arc(g.boble.x, g.boble.y, g.boble.r + 10 * k, 0, Math.PI * 2);
            ctx.fill();
        }
        /* Vaesken, klippet til halsen og boblen */
        if (v.fyld > 0.001 || v.pulver > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(g.x0 + M.halsV * k, g.y0 + M.halsTop * k, (M.halsH - M.halsV) * k, (M.halsBund - M.halsTop + 8) * k);
            kolbeBoble(ctx, g);
            ctx.clip();
            ctx.beginPath();
            ctx.rect(g.x0, g.y0, g.b, g.bund - g.y0);
            ctx.clip();
            if (v.fyld > 0.001) {
                var ly = kolbeNiveau(g, v.fyld);
                ctx.fillStyle = v.farve;
                ctx.fillRect(g.x0, ly, g.b, g.bund - ly + 2);
                ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
                ctx.fillRect(g.x0, ly, g.b, Math.max(1.2, 1.6 * k));
            }
            if (v.pulver > 0) T.pulver(ctx, g.cx, g.bund, g.boble.r * 1.1, NK.klamp(8 * k * v.pulver, 2, 16 * k), v.st, 4);
            ctx.restore();
        }
        NK.Sprites.tegn(ctx, "maalekolbe", g.x0, g.y0, g.b, g.h);
        /* Rumfanget skrevet paa glasset */
        if (v.tekst) {
            var px = NK.klamp(13 * k, 12, 17);
            NK.tekst(ctx, v.tekst, g.cx, g.y0 + M.tekstY * k, { font: font("700", px), justering: "center", linje: "middle",
                farve: "rgba(238, 246, 252, 0.9)", kant: true, kantFarve: "rgba(10, 14, 20, 0.55)", kantBredde: 3 });
        }
        /* Etiketten, naar opløsningen er faerdig */
        if (v.etiket && v.etiket.length) {
            var eb = g.boble.r * 1.5, eh = NK.klamp(34 * k, 30, 46);
            var ex = g.cx - eb / 2, ey = g.boble.y - g.boble.r * 0.62 - eh / 2;
            ctx.save();
            ctx.translate(g.cx, ey + eh / 2);
            ctx.rotate(-0.03);
            ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
            ctx.fillRect(-eb / 2 + 2, -eh / 2 + 3, eb, eh);
            ctx.fillStyle = "#fbfaf5";
            ctx.fillRect(-eb / 2, -eh / 2, eb, eh);
            ctx.strokeStyle = "#b9b4a2";
            ctx.lineWidth = 1;
            ctx.strokeRect(-eb / 2 + 0.5, -eh / 2 + 0.5, eb - 1, eh - 1);
            ctx.fillStyle = "#1c1f26";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            var l1 = v.etiket[0], l2 = v.etiket[1] || "";
            NK.passendeSkrift(ctx, l1, eb - 8, NK.klamp(eh * 0.4, 12, 17), 10, "700");
            ctx.fillText(l1, 0, l2 ? -eh * 0.2 : 0);
            if (l2) {
                NK.passendeSkrift(ctx, l2, eb - 8, NK.klamp(eh * 0.36, 12, 16), 10, "700");
                ctx.fillStyle = "#1d6fb8";
                ctx.fillText(l2, 0, eh * 0.24);
            }
            ctx.restore();
            ex = ex + 0;
        }
        ctx.restore();
    };

    /* ----- Flasken med stamopløsningen (som sc7.2) ------------------------------------- */
    T.flaskeGeo = function (cx, y, h) {
        var M = MAAL.flaske, k = h / M.h, b = M.b * k;
        return { k: k, x0: cx - b / 2, y0: y - M.bund * k, b: b, h: h, cx: cx,
                 hals: { x: cx, y: y - M.bund * k + M.halsY * k } };
    };

    T.flaske = function (ctx, g, farve, linjer, lysV) {
        var M = MAAL.flaske, k = g.k;
        skygge(ctx, g.cx, g.y0 + M.bund * k, 88 * k);
        ctx.save();
        if (lysV) {
            ctx.fillStyle = "rgba(242, 197, 61, " + (0.14 * lysV) + ")";
            NK.rundtRekt(ctx, g.x0 - 6, g.y0 - 6, g.b + 12, g.h + 12, 12);
            ctx.fill();
        }
        ctx.save();
        NK.rundtRekt(ctx, g.x0 + M.indV * k, g.y0 + M.indTop * k, (M.indH - M.indV) * k, (M.indBund - M.indTop) * k, 9 * k);
        ctx.clip();
        var ly = g.y0 + M.vaeskeTop * k;
        ctx.fillStyle = farve;
        ctx.fillRect(g.x0, ly, g.b, g.y0 + M.indBund * k - ly);
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.fillRect(g.x0, ly, g.b, Math.max(1.2, 1.4 * k));
        ctx.restore();
        NK.Sprites.tegn(ctx, "flaske", g.x0, g.y0, g.b, g.h);
        if (linjer) {
            var ex = g.x0 + M.etiketV * k, ew = (M.etiketH - M.etiketV) * k, ey = g.y0 + M.etiketTop * k, eh = (M.etiketBund - M.etiketTop) * k;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#1c1f26";
            NK.passendeSkrift(ctx, linjer[0], ew - 6, NK.klamp(eh * 0.34, 12, 18), 10, "700");
            ctx.fillText(linjer[0], ex + ew / 2, ey + eh * 0.32);
            if (linjer[1]) {
                ctx.fillStyle = "#1d6fb8";
                NK.passendeSkrift(ctx, linjer[1], ew - 6, NK.klamp(eh * 0.32, 12, 17), 10, "700");
                ctx.fillText(linjer[1], ex + ew / 2, ey + eh * 0.7);
            }
        }
        ctx.restore();
    };

    /* ----- Baegerglasset paa 1 L (fane 1) -----------------------------------------------
       (x, y): venstre side og bunden (bordet). h: hoejden. */
    T.glas1Geo = function (x, y, h) {
        var M = MAAL.glas1l, k = h / M.h, y0 = y - M.bund * k;
        return { k: k, x0: x, y0: y0, b: M.b * k, h: h, cx: x + (M.indV + M.indH) / 2 * k,
                 ind: { x0: x + M.indV * k, x1: x + M.indH * k, top: y0 + M.indTop * k, bund: y0 + M.indBund * k },
                 yV: function (VL) { return y0 + (M.indBund - M.prL * VL) * k; },
                 tud: { x: x + M.tudX * k, y: y0 + M.tudY * k } };
    };

    /* Hvor glassets tud er, naar det er flyttet (dx, dy), drejet (vinkel) og
       evt. spejlet (tuden til hoejre), og hvordan et punkt i glasset (i
       spritets px gange k) ligger i scenen. */
    T.glas1Form = function (g, v) {
        var M = MAAL.glas1l, k = g.k;
        var a = v.vinkel || 0, sx = v.spejl ? -1 : 1;
        var piv = { x: (v.spejl ? g.x0 + g.b - M.tudX * k : g.tud.x) + (v.dx || 0), y: g.tud.y + (v.dy || 0) };
        var c = Math.cos(a), s = Math.sin(a);
        return {
            a: a, sx: sx, piv: piv,
            verden: function (lx, ly) {
                var dx = (lx - M.tudX * k) * sx, dy = ly - M.tudY * k;
                return { x: piv.x + dx * c - dy * s, y: piv.y + dx * s + dy * c };
            }
        };
    };

    /* Prikkens plads i glasset (u, v fra 0 til 1) i spritets px gange k,
       naar vaesken staar til VL liter */
    T.glas1Prik = function (g, VL, u, vv) {
        var M = MAAL.glas1l, k = g.k;
        var r = NK.klamp(4.6 * k, 3, 6.5), m = r + 3;
        var ix0 = M.indV * k, ix1 = M.indH * k, bund = M.indBund * k, top = (M.indBund - M.prL * VL) * k;
        return { x: ix0 + m + u * (ix1 - ix0 - 2 * m), y: bund - m - vv * Math.max(0, bund - top - 2 * m), r: r };
    };

    /* v: { V (liter), farve, prikker: [{ u, v, a, lys, fra: {x, y}, ny }], vinkel,
            spejl, dx, dy, etiket: [linje 1, linje 2] eller null, lys (musen),
            tekst: 0-1 (tallene paa skalaen og etiketten) } */
    T.glas1 = function (ctx, g, v) {
        var M = MAAL.glas1l, k = g.k, F = T.glas1Form(g, v);
        var ix0 = M.indV * k, ix1 = M.indH * k, itop = M.indTop * k, ibund = M.indBund * k;
        var niv = (M.indBund - M.prL * Math.max(0, v.V)) * k;
        var tekstA = v.tekst === undefined ? 1 : v.tekst;
        ctx.save();
        var base = ctx.getTransform();
        if (!F.a && !v.dy) skygge(ctx, g.x0 + 90 * k + (v.dx || 0), g.y0 + M.bund * k, 144 * k);
        if (v.lys && !F.a) {
            ctx.fillStyle = "rgba(242, 197, 61, " + (0.12 * v.lys) + ")";
            NK.rundtRekt(ctx, g.x0 - 8 + (v.dx || 0), g.y0 - 8 + (v.dy || 0), g.b + 16, g.h + 12, 12);
            ctx.fill();
        }
        ctx.translate(F.piv.x, F.piv.y);
        ctx.rotate(F.a);
        ctx.scale(F.sx, 1);
        ctx.translate(-M.tudX * k, -M.tudY * k);
        /* Vaesken, klippet til glassets indre. Naar glasset haelder, er
           overfladen stadig vandret i scenen. */
        if (v.V > 0.0005) {
            ctx.save();
            NK.rundtRekt(ctx, ix0, itop - 40 * k, ix1 - ix0, ibund - itop + 40 * k, M.indR * k);
            ctx.clip();
            if (!F.a) {
                ctx.fillStyle = v.farve;
                ctx.fillRect(ix0, niv, ix1 - ix0, ibund - niv + 2);
                ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
                ctx.fillRect(ix0, niv, ix1 - ix0, Math.max(1.5, 2 * k));
            } else {
                var p = F.verden((ix0 + ix1) / 2, niv);
                ctx.setTransform(base);
                ctx.fillStyle = v.farve;
                ctx.fillRect(p.x - 3000, p.y, 6000, 3000);
            }
            ctx.restore();
        }
        /* Prikkerne: stoffet, én prik pr. D.PRIK_GLAS mol */
        if (v.prikker && v.prikker.length) {
            ctx.save();
            ctx.setTransform(base);
            v.prikker.forEach(function (d) {
                if (!(d.a > 0.01)) return;
                var q = T.glas1Prik(g, v.V, d.u, d.v);
                var w = F.verden(q.x, q.y);
                if (d.fra && d.ny < 1) {
                    var u = NK.blod(NK.klamp(d.ny, 0, 1));
                    w = { x: NK.lerp(d.fra.x, w.x, u), y: NK.lerp(d.fra.y, w.y, u) };
                }
                var lys = d.lys || 0, r = q.r * (1 + 0.35 * lys);
                ctx.globalAlpha = d.a;
                ctx.fillStyle = lys > 0.05 ? "rgb(" + Math.round(253 - 11 * lys) + "," + Math.round(253 - 56 * lys) + "," + Math.round(247 - 186 * lys) + ")" : "#fdfdf7";
                ctx.beginPath();
                ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "#16395e";
                ctx.lineWidth = 1.3;
                ctx.stroke();
            });
            ctx.restore();
        }
        NK.Sprites.tegn(ctx, "glas1l", 0, 0, M.b * k, M.h * k);
        /* Tallene paa skalaen og etiketten, ikke spejlet */
        if (tekstA > 0.01 && F.sx > 0) {
            ctx.globalAlpha = tekstA;
            var px = NK.klamp(12.5 * k, 12, 15);
            ["0,2", "0,4", "0,6", "0,8", "1,0 L"].forEach(function (t, i) {
                NK.tekst(ctx, t, 50 * k, (186 - 36 * i) * k, { font: font("700", px), linje: "middle", farve: "rgba(238, 246, 252, 0.85)",
                    kant: true, kantFarve: "rgba(10, 14, 20, 0.45)", kantBredde: 2.5 });
            });
            if (v.etiket) {
                var eb = Math.max(58 * k, 52), eh = Math.max(38 * k, 34);
                var ex = 154 * k - eb, ey = 21 * k;
                ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
                ctx.fillRect(ex + 2, ey + 3, eb, eh);
                ctx.fillStyle = "#fbfaf5";
                ctx.fillRect(ex, ey, eb, eh);
                ctx.strokeStyle = "#b9b4a2";
                ctx.lineWidth = 1;
                ctx.strokeRect(ex + 0.5, ey + 0.5, eb - 1, eh - 1);
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#1c1f26";
                NK.passendeSkrift(ctx, v.etiket[0], eb - 6, NK.klamp(eh * 0.34, 12, 15), 12, "700");
                ctx.fillText(v.etiket[0], ex + eb / 2, ey + eh * 0.3);
                ctx.fillStyle = "#1d6fb8";
                NK.passendeSkrift(ctx, v.etiket[1], eb - 6, NK.klamp(eh * 0.4, 13, 17), 12, "800");
                ctx.fillText(v.etiket[1], ex + eb / 2, ey + eh * 0.7);
            }
            ctx.globalAlpha = 1;
        }
        ctx.restore();
        return F;
    };

    NK.Tegn = T;
}());
