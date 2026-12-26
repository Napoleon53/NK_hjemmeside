/* =====================================================================
   forloeb.js - trinnene i sc8.6, skrevet som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js og sproget i
   ../../laboratoriet/js/vilkaar.js. Her staar kun, hvornaar hvert trin
   er gjort. Teksterne staar i js/tekst.js.

   Den gamle sc8.6's ti trin, i samme raekkefoelge. Et trin afgoeres af,
   hvad der STAAR paa bordet - kolben har syre, stalulden er vaek og
   jernet er i opleesning, buretten er fyldt og staar paa 0, kolben staar
   under den - eller af, hvad der er skrevet i journalen »jern«
   (js/maaling.js): vejningen, de to aflaesninger og jernindholdet.

   ENDEPUNKTET ER EN VARIGHED: vandfasen i kolben har permanganat nok til
   at vaere svagt lyserød (0,008 mM - under én draabe i 70 mL), og hanen er
   lukket, i 2,5 sekunder i traek (i: 2.5, den gamle sc8.6's
   TITRER.blivende). Det er vandfasen og ikke glasset som helhed
   (fase: "vand"): en draabe, der ligger i toppen som en sky og ikke er
   rystet ind, er ikke et endepunkt. Et flag, fordi farven kan falme
   bagefter (i saltsyre goer den det), og trinnet er gjort.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.TEKST.trin;
    var M = NK.MAALING;

    function trin(id, naar, peg) {
        var t = T[id];
        return { id: id, kort: t.kort, tekst: t.tekst, hint: t.hint, sig: t.sig, peg: peg, naar: naar };
    }

    /* Tegneseriens oejeblikke (js/serie.js): kolben, som den er lige nu */
    function se(navn) {
        return { kald: function () { NK.SERIE.se(navn, NK.Side.nu.bord()); } };
    }

    /* K8's tredje session: Kemichaels bemaerkninger. Tallene, han taler
       om: massen i skemaet og jernindholdet, som eleven har regnet rigtigt
       af sine egne tal (postens facit) */
    function masse() { return M.journal.vaerdi("mStaal"); }
    function procent() {
        var p = M.journal.post("procent");
        return p && M.journal.rigtig("procent") === true ? p.facit : null;
    }
    function jern(fra, til) {
        return { proev: function () { var x = procent(); return x !== null && x >= fra && x < til; } };
    }
    /* De to haeldninger, bordet ikke husker (js/serie.js, »haeldt«) */
    function haeldt(navn) { return { proev: function () { return !!NK.SERIE.OEJEBLIKKE[navn]; } }; }
    var TITRERET = { proev: function (bord) { return M.titreret(bord); } };
    /* En bemaerkning: linjerne fra tekst.js, og hvordan han ser ud */
    function bemaerk(id, naar, valg, ekstra) {
        var u = { id: id, naar: naar };
        var k = { sig: NK.TEKST["sig-" + id], udtryk: "skeptisk", slags: "advarsel" };
        Object.keys(valg || {}).forEach(function (n) { k[n] = valg[n]; });
        u.saa = [k];
        Object.keys(ekstra || {}).forEach(function (n) { u[n] = ekstra[n]; });
        return u;
    }

    /* Endepunktet: svagt lyserødt i vandfasen, og hanen er lukket */
    var LYSEROED = { alle: [
        { beholder: "kolbe", stof: "MnO4-", fase: "vand", over: 0.008 },
        { beholder: "kolbe", stof: "Fe3+" },
        { beholder: "buret", taendt: false }
    ] };

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. */
        raekkefoelge: { syre: ["afvej"], oploes: ["syre"], fyld: [], nul: ["fyld"], start: ["fyld"],
                        under: ["oploes"], titrer: ["under"], slut: ["titrer"], beregn: ["slut"] },
        trin: [
            trin("afvej", { journal: "jern", post: "mStaal" }, "staaluld"),
            trin("syre", { beholder: "kolbe", stof: "H+", over: 300 }, "svovlsyre"),
            /* Der er jern(II)ioner i kolben, og der er ingen staaluld tilbage.
               Foer der er kommet staaluld i, er der intet jern(II) - og mens
               den opleses, er der staaluld tilbage */
            trin("oploes", { alle: [
                { beholder: "kolbe", stof: "Fe2+" },
                { beholder: "kolbe", stof: "staaluld", under: 0.0005 }
            ] }, "plade"),
            trin("fyld", { beholder: "buret", V: { over: 30 }, stof: "MnO4-", over: 1 }, "kmno4"),
            /* Menisken paa eller lidt under nulstregen, og hanen lukket -
               efter at buretten er fyldt (flaget »fyldt«): ellers var trinnet
               gjort i det oejeblik, buretten blev fyldt, for rumfanget gaar
               gennem 0-stregen paa vej op */
            trin("nul", { alle: [{ flag: "fyldt" }, { beholder: "buret", V: { over: 1, under: 30.13 }, taendt: false }] }, "buret"),
            trin("start", { journal: "jern", post: "vStart" }, "aflaesknap"),
            trin("under", { beholder: "kolbe", staarI: "buret" }, "kolbe"),
            trin("titrer", { flag: "endepunkt" }, "buret"),
            trin("slut", { journal: "jern", post: "vSlut" }, "aflaesknap"),
            trin("beregn", { journal: "jern", post: "procent", rigtig: true }, "beregning-kort")
        ],

        udloesere: [
            /* Buretten er fyldt over nulstregen (trinnet nul) */
            { id: "fyldt", naar: { beholder: "buret", V: { over: 30.05 } }, saa: [{ flag: "fyldt" }] },

            /* Endepunktet er en varighed (se hovedet) */
            { id: "endepunkt", i: 2.5, naar: LYSEROED, saa: [{ flag: "endepunkt" }] },

            /* Den foerste titrant i kolben, uden at buretten er aflaest: han
               skriver V(start) op (js/maaling.js). Over nulstregen skriver han
               0,00 og siger det. */
            {
                id: "glemtStart",
                /* ... fra buretten: kolben staar under den. Er permanganaten
                   haeldt direkte i kolben, var der ingen startaflaesning at
                   glemme (kmno4Kolbe, K8's tredje session) - foer skrev han
                   0,00 op og sagde, at menisken stod over nulstregen */
                naar: { alle: [
                    TITRERET,
                    { beholder: "kolbe", staarI: "buret" },
                    { ikke: { journal: "jern", post: "vStart" } },
                    { ikke: haeldt("kmno4Kolbe") }
                ] },
                saa: [{ kald: function () {
                    var s = NK.Side.nu, bord = s.bord();
                    if (!M.glemtStart(bord)) return;
                    s.sig(M.overNul ? NK.TEKST["sig-overNul"] : NK.TEKST["sig-glemtStart"], { peg: "buret", udtryk: "skeptisk", slags: "advarsel" });
                    s.forloeb.opdater();
                    s.opdaterForloeb();
                    s.opdaterPanel();
                } }]
            },

            /* K8's anden session: tegneseriens oejeblikke, én gang hver.
               Syren er lige kommet i; stalulden er halvt opleest (der er
               baade jern(II) og staaluld); titreringen er midt i (kolben
               staar under buretten med baade jern(II) og jern(III)); og i
               saltsyre er den lyserøde farve falmet igen efter
               endepunktet. */
            { id: "se_syre", naar: { beholder: "kolbe", stof: "H+", over: 300 }, saa: [se("syre")] },
            { id: "se_oploes", naar: { alle: [
                { beholder: "kolbe", stof: "Fe2+", over: 3 },
                { beholder: "kolbe", stof: "staaluld", over: 0.005 },
                { beholder: "kolbe", T: { over: 45 } }
            ] }, saa: [se("oploes")] },
            /* ... eller i kold syre, hvis den har staaet et halvt minut uden
               varme (i kold syre er der jern(II) efter faa sekunder, saa uden
               ventetiden blev det altid den kolde) */
            { id: "se_oploesKold", i: 30, naar: { alle: [
                { beholder: "kolbe", stof: "Fe2+", over: 3 },
                { beholder: "kolbe", stof: "staaluld", over: 0.005 },
                { beholder: "kolbe", T: { under: 45 } }
            ] }, saa: [se("oploesKold")] },
            { id: "se_titrer", naar: { alle: [
                { beholder: "kolbe", staarI: "buret" },
                { beholder: "kolbe", stof: "Fe3+", over: 3 },
                { beholder: "kolbe", stof: "Fe2+", over: 3 }
            ] }, saa: [se("titrer")] },
            { id: "se_falmer", naar: { alle: [
                { flag: "endepunkt" },
                { beholder: "kolbe", stof: "Cl-", over: 50 },
                { beholder: "kolbe", stof: "MnO4-", fase: "vand", under: 0.002 },
                { beholder: "buret", taendt: false }
            ] }, saa: [se("falmer")] },

            /* Quizzens laas (js/app.js), som i den gamle: V(slut) er aflaest i
               et forsoeg med svovlsyre og uden saltsyre. Et flag, fordi
               kolben er toemt, laenge foer jernindholdet er regnet. */
            { id: "svovl", naar: { alle: [
                { journal: "jern", post: "vSlut" },
                { beholder: "kolbe", stof: "SO42-" },
                { ikke: { beholder: "kolbe", stof: "Cl-" } }
            ] }, saa: [{ flag: "svovl" }] },

            /* K8's tredje session: den gamle sc8.6's bemaerkninger om fejl
               (BEMAERK). Han lader fejlen ske og siger det, én gang hver. Alt
               er en tilstand - massen i skemaet, det, der er i kolben - paa
               naer to haeldninger, bordet ikke husker (haeldt). */
            bemaerk("lidtStaal", { proev: function () { var m = masse(); return m !== null && m < 0.06; } }, { peg: "vaegt" }),
            bemaerk("megetStaal", { proev: function () { var m = masse(); return m !== null && m > 0.16; } }, { peg: "vaegt" }),
            bemaerk("toSyrer", { alle: [
                { beholder: "kolbe", stof: "SO42-", over: 50 },
                { beholder: "kolbe", stof: "Cl-", over: 50 }
            ] }, { peg: "kolbe" }),
            bemaerk("kmno4Kolbe", haeldt("kmno4Kolbe"), { peg: "kolbe" }),
            bemaerk("ingenSyre", { alle: [TITRERET, { beholder: "kolbe", stof: "H+", under: 100 }] }, { peg: "kolbe" }, { i: 1 }),
            bemaerk("uoploest", { alle: [TITRERET, { beholder: "kolbe", stof: "staaluld", over: 0.005 }] }, { peg: "kolbe" }, { i: 1 }),
            /* Efter V(start) tappes der i affaldsbaegeret: det taeller */
            bemaerk("affaldTaelt", { alle: [
                { journal: "jern", post: "vStart" },
                { ikke: { journal: "jern", post: "vSlut" } },
                { beholder: "affald", staarI: "buret" },
                { beholder: "buret", taendt: true }
            ] }, { peg: "buret" }, { i: 1 }),
            bemaerk("genfyldt", haeldt("genfyldt"), { peg: "buret" }),
            /* Kolben er toemt, foer V(slut) er aflaest: ingen vaeske og ingen
               staaluld, efter at massen er noteret */
            bemaerk("toemt", { alle: [
                { journal: "jern", post: "mStaal" },
                { ikke: { journal: "jern", post: "vSlut" } },
                { beholder: "kolbe", V: { under: 1 } },
                { beholder: "kolbe", stof: "staaluld", under: 0.001 }
            ] }, { peg: "kolbe" }, { i: 1 }),

            /* Paaskeaeggene, der er ord. Syren haeldt over vaegten (i
               vejebaaden - den gamles »Vaegten er ikke et baegerglas.«) */
            bemaerk("vaegt", { beholder: "baad", stof: "H+", over: 50 }, { peg: "vaegt", udtryk: "streng" }, { i: 0.3 }),
            /* Langt forbi endepunktet: over 3 mL permanganat for meget
               (den gamles TITRER.aubergine), 0,8 mM i kolben */
            bemaerk("aubergine", { beholder: "kolbe", stof: "MnO4-", fase: "vand", over: 0.8 }, { peg: "kolbe", glimt: "jura", slags: "info" }),
            /* Resultatet, regnet rigtigt af elevens egne tal: over 100 %,
               for lavt, og et godt resultat med svovlsyre - »Rustfrit.«,
               som taeller i hans regnskab over forsoeg uden uheld (ros) */
            bemaerk("over100", jern(101, Infinity), { slags: "info" }),
            bemaerk("lavt", jern(5, 90), { slags: "info" }),
            bemaerk("nulProcent", jern(0, 5), { slags: "info" }),
            bemaerk("negativ", jern(-Infinity, 0), { slags: "info" }),
            bemaerk("rustfrit", { alle: [{ flag: "svovl" }, jern(96, 100.5)] }, { udtryk: "mild", slags: "info", glimt: "titrering", ros: true })
        ],

        /* Ingen udloeser saetter flag fra kode */
        flagFraKode: [],

        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
