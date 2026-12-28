/* =====================================================================
   data_kaede.js - opgaverne paa fane 1 Byg kaeden (gen 3, 19. dec. 2026)

   Forsoeg og begreb, fuldt stilladseret (R12): klik, traek og valg mellem
   tre. Nye fagord: kondensation, glykosidbinding, α-1,4-glykosidbinding,
   maltose, polysaccharid, amylose, (C₆H₁₀O₅)ₙ, cellulose, β-1,4 og
   hydrogenbindinger mellem kaederne (11 spoergsmaal).
   Maltose er bogens figur b7-maltose-dannelse gjort levende. Amylose og
   cellulose er gen 2's opgaver (vaelg glucosen, vend ringen, Byg videre).
   Ekstraopgaven Tre glucoseenheder bruger kondensationen paa en ny kaede.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;

    var OH = ["e1", "e2", "e3", "e4", "e6", "n1", "n2", "n3", "n4", "n6"];
    function klikOH(rigtig, ring) {
        return { type: "handling", erSvar: true, el: null, tillad: OH, rigtigOH: rigtig,
            spm: "Klik på OH-gruppen på carbonatom " + rigtig.charAt(1) + " i den " + ring + " glucose.",
            klik: function (s, id) { s.klikOH(id, rigtig); },
            maal: function (s) { return !!s.valgt[rigtig]; },
            goer: function (s) { s.goerAlt(rigtig); },
            svarTekst: "OH-gruppen på carbonatom " + rigtig.charAt(1) + " er grøn." };
    }
    function vaelgBin(rigtig, spm, hint, slut, efter) {
        return { type: "handling", erSvar: true, el: null, tillad: ["alfa", "beta"], rigtigBin: rigtig, spm: spm, hint: hint, slut: slut,
            maal: function (s) { return s.binValg === rigtig; },
            goer: function (s) { s.goerAlt(rigtig); },
            efter: efter, svarTekst: (rigtig === "alfa" ? "α-glucose" : "β-glucose") + " er valgt." };
    }
    var BYG = { type: "handling", spm: "Byg kæden videre.", el: "kaede", boble: "Klik",
        maal: function (s) { return s.bygget(); },
        goer: function (s) { s.goerAlt("byg"); },
        hint: ["Kæden vokser med én glucoseenhed ad gangen.", "Kæden har en gul ramme.", "Klik på kæden."],
        svarTekst: "Kæden er bygget videre." };
    function lys(hvad) { return function (s) { s.lys = hvad; }; }
    function sluk(s) { s.lys = null; }

    D.KAEDE_OPG = [
        /* ----- 1. Maltose: bogens figur gjort levende ---------------------------------------- */
        { id: "maltose", navn: "Maltose",
          trin: [
              (function () {
                  var t = klikOH("e1", "venstre");
                  t.hint = ["Tallene ved ringen er numrene på carbonatomerne.", "Carbonatom 1 er hjørnet yderst til højre i ringen.", "Klik på OH under hjørnet yderst til højre i den venstre ring."];
                  t.slut = "Den venstre glucose bindes med OH-gruppen på carbonatom 1.";
                  return t;
              }()),
              (function () {
                  var t = klikOH("n4", "højre");
                  t.hint = ["Find tallet 4 ved den højre ring.", "Carbonatom 4 er hjørnet yderst til venstre i ringen.", "Klik på HO under hjørnet yderst til venstre i den højre ring."];
                  t.slut = "De to OH-grupper har reageret. Ringene er nu bundet sammen af ét oxygenatom.";
                  t.efter = function (s) { s.startKond(); };
                  return t;
              }()),
              { type: "valg", spm: "Hvilket molekyle fraspaltes, da OH-grupperne reagerer?",
                svar: [{ t: "H₂O", ok: true },
                       { t: "O₂", forkl: "Kun ét oxygenatom forlader ringene. Det andet bliver i bindingen mellem dem." },
                       { t: "H₂", forkl: "De to OH-grupper har to oxygenatomer. Det ene forlader ringene sammen med de to hydrogenatomer." }],
                hint: ["To OH-grupper har tilsammen to O og to H.", "Ét oxygenatom bliver i bindingen mellem ringene.", "Det, der er tilbage, er ét O og to H."],
                til: "vand", efter: function (s) { s.plads.vand = "ok"; },
                slut: "To OH-grupper giver en binding C−O−C og et vandmolekyle. Reaktionen er en kondensation." },
              { type: "valg", spm: "Hvad hedder glykosidbindingen mellem de to ringe?",
                start: function (s) { s.plads.binding = "spm"; },
                svar: [{ t: "α-1,4", ok: true },
                       { t: "α-1,6", forkl: "Bindingen går til carbonatom 4 i den højre ring. Se tallene ved ringen." },
                       { t: "β-1,4", forkl: "Begge ringe var α-glucose. Oxygenatomet peger ned fra carbonatom 1." }],
                hint: ["Bindingen får navn efter de to carbonatomer, den forbinder.", "Den går fra carbonatom 1 i den venstre ring til carbonatom 4 i den højre.", "Oxygenatomet peger ned fra carbonatom 1 som i α-glucose."],
                til: "binding", flyvTekst: "α-1,4-glykosidbinding", efter: function (s) { s.plads.binding = "ok"; },
                slut: "Bindingen går fra carbonatom 1 til carbonatom 4, og oxygenatomet peger ned som i α-glucose." },
              { type: "valg", spm: "Glucose er C₆H₁₂O₆. Hvilken molekylformel har maltose?",
                start: function (s) { s.plads.formel = "spm"; },
                svar: [{ t: "C₁₂H₂₂O₁₁", ok: true },
                       { t: "C₁₂H₂₄O₁₂", forkl: "To gange C₆H₁₂O₆ giver C₁₂H₂₄O₁₂. Et vandmolekyle er fraspaltet." },
                       { t: "C₁₂H₂₀O₁₀", forkl: "Der fraspaltes kun ét vandmolekyle, når to glucose bindes sammen." }],
                hint: ["Maltose er dannet af to glucose.", "To gange C₆H₁₂O₆ er C₁₂H₂₄O₁₂.", "Træk ét H₂O fra."],
                til: "formel", efter: function (s) { s.plads.formel = "ok"; },
                slut: "Maltose er et disaccharid. Et vandmolekyle er fraspaltet, så formlen er C₁₂H₂₂O₁₁." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        /* ----- 2. Amylose: kaeden vokser og snor sig -------------------------------------------- */
        { id: "amylose", navn: "Amylose",
          trin: [
              vaelgBin("alfa", "Amylose har α-1,4-glykosidbindinger. Klik på den glucose, der skal sættes på kæden.",
                  ["α-1,4 fortæller, at oxygenatomet peger ned fra carbonatom 1.", "De grønne oxygenatomer i kæden peger ned.", "I α-glucose peger OH-gruppen på carbonatom 1 ned."],
                  "Amylose er bygget af α-glucose. Der fraspaltes et vandmolekyle for hver ny binding.",
                  function (s) { s.flyvOp(true); }),
              { type: "valg", spm: "Hvor sidder oxygenatomerne i glykosidbindingerne i amylose?",
                start: lys("broer"),
                svar: [{ t: "Under ringene", ok: true },
                       { t: "Over ringene", forkl: "Se på de grønne oxygenatomer. De sidder lavere end ringene." },
                       { t: "Skiftevis over og under", forkl: "Alle de grønne oxygenatomer sidder i samme højde under ringene." }],
                hint: ["Oxygenatomerne i bindingerne er grønne.", "De grønne oxygenatomer har gule rammer.", "Sammenlign deres højde med ringene."],
                efter: sluk,
                slut: "Alle bindingerne sidder under ringene. Derfor snor kæden sig, når den bliver lang." },
              BYG,
              { type: "valg", spm: "Glucose er C₆H₁₂O₆. Hvilken molekylformel har amylose?",
                start: function (s) { s.plads.formel = "spm"; s.lys = "spiral"; },
                svar: [{ t: "(C₆H₁₀O₅)ₙ", ok: true },
                       { t: "(C₆H₁₂O₆)ₙ", forkl: "C₆H₁₂O₆ er glucose. Hver enhed i kæden har mistet et vandmolekyle." },
                       { t: "(C₁₂H₂₂O₁₁)ₙ", forkl: "C₁₂H₂₂O₁₁ er maltose med to enheder. En enhed i kæden har seks carbonatomer." }],
                hint: ["Glucose er C₆H₁₂O₆.", "Hver enhed i kæden har mistet et vandmolekyle.", "C₆H₁₂O₆ minus H₂O er C₆H₁₀O₅."],
                til: "formel", efter: function (s) { s.plads.formel = "ok"; s.lys = null; },
                slut: "Amylose er et polysaccharid, en polymer dannet ved polykondensation." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- 3. Cellulose: vend ringen, lige kaeder ------------------------------------------- */
        { id: "cellulose", navn: "Cellulose",
          trin: [
              vaelgBin("beta", "Cellulose har β-1,4-glykosidbindinger. Klik på den glucose, der skal sættes på kæden.",
                  ["β-1,4 fortæller, at bindingen kommer fra carbonatom 1 i β-glucose.", "I α-glucose og β-glucose peger OH-gruppen på carbonatom 1 hver sin vej.", "I β-glucose peger OH-gruppen på carbonatom 1 op."],
                  "Cellulose er bygget af β-glucose. OH-gruppen på carbonatom 1 peger op.",
                  function (s) { s.flyvOp(false); }),
              { type: "handling", spm: "Træk op eller ned i den nye ring, så den vender om.", el: "ny", boble: "Træk",
                maal: function (s) { return !s.ny && s.enh.length === 4; },
                goer: function (s) { s.goerAlt("vend"); },
                hint: ["OH-gruppen på carbonatom 1 i kæden peger op. OH-gruppen på carbonatom 4 i den nye ring peger ned.", "Den nye ring skal vendes, så de to OH-grupper mødes.", "Hold musen nede på den nye ring, og træk op eller ned."],
                svarTekst: "Ringen er vendt om, og der er fraspaltet et vandmolekyle." },
              { type: "valg", spm: "Hvor sidder oxygenatomerne i glykosidbindingerne i cellulose?",
                start: lys("broer"),
                svar: [{ t: "Skiftevis over og under", ok: true },
                       { t: "Under ringene", forkl: "Se på de grønne oxygenatomer. Nogle sidder over ringene." },
                       { t: "Over ringene", forkl: "Se på de grønne oxygenatomer. Nogle sidder under ringene." }],
                hint: ["Oxygenatomerne i bindingerne er grønne.", "De grønne oxygenatomer har gule rammer.", "Hver anden ring er vendt om."],
                efter: sluk,
                slut: "Hver anden enhed er vendt om, så bindingerne sidder skiftevis over og under ringene." },
              BYG,
              { type: "valg", spm: "Hvad hedder bindingen mellem to OH-grupper (de røde prikker)?",
                start: lys("hbind"),
                svar: [{ t: "Hydrogenbinding", ok: true },
                       { t: "Glykosidbinding", forkl: "Glykosidbindinger sidder inde i hver kæde. De røde prikker sidder mellem to kæder." },
                       { t: "Ionbinding", forkl: "Der er ingen ioner i cellulose. De røde prikker sidder mellem OH-grupper." }],
                hint: ["De røde prikker går fra den ene kæde til den næste.", "OH-grupper er polære, og H i den ene gruppe tiltrækkes af O i den anden.", "Det er den samme slags binding som mellem vandmolekyler."],
                efter: sluk,
                slut: "Med β-bindinger bliver kæderne lige. Hydrogenbindingerne holder dem sammen i stærke fibre, der er uopløselige i vand." }
          ],
          faerdig: function (s) { s.faerdig(2); } },

        /* ----- Ekstraopgave: tre glucoseenheder (R14) ------------------------------------------- */
        { id: "tre", navn: "Tre glucoseenheder", frivillig: true,
          trin: [
              { type: "valg", spm: "Hvor mange vandmolekyler er fraspaltet fra de tre glucose?",
                start: function (s) { s.plads.antal = "spm"; s.lys = "broer"; },
                svar: [{ t: "2", ok: true },
                       { t: "3", forkl: "Der er kun to glykosidbindinger mellem tre ringe." },
                       { t: "1", forkl: "Hver glykosidbinding fraspalter et vandmolekyle. Tæl de grønne oxygenatomer." }],
                hint: ["Hver glykosidbinding fraspalter ét vandmolekyle.", "De grønne oxygenatomer har gule rammer.", "Der er to bindinger mellem tre ringe."],
                til: "antal", flyvTekst: "2 H₂O", efter: function (s) { s.plads.antal = "ok"; s.lys = null; },
                slut: "Tre glucoseenheder har to glykosidbindinger, så to vandmolekyler er fraspaltet." },
              { type: "valg", spm: "Glucose er C₆H₁₂O₆. Hvilken molekylformel har kæden med tre enheder?",
                start: function (s) { s.plads.formel = "spm"; },
                svar: [{ t: "C₁₈H₃₂O₁₆", ok: true },
                       { t: "C₁₈H₃₆O₁₈", forkl: "Tre gange C₆H₁₂O₆ giver C₁₈H₃₆O₁₈. Træk de to vandmolekyler fra." },
                       { t: "C₁₈H₃₀O₁₅", forkl: "Der er fraspaltet to vandmolekyler, ikke tre." }],
                hint: ["Tre gange C₆H₁₂O₆ er C₁₈H₃₆O₁₈.", "Der er fraspaltet to H₂O.", "To H₂O er H₄O₂."],
                til: "formel", efter: function (s) { s.plads.formel = "ok"; },
                slut: "C₁₈H₃₆O₁₈ minus 2 H₂O giver C₁₈H₃₂O₁₆." }
          ],
          faerdig: function (s) { s.faerdig(3); } }
    ];
}());
