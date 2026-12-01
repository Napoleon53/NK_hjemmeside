/* =====================================================================
   sim_fortynd.js - fane 4: Fortynding

   Flasken, pipetten, maalekolben og sproejteflasken til venstre og arket
   til hoejre. Kuglerne er det opløste stof: der er lige mange i pipetten
   foer og i kolben efter. I opgave 1 laver eleven selv fortyndingen;
   bagefter regnes der, og scenen goer det, der er regnet (med Se igen).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn, ST = D.stof("CuSO4");
    var BORD = 372;

    function SimFortynd() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.vis = {};
        this.arkR = [];
        this.arkSpm = null;
    }

    var P = SimFortynd.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 742, 14, 450); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o;
        var t = this.t = tal || { V1: o.V1, V2: o.V2 };
        var f = this.f = {}, c1 = t.c1 !== undefined ? t.c1 : D.STAM;
        f.c1 = c1;
        if (o.id === "V1") { f.c2 = t.c2; f.V2 = t.V2; f.V1 = t.c2 * t.V2 / c1; }
        else if (o.glas) { f.c2 = t.c2; f.V1 = t.V1; f.V2 = c1 * t.V1 / t.c2; f.vand = f.V2 - t.V1; }
        else { f.V1 = t.V1; f.V2 = t.V2; f.c2 = c1 * t.V1 / t.V2; }
        this.vis = {};
        this.fase = 0;
        this.p = { x: 250, top: 34, fyld: 0 };
        this.kmL = 0;
        this.kn = 0;
        this.gmL = o.glas ? t.V1 : 0;
        this.sp = { dx: 0, dy: 0, v: 0, straale: 0 };
        this.fl = Tg.flaskeGeo(96, BORD, 196);
        this.kg = Tg.kolbeGeo(432, BORD, 310 * NK.klamp(Math.pow(f.V2 / 250, 1 / 3), 0.78, 1.12));
        this.sg = Tg.sproejteGeo(572, BORD, 148);
        this.gg = o.glas ? Tg.glasGeo(190, BORD, 318) : null;
        /* Antallet af kugler: én for hver 0,0025 mol */
        this.antal = Math.max(2, Math.round(c1 * f.V1 / 1000 / 0.0025));
        var r = Tg.froe(nr + 4), ku = this.ku = [];
        for (var i = 0; i < this.antal; i++) {
            var bedst = null;
            for (var k = 0; k < 24; k++) {
                var q = { u: r() * 2 - 1, v: r() * 2 - 1, m: 9 };
                if (Math.hypot(q.u, q.v) > 0.95) continue;
                ku.forEach(function (z) { q.m = Math.min(q.m, Math.hypot(z.u - q.u, z.v - q.v)); });
                if (!bedst || q.m > bedst.m) bedst = q;
            }
            ku.push(bedst || { u: 0, v: 0, m: 0 });
        }
        this.saetArk([], null);
    };

    P.iGang = function () { return this.koe.gang(); };
    P.saetArk = function (r, spm) { this.arkR = r; this.arkSpm = spm; };

    /* ----- Arket ----------------------------------------------------------------------- */
    P.arkHTML = function () {
        var t = this.t, f = this.f, o = this.opg, h = "", spm = this.arkSpm, rig = H.rig, br = H.broek, tal = H.tal;
        if (!t) return "";
        var c1 = D.bet(f.c1) + " M", c2 = D.bet(f.c2) + " M", V1 = D.bet(f.V1) + " mL", V2 = D.bet(f.V2) + " mL";
        this.arkR.forEach(function (r) {
            var k = r.replace(/[?F]$/, ""), sl = r.slice(-1), hel = sl !== "?" && sl !== "F";
            if (r === "lov") h += H.linje("Stofmængden er den samme før og efter", rig("c_før · V_før = c_efter · V_efter"));
            else if (k === "c" && o.id === "c2") {
                h += H.linje("Koncentrationen efter", rig("c_efter = ") + (sl === "F" ? tal("c", "", true, "c") :
                    br(rig("c_før · V_før"), rig("V_efter")) + " = " + br(c1 + " · " + t.V1 + " mL", t.V2 + " mL") + " = " + tal("c", c2, !hel, "c")));
            } else if (k === "c" && o.id === "V1") {
                h += H.linje("Volumenet fra flasken", rig("V_før = ") + (sl === "F" ? tal("V", "", true, "c") :
                    br(rig("c_efter · V_efter"), rig("c_før")) + " = " + br(c2 + " · " + t.V2 + " mL", c1) + " = " + tal("V", V1, !hel, "c")));
            } else if (k === "c") {
                h += H.linje("Volumenet efter", rig("V_efter = ") + (sl === "F" ? tal("V", "", true, "c") :
                    br(rig("c_før · V_før"), rig("c_efter")) + " = " + br(c1 + " · " + t.V1 + " mL", c2) + " = " + tal("V", V2, !hel, "c")));
            } else if (k === "vand") {
                h += H.linje("Vandet, der skal hældes i", rig("V_vand = ") + (hel ? V2 + " − " + t.V1 + " mL = " : "") + tal("V", D.bet(f.vand || 0) + " mL", !hel, "vand"));
            }
        });
        void spm;
        return h;
    };

    /* ----- Steder ---------------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var v = this.vis;
        if (v.pipette && H.inden(pt, this.sted("pipette"), 6)) return "pipette";
        if (v.sproejte && H.inden(pt, this.sted("sproejte"), 4)) return "sproejte";
        if (v.kolbe && H.inden(pt, this.sted("kolbe"), 2)) return "kolbe";
        if (v.flaske && H.inden(pt, { x: this.fl.x0, y: this.fl.y0, b: this.fl.b, h: this.fl.h })) return "flaske";
        return null;
    };
    P.klik = function () { };
    P.sted = function (id) {
        var g = this.kg;
        if (id === "c" || id === "vand") return this.motor.domSted(this.ark.find(id));
        if (id === "pipette") return { x: this.p.x - 24, y: this.p.top, b: 48, h: 284, side: "hoejre" };
        if (id === "kolbe") return { x: g.cx - g.boble.r - 4, y: g.y0 + 4, b: 2 * g.boble.r + 8, h: BORD - g.y0 - 8, side: "venstre" };
        if (id === "sproejte") return { x: this.sg.x0 + 14, y: this.sg.y0 + 2, b: this.sg.b - 8, h: this.sg.h - 6 };
        if (id === "maal") {
            if (this.gg) return { x: this.gg.cx - 62, y: 280, b: 124, h: 48 };
            return this.vis.kolbe ? { x: g.cx - 62, y: g.boble.y - g.boble.r * 0.5 - 24, b: 124, h: 48 } : { x: 370, y: 250, b: 124, h: 48 };
        }
        return null;
    };

    /* ----- Fortyndingen: pipetten op af flasken, over i kolben, vand til maerket --------------- */
    P.sug = function () {
        var mig = this, p = this.p, x1 = this.fl.hals.x, t1 = this.fl.hals.y - 150;
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(250, x1, u); p.top = NK.lerp(34, t1, u) - Math.sin(u * Math.PI) * 10; });
        this.koe.paa(0.9, function (u) { p.fyld = u; });
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(x1, 250, u); p.top = NK.lerp(t1, 34, u); }, function () { mig.fase = 1; });
    };
    P.toem = function () {
        var mig = this, p = this.p, g = this.kg, t1 = g.hals.y - 262;
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(250, g.cx, u); p.top = NK.lerp(34, t1, u); });
        this.koe.paa(1.0, function (u) { p.fyld = 1 - u; mig.kmL = mig.f.V1 * u; mig.kn = u; });
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(g.cx, 250, u); p.top = NK.lerp(t1, 34, u); }, function () { mig.fase = 2; });
    };
    P.vand = function () {
        var mig = this, sg = this.sg, maal, x, y;
        if (this.gg) { x = this.gg.ind.x1 - 20; y = this.gg.ind.top - 24; } else { x = this.kg.cx + 6; y = this.kg.hals.y - 18; }
        var dx = x - sg.tud.x, dy = y - sg.tud.y, v0 = this.gg ? this.gmL : this.kmL;
        maal = this.f.V2;
        this.koe.paa(0.8, function (u) { mig.sp.dx = dx * u; mig.sp.dy = dy * u; mig.sp.v = -0.35 * u; });
        this.koe.paa(1.8, function (u) { mig.sp.straale = 1; var V = NK.lerp(v0, maal, u); if (mig.gg) mig.gmL = V; else mig.kmL = V; }, function () { mig.sp.straale = 0; });
        this.koe.paa(0.8, function (u) { mig.sp.dx = dx * (1 - u); mig.sp.dy = dy * (1 - u); mig.sp.v = -0.35 * (1 - u); }, function () { mig.fase = 3; });
    };
    P.naeste = function () { if (this.fase === 0) this.sug(); else if (this.fase === 1) this.toem(); else if (this.fase === 2) this.vandNu(); };
    P.vandNu = function () { this.vand(); };
    P.alt = function () {
        var mig = this;
        if (this.gg) { this.vand(); return; }
        if (this.fase === 0) this.sug();
        if (this.fase <= 1) this.toem();
        /* Vandet foerst, naar pipetten er toemt (kmL er kendt) */
        this.koe.paa(0.05, null, function () { mig.vand(); });
    };
    P.igen = function () {
        this.fase = 0; this.kmL = 0; this.kn = 0; this.p.fyld = 0;
        if (this.gg) this.gmL = this.t.V1;
        this.alt();
    };
    P.straks = function () { this.fase = 3; this.kmL = this.f.V2; this.kn = 1; if (this.gg) this.gmL = this.f.V2; };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        this.ark.saet(this.arkHTML());
    };

    /* ----- Tegn ------------------------------------------------------------------------------- */
    function seddel(ctx, x, y, l1, l2, spm) {
        var b = 124, h = 48;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(x - b / 2 + 3, y - h / 2 + 4, b, h);
        ctx.fillStyle = spm ? "#fff8e1" : "#fbfaf5";
        ctx.fillRect(x - b / 2, y - h / 2, b, h);
        ctx.strokeStyle = spm ? "#e0a91a" : "#b9b4a2";
        ctx.lineWidth = spm ? 3.5 : 1;
        ctx.strokeRect(x - b / 2, y - h / 2, b, h);
        H.tekst(ctx, l1, x, y - 11, 16, "#1c1f26", "center", "600");
        H.tekst(ctx, l2, x, y + 11, 19, spm ? "#8a6510" : "#9a4f0c", "center", "600");
        ctx.restore();
    }

    P.tegn = function (ctx, tid, over) {
        if (!this.f) return;
        var v = this.vis, f = this.f, t = this.t, g = this.kg, mig = this, tillad = this.motor.tillad.bind(this.motor);

        if (v.flaske) {
            Tg.flaske(ctx, this.fl, Tg.vaeske(ST, D.STAM), [ST.formel, D.bet(D.STAM) + " M"], 0);
            H.tekst(ctx, "Flasken", this.fl.cx, BORD + 22, 16, "#b9c2cd");
        }
        /* Kolben (eller pladsen til den) */
        if (v.kolbe === "spm") H.plads(ctx, 372, 150, 120, 214);
        else if (v.kolbe) {
            var c = this.kmL > 0 ? f.c1 * f.V1 * this.kn / this.kmL : 0;
            Tg.kolbe(ctx, g, { fyld: this.kmL / f.V2, farve: Tg.vaeske(ST, c), tekst: f.V2 + " mL", lys: over === "kolbe" && tillad("kolbe") ? 1 : 0 });
            if (this.kn > 0) {
                var top = this.kmL / f.V2;
                this.ku.forEach(function (q, i) {
                    if (i >= Math.round(mig.antal * mig.kn)) return;
                    /* Foer vandet ligger kuglerne lavt, bagefter er de fordelt i hele kolben */
                    var x = g.boble.x + q.u * g.boble.r * 0.8 * NK.klamp(0.45 + top, 0, 1);
                    var y = NK.lerp(g.bund - 9 - (q.v + 1) * 4, g.boble.y + q.v * g.boble.r * 0.76, NK.klamp((top - 0.1) / 0.75, 0, 1));
                    H.kugle(ctx, x, y, 6.5, 0);
                });
            }
        }
        if (v.maal && !this.gg) {
            var s = this.sted("maal");
            seddel(ctx, s.x + 62, s.y + 24, v.kolbe && v.kolbe !== "spm" ? ST.formel : "Målet", v.maal === "spm" ? "? M" : D.bet(f.c2) + " M", v.maal === "spm");
        }

        /* Foer kolben kommer frem: pilen fra flasken til maalet */
        if (v.maal && !v.kolbe && !this.gg) {
            ctx.save();
            ctx.strokeStyle = "#f2c53d";
            ctx.fillStyle = "#f2c53d";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(176, 274);
            ctx.lineTo(340, 274);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(356, 274);
            ctx.lineTo(336, 263);
            ctx.lineTo(336, 285);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, "ti gange tyndere", 262, 250, 18, "#f5dd8a", "center", "600");
        }

        /* Baegerglasset i opgave 4 */
        if (this.gg) {
            var cg = f.c1 * t.V1 / this.gmL;
            Tg.glas(ctx, this.gg, this.gmL, Tg.vaeske(ST, cg), v.linje ? f.V2 : 0);
            this.ku.forEach(function (q) {
                var gg = mig.gg, y0 = gg.ymL(mig.gmL) + 10, y1 = gg.ind.bund - 10;
                H.kugle(ctx, NK.lerp(gg.ind.x0 + 14, gg.ind.x1 - 14, (q.u + 1) / 2), NK.lerp(y0, y1, (q.v + 1) / 2), 7, 0);
            });
            H.skilt(ctx, this.fase === 3 ? D.bet(f.c2) + " M" : D.bet(f.c1) + " M", this.gg.cx - 70, BORD + 21, "c", 17);
            H.skilt(ctx, (this.fase === 3 ? D.bet(f.V2) : t.V1) + " mL", this.gg.cx + 70, BORD + 21, "V", 17);
            if (this.fase < 3) seddel(ctx, 470, 120, "Målet", D.bet(f.c2) + " M", false);
        }

        /* Sproejteflasken */
        if (v.sproejte) {
            ctx.save();
            ctx.translate(this.sp.dx, this.sp.dy);
            Tg.sproejte(ctx, this.sg, over === "sproejte" && tillad("sproejte") ? 1 : 0, this.sp.v);
            ctx.restore();
            if (this.sp.straale) {
                if (this.gg) Tg.straale(ctx, this.gg.ind.x1 - 22, this.gg.ind.top - 16, this.gg.ymL(this.gmL), 5, null, tid);
                else Tg.straale(ctx, g.cx, g.hals.y - 10, g.hals.y + 60, 4, null, tid);
            }
        }

        /* Pipetten */
        if (v.pipette) {
            var w = NK.klamp(Math.sqrt(f.V1 / 14), 0.85, 1.7), pg = Tg.pipetteGeo(this.p.x, this.p.top, 284, w);
            var spm = v.pipette === "spm";
            Tg.pipette(ctx, pg, { fyld: this.p.fyld, farve: Tg.vaeske(ST, f.c1), tekst: null, lys: over === "pipette" && tillad("pipette") ? 1 : 0 });
            if (this.p.fyld > 0.1) {
                var M = NK.Sprites.MAAL.pipette;
                this.ku.forEach(function (q, i) {
                    if (i >= Math.round(mig.antal * mig.p.fyld)) return;
                    H.kugle(ctx, pg.cx + q.u * M.bobleRx * pg.kx * 0.62, pg.y0 + M.bobleY * pg.k + q.v * M.bobleRy * pg.k * 0.8, mig.antal > 10 ? 4 : 5.5, 0);
                });
            }
            H.skilt(ctx, spm ? "? mL" : D.bet(f.V1, 2) + " mL", this.p.x, BORD + 21 - (this.p.x !== 250 || this.koe.gang() ? 0 : 0), spm ? "spm" : "V", 17);
        }
        /* Det, pipetten havde foer (opgave 1, sidste trin) */
        if (v.genfaerd) {
            this.ku.forEach(function (q) { H.kugle(ctx, 250 + q.u * 12, 34 + 124 * 284 / 260 + q.v * 28, 5.5, 0); });
            H.tekst(ctx, "før", 285, 150, 16, "#b9c2cd", "left");
        }
        if (v.skilte && !this.gg) { /* tallene staar paa flasken, pipetten, kolben og etiketten */ }
        void t;
    };

    NK.SimFortynd = SimFortynd;
}());
