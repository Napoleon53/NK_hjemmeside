/* =====================================================================
   plan.js - Sikker vejledning i sc2.7

   Hvad maa tages lige nu, og hvor skal det hen? Planen laeses af det, der
   STAAR paa bordet (../../kemiol_faelles/js/sikker.js), og ordene staar i
   js/tekst.js (vejled).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    NK.vejledtekst();
    var L = NK.TEKST.vejled;

    var M = NK.MAALING, PB = "Pb(NO3)2(s)", KI = "KI(s)";
    /* Saltet afvejes og haeldes i. masse er det, der foreslaas */
    function salt(b, H, flaske, stof, masse, heri) {
        return H.vej(b, flaske, { stof: stof, min: masse - 0.01, max: masse + 0.01, skriv: masse, heri: heri }) ||
            H.par(b.g.baad, b.g.baeger, { tekst: L.haeld, led: L.led.haeld });
    }
    function taend(b, H, til) {
        var pl = b.g.plade;
        if (!!pl.taendt !== til) return H.klik(pl, til ? L.varme : L.varmeSluk, 0.28, til ? L.led.varme : L.led.sluk);
        if (!!pl.omroerer !== til) return H.klik(pl, til ? L.roer : L.roerSluk, 0.72, til ? L.led.varme : L.led.sluk);
        return null;
    }

    NK.FORSOEG = {
        id: "sc27",
        sikker: function (id, b, g, H) {
            var gg = g.baeger, mg = g.maaleglas, mangler = 100 - B.volumen(gg), n = M.journal.antal();
            if (id === "vand") {
                if (B.volumen(mg) > Math.min(95, mangler - 1)) return H.par(mg, gg, { tekst: L.haeldVand, led: L.led.haeldVand });
                return H.par(mg, g.hane, { tekst: L.hane, mL: Math.ceil(mangler), led: L.led.hane });
            }
            if (id === "affald") {
                if (b.forVarm(gg)) return taend(b, H, false) || H.vent(gg, L.koel, L.led.koel);
                return H.toem(b, gg);
            }
            /* Et salt ad gangen: foerst Pb(NO3)2 og saa samme masse KI */
            if (M.ventKI) return salt(b, H, g.ki, KI, M.sidstePb, L.ki);
            if (id === "pb" || M.noteret[M.signatur(gg)]) return salt(b, H, g.pb, PB, n ? M.AFVEJ.senere : M.AFVEJ.foerste, L.pb);
            if (g.termometer.i !== gg) return H.par(g.termometer, gg, { tekst: L.termometer, led: L.led.termometer });
            if (M.klar(gg)) M.klarFor = M.signatur(gg);
            if (M.klarFor !== M.signatur(gg)) return taend(b, H, true) || H.vent(gg, L.oploes, L.led.oploes);
            return taend(b, H, false) || (M.kan(b).ok ? H.knap("maaleknap", L.led.noter) : H.vent(gg, L.krystaller, L.led.krystaller));
        }
    };
}());
