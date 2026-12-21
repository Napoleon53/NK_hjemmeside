/* =====================================================================
   tegning.js - det, fanerne tegner

   Rummet, bordet og tavlen, karret med hanerne og vasken, krukken,
   vaegten, maalekolben, pipetten, baegerglasset, flasken, spatlen og
   zoomvinduet med ionerne. Funktionerne tegner én ting et bestemt sted
   og husker intet selv; fanerne bestemmer, hvor tingene staar, og
   hvordan de bevaeger sig. Krukken, vaegten og vejebaaden er tegnet som
   i sc5.5.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = {};
    var MAAL = NK.Sprites.MAAL;
    var SKRIFT = "Lexend, 'Segoe UI', sans-serif";
    var DISPLAY = "Consolas, 'Courier New', monospace";

    var MATTE = "Cambria, 'Cambria Math', 'Times New Roman', serif";

    function font(vaegt, px) { return vaegt + " " + px + "px " + SKRIFT; }
    T.font = font;
    /* Bogstaverne i formlerne: kursiv som i bogen, saa m og M ikke ligner hinanden */
    T.matte = function (px, vaegt) { return "italic " + (vaegt || "600") + " " + px + "px " + MATTE; };

    /* ----- Tekst med saenket før, efter og vand -------------------------------------
       "V_før" tegnes som V med et lille før lidt under linjen (brugerens
       oenske 29. sept. 2026). Resten tegnes med den skrift, der er givet. */
    function rigDele(tekst) {
        var ud = [], sidst = 0, m, re = /([A-Za-z])_(før|efter|vand)/g;
        tekst = String(tekst);
        while ((m = re.exec(tekst)) !== null) {
            if (m.index > sidst) ud.push({ t: tekst.slice(sidst, m.index) });
            ud.push({ t: m[1] });
            ud.push({ t: m[2], sub: true });
            sidst = m.index + m[0].length;
        }
        if (sidst < tekst.length) ud.push({ t: tekst.slice(sidst) });
        return ud;
    }
    function subFont(px) { return font("600", Math.max(9, Math.round(px * 0.64))); }

    T.rigBredde = function (ctx, tekst, fnt, px) {
        var b = 0;
        rigDele(tekst).forEach(function (d) {
            ctx.font = d.sub ? subFont(px) : fnt;
            b += ctx.measureText(d.t).width + (d.sub ? px * 0.06 : 0);
        });
        return b;
    };

    /* opt: { font, px, farve, justering, linje } */
    T.rig = function (ctx, tekst, x, y, opt) {
        var fnt = opt.font, px = opt.px, dele = rigDele(tekst);
        var bredde = T.rigBredde(ctx, tekst, fnt, px);
        var xx = opt.justering === "center" ? x - bredde / 2 : (opt.justering === "right" ? x - bredde : x);
        ctx.save();
        ctx.textAlign = "left";
        ctx.textBaseline = opt.linje || "middle";
        ctx.fillStyle = opt.farve || "#ffffff";
        dele.forEach(function (d) {
            ctx.font = d.sub ? subFont(px) : fnt;
            ctx.fillText(d.t, xx + (d.sub ? px * 0.03 : 0), y + (d.sub ? px * 0.32 : 0));
            xx += ctx.measureText(d.t).width + (d.sub ? px * 0.06 : 0);
        });
        ctx.restore();
        return bredde;
    };

    /* En lille overskrift i smaa versaler */
    T.etiket = function (ctx, tekst, x, y, px, farve, just) {
        NK.tekst(ctx, tekst.toUpperCase(), x, y, { font: font("700", px), linje: "middle", farve: farve || "#6a7280", justering: just || "left" });
    };

    /* ----- Et regnestykke med rigtige broekstreger (tavlen paa fane 3 og 4) --------------
       dele: { t, matte, farve, fed } eller { top, bund, matte } (en broek).
       (x, y): venstre ende af linjens midte. Broekens dele er lidt mindre. */
    function delFont(d, px) {
        if (d.matte) return T.matte(Math.round(px * 1.08), "600");
        return font(d.fed ? "800" : "600", px);
    }

    function delBredde(ctx, d, px) {
        if (d.top !== undefined) {
            var bp = px * 0.9;
            return Math.max(T.rigBredde(ctx, d.top, delFont(d, bp), bp), T.rigBredde(ctx, d.bund, delFont(d, bp), bp)) + px * 0.35;
        }
        return T.rigBredde(ctx, d.t, delFont(d, px), px);
    }

    T.regnestykkeBredde = function (ctx, dele, px) {
        var b = 0;
        dele.forEach(function (d) { b += delBredde(ctx, d, px); });
        return b;
    };

    T.regnestykke = function (ctx, dele, x, y, px, farve) {
        var xx = x;
        dele.forEach(function (d) {
            var b = delBredde(ctx, d, px);
            if (d.top !== undefined) {
                var bp = px * 0.9, cx = xx + b / 2;
                T.rig(ctx, d.top, cx, y - px * 0.66, { font: delFont(d, bp), px: bp, justering: "center", farve: d.farve || farve });
                T.rig(ctx, d.bund, cx, y + px * 0.72, { font: delFont(d, bp), px: bp, justering: "center", farve: d.farve || farve });
                ctx.save();
                ctx.strokeStyle = d.farve || farve;
                ctx.lineWidth = Math.max(1.5, px * 0.08);
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(xx + px * 0.1, y);
                ctx.lineTo(xx + b - px * 0.1, y);
                ctx.stroke();
                ctx.restore();
            } else {
                T.rig(ctx, d.t, xx, y + 1, { font: delFont(d, px), px: px, farve: d.farve || farve });
            }
            xx += b;
        });
        return xx - x;
    };

    /* ----- Linjen med enhederne (fane 2, opgaven Enhederne, som sc5.3) --------------------
       dele: [{ t, s (streges over), fed (resultatet) }]. t: 0-1, hvor langt
       animationen er: stregerne tegnes, og saa kommer resultatet. */
    T.enhedslinje = function (ctx, x, y, dele, px, t, farve) {
        ctx.save();
        ctx.textBaseline = "middle";
        var xx = x, streger = [], antalS = dele.filter(function (d) { return d.s; }).length, sNr = 0;
        dele.forEach(function (d) {
            ctx.font = font(d.fed ? "800" : "600", px);
            var b = ctx.measureText(d.t).width;
            var a = 1;
            if (d.fed) a = NK.klamp((t - 0.75) / 0.2, 0, 1);
            ctx.globalAlpha = a;
            ctx.fillStyle = d.fed ? "#7ee0a8" : (farve || "#e6ebf0");
            ctx.fillText(d.t, xx, y);
            ctx.globalAlpha = 1;
            if (d.s) {
                var t0 = 0.1 + 0.6 * sNr / Math.max(1, antalS);
                streger.push({ x0: xx - 2, x1: xx + b + 2, u: NK.klamp((t - t0) / (0.6 / Math.max(1, antalS)), 0, 1) });
                sNr++;
            }
            xx += b;
        });
        ctx.strokeStyle = "#f0918a";
        ctx.lineWidth = Math.max(2, px * 0.12);
        ctx.lineCap = "round";
        streger.forEach(function (s) {
            if (s.u <= 0) return;
            ctx.beginPath();
            ctx.moveTo(s.x0, y + px * 0.3);
            ctx.lineTo(NK.lerp(s.x0, s.x1, s.u), y + px * 0.3 - (px * 0.6) * s.u);
            ctx.stroke();
        });
        ctx.restore();
        return xx - x;
    };

    T.enhedslinjeBredde = function (ctx, dele, px) {
        var b = 0;
        dele.forEach(function (d) { ctx.font = font(d.fed ? "800" : "600", px); b += ctx.measureText(d.t).width; });
        return b;
    };

    /* ----- Opgavens tekst paa vaeggen (fane 2, som sc5.3) ---------------------------------
       Én linje, hvis den kan staa med mindst mindst px; ellers to linjer,
       helst delt efter et punktum. Giver { px, linjer, h }. */
    T.overTavle = function (ctx, tekst, b, stoerst, mindst) {
        var px = NK.passendeSkrift(ctx, tekst, b, stoerst, mindst, "600");
        var lh = function (p) { return Math.round(p * 1.38); };
        if (ctx.measureText(tekst).width <= b) return { px: px, linjer: [tekst], h: lh(px) };
        var ord = tekst.split(" "), bedst = null;
        ctx.font = font("600", stoerst);
        for (var i = 1; i < ord.length; i++) {
            var a = ord.slice(0, i).join(" "), c = ord.slice(i).join(" ");
            var s = Math.max(ctx.measureText(a).width, ctx.measureText(c).width) * (/\.$/.test(a) ? 0.8 : 1);
            if (!bedst || s < bedst.s) bedst = { s: s, a: a, c: c };
        }
        if (!bedst) return { px: px, linjer: [tekst], h: lh(px) };
        px = Math.min(NK.passendeSkrift(ctx, bedst.a, b, stoerst, 12, "600"), NK.passendeSkrift(ctx, bedst.c, b, stoerst, 12, "600"));
        return { px: px, linjer: [bedst.a, bedst.c], h: lh(px) * 2 };
    };

    /* Teksten paa vaeggen med en gul streg foran, saa den ses */
    T.tegnOverTavle = function (ctx, o, x, y) {
        ctx.save();
        ctx.fillStyle = "#f2c53d";
        NK.rundtRekt(ctx, x, y + 2, 4, o.h - 4, 2);
        ctx.fill();
        ctx.restore();
        var lh = o.h / o.linjer.length;
        o.linjer.forEach(function (l, i) {
            NK.tekst(ctx, l, x + 14, y + lh * (i + 0.5) + 1, { font: font("600", o.px), linje: "middle", farve: "#f2f3f5" });
        });
    };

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

    /* ----- Rummet, bordet og tavlen (som sc5.5) ------------------------------------ */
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
        ctx.fillStyle = "#3b404c";
        ctx.fillRect(x0, y, x1 - x0, plade);
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(x0, y, x1 - x0, 2);
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(x0, y + plade, x1 - x0, 4);
    };

    T.tavle = function (ctx, r) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        NK.rundtRekt(ctx, r.x + 5, r.y + 7, r.b, r.h, 8);
        ctx.fill();
        ctx.fillStyle = "#b9bfc8";
        NK.rundtRekt(ctx, r.x - 6, r.y - 6, r.b + 12, r.h + 12, 9);
        ctx.fill();
        var g = ctx.createLinearGradient(r.x, r.y, r.x + r.b, r.y + r.h);
        g.addColorStop(0, "#f7f8fa");
        g.addColorStop(1, "#e7eaee");
        ctx.fillStyle = g;
        ctx.fillRect(r.x, r.y, r.b, r.h);
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo(r.x + r.b * 0.62, r.y);
        ctx.lineTo(r.x + r.b * 0.74, r.y);
        ctx.lineTo(r.x + r.b * 0.56, r.y + r.h);
        ctx.lineTo(r.x + r.b * 0.44, r.y + r.h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#9aa1ab";
        ctx.fillRect(r.x - 6, r.y + r.h + 6, r.b + 12, 6);
        ctx.fillStyle = "#2f7ad1";
        NK.rundtRekt(ctx, r.x + r.b * 0.8, r.y + r.h + 2, 30, 5, 2.5);
        ctx.fill();
        ctx.fillStyle = "#c63b2f";
        NK.rundtRekt(ctx, r.x + r.b * 0.8 + 36, r.y + r.h + 2, 30, 5, 2.5);
        ctx.fill();
        ctx.restore();
    };

    /* En ring, der viser, at noget kan klikkes paa */
    T.ring = function (ctx, x, y, r, styrke) {
        if (!styrke) return;
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, " + (0.35 + 0.5 * styrke) + ")";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* En gul ring, der breder sig ud fra det, der skal bruges nu */
    T.pulsring = function (ctx, x, y, r, tid) {
        var f = (tid * 0.9) % 1;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 223, 107, " + (0.85 * (1 - f)) + ")";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, r + 3 + 11 * f, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 223, 107, 0.9)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(x, y, r + 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* Et gult skilt ved det, der skal bruges: hvad et klik goer (som sc5.8).
       (x, y) er spidsen, der peger paa tingen. side: "over" (skiltet staar
       over tingen) eller "hoejre" (til hoejre for den). W: laerredets
       bredde, saa skiltet bliver inden for det. Giver skiltets felt tilbage,
       saa et klik paa skiltet taeller som et klik paa tingen. */
    T.skilt = function (ctx, tekst, x, y, side, W, tid) {
        var hop = Math.sin(tid * 4.5) * 3;
        ctx.save();
        ctx.font = font("700", 15);
        var b = Math.ceil(ctx.measureText(tekst).width) + 24, h = 30, sp = 10;
        var rx, ry;
        if (side === "hoejre") { rx = x + sp + 3 + hop; ry = y - h / 2; }
        else { rx = x - b / 2; ry = y - sp - 3 - h + hop; }
        rx = NK.klamp(rx, 6, Math.max(6, W - b - 6));
        ry = Math.max(4, ry);
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#ffdf6b";
        ctx.beginPath();
        if (side === "hoejre") {
            ctx.moveTo(rx - sp, y);
            ctx.lineTo(rx + 1, y - 8);
            ctx.lineTo(rx + 1, y + 8);
        } else {
            var px = NK.klamp(x, rx + 14, rx + b - 14);
            ctx.moveTo(px, ry + h + sp);
            ctx.lineTo(px - 8, ry + h - 1);
            ctx.lineTo(px + 8, ry + h - 1);
        }
        ctx.closePath();
        ctx.fill();
        NK.rundtRekt(ctx, rx, ry, b, h, 8);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#33290a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, rx + b / 2, ry + h / 2 + 1);
        ctx.restore();
        return { x: rx - (side === "hoejre" ? sp : 0), y: ry, b: b + (side === "hoejre" ? sp : 0), h: h + (side === "hoejre" ? 0 : sp) };
    };

    /* ----- Krukken med stoffet (som sc5.5) --------------------------------------------
       (x, y): midten af bunden, h: hoejden. v.linje3 er den nederste linje
       paa etiketten (standard: molarmassen). v.lys: musen er over den. */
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

    /* ----- Karret ------------------------------------------------------------------------
       (x, y): venstre side og bunden (bordet). h: hoejden.
       v: { V (liter, det tegnede niveau), farve, fast (mol paa bunden),
            st, lysHan (0-1) }. Giver karrets geometri. */
    T.karGeo = function (x, y, h) {
        var M = MAAL.kar, k = h / M.h, b = M.b * k, y0 = y - h;
        return {
            k: k, x: x, y0: y0, b: b, h: h,
            ind: { x0: x + M.indV * k, x1: x + M.indH * k, top: y0 + M.indTop * k, bund: y0 + M.indBund * k },
            yV: function (VL) { return y0 + (M.indBund - M.prL * VL) * k; },
            tud: { x: x + M.tudX * k, y: y0 + M.tudY * k },
            han: { x: x + M.hanX * k, y: y0 + M.hanY * k, r: 26 * k }
        };
    };

    T.kar = function (ctx, g, v) {
        var M = MAAL.kar, k = g.k, ind = g.ind;
        skygge(ctx, (ind.x0 + ind.x1) / 2, g.y0 + M.bund * k, 212 * k);
        ctx.save();
        ctx.save();
        NK.rundtRekt(ctx, ind.x0, ind.top - 30 * k, ind.x1 - ind.x0, ind.bund - ind.top + 30 * k, M.indR * k);
        ctx.clip();
        /* Vaesken */
        if (v.V > 0.0005) {
            var ly = g.yV(v.V);
            ctx.fillStyle = v.farve;
            ctx.fillRect(ind.x0, ly, ind.x1 - ind.x0, ind.bund - ly + 2);
            ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
            ctx.fillRect(ind.x0, ly, ind.x1 - ind.x0, Math.max(1.5, 2 * k));
            /* Skyer af stof, der endnu ikke er fordelt */
            if (v.skyer) v.skyer.forEach(function (s) {
                var gr = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
                gr.addColorStop(0, rgba(v.st.opl || "#ffffff", 0.5 * s.a));
                gr.addColorStop(1, rgba(v.st.opl || "#ffffff", 0));
                ctx.fillStyle = gr;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            });
        }
        /* Pulver paa bunden */
        if (v.fast > 0.001) {
            var ph = NK.klamp(v.fast * 70, 3, 60) * k;
            var pb = Math.min(ind.x1 - ind.x0 - 10 * k, (80 + v.fast * 120) * k);
            T.pulver(ctx, (ind.x0 + ind.x1) / 2, ind.bund, pb, ph, v.st, 3);
        }
        ctx.restore();
        NK.Sprites.tegn(ctx, "kar", g.x, g.y0, g.b, g.h);
        T.ring(ctx, g.han.x, g.han.y, g.han.r, v.lysHan);
        ctx.restore();
    };

    /* ----- Vandhanen: tegnes, saa tuden staar i (tx, ty). h: hoejden ------------ */
    T.vandhaneGeo = function (tx, ty, h) {
        var M = MAAL.vandhane, k = h / M.h;
        var x0 = tx - M.tudX * k, y0 = ty - M.tudY * k;
        return { k: k, x0: x0, y0: y0, b: M.b * k, h: h, tud: { x: tx, y: ty },
                 knap: { x: x0 + M.knapX * k, y: y0 + M.knapY * k, r: 20 * k } };
    };

    T.vandhane = function (ctx, g, lysKnap) {
        var k = g.k;
        /* Roeret fortsaetter op til loftet */
        var roer = NK.Sprites.foto("vandroer"), M = MAAL.vandhane;
        if (roer) ctx.drawImage(roer, g.x0 + M.roerV * k, g.y0 - 400, (M.roerH - M.roerV) * k, 401);
        NK.Sprites.tegn(ctx, "vandhane", g.x0, g.y0, g.b, g.h);
        T.ring(ctx, g.knap.x, g.knap.y, g.knap.r, lysKnap);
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

    /* Vasken: et hul i bordpladen fra x0 til x1 */
    T.vask = function (ctx, x0, x1, y, dybde) {
        var cx = (x0 + x1) / 2, rb = (x1 - x0) / 2 + 6, rh = dybde * 0.36, cy = y + 4;
        ctx.save();
        var g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, "#6d747d");
        g.addColorStop(0.3, "#eef2f6");
        g.addColorStop(0.55, "#9aa2ac");
        g.addColorStop(0.8, "#d5dbe1");
        g.addColorStop(1, "#5c636c");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rb, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        g = ctx.createLinearGradient(0, cy - rh, 0, cy + rh);
        g.addColorStop(0, "#0a0c0f");
        g.addColorStop(0.6, "#2b3037");
        g.addColorStop(1, "#59616b");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 0.5, rb - 5, rh - 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#050608";
        for (var i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.ellipse(cx + i * rb * 0.24, cy + 1.5, rb * 0.08, 1.5, 0, 0, Math.PI * 2);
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

    /* ----- Pipetten -------------------------------------------------------------------
       (cx, top): midten og toppen. h: hoejden, w: breddefaktor (1 ved
       25 mL). v: { fyld (0-1 op til maerket), farve, tekst, lys }. */
    T.pipetteGeo = function (cx, top, h, w) {
        var M = MAAL.pipette, k = h / M.h, b = M.b * k * (w || 1);
        return { k: k, kx: k * (w || 1), x0: cx - b / 2, y0: top, b: b, h: h, cx: cx,
                 spids: { x: cx, y: top + M.spids * k }, maerke: top + M.maerke * k };
    };

    T.pipette = function (ctx, g, v) {
        var M = MAAL.pipette, k = g.k, kx = g.kx;
        ctx.save();
        if (v.lys) {
            ctx.fillStyle = "rgba(242, 197, 61, " + (0.16 * v.lys) + ")";
            NK.rundtRekt(ctx, g.x0 - 6, g.y0 - 4, g.b + 12, g.h + 8, 10);
            ctx.fill();
        }
        if (v.fyld > 0.001) {
            ctx.save();
            ctx.beginPath();
            var X = function (x) { return g.x0 + x * kx; };
            var Y = function (y) { return g.y0 + y * k; };
            ctx.rect(X(M.stilkV), Y(M.maerke - 6), (M.stilkH - M.stilkV) * kx, (M.bobleTop - M.maerke + 8) * k);
            var L = M.indre, n;
            ctx.moveTo(X(M.bobleX - L[0][1]), Y(L[0][0]));
            for (n = 0; n < L.length; n++) ctx.lineTo(X(M.bobleX + L[n][1]), Y(L[n][0]));
            for (n = L.length - 1; n >= 0; n--) ctx.lineTo(X(M.bobleX - L[n][1]), Y(L[n][0]));
            ctx.closePath();
            ctx.moveTo(X(M.stilkV), Y(M.nedreTop - 4));
            ctx.lineTo(X(M.stilkH), Y(M.nedreTop - 4));
            ctx.lineTo(X(21.1), Y(M.spids - 1));
            ctx.lineTo(X(18.9), Y(M.spids - 1));
            ctx.closePath();
            ctx.clip();
            var f = NK.klamp(v.fyld, 0, 1.05), yy;
            if (f <= 0.08) yy = M.spids - (M.spids - M.nedreTop) * (f / 0.08);
            else if (f <= 0.92) yy = M.nedreTop - (M.nedreTop - M.bobleTop) * ((f - 0.08) / 0.84);
            else yy = M.bobleTop - (M.bobleTop - M.maerke) * ((f - 0.92) / 0.08);
            ctx.fillStyle = v.farve;
            ctx.fillRect(g.x0, Y(yy), g.b, g.h);
            ctx.restore();
        }
        NK.Sprites.tegn(ctx, "pipette", g.x0, g.y0, g.b, g.h);
        if (v.tekst) {
            var px = NK.klamp(12 * k * 1.2, 13, 15);
            var opt = { font: font("700", px), linje: "middle", farve: "#eef6fc", kant: true, kantFarve: "rgba(10, 14, 20, 0.7)", kantBredde: 3 };
            /* I stativet staar rumfanget over pipetten, ellers ved boblen */
            if (v.tekstOver) { opt.justering = "center"; NK.tekst(ctx, v.tekst, g.cx, g.y0 - 12, opt); }
            else NK.tekst(ctx, v.tekst, g.cx + (M.bobleRx + 5) * kx, g.y0 + M.bobleY * k, opt);
        }
        ctx.restore();
    };

    /* Laboratoriestativet: foden fra fx0 til fx1 paa bordet, stangen ved x fra top og
       ned, og i hoejden yk en klemme hen til gx (uden gx: en arm hen til ax) */
    T.stativ = function (ctx, x, top, bordY, fx0, fx1, yk, gx, ax) {
        var stang = NK.Sprites.foto("stang"), fod = NK.Sprites.foto("fod"), kl = NK.Sprites.foto("klemme");
        if (!stang || !fod || !kl) {
            ctx.fillStyle = "#59606e";
            ctx.fillRect(fx0, bordY - 8, fx1 - fx0, 8);
            ctx.fillRect(x - 3, top, 6, bordY - top - 6);
            ctx.fillRect(x, yk - 4, (ax || gx) - x, 8);
            return;
        }
        var fh = (fx1 - fx0) * 32 / 424;
        skygge(ctx, (fx0 + fx1) / 2, bordY, fx1 - fx0);
        ctx.drawImage(stang, x - 3.5, top, 7, bordY - top - fh * 0.5);
        ctx.drawImage(fod, fx0, bordY - fh, fx1 - fx0, fh);
        var B = kl.naturalWidth, H = kl.naturalHeight, s = 0.15, hb = H * s, v = B * 0.235 * s, f = B * 0.375 * s;
        var slut = gx ? gx - f * 0.62 : ax;
        ctx.drawImage(kl, 0, 0, B * 0.235, H, x - v * 0.72, yk - hb / 2, v, hb);
        ctx.drawImage(kl, B * 0.26, 0, B * 0.3, H, x + v * 0.28 - 0.5, yk - hb / 2, Math.max(1, slut - x - v * 0.28 + 1), hb);
        if (gx) ctx.drawImage(kl, B * 0.625, 0, B * 0.375, H, slut, yk - hb / 2, f, hb);
    };

    /* ----- Baegerglasset (400 mL): (x, y) venstre side og bunden ---------------------- */
    T.glasGeo = function (x, y, h) {
        var M = MAAL.baegerglas, k = h / M.h;
        var y0 = y - M.bund * k;
        return { k: k, x0: x, y0: y0, b: M.b * k, h: h, cx: x + M.b * k / 2,
                 ind: { x0: x + M.indV * k, x1: x + M.indH * k, top: y0 + M.indTop * k, bund: y0 + M.indBund * k },
                 ymL: function (V) { return y0 + (M.indBund - M.prmL * V) * k; } };
    };

    T.glas = function (ctx, g, VmL, farve, lysV) {
        var M = MAAL.baegerglas, k = g.k, ind = g.ind;
        skygge(ctx, g.x0 + 80 * k, g.y0 + M.bund * k, 132 * k);
        ctx.save();
        if (VmL > 0.5) {
            ctx.save();
            NK.rundtRekt(ctx, ind.x0, ind.top, ind.x1 - ind.x0, ind.bund - ind.top, M.indR * k);
            ctx.clip();
            var ly = g.ymL(VmL);
            ctx.fillStyle = farve;
            ctx.fillRect(ind.x0, ly, ind.x1 - ind.x0, ind.bund - ly + 2);
            ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
            ctx.fillRect(ind.x0, ly, ind.x1 - ind.x0, Math.max(1.2, 1.6 * k));
            ctx.restore();
        }
        NK.Sprites.tegn(ctx, "baegerglas", g.x0, g.y0, g.b, g.h);
        /* Et maerke ved det rumfang, der skal naas */
        if (lysV) {
            var y = g.ymL(lysV);
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(ind.x0 + 2, y);
            ctx.lineTo(ind.x1 - 2, y);
            ctx.stroke();
            ctx.setLineDash([]);
            NK.tekst(ctx, K_mL(lysV), ind.x1 + 6, y, { font: font("700", NK.klamp(13 * k, 12, 15)), linje: "middle", farve: "#f5dd8a",
                kant: true, kantFarve: "rgba(10, 14, 20, 0.7)", kantBredde: 3 });
        }
        ctx.restore();
    };

    function K_mL(V) { return NK.betydende(V, 3) + " mL"; }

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

    /* ----- Sproejteflasken: (x, y) venstre side og bunden ------------------------------ */
    T.sproejteGeo = function (x, y, h) {
        var M = MAAL.sproejteflaske, k = h / M.h;
        var y0 = y - M.bund * k;
        return { k: k, x0: x, y0: y0, b: M.b * k, h: h, tud: { x: x + M.tudX * k, y: y0 + M.tudY * k },
                 midt: { x: x + M.midtX * k, y: y0 + M.midtY * k } };
    };

    T.sproejte = function (ctx, g, lysV, vinkel) {
        var E = MAAL.sproejteflaske.etiket, k = g.k;
        if (!vinkel) skygge(ctx, g.midt.x, g.y0 + MAAL.sproejteflaske.bund * k, 52 * k);
        ctx.save();
        if (lysV) {
            ctx.fillStyle = "rgba(242, 197, 61, " + (0.14 * lysV) + ")";
            NK.rundtRekt(ctx, g.x0 + 44 * g.k, g.y0, g.b - 38 * g.k, g.h + 4, 12);
            ctx.fill();
        }
        if (vinkel) {
            ctx.translate(g.midt.x, g.midt.y);
            ctx.rotate(vinkel);
            ctx.translate(-g.midt.x, -g.midt.y);
        }
        NK.Sprites.tegn(ctx, "sproejteflaske", g.x0, g.y0, g.b, g.h);
        NK.tekst(ctx, "H₂O", g.x0 + (E[0] + E[2]) / 2 * k, g.y0 + (E[1] + E[3]) / 2 * k, { font: font("700", 17 * k), justering: "center", linje: "middle", farve: "#1d5f99" });
        ctx.restore();
    };

    /* ----- Zoomvinduet med ionerne ---------------------------------------------------------
       Partiklerne bevaeger sig frit. antal() saetter, hvor mange der skal
       vaere af hver ion; nye toner frem, og overskydende toner ud. */
    function Partikler(froeTal) {
        this.p = [];
        this.r = froe(froeTal || 1);
    }
    Partikler.prototype.saet = function (antal, typer) {
        var mig = this;
        typer = typer || antal.length;
        for (var t = 0; t < typer; t++) {
            var levende = this.p.filter(function (q) { return q.type === t && !q.doer; });
            var mangler = (antal[t] || 0) - levende.length;
            for (var i = 0; i < mangler; i++) {
                var a = this.r() * Math.PI * 2, rr = Math.sqrt(this.r()) * 0.85;
                this.p.push({ type: t, x: Math.cos(a) * rr, y: Math.sin(a) * rr,
                    vx: (this.r() - 0.5) * 0.4, vy: (this.r() - 0.5) * 0.4, a: 0, doer: false });
            }
            for (i = 0; i < -mangler; i++) levende[levende.length - 1 - i].doer = true;
        }
        this.p = this.p.filter(function (q) { return !(q.doer && q.a <= 0); });
        return mig;
    };
    Partikler.prototype.opdater = function (dt) {
        var r = this.r;
        this.p.forEach(function (q) {
            q.vx += (r() - 0.5) * 1.2 * dt;
            q.vy += (r() - 0.5) * 1.2 * dt;
            var v = Math.sqrt(q.vx * q.vx + q.vy * q.vy), maks = 0.28;
            if (v > maks) { q.vx *= maks / v; q.vy *= maks / v; }
            q.x += q.vx * dt;
            q.y += q.vy * dt;
            var d = Math.sqrt(q.x * q.x + q.y * q.y);
            if (d > 0.86) {
                var nx = q.x / d, ny = q.y / d, dot = q.vx * nx + q.vy * ny;
                q.vx -= 2 * dot * nx; q.vy -= 2 * dot * ny;
                q.x = nx * 0.86; q.y = ny * 0.86;
            }
            q.a = NK.klamp(q.a + (q.doer ? -dt * 2.5 : dt * 2), 0, 1);
        });
        this.p = this.p.filter(function (q) { return !(q.doer && q.a <= 0); });
    };
    Partikler.prototype.antal = function (t) {
        return this.p.filter(function (q) { return q.type === t && !q.doer; }).length;
    };
    NK.Partikler = Partikler;

    /* Antallet af hver ion i luppen ved koncentrationen c (en prik pr.
       D.PRIK mol/L, hoejst 30 af hver) */
    T.prikker = function (c) {
        var n = Math.round(c / NK.Data.PRIK);
        if (c > 0.001 && n < 1) n = 1;
        return NK.klamp(n, 0, 30);
    };

    /* v: { part, st, farve (vaesken), titel, tekst (under), lys } */
    T.zoom = function (ctx, cx, cy, r, v) {
        var st = v.st;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.arc(cx + 3, cy + 5, r + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#0f1a26";
        ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        if (v.farve) {
            ctx.fillStyle = v.farve;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
            ctx.globalAlpha = 1;
        }
        var k = r / 110;
        v.part.p.forEach(function (q) {
            var ion = st.ioner[q.type];
            var x = cx + q.x * r, y = cy + q.y * r, rr = ion.r * NK.klamp(k, 0.7, 1.3);
            ctx.globalAlpha = q.a;
            var g = ctx.createRadialGradient(x - rr * 0.35, y - rr * 0.35, rr * 0.2, x, y, rr);
            g.addColorStop(0, nuance(ion.farve, 0.45));
            g.addColorStop(1, ion.farve);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, rr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
            ctx.lineWidth = 1;
            ctx.stroke();
        });
        ctx.globalAlpha = 1;
        ctx.restore();
        ctx.strokeStyle = v.lys ? "rgba(242, 197, 61, 0.9)" : "#c9d3de";
        ctx.lineWidth = Math.max(4, 6 * k);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#6f7b89";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r + Math.max(2, 3 * k), 0, Math.PI * 2);
        ctx.stroke();
        var px = NK.klamp(14 * k, 13, 16);
        if (v.titel) NK.tekst(ctx, v.titel, cx, cy - r - 12, { font: font("700", px), justering: "center", farve: "#dfe6ee" });
        /* Forklaringen: prikkernes farver og antallet */
        var y = cy + r + px + 10;
        if (v.tekst) {
            NK.tekst(ctx, v.tekst, cx, y, { font: font("700", px), justering: "center", farve: "#f5dd8a" });
            y += px + 8;
        }
        if (v.forklar !== false) {
            ctx.font = font("600", px);
            var dele = st.ioner.map(function (ion) { return ion.t; });
            var bredder = dele.map(function (t) { return ctx.measureText(t).width + px + 6; });
            var i, samlet = bredder.reduce(function (a, b) { return a + b; }, 0) + 14 * (dele.length - 1);
            var x = cx - samlet / 2;
            for (i = 0; i < dele.length; i++) {
                ctx.fillStyle = st.ioner[i].farve;
                ctx.beginPath();
                ctx.arc(x + px * 0.45, y - px * 0.35, px * 0.42, 0, Math.PI * 2);
                ctx.fill();
                NK.tekst(ctx, dele[i], x + px + 4, y, { font: font("600", px), farve: "#c8ced6" });
                x += bredder[i] + 14;
            }
        }
        ctx.restore();
    };

    /* ----- Baegerglasset paa 1 L (fane 2) -----------------------------------------------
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

    /* En stiplet linje fra et punkt til zoomvinduet */
    T.zoomLinje = function (ctx, x0, y0, x1, y1) {
        ctx.save();
        ctx.strokeStyle = "rgba(223, 230, 238, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(223, 230, 238, 0.5)";
        ctx.beginPath();
        ctx.arc(x0, y0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    NK.Tegn = T;
}());
