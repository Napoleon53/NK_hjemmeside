/* =====================================================================
   fig_syntese.js - figuren til B8.5 Fremstilling af acetylsalicylsyre

   Foroven bogens b8-syntese: salicylsyre + ethansyreanhydrid →
   acetylsalicylsyre + ethansyre med OH og estergruppen i groent.
   ethansyreanhydrid er skiltet under stoffet, og kondensation (B4.5)
   peger paa pilen. Den acetylgruppe, der flytter over, bliver groen i
   anhydridet, naar ordet sidder.
   Forneden de to metoder fra bogens figur over syntesen: tragten paa
   sugekolben (b8-syntese-trin, trin 3) med krystallerne paa filteret og
   kolben med krystallerne (trin 4) med et varmt og et koldt vindue.
   Bogens fagordsliste til B8 har ikke raaprodukt, separation,
   destillation og destillat, saa de er taget ud 18. dec. 2026.
   Tre fagord og ét ord fra B4 i to lag.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var ORG = NK.ORG;
    var LAB = NK.LAB;
    var B8 = NK.B8;
    var F = ORG.F;
    var f1 = B8.f1;
    var GROEN = B8.F.ester;

    /* ----- Lag 1: reaktionen -------------------------------------------- */
    var KR = { x: 16, y: 24, b: 1128, h: 216 };
    var Lr = 32;
    var SAL = B8.salicyl(150, 146, { L: Lr, oh: GROEN });
    var ANH = B8.anhydrid(336, 164, { L: Lr });
    var ASA = B8.asa(780, 150, { L: Lr, ester: GROEN });
    var ETS = B8.ethansyre(970, 164, { L: Lr });
    /* Acetylgruppen, der flytter over, er groen som i bogen */
    ANH.bi.forEach(function (b) { if (b[1] <= ANH.i("O1")) b[4] = GROEN; });
    ANH.at[ANH.i("O1")][3] = { farve: GROEN };
    var ANH_R = B8.helt(ANH, [16, 16]);
    var PIL = { x1: 500, x2: 640, y: 142 };
    var NAVN_Y = KR.y + KR.h - 18;

    /* ----- Lag 2: de to metoder, midt under reaktionen ------------------ */
    var KY = 300, KH = 320;
    var KF = { x: 263, y: KY, b: 262, h: KH };
    var KO = { x: 541, y: KY, b: 356, h: KH };
    var TRAGT = { cx: KF.x + KF.b / 2, top: KY + 118 };
    var VARM = { cx: KO.x + 164, bund: KY + 270 }, KOLD = { cx: KO.x + 292, bund: KY + 270 };

    function titel(id, k, dele, fejl) {
        return { id: id, ord: [id], x: k.x + k.b / 2, y: k.y, maal: [k.x + k.b / 2, k.y], titel: true, dele: dele,
            omr: [{ r: [k.x - 4, k.y - 4, k.b + 8, k.h + 8, 18], tom: true }], fejl: fejl };
    }


    NK.FIGURER.syntese = {
        vb: [1160, 648],
        lag: [
            { navn: "Syntesen", pladser: ["ethansyreanhydrid", "kondensation"],
              ros: "Salicylsyre og ethansyreanhydrid giver acetylsalicylsyre. Det er en kondensation, hvor ethansyre fraspaltes." },
            { navn: "Rensningen", pladser: ["filtrering", "omkrystallisering"],
              ros: "Krystallerne bliver filtreret fra og renset ved omkrystallisering, så urenhederne bliver i væsken." }
        ],
        pladser: [
            { id: "ethansyreanhydrid", ord: ["ethansyreanhydrid"], x: ANH_R[0] + ANH_R[2] / 2, y: NAVN_Y, maal: [ANH_R[0] + ANH_R[2] / 2, ANH_R[1] + ANH_R[3]], titel: true, dele: ["anhydrid"],
              omr: [{ r: [ANH_R[0], ANH_R[1], ANH_R[2], ANH_R[3], 14] }],
              fejl: { kondensation: "<b>kondensation</b> er en reaktionstype. Skiltet spørger om navnet på stoffet over skiltet." } },
            { id: "kondensation", ord: ["kondensation"], x: (PIL.x1 + PIL.x2) / 2, y: 62, maal: [(PIL.x1 + PIL.x2) / 2, PIL.y - 12], dele: ["pil"],
              omr: [{ r: [PIL.x1 - 6, PIL.y - 14, PIL.x2 - PIL.x1 + 12, 28, 8] }],
              fejl: { ethansyreanhydrid: "<b>ethansyreanhydrid</b> er et stof. Pladsen peger på pilen, hvor to molekyler sættes sammen, og ethansyre fraspaltes.",
                      omkrystallisering: "<b>omkrystallisering</b> renser et fast stof. Pladsen peger på pilen i reaktionsskemaet." } },

            titel("filtrering", KF, ["tragt", "krystaller"], {
                omkrystallisering: "<b>omkrystallisering</b> opløser stoffet varmt og køler det. Kortet viser en tragt, hvor væsken suges fra." }),
            titel("omkrystallisering", KO, ["glas"], {
                filtrering: "<b>filtrering</b> bruger en tragt. Kortet viser en varm opløsning, der bliver kølet, så krystaller falder ud." }),
        ],

        tegn: function (api) {
            B8.defs();

            /* ----- Lag 1 ---------------------------------------------------- */
            api.del("base1", {
                lag: 0, auto: true,
                fuld: function (g) {
                    ORG.kortB(g, KR.x, KR.y, KR.b, KR.h);
                    B8.tegnMol(g, SAL, { fs: 18 });
                    ORG.plus(g, 290, 150);
                    B8.tegnMol(g, ASA, { fs: 18 });
                    ORG.plus(g, 926, 150);
                    B8.tegnMol(g, ETS, { fs: 18 });
                    ORG.t(g, (PIL.x1 + PIL.x2) / 2, PIL.y + 26, "H⁺, varme", { fs: 13, farve: F.daempet });
                    ORG.navn(g, 170, NAVN_Y + 5, "salicylsyre");
                    ORG.navn(g, 800, NAVN_Y + 5, "acetylsalicylsyre");
                    ORG.navn(g, 1010, NAVN_Y + 5, "ethansyre");
                }
            });
            api.del("anhydrid", {
                lag: 0,
                fuld: function (g) {
                    var gg = SV.g(g);
                    B8.tegnMol(gg, ANH, { fs: 18 });
                    return { g: gg };
                },
                byg: function (g, r, an) { an.pop(r.g, 0, 450); }
            });
            api.del("pil", {
                lag: 0,
                fuld: function (g) { return { p: ORG.reaktionspil(g, PIL.x1, PIL.x2, PIL.y) }; },
                byg: function (g, r, an) { an.fade(r.p, 0, 450); }
            });

            /* ----- Lag 2 ---------------------------------------------------- */
            api.del("base2", {
                lag: 1, auto: true,
                fuld: function (g) {
                    ORG.kortB(g, KF.x, KF.y, KF.b, KF.h);
                    ORG.kortB(g, KO.x, KO.y, KO.b, KO.h);
                }
            });
            api.del("tragt", {
                lag: 1,
                fuld: function (g) {
                    /* bogens sugekolbe (b8-trin-3.jpg); tragtens kant staar i TRAGT.top */
                    var h = 200, b = NK.BIL_MAAL["b8-sugekolbe"][0] * h / NK.BIL_MAAL["b8-sugekolbe"][1];
                    return { g: NK.BIL(g, "b8-sugekolbe", TRAGT.cx - 0.344 * b, TRAGT.top - 0.06 * h, b) };
                },
                byg: function (g, r, an) { an.fade(r.g, 0, 450); }
            });
            api.del("krystaller", {
                lag: 1,
                fuld: function (g) {
                    var gg = SV.g(g);
                    for (var i = 0; i < 11; i++) {
                        var kx = TRAGT.cx - 29 + i * 5.8, ky = TRAGT.top + 2 + (i % 2) * 4;
                        SV.el("polygon", { points: f1(kx - 5) + "," + f1(ky + 4) + " " + f1(kx) + "," + f1(ky - 5) + " " + f1(kx + 5) + "," + f1(ky + 4),
                            fill: "#ffffff", stroke: "#7d8b96", "stroke-width": 1 }, gg);
                    }
                    SV.el("circle", { cx: TRAGT.cx - 12, cy: TRAGT.top + 3, r: 2.6, fill: "#f39a3c" }, gg);
                    SV.el("circle", { cx: TRAGT.cx + 16, cy: TRAGT.top + 6, r: 2.6, fill: "#f39a3c" }, gg);
                    return { g: gg };
                },
                byg: function (g, r, an) { an.pop(r.g, 0, 450); }
            });
            api.del("glas", {
                lag: 1,
                fuld: function (g) {
                    var gg = SV.g(g);
                    /* Som bogens figur over syntesen: kolben med krystallerne (b8-trin-4.jpg) og to vinduer, der viser
                       molekylerne varmt og koldt. Hvide er acetylsalicylsyre, orange salicylsyre. */
                    var kb = 78;
                    NK.BIL(gg, "b8-omkryst-kolbe", KO.x + 54 - kb / 2, KOLD.bund + 30 - NK.BIL_H("b8-omkryst-kolbe", kb), kb);
                    [[VARM, "#f8e4d7", "#b4661b", "varm"], [KOLD, "#dcecf6", "#1f5fbf", "kold"]].forEach(function (v) {
                        SV.el("rect", { x: v[0].cx - 50, y: v[0].bund - 132, width: 100, height: 140, rx: 12, fill: v[1], stroke: "#5b6670", "stroke-width": 1.6 }, gg);
                        ORG.t(gg, v[0].cx, v[0].bund - 112, v[3], { fs: 14, fed: true, farve: v[2] });
                    });
                    B8.partikler(gg, [[-36, -84], [-12, -90], [16, -82], [38, -88], [-30, -60], [0, -64], [28, -56], [-38, -34], [-14, -38], [14, -30], [38, -22], [-26, -10], [2, -6], [26, -2, true], [-8, -76, true], [38, -54]].map(function (p) { return [VARM.cx + p[0], VARM.bund + p[1], p[2]]; }));
                    LAB.pil(gg, VARM.cx + 52, KOLD.cx - 52, VARM.bund - 62);
                    var gitter = [];
                    [[10, 0], [9, 4.6], [8, 9.2]].forEach(function (rk, i) {
                        for (var k = 0; k < rk[0]; k++) gitter.push([KOLD.cx - (rk[0] - 1) * 4.6 + k * 9.2, KOLD.bund - 2 - i * 8]);
                    });
                    B8.partikler(gg, gitter.concat([[-30, -80, true], [24, -66, true], [40, -92]].map(function (p) { return [KOLD.cx + p[0], KOLD.bund + p[1], p[2]]; })));
                    return { g: gg };
                },
                byg: function (g, r, an) { an.fade(r.g, 0, 450); }
            });
        }
    };
}());
