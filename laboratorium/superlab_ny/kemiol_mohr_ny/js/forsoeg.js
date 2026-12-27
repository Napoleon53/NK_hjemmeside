/* =====================================================================
   forsoeg.js - det, der er saerligt for mohrtitreringen (NK.FORSOEG)

   De faelles filer (kemiol_faelles/js) spoerger her. Oevelsen har ingen
   dele: "b" er chipsene. Oejenskyllevandet er en aaben bonusopgave uden
   trin og staar i bonus.js.
     fast        koncentrationen af titranten staar paa flasken
     vejeglas    chipsene vejes af direkte i kolben
     udenEkstra  ingen frivillig ekstra titrering
     INDIKATORER de to paa hylden. En til er én linje her, en flaske i
                 opstilling.js og ordene i tekst.js (indikatorer)
   Resten er forklaret i de fire titreringer fra Kemiolympiaden.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, F = NK.FLASKER;
    function n() { return NK.MAALING.n.apply(null, arguments); }

    /* flaske: navnet i opstilling.js. foer og efter er indikatorens to former,
       nok er µmol i 9 af de 10 til 15 draaber, skift er µmol af formen efter,
       der farver hele kolben, og proever er farverne i panelet */
    var INDIKATORER = {
        dcf: { flaske: "indikator", foer: "DCF", efter: "AgDCF", nok: 0.26, dextrin: true,
               skift: function (c) { return 0.5 * n(c, "DCF", "AgDCF"); }, proever: [{ mM: { "DCF": 0.009 } }, { mM: { "AgDCF": 0.009 } }] },
        chromat: { flaske: "chromat", foer: "CrO42-", efter: "Ag2CrO4(s)", nok: 110, dextrin: false,
                   skift: function () { return 0.6; }, proever: [{ mM: { "CrO42-": 3 } }, { farve: { r: 196, g: 120, b: 84 } }] }
    };
    /* µg chips, ogsaa dem, vandet har trukket saltet ud af */
    function chips(c) { return n(c, "chips", "chipskrummer") + n(c, "chipsudvasket") / 0.987; }
    function chlorid(c) { return n(c, "Cl-", "AgCl(s)"); }
    /* Den indikator, der er i kolben (den, der er nok af), ellers null */
    function indikatorI(c) {
        return Object.keys(INDIKATORER).filter(function (k) { var i = INDIKATORER[k]; return n(c, i.foer, i.efter) > i.nok; })[0] || null;
    }
    function begyndt(c) {
        return Object.keys(INDIKATORER).filter(function (k) { var i = INDIKATORER[k]; return n(c, i.foer, i.efter) > 0.05 * i.nok; })[0] || null;
    }
    function harDextrin(c) { return n(c, "dextrin(s)") * 0.001 + n(c, "dextrin") > 30; }
    /* Kaliumchromat virker uden dextrin */
    function dextrinKlar(c) { var k = indikatorI(c); return harDextrin(c) || (!!k && !INDIKATORER[k].dextrin); }

    var FS = NK.FORSOEG = {
        id: "mohr",
        fast: { tal: F.c, tekst: "0,0500\u00a0M", ud: "c(AgNO₃)" },
        udenEkstra: true,
        vejeglas: "kolbe1",
        INDIKATORER: INDIKATORER,
        chips: chips, chlorid: chlorid, indikatorI: indikatorI, dextrinKlar: dextrinKlar,
        udtrukket: function (c) { return chips(c) > 0 && n(c, "chips", "chipskrummer") < 0.012 * chips(c); },
        masse: { stamme: false, ingenRest: true, stof: "chips", M: 1, min: 1.8, max: 2.2, skriv: 2, i: function (b) { return NK.MAALING.kolber(b); }, gram: function (c) { return chips(c) * 1e-6; } },
        kolonneAf: function (c) { var g = chips(c) * 1e-6; return g > 1.6 && g < 2.45 && n(c, "Na+") < 700 ? "b" : null; },
        /* mL oejenskyllevand i et glas uden chips (bonus.js) */
        oeje: function (c) { return chips(c) > 5e4 ? 0 : n(c, "Na+") / F.nacl(); },
        gal: function (c) { return chips(c) > 5e4 || (n(c, "Ag+", "AgCl(s)") > 5 && FS.oeje(c) < 1); },
        mangler: function (c) {
            if (B.volumen(c) < 38) return "ingenVand";
            if (!FS.udtrukket(c)) return "ikkeOploest";
            if (!indikatorI(c)) return "ingenIndikator";
            return dextrinKlar(c) ? null : "ingenDextrin";
        },
        titrant: function (c) { return n(c, "NO3-") / (F.c * 1000); },
        omslag: function (c) { var i = INDIKATORER[indikatorI(c)]; return !!i && n(c, i.efter) > i.skift(c); },
        /* Med kaliumchromat er der intet dextrin at tilsaette */
        skjult: function (x, b) { var c = b.g.kolbe1, k = x.id === "dex1" ? indikatorI(c) : null; return !!k && !INDIKATORER[k].dextrin; },
        trintekst: function (id, b) {
            var c = NK.MAALING.glas(b), k = id === "titrer1" && c ? indikatorI(c) : null;
            return k ? NK.TEKST.indikatorer[k].titrer : null;
        },
        skala: {
            trin: function (id) { return /^titrer/.test(id); }, maal: 1,
            saet: function (b) { var k = indikatorI(NK.MAALING.glas(b)), t = NK.TEKST.indikatorer[k]; return { proever: INDIKATORER[k].proever, navne: t.navne, nu: t.nu }; },
            nu: function (b) { var c = NK.MAALING.glas(b); return !c || !FS.kolonneAf(c) || !indikatorI(c) ? null : FS.omslag(c) ? 1 : 0; }
        },
        /* Aflaesningen ved start skrives foerst, naar alt er i kolben, og der roeres */
        foerStart: function (b, k) { var c = NK.MAALING.glas(b); return !c || !b.g.roerer.omroerer || !!FS.mangler(c, k.charAt(0)); },
        kraever: { b: 11 },
        nyeFlasker: function (b, liste) {
            F.nye();
            Object.keys(F.indhold).forEach(function (navn) {
                b.g[navn].indhold = NK.Stof.lav(F.indhold[navn]());
                liste.forEach(function (x) { if (x.navn === navn) x.indhold = F.indhold[navn](); });
            });
        },
        slut: [["pctb", "Salt i chips", "b"], ["bonus", "Bonus: Natriumchlorid i øjenskyllevand", "bonus"]],
        maalt: function () { return { b1m: 2.014, b1e: 2.014 * 13 / 58.44 / 50 * 1000 }; },
        pile: function (id, b, g) {
            var P = NK.TEKST.pil, M = NK.MAALING, c = FS.kolonneAf(g.kolbe1) && M.titrant(g.kolbe1) < 0.03 ? g.kolbe1 : null, i = c && begyndt(c);
            if (!c) return null;
            if (id === "vand1") return { tag: g.vand, til: [c, P.kommVand] };
            if (id === "ind1") return { tag: g[INDIKATORER[i || "dcf"].flaske], til: [c, P.indikator] };
            if (id === "dex1") return { tag: g.dextrin, til: [c, P.dextrin] };
            return id === "klar1" ? { stil: c } : null;
        },
        /* Sikker vejledning (kemiol_faelles/js/sikker.js): det naeste skridt */
        sikker: function (id, b, g, H) {
            var L = NK.TEKST.sikker.led, P = NK.TEKST.pil, M = NK.MAALING, c = g.kolbe1, x, i, k;
            if (id === "afvej1") return H.afvej(b, g.chips);
            if (/^(slut|forbrug|regn)/.test(id)) return null;
            if (id === "titrer1" && M.glas(b) === c && FS.kolonneAf(c) && M.titrant(c) >= 0.03) return H.under(b, c) || { hane: true };
            if (!FS.kolonneAf(c) || M.titrant(c) >= 0.03) return H.toem(b, c, L.vaad);
            if (H.V(c) < 45) return H.par(g.vand, c, { mL: 50, tekst: NK.TEKST.sikker.vand, led: L.vand });
            if ((x = H.buret(b, FS.kraever.b))) return x;
            if ((x = H.under(b, c))) return x;
            if (!FS.udtrukket(c)) return { vent: { gg: c, tekst: P.vent }, tekst: L.oploes };
            if (!indikatorI(c)) {
                /* Eleven vaelger selv. Pilen viser vejledningens indikator */
                i = begyndt(c);
                x = H.par(g[INDIKATORER[i || "dcf"].flaske], c, { tekst: P.indikator, led: i ? H.tekst(L.draaber, { navn: NK.TEKST.indikatorer[i].navn }) : L.indikator });
                if (!i) x.fri = Object.keys(INDIKATORER).map(function (y) { return { tag: g[INDIKATORER[y].flaske], maal: c }; });
                return x;
            }
            if (!dextrinKlar(c)) return H.par(g.dextrin, c, { tekst: P.dextrin, led: L.dextrin });
            k = NK.TEKST.indikatorer[indikatorI(c)];
            return { hane: true, hanetekst: id === "titrer1" ? NK.TEKST.sikker.haneTitrer : null, tekst: id === "titrer1" ? k.titrer : null };
        }
    };
}());
