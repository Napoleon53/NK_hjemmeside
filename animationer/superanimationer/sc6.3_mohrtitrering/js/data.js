/* =====================================================================
   data.js - tallene og alle opgaver paa de tre faner

   Runde T18 (2. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R26. Alt, en laerer kan have lyst til at rette i, staar her. Felterne
   i et trin er forklaret oeverst i ../faelles/opgavemotor.js.

   Ordene er Kemibogens (C 6.3): burette, indikator, omslag,
   ækvivalenspunkt og forbrug, sølv(I)nitrat og sølv(I)chlorid. Tallene i
   eksemplet med chips er bogens (2,00 g chips, 0,0500 M, 9,60 mL, 1,40 %).
   Sammenhængen mellem Ag⁺ og Cl⁻ er et antalsforhold (1 : 1).

   Tekst: *n* er kursiv, {a|b} en broek.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    D.M_NACL = 58.44;
    D.C = 0.0500;                       /* sølv(I)nitrat i buretten, mol/L */
    D.DRAABE = 0.05;                    /* mL */

    D.IONER = { Ag: { t: "Ag⁺" }, Na: { t: "Na⁺" }, Cl: { t: "Cl⁻" }, Cr: { t: "CrO₄²⁻" }, NO3: { t: "NO₃⁻" } };
    D.ion = function (id) { return D.IONER[id]; };

    function bet(v, n) { return NK.betydende(v, n || 3); }
    function to(v) { return NK.tal2(v); }
    D.bet = bet;
    D.to = to;
    /* Tallet, som det staar paa arket (tre betydende cifre) */
    function r3(v) { return parseFloat(bet(v).replace(",", ".")); }
    D.r3 = r3;
    D.r4 = function (v) { return parseFloat(bet(v, 4).replace(",", ".")); };

    /* ----- Indikatoren: farverne i ord ----------------------------------------------- */
    D.dcf = function () { return (NK.indikator || "dcf") !== "chromat"; };
    D.farve = function () { return D.dcf() ? "lyserød" : "rødbrun"; };
    D.farveE = function () { return D.dcf() ? "lyserøde" : "rødbrune"; };
    D.startFarve = function () { return D.dcf() ? "gulgrøn" : "gul"; };

    /* Ækvivalenspunktet ligger 0,02 mL under omslaget, saa omslaget kommer ved en hel dråbe */
    D.Ve = function (Vomslag) { return Vomslag - 0.02; };

    /* =====================================================================
       FANE 1: TITRERINGEN (forsøg og begreb, fuldt stilladseret)
       2,00 g chips med 6 Cl⁻ paa tegningen. Omslaget kommer ved 9,60 mL.
       V0: hvor langt titreringen er naaet, naar opgaven aabnes.
       ===================================================================== */
    D.TIT = { N: 6, Ve: 9.58, prove: "2,00 g chips i vand" };
    function portionV(k) { return Math.floor(k * D.TIT.Ve / D.TIT.N / D.DRAABE + 1e-6) * D.DRAABE; }
    D.portionV = portionV;

    function haneKlik(spm, n, hint) {
        return { type: "handling", spm: spm, el: "hane", boble: "Klik",
            maal: function (s) { return s.k.klodsAntal() >= n; },
            goer: function (s) { s.klik("hane"); },
            seIgen: function (s) { s.seIgen(); },
            hint: hint, svarTekst: "Hanen åbner, og der løber lidt sølv(I)nitrat ned." };
    }

    D.TIT_OPG = [
        { id: "moede", navn: "Sølv møder chlorid", V0: 0,
          trin: [
              haneKlik("Klik på hanen på buretten.", 1, ["Buretten er det lange glasrør over kolben. Den indeholder sølv(I)nitrat.", "Hanen sidder forneden på buretten og har en gul ramme.", "Klik på hanen."]),
              { type: "valg", spm: "Hvilket stof dannede Ag⁺ og Cl⁻?", til: "reak",
                start: function (s) { s.lysNy = true; },
                svar: [{ t: "Sølv(I)chlorid, AgCl", ok: true },
                       { t: "Sølv(I)nitrat, AgNO₃", forkl: "Nitrationerne fra buretten reagerer ikke. Derfor er de ikke tegnet. Læs på klodsen på bunden." },
                       { t: "Natriumchlorid, NaCl", forkl: "Natriumionerne fra chipsene reagerer ikke. Derfor er de ikke tegnet. Læs på klodsen på bunden." }],
                hint: ["Se på bunden af kolben.", "Der står en formel på den hvide klods.", "Ag⁺ og Cl⁻ danner AgCl."],
                efter: function (s) { s.lysNy = false; s.saetArk(["reak"]); },
                slut: "Ag⁺ og Cl⁻ danner sølv(I)chlorid, AgCl. Det er tungtopløseligt og ses som et hvidt bundfald." },
              haneKlik("Klik på hanen igen.", 2, ["Hanen sidder forneden på buretten.", "Der løber lidt mere sølv(I)nitrat ned, når du klikker.", "Klik på hanen."]),
              { type: "valg", spm: "Tæl de frie Cl⁻ i kolben. Hvor mange er der?", til: "forhold", fastOrden: true,
                start: function (s) { s.lysKolbe = true; s.saetArk(["reak"]); },
                svar: [{ t: "2 Cl⁻", forkl: "Der er kommet 2 Ag⁺ ned. Tæl de blå Cl⁻, der stadig svømmer frit." },
                       { t: "4 Cl⁻", ok: true },
                       { t: "6 Cl⁻", forkl: "Der var 6 Cl⁻ fra starten. To af dem sidder nu i AgCl på bunden." }],
                hint: ["Cl⁻ er de blå kugler.", "Tæl ikke de Cl⁻, der sidder i klodserne på bunden.", "Der svømmer 4 blå kugler med Cl⁻."],
                efter: function (s) { s.lysKolbe = false; s.saetArk(["reak", "forhold"]); },
                slut: "Hver Ag⁺ fælder én Cl⁻. Antalsforholdet mellem Ag⁺ og Cl⁻ er 1 : 1." }
          ],
          faerdig: function (s) { s.k.hop(portionV(2)); s.saetArk(["reak", "forhold"]); } },

        { id: "omslag", navn: "Omslaget", V0: portionV(2),
          trin: [
              { type: "handling", spm: "Klik på hanen, til der ikke er flere Cl⁻ i kolben.", el: "hane", boble: "Klik",
                start: function (s) { s.saetArk(["reak", "forhold"]); },
                maal: function (s) { return s.k.frieCl() === 0 && s.k.klodsAntal() >= D.TIT.N; },
                goer: function (s) { s.restPortioner(); },
                hint: ["Hver gang du klikker, løber der lidt sølv(I)nitrat ned.", "Hver Ag⁺ fælder én Cl⁻.", "Klik på hanen, til den sidste Cl⁻ er blevet til AgCl."],
                svarTekst: "Hanen åbner, til den sidste Cl⁻ er fældet." },
              { type: "handling", spm: "Kom én dråbe mere i.", el: "draabe", boble: "Klik",
                start: function (s) { s.draabeKnap = true; },
                maal: function (s) { return s.k.omslag; },
                goer: function (s) { s.klik("draabe"); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Brug den lille knap ved hanen.", "Knappen giver én dråbe ad gangen.", "Klik på knappen 1 dråbe."],
                svarTekst: "Der kommer én dråbe ned." },
              { type: "valg", spm: function () { return "Hvorfor blev kolben " + D.farve() + " nu?"; },
                svar: [{ t: "Der var ingen Cl⁻ tilbage", ok: true },
                       { t: function () { return "Dråben var " + D.farve(); }, forkl: function () { return "Sølv(I)nitrat er farveløst. De første dråber gjorde ikke kolben " + D.farve() + "."; } },
                       { t: "Der kom indikator i", forkl: "Buretten indeholder kun sølv(I)nitrat. Indikatoren var i kolben fra starten." }],
                hint: ["Se, hvad der var i den sidste dråbe.", "Dråben indeholdt Ag⁺ ligesom de andre.", "Den sidste Ag⁺ havde ingen Cl⁻ at reagere med."],
                efter: function (s) { s.saetArk(["reak", "forhold", "omslag"]); },
                slut: function () {
                    return D.dcf() ? "Ag⁺ var i overskud. Så sætter indikatoren sig på bundfaldet, som bliver lyserødt. Farveskiftet hedder omslaget." :
                        "Ag⁺ var i overskud. Så fælder Ag⁺ chromat som rødbrunt sølv(I)chromat, Ag₂CrO₄. Farveskiftet hedder omslaget.";
                } },
              { type: "valg", spm: "Hvornår skal hanen lukkes?",
                svar: [{ t: "Når farven bliver", ok: true },
                       { t: function () { return "Ved første " + D.farveE() + " sky"; }, forkl: "En sky, der forsvinder igen, betyder, at der stadig er Cl⁻ i kolben." },
                       { t: "Når buretten er tom", forkl: "Så er der kommet alt for meget sølv(I)nitrat i. Forbruget bliver alt for stort." }],
                hint: ["Tænk på skyerne, der kom ved de sidste Ag⁺.", "Skyerne forsvandt igen, fordi der stadig var Cl⁻.", "Hanen lukkes ved den første farve, der bliver."],
                slut: function () { return "Hanen lukkes, når farven bliver i hele kolben. Så er omslaget nået."; } }
          ],
          faerdig: function (s) { s.k.hop(9.60); s.draabeKnap = true; s.saetArk(["reak", "forhold", "omslag"]); } },

        { id: "forbrug", navn: "Forbruget", V0: 9.60,
          trin: [
              { type: "valg", spm: "Aflæs buretten i luppen. Hvad viser den?", til: "V", fastOrden: true,
                start: function (s) { s.lup = true; s.lupLys = true; s.saetArk(["reak", "forhold", "omslag", "V?"]); },
                svar: [{ t: "9,55 mL", forkl: "Aflæs ved bunden af den buede overflade." },
                       { t: "9,60 mL", ok: true },
                       { t: "10,40 mL", forkl: "Tallene bliver større nedad på en burette. Overfladen står over 10." }],
                hint: ["Tallene på en burette bliver større nedad.", "Hver lille streg er 0,1 mL. Aflæs ved bunden af den buede overflade.", "Overfladen står 6 små streger under 9."],
                efter: function (s) { s.lupLys = false; s.saetArk(["reak", "forhold", "omslag", "V"]); },
                slut: "Buretten viser 9,60 mL." },
              { type: "valg", spm: "Forbruget er 9,60 mL. Hvad er det volumenet af?",
                svar: [{ t: "Sølv(I)nitrat, der løb ud", ok: true },
                       { t: "Sølv(I)nitrat i buretten", forkl: "Buretten indeholder stadig sølv(I)nitrat. Forbruget er det, der er løbet ud af den." },
                       { t: "Væsken i kolben", forkl: "Kolben indeholder også chips og vand. Forbruget er kun det, der er løbet ud af buretten." }],
                hint: ["Buretten stod på 0,00 mL, før der blev titreret.", "Forbruget er forskellen på før og efter.", "Forbruget er det volumen, der er løbet ud af buretten."],
                slut: "Forbruget er det volumen sølv(I)nitrat, der er løbet ned i kolben." }
          ],
          faerdig: function (s) { s.k.hop(9.60); s.lup = true; s.saetArk(["reak", "forhold", "omslag", "V"]); } },

        { id: "aekv", navn: "Ækvivalenspunktet", V0: 9.60,
          trin: [
              { type: "valg", spm: "Hvor mange Ag⁺ skulle der til for at fælde de 6 Cl⁻?", fastOrden: true,
                start: function (s) { s.lysKolbe = true; s.saetArk(["reak", "forhold", "omslag", "V"]); },
                svar: [{ t: "3 Ag⁺", forkl: "Hver Ag⁺ fælder kun én Cl⁻. Tæl AgCl på bunden." },
                       { t: "6 Ag⁺", ok: true },
                       { t: "12 Ag⁺", forkl: "Én Ag⁺ og én Cl⁻ danner én AgCl. Tæl AgCl på bunden." }],
                hint: ["Hver AgCl på bunden er én Ag⁺ og én Cl⁻.", "Tæl klodserne med AgCl.", "Der er 6 klodser med AgCl."],
                efter: function (s) { s.lysKolbe = false; },
                slut: "Der skulle 6 Ag⁺ til. Punktet, hvor alle Cl⁻ netop er fældet, hedder ækvivalenspunktet." },
              { type: "valg", spm: "Hvad gælder ved ækvivalenspunktet?", til: "ae",
                start: function (s) { s.saetArk(["reak", "forhold", "omslag", "V", "ae?"]); },
                svar: [{ t: "*n*(Ag⁺) = *n*(Cl⁻)", ok: true },
                       { t: "*c*(Ag⁺) = *c*(Cl⁻)", forkl: "Opløsningerne har ikke samme koncentration. Det er antallet af ioner, der er det samme." },
                       { t: "*V*(AgNO₃) = *V*(prøve)", forkl: "Der er ikke løbet lige så meget ud, som der er i kolben. Det er antallet af ioner, der er det samme." }],
                hint: ["Tænk på antallet af Ag⁺ og Cl⁻.", "Stofmængden *n* er et mål for antallet.", "Der er tilsat lige så mange Ag⁺, som der var Cl⁻."],
                efter: function (s) { s.saetArk(["reak", "forhold", "omslag", "V", "ae"]); },
                slut: "Der er tilsat lige så mange Ag⁺, som der var Cl⁻. Derfor er stofmængderne ens." },
              { type: "valg", spm: "Hvad ville forbruget være med 4,00 g chips?", til: "dob", fastOrden: true,
                start: function (s) { s.saetArk(["V", "ae", "dob?"]); },
                svar: [{ t: "4,80 mL", forkl: "Flere Cl⁻ kræver flere Ag⁺ og dermed mere sølv(I)nitrat." },
                       { t: "9,60 mL", forkl: "4,00 g chips indeholder dobbelt så meget salt. Så er der dobbelt så mange Cl⁻ at fælde." },
                       { t: "19,20 mL", ok: true }],
                hint: ["4,00 g er dobbelt så meget som 2,00 g.", "Dobbelt så meget chips giver dobbelt så mange Cl⁻.", "Regn 2 · 9,60 mL."],
                efter: function (s) { s.saetArk(["V", "ae", "dob"]); },
                slut: "Dobbelt så mange Cl⁻ kræver dobbelt så meget sølv(I)nitrat. Derfor viser forbruget, hvor meget salt prøven indeholder." }
          ],
          faerdig: function (s) { s.k.hop(9.60); s.saetArk(["V", "ae", "dob"]); } }
    ];

    D.TIT_FRI = {
        pause: "Titrer selv. Hanen giver lidt ad gangen, og knappen 1 dråbe giver én dråbe. Start forfra giver en ny prøve.",
        alle: "Du har klaret alle 4 opgaver. Titrer selv en ny prøve. Hanen giver lidt ad gangen, og knappen 1 dråbe giver én dråbe."
    };

    /* =====================================================================
       FANE 2: BEREGNINGEN (regning)
       Bogens fire trin: forbruget, n(AgNO₃), n(NaCl), m(NaCl), m%(NaCl).
       tal: varianter (Nye tal). s.t er opgavens tal, s.f facit (sim_ber.js).
       Arkets linjer: "n1?" er linjen med "?", "n1F" linjen uden formel.
       ===================================================================== */
    D.PROVER = {
        chips: { navn: "chips", ental: "chipsene" },
        havvand: { navn: "havvand", ental: "havvandet" },
        oeje: { navn: "øjenskyllevand", ental: "øjenskyllevandet" }
    };
    function prove(s) { return D.PROVER[s.t.prove]; }

    function naer(v, x, tol) { return Math.abs(v - x) <= Math.abs(x) * (tol || 0.012) + 1e-12; }

    /* Typiske fejl i hvert trin */
    function fejlN1(v, s) {
        if (naer(v, s.f.n1 * 1000)) return "Tallet er 1000 gange for stort. Volumenet skal stå i liter. " + to(s.f.V) + " mL er " + bet(s.f.V / 1000) + " L.";
        if (naer(v, s.f.n1 / 1000)) return "Tallet er 1000 gange for lille. Regn volumenet om til liter ved at dividere med 1000.";
        if (naer(v, D.C / (s.f.V / 1000)) || naer(v, D.C / s.f.V)) return "Du har divideret. Stofmængden er *c* · *V*.";
        return "";
    }
    function fejlN2(v, s) {
        if (naer(v, s.f.n1 * 2)) return "Antalsforholdet er 1 : 1. Hver Ag⁺ fælder én Cl⁻.";
        if (naer(v, s.f.n1 / 2)) return "Antalsforholdet er 1 : 1. Hver Ag⁺ fælder én Cl⁻.";
        if (naer(v, s.f.n1 * 1000)) return "Tallet er 1000 gange for stort. Brug stofmængden af sølv(I)nitrat fra linje 1.";
        return "";
    }
    function fejlM3(v, s) {
        var n = s.f.n2;
        if (naer(v, n / D.M_NACL)) return "Du har divideret med molarmassen. Massen er *n* · *M*.";
        if (naer(v, n * 35.45)) return "Du har brugt molarmassen af Cl. Brug *M*(NaCl) = 58,44 g/mol.";
        if (naer(v, n * 169.87)) return "Du har brugt molarmassen af sølv(I)nitrat. Det er massen af NaCl, der skal findes.";
        if (naer(v, n * 143.32)) return "Du har brugt molarmassen af sølv(I)chlorid. Brug *M*(NaCl) = 58,44 g/mol.";
        if (naer(v, n * D.M_NACL * 1000)) return "Tallet er 1000 gange for stort. Brug stofmængden i mol.";
        return "";
    }
    function fejlP4(v, s) {
        var m = s.f.m3r, mp = s.t.m;
        if (naer(v, m / mp, 0.02)) return "Husk at gange med 100 %.";
        if (naer(v, mp / m * 100, 0.02) || naer(v, mp / m, 0.02)) return "Brøken er vendt om. Massen af NaCl står øverst.";
        if (naer(v, m * 100, 0.02)) return "Husk at dividere med prøvens masse på " + to(mp) + " g.";
        return "";
    }

    function formelN1(arkFoer) {
        return { type: "valg", spm: "Hvilken formel giver stofmængden af sølv(I)nitrat?", til: "n1",
            start: function (s) { s.saetArk(arkFoer.concat("n1F"), 1); },
            svar: [{ t: "*n* = *c* · *V*", ok: true },
                   { t: "*n* = {*c*|*V*}", forkl: "Koncentrationen er mol pr. liter. Stofmængden er koncentrationen ganget med volumenet." },
                   { t: "*n* = {*m*|*M*}", forkl: "Massen af sølv(I)nitrat kendes ikke. Koncentrationen og volumenet kendes." }],
            hint: ["Du kender koncentrationen og volumenet af sølv(I)nitrat.", "Koncentrationen er stofmængde pr. liter.", "*n* = *c* · *V*"],
            efter: function (s) { s.saetArk(arkFoer.concat("n1?"), 1); },
            slut: "Stofmængden er koncentrationen ganget med volumenet. Volumenet skal stå i liter." };
    }
    function feltN1(arkFoer) {
        return { type: "felt", spm: "Hvad er stofmængden af sølv(I)nitrat?", til: "n1",
            pre: "*n*(AgNO₃) =", enhed: "mol", facit: function (s) { return s.f.n1; }, facitTekst: function (s) { return bet(s.f.n1); },
            start: function (s) { s.saetArk(arkFoer.concat("n1?"), 1); },
            fejl: fejlN1, forkert: "Gang koncentrationen med volumenet i liter.",
            hint: [function (s) { return "Regn forbruget om til liter. " + to(s.f.V) + " mL er " + bet(s.f.V / 1000) + " L."; },
                   "Gang koncentrationen med volumenet i liter.",
                   function (s) { return "0,0500 M · " + bet(s.f.V / 1000) + " L"; }],
            efter: function (s) { s.saetArk(arkFoer.concat("n1"), 1); },
            slut: function (s) { return "Der er brugt " + bet(s.f.n1) + " mol sølv(I)nitrat."; } };
    }
    function feltN2(arkFoer) {
        return { type: "felt", spm: "Hvad er stofmængden af NaCl i prøven?", til: "n2",
            pre: "*n*(NaCl) =", enhed: "mol", facit: function (s) { return s.f.n2; }, facitTekst: function (s) { return bet(s.f.n2); },
            start: function (s) { s.saetArk(arkFoer.concat("n2?"), 2); },
            fejl: fejlN2, forkert: "Brug antalsforholdet 1 : 1 og stofmængden fra linje 1.",
            hint: ["Hver Ag⁺ fælder én Cl⁻.", "Antalsforholdet mellem AgNO₃ og NaCl er 1 : 1.", "*n*(NaCl) = *n*(AgNO₃)"],
            efter: function (s) { s.saetArk(arkFoer.concat("n2"), 2); },
            slut: "Antalsforholdet er 1 : 1. Der er lige så mange mol NaCl, som der er brugt AgNO₃." };
    }
    function valgN2(arkFoer) {
        return { type: "valg", spm: "Hvad er stofmængden af NaCl i prøven?", til: "n2",
            start: function (s) { s.saetArk(arkFoer.concat("n2?"), 2); },
            svar: [{ t: function (s) { return bet(s.f.n1) + " mol"; }, ok: true },
                   { t: function (s) { return bet(2 * s.f.n1) + " mol"; }, forkl: "Hver Ag⁺ fælder én Cl⁻. Antalsforholdet er 1 : 1." },
                   { t: function (s) { return bet(s.f.V / 1000) + " mol"; }, forkl: function (s) { return bet(s.f.V / 1000) + " er forbruget i liter. Stofmængden af NaCl er lige så stor som stofmængden af sølv(I)nitrat."; } }],
            hint: ["Hver Ag⁺ fælder én Cl⁻.", "Antalsforholdet mellem AgNO₃ og NaCl er 1 : 1.", "*n*(NaCl) = *n*(AgNO₃)"],
            efter: function (s) { s.saetArk(arkFoer.concat("n2"), 2); },
            slut: "Antalsforholdet er 1 : 1. Der er lige så mange mol NaCl, som der er brugt AgNO₃." };
    }
    function feltM3(arkFoer) {
        return { type: "felt", spm: "Hvad er massen af NaCl i prøven?", til: "m3",
            pre: "*m*(NaCl) =", enhed: "g", facit: function (s) { return s.f.m3; }, facitTekst: function (s) { return bet(s.f.m3, 4); },
            start: function (s) { s.saetArk(arkFoer.concat("m3?"), 3); },
            fejl: fejlM3, forkert: "Gang stofmængden med molarmassen af NaCl.",
            hint: ["Massen er stofmængden gange molarmassen.", "*M*(NaCl) = 58,44 g/mol", function (s) { return bet(s.f.n2) + " mol · 58,44 g/mol"; }],
            efter: function (s) { s.saetArk(arkFoer.concat("m3"), 3); },
            slut: function (s) { return "Prøven indeholder " + bet(s.f.m3, 4) + " g NaCl."; } };
    }
    function feltP4(arkFoer) {
        return { type: "felt", spm: function (s) { return "Hvor mange procent NaCl indeholder " + prove(s).ental + "?"; }, til: "p4",
            pre: "*m*%(NaCl) =", enhed: "%", facit: function (s) { return s.f.p4; }, facitTekst: function (s) { return bet(s.f.p4); },
            start: function (s) { s.saetArk(arkFoer.concat("p4?"), 4); },
            fejl: fejlP4, forkert: "Del massen af NaCl med prøvens masse, og gang med 100 %.",
            hint: ["Masseprocenten er massen af NaCl delt med prøvens masse.", "Gang med 100 % til sidst.", function (s) { return "{" + bet(s.f.m3r, 4) + " g|" + to(s.t.m) + " g} · 100 %"; }],
            efter: function (s) { s.saetArk(arkFoer.concat("p4"), 5); },
            slut: function (s) { var p = prove(s).ental; return p.charAt(0).toUpperCase() + p.slice(1) + " indeholder " + bet(s.f.p4) + " % NaCl."; } };
    }

    D.BER = [
        { id: "chips", navn: "Salt i chips",
          tal: [{ prove: "chips", m: 2.00, V: 9.60 }, { prove: "chips", m: 2.50, V: 11.10 }, { prove: "chips", m: 3.00, V: 12.40 }],
          trin: [
              { type: "handling", spm: "Titrer prøven. Klik på hanen.", el: "hane", boble: "Klik",
                maal: function (s) { return s.titreret; },
                goer: function (s) { s.titrer(); },
                seIgen: function (s) { s.titrerIgen(); },
                hint: ["Hanen sidder forneden på buretten.", "Buretten titrerer selv til omslaget.", "Klik på hanen."],
                svarTekst: "Buretten titrerer til omslaget." },
              formelN1(["V"]),
              feltN1(["V"]),
              valgN2(["V", "n1"]),
              feltM3(["V", "n1", "n2"]),
              feltP4(["V", "n1", "n2", "m3"])
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["V", "n1", "n2", "m3", "p4"], 5); } },

        { id: "havvand", navn: "Salt i havvand",
          tal: [{ prove: "havvand", m: 1.00, V: 12.00 }, { prove: "havvand", m: 2.00, V: 21.20 }, { prove: "havvand", m: 1.50, V: 17.70 }],
          trin: [feltN1(["V"]), feltN2(["V", "n1"]), feltM3(["V", "n1", "n2"]), feltP4(["V", "n1", "n2", "m3"])],
          faerdig: function (s) { s.saetArk(["V", "n1", "n2", "m3", "p4"], 5); } },

        { id: "oeje", navn: "Øjenskyllevand",
          tal: [{ prove: "oeje", m: 5.00, start: 0.40, slut: 15.80 }, { prove: "oeje", m: 5.00, start: 1.20, slut: 16.70 }, { prove: "oeje", m: 5.00, start: 0.00, slut: 15.30 }],
          trin: [
              { type: "felt", spm: "Hvad er forbruget?", til: "V",
                pre: "*V* =", enhed: "mL", facit: function (s) { return s.f.V; }, facitTekst: function (s) { return to(s.f.V); }, tol: 0.002,
                start: function (s) { s.visFoer = true; s.saetArk(["V?"], 0); },
                fejl: function (v, s) {
                    if (naer(v, s.t.slut, 0.002)) return "Det er det, buretten viser efter. Træk det fra, den viste før.";
                    if (naer(v, s.t.slut + s.t.start, 0.002)) return "Du har lagt tallene sammen. Forbruget er efter minus før.";
                    return "";
                }, forkert: "Træk det, buretten viste før, fra det, den viser efter.",
                hint: [function (s) { return "Buretten viste " + to(s.t.start) + " mL før og " + to(s.t.slut) + " mL efter."; },
                       "Forbruget er det, buretten viser efter, minus det, den viste før.",
                       function (s) { return to(s.t.slut) + " mL − " + to(s.t.start) + " mL"; }],
                efter: function (s) { s.saetArk(["V"], 0); },
                slut: function (s) { return "Forbruget er " + to(s.f.V) + " mL."; } },
              feltN1(["V"]), feltN2(["V", "n1"]), feltM3(["V", "n1", "n2"]), feltP4(["V", "n1", "n2", "m3"])
          ],
          faerdig: function (s) { s.visFoer = true; s.saetArk(["V", "n1", "n2", "m3", "p4"], 5); } },

        { id: "dekl", navn: "Passer varedeklarationen?", dekl: true,
          tal: [{ prove: "chips", m: 2.50, V: 11.10, dekl: 1.2 }, { prove: "chips", m: 2.00, V: 8.40, dekl: 1.3 }, { prove: "chips", m: 3.00, V: 14.80, dekl: 1.4 }],
          trin: [
              feltN1(["V"]),
              feltM3(["V", "n1", "n2"]),
              feltP4(["V", "n1", "n2", "m3"]),
              { type: "valg", spm: "Hvilken brøk giver afvigelsen fra varedeklarationen?", til: "afv",
                start: function (s) { s.saetArk(["V", "n1", "n2", "m3", "p4", "afvF"], 6); },
                svar: [{ t: "{målt − forventet|forventet}", ok: true },
                       { t: "{målt − forventet|målt}", forkl: "Der divideres med den forventede værdi fra varedeklarationen." },
                       { t: "{forventet − målt|forventet}", forkl: "Den forventede værdi trækkes fra den målte. Så bliver afvigelsen positiv, når målingen er for høj." }],
                hint: ["Den forventede værdi står på varedeklarationen.", "Afvigelsen regnes i forhold til den forventede værdi.", "Træk den forventede værdi fra den målte, og divider med den forventede."],
                efter: function (s) { s.saetArk(["V", "n1", "n2", "m3", "p4", "afv?"], 6); },
                slut: "Brøken ganges med 100 %. Så er afvigelsen forskellen i procent af den forventede værdi." },
              { type: "felt", spm: "Hvad er afvigelsen fra varedeklarationen?", til: "afv",
                pre: "afvigelse =", enhed: "%", facit: function (s) { return s.f.afv; }, facitTekst: function (s) { return NK.betydende(s.f.afv, 2); }, tol: 0.05,
                start: function (s) { s.saetArk(["V", "n1", "n2", "m3", "p4", "afv?"], 6); },
                fejl: function (v, s) {
                    if (naer(v, -s.f.afv, 0.05)) return "Fortegnet er forkert. Træk den forventede værdi fra den målte.";
                    if (naer(v, s.f.afv / 100, 0.05)) return "Husk at gange med 100 %.";
                    if (naer(v, s.f.p4r - s.t.dekl, 0.05)) return "Divider forskellen med den forventede værdi, og gang med 100 %.";
                    return "";
                }, forkert: "Brug formlen på arket.",
                hint: [function (s) { return "Den målte værdi er " + bet(s.f.p4) + " %, og den forventede er " + NK.betydende(s.t.dekl, 2) + " %."; },
                       "Træk den forventede værdi fra den målte, og divider med den forventede.",
                       function (s) { return "{" + bet(s.f.p4r) + " % − " + NK.betydende(s.t.dekl, 2) + " %|" + NK.betydende(s.t.dekl, 2) + " %} · 100 %"; }],
                efter: function (s) { s.saetArk(["V", "n1", "n2", "m3", "p4", "afv"], 6); },
                slut: function (s) { return s.f.afv > 0 ? "Målingen er " + NK.betydende(s.f.afv, 2) + " % højere end varedeklarationen." : "Målingen er " + NK.betydende(-s.f.afv, 2) + " % lavere end varedeklarationen."; } }
          ],
          faerdig: function (s) { s.saetArk(["V", "n1", "n2", "m3", "p4", "afv"], 6); } },

        { id: "bag", navn: "Hvad bliver forbruget?", bag: true,
          tal: [{ prove: "oeje", m: 5.00, pct: 0.90 }, { prove: "havvand", m: 1.00, pct: 3.10 }, { prove: "chips", m: 2.00, pct: 1.40 }],
          trin: [
              { type: "felt", spm: "Hvad er massen af NaCl i prøven?", til: "b1",
                pre: "*m*(NaCl) =", enhed: "g", facit: function (s) { return s.f.bm; }, facitTekst: function (s) { return bet(s.f.bm); },
                start: function (s) { s.saetArk(["b1?"], 1); },
                fejl: function (v, s) {
                    if (naer(v, s.t.pct * s.t.m)) return "Del med 100 %. " + to(s.t.pct) + " % betyder " + to(s.t.pct) + " g pr. 100 g.";
                    if (naer(v, s.t.pct / 100)) return "Gang med prøvens masse på " + to(s.t.m) + " g.";
                    return "";
                }, forkert: "Gang prøvens masse med masseprocenten, og del med 100 %.",
                hint: [function (s) { return to(s.t.pct) + " % betyder " + to(s.t.pct) + " g NaCl pr. 100 g prøve."; },
                       "Gang prøvens masse med masseprocenten, og del med 100 %.",
                       function (s) { return to(s.t.m) + " g · {" + to(s.t.pct) + " %|100 %}"; }],
                efter: function (s) { s.saetArk(["b1"], 1); },
                slut: function (s) { return "Prøven indeholder " + bet(s.f.bm) + " g NaCl."; } },
              { type: "felt", spm: "Hvad er stofmængden af NaCl?", til: "b2",
                pre: "*n*(NaCl) =", enhed: "mol", facit: function (s) { return s.f.bn; }, facitTekst: function (s) { return bet(s.f.bn); },
                start: function (s) { s.saetArk(["b1", "b2?"], 2); },
                fejl: function (v, s) {
                    if (naer(v, s.f.bmr * D.M_NACL)) return "Du har ganget med molarmassen. Stofmængden er {*m*|*M*}.";
                    if (naer(v, D.M_NACL / s.f.bmr)) return "Brøken er vendt om. Massen står øverst.";
                    return "";
                }, forkert: "Del massen med molarmassen af NaCl.",
                hint: ["Stofmængden er massen delt med molarmassen.", "*M*(NaCl) = 58,44 g/mol", function (s) { return "{" + bet(s.f.bmr) + " g|58,44 g/mol}"; }],
                efter: function (s) { s.saetArk(["b1", "b2"], 2); },
                slut: function (s) { return "Prøven indeholder " + bet(s.f.bn) + " mol NaCl. Der skal fældes lige så mange Cl⁻, fordi antalsforholdet er 1 : 1."; } },
              { type: "valg", spm: "Hvilken formel giver volumenet af sølv(I)nitrat?", til: "b3",
                start: function (s) { s.saetArk(["b1", "b2", "b3F"], 3); },
                svar: [{ t: "*V* = {*n*|*c*}", ok: true },
                       { t: "*V* = *n* · *c*", forkl: "*n* = *c* · *V*. For at finde *V* skal der divideres med *c*." },
                       { t: "*V* = {*c*|*n*}", forkl: "Brøken er vendt om. Enheden skal blive liter, så mol står øverst." }],
                hint: ["Du kender stofmængden og koncentrationen.", "Begynd med *n* = *c* · *V*.", "Divider begge sider med *c*."],
                efter: function (s) { s.saetArk(["b1", "b2", "b3?"], 3); },
                slut: "Volumenet er stofmængden delt med koncentrationen." },
              { type: "felt", spm: "Hvad bliver forbruget af sølv(I)nitrat?", til: "b3",
                pre: "*V* =", enhed: "mL", facit: function (s) { return s.f.bV; }, facitTekst: function (s) { return bet(s.f.bV); },
                start: function (s) { s.saetArk(["b1", "b2", "b3?"], 3); },
                fejl: function (v, s) {
                    if (naer(v, s.f.bV / 1000)) return "Det er volumenet i liter. Skriv det i mL.";
                    if (naer(v, s.f.bnr * D.C * 1000) || naer(v, s.f.bnr * D.C)) return "Du har ganget. Volumenet er {*n*|*c*}.";
                    return "";
                }, forkert: "Del stofmængden med koncentrationen, og regn om til mL.",
                hint: ["Volumenet er stofmængden delt med koncentrationen.", "Svaret kommer i liter. Gang med 1000 for at få mL.", function (s) { return "{" + bet(s.f.bnr) + " mol|0,0500 M} · 1000"; }],
                efter: function (s) { s.saetArk(["b1", "b2", "b3"], 4); },
                film: function (s) { s.titrer(); },
                seIgen: function (s) { s.titrerIgen(); },
                slut: function (s) { return "Buretten viser " + to(s.f.bVr) + " mL ved omslaget. Beregningen passer."; } }
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["b1", "b2", "b3"], 4); } }
    ];

    /* =====================================================================
       FANE 3: FEJLKILDER (begreb) og spillet Titrer på tid (R26)
       Kolbe A er titreret fra start. Kolbe B er ændret på én måde.
       Hver Cl⁻ paa tegningen svarer til Ve/N = 1,597 mL sølv(I)nitrat.
       ===================================================================== */
    var CL = D.TIT.Ve / D.TIT.N;
    D.A = { N: 6, Ve: D.TIT.Ve, vand: 25, linjer: ["2,00 g chips", "25 mL vand"] };
    function sammenlign(rigtig, forkl) {
        var svar = [{ t: "Mindre end i A", forkl: forkl.mindre }, { t: "Det samme som i A", forkl: forkl.samme }, { t: "Større end i A", forkl: forkl.stoerre }];
        svar[rigtig].ok = true;
        delete svar[rigtig].forkl;
        return { type: "valg", spm: "Hvordan blev forbruget i B?", til: "B", fastOrden: true,
            start: function (s) { s.saetArk(["A", "B?"]); },
            svar: svar,
            hint: ["Sammenlign væsken i de to buretter.", "Den stiplede linje ved buretten over B viser, hvor A stoppede.", function (s) { return "Buretten over B viser " + to(s.kB.aflaes()) + " mL."; }],
            efter: function (s) { s.saetArk(["A", "B"]); },
            slut: function (s) { return "B brugte " + to(s.kB.aflaes()) + " mL, og A brugte 9,60 mL."; } };
    }
    function titrerB() {
        return { type: "handling", spm: "Titrer kolbe B. Klik på hanen over B.", el: "haneB", boble: "Klik",
            start: function (s) { s.saetArk(["A"]); },
            maal: function (s) { return s.kB.omslag; },
            goer: function (s) { s.klik("haneB"); },
            seIgen: function (s) { s.titrerBIgen(); },
            hint: ["Buretten over kolbe B er ikke brugt endnu.", "Hanen sidder forneden på buretten over B.", "Klik på hanen over B. Den titrerer selv til omslaget."],
            svarTekst: "Kolbe B titreres til omslaget." };
    }
    function procent(rigtig, forkl, slut) {
        var svar = [{ t: "For lav", forkl: forkl.lav }, { t: "Den samme som i A", forkl: forkl.samme }, { t: "For høj", forkl: forkl.hoej }];
        svar[rigtig].ok = true;
        delete svar[rigtig].forkl;
        return { type: "valg", spm: "Hvordan bliver masseprocenten, når der regnes med forbruget fra B?", til: "pB", fastOrden: true,
            start: function (s) { s.saetArk(["A", "B", "pA", "pB?"]); },
            svar: svar,
            hint: ["Forbruget giver stofmængden og massen af NaCl i beregningen.", "Der regnes med prøvens masse, som står på etiketten.", "Masseprocenten er {*m*(NaCl)|*m*(prøve)} · 100 %."],
            efter: function (s) { s.saetArk(["A", "B", "pA", "pB"]); },
            slut: slut };
    }

    function faerdigB(ark) { return function (s) { s.kB.hop(NK.Kolbe.omslagV(s.kB.Ve)); s.saetArk(ark); }; }

    D.FEJL = [
        { id: "vand", navn: "Mere vand", B: { N: 6, Ve: D.TIT.Ve, vand: 50, linjer: ["2,00 g chips", "50 mL vand"] },
          trin: [
              titrerB(),
              sammenlign(1, { mindre: "Vandet fjerner ingen Cl⁻. Sammenlign væsken i de to buretter.", stoerre: "Mere vand giver ikke flere Cl⁻. Sammenlign væsken i de to buretter." }),
              { type: "valg", spm: "Hvorfor blev forbruget det samme?",
                svar: [{ t: "Der er lige mange Cl⁻", ok: true },
                       { t: "Koncentrationen er den samme", forkl: "Koncentrationen af Cl⁻ er mindre i B, fordi der er mere vand i B." },
                       { t: "Volumenet er det samme", forkl: "Der er 50 mL vand i B og 25 mL vand i A." }],
                hint: ["Tæl AgCl på bunden af de to kolber.", "Mere vand fortynder prøven, men giver ikke flere Cl⁻.", "Begge kolber indeholdt 6 Cl⁻."],
                slut: "Begge kolber indeholdt lige mange Cl⁻. Vandets volumen ændrer ikke forbruget." }
          ],
          faerdig: faerdigB(["A", "B"]) },
        { id: "halv", navn: "Mindre prøve", B: { N: 3, Ve: 3 * CL, vand: 25, linjer: ["1,00 g chips", "25 mL vand"] },
          trin: [
              titrerB(),
              { type: "valg", spm: "Hvordan blev forbruget i B?", til: "B", fastOrden: true,
                start: function (s) { s.saetArk(["A", "B?"]); },
                svar: [{ t: "Halvt så stort", ok: true },
                       { t: "Det samme som i A", forkl: "Væsken i buretten over B står over den stiplede linje. Der er løbet mindre ud." },
                       { t: "Dobbelt så stort", forkl: "B indeholder halvt så meget chips og dermed halvt så mange Cl⁻." }],
                hint: ["Sammenlign væsken i de to buretter.", "B indeholder 1,00 g chips, og A indeholder 2,00 g.", "Buretten over B viser 4,80 mL."],
                efter: function (s) { s.saetArk(["A", "B"]); },
                slut: "B brugte 4,80 mL. Det er halvt så meget som A." },
              procent(1, { lav: "Både massen af NaCl og prøvens masse er halveret. Brøken er den samme.", hoej: "Der er halvt så meget NaCl i halvt så meget chips." },
                      "Masseprocenten er 1,40 % i begge. En mindre prøve giver et mindre forbrug, men samme masseprocent.")
          ],
          faerdig: faerdigB(["A", "B", "pA", "pB"]) },
        { id: "post", navn: "Postevand", B: { N: 7, ekstra: 1, Ve: 7 * CL, vand: 25, linjer: ["2,00 g chips", "25 mL postevand"] },
          trin: [
              titrerB(),
              sammenlign(2, { mindre: "Væsken i buretten over B står under den stiplede linje. Der er løbet mere ud.", samme: "Der var 7 Cl⁻ i kolbe B og 6 Cl⁻ i kolbe A. B skulle bruge mere." }),
              { type: "valg", spm: "Hvor kom den ekstra Cl⁻ fra?",
                svar: [{ t: "Fra postevandet", ok: true },
                       { t: "Fra sølv(I)nitraten", forkl: "Sølv(I)nitrat indeholder ingen Cl⁻. Ag⁺ fælder Cl⁻." },
                       { t: "Fra indikatoren", forkl: "Indikatoren indeholder ingen Cl⁻. Den er også i kolbe A." }],
                hint: ["Kolbe B indeholdt en Cl⁻ med en stiplet ring.", "Den eneste forskel er vandet.", "Postevand indeholder lidt Cl⁻."],
                slut: "Postevand indeholder lidt Cl⁻. Derfor bruges demineraliseret vand i en Mohrtitrering." },
              procent(2, { lav: "Et større forbrug giver en større masse NaCl i beregningen.", samme: "B har et større forbrug end A. Så giver beregningen en anden masseprocent." },
                      "Masseprocenten bliver 1,64 % i stedet for 1,40 %. Den er for høj.")
          ],
          faerdig: faerdigB(["A", "B", "pA", "pB"]) },
        { id: "spild", navn: "Spildt prøve", B: { N: 5, Ve: 5 * CL, vand: 25, spild: true, linjer: ["2,00 g chips", "lidt er spildt"] },
          trin: [
              titrerB(),
              sammenlign(0, { samme: "Væsken i buretten over B står over den stiplede linje. Der er løbet mindre ud.", stoerre: "Der kom færre Cl⁻ i kolbe B, fordi lidt chips blev spildt." }),
              procent(0, { samme: "B har et mindre forbrug end A. Så giver beregningen en anden masseprocent.", hoej: "Et mindre forbrug giver en mindre masse NaCl i beregningen." },
                      "Der regnes med 2,00 g chips, men der kom mindre i kolben. Masseprocenten bliver 1,17 %. Den er for lav.")
          ],
          faerdig: faerdigB(["A", "B", "pA", "pB"]) },
        { id: "spil", navn: "Titrer på tid", spil: true,
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "sc6.3", titel: "Titrer på tid", runder: 10, bonusTid: 14,
                        regel: "Åbn hanen, og luk den, når der kommer skyer. Kom så én dråbe i ad gangen. Klik på kolben, når farven bliver.",
                        tillad: ["hane", "draabe", "kolbe"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function (s) { return "Titrer prøve " + s.spil.nr + ". Klik på kolben ved omslaget."; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];

    NK.Data = D;
}());
