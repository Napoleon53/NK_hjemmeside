/* =====================================================================
   data_spektrum.js - opgaverne paa fane 2 Spektret (B5.2 og opgaverne til B5.1)

   Runde T28 (5. dec. 2026). Spektrene og farvecirklen: E129 med bogens
   λmax = 504 nm (B5.2), E133 og den groenne sodavand med E102 og E133
   (bogens opgave til B5.1), Byg farven med én top, der traekkes, naar
   eleven har svaret paa, hvilket lys der skal absorberes (R9), og
   spillet Ram farven paa tid (R26).

   Scenen staar i sim_spektrum.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;

    function maal(navn) {
        return { type: "handling", spm: "Klik på spektrofotometeret, og mål spektret for " + navn + ".", el: "spektro", boble: "Klik",
            maal: function (s) { return s.maalt; },
            goer: function (s) { s.maalSpektret(); },
            seIgen: function (s) { s.maalSpektret(); },
            hint: ["Spektrofotometeret står øverst til højre.", "Spektrofotometeret har en gul ramme.", "Klik på spektrofotometeret."],
            svarTekst: "Spektret for " + navn + " er målt." };
    }

    /* R9: eleven svarer foerst paa, hvilket lys der skal absorberes, og traekker saa toppen derhen */
    function traek(farve, lys, l, fra, hint, slut) {
        return { type: "handling", erSvar: true, spm: "Træk toppen hen til " + lys + ", så opløsningen bliver " + farve + ".", el: "top", boble: "Træk",
            start: function (s) { if (s.navn() === farve) s.top.l = fra; },
            maal: function (s) { return !s.greb && s.navn() === farve; },
            goer: function (s) { s.top.l = l; },
            hint: hint, svarTekst: "Opløsningen er " + farve + ".", slut: slut };
    }

    D.SPEKTRUM_OPG = [
        /* ----- 1. E129 (bogens spektrum i B5.2) --------------------------------------------- */
        { id: "e129", navn: "E129",
          trin: [
              maal("E129"),
              { type: "valg", spm: "Ved hvilken bølgelængde absorberer E129 mest?", fastOrden: true,
                start: function (s) { s.lmax = 1; },
                svar: [{ t: "445 nm", forkl: "Kurven er lavere ved 445 nm. Find det højeste punkt på kurven." },
                       { t: "504 nm", ok: true },
                       { t: "620 nm", forkl: "Ved 620 nm er absorbansen næsten 0. Find det højeste punkt på kurven." }],
                hint: ["Absorbansen er størst, hvor kurven er højest.", "Find toppen af kurven, og gå lodret ned til aksen.", "Toppen står lige til højre for 500 nm."],
                til: "lmax", flyvTekst: "504 nm", efter: function (s) { s.lmax = 2; },
                slut: "Den bølgelængde, hvor absorbansen er størst, kaldes λₘₐₓ. For E129 er λₘₐₓ = 504 nm." },
              { type: "valg", spm: "Hvilken farve har lys ved 504 nm i farvecirklen?",
                start: function (s) { s.cirkel = 1; s.kryds = { fra: s.stof.ring.fra, til: s.stof.ring.til }; },
                svar: [{ t: "Blågrøn", ok: true },
                       { t: "Rød", forkl: "Rød står øverst i ringen ved 650 nm. Find 500 nm inde i ringen." },
                       { t: "Violet", forkl: "Violet står til venstre i ringen ved 400 nm. Find 500 nm inde i ringen." }],
                hint: ["Tallene inde i ringen er bølgelængder i nm.", "Den hvide ramme står ved 500 nm.", "Læs navnet uden for den hvide ramme."],
                slut: "Lys ved 504 nm er blågrønt. E129 absorberer mest blågrønt lys." },
              { type: "valg", spm: "Hvilken farve har E129?",
                start: function (s) { s.visCirkel(); s.navneSkjul = { "rød": true }; },
                svar: [{ t: "Rød", ok: true },
                       { t: "Blågrøn", forkl: "Det blågrønne lys bliver absorberet. Vi ser det lys, der er tilbage." },
                       { t: "Gul", forkl: "Gul står over for violet og blå. Følg pilen fra blågrøn gennem midten af cirklen." }],
                hint: ["Vi ser det lys, der ikke bliver absorberet.", "Følg pilen fra blågrøn gennem midten af cirklen.", "Spørgsmålstegnet står, hvor pilen ender."],
                til: "modsat", flyvTekst: "rød", efter: function (s) { s.navneSkjul = null; s.visFarve(); },
                slut: "E129 absorberer blågrønt lys og ser derfor rød ud. Rød er komplementærfarven til blågrøn." }
          ],
          faerdig: function (s) { s.maalt = true; s.lmax = 2; s.visCirkel(); s.koe.spring(); s.visFarve(); } },

        /* ----- 2. E133 (bogens opgave til B5.1) ----------------------------------------------- */
        { id: "e133", navn: "E133",
          trin: [
              maal("E133"),
              { type: "felt", spm: "Aflæs λₘₐₓ for E133 på spektret.",
                pre: "λₘₐₓ =", enhed: "nm", facit: 630, tol: 0.015, facitTekst: "630",
                start: function (s) { s.lmax = 1; },
                fejl: function (v) {
                    if (Math.abs(v - 412) < 12) return "Den lille top ved 412 nm er lav. λₘₐₓ er der, hvor kurven er højest.";
                    if (Math.abs(v - 504) < 8) return "504 nm er λₘₐₓ for E129. Aflæs toppen af kurven for E133.";
                    return "";
                },
                forkert: "Find det højeste punkt på kurven, og aflæs bølgelængden på aksen lige under det.",
                hint: ["λₘₐₓ er den bølgelængde, hvor absorbansen er størst.", "Find det højeste punkt på kurven, og gå lodret ned til aksen.", "Toppen står mellem 600 og 650 nm."],
                til: "lmax", efter: function (s) { s.lmax = 2; },
                slut: "For E133 er λₘₐₓ = 630 nm." },
              { type: "valg", spm: "Hvilken farve har lys ved 630 nm?",
                svar: [{ t: "Rødt", ok: true },
                       { t: "Blåt", forkl: "Blåt lys har bølgelængder fra 450 til 495 nm. Se på regnbuen under aksen ved 630 nm." },
                       { t: "Grønt", forkl: "Grønt lys har bølgelængder fra 495 til 570 nm. Se på regnbuen under aksen ved 630 nm." }],
                hint: ["Regnbuen under aksen viser lysets farve ved hver bølgelængde.", "Find 630 nm under aksen.", "Lys over 620 nm er rødt."],
                slut: "E133 absorberer rødt lys og også lidt af det orange lys lige ved siden af." },
              { type: "valg", spm: "Hvilken farve har E133?",
                start: function (s) { s.visCirkel(); s.navneSkjul = { "blå": true, "blågrøn": true }; },
                svar: [{ t: "Blå", ok: true },
                       { t: "Rød", forkl: "Det røde lys bliver absorberet. Vi ser det lys, der er tilbage." },
                       { t: "Gul", forkl: "Gul står over for violet og blå. Følg pilen fra rød og orange gennem midten af cirklen." }],
                hint: ["Vi ser det lys, der ikke bliver absorberet.", "Følg pilen fra rød og orange gennem midten af cirklen.", "Spørgsmålstegnet står, hvor pilen ender."],
                til: "modsat", flyvTekst: "blå", efter: function (s) { s.navneSkjul = null; s.visFarve(); },
                slut: "E133 absorberer orange og rødt lys og ser derfor blå ud." }
          ],
          faerdig: function (s) { s.maalt = true; s.lmax = 2; s.visCirkel(); s.koe.spring(); s.visFarve(); } },

        /* ----- 3. Grøn sodavand med E102 og E133 (bogens opgave til B5.1) -------------------- */
        { id: "groen", navn: "To farvestoffer",
          trin: [
              maal("en sodavand med E102 og E133"),
              { type: "valg", spm: "Hvilket lys absorberer sodavanden med E102 og E133?",
                svar: [{ t: "Violet, blåt, orange og rødt lys", ok: true },
                       { t: "Grønt og gult lys", forkl: "Ved grønt og gult lys er absorbansen lav. Det lys slipper igennem sodavanden." },
                       { t: "Kun rødt lys", forkl: "E102 har også en top ved violet og blåt lys til venstre i spektret." }],
                hint: ["Spektret har en top for hvert farvestof.", "E102 absorberer i den venstre ende af spektret og E133 i den højre.", "Se på regnbuen under de to toppe."],
                slut: "E102 absorberer violet og blåt lys. E133 absorberer orange og rødt lys." },
              { type: "valg", spm: "Hvilken farve har sodavanden med E102 og E133?",
                start: function (s) { s.farveSpm = true; },
                svar: [{ t: "Grøn", ok: true },
                       { t: "Blå", forkl: "E133 alene er blå. E102 absorberer også det violette og det blå lys." },
                       { t: "Gul", forkl: "E102 alene er gul. E133 absorberer også det orange og det røde lys." }],
                hint: ["Vi ser det lys, der ikke bliver absorberet.", "Begge ender af spektret bliver absorberet.", "Kun lyset i midten af spektret slipper igennem."],
                til: "farve", flyvTekst: "ser grøn ud", efter: function (s) { s.visFarve(); },
                slut: "Kun det grønne lys i midten af spektret slipper igennem. Derfor er sodavanden grøn." }
          ],
          faerdig: function (s) { s.maalt = true; s.visFarve(); } },

        /* ----- 4. Byg farven: én top, der traekkes, naar maalet er kendt (R9) -------------------- */
        { id: "byg", navn: "Byg farven",
          trin: [
              { type: "valg", spm: "Hvilket lys skal en opløsning absorbere for at være gul?",
                svar: [{ t: "Violet og blåt lys", ok: true },
                       { t: "Gult lys", forkl: "Gult lys slipper igennem en gul opløsning. Vi ser det lys, der ikke bliver absorberet." },
                       { t: "Grønt lys", forkl: "En opløsning, der absorberer grønt lys, er lilla. Find lyset lige over for gul i farvecirklen." }],
                hint: ["Vi ser det lys, der ikke bliver absorberet.", "Det absorberede lys står lige over for gul i farvecirklen.", "Lige over for gul står violet og blå."],
                slut: "En gul opløsning absorberer violet og blåt lys ligesom E102." },
              traek("gul", "det violette og blå lys", 440, 650,
                  ["Toppen i spektret viser det lys, opløsningen absorberer.", "Violet og blåt lys står til venstre i spektret.", "Træk toppen hen til omkring 440 nm."],
                  "Toppen ved det violette og blå lys gør opløsningen gul."),
              { type: "valg", spm: "Hvilket lys skal en opløsning absorbere for at være blå?",
                svar: [{ t: "Orange og rødt lys", ok: true },
                       { t: "Blåt lys", forkl: "Blåt lys slipper igennem en blå opløsning. Vi ser det lys, der ikke bliver absorberet." },
                       { t: "Violet lys", forkl: "En opløsning, der absorberer violet lys, er gul. Find lyset lige over for blå i farvecirklen." }],
                hint: ["Vi ser det lys, der ikke bliver absorberet.", "Det absorberede lys står lige over for blå i farvecirklen.", "Lige over for blå står orange og rød."],
                slut: "En blå opløsning absorberer orange og rødt lys ligesom E133." },
              traek("blå", "det orange og røde lys", 615, 440,
                  ["Toppen i spektret viser det lys, opløsningen absorberer.", "Orange og rødt lys står til højre i spektret.", "Træk toppen hen til omkring 615 nm."],
                  "Toppen ved det orange og røde lys gør opløsningen blå."),
              { type: "valg", spm: "Hvor skal toppen i spektret stå, for at opløsningen bliver rød?", fastOrden: true,
                svar: [{ t: "Omkring 430 nm", forkl: "En top ved 430 nm absorberer violet lys. Så bliver opløsningen gul." },
                       { t: "Omkring 500 nm", ok: true },
                       { t: "Omkring 650 nm", forkl: "En top ved 650 nm absorberer rødt lys. Så bliver opløsningen blå." }],
                hint: ["Rød står lige over for blågrøn i farvecirklen.", "En rød opløsning absorberer blågrønt lys.", "Blågrønt lys står ved 500 nm i farvecirklen."],
                efter: function (s) { s.top.l = 504; },
                slut: "En rød opløsning absorberer blågrønt lys omkring 500 nm ligesom E129." }
          ],
          faerdig: function (s) { s.top.l = 504; } },

        /* ----- 5. Spillet Ram farven (R26) --------------------------------------------------- */
        { id: "spil", navn: "Highscore", frivillig: true,
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "sb5.1-farve", titel: "Ram farven på tid", runder: 10, bonusTid: 10,
                        regel: "Klik i spektret der, hvor toppen skal stå, så opløsningen får farven på kortet. Et hurtigt svar giver flere point.",
                        tillad: ["graf"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function (s) { return "Hvor skal toppen stå, så opløsningen bliver " + s.spil.maal + "?"; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];
}());
