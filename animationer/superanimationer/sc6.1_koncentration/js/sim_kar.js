/* =====================================================================
   sim_kar.js - fane 1: Stof og vand

   Karret i midten, krukken til venstre, luppen og arket til hoejre.
   Eleven goer noget (skefuld, vand, tap), ser ionerne i luppen skifte og
   siger saa, hvad koncentrationen er blevet. c staar som "?", til eleven
   har svaret (R13). Opgaverne staar i D.KAR.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn, ST = D.stof("CuSO4");
    var BORD = 372;

    function SimKar() {
        this.bordY = BORD;
        this.ioner = new H.Ioner(5);
        this.koe = new H.Koe();
        this.n = 0; this.V = 500; this.visV = 0.5; this.visc = 0;
        this.arkR = []; this.arkSpm = null; this.visC = false;
        this.spatel = null; this.fald = null; this.straale = 0; this.tapper = 0; this.skyer = [];
        this.skefulde = 0;
        this.g = Tg.karGeo(216, BORD, 298);
        var ind = this.g.ind;
        this.hane = Tg.vandhaneGeo(ind.x0 + 62, ind.top - 12, 112);
        this.krukke = { x: 42, b: Tg.krukkeBredde(172), h: 172 };
        this.lup = { x: 660, y: 182, r: 136 };
        this.S = {
            krukke: { x: 42, y: BORD - 172, b: this.krukke.b, h: 170 },
            tap: { x: this.g.x + 232 * this.g.k, y: this.g.y0 + 222 * this.g.k, b: 64 * this.g.k, h: 92 * this.g.k, side: "hoejre" },
            hane: { x: this.hane.x0 + 2, y: 6, b: this.hane.b - 6, h: ind.top - 14, side: "hoejre" }
        };
    }

    var P = SimKar.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 850, 8, 342); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o;
        this.n = o.start.n;
        this.V = o.start.V;
        this.visV = this.V / 1000;
        this.visc = this.c();
        this.foerV = null;
        this.skefulde = 0;
        this.visC = false;
        this.husk = o.husk || "";
        this.roert = false;
        this.hel = null; this.linje = null; this.skefuldSpm = false; this.skefuldMaal = 0;
        if (this.husk) this.visC = true;
        this.fald = this.spatel = null;
        this.straale = this.tapper = 0;
        this.skyer = [];
        this.ioner = new H.Ioner(5 + nr);
        this.saetArk([], null);
    };

    P.friStart = function () {
        this.nulstil(0, null, { start: { n: 0.2, V: 500 } });
        this.visC = true;
        this.saetArk(["n", "V", "c"], null);
    };

    P.c = function () { return this.V > 0 ? this.n / (this.V / 1000) : 0; };
    P.iGang = function () { return this.koe.gang(); };
    P.saetArk = function (r, spm) { this.arkR = r; this.arkSpm = spm; };

    /* ----- Arket ---------------------------------------------------------------- */
    P.arkHTML = function () {
        var r = this.arkR, spm = this.arkSpm, h = "";
        var nT = D.to(this.n) + " mol", vT = D.to(this.V / 1000) + " L";
        var nSpm = spm === "n";
        if (r.indexOf("pr1") >= 0) h += H.linje("Stofmængden i 1,00 L", H.tal("n", "0,50 mol", spm === "pr1", "pr1"));
        if (r.indexOf("pr2") >= 0) h += H.linje("Stofmængden i 0,60 L", H.i("n") + " = " + H.i("c") + " · " + H.i("V") + " = " + H.tal("n", "0,30 mol", spm === "pr2", "pr2"));
        if (r.indexOf("n") >= 0) h += H.linje("Stofmængden af kobber(II)sulfat", H.i("n") + " = " + H.tal("n", nT, nSpm, "n"));
        if (r.indexOf("V") >= 0) h += H.linje("Volumenet af opløsningen", H.i("V") + " = " + H.tal("V", vT, spm === "V", "V"));
        if (r.indexOf("pr") >= 0) h += H.linje("Stofmængden i en hel liter", H.tal("n", "0,20 mol", spm === "pr", "pr"));
        if (r.indexOf("c") >= 0) {
            h += H.linje("Koncentrationen", H.i("c") + " = " + H.broek(H.i("n"), H.i("V")) + " = " +
                H.broek('<span class="om-n">' + nT + "</span>", '<span class="om-v">' + vT + "</span>") + " = " +
                H.tal("c", this.V > 0 ? D.to(this.c()) + " M" : "", !this.visC && !this.motor.erFri(), "c"),
                this.husk && !this.visC ? "(før " + this.husk + ")" : "");
        }
        return h;
    };

    P.sted = function (id) {
        if (id === "n" || id === "V" || id === "c" || id.slice(0, 2) === "pr") return this.motor.domSted(this.ark.find(id));
        return this.S[id] || null;
    };

    /* ----- Handlingerne ------------------------------------------------------------ */
    P.hvad = function (pt) {
        var S = this.S;
        if (H.inden(pt, S.krukke, 8)) return "krukke";
        if (H.inden(pt, S.hane, 4)) return "hane";
        if (H.inden(pt, S.tap, 6)) return "tap";
        return null;
    };
    P.traekkes = function (id) { return id === "krukke"; };

    P.grib = function (id, pt) { this.spatel = { x: pt.x, y: pt.y, x0: pt.x, y0: pt.y, med: true }; };
    P.flyt = function (id, pt) { if (this.spatel) { this.spatel.x = pt.x; this.spatel.y = pt.y; } };
    P.slip = function (id, pt) {
        var s = this.spatel, ind = this.g.ind;
        this.spatel = null;
        if (!s) return;
        if (Math.hypot(pt.x - s.x0, pt.y - s.y0) < 8) { this.klik("krukke"); return; }
        if (pt.x > ind.x0 - 20 && pt.x < ind.x1 + 20 && pt.y < ind.bund) this.drys(NK.klamp(pt.x, ind.x0 + 20, ind.x1 - 20), Math.min(pt.y, ind.top - 4));
    };

    P.klik = function (id) {
        var mig = this, ind = this.g.ind;
        if (id === "krukke") {
            if (this.n + D.SKEFULD > 1.2 * this.V / 1000 + 1e-9) return;
            var x0 = this.S.krukke.x + this.S.krukke.b / 2, y0 = this.S.krukke.y, x1 = (ind.x0 + ind.x1) / 2 + 10, y1 = ind.top - 14;
            this.koe.paa(0.75, function (u) {
                mig.spatel = { x: NK.lerp(x0, x1, u), y: NK.lerp(y0, y1, u) - Math.sin(u * Math.PI) * 34, med: true };
            }, function () { mig.spatel = null; });
            this.drys(x1, y1);
        }
        if (id === "hane" && this.V < 1000) {
            this.foer();
            var v0 = this.V;
            this.koe.paa(0.55, function (u) { mig.straale = 1; mig.visV = (v0 + D.TRYK * u) / 1000; }, function () {
                mig.V = v0 + D.TRYK; mig.visV = mig.V / 1000; mig.straale = 0;
            });
        }
        if (id === "tap" && this.V > D.TRYK) {
            this.foer();
            var w0 = this.V, n0 = this.n;
            this.koe.paa(0.55, function (u) { mig.tapper = 1; mig.visV = (w0 - D.TRYK * u) / 1000; }, function () {
                mig.V = w0 - D.TRYK; mig.n = n0 * mig.V / w0; mig.visV = mig.V / 1000; mig.tapper = 0;
            });
        }
    };

    /* Niveauet, foer eleven begyndte, staar som en stiplet linje */
    P.foer = function () {
        if (this.husk && !this.roert && !this.motor.erFri()) { this.roert = true; this.visC = false; this.saetArk(["n", "V"], "n"); }
        if (this.foerV === null && this.V > 0 && (this.opg.id === "vand" || this.opg.id === "tap") && !this.motor.erFri()) this.foerV = this.V;
    };

    /* Vis svaret: scenen goer det selv, ét klik ad gangen */
    P.auto = function (id, antal) {
        var mig = this;
        for (var i = 0; i < antal; i++) this.koe.paa(0.15, null, function () { mig.autoKoe = (mig.autoKoe || 0); mig.klikFoerst(id); });
    };
    P.klikFoerst = function (id) {
        /* Klikkets egne bevaegelser skal ligge foran resten af koeen */
        var rest = this.koe.l;
        this.koe.l = [];
        this.klik(id);
        this.koe.l = this.koe.l.concat(rest);
    };

    P.drys = function (x, y) {
        var mig = this, ind = this.g.ind;
        this.koe.paa(0.4, function (u) { mig.fald = { x: x, y: NK.lerp(y, mig.V > 0 ? mig.g.yV(mig.visV) : ind.bund - 6, u * u) }; }, function () {
            mig.fald = null;
            mig.foer();
            mig.n = Math.round((mig.n + D.SKEFULD) * 1000) / 1000;
            mig.skefulde++;
            mig.skyer.push({ x: x, y: mig.g.yV(mig.visV) + 18, r: 8, a: 1 });
        });
        this.koe.paa(0.5, null);
    };

    /* ----- Hvert billede --------------------------------------------------------------- */
    P.opdater = function (dt) {
        var mig = this;
        this.koe.opdater(dt);
        this.visc = NK.mod(this.visc, this.c(), 3, dt);
        this.skyer.forEach(function (s) { s.r += 60 * dt; s.a -= 0.6 * dt; });
        this.skyer = this.skyer.filter(function (s) { return s.a > 0; });
        this.ioner.saet(this.V > 0 ? Math.min(12, H.antalIoner(this.c())) : 0);
        this.ioner.opdater(dt, 21 / this.lup.r);
        this.ark.saet(this.arkHTML());
        void mig;
    };

    P.tegn = function (ctx, tid, over) {
        var g = this.g, ind = g.ind, farve = Tg.vaeske(ST, this.visc), L = this.lup, o = this.opg || {};
        var fri = this.motor.erFri(), trin = this.motor.trin();

        /* Vasken og straalen fra tappehanen */
        Tg.vask(ctx, g.tud.x - 26, g.tud.x + 30, BORD, 24);
        if (this.tapper) Tg.straale(ctx, g.tud.x, g.tud.y, BORD + 16, 6, farve, tid);

        Tg.kar(ctx, g, { V: this.visV, farve: farve, fast: 0, st: ST, skyer: this.skyer, lysHan: over === "tap" ? 1 : 0 });

        /* Maalet og niveauet foer */
        if (this.linje && !fri) H.stiplet(ctx, ind.x0 + 2, ind.x1 - 2, g.yV(this.linje / 1000), "#f2c53d");
        if (this.hel && !fri) {
            /* En hel liter: feltet op til 1,0 L er stiplet, og skiltet spoerger */
            H.stiplet(ctx, ind.x0 + 2, ind.x1 - 2, g.yV(1), "#f2c53d");
            H.skilt(ctx, this.hel === "spm" ? "? mol i 1,00 L" : (o.id === "lav" ? "0,50" : "0,20") + " mol i 1,00 L", (ind.x0 + ind.x1) / 2 + 4, g.yV(1) - 24, this.hel === "spm" ? "spm" : "n", 17);
        }
        if (o.maalV && trin && (trin.el === "hane" || trin.el === "tap") && !fri) H.stiplet(ctx, ind.x0 + 2, ind.x1 - 2, g.yV(o.maalV / 1000), "#f2c53d");
        if (this.foerV !== null) H.stiplet(ctx, ind.x0 + 2, ind.x1 - 2, g.yV(this.foerV / 1000), "rgba(235, 242, 250, 0.75)", "før", "venstre");

        /* Vandhanen: kun den, der skal bruges, og i fri leg */
        var visHane = fri || o.id === "vand" || (o.id === "lav" && trin && trin.el === "hane") || this.straale;
        if (visHane) {
            if (this.straale) Tg.straale(ctx, this.hane.tud.x, this.hane.tud.y, this.V > 0 ? g.yV(this.visV) : ind.bund, 7, null, tid);
            ctx.save();
            Tg.vandhane(ctx, this.hane, over === "hane" ? 1 : 0);
            ctx.restore();
        }

        /* Krukken med skefulden */
        if (fri || o.id === "foerste" || o.id === "stof" || o.id === "lav") {
            Tg.krukke(ctx, this.krukke.x + this.krukke.b / 2, BORD, this.krukke.h, ST, { linje3: "" });
            H.skilt(ctx, this.skefuldMaal && trin && trin.type === "handling" ? this.skefulde + " af 3 skefulde" : "1 skefuld = 0,10 mol", this.krukke.x + this.krukke.b / 2 + 6, BORD + 22, "n", 15);
            if (this.skefuldSpm) H.skilt(ctx, "? skefulde", this.krukke.x + this.krukke.b / 2, BORD - 206, "spm", 17);
        }
        /* Bestillingen i opgave 5 staar paa en seddel */
        if (o.bestil && !fri) {
            ctx.save();
            ctx.translate(106, 80);
            ctx.rotate(-0.03);
            ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
            ctx.fillRect(-72, -54, 150, 112);
            ctx.fillStyle = "#fff6cf";
            ctx.fillRect(-76, -58, 150, 112);
            H.tekst(ctx, "Lav", 0, -38, 16, "#6b5f36");
            H.tekst(ctx, o.bestil[0], 0, -10, 24, "#12665a", "center", "600");
            H.tekst(ctx, o.bestil[1], 0, 24, 24, "#9a4f0c", "center", "600");
            ctx.restore();
        }

        if (this.fald) Tg.pulver(ctx, this.fald.x, this.fald.y, 24, 10, ST, 2);
        if (this.spatel) Tg.spatel(ctx, this.spatel.x, this.spatel.y, 112, -0.05, ST, 1);

        /* Luppen */
        if (this.V > 0) {
            H.kegle(ctx, (ind.x0 + ind.x1) / 2 + 30, ind.bund - 34, L.x, L.y, L.r);
            H.lup(ctx, L.x, L.y, L.r, this.ioner, farve, 21, this.arkSpm === "c" && !this.visC);
            H.tekst(ctx, "Luppen viser altid lige meget væske", L.x, L.y + L.r + 24, 16, "#b9c2cd");
        }
        H.tekst(ctx, "Kobber(II)sulfat i vand", (ind.x0 + ind.x1) / 2, BORD + 22, 15, "#b9c2cd");
    };

    NK.SimKar = SimKar;
}());
