/* =====================================================================
   sim_kaede.js - fane 1: Byg kaeden (gen 3, 19. dec. 2026)

   Gen 2's kaede paa opgavemotoren. Glucoseenhederne er bogens
   haworthformler (enhed.js) paa et lyst ark i laboratoriet:
     Maltose     bogens figur b7-maltose-dannelse gjort levende: eleven
                 klikker paa OH-gruppen paa carbonatom 1 og paa carbonatom 4,
                 ringene glider sammen, og et vandmolekyle fraspaltes
     Amylose     eleven klikker paa α-glucose (eller β-glucose, som er
                 forkert), ringen flyver op og bindes paa; Byg videre: kaeden
                 vokser til 18 enheder, ses paa afstand og snor sig som en spiral
     Cellulose   β-glucose; eleven traekker op eller ned i den nye ring og
                 vender den om (gen 2's traek); Byg videre: lige kaeder side
                 om side med hydrogenbindinger
     Tre enheder ekstraopgaven: tre glucoseenheder og deres molekylformel
   De pladser, kortet spoerger om ("?" i en gul ramme), staar paa arket, og
   svaret flyver derned (R13).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, E = NK.Enhed, T = NK.Tegning, H = NK.Hj, F = H.FARVE;

    var AFST = D.AFSTAND;      /* mellem to enheder i kaeden (i ringens enheder) */
    var GAB = 1.35;            /* ekstra afstand til den nye ring, foer den bindes */
    var FLYV = 0.9;            /* den valgte glucose flyver op til kaeden */
    var KOND = 1.8;            /* kondensationen: ringen glider ind, vandet gaar */
    var GLID = 0.55;           /* heraf: ringen glider ind */
    var VOKS_DT = 0.15;        /* en ny enhed pr. 0,15 s, naar kaeden vokser */
    var SKEMA_D = 0.8;         /* fra haworthformler til sekskanter */
    var FORM_D = 1.8;          /* fra lige kaede til spiral eller til fibre */
    var VAND_D = 1.4;          /* et vandmolekyle svaever vaek */
    var VEND_OK = 0.5;         /* slippes ringen efter halvvejen, vender den helt */
    var ARK = { x: 14, y: 6, b: 1172, h: 358 };

    /* Opgaverne: form, antal enheder fra start og efter Byg videre */
    var OPS = [
        { form: "alfa", start: 1, ny: true },
        { form: "alfa", start: 2, voks: 18, bins: true },
        { form: "beta", start: 3, voks: 12, bins: true },
        { form: "alfa", start: 3 }
    ];

    function Sim() { this.t = 0; this.nulstil(0); }
    var P = Sim.prototype;
    P.bordY = 372;

    P.nulstil = function (nr) {
        this.nr = Math.min(nr, OPS.length - 1);
        this.op = OPS[this.nr];
        this.form = this.op.form;
        this.enh = [];
        for (var k = 0; k < this.op.start; k++) this.enh.push({ vend: this.vendFor(k), t: 9 });
        this.ny = this.op.ny ? { vend: 0, form: "alfa", fly: null } : null;
        this.vandL = [];
        this.vandHold = null;        /* maltose: vandet bliver staaende til hoejre for ringene */
        this.kond = null;
        this.voks = null;
        this.efter = null;
        this.vendAnim = null;
        this.greb = null;
        this.skema = 0;
        this.formU = 0;
        this.binsA = this.op.bins ? 1 : 0;
        this.binValg = null;
        this.forkert = {};
        this.valgt = {};             /* de OH-grupper, eleven har klikket rigtigt paa */
        this.autoKond = false;
        this.plads = {};             /* "?"-pladserne paa arket: null, "spm" eller "ok" */
        this.lys = null;             /* det, et spoergsmaal handler om (gul ramme) */
        this.kasser = {};
        this.cam = null;
        this.layout();
    };

    /* Hver anden enhed i cellulose er vendt om; i amylose ingen */
    P.vendFor = function (k) { return this.form === "beta" && k % 2 === 1 ? 1 : 0; };

    P.layout = function () {
        var t = ARK;
        this.sMax = this.nr === 0 ? 80 : 58;
        this.radY = { op: t.y + t.h * 0.36, midt: t.y + t.h * 0.47 };
        var sb = 30, bb = sb * 4.6, bh = sb * 4.1, by = t.y + t.h - bh - 12;
        this.bins = {};
        var mig = this;
        [["alfa", 0.38], ["beta", 0.62]].forEach(function (p) {
            var bx = t.x + t.b * p[1] - bb / 2;
            mig.bins[p[0]] = { x: bx, y: by, b: bb, h: bh, s: sb, mx: bx + bb / 2, my: by + sb * 1.75 };
        });
        var m = this.kameraMaal();
        this.cam = { x: m.x, s: m.s };
        this.rowY = m.y;
    };

    /* Alt fremme: opgaven er loest foer */
    P.faerdig = function (nr) {
        this.nulstil(nr);
        var k;
        if (nr === 0) {
            this.ny = null;
            this.enh.push({ vend: 0, t: 9 });
            this.vandHold = { t: 9 };
            this.plads = { vand: "ok", binding: "ok", formel: "ok" };
        } else if (nr === 1 || nr === 2) {
            for (k = this.enh.length; k < this.op.voks; k++) this.enh.push({ vend: this.vendFor(k), t: 9 });
            this.binsA = 0;
            this.binValg = this.form;
            this.skema = 1;
            this.formU = 1;
            this.plads = nr === 1 ? { formel: "ok" } : {};
        } else this.plads = { antal: "ok", formel: "ok" };
        this.cam = null;
        var m = this.kameraMaal();
        this.cam = { x: m.x, s: m.s };
        this.rowY = m.y;
    };

    P.iGang = function () {
        return !!((this.ny && this.ny.fly) || this.kond || (this.vandHold && this.vandHold.t < 1.7) || this.voks || this.efter || this.vendAnim || this.autoKond);
    };

    /* ----- Handlingerne ----------------------------------------------------------- */
    /* Maltose: et klik paa en OH-gruppe. Rigtig er "e1" i trin 1 og "n4" i trin 2 */
    P.klikOH = function (id, rigtig) {
        if (this.valgt[rigtig]) return;
        if (id === rigtig) { this.valgt[id] = true; delete this.forkert[id]; return; }
        this.forkert[id] = true;
        var ring = id.charAt(0) === "e" ? "den venstre glucose" : "den højre glucose", c = id.charAt(1);
        var tekst;
        if ((rigtig === "e1" && id.charAt(0) === "n") || (rigtig === "n4" && id.charAt(0) === "e")) tekst = "Den OH-gruppe sidder i " + ring + ". Klik i den anden ring.";
        else if (c === "6") tekst = "Den OH-gruppe sidder på carbonatom 6. Find tallet " + rigtig.charAt(1) + " ved ringen.";
        else tekst = "Den OH-gruppe sidder på carbonatom " + c + ". Find tallet " + rigtig.charAt(1) + " ved ringen.";
        if (this.motor) this.motor.sceneFejl(tekst);
    };

    /* Amylose og cellulose: et klik paa en af kasserne med glucose */
    P.klikBin = function (id, rigtig) {
        if (this.binValg || this.forkert[id]) return;
        if (id === rigtig) { this.binValg = id; return; }
        this.forkert[id] = true;
        if (this.motor) this.motor.sceneFejl(id === "beta"
            ? "I β-glucose peger OH-gruppen på carbonatom 1 op. Oxygenatomerne i kædens bindinger peger ned."
            : "I α-glucose peger OH-gruppen på carbonatom 1 ned. En β-binding kommer fra en OH-gruppe, der peger op.");
    };

    /* Den valgte glucose flyver fra kassen op ved siden af kaeden (og bindes paa i amylose) */
    P.flyvOp = function (auto) {
        var b = this.bins[this.binValg || this.form];
        this.ny = { vend: 0, form: this.binValg || this.form, fly: { t: 0, X: b.mx, Y: b.my, s: b.s } };
        this.autoKond = !!auto;
    };

    P.gabX = function () { return this.enh.length * AFST + GAB; };

    P.startKond = function () {
        if (!this.ny || this.kond) return;
        this.ny.fly = null;
        this.autoKond = false;
        this.kond = { t: 0, vand: false };
    };

    P.byg = function () {
        if (this.voks || this.efter || this.formU > 0) return;
        this.voks = { t: 0 };
    };
    P.bygget = function () { return this.formU >= 1 && !this.efter; };

    /* Vis svaret: alt, en handling ville goere, sker med det samme */
    P.goerAlt = function (hvad) {
        if (hvad === "e1" || hvad === "n4") { this.valgt[hvad] = true; return; }
        if (hvad === "alfa" || hvad === "beta") { this.binValg = hvad; return; }
        if (hvad === "vend") { if (this.ny) { this.ny.fly = null; this.vendAnim = { maal: 1 }; } return; }
        if (hvad === "byg") this.byg();
    };

    /* ----- Tiden --------------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.t += dt;
        var mig = this;
        if (this.ny && this.ny.fly) {
            this.ny.fly.t += dt;
            if (this.ny.fly.t >= FLYV) {
                this.ny.fly = null;
                if (this.autoKond) this.startKond();
            }
        }
        this.binsA = NK.mod(this.binsA, this.op.bins && !this.binValg ? 1 : 0, 5, dt);
        if (this.vendAnim && this.ny && !this.greb) {
            var v = this.vendAnim;
            this.ny.vend = NK.mod(this.ny.vend, v.maal, 6, dt);
            if (Math.abs(this.ny.vend - v.maal) < 0.01) {
                this.ny.vend = v.maal;
                this.vendAnim = null;
                if (v.maal === 1) this.startKond();
            }
        }
        if (this.kond) {
            var k = this.kond;
            k.t += dt;
            if (k.t >= GLID && !k.vand) {
                k.vand = true;
                if (this.nr === 0) this.vandHold = { t: 0 };
                else this.vandL.push({ i: this.enh.length, t: 0 });
            }
            if (k.t >= (this.nr === 0 ? GLID + 0.3 : KOND)) {
                this.enh.push({ vend: this.ny.vend >= 0.5 ? 1 : 0, t: 9 });
                this.ny = null;
                this.kond = null;
            }
        }
        if (this.vandHold && !this.kond) this.vandHold.t += dt;
        this.vandL.forEach(function (w) { w.t += dt; });
        this.vandL = this.vandL.filter(function (w) { return w.t < VAND_D; });
        this.enh.forEach(function (u) { u.t += dt; });
        if (this.voks) {
            this.voks.t += dt;
            while (this.voks && this.voks.t >= VOKS_DT && this.enh.length < this.op.voks) {
                this.voks.t -= VOKS_DT;
                this.enh.push({ vend: this.vendFor(this.enh.length), t: 0 });
                this.vandL.push({ i: this.enh.length - 1, t: 0 });
            }
            if (this.voks && this.enh.length >= this.op.voks && this.voks.t > 0.5) {
                this.voks = null;
                this.efter = { fase: "skema", t: 0 };
            }
        }
        if (this.efter) {
            var ef = this.efter;
            ef.t += dt;
            if (ef.fase === "skema") {
                this.skema = NK.klamp(ef.t / SKEMA_D, 0, 1);
                if (ef.t >= SKEMA_D + 0.25) this.efter = { fase: "form", t: 0 };
            } else {
                this.formU = NK.klamp(ef.t / FORM_D, 0, 1);
                if (ef.t >= FORM_D + 0.4) this.efter = null;
            }
        }
        /* Kameraet foelger kaeden roligt */
        var m = this.kameraMaal();
        if (!this.cam) this.cam = { x: m.x, s: m.s };
        this.cam.x = NK.mod(this.cam.x, m.x, 3, dt);
        this.cam.s = NK.mod(this.cam.s, m.s, 3, dt);
        this.rowY = NK.mod(this.rowY || m.y, m.y, 4, dt);
        void mig;
    };

    /* Hvor kameraet skal staa: hele kaeden (og den nye ring) i billedet */
    P.kameraMaal = function () {
        var t = ARK, n = this.enh.length;
        if (this.voks || this.efter || this.formU > 0) n = Math.max(n, this.op.voks || n);
        var venstre = -1.9, hoejre = (n - 1) * AFST + 1.7;
        if (this.ny || this.kond) hoejre = this.gabX() + 1.7;
        var s = Math.min(this.sMax, (t.b - 60) / (hoejre - venstre));
        var y = this.binsA > 0.02 ? this.radY.op : this.radY.midt;
        return { x: (venstre + hoejre) / 2, s: s, y: y };
    };

    /* ----- Kaedens enheder paa arket --------------------------------------------------- */
    P.pladser = function () {
        var n = this.enh.length, cam = this.cam, t = ARK, cx = t.x + t.b / 2;
        var ud = [], u = NK.blod(this.formU);
        var hS = this.form === "alfa" ? NK.klamp(Math.min(t.h * 0.07, t.b / (n * 1.6)), 8, 25) : NK.klamp(Math.min(t.h * 0.067, t.b / (n * 2.6)), 8, 24);
        for (var i = 0; i < n; i++) {
            var p = { X: cx + (i * AFST - cam.x) * cam.s, Y: this.rowY, s: cam.s, h: cam.s * 0.9, z: 0 };
            if (u > 0) {
                var X2, Y2, z2 = 0;
                if (this.form === "alfa") {
                    var sp = D.spiralPunkt(i, hS);
                    X2 = cx - (n - 1) * D.SPIRAL.dx * hS / 2 + sp.x;
                    Y2 = this.rowY + sp.y;
                    z2 = sp.z;
                } else {
                    var dxc = 2.35 * hS;
                    X2 = cx - (n - 1) * dxc / 2 + i * dxc;
                    Y2 = this.rowY;
                }
                p.X = NK.lerp(p.X, X2, u);
                p.Y = NK.lerp(p.Y, Y2, u);
                p.h = NK.lerp(p.h, hS * (1 + 0.12 * z2), u);
                p.z = z2 * u;
            }
            p.x = p.X; p.y = p.Y;
            ud.push(p);
        }
        this.hS = hS;
        return ud;
    };

    function tekstAf(s) { return NK.klamp((s - 15) / 9, 0, 1); }

    /* ----- Steder og musen --------------------------------------------------------------- */
    P.sted = function (id) {
        var k;
        if (id === "alfa" || id === "beta") { k = this.bins[id]; return { x: k.x, y: k.y, b: k.b, h: k.h }; }
        if (id === "kaede") { k = this.kaedeKasse; return k ? { x: k.x, y: k.y, b: k.b, h: k.h, side: "under" } : null; }
        if (id === "ny") { k = this.nyPlads; return k ? { x: k.X - k.s * 1.45, y: k.Y - k.s * 1.3, b: k.s * 2.9, h: k.s * 2.6, side: "hoejre" } : null; }
        if (this.pladsKasse && this.pladsKasse[id]) { k = this.pladsKasse[id]; return { x: k.x, y: k.y, b: k.b, h: k.h }; }
        k = this.kasser[id];
        if (k) return { x: k.x - 4, y: k.y - 3, b: k.w + 8, h: k.h + 6 };
        return null;
    };

    P.hvad = function (pt) {
        var mig = this, bedst = null, afst = 1e9;
        Object.keys(this.kasser).forEach(function (id) {
            var k = mig.kasser[id], m = 7;
            if (pt.x > k.x - m && pt.x < k.x + k.w + m && pt.y > k.y - m && pt.y < k.y + k.h + m) {
                var d = Math.abs(pt.x - (k.x + k.w / 2)) + Math.abs(pt.y - (k.y + k.h / 2));
                if (d < afst) { afst = d; bedst = id; }
            }
        });
        if (bedst) return bedst;
        if (this.binsA > 0.5) {
            if (H.inden(pt, this.sted("alfa"))) return "alfa";
            if (H.inden(pt, this.sted("beta"))) return "beta";
        }
        if (this.ny && !this.ny.fly && !this.kond && H.inden(pt, this.sted("ny"))) return "ny";
        if (this.kaedeKasse && H.inden(pt, this.sted("kaede"))) return "kaede";
        return null;
    };

    P.klik = function (id) {
        var t = H.trin(this);
        if (id === "kaede") this.byg();
        else if ((id === "alfa" || id === "beta") && t && t.rigtigBin) this.klikBin(id, t.rigtigBin);
    };

    P.traekkes = function (id) { return id === "ny"; };
    P.grib = function (id, pt) {
        if (!this.ny || this.kond) return;
        this.greb = { y: pt.y, v: this.ny.vend };
        this.vendAnim = null;
    };
    P.flyt = function (id, pt) {
        if (!this.greb || !this.ny) return;
        var s = this.nyPlads ? this.nyPlads.s : 40;
        this.ny.vend = NK.klamp(this.greb.v + Math.abs(pt.y - this.greb.y) / (1.5 * s), 0, 1);
    };
    P.slip = function () {
        if (!this.greb || !this.ny) return;
        this.greb = null;
        this.vendAnim = { maal: this.ny.vend >= VEND_OK ? 1 : 0 };
    };

    /* ----- Tegning ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var t = ARK, mig = this;
        H.papir(ctx, t.x, t.y, t.b, t.h);
        this.kasser = {};
        this.pladsKasse = {};
        if (!this.cam) return;

        /* Taelleren oeverst til venstre (ikke i maltose og i ekstraopgaven, hvor den giver svaret) */
        var n = this.enh.length, vandNu = this.kond && this.kond.vand ? 1 : 0;
        if (this.nr === 1 || this.nr === 2) {
            H.tekst(ctx, "Glucoseenheder: " + (n + vandNu) + "     Fraspaltet vand: " + (Math.max(0, n - 1) + vandNu),
                t.x + 20, t.y + 22, 15, F.MAT, "left", "600");
        }

        if (this.binsA > 0.02) this.tegnBins(ctx, over);

        var pl = this.pladser(), sk = this.skema, fU = NK.blod(this.formU);
        if (this.form === "beta" && fU > 0) this.tegnNaboer(ctx, pl, fU);

        var V = [];
        for (var i = 0; i < n; i++) V.push(E.hjoerner({ X: pl[i].X, Y: pl[i].Y, s: pl[i].s, vend: this.enh[i].vend, skema: sk, h: pl[i].h }));

        if (sk >= 0.999) this.tegnAfstand(ctx, pl, n);
        else {
            var ting = [];
            for (i = 0; i < n; i++) {
                ting.push({ z: pl[i].z, slags: "enhed", i: i });
                if (i > 0) ting.push({ z: (pl[i].z + pl[i - 1].z) / 2 - 0.01, slags: "bro", i: i });
            }
            ting.sort(function (a, b) { return a.z - b.z; });
            ting.forEach(function (ti) {
                var p = pl[ti.i];
                if (ti.slags === "bro") { mig.tegnBro(ctx, ti.i, pl, V, sk); return; }
                var u = mig.enh[ti.i], ind = NK.klamp(u.t / 0.25, 0, 1), sidst = ti.i === n - 1;
                var sub = { 1: sidst && !(mig.kond && mig.kond.vand) ? "OH" : null, 4: ti.i === 0 ? "OH" : null };
                var farve = {};
                if (sidst && mig.valgt.e1 && mig.ny) farve[1] = E.GROEN;
                if (sidst && mig.kond && !mig.kond.vand) farve[1] = E.GROEN;
                var r = E.enhed(ctx, { X: p.X, Y: p.Y, s: p.s, vend: u.vend, form: mig.form, sub: sub, tekst: tekstAf(p.s),
                    skema: sk, h: p.h, alfa: ind, farve: farve, numre: mig.visNumre(ti.i) ? 1 : 0 });
                if (sidst && mig.klikbar()) ["1", "2", "3", "6"].concat(ti.i === 0 ? ["4"] : []).forEach(function (k) { if (r.lab[k]) mig.kasser["e" + k] = r.lab[k]; });
            });
        }

        /* Den nye ring */
        this.nyPlads = null;
        this.nyV = null;
        if (this.ny) this.tegnNy(ctx, pl, V);

        /* Vandmolekylerne, der fraspaltes */
        this.vandL.forEach(function (w) {
            var o = mig.broO(w.i, pl, V);
            if (!o) return;
            var u = w.t / VAND_D, f = E.skrift(mig.cam.s) * NK.klamp(mig.cam.s / 30, 0.7, 1);
            T.vand(ctx, o.x + u * 0.8 * mig.cam.s, o.y + o.dir * (0.55 + u * 1.3) * mig.cam.s, Math.max(12, f), NK.klamp(1.4 - u * 1.4, 0, 1) * NK.klamp(w.t / 0.12, 0, 1));
        });

        /* Elevens rigtige og forkerte klik paa OH-grupperne */
        Object.keys(this.forkert).forEach(function (id) { if (mig.kasser[id]) T.valgRamme(ctx, mig.kasser[id], T.FORKERT, true); });
        if (over && this.kasser[over] && !this.valgt[over]) { ctx.save(); ctx.globalAlpha = 0.6; T.valgRamme(ctx, this.kasser[over], T.VALG, true); ctx.restore(); }

        /* Kaedens kasse (Byg videre) */
        if (n) {
            var x0 = pl[0].X - pl[0].s * 1.4, x1 = pl[n - 1].X + pl[n - 1].s * 1.4;
            this.kaedeKasse = sk < 0.5 ? { x: x0, y: this.rowY - pl[0].s * 1.35, b: x1 - x0, h: pl[0].s * 2.6 } : null;
        }

        this.tegnMaltose(ctx, pl, V);
        this.tegnOm(ctx, pl, V);
        this.tegnNavne(ctx, pl);
    };

    /* Kan der klikkes paa OH-grupperne nu? (maltose, foer kondensationen) */
    P.klikbar = function () {
        var t = H.trin(this);
        return !!t && !!t.rigtigOH && !this.kond;
    };

    /* Numrene staar paa de to ringe, der skal bindes sammen */
    P.visNumre = function (i) {
        if (this.voks || this.efter || this.formU > 0) return false;
        if (this.nr === 0) return true;
        return i === this.enh.length - 1 && !!this.ny;
    };

    /* Oxygenatomet i bindingen foran enhed i (fra carbonatom 1 i enhed i-1 til carbonatom 4 i enhed i) */
    P.broO = function (i, pl, V) {
        var a = V[i - 1], b = V[i];
        if (!a || !b) {
            if (i === this.enh.length && this.nyV && V[i - 1]) b = this.nyV; else return null;
        }
        var u = this.enh[i - 1];
        var dir = E.retning1(this.form) * (u.vend >= 0.5 ? -1 : 1);
        var s = pl[i - 1].s;
        return { x: (a[1].x + b[4].x) / 2, y: (a[1].y + b[4].y) / 2 + dir * 0.42 * s * (1 - this.skema), dir: dir, a: a[1], b: b[4] };
    };

    P.tegnBro = function (ctx, i, pl, V, sk) {
        var o = this.broO(i, pl, V);
        if (!o) return;
        var alfa = NK.klamp(this.enh[i].t / 0.25, 0, 1);
        E.bro(ctx, o.a, o.b, o, pl[i].s, { skema: sk, h: pl[i].h, tekst: tekstAf(pl[i].s), alfa: alfa, gloed: true });
    };

    /* Paa afstand: sekskanter med tynde bindinger som i bogens figur, det bagerste foerst */
    P.tegnAfstand = function (ctx, pl, n) {
        var mig = this, U = NK.blod(this.formU), hS = this.hS, cx0 = ARK.x + ARK.b / 2, rY = this.rowY;
        if (this.form === "beta") {
            for (var i = 1; i < n; i++) E.binding(ctx, pl[i - 1], pl[i], pl[i].h, { udenOx: true });
            pl.forEach(function (p, j) { E.hex(ctx, p.X, p.Y, p.h, { vend: mig.enh[j].vend }); });
            for (i = 1; i < n; i++) E.ox(ctx, (pl[i - 1].x + pl[i].x) / 2, pl[i].y, E.oxR(pl[i].h));
            return;
        }
        var bane = function (i, u) {
            var sp = D.spiralPunkt(i + u, hS);
            var hx = cx0 - (n - 1) * D.SPIRAL.dx * hS / 2 + sp.x, hy = rY + sp.y;
            var lx = NK.lerp(pl[i].X, pl[i + 1].X, u), ly = NK.lerp(pl[i].Y, pl[i + 1].Y, u);
            return { x: NK.lerp(lx, hx, U), y: NK.lerp(ly, hy, U), z: NK.lerp(1, sp.z, U) };
        };
        E.skygge(ctx, cx0, rY + (D.SPIRAL.Ry + 1.1) * hS, n * D.SPIRAL.dx * hS / 2 + 3 * hS, 0.55 * hS, U);
        ["bag", "for"].forEach(function (lag) {
            E.spiral(ctx, pl, { h: hS, lag: lag, bane: bane });
            pl.forEach(function (p) {
                var z = NK.lerp(1, p.z, U);
                if ((z < 0) !== (lag === "bag")) return;
                E.hex(ctx, p.X, p.Y, p.h, { bleg: E.bleg(z) });
            });
        });
    };

    /* Den nye ring: paa vej op fra kassen, ved siden af kaeden eller paa vej ind */
    P.tegnNy = function (ctx, pl, V) {
        var ny = this.ny, n = this.enh.length, cam = this.cam, cx = ARK.x + ARK.b / 2;
        var X = cx + (this.gabX() - cam.x) * cam.s, Y = this.rowY, s = cam.s;
        if (this.kond) X = cx + (NK.lerp(this.gabX(), n * AFST, NK.blod(NK.klamp(this.kond.t / GLID, 0, 1))) - cam.x) * cam.s;
        if (ny.fly) {
            var f = NK.blod(ny.fly.t / FLYV);
            X = NK.lerp(ny.fly.X, X, f);
            Y = NK.lerp(ny.fly.Y, Y, f) - Math.sin(f * Math.PI) * 30;
            s = NK.lerp(ny.fly.s, s, f);
        }
        this.nyPlads = { X: X, Y: Y, s: s };
        var vand = this.kond && this.kond.vand, farve = {};
        if ((this.kond && !vand) || this.valgt.n4) farve[4] = E.GROEN;
        var r = E.enhed(ctx, { X: X, Y: Y, s: s, vend: ny.vend, form: ny.form || this.form, sub: { 1: "OH", 4: vand ? null : "OH" },
            tekst: tekstAf(s), farve: farve, numre: this.nr === 0 || this.nr === 2 ? 1 : 0 });
        this.nyV = r.v;
        var mig = this;
        if (this.klikbar()) ["1", "2", "3", "4", "6"].forEach(function (k) { if (r.lab[k]) mig.kasser["n" + k] = r.lab[k]; });
        if (vand) {
            var o = this.broO(n, pl.concat([{ s: s }]), V.concat([r.v]));
            if (o) E.bro(ctx, o.a, o.b, o, s, { alfa: NK.klamp((this.kond.t - GLID) / 0.3, 0, 1), gloed: true });
        }
    };

    /* Maltose: vandet, bindingens navn og formlen staar paa arket (R13: kun den naeste "?") */
    P.tegnMaltose = function (ctx, pl, V) {
        if (this.nr !== 0) return;
        var s = this.cam.s, pk = this.pladsKasse;
        if (this.vandHold && this.enh.length >= 2) {
            var o = this.broO(1, pl, V), u = NK.blod(NK.klamp((this.vandHold.t - 0.1) / 1.5, 0, 1));
            /* Vandet svaever under den hoejre ring og ud til hoejre for maltosen: maltose + H₂O.
               Foer eleven har svaret, er det en plads med "?" (R13) */
            var hx = pl[1].X + 1.75 * s, m = { x: hx + 1.15 * s, y: this.rowY }, k = { x: pl[1].X + 1.1 * s, y: this.rowY + 3.3 * s }, v = 1 - u;
            var x = v * v * o.x + 2 * v * u * k.x + u * u * m.x, y = v * v * (o.y + 0.5 * s) + 2 * v * u * k.y + u * u * m.y;
            var paa = NK.klamp(this.vandHold.t / 0.25, 0, 1);
            ctx.save();
            ctx.globalAlpha *= paa;
            if (this.plads.vand === "ok") T.vand(ctx, x, y, 24, paa);
            else {
                var sp = H.spm(ctx, x, y, 22, 70);
                if (u > 0.95) pk.vand = sp;
            }
            ctx.restore();
            H.tekst(ctx, "+", hx + 0.25 * s, this.rowY, 30, F.TEKST, "center", "700", NK.klamp((u - 0.8) / 0.2, 0, 1));
            /* Bindingens navn oeverst paa arket med en stiplet streg ned til oxygenatomet */
            var by = ARK.y + 30;
            if (this.plads.binding) {
                ctx.save();
                ctx.strokeStyle = "rgba(15, 118, 110, 0.6)";
                ctx.lineWidth = 1.6;
                ctx.setLineDash([4, 4]);
                ctx.beginPath(); ctx.moveTo(o.x, by + 16); ctx.lineTo(o.x, o.y - 16); ctx.stroke();
                ctx.restore();
            }
            if (this.plads.binding === "ok") H.tekst(ctx, "α-1,4-glykosidbinding", o.x, by, 20, E.GROEN, "center", "700");
            else if (this.plads.binding === "spm") pk.binding = H.spm(ctx, o.x, by, 20, 240);
        }
    };

    /* Navnene under ringene og kaederne */
    P.tegnNavne = function (ctx, pl) {
        var n = this.enh.length, t = ARK, pk = this.pladsKasse, s = this.cam.s;
        if (this.voks || this.efter) return;
        var y = this.rowY + (this.skema > 0.5 ? (this.form === "alfa" ? 5.1 * this.hS + 22 : 4.6 * this.hS + 22) : 1.55 * s + 16);
        y = Math.min(y, t.y + t.h - 22);
        var cx = (pl[0].X + pl[n - 1].X) / 2;
        if (this.nr === 0) {
            if (n === 1 && this.ny && !this.kond) {
                H.tekst(ctx, "α-glucose", pl[0].X, y, 18, F.TEKST, "center", "700");
                H.tekst(ctx, "α-glucose", this.nyPlads.X, y, 18, F.TEKST, "center", "700");
                return;
            }
            if (n < 2 || (this.vandHold && this.vandHold.t < 1.5)) return;     /* navnet kommer, naar vandet er paa plads */
            this.tegnFormel(ctx, "maltose", "C₁₂H₂₂O₁₁", cx, y);
            return;
        }
        if (this.binsA > 0.3) return;
        if (this.nr === 1 && this.formU > 0.5) { this.tegnFormel(ctx, "amylose", "(C₆H₁₀O₅)ₙ", cx, y); return; }
        if (this.nr === 2 && this.formU > 0.5) { H.tekst(ctx, "cellulosekæder side om side", cx, Math.min(t.y + t.h - 20, this.rowY + 4.6 * this.hS + 40), 18, F.TEKST, "center", "700"); return; }
        if (this.nr === 3) {
            this.tegnFormel(ctx, "tre glucoseenheder", "C₁₈H₃₂O₁₆", cx, y);
            var ay = y + 34;
            H.tekst(ctx, "fraspaltet vand:", cx - 8, ay, 17, F.MAT, "right", "600");
            if (this.plads.antal === "ok") H.tekst(ctx, "2 H₂O", cx + 4, ay, 18, F.TEKST, "left", "700");
            else if (this.plads.antal === "spm") pk.antal = H.spm(ctx, cx + 40, ay, 18, 70);
        }
    };

    /* "navn   formel" eller "navn   ?" */
    P.tegnFormel = function (ctx, navn, formel, cx, y) {
        var pk = this.pladsKasse, bn = H.bredde(ctx, navn, 19, "700");
        if (this.plads.formel === "ok") {
            var bf = H.bredde(ctx, formel, 20, "700"), x0 = cx - (bn + 24 + bf) / 2;
            H.tekst(ctx, navn, x0, y, 19, F.TEKST, "left", "700");
            H.tekst(ctx, formel, x0 + bn + 24, y, 20, F.TEKST, "left", "700");
        } else if (this.plads.formel === "spm") {
            var x1 = cx - (bn + 24 + 130) / 2;
            H.tekst(ctx, navn, x1, y, 19, F.TEKST, "left", "700");
            pk.formel = H.spm(ctx, x1 + bn + 24 + 65, y, 20, 130);
        } else H.tekst(ctx, navn, cx, y, 19, F.TEKST, "center", "700");
    };

    /* Cellulose: to kaeder mere og de stiplede hydrogenbindinger mellem dem */
    P.tegnNaboer = function (ctx, pl, fU) {
        var n = pl.length, hS = this.hS, gab = 3.7 * hS, t = ARK;
        [-1, 1].forEach(function (k) {
            var dy = k * (gab + (1 - fU) * t.h * 0.45), a = NK.klamp(fU * 1.6 - 0.2, 0, 1);
            ctx.save();
            ctx.globalAlpha = a;
            var y = pl[0].Y + dy;
            E.binding(ctx, { x: pl[0].X - hS * 1.6, y: y }, { x: pl[n - 1].X + hS * 1.6, y: y }, hS, { udenOx: true });
            pl.forEach(function (p, i) { E.hex(ctx, p.X, y, hS, { vend: i % 2 }); });
            for (var i = 1; i < n; i++) E.ox(ctx, (pl[i - 1].X + pl[i].X) / 2, y, E.oxR(hS));
            ctx.restore();
        });
        var hb = NK.klamp((fU - 0.65) / 0.35, 0, 1);
        if (hb > 0) {
            ctx.save();
            ctx.globalAlpha = hb;
            ctx.strokeStyle = E.STIL.ox;
            ctx.lineWidth = Math.max(2, hS * 0.13);
            ctx.setLineDash([0.1, hS * 0.3]);
            ctx.lineCap = "round";
            pl.forEach(function (p, i) {
                if (i % 2 === 1) return;
                [-1, 1].forEach(function (k) {
                    var y1 = p.Y + k * hS * 1.22, y2 = p.Y + k * (gab - hS * 1.2);
                    ctx.beginPath(); ctx.moveTo(p.X, y1); ctx.lineTo(p.X, y2); ctx.stroke();
                });
            });
            ctx.restore();
        }
        this.hbFelt = { x: pl[0].X - hS * 1.4, y: pl[0].Y - gab + hS * 0.4, b: pl[n - 1].X - pl[0].X + hS * 2.8, h: 2 * gab - hS * 0.8 };
    };

    /* De to kasser med α-glucose og β-glucose */
    P.tegnBins = function (ctx, over) {
        var mig = this;
        ctx.save();
        ctx.globalAlpha = this.binsA;
        ["alfa", "beta"].forEach(function (id) {
            var b = mig.bins[id];
            ctx.save();
            ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
            ctx.shadowBlur = 6;
            ctx.shadowOffsetY = 2;
            NK.rundtRekt(ctx, b.x, b.y, b.b, b.h, 12);
            ctx.fillStyle = over === id ? "#fffdf4" : "#ffffff";
            ctx.fill();
            ctx.shadowColor = "transparent";
            ctx.strokeStyle = "#c9d0da";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
            if (!(mig.ny && mig.ny.form === id)) E.enhed(ctx, { X: b.mx, Y: b.my, s: b.s, form: id, sub: { 1: "OH", 4: "OH" }, tekst: 1, alfa: 1 });
            H.tekst(ctx, id === "alfa" ? "α-glucose" : "β-glucose", b.mx, b.y + b.h - 16, 16, F.TEKST, "center", "700");
            if (mig.forkert[id]) T.valgRamme(ctx, { x: b.x + 4, y: b.y + 4, w: b.b - 8, h: b.h - 8 }, T.FORKERT, true);
        });
        ctx.restore();
    };

    /* Den gule ramme om det, spoergsmaalet handler om */
    P.tegnOm = function (ctx, pl, V) {
        var om = this.lys, n = this.enh.length;
        if (!om) return;
        if (om === "broer" && this.skema < 0.5) {
            /* Alle bindingerne i kaeden */
            var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
            for (var i = 1; i < n; i++) {
                var o = this.broO(i, pl, V);
                if (!o) continue;
                x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); y0 = Math.min(y0, o.y); y1 = Math.max(y1, o.y);
            }
            var s = this.cam.s;
            for (i = 1; i < n; i++) {
                var q = this.broO(i, pl, V);
                if (q) T.gulRamme(ctx, q.x - s * 0.42, q.y - s * 0.36, s * 0.84, s * 0.72, 9);
            }
        } else if (om === "spiral" && this.formU > 0.5) {
            var p0 = pl[0], pn = pl[n - 1], hS = this.hS;
            T.gulRamme(ctx, p0.X - hS * 1.6, this.rowY - 4.3 * hS, pn.X - p0.X + hS * 3.2, 8.6 * hS, 12);
        } else if (om === "hbind" && this.hbFelt) {
            var f = this.hbFelt;
            T.gulRamme(ctx, f.x, f.y, f.b, f.h, 12);
        }
    };

    NK.SimKaede = Sim;
}());
