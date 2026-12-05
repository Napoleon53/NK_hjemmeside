/* =====================================================================
   data_lys.js - opgaverne paa fane 1 Farven (B5.1 Lys og farver)

   Runde T28 (5. dec. 2026). Fuldt stilladseret (R12): hver opgave i smaa
   trin, og hvert svar er et valg mellem tre eller et klik i scenen.
   Raekkefoelgen er bogens: hvidt lys og bølgelængder, et stof absorberer
   lys, og farvecirklen med komplementaerfarverne. Opgave 4 er bogens
   eksempel med kobber(II)sulfat i bogens tre trin.

   Scenen staar i sim_lys.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;

    function lygte(tekst) {
        return { type: "handling", spm: tekst, el: "lygte", boble: "Klik",
            maal: function (s) { return s.lyser(); },
            goer: function (s) { s.taend(); },
            seIgen: function (s) { s.taend(); },
            hint: ["Lommelygten ligger til venstre.", "Lommelygten har en gul ramme.", "Klik på lommelygten."],
            svarTekst: "Lommelygten er tændt." };
    }

    function ring(stof, tekst, hint, slut) {
        return { type: "handling", erSvar: true, spm: tekst, el: "ring", boble: "Klik i ringen",
            start: function (s) { s.cirkel = 1; s.klikOk = false; s.fejlKlik = null; },
            maal: function (s) { return s.klikOk; },
            goer: function (s) { s.findAbs(); },
            hint: hint, svarTekst: "Det absorberede lys har en hvid ramme i farvecirklen.", slut: slut };
    }

    D.LYS_OPG = [
        /* ----- 1. Hvidt lys og bølgelængderne (bogens figur lys-spektrum) ------------------ */
        { id: "hvidt", navn: "Hvidt lys",
          trin: [
              lygte("Tænd lommelygten, og send hvidt lys gennem prismet."),
              { type: "valg", spm: "Hvad består det hvide lys fra lommelygten af?",
                svar: [{ t: "Alle farverne i det synlige lys", ok: true },
                       { t: "Kun hvidt lys", forkl: "Prismet deler det hvide lys i seks farver. Hvidt lys er en blanding af dem." },
                       { t: "Rødt og blåt lys", forkl: "Der kommer også violet, grønt, gult og orange lys ud af prismet." }],
                hint: ["Se på lyset, der kommer ud af prismet.", "Prismet deler lyset i farver, men laver ikke selv lyset.", "Tæl farverne på skalaen. Alle seks kom fra lommelygten."],
                slut: "Hvidt lys er en blanding af alle farverne i det synlige lys." },
              { type: "valg", spm: "Hvilken farve har lys med bølgelængden 650 nm?", fastOrden: true,
                start: function (s) { s.mark = { l: 650 }; },
                svar: [{ t: "Violet", forkl: "Violet lys har bølgelængder fra 400 til 450 nm. Find 650 nm på skalaen." },
                       { t: "Grønt", forkl: "Grønt lys har bølgelængder fra 495 til 570 nm. Find 650 nm på skalaen." },
                       { t: "Rødt", ok: true }],
                hint: ["Tallene under skalaen er bølgelængder i nm.", "650 nm har en sort pil over skalaen.", "Se på farven på skalaen lige under pilen."],
                til: "m650", flyvTekst: "rødt", efter: function (s) { s.mark.svar = "rødt"; },
                slut: "Lys med bølgelængder fra 620 til 700 nm er rødt." },
              { type: "valg", spm: "Hvad kaldes lys med bølgelængden 350 nm?",
                start: function (s) { s.mark = { l: 350 }; s.uvSpm = true; },
                svar: [{ t: "Ultraviolet lys", ok: true },
                       { t: "Violet lys", forkl: "Violet lys begynder ved 400 nm. Lys med en kortere bølgelængde kan øjet ikke se." },
                       { t: "Infrarødt lys", forkl: "Infrarødt lys har bølgelængder over 700 nm og ligger til højre for det røde lys." }],
                hint: ["Synligt lys går fra 400 nm til 700 nm.", "350 nm ligger til venstre for det synlige lys.", "Lys med en kortere bølgelængde end violet lys hedder ultraviolet lys."],
                til: "uv", flyvTekst: "ultraviolet", efter: function (s) { s.uvSpm = false; s.uv = "ultraviolet"; },
                slut: "Ultraviolet lys har en kortere bølgelængde end violet lys og kan ikke ses." },
              { type: "valg", spm: "Hvilket lys har mest energi, lys med 350 nm eller lys med 650 nm?", fastOrden: true,
                svar: [{ t: "Lys med 350 nm", ok: true },
                       { t: "Lys med 650 nm", forkl: "Lys med en lang bølgelængde har lille energi." },
                       { t: "De har lige meget", forkl: "Bølgelængden bestemmer både lysets farve og lysets energi." }],
                hint: ["Bølgelængden bestemmer både farven og energien.", "Jo kortere bølgelængden er, jo mere energi har lyset.", "350 nm er den korteste af de to bølgelængder."],
                slut: "Jo kortere bølgelængden er, jo mere energi har lyset. Derfor kan ultraviolet lys skade huden." }
          ],
          faerdig: function (s) { s.lys = { a: 1, b: 1 }; s.mark = { l: 350 }; s.uv = "ultraviolet"; } },

        /* ----- 2. Rød saft (bogens figur lys-absorption) ------------------------------------ */
        { id: "saft", navn: "Rød saft",
          trin: [
              lygte("Tænd lommelygten, og send hvidt lys gennem den røde saft."),
              { type: "valg", spm: "Hvilke farver absorberer den røde saft?",
                start: function (s) { s.abs = "?"; },
                svar: [{ t: "Violet, blåt og grønt lys", ok: true },
                       { t: "Gult, orange og rødt lys", forkl: "Det gule, orange og røde lys slipper igennem saften og når frem til øjet." },
                       { t: "Rødt lys", forkl: "Det røde lys slipper igennem saften. Følg den røde stråle hen til øjet." }],
                hint: ["At absorbere lys betyder, at saften optager lysets energi, så lyset ikke kommer videre.", "Se, hvilke stråler der stopper inde i saften.", "Tre stråler forsvinder i saften."],
                til: "abs", flyvTekst: "violet, blåt og grønt lys", efter: function (s) { s.abs = "violet, blåt og grønt lys"; },
                slut: "Violet, blåt og grønt lys bliver absorberet i saften." },
              { type: "valg", spm: "Hvilke farver når frem til øjet fra den røde saft?",
                start: function (s) { s.frem = "?"; },
                svar: [{ t: "Gult, orange og rødt lys", ok: true },
                       { t: "Alle seks farver", forkl: "Tre af farverne stopper inde i saften." },
                       { t: "Kun rødt lys", forkl: "Følg strålerne fra saften hen til øjet. Tre farver når frem." }],
                hint: ["Følg strålerne fra saften hen til øjet.", "Det lys, der ikke bliver absorberet, slipper igennem.", "Tre farver når frem til øjet."],
                til: "frem", flyvTekst: "gult, orange og rødt lys", efter: function (s) { s.frem = "gult, orange og rødt lys"; s.ser = "saften ser rød ud"; },
                slut: "Vi ser det lys, der er tilbage. Den røde saft absorberer ikke rødt lys. Derfor ser den rød ud." }
          ],
          faerdig: function (s) { s.lys = { a: 1, b: 1 }; s.abs = "violet, blåt og grønt lys"; s.frem = "gult, orange og rødt lys"; s.ser = "saften ser rød ud"; } },

        /* ----- 3. Permanganat og farvecirklen (bogens figur farvecirkel) -------------------- */
        { id: "permanganat", navn: "Farvecirklen",
          trin: [
              lygte("Tænd lommelygten, og send hvidt lys gennem permanganaten."),
              { type: "valg", spm: "Hvilket lys absorberer permanganaten?",
                start: function (s) { s.abs = "?"; },
                svar: [{ t: "Grønt lys", ok: true },
                       { t: "Violet lys", forkl: "Det violette lys slipper igennem. Følg den violette stråle hen til øjet." },
                       { t: "Rødt lys", forkl: "Det røde lys slipper igennem. Følg den røde stråle hen til øjet." }],
                hint: ["Se, hvilken stråle der stopper inde i permanganaten.", "Én stråle forsvinder i glasset.", "Strålen i midten forsvinder."],
                til: "abs", flyvTekst: "grønt lys", efter: function (s) { s.abs = "grønt lys"; },
                slut: "Permanganat absorberer grønt lys. De andre farver slipper igennem." },
              ring("permanganat", "Klik på det grønne lys i farvecirklen.",
                  ["Farvecirklen viser farverne i en ring. Tallene inde i ringen er bølgelængder i nm.", "Grønt lys har bølgelængder omkring 530 nm.", "Grøn står nederst til højre i ringen."],
                  "Grønt lys står i farvecirklen ved omkring 530 nm."),
              { type: "valg", spm: "Hvilken farve står lige over for grøn i farvecirklen?",
                start: function (s) { s.tvaers(); s.navneSkjul = { lilla: true }; },
                svar: [{ t: "Lilla", ok: true },
                       { t: "Rød", forkl: "Rød står øverst i ringen. Følg pilen fra grøn gennem midten af cirklen." },
                       { t: "Blå", forkl: "Blå står nederst til venstre. Følg pilen fra grøn gennem midten af cirklen." }],
                hint: ["Pilen går fra grøn gennem midten af cirklen.", "Spørgsmålstegnet står, hvor pilen ender.", "Farven lige over for grøn står øverst til venstre i ringen."],
                til: "modsat", efter: function (s) { s.navneSkjul = null; s.vis(); },
                slut: "Permanganat absorberer grønt lys og ser derfor lilla ud. Lilla og grøn er komplementærfarver." }
          ],
          faerdig: function (s) { s.lys = { a: 1, b: 1 }; s.abs = "grønt lys"; s.cirkel = 1; s.findAbs(); s.pil = { fra: s.stof.fra, til: s.stof.til, t: 1 }; s.vis(); } },

        /* ----- 4. Kobber(II)sulfat (bogens eksempel i tre trin) ----------------------------- */
        { id: "kobbersulfat", navn: "Kobber(II)sulfat",
          trin: [
              lygte("Tænd lommelygten, og send hvidt lys gennem kobber(II)sulfat."),
              { type: "valg", spm: "Hvilket lys absorberer opløsningen af kobber(II)sulfat?",
                start: function (s) { s.abs = "?"; },
                svar: [{ t: "Orange og rødt lys", ok: true },
                       { t: "Blåt og grønt lys", forkl: "Det blå og det grønne lys slipper igennem. Følg strålerne hen til øjet." },
                       { t: "Violet lys", forkl: "Det violette lys slipper igennem. Følg den violette stråle hen til øjet." }],
                hint: ["Se, hvilke stråler der stopper inde i opløsningen.", "To stråler forsvinder i glasset.", "De to nederste stråler forsvinder."],
                til: "abs", flyvTekst: "orange og rødt lys", efter: function (s) { s.abs = "orange og rødt lys"; },
                slut: "Kobber(II)sulfat absorberer orange og rødt lys." },
              ring("kobbersulfat", "Klik på det orange og røde lys i farvecirklen.",
                  ["Tallene inde i ringen er bølgelængder i nm.", "Orange og rødt lys har bølgelængder fra omkring 590 til 700 nm.", "Orange og rød står øverst i ringen."],
                  "Orange og rødt lys står øverst i farvecirklen."),
              { type: "valg", spm: "Hvilke farver står lige over for orange og rød i farvecirklen?",
                start: function (s) { s.tvaers(); s.navneSkjul = { "blå": true, "blågrøn": true }; },
                svar: [{ t: "Blå og blågrøn", ok: true },
                       { t: "Gul og grøn", forkl: "Gul og grøn står til højre i ringen. Følg pilen gennem midten af cirklen." },
                       { t: "Violet og lilla", forkl: "Violet og lilla står til venstre i ringen. Følg pilen gennem midten af cirklen." }],
                hint: ["Pilen går fra orange og rød gennem midten af cirklen.", "Spørgsmålstegnet står, hvor pilen ender.", "Pilen ender nederst i ringen."],
                til: "modsat", flyvTekst: "blå og blågrøn", efter: function (s) { s.navneSkjul = null; s.spmV = null; },
                slut: "Blå og blågrøn står lige over for orange og rød nederst i cirklen." },
              { type: "valg", spm: "Hvilken farve har opløsningen af kobber(II)sulfat?",
                svar: [{ t: "Turkis", ok: true },
                       { t: "Orange", forkl: "Det orange lys bliver absorberet. Vi ser det lys, der er tilbage." },
                       { t: "Gul", forkl: "Gul står over for violet og blå. Følg pilen fra orange og rød." }],
                hint: ["Vi ser det lys, der er tilbage.", "Vi ser farverne lige over for det absorberede lys.", "Blå med et svagt grønligt skær kaldes turkis."],
                efter: function (s) { s.vis(); },
                slut: "Opløsningen er blå med et svagt grønligt skær. Den farve kaldes turkis." }
          ],
          faerdig: function (s) { s.lys = { a: 1, b: 1 }; s.abs = "orange og rødt lys"; s.cirkel = 1; s.findAbs(); s.pil = { fra: s.stof.fra, til: s.stof.til, t: 1 }; s.vis(); } }
    ];
}());
