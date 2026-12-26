/* =====================================================================
   plan.js - Sikker vejledning i sc1.3

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    function gas(b, stof) {
        var x = NK.Stof.gasMl(b.g.glas.gasrum, stof);
        b.g.kar.tilstroem.forEach(function (t) { if (t.stof === stof) x += t.rest; });      /* den gas, der er paa vej */
        return x;
    }
    /* De syv blandinger, i mL dihydrogen. Den, vejledningen foreslaar foerst,
       er 40 : 20 */
    var RAEKKE = [40, 30, 20, 50, 10, 60, 0];
    function naeste(h, o) {
        var J = NK.MAALING.journal, rest = RAEKKE.filter(function (x) { return !J.post(x + ":" + (60 - x)); });
        /* Er glasset halvt fyldt, skal blandingen stadig kunne lade sig goere */
        return rest.concat(RAEKKE).filter(function (x) { return x > h - 0.5 && 60 - x > o - 0.5; })[0];
    }

    NK.FORSOEG = {
        id: "sc13",
        sikker: function (id, b, g, H) {
            if (id === "sluk") return H.klik(g.braender, L.sluk);
            /* Glasset kan knaekke ved det kraftigste knald: Kemichael stiller et nyt i karret */
            if (g.glas.knust) return H.vent(g.kar, L.nyt, L.led.nyt);
            var h = gas(b, "H2(g)"), o = gas(b, "O2(g)"), maal = naeste(h, o), x;
            if (g.glas.vedFlamme) return H.vent(g.glas, L.straks);
            /* Ogsaa en blanding, der er maalt, uden at den braendte (0 mL H2) */
            if (g.glas.iKar !== g.kar && (h + o < 59.5 || NK.MAALING.journal.post(Math.round(h) + ":" + Math.round(o)))) return H.par(g.glas, g.kar, { tekst: L.kar, led: L.led.kar });
            if (h + o > 59.5 || maal === undefined) return b.g.kar.tilstroem.length ? H.vent(g.glas, L.bobler) : H.par(g.glas, g.braender, { tekst: L.flamme, led: L.led.flamme });
            x = { klik: [{ gg: g.h2, tekst: L.h2 }, { gg: g.o2, tekst: L.o2 }] };
            if (h > maal - 5) x.klik.shift(); else if (o > 55 - maal) x.klik.pop();
            x.tekst = H.tekst(L.led.gas, { h: String(maal), o: String(60 - maal) });
            return x;
        }
    };
}());
