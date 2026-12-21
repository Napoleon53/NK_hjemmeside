/* =====================================================================
   laerer.js - Kemichael ved regnebordet

   Selve figuren (gang, arm, ansigt, tale, kaffen og klik paa ham) staar
   i ../../v2/kemichael/kemichael.js, som er faelles og ikke rettes her.
   Den er bygget til et fast tegnebord paa 1000 x 600 enheder. Denne
   animation har intet fast tegnebord, saa laereren tegnes skaleret efter
   laerredets hoejde, som i sc7.2 (skala 0,92, gulvet ved laerredets bund,
   saa benene ikke bliver lange).

   De tre faner er af samme slags (SimRegn), saa han kobles paa én gang.
   Replikkerne staar i D.ROS[p] og D.AEG_42.

   Scener (praesentationen er taget ud ved den lette gennemgang 18. dec.
   2026, R25):
     faerdig ros efter fem opgaver paa en fane (én gang pr. browser)
     aeg     lommeregneren gav 42 (én gang pr. besoeg)
   Han gaar foran tavlen og tegnes derfor paa sit eget laerred oeverst
   (tegnOver i js/sim_regn.js, 19. dec. 2026).

   NB: K.paa laegger selv metoder som laererSig og laererKoer paa
   prototypen. Egne metoder hedder derfor noget andet (laererRos,
   laererAeg).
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

    var P = NK.SimRegn.prototype;

    K.paa(P, {
        fredet: ["faerdig"],
        kaffeX: function () {
            var lay = this.lay;
            return lay ? lay.kop.x / this.laererLaerredSkala() + 150 : 300;
        },
        kaffeArm: function () {
            var lay = this.lay, s = this.laererLaerredSkala();
            return lay ? this.pegVinkel(lay.kop.x / s, (lay.kop.y - 24) / s) : -0.5;
        }
    });

    P.aendret = function () {};

    P.laererLaerredSkala = function () {
        return NK.klamp(this.L.h / 600 * 0.92, 0.45, 1.25);
    };

    P.laererTegnOver = function (ctx) {
        var L = this.laerer;
        if (!L || (L.x < UDE + 40 && !L.scene && L.taleAlfa < 0.01)) return;
        var s = scenemaal(this);
        ctx.save();
        ctx.scale(s, s);
        this.tegnLaerer(ctx, this.tid);
        ctx.restore();
    };

    P.laererUnder = function (px, py) {
        if (!this.laerer || !this.overLaerer) return false;
        var s = scenemaal(this);
        return !!this.overLaerer({ x: px / s, y: py / s });
    };

    P.laererKlik = function (px, py) {
        if (!this.laererUnder(px, py)) return false;
        return this.klikLaerer();
    };

    P.laererPladsPx = function () {
        return this.lay ? Math.max(90, this.lay.kop.x + 70) : 150;
    };

    /* Han staar ved koppen som foer */
    P.laererPlads = function () {
        return Math.max(150, this.laererPladsPx() / this.laererLaerredSkala());
    };

    /* ----- Ros og bemaerkninger ---------------------------------------------------- */
    P.laererRos = function (replik) {
        if (!this.laerer || this.laerer.scene) return;
        this.laererKoer("faerdig", [
            { udtryk: { vrede: 0, humoer: 0.8, roed: 0, skeptisk: 0, briller: 0 } },
            { gaa: this.laererPlads },
            { tid: 0.3 },
            { arm: 0.3, tid: 0.5 },
            { sig: replik, vis: replikTid(replik), tid: replikTid(replik),
              hver: function (t) { this.laerer.nik = Math.sin(t * Math.PI * 3) * 4; } },
            { kald: function () { this.laerer.nik = 0; } },
            { arm: HAENGER, tid: 0.4 }
        ].concat(K.ros(), [
            { taleFaerdig: true },
            { gaa: UDE }
        ]), false);
    };

    /* Paaskeaegget: 42 paa lommeregneren. Én gang pr. besoeg. */
    P.laererAeg = function (replik) {
        if (!this.laerer || this.laerer.scene || NK.aeg42Vist) return;
        NK.aeg42Vist = true;
        this.laererKoer("aeg", [
            { udtryk: { vrede: 0, humoer: -0.2, roed: 0, skeptisk: 1, briller: 1 } },
            { gaa: this.laererPlads },
            { tid: 0.3 },
            { sig: replik, vis: replikTid(replik), tid: replikTid(replik) },
            { udtryk: { skeptisk: 0, briller: 0 } },
            { taleFaerdig: true },
            { gaa: UDE }
        ], false);
    };
}());
