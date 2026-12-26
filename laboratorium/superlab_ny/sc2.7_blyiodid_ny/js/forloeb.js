/* =====================================================================
   forloeb.js - trinnene i sc2.7, skrevet som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js og sproget i
   ../../laboratoriet/js/vilkaar.js. Her staar kun, hvornaar hvert trin er
   gjort. Teksterne staar i js/tekst.js.

   Reglen er den samme som i sb2.4: et trin afgoeres af, hvad der staar
   paa bordet - ikke af hvilken vej eleven kom. Afvejningen proeves derfor
   med vilkaaret tilsat (K3): saa meget Pb(NO3)2 og KI er kommet i glasset,
   uanset om det staar som salt, som ioner eller som PbI2(s). Hvilke
   masser der maa haeldes i, er afvejningens regel (js/maaling.js), ikke
   trinnenes.

   Maalingerne proeves i journalen, som i sb2.4's billede: det taeller
   foerst, naar eleven har noteret det.

   Nogle udloesere gemmer et oejebliksbillede til tegneserien
   (js/serie.js): vandet, det foerste bundfald, det klare glas og det, der
   kogte. De gemmer verden, som den er i det oejeblik, de fyrer - ikke en
   historie skrevet i forvejen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.TEKST.trin;

    var GLAS = "baeger";

    /* Tegneseriens oejebliksbilleder (js/serie.js). mest: ruden skal vise
       saa meget af det faste stof som muligt, og oejeblikket erstattes,
       saa laenge bundfaldet vokser. */
    function se(navn, mest) { return { kald: function () { NK.SERIE.se(navn, NK.Side.nu.bord(), mest); } }; }

    /* Trinnet er gjort, naar saltet er kommet i. Efter F91 maa alle
       masser haeldes i, saa graensen er kun stor nok til, at et fnug fra
       en spatel ikke taeller som en afvejning. Opskriftens 0,100 g staar
       i trinnets tekst. */
    var PB = { beholder: GLAS, tilsat: "Pb(NO3)2(s)", gram: { over: 0.02 } };
    var KI = { beholder: GLAS, tilsat: "KI(s)", gram: { over: 0.02 } };

    /* Klart glas: det spoerges js/maaling.js om, for det er ogsaa det,
       maalingen bygger paa (intet fast stof, og ikke overmaettet) */
    var KLAR = { proev: function (bord) { return NK.MAALING.klar(bord.g[GLAS]); } };

    function maalinger(n) { return { journal: "maaling", noterede: { mindst: n } }; }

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
        raekkefoelge: { pb: ["vand"], ki: ["vand"], klar: ["pb", "ki"] },
        trin: [
            trin("vand", { beholder: GLAS, V: { over: 95 } }, "maaleglas"),
            trin("pb", PB, "pb"),
            trin("ki", KI, "ki"),
            trin("klar", { nogen: [{ alle: [PB, KI, KLAR] }, maalinger(1)] }, "plade"),
            trin("maal1", maalinger(1), "maaleknap"),
            trin("maal3", maalinger(3), "pb"),

            /* Oprydningen taeller foerst efter de tre maalinger - ellers
               ville et tomt glas ved starten vaere "afleveret" */
            trin("affald", { alle: [maalinger(3), { beholder: GLAS, tom: true }] }, "dunk")
        ],

        udloesere: [
            /* Glasset er blevet klart: husk, hvad der var i det (se
               js/maaling.js). Det er historie og ikke tilstand, saa det er
               en udloeser og ikke et trin. igen: den fyrer hver gang,
               glasset bliver klart igen efter en ny tilsaetning. */
            {
                id: "husk_klar",
                igen: 0.1,
                naar: KLAR,
                saa: [{ kald: function () { NK.MAALING.husk(NK.Side.nu.bord()); } }, se("klar")]
            },

            /* Vandet i glasset og det foerste bundfald: to oejeblikke, som
               tegneserien viser. De fyrer én gang hver. */
            { id: "se_vand", naar: { beholder: GLAS, V: { over: 95 } }, saa: [se("vand")] },
            /* 0,05 mmol: saa er bundfaldet faldet til ro og ses som gult
               i glasset, og ikke bare som de foerste korn */
            { id: "se_bundfald", igen: 0.4, naar: { beholder: GLAS, stof: "PbI2(s)", over: 0.05 },
              saa: [se("bundfald", "PbI2(s)")] },

            /* Det koger, og bundfaldet er der stadig: mere stof, end vandet
               kan opløse. Maalingen kan ikke laves.
               F90: han skaeldte foer ud, saa snart der laa fast stof i et
               kogende glas - ogsaa naar det bare var stof, eleven lige
               havde tilsat, og som var ved at oploeses. Nu spoerges der om
               alt Pb og I i glasset: kan kogende vand overhovedet tage
               det (NK.MAALING.forMeget)? Og han faar fem sekunder til at
               se efter, saa bemaerkningen kommer efter iagttagelsen og
               ikke i samme oejeblik, pulveret rammer vandet. */
            {
                id: "for_meget",
                igen: 30,
                i: 5,
                naar: { alle: [
                    { beholder: GLAS, koger: true },
                    { beholder: GLAS, stof: "PbI2(s)", over: 0.001 },
                    { proev: function (bord) { return NK.MAALING.forMeget(bord.g[GLAS]); } }
                ] },
                saa: [{ sig: NK.TEKST["sig-for-meget"], peg: GLAS, udtryk: "skeptisk", slags: "advarsel" }, se("koger")]
            },

            /* F91: alle masser maa haeldes i, saa i stedet siger han det,
               naar der er vaesentligt mere af det ene salt end det andet.
               To udloesere, én for hver skaevhed, for replikken er data.
               i: 4, saa den kommer, efter saltet er faldet i vandet. */
            {
                id: "mest_ki",
                igen: 45,
                i: 4,
                naar: { proev: function (bord) { return NK.MAALING.skaev(bord.g[GLAS]) === "ki"; } },
                saa: [{ sig: NK.TEKST["sig-mest-ki"], peg: GLAS, udtryk: "toer", slags: "advarsel" }]
            },
            {
                id: "mest_pb",
                igen: 45,
                i: 4,
                naar: { proev: function (bord) { return NK.MAALING.skaev(bord.g[GLAS]) === "pb"; } },
                saa: [{ sig: NK.TEKST["sig-mest-pb"], peg: GLAS, udtryk: "toer", slags: "advarsel" }]
            },

            /* Tre rigtige maalinger. Glimtet »laege« er den gamle sc2.7's:
               han roser kurven og siger noget om sig selv til sidst. */
            {
                id: "tre_rigtige",
                naar: { journal: "maaling", rigtige: { mindst: 3 } },
                saa: [{ sig: NK.TEKST["sig-tre-rigtige"], udtryk: "mild", glimt: "laege", slags: "info" }]
            },

            /* Tre maalinger, men ikke alle paa kurven. Den gamle sc2.7
               roste ogsaa dér, bare med en anden linje: der er stadig tre
               punkter at sammenligne med kurven. */
            {
                id: "tre_skaeve",
                naar: { alle: [
                    { journal: "maaling", noterede: { mindst: 3 } },
                    { ikke: { journal: "maaling", rigtige: { mindst: 3 } } }
                ] },
                saa: [{ sig: NK.TEKST["sig-tre-skaeve"], udtryk: "toer", slags: "info" }]
            }
        ],

        /* husk_klar kalder kode, men koden saetter ingen flag. Det siges
           her, saa oevelsestjekket stadig kan fange et flag, ingen saetter */
        flagFraKode: [],

        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
