/* =====================================================================
   forloeb.js - vejledningens trin som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js. Et trin afgoeres af,
   hvad der STAAR paa bordet, eller af et tal i resultatskemaet
   (js/maaling.js). afsnit er overskriften i vejledningen, og felt er
   den post, eleven skriver, naar trinnet er det aktuelle.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, T = NK.TEKST.trin, M = NK.MAALING;

    function trin(afsnit, id, naar, peg, felt) {
        var t = T[id];
        return { id: id, afsnit: afsnit, felt: felt, kort: t.kort, tekst: t.tekst, hint: t.hint, sig: t.sig, peg: peg,
                 naar: typeof naar === "function" ? { proev: naar } : naar };
    }
    function post(afsnit, id, felt, peg) { return trin(afsnit, id, function () { return M.har(felt); }, peg, felt); }
    function omslag(afsnit, id, k) {
        return trin(afsnit, id, function () { return !!M.TILSTAND["omslag_" + k] || M.har(k + "e"); }, "buret");
    }
    /* Hvert afsnit er delt i en udfoerelse og en beregning */
    function beregn(t) { t.del = "beregning"; return t; }
    /* Titrering 2 er frivillig: trinnet er skjult i listen og gjort, saa snart
       titrering 1 er det - indtil eleven vaelger den til (M.tilvaelg) */
    function ekstra(k, t) {
        var proev = t.naar.proev;
        t.ekstra = k;
        t.naar = { proev: function (b, F) { return M.ekstra(k) ? proev(b, F) : k === "e" ? M.naaet("e1") : M.har("b1e"); } };
        return t;
    }
    /* Trinnet hoerer kun til den ene udgave: "fortyndet" eller "direkte".
       I den anden er det skjult, og det er gjort, naar Del 1 er regnet
       faerdig, saa listen aldrig staar og venter paa det */
    function kun(udgave, t) {
        var proev = t.naar.proev;
        t.udgave = udgave;
        t.naar = { proev: function (b, F) {
            if (M.fortyndet() === (udgave === "fortyndet")) return proev(b, F);
            return NK.REGN.cNaOH() !== null || M.over("e1");
        } };
        return t;
    }
    /* En ren portion eddike i en kolbe med mindst mL vaeske i alt */
    function eddikeI(bord, mL) {
        return M.kolber(bord).some(function (c) { return M.portionOk(c) && M.benz(c) <= 20 && M.titrant(c) < 0.03 && V(c) > mL; });
    }
    /* Den, der staar klar under buretten, har ogsaa faaet vandet */
    function vandI(bord) { return M.fortyndet() || V(M.glas(bord)) > 15; }
    /* Titreringerne af benzoesyre (b) eller eddike (e) er faerdige */
    function titreret(k) { return (k === "b" && !!NK.SPRING.er()) || M.har(k + "1e") && (!M.ekstra(k) || M.har(k + "2e")); }
    function V(gg) { return B.volumen(gg); }
    /* Hanen er lukket, og menisken staar paa skalaen med mindst mL
       tilbage */
    function buretKlar(bord, mL) {
        var bu = bord.g.buret;
        return V(bu) >= mL && !M.buretFejl(bord);
    }
    function portion(bord, krav) {
        return M.kolber(bord).some(function (c) { return M.benz(c) > 1000 && M.titrant(c) < 0.03 && krav(c); });
    }
    /* Massen er skrevet, eller bordet husker den */
    function masse(k) { return M.har(k + "m") || M.vist(k + "m") !== null; }
    function baadTom(bord) { return M.benz(bord.g.baad) < 12; }

    /* Hele titrerkurven er maalt */
    function efter() { return M.naaet("e1"); }
    function kal(b, p) { return !!b.g.phmeter.kal[p]; }
    /* Elektroden er i kolben med den eddike, der skal titreres */
    function iEddiken(b) { var c = b.g.phmeter.i; return !!c && c === M.glas(b) && M.portionOk(c); }

    var N = "naoh", E = "eddike";

    var gange = {};
    function galt(id, peg, proev) {
        return { id: id, igen: 15, naar: { proev: proev }, saa: function (F, kilde) {
            var l = NK.TEKST.galt[id], nr = gange[id] || 0;
            gange[id] = nr + 1;
            F.udfoer({ sig: l[nr % l.length], udtryk: "skeptisk", slags: "advarsel", peg: peg }, kilde);
        } };
    }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. Et trin venter aldrig paa, at
           et tal er skrevet ned: bordet husker massen og aflaesningerne. */
        raekkefoelge: {
            spids: ["fyld"], afvej1: [], portion1: [], skyl1: ["portion1"], skylv1: ["skyl1"], ethanol1: ["portion1"],
            oploes1: ["ethanol1"], indikator1: ["portion1"], start1: ["indikator1", "spids"], titrer1: ["indikator1"], slut1: ["titrer1"],
            afvej2: ["slut1"], klar2: ["slut1"], start2: ["klar2"], titrer2: ["klar2"], slut2: ["titrer2"],
            skyl7: ["slut1"], kal7: ["slut1"], skyl4: ["kal7"], kal4: ["slut1"], pip10: ["slut1"], maerke: ["pip10"],
            vend: ["maerke"], fyldE: ["slut1"], pip2: ["slut1"], vand2: ["pip2"], klar3: ["fyldE"], skylK: ["klar3"],
            elektrode: ["klar3"], titrer3: ["elektrode"], klar4: ["titrer3"], start4: ["klar4"], titrer4: ["klar4"],
            slut4: ["titrer4"], regne: ["aflaes3"], regnp: ["aflaes3"]
        },
        trin: [
            trin(N, "fyld", function (b) { return M.over("b1") || V(b.g.buret) > b.g.buret.type.nominel - 0.5 && M.titrant(b.g.buret) > 0.9 * V(b.g.buret); }, "naoh"),
            trin(N, "spids", function (b) { return M.over("b1") || buretKlar(b, 20); }, "buret"),
            post(N, "afvej1", "b1m", "benzoesyre"),
            trin(N, "portion1", function (b) { return M.over("b1") || (masse("b1") && portion(b, function () { return true; })); }, "kolbe1"),
            trin(N, "skyl1", function (b) { return M.over("b1") || (masse("b1") && (V(b.g.baad) > 0.5 || portion(b, function (c) { return V(c) > 1; }))); }, "ethanol"),
            trin(N, "skylv1", function (b) { return M.over("b1") || (masse("b1") && baadTom(b) && portion(b, function (c) { return V(c) > 1; })); }, "baad"),
            trin(N, "ethanol1", function (b) { return M.over("b1") || (masse("b1") && portion(b, function (c) { return V(c) > 30; })); }, "ethanol"),
            trin(N, "oploes1", function (b) { return M.over("b1") || (masse("b1") && portion(b, function (c) { return V(c) > 30 && M.uoploest(c) < 4; })); }, "roerer"),
            trin(N, "indikator1", function (b) { return M.over("b1") || (masse("b1") && portion(b, function (c) { return M.indikator(c) > 3.5; })); }, "phph"),
            post(N, "start1", "b1s", "buret"),
            omslag(N, "titrer1", "b1"),
            post(N, "slut1", "b1e", "buret"),
            ekstra("b", post(N, "afvej2", "b2m", "benzoesyre")),
            ekstra("b", trin(N, "klar2", function (b) { return M.over("b2") || (masse("b2") && baadTom(b) && M.klar(b, "b2") && V(M.glas(b)) > 30); }, "kolbe2")),
            ekstra("b", post(N, "start2", "b2s", "buret")),
            ekstra("b", omslag(N, "titrer2", "b2")),
            ekstra("b", post(N, "slut2", "b2e", "buret")),

            beregn(post(N, "forbrug1", "b1v", "svar")),
            ekstra("b", beregn(post(N, "forbrug2", "b2v", "svar"))),
            beregn(trin(N, "regnc", function () { return NK.REGN.cNaOH() !== null; }, "journalknap2")),

            /* pH-meteret kalibreres, foer der pipetteres. Elektroden skylles,
               hver gang den skal ned i en ny oploesning */
            trin(E, "skyl7", function (b) { return efter() || b.g.phmeter.skyllet || kal(b, "p7") || kal(b, "p4"); }, "vand"),
            trin(E, "kal7", function (b) { return efter() || kal(b, "p7"); }, "puffer7"),
            trin(E, "skyl4", function (b) { return efter() || kal(b, "p4") || (kal(b, "p7") && b.g.phmeter.skyllet); }, "vand"),
            trin(E, "kal4", function (b) { return efter() || kal(b, "p4"); }, "puffer4"),
            kun("fortyndet", trin(E, "pip10", function (b) { return M.over("e1") || M.eddike(b.g.maalekolbe) > 7000; }, "pipette10")),
            kun("fortyndet", trin(E, "maerke", function (b) { var c = b.g.maalekolbe; return M.over("e1") || M.eddike(c) > 5000 && Math.abs(V(c) - 100) < 0.6; }, "vand")),
            kun("fortyndet", trin(E, "vend", function (b) { var c = b.g.maalekolbe; return M.over("e1") || M.eddike(c) > 1500 && c.blandetV > 20 && V(c) <= c.blandetV + 0.3; }, "prop")),
            trin(E, "fyldE", function (b) { return M.over("e1") || (titreret("b") && buretKlar(b, M.krav("e1"))); }, "naoh"),
            kun("direkte", trin(E, "pip2", function (b) { return M.over("e1") || eddikeI(b, 0); }, "pipette2")),
            kun("direkte", trin(E, "vand2", function (b) { return M.over("e1") || eddikeI(b, 15); }, "vand")),
            trin(E, "klar3", function (b) { return M.over("e1") || (M.klar(b, "e1") && vandI(b)); }, "phph"),
            trin(E, "skylK", function (b) { return efter() || iEddiken(b) || (kal(b, "p4") && kal(b, "p7") && b.g.phmeter.skyllet); }, "vand"),
            trin(E, "elektrode", function (b) { return efter() || iEddiken(b); }, "phmeter"),
            trin(E, "titrer3", efter, "buret"),
            ekstra("e", trin(E, "klar4", function (b) { return M.over("e2") || (M.har("e1e") && M.klar(b, "e2") && vandI(b)); }, "eddike")),
            ekstra("e", post(E, "start4", "e2s", "buret")),
            ekstra("e", omslag(E, "titrer4", "e2")),
            ekstra("e", post(E, "slut4", "e2e", "buret")),

            /* Forbruget aflaeses i aekvivalenspunktet paa kurven */
            beregn(trin(E, "aflaes3", function () { return M.har("e1v"); }, "journalknap2")),
            ekstra("e", beregn(post(E, "forbrug4", "e2v", "svar"))),
            ekstra("e", beregn(post(E, "gen", "gen", "svar"))),
            beregn(trin(E, "regne", function () { return NK.REGN.har("flaske"); }, "journalknap2")),
            beregn(trin(E, "regnp", function () { return NK.REGN.har("phalv"); }, "journalknap2"))
        ],

        /* Kemichael kommer, hver gang eleven er paa vej ud ad et galt spor.
           Han stopper intet, og bemaerkningerne skifter, ogsaa efter Start
           forfra */
        udloesere: [
            galt("forkertGlas", "kolbe1", function (b) {
                /* En titreret portion med phenolphthalein i er smidt ud, og
                   det er i orden */
                return ["affald", "maaleglas", "maalekolbe"].some(function (x) { return M.benz(b.g[x]) > 500 && M.indikator(b.g[x]) < 0.5; });
            }),
            galt("formeget", "vaegt", function (b) { return M.benz(b.g.baad) > 1800; }),
            galt("uklar", "buret", function (b) {
                var c = M.glas(b);
                return !!c && c !== b.g.affald && M.uoploest(c) > 40 && M.titrant(c) > 0.3;
            }),
            galt("udenIndikator", "phph", function (b) {
                var c = M.glas(b);
                return !!c && c !== b.g.affald && M.benz(c) > 1000 && M.indikator(c) < 1 && M.titrant(c) > 2;
            }),
            galt("overtitreret", "buret", function (b) {
                var c = M.glas(b);
                return !!M.aktiv() && !!c && c !== b.g.affald && M.lyseroed(c) && M.titrant(c) > (M.benz(c) + M.eddike(c)) / (NK.FLASKER.c * 1000) + 0.5;
            }),
            galt("udenElektrode", "phmeter", function (b) {
                var c = M.glas(b);
                return !!c && M.portionOk(c) && M.titrant(c) > 0.5 && b.g.phmeter.i !== c && M.kolonne(b) === "e1";
            }),
            galt("beskidt", "vand", function (b) { return !!b.g.phmeter.beskidt && !!b.g.phmeter.i; }),
            galt("ukalibreret", "puffer7", function (b) { return iEddiken(b) && !b.kalibreret(b.g.phmeter); }),
            galt("ufortyndet", "pipette2", function (b) { return M.kolber(b).some(function (c) { return M.eddike(c) > 5000; }); }),
            galt("overMaerket", "maalekolbe", function (b) { var c = b.g.maalekolbe; return M.eddike(c) > 5000 && V(c) > 101; }),
            galt("alleBase", "affald", function (b) { var c = b.g.affald; return M.titrant(c) > 15 && M.benz(c) + M.eddike(c) < 500 && M.indikator(c) < 0.5; })
        ],
        flagFraKode: [],
        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
