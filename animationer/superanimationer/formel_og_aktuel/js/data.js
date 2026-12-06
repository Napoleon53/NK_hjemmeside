/* =====================================================================
   data.js - saltene, ionerne og opgaverne på de tre faner

   Runde T17 (1. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R26. Alt, en laerer kan have lyst til at rette i, staar her. Felterne
   i et trin er forklaret oeverst i ../faelles/opgavemotor.js.

   Tekst: *c* er kursiv, {n|V} en broek. Ordene er Kemibogens (C 6.2):
   formel og aktuel koncentration, formelenhed, reaktionsskema og volumen.
   Sammenhængen mellem salt og ion er et antalsforhold ("hver CaCl₂ giver
   to Cl⁻") og aldrig en koefficient (Niels 1. dec. 2026).

   Runde T28c (5. dec. 2026): spillet Find flasken har sin egen fane 4
   (D.SPIL_OPG, R26). Spørgsmålsloftet (R14): Aluminiumsulfat, Fra masse
   til ion og Husk antalsforholdet er ekstraopgaver, og To salte i ét glas
   er en udfordring (R29).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Atommasserne i hundrededele (som sc5.1) ----------------------------- */
    D.ATOMMASSE = { H: 101, C: 1201, N: 1401, O: 1600, Na: 2299, Mg: 2431, Al: 2698, S: 3206, Cl: 3545, K: 3910, Ca: 4008 };

    /* Formlen skilt ad, ogsaa med parenteser: "Al2(SO4)3" -> { Al: 2, S: 3, O: 12 } */
    D.atomer = function (f) {
        var i = 0;
        function gruppe() {
            var ud = {};
            while (i < f.length && f[i] !== ")") {
                var del = {};
                if (f[i] === "(") { i++; del = gruppe(); i++; }
                else {
                    var m = /^[A-Z][a-z]?/.exec(f.slice(i));
                    if (!m) { i++; continue; }
                    del[m[0]] = 1;
                    i += m[0].length;
                }
                var t = /^\d+/.exec(f.slice(i)), k = t ? parseInt(t[0], 10) : 1;
                if (t) i += t[0].length;
                Object.keys(del).forEach(function (g) { ud[g] = (ud[g] || 0) + del[g] * k; });
            }
            return ud;
        }
        return gruppe();
    };

    /* ----- Ionerne (farverne i luppen staar i H.ION i hj.js) ----------------------- */
    D.IONER = {
        Na: { t: "Na⁺", q: 1 }, K: { t: "K⁺", q: 1 }, Ca: { t: "Ca²⁺", q: 2 }, Mg: { t: "Mg²⁺", q: 2 }, Al: { t: "Al³⁺", q: 3 },
        Cl: { t: "Cl⁻", q: -1 }, SO4: { t: "SO₄²⁻", q: -2 }, NO3: { t: "NO₃⁻", q: -1 }, sukker: { t: "C₁₂H₂₂O₁₁", q: 0 }
    };
    D.ion = function (id) { return D.IONER[id]; };

    /* ----- Saltene: ionerne og antallet af hver. Phosphat, carbonat og jern(III) er ude,
       fordi de ioner reagerer med vandet, saa [ion] ikke passer med beregningen. ----- */
    var S = {
        NaCl: { navn: "natriumchlorid", kat: "Na", kk: 1, an: "Cl", ka: 1 },
        KCl: { navn: "kaliumchlorid", kat: "K", kk: 1, an: "Cl", ka: 1 },
        CaCl2: { navn: "calciumchlorid", kat: "Ca", kk: 1, an: "Cl", ka: 2 },
        MgCl2: { navn: "magnesiumchlorid", kat: "Mg", kk: 1, an: "Cl", ka: 2 },
        AlCl3: { navn: "aluminiumchlorid", kat: "Al", kk: 1, an: "Cl", ka: 3 },
        Na2SO4: { navn: "natriumsulfat", kat: "Na", kk: 2, an: "SO4", ka: 1 },
        K2SO4: { navn: "kaliumsulfat", kat: "K", kk: 2, an: "SO4", ka: 1 },
        MgSO4: { navn: "magnesiumsulfat", kat: "Mg", kk: 1, an: "SO4", ka: 1 },
        "Al2(SO4)3": { navn: "aluminiumsulfat", kat: "Al", kk: 2, an: "SO4", ka: 3 },
        KNO3: { navn: "kaliumnitrat", kat: "K", kk: 1, an: "NO3", ka: 1 },
        "Mg(NO3)2": { navn: "magnesiumnitrat", kat: "Mg", kk: 1, an: "NO3", ka: 2 },
        "Al(NO3)3": { navn: "aluminiumnitrat", kat: "Al", kk: 1, an: "NO3", ka: 3 },
        C12H22O11: { navn: "sukker", hel: "sukker" }
    };
    Object.keys(S).forEach(function (id) {
        var st = S[id];
        st.id = id;
        st.formel = NK.formel(id);
        st.antal = D.atomer(id);
        st.M = 0;                       /* i hundrededele */
        Object.keys(st.antal).forEach(function (g) { st.M += D.ATOMMASSE[g] * st.antal[g]; });
        st.Mv = st.M / 100;             /* i g/mol */
        st.pulver = "#f4f5f7";
        st.opl = null;
        st.cFuld = 1;
    });
    D.STOFFER = S;
    D.salt = function (id) { return S[id]; };
    D.stof = D.salt;
    /* Antallet af ionen i én formelenhed (0, hvis ionen ikke er der) */
    D.k = function (st, ion) { return st.kat === ion ? st.kk : (st.an === ion ? st.ka : (st.hel === ion ? 1 : 0)); };

    function t(id) { return D.ion(id).t; }
    /* Antalsforholdet i ord (Niels 1. dec. 2026: "det handler jo ikke om koefficienter men antalsforhold") */
    var ORD = ["nul", "én", "to", "tre"];
    function giver(st, ion) { return "Hver " + st.formel + " giver " + ORD[D.k(st, ion)] + " " + t(ion) + "."; }
    function saaMange(st, ion) {
        var k = D.k(st, ion);
        return "Der er " + (k === 1 ? "lige så" : (k === 2 ? "dobbelt så" : "tre gange så")) + " mange " + t(ion) + ", som der var " + st.formel + ".";
    }
    function bet(v, n) { return NK.betydende(v, n || 3); }
    function to(v) { return NK.tal2(v); }
    D.bet = bet;
    D.to = to;

    /* "2 Na⁺ og 1 SO₄²⁻" */
    D.ionTekst = function (st, kk, ka) { return (kk || st.kk) + " " + t(st.kat) + " og " + (ka || st.ka) + " " + t(st.an); };

    /* Reaktionsskemaet i stykker til H.skema. skjul: "hoejre" (alt efter pilen) eller
       "kat"/"an" (kun tallet foran den ion) */
    D.skemaDele = function (st, skjul) {
        if (skjul === "hoejre") return [{ t: st.formel + "(s) → " }, { spm: true, id: "skema", b: 190 }];
        if (st.hel) return [{ t: st.formel + "(s) → " + st.formel + "(aq)" }];
        var ud = [{ t: st.formel + "(s) → " }];
        [["kat", st.kat, st.kk], ["an", st.an, st.ka]].forEach(function (x, i) {
            if (i) ud.push({ t: " + " });
            if (skjul === x[0]) { ud.push({ spm: true, id: "skema" }); ud.push({ t: " " }); }
            else if (x[2] > 1) ud.push({ t: x[2] + " " });
            ud.push({ t: t(x[1]) + "(aq)" });
        });
        return ud;
    };

    D.SKEFULD = 0.10;                   /* mol pr. skefuld; glasset paa fane 1 har 1,00 L */
    D.STYK = 0.10;                      /* én formelenhed eller ion i luppen svarer til 0,10 M */

    /* =====================================================================
       FANE 1: FRA SALT TIL IONER (forsøg og begreb)
       salt, skefulde. Handlingerne er krukken og glasspatelen (stav).
       sojler: de søjler, der kan ses (c, hel, ionerne). visSalt: c kendes
       (fra opgave 2 stables den, mens skefuldene kommer i).
       ===================================================================== */
    function haeld(n, navn, spm) {
        return { type: "handling", spm: spm, el: "krukke", boble: "Klik",
            maal: function (s) { return s.skef >= n; },
            goer: function (s) { s.auto(n - s.skef); },
            hint: ["Krukken med " + navn + " står til venstre.", "Klik på krukken, eller træk skefulden hen over glasset.", "Klik på krukken, til tælleren viser " + n + " af " + n + "."],
            svarTekst: "Krukken giver skefuldene." };
    }
    function roer(hvad) {
        return { type: "handling", spm: "Rør rundt, til " + hvad + " er opløst.", el: "stav", boble: "Klik",
            start: function (s) { s.visStav = true; },
            maal: function (s) { return s.opl; },
            goer: function (s) { s.roer(); },
            seIgen: function (s) { s.roerIgen(); },
            hint: ["Brug glasspatelen, der står i glasset.", "Klik på glasspatelen.", "Klik på glasspatelen. Den rører selv rundt."],
            svarTekst: "Glasspatelen rører rundt." };
    }
    /* Spørgsmålet om en ions aktuelle koncentration: kuglerne flyver op i søjlen */
    function aktuel(ion, svar, hint, slut, flere) {
        return { type: "valg", spm: "Hvad er den aktuelle koncentration af " + t(ion) + " i opløsningen?", til: "s-" + ion, fastOrden: true,
            start: function (s) { s.spoerg(ion); },
            svar: svar, hint: hint, slut: slut,
            efter: function (s) { s.svaret(ion); },
            film: function (s) { s.stabl([ion].concat(flere || [])); },
            seIgen: function (s) { s.stabl([ion].concat(flere || [])); } };
    }

    D.OPL = [
        { id: "nacl", navn: "Natriumchlorid", salt: "NaCl", skefulde: 2, skala: 1.35, akt: ["hel", "Na", "Cl"],
          trin: [
              haeld(2, "natriumchlorid", "Kom to skefulde natriumchlorid i vandet."),
              { type: "valg", indl: "Der er hældt 0,20 mol NaCl i 1,00 L vand.", spm: "Hvad er den formelle koncentration *c*(NaCl)?", til: "s-c", fastOrden: true,
                start: function (s) { s.spoerg("c"); },
                svar: [{ t: "0,10 M", forkl: "0,10 mol er stofmængden i én skefuld. Der er kommet to skefulde i." },
                       { t: "0,20 M", ok: true },
                       { t: "2,00 M", forkl: "2 er antallet af skefulde. Koncentrationen er antallet af mol pr. liter." }],
                hint: ["Koncentrationen er antallet af mol pr. liter.", "Der er 0,20 mol i netop 1,00 L.", "*c*(NaCl) er 0,20 mol divideret med 1,00 L."],
                efter: function (s) { s.svaret("c"); },
                film: function (s) { s.stabl(["c"]); },
                seIgen: function (s) { s.stabl(["c"]); },
                slut: "Den formelle koncentration er koncentrationen af det, der er hældt i." },
              roer("saltet"),
              { type: "valg", spm: "Hvad er der i vandet, når natriumchlorid er opløst?", til: "skema", fastOrden: true,
                start: function (s) { s.saetSkema("hoejre"); },
                svar: [{ t: "Hele NaCl", forkl: "I luppen sidder ingen Na⁺ og Cl⁻ sammen længere. Ionerne har sluppet hinanden." },
                       { t: "Na og Cl", forkl: "Kuglerne i luppen har ladningerne + og −. De er ioner og ikke atomer." },
                       { t: "Na⁺ og Cl⁻", ok: true }],
                hint: ["Se på kuglerne i luppen.", "Hver kugle har sin egen formel med en ladning.", "Kuglerne i luppen er Na⁺ og Cl⁻."],
                efter: function (s) { s.saetSkema("fuldt"); },
                slut: "Ionerne har sluppet hinanden. Det viser reaktionsskemaet øverst på arket." },
              aktuel("Cl", [{ t: "0,10 M", forkl: "Hver kugle svarer til 0,10 M. Tæl kuglerne med Cl⁻ i luppen." },
                            { t: "0,20 M", ok: true },
                            { t: "0,40 M", forkl: "Der er fire kugler i alt. Tæl kun kuglerne med Cl⁻." }],
                     ["Tæl kuglerne med Cl⁻ i luppen.", "Hver kugle svarer til 0,10 M.", "0,10 M + 0,10 M"],
                     "Der er to Cl⁻ og to Na⁺ i luppen. Derfor er [Cl⁻] = [Na⁺] = 0,20 M.", ["Na"]),
              { type: "valg", indl: "Se på luppen. Saltet er opløst.", spm: "Hvor mange hele NaCl er der tilbage i luppen?", til: "hel", fastOrden: true,
                start: function (s) { s.visHel("spm"); },
                svar: [{ t: "0 hele NaCl", ok: true },
                       { t: "2 hele NaCl", forkl: "Der var to hele NaCl, før saltet blev opløst. Led efter Na⁺ og Cl⁻, der sidder sammen nu." },
                       { t: "4 hele NaCl", forkl: "Der er fire ioner. En hel NaCl er én Na⁺ og én Cl⁻, der sidder sammen." }],
                hint: ["Skiltet over luppen viser, hvordan en hel NaCl ser ud.", "Led i luppen efter Na⁺ og Cl⁻, der sidder sammen.", "Alle Na⁺ og Cl⁻ i luppen er hver for sig."],
                efter: function (s) { s.visHel("ok"); s.svaret("hel"); },
                slut: "Der er 0 hele NaCl tilbage. Derfor er [NaCl] = 0 M, selv om *c*(NaCl) = 0,20 M." }
          ] },

        { id: "cacl2", navn: "Calciumchlorid", salt: "CaCl2", skefulde: 2, skala: 1.25, akt: ["hel", "Ca", "Cl"], visSalt: true,
          trin: [
              haeld(2, "calciumchlorid", "Kom to skefulde calciumchlorid i vandet."),
              { type: "valg", spm: "Hvor mange Cl⁻ er der i én CaCl₂?", til: "skema", fastOrden: true,
                start: function (s) { s.saetSkema("an"); },
                svar: [{ t: "1 Cl⁻", forkl: "Find én CaCl₂ i luppen, og tæl dens blå kugler." },
                       { t: "2 Cl⁻", ok: true },
                       { t: "3 Cl⁻", forkl: "Der er tre ioner i én CaCl₂. Den ene af dem er Ca²⁺." }],
                hint: ["Se på de to CaCl₂ i luppen.", "Tæl de blå kugler i den ene CaCl₂.", "Tallet efter Cl i formlen CaCl₂ er 2."],
                efter: function (s) { s.saetSkema("fuldt"); },
                slut: "Én CaCl₂ giver én Ca²⁺ og to Cl⁻. Antalsforholdet mellem CaCl₂ og Cl⁻ er 1 : 2." },
              roer("saltet"),
              aktuel("Ca", [{ t: "0,10 M", forkl: "Hver kugle svarer til 0,10 M. Tæl kuglerne med Ca²⁺ i luppen." },
                            { t: "0,20 M", ok: true },
                            { t: "0,40 M", forkl: "Der er fire Cl⁻ i luppen. Tæl kun kuglerne med Ca²⁺." }],
                     ["Tæl kuglerne med Ca²⁺ i luppen.", "Hver kugle svarer til 0,10 M.", "0,10 M + 0,10 M"],
                     "Hver CaCl₂ gav én Ca²⁺. Derfor er [Ca²⁺] = *c*(CaCl₂) = 0,20 M."),
              aktuel("Cl", [{ t: "0,20 M", forkl: "0,20 M er *c*(CaCl₂). Hver CaCl₂ gav to Cl⁻." },
                            { t: "0,40 M", ok: true },
                            { t: "0,60 M", forkl: "Der er seks kugler i alt. Tæl kun kuglerne med Cl⁻." }],
                     ["Tæl kuglerne med Cl⁻ i luppen.", "Hver kugle svarer til 0,10 M.", "Der er fire Cl⁻. Regn 4 · 0,10 M."],
                     "Hver CaCl₂ gav to Cl⁻. Derfor er [Cl⁻] = 2 · 0,20 M = 0,40 M."),
              { type: "valg", indl: "Tæl de hele CaCl₂ i luppen.", spm: "Hvad er den aktuelle koncentration [CaCl₂]?", til: "s-hel", fastOrden: true,
                start: function (s) { s.spoerg("hel"); s.visHel("uden"); },
                svar: [{ t: "0 M", ok: true },
                       { t: "0,20 M", forkl: "0,20 M er *c*(CaCl₂) af det, der blev hældt i. Led efter hele CaCl₂ i luppen." },
                       { t: "0,60 M", forkl: "Det er alle ionerne lagt sammen. Led efter hele CaCl₂ i luppen." }],
                hint: ["Skiltet over luppen viser, hvordan en hel CaCl₂ ser ud.", "Led efter en Ca²⁺, der sidder sammen med to Cl⁻.", "Der er 0 hele CaCl₂ i luppen."],
                efter: function (s) { s.svaret("hel"); },
                slut: "Der er 0 hele CaCl₂ tilbage i luppen. Derfor er [CaCl₂] = 0 M." }
          ] },

        { id: "na2so4", navn: "Natriumsulfat", salt: "Na2SO4", skefulde: 3, skala: 1.1, akt: ["Na", "SO4"], visSalt: true,
          trin: [
              haeld(3, "natriumsulfat", "Kom tre skefulde natriumsulfat i vandet."),
              { type: "valg", spm: "Hvilke ioner er der i én Na₂SO₄?", til: "skema", fastOrden: true,
                start: function (s) { s.saetSkema("hoejre"); },
                svar: [{ t: "1 Na⁺ og 1 SO₄²⁻", forkl: "Find én Na₂SO₄ i luppen, og tæl dens Na⁺." },
                       { t: "2 Na⁺ og 1 SO₄²⁻", ok: true },
                       { t: "2 Na⁺ og 4 SO₄²⁻", forkl: "4-tallet fortæller, at der er fire O i én SO₄²⁻. Tæl SO₄²⁻ i én Na₂SO₄." }],
                hint: ["Se på én Na₂SO₄ i luppen.", "Sulfationen SO₄²⁻ er én ion. Den er én kugle i luppen.", "Tallet efter Na i formlen er 2."],
                efter: function (s) { s.saetSkema("fuldt"); },
                slut: "Én Na₂SO₄ giver to Na⁺ og én SO₄²⁻. Sulfationen SO₄²⁻ holder sammen." },
              roer("saltet"),
              aktuel("Na", [{ t: "0,15 M", forkl: "Der er flere Na⁺, end der var Na₂SO₄. Tæl kuglerne med Na⁺." },
                            { t: "0,30 M", forkl: "0,30 M er *c*(Na₂SO₄). Hver Na₂SO₄ gav to Na⁺." },
                            { t: "0,60 M", ok: true }],
                     ["Tæl kuglerne med Na⁺ i luppen.", "Hver Na₂SO₄ gav to Na⁺.", "2 · 0,30 M"],
                     "Hver Na₂SO₄ gav to Na⁺. Derfor er [Na⁺] = 2 · 0,30 M = 0,60 M."),
              aktuel("SO4", [{ t: "0,30 M", ok: true },
                             { t: "0,60 M", forkl: "Hver Na₂SO₄ gav to Na⁺, men kun én SO₄²⁻." },
                             { t: "1,20 M", forkl: "4-tallet fortæller, at der er fire O i én SO₄²⁻. Hver Na₂SO₄ gav én SO₄²⁻." }],
                     ["Tæl kuglerne med SO₄²⁻ i luppen.", "Hver Na₂SO₄ gav én SO₄²⁻.", "1 · 0,30 M"],
                     "Hver Na₂SO₄ gav én SO₄²⁻. Derfor er [SO₄²⁻] = *c*(Na₂SO₄) = 0,30 M.")
          ] },

        { id: "sukker", navn: "Sukker", frivillig: true, salt: "C12H22O11", skefulde: 2, akt: ["sukker"], visSalt: true,
          trin: [
              haeld(2, "sukker", "Kom to skefulde sukker i vandet."),
              roer("sukkeret"),
              { type: "valg", spm: "Hvad er der i vandet, når sukker er opløst?", til: "skema", fastOrden: true,
                start: function (s) { s.saetSkema("hoejre"); },
                svar: [{ t: "Hele sukkermolekyler", ok: true },
                       { t: "Ioner", forkl: "Kuglerne i luppen har ingen ladning. Sukker består af molekyler." },
                       { t: "C, H og O hver for sig", forkl: "Hver kugle i luppen viser stadig hele formlen C₁₂H₂₂O₁₁." }],
                hint: ["Se på kuglerne i luppen.", "Hver kugle viser stadig hele formlen C₁₂H₂₂O₁₁.", "Hvert molekyle er helt. Molekylerne har kun sluppet hinanden."],
                efter: function (s) { s.saetSkema("fuldt"); },
                slut: "Hvert sukkermolekyle er helt. Molekylerne har kun sluppet hinanden." },
              { type: "valg", spm: "Hvad er den aktuelle koncentration af sukker i opløsningen?", til: "s-sukker", fastOrden: true,
                start: function (s) { s.spoerg("sukker"); },
                svar: [{ t: "0 M", forkl: "[NaCl] var 0 M, fordi ionerne slap hinanden. Sukkermolekylerne er hele." },
                       { t: "0,20 M", ok: true },
                       { t: "0,40 M", forkl: "Hver kugle svarer til 0,10 M. Tæl sukkermolekylerne i luppen." }],
                hint: ["Tæl sukkermolekylerne i luppen.", "Hvert molekyle svarer til 0,10 M.", "0,10 M + 0,10 M"],
                efter: function (s) { s.svaret("sukker"); },
                film: function (s) { s.stabl(["sukker"]); },
                seIgen: function (s) { s.stabl(["sukker"]); },
                slut: "Sukker deler sig ikke. Derfor er den aktuelle koncentration lige så stor som den formelle." }
          ] },

        /* Ekstraopgave (R14, T28c): fanen har 13 spoergsmaal uden den */
        { id: "al2so43", navn: "Aluminiumsulfat", frivillig: true, salt: "Al2(SO4)3", skefulde: 2, akt: ["Al", "SO4"], visSalt: true,
          trin: [
              haeld(2, "aluminiumsulfat", "Kom to skefulde aluminiumsulfat i vandet."),
              { type: "valg", spm: "Hvilke ioner er der i én Al₂(SO₄)₃?", til: "skema", fastOrden: true,
                start: function (s) { s.saetSkema("hoejre"); },
                svar: [{ t: "1 Al³⁺ og 3 SO₄²⁻", forkl: "Find én Al₂(SO₄)₃ i luppen, og tæl dens Al³⁺." },
                       { t: "2 Al³⁺ og 3 SO₄²⁻", ok: true },
                       { t: "3 Al³⁺ og 2 SO₄²⁻", forkl: "Tallene er byttet om. Tæl kuglerne i én Al₂(SO₄)₃ i luppen." }],
                hint: ["Se på én Al₂(SO₄)₃ i luppen.", "Tallet efter parentesen gælder hele SO₄²⁻.", "Tallet efter Al er 2, og tallet efter parentesen er 3."],
                efter: function (s) { s.saetSkema("fuldt"); },
                slut: "Én Al₂(SO₄)₃ giver to Al³⁺ og tre SO₄²⁻." },
              roer("saltet"),
              { type: "valg", spm: "Hvilken ion er der flest af, når aluminiumsulfat er opløst?",
                svar: [{ t: "SO₄²⁻", ok: true },
                       { t: "Al³⁺", forkl: "Al³⁺ har den største ladning. Antallet ses ved at tælle kuglerne." },
                       { t: "Lige mange", forkl: "Tæl kuglerne med Al³⁺ og kuglerne med SO₄²⁻ i luppen." }],
                hint: ["Tæl kuglerne i luppen.", "Se på tallene foran ionerne i reaktionsskemaet.", "Der er fire Al³⁺ og seks SO₄²⁻ i luppen."],
                slut: "Der er seks SO₄²⁻ og fire Al³⁺. Antalsforholdet mellem Al³⁺ og SO₄²⁻ er 2 : 3." },
              aktuel("Al", [{ t: "0,20 M", forkl: "0,20 M er *c*(Al₂(SO₄)₃). Hver Al₂(SO₄)₃ gav to Al³⁺." },
                            { t: "0,40 M", ok: true },
                            { t: "0,60 M", forkl: "Hver Al₂(SO₄)₃ gav tre SO₄²⁻, men kun to Al³⁺." }],
                     ["Tæl kuglerne med Al³⁺ i luppen.", "Hver Al₂(SO₄)₃ gav to Al³⁺.", "2 · 0,20 M"],
                     "Hver Al₂(SO₄)₃ gav to Al³⁺. Derfor er [Al³⁺] = 2 · 0,20 M = 0,40 M."),
              aktuel("SO4", [{ t: "0,20 M", forkl: "0,20 M er *c*(Al₂(SO₄)₃). Hver Al₂(SO₄)₃ gav tre SO₄²⁻." },
                             { t: "0,40 M", forkl: "Hver Al₂(SO₄)₃ gav to Al³⁺ og tre SO₄²⁻. Tæl kuglerne med SO₄²⁻." },
                             { t: "0,60 M", ok: true }],
                     ["Tæl kuglerne med SO₄²⁻ i luppen.", "Hver Al₂(SO₄)₃ gav tre SO₄²⁻.", "3 · 0,20 M"],
                     "Hver Al₂(SO₄)₃ gav tre SO₄²⁻. Derfor er [SO₄²⁻] = 3 · 0,20 M = 0,60 M.")
          ] }
    ];
    D.OPL.forEach(function (o) { o.faerdig = function (s) { s.faerdig(); }; });

    D.OPL_FRI = {
        pause: "Vælg et stof under krukken. Kom skefulde i, og rør rundt.",
        alle: "Du har klaret alle 5 opgaver. Nu kan du vælge et stof under krukken, komme skefulde i og røre rundt."
    };
    D.OPL_FRI_STOFFER = ["NaCl", "KCl", "CaCl2", "MgCl2", "AlCl3", "Na2SO4", "K2SO4", "Al2(SO4)3", "KNO3", "Mg(NO3)2", "Al(NO3)3", "C12H22O11"];

    /* =====================================================================
       FANE 2: REGN PÅ IONER (regning og et spil)
       tal: varianter ("Nye tal"). s.t er opgavens tal, s.st saltet, s.f facit.
       Arkets linjer: se arkHTML i sim_regn.js ("kat?" er linjen med tal og "?").
       ===================================================================== */
    function ionerTrin(efterArk, startArk) {
        return { type: "valg", spm: function (s) { return "Hvilke ioner giver én " + s.st.formel + "?"; }, til: "skema",
            start: function (s) { s.saetArk(startArk || ["skemaF"], "skema"); },
            svar: [{ t: function (s) { return D.ionTekst(s.st); }, ok: true },
                   { t: function (s) { return D.ionTekst(s.st, s.st.ka, s.st.kk); }, forkl: "Tallene er byttet om. Se, hvilket tal der står efter hver ion i formlen." },
                   { t: function (s) { return D.ionTekst(s.st, 1, 1) === D.ionTekst(s.st) ? D.ionTekst(s.st, 2, 2) : (s.st.kk > 1 && s.st.ka > 1 ? D.ionTekst(s.st, 1, s.st.ka) : D.ionTekst(s.st, 1, 1)); },
                     forkl: "Tallene i formlen fortæller, hvor mange der er af hver ion." }],
            hint: ["Find de to ioner i formlen.", "Tallet efter en ion fortæller, hvor mange der er af den. Uden tal er der én.", function (s) { return "Den positive ion er " + t(s.st.kat) + ", og den negative ion er " + t(s.st.an) + "."; }],
            efter: function (s) { s.saetArk(efterArk || ["skema"], null); s.visLup = true; },
            slut: function (s) { return "Én " + s.st.formel + " giver " + D.ionTekst(s.st) + "."; } };
    }
    /* Typiske fejl, når en ions koncentration skrives */
    function ionFejl(hvad) {
        return function (v, s) {
            var k = hvad === "kat" ? s.st.kk : s.st.ka, ka = hvad === "kat" ? s.st.ka : s.st.kk, c = s.f.c;
            function er(x) { return Math.abs(v - x) < x * 0.011; }
            if (k !== 1 && er(c)) return "Det er *c*(" + s.st.formel + "). " + giver(s.st, s.st[hvad]);
            if (k !== ka && er(c * ka)) return "Det passer til " + t(s.st[hvad === "kat" ? "an" : "kat"]) + ". " + giver(s.st, s.st[hvad]);
            if (k !== 1 && er(c / k)) return "Der er flere " + t(s.st[hvad]) + ", end der var " + s.st.formel + ". " + giver(s.st, s.st[hvad]);
            return "";
        };
    }
    function ionFelt(hvad, foer, efter) {
        return { type: "felt", spm: function (s) { return "Hvad er den aktuelle koncentration af " + t(s.st[hvad]) + "?"; }, til: hvad,
            pre: function (s) { return "[" + t(s.st[hvad]) + "] ="; }, enhed: "M",
            facit: function (s) { return s.f[hvad]; }, facitTekst: function (s) { return bet(s.f[hvad]); },
            start: function (s) { s.saetArk(foer.concat(hvad + "?"), hvad); },
            fejl: ionFejl(hvad), forkert: "Brug antalsforholdet mellem saltet og ionen på arket.",
            hint: [function (s) { return "Se på antalsforholdet mellem " + s.st.formel + " og " + t(s.st[hvad]) + " på arket."; },
                   function (s) { return giver(s.st, s.st[hvad]); },
                   function (s) { return "[" + t(s.st[hvad]) + "] = " + (hvad === "kat" ? s.st.kk : s.st.ka) + " · " + bet(s.f.c) + " M"; }],
            efter: function (s) { s.saetArk(efter || foer.concat(hvad), null); },
            slut: function (s) {
                var k = hvad === "kat" ? s.st.kk : s.st.ka;
                return saaMange(s.st, s.st[hvad]) + " Derfor er [" + t(s.st[hvad]) + "] = " + (k > 1 ? k + " · " : "") + "*c*(" + s.st.formel + ").";
            } };
    }
    function ionValg(hvad, foer) {
        function k(s) { return hvad === "kat" ? s.st.kk : s.st.ka; }
        return { type: "valg", spm: function (s) { return "Hvad er den aktuelle koncentration af " + t(s.st[hvad]) + "?"; }, til: hvad,
            start: function (s) { s.saetArk(foer.concat(hvad + "?"), hvad); },
            svar: [{ t: function (s) { return bet(s.f[hvad]) + " M"; }, ok: true },
                   { t: function (s) { return bet(k(s) === 1 ? s.f.c * 2 : s.f.c) + " M"; },
                     forkl: function (s) { return (k(s) === 1 ? "" : "Det er *c*(" + s.st.formel + "). ") + giver(s.st, s.st[hvad]); } },
                   { t: function (s) { return bet(k(s) === 1 ? s.f.c * 3 : s.f.c / k(s)) + " M"; },
                     forkl: function (s) { return k(s) === 1 ? "Det er alle ionerne lagt sammen. " + giver(s.st, s.st[hvad]) : "Der er flere " + t(s.st[hvad]) + ", end der var " + s.st.formel + ". " + giver(s.st, s.st[hvad]); } }],
            hint: [function (s) { return "Se på antalsforholdet mellem " + s.st.formel + " og " + t(s.st[hvad]) + " på arket."; }, function (s) { return giver(s.st, s.st[hvad]); },
                   function (s) { return k(s) + " · " + bet(s.f.c) + " M"; }],
            efter: function (s) { s.saetArk(foer.concat(hvad), null); },
            slut: function (s) { return saaMange(s.st, s.st[hvad]) + " Derfor er [" + t(s.st[hvad]) + "] = " + (k(s) > 1 ? k(s) + " · " : "") + "*c*(" + s.st.formel + ")."; } };
    }

    var F_nm = [{ t: "*n* = {*m*|*M*}", ok: true },
                { t: "*n* = *m* · *M*", forkl: "Molarmassen er massen af 1 mol. Stofmængden er massen divideret med molarmassen." },
                { t: "*n* = {*M*|*m*}", forkl: "Brøken er vendt om. Massen står øverst." }];
    var F_c = [{ t: "*c* = {*n*|*V*}", ok: true },
               { t: "*c* = *n* · *V*", forkl: "Koncentrationen er stofmængden pr. liter. Pr. betyder divideret med." },
               { t: "*c* = {*V*|*n*}", forkl: "Brøken er vendt om. Enheden for koncentration er mol/L, så mol står øverst." }];
    function fejl1000(v, f) {
        if (Math.abs(v - f * 1000) < f * 15) return "Tallet er 1000 gange for stort. Volumenet skal stå i liter.";
        if (Math.abs(v - f / 1000) < f / 1000 * 0.015) return "Tallet er 1000 gange for lille. Volumenet skal stå i liter.";
        return "";
    }
    function formelTrin(spm, til, svar, hint, slut, efter, start) {
        return { type: "valg", spm: spm, til: til, svar: svar, hint: hint, slut: slut, efter: efter, start: start };
    }

    D.REGN = [
        { id: "frem", navn: "Vælg tallene", ting: "flaske",
          tal: [{ salt: "CaCl2", c: 0.240 }, { salt: "K2SO4", c: 0.150 }, { salt: "MgCl2", c: 0.120 }, { salt: "AlCl3", c: 0.250 }],
          trin: [ionerTrin(), ionValg("kat", ["skema"]), ionValg("an", ["skema", "kat"])],
          faerdig: function (s) { s.visLup = true; s.saetArk(["skema", "kat", "an"], null); } },

        { id: "felt", navn: "Skriv tallene", ting: "flaske",
          tal: [{ salt: "Al2(SO4)3", c: 0.120 }, { salt: "Na2SO4", c: 0.350 }, { salt: "Al(NO3)3", c: 0.0500 }, { salt: "Mg(NO3)2", c: 0.180 }],
          trin: [ionerTrin(), ionFelt("kat", ["skema"]), ionFelt("an", ["skema", "kat"])],
          faerdig: function (s) { s.visLup = true; s.saetArk(["skema", "kat", "an"], null); } },

        { id: "bag", navn: "Fra ion til salt", ting: "flaske", bag: true,
          tal: [{ salt: "AlCl3", ion: "an", ionC: 0.450 }, { salt: "K2SO4", ion: "kat", ionC: 0.250 }, { salt: "MgCl2", ion: "an", ionC: 0.360 }, { salt: "Al(NO3)3", ion: "an", ionC: 0.240 }],
          trin: [
              ionerTrin(["skema"], ["skemaF"]),
              { type: "valg", spm: function (s) { return "Hvordan findes *c*(" + s.st.formel + ") ud fra [" + t(s.st[s.t.ion]) + "]?"; }, til: "cs",
                start: function (s) { s.saetArk(["skema", "csF"], "cs"); },
                svar: [{ t: function (s) { return "{[" + t(s.st[s.t.ion]) + "]|" + s.f.k + "}"; }, ok: true },
                       { t: function (s) { return "[" + t(s.st[s.t.ion]) + "] · " + s.f.k; }, forkl: function (s) { return "Der er flere " + t(s.st[s.t.ion]) + ", end der var " + s.st.formel + ". Den formelle koncentration er den mindste."; } },
                       { t: function (s) { return "[" + t(s.st[s.t.ion]) + "] + " + s.f.k; }, forkl: function (s) { return "Antalsforholdet 1 : " + s.f.k + " betyder " + ORD[s.f.k] + " gange så mange " + t(s.st[s.t.ion]) + "."; } }],
                hint: [function (s) { return "Hver " + s.st.formel + " giver " + s.f.k + " " + t(s.st[s.t.ion]) + "."; },
                       function (s) { return "[" + t(s.st[s.t.ion]) + "] = " + s.f.k + " · *c*(" + s.st.formel + ")"; },
                       function (s) { return "Divider begge sider med " + s.f.k + "."; }],
                efter: function (s) { s.saetArk(["skema", "cs?"], "cs"); },
                slut: function (s) { return saaMange(s.st, s.st[s.t.ion]) + " Derfor divideres med " + s.f.k + "."; } },
              { type: "felt", spm: function (s) { return "Hvad er den formelle koncentration af " + s.st.formel + "?"; }, til: "cs",
                pre: function (s) { return "*c*(" + s.st.formel + ") ="; }, enhed: "M", facit: function (s) { return s.f.c; }, facitTekst: function (s) { return bet(s.f.c); },
                start: function (s) { s.saetArk(["skema", "cs?"], "cs"); },
                fejl: function (v, s) {
                    if (Math.abs(v - s.f.ionC) < 0.002) return "Det er [" + t(s.st[s.t.ion]) + "]. " + giver(s.st, s.st[s.t.ion]) + " Divider med " + s.f.k + ".";
                    if (Math.abs(v - s.f.ionC * s.f.k) < 0.005) return "Du har ganget med " + s.f.k + ". Der skal divideres.";
                    return "";
                }, forkert: "Tast brøken på arket ind på lommeregneren.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "*c*(" + s.st.formel + ") = {" + bet(s.f.ionC) + " M|" + s.f.k + "}"; }],
                efter: function (s) { s.saetArk(["skema", "cs"], null); s.etiketC = true; },
                slut: "Nu kan den formelle koncentration skrives på flaskens etiket." },
              { type: "felt", spm: function (s) { return "Hvad er den aktuelle koncentration af " + t(s.st[s.f.anden]) + "?"; }, til: "anden",
                pre: function (s) { return "[" + t(s.st[s.f.anden]) + "] ="; }, enhed: "M",
                facit: function (s) { return s.f[s.f.anden]; }, facitTekst: function (s) { return bet(s.f[s.f.anden]); },
                start: function (s) { s.saetArk(["skema", "cs", "anden?"], "anden"); },
                fejl: function (v, s) { return ionFejl(s.f.anden)(v, s); }, forkert: "Brug antalsforholdet mellem saltet og ionen på arket.",
                hint: [function (s) { return "Se på antalsforholdet mellem " + s.st.formel + " og " + t(s.st[s.f.anden]) + " på arket."; }, function (s) { return giver(s.st, s.st[s.f.anden]); },
                       function (s) { return "[" + t(s.st[s.f.anden]) + "] = " + s.f.k2 + " · " + bet(s.f.c) + " M"; }],
                efter: function (s) { s.saetArk(["skema", "cs", "anden"], null); },
                slut: "Er den ene ions koncentration målt, kan saltets og den anden ions koncentration beregnes." }
          ],
          faerdig: function (s) { s.visLup = true; s.etiketC = true; s.saetArk(["skema", "cs", "anden"], null); } },

        /* Ekstraopgave (R14, T28c): fanen har 10 spoergsmaal uden den */
        { id: "masse", navn: "Fra masse til ion", frivillig: true, ting: "kolbe",
          tal: [{ salt: "MgCl2", m: 4.76, V: 250, ion: "an" }, { salt: "CaCl2", m: 5.55, V: 500, ion: "an" }, { salt: "K2SO4", m: 8.71, V: 250, ion: "kat" }, { salt: "Na2SO4", m: 7.10, V: 500, ion: "kat" }],
          trin: [
              formelTrin("Hvilken formel giver stofmængden (*n*) ud fra massen på vægten?", "n", F_nm,
                  ["Massen står på vægten, og molarmassen står på krukken.", "Molarmassen er massen af 1 mol.", "g divideret med g/mol giver mol."],
                  "Stofmængden er massen divideret med molarmassen.",
                  function (s) { s.saetArk(["n?"], "n"); }, function (s) { s.vaegtM = s.t.m; s.saetArk(["nF"], "n"); }),
              { type: "felt", spm: function (s) { return "Hvor stor er stofmængden af " + s.st.formel + " på vægten?"; }, til: "n",
                pre: "*n* =", enhed: "mol", facit: function (s) { return s.f.n; }, facitTekst: function (s) { return bet(s.f.n); }, forkert: "Divider massen med molarmassen.",
                start: function (s) { s.saetArk(["n?"], "n"); },
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "*n* = {" + to(s.t.m) + " g|" + to(s.st.Mv) + " g/mol}"; }],
                efter: function (s) { s.saetArk(["n"], null); },
                film: function (s) { s.heldIKolben(); }, seIgen: function (s) { s.igenKolbe(); },
                slut: "Saltet er opløst i målekolben, der er fyldt op til mærket." },
              formelTrin(function (s) { return "Hvilken formel giver den formelle koncentration (*c*) af " + s.st.formel + "?"; }, "c", F_c,
                  ["Koncentrationen er stofmængden pr. liter.", "Enheden er mol/L.", "mol divideres med L."],
                  "Koncentrationen er stofmængden divideret med volumenet.",
                  function (s) { s.saetArk(["n", "c?"], "c"); }, function (s) { s.saetArk(["n", "cF"], "c"); }),
              { type: "felt", spm: function (s) { return "Hvad er den formelle koncentration af " + s.st.formel + " i kolben?"; }, til: "c",
                pre: function (s) { return "*c*(" + s.st.formel + ") ="; }, enhed: "M", facit: function (s) { return s.f.c; }, facitTekst: function (s) { return bet(s.f.c); },
                start: function (s) { s.saetArk(["n", "c?"], "c"); },
                fejl: function (v, s) { return fejl1000(v, s.f.c); }, forkert: "Divider stofmængden med volumenet i liter.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "*c* = {" + bet(s.f.n) + " mol|" + bet(s.t.V / 1000) + " L}"; }],
                efter: function (s) { s.etiketC = true; s.saetArk(["n", "c"], null); },
                slut: "Etiketten på målekolben viser den formelle koncentration." },
              { type: "valg", spm: function (s) { return "Hvilke ioner giver én " + s.st.formel + "?"; }, til: "skema",
                start: function (s) { s.saetArk(["n", "c", "skemaF"], "skema"); },
                svar: null, hint: null, slut: null, efter: function (s) { s.saetArk(["n", "c", "skema"], null); s.visLup = true; } },
              { type: "felt", spm: function (s) { return "Hvad er den aktuelle koncentration af " + t(s.st[s.t.ion]) + "?"; }, til: "ion",
                pre: function (s) { return "[" + t(s.st[s.t.ion]) + "] ="; }, enhed: "M",
                facit: function (s) { return s.f[s.t.ion]; }, facitTekst: function (s) { return bet(s.f[s.t.ion]); },
                start: function (s) { s.saetArk(["n", "c", "skema", "ion?"], "ion"); },
                fejl: function (v, s) { return ionFejl(s.t.ion)(v, s); }, forkert: "Brug antalsforholdet mellem saltet og ionen på arket.",
                hint: [function (s) { return "Se på antalsforholdet mellem " + s.st.formel + " og " + t(s.st[s.t.ion]) + " på arket."; }, function (s) { return giver(s.st, s.st[s.t.ion]); },
                       function (s) { return "[" + t(s.st[s.t.ion]) + "] = " + s.f.k + " · " + bet(s.f.c) + " M"; }],
                efter: function (s) { s.saetArk(["n", "c", "skema", "ion"], null); },
                slut: function (s) { return "Vejen er masse, stofmængde, formel koncentration og til sidst [" + t(s.st[s.t.ion]) + "]."; } }
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["n", "c", "skema", "ion"], null); } }
    ];
    /* Fane 4: highscoren Find flasken paa sin egen fane (R26, T28c) */
    D.SPIL_OPG = [
        { id: "spil", navn: "Find flasken", ting: "spil",
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "sc6.2", titel: "Find flasken på tid", runder: 10, bonusTid: 18,
                        regel: "Sedlen viser en ions aktuelle koncentration. Klik på den flaske, der har den. Jo hurtigere du er, jo flere point får du.",
                        tillad: ["f0", "f1", "f2", "f3", "f4"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function (s) { return "Find flasken, hvor [" + t(s.spil.ion) + "] = " + to(s.spil.maal) + " M"; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];

    /* Trinnet om ionerne gaar igen i opgaven med massen */
    (function () {
        var fra = ionerTrin(), til = D.REGN[3].trin[4];
        til.svar = fra.svar;
        til.hint = fra.hint;
        til.slut = fra.slut;
    }());

    /* Spillets salte efter svaerhed: [saltet i den rigtige flaske, ionen] */
    D.SPIL = [
        [["NaCl", "Cl"], ["KCl", "K"], ["CaCl2", "Cl"]],
        [["MgCl2", "Cl"], ["K2SO4", "K"], ["Na2SO4", "Na"], ["Mg(NO3)2", "NO3"]],
        [["AlCl3", "Cl"], ["Al(NO3)3", "NO3"], ["Al2(SO4)3", "Al"], ["Al2(SO4)3", "SO4"], ["Na2SO4", "SO4"]]
    ];
    D.SPIL_MAAL = [0.12, 0.18, 0.24, 0.30, 0.36, 0.42, 0.60, 0.90];

    /* =====================================================================
       FANE 3: BLANDINGER
       Opgave 1 er begreb, opgave 2-4 er regning. Hver ion i et glas er 0,01 mol. V i mL. Tallene er valgt, saa
       antallet af ioner er helt, højst ca. 6 pr. 100 mL, og blandingen højst 300 mL.
       ===================================================================== */
    D.KUGLE = 0.01;
    var F_n = [{ t: "*n* = *c* · *V*", ok: true },
               { t: "*n* = {*c*|*V*}", forkl: "Koncentrationen er antallet af mol i hver liter. Der skal ganges med antallet af liter." },
               { t: "*n* = {*V*|*c*}", forkl: "Koncentrationen er antallet af mol i hver liter. Der skal ganges med antallet af liter." }];

    function haeldTrin(spm) {
        return { type: "handling", spm: spm || "Hæld glas A og glas B over i det tomme glas.",
            el: function (s) { return s.glas[0].V > 0 ? (s.glas[1].V > 0 ? ["glas0", "glas1"] : ["glas0"]) : ["glas1"]; }, boble: "Klik",
            start: function (s) { s.saetArk(s.arkFoer(), null); },
            maal: function (s) { return s.haeldt(); },
            klik: function (s, id) { if (id === "glas0" || id === "glas1") s.haeld(id === "glas0" ? 0 : 1); },
            goer: function (s) { s.haeldAlt(); },
            seIgen: function (s) { s.igen(); },
            hint: ["Glas A og glas B står på hver sin side af det tomme glas.", "Klik på glas A og derefter på glas B.", "Klik på det glas, der har en gul ramme."],
            svarTekst: "Glassene hælder selv." };
    }
    function volFelt(foer) {
        return { type: "felt", spm: "Hvad er volumenet af blandingen?", til: "V", pre: "*V* =", enhed: "mL",
            facit: function (s) { return s.f.V; }, facitTekst: function (s) { return String(s.f.V); }, tol: 0.03,
            start: function (s) { s.saetArk(foer.concat("V?"), "V"); },
            fejl: function (v, s) { return Math.abs(v * 1000 - s.f.V) < 3 ? "Det er volumenet i liter. Skriv det i mL." : ""; },
            forkert: "Aflæs skalaen på blandingsglasset.",
            hint: ["Volumenet aflæses på skalaen på blandingsglasset.", "Se, hvor væskens overflade står.", function (s) { return "Overfladen står ved " + s.f.V + " mL."; }],
            efter: function (s) { s.saetArk(foer.concat("V"), null); },
            slut: function (s) { return "Blandingen fylder " + s.f.V + " mL. Det er " + bet(s.f.V / 1000) + " L."; } };
    }
    function blandFelt(foer) {
        return { type: "felt", spm: function (s) { return "Hvad er den aktuelle koncentration af Cl⁻ i " + (s.opg.vaegte ? "glasset?" : "blandingen?"); }, til: "c", pre: "[Cl⁻] =", enhed: "M",
            facit: function (s) { return s.f.c; }, facitTekst: function (s) { return bet(s.f.c); },
            start: function (s) { s.saetArk(foer.concat("c?"), "c"); },
            fejl: function (v, s) {
                if (s.f.cA && Math.abs(v - s.f.cA - s.f.cB) < 0.004) return "Koncentrationer lægges ikke sammen. Læg stofmængderne sammen.";
                return fejl1000(v, s.f.c);
            },
            forkert: "Tast brøken på arket ind på lommeregneren.",
            hint: ["Tallene står i brøken på arket.", "Læg stofmængderne sammen, og divider med volumenet i liter.", function (s) { return "[Cl⁻] = {" + bet(s.f.n) + " mol|" + bet(s.f.V / 1000) + " L}"; }],
            efter: function (s) { s.saetArk(foer.concat("c"), null); },
            slut: function (s) { return "Der er " + bet(s.f.n) + " mol Cl⁻ i " + bet(s.f.V / 1000) + " L. Derfor er [Cl⁻] = " + bet(s.f.c) + " M."; } };
    }
    /* Stofmængden af Cl⁻ i ét glas */
    function nFelt(i, foer) {
        var g = i ? "B" : "A", id = "n" + g;
        return { type: "felt", spm: "Hvor stor er stofmængden af Cl⁻ i glas " + g + "?", til: id, pre: "*n*(Cl⁻) =", enhed: "mol",
            facit: function (s) { return s.f[id]; }, facitTekst: function (s) { return bet(s.f[id]); },
            start: function (s) { s.saetArk(foer.concat(id + "?"), id); },
            fejl: function (v, s) { return fejl1000(v, s.f[id]); }, forkert: "Gang koncentrationen med volumenet i liter.",
            hint: ["Tallene står på arket.", "Du kan også tælle Cl⁻ på tegningen. Hver ion er 0,010 mol.", function (s) { return "*n* = " + bet(s.f["c" + g]) + " M · " + bet(s.t["V" + g] / 1000) + " L"; }],
            efter: function (s) { s.saetArk(foer.concat(id), null); s.visKugler(i); },
            slut: function (s) { return "Tegningen af glas " + g + " har " + Math.round(s.f[id] / D.KUGLE) + " Cl⁻ på 0,010 mol hver."; } };
    }

    D.BLAND = [
        { id: "lige", navn: "To glas i ét", begreb: true, tal: [{ A: "NaCl", cA: 0.20, VA: 100, B: "KCl", cB: 0.20, VB: 100 }],
          trin: [
              haeldTrin(),
              { type: "valg", spm: "Hvilke ioner er der i blandingen?", fastOrden: true,
                                svar: [{ t: "Kun Cl⁻", forkl: "Der er tre slags kugler i blandingsglasset." },
                       { t: "NaCl og KCl", forkl: "Saltene er opløst. I vandet er der kun ioner." },
                       { t: "Na⁺, K⁺ og Cl⁻", ok: true }],
                hint: ["Se på kuglerne i blandingsglasset.", "Læs formlerne på kuglerne.", "Kuglerne er Na⁺, K⁺ og Cl⁻."],
                slut: "Na⁺ kom fra glas A, K⁺ kom fra glas B, og Cl⁻ kom fra begge glas." },
              { type: "valg", spm: "Hvad er volumenet af blandingen?", til: "V", fastOrden: true,
                start: function (s) { s.saetArk(["V?"], "V"); },
                svar: [{ t: "100 mL", forkl: "100 mL var volumenet i hvert glas før. Aflæs skalaen på blandingsglasset." },
                       { t: "200 mL", ok: true },
                       { t: "250 mL", forkl: "250 mL er den øverste streg. Se, hvor væskens overflade står." }],
                hint: ["Volumenet aflæses på skalaen på blandingsglasset.", "Se, hvor væskens overflade står.", "Overfladen står ved 200 mL."],
                efter: function (s) { s.saetArk(["V"], null); },
                slut: "Blandingen fylder 200 mL. Det er dobbelt så meget som hvert glas før." },
              { type: "valg", spm: "Hvad er den aktuelle koncentration af Cl⁻ i blandingen?", til: "Cl", fastOrden: true,
                start: function (s) { s.saetArk(["V", "Cl?"], "Cl"); },
                svar: [{ t: "0,10 M", forkl: "Der kom Cl⁻ fra begge glas, så der er dobbelt så mange Cl⁻." },
                       { t: "0,20 M", ok: true },
                       { t: "0,40 M", forkl: "Koncentrationer lægges ikke sammen. Der er dobbelt så mange Cl⁻, men også dobbelt så meget væske." }],
                hint: ["Tæl Cl⁻ på tegningen før og efter.", "Før var der to Cl⁻ i 100 mL. Nu er der fire Cl⁻ i 200 mL.", "Der er dobbelt så mange Cl⁻ i dobbelt så meget væske."],
                efter: function (s) { s.saetArk(["V", "Cl"], null); s.lysOp(2, "Cl"); },
                slut: "Der er dobbelt så mange Cl⁻ i dobbelt så meget væske. Derfor er [Cl⁻] den samme." },
              { type: "valg", spm: "Hvad er den aktuelle koncentration af Na⁺ i blandingen?", til: "Na", fastOrden: true,
                start: function (s) { s.saetArk(["V", "Cl", "Na?"], "Na"); },
                svar: [{ t: "0,10 M", ok: true },
                       { t: "0,20 M", forkl: "Na⁺ kom kun fra glas A. De samme Na⁺ er nu i dobbelt så meget væske." },
                       { t: "0,40 M", forkl: "Der er ikke kommet flere Na⁺. Na⁺ kom kun fra glas A." }],
                hint: ["Tæl Na⁺ på tegningen før og efter.", "Før var der to Na⁺ i 100 mL. Nu er der to Na⁺ i 200 mL.", "De samme Na⁺ er nu i dobbelt så meget væske."],
                efter: function (s) { s.saetArk(["V", "Cl", "Na"], null); s.lysOp(2, "Na"); },
                slut: "De samme Na⁺ er i dobbelt så meget væske. Derfor er [Na⁺] halvt så stor." }
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["V", "Cl", "Na"], null); } },

        { id: "nsum", navn: "Læg stofmængderne sammen",
          tal: [{ A: "NaCl", cA: 0.300, VA: 100, B: "KCl", cB: 0.100, VB: 100 }, { A: "NaCl", cA: 0.100, VA: 200, B: "KCl", cB: 0.300, VB: 100 },
                { A: "KCl", cA: 0.300, VA: 100, B: "NaCl", cB: 0.200, VB: 100 }, { A: "KCl", cA: 0.200, VA: 100, B: "NaCl", cB: 0.100, VB: 200 }],
          trin: [
              formelTrin("Hvilken formel giver stofmængden (*n*) af Cl⁻ i glas A?", "nA", F_n,
                  ["Etiketten viser koncentrationen.", "Koncentrationen er antallet af mol i hver liter.", "mol/L ganget med L giver mol."],
                  "Stofmængden er koncentrationen ganget med volumenet.",
                  function (s) { s.saetArk(["nA?"], "nA"); }, function (s) { s.saetArk(["nAF"], "nA"); }),
              nFelt(0, []),
              nFelt(1, ["nA"]),
              haeldTrin(),
              volFelt(["nA", "nB"]),
              blandFelt(["nA", "nB", "V"])
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["nA", "nB", "V", "c"], null); } },

        /* Ekstraopgave og udfordring (R14, R29, T28c): fanen har 9 spoergsmaal uden dem */
        { id: "koef", navn: "Husk antalsforholdet", frivillig: true,
          tal: [{ A: "CaCl2", cA: 0.200, VA: 100, B: "NaCl", cB: 0.100, VB: 200 }, { A: "AlCl3", cA: 0.100, VA: 100, B: "KCl", cB: 0.300, VB: 100 },
                { A: "MgCl2", cA: 0.100, VA: 200, B: "NaCl", cB: 0.300, VB: 100 }, { A: "CaCl2", cA: 0.150, VA: 200, B: "KCl", cB: 0.200, VB: 100 }],
          trin: [
              { type: "felt", spm: "Hvad er den aktuelle koncentration af Cl⁻ i glas A?", til: "cA", pre: "[Cl⁻] =", enhed: "M",
                facit: function (s) { return s.f.cA; }, facitTekst: function (s) { return bet(s.f.cA); },
                start: function (s) { s.saetArk(["cA?"], "cA"); },
                fejl: function (v, s) { return Math.abs(v - s.t.cA) < s.t.cA * 0.011 ? "Det er *c*(" + D.salt(s.t.A).formel + "). Hver " + D.salt(s.t.A).formel + " giver " + s.f.kA + " Cl⁻." : ""; },
                forkert: "Brug antalsforholdet mellem saltet og Cl⁻.",
                hint: ["Etiketten viser den formelle koncentration.", function (s) { return giver(D.salt(s.t.A), "Cl"); }, function (s) { return "[Cl⁻] = " + s.f.kA + " · " + bet(s.t.cA) + " M"; }],
                efter: function (s) { s.saetArk(["cA"], null); },
                slut: function (s) { return giver(D.salt(s.t.A), "Cl") + " Derfor er [Cl⁻] i glas A " + (s.f.kA === 2 ? "dobbelt så" : "tre gange så") + " stor som *c*(" + D.salt(s.t.A).formel + ")."; } },
              nFelt(0, ["cA"]),
              nFelt(1, ["cA", "nA"]),
              haeldTrin(),
              volFelt(["nA", "nB"]),
              blandFelt(["nA", "nB", "V"])
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["nA", "nB", "V", "c"], null); } },

        { id: "salte", navn: "To salte i ét glas", frivillig: true, knap: "Udfordring →", vaegte: true,
          tal: [{ A: "CaCl2", mA: 2.22, B: "AlCl3", mB: 2.67, V: 200 }, { A: "MgCl2", mA: 1.90, B: "KCl", mB: 2.98, V: 200 }, { A: "CaCl2", mA: 1.11, B: "NaCl", mB: 2.34, V: 200 }],
          trin: [
              nSalt(0), nSalt(1), nCl(0), nCl(1),
              { type: "handling", spm: "Hæld begge salte ned i vandet.",
                el: function (s) { return s.glas[0].V > 0 ? (s.glas[1].V > 0 ? ["glas0", "glas1"] : ["glas0"]) : ["glas1"]; }, boble: "Klik",
                start: function (s) { s.saetArk(["cl0", "cl1"], null); },
                maal: function (s) { return s.haeldt(); },
                klik: function (s, id) { if (id === "glas0" || id === "glas1") s.drys(id === "glas0" ? 0 : 1); },
                goer: function (s) { s.haeldAlt(); },
                seIgen: function (s) { s.igen(); },
                hint: ["Saltene ligger på de to vægte.", "Klik på den ene vægt og derefter på den anden.", "Klik på den vægt, der har en gul ramme."],
                svarTekst: "Saltene hældes ned i vandet." },
              blandFelt(["cl0", "cl1", "Vg"])
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["cl0", "cl1", "Vg", "c"], null); } }
    ];

    /* Trinnene i den sidste opgave: stofmængden af hvert salt og af Cl⁻ fra det */
    function nSalt(i) {
        var g = i ? "B" : "A", id = "s" + i;
        return { type: "felt", spm: function (s) { return "Hvor stor er stofmængden af " + D.salt(s.t[g]).formel + " på vægten?"; }, til: id, pre: "*n* =", enhed: "mol",
            facit: function (s) { return s.f["n" + g + "s"]; }, facitTekst: function (s) { return bet(s.f["n" + g + "s"]); },
            start: function (s) { s.saetArk((i ? ["s0"] : []).concat(id + "?"), id); },
            forkert: "Divider massen med molarmassen.",
            hint: ["Massen står på vægten, og molarmassen står på krukken.", "Divider massen med molarmassen.", function (s) { return "*n* = {" + to(s.t["m" + g]) + " g|" + to(D.salt(s.t[g]).Mv) + " g/mol}"; }],
            efter: function (s) { s.saetArk((i ? ["s0"] : []).concat(id), null); },
            slut: function (s) { return "Der er " + bet(s.f["n" + g + "s"]) + " mol " + D.salt(s.t[g]).formel + " på vægten."; } };
    }
    function nCl(i) {
        var g = i ? "B" : "A", id = "cl" + i;
        return { type: "felt", spm: function (s) { return "Hvor stor en stofmængde Cl⁻ giver " + bet(s.f["n" + g + "s"]) + " mol " + D.salt(s.t[g]).formel + "?"; }, til: id, pre: "*n*(Cl⁻) =", enhed: "mol",
            facit: function (s) { return s.f["n" + g]; }, facitTekst: function (s) { return bet(s.f["n" + g]); },
            start: function (s) { s.saetArk((i ? ["s0", "s1", "cl0"] : ["s0", "s1"]).concat(id + "?"), id); },
            fejl: function (v, s) { return s.f["k" + g] > 1 && Math.abs(v - s.f["n" + g + "s"]) < 0.0003 ? "Det er stofmængden af " + D.salt(s.t[g]).formel + ". " + giver(D.salt(s.t[g]), "Cl") : ""; },
            forkert: "Brug antalsforholdet mellem saltet og Cl⁻.",
            hint: [function (s) { return giver(D.salt(s.t[g]), "Cl"); }, "Gang stofmængden af saltet med antallet af Cl⁻ i formlen.", function (s) { return "*n*(Cl⁻) = " + s.f["k" + g] + " · " + bet(s.f["n" + g + "s"]) + " mol"; }],
            efter: function (s) { s.saetArk(i ? ["s0", "s1", "cl0", "cl1"] : ["s0", "s1", "cl0"], null); },
            slut: function (s) { return giver(D.salt(s.t[g]), "Cl") + " Derfor giver " + bet(s.f["n" + g + "s"]) + " mol " + D.salt(s.t[g]).formel + " " + bet(s.f["n" + g]) + " mol Cl⁻."; } };
    }

    NK.Data = D;
}());
