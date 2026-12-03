/* =====================================================================
   kemi.js - modellen for thiosulfat og syre (runde T24, 3. dec. 2026)

       S₂O₃²⁻(aq) + 2 H⁺(aq) → S(s) + SO₂(aq) + H₂O(l)      (som Kemibogen B1.2)

   Krydset forsvinder, naar der er dannet S_KRYDS = 1500 µM svovl i 50 mL.
   Det er den samme maengde hver gang, saa reaktionshastigheden er
   v = 1500 µM / Δt (bogens tabel: 0,10 M 20 s 75 µM/s, 0,20 M 10 s
   150 µM/s, 0,40 M 5 s 300 µM/s).

   Hastigheden (fra den gamle model.js, 24. sept. 2026):
       v = k · [S₂O₃²⁻] · [H⁺] / ([H⁺] + KS)
   Foerste orden i thiosulfat og kun en lille afhaengighed af syren, naar
   der er syre nok. k foelger Arrhenius med EA = 50 kJ/mol, saa hastigheden
   omtrent fordobles pr. 10 °C (× 1,97 fra 20 til 30 °C).

   Kun ca. 1 % af thiosulfatet er brugt, naar krydset forsvinder, saa
   hastigheden regnes konstant: svovlet er v · t. Forenklingerne staar i
   README'en.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = {
        C_THIO: 0.50,      /* M, Na₂S₂O₃ i flasken */
        C_SYRE: 1.0,       /* M, HCl i flasken */
        KS: 0.02,          /* M */
        EA: 50000,         /* J/mol */
        R: 8.314,
        T_REF: 20,         /* °C */
        K_REF: 9.0e-4,     /* s⁻¹: 0,10 M og 0,10 M ved 20 °C giver 75 µM/s og 20 s */
        S_KRYDS: 1500,     /* µM svovl, naar krydset er vaek */
        V_REF: 50          /* mL i glasset */
    };

    /* En blanding af mL thiosulfat, syre og vand: koncentrationerne i glasset */
    K.blanding = function (vThio, vSyre, vVand) {
        var v = vThio + vSyre + vVand;
        return { vThio: vThio, vSyre: vSyre, vVand: vVand, v: v,
                 c: v > 0 ? K.C_THIO * vThio / v : 0, h: v > 0 ? K.C_SYRE * vSyre / v : 0 };
    };

    K.k = function (T) {
        return K.K_REF * Math.exp(-K.EA / K.R * (1 / (T + 273.15) - 1 / (K.T_REF + 273.15)));
    };

    /* Reaktionshastigheden i µM/s */
    K.v = function (c, h, T) {
        if (c <= 0 || h <= 0) return 0;
        return K.k(T === undefined ? K.T_REF : T) * c * h / (h + K.KS) * 1e6;
    };

    /* Tiden, til krydset er vaek (s) */
    K.dt = function (c, h, T) {
        var v = K.v(c, h, T);
        return v > 0 ? K.S_KRYDS / v : Infinity;
    };

    /* Et tal med komma: (0.1, 2) -> "0,10" */
    K.k2 = function (v, n) { return (v < 0 ? "−" : "") + Math.abs(v).toFixed(n === undefined ? 1 : n).replace(".", ","); };
    /* Hastigheden fra en maalt tid, afrundet som i bogen (75, 150, 300 µM/s) */
    K.vFra = function (dt) { return Math.round(K.S_KRYDS / dt); };

    NK.Kemi = K;
}());
