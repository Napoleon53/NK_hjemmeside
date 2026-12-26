/* =====================================================================
   opstilling.js - bordet i sc6.9

   Stofferne og reaktionerne staar i den faelles tabel
   ../../../laboratoriet/js/stoftabel.js, og udstyret i
   ../../../laboratoriet/js/udstyr.js. Her vaelges kun, hvad der staar
   paa bordet. Kemien er tre slags reaktioner (K9 i stoftabellen), for
   hele og for knuste chips:

       chips -> chipskrummer                         (pistillen i morteren)
       chips -> 0,34 fedt + 0,66 chipsrest           (i heptan)
       chips -> Na+ + Cl- + udvaskede chips          (i vand: kun saltet)

   Eleven afvejer ca. 5 g chips paa vaegten, knuser dem i morteren,
   haelder dem i baegerglasset i stinkskabet, vaelger et oploesningsmiddel
   (heptan eller vand), roerer, vejer en tom petriskaal, filtrerer ned i
   den, inddamper paa varmepladen og vejer skaalen igen. Fedtindholdet
   regnes af elevens egne tre vejninger (js/maaling.js):

       fedtindhold = (m(petriskål med rest) - m(tom petriskål)) / m(chips) · 100 %

   Tallene: 20 mL heptan og 5 g chips. Filteret holder 0,5 mL i papiret
   og 0,75 mL pr. gram filterkage tilbage - 3,0 mL af 20, 15 % - saa et
   godt knust og godt roert forsoeg giver ca. 29 % uden skylning. En
   skylning med 20 mL heptan mere vasker det meste af resten ud (ca. 3 %
   af fedtet bliver i filteret): ca. 33 %. Varedeklarationen siger 34.
   Med vand bliver det omkring 1 % - kun saltet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    /* ----- Bordets maal --------------------------------------------------
       1040 x 650 som sb2.4, sc6.8, sc2.6, sc1.3 og sc8.6 (M22: én
       bordbredde pr. animation). Zoom 0,90 ved 1366 x 768 (M19). */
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
       Heptan er brandfarligt og damper, saa alt med heptan foregaar i
       stinkskabet, som i den gamle sc6.9: baegerglasset, filtreringen,
       varmepladen og de to flasker paa en hylde over pladen. Fra 460 (fri
       af pistillen) til 900; plakaten haenger mellem zoomboblen og skabet,
       og vaeggen til hoejre for skabet er Kemichaels. Uden kontakt:
       udsugningen er altid taendt (K5). */
    var SKAB = { x0: 460, x1: 900, top: 76, aabning: 320 };

    /* ----- Filterstativet og tragten -------------------------------------
       Stativets venstre kant staar i 595, og ringen, tragten sidder i, har
       sin midte 58 til hoejre for den. Tragtens aabning (typens anker) er
       26 over ringen, som i den gamle, saa stilken slutter i 454 - 15 over
       randen af en petriskaal paa stativets fod. K9's tredje session
       rykkede stativet og baegerglasset 50 og 30 til venstre, saa der er
       plads til braenderen paa sin trefod mellem stativet og pladen. */
    var STATIV_X = 590;                         /* stativets midte */
    var RING = { x: STATIV_X - 45 + 58, y: BORD - 250 + 130 };

    NK.OPSTILLING = [
        /* ----- Bageste raekke (uden y, altsaa y = BORD) -----------------
           Under zoomboblen (kassen slutter i 353): vaegten med vejebaaden,
           tareret fra start, som i sc8.6. To decimaler, som den gamle. */
        { navn: "vaegt", type: "vaegt", p: { x: 40, y: BORD - 62, v: 0 }, decimaler: 2, tareret: true },
        { navn: "baad", type: "vejebaad", paa: "vaegt", x: 110, fyldGram: { maks: 10 } },
        /* Posen med chips: en ren spatel tager én chip ad gangen, 0,34-0,66
           g (den gamles chipMin og chipMax), saa ca. 5 g er otte til tolv */
        { navn: "chips", type: "pose", x: 240, indhold: { V: 0, T: 20, umol: { "chips": 175000000 } },
          pulverMaks: 175000000, spatelGram: [0.34, 0.66] },
        /* Morteren og pistillen, der staar paa hovedet ved siden af den */
        { navn: "morter", type: "morter", x: 352 },
        { navn: "pistil", type: "pistil", x: 424 },

        /* ----- I stinkskabet ----------------------------------------------
           Glasstaven haenger paa et ophaeng paa skabets bagvaeg til venstre
           (M5), fri af baegerglasset. Baegerglasset haelder det hele i én
           haeldning (haeldMl: 0) og er en kilde (M16), saa det kan haeldes
           i tragten med to klik. */
        { navn: "ophaeng", type: "ophaeng", p: { x: 468, y: 256, v: 0 }, pladser: 1 },
        { navn: "glasstav", type: "glasstav", ophaeng: "ophaeng", krog: 0 },
        { navn: "baeger", type: "baegerLille", x: 505, haeldMl: 0, kilde: true },
        { navn: "fstativ", type: "filterstativ", x: STATIV_X },
        { navn: "tragt", type: "tragt", p: { x: RING.x, y: RING.y - 26, v: 0 }, filterstativ: "fstativ", modtager: 45 },
        /* K9's tredje session: bunsenbraenderen paa sin trefod, som i den
           gamle - slukket fra start, taendes med et klik. Vand kan
           inddampes over den; staar heptan over flammen, antaendes dampene
           efter 1,6 s (braenderens antaender, bord.js opdaterBrand), og
           Kemichael tager braenderen resten af sessionen. */
        { navn: "braender", type: "braender", x: 674 },
        /* Varmepladen gaar til 130 °C: heptan koger ved 98 og vand ved
           100, og ingen af dem skal koge voldsomt. Heptans selvantaendelse
           er over 200 °C. */
        { navn: "plade", type: "varmeplade", x: 802, temperatur: 130 },
        /* Heptan og vand paa hylden over pladen. En haeldning er 20 mL, og
           sproejteflasken giver en sjat eller fylder op til et rumfang. */
        { navn: "heptan", type: "flaske", x: 745, y: HYLDE, etiket: ["C₇H₁₆", "heptan"],
          titel: "flasken med heptan", overskrift: "flaske med heptan", haeldMl: 20,
          indhold: { V: 250, T: 20, sol: "heptan" } },
        { navn: "vand", type: "sproejteflaske", x: 840, y: HYLDE, titel: "sprøjteflasken med vand",
          indhold: { V: 500, T: 20, mM: {} } },

        /* ----- Til hoejre for skabet: dunken til organisk affald -------- */
        { navn: "dunk", type: "affaldsdunk", x: 990, etiket: ["ORGANISK", "affald"],
          titel: "dunken til organisk affald", overskrift: "dunk til organisk affald" },

        /* ----- Forreste raekke (y = FORREST) ---------------------------
           F93's regel: forrest staar kun det, der er lavere end de 64
           enheders dybde. Kurven (50), boetten med spatler og
           petriskaalen (26), der vejer noget forskelligt hver gang, som i
           den gamle (31,5-38,5 g, den gamles SKAAL), og koekkenrullen (44). */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 146, y: FORREST - 2 },
        { navn: "skaal", type: "petriskaal", x: 262, y: FORREST, masse: [31.5, 38.5] },
        { navn: "papir", type: "koekkenrulle", x: 430, y: FORREST }
    ];

    /* Hvor vejebaaden stilles, naar chipsene er haeldt i morteren (js/maaling.js):
       ved siden af vaegten i forreste raekke, som den gamles »parkeret« */
    NK.PARKERING = { baad: { x: 196, y: FORREST } };

    /* ----- Bord og zoom (M19) --------------------------------------------
       Bordet er 1040 x 650 som sc6.8's og sc8.6's, saa tallene er de
       samme: 0,82 ved 1280 x 720, 0,90 ved 1366 x 768, 0,93 ved 1400 x 900
       og 1,43 ved 1920 x 1080. Zoomboblen er 135 i radius.

       K9's tredje session - det, boblen viser (mikro.js, STYKKET og
       FILTRERPAPIRET), som den gamle sc6.9:
         stykket          chipsene er stivelseskaeder med fedtmolekyler og
                          en lille saltkrystal imellem - ogsaa i den toerre
                          morter - og knusningen deler stykket i tre. Det
                          er data paa materialerne i stoftabellen (stykke)
         partikelRefGram  et gram-stof taelles i µg/mL og ikke i mM, saa det
                          har sin egen maalestok: 1,6 g fedt i 20 mL heptan
                          er seks molekyler, i stykket eller i oploesningen.
                          Ionerne fra saltet i vand har den almindelige (100)
         bobleSolvent     to heptanmolekyler i forgrunden, der omgiver
                          fedtet - det er dem, der traekker det ud
         bobleMolekyler   vandet i baggrunden i vandfasen, som i sc6.8
       Fedtet er et molekyle (et triglycerid, model i stoftabellen), og det
       er de samme molekyler, der gaar ud af stykket og ind i heptanen. I en
       tragt ligger stykket paa filtrerpapiret, og vaesken gaar gennem
       porerne, mens det drypper. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [
            { x0: 705, x1: 885, y: HYLDE }
        ],
        stinkskab: SKAB,
        plakat: { x: 308, y: 116 },
        bagBord: KEMICHAEL,
        boble: BOBLE, bobleR: BOBLE_R, bobleViger: true, bobleIndhold: 0.9,
        partikelRefGram: 80000, bobleSolvent: { heptan: 2 }, bobleMolekyler: ["H2O"],
        tilskuere: { centrale: ["chips", "chipskrummer", "chipsrest", "chipsudvasket", "fedt", "fedt(s)", "Na+", "Cl-"] },
        /* K9's tredje session: petriskaalen kan ikke tages over 40 °C,
           heller ikke naar den er toer (varmToer) - den gamles »Glas
           husker varme laenge« */
        varmGraense: 40, varmToer: true
    };
}());
