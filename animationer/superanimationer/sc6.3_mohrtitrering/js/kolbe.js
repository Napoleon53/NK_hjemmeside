/* =====================================================================
   kolbe.js - én titrering: buretten, kolben og det, der sker i den

   Runde T18 (2. dec. 2026). Kolben er Kemibogens figur mohr-trin gjort
   levende: Cl⁻ og indikatoren er tegnet direkte i vaesken (R22). Hver
   Ag⁺, der kommer ned fra buretten, falder i en dråbe, svoemmer hen til
   den naermeste Cl⁻ og bliver til en klods AgCl, der lægger sig paa
   bunden. Naar der ikke er flere Cl⁻, saetter indikatoren sig paa
   bundfaldet og bliver lyserød (dichlorfluorescein), eller to Ag⁺
   faelder chromat som roedbrunt Ag₂CrO₄ (kaliumchromat).

   Tallene:
     N    antal Cl⁻ paa tegningen (ekstra af dem er fra postevand)
     Ve   volumen sølv(I)nitrat (mL) ved ækvivalenspunktet. Hver Cl⁻ er Ve/N.
     V    det, der er loebet ud af buretten (mL). Buretten viser start + V.
   Omslaget kommer ved den foerste dråbe, hvor V > Ve. Dråberne er 0,05 mL,
   og buretten begynder ved 0,00 mL, saa omslaget aflaeses ved et helt
   antal dråber (Ve = 9,58 mL giver 9,60 mL som i bogens eksempel).

   mikro: false tegner kun farven (fane 2 og spillet).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, Tg = NK.Tegn;
    var DRAABE = 0.05;

    function blod(u) { u = NK.klamp(u, 0, 1); return u * u * (3 - 2 * u); }

    /* opt: { g, bg, N, ekstra, Ve, start, vand, mikro, sk, froe, fart } */
    function Kolbe(opt) {
        this.opt = opt;
        this.nulstil(opt);
    }
    var P = Kolbe.prototype;
    Kolbe.DRAABE = DRAABE;

    P.ind = function () { return NK.indikator || "dcf"; };

    P.nulstil = function (opt) {
        if (opt) { for (var k in opt) if (Object.prototype.hasOwnProperty.call(opt, k)) this.opt[k] = opt[k]; }
        var o = this.opt;
        this.g = o.g; this.bg = o.bg;
        this.N = o.N || 0;
        this.Ve = o.Ve;
        this.dV = this.N ? this.Ve / this.N : this.Ve;
        this.start = o.start || 0;
        this.vand = o.vand || 25;
        this.sk = o.sk || 1;
        this.mikro = o.mikro !== false;
        this.fart = o.fart || 1;
        this.V = 0; this.Vvis = 0; this.Vk = 0;       /* Vk: det, der er naaet ned i kolben */
        this.aaben = 0; this.haneMaal = 0;
        this.loeber = false; this.rate = o.rate || 1.2;
        this.koe = new H.Koe();
        this.frie = [];
        this.klodser = [];
        this.akt = [];
        this.agKoe = [];
        this.skyer = [];
        this.smaa = [];                                 /* smaa draaber uden ion */
        this.pFaeldt = 0; this.pOver = 0;
        this.omslag = false; this.omslagU = 0;
        this.pillerPaaBunke = false; this.pilleU = 0;
        this.tid = 0; this.sidstAg = 9;
        this.skyNaeste = 0;
        this.rnd = Tg.froe(o.froe || 7);
        this.R = 20 * this.sk;
        this.BW = 58 * this.sk; this.BH = 28 * this.sk;
        if (this.mikro) this.fyld();
    };

    /* ----- Partiklerne ---------------------------------------------------------------- */
    P.ny = function (t, x, y) {
        var p = { t: t, x: x, y: y, vx: 0, vy: 0, f: this.rnd() * 6.283, a: 1, lys: 0, glod: false, res: false };
        if (t === "pille") { p.hb = 42 * this.sk; p.hh = Math.max(12.5, 13 * this.sk); }
        else if (t === "Cr") { p.hb = p.hh = 23 * this.sk; }
        else { p.hb = p.hh = this.R; }
        return p;
    };
    P.niveau = function () { return this.g.niveau(this.vand + this.Vvis); };

    P.fyld = function () {
        var g = this.g, o = this.opt, mig = this, i, liste = [];
        for (i = 0; i < this.N; i++) liste.push("Cl");
        liste.splice(Math.min(1, liste.length), 0, this.ind() === "chromat" ? "Cr" : "pille");
        liste.splice(Math.min(liste.length, 4), 0, this.ind() === "chromat" ? "Cr" : "pille");
        var top = this.niveau() + 26, bund = g.ib - 22;
        liste.forEach(function (t, j) {
            var y = NK.lerp(bund, top, (j + 0.5) / liste.length) + (mig.rnd() - 0.5) * 20;
            var w = g.hw(y) - 40;
            var p = mig.ny(t, g.cx + (mig.rnd() * 2 - 1) * w, y);
            mig.frie.push(p);
        });
        for (i = 0; i < (o.ekstra || 0); i++) this.frie[this.frie.length - 1 - i * 2].glod = true;
        for (i = 0; i < 160; i++) this.begraens();
    };

    P.frieCl = function () { return this.frie.filter(function (p) { return p.t === "Cl"; }).length; };
    P.antal = function (t) { return this.frie.filter(function (p) { return p.t === t; }).length; };
    P.klodsAntal = function (t) { return this.klodser.filter(function (k) { return k.t === (t || "AgCl"); }).length; };

    /* Pladserne i bunken: nederste raekke har fire, saa tre, saa to (midten foerst) */
    P.plads = function (i) {
        var g = this.g, bw = this.BW, bh = this.BH, gap = 4 * this.sk, kap = [4, 3, 3, 2, 1], raekke = 0, n = i;
        while (raekke < kap.length - 1) {
            var yT = g.ib - (raekke + 1) * (bh + 2), c = Math.min(kap[raekke], Math.max(1, Math.floor((2 * g.hw(yT) - 4 * this.sk + gap) / (bw + gap))));
            kap[raekke] = c;
            if (n < c) break;
            n -= c;
            raekke++;
        }
        var cc = kap[raekke], orden = [], j;
        for (j = 0; j < cc; j++) orden.push(j);
        orden.sort(function (a, b) { return Math.abs(a - (cc - 1) / 2) - Math.abs(b - (cc - 1) / 2) || a - b; });
        j = orden[Math.min(n, cc - 1)];
        return { x: g.cx + (j - (cc - 1) / 2) * (bw + gap) - bh * 0.12, y: g.ib - bh / 2 - 1 - raekke * (bh + 2) };
    };
    /* Toppen af bunken (under x0-x1, eller hele bunken) */
    P.bunkeTop = function (x0, x1) {
        var y = this.g.ib, mig = this;
        this.klodser.forEach(function (k) {
            if (x0 !== undefined && (k.mx + mig.BW / 2 + mig.BH * 0.24 < x0 || k.mx - mig.BW / 2 > x1)) return;
            y = Math.min(y, k.my - mig.BH / 2 - mig.BH * 0.24);
        });
        return y;
    };

    /* Frie partikler holder afstand til hinanden, til klodserne og til glasset */
    P.begraens = function () {
        var f = this.frie, g = this.g, i, j, a, b, m = 3 * this.sk, niv = this.niveau(), mig = this;
        for (i = 0; i < f.length; i++) {
            a = f[i];
            if (a.res || a.paaBunke) continue;
            for (j = i + 1; j < f.length; j++) {
                b = f[j];
                var fast = b.res || b.paaBunke;
                var dx = b.x - a.x, dy = b.y - a.y;
                if (a.t !== "pille" && b.t !== "pille") {
                    var d = Math.hypot(dx, dy) || 0.01, min = a.hb + b.hb + m;
                    if (d < min) {
                        var s = (min - d) / 2, kb = fast ? 0 : 1, ka = kb ? 1 : 2;
                        a.x -= dx / d * s * ka; a.y -= dy / d * s * ka;
                        b.x += dx / d * s * kb; b.y += dy / d * s * kb;
                    }
                } else {
                    var ox = a.hb + b.hb + m - Math.abs(dx), oy = a.hh + b.hh + m - Math.abs(dy);
                    if (ox > 0 && oy > 0) {
                        var q = fast ? 1 : 0.5;
                        if (ox < oy) { a.x -= (dx > 0 ? 1 : -1) * ox * q; if (!fast) b.x += (dx > 0 ? 1 : -1) * ox * q; }
                        else { a.y -= (dy > 0 ? 1 : -1) * oy * q; if (!fast) b.y += (dy > 0 ? 1 : -1) * oy * q; }
                    }
                }
            }
        }
        var hind = this.klodser.filter(function (k) { return k.paaPlads; }).map(function (k) {
            return { x0: k.mx - mig.BW / 2 - 2, x1: k.mx + mig.BW / 2 + mig.BH * 0.24 + 2, y0: k.my - mig.BH / 2 - mig.BH * 0.24 - 2, y1: k.my + mig.BH / 2 };
        });
        f.forEach(function (p) {
            if (p.paaBunke) {
                hind.push({ x0: p.x - p.hb - 2, x1: p.x + p.hb + 2, y0: p.y - p.hh - 2, y1: p.y + p.hh + 2 });
            }
        });
        for (i = 0; i < f.length; i++) {
            a = f[i];
            if (a.res || a.paaBunke) continue;
            hind.forEach(function (h) {
                var ox = Math.min(a.x + a.hb - h.x0, h.x1 - (a.x - a.hb)), oy = Math.min(a.y + a.hh - h.y0, h.y1 - (a.y - a.hh));
                if (ox > 0 && oy > 0) {
                    if (oy < ox || a.y < (h.y0 + h.y1) / 2) a.y = h.y0 - a.hh;
                    else a.x += a.x < (h.x0 + h.x1) / 2 ? -ox : ox;
                }
            });
            a.y = NK.klamp(a.y, niv + a.hh + 4, g.ib - a.hh - 2);
            var w = Math.min(g.hw(a.y - a.hh), g.hw(a.y + a.hh)) - a.hb - 3;
            a.x = NK.klamp(a.x, g.cx - Math.max(0, w), g.cx + Math.max(0, w));
        }
    };

    /* ----- Buretten ------------------------------------------------------------------------ */
    /* Et klik paa hanen: der loeber, til den naeste Ag⁺ er nede (en portion) */
    P.portion = function () {
        if (this.iGang()) return false;
        var k = Math.min(this.N, Math.round(this.V / this.dV + 1e-9)), maal;
        if (k < this.N) maal = Math.floor((k + 1) * this.dV / DRAABE + 1e-6) * DRAABE;
        else maal = this.V + Math.max(DRAABE, Math.round(this.dV / DRAABE) * DRAABE);
        this.loebTil(maal, 0.55);
        return true;
    };
    /* Hanen aabnes kort, og vaesken loeber ned til maal (mL) */
    P.loebTil = function (maal, sek) {
        var mig = this, fra;
        this.koe.paa(0.22 / this.fart, function (u) { mig.aaben = u; }, null, function () { fra = mig.V; });
        this.koe.paa((sek || 0.55) / this.fart, function (u) { mig.saetV(NK.lerp(fra, maal, u)); });
        this.koe.paa(0.22 / this.fart, function (u) { mig.aaben = 1 - u; }, function () { mig.saetV(maal); mig.aaben = 0; });
    };
    /* Én dråbe: falder fra spidsen og naar ned efter et kort stykke tid */
    P.draabe = function () {
        if (this.iGang() && !this.spil) return false;
        var mig = this, g = this.bg;
        if (this.smaa.length && this.smaa[this.smaa.length - 1].t < 0.12) return false;
        this.V = Math.round((this.V + DRAABE) / DRAABE) * DRAABE;
        this.Vvis = this.V;
        /* Med ionerne tegnet kommer omslagets Ag⁺ i sin egen store dråbe (synk) */
        if (this.mikro && this.V > this.Ve + 1e-9 && this.pOver === 0) { this.synk(); return true; }
        this.smaa.push({ x: g.cx, y: g.spids + 3, vy: 40, t: 0, slut: function () { mig.ankommet(); } });
        return true;
    };
    P.saetV = function (V) { this.V = V; this.Vvis = V; };
    /* Buretten ved omslaget: den foerste hele dråbe efter ækvivalenspunktet */
    Kolbe.omslagV = function (Ve) { return (Math.floor(Ve / DRAABE + 1e-9) + 1) * DRAABE; };
    P.aflaes = function () { return this.start + this.Vvis; };

    /* Saa meget er naaet ned i kolben: farven, skyerne og ionerne foelger med */
    P.ankommet = function () { this.Vk = this.V; };

    /* ----- Ag⁺, der falder og reagerer ---------------------------------------------------------- */
    P.synk = function () {
        if (!this.mikro) return;
        var maalP = Math.min(this.N, Math.round(this.V / this.dV + 1e-9));
        while (this.pFaeldt < maalP) { this.agKoe.push({ t: "p", nr: this.pFaeldt }); this.pFaeldt++; }
        var maalO = this.V > this.Ve + 1e-9 ? 1 + Math.floor((this.V - this.Ve) / this.dV + 1e-6) : 0;
        while (this.pOver < maalO) { this.agKoe.push({ t: "o", nr: this.pOver }); this.pOver++; }
    };

    P.startAg = function (e) {
        var bg = this.bg, mig = this, chromat = this.ind() === "chromat";
        var n = e.t === "o" && chromat && this.frie.some(function (p) { return p.t === "Cr" && !p.res; }) ? 2 : 1;
        var a = { e: e, fase: "fald", t: 0, x: bg.cx, y: bg.spids + this.R * 1.2, vy: 30, n: n, ag: [] };
        for (var i = 0; i < n; i++) a.ag.push({ x: a.x, y: a.y });
        this.akt.push(a);
        this.sidstAg = 0;
        void mig;
    };

    P.opdaterAg = function (a, dt) {
        var mig = this, niv = this.niveau(), r = this.R, i;
        a.t += dt * this.fart;
        if (a.fase === "fald") {
            a.vy += 900 * dt * this.fart;
            a.y += a.vy * dt * this.fart;
            a.ag.forEach(function (q, j) { q.x = a.x + (a.n > 1 ? (j - 0.5) * r * 1.1 : 0); q.y = a.y; });
            if (a.y >= niv + r * 0.6) {
                a.fase = "ind"; a.t = 0;
                a.indX = a.x; a.indY = niv + r + 4;
                this.Vk = Math.max(this.Vk, this.V);
                var naer = a.e.t === "p" && this.N - a.e.nr <= 2;
                if (a.e.t === "o") this.skyer.push({ x: a.x, y: niv + 22, t: 0, d: 1.4, r: 46 * this.sk });
                else if (naer) this.skyer.push({ x: a.x, y: niv + 22, t: 0, d: this.N - a.e.nr === 1 ? 1.6 : 1.0, r: 40 * this.sk });
                /* Maalet: den naermeste Cl⁻ (eller CrO₄²⁻ ved omslaget med chromat) */
                var art = a.e.t === "p" ? "Cl" : (a.n === 2 ? "Cr" : null);
                if (art) {
                    var bedst = null;
                    this.frie.forEach(function (p) {
                        if (p.t !== art || p.res) return;
                        var d = Math.hypot(p.x - a.x, p.y - a.indY);
                        if (!bedst || d < bedst.d) bedst = { p: p, d: d };
                    });
                    if (bedst) { a.maal = bedst.p; a.maal.res = true; a.maal.vx = a.maal.vy = 0; }
                }
                if (!a.maal) {
                    /* Overskud: Ag⁺ bliver fri, og indikatoren saetter sig paa bundfaldet */
                    a.ag.forEach(function (q) {
                        var p = mig.ny("Ag", q.x, a.indY);
                        mig.frie.push(p);
                    });
                    if (a.e.t === "o" && a.e.nr === 0 && !chromatInd(this)) this.saetPiller();
                    if (a.e.t === "o") this.omslag = true;
                    a.slut = true;
                    return;
                }
                a.ag.forEach(function (q) { q.x0 = q.x; q.y0 = q.y; });
            }
            return;
        }
        if (a.fase === "ind") {
            var u = blod(a.t / 0.55), m = a.maal;
            a.ag.forEach(function (q, j) {
                var tx = m.x + (a.n > 1 ? (j - 0.5) * r * 1.6 : 0), ty = m.y - r * 0.9 * (a.n > 1 ? 1 : 0.2);
                q.x = NK.lerp(q.x0, tx - (a.n > 1 ? 0 : r * 0.9), u);
                q.y = NK.lerp(q.y0, ty, u);
            });
            if (a.t >= 0.55) {
                a.fase = "smelt"; a.t = 0;
                var st = a.e.t === "o" ? "Ag2CrO4" : "AgCl";
                var pl = this.plads(this.klodser.length);
                a.klods = { t: st, x: m.x, y: m.y, mx: pl.x, my: pl.y, a: 0, paaPlads: false };
                this.klodser.push(a.klods);
                if (st === "Ag2CrO4") this.omslag = true;
            }
            return;
        }
        if (a.fase === "smelt") {
            var v = blod(a.t / 0.3);
            a.klods.a = v;
            a.maal.a = 1 - v;
            a.ag.forEach(function (q) { q.a = 1 - v; });
            if (a.t >= 0.3) {
                this.frie.splice(this.frie.indexOf(a.maal), 1);
                a.fase = "synk"; a.t = 0;
                a.klods.x0 = a.klods.x; a.klods.y0 = a.klods.y;
            }
            return;
        }
        if (a.fase === "synk") {
            var w = blod(a.t / 0.65), k = a.klods;
            k.x = NK.lerp(k.x0, k.mx, w);
            k.y = NK.lerp(k.y0, k.my, w);
            if (a.t >= 0.65) { k.x = k.mx; k.y = k.my; k.paaPlads = true; a.slut = true; }
        }
        void i;
    };
    function chromatInd(k) { return k.ind() === "chromat"; }

    /* Indikatoren saetter sig paa bundfaldet og bliver lyserød (dichlorfluorescein) */
    P.saetPiller = function () {
        var mig = this, piller = this.frie.filter(function (p) { return p.t === "pille"; });
        piller.forEach(function (p, i) {
            p.res = true;
            p.x0 = p.x; p.y0 = p.y;
            p.mx = mig.g.cx + (i - (piller.length - 1) / 2) * (p.hb * 2 + 6) - mig.BH * 0.1;
            p.my = mig.bunkeTop(p.mx - p.hb, p.mx + p.hb) - p.hh - 1;
        });
        this.pillerPaaBunke = true;
        this.pilleU = 0;
    };

    /* ----- Hop direkte til en tilstand (en opgave aabnes midt i forsoeget, eller loest) ---------- */
    P.hop = function (V) {
        var mig = this;
        this.koe.tom();
        this.akt = []; this.agKoe = []; this.skyer = []; this.smaa = [];
        this.saetV(V); this.Vk = V; this.aaben = 0;
        if (!this.mikro) { this.omslag = V > this.Ve + 1e-9; this.omslagU = this.omslag ? 1 : 0; this.pFaeldt = this.pOver = 0; return; }
        var maalP = Math.min(this.N, Math.round(V / this.dV + 1e-9));
        while (this.pFaeldt < maalP) {
            var cl = this.frie.filter(function (p) { return p.t === "Cl"; }).sort(function (a, b) { return b.y - a.y; })[0];
            if (!cl) break;
            this.frie.splice(this.frie.indexOf(cl), 1);
            var pl = this.plads(this.klodser.length);
            this.klodser.push({ t: "AgCl", x: pl.x, y: pl.y, mx: pl.x, my: pl.y, a: 1, paaPlads: true });
            this.pFaeldt++;
        }
        var maalO = V > this.Ve + 1e-9 ? 1 + Math.floor((V - this.Ve) / this.dV + 1e-6) : 0;
        while (this.pOver < maalO) {
            var cr = this.ind() === "chromat" ? this.frie.filter(function (p) { return p.t === "Cr"; })[0] : null;
            if (cr) {
                this.frie.splice(this.frie.indexOf(cr), 1);
                var pc = this.plads(this.klodser.length);
                this.klodser.push({ t: "Ag2CrO4", x: pc.x, y: pc.y, mx: pc.x, my: pc.y, a: 1, paaPlads: true });
            } else this.frie.push(this.ny("Ag", this.g.cx + (this.rnd() - 0.5) * 60, this.niveau() + 30));
            this.pOver++;
        }
        this.omslag = maalO > 0;
        this.omslagU = this.omslag ? 1 : 0;
        if (this.omslag && this.ind() !== "chromat") {
            this.saetPiller();
            this.frie.forEach(function (p) { if (p.t === "pille") { p.x = p.mx; p.y = p.my; p.paaBunke = true; p.res = false; } });
            this.pilleU = 1;
        }
        for (var i = 0; i < 160; i++) this.begraens();
        void mig;
    };

    /* ----- Titrer af sig selv til omslaget (fane 2 og 3) ------------------------------------------ */
    P.titrerSelv = function (hurtig) {
        var mig = this, slutL = Math.max(this.V, Math.floor((this.Ve - (this.mikro ? 0 : 0.35)) / DRAABE) * DRAABE), fra;
        if (this.mikro) {
            /* Én Ag⁺ ad gangen, saa eleven kan foelge med (R5) */
            for (var k = Math.round(this.V / this.dV + 1e-9); k < this.N; k++) {
                (function (kk) {
                    var maal = Math.floor((kk + 1) * mig.dV / DRAABE + 1e-6) * DRAABE;
                    mig.koe.paa(0.15, function (u) { mig.aaben = Math.max(mig.aaben, u); });
                    mig.koe.paa((hurtig ? 0.35 : 0.45) / mig.fart, function (u) { mig.saetV(NK.lerp(fra, maal, u)); }, null, function () { fra = mig.V; });
                    mig.koe.paa((hurtig ? 0.45 : 0.75) / mig.fart, null);
                }(k));
            }
            this.koe.paa(0.2, function (u) { mig.aaben = 1 - u; }, function () { mig.aaben = 0; });
            this.koe.paa(0.9 / this.fart, null);
        } else {
            this.koe.paa(0.25, function (u) { mig.aaben = u; }, null, function () { fra = mig.V; });
            this.koe.paa(Math.max(0.6, (slutL - this.V) / 4.5) / this.fart, function (u) { mig.saetV(NK.lerp(fra, slutL, u)); mig.Vk = mig.V; });
            this.koe.paa(0.25, function (u) { mig.aaben = 1 - u; }, function () { mig.aaben = 0; });
        }
        /* Saa dråber, til omslaget */
        var n = 0, V = this.mikro ? Math.floor((this.N * this.dV) / DRAABE + 1e-6) * DRAABE : slutL;
        while (V <= this.Ve + 1e-9 && n < 40) { V += DRAABE; n++; }
        for (var j = 0; j < n; j++) {
            this.koe.paa((hurtig ? 0.22 : 0.3) / this.fart, null, function () { mig.spil = true; mig.draabe(); mig.spil = false; });
        }
        this.koe.paa(0.5, null);
    };

    /* ----- Hvert billede --------------------------------------------------------------------- */
    P.iGang = function () {
        return this.koe.gang() || this.akt.length > 0 || this.agKoe.length > 0 || this.smaa.length > 0 ||
            (this.pillerPaaBunke && this.pilleU < 1) || (this.omslag && this.omslagU < 1);
    };

    P.opdater = function (dt) {
        var mig = this, g = this.g, i;
        this.tid += dt;
        this.koe.opdater(dt);
        /* Hanen staar aaben i spillet */
        if (this.loeber) {
            this.aaben = Math.min(1, this.aaben + dt * 5);
            if (this.aaben >= 0.6) { this.V += this.rate * dt; this.Vvis = this.V; this.Vk = this.V; }
        } else if (!this.koe.gang() && this.aaben > 0) this.aaben = Math.max(0, this.aaben - dt * 5);
        /* Smaa dråber */
        this.smaa.forEach(function (d) {
            d.t += dt;
            d.vy += 700 * dt;
            d.y += d.vy * dt;
            if (d.y >= mig.niveau() - 2 && !d.ned) {
                d.ned = true;
                mig.Vk = mig.V;
                var tilbage = mig.Ve - mig.V;
                if (tilbage < 0.75 && tilbage > -1e-9) mig.skyer.push({ x: d.x, y: mig.niveau() + 16, t: 0, d: 0.35 + 2.4 * (1 - tilbage / 0.75), r: 34 * mig.sk });
                if (d.slut) d.slut();
            }
        });
        this.smaa = this.smaa.filter(function (d) { return !d.ned; });
        /* I spillet kommer der skyer, mens straalen loeber taet paa ækvivalenspunktet */
        if (this.loeber && this.aaben >= 0.6) {
            this.skyNaeste -= dt;
            var rest = this.Ve - this.V;
            if (this.skyNaeste <= 0 && rest < 1.0) {
                this.skyer.push({ x: this.bg.cx + (this.rnd() - 0.5) * 8, y: this.niveau() + 18, t: 0, d: 0.3 + 1.8 * NK.klamp(1 - rest / 1.0, 0, 1), r: 36 * this.sk });
                this.skyNaeste = 0.18;
            }
        }
        this.skyer.forEach(function (s) { s.t += dt; });
        this.skyer = this.skyer.filter(function (s) { return s.t < s.d; });
        /* Omslaget */
        if (!this.mikro) this.omslag = this.Vk > this.Ve + 1e-9;
        if (this.omslag) this.omslagU = Math.min(1, this.omslagU + dt / 0.9);
        else this.omslagU = 0;
        /* Ionerne */
        if (this.mikro) {
            this.synk();
            this.sidstAg += dt * this.fart;
            if (this.agKoe.length && this.sidstAg > 0.5 && !this.akt.some(function (a) { return a.fase === "fald"; })) this.startAg(this.agKoe.shift());
            this.akt.forEach(function (a) { mig.opdaterAg(a, dt); });
            this.akt = this.akt.filter(function (a) { return !a.slut; });
            if (this.pillerPaaBunke && this.pilleU < 1) {
                this.pilleU = Math.min(1, this.pilleU + dt / 0.9);
                var u = blod(this.pilleU);
                this.frie.forEach(function (p) {
                    if (p.t !== "pille") return;
                    p.my = mig.bunkeTop(p.mx - p.hb, p.mx + p.hb) - p.hh - 1;
                    p.x = NK.lerp(p.x0, p.mx, u); p.y = NK.lerp(p.y0, p.my, u);
                    if (mig.pilleU >= 1) { p.paaBunke = true; p.res = false; }
                });
            }
            /* Rolig bevaegelse (R23) */
            this.frie.forEach(function (p) {
                if (p.res || p.paaBunke) return;
                p.f += dt * 0.55;
                p.vx = (p.vx + Math.cos(p.f) * 9 * dt) * Math.pow(0.3, dt);
                p.vy = (p.vy + Math.sin(p.f * 1.3) * 9 * dt) * Math.pow(0.3, dt);
                p.x += p.vx * dt;
                p.y += p.vy * dt;
            });
            for (i = 0; i < 2; i++) this.begraens();
            this.frie.forEach(function (p) { if (p.lys > 0 && !p.holdLys) p.lys = Math.max(0, p.lys - dt * 0.5); });
        }
        void g;
    };

    /* ----- Tegningen -------------------------------------------------------------------------- */
    P.farver = function () {
        var I = Tg.IND[this.ind()], br = this.Ve > 0 ? NK.klamp(this.Vk / this.Ve, 0, 1) : 0;
        var over = Math.max(0, this.Vk - this.Ve);
        return { I: I, maelk: br, slutA: this.omslag ? this.omslagU * (0.72 + 0.28 * (1 - Math.exp(-over / 0.7))) : 0 };
    };

    /* opt: { lys (kolben), buretLys, haneLys, foer, tal } */
    P.tegn = function (ctx, tid, v) {
        v = v || {};
        var mig = this, g = this.g, bg = this.bg, F = this.farver(), niv = this.niveau();
        /* fyldU (fane 3): kolben fyldes, mens bægerglasset hældes i, og ionerne kommer til sidst */
        var fu = this.fyldU === undefined ? 1 : this.fyldU, ia = NK.klamp((fu - 0.55) / 0.45, 0, 1);
        if (fu < 1) niv = NK.lerp(g.ib, niv, fu);
        if (fu > 0.01) Tg.kolbeVaeske(ctx, g, { niveau: niv, farve: F.I.vaeske, alfa: this.mikro ? 0.86 : 0.82, maelk: (this.mikro ? 0.35 : 0.9) * F.maelk, slut: F.I.slutF, slutA: F.slutA });
        ctx.save();
        ctx.globalAlpha *= ia;
        /* Skyerne, hvor dråberne rammer */
        if (this.skyer.length) {
            ctx.save();
            Tg.kolbeSti(ctx, g, true);
            ctx.closePath();
            ctx.clip();
            ctx.beginPath();
            ctx.rect(g.cx - g.b, niv, g.b * 2, g.bund - niv);
            ctx.clip();
            this.skyer.forEach(function (s) {
                var u = s.t / s.d, a = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
                Tg.sky(ctx, s.x, s.y + u * 26, s.r * (0.7 + 0.5 * u), F.I.skyF, a);
            });
            ctx.restore();
        }
        if (this.mikro) {
            this.klodser.forEach(function (k) { if (k.paaPlads) Tg.klods(ctx, k.x, k.y, mig.BW, mig.BH, k.t === "AgCl" ? "AgCl" : "Ag₂CrO₄", k.t, k.a); });
            this.klodser.forEach(function (k) { if (!k.paaPlads) Tg.klods(ctx, k.x, k.y, mig.BW, mig.BH, k.t === "AgCl" ? "AgCl" : "Ag₂CrO₄", k.t, k.a); });
            this.frie.forEach(function (p) {
                var x = p.x + (p.res || p.paaBunke ? 0 : Math.sin(tid * 0.7 + p.f) * 1.2), y = p.y + (p.res || p.paaBunke ? 0 : Math.cos(tid * 0.6 + p.f * 1.3) * 1.1);
                if (p.t === "pille") {
                    var om = mig.pillerPaaBunke ? blod(mig.pilleU) : 0;
                    Tg.pille(ctx, x, y, p.hb * 2, p.hh * 2, "indikator", F.I.pille, p.a * (1 - om), p.lys);
                    if (om > 0) Tg.pille(ctx, x, y, p.hb * 2, p.hh * 2, "indikator", F.I.pilleOm, p.a * om, p.lys);
                } else {
                    H.ion(ctx, x, y, p.t, p.hb, p.a, p.lys);
                    if (p.glod) {
                        ctx.save();
                        ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
                        ctx.lineWidth = 2.5;
                        ctx.setLineDash([5, 4]);
                        ctx.beginPath();
                        ctx.arc(x, y, p.hb + 5, 0, Math.PI * 2);
                        ctx.stroke();
                        ctx.restore();
                    }
                }
            });
            this.akt.forEach(function (a) {
                if (a.fase === "fald") {
                    Tg.draabe(ctx, a.x, a.y, mig.R * (a.n > 1 ? 1.75 : 1.3));
                    a.ag.forEach(function (q) { H.ion(ctx, q.x, q.y, "Ag", mig.R * (a.n > 1 ? 0.85 : 1)); });
                } else if (a.fase !== "synk") {
                    a.ag.forEach(function (q) { H.ion(ctx, q.x, q.y, "Ag", mig.R, q.a === undefined ? 1 : q.a); });
                }
            });
        }
        ctx.restore();
        this.smaa.forEach(function (d) { Tg.draabe(ctx, d.x, d.y, 5.5 * mig.sk + 2); });
        if (this.aaben > 0.5 && (this.koe.gang() || this.loeber)) Tg.straale(ctx, bg.cx, bg.spids, niv, 3.2, tid);
        Tg.kolbeGlas(ctx, g, v.lys ? 1 : 0);
    };

    P.tegnBuret = function (ctx, v) {
        v = v || {};
        Tg.buret(ctx, this.bg, { V: this.aflaes(), aaben: this.aaben, lys: v.buretLys, haneLys: v.haneLys, foer: v.foer, tal: v.tal });
    };

    NK.Kolbe = Kolbe;
}());
