/* =====================================================================
   opstilling.js - bordet i sc1.3

   Stofferne og reaktionen staar i den faelles tabel
   ../../../laboratoriet/js/stoftabel.js, og udstyret i
   ../../../laboratoriet/js/udstyr.js. Her vaelges kun, hvad der staar
   paa bordet. Kemien i forsoeget er én reaktion:

       2 H2(g) + O2(g)  ->  2 H2O          (knaldgas, naar den antaendes)

   To trykflasker, én med dihydrogen og én med dioxygen, er forbundet med
   slanger til et pneumatisk kar, hvor et maaleglas paa 60 mL staar paa
   hovedet over hullet i karrets hylde, fyldt med vand. Hvert klik paa en
   flaske giver 10 mL gas (portion), som bobler op i glasset og skubber
   vandet ud: seks klik fylder det. Glasset holdes ind i braenderens
   flamme, og blandingen knalder. Lydstyrken er energien, der blev
   frigivet, delt med den stoerste, 60 mL kan give (Stof.antaend): 40 mL
   H2 og 20 mL O2 er 100 %, og de syv blandinger fra 0 : 60 til 60 : 0
   giver 0, 25, 50, 75, 100, 50 og 0 % - de samme tal som i den gamle
   sc1.3, men regnet af motoren og ikke skrevet ind.

   Tallene: 10 mL gas ved 20 °C og 1 atm er 416 µmol (24,06 mL pr. mmol).
   Den bedste blanding er 1663 µmol H2 og 831 µmol O2; der dannes 1663
   µmol vand (30 mg - dug paa glasset), og der frigives 476 J.

   Glasset er fuldt, naar gassen staar helt ned til aabningen. Loeftes
   det op af karret, foer det er fuldt, loeber vandet ud, og luft loeber
   ind (21 % O2): saa knalder det stadig - dihydrogen og luft er ogsaa en
   knaldgas - men blandingen er ikke én af de syv, og maalingen taeller
   ikke (js/maaling.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    /* ----- Bordets maal --------------------------------------------------
       1040 x 650 som sb2.4, sc6.8 og sc2.6 (M22: én bordbredde pr.
       animation). To trykflasker, et kar og en braender paa én raekke
       kraever bredden. Zoom 0,90 ved 1366 x 768 (M19). */
    var BREDDE = 1040;
    var HOEJDE = 650;
    var BORD = 500;               /* bordpladens bagkant */
    var DYBDE = 64;               /* to raekker paa pladen (F93) */
    var FORREST = BORD + DYBDE;   /* forreste raekke, 564 */

    var BOBLE = { x: 172, y: 192 };   /* centrum; radius i BORD_VALG */
    var BOBLE_R = 135;
    var KEMICHAEL = { y: 358, skala: NK.PLAN.bagBord };

    /* Skulderens farve paa flaskerne, som paa rigtige gasflasker (EN
       1089-3): roed til en brandfarlig gas, hvid til dioxygen */
    var ROED = { r: 196, g: 44, b: 38 };
    var HVID = { r: 238, g: 240, b: 242 };

    NK.OPSTILLING = [
        /* ----- Bageste raekke (uden y, altsaa y = BORD) -----------------
           Trykflaskerne til venstre, fri af zoomboblen (dens kasse slutter
           i 307), karret i midten og braenderen til hoejre. Slangerne gaar
           fra flaskernes studse ned i karret og hen under hullet i hylden
           (tegnes af karret, T.slangeSti). Dihydrogen staar laengst vaek og
           gaar yderst. */
        { navn: "h2", type: "trykflaske", x: 390, gas: "H2(g)", slange: "kar", skulder: ROED,
          etiket: ["H₂", "dihydrogen"], titel: "trykflasken med H₂" },
        { navn: "o2", type: "trykflaske", x: 520, gas: "O2(g)", slange: "kar", skulder: HVID,
          etiket: ["O₂", "dioxygen"], titel: "trykflasken med O₂" },

        /* Det pneumatiske kar. Hullet i hylden ligger i 760. */
        { navn: "kar", type: "kar", x: 760 },

        /* Maaleglasset paa hovedet, fyldt med vand, med aabningen over
           hullet. Det staar i karret og ikke paa bordet (kar).
           Paaskeaegget (den gamle sc1.3's knaekChance, K7's tredje
           session): ved det helt rigtige forhold, 40 : 20 - styrke 1 -
           knaekker glasset i 10 % af knaldene. Maalingen taeller stadig,
           Kemichael fejer, og der kommer et nyt glas i karret. */
        { navn: "glas", type: "gasglas", kar: "kar", knaekker: { styrke: 0.99, chance: 0.1 } },

        /* Braenderen, taendt fra start og uden trefod: glasset skal holdes
           ind i flammen, ikke stilles over den. Flammen staar i 975. */
        { navn: "braender", type: "braender", x: 975, taendt: true, trefod: false },

        /* ----- Forreste raekke (y = FORREST) ---------------------------
           Koekkenrullen til en pyt, hvis vandet loeber ud af glasset. Den
           staar under zoomboblen, hvor bordpladen ellers er tom. */
        { navn: "papir", type: "koekkenrulle", x: 200, y: FORREST }
    ];

    /* ----- Bord og zoom (M19) --------------------------------------------
       Bordet er 1040 x 650 som sc6.8's, saa tallene er de samme: 0,82 ved
       1280 x 720, 0,90 ved 1366 x 768, 0,93 ved 1400 x 900 og 1,43 ved
       1920 x 1080.

       Zoomboblen staar i venstre hjoerne med radius 135 som i sc6.8 og
       sc2.6. I et glas med gas viser den molekylerne (K7's tredje
       session, opdaterGasBoble i bord.js): et fuldt glas er tolv, saa 10
       mL er to som i den gamle, og vandet i glasset ligger i bunden af
       boblen. Indholdet er 1,25 og ikke 0,9 som i sc6.8: der er ingen
       ioner at maale dem mod, og tre smaa molekyler paa to atomer hver
       skal kunne ses - dihydrogen er 5 enheder ved 0,9.

       Ingen hylder: der staar intet paa vaeggen ud over plakaten, uret og
       kaffekoppen, der faar sin egen lille hylde under plakaten. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [],
        plakat: { x: 880, y: 104 },
        bagBord: KEMICHAEL,
        boble: BOBLE, bobleR: BOBLE_R, bobleIndhold: 1.25, partikler: 6, partikelRef: 10
    };
}());
