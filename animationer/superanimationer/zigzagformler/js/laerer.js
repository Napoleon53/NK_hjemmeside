/* =====================================================================
   laerer.js - Kemichael ved tavlen paa alle tre faner

   Selve figuren (gang, arm, ansigt, tale, kaffen og klik paa ham) staar
   i ../../v2/kemichael/kemichael.js, som er faelles og ikke rettes her.
   Den er bygget til et fast tegnebord paa 1000 x 600 enheder. Denne
   animation har intet fast tegnebord, saa laereren tegnes skaleret efter
   laerredets hoejde, som i sc5.1 og sc5.2: skala 0,92 og gulvet ved
   laerredets bund (NK.Scene.GULV), saa benene ikke bliver lange.

   Hver fane (NK.Fane i opgavefane.js) har this.tid, this.L og this.lay.
   Kaffekoppen er skjult som i de andre superanimationer
   (../kemichael/superanimation.js).

   Scener (praesentationen er taget ud ved den lette gennemgang
   12. dec. 2026; resten er som foer):
     faerdig   en hel fane er klaret (D.ROS): naar fanens sidste
               klistermaerke er laast op. Det er de eneste gange, han kommer
               ind af sig selv (brugerens regel 4. nov. 2026).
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

    function kaffeValg() {
        return {
            kaffeX: function () {
                var lay = this.lay;
                return lay ? lay.kop.x / this.laererLaerredSkala() - 150 : 700;
            },
            kaffeArm: function () {
                var lay = this.lay, s = this.laererLaerredSkala();
                return lay ? this.pegVinkel(lay.kop.x / s, (lay.kop.y - 24) / s) : 2;
            }
        };
    }

    function replikTid(tekst) { return K.taleTid(tekst) + 0.4; }

    function rosTrin(sim, replik) {
        return [
            { udtryk: { vrede: 0, humoer: 0.8, roed: 0, skeptisk: 0, briller: 0 } },
            { gaa: function () { return sim.laererPlads(); } },
            { tid: 0.3 },
            { arm: 0.3, tid: 0.5 },
            { sig: replik, vis: replikTid(replik), tid: replikTid(replik),
              hver: function (t) { this.laerer.nik = Math.sin(t * Math.PI * 3) * 4; } },
            { kald: function () { this.laerer.nik = 0; } },
            { arm: HAENGER, tid: 0.4 }
        ].concat(K.ros(), [
            { taleFaerdig: true },
            { gaa: UDE }
        ]);
    }

    /* Er alle fanens klistermaerker laast op? Fanen kendes paa quizzens
       forstavelse: zz (Zigzag), nv (Navne) eller is (Isomerer). */
    function faneKlaret(pre) {
        var liste = NK.Skuffe.ALLE.filter(function (k) { return k.quiz.indexOf(pre + "-") === 0; });
        return liste.length > 0 && liste.every(function (k) { return NK.Skuffe.aaben(k.navn); });
    }

    function kobl(P) {
        var v = kaffeValg();
        v.fredet = ["faerdig"];
        K.paa(P, v);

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

        /* Han staar ved tavlens venstre kant, aldrig halvt uden for billedet */
        P.laererPladsPx = function () {
            return this.lay ? Math.max(90, this.lay.tavle.x + 80) : 150;
        };

        P.laererPlads = function () {
            return Math.max(150, this.laererPladsPx() / this.laererLaerredSkala());
        };

        /* En hel fane er klaret */
        P.laererFaerdig = function (replik) {
            if (!this.laerer || !replik) return;
            this.laererKoer("faerdig", rosTrin(this, replik), false);
        };

        /* Kaldes fra klaret i opgavefane.js, naar en quiz har givet et nyt
           klistermaerke. Han kommer kun, naar det var fanens sidste. */
        P.laererFaneKlaret = function (quiz) {
            var pre = String(quiz).split("-")[0];
            if (faneKlaret(pre)) this.laererFaerdig(D.ROS[pre]);
        };
    }

    /* ----- Fane 1: zigzag ---------------------------------------------------- */
    kobl(NK.SimZigzag.prototype);

    /* ----- Fane 2: navne ----------------------------------------------------- */
    kobl(NK.SimNavne.prototype);

    /* ----- Fane 3: isomerer -------------------------------------------------- */
    kobl(NK.SimIsomerer.prototype);
}());
