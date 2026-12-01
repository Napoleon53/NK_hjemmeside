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
    var BORD = 372, PH = 236, PT = 86;      /* pipettens hoejde og plads i stativet */

    function SimFortynd() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.vis = {};
        this.arkR = [];
        this.arkSpm = null;
    }

    var P = SimFortynd.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 770, 14, 424); };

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
        this.spil = null;
        this.fase = 0;
        this.p = { x: 250, top: PT, fyld: 0 };
        this.kmL = 0;
        this.kn = 0;
        this.gmL = o.glas ? t.V1 : 0;
        this.sp = { dx: 0, dy: 0, v: 0, straale: 0 };
        this.fl = Tg.flaskeGeo(100, BORD, 224);
        this.kg = Tg.kolbeGeo(432, BORD, 310 * NK.klamp(Math.pow(f.V2 / 250, 1 / 3), 0.94, 1.12));
        this.sg = Tg.sproejteGeo(586, BORD, 160);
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
            else if (k === "c") {
                var v = o.id === "c2" ? ["Koncentrationen efter", "c_efter", "c_før · V_før", "V_efter", c1 + " · " + t.V1 + " mL", t.V2 + " mL", "c", c2] :
                    (o.id === "V1" ? ["Volumenet fra flasken", "V_før", "c_efter · V_efter", "c_før", c2 + " · " + t.V2 + " mL", c1, "V", V1] :
                    ["Volumenet efter", "V_efter", "c_før · V_før", "c_efter", c1 + " · " + t.V1 + " mL", c2, "V", V2]);
                h += H.linje(v[0], sl === "F" ? rig(v[1]) + " = " + tal(v[6], "", true, "c") :
                    [rig(v[1]) + " = " + br(rig(v[2]), rig(v[3])) + " = " + br(v[4], v[5]), rig(v[1]) + " = " + tal(v[6], v[7], !hel, "c")]);
            } else if (k === "vand") {
                h += H.linje("Vandet, der skal hældes i", rig("V_vand = ") + (hel ? V2 + " − " + t.V1 + " mL = " : "") + tal("V", D.bet(f.vand || 0) + " mL", !hel, "vand"));
            }
        });
        void spm;
        return h;
    };

    /* ----- Spillet: en pipette og en kolbe skal ramme maalet -------------------------------- */
    var SP = [10, 25, 50], SK = [100, 250, 500];
    P.spilKlar = function () {
        this.vis = { spil: 1 };
        this.saetArk([], null);
        var alle = [];
        SP.forEach(function (p) { SK.forEach(function (k) { if (alle.indexOf(p / k) < 0) alle.push(p / k); }); });
        var let3 = [0.1, 0.5, 0.25], rest = [], mig = this;
        function bl(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
        rest = bl(alle);
        var maal = bl(let3).concat(rest);
        for (var i = 1; i < maal.length; i++) if (maal[i] === maal[i - 1]) { var x = maal[i]; maal.splice(i, 1); maal.push(x); }
        this.spil = { maal: 0.1, liste: maal, p: -1, k: -1, fyld: 0, c: 0, dom: null };
        void mig;
    };
    P.spilNy = function (nr) {
        if (nr === 0) this.spilKlar();
        var s = this.spil;
        s.maal = s.liste[nr % s.liste.length];
        s.p = s.k = -1;
        s.fyld = 0;
        s.dom = null;
    };
    P.spilKlik = function (id) {
        var s = this.spil, mig = this, i = parseInt(id.slice(2), 10);
        if (!s || s.dom) return;
        if (id[1] === "p") s.p = i; else s.k = i;
        if (s.p < 0 || s.k < 0) return;
        var c = SP[s.p] / SK[s.k], ok = Math.abs(c - s.maal) < 1e-9;
        s.c = c;
        this.koe.paa(0.5, function (u) { s.fyld = u; }, function () {
            s.dom = ok ? "ok" : "fejl";
            var gange = D.bet(SK[s.p >= 0 ? s.k : 0] / SP[s.p]).replace(/,0+$/, "").replace(/(,\d*?)0+$/, "$1");
            mig.motor.spilSvar(ok, SP[s.p] + " mL i " + SK[s.k] + " mL bliver " + gange + " gange tyndere. Det giver " + D.bet(c) + " M.");
        });
    };
    P.spilSted = function (id) {
        var i = parseInt(id.slice(2), 10);
        if (id[1] === "p") return { x: 208 + i * 74, y: PT, b: 52, h: PH };
        var g = this.spilKolbe(i);
        return { x: g.cx - g.boble.r - 4, y: g.y0 + 4, b: 2 * g.boble.r + 8, h: BORD - g.y0 - 8 };
    };
    P.spilKolbe = function (i) { return Tg.kolbeGeo([510, 636, 776][i], BORD, [218, 256, 300][i]); };

    P.tegnSpil = function (ctx, over) {
        var s = this.spil, mig = this, spiller = this.motor.spil && this.motor.spil.fase !== "start" && this.motor.spil.fase !== "slut";
        Tg.flaske(ctx, this.fl, Tg.vaeske(ST, D.STAM), [ST.formel, D.bet(D.STAM) + " M"], 0);
        H.tekst(ctx, "Flasken", this.fl.cx, BORD + 22, 16, "#b9c2cd");
        /* Stativet */
        ctx.save();
        ctx.fillStyle = "#59606e";
        NK.Opgavemotor.rundt(ctx, 192, BORD - 9, 236, 9, 3);
        ctx.fill();
        ctx.fillRect(196, 100, 7, BORD - 106);
        ctx.fillStyle = "#7d8594";
        NK.Opgavemotor.rundt(ctx, 192, 126, 224, 9, 4);
        ctx.fill();
        ctx.restore();
        SP.forEach(function (v, i) {
            var valgt = s.p === i, pg = Tg.pipetteGeo(234 + i * 74, PT, PH, [1.1, 1.45, 1.8][i]);
            Tg.pipette(ctx, pg, { fyld: valgt && !s.fyld ? 1 : (valgt ? 1 - s.fyld : 0), farve: Tg.vaeske(ST, D.STAM), tekst: null, lys: over === "sp" + i ? 1 : 0 });
            H.skilt(ctx, v + " mL", 234 + i * 74, BORD + 21, "V", 16);
            if (valgt) mig.ramme(ctx, mig.spilSted("sp" + i));
        });
        SK.forEach(function (v, i) {
            var valgt = s.k === i, g = mig.spilKolbe(i);
            Tg.kolbe(ctx, g, { fyld: valgt ? s.fyld : 0, farve: Tg.vaeske(ST, s.c), tekst: null, lys: over === "sk" + i ? 1 : 0 });
            H.skilt(ctx, v + " mL", g.cx, BORD + 21, "V", 16);
            if (valgt) mig.ramme(ctx, mig.spilSted("sk" + i), s.dom);
            if (valgt && s.dom) H.skilt(ctx, D.bet(s.c) + " M", g.cx, g.boble.y, "c", 18);
        });
        if (spiller) {
            ctx.save();
            ctx.translate(1010, 168);
            ctx.rotate(-0.02);
            ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
            ctx.fillRect(-114, -74, 236, 156);
            ctx.fillStyle = "#fff6cf";
            ctx.fillRect(-120, -80, 236, 156);
            H.tekst(ctx, "Lav", 0, -44, 24, "#6b5f36");
            H.tekst(ctx, D.bet(s.maal) + " M", 0, 12, 46, "#9a4f0c", "center", "600");
            ctx.restore();
        }
    };
    P.ramme = function (ctx, s, dom) {
        ctx.save();
        ctx.strokeStyle = dom === "ok" ? "#3fae72" : (dom === "fejl" ? "#e05446" : "#3d9ee0");
        ctx.lineWidth = 4;
        NK.Opgavemotor.rundt(ctx, s.x - 5, s.y - 5, s.b + 10, s.h + 10, 10);
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Steder ---------------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var v = this.vis;
        if (v.spil) {
            for (var i = 0; i < 3; i++) {
                if (H.inden(pt, this.spilSted("sp" + i), 8)) return "sp" + i;
                if (H.inden(pt, this.spilSted("sk" + i), 6)) return "sk" + i;
            }
            return null;
        }
        if (v.pipette && H.inden(pt, this.sted("pipette"), 6)) return "pipette";
        if (v.sproejte && H.inden(pt, this.sted("sproejte"), 4)) return "sproejte";
        if (v.kolbe && H.inden(pt, this.sted("kolbe"), 2)) return "kolbe";
        if (v.flaske && H.inden(pt, { x: this.fl.x0, y: this.fl.y0, b: this.fl.b, h: this.fl.h })) return "flaske";
        return null;
    };
    P.klik = function (id) { if (this.spil) this.spilKlik(id); };
    P.sted = function (id) {
        var g = this.kg;
        if (id === "c" || id === "vand") return this.motor.domSted(this.ark.find(id));
        if (id === "pipette") return { x: this.p.x - 24, y: this.p.top, b: 48, h: PH, side: "hoejre" };
        if (id === "kolbe") return { x: g.cx - g.boble.r - 4, y: g.y0 + 4, b: 2 * g.boble.r + 8, h: BORD - g.y0 - 8, side: "venstre" };
        if (id === "sproejte") return { x: this.sg.x0 + 14, y: this.sg.y0 + 2, b: this.sg.b - 8, h: this.sg.h - 6 };
        if (id === "maal") {
            if (this.gg) return { x: this.gg.cx - 62, y: 280, b: 124, h: 48 };
            if (this.vis.kolbe === "spm") return { x: 370, y: 74, b: 124, h: 48 };
            return this.vis.kolbe ? { x: g.cx + 22, y: g.y0 + 78 * g.k, b: 124, h: 48 } : { x: 400, y: 238, b: 124, h: 48 };
        }
        return null;
    };

    /* ----- Fortyndingen: pipetten op af flasken, over i kolben, vand til maerket --------------- */
    P.sug = function () {
        var mig = this, p = this.p, x1 = this.fl.hals.x, t1 = this.fl.hals.y - 108;
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(250, x1, u); p.top = NK.lerp(PT, t1, u) - Math.sin(u * Math.PI) * 40; });
        this.koe.paa(0.9, function (u) { p.fyld = u; });
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(x1, 250, u); p.top = NK.lerp(t1, PT, u) - Math.sin(u * Math.PI) * 40; }, function () { mig.fase = 1; });
    };
    P.toem = function () {
        var mig = this, p = this.p, g = this.kg, t1 = g.hals.y - 150;
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(250, g.cx, u); p.top = NK.lerp(PT, t1, u) - Math.sin(u * Math.PI) * 60; });
        this.koe.paa(1.0, function (u) { p.fyld = 1 - u; mig.kmL = mig.f.V1 * u; mig.kn = u; });
        this.koe.paa(0.9, function (u) { p.x = NK.lerp(g.cx, 250, u); p.top = NK.lerp(t1, PT, u) - Math.sin(u * Math.PI) * 60; }, function () { mig.fase = 2; });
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
        if (this.vis.spil) { this.tegnSpil(ctx, over); return; }
        var v = this.vis, f = this.f, t = this.t, g = this.kg, mig = this, tillad = this.motor.tillad.bind(this.motor);

        if (v.flaske) {
            Tg.flaske(ctx, this.fl, Tg.vaeske(ST, D.STAM), [ST.formel, D.bet(D.STAM) + " M"], 0);
            H.tekst(ctx, "Flasken", this.fl.cx, BORD + 22, 16, "#b9c2cd");
        }
        /* Kolben (eller pladsen til den) */
        if (v.kolbe === "spm") { H.plads(ctx, 366, 140, 132, 226); H.skilt(ctx, "? mL", 432, BORD + 21, "spm", 17); }
        else if (v.kolbe) {
            var c = this.kmL > 0 ? f.c1 * f.V1 * this.kn / this.kmL : 0;
            Tg.kolbe(ctx, g, { fyld: this.kmL / f.V2, farve: Tg.vaeske(ST, c), tekst: null, lys: over === "kolbe" && tillad("kolbe") ? 1 : 0 });
            if (this.kn > 0) {
                var top = this.kmL / f.V2;
                this.ku.forEach(function (q, i) {
                    if (i >= Math.round(mig.antal * mig.kn)) return;
                    /* Foer vandet ligger kuglerne lavt, bagefter er de fordelt i hele kolben */
                    var x = g.boble.x + q.u * g.boble.r * 0.8 * NK.klamp(0.45 + top, 0, 1);
                    var y = NK.lerp(g.bund - 9 - (q.v + 1) * 4, g.boble.y + q.v * g.boble.r * 0.76, NK.klamp((top - 0.1) / 0.75, 0, 1));
                    H.kugle(ctx, x, y, 7.5, 0);
                });
            }
            H.skilt(ctx, Math.round(f.V2) + " mL", g.cx, BORD + 21, "V", 17);
        }
        if (v.maal && !this.gg) {
            var s = this.sted("maal");
            if (v.kolbe && v.kolbe !== "spm") { ctx.save(); ctx.strokeStyle = "#c9c3b3"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g.cx + 6, s.y + 10); ctx.lineTo(s.x + 6, s.y + 22); ctx.stroke(); ctx.restore(); }
            seddel(ctx, s.x + 62, s.y + 24, v.kolbe && v.kolbe !== "spm" ? ST.formel : "Målet", v.maal === "spm" ? "? M" : D.bet(f.c2) + " M", v.maal === "spm");
        }

        /* Foer kolben kommer frem: pilen fra flasken til maalet */
        if (v.maal && !v.kolbe && !this.gg) {
            ctx.save();
            ctx.strokeStyle = "#f2c53d";
            ctx.fillStyle = "#f2c53d";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(196, 262);
            ctx.lineTo(370, 262);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(388, 262);
            ctx.lineTo(366, 250);
            ctx.lineTo(366, 274);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, "ti gange tyndere", 290, 238, 19, "#f5dd8a", "center", "600");
        }

        /* Baegerglasset i opgave 4 */
        if (this.gg) {
            var cg = f.c1 * t.V1 / this.gmL;
            Tg.glas(ctx, this.gg, this.gmL, Tg.vaeske(ST, cg), 0);
            if (v.linje) H.stiplet(ctx, this.gg.ind.x0 + 3, this.gg.ind.x1 - 3, this.gg.ymL(f.V2), "#f2c53d");
            if (v.linje) H.tekst(ctx, D.bet(f.V2) + " mL", this.gg.ind.x1 + 34, this.gg.ymL(f.V2), 18, "#f5dd8a", "left", "600");
            this.ku.forEach(function (q) {
                var gg = mig.gg, y0 = gg.ymL(mig.gmL) + 10, y1 = gg.ind.bund - 10;
                H.kugle(ctx, NK.lerp(gg.ind.x0 + 14, gg.ind.x1 - 14, (q.u + 1) / 2), NK.lerp(y0, y1, (q.v + 1) / 2), 7, 0);
            });
            H.skilt(ctx, this.fase === 3 ? D.bet(f.c2) + " M" : D.bet(f.c1) + " M", this.gg.cx - 70, BORD + 21, "c", 17);
            H.skilt(ctx, (this.fase === 3 ? D.bet(f.V2) : t.V1) + " mL", this.gg.cx + 70, BORD + 21, "V", 17);
            if (this.fase < 3) seddel(ctx, 540, 90, "Målet", D.bet(f.c2) + " M", false);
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

        /* Pipetten i sit stativ */
        if (v.pipette) {
            ctx.save();
            ctx.fillStyle = "#59606e";
            NK.Opgavemotor.rundt(ctx, 206, BORD - 9, 96, 9, 3);
            ctx.fill();
            ctx.fillRect(212, 100, 7, BORD - 106);
            ctx.fillStyle = "#7d8594";
            NK.Opgavemotor.rundt(ctx, 208, 126, 46, 9, 4);
            ctx.fill();
            ctx.restore();
            var w = NK.klamp(Math.sqrt(f.V1 / 11), 1.15, 1.9), pg = Tg.pipetteGeo(this.p.x, this.p.top, PH, w);
            var spm = v.pipette === "spm";
            Tg.pipette(ctx, pg, { fyld: this.p.fyld, farve: Tg.vaeske(ST, f.c1), tekst: null, lys: over === "pipette" && tillad("pipette") ? 1 : 0 });
            if (this.p.fyld > 0.1) {
                var M = NK.Sprites.MAAL.pipette;
                this.ku.forEach(function (q, i) {
                    if (i >= Math.round(mig.antal * mig.p.fyld)) return;
                    H.kugle(ctx, pg.cx + q.u * M.bobleRx * pg.kx * 0.62, pg.y0 + M.bobleY * pg.k + q.v * M.bobleRy * pg.k * 0.8, mig.antal > 10 ? 4.5 : 6, 0);
                });
            }
            H.skilt(ctx, spm ? "? mL" : D.bet(f.V1, 2) + " mL", 250, BORD + 21, spm ? "spm" : "V", 17);
        }
        /* Det, pipetten havde foer (opgave 1, sidste trin) */
        if (v.genfaerd) {
            this.ku.forEach(function (q) { H.kugle(ctx, 250 + q.u * 10, PT + 124 * PH / 260 + q.v * 24, 5.5, 0); });
            H.tekst(ctx, "før", 285, PT + 112, 16, "#b9c2cd", "left");
        }
        if (v.skilte && !this.gg) { /* tallene staar paa flasken, pipetten, kolben og etiketten */ }
        void t;
    };

    NK.SimFortynd = SimFortynd;
}());
