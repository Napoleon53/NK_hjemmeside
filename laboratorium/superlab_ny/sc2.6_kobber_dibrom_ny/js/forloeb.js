/* =====================================================================
   forloeb.js - trinnene i sc2.6, skrevet som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js og sproget i
   ../../laboratoriet/js/vilkaar.js. Her staar kun, hvornaar hvert trin
   er gjort. Teksterne staar i js/tekst.js.

   Reglen er den samme som i de andre forsoeg: et trin afgoeres af, hvad
   der STAAR paa bordet. Derfor spoerges der ikke om, at kolben blev
   rystet, men om at brommet ER vaek og kobber(II)ionerne ER der - det
   ville ogsaa vaere sandt, hvis kolben stod en hel lektion (stoftabellen:
   0,4 % pr. sekund i ro). Og der spoerges ikke om, at der blev dryppet
   ammoniak i, men om at komplekset er der, og bundfaldet ikke er.

   Den gamle sc2.6 havde et trin mere foerst: taend udsugningen. Her er
   udsugningen taendt fra start, og at slukke den er et uheld (K5).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.TEKST.trin;

    var GLAS = ["glas1", "glas2"];

    /* Kobberet er i kolben: en spatelspids er 1,5 mmol */
    var KOBBER = { beholder: "kolbe", stof: "Cu(s)", over: 0.5 };

    /* Reaktionen er sket: brommet er vaek (under 0,3 mM, A under 0,15 i
       kolben), og der ER kobber(II)ioner. Bromvand med c(Br2) = 10 mM
       giver 10 mM Cu2+, saa 4 mM er godt en tredjedel. Kobber(II)-
       ionerne er med, saa en kolbe, der aldrig fik bromvand, ikke er
       »reageret«. */
    var REAGERET = { alle: [
        { beholder: "kolbe", stof: "Cu2+", over: 4 },
        { beholder: "kolbe", stof: "Br2", under: 0.3 }
    ] };

    /* Hvert reagensglas har faaet noget af oploesningen: kobber(II)ioner
       og bromidioner. Bromidet spoerges, fordi det bliver, hvor det er -
       kobberet gaar i kompleks, naar ammoniakken kommer. 5 mL med
       [Br-] = 20 mM; 8 er to femtedele. */
    function medOploesning(n) { return { beholder: n, stof: "Br-", over: 8 }; }

    /* Kobberioner er paavist: komplekset er der, og bundfaldet er vaek.
       50 µmol kobber i 5 mL og fem draaber er 9,5 mM kompleks; 7 er tre
       fjerdedele. Bundfaldet skal under 2 µmol, en tyvendedel af det, de
       foerste draaber giver. */
    function kompleks(n) {
        return { alle: [
            { beholder: n, stof: "Cu(NH3)42+", over: 7 },
            { beholder: n, stof: "Cu(OH)2(s)", under: 0.002 }
        ] };
    }
    var KOMPLEKS = { nogen: GLAS.map(kompleks) };

    /* Bromidioner er paavist: soelvbromid i et glas UDEN kobberkompleks -
       det andet glas. En draabe er 5 µmol, altsaa 0,005 mmol. */
    function soelvbromid(n) {
        return { alle: [
            { beholder: n, stof: "AgBr(s)", over: 0.004 },
            { ikke: { beholder: n, stof: "Cu(NH3)42+", over: 1 } }
        ] };
    }
    var SOELVBROMID = { nogen: GLAS.map(soelvbromid) };

    /* Oprydningen: begge tests ER gjort (flag - glassene er tomme bagefter,
       og saa kan det ikke laeses af bordet), og kolben og begge glas er
       tomme. Kolben med: kobberet er tungmetal og skal i dunken. */
    var AFLEVERET = { alle: [{ flag: "cu_paavist" }, { flag: "br_paavist" },
        { alleAf: ["kolbe"].concat(GLAS), tom: true }] };

    /* Bromvandet er haeldt i: 20 mL med 10 mM. Reagerer det, er brommet
       dannet om til bromid, saa spoergsmaalet er, om der er kommet brom I -
       brom eller bromid over 5 mM tilsammen. */
    var BROM_I = { alle: [
        { beholder: "kolbe", V: { over: 15 } },
        { nogen: [{ beholder: "kolbe", stof: "Br2", over: 5 }, { beholder: "kolbe", stof: "Br-", over: 5 }] }
    ] };

    /* Begge glas har faaet noget af oploesningen */
    var FORDELT = { alleAf: GLAS, stof: "Br-", over: 8 };

    /* ----- Tegneseriens oejebliksbilleder (js/serie.js) ------------------
       sc2.6 har ingen journal, saa alt, hvad tegneserien viser, gemmes i
       det sekund, det sker: kolben én gang, og reagensglassene hver for
       sig, for eleven kan tage de to tests i hver sin raekkefoelge og i
       hvert sit glas. erstat: det seneste taeller (de sidste draaber
       soelvnitrat). Samme maade som sc6.8's (K5). */
    function se(navn, glas, erstat) {
        return { kald: function () { NK.SERIE.se(navn, NK.Side.nu.bord(), glas, erstat); } };
    }
    var SE = [
        /* Kobberet og bromvandet i kolben, foer der er rystet. Halvandet
           sekund, saa den sidste portion er loebet i, foer billedet tages. */
        { id: "se_brom", i: 1.5, naar: { alle: [KOBBER, BROM_I] }, saa: [se("brom", "kolbe")] },
        /* Farven er vaek: samme vilkaar som trinnet - og proppen sidder
           stadig i, hvis eleven ikke har taget den af endnu */
        { id: "se_reageret", i: 1, naar: REAGERET, saa: [se("reageret", "kolbe")] },
        /* Haeldt over: begge glas og kolben med kobberet paa én gang */
        { id: "se_fordelt", i: 1, naar: FORDELT, saa: [se("fordelt", GLAS.concat(["kolbe"]))] }
    ];
    GLAS.forEach(function (n) {
        /* De foerste draaber ammoniak: det lyseblaa bundfald. 10 µmol er en
           femtedel af kobberet, og halvandet sekund, saa draaben er blandet */
        SE.push({ id: "se_cuoh2_" + n, i: 1.5, naar: { beholder: n, stof: "Cu(OH)2(s)", over: 0.01 }, saa: [se("cuoh2", n)] });
        /* Bundfaldet er vaek, og glasset er moerkeblaat */
        SE.push({ id: "se_kompleks_" + n, i: 1, naar: kompleks(n), saa: [se("kompleks", n)] });
        /* Soelvnitratet: det foerste bundfald, og igen ved tre draaber (15
           µmol). Draaberne taelles i serie.js af nitrationerne. */
        SE.push({ id: "se_ag_" + n, i: 2, naar: { beholder: n, stof: "AgBr(s)", over: 0.004 }, saa: [se("ag", n)] });
        SE.push({ id: "se_ag_mere_" + n, i: 2, naar: { beholder: n, stof: "AgBr(s)", over: 0.012 }, saa: [se("ag", n, true)] });
    });

    function trin(id, naar, peg, saa) {
        var t = T[id];
        return { id: id, kort: t.kort, tekst: t.tekst, hint: t.hint, sig: t.sig,
                 peg: peg, naar: naar, saa: saa };
    }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. */
        raekkefoelge: { reageret: ["brom"], fordelt: ["reageret"], nh3: ["reageret"],
                        agno3: ["reageret"], affald: ["nh3", "agno3"] },
        trin: [
            trin("kobber", KOBBER, "kobber"),
            trin("brom", BROM_I, "bromflaske"),
            trin("prop", { beholder: "kolbe", proppet: true }, "prop"),
            trin("reageret", REAGERET, "kolbe"),
            trin("fordelt", FORDELT, "kolbe"),
            trin("nh3", KOMPLEKS, "nh3"),
            trin("agno3", SOELVBROMID, "ag"),
            trin("affald", AFLEVERET, "dunk")
        ],

        udloesere: [
            /* Paavisningerne er gjort: flag, saa oprydningen kan kende
               forskel paa et glas, der er toemt bagefter, og to glas, der
               stod tomme fra begyndelsen */
            { id: "cu_paavist", naar: KOMPLEKS, saa: [{ flag: "cu_paavist" }] },
            { id: "br_paavist", naar: SOELVBROMID, saa: [{ flag: "br_paavist" }] },
            /* Resterne er afleveret: tegneseriens laas (js/app.js). Et flag
               og ikke vilkaaret selv, saa serien bliver aaben, ogsaa hvis
               et glas fyldes igen bagefter - det er sket. */
            { id: "afleveret", naar: AFLEVERET, saa: [{ flag: "afleveret" }] },

            /* Kolben rystes uden prop: det ender paa bordet, og han siger
               det, foer det sker. igen, saa han ikke nager. */
            {
                id: "ryst_uden_prop",
                igen: 25,
                naar: { beholder: "kolbe", rystes: { over: 0.3 }, proppet: false, V: { over: 1 } },
                saa: [{ sig: NK.TEKST["sig-ryst-uden-prop"], peg: "kolbe", udtryk: "skeptisk", slags: "advarsel" }]
            },

            /* Proppen er i, men kolben har staaet stille et stykke tid med
               brommet i - han minder om, at det er rystningen, der goer det */
            {
                id: "ryst_nu",
                i: 20,
                naar: { alle: [{ beholder: "kolbe", proppet: true, rystes: false, stof: "Br2", over: 5 }, KOBBER] },
                saa: [{ sig: NK.TEKST["sig-ryst-nu"], peg: "kolbe", udtryk: "mild", slags: "info" }]
            },

            /* Farven er vaek i kolben. i: 1, saa bemaerkningen kommer, naar
               det kan ses. */
            {
                id: "farve_vaek",
                i: 1,
                naar: REAGERET,
                saa: [{ sig: NK.TEKST["sig-farve-vaek"], peg: "kolbe", udtryk: "glad", slags: "info" }]
            },

            /* Proppen sidder i, og der skal haeldes: den skal af foerst */
            {
                id: "prop_af",
                i: 8,
                igen: 60,
                naar: { alle: [REAGERET, { beholder: "kolbe", proppet: true }, { alleAf: GLAS, tom: true }] },
                saa: [{ sig: NK.TEKST["sig-prop-af"], peg: "prop", udtryk: "mild", slags: "info" }]
            },

            /* Det lyseblaa bundfald: de foerste draaber ammoniak. 5 µmol er
               en tiendedel af kobberet og kan ses. */
            {
                id: "cuoh2",
                i: 1,
                naar: { nogenAf: GLAS, stof: "Cu(OH)2(s)", over: 0.005 },
                saa: [{ sig: NK.TEKST["sig-cuoh2"], udtryk: "mild", slags: "info" }]
            },

            /* Og det moerkeblaa, naar bundfaldet er vaek */
            {
                id: "kompleks",
                i: 1,
                naar: KOMPLEKS,
                saa: [{ sig: NK.TEKST["sig-kompleks"], udtryk: "glad", slags: "info" }]
            },

            /* Soelvbromidet */
            {
                id: "agbr",
                i: 1,
                naar: { nogenAf: GLAS, stof: "AgBr(s)", over: 0.004 },
                saa: [{ sig: NK.TEKST["sig-agbr"], udtryk: "glad", slags: "info" }]
            }
        ].concat(SE),

        /* Tegneseriens udloesere kalder kode (js/serie.js), men koden
           saetter ingen flag. Det siges her, saa oevelsestjekket stadig kan
           fange et flag, ingen saetter. */
        flagFraKode: [],

        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
