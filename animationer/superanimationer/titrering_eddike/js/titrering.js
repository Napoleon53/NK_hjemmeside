/* =====================================================================
   titrering.js - én burette over én kolbe (gen 3, 19. dec. 2026)

   Draaberne, de lyserøde skyer, farven, kurven og luppen med figurerne for
   én titrering. Alle fire faner bruger den: fane 1 med luppen, fane 2 som
   billede af forbruget, fane 3 to gange (kolbe A og B) og highscoren.
   Modellen er gen 2's (sim_titrering.js): NaOH loeber i draaber paa
   0,05 mL, og burettens niveau falder, naar en draabe slipper spidsen.
   Kolbens rumfang, pH, farven, kurven og luppen foelger, naar draaben
   rammer.

   Hanen styres paa tre maader: skyderen (saetHane, gen 2: lukket, dryp og
   loeb), knappen 1 dråbe (enDraabe) og koer(maal), som lader NaOH loebe
   til et bestemt forbrug (et klik paa hanen paa fane 1 og 3, og Vis svaret).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;
    var Tg = NK.Tegn;

    var DRYP = 0.28;             /* skyderens "dryp": ca. 2 draaber i sekundet */
    var FART = 1.5;              /* mL/s med hanen helt aaben */
    var FALD = 0.3;              /* sekunder fra spidsen til overfladen */
    var TOM = 26.5;              /* mL: saa er buretten tom */

    function Titrering(pr, opt) {
        opt = opt || {};
        this.lup = opt.lup ? new NK.Lup() : null;
        this.saetProeve(pr);
    }
    Titrering.DRYP = DRYP;
    Titrering.TOM = TOM;
    var P = Titrering.prototype;

    P.saetProeve = function (pr) {
        this.pr = pr;
        this.vAek = K.vAek(pr);
        this.vOmslag = K.omslag(pr);
        this.nUd = 0;
        this.nInd = 0;
        this.acc = 0;
        this.a = 0;
        this.sidsteA = DRYP;
        this.draaber = [];
        this.skyer = [];
        this.loppe = 0;
        this.auto = null;
        this.tom = false;
        this.punkter = [{ v: 0, ph: K.ph(pr, 0) }];
        if (this.lup) { this.lup.nulstil(); this.lup.restAlfa = 1; }
    };

    P.vUd = function () { return this.nUd * K.DRAABE; };
    P.vInd = function () { return this.nInd * K.DRAABE; };
    P.phNu = function () { return K.ph(this.pr, this.vInd()); };
    P.styrke = function () { return K.farveStyrke(this.phNu()); };
    P.lyserod = function () { return this.styrke() >= 0.04; };
    P.forbi = function () { return this.vUd() - this.vOmslag; };
    P.mL = function () { return this.pr.vand + this.pr.m * (1 - (this.pr.spild || 0)) + this.vInd(); };

    /* Antallet af OH⁻-figurer, der er kommet ind i luppen ved forbruget v. Den
       sidste CH₃COOH reagerer med omslagets draabe, og saa er der én OH⁻ i
       overskud (som bogens figur). */
    P.lupK = function (v) {
        var Ve = this.vAek;
        if (v >= this.vOmslag - 1e-9) return 9 + Math.floor((v - this.vOmslag) / (Ve / 8) + 1e-9);
        return Math.min(7, Math.floor(v * 8 / Ve + 1e-9));
    };
    P.lupRest = function () { return 1; };

    /* ----- Hanen ---------------------------------------------------------------------- */
    P.saetHane = function (a) {
        a = NK.klamp(a, 0, 1);
        if (a < 0.02) a = 0;
        if (this.vUd() >= TOM - 1e-9) a = 0;
        if (a > 0) { this.sidsteA = a; this.auto = null; }
        this.a = a;
    };
    P.skiftHane = function () { this.saetHane(this.a > 0 ? 0 : (this.sidsteA || DRYP)); };
    P.enDraabe = function () {
        if (this.vUd() >= TOM - 1e-9 || this.auto) return;
        this.slip();
    };
    P.slip = function () {
        this.nUd++;
        this.draaber.push({ t: 0 });
    };

    /* Lad NaOH loebe, til forbruget er maal (mL, rundet ned til en hel draabe).
       Hurtigt til taet paa, saa draabe for draabe. fart: mL/s med hanen aaben. */
    P.koer = function (maal, fart) {
        var n = Math.floor(maal / K.DRAABE + 1e-6);
        if (n <= this.nUd) return;
        this.a = 0;
        this.auto = { n: n, ur: 0, fart: fart || 3, naer: maal - this.vUd() > 1 ? 0.35 : 0 };
    };

    /* Straks til forbruget v: alt er loebet ned, og luppen er faerdig */
    P.hop = function (v) {
        var n = Math.max(0, Math.round(v / K.DRAABE));
        this.draaber = [];
        this.skyer = [];
        this.auto = null;
        this.a = 0;
        this.nUd = this.nInd = n;
        this.punkter = [];
        for (var i = 0; i <= n; i++) this.punkter.push({ v: i * K.DRAABE, ph: K.ph(this.pr, i * K.DRAABE) });
        if (this.lup) {
            this.lup.nulstil();
            this.lup.saet(this.lupK(this.vInd()));
            this.lup.straks();
            this.lup.restAlfa = this.lupRest(this.vInd());
        }
    };

    /* En draabe rammer kolben */
    P.ramt = function () {
        this.nInd++;
        var v = this.vInd(), ph = K.ph(this.pr, v);
        var sidste = this.punkter[this.punkter.length - 1];
        if (sidste && Math.abs(sidste.v - v) < 1e-6) sidste.ph = ph;
        else this.punkter.push({ v: v, ph: ph });
        if (this.lup) {
            this.lup.saet(this.lupK(v));
            this.lup.restAlfa = this.lupRest(v);
        }
        /* En lyserød sky, hvor draaben rammer. Taet paa omslaget bliver den laenge. */
        var naer = NK.klamp((v / this.vAek - 0.85) / 0.15, 0, 1);
        if (v < this.vOmslag - 1e-9 && this.skyer.length < 40) {
            this.skyer.push({ u: NK.r(-0.15, 0.15), w: 0, alder: 0, liv: 0.35 + 2.4 * naer * naer, retning: Math.random() < 0.5 ? -1 : 1 });
        }
    };

    P.iGang = function () {
        return this.draaber.length > 0 || !!this.auto || this.a > 0 || (!!this.lup && this.lup.travl());
    };

    /* ----- Tegneloekken -------------------------------------------------------------- */
    P.opdater = function (dt) {
        var au = this.auto;
        if (au) {
            au.ur -= dt;
            if (this.nUd >= au.n) this.auto = null;
            else {
                var langt = (au.n - this.nUd) * K.DRAABE > au.naer;
                while (au.ur <= 0 && this.nUd < au.n) {
                    au.ur += langt ? K.DRAABE / au.fart : 0.22;
                    this.slip();
                    langt = (au.n - this.nUd) * K.DRAABE > au.naer;
                }
            }
        } else if (this.a > 0) {
            if (this.vUd() >= TOM - 1e-9) { this.a = 0; this.tom = true; }
            else {
                this.acc += (this.fart || FART) * this.a * this.a * dt;
                while (this.acc >= K.DRAABE && this.vUd() < TOM - 1e-9) {
                    this.acc -= K.DRAABE;
                    this.slip();
                }
            }
        } else this.acc = 0;

        var mig = this;
        this.draaber = this.draaber.filter(function (d) {
            d.t += dt / FALD;
            if (d.t >= 1) { mig.ramt(); return false; }
            return true;
        });
        this.skyer = this.skyer.filter(function (s) {
            s.alder += dt;
            s.u += s.retning * dt * 0.3;
            s.w = Math.min(1, s.w + dt * 0.5);
            return s.alder < s.liv;
        });
        /* Magnetloppen drejer roligt (R23) */
        this.loppe += dt * 3.2;
        if (this.lup) this.lup.opdater(dt);
    };

    /* ----- Tegningen ------------------------------------------------------------------
       g: Tg.opstilling(...). opt: etiket (skiltet paa buretten), haneLys, kolbeLys,
       buretLys, aaben (hanens greb, ellers a), maerke (mL: en stiplet linje paa
       buretten, fx der hvor kolbe A stoppede). Giver vaeskens overflade (y). */
    P.tegn = function (ctx, g, opt) {
        opt = opt || {};
        var mig = this, styrke = this.styrke();
        Tg.stativ(ctx, g);
        Tg.omroerer(ctx, g);
        var mL = this.mL();
        var ov = Tg.kolbeOverflade(g, mL);
        var bundY = g.kolbe.y + 190 * g.k;
        var skyer = this.skyer.map(function (s) {
            var fade = 1 - NK.klamp((s.alder - s.liv * 0.6) / (s.liv * 0.4), 0, 1);
            return { x: g.cx + s.u * 50 * g.k, y: ov + 6 * g.k + s.w * (bundY - ov) * 0.55, r: (12 + 26 * Math.min(1, s.alder / 0.8)) * g.k, a: fade };
        });
        Tg.kolbe(ctx, g, mL, K.kolbeFarve(styrke), this.loppe, skyer, { lys: opt.kolbeLys || 0, mellem: opt.iKolben });
        var aaben = this.auto ? (this.auto.n - this.nUd > 6 ? 0.8 : DRYP) : this.a;
        var q = this.auto ? (this.auto.n - this.nUd > 6 ? 1 : 0) : this.a * this.a;
        if (q > 0.35) Tg.straale(ctx, g, ov, NK.klamp((q - 0.35) / 0.65, 0, 1));
        Tg.draaber(ctx, this.draaber.map(function (d) { return { x: g.spids.x, y: g.spids.y + (ov - g.spids.y) * d.t * d.t }; }), g);
        Tg.buret(ctx, g, this.vUd(), opt.aaben !== undefined ? opt.aaben : aaben, {
            lys: opt.buretLys || 0, haneLys: !!opt.haneLys, etiket: opt.etiket === undefined ? "NaOH " + K.c(this.pr.c) + " M" : opt.etiket, tal: opt.tal
        });
        if (opt.maerke !== undefined && opt.maerke !== null) {
            var my = Tg.niveauY(g, opt.maerke);
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(g.cx - 16 * g.s, my);
            ctx.lineTo(g.cx + 40 * g.s, my);
            ctx.stroke();
            ctx.restore();
        }
        void mig;
        return ov;
    };

    NK.Titrering = Titrering;
}());
