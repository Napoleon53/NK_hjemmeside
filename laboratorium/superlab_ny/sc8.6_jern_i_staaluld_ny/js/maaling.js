/* =====================================================================
   maaling.js - vejningen, aflaesningerne og beregningen i sc8.6

   Journalen »jern« (M12, laboratoriet/js/journal.js) har de fire poster,
   den gamle sc8.6's skema havde: m(staaluld), V(start), V(slut) og
   jernindholdet. De tre foerste er MAALINGER - noteret af det, eleven
   goer, og bedoemt mod verden i det oejeblik, de noteres. Det fjerde er
   elevens eget regnestykke, og dets facit regnes af elevens egne tre tal,
   saa en elev, der glemte at nulstille buretten, faar sit eget rigtige
   svar og ser bagefter, hvor det gik galt. De syv fejltyper og deres hint
   er den gamle sc8.6's (og _journal.html's); ordene staar i js/tekst.js.

   VEJNINGEN noteres, naar vejebaaden haeldes i kolben: det er den masse,
   vaegten viste (tre decimaler). Haeldes der mere i, laegges det til.

   AFLAESNINGEN er elevens handling (K8's beslutning, som den gamle): et
   klik paa knappen Aflaes (tasten A) eller paa buretten skriver den i
   skemaet. Motoren ved, hvad buretten viser (bord.buretAflaesning, rundet
   til 0,05 mL), men skriver det ingen steder - det goer eleven. Hvilken
   af de to det er, spoerges bordet om: er der titrant i kolben (mangan i
   en hvilken som helst form), er det V(slut), ellers V(start). Begge kan
   tages om, til jernindholdet er beregnet. En menisk over nulstregen kan
   ikke aflaeses, og hanen skal vaere lukket.

   GLEMT V(start) (den gamle sc8.6's glemtStart): lander den foerste
   titrant i kolben, uden at buretten er aflaest, skriver Kemichael den op
   (udloeseren i js/forloeb.js). Tallet er verdens: det, buretten viser nu,
   minus det, der er loebet i kolben. Stod menisken over nulstregen, skriver
   han 0,00, og resultatet bliver for lavt - som i den gamle.

   OEJEBLIKSBILLEDET (K8's anden session): med hver aflaesning gemmer
   journalen buretten, kolben og det glas, der stod under buretten, som
   opskrifter. Tegneserien (js/serie.js) tegner ruderne for V(start) og
   V(slut) af dem og regner fejlene af kolben ved V(slut).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = NK.Stof;
    var B = NK.Beholder;
    var T = function (n) { return NK.TEKST.maaling[n]; };
    var BT = function () { return NK.TEKST.beregning; };

    var C = 0.0200;           /* M, flaskens KMnO4 */
    var M_FE = 55.85;         /* g/mol, som i skemaet */

    function afrund(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }
    function komma(x, d) { return NK.Journal.komma(x, d); }
    function jernprocent(m, v0, v1) { return 5 * C * (v1 - v0) / 1000 * M_FE / m * 100; }
    function mFe(v0, v1) { return 5 * C * afrund(v1 - v0, 2) / 1000 * M_FE; }

    /* Mangan i glasset i µmol, i en hvilken som helst form: titranten */
    function mangan(gg) {
        if (!gg || !gg.indhold) return 0;
        var o = B.samlet(gg), n = 0;
        Object.keys(o.n).forEach(function (x) {
            var s = St.STOFFER[x];
            if (s && s.atomer && s.atomer.Mn) n += o.n[x] * s.atomer.Mn;
        });
        return n;
    }

    var M = {
        /* Det, verden viste, da noget blev noteret - journalens facit */
        aflaest: {},
        /* Massen, der er haeldt i kolben fra vejebaaden */
        masse: 0,

        nulstil: function () { M.aflaest = {}; M.masse = 0; },

        buret: function (bord) { return bord.g.buret || null; },
        kolbe: function (bord) { return bord.g.kolbe || null; },

        /* Er der titrant i kolben? Én draabe er 1 µmol */
        titreret: function (bord) { return mangan(M.kolbe(bord)) > 0.5; },

        /* mL titrant i kolben, regnet af manganet */
        titrantMl: function (bord) { return mangan(M.kolbe(bord)) / (C * 1000); },

        beregnet: function () { return M.journal.rigtig("procent") === true; },

        /* Kan buretten aflaeses nu? { ok } eller { ok: false, grund } */
        kan: function (bord) {
            var bu = M.buret(bord);
            if (!bu) return { ok: false, grund: "tom" };
            if (M.beregnet()) return { ok: false, grund: "beregnet" };
            var a = bord.buretAflaesning(bu);
            if (!a) return { ok: false, grund: "tom" };
            if (bu.taendt) return { ok: false, grund: "aaben" };
            if (a.over) return { ok: false, grund: "over" };
            return { ok: true, a: a };
        },

        /* Knappen Aflaes, tasten A og et klik paa buretten */
        aflaes: function (side) {
            var bord = side.bord(), k = M.kan(bord);
            if (!k.ok) { side.besked(T(k.grund), k.grund === "beregnet" ? "info" : "advarsel"); return null; }
            var id = M.titreret(bord) ? "vSlut" : "vStart";
            M.aflaest[id] = k.a.R;
            var post = M.journal.noter(id, k.a.R, bord);
            side.besked(T(id === "vStart" ? "start" : "slut").replace("{V}", komma(k.a.R, 2)), "gjort");
            if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
            return post;
        },

        /* Vejebaaden er haeldt i kolben (haendelsen »fast«) */
        vedFast: function (data, side) {
            var bord = side.bord();
            if (!data || data.til !== M.kolbe(bord) || !data.fra || data.fra.type.navn !== "vejebaad") return null;
            if (!(data.g > 0.0005)) return null;
            M.masse = afrund(M.masse + data.g, 3);
            M.aflaest.mStaal = M.masse;
            var post = M.journal.noter("mStaal", M.masse, bord);
            side.besked(T("masse").replace("{m}", komma(M.masse, 3)), "gjort");
            return post;
        },

        /* Titrant i kolben uden V(start): Kemichael skriver den op (js/forloeb.js).
           Det, buretten viste, foer det loeb: aflaesningen nu minus det, der
           er i kolben. Over nulstregen skriver han 0,00. */
        glemtStart: function (bord) {
            var bu = M.buret(bord), a = bu ? bord.buretAflaesning(bu) : null;
            if (!a || M.journal.post("vStart")) return null;
            var foer = a.raa - M.titrantMl(bord);
            var R = Math.round(Math.max(0, foer) / 0.05) * 0.05;
            R = afrund(R, 2);
            M.overNul = foer < -0.03;
            M.aflaest.vStart = R;
            /* Oejebliksbilledet siger, at det var ham (tegneseriens roede rude) */
            M.laererSkriver = true;
            try { return M.journal.noter("vStart", R, bord); }
            finally { M.laererSkriver = false; }
        },

        /* Hanens fart: fin, indtil V(start) er noteret (den gamle sc8.6's
           nulFlow, saa det er let at ramme 0), og saa den, eleven vaelger */
        opdater: function (side) {
            var bord = side.bord(), bu = M.buret(bord);
            if (!bu) return;
            var start = !!M.journal.post("vStart");
            if (!start) bord.buretFart(bu, "fin");
            else if (bu.fart === "fin") bord.buretFart(bu, M.valgtFart || "langsom");
        },

        saetFart: function (side, fart) {
            var bord = side.bord(), bu = M.buret(bord);
            if (!bu || !M.journal.post("vStart")) return false;
            M.valgtFart = fart;
            if (bord.buretFart(bu, fart)) side.besked(T("fart")[fart], "info", 1.6);
            return true;
        },

        /* Panelets kort ved buretten: knapperne, og hvornaar de kan bruges */
        visKort: function (side) {
            var bord = side.bord(), bu = M.buret(bord);
            var k = M.kan(bord), start = !!M.journal.post("vStart");
            var af = NK.el("aflaesknap");
            if (af) {
                /* Knappen blinker, naar en aflaesning ventes: buretten er
                   tappet af, eller endepunktet er naaet (den gamle sc8.6) */
                var venter = !start ? !!(bu && Math.abs(bu.type.nominel - B.volumen(bu)) < 0.5)
                    : !!(side.forloeb && side.forloeb.flag("endepunkt") && !M.journal.post("vSlut"));
                af.classList.toggle("klar", k.ok && venter);
                af.setAttribute("aria-disabled", k.ok ? "false" : "true");
            }
            var dr = NK.el("draabeknap");
            if (dr) dr.setAttribute("aria-disabled", bu && !bu.taendt && B.volumen(bu) >= bu.type.draabe ? "false" : "true");
            var hk = NK.el("haneknap");
            if (hk) NK.saetTekst("haneknap-tekst", bu && bu.taendt ? "Luk hanen" : "Åbn hanen");
            var fr = NK.el("fart-raekke");
            if (fr) {
                fr.hidden = !start;
                ["langsom", "hurtig"].forEach(function (f) {
                    var b = NK.el("fart-" + f);
                    if (b) b.setAttribute("aria-pressed", bu && bu.fart === f ? "true" : "false");
                });
            }
        }
    };

    /* ----- Journalen »jern« --------------------------------------------- */
    M.journal = NK.Journal.lav({
        id: "jern",
        kraevede: ["mStaal", "vStart", "vSlut", "procent"],
        /* Maalingerne bedoemmes mod verden: det, der stod, da de blev noteret */
        facit: function (id) { return M.aflaest[id]; },
        /* K8's anden session: oejebliksbilledet, tegneserien (js/serie.js)
           tegner aflaesningerne af. Buretten, kolben og det glas, der stod
           under buretten, som de var, da eleven aflaeste - opskrifter i ren
           data (Stof.opskrift), saa de gemmes med journalen (M6) og kan
           tegnes, efter at bordet er ryddet. laerer: Kemichael skrev
           V(start) op (glemtStart), og overNul: menisken stod over
           nulstregen. Vejningen har intet billede: vejebaaden er tom, naar
           massen noteres, og ruden regner den af massen. */
        billede: function (id, bord) {
            if (id !== "vStart" && id !== "vSlut") return null;
            var bu = M.buret(bord), kb = M.kolbe(bord);
            var under = bu ? bord.underBuret(bu) : null;
            function glas(gg) {
                if (!gg) return null;
                return {
                    navn: gg.navn, p: { x: gg.p.x, y: gg.p.y, v: gg.p.v || 0 },
                    opl: St.opskrift(gg.indhold), lag: gg.lag ? St.opskrift(gg.lag) : null,
                    underBuret: !!(bu && gg.underBuret === bu),
                    paa: gg.paa ? gg.paa.navn : null
                };
            }
            return {
                buret: bu && bu.indhold ? St.opskrift(bu.indhold) : null,
                kolbe: glas(kb),
                under: under && under !== kb ? glas(under) : null,
                laerer: !!M.laererSkriver,
                overNul: !!(M.laererSkriver && M.overNul)
            };
        },
        tolerance: 0.026,
        poster: {
            mStaal: { navn: "m(ståluld)", enhed: "g", dec: 3, tal: true, tolerance: 0.0006 },
            vStart: { navn: "V(start)", enhed: "mL", dec: 2, tal: true },
            vSlut: { navn: "V(slut)", enhed: "mL", dec: 2, tal: true },
            procent: {
                enhed: "%", dec: 1,
                af: ["mStaal", "vStart", "vSlut"],
                facit: function (m, v0, v1) { return mFe(v0, v1) / m * 100; },
                tolerance: { rel: 0.01, abs: 0.5 },
                fejl: [
                    { id: "broek", udtryk: function (m, v0, v1, f) { return f / 100; }, tolerance: { abs: 0.006, rel: 0.01 } },
                    { id: "gram", udtryk: function (m, v0, v1) { return mFe(v0, v1); }, tolerance: { abs: 0.0015, rel: 0.02 } },
                    { id: "slut", udtryk: function (m, v0, v1) { return v0 > 0.3 ? jernprocent(m, 0, v1) : null; }, tolerance: { abs: 0.3, rel: 0.004 } },
                    { id: "omvendt", udtryk: function (m, v0, v1) { var x = mFe(v0, v1); return x > 0 ? m / x * 100 : null; }, tolerance: 0.3 },
                    { id: "fem", udtryk: function (m, v0, v1, f) { return f / 5; }, tolerance: { abs: 0.2, rel: 0.02 } },
                    { id: "femDiv", udtryk: function (m, v0, v1, f) { return f / 25; }, tolerance: { abs: 0.08, rel: 0.03 } },
                    { id: "ml", udtryk: function (m, v0, v1, f) { return f > 0 ? [f * 1000, f * 200] : null; }, tolerance: { rel: 0.02 } },
                    { id: "ml", udtryk: function (m, v0, v1, f) { return f > 0 ? f / 100000 : null; }, tolerance: { rel: 0.03 } }
                ]
            }
        }
    });

    /* Ordene fra tekst.js skrives ind i posterne */
    (function () {
        var b = BT(), P = M.journal.valg.poster;
        P.procent.hint = b.hint;
        P.procent.tom = b.tom;
        P.procent.fejl.forEach(function (f) { f.hint = b[f.id]; });
        Object.keys(b.navn).forEach(function (id) { if (P[id] && id !== "procent") P[id].navn = b.navn[id]; });
    }());

    M.komma = komma;
    M.jernprocent = jernprocent;
    M.C = C;
    NK.REGNEVINDUE.tal(M);
    NK.MAALING = M;
}());
