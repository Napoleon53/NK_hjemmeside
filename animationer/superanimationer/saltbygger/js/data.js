/* =====================================================================
   data.js - opgaverne paa de tre faner

   Runde T44 (4. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R27 paa ../faelles/opgavemotor.js (felterne i et trin er forklaret
   oeverst i den fil). Ordene er Kemibogens (C 2.2 og 2.3): ionforbindelse,
   salt, neutral, ladningerne gaar lige op, det mindste forhold, sammensat
   ion, parentes, romertal.

   Fane 1 er fuldt stilladseret (R12): handlinger og valg mellem tre.
   Fane 2 og 3 begynder med en handling, og senere skriver eleven tal.
   De forkerte svar er de typiske fejl fra bogen og den gamle sc2.2:
   Cl₂²⁻, tallene byttet om, intet mindste forhold, ingen parentes,
   romertallet som antal, ioner talt som atomer.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    /* ----- Trin, der gaar igen ------------------------------------------------------------- */
    /* Laeg én bestemt ion paa bordet (en besked, ingen ✓ Rigtigt) */
    function laeg(side, antal, spm, ionTekst, hvor) {
        return { type: "handling", spm: spm, el: "kilde-" + side, boble: "Klik",
            start: function (s) { s.slot = side; },
            maal: function (s) { return s.landet(side) >= antal; },
            goer: function (s) { s.tilfoej(side); },
            hint: [ionTekst + " ligger " + hvor + " på arket.",
                   side === "kat" ? "Den røde klods er " + ionTekst + ". Den har ét plus for hver ladning." : "Den blå klods er " + ionTekst + ". Den har ét minus for hver ladning.",
                   "Klik på klodsen med " + ionTekst + "."],
            svarTekst: ionTekst + " ligger nu i " + (side === "kat" ? "den røde" : "den blå") + " række." };
    }
    /* Byg, til ladningerne gaar lige op: et svar med haenderne (R11). Et klik paa
       den forkerte ion glider tilbage med en forklaring. */
    /* Naar ladningerne gaar lige op, siger kortet det (Niels 5. dec. 2026: "Ladningerne går
       ikke lige op" maa ikke blive staaende over det grønne svar) */
    function byg(spm, hint, slut) {
        return { type: "handling", erSvar: true, el: null, tillad: ["kilde-kat", "kilde-an"],
            spm: function (s) { return s.lige() ? "Nu går ladningerne lige op. Saltet er neutralt." : spm; },
            start: function (s) { s.bygNu = true; },
            klik: function (s, id) { s.byggeKlik(id); },
            maal: function (s) { return s.lige(); },
            goer: function (s) { s.springByg(); },
            efter: function (s) { s.bygNu = false; },
            hint: hint, svarTekst: "Ionerne ligger på arket, og ladningerne går lige op.", slut: slut };
    }
    /* Formlen flyver op paa krukkens etiket */
    function formel(spm, svar, hint, slut) {
        var ok = svar[0];
        return { type: "valg", spm: spm, til: "etiket",
            svar: [{ t: ok, ok: true }, svar[1], svar[2]],
            start: function (s) { s.etiket.spmF = true; },
            efter: function (s) { s.etiket.formel = ok; s.etiket.spmF = false; },
            hint: hint, slut: slut };
    }
    /* Hvilke ioner? Svaret faar klodserne frem paa arket (R13) */
    function ioner(spm, svar, hint, slut) {
        return { type: "valg", spm: spm, til: "kilder",
            svar: [{ t: svar[0], ok: true }, svar[1], svar[2]],
            start: function (s) { s.kilderSpm = true; },
            efter: function (s) { s.kilderVis = true; s.kilderSpm = false; },
            hint: hint, slut: slut };
    }
    function faerdigByg(p, n, f) {
        return function (s) { s.kilderVis = true; s.springByg(p, n); s.alleLand(); s.etiket.formel = f; s.slot = null; };
    }

    /* =====================================================================
       FANE 1: BYG SALTE (forsoeg og begreb, fuldt stilladseret)
       Kemibogens ladningsklodser (C 2.3) og bogens eksempler 1 og 2
       ===================================================================== */
    D.BORD_OPG = [
        { id: "cacl2", navn: "Calciumchlorid", salt: ["Ca", "Cl"],
          trin: [laeg("kat", 1, "Byg calciumchlorid. Læg en Ca²⁺ på bordet.", "Ca²⁺", "til venstre"),
                 laeg("an", 1, "Læg en Cl⁻ under calciumionen.", "Cl⁻", "til venstre under Ca²⁺"),
                 byg("Ladningerne går ikke lige op. Klik på den ion, der mangler.",
                     ["Ét plus på Ca²⁺ lyser gult. Det har ingen partner.", "Hvert plus skal have et minus som partner.", "Klik på Cl⁻."],
                     "To Cl⁻ opvejer +2 fra én Ca²⁺."),
                 formel("Hvad er formlen for calciumchlorid?",
                        ["CaCl₂", { t: "CaCl", forkl: "CaCl ville betyde én Cl⁻ for hver Ca²⁺. Der ligger to Cl⁻ på arket." },
                                  { t: "Ca₂Cl", forkl: "Ca₂Cl ville betyde to Ca²⁺. Det lille tal står efter den ion, der er to af." }],
                        ["Tæl klodserne i hver række.", "Der er én Ca²⁺ og to Cl⁻.", "Antallet skrives som et lille tal efter ionen. Tallet 1 skrives ikke."],
                        "Formlen viser forholdet mellem ionerne. CaCl₂ er én Ca²⁺ for hver to Cl⁻."),
                 { type: "valg", spm: "Hvilke ioner er CaCl₂ bygget af?", fastOrden: false,
                   svar: [{ t: "Ca²⁺ og Cl⁻", ok: true },
                          { t: "Ca²⁺ og Cl₂²⁻", forkl: "Ionen Cl₂²⁻ findes ikke. Chlor danner kun Cl⁻, og 2-tallet er antallet af Cl⁻." },
                          { t: "Ca og Cl₂", forkl: "Ca og Cl₂ er grundstofferne calcium og dichlor. Et salt er bygget af ioner med ladning." }],
                   hint: ["Se på klodserne på arket.", "Hver blå klods er én ion.", "2-tallet i CaCl₂ er antallet af Cl⁻."],
                   slut: "CaCl₂ er bygget af Ca²⁺ og Cl⁻. 2-tallet er antallet af Cl⁻, og ionen Cl₂²⁻ findes ikke." }],
          faerdig: faerdigByg(1, 2, "CaCl₂") },

        { id: "al2o3", navn: "Aluminiumoxid", salt: ["Al", "O"],
          trin: [laeg("kat", 1, "Byg aluminiumoxid. Læg en Al³⁺ på bordet.", "Al³⁺", "til venstre"),
                 laeg("an", 1, "Læg en O²⁻ under aluminiumionen.", "O²⁻", "til venstre under Al³⁺"),
                 byg("Ladningerne går ikke lige op. Læg ioner på bordet, til de går lige op.",
                     ["Tænderne uden partner lyser gult.", "Den korteste række skal have en ion mere.", "Det ender med to Al³⁺ og tre O²⁻."],
                     "Den korteste række fik en ion mere hver gang."),
                 { type: "valg", spm: "Hvor stor er ladningen på de to Al³⁺ tilsammen?", til: "sum-kat",
                   svar: [{ t: "+6", ok: true },
                          { t: "+3", forkl: "+3 er ladningen på én Al³⁺. Der ligger to Al³⁺ på arket." },
                          { t: "+5", forkl: "Tallene i formlen lægges ikke sammen. Hver Al³⁺ har +3, og to Al³⁺ giver +6." }],
                   start: function (s) { s.sumSpm = "kat"; },
                   efter: function (s) { s.sumSpm = null; s.sumVis.kat = true; s.sumVis.an = true; },
                   hint: ["Tæl plusserne i den røde række.", "Hver Al³⁺ har tre plusser.", "Der er to Al³⁺."],
                   slut: "To Al³⁺ giver +6, og tre O²⁻ giver −6. Aluminiumoxid er neutralt." },
                 formel("Hvad er formlen for aluminiumoxid?",
                        ["Al₂O₃", { t: "Al₃O₂", forkl: "Al₃O₂ ville betyde tre Al³⁺ og to O²⁻. Tallet står efter den ion, det tæller." },
                                  { t: "AlO", forkl: "AlO ville betyde én Al³⁺ for hver O²⁻. Så går ladningerne ikke op, for +3 og −2 er ikke lige store." }],
                        ["Tæl klodserne i hver række.", "Der er to Al³⁺ og tre O²⁻.", "Antallet skrives som et lille tal efter ionen."],
                        "Al₂O₃ er to Al³⁺ for hver tre O²⁻.")],
          faerdig: function (s) { faerdigByg(2, 3, "Al₂O₃")(s); s.sumVis.kat = s.sumVis.an = true; } },

        { id: "mgo", navn: "Magnesiumoxid", salt: ["Mg", "O"],
          trin: [laeg("kat", 1, "Byg magnesiumoxid. Læg en Mg²⁺ på bordet.", "Mg²⁺", "til venstre"),
                 laeg("an", 1, "Læg en O²⁻ under magnesiumionen.", "O²⁻", "til venstre under Mg²⁺"),
                 formel("Ladningerne går lige op. Hvad er formlen for magnesiumoxid?",
                        ["MgO", { t: "Mg₂O₂", forkl: "Formlen viser det mindste forhold. Én Mg²⁺ og én O²⁻ går allerede lige op." },
                                { t: "MgO₂", forkl: "MgO₂ ville betyde to O²⁻ for hver Mg²⁺. Så er der +2 og −4." }],
                        ["Mg²⁺ og O²⁻ har lige stor ladning.", "Der ligger én af hver på arket.", "Tallet 1 skrives ikke i formlen."],
                        "Formlen viser det mindste forhold, så den er MgO og ikke Mg₂O₂.")],
          faerdig: faerdigByg(1, 1, "MgO") },

        { id: "cano3", navn: "Calciumnitrat", salt: ["Ca", "NO3"], skjulKilder: true,
          trin: [ioner("Hvilke ioner er calciumnitrat bygget af?",
                       ["Ca²⁺ og NO₃⁻", { t: "Ca²⁺ og NO₂⁻", forkl: "NO₂⁻ hedder nitrit. Nitrat er NO₃⁻." },
                                        { t: "Ca²⁺ og N³⁻", forkl: "N³⁻ hedder nitrid. Nitrat er den sammensatte ion NO₃⁻." }],
                       ["Navnet har to dele, calcium og nitrat.", "Calcium står i hovedgruppe 2.", "Nitrat er en af de seks sammensatte ioner i Kemibogen."],
                       "Calciumnitrat er bygget af Ca²⁺ og den sammensatte ion NO₃⁻."),
                 byg("Byg calciumnitrat. Læg ioner på bordet, til ladningerne går lige op.",
                     ["Begynd med én af hver.", "Den korteste række skal have en ion mere.", "Der skal to NO₃⁻ til én Ca²⁺."],
                     "To NO₃⁻ opvejer +2 fra én Ca²⁺."),
                 formel("Hvad er formlen for calciumnitrat?",
                        ["Ca(NO₃)₂", { t: "CaNO₃₂", forkl: "Uden parentes ville 2-tallet høre til O. Parentesen viser, at der er to hele NO₃⁻." },
                                     { t: "CaN₂O₆", forkl: "I CaN₂O₆ kan man ikke se nitrationerne. En sammensat ion skrives hel, med parentes om." }],
                        ["Der er én Ca²⁺ og to NO₃⁻.", "En sammensat ion skrives hel.", "Er der mere end én af en sammensat ion, sættes der parentes om den."],
                        "Parentesen viser, at 2-tallet gælder hele nitrationen.")],
          faerdig: faerdigByg(1, 2, "Ca(NO₃)₂") },

        { id: "al2so43", navn: "Aluminiumsulfat", salt: ["Al", "SO4"], skjulKilder: true,
          trin: [ioner("Hvilke ioner er aluminiumsulfat bygget af?",
                       ["Al³⁺ og SO₄²⁻", { t: "Al³⁺ og S²⁻", forkl: "S²⁻ hedder sulfid. Sulfat er den sammensatte ion SO₄²⁻." },
                                         { t: "Al²⁺ og SO₄²⁻", forkl: "Aluminium står i hovedgruppe 3 og danner Al³⁺." }],
                       ["Navnet har to dele, aluminium og sulfat.", "Aluminium står i hovedgruppe 3.", "Sulfat er en af de seks sammensatte ioner i Kemibogen."],
                       "Aluminiumsulfat er bygget af Al³⁺ og den sammensatte ion SO₄²⁻."),
                 byg("Byg aluminiumsulfat. Læg ioner på bordet, til ladningerne går lige op.",
                     ["Begynd med én af hver.", "Den korteste række skal have en ion mere.", "Det ender med to Al³⁺ og tre SO₄²⁻."],
                     "To Al³⁺ giver +6, og tre SO₄²⁻ giver −6."),
                 formel("Hvad er formlen for aluminiumsulfat?",
                        ["Al₂(SO₄)₃", { t: "Al₂SO₄₃", forkl: "Uden parentes ville 3-tallet høre til O. Der skal parentes om SO₄, når der er tre af den." },
                                      { t: "Al₃(SO₄)₂", forkl: "Al₃(SO₄)₂ ville betyde tre Al³⁺ og to SO₄²⁻. Tallet står efter den ion, det tæller." }],
                        ["Der er to Al³⁺ og tre SO₄²⁻.", "SO₄²⁻ er en sammensat ion.", "Er der mere end én af en sammensat ion, sættes der parentes om den."],
                        "Al₂(SO₄)₃ er to Al³⁺ for hver tre SO₄²⁻.")],
          faerdig: faerdigByg(2, 3, "Al₂(SO₄)₃") }
    ];
    D.BORD_FRI = { pause: "Vælg en positiv og en negativ ion. Klik på klodserne til venstre for at bygge et salt.",
                   alle: "Du har klaret alle fem opgaver. Vælg selv ioner, og byg salte." };

    /* =====================================================================
       FANE 2: OPLØS I VAND (forsoeg og begreb)
       ===================================================================== */
    function tilsaet(navn) {
        return { type: "handling", spm: "Tilsæt " + navn + ". Klik på krukken.", el: "krukke", boble: "Klik",
            maal: function (s) { return s.harSalt(); },
            goer: function (s) { s.springTilsaet(); },
            hint: ["Krukken med " + navn + " står til venstre.", "Spatlen tager saltet fra krukken.", "Klik på krukken."],
            svarTekst: "Saltet ligger på bunden af bægerglasset." };
    }
    function roer() {
        return { type: "handling", spm: "Rør rundt med glasstaven. Klik på bægerglasset.", el: "baeger", boble: "Klik",
            maal: function (s) { return s.oploest(); },
            goer: function (s) { s.springOploest(); },
            hint: ["Bægerglasset står midt på bordet.", "Glasstaven rører rundt, når du klikker på glasset.", "Klik på bægerglasset."],
            svarTekst: "Saltet er gået i opløsning." };
    }
    function lys(hvad) { return function (s) { s.lupLys = hvad; }; }
    function sluk(s) { s.lupLys = false; }

    D.VAND_OPG = [
        { id: "nacl", navn: "Natriumchlorid", salt: ["Na", "Cl"],
          trin: [tilsaet("natriumchlorid"), roer(),
                 { type: "valg", spm: "Hvilke partikler er der i vandet nu?",
                   svar: [{ t: "Na⁺ og Cl⁻", ok: true },
                          { t: "NaCl", forkl: "NaCl er formlen for saltet. I vandet er ionerne gået fra hinanden." },
                          { t: "Na og Cl", forkl: "Na og Cl er atomer uden ladning. Kuglerne i luppen har ladning." }],
                   start: lys(true), efter: sluk,
                   hint: ["Se i luppen.", "Hver kugle er én ion.", "Kuglerne sidder ikke længere sammen i krystallen."],
                   slut: "Ionerne har forladt krystallen og bevæger sig frit mellem vandmolekylerne." }],
          faerdig: function (s) { s.springOploest(); } },

        { id: "cacl2", navn: "Calciumchlorid", salt: ["Ca", "Cl"],
          trin: [tilsaet("calciumchlorid"), roer(),
                 { type: "valg", spm: "Hvilke ioner er der i vandet?",
                   svar: [{ t: "Ca²⁺ og Cl⁻", ok: true },
                          { t: "Ca²⁺ og Cl₂²⁻", forkl: "Ionen Cl₂²⁻ findes ikke. Hver CaCl₂ giver to Cl⁻, som bevæger sig hver for sig." },
                          { t: "Ca og Cl₂", forkl: "Ca og Cl₂ er grundstofferne. I vandet er der ioner med ladning." }],
                   start: lys(true), efter: sluk,
                   hint: ["Se i luppen.", "Der står Ca²⁺ på de røde kugler og Cl⁻ på de blå.", "Hver blå kugle er én ion."],
                   slut: "I vandet er der Ca²⁺ og Cl⁻. Hver Cl⁻ bevæger sig for sig selv." },
                 { type: "felt", spm: "Der er opløst 6 CaCl₂. Hvor mange Cl⁻ er der i luppen?", pre: "Antal Cl⁻", enhed: "", facit: 12, tol: 0,
                   start: lys("an"), efter: sluk,
                   fejl: function (v) {
                       if (v === 6) return "6 er antallet af Ca²⁺. Hver CaCl₂ giver to Cl⁻.";
                       if (v === 18) return "18 er alle ionerne i luppen. Tæl kun Cl⁻.";
                       if (v === 2) return "2 er antallet af Cl⁻ i én CaCl₂. Der er opløst 6 CaCl₂.";
                       return "Tæl de blå kugler med Cl i luppen.";
                   },
                   hint: ["Hver CaCl₂ giver to Cl⁻.", "Der er opløst 6 CaCl₂.", "De blå kugler med gul kant er Cl⁻."],
                   slut: "Hver CaCl₂ giver to Cl⁻. 6 CaCl₂ giver 12 Cl⁻." }],
          faerdig: function (s) { s.springOploest(); } },

        { id: "na2so4", navn: "Natriumsulfat", salt: ["Na", "SO4"],
          trin: [tilsaet("natriumsulfat"), roer(),
                 { type: "valg", spm: "Hvad skete der med SO₄²⁻ i vandet?",
                   svar: [{ t: "SO₄²⁻ holdt sammen", ok: true },
                          { t: "Den gik i S²⁻ og O²⁻", forkl: "En sammensat ion holder sammen i vandet. Kuglerne med SO₄²⁻ er hele." },
                          { t: "Den gik i S og O", forkl: "Atomerne i en sammensat ion bliver sammen. Kuglerne med SO₄²⁻ er hele." }],
                   start: lys("an"), efter: sluk,
                   hint: ["Se på de blå kugler i luppen.", "Der står SO₄²⁻ på hver blå kugle.", "En sammensat ion opfører sig som én partikel."],
                   slut: "En sammensat ion holder sammen, når saltet opløses. Det er Na⁺ og SO₄²⁻, der går fra hinanden." },
                 { type: "valg", spm: "Hvor mange ioner giver én Na₂SO₄?",
                   svar: [{ t: "3", ok: true },
                          { t: "7", forkl: "7 er antallet af atomer, 2 Na, 1 S og 4 O. Ionerne er 2 Na⁺ og 1 SO₄²⁻." },
                          { t: "2", forkl: "Der er to slags ioner, men 2 Na⁺ og 1 SO₄²⁻ er tre ioner." }],
                   hint: ["Én Na₂SO₄ er bygget af Na⁺ og SO₄²⁻.", "2-tallet efter Na er antallet af Na⁺.", "SO₄²⁻ er én ion."],
                   slut: "Én Na₂SO₄ giver 2 Na⁺ og 1 SO₄²⁻. Det er tre ioner." }],
          faerdig: function (s) { s.springOploest(); } },

        { id: "ukendt", navn: "Det ukendte salt", salt: ["Mg", "NO3"], plade: true, oploest: true,
          /* Niels 5. dec. 2026: forholdet først, så formlen, så fordampningen som et spørgsmål,
             der sætter fordampningen i gang. Vandet forsvinder helt. */
          trin: [{ type: "valg", spm: "Tæl ionerne i luppen. Hvor mange NO₃⁻ er der for hver Mg²⁺?",
                   svar: [{ t: "2", ok: true },
                          { t: "1", forkl: "Tæl kuglerne hver for sig. Der er 6 Mg²⁺ og 12 NO₃⁻." },
                          { t: "12", forkl: "12 er alle NO₃⁻ i luppen. Der er 6 Mg²⁺, så der er 2 NO₃⁻ for hver Mg²⁺." }],
                   start: lys(true), efter: sluk,
                   hint: ["Der er to slags kugler i luppen.", "Tæl Mg²⁺ og NO₃⁻ hver for sig.", "Del antallet af NO₃⁻ med antallet af Mg²⁺."],
                   slut: "Der er 12 NO₃⁻ og 6 Mg²⁺. Det er 2 NO₃⁻ for hver Mg²⁺." },
                 { type: "valg", spm: "Hvilket salt er opløst i vandet?", til: "etiket",
                   svar: [{ t: "Mg(NO₃)₂", ok: true },
                          { t: "Mg₆(NO₃)₁₂", forkl: "Der er 6 Mg²⁺ og 12 NO₃⁻ i luppen. Formlen viser det mindste forhold, 1 til 2." },
                          { t: "MgNO₃", forkl: "MgNO₃ ville betyde én NO₃⁻ for hver Mg²⁺. Der er 2 NO₃⁻ for hver Mg²⁺." }],
                   efter: function (s) { s.etiketBaeger.formel = "Mg(NO₃)₂"; },
                   hint: ["Der er 2 NO₃⁻ for hver Mg²⁺.", "Formlen viser det mindste forhold.", "To NO₃⁻ skrives (NO₃)₂ i formlen."],
                   slut: "Saltet er magnesiumnitrat, Mg(NO₃)₂." },
                 { type: "valg", spm: "Hvad sker der med ionerne, når vandet fordamper?",
                   svar: [{ t: "De samler sig i et iongitter", ok: true },
                          { t: "De fordamper med vandet", forkl: "Ionerne kan ikke fordampe. Det er kun vandet, der forsvinder fra glasset." },
                          { t: "De mister deres ladning", forkl: "Ionerne beholder deres ladning. Plus og minus trækker i hinanden og sætter sig sammen." }],
                   film: function (s) { s.fordamp(); },
                   hint: ["Det er kun vandet, der kan fordampe.", "Plus og minus trækker i hinanden.", "Ionerne sætter sig sammen igen."],
                   slut: "Vandet er fordampet. Ionerne sidder i et iongitter med 2 NO₃⁻ for hver Mg²⁺, som formlen viser." }],
          faerdig: function (s) { s.springInddamp(); s.etiketBaeger.formel = "Mg(NO₃)₂"; } }
    ];
    D.VAND_FRI = { pause: "Klik på en krukke. Klik derefter på bægerglasset for at røre rundt.",
                   alle: "Du har klaret alle fire opgaver. Klik på en krukke, og opløs selv saltet." };

    /* =====================================================================
       FANE 3: UKENDT ION (formlen afsloerer ladningen, fordi saltet er neutralt)
       Bogens fremgangsmaade "Sådan finder du ionforbindelsens navn" (C 2.3)
       ===================================================================== */
    function del(formelTekst) {
        return { type: "handling", spm: "Del formlen i ioner. Klik på krukken med " + formelTekst + ".", el: "krukke", boble: "Klik",
            maal: function (s) { return s.delt; },
            goer: function (s) { s.springDel(); },
            hint: ["Krukken står til højre.", "Formlen står på etiketten.", "Klik på krukken."],
            svarTekst: "Ionerne ligger på arket." };
    }
    /* Hvor mange af den ukendte ion viser formlen? (Niels 5. dec. 2026: det skal være tydeligt,
       at Cu(NO₃)₂ kun har én kobberion, for der findes også Cu⁺) */
    function antal(spm, svar, hint, slut) {
        return { type: "valg", spm: spm, fastOrden: true,         /* tallene i rækkefølge */
            svar: [svar[0], svar[1], svar[2]],
            start: function (s) { s.antalSpm = true; },
            efter: function (s) { s.antalSpm = false; s.antalVis = true; },
            hint: hint, slut: slut };
    }
    function sumFelt(side, spm, facit, fejl, hint, slut) {
        return { type: "felt", spm: spm,
            pre: "Ladning", enhed: "", facit: facit, tol: 0, til: "sum-" + side,
            facitTekst: NK.fortegn(facit),
            start: function (s) { s.sumSpm = side; },
            efter: function (s) { s.sumSpm = null; s.sumVis[side] = true; },
            fejl: fejl, hint: hint, slut: slut };
    }
    function traek(spm, hint, svarTekst, slut, efter) {
        return { type: "handling", erSvar: true, el: "uk", boble: "Træk",
            spm: function (s) { return s.ukLige() ? "Nu går ladningerne lige op." : spm; },
            start: function (s) { s.uk.aktiv = true; },
            maal: function (s) { return s.ukLige(); },
            goer: function (s) { s.springTraek(); },
            efter: function (s) { s.vandt = true; if (efter) efter(s); },
            hint: hint, svarTekst: svarTekst, slut: slut };
    }
    function navn(spm, svar, hint, slut) {
        var ok = svar[0];
        return { type: "valg", spm: spm, til: "etiket-navn",
            svar: [{ t: ok, ok: true }, svar[1], svar[2]],
            start: function (s) { s.etiket.spmN = true; },
            efter: function (s) { s.etiket.navn = ok; s.etiket.spmN = false; },
            hint: hint, slut: slut };
    }
    function faerdigUk(side, navnTekst) {
        return function (s) {
            s.springDel(); s.springTraek(); s.vandt = true;
            s.sumVis[side] = true;
            s.antalVis = true;
            if (navnTekst) s.etiket.navn = navnTekst;
        };
    }
    D.UKENDT_OPG = [
        { id: "cuno3", navn: "Kobberionen", salt: ["Cu", "NO3"], ukendt: "kat",
          trin: [del("Cu(NO₃)₂"),
                 antal("Hvor mange kobberioner viser formlen Cu(NO₃)₂?",
                       [{ t: "1", ok: true },
                        { t: "2", forkl: "2-tallet står efter parentesen. Det er antallet af NO₃⁻." },
                        { t: "3", forkl: "3-tallet er antallet af O-atomer i én NO₃⁻." }],
                       ["Se på formlen på krukken.", "Et lille tal står efter det, det tæller.", "Der står intet tal efter Cu."],
                       "Der står intet tal efter Cu, så der er én kobberion. Den ene ion skal opveje hele den negative ladning."),
                 { type: "valg", spm: "Hvor stor er ladningen på de to NO₃⁻ tilsammen?", til: "sum-an",
                   svar: [{ t: "−2", ok: true },
                          { t: "−1", forkl: "−1 er ladningen på én NO₃⁻. Der er to NO₃⁻." },
                          { t: "−6", forkl: "3-tallet i NO₃⁻ er antallet af O-atomer. Det er ikke en ladning." }],
                   start: function (s) { s.sumSpm = "an"; },
                   efter: function (s) { s.sumSpm = null; s.sumVis.an = true; },
                   hint: ["Se på de blå klodser.", "Hver NO₃⁻ har ét minus.", "Der er to NO₃⁻."],
                   slut: "To NO₃⁻ giver −2. Kobberionen skal opveje −2." },
                 traek("Der er én kobberion. Træk i den, til ladningerne går lige op.",
                       ["Kobberionen er den røde klods med ?.", "Træk i det gule greb, til den røde række er lige så lang som den blå.", "Kobberionen skal have to plusser."],
                       "Kobberionen har ladningen +2.",
                       "Kobberionen er Cu²⁺. Én Cu²⁺ opvejer −2 fra to NO₃⁻."),
                 navn("Hvad er navnet på Cu(NO₃)₂?",
                      ["kobber(II)nitrat", { t: "kobber(I)nitrat", forkl: "Romertallet er ladningen på kobberionen og ikke antallet af kobberioner. Cu²⁺ giver (II)." },
                                           { t: "kobbernitrat", forkl: "Kobber danner flere slags ioner. Derfor skal ladningen stå i navnet som romertal." }],
                      ["Kobber danner både Cu⁺ og Cu²⁺.", "Ladningen skrives som romertal i parentes efter metallets navn.", "Cu²⁺ hedder kobber(II)ion."],
                      "Cu(NO₃)₂ hedder kobber(II)nitrat. Romertallet er ladningen på kobberionen.")],
          faerdig: faerdigUk("an", "kobber(II)nitrat") },

        { id: "sno2", navn: "Tinionen", salt: ["Sn4", "O"], ukendt: "kat",
          trin: [del("SnO₂"),
                 antal("Hvor mange tinioner viser formlen SnO₂?",
                       [{ t: "1", ok: true },
                        { t: "2", forkl: "2-tallet står efter O. Det er antallet af O²⁻." },
                        { t: "4", forkl: "Ladningen står ikke i formlen. Der står intet tal efter Sn." }],
                       ["Se på formlen på krukken.", "Et lille tal står efter det, det tæller.", "Der står intet tal efter Sn."],
                       "Der står intet tal efter Sn, så der er én tinion."),
                 sumFelt("an", "Hvor stor er ladningen på de to O²⁻ tilsammen?", -4, function (v) {
                         if (v === 4) return "Ladningen fra O²⁻ er negativ. Skriv −4.";
                         if (v === -2) return "−2 er ladningen på én O²⁻. Der er to O²⁻.";
                         return "Tæl minusserne i den blå række, og skriv tallet med minus foran.";
                     },
                     ["Se på de blå klodser.", "Hver O²⁻ har to minusser.", "Der er to O²⁻, og ladningen er negativ."],
                     "To O²⁻ giver −4. Tinionen skal opveje −4."),
                 traek("Der er én tinion. Træk i den, til ladningerne går lige op.",
                       ["Tinionen er den røde klods med ?.", "Træk i det gule greb, til den røde række er lige så lang som den blå.", "Tinionen skal have fire plusser."],
                       "Tinionen har ladningen +4.",
                       "Tinionen er Sn⁴⁺. 2-tallet i SnO₂ er antallet af O²⁻ og ikke ladningen på tin."),
                 navn("Hvad er navnet på SnO₂?",
                      ["tin(IV)oxid", { t: "tin(II)oxid", forkl: "2-tallet i SnO₂ er antallet af O²⁻. Ladningen på tin er +4, så romertallet er IV." },
                                      { t: "tinoxid", forkl: "Tin danner flere slags ioner. Derfor skal ladningen stå i navnet som romertal." }],
                      ["Tinionen har ladningen +4.", "Ladningen skrives som romertal i parentes efter metallets navn.", "Romertallet for 4 er IV."],
                      "SnO₂ hedder tin(IV)oxid.")],
          faerdig: faerdigUk("an", "tin(IV)oxid") },

        { id: "fe2o3", navn: "Jernionerne", salt: ["Fe3", "O"], ukendt: "kat",
          trin: [del("Fe₂O₃"),
                 antal("Hvor mange jernioner viser formlen Fe₂O₃?",
                       [{ t: "1", forkl: "2-tallet efter Fe er antallet af jernioner." },
                        { t: "2", ok: true },
                        { t: "3", forkl: "3-tallet står efter O. Det er antallet af O²⁻." }],
                       ["Se på formlen på krukken.", "Et lille tal står efter det, det tæller.", "Se på tallet efter Fe."],
                       "2-tallet efter Fe betyder to jernioner. De to jernioner deler den negative ladning."),
                 sumFelt("an", "Hvor stor er ladningen på de tre O²⁻ tilsammen?", -6, function (v) {
                         if (v === 6) return "Ladningen fra O²⁻ er negativ. Skriv −6.";
                         if (v === -2) return "−2 er ladningen på én O²⁻. Der er tre O²⁻.";
                         if (v === -3) return "3 er antallet af O²⁻. Hver O²⁻ har to minusser.";
                         return "Tæl minusserne i den blå række, og skriv tallet med minus foran.";
                     },
                     ["Se på de blå klodser.", "Hver O²⁻ har to minusser.", "Der er tre O²⁻."],
                     "Tre O²⁻ giver −6. De to jernioner skal tilsammen opveje −6."),
                 traek("Der er to jernioner. Træk i dem, til ladningerne går lige op.",
                       ["De to røde klodser med ? er jernionerne.", "De to jernioner deler −6.", "Hver jernion skal have tre plusser."],
                       "Hver jernion har ladningen +3.",
                       "Hver jernion er Fe³⁺. To Fe³⁺ giver +6."),
                 navn("Hvad er navnet på Fe₂O₃?",
                      ["jern(III)oxid", { t: "jern(VI)oxid", forkl: "Romertallet er ladningen på én jernion. −6 deles mellem to jernioner, så hver har +3." },
                                        { t: "jern(II)oxid", forkl: "2-tallet i Fe₂O₃ er antallet af jernioner. Hver jernion har ladningen +3." }],
                      ["Romertallet er ladningen på én jernion.", "Hver jernion har ladningen +3.", "Romertallet for 3 er III."],
                      "Fe₂O₃ hedder jern(III)oxid. Det er rust.")],
          faerdig: faerdigUk("an", "jern(III)oxid") },

        { id: "k2cro4", navn: "Den ukendte ion", frivillig: true, knap: "Udfordring →", salt: ["K", "CrO4"], ukendt: "an",
          trin: [del("K₂CrO₄"),
                 { type: "valg", spm: "Hvor stor er ladningen på de to K⁺ tilsammen?", til: "sum-kat",
                   svar: [{ t: "+2", ok: true },
                          { t: "+1", forkl: "+1 er ladningen på én K⁺. Der er to K⁺." },
                          { t: "−2", forkl: "Kaliumionerne er positive. Den positive ladning i alt er +2." }],
                   start: function (s) { s.sumSpm = "kat"; },
                   efter: function (s) { s.sumSpm = null; s.sumVis.kat = true; },
                   hint: ["Se på de røde klodser.", "Hver K⁺ har ét plus.", "Der er to K⁺."],
                   slut: "To K⁺ giver +2. Den ukendte ion skal opveje +2." },
                 traek("Træk i den ukendte ion, til ladningerne går lige op.",
                       ["Den ukendte ion er den blå klods med ?.", "Den skal opveje +2 fra to K⁺.", "Den ukendte ion skal have to minusser."],
                       "Den ukendte ion har ladningen −2.",
                       "Ionen er CrO₄²⁻ og hedder chromat. K₂CrO₄ hedder kaliumchromat.",
                       function (s) { s.etiket.navn = "kaliumchromat"; }),
                 { type: "valg", spm: "Hvad er formlen for bariumchromat?", til: "formelplads",
                   svar: [{ t: "BaCrO₄", ok: true },
                          { t: "Ba(CrO₄)₂", forkl: "Ba²⁺ og CrO₄²⁻ har lige stor ladning. Der skal kun én af hver." },
                          { t: "Ba₂CrO₄", forkl: "Ba₂CrO₄ ville give +4 og −2. Ba²⁺ og CrO₄²⁻ går lige op én til én." }],
                   start: function (s) { s.tilBarium(); },
                   efter: function (s) { s.bariumInd(); },
                   hint: ["Barium står i hovedgruppe 2 og danner Ba²⁺.", "Chromat er CrO₄²⁻.", "+2 og −2 går lige op."],
                   slut: "Ba²⁺ og CrO₄²⁻ går lige op én til én. Bariumchromat er BaCrO₄." }],
          faerdig: function (s) { faerdigUk("kat", "kaliumchromat")(s); s.antalVis = false; s.tilBarium(); s.bariumInd(); s.alleLand(); } }
    ];
}());
