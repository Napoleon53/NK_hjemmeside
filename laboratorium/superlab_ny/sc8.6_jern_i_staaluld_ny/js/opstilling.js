/* =====================================================================
   opstilling.js - bordet i sc8.6

   Stofferne og reaktionerne staar i den faelles tabel
   ../../../laboratoriet/js/stoftabel.js, og udstyret i
   ../../../laboratoriet/js/udstyr.js. Her vaelges kun, hvad der staar
   paa bordet. Kemien i forsoeget er to reaktioner:

       Fe(s) + 2 H+  ->  Fe2+ + H2(g)                    (staalulden i syre)
       MnO4- + 5 Fe2+ + 8 H+  ->  Mn2+ + 5 Fe3+ + 4 H2O  (titreringen)

   Eleven afvejer ca. 0,1 g staaluld (98,5 % jern) paa vaegten, haelder
   den i kolben i stinkskabet, tilsaetter 50 mL syre og opleser den paa
   varmepladen. Buretten fyldes med 0,0200 M kaliumpermanganat, tappes af
   til 0, aflaeses, og kolben titreres til en svag, blivende lyserød
   farve. Jernindholdet regnes af elevens egne tal (js/maaling.js):

       jernindhold = 5 · c · (V(slut) - V(start)) · M(Fe) / m(staaluld) · 100 %

   Tallene: 0,100 g staaluld er 1,764 mmol jern; det kraever 352,8 µmol
   permanganat, altsaa 17,64 mL. Med svovlsyre giver det 98,5 %; med
   saltsyre gaar en del af permanganaten til chlorid, og resultatet
   bliver omkring 107 % (stoftabellen, K8).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }

    /* ----- Bordets maal --------------------------------------------------
       1040 x 650 som sb2.4, sc6.8, sc2.6 og sc1.3 (M22: én bordbredde pr.
       animation). Zoom 0,90 ved 1366 x 768 (M19). */
    var BREDDE = 1040;
    var HOEJDE = 650;
    var BORD = 500;               /* bordpladens bagkant */
    var DYBDE = 64;               /* to raekker paa pladen (F93) */
    var FORREST = BORD + DYBDE;   /* forreste raekke, 564 */

    var BOBLE = { x: 172, y: 192 };   /* centrum; radius i BORD_VALG */
    var BOBLE_R = 135;
    var HYLDE = 250;                  /* flaskehylden inde i stinkskabet */
    var KEMICHAEL = { y: 358, skala: NK.PLAN.bagBord };

    /* ----- Stinkskabet ----------------------------------------------------
       Syrerne og opleesningen, som i den gamle sc8.6: kolben, varmepladen og
       de to syreflasker paa en hylde. Fra 520 til 840, saa buretten og
       flasken med permanganat staar ude paa bordet mellem zoomboblen og
       skabet, og vaeggen til hoejre for skabet er Kemichaels. Uden kontakt:
       udsugningen er altid taendt (K5). */
    var SKAB = { x0: 520, x1: 840, top: 76, aabning: 320 };

    /* Pulverglasset med staalulden. Skalaen og grunden er sb2.4's og
       sc2.7's (F73, M8). En spatelspids er en tot staaluld paa 0,012-0,028
       g, forskellig hver gang - den gamle sc8.6's stykker (AFVEJ.stykMin og
       stykMax) - saa ca. 0,1 g er fire til syv. */
    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";
    var TOT = [0.012, 0.028];

    NK.OPSTILLING = [
        /* ----- Bageste raekke (uden y, altsaa y = BORD) -----------------
           Under zoomboblen (kassen slutter i 353): vaegten med vejebaaden,
           tareret fra start, og glasset med staaluld. */
        { navn: "vaegt", type: "vaegt", p: { x: 44, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true },
        { navn: "baad", type: "vejebaad", paa: "vaegt", x: 114, spatelGram: [0.004, 0.012], fyldGram: true },
        { navn: "staaluld", type: "pulverglas", x: 246, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "Fe", titel: "glasset med ståluld", overskrift: "glas med ståluld",
          indhold: { V: 0, T: 20, umol: { "staaluld": 30000000 } }, pulverMaks: 30000000, spatelGram: TOT },

        /* Buretten i sit stativ. Spidsen staar i 395 (postens x er kassens
           midte, og spidsen sidder 15 til hoejre for den), og flisen gaar
           fra 349 til 441. Affaldsbaegeret staar paa flisen fra start, saa
           det, der tappes af, har et sted at gaa hen - som i den gamle. */
        { navn: "buret", type: "buret", x: 380 },
        { navn: "affald", type: "baegerLille", underBuret: "buret", x: 395,
          titel: "affaldsbægeret", overskrift: "affaldsbæger" },

        /* Flasken med kaliumpermanganat ved siden af buretten */
        { navn: "kmno4", type: "flaske", x: 478, etiket: ["KMnO₄", "0,0200 M"],
          titel: "flasken med KMnO₄", overskrift: "flaske med KMnO₄",
          indhold: opl(250, { "MnO4-": 20, "K+": 20 }) },

        /* ----- I stinkskabet ----------------------------------------------
           Kolben paa 200 mL tager 50 mL syre i én haeldning (modtager, som
           maaleglasset i sc2.7), og syreflaskerne giver 50 mL ad gangen.
           Varmepladen gaar til 90 °C og ikke til typens 250: syren skal
           ikke koge, den skal bare vaere varm - den gamles plade stod paa
           80. Ved 80 °C er staalulden opleest paa ti sekunder. */
        { navn: "kolbe", type: "kolbe", x: 580, modtager: 50 },
        { navn: "plade", type: "varmeplade", x: 740, temperatur: 90 },

        { navn: "svovlsyre", type: "flaske", x: 560, y: HYLDE, etiket: ["H₂SO₄", "1 M"],
          titel: "flasken med svovlsyre", overskrift: "flaske med svovlsyre", haeldMl: 50,
          indhold: opl(250, { "H+": 2000, "SO42-": 1000 }) },
        { navn: "saltsyre", type: "flaske", x: 626, y: HYLDE, etiket: ["HCl", "2 M"],
          titel: "flasken med saltsyre", overskrift: "flaske med saltsyre", haeldMl: 50,
          indhold: opl(250, { "H+": 2000, "Cl-": 2000 }) },

        /* ----- Til hoejre for skabet: dunken til uorganisk affald ------- */
        { navn: "dunk", type: "affaldsdunk", x: 990, etiket: ["UORGANISK", "affald"],
          titel: "dunken til uorganisk affald", overskrift: "dunk til uorganisk affald" },

        /* ----- Forreste raekke (y = FORREST) ---------------------------
           F93's regel: forrest staar kun det, der er lavere end de 64
           enheders dybde. Kurven (50) og boetten med spatler (74, ankeret i
           30) som i sc2.6; koekkenrullen (44) ved buretten. */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 146, y: FORREST - 2 },
        { navn: "papir", type: "koekkenrulle", x: 470, y: FORREST }
    ];

    /* ----- Bord og zoom (M19) --------------------------------------------
       Bordet er 1040 x 650 som sc6.8's, saa tallene er de samme: 0,82 ved
       1280 x 720, 0,90 ved 1366 x 768, 0,93 ved 1400 x 900 og 1,43 ved
       1920 x 1080.

       Zoomboblen er 135 i radius som sc6.8's og sc2.6's. Naar buretten er
       valgt, viser den skalaen tæt paa ved menisken (T.tegnBuretSkala) -
       det er dér, eleven aflaeser. I kolben viser den partiklerne som i de
       andre forsoeg; H+ er 2000 mM og ville tage hele loftet, saa den og
       sulfat-, chlorid- og kaliumionerne er tilskuere, og det, der
       titreres, er det, der ses.

       K8's tredje session - boblen i kolben (mikro.js, TITRANTEN):
         partikler: 10    35 mM jern(II) er 18 kugler, saa én permanganat
                          og fem jern(II) er en fjerdedel af titreringen -
                          den gamle sc8.6 havde 20 jernatomer og fire MnO4-.
                          Med 6 var det 11, og hver haendelse halvdelen
         bobleUdefra      permanganaten er titranten: den bruges op, i samme
                          oejeblik den er i kolben, saa den kommer ind
                          oppefra, naar tallene har flyttet sig en halv
                          haendelse, og moeder fem jern(II)
         bobleIOverskud   syren (og chloridet i saltsyre) er i saa stort
                          overskud, at haendelsen ikke skal have den som
                          partikler: MnO4- + 5 Fe2+ -> Mn2+ + 5 Fe3+
         ogsaaFaa         efter opleesningen er der kun tre slags ioner i
                          kolben (H+, sulfat og jern(II)), og saa viste boblen
                          syren - til den foerste draabe kom med kalium, og
                          jern(II) faldt ned oppefra midt i titreringen.
                          Med ogsaaFaa er syren tilskuer fra starten

       farveK (stof.js): jern(III)ionernes farvestyrke er gjort 150 gange
       stoerre i tabellen for sb2.4's skyld (F21). Med det tal ville 26 mM
       Fe3+ i kolben vaere moerkebrun, og endepunktets svage lyserøde farve
       kunne ikke ses. Her er den den rigtige: jern(III) i svovlsyre er
       svagt gult. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [
            { x0: 530, x1: 700, y: HYLDE }
        ],
        stinkskab: SKAB,
        plakat: { x: 880, y: 116 },
        bagBord: KEMICHAEL,
        boble: BOBLE, bobleR: BOBLE_R, bobleViger: true, bobleIndhold: 0.9, partikler: 10, partikelRef: 20,
        bobleUdefra: ["MnO4-"], bobleIOverskud: ["H+", "Cl-"],
        farveK: { "Fe3+": 0.003 },
        tilskuere: { centrale: ["staaluld", "Fe2+", "Fe3+", "MnO4-", "Mn2+", "H2(g)", "Cl2(g)"], ogsaaFaa: true }
    };
}());
