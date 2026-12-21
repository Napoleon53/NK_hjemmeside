/* =====================================================================
   sim_bland.js - fane 3: Blandinger

   Glas A, blandingsglasset og glas B, store og med ionerne tegnet direkte
   i vaesken (som figuren i Kemibogen 6.2). Niels 1. dec. 2026: "i fane 3..
   så foretrækker jeg næsten at glassene er større og udelukkende er
   mikrotegninger.. så er det ikke så abstrakt som de loops gør dem til."
   Hver ion paa tegningen er 0,010 mol. Naar et glas haeldes, foelger
   ionerne med, og de staar svagt tilbage i det tomme glas ("før"). Volumenet
   af blandingen aflaeses; ingen tekst laegger volumener sammen (Niels 21.
   nov. 2026). Opgaverne staar i D.BLAND.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372;

    /* Tre betydende cifre, som tallet staar paa arket */
    function rund3(v) { return parseFloat(D.bet(v).replace(",", ".")); }

    function SimBland() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.glas = [];
        this.lay = [];
        this.arkR = [];
        this.arkSpm = null;
        this.tid = 0;
    }

    var P = SimBland.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 782, 12, 412); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o;
        var t = this.t = tal, f = this.f = {}, A = D.salt(t.A), B = D.salt(t.B);
        f.kA = D.k(A, "Cl");
        f.kB = D.k(B, "Cl");
        if (o.vaegte) {
            f.nAs = rund3(t.mA / A.Mv);
            f.nBs = rund3(t.mB / B.Mv);
            f.nA = f.kA * f.nAs;
            f.nB = f.kB * f.nBs;
            f.V = t.V;
        } else {
            f.cA = f.kA * t.cA;
            f.cB = f.kB * t.cB;
            f.nAs = t.cA * t.VA / 1000;
            f.nBs = t.cB * t.VB / 1000;
            f.nA = f.cA * t.VA / 1000;
            f.nB = f.cB * t.VB / 1000;
            f.V = t.VA + t.VB;
        }
        f.n = f.nA + f.nB;
        f.c = f.n / (f.V / 1000);
        /* Blandingen staar mellem A og B, saa glassene haelder fra hver sin side. Fylder blandingen
           kun 200 mL, er glassene paa 250 mL, saa væsken og ionerne er større. */
        var mk = f.V <= 200 ? 250 : 300;
        this.SK = o.vaegte ? 1 : (mk === 250 ? 1.08 : 0.92);
        this.lay = o.vaegte ? [H.baegerGeo(40, 220, BORD, 300, 300, 1), H.baegerGeo(280, 460, BORD, 300, 300, 1), H.baegerGeo(534, 738, BORD, 318, mk, 1)] :
            [H.baegerGeo(70, 247, BORD, 318, mk, 1), H.baegerGeo(582, 759, BORD, 318, mk, -1), H.baegerGeo(326, 503, BORD, 318, mk, 1)];
        this.glas = [
            { navn: "A", V: o.vaegte ? t.mA : t.VA, st: A, c: t.cA },
            { navn: "B", V: o.vaegte ? t.mB : t.VB, st: B, c: t.cB },
            { navn: "C", V: o.vaegte ? t.V : 0, st: null, c: 0 }
        ].map(function (g) { g.vis = g.V; g.ioner = []; g.spor = []; g.gammel = 0; g.pose = { dx: 0, dy: 0, vinkel: 0, tekst: 1 }; return g; });
        this.vaegtM = o.vaegte ? [t.mA, t.mB] : null;
        this.bunke = [1, 1];
        this.stroem = null;
        this.fald = null;
        if (!o.vaegte) this.fyldGlas();
        this.saetArk([], null);
    };

    P.iGang = function () { return this.koe.gang(); };
    P.saetArk = function (r, spm) { this.arkR = r; this.arkSpm = spm; };
    P.arkFoer = function () { return this.opg.begreb ? [] : (this.opg.vaegte ? ["cl0", "cl1"] : ["nA", "nB"]); };
    P.haeldt = function () { return this.glas[0].V <= 0 && this.glas[1].V <= 0; };

    /* ----- Arket ------------------------------------------------------------------------------- */
    P.arkHTML = function () {
        var t = this.t, f = this.f, h = "", I = H.i, tal = H.tal, br = H.broek, o = this.opg;
        if (!t || !this.arkR.length) return "";
        function mol(v) { return D.bet(v) + " mol"; }
        this.arkR.forEach(function (r) {
            var k = r.replace(/[?F]$/, ""), sl = r.slice(-1), F = sl === "F", hel = sl !== "?" && !F;
            var g, i;
            if (k === "V") h += H.linje("Volumen af blandingen", I("V") + " = " + tal("V", f.V + " mL", !hel, "V") + (hel && !o.begreb ? " = " + D.bet(f.V / 1000) + " L" : ""));
            else if (k === "Vg") h += H.linje("Volumen af opløsningen", I("V") + " = " + f.V + " mL = " + D.bet(f.V / 1000) + " L");
            else if (k === "Cl") h += H.linje("Aktuel koncentration af Cl⁻", "[Cl⁻] = " + tal("c", "0,20 M", !hel, "Cl"), "(før 0,20 M)");
            else if (k === "Na") h += H.linje("Aktuel koncentration af Na⁺", "[Na⁺] = " + tal("c", "0,10 M", !hel, "Na"), "(før 0,20 M)");
            else if (k === "cA") h += H.linje("Aktuel koncentration af Cl⁻ i glas A", "[Cl⁻] = " + (hel ? f.kA + " · " + D.bet(t.cA) + " M = " : "") + tal("c", D.bet(f.cA) + " M", !hel, "cA"));
            else if (k === "nA" || k === "nB") {
                g = k.slice(1);
                var tl = D.bet(f["c" + g]) + " M · " + D.bet(t["V" + g] / 1000) + " L", led = I("n") + " = " + I("c") + " · " + I("V") + " = " + tl;
                h += H.linje("Stofmængde af Cl⁻ i glas " + g, F ? I("n") + " = " + tal("n", "", true, k) : (hel ? I("n") + " = " + tl + " = " + tal("n", mol(f[k]), false, k) : [led, I("n") + " = " + tal("n", "", true, k)]));
            } else if (k === "s0" || k === "s1") {
                i = k === "s0" ? 0 : 1; g = i ? "B" : "A";
                var st = D.salt(t[g]);
                h += H.linje("Stofmængde af " + st.formel, I("n") + " = " + (hel ? br(D.to(t["m" + g]) + " g", D.to(st.Mv) + " g/mol") + " = " : "") + tal("n", mol(f["n" + g + "s"]), !hel, k));
            } else if (k === "cl0" || k === "cl1") {
                i = k === "cl0" ? 0 : 1; g = i ? "B" : "A";
                h += H.linje("Stofmængde af Cl⁻ fra " + D.salt(t[g]).formel, I("n") + " = " + (hel ? f["k" + g] + " · " + mol(f["n" + g + "s"]) + " = " : "") + tal("n", mol(f["n" + g]), !hel, k));
            } else if (k === "c") {
                h += H.linje("Aktuel koncentration af Cl⁻ i " + (o.vaegte ? "glasset" : "blandingen"), ["[Cl⁻] = " + br(I("n"), I("V")) + " = " + br(mol(f.nA) + " + " + mol(f.nB), D.bet(f.V / 1000) + " L"), "[Cl⁻] = " + tal("c", D.bet(f.c) + " M", !hel, "c")]);
            }
        });
        return h.replace(/(\d) (M|L|mol|g|mL|g\/mol)(?=<| )/g, "$1 $2");
    };

    /* ----- Ionerne: hver er 0,010 mol ------------------------------------------------------------- */
    P.antal = function (n) { return Math.round(n / D.KUGLE); };
    /* Saltets ioner, blandet mellem hinanden */
    P.ionListe = function (i, froe) {
        var st = this.glas[i].st, n = this.antal(i ? this.f.nBs : this.f.nAs), l = [], q, r = Tg.froe(froe + 3);
        for (q = 0; q < n * st.kk; q++) l.push(st.kat);
        for (q = 0; q < n * st.ka; q++) l.push(st.an);
        for (q = l.length - 1; q > 0; q--) { var j = Math.floor(r() * (q + 1)), x = l[q]; l[q] = l[j]; l[j] = x; }
        return l;
    };
    /* Pladser i vaesken: rækker med lidt uorden, aldrig oven i hinanden */
    P.pladser = function (i, antal, V, froe) {
        var g = this.lay[i], R = 23.4 * this.SK, W = 46.8 * this.SK, ud = [], r = Tg.froe((froe || 0) + antal * 3 + 1);
        if (!antal) return ud;
        var x0 = g.x0 + R + 3, x1 = g.x1 - R - 3, y0 = g.y(V) + R + 5, y1 = g.bund - R - 3, b = x1 - x0, h = Math.max(0, y1 - y0);
        var prR = Math.floor(b / W) + 1, maksR = Math.floor(h / W) + 1;
        var raekker = NK.klamp(Math.round(Math.sqrt(antal * (h + W) / (b + W))), Math.ceil(antal / prR), maksR);
        var tilbage = antal;
        for (var q = 0; q < raekker; q++) {
            var n = Math.ceil(tilbage / (raekker - q));
            tilbage -= n;
            var y = raekker === 1 ? (y0 + y1) / 2 : NK.lerp(y1, y0, q / (raekker - 1));
            var skridt = b / n, frix = Math.max(0, skridt - W) * 0.45, friy = raekker === 1 ? Math.max(0, h * 0.25) : Math.max(0, h / (raekker - 1) - W) * 0.35;
            for (var j = 0; j < n; j++) {
                var x = n * W > b ? (n === 1 ? (x0 + x1) / 2 : NK.lerp(x0, x1, j / (n - 1))) : x0 + skridt * (j + 0.5) + (r() - 0.5) * 2 * frix;
                ud.push({ x: x, y: NK.klamp(y + (r() - 0.5) * 2 * friy, y0, y1) });
            }
        }
        /* Pladserne deles ud mellem hinanden, saa ionerne er blandet */
        for (q = ud.length - 1; q > 0; q--) { j = Math.floor(r() * (q + 1)); x = ud[q]; ud[q] = ud[j]; ud[j] = x; }
        return ud;
    };
    function ny(id, p, f) { return { id: id, x: p.x, y: p.y, f: f * 1.7, a: 1, lys: 0, w: null }; }
    P.fyldGlas = function () {
        var mig = this;
        [0, 1].forEach(function (i) {
            var g = mig.glas[i], l = mig.ionListe(i, i * 4 + mig.motor_nr()), pl = mig.pladser(i, l.length, g.V, i + 2);
            g.ioner = l.map(function (id, j) { return ny(id, pl[j], j + i * 3); });
        });
    };
    P.motor_nr = function () { return Math.max(0, D.BLAND.indexOf(this.opg)); };
    /* De ioner, der er spurgt om, lyser op (glasset i, ionen id) */
    P.lysOp = function (i, id) { this.glas[i].ioner.forEach(function (q) { if (q.id === id) q.lys = 1; }); };
    P.visKugler = function (i) { this.lysOp(i, "Cl"); };

    /* ----- Hæld et glas over i blandingen -------------------------------------------------------- */
    P.haeld = function (i) {
        var mig = this, g = this.glas[i], t = this.glas[2], gg = this.lay[i], tg = this.lay[2];
        if (g.V <= 0) return;
        var h = gg.tud > 0 ? 1 : -1, V0 = g.V, T0 = t.V, dx0, dy0, ioner, gamle, pl, VINK = 1.15 * h;
        this.koe.paa(0.8, function (u) {
            g.pose.dx = dx0 * u;
            g.pose.dy = dy0 * u - Math.sin(u * Math.PI) * 16;
            g.pose.tekst = 1 - u;
        }, null, function () {
            g.flytter = true;
            g.gammel = 0;
            dx0 = tg.cx - h * 34 - gg.spids.x;
            dy0 = tg.top - 26 - gg.spids.y;
            ioner = g.ioner.slice().sort(function (a, b) { return a.y - b.y; });
        });
        this.koe.paa(0.5, function (u) { g.pose.vinkel = VINK * u; });
        this.koe.paa(1.8, function (u) {
            g.vis = V0 * (1 - u);
            t.vis = T0 + V0 * u;
            var sp = H.baegerVerden(gg, g.pose, gg.spids.x, gg.spids.y);
            mig.stroem = { x: sp.x, y0: sp.y, y1: t.vis > 1 ? tg.y(t.vis) : tg.bund };
            gamle.forEach(function (q, j) { q.x = NK.lerp(q.x0, pl[j].x, u); q.y = NK.lerp(q.y0, pl[j].y, u); });
            ioner.forEach(function (q, j) {
                var d = 0.62 * j / Math.max(1, ioner.length), w = NK.klamp((u - d) / 0.36, 0, 1), m = pl[gamle.length + j];
                if (w <= 0) return;
                var fra = H.baegerVerden(gg, g.pose, q.x, q.y), v;
                if (w < 0.4) { v = w / 0.4; q.w = { x: NK.lerp(fra.x, sp.x, v), y: NK.lerp(fra.y, sp.y, v) }; }
                else { v = (w - 0.4) / 0.6; q.w = { x: NK.lerp(sp.x, m.x, v), y: NK.lerp(sp.y, m.y, v * v) }; }
            });
        }, function () {
            mig.stroem = null;
            g.spor = ioner.map(function (q) { return { id: q.id, x: q.x, y: q.y }; });
            ioner.forEach(function (q, j) { q.w = null; q.x = pl[gamle.length + j].x; q.y = pl[gamle.length + j].y; });
            t.ioner = gamle.concat(ioner);
            g.ioner = [];
            g.V = g.vis = 0;
            t.V = t.vis = T0 + V0;
        }, function () {
            gamle = t.ioner;
            gamle.forEach(function (q) { q.x0 = q.x; q.y0 = q.y; });
            T0 = t.V;
            pl = mig.pladser(2, gamle.length + ioner.length, T0 + V0, 5);
        });
        this.koe.paa(0.5, function (u) { g.pose.vinkel = VINK * (1 - u); });
        this.koe.paa(0.8, function (u) { g.pose.dx = dx0 * (1 - u); g.pose.dy = dy0 * (1 - u); g.pose.tekst = u; }, function () {
            g.pose = { dx: 0, dy: 0, vinkel: 0, tekst: 1 };
            g.flytter = false;
            g.gammel = V0;
        });
    };
    /* Opgave 4: et salt haeldes fra vaegten ned i vandet */
    P.drys = function (i) {
        var mig = this, g = this.glas[i], t = this.glas[2], tg = this.lay[2], x0 = this.lay[i].cx, y0 = BORD - 88, st = g.st, gamle, nye, pl;
        if (g.V <= 0) return;
        this.koe.paa(0.9, function (u) {
            mig.fald = { x: NK.lerp(x0, tg.cx, u), y: NK.lerp(y0, tg.top - 20, u) - Math.sin(u * Math.PI) * 30, st: st };
            mig.bunke[i] = 1 - u;
        }, function () { mig.vaegtM[i] = 0; });
        this.koe.paa(0.6, function (u) { mig.fald = { x: tg.cx, y: NK.lerp(tg.top - 20, tg.bund - 8, u * u), st: st }; }, function () {
            mig.fald = null;
            g.V = g.vis = 0;
            var l = mig.ionListe(i, i + 7);
            gamle = t.ioner;
            gamle.forEach(function (q) { q.x0 = q.x; q.y0 = q.y; });
            pl = mig.pladser(2, gamle.length + l.length, t.V, 5);
            nye = l.map(function (id, j) { var q = ny(id, { x: tg.cx, y: tg.bund - 22 }, j + i * 4); q.a = 0; return q; });
            t.ioner = gamle.concat(nye);
        });
        this.koe.paa(1.4, function (u) {
            gamle.forEach(function (q, j) { q.x = NK.lerp(q.x0, pl[j].x, u); q.y = NK.lerp(q.y0, pl[j].y, u); });
            nye.forEach(function (q, j) { var p = pl[gamle.length + j]; q.x = NK.lerp(tg.cx, p.x, u); q.y = NK.lerp(tg.bund - 22, p.y, u); q.a = NK.klamp(u * 3, 0, 1); });
        });
    };
    P.haeldAlt = function () {
        for (var i = 0; i < 2; i++) if (this.glas[i].V > 0) { if (this.opg.vaegte) this.drys(i); else this.haeld(i); }
    };
    /* Som det var foer (Se igen) */
    P.foer = function () {
        var o = this.opg, t = this.t;
        this.glas.forEach(function (g, i) {
            g.V = g.vis = o.vaegte ? (i === 2 ? t.V : t["m" + g.navn]) : (i === 2 ? 0 : t["V" + g.navn]);
            g.ioner = [];
            g.spor = [];
            g.gammel = 0;
            g.pose = { dx: 0, dy: 0, vinkel: 0, tekst: 1 };
        });
        if (o.vaegte) { this.vaegtM = [t.mA, t.mB]; this.bunke = [1, 1]; }
        else this.fyldGlas();
    };
    P.igen = function () {
        var mig = this;
        this.foer();
        this.koe.paa(0.6, null, function () {
            var rest = mig.koe.l;
            mig.koe.l = [];
            mig.haeldAlt();
            mig.koe.l = mig.koe.l.concat(rest);
        });
    };
    P.straks = function () {
        var o = this.opg, mig = this, t = this.glas[2], l = [];
        [0, 1].forEach(function (i) {
            var g = mig.glas[i];
            if (o.vaegte) l = l.concat(mig.ionListe(i, i + 7));
            else {
                l = l.concat(g.ioner.map(function (q) { return q.id; }));
                g.spor = g.ioner.map(function (q) { return { id: q.id, x: q.x, y: q.y }; });
                g.gammel = mig.t["V" + g.navn];
            }
            g.ioner = [];
            g.V = g.vis = 0;
        });
        if (o.vaegte) { this.vaegtM = [0, 0]; this.bunke = [0, 0]; }
        t.V = t.vis = this.f.V;
        var pl = this.pladser(2, l.length, t.V, 5);
        t.ioner = l.map(function (id, j) { return ny(id, pl[j], j); });
    };

    /* ----- Steder ------------------------------------------------------------------------------------ */
    P.hvad = function (pt) {
        for (var i = 0; i < 2; i++) if (this.opg && H.inden(pt, this.sted("glas" + i), 4)) return "glas" + i;
        return null;
    };
    P.klik = function () { };
    P.sted = function (id) {
        if (id.indexOf("glas") === 0) {
            var i = parseInt(id.slice(-1), 10), g = this.lay[i];
            if (this.opg.vaegte && i < 2) return { x: g.cx - 108, y: BORD - 108, b: 216, h: 106, luft: 3 };
            return { x: g.x0 - 6, y: g.top - 14, b: g.x1 - g.x0 + 12, h: BORD - g.top + 12, luft: 2, side: "over" };
        }
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Hvert billede ----------------------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        this.koe.opdater(dt);
        this.glas.forEach(function (g) { g.ioner.forEach(function (q) { if (q.lys > 0) q.lys = Math.max(0, q.lys - dt * 0.45); }); });
        this.ark.saet(this.arkHTML());
    };

    P.tegnIoner = function (ctx, i) {
        var mig = this, g = this.glas[i], gg = this.lay[i], tid = this.tid, sky = g.pose.vinkel ? H.baegerVerden(gg, g.pose, gg.cx, gg.y(g.vis)).y + 14 : 0;
        g.spor.forEach(function (q) { H.ion(ctx, q.x, q.y, q.id, H.ION[q.id].r * mig.SK, 0.2, 0); });
        g.ioner.forEach(function (q) {
            var p = q.w;
            if (!p) {
                p = H.baegerVerden(gg, g.pose, q.x, q.y);
                if (sky && p.y < sky) p.y = sky;          /* ionerne bliver i vaesken, naar glasset haelder */
                p.x += Math.sin(tid * 0.7 + q.f) * 1.6;
                p.y += Math.cos(tid * 0.6 + q.f * 1.3) * 1.4;
            }
            H.ion(ctx, p.x, p.y, q.id, H.ION[q.id].r * mig.SK, q.a, q.lys);
        });
    };

    P.tegn = function (ctx, tid, over) {
        var mig = this, o = this.opg;
        if (!o) return;
        if (o.vaegte) this.tegnVaegte(ctx, over);
        else if (!this.arkR.length) H.plads(ctx, 782, 12, 412, 300);

        /* Blandingen bagerst, saa det glas, der hældes, er forrest */
        var rk = [2, 0, 1].sort(function (a, b) { return (mig.glas[a].flytter ? 1 : 0) - (mig.glas[b].flytter ? 1 : 0); });
        if (this.stroem) Tg.straale(ctx, this.stroem.x, this.stroem.y0, this.stroem.y1, 9, "rgba(150, 205, 245, 0.8)", tid);
        rk.forEach(function (i) {
            if (o.vaegte && i < 2) return;
            var g = mig.glas[i], etiket = i === 2 ? (o.vaegte ? null : { linjer: ["Blandingen"] }) : { stor: g.navn, linjer: [g.st.formel, D.bet(g.c, o.begreb ? 2 : 3) + " M"] };
            H.baeger(ctx, mig.lay[i], { V: g.vis, pose: g.pose, etiket: etiket, gammel: g.gammel, lys: over === "glas" + i && mig.motor.tillad("glas" + i),
                indhold: function () { mig.tegnIoner(ctx, i); } });
        });
        if (this.fald) Tg.pulver(ctx, this.fald.x, this.fald.y, 32, 14, this.fald.st, 6);
        if (this.glas.some(function (g) { return g.ioner.length; })) H.tekst(ctx, "Hver ion på tegningen er 0,010 mol", o.vaegte ? 250 : 260, BORD + 23, 17, "#dfe6ee", "center", "500");
    };

    P.tegnVaegte = function (ctx, over) {
        var mig = this;
        /* Krukkerne paa hylden over vaegtene */
        ctx.save();
        var hy = ctx.createLinearGradient(0, 176, 0, 188);
        hy.addColorStop(0, "#c3cad3");
        hy.addColorStop(0.16, "#8b94a0");
        hy.addColorStop(0.6, "#59616d");
        hy.addColorStop(1, "#2f353e");
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.fillRect(18, 188, 454, 5);
        ctx.fillStyle = hy;
        NK.Opgavemotor.rundt(ctx, 14, 176, 462, 12, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(14, 176, 462, 2);
        ctx.restore();
        [0, 1].forEach(function (i) {
            var x = mig.lay[i].cx, st = mig.glas[i].st;
            Tg.krukke(ctx, x, 176, 164, st, { linje3: D.to(st.Mv) + " g/mol" });
            if (over === "glas" + i && mig.motor.tillad("glas" + i)) {
                ctx.save();
                ctx.fillStyle = "rgba(242, 197, 61, 0.12)";
                NK.Opgavemotor.rundt(ctx, x - 112, BORD - 110, 224, 110, 12);
                ctx.fill();
                ctx.restore();
            }
            var sk = Tg.vaegt(ctx, x, BORD, 212, D.to(mig.vaegtM[i]) + " g", {});
            Tg.bunke(ctx, sk.x, sk.y, sk.b * 0.72, st, mig.bunke[i], 22, 3 + i);
        });
    };

    NK.SimBland = SimBland;
}());
