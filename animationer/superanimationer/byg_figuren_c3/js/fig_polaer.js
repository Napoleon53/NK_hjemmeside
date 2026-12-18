/* =====================================================================
   fig_polaer.js - figuren til 3.4 Polære molekyler og blandbarhed

   Øverst et vandmolekyle med δ+ og δ− og pile, der viser, hvor
   elektronerne trækkes hen (bogens figur polaere-molekyler), og
   propan-1-ol som stregformel med den upolære del i en grå kasse og
   OH i en teal kasse (bogens figur tommelfinger-trin).
   Nederst tre reagensglas med lupper som i bogens figur blandbarhed-glas
   (18. dec. 2026): vand og ethanol giver ét lag, heptan og diiod ét
   violet lag, og vand og heptan to lag.
   Fem fagord i to lag.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var F = SV.F;

    var VK = { x: 30, y: 30, b: 270, h: 236 };           /* kortet med vand */
    var PK = { x: 330, y: 30, b: 420, h: 236 };          /* kortet med propan-1-ol */
    var PY = PK.y + 128;                                 /* stregformlens midte */
    var CXS = [450, 510, 570], OX = 632, HX = 684;       /* atomerne i propan-1-ol */
    var OH = { x: OX - 20, y: PY - 20, b: HX + 18 - (OX - 20), h: 40 };

    var RA = { x: 24, y: 312, b: 958, h: 382 };          /* rammen om glassene */
    var GX = [86, 332, 578];                             /* glassenes midte */
    var LO = 112, LR = 58, LY = 522;                     /* lupperne til hoejre for glassene */
    var L3 = GX[2] + LO;                                 /* luppen ved glasset med to lag */
    var SX = 866;                                        /* pladserne til de to lag */
    /* Bogens nye glas (30. nov. 2026): billedet er 250 x 814 og staar med 0.33 enheder pr. punkt */
    var GK = 0.33, GT = 372;
    var GL = GT + 352 * GK, GS = GT + 488 * GK, GBUND = GT + 717 * GK;
    var GR = 22;

    /* Molekylerne i lupperne som kugler [x, y, r, slags] */
    var ETHANOL = [[-13, 4, 8, "C"], [0, -4, 8, "C"], [13, 4, 8.6, "O"], [21, -2, 5.2, "H"]];
    var HEPTAN = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return [i * 10.5 - 31.5, i % 2 ? -4.5 : 4.5, 7, "C"]; });
    var DIIOD = [[-8, 0, 9, "I"], [8, 0, 9, "I"]];
    function mol(g, liste, s) {
        liste.forEach(function (m) { NK.BO.gruppe(g, m[1], m[2], m[3] || 0, m[0], s || 0.8); });
    }
    /* Luppen: lille ring paa glasset, to streger og selve luppen */
    function lup(g, i, fra, fyld) {
        var s = { stroke: "#9fb0c4", "stroke-width": 1.2, "stroke-dasharray": "5 4" }, lx = GX[i] + LO;
        SV.el("circle", { cx: GX[i], cy: fra, r: 7, fill: "none", stroke: "#6d7d8d", "stroke-width": 1.4 }, g);
        SV.el("line", Object.assign({ x1: GX[i] + 5, y1: fra - 5, x2: lx - LR * 0.55, y2: LY - LR * 0.84 }, s), g);
        SV.el("line", Object.assign({ x1: GX[i] + 5, y1: fra + 5, x2: lx - LR * 0.62, y2: LY + LR * 0.78 }, s), g);
        SV.el("circle", { cx: lx, cy: LY, r: LR + 6, fill: "#e5ebf2", stroke: "#8796a8", "stroke-width": 2, filter: "url(#skygge)" }, g);
        SV.el("circle", { cx: lx, cy: LY, r: LR, fill: fyld || "url(#lup)", stroke: "#b8c4d2", "stroke-width": 1 }, g);
    }
    /* Den oeverste eller nederste halvdel af luppen ved glasset med to lag */
    function halv(g, op, fyld) {
        var d = "M" + (L3 - LR) + "," + LY + " A" + LR + "," + LR + " 0 0," + (op ? 1 : 0) + " " + (L3 + LR) + "," + LY + " Z";
        return SV.el("path", { d: d, fill: fyld }, g);
    }

    function sym(g, x, y, s, f) { return SV.tekst(g, x, y + 8, s, { "font-size": 22, "font-weight": 700, fill: f || F.tekst }); }
    function streg(g, x1, y1, x2, y2) {
        return SV.el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: F.tekst, "stroke-width": 2.2, "stroke-linecap": "round" }, g);
    }

    /* Et reagensglas: lige sider og en rund bund. fra og til er vaeskens top og bund */
    function glasSti(x, top) {
        return "M" + (x - GR) + "," + top + " L" + (x - GR) + "," + (GBUND - GR) + " A" + GR + "," + GR + " 0 0,0 " + (x + GR) + "," + (GBUND - GR) + " L" + (x + GR) + "," + top;
    }
    function vaeske(g, x, fra, til, fyld) {
        var d;
        if (til >= GBUND) d = "M" + (x - GR + 2) + "," + fra + " L" + (x - GR + 2) + "," + (GBUND - GR) + " A" + (GR - 2) + "," + (GR - 2) + " 0 0,0 " + (x + GR - 2) + "," + (GBUND - GR) + " L" + (x + GR - 2) + "," + fra + " Z";
        else d = "M" + (x - GR + 2) + "," + fra + " L" + (x - GR + 2) + "," + til + " L" + (x + GR - 2) + "," + til + " L" + (x + GR - 2) + "," + fra + " Z";
        return SV.el("path", { d: d, fill: fyld }, g);
    }
    function pil(g, x1, y1, x2, y2) {
        var v = Math.atan2(y2 - y1, x2 - x1), l = 11;
        var gg = SV.g(g);
        SV.el("line", { x1: x1, y1: y1, x2: x2 - 8 * Math.cos(v), y2: y2 - 8 * Math.sin(v), stroke: F.teal, "stroke-width": 2.8, "stroke-linecap": "round" }, gg);
        SV.el("polygon", { points: x2 + "," + y2 + " " + (x2 - l * Math.cos(v) + 5 * Math.sin(v)) + "," + (y2 - l * Math.sin(v) - 5 * Math.cos(v)) + " " +
            (x2 - l * Math.cos(v) - 5 * Math.sin(v)) + "," + (y2 - l * Math.sin(v) + 5 * Math.cos(v)), fill: F.teal }, gg);
        return gg;
    }

    NK.FIGURER.polaer = {
        vb: [1000, 714],
        lag: [
            { navn: "Molekylerne", pladser: ["polært molekyle", "polær gruppe"],
              ros: "Vandmolekylet har en positiv og en negativ ende. I et større molekyle er det OH-gruppen, der er polær." },
            { navn: "Ét lag eller to", pladser: ["blandbarhed", "upolært stof", "polært stof"],
              ros: "Polære stoffer blandes med hinanden, og upolære med hinanden. Et polært og et upolært stof giver to lag." }
        ],
        pladser: [
            { id: "polært molekyle", ord: ["polært molekyle"], x: VK.x + VK.b / 2, y: VK.y + VK.h, maal: [VK.x + VK.b / 2, VK.y + VK.h], titel: true, dele: ["vand"],
              omr: [{ r: [VK.x - 5, VK.y - 5, VK.b + 10, VK.h + 10, 16] }],
              fejl: { "polær gruppe": "<b>polær gruppe</b> er kun en del af et større molekyle. Kortet viser et helt vandmolekyle." } },
            { id: "polær gruppe", ord: ["polær gruppe"], x: 880, y: PY, maal: [OH.x + OH.b + 4, PY], dele: ["oh"],
              omr: [{ r: [OH.x - 3, OH.y - 3, OH.b + 6, OH.h + 6, 10] }],
              fejl: { "polært molekyle": "<b>polært molekyle</b> er en hel partikel. Pladsen peger kun på OH i enden af molekylet." } },

            { id: "blandbarhed", ord: ["blandbarhed"], x: RA.x + RA.b / 2, y: RA.y, maal: [RA.x + RA.b / 2, RA.y], titel: true, dele: ["glas"],
              omr: [{ r: [RA.x - 6, RA.y - 6, RA.b + 12, RA.h + 12, 18], tom: true }],
              fejl: { "polært stof": "<b>polært stof</b> er ét af stofferne. Overskriften gælder alle tre glas: Bliver de to væsker til én?",
                      "upolært stof": "<b>upolært stof</b> er ét af stofferne. Overskriften gælder alle tre glas: Bliver de to væsker til én?" } },
            { id: "upolært stof", ord: ["upolært stof"], x: SX, y: LY - 40, maal: [L3 + LR * 0.82, LY - 30], dele: ["heptan"],
              omr: [{ r: [L3 - LR, LY - LR, 2 * LR, LR - 2, 10] }, { r: [GX[2] - GR - 2, GL - 2, 2 * GR + 4, GS - GL + 2, 4] }],
              fejl: { "polært stof": "<b>polært stof</b> kan opløses i vand. Heptan lægger sig som et lag oven på vandet.",
                      blandbarhed: "<b>blandbarhed</b> er overskrift for alle tre glas. Pladsen peger kun på det øverste lag." } },
            { id: "polært stof", ord: ["polært stof"], x: SX, y: LY + 40, maal: [L3 + LR * 0.82, LY + 30], dele: ["vandlag"],
              omr: [{ r: [L3 - LR, LY + 2, 2 * LR, LR - 2, 10] }, { r: [GX[2] - GR - 2, GS + 1, 2 * GR + 4, GBUND - GS + 1, 14] }],
              fejl: { "upolært stof": "<b>upolært stof</b> kan ikke opløses i vand. Pladsen peger på vandet i det nederste lag.",
                      blandbarhed: "<b>blandbarhed</b> er overskrift for alle tre glas. Pladsen peger kun på vandet i det nederste lag." } }
        ],

        tegn: function (api) {
            /* ----- Lag 1: vandmolekylet ----------------------------------------- */
            api.del("vand", {
                lag: 0,
                fuld: function (g) {
                    SV.el("rect", { x: VK.x, y: VK.y, width: VK.b, height: VK.h, rx: 14, fill: "#f6f9fb", stroke: "#c5d1dc", "stroke-width": 1.5, filter: "url(#skygge)" }, g);
                    var x = VK.x + VK.b / 2, y = VK.y + 104;
                    var h1 = [x - 58, y + 46], h2 = [x + 58, y + 46];
                    [h1, h2].forEach(function (h) {
                        SV.el("line", { x1: x, y1: y, x2: h[0], y2: h[1], stroke: "#9aa3ad", "stroke-width": 6, "stroke-linecap": "round" }, g);
                    });
                    NK.BO.kugle(g, x, y, 30, "O", "O");
                    NK.BO.kugle(g, h1[0], h1[1], 18, "H", "H");
                    NK.BO.kugle(g, h2[0], h2[1], 18, "H", "H");
                    var t = SV.g(g);
                    SV.tekst(t, x, y - 42, "δ−", { "font-size": 20, "font-weight": 700, fill: F.blaa });
                    SV.tekst(t, h1[0] - 22, h1[1] + 34, "δ+", { "font-size": 20, "font-weight": 700, fill: F.roed });
                    SV.tekst(t, h2[0] + 22, h2[1] + 34, "δ+", { "font-size": 20, "font-weight": 700, fill: F.roed });
                    var p = SV.g(g);
                    pil(p, x - 92, y + 4, x - 46, y - 26);
                    pil(p, x + 92, y + 4, x + 46, y - 26);
                    SV.tekst(g, x, VK.y + VK.h - 40, "vand, H_2O", { "font-size": 16, "font-weight": 700, fill: F.svag });
                    return { t: t, p: p };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.pop(r.p, 300, 450); an.pop(r.t, 500, 450); }
            });

            /* ----- Lag 1: propan-1-ol; kun OH venter paa sit ord ---------------- */
            api.del("propanol", {
                lag: 0, auto: true,
                fuld: function (g) {
                    SV.el("rect", { x: PK.x, y: PK.y, width: PK.b, height: PK.h, rx: 14, fill: "#f6f9fb", stroke: "#c5d1dc", "stroke-width": 1.5, filter: "url(#skygge)" }, g);
                    SV.tekst(g, PK.x + PK.b / 2, PK.y + 30, "propan-1-ol", { "font-size": 17, "font-weight": 700, fill: F.svag });
                    /* Den upolaere del i en graa kasse */
                    SV.el("rect", { x: 392, y: PY - 62, width: CXS[2] + 22 - 392, height: 124, rx: 10, fill: "#eef1f4", stroke: "#a9b3bd", "stroke-width": 1.4 }, g);
                    sym(g, 405, PY, "H");
                    streg(g, 417, PY, 438, PY);
                    CXS.forEach(function (c, i) {
                        sym(g, c, PY, "C");
                        sym(g, c, PY - 44, "H");
                        sym(g, c, PY + 44, "H");
                        streg(g, c, PY - 13, c, PY - 29);
                        streg(g, c, PY + 13, c, PY + 29);
                        if (i < 2) streg(g, c + 13, PY, c + 47, PY);
                    });
                    streg(g, CXS[2] + 13, PY, OX - 13, PY);
                    SV.tekst(g, PK.x + PK.b / 2, PK.y + PK.h - 18, "upolær del og polær gruppe", { "font-size": 13.5, fill: F.mat, "font-style": "italic" });
                }
            });

            api.del("oh", {
                lag: 0,
                fuld: function (g) {
                    var k = SV.el("rect", { x: OH.x, y: OH.y, width: OH.b, height: OH.h, rx: 20, fill: F.teal }, g);
                    var t = SV.g(g);
                    SV.tekst(t, OX, PY + 8, "O", { "font-size": 22, "font-weight": 700, fill: "#ffffff" });
                    SV.el("line", { x1: OX + 13, y1: PY, x2: HX - 12, y2: PY, stroke: "#ffffff", "stroke-width": 2.2, "stroke-linecap": "round" }, t);
                    SV.tekst(t, HX, PY + 8, "H", { "font-size": 22, "font-weight": 700, fill: "#ffffff" });
                    return { k: k, t: t };
                },
                byg: function (g, r, an) { an.pop(r.k, 0, 450); an.fade(r.t, 200, 400); }
            });

            /* ----- Lag 2: de tre glas med lupper -------------------------------- */
            api.del("glas", {
                lag: 1,
                fuld: function (g) {
                    var ramme = SV.el("rect", { x: RA.x, y: RA.y, width: RA.b, height: RA.h, rx: 16, fill: "#f7f9fb", stroke: "#c5d1dc", "stroke-width": 1.6 }, g);
                    ["vand og ethanol", "heptan og diiod", "vand og heptan"].forEach(function (s, i) {
                        SV.tekst(g, GX[i] + LO / 2, RA.y + 42, s, { "font-size": 15.5, "font-weight": 700 });
                        SV.tekst(g, GX[i] + LO, LY + LR + 34, i < 2 ? "ét lag" : "to lag", { "font-size": 16, "font-weight": 700 });
                    });
                    /* Glas 1: vand og ethanol er blevet til én vaeske */
                    NK.BIL(g, "glas-et-lag", GX[0] - 125 * GK, GT, 250 * GK);
                    lup(g, 0, GS + 20, "#e4f0fa");
                    mol(g, [[NK.BO.VAND, GX[0] + LO - 30, LY - 30, 10], [NK.BO.VAND, GX[0] + LO + 36, LY - 22, -20], [NK.BO.VAND, GX[0] + LO - 6, LY + 4, 30],
                            [NK.BO.VAND, GX[0] + LO + 30, LY + 22, 0], [NK.BO.VAND, GX[0] + LO - 36, LY + 30, -10]]);
                    mol(g, [[ETHANOL, GX[0] + LO + 2, LY - 36, 0], [ETHANOL, GX[0] + LO + 20, LY + 2, 20], [ETHANOL, GX[0] + LO - 2, LY + 38, -10], [ETHANOL, GX[0] + LO - 34, LY - 4, 70]], 0.72);
                    /* Glas 2: heptan og diiod er én violet vaeske */
                    NK.BIL(g, "glas-et-lag", GX[1] - 125 * GK, GT, 250 * GK);
                    vaeske(g, GX[1], GL, GBUND, "rgba(150, 92, 196, 0.55)");
                    lup(g, 1, GS + 20, "#f1e9fa");
                    mol(g, [[HEPTAN, GX[1] + LO - 6, LY - 34, 0], [HEPTAN, GX[1] + LO + 4, LY + 2, 0], [HEPTAN, GX[1] + LO - 4, LY + 36, 0]], 0.72);
                    mol(g, [[DIIOD, GX[1] + LO - 42, LY - 14, 70], [DIIOD, GX[1] + LO + 34, LY - 22, 20], [DIIOD, GX[1] + LO + 32, LY + 22, -30], [DIIOD, GX[1] + LO - 38, LY + 22, 0]], 0.72);
                    /* Glas 3: kun glasset og luppen; lagene er hver sin del */
                    NK.BIL(g, "glas-to-lag", GX[2] - 125 * GK, GT, 250 * GK);
                    lup(g, 2, GS);
                    /* Forklaringen til molekylerne */
                    var y = RA.y + RA.h - 26, x = RA.x + RA.b / 2 - 300;
                    [["vand", [NK.BO.VAND], 0, 12], ["ethanol", [ETHANOL], 0.72, 20], ["heptan", [HEPTAN], 0.72, 29], ["diiod", [DIIOD], 0.72, 14]].forEach(function (f, i) {
                        var x0 = x + i * 150;
                        mol(g, [[f[1][0], x0 + 30, y - 5, 0]], f[2] || 0.8);
                        SV.tekst(g, x0 + 30 + f[3] + 10, y, f[0], { "font-size": 15, "text-anchor": "start" });
                    });
                    return { ramme: ramme };
                },
                byg: function (g, r, an) { an.streg(r.ramme, 0, 800); }
            });

            api.del("heptan", {
                lag: 1,
                fuld: function (g) {
                    var gg = SV.g(g);
                    vaeske(gg, GX[2], GL, GS, "rgba(246, 223, 140, 0.55)");
                    halv(gg, true, "#fbf3d2");
                    mol(gg, [[HEPTAN, L3 - 4, LY - 38, 0], [HEPTAN, L3 + 2, LY - 16, 0]], 0.72);
                    return { g: gg };
                },
                byg: function (g, r, an) { an.fade(r.g, 0, 500); }
            });

            api.del("vandlag", {
                lag: 1,
                fuld: function (g) {
                    var gg = SV.g(g);
                    vaeske(gg, GX[2], GS, GBUND, "rgba(120, 178, 226, 0.5)");
                    SV.el("line", { x1: GX[2] - GR + 2, y1: GS, x2: GX[2] + GR - 2, y2: GS, stroke: "#8fb2cf", "stroke-width": 1.6 }, gg);
                    halv(gg, false, "#e4f0fa");
                    SV.el("line", { x1: L3 - LR, y1: LY, x2: L3 + LR, y2: LY, stroke: "#8fb2cf", "stroke-width": 1.6 }, gg);
                    mol(gg, [[NK.BO.VAND, L3 - 32, LY + 18, 10], [NK.BO.VAND, L3, LY + 16, -20], [NK.BO.VAND, L3 + 32, LY + 20, 0],
                             [NK.BO.VAND, L3 - 16, LY + 42, 20], [NK.BO.VAND, L3 + 18, LY + 42, -10]]);
                    return { g: gg };
                },
                byg: function (g, r, an) { an.fade(r.g, 0, 500); }
            });
        }
    };
}());
