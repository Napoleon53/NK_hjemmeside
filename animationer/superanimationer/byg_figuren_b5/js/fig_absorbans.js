/* =====================================================================
   fig_absorbans.js - figuren til B5.2 Absorbans og Lambert-Beers lov

   Bogens B5.2 og B5.3 blev ét afsnit 10. nov. 2026, og figuren er sat
   sammen af de to gamle figurer (fig_spektre.js og fig_lambert.js).

   Øverst bogens spektrofotometer, hvor man kan se ind i apparatet: lampe,
   prisme, spalte, kuvetten med den røde prøve af E129, detektoren og
   displayet med A = 0,520 ved 504 nm. Kuvetten har intet navneskilt (den
   er pladsen). Ved siden af et kort med en kuvette med rent vand og
   A = 0,000 efter nulstilling; blindprøve er titlen.
   I midten bogens spektrum-roed (E129, toppen ved 504 nm). Teksten
   "λmax = 504 nm / her absorberer farvestoffet mest" er taget af, for den
   afsloerer pladsen. Ved siden af de tre maalinger af permanganat fra
   bogens lambert-koncentration (1,0, 2,0 og 3,0 · 10⁻⁴ M, A = 0,25, 0,50 og
   0,75 fra 9. dec. 2026) som punkter paa en ret linje gennem (0, 0); de tre kuvetter er
   taget ud for at spare plads, og ligefrem proportional peger paa linjen.
   Nederst bogens lambert-lysvej (samme opløsning i en smal og en bred
   kuvette) og et kort med A = ε · l · c, som Lambert-Beers lov er titel
   paa (en regel med et navn er titel paa en boks med reglen), og
   ekstinktionskoefficient peger paa ε.
   Ti fagord i fire lag.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var KV = NK.KV;
    var B5 = NK.B5;
    var F = KV.F;

    var GROEN = B5.lysfarve(525);
    function lilla(styrke) { return B5.fortyndet(B5.F.lilla, styrke); }

    /* ----- Lag 1: apparatet ------------------------------------------------- */
    /* Bogens tegning af spektrofotometret (b5-2-spektrofotometer.jpg, 18. dec. 2026), beskaaret til apparatet
       (punkt 8-1526 x 78-538 i originalen). BP regner et punkt i originalen om til figuren. */
    var IMG = { x: 20, y: 32, b: 700 }, S_IMG = 700 / 1518;
    function BP(px, py) { return [IMG.x + (px - 8) * S_IMG, IMG.y + (py - 78) * S_IMG]; }
    var KA = { x: 20, y: BP(0, 82)[1], b: 700, h: BP(0, 534)[1] - BP(0, 82)[1] };   /* apparatet */
    var K0 = BP(872, 175), K1 = BP(978, 442);                  /* kuvetten i tegningen */
    var XK = (K0[0] + K1[0]) / 2, KBUND = K1[1];
    var D0 = BP(1284, 190), D1 = BP(1496, 332);                /* skaermen, som displayet tegnes oven paa */
    var DI = { x: D0[0], y: D0[1], b: D1[0] - D0[0], h: D1[1] - D0[1] };
    var KB = 54, KH = 96;                                      /* kuvetten med rent vand */
    var BL = { x: 740, y: 34, b: 340, h: KA.y + KA.h - 34 };   /* kortet med blindproeven */
    var NED = 24;                                              /* resten af figuren er rykket ned */

    /* ----- Lag 2: spektret -------------------------------------------------- */
    var SP = { x: 20, y: 290 + NED, b: 640, h: 250 };
    var GS = { xa: 110, xb: 620, ya: 344 + NED, yb: 474 + NED, ymax: 0.6, ytrin: 0.1 };
    function SX(l) { return GS.xa + (GS.xb - GS.xa) * (l - 400) / 300; }
    function SY(a) { return GS.yb - (GS.yb - GS.ya) * a / GS.ymax; }
    var TOP = [SX(504), SY(B5.e129(504))];

    /* ----- Lag 3: koncentrationen som graf ---------------------------------- */
    var RB = { x: 680, y: 290 + NED, b: 400, h: 250 };
    var GL = { xa: 762, xb: 1040, ya: 364 + NED, yb: 466 + NED, xmax: 3.5, ymax: 0.8 };
    function LX(c) { return GL.xa + (GL.xb - GL.xa) * c / GL.xmax; }
    function LYa(a) { return GL.yb - (GL.yb - GL.ya) * a / GL.ymax; }
    var MAALT = [0.25, 0.50, 0.75];                             /* A ved 1,0, 2,0 og 3,0 · 10⁻⁴ M (bogen fra 9. dec. 2026) */

    /* ----- Lag 3: lysvejen -------------------------------------------------- */
    var RC = { x: 20, y: 560 + NED, b: 540, h: 240 };
    var LY2 = RC.y + 96, BUND2 = RC.y + 152, PIL = RC.y + 170;
    var VEJ = [
        { cx: 128, b: 64, T: 0.316, pct: "32 %", l: "l = 1,00 cm", A: "A = 0,50", n: 12, fro: 21 },
        { cx: 360, b: 128, T: 0.1, pct: "10 %", l: "l = 2,00 cm", A: "A = 1,0", n: 24, fro: 22 }
    ];

    /* ----- Lag 4: loven ----------------------------------------------------- */
    var RD = { x: 580, y: 560 + NED, b: 500, h: 240 };
    var FY = RD.y + 108, FS = 50;                               /* formlen */
    var EPS = { x: 0, b: 0 };                                     /* ε i formlen (maales i tegn) */

    NK.FIGURER.absorbans = {
        vb: [1100, 818 + NED],
        lag: [
            { navn: "Spektrofotometeret", pladser: ["spektrofotometer", "kuvette", "absorbans"],
              ros: "Spektrofotometeret sender lys gennem kuvetten og viser absorbansen, her 0,520." },
            { navn: "Blindprøve og spektrum", pladser: ["blindprøve", "absorptionsspektrum", "absorptionsmaksimum"],
              ros: "Med blindprøven nulstilles apparatet. Absorptionsspektret for E129 har sin top ved 504 nm." },
            { navn: "Koncentration og lysvej", pladser: ["ligefrem proportional", "lysvej"],
              ros: "Absorbansen er ligefrem proportional med koncentrationen. Dobbelt så lang lysvej giver dobbelt så stor absorbans." },
            { navn: "Loven", pladser: ["Lambert-Beers lov", "ekstinktionskoefficient"],
              ros: "Lambert-Beers lov er A = ε · l · c. Ekstinktionskoefficienten ε er en konstant for stoffet ved en bestemt bølgelængde." }
        ],
        pladser: [
            { id: "spektrofotometer", ord: ["spektrofotometer"], x: KA.x + KA.b / 2, y: KA.y, maal: [KA.x + KA.b / 2, KA.y], titel: true, dele: ["apparat"],
              omr: [{ r: [KA.x - 4, KA.y - 4, KA.b + 8, KA.h + 8, 18], tom: true }],
              fejl: { "kuvette": "<b>kuvette</b> er kun den lille beholder med prøven. Overskriften gælder hele apparatet med lampe, prisme og display.",
                      "absorbans": "<b>absorbans</b> er den størrelse, displayet viser. Overskriften gælder hele apparatet, der måler lyset.",
                      "blindprøve": "<b>blindprøve</b> er en kuvette uden farvestof. Overskriften gælder hele apparatet, der måler lyset." } },
            { id: "kuvette", ord: ["kuvette"], x: 290, y: 266, maal: [XK - 6, KBUND + 3], dele: ["kuvette"],
              omr: [{ r: [K0[0] - 5, K0[1] - 5, K1[0] - K0[0] + 10, K1[1] - K0[1] + 10, 6] }],
              fejl: { "blindprøve": "<b>blindprøve</b> er en kuvette uden farvestof. Pladsen peger på beholderen med den røde prøve i apparatet.",
                      "spektrofotometer": "<b>spektrofotometer</b> er hele apparatet. Pladsen peger kun på den lille beholder, prøven står i.",
                      "absorbans": "<b>absorbans</b> er den størrelse, displayet viser. Pladsen peger på den lille beholder, prøven står i.",
                      "lysvej": "<b>lysvej</b> er kuvettens bredde. Pladsen peger på hele beholderen med den røde prøve i apparatet." } },
            { id: "absorbans", ord: ["absorbans"], x: 640, y: 266, maal: [DI.x + DI.b / 2 - 4, DI.y + DI.h + 4], dele: ["display"],
              omr: [{ r: [DI.x - 4, DI.y - 4, DI.b + 8, DI.h + 8, 10] }],
              fejl: { "absorptionsmaksimum": "<b>absorptionsmaksimum</b> er en bølgelængde. Pladsen peger på tallet A, der viser, hvor meget lys prøven optager.",
                      "spektrofotometer": "<b>spektrofotometer</b> er hele apparatet. Pladsen peger kun på tallet A på displayet.",
                      "kuvette": "<b>kuvette</b> er beholderen med prøven. Pladsen peger på tallet A på displayet.",
                      "ekstinktionskoefficient": "<b>ekstinktionskoefficient</b> er ε, en konstant for stoffet. Pladsen peger på tallet A, apparatet har målt." } },

            { id: "blindprøve", ord: ["blindprøve"], x: BL.x + BL.b / 2, y: BL.y, maal: [BL.x + BL.b / 2, BL.y], titel: true, dele: ["blind"],
              omr: [{ r: [BL.x - 4, BL.y - 4, BL.b + 8, BL.h + 8, 18], tom: true }],
              fejl: { "kuvette": "<b>kuvette</b> er beholderen. Overskriften siger, hvad kuvetten med rent vand bruges til.",
                      "absorbans": "<b>absorbans</b> er størrelsen A. Overskriften gælder kuvetten med rent vand, som apparatet nulstilles med.",
                      "spektrofotometer": "<b>spektrofotometer</b> er apparatet. Overskriften gælder kuvetten med rent vand, som apparatet nulstilles med." } },
            { id: "absorptionsspektrum", ord: ["absorptionsspektrum"], x: SP.x + SP.b / 2, y: SP.y, maal: [SP.x + SP.b / 2, SP.y], titel: true, dele: ["spektrum"],
              omr: [{ r: [SP.x - 4, SP.y - 4, SP.b + 8, SP.h + 8, 18], tom: true }],
              fejl: { "absorptionsmaksimum": "<b>absorptionsmaksimum</b> er kun toppen. Overskriften gælder hele grafen med absorbansen ved hver bølgelængde.",
                      "absorbans": "<b>absorbans</b> står på den lodrette akse. Overskriften gælder hele grafen.",
                      "spektrofotometer": "<b>spektrofotometer</b> er apparatet, der måler. Overskriften gælder grafen med målingerne." } },
            { id: "absorptionsmaksimum", ord: ["absorptionsmaksimum"], x: 474, y: 328 + NED, maal: [TOP[0] + 9, TOP[1] - 6], dele: ["top"],
              omr: [{ c: [TOP[0], TOP[1], 14] }, { r: [TOP[0] - 5, TOP[1], 10, GS.yb - TOP[1], 4] }],
              fejl: { "absorptionsspektrum": "<b>absorptionsspektrum</b> er hele grafen. Pladsen peger kun på toppen, hvor stoffet optager mest lys.",
                      "absorbans": "<b>absorbans</b> står på den lodrette akse. Pladsen peger på den bølgelængde, hvor kurven har sin top." } },

            { id: "ligefrem proportional", ord: ["ligefrem proportional"], x: 902, y: 326 + NED, maal: [LX(1.5), LYa(0.25 * 1.5) - 4], dele: ["prop"],
              omr: [{ linje: [[LX(0), LYa(0)], [LX(3.25), LYa(0.25 * 3.25)]], b: 18 }],
              fejl: { "Lambert-Beers lov": "<b>Lambert-Beers lov</b> er hele formlen A = ε · l · c. Pladsen peger på den rette linje gennem (0, 0).",
                      "lysvej": "<b>lysvej</b> er kuvettens bredde. Pladsen peger på den rette linje, der viser, hvordan A følger c.",
                      "ekstinktionskoefficient": "<b>ekstinktionskoefficient</b> er ε. Pladsen peger på den rette linje, der viser, hvordan A følger c.",
                      "absorptionsspektrum": "<b>absorptionsspektrum</b> har bølgelængden på den vandrette akse. Denne graf har koncentrationen på den vandrette akse og en linje gennem (0, 0)." } },
            { id: "lysvej", ord: ["lysvej"], x: 290, y: RC.y + 214, maal: [VEJ[1].cx - 16, PIL + 4], dele: ["vej"],
              omr: VEJ.map(function (v) { return { r: [v.cx - v.b / 2 - 5, PIL - 9, v.b + 10, 18, 6] }; }),
              fejl: { "ekstinktionskoefficient": "<b>ekstinktionskoefficient</b> siger, hvor kraftigt stoffet absorberer. Pladsen peger på kuvettens bredde.",
                      "ligefrem proportional": "<b>ligefrem proportional</b> er en sammenhæng. Pladsen peger på kuvettens bredde, som lyset går igennem.",
                      "Lambert-Beers lov": "<b>Lambert-Beers lov</b> er formlen A = ε · l · c. Pladsen peger på kuvettens bredde.",
                      "kuvette": "<b>kuvette</b> er hele beholderen. Pladsen peger kun på dens bredde, den strækning lyset går igennem." } },

            { id: "Lambert-Beers lov", ord: ["Lambert-Beers lov"], x: RD.x + RD.b / 2, y: RD.y, maal: [RD.x + RD.b / 2, RD.y], titel: true, dele: ["lov"],
              omr: [{ r: [RD.x - 4, RD.y - 4, RD.b + 8, RD.h + 8, 18], tom: true }],
              fejl: { "ligefrem proportional": "<b>ligefrem proportional</b> er en sammenhæng mellem to størrelser. Overskriften er navnet på formlen A = ε · l · c.",
                      "ekstinktionskoefficient": "<b>ekstinktionskoefficient</b> er kun ε. Overskriften er navnet på hele formlen A = ε · l · c." } },
            { id: "ekstinktionskoefficient", ord: ["ekstinktionskoefficient"], x: RD.x + RD.b / 2, y: RD.y + 176, maal: [0, 0], dele: ["eps"],
              omr: [],
              fejl: { "lysvej": "<b>lysvej</b> er l, kuvettens bredde. Pladsen peger på ε, der siger, hvor kraftigt stoffet absorberer lys.",
                      "Lambert-Beers lov": "<b>Lambert-Beers lov</b> er hele formlen. Pladsen peger kun på ε.",
                      "ligefrem proportional": "<b>ligefrem proportional</b> er en sammenhæng. Pladsen peger på ε, en konstant for stoffet.",
                      "absorbans": "<b>absorbans</b> er A til venstre i formlen. Pladsen peger på ε, en konstant for stoffet." } }
        ],

        tegn: function (api) {
            B5.defs();
            var self = this;
            function plads(id) { return self.pladser.filter(function (p) { return p.id === id; })[0]; }

            /* Formlen maales, saa pladsen kan pege paa ε */
            var dele = [["A", F.blaek], ["=", F.blaek], ["ε", B5.F.eps], ["·", F.blaek], ["l", B5.F.l], ["·", F.blaek], ["c", B5.F.c]];
            var mell = 14, bredder = dele.map(function (d) { return B5.bredde(d[0], FS, 700, B5.FORMEL); });
            var ialt = bredder.reduce(function (a, b) { return a + b; }, 0) + mell * (dele.length - 1);
            var fx = RD.x + RD.b / 2 - ialt / 2, xs = [];
            bredder.forEach(function (w) { xs.push(fx); fx += w + mell; });
            EPS.x = xs[2]; EPS.b = bredder[2];
            var pe = plads("ekstinktionskoefficient");
            pe.omr = [{ r: [EPS.x - 8, FY - FS * 0.72, EPS.b + 16, FS * 0.95, 8] }];
            pe.maal = [EPS.x + EPS.b / 2, FY + FS * 0.23 + 6];

            /* ----- Lag 1: apparatet ---------------------------------------------- */
            api.del("apparat", {
                lag: 0,
                fuld: function (g) {
                    NK.BIL(g, "b5-spektrofotometer", IMG.x, IMG.y, IMG.b);
                    /* smaa navne i rummet (kuvetten har intet: den er pladsen) */
                    [[BP(200, 0)[0], "lampe"], [BP(398, 0)[0], "prisme"], [BP(723, 0)[0], "spalte"], [BP(1142, 0)[0], "detektor"]].forEach(function (n) {
                        KV.tekst(g, n[0], BP(0, 474)[1], n[1], { fs: 12.5, farve: "#c3d0d6" });
                    });
                    return {};
                },
                byg: function (g, r, an) { an.fade(g, 0, 500); }
            });

            api.del("kuvette", {
                lag: 0,
                fuld: function (g) {
                    var k = NK.BIL(g, "b5-sf-kuvette", K0[0], K0[1], K1[0] - K0[0]);
                    return { k: k };
                },
                byg: function (g, r, an) { an.pop(r.k, 0, 500); }
            });

            api.del("display", {
                lag: 0,
                fuld: function (g) {
                    SV.el("rect", { x: DI.x, y: DI.y, width: DI.b, height: DI.h, rx: 6, fill: "url(#b5-display)", stroke: "#0b0f14", "stroke-width": 1.5 }, g);
                    KV.tekst(g, DI.x + DI.b / 2, DI.y + 24, "λ = 504 nm", { fs: 12.5, farve: "#b3c4cc" });
                    var t = KV.tekst(g, DI.x + DI.b / 2, DI.y + 50, "A = 0,520", { fs: 16, fed: true, farve: "#bdf5d0" });
                    return { t: t };
                },
                byg: function (g, r, an) { an.fade(g, 0, 300); an.pop(r.t, 150, 500); }
            });

            /* ----- Lag 2: blindproeven og spektret ------------------------------- */
            api.del("blind", {
                lag: 1,
                fuld: function (g) {
                    KV.kort(g, BL.x, BL.y, BL.b, BL.h);
                    var kx = BL.x + 80;
                    var kb = 120 * NK.BIL_MAAL["b5-std-0"][0] / NK.BIL_MAAL["b5-std-0"][1];
                    NK.BIL(g, "b5-std-0", kx - kb / 2, 190 - 120, kb);      /* bogens kuvette med rent vand */
                    KV.tekst(g, kx, 210, "rent vand", { fs: 14.5, farve: F.daempet });
                    var dx = BL.x + 158;
                    SV.el("rect", { x: dx, y: 78, width: 162, height: 56, rx: 8, fill: "url(#b5-display)", stroke: "#0b0f14", "stroke-width": 1.5 }, g);
                    KV.tekst(g, dx + 81, 114, "A = 0,000", { fs: 21, fed: true, farve: "#bdf5d0" });
                    SV.el("rect", { x: dx + 36, y: 150, width: 90, height: 28, rx: 14, fill: "url(#b5-knap)", stroke: "#6c767c", "stroke-width": 1.2 }, g);
                    KV.tekst(g, dx + 81, 169, "nulstil", { fs: 14, fed: true, farve: "#3b4650" });
                    return {};
                },
                byg: function (g, r, an) { an.fade(g, 0, 500); }
            });

            api.del("spektrum", {
                lag: 1,
                fuld: function (g) {
                    KV.kort(g, SP.x, SP.y, SP.b, SP.h);
                    var ak = B5.spektrumAkser(g, GS);
                    var k = B5.spektrumKurve(g, ak.X, ak.Y, B5.e129, 0.55);
                    KV.tekst(g, SX(650), SY(0.42), "E129", { fs: 16, fed: true });
                    KV.tekst(g, SX(650), SY(0.42) + 19, "rødt farvestof", { fs: 14, farve: F.daempet });
                    return { k: k };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.fade(r.k, 200, 700); }
            });

            api.del("top", {
                lag: 1,
                fuld: function (g) {
                    KV.linje(g, TOP[0], TOP[1] + 8, TOP[0], GS.yb, F.blaek, 1.3, "4 4");
                    var p = B5.toppunkt(g, TOP[0], TOP[1]);
                    KV.tekst(g, TOP[0] + 6, GS.yb - 8, "504 nm", { fs: 13, fed: true, anker: "start", farve: F.blaek, halo: "#f4f8f7" });
                    return { p: p };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.pop(r.p, 100, 500); }
            });

            /* ----- Lag 3: koncentrationen og lysvejen ---------------------------- */
            api.del("prop", {
                lag: 2,
                fuld: function (g) {
                    KV.kort(g, RB.x, RB.y, RB.b, RB.h);
                    KV.flade(g, GL.xa, GL.ya - 8, GL.xb + 8, GL.yb);
                    var n;
                    for (n = 1; n * 0.2 <= GL.ymax + 1e-9; n++) KV.linje(g, GL.xa, LYa(n * 0.2), GL.xb + 8, LYa(n * 0.2), F.net, 1);
                    KV.linje(g, GL.xa, GL.yb, GL.xb + 8, GL.yb, F.daempet, 1.3);
                    KV.linje(g, GL.xa, GL.ya - 8, GL.xa, GL.yb, F.daempet, 1.3);
                    for (n = 0; n * 0.2 <= GL.ymax + 1e-9; n++) {
                        KV.linje(g, GL.xa - 5, LYa(n * 0.2), GL.xa, LYa(n * 0.2), F.daempet, 1.2);
                        KV.tekst(g, GL.xa - 10, LYa(n * 0.2) + 4.5, (n * 0.2).toFixed(1).replace(".", ","), { fs: 13, anker: "end", farve: F.daempet });
                    }
                    for (n = 0; n <= 3; n++) {
                        KV.linje(g, LX(n), GL.yb, LX(n), GL.yb + 5, F.daempet, 1.2);
                        KV.tekst(g, LX(n), GL.yb + 21, String(n), { fs: 13, farve: F.daempet });
                    }
                    KV.tekst(g, (GL.xa + GL.xb) / 2, GL.yb + 43, "c(permanganat) i 10^{−4} M", { fs: 13.5, farve: F.daempet });
                    var yx = GL.xa - 44, ym = (GL.ya + GL.yb) / 2;
                    KV.tekst(g, yx, ym, "absorbans", { fs: 13.5, farve: F.daempet, transform: "rotate(-90 " + yx + " " + ym + ")" });
                    var l = KV.kurve(g, [[LX(0), LYa(0)], [LX(3.3), LYa(0.25 * 3.3)]], F.accent, 2.4);
                    var pk = SV.g(g);
                    MAALT.forEach(function (a, i) { KV.punkt(pk, LX(i + 1), LYa(a), "a"); });
                    return { l: l, pk: pk };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.pop(r.pk, 200, 500); }
            });

            api.del("vej", {
                lag: 2,
                fuld: function (g) {
                    KV.kort(g, RC.x, RC.y, RC.b, RC.h);
                    KV.tekst(g, RC.x + RC.b / 2, RC.y + 26, "Samme opløsning i to kuvetter", { fs: 16, fed: true });
                    VEJ.forEach(function (v) {
                        var x0 = v.cx - v.b / 2, x1 = v.cx + v.b / 2;
                        B5.maaling(g, v.cx, LY2, BUND2, v.b, 112, lilla(0.52), GROEN, v.T, { partikler: v.n, fro: v.fro, ind: 56, ud: 62 });
                        KV.tekst(g, x0 - 34, LY2 - 22, "100 %", { fs: 14, farve: F.daempet });
                        KV.tekst(g, x1 + 34, LY2 - 22, v.pct, { fs: 14.5, fed: true });
                        KV.tekst(g, x1 + 10, LY2 + 34, v.A, { fs: 16, fed: true, farve: F.accent, anker: "start" });
                        KV.linje(g, x0, BUND2 + 6, x0, PIL + 8, F.daempet, 1.1);
                        KV.linje(g, x1, BUND2 + 6, x1, PIL + 8, F.daempet, 1.1);
                        B5.vDobbeltpil(g, x0 + 1, x1 - 1, PIL, B5.F.l, 1.8, 9);
                        var t = KV.tekst(g, x1 + 10, PIL + 5, "", { fs: 15, fed: true, anker: "start" });
                        var ts = SV.el("tspan", { "font-family": B5.FORMEL, "font-style": "italic", fill: B5.F.l }, t);
                        ts.textContent = "l";
                        var ts2 = SV.el("tspan", {}, t);
                        ts2.textContent = v.l.slice(1);
                    });
                    return {};
                },
                byg: function (g, r, an) { an.fade(g, 0, 500); }
            });

            /* ----- Lag 4: Lambert-Beers lov -------------------------------------- */
            api.del("lov", {
                lag: 3,
                fuld: function (g) {
                    KV.kort(g, RD.x, RD.y, RD.b, RD.h);
                    var gg = SV.g(g);
                    dele.forEach(function (d, i) {
                        if (i === 2) return;                              /* ε tegnes af delen eps */
                        SV.tekst(gg, xs[i], FY, d[0], { "font-size": FS, "font-weight": 700, "font-style": /[Alc]/.test(d[0]) ? "italic" : "normal",
                            "font-family": B5.FORMEL, fill: d[1], "text-anchor": "start" });
                    });
                    KV.tekst(g, RD.x + RD.b / 2, RD.y + 222, "permanganat ved 525 nm: ε = 2,50 · 10^{3} M^{−1} · cm^{−1}", { fs: 15, farve: F.daempet });
                    return { gg: gg };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.pop(r.gg, 100, 500); }
            });

            api.del("eps", {
                lag: 3,
                fuld: function (g) {
                    var t = SV.tekst(g, EPS.x, FY, "ε", { "font-size": FS, "font-weight": 700, "font-style": "italic", "font-family": B5.FORMEL, fill: B5.F.eps, "text-anchor": "start" });
                    return { t: t };
                },
                byg: function (g, r, an) { an.pop(r.t, 0, 500); }
            });
        }
    };
}());
