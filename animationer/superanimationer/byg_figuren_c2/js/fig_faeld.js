/* =====================================================================
   fig_faeld.js - figuren til 2.4 Faeldningsreaktioner

   Bogens eksempel (figuren faeldning-blyiodid og ionskemaet i teksten):
   bly(II)nitrat og kaliumiodid haeldes sammen og giver et gult bundfald
   af bly(II)iodid. Fra 18. dec. 2026 som bogens nye figur: Ionerne staar
   i glassene (Pb²⁺ og NO₃⁻ i bly(II)nitrat, K⁺ og NO₃⁻ frit i blandingen
   og Pb²⁺ og I⁻ i et iongitter i bundfaldet), og en lup ved glasset, der
   haeldes, viser K⁺ og I⁻ i kaliumiodid. Nederst et udsnit af
   faeldningstabellen og ionskemaet Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var F = SV.F;

    var RAMME = { x: 20, y: 40, b: 1000, h: 440 };
    /* Bogens tegninger med 0,5 enheder pr. punkt i billedet */
    var S = 0.5;
    var A = { x: 50, y: 56 }, C = { x: 545, y: 54 };
    function ia(x, y) { return [A.x + x * S, A.y + y * S]; }          /* punkt i faeld-foer */
    function ic(x, y) { return [C.x + x * S, C.y + y * S]; }          /* punkt i faeld-glas */
    var CX = ic(250, 0)[0];                                            /* midten af glas C */
    var BF = { y0: ic(0, 539 + 46)[1], y1: ic(0, 539 + 236)[1] };      /* bundfaldet i glas C */
    var LUP = { x: 440, y: 150, r: 76 }, LILLE = ia(200, 120);
    var TAB = { x: 30, y: 530, b: 370, h: 200 };      /* kortet med tabellen */
    var KOL = [50, 150, 260, 370];                    /* tabellens kolonner (kanter) */
    var RK = [562, 604, 652, 700];                    /* tabellens raekker (kanter) */
    var SK = { x: 640, y: 590, b: 362, h: 96 };       /* ionskemaet */
    var SX = 902;                                     /* pladserne til hoejre for glas C */

    /* Ionerne. "N" er NO₃⁻, "P" Pb²⁺, "K" K⁺ og "I" I⁻ */
    var ION = { N: [15.5, "NO_3^−", "neg", 10.5], P: [12.5, "Pb^2+", "pos", 9], K: [13, "K^+", "kal", 11], I: [14.5, "I^−", "jod", 11.5] };
    var A_IONER = [], RA = ["NPN", "PNN", "NNP", "NPN"];
    RA.forEach(function (rk, i) { rk.split("").forEach(function (s, j) { A_IONER.push([s, 100 + j * 38, 290 + i * 36]); }); });
    var KI = [["K", -34, -36], ["K", 40, -30], ["K", -12, 0], ["K", 10, 44], ["I", 4, -46], ["I", -50, 6], ["I", 28, 6], ["I", -30, 40]]
        .map(function (k) { return [k[0], LUP.x + k[1], LUP.y + k[2]]; });
    var FRIE = [], RF = [["KNKNK", 0], ["NKNKN", 0], ["KNKN", 21]];
    RF.forEach(function (rk, i) { rk[0].split("").forEach(function (s, j) { FRIE.push([s, CX - 84 + rk[1] + j * 42, 248 + i * 34]); }); });
    var K0 = FRIE[4];                                 /* kaliumionen, tilskuerion peger paa */
    var GITTER = [];
    [["I", 366, 0], ["P", 390, 16], ["I", 414, 0]].forEach(function (rk) {
        for (var j = 0; j < 5; j++) GITTER.push([rk[0], CX - 64 + rk[2] + j * 32, rk[1]]);
    });
    function ioner(g, liste) {
        return liste.map(function (k) { var d = ION[k[0]]; return NK.BO.ion(g, k[1], k[2], d[0], d[1], d[2], d[3]); });
    }

    function gradient(id, stops) {
        if (document.getElementById(id)) return;
        var defs = document.querySelector("#faelles-defs defs");
        var lg = SV.el("linearGradient", { id: id, x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
        stops.forEach(function (s, i) { SV.el("stop", { offset: (i / (stops.length - 1) * 100) + "%", "stop-color": s[0], "stop-opacity": s[1] }, lg); });
    }

    function celle(k, r) { return { x: KOL[k], y: RK[r], b: KOL[k + 1] - KOL[k], h: RK[r + 1] - RK[r] }; }
    var L_CELLE = celle(2, 1), T_CELLE = celle(2, 2);

    NK.FIGURER.faeld = {
        vb: [1040, 760],
        lag: [
            { navn: "Fældningen", pladser: ["fældningsreaktion", "bundfald", "tilskuerion"],
              ros: "Pb²⁺ og I⁻ sætter sig sammen til et gult bundfald, mens K⁺ og NO₃⁻ bliver i vandet." },
            { navn: "Tabel og ionskema", pladser: ["fældningstabel", "letopløselig", "tungtopløselig", "ionskema"],
              ros: "Tabellen viser, at kun Pb²⁺ og I⁻ danner et tungtopløseligt salt, og ionskemaet viser kun dem." }
        ],
        pladser: [
            { id: "fældningsreaktion", ord: ["fældningsreaktion"], x: RAMME.x + RAMME.b / 2, y: RAMME.y, maal: [RAMME.x + RAMME.b / 2, RAMME.y], titel: true, dele: ["proces"],
              omr: [{ r: [RAMME.x - 6, RAMME.y - 6, RAMME.b + 12, RAMME.h + 12, 18], tom: true }],
              fejl: { ionskema: "<b>ionskema</b> skrives med formler og en pil. Rammen her viser glassene, der hældes sammen.",
                      bundfald: "<b>bundfald</b> er kun det faste stof på bunden. Rammen viser hele reaktionen." } },
            { id: "bundfald", ord: ["bundfald"], x: SX, y: 404, maal: [ic(452, 0)[0], 404], dele: ["bf"],
              omr: [{ r: [ic(20, 0)[0], BF.y0, ic(460, 0)[0] - ic(20, 0)[0], BF.y1 - BF.y0, 8] }],
              fejl: { tungtopløselig: "<b>tungtopløselig</b> siger, hvordan saltet opfører sig. Pladsen peger på selve det faste stof på bunden.",
                      tilskuerion: "<b>tilskuerion</b> bliver i vandet. Pladsen peger på det faste stof på bunden." } },
            { id: "tilskuerion", ord: ["tilskuerion"], x: SX, y: K0[2], maal: [K0[1] + 14, K0[2]], dele: ["frie"],
              omr: [{ c: [K0[1], K0[2], 18] }],
              fejl: { bundfald: "<b>bundfald</b> er det faste stof på bunden. Kaliumionen svømmer frit rundt i vandet." } },

            { id: "fældningstabel", ord: ["fældningstabel"], x: TAB.x + TAB.b / 2, y: TAB.y, maal: [TAB.x + TAB.b / 2, TAB.y], titel: true, dele: ["tabel"],
              omr: [{ r: [TAB.x - 6, TAB.y - 6, TAB.b + 12, TAB.h + 12, 16], tom: true }],
              fejl: { ionskema: "<b>ionskema</b> er skrevet med formler og en pil. Kortet her er en oversigt med ioner langs kanterne." } },
            { id: "letopløselig", ord: ["letopløselig"], x: 512, y: L_CELLE.y + L_CELLE.h / 2, maal: [L_CELLE.x + L_CELLE.b, L_CELLE.y + L_CELLE.h / 2], dele: ["lc"],
              omr: [{ r: [L_CELLE.x + 2, L_CELLE.y + 2, L_CELLE.b - 4, L_CELLE.h - 4, 6] }],
              fejl: { tungtopløselig: "<b>tungtopløselig</b> er T i tabellen. Feltet ved pladsen har et L." } },
            { id: "tungtopløselig", ord: ["tungtopløselig"], x: 512, y: T_CELLE.y + T_CELLE.h / 2, maal: [T_CELLE.x + T_CELLE.b, T_CELLE.y + T_CELLE.h / 2], dele: ["tc"],
              omr: [{ r: [T_CELLE.x + 2, T_CELLE.y + 2, T_CELLE.b - 4, T_CELLE.h - 4, 6] }],
              fejl: { letopløselig: "<b>letopløselig</b> er L i tabellen. Feltet ved pladsen har et T.",
                      bundfald: "<b>bundfald</b> er det faste stof i glasset. Pladsen peger på et felt i tabellen." } },
            { id: "ionskema", ord: ["ionskema"], x: SK.x + SK.b / 2, y: SK.y, maal: [SK.x + SK.b / 2, SK.y], titel: true, dele: ["skema"],
              omr: [{ r: [SK.x - 6, SK.y - 6, SK.b + 12, SK.h + 12, 16], tom: true }],
              fejl: { "fældningsreaktion": "<b>fældningsreaktion</b> er det, der sker i glassene. Pladsen peger på det, der er skrevet med formler og en pil.",
                      "fældningstabel": "<b>fældningstabel</b> er oversigten til venstre. Pladsen peger på formler med en pil." } }
        ],

        tegn: function (api) {
            gradient("klar", [["#d8ebf8", 0.75], ["#a9cfeb", 0.85]]);
            gradient("gulklar", [["#fbf3c8", 0.8], ["#f3df84", 0.85]]);
            gradient("gulfast", [["#ffe066", 1], ["#e6b422", 1]]);

            /* ----- Lag 1: glassene, bundfaldet og luppen ------------------------ */
            api.del("glassene", {
                lag: 0, auto: true,
                fuld: function (g) {
                    NK.BIL(g, "faeld-foer", A.x, A.y, 560 * S);
                    ioner(g, A_IONER);
                    SV.tekst(g, ia(250, 0)[0], 470, "bly(II)nitrat, Pb(NO_3)_2(aq)", { "font-size": 14.5, "font-weight": 700 });
                    /* Luppen ved glasset, der haeldes: kaliumiodid */
                    var s = { stroke: "#9fb0c4", "stroke-width": 1.2, "stroke-dasharray": "5 4" };
                    SV.el("circle", { cx: LILLE[0], cy: LILLE[1], r: 8, fill: "none", stroke: "#6d7d8d", "stroke-width": 1.4 }, g);
                    SV.el("line", Object.assign({ x1: LILLE[0] + 5, y1: LILLE[1] - 6, x2: LUP.x - LUP.r * 0.5, y2: LUP.y - LUP.r * 0.87 }, s), g);
                    SV.el("line", Object.assign({ x1: LILLE[0] + 5, y1: LILLE[1] + 6, x2: LUP.x - LUP.r * 0.6, y2: LUP.y + LUP.r * 0.8 }, s), g);
                    SV.el("circle", { cx: LUP.x, cy: LUP.y, r: LUP.r + 7, fill: "#e5ebf2", stroke: "#8796a8", "stroke-width": 2, filter: "url(#skygge)" }, g);
                    SV.el("circle", { cx: LUP.x, cy: LUP.y, r: LUP.r, fill: "url(#lup)", stroke: "#b8c4d2", "stroke-width": 1 }, g);
                    ioner(g, KI);
                    SV.tekst(g, LUP.x, LUP.y + LUP.r + 32, "kaliumiodid", { "font-size": 15, "font-weight": 700 });
                    SV.tekst(g, LUP.x, LUP.y + LUP.r + 51, "KI(aq)", { "font-size": 13.5, fill: F.tekst });
                }
            });

            api.del("proces", {
                lag: 0,
                fuld: function (g) {
                    var r = SV.el("rect", { x: RAMME.x, y: RAMME.y, width: RAMME.b, height: RAMME.h, rx: 18, fill: "none", stroke: "#8fc7bb", "stroke-width": 2 }, g);
                    var y = 340, x1 = 368, x2 = 528;
                    var pil = SV.g(g);
                    SV.el("line", { x1: x1, y1: y, x2: x2 - 12, y2: y, stroke: "#4b5560", "stroke-width": 2.8, "stroke-linecap": "round" }, pil);
                    SV.el("polygon", { points: x2 + "," + y + " " + (x2 - 15) + "," + (y - 8) + " " + (x2 - 15) + "," + (y + 8), fill: "#4b5560" }, pil);
                    SV.tekst(g, (x1 + x2) / 2, y + 26, "hældes sammen", { "font-size": 14, fill: F.tekst });
                    var c = SV.g(g);
                    NK.BIL(c, "faeld-glas", C.x, C.y, 500 * S);
                    SV.tekst(c, CX, 112, "blandingen", { "font-size": 15, "font-weight": 700 });
                    SV.tekst(c, CX, 131, "PbI_2(s) og KNO_3(aq)", { "font-size": 14, fill: F.tekst });
                    return { r: r, pil: pil, c: c };
                },
                byg: function (g, r, an) { an.streg(r.r, 0, 800); an.glid(r.pil, -20, 0, 200, 400); an.fade(r.c, 400, 500); }
            });

            /* Bundfaldet med iongitteret af Pb²⁺ og I⁻ */
            api.del("bf", {
                lag: 0,
                fuld: function (g) {
                    var lagG = SV.g(g);
                    NK.BIL(lagG, "faeld-bund", C.x, C.y + 539 * S, 500 * S);
                    ioner(lagG, GITTER);
                    return { lag: lagG };
                },
                byg: function (g, r, an) { an.glid(r.lag, 0, -30, 0, 800); }
            });

            /* K⁺ og NO₃⁻ frit i vandet over bundfaldet */
            api.del("frie", {
                lag: 0,
                fuld: function (g) {
                    var gg = SV.g(g);
                    var k = ioner(gg, FRIE);
                    return { g: gg, k: k };
                },
                byg: function (g, r, an) { r.k.forEach(function (k, i) { an.pop(k, i * 70, 360); }); }
            });

            /* ----- Lag 2: faeldningstabellen og ionskemaet ----------------------- */
            api.del("tabel", {
                lag: 1,
                fuld: function (g) {
                    SV.el("rect", { x: TAB.x, y: TAB.y, width: TAB.b, height: TAB.h, rx: 14, fill: "#f7f9fb", stroke: "#c7d2df", "stroke-width": 1.5 }, g);
                    /* Gitterlinjerne */
                    for (var k = 0; k < KOL.length; k++) SV.el("line", { x1: KOL[k], y1: RK[0], x2: KOL[k], y2: RK[3], stroke: "#c7d2df", "stroke-width": k === 1 ? 2 : 1 }, g);
                    for (var r = 0; r < RK.length; r++) SV.el("line", { x1: KOL[0], y1: RK[r], x2: KOL[3], y2: RK[r], stroke: "#c7d2df", "stroke-width": r === 1 ? 2 : 1 }, g);
                    SV.tekst(g, (KOL[1] + KOL[2]) / 2, RK[1] - 12, "K^+", { "font-size": 19, "font-weight": 700, fill: "#b8382d" });
                    SV.tekst(g, (KOL[2] + KOL[3]) / 2, RK[1] - 12, "Pb^2+", { "font-size": 19, "font-weight": 700, fill: "#b8382d" });
                    SV.tekst(g, (KOL[0] + KOL[1]) / 2, RK[2] - 16, "NO_3^−", { "font-size": 19, "font-weight": 700, fill: "#2a55b0" });
                    SV.tekst(g, (KOL[0] + KOL[1]) / 2, RK[3] - 16, "I^−", { "font-size": 19, "font-weight": 700, fill: "#2a55b0" });
                    [[1, 1, "L"], [2, 1, "L"], [1, 2, "L"], [2, 2, "T"]].forEach(function (c) {
                        var e = celle(c[0], c[1]);
                        SV.tekst(g, e.x + e.b / 2, e.y + e.h / 2 + 7, c[2], { "font-size": 20, "font-weight": c[2] === "T" ? 800 : 600, fill: c[2] === "T" ? F.tekst : F.svag });
                    });
                }
            });

            api.del("lc", {
                lag: 1,
                fuld: function (g) {
                    var gg = SV.g(g);
                    SV.el("rect", { x: L_CELLE.x + 3, y: L_CELLE.y + 3, width: L_CELLE.b - 6, height: L_CELLE.h - 6, rx: 5, fill: "#e9f3fb", stroke: "#8fb6dc", "stroke-width": 1.4 }, gg);
                    SV.tekst(gg, L_CELLE.x + L_CELLE.b / 2, L_CELLE.y + L_CELLE.h / 2 + 7, "L", { "font-size": 20, "font-weight": 700, fill: "#2a6aa8" });
                    return { g: gg };
                },
                byg: function (g, r, an) { an.pop(r.g, 0, 420); }
            });

            api.del("tc", {
                lag: 1,
                fuld: function (g) {
                    var gg = SV.g(g);
                    SV.el("rect", { x: T_CELLE.x + 3, y: T_CELLE.y + 3, width: T_CELLE.b - 6, height: T_CELLE.h - 6, rx: 5, fill: "#fff1b8", stroke: "#e6b422", "stroke-width": 1.6 }, gg);
                    SV.tekst(gg, T_CELLE.x + T_CELLE.b / 2, T_CELLE.y + T_CELLE.h / 2 + 7, "T", { "font-size": 21, "font-weight": 800, fill: "#8a6a08" });
                    return { g: gg };
                },
                byg: function (g, r, an) { an.pop(r.g, 0, 420); }
            });

            api.del("skema", {
                lag: 1,
                fuld: function (g) {
                    SV.el("rect", { x: SK.x, y: SK.y, width: SK.b, height: SK.h, rx: 14, fill: "#ffffff", stroke: "#7d8894", "stroke-width": 2 }, g);
                    var t = SV.tekst(g, SK.x + SK.b / 2, SK.y + SK.h / 2 + 9, "Pb^2+(aq) + 2 I^−(aq) → PbI_2(s)", { "font-size": 19, "font-weight": 700 });
                    return { t: t };
                },
                byg: function (g, r, an) { an.glid(r.t, -20, 0, 0, 500); }
            });
        }
    };
}());
