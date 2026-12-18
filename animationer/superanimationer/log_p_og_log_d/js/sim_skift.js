/* =====================================================================
   sim_skift.js - en fane med to opstillinger efter hinanden (18. dec. 2026)

   Animationen gik 18. dec. 2026 fra fire faner til tre. Fane 2 Log D og pH
   har baade de to skilletragte (opgave 1-2) og kurven (opgave 3-5), og
   fane 3 Tegn et lægemiddel har baade tavlen (opgave 1-4) og
   beregningen (udfordringen). Opgavemotoren kender kun én scene pr. fane,
   saa denne scene sender alt videre til den opstilling, opgaven hoerer til
   (R14: hoejst ét skift af opstilling pr. fane).

     new NK.SimSkift([{ navn: "tragte", sim: new NK.SimLogD(), antal: 2 },
                      { navn: "kurve", sim: new NK.SimKurve(), antal: 3 }], "kurve")

   Opgaverne i data.js faar deres egen opstilling som "sim" (D.paa), saa
   trinene er skrevet, som om opstillingen stod alene. Den opstilling, der
   ikke er i brug, er skjult: dens ark (sim.ark) og det, sim.vis(false)
   skjuler.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function Skift(dele, fri) {
        var mig = this, fra = 0;
        this.dele = dele;
        this.del = {};
        dele.forEach(function (d) {
            d.fra = fra;
            fra += d.antal;
            mig.del[d.navn] = d.sim;
        });
        this.friNavn = fri || dele[dele.length - 1].navn;
        this.aktiv = dele[0];
        this.bordY = this.aktiv.sim.bordY;
    }
    var P = Skift.prototype;

    P.delFor = function (nr) {
        for (var i = this.dele.length - 1; i >= 0; i--) if (nr >= this.dele[i].fra) return this.dele[i];
        return this.dele[0];
    };
    P.vaelg = function (d) {
        var mig = this;
        this.aktiv = d;
        this.bordY = d.sim.bordY;
        this.dele.forEach(function (x) {
            var paa = x === mig.aktiv;
            if (x.sim.ark && x.sim.ark.e) x.sim.ark.e.style.display = paa ? "" : "none";
            if (x.sim.vis) x.sim.vis(paa);
        });
    };

    P.byg = function (lag) {
        var mig = this;
        this.dele.forEach(function (d) {
            d.sim.motor = mig.motor;
            d.sim.lag = lag;
            if (d.sim.byg) d.sim.byg(lag);
        });
        this.vaelg(this.aktiv);
    };

    P.nulstil = function (nr) {
        var d = this.delFor(nr || 0);
        this.vaelg(d);
        d.sim.nulstil((nr || 0) - d.fra);
    };
    P.saetOp = function (nr) {
        var d = this.delFor(nr);
        this.vaelg(d);
        d.sim.saetOp(nr - d.fra);
    };
    P.friStart = function () {
        var mig = this, d = this.dele.filter(function (x) { return x.navn === mig.friNavn; })[0];
        this.vaelg(d);
        if (d.sim.friStart) d.sim.friStart();
    };

    P.iGang = function () { return this.aktiv.sim.iGang(); };
    P.opdater = function (dt) {
        var s = this.aktiv.sim;
        if (!s.motor) s.motor = this.motor;
        s.opdater(dt);
    };
    P.tegn = function (ctx, tid, over) { this.aktiv.sim.tegn(ctx, tid, over); };
    P.hvad = function (pt) { return this.aktiv.sim.hvad(pt); };
    P.sted = function (id) { return this.aktiv.sim.sted(id); };
    P.klik = function (id, pt) { return this.aktiv.sim.klik(id, pt); };
    P.traekkes = function (id) { var s = this.aktiv.sim; return !!s.traekkes && s.traekkes(id); };
    P.grib = function (id, pt) { this.aktiv.sim.grib(id, pt); };
    P.flyt = function (id, pt) { this.aktiv.sim.flyt(id, pt); };
    P.slip = function (id, pt) { this.aktiv.sim.slip(id, pt); };

    /* Arket hoerer til den opstilling, der er i brug (selvtesten maaler det) */
    Object.defineProperty(P, "ark", { get: function () { return this.aktiv.sim.ark; } });
    P.arkHTML = function () { var s = this.aktiv.sim; return s.arkHTML ? s.arkHTML() : ""; };

    NK.SimSkift = Skift;
}());
