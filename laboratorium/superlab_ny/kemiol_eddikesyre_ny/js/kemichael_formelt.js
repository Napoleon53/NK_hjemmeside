/* =====================================================================
   kemichael_formelt.js - Kemichael, som bogen taler

   Hans scener (tørre op, skifte et glas) er motorens. Her faar de højst
   én formel linje hver, foerste gang og derefter hver tredje, og han
   har intet baggrundsliv. Indlaeses efter laerer.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, P = NK.Bord.prototype, T = NK.TEKST;
    var koer = P.laererKoer, somBesked = P.laererSomBesked, antal = {};

    /* Linjen til en scene, eller null, naar han tier */
    function linje(navn) {
        antal[navn] = (antal[navn] || 0) + 1;
        if ((antal[navn] - 1) % 3) return null;
        return T.formelt[navn] || null;
    }
    P.laererKoer = function (navn, trin, blokerer) {
        if (navn === "replik") return koer.call(this, navn, trin, blokerer);
        var sagt = linje(navn), ny = [];
        trin.forEach(function (t) {
            if (!t.sig) { ny.push(t); return; }
            if (!sagt) return;
            ny.push({ sig: sagt, vis: 1.6 + sagt.length * 0.055, tid: Math.min(3, t.tid || 1) });
            sagt = null;
        });
        return koer.call(this, navn, ny, blokerer);
    };
    P.laererSomBesked = function (linjer, scene) {
        if (!scene || scene === "replik") return somBesked.call(this, linjer, scene);
        var sagt = linje(scene);
        return sagt ? somBesked.call(this, sagt, scene) : false;
    };
    P.laererBaggrundsliv = function () { };
    P.klikLaerer = function () {
        var L = this.laerer;
        if (!L || L.x < -100 || L.taleUr > 0) return false;
        this.laererSig(T["sig-klik"][0], 4, true);
        return true;
    };
    NK.KemichaelFormelt = { nulstil: function () { antal = {}; } };
}());
