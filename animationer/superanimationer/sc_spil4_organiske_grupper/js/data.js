/* =====================================================================
   data.js - stofklasserne, molekylerne, balancen og teksterne

   Alt, der kan rettes uden at roere koden, staar her. To udgaver:
   "c" (index.html, Kemi C) og "b" (index.html#b, Kemi B). De deler
   stofklasserne og teksterne, men har hver deres molekyler, niveauer og
   fart, ligesom de to gamle spil.

   Molekylerne skrives som SMILES og tegnes af molekylemotoren
   (../../molekylemotor/). Selvtesten tjekker, at motoren giver det navn
   og den stofklasse, der staar her.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Stofklasserne ---------------------------------------------------
       navn        spandens og panelets navn
       flertal     til "Ny stofklasse" og panelet
       art         en eller et (en alkan, et aldehyd)
       tegn        kendetegnet i kort form (panelet og kortet ved en ny klasse)
       kendetegn   én linje, der siger, hvordan klassen kendes
       motor       stofklassen, som molekylemotoren kalder den (selvtesten)
       farve       spanden og fremhaevningen af gruppen */
    D.KLASSER = {
        alkan: { navn: "Alkan", flertal: "Alkaner", art: "en", tegn: "C–C", motor: "alkan",
            kendetegn: "Kun enkeltbindinger og ingen ring." },
        alken: { navn: "Alken", flertal: "Alkener", art: "en", tegn: "C=C", motor: "alken",
            kendetegn: "To streger mellem to C er en dobbeltbinding." },
        alkyn: { navn: "Alkyn", flertal: "Alkyner", art: "en", tegn: "C≡C", motor: "alkyn",
            kendetegn: "Tre streger mellem to C er en tripelbinding." },
        cycloalkan: { navn: "Cycloalkan", flertal: "Cycloalkaner", art: "en", tegn: "ring", motor: "cycloalkan",
            kendetegn: "En ring med kun enkeltbindinger." },
        aromat: { navn: "Aromat", flertal: "Aromater", art: "en", tegn: "benzenring", motor: "aromatisk",
            kendetegn: "Seks C i en ring med skiftevis dobbelt- og enkeltbindinger." },
        alkohol: { navn: "Alkohol", flertal: "Alkoholer", art: "en", tegn: "–OH", motor: "alkohol",
            kendetegn: "OH på et C, der ikke har =O." },
        syre: { navn: "Carboxylsyre", flertal: "Carboxylsyrer", art: "en", tegn: "–COOH", motor: "carboxylsyre",
            kendetegn: "Et C med både =O og OH er en carboxylgruppe, COOH." },
        amin: { navn: "Amin", flertal: "Aminer", art: "en", tegn: "–NH₂", motor: "amin",
            kendetegn: "NH₂ på et C." },
        aldehyd: { navn: "Aldehyd", flertal: "Aldehyder", art: "et", tegn: "–CHO", motor: "aldehyd",
            kendetegn: "C=O for enden af kæden." },
        keton: { navn: "Keton", flertal: "Ketoner", art: "en", tegn: "C=O i kæden", motor: "keton",
            kendetegn: "C=O inde i kæden, med C på begge sider." },
        ester: { navn: "Ester", flertal: "Estre", art: "en", tegn: "–COO–", motor: "ester",
            kendetegn: "C=O med et O ved siden af inde i kæden." }
    };

    /* ----- Den typiske forveksling ------------------------------------------
       "rigtig>valgt": linjen, der siger, hvad der skiller dem. Mangler
       parret, bruges den rigtige klasses kendetegn. */
    D.FORVEKSLING = {
        "alken>alkan": "Se efter to streger. Én dobbeltbinding gør det til en alken.",
        "alkyn>alkan": "Se efter tre streger. Én tripelbinding gør det til en alkyn.",
        "alkan>alken": "Alle streger er enkle. Så er det en alkan.",
        "alkan>alkyn": "Alle streger er enkle. Så er det en alkan.",
        "alkyn>alken": "Tre streger, ikke to. Det er en tripelbinding.",
        "alken>alkyn": "To streger, ikke tre. Det er en dobbeltbinding.",
        "aromat>alken": "Tre dobbeltbindinger skiftevis i en seksring er en benzenring.",
        "aromat>cycloalkan": "Ringen har tre dobbeltbindinger. Det er en benzenring.",
        "cycloalkan>aromat": "Ringen har kun enkeltbindinger. Så er det en cycloalkan.",
        "cycloalkan>alkan": "Kæden lukker sig til en ring.",
        "alkan>cycloalkan": "Kæden har to ender. Den er ikke en ring.",
        "syre>alkohol": "OH sidder på et C med =O. Sammen er de COOH.",
        "alkohol>syre": "Der er intet =O på C'et med OH. Så er det en alkohol.",
        "aldehyd>keton": "C=O sidder for enden af kæden. Så er det et aldehyd.",
        "keton>aldehyd": "C=O sidder inde i kæden. Så er det en keton.",
        "ester>keton": "Der er et O inde i kæden lige ved siden af C=O.",
        "ester>aldehyd": "Der er et O inde i kæden lige ved siden af C=O.",
        "ester>syre": "O'et ved C=O har et C på den anden side, ikke et H.",
        "syre>ester": "O'et ved C=O har et H: OH. Så er det COOH.",
        "keton>ester": "Der er intet O inde i kæden ved siden af C=O.",
        "aldehyd>ester": "Der er intet O inde i kæden ved siden af C=O.",
        "aldehyd>syre": "Der er intet OH ved C=O.",
        "keton>syre": "Der er intet OH ved C=O.",
        "syre>aldehyd": "Der sidder også et OH på C'et med =O.",
        "syre>keton": "Der sidder også et OH på C'et med =O.",
        "amin>alkohol": "Der står N, ikke O.",
        "alkohol>amin": "Der står O, ikke N.",
        "alkohol>alkan": "Se efter OH. Det gør det til en alkohol.",
        "amin>alkan": "Se efter NH₂. Det gør det til en amin.",
        "aromat>alkan": "Seksringen med tre dobbeltbindinger er en benzenring."
    };

    /* ----- Molekylerne -----------------------------------------------------
       [klasse, navn, SMILES, note]. navn er det navn, molekylemotoren
       giver (selvtesten tjekker det). note er et trivialnavn i parentes.
       C: de 16 fra den gamle c_spil_organiske_grupper.html plus nogle
       stykker, saa hver klasse har fem. B: de 39 fra den gamle
       b_spil_organiske_grupper.html plus pentan-3-on. */
    var C_MOL = [
        ["alkan", "propan", "CCC"], ["alkan", "butan", "CCCC"], ["alkan", "pentan", "CCCCC"],
        ["alkan", "hexan", "CCCCCC"], ["alkan", "2-methylpropan", "CC(C)C"],
        ["alken", "propen", "C=CC"], ["alken", "but-1-en", "C=CCC"], ["alken", "but-2-en", "CC=CC"],
        ["alken", "pent-2-en", "CC=CCC"], ["alken", "2-methylpropen", "C=C(C)C"],
        ["alkyn", "propyn", "C#CC"], ["alkyn", "but-1-yn", "C#CCC"], ["alkyn", "but-2-yn", "CC#CC"],
        ["alkyn", "pent-1-yn", "C#CCCC"], ["alkyn", "pent-2-yn", "CC#CCC"],
        ["cycloalkan", "cyclopropan", "C1CC1"], ["cycloalkan", "cyclobutan", "C1CCC1"], ["cycloalkan", "cyclopentan", "C1CCCC1"],
        ["cycloalkan", "cyclohexan", "C1CCCCC1"], ["cycloalkan", "methylcyclohexan", "CC1CCCCC1"],
        ["aromat", "benzen", "c1ccccc1"], ["aromat", "methylbenzen", "Cc1ccccc1", "toluen"], ["aromat", "ethylbenzen", "CCc1ccccc1"],
        ["aromat", "propylbenzen", "CCCc1ccccc1"], ["aromat", "1,4-dimethylbenzen", "Cc1ccc(C)cc1"],
        ["alkohol", "ethanol", "CCO"], ["alkohol", "propan-1-ol", "CCCO"], ["alkohol", "propan-2-ol", "CC(O)C"],
        ["alkohol", "butan-1-ol", "CCCCO"], ["alkohol", "butan-2-ol", "CCC(C)O"],
        ["syre", "ethansyre", "CC(=O)O", "eddikesyre"], ["syre", "propansyre", "CCC(=O)O"], ["syre", "butansyre", "CCCC(=O)O", "smørsyre"],
        ["syre", "pentansyre", "CCCCC(=O)O"], ["syre", "hexansyre", "CCCCCC(=O)O"]
    ];
    var B_MOL = [
        ["alkan", "propan", "CCC"], ["alkan", "butan", "CCCC"], ["alkan", "pentan", "CCCCC"],
        ["alkan", "heptan", "CCCCCCC"], ["alkan", "decan", "CCCCCCCCCC"],
        ["alkohol", "ethanol", "CCO"], ["alkohol", "propan-1-ol", "CCCO"], ["alkohol", "butan-2-ol", "CCC(C)O"],
        ["alkohol", "hexan-1-ol", "CCCCCCO"], ["alkohol", "decan-1-ol", "CCCCCCCCCCO"],
        ["syre", "ethansyre", "CC(=O)O", "eddikesyre"], ["syre", "propansyre", "CCC(=O)O"], ["syre", "butansyre", "CCCC(=O)O", "smørsyre"],
        ["syre", "heptansyre", "CCCCCCC(=O)O"], ["syre", "decansyre", "CCCCCCCCCC(=O)O"],
        ["aromat", "benzen", "c1ccccc1"], ["aromat", "methylbenzen", "Cc1ccccc1", "toluen"], ["aromat", "ethylbenzen", "CCc1ccccc1"],
        ["aromat", "propylbenzen", "CCCc1ccccc1"], ["aromat", "butylbenzen", "CCCCc1ccccc1"],
        ["amin", "ethylamin", "CCN"], ["amin", "propylamin", "CCCN"], ["amin", "butylamin", "CCCCN"],
        ["amin", "hexylamin", "CCCCCCN"], ["amin", "decylamin", "CCCCCCCCCCN"],
        ["keton", "propanon", "CC(=O)C", "acetone"], ["keton", "butanon", "CCC(=O)C"], ["keton", "pentan-3-on", "CCC(=O)CC"],
        ["keton", "hexan-2-on", "CCCCC(=O)C"], ["keton", "decan-2-on", "CCCCCCCCC(=O)C"],
        ["aldehyd", "ethanal", "CC=O", "acetaldehyd"], ["aldehyd", "propanal", "CCC=O"], ["aldehyd", "pentanal", "CCCCC=O"],
        ["aldehyd", "octanal", "CCCCCCCC=O"], ["aldehyd", "decanal", "CCCCCCCCCC=O"],
        ["ester", "methyl(ethanoat)", "CC(=O)OC"], ["ester", "ethyl(ethanoat)", "CC(=O)OCC", "ethyl(acetat)"], ["ester", "propyl(ethanoat)", "CC(=O)OCCC"],
        ["ester", "butyl(propanoat)", "CCC(=O)OCCCC"], ["ester", "pentyl(pentanoat)", "CCCCC(=O)OCCCCC"]
    ];

    /* ----- De to udgaver ------------------------------------------------------
       Pr. niveau: graense (point, hvor niveauet naas), fart (faldfarten er
       grundfarten, 70 enheder pr. s, gange fart) og nyt (ms mellem
       molekylerne). 100 point pr. rigtigt molekyle; ingen indbygget pause
       mellem niveauerne. Med ny: stofklasser, der kommer til (kortet med
       "Ny stofklasse" og skaermen ryddes). Uden ny: turboniveauer, hvor
       tempoet stiger. Er spandene andre end paa niveauet foer (C), ryddes
       skaermen ogsaa (elevfeedback 30. nov. 2026).
       Graenserne, spandene og niveau 1, 2 og 10 er de gamle spils tal. Paa
       niveau 3 til 9 er tempoet sat ned (4. okt. 2026): det stiger naesten
       ikke, mens de nye stofklasser kommer (niveau 3 til 5), lidt paa niveau
       6 og 7 og foerst derefter op til det gamle sluttempo. De gamle tal var
       fart C 1,44 1,3 1,4 1,55 1,70 1,85 2,00 og B 1,2 1,3 1,4 1,55 1,70
       1,85 2,00, og nyt 1760 1540 1320 1100 880 660 600 (2200 minus 220 pr.
       niveau, mindst 600).
       Skaermen er 900 enheder hoej som den gamle paa en stor skaerm, saa
       faldtiden er den samme paa alle skaerme. */
    D.UDGAVER = {
        c: {
            id: "c", navn: "Kemi C", titel: "Organiske grupper",
            klasser: ["alkan", "alken", "alkyn", "cycloalkan", "aromat", "alkohol", "syre"],
            molekyler: C_MOL,
            turboPrTryk: 0.35,
            niveauer: [
                { graense: 0, fart: 1.32, nyt: 2200, typer: ["alkan", "alken"] },
                { graense: 1000, fart: 1.32, nyt: 1980, typer: ["alkan", "alken", "alkyn"], ny: ["alkyn"] },
                { graense: 2500, fart: 1.32, nyt: 1900, typer: ["alken", "alkyn", "cycloalkan"], ny: ["cycloalkan"] },
                { graense: 4500, fart: 1.3, nyt: 1850, typer: ["alkyn", "cycloalkan", "aromat"], ny: ["aromat"] },
                { graense: 7000, fart: 1.35, nyt: 1800, typer: ["cycloalkan", "aromat", "alkohol", "syre"], ny: ["alkohol", "syre"] },
                { graense: 10000, fart: 1.45, nyt: 1600, typer: ["alken", "alkyn", "cycloalkan", "aromat", "syre"] },
                { graense: 13500, fart: 1.60, nyt: 1350, typer: ["alkan", "alkyn", "cycloalkan", "alkohol", "syre"] },
                { graense: 17500, fart: 1.80, nyt: 1050, typer: ["alken", "cycloalkan", "aromat", "alkohol", "syre"] },
                { graense: 22000, fart: 2.00, nyt: 800, typer: ["alkan", "alken", "alkyn", "aromat", "syre"] },
                { graense: 27000, fart: 2.15, nyt: 600, typer: ["cycloalkan", "aromat", "alkohol", "syre", "alken"] }
            ],
            intro: [
                { tekst: "I dette spil sorterer du organiske molekyler efter stofklasse. Molekylerne falder ned over skærmen, og du trækker hvert molekyle ned i spanden med den rigtige stofklasse, før det når bunden.",
                  sel: "#spand-omraade" },
                { tekst: "Stofklassen afgøres af bindingerne, ringene og grupperne i molekylet. To streger mellem to carbonatomer er en dobbeltbinding, og tre streger er en tripelbinding. Kortet Stofklasser viser, hvilke stofklasser du har mødt, og på hvilket niveau de næste kommer.",
                  sel: "#klassekort" },
                { tekst: "Den forkerte spand koster et liv, og efter tre forkerte er spillet slut. Fra niveau 2 falder der også hjælpere, og knappen Regler forklarer, hvad de gør. Knappen Stofklasserne viser et eksempel på hver stofklasse.",
                  sel: ["#regelknap", "#teoriknap"] }
            ]
        },
        b: {
            id: "b", navn: "Kemi B", titel: "Organiske grupper",
            klasser: ["alkan", "alkohol", "syre", "aromat", "amin", "keton", "aldehyd", "ester"],
            molekyler: B_MOL,
            turboPrTryk: 0.25,
            niveauer: [
                { graense: 0, fart: 1.1, nyt: 2200, typer: ["alkan", "alkohol", "syre"] },
                { graense: 1000, fart: 1.1, nyt: 1980, typer: ["alkan", "alkohol", "syre", "aromat"], ny: ["aromat"] },
                { graense: 2500, fart: 1.15, nyt: 1900, typer: ["alkohol", "syre", "aromat", "amin"], ny: ["amin"] },
                { graense: 4500, fart: 1.2, nyt: 1850, typer: ["syre", "amin", "keton", "aldehyd"], ny: ["aldehyd", "keton"] },
                { graense: 7000, fart: 1.25, nyt: 1800, typer: ["keton", "aldehyd", "ester", "amin", "aromat"], ny: ["ester"] },
                { graense: 10000, fart: 1.35, nyt: 1600, typer: ["keton", "aldehyd", "ester", "amin", "aromat"] },
                { graense: 13500, fart: 1.50, nyt: 1350, typer: ["keton", "aldehyd", "ester", "amin", "aromat"] },
                { graense: 17500, fart: 1.75, nyt: 1050, typer: ["keton", "aldehyd", "ester", "amin", "aromat"] },
                { graense: 22000, fart: 2.00, nyt: 800, typer: ["keton", "aldehyd", "ester", "amin", "aromat"] },
                { graense: 27000, fart: 2.15, nyt: 600, typer: ["keton", "aldehyd", "ester", "amin", "aromat"] }
            ],
            intro: [
                { tekst: "I dette spil sorterer du organiske molekyler efter stofklasse. Molekylerne falder ned over skærmen, og du trækker hvert molekyle ned i spanden med den rigtige stofklasse, før det når bunden.",
                  sel: "#spand-omraade" },
                { tekst: "Stofklassen afgøres af den funktionelle gruppe i molekylet, for eksempel OH, COOH, NH₂ eller C=O. Kortet Stofklasser viser, hvilke stofklasser du har mødt, og på hvilket niveau de næste kommer.",
                  sel: "#klassekort" },
                { tekst: "Den forkerte spand koster et liv, og efter tre forkerte er spillet slut. Fra niveau 2 falder der også hjælpere, og knappen Regler forklarer, hvad de gør. Knappen Stofklasserne viser et eksempel på hver stofklasse.",
                  sel: ["#regelknap", "#teoriknap"] },
                { tekst: "I Kemi B kommer dit resultat på en fælles top 10 for hele skolen. Du skriver dit navn i feltet på kortet midt på skærmen, før du starter spillet.",
                  sel: "#mk-navn" }
            ]
        }
    };
    D.STANDARD = "c";

    /* Spandenes farver. C og B har hver deres, som i de gamle spil; aldehyd
       er skiftet fra lyserød til turkis, saa den ikke ligner keton. */
    D.FARVER = {
        c: { alkan: "#2ecc71", alken: "#f1c40f", alkyn: "#e74c3c", cycloalkan: "#1abc9c", aromat: "#9b59b6", alkohol: "#3498db", syre: "#e67e22" },
        b: { alkan: "#2ecc71", alkohol: "#3498db", syre: "#e67e22", aromat: "#9b59b6", amin: "#f1c40f", ester: "#e84393", keton: "#d63031", aldehyd: "#22c1c3" }
    };
    D.ATOMFARVE = { O: "#ff8a80", N: "#82b4ff" };

    /* ----- Balancen (de gamle spils tal; tempoet pr. niveau staar i niveauerne) -- */
    D.HOEJDE = 900;           /* scenens hoejde i enheder */
    D.MIN_HOEJDE = 640;       /* paa et lavt laerred; faldet skaleres med, saa tiden er den samme */
    D.MIN_BREDDE = 420;
    D.GRUNDFART = 70;         /* enheder pr. s paa fart 1 */
    D.NYT_START = 1000;       /* ms ekstra lige efter et nyt niveau (glider ud) */
    D.POINT = 100;            /* pr. rigtigt molekyle, hele spillet */
    D.LIV = 3;
    D.LIV_PAUSE = 3;          /* s, spillet staar stille efter et forkert molekyle */
    D.SPAND_HOEJDE = 120;
    D.GREB = 60;              /* enheder: saa taet paa midten kan et molekyle gribes */
    D.HINT_TID = 6;           /* s: hjaelpelinjen i starten af et nyt niveau (ikke niveau 1 og ikke turbo) */
    D.MESTER = 14000;         /* point: Stofgruppemester (escaperoommets segl 4) */
    D.UENDELIG_TRIN = 1000;   /* efter 14.000: 10 % flere molekyler pr. 1000 point */
    D.PAUSER = 1;             /* pauser ved start */

    D.TURBO = { tid: 15, maks: 5 };
    D.TURBO_BESKED = ["Turboboost i 15 sekunder!", "Ekstraboost!", "Crazy!", "Spænd sikkerhedsselen!", "Du er ikke rask!"];

    /* Hjaelperne: sjaeldne ting, der klikkes paa (ikke trækkes i en spand).
       Ingen paa niveau 1. Kun én ad gangen. */
    D.HJAELP = {
        foerste: 20,       /* s foer den foerste */
        min: 25, maks: 45, /* s mellem dem */
        inhibitorTid: 7,   /* s */
        inhibitorFart: 0.3,
        fald: 55,          /* enheder pr. s, uanset niveau */
        enzymPoint: 0.5    /* katalysatoren giver halve point pr. molekyle */
    };

    /* Paaskeaegget: en kop kaffe falder én gang pr. spil, sjaeldent, fra niveau 3 */
    D.KAFFE = { fra: 2, chance: 1 / 90 };

    /* ----- Kemichael ---------------------------------------------------------
       Praesentationen staar i D.UDGAVER[..].intro: trin med to til fire hele
       saetninger i Kemibogens sprog (brugerens regler 4. nov. 2026). sel er
       det, han peger paa, og som faar en gul ramme, der blinker.
       Han kommer kun af sig selv, naar spillet er slut med en ny rekord,
       eller naar eleven er blevet Stofgruppemester: én replik. */
    D.SLUT = {
        rekord: ["Du har sat ny rekord, og jeg skriver den ned med blyant.", "Du har sat ny rekord. Spandene er imponerede, men jeg er rolig."],
        mester: ["Du er nu Stofgruppemester, og det står i protokollen.", "Du er nu Stofgruppemester. Jeg har ikke flere spande."]
    };

    /* ----- Linjen under scenen --------------------------------------------------
       {x} erstattes af spillet. */
    D.BESKED = {
        klar: "Tryk Start spil eller Enter.",
        start: "Træk molekylet ned i den rigtige spand.",
        rigtig: "{Navn} er {art} {klasse}.",
        forkert: "{Navn} er {art} {klasse}, ikke {art2} {klasse2}.",
        naaede: "{Navn} nåede ikke frem. Det er {art} {klasse}.",
        pause: "Pause. Enter fortsætter.",
        slut: "Spillet er slut. Enter starter et nyt.",
        turbo: "Turbo. Molekylerne falder hurtigere.",
        niveau: "Niveau {n}. Hastigheden er øget.",
        niveauSpande: "Niveau {n}. Nye spande og højere hastighed.",
        nyKlasse: "Ny stofklasse: {klasser}.",
        enzym: "Katalysatoren gav {p} point for {n} molekyler.",
        inhibitor: "Inhibitoren bremser alt i {s} sekunder.",
        inhibitorVaek: "Inhibitoren er fjernet.",
        livFaaet: "+1 liv. Du har {n}.",
        ingenPause: "Ingen pauser tilbage.",
        hjaelpNy: {
            enzym: "Klik på katalysatoren. Den giver halve point for alle molekyler på skærmen.",
            inhibitor: "Klik på inhibitoren. Den bremser alt i 7 sekunder.",
            liv: "Klik på +1 liv. Så får du et liv tilbage."
        },
        kaffeKlik: "Kemichaels kaffe. Han savner den ikke endnu.",
        kaffeSpand: "Kaffe er ikke en stofklasse.",
        mester: "Stofgruppemester."
    };

    D.PAUSE_TEKST = "Du har 1 pause pr. spil.";

    NK.Data = D;
}());
