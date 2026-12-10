/* =====================================================================
   data.js - stofklasserne, molekylerne, reagenskortene og niveauerne

   Alt, der kan rettes uden at roere koden, staar her. Molekylerne er
   SMILES og tegnes og navngives af molekylemotoren
   (../../molekylemotor/). Selvtesten tjekker, at motorens navn og
   stofklasse passer med listen.

   Kemien foelger Kemibogen B, kapitel B4, og syntesekortet i afsnit
   B4.7 (sprites/syntesekort.svg er en kopi af bogens figur).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = {};

    /* ----- Stofklasserne -----------------------------------------------
       navn og flertal som i bogen. gruppe er den funktionelle gruppe,
       som den staar i tabellen i B4.7. farve bruges paa lys baggrund. */
    D.KLASSER = {
        alkan:   { navn: "alkan", flertal: "alkaner", gruppe: "kun enkeltbindinger", kort: "C−C", farve: "#2e7d32" },
        alken:   { navn: "alken", flertal: "alkener", gruppe: "dobbeltbinding", kort: "C=C", farve: "#a16207" },
        alkyn:   { navn: "alkyn", flertal: "alkyner", gruppe: "tripelbinding", kort: "C≡C", farve: "#c2410c" },
        halogen: { navn: "halogenalkan", flertal: "halogenalkaner", gruppe: "halogenatom", kort: "R−Br", farve: "#7e22ce" },
        alkohol: { navn: "alkohol", flertal: "alkoholer", gruppe: "hydroxygruppe", kort: "R−OH", farve: "#1d4ed8" },
        aldehyd: { navn: "aldehyd", flertal: "aldehyder", gruppe: "carbonylgruppe for enden", kort: "R−CHO", farve: "#0f766e" },
        keton:   { navn: "keton", flertal: "ketoner", gruppe: "carbonylgruppe inde i kæden", kort: "R−CO−R′", farve: "#b91c1c" },
        syre:    { navn: "carboxylsyre", flertal: "carboxylsyrer", gruppe: "carboxylgruppe", kort: "R−COOH", farve: "#c2410c" },
        ester:   { navn: "ester", flertal: "estere", gruppe: "estergruppe", kort: "R−COO−R′", farve: "#be185d" },
        amin:    { navn: "amin", flertal: "aminer", gruppe: "aminogruppe", kort: "R−NH₂", farve: "#6d28d9" },
        amid:    { navn: "amid", flertal: "amider", gruppe: "amidgruppe", kort: "R−CONH−R′", farve: "#7c2d12" }
    };

    /* Hvad en ny stofklasse kendes paa (kortet, der kommer, naar den er ny i lag 1) */
    D.KENDES_PAA = {
        alkan: "Kun enkeltbindinger mellem carbonatomerne og ingen andre atomer end C og H.",
        alken: "En dobbeltbinding mellem to carbonatomer.",
        alkyn: "En tripelbinding mellem to carbonatomer.",
        halogen: "Et halogenatom, fx Br eller Cl, bundet til et carbonatom.",
        alkohol: "En OH-gruppe på et carbonatom, der ikke har en dobbeltbinding til O.",
        aldehyd: "C=O for enden af kæden. Carbonatomet har også et H.",
        keton: "C=O inde i kæden. Carbonatomet sidder mellem to andre carbonatomer.",
        syre: "C=O og OH på det samme carbonatom: COOH.",
        ester: "C=O, og O bundet til et andet carbonatom: COO mellem to kæder.",
        amin: "Et nitrogenatom bundet til et eller flere carbonatomer, fx NH₂.",
        amid: "C=O, og N bundet til det samme carbonatom: CONH."
    };

    /* ----- Molekylerne -------------------------------------------------
       [klasse, navn, SMILES, trivialnavn]. Kun kaeder (ingen ringe), saa
       det er den funktionelle gruppe, der skiller. */
    D.MOLEKYLER = [
        ["alkan", "ethan", "CC"], ["alkan", "propan", "CCC"], ["alkan", "butan", "CCCC"],
        ["alkan", "2-methylpropan", "CC(C)C"], ["alkan", "pentan", "CCCCC"], ["alkan", "2-methylbutan", "CC(C)CC"],
        ["alkan", "hexan", "CCCCCC"], ["alkan", "2,2-dimethylpropan", "CC(C)(C)C"], ["alkan", "3-methylpentan", "CCC(C)CC"],

        ["alken", "ethen", "C=C"], ["alken", "propen", "C=CC"], ["alken", "but-1-en", "C=CCC"],
        ["alken", "but-2-en", "CC=CC"], ["alken", "2-methylpropen", "C=C(C)C"], ["alken", "pent-1-en", "C=CCCC"],
        ["alken", "pent-2-en", "CC=CCC"], ["alken", "hex-3-en", "CCC=CCC"], ["alken", "hex-1-en", "C=CCCCC"],
        ["alken", "2-methylbut-2-en", "CC=C(C)C"], ["alken", "3-methylbut-1-en", "C=CC(C)C"],

        ["alkyn", "ethyn", "C#C"], ["alkyn", "propyn", "C#CC"], ["alkyn", "but-1-yn", "C#CCC"],
        ["alkyn", "but-2-yn", "CC#CC"], ["alkyn", "pent-2-yn", "CC#CCC"], ["alkyn", "pent-1-yn", "C#CCCC"],
        ["alkyn", "hex-3-yn", "CCC#CCC"],

        ["halogen", "bromethan", "CCBr"], ["halogen", "1-brompropan", "CCCBr"], ["halogen", "2-brompropan", "CC(Br)C"],
        ["halogen", "1-brombutan", "CCCCBr"], ["halogen", "2-brombutan", "CCC(C)Br"],
        ["halogen", "2-brom-2-methylpropan", "CC(C)(C)Br"], ["halogen", "chlorethan", "CCCl"],
        ["halogen", "1-brompentan", "CCCCCBr"], ["halogen", "2-brompentan", "CCCC(C)Br"], ["halogen", "3-brompentan", "CCC(Br)CC"],
        ["halogen", "1-brom-2-methylpropan", "CC(C)CBr"], ["halogen", "2-chlorpropan", "CC(Cl)C"],

        ["alkohol", "methanol", "CO"], ["alkohol", "ethanol", "CCO"], ["alkohol", "propan-1-ol", "CCCO"],
        ["alkohol", "propan-2-ol", "CC(O)C"], ["alkohol", "butan-1-ol", "CCCCO"], ["alkohol", "butan-2-ol", "CCC(C)O"],
        ["alkohol", "2-methylpropan-1-ol", "CC(C)CO"], ["alkohol", "2-methylpropan-2-ol", "CC(C)(C)O"],
        ["alkohol", "pentan-3-ol", "CCC(O)CC"], ["alkohol", "pentan-1-ol", "CCCCCO"], ["alkohol", "pentan-2-ol", "CCCC(C)O"],
        ["alkohol", "3-methylbutan-1-ol", "CC(C)CCO"], ["alkohol", "2-methylbutan-2-ol", "CCC(C)(C)O"], ["alkohol", "hexan-1-ol", "CCCCCCO"],

        ["aldehyd", "methanal", "C=O", "formaldehyd"], ["aldehyd", "ethanal", "CC=O", "acetaldehyd"],
        ["aldehyd", "propanal", "CCC=O"], ["aldehyd", "butanal", "CCCC=O"], ["aldehyd", "2-methylpropanal", "CC(C)C=O"],
        ["aldehyd", "pentanal", "CCCCC=O"], ["aldehyd", "3-methylbutanal", "CC(C)CC=O"], ["aldehyd", "hexanal", "CCCCCC=O"],

        ["keton", "propanon", "CC(=O)C", "acetone"], ["keton", "butanon", "CCC(=O)C"],
        ["keton", "pentan-2-on", "CCCC(=O)C"], ["keton", "pentan-3-on", "CCC(=O)CC"],
        ["keton", "3-methylbutan-2-on", "CC(C)C(=O)C"], ["keton", "hexan-2-on", "CCCCC(C)=O"], ["keton", "hexan-3-on", "CCCC(=O)CC"],

        ["syre", "methansyre", "OC=O", "myresyre"], ["syre", "ethansyre", "CC(=O)O", "eddikesyre"],
        ["syre", "propansyre", "CCC(=O)O"], ["syre", "butansyre", "CCCC(=O)O", "smørsyre"],
        ["syre", "2-methylpropansyre", "CC(C)C(=O)O"], ["syre", "pentansyre", "CCCCC(=O)O"],
        ["syre", "3-methylbutansyre", "CC(C)CC(=O)O"], ["syre", "hexansyre", "CCCCCC(=O)O"],

        ["ester", "methyl(ethanoat)", "CC(=O)OC"], ["ester", "ethyl(ethanoat)", "CC(=O)OCC"],
        ["ester", "methyl(propanoat)", "CCC(=O)OC"], ["ester", "ethyl(methanoat)", "O=COCC"],
        ["ester", "propyl(ethanoat)", "CC(=O)OCCC"], ["ester", "ethyl(propanoat)", "CCC(=O)OCC"],
        ["ester", "butyl(ethanoat)", "CC(=O)OCCCC"], ["ester", "methyl(methanoat)", "O=COC"], ["ester", "propyl(methanoat)", "O=COCCC"],
        ["ester", "propyl(propanoat)", "CCC(=O)OCCC"], ["ester", "ethyl(butanoat)", "CCCC(=O)OCC"], ["ester", "methyl(butanoat)", "CCCC(=O)OC"],

        ["amin", "methylamin", "CN"], ["amin", "ethylamin", "CCN"], ["amin", "propylamin", "CCCN"],
        ["amin", "dimethylamin", "CNC"], ["amin", "butylamin", "CCCCN"], ["amin", "propan-2-amin", "CC(N)C"],
        ["amin", "pentylamin", "CCCCCN"], ["amin", "diethylamin", "CCNCC"], ["amin", "trimethylamin", "CN(C)C"],

        ["amid", "ethanamid", "CC(=O)N"], ["amid", "propanamid", "CCC(=O)N"], ["amid", "N-methylethanamid", "CC(=O)NC"],
        ["amid", "N-ethylethanamid", "CC(=O)NCC"], ["amid", "butanamid", "CCCC(=O)N"], ["amid", "methanamid", "NC=O"],
        ["amid", "N-ethylpropanamid", "CCC(=O)NCC"], ["amid", "N,N-dimethylethanamid", "CC(=O)N(C)C"]
    ];

    /* ----- Egenskaberne (lag 1) ------------------------------------------
       Testene fra tabellen i B4.7 og egenskaberne fra B3.2 og B4.2-B4.6.
       "Slå alle stoffer, der " + tekst. Hvem der passer, afgoeres af enten
         klasser   stofklasserne, der giver udslag, eller
         regel     en regel paa molekylet (NK.Kemi.passer i kemi.js).
       udelad er stofklasser og stoffer, hvor svaret ikke er entydigt: de
       kommer ikke paa bordet, mens egenskaben er maalet. ligner er
       stofklasser, der er gode at blande i. hvem staar paa niveaukortet. */
    D.TEST = {
        bromvand: { tekst: "affarver bromvand", klasser: ["alken", "alkyn"], ligner: ["alkan"], udelad: [],
                    hvem: "stoffer med C=C eller C≡C",
                    hvorfor: "Bromvand affarves af en dobbeltbinding eller en tripelbinding mellem to carbonatomer." },
        tollens:  { tekst: "giver sølvspejl med Tollens' reagens", klasser: ["aldehyd"], ligner: ["keton", "syre"], udelad: ["methansyre"],
                    hvem: "aldehyder",
                    hvorfor: "Kun et aldehyd giver sølvspejl. En keton reagerer ikke med Tollens' reagens." },
        dnph:     { tekst: "giver gult bundfald med DNPH", klasser: ["aldehyd", "keton"], ligner: ["syre", "ester"], udelad: [],
                    hvem: "aldehyder og ketoner",
                    hvorfor: "DNPH giver bundfald med en carbonylgruppe i et aldehyd eller en keton." },
        surt:     { tekst: "giver pH under 7 i vand", klasser: ["syre"], ligner: ["alkohol", "ester"], udelad: [],
                    hvem: "carboxylsyrer",
                    hvorfor: "En carboxylsyre afgiver H⁺ til vandet, så pH bliver under 7." },
        basisk:   { tekst: "giver pH over 7 i vand", klasser: ["amin"], ligner: ["alkohol", "amid"], udelad: [],
                    hvem: "aminer",
                    hvorfor: "En amin er en svag base og optager H⁺ fra vandet, så pH bliver over 7." },
        london:   { tekst: "kun har londonbindinger mellem sine molekyler", klasser: ["alkan", "alken", "alkyn"], ligner: ["halogen", "keton", "ester"], udelad: [],
                    hvem: "stoffer med kun C og H",
                    hvorfor: "Et stof med kun C og H er upolært, så der er kun londonbindinger mellem molekylerne." },
        hbind:    { tekst: "har hydrogenbindinger mellem sine molekyler", regel: "hbind", ligner: ["aldehyd", "keton", "ester", "amin"], udelad: [],
                    hvem: "stoffer med O−H eller N−H",
                    hvorfor: "Molekylerne skal have O−H eller N−H. Et H-atom på et C-atom tæller ikke." },
        hbvand:   { tekst: "kan danne hydrogenbindinger til vand", regel: "hbvand", ligner: ["alkan", "alken"], udelad: ["halogen"],
                    hvem: "stoffer med O eller N",
                    hvorfor: "O og N har frie elektronpar, som kan tage imod en hydrogenbinding fra vand, også uden O−H eller N−H." },
        vand:     { tekst: "blandes med vand i alle forhold", regel: "vand", ligner: ["alkohol", "syre", "ester", "keton"], udelad: [],
                    hvem: "stoffer med en polær gruppe og en kort kæde, fx alkoholer med 1-3 C og carboxylsyrer med 1-4 C",
                    hvorfor: "Stoffet skal have en polær gruppe og en kort kæde. En alkohol må højst have 3 C og en carboxylsyre højst 4 C." },
        uopl:     { tekst: "næsten ikke kan opløses i vand", regel: "uopl", ligner: ["alkohol", "syre", "keton"], udelad: [],
                    hvem: "stoffer uden en polær gruppe, fx alkaner og alkener",
                    hvorfor: "Uden O eller N kan molekylet ikke danne hydrogenbindinger til vand." },
        esterd:   { tekst: "kan reagere til en ester", klasser: ["alkohol", "syre"], ligner: ["aldehyd", "keton", "ester"], udelad: ["amin"],
                    hvem: "alkoholer og carboxylsyrer (kondensation)",
                    hvorfor: "En ester dannes ved en kondensation af en carboxylsyre og en alkohol." },
        hydro:    { tekst: "spaltes ved en hydrolyse til syre og alkohol", klasser: ["ester"], ligner: ["syre", "alkohol", "keton"], udelad: ["amid", "halogen"],
                    hvem: "estere",
                    hvorfor: "En hydrolyse spalter en ester til den carboxylsyre og den alkohol, den er dannet af." },
        oxid:     { tekst: "kan oxideres", regel: "oxid", ligner: ["keton", "syre", "alkohol"], udelad: ["alken", "alkyn", "amin", "amid", "methansyre"],
                    hvem: "primære og sekundære alkoholer og aldehyder",
                    hvorfor: "Primære og sekundære alkoholer og aldehyder kan oxideres. Ketoner og tertiære alkoholer kan ikke." },
        oxket:    { tekst: "kan oxideres til en keton", regel: "oxket", ligner: ["alkohol", "alkohol", "keton", "aldehyd"], udelad: ["alken", "alkyn", "amin"],
                    hvem: "sekundære alkoholer",
                    hvorfor: "Kun en sekundær alkohol oxideres til en keton. Dens OH-gruppe sidder inde i kæden på et C bundet til to andre C." }
    };

    /* Blandbarhed med vand ved 20 °C (reglen "vand"). Kun stoffer, hvor
       svaret er klart: de andre kommer ikke paa bordet i det maal. Alkaner,
       alkener, alkyner og halogenalkaner blandes ikke med vand. */
    D.VAND = {
        ja: ["methanol", "ethanol", "propan-1-ol", "propan-2-ol", "ethanal", "propanon", "methansyre", "ethansyre", "propansyre",
             "butansyre", "propylamin", "propan-2-amin", "butylamin", "methanamid", "N,N-dimethylethanamid"],
        nej: ["butan-1-ol", "2-methylpropan-1-ol", "pentan-1-ol", "pentan-2-ol", "pentan-3-ol", "3-methylbutan-1-ol", "hexan-1-ol",
              "butanal", "pentanal", "hexanal", "3-methylbutanal", "pentan-2-on", "pentan-3-on", "hexan-2-on", "hexan-3-on",
              "3-methylbutan-2-on", "pentansyre", "3-methylbutansyre", "hexansyre", "ethyl(ethanoat)", "methyl(propanoat)",
              "propyl(ethanoat)", "ethyl(propanoat)", "butyl(ethanoat)", "propyl(methanoat)", "propyl(propanoat)", "ethyl(butanoat)", "methyl(butanoat)"]
    };

    /* ----- Reagenskortene (lag 2 og 3) ------------------------------------
       Det, der staar over og under pilen. type er reaktionstypen, som den
       typisk er med kortet; den rigtige type afgoeres af reaktionen. */
    D.KORT = [
        { id: "br2",    over: "Br₂",          under: "lys",              titel: "Dibrom og lys" },
        { id: "h2",     over: "H₂",           under: "katalysator",      titel: "Dihydrogen" },
        { id: "hbr",    over: "HBr",          under: "",                 titel: "Hydrogenbromid" },
        { id: "vand",   over: "H₂O",          under: "syre",             titel: "Vand og syre" },
        { id: "h2so4",  over: "konc. H₂SO₄",  under: "varme",            titel: "Svovlsyre og varme" },
        { id: "base",   over: "stærk base",   under: "varme",            titel: "Stærk base" },
        { id: "mild",   over: "KMnO₄",        under: "destillér",        titel: "Mild oxidation" },
        { id: "kraftig",over: "KMnO₄",        under: "overskud",         titel: "Kraftig oxidation" },
        { id: "kond",   over: "+ partner",    under: "H₂SO₄, varme",     titel: "Kondensation" }
    ];

    /* Elimination er ekstra (Niels 30. nov. 2026: "eliminationen skal undgaaes
       lidt.. en del af en ekstra-toggle"): kortene, reaktionstypen og synteserne
       med elimination er kun med, naar eleven slaar den til i panelet. */
    var N_ELIM = "nk-syntese-elimination";
    D.ELIM_KORT = ["h2so4", "base"];
    NK.elimination = NK.hent(N_ELIM, false) === true;
    D.saetElimination = function (til) { NK.elimination = !!til; NK.gem(N_ELIM, NK.elimination); };
    D.kortMed = function (id) { return NK.elimination || D.ELIM_KORT.indexOf(id) < 0; };
    D.korteneMed = function () { return D.KORT.filter(function (k) { return D.kortMed(k.id); }); };
    D.typerneMed = function () { return D.TYPE_ORDEN.filter(function (t) { return NK.elimination || t !== "elimination"; }); };

    /* Reaktionstyperne med bogens farver (B4_TYPEFARVE i bogens figurkode) */
    D.TYPER = {
        substitution: { navn: "substitution", farve: "#6b7280" },
        addition:     { navn: "addition", farve: "#0f766e" },
        elimination:  { navn: "elimination", farve: "#b45309" },
        oxidation:    { navn: "oxidation", farve: "#a93226" },
        kondensation: { navn: "kondensation", farve: "#1d4ed8" },
        hydrolyse:    { navn: "hydrolyse", farve: "#7c3aed" }
    };
    D.TYPE_ORDEN = ["substitution", "addition", "elimination", "kondensation", "hydrolyse", "oxidation"];

    /* Kendetegnet for hver type (tabellen i B4.7), til forklaringerne */
    D.KENDETEGN = {
        substitution: "Et atom erstattes af et andet atom.",
        addition: "To atomer bindes til carbonatomerne i en dobbelt- eller tripelbinding.",
        elimination: "Et lille molekyle fraspaltes fra to nabocarbonatomer, og der dannes en dobbeltbinding.",
        kondensation: "To molekyler bindes sammen, og der fraspaltes vand.",
        hydrolyse: "Et molekyle spaltes af vand.",
        oxidation: "Carbonatomet får flere bindinger til oxygen eller færre til hydrogen."
    };

    /* ----- Lag 1: Grupperne -----------------------------------------------
       Molekylerne dukker op i hullerne, og eleven slaar dem, der hoerer til
       det, der staar paa det groenne baand. To udgaver (Niels 30. nov. 2026):

         standard  "guider en igennem de 10 levels.. uden at det er bundet
                   til rekorden": intet ur, ingen liv og ingen point. Hvert
                   niveau er 8-9 rigtige slag, fordelt paa maal som
                   [noegle, antal]. Fire hastigheder, klik mellem
                   niveauerne (eller af sig selv), og en stjerne, naar alle
                   ti er klaret.
         rekord    begynder i den hurtigste hastighed, 5-10 slag pr. gruppe,
                   skifter uden klik, tre liv og ur.

       oppe er ms, et molekyle er fremme, nyt ms mellem molekylerne, maks
       hoejst paa én gang. "t:" er en egenskab fra D.TEST. */
    D.LAG1 = {
        ANDEL_MAAL: 0.5,      /* andel af molekylerne, der hoerer til gruppen */
        FARTER: [
            { navn: "Langsom",    oppe: 7000, nyt: 2000, maks: 4 },
            { navn: "Rolig",      oppe: 4500, nyt: 1400, maks: 4 },
            { navn: "Hurtig",     oppe: 2700, nyt: 950,  maks: 4 },
            { navn: "Lynhurtig",  oppe: 1700, nyt: 650,  maks: 5 }
        ],
        SKIFT_MS: 1400,       /* rekord: saa laenge staar den nye gruppe midt i scenen */
        AUTO: [0, 3, 6, 10],  /* standard: automatisk skift efter s (0: klik), vaelges i panelet */
        NIVEAUER: [
            { navn: "Alkan, alken, alkohol", typer: ["alkan", "alken", "alkohol"], ny: ["alkan", "alken", "alkohol"],
              maal: [["alkohol", 3], ["alken", 3], ["alkan", 3]] },
            { navn: "Carboxylsyre", typer: ["alkan", "alken", "alkohol", "syre"], ny: ["syre"],
              maal: [["syre", 4], ["alkohol", 4]] },
            { navn: "Aldehyd og keton", typer: ["alkohol", "syre", "aldehyd", "keton"], ny: ["aldehyd", "keton"],
              maal: [["aldehyd", 4], ["keton", 4]] },
            { navn: "Ester", typer: ["alkohol", "syre", "aldehyd", "keton", "ester"], ny: ["ester"],
              maal: [["ester", 4], ["syre", 4]] },
            { navn: "Amin og pH", typer: ["alkohol", "syre", "keton", "ester", "amin"], ny: ["amin"],
              maal: [["amin", 3], ["t:surt", 3], ["t:basisk", 3]] },
            { navn: "Test for stofklasser", typer: ["alkan", "alken", "alkohol", "aldehyd", "keton", "syre", "ester"], ny: [],
              maal: [["t:bromvand", 3], ["t:dnph", 3], ["t:tollens", 3]] },
            { navn: "Amid", typer: ["syre", "ester", "amin", "amid", "keton"], ny: ["amid"],
              maal: [["amid", 4], ["amin", 4]] },
            { navn: "Bindinger mellem molekyler", typer: ["alkan", "alken", "alkohol", "aldehyd", "keton", "syre", "ester", "amin"], ny: [],
              maal: [["t:london", 3], ["t:hbind", 3], ["t:hbvand", 3]] },
            { navn: "Blandbar med vand?", typer: ["alkan", "alken", "alkohol", "aldehyd", "keton", "syre", "ester", "amin"], ny: [],
              maal: [["t:vand", 5], ["t:uopl", 4]] },
            { navn: "Hvad kan stoffet reagere til?", typer: ["alkan", "alkohol", "aldehyd", "keton", "syre", "ester"], ny: [],
              maal: [["t:esterd", 3], ["t:oxid", 3], ["t:oxket", 3]] }
        ],
        REKORD: {
            TID: 90,             /* s ved start */
            TID_PR_GRUPPE: 5,    /* s mere for hver ny gruppe */
            LIV: 3,
            PR_MAAL: [5, 10],    /* rigtige slag, foer gruppen skifter */
            FART: 3,             /* begynder i denne hastighed (FARTER) */
            HURTIGERE: 0.95,     /* gange oppe og nyt for hver gruppe */
            MIN_OPPE: 1000,
            MIN_NYT: 420,
            POINT: 100,
            SERIE: 5,            /* rigtige i traek pr. trin i gangefaktoren */
            MAKS_FAKTOR: 5,
            TYPER: ["alkan", "alken", "alkyn", "halogen", "alkohol", "aldehyd", "keton", "syre", "ester", "amin", "amid"],
            MAAL: ["alken", "alkohol", "aldehyd", "keton", "syre", "ester", "amin", "amid",
                   "t:bromvand", "t:tollens", "t:dnph", "t:surt", "t:basisk", "t:london", "t:hbind", "t:hbvand",
                   "t:vand", "t:uopl", "t:esterd", "t:hydro", "t:oxid", "t:oxket"]
        }
    };

    /* Hvilke klasser ligner hinanden? Lag 1 laegger gerne en af dem ind
       blandt molekylerne, saa gruppen skal ses, ikke gaettes. */
    D.LIGNER = {
        alkan: ["alken", "halogen"], alken: ["alkan", "alkyn"], alkyn: ["alken"], halogen: ["alkan", "alkohol"],
        alkohol: ["syre", "aldehyd", "amin"], aldehyd: ["keton", "syre"], keton: ["aldehyd", "ester"],
        syre: ["ester", "alkohol"], ester: ["syre", "keton"], amin: ["amid", "alkohol"], amid: ["amin", "ester"]
    };

    /* ----- Lag 2: Reaktionerne ---------------------------------------------
       To maader at spille paa (Niels 27. nov. 2026: "et aktivt valg, hvor
       man skal se hvor mange man kan klare paa 1 minut. (Det vil vaere
       highscoren)"):
         minut   60 sekunder; point = rigtige minus forkerte. Rekord og top 10.
         oev     ingen tid, tre liv, niveauer med fem spoergsmaal. Ingen rekord.
       Spoergsmaalstyperne:
         produkt      hvilket stof dannes?
         type         hvilken reaktionstype er det?
         reagens      hvad staar over pilen?
         udgangsstof  hvilket stof var udgangsstoffet? */
    var ALLE_KORT = ["br2", "h2", "hbr", "vand", "h2so4", "base", "mild", "kraftig", "kond"];
    D.LAG2 = {
        LIV: 3,
        PR_NIVEAU: 5,
        POINT: 100,             /* gange niveauet (oev) */
        SERIE_BONUS: 0.1,       /* pr. rigtigt svar i traek, hoejst MAKS_SERIE */
        MAKS_SERIE: 10,
        MINUT: { tid: 60, ventRigtig: 600, ventForkert: 1400,
                 spm: ["produkt", "produkt", "produkt", "type", "type", "reagens", "udgangsstof"], kort: ALLE_KORT, titel: "1 minut" },
        NIVEAUER: [
            { spm: ["produkt"], kort: ["h2", "vand", "hbr"], titel: "Addition" },
            { spm: ["produkt", "produkt", "type"], kort: ["mild", "kraftig"], titel: "Oxidation" },
            { spm: ["produkt", "type"], kort: ["h2so4", "base", "br2"], titel: "Elimination og substitution",
              uden: { kort: ["br2", "hbr", "h2"], titel: "Substitution og addition" } },
            { spm: ["produkt", "type"], kort: ["kond", "vand"], titel: "Kondensation og hydrolyse" },
            { spm: ["reagens", "produkt", "type"], kort: ALLE_KORT, titel: "Over pilen" },
            { spm: ["udgangsstof", "reagens", "produkt"], kort: ALLE_KORT, titel: "Baglæns" },
            { spm: ["produkt", "type", "reagens", "udgangsstof"], kort: ALLE_KORT, titel: "Det hele" }
        ]
    };

    /* Udgangsstoffer til lag 2 (navne fra MOLEKYLER), efter kortet. Kun
       stoffer, kortet reagerer med, og kun op til 5 C, saa tegningerne
       kan sammenlignes. */
    D.LAG2_STOFFER = {
        h2: ["ethen", "propen", "but-1-en", "but-2-en", "2-methylpropen", "pent-2-en", "hex-1-en", "2-methylbut-2-en",
             "3-methylbut-1-en"],
        vand: ["ethen", "propen", "but-1-en", "but-2-en", "2-methylpropen", "pent-1-en", "hex-3-en", "2-methylbut-2-en",
               "methyl(ethanoat)", "ethyl(ethanoat)", "methyl(propanoat)", "propyl(ethanoat)", "ethyl(propanoat)", "methyl(butanoat)",
               "ethyl(butanoat)", "propyl(methanoat)"],
        hbr: ["ethen", "propen", "but-1-en", "but-2-en", "2-methylpropen", "pent-2-en", "hex-3-en", "3-methylbut-1-en"],
        h2so4: ["ethanol", "propan-1-ol", "propan-2-ol", "butan-1-ol", "butan-2-ol", "2-methylpropan-2-ol", "pentan-3-ol",
                "pentan-1-ol", "3-methylbutan-1-ol", "2-methylbutan-2-ol"],
        base: ["bromethan", "1-brompropan", "2-brompropan", "1-brombutan", "2-brombutan", "2-brom-2-methylpropan",
               "1-brompentan", "3-brompentan", "1-brom-2-methylpropan", "2-chlorpropan"],
        br2: ["ethan", "propan", "butan", "2-methylpropan", "2,2-dimethylpropan"],
        mild: ["methanol", "ethanol", "propan-1-ol", "propan-2-ol", "butan-1-ol", "butan-2-ol", "2-methylpropan-1-ol",
               "2-methylpropan-2-ol", "pentan-3-ol", "pentan-1-ol", "pentan-2-ol", "3-methylbutan-1-ol", "2-methylbutan-2-ol",
               "ethanal", "propanal", "butanal", "propanon", "butanon"],
        kraftig: ["ethanol", "propan-1-ol", "propan-2-ol", "butan-1-ol", "butan-2-ol", "2-methylpropan-1-ol",
                  "2-methylpropan-2-ol", "pentan-1-ol", "3-methylbutan-1-ol", "pentan-2-ol", "propanal", "butanal",
                  "3-methylbutanal", "propanon", "pentan-3-on"],
        kond: ["ethansyre", "propansyre", "methansyre", "butansyre"]
    };
    /* Partnere til kondensationen i lag 2 */
    D.LAG2_PARTNERE = ["methanol", "ethanol", "propan-1-ol", "butan-1-ol", "ethylamin", "methylamin", "propylamin"];

    /* ----- Lag 3: Syntesen ------------------------------------------------
       Ti synteser pr. runde, én fra hver raekke. start er det, eleven
       har paa hylden fra begyndelsen; maal er stoffet, der skal laves. Den
       korteste rute (par) regnes af js/rute.js, og selvtesten tjekker, at
       den passer med par her. */
    D.LAG3 = {
        PR_TRIN: 300,           /* point pr. trin i den korteste rute */
        EKSTRA_TRIN: 100,       /* minus pr. trin ud over den korteste rute */
        SPILDT: 50,             /* minus pr. kort, der ikke gav en reaktion, og pr. fortrudt trin */
        HINT: [0.2, 0.4],       /* andel af vaerdien, de to hint koster */
        PERFEKT: 0.5,           /* bonus for den korteste rute uden fejl og hint */
        TIDSBONUS: 0.1,         /* hoejst, efter tiden (fuld ved 0 s, ingen ved TID_GRAENSE) */
        TID_GRAENSE: 120,
        /* Uden elimination (standard): den korteste rute uden kortene i ELIM_KORT */
        RUNDE: [
            [ /* to trin, fra en alken eller alkyn */
                { start: ["ethen"], maal: "ethanal", par: 2 },
                { start: ["but-2-en"], maal: "butanon", par: 2 },
                { start: ["propen"], maal: "propansyre", par: 2 },
                { start: ["propyn"], maal: "propan", par: 2 },
                { start: ["pent-1-en"], maal: "pentan-2-on", par: 2 }
            ],
            [ /* to trin, den rigtige isomer */
                { start: ["ethen"], maal: "ethansyre", par: 2 },
                { start: ["propen"], maal: "propanon", par: 2 },
                { start: ["2-methylpropen"], maal: "2-methylpropansyre", par: 2 },
                { start: ["ethyn"], maal: "bromethan", par: 2 },
                { start: ["but-1-en"], maal: "butanal", par: 2 }
            ],
            [ /* to trin, en ester */
                { start: ["ethanol"], maal: "ethyl(ethanoat)", par: 2 },
                { start: ["propan-1-ol"], maal: "propyl(propanoat)", par: 2 },
                { start: ["propanal", "methanol"], maal: "methyl(propanoat)", par: 2 },
                { start: ["ethanal", "propan-1-ol"], maal: "propyl(ethanoat)", par: 2 },
                { start: ["butan-1-ol", "methanol"], maal: "methyl(butanoat)", par: 2 }
            ],
            [ /* to trin, to stoffer */
                { start: ["ethen", "propansyre"], maal: "ethyl(propanoat)", par: 2 },
                { start: ["propen", "ethansyre"], maal: "propyl(ethanoat)", par: 2 },
                { start: ["ethanol", "ethylamin"], maal: "N-ethylethanamid", par: 2 },
                { start: ["propan-1-ol", "methylamin"], maal: "N-methylpropanamid", par: 2 },
                { start: ["ethen", "methansyre"], maal: "ethyl(methanoat)", par: 2 }
            ],
            [ /* to trin, esteren spaltes først */
                { start: ["ethyl(ethanoat)"], maal: "ethanal", par: 2 },
                { start: ["propyl(methanoat)"], maal: "propansyre", par: 2 },
                { start: ["ethyl(propanoat)", "methanol"], maal: "methyl(propanoat)", par: 2 },
                { start: ["butyl(ethanoat)"], maal: "butanal", par: 2 },
                { start: ["propyl(ethanoat)", "methanol"], maal: "methyl(ethanoat)", par: 2 }
            ],
            [ /* tre trin, fra en alkyn */
                { start: ["ethyn"], maal: "ethanal", par: 3 },
                { start: ["propyn"], maal: "propanon", par: 3 },
                { start: ["but-1-yn"], maal: "butansyre", par: 3 },
                { start: ["but-2-yn"], maal: "butanon", par: 3 },
                { start: ["ethyn"], maal: "ethansyre", par: 3 }
            ],
            [ /* tre trin, en ester eller et amid */
                { start: ["ethen"], maal: "ethyl(ethanoat)", par: 3 },
                { start: ["propen"], maal: "propyl(propanoat)", par: 3 },
                { start: ["propen", "methanol"], maal: "methyl(propanoat)", par: 3 },
                { start: ["ethen", "methylamin"], maal: "N-methylethanamid", par: 3 },
                { start: ["but-1-en", "methanol"], maal: "methyl(butanoat)", par: 3 }
            ],
            [ /* tre trin, fra én ester til en anden */
                { start: ["propyl(methanoat)"], maal: "propyl(propanoat)", par: 3 },
                { start: ["propyl(ethanoat)", "methanol"], maal: "methyl(propanoat)", par: 3 },
                { start: ["butyl(ethanoat)", "ethanol"], maal: "ethyl(butanoat)", par: 3 },
                { start: ["ethyl(methanoat)"], maal: "ethyl(ethanoat)", par: 3 },
                { start: ["propyl(methanoat)", "methylamin"], maal: "N-methylpropanamid", par: 3 }
            ],
            [ /* fire trin */
                { start: ["ethyn"], maal: "ethyl(ethanoat)", par: 4 },
                { start: ["propyn"], maal: "propyl(propanoat)", par: 4 },
                { start: ["propyn", "methanol"], maal: "methyl(propanoat)", par: 4 },
                { start: ["ethyn", "methylamin"], maal: "N-methylethanamid", par: 4 },
                { start: ["but-1-yn", "methanol"], maal: "methyl(butanoat)", par: 4 }
            ],
            [ /* fire trin, to stoffer */
                { start: ["propyn", "ethanol"], maal: "ethyl(propanoat)", par: 4 },
                { start: ["propyn", "ethylamin"], maal: "N-ethylpropanamid", par: 4 },
                { start: ["ethyn", "propan-1-ol"], maal: "propyl(ethanoat)", par: 4 },
                { start: ["but-1-yn", "ethanol"], maal: "ethyl(butanoat)", par: 4 },
                { start: ["ethyn", "ethylamin"], maal: "N-ethylethanamid", par: 4 }
            ]
        ],
        /* Med elimination (kortet Ekstra i panelet) */
        RUNDE_ELIM: [
            [ /* to trin */
                { start: ["but-2-en"], maal: "butanon", par: 2 },
                { start: ["propan-1-ol"], maal: "propan", par: 2 },
                { start: ["bromethan"], maal: "ethanol", par: 2 },
                { start: ["ethen"], maal: "ethanal", par: 2 },
                { start: ["propan-2-ol"], maal: "2-brompropan", par: 2 }
            ],
            [ /* to trin, med en faelde */
                { start: ["propen"], maal: "propansyre", par: 2 },
                { start: ["propan-1-ol"], maal: "propan-2-ol", par: 2 },
                { start: ["ethanol"], maal: "ethyl(ethanoat)", par: 2 },
                { start: ["ethanol", "ethylamin"], maal: "N-ethylethanamid", par: 2 },
                { start: ["ethyl(ethanoat)"], maal: "ethanal", par: 2 }
            ],
            [ /* to trin, esteren spaltes først */
                { start: ["ethyl(ethanoat)"], maal: "ethanal", par: 2 },
                { start: ["propyl(methanoat)"], maal: "propansyre", par: 2 },
                { start: ["ethyl(propanoat)", "methanol"], maal: "methyl(propanoat)", par: 2 },
                { start: ["butyl(ethanoat)"], maal: "butanal", par: 2 },
                { start: ["propyl(ethanoat)", "methanol"], maal: "methyl(ethanoat)", par: 2 }
            ],
            [ /* tre trin */
                { start: ["ethen"], maal: "ethyl(ethanoat)", par: 3 },
                { start: ["1-brompropan"], maal: "propanon", par: 3 },
                { start: ["propan-2-ol"], maal: "propanal", par: 3 },
                { start: ["butan-1-ol"], maal: "butanon", par: 3 },
                { start: ["2-methylpropan-2-ol"], maal: "2-methylpropanal", par: 3 }
            ],
            [ /* tre trin, to stoffer */
                { start: ["propen", "methanol"], maal: "methyl(propanoat)", par: 3 },
                { start: ["ethan"], maal: "ethanol", par: 3 },
                { start: ["propen"], maal: "propyl(propanoat)", par: 3 },
                { start: ["ethen", "methylamin"], maal: "N-methylethanamid", par: 3 },
                { start: ["2-brombutan"], maal: "butanal", par: 3 }
            ],
            [ /* tre trin, fra én ester til en anden */
                { start: ["propyl(methanoat)"], maal: "propyl(propanoat)", par: 3 },
                { start: ["propyl(ethanoat)", "methanol"], maal: "methyl(propanoat)", par: 3 },
                { start: ["butyl(ethanoat)", "ethanol"], maal: "ethyl(butanoat)", par: 3 },
                { start: ["ethyl(methanoat)"], maal: "ethyl(ethanoat)", par: 3 },
                { start: ["propyl(methanoat)", "methylamin"], maal: "N-methylpropanamid", par: 3 }
            ],
            [ /* fire trin */
                { start: ["propan"], maal: "propanon", par: 4 },
                { start: ["ethan"], maal: "ethansyre", par: 4 },
                { start: ["butan-2-ol", "ethanol"], maal: "ethyl(butanoat)", par: 4 },
                { start: ["1-brompropan", "methanol"], maal: "methyl(propanoat)", par: 4 },
                { start: ["butan"], maal: "butanon", par: 4 }
            ],
            [ /* fire trin, flyt gruppen */
                { start: ["propan-2-ol", "methanol"], maal: "methyl(propanoat)", par: 4 },
                { start: ["propan-2-ol"], maal: "propyl(propanoat)", par: 4 },
                { start: ["butan-2-ol", "methylamin"], maal: "N-methylbutanamid", par: 4 },
                { start: ["2-brompropan"], maal: "propyl(propanoat)", par: 4 },
                { start: ["2-brombutan", "ethanol"], maal: "ethyl(butanoat)", par: 4 }
            ],
            [ /* fire trin */
                { start: ["ethyn"], maal: "ethyl(ethanoat)", par: 4 },
                { start: ["propyn"], maal: "propyl(propanoat)", par: 4 },
                { start: ["propyn", "methanol"], maal: "methyl(propanoat)", par: 4 },
                { start: ["ethyn", "methylamin"], maal: "N-methylethanamid", par: 4 },
                { start: ["but-1-yn", "methanol"], maal: "methyl(butanoat)", par: 4 }
            ],
            [ /* fem trin */
                { start: ["ethan"], maal: "ethyl(ethanoat)", par: 5 },
                { start: ["propan"], maal: "propyl(propanoat)", par: 5 },
                { start: ["propan", "ethylamin"], maal: "N-ethylpropanamid", par: 5 },
                { start: ["propan", "methanol"], maal: "methyl(propanoat)", par: 5 },
                { start: ["butan", "methanol"], maal: "methyl(butanoat)", par: 5 }
            ]
        ]
    };

    /* Stoffer, der kan bruges i lag 3, men ikke er i MOLEKYLER (maalene) */
    D.EKSTRA = [];

    /* ----- Toplisterne ----------------------------------------------------
       Det faelles script til spillene (samme adresse som Organiske grupper
       C og samlebaandet i sc2.3). Listen vises foerst, naar scriptet kender
       spillet. Linjerne, scriptet skal have, staar i README. */
    D.TOPLISTE = {
        adresse: "https://script.google.com/macros/s/AKfycbz7CVe8KVRM-EB3oaiRYC8ezwq3th65d-eJ4NHq_J5L3eyO1mN8mRi04AhjqnAkCAXr/exec",
        spil: { 1: "syntese1", 2: "syntese2", 3: "syntese3" }
    };

    D.LAG = {
        1: { navn: "Grupperne", kort: "Slå molekylerne med den rigtige gruppe eller egenskab." },
        2: { navn: "Reaktionerne", kort: "Så mange rigtige som muligt på 1 minut." },
        3: { navn: "Syntesen", kort: "Find den korteste vej fra udgangsstof til produkt." }
    };
}());
