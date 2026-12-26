/* =====================================================================
   forsoeg.js - det, der er saerligt for mohrtitreringen (NK.FORSOEG)

   De faelles filer (kemiol_faelles/js) spoerger her. "b" er oejenskylle-
   vandet i Del 1 og "e" chipsene i Del 2.
     fast        koncentrationen af titranten staar paa flasken, saa de to
                 dele er uafhaengige, og Del 1 beregner den ikke
     masse.del   den afvejede portion hoerer til "e" (chipsene)
     udenEkstra  ingen frivillig ekstra titrering
   Resten er forklaret i de fire titreringer fra Kemiolympiaden.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, F = NK.FLASKER;
    function n() { return NK.MAALING.n.apply(null, arguments); }

    /* µg chips, ogsaa dem, vandet har trukket saltet ud af */
    function chips(c) { return n(c, "chips", "chipskrummer") + n(c, "chipsudvasket") / 0.987; }
    function chlorid(c) { return n(c, "Cl-", "AgCl(s)"); }
    function indikator(c) { return n(c, "DCF", "AgDCF"); }
    /* 9 af de 10 til 15 draaber er nok */
    function harIndikator(c) { return indikator(c) > 0.26; }
    function harDextrin(c) { return n(c, "dextrin(s)") * 0.001 + n(c, "dextrin") > 30; }

    var FS = NK.FORSOEG = {
        id: "mohr",
        fast: { tal: F.c, tekst: "0,0500\u00a0M", ud: "c(AgNO₃)" },
        udenEkstra: true,
        chips: chips, chlorid: chlorid, harIndikator: harIndikator, harDextrin: harDextrin,
        udtrukket: function (c) { return chips(c) > 0 && n(c, "chips", "chipskrummer") < 0.012 * chips(c); },
        masse: { del: "e", stamme: false, ingenRest: true, stof: "chips", M: 1, min: 1.8, max: 2.2, skriv: 2, i: function (b) { return NK.MAALING.kolber(b); }, gram: function (c) { return chips(c) * 1e-6; } },
        kolonneAf: function (c) {
            var g = chips(c) * 1e-6, na = n(c, "Na+");
            if (g > 0.05) return g > 1.6 && g < 2.45 && na < 700 ? "e" : null;
            return na > 640 && na < 900 ? "b" : null;
        },
        gal: function (c) { return chips(c) > 5e4 || n(c, "Na+") > 20 || n(c, "Ag+", "AgCl(s)") > 5; },
        mangler: function (c, s) {
            if (B.volumen(c) < (s === "b" ? 20 : 38)) return "ingenVand";
            if (s === "e" && !FS.udtrukket(c)) return "ikkeOploest";
            if (!harIndikator(c)) return "ingenIndikator";
            return harDextrin(c) ? null : "ingenDextrin";
        },
        titrant: function (c) { return n(c, "NO3-") / (F.c * 1000); },
        /* Den del af indikatoren, der er lyseroed */
        lyseroed: function (c) { var i = indikator(c); return i > 0.02 ? n(c, "AgDCF") / i : 0; },
        omslag: function (c) { return FS.lyseroed(c) > 0.5; },
        skala: {
            trin: function (id) { return /^titrer/.test(id); }, maal: 1,
            proever: [{ mM: { "DCF": 0.009 } }, { mM: { "AgDCF": 0.009 } }],
            nu: function (b) { var c = NK.MAALING.glas(b); return !c || !FS.kolonneAf(c) || !harIndikator(c) ? null : FS.omslag(c) ? 1 : 0; }
        },
        /* Aflaesningen ved start skrives foerst, naar alt er i kolben, og der roeres */
        foerStart: function (b, k) { var c = NK.MAALING.glas(b); return !c || !b.g.roerer.omroerer || !!FS.mangler(c, k.charAt(0)); },
        kraever: { b: 17, e: 11 },
        nyeFlasker: function (b, liste) {
            F.nye();
            Object.keys(F.indhold).forEach(function (navn) {
                b.g[navn].indhold = NK.Stof.lav(F.indhold[navn]());
                liste.forEach(function (x) { if (x.navn === navn) x.indhold = F.indhold[navn](); });
            });
        },
        slut: [["pctb", "Natriumchlorid i øjenskyllevand", "b"], ["pcte", "Natriumchlorid i chips", "e"]],
        maalt: function () { return { b1e: F.nacl() * 5 / 50, e1m: 2.014, e1e: 2.014 * 13 / 58.44 / 50 * 1000 }; },
        pile: function (id, b, g) {
            var P = NK.TEKST.pil, M = NK.MAALING, s = /3$/.test(id) ? "e" : "b";
            var c = M.kolber(b).filter(function (x) { return FS.kolonneAf(x) === s && M.titrant(x) < 0.03; })[0];
            function tom() { return M.kolber(b).filter(function (x) { return B.volumen(x) < 1 && !B.fastIalt(x); })[0]; }
            if (id === "pip1" && !b.baerer && !g.pipette5.last && !g.pipette5.svaev) return { tag: g.pipette5 };
            if (id === "portion3" && NK.Stof.gram(g.baad.indhold, "chips") > 1.5 && tom()) return { tag: g.baad, til: [tom(), P.haeld] };
            if (/^vand/.test(id) && c) return { tag: g.vand, til: [c, P.kommVand] };
            if (/^ind/.test(id) && c) return { tag: g.indikator, til: [c, P.indikator] };
            if (/^dex/.test(id) && c) return { tag: g.dextrin, til: [c, P.dextrin] };
            if (/^klar/.test(id)) return { stil: c };
            return null;
        },
        /* Sikker vejledning (kemiol_faelles/js/sikker.js): det naeste skridt */
        sikker: function (id, b, g, H) {
            var T = NK.TEKST.sikker, L = T.led, P = NK.TEKST.pil, M = NK.MAALING, V = H.V, x, o;
            if (/^afvej/.test(id)) return H.afvej(b, g.chips);
            if (id === "fyld" || id === "spids") return H.buret(b, FS.kraever.b);
            if (id === "fyldE") return H.buret(b, 24);
            if (/^(slut|forbrug|regn)/.test(id)) return null;

            var s = /3$/.test(id) ? "e" : "b", u = M.glas(b);
            if (/^titrer/.test(id) && u && u !== g.affald && FS.kolonneAf(u) === s && M.titrant(u) >= 0.03) return H.under(b, u) || { hane: true };
            if ((x = H.buret(b, FS.kraever[s]))) return x;
            var c = M.kolber(b).filter(function (y) { return FS.kolonneAf(y) === s && M.titrant(y) < 0.03; })[0];
            if (!c) {
                var ko = M.kolbehjaelp(b, { kol: s + "1" });
                if (ko && ko.slags === "gal") return H.toem(b, ko.kolbe, ko.tekst);
                x = H.kolbe(b, s === "e" ? 1 : 0);
                if (x.plan) return x.plan;
                if (s === "b") return H.pipette(b, g.pipette5, g.oeje, x.kolbe, L.oeje);
                return NK.Stof.gram(g.baad.indhold, "chips") > 1 ? H.par(g.baad, x.kolbe, { tekst: P.haeld, led: H.tekst(L.portion, { glas: x.kolbe.titel }) }) : null;
            }
            o = { glas: c.titel };
            if (V(c) < (s === "b" ? 25 : 45)) return H.par(g.vand, c, { mL: s === "b" ? 30 : 50, tekst: T["vand" + s], led: H.tekst(L["vand" + s], o) });
            if (s === "e") {
                if ((x = H.under(b, c))) return x;
                if (!FS.udtrukket(c)) return { vent: { gg: c, tekst: P.vent }, tekst: L.oploes };
            }
            if (!harIndikator(c)) return H.par(g.indikator, c, { tekst: P.indikator, led: H.tekst(L.indikator, o) });
            if (!harDextrin(c)) return H.par(g.dextrin, c, { tekst: P.dextrin, led: H.tekst(L.dextrin, o) });
            return H.under(b, c) || { hane: true, hanetekst: /^titrer/.test(id) ? T.haneTitrer : null };
        }
    };
}());
