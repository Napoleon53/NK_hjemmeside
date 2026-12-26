/* =====================================================================
   opstilling.js - bordet i sc6.8

   Stofferne og reaktionerne staar i den faelles tabel
   ../../../laboratoriet/js/stoftabel.js. Her vaelges kun, hvad der staar
   paa bordet. Kemien i forsoeget er:

       C6H14(l) + Br2  ->  C6H13Br + HBr        (kun i lys)
       HBr + H2O       ->  H3O+ + Br-           (i vandfasen)
       Ag+ + Br-       ->  AgBr(s)              (lysegult bundfald)

   To reagensglas faar hver 5 mL bromvand og 5 mL hexan. Hexanen er
   upolaer og laegger sig oeverst (massefylde 0,66), og naar glasset
   rystes, vandrer det upolaere Br2 op i hexanlaget: D = 32, saa 97 % af
   brommet staar i den oeverste fase, naar de to lag er lige store.
   Det ene glas stilles i lampens holder, det andet pakkes ind i
   alufolie. I lyset spaltes brommet, substitutionen loeber, og farven
   forsvinder paa en halv snes sekunder; i folien sker der ingenting.
   HBr'en har intet fordelingstal og gaar derfor ned i vandet, hvor den
   er en staerk syre - det er dét, pH-meteret og AgNO3 paaviser.

   Tallene: 5 mL bromvand med c(Br2) = 10 mM er 50 µmol brom. Efter
   rystning er [Br2] i hexanlaget 9,7 mM (A = 1,6, tydeligt orange) og i
   vandet 0,3 mM (A = 0,05, naesten farveloest). Er det hele omsat, er der
   50 µmol HBr i 5 mL vand, altsaa [H3O+] = 10 mM og pH = 2,0. Tre
   draaber AgNO3 er 15 µmol soelv mod 50 µmol bromid, saa bundfaldet kommer.

   Lyset: BORD_VALG.rumLys er 0,0006, og lampen giver 1. Substitutionens
   fartLys er 0,12 pr. sekund (den gamle sc6.8's LYS.k), saa
   tidskonstanten er 8 s under lampen, fire timer i lokalets lys og
   uendelig i folien.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }

    /* ----- Bordets maal --------------------------------------------------
       1040 x 650 som sb2.4 og proeverummet (M22: én bordbredde pr.
       animation). Forsoeget har et stinkskab, et stativ, en arbejdslampe
       og tre flasker paa vaeggen, og det er ikke et rum, der kan trykkes
       ned i 760 uden at miste stinkskabet. Zoom 0,90 ved 1366 x 768, som
       sb2.4 (M19). */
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
       Motoren kan et stinkskab som ren data (valg.stinkskab): en bagvaeg
       med udsugningsslidser, en loftskasse med ventilator og en rude,
       der er skubbet op, saa der er en aabning at arbejde i. Det daekker
       den del af vaeggen, arbejdet foregaar i - fra 300 (fri af
       zoomboblen, der slutter i 307) til 800. Plakaten, uret og kaffen
       staar til hoejre for det, hvor vaeggen er fri. Ruden er skubbet
       op til 320 og ikke 300: ved 300 gik dens ramme og haandtag (196-211,
       T.tegnStinkskabFor) hen over etiketten paa draabeflasken, der
       begynder i 200, og »AgNO₃« kunne ikke laeses. Ved 320 er de i
       176-191, over alle fire etiketter paa hylden - som i sc2.6 (F105). */
    var SKAB = { x0: 300, x1: 800, top: 76, aabning: 320,
        /* K5, tredje session: panelet med udsugningens kontakt sidder paa
           hoejre stolpe i oejenhoejde, som paa et rigtigt stinkskab - fri
           af lampen (der slutter i 785) og af plakaten (fra 900). Et klik
           slukker udsugningen; er der brom fremme, kommer dampene ud i
           lokalet, og Kemichael loeber ind og taender den igen. */
        kontakt: { x: 806, y: 300 } };

    /* Stativet til to glas (`stativ2`) er motorens siden M36: sc2.6 skulle
       bruge det samme, og med to kunder hoerer typen i udstyr.js og
       spriten i laboratoriets sprites/. */

    function glas(nr) {
        return { navn: "glas" + nr, type: "reagensglas", stativ: "stativ", hul: nr - 1, nr: String(nr),
                 titel: "glas " + nr, overskrift: "reagensglas " + nr };
    }

    NK.OPSTILLING = [
        /* ----- Bageste raekke (uden y, altsaa y = BORD) -----------------
           Til venstre, under zoomboblen, staar dunken til halogenholdigt
           organisk affald: boblens kasse slutter i 353, og dunken er 130
           hoej, saa der er 147 at staa i. */
        { navn: "dunk", type: "affaldsdunk", x: 70, etiket: ["HALOGEN-", "affald"],
          titel: "dunken til halogenholdigt organisk affald", overskrift: "dunk til halogenholdigt organisk affald" },

        /* Stativet med de to reagensglas, inde i stinkskabet. Hullerne
           ligger i 400 og 460. */
        { navn: "stativ", type: "stativ2", p: { x: 355, y: 400, v: 0 } },
        glas(1), glas(2),

        /* Arbejdslampen. Den er en stoette med ét hul (i 635), saa der er
           plads til ét glas under skaermen - det andet bliver
           kontrolforsoeget, praecis som i den gamle sc6.8. Kontakten
           sidder paa foden. */
        { navn: "lampe", type: "lampe", p: { x: 730, y: 496, v: 0 } },

        /* ----- Flaskehylden inde i skabet ------------------------------- */
        { navn: "bromflaske", type: "flaske", x: 350, y: HYLDE, etiket: ["Br₂(aq)", "bromvand"],
          titel: "flasken med bromvand", overskrift: "flaske med bromvand",
          indhold: opl(120, { "Br2": 10 }), haeldMl: 5 },
        { navn: "hexanflaske", type: "flaske", x: 408, y: HYLDE, etiket: ["C₆H₁₄", "hexan"],
          titel: "flasken med hexan", overskrift: "flaske med hexan",
          indhold: { V: 120, T: 20, sol: "hexan" }, haeldMl: 5 },
        /* Paaskeaegget fra den gamle sc6.8: hex-1-en staar ved siden af
           hexanen og ligner den. Den hoerer ikke til forsoeget - paa
           bromvand giver den en addition, ogsaa uden lys (stoftabel.js) */
        { navn: "hexenflaske", type: "flaske", x: 466, y: HYLDE, etiket: ["C₆H₁₂", "hex-1-en"],
          titel: "flasken med hex-1-en", overskrift: "flaske med hex-1-en",
          indhold: { V: 120, T: 20, sol: "hexen" }, haeldMl: 5 },
        { navn: "ag", type: "draabeflaske", x: 526, y: HYLDE, etiket: ["AgNO₃", "0,1 M"],
          titel: "dråbeflasken med AgNO₃", indhold: opl(60, { "Ag+": 100, "NO3-": 100 }) },

        /* M5: pH-meteret haenger paa et ophaeng paa vaeggen til hoejre for
           stinkskabet, under hylden med kaffen og fri af udsugningens
           kontakt. Bordpladen er tom for vaerktoej. */
        { navn: "ophaeng", type: "ophaeng", p: { x: 990, y: 256, v: 0 }, pladser: 1 },
        { navn: "phmeter", type: "phmeter", ophaeng: "ophaeng", krog: 0 },

        /* ----- Forreste raekke (y = FORREST) ---------------------------
           F93's regel: forrest staar kun det, der er lavere end de 64
           enheders dybde, saa intet bagerst kan blive daekket. Kurven (50),
           folien (44) og propperne (26) er alle under. */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "folie", type: "folie", x: 310, y: FORREST },
        { navn: "prop1", type: "prop", x: 392, y: FORREST, titel: "prop 1", overskrift: "prop" },
        { navn: "prop2", type: "prop", x: 432, y: FORREST, titel: "prop 2", overskrift: "prop" },
        { navn: "papir", type: "koekkenrulle", x: 960, y: FORREST }
    ];

    /* ----- Bord og zoom (M19) --------------------------------------------
       Zoom er laerredets bredde delt med bordets. Bordet er 1040 x 650 som
       sb2.4's, saa tallene er de samme: 0,82 ved 1280 x 720, 0,90 ved
       1366 x 768, 0,93 ved 1400 x 900 og 1,43 ved 1920 x 1080.

       Den bageste raekke fylder 715 af de 1040: dunken (90), stativet
       (150), lampen (220) og luft imellem, saa der er plads til
       taleboblen paa vaeggen til hoejre for skabet.

       Zoomboblen er 135 i radius som sb2.4's. Kassen er 2R + 26 = 296 hoej
       og gaar fra 57 til 353, og dunken (130) staar under den.

       rumLys er lokalets lys. Det er det eneste forsoeg, der har det: i
       alle andre er det 0, og saa er der ingen reaktion, der maerker
       noget.

       Tallet er 0,0006 og ikke den gamle sc6.8's 0,01. Den gamle regnede
       pH som en lige linje i omsaetningen (pH = 6 - 4,3 · reageret), saa
       7 % omsat gav pH 5,7 og »naesten neutral«. Her regnes pH af
       verden, og 7 % af 10 mM er 0,7 mM hydroner, altsaa pH 3,2 - en
       falsk positiv i kontrolglasset, hvis det staar et minut i lokalets
       lys, foer folien kommer paa. Og 0,0006 er ogsaa det rigtigere tal:
       en bromering kraever kortboelget lys, og et reagensglas paa et
       laboratoriebord beholder sin farve timen ud. Med 0,0006 er
       omsaetningen under 1 % paa to minutter (pH 4,1, ingen
       soelvbromid over motorens FAST_MIN) og under 4 % paa en hel
       lektion (maalt: 3,7 %, pH 3,4, uden rystning) - langsomt, men ikke
       nul. Paa mikroniveauet er der slet ingenting at se: bobleMindst
       holder et spor ude af boblen, til der er omsat en fjerdedel. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [
            { x0: 312, x1: 560, y: HYLDE }
        ],
        stinkskab: SKAB,
        plakat: { x: 900, y: 104 },
        bagBord: KEMICHAEL,
        rumLys: 0.0006,
        boble: BOBLE, bobleR: BOBLE_R, bobleIndhold: 0.9, partikler: 6, partikelRef: 1.6,
        /* Vandet ses som molekyler i baggrunden - kun vandet. Hexanen
           staar i forgrunden i stedet (bobleSolvent): det er hexanen,
           reaktionen sker paa, og svage kaeder bag skarpe kaeder gjorde
           kun laget flimret. Boblen viser intet stof, der endnu er under
           40 % af det stoerste i sin fase: saa er der omsat 25 %, foer
           bromhexanen dukker op, og godt 40 %, foer syren ses i vandet -
           og i det moerklagte glas (0,3 % paa en lektion) sker der intet
           paa mikroniveauet overhovedet. */
        bobleMolekyler: ["H2O"],
        /* Hex-1-en staar i forgrunden paa samme vilkaar som hexanen, saa
           additionen kan ses som dét, den er: et Br2, der laegger sig paa
           dobbeltbindingen (K5, tredje session) */
        bobleSolvent: { hexan: 3, hexen: 3 },
        bobleIon: 0.75,
        bobleMindst: 0.4,
        tilskuere: { centrale: ["Br2", "HBr", "C6H13Br", "Br-", "H+"] }
    };
}());
