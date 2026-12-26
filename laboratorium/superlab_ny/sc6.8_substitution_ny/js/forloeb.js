/* =====================================================================
   forloeb.js - trinnene i sc6.8, skrevet som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js og sproget i
   ../../laboratoriet/js/vilkaar.js. Her staar kun, hvornaar hvert trin
   er gjort. Teksterne staar i js/tekst.js.

   Reglen er den samme som i sb2.4 og sc2.7: et trin afgoeres af, hvad
   der STAAR paa bordet - ikke af hvilken vej eleven kom. Derfor spoerges
   der ikke om, at nogen rystede, men om at brommet ER oppe i hexanlaget
   (stof med fase, K5): rystningen er vejen, fordelingen er tilstanden,
   og den ville ogsaa indfinde sig af sig selv, hvis man ventede laenge
   nok. Paa samme maade er lyset ikke »lampen blev taendt«, men »der
   falder lys paa glasset« - saa det ogsaa er sandt, hvis glasset staar
   i lyset ad en anden vej.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.TEKST.trin;

    var GLAS = ["glas1", "glas2"];

    /* Brommet ER oppe i hexanlaget: 5 mL bromvand med c(Br2) = 10 mM
       giver 9,7 mM i hexanen ved ligevaegt, saa 4 mM er halvvejs. */
    var IHEXAN = { stof: "Br2", fase: "hexan", over: 4 };

    /* Trin, der ikke maa kunne blive usande igen, mens eleven goer noget
       andet foerst: Det taeller, at glasset HAR faaet brom - frit eller
       bundet efter reaktionen - og at det er rystet, ogsaa naar brommet
       siden er brugt i lyset. */
    function bromI(gg) {
        var n = gg && gg.indhold ? NK.Beholder.samlet(gg).n : {};
        return (n["Br2"] || 0) + (n["C6H13Br"] || 0) + (n["C6H12Br2"] || 0);
    }
    var BROM_I_BEGGE = { proev: function (bord) {
        return GLAS.every(function (n) { var gg = bord.g[n]; return !!gg.indhold && gg.indhold.V > 1 && bromI(gg) > 2 * gg.indhold.V; });
    } };
    var RYSTET = { alle: GLAS.map(function (n) {
        return { nogen: [
            { beholder: n, proppet: true, stof: IHEXAN.stof, fase: IHEXAN.fase, over: IHEXAN.over },
            { beholder: n, stof: "C6H13Br", fase: "hexan", over: 5 }
        ] };
    }) };
    var REAGERET = { nogenAf: GLAS, stof: "C6H13Br", fase: "hexan", over: 9 };

    /* Der er dryppet AgNO3 i: nitrationen bliver i vandfasen, og én
       draabe af 0,1 M i 5 mL vand er 1 mM. Graensen er 1,4, saa TO
       draaber raekker - hintet siger tre, og det skal ikke straffes, at
       den tredje ramte ved siden af. */
    function medAg(n) { return { beholder: n, stof: "NO3-", fase: "vand", over: 1.4 }; }
    var AG_I_BEGGE = { alleAf: GLAS, stof: "NO3-", fase: "vand", over: 1.4 };

    /* Oprydningen: begge glas er tomme, og der ER paavist noget foerst */
    var AFLEVERET = { alle: [{ flag: "paavist" }, { alleAf: GLAS, tom: true }] };

    /* ----- Tegneseriens oejebliksbilleder (js/serie.js) ------------------
       sc6.8 har ingen journal, saa alt, hvad tegneserien viser, gemmes i
       det sekund, det sker - pr. glas, for eleven kan tage glassene i
       hver sin raekkefoelge. erstat: det seneste taeller (de sidste
       draaber, den sidste pH-maaling, farven, der er helt vaek). */
    function se(navn, glas, erstat) {
        return { kald: function () { NK.SERIE.se(navn, NK.Side.nu.bord(), glas, erstat); } };
    }
    /* Der falder lys paa glasset, og substitutionen er naaet halvvejs:
       5 mM bromhexan i hexanlaget. Ikke bromidet i vandet: HBr er lang
       tid om at naa ned i vandet, naar glasset staar stille, saa et glas
       uden rystning fik aldrig sit billede (28. nov. 2026). */
    function iLyset(n) { return { beholder: n, lys: { over: 0.5 }, stof: "C6H13Br", fase: "hexan", over: 5 }; }
    var SE = [];
    GLAS.forEach(function (n) {
        /* De to lag, foer der er rystet: 9 mL, og halvandet sekund, saa
           den sidste portion er loebet i, foer billedet tages */
        SE.push({ id: "se_lag_" + n, i: 1.5, naar: { beholder: n, faser: 2, V: { over: 9 } }, saa: [se("lag", n)] });
        /* Efter rystningen: hver gang glasset holder op med at blive
           rystet, og brommet ER oppe i hexanen. igen, saa det er den
           sidste rystning, der taeller - fordelingen afhaenger af
           rumfangene, saa der er intet fast tal at vente paa. */
        SE.push({ id: "se_fordelt_" + n, igen: 0.1,
                  naar: { beholder: n, proppet: true, rystes: false, stof: "Br2", fase: "hexan", over: 4 },
                  saa: [se("fordelt", n, true)] });
        /* I lyset: halvvejs, og igen, naar farven i hexanlaget er vaek
           (under 0,3 mM, hvor A er under 0,05) */
        SE.push({ id: "se_lyset_" + n, naar: iLyset(n), saa: [se("lyset", GLAS)] });
        SE.push({ id: "se_lyset_helt_" + n,
                  naar: { alle: [iLyset(n), { beholder: n, stof: "Br2", fase: "hexan", under: 0.3 }] },
                  saa: [se("lyset", GLAS, true)] });
        /* pH-meteret staar i glasset: det tal, eleven saa. igen, saa den
           seneste maaling taeller */
        SE.push({ id: "se_ph_" + n, i: 0.5, igen: 0.1, naar: { beholder: "phmeter", staarI: n }, saa: [se("ph", n, true)] });
        /* AgNO3: to draaber og tre, og saa to sekunder til bundfaldet */
        SE.push({ id: "se_ag_" + n, i: 2, naar: medAg(n), saa: [se("ag", n)] });
        SE.push({ id: "se_ag_tre_" + n, i: 2, naar: { beholder: n, stof: "NO3-", fase: "vand", over: 2.4 },
                  saa: [se("ag", n, true)] });
    });
    /* Opstillingen: det ene glas i lyset og det andet i folie, begge
       gemt paa én gang, saa ruden viser dem, som de stod */
    SE.push({ id: "se_opstillet", i: 1, naar: { alle: [{ nogenAf: GLAS, lys: { over: 0.5 } }, { nogenAf: GLAS, folie: true }] },
              saa: [se("opstillet", GLAS)] });
    /* Paaskeaegget med hex-1-en (K5, tredje session): glasset, da
       additionen var sket - farven er vaek, og der er ingen syre */
    GLAS.forEach(function (n) {
        SE.push({ id: "se_hexen_" + n, i: 1, naar: { beholder: n, stof: "C6H12Br2", over: 4 }, saa: [se("hexen", n, true)] });
    });

    /* ----- Paaskeaeggene (K5, tredje session) ------------------------------
       Hex-1-en i et glas: der er en organisk fase, og den er hex-1-en */
    function medHexen(bord) {
        return GLAS.some(function (n) {
            var c = bord.g[n];
            return !!(c && c.fase2 && c.fase2.sol === "hexen" && c.fase2.V > 0.5);
        });
    }
    /* Lampen staar taendt uden et glas i holderen */
    function lampeTom(bord) {
        var L = bord.g.lampe;
        return !!(L && L.taendt && !(L.glas && L.glas[0]));
    }
    /* Lampen er slukket, og glasset i holderen er midt i reaktionen. Det
       maales paa produktet i hexanlaget og ikke paa bromidet i vandet: HBr
       er lang tid om at naa ned i vandet, naar glasset staar stille, men
       bromhexanen er der, saa snart reaktionen har vaeret der. 5 mL hexan
       med 50 µmol brom er 10 mM, saa 0,3 er 3 % og 9,5 er 95 % omsat. */
    function slukketUndervejs(bord) {
        var L = bord.g.lampe, c = L && L.glas && L.glas[0];
        if (!L || L.taendt || !c || !c.fase2) return false;
        var p = NK.Stof.konc(c.fase2, "C6H13Br");
        return p > 0.3 && p < 9.5;
    }
    function laerer() { var b = NK.Side.nu && NK.Side.nu.bord(); return b && b.laerer ? b : null; }

    var PAASKE = [
        /* Hex-1-en paa hylden: han paatalte det i den gamle, og det goer
           han stadig - én gang, naar det er haeldt i */
        { id: "hexen", i: 1, naar: { proev: medHexen },
          saa: [{ sig: NK.TEKST["sig-hexen"], udtryk: "skeptisk", slags: "advarsel" }] },
        /* Og naar farven er vaek uden lys, siger han, hvad det var */
        { id: "addition", i: 1, naar: { nogenAf: GLAS, stof: "C6H12Br2", over: 4 },
          saa: [{ sig: NK.TEKST["sig-addition"], udtryk: "mild", slags: "info" }] },

        /* Lampen taendt uden glas i tyve sekunder: han kommer og slukker */
        { id: "lampe_tom", i: 20, igen: 60, naar: { proev: lampeTom },
          saa: [{ kald: function () { var b = laerer(); if (b && b.laererSlukLampe) b.laererSlukLampe("lampe"); } }] },

        /* Et saerlig godt forsoeg (den gamle sc6.8's FLOT): ingen uheld,
           kontrolglasset pakket ind, foer lyset var faerdigt, og lampen
           hoejst slukket kort, mens reaktionen var i gang - og saa en
           paavisning, der viste det, den skulle. Det er historie, og
           historie er flag: to udloesere saetter dem i det sekund, det
           sker. */
        { id: "kontrol_foer",
          naar: { alle: [{ nogenAf: GLAS, folie: true }, { ikke: { nogenAf: GLAS, stof: "C6H13Br", fase: "hexan", over: 9.5 } }] },
          saa: [{ flag: "kontrol_foer" }] },
        { id: "sluk_undervejs", i: 4, naar: { proev: slukketUndervejs }, saa: [{ flag: "sluk_undervejs" }] },
        { id: "dab", i: 3,
          naar: { alle: [
              { flag: "paavist" }, { flag: "kontrol_foer" }, { ikke: { flag: "sluk_undervejs" } },
              { nogenAf: GLAS, stof: "AgBr(s)", over: 0.004 },
              { proev: function (bord) { return !bord.antalUheld; } }
          ] },
          saa: [{ kald: function () { var b = laerer(); if (b && b.laererDab) b.laererDab(NK.TEKST["sig-dab"]); } }] }
    ];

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
        raekkefoelge: { lys: ["ryst"], moerke: ["ryst"], reageret: ["lys"], paavis: ["reageret"],
                        affald: ["paavis"] },
        trin: [
            trin("brom", BROM_I_BEGGE, "bromflaske"),
            /* To vaeskelag i begge glas: hexanen ligger oven paa vandet */
            trin("hexan", { alleAf: GLAS, faser: 2 }, "hexanflaske"),
            trin("ryst", RYSTET, "prop1"),
            trin("lys", { nogen: [{ nogenAf: GLAS, lys: { over: 0.5 } }, REAGERET] }, "lampe"),
            trin("moerke", { nogenAf: GLAS, folie: true }, "folie"),
            /* Substitutionen er loebet: bromhexanen i hexanlaget. 5 mL
               hexan med 50 µmol brom er 10 mM, saa 9 er 90 % omsat, og
               farven er saa godt som vaek - det er det, trinnet beder
               eleven vente paa. Tidligere spurgte trinnet om bromid i
               vandet, men HBr naar kun langsomt ned i vandet, naar glasset
               staar stille, saa en elev, der ventede som bedt, sad fast
               uden at vide, at der skulle rystes (28. nov. 2026). Syren
               og bromidet i vandet er nu det, trin 7 opdager. */
            trin("reageret", REAGERET, "lampe"),
            trin("paavis", AG_I_BEGGE, "ag"),
            /* Oprydningen taeller foerst, naar der ER paavist noget -
               ellers ville to tomme glas ved starten vaere »afleveret«.
               Men paavisningen staar i VANDET, og vandet er vaek, saa
               snart glasset er toemt: vilkaaret ville altsaa blive falsk i
               samme oejeblik, det sidste trin blev sandt. Derfor er det
               et FLAG. Et flag er verdenstilstanden og er lige netop til
               det, der er sket og ikke kan laeses af bordet bagefter. */
            trin("affald", AFLEVERET, "dunk")
        ],

        udloesere: [
            /* Paavisningen er gjort: saet flaget, saa oprydningen kan
               kende forskel paa et glas, der er toemt bagefter, og to
               glas, der stod tomme fra begyndelsen */
            { id: "paavist", naar: AG_I_BEGGE, saa: [{ flag: "paavist" }] },

            /* Resterne er afleveret: tegneseriens laas (js/app.js). Et flag
               og ikke vilkaaret selv, for serien skal blive aaben, ogsaa
               hvis eleven fylder et glas igen bagefter - det er sket. */
            { id: "afleveret", naar: AFLEVERET, saa: [{ flag: "afleveret" }] },

            /* Et glas uden prop, der rystes: det ender paa bordet, og han
               siger det, foer det sker. igen, saa han ikke nager. */
            {
                id: "ryst_uden_prop",
                igen: 25,
                naar: { nogenAf: GLAS, rystes: { over: 0.3 }, proppet: false, V: { over: 1 } },
                saa: [{ sig: NK.TEKST["sig-ryst-uden-prop"], udtryk: "skeptisk", slags: "advarsel" }]
            },

            /* Ekstraktionen er sket: farven er oppe i hexanen. i: 1, saa
               bemaerkningen kommer, naar det kan ses, og ikke i samme
               oejeblik den foerste kugle er naaet over. */
            {
                id: "fordelt",
                i: 1,
                naar: { nogenAf: GLAS, stof: IHEXAN.stof, fase: IHEXAN.fase, over: 6 },
                saa: [{ sig: NK.TEKST["sig-fordelt"], peg: "glas1", udtryk: "mild", slags: "info" }]
            },

            /* Glasset staar i lampens holder, men lampen er slukket. Seks
               sekunder, saa den ikke fyrer i det oejeblik glasset saettes
               ned, foer eleven naar at klikke paa kontakten. */
            {
                id: "lampen_slukket",
                i: 6,
                igen: 45,
                naar: { proev: function (bord) {
                    var L = bord.g.lampe;
                    return !!(L && !L.taendt && L.glas && L.glas[0]);
                } },
                saa: [{ sig: NK.TEKST["sig-lampen-slukket"], peg: "lampe", udtryk: "toer", slags: "advarsel" }]
            },

            /* Vandfasen er blevet sur: HBr'en er gaaet ned i vandet */
            {
                id: "sur",
                i: 2,
                naar: { nogenAf: GLAS, pH: { under: 3 } },
                saa: [{ sig: NK.TEKST["sig-sur"], udtryk: "mild", slags: "info" }]
            },

            /* Soelvbromidet: 15 µmol af tre draaber er 0,015 mmol */
            {
                id: "bundfald",
                i: 1,
                naar: { nogenAf: GLAS, stof: "AgBr(s)", over: 0.004 },
                saa: [{ sig: NK.TEKST["sig-bundfald"], udtryk: "glad", slags: "info" }]
            },

            /* Og det modsatte: der er dryppet AgNO3 i et glas, og der kom
               ingenting. Det er kontrolforsoeget, og det er pointen. */
            {
                id: "intet_bundfald",
                i: 3,
                naar: { nogen: [
                    { alle: [medAg("glas1"), { ikke: { beholder: "glas1", stof: "AgBr(s)", over: 0.002 } }] },
                    { alle: [medAg("glas2"), { ikke: { beholder: "glas2", stof: "AgBr(s)", over: 0.002 } }] }
                ] },
                saa: [{ sig: NK.TEKST["sig-intet-bundfald"], udtryk: "toer", slags: "info" }]
            }
        ].concat(PAASKE, SE),

        /* Tegneseriens udloesere kalder kode (js/serie.js), og det samme
           goer paaskeaeggenes (Kemichaels scener), men koden saetter ingen
           flag. Det siges her, saa oevelsestjekket stadig kan fange et
           flag, ingen saetter. */
        flagFraKode: [],

        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
