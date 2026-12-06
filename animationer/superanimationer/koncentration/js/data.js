/* =====================================================================
   data.js - stofferne og opgaverne paa de fire faner

   Runde T14 (1. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R25. Alt, en laerer kan have lyst til at rette i, staar her. Felterne
   i et trin er forklaret oeverst i ../faelles/opgavemotor.js.

   Runde T28c (5. dec. 2026): spillet Ram koncentrationen har sin egen
   fane 5 (D.SPIL_OPG, R26), og Fra masse til koncentration er en
   ekstraopgave sidst paa fane 3 (R14).

   Tekst: *c* er kursiv, {n|V} en broek, V_før saenket skrift.
   Ordet er volumen som i Kemibogen C 6.1 (foer: rumfang).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Atommasserne i hundrededele (som sc5.1 og sc5.5) ------------------ */
    D.ATOMMASSE = { H: 101, C: 1201, N: 1401, O: 1600, Na: 2299, S: 3206, Cl: 3545, K: 3910, Ca: 4008, Mn: 5494, Cu: 6355 };

    D.atomer = function (f) {
        var ud = {}, m, re = /([A-Z][a-z]?)(\d*)/g;
        while ((m = re.exec(f)) !== null) {
            if (!m[1]) break;
            ud[m[1]] = (ud[m[1]] || 0) + (m[2] ? parseInt(m[2], 10) : 1);
        }
        return ud;
    };

    /* pulver: farven paa krukken. opl: opløsningens farve (null er farveløs).
       cFuld: koncentrationen, hvor farven er fuld. */
    var S = {
        CuSO4: { navn: "kobber(II)sulfat", pulver: "#3f8fd8", opl: "#1f76c9", cFuld: 1.0 },
        NaCl: { navn: "natriumchlorid", pulver: "#f4f5f7", opl: null, cFuld: 1 },
        KMnO4: { navn: "kaliumpermanganat", pulver: "#4a2150", opl: "#8e1f8e", cFuld: 0.04 }
    };
    Object.keys(S).forEach(function (id) {
        var st = S[id];
        st.id = id;
        st.formel = NK.formel(id);
        st.antal = D.atomer(id);
        st.M = 0;                       /* i hundrededele */
        Object.keys(st.antal).forEach(function (g) { st.M += D.ATOMMASSE[g] * st.antal[g]; });
        st.Mv = st.M / 100;             /* i g/mol */
    });
    D.STOFFER = S;
    D.stof = function (id) { return S[id]; };

    /* Tal som tekst */
    function bet(v, n) { return NK.betydende(v, n || 3); }
    function to(v) { return NK.tal2(v); }
    D.bet = bet;
    D.to = to;

    /* Luppen: ét Cu²⁺ og ét SO₄²⁻ for hver 0,10 M */
    D.PRIK = 0.10;
    /* Glassene paa fane 2: én kugle er 0,05 mol */
    D.KUGLE = 0.05;
    D.SKEFULD = 0.10;                   /* mol pr. skefuld */
    D.TRYK = 100;                       /* mL pr. klik paa en hane */

    /* =====================================================================
       FANE 1: STOF OG VAND (forsøg og begreb)
       ark: de raekker, arket har. start: n i mol og V i mL.
       ===================================================================== */
    function stofKlik(antal) {
        return function (s) { s.auto("krukke", antal); };
    }

    D.KAR = [
        { id: "foerste", navn: "0,10 mol i 0,50 L", start: { n: 0, V: 500 },
          trin: [
              { type: "handling", spm: "Kom en skefuld kobber(II)sulfat i karret.",
                el: "krukke", boble: "Klik",
                start: function (s) { s.saetArk(["n"], "n"); },
                maal: function (s) { return s.n >= 0.0999; },
                goer: stofKlik(1),
                hint: ["Kobber(II)sulfat er det blå stof i krukken.", "Klik på krukken, eller træk skefulden hen over karret.", "Klik på krukken."],
                svarTekst: "Krukken giver en skefuld." },
              { type: "valg", spm: "Hvor stor er stofmængden i karret efter én skefuld?", til: "n", fastOrden: true,
                start: function (s) { s.saetArk(["n"], "n"); },
                svar: [{ t: "0,10 mol", ok: true },
                       { t: "0,50 mol", forkl: "0,50 er volumenet i liter. Skiltet under krukken viser, hvor meget en skefuld er." },
                       { t: "1,00 mol", forkl: "Skiltet under krukken viser, hvor meget en skefuld er." }],
                hint: ["Stofmængden måles i mol.", "Se på skiltet under krukken.", "Skiltet siger, at en skefuld er 0,10 mol."],
                efter: function (s) { s.saetArk(["n"], null); },
                slut: "En skefuld er 0,10 mol. Stofmængden er *n* = 0,10 mol." },
              { type: "valg", spm: "Hvor stort er volumenet af opløsningen i karret?", til: "V", fastOrden: true,
                start: function (s) { s.saetArk(["n", "V"], "V"); },
                svar: [{ t: "0,10 L", forkl: "0,10 er stofmængden i mol. Volumenet aflæses på karrets skala." },
                       { t: "0,40 L", forkl: "Aflæs skalaen ved væskens overflade. Overfladen står højere end 0,4." },
                       { t: "0,50 L", ok: true }],
                hint: ["Volumenet aflæses på skalaen på karret.", "Se, hvor væskens overflade står.", "Overfladen står midt mellem 0,4 og 0,6."],
                efter: function (s) { s.saetArk(["n", "V"], null); },
                slut: "Væskens overflade står ved 0,50 L. Volumenet er *V* = 0,50 L." },
              { type: "valg", indl: "Der er 0,10 mol i en halv liter.", spm: "Hvor mange mol ville der være i en hel liter?", til: "pr", fastOrden: true,
                start: function (s) { s.hel = "spm"; s.saetArk(["n", "V", "pr"], "pr"); },
                svar: [{ t: "0,05 mol", forkl: "En hel liter er mere end en halv liter, så der er også mere stof." },
                       { t: "0,10 mol", forkl: "0,10 mol er i den halve liter. En hel liter er to halve." },
                       { t: "0,20 mol", ok: true }],
                hint: ["En hel liter er to halve liter.", "Der er 0,10 mol i hver halve liter.", "0,10 mol + 0,10 mol"],
                efter: function (s) { s.hel = "ok"; s.saetArk(["n", "V", "pr"], null); },
                slut: "En hel liter er to halve liter, så der ville være 0,20 mol." },
              { type: "valg", spm: "Hvad er koncentrationen, når der er 0,20 mol pr. liter?", til: "c", fastOrden: true,
                start: function (s) { s.hel = "ok"; s.saetArk(["n", "V", "c"], "c"); },
                svar: [{ t: "0,10 M", forkl: "0,10 er stofmængden i karret. Koncentrationen er antallet af mol pr. liter." },
                       { t: "0,20 M", ok: true },
                       { t: "0,50 M", forkl: "0,50 er volumenet i liter. Koncentrationen er antallet af mol pr. liter." }],
                hint: ["Koncentrationen er antallet af mol pr. liter.", "M betyder mol/L.", "0,20 mol/L skrives 0,20 M."],
                efter: function (s) { s.visC = true; s.hel = null; s.saetArk(["n", "V", "c"], null); },
                slut: "M betyder mol pr. liter. Brøken på arket giver det samme." }
          ],
          faerdig: function (s) { s.n = 0.10; s.visC = true; s.saetArk(["n", "V", "c"], null); } },

        { id: "stof", navn: "Mere stof", start: { n: 0.10, V: 500 }, husk: "0,20 M",
          trin: [
              { type: "handling", spm: "Kom en skefuld mere i karret.",
                el: "krukke", boble: "Klik",
                start: function (s) { s.saetArk(["n", "V", "c"], null); },
                maal: function (s) { return s.n >= 0.1999; },
                goer: stofKlik(1),
                hint: ["Stoffet er i krukken.", "Klik på krukken, eller træk skefulden hen over karret.", "Klik på krukken."],
                svarTekst: "Krukken giver en skefuld." },
              { type: "valg", spm: "Hvor stor er stofmængden nu, når der er kommet 0,10 mol mere i?", til: "n", fastOrden: true,
                start: function (s) { s.visC = false; s.saetArk(["n", "V"], "n"); },
                svar: [{ t: "0,10 mol", forkl: "Det var stofmængden før. Nu er der to skefulde i karret." },
                       { t: "0,20 mol", ok: true },
                       { t: "0,50 mol", forkl: "0,50 er volumenet i liter. Læg de to skefulde sammen." }],
                hint: ["Der var 0,10 mol i karret før.", "Der kom 0,10 mol mere i.", "0,10 mol + 0,10 mol"],
                efter: function (s) { s.saetArk(["n", "V"], null); },
                slut: "Stofmængden er dobbelt så stor, og volumenet er det samme." },
              { type: "valg", spm: "Hvad er koncentrationen, når der er 0,20 mol i 0,50 L?", til: "c",
                start: function (s) { s.saetArk(["n", "V", "c"], "c"); },
                svar: [{ t: "0,40 M", ok: true },
                       { t: "0,20 M", forkl: "Det var koncentrationen med én skefuld. Nu er stofmængden dobbelt så stor." },
                       { t: "0,10 M", forkl: "0,10 er 0,20 ganget med 0,50. Koncentrationen er stofmængden divideret med volumenet." }],
                hint: ["Der er 0,20 mol i en halv liter. Hvor meget ville der være i en hel liter?", "Luppen har nu dobbelt så mange ioner.", "*c* = {0,20 mol|0,50 L}"],
                efter: function (s) { s.visC = true; s.saetArk(["n", "V", "c"], null); },
                slut: "Dobbelt så meget stof i det samme volumen giver en dobbelt så stor koncentration." }
          ],
          faerdig: function (s) { s.n = 0.20; s.visC = true; s.saetArk(["n", "V", "c"], null); } },

        { id: "vand", navn: "Mere vand", start: { n: 0.30, V: 500 }, husk: "0,60 M", maalV: 1000,
          trin: [
              { type: "handling", spm: "Hæld vand i karret, til der er 1,00 L.",
                el: "hane", boble: "Klik",
                start: function (s) { s.saetArk(["n", "V", "c"], null); },
                maal: function (s) { return s.V >= 1000; },
                goer: function (s) { s.auto("hane", 5); },
                hint: ["Vandet kommer fra hanen over karret.", "Klik på hanen. Hvert klik giver 0,10 L.", "Klik på hanen, til vandet når den gule linje."],
                svarTekst: "Hanen fylder op til 1,00 L." },
              { type: "valg", spm: "Hvor stor er stofmængden nu, når der kun er kommet vand i?", til: "n", fastOrden: true,
                start: function (s) { s.visC = false; s.saetArk(["n", "V"], "n"); },
                svar: [{ t: "0,15 mol", forkl: "Der er ikke fjernet noget stof. Der er kun kommet vand i." },
                       { t: "0,30 mol", ok: true },
                       { t: "0,60 mol", forkl: "Vand er ikke kobber(II)sulfat. Der er ikke kommet mere stof i." }],
                hint: ["Der kom vand i karret, men ikke mere kobber(II)sulfat.", "Der var 0,30 mol i karret før.", "Stofmængden er den samme som før."],
                efter: function (s) { s.saetArk(["n", "V"], null); },
                slut: "Vandet ændrer ikke stofmængden. Det er kun volumenet, der er større." },
              { type: "valg", spm: "Hvad er koncentrationen, når der er 0,30 mol i 1,00 L?", til: "c",
                start: function (s) { s.saetArk(["n", "V", "c"], "c"); },
                svar: [{ t: "0,30 M", ok: true },
                       { t: "0,60 M", forkl: "Det var koncentrationen før. Nu er stoffet fordelt i dobbelt så meget vand." },
                       { t: "1,20 M", forkl: "Vand gør ikke koncentrationen større. Stoffet er fordelt i mere vand." }],
                hint: ["Koncentrationen er antallet af mol pr. liter. Der er netop én liter.", "Luppen har nu halvt så mange ioner.", "*c* = {0,30 mol|1,00 L}"],
                efter: function (s) { s.visC = true; s.saetArk(["n", "V", "c"], null); },
                slut: "Den samme stofmængde i dobbelt så meget vand halverer koncentrationen." }
          ],
          faerdig: function (s) { s.V = 1000; s.visC = true; s.saetArk(["n", "V", "c"], null); } },

        { id: "tap", navn: "Tap ud", start: { n: 0.30, V: 600 }, husk: "0,50 M", maalV: 300,
          trin: [
              { type: "handling", spm: "Tap opløsning ud, til der er 0,30 L i karret.",
                el: "tap", boble: "Klik",
                start: function (s) { s.saetArk(["n", "V", "c"], null); },
                maal: function (s) { return s.V <= 300; },
                goer: function (s) { s.auto("tap", 3); },
                hint: ["Opløsningen løber ud af den røde hane.", "Klik på den røde hane. Hvert klik tapper 0,10 L.", "Klik på den røde hane, til overfladen når den gule linje."],
                svarTekst: "Hanen tapper ned til 0,30 L." },
              { type: "valg", spm: "Hvor stor er stofmængden nu, når halvdelen af de 0,30 mol er tappet ud?", til: "n", fastOrden: true,
                start: function (s) { s.visC = false; s.saetArk(["n", "V"], "n"); },
                svar: [{ t: "0,15 mol", ok: true },
                       { t: "0,30 mol", forkl: "Der løb både stof og vand ud. Halvdelen af stoffet er væk." },
                       { t: "0,60 mol", forkl: "Der er tappet opløsning ud, så der er mindre stof end før." }],
                hint: ["Halvdelen af opløsningen løb ud.", "Der var 0,30 mol i karret før.", "Halvdelen af 0,30 mol"],
                efter: function (s) { s.saetArk(["n", "V"], null); },
                slut: "Stofmængden er halveret, og volumenet er også halveret." },
              { type: "valg", spm: "Hvad er koncentrationen i karret, når der er 0,15 mol i 0,30 L?", til: "c",
                start: function (s) { s.saetArk(["n", "V", "c"], "c"); },
                svar: [{ t: "0,50 M", ok: true },
                       { t: "0,25 M", forkl: "Halvdelen af stoffet er væk, men halvdelen af vandet er også væk." },
                       { t: "1,00 M", forkl: "Der er ikke kommet mere stof i hver liter. Det er den samme opløsning som før." }],
                hint: ["Det, der løb ud, var den samme opløsning som den, der er tilbage.", "Luppen har lige så mange ioner som før.", "*c* = {0,15 mol|0,30 L}"],
                efter: function (s) { s.visC = true; s.saetArk(["n", "V", "c"], null); },
                slut: "Både stofmængden og volumenet er halveret, så koncentrationen er den samme." }
          ],
          faerdig: function (s) { s.n = 0.15; s.V = 300; s.visC = true; s.saetArk(["n", "V", "c"], null); } },

        { id: "lav", navn: "Lav en opløsning", frivillig: true, start: { n: 0, V: 300 }, bestil: ["0,60 L", "0,50 M"], maalV: 600,
          trin: [
              { type: "valg", spm: "Sedlen siger 0,50 M. Hvor mange mol skal der være i 1,00 L?", til: "pr1", fastOrden: true,
                start: function (s) { s.visC = false; s.hel = "spm"; s.saetArk(["pr1"], "pr1"); },
                svar: [{ t: "0,50 mol", ok: true },
                       { t: "0,60 mol", forkl: "0,60 er volumenet i liter. 0,50 M betyder 0,50 mol pr. liter." },
                       { t: "1,00 mol", forkl: "1,00 er volumenet i liter. 0,50 M betyder 0,50 mol pr. liter." }],
                hint: ["M betyder mol pr. liter.", "0,50 M betyder 0,50 mol i hver liter.", "I 1,00 L er der 0,50 mol."],
                efter: function (s) { s.hel = "ok"; s.saetArk(["pr1"], null); },
                slut: "0,50 M betyder 0,50 mol i hver liter." },
              { type: "valg", spm: "Hvor mange mol skal der så være i 0,60 L?", til: "pr2", fastOrden: true,
                start: function (s) { s.hel = null; s.linje = 600; s.saetArk(["pr1", "pr2"], "pr2"); },
                svar: [{ t: "0,30 mol", ok: true },
                       { t: "0,50 mol", forkl: "0,50 mol er i en hel liter. Der skal kun laves 0,60 L." },
                       { t: "0,60 mol", forkl: "0,60 er volumenet i liter. Gang koncentrationen med volumenet." }],
                hint: ["I en hel liter er der 0,50 mol. 0,60 L er mindre end en liter.", "Gang koncentrationen med volumenet.", "*n* = 0,50 M · 0,60 L"],
                efter: function (s) { s.saetArk(["pr1", "pr2"], null); },
                slut: "Stofmængden er koncentrationen gange volumenet. Der skal 0,30 mol i karret." },
              { type: "valg", spm: "Hvor mange skefulde er 0,30 mol, når en skefuld er 0,10 mol?", til: "krukke", fastOrden: true,
                start: function (s) { s.skefuldSpm = true; s.saetArk(["pr1", "pr2"], null); },
                svar: [{ t: "2 skefulde", forkl: "To skefulde er 0,20 mol. Det er for lidt." },
                       { t: "3 skefulde", ok: true },
                       { t: "5 skefulde", forkl: "Fem skefulde er 0,50 mol. Det er nok til en hel liter." }],
                hint: ["En skefuld er 0,10 mol.", "To skefulde er 0,20 mol.", "0,10 mol + 0,10 mol + 0,10 mol = 0,30 mol"],
                efter: function (s) { s.skefuldSpm = false; s.skefuldMaal = 3; },
                slut: "Tre skefulde er 0,30 mol." },
              { type: "handling", spm: "Kom de tre skefulde i karret.", el: "krukke", boble: "Klik",
                start: function (s) { s.skefuldMaal = 3; },
                maal: function (s) { return s.n >= 0.2999; },
                goer: function (s) { s.auto("krukke", 3 - Math.round(s.n / 0.1)); },
                hint: ["Stoffet er i krukken.", "Klik på krukken tre gange.", "Klik, til tælleren ved krukken viser 3 af 3."],
                svarTekst: "Krukken giver skefuldene." },
              { type: "handling", spm: "Fyld op med vand, til der er 0,60 L.", el: "hane", boble: "Klik",
                start: function (s) { s.skefuldMaal = 3; s.linje = 600; },
                maal: function (s) { return s.V >= 600; },
                goer: function (s) { s.auto("hane", 3); },
                hint: ["Vandet kommer fra hanen.", "Hvert klik giver 0,10 L.", "Klik på hanen, til vandet når den gule linje."],
                svarTekst: "Hanen fylder op til 0,60 L." },
              { type: "valg", spm: "Hvad er koncentrationen, når der er 0,30 mol i 0,60 L?", til: "c",
                start: function (s) { s.visC = false; s.linje = null; s.skefuldMaal = 0; s.saetArk(["n", "V", "c"], "c"); },
                svar: [{ t: "0,50 M", ok: true },
                       { t: "0,18 M", forkl: "0,18 er 0,30 ganget med 0,60. Koncentrationen er stofmængden divideret med volumenet." },
                       { t: "2,00 M", forkl: "Brøken er vendt om. Stofmængden står øverst." }],
                hint: ["Koncentrationen er stofmængden divideret med volumenet.", "Sammenlign med sedlen.", "*c* = {0,30 mol|0,60 L}"],
                efter: function (s) { s.visC = true; s.saetArk(["n", "V", "c"], null); },
                slut: "Opløsningen passer med sedlen." }
          ],
          faerdig: function (s) { s.n = 0.30; s.V = 600; s.visC = true; s.saetArk(["n", "V", "c"], null); } }
    ];

    D.KAR_FRI = {
        pause: "Brug krukken og de to haner. Arket viser stofmængden, volumenet og koncentrationen.",
        alle: "Du har klaret alle 5 opgaver. Nu kan du bruge krukken og de to haner, som du vil."
    };

    /* =====================================================================
       FANE 2: STOFMÆNGDE ELLER KONCENTRATION? (forsøg og begreb)
       glas: V i mL, n i mol. etiket: koncentrationen staar paa glasset.
       kugler: kuglerne ses. lup: luppen ses.
       ===================================================================== */
    function glasSvar(liste) { return liste; }

    D.GLAS = [
        { id: "tal", navn: "Tre tal", glas: [{ navn: "A", V: 600, n: 0.30 }], kugler: true,
          skilte: true,
          trin: [
              { type: "handling", spm: "Træk enhederne hen til de tre tal.",
                el: "enheder", tillad: ["e-mol", "e-L", "e-M"], boble: "Træk", erSvar: true,
                maal: function (s) { return s.enhederFaerdig(); },
                goer: function (s) { s.visEnheder(); },
                hint: ["Stofmængden måles i mol.", "Volumenet måles i liter (L).", "M betyder mol/L. Den enhed hører til koncentrationen."],
                svarTekst: "Enhederne flyver selv på plads.",
                slut: "Stofmængden måles i mol, volumenet i L og koncentrationen i M." },
              { type: "valg", spm: "Hvad skal der stå på etiketten, når den viser koncentrationen?", til: "etiket0", fastOrden: true,
                start: function (s) { s.etiketSpm = 0; },
                svar: [{ t: "0,30 mol", forkl: "0,30 mol er stofmængden i glasset. Koncentrationen har enheden M." },
                       { t: "0,60 L", forkl: "0,60 L er volumenet af opløsningen. Koncentrationen har enheden M." },
                       { t: "0,50 M", ok: true }],
                hint: ["Koncentrationen har enheden M.", "Se på de tre skilte ved glasset.", "Skiltet med koncentrationen viser 0,50 M."],
                efter: function (s) { s.etiketSpm = -1; s.glas[0].etiket = true; },
                slut: "Etiketten på en flaske viser koncentrationen, så man ved, hvor meget stof der er pr. liter." },
              { type: "valg", spm: "Hvad betyder 0,50 M på etiketten?",
                svar: [{ t: "0,50 mol pr. liter", ok: true },
                       { t: "0,50 mol i glasset", forkl: "Der er 0,30 mol i glasset, for glasset har kun 0,60 L." },
                       { t: "0,50 liter", forkl: "M er ikke en enhed for volumen. M betyder mol/L." }],
                hint: ["M er en forkortelse.", "M betyder mol/L.", "mol/L læses mol pr. liter."],
                slut: "I en hel liter ville der være 0,50 mol. Glasset har 0,60 L og derfor 0,30 mol." }
          ],
          faerdig: function (s) { s.visEnheder(true); s.glas[0].etiket = true; } },

        { id: "samme", navn: "Samme stofmængde", glas: [{ navn: "A", V: 500, n: 0.30 }, { navn: "B", V: 1000, n: 0.30 }], kugler: true,
          trin: [
              { type: "valg", spm: "Hvilket glas har den største stofmængde kobber(II)sulfat?", fastOrden: true,
                svar: [{ t: "Glas A", forkl: "Tæl kuglerne. Der er lige mange i A og B." },
                       { t: "Glas B", forkl: "B har mest vand, men ikke flest kugler. Tæl kuglerne." },
                       { t: "Lige meget", ok: true }],
                hint: ["Hver kugle er 0,05 mol.", "Tæl kuglerne i hvert glas.", "Der er seks kugler i begge glas."],
                film: function (s) { s.tael([0, 1]); },
                efter: function (s) { s.visN([0, 1]); },
                slut: "Der er seks kugler i begge glas. Stofmængden er 0,30 mol i A og i B." },
              { type: "valg", spm: "Hvilket glas har den største koncentration?", fastOrden: true,
                start: function (s) { s.visLup([0, 1]); },
                svar: [{ t: "Glas A", ok: true },
                       { t: "Glas B", forkl: "B har dobbelt så meget vand. Den samme stofmængde er fordelt i mere vand." },
                       { t: "Lige stor", forkl: "Stofmængden er ens, men volumenet er forskelligt. Se, hvor tæt ionerne ligger i lupperne." }],
                hint: ["Koncentrationen er stofmængden pr. liter.", "Lupperne viser lige meget væske fra hvert glas.", "Luppen fra A har flest ioner."],
                efter: function (s) { s.visC([0, 1]); },
                slut: "A har 0,60 M, og B har 0,30 M. Den samme stofmængde fylder mindre i A." }
          ],
          faerdig: function (s) { s.visN([0, 1]); s.visLup([0, 1]); s.visC([0, 1]); } },

        { id: "haeld", navn: "Hæld halvdelen over", glas: [{ navn: "A", V: 800, n: 0.40, etiket: true, vn: true }, { navn: "B", V: 0, n: 0 }], kugler: true,
          trin: [
              { type: "handling", spm: "Hæld halvdelen af glas A over i glas B.", el: "glas0", boble: "Klik",
                maal: function (s) { return s.glas[1].V >= 400; },
                goer: function (s) { s.haeld(0, 1, 400); },
                klik: function (s) { s.haeld(0, 1, 400); },
                seIgen: function (s) { s.igen(0, 1, 400); },
                hint: ["Glas A står til venstre.", "Klik på glas A. Det hælder selv.", "Klik på glas A."],
                svarTekst: "Glas A hælder selv." },
              { type: "valg", spm: "Hvad er koncentrationen i glas B?", til: "etiket1",
                start: function (s) { s.visLup([0, 1]); s.etiketSpm = 1; },
                svar: [{ t: "0,50 M", ok: true },
                       { t: "0,25 M", forkl: "Der kom både stof og vand over i B. Det er den samme opløsning som i A." },
                       { t: "1,00 M", forkl: "Der er ikke kommet mere stof i hver liter. Det er den samme opløsning som i A." }],
                hint: ["Det, der løb over, var den samme opløsning som i A.", "Sammenlign lupperne.", "Der er lige mange ioner i de to lupper."],
                efter: function (s) { s.etiketSpm = -1; s.glas[1].etiket = true; },
                slut: "Det er den samme opløsning i begge glas, så koncentrationen er den samme." },
              { type: "valg", spm: "Hvad er stofmængden i glas B?", til: "n1",
                start: function (s) { s.nSpm = 1; },
                svar: [{ t: "0,20 mol", ok: true },
                       { t: "0,40 mol", forkl: "Der var 0,40 mol i A, før du hældte. Kun halvdelen kom over i B." },
                       { t: "0,50 mol", forkl: "0,50 er koncentrationen. Tæl kuglerne i B." }],
                hint: ["Hver kugle er 0,05 mol.", "Tæl kuglerne i glas B.", "Der er fire kugler i glas B."],
                efter: function (s) { s.nSpm = -1; s.visN([0, 1]); },
                slut: "Stofmængden er halveret, men koncentrationen er den samme." }
          ],
          faerdig: function (s) { s.straks(0, 1, 400); s.visLup([0, 1]); s.glas[1].etiket = true; s.visN([0, 1]); } },

        { id: "saml", navn: "To glas i ét", glas: [{ navn: "A", V: 200, n: 0.10, etiket: true, vn: true }, { navn: "B", V: 200, n: 0.10, etiket: true, vn: true }, { navn: "C", V: 0, n: 0 }], kugler: true,
          trin: [
              { type: "handling", spm: "Hæld glas A og glas B over i glas C.",
                el: function (s) { return s.glas[0].V > 0 ? ["glas0", "glas1"] : ["glas1"]; }, boble: "Klik",
                maal: function (s) { return s.glas[2].V >= 400; },
                goer: function (s) { s.haeldAlt(2); },
                klik: function (s, id) { s.haeld(id === "glas0" ? 0 : 1, 2, 200); },
                hint: ["Glas A og B står til venstre.", "Klik på glas A og derefter på glas B.", "Klik på det glas, der har gul ramme."],
                svarTekst: "Glassene hælder selv." },
              { type: "valg", spm: "Hvad er koncentrationen i glas C?", til: "etiket2",
                start: function (s) { s.visLup([2]); s.etiketSpm = 2; },
                svar: [{ t: "0,50 M", ok: true },
                       { t: "1,00 M", forkl: "Koncentrationer lægges ikke sammen. Både stoffet og vandet er fordoblet." },
                       { t: "0,25 M", forkl: "Der er mere vand i C, men også mere stof. Begge dele er fordoblet." }],
                hint: ["Begge glas havde den samme opløsning.", "Der er dobbelt så meget stof og dobbelt så meget vand i C.", "Koncentrationen er den samme som på etiketterne på A og B."],
                efter: function (s) { s.etiketSpm = -1; s.glas[2].etiket = true; },
                slut: "Den samme opløsning fra to glas har stadig den samme koncentration." },
              { type: "valg", spm: "Hvad er stofmængden i glas C?", til: "n2",
                start: function (s) { s.nSpm = 2; },
                svar: [{ t: "0,20 mol", ok: true },
                       { t: "0,10 mol", forkl: "Det er stofmængden fra ét glas. C har fået stoffet fra begge glas." },
                       { t: "0,50 mol", forkl: "0,50 er koncentrationen. Tæl kuglerne i C." }],
                hint: ["Hver kugle er 0,05 mol.", "Tæl kuglerne i glas C.", "Der er fire kugler i glas C."],
                efter: function (s) { s.nSpm = -1; s.visN([2]); },
                slut: "Stofmængderne lægges sammen. Koncentrationerne lægges ikke sammen." }
          ],
          faerdig: function (s) { s.straks(0, 2, 200); s.straks(1, 2, 200); s.visLup([2]); s.glas[2].etiket = true; s.visN([2]); } },

        { id: "tre", navn: "Tre glas", glas: [{ navn: "A", V: 200, n: 0.10, etiket: true }, { navn: "B", V: 1000, n: 0.20, etiket: true }, { navn: "C", V: 100, n: 0.10, etiket: true }], kugler: false,
          trin: [
              { type: "valg", spm: "Hvilket glas har den største koncentration?", fastOrden: true,
                svar: [{ t: "Glas A", forkl: "A har 0,50 M. Sammenlign etiketterne." },
                       { t: "Glas B", forkl: "B har mest væske, men den mindste koncentration. Sammenlign etiketterne." },
                       { t: "Glas C", ok: true }],
                hint: ["Koncentrationen står på etiketten.", "Den største koncentration har flest mol pr. liter.", "Etiketten på C viser 1,00 M."],
                efter: function (s) { s.visLup([0, 1, 2]); },
                slut: "C har 1,00 M. Ionerne ligger tættest i luppen fra C." },
              { type: "valg", spm: "Hvilket glas har den største stofmængde?", fastOrden: true,
                svar: [{ t: "Glas A", forkl: "A har 0,50 M · 0,20 L = 0,10 mol." },
                       { t: "Glas B", ok: true },
                       { t: "Glas C", forkl: "C har kun 0,10 L, så stofmængden er 1,00 M · 0,10 L = 0,10 mol." }],
                hint: ["Stofmængden er koncentration gange volumen.", "Regn stofmængden ud i hvert glas med tallene på glasset.", "*n*(B) = 0,20 M · 1,00 L"],
                efter: function (s) { s.visKugler = 1; s.visN([0, 1, 2]); },
                film: function (s) { s.tael([0, 1, 2]); },
                slut: "B har 0,20 mol, og A og C har 0,10 mol. Den største koncentration er ikke det samme som den største stofmængde." }
          ],
          faerdig: function (s) { s.visLup([0, 1, 2]); s.visKugler = 1; s.visN([0, 1, 2]); } }
    ];
    void glasSvar;

    /* =====================================================================
       FANE 3: REGN PÅ OPLØSNINGER (regning)
       tal: varianter ("Nye tal"). V i mL. s.t er de tal, opgaven har nu.
       linjer: arkets linjer; hver linje er { id, navn, regn(s) } i sim_kolbe.
       ===================================================================== */
    function L(V) { return bet(V / 1000); }
    function mLTekst(V) { return String(V); }
    function fejl1000(v, f) {
        if (Math.abs(v - f * 1000) < f * 15) return "Tallet er 1000 gange for stort. Volumenet skal stå i liter.";
        if (Math.abs(v - f / 1000) < f / 1000 * 0.015) return "Tallet er 1000 gange for lille. Volumenet skal stå i liter.";
        return "";
    }
    function literFejl(v, f) {
        if (Math.abs(v - f * 10) < f * 0.1 || Math.abs(v - f / 10) < f * 0.001) return "Kommaet står forkert. 1000 mL er 1 L.";
        return fejlIgen();
    }
    function fejlIgen() { return "1000 mL er 1 L. Divider med 1000."; }

    /* Trin, der gaar igen: formlen blandt tre og volumenet i liter */
    function formelTrin(spm, til, svar, hint, slut, efter, start) {
        return { type: "valg", spm: spm, til: til, svar: svar, hint: hint, slut: slut, efter: efter, start: start };
    }

    var F_c = [{ t: "*c* = {*n*|*V*}", ok: true },
               { t: "*c* = *n* · *V*", forkl: "Koncentrationen er stofmængden pr. liter. Pr. betyder divideret med." },
               { t: "*c* = {*V*|*n*}", forkl: "Brøken er vendt om. Enheden for koncentration er mol/L, så mol står øverst." }];
    var F_n = [{ t: "*n* = *c* · *V*", ok: true },
               { t: "*n* = {*c*|*V*}", forkl: "Koncentrationen siger, hvor mange mol der er i hver liter. Der skal ganges med antallet af liter." },
               { t: "*n* = {*V*|*c*}", forkl: "Koncentrationen siger, hvor mange mol der er i hver liter. Der skal ganges med antallet af liter." }];
    var F_nm = [{ t: "*n* = {*m*|*M*}", ok: true },
                { t: "*n* = *m* · *M*", forkl: "Molarmassen er massen af 1 mol. Stofmængden er massen divideret med molarmassen." },
                { t: "*n* = {*M*|*m*}", forkl: "Brøken er vendt om. Massen står øverst." }];
    var F_m = [{ t: "*m* = *n* · *M*", ok: true },
               { t: "*m* = {*n*|*M*}", forkl: "Molarmassen er massen af 1 mol. Massen er stofmængden ganget med molarmassen." },
               { t: "*m* = {*M*|*n*}", forkl: "Molarmassen er massen af 1 mol. Massen er stofmængden ganget med molarmassen." }];

    D.KOLBE = [
        { id: "c", navn: "Find koncentrationen", stof: "NaCl", ting: ["kolbe"],
          tal: [{ n: 0.150, V: 500 }, { n: 0.200, V: 250 }, { n: 0.0500, V: 100 }, { n: 0.600, V: 1000 }],
          trin: [
              { type: "valg", spm: function (s) { return "Målekolben er på " + mLTekst(s.t.V) + " mL. Hvor mange liter er det?"; }, til: "V",
                start: function (s) { s.etiket = "spm"; s.saetArk(["nGivet", "V"], "V"); },
                svar: [{ t: function (s) { return L(s.t.V) + " L"; }, ok: true },
                       { t: function (s) { return bet(s.t.V / 100) + " L"; }, forkl: "1000 mL er 1 L. Divider med 1000 og ikke med 100." },
                       { t: function (s) { return bet(s.t.V / 10000) + " L"; }, forkl: "1000 mL er 1 L. Divider med 1000 og ikke med 10 000." }],
                hint: ["1000 mL er 1 L.", "Divider antallet af mL med 1000.", function (s) { return "{" + mLTekst(s.t.V) + "|1000} L"; }],
                efter: function (s) { s.saetArk(["nGivet", "V"], null); },
                slut: "Volumenet skal stå i liter, fordi M betyder mol pr. liter." },
              formelTrin("Hvilken formel giver koncentrationen (*c*) af NaCl?", "c", F_c,
                  ["Koncentrationen er stofmængden pr. liter.", "Enheden er mol/L.", "mol divideres med L."],
                  "Koncentrationen er stofmængden divideret med volumenet.",
                  function (s) { s.saetArk(["nGivet", "V", "c?"], "c"); }, function (s) { s.saetArk(["nGivet", "V", "cF"], "c"); }),
              { type: "valg", spm: "Hvad er koncentrationen af NaCl?", til: "c",
                svar: [{ t: function (s) { return bet(s.f.c) + " M"; }, ok: true },
                       { t: function (s) { return bet(s.t.n * s.t.V / 1000) + " M"; }, forkl: "Du har ganget. Stofmængden skal divideres med volumenet." },
                       { t: function (s) { return bet(s.t.V / 1000 / s.t.n) + " M"; }, forkl: "Brøken er vendt om. Stofmængden står øverst." }],
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "*c* = {" + bet(s.t.n) + " mol|" + L(s.t.V) + " L}"; }],
                efter: function (s) { s.etiket = "c"; s.saetArk(["nGivet", "V", "c"], null); },
                slut: "Etiketten på målekolben viser koncentrationen." }
          ],
          faerdig: function (s) { s.etiket = "c"; s.saetArk(["nGivet", "V", "c"], null); } },

        { id: "n", navn: "Find stofmængden", stof: "NaCl", ting: ["kolbe"],
          tal: [{ c: 0.400, V: 250 }, { c: 0.200, V: 500 }, { c: 0.500, V: 100 }, { c: 0.100, V: 1000 }],
          trin: [
              { type: "felt", spm: function (s) { return "Målekolben er på " + mLTekst(s.t.V) + " mL. Hvor mange liter er det?"; }, til: "V",
                start: function (s) { s.etiket = "c"; s.saetArk(["cGivet", "V"], "V"); },
                pre: "*V* =", enhed: "L", facit: function (s) { return s.t.V / 1000; }, facitTekst: function (s) { return L(s.t.V); },
                fejl: function (v, s) { return literFejl(v, s.t.V / 1000); },
                hint: ["1000 mL er 1 L.", "Divider antallet af mL med 1000.", function (s) { return "{" + mLTekst(s.t.V) + "|1000} L"; }],
                efter: function (s) { s.saetArk(["cGivet", "V"], null); },
                slut: "Volumenet skal stå i liter, fordi M betyder mol pr. liter." },
              formelTrin("Hvilken formel giver stofmængden (*n*) af NaCl i kolben?", "n", F_n,
                  ["Koncentrationen er antallet af mol i hver liter.", "Kolben har kun en del af en liter.", "mol/L ganget med L giver mol."],
                  "Stofmængden er koncentrationen ganget med volumenet.",
                  function (s) { s.saetArk(["cGivet", "V", "n?"], "n"); }, function (s) { s.saetArk(["cGivet", "V", "nF"], "n"); }),
              { type: "felt", spm: "Hvor stor er stofmængden af NaCl i kolben?", til: "n",
                pre: "*n* =", enhed: "mol", facit: function (s) { return s.f.n; }, facitTekst: function (s) { return bet(s.f.n); },
                fejl: function (v, s) { return fejl1000(v, s.f.n); }, forkert: "Gang koncentrationen med volumenet i liter.",
                hint: ["Tallene står på arket.", "Gang koncentrationen med volumenet i liter.", function (s) { return "*n* = " + bet(s.t.c) + " M · " + L(s.t.V) + " L"; }],
                efter: function (s) { s.saetArk(["cGivet", "V", "n"], null); },
                slut: function (s) { return "Der er " + bet(s.f.n) + " mol NaCl i kolben."; } }
          ],
          faerdig: function (s) { s.etiket = "c"; s.saetArk(["cGivet", "V", "n"], null); } },

        { id: "m", navn: "Hvor meget skal afvejes?", stof: "KMnO4", ting: ["krukke", "vaegt", "kolbe"],
          tal: [{ c: 0.0200, V: 250 }, { c: 0.0100, V: 500 }, { c: 0.0500, V: 100 }],
          trin: [
              formelTrin("Hvilken formel giver stofmængden (*n*) af KMnO₄ i kolben?", "n", F_n,
                  ["Etiketten på kolben viser koncentrationen.", "Koncentrationen er antallet af mol i hver liter.", "mol/L ganget med L giver mol."],
                  "Stofmængden er koncentrationen ganget med volumenet.",
                  function (s) { s.saetArk(["n?"], "n"); }, function (s) { s.etiket = "c"; s.tomKolbe = true; s.saetArk(["nF"], "n"); }),
              { type: "felt", spm: "Hvor stor skal stofmængden af KMnO₄ i kolben være?", til: "n",
                pre: "*n* =", enhed: "mol", facit: function (s) { return s.f.n; }, facitTekst: function (s) { return bet(s.f.n); },
                fejl: function (v, s) { return fejl1000(v, s.f.n); }, forkert: "Gang koncentrationen med volumenet i liter.",
                hint: ["Tallene står på arket.", "Gang koncentrationen med volumenet i liter.", function (s) { return "*n* = " + bet(s.t.c) + " M · " + L(s.t.V) + " L"; }],
                efter: function (s) { s.saetArk(["n"], null); },
                slut: function (s) { return "Der skal " + bet(s.f.n) + " mol KMnO₄ i kolben."; } },
              formelTrin("Hvilken formel giver massen (*m*) af KMnO₄, der skal vejes af?", "m", F_m,
                  ["Molarmassen står på krukken.", "Molarmassen er massen af 1 mol.", "mol ganget med g/mol giver g."],
                  "Massen er stofmængden ganget med molarmassen.",
                  function (s) { s.saetArk(["n", "m?"], "m"); }, function (s) { s.saetArk(["n", "mF"], "m"); }),
              { type: "felt", spm: "Hvor mange gram KMnO₄ skal vejes af?", til: "vaegt",
                pre: "*m* =", enhed: "g", facit: function (s) { return s.f.m; }, tol: 0.012, facitTekst: function (s) { return to(s.f.m); },
                forkert: "Gang stofmængden med molarmassen.",
                hint: ["Tallene står på arket.", "Gang stofmængden med molarmassen.", function (s) { return "*m* = " + bet(s.f.n) + " mol · " + to(s.st().Mv) + " g/mol"; }],
                efter: function (s) { s.saetArk(["n", "m"], null); },
                film: function (s) { s.vejAf(); },
                slut: function (s) { return "Vægten viser " + to(s.f.m) + " g KMnO₄."; } }
          ],
          faerdig: function (s) { s.tomKolbe = true; s.etiket = "c"; s.vaegtM = s.f.m; s.saetArk(["n", "m"], null); } },

        { id: "lav", navn: "Lav opløsningen", stof: "KMnO4", ting: ["vaegt", "kolbe", "sproejte"],
          tal: [{ c: 0.0200, V: 250 }],
          trin: [
              { type: "handling", spm: "Hæld stoffet fra vægten ned i målekolben.", el: "vaegt", boble: "Klik",
                start: function (s) { s.tomKolbe = true; s.etiket = null; s.vaegtM = s.f.m; s.saetArk([], null); },
                klik: function (s) { s.haeldPulver(); },
                maal: function (s) { return s.pulver > 0; },
                goer: function (s) { s.haeldPulver(); },
                hint: ["Stoffet ligger på vægten.", "Klik på vægten.", "Klik på vægten. Stoffet hældes i målekolben."],
                svarTekst: "Stoffet hældes i målekolben." },
              { type: "valg", spm: "Hvad skal der ske, før kolben fyldes op til mærket?",
                svar: [{ t: "Stoffet opløses", ok: true },
                       { t: "Kolben varmes op", forkl: "Varme får væsken til at udvide sig, så mærket ikke passer. Tænk på stoffet på bunden." },
                       { t: "Stoffet vejes igen", forkl: "Stoffet er vejet af og kan ikke vejes i kolben. Tænk på stoffet på bunden." }],
                hint: ["Stoffet ligger på bunden af kolben.", "Mærket gælder opløsningens volumen.", "Stoffet skal være i opløsning, før volumenet passer."],
                slut: "Mærket gælder opløsningens volumen. Derfor opløses stoffet i lidt vand først." },
              { type: "handling", spm: "Opløs stoffet i lidt vand.", el: "sproejte", boble: "Klik",
                klik: function (s) { s.vand(0.4); },
                maal: function (s) { return s.fyld >= 0.39; },
                goer: function (s) { s.vand(0.4); },
                hint: ["Vandet er i sprøjteflasken.", "Klik på sprøjteflasken.", "Klik på sprøjteflasken. Den giver lidt vand."],
                svarTekst: "Sprøjteflasken giver lidt vand." },
              { type: "handling", spm: "Fyld op med vand til mærket på halsen.", el: "sproejte", boble: "Klik",
                klik: function (s) { s.vand(1); },
                maal: function (s) { return s.fyld >= 0.999; },
                goer: function (s) { s.vand(1); },
                seIgen: function (s) { s.igenVand(); },
                hint: ["Vandet er i sprøjteflasken.", "Klik på sprøjteflasken.", "Klik på sprøjteflasken. Den fylder op til mærket."],
                svarTekst: "Sprøjteflasken fylder op til mærket." },
              { type: "valg", spm: "Hvad skal der stå på etiketten på målekolben?", til: "etiket", fastOrden: true,
                start: function (s) { s.etiket = "spm"; },
                svar: [{ t: "0,79 g", forkl: "Massen siger ikke, hvor meget stof der er pr. liter." },
                       { t: "0,0200 M", ok: true },
                       { t: "250 mL", forkl: "Volumenet står allerede på kolben. Etiketten viser koncentrationen." }],
                hint: ["Etiketten viser koncentrationen.", "Koncentrationen har enheden M.", "Opløsningen blev regnet ud til 0,0200 M."],
                efter: function (s) { s.etiket = "c"; },
                slut: "Etiketten viser formlen og koncentrationen. Opløsningen er færdig." }
          ],
          faerdig: function (s) { s.straks(); s.etiket = "c"; s.saetArk([], null); } },

        /* Ekstraopgave (R14, T28c): fanen har 12 spoergsmaal uden den */
        { id: "mc", navn: "Fra masse til koncentration", frivillig: true, stof: "NaCl", ting: ["krukke", "vaegt", "kolbe"],
          tal: [{ m: 14.61, V: 250 }, { m: 29.22, V: 500 }, { m: 5.84, V: 100 }],
          trin: [
              formelTrin("Hvilken formel giver stofmængden (*n*) ud fra massen på vægten?", "n", F_nm,
                  ["Massen står på vægten, og molarmassen står på krukken.", "Molarmassen er massen af 1 mol.", "g divideret med g/mol giver mol."],
                  "Stofmængden er massen divideret med molarmassen.",
                  function (s) { s.saetArk(["nm?"], "n"); }, function (s) { s.etiket = "spm"; s.vaegtM = s.t.m; s.saetArk(["nmF"], "n"); }),
              { type: "felt", spm: "Hvor stor er stofmængden af NaCl på vægten?", til: "n",
                pre: "*n* =", enhed: "mol", facit: function (s) { return s.f.n; }, facitTekst: function (s) { return bet(s.f.n); },
                forkert: "Divider massen med molarmassen.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "*n* = {" + to(s.t.m) + " g|" + to(s.st().Mv) + " g/mol}"; }],
                efter: function (s) { s.saetArk(["nm"], null); },
                film: function (s) { s.heldIKolben(); },
                seIgen: function (s) { s.igen(); },
                slut: "Stoffet er hældt i målekolben og opløst, og der er fyldt op til mærket." },
              formelTrin("Hvilken formel giver koncentrationen (*c*) af NaCl i kolben?", "c", F_c,
                  ["Koncentrationen er stofmængden pr. liter.", "Enheden er mol/L.", "mol divideres med L."],
                  "Koncentrationen er stofmængden divideret med volumenet.",
                  function (s) { s.saetArk(["nm", "c?"], "c"); }, function (s) { s.saetArk(["nm", "cF"], "c"); }),
              { type: "felt", spm: "Hvad er koncentrationen af NaCl i kolben?", til: "c",
                pre: "*c* =", enhed: "M", facit: function (s) { return s.f.c; }, facitTekst: function (s) { return bet(s.f.c); },
                fejl: function (v, s) { return fejl1000(v, s.f.c); }, forkert: "Divider stofmængden med volumenet i liter.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "*c* = {" + bet(s.f.n) + " mol|" + L(s.t.V) + " L}"; }],
                efter: function (s) { s.etiket = "c"; s.saetArk(["nm", "c"], null); },
                slut: "Etiketten på målekolben viser koncentrationen." }
          ],
          faerdig: function (s) { s.straks(); s.etiket = "c"; s.saetArk(["nm", "c"], null); } }
    ];

    /* =====================================================================
       FANE 4: FORTYNDING (forsøg og begreb i opgave 1, ellers regning)
       ===================================================================== */
    D.STAM = 1.00;
    var F_ce = [{ t: "*c*_e = {*c*_f · *V*_f|*V*_e}", ok: true },
                { t: "*c*_e = {*c*_f · *V*_e|*V*_f}", forkl: "Volumenet efter er størst og skal stå under brøkstregen, så koncentrationen bliver mindre." },
                { t: "*c*_e = *c*_f · *V*_f · *V*_e", forkl: "Stofmængden *c* · *V* er den samme før og efter. Der skal divideres med volumenet efter." }];
    var F_vf = [{ t: "*V*_f = {*c*_e · *V*_e|*c*_f}", ok: true },
                { t: "*V*_f = {*c*_f · *V*_e|*c*_e}", forkl: "Det giver et større volumen end kolben kan rumme. Koncentrationen i flasken skal stå under brøkstregen." },
                { t: "*V*_f = *c*_e · *V*_e · *c*_f", forkl: "*c*_e · *V*_e er stofmængden. Den skal divideres med koncentrationen i flasken." }];
    var F_ve = [{ t: "*V*_e = {*c*_f · *V*_f|*c*_e}", ok: true },
                { t: "*V*_e = {*c*_e · *V*_f|*c*_f}", forkl: "Det giver et mindre volumen end før. Koncentrationen efter skal stå under brøkstregen." },
                { t: "*V*_e = *c*_f · *V*_f · *c*_e", forkl: "*c*_f · *V*_f er stofmængden. Den skal divideres med koncentrationen efter." }];
    [F_ce, F_vf, F_ve].forEach(function (f) {
        f.forEach(function (s) {
            ["t", "forkl"].forEach(function (k) {
                if (s[k]) s[k] = s[k].replace(/\*([cV])\*_e/g, "$1_efter").replace(/\*([cV])\*_f/g, "$1_før");
            });
        });
    });

    function gange(s) { return String(Math.round(s.t.V2 / s.t.V1 * 10) / 10).replace(".", ","); }
    D.FORTYND = [
        { id: "ti", navn: "Ti gange tyndere", V1: 10, V2: 100,
          trin: [
              { type: "valg", spm: "Hvilken koncentration er ti gange mindre end 1,00 M?", til: "maal", fastOrden: true,
                start: function (s) { s.vis = { flaske: 1, maal: "spm" }; s.saetArk([], null); },
                svar: [{ t: "10,0 M", forkl: "10,0 M er ti gange større end 1,00 M." },
                       { t: "0,900 M", forkl: "0,900 M er kun lidt mindre. Ti gange mindre betyder divideret med ti." },
                       { t: "0,100 M", ok: true }],
                hint: ["Ti gange mindre betyder divideret med ti.", "{1,00 M|10}", "0,100 M"],
                efter: function (s) { s.vis.maal = "ok"; },
                slut: "Opløsningen i målekolben skal være 0,100 M." },
              { type: "valg", spm: "Hvilken målekolbe gør 10 mL fra pipetten ti gange tyndere?", til: "kolbe", fastOrden: true,
                start: function (s) { s.vis = { flaske: 1, maal: "ok", pipette: 1, kolbe: "spm" }; },
                svar: [{ t: "20 mL", forkl: "20 mL er kun dobbelt så meget som 10 mL." },
                       { t: "100 mL", ok: true },
                       { t: "90 mL", forkl: "90 mL er det vand, der skal i. Målekolben skal rumme både de 10 mL og vandet." }],
                hint: ["Volumenet skal være ti gange så stort.", "Ti gange 10 mL", "10 mL · 10 = 100 mL"],
                efter: function (s) { s.vis.kolbe = 1; },
                slut: "Volumenet skal være ti gange så stort, fra 10 mL til 100 mL." },
              { type: "handling",
                spm: function (s) {
                    return s.fase === 0 ? "Sug 10 mL op af flasken med pipetten." : (s.fase === 1 ? "Tøm pipetten i målekolben." : "Fyld op med vand til mærket på halsen.");
                },
                el: function (s) { return s.fase === 0 ? "pipette" : (s.fase === 1 ? "kolbe" : "sproejte"); }, boble: "Klik",
                start: function (s) { s.vis = { flaske: 1, maal: "ok", pipette: 1, kolbe: 1, sproejte: 1 }; },
                klik: function (s) { s.naeste(); },
                maal: function (s) { return s.fase >= 3; },
                goer: function (s) { s.alt(); },
                seIgen: function (s) { s.igen(); },
                hint: ["Det, der skal bruges nu, har en gul ramme.", "Først pipetten, så målekolben og til sidst sprøjteflasken.", "Klik på den ting, der har en gul ramme."],
                svarTekst: "Fortyndingen laves i scenen." },
              { type: "valg", spm: "Hvad er det samme i pipetten før og i målekolben efter?",
                start: function (s) { s.vis = { flaske: 1, maal: "ok", pipette: 1, kolbe: 1, sproejte: 1, genfaerd: 1 }; },
                svar: [{ t: "Stofmængden", ok: true },
                       { t: "Koncentrationen", forkl: "Koncentrationen er blevet ti gange mindre, fra 1,00 M til 0,100 M." },
                       { t: "Volumenet", forkl: "Volumenet er blevet ti gange større, fra 10 mL til 100 mL." }],
                hint: ["Der kom kun vand i målekolben.", "Tæl kuglerne i pipetten og i målekolben.", "Der er lige mange kugler før og efter."],
                efter: function (s) { s.saetArk(["lov"], null); },
                slut: "Der er lige mange kugler før og efter. Stofmængden er den samme." }
          ],
          faerdig: function (s) { s.vis = { flaske: 1, maal: "ok", pipette: 1, kolbe: 1, sproejte: 1 }; s.straks(); s.saetArk(["lov"], null); } },

        { id: "c2", navn: "Koncentrationen efter",
          tal: [{ V1: 25, V2: 100 }, { V1: 10, V2: 250 }, { V1: 50, V2: 250 }],
          trin: [
              formelTrin("Hvilken formel giver koncentrationen efter fortyndingen (c_efter)?", "c", F_ce,
                  ["Stofmængden er den samme før og efter.", "c_før · V_før = c_efter · V_efter", "Divider begge sider med V_efter."],
                  "Koncentrationen efter er stofmængden divideret med volumenet efter.",
                  function (s) { s.saetArk(["lov", "c?"], "c"); },
                  function (s) { s.vis = { flaske: 1, maal: "spm", pipette: 1, kolbe: 1, sproejte: 1, skilte: 1 }; s.saetArk(["lov", "cF"], "c"); }),
              { type: "felt", spm: "Hvad er koncentrationen i målekolben efter fortyndingen?", til: "maal",
                pre: "c_efter =", enhed: "M", facit: function (s) { return s.f.c2; }, facitTekst: function (s) { return bet(s.f.c2); },
                fejl: function (v, s) { return Math.abs(v - s.t.V2 / s.t.V1) < 0.02 ? "Brøken er vendt om. Koncentrationen skal blive mindre." : ""; },
                forkert: "Tast brøken på arket ind på lommeregneren.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "c_efter = {1,00 M · " + s.t.V1 + " mL|" + s.t.V2 + " mL}"; }],
                efter: function (s) { s.vis.maal = "ok"; s.saetArk(["lov", "c"], null); },
                film: function (s) { s.alt(); }, seIgen: function (s) { s.igen(); },
                slut: function (s) { return "Volumenet blev " + gange(s) + " gange så stort, og koncentrationen blev " + gange(s) + " gange så lille."; } }
          ],
          faerdig: function (s) { s.vis = { flaske: 1, maal: "ok", pipette: 1, kolbe: 1, sproejte: 1, skilte: 1 }; s.straks(); s.saetArk(["lov", "c"], null); } },

        { id: "V1", navn: "Hvor meget fra flasken?",
          tal: [{ V2: 250, c2: 0.200 }, { V2: 100, c2: 0.100 }, { V2: 500, c2: 0.0500 }],
          trin: [
              formelTrin("Hvilken formel giver volumenet, der skal tages fra flasken (V_før)?", "c", F_vf,
                  ["Stofmængden er den samme før og efter.", "c_før · V_før = c_efter · V_efter", "Divider begge sider med c_før."],
                  "Volumenet før er stofmængden divideret med koncentrationen i flasken.",
                  function (s) { s.saetArk(["lov", "c?"], "c"); },
                  function (s) { s.vis = { flaske: 1, maal: "ok", pipette: "spm", kolbe: 1, sproejte: 1, skilte: 1 }; s.saetArk(["lov", "cF"], "c"); }),
              { type: "felt", spm: "Hvor mange mL skal pipetten tage fra flasken?", til: "pipette",
                pre: "V_før =", enhed: "mL", facit: function (s) { return s.f.V1; }, facitTekst: function (s) { return bet(s.f.V1); },
                fejl: function (v, s) { return Math.abs(v - s.f.V1 / 1000) < s.f.V1 / 1e5 ? "Det er svaret i liter. Skriv det i mL." : ""; },
                forkert: "Tast brøken på arket ind på lommeregneren.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "V_før = {" + bet(s.t.c2) + " M · " + s.t.V2 + " mL|1,00 M}"; }],
                efter: function (s) { s.vis.pipette = 1; s.saetArk(["lov", "c"], null); },
                film: function (s) { s.alt(); }, seIgen: function (s) { s.igen(); },
                slut: function (s) { return "Pipetten tager " + Math.round(s.f.V1) + " mL fra flasken, og kolben fyldes op til " + s.t.V2 + " mL."; } }
          ],
          faerdig: function (s) { s.vis = { flaske: 1, maal: "ok", pipette: 1, kolbe: 1, sproejte: 1, skilte: 1 }; s.straks(); s.saetArk(["lov", "c"], null); } },

        { id: "vand", navn: "Hvor meget vand?", glas: true,
          tal: [{ V1: 100, c1: 0.500, c2: 0.200 }, { V1: 100, c1: 0.400, c2: 0.100 }, { V1: 50, c1: 0.600, c2: 0.100 }],
          trin: [
              formelTrin("Hvilken formel giver volumenet efter fortyndingen (V_efter)?", "c", F_ve,
                  ["Stofmængden er den samme før og efter.", "c_før · V_før = c_efter · V_efter", "Divider begge sider med c_efter."],
                  "Volumenet efter er stofmængden divideret med koncentrationen efter.",
                  function (s) { s.saetArk(["lov", "c?"], "c"); },
                  function (s) { s.vis = { glas: 1, sproejte: 1, maal: "ok", skilte: 1 }; s.saetArk(["lov", "cF"], "c"); }),
              { type: "felt", spm: "Hvor stort skal volumenet i bægerglasset være efter fortyndingen?", til: "c",
                pre: "V_efter =", enhed: "mL", facit: function (s) { return s.f.V2; }, facitTekst: function (s) { return bet(s.f.V2); },
                forkert: "Tast brøken på arket ind på lommeregneren.",
                hint: ["Tallene står i brøken på arket.", "Tast brøken ind på lommeregneren.", function (s) { return "V_efter = {" + bet(s.t.c1) + " M · " + s.t.V1 + " mL|" + bet(s.t.c2) + " M}"; }],
                efter: function (s) { s.vis.linje = 1; s.saetArk(["lov", "c"], null); },
                slut: function (s) { return "Den gule linje på glasset viser " + bet(s.f.V2) + " mL."; } },
              { type: "felt", spm: "Hvor mange mL vand skal der hældes i bægerglasset?", til: "vand",
                pre: "V_vand =", enhed: "mL", facit: function (s) { return s.f.vand; }, facitTekst: function (s) { return bet(s.f.vand); },
                start: function (s) { s.saetArk(["lov", "c", "vand?"], "vand"); },
                fejl: function (v, s) { return Math.abs(v - s.f.V2) < 1 ? "Det er volumenet efter. Der er allerede " + s.t.V1 + " mL i glasset." : ""; },
                forkert: "Vandet er forskellen mellem volumenet efter og volumenet før.",
                hint: ["Der er allerede opløsning i glasset.", "Vandet er det, der mangler op til den gule linje.", function (s) { return "V_vand = " + bet(s.f.V2) + " mL − " + s.t.V1 + " mL"; }],
                efter: function (s) { s.saetArk(["lov", "c", "vand"], null); },
                film: function (s) { s.alt(); }, seIgen: function (s) { s.igen(); },
                slut: function (s) { return "Der kom " + bet(s.f.vand) + " mL vand i, og koncentrationen er nu " + bet(s.t.c2) + " M."; } }
          ],
          faerdig: function (s) { s.vis = { glas: 1, sproejte: 1, maal: "ok", skilte: 1, linje: 1 }; s.straks(); s.saetArk(["lov", "c", "vand"], null); } }
    ];


    /* Fane 5: highscoren Ram koncentrationen paa sin egen fane (R26, T28c) */
    D.SPIL_OPG = [
        { id: "spil", navn: "Ram koncentrationen", V1: 10, V2: 100,
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "sc6.1", titel: "Ram koncentrationen på tid", runder: 10, bonusTid: 14,
                        regel: "Du får ti koncentrationer. Klik på en pipette og en målekolbe, så fortyndingen rammer målet. Jo hurtigere du er, jo flere point får du.",
                        tillad: ["sp0", "sp1", "sp2", "sk0", "sk1", "sk2"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function (s) { return "Lav " + bet(s.spil.maal) + " M"; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];

    NK.Data = D;
}());
