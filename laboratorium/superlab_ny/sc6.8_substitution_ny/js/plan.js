/* =====================================================================
   plan.js - Sikker vejledning i sc6.8

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    var GLAS = ["glas1", "glas2"], PROPPER = ["prop1", "prop2"];
    function lag2(x) { return !!x.fase2 && x.fase2.V > 0.5; }
    function maalt(x) { var o = NK.SERIE.OEJEBLIKKE.ph; return !!o && !!o[x.navn]; }

    NK.FORSOEG = {
        id: "sc68",
        sikker: function (id, b, g, H) {
            var c, x, L1 = g.lampe.glas && g.lampe.glas[0];
            if (id === "brom") {
                c = H.foerste(b, GLAS, function (y) { return B.volumen(y) < 2; });
                return c && H.par(g.bromflaske, c, { tekst: L.brom });
            }
            if (id === "hexan") {
                c = H.foerste(b, GLAS, function (y) { return !lag2(y); });
                return c && H.par(g.hexanflaske, c, { tekst: L.hexan });
            }
            if (id === "ryst") {
                c = H.foerste(b, GLAS, function (y) { return !b.proppet(y); });
                x = PROPPER.map(function (n) { return g[n]; }).filter(function (p) { return !p.i; })[0];
                if (c && x) return H.par(x, c, { tekst: L.prop });
                c = H.foerste(b, GLAS, function (y) { return !lag2(y) || NK.Stof.konc(y.fase2, "Br2") < 4; });
                return c && H.ryst(c, H.tekst(L.ryst, { glas: c.titel }));
            }
            if (id === "lys") return !L1 ? H.par(g.glas1, g.lampe, { tekst: L.lampe }) : g.lampe.taendt ? null : H.klik(g.lampe, L.taend);
            if (id === "moerke") {
                c = H.foerste(b, GLAS, function (y) { return y !== L1; });
                return H.par(g.folie, c, { tekst: L.folie });
            }
            if (id === "reageret") {
                if (!L1) return H.par(H.foerste(b, GLAS, function (y) { return !y.folie; }) || g.glas1, g.lampe, { tekst: L.lampe });
                return g.lampe.taendt ? H.vent(L1, L.vent) : H.klik(g.lampe, L.taend);
            }
            if (g.lampe.taendt) return H.klik(g.lampe, L.sluk);
            if (id === "paavis") {
                c = H.foerste(b, GLAS, function (y) { return !(NK.Stof.konc(y.indhold, "NO3-") > 1.4); });
                if (!c) return null;
                if (c.folie) return H.par(g.folie, c, { tekst: L.folieAf, led: L.led.folieAf });
                return H.propAf(b, c) || (maalt(c) ? H.par(g.ag, c, { tekst: L.ag, led: L.led.ag }) : H.par(g.phmeter, c, { tekst: L.ph, led: L.led.ph }));
            }
            c = H.foerste(b, GLAS, function (y) { return !B.tom(y); });
            if (!c) return null;
            if (c.folie) return H.par(g.folie, c, { tekst: L.folieAf, led: L.led.folieAf });
            return H.propAf(b, c) || H.toem(b, c);
        }
    };
}());
