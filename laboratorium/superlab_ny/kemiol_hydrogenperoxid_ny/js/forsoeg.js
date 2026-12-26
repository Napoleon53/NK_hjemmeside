/* =====================================================================
   forsoeg.js - det, der er saerligt for titreringen med permanganat

   Se kemiol_faelles/js/maaling.js og app.js for felterne. Slagsen af en
   portion afgoeres af det, der er i kolben: Kaliumioner, der ikke kom fra
   buretten, er fra kaliumoxalat, og natriumionerne er fra flasken med
   hydrogenperoxid. Begge dele bliver i kolben under hele titreringen.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, F = NK.FLASKER;
    function n() { return NK.MAALING.n.apply(null, arguments); }

    function mangan(c) { return n(c, "MnO4-", "Mn2+"); }
    /* Kaliumoxalat i µmol, som blev haeldt i, ogsaa det, der er titreret */
    function ox0(c) { return (n(c, "K+") + 2 * n(c, "K2C2O4(s)") - mangan(c)) / 2; }
    function ox(c) { return n(c, "C2O42-", "K2C2O4(s)"); }

    var FS = NK.FORSOEG = {
        id: "kemiol3",
        ox0: ox0, ox: ox,
        temp: function (c) { return c && c.indhold ? c.indhold.T : 20; },
        masse: { stamme: false, stof: "K2C2O4(s)", M: 184.23, min: 0.15, max: 0.2, skriv: 0.175, i: function (b) { return NK.MAALING.kolber(b); }, gram: function (c) { return ox0(c) * 184.23e-6; } },
        kolonneAf: function (c) {
            var x = ox0(c), na = n(c, "Na+");
            if (na < 5) return x > 650 && x < 1400 ? "b" : null;
            return x < 100 && na < 40 ? "e" : null;
        },
        gal: function (c) { return ox0(c) > 30 || n(c, "Na+") >= 5; },
        mangler: function (c, s) {
            if (n(c, "SO42-") < 15000) return "ingenSyre";
            if (s === "b") {
                if (n(c, "K2C2O4(s)") > 8) return "ikkeOploest";
                if (FS.temp(c) < 55) return "forKold";
            }
            return null;
        },
        titrant: function (c) { return mangan(c) / (F.c * 1000); },
        /* Permanganat i mM: 0,006 mM ses som svagt lyserødt */
        violet: function (c) { return n(c, "MnO4-") / Math.max(1, B.volumen(c)); },
        omslag: function (c) { return FS.violet(c) > 0.006 && ox(c) < 15 && n(c, "H2O2") < 15; },
        /* Temperaturen maales, foer buretten aflaeses ved start */
        foerStart: function (b, k) { return k === "b1" && !(b.g.termometer.i === NK.MAALING.glas(b) && b.g.termometer.T >= 60); },
        kraever: { b: 24, e: 21 },
        nyeFlasker: function (b, liste) {
            F.nye();
            Object.keys(F.indhold).forEach(function (navn) {
                b.g[navn].indhold = NK.Stof.lav(F.indhold[navn]());
                liste.forEach(function (x) { if (x.navn === navn) x.indhold = F.indhold[navn](); });
            });
        },
        slut: [["pct", "Hydrogenperoxid i flasken"]],
        maalt: function () { var m = 0.176; return { b1m: m, b1e: m / 184.23 * 0.4 / F.c * 1000, e1e: F.h2o2() * 0.4 / (F.c * 1000) }; },

        pile: function (id, b, g) {
            var P = NK.TEKST.pil, M = NK.MAALING, baad = NK.Stof.gram(g.baad.indhold, "K2C2O4(s)");
            function ren(s) { return M.kolber(b).filter(function (c) { return FS.kolonneAf(c) === s && M.titrant(c) < 0.03; })[0]; }
            function tom() { return M.kolber(b).filter(function (c) { return B.volumen(c) < 1; })[0]; }
            if (id === "portion1" && baad > 0.12 && tom()) return { tag: g.baad, til: [tom(), P.haeld] };
            if (id === "skyl1") return { tag: g.vand, til: [g.baad, P.sproejt] };
            if (id === "skylv1" && B.volumen(g.baad) > 0.05 && ren("b")) return { tag: g.baad, til: [ren("b"), P.skyl] };
            if (id === "varm1") return B.volumen(g.maaleglas) > 5 ? { tag: g.maaleglas, til: ren("b") ? [ren("b"), P.varm] : null } : { tag: g.kedel, til: [g.maaleglas, P.maal] };
            if (/^klar[13]$/.test(id)) return { stil: ren(id === "klar1" ? "b" : "e") };
            if (id === "temp1" && M.glas(b) && g.termometer.i !== M.glas(b)) return { tag: g.termometer, til: [M.glas(b), P.temp] };
            if (id === "pip1" && !b.baerer && !g.pipette1.last && !g.pipette1.svaev) return { tag: g.pipette1 };
            return null;
        },

        /* Sikker vejledning: hvad maa tages lige nu? (kemiol_faelles/js/sikker.js) */
        sikker: function (id, b, g, H) {
            var T = NK.TEKST.sikker, L = T.led, P = NK.TEKST.pil, M = NK.MAALING, V = H.V, mg = g.maaleglas, x, o;
            if (/^afvej/.test(id)) return H.afvej(b, g.oxalat);
            if (id === "fyld" || id === "spids") return H.buret(b, FS.kraever.b);
            if (id === "fyldE") return H.buret(b, FS.kraever.e);
            if (/^(slut|forbrug|regn|gen)/.test(id)) return null;

            var s = /[34]$|^pip1$/.test(id) ? "e" : "b", u = M.glas(b);
            if (/^(foerste|titrer)/.test(id) && u && u !== g.affald && FS.kolonneAf(u) === s && M.titrant(u) >= 0.03) {
                if ((x = H.under(b, u))) return x;
                /* De foerste mL er laenge om at miste farven */
                if (id === "foerste1" && M.titrant(u) > 1.5) return { vent: { gg: u, tekst: T.ventFarve } };
                return id === "foerste1" ? { hane: true, hanetekst: T.haneFoerste } : { hane: true };
            }
            if ((x = H.buret(b, FS.kraever[s]))) return x;
            var c = M.kolber(b).filter(function (y) { return FS.kolonneAf(y) === s && M.titrant(y) < 0.03; })[0];
            if (!c) {
                var ko = M.kolbehjaelp(b, { kol: s + "1" });
                if (ko && ko.slags === "gal") return H.toem(b, ko.kolbe, ko.tekst);
                x = H.kolbe(b, s === "e" ? 1 : 0);
                if (x.plan) return x.plan;
                if (s === "e") return H.pipette(b, g.pipette1, g.h2o2, x.kolbe, L.h2o2);
                return NK.Stof.gram(g.baad.indhold, "K2C2O4(s)") > 0.05 ? H.par(g.baad, x.kolbe, { tekst: P.haeld, led: H.tekst(L.portion, { glas: x.kolbe.titel }) }) : null;
            }
            o = { glas: c.titel };
            if (s === "b") {
                if ((x = H.skylBaad(b, c))) return x;
                /* Baaden er ren, men skyllevandet mangler i kolben */
                if (V(c) < 1) return H.par(g.vand, g.baad, { tekst: P.sproejt });
            }
            if (n(c, "SO42-") < 24500) return H.opmaal(b, g.syre, "SO42-", T.stof.syre, 15, c);
            if (s === "e") {
                if (V(c) < 50.5) return H.par(g.vand, c, { mL: 66, tekst: T.vand, led: H.tekst(L.vand, o) });
                return H.under(b, c) || { hane: true, hanetekst: /^titrer/.test(id) ? T.haneTitrer : null };
            }
            /* Varmt vand: foerste gang 50 mL, og mere, hvis kolben er blevet for kold */
            var iBrug = g.termometer.i === c, T0 = FS.temp(c), kold = V(c) < 53 || T0 < (/^(varm1|klar1)$/.test(id) ? 56 : 60.5);
            if (kold) {
                if (V(mg) > 0.3 && n(mg, "SO42-", "H2O2", "MnO4-") > 20) return H.toem(b, mg, L.andet);
                if (V(mg) > 0.3 && FS.temp(mg) < 62) return H.toem(b, mg, L.koldt);
                if (V(mg) > 40) return H.par(mg, c, { tekst: P.varm, led: H.tekst(L.varm, o) });
                return H.par(g.kedel, mg, { mL: 50, tekst: P.maal, led: H.tekst(V(c) < 53 ? L.kedel : L.mere, o) });
            }
            if ((x = H.under(b, c))) return x;
            if (n(c, "K2C2O4(s)") > 8) return { vent: { gg: c, tekst: P.vent }, tekst: L.oploes };
            if (T0 > 81.5) return { vent: { gg: c, tekst: T.ventKoel } };
            if (id === "temp1") return iBrug ? { vent: { gg: g.termometer, tekst: T.ventT } } : H.par(g.termometer, c, { tekst: P.temp, led: H.tekst(L.temp, o) });
            return { hane: true, hanetekst: id === "foerste1" ? T.haneFoerste : /^titrer/.test(id) ? T.haneTitrer : null };
        }
    };
}());
