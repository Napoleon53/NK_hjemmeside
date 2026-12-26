/* =====================================================================
   tekst.js - al prosa i sc2.6

   Ét sted for hvert ord, eleven laeser: titlen, introen, teorien,
   trinnenes tekster og hints, Kemichaels replikker og rundvisningens
   stop. Noeglerne er id'er i index.html; side.js skriver dem ind ved
   start. Teorien og trinnene er den gamle sc2.6's, skrevet om til
   motorens betjening (traek og slip, eller klik paa det, der skal
   bruges, og saa paa maalet).

   Reglen fra F65 gaelder: en aktuel koncentration skrives [Cu2+]; c(X)
   bruges kun om det, der er oploest eller staar paa flasken.

   Quizzen er den gamle sc2.6's ti spoergsmaal, og tegneseriens ord staar
   under "serie" (K6's anden session). Ruderne bygges af js/serie.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.TEKST = {
        /* ----- Toplinjen ----------------------------------------------- */
        "titel": "Kobber og dibrom",
        "top-ligning": "Cu(s) + Br₂(aq) → Cu²⁺(aq) + 2 Br⁻(aq)",

        /* ----- Introen -------------------------------------------------- */
        "intro-titel": "Kobber og dibrom",
        "intro-formaal":
            "Kobber reagerer med dibrom i bromvand: hvert kobberatom afgiver to elektroner, og der " +
            "dannes kobber(II)ioner og bromidioner. Forsøget viser, at de to slags ioner ER der " +
            "bagefter — Cu²⁺ påvises med ammoniak, og Br⁻ påvises med sølvnitrat.",
        "intro-trin": [
            "Kom en spatelspids kobberspåner i kolben, og hæld 20 mL bromvand over.",
            "Sæt prop i, og ryst kolben, til den orange farve er væk.",
            "Tag proppen af, og hæld 5 mL over i hvert reagensglas. Kobberet bliver i kolben.",
            "Dryp koncentreret ammoniak i det ene glas, til bundfaldet er væk, og opløsningen er mørkeblå.",
            "Dryp AgNO₃ i det andet glas. Der kommer et lysegult bundfald.",
            "Hæld resterne i dunken til tungmetalaffald — også kolben med kobberet."
        ],
        "intro-uheld":
            "Forkerte handlinger afvises ikke. Der kommer ikke noget i en kolbe med prop i, og den kan " +
            "ikke hældes af, før proppen er af. En kolbe uden prop skvulper ud, hvis den rystes for " +
            "voldsomt, og slukkes udsugningen, mens der er brom fremme, kommer dampene ud i lokalet. " +
            "Kemichael rydder op.",

        /* ----- Panelet --------------------------------------------------- */
        "glas-tom-start":
            "Klik på et glas for at se rumfang, temperatur og indhold. Alt andet gør du ved at trække.",
        "tilskuere-tekst": "Vis tilskuerioner",

        /* ----- Teoriboksen ----------------------------------------------- */
        "teori-titel": "Kobber og dibrom",
        "teori-indhold": [
            { overskrift: "Reaktionen" },
            "Kobber reagerer med dibrom i bromvand. Hvert kobberatom afgiver to elektroner til et " +
            "Br₂-molekyle, og der dannes ioner:",
            { ligning: "Cu(s) + Br₂(aq) → Cu²⁺(aq) + 2 Br⁻(aq)" },
            "Kobberet er i overskud, så reaktionen stopper, når brommet er brugt op. Den orange farve " +
            "forsvinder, og opløsningen bliver svagt blå af kobber(II)ionerne.",
            { overskrift: "Rystning" },
            "Br₂ skal helt hen til kobberets overflade for at reagere. Står kolben stille, sker det kun " +
            "langsomt. Når den rystes, blandes væsken, og Br₂-molekylerne rammer kobberet langt oftere. " +
            "Derfor prop i og ryst.",
            { overskrift: "Påvisning af kobber(II)ionerne" },
            "Ammoniak binder sig til kobber(II)ionen, fire molekyler om hver, og giver en mørkeblå " +
            "farve:",
            { ligning: "Cu²⁺(aq) + 4 NH₃(aq) → [Cu(NH₃)₄]²⁺(aq)" },
            "Ammoniak er også en base. De første dråber giver derfor et lyseblåt bundfald af " +
            "kobber(II)hydroxid, som opløses igen, når der kommer mere ammoniak:",
            { ligning: "Cu(OH)₂(s) + 4 NH₃(aq) → [Cu(NH₃)₄]²⁺(aq) + 2 OH⁻(aq)" },
            { overskrift: "Påvisning af bromidionerne" },
            "Sølvioner og bromidioner giver et lysegult bundfald af sølvbromid:",
            { ligning: "Ag⁺(aq) + Br⁻(aq) → AgBr(s)" },
            "Nitrationerne fra sølvnitratet er tilskuerioner.",
            { overskrift: "Sikkerhed" },
            "Br₂ er giftig og ætsende og fordamper let, og koncentreret ammoniak ætser og stikker i " +
            "næsen. Der arbejdes i stinkskab med udsugning. Resterne med kobber(II)ioner og sølvioner " +
            "— og kobberet — afleveres som tungmetalaffald og må ikke i vasken."
        ],

        /* ----- Forloebets trin -------------------------------------------- */
        trin: {
            kobber: {
                kort: "Kobberspåner i kolben",
                tekst: "Kom en spatelspids kobberspåner i kolben.",
                hint: "Træk glasset med kobberspåner hen over kolben, og slip det. En ren spatel kommer selv fra bøtten. " +
                      "Du kan også klikke på glasset og så på kolben."
            },
            brom: {
                kort: "20 mL bromvand i kolben",
                tekst: "Hæld 20 mL bromvand over kobberet.",
                hint: "Træk flasken med bromvand hen over kolben, og slip den. Bromvandet er orange."
            },
            prop: {
                kort: "Prop i kolben",
                tekst: "Sæt prop i kolben.",
                hint: "Proppen ligger forrest på bordet. Træk den hen over kolbens åbning."
            },
            reageret: {
                kort: "Ryst, til farven er væk",
                tekst: "Ryst kolben, til den orange farve er væk.",
                hint: "Tag fat i kolben, og ryst den med musen — eller vælg den og hold knappen Ryst glasset (eller R) nede. " +
                      "Står den stille, sker der næsten ingenting. Hold øje med farven."
            },
            fordelt: {
                kort: "Hæld over i reagensglassene",
                tekst: "Tag proppen af, og hæld 5 mL over i hvert reagensglas.",
                hint: "Klik på proppen for at tage den af. Træk så kolben hen over glas 1 og derefter glas 2. " +
                      "Kobberet bliver i kolben."
            },
            nh3: {
                kort: "Dryp NH₃ i det ene glas",
                tekst: "Dryp koncentreret ammoniak i det ene glas, til bundfaldet er væk, og opløsningen er mørkeblå.",
                hint: "Træk dråbeflasken med NH₃ hen over glasset, og hold den der — eller klik på pilen for én dråbe ad gangen. " +
                      "De første dråber giver et lyseblåt bundfald. Bliv ved, til det er væk. Ryst glasset, så det blandes."
            },
            agno3: {
                kort: "Dryp AgNO₃ i det andet glas",
                tekst: "Dryp AgNO₃ i det andet glas.",
                hint: "Træk dråbeflasken med AgNO₃ hen over det glas, der ikke har fået ammoniak. Tre dråber er nok til at se bundfaldet."
            },
            affald: {
                kort: "Aflever resterne",
                tekst: "Hæld resterne i dunken til tungmetalaffald — begge glas og kolben med kobberet.",
                hint: "Kobber(II)ioner og sølvioner må ikke i vasken. Træk hvert glas og kolben hen over dunken."
            }
        },
        /* Det groenne flueben, og det Sikker vejledning siger (js/plan.js) */
        rigtigt: { kobber: ["Kobberet er i kolben", "kolbe"], brom: ["Bromvandet er i kolben", "kolbe"], prop: ["Proppen sidder i", "kolbe"], reageret: ["Alt dibrom har reageret", "kolbe"],
            fordelt: ["Begge glas er klar", "stativ"], nh3: ["Kobber(II)ionerne er påvist", "stativ"], agno3: ["Bromidionerne er påvist", "stativ"], affald: ["Alt er afleveret", "dunk"] },
        vejled: {
            kobber: "Kom kobberspåner heri", brom: "Hæld 20 mL bromvand heri", prop: "Sæt proppen i her", ryst: "Tag fat her, og ryst kolben", fordel: "Hæld 5 mL heri", nh3: "Dryp NH₃ heri", ag: "Dryp AgNO₃ heri",
            led: { fordel: "Hæld 5 mL over i hvert reagensglas. Det ene glas skal bruges til at påvise kobber(II)ioner, det andet til bromidioner." }
        },
        "forloeb-slut": "Alle trin er gjort. Kobberet og brommet blev til kobber(II)ioner og bromidioner — og begge slags er påvist.",

        /* ----- Kemichaels replikker i dette forsoeg (M18) ------------------
           Samme kategorier som de faelles puljer i proevebord/js/laerer.js;
           staar de her, bruger han dem i stedet. */
        "kemichael": {
            prik1: [
                "Ja? Kobberet reagerer ikke hurtigere af det.",
                "Jeg er ikke en rystemaskine.",
                "Se på kolben i stedet. Der sker faktisk noget."
            ],
            prik2: [
                "Du kan prikke, eller du kan ryste. Det ene rykker forsøget.",
                "Brom i stinkskabet, og mig uden for. Sådan er vi bedst.",
                "Proppen er vigtigere end mig."
            ],
            prik3: [
                "Brom, handsker, stinkskab — og hold så op med at prikke.",
                "Tre gange. Det er flere gange, end du har rystet.",
                "Kobberet venter stadig. Det har tid. Det har jeg ikke."
            ],
            prik4: [
                "Nej. Og resterne skal stadig i tungmetaldunken.",
                "Færdig. Der er brom nok i lokalet i forvejen.",
                "Så er det nok. Gå hen til kolben."
            ],
            gaaUd: [
                "Jeg går. Husk, at resterne er tungmetalaffald.",
                "Farvel. Kolben ryster ikke sig selv.",
                "Jeg er ved forberedelsen. Der er også brom derinde."
            ],
            ros: [
                "Farven er væk, og kobberet er der stadig. Det er et overskud.",
                "To ioner, to tests. Sådan viser man, hvad der blev dannet.",
                "Fint. Og du kan forklare, hvorfor det blev mørkeblåt."
            ],
            uheld: [
                "Brom på bordet. Derfor køkkenrulle, og derfor handsker.",
                "Tør op, og vask hænder. I den rækkefølge.",
                "Det er ikke vand. Det er bromvand."
            ],
            advarsel: [
                "Bromvand ætser. Det står på etiketten og på plakaten.",
                "Prop i, før du ryster. Ellers står det på bordet.",
                "Koncentreret ammoniak stikker. Lugt ikke til den."
            ],
            forbi: [
                "Jeg henter flere kobberspåner. Bliv siddende.",
                "Der er bromvand i kassen. Den bliver i kassen."
            ],
            stilstand: [
                "Står kolben stille, sker der næsten ingenting. Ryst.",
                "Har du husket proppen? Så kan du ryste.",
                "Kobberet bliver i kolben, når du hælder. Det er meningen.",
                "Ét glas til ammoniak og ét til sølvnitrat. Ikke begge i det samme."
            ],
            spild: [
                "Brom på bordet. Det er ikke en pyt. Det er affald.",
                "Hold kolben ned, mens du hælder. Så bliver det i glasset."
            ],
            vaeltet: [
                "Glasset står bedst, når det står."
            ],
            /* K6, tredje session: kolben glider ud af haanden ved MEGET
               voldsom rystning (paaskeaegget) og knuses paa bordet */
            knust: [
                "Glas, kobber og brom på bordet. Tre slags affald i én bevægelse.",
                "Den kolbe var ikke til kast.",
                "Hold om halsen. Den er lavet til at holde i."
            ],
            /* Anden gang, han skal sproejte natriumthiosulfat paa brom paa
               bordet (proevebord/js/laerer.js, sprayTrin) */
            spray: [
                "Thiosulfat på brommet igen. Flasken står her snart fast.",
                "Først thiosulfat. Brommet damper, mens du venter.",
                "Brom, thiosulfat, køkkenrulle. Den rækkefølge kan jeg i søvne."
            ],
            prop: [
                "Proppen skal holde brommet inde. Ikke skyde det ud.",
                "Man ryster, så det blandes. Ikke så det flyver."
            ],
            dampe: [
                "Brom i lokalet. Stinkskabet er der af en grund.",
                "Kontakten er ikke et legetøj. Den er en luftvej."
            ]
        },

        /* ----- Kemichaels replikker (udloeserne i js/forloeb.js) ---------- */
        "sig-ryst-uden-prop": [
            "Der er ingen prop i kolben.",
            "Ryst den, og du har bromvand på bordet og på dig."
        ],
        "sig-ryst-nu": [
            "Proppen sidder. Nu skal der rystes.",
            "Brommet skal hen til kobberets overflade. Står kolben stille, tager det en evighed."
        ],
        "sig-farve-vaek": [
            "Farven er væk. Brommet er brugt op.",
            "Og der er kobber tilbage — det var i overskud."
        ],
        "sig-prop-af": [
            "Proppen skal af, før du kan hælde.",
            "Klik på den, eller træk den op."
        ],
        "sig-cuoh2": [
            "Et lyseblåt bundfald. Det er kobber(II)hydroxid.",
            "Ammoniak er en base. Bliv ved med at dryppe."
        ],
        "sig-kompleks": [
            "Mørkeblåt, og bundfaldet er væk.",
            "Fire NH₃ om hver kobber(II)ion: [Cu(NH₃)₄]²⁺. Så er kobberet påvist."
        ],
        "sig-agbr": [
            "Lysegult bundfald. Det er sølvbromid.",
            "Så ER der bromidioner i glasset — og de kom fra brommet."
        ],

        /* ----- Quizzen (../../laboratoriet/js/quiz.js) ---------------------
           Den gamle sc2.6's ti spoergsmaal. Svarene blandes hver gang, og
           begrundelsen kommer ogsaa, naar svaret er rigtigt. Den gamle
           kaldte kolbens farve »svagt blaagroen«; her er den svagt blaa,
           som kobber(II)ionerne tegnes (stoftabellen). Farveproeverne
           tager stoffets farve fra tabellen (stof), og det, tabellen ikke
           har - flaskens brune plast - staar som farve. Laasen staar i
           js/app.js: begge tests er lavet. */
        "quiz": {
            laast: "Låses op, når kobber(II)ionerne er påvist med ammoniak og bromidionerne med sølvnitrat.",
            klar: "Begge tests er lavet: kobber(II)ionerne og bromidionerne er påvist.",
            spoergsmaal: [
                {
                    sp: "Hvilken iagttagelse viser, at al Br₂ i kolben har reageret?",
                    valg: [
                        "Den orange farve er forsvundet",
                        "Der er kobber tilbage i kolben",
                        "Kolben bliver kold",
                        "Der dannes bobler ved kobberet"
                    ],
                    rigtig: 0,
                    forklaring: "Br₂ er det stof, der giver bromvand den orange farve. Når farven er væk, er der ikke mere Br₂."
                },
                {
                    sp: "Hvilket reaktionsskema passer til reaktionen i kolben?",
                    valg: [
                        "Cu + Br₂ → Cu²⁺ + 2 Br⁻",
                        "Cu + Br₂ → Cu²⁺ + Br⁻",
                        "Cu + 2 Br₂ → Cu²⁺ + 4 Br⁻",
                        "Cu²⁺ + 2 Br⁻ → Cu + Br₂"
                    ],
                    rigtig: 0,
                    forklaring: "Både atomer og ladning skal gå op. Til venstre er ladningen 0, og til højre er den +2 + 2 · (−1) = 0."
                },
                {
                    sp: "Hvad sker der med et kobberatom i reaktionen?",
                    valg: [
                        "Det afgiver 2 elektroner og bliver til Cu²⁺",
                        "Det optager 2 elektroner og bliver til Cu²⁺",
                        "Det deler elektroner med Br og danner et molekyle",
                        "Det forbliver neutralt og opløses i vandet"
                    ],
                    rigtig: 0,
                    forklaring: "Et Cu-atom har lige mange protoner og elektroner. Når det afgiver 2 elektroner til Br₂, har det 2 positive ladninger i overskud."
                },
                {
                    sp: "Hvorfor er der kobber tilbage i kolben, når farven ikke ændrer sig mere?",
                    valg: [
                        "Kobber var i overskud, så Br₂ blev brugt op først",
                        "Reaktionen stopper, når kolben ikke rystes mere",
                        "Br₂ var i overskud",
                        "Kobberet er dækket af bundfald"
                    ],
                    rigtig: 0,
                    forklaring: "Reaktionen stopper, når et af stofferne er brugt op. Der var mere kobber, end Br₂ kunne reagere med."
                },
                {
                    sp: "Efter rystningen er opløsningen i kolben svagt blå. Hvilken ion giver farven?",
                    valg: ["Cu²⁺", "Br⁻", "Br₂", "Kobberatomer, der svæver i væsken"],
                    rigtig: 0,
                    forklaring: "Br₂ er brugt op, og bromidionerne er farveløse. Farven kommer fra kobber(II)ionerne i opløsningen."
                },
                {
                    sp: "Hvilken farve har opløsningen med Ag⁺ i dråbeflasken, før den dryppes i reagensglasset?",
                    valg: [
                        { tekst: "Farveløs", farve: null },
                        { tekst: "Brun", farve: "#7a3f16" },
                        { tekst: "Lysegul", stof: "AgBr(s)" },
                        { tekst: "Mørkeblå", stof: "Cu(NH3)42+" }
                    ],
                    rigtig: 0,
                    forklaring: "AgNO₃(aq) er farveløs, ligesom NH₃(aq). Dråbeflasken er brun, fordi sølvnitrat påvirkes af lys. Farven i glasset opstår først ved reaktionen."
                },
                {
                    sp: "Hvilken farve har bundfaldet, der dannes, når AgNO₃ dryppes i glasset?",
                    valg: [
                        { tekst: "Lysegul", stof: "AgBr(s)" },
                        { tekst: "Hvid", farve: "#f4f6f8" },
                        { tekst: "Mørkeblå", stof: "Cu(NH3)42+" },
                        { tekst: "Rødbrun", farve: "#8a3b17" }
                    ],
                    rigtig: 0,
                    forklaring: "Bundfaldet er sølvbromid, AgBr, som er lysegult. Hverken Ag⁺ eller Br⁻ har farve i opløsning, men det faste stof har."
                },
                {
                    sp: "Bundfaldet med AgNO₃ påviser en ion i opløsningen fra kolben. Hvilken?",
                    valg: ["Br⁻", "Cu²⁺", "NO₃⁻", "Ag⁺"],
                    rigtig: 0,
                    forklaring: "Ag⁺ fra sølvnitratet og Br⁻ fra opløsningen danner det tungtopløselige salt AgBr: Ag⁺ + Br⁻ → AgBr(s)."
                },
                {
                    sp: "Hvilket stof er mørkeblåt i glasset med NH₃?",
                    valg: [
                        "Ionen [Cu(NH₃)₄]²⁺, hvor fire NH₃ er bundet til hver Cu²⁺",
                        "NH₃, fordi ammoniakvand er blåt",
                        "Br⁻, som skifter farve, når NH₃ tilsættes",
                        "Kobberspåner, som er opløst af NH₃"
                    ],
                    rigtig: 0,
                    forklaring: "NH₃(aq) er farveløs, og opløsningen var kun svagt blå før. Hver Cu²⁺ binder fire NH₃-molekyler, og ionen [Cu(NH₃)₄]²⁺ er mørkeblå. Derfor påviser farven Cu²⁺."
                },
                {
                    sp: "Hvorfor laves forsøget i stinkskab med udsugning?",
                    valg: [
                        "Br₂ fordamper let, og dampene er giftige at indånde",
                        "Kobber afgiver en giftig gas, når det rystes",
                        "Reaktionen kræver en luftstrøm for at forløbe",
                        "Udsugningen køler kolben"
                    ],
                    rigtig: 0,
                    forklaring: "Bromvand afgiver Br₂-damp, som er giftig. Udsugningen fjerner dampene, før de når ud i lokalet."
                }
            ]
        },

        /* ----- Tegneserien (../../laboratoriet/js/tegneserie.js) -----------
           Den gamle sc2.6 havde ingen tegneserie, men et kort med
           iagttagelser og en farveproeve ved hver: kobberspaanerne,
           bromvandet, farven, der forsvinder, det moerkeblaa og det
           lysegule. Ruderne er de samme iagttagelser - plus det lyseblaa
           bundfald, som den gamle ikke viste - tegnet af det, der stod i
           glassene, da det skete. js/serie.js saetter elevens egne tal
           ind: {V} er rumfanget, {cu} og {br} koncentrationer i mM eller
           stofmaengder i mmol, {nr} glassets nummer og {n} antal draaber. */
        "serie": {
            titel: "Tegneserien",
            laast: "Tegneserien låses op, når begge tests er lavet, og resterne er afleveret.",
            klar: "Sådan gik forsøget. Ruderne er tegnet af din egen kolbe og dine egne glas og tal.",

            ruder: {
                brom: "{V} mL bromvand over en spatelspids kobberspåner, {cu} mmol. Bromvandet er orange af Br₂, og kobberspånerne er rødbrune og metalliske.",
                reageret: "Prop i, og ryst: den orange farve er væk, [Br₂] = {br} mM. Opløsningen er svagt blå af kobber(II)ioner, [Cu²⁺] = {cu} mM — og der er {rest} mmol kobber tilbage. Kobberet var i overskud.",
                fordelt: "Proppen af, og {maengder}. Kobberet blev i kolben. I glassene er [Cu²⁺] = {cu} mM og [Br⁻] = {br} mM: to bromidioner for hver kobber(II)ion, som reaktionsskemaet siger.",
                cuoh2: "De første dråber ammoniak i glas {nr} giver et lyseblåt bundfald af kobber(II)hydroxid. Ammoniak er en base: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, og Cu²⁺(aq) + 2 OH⁻(aq) → Cu(OH)₂(s).",
                kompleks: "Mere ammoniak, og bundfaldet er væk: glas {nr} er mørkeblåt.{draaber} Fire NH₃ binder sig til hver kobber(II)ion, [Cu(NH₃)₄]²⁺ — kobber(II)ionerne er påvist.",
                kompleksDraaber: " Det tog {n} dråber koncentreret ammoniak i alt.",
                ag: "{n} dråber AgNO₃ i glas {nr}: et lysegult bundfald af sølvbromid. Ag⁺(aq) + Br⁻(aq) → AgBr(s) — bromidionerne er påvist.",
                agEn: "Én dråbe AgNO₃ i glas {nr}: et lysegult bundfald af sølvbromid. Ag⁺(aq) + Br⁻(aq) → AgBr(s) — bromidionerne er påvist.",
                agUden: "AgNO₃ i glas {nr}: et lysegult bundfald af sølvbromid. Ag⁺(aq) + Br⁻(aq) → AgBr(s) — bromidionerne er påvist.",
                affald: "Resterne blev hældt i dunken til tungmetalaffald — begge glas og kolben med kobberet. Kobber(II)ioner, sølvioner og kobber må ikke i afløbet.",
                konklusion: "Kobber og dibrom blev til kobber(II)ioner og bromidioner, og begge slags er påvist: kobber(II)ionerne med ammoniak og bromidionerne med sølvnitrat."
            },

            /* Stykkerne, {maengder} i rude 3 bygges af */
            iHvert: "{v} mL i hvert reagensglas",
            iHver: "{v1} mL i glas 1 og {v2} mL i glas 2",

            /* Det, der staar i selve ruderne */
            etiketter: {
                kobber: "Cu(s)",
                bromvand: "Br₂(aq)",
                ioner: "Cu²⁺, Br⁻",
                prop: "prop",
                hydroxid: "Cu(OH)₂(s)",
                kompleks: "[Cu(NH₃)₄]²⁺",
                bundfald: "AgBr(s)",
                nh3: "+ NH₃",
                ag: "+ AgNO₃",
                reaktion: "Cu + Br₂ → Cu²⁺ + 2 Br⁻",
                cuTest: "Cu²⁺ + 4 NH₃ → [Cu(NH₃)₄]²⁺",
                brTest: "Ag⁺ + Br⁻ → AgBr(s)",
                cuFarve: "mørkeblå",
                brFarve: "lysegult bundfald"
            },

            /* Rudernes tekst for skaermlaesere */
            alt: {
                brom: "Kolben med kobberspåner og orange bromvand",
                reageret: "Kolben med prop i: væsken er svagt blå, og kobberet ligger i bunden",
                fordelt: "Kolben med kobberet og de to reagensglas i stativet med den svagt blå opløsning",
                cuoh2: "Et reagensglas med et lyseblåt bundfald",
                kompleks: "Et mørkeblåt reagensglas",
                ag: "Et reagensglas med lysegult bundfald ved siden af det mørkeblå",
                affald: "Kolben hældes ned i dunken til tungmetalaffald",
                konklusion: "Reaktionen og de to påvisninger skrevet på en tavle",
                uheld: "Uheldet med {glas}"
            },

            uheld: {
                spild:    "Uheld: {glas} skvulpede ud på bordet.",
                rystet:   "Uheld: {glas} blev rystet uden prop, og en del af indholdet røg ud på bordet.",
                overloeb: "Uheld: {glas} løb over.",
                knust:    "Uheld: {glas} gik i stykker.",
                vaeltet:  "Uheld: {glas} væltede.",
                prop:     "Uheld: {glas} blev rystet så voldsomt, at proppen sprang af, og en del af indholdet sprøjtede ud.",
                dampe:    "Uheld: udsugningen blev slukket, mens der var brom fremme, og bromdampene fra {glas} kom ud i lokalet."
            },
            /* F41: kun hvis han faktisk greb ind, var det ham */
            oprydning: {
                laerer: "Kemichael så det og tørrede op.",
                laererKnust: "Kemichael så det og fejede skårene op.",
                laererDampe: "Kemichael løb ind og tændte udsugningen igen.",
                elev: "Du tørrede selv op.",
                elevDampe: "Du tændte selv udsugningen igen.",
                ingen: "Ingen tørrede op.",
                ingenDampe: "Udsugningen blev ikke tændt igen."
            },

            /* Skemaet siger, hvad der blev dryppet i hvert glas, og hvad der
               skete. Det retter ikke eleven. */
            skema: {
                titel: "Resultatskemaet for de to glas.",
                hoved: ["", "Glas 1", "Glas 2"],
                raekker: {
                    tilsat: "Dryppet i",
                    set: "Det, der skete",
                    paavist: "Påvist"
                },
                tilsat: { nh3: "koncentreret NH₃", ag: "AgNO₃", begge: "NH₃ og AgNO₃", intet: "intet" },
                set: {
                    kompleks: "mørkeblå opløsning",
                    hydroxid: "lyseblåt bundfald",
                    bundfald: "lysegult bundfald",
                    intet: "ingen forandring",
                    ikke: "ikke testet"
                },
                paavist: { cu: "Cu²⁺", br: "Br⁻", begge: "Cu²⁺ og Br⁻", intet: "—" },
                konklusion: "Kobber(II)ionerne er påvist med ammoniak og bromidionerne med sølvnitrat — hver i sit glas. Begge slags ioner kom fra kobber og dibrom i kolben.",
                konklusionAfvig: "Hver test skal have sit eget glas: ammoniak i det ene, til bundfaldet er væk og opløsningen mørkeblå, og sølvnitrat i det andet."
            }
        },

        /* ----- Rundvisningen (js/tur.js) --------------------------------- */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Træk det, der skal bruges, hen over det, det skal bruges på, og slip. Eller klik på det og så på målet. Arbejdet foregår i stinkskabet: kobberet, bromvandet og dråbeflaskerne står på hylden, kolben og de to reagensglas på bordet." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Klik på et glas, og se rumfang, temperatur og indhold. Partiklerne ses i zoomboblen i laboratoriets venstre hjørne." },
            { sel: "#rystknap", titel: "Ryst glasset", tekst: "Vælg kolben, og hold knappen (eller tasten R) nede. Du kan også tage fat i kolben og ryste den med musen — men så skal der være prop i, ellers skvulper det ud." },
            { sel: "#top-ligning", titel: "Reaktionen", tekst: "Reaktionen i kolben, det hele handler om. Teorien ligger under knappen Teori, eller tasten T." },
            { sel: "#forloeb-kort", titel: "Forløbet", tekst: "Trinnene får flueben, når bordet ser rigtigt ud. Hint viser, hvad du skal gøre, og markerer det, det handler om." },
            { sel: "#noterknap", titel: "Noter", tekst: "Uheld og det, Kemichael har sagt, står her. Dine egne noter står under Mine noter, og knappen skriver det valgte glas' aflæsning." },
            { sel: "#foldknap", titel: "Panelet", tekst: "Knappen folder panelet til højre væk, så laboratoriet fylder hele vinduet, og frem igen. Tasten P gør det samme." },
            { sel: "#tavsknap", titel: "Kemichael", tekst: "Taler han for meget, kan han få en mundkurv her eller med tasten L. Så kommer han kun, når der skal ryddes op; det, han ellers ville have sagt, står nederst på scenen og under Noter." }
        ]
    };
}());
