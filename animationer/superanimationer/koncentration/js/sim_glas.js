/* =====================================================================
   sim_glas.js - fane 2: Stofmængde eller koncentration?

   Baegerglas paa 1 L med kobber(II)sulfat. Kuglerne i et glas er stoffet
   (én kugle er 0,05 mol), saa antallet af kugler er stofmaengden. Luppen
   viser lige meget vaeske fra hvert glas, saa ionerne i den foelger
   koncentrationen, og den kommer foerst, naar der spoerges om den (T15).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn, ST = D.stof("CuSO4");
    var BORD = 362, ENH = ["mol", "L", "M"];

    function SimGlas() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.glas = [];
        this.lay = [];
        this.etiketSpm = this.nSpm = -1;
        this.visKugler = 0;
        this.enh = null;
    }

    var P = SimGlas.prototype;

    P.byg = function () { };

    P.nulstil = function (nr, tal, o) {
        var mig = this, n = o.glas.length;
        this.koe.tom();
        this.opg = o;
        this.etiketSpm = this.nSpm = -1;
        this.visKugler = o.kugler ? 1 : 0;
        this.kuglerA = this.visKugler;
        this.stroem = null;
        this.lupVis = [];
        this.lupA = 0;
        var bredde = 1200 / n;
        if (n === 1) bredde = 1200;
        this.GH = n === 1 ? 316 : (n === 2 ? 290 : 264);
        var GH = this.GH;
        this.lay = o.glas.map(function (g, i) {
            var cx = n === 1 ? 380 : (n === 2 ? [300, 840][i] : bredde * (i + 0.5) - 92);
            return Tg.glas1Geo(cx - GH * 180 / NK.Sprites.MAAL.glas1l.h / 2, BORD, GH);
        });
        this.glas = o.glas.map(function (g, i) {
            var r = { navn: g.navn, V: g.V, visV: g.V / 1000, n: g.n, etiket: !!g.etiket, vn: !!g.vn, lup: false, vc: false,
                pose: { dx: 0, dy: 0, vinkel: 0, spejl: false, tekst: 1 }, kugler: [], ioner: new H.Ioner(11 + i + nr * 3) };
            r.kugler = mig.lavKugler(Math.round(g.n / D.KUGLE), i + nr * 5);
            return r;
        });
        this.enh = o.skilte ? ENH.map(function (t, i) {
            return { t: t, x: 680 + i * 110, y: 308, hx: 680 + i * 110, hy: 308, paa: -1 };
        }) : null;
        this.skilte = o.skilte ? [{ navn: "Stofmængde", tal: "0,30", enh: 0, sl: "n", y: 60 }, { navn: "Volumen", tal: "0,60", enh: 1, sl: "V", y: 130 },
            { navn: "Koncentration", tal: "0,50", enh: 2, sl: "c", y: 200 }] : null;
    };

    /* Kuglernes pladser: jaevnt fordelt, faste */
    P.lavKugler = function (antal, froe) {
        var r = Tg.froe(froe + 2), ud = [];
        for (var i = 0; i < antal; i++) {
            var bedst = null;
            for (var k = 0; k < 30; k++) {
                var u = r(), v = r(), m = 9;
                ud.forEach(function (q) { m = Math.min(m, Math.hypot(q.u - u, (q.v - v) * 1.1)); });
                if (!bedst || m > bedst.m) bedst = { u: u, v: v, m: m };
            }
            ud.push({ u: bedst.u, v: bedst.v, lys: 0, fra: null, ny: 1 });
        }
        return ud;
    };

    P.iGang = function () { return this.koe.gang(); };
    P.visN = function (l) { var g = this.glas; l.forEach(function (i) { g[i].vn = true; }); };
    P.visLup = function (l) { var g = this.glas; l.forEach(function (i) { g[i].lup = true; }); };
    P.visC = function (l) { var g = this.glas; l.forEach(function (i) { g[i].etiket = true; }); };

    /* ----- Enhederne (opgave 1): tre maerker, der traekkes hen paa tallene --------- */
    P.enhederFaerdig = function () { return !!this.enh && this.enh.every(function (e) { return e.paa >= 0; }); };
    P.enhPlads = function (j) { return { x: 905, y: this.skilte[j].y, b: 84, h: 46 }; };
    P.saetEnh = function (i, j) { var e = this.enh[i], p = this.enhPlads(j); e.paa = j; e.x = p.x; e.y = p.y; };
    P.visEnheder = function (straks) {
        var mig = this;
        this.enh.forEach(function (e, i) {
            if (e.paa >= 0) return;
            if (straks) { mig.saetEnh(i, i); return; }
            var x0 = e.x, y0 = e.y, p = mig.enhPlads(i);
            mig.koe.paa(0.7, function (u) { e.x = NK.lerp(x0, p.x, u); e.y = NK.lerp(y0, p.y, u); }, function () { mig.saetEnh(i, i); });
        });
    };
    var FORKL = {
        n: "Stofmængden fortæller, hvor meget stof der er. Den måles i mol.",
        V: "Volumenet fortæller, hvor meget opløsningen fylder. Det måles i liter (L).",
        c: "Koncentrationen er mol pr. liter. mol/L skrives M."
    };

    P.traekkes = function (id) { return id.indexOf("e-") === 0; };
    P.grib = function (id, pt) { var e = this.enh[ENH.indexOf(id.slice(2))]; this.tag = { e: e, dx: e.x - pt.x, dy: e.y - pt.y }; };
    P.flyt = function (id, pt) { if (this.tag) { this.tag.e.x = pt.x + this.tag.dx; this.tag.e.y = pt.y + this.tag.dy; } };
    P.slip = function () {
        var mig = this, e = this.tag && this.tag.e, ramt = -1;
        this.tag = null;
        if (!e) return;
        this.skilte.forEach(function (s, j) {
            var p = mig.enhPlads(j);
            if (Math.abs(e.x - p.x) < 80 && Math.abs(e.y - p.y) < 40) ramt = j;
        });
        var i = this.enh.indexOf(e);
        if (ramt >= 0 && this.skilte[ramt].enh === i) { this.saetEnh(i, ramt); return; }
        var x0 = e.x, y0 = e.y;
        this.koe.paa(0.4, function (u) { e.x = NK.lerp(x0, e.hx, u); e.y = NK.lerp(y0, e.hy, u); });
        if (ramt >= 0) this.motor.sceneFejl(FORKL[this.skilte[ramt].sl]);
    };

    /* ----- Haeld --------------------------------------------------------------------- */
    P.kuglerOver = function (i, m, andel, fra) {
        var g = this.glas[i], t = this.glas[m], antal = Math.round(g.kugler.length * andel), mig = this;
        var tag = g.kugler.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, antal);
        g.kugler = g.kugler.filter(function (k) { return tag.indexOf(k) < 0; });
        var alle = this.lavKugler(t.kugler.length + antal, m * 7 + i + t.kugler.length);
        t.kugler.forEach(function (k, j) { k.u = alle[j].u; k.v = alle[j].v; });
        for (var j = 0; j < antal; j++) {
            var a = alle[t.kugler.length];
            t.kugler.push({ u: a.u, v: a.v, lys: 0, fra: fra, ny: fra ? -j * 0.18 : 1 });
        }
        var rest = this.lavKugler(g.kugler.length, i + 31);
        g.kugler.forEach(function (k, q) { k.u = rest[q].u; k.v = rest[q].v; });
        void mig;
    };

    P.haeld = function (i, m, VmL) {
        if (this.glas[i].V < VmL) return;
        var mig = this, g = this.glas[i], t = this.glas[m], gg = this.lay[i], tg = this.lay[m];
        var spejl = gg.cx < tg.cx, p0, maal, V0, T0, n0, N0, nF, VINK = 1.05, lagt = false;
        this.koe.paa(0.8, function (u) {
            g.pose.dx = (maal.x - p0.x) * u;
            g.pose.dy = (maal.y - p0.y) * u - Math.sin(u * Math.PI) * 24;
            g.pose.tekst = 1 - u;
        }, null, function () {
            g.pose.spejl = spejl;
            g.flytter = true;
            p0 = Tg.glas1Form(gg, { spejl: spejl }).piv;
            maal = { x: tg.cx + (spejl ? -0.14 : 0.14) * tg.b, y: tg.y0 - 22 };
            V0 = g.V; T0 = t.V; n0 = g.n; N0 = t.n; nF = n0 * VmL / V0;
        });
        this.koe.paa(0.5, function (u) { g.pose.vinkel = (spejl ? 1 : -1) * VINK * u; });
        this.koe.paa(1.5, function (u) {
            g.visV = (V0 - VmL * u) / 1000;
            t.visV = (T0 + VmL * u) / 1000;
            var F = Tg.glas1Form(gg, g.pose), M = NK.Sprites.MAAL.glas1l;
            var q = F.verden((M.tudX - 4) * gg.k, (M.tudY + 2) * gg.k);
            mig.stroem = { x: q.x, y0: q.y, y1: t.visV > 0 ? tg.yV(t.visV) : tg.ind.bund };
            if (!lagt) { lagt = true; mig.kuglerOver(i, m, VmL / V0, { x: q.x, y: q.y }); }
        }, function () {
            mig.stroem = null;
            g.V = V0 - VmL; t.V = T0 + VmL; g.n = n0 - nF; t.n = N0 + nF;
            g.visV = g.V / 1000; t.visV = t.V / 1000;
            if (mig.opg.id === "haeld") g.vn = false;
        });
        this.koe.paa(0.5, function (u) { g.pose.vinkel = (spejl ? 1 : -1) * VINK * (1 - u); });
        var dx, dy;
        this.koe.paa(0.8, function (u) { g.pose.dx = dx * (1 - u); g.pose.dy = dy * (1 - u); g.pose.tekst = u; }, function () {
            g.pose = { dx: 0, dy: 0, vinkel: 0, spejl: false, tekst: 1 };
            g.flytter = false;
        }, function () { dx = g.pose.dx; dy = g.pose.dy; });
    };
    P.haeldAlt = function (m) {
        for (var i = 0; i < m; i++) if (this.glas[i].V > 0) this.haeld(i, m, this.glas[i].V);
    };
    P.straks = function (i, m, VmL) {
        var g = this.glas[i], t = this.glas[m], nF = g.n * VmL / g.V;
        this.kuglerOver(i, m, VmL / g.V, null);
        g.V -= VmL; t.V += VmL; g.n -= nF; t.n += nF;
        g.visV = g.V / 1000; t.visV = t.V / 1000;
    };
    P.igen = function () {
        var o = this.opg, start = this.motor.nr, mig = this;
        this.nulstil(start, null, o);
        this.koe.paa(0.5, null, function () {
            var rest = mig.koe.l; mig.koe.l = [];
            mig.haeld(0, 1, 400);
            mig.koe.l = mig.koe.l.concat(rest);
        });
    };

    /* Kuglerne lyser op én ad gangen */
    P.tael = function (liste) {
        var mig = this;
        this.koe.paa(0.35, null);
        liste.forEach(function (i) {
            var g = mig.glas[i];
            g.kugler.forEach(function (k) { mig.koe.paa(0.22, null, null, function () { k.lys = 1; g.taelt = (g.taelt || 0) + 1; }); });
        });
        this.koe.paa(0.9, null, function () { liste.forEach(function (i) { mig.glas[i].taelt = 0; mig.glas[i].kugler.forEach(function (k) { k.lys = 0; }); }); });
    };

    /* ----- Steder ------------------------------------------------------------------------ */
    P.hvad = function (pt) {
        var i;
        if (this.enh) for (i = 0; i < 3; i++) if (this.enh[i].paa < 0 && Math.abs(pt.x - this.enh[i].x) < 52 && Math.abs(pt.y - this.enh[i].y) < 28) return "e-" + ENH[i];
        for (i = 0; i < this.lay.length; i++) {
            var g = this.lay[i];
            if (pt.x > g.x0 && pt.x < g.x0 + g.b && pt.y > g.y0 - 4 && pt.y < BORD) return "glas" + i;
        }
        return null;
    };
    P.klik = function () { };
    P.sted = function (id) {
        var i = parseInt(id.slice(-1), 10), g = this.lay[i];
        if (id === "enheder") return { x: 628, y: 278, b: 324, h: 60, luft: 4, side: "hoejre" };
        if (id.indexOf("glas") === 0) return { x: g.x0 + 6, y: g.y0, b: g.b - 10, h: BORD - g.y0, luft: 5 };
        if (id.indexOf("etiket") === 0) return { x: g.x0 + 85 * g.k, y: g.y0 + 20 * g.k, b: 70 * g.k, h: 42 * g.k };
        if (id[0] === "n") return { x: g.cx - 60, y: BORD + 8, b: 120, h: 34 };
        return null;
    };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        this.kuglerA = NK.mod(this.kuglerA || 0, this.visKugler, 4, dt);
        this.glas.forEach(function (g) {
            g.ioner.saet(g.V > 0 && g.lup ? H.antalIoner(g.n / (g.V / 1000)) : 0);
            g.ioner.opdater(dt, 18 / 100);
            g.kugler.forEach(function (k) { if (k.ny < 1) k.ny = Math.min(1, k.ny + dt / 0.9); });
        });
    };

    /* ----- Tegn ---------------------------------------------------------------------------- */
    P.tegnGlas = function (ctx, i, over) {
        var mig = this, g = this.glas[i], gg = this.lay[i], c = g.V > 0 ? g.n / (g.V / 1000) : (g.visV > 0 ? 0.5 : 0), k = gg.k;
        /* Etiketten tegnes her (stoerre end spritens), saa glas1 faar ingen */
        var F = Tg.glas1(ctx, gg, { V: g.visV, farve: Tg.vaeske(ST, g.flytter || g.V <= 0 ? 0.5 : c), prikker: null, vinkel: g.pose.vinkel, spejl: g.pose.spejl,
            dx: g.pose.dx, dy: g.pose.dy, tekst: g.pose.tekst, lys: over === "glas" + i && this.motor.tillad("glas" + i) ? 1 : 0, etiket: null });
        if (this.kuglerA > 0.02) {
            ctx.save();
            ctx.globalAlpha = this.kuglerA;
            g.kugler.forEach(function (q) {
                var p = Tg.glas1Prik(gg, g.visV, q.u, q.v), r = 11;
                p.x = NK.klamp(NK.lerp(70, 147, q.u) * k, 70 * k, 147 * k);
                p.y = Math.min(p.y, 211 * k);
                /* Aldrig under etiketten */
                if ((g.etiket || mig.etiketSpm === i) && p.x > 78 * k && p.y < 74 * k) p.x = NK.lerp(40, 74, q.u) * k;
                var w = F.verden(p.x, p.y);
                if (q.fra && q.ny < 1) {
                    if (q.ny < 0) return;
                    var u = NK.blod(q.ny);
                    w = { x: NK.lerp(q.fra.x, w.x, u), y: NK.lerp(q.fra.y, w.y, u * u) };
                }
                H.kugle(ctx, w.x, w.y, r + 2.5 * q.lys, q.lys);
            });
            ctx.restore();
        }
        var es = this.etiketSpm === i;
        if ((g.etiket || es) && g.pose.tekst > 0.05) {
            var b = 70 * k, h = 42 * k, x = gg.x0 + 155 * k - b, y = gg.y0 + 20 * k;
            ctx.save();
            ctx.globalAlpha = g.pose.tekst;
            ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
            ctx.fillRect(x + 2, y + 3, b, h);
            ctx.fillStyle = es ? "#fff8e1" : "#fbfaf5";
            ctx.fillRect(x, y, b, h);
            ctx.strokeStyle = es ? "#e0a91a" : "#b9b4a2";
            ctx.lineWidth = es ? 3 : 1;
            ctx.strokeRect(x, y, b, h);
            H.tekst(ctx, ST.formel, x + b / 2, y + h * 0.29, 15, "#1c1f26", "center", "600");
            H.tekst(ctx, es ? "?" : D.to(g.V > 0 ? c : 0.5) + " M", x + b / 2, y + h * 0.7, 19, es ? "#8a6510" : "#9a4f0c", "center", "600");
            ctx.restore();
        }
    };

    P.tegn = function (ctx, tid, over) {
        var mig = this, n = this.glas.length;
        /* Lupperne ved siden af glassene (over glassene er der ikke plads) */
        this.glas.forEach(function (g, i) {
            if (!g.lup || g.V <= 0) return;
            var gg = mig.lay[i], r = n === 3 ? 96 : 108;
            var x = gg.x0 + gg.b + r + (n === 3 ? -8 : 22), y = n === 3 ? 104 : 130, pY = NK.lerp(gg.yV(Math.min(1, g.visV)), gg.ind.bund, 0.5);
            H.kegle(ctx, gg.cx + 30, pY, x, y, r);
            H.lup(ctx, x, y, r, g.ioner, Tg.vaeske(ST, g.n / (g.V / 1000)), n === 3 ? 17 : 20, false);
        });
        var raekke = this.glas.map(function (g, i) { return i; }).sort(function (a, b) { return (mig.glas[a].flytter ? 1 : 0) - (mig.glas[b].flytter ? 1 : 0); });
        raekke.forEach(function (i) { mig.tegnGlas(ctx, i, over); });
        if (this.stroem) Tg.straale(ctx, this.stroem.x, this.stroem.y0, this.stroem.y1, 7, Tg.vaeske(ST, 0.6), tid);

        /* Navnet og stofmaengden paa bordets forkant */
        this.glas.forEach(function (g, i) {
            var gg = mig.lay[i], vist = g.taelt ? g.taelt * D.KUGLE : g.n, spm = mig.nSpm === i;
            var skal = spm || g.taelt || (g.vn && g.V > 0);
            H.tekst(ctx, "Glas " + g.navn, gg.cx - (skal ? 76 : 0), BORD + 24, 18, "#dfe6ee", "center", "600");
            if (skal) H.skilt(ctx, spm ? "?" : "n = " + D.to(vist) + " mol", gg.cx + 44, BORD + 24, spm ? "spm" : "n", 18);
        });

        /* De tre tal og enhederne (opgave 1) */
        if (this.skilte) this.tegnSkilte(ctx, tid);
        else if (this.kuglerA > 0.5) { ctx.save(); H.kugle(ctx, 1072, BORD + 24, 10, 0); H.tekst(ctx, "= 0,05 mol", 1090, BORD + 24, 18, "#dfe6ee", "left"); ctx.restore(); }
    };

    P.tegnSkilte = function (ctx) {
        var mig = this, gg = this.lay[0];
        this.skilte.forEach(function (s, j) {
            var f = H.FARVE[s.sl], p = mig.enhPlads(j), e = mig.enh.filter(function (x) { return x.paa === j; })[0];
            ctx.save();
            ctx.fillStyle = "#fbfaf6";
            NK.Opgavemotor.rundt(ctx, 600, s.y - 29, 360, 58, 10);
            ctx.fill();
            ctx.fillStyle = f[1];
            NK.Opgavemotor.rundt(ctx, 600, s.y - 29, 8, 58, 4);
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, s.navn, 624, s.y + 1, 18, "#3a4150", "left", "500");
            H.tekst(ctx, s.tal, 850, s.y + 1, 25, f[1], "right", "600");
            if (!e) {
                ctx.save();
                ctx.strokeStyle = "#e0a91a";
                ctx.fillStyle = "#fff8e1";
                ctx.lineWidth = 2.5;
                ctx.setLineDash([7, 5]);
                NK.Opgavemotor.rundt(ctx, p.x - 42, p.y - 22, 84, 44, 8);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
                H.tekst(ctx, "?", p.x, p.y + 1, 22, "#8a6510", "center", "600");
            }
        });
        this.enh.forEach(function (e) {
            var paa = e.paa >= 0, f = paa ? H.FARVE[mig.skilte[e.paa].sl] : ["#ffffff", "#1d2433"];
            ctx.save();
            if (!paa) { ctx.shadowColor = "rgba(0, 0, 0, 0.5)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
            ctx.fillStyle = f[0];
            NK.Opgavemotor.rundt(ctx, e.x - 42, e.y - 22, 84, 44, 8);
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, e.t, e.x, e.y + 1, 23, f[1], "center", "600");
        });
        void gg;
    };

    NK.SimGlas = SimGlas;
}());
