/* =====================================================================
   plan.js - Sikker vejledning i sb2.4

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    var GLAS = ["glas1", "glas2", "glas3", "glas4", "glas5", "glas6", "glas7"], V = B.volumen;

    NK.FORSOEG = {
        id: "sb24",
        sikker: function (id, b, g, H) {
            var c;
            if (id === "fyld") {
                c = H.foerste(b, GLAS, function (x) { return !(V(x) > 2.5); });
                return c && H.par(g.kolbe, c, { tekst: L.fyld });
            }
            if (id === "glas1") return H.par(g.pulver_fe, g.glas1, { tekst: L.fe });
            if (id === "glas2") return H.par(g.pulver_asc, g.glas2, { tekst: L.asc });
            if (id === "glas3") return H.par(g.pulver_kscn, g.glas3, { tekst: L.kscn });
            if (id === "glas4") return H.par(g.ag, g.glas4, { tekst: L.ag });
            if (id === "varme") {
                if (g.glas5.paa !== g.vandbad) return H.par(g.glas5, g.vandbad, { tekst: L.vandbad });
                if (!g.plade.taendt) return H.klik(g.plade, L.taend);
                c = H.vent(g.glas5, L.varme);
                c.fri = [{ tag: g.termometer, maal: g.vandbad }, { tag: g.termometer, maal: g.glas5 }];
                return c;
            }
            if (id === "kulde") return g.glas6.paa !== g.isbad ? H.par(g.glas6, g.isbad, { tekst: L.isbad }) : H.vent(g.glas6, L.kulde);
            if (id === "billede") return H.knap("billedknap");
            if (id === "ryd") {
                c = H.foerste(b, GLAS, function (x) { return !B.tom(x); });
                return c && H.toem(b, c);
            }
            /* Del 2: baegerglas 1 og 2 er par 1, 3 og 4 er par 2 */
            if (id === "farve") {
                c = H.foerste(b, ["baeger1", "baeger2"], function (x) { return !(V(x) > 1); });
                if (c) return H.par(g.fl_farve, c, { tekst: L.farve, led: L.led.farve });
                c = H.foerste(b, ["baeger1", "baeger2"], function (x) { return V(x) < 39; });
                return c && H.par(g.vand, c, { tekst: L.vand40, mL: 40, led: L.led.vand40 });
            }
            if (id === "lv") {
                c = H.foerste(b, ["baeger3", "baeger4"], function (x) { return !(V(x) > 1); });
                return c && H.par(g.kolbe, c, { tekst: L.stam });
            }
            if (id === "vand") {
                c = [["baeger2", "baeger1"], ["baeger4", "baeger3"]].filter(function (p) { return V(g[p[0]]) < 1.8 * V(g[p[1]]); })[0];
                return c ? H.par(g.vand, g[c[0]], { tekst: L.fortynd, mL: Math.round(2 * V(g[c[1]])), led: H.tekst(L.led.fortynd, { glas: g[c[0]].titel }) }) : null;
            }
            return H.knap("ovenfraknap");
        }
    };
}());
