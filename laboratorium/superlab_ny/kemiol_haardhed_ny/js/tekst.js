/* =====================================================================
   tekst.js - teksten til "EDTA-titrering: Vandets hårdhed"

   Ordene er vejledningens (Kemiolympiaden, oevelse 4). Det, der er ens i
   oevelse 2-4, staar i kemiol_faelles/js/faellestekst.js. Oploesningen
   af calciumcarbonat er ikke titreringsreaktionen, saa den har intet
   skema: Det er nok, at 1 CaCO3 giver 1 Ca2+ (Niels, 26. dec. 2026).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;
    var RCA = "Ca²⁺(aq) + H₂Y²⁻(aq) → CaY²⁻(aq) + 2 H⁺(aq)", RMG = "Mg²⁺(aq) + H₂Y²⁻(aq) → MgY²⁻(aq) + 2 H⁺(aq)";
    var SLUT = "Tilsæt én dråbe ad gangen med korte klik på hanen, når farven begynder at blive violet. Stop, når det sidste rødlige skær er væk.";
    var TOEM = "En brugt kolbe tømmes i affaldsbeholderen. ";
    function maal(ting, hvor) { return "Træk flasken med " + ting + " til måleglasset, og skriv 5 i feltet Fyld op til. Træk derefter måleglasset til " + hvor + "."; }

    var PUFFER = "Pufferen holder pH på 10, så EDTA binder metalionerne godt.";
    var EBT = "Den binder sig til metalioner og er vinrød. Når EDTA har taget dem alle, bliver den blå.";

    NK.TEKST = NK.flet({ titrant: "EDTA", std: "calciumcarbonat", stdb: "calciumcarbonaten", stam: "calciumionerne", proeve: "postevand", flade: "bunden af menisken" }, {
        titel: "Vandets hårdhed",
        "top-ligning": "Ca²⁺ + H₂Y²⁻ → CaY²⁻ + 2 H⁺",
        "intro-titel": "EDTA-titrering: Vandets hårdhed",
        "intro-formaal": "Forsøget bestemmer, hvor hårdt postevandet er.",
        "intro-trin": [
            "Del 1: Koncentrationen af EDTA bestemmes ved at titrere calciumioner fra afvejet calciumcarbonat.",
            "Del 2: Calciumioner og magnesiumioner i 50,00 mL postevand titreres med EDTA.",
            "Hver del har først en udførelse og derefter en beregning. Under beregningen kan titreringen gentages, men det er frivilligt."
        ],
        "intro-uheld": "Brug briller. Ammoniakpufferen er ætsende og lugter stærkt. I et rigtigt laboratorium tilsættes den i stinkskabet.",

        "teori-titel": "Teori",
        "teori-indhold": [
            { overskrift: "Hårdt vand" },
            "Hårdt vand indeholder mange calciumioner og magnesiumioner. Vandets hårdhed angives i tyske hårdhedsgrader, °dH. 1 °dH svarer til, at Ca²⁺ og Mg²⁺ tilsammen har koncentrationen 0,178 mmol/L.",
            { overskrift: "EDTA binder metalionerne" },
            "EDTA er en forkortelse af ethylendiamintetraeddikesyre og skrives H₂Y²⁻, hvor Y står for EDTA uden de fire sure hydrogenatomer. Én EDTA-ion folder sig om én metalion og holder fast på den med seks atomer. Det, der dannes, kaldes et kompleks:",
            { ligning: RCA }, { ligning: RMG },
            "Forholdet er altid 1:1, og EDTA skelner ikke mellem de to ioner. Titreringen måler derfor den samlede stofmængde af Ca²⁺ og Mg²⁺.",
            { overskrift: "Pufferen holder pH på 10" },
            "Reaktionen danner H⁺. Uden en puffer ville pH falde, og EDTA ville binde metalionerne dårligere. Ammoniak i pufferen optager de hydroner, der dannes.",
            { overskrift: "Eriochromsort T viser omslaget" },
            "Indikatoren eriochromsort T er vinrød, når den er bundet til magnesiumioner, og blå, når den er fri. EDTA binder først de frie calciumioner, derefter de frie magnesiumioner. Til sidst tager EDTA også magnesiumionerne fra indikatoren, og opløsningen bliver blå.",
            "Calciumioner binder indikatoren svagere. Derfor er der lidt magnesium i flasken med EDTA, så omslaget også er tydeligt, når prøven kun indeholder calcium."
        ],
        afsnit: { del1: "Koncentrationen af EDTA", del2: "Postevandet" },

        formaal: {
            linje: { del1: "Del 1: Bestem den præcise koncentration af EDTA", del2: "Del 2: Bestem hårdheden af postevandet" },
            nu: { del1: "Der står ca. 0,01 M på flasken med EDTA, men det tal er ikke præcist.",
                  del2: "50,00 mL vand titreres med EDTA, {c}." },
            kaede: [["Del 1", "Bestem den præcise koncentration af EDTA"], ["Del 2", "Brug den til at bestemme vandets hårdhed"]],
            dele: {
                del1: { titel: "Del 1", begynd: "Begynd Del 1", trin: [
                    { titel: "Bestem den præcise koncentration af EDTA", tekst: [
                        "På flasken med EDTA står der <b>ca.</b> 0,01 M. Tallet er ikke præcist nok til at regne med.",
                        { kaede: 0 },
                        "Er koncentrationen af EDTA upræcis, bliver resultatet for vandet i Del 2 det også."
                    ] },
                    { titel: "Calciumcarbonat giver calciumioner", tekst: [
                        "Calciumcarbonat, CaCO₃, kan afvejes præcist. Det opløses i saltsyre. Ét CaCO₃ giver én calciumion, så massen viser, hvor mange calciumioner der er.",
                        "Én EDTA-ion, H₂Y²⁻, binder én calciumion:",
                        { ligning: RCA }
                    ] },
                    { titel: "En puffer og en indikator skal i kolben", tekst: [
                        "<b>Ammoniakpufferen</b> holder pH på 10. Reaktionen danner H⁺, og uden pufferen ville kolben blive sur. Så binder EDTA calciumionerne for dårligt.",
                        "<b>Eriochromsort T</b> er indikatoren. På glasset står der EBT. Den er vinrød, når den er bundet til metalioner, og blå, når den er fri."
                    ] },
                    { titel: "Omslaget er fra vinrød til blå", tekst: [
                        "EDTA binder først de frie calciumioner. Til sidst tager EDTA også metalionerne fra indikatoren, og farven skifter fra vinrød til blå.",
                        "Titreringen er færdig, når det sidste rødlige skær er væk."
                    ] }
                ] },
                del2: { titel: "Del 2", begynd: "Begynd Del 2", trin: [
                    { titel: "Del 1 er færdig", tekst: [
                        "Koncentrationen af EDTA er bestemt med calciumcarbonat:",
                        { tal: "c(EDTA) = {c}" },
                        "Koncentrationen ganget med forbruget fra buretten giver stofmængden af EDTA. Den er lig med stofmængden af metalioner i vandet."
                    ] },
                    { titel: "Vandet indeholder både Ca²⁺ og Mg²⁺", tekst: [
                        "EDTA binder begge slags ioner i forholdet 1:1. Titreringen måler derfor den samlede stofmængde.",
                        "Calciumionerne bindes stærkest. Derfor forsvinder Ca²⁺ først i zoomboblen og derefter Mg²⁺.",
                        "Hårdt vand har mange af de to ioner. Vandværket oplyser, at vandet her har en hårdhed på 20 °dH."
                    ] }
                ] }
            }
        },

        /* Forstå forsøget (kemiol_faelles/js/forstaa.js): svaret uden hint er det rigtige */
        forstaa: {
            om: "8 korte spørgsmål om farverne og kemien i titreringen.",
            kan: ["Forklare farveskiftet fra vinrød til blå", "Forklare, hvad EDTA gør ved metalionerne", "Vurdere, hvad en fejl betyder for resultatet"],
            spm: [
                { sp: "Hvilke ioner gør vandet hårdt?",
                  valg: [{ t: "Ca²⁺ og Mg²⁺" }, { t: "Na⁺ og Cl⁻", hint: "Natriumchlorid gør ikke vandet hårdt. Hårdt vand efterlader kalk, som er calciumcarbonat." }, { t: "H⁺ og OH⁻", hint: "De to ioner bestemmer pH og ikke hårdheden." }],
                  efter: "EDTA binder både Ca²⁺ og Mg²⁺. Titreringen måler derfor de to ioner tilsammen." },
                { sp: "Kolben er vinrød, når indikatoren eriochromsort T er kommet i. Hvad giver farven?", figur: [{ mM: { "MgEBT": 0.03 } }],
                  valg: [{ t: "Indikatoren er bundet til magnesiumioner" }, { t: "Magnesiumioner er vinrøde", hint: "Magnesiumioner er farveløse. Postevand er jo farveløst." }, { t: "Indikatoren er altid vinrød", hint: "Indikatoren har en anden farve, når den er fri." }],
                  efter: "Bundet til magnesiumioner er indikatoren vinrød. Fri indikator er blå." },
                { sp: "Hvornår er titreringen færdig?",
                  valg: [{ t: "Vinrød", mM: { "MgEBT": 0.03 }, hint: "Her sidder der stadig magnesiumioner på indikatoren." }, { t: "Violet", mM: { "MgEBT": 0.013, "EBT": 0.017 }, hint: "Violet er en blanding af vinrød og blå. Der mangler stadig lidt EDTA." }, { t: "Blå", mM: { "EBT": 0.03 } }],
                  efter: "Når kolben er helt blå, er al indikatoren fri." },
                { sp: "Hvorfor bliver kolben blå til sidst?", figur: [{ mM: { "MgEBT": 0.03 }, navn: "Før omslaget" }, { mM: { "EBT": 0.03 }, navn: "Ved omslaget" }],
                  valg: [{ t: "EDTA har taget magnesiumionerne fra indikatoren" }, { t: "EDTA er blåt", hint: "EDTA er farveløst. Se på buretten." }, { t: "Indikatoren er brugt op", hint: "Indikatoren er i kolben endnu, og det er den, der er blå." }],
                  efter: "EDTA binder magnesiumioner stærkere end indikatoren gør. Indikatoren bliver fri, og fri indikator er blå." },
                { sp: "Hvilke ioner binder EDTA først?",
                  valg: [{ t: "De frie calciumioner" }, { t: "De frie magnesiumioner", hint: "EDTA binder den anden slags metalion stærkere." }, { t: "Magnesiumionerne på indikatoren", hint: "De bliver holdt fast af indikatoren og tages derfor til sidst." }],
                  efter: "EDTA binder calciumioner stærkest. Derefter kommer de frie magnesiumioner, og til sidst dem på indikatoren." },
                { sp: "Hvorfor skal der puffer i kolben?",
                  valg: [{ t: "Den holder pH på 10, selv om reaktionen danner H⁺" }, { t: "Den opløser calciumcarbonat", hint: "Det er saltsyren, der opløser calciumcarbonat." }, { t: "Den farver kolben, så omslaget kan ses", hint: "Pufferen er farveløs. Det er indikatoren, der giver farven." }],
                  efter: "Falder pH, binder EDTA metalionerne dårligere. Ammoniak i pufferen optager de hydroner, der dannes." },
                { sp: "Der er brugt 0,00020 mol EDTA ved omslaget. Hvor mange mol Ca²⁺ og Mg²⁺ var der tilsammen i kolben?",
                  valg: [{ t: "0,00020 mol" }, { t: "0,00040 mol", hint: "Én EDTA-ion binder kun én metalion." }, { t: "0,00010 mol", hint: "Hver metalion bliver bundet af sin egen EDTA-ion." }],
                  efter: "Én EDTA-ion binder én metalion. Derfor er de to stofmængder ens." },
                { sp: "Der er kun 25 mL postevand i kolben, men der regnes med 50 mL. Hvad sker der med den beregnede hårdhed?",
                  valg: [{ t: "Den bliver for lav" }, { t: "Den bliver for høj", hint: "Der er færre metalioner i 25 mL, så forbruget af EDTA bliver mindre." }, { t: "Den bliver den samme", hint: "Forbruget af EDTA bliver mindre, men der divideres stadig med 50 mL." }],
                  efter: "Der er kun halvt så mange metalioner i kolben. Den beregnede hårdhed bliver derfor halvt så stor." }
            ]
        },

        trin: {
            afvej1: { kort: "Afvej ca. 0,200 g calciumcarbonat", tekst: "Afvej ca. 0,200 g calciumcarbonat, CaCO₃, i vejebåden. Alt mellem 0,180 og 0,220 g kan bruges.",
                hint: "Træk glasset med calciumcarbonat til vejebåden, og skriv massen i feltet Fyld op til. Et klik på pilen giver en spatelfuld mere. Viser vægten over 0,220 g, tømmes vejebåden i affaldsbeholderen, og der afvejes igen." },
            portion1: { kort: "Hæld calciumcarbonaten i bægerglasset", tekst: "Hæld calciumcarbonaten fra vejebåden ned i det tomme bægerglas.", hint: "Træk vejebåden til bægerglasset. Det står ved siden af måleglasset." },
            vand1: { kort: "Tilsæt 20 mL vand", tekst: "Tilsæt omkring 20 mL demineraliseret vand til bægerglasset. Calciumcarbonat er tungtopløseligt og opløses ikke endnu.",
                hint: "Træk sprøjteflasken med vand til bægerglasset, og skriv 20 i feltet Fyld op til." },
            syre1: { kort: "Tilsæt 5 mL saltsyre", tekst: "Mål 5 mL saltsyre op i måleglasset, og hæld det i bægerglasset.",
                hint: maal("saltsyre", "bægerglasset") },
            oploes1: { kort: "Vent, til alt er opløst", tekst: "Vent, til al calciumcarbonaten er opløst, og det ikke bruser mere.",
                hint: "Calciumcarbonaten reagerer med saltsyren, og der dannes carbondioxid. Det tager et lille øjeblik." },
            over1: { kort: "Hæld calciumionerne i målekolben", tekst: "Hæld calciumionerne fra bægerglasset ned i målekolben på 250 mL.", hint: "Træk bægerglasset til målekolben, og slip. Målekolben er den runde kolbe med den lange, smalle hals." },
            skyl1: { kort: "Skyl bægerglasset med vand", tekst: "Der sidder stadig lidt calciumioner på bægerglasset. De skal også ned i målekolben. Sprøjt derfor 10-20 mL demineraliseret vand i bægerglasset.",
                hint: "Træk sprøjteflasken med vand til bægerglasset, og skriv 15 i feltet Fyld op til." },
            skylv1: { kort: "Hæld skyllevandet ned i målekolben", tekst: "Hæld skyllevandet fra bægerglasset ned i målekolben.", hint: "Træk bægerglasset til målekolben, og slip." },
            maerke: { kort: "Fyld målekolben til mærket", tekst: "Fyld målekolben til mærket med demineraliseret vand fra sprøjteflasken. Mærket sidder på den smalle hals og viser 250 mL.",
                hint: "Træk sprøjteflasken med vand til målekolben, og slip. Skriv derefter 250 i feltet Fyld op til." },
            pip25: { kort: "Pipettér calciumioner over i kolbe 1", tekst: "Pipettér 25,00 mL fra målekolben med calciumioner over i kolbe 1.",
                hint: "Tag proppen af målekolben med et klik. Træk fuldpipetten til målekolben, og klik derefter på kolbe 1." },
            puffer1: { kort: "Tilsæt 5 mL ammoniakpuffer", tekst: "Mål 5 mL ammoniakpuffer op i måleglasset, og hæld det i kolbe 1. " + PUFFER, hint: maal("ammoniakpuffer", "kolbe 1") },
            ebt1: { kort: "Tilsæt en lille spatelspids indikator", tekst: "Tilsæt en lille spatelspids af indikatoren eriochromsort T, EBT. " + EBT,
                hint: "Træk glasset med eriochromsort T til kolben, og slip. Én spatelfuld er nok." },
            klar1: { kort: "Stil kolbe 1 under buretten", tekst: "Stil kolbe 1 på magnetomrøreren under buretten, og tænd omrøreren.",
                hint: "Omrøreren er den flade kasse under buretten. Affaldsbægeret bliver flyttet til side. Klik på omrøreren for at tænde den." },
            titrer1: { kort: "Titrér fra vinrød til blå", tekst: "Hold hanen på buretten nede for at titrere. Farven skifter fra vinrød over violet til blå. Stop, når det sidste rødlige skær er væk.",
                hint: "Hold hanen nede til de første 16 mL. " + SLUT },
            klar2: { kort: "Gør kolben klar til den ekstra titrering",
                tekst: "Fyld først buretten igen. Pipettér igen 25,00 mL fra målekolben med calciumioner over i en ren kolbe. Tilsæt 5 mL ammoniakpuffer og en lille spatelspids eriochromsort T, og stil kolben under buretten.",
                hint: TOEM + "Både calciumioner, puffer og indikator skal være i kolben." },
            titrer2: { kort: "Titrér fra vinrød til blå", tekst: "Titrér igen, til det sidste rødlige skær er væk.", hint: "Forbruget bliver tæt på det i den første titrering. " + SLUT },
            regnc: { kort: "Beregn koncentrationen af EDTA", tekst: "Beregn koncentrationen af EDTA ud fra titreringen af calciumcarbonat. Beregningen står i journalen.", hint: "Tryk på knappen Åbn journalen." },

            pip50: { kort: "Pipettér 50,00 mL postevand i en ren kolbe", tekst: "Der skal bruges 50,00 mL postevand, og fuldpipetten rummer 25,00 mL. Pipettér derfor to gange fra bægerglasset med postevand over i den samme rene kolbe.",
                hint: "Postevandet står i bægerglasset til højre på bordet. Træk fuldpipetten til bægerglasset, og klik derefter på kolben. Gør det to gange." },
            puffer3: { kort: "Tilsæt 5 mL ammoniakpuffer", tekst: "Mål 5 mL ammoniakpuffer op i måleglasset, og hæld det i kolben med postevand. " + PUFFER, hint: maal("ammoniakpuffer", "kolben") },
            ebt3: { kort: "Tilsæt en lille spatelspids indikator", tekst: "Tilsæt en lille spatelspids af indikatoren eriochromsort T, EBT. " + EBT, hint: "Træk glasset med eriochromsort T til kolben, og slip. Én spatelfuld er nok." },
            klar3: { kort: "Stil kolben under buretten", tekst: "Stil kolben med postevand på magnetomrøreren under buretten, og tænd omrøreren.", hint: "Træk kolben til omrøreren. Klik på omrøreren for at tænde den." },
            titrer3: { kort: "Titrér fra vinrød til blå", tekst: "Titrér, til kolben er blå, og det sidste rødlige skær er væk.", hint: "Hold hanen nede til de første 15 mL. " + SLUT },
            klar4: { kort: "Gør kolben klar til den ekstra titrering",
                tekst: "Fyld først buretten igen. Pipettér igen to gange 25,00 mL postevand over i en ren kolbe. Tilsæt 5 mL ammoniakpuffer og en lille spatelspids eriochromsort T, og stil kolben under buretten.",
                hint: TOEM + "Både vandet, pufferen og indikatoren skal være i kolben." },
            titrer4: { kort: "Titrér fra vinrød til blå", tekst: "Titrér igen, til det sidste rødlige skær er væk.", hint: "Forbruget bliver tæt på det i den første titrering. " + SLUT },
            regne: { kort: "Beregn vandets hårdhed", tekst: "Beregn den samlede koncentration af Ca²⁺ og Mg²⁺ i vandet, og omregn den til °dH. Beregningerne står i journalen.", hint: "Tryk på knappen Åbn journalen." }
        },
        rigtigt: {
            afvej1: ["Massen er rigtig", "boble"], portion1: ["Calciumcarbonaten er i bægerglasset", "baeger"], vand1: ["Vandet er tilsat", "baeger"], syre1: ["Saltsyren er tilsat", "baeger"], oploes1: ["Calciumcarbonaten er opløst", "baeger"],
            over1: ["Calciumionerne er i målekolben", "maalekolbe"], skyl1: ["Bægerglasset er skyllet", "baeger"], skylv1: ["Alle calciumioner er i målekolben", "maalekolbe"],
            pip25: ["Calciumionerne er afmålt", "kolbe1"], puffer1: ["Pufferen er tilsat", "kolbe1"], ebt1: ["Kolben er vinrød", "kolbe1"], klar1: ["Kolben er klar", "glas"], regnc: ["Koncentrationen er bestemt", "midt"],
            pip50: ["Vandet er afmålt", "kolbe2"], puffer3: ["Pufferen er tilsat", "kolbe2"], ebt3: ["Kolben er vinrød", "kolbe2"], klar3: ["Kolben er klar", "glas"], regne: ["Vandets hårdhed er bestemt", "midt"]
        },
        pil: { haeld: "Hæld calciumcarbonaten herned", vand1: "Tilsæt vand her", over: "Hæld calciumionerne herned", skylBaeger: "Skyl bægerglasset med vand", ebt: "Kom indikatoren heri",
               syre: "Hæld saltsyren herned" },
        /* Sikker vejledning: det, der er saerligt for denne oevelse */
        sikker: {
            stof: { syre: ["saltsyre", "saltsyren"], puffer: ["ammoniakpuffer", "ammoniakpufferen", PUFFER] },
            led: {
                spildt: "Der er spildt for mange calciumioner. Tøm glasset i affaldsbeholderen. Derefter afvejes en ny portion.",
                foerste: ["Der skal 50,00 mL postevand i {glas}, så fuldpipetten på 25 mL skal bruges to gange. Træk den til bægerglasset med postevand.", "Fuldpipetten er fyldt. Tøm den i {glas}."],
                anden: ["Der er nu 25,00 mL i {glas}. Pipettér 25,00 mL postevand mere.", "Fuldpipetten er fyldt igen. Tøm den i {glas}, så der er 50,00 mL."],
                ebt: "Tilsæt en lille spatelspids af indikatoren eriochromsort T, EBT, til {glas}. " + EBT
            }
        },
        husk: {
            halv: "Der er nu 25,00 mL postevand i {glas}. Pipettér 25,00 mL postevand mere over i {glas}, så der er 50,00 mL.",
            galb: "Indholdet af {glas} kan ikke bruges. Der skal være 25,00 mL fra målekolben med calciumioner. Tøm {glas} i affaldsbeholderen, og begynd igen.",
            gale: "Indholdet af {glas} kan ikke bruges. Der skal være 50,00 mL postevand fra bægerglasset. Tøm {glas} i affaldsbeholderen, og begynd igen."
        },
        felter: { s0m: { spm: "Hvad er massen af den afvejede calciumcarbonat?", enhed: "g", dec: 3, eks: "fx 1,284" } },
        maaling: {
            vaegtLidt: "Vægten viser under 0,180 g. Der skal mere calciumcarbonat i vejebåden.",
            vaegtMeget: "Vægten viser over 0,220 g. Tøm vejebåden i affaldsbeholderen, og afvej en ny portion.",
            forkertB: "Kolben under buretten skal indeholde 25,00 mL fra målekolben med calciumioner.",
            forkertE: "Kolben under buretten skal indeholde 50,00 mL postevand.",
            ingenPuffer: "Der mangler ammoniakpuffer i kolben.", ingenIndikator: "Der mangler eriochromsort T i kolben.",
            farve: "Kolben skal være blå uden rødligt skær.",
            tabtS: "Den afvejede calciumcarbonat er væk. Massen er slettet. Afvej en ny portion."
        },
        kolonner: { s0: "målekolben med calciumioner" },
        stopur: { gaar: "Vent, og se, om den blå farve bliver.", faerdig: "Den blå farve er blevet.", vaek: "Det rødlige skær kom igen. Tilsæt én dråbe mere." },
        formelt: { vask: "Rester med eriochromsort T hører til i affaldsbeholderen.", dab: "Saltsyre og ammoniak på huden skylles af med meget vand." },
        galt: {
            forkertGlas: ["Calciumcarbonaten skulle i bægerglasset. Her bliver den bare liggende på bunden.",
                "Calciumcarbonaten er havnet i det forkerte glas. Bægerglasset venter stadig."],
            udenPuffer: ["Ammoniakpufferen står stadig på hylden. Uden den skifter indikatoren ikke farve, uanset hvor længe titreringen varer.",
                "pH skal være 10. Det bliver den ikke af sig selv."],
            udenIndikator: ["Der mangler indikator. En farveløs kolbe, der bliver ved med at være farveløs, siger ikke så meget.",
                "Eriochromsort T står stadig på hylden. Omslaget bliver svært at se uden den."],
            megetIndikator: ["En lille spatelspids var nok. Nu er indholdet så mørkt, at det kan bruges som blæk.",
                "Der er kommet rigeligt med indikator i. Omslaget bliver ikke tydeligere af det."],
            overtitreret: ["Kolben har været blå længe. Resten af EDTA er tilsat for syns skyld.",
                "Et kort klik på hanen giver én dråbe. Den mulighed bliver som regel opdaget lidt for sent."]
        },
        regn: {
            overskrifter: { b: "Del 1: Koncentrationen af EDTA", e: "Del 2: Vandets hårdhed" },
            venter: { b: "Beregningen kan laves, når titreringen af calciumcarbonat står i skemaet.",
                      e: "Beregningen kan laves, når koncentrationen af EDTA er beregnet, og forbruget til postevand står i skemaet." },
            opgaver: {
                ncal: { spm: "Trin 1: Hvad er stofmængden af den afvejede calciumcarbonat?", info: "Molarmassen for calciumcarbonat er 100,09 g/mol.", hint: "Stofmængden er massen divideret med molarmassen." },
                ncap: { spm: "Trin 2: Hvad er stofmængden af calciumioner i kolbe 1?", info: "1 mol calciumcarbonat giver 1 mol calciumioner. De var opløst i 250 mL, og 25,00 mL blev pipetteret over i kolbe 1.", hint: "Kun en del af calciumionerne kom med over i kolbe 1. Gang stofmængden med det pipetterede volumen, og divider med volumenet af målekolben." },
                ned: { spm: "Trin 3: Hvad er stofmængden af EDTA, der reagerer med calciumionerne?", info: "Reaktionen er " + RCA + "." },
                c1: { spm: "Trin 4: Hvad er koncentrationen af EDTA?", hint: "Koncentrationen er stofmængden divideret med volumenet af EDTA fra buretten." },
                c2: { spm: "Hvad er koncentrationen af EDTA ifølge den ekstra titrering?", info: "Stofmængden af EDTA er den samme, for der er igen brugt 25,00 mL fra målekolben.", hint: "Koncentrationen er stofmængden divideret med volumenet af EDTA fra buretten." },
                cgen: { spm: "Hvad er gennemsnittet af de to koncentrationer af EDTA?", hint: "Læg koncentrationerne sammen, og divider med 2." },
                nedt: { spm: "Trin 1: Hvad er stofmængden af EDTA, der er tilsat fra buretten?", hint: "Stofmængden er koncentrationen ganget med volumenet." },
                nmet: { spm: "Trin 2: Hvad er den samlede stofmængde af Ca²⁺ og Mg²⁺ i kolben?", info: "Én EDTA-ion binder én metalion, uanset om det er Ca²⁺ eller Mg²⁺." },
                cmet: { spm: "Trin 3: Hvad er den samlede koncentration af Ca²⁺ og Mg²⁺ i vandet?", info: "Der blev pipetteret 50,00 mL postevand. Koncentrationen skal være i mmol/L, så stofmængden skrives i mmol.", hint: "Koncentrationen er stofmængden divideret med volumenet af postevand." },
                haard: { spm: "Trin 4: Hvad er vandets hårdhed i °dH?", info: "1 °dH svarer til en samlet koncentration af Ca²⁺ og Mg²⁺ på 0,178 mmol/L.", hint: "Hårdheden er koncentrationen i vandet divideret med den koncentration, der svarer til 1 °dH." }
            },
            navne: { m: "massen af calciumcarbonat", M: "molarmassen", ns: "stofmængden af calciumcarbonat", Vk: "volumenet af målekolben", Vp: "det pipetterede volumen",
                     ny: "stofmængden af EDTA", v1: "forbruget af EDTA til calciumcarbonat", v2: "forbruget i den ekstra titrering", c1: "koncentrationen fra den første titrering", c2: "koncentrationen fra den ekstra titrering",
                     c: "koncentrationen af EDTA", V: "forbruget af EDTA til postevand", nm: "stofmængden af Ca²⁺ og Mg²⁺", Vv: "volumenet af postevand", cm: "koncentrationen af Ca²⁺ og Mg²⁺", grad: "koncentrationen, der svarer til 1 °dH" },
            eksempler: { mmol: "fx 0,425 mmol" }, omregnet: { mmol: "fx 0,425 mmol" },
            flaskeC: "På flasken står der ca. 0,01 M.",
            slutE: "Forsøget giver {x} °dH, og vandværket oplyser 20 °dH. Vandet er hårdt.",
            slutEstor: "Resultatet ligger langt fra vandværkets tal. Fejlen må findes i titreringerne eller i afmålingen af vandet."
        },
        skema: { m: "Masse af calciumcarbonat i målekolben (g)", b: "Calciumcarbonat", p: "Postevand" }
    });
}());
