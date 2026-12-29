/* =====================================================================
   data.js - kapitlerne i Kemihammeren

   Et kapitel har puljer af kort, maal (det, der skal slaas) og niveauer.

   Et kort er "tekst | forklaring | maerker". Teksten staar paa kortet,
   forklaringen i panelet og paa kortet efter et forkert slag ("Na er
   natrium, ..."). Maerkerne er de maal, kortet passer til. Et maerke med ?
   foran betyder, at svaret ikke er entydigt; kortet kommer ikke paa bordet,
   mens det er maalet. "mol:" foran teksten er en zigzagformel (SMILES),
   {a|b} er en broek, og _m_ er kursiv.

   Et maal: { pulje, tekst, linje, hvem, hvorfor }
     "Slå alle " + tekst; linje staar lille ved siden af.

   Indholdet foelger Kemibogen C (elektronegativiteterne, faeldningstabellen,
   spaendingsraekken og tabellen over syrer og baser er bogens).

   Niveauer med ude: true er taget ud (Niels 11. dec. 2026: "der skal være
   færre kategorier man kan vælge.. kun der hvor man træner noget"). Tilbage
   er dem, hvor kortet er kort (et symbol, en ion, en formel, et navn) og
   afgoeres med det, eleven ved. Ude er dem, hvor eleven skal regne, taelle
   atomer i et skema eller tegne molekylet i hovedet. Slet ude: true for at
   faa et niveau tilbage. Hvert niveau husker sin plads i listen (plads), saa
   det klarede i browseren ikke flytter over paa et andet niveau.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = {};

    /* ----- Hastighederne og balancen (som lag 1 i Syntesemester) --------- */
    D.SPIL = {
        ANDEL_MAAL: 0.5,
        FARTER: [
            { navn: "Langsom",    oppe: 7000, nyt: 2000, maks: 4 },
            { navn: "Rolig",      oppe: 4500, nyt: 1400, maks: 4 },
            { navn: "Hurtig",     oppe: 2700, nyt: 950,  maks: 4 },
            { navn: "Lynhurtig",  oppe: 1700, nyt: 650,  maks: 5 }
        ],
        /* Standard har kun de tre foerste. Niels 11. dec. 2026: "lynhurtig [skal] nok
           fjernes som standard-kategori.. Det er for hurtigt". */
        STANDARD: 3,
        /* Automatisk skift efter s (0: klik). Niels 11. dec. 2026: "måske skal automatisk
           skift kun have 2 indstillinger i standardudgaven" (foer 0, 3, 6 og 10) */
        AUTO: [0, 5],
        /* Boksen med det naeste maal i rekorden. Niels 11. dec. 2026: "I rekord skal skiftene
           være lidt langsommere.. måske 1 sekund mere mellem hvert skift" (foer 1400) */
        SKIFT_MS: 2400,
        /* Kortet foer et niveau og boksen med det naeste maal: knappen virker foerst
           efter LAES_MS. Niels 11. dec. 2026: "Man skal have tid til at læse når kortet
           skifter fra start.. Man ender hurtigt med at komme til at klikke start og
           først der ser man kortet." */
        LAES_MS: 2000,
        REKORD: {
            /* FART: Hurtig (Niels 11. dec. 2026: "Rekordudgaven må gerne begynde i hurtig"; foer Lynhurtig) */
            TID: 90, TID_PR_GRUPPE: 5, LIV: 3, PR_MAAL: [5, 10], FART: 2, HURTIGERE: 0.95,
            MIN_OPPE: 1000, MIN_NYT: 420, POINT: 100, SERIE: 5, MAKS_FAKTOR: 5
        }
    };

    /* ----- Kapitel 1: grundstofferne regnes ud af tabellen -------------------
       [symbol, navn, hovedgruppe (0: undergruppe), periode, art] */
    var GRUNDSTOFFER = [
        ["H", "hydrogen", 1, 1, "i"], ["He", "helium", 8, 1, "i"],
        ["Li", "lithium", 1, 2, "m"], ["Be", "beryllium", 2, 2, "m"], ["C", "carbon", 4, 2, "i"], ["N", "nitrogen", 5, 2, "i"],
        ["O", "oxygen", 6, 2, "i"], ["F", "fluor", 7, 2, "i"], ["Ne", "neon", 8, 2, "i"],
        ["Na", "natrium", 1, 3, "m"], ["Mg", "magnesium", 2, 3, "m"], ["Al", "aluminium", 3, 3, "m"], ["Si", "silicium", 4, 3, "h"],
        ["P", "phosphor", 5, 3, "i"], ["S", "svovl", 6, 3, "i"], ["Cl", "chlor", 7, 3, "i"], ["Ar", "argon", 8, 3, "i"],
        ["K", "kalium", 1, 4, "m"], ["Ca", "calcium", 2, 4, "m"], ["Br", "brom", 7, 4, "i"], ["Kr", "krypton", 8, 4, "i"],
        ["I", "iod", 7, 5, "i"], ["Rb", "rubidium", 1, 5, "m"], ["Ba", "barium", 2, 6, "m"],
        ["Fe", "jern", 0, 4, "m"], ["Cu", "kobber", 0, 4, "m"], ["Zn", "zink", 0, 4, "m"], ["Ag", "sølv", 0, 5, "m"], ["Au", "guld", 0, 6, "m"]
    ];
    D.GRUNDSTOFFER = GRUNDSTOFFER;
    var ART = { m: "et metal", i: "et ikke-metal", h: "et halvmetal" };
    var grund = GRUNDSTOFFER.map(function (g) {
        var m = [];
        if (g[4] === "m") m.push("metal");
        else if (g[4] === "i") m.push("ikkemetal");
        else m.push("?metal", "?ikkemetal");
        if (g[2] === 1 && g[0] !== "H") m.push("alkali");
        if (g[2] === 7) m.push("halogen");
        if (g[2] === 8) m.push("aedel");
        if (g[3] === 2) m.push("periode2");
        if (g[3] === 3) m.push("skal3");
        if (g[2] === 0) m.push("?v1", "?v2", "?v7");
        else if (g[0] === "He") m.push("v2");
        else if (g[2] === 1) m.push("v1");
        else if (g[2] === 2) m.push("v2");
        else if (g[2] === 7) m.push("v7");
        return g[0] + " | " + g[1] + ", " + ART[g[4]] + " i " + (g[2] ? "hovedgruppe " + g[2] : "en undergruppe") + " og " + g[3] + ". periode | " + m.join(" ");
    });

    D.KAPITLER = [];

    D.KAPITLER.push({
        nr: 1, navn: "Atomer",
        puljer: {
            grund: grund,
            struktur: [
                "(1) | hydrogen, som har én elektron, men ikke er et alkalimetal | ",
                "(2) | helium. Med kun én skal er den fuld med 2 elektroner | sAedel",
                "(2, 1) | lithium, hovedgruppe 1 | sAlk", "(2, 8, 1) | natrium, hovedgruppe 1 | sAlk",
                "(2, 8, 8, 1) | kalium, hovedgruppe 1 | sAlk", "(2, 8, 18, 8, 1) | rubidium, hovedgruppe 1 | sAlk",
                "(2, 7) | fluor, hovedgruppe 7 | sHal", "(2, 8, 7) | chlor, hovedgruppe 7 | sHal",
                "(2, 8, 18, 7) | brom, hovedgruppe 7 | sHal", "(2, 8, 18, 18, 7) | iod, hovedgruppe 7 | sHal",
                "(2, 8) | neon, hovedgruppe 8 | sAedel", "(2, 8, 8) | argon, hovedgruppe 8 | sAedel", "(2, 8, 18, 8) | krypton, hovedgruppe 8 | sAedel",
                "(2, 2) | beryllium, hovedgruppe 2 | ", "(2, 4) | carbon, hovedgruppe 4 | ", "(2, 6) | oxygen, hovedgruppe 6 | ",
                "(2, 8, 2) | magnesium, hovedgruppe 2 | ", "(2, 8, 3) | aluminium, hovedgruppe 3 | ", "(2, 8, 5) | phosphor, hovedgruppe 5 | ",
                "(2, 8, 6) | svovl, hovedgruppe 6 | "
            ],
            stoffer: [
                "O₂ | dioxygen. Der er kun oxygenatomer | gs", "N₂ | dinitrogen. Der er kun nitrogenatomer | gs", "H₂ | dihydrogen. Der er kun hydrogenatomer | gs",
                "Cl₂ | dichlor. Der er kun chloratomer | gs", "He | helium. Der er kun heliumatomer | gs", "Fe | jern. Der er kun jernatomer | gs",
                "S₈ | svovl. Der er kun svovlatomer | gs", "O₃ | ozon. Der er kun oxygenatomer | gs", "Au | guld. Der er kun guldatomer | gs",
                "H₂O | vand, af hydrogen og oxygen | fb", "CO₂ | carbondioxid, af carbon og oxygen | fb", "NH₃ | ammoniak, af nitrogen og hydrogen | fb",
                "CH₄ | methan, af carbon og hydrogen | fb", "NaCl | natriumchlorid, af natrium og chlor | fb", "CO | carbonmonoxid, af carbon og oxygen | fb",
                "MgO | magnesiumoxid, af magnesium og oxygen | fb", "HCl | hydrogenchlorid, af hydrogen og chlor | fb", "Fe₂O₃ | jern(III)oxid, af jern og oxygen | fb"
            ],
            skema: [
                "2 H₂ + O₂ → 2 H₂O | et afstemt reaktionsskema | afst", "N₂ + 3 H₂ → 2 NH₃ | et afstemt reaktionsskema | afst",
                "C + O₂ → CO₂ | et afstemt reaktionsskema | afst", "2 Mg + O₂ → 2 MgO | et afstemt reaktionsskema | afst",
                "CH₄ + 2 O₂ → CO₂ + 2 H₂O | et afstemt reaktionsskema | afst", "4 Al + 3 O₂ → 2 Al₂O₃ | et afstemt reaktionsskema | afst",
                "2 Na + Cl₂ → 2 NaCl | et afstemt reaktionsskema | afst", "H₂ + Cl₂ → 2 HCl | et afstemt reaktionsskema | afst",
                "H₂ + O₂ → H₂O | ikke afstemt: 2 O før pilen og 1 O efter | uafst", "N₂ + H₂ → NH₃ | ikke afstemt: 2 N før pilen og 1 N efter | uafst",
                "Mg + O₂ → MgO | ikke afstemt: 2 O før pilen og 1 O efter | uafst", "CH₄ + O₂ → CO₂ + 2 H₂O | ikke afstemt: 2 O før pilen og 4 O efter | uafst",
                "Al + O₂ → Al₂O₃ | ikke afstemt: 1 Al før pilen og 2 Al efter | uafst", "Na + Cl₂ → NaCl | ikke afstemt: 2 Cl før pilen og 1 Cl efter | uafst",
                "H₂ + Cl₂ → HCl | ikke afstemt: 2 H før pilen og 1 H efter | uafst", "C + O₂ → 2 CO | ikke afstemt: 1 C før pilen og 2 C efter | uafst"
            ]
        },
        maal: {
            metal: { pulje: "grund", tekst: "metaller", hvem: "grundstoffer til venstre for trappen i det periodiske system", hvorfor: "Metallerne står til venstre for og under trappen i det periodiske system." },
            ikkemetal: { pulje: "grund", tekst: "ikke-metaller", hvem: "grundstoffer til højre for trappen, og hydrogen", hvorfor: "Ikke-metallerne står til højre for og over trappen i det periodiske system. Hydrogen er også et ikke-metal." },
            alkali: { pulje: "grund", tekst: "alkalimetaller", linje: "hovedgruppe 1", hvem: "hovedgruppe 1 uden hydrogen", hvorfor: "Alkalimetallerne er hovedgruppe 1 uden hydrogen." },
            halogen: { pulje: "grund", tekst: "halogener", linje: "hovedgruppe 7", hvem: "hovedgruppe 7", hvorfor: "Halogenerne er hovedgruppe 7." },
            aedel: { pulje: "grund", tekst: "ædelgasser", linje: "hovedgruppe 8", hvem: "hovedgruppe 8", hvorfor: "Ædelgasserne er hovedgruppe 8." },
            periode2: { pulje: "grund", tekst: "grundstoffer i 2. periode", hvem: "anden vandrette række, fra lithium til neon", hvorfor: "2. periode er den anden vandrette række, fra lithium til neon." },
            skal3: { pulje: "grund", tekst: "atomer med tre skaller", hvem: "3. periode, for periodens nummer er antallet af skaller", hvorfor: "Periodens nummer er antallet af skaller, så atomerne står i 3. periode." },
            v1: { pulje: "grund", tekst: "atomer med 1 valenselektron", hvem: "hovedgruppe 1, også hydrogen", hvorfor: "Hovedgruppens nummer er antallet af valenselektroner." },
            v2: { pulje: "grund", tekst: "atomer med 2 valenselektroner", hvem: "hovedgruppe 2, og helium", hvorfor: "Hovedgruppens nummer er antallet af valenselektroner. Helium har kun 2 elektroner i alt." },
            v7: { pulje: "grund", tekst: "atomer med 7 valenselektroner", hvem: "hovedgruppe 7", hvorfor: "Hovedgruppens nummer er antallet af valenselektroner." },
            sAlk: { pulje: "struktur", tekst: "alkalimetaller", linje: "elektronstruktur", hvem: "1 elektron i yderste skal (ikke hydrogen)", hvorfor: "Et alkalimetal har 1 elektron i yderste skal." },
            sHal: { pulje: "struktur", tekst: "halogener", linje: "elektronstruktur", hvem: "7 elektroner i yderste skal", hvorfor: "En halogen har 7 elektroner i yderste skal." },
            sAedel: { pulje: "struktur", tekst: "ædelgasser", linje: "elektronstruktur", hvem: "8 elektroner i yderste skal, eller 2 i den første", hvorfor: "En ædelgas har 8 elektroner i yderste skal. Helium har kun én skal, og den er fuld med 2." },
            gs: { pulje: "stoffer", tekst: "grundstoffer", hvem: "kun én slags atomer", hvorfor: "Et grundstof består af kun én slags atomer." },
            fb: { pulje: "stoffer", tekst: "kemiske forbindelser", hvem: "atomer fra flere grundstoffer", hvorfor: "I en kemisk forbindelse er atomer fra flere grundstoffer bundet sammen." },
            afst: { pulje: "skema", tekst: "afstemte reaktionsskemaer", hvem: "lige mange atomer af hver slags før og efter pilen", hvorfor: "Der skal være lige mange atomer af hver slags før og efter pilen." },
            uafst: { pulje: "skema", tekst: "skemaer, der ikke er afstemt", hvem: "ikke lige mange atomer før og efter pilen", hvorfor: "Tæl atomerne før og efter pilen. Er der ikke lige mange af hver slags, er skemaet ikke afstemt." }
        },
        niveauer: [
            { navn: "Metaller og ikke-metaller", maal: [["metal", 4], ["ikkemetal", 4]] },
            { navn: "Hovedgrupper", maal: [["alkali", 3], ["halogen", 3], ["aedel", 3]] },
            { navn: "Perioder og skaller", maal: [["periode2", 4], ["skal3", 4]] },
            { navn: "Valenselektroner", maal: [["v1", 3], ["v2", 3], ["v7", 3]] },
            { navn: "Elektronstruktur", maal: [["sAlk", 3], ["sHal", 3], ["sAedel", 3]] },
            { navn: "Grundstof eller forbindelse", maal: [["gs", 4], ["fb", 4]] },
            { navn: "Afstemte skemaer", maal: [["afst", 5], ["uafst", 4]], ude: true }
        ]
    });

    D.KAPITLER.push({
        nr: 2, navn: "Ioner",
        puljer: {
            navne: [
                "natriumion | Na⁺, en positiv ion med ladningen +1 | pos enkelt", "kaliumion | K⁺, en positiv ion med ladningen +1 | pos enkelt",
                "lithiumion | Li⁺, en positiv ion med ladningen +1 | pos enkelt", "sølv(I)ion | Ag⁺, en positiv ion med ladningen +1 | pos enkelt",
                "ammonium | NH₄⁺, en sammensat positiv ion | pos sammen",
                "magnesiumion | Mg²⁺, en positiv ion med ladningen +2 | pos p2 enkelt", "calciumion | Ca²⁺, en positiv ion med ladningen +2 | pos p2 enkelt",
                "bariumion | Ba²⁺, en positiv ion med ladningen +2 | pos p2 enkelt", "zink(II)ion | Zn²⁺, en positiv ion med ladningen +2 | pos p2 enkelt",
                "jern(II)ion | Fe²⁺, en positiv ion med ladningen +2 | pos p2 enkelt", "kobber(II)ion | Cu²⁺, en positiv ion med ladningen +2 | pos p2 enkelt",
                "jern(III)ion | Fe³⁺, en positiv ion med ladningen +3 | pos enkelt", "aluminiumion | Al³⁺, en positiv ion med ladningen +3 | pos enkelt",
                "fluorid | F⁻, en negativ ion med ladningen −1 | neg m1 enkelt", "chlorid | Cl⁻, en negativ ion med ladningen −1 | neg m1 enkelt",
                "bromid | Br⁻, en negativ ion med ladningen −1 | neg m1 enkelt", "iodid | I⁻, en negativ ion med ladningen −1 | neg m1 enkelt",
                "hydroxid | OH⁻, en sammensat negativ ion med ladningen −1 | neg m1 sammen", "nitrat | NO₃⁻, en sammensat negativ ion med ladningen −1 | neg m1 sammen",
                "oxid | O²⁻, en negativ ion med ladningen −2 | neg m2 enkelt", "sulfid | S²⁻, en negativ ion med ladningen −2 | neg m2 enkelt",
                "carbonat | CO₃²⁻, en sammensat negativ ion med ladningen −2 | neg m2 sammen", "sulfat | SO₄²⁻, en sammensat negativ ion med ladningen −2 | neg m2 sammen",
                "nitrid | N³⁻, en negativ ion med ladningen −3 | neg enkelt", "phosphat | PO₄³⁻, en sammensat negativ ion med ladningen −3 | neg sammen"
            ],
            ioner: [
                "N³⁻ | nitrid. 7 + 3 = 10 elektroner som neon | ne", "O²⁻ | oxid. 8 + 2 = 10 elektroner som neon | ne", "F⁻ | fluorid. 9 + 1 = 10 elektroner som neon | ne",
                "Na⁺ | en natriumion. 11 − 1 = 10 elektroner som neon | ne", "Mg²⁺ | en magnesiumion. 12 − 2 = 10 elektroner som neon | ne", "Al³⁺ | en aluminiumion. 13 − 3 = 10 elektroner som neon | ne",
                "P³⁻ | phosphid. 15 + 3 = 18 elektroner som argon | ar", "S²⁻ | sulfid. 16 + 2 = 18 elektroner som argon | ar", "Cl⁻ | chlorid. 17 + 1 = 18 elektroner som argon | ar",
                "K⁺ | en kaliumion. 19 − 1 = 18 elektroner som argon | ar", "Ca²⁺ | en calciumion. 20 − 2 = 18 elektroner som argon | ar",
                "Li⁺ | en lithiumion. 3 − 1 = 2 elektroner som helium | ", "Be²⁺ | en berylliumion. 4 − 2 = 2 elektroner som helium | ",
                "Br⁻ | bromid. 35 + 1 = 36 elektroner som krypton | ", "Rb⁺ | en rubidiumion. 37 − 1 = 36 elektroner som krypton | "
            ],
            stoffer: [
                "NaCl | natriumchlorid, en ionforbindelse | salt", "MgO | magnesiumoxid, en ionforbindelse | salt", "CaCO₃ | calciumcarbonat med den sammensatte ion carbonat | salt ss",
                "KNO₃ | kaliumnitrat med den sammensatte ion nitrat | salt ss", "AgCl | sølv(I)chlorid, en ionforbindelse | salt", "CuSO₄ | kobber(II)sulfat med den sammensatte ion sulfat | salt ss",
                "NH₄Cl | ammoniumchlorid med den sammensatte ion ammonium | salt ss", "Mg(OH)₂ | magnesiumhydroxid med den sammensatte ion hydroxid | salt ss",
                "Na₂S | natriumsulfid, en ionforbindelse | salt", "FeCl₃ | jern(III)chlorid, en ionforbindelse | salt", "Al₂O₃ | aluminiumoxid, en ionforbindelse | salt",
                "H₂O | vand, som består af molekyler | ", "CO₂ | carbondioxid, som består af molekyler | ", "CH₄ | methan, som består af molekyler | ", "O₂ | dioxygen, som består af molekyler | ",
                "SO₂ | svovldioxid, som består af molekyler | ", "Fe | jern, et metal | ", "Cu | kobber, et metal | ", "He | helium, en ædelgas | "
            ],
            formler: [
                "MgCl₂ | en rigtig formel: Mg²⁺ og 2 Cl⁻ | rigtig", "Na₂O | en rigtig formel: 2 Na⁺ og O²⁻ | rigtig", "AlCl₃ | en rigtig formel: Al³⁺ og 3 Cl⁻ | rigtig",
                "K₂S | en rigtig formel: 2 K⁺ og S²⁻ | rigtig", "Mg(OH)₂ | en rigtig formel: Mg²⁺ og 2 OH⁻ | rigtig", "Na₂SO₄ | en rigtig formel: 2 Na⁺ og SO₄²⁻ | rigtig",
                "CaF₂ | en rigtig formel: Ca²⁺ og 2 F⁻ | rigtig", "Al₂O₃ | en rigtig formel: 2 Al³⁺ og 3 O²⁻ | rigtig", "Ca(NO₃)₂ | en rigtig formel: Ca²⁺ og 2 NO₃⁻ | rigtig",
                "CaCl | en formel med en fejl: Ca²⁺ kræver 2 Cl⁻ | fejl", "NaO | en formel med en fejl: O²⁻ kræver 2 Na⁺ | fejl", "AlO | en formel med en fejl: 2 Al³⁺ passer med 3 O²⁻ | fejl",
                "MgOH₂ | en formel med en fejl: der mangler en parentes om OH | fejl", "KSO₄ | en formel med en fejl: SO₄²⁻ kræver 2 K⁺ | fejl", "Na₂Cl | en formel med en fejl: Na⁺ og Cl⁻ passer 1 til 1 | fejl",
                "Al(OH)₂ | en formel med en fejl: Al³⁺ kræver 3 OH⁻ | fejl", "CaNO₃ | en formel med en fejl: Ca²⁺ kræver 2 NO₃⁻ | fejl", "BaCl₃ | en formel med en fejl: Ba²⁺ kræver 2 Cl⁻ | fejl"
            ],
            oplos: [
                "NaCl | natriumchlorid, letopløseligt | let", "KNO₃ | kaliumnitrat, letopløseligt | let", "NH₄Cl | ammoniumchlorid, letopløseligt | let", "Na₂SO₄ | natriumsulfat, letopløseligt | let",
                "CuSO₄ | kobber(II)sulfat, letopløseligt | let", "AgNO₃ | sølv(I)nitrat, letopløseligt | let", "MgCl₂ | magnesiumchlorid, letopløseligt | let", "Na₂CO₃ | natriumcarbonat, letopløseligt | let", "Ca(NO₃)₂ | calciumnitrat, letopløseligt | let",
                "AgCl | sølv(I)chlorid, tungtopløseligt | tungt", "BaSO₄ | bariumsulfat, tungtopløseligt | tungt", "CaCO₃ | calciumcarbonat (kalk), tungtopløseligt | tungt", "PbI₂ | bly(II)iodid, tungtopløseligt | tungt",
                "Fe(OH)₃ | jern(III)hydroxid, tungtopløseligt | tungt", "Cu(OH)₂ | kobber(II)hydroxid, tungtopløseligt | tungt", "MgCO₃ | magnesiumcarbonat, tungtopløseligt | tungt", "AgBr | sølv(I)bromid, tungtopløseligt | tungt"
            ]
        },
        maal: {
            pos: { pulje: "navne", tekst: "positive ioner", hvem: "ioner af metaller, og ammonium", hvorfor: "Metaller afgiver elektroner og danner positive ioner. Ammonium er også positiv." },
            neg: { pulje: "navne", tekst: "negative ioner", hvem: "navne på -id, og sammensatte ioner som nitrat og sulfat", hvorfor: "Ikke-metaller optager elektroner og danner negative ioner, der ender på -id. Nitrat, carbonat, sulfat og phosphat er også negative." },
            p2: { pulje: "navne", tekst: "ioner med ladningen +2", hvem: "ioner fra hovedgruppe 2 og ioner med (II) i navnet", hvorfor: "Grundstofferne i hovedgruppe 2 afgiver 2 elektroner, og (II) i navnet betyder ladningen +2." },
            m2: { pulje: "navne", tekst: "ioner med ladningen −2", hvem: "ioner fra hovedgruppe 6, carbonat og sulfat", hvorfor: "Grundstofferne i hovedgruppe 6 optager 2 elektroner. Carbonat og sulfat har også ladningen −2." },
            m1: { pulje: "navne", tekst: "ioner med ladningen −1", hvem: "ioner fra hovedgruppe 7, hydroxid og nitrat", hvorfor: "Halogenerne optager 1 elektron. Hydroxid og nitrat har også ladningen −1." },
            sammen: { pulje: "navne", tekst: "sammensatte ioner", hvem: "ioner, der består af flere atomer", hvorfor: "En sammensat ion er en gruppe af atomer med en fælles ladning: hydroxid, nitrat, carbonat, sulfat, phosphat og ammonium." },
            enkelt: { pulje: "navne", tekst: "ioner af kun ét atom", hvem: "alle andre end de seks sammensatte", hvorfor: "Hydroxid, nitrat, carbonat, sulfat, phosphat og ammonium er sammensatte. De andre består af ét atom." },
            ne: { pulje: "ioner", tekst: "ioner med 10 elektroner", linje: "elektronstruktur som neon", hvem: "(2, 8), samme elektronstruktur som neon", hvorfor: "Find atomnummeret, og træk ladningen fra. Neon har 10 elektroner." },
            ar: { pulje: "ioner", tekst: "ioner med 18 elektroner", linje: "elektronstruktur som argon", hvem: "(2, 8, 8), samme elektronstruktur som argon", hvorfor: "Find atomnummeret, og træk ladningen fra. Argon har 18 elektroner." },
            salt: { pulje: "stoffer", tekst: "ionforbindelser", linje: "salte", hvem: "positive og negative ioner sammen", hvorfor: "En ionforbindelse består af positive og negative ioner, typisk fra et metal og et ikke-metal." },
            ss: { pulje: "stoffer", tekst: "salte med en sammensat ion", hvem: "hydroxid, nitrat, carbonat, sulfat, phosphat eller ammonium i formlen", hvorfor: "Se efter OH, NO₃, CO₃, SO₄, PO₄ eller NH₄ i formlen." },
            rigtig: { pulje: "formler", tekst: "rigtige formler", hvem: "ladningerne går lige op", hvorfor: "Ladningerne skal gå lige op, og en sammensat ion skal i parentes, når der er flere af den." },
            fejl: { pulje: "formler", tekst: "formler med en fejl", hvem: "ladningerne går ikke op, eller parentesen mangler", hvorfor: "I en formel med en fejl går ladningerne ikke lige op, eller parentesen om en sammensat ion mangler." },
            let: { pulje: "oplos", tekst: "letopløselige salte", hvem: "L i fældningstabellen", hvorfor: "Salte med natrium, kalium, ammonium eller nitrat er letopløselige. Slå de andre op i fældningstabellen." },
            tungt: { pulje: "oplos", tekst: "tungtopløselige salte", hvem: "T i fældningstabellen", hvorfor: "Slå saltet op i fældningstabellen. Et T betyder tungtopløseligt." }
        },
        niveauer: [
            { navn: "Positiv eller negativ", maal: [["pos", 4], ["neg", 4]] },
            { navn: "Ionernes ladning", maal: [["p2", 3], ["m2", 3], ["m1", 3]] },
            { navn: "Sammensatte ioner", maal: [["sammen", 4], ["enkelt", 4]] },
            { navn: "Ioner og ædelgasser", maal: [["ne", 4], ["ar", 4]], ude: true },
            { navn: "Ionforbindelser", maal: [["salt", 4], ["ss", 4]] },
            { navn: "Formler for salte", maal: [["rigtig", 5], ["fejl", 4]] },
            { navn: "Opløselighed", maal: [["let", 4], ["tungt", 4]] }
        ]
    });

    D.KAPITLER.push({
        nr: 3, navn: "Molekyler",
        puljer: {
            stoffer: [
                "H₂O | vand, som består af molekyler | mol", "CO₂ | carbondioxid, som består af molekyler | mol", "NH₃ | ammoniak, som består af molekyler | mol", "CH₄ | methan, som består af molekyler | mol",
                "O₂ | dioxygen, som består af molekyler | mol", "PCl₃ | phosphortrichlorid, som består af molekyler | mol", "SO₂ | svovldioxid, som består af molekyler | mol", "N₂O | dinitrogenoxid, som består af molekyler | mol",
                "NaCl | natriumchlorid, et salt med ionbinding | ionb", "MgO | magnesiumoxid, et salt med ionbinding | ionb", "CaCl₂ | calciumchlorid, et salt med ionbinding | ionb", "K₂S | kaliumsulfid, et salt med ionbinding | ionb",
                "Al₂O₃ | aluminiumoxid, et salt med ionbinding | ionb", "FeCl₃ | jern(III)chlorid, et salt med ionbinding | ionb", "AgBr | sølv(I)bromid, et salt med ionbinding | ionb", "Na₂O | natriumoxid, et salt med ionbinding | ionb"
            ],
            bindinger: [
                "O₂ | dioxygen med en dobbeltbinding | dob", "CO₂ | carbondioxid med to dobbeltbindinger | dob", "C₂H₄ | ethen med en dobbeltbinding mellem carbonatomerne | dob", "CH₂O | methanal med en dobbeltbinding mellem C og O | dob", "CS₂ | carbondisulfid med to dobbeltbindinger | dob",
                "H₂O | vand med to enkeltbindinger | enk", "NH₃ | ammoniak med tre enkeltbindinger | enk", "CH₄ | methan med fire enkeltbindinger | enk", "Cl₂ | dichlor med én enkeltbinding | enk",
                "HCl | hydrogenchlorid med én enkeltbinding | enk", "H₂ | dihydrogen med én enkeltbinding | enk", "C₂H₆ | ethan med kun enkeltbindinger | enk", "CCl₄ | carbontetrachlorid med fire enkeltbindinger | enk",
                "N₂ | dinitrogen med en tripelbinding | ", "C₂H₂ | ethyn med en tripelbinding | ", "HCN | hydrogencyanid med en tripelbinding | "
            ],
            navne: [
                "carbondioxid | CO₂ med to oxygenatomer | o2", "svovldioxid | SO₂ med to oxygenatomer | o2", "nitrogendioxid | NO₂ med to oxygenatomer | o2", "dioxygen | O₂ med to oxygenatomer | o2", "chlordioxid | ClO₂ med to oxygenatomer | o2",
                "dinitrogen | N₂ med to nitrogenatomer | n2", "dinitrogenoxid | N₂O med to nitrogenatomer | n2", "dinitrogentrioxid | N₂O₃ med to nitrogenatomer | n2", "dinitrogentetraoxid | N₂O₄ med to nitrogenatomer | n2", "dinitrogenpentaoxid | N₂O₅ med to nitrogenatomer | n2",
                "phosphortrichlorid | PCl₃ med tre chloratomer | cl3", "nitrogentrichlorid | NCl₃ med tre chloratomer | cl3", "bortrichlorid | BCl₃ med tre chloratomer | cl3", "iodtrichlorid | ICl₃ med tre chloratomer | cl3",
                "carbonmonoxid | CO med ét oxygenatom | ", "svovltrioxid | SO₃ med tre oxygenatomer | ", "phosphorpentachlorid | PCl₅ med fem chloratomer | ", "carbontetrachlorid | CCl₄ med fire chloratomer | ", "dichlor | Cl₂ med to chloratomer | ", "svovlhexafluorid | SF₆ med seks fluoratomer | "
            ],
            form: [
                "CH₄ | methan, et tetraeder med fire bindinger | tetra", "CCl₄ | carbontetrachlorid, et tetraeder med fire bindinger | tetra", "CF₄ | carbontetrafluorid, et tetraeder med fire bindinger | tetra", "SiH₄ | siliciumtetrahydrid, et tetraeder med fire bindinger | tetra",
                "H₂O | vand, vinklet på grund af to frie elektronpar på O | vinkl", "H₂S | dihydrogensulfid, vinklet på grund af to frie elektronpar på S | vinkl", "OF₂ | oxygendifluorid, vinklet på grund af to frie elektronpar på O | vinkl", "SCl₂ | svovldichlorid, vinklet på grund af to frie elektronpar på S | vinkl",
                "NH₃ | ammoniak, en trekantet pyramide | pyr", "PH₃ | phosphortrihydrid, en trekantet pyramide | pyr", "NF₃ | nitrogentrifluorid, en trekantet pyramide | pyr", "PCl₃ | phosphortrichlorid, en trekantet pyramide | pyr",
                "CO₂ | carbondioxid, et lineært molekyle | ", "HCl | hydrogenchlorid, et lineært molekyle | ", "N₂ | dinitrogen, et lineært molekyle | ", "C₂H₂ | ethyn, et lineært molekyle | "
            ],
            polbind: [
                "O−H | en polær binding: 3,5 − 2,1 = 1,4 | pb", "N−H | en polær binding: 3,0 − 2,1 = 0,9 | pb", "H−Cl | en polær binding: 3,0 − 2,1 = 0,9 | pb", "H−F | en polær binding: 4,0 − 2,1 = 1,9 | pb",
                "C−O | en polær binding: 3,5 − 2,5 = 1,0 | pb", "C=O | en polær binding: 3,5 − 2,5 = 1,0 | pb", "C−F | en polær binding: 4,0 − 2,5 = 1,5 | pb", "P−Cl | en polær binding: 3,0 − 2,1 = 0,9 | pb",
                "C−H | en upolær binding: 2,5 − 2,1 = 0,4 | ub", "C−C | en upolær binding: de to atomer er ens | ub", "Cl−Cl | en upolær binding: de to atomer er ens | ub", "O=O | en upolær binding: de to atomer er ens | ub",
                "H−H | en upolær binding: de to atomer er ens | ub", "S−H | en upolær binding: 2,5 − 2,1 = 0,4 | ub", "P−H | en upolær binding: 2,1 − 2,1 = 0 | ub", "C−S | en upolær binding: 2,5 − 2,5 = 0 | ub"
            ],
            polmol: [
                "H₂O | vand, et polært molekyle | pm", "NH₃ | ammoniak, et polært molekyle | pm", "HCl | hydrogenchlorid, et polært molekyle | pm", "HF | hydrogenfluorid, et polært molekyle | pm", "HBr | hydrogenbromid, et polært molekyle | pm", "CHCl₃ | trichlormethan, et polært molekyle | pm", "SO₂ | svovldioxid, et vinklet, polært molekyle | pm",
                "CO₂ | carbondioxid. Bindingerne er polære, men de ophæver hinanden | um", "CH₄ | methan. Bindingerne er upolære | um", "O₂ | dioxygen. Bindingen er upolær | um", "N₂ | dinitrogen. Bindingen er upolær | um", "Cl₂ | dichlor. Bindingen er upolær | um", "CCl₄ | carbontetrachlorid. Bindingerne er polære, men de ophæver hinanden | um", "CF₄ | carbontetrafluorid. Bindingerne er polære, men de ophæver hinanden | um", "H₂ | dihydrogen. Bindingen er upolær | um"
            ],
            vaesker: [
                "ethanol | en polær væske med en OH-gruppe og en kort kæde | vand ?hep", "methanol | en polær væske med en OH-gruppe og en kort kæde | vand ?hep", "eddikesyre | en polær væske med en kort kæde | vand ?hep", "propanon (acetone) | en polær væske med en kort kæde | vand ?hep", "glycerol | en polær væske med tre OH-grupper | vand",
                "heptan | en upolær væske | ?hep", "hexan | en upolær væske | hep", "benzin | en upolær væske | hep", "petroleum | en upolær væske | hep", "olivenolie | en upolær væske | hep", "rapsolie | en upolær væske | hep", "terpentin | en upolær væske | hep", "pentan | en upolær væske | hep",
                "vand | en polær væske | ?vand", "saltvand | en polær væske | ?vand", "sukkervand | en polær væske | ?vand", "eddike | mest vand, altså polært | ?vand", "sodavand | mest vand, altså polært | ?vand", "ammoniakvand | mest vand, altså polært | ?vand", "saltsyre | mest vand, altså polært | ?vand"
            ]
        },
        maal: {
            mol: { pulje: "stoffer", tekst: "stoffer af molekyler", hvem: "kun ikke-metaller i formlen", hvorfor: "Et molekyle er atomer af ikke-metaller, der er bundet sammen." },
            ionb: { pulje: "stoffer", tekst: "stoffer med ionbinding", hvem: "et metal og et ikke-metal i formlen", hvorfor: "Et metal og et ikke-metal danner ioner og en ionbinding." },
            dob: { pulje: "bindinger", tekst: "molekyler med en dobbeltbinding", hvem: "to atomer, der deler to elektronpar", hvorfor: "I en dobbeltbinding deler to atomer to elektronpar. Tæl bindingerne: C har 4, N 3, O og S 2 og H og Cl 1." },
            enk: { pulje: "bindinger", tekst: "molekyler med kun enkeltbindinger", hvem: "alle atomer deler ét elektronpar ad gangen", hvorfor: "Tæl bindingerne: C har 4, N 3, O og S 2 og H og Cl 1. Går det op med kun enkeltbindinger?" },
            o2: { pulje: "navne", tekst: "stoffer med to oxygenatomer", hvem: "di foran oxid eller oxygen", hvorfor: "Talforstavelsen di betyder 2, og den skal stå foran oxid eller oxygen." },
            n2: { pulje: "navne", tekst: "stoffer med to nitrogenatomer", hvem: "di foran nitrogen", hvorfor: "Talforstavelsen di betyder 2, og den skal stå foran nitrogen." },
            cl3: { pulje: "navne", tekst: "stoffer med tre chloratomer", hvem: "tri foran chlorid", hvorfor: "Talforstavelsen tri betyder 3, og den skal stå foran chlorid." },
            tetra: { pulje: "form", tekst: "molekyler formet som et tetraeder", hvem: "fire bindinger og ingen frie elektronpar på atomet i midten", hvorfor: "Fire elektronpar om atomet i midten peger mod hjørnerne i et tetraeder. Alle fire skal være bindinger." },
            vinkl: { pulje: "form", tekst: "vinklede molekyler", hvem: "to bindinger og to frie elektronpar på atomet i midten", hvorfor: "Atomet i midten har to bindinger og to frie elektronpar, som skubber bindingerne sammen." },
            pyr: { pulje: "form", tekst: "molekyler formet som en trekantet pyramide", hvem: "tre bindinger og ét frit elektronpar på atomet i midten", hvorfor: "Atomet i midten har tre bindinger og ét frit elektronpar." },
            pb: { pulje: "polbind", tekst: "polære bindinger", hvem: "forskellen i elektronegativitet er fra 0,5 til under 2,0", hvorfor: "En polær binding har en forskel i elektronegativitet fra 0,5 til under 2,0." },
            ub: { pulje: "polbind", tekst: "upolære bindinger", hvem: "forskellen i elektronegativitet er under 0,5", hvorfor: "En upolær binding har en forskel i elektronegativitet under 0,5." },
            pm: { pulje: "polmol", tekst: "polære molekyler", hvem: "en positiv og en negativ ende", hvorfor: "Et polært molekyle har polære bindinger, der ikke ophæver hinanden, så det har en positiv og en negativ ende." },
            um: { pulje: "polmol", tekst: "upolære molekyler", hvem: "upolære bindinger, eller polære bindinger, der ophæver hinanden", hvorfor: "Et upolært molekyle har upolære bindinger, eller polære bindinger, der ophæver hinanden." },
            vand: { pulje: "vaesker", tekst: "væsker, der blandes med vand", hvem: "polære væsker", hvorfor: "Vand er polært, så det blandes med polære væsker." },
            hep: { pulje: "vaesker", tekst: "væsker, der blandes med heptan", hvem: "upolære væsker", hvorfor: "Heptan er upolær, så den blandes med upolære væsker." }
        },
        niveauer: [
            { navn: "Molekyle eller salt", maal: [["mol", 4], ["ionb", 4]] },
            { navn: "Bindinger", maal: [["dob", 4], ["enk", 4]], ude: true },
            { navn: "Talforstavelser", maal: [["o2", 3], ["n2", 3], ["cl3", 3]] },
            { navn: "Molekylers form", maal: [["tetra", 3], ["vinkl", 3], ["pyr", 3]], ude: true },
            { navn: "Polære bindinger", maal: [["pb", 4], ["ub", 4]], ude: true },
            { navn: "Polære molekyler", maal: [["pm", 4], ["um", 4]] },
            { navn: "Blandbarhed", maal: [["vand", 4], ["hep", 4]] }
        ]
    });

    D.KAPITLER.push({
        nr: 4, navn: "Organisk",
        puljer: {
            stoffer: [
                "methan | et carbonhydrid, altså organisk | org", "ethanol | en alkohol, altså organisk | org", "sukker | bygget af C, H og O, altså organisk | org", "olivenolie | et fedtstof, altså organisk | org", "benzin | mest carbonhydrider, altså organisk | org", "plastik | en polymer af carbonkæder, altså organisk | org", "eddikesyre | en carboxylsyre, altså organisk | org", "stearin | mest lange carbonkæder, altså organisk | org",
                "vand | H₂O uden carbon, altså uorganisk | uorg", "køkkensalt | NaCl uden carbon, altså uorganisk | uorg", "carbondioxid | uden bindinger mellem C og H, altså uorganisk | uorg", "kalk | CaCO₃ uden bindinger mellem C og H, altså uorganisk | uorg", "jern | et metal, altså uorganisk | uorg", "ammoniak | NH₃ uden carbon, altså uorganisk | uorg", "dioxygen | O₂ uden carbon, altså uorganisk | uorg", "guld | et metal, altså uorganisk | uorg"
            ],
            kul: [
                "mol:CCC | propan, en uforgrenet alkan | alkan uforg maet lys", "mol:CCCC | butan, en uforgrenet alkan | alkan uforg maet lys", "mol:CCCCC | pentan, en uforgrenet alkan | alkan uforg maet lys", "mol:CCCCCC | hexan, en uforgrenet alkan | alkan uforg maet lys",
                "mol:CC(C)C | 2-methylpropan, en forgrenet alkan | alkan forg maet lys", "mol:CC(C)CC | 2-methylbutan, en forgrenet alkan | alkan forg maet lys", "mol:CC(C)(C)C | 2,2-dimethylpropan, en forgrenet alkan | alkan forg maet lys", "mol:CCC(C)CC | 3-methylpentan, en forgrenet alkan | alkan forg maet lys", "mol:CC(C)C(C)C | 2,3-dimethylbutan, en forgrenet alkan | alkan forg maet lys",
                "mol:C=CC | propen, en alken | alken umaet brom", "mol:C=CCC | but-1-en, en alken | alken umaet brom", "mol:CC=CC | but-2-en, en alken | alken umaet brom", "mol:C=C(C)C | 2-methylpropen, en alken | alken umaet brom", "mol:CC=CCC | pent-2-en, en alken | alken umaet brom", "mol:C=CC(C)C | 3-methylbut-1-en, en alken | alken umaet brom",
                "mol:C#CC | propyn, en alkyn | alkyn umaet brom", "mol:C#CCC | but-1-yn, en alkyn | alkyn umaet brom", "mol:CC#CC | but-2-yn, en alkyn | alkyn umaet brom", "mol:CC#CCC | pent-2-yn, en alkyn | alkyn umaet brom"
            ],
            iso: [
                "mol:CC(C)CCC | 2-methylpentan, C₆H₁₄ | isoHex", "mol:CCC(C)CC | 3-methylpentan, C₆H₁₄ | isoHex", "mol:CC(C)C(C)C | 2,3-dimethylbutan, C₆H₁₄ | isoHex", "mol:CC(C)(C)CC | 2,2-dimethylbutan, C₆H₁₄ | isoHex",
                "mol:C=CCCC | pent-1-en, C₅H₁₀ | c5h10", "mol:CC=CCC | pent-2-en, C₅H₁₀ | c5h10", "mol:CC=C(C)C | 2-methylbut-2-en, C₅H₁₀ | c5h10", "mol:C=CC(C)C | 3-methylbut-1-en, C₅H₁₀ | c5h10", "mol:C1CCCC1 | cyclopentan, C₅H₁₀ | c5h10",
                "mol:CCCCC | pentan, C₅H₁₂ | ", "mol:CC(C)CC | 2-methylbutan, C₅H₁₂ | ", "mol:CCCCCCC | heptan, C₇H₁₆ | ", "mol:CC(C)CCCC | 2-methylhexan, C₇H₁₆ | ", "mol:CC(C)C | 2-methylpropan, C₄H₁₀ | ", "mol:C=CCC | but-1-en, C₄H₈ | ", "mol:C1CCCCC1 | cyclohexan, C₆H₁₂ | ", "mol:C=CCCCC | hex-1-en, C₆H₁₂ | "
            ],
            funk: [
                "mol:CO | methanol, en alkohol | alko bvand", "mol:CCO | ethanol, en alkohol | alko bvand", "mol:CCCO | propan-1-ol, en alkohol | alko bvand", "mol:CC(C)O | propan-2-ol, en alkohol | alko bvand", "mol:CCCCO | butan-1-ol, en alkohol | alko ?bvand", "mol:CCCCCO | pentan-1-ol, en alkohol | alko ?bvand",
                "mol:OC=O | methansyre (myresyre), en carboxylsyre | syre bvand", "mol:CC(=O)O | ethansyre (eddikesyre), en carboxylsyre | syre bvand", "mol:CCC(=O)O | propansyre, en carboxylsyre | syre bvand", "mol:CCCC(=O)O | butansyre, en carboxylsyre | syre ?bvand", "mol:CCCCCC(=O)O | hexansyre, en carboxylsyre | syre ?bvand",
                "mol:CCC | propan, en alkan | ", "mol:CCCCC | pentan, en alkan | ", "mol:CC(C)CC | 2-methylbutan, en alkan | ", "mol:C=CC | propen, en alken | ", "mol:CC=CC | but-2-en, en alken | ", "mol:CCCCCC | hexan, en alkan | ", "mol:C#CC | propyn, en alkyn | ", "mol:C=CCC | but-1-en, en alken | "
            ]
        },
        maal: {
            org: { pulje: "stoffer", tekst: "organiske stoffer", hvem: "stoffer bygget op omkring carbonatomer bundet til hydrogen", hvorfor: "Organiske stoffer er bygget op omkring carbonatomer og har bindinger mellem carbon og hydrogen." },
            uorg: { pulje: "stoffer", tekst: "uorganiske stoffer", hvem: "stoffer uden bindinger mellem carbon og hydrogen", hvorfor: "Uorganiske stoffer har ingen bindinger mellem carbon og hydrogen. Carbondioxid og kalk regnes med." },
            alkan: { pulje: "kul", tekst: "alkaner", hvem: "kun enkeltbindinger", hvorfor: "En alkan har kun enkeltbindinger." },
            alken: { pulje: "kul", tekst: "alkener", hvem: "en dobbeltbinding", hvorfor: "En alken har en dobbeltbinding mellem to carbonatomer." },
            alkyn: { pulje: "kul", tekst: "alkyner", hvem: "en tripelbinding", hvorfor: "En alkyn har en tripelbinding mellem to carbonatomer." },
            forg: { pulje: "kul", tekst: "forgrenede alkaner", hvem: "korte kæder ude på siden af hovedkæden", hvorfor: "I en forgrenet alkan sidder der korte kæder på siden af hovedkæden, og alle bindinger er enkeltbindinger." },
            uforg: { pulje: "kul", tekst: "uforgrenede alkaner", hvem: "alle carbonatomer i én kæde og kun enkeltbindinger", hvorfor: "I en uforgrenet alkan sidder alle carbonatomer i én kæde, og alle bindinger er enkeltbindinger." },
            isoHex: { pulje: "iso", tekst: "isomerer af hexan", linje: "C₆H₁₄", hvem: "molekylformlen C₆H₁₄, men en anden opbygning end hexan", hvorfor: "En isomer af hexan har molekylformlen C₆H₁₄. Tæl carbonatomerne, og se efter dobbeltbindinger og ringe." },
            c5h10: { pulje: "iso", tekst: "molekyler med formlen C₅H₁₀", hvem: "fem carbonatomer og én dobbeltbinding eller en ring", hvorfor: "C₅H₁₀ har to hydrogenatomer mindre end pentan, så der er en dobbeltbinding eller en ring." },
            maet: { pulje: "kul", tekst: "mættede carbonhydrider", hvem: "kun enkeltbindinger mellem carbonatomerne", hvorfor: "Et mættet carbonhydrid har kun enkeltbindinger mellem carbonatomerne." },
            umaet: { pulje: "kul", tekst: "umættede carbonhydrider", hvem: "en dobbeltbinding eller en tripelbinding", hvorfor: "Et umættet carbonhydrid har en dobbeltbinding eller en tripelbinding." },
            alko: { pulje: "funk", tekst: "alkoholer", linje: "hydroxygruppe · R−OH", hvem: "en OH-gruppe på et carbonatom", hvorfor: "En alkohol har en OH-gruppe på et carbonatom, der ikke har en dobbeltbinding til O." },
            syre: { pulje: "funk", tekst: "carboxylsyrer", linje: "carboxylgruppe · R−COOH", hvem: "en COOH-gruppe", hvorfor: "En carboxylsyre har C=O og OH på det samme carbonatom." },
            bvand: { pulje: "funk", tekst: "stoffer, der blandes med vand", hvem: "en polær gruppe og en kort kæde", hvorfor: "OH og COOH er polære grupper, så små alkoholer og carboxylsyrer blandes med vand." },
            brom: { pulje: "kul", tekst: "stoffer, der affarver bromvand", hvem: "en dobbeltbinding eller en tripelbinding (addition)", hvorfor: "Bromvand affarves med det samme ved en addition til en dobbeltbinding eller en tripelbinding." },
            lys: { pulje: "kul", tekst: "stoffer, der kun reagerer med dibrom i lys", hvem: "alkaner (substitution)", hvorfor: "En alkan reagerer med dibrom ved en substitution, og den kræver lys." }
        },
        niveauer: [
            { navn: "Organisk eller uorganisk", maal: [["org", 4], ["uorg", 4]] },
            { navn: "Alkan, alken, alkyn", maal: [["alkan", 3], ["alken", 3], ["alkyn", 3]] },
            { navn: "Forgrenet eller ej", maal: [["forg", 4], ["uforg", 4]] },
            { navn: "Isomerer", maal: [["isoHex", 4], ["c5h10", 4]], ude: true },
            { navn: "Mættet eller umættet", maal: [["maet", 4], ["umaet", 4]] },
            { navn: "Alkoholer og syrer", maal: [["alko", 3], ["syre", 3], ["bvand", 3]] },
            { navn: "Reaktion med dibrom", maal: [["brom", 4], ["lys", 4]] }
        ]
    });

    D.KAPITLER.push({
        nr: 5, navn: "Mængder",
        puljer: {
            ord: [
                "masse | en størrelse med symbolet m | stoer", "volumen | en størrelse med symbolet V | stoer", "densitet | en størrelse med symbolet ρ | stoer", "stofmængde | en størrelse med symbolet n | stoer", "molarmasse | en størrelse med symbolet M | stoer", "tryk | en størrelse med symbolet p | stoer", "temperatur | en størrelse med symbolet T | stoer",
                "_m_ | symbolet for masse | symb", "_V_ | symbolet for volumen | symb", "_ρ_ | symbolet for densitet | symb", "_n_ | symbolet for stofmængde | symb", "_M_ | symbolet for molarmasse | symb", "_p_ | symbolet for tryk | symb", "_T_ | symbolet for temperatur | symb",
                "g | gram, en enhed for masse | enhed", "mL | milliliter, en enhed for volumen | enhed", "g/mL | gram pr. milliliter, en enhed for densitet | enhed", "mol | enheden for stofmængde | enhed", "g/mol | gram pr. mol, enheden for molarmasse | enhed", "bar | en enhed for tryk | enhed", "kelvin | en enhed for temperatur | enhed"
            ],
            enheder: [
                "g | gram, en enhed for masse | em", "kg | kilogram, en enhed for masse | em", "mg | milligram, en enhed for masse | em", "u | en enhed for massen af atomer | em", "ton | 1000 kg, en enhed for masse | em",
                "L | liter, en enhed for volumen | ev", "mL | milliliter, en enhed for volumen | ev", "dL | deciliter, en enhed for volumen | ev", "m³ | kubikmeter, en enhed for volumen | ev", "cm³ | kubikcentimeter, en enhed for volumen | ev",
                "mol | enheden for stofmængde | ", "g/mol | enheden for molarmasse | ", "bar | en enhed for tryk | ", "kelvin | en enhed for temperatur | ", "g/mL | en enhed for densitet | ", "°C | en enhed for temperatur | "
            ],
            cifre: [
                "1,25 g | tre betydende cifre | c3", "0,0250 L | tre betydende cifre. Nullerne foran tæller ikke | c3", "10,0 mL | tre betydende cifre | c3", "3,00 mol | tre betydende cifre | c3", "0,104 g | tre betydende cifre | c3", "6,02 · 10²³ | tre betydende cifre | c3",
                "0,92 g/mL | to betydende cifre | c2", "1,0 g | to betydende cifre | c2", "0,0045 mol | to betydende cifre. Nullerne foran tæller ikke | c2", "25 mL | to betydende cifre | c2", "1,2 · 10⁻³ g | to betydende cifre | c2",
                "10,00 g | fire betydende cifre | ", "25,00 mL | fire betydende cifre | ", "1,008 u | fire betydende cifre | ", "0,5 g | ét betydende ciffer | ", "0,007 mol | ét betydende ciffer | ", "3 mL | ét betydende ciffer | "
            ],
            formler: [
                "_n_ = {_m_|_M_} | den rigtige formel for stofmængden | rf", "_m_ = _n_ · _M_ | den rigtige formel for massen | rf", "_M_ = {_m_|_n_} | den rigtige formel for molarmassen | rf", "_ρ_ = {_m_|_V_} | den rigtige formel for densiteten | rf", "_m_ = _ρ_ · _V_ | den rigtige formel for massen | rf", "_V_ = {_m_|_ρ_} | den rigtige formel for volumenet | rf", "_p_ · _V_ = _n_ · _R_ · _T_ | idealgasligningen | rf",
                "_n_ = _m_ · _M_ | forkert. Det rigtige er m divideret med M | ff", "_n_ = {_M_|_m_} | forkert. Det rigtige er m divideret med M | ff", "_M_ = {_n_|_m_} | forkert. Det rigtige er m divideret med n | ff", "_m_ = {_n_|_M_} | forkert. Det rigtige er n · M | ff", "_ρ_ = {_V_|_m_} | forkert. Det rigtige er m divideret med V | ff", "_m_ = {_ρ_|_V_} | forkert. Det rigtige er ρ · V | ff", "_V_ = _ρ_ · _m_ | forkert. Det rigtige er m divideret med ρ | ff", "_p_ · _T_ = _n_ · _R_ · _V_ | forkert. Det rigtige er p · V = n · R · T | ff"
            ],
            aekv: [
                "2 mol H₂ og 1 mol O₂ | ækvivalente mængder | aek", "4 mol H₂ og 2 mol O₂ | ækvivalente mængder | aek", "1 mol H₂ og 0,5 mol O₂ | ækvivalente mængder | aek", "6 mol H₂ og 3 mol O₂ | ækvivalente mængder | aek", "0,2 mol H₂ og 0,1 mol O₂ | ækvivalente mængder | aek",
                "3 mol H₂ og 1 mol O₂ | med O₂ som begrænsende faktor, for 1 mol O₂ kræver kun 2 mol H₂ | bo", "5 mol H₂ og 2 mol O₂ | med O₂ som begrænsende faktor, for 2 mol O₂ kræver kun 4 mol H₂ | bo", "4 mol H₂ og 1 mol O₂ | med O₂ som begrænsende faktor, for 1 mol O₂ kræver kun 2 mol H₂ | bo", "1 mol H₂ og 0,2 mol O₂ | med O₂ som begrænsende faktor, for 0,2 mol O₂ kræver kun 0,4 mol H₂ | bo", "10 mol H₂ og 4 mol O₂ | med O₂ som begrænsende faktor, for 4 mol O₂ kræver kun 8 mol H₂ | bo",
                "1 mol H₂ og 1 mol O₂ | med H₂ som begrænsende faktor | ", "2 mol H₂ og 2 mol O₂ | med H₂ som begrænsende faktor | ", "1 mol H₂ og 2 mol O₂ | med H₂ som begrænsende faktor | ", "3 mol H₂ og 2 mol O₂ | med H₂ som begrænsende faktor | "
            ],
            temp: [
                "300 K | 27 °C | over0", "280 K | 7 °C | over0", "350 K | 77 °C | over0", "25 °C | 298 K | over0", "5 °C | 278 K | over0", "400 K | 127 °C | over0",
                "250 K | −23 °C | ", "200 K | −73 °C | ", "100 K | −173 °C | ", "−10 °C | 263 K | ", "−200 °C | 73 K | ", "77 K | −196 °C | ",
                "−10 K | under det absolutte nulpunkt | umulig", "−300 °C | under det absolutte nulpunkt, −273 °C | umulig", "−1 K | under det absolutte nulpunkt | umulig", "−280 °C | under det absolutte nulpunkt, −273 °C | umulig", "−500 °C | under det absolutte nulpunkt, −273 °C | umulig"
            ]
        },
        maal: {
            stoer: { pulje: "ord", tekst: "størrelser", hvem: "noget, man kan måle", hvorfor: "En størrelse er noget, man kan måle, og den har et symbol og en enhed." },
            symb: { pulje: "ord", tekst: "symboler", hvem: "bogstaver i kursiv, der står for en størrelse", hvorfor: "Et symbol er et bogstav i kursiv, der står for en størrelse." },
            enhed: { pulje: "ord", tekst: "enheder", hvem: "det, en størrelse er målt i", hvorfor: "En enhed fortæller, hvad en størrelse er målt i." },
            em: { pulje: "enheder", tekst: "enheder for masse", hvem: "gram og alt, der kan regnes om til gram", hvorfor: "Masse måles i gram, eller i enheder, der kan regnes om til gram." },
            ev: { pulje: "enheder", tekst: "enheder for volumen", hvem: "liter og alt, der kan regnes om til liter", hvorfor: "Volumen måles i liter, eller i enheder, der kan regnes om til liter." },
            c3: { pulje: "cifre", tekst: "tal med tre betydende cifre", hvem: "nuller foran tæller ikke, nuller til sidst efter kommaet tæller", hvorfor: "Tæl cifrene fra det første, der ikke er 0. Nuller til sidst efter kommaet tæller med." },
            c2: { pulje: "cifre", tekst: "tal med to betydende cifre", hvem: "nuller foran tæller ikke, nuller til sidst efter kommaet tæller", hvorfor: "Tæl cifrene fra det første, der ikke er 0. Nuller til sidst efter kommaet tæller med." },
            rf: { pulje: "formler", tekst: "rigtige formler", hvem: "fx m = n · M", hvorfor: "Tjek med enhederne: g divideret med g/mol giver mol, og g divideret med mL giver g/mL." },
            ff: { pulje: "formler", tekst: "forkerte formler", hvem: "enhederne passer ikke", hvorfor: "I en forkert formel passer enhederne ikke på de to sider." },
            aek: { pulje: "aekv", tekst: "ækvivalente mængder", linje: "2 H₂ + O₂ → 2 H₂O", hvem: "dobbelt så meget H₂ som O₂ i 2 H₂ + O₂ → 2 H₂O", hvorfor: "I 2 H₂ + O₂ → 2 H₂O skal stofmængden af H₂ være dobbelt så stor som stofmængden af O₂." },
            bo: { pulje: "aekv", tekst: "mængder med O₂ som begrænsende faktor", linje: "2 H₂ + O₂ → 2 H₂O", hvem: "der er mere end dobbelt så meget H₂ som O₂", hvorfor: "O₂ slipper op først, når der er mere end dobbelt så stor en stofmængde H₂ som O₂." },
            over0: { pulje: "temp", tekst: "temperaturer over 0 °C", hvem: "over 273 K", hvorfor: "0 °C svarer til 273 K." },
            umulig: { pulje: "temp", tekst: "temperaturer, der ikke findes", hvem: "under det absolutte nulpunkt, 0 K eller −273 °C", hvorfor: "Den laveste temperatur er det absolutte nulpunkt, 0 K eller −273 °C." }
        },
        niveauer: [
            { navn: "Størrelse, symbol, enhed", maal: [["stoer", 3], ["symb", 3], ["enhed", 3]] },
            { navn: "Enheder", maal: [["em", 4], ["ev", 4]] },
            { navn: "Betydende cifre", maal: [["c3", 4], ["c2", 4]] },
            { navn: "Formler", maal: [["rf", 4], ["ff", 4]], ude: true },
            { navn: "Ækvivalente mængder", maal: [["aek", 4], ["bo", 4]], ude: true },
            { navn: "Temperatur", maal: [["over0", 4], ["umulig", 4]], ude: true }
        ]
    });

    D.KAPITLER.push({
        nr: 6, navn: "Koncentration",
        puljer: {
            stoffer: [
                "saltvand | natriumchlorid opløst i vand | opl", "sodavand | blandt andet sukker og carbondioxid opløst i vand | opl", "saltsyre | hydrogenchlorid opløst i vand | opl", "eddike | eddikesyre opløst i vand | opl", "sukkervand | sukker opløst i vand | opl", "ammoniakvand | ammoniak opløst i vand | opl", "danskvand | carbondioxid opløst i vand | opl",
                "vand | et rent stof, H₂O | rent", "guld | et rent stof, Au | rent", "natriumchlorid | et rent stof, NaCl | rent", "dioxygen | et rent stof, O₂ | rent", "ethanol | et rent stof | rent", "kobber | et rent stof, Cu | rent", "heptan | et rent stof | rent", "dinitrogen | et rent stof, N₂ | rent"
            ],
            enheder: [
                "mol/L | en enhed for koncentration | ek", "M | molær, det samme som mol/L | ek", "mM | millimolær | ek", "mmol/L | det samme som mM | ek",
                "mol | enheden for stofmængde | ", "g | en enhed for masse | ", "L | en enhed for volumen | ", "g/mol | enheden for molarmasse | ", "g/mL | en enhed for densitet | ", "mL | en enhed for volumen | ", "bar | en enhed for tryk | ", "kelvin | en enhed for temperatur | "
            ],
            formler: [
                "_c_ = {_n_|_V_} | den rigtige formel for koncentrationen | rf", "_n_ = _c_ · _V_ | den rigtige formel for stofmængden | rf", "_V_ = {_n_|_c_} | den rigtige formel for volumenet | rf", "_n_ = {_m_|_M_} | den rigtige formel for stofmængden | rf", "_m_ = _n_ · _M_ | den rigtige formel for massen | rf",
                "_c_ = _n_ · _V_ | forkert. Det rigtige er n divideret med V | ff", "_c_ = {_V_|_n_} | forkert. Det rigtige er n divideret med V | ff", "_n_ = {_c_|_V_} | forkert. Det rigtige er c · V | ff", "_V_ = _n_ · _c_ | forkert. Det rigtige er n divideret med c | ff", "_n_ = {_V_|_c_} | forkert. Det rigtige er c · V | ff", "_n_ = _m_ · _M_ | forkert. Det rigtige er m divideret med M | ff"
            ],
            konc: [
                "0,10 mol i 1,0 L | 0,10 M | k01", "0,20 mol i 2,0 L | 0,10 M | k01", "0,050 mol i 0,50 L | 0,10 M | k01", "1,0 mol i 10 L | 0,10 M | k01", "0,010 mol i 100 mL | 0,10 M | k01", "0,020 mol i 200 mL | 0,10 M | k01",
                "2,0 mol i 1,0 L | 2,0 M | over1", "0,50 mol i 0,25 L | 2,0 M | over1", "1,0 mol i 500 mL | 2,0 M | over1", "3,0 mol i 2,0 L | 1,5 M | over1", "0,20 mol i 100 mL | 2,0 M | over1",
                "0,10 mol i 2,0 L | 0,050 M | ", "0,20 mol i 1,0 L | 0,20 M | ", "0,50 mol i 1,0 L | 0,50 M | ", "0,10 mol i 500 mL | 0,20 M | "
            ],
            skriv: [
                "[Na⁺] | den aktuelle koncentration af natriumioner | akt", "[Cl⁻] | den aktuelle koncentration af chloridioner | akt", "[OH⁻] | den aktuelle koncentration af hydroxidioner | akt", "[H₃O⁺] | den aktuelle koncentration af oxoniumioner | akt", "[Ca²⁺] | den aktuelle koncentration af calciumioner | akt",
                "_c_(NaCl) | den formelle koncentration af natriumchlorid | form", "_c_(HCl) | den formelle koncentration af hydrogenchlorid | form", "_c_(CaCl₂) | den formelle koncentration af calciumchlorid | form", "_c_(NaOH) | den formelle koncentration af natriumhydroxid | form", "_c_(AgNO₃) | den formelle koncentration af sølv(I)nitrat | form",
                "_n_(NaCl) | stofmængden af natriumchlorid | ", "_M_(NaCl) | molarmassen af natriumchlorid | ", "_m_(NaCl) | massen af natriumchlorid | "
            ],
            salte: [
                "MgCl₂ | 1 Mg²⁺ og 2 Cl⁻ pr. formelenhed, i alt tre ioner | cl2 tre", "CaCl₂ | 1 Ca²⁺ og 2 Cl⁻ pr. formelenhed, i alt tre ioner | cl2 tre", "BaCl₂ | 1 Ba²⁺ og 2 Cl⁻ pr. formelenhed, i alt tre ioner | cl2 tre", "CuCl₂ | 1 Cu²⁺ og 2 Cl⁻ pr. formelenhed, i alt tre ioner | cl2 tre",
                "Na₂SO₄ | 2 Na⁺ og 1 SO₄²⁻ pr. formelenhed, i alt tre ioner | tre", "K₂CO₃ | 2 K⁺ og 1 CO₃²⁻ pr. formelenhed, i alt tre ioner | tre", "Ca(NO₃)₂ | 1 Ca²⁺ og 2 NO₃⁻ pr. formelenhed, i alt tre ioner | tre",
                "NaCl | 1 Na⁺ og 1 Cl⁻ pr. formelenhed, i alt to ioner | ", "KCl | 1 K⁺ og 1 Cl⁻ pr. formelenhed, i alt to ioner | ", "NH₄Cl | 1 NH₄⁺ og 1 Cl⁻ pr. formelenhed, i alt to ioner | ", "AlCl₃ | 1 Al³⁺ og 3 Cl⁻ pr. formelenhed, i alt fire ioner | ", "FeCl₃ | 1 Fe³⁺ og 3 Cl⁻ pr. formelenhed, i alt fire ioner | ", "CuSO₄ | 1 Cu²⁺ og 1 SO₄²⁻ pr. formelenhed, i alt to ioner | ", "AgNO₃ | 1 Ag⁺ og 1 NO₃⁻ pr. formelenhed, i alt to ioner | "
            ],
            fort: [
                "10 mL til 100 mL | koncentrationen bliver 10 gange lavere | f10", "25 mL til 250 mL | koncentrationen bliver 10 gange lavere | f10", "5 mL til 50 mL | koncentrationen bliver 10 gange lavere | f10", "1 mL til 10 mL | koncentrationen bliver 10 gange lavere | f10", "50 mL til 500 mL | koncentrationen bliver 10 gange lavere | f10",
                "50 mL til 100 mL | koncentrationen bliver halveret | f2", "10 mL til 20 mL | koncentrationen bliver halveret | f2", "25 mL til 50 mL | koncentrationen bliver halveret | f2", "100 mL til 200 mL | koncentrationen bliver halveret | f2", "5 mL til 10 mL | koncentrationen bliver halveret | f2",
                "10 mL til 50 mL | koncentrationen bliver 5 gange lavere | ", "25 mL til 100 mL | koncentrationen bliver 4 gange lavere | ", "5 mL til 100 mL | koncentrationen bliver 20 gange lavere | ", "1 mL til 100 mL | koncentrationen bliver 100 gange lavere | "
            ],
            analyse: [
                "Er der chlorid i vandet? | en kvalitativ analyse: hvad indeholder prøven? | kval", "Indeholder saltet jern? | en kvalitativ analyse: hvad indeholder prøven? | kval", "Er der stivelse i kartoflen? | en kvalitativ analyse: hvad indeholder prøven? | kval", "Er der kalk i vandet? | en kvalitativ analyse: hvad indeholder prøven? | kval", "Hvilket metal er mønten af? | en kvalitativ analyse: hvad indeholder prøven? | kval",
                "Hvor mange procent salt er der i chips? | en kvantitativ analyse: hvor meget er der? | kvan", "Hvor meget jern er der i tabletten? | en kvantitativ analyse: hvor meget er der? | kvan", "Hvad er koncentrationen af eddikesyre? | en kvantitativ analyse: hvor meget er der? | kvan", "Hvor mange gram sukker er der i dåsen? | en kvantitativ analyse: hvor meget er der? | kvan", "Hvor mange mg calcium er der i mælken? | en kvantitativ analyse: hvor meget er der? | kvan"
            ]
        },
        maal: {
            opl: { pulje: "stoffer", tekst: "opløsninger", hvem: "et stof fordelt jævnt i en væske", hvorfor: "En opløsning er en blanding, hvor et stof har fordelt sig jævnt i en væske." },
            rent: { pulje: "stoffer", tekst: "rene stoffer", hvem: "kun ét stof uden noget andet i", hvorfor: "Et rent stof er det modsatte af en blanding." },
            ek: { pulje: "enheder", tekst: "enheder for koncentration", hvem: "stofmængde pr. liter, altså mol/L eller M", hvorfor: "Koncentrationen er stofmængden pr. liter opløsning, altså mol/L eller M." },
            rf: { pulje: "formler", tekst: "rigtige formler", hvem: "fx n = c · V", hvorfor: "Tjek med enhederne: mol divideret med L giver mol/L." },
            ff: { pulje: "formler", tekst: "forkerte formler", hvem: "enhederne passer ikke", hvorfor: "I en forkert formel passer enhederne ikke på de to sider." },
            k01: { pulje: "konc", tekst: "opløsninger med koncentrationen 0,10 M", hvem: "stofmængden divideret med volumenet i liter er 0,10 M", hvorfor: "Divider stofmængden med volumenet i liter. Det skal give 0,10 mol/L." },
            over1: { pulje: "konc", tekst: "opløsninger med koncentrationer over 1 M", hvem: "mere end 1 mol i hver liter", hvorfor: "Divider stofmængden med volumenet i liter. Det skal give mere end 1 mol/L." },
            akt: { pulje: "skriv", tekst: "aktuelle koncentrationer", hvem: "kantede parenteser om en ion eller et molekyle", hvorfor: "Den aktuelle koncentration skrives med kantede parenteser." },
            form: { pulje: "skriv", tekst: "formelle koncentrationer", hvem: "skrives med c foran stoffet", hvorfor: "Den formelle koncentration skrives med c foran stoffets formel." },
            cl2: { pulje: "salte", tekst: "salte med to Cl⁻ pr. formelenhed", linje: "[Cl⁻] = 2 · c(saltet)", hvem: "[Cl⁻] bliver dobbelt så stor som saltets formelle koncentration", hvorfor: "Hver formelenhed skal give to chloridioner." },
            tre: { pulje: "salte", tekst: "salte med tre ioner pr. formelenhed", hvem: "i alt tre ioner, når saltet opløses", hvorfor: "Tæl ionerne i formlen. En sammensat ion tæller som én." },
            f10: { pulje: "fort", tekst: "fortyndinger på 10 gange", hvem: "volumenet bliver 10 gange større", hvorfor: "Stofmængden er den samme. Bliver volumenet 10 gange større, bliver koncentrationen 10 gange lavere." },
            f2: { pulje: "fort", tekst: "fortyndinger, der halverer koncentrationen", hvem: "volumenet bliver dobbelt så stort", hvorfor: "Stofmængden er den samme. Bliver volumenet dobbelt så stort, bliver koncentrationen halveret." },
            kval: { pulje: "analyse", tekst: "kvalitative analyser", hvem: "hvad indeholder prøven?", hvorfor: "En kvalitativ analyse undersøger, hvad en prøve indeholder." },
            kvan: { pulje: "analyse", tekst: "kvantitative analyser", hvem: "hvor meget er der?", hvorfor: "En kvantitativ analyse undersøger, hvor meget der er af et stof." }
        },
        niveauer: [
            { navn: "Opløsning eller rent stof", maal: [["opl", 4], ["rent", 4]] },
            { navn: "Enheder og formler", maal: [["ek", 4], ["rf", 4]], ude: true },
            { navn: "Koncentration", maal: [["k01", 4], ["over1", 4]], ude: true },
            { navn: "Formel og aktuel", maal: [["form", 3], ["akt", 3], ["cl2", 3]] },
            { navn: "Fortynding", maal: [["f10", 4], ["f2", 4]], ude: true },
            { navn: "Analyser", maal: [["kval", 4], ["kvan", 4]], ude: true }
        ]
    });

    D.KAPITLER.push({
        nr: 7, navn: "Syre/base",
        puljer: {
            sb: [
                "HCl | en syre | a", "HNO₃ | en syre | a", "H₂SO₄ | en syre | a", "CH₃COOH | eddikesyre, en syre | a", "NH₄⁺ | ammonium, en syre | a", "H₃O⁺ | oxonium, en syre | a", "H₂CO₃ | kulsyre, en syre | a",
                "NH₃ | ammoniak, en base | b ?a", "OH⁻ | hydroxid, en base | b ?a", "CO₃²⁻ | carbonat, en base | b", "CH₃COO⁻ | ethanoat, en base | b", "PO₄³⁻ | phosphat, en base | b",
                "H₂O | vand, en amfolyt | a b amf", "HCO₃⁻ | hydrogencarbonat, en amfolyt | a b amf", "H₂PO₄⁻ | dihydrogenphosphat, en amfolyt | a b amf", "HPO₄²⁻ | hydrogenphosphat, en amfolyt | a b amf",
                "Na⁺ | en natriumion, hverken syre eller base | ", "K⁺ | en kaliumion, hverken syre eller base | ", "Ca²⁺ | en calciumion, hverken syre eller base | ", "He | helium, hverken syre eller base | ", "CH₄ | methan, hverken syre eller base | ", "NaCl | et salt, hverken syre eller base | "
            ],
            styrke: [
                "HCl | saltsyre, en stærk syre | staerk", "HNO₃ | salpetersyre, en stærk syre | staerk", "H₂SO₄ | svovlsyre, en stærk syre | staerk", "saltsyre | HCl, en stærk syre | staerk", "salpetersyre | HNO₃, en stærk syre | staerk", "svovlsyre | H₂SO₄, en stærk syre | staerk",
                "CH₃COOH | eddikesyre, en svag syre | svag", "H₂CO₃ | kulsyre, en svag syre | svag", "NH₄⁺ | ammonium, en svag syre | svag", "eddikesyre | CH₃COOH, en svag syre | svag", "citronsyre | en carboxylsyre, altså en svag syre | svag", "kulsyre | H₂CO₃, en svag syre | svag",
                "NH₃ | ammoniak, en svag base | ", "OH⁻ | hydroxid, en stærk base | ", "CO₃²⁻ | carbonat, en svag base | ", "natriumhydroxid | indeholder hydroxid, en stærk base | ", "ammoniak | NH₃, en svag base | "
            ],
            par: [
                "NH₄⁺ og NH₃ | et korresponderende par. Forskellen er én hydron | kp", "H₂O og OH⁻ | et korresponderende par. Forskellen er én hydron | kp", "H₃O⁺ og H₂O | et korresponderende par. Forskellen er én hydron | kp", "HCl og Cl⁻ | et korresponderende par. Forskellen er én hydron | kp", "CH₃COOH og CH₃COO⁻ | et korresponderende par. Forskellen er én hydron | kp", "HCO₃⁻ og CO₃²⁻ | et korresponderende par. Forskellen er én hydron | kp",
                "H₃O⁺ og OH⁻ | ikke et par. Forskellen er to hydroner | ", "H₂CO₃ og CO₃²⁻ | ikke et par. Forskellen er to hydroner | ", "HCl og NaOH | ikke et par, men en syre og en base | ", "NH₄⁺ og Cl⁻ | ikke et par, men to ioner i et salt | ", "H₂SO₄ og SO₄²⁻ | ikke et par. Forskellen er to hydroner | ", "H₂O og H₂ | ikke et par. Forskellen er et oxygenatom | ", "Na⁺ og Na | ikke et par. Forskellen er en elektron | ", "HNO₃ og NH₃ | ikke et par | "
            ],
            reak: [
                "HCl + H₂O → Cl⁻ + H₃O⁺ | en syre/base-reaktion | sbr", "NH₄⁺ + OH⁻ → NH₃ + H₂O | en syre/base-reaktion | sbr", "H₃O⁺ + OH⁻ → 2 H₂O | en syre/base-reaktion | sbr", "CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O | en syre/base-reaktion | sbr", "NH₃ + H₃O⁺ → NH₄⁺ + H₂O | en syre/base-reaktion | sbr", "CO₃²⁻ + H₃O⁺ → HCO₃⁻ + H₂O | en syre/base-reaktion | sbr",
                "Ag⁺ + Cl⁻ → AgCl | en fældningsreaktion | ", "Ba²⁺ + SO₄²⁻ → BaSO₄ | en fældningsreaktion | ", "2 Mg + O₂ → 2 MgO | en redoxreaktion | ", "Zn + Cu²⁺ → Zn²⁺ + Cu | en redoxreaktion | ", "2 H₂ + O₂ → 2 H₂O | en redoxreaktion | ", "C₂H₄ + Br₂ → C₂H₄Br₂ | en addition | ", "CH₄ + 2 O₂ → CO₂ + 2 H₂O | en forbrænding | ", "2 Na + Cl₂ → 2 NaCl | en redoxreaktion | "
            ],
            ting: [
                "citronsaft | sur på grund af citronsyre | sur", "eddike | sur på grund af eddikesyre | sur", "cola | sur på grund af blandt andet kulsyre | sur", "mavesyre | sur på grund af saltsyre | sur", "pH = 3 | sur, for pH er under 7 | sur", "pH = 0 | sur, for pH er under 7 | sur", "pH = 5,5 | sur, for pH er under 7 | sur",
                "sæbevand | basisk | bas", "ammoniakvand | basisk på grund af ammoniak | bas", "afløbsrens | basisk på grund af natriumhydroxid | bas", "natron i vand | svagt basisk på grund af hydrogencarbonat | bas", "pH = 9 | basisk, for pH er over 7 | bas", "pH = 12 | basisk, for pH er over 7 | bas", "pH = 15 | basisk, for pH er over 7 | bas",
                "rent vand | neutralt med pH 7 | ", "pH = 7 | neutral | ", "saltvand | neutralt | ", "sukkervand | neutralt | "
            ],
            konc: [
                "[H₃O⁺] = 10⁻³ M | pH 3 | under7 ph3", "[H₃O⁺] = 0,001 M | pH 3 | under7 ph3", "[OH⁻] = 10⁻¹¹ M | pH 3, for [H₃O⁺] = 10⁻³ M | under7 ph3", "[H₃O⁺] = 1,0 · 10⁻³ M | pH 3 | under7 ph3",
                "[H₃O⁺] = 10⁻² M | pH 2 | under7", "[H₃O⁺] = 0,1 M | pH 1 | under7", "[H₃O⁺] = 10⁻⁵ M | pH 5 | under7", "[OH⁻] = 10⁻¹² M | pH 2, for [H₃O⁺] = 10⁻² M | under7",
                "[H₃O⁺] = 10⁻⁹ M | pH 9 | ", "[H₃O⁺] = 10⁻¹² M | pH 12 | ", "[OH⁻] = 0,1 M | pH 13, for [H₃O⁺] = 10⁻¹³ M | ", "[OH⁻] = 10⁻³ M | pH 11, for [H₃O⁺] = 10⁻¹¹ M | ", "[H₃O⁺] = 10⁻⁷ M | pH 7 | ", "[OH⁻] = 10⁻⁷ M | pH 7 | ", "[H₃O⁺] = 10⁻¹¹ M | pH 11 | "
            ],
            phe: [
                "pH = 11 | lyserød med phenolphthalein | lyse", "pH = 12 | lyserød med phenolphthalein | lyse", "pH = 13 | lyserød med phenolphthalein | lyse", "afløbsrens | stærkt basisk, så phenolphthalein bliver lyserød | lyse", "ammoniakvand | basisk, så phenolphthalein bliver lyserød | lyse", "0,1 M NaOH | pH 13, så phenolphthalein bliver lyserød | lyse",
                "pH = 3 | farveløs med phenolphthalein | farvl", "pH = 5 | farveløs med phenolphthalein | farvl", "pH = 7 | farveløs med phenolphthalein | farvl", "eddike | sur, så phenolphthalein er farveløs | farvl", "saltsyre | sur, så phenolphthalein er farveløs | farvl", "rent vand | pH 7, så phenolphthalein er farveløs | farvl", "citronsaft | sur, så phenolphthalein er farveløs | farvl"
            ]
        },
        maal: {
            a: { pulje: "sb", tekst: "stoffer, der kan afgive en hydron", hvem: "syrer og amfolytter", hvorfor: "Syrer og amfolytter kan afgive en hydron, H⁺." },
            b: { pulje: "sb", tekst: "stoffer, der kan optage en hydron", hvem: "baser og amfolytter", hvorfor: "Baser og amfolytter kan optage en hydron, H⁺." },
            amf: { pulje: "sb", tekst: "amfolytter", hvem: "kan både afgive og optage en hydron", hvorfor: "En amfolyt kan både afgive og optage en hydron." },
            staerk: { pulje: "styrke", tekst: "stærke syrer", hvem: "saltsyre, salpetersyre og svovlsyre", hvorfor: "I en stærk syre afgiver alle molekylerne en hydron i vand: saltsyre, salpetersyre og svovlsyre." },
            svag: { pulje: "styrke", tekst: "svage syrer", hvem: "carboxylsyrer, kulsyre og ammonium", hvorfor: "En svag syre afgiver kun få af sine hydroner i vand: carboxylsyrer, kulsyre og ammonium." },
            kp: { pulje: "par", tekst: "korresponderende syre/base-par", hvem: "formler, der er ens bortset fra én hydron", hvorfor: "De to formler skal være ens bortset fra én hydron." },
            sbr: { pulje: "reak", tekst: "syre/base-reaktioner", hvem: "en hydron flytter fra ét stof til et andet", hvorfor: "I en syre/base-reaktion overføres en hydron fra ét stof til et andet." },
            sur: { pulje: "ting", tekst: "sure opløsninger", hvem: "pH under 7", hvorfor: "En sur opløsning har pH under 7." },
            bas: { pulje: "ting", tekst: "basiske opløsninger", hvem: "pH over 7", hvorfor: "En basisk opløsning har pH over 7." },
            under7: { pulje: "konc", tekst: "opløsninger med pH under 7", hvem: "[H₃O⁺] større end 10⁻⁷ M", hvorfor: "pH er under 7, når [H₃O⁺] er større end 10⁻⁷ M. [H₃O⁺] ganget med [OH⁻] giver 10⁻¹⁴ M²." },
            ph3: { pulje: "konc", tekst: "opløsninger med pH 3", hvem: "[H₃O⁺] = 10⁻³ M, altså [OH⁻] = 10⁻¹¹ M", hvorfor: "Ved pH 3 er [H₃O⁺] = 10⁻³ M og [OH⁻] = 10⁻¹¹ M." },
            lyse: { pulje: "phe", tekst: "opløsninger, der bliver lyserøde", linje: "med phenolphthalein", hvem: "lyserøde med phenolphthalein, altså pH over 10", hvorfor: "Phenolphthalein er farveløs under pH 8 og lyserød over pH 10." },
            farvl: { pulje: "phe", tekst: "opløsninger, der er farveløse", linje: "med phenolphthalein", hvem: "farveløse med phenolphthalein, altså pH under 8", hvorfor: "Phenolphthalein er farveløs under pH 8 og lyserød over pH 10." }
        },
        niveauer: [
            { navn: "Syre, base, amfolyt", maal: [["a", 3], ["b", 3], ["amf", 3]] },
            { navn: "Stærke og svage syrer", maal: [["staerk", 4], ["svag", 4]] },
            { navn: "Par og reaktioner", maal: [["kp", 4], ["sbr", 4]], ude: true },
            { navn: "Sur eller basisk", maal: [["sur", 4], ["bas", 4]] },
            { navn: "pH og koncentration", maal: [["under7", 4], ["ph3", 4]], ude: true },
            { navn: "Phenolphthalein", maal: [["lyse", 4], ["farvl", 4]] }
        ]
    });

    D.KAPITLER.push({
        nr: 8, navn: "Redox",
        puljer: {
            del: [
                "Mg → Mg²⁺ + 2 e⁻ | en oxidation. Mg afgiver elektroner | ox", "Zn → Zn²⁺ + 2 e⁻ | en oxidation. Zn afgiver elektroner | ox", "Na → Na⁺ + e⁻ | en oxidation. Na afgiver en elektron | ox", "Fe²⁺ → Fe³⁺ + e⁻ | en oxidation. Fe²⁺ afgiver en elektron | ox", "2 Cl⁻ → Cl₂ + 2 e⁻ | en oxidation. Cl⁻ afgiver elektroner | ox", "Cu → Cu²⁺ + 2 e⁻ | en oxidation. Cu afgiver elektroner | ox",
                "Cl₂ + 2 e⁻ → 2 Cl⁻ | en reduktion. Cl₂ optager elektroner | red", "Cu²⁺ + 2 e⁻ → Cu | en reduktion. Cu²⁺ optager elektroner | red", "Ag⁺ + e⁻ → Ag | en reduktion. Ag⁺ optager en elektron | red", "O₂ + 4 e⁻ → 2 O²⁻ | en reduktion. O₂ optager elektroner | red", "Fe³⁺ + e⁻ → Fe²⁺ | en reduktion. Fe³⁺ optager en elektron | red", "2 H⁺ + 2 e⁻ → H₂ | en reduktion. H⁺ optager elektroner | red"
            ],
            midler: [
                "O₂ | dioxygen, et oxidationsmiddel | oxm", "Cl₂ | dichlor, et oxidationsmiddel | oxm", "Br₂ | dibrom, et oxidationsmiddel | oxm", "F₂ | difluor, et oxidationsmiddel | oxm", "MnO₄⁻ | permanganat, et oxidationsmiddel | oxm",
                "Mg | magnesium, et reduktionsmiddel | redm", "Na | natrium, et reduktionsmiddel | redm", "Al | aluminium, et reduktionsmiddel | redm", "Zn | zink, et reduktionsmiddel | redm", "K | kalium, et reduktionsmiddel | redm", "Ca | calcium, et reduktionsmiddel | redm",
                "He | helium, som ikke reagerer | ", "Ne | neon, som ikke reagerer | ", "Ar | argon, som ikke reagerer | "
            ],
            met: [
                "Li | lithium, længst til venstre i spændingsrækken | salts over", "K | kalium, meget uædelt | salts over", "Ca | calcium, meget uædelt | salts over", "Na | natrium, meget uædelt | salts over", "Mg | magnesium, uædelt | salts over", "Al | aluminium, uædelt | salts over", "Zn | zink, til venstre for hydrogen | salts ?over", "Fe | jern, til venstre for hydrogen | salts",
                "Pb | bly, lige til venstre for hydrogen | ?salts", "Cu | kobber, til højre for hydrogen | ", "Ag | sølv, til højre for hydrogen | ", "Hg | kviksølv, til højre for hydrogen | ", "Pt | platin, til højre for hydrogen | ", "Au | guld, længst til højre i spændingsrækken | "
            ],
            forsog: [
                "Zn(s) i Cu²⁺(aq) | en reaktion. Zn står til venstre for Cu | sker", "Cu(s) i Ag⁺(aq) | en reaktion. Cu står til venstre for Ag | sker", "Fe(s) i Cu²⁺(aq) | en reaktion. Fe står til venstre for Cu | sker", "Mg(s) i Zn²⁺(aq) | en reaktion. Mg står til venstre for Zn | sker", "Zn(s) i Pb²⁺(aq) | en reaktion. Zn står til venstre for Pb | sker", "Pb(s) i Ag⁺(aq) | en reaktion. Pb står til venstre for Ag | sker", "Al(s) i Fe²⁺(aq) | en reaktion. Al står til venstre for Fe | sker",
                "Cu(s) i Zn²⁺(aq) | ingen reaktion. Cu står til højre for Zn | ikke", "Ag(s) i Cu²⁺(aq) | ingen reaktion. Ag står til højre for Cu | ikke", "Au(s) i Ag⁺(aq) | ingen reaktion. Au står til højre for Ag | ikke", "Cu(s) i Fe²⁺(aq) | ingen reaktion. Cu står til højre for Fe | ikke", "Zn(s) i Mg²⁺(aq) | ingen reaktion. Zn står til højre for Mg | ikke", "Fe(s) i Al³⁺(aq) | ingen reaktion. Fe står til højre for Al | ikke", "Pb(s) i Zn²⁺(aq) | ingen reaktion. Pb står til højre for Zn | ikke"
            ],
            ot: [
                "O i O₂ | oxidationstallet 0, for det er et grundstof | o0", "N i N₂ | oxidationstallet 0, for det er et grundstof | o0", "Cl i Cl₂ | oxidationstallet 0, for det er et grundstof | o0", "S i S₈ | oxidationstallet 0, for det er et grundstof | o0", "Fe i rent jern | oxidationstallet 0, for det er et grundstof | o0",
                "C i CO₂ | oxidationstallet +IV | o4", "S i SO₂ | oxidationstallet +IV | o4", "C i CO₃²⁻ | oxidationstallet +IV | o4", "N i NO₂ | oxidationstallet +IV | o4", "Mn i MnO₂ | oxidationstallet +IV | o4",
                "S i SO₄²⁻ | oxidationstallet +VI | o6", "S i H₂SO₄ | oxidationstallet +VI | o6", "S i SO₃ | oxidationstallet +VI | o6", "Cr i Cr₂O₇²⁻ | oxidationstallet +VI | o6",
                "O i H₂O | oxidationstallet −II | ", "H i H₂O | oxidationstallet +I | ", "Cl i HCl | oxidationstallet −I | ", "C i CH₄ | oxidationstallet −IV | ", "Mn i MnO₄⁻ | oxidationstallet +VII | ", "N i NO₃⁻ | oxidationstallet +V | ", "N i NH₃ | oxidationstallet −III | ", "C i CO | oxidationstallet +II | "
            ],
            reak: [
                "2 Mg + O₂ → 2 MgO | en redoxreaktion | rx", "Zn + Cu²⁺ → Zn²⁺ + Cu | en redoxreaktion | rx", "CH₄ + 2 O₂ → CO₂ + 2 H₂O | en redoxreaktion, for C og O skifter oxidationstal | rx", "2 Na + Cl₂ → 2 NaCl | en redoxreaktion | rx", "Fe + 2 H⁺ → Fe²⁺ + H₂ | en redoxreaktion | rx", "2 H₂ + O₂ → 2 H₂O | en redoxreaktion | rx",
                "Ag⁺ + Cl⁻ → AgCl | en fældningsreaktion uden redox | ejrx", "Ba²⁺ + SO₄²⁻ → BaSO₄ | en fældningsreaktion uden redox | ejrx", "Pb²⁺ + 2 I⁻ → PbI₂ | en fældningsreaktion uden redox | ejrx", "Cu²⁺ + 2 OH⁻ → Cu(OH)₂ | en fældningsreaktion uden redox | ejrx", "H₃O⁺ + OH⁻ → 2 H₂O | en syre/base-reaktion uden redox | ejrx", "NH₃ + H₃O⁺ → NH₄⁺ + H₂O | en syre/base-reaktion uden redox | ejrx", "HCl + H₂O → Cl⁻ + H₃O⁺ | en syre/base-reaktion uden redox | ejrx"
            ]
        },
        maal: {
            ox: { pulje: "del", tekst: "oxidationer", hvem: "elektroner afgives, så e⁻ står efter pilen", hvorfor: "Ved en oxidation afgives der elektroner, så e⁻ står efter pilen." },
            red: { pulje: "del", tekst: "reduktioner", hvem: "elektroner optages, så e⁻ står før pilen", hvorfor: "Ved en reduktion optages der elektroner, så e⁻ står før pilen." },
            oxm: { pulje: "midler", tekst: "oxidationsmidler", hvem: "optager elektroner, fx dioxygen og halogenerne", hvorfor: "Et oxidationsmiddel optager elektroner fra et andet stof." },
            redm: { pulje: "midler", tekst: "reduktionsmidler", hvem: "afgiver elektroner, fx uædle metaller", hvorfor: "Et reduktionsmiddel afgiver elektroner til et andet stof." },
            salts: { pulje: "met", tekst: "metaller, der reagerer med saltsyre", hvem: "til venstre for hydrogen i spændingsrækken", hvorfor: "Et metal til venstre for hydrogen i spændingsrækken kan afgive elektroner til H⁺ i syren." },
            over: { pulje: "met", tekst: "metaller, der er mere uædle end zink", hvem: "til venstre for zink i spændingsrækken", hvorfor: "De uædle metaller står til venstre i spændingsrækken: Li, K, Ca, Na, Mg, Al, Zn, Fe, Pb, H₂, Cu, Ag, Hg, Pt, Au." },
            sker: { pulje: "forsog", tekst: "forsøg, hvor der sker en reaktion", hvem: "metallet står til venstre for ionens metal i spændingsrækken", hvorfor: "Et metal kan afgive elektroner til ionerne af de metaller, der står til højre for det i spændingsrækken." },
            ikke: { pulje: "forsog", tekst: "forsøg uden en reaktion", hvem: "metallet står til højre for ionens metal i spændingsrækken", hvorfor: "Der sker ingen reaktion, når metallet står til højre for ionens metal i spændingsrækken." },
            o0: { pulje: "ot", tekst: "atomer med oxidationstallet 0", hvem: "atomer i et grundstof", hvorfor: "Et atom i et grundstof har oxidationstallet 0." },
            o4: { pulje: "ot", tekst: "atomer med oxidationstallet +IV", hvem: "regn ud fra O, som er −II", hvorfor: "O har oxidationstallet −II, og summen er lig med ladningen." },
            o6: { pulje: "ot", tekst: "atomer med oxidationstallet +VI", hvem: "regn ud fra O, som er −II, og H, som er +I", hvorfor: "O har oxidationstallet −II, H har +I, og summen er lig med ladningen." },
            rx: { pulje: "reak", tekst: "redoxreaktioner", hvem: "elektroner overføres, så oxidationstal ændres", hvorfor: "I en redoxreaktion overføres elektroner, så nogle oxidationstal ændres." },
            ejrx: { pulje: "reak", tekst: "reaktioner, der ikke er redox", hvem: "ingen oxidationstal ændres", hvorfor: "Ved en fældning eller en syre/base-reaktion ændres ingen oxidationstal." }
        },
        niveauer: [
            { navn: "Oxidation og reduktion", maal: [["ox", 4], ["red", 4]] },
            { navn: "Oxidations- og reduktionsmidler", maal: [["oxm", 4], ["redm", 4]] },
            { navn: "Spændingsrækken", maal: [["salts", 4], ["over", 4]] },
            { navn: "Sker der en reaktion?", maal: [["sker", 4], ["ikke", 4]] },
            { navn: "Oxidationstal", maal: [["o0", 3], ["o4", 3], ["o6", 3]], ude: true },
            { navn: "Redox eller ej", maal: [["rx", 4], ["ejrx", 4]], ude: true }
        ]
    });

    /* ----- Kortene laeses ------------------------------------------------ */
    D.KAPITLER.forEach(function (k) {
        Object.keys(k.puljer).forEach(function (p) {
            k.puljer[p] = k.puljer[p].map(function (r) {
                var d = r.split(" | ");
                var t = d[0].trim(), ja = {}, tvivl = {};
                (d[2] || "").trim().split(/\s+/).filter(Boolean).forEach(function (x) {
                    if (x.charAt(0) === "?") tvivl[x.slice(1)] = true; else ja[x] = true;
                });
                return { id: k.nr + p + t, t: t.replace(/^mol:/, ""), mol: /^mol:/.test(t), om: d[1].trim(), ja: ja, tvivl: tvivl };
            });
        });
        Object.keys(k.maal).forEach(function (m) { k.maal[m].noegle = m; k.maal[m].kapitel = k; });
        /* Niveauerne, der er taget ud, og maal, der ikke er paa noget niveau, faar ude (rekorden
           bruger de samme maal som standard). De bliver i data, saa selvtesten stadig tjekker dem. */
        var med = {};
        k.niveauer.forEach(function (n, i) { n.plads = i; });
        k.niveauer = k.niveauer.filter(function (n) { return !n.ude; });
        k.niveauer.forEach(function (n) { n.maal.forEach(function (x) { med[x[0]] = true; }); });
        Object.keys(k.maal).forEach(function (m) { k.maal[m].ude = !med[m]; });
    });
    D.kapitel = function (nr) { return D.KAPITLER[nr - 1]; };
    D.passer = function (kort, maal) { return kort.tvivl[maal.noegle] ? null : !!kort.ja[maal.noegle]; };
}());
