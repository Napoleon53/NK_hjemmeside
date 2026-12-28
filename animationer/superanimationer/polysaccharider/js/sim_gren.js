/* =====================================================================
   sim_gren.js - fane 2: Forgreninger (gen 3, 19. dec. 2026)

   Gen 2's fane paa opgavemotoren, paa et lyst ark i laboratoriet:
     Amylopectin  et stykke amylopectin som haworthformler med numre og en
                  forgrening; navnet paa bindingen flyver ned paa "?"
     Kaploebet    amylose, amylopectin og glykogen med 30 enheder hver.
                  Eleven saetter et enzym paa hver ende, gaetter, hvem der
                  bliver foerst faerdig, og saa begynder spaltningen (Niels
                  27. dec. 2026: halv fart, og et forventningsspoergsmaal
                  foerst). Et enzym spalter én enhed af ad gangen; naar alle
                  grene paa en enhed er spaltet af, rykker et enzym videre
                  til den. Taellerne til hoejre fyldes.
   Modellen: et molekyle er et trae af enheder. En ende er en enhed uden
   noget paa sig. Jo flere ender, jo hurtigere frigives glucosen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, E = NK.Enhed, T = NK.Tegning, H = NK.Hj, F = H.FARVE;

    var KLIP = 0.44;           /* sekunder pr. spaltning for ét enzym */
    var FLYV = 0.95;           /* en spaltet enhed flyver hen til taelleren */
    var STARTPAUSE = 1.2;      /* ro, foer spaltningen begynder */
    var PAA = 1.2;             /* enzymerne saetter sig paa enderne */
    var VEJ = { E: [1, 0], UR: [1, -1], DR: [0, 1] };
    var ARK = { x: 14, y: 6, b: 1172, h: 358 };

    function Sim() { this.t = 0; this.nulstil(0); }
    var P = Sim.prototype;
    P.bordY = 372;

    function bygMolekyle(m) {
        var enh = [];
        if (m.spiral) {
            for (var i = 0; i < D.ANTAL_GREN; i++) enh.push({ c: i, r: 0, p: i - 1, boern: [] });
        } else {
            var findes = {};
            m.kaeder.forEach(function (k) {
                var p, c, r;
                if (k.fra === null) { c = 0; r = 0; enh.push({ c: c, r: r, p: -1, boern: [] }); findes["0,0"] = 0; p = 0; }
                else { c = k.fra[0]; r = k.fra[1]; p = findes[c + "," + r]; }
                k.vej.split(" ").forEach(function (sk) {
                    c += VEJ[sk][0]; r += VEJ[sk][1];
                    enh.push({ c: c, r: r, p: p, boern: [] });
                    p = enh.length - 1;
                    findes[c + "," + r] = p;
                });
            });
        }
        enh.forEach(function (u, i) { if (u.p >= 0) enh[u.p].boern.push(i); });
        enh.forEach(function (u) { u.x = u.c + 0.5 * u.r; u.y = 0.866 * u.r; u.klippet = false; u.kt = 0; });
        return { def: m, enh: enh, frigivet: 0, nr: 0, enzymer: [], antalEnder: 0 };
    }
    P.ender = function (mol) {
        var ud = [];
        mol.enh.forEach(function (u, i) { if (!u.klippet && u.boern.every(function (b) { return mol.enh[b].klippet; })) ud.push(i); });
        return ud;
    };

    P.nulstil = function (nr) {
        this.nr = nr;
        this.mol = D.MOLEKYLER.map(bygMolekyle);
        this.flyv = [];
        this.koer = null;
        this.placering = 0;
        this.paaPlads = false;       /* enzymerne sidder paa enderne */
        this.slut = false;
        this.visNr = false;
        this.plads = {};
        this.lys = null;
        this.pladsKasse = {};
        this.layout();
    };

    P.faerdig = function (nr) {
        this.nulstil(nr);
        if (nr === 0) { this.plads.gren = "ok"; return; }
        var mig = this;
        this.mol.forEach(function (mol) {
            mol.antalEnder = mig.ender(mol).length;
            mol.enh.forEach(function (u) { u.klippet = true; u.kt = 9; });
            mol.frigivet = mol.enh.length;
        });
        this.mol[2].nr = 1; this.mol[1].nr = 2; this.mol[0].nr = 3;
        this.visNr = true;
        this.paaPlads = this.slut = true;
    };

    /* ----- Kaploebet ------------------------------------------------------------------ */
    P.saetEnzymer = function (ind) {
        var mig = this;
        this.mol.forEach(function (mol) {
            mol.enzymer = mig.ender(mol).map(function (i) { return { i: i, fra: i, u: 1, t: -STARTPAUSE, ude: 0, aktiv: true, ind: ind }; });
            mol.antalEnder = mol.enzymer.length;
        });
    };
    /* Eleven saetter et enzym paa hver ende */
    P.saetPaa = function () {
        if (this.koer || this.paaPlads) return;
        this.saetEnzymer(0);
        this.koer = { fase: "paa", t: 0 };
    };
    /* Gaettet er afgivet: spaltningen begynder */
    P.spalt = function () {
        if (this.koer || this.slut) return;
        if (!this.paaPlads) { this.saetEnzymer(1); this.paaPlads = true; }
        this.koer = { fase: "spalt", t: 0 };
    };
    /* Se igen: molekylerne er hele igen */
    P.igen = function () {
        if (this.iGang()) return;
        this.mol.forEach(function (mol) {
            mol.enh.forEach(function (u) { u.klippet = false; u.kt = 0; });
            mol.frigivet = mol.nr = 0;
        });
        this.placering = 0;
        this.slut = false;
        this.saetEnzymer(1);
        this.koer = { fase: "spalt", t: 0 };
    };
    P.iGang = function () { return !!this.koer || this.flyv.length > 0; };

    P.opdater = function (dt) {
        var mig = this;
        this.t += dt;
        this.flyv.forEach(function (f) { f.t += dt; });
        this.flyv = this.flyv.filter(function (f) { return f.t < FLYV; });
        this.mol.forEach(function (mol) { mol.enh.forEach(function (u) { if (u.klippet) u.kt += dt; }); });
        if (!this.koer) return;
        this.koer.t += dt;
        if (this.koer.fase === "paa") {
            var ind = NK.klamp(this.koer.t / PAA, 0, 1);
            this.mol.forEach(function (mol) { mol.enzymer.forEach(function (z) { z.ind = ind; }); });
            if (this.koer.t >= PAA + 0.2) { this.koer = null; this.paaPlads = true; }
            return;
        }
        this.mol.forEach(function (mol) {
            mol.enzymer.forEach(function (z) {
                if (!z.aktiv) { z.ude += dt / 0.8; return; }
                z.u = Math.min(1, z.u + dt / 0.34);
                z.t += dt;
                if (z.t < KLIP) return;
                z.t -= KLIP;
                var u = mol.enh[z.i];
                u.klippet = true;
                u.kt = 0;
                mol.frigivet++;
                mig.flyv.push({ mol: mol, i: z.i, t: 0 });
                var p = u.p;
                var fri = p >= 0 && mol.enh[p].boern.every(function (b) { return mol.enh[b].klippet; });
                if (fri) { z.fra = z.i; z.i = p; z.u = 0; }
                else z.aktiv = false;
            });
            if (mol.frigivet === mol.enh.length && !mol.nr) { mig.placering++; mol.nr = mig.placering; }
        });
        if (this.mol.every(function (m) { return m.nr; })) {
            if (this.koer.slut === undefined) this.koer.slut = this.koer.t;
            if (this.koer.t - this.koer.slut > 0.8) { this.koer = null; this.slut = true; }
        }
    };

    /* ----- Layout --------------------------------------------------------------------- */
    P.layout = function () {
        var t = ARK;
        this.s1 = 52;
        this.c1 = { x: t.x + t.b / 2 - 40, y: t.y + t.h / 2 + 1.2 * this.s1 };
        var top = t.y + 30, rh = (t.h - 36) / 3;
        var navnB = 170, taelB = 230;
        var mx0 = t.x + navnB + 10, mx1 = t.x + t.b - taelB - 16;
        var L = Math.min((mx1 - mx0) / 16.5, (rh - 14) / (4 * 0.866 + 1.1), 32);
        this.gitter = { L: L, h: 0.36 * L, mx0: mx0, mx1: mx1, navnX: t.x + 22, taelX: t.x + t.b - taelB, taelB: taelB - 20 };
        this.raekker = [0, 1, 2].map(function (k) { return { y: top + rh * (k + 0.5), top: top + rh * k, h: rh }; });
    };

    /* Skaermpladsen for enhed i i molekyle k */
    P.pos = function (k, i) {
        var g = this.gitter, mol = this.mol[k], u = mol.enh[i], r = this.raekker[k];
        if (mol.def.spiral) {
            var n = mol.enh.length, sp = D.spiralPunkt(i, g.h);
            var x0 = (g.mx0 + g.mx1) / 2 - (n - 1) * D.SPIRAL.dx * g.h / 2;
            return { x: x0 + sp.x, y: r.y + sp.y * 0.75, z: sp.z };
        }
        var bredde = mol.bredde || (mol.bredde = Math.max.apply(null, mol.enh.map(function (e) { return e.x; })));
        var x0b = (g.mx0 + g.mx1) / 2 - bredde * g.L / 2;
        return { x: x0b + u.x * g.L, y: r.y + u.y * g.L, z: 0 };
    };
    P.sted = function (id) {
        if (this.pladsKasse[id]) { var k = this.pladsKasse[id]; return { x: k.x, y: k.y, b: k.b, h: k.h }; }
        if (id === "mol" && this.nr === 1) { var g = this.gitter; return { x: g.mx0 - 10, y: this.raekker[0].top + 2, b: g.mx1 - g.mx0 + 20, h: this.raekker[2].top + this.raekker[2].h - this.raekker[0].top - 4, side: "under" }; }
        return null;
    };
    P.hvad = function (pt) { return this.nr === 1 && H.inden(pt, this.sted("mol")) ? "mol" : null; };
    P.klik = function (id) { if (id === "mol") this.saetPaa(); };

    /* ----- Tegning --------------------------------------------------------------------- */
    P.tegn = function (ctx) {
        H.papir(ctx, ARK.x, ARK.y, ARK.b, ARK.h);
        this.pladsKasse = {};
        if (this.nr === 0) this.tegnHaworth(ctx);
        else this.tegnKaploeb(ctx);
    };

    /* Et stykke amylopectin med en forgrening */
    P.tegnHaworth = function (ctx) {
        var s = this.s1, c = this.c1, AF = D.AFSTAND, t = ARK;
        var pos = { A: [-AF, 0], B: [0, 0], C: [AF, 0], D: [-2.2, -2.75] };
        var r = {};
        Object.keys(pos).forEach(function (id) {
            var sub = { 1: null, 4: null };
            if (id === "B") sub[6] = "CH₂";
            r[id] = E.enhed(ctx, { X: c.x + pos[id][0] * s, Y: c.y + pos[id][1] * s, s: s, form: "alfa", sub: sub, tekst: 1, numre: id === "B" || id === "D" ? 1 : 0 });
        });
        [["A", "B"], ["B", "C"]].forEach(function (p) {
            var a = r[p[0]].v[1], b = r[p[1]].v[4];
            E.bro(ctx, a, b, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 0.42 * s }, s, { gloed: true });
        });
        E.stump(ctx, r.A.v[4], -1, 1, s);
        E.stump(ctx, r.C.v[1], 1, 1, s);
        E.stump(ctx, r.D.v[4], -1, 1, s);
        var k6 = r.B.lab[6], o6 = { x: k6.cx, y: k6.cy - 0.8 * s };
        E.bro(ctx, r.D.v[1], { x: k6.cx, y: k6.y - 2 }, o6, s, { gloed: true });
        var f = E.skrift(s);
        var k = T.samlet([{ x: r.D.v[1].x - 8, y: r.D.v[1].y - 8, w: 16, h: 16 }, { x: o6.x - f * 0.6, y: o6.y - f * 0.6, w: f * 1.2, h: f * 1.2 }, k6]);
        if (this.lys === "gren") T.gulRamme(ctx, k.x - 10, k.y - 6, k.w + 20, k.h + 12, 10);
        /* Navnet paa bindingen til hoejre for forgreningen */
        var lx = k.x + k.w + 34, ly = k.y + k.h / 2;
        H.pil(ctx, lx + 6, k.x + k.w + 14, ly, F.MAT, null, null, 0.8, 1.8);
        if (this.plads.gren === "ok") H.tekst(ctx, "α-1,6-glykosidbinding", lx + 12, ly, 20, E.GROEN, "left", "700");
        else if (this.plads.gren === "spm") this.pladsKasse.gren = H.spm(ctx, lx + 12 + 120, ly, 20, 240);
        H.tekst(ctx, "Et stykke af amylopectin med en forgrening", t.x + t.b / 2, t.y + t.h - 22, 18, F.TEKST, "center", "700");
    };

    /* De tre molekyler, enzymerne og taellerne */
    P.tegnKaploeb = function (ctx) {
        var mig = this, g = this.gitter, t = ARK;
        H.tekst(ctx, "Frigivet glucose", g.taelX, t.y + 22, 16, F.TEKST, "left", "700");
        this.mol.forEach(function (mol, k) {
            var r = mig.raekker[k];
            if (k > 0) {
                ctx.save();
                ctx.strokeStyle = "rgba(120, 132, 150, 0.25)";
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(t.x + 14, r.top); ctx.lineTo(t.x + t.b - 14, r.top); ctx.stroke();
                ctx.restore();
            }
            if (mig.lys === mol.def.id) T.gulRamme(ctx, t.x + 8, r.top + 3, t.b - 16, r.h - 6, 10);
            H.tekst(ctx, mol.def.navn, g.navnX, r.y - 10, 19, F.TEKST, "left", "700");
            if (mol.antalEnder) H.tekst(ctx, mol.antalEnder + (mol.antalEnder === 1 ? " ende" : " ender"), g.navnX, r.y + 16, 16, T.ENZYM, "left", "600");
            mig.tegnMolekyle(ctx, k);
            var bb = g.taelB - 50;
            T.bjaelke(ctx, g.taelX, r.y - 6, bb, 12, mol.frigivet / mol.enh.length, E.STIL.bund);
            H.tekst(ctx, String(mol.frigivet), g.taelX + bb + 12, r.y, 19, F.TEKST, "left", "700");
            if (mol.nr && mig.visNr) H.tekst(ctx, mol.nr + ". færdig", g.taelX, r.y + 24, 15, mol.nr === 1 ? "#2b7d51" : F.MAT, "left", "700");
        });
        this.flyv.forEach(function (fl) {
            var k = mig.mol.indexOf(fl.mol), p = mig.pos(k, fl.i), r = mig.raekker[k];
            var u = NK.blod(fl.t / FLYV);
            var x = NK.lerp(p.x, g.taelX + (g.taelB - 50) * fl.mol.frigivet / fl.mol.enh.length, u);
            var y = NK.lerp(p.y, r.y, u) - Math.sin(u * Math.PI) * 14;
            E.hex(ctx, x, y, g.h * (1 - 0.3 * u), { alfa: 1 - u * 0.6 });
        });
    };

    function vaek(u) { return u.klippet ? NK.klamp(u.kt / 0.25, 0, 1) : 0; }

    P.tegnMolekyle = function (ctx, k) {
        var mol = this.mol[k], g = this.gitter, mig = this;
        var pl = mol.enh.map(function (u, i) { return mig.pos(k, i); });
        if (mol.def.spiral) { this.tegnSpiral(ctx, mol, pl, k); this.tegnEnzymer(ctx, mol, pl); return; }
        mol.enh.forEach(function (u, i) {
            if (u.p < 0) return;
            var p = pl[i], q = pl[u.p];
            E.binding(ctx, q, p, g.h, { alfa: 1 - vaek(u) });
        });
        mol.enh.forEach(function (u, i) {
            var p = pl[i], v = vaek(u);
            if (v > 0) E.hex(ctx, p.x, p.y, g.h, { alfa: 0.4 * v, graa: true });
            E.hex(ctx, p.x, p.y, g.h, { alfa: 1 - v });
        });
        this.tegnEnzymer(ctx, mol, pl);
    };

    P.tegnSpiral = function (ctx, mol, pl, k) {
        var g = this.gitter, r = this.raekker[k], n = mol.enh.length, x0 = (g.mx0 + g.mx1) / 2 - (n - 1) * D.SPIRAL.dx * g.h / 2;
        var pts = pl.map(function (p, i) { var nx = mol.enh[i + 1]; return { x: p.x, y: p.y, z: p.z, a: nx ? 1 - vaek(nx) : 1 }; });
        var bane = function (i, u) { var sp = D.spiralPunkt(i + u, g.h); return { x: x0 + sp.x, y: r.y + sp.y * 0.75, z: sp.z }; };
        ["bag", "for"].forEach(function (lag) {
            E.spiral(ctx, pts, { h: g.h, lag: lag, bane: bane });
            pl.forEach(function (p, i) {
                if ((p.z < 0) !== (lag === "bag")) return;
                var v = vaek(mol.enh[i]), h = g.h * (1 + 0.12 * p.z);
                if (v > 0) E.hex(ctx, p.x, p.y, h, { alfa: 0.4 * v, graa: true });
                E.hex(ctx, p.x, p.y, h, { alfa: 1 - v, bleg: E.bleg(p.z) });
            });
        });
    };

    P.tegnEnzymer = function (ctx, mol, pl) {
        var g = this.gitter;
        mol.enzymer.forEach(function (z) {
            var a = z.ind * (1 - NK.klamp(z.ude, 0, 1));
            if (a < 0.01) return;
            var u = mol.enh[z.i], p = pl[z.i], q = u.p >= 0 ? pl[u.p] : { x: p.x - 10, y: p.y };
            var dx = p.x - q.x, dy = p.y - q.y, l = Math.sqrt(dx * dx + dy * dy) || 1, nx = dx / l, ny = dy / l;
            var fra = pl[z.fra] || p, w = NK.blod(z.u);
            var ude = g.h * (1.25 + 1.6 * (1 - NK.blod(z.ind)));      /* enzymet glider ind til enden */
            var x = NK.lerp(fra.x, p.x, w) + nx * ude, y = NK.lerp(fra.y, p.y, w) + ny * ude;
            var klip = z.aktiv ? NK.klamp(z.t / KLIP, 0, 1) : 1;
            T.enzym(ctx, x, y, g.h * 1.05, Math.atan2(-ny, -nx), { alfa: a, mund: 0.4 + 0.6 * Math.abs(Math.cos(klip * Math.PI)) });
        });
    };

    NK.SimGren = Sim;
}());
