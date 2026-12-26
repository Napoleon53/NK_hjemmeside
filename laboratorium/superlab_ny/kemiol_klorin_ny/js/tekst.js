/* =====================================================================
   tekst.js - teksten til "Iodometrisk titrering: Hypochlorit i klorin"

   Ordene er vejledningens (Kemiolympiaden, oevelse 2). Det, der er ens i
   oevelse 2-4, staar i kemiol_faelles/js/faellestekst.js. Den afstemte
   reaktion mellem iodid og oxidationsmidlet staar ikke her: eleven
   afstemmer den selv i journalen.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, broek = NK.broek;
    var RX = "I₂(aq) + 2 S₂O₃²⁻(aq) → 2 I⁻(aq) + S₄O₆²⁻(aq)";
    var STIV = { kort: "Tilsæt omkring 5 dråber stivelse", tekst: "Farven er lysegul, så der er kun lidt diiod tilbage. Tilsæt omkring 5 dråber stivelse. Farven bliver blåsort.",
        hint: "Træk dråbeflasken med stivelse til kolben, og klik på pilen, til der er faldet omkring 5 dråber." };
    var SLUT = "Tilsæt én dråbe ad gangen med korte klik på hanen. Vent, og se, om den blåsorte farve kommer igen.";

    NK.TEKST = NK.flet({ titrant: "natriumthiosulfat", std: "kaliumiodat", stdb: "kaliumiodaten", stam: "kaliumiodaten", proeve: "klorin", flade: "bunden af menisken" }, {
        titel: "Klorin",
        "top-ligning": "I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻",
        "intro-titel": "Iodometrisk titrering: Hypochlorit i klorin",
        "intro-formaal": "Forsøget bestemmer, hvor meget natriumhypochlorit, NaClO, der er i klorin.",
        "intro-trin": [
            "Del 1: Koncentrationen af natriumthiosulfat bestemmes ved at titrere diiod, der er dannet af en afvejet portion kaliumiodat.",
            "Del 2: Hypochlorit i 2,00 mL klorin danner diiod, og det titreres på samme måde.",
            "Hver del har først en udførelse og derefter en beregning. Under beregningen kan titreringen gentages, men det er frivilligt."
        ],
        "intro-uheld": "Brug briller. Klorin er ætsende og danner giftig dichlor med syre. Kom altid kaliumiodid i kolben før syren.",

        "teori-titel": "Teori",
        "teori-indhold": [
            { overskrift: "Koncentrationen af natriumthiosulfat" },
            "En opløsning af natriumthiosulfat ændrer sig langsomt, når den står. Koncentrationen bestemmes derfor med kaliumiodat, KIO₃, som er et rent, fast stof, der kan afvejes præcist.",
            "Iodat oxiderer iodid til diiod i sur opløsning. Diiod farver opløsningen brun. Der er tilsat rigeligt kaliumiodid, så det er mængden af iodat, der bestemmer, hvor meget diiod der dannes.",
            "Diiod titreres med thiosulfat, som reducerer diiod til iodid igen:",
            { ligning: RX },
            { overskrift: "Hypochlorit i klorin" },
            "Det virksomme stof i klorin er hypochlorit, ClO⁻. Man kan ikke se på opløsningen, hvornår hypochlorit er brugt op. Hypochlorit omdannes derfor først til diiod, som har en tydelig farve. Jo mere hypochlorit der er i klorinen, jo mere diiod dannes der.",
            { overskrift: "Stivelse viser omslaget" },
            "Den sidste rest af diiod er kun svagt gul. Stivelse og diiod giver tilsammen en blåsort farve, som forsvinder, når det sidste diiod er brugt.",
            "Stivelsen tilsættes først, når opløsningen er lysegul. Er der meget diiod, binder stivelsen det så godt, at farven forsvinder for langsomt."
        ],
        afsnit: { del1: "Koncentrationen af natriumthiosulfat", del2: "Hypochlorit i klorinen" },

        formaal: {
            linje: { del1: "Del 1: Bestem den præcise koncentration af natriumthiosulfat", del2: "Del 2: Bestem klorinens indhold af natriumhypochlorit" },
            nu: { del1: "Der står ca. 0,1 M på flasken med natriumthiosulfat, men det tal er ikke præcist.",
                  del2: "Diiod fra klorinen titreres med natriumthiosulfat, {c}." },
            kaede: [["Del 1", "Bestem den præcise koncentration af natriumthiosulfat"], ["Del 2", "Brug den til at bestemme indholdet af natriumhypochlorit i klorin"]],
            dele: {
                del1: { titel: "Del 1", begynd: "Begynd Del 1", trin: [
                    { titel: "Bestem den præcise koncentration af natriumthiosulfat", tekst: [
                        "På flasken med natriumthiosulfat, Na₂S₂O₃, står der <b>ca.</b> 0,1 M. Tallet er ikke præcist, for koncentrationen ændrer sig langsomt, når flasken står.",
                        { kaede: 0 },
                        "Er koncentrationen af natriumthiosulfat upræcis, bliver resultatet for klorinen i Del 2 det også."
                    ] },
                    { titel: "Kaliumiodat danner diiod", tekst: [
                        "Kaliumiodat, KIO₃, kan afvejes præcist. I sur opløsning oxiderer iodat, IO₃⁻, iodid til diiod, I₂, som er brunt.",
                        "Diiod titreres med thiosulfat fra buretten, og farven forsvinder:",
                        { ligning: RX }
                    ] },
                    { titel: "Stivelse gør omslaget tydeligt", tekst: [
                        "Titrér først til lysegul. Tilsæt så stivelse, og farven bliver blåsort.",
                        "Titreringen er færdig, når den blåsorte farve lige forsvinder, og kolben bliver ved med at være farveløs."
                    ] }
                ] },
                del2: { titel: "Del 2", begynd: "Begynd Del 2", trin: [
                    { titel: "Del 1 er færdig", tekst: [
                        "Koncentrationen af natriumthiosulfat er bestemt med kaliumiodat:",
                        { tal: "c(Na₂S₂O₃) = {c}" },
                        "Koncentrationen ganget med forbruget fra buretten giver stofmængden af thiosulfat. Derfra kan der regnes tilbage til hypochlorit."
                    ] },
                    { titel: "Hypochlorit omdannes til diiod", tekst: [
                        "Klorin blandes med rigeligt kaliumiodid og syre. Hypochlorit, ClO⁻, oxiderer iodid til diiod, som titreres på samme måde som i Del 1.",
                        "<b>Kaliumiodid skal i kolben før syren.</b> Uden iodid danner klorin og syre giftig dichlor."
                    ] }
                ] }
            }
        },

        /* Forstå forsøget (kemiol_faelles/js/forstaa.js): svaret uden hint er det rigtige */
        forstaa: {
            om: "8 korte spørgsmål om farverne og kemien i titreringen.",
            kan: ["Forklare farverne brun, lysegul og blåsort", "Forklare, hvorfor stivelsen først kommer i til sidst", "Vurdere, hvad en fejl betyder for resultatet"],
            spm: [
                { sp: "Hvilket stof farver kolben brun?", figur: [{ mM: { "I2": 20 } }],
                  valg: [{ t: "Diiod, I₂" }, { t: "Iodid, I⁻", hint: "Iodid er farveløst. Kaliumiodid i vand ligner rent vand." }, { t: "Thiosulfat, S₂O₃²⁻", hint: "Thiosulfat er farveløst. Se på buretten." }],
                  efter: "Iodid omdannes til diiod, når det reagerer med iodat eller hypochlorit. Diiod er brunt." },
                { sp: "Hvorfor bliver den brune farve lysere under titreringen?", figur: [{ mM: { "I2": 20 }, navn: "Før" }, { mM: { "I2": 5 }, navn: "Undervejs" }],
                  valg: [{ t: "Thiosulfat omdanner diiod til iodid, som er farveløst" }, { t: "Diiod fordamper fra kolben", hint: "Farven bliver kun lysere, når der løber natriumthiosulfat ned i kolben." }, { t: "Diiod bliver fortyndet af væsken fra buretten", hint: "Der kommer kun lidt væske til. Det kan ikke fjerne farven helt, så der må ske en reaktion." }],
                  efter: "Jo mere thiosulfat der er tilsat, jo mindre diiod er der tilbage, og jo lysere er farven." },
                { sp: "Hvornår skal stivelsen i kolben?",
                  valg: [{ t: "Brun", mM: { "I2": 20 }, hint: "Her er der meget diiod. Stivelsen binder det så godt, at den blåsorte farve forsvinder for langsomt." }, { t: "Lysegul", mM: { "I2": 1.3 } }, { t: "Farveløs", mM: { "I-": 20 }, hint: "Her er alt diiod brugt, så titreringen er allerede gået for langt." }],
                  efter: "Når farven er lysegul, er der kun lidt diiod tilbage. Så forsvinder den blåsorte farve hurtigt ved omslaget." },
                { sp: "Hvilken farve får den lysegule kolbe, når stivelsen kommer i?",
                  valg: [{ t: "Farveløs", mM: { "I-": 20 }, hint: "Der er stadig diiod i kolben, og stivelse gør det lettere at se." }, { t: "Brun", mM: { "I2": 20 }, hint: "Brun er farven af meget diiod. Stivelse og diiod har sammen en helt anden farve." }, { t: "Blåsort", mM: { "stivelseI2": 0.3 } }],
                  efter: "Stivelse og diiod har sammen en blåsort farve. Den er meget lettere at se end den lysegule." },
                { sp: "Hvad viser det, når den blåsorte farve forsvinder?", figur: [{ mM: { "stivelseI2": 0.3 }, navn: "Før omslaget" }, { mM: { "I-": 20 }, navn: "Ved omslaget" }],
                  valg: [{ t: "Al diiod er brugt" }, { t: "Al stivelsen er brugt", hint: "Stivelsen er i kolben endnu. Den blåsorte farve kræver både stivelse og diiod." }, { t: "Al iodid er brugt", hint: "Der bliver dannet iodid under titreringen, så der er rigeligt af det." }],
                  efter: "Uden diiod har stivelsen ingen farve. Derfor er titreringen færdig." },
                { sp: "I Del 2 skal kaliumiodid i kolben før svovlsyren. Hvorfor?",
                  valg: [{ t: "Klorin og syre danner giftig dichlor, hvis der ikke er iodid" }, { t: "Kaliumiodid kan ikke opløses i syre", hint: "Kaliumiodid er letopløseligt, også i syre. Problemet er klorinen." }, { t: "Svovlsyren fordamper, hvis den kommer i først", hint: "Svovlsyre fordamper ikke. Problemet er klorinen." }],
                  efter: "Når der er rigeligt iodid, bliver der dannet diiod i stedet for dichlor." },
                { sp: "I Del 2 kommer der 5 spatelfulde kaliumiodid i kolben i stedet for 3. Hvad sker der med forbruget fra buretten?",
                  valg: [{ t: "Forbruget er det samme" }, { t: "Forbruget bliver større", hint: "Der bliver ikke dannet mere diiod, for mængden af hypochlorit er den samme." }, { t: "Forbruget bliver mindre", hint: "Al hypochlorit bliver stadig omdannet, så der er lige så meget diiod at titrere." }],
                  efter: "Kaliumiodid er i overskud. Det er hypochlorit, der bestemmer, hvor meget diiod der dannes." },
                { sp: "I Del 2 løber der 1 mL for meget ned fra buretten efter omslaget. Hvad sker der med det beregnede indhold af natriumhypochlorit?",
                  valg: [{ t: "Det bliver for højt" }, { t: "Det bliver for lavt", hint: "Et større forbrug giver en større stofmængde af thiosulfat i beregningen." }, { t: "Det bliver det samme", hint: "Forbruget fra buretten bruges direkte i beregningen." }],
                  efter: "Forbruget bliver for stort. Så ser det ud, som om der var mere diiod og dermed mere hypochlorit." }
            ]
        },

        trin: {
            afvej1: { kort: "Afvej 0,650-0,750 g kaliumiodat", tekst: "Afvej 0,650-0,750 g kaliumiodat, KIO₃, i vejebåden. Det er omkring 4 spatelfulde.",
                hint: "Træk glasset med kaliumiodat til vejebåden, og skriv massen i feltet Fyld op til. Et klik på pilen giver en spatelfuld mere. Viser vægten over 0,750 g, tømmes vejebåden i affaldsbeholderen, og der afvejes igen." },
            portion1: { kort: "Hæld kaliumiodaten i målekolben", tekst: "Hæld kaliumiodaten fra vejebåden ned i målekolben på 250 mL.",
                hint: "Træk vejebåden til målekolben. Målekolben er den runde kolbe med den lange, smalle hals." },
            skyl1: { kort: "Sprøjt vand i vejebåden", tekst: "Der sidder stadig lidt kaliumiodat i vejebåden. Det er vejet med og skal også ned i målekolben. Sprøjt derfor lidt demineraliseret vand i vejebåden.",
                hint: "Træk sprøjteflasken med vand til vejebåden, og slip." },
            skylv1: { kort: "Hæld skyllevandet ned i målekolben", tekst: "Hæld skyllevandet fra vejebåden ned i målekolben.", hint: "Træk vejebåden til målekolben, og slip." },
            halvt: { kort: "Fyld målekolben halvt, og opløs saltet", tekst: "Fyld målekolben halvt op med demineraliseret vand, og vent, til kaliumiodaten er opløst.",
                hint: "Træk sprøjteflasken til målekolben, og skriv 125 i feltet Fyld op til." },
            maerke: { kort: "Fyld målekolben til mærket", tekst: "Fyld målekolben til mærket med demineraliseret vand fra sprøjteflasken. Mærket sidder på den smalle hals og viser 250 mL.",
                hint: "Træk sprøjteflasken med vand til målekolben, og slip. Skriv derefter 250 i feltet Fyld op til." },
            pip25: { kort: "Pipettér kaliumiodat over i kolbe 1", tekst: "Pipettér 25,00 mL fra målekolben med kaliumiodat over i kolbe 1.",
                hint: "Tag proppen af målekolben med et klik. Træk fuldpipetten på 25 mL til målekolben, og klik derefter på kolbe 1." },
            ki1: { kort: "Tilsæt omkring 1,5 g kaliumiodid", tekst: "Tilsæt omkring 1,5 g kaliumiodid, KI, til kolbe 1. Det er 3 spatelfulde. Mængden behøver ikke at være præcis, for der skal bare være overskud af iodid.",
                hint: "Glasset med kaliumiodid står på hylden. Træk det til kolben, og klik på pilen, til der er 3 spatelfulde i." },
            syre1: { kort: "Tilsæt 10 mL svovlsyre", tekst: "Mål 10 mL svovlsyre op i måleglasset, og hæld det i kolbe 1. Der dannes diiod, som farver kolben brun.",
                hint: "Træk flasken med svovlsyre til måleglasset, og skriv 10 i feltet Fyld op til. Træk derefter måleglasset til kolbe 1." },
            klar1: { kort: "Stil kolbe 1 under buretten", tekst: "Stil kolbe 1 på magnetomrøreren under buretten, og tænd omrøreren.",
                hint: "Omrøreren er den flade kasse under buretten. Affaldsbægeret bliver flyttet til side. Klik på omrøreren for at tænde den." },
            gul1: { kort: "Titrér til lysegul", tekst: "Hold hanen på buretten nede for at titrere. Stop, når den brune farve er blevet lysegul.",
                hint: "Hold hanen nede til de første 15 mL. Kig derefter på farven, og tilsæt lidt ad gangen." },
            stiv1: STIV,
            titrer1: { kort: "Titrér, til den blåsorte farve forsvinder", tekst: "Titrér videre med én dråbe ad gangen, til den blåsorte farve lige forsvinder.", hint: SLUT },
            klar2: { kort: "Gør kolben klar til den ekstra titrering",
                tekst: "Fyld først buretten igen. Pipettér igen 25,00 mL fra målekolben med kaliumiodat over i en ren kolbe. Tilsæt omkring 1,5 g kaliumiodid og derefter 10 mL svovlsyre, og stil kolben under buretten.",
                hint: "En brugt kolbe tømmes i affaldsbeholderen. Både kaliumiodat, kaliumiodid og svovlsyre skal være i kolben." },
            titrer2: { kort: "Titrér til farveløs", tekst: "Titrér til lysegul, tilsæt omkring 5 dråber stivelse, og titrér videre, til den blåsorte farve lige forsvinder.",
                hint: "Forbruget bliver tæt på det i den første titrering. " + SLUT },
            regnc: { kort: "Beregn koncentrationen af natriumthiosulfat", tekst: "Beregn koncentrationen af natriumthiosulfat ud fra titreringen af kaliumiodat. Beregningen står i journalen.", hint: "Tryk på knappen Åbn journalen." },

            ki3: { kort: "Kom kaliumiodid og vand i en ren kolbe", tekst: "Kom omkring 1,5 g kaliumiodid, som er 3 spatelfulde, og 25 mL demineraliseret vand i en ren kolbe.",
                hint: "Træk glasset med kaliumiodid til den rene kolbe, og klik på pilen, til der er 3 spatelfulde i. Træk derefter sprøjteflasken til kolben, og skriv 25 i feltet Fyld op til." },
            pip2: { kort: "Pipettér 2,00 mL klorin i kolben", tekst: "Pipettér 2,00 mL klorin ned i kolben med kaliumiodid.",
                hint: "Træk fuldpipetten på 2 mL til flasken med klorin. Klik derefter på kolben med kaliumiodid." },
            syre3: { kort: "Tilsæt 10 mL svovlsyre", tekst: "Mål 10 mL svovlsyre op i måleglasset, og hæld det i kolben. Syren kommer sidst i, så klorinen ikke danner dichlor.",
                hint: "Træk flasken med svovlsyre til måleglasset, og skriv 10 i feltet Fyld op til. Træk derefter måleglasset til kolben." },
            klar3: { kort: "Stil kolben under buretten", tekst: "Stil kolben med klorin på magnetomrøreren under buretten, og tænd omrøreren.", hint: "Træk kolben til omrøreren. Klik på omrøreren for at tænde den." },
            gul3: { kort: "Titrér til lysegul", tekst: "Titrér, til den brune farve er blevet lysegul.", hint: "Hold hanen nede til de første 18 mL. Kig derefter på farven, og tilsæt lidt ad gangen." },
            stiv3: STIV,
            titrer3: { kort: "Titrér, til den blåsorte farve forsvinder", tekst: "Titrér videre med én dråbe ad gangen, til den blåsorte farve lige forsvinder.", hint: SLUT },
            klar4: { kort: "Gør kolben klar til den ekstra titrering",
                tekst: "Fyld først buretten igen. Kom igen omkring 1,5 g kaliumiodid og 25 mL demineraliseret vand i en ren kolbe. Pipettér 2,00 mL klorin ned i den, og tilsæt til sidst 10 mL svovlsyre. Stil kolben under buretten.",
                hint: "En brugt kolbe tømmes i affaldsbeholderen. Kaliumiodid skal i kolben før syren." },
            titrer4: { kort: "Titrér til farveløs", tekst: "Titrér til lysegul, tilsæt omkring 5 dråber stivelse, og titrér videre, til den blåsorte farve lige forsvinder.",
                hint: "Forbruget bliver tæt på det i den første titrering. " + SLUT },
            regne: { kort: "Beregn klorinens indhold", tekst: "Beregn koncentrationen af natriumhypochlorit i klorinen, og omregn den til gram pr. liter. Beregningerne står i journalen.", hint: "Tryk på knappen Åbn journalen." }
        },
        rigtigt: {
            afvej1: ["Massen er rigtig", "boble"], portion1: ["Kaliumiodaten er i målekolben", "maalekolbe"], skyl1: ["Der er vand i vejebåden", "baad"],
            skylv1: ["Al kaliumiodaten er i målekolben", "maalekolbe"], halvt: ["Kaliumiodaten er opløst", "maalekolbe"],
            pip25: ["Kaliumiodaten er afmålt", "kolbe1"], ki1: ["Kaliumiodid er tilsat", "kolbe1"], syre1: ["Der er dannet diiod", "kolbe1"], klar1: ["Kolben er klar", "glas"],
            gul1: ["Farven er lysegul", "glas"], stiv1: ["Stivelsen er tilsat", "glas"], regnc: ["Koncentrationen er bestemt", "midt"],
            ki3: ["Kolben er klar til klorin", "kolbe2"], pip2: ["Klorinen er afmålt", "kolbe2"], syre3: ["Der er dannet diiod", "kolbe2"], klar3: ["Kolben er klar", "glas"],
            gul3: ["Farven er lysegul", "glas"], stiv3: ["Stivelsen er tilsat", "glas"], regne: ["Indholdet af natriumhypochlorit er bestemt", "midt"]
        },
        pil: { haeld: "Hæld kaliumiodaten herned", halvt: "Tilsæt vand her", ki: "Kom kaliumiodid heri", stiv: "Dryp stivelse herned" },
        /* Sikker vejledning: det, der er saerligt for denne oevelse */
        sikker: {
            stof: { syreb: ["svovlsyre", "svovlsyren", "Iodat og iodid reagerer kun, når der er syre i kolben. Så dannes der diiod."],
                    syree: ["svovlsyre", "svovlsyren", "Syren kommer sidst i, så klorinen ikke danner dichlor."] },
            vand: "Kom 25 mL vand heri",
            led: {
                ki: "Tilsæt omkring 1,5 g kaliumiodid, KI, til {glas}. Det er 3 spatelfulde. Mængden behøver ikke at være præcis.",
                vand: "Kom 25 mL demineraliseret vand i {glas}. Skriv 25 i feltet, og tryk Fyld.",
                klorin: ["Der skal 2,00 mL klorin i {glas}. Træk først fuldpipetten på 2 mL til flasken med klorin.", "Fuldpipetten er fyldt med klorin. Tøm den i {glas}."],
                gul: "Titrér, til den brune farve er blevet lysegul.",
                stiv: "Farven er lysegul, så der er kun lidt diiod tilbage. Tilsæt omkring 5 dråber stivelse til {glas}.",
                faerdig: "Titrér med én dråbe ad gangen, til den blåsorte farve lige forsvinder."
            }
        },
        skala: { navne: ["brun", "gul", "lysegul"], nu: ["Farven er stadig brun. Titrér videre.", "Farven er gul. Tilsæt lidt mere natriumthiosulfat.", "Farven er lysegul. Stop her."] },
        felter: { s0m: { spm: "Hvad er massen af den afvejede kaliumiodat?", enhed: "g", dec: 3, eks: "fx 1,284" } },
        maaling: {
            vaegtLidt: "Vægten viser under 0,650 g. Der skal mere kaliumiodat i vejebåden.",
            vaegtMeget: "Vægten viser over 0,750 g. Tøm vejebåden i affaldsbeholderen, og afvej en ny portion.",
            forkertB: "Kolben under buretten skal indeholde 25,00 mL fra målekolben med kaliumiodat.",
            forkertE: "Kolben under buretten skal indeholde 2,00 mL klorin.",
            ingenKI: "Der mangler kaliumiodid i kolben.", ingenSyre: "Der mangler svovlsyre i kolben.",
            klorVaek: "Klorinen fik syre, før der var kaliumiodid i kolben. Noget af hypochloritten er blevet til dichlor. Lav en ny prøve.",
            farve: "Kolben skal være farveløs, efter at stivelsen er tilsat.",
            tabtS: "Den afvejede kaliumiodat er væk. Massen er slettet. Afvej en ny portion."
        },
        kolonner: { s0: "målekolben med kaliumiodat" },
        stopur: { gaar: "Vent, og se, om den blåsorte farve kommer igen.", faerdig: "Kolben bliver ved med at være farveløs.", vaek: "Den blåsorte farve kom igen. Tilsæt én dråbe mere." },
        formelt: { vask: "Rester med diiod hører til i affaldsbeholderen.", dab: "Klorin og svovlsyre på huden skylles af med meget vand." },
        galt: {
            forkertGlas: ["Kaliumiodaten skulle i målekolben. Den er let at kende på halsen, der er lang og smal af en grund.",
                "Kaliumiodaten er havnet i det forkerte glas. Målekolben venter stadig."],
            syreFoerst: ["Klorin og syre giver dichlor. Den duft er ikke en del af forsøget. Kaliumiodid skal i kolben først.",
                "Dichlor blev brugt som gas i første verdenskrig. Her kommer kaliumiodid i kolben før syren."],
            tidligStivelse: ["Stivelsen kom i, mens kolben stadig var brun. Alt er nu blåsort, og det bliver det ved med længe.",
                "Vejledningen sagde lysegul før stivelse. Rækkefølgen var ikke et forslag."],
            udenStivelse: ["Kolben er næsten farveløs, og stivelsen står stadig på hylden. Omslaget bliver svært at se uden den.",
                "Stivelsen skal i, før det sidste diiod er væk. Ellers er der intet at farve."],
            overtitreret: ["Den blåsorte farve forsvandt for et godt stykke tid siden. Resten af natriumthiosulfaten er tilsat for syns skyld.",
                "Et kort klik på hanen giver én dråbe. Den mulighed bliver som regel opdaget lidt for sent."],
            ufortyndet: ["Så meget klorin kræver langt mere natriumthiosulfat, end der er plads til i buretten. 2,00 mL er nok.",
                "Der er rigeligt klorin i kolben. Resten er beregnet til badeværelset."]
        },
        regn: {
            overskrifter: { b: "Del 1: Koncentrationen af natriumthiosulfat", e: "Del 2: Natriumhypochlorit i klorinen" },
            venter: { b: "Beregningen kan laves, når titreringen af kaliumiodat står i skemaet.",
                      e: "Beregningen kan laves, når koncentrationen af natriumthiosulfat er beregnet, og forbruget til klorin står i skemaet." },
            opgaver: {
                afio3: { spm: "Trin 1: Afstem reaktionen mellem iodat og iodid i sur opløsning.",
                    info: "I iodat har I oxidationstallet +V, i iodid −I og i diiod 0. Afstem først, så stigningen og faldet i oxidationstal er lige store. Afstem derefter ladningen med H⁺ og hydrogen med H₂O." },
                nkio: { spm: "Trin 2: Hvad er stofmængden af den afvejede kaliumiodat?", info: "Molarmassen for kaliumiodat er 214,00 g/mol.", hint: "Stofmængden er massen divideret med molarmassen." },
                ckio: { spm: "Trin 3: Hvad er koncentrationen af kaliumiodat i målekolben?", info: "Målekolben rummer 250 mL.", hint: "Koncentrationen er stofmængden divideret med volumenet af målekolben." },
                nio3: { spm: "Trin 4: Hvad er stofmængden af iodat i kolbe 1?", info: "Der blev pipetteret 25,00 mL over i kolben.", hint: "Stofmængden er koncentrationen ganget med det volumen, der blev pipetteret." },
                ni2: { spm: "Trin 5: Hvad er stofmængden af diiod, der dannes i kolben?", forhold: "Hvor mange mol diiod dannes der af 1 mol iodat?",
                    forholdFejl: "Se på koefficienterne foran IO₃⁻ og I₂ i det afstemte reaktionsskema i trin 1." },
                nthio: { spm: "Trin 6: Hvad er stofmængden af thiosulfat, der reagerer med diiod?", info: "Reaktionen i titreringen er " + RX + ".", forhold: "Hvor mange mol thiosulfat reagerer med 1 mol diiod?",
                    forholdFejl: "Se på koefficienterne foran I₂ og S₂O₃²⁻ i reaktionsskemaet." },
                c1: { spm: "Trin 7: Hvad er koncentrationen af natriumthiosulfat?", hint: "Koncentrationen er stofmængden divideret med volumenet af natriumthiosulfat fra buretten." },
                c2: { spm: "Hvad er koncentrationen af natriumthiosulfat ifølge den ekstra titrering?", info: "Stofmængden af thiosulfat er den samme, for der er igen brugt 25,00 mL fra målekolben.",
                    hint: "Koncentrationen er stofmængden divideret med volumenet af natriumthiosulfat fra buretten." },
                cgen: { spm: "Hvad er gennemsnittet af de to koncentrationer af natriumthiosulfat?", hint: "Læg koncentrationerne sammen, og divider med 2." },
                afclo: { spm: "Trin 1: Afstem reaktionen mellem hypochlorit og iodid i sur opløsning.",
                    info: "I hypochlorit har Cl oxidationstallet +I, og i chlorid −I. Afstem ladningen med H⁺ og hydrogen med H₂O." },
                nth: { spm: "Trin 2: Hvad er stofmængden af thiosulfat, der er tilsat fra buretten?", hint: "Stofmængden er koncentrationen ganget med volumenet." },
                ni: { spm: "Trin 3: Hvad er stofmængden af diiod, der var i kolben?", info: "Reaktionen i titreringen er " + RX + ".", forhold: "Hvor mange mol diiod reagerer med 1 mol thiosulfat?",
                    forholdFejl: "Der bruges 2 mol thiosulfat til 1 mol diiod." },
                nclo: { spm: "Trin 4: Hvad er stofmængden af hypochlorit i kolben?", info: "Se på koefficienterne foran ClO⁻ og I₂ i reaktionsskemaet i trin 1." },
                cclo: { spm: "Trin 5: Hvad er koncentrationen af natriumhypochlorit i klorinen?", info: "Der blev pipetteret 2,00 mL klorin over i kolben.", hint: "Koncentrationen er stofmængden divideret med volumenet af klorin." },
                gam: { spm: "Trin 6: Hvad er massekoncentrationen af natriumhypochlorit i klorinen?", info: "Molarmassen for natriumhypochlorit er 74,44 g/mol.", hint: "Massekoncentrationen er koncentrationen ganget med molarmassen." }
            },
            navne: { m: "massen af kaliumiodat", M: "molarmassen", ns: "stofmængden af kaliumiodat", Vk: "volumenet af målekolben", cs: "koncentrationen af kaliumiodat", Vp: "det pipetterede volumen",
                     nt: "stofmængden af thiosulfat", v1: "forbruget af natriumthiosulfat til kaliumiodat", v2: "forbruget i den ekstra titrering", c1: "koncentrationen fra den første titrering", c2: "koncentrationen fra den ekstra titrering",
                     c: "koncentrationen af natriumthiosulfat", V: "forbruget af natriumthiosulfat til klorin", nk: "stofmængden af hypochlorit", Vkl: "volumenet af klorin", ck: "koncentrationen af natriumhypochlorit", Mk: "molarmassen" },
            flaskeC: "På flasken står der ca. 0,1 M.",
            slutE: "Forsøget giver {x} g/L, og på flasken står der 45 g/L. Resultatet ligger {y} % fra flasken.",
            slutEstor: "Afvigelsen er større end de små udsving, der er mellem flasker med klorin. Fejlen må findes i titreringerne eller i afmålingen af klorin."
        },
        skema: { m: "Masse af kaliumiodat i målekolben (g)", b: "Kaliumiodat", p: "Klorin" }
    });
}());
