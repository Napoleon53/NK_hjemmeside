/* =====================================================================
   data.js - det faelles og opgaverne paa fane 1, Modvirk indgrebet

   Hver opgave er en liste af trin (o.trin, se js/fane.js), og eleven goer
   én ting ad gangen:

     forsoeg  slags "ind": eleven klikker paa den orange pil (indgrebet)
              slags "mod": eleven klikker paa den blaa pil (ligevaegten
              modvirker indgrebet, og molekylerne reagerer langsomt)
     spm      et spoergsmaal med tre svar
     felter   slags "pile": en pil op eller ned ved hvert af de andre stoffer
              slags "linjer": eleven vaelger ordene i forklaringen

   vis er det, trinnet faar frem i scenen, naar det er loest: linje1,
   linje2 og linje3 (forklaringen i siden), modpil (den stiplede blaa pil
   ved stoffet), retning (den blaa pil under ligevaegtspilen) og pile.

   n er antallet af molekyler, foer der sker noget. ind er antallet, der
   bliver tilsat (+) eller fjernet (−), og x er det antal molekylpar, der
   reagerer mod hoejre (+) eller mod venstre (−). Tallene er valgt, saa
   [CO2]·[H2] / ([CO]·[H2O]) = 1 praecist baade foer og efter (K = 1,0,
   omkring 830 °C). Y og K staar ikke paa denne fane.

   Laengderne er som i data.js: et spoergsmaal hoejst 105 tegn, et svar 34,
   et forsoeg 95, et hint 100, et forkert svar 110 og en ros 160.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = {
        FAERDIG: {},
        /* Navnene til et klik paa en soejle */
        STOF: {
            CO: { navn: "carbonmonoxid" }, H2O: { navn: "vanddamp" },
            CO2: { navn: "carbondioxid" }, H2: { navn: "dihydrogen" },
            Hb: { navn: "hæmoglobin uden dioxygen" }, O2: { navn: "dioxygen" },
            HbO2: { navn: "hæmoglobin med dioxygen" }
        }
    };

    var SE_BLAA = D.SE_BLAA = ["Den blå pil står midt på arket, under ⇌.",
        "Klik på den blå pil under ⇌.",
        "Klik på den blå pil, og vent, til molekylerne har reageret."];

    D.P_MAAL = [
        /* ----- 1: alt ét skridt ad gangen ----------------------------------- */
        {
            id: "tilCO", navn: "Tilsæt CO", stof: "CO", ind: 5, x: 2,
            n: { CO: 1, H2O: 8, CO2: 2, H2: 4 },
            linjer: ["Der bliver tilsat CO.", "Derfor bliver der forbrugt CO.", "Derfor forløber reaktionen mod højre."],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Figuren viser molekylerne i en beholder. Blandingen er i ligevægt.",
                    tekst: "Klik på den orange pil for at tilsætte CO.",
                    set: "Du har lavet et indgreb, som er en ændring udefra. Nu er der mere CO, og blandingen er ikke længere i ligevægt.",
                    hint: ["Den orange pil står over CO til venstre i figuren.",
                        "Klik på den orange pil med teksten Tilsæt CO.",
                        "Klik på Tilsæt CO, og vent, til alle fem molekyler er i beholderen."]
                },
                {
                    del: "spm", vis: ["linje2", "modpil"], om: ["stof"],
                    intro: "At modvirke betyder at gå den modsatte vej.",
                    tekst: "Hvordan modvirker ligevægten, at der er kommet mere CO?",
                    svar: [
                        { t: "Der bliver dannet CO",
                          f: "Det er samme vej som indgrebet. At modvirke er at gå den modsatte vej." },
                        { t: "Der bliver forbrugt CO", ok: true },
                        { t: "Der sker ingenting",
                          f: "Blandingen er ikke i ligevægt, så der sker noget. Ligevægten modvirker indgrebet." }
                    ],
                    hint: ["Den orange pil ved CO peger op, fordi der kom mere CO.",
                        "At modvirke er at gå den modsatte vej. Der skal blive mindre CO.",
                        "Der bliver forbrugt CO."],
                    godt: "Indgrebet gav mere CO. Ligevægten modvirker det ved at forbruge CO. Den blå pil peger modsat den orange."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej skal reaktionen forløbe, når der skal forbruges CO?",
                    svar: [
                        { t: "← Mod venstre",
                          f: "Mod venstre bliver der dannet CO. Der skal forbruges CO." },
                        { t: "Mod højre →", ok: true },
                        { t: "Ingen af vejene",
                          f: "Så bliver der hverken forbrugt eller dannet CO." }
                    ],
                    hint: ["Find CO i reaktionsskemaet. Står CO til venstre eller til højre for ⇌?",
                        "Når reaktionen forløber mod højre, bliver stofferne til venstre forbrugt.",
                        "Reaktionen skal forløbe mod højre."],
                    godt: "CO står til venstre for ⇌. Når reaktionen forløber mod højre, bliver stofferne til venstre forbrugt."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    set: "Der blev forbrugt 2 CO. Ligevægten er blevet forskudt mod højre, og der er ligevægt igen.",
                    hint: SE_BLAA
                },
                {
                    del: "felter", slags: "pile", vis: ["pile"],
                    intro: "Reaktionen forløb mod højre. Klik på en pil ved hvert stof.",
                    tekst: "Blev der mere (↑) eller mindre (↓) af H₂O, CO₂ og H₂?",
                    hint: ["Se på tallene under stofferne. Er tallet blevet større eller mindre?",
                        "Stofferne til venstre bliver forbrugt, og stofferne til højre bliver dannet.",
                        "H₂O får pilen ned. CO₂ og H₂ får pilen op."]
                }
            ],
            loest: "Ligevægten modvirkede indgrebet. Stofferne til venstre blev forbrugt, og stofferne til højre blev dannet."
        },

        /* ----- 2: et stof paa den anden side, og pilene kommer foer ---------- */
        {
            id: "tilH2", navn: "Tilsæt H₂", stof: "H2", ind: 5, x: -2,
            n: { CO: 2, H2O: 4, CO2: 8, H2: 1 },
            linjer: ["Der bliver tilsat H₂.", "Derfor bliver der forbrugt H₂.", "Derfor forløber reaktionen mod venstre."],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Beholderen har fået en ny blanding, som er i ligevægt.",
                    tekst: "Klik på den orange pil for at tilsætte H₂.",
                    set: "Dit indgreb gav mere H₂. Blandingen er ikke længere i ligevægt.",
                    hint: ["Den orange pil står over H₂ til højre i figuren.",
                        "Klik på den orange pil med teksten Tilsæt H₂.",
                        "Klik på Tilsæt H₂, og vent, til alle fem molekyler er i beholderen."]
                },
                {
                    del: "spm", vis: ["linje2", "modpil"], om: ["stof"],
                    tekst: "Hvordan modvirker ligevægten, at der er kommet mere H₂?",
                    svar: [
                        { t: "Der bliver dannet H₂",
                          f: "Det er samme vej som indgrebet. At modvirke er at gå den modsatte vej." },
                        { t: "Der bliver tilsat CO",
                          f: "Ligevægten kan ikke tilsætte noget. Det er et indgreb, og det kommer udefra." },
                        { t: "Der bliver forbrugt H₂", ok: true }
                    ],
                    hint: ["Den orange pil ved H₂ peger op, fordi der kom mere H₂.",
                        "At modvirke er at gå den modsatte vej. Der skal blive mindre H₂.",
                        "Der bliver forbrugt H₂."],
                    godt: "Indgrebet gav mere H₂. Ligevægten modvirker det ved at forbruge H₂."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej skal reaktionen forløbe, når der skal forbruges H₂?",
                    svar: [
                        { t: "← Mod venstre", ok: true },
                        { t: "Mod højre →",
                          f: "Mod højre bliver der dannet H₂. Der skal forbruges H₂." },
                        { t: "Ingen af vejene",
                          f: "Så bliver der hverken forbrugt eller dannet H₂." }
                    ],
                    hint: ["Find H₂ i reaktionsskemaet. Står H₂ til venstre eller til højre for ⇌?",
                        "Når reaktionen forløber mod venstre, bliver stofferne til højre forbrugt.",
                        "Reaktionen skal forløbe mod venstre."],
                    godt: "H₂ står til højre for ⇌. Når reaktionen forløber mod venstre, bliver stofferne til højre forbrugt."
                },
                {
                    del: "felter", slags: "pile", vis: ["pile"],
                    intro: "Reaktionen skal forløbe mod venstre. Klik på en pil ved hvert stof.",
                    tekst: "Kommer der mere (↑) eller mindre (↓) af CO, H₂O og CO₂?",
                    hint: ["Mod venstre bliver stofferne til højre lavet om til stofferne til venstre.",
                        "CO₂ står til højre ligesom H₂. CO og H₂O står til venstre.",
                        "CO og H₂O får pilen op. CO₂ får pilen ned."],
                    godt: "Stofferne på samme side følges ad. CO₂ og H₂ bliver forbrugt, og CO og H₂O bliver dannet."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    set: "Pilene passede. Ligevægten er blevet forskudt mod venstre, og der er ligevægt igen.",
                    hint: SE_BLAA
                },
                {
                    del: "spm", om: ["tal"],
                    tekst: "Hvor mange H₂ er der nu i forhold til før indgrebet?",
                    svar: [
                        { t: "Færre end før",
                          f: "Se tallene under H₂. Sammenlign før og nu." },
                        { t: "Lige så mange som før",
                          f: "Se tallene under H₂. Før var der 1 H₂. Hvor mange er der nu?" },
                        { t: "Flere end før", ok: true }
                    ],
                    hint: ["Se på tallene under H₂.", "Sammenlign tallet før med tallet nu.", "Før var der 1 H₂. Nu er der 4."]
                }
            ],
            loest: "Der er stadig flere H₂ end før. Ligevægten modvirker indgrebet, men den ophæver det ikke."
        },

        /* ----- 3: indgrebet fjerner et stof ---------------------------------- */
        {
            id: "fjernH2", navn: "Fjern H₂", stof: "H2", ind: -6, x: 2,
            n: { CO: 6, H2O: 6, CO2: 6, H2: 6 },
            linjer: ["Der bliver fjernet H₂.", "Derfor bliver der dannet H₂.", "Derfor forløber reaktionen mod højre."],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Et indgreb kan også fjerne et stof. Blandingen er i ligevægt.",
                    tekst: "Klik på den orange pil for at fjerne H₂.",
                    set: "Dit indgreb gav mindre H₂. Den orange pil peger derfor ned.",
                    hint: ["Den orange pil står over H₂ til højre i figuren.",
                        "Klik på den orange pil med teksten Fjern H₂.",
                        "Klik på Fjern H₂, og vent, til molekylerne er væk."]
                },
                {
                    del: "spm", vis: ["linje2", "modpil"], om: ["stof"],
                    tekst: "Hvordan modvirker ligevægten, at H₂ er blevet fjernet?",
                    svar: [
                        { t: "Der bliver dannet H₂", ok: true },
                        { t: "Der bliver forbrugt H₂",
                          f: "Det er samme vej som indgrebet. At modvirke er at gå den modsatte vej." },
                        { t: "Der sker ingenting",
                          f: "Blandingen er ikke i ligevægt, så der sker noget. Ligevægten modvirker indgrebet." }
                    ],
                    hint: ["Den orange pil ved H₂ peger ned, fordi der kom mindre H₂.",
                        "At modvirke er at gå den modsatte vej. Der skal blive mere H₂.",
                        "Der bliver dannet H₂."],
                    godt: "Indgrebet gav mindre H₂. Ligevægten modvirker det ved at danne H₂. Den blå pil peger modsat den orange."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej skal reaktionen forløbe, når der skal dannes H₂?",
                    svar: [
                        { t: "← Mod venstre",
                          f: "Mod venstre bliver der forbrugt H₂. Der skal dannes H₂." },
                        { t: "Mod højre →", ok: true },
                        { t: "Ingen af vejene",
                          f: "Så bliver der hverken forbrugt eller dannet H₂." }
                    ],
                    hint: ["Find H₂ i reaktionsskemaet. Står H₂ til venstre eller til højre for ⇌?",
                        "Når reaktionen forløber mod højre, bliver stofferne til højre dannet.",
                        "Reaktionen skal forløbe mod højre."],
                    godt: "H₂ står til højre for ⇌. Når reaktionen forløber mod højre, bliver stofferne til højre dannet."
                },
                {
                    del: "felter", slags: "pile", vis: ["pile"],
                    intro: "Reaktionen skal forløbe mod højre. Klik på en pil ved hvert stof.",
                    tekst: "Kommer der mere (↑) eller mindre (↓) af CO, H₂O og CO₂?",
                    hint: ["Mod højre bliver stofferne til venstre lavet om til stofferne til højre.",
                        "CO₂ står til højre ligesom H₂. CO og H₂O står til venstre.",
                        "CO og H₂O får pilen ned. CO₂ får pilen op."],
                    godt: "Stofferne på samme side følges ad. CO og H₂O bliver forbrugt, og CO₂ og H₂ bliver dannet."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    hint: SE_BLAA
                }
            ],
            loest: "H₂ blev fjernet, og ligevægten dannede noget af det igen. Den modvirkede indgrebet, men ophævede det ikke."
        },

        /* ----- 4: eleven laver selv forklaringen ------------------------------ */
        {
            id: "fjernCO", navn: "Fjern CO", stof: "CO", ind: -6, x: -2,
            n: { CO: 6, H2O: 6, CO2: 6, H2: 6 },
            linjer: ["Der bliver fjernet CO.", "Derfor bliver der dannet CO.", "Derfor forløber reaktionen mod venstre."],
            /* Ordene, eleven vaelger imellem i hver linje. ok er det rigtige */
            valg: [
                { foer: "Der bliver", ord: ["tilsat", "fjernet"], efter: "CO.", ok: 1,
                  f: "Hvad gjorde den orange pil? Blev der mere eller mindre CO i beholderen?" },
                { foer: "Derfor bliver der", ord: ["forbrugt", "dannet"], efter: "CO.", ok: 1,
                  f: "Indgrebet gav mindre CO. At modvirke er at gå den modsatte vej." },
                { foer: "Derfor forløber reaktionen mod", ord: ["venstre", "højre"], efter: ".", ok: 0,
                  f: "CO står til venstre for ⇌. Mod højre bliver der forbrugt CO." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind",
                    intro: "Blandingen er i ligevægt.",
                    tekst: "Klik på den orange pil for at fjerne CO.",
                    set: "Dit indgreb er lavet, og blandingen er ikke længere i ligevægt. Nu skal du selv lave forklaringen.",
                    hint: ["Den orange pil står over CO til venstre i figuren.",
                        "Klik på den orange pil med teksten Fjern CO.",
                        "Klik på Fjern CO, og vent, til molekylerne er væk."]
                },
                {
                    del: "felter", slags: "linjer", vis: ["linje1", "linje2", "linje3", "modpil", "retning"],
                    intro: "Forklaringen står til højre for figuren.",
                    tekst: "Vælg det rigtige ord i hver af de tre linjer.",
                    hint: ["Begynd med indgrebet. Blev der tilsat eller fjernet CO?",
                        "At modvirke er at gå den modsatte vej. Der skal blive mere CO.",
                        "Der bliver fjernet CO, derfor dannes der CO, og reaktionen forløber mod venstre."],
                    godt: "CO blev fjernet, og ligevægten modvirker det ved at danne CO. Det sker, når reaktionen forløber mod venstre."
                },
                {
                    del: "felter", slags: "pile", vis: ["pile"],
                    intro: "Klik på en pil ved hvert stof.",
                    tekst: "Kommer der mere (↑) eller mindre (↓) af H₂O, CO₂ og H₂?",
                    hint: ["Reaktionen skal forløbe mod venstre.",
                        "H₂O står til venstre ligesom CO. CO₂ og H₂ står til højre.",
                        "H₂O får pilen op. CO₂ og H₂ får pilen ned."],
                    godt: "H₂O bliver dannet sammen med CO. CO₂ og H₂ bliver forbrugt."
                },
                {
                    del: "forsoeg", slags: "mod", vis: ["overblik"],
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    set: "Pilene passede. Forklaringen til højre er blevet til et overblik over de fire indgreb.",
                    hint: SE_BLAA
                },
                {
                    del: "spm", om: ["tavle"],
                    tekst: "Hvad gør ligevægten ved alle fire indgreb i overblikket?",
                    svar: [
                        { t: "Den modvirker indgrebet", ok: true },
                        { t: "Den ophæver indgrebet",
                          f: "Se tallene under CO. Der er ikke lige så mange CO nu som før indgrebet." },
                        { t: "Den forstærker indgrebet",
                          f: "Den blå pil peger modsat den orange i alle fire linjer." }
                    ],
                    hint: ["Se på den orange og den blå pil i hver linje i overblikket.",
                        "Den blå pil peger altid modsat den orange.",
                        "Ligevægten modvirker indgrebet."]
                }
            ],
            loest: "Et indgreb forskyder ligevægten i den retning, der modvirker indgrebet. Det er Le Chateliers princip."
        }
    ];

    /* Overblikket efter den sidste opgave: indgrebet, pilene og retningen */
    D.P_OVERBLIK = [
        { ind: "Tilsæt CO", op: true, vej: 1 },
        { ind: "Tilsæt H₂", op: true, vej: -1 },
        { ind: "Fjern H₂", op: false, vej: 1 },
        { ind: "Fjern CO", op: false, vej: -1 }
    ];

    D.FAERDIG.p = "Alle fire opgaver er løst.";

    D.P_FANE = {
        navn: "p", naesteFane: "fane-b", naesteNavn: "fane 2", maal: D.P_MAAL, overblik: D.P_OVERBLIK,
        stoffer: ["CO", "H2O", "CO2", "H2"],
        side: { CO: -1, H2O: -1, CO2: 1, H2: 1 },
        formel: { CO: "CO", H2O: "H₂O", CO2: "CO₂", H2: "H₂" },
        gas: true, raekker: 8,
        x: { CO: 0.135, H2O: 0.365, midt: 0.5, CO2: 0.635, H2: 0.865 },
        reaktion: {
            ind: { CO: { x: -13, y: 0, v: Math.PI }, H2O: { x: 9, y: 0, v: -Math.PI / 2 } },
            ud: { CO2: { x: -6, y: 0 }, H2: { x: 21, y: 0, v: -Math.PI / 2 } },
            atomer: [["H", ["H2O", 0], ["H2", 0]], ["H", ["H2O", 1], ["H2", 1]],
                ["O", ["CO", 1], ["CO2", 0]], ["O", ["H2O", 2], ["CO2", 1]], ["C", ["CO", 0], ["CO2", 2]]]
        }
    };
}());
