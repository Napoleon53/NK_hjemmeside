/* =====================================================================
   data.js - opgaverne paa fane 1 og 2 (fane 3 og 4 staar i data_yk.js)

   Runde T26 (3. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R27 paa ../faelles/opgavemotor.js (felterne i et trin er forklaret
   oeverst i den fil). Ordene er Kemibogens (B2.3): indgreb, modvirke,
   forskudt, forbrugt og dannet, mod højre og mod venstre, Le Chateliers
   princip, dioxygen.

   Fane 1 er fuldt stilladseret (R12): hver opgave er et indgreb (en
   handling), reaktionen (en handling, ét saet molekyler pr. klik) og saa
   valg mellem tre. Fane 2 bruger det samme paa blodet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    /* ----- Trin, der gaar igen ------------------------------------------------------------- */
    function indgreb(spm, el, hint, svarTekst) {
        return { type: "handling", spm: spm, el: el, boble: "Klik",
            maal: function (s) { return s.indgrebSket(); },
            goer: function (s) { s.springIndgreb(); },
            seIgen: function (s) { s.seIgenIndgreb(); },
            hint: hint, svarTekst: svarTekst };
    }
    /* Efter et klik, der ikke naaede ligevaegt, siger kortet "igen" (Niels 4. dec. 2026:
       "det er ikke tydeligt nok, at man skal trykke 2 gange"). Scenen har samtidig det
       store gule skilt og boblen "Klik igen" (sim_soejler.js). */
    function reaktion(spm, navn, efter) {
        return { type: "handling", el: "kar", boble: "Klik",
            spm: function (s) {
                if (s.reakStatus === "igen") return "Der er ikke ligevægt endnu. Klik på " + navn + " igen.";
                if (s.reakStatus === "lig") return "Nu er der ligevægt.";
                return spm;
            },
            start: function (s) { s.reaktionStart(); },
            maal: function (s) { return !!s.pile && !!s.pile.n1 && s.lig(); },
            goer: function (s) { s.springReaktion(); },
            seIgen: function (s) { s.seIgenReaktion(); },
            efter: efter,
            hint: [navn === "blodet" ? "Blodet er inde i blodåren." : "Beholderen er glaskassen med molekylerne.",
                   "Hvert klik får ét sæt molekyler til at reagere.", "Klik på " + navn + ", til der står i ligevægt."],
            svarTekst: "Reaktionen har forløbet, til der er ligevægt igen." };
    }
    function vej(spm, ok, stof, side) {
        /* side: hvor stoffet staar i skemaet; ok: den rigtige retning */
        var hoejre = ok === "Mod højre";
        return { type: "valg", spm: spm, fastOrden: true,
            svar: [{ t: "Mod højre", ok: hoejre, forkl: hoejre ? "" : stof.forkl },
                   { t: "Mod venstre", ok: !hoejre, forkl: hoejre ? stof.forkl : "" },
                   { t: "Begge veje lige meget", forkl: stof.begge }],
            hint: stof.hint,
            efter: function (s) { s.visMod(); s.visRetning(); },
            slut: stof.slut };
    }

    /* =====================================================================
       FANE 1: MODVIRK INDGREBET (forsoeg og begreb, fuldt stilladseret)
       CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g), K = 4,0 ved 530 °C (bogens eksempel)
       ===================================================================== */
    var KAR = "beholderen";
    D.MODVIRK_OPG = [
        { id: "tilCO", navn: "Tilsæt CO", start: { CO: 1, H2O: 6, CO2: 4, H2: 6 }, app: "flaske", ind: { s: "CO", d: 4 },
          trin: [indgreb("Tilsæt CO. Klik på gasflasken med CO.", "flaske",
                         ["Gasflasken står til venstre for beholderen.", "Der står CO på flaskens etiket.", "Klik på gasflasken."],
                         "Der er kommet 4 CO ind i beholderen."),
                 reaktion("Lad reaktionen forløbe. Klik på beholderen, til der står i ligevægt.", KAR),
                 { type: "valg", spm: "Blev der dannet eller forbrugt CO, da reaktionen forløb?", fastOrden: true,
                   svar: [{ t: "Der blev forbrugt CO", ok: true },
                          { t: "Der blev dannet CO", forkl: "Søjlen med CO blev lavere, da reaktionen forløb. Der er 3 CO nu og 5 lige efter indgrebet." },
                          { t: "CO ændrede sig ikke", forkl: "Søjlen med CO gik fra 5 til 3 molekyler, da reaktionen forløb." }],
                   hint: ["Se på søjlen med CO.", "Lige efter indgrebet var der 5 CO.", "Tallet under CO viser, hvor mange CO der er nu."],
                   efter: function (s) { s.visMod(); },
                   slut: "Der blev forbrugt 2 CO. Den blå pil viser, at reaktionen modvirker indgrebet." },
                 vej("Hvilken vej forløb reaktionen, da CO blev forbrugt?", "Mod højre",
                     { forkl: "CO står til venstre for ⇌. Når CO bliver forbrugt, forløber reaktionen mod højre.",
                       begge: "Så ville antallet af CO ikke have ændret sig. CO blev forbrugt, og CO₂ og H₂ blev dannet.",
                       hint: ["CO står til venstre for ⇌ i reaktionsskemaet.", "Stofferne til venstre bliver forbrugt, når reaktionen forløber mod højre.", "Se, om søjlerne med CO₂ og H₂ blev højere."],
                       slut: "Reaktionen forløb mod højre. Man siger, at ligevægten blev forskudt mod højre." }),
                 { type: "valg", spm: "Er der flere eller færre CO nu end før indgrebet?", fastOrden: true,
                   svar: [{ t: "Flere end før", ok: true },
                          { t: "Lige så mange som før", forkl: "Før indgrebet var der 1 CO, og nu er der 3 CO. Reaktionen ophævede ikke indgrebet helt." },
                          { t: "Færre end før", forkl: "Der er 3 CO nu og 1 CO før indgrebet. Den blå pil er kortere end den orange." }],
                   hint: ["Den orange pil begynder ved antallet før indgrebet.", "Før indgrebet var der 1 CO.", "Den blå pil er kortere end den orange."],
                   slut: "Reaktionen modvirkede indgrebet, men ophævede det ikke helt. Der er 3 CO nu mod 1 CO før indgrebet." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "tilH2", navn: "Tilsæt H₂", start: { CO: 3, H2O: 3, CO2: 9, H2: 4 }, app: "flaske", ind: { s: "H2", d: 5 },
          trin: [indgreb("Tilsæt H₂. Klik på gasflasken med H₂.", "flaske",
                         ["Gasflasken står til venstre for beholderen.", "Der står H₂ på flaskens etiket.", "Klik på gasflasken."],
                         "Der er kommet 5 H₂ ind i beholderen."),
                 reaktion("Lad reaktionen forløbe. Klik på beholderen, til der står i ligevægt.", KAR),
                 { type: "valg", spm: "Blev der dannet eller forbrugt H₂, da reaktionen forløb?", fastOrden: true,
                   svar: [{ t: "Der blev forbrugt H₂", ok: true },
                          { t: "Der blev dannet H₂", forkl: "Søjlen med H₂ blev lavere, da reaktionen forløb. Der er 8 H₂ nu og 9 lige efter indgrebet." },
                          { t: "H₂ ændrede sig ikke", forkl: "Søjlen med H₂ gik fra 9 til 8 molekyler, da reaktionen forløb." }],
                   hint: ["Se på søjlen med H₂.", "Lige efter indgrebet var der 9 H₂.", "Tallet under H₂ viser, hvor mange H₂ der er nu."],
                   efter: function (s) { s.visMod(); },
                   slut: "Der blev forbrugt 1 H₂. Reaktionen modvirker indgrebet, så noget af det tilsatte H₂ bliver forbrugt." },
                 vej("Hvilken vej forløb reaktionen, da H₂ blev forbrugt?", "Mod venstre",
                     { forkl: "H₂ står til højre for ⇌. Når H₂ bliver forbrugt, forløber reaktionen mod venstre.",
                       begge: "Så ville antallet af H₂ ikke have ændret sig. H₂ og CO₂ blev forbrugt, og CO og H₂O blev dannet.",
                       hint: ["H₂ står til højre for ⇌ i reaktionsskemaet.", "Stofferne til højre bliver forbrugt, når reaktionen forløber mod venstre.", "Se, om søjlerne med CO og H₂O blev højere."],
                       slut: "Reaktionen forløb mod venstre. Ligevægten blev forskudt mod venstre." }),
                 { type: "valg", spm: "Hvad skete der med CO og H₂O, da reaktionen forløb?", fastOrden: true,
                   svar: [{ t: "Der blev dannet CO og H₂O", ok: true },
                          { t: "Der blev forbrugt CO og H₂O", forkl: "Søjlerne med CO og H₂O blev højere. Der er 4 af hver nu og 3 lige efter indgrebet." },
                          { t: "CO og H₂O ændrede sig ikke", forkl: "Søjlerne med CO og H₂O gik fra 3 til 4 molekyler, da reaktionen forløb." }],
                   hint: ["Se på søjlerne med CO og H₂O.", "Lige efter indgrebet var der 3 af hver.", "Når reaktionen forløber mod venstre, bliver stofferne til venstre dannet."],
                   slut: "CO og H₂O blev dannet, mens CO₂ og H₂ blev forbrugt. Stofferne på samme side af ⇌ følges ad." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "fjernH2", navn: "Fjern H₂", start: { CO: 4, H2O: 4, CO2: 8, H2: 8 }, app: "hane", ind: { s: "H2", d: -5 },
          trin: [indgreb("Fjern H₂. Klik på hanen.", "hane",
                         ["Hanen sidder på røret til højre for beholderen.", "Hanen lukker kun H₂ ud af beholderen.", "Klik på hanen."],
                         "Der er fjernet 5 H₂ fra beholderen."),
                 reaktion("Lad reaktionen forløbe. Klik på beholderen, til der står i ligevægt.", KAR),
                 { type: "valg", spm: "Blev der dannet eller forbrugt H₂, da reaktionen forløb?", fastOrden: true,
                   svar: [{ t: "Der blev dannet H₂", ok: true },
                          { t: "Der blev forbrugt H₂", forkl: "Søjlen med H₂ blev højere, da reaktionen forløb. Der er 4 H₂ nu og 3 lige efter indgrebet." },
                          { t: "H₂ ændrede sig ikke", forkl: "Søjlen med H₂ gik fra 3 til 4 molekyler, da reaktionen forløb." }],
                   hint: ["Se på søjlen med H₂.", "Lige efter indgrebet var der 3 H₂.", "Tallet under H₂ viser, hvor mange H₂ der er nu."],
                   efter: function (s) { s.visMod(); },
                   slut: "Der blev dannet 1 H₂. Reaktionen modvirker indgrebet, så noget af det fjernede H₂ bliver dannet igen." },
                 vej("Hvilken vej forløb reaktionen, da H₂ blev dannet?", "Mod højre",
                     { forkl: "H₂ står til højre for ⇌. Når H₂ bliver dannet, forløber reaktionen mod højre.",
                       begge: "Så ville antallet af H₂ ikke have ændret sig. CO og H₂O blev forbrugt, og CO₂ og H₂ blev dannet.",
                       hint: ["H₂ står til højre for ⇌ i reaktionsskemaet.", "Stofferne til højre bliver dannet, når reaktionen forløber mod højre.", "Se, om søjlerne med CO og H₂O blev lavere."],
                       slut: "Reaktionen forløb mod højre. Ligevægten blev forskudt mod højre." }),
                 { type: "valg", spm: "Hvad gjorde reaktionen ved indgrebet?", fastOrden: true,
                   svar: [{ t: "Den modvirkede indgrebet", ok: true },
                          { t: "Den ophævede indgrebet helt", forkl: "Før indgrebet var der 8 H₂, og nu er der kun 4 H₂. Indgrebet er ikke ophævet." },
                          { t: "Den forstærkede indgrebet", forkl: "Indgrebet fjernede H₂, og reaktionen dannede H₂ igen. Den blå pil peger modsat den orange." }],
                   hint: ["Den orange pil er indgrebet. Den blå pil er det, reaktionen gjorde.", "Pilene peger hver sin vej.", "Den blå pil er kortere end den orange."],
                   slut: "Reaktionen modvirkede indgrebet, men ophævede det ikke. Der er 4 H₂ nu mod 8 H₂ før indgrebet." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "princip", navn: "Le Chateliers princip", start: { CO: 3, H2O: 3, CO2: 4, H2: 9 }, app: "flaske", ind: { s: "CO2", d: 5 },
          trin: [indgreb("Tilsæt CO₂. Klik på gasflasken med CO₂.", "flaske",
                         ["Gasflasken står til venstre for beholderen.", "Der står CO₂ på flaskens etiket.", "Klik på gasflasken."],
                         "Der er kommet 5 CO₂ ind i beholderen."),
                 { type: "valg", spm: "Hvilken vej vil reaktionen forløbe for at modvirke indgrebet?", fastOrden: true,
                   svar: [{ t: "Mod højre", forkl: "Mod højre bliver der dannet mere CO₂. Det forstærker indgrebet." },
                          { t: "Mod venstre", ok: true },
                          { t: "Den forløber ikke", forkl: "Blandingen er ikke i ligevægt efter indgrebet. Derfor forløber reaktionen." }],
                   hint: ["Indgrebet gav mere CO₂.", "Reaktionen modvirker indgrebet ved at forbruge CO₂.", "CO₂ står til højre for ⇌."],
                   slut: "Reaktionen modvirker indgrebet ved at forbruge CO₂. Det sker, når den forløber mod venstre." },
                 reaktion("Prøv efter. Klik på beholderen, til der står i ligevægt.", KAR, function (s) { s.visMod(); s.visRetning(); }),
                 { type: "valg", spm: "Hvad gør en ligevægt, når den bliver udsat for et indgreb?", fastOrden: true,
                   svar: [{ t: "Den modvirker indgrebet", ok: true },
                          { t: "Den ophæver indgrebet helt", forkl: "Der er 8 CO₂ nu mod 4 CO₂ før indgrebet. Indgrebet er ikke ophævet." },
                          { t: "Den forstærker indgrebet", forkl: "Indgrebet gav mere CO₂, og reaktionen forbrugte noget af det. Det modvirker indgrebet." }],
                   hint: ["Tænk på alle fire indgreb, du har lavet.", "Den blå pil pegede altid modsat den orange.", "Den blå pil var altid kortere end den orange."],
                   slut: "Det er Le Chateliers princip. Bliver en ligevægt udsat for et indgreb, forskydes den i den retning, der modvirker indgrebet." }],
          faerdig: function (s) { s.faerdig(); } }
    ];
    D.MODVIRK_FRI = {
        pause: "Tilsæt CO med gasflasken, fjern H₂ med hanen, og klik på beholderen for at lade reaktionen forløbe.",
        alle: "Du har klaret alle opgaverne. Lav dine egne indgreb med gasflasken og hanen, og klik på beholderen."
    };

    /* =====================================================================
       FANE 2: DIOXYGEN I BLODET (forsoeg og begreb)
       Hb(aq) + O₂(aq) ⇌ HbO₂(aq), [HbO₂] / ([Hb] · [O₂]) = 0,5 (bogens forenkling:
       Hb har ét bindingssted)
       ===================================================================== */
    var BLOD = "blodet";
    D.BLOD_OPG = [
        { id: "lunger", navn: "I lungerne", start: { Hb: 6, O2: 2, HbO2: 6 }, app: "lunger", ind: { s: "O2", d: 4 },
          trin: [indgreb("I lungerne kommer der dioxygen (O₂) ind i blodet. Klik på lungerne.", "lunger",
                         ["Lungerne står til venstre for blodåren.", "Et klik på lungerne sender O₂ ind i blodet.", "Klik på lungerne."],
                         "Der er kommet 4 O₂ ind i blodet."),
                 reaktion("Lad reaktionen forløbe. Klik på blodet, til der står i ligevægt.", BLOD),
                 vej("Hvilken vej forløb reaktionen, da der kom O₂ ind i blodet?", "Mod højre",
                     { forkl: "Søjlen med HbO₂ blev højere. HbO₂ står til højre for ⇌.",
                       begge: "Så ville søjlerne ikke have ændret sig. Der blev forbrugt Hb og O₂.",
                       hint: ["Se, hvilke søjler der blev højere.", "HbO₂ står til højre for ⇌.", "Hb og O₂ blev forbrugt, og HbO₂ blev dannet."],
                       slut: "Reaktionen forløb mod højre og forbrugte noget af det O₂, der kom ind. Ligevægten modvirker indgrebet." }),
                 { type: "valg", spm: "Hvad gør hæmoglobin (Hb) i lungerne?", fastOrden: true,
                   svar: [{ t: "Det binder O₂", ok: true },
                          { t: "Det afgiver O₂", forkl: "I lungerne blev der dannet HbO₂. Hb har bundet O₂." },
                          { t: "Det bliver til O₂", forkl: "Hb og O₂ er to forskellige stoffer. Hb binder O₂ og bliver til HbO₂." }],
                   hint: ["HbO₂ er hæmoglobin, der har bundet O₂.", "Søjlen med HbO₂ blev højere.", "Der blev dannet HbO₂ af Hb og O₂."],
                   slut: "I lungerne binder hæmoglobin dioxygen og bliver til HbO₂. Blodet bærer HbO₂ rundt i kroppen." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "muskel", navn: "I musklen", start: { Hb: 2, O2: 8, HbO2: 8 }, app: "muskel", ind: { s: "O2", d: -7 },
          trin: [indgreb("Musklen bruger dioxygen fra blodet. Klik på musklen.", "muskel",
                         ["Musklen står til højre for blodåren.", "Et klik på musklen fjerner O₂ fra blodet.", "Klik på musklen."],
                         "Musklen har taget 7 O₂ fra blodet."),
                 reaktion("Lad reaktionen forløbe. Klik på blodet, til der står i ligevægt.", BLOD),
                 vej("Hvilken vej forløb reaktionen, da O₂ blev fjernet?", "Mod venstre",
                     { forkl: "Søjlen med HbO₂ blev lavere. Når reaktionen forløber mod højre, bliver der dannet HbO₂.",
                       begge: "Så ville søjlerne ikke have ændret sig. HbO₂ blev til Hb og O₂.",
                       hint: ["Se, hvilke søjler der blev højere.", "O₂ står til venstre for ⇌.", "HbO₂ blev forbrugt, og Hb og O₂ blev dannet."],
                       slut: "Reaktionen forløb mod venstre og dannede noget af det O₂, musklen tog. Ligevægten modvirker indgrebet." }),
                 { type: "valg", spm: "Hvad gør HbO₂ i musklen?", fastOrden: true,
                   svar: [{ t: "Det afgiver O₂", ok: true },
                          { t: "Det binder mere O₂", forkl: "Søjlen med HbO₂ blev lavere i musklen. HbO₂ blev til Hb og O₂." },
                          { t: "Det ændrer sig ikke", forkl: "Der er 6 HbO₂ nu og 8 HbO₂ før. Noget af HbO₂ afgav O₂." }],
                   hint: ["Se på søjlen med HbO₂.", "Søjlen med HbO₂ blev lavere.", "HbO₂ blev til Hb og O₂."],
                   slut: "I musklen afgiver HbO₂ dioxygen. På den måde får musklen O₂ fra blodet." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "loeber", navn: "Når du løber", start: { Hb: 4, O2: 3, HbO2: 6 }, app: "muskel", ind: { s: "O2", d: -2 },
          trin: [indgreb("Når du løber, bruger musklen mere dioxygen. Klik på musklen.", "muskel",
                         ["Musklen står til højre for blodåren.", "Et klik på musklen fjerner O₂ fra blodet.", "Klik på musklen."],
                         "Musklen har taget 2 O₂ mere fra blodet."),
                 reaktion("Lad reaktionen forløbe. Klik på blodet, til der står i ligevægt.", BLOD, function (s) { s.visMod(); s.visRetning(); }),
                 { type: "valg", spm: "Hvorfor afgiver HbO₂ mere O₂, når musklen arbejder?", fastOrden: true,
                   svar: [{ t: "Ligevægten modvirker indgrebet", ok: true },
                          { t: "Blodet løber langsommere", forkl: "Det er det samme blod. Det er ligevægten, der dannede O₂ igen." },
                          { t: "Hb binder mere O₂", forkl: "I musklen blev HbO₂ til Hb og O₂. Hb bandt ikke mere O₂." }],
                   hint: ["Musklen fjernede O₂ fra blodet. Det er et indgreb.", "Reaktionen forløb mod venstre og dannede O₂.", "Ligevægten modvirker et indgreb."],
                   slut: "Musklen fjerner O₂, og ligevægten modvirker det ved at danne O₂. Jo mere O₂ musklen bruger, jo mere O₂ afgiver HbO₂." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "bjerg", navn: "Højdetræning", start: { Hb: 4, O2: 3, HbO2: 6 }, app: "bjerg", ind: { s: "Hb", d: 4 },
          trin: [indgreb("Efter højdetræning har blodet mere hæmoglobin (Hb). Klik på bjerget.", "bjerg",
                         ["Bjerget står til højre for blodåren.", "Et ophold i bjergene giver mere Hb i blodet.", "Klik på bjerget."],
                         "Der er kommet 4 Hb mere i blodet."),
                 reaktion("Lad reaktionen forløbe. Klik på blodet, til der står i ligevægt.", BLOD),
                 vej("Hvilken vej forløb reaktionen, da der kom mere Hb?", "Mod højre",
                     { forkl: "Søjlen med HbO₂ blev højere. HbO₂ står til højre for ⇌.",
                       begge: "Så ville søjlerne ikke have ændret sig. Der blev forbrugt Hb og O₂.",
                       hint: ["Se, hvilke søjler der blev højere.", "HbO₂ står til højre for ⇌.", "Hb og O₂ blev forbrugt, og HbO₂ blev dannet."],
                       slut: "Reaktionen forløb mod højre og forbrugte noget af det ekstra Hb. Ligevægten modvirker indgrebet." }),
                 { type: "valg", spm: "Hvorfor kan blodet bære mere O₂ efter højdetræning?", fastOrden: true,
                   svar: [{ t: "Der er mere HbO₂ i blodet", ok: true },
                          { t: "Der er mere O₂ i blodet", forkl: "Søjlen med O₂ blev lavere. Det er HbO₂, der bærer dioxygen rundt." },
                          { t: "Hb er blevet til O₂", forkl: "Hb bliver ikke til O₂. Hb binder O₂ og bliver til HbO₂." }],
                   hint: ["Blodet bærer dioxygen rundt som HbO₂.", "Se på søjlen med HbO₂.", "Der er 7 HbO₂ nu og 6 HbO₂ før."],
                   slut: "Mere Hb forskyder ligevægten mod højre, så der bliver mere HbO₂. Derfor kan blodet bære mere dioxygen." }],
          faerdig: function (s) { s.faerdig(); } }
    ];
    D.BLOD_FRI = {
        pause: "Klik på lungerne for at sende O₂ ind i blodet, på musklen for at bruge O₂, og på blodet for at lade reaktionen forløbe.",
        alle: "Du har klaret alle opgaverne. Lav dine egne indgreb med lungerne og musklen, og klik på blodet."
    };
}());
