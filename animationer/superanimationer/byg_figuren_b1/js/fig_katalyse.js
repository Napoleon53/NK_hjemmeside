/* =====================================================================
   fig_katalyse.js - figuren til B1.4 Katalysatorer og enzymer

   Øverst bogens enzym (b1-4-enzym-1, delt i substratet og enzymet, saa
   substratet kan glide ned mod lommen) og ved siden af et enzym, hvor en
   inhibitor sidder i lommen (ny tegning i samme stil, 18. dec. 2026).
   Nederst bogens enzym-temperatur med optimum og (Claudes tilfoejelse) et
   lille enzym, der foldes ud af varmen. Denaturere er ikke fagord i
   bogens liste og staar ikke som plads fra 18. dec. 2026.
   Energidiagrammet med og uden katalysator er taget ud paa brugerens oenske
   1. nov. 2026 ("fjern energidiagrammet fra 1.5"), og med det fagordet
   katalysator; se NK.UDELADT i data.js.
   Fem fagord i ét lag (samlet 18. dec. 2026, et lag skal have mindst to fagord).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var SV = NK.SV;
    var KV = NK.KV;
    var F = KV.F;

    /* Enzymerne */
    var KE1 = { x: 30, y: 30, b: 520, h: 330 }, KE2 = { x: 570, y: 30, b: 500, h: 330 };
    /* Bogens enzym: 220 enheder bredt; lommens to fordybninger er maalt paa billedet */
    var EB = 220, ES = EB / 600;
    var EN1 = { x: 190 - EB / 2, y: 150 };
    var DIP = [[EN1.x + 225 * ES, EN1.y + 55 * ES, 72 * ES, 40 * ES], [EN1.x + 380 * ES, EN1.y + 55 * ES, 70 * ES, 40 * ES]];
    var L1 = [(DIP[0][0] + DIP[1][0]) / 2, DIP[0][1]];
    var SUBB = 97, SUB = [190, 62 + 149 * SUBB / 300 / 2];
    /* Enzymet med inhibitoren: enzymet er 600 af billedets 640 punkter, midten x 330 */
    var EN2 = { x: 740 - 330 * ES, y: EN1.y + 438 * ES - 700 * ES, b: 640 * ES };
    var L2 = [EN2.x + 335 * ES, EN2.y + 323 * ES], L2H = EN2.x + 473 * ES;

    /* Enzymets aktivitet */
    var KT = { x: 300, y: 390, b: 500, h: 300 };
    var T = { xa: KT.x + 70, xb: KT.x + 470, ya: KT.y + 36, yb: KT.y + 230 };
    function akt(t) { return Math.pow(2, t / 10) / (1 + Math.exp((t - 46) / 2.6)); }
    var TOPT = 0, AMAX = 0;
    for (var i = 0; i <= 160; i++) { if (akt(i / 2) > AMAX) { AMAX = akt(i / 2); TOPT = i / 2; } }
    function TX(t) { return T.xa + (T.xb - T.xa) * t / 80; }
    function TY(a) { return T.yb - (T.yb - T.ya - 22) * a / AMAX; }
    var UD = { x: KT.x + 420, y: KT.y + 172 };                   /* enzymet, der foldes ud */

    NK.FIGURER.katalyse = {
        vb: [1100, 720],
        lag: [
            { navn: "Enzymet", pladser: ["enzym", "substrat", "aktivt center", "inhibitor", "optimum"],
              ros: "Substratet passer i enzymets aktive center, som en inhibitor kan blokere. Enzymet arbejder hurtigst ved sit optimum." }
        ],
        pladser: [
            { id: "enzym", ord: ["enzym"], x: 420, y: 262, maal: [EN1.x + EB - 6, 262], dele: ["enzym1"],
              omr: [{ r: [EN1.x, 192, EB, 120, 20] }],
              fejl: { "aktivt center": "<b>aktivt center</b> er kun fordybningen foroven. Pladsen peger på hele det store molekyle.",
                      substrat: "<b>substrat</b> er stoffet, der passer ned i fordybningen. Pladsen peger på det store molekyle.",
                      inhibitor: "<b>inhibitor</b> blokerer et enzym. Pladsen peger på det store molekyle, der selv får reaktionen til at gå hurtigere." } },
            { id: "substrat", ord: ["substrat"], x: 420, y: SUB[1], maal: [SUB[0] + SUBB / 2 + 3, SUB[1]], dele: ["substrat"],
              omr: [{ c: [SUB[0], SUB[1], 52] }],
              fejl: { enzym: "<b>enzym</b> er det store molekyle. Pladsen peger på stoffet, der skal ned i fordybningen.",
                      "aktivt center": "<b>aktivt center</b> er fordybningen i enzymet. Pladsen peger på stoffet, der skal ned i den.",
                      inhibitor: "<b>inhibitor</b> blokerer fordybningen. Stoffet her passer ind og bliver spaltet." } },
            { id: "aktivt center", ord: ["aktivt center"], x: 420, y: L1[1], maal: [DIP[1][0] + DIP[1][2] + 2, L1[1]], dele: ["lomme"],
              omr: [{ c: [L1[0], L1[1], 58] }],
              fejl: { substrat: "<b>substrat</b> er stoffet, der passer ind. Pladsen peger på selve fordybningen i enzymet.",
                      enzym: "<b>enzym</b> er hele det store molekyle. Pladsen peger kun på fordybningen foroven.",
                      inhibitor: "<b>inhibitor</b> er et stof, der sætter sig i fordybningen. Pladsen peger på selve fordybningen." } },
            { id: "inhibitor", ord: ["inhibitor"], x: 960, y: L2[1], maal: [L2H + 3, L2[1]], dele: ["enzym2"],
              omr: [{ c: [L2[0], L2[1], 52] }],
              fejl: { substrat: "<b>substrat</b> er stoffet, enzymet arbejder på. Det grå stof sidder fast i fordybningen, så substratet ikke kan komme ind.",
                      "aktivt center": "<b>aktivt center</b> er selve fordybningen. Pladsen peger på det grå stof, der sidder i den.",
                      enzym: "<b>enzym</b> er det store molekyle. Pladsen peger på det grå stof, der sidder fast i fordybningen." } },

            { id: "optimum", ord: ["optimum"], x: KT.x + 145, y: KT.y + 52, maal: [TX(TOPT) - 9, TY(AMAX)], dele: ["graf"],
              omr: [{ c: [TX(TOPT), TY(AMAX), 15] }],
              fejl: { inhibitor: "<b>inhibitor</b> er et stof. Pladsen peger på en temperatur, toppen af kurven.",
                      substrat: "<b>substrat</b> er et stof. Pladsen peger på en temperatur, toppen af kurven.",
                      enzym: "<b>enzym</b> er hele molekylet. Pladsen peger på temperaturen, hvor enzymet arbejder hurtigst." } }
        ],

        tegn: function (api) {
            KV.defs();

            /* ----- Lag 1: enzymet, substratet og inhibitoren -------------------------- */
            api.del("enzym1", {
                lag: 0,
                fuld: function (g) {
                    KV.kort(g, KE1.x, KE1.y, KE1.b, KE1.h);
                    var gg = SV.g(g);
                    NK.BIL(gg, "b1-enzym", EN1.x, EN1.y, EB);
                    KV.tekst(g, 190, KE1.y + KE1.h - 20, "Substratet passer som en nøgle i en lås.", { fs: 14.5 });
                    return { e: gg };
                },
                byg: function (g, r, an) { an.pop(r.e, 0, 500); }
            });

            api.del("lomme", {
                lag: 0,
                fuld: function (g) {
                    /* Bunden af de to fordybninger, tegnet tydeligt op */
                    var gg = SV.g(g);
                    DIP.forEach(function (d) {
                        SV.el("path", { d: "M" + (d[0] - d[2] * 0.86) + "," + (d[1] - d[3] * 0.1) + " A" + (d[2] * 0.86) + " " + (d[3] * 0.92) + " 0 0 0 " + (d[0] + d[2] * 0.86) + "," + (d[1] - d[3] * 0.1),
                            fill: "none", stroke: "#0b524c", "stroke-width": 3, "stroke-linecap": "round", opacity: 0.85 }, gg);
                    });
                    return { g: gg };
                },
                byg: function (g, r, an) { an.fade(r.g, 0, 500); }
            });

            api.del("substrat", {
                lag: 0,
                fuld: function (g) {
                    var gg = SV.g(g);
                    NK.BIL(gg, "b1-substrat", SUB[0] - SUBB / 2, 62, SUBB);
                    KV.pil(gg, SUB[0], 116, SUB[0], EN1.y - 4, F.daempet, 1.6, 9);
                    return { g: gg };
                },
                byg: function (g, r, an) { an.glid(r.g, 0, -30, 0, 600); }
            });

            api.del("enzym2", {
                lag: 0,
                fuld: function (g) {
                    KV.kort(g, KE2.x, KE2.y, KE2.b, KE2.h);
                    /* Ny tegning i bogens stil: inhibitoren sidder i fordybningen, substratet svæver udenfor */
                    var gg = SV.g(g);
                    NK.BIL(gg, "b1-enzym-inhibitor", EN2.x, EN2.y, EN2.b);
                    KV.tekst(g, 740, KE2.y + KE2.h - 20, "Fordybningen er optaget.", { fs: 14.5 });
                    return { e: gg };
                },
                byg: function (g, r, an) { an.pop(r.e, 0, 500); }
            });

            /* ----- Lag 2: enzymets aktivitet og temperaturen -------------------------- */
            api.del("graf", {
                lag: 0,
                fuld: function (g) {
                    KV.kort(g, KT.x, KT.y, KT.b, KT.h);
                    KV.flade(g, T.xa, T.ya + 8, T.xb + 8, T.yb);
                    KV.pil(g, T.xa, T.yb, T.xa, T.ya, F.daempet, 1.5, 11);
                    KV.linje(g, T.xa, T.yb, T.xb + 8, T.yb, F.daempet, 1.3);
                    for (var t = 0; t <= 80; t += 10) {
                        KV.linje(g, TX(t), T.yb, TX(t), T.yb + 5, F.daempet, 1.2);
                        KV.tekst(g, TX(t), T.yb + 21, String(t), { fs: 13, farve: F.daempet });
                    }
                    KV.tekst(g, (T.xa + T.xb) / 2, T.yb + 44, "Temperatur / °C", { fs: 13.5, fed: true });
                    var ym = (T.ya + T.yb) / 2;
                    KV.tekst(g, T.xa - 16, ym, "Enzymets aktivitet", { fs: 13.5, fed: true, transform: "rotate(-90 " + (T.xa - 16) + " " + ym + ")" });
                    KV.linje(g, TX(TOPT), TY(AMAX), TX(TOPT), T.yb, F.daempet, 1.2, "4 4");
                    var pk = [];
                    for (var k = 0; k <= 160; k++) pk.push([TX(k / 2), TY(akt(k / 2))]);
                    var kurve = KV.kurve(g, pk, F.accent, 2.6);
                    KV.punkt(g, TX(TOPT), TY(AMAX), "a", 5);
                    KV.tekst(g, TX(15), TY(AMAX * 0.42), "hastigheden stiger", { fs: 13.5, fed: true, halo: true });
                    KV.tekst(g, TX(15), TY(AMAX * 0.42) + 18, "med temperaturen", { fs: 13.5, fed: true, halo: true });
                    return { k: kurve };
                },
                byg: function (g, r, an) { an.fade(g, 0, 400); an.streg(r.k, 100, 900); }
            });

            api.del("udfoldet", {
                lag: 0, auto: true,
                fuld: function (g) {
                    /* Et lille, foldet enzym, en pil og den udfoldede kaede */
                    var gg = SV.g(g);
                    NK.BIL(gg, "b1-enzym", UD.x - 42 - 19, UD.y - 14, 38);
                    KV.pil(gg, UD.x - 22, UD.y, UD.x - 6, UD.y, F.daempet, 1.6, 8);
                    /* Bogens denaturerede enzym (30. nov. 2026) */
                    var u = NK.BIL(gg, "enzym-denatureret", UD.x - 4, UD.y - 34, 66);
                    return { g: gg, u: u };
                },
                byg: function (g, r, an) { an.pop(r.g, 0, 500); }
            });
        }
    };
}());
