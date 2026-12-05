/* =====================================================================
   flere.js - én fane med flere scener (den samlede Ioner, 5. dec. 2026)

   Da Ioner og Ionernes navne blev samlet, skulle tre faner bruge en
   scene mere end deres egen: fane 1 ionens stoerrelse, fane 3 elevens
   liste og fane 4 spillet. I stedet for at skrive scenerne om faar
   fanen en SimFlere, der viser én scene ad gangen. Opgaven vaelger med
   feltet scene (fx { scene: "kugler" }); uden det bruges den foerste.

   Motoren og opgaverne taler med SimFlere, som om den var scenen selv:
   alt, SimFlere ikke selv har, sendes videre til den aktive scene (en
   Proxy), ogsaa felter som s.spm og s.her i opgavernes funktioner.
   Hver scene faar sit eget lag til HTML (plakaten med det periodiske
   system), og kun den aktive scenes lag kan ses.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var EGNE = { motor: 1, lag: 1 };

    function SimFlere(scener, std) {
        this.scener = scener;
        this.std = std;
        this.akt = scener[std];
        this.lagene = {};
        this.bordY = 372;
        var mig = this;
        return new Proxy(this, {
            get: function (t, k) {
                if (k in t) return t[k];
                var v = t.akt[k];
                return typeof v === "function" ? v.bind(t.akt) : v;
            },
            set: function (t, k, v) {
                if (EGNE[k]) {
                    t[k] = v;
                    if (k === "motor") Object.keys(t.scener).forEach(function (n) { t.scener[n].motor = v; });
                    return true;
                }
                if (k in t && !(k in t.akt)) { t[k] = v; return true; }
                t.akt[k] = v;
                return true;
            },
            has: function (t, k) { return k in t || k in t.akt; }
        });
        void mig;
    }
    var P = SimFlere.prototype;

    P.nulstil = function (nr, tal, o) {
        this.akt = this.scener[(o && o.scene) || this.std];
        this.visLag();
        this.akt.nulstil(nr, tal, o);
    };
    /* Hver scene faar sit eget lag i motorens HTML-lag */
    P.byg = function (lag) {
        var mig = this;
        Object.keys(this.scener).forEach(function (n) {
            var s = mig.scener[n];
            if (!s.byg) return;
            var d = document.createElement("div");
            d.style.position = "absolute"; d.style.left = "0"; d.style.top = "0"; d.style.width = "1200px"; d.style.height = "400px";
            d.style.pointerEvents = "none";
            lag.appendChild(d);
            mig.lagene[n] = d;
            s.byg(d);
        });
        this.visLag();
    };
    P.visLag = function () {
        var mig = this;
        Object.keys(this.lagene).forEach(function (n) { mig.lagene[n].style.display = mig.scener[n] === mig.akt ? "" : "none"; });
    };

    NK.SimFlere = SimFlere;
}());
