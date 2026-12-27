/* =====================================================================
   kemi.js - modellen for thiosulfat og syre (runde T24, 3. dec. 2026)

       S₂O₃²⁻(aq) + 2 H⁺(aq) → S(s) + SO₂(aq) + H₂O(l)      (som Kemibogen B1.2)

   Krydset forsvinder, naar [S₂O₃²⁻] er faldet med S_KRYDS = 2000 µM (der er
   dannet lige saa meget svovl). Det er det samme fald hver gang, saa
   reaktionshastigheden er v = 2,0 mM / Δt: 0,10 M 20,0 s 0,10 mM/s, 0,20 M 10,5 s
   0,19 mM/s, 0,40 M 5,5 s 0,36 mM/s (fra 27. dec. 2026; før 20, 10 og 5 s, se
   ORDEN). Bogens B1.2 har de samme tal
   (Niels 5. dec. 2026: "måske skal tallene også være lidt nemmere at regne
   med", og samme aften: mM i stedet for µM, "nu hvor vi faktisk har så store tal").

   Hastigheden (fra den gamle model.js, 24. sept. 2026):
       v = k · 0,10 M · ([S₂O₃²⁻] / 0,10 M)^ORDEN · [H⁺] / ([H⁺] + KS)
   ORDEN er 0,93, saa en fordobling af koncentrationen giver 1,9 gange saa stor
   hastighed: taet paa lineaert, men ikke praecis, som maalte tal (Niels 27. dec.
   2026). Kun en lille afhaengighed af syren, naar der er syre nok. k foelger Arrhenius med EA = 50 kJ/mol, saa tiderne er
   20,0, 10,2, 5,4 og 3,0 s ved 20, 30, 40 og 50 °C: ca. en fordobling pr. 10 °C,
   som bogens tommelfingerregel siger, men ikke praecis.

   Kun ca. 2 % af thiosulfatet (0,10 M) er brugt, naar krydset forsvinder, saa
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
        C_REF: 0.10,       /* M: ved den koncentration er k den samme som ved foerste orden */
        ORDEN: 0.93,       /* thiosulfat: 20,0, 10,5 og 5,5 s ved 0,10, 0,20 og 0,40 M */
        K_REF: 1.2e-3,     /* s⁻¹: 0,10 M og 0,10 M ved 20 °C giver 100 µM/s og 20 s */
        S_KRYDS: 2000,     /* µM, som [S₂O₃²⁻] er faldet med, naar krydset er vaek */
        V_REF: 50          /* mL i glasset */
    };

    /* En blanding af mL thiosulfat, syre og vand: koncentrationerne i glasset */
    K.blanding = function (vThio, vSyre, vVand) {
        var v = vThio + vSyre + vVand;
        return { vThio: vThio, vSyre: vSyre, vVand: vVand, v: v,
                 c: v > 0 ? K.C_THIO * vThio / v : 0, h: v > 0 ? K.C_SYRE * vSyre / v : 0 };
    };

    /* Arrhenius med EA = 50 kJ/mol: ca. 2 gange pr. 10 °C, men ikke præcis
       (1,97, 1,88 og 1,81). Niels 5. dec. 2026: tydeligt, at det er en grov tommelfingerregel */
    K.k = function (T) {
        return K.K_REF * Math.exp(-K.EA / K.R * (1 / (T + 273.15) - 1 / (K.T_REF + 273.15)));
    };

    /* Reaktionshastigheden i µM/s */
    K.v = function (c, h, T) {
        if (c <= 0 || h <= 0) return 0;
        return K.k(T === undefined ? K.T_REF : T) * K.C_REF * Math.pow(c / K.C_REF, K.ORDEN) * h / (h + K.KS) * 1e6;
    };

    /* Tiden, til krydset er vaek (s) */
    K.dt = function (c, h, T) {
        var v = K.v(c, h, T);
        return v > 0 ? K.S_KRYDS / v : Infinity;
    };

    /* Et tal med komma: (0.1, 2) -> "0,10" */
    K.k2 = function (v, n) { return (v < 0 ? "−" : "") + Math.abs(v).toFixed(n === undefined ? 1 : n).replace(".", ","); };
    /* Hastigheden fra en maalt tid i mM/s, afrundet til to decimaler (0,10, 0,19, 0,36 mM/s) */
    K.vFra = function (dt) { return Math.round(K.S_KRYDS / dt / 10) / 100; };

    NK.Kemi = K;
}());
