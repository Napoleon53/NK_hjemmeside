/* =====================================================================
   data.js - stofferne, opgaverne og de faste tekster

   Her kan man rette uden at roere koden:
     STOFFER    fane 1: de ti stoffer. Navnet er IUPAC-navnet, som motoren
                bygger molekylet af; vist er det navn, eleven ser
     TEST       teksterne til de to test (svarene paa kortet og glassene)
     REAKTIONER fane 2: de tre opgaver, to med DNPH og én med Tollens' reagens
     GENNEMGANG, AFSTEM, AFSTEM_TRIN
                fane 2: spørgsmålene i afstemningen af Tollens' reaktion
                og tringuiden i panelet
     FLASKER    den gamle fane 3 (taget ud 15. dec. 2026, se README): de
                seks stoffer fra brugerens journal 25 og det, de indeholder

   Om et stof reagerer, staar IKKE her. Det regner modellen (js/kemi.js) ud
   af molekylet: DNPH kraever en carbonylgruppe i et aldehyd eller en keton,
   og Tollens' reagens kraever desuden et hydrogenatom paa carbonylgruppens
   carbonatom. Selvtesten tjekker, at modellen og motorens stofklasse er enige.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    D.NIVEAUER = ["Let", "Middel", "Svær"];

    /* Stofklasserne har samme farver som i sb4.8 og sb4.3.
       farve: paa de moerke kort. blaek: paa det hvide whiteboard */
    D.KLASSER = {
        aldehyd: { navn: "aldehyd", ental: "et aldehyd", farve: "#f0a35a", blaek: "#c2570c" },
        keton: { navn: "keton", ental: "en keton", farve: "#b9a0f5", blaek: "#7046cf" },
        alkohol: { navn: "alkohol", ental: "en alkohol", farve: "#3fc7d1", blaek: "#0b8791" },
        carboxylsyre: { navn: "carboxylsyre", ental: "en carboxylsyre", farve: "#f58a7e", blaek: "#cf3327" },
        ester: { navn: "ester", ental: "en ester", farve: "#8fd17a", blaek: "#3f8f2a" }
    };
    D.KLASSE_ORDEN = ["aldehyd", "keton", "alkohol", "carboxylsyre", "ester"];

    /* ----- Fane 1: Hvad viser testene? ----------------------------------------
       De forkerte stoffer er dem, elever tager fejl af: en alkohol uden C=O og
       en carboxylsyre og en ester, der har C=O, men ingen carbonylgruppe i et
       aldehyd eller en keton. Vanillin er med fra den gamle animation */
    D.STOFFER = [
        { navn: "ethanal", niv: 1 },
        { navn: "propanon", niv: 1 },
        { navn: "ethanol", niv: 1 },
        { navn: "propanal", niv: 2 },
        { navn: "butanon", niv: 2 },
        { navn: "ethansyre", niv: 2 },
        { navn: "benzaldehyd", niv: 2 },
        { navn: "ethyl(ethanoat)", niv: 3 },
        { navn: "pentan-3-on", niv: 3 },
        { navn: "4-hydroxy-3-methoxybenzaldehyd", vist: "vanillin", niv: 3 }
    ];

    /* ----- De to test -----------------------------------------------------------
       De tre svar staar i samme raekkefoelge ved begge test, saa eleven skal
       vide, hvilken test der giver hvad (det er en fejl, elever laver) */
    D.TEST = {
        dnph: { navn: "Test med DNPH", kort: "DNPH", glas: "DNPH" },
        tollens: { navn: "Tollens' test", kort: "Tollens' test", glas: "Tollens' test" }
    };
    D.SVAR = [
        { id: "bundfald", t: "Gult eller orange bundfald" },
        { id: "spejl", t: "Sølvspejl" },
        { id: "ingen", t: "Ingen ændring" }
    ];

    /* Fra opgave 4 svares der på begge test med ét klik (brugeren 15. dec.
       2026: "træt af at 10 gange skulle dobbeltsvare på kortet med samme
       mønster"). De tre foerste opgaver har stadig to spoergsmaal */
    D.HURTIG_FRA = 3;
    D.SVAR_BEGGE = [
        { id: "begge", t: "Bundfald og sølvspejl" },
        { id: "dnph", t: "Kun bundfald" },
        { id: "ingen", t: "Ingen ændring" }
    ];

    /* Farverne i glassene (sprites/ viser dem hver for sig) */
    D.GLASFARVE = {
        dnph: "#f4c86c",                    /* DNPH-opløsningen: klar, gul-orange */
        tollens: "#eef2f6",                 /* Tollens' reagens: klar og farveløs */
        bundfald: "#e8a020",                /* samme farve for alle stoffer (brugeren 10. dec. 2026) */
        sky: "#efb446",
        vand: "#9fd0f0"                     /* vandbadet */
    };

    /* ----- Fane 2: Reaktionerne -------------------------------------------------
       DNPH: kondensationen, hvor C=O bliver til C=N, og vand fraspaltes.
       Tollens: aldehydet oxideres til carboxylat-ionen, og Ag⁺ bliver til Ag.
       Brugeren 7. nov. 2026: DNPH to gange og kun én afstemning, for
       afstemningen er den samme for alle aldehyder.
       ekstra: det sidste spoergsmaal */
    D.REAKTIONER = [
        { id: "dnph-ethanal", slags: "dnph", stof: "ethanal", ekstra: "kondensation" },
        { id: "dnph-propanon", slags: "dnph", stof: "propanon", ekstra: "binding" },
        { id: "tollens-ethanal", slags: "tollens", stof: "ethanal", ekstra: "ammoniak" }
    ];

    /* Det ekstra spoergsmaal: svarene og det rigtige (svar) */
    D.EKSTRA = {
        kondensation: {
            spm: "Ethanal og DNPH er bundet sammen på tavlen. Hvad hedder en reaktion, hvor to molekyler bindes sammen, og der fraspaltes vand?",
            svar: ["Kondensation", "Addition", "Substitution", "Oxidation"], rigtig: 0,
            forkert: [null,
                "Ved en addition fraspaltes der intet. Ved reaktionen med DNPH fraspaltes der vand.",
                "Ved en substitution erstattes et atom af et andet. Ethanal og DNPH bindes sammen, og der fraspaltes vand.",
                "Carbonatomets oxidationstal ændrer sig ikke, for C=O er blevet til C=N, og N er ligesom O mere elektronegativt end C."],
            forklaring: "Reaktionen er en kondensation ligesom dannelsen af en ester. Produktet er tungtopløseligt og falder ud som et gult bundfald.",
            hint: ["Estere dannes ved den samme slags reaktion. Det kender du fra afsnit B4.5."]
        },
        binding: {
            spm: "Carbonatomet i propanon havde en dobbeltbinding til oxygen. Hvilken binding er der mellem carbon og nitrogen i produktet af propanon og DNPH?",
            svar: ["Enkeltbinding", "Dobbeltbinding", "Tripelbinding"], rigtig: 1,
            forkert: ["Tæl stregerne mellem C og N på tavlen. Oxygenatomet tog to bindinger med sig, og nitrogenatomet danner to nye.",
                null,
                "Tæl stregerne mellem C og N på tavlen. Carbonatomet har stadig kun fire bindinger i alt."],
            forklaring: "C=O er blevet til C=N. Nitrogenatomet har mistet to hydrogenatomer og kan derfor danne to bindinger til carbonatomet.",
            hint: ["Se på stregerne mellem carbonatomet og nitrogenatomet på tavlen."]
        },
        ammoniak: {
            spm: "Tollens' reagens indeholder sølv(I)ioner og ammoniak. Hvad gør ammoniakken i Tollens' reagens?",
            svar: ["Holder Ag⁺ opløst", "Gør opløsningen sur", "Oxiderer aldehydet", "Danner sølvspejlet"], rigtig: 0,
            forkert: [null,
                "Ammoniak er en base, så den gør ikke opløsningen sur.",
                "Det er Ag⁺, der oxiderer aldehydet. Ammoniak står ikke i reaktionsskemaet.",
                "Spejlet er frit sølv, Ag, som dannes af Ag⁺. Ammoniak står ikke i reaktionsskemaet."],
            forklaring: "Ammoniakken holder sølv(I)ionerne opløst. Uden ammoniak ville de danne et tungtopløseligt bundfald i den basiske opløsning.",
            hint: ["Ammoniak står ikke i skemaet. Hvad ville der ske med Ag⁺ i en basisk opløsning uden ammoniak?"]
        }
    };

    /* ----- Tollens: oxidationstallene selv eller trin for trin ------------------
       Brugeren 15. dec. 2026: "mere valgfrit om man helt selvstændigt vil
       tildele oxidationstal. Eller om man vil have hjælp til gennemgang."
       Gennemgangen gaar elektronegativitetsvejen fra C-bogens 8.3 som
       oxidation_af_alkoholer fane 1 (brugeren 5. dec. 2026). Ordene er
       bogens: "delvist afgivet", "delvist optaget" */
    D.VEJ_SVAR = ["Jeg finder dem selv", "Hjælp trin for trin"];
    D.EN = { H: 2.1, C: 2.5, O: 3.5 };
    D.ATOM_FARVE = { H: "#2563eb", C: "#1d2433", O: "#d23b2c" };
    D.TEGN_REGEL = "Elektroner, som atomet har afgivet, tæller positivt, og elektroner, som det har optaget, tæller negativt.";
    D.GENNEMGANG = {
        gO: {
            spm: "Hvor mange elektroner har carbonatomet i ethanal delvist afgivet til oxygen?",
            svar: ["1 elektron", "2 elektroner", "4 elektroner"], rigtig: 1,
            forkert: ["Begge elektronpar i dobbeltbindingen ligger tættest på oxygen. Carbonatomet har delvist afgivet 1 elektron i hvert.",
                null,
                "Hvert elektronpar har 1 elektron fra carbon og 1 fra oxygen. Carbonatomet har kun delvist afgivet sine egne."],
            hint: ["Elektronparrene ligger tættest på atomet med den højeste elektronegativitet. Se boksen øverst til venstre.",
                "Dobbeltbindingen består af 2 elektronpar. Carbonatomet har delvist afgivet 1 elektron i hvert af dem."],
            forklaring: "Oxygen har højere elektronegativitet end carbon, så begge elektronpar i dobbeltbindingen ligger tættest på oxygenatomet. Carbonatomet har delvist afgivet 2 elektroner."
        },
        gH: {
            spm: "Hvor mange elektroner har carbonatomet delvist optaget fra hydrogen?",
            svar: ["0 elektroner", "1 elektron", "2 elektroner"], rigtig: 1,
            forkert: ["Carbon har højere elektronegativitet end hydrogen, så elektronparret i C−H-bindingen ligger tættest på carbonatomet.",
                null,
                "Carbonatomet er bundet til ét hydrogenatom og har delvist optaget dets ene elektron."],
            hint: ["Carbon har elektronegativiteten 2,5, og hydrogen har 2,1.",
                "Elektronparret i C−H ligger tættest på carbonatomet, som har delvist optaget hydrogenatomets elektron."],
            forklaring: "Elektronparret i C−H ligger tættest på carbonatomet, som har delvist optaget 1 elektron. Parret i C−C ligger midt i bindingen og tæller ikke."
        },
        oxFra: {
            spm: "Hvad er oxidationstallet for carbonatomet i ethanal?",
            svar: [-1, 1, 3], rigtig: 1,
            forkert: ["Carbonatomet har afgivet flere elektroner, end det har optaget, så oxidationstallet er positivt.",
                null,
                "Elektronen, som carbonatomet har optaget fra hydrogen, tæller negativt."],
            hint: [D.TEGN_REGEL, "+2 − 1 = +1, som skrives +I."],
            forklaring: "Carbonatomet har delvist afgivet 2 elektroner og optaget 1: +2 − 1 = +1. Oxidationstallet er +I."
        },
        gP: {
            spm: "Ethanal oxideres til ethanoat-ionen. Hvor mange elektroner har carbonatomet i ethanoat-ionen delvist afgivet til oxygen?",
            svar: ["2 elektroner", "3 elektroner", "4 elektroner"], rigtig: 1,
            forkert: ["Carbonatomet har også delvist afgivet 1 elektron i enkeltbindingen til O⁻.",
                null,
                "Der er 3 elektronpar mellem carbon og oxygen. Carbonatomet har kun delvist afgivet sin egen elektron i hvert."],
            hint: ["Carbonatomet har en dobbeltbinding og en enkeltbinding til oxygen.",
                "Der er 3 elektronpar mellem carbon og oxygen, og carbonatomet har delvist afgivet 1 elektron i hvert."],
            forklaring: "Carbonatomet har delvist afgivet 2 elektroner i dobbeltbindingen og 1 elektron i bindingen til O⁻. Det har ingen binding til hydrogen."
        },
        oxTil: {
            spm: "Hvad er oxidationstallet for carbonatomet i ethanoat-ionen?",
            svar: [1, 2, 3], rigtig: 2,
            forkert: ["+I er oxidationstallet i ethanal. I ethanoat-ionen har carbonatomet delvist afgivet 3 elektroner.",
                "Carbonatomet har delvist afgivet 3 elektroner og har ingen binding til hydrogen.",
                null],
            hint: ["Carbonatomet har delvist afgivet 3 elektroner og ikke optaget nogen.", "+3 skrives +III."],
            forklaring: "Carbonatomet har delvist afgivet 3 elektroner og ikke optaget nogen, så oxidationstallet er +III. Det stiger fra +I til +III, og aldehydet er oxideret."
        }
    };

    /* Afstemningens trin efter oxidationstallet for carbon, de samme ved
       begge veje (brugeren 15. dec. 2026: "så går den lidt hurtigt fremad..
       trin for trin gerne fx også forholde sig til oxidationstallene for Ag⁺
       og Ag"). Trinene foelger C-bogens 8.4 og redoxafstemning */
    D.AFSTEM = {
        oxAg: {
            spm: "Hvad er oxidationstallet for sølv i Ag⁺ og i Ag?",
            svar: ["Ag⁺ +I og Ag 0", "Ag⁺ 0 og Ag +I", "Ag⁺ +I og Ag +I"], rigtig: 0,
            forkert: [null,
                "Ag⁺ er en ion af ét atom, så oxidationstallet er ionens ladning, +I. Grundstoffet Ag har oxidationstallet 0.",
                "Ag er grundstoffet sølv, og et grundstof har oxidationstallet 0."],
            hint: ["For en ion af ét atom er oxidationstallet lig med ionens ladning.", "Et grundstof har oxidationstallet 0."],
            forklaring: "Ag⁺ er en ion af ét atom, så oxidationstallet er ionens ladning, +I. Ag er grundstoffet sølv med oxidationstallet 0."
        },
        oxid: {
            spm: "Hvilket atom bliver oxideret?",
            svar: ["Carbonatomet", "Sølvatomet", "Oxygenatomet"], rigtig: 0,
            forkert: [null,
                "Oxidationstallet for sølv falder fra +I til 0. Sølv bliver reduceret.",
                "Oxygen har oxidationstallet −II både før og efter pilen."],
            hint: ["Ved en oxidation stiger oxidationstallet.", "Carbon går fra +I til +III, og sølv går fra +I til 0."],
            forklaring: "Oxidationstallet for carbon stiger fra +I til +III, så carbonatomet bliver oxideret. Sølv bliver reduceret fra +I til 0."
        },
        stig: {
            spm: "Hvor meget stiger oxidationstallet for carbonatomet?",
            svar: ["1", "2", "3"], rigtig: 1,
            forkert: ["Fra +I til +III er en stigning på 3 − 1 = 2.", null, "Stigningen er forskellen mellem de to oxidationstal: 3 − 1 = 2."],
            hint: ["Stigningen er det nye oxidationstal minus det gamle.", "+3 − (+1) = 2."],
            forklaring: "Oxidationstallet stiger fra +I til +III, altså 2. Carbonatomet har afgivet 2 elektroner."
        },
        fald: {
            spm: "Hvor meget falder oxidationstallet for hvert sølvatom?",
            svar: ["1", "2", "3"], rigtig: 0,
            forkert: [null, "Fra +I til 0 er et fald på 1.", "Fra +I til 0 er et fald på 1."],
            hint: ["Faldet er det gamle oxidationstal minus det nye.", "+1 − 0 = 1."],
            forklaring: "Oxidationstallet falder fra +I til 0, altså 1. Hver sølv(I)ion har optaget 1 elektron."
        },
        lad: {
            spm: "Hvad er den samlede ladning på hver side af pilen, før OH⁻ og H₂O er sat ind?",
            svar: ["Venstre +2, højre −1", "Venstre +1, højre −1", "Venstre +2, højre 0"], rigtig: 0,
            forkert: [null,
                "Der står 2 Ag⁺ til venstre, så ladningen er 2 · (+1) = +2.",
                "Ethanoat-ionen har ladningen −1. Sølv, Ag, har ingen ladning."],
            hint: ["Til venstre er der 2 Ag⁺. Til højre er ethanoat-ionen den eneste ion.", "2 · (+1) = +2 til venstre og −1 til højre."],
            forklaring: "Til venstre giver 2 Ag⁺ ladningen +2, og til højre har ethanoat-ionen ladningen −1. Ladningen er ikke afstemt endnu."
        }
    };

    /* Tringuiden i panelet (som "De syv trin" i redoxafstemning). trin:
       de spoergsmaal, der hoerer til punktet. Punkt 1 har underpunkter */
    D.AFSTEM_TRIN = [
        { navn: "Oxidationstal", trin: ["vej", "gO", "gH", "oxFra", "gP", "oxTil", "oxAg"],
          under: [{ navn: "C i ethanal", trin: ["gO", "gH", "oxFra"] }, { navn: "C i ethanoat-ionen", trin: ["gP", "oxTil"] }, { navn: "Ag⁺ og Ag", trin: ["oxAg"] }] },
        { navn: "Hvad oxideres?", trin: ["oxid"] },
        { navn: "Stigning og fald", trin: ["stig", "fald"] },
        { navn: "Koefficienter", trin: ["ag"] },
        { navn: "Ladningen", trin: ["lad"] },
        { navn: "OH⁻ afstemmer ladningen", trin: ["oh"] },
        { navn: "H₂O afstemmer H", trin: ["h2o"] }
    ];

    /* Stregformlerne paa tavlen ved Tollens' reaktion (brugeren 15. dec.
       2026: "vende C-atomet korrekt.. og tegne stregformler for ethanal og
       ethansyre.. så man nemmere kan se arten af bindinger til C").
       Carbonylgruppens carbonatom (C2) vender ens i begge, som i bogens
       figur b4-oxidationstal: CH₃ til venstre, C=O opad og H eller O⁻ til
       hoejre. Produktet er ethanoat-ionen som i bogens skema (B4.3).
       atomer: [navn, grundstof, x, y, ladning]; bindinger: [a, b, orden] */
    var CH3 = [["H1", "H", -2, 0], ["H2", "H", -1, -1], ["H3", "H", -1, 1], ["C1", "C", -1, 0], ["C2", "C", 0, 0], ["O1", "O", 0, -1]];
    var CH3B = [["C1", "H1", 1], ["C1", "H2", 1], ["C1", "H3", 1], ["C1", "C2", 1], ["C2", "O1", 2]];
    D.STREG = {
        ethanal: { c: "C2", atomer: CH3.concat([["H4", "H", 1, 0]]), bindinger: CH3B.concat([["C2", "H4", 1]]) },
        ethanoat: { c: "C2", atomer: CH3.concat([["O2", "O", 1, 0, -1]]), bindinger: CH3B.concat([["C2", "O2", 1]]) }
    };

    /* Koefficienterne paa fane 2 vaelges blandt disse */
    D.KOEF_VALG = [1, 2, 3, 4];
    D.OXTAL = [-3, -2, -1, 0, 1, 2, 3];
    var ROM = ["0", "I", "II", "III", "IV", "V", "VI", "VII"];
    D.rom = function (n) {
        if (n === 0) return "0";
        return (n > 0 ? "+" : "−") + ROM[Math.abs(n)];
    };
    D.fortegn = function (n) { return n === 0 ? "0" : (n > 0 ? "+" : "−") + Math.abs(n); };

    /* Farverne paa tavlen som i C-bogens afstemningsfigurer: oxidationen
       orange, reduktionen blaa, koefficienterne groenblaa */
    D.AFSTEM_FARVE = { ox: "#b8560f", red: "#2a5fd6", koef: "#0f766e" };

    /* ----- Fane 3: De ukendte stoffer (brugerens journal 25) --------------------
       indhold: [stof, maengde]. "meget" er stoffet selv eller det, der er mest
       af; "lidt" er under 1 %. Husholdningssprit er ethanol (93 %), der er gjort
       udrikkelig med butanon og propan-2-ol (hver under 1 % ifoelge
       sikkerhedsdatabladet for dansk husholdningssprit). Vanillin afloeser
       journalens mandelessens (brugeren 7. nov. 2026): det giver samme
       resultater som benzaldehyd, og derfor kan eleven ikke skille dem ad.
       Brugeren 10. dec. 2026: husholdningssprits minibundfald med DNPH er
       en negativ test (K.rute), og alle bundfald har samme farve.
       tegn: stoffet, hvis strukturformel staar paa stofkortet (ellers det
       ene stof i flasken) */
    D.FLASKER = [
        { id: "ethanal", navn: "ethanal", indhold: [["ethanal", "meget"]] },
        { id: "propanon", navn: "propanon", indhold: [["propanon", "meget"]] },
        { id: "benzaldehyd", navn: "benzaldehyd", indhold: [["benzaldehyd", "meget"]] },
        { id: "ethansyre", navn: "ethansyre", indhold: [["ethansyre", "meget"]] },
        { id: "vanillin", navn: "vanillin", om: "aromastof i vanilje", indhold: [["4-hydroxy-3-methoxybenzaldehyd", "meget"]] },
        { id: "sprit", navn: "husholdningssprit", om: "ethanol med lidt butanon", tegn: "ethanol", indhold: [["ethanol", "meget"], ["butanon", "lidt"], ["propan-2-ol", "lidt"]] }
    ];
    D.BOGSTAVER = ["A", "B", "C", "D", "E", "F"];

    /* Stofklassen, testene viser (rutediagrammet, bogens figur b4-test-rute,
       staar i teorien) */
    D.RUTE_SVAR = [
        { id: "aldehyd", t: "Et aldehyd" },
        { id: "keton", t: "En keton" },
        { id: "ingen", t: "Hverken aldehyd eller keton" }
    ];

    /* Trin 3, sidste spoergsmaal: kan testene vise, hvilket aldehyd der er
       ethanal? Nej, og det er pointen: metoden er ikke entydig (brugeren
       10. dec. 2026). De forkerte svar er paastande, eleven kan se er
       forkerte paa glassene */
    D.ALDEHYD_SVAR = [
        { id: "spejl", t: "Ja, ethanal giver intet sølvspejl" },
        { id: "bundfald", t: "Ja, ethanal giver intet bundfald" },
        { id: "nej", t: "Nej, alle tre giver det samme", rigtig: true }
    ];

    D.FORSOEG_TRIN = [
        { id: "forsoeg", navn: "Forsøget" },
        { id: "klasse", navn: "Hvad viser testene?" },
        { id: "find", navn: "Hvilke stoffer?" }
    ];

    D.FAERDIG = {
        t: "Alle ti opgaver er løst.",
        r: "Alle tre opgaver med reaktionerne er løst.",
        u: "Alle seks flasker er undersøgt."
    };

    D.TAL = ["ingen", "ét", "to", "tre", "fire"];
    D.stor = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

    /* Saenkede tal som HTML (<sub>), som er lettere at laese end tegnene ₀-₉ */
    var SAENKET = "₀₁₂₃₄₅₆₇₈₉";
    D.sub = function (html) {
        return String(html).replace(/[₀-₉]+/g, function (m) {
            return "<sub>" + m.split("").map(function (c) { return SAENKET.indexOf(c); }).join("") + "</sub>";
        });
    };

    NK.Data = D;
}());
