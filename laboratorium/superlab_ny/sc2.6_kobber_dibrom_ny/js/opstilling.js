/* =====================================================================
   opstilling.js - bordet i sc2.6

   Stofferne og reaktionerne staar i den faelles tabel
   ../../../laboratoriet/js/stoftabel.js. Her vaelges kun, hvad der staar
   paa bordet. Kemien i forsoeget er:

       Cu(s) + Br2           ->  Cu2+ + 2 Br-          (i kolben, med rystning)
       Cu2+ + 4 NH3          ->  [Cu(NH3)4]2+          (moerkeblaat, glas 1)
       Ag+ + Br-             ->  AgBr(s)               (lysegult bundfald, glas 2)

   og undervejs i glasset med ammoniak, som i ethvert laboratorium:

       Cu2+ + 2 OH-          ->  Cu(OH)2(s)            (lyseblaat bundfald)
       Cu(OH)2(s) + 4 NH3    ->  [Cu(NH3)4]2+ + 2 OH-  (oploeses i overskud)

   Tallene: 20 mL bromvand med c(Br2) = 10 mM (den samme flaske som i
   sc6.8) er 200 µmol brom, og en spatelspids kobberspaaner er motorens
   1,5 mmol, altsaa syv gange saa meget - kobberet er i overskud, og der
   bliver kobber tilbage. 20 mL og ikke 10: i en kolbe paa 200 mL er 10
   mL et lag, man knap kan se farven i. Reaktionen staar naesten stille, naar
   kolben staar paa bordet (0,4 % pr. sekund), og gaar i gang, naar den
   rystes (stoftabellen: fartRyst 0,3). Er det hele omsat, er der 200
   µmol Cu2+ og 400 µmol Br- i 20 mL: [Cu2+] = 10 mM, A = 0,12 i et
   reagensglas - svagt blaat, som den gamle sc2.6's »svagt blaagroen«.

   Hvert reagensglas faar 5 mL (haeldMl paa kolben), altsaa 50 µmol
   Cu2+ og 100 µmol Br-, og de sidste 10 mL bliver i kolben og gaar i
   dunken. Kobberet bliver i kolben: det har stykker i stoftabellen (K6).

   Ammoniakken er KONCENTRERET (25 %, 13,4 M), og det er et valg:
   komplekset er staerkt (log β4 = 13,7), men kobber(II)hydroxid er
   tungtoploeseligt, og det lyseblaa bundfald, de foerste draaber giver,
   oploeses kun i et overskud. Maalt med motoren (5 mL, 50 µmol Cu2+,
   rystet og ventet): med koncentreret ammoniak er bundfaldet vaek efter
   5 draaber og halvt efter 1; med 6 M ammoniak skal der 12 til, og med
   2 M bliver det aldrig vaek draabevis - det kraever omkring to mL. Det
   passer med laboratoriet, hvor det netop er koncentreret ammoniak, der
   staar i stinkskabet. En draabe er 0,05 mL (bord.js), altsaa 670 µmol.

   Soelvnitratet er 0,1 M som i sc6.8: tre draaber er 15 µmol soelv
   mod 100 µmol bromid, saa der kommer bundfald ved hver draabe.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }

    /* ----- Bordets maal --------------------------------------------------
       1040 x 650 som sc6.8 og sb2.4 (M22: én bordbredde pr. animation).
       Forsoeget foregaar i et stinkskab, og det er det samme skab som
       sc6.8's: 500 bredt, med kontakten paa hoejre stolpe. Zoom 0,90 ved
       1366 x 768 (M19). */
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
       Som i sc6.8: fra 300 (fri af zoomboblen, der slutter i 307) til
       800, og kontakten til udsugningen paa hoejre stolpe. Udsugningen er
       taendt fra start; slukkes den, mens der er brom fremme, kommer
       dampene ud i lokalet, og Kemichael taender den igen (K5). Den gamle
       sc2.6 begyndte med udsugningen slukket og et trin, der taendte den -
       her er det et uheld at slukke den og ikke et trin at taende den.
       Ruden er skubbet op til aabning 320, som i sc6.8 siden F105:
       ved 300 gaar dens ramme (196-211) lige hen over etiketterne paa
       draabeflaskerne paa hylden, og »AgNO₃« kan ikke laeses (F105). */
    var SKAB = { x0: 300, x1: 800, top: 76, aabning: 320, kontakt: { x: 806, y: 300 } };

    /* Stativet til to glas (`stativ2`) er motorens siden M36 - det samme
       som sc6.8's, og den gamle sc2.6 havde det samme. */

    function glas(nr) {
        return { navn: "glas" + nr, type: "reagensglas", stativ: "stativ", hul: nr - 1, nr: String(nr),
                 titel: "glas " + nr, overskrift: "reagensglas " + nr };
    }

    /* Pulverglasset med kobberspaanerne. Skalaen og grunden er sb2.4's og
       sc2.7's (F73, M8): etiketten og faremaerkerne paa et 30 mL
       pulverglas kan ikke laeses i forgrundens maalestok. En spatelspids
       er motorens egen (1,5 mmol), og en ren spatel kommer selv fra
       boetten, naar pulverglasset holdes over kolben (F54). */
    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";

    NK.OPSTILLING = [
        /* ----- Bageste raekke (uden y, altsaa y = BORD) -----------------
           Til venstre, under zoomboblen, staar dunken til tungmetalaffald:
           boblens kasse slutter i 353, og dunken er 130 hoej. Kobber- og
           soelvionerne skal i den, og det samme skal kobberet fra kolben. */
        { navn: "dunk", type: "affaldsdunk", x: 70, etiket: ["TUNGMETAL", "affald"],
          titel: "dunken til tungmetalaffald", overskrift: "dunk til tungmetalaffald" },

        /* Den koniske kolbe, hvor kobberet og brommet reagerer. Den giver
           5 mL ad gangen, saa hvert reagensglas faar halvdelen.
           Paaskeaegget (K6's tredje session, den gamle sc2.6's): rystes
           kolben MEGET voldsomt med musen, glider den ud af haanden og
           knuses paa bordet - over proppens graense (1300), saa almindelig
           haard rystning faar proppen til at springe, og kun det helt vilde
           taber kolben. Anden gang skal der mere til, og efter to gange
           holder haanden fast, som i den gamle. Knappen Ryst glasset taber
           den aldrig. Den gamles graenser var 2600 og 3600 i 0,7 og 0,9 s,
           men med en anden maalestok (fuld rystning var 450 der og er 900
           i motoren), saa tallene er sat mod proppens og ikke mod den gamles. */
        { navn: "kolbe", type: "kolbe", x: 372, haeldMl: 5,
          glider: { fart: [1600, 2000], tid: [0.5, 0.7] } },

        /* Stativet med de to reagensglas. Hullerne ligger i 500 og 560. */
        { navn: "stativ", type: "stativ2", p: { x: 455, y: 400, v: 0 } },
        glas(1), glas(2),

        /* Vasken inde i stinkskabet, som i den gamle sc2.6 - og det er
           ogsaa dér, resterne IKKE skal haeldes (Kemichael, »vask« i
           js/app.js). Kummen og hanen som i sb2.4 (F53). */
        { navn: "vask", type: "kumme", x: 720, y: 543, titel: "vasken" },
        { navn: "hane", type: "vandhane", x: 732, y: 524, titel: "hanen med demineraliseret vand" },

        /* ----- Flaskehylden inde i skabet ------------------------------- */
        { navn: "kobber", type: "pulverglas", x: 346, y: HYLDE, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "Cu", titel: "glasset med kobberspåner", overskrift: "glas med kobberspåner",
          indhold: { V: 0, T: 20, umol: { "Cu(s)": 30000 } }, pulverMaks: 30000 },
        { navn: "bromflaske", type: "flaske", x: 420, y: HYLDE, etiket: ["Br₂(aq)", "bromvand"],
          titel: "flasken med bromvand", overskrift: "flaske med bromvand",
          indhold: opl(120, { "Br2": 10 }), haeldMl: 20 },
        { navn: "nh3", type: "draabeflaske", x: 482, y: HYLDE, etiket: ["NH₃", "konc."],
          titel: "dråbeflasken med ammoniak", overskrift: "dråbeflaske med NH₃",
          indhold: opl(60, { "NH3": 13400 }) },
        { navn: "ag", type: "draabeflaske", x: 540, y: HYLDE, etiket: ["AgNO₃", "0,1 M"],
          titel: "dråbeflasken med AgNO₃", indhold: opl(60, { "Ag+": 100, "NO3-": 100 }) },

        /* ----- Forreste raekke (y = FORREST) ---------------------------
           F93's regel: forrest staar kun det, der er lavere end de 64
           enheders dybde. Kurven (50), proppen (26) og koekkenrullen (44)
           er under; boetten med spatler er 74, men dens anker sidder i 30,
           saa den staar som i sb2.4. */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 146, y: FORREST - 2 },
        { navn: "prop", type: "prop", x: 420, y: FORREST },
        { navn: "papir", type: "koekkenrulle", x: 960, y: FORREST }
    ];

    /* ----- Bord og zoom (M19) --------------------------------------------
       Bordet er 1040 x 650 som sc6.8's, saa tallene er de samme: 0,82 ved
       1280 x 720, 0,90 ved 1366 x 768, 0,93 ved 1400 x 900 og 1,43 ved
       1920 x 1080.

       Zoomboblen er 135 i radius som sc6.8's og sb2.4's, med seks kugler
       pr. 10 mM, saa de 10 mM Cu2+ og 20 mM Br- i et reagensglas er 6 og
       12 kugler.

       Det, den viser (K6's tredje session), er stoftabellens: kobberet er
       et metal (metal paa Cu(s)) og ligger som et gitter paa bunden af
       kolben, og det er dets overflade, brommet rammer - en enhed i
       krystallen bliver, hvor den er, og det, den reagerer med, kommer
       til den (mikro.js, ankeret). Ammoniakken og komplekset er molekyler
       (model), og liganderne saetter sig én ad gangen (trinvis paa
       cu_nh3 og cuoh2_nh3), som i den gamle sc2.6.

       Det eneste, forsoeget selv vaelger, er bobleMindst: 0,005. Efter
       tyve sekunders rystning er der 0,07 mM Br2 tilbage i et
       reagensglas mod 20 mM bromid, og reglen om mindst én kugle pr.
       stof (F9) gav en kugle Br2 i hvert glas - ogsaa i glasset med
       ammoniak, hvor brommet for laengst var vaek for oejet. 0,005 af
       fasens stoerste stof holder det ude: i kolben forsvinder brommet
       fra boblen, naar der er under 7,5 µmol tilbage af 200 (0,4 mM,
       taet ved trinnets 0,3 mM), og de foerste kobber(II)ioner kommer,
       naar der er omsat godt 3 %. Komplekset er 1,6 % af ammoniakken
       efter fem draaber og er med. Bundfald er undtaget (K5). */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [
            { x0: 312, x1: 580, y: HYLDE }
        ],
        stinkskab: SKAB,
        plakat: { x: 900, y: 104 },
        bagBord: KEMICHAEL,
        boble: BOBLE, bobleR: BOBLE_R, bobleIndhold: 0.9, partikler: 6, partikelRef: 10, bobleMindst: 0.005,
        tilskuere: { centrale: ["Cu(s)", "Cu2+", "Br2", "Br-", "NH3", "OH-", "Cu(NH3)42+", "Cu(OH)2(s)", "Ag+", "AgBr(s)"] }
    };
}());
