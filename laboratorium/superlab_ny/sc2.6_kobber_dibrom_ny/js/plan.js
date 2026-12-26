/* =====================================================================
   plan.js - Sikker vejledning i sc2.6

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    var GLAS = ["glas1", "glas2"];
    function mM(c, n) { return c.indhold ? NK.Stof.konc(c.indhold, n) : 0; }

    NK.FORSOEG = {
        id: "sc26",
        sikker: function (id, b, g, H) {
            var c;
            if (id === "kobber") return H.par(g.kobber, g.kolbe, { tekst: L.kobber });
            if (id === "brom") return H.par(g.bromflaske, g.kolbe, { tekst: L.brom });
            if (id === "prop") return H.par(g.prop, g.kolbe, { tekst: L.prop });
            if (id === "reageret") return b.proppet(g.kolbe) ? H.ryst(g.kolbe, L.ryst) : H.par(g.prop, g.kolbe, { tekst: L.prop });
            if (id === "fordelt") {
                c = H.foerste(b, GLAS, function (x) { return !(mM(x, "Br-") > 8); });
                return H.propAf(b, g.kolbe) || (c ? H.par(g.kolbe, c, { tekst: L.fordel, led: L.led.fordel }) : null);
            }
            /* Ammoniakken i det ene glas, soelvnitratet i det andet */
            var med = H.foerste(b, GLAS, function (x) { return mM(x, "Cu(NH3)42+") > 1 || mM(x, "NH3") > 1; });
            if (id === "nh3") {
                c = med || H.foerste(b, GLAS, function (x) { return B.volumen(x) > 1; });
                return c && H.par(g.nh3, c, { tekst: L.nh3 });
            }
            if (id === "agno3") {
                c = H.foerste(b, GLAS, function (x) { return x !== med; });
                return c && H.par(g.ag, c, { tekst: L.ag });
            }
            c = H.foerste(b, GLAS.concat("kolbe"), function (x) { return !B.tom(x); });
            return c && (H.propAf(b, c) || H.toem(b, c));
        }
    };
}());
