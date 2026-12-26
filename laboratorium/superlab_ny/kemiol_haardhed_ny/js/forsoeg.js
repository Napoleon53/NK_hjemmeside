/* =====================================================================
   forsoeg.js - det, der er saerligt for titreringen med EDTA

   Se kemiol_faelles/js/maaling.js og app.js for felterne. Slagsen af en
   portion afgoeres af det, der er i kolben: Postevandet har
   magnesiumioner, som ikke kom fra buretten. Alt magnesium fra buretten
   er bundet til EDTA i forholdet MGY : c.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, F = NK.FLASKER;
    function n() { return NK.MAALING.n.apply(null, arguments); }

    function edta(c) { return n(c, "H2Y2-", "CaY2-", "MgY2-"); }
    function mL(c) { return edta(c) / (F.c * 1000 + F.MGY); }
    function calcium(c) { return n(c, "Ca2+", "CaCO3(s)", "CaY2-", "CaEBT"); }
    /* Magnesium fra postevandet i µmol */
    function mg(c) { return n(c, "Mg2+", "MgY2-", "MgEBT") - mL(c) * F.MGY; }
    /* Metalioner, som EDTA mangler at binde */
    function frit(c) { return n(c, "Ca2+", "Mg2+", "CaEBT", "MgEBT"); }
    function ind(c) { return n(c, "EBT", "MgEBT", "CaEBT") + n(c, "EBT-blanding") * 0.005 / 461.4; }

    var FS = NK.FORSOEG = {
        id: "kemiol4",
        calcium: calcium, mg: mg, frit: frit, ind: ind,
        masse: { stamme: true, ingenRest: true, stof: "CaCO3(s)", M: 100.09, min: 0.18, max: 0.22, skriv: 0.2, i: function (b) { return [b.g.baeger, b.g.maalekolbe]; }, gram: function (c) { return n(c, "Ca2+", "CaCO3(s)") * 100.09e-6; } },
        kolonneAf: function (c) {
            var ca = calcium(c), m = mg(c);
            if (m < 5) return ca > 150 && ca < 240 ? "b" : null;
            return m > 14 && m < 24 && ca > 130 && ca < 190 ? "e" : null;
        },
        mangler: function (c) {
            if (n(c, "NH3") < 15000) return "ingenPuffer";
            if (ind(c) < 0.1) return "ingenIndikator";
            return null;
        },
        titrant: mL,
        /* Postevandet kommer i to gange: den foerste halvdel er i */
        halv: function (c, s) { return s === "e" && mg(c) > 6 && mg(c) < 12.5 && calcium(c) < 95; },
        halvFra: function (b, c) { return b.g.pipette25.last ? { til: [c, NK.TEKST.sikker.toemPip] } : { tag: b.g.pipette25, til: [b.g.postevand, NK.TEKST.sikker.fyldPip] }; },
        gal: function (c) { return calcium(c) + mg(c) > 20; },
        /* Hvor stor en del af indikatoren er fri og dermed blaa? */
        blaa: function (c) { var i = n(c, "EBT", "MgEBT", "CaEBT"); return i > 0 ? n(c, "EBT") / i : 0; },
        omslag: function (c) { return n(c, "NH3") > 5000 && ind(c) > 0.1 && FS.blaa(c) > 0.85; },
        kraever: { b: 26, e: 23 },
        genskab: function (b, m) {
            var k = b.g.maalekolbe, mM = m / 100.09 / 0.25 * 1000;
            k.indhold = NK.Stof.lav({ V: 250, T: 20, mM: { "Ca2+": mM, "Cl-": 40, "H+": 40 - 2 * mM } });
            k.blandetV = 250;
        },
        /* Naar baegerglasset toemmes i maalekolben, bliver der lidt af
           opløsningen paa glasset. Derfor skal det skylles */
        vedHaendelse: function (type, data, b) {
            var g = b.g, fra = data && data.fra, til = data && data.til, k, x;
            /* EDTA og postevandet raekker til saa mange titreringer, det skal vaere */
            if (fra && ((fra === g.titrant && B.volumen(fra) < 60) || (fra === g.postevand && B.volumen(fra) < 55))) fra.indhold = NK.Stof.lav(F.indhold[fra.navn]());
            if (type !== "haeldt" || fra !== g.baeger || til !== g.maalekolbe) return;
            if (B.volumen(fra) > 0.5 || B.volumen(til) - data.mL > 1 || calcium(til) < 1200) return;
            x = NK.Stof.del(til.indhold, B.volumen(til) * 0.025);
            if (!fra.indhold) fra.indhold = x; else NK.Stof.bland(fra.indhold, x);
        },
        nyeFlasker: function (b, liste) {
            F.nye();
            Object.keys(F.indhold).forEach(function (navn) {
                b.g[navn].indhold = NK.Stof.lav(F.indhold[navn]());
                liste.forEach(function (x) { if (x.navn === navn) x.indhold = F.indhold[navn](); });
            });
        },
        slut: [["haard", "Vandets hårdhed"]],
        maalt: function () { var m = 0.2; return { s0m: m, b1e: m / 100.09 / 10 * 1000 / F.c, e1e: 50 * (F.ca + F.mg) / 1000 / F.c }; },

        pile: function (id, b, g) {
            var P = NK.TEKST.pil, M = NK.MAALING, baad = NK.Stof.gram(g.baad.indhold, "CaCO3(s)");
            function ren(s) { return M.kolber(b).filter(function (c) { return FS.kolonneAf(c) === s && M.titrant(c) < 0.03; })[0]; }
            if (id === "portion1" && baad > 0.12) return { tag: g.baad, til: [g.baeger, P.haeld] };
            if (id === "vand1") return { tag: g.vand, til: [g.baeger, P.vand1] };
            /* Er syren maalt op, skal den fra maaleglasset og over i baegerglasset */
            if (id === "syre1") return n(g.maaleglas, "H+") > 1000 ? { tag: g.maaleglas, til: [g.baeger, P.syre] } : { tag: g.syre };
            if (id === "oploes1") return { til: [g.baeger, P.vent] };
            if (id === "over1" && B.volumen(g.baeger) > 1) return { tag: g.baeger, til: [g.maalekolbe, P.over] };
            if (id === "skyl1") return { tag: g.vand, til: [g.baeger, P.skylBaeger] };
            if (id === "skylv1" && B.volumen(g.baeger) > 1) return { tag: g.baeger, til: [g.maalekolbe, P.skyl] };
            if (id === "maerke") return { tag: g.vand, til: [g.maalekolbe, P.maerke] };
            if (/^ebt[13]$/.test(id) && ren(id === "ebt1" ? "b" : "e")) return { tag: g.ebt, til: [ren(id === "ebt1" ? "b" : "e"), P.ebt] };
            if (/^klar[13]$/.test(id)) return { stil: ren(id === "klar1" ? "b" : "e") };
            return null;
        },

        /* Sikker vejledning: hvad maa tages lige nu? (kemiol_faelles/js/sikker.js) */
        sikker: function (id, b, g, H) {
            var T = NK.TEKST.sikker, L = T.led, P = NK.TEKST.pil, M = NK.MAALING, V = H.V;
            var x;

            if (id === "afvej1") return H.afvej(b, g.caco3);
            /* Opløsningen blev haeldt et forkert sted hen i Frit laboratorium */
            if ((x = M.forkertGlas(b))) return H.par(x, g.maalekolbe, { tekst: P.reddes });
            if (id === "portion1") return H.par(g.baad, g.baeger, { tekst: P.haeld });

            if (/^(over1|skyl1|skylv1|maerke|vend)$/.test(id)) {
                /* For meget vand i maalekolben, eller for meget spildt: forfra */
                var k = g.maalekolbe, over = V(k) > 251.2 && !(k.blandetV > 20), lidt = calcium(k) + calcium(g.baeger) < 1200;
                if ((over || lidt) && M.harMasse("b1")) {
                    x = over && !lidt ? k : [g.baeger, k].filter(function (c) { return V(c) > 0.3; })[0];
                    if (x) return H.toem(b, x, over ? L.overMaerket : L.spildt);
                    return null;
                }
            }
            if (id === "vand1") return H.par(g.vand, g.baeger, { tekst: P.vand1, mL: 20 });
            if (id === "syre1") return H.opmaal(b, g.syre, "H+", T.stof.syre, 5, g.baeger);
            if (id === "oploes1") return { vent: { gg: g.baeger, tekst: P.vent } };
            if (id === "over1") return H.par(g.baeger, g.maalekolbe, { tekst: P.over });
            if (id === "skyl1") return H.par(g.vand, g.baeger, { tekst: P.skylBaeger, mL: 15 });
            if (id === "skylv1") return H.par(g.baeger, g.maalekolbe, { tekst: P.skyl });
            if (id === "maerke") return H.par(g.vand, g.maalekolbe, { tekst: P.maerke, mL: 250 });
            if (id === "vend") return H.vend(b);

            if (id === "fyld" || id === "spids") return H.buret(b, FS.kraever.b);
            if (id === "fyldE") return H.buret(b, FS.kraever.e);
            if (/^(slut|forbrug|regn|gen)/.test(id)) return null;

            /* Resten er en titrering: buretten, portionen, bufferen, indikatoren,
               kolben under buretten og hanen. Det foerste, der mangler, er næste */
            var s = /[34]$|^pip50$/.test(id) ? "e" : "b", u = M.glas(b);
            if (/^titrer/.test(id) && u && u !== g.affald && FS.kolonneAf(u) === s && M.titrant(u) >= 0.03) return H.under(b, u) || { hane: true };
            if ((x = H.buret(b, FS.kraever[s]))) return x;
            var c = M.kolber(b).filter(function (y) { return FS.kolonneAf(y) === s && M.titrant(y) < 0.03; })[0];
            if (!c) {
                var ko = M.kolbehjaelp(b, { kol: s + "1" }), halv = function (y) { return FS.halv(y, s) && M.titrant(y) < 0.03; };
                if (ko && ko.slags === "gal") return H.toem(b, ko.kolbe, ko.tekst);
                x = H.kolbe(b, s === "e" ? 1 : 0, halv);
                if (x.plan) return x.plan;
                return H.pipette(b, g.pipette25, s === "e" ? g.postevand : g.maalekolbe, x.kolbe, s === "e" ? (halv(x.kolbe) ? L.anden : L.foerste) : null);
            }
            if (n(c, "NH3") < 15000) return H.opmaal(b, g.puffer, "NH3", T.stof.puffer, 5, c);
            if (ind(c) < 0.1) return H.par(g.ebt, c, { tekst: P.ebt, led: H.tekst(L.ebt, { glas: c.titel }) });
            return H.under(b, c) || { hane: true, hanetekst: /^titrer/.test(id) ? T.haneTitrer : null };
        }
    };
}());
