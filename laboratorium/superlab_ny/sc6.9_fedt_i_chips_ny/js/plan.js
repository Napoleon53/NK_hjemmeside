/* =====================================================================
   plan.js - Sikker vejledning i sc6.9

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    NK.FORSOEG = {
        id: "sc69",
        sikker: function (id, b, g, H) {
            var s = g.skaal, t = g.tragt, p;
            if (id === "afvej") {
                return H.vej(b, g.chips, { stof: "chips", min: 4.5, max: 5.5, skriv: 5, heri: L.chips }) ||
                    H.par(g.baad, g.morter, { tekst: L.haeld, led: L.led.haeld });
            }
            if (id === "knus") return H.par(g.pistil, g.morter, { tekst: L.knus });
            if (id === "overfoer") return H.par(g.morter, g.baeger, { tekst: L.over });
            if (id === "midl") return H.par(g.heptan, g.baeger, { tekst: L.heptan, led: L.led.heptan });
            if (id === "roer") {
                p = H.par(g.glasstav, g.baeger, { tekst: L.roer, led: L.led.roer });
                p.vis = g.baeger;       /* saa R og knappen virker */
                return p;
            }
            /* Skaalen er ikke toer: tilbage til pladen */
            if (id === "vejRest" && B.volumen(s) > 0.05) id = "inddamp";
            if (id === "vejTom") return H.par(s, g.vaegt, { tekst: L.vaegt });
            if (id === "filtrer" || (id === "inddamp" && (t.drypper || B.volumen(g.baeger) > 2))) {
                if (b.underFilter(g.fstativ) !== s) return H.par(s, g.fstativ, { tekst: L.under, led: L.led.under });
                return B.volumen(g.baeger) > 2 ? H.par(g.baeger, t, { tekst: L.filtrer, led: L.led.filtrer }) : H.vent(t, L.drypper, L.led.drypper);
            }
            if (id === "inddamp") {
                if (s.paa !== g.plade) return H.par(s, g.plade, { tekst: L.plade });
                return g.plade.taendt ? H.vent(s, L.inddamp) : H.klik(g.plade, L.taend);
            }
            if (g.plade.taendt) return H.klik(g.plade, L.sluk, 0, L.led.sluk);
            if (id === "vejRest") return b.forVarm(s) ? H.vent(s, L.koel, L.led.koel) : H.par(s, g.vaegt, { tekst: L.vaegt });
            return H.knap(NK.el("regnknap2").hidden ? "regnknap" : "regnknap2");
        }
    };
}());
