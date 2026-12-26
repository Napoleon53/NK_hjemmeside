/* =====================================================================
   tekst.js - al teksten til "Syre-basetitrering: Eddikesyre i eddike"

   Ordene er vejledningens (Kemiolympiaden, oevelse 1), saa eleven kan
   have papiret ved siden af. Hver tekst naevner selv det, den handler
   om. Decimaler med komma her, for det er prosa.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    function broek(o, u) { return '<span class="broek"><span>' + o + "</span><span>" + u + "</span></span>"; }
    NK.broek = broek;

    var RX_BENZ = "C₆H₅COOH(aq) + OH⁻(aq) → C₆H₅COO⁻(aq) + H₂O(l)";
    var RX_EDDIKE = "CH₃COOH(aq) + OH⁻(aq) → CH₃COO⁻(aq) + H₂O(l)";

    NK.TEKST = {
        "titel": "Eddikesyre i eddike",
        "top-ligning": RX_EDDIKE,

        /* ----- Introen --------------------------------------------------- */
        "intro-titel": "Syre-basetitrering: Eddikesyre i eddike",
        "intro-formaal": "Forsøget bestemmer, hvor meget eddikesyre der er i husholdningseddike, og hvad pK<sub>s</sub> er for eddikesyre. Resultaterne sammenlignes med flasken og med tabelværdien.",
        "intro-trin": [
            "Del 1: Koncentrationen af natriumhydroxid bestemmes ved at titrere en afvejet portion benzoesyre.",
            "Del 2: 2,00 mL husholdningseddike titreres. Eddiken kan også fortyndes først, men det er frivilligt.",
            "Under titreringen i Del 2 måler et pH-meter hele tiden pH. Målingerne bliver til en titrerkurve, hvor ækvivalenspunktet og pK<sub>s</sub> aflæses.",
            "Hver del har først en udførelse og derefter en beregning. Under beregningen kan titreringen gentages, men det er frivilligt."
        ],
        "intro-uheld": "Brug briller. Natriumhydroxid er ætsende, især for øjnene. Ethanol er brændbar.",

        /* ----- Teorien --------------------------------------------------- */
        "teori-titel": "Teori",
        "teori-indhold": [
            { overskrift: "Koncentrationen af natriumhydroxid" },
            "Fast natriumhydroxid optager vand og CO₂ fra luften. Koncentrationen på flasken er derfor kun omtrentlig og må bestemmes med et stof, der kan afvejes præcist. Her bruges benzoesyre, som er en svag syre med M = 122,12 g/mol.",
            { ligning: RX_BENZ },
            "Benzoesyre er tungtopløselig i vand og opløses derfor i 50 % ethanol.",
            { overskrift: "Eddikens indhold af eddikesyre" },
            "Eddikesyren i 2,00 mL husholdningseddike kræver omkring 17 mL 0,1 M natriumhydroxid. Der hældes også vand i kolben, men vandet ændrer ikke stofmængden af eddikesyre, og volumenet af vand indgår ikke i beregningen.",
            "Eddiken kan også fortyndes 10 gange i en målekolbe først. Så titreres der på 25,00 mL af den fortyndede eddike.",
            { ligning: RX_EDDIKE },
            "I ækvivalenspunktet er stofmængden af tilsat hydroxid lig med stofmængden af syre fra begyndelsen. Opløsningen indeholder da acetat, som er en svag base, så pH er over 7. På titrerkurven er ækvivalenspunktet midt på det stejle stykke. Phenolphthalein skifter farve mellem pH 8 og 10 og dermed på det samme stykke.",
            { overskrift: "pK<sub>s</sub> ved halvækvivalens" },
            "Når halvdelen af eddikesyren er omdannet til acetat, er [CH₃COO⁻] = [CH₃COOH]. Pufferligningen giver:",
            { ligning: "pH = pK<sub>s</sub> + log" + broek("[CH₃COO⁻]", "[CH₃COOH]") + " = pK<sub>s</sub> + log(1) = pK<sub>s</sub>" },
            "Ved halvækvivalens er der tilsat halvdelen af forbruget. pK<sub>s</sub> er derfor pH på titrerkurven ved det volumen."
        ],

        "glas-tom-start": "Klik på et glas for at se indholdet.",

        /* ----- Afsnittene i vejledningen --------------------------------- */
        afsnit: {
            naoh: "Koncentrationen af natriumhydroxid",
            eddike: "Eddikesyre i eddiken og pKₛ"
        },
        dele: { udfoerelse: "Udførelse", beregning: "Beregning" },
        delbar: { naoh: "Del 1", eddike: "Del 2", faerdig: "færdig" },
        nuBeregning: "Udførelsen er færdig. Nu følger beregningen.",

        /* ----- Direkte til Del 2 (kemiol_faelles/js/spring.js) ------------ */
        spring: {
            knap: "Spring Del 1 over", sikker: "Ryd bordet, og spring Del 1 over",
            forklar: "Vil du kun lave Del 2, får du den præcise koncentration oplyst.",
            titel: "Del 1 er sprunget over",
            tekst: "Den præcise koncentration af natriumhydroxid er oplyst:",
            oplyst: "Del 1 er sprunget over. Koncentrationen er oplyst:",
            venter: "Beregningen kan laves, når forbruget i titreringen står i skemaet.",
            del: "sprunget over",
            fyldE: "Fyld buretten med natriumhydroxid. Dryp til omkring 0."
        },
        /* ----- Kortet om formaalet (js/formaal.js) ------------------------- */
        formaal: {
            /* De to linjer oeverst til venstre paa scenen: maalet med delen,
               og hvorfor */
            laes: "Læs mere",
            linje: { naoh: "Del 1: Bestem den præcise koncentration af NaOH",
                     eddike: "Del 2: Bestem eddikens indhold af eddikesyre og syrens pK<sub>s</sub>" },
            nu: { naoh: "Der står ca. 0,1 M på flasken med NaOH, men det tal er ikke præcist.",
                  eddike: "Eddiken titreres med NaOH, {c}, mens pH-meteret måler pH." },
            /* Forsoegets gang: { kaede: 0 } viser den med det foerste led fremhaevet */
            kaede: [["Del 1", "Bestem den præcise koncentration af NaOH"], ["Del 2", "Brug den til at bestemme indholdet af eddikesyre i eddike og pK<sub>s</sub> for eddikesyre"]],
            naeste: "Næste", luk: "Luk", nr: "{i} af {n}",
            dele: {
                naoh: { titel: "Del 1", begynd: "Begynd Del 1", trin: [
                    { titel: "Bestem den præcise koncentration af NaOH", tekst: [
                        "På flasken med natriumhydroxid, NaOH, står der <b>ca.</b> 0,1 M. Tallet er ikke præcist, for natriumhydroxid optager vand og CO₂ fra luften. Koncentrationen kan fx være 0,098 M eller 0,101 M.",
                        { kaede: 0 },
                        "Er koncentrationen af NaOH upræcis, bliver resultatet for eddiken i Del 2 det også."
                    ] },
                    { titel: "Benzoesyre kan afvejes præcist", tekst: [
                        "Benzoesyre er et rent, fast stof, der ikke optager vand eller CO₂ fra luften. Stofmængden kan derfor beregnes præcist ud fra massen.",
                        { ligning: RX_BENZ },
                        "Stofferne reagerer i forholdet 1:1. Når al benzoesyren har reageret, er der tilsat lige så stor en stofmængde natriumhydroxid."
                    ] },
                    { titel: "Farven viser, hvornår titreringen er færdig", tekst: [
                        "Phenolphthalein er farveløst, så længe der er benzoesyre tilbage i kolben. Når al benzoesyren har reageret, bliver kolben svagt lyserød, og farven er blivende.",
                        "Volumenet af natriumhydroxid aflæses på buretten, og koncentrationen kan beregnes:",
                        { ligning: "c(NaOH) = " + broek("n(NaOH)", "V(NaOH)") },
                        "Brug briller, for natriumhydroxid er ætsende."
                    ] }
                ] },
                eddike: { titel: "Del 2", begynd: "Begynd Del 2", trin: [
                    { titel: "Del 1 er færdig", tekst: [
                        "Koncentrationen af natriumhydroxid er bestemt med benzoesyre:",
                        { tal: "c(NaOH) = {c}" },
                        "Tallet skal bruges i Del 2. Koncentrationen ganget med forbruget fra buretten giver stofmængden af natriumhydroxid, og den er lig med stofmængden af eddikesyre."
                    ] },
                    { titel: "Den samme titrering giver to resultater", tekst: [
                        "Titreringen skal vise, hvor mange procent eddikesyre der er i husholdningseddike, og hvad pK<sub>s</sub> er for eddikesyre.",
                        { ligning: RX_EDDIKE },
                        "Stofferne reagerer i forholdet 1:1, så stofmængden af eddikesyre er lig med stofmængden af tilsat natriumhydroxid."
                    ] },
                    { titel: "pH-meteret måler under hele titreringen", tekst: [
                        "Målingerne af pH bliver til en titrerkurve. Ækvivalenspunktet er midt på det stejle stykke af kurven, og dér aflæses forbruget.",
                        "Halvækvivalens er dér, hvor halvdelen af eddikesyren har reageret. Her gælder:",
                        { ligning: "pH = pK<sub>s</sub>" },
                        "Begge dele aflæses på den samme kurve. pH-meteret skal først kalibreres i to puffere."
                    ] }
                ] }
            }
        },

        /* ----- Trinnene --------------------------------------------------- */
        trin: {
            fyld: { kort: "Fyld buretten med natriumhydroxid",
                tekst: "Fyld buretten med natriumhydroxid.",
                hint: "Træk flasken med natriumhydroxid til buretten, og slip. Buretten bliver fyldt til lidt over 0." },
            spids: { kort: "Dryp til omkring 0",
                tekst: "Hold hanen på buretten nede, så den overskydende natriumhydroxid løber ud i affaldsbægeret. Slip, når bunden af menisken står nogenlunde ved 0.",
                hint: "Et kort klik på hanen giver én dråbe. Bunden af menisken må gerne stå lidt under 0, for buretten aflæses før hver titrering." },
            afvej1: { kort: "Afvej 0,150-0,200 g benzoesyre",
                tekst: "Afvej 0,150-0,200 g benzoesyre i vejebåden. Det er omkring 4 spatelfulde.",
                hint: "Træk glasset med benzoesyre til vejebåden, og skriv massen i feltet Fyld op til. Et klik på pilen giver en spatelfuld mere. Viser vægten over 0,200 g, tømmes vejebåden i affaldsbeholderen, og der afvejes igen." },
            portion1: { kort: "Hæld benzoesyren i kolbe 1",
                tekst: "Hæld benzoesyren fra vejebåden ned i kolbe 1. Det er den tomme koniske kolbe med mærket 1. Affaldsbægeret under buretten kan ikke bruges, for der er natriumhydroxid i det.",
                hint: "Træk vejebåden til kolbe 1. Kolben står til højre for måleglasset." },
            skyl1: { kort: "Sprøjt ethanol i vejebåden",
                tekst: "Der sidder stadig lidt benzoesyre i vejebåden. Den er vejet med og skal også ned i kolbe 1. Sprøjt derfor lidt 50 % ethanol i vejebåden.",
                hint: "Sprøjteflasken med 50 % ethanol står på hylden. Træk den til vejebåden, og slip. Der skylles med ethanol og ikke med vand, fordi benzoesyre er tungtopløselig i vand." },
            skylv1: { kort: "Hæld skyllevæsken ned i kolbe 1",
                tekst: "Ethanolen i vejebåden har opløst den sidste rest af benzoesyren. Hæld den fra vejebåden ned i kolbe 1.",
                hint: "Træk vejebåden til kolbe 1, og slip." },
            ethanol1: { kort: "Tilsæt omkring 40 mL ethanol",
                tekst: "Mål omkring 40 mL 50 % ethanol op i måleglasset, og hæld det i kolbe 1.",
                hint: "Træk sprøjteflasken med 50 % ethanol til måleglasset, og skriv 40 i feltet Fyld op til. Træk derefter måleglasset til kolbe 1." },
            oploes1: { kort: "Rør, til benzoesyren er opløst",
                tekst: "Benzoesyren skal nu opløses. Flyt kolbe 1 hen på magnetomrøreren, og tænd omrøreren. Den drejer en lille magnet rundt i kolben og blander, til al benzoesyren er opløst.",
                hint: "Omrøreren er den flade kasse under buretten. Træk kolbe 1 derhen. Affaldsbægeret bliver flyttet til side. Klik derefter på omrøreren for at tænde den." },
            indikator1: { kort: "Tilsæt 3 dråber phenolphthalein",
                tekst: "Tilsæt 3 dråber phenolphthalein til kolben med benzoesyre.",
                hint: "Træk dråbeflasken med phenolphthalein til kolben, og klik på pilen, til der er faldet 3 dråber." },
            start1: { kort: "Aflæs buretten ved start",
                tekst: "Aflæs buretten, før titreringen af benzoesyre begynder.",
                hint: "Klik på buretten, så viser forstørrelsen skalaen. Aflæs ved bunden af menisken med 1 decimal. Skalaen begynder med 0 øverst." },
            titrer1: { kort: "Titrér til blivende svagt lyserød",
                tekst: "Hold hanen på buretten nede for at titrere. Slut med én dråbe ad gangen, til kolben er blivende svagt lyserød.",
                hint: "Hold hanen nede til de første 12 mL. Slut med korte klik på hanen, som giver én dråbe hver. Forsvinder farven igen, tilsættes én dråbe mere." },
            slut1: { kort: "Aflæs buretten ved omslaget",
                tekst: "Aflæs buretten ved omslaget.",
                hint: "Klik på buretten, så viser forstørrelsen skalaen. Aflæs ved bunden af menisken med 1 decimal." },
            forbrug1: { kort: "Beregn forbruget",
                tekst: "Beregn forbruget af natriumhydroxid i titreringen af benzoesyre.",
                hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },
            afvej2: { kort: "Afvej en ny portion benzoesyre",
                tekst: "Afvej en ny portion på 0,150-0,200 g benzoesyre i vejebåden til den ekstra titrering.",
                hint: "Træk glasset med benzoesyre til vejebåden, til vægten viser mellem 0,150 g og 0,200 g." },
            klar2: { kort: "Opløs den nye portion, og tilsæt phenolphthalein",
                tekst: "Fyld først buretten igen. Gør derefter kolbe 2 klar med den nye portion benzoesyre: Skyl vejebåden med ethanol, tilsæt omkring 40 mL 50 % ethanol, rør til alt er opløst, og tilsæt 3 dråber phenolphthalein.",
                hint: "Kolbe 2 skal stå under buretten, og omrøreren skal være tændt. Både benzoesyren, skyllevæsken fra vejebåden, ethanolen og de 3 dråber skal være i kolben." },
            start2: { kort: "Aflæs buretten ved start", tekst: "Aflæs buretten, før den ekstra titrering af benzoesyre begynder.",
                hint: "Er der under 18 mL natriumhydroxid tilbage, fyldes buretten først." },
            titrer2: { kort: "Titrér til blivende svagt lyserød",
                tekst: "Titrér den nye portion benzoesyre, til kolben er blivende svagt lyserød.",
                hint: "Beregn cirka, hvor meget natriumhydroxid der skal bruges, ud fra massen og aflæsningerne i den første titrering. Slut med korte klik på hanen, som giver én dråbe hver." },
            slut2: { kort: "Aflæs buretten ved omslaget", tekst: "Aflæs buretten ved omslaget.",
                hint: "Klik på buretten, så viser forstørrelsen skalaen. Aflæs ved bunden af menisken med 1 decimal." },
            forbrug2: { kort: "Beregn forbruget i den ekstra titrering", tekst: "Beregn forbruget af natriumhydroxid i den ekstra titrering af benzoesyre.",
                hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },

            pip10: { kort: "Pipettér 10,00 mL eddike i målekolben",
                tekst: "Pipettér 10,00 mL eddike i målekolben på 100 mL. Eddiken fortyndes 10 gange, for 25,00 mL ufortyndet eddike ville kræve omkring 200 mL natriumhydroxid.",
                hint: "Træk fuldpipetten på 10 mL til flasken med eddike. Klik derefter på målekolben." },
            maerke: { kort: "Fyld målekolben til mærket",
                tekst: "Fyld målekolben til mærket med demineraliseret vand.",
                hint: "Træk sprøjteflasken til målekolben, og skriv det samlede rumfang i feltet Fyld op til." },
            vend: { kort: "Sæt proppen i, og vend 10 gange",
                tekst: "Sæt proppen i målekolben, og vend den 10 gange.",
                hint: "Træk proppen til målekolben. Klik på målekolben, og tryk på knappen Vend målekolben 10 gange." },
            fyldE: { kort: "Fyld buretten igen",
                tekst: "Fyld buretten igen, så der er natriumhydroxid nok til titreringen af eddike. Dryp til omkring 0.",
                hint: "Stil først affaldsbægeret under buretten. Træk så flasken med natriumhydroxid til buretten, og hold hanen nede, til bunden af menisken står nogenlunde ved 0." },
            pip2: { kort: "Pipettér 2,00 mL eddike i en ren kolbe",
                tekst: "Pipettér 2,00 mL eddike i en ren konisk kolbe.",
                hint: "Træk fuldpipetten på 2 mL til flasken med eddike. Klik derefter på kolbe 2, som er ren. En brugt kolbe tømmes i affaldsbeholderen og bliver samtidig skyllet med demineraliseret vand." },
            vand2: { kort: "Tilsæt omkring 25 mL vand",
                tekst: "Tilsæt omkring 25 mL demineraliseret vand til eddiken i kolben. Volumenet behøver ikke at være præcist.",
                hint: "Træk sprøjteflasken til kolben, og skriv 25 i feltet Fyld op til. Vandet ændrer ikke stofmængden af eddikesyre." },
            klar3: { kort: "Tilsæt 3 dråber phenolphthalein",
                tekst: "Tilsæt 3 dråber phenolphthalein til eddiken i kolben, og stil kolben under buretten.",
                hint: "Træk dråbeflasken med phenolphthalein til kolben, og klik på pilen, til der er faldet 3 dråber. Træk derefter kolben til buretten." },
            titrer3: { kort: "Titrér, til der er tilsat 20 mL",
                tekst: "Titrér, til der er tilsat 20 mL natriumhydroxid, så hele titrerkurven bliver målt. Kolben bliver lyserød undervejs, men titreringen fortsætter.",
                hint: "Hold hanen på buretten nede. Det tilsatte volumen står over titrerkurven her i panelet." },
            aflaes3: { kort: "Aflæs ækvivalenspunktet på titrerkurven",
                tekst: "Aflæs på titrerkurven, hvor meget natriumhydroxid der er tilsat i ækvivalenspunktet. Kurven står i journalen, hvor den kan forstørres.",
                hint: "Tryk på knappen Åbn journalen. Ækvivalenspunktet er midt på det stejle stykke af kurven." },
            klar4: { kort: "Pipettér 2,00 mL eddike til den ekstra titrering",
                tekst: "Fyld først buretten igen. Pipettér igen 2,00 mL eddike i en ren konisk kolbe. Tilsæt omkring 25 mL demineraliseret vand og 3 dråber phenolphthalein, og stil kolben under buretten.",
                hint: "Tøm en brugt kolbe i affaldsbeholderen. Den bliver samtidig skyllet med demineraliseret vand." },
            start4: { kort: "Aflæs buretten ved start", tekst: "Aflæs buretten, før den ekstra titrering af eddike begynder.",
                hint: "Er der under 19 mL natriumhydroxid tilbage, fyldes buretten først." },
            titrer4: { kort: "Titrér til blivende svagt lyserød",
                tekst: "Titrér den nye portion eddike, til kolben er blivende svagt lyserød.",
                hint: "Forbruget bliver tæt på det i den første titrering. Slut med korte klik på hanen, som giver én dråbe hver." },
            slut4: { kort: "Aflæs buretten ved omslaget", tekst: "Aflæs buretten ved omslaget.",
                hint: "Klik på buretten, så viser forstørrelsen skalaen. Aflæs ved bunden af menisken med 1 decimal." },
            forbrug4: { kort: "Beregn forbruget i den ekstra titrering", tekst: "Beregn forbruget af natriumhydroxid i den ekstra titrering af eddike.",
                hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },

            skyl7: { kort: "Skyl elektroden med vand",
                tekst: "pH-meteret skal kalibreres i to puffere, før det bruges. Skyl først elektroden med demineraliseret vand.",
                hint: "Elektroden hænger på burettens stativ. Træk sprøjteflasken med demineraliseret vand til elektroden, og slip. Elektroden skylles over affaldsbeholderen." },
            kal7: { kort: "Kalibrér pH-meteret ved pH 7,00",
                tekst: "Sæt elektroden ned i pufferen med pH 7,00. Vent, til tallet på pH-meteret står stille, og tryk på Kalibrér.",
                hint: "Pufferne står på hylden. Træk elektroden til glasset med pH 7,00. Knappen Kalibrér kommer frem her, når tallet står stille." },
            skyl4: { kort: "Skyl elektroden igen",
                tekst: "Skyl elektroden med demineraliseret vand, så der ikke kommer puffer med over i det næste glas.",
                hint: "Træk sprøjteflasken med demineraliseret vand til elektroden, og slip." },
            kal4: { kort: "Kalibrér pH-meteret ved pH 4,00",
                tekst: "Sæt elektroden ned i pufferen med pH 4,00. Vent, til tallet på pH-meteret står stille, og tryk på Kalibrér.",
                hint: "Pufferne står på hylden. Træk elektroden til glasset med pH 4,00." },
            skylK: { kort: "Skyl elektroden, før den bruges i eddiken",
                tekst: "Skyl elektroden med demineraliseret vand, så der ikke kommer puffer ned i eddiken.",
                hint: "Træk sprøjteflasken med demineraliseret vand til elektroden, og slip." },
            elektrode: { kort: "Sæt elektroden ned i kolben",
                tekst: "Sæt elektroden ned i kolben under buretten. Den bliver i kolben og måler pH under hele titreringen.",
                hint: "Træk elektroden til kolben med eddike, og slip." },
            gen: { kort: "Beregn det gennemsnitlige forbrug",
                tekst: "Beregn det gennemsnitlige forbrug af natriumhydroxid fra de to titreringer af eddike.",
                hint: "Læg de to forbrug af natriumhydroxid til eddike sammen, og divider med 2." },

            regnc: { kort: "Beregn koncentrationen af natriumhydroxid",
                tekst: "Beregn koncentrationen af natriumhydroxid ud fra titreringen af benzoesyre. Beregningen står i journalen.",
                hint: "Tryk på knappen Åbn journalen." },
            regne: { kort: "Beregn eddikens indhold af eddikesyre",
                tekst: "Beregn stofmængden og massen af eddikesyre i kolben. Beregn derefter masseprocenten af eddikesyre i eddiken. Beregningerne står i journalen.",
                hint: "Tryk på knappen Åbn journalen." },
            regnp: { kort: "Bestem pKₛ på titrerkurven",
                tekst: "pKₛ for eddikesyre er lig med pH, når halvdelen af eddikesyren har reageret. Aflæs pH på titrerkurven i journalen.",
                hint: "Tryk på knappen Åbn journalen." }
        },
        /* ----- Grafikken, naar et trin er gjort rigtigt: teksten og stedet ---- */
        rigtigt: {
            fyld: ["Buretten er fyldt", "buret"], spids: ["Buretten er klar", "buret"],
            afvej1: ["Massen er rigtig", "boble"], portion1: ["Benzoesyren er i kolbe 1", "kolbe1"], skyl1: ["Der er ethanol i vejebåden", "baad"], skylv1: ["Al benzoesyren er i kolbe 1", "kolbe1"],
            ethanol1: ["Ethanolen er tilsat", "kolbe1"], oploes1: ["Benzoesyren er opløst", "glas"], indikator1: ["Phenolphthalein er tilsat", "glas"],
            titrer1: ["Titreringen er færdig", "glas"], forbrug1: ["Forbruget er rigtigt", "midt"],
            afvej2: ["Massen er rigtig", "boble"], klar2: ["Kolbe 2 er klar", "glas"], titrer2: ["Titreringen er færdig", "glas"], forbrug2: ["Forbruget er rigtigt", "midt"],
            regnc: ["Koncentrationen er bestemt", "midt"],
            pip10: ["Eddiken er afmålt", "maalekolbe"], maerke: ["Målekolben er fyldt til mærket", "maalekolbe"], vend: ["Eddiken er fortyndet", "maalekolbe"],
            fyldE: ["Buretten er klar", "buret"], pip2: ["Eddiken er afmålt", "kolbe2"], vand2: ["Vandet er tilsat", "kolbe2"], klar3: ["Kolben er klar", "glas"],
            titrer3: ["Hele titrerkurven er målt", "glas"], aflaes3: ["Ækvivalenspunktet er aflæst", "midt"],
            klar4: ["Kolben er klar", "glas"], titrer4: ["Titreringen er færdig", "glas"], forbrug4: ["Forbruget er rigtigt", "midt"], gen: ["Gennemsnittet er rigtigt", "midt"],
            regne: ["Indholdet af eddikesyre er bestemt", "midt"],
            skyl7: ["Elektroden er skyllet", "dunk"], skyl4: ["Elektroden er skyllet", "dunk"], skylK: ["Elektroden er skyllet", "dunk"],
            kal7: ["Kalibreret ved pH 7,00", "puffer7"], kal4: ["pH-meteret er kalibreret", "puffer4"], elektrode: ["Elektroden er i kolben", "glas"],
            regnp: ["pKₛ er bestemt", "midt"],
            aflaest: ["Aflæsningen er rigtig", "boble"]
        },
        /* ----- Pilen paa bordet ----------------------------------------------- */
        pil: { stil: "Stil {glas} her", taend: "Klik her for at tænde omrøreren", tag: "Træk {glas}",
               haeld: "Hæld benzoesyren herned", sproejt: "Sprøjt ethanol i vejebåden", skyl: "Hæld skyllevæsken herned",
               vand: "sprøjteflasken med vand", elektrode: "Skyl elektroden", ned: "Sæt elektroden ned her", phmeter: "elektroden", kolbe: "elektroden ned i kolben", maerke: "Fyld op til mærket her", vent: "Vent, til alt er opløst" },
        "tilskuere-tekst": "Vis også", "tilskuere-overskrift": "Tilskuere",
        "forloeb-slut": "Forsøget er gennemført, og resultaterne står i journalen.",

        /* ----- Felterne: spørgsmål, enhed og eksempel ---------------------- */
        felter: {
            b1m: { spm: "Hvad er massen af den afvejede benzoesyre?", enhed: "g", dec: 3, eks: "fx 1,284" },
            b1s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 1,3" },
            b1e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            b1v: { spm: "Hvor stort er forbruget af natriumhydroxid i titreringen af benzoesyre?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            b2m: { spm: "Hvad er massen af benzoesyre til den ekstra titrering?", enhed: "g", dec: 3, eks: "fx 1,284" },
            b2s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            b2e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            b2v: { spm: "Hvor stort er forbruget af natriumhydroxid i den ekstra titrering af benzoesyre?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            e2s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 1,3" },
            e2e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            e2v: { spm: "Hvor stort er forbruget af natriumhydroxid i den ekstra titrering af eddike?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            gen: { spm: "Hvad er det gennemsnitlige forbrug af natriumhydroxid til eddike?", enhed: "mL", dec: [1, 2], eks: "fx 27,4" }
        },

        /* ----- Svarene paa felterne ---------------------------------------- */
        maaling: {
            tom: "Skriv et tal i feltet.",
            dec1: "Buretten aflæses med 1 decimal.",
            dec12: "Skriv volumenet med 1 eller 2 decimaler.",
            dec2: "Skriv tallet med to decimaler.",
            dec3: "Skriv massen med tre decimaler, som vægten viser den.",
            vaegt: "Tallet er ikke det, vægten viser.",
            vaegtTom: "Der ligger ingen benzoesyre i vejebåden på vægten.",
            vaegtLidt: "Vægten viser under 0,150 g. Der skal mere benzoesyre i vejebåden.",
            vaegtMeget: "Vægten viser over 0,200 g. Tøm vejebåden i affaldsbeholderen, og afvej en ny portion.",
            buretTom: "Buretten er tom.",
            haneAaben: "Luk hanen, før buretten aflæses.",
            tragt: "Vent, til buretten er fyldt.",
            spids: "Spidsen af buretten er ikke fyldt endnu. Lad lidt natriumhydroxid løbe ud i affaldsbægeret.",
            overNul: "Bunden af menisken står over 0. Lad lidt natriumhydroxid løbe ud i affaldsbægeret.",
            intetGlas: "Stil kolben med syren under buretten.",
            forkertBenz: "Kolben under buretten skal indeholde opløst benzoesyre.",
            forkertEddike: "Kolben under buretten skal indeholde 2,00 mL eddike.",
            ikkeOploest: "Benzoesyren er ikke opløst endnu.",
            ingenIndikator: "Der er ingen phenolphthalein i kolben.",
            harBase: "Der er allerede tilsat natriumhydroxid til kolben. Lav en ny portion.",
            forLidt: "Der er for lidt natriumhydroxid i buretten til hele titreringen. Fyld den først.",
            aflaes: "Tallet passer ikke med buretten. Aflæs ved bunden af menisken. Skalaen begynder med 0 øverst.",
            omvendt: "Skalaen på buretten begynder med 0 øverst, og tallene stiger nedad.",
            farve: "Kolben er ikke lyserød endnu.",
            holder: "Vent, og se, om den lyserøde farve bliver.",
            brud: "Noget af den natriumhydroxid, der har forladt buretten, er ikke kommet i kolben, eller buretten er fyldt undervejs. Lav titreringen om.",
            forbrug: "Forbruget er aflæsningen ved omslaget minus aflæsningen ved start.",
            gen: "Gennemsnittet er summen af de to forbrug divideret med 2.",
            rigtigt: "Tallet er skrevet i resultatskemaet.",
            fraNul: "Buretten stod på 0,0 mL ved start, så forbruget er {v} mL. Det er skrevet i resultatskemaet.",
            nuBeregning: "Nu følger beregningen.",
            auto: "Buretten står på {v} mL ved start. Tallet er skrevet i resultatskemaet. Nu kan titreringen begynde.",
            tabtBenz: "Den afvejede benzoesyre er ikke længere i en kolbe, der kan titreres. Massen er slettet. Afvej en ny portion.",
            tabtEddike: "Prøven af eddike er væk. Målingerne på den er slettet. Pipettér en ny prøve i en ren kolbe.",
            genopret: "Siden er åbnet igen, og glassene er tomme. Den titrering, der var i gang, begynder forfra.",
            slettet: "Tallene for {navn} er slettet. Lav en ny portion."
        },
        "fortsaet": "Forløbet er hentet, og glassene er stillet op forfra. Knappen Start forfra begynder helt forfra.",
        /* Paamindelsen over forstoerrelsen */
        husk: {
            maerke: "Skriv tallet ned her",
            masse: "Skriv massen ned nu", start: "Skriv aflæsningen ned nu", slut: "Skriv aflæsningen ned nu",
            vist: { masse: "Vægten viste {m} g. Skriv massen ned", start: "Buretten viste {m} mL ved start. Skriv tallet ned",
                    slut: "Buretten viste {m} mL til sidst. Skriv tallet ned" },
            mangler: "Et tal fra udførelsen mangler i resultatskemaet.", hentet: "Målingerne fra bordet er skrevet i resultatskemaet."
        },
        kolonner: { b1: "titreringen af benzoesyre", b2: "den ekstra titrering af benzoesyre", e1: "titreringen af eddike", e2: "den ekstra titrering af eddike" },
        stopur: { gaar: "Vent, og se, om den lyserøde farve bliver.", faerdig: "Den lyserøde farve er blivende.", vaek: "Den lyserøde farve forsvandt igen. Tilsæt én dråbe mere." },
        udgave: { fortyndet: "Eddiken fortyndes 10 gange, før den titreres.", direkte: "Der titreres på 2,00 mL eddike uden fortynding." },
        vaadBaad: "Der er skyllevæske i vejebåden, og den vejer med. Tøm vejebåden, før der afvejes igen.",
        ublandet: "Målekolben er ikke vendt endnu. Prøven fra toppen indeholder for lidt eddikesyre. Tøm pipetten i affaldsbeholderen, og vend målekolben.",

        /* ----- Kemichael: få og formelle bemærkninger ---------------------- */
        /* Naar eleven er paa vej ud ad et galt spor (udloeserne i forloeb.js) */
        galt: {
            forkertGlas: ["Benzoesyren skulle i en af de koniske kolber. Tallene på mærkaterne er sat på af en grund.",
                "Benzoesyren er havnet i det forkerte glas. De koniske kolber står klar til den slags."],
            formeget: ["Forsøget kræver højst 0,200 g. De andre hold vil også gerne have lidt benzoesyre.",
                "Vejledningen siger 0,150-0,200 g. Det var ikke ment som et åbningsbud."],
            uklar: ["Der ligger stadig benzoesyre på bunden af kolben. Den bliver ikke titreret af at blive kigget på. Tænd omrøreren.",
                "Omrøreren er ikke pynt. Benzoesyren skal være opløst, før titreringen begynder."],
            udenIndikator: ["Der er ingen phenolphthalein i kolben. Farveskiftet lader derfor vente på sig, og det gør det længe.",
                "Uden phenolphthalein forbliver kolben farveløs. Buretten løber tør, før det bliver spændende."],
            overtitreret: ["Der stod svagt lyserød i vejledningen. Den farve kan ses fra parkeringspladsen.",
                "Farven skiftede for et godt stykke tid siden. Resten af natriumhydroxiden er tilsat for syns skyld.",
                "Et kort klik på hanen giver én dråbe. Den mulighed bliver som regel opdaget lidt for sent."],
            udenElektrode: ["pH-meteret hænger stadig på stativet. Derfra måler det mest på luften i lokalet.",
                "Titrerkurven er tom. Det kan hænge sammen med, at elektroden ikke er i kolben."],
            beskidt: ["Elektroden er ikke skyllet, siden den sidst var i et glas. Lidt af indholdet fra det forrige glas er nu flyttet med.",
                "Sprøjteflasken med vand står fremme. Elektroden skylles, hver gang den skifter glas."],
            ukalibreret: ["pH-meteret er ikke kalibreret endnu. Det viser ganske vist et tal, men det er nærmest en mening.",
                "Et pH-meter, der ikke er kalibreret, gætter. Pufferne står på hylden."],
            ufortyndet: ["Så meget eddike kræver omkring 80 mL natriumhydroxid, og buretten rummer 30 mL. Regnestykket er set før.",
                "Der er rigeligt eddike i kolben. Til en titrering er 2,00 mL nok, resten hører til i en salat."],
            overMaerket: ["Målekolben har ét mærke, og det er passeret. Hæld ud, og begynd forfra med 10,00 mL eddike.",
                "Mærket på målekolben er ikke vejledende. Hæld ud, og begynd forfra med 10,00 mL eddike."],
            alleBase: ["Det meste af natriumhydroxiden er nu i affaldsbægeret. Den titrering er forløbet uden syre.",
                "Affaldsbægeret er nu grundigt titreret. Kolben med syre skal stå under buretten."]
        },
        "sig-klik": ["Vejledningen står i panelet. Knappen Hint giver hjælp til det aktuelle trin."],
        formelt: {
            spild: "Væske på bordet tørres op med papir.",
            vask: "Resterne fra dette forsøg skal hældes i affaldsbeholderen.",
            affald: "En hel flaske i affaldsbeholderen er en dyr måde at rydde op på. Flasken er fyldt igen.",
            forurenet: "En brugt spatel må ikke komme i et andet glas. Brug en ren spatel.",
            boette: "Kemikalierne må ikke blandes i flaskerne. Glasset er skiftet ud.",
            voldsom: "Reaktionen udvikler varme. Hold afstand til kolben.",
            glas: "Knust glas fejes op med det samme.",
            dab: "Natriumhydroxid på huden skylles af med meget vand.",
            spist: "I laboratoriet må intet smages på."
        },

        /* ----- Beregningerne i journalen (js/regnestykke.js) ---------------- */
        regn: {
            valgFormel: "Byg formlen: Træk brikkerne op i brøken, eller klik på en brik og derefter på pladsen.",
            valgGange: "Byg formlen: Træk de to rigtige brikker op på pladsen, eller klik på en brik og derefter på pladsen.",
            gange: "de to størrelser, der ganges",
            over: "over brøkstregen", under: "under brøkstregen",
            indsend: "Indsend svar", beregn: "Beregn",
            pladsholder: "Skriv svaret her",
            formelFejl: "Formlen giver ikke {navn}.",
            formelTom: "Der mangler en brik over og en brik under brøkstregen.",
            tomt: "Skriv tallet og enheden.", ingenEnhed: "Skriv også enheden.",
            enhedFejl: "Enheden passer ikke til {navn}.",
            talFejl: "Tallet for {navn} passer ikke med det, der står i journalen.",
            blandet: "Enhederne passer ikke sammen. Skriv {navn} i {enhed}.",
            klar: "Alle tal er sat ind.",
            formelTomG: "Formlen skal have to brikker, der ganges med hinanden.",
            omregn: "{fra} er rigtigt. Omregn til {enhed}, så enhederne passer sammen.", omregnSpm: "Hvad er {fra} i {enhed}?",
            omregnFejl: "Omregningen passer ikke. {hjaelp}", ensFejl: "Stofferne reagerer i forholdet 1:1. Stofmængderne er derfor lige store.",
            overskrifter: { b: "Del 1: Koncentrationen af natriumhydroxid", k: "Del 2: Ækvivalenspunktet", e: "Del 2: Eddikesyre i eddiken", p: "Del 2: pKₛ for eddikesyre" },
            venter: { b: "Beregningen kan laves, når titreringen af benzoesyre står i skemaet.",
                      k: "Ækvivalenspunktet kan aflæses, når hele titrerkurven er målt.",
                      e: "Beregningen kan laves, når koncentrationen af natriumhydroxid er beregnet, og forbruget til eddike er aflæst på titrerkurven.",
                      p: "Opgaven kan løses, når eddikens indhold af eddikesyre er beregnet.",
                      kurve: "Titrerkurven mangler, for elektroden var ikke i kolben, da eddiken blev titreret. Lav titreringen af eddike om under Resultatskema, og sæt elektroden i kolben først." },
            opgaver: {
                nbz1: { spm: "Trin 1: Hvad er stofmængden af benzoesyre?", info: "Molarmassen for benzoesyre er 122,12 g/mol.",
                        hint: "Stofmængden er massen divideret med molarmassen." },
                nna1: { spm: "Trin 2: Hvad er stofmængden af natriumhydroxid, når farven skifter?", info: "Benzoesyre og natriumhydroxid reagerer i forholdet 1:1." },
                c1: { spm: "Trin 3: Hvad er koncentrationen af natriumhydroxid?", info: "",
                      hint: "Koncentrationen er stofmængden divideret med volumenet af natriumhydroxid." },
                nbz2: { spm: "Hvad er stofmængden af benzoesyre i den ekstra titrering?", info: "Molarmassen for benzoesyre er 122,12 g/mol.",
                        hint: "Stofmængden er massen divideret med molarmassen." },
                nna2: { spm: "Hvad er stofmængden af natriumhydroxid i den ekstra titrering?", info: "Benzoesyre og natriumhydroxid reagerer i forholdet 1:1." },
                c2: { spm: "Hvad er koncentrationen af natriumhydroxid ifølge den ekstra titrering?", info: "",
                      hint: "Koncentrationen er stofmængden divideret med volumenet af natriumhydroxid." },
                cgen: { spm: "Hvad er gennemsnittet af de to koncentrationer af natriumhydroxid?", info: "",
                        hint: "Læg koncentrationerne sammen, og divider med 2." },
                aekv: { spm: "Hvor meget natriumhydroxid er der tilsat i ækvivalenspunktet?", info: "Ækvivalenspunktet er midt på det stejle stykke af titrerkurven.", eks: "fx 31,4 mL",
                        fejl: "Klik midt på det stejle stykke, og tryk Zoom ind nogle gange. Aflæs volumenet på x-aksen." },
                nna: { spm: "Trin 1: Hvad er stofmængden af natriumhydroxid, der er tilsat i ækvivalenspunktet?", info: "",
                       hint: "Stofmængden er koncentrationen ganget med volumenet." },
                nha: { spm: "Trin 2: Hvad er stofmængden af eddikesyre?", info: "Eddikesyre og natriumhydroxid reagerer i forholdet 1:1." },
                mha: { spm: "Trin 3: Hvad er massen af eddikesyre?", info: "Molarmassen for eddikesyre er 60,05 g/mol.",
                       hint: "Massen er stofmængden ganget med molarmassen." },
                mp: { spm: "Trin 4: Hvad er masseprocenten af eddikesyre i eddiken?", info: "Eddike har næsten samme densitet som vand, så 2,00 mL eddike vejer 2,00 g.",
                      hint: "Masseprocenten er massen af eddikesyre divideret med massen af eddike og ganget med 100 %." },
                flaske: { spm: "Hvor mange procent eddikesyre står der på flasken med husholdningseddike?", info: "", eks: "fx 12 %",
                          fejl: "Tallet står på etiketten på flasken på hylden." },
                halv: { spm: "Trin 1: Hvor meget natriumhydroxid er der tilsat, når halvdelen af eddikesyren har reageret?", info: "I ækvivalenspunktet har al eddikesyren reageret.", eks: "fx 31,4 mL",
                        fejl: "Halvdelen af eddikesyren har reageret, når der er tilsat halvdelen af forbruget. Divider forbruget af natriumhydroxid til eddike med 2." },
                phalv: { spm: "Trin 2: Hvad er pH på titrerkurven, når der er tilsat {halv} natriumhydroxid?", info: "Her har halvdelen af eddikesyren reageret, og pH er lig med pKₛ for eddikesyre.", eks: "fx 8,1",
                         fejl: "Den stiplede linje viser nu {halv}. Tryk Zoom ind nogle gange, og aflæs pH på y-aksen." }
            },
            navne: { m1: "massen af benzoesyre", m2: "massen af benzoesyre i den ekstra titrering", M: "molarmassen", n1: "stofmængden af natriumhydroxid", n2: "stofmængden af natriumhydroxid",
                     v1: "forbruget af natriumhydroxid til benzoesyre", v2: "forbruget i den ekstra titrering", c1: "koncentrationen fra den første titrering", c2: "koncentrationen fra den ekstra titrering",
                     c: "koncentrationen af natriumhydroxid", V: "forbruget af natriumhydroxid til eddike", nh: "stofmængden af eddikesyre", mh: "massen af eddikesyre", med: "massen af eddike" },
            spoerg: "Hvad er {navn}? Skriv tal og enhed.",
            eksempler: { g: "fx 7,25 g", "g/mol": "fx 18,02 g/mol", mol: "fx 0,0425 mol", L: "fx 31,4 mL", M: "fx 0,425 M" },
            omregnet: { g: "fx 0,725 g", mol: "fx 0,0425 mol", L: "fx 0,0314 L", M: "fx 0,425 M", "g/mol": "fx 18,02 g/mol" },
            flaskeC: "På flasken står der ca. 0,1 M.",
            flaskeCok: "Dit resultat er det præcise. Etiketten er gammel, og tallet på den er kun omtrentligt. Regn derfor videre med din egen koncentration.",
            flaskeCstor: "Resultatet ligger langt fra flasken. Et overskredet omslag, en rest benzoesyre i vejebåden eller en forkert aflæsning kan være årsagen. Titreringen kan laves om under Resultatskema.",
            afvigC: "De to koncentrationer af natriumhydroxid afviger {x} % fra hinanden.",
            afvigCstor: "Det er meget. Et overskredet omslag, en rest benzoesyre i vejebåden eller en forkert aflæsning kan være årsagen. Den titrering, der er mest usikker, kan laves om under Resultatskema.",
            afvigE: "De to forbrug til eddike afviger {x} mL fra hinanden.",
            afvigEstor: "Det er meget. Et overskredet omslag giver et for stort forbrug. Den titrering, der er mest usikker, kan laves om under Resultatskema.",
            slutE: "Forsøget giver {x} %, og flasken angiver 5 %. Resultatet ligger {y} % fra flasken.",
            slutEstor: "Afvigelsen er større end de små udsving, der er mellem flasker med eddike. Fejlen må findes i titreringerne eller i afmålingen af eddike.",
            slutP: "Tabelværdien for eddikesyre er pKₛ = 4,76. Dit resultat afviger {x} fra den."
        },

        /* ----- Titrerkurven i panelet og i journalen (js/kurve.js) ----- */
        kurve: {
            kal: "pH-meteret er ikke kalibreret, så kurven kan ikke måles endnu.",
            roer: "Tænd omrøreren, så pH er den samme i hele kolben.",
            klar: "Elektroden er i kolben. Kurven begynder, når titreringen begynder.",
            maalt: "{V} mL, pH {pH}",
            videre: "Kolben er lyserød, og ækvivalenspunktet er passeret. Titrér videre, til der er tilsat {V} mL.",
            spildt: "Titrerkurven mangler et stykke, for elektroden var ikke i kolben hele tiden. Tøm kolben i affaldsbeholderen, og gør en ny portion eddike klar.",
            x: "Tilsat natriumhydroxid / mL", y: "pH", aekv: "Ækvivalenspunkt", halv: "Halvækvivalens",
            zoom: { ind: "Zoom ind", ud: "Zoom ud", hele: "Vis hele kurven", label: "Titrerkurven. Piletasterne flytter hjælpelinjen, og plus og minus zoomer.",
                    hjaelp: "Klik på kurven for at sætte en hjælpelinje. Zoom derefter ind for at aflæse præcist." }
        },
        knapper: { fortynd: "Fortynd eddiken først (frivilligt)", direkte: "Titrér uden fortynding", ekstra: { b: "Ekstra titrering (frivillig)", e: "Ekstra titrering (frivillig)" }, hint: "Hint", skjulHint: "Skjul hintet", om: "Lav om", sikker: "Slet tallene", omLabel: "Lav {navn} om" },
        skema: {
            benz: "Benzoesyre", edd: "Eddike", t1: "Titrering", t2: "Ekstra titrering",
            m: "Masse af benzoesyre (g)", s: "Buretten ved start (mL)", e: "Buretten ved omslaget (mL)", v: "Forbrug af natriumhydroxid (mL)",
            gen: "Gennemsnitligt forbrug til eddike", halv: "Halvdelen af forbruget (mL)", phalv: "pH ved halvdelen af forbruget (pKₛ)", flaske: "Eddikesyre på flasken"
        },

        /* ----- Rundvisningen ------------------------------------------------ */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Vægten står til venstre, og buretten står over magnetomrøreren. Træk et glas derhen, hvor indholdet skal bruges, eller klik på glasset og derefter på målet." },
            { sel: "#forloeb-kort", titel: "Vejledningen", tekst: "Trinnene følger vejledningen på papir. Øverst står, om det er Del 1 eller Del 2. Hver del har først en udførelse og derefter en beregning. Aflæsninger skrives i feltet under trinnet." },
            { sel: "#maalet", titel: "Formål", tekst: "Her står, hvad der skal bestemmes i den aktuelle del. Knappen Læs mere åbner en forklaring." },
            { sel: "#scene", titel: "Buretten", tekst: "Hold hanen på buretten nede for at titrere, og slip for at lukke. Et kort klik giver én dråbe. Mellemrumstasten virker som hanen. Et klik på buretten viser skalaen i forstørrelsen." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Indholdet af det valgte glas står her." },
            { sel: "#skema-kort", titel: "Resultatskemaet", tekst: "Skemaet er det fra papiret. En titrering kan laves om med knappen under skemaet." },
            { sel: "#journalknap", titel: "Journalen", tekst: "Journalen samler målingerne og beregningerne." }
        ]
    };

    /* ----- Forstå forsøget og tuschen (kemiol_faelles/js/forstaa.js, tusch.js) */
    var FT = NK.flet({}, { forstaa: {
            om: "8 korte spørgsmål om farverne og kemien i titreringen.",
            kan: ["Forklare farveskiftet med phenolphthalein", "Forklare, hvorfor vandet i kolben ikke ændrer resultatet", "Vurdere, hvad en fejl betyder for resultatet"],
            spm: [
                { sp: "Hvilken farve har phenolphthalein i kolben med eddike, før titreringen begynder?",
                  valg: [{ t: "Farveløs", mM: { "phph": 0.06 } }, { t: "Svagt lyserød", mM: { "Na+": 0.012, "OH-": 0.012, "phph": 0.06 }, hint: "Phenolphthalein bliver først lyserødt, når pH er over 8. Eddike er surt." }, { t: "Kraftigt lyserød", mM: { "Na+": 5, "OH-": 5, "phph": 0.06 }, hint: "Den farve har phenolphthalein i en stærk base. Eddike er surt." }],
                  efter: "Phenolphthalein er farveløst i syre og lyserødt i base." },
                { sp: "Den lyserøde farve kommer dér, hvor dråben rammer, men den forsvinder, når der røres. Hvorfor?",
                  valg: [{ t: "Der er stadig syre i kolben, som reagerer med OH⁻" }, { t: "Phenolphthalein bliver brugt op", hint: "Phenolphthalein er i kolben hele tiden. Farven kommer igen ved næste dråbe." }, { t: "Natriumhydroxid fordamper", hint: "Natriumhydroxid er opløst som ioner og kan ikke fordampe." }],
                  efter: "Så længe der er syre tilbage, bliver OH⁻ brugt med det samme. Derfor bliver farven ikke." },
                { sp: "Hvornår er titreringen af benzoesyre færdig?",
                  valg: [{ t: "Farveløs", mM: { "phph": 0.06 }, hint: "Her er der stadig syre i kolben." }, { t: "Svagt lyserød", mM: { "Na+": 0.012, "OH-": 0.012, "phph": 0.06 } }, { t: "Kraftigt lyserød", mM: { "Na+": 5, "OH-": 5, "phph": 0.06 }, hint: "Her er der tilsat for meget natriumhydroxid." }],
                  efter: "Den svage farve bliver, når al syren er brugt og der er en lille smule OH⁻ i overskud." },
                { sp: "Kolben med benzoesyre er kraftigt lyserød, da buretten bliver lukket. Hvad sker der med den beregnede koncentration af natriumhydroxid?", figur: [{ mM: { "Na+": 5, "OH-": 5, "phph": 0.06 } }],
                  valg: [{ t: "Den bliver for lav" }, { t: "Den bliver for høj", hint: "Forbruget er for stort, og koncentrationen er stofmængden divideret med forbruget." }, { t: "Den bliver den samme", hint: "Forbruget fra buretten bruges direkte i beregningen." }],
                  efter: "Forbruget er for stort, mens stofmængden af benzoesyre er den samme. Så bliver koncentrationen for lav." },
                { sp: "Hvorfor opløses benzoesyren i ethanol og ikke kun i vand?",
                  valg: [{ t: "Benzoesyre er tungtopløselig i vand" }, { t: "Ethanol reagerer med benzoesyren", hint: "Ethanol er kun opløsningsmiddel. Det er natriumhydroxid, der reagerer med benzoesyren." }, { t: "Ethanol gør farven tydeligere", hint: "Farven kommer fra phenolphthalein. Tænk på, hvad der sker, når benzoesyre kommer i vand." }],
                  efter: "I 50 % ethanol opløses al benzoesyren, så den hele kan reagere med natriumhydroxid." },
                { sp: "Der kommer ekstra demineraliseret vand i kolben med 2,00 mL eddike. Hvad sker der med forbruget fra buretten?",
                  valg: [{ t: "Forbruget er det samme" }, { t: "Forbruget bliver større", hint: "Demineraliseret vand indeholder ingen eddikesyre." }, { t: "Forbruget bliver mindre", hint: "Eddikesyren bliver fortyndet, men der er lige så meget af den." }],
                  efter: "Stofmængden af eddikesyre er den samme. Derfor skal der bruges lige så meget natriumhydroxid." },
                { sp: "I ækvivalenspunktet er al eddikesyren brugt. Hvorfor er pH alligevel over 7?",
                  valg: [{ t: "Der er dannet acetat, som er en svag base" }, { t: "Vandet i kolben er basisk", hint: "Demineraliseret vand er ikke basisk. Tænk på, hvad eddikesyren er blevet til." }, { t: "Natriumioner er basiske", hint: "Natriumioner påvirker ikke pH. Tænk på, hvad eddikesyren er blevet til." }],
                  efter: "Eddikesyre bliver til acetat, når den afgiver en hydron. Phenolphthalein passer til titreringen, fordi det skifter farve over pH 8." },
                { sp: "Den sidste rest af benzoesyren i vejebåden bliver ikke skyllet ned i kolben. Hvad sker der med den beregnede koncentration af natriumhydroxid?",
                  valg: [{ t: "Den bliver for høj" }, { t: "Den bliver for lav", hint: "Der er mindre syre i kolben, så forbruget bliver for lille. Koncentrationen er stofmængden divideret med forbruget." }, { t: "Den bliver den samme", hint: "Massen på vægten er også med den benzoesyre, der sidder tilbage i vejebåden." }],
                  efter: "Forbruget bliver for lille, mens der regnes med hele massen. Så bliver koncentrationen for høj." }
            ]
        } });
    NK.TEKST.forstaa = FT.forstaa; NK.TEKST.forstaaord = FT.forstaaord; NK.TEKST.tusch = FT.tusch;

    /* ----- Sikker vejledning ---------------------------------------------
       Ordene er de samme som i oevelse 2-4 (kemiol_faelles/js/faellestekst.js),
       og det, der er saerligt for denne oevelse, staar her */
    NK.TEKST.sikker = NK.flet({ titrant: "natriumhydroxid", std: "benzoesyre", stdb: "benzoesyren", stam: "eddiken", proeve: "eddike", flade: "bunden af menisken" }, { sikker: {
        stof: { ethanol: ["50 % ethanol", "ethanolen", "Benzoesyre er tungtopløselig i vand, men opløses i ethanol."] },
        vand: "Kom vand heri", phph: "Dryp phenolphthalein herned", ventPH: "Vent, til tallet står stille",
        led: {
            portion: "Hæld benzoesyren fra vejebåden ned i {glas}.",
            skylBaad: "Der sidder stadig lidt benzoesyre i vejebåden, og den er vejet med. Sprøjt derfor lidt 50 % ethanol i vejebåden.",
            skylNed: "Ethanolen har opløst den sidste rest af benzoesyren. Hæld den fra vejebåden ned i {glas}.",
            oploes: "Vent, til al benzoesyren er opløst.",
            phph: "Tilsæt 3 dråber phenolphthalein til {glas}.",
            vand: "Kom demineraliseret vand i {glas}. Skriv 25 i feltet, og tryk Fyld.",
            pip2: ["Der skal 2,00 mL eddike i {glas}. Træk først fuldpipetten på 2 mL til flasken med eddike.", "Fuldpipetten er fyldt med eddike. Tøm den i {glas}."],
            pip10: ["Eddiken fortyndes 10 gange. Træk først fuldpipetten på 10 mL til flasken med eddike.", "Fuldpipetten er fyldt med eddike. Tøm den i {glas}."],
            overE: "Målekolben er fyldt over mærket, så volumenet er ukendt. Tøm den i affaldsbeholderen, og pipettér 10,00 mL eddike igen.",
            spildt: "Titrerkurven mangler et stykke, så portionen kan ikke bruges. Tøm {glas} i affaldsbeholderen.",
            galE: "Målekolben skal være tom, før der kommer eddike i. Tøm den i affaldsbeholderen.",
            ventPH: "Elektroden er i pufferen. Vent, til tallet på pH-meteret står stille.",
            kalibrer: "Tallet står stille. Tryk på Kalibrér."
        }
    } }).sikker;

    /* ----- Udgaven, hvor eddiken fortyndes foerst ------------------------
       Teksterne ovenfor gaelder titreringen direkte paa 2,00 mL eddike.
       Vaelger eleven at fortynde, traeder disse i stedet (NK.saetUdgave) */
    var PIP = "Tøm en brugt kolbe i affaldsbeholderen. Den bliver samtidig skyllet med demineraliseret vand.";
    var FORTYNDET = {
        "trin.fyldE.tekst": "Fyld buretten igen, så der er natriumhydroxid nok til titreringen af fortyndet eddike. Dryp til omkring 0.",
        "trin.klar3": { kort: "Pipettér 25,00 mL fortyndet eddike i en ren kolbe",
            tekst: "Pipettér 25,00 mL fortyndet eddike i en ren konisk kolbe. Tilsæt 3 dråber phenolphthalein, og stil kolben under buretten.",
            hint: "Kolbe 2 er ren. Tag proppen af målekolben, før pipetten på 25 mL fyldes. En brugt kolbe tømmes i affaldsbeholderen og bliver samtidig skyllet med demineraliseret vand." },
        "trin.titrer3.kort": "Titrér, til der er tilsat 25 mL",
        "trin.titrer3.tekst": "Titrér, til der er tilsat 25 mL natriumhydroxid, så hele titrerkurven bliver målt. Kolben bliver lyserød undervejs, men titreringen fortsætter.",
        "trin.klar4": { kort: "Pipettér 25,00 mL til den ekstra titrering",
            tekst: "Fyld først buretten igen. Pipettér igen 25,00 mL fortyndet eddike i en ren konisk kolbe. Tilsæt 3 dråber phenolphthalein, og stil kolben under buretten.",
            hint: PIP },
        "trin.start4.tekst": "Aflæs buretten, før den ekstra titrering af fortyndet eddike begynder.",
        "trin.start4.hint": "Er der under 23 mL natriumhydroxid tilbage, fyldes buretten først.",
        "trin.titrer4.tekst": "Titrér den nye portion fortyndet eddike, til kolben er blivende svagt lyserød.",
        "trin.forbrug4.tekst": "Beregn forbruget af natriumhydroxid i den ekstra titrering af fortyndet eddike.",
        "trin.gen.hint": "Læg de to forbrug af natriumhydroxid til fortyndet eddike sammen, og divider med 2.",
        "felter.e2v.spm": "Hvor stort er forbruget af natriumhydroxid i den ekstra titrering af fortyndet eddike?",
        "felter.gen.spm": "Hvad er det gennemsnitlige forbrug af natriumhydroxid til fortyndet eddike?",
        "maaling.forkertEddike": "Kolben under buretten skal indeholde 25,00 mL fortyndet eddike.",
        "maaling.tabtEddike": "Prøven af fortyndet eddike er væk. Målingerne på den er slettet. Pipettér en ny prøve i en ren kolbe.",
        "kolonner.e1": "titreringen af fortyndet eddike",
        "kolonner.e2": "den ekstra titrering af fortyndet eddike",
        "regn.venter.e": "Beregningen kan laves, når koncentrationen af natriumhydroxid er beregnet, og forbruget til fortyndet eddike er aflæst på titrerkurven.",
        "regn.navne.V": "forbruget af natriumhydroxid til fortyndet eddike",
        "regn.opgaver.mp.info": "Eddiken er fortyndet 10 gange, så 25,00 mL af den fortyndede eddike indeholder 2,50 mL af eddiken fra flasken. Eddike har næsten samme densitet som vand, så den vejer 2,50 g.",
        "regn.afvigE": "De to forbrug til fortyndet eddike afviger {x} mL fra hinanden.",
        "regn.slutEstor": "Afvigelsen er større end de små udsving, der er mellem flasker med eddike. Fejlen må findes i titreringerne eller i fortyndingen.",
        "skema.edd": "Fortyndet eddike"
    };
    var DIREKTE = {}, udgave = false;
    function sted(sti) {
        var led = sti.split("."), sidst = led.pop();
        return { o: led.reduce(function (o, l) { return o[l]; }, NK.TEKST), n: sidst };
    }
    /* fortyndet: true, naar eddiken fortyndes foerst. Trinnene i forloebet
       har deres egen kopi af teksten og faar den nye med */
    NK.saetUdgave = function (fortyndet) {
        fortyndet = !!fortyndet;
        if (fortyndet !== udgave) {
            Object.keys(FORTYNDET).forEach(function (sti) {
                var s = sted(sti);
                if (!(sti in DIREKTE)) DIREKTE[sti] = s.o[s.n];
                s.o[s.n] = (fortyndet ? FORTYNDET : DIREKTE)[sti];
            });
            udgave = fortyndet;
        }
        var F = NK.Forloeb && NK.Forloeb.nu;
        [NK.FORLOEB && NK.FORLOEB.trin, F && F.trin].forEach(function (liste) {
            (liste || []).forEach(function (x) {
                var t = NK.TEKST.trin[x.id];
                if (t) { x.kort = t.kort; x.tekst = t.tekst; x.hint = t.hint; }
            });
        });
    };
}());
