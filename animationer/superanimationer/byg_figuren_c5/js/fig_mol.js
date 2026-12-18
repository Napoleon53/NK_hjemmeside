/* =====================================================================
   fig_mol.js - figuren til 5.3 Stofmængde

   Øverst tre kort med ord for et bestemt antal (æg og æggebakke er
   ChatGPT-tegninger fra 18. dec. 2026): et par æg er 2, en
   æggebakke med et dusin er 12, og pladsen spørger om ordet for
   6,02 · 10²³ (bogens tekst om mol). Mol-kortet viser et lille
   bægerglas med vand og en lup ind i vandet, hvor molekylerne står
   så tæt, at de fortsætter ud over luppens kant.
   Nederst ét mol af fire stoffer på vægte som i bogens figur et-mol
   (18. dec. 2026: vægten og måleglasset er ChatGPT-tegninger, bunkerne
   ligger direkte på skålen; før var vægte og urglas tegnet i koden), med
   to rækker under: molarmassen (fra 5.2, sat på igen) og stofmængden,
   der er den samme for alle fire.
   Tegnet om 1. nov. 2026 (brugeren: "i 5.3 synes jeg mol er skitseret
   på en uheldig måde.. Tegningerne i hele 5.3 er generelt lidt grimme").
   Samme dag: ét mol vand står i et 25 mL måleglas med en lille mærkat
   (brugeren: "Måske bør du også bruge 25 mL måleglas til at vise et mol
   vand"), også på mol-kortet, og masse er en plads ved vægtenes display
   ("Kan du ikke også tilføje masse til 5.3... så kan du bare pege på
   vægten").
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var F = SV.F;
    var ORG = NK.ORG;
    var LAB = NK.LAB;

    var KX = [40, 360, 680], KY = 46, KB = 280, KH = 180;  /* de tre kort med antal */
    var TY = KY + 166;                                    /* "… stykker" */
    var PX = [318, 512, 706, 895];                        /* de fire portioner */
    var VTOP = 344;                                       /* vægtskålenes overkant */
    /* ChatGPT-måleglasset (c5-maaleglas) med bunden i bund og højden h, og en lille 25 mL-mærkat foroven */
    function maaleglas(g, cx, bund, h) {
        var m = NK.BIL_MAAL["c5-maaleglas"], b = h * m[0] / m[1];
        NK.BIL(g, "c5-maaleglas", cx - b / 2, bund - h, b);
        SV.tekst(g, cx, bund - h + h * 0.3, "25 mL", { "font-size": Math.max(8, h * 0.095), "font-weight": 700, fill: "#3b4650" });
    }
    var RM = 472, RN = 526;                               /* rækkerne */

    /* Vægtene er en ChatGPT-tegning (c5-vaegt, 600 x 307 punkter, 18. dec. 2026): tingene står på skålen
       ved billedpunkt y = 55, og displayet fylder x 135-465 og y 155-225 i billedet. */
    var VK = [0.25, 0.25, 0.25, 0.283];
    function display(i) {
        var k = VK[i];
        return { x: PX[i] - 165 * k, y: VTOP + 100 * k, b: 330 * k, h: 70 * k, cy: VTOP + 135 * k };
    }
    var RX = 210, RB = 760;                               /* rækkernes venstre kant og bredde */

    /* Et vandmolekyle: O i midten og to H, der peger i retningen v */
    function vandmolekyle(g, x, y, v) {
        var a = 52 * Math.PI / 180;
        [-a, a].forEach(function (d) {
            NK.BO.kugle(g, x + 10 * Math.cos(v + d), y + 10 * Math.sin(v + d), 5.2, "H");
        });
        NK.BO.kugle(g, x, y, 8.5, "O");
    }

    var klipNr = 0;
    function lup(g, lx, ly, r, fra) {
        var s = { stroke: "#9fb0c4", "stroke-width": 1.2, "stroke-dasharray": "5 4" };
        SV.el("circle", { cx: fra[0], cy: fra[1], r: 7, fill: "none", stroke: "#6d7d8d", "stroke-width": 1.4 }, g);
        SV.el("line", Object.assign({ x1: fra[0] + 5, y1: fra[1] - 5, x2: lx - r * 0.72, y2: ly - r * 0.69 }, s), g);
        SV.el("line", Object.assign({ x1: fra[0] + 6, y1: fra[1] + 4, x2: lx - r * 0.86, y2: ly + r * 0.5 }, s), g);
        SV.el("circle", { cx: lx, cy: ly, r: r + 6, fill: "#e5ebf2", stroke: "#8796a8", "stroke-width": 2, filter: "url(#skygge)" }, g);
        SV.el("circle", { cx: lx, cy: ly, r: r, fill: "url(#lup)", stroke: "#b8c4d2", "stroke-width": 1 }, g);
        var id = "mol-lup-" + (++klipNr);
        var cp = SV.el("clipPath", { id: id }, g);
        SV.el("circle", { cx: lx, cy: ly, r: r - 1 }, cp);
        var m = SV.g(g, { "clip-path": "url(#" + id + ")" });
        /* Molekylerne står tæt og fortsætter ud over kanten */
        var n = 0;
        for (var rk = -3; rk <= 3; rk++) for (var k = -3; k <= 3; k++) {
            var x = lx + k * 27 + (rk % 2 ? 13.5 : 0) + ((n * 7) % 5 - 2), y = ly + rk * 23 + ((n * 11) % 5 - 2);
            n++;
            if (Math.hypot(x - lx, y - ly) > r + 9) continue;
            vandmolekyle(m, x, y, (n * 1.7) % (2 * Math.PI));
        }
        return m;
    }

    function raekke(id, y) {
        return { r: [RX - 4, y - 22, RB + 8, 40, 10] };
    }

    NK.FIGURER.mol = {
        vb: [1000, 562],
        lag: [
            { navn: "Ét mol af fire stoffer", pladser: ["mol", "masse", "molarmasse", "stofmængde"],
              ros: "Et mol er 6,02 · 10²³ stykker. Ét mol af hvert stof er lige mange formelenheder, men massen er forskellig." }
        ],
        pladser: [
            { id: "mol", ord: ["mol"], x: KX[2] + KB / 2, y: KY, maal: [KX[2] + KB / 2, KY], titel: true, dele: ["molkort"],
              omr: [{ r: [KX[2] - 5, KY - 5, KB + 10, KH + 10, 16] }],
              fejl: { "stofmængde": "<b>stofmængde</b> er antallet af mol. Kortet spørger om ordet for 6,02 · 10²³ stykker, ligesom par og dusin.",
                      molarmasse: "<b>molarmasse</b> er massen af ét mol i g/mol. Kortet spørger om ordet for et antal, ligesom par og dusin.",
                      masse: "<b>masse</b> er, hvor meget noget vejer. Kortet spørger om ordet for et antal, ligesom par og dusin." } },
            { id: "masse", ord: ["masse"], x: 112, y: display(0).cy, maal: [display(0).x - 7, display(0).cy], dele: ["visning"],
              omr: [0, 1, 2, 3].map(function (i) { var d = display(i); return { r: [d.x - 3, d.y - 3, d.b + 6, d.h + 6, 5] }; }),
              fejl: { mol: "<b>mol</b> er et antal. Pladsen peger på tallene i gram på vægtenes display.",
                      molarmasse: "<b>molarmasse</b> måles i g/mol. Vægtenes display viser gram.",
                      "stofmængde": "<b>stofmængde</b> måles i mol. Vægtenes display viser, hvor mange gram portionen vejer." } },
            { id: "molarmasse", ord: ["molarmasse"], x: 112, y: RM, maal: [RX - 2, RM], dele: ["mrk"], omr: [raekke("m", RM)],
              fejl: { "stofmængde": "<b>stofmængde</b> måles i mol. Rækken her har tal i g/mol, og de er forskellige for de fire stoffer.",
                      mol: "<b>mol</b> er et antal. Rækken her viser, hvor mange gram ét mol af hvert stof vejer.",
                      masse: "<b>masse</b> måles i gram og står på vægtene. Rækken her har tal i g/mol." } },
            { id: "stofmængde", ord: ["stofmængde"], x: 112, y: RN, maal: [RX - 2, RN], dele: ["nrk"], omr: [raekke("n", RN)],
              fejl: { molarmasse: "<b>molarmasse</b> måles i g/mol. Rækken her har tallet 1,00 mol under alle fire stoffer.",
                      mol: "<b>mol</b> er enheden. Rækken spørger om størrelsen n, der måles i mol, ligesom masse måles i gram.",
                      masse: "<b>masse</b> måles i gram og står på vægtene. Rækken her har tal i mol." } }
        ],

        tegn: function (api) {
            LAB.gradienter();
            var B = ORG.bredde(["mol", "masse", "molarmasse", "stofmængde"]);

            /* ----- Par og dusin står der fra start ------------------------------ */
            api.del("antal", {
                lag: 0, auto: true,
                fuld: function (g) {
                    var c0 = KX[0] + KB / 2;
                    ORG.kort(g, KX[0], KY, KB, KH);
                    NK.BIL(g, "c5-to-aeg", c0 - 70, KY + 132 - NK.BIL_H("c5-to-aeg", 140), 140);   /* ChatGPT-æg (18. dec. 2026) */
                    SV.tekst(g, c0, TY, "2 stykker", { "font-size": 20, "font-weight": 700 });
                    ORG.givet(g, c0, KY, "par", B);

                    var c1 = KX[1] + KB / 2;
                    ORG.kort(g, KX[1], KY, KB, KH);
                    NK.BIL(g, "c5-aeggebakke", c1 - 116, KY + 140 - NK.BIL_H("c5-aeggebakke", 232), 232);   /* ChatGPT-æggebakken */
                    SV.tekst(g, c1, TY, "12 stykker", { "font-size": 20, "font-weight": 700 });
                    ORG.givet(g, c1, KY, "dusin", B);
                }
            });

            /* ----- Mol: vand og en lup med molekylerne --------------------------- */
            api.del("molkort", {
                lag: 0,
                fuld: function (g) {
                    var c2 = KX[2] + KB / 2;
                    ORG.kort(g, KX[2], KY, KB, KH);
                    var bx = KX[2] + 58, bund = KY + 140;
                    maaleglas(g, bx, bund, 88);
                    var m = lup(g, KX[2] + 190, KY + 88, 52, [bx, bund - 35]);
                    var t = SV.tekst(g, c2, TY, "6,02 · 10^23 stykker", { "font-size": 20, "font-weight": 700 });
                    return { m: m, t: t };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.pop(r.m, 150, 500); an.pop(r.t, 350, 450); }
            });

            /* ----- Ét mol af fire stoffer på vægte, som i bogen ------------------- */
            api.del("portioner", {
                lag: 0, auto: true,
                fuld: function (g) {
                    ["carbon", "vand", "køkkensalt", "sukker"].forEach(function (navn, i) {
                        var cx = PX[i], k = VK[i];
                        NK.BIL(g, "c5-vaegt", cx - 300 * k, VTOP - 55 * k, 600 * k);
                        if (i === 0) NK.BIL(g, "mol-kul", cx - 40, VTOP + 3 - NK.BIL_H("mol-kul", 80), 80);
                        if (i === 1) maaleglas(g, cx, VTOP + 4, 90);
                        if (i === 2) NK.BIL(g, "mol-salt", cx - 45, VTOP + 3 - NK.BIL_H("mol-salt", 90), 90);
                        if (i === 3) NK.BIL(g, "mol-sukker", cx - 66, VTOP + 6 - NK.BIL_H("mol-sukker", 132), 132);
                        SV.tekst(g, cx, VTOP + 82, navn, { "font-size": 17, "font-weight": 700, fill: "#2b3640" });
                    });
                    [RM, RN].forEach(function (y) {
                        SV.el("rect", { x: RX, y: y - 18, width: RB, height: 34, rx: 8, fill: "#f6f8fa", stroke: "#d4dbe2", "stroke-width": 1.2 }, g);
                    });
                }
            });

            /* Tallene på vægtenes display: massen */
            api.del("visning", {
                lag: 0,
                fuld: function (g) {
                    var t = ["12,01 g", "18,02 g", "58,44 g", "342,3 g"].map(function (v, i) {
                        var d = display(i);
                        return SV.tekst(g, PX[i], d.cy + 5, v, { "font-size": 13.5, "font-weight": 700, fill: "#bff2c8" });
                    });
                    return { t: t };
                },
                byg: function (g, r, an) { r.t.forEach(function (t, i) { an.pop(t, i * 120, 400); }); }
            });

            function raekkeDel(id, y, sym, tekster) {
                api.del(id, {
                    lag: 0,
                    fuld: function (g) {
                        SV.tekst(g, RX + 22, y + 7, sym, { "font-size": 20, "font-weight": 700, "font-style": "italic", fill: F.teal });
                        var t = tekster.map(function (s, i) {
                            return SV.tekst(g, PX[i], y + 6, s, { "font-size": 18, "font-weight": 700 });
                        });
                        return { t: t };
                    },
                    byg: function (g, r, an) { r.t.forEach(function (t, i) { an.pop(t, i * 120, 400); }); }
                });
            }
            raekkeDel("mrk", RM, "M", ["12,01 g/mol", "18,02 g/mol", "58,44 g/mol", "342,3 g/mol"]);
            raekkeDel("nrk", RN, "n", ["1,00 mol", "1,00 mol", "1,00 mol", "1,00 mol"]);
        }
    };
}());
