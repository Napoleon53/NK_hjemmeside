/* =====================================================================
   data_ligning.js - opgaverne paa fane 3 Ligningen (B5.3)

   Runde T29 (5. dec. 2026). Bogens fire trin i eksemplet "Bestemmelse af
   E129 i sodavand": regnearket giver linjen gennem punkterne, ligningen
   A = 0,0260 µM⁻¹ · [E129] + 0,012, [E129] = (A − b)/a og prøven med
   A = 0,350 giver 13,0 µM. Derefter ekstinktionskoefficienten
   ε = a/l = 2,60 · 10⁴ M⁻¹ · cm⁻¹ og som
   ekstraopgave standardkurven i mg/L (0,0524 (mg/L)⁻¹ og 6,45 mg/L).

   Runde T29b samme aften. Niels: "Fane 3 er vigtig.. den hjælper elever,
   der hvor de synes det er svært. Så her må til gengæld gerne være flere
   hjælpespørgsmål". Derfor 14 spørgsmål (loftet er hævet for fanen), men
   stadig 5 opgaver (R14): Sodavanden har nye tal i stedet for en egen opgave.
   - y og x skrives ikke paa arket. Eleven svarer paa, hvad der staar paa
     y-aksen og x-aksen, og ligningen bygges op med A og [E129].
   - Enheden for A og for koncentrationen, foer enheden for hældningen.
   - Skæringen b: enheden og hvorfor den er tæt paa 0.
   - Aktuel koncentration [E129], for E129 reagerer ikke (Niels: "Er det
     ikke bare aktuelt?"). Nitrit paa fane 4 er formel koncentration.
   - ε = a/l forklares ved at sammenligne med Lambert-Beers lov.
   Scenen staar i sim_ligning.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};
    function naer(v, f, tol) { return Math.abs(v - f) <= Math.abs(f) * (tol || 0.02); }
    function k(v, d) { return v.toFixed(d).replace(".", ","); }
    var ISOLER = { t: "[E129] = {*A* − *b*|*a*}", ok: true };

    D.LIGNING_OPG = [
        /* ----- 1. Regnearkets ligning: akserne og hældningen ------------------------------------- */
        { id: "regneark", navn: "Regnearkets ligning",
          trin: [
              { type: "handling", spm: "Lav lineær regression på standardkurven.", el: "knap", boble: "Klik",
                maal: function (s) { return s.lig; },
                goer: function (s) { s.regression(); },
                seIgen: function (s) { s.regression(); },
                hint: ["Knappen står på grafen.", "Knappen Lineær regression har en gul ramme.", "Klik på Lineær regression."],
                svarTekst: "Regnearket har lagt en ret linje gennem punkterne og skrevet linjens ligning på grafen.",
                efter: function (s) { s.arkR = ["lig0"]; } },
              { type: "valg", spm: "Regnearket skriver ligningen med *y* og *x*. Hvad er på y-aksen?",
                start: function (s) { s.arkR = ["lig0"]; },
                svar: [{ t: "Absorbansen *A*", ok: true },
                       { t: "Koncentrationen af E129", forkl: "Koncentrationen står på x-aksen, som er den vandrette akse. y-aksen er den lodrette akse." },
                       { t: "Bølgelængden", forkl: "Bølgelængden er den samme, 504 nm, i alle målingerne. Læs aksetitlen over den lodrette akse." }],
                hint: ["y-aksen er den lodrette akse.", "Aksetitlen står over den lodrette akse.", "Over den lodrette akse står der Absorbans."],
                til: "yA", flyvTekst: "A",
                efter: function (s) { s.svar.yA = true; },
                slut: "På y-aksen står absorbansen *A*. I standardkurvens ligning står *A* derfor i stedet for *y*." },
              { type: "valg", spm: "Hvad er på x-aksen?",
                svar: [{ t: "Koncentrationen af E129", ok: true },
                       { t: "Absorbansen *A*", forkl: "Absorbansen står på y-aksen. x-aksen er den vandrette akse." },
                       { t: "Rumfanget af standardopløsningen", forkl: "Læs aksetitlen under den vandrette akse. Den siger koncentration." }],
                hint: ["x-aksen er den vandrette akse.", "Aksetitlen står under den vandrette akse.", "Under den vandrette akse står der Koncentration [E129] / µM."],
                til: "xc", flyvTekst: "[E129]",
                efter: function (s) { s.svar.xc = true; },
                slut: "På x-aksen står koncentrationen af E129, [E129]. Den står i stedet for *x*." },
              { type: "valg", spm: "Hvad er hældningen *a* i standardkurvens ligning?",
                start: function (s) { s.arkR = ["lig0", "a"]; },
                svar: [{ t: "0,0260", ok: true },
                       { t: "0,012", forkl: "0,012 er skæringen *b*, hvor linjen skærer y-aksen. Hældningen er det tal, *x* ganges med." },
                       { t: "0,663", forkl: "0,663 er absorbansen af standard 5. Hældningen er det tal, *x* ganges med i regnearkets ligning." }],
                hint: ["Ligningen på grafen har formen *y* = *a* · *x* + *b*.", "Hældningen *a* er det tal, *x* ganges med.", "I ligningen på grafen står 0,0260 foran *x*."],
                til: "a", flyvTekst: "0,0260",
                efter: function (s) { s.svar.a = true; },
                slut: "Hældningen er 0,0260. Absorbansen stiger med 0,0260, når koncentrationen af E129 stiger med 1 µM." }
          ],
          faerdig: function (s) { s.saetOp("regneark", true); } },

        /* ----- 2. Enhederne og skæringen b ------------------------------------------------------ */
        { id: "enhed", navn: "Enhederne og skæringen",
          trin: [
              { type: "valg", spm: "Hvilken enhed har absorbansen *A*?",
                svar: [{ t: "Ingen enhed", ok: true },
                       { t: "µM", forkl: "µM er enheden for koncentrationen på x-aksen. Absorbansen sammenligner to lysstyrker og har ingen enhed." },
                       { t: "nm", forkl: "nm er enheden for bølgelængden. Absorbansen sammenligner to lysstyrker og har ingen enhed." }],
                hint: ["Se på aksetitlen over y-aksen.", "Der står Absorbans uden en enhed efter.", "Absorbansen sammenligner lyset før og efter kuvetten, så enhederne går ud."],
                til: "eA", flyvTekst: "1",
                efter: function (s) { s.svar.eA = true; },
                slut: "Absorbansen har ingen enhed. I brøken for enheden skrives den som 1." },
              { type: "valg", spm: "Hvilken enhed har koncentrationen af E129 i denne øvelse?",
                svar: [{ t: "µM", ok: true },
                       { t: "M", forkl: "Standardopløsningerne er lavet i µM. Se på aksetitlen under x-aksen." },
                       { t: "mg/L", forkl: "mg/L er enheden for en massekoncentration. Se på aksetitlen under x-aksen." }],
                hint: ["Se på aksetitlen under x-aksen.", "Enheden står efter skråstregen.", "Der står µM, mikromolær."],
                til: "ec", flyvTekst: "µM",
                efter: function (s) { s.svar.ec = true; },
                slut: "Koncentrationen er i µM, mikromolær. 1 µM er 10⁻⁶ M." },
              { type: "valg", spm: "Hvad er enheden for hældningen?",
                svar: [{ t: "µM⁻¹", ok: true },
                       { t: "µM", forkl: "Hældningens enhed er enheden for *A* divideret med enheden for [E129]. 1 divideret med µM er µM⁻¹." },
                       { t: "Ingen enhed", forkl: "Absorbansen har ingen enhed, men koncentrationen har. 1 divideret med µM er µM⁻¹." }],
                hint: ["Hældningens enhed er enheden for *A* divideret med enheden for [E129].", "Brøken på arket er {1|µM}.", "1 divideret med µM skrives µM⁻¹."],
                til: "enh", flyvTekst: "µM⁻¹",
                efter: function (s) { s.svar.enh = true; },
                slut: "Hældningen har enheden µM⁻¹. Den er 0,0260 µM⁻¹." },
              { type: "valg", spm: "Skæringen med y-aksen er *b* = 0,012. Hvilken enhed har *b*?",
                start: function (s) { s.arkR = ["a", "enh", "b"]; },
                svar: [{ t: "Ingen enhed", ok: true },
                       { t: "µM", forkl: "*b* er den absorbans, hvor linjen skærer y-aksen. En absorbans har ingen enhed." },
                       { t: "µM⁻¹", forkl: "µM⁻¹ er enheden for hældningen. *b* er en absorbans og har ingen enhed." }],
                hint: ["*b* er der, hvor linjen skærer y-aksen.", "y-aksen viser absorbansen.", "*b* er en absorbans, og absorbansen har ingen enhed."],
                til: "eb", flyvTekst: "ingen enhed",
                efter: function (s) { s.svar.eb = true; },
                slut: "*b* er en absorbans og har derfor ingen enhed." },
              { type: "valg", spm: "Hvorfor er *b* tæt på 0?",
                svar: [{ t: "Uden E129 er *A* = 0", ok: true },
                       { t: "Hældningen er lille", forkl: "Hældningen siger, hvor stejl linjen er. *b* er absorbansen der, hvor [E129] = 0." },
                       { t: "Kuvetten er 1,00 cm", forkl: "Lysvejen gør linjen stejlere eller fladere. *b* er absorbansen der, hvor [E129] = 0." }],
                hint: ["*b* er absorbansen der, hvor linjen skærer y-aksen.", "Der er koncentrationen af E129 lig med 0.", "Spektrofotometeret er nulstillet med blindprøven uden E129."],
                efter: function (s) { s.arkR = ["enh", "b", "lig"]; },
                slut: "Uden E129 er absorbansen 0. At *b* ikke er præcis 0, skyldes små usikkerheder i målingerne." }
          ],
          faerdig: function (s) { s.saetOp("enhed", true); } },

        /* ----- 3. Sodavanden: indsæt, isolér og beregn (bogens 0,350, derefter nye tal) -------------- */
        { id: "soda", navn: "Sodavanden",
          tal: [{ A: 0.350 }, { A: 0.480 }, { A: 0.298 }, { A: 0.558 }],
          trin: [
              { type: "valg", spm: function (s) { return "Sodavanden har absorbansen " + k(s.Aprove(), 3) + ". Hvor i ligningen skal " + k(s.Aprove(), 3) + " stå?"; },
                svar: [{ t: "*A*", ok: true },
                       { t: "[E129]", forkl: function (s) { return k(s.Aprove(), 3) + " er en absorbans, og absorbansen hedder *A*. [E129] er det, du skal finde."; } },
                       { t: "*b*", forkl: function (s) { return "*b* = 0,012 er skæringen med y-aksen. " + k(s.Aprove(), 3) + " er sodavandens absorbans, *A*."; } }],
                hint: [function (s) { return k(s.Aprove(), 3) + " er en absorbans."; }, "Hvilket bogstav står for absorbansen i ligningen?", "Absorbansen hedder *A*."],
                efter: function (s) { s.arkR = ["lig", "indsaet"]; },
                slut: function (s) { return k(s.Aprove(), 3) + " står i stedet for *A*. Nu er [E129] det eneste, der mangler."; } },
              { type: "valg", spm: "Hvordan isolerer du [E129] i *A* = *a* · [E129] + *b*?",
                svar: [ISOLER,
                       { t: "[E129] = {*A* + *b*|*a*}", forkl: "*b* skal trækkes fra på begge sider, så det bliver *A* − *b*." },
                       { t: "[E129] = {*A*|*a*} − *b*", forkl: "*b* skal trækkes fra, før der divideres med *a*." }],
                hint: ["Træk først *b* fra på begge sider.", "Så står der *A* − *b* = *a* · [E129].", "Divider begge sider med *a*."],
                efter: function (s) { s.arkR = ["indsaet", "isoler"]; },
                slut: "Koncentrationen er [E129] = {*A* − *b*|*a*}." },
              { type: "felt", spm: "Beregn koncentrationen af E129 i sodavanden.",
                start: function (s) { s.arkR = ["indsaet", "isoler", "csoda"]; },
                pre: "[E129] =", enhed: "µM", tol: 0.012,
                facit: function (s) { return s.cprove(); },
                facitTekst: function (s) { return k(s.cprove(), 1); },
                fejl: function (v, s) {
                    var A = s.Aprove();
                    if (naer(v, A / 0.026, 0.008)) return "Du har glemt at trække *b* = 0,012 fra absorbansen.";
                    if (naer(v, (A + 0.012) / 0.026, 0.008)) return "*b* skal trækkes fra absorbansen og ikke lægges til.";
                    if (naer(v, (A - 0.012) * 0.026, 0.03)) return "Du har ganget med hældningen. Der skal divideres med hældningen.";
                    return "";
                },
                forkert: function (s) { return "Træk 0,012 fra " + k(s.Aprove(), 3) + ", og divider med 0,0260 µM⁻¹."; },
                hint: ["Brug [E129] = {*A* − *b*|*a*}.", function (s) { return "*A* − *b* = " + k(s.Aprove(), 3) + " − 0,012 = " + k(s.Aprove() - 0.012, 3) + "."; }, function (s) { return "Divider " + k(s.Aprove() - 0.012, 3) + " med 0,0260 µM⁻¹."; }],
                til: "csoda", efter: function (s) { s.svar.csoda = true; },
                film: function (s) { s.aflaes(); },
                seIgen: function (s) { s.aflaes(); },
                slut: function (s) { return "Sodavanden har " + k(s.cprove(), 1) + " µM E129. Grafen viser det samme ved aflæsning."; } }
          ],
          faerdig: function (s) { s.saetOp("soda", true); } },

        /* ----- 4. Ekstinktionskoefficienten: a = ε · l ------------------------------------------- */
        { id: "eps", navn: "Ekstinktionskoefficienten",
          trin: [
              { type: "valg", spm: "Lambert-Beers lov er *A* = *ε* · *l* · [E129]. Hvad svarer hældningen *a* til?",
                svar: [{ t: "*ε* · *l*", ok: true },
                       { t: "*ε*", forkl: "I Lambert-Beers lov ganges [E129] også med lysvejen *l*. Hældningen svarer derfor til *ε* · *l*." },
                       { t: "*l*", forkl: "I Lambert-Beers lov ganges [E129] også med *ε*. Hældningen svarer derfor til *ε* · *l*." }],
                hint: ["Sammenlign de to ligninger på arket.", "I begge ligninger ganges [E129] med noget.", "I Lambert-Beers lov ganges [E129] med *ε* · *l*."],
                til: "al", flyvTekst: "ε · l",
                efter: function (s) { s.svar.al = true; },
                slut: "Hældningen er *a* = *ε* · *l*. Linjen er stejlere, jo kraftigere stoffet absorberer, og jo længere lysvejen er." },
              { type: "valg", spm: "Hvordan finder du ekstinktionskoefficienten *ε* ud fra hældningen?",
                svar: [{ t: "*ε* = {*a*|*l*}", ok: true },
                       { t: "*ε* = *a* · *l*", forkl: "Hældningen er *a* = *ε* · *l*. For at finde *ε* skal der divideres med *l*." },
                       { t: "*ε* = {*l*|*a*}", forkl: "Hældningen er *a* = *ε* · *l*. Divider begge sider med *l*, så står *a* over brøkstregen." }],
                hint: ["Hældningen er *a* = *ε* · *l*.", "*ε* skal stå alene.", "Divider begge sider med *l*."],
                efter: function (s) { s.arkR = ["lb", "eps1"]; },
                slut: "Ekstinktionskoefficienten er hældningen divideret med lysvejen, *ε* = {*a*|*l*}." },
              { type: "felt", spm: "Beregn ekstinktionskoefficienten i M⁻¹ · cm⁻¹.",
                start: function (s) { s.arkR = ["eps1", "eps2"]; },
                pre: "*ε* =", enhed: "M⁻¹ · cm⁻¹", facit: 26000, tol: 0.012, facitTekst: "2,60 · 10⁴",
                fejl: function (v) {
                    if (naer(v, 0.026)) return "0,0260 er *ε* i µM⁻¹ · cm⁻¹. 1 M er 10⁶ µM, så tallet ganges med 10⁶.";
                    if (naer(v, 2.6e-8)) return "Der skal ganges med 10⁶ og ikke divideres. Absorbansen pr. M er en million gange større end pr. µM.";
                    if (naer(v, 26)) return "1 M er 10⁶ µM og ikke 10³ µM.";
                    return "";
                },
                forkert: "Gang 0,0260 med 10⁶.",
                hint: ["*ε* i µM⁻¹ · cm⁻¹ er 0,0260.", "1 M er 10⁶ µM, så absorbansen pr. M er en million gange større.", "Gang 0,0260 med 10⁶. Du kan skrive 2,6e4."],
                til: "eps", efter: function (s) { s.svar.eps = true; },
                slut: "*ε* = 2,60 · 10⁴ M⁻¹ · cm⁻¹. Tabellen i B5.2 har samme værdi for E129." }
          ],
          faerdig: function (s) { s.saetOp("eps", true); } },

        /* ----- 5. Ekstraopgave: standardkurven i mg/L ----------------------------------------------- */
        { id: "mgL", navn: "Standardkurven i mg/L", frivillig: true,
          trin: [
              { type: "handling", spm: "Lav lineær regression på standardkurven i mg/L.", el: "knap", boble: "Klik",
                maal: function (s) { return s.lig; },
                goer: function (s) { s.regression(); },
                seIgen: function (s) { s.regression(); },
                hint: ["Knappen står på grafen.", "Knappen Lineær regression har en gul ramme.", "Klik på Lineær regression."],
                svarTekst: "Regnearket har lagt en ret linje gennem punkterne og skrevet linjens ligning på grafen.",
                efter: function (s) { s.arkR = ["enh2"]; } },
              { type: "valg", spm: "Hvad er enheden for hældningen, når x-aksen er i mg/L?",
                start: function (s) { s.arkR = ["enh2"]; },
                svar: [{ t: "(mg/L)⁻¹", ok: true },
                       { t: "mg/L", forkl: "Hældningens enhed er 1 divideret med enheden på x-aksen. Det giver (mg/L)⁻¹." },
                       { t: "µM⁻¹", forkl: "x-aksen er nu i mg/L og ikke i µM. Hældningens enhed bliver (mg/L)⁻¹." }],
                hint: ["Hældningens enhed er enheden for *A* divideret med enheden på x-aksen.", "Absorbansen har ingen enhed, og x-aksen er i mg/L.", "1 divideret med mg/L skrives (mg/L)⁻¹."],
                til: "enh2", flyvTekst: "(mg/L)⁻¹",
                efter: function (s) { s.svar.enh2 = true; s.arkR = ["enh2", "lig2"]; },
                slut: "Hældningen har enheden (mg/L)⁻¹." },
              { type: "felt", spm: "Beregn massekoncentrationen af E129 i sodavanden.",
                start: function (s) { s.arkR = ["lig2", "Asoda", "gsoda"]; s.visA(); },
                pre: "*γ*(E129) =", enhed: "mg/L", facit: 6.45, tol: 0.012, facitTekst: "6,45",
                fejl: function (v) {
                    if (naer(v, 6.68, 0.01)) return "Du har glemt at trække *b* = 0,012 fra absorbansen.";
                    if (naer(v, 13.0, 0.01)) return "13,0 er koncentrationen i µM. Brug standardkurven i mg/L med hældningen 0,0524 (mg/L)⁻¹.";
                    if (naer(v, 6.91, 0.01)) return "*b* skal trækkes fra absorbansen og ikke lægges til.";
                    return "";
                },
                forkert: "Træk 0,012 fra 0,350, og divider med 0,0524 (mg/L)⁻¹.",
                hint: ["Brug *γ* = {*A* − *b*|*a*}.", "*A* − *b* = 0,350 − 0,012 = 0,338.", "Divider 0,338 med 0,0524 (mg/L)⁻¹."],
                til: "gsoda", efter: function (s) { s.svar.gsoda = true; },
                film: function (s) { s.aflaes(); },
                seIgen: function (s) { s.aflaes(); },
                slut: "Sodavanden har 6,45 mg/L E129. Det passer med 13,0 µM, for 13,0 · 10⁻⁶ mol/L · 496,41 g/mol er 6,45 mg/L." }
          ],
          faerdig: function (s) { s.saetOp("mgL", true); } }
    ];
}());
