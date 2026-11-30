/* =====================================================================
   data_blod.js - opgaverne paa fane 2, Dioxygen i blodet

   Samme slags opgaver og samme figur som fane 1 (se data.js), nu med
   Hb + O2 <=> HbO2. Hverken Y eller K er naevnt. Hb har ét sted, hvor O2
   kan saette sig (bogens forenkling).

   Tallene passer praecist: [HbO2] / ([Hb]·[O2]) = 0,5 foer og efter hvert
   indgreb, og blodet loeber rundt: lungerne (4, 3, 6) -> (2, 8, 8),
   musklen (2, 8, 8) -> (4, 3, 6), musklen, der arbejder, (4, 3, 6) ->
   (5, 2, 5), og mere Hb (4, 3, 6) -> (7, 2, 7).
   ===================================================================== */
(function () {
    "use strict";

    var D = window.NK.Data;
    var SE_BLAA = D.SE_BLAA;

    D.B_MAAL = [
        {
            id: "ilunge", navn: "I lungerne", sted: "Blodet i lungerne", knap: "Tilsæt O₂", stof: "O2", ind: 7, x: 2,
            n: { Hb: 4, O2: 3, HbO2: 6 },
            linjer: ["Der bliver tilsat O₂.", "Derfor bliver der forbrugt O₂.", "Derfor forløber reaktionen mod højre."],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Hæmoglobin (Hb) i blodet kan binde O₂. I lungerne kommer der O₂ ind i blodet.",
                    tekst: "Klik på den orange pil for at tilsætte O₂.",
                    set: "Indgrebet gav mere O₂ i blodet. Blodet er ikke længere i ligevægt.",
                    hint: ["Den orange pil står over O₂ i figuren.",
                        "Klik på den orange pil med teksten Tilsæt O₂.",
                        "Klik på Tilsæt O₂, og vent, til alle syv molekyler er i blodet."]
                },
                {
                    del: "spm", vis: ["linje2", "modpil"], om: ["stof"],
                    tekst: "Hvordan modvirker ligevægten, at der er kommet mere O₂?",
                    svar: [
                        { t: "Der bliver forbrugt O₂", ok: true },
                        { t: "Der bliver dannet O₂",
                          f: "Det er samme vej som indgrebet. At modvirke er at gå den modsatte vej." },
                        { t: "Der sker ingenting",
                          f: "Blodet er ikke i ligevægt, så der sker noget. Ligevægten modvirker indgrebet." }
                    ],
                    hint: ["Den orange pil ved O₂ peger op, fordi der kom mere O₂.",
                        "At modvirke er at gå den modsatte vej. Der skal blive mindre O₂.",
                        "Der bliver forbrugt O₂."],
                    godt: "Indgrebet gav mere O₂. Ligevægten modvirker det ved at forbruge O₂."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej skal reaktionen forløbe, når der skal forbruges O₂?",
                    svar: [
                        { t: "← Mod venstre",
                          f: "Mod venstre bliver der dannet O₂. Der skal forbruges O₂." },
                        { t: "Mod højre →", ok: true },
                        { t: "Ingen af vejene",
                          f: "Så bliver der hverken forbrugt eller dannet O₂." }
                    ],
                    hint: ["Find O₂ i reaktionsskemaet. Står O₂ til venstre eller til højre for ⇌?",
                        "Når reaktionen forløber mod højre, bliver stofferne til venstre forbrugt.",
                        "Reaktionen skal forløbe mod højre."],
                    godt: "O₂ står til venstre for ⇌. Når reaktionen forløber mod højre, bliver stofferne til venstre forbrugt."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    set: "Reaktionen forløb mod højre, og der blev dannet mere HbO₂. Det er hæmoglobin, som har bundet O₂.",
                    hint: SE_BLAA
                },
                {
                    del: "spm", om: [],
                    tekst: "Hvad gør hæmoglobin (Hb) i lungerne?",
                    svar: [
                        { t: "Det afgiver O₂",
                          f: "Der blev mere HbO₂. Det er hæmoglobin, som har fået O₂ på." },
                        { t: "Det bliver til O₂",
                          f: "Hæmoglobin kan ikke blive til O₂. Se, hvad Hb og O₂ bliver til i reaktionsskemaet." },
                        { t: "Det binder O₂", ok: true }
                    ],
                    hint: ["Se på tallene under HbO₂. Blev der flere eller færre?",
                        "HbO₂ er hæmoglobin, som har bundet O₂.",
                        "Hæmoglobin binder O₂ i lungerne."]
                }
            ],
            loest: "I lungerne binder hæmoglobin O₂. Derfor kan blodet bære O₂ rundt i kroppen."
        },
        {
            id: "imuskel", navn: "I musklen", sted: "Blodet i musklen", knap: "Fjern O₂", stof: "O2", ind: -7, x: -2,
            n: { Hb: 2, O2: 8, HbO2: 8 },
            linjer: ["Der bliver fjernet O₂.", "Derfor bliver der dannet O₂.", "Derfor forløber reaktionen mod venstre."],
            trin: [
                {
                    del: "forsoeg", slags: "ind", vis: ["linje1"],
                    intro: "Nu er blodet løbet hen til en muskel. Musklen bruger O₂.",
                    tekst: "Klik på den orange pil for at fjerne O₂.",
                    set: "Indgrebet gav mindre O₂ i blodet. Blodet er ikke længere i ligevægt.",
                    hint: ["Den orange pil står over O₂ i figuren.",
                        "Klik på den orange pil med teksten Fjern O₂.",
                        "Klik på Fjern O₂, og vent, til molekylerne er væk."]
                },
                {
                    del: "spm", vis: ["linje2", "modpil"], om: ["stof"],
                    tekst: "Hvordan modvirker ligevægten, at O₂ er blevet fjernet?",
                    svar: [
                        { t: "Der bliver forbrugt O₂",
                          f: "Det er samme vej som indgrebet. At modvirke er at gå den modsatte vej." },
                        { t: "Der bliver dannet O₂", ok: true },
                        { t: "Der sker ingenting",
                          f: "Blodet er ikke i ligevægt, så der sker noget. Ligevægten modvirker indgrebet." }
                    ],
                    hint: ["Den orange pil ved O₂ peger ned, fordi der kom mindre O₂.",
                        "At modvirke er at gå den modsatte vej. Der skal blive mere O₂.",
                        "Der bliver dannet O₂."],
                    godt: "Indgrebet gav mindre O₂. Ligevægten modvirker det ved at danne O₂."
                },
                {
                    del: "spm", vis: ["linje3", "retning"], om: ["midt"],
                    tekst: "Hvilken vej skal reaktionen forløbe, når der skal dannes O₂?",
                    svar: [
                        { t: "← Mod venstre", ok: true },
                        { t: "Mod højre →",
                          f: "Mod højre bliver der forbrugt O₂. Der skal dannes O₂." },
                        { t: "Ingen af vejene",
                          f: "Så bliver der hverken forbrugt eller dannet O₂." }
                    ],
                    hint: ["Find O₂ i reaktionsskemaet. Står O₂ til venstre eller til højre for ⇌?",
                        "Når reaktionen forløber mod venstre, bliver stofferne til venstre dannet.",
                        "Reaktionen skal forløbe mod venstre."],
                    godt: "O₂ står til venstre for ⇌. Når reaktionen forløber mod venstre, bliver stofferne til venstre dannet."
                },
                {
                    del: "felter", slags: "pile", vis: ["pile"],
                    intro: "Reaktionen skal forløbe mod venstre. Klik på en pil ved hvert stof.",
                    tekst: "Kommer der mere (↑) eller mindre (↓) af Hb og HbO₂?",
                    hint: ["Mod venstre bliver HbO₂ lavet om til Hb og O₂.",
                        "HbO₂ står til højre for ⇌, og Hb står til venstre.",
                        "Hb får pilen op. HbO₂ får pilen ned."],
                    godt: "HbO₂ bliver forbrugt, og Hb og O₂ bliver dannet."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    set: "Pilene passede. HbO₂ blev til Hb og O₂.",
                    hint: SE_BLAA
                },
                {
                    del: "spm", om: [],
                    tekst: "Hvad gør HbO₂ i musklen?",
                    svar: [
                        { t: "Det binder mere O₂",
                          f: "Der blev færre HbO₂ og flere Hb. Se tallene under søjlerne." },
                        { t: "Det afgiver O₂", ok: true },
                        { t: "Det ændrer sig ikke",
                          f: "Se tallene under HbO₂. Sammenlign før og nu." }
                    ],
                    hint: ["Se på tallene under HbO₂. Blev der flere eller færre?",
                        "HbO₂ blev til Hb og O₂.",
                        "HbO₂ afgiver O₂ i musklen."]
                }
            ],
            loest: "I musklen afgiver HbO₂ noget af sit O₂. På den måde får musklen O₂ fra blodet."
        },
        {
            id: "loeber", navn: "Når du løber", sted: "Blodet i musklen", knap: "Fjern O₂", stof: "O2", ind: -2, x: -1,
            n: { Hb: 4, O2: 3, HbO2: 6 },
            linjer: ["Der bliver fjernet O₂.", "Derfor bliver der dannet O₂.", "Derfor forløber reaktionen mod venstre."],
            valg: [
                { foer: "Der bliver", ord: ["fjernet", "tilsat"], efter: "O₂.", ok: 0,
                  f: "Hvad gjorde den orange pil? Blev der mere eller mindre O₂ i blodet?" },
                { foer: "Derfor bliver der", ord: ["forbrugt", "dannet"], efter: "O₂.", ok: 1,
                  f: "Indgrebet gav mindre O₂. At modvirke er at gå den modsatte vej." },
                { foer: "Derfor forløber reaktionen mod", ord: ["venstre", "højre"], efter: ".", ok: 0,
                  f: "O₂ står til venstre for ⇌. Mod højre bliver der forbrugt O₂." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind",
                    intro: "Når du løber, bruger musklen endnu mere O₂.",
                    tekst: "Klik på den orange pil for at fjerne O₂.",
                    set: "Indgrebet gav mindre O₂ i blodet. Nu skal du selv lave forklaringen.",
                    hint: ["Den orange pil står over O₂ i figuren.",
                        "Klik på den orange pil med teksten Fjern O₂.",
                        "Klik på Fjern O₂, og vent, til molekylerne er væk."]
                },
                {
                    del: "felter", slags: "linjer", vis: ["linje1", "linje2", "linje3", "modpil", "retning"],
                    intro: "Forklaringen står til højre for figuren.",
                    tekst: "Vælg det rigtige ord i hver af de tre linjer.",
                    hint: ["Begynd med indgrebet. Blev der tilsat eller fjernet O₂?",
                        "At modvirke er at gå den modsatte vej. Der skal blive mere O₂.",
                        "Der bliver fjernet O₂, derfor dannes der O₂, og reaktionen forløber mod venstre."],
                    godt: "O₂ blev fjernet, og ligevægten modvirker det ved at danne O₂."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    hint: SE_BLAA
                }
            ],
            loest: "HbO₂ afgav endnu mere O₂. En muskel, der arbejder, får derfor mere O₂ fra blodet."
        },
        {
            id: "mereHb", navn: "Højdetræning", sted: "Blodet efter højdetræning", knap: "Tilsæt Hb", stof: "Hb", ind: 4, x: 1,
            n: { Hb: 4, O2: 3, HbO2: 6 },
            linjer: ["Der bliver tilsat Hb.", "Derfor bliver der forbrugt Hb.", "Derfor forløber reaktionen mod højre."],
            valg: [
                { foer: "Der bliver", ord: ["tilsat", "fjernet"], efter: "Hb.", ok: 0,
                  f: "Hvad gjorde den orange pil? Blev der mere eller mindre Hb i blodet?" },
                { foer: "Derfor bliver der", ord: ["dannet", "forbrugt"], efter: "Hb.", ok: 1,
                  f: "Indgrebet gav mere Hb. At modvirke er at gå den modsatte vej." },
                { foer: "Derfor forløber reaktionen mod", ord: ["venstre", "højre"], efter: ".", ok: 1,
                  f: "Hb står til venstre for ⇌. Mod venstre bliver der dannet Hb." }
            ],
            trin: [
                {
                    del: "forsoeg", slags: "ind",
                    intro: "Efter nogle uger i bjergene har kroppen dannet mere hæmoglobin (Hb).",
                    tekst: "Klik på den orange pil for at tilsætte Hb.",
                    set: "Indgrebet gav mere Hb i blodet. Nu skal du selv lave forklaringen.",
                    hint: ["Den orange pil står over Hb til venstre i figuren.",
                        "Klik på den orange pil med teksten Tilsæt Hb.",
                        "Klik på Tilsæt Hb, og vent, til alle fire er i blodet."]
                },
                {
                    del: "felter", slags: "linjer", vis: ["linje1", "linje2", "linje3", "modpil", "retning"],
                    intro: "Forklaringen står til højre for figuren.",
                    tekst: "Vælg det rigtige ord i hver af de tre linjer.",
                    hint: ["Begynd med indgrebet. Blev der tilsat eller fjernet Hb?",
                        "At modvirke er at gå den modsatte vej. Der skal blive mindre Hb.",
                        "Der bliver tilsat Hb, derfor forbruges der Hb, og reaktionen forløber mod højre."],
                    godt: "Hb blev tilsat, og ligevægten modvirker det ved at forbruge Hb."
                },
                {
                    del: "felter", slags: "pile", vis: ["pile"],
                    intro: "Reaktionen skal forløbe mod højre. Klik på en pil ved hvert stof.",
                    tekst: "Kommer der mere (↑) eller mindre (↓) af O₂ og HbO₂?",
                    hint: ["Mod højre bliver Hb og O₂ lavet om til HbO₂.",
                        "O₂ står til venstre for ⇌, og HbO₂ står til højre.",
                        "O₂ får pilen ned. HbO₂ får pilen op."],
                    godt: "O₂ bliver forbrugt sammen med Hb, og der bliver dannet mere HbO₂."
                },
                {
                    del: "forsoeg", slags: "mod",
                    tekst: "Klik på den blå pil, og se ligevægten modvirke indgrebet.",
                    hint: SE_BLAA
                }
            ],
            loest: "Mere Hb giver mere HbO₂. Derfor kan blodet bære mere O₂ efter højdetræning."
        }
    ];

    D.FAERDIG.b = "Alle fire opgaver er løst.";

    D.B_FANE = {
        navn: "b", naesteFane: "fane-i", naesteNavn: "fane 3", maal: D.B_MAAL,
        stoffer: ["Hb", "O2", "HbO2"],
        side: { Hb: -1, O2: -1, HbO2: 1 },
        formel: { Hb: "Hb", O2: "O₂", HbO2: "HbO₂" },
        gas: false, raekker: 10,
        x: { Hb: 0.13, O2: 0.35, midt: 0.6, HbO2: 0.815 },
        reaktion: {
            ind: { Hb: { x: -17, y: 0 }, O2: { x: 10, y: 0 } },
            ud: { HbO2: { x: 0, y: 0 } },
            atomer: [["O", ["O2", 1], ["HbO2", 0]], ["O", ["O2", 0], ["HbO2", 1]], ["Hb", ["Hb", 0], ["HbO2", 2]]]
        }
    };
}());
