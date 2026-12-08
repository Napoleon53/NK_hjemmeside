/* =====================================================================
   laerer.js - Kemichael og kaffekoppen paa fane 1

   Ved den lette gennemgang 8. dec. 2026 blev Kemichaels praesentation og
   rosen taget ud. Tilbage er kun paaskeaegget, som brugeren bad om at
   beholde ("kaffekoppen skulle blive i de 2 forsoeg hvor den spillede
   sammen med resten af animationen"): koppen staar paa bordet paa
   fane 1, og en hydron sluppet i kaffen faar ham ind med en replik
   (D.KAFFE_SUR, tre paa skift). Et klik paa koppen eller paa ham er de
   faelles kaffeforloeb og prik.

   Selve figuren staar i ../../v2/kemichael/kemichael.js (frosset) og
   ../kemichael/superanimation.js. Valget kopBestilt beholder koppen,
   som ellers er skjult i alle superanimationer. Laereren tegnes skaleret
   efter laerredets hoejde (0,92 × hoejde/600) med gulvet ved bunden.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemichael;
    if (!K) return;

    NK.Scene = NK.Scene || { BREDDE: 1000, HOEJDE: 600, ANKER: {} };
    Object.keys(K.ANKER).forEach(function (navn) { NK.Scene.ANKER[navn] = K.ANKER[navn]; });

    var UDE = K.UDE, HAENGER = K.HAENGER;

    function scenemaal(sim) {
        var s = sim.laererLaerredSkala();
        NK.Scene.BREDDE = sim.L.b / s;
        NK.Scene.HOEJDE = sim.L.h / s;
        NK.Scene.GULV = sim.L.h / s;
        return s;
    }

    function replikTid(tekst) { return K.taleTid(tekst) + 0.4; }

    var PH = NK.SimHydron.prototype;

    /* Koppen staar til hoejre for ham, og armen raekker over mod den */
    K.paa(PH, {
        kaffeX: function () {
            var lay = this.lay;
            return lay ? Math.max(150, lay.kop.x / this.laererLaerredSkala() - 150) : 700;
        },
        kaffeArm: function () {
            var lay = this.lay, s = this.laererLaerredSkala();
            return lay ? this.pegVinkel(lay.kop.x / s, (lay.kop.y - 24) / s) : 2;
        },
        fredet: ["kaffeSur"],
        kopBestilt: true
    });

    PH.aendret = function () {};

    PH.laererLaerredSkala = function () {
        return NK.klamp(this.L.h / 600 * 0.92, 0.45, 1.25);
    };

    PH.laererPladsPx = function () {
        return this.lay ? this.lay.kant + 120 : 200;
    };

    PH.laererPlads = function () {
        return Math.max(150, this.laererPladsPx() / this.laererLaerredSkala());
    };

    PH.laererTegnOver = function (ctx) {
        var L = this.laerer;
        if (!L || (L.x < UDE + 40 && !L.scene && L.taleAlfa < 0.01)) return;
        var s = scenemaal(this);
        ctx.save();
        ctx.scale(s, s);
        this.tegnLaerer(ctx, this.tid);
        ctx.restore();
    };

    PH.laererUnder = function (px, py) {
        if (!this.laerer || !this.overLaerer) return false;
        var s = scenemaal(this);
        return !!this.overLaerer({ x: px / s, y: py / s });
    };

    PH.laererKlik = function (px, py) {
        if (!this.laererUnder(px, py)) return false;
        return this.klikLaerer();
    };

    /* Paaskeaegget: en hydron i kaffen. Er han allerede i gang med noget,
       siger han ikke mere. */
    PH.laererKaffeSur = function () {
        var L = this.laerer;
        if (!L || L.scene) return;
        var mig = this;
        var replik = D.KAFFE_SUR[this.kaffeNr % D.KAFFE_SUR.length];
        this.kaffeNr++;
        var pegKop = function () {
            var s = mig.laererLaerredSkala(), lay = mig.lay;
            return lay ? mig.pegVinkel(lay.kop.x / s, (lay.kop.y - 30) / s) : 0.5;
        };
        this.laererKoer("kaffeSur", [
            { tid: 0.3 },
            { udtryk: { vrede: 0.3, humoer: -0.3, roed: 0.1, skeptisk: 1, briller: 1 } },
            { gaa: function () { return mig.lay ? Math.max(150, mig.lay.kop.x / mig.laererLaerredSkala() - 190) : 600; } },
            { tid: 0.2 },
            { arm: pegKop, tid: 0.45 },
            { sig: replik, vis: replikTid(replik), tid: replikTid(replik) },
            { arm: HAENGER, tid: 0.35 },
            { udtryk: { vrede: 0, humoer: 0, roed: 0, skeptisk: 0, briller: 0 } },
            { taleFaerdig: true },
            { gaa: UDE }
        ], false);
    };
}());
