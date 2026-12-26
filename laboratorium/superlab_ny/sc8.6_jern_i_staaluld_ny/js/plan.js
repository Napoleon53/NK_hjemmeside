/* =====================================================================
   plan.js - Sikker vejledning i sc8.6

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    var M = NK.MAALING;

    NK.FORSOEG = {
        id: "sc86",
        sikker: function (id, b, g, H) {
            var bu = g.buret, V = B.volumen(bu);
            if (id === "afvej") {
                return H.vej(b, g.staaluld, { stof: "staaluld", min: 0.08, max: 0.12, skriv: 0.1, heri: L.staaluld }) ||
                    H.par(g.baad, g.kolbe, { tekst: L.haeld, led: L.led.haeld });
            }
            if (id === "syre") return H.par(g.svovlsyre, g.kolbe, { tekst: L.syre, led: L.led.syre });
            if (id === "oploes") {
                if (g.kolbe.paa !== g.plade) return H.par(g.kolbe, g.plade, { tekst: L.plade });
                return g.plade.taendt ? H.vent(g.kolbe, L.oploes) : H.klik(g.plade, L.taend);
            }
            if (g.plade.taendt) return H.klik(g.plade, L.sluk, 0, L.led.sluk);
            if (id === "fyld") return H.par(g.kmno4, bu, { tekst: L.fyld });
            if (id === "nul") return V < 1 ? H.par(g.kmno4, bu, { tekst: L.fyld }) : { hane: true, hanetekst: L.hane, haneAaben: L.nul, vis: bu };
            if (id === "start" || id === "slut") return bu.taendt ? { hane: true, haneAaben: L.luk } : H.knap("aflaesknap");
            if (id === "under") return H.par(g.kolbe, bu, { tekst: L.under, peg: g.affald });
            if (id === "titrer") {
                if (b.underBuret(bu) !== g.kolbe) return H.par(g.kolbe, bu, { tekst: L.under });
                if (V < 0.05) return H.par(g.kmno4, bu, { tekst: L.fyld });
                return { hane: true, hanetekst: L.titrer, haneAaben: L.titrerLuk, vis: g.kolbe, fri: [{ tag: g.kolbe, maal: bu }] };
            }
            return H.knap(NK.el("regnknap2").hidden ? "regnknap" : "regnknap2");
        },
        /* Farven i kolben under titreringen (farveskala.js) */
        skala: {
            maal: 1,
            proever: [{ mM: {} }, { mM: { "MnO4-": 0.09 } }, { mM: { "MnO4-": 0.6 } }],
            trin: function (id) { return id === "titrer"; },
            nu: function (b) {
                var k = b.g.kolbe, c = k.indhold ? NK.Stof.konc(k.indhold, "MnO4-") : 0;
                return b.underBuret(b.g.buret) !== k ? null : c < 0.008 ? 0 : c < 0.15 ? 1 : 2;
            }
        }
    };
}());
