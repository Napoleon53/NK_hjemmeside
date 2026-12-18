/* =====================================================================
   fig_fehling.js - figuren til B7.4 Fehlings test

   Lavet om 18. dec. 2026 efter bogens B7.4, hvor Fehling I og Fehling II
   ikke er fagord længere, og figuren viser fire stoffer.
   Øverst de to opløsninger, der blandes lige før testen: et blåt glas med
   kobber(II)sulfat og et farveløst med natriumhydroxid og tartrat. En pil
   fører til den dybblå blanding, og Fehlings væske er titlen paa kortet.
   Glassene er bogens tegnede reagensglas (ag-glas-cu2, -farveloes og
   -fehling-blaa i Kemibogen/vaerktoej/fotos/loeft17).
   Forneden bogens foto b7-fehling-glas-fire-stoffer.jpg med fire numre og
   en tabel som i bogens figur: propan-1-ol, propanon, propanal og
   benzaldehyd. Stofklassen fra B4 (alkohol, keton, aldehyd og aromatisk)
   er pladsen i hver række; bogens "(alkohol)" osv. er taget af.
   Ét fagord og fire ord fra B4 i to lag.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var ORG = NK.ORG;
    var KH = NK.KH;
    var F = KH.F;

    var KB = 232, KHH = 226;
    var K1 = { x: 24, y: 24, b: KB, h: KHH }, K2 = { x: 302, y: 24, b: KB, h: KHH }, K3 = { x: 704, y: 24, b: 262, h: KHH };
    var PIL = { x1: K2.x + KB + 20, x2: K3.x - 20, y: 24 + 92 };
    var GLAS_H = 132, GLAS_Y = 44;

    /* Fotoet med de fire glas og tabellen ved siden af */
    var KF = { x: 12, y: 276, b: 966, h: 306 };
    var FOTO = { x: 28, y: 292, h: 274 };
    FOTO.b = FOTO.h * 900 / 536;
    var GLAS_X = [0.134, 0.381, 0.628, 0.872].map(function (t) { return FOTO.x + FOTO.b * t; });
    var TX = FOTO.x + FOTO.b + 30, SLOT_X = 872;
    var RAEKKE = [334, 400, 466, 532];
    var STOF = [
        { id: "alkohol", navn: "propan-1-ol", res: "stadig blå", pos: false },
        { id: "keton", navn: "propanon", res: "stadig blå", pos: false },
        { id: "aldehyd", navn: "propanal", res: "rødt bundfald", pos: true },
        { id: "aromatisk", navn: "benzaldehyd", res: "stadig blå", pos: false }
    ];

    var FEJL = {
        alkohol: {
            keton: "<b>keton</b> har C=O inde i kæden, og navnet ender på -on. Propan-1-ol har en OH-gruppe og ender på -ol.",
            aldehyd: "<b>aldehyd</b> ender på -al og giver rødt bundfald. Propan-1-ol ender på -ol, og glasset er stadig blåt.",
            aromatisk: "<b>aromatisk</b> siges om et stof med en benzenring. Propan-1-ol har ingen benzenring.",
            "Fehlings væske": "<b>Fehlings væske</b> er den dybblå blanding. Pladsen spørger, hvilken slags stof propan-1-ol er."
        },
        keton: {
            alkohol: "<b>alkohol</b> har en OH-gruppe, og navnet ender på -ol. Propanon ender på -on.",
            aldehyd: "<b>aldehyd</b> ender på -al og giver rødt bundfald. Propanon ender på -on, og glasset er stadig blåt.",
            aromatisk: "<b>aromatisk</b> siges om et stof med en benzenring. Propanon har ingen benzenring.",
            "Fehlings væske": "<b>Fehlings væske</b> er den dybblå blanding. Pladsen spørger, hvilken slags stof propanon er."
        },
        aldehyd: {
            alkohol: "<b>alkohol</b> ender på -ol og giver en negativ test. Propanal ender på -al og giver rødt bundfald.",
            keton: "<b>keton</b> ender på -on og giver en negativ test. Propanal ender på -al og giver rødt bundfald.",
            aromatisk: "<b>aromatisk</b> siges om et stof med en benzenring. Propanal har ingen benzenring.",
            "Fehlings væske": "<b>Fehlings væske</b> er den dybblå blanding. Pladsen spørger, hvilken slags stof propanal er."
        },
        aromatisk: {
            aldehyd: "<b>aldehyd</b> står allerede i navnet. Pladsen spørger, hvad benzenringen gør benzaldehyd til.",
            alkohol: "<b>alkohol</b> ender på -ol. Pladsen spørger, hvad benzenringen gør benzaldehyd til.",
            keton: "<b>keton</b> ender på -on. Pladsen spørger, hvad benzenringen gør benzaldehyd til."
        }
    };

    function raekkePlads(i) {
        var s = STOF[i], y = RAEKKE[i];
        return { id: s.id, ord: [s.id], x: SLOT_X, y: y, maal: [SLOT_X - 96, y], dele: ["r" + i],
            omr: [{ r: [TX - 26, y - 28, SLOT_X - 96 - TX + 30, 56, 10] }], fejl: FEJL[s.id] };
    }

    NK.FIGURER.fehling = {
        vb: [990, 596],
        lag: [
            { navn: "Fehlings væske og et aldehyd", pladser: ["Fehlings væske", "aldehyd"],
              ros: "Fehlings væske er dybblå af kobber(II)ioner. Et aldehyd som propanal giver et rødt bundfald af kobber(I)oxid." },
            { navn: "De tre negative", pladser: ["alkohol", "keton", "aromatisk"],
              ros: "Propan-1-ol er en alkohol og propanon en keton. Benzaldehyd er et aromatisk aldehyd og giver også en negativ test." }
        ],
        pladser: [
            { id: "Fehlings væske", ord: ["Fehlings væske"], x: K3.x + K3.b / 2, y: K3.y + K3.h, maal: [K3.x + K3.b / 2, K3.y + K3.h], titel: true, dele: ["g3"],
              omr: [{ r: [K3.x - 5, K3.y - 5, K3.b + 10, K3.h + 10, 18] }],
              fejl: {
                  aldehyd: "<b>aldehyd</b> er en slags stof. Kortet viser den dybblå blanding af de to opløsninger til venstre.",
                  alkohol: "<b>alkohol</b> er en slags stof. Kortet viser den dybblå blanding af de to opløsninger til venstre.",
                  keton: "<b>keton</b> er en slags stof. Kortet viser den dybblå blanding af de to opløsninger til venstre."
              } },
            raekkePlads(0), raekkePlads(1), raekkePlads(2), raekkePlads(3)
        ],

        tegn: function (api) {
            KH.defs();
            var G = F.accent;

            function glas(g, k, navn) {
                var b = GLAS_H * NK.BIL_MAAL[navn][0] / NK.BIL_MAAL[navn][1];
                NK.BIL(g, navn, k.x + k.b / 2 - b / 2, k.y + GLAS_Y - 22, b);
            }
            function etiket(g, k, l1, l2, farve, dy) {
                var cx = k.x + k.b / 2, y = k.y + GLAS_Y + GLAS_H + 12 + (dy || 0);
                KH.t(g, cx, y, l1, 15, { fed: true, farve: farve || F.blaek });
                if (l2) KH.t(g, cx, y + 20, l2, 14, { farve: F.daempet });
            }
            function nummer(g, x, y, n, farve) {
                SV.el("circle", { cx: x, cy: y, r: 12, fill: "#ffffff", stroke: farve || F.blaek, "stroke-width": 1.8 }, g);
                KH.t(g, x, y + 5, String(n), 14, { fed: true, farve: farve || F.blaek });
            }

            /* ----- Lag 1 ------------------------------------------------------- */
            api.del("base1", {
                lag: 0, auto: true,
                fuld: function (g) {
                    ORG.kortB(g, K1.x, K1.y, K1.b, K1.h);
                    ORG.kortB(g, K2.x, K2.y, K2.b, K2.h);
                    ORG.kortB(g, K3.x, K3.y, K3.b, K3.h);
                    KH.t(g, (K1.x + K1.b + K2.x) / 2, PIL.y + 8, "+", 26, { farve: F.daempet });
                    glas(g, K1, "b7-fehling-1");
                    glas(g, K2, "b7-fehling-2");
                    glas(g, K3, "b7-fehling-vaeske");
                    etiket(g, K1, "kobber(II)sulfat", "i vand", F.neg);
                    etiket(g, K2, "natriumhydroxid", "og tartrat i vand", F.blaek);
                    KH.pil(g, PIL.x1, PIL.y, PIL.x2, PIL.y);
                    KH.t(g, (PIL.x1 + PIL.x2) / 2, PIL.y - 14, "blandes", 13.5, { farve: F.daempet });
                    KH.t(g, (PIL.x1 + PIL.x2) / 2, PIL.y + 24, "lige før", 13.5, { farve: F.daempet });

                    /* bogens foto af de fire glas efter opvarmning */
                    ORG.kortB(g, KF.x, KF.y, KF.b, KF.h);
                    var klip = SV.el("clipPath", { id: "kh-fehlingklip" }, g);
                    SV.el("rect", { x: FOTO.x, y: FOTO.y, width: FOTO.b, height: FOTO.h, rx: 10 }, klip);
                    NK.BIL(g, "b7-fehling-fire", FOTO.x, FOTO.y, FOTO.b, { "clip-path": "url(#kh-fehlingklip)" });
                    SV.el("rect", { x: FOTO.x, y: FOTO.y, width: FOTO.b, height: FOTO.h, rx: 10, fill: "none", stroke: "#9aa6b1", "stroke-width": 1.2 }, g);
                    GLAS_X.forEach(function (x, i) { nummer(g, x, FOTO.y + 26, i + 1); });
                    KH.t(g, TX - 14, KF.y + 30, "efter opvarmning i vandbad", 14, { anker: "start", farve: F.daempet });
                    STOF.forEach(function (s, i) { nummer(g, TX, RAEKKE[i], i + 1); });
                }
            });
            api.del("g3", {
                lag: 0,
                fuld: function (g) { var gg = SV.g(g); etiket(gg, K3, "dybblå og basisk", "kobber(II)ioner med tartrat", F.neg, -16); return { g: gg }; },
                byg: function (g, r, an) { an.pop(r.g, 0, 450); }
            });

            /* Hver række: navnet og resultatet faar farve, naar stofklassen sidder */
            STOF.forEach(function (s, i) {
                api.del("r" + i, {
                    lag: s.id === "aldehyd" ? 0 : 1,
                    fuld: function (g) {
                        var gg = SV.g(g), y = RAEKKE[i];
                        KH.t(gg, TX + 22, y - 3, s.navn, 15, { fed: true, anker: "start" });
                        KH.t(gg, TX + 22, y + 16, s.res, 13.5, { anker: "start", farve: s.pos ? G : F.neg });
                        return { g: gg };
                    },
                    byg: function (g, r, an) { an.pop(r.g, 0, 450); }
                });
            });
        }
    };
}());
