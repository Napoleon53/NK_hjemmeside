/* =====================================================================
   fig_sammenstoed.js - figuren til B1.2 Koncentration og sammenstød

   Hastighedsudtrykket for thiosulfat, v = k · [S₂O₃²⁻], som i afsnittet.
   k staar lysegraa, til pladsen er loest. Til 27. dec. 2026 var det den
   generelle formel med [A], [B] og eksponenterne x og y; reaktionsordenen
   hoerer nu kun til A-bogen (Niels).
   Vinduerne med sammenstoed (bogens sammenstoed-koncentration) og fagordet
   sammenstoedsmodel er taget ud paa brugerens oenske 1. nov. 2026 ("Fjern
   hele delen med sammenstødsmodel"); se NK.UDELADT i data.js.
   To fagord i ét lag.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var KV = NK.KV;
    var F = KV.F;

    var K = { x: 260, y: 70, b: 480, h: 240 };              /* kortet med formlen */

    /* Formlen: stykkerne placeres efter deres bredde, saa k kan tegnes for sig */
    var FS = 56, FY = K.y + 140, STOF = "[S₂O₃²⁻]";
    var W = function (s) { return NK.tekstBredde(s, FS, 400); };
    var FP = null;
    function formel() {
        var bv = W("v = "), bk = W("k"), x0 = K.x + K.b / 2 - (bv + bk + W(" · " + STOF)) / 2;
        return { v: x0, k: x0 + bv, S: x0 + bv + bk + W(" "), bk: bk };
    }

    NK.FIGURER.sammenstoed = {
        vb: [1000, 360],
        lag: [
            { navn: "Hastighedsudtrykket", pladser: ["hastighedsudtryk", "hastighedskonstant"],
              ros: "Hastighedsudtrykket viser, hvordan reaktionshastigheden afhænger af koncentrationen. Det kan kun findes ved forsøg." }
        ],
        pladser: [
            { id: "hastighedsudtryk", ord: ["hastighedsudtryk"], x: K.x + K.b / 2, y: K.y, maal: [K.x + K.b / 2, K.y], titel: true, dele: ["formel"],
              omr: [{ r: [K.x - 5, K.y - 5, K.b + 10, K.h + 10, 18], tom: true }],
              fejl: { hastighedskonstant: "<b>hastighedskonstant</b> er kun tallet k. Overskriften gælder hele formlen." } },
            { id: "hastighedskonstant", ord: ["hastighedskonstant"], x: 135, y: 262, maal: [0, 0], dele: ["k"],
              omr: [], fejl: { hastighedsudtryk: "<b>hastighedsudtryk</b> er hele formlen. Pladsen peger kun på tallet k." } }
        ],

        tegn: function (api) {
            KV.defs();
            /* Formlens stykker kan foerst maales nu, hvor siden er indlaest */
            FP = formel();
            var pk = this.pladser.filter(function (p) { return p.id === "hastighedskonstant"; })[0];
            var kx = FP.k + FP.bk / 2, ky = FY - FS * 0.34;
            pk.omr = [{ c: [kx, ky, 30] }];
            pk.maal = [kx - 23, ky + 19];

            api.del("formel", {
                lag: 0,
                fuld: function (g) {
                    KV.kort(g, K.x, K.y, K.b, K.h);
                    var gg = SV.g(g), lys = "#a3adb6";
                    var o = { "font-size": FS, "text-anchor": "start", fill: F.blaek };
                    SV.tekst(gg, FP.v, FY, "v =", Object.assign({}, o, { "font-style": "italic" }));
                    SV.tekst(gg, FP.k, FY, "k", Object.assign({}, o, { "font-style": "italic", fill: lys }));
                    SV.tekst(gg, FP.S, FY, "· " + STOF, o);
                    KV.tekst(g, K.x + K.b / 2, FY + 60, "S₂O₃²⁻ er thiosulfat.", { fs: 15, farve: F.daempet });
                    return { g: gg };
                },
                byg: function (g, r, an) { an.pop(r.g, 100, 500); }
            });

            api.del("k", {
                lag: 0,
                fuld: function (g) {
                    var t = SV.tekst(g, FP.k, FY, "k", { "font-size": FS, "text-anchor": "start", "font-style": "italic", "font-weight": 700, fill: F.accent });
                    return { t: t };
                },
                byg: function (g, r, an) { an.pop(r.t, 0, 450); }
            });
        }
    };
}());
