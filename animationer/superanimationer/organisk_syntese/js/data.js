/* =====================================================================
   data.js - stofferne, duftene, ordrerne og kunderne

   Kemien er regler i js/kemi.js, ikke en liste af opskrifter: enhver
   carboxylsyre og enhver alkohol giver en ester, og en alkohol kan
   oxideres. Her staar kun det, reglerne ikke kan regne ud: hvad der
   butikken foerer, hvad det koster, hvordan det lugter, og hvad
   kunderne vil have.

   Navnene er de navne, molekylemotoren (../../molekylemotor/) giver.
   Selvtesten tjekker, at hvert stof faar sit navn af motoren.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    /* ----- Stofferne ------------------------------------------------------
       hylde: true  kan koebes i butikken (raavarer)
       pris         kr. pr. portion
       formel       som paa flasken (den gamle animations skrivemaade)
       De andre stoffer kan kun laves: syrerne ved oxidation af en primaer
       alkohol og propanon af propan-2-ol. Estrene laves af reglerne og
       staar ikke her. */
    var STOFFER = [
        { id: "methanol",   navn: "methanol",    formel: "CH₃OH",       smiles: "OC",          hylde: true, pris: 15 },
        { id: "ethanol",    navn: "ethanol",     formel: "C₂H₅OH",      smiles: "OCC",         hylde: true, pris: 25 },
        { id: "propan1ol",  navn: "propan-1-ol", formel: "C₃H₇OH",      smiles: "OCCC",        hylde: true, pris: 40 },
        { id: "propan2ol",  navn: "propan-2-ol", formel: "CH₃CH(OH)CH₃", smiles: "CC(O)C",     hylde: true, pris: 20 },
        { id: "butan1ol",   navn: "butan-1-ol",  formel: "C₄H₉OH",      smiles: "OCCCC",       hylde: true, pris: 60 },
        { id: "pentan1ol",  navn: "pentan-1-ol", formel: "C₅H₁₁OH",     smiles: "OCCCCC",      hylde: true, pris: 80 },
        { id: "octan1ol",   navn: "octan-1-ol",  formel: "C₈H₁₇OH",     smiles: "OCCCCCCCC",   hylde: true, pris: 90 },

        { id: "methansyre", navn: "methansyre",  formel: "HCOOH",       smiles: "O=CO",        hylde: true, pris: 35 },
        { id: "ethansyre",  navn: "ethansyre",   formel: "CH₃COOH",     smiles: "CC(=O)O",     hylde: true, pris: 30 },
        { id: "salicylsyre", navn: "salicylsyre", motornavn: "2-hydroxybenzoesyre", formel: "C₆H₄(OH)COOH",
          smiles: "Oc1ccccc1C(=O)O", hylde: true, pris: 150 },

        { id: "permanganat", navn: "kaliumpermanganat", formel: "KMnO₄", ox: true, hylde: true, pris: 45 },

        /* Kan kun laves */
        { id: "propansyre", navn: "propansyre",  formel: "C₂H₅COOH",    smiles: "CCC(=O)O" },
        { id: "butansyre",  navn: "butansyre",   formel: "C₃H₇COOH",    smiles: "CCCC(=O)O" },
        { id: "pentansyre", navn: "pentansyre",  formel: "C₄H₉COOH",    smiles: "CCCCC(=O)O" },
        { id: "octansyre",  navn: "octansyre",   formel: "C₇H₁₅COOH",   smiles: "CCCCCCCC(=O)O" },
        { id: "propanon",   navn: "propanon",    formel: "CH₃COCH₃",    smiles: "CC(C)=O" },
        { id: "diethylether", navn: "diethylether", formel: "C₂H₅OC₂H₅", smiles: "CCOCC" }
    ];

    /* ----- Dufte og vaerdi ---------------------------------------------------
       Noeglen er motorens navn. vaerdi er den pris, en kunde betaler (de gamle tal, hvor de fandtes). Duftene er de kendte fra
       lærebøgerne; en ester uden duft her "dufter af frugt". */
    var DUFTE = {
        "methyl(ethanoat)":          { duft: "lim", vaerdi: 120 },
        "ethyl(ethanoat)":           { duft: "neglelakfjerner", vaerdi: 180 },
        "propyl(ethanoat)":          { duft: "pære", vaerdi: 250 },
        "pentyl(ethanoat)":          { duft: "banan", vaerdi: 400 },
        "octyl(ethanoat)":           { duft: "appelsin", vaerdi: 420 },
        "ethyl(methanoat)":          { duft: "rom", vaerdi: 220 },
        "methyl(butanoat)":          { duft: "æble", vaerdi: 380 },
        "ethyl(butanoat)":           { duft: "ananas", vaerdi: 450 },
        "pentyl(butanoat)":          { duft: "abrikos", vaerdi: 500 },
        "pentyl(pentanoat)":         { duft: "grønt æble", vaerdi: 520 },
        "methyl(2-hydroxybenzoat)": { duft: "vintergrøn", vaerdi: 650, trivial: "methyl(salicylat)" },
        "2-(acetyloxy)benzoesyre": { duft: "svagt af eddike", vaerdi: 800, trivial: "acetylsalicylsyre", medicin: true },
        "propanon":                { duft: "neglelakfjerner", vaerdi: 90, trivial: "acetone" },
        "methansyre":              { duft: "myrer" },
        "ethansyre":               { duft: "eddike" },
        "propansyre":              { duft: "sved" },
        "butansyre":               { duft: "opkast" },
        "pentansyre":              { duft: "sure sokker" },
        "octansyre":               { duft: "ged" },
        "diethylether":            { duft: "sødt og bedøvende" }
    };

    /* ----- Kunderne ------------------------------------------------------------ */
    var KUNDER = {
        neglesalon: { navn: "Neglesalonen" },
        slik:       { navn: "Slikfabrikken" },
        bager:      { navn: "Bageriet" },
        juice:      { navn: "Juicebaren" },
        parfume:    { navn: "Parfumeriet" },
        fysio:      { navn: "Fysioterapeuten" },
        apotek:     { navn: "Apoteket" },
        lim:        { navn: "Limfabrikken" }
    };

    /* Hvad kunden skal bruge stoffet til: én kort saetning i ordren */
    var BRUG = {
        "ethyl(ethanoat)": "til neglelakfjerner",
        "propyl(ethanoat)": "til pærebolsjer",
        "pentyl(ethanoat)": "til skumbananer",
        "ethyl(methanoat)": "til romkugler",
        "ethyl(butanoat)": "til ananasjuice",
        "propanon": "til neglelakfjerner",
        "pentyl(butanoat)": "til abrikosvingummi",
        "pentyl(pentanoat)": "til en parfume med grønt æble",
        "methyl(2-hydroxybenzoat)": "til en kølende muskelsalve",
        "2-(acetyloxy)benzoesyre": "til hovedpinepiller",
        "octyl(ethanoat)": "til appelsinkage",
        "methyl(butanoat)": "til æblemost",
        "methyl(ethanoat)": "til hurtigtørrende lim",
        /* En kunde, der bruger stoffet til noget andet */
        "lim ethyl(ethanoat)": "til lim til modelfly",
        "bager pentyl(ethanoat)": "til banankage"
    };

    /* ----- Fabrikken ------------------------------------------------------------
       Et taktisk spil uden ure (Niels 27. dec. 2026): hver uge er sin egen
       opgave, og det gaelder om at vaelge de ordrer og det udstyr, der
       giver det stoerste overskud. js/plan.js regner det bedst mulige ud.

       uger        de seks foerste uger fra let til svaer: ordrerne med
                   priser, hvor mange gange kolben kan koere, det udstyr,
                   der kan lejes, og det nye, kortet forklarer. raad vises,
                   naar eleven beder om det i resultatet. Derefter laver
                   plan.js uger ud fra listen tilfaeldige.
       udstyr      lejes for én uge; hver uge har sin egen leje, og der er
                   plads til ét stykke
       titler      efter antal stjerner i alt (hoejst tre pr. uge) */
    var FABRIK = {
        rabatPct: 20,
        esterPct: 25,
        enStjerne: 0.6,
        toStjerner: 0.9,
        uger: [
            { koersler: 3, udstyr: {}, nyt: "",
              ordrer: [
                { kunde: "lim", maal: "methyl(ethanoat)", pris: 120 },
                { kunde: "neglesalon", maal: "ethyl(ethanoat)", pris: 180 },
                { kunde: "bager", maal: "ethyl(methanoat)", pris: 220 },
                { kunde: "slik", maal: "propyl(ethanoat)", pris: 250 }
              ],
              raad: "Der er fire ordrer og tre kørsler. Træk prisen på råvarerne fra det, kunden betaler, og drop den ordre, der giver mindst." },
            { koersler: 3, udstyr: {}, nyt: "Kolben har plads til to portioner i samme kørsel.",
              ordrer: [
                { kunde: "neglesalon", maal: "ethyl(ethanoat)", pris: 180 },
                { kunde: "bager", maal: "ethyl(methanoat)", pris: 220 },
                { kunde: "slik", maal: "propyl(ethanoat)", pris: 250 },
                { kunde: "lim", maal: "ethyl(ethanoat)", pris: 170 },
                { kunde: "slik", maal: "pentyl(ethanoat)", pris: 400 }
              ],
              raad: "To kunder vil have den samme ester. Den kan laves til dem begge i én kørsel med to portioner." },
            { koersler: 4, udstyr: {}, nyt: "Butikken har ikke butansyre og pentansyre, så de skal laves i en ekstra kørsel.",
              ordrer: [
                { kunde: "parfume", maal: "pentyl(pentanoat)", pris: 520 },
                { kunde: "juice", maal: "ethyl(butanoat)", pris: 450 },
                { kunde: "slik", maal: "pentyl(ethanoat)", pris: 400 },
                { kunde: "juice", maal: "methyl(butanoat)", pris: 380 },
                { kunde: "slik", maal: "propyl(ethanoat)", pris: 250 }
              ],
              raad: "To af esterne laves af butansyre. To portioner butansyre kan laves i én kørsel og bruges til dem begge." },
            { koersler: 3, udstyr: { kundekort: 50, ekstra: 120 }, nyt: "Nu kan du leje udstyr i butikken. Der er kun plads til ét stykke.",
              ordrer: [
                { kunde: "fysio", maal: "methyl(2-hydroxybenzoat)", pris: 560 },
                { kunde: "juice", maal: "ethyl(butanoat)", pris: 450 },
                { kunde: "bager", maal: "octyl(ethanoat)", pris: 420 },
                { kunde: "slik", maal: "pentyl(ethanoat)", pris: 400 },
                { kunde: "slik", maal: "propyl(ethanoat)", pris: 280 }
              ],
              raad: "Udstyret skal tjene mere, end det koster i leje. Regn ud, hvad hvert stykke udstyr giver." },
            { koersler: 4, udstyr: { kundekort: 50, ekstra: 160, vandudskiller: 300 }, nyt: "Vandudskilleren er ny i butikken.",
              ordrer: [
                { kunde: "parfume", maal: "pentyl(pentanoat)", pris: 520 },
                { kunde: "slik", maal: "pentyl(butanoat)", pris: 500 },
                { kunde: "juice", maal: "ethyl(butanoat)", pris: 450 },
                { kunde: "slik", maal: "pentyl(ethanoat)", pris: 400 },
                { kunde: "bager", maal: "pentyl(ethanoat)", pris: 380 },
                { kunde: "neglesalon", maal: "propanon", pris: 140 }
              ],
              raad: "Vandudskilleren er mest værd, når du leverer mange dyre estere." },
            { koersler: 5, udstyr: { kundekort: 40, ekstra: 260, vandudskiller: 460 }, nyt: "Lejen af udstyr er steget.",
              ordrer: [
                { kunde: "apotek", maal: "2-(acetyloxy)benzoesyre", pris: 600 },
                { kunde: "parfume", maal: "pentyl(pentanoat)", pris: 560 },
                { kunde: "fysio", maal: "methyl(2-hydroxybenzoat)", pris: 460 },
                { kunde: "slik", maal: "pentyl(butanoat)", pris: 430 },
                { kunde: "juice", maal: "methyl(butanoat)", pris: 380 },
                { kunde: "neglesalon", maal: "propanon", pris: 150 }
              ],
              raad: "Læg råvarer og leje sammen, før du køber noget, og se efter ordrer, der kan dele en kørsel." }
        ],
        tilfaeldige: [
            { kunde: "neglesalon", maal: "ethyl(ethanoat)" },
            { kunde: "neglesalon", maal: "propanon" },
            { kunde: "slik", maal: "propyl(ethanoat)" },
            { kunde: "slik", maal: "pentyl(ethanoat)" },
            { kunde: "slik", maal: "pentyl(butanoat)" },
            { kunde: "bager", maal: "ethyl(methanoat)" },
            { kunde: "bager", maal: "octyl(ethanoat)" },
            { kunde: "juice", maal: "ethyl(butanoat)" },
            { kunde: "juice", maal: "methyl(butanoat)" },
            { kunde: "parfume", maal: "pentyl(pentanoat)" },
            { kunde: "fysio", maal: "methyl(2-hydroxybenzoat)" },
            { kunde: "apotek", maal: "2-(acetyloxy)benzoesyre" },
            { kunde: "lim", maal: "methyl(ethanoat)" }
        ],
        /* Butikken foerer ikke butansyre */
        udsolgt: [{ id: "butansyre", grund: "Butansyre fører jeg ikke. Den lugter af opkast. Lav den selv." }],
        titler: [
            { fra: 0, titel: "Lærling" },
            { fra: 4, titel: "Laborant" },
            { fra: 9, titel: "Kemiker" },
            { fra: 15, titel: "Fabrikschef" }
        ],
        udstyr: [
            { id: "kundekort", navn: "Kundekort", tekst: "20 % rabat på alle kemikalier i denne uge." },
            { id: "ekstra", navn: "Ekstra kørsel", tekst: "Kolben kan køre én gang mere i denne uge." },
            { id: "vandudskiller", navn: "Vandudskiller",
              tekst: "Fjerner vandet, så ligevægten forskydes mod esteren. Kunderne betaler 25 % mere for estere." }
        ]
    };

    /* ----- Esterkortet ------------------------------------------------------------
       Alle estere af de syv alkoholer og de syv syrer (7 x 7) og tre
       saerlige stoffer. Navnene regnes ud af reglerne i js/kemi.js. */
    var ESTERKORT = {
        alkoholer: ["methanol", "ethanol", "propan1ol", "propan2ol", "butan1ol", "pentan1ol", "octan1ol"],
        syrer: ["methansyre", "ethansyre", "propansyre", "butansyre", "pentansyre", "octansyre", "salicylsyre"],
        saerlige: ["2-(acetyloxy)benzoesyre", "propanon", "diethylether"]
    };

    /* Kolbens farve: alt er farveloest bortset fra permanganaten */
    var FARVER = {
        permanganat: "rgba(150, 40, 170, 0.85)",
        mangan: "rgba(240, 190, 210, 0.35)",   /* Mn²⁺ efter reaktionen: naesten farveloes */
        klar: "rgba(200, 225, 245, 0.30)"
    };

    NK.Data = {
        STOFFER: STOFFER,
        DUFTE: DUFTE,
        KUNDER: KUNDER,
        BRUG: BRUG,
        FABRIK: FABRIK,
        ESTERKORT: ESTERKORT,
        FARVER: FARVER
    };
}());
