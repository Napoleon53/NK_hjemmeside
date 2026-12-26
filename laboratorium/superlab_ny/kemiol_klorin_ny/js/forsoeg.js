/* =====================================================================
   forsoeg.js - det, der er saerligt for den iodometriske titrering

   Se kemiol_faelles/js/maaling.js og app.js for felterne. Slagsen af en
   portion afgoeres af det, der er i kolben, og ikke af, hvordan det kom
   derned: hvor meget diiod den har givet eller kan give (ox), og om der
   er chlor i den.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, F = NK.FLASKER;
    function n() { return NK.MAALING.n.apply(null, arguments); }

    /* Diiod i µmol, som portionen giver i alt, ogsaa det, der er titreret */
    function ox(c) { return 3 * n(c, "IO3-", "KIO3(s)") + n(c, "ClO-", "I2", "stivelseI2", "S4O62-"); }
    function klor(c) { return n(c, "ClO-", "Cl-"); }
    function iodid(c) { return n(c, "I-", "KI(s)") + 2 * n(c, "I2", "stivelseI2"); }
    function gram(c) { return n(c, "IO3-", "KIO3(s)") * 214e-6; }

    /* I overskud af iodid sidder diiod som I3-, og fortyndet er det gult og
       ikke orange. Boblens og glassets farve er den samme */
    NK.Stof.STOFFER.I2.farve = { r: 172, g: 112, b: 6 };

    var FS = NK.FORSOEG = {
        id: "kemiol2",
        ox: ox, iodid: iodid, klor: klor,
        masse: { stamme: true, stof: "KIO3(s)", M: 214.00, min: 0.65, max: 0.75, skriv: 0.7, i: function (b) { return [b.g.maalekolbe]; }, gram: gram },
        kolonneAf: function (c) {
            var x = ox(c), k = klor(c);
            if (k < 100) return x > 700 && x < 1150 ? "b" : null;
            return k > 1800 && k < 3400 ? "e" : null;
        },
        mangler: function (c, s) {
            if (s === "e" && ox(c) < 900 && n(c, "SO42-") > 100) return "klorVaek";
            if (iodid(c) < 5000) return "ingenKI";
            if (n(c, "SO42-") < 4000) return "ingenSyre";
            return null;
        },
        gal: function (c) { return ox(c) > 20 || klor(c) >= 100; },
        titrant: function (c) { return (n(c, "S2O32-") + 2 * n(c, "S4O62-")) / (F.c * 1000); },
        stivelse: function (c) { return n(c, "stivelse", "stivelseI2"); },
        diiod: function (c) { return n(c, "I2", "stivelseI2") / Math.max(1, B.volumen(c)); },
        /* Farveloes: stivelsen er i, og komplekset er vaek */
        omslag: function (c) { return FS.stivelse(c) > 2.5 && FS.diiod(c) < 0.004; },
        /* Under GUL mM diiod regnes farven for lysegul */
        GUL: 2.4,
        skala: {
            trin: function (id) { return /^gul[13]$|^titrer[24]$/.test(id); }, maal: 2,
            proever: [{ mM: { "I2": 20 } }, { mM: { "I2": 5 } }, { mM: { "I2": 1.3 } }],
            nu: function (b) { var c = NK.MAALING.glas(b), d = c ? FS.diiod(c) : 0; return !c || !FS.kolonneAf(c) || FS.stivelse(c) > 1 ? null : d > 8 ? 0 : d > FS.GUL ? 1 : 2; }
        },
        kraever: { b: 23, e: 27 },
        genskab: function (b, m) {
            var k = b.g.maalekolbe, mM = m / 214 / 0.25 * 1000;
            k.indhold = NK.Stof.lav({ V: 250, T: 20, mM: { "K+": mM, "IO3-": mM } });
            k.blandetV = 250;
        },
        /* Saltet er opløst, naar kolben er vendt ti gange */
        vedHaendelse: function (type, data) {
            if (type !== "vendt") return;
            var o = data.til.indhold, x = o.n["KIO3(s)"] || 0;
            if (x) { o.n["K+"] = (o.n["K+"] || 0) + x; o.n["IO3-"] = (o.n["IO3-"] || 0) + x; delete o.n["KIO3(s)"]; }
        },
        nyeFlasker: function (b, liste) {
            F.nye();
            Object.keys(F.indhold).forEach(function (navn) {
                b.g[navn].indhold = NK.Stof.lav(F.indhold[navn]());
                liste.forEach(function (x) { if (x.navn === navn) x.indhold = F.indhold[navn](); });
            });
        },
        slut: [["gam", "Natriumhypochlorit i klorinen"]],
        maalt: function () { var m = 0.702; return { s0m: m, b1e: m / 214 / 10 * 6 / F.c * 1000, e1e: 2 * F.klor * 2 / F.c }; },

        pile: function (id, b, g) {
            var P = NK.TEKST.pil, M = NK.MAALING, baad = NK.Stof.gram(g.baad.indhold, "KIO3(s)");
            function ren(s) { return M.kolber(b).filter(function (c) { return FS.kolonneAf(c) === s && M.titrant(c) < 0.03; })[0]; }
            if (id === "portion1" && baad > 0.3) return { tag: g.baad, til: [g.maalekolbe, P.haeld] };
            if (id === "skyl1") return { tag: g.vand, til: [g.baad, P.sproejt] };
            if (id === "skylv1" && B.volumen(g.baad) > 0.05) return { tag: g.baad, til: [g.maalekolbe, P.skyl] };
            if (id === "maerke") return { tag: g.vand, til: [g.maalekolbe, P.maerke] };
            if (id === "halvt") return { tag: g.vand, til: [g.maalekolbe, P.halvt] };
            if (id === "ki1" && ren("b")) return { tag: g.ki, til: [ren("b"), P.ki] };
            if (id === "ki3" && !b.baerer) return { tag: g.ki };
            if (/^klar[13]$/.test(id)) return { stil: ren(id === "klar1" ? "b" : "e") };
            if (/^stiv[13]$/.test(id) && M.glas(b)) return { tag: g.stivelse, til: [M.glas(b), P.stiv] };
            return null;
        },

        /* Sikker vejledning: hvad maa tages lige nu? (kemiol_faelles/js/sikker.js) */
        sikker: function (id, b, g, H) {
            var T = NK.TEKST.sikker, L = T.led, P = NK.TEKST.pil, M = NK.MAALING, V = H.V, k = g.maalekolbe, x;
            if (id === "afvej1") return H.afvej(b, g.kio3);
            if ((x = M.forkertGlas(b))) return H.par(x, k, { tekst: P.reddes });
            if (id === "portion1") return H.par(g.baad, k, { tekst: P.haeld });
            if (/^(skyl1|skylv1|halvt|maerke|vend)$/.test(id)) {
                if ((x = H.stamgalt(b, [g.baad]))) return x.par ? x : null;
                if (id === "skyl1") return H.par(g.vand, g.baad, { tekst: P.sproejt });
                if (id === "skylv1") return H.skylBaad(b, k);
                if (id === "halvt") return V(k) < 95 ? H.par(g.vand, k, { tekst: P.halvt, mL: 125 }) : { vent: { gg: k, tekst: P.vent } };
                if (id === "maerke") return H.par(g.vand, k, { tekst: P.maerke, mL: 250 });
                return H.vend(b);
            }
            if (id === "fyld" || id === "spids") return H.buret(b, FS.kraever.b);
            if (id === "fyldE") return H.buret(b, FS.kraever.e);
            if (/^(slut|forbrug|regn|gen)/.test(id)) return null;

            /* Resten er en titrering. Det foerste, der mangler, er det naeste */
            var s = /[34]$|^pip2$/.test(id) ? "e" : "b", u = M.glas(b);
            if (/^(gul|stiv|titrer)/.test(id) && u && u !== g.affald && FS.kolonneAf(u) === s && M.titrant(u) >= 0.03) {
                if ((x = H.under(b, u))) return x;
                if (FS.stivelse(u) <= 4) {
                    if (FS.diiod(u) < FS.GUL) return H.par(g.stivelse, u, { tekst: P.stiv, led: H.tekst(L.stiv, { glas: u.titel }) });
                    return { hane: true, tekst: L.gul };
                }
                return { hane: true, tekst: L.faerdig };
            }
            if ((x = H.buret(b, FS.kraever[s]))) return x;
            var c = M.kolber(b).filter(function (y) { return FS.kolonneAf(y) === s && M.titrant(y) < 0.03; })[0], o;
            function ki(c) { return H.par(g.ki, c, { tekst: P.ki, led: H.tekst(L.ki, { glas: c.titel }) }); }
            if (c && s === "e" && FS.mangler(c, s) === "klorVaek") return H.toem(b, c, H.tekst(NK.TEKST.husk.gal, { glas: c.titel }));
            if (!c) {
                /* En kolbe med kaliumiodid er begyndelsen paa en ny proeve af klorin */
                var ko = M.kolbehjaelp(b, { kol: s + "1" }), halv = function (y) { return s === "e" && iodid(y) > 100 && ox(y) < 20 && n(y, "SO42-") < 100 && M.titrant(y) < 0.03; };
                if (ko && ko.slags === "gal") return H.toem(b, ko.kolbe, ko.tekst);
                x = H.kolbe(b, s === "e" ? 1 : 0, halv);
                if (x.plan) return x.plan;
                if (s === "b") return H.pipette(b, g.pipette25, k, x.kolbe);
                if (g.pipette2.last) return H.pipette(b, g.pipette2, g.klorin, x.kolbe, L.klorin);
                if (iodid(x.kolbe) < 7600) return ki(x.kolbe);
                o = { glas: x.kolbe.titel };
                if (V(x.kolbe) < 20) return H.par(g.vand, x.kolbe, { mL: 25, tekst: T.vand, led: H.tekst(L.vand, o) });
                return H.pipette(b, g.pipette2, g.klorin, x.kolbe, L.klorin);
            }
            if (iodid(c) < 7600) return ki(c);
            if (n(c, "SO42-") < 8100) return H.opmaal(b, g.syre, "SO42-", T.stof["syre" + s], 10, c);
            return H.under(b, c) || { hane: true, hanetekst: /^(gul|titrer)/.test(id) ? T.haneTitrer : null, tekst: /^titrer/.test(id) ? L.gul : null };
        }
    };
}());
