/* =====================================================================
   data_nitrit.js - opgaverne paa fane 4 Nitrit (B5.3 "Stoffer uden farve"
   og temaet T8.4 Måling af nitrit)

   Runde T29 (5. dec. 2026). Tallene er bogens: standarderne 2,0-16,0 µM
   (T_NITRIT_STANDARDER), standardkurven A = 0,0500 µM⁻¹ · c, brøndvandet
   10,0 mL i en målekolbe på 25,0 mL med A = 0,130, grænsen 0,10 mg/L og
   M(NO₂⁻) = 46,01 g/mol. Udfordringerne (R29): åvand over den højeste
   standard (det lineære område) og den grønne sodavand med E102 og E133
   (temaet T7.5, som linker hertil). Scenen staar i sim_lab.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};
    var NT = ["n1", "n2", "n3", "n4", "n5"];
    function naer(v, f, tol) { return Math.abs(v - f) <= Math.abs(f) * (tol || 0.02); }

    function maal(id, spm, hint, svarTekst, start) {
        return { type: "handling", spm: spm, el: id, boble: "Klik", start: start,
            maal: function (s) { return !!s.maalt[id]; },
            goer: function (s) { s.maal(id); },
            seIgen: function (s) { s.maal(id); },
            hint: hint, svarTekst: svarTekst };
    }
    function reagens(navn, spm, hint, svarTekst, maalFn) {
        return { type: "handling", spm: spm, el: navn, boble: "Klik",
            start: function (s) { s.maalFor = "broend"; },
            maal: maalFn,
            goer: function (s) { s.tilsaet(navn, "broend"); },
            hint: hint, svarTekst: svarTekst };
    }

    D.NITRIT_OPG = [
        /* ----- 1. Farven: nitrit er farveløs ------------------------------------------------- */
        { id: "farven", navn: "Farven",
          trin: [
              maal("broend", "Mål absorbansen af brøndvandet, før der er tilsat reagenser.",
                  ["Brøndvandet står i stativet under spektrofotometeret.", "Brøndvandet har en gul ramme.", "Klik på brøndvandet."],
                  "Absorbansen af brøndvandet er 0,000."),
              { type: "valg", spm: "Absorbansen af brøndvandet er 0,000. Hvad er grunden?",
                svar: [{ t: "Nitrit er farveløs", ok: true },
                       { t: "Der er ingen nitrit i vandet", forkl: "Nitrit er farveløs og absorberer ikke synligt lys. Absorbansen siger intet om nitrit, før farvestoffet er dannet." },
                       { t: "Kuvetten er ikke fyldt", forkl: "Kuvetten er fyldt med brøndvand. Nitrit er farveløs og absorberer ikke synligt lys." }],
                hint: ["Et spektrofotometer med synligt lys måler kun farvede stoffer.", "Se på farven af brøndvandet i kuvetten.", "Nitritionen NO₂⁻ har ingen farve."],
                slut: "Nitrit er farveløs og absorberer ikke synligt lys. Derfor omdannes nitritten til et farvestof med to reagenser." },
              reagens("sulf", "Tilsæt sulfanilamid til brøndvandet.",
                  ["Sulfanilamid er det første reagens.", "Dråbeflasken med sulfanilamid har en gul ramme.", "Klik på dråbeflasken med sulfanilamid."],
                  "Sulfanilamid er tilsat brøndvandet.",
                  function (s) { return !!(s.reag.broend && s.reag.broend.sulf); }),
              reagens("kobl", "Tilsæt koblingsreagens til brøndvandet, og vent et kvarter.",
                  ["Koblingsreagenset er det andet reagens.", "Dråbeflasken med koblingsreagens har en gul ramme.", "Klik på dråbeflasken med koblingsreagens."],
                  "Koblingsreagenset er tilsat, og farvestoffet er dannet.",
                  function (s) { return (s.farve.broend || 0) >= 1; }),
              { type: "valg", spm: "Hvor mange molekyler farvestof dannes der af 100 nitritioner?",
                svar: [{ t: "100", ok: true },
                       { t: "200", forkl: "Begge reagenser bindes til den samme nitrition. Hver nitrition giver ét molekyle farvestof." },
                       { t: "50", forkl: "Reagenserne er i overskud, så al nitritten reagerer. Hver nitrition giver ét molekyle farvestof." }],
                hint: ["Reagenserne tilsættes i overskud, så al nitritten reagerer.", "Nitrit danner først en diazoniumion, som så bindes til koblingsreagenset.", "Hver nitrition bliver til ét molekyle farvestof."],
                efter: function (s) { s.felt.en = true; },
                slut: "Hver nitrition giver ét molekyle farvestof. Koncentrationen af farvestof er derfor lig med koncentrationen af nitrit." }
          ],
          faerdig: function (s) { s.saetOp("farven", true); } },

        /* ----- 2. Standardkurven ---------------------------------------------------------------- */
        { id: "kurve", navn: "Standardkurven",
          trin: [
              maal("blind", "Nulstil spektrofotometeret med blindprøven.",
                  ["Blindprøven står yderst til venstre i stativet.", "Blindprøven har en gul ramme.", "Klik på blindprøven."],
                  "Spektrofotometeret er nulstillet med blindprøven."),
              { type: "valg", spm: "Hvad indeholder blindprøven ved målingen af nitrit?",
                svar: [{ t: "Vand og reagenser", ok: true },
                       { t: "Kun vand", forkl: "Standarderne og prøven har reagenser i. Blindprøven skal have de samme reagenser, men ingen nitrit." },
                       { t: "Brøndvand uden reagenser", forkl: "Blindprøven må ikke indeholde nitrit. Den indeholder vand og de samme reagenser som standarderne." }],
                hint: ["Blindprøven indeholder alt det, standarderne indeholder, undtagen nitrit.", "Standarderne har fået de to reagenser.", "Blindprøven har også fået de to reagenser."],
                slut: "Blindprøven indeholder vand og reagenser, men ingen nitrit. Så tæller reagensernes egen farve ikke med." },
              { type: "handling", spm: "Mål absorbansen af de fem standardopløsninger.", boble: "Klik",
                el: "standarder", tillad: NT.concat("standarder"),
                maal: function (s) { return NT.every(function (id) { return s.maalt[id]; }) && s.linjeTil >= 1; },
                goer: function (s) { s.maalAlle(NT); },
                hint: ["Standarderne står mellem blindprøven og brøndvandet.", "De fem standarder har en gul ramme.", "Klik på en af standarderne. Så måler spektrofotometeret dem alle fem."],
                svarTekst: "De fem standarder er målt, og regnearket har lagt en linje gennem punkterne." },
              { type: "valg", spm: "Regnearket giver y = 0,0500x. Hvad er standardkurvens ligning?",
                start: function (s) { s.ligning = { regneark: true, spm: true }; },
                svar: [{ t: "*A* = 0,0500 µM⁻¹ · *c*(NO₂⁻)", ok: true },
                       { t: "*c*(NO₂⁻) = 0,0500 µM⁻¹ · *A*", forkl: "Absorbansen står på andenaksen, så y er absorbansen A, og x er koncentrationen." },
                       { t: "*A* = 0,0500 µM · *c*(NO₂⁻)", forkl: "Hældningens enhed er andenaksens enhed divideret med førsteaksens enhed. Det giver µM⁻¹." }],
                hint: ["På standardkurven er y absorbansen og x koncentrationen.", "Hældningens enhed er andenaksens enhed divideret med førsteaksens enhed.", "Absorbansen har ingen enhed, og koncentrationen er i µM."],
                til: "lig", flyvTekst: "A = 0,0500 µM⁻¹ · c(NO₂⁻)",
                efter: function (s) { s.ligning = { regneark: true, kemi: true }; },
                slut: "Standardkurven har ligningen *A* = 0,0500 µM⁻¹ · *c*(NO₂⁻). Den går gennem (0, 0), som Lambert-Beers lov forudsiger." }
          ],
          faerdig: function (s) { s.saetOp("kurve", true); } },

        /* ----- 3. Brøndvandet (T8.4's eksempel) -------------------------------------------------- */
        { id: "broend", navn: "Brøndvandet",
          trin: [
              maal("broend", "Mål absorbansen af brøndvandet med reagenserne.",
                  ["Brøndvandet står yderst til højre i stativet.", "Brøndvandet har en gul ramme.", "Klik på brøndvandet."],
                  "Absorbansen af brøndvandet er 0,130."),
              { type: "felt", spm: "Beregn koncentrationen af nitrit i målekolben.",
                start: function (s) { s.arkR = ["kurve", "vol", "c2"]; },
                pre: "c_efter =", enhed: "µM", facit: 2.60, tol: 0.012, facitTekst: "2,60",
                fejl: function (v) {
                    if (naer(v, 0.0065, 0.05)) return "Du har ganget. Koncentrationen er absorbansen divideret med hældningen.";
                    if (naer(v, 0.385, 0.03)) return "Brøken er vendt. Absorbansen står over brøkstregen.";
                    if (naer(v, 6.5, 0.02)) return "6,50 µM er koncentrationen i brøndvandet. Beregn først koncentrationen i målekolben.";
                    return "";
                },
                forkert: "Divider absorbansen med hældningen.",
                hint: ["Isolér *c* i *A* = *a* · *c*.", "Divider absorbansen med hældningen 0,0500 µM⁻¹.", "0,130 divideret med 0,0500 µM⁻¹."],
                til: "c2", efter: function (s) { s.felt.c2 = true; },
                slut: "Koncentrationen af nitrit i målekolben er 2,60 µM." },
              { type: "felt", spm: "Beregn koncentrationen af nitrit i brøndvandet.",
                start: function (s) { s.arkR = ["vol", "c2", "c1"]; },
                pre: "c_før =", enhed: "µM", facit: 6.50, tol: 0.012, facitTekst: "6,50",
                fejl: function (v) {
                    if (naer(v, 1.04, 0.03)) return "Rumfangene er byttet om. Brøndvandet blev fortyndet, så det er mere koncentreret end opløsningen i målekolben.";
                    if (naer(v, 2.6, 0.02)) return "2,60 µM er koncentrationen i målekolben. Regn tilbage til brøndvandet med fortyndingsformlen.";
                    return "";
                },
                forkert: "Gang koncentrationen i målekolben med 25,0 mL, og divider med 10,0 mL.",
                hint: ["Brøndvandet blev fortyndet fra 10,0 mL til 25,0 mL.", "Brøndvandet er mere koncentreret end opløsningen i målekolben.", "2,60 µM · 25,0 mL divideret med 10,0 mL."],
                til: "c1", efter: function (s) { s.felt.c1 = true; },
                slut: "Koncentrationen af nitrit i brøndvandet er 6,50 µM." },
              { type: "felt", spm: "Beregn massekoncentrationen af nitrit i brøndvandet.",
                start: function (s) { s.arkR = ["c1", "g"]; },
                pre: "*γ*(NO₂⁻) =", enhed: "mg/L", facit: 0.299, tol: 0.012, facitTekst: "0,299",
                fejl: function (v) {
                    if (naer(v, 2.99e-4, 0.03)) return "Det er massekoncentrationen i g/L. 1 g er 1.000 mg.";
                    if (naer(v, 299, 0.03)) return "Det er massekoncentrationen i µg/L. 1 mg er 1.000 µg.";
                    if (naer(v, 0.1413, 0.03)) return "Molarmassen skal ganges på og ikke divideres med.";
                    return "";
                },
                forkert: "Gang koncentrationen i mol/L med molarmassen, og skriv svaret i mg/L.",
                hint: ["Massekoncentrationen er *γ* = *c* · *M*.", "6,50 µM er 6,50 · 10⁻⁶ mol/L.", "Svaret i g/L ganges med 1.000 for at få mg/L."],
                til: "g", efter: function (s) { s.felt.g = true; },
                slut: "Massekoncentrationen af nitrit i brøndvandet er 0,299 mg/L." },
              { type: "valg", spm: "Overholder brøndvandet grænsen på 0,10 mg/L nitrit?",
                start: function (s) { s.arkR = ["c1", "g", "graense"]; },
                svar: [{ t: "Nej, ca. tre gange over", ok: true },
                       { t: "Ja, det er under 1 mg/L", forkl: "Grænsen er 0,10 mg/L og ikke 1 mg/L. 0,299 mg/L er omkring tre gange så meget." },
                       { t: "Ja, 6,50 µM er meget lidt", forkl: "Grænsen er i mg/L. 6,50 µM nitrit er 0,299 mg/L, som er over 0,10 mg/L." }],
                hint: ["Sammenlign tal med samme enhed.", "Brøndvandet har 0,299 mg/L nitrit.", "0,299 mg/L er større end 0,10 mg/L."],
                slut: "Brøndvandet har 0,299 mg nitrit pr. liter, omkring tre gange grænsen. Vandet må ikke bruges som drikkevand." }
          ],
          faerdig: function (s) { s.saetOp("broend", true); } },

        /* ----- 4. Udfordring: åvand over den højeste standard (det lineære område) -------------------- */
        { id: "aa", navn: "Udfordring", frivillig: true, knap: "Udfordring →",
          trin: [
              maal("aa1", "Mål absorbansen af åvandet, hvor 10,0 mL er fortyndet til 25,0 mL.",
                  ["Åvandet står i stativet.", "Åvandet har en gul ramme.", "Klik på åvandet."],
                  "Absorbansen af åvandet er 1,85.",
                  function (s) { s.arkR = ["kurve", "hoejst"]; }),
              { type: "valg", spm: "Absorbansen af åvandet er 1,85. Hvad gør du?",
                start: function (s) { s.arkR = ["kurve", "hoejst", "aa1"]; },
                svar: [{ t: "Fortynder åvandet mere", ok: true },
                       { t: "Forlænger standardkurven", forkl: "Standardkurven er kun målt op til den højeste standard med *A* = 0,799. Over den kan kurven bøje af, uden for det lineære område." },
                       { t: "Tilsætter mere reagens", forkl: "Reagenserne er allerede i overskud. Der er for meget farvestof, så åvandet skal fortyndes mere." }],
                hint: ["Sammenlign åvandets absorbans med den højeste standard.", "Standardkurven kan kun bruges inden for standardrækken.", "Mindre åvand i målekolben giver en mindre absorbans."],
                slut: "Absorbansen ligger langt over den højeste standard. Derfor fortyndes åvandet mere, og målingen gentages." },
              maal("aa2", "Mål åvandet igen, hvor 2,00 mL er fortyndet til 25,0 mL.",
                  ["Den nye kuvette med åvand står i stativet.", "Kuvetten har en gul ramme.", "Klik på den nye kuvette med åvand."],
                  "Absorbansen af det fortyndede åvand er 0,410.",
                  function (s) { s.vis.aa2 = true; s.reag.aa2 = { sulf: true, kobl: true }; s.farve.aa2 = 1; }),
              { type: "felt", spm: "Beregn koncentrationen af nitrit i åvandet.",
                start: function (s) { s.arkR = ["kurve", "hoejst", "aa1", "aa2", "caa"]; },
                pre: "*c*(NO₂⁻) =", enhed: "µM", facit: 102.5, tol: 0.013, facitTekst: "103",
                fejl: function (v) {
                    if (naer(v, 8.2, 0.02)) return "8,20 µM er koncentrationen i målekolben. Regn tilbage til åvandet med fortyndingsformlen.";
                    if (naer(v, 41, 0.02)) return "Åvandet i den nye målekolbe er 2,00 mL og ikke 10,0 mL.";
                    if (naer(v, 0.656, 0.03)) return "Rumfangene er byttet om. Åvandet er mere koncentreret end opløsningen i målekolben.";
                    if (naer(v, 37, 0.02) || naer(v, 92.5, 0.02)) return "1,85 ligger uden for standardkurven. Brug absorbansen 0,410 fra den nye måling.";
                    return "";
                },
                forkert: "Find først koncentrationen i målekolben med standardkurven, og regn så tilbage til åvandet.",
                hint: ["Koncentrationen i målekolben er 0,410 divideret med 0,0500 µM⁻¹.", "2,00 mL åvand blev fortyndet til 25,0 mL.", "8,20 µM · 25,0 mL divideret med 2,00 mL."],
                til: "caa", efter: function (s) { s.felt.caa = true; },
                slut: "Åvandet indeholder 103 µM nitrit. Med 10,0 mL åvand lå absorbansen uden for standardkurven." }
          ],
          faerdig: function (s) { s.saetOp("aa", true); } },

        /* ----- 5. Udfordring: to farvestoffer i en grøn sodavand (T7.5) ---------------------------- */
        { id: "groen", navn: "Udfordring", frivillig: true, knap: "Udfordring →",
          trin: [
              { type: "handling", spm: "Mål den grønne sodavand ved 630 nm.", el: "groen", boble: "Klik",
                maal: function (s) { return !!s.A630; },
                goer: function (s) { s.maal("groen"); },
                seIgen: function (s) { s.maal("groen"); },
                hint: ["Den grønne sodavand står i stativet.", "Kuvetten har en gul ramme.", "Klik på den grønne sodavand."],
                svarTekst: "Absorbansen ved 630 nm er 0,650." },
              { type: "felt", spm: "Beregn koncentrationen af E133 i den grønne sodavand.",
                start: function (s) { s.arkR = ["e133", "m630", "c133"]; },
                pre: "[E133] =", enhed: "µM", facit: 5.0, tol: 0.02, facitTekst: "5,0",
                fejl: function (v) {
                    if (naer(v, 24.07, 0.03)) return "0,0270 µM⁻¹ er hældningen for E102. Ved 630 nm absorberer kun E133.";
                    if (naer(v, 0.0845, 0.03)) return "Du har ganget. Koncentrationen er absorbansen divideret med hældningen.";
                    return "";
                },
                forkert: "Divider absorbansen ved 630 nm med hældningen for E133.",
                hint: ["E133 er blå og absorberer orange og rødt lys. E102 er gul og absorberer ikke ved 630 nm.", "Brug hældningen for E133 ved 630 nm.", "0,650 divideret med 0,130 µM⁻¹."],
                til: "c133", efter: function (s) { s.felt.c133 = true; },
                slut: "Ved 630 nm absorberer kun E133. Koncentrationen af E133 er 5,0 µM." },
              { type: "handling", spm: "Mål den grønne sodavand igen ved 427 nm.", el: "groen", boble: "Klik",
                start: function (s) { if (s.lambda !== 427) s.skiftLambda(427); },
                maal: function (s) { return !!s.A427; },
                goer: function (s) { s.maal("groen"); },
                seIgen: function (s) { s.maal("groen"); },
                hint: ["Spektrofotometeret står nu på 427 nm.", "Den grønne sodavand har en gul ramme.", "Klik på den grønne sodavand."],
                svarTekst: "Absorbansen ved 427 nm er 0,540." },
              { type: "felt", spm: "Beregn koncentrationen af E102 i den grønne sodavand.",
                start: function (s) { s.arkR = ["c133", "e102", "m427", "c102"]; },
                pre: "[E102] =", enhed: "µM", facit: 20, tol: 0.02, facitTekst: "20",
                fejl: function (v) {
                    if (naer(v, 4.154, 0.03)) return "0,130 µM⁻¹ er hældningen for E133 ved 630 nm. Ved 427 nm absorberer næsten kun E102.";
                    if (naer(v, 3.38, 0.03) || naer(v, 15, 0.03)) return "Brug kun absorbansen ved 427 nm og hældningen for E102.";
                    return "";
                },
                forkert: "Divider absorbansen ved 427 nm med hældningen for E102.",
                hint: ["Ved 427 nm absorberer næsten kun det gule E102.", "Brug hældningen for E102 ved 427 nm.", "0,540 divideret med 0,0270 µM⁻¹."],
                til: "c102", efter: function (s) { s.felt.c102 = true; },
                slut: "Koncentrationen af E102 er 20 µM. Der er fire gange så meget E102 som E133, men E133 absorberer kraftigere." }
          ],
          faerdig: function (s) { s.saetOp("groen", true); } }
    ];
}());
