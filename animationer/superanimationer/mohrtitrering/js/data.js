/* =====================================================================
   data.js - tallene og alle opgaver paa de tre faner

   Runde T18 (2. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R26. Alt, en laerer kan have lyst til at rette i, staar her. Felterne
   i et trin er forklaret oeverst i ../faelles/opgavemotor.js.

   Ordene er Kemibogens (C 6.3): burette, indikator, omslag,
   ækvivalenspunkt og forbrug, sølv(I)nitrat og sølv(I)chlorid. Tallene i
   eksemplet med chips er bogens (2,00 g chips, 0,0500 M, 9,60 mL, 1,40 %).
   Sammenhængen mellem Ag⁺ og Cl⁻ er et antalsforhold (1 : 1).

   Runde T28c (5. dec. 2026): spillet Titrer paa tid har sin egen fane 4
   (D.SPIL_OPG, R26).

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

    /* Runde T18b (3. dec. 2026): 3 opgaver og 8 trin (foer 4 og 13). Niels: "når man skal
       til at tælle Cl⁻ .. og så skal man tælle Ag⁺ ... man mister lidt tråden". Optaellingen
       af Ag⁺, spoergsmaalet om, hvad forbruget er volumenet af, og 4,00 g chips er taget ud. */
    D.TIT_OPG = [
        { id: "faeld", navn: "Fældningen", V0: 0,
          trin: [
              { type: "handling", spm: "Åbn hanen på buretten.", el: "hane", boble: "Klik",
                maal: function (s) { return s.k.klodsAntal() >= 1; },
                goer: function (s) { s.klik("hane"); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Buretten er det lange glasrør over kolben. Den indeholder sølv(I)nitrat.", "Hanen sidder forneden på buretten og har en gul ramme.", "Klik på hanen."],
                svarTekst: "Hanen åbnes. Der løber 1,60 mL sølv(I)nitrat ned i kolben." },
              { type: "valg", spm: "Hvilket stof dannede Ag⁺ og Cl⁻?", til: "reak",
                start: function (s) { s.lysNy = true; },
                svar: [{ t: "Sølv(I)chlorid, AgCl", ok: true },
                       { t: "Sølv(I)nitrat, AgNO₃", forkl: "Nitrationerne fra buretten reagerer ikke og er derfor ikke tegnet. Formlen står på den hvide klods på bunden." },
                       { t: "Natriumchlorid, NaCl", forkl: "Natriumionerne fra chipsene reagerer ikke og er derfor ikke tegnet. Formlen står på den hvide klods på bunden." }],
                hint: ["Se på bunden af kolben.", "Formlen står på den hvide klods.", "Ag⁺ og Cl⁻ danner AgCl."],
                efter: function (s) { s.lysNy = false; s.saetArk(["reak"]); },
                slut: "Ag⁺ og Cl⁻ danner sølv(I)chlorid, AgCl. Det er tungtopløseligt og ses som et hvidt bundfald." },
              { type: "valg", spm: "Hvor mange Cl⁻ fældede den ene Ag⁺?", til: "forhold", fastOrden: true,
                start: function (s) { s.lysNy = true; s.saetArk(["reak"]); },
                svar: [{ t: "1 Cl⁻", ok: true },
                       { t: "2 Cl⁻", forkl: "Klodsen på bunden er én AgCl. Den indeholder én Ag⁺ og én Cl⁻." },
                       { t: "Alle 6 Cl⁻", forkl: "Der er stadig 5 Cl⁻ i opløsningen. Kun én af dem er blevet til AgCl." }],
                hint: ["Der er kommet én Ag⁺ ned i kolben.", "Se på klodsen med AgCl på bunden.", "Klodsen indeholder én Ag⁺ og én Cl⁻."],
                efter: function (s) { s.lysNy = false; s.saetArk(["reak", "forhold"]); },
                slut: "Hver Ag⁺ fælder én Cl⁻. Antalsforholdet mellem Ag⁺ og Cl⁻ er 1 : 1." }
          ],
          faerdig: function (s) { s.k.hop(portionV(1)); s.saetArk(["reak", "forhold"]); } },

        { id: "omslag", navn: "Omslaget", V0: portionV(1),
          trin: [
              { type: "handling", spm: "Åbn hanen, til alle Cl⁻ er fældet.", el: "hane", boble: "Klik",
                start: function (s) { s.saetArk(["reak", "forhold"]); },
                maal: function (s) { return s.k.frieCl() === 0 && s.k.klodsAntal() >= D.TIT.N; },
                goer: function (s) { s.restPortioner(); },
                hint: ["Hver gang hanen åbnes, løber der 1,60 mL sølv(I)nitrat ned.", "Hver Ag⁺ fælder én Cl⁻.", "Åbn hanen, til den sidste Cl⁻ er blevet til AgCl."],
                svarTekst: "Hanen åbnes, til den sidste Cl⁻ er fældet." },
              { type: "handling", spm: "Tilsæt én dråbe sølv(I)nitrat.", el: "draabe", boble: "Klik",
                start: function (s) { s.draabeKnap = true; },
                maal: function (s) { return s.k.omslag; },
                goer: function (s) { s.klik("draabe"); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Knappen 1 dråbe sidder ved hanen.", "Knappen giver én dråbe ad gangen.", "Klik på knappen 1 dråbe."],
                svarTekst: "Der falder én dråbe ned i kolben." },
              { type: "valg", spm: function () { return "Hvorfor blev opløsningen " + D.farve() + "?"; },
                svar: [{ t: "Alle Cl⁻ var fældet", ok: true },
                       { t: function () { return "Sølv(I)nitrat er " + D.farve(); }, forkl: function () { return "Sølv(I)nitrat er farveløst. De første 9,55 mL gjorde ikke opløsningen " + D.farve() + "."; } },
                       { t: "Indikatoren kom fra buretten", forkl: "Buretten indeholder kun sølv(I)nitrat. Indikatoren var i kolben fra starten." }],
                hint: ["Se på kolben, før dråben faldt.", "Der var ingen Cl⁻ tilbage, som Ag⁺ kunne fælde.", "Ag⁺ i overskud giver farveskiftet."],
                efter: function (s) { s.saetArk(["reak", "forhold", "omslag"]); },
                slut: function () {
                    return D.dcf() ? "Der kom Ag⁺ i overskud. Så satte indikatoren sig på bundfaldet, som blev lyserødt. Farveskiftet hedder omslaget. Hanen lukkes ved omslaget." :
                        "Der kom Ag⁺ i overskud. Så fældede Ag⁺ chromat som rødbrunt sølv(I)chromat, Ag₂CrO₄. Farveskiftet hedder omslaget. Hanen lukkes ved omslaget.";
                } }
          ],
          faerdig: function (s) { s.k.hop(9.60); s.draabeKnap = true; s.saetArk(["reak", "forhold", "omslag"]); } },

        { id: "forbrug", navn: "Forbruget", V0: 9.60,
          trin: [
              { type: "valg", spm: "Aflæs buretten i luppen. Hvor mange mL sølv(I)nitrat er brugt?", til: "V", fastOrden: true,
                start: function (s) { s.lup = true; s.lupLys = true; s.draabeKnap = true; s.saetArk(["reak", "forhold", "omslag", "V?"]); },
                svar: [{ t: "9,55 mL", forkl: "Aflæs ved bunden af den buede overflade." },
                       { t: "9,60 mL", ok: true },
                       { t: "10,40 mL", forkl: "Tallene bliver større nedad på en burette. Overfladen står over 10." }],
                hint: ["Tallene på en burette bliver større nedad.", "Hver lille streg er 0,1 mL. Aflæs ved bunden af den buede overflade.", "Overfladen står 6 små streger under 9."],
                efter: function (s) { s.lupLys = false; s.saetArk(["reak", "forhold", "omslag", "V"]); },
                slut: "Buretten stod på 0,00 mL før titreringen. Forbruget er 9,60 mL sølv(I)nitrat." },
              { type: "valg", spm: "Hvad gælder, når alle Cl⁻ netop er fældet?", til: "ae",
                start: function (s) { s.lup = true; s.draabeKnap = true; s.saetArk(["reak", "forhold", "omslag", "V", "ae?"]); },
                svar: [{ t: "*n*(Ag⁺) = *n*(Cl⁻)", ok: true },
                       { t: "*c*(Ag⁺) = *c*(Cl⁻)", forkl: "Opløsningerne har ikke samme koncentration. Det er antallet af ioner, der er det samme." },
                       { t: "*V*(AgNO₃) = *V*(prøve)", forkl: "Der er ikke løbet lige så meget ned, som der var i kolben. Det er antallet af ioner, der er det samme." }],
                hint: ["Hver Ag⁺ fælder én Cl⁻.", "Stofmængden *n* er et mål for antallet af ioner.", "Der er tilsat lige så mange Ag⁺, som der var Cl⁻."],
                efter: function (s) { s.saetArk(["reak", "forhold", "omslag", "V", "ae"]); },
                slut: "Der er tilsat lige så mange Ag⁺, som der var Cl⁻. Det punkt hedder ækvivalenspunktet." }
          ],
          faerdig: function (s) { s.k.hop(9.60); s.lup = true; s.draabeKnap = true; s.saetArk(["reak", "forhold", "omslag", "V", "ae"]); } }
    ];

    D.TIT_FRI = {
        pause: "Titrer selv. Hanen giver sølv(I)nitrat til den næste Cl⁻. Knappen 1 dråbe giver én dråbe. Start forfra giver en ny prøve.",
        alle: "Du har klaret alle 3 opgaver. Titrer selv en ny prøve. Hanen giver sølv(I)nitrat til den næste Cl⁻. Knappen 1 dråbe giver én dråbe."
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
        oeje: { navn: "øjenskyllevand", ental: "øjenskyllevandet" },
        salt: { navn: "saltvand", ental: "saltvandet" }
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

    function titrerTrin(start) {
        return { type: "handling", spm: function (s) { return "Titrer " + prove(s).ental + ". Klik på hanen."; }, el: "hane", boble: "Klik",
            start: start,
            maal: function (s) { return s.titreret; },
            goer: function (s) { s.titrer(); },
            seIgen: function (s) { s.titrerIgen(); },
            hint: ["Hanen sidder forneden på buretten.", "Buretten titrerer selv til omslaget.", "Klik på hanen."],
            svarTekst: "Buretten titrerer til omslaget." };
    }

    /* Runde T18b (3. dec. 2026): efter chipsene vaelger eleven selv prøverne paa bordet
       (Niels: "måske kan der være et bord, hvor man selv kan vælge hvad man titrerer på").
       Fanen er klaret efter én prøve fra bordet; resten er frivillige (D.BORD). */
    D.BORD = { fra: 1, krav: 1, chip: "Bordet", spm: "Vælg den næste prøve på bordet.",
               klaret: "Du kan titrere flere prøver eller gå videre til fane 3.", knap: "Til bordet →" };

    D.BER = [
        { id: "chips", navn: "Salt i chips", vare: "skaal",
          tal: [{ prove: "chips", m: 2.00, V: 9.60 }, { prove: "chips", m: 2.50, V: 11.10 }, { prove: "chips", m: 3.00, V: 12.40 }],
          trin: [
              titrerTrin(),
              formelN1(["V"]),
              feltN1(["V"]),
              valgN2(["V", "n1"]),
              feltM3(["V", "n1", "n2"]),
              feltP4(["V", "n1", "n2", "m3"])
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["V", "n1", "n2", "m3", "p4"], 5); } },

        { id: "havvand", navn: "Havvand", vare: "havvand",
          tal: [{ prove: "havvand", m: 1.00, V: 12.00 }, { prove: "havvand", m: 2.00, V: 21.20 }, { prove: "havvand", m: 1.50, V: 17.70 }],
          trin: [titrerTrin(), feltN1(["V"]), feltN2(["V", "n1"]), feltM3(["V", "n1", "n2"]), feltP4(["V", "n1", "n2", "m3"])],
          faerdig: function (s) { s.straks(); s.saetArk(["V", "n1", "n2", "m3", "p4"], 5); } },

        { id: "oeje", navn: "Øjenskyllevand", vare: "oeje",
          tal: [{ prove: "oeje", m: 5.00, start: 0.40, slut: 15.80 }, { prove: "oeje", m: 5.00, start: 1.20, slut: 16.70 }, { prove: "oeje", m: 5.00, start: 0.00, slut: 15.30 }],
          trin: [
              titrerTrin(function (s) { s.visFoer = true; }),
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
          faerdig: function (s) { s.straks(); s.visFoer = true; s.saetArk(["V", "n1", "n2", "m3", "p4"], 5); } },

        { id: "dekl", navn: "Varedeklarationen", vare: "pose", dekl: true,
          tal: [{ prove: "chips", m: 2.50, V: 11.10, dekl: 1.2 }, { prove: "chips", m: 2.00, V: 8.40, dekl: 1.3 }, { prove: "chips", m: 3.00, V: 14.80, dekl: 1.4 }],
          trin: [
              titrerTrin(),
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
          faerdig: function (s) { s.straks(); s.saetArk(["V", "n1", "n2", "m3", "p4", "afv"], 6); } },

        /* Runde T18c (3. dec. 2026). Niels: "bør det ikke være tydligere, at hele øvelsen handler om
           at, man kan beregne på hvor meget sølvnitrat man skal bruge, hvis man titrerer på en kendt
           opløsning". Og om procent: "Skriv gerne blot 5 g ∙ 0,90 % =  ikke del med 100%", for % er
           ikke en enhed, blot 1/100, så 0,90 % er det samme som 0,0090. */
        { id: "bag", navn: "Kendt opløsning", vare: "salt", bag: true,
          tal: [{ prove: "salt", m: 5.00, pct: 0.90 }, { prove: "salt", m: 2.50, pct: 0.90 }, { prove: "salt", m: 4.00, pct: 0.90 }],
          trin: [
              { type: "valg", spm: function (s) { return "Saltvandet har " + to(s.t.pct) + " % NaCl. Hvad kan du beregne, før du titrerer?"; },
                start: function (s) { s.saetArk(["kendt"], 0); },
                svar: [{ t: "Forbruget af sølv(I)nitrat", ok: true },
                       { t: "Masseprocenten af NaCl", forkl: "Masseprocenten står allerede på etiketten." },
                       { t: "Koncentrationen af AgNO₃", forkl: "Koncentrationen står på skiltet ved buretten." }],
                hint: ["Se på etiketten på saltvandet og på skiltet ved buretten.", "Masseprocenten og koncentrationen kendes allerede.", "Det, der ikke kendes, er, hvor meget der skal løbe ud af buretten."],
                efter: function (s) { s.saetArk(["forbrug?"], 0); },
                slut: "Når indholdet i en opløsning er kendt, kan forbruget beregnes, før der titreres. Titreringen viser bagefter, om beregningen passer." },
              { type: "felt", spm: "Hvad er massen af NaCl i saltvandet?", til: "b1",
                pre: "*m*(NaCl) =", enhed: "g", facit: function (s) { return s.f.bm; }, facitTekst: function (s) { return bet(s.f.bm); },
                start: function (s) { s.saetArk(["forbrug?", "b1?"], 1); },
                fejl: function (v, s) {
                    if (naer(v, s.t.pct * s.t.m)) return to(s.t.pct) + " % er ikke " + to(s.t.pct) + ", men " + NK.betydende(s.t.pct / 100, 2) + ". Regn " + to(s.t.m) + " g · " + to(s.t.pct) + " %.";
                    if (naer(v, s.t.pct / 100)) return "Gang med saltvandets masse på " + to(s.t.m) + " g.";
                    return "";
                }, forkert: "Gang saltvandets masse med masseprocenten.",
                hint: [function (s) { return to(s.t.pct) + " % er det samme som " + NK.betydende(s.t.pct / 100, 2) + ", for % betyder 1/100."; },
                       "Gang saltvandets masse med masseprocenten.",
                       function (s) { return to(s.t.m) + " g · " + to(s.t.pct) + " %"; }],
                efter: function (s) { s.saetArk(["forbrug?", "b1"], 1); },
                slut: function (s) { return "Prøven indeholder " + bet(s.f.bm) + " g NaCl."; } },
              { type: "felt", spm: "Hvad er stofmængden af NaCl?", til: "b2",
                pre: "*n*(NaCl) =", enhed: "mol", facit: function (s) { return s.f.bn; }, facitTekst: function (s) { return bet(s.f.bn); },
                start: function (s) { s.saetArk(["forbrug?", "b1", "b2?"], 2); },
                fejl: function (v, s) {
                    if (naer(v, s.f.bmr * D.M_NACL)) return "Du har ganget med molarmassen. Stofmængden er {*m*|*M*}.";
                    if (naer(v, D.M_NACL / s.f.bmr)) return "Brøken er vendt om. Massen står øverst.";
                    return "";
                }, forkert: "Del massen med molarmassen af NaCl.",
                hint: ["Stofmængden er massen delt med molarmassen.", "*M*(NaCl) = 58,44 g/mol", function (s) { return "{" + bet(s.f.bmr) + " g|58,44 g/mol}"; }],
                efter: function (s) { s.saetArk(["forbrug?", "b1", "b2"], 2); },
                slut: function (s) { return "Saltvandet indeholder " + bet(s.f.bn) + " mol NaCl. Der skal fældes lige så mange Cl⁻, fordi antalsforholdet er 1 : 1."; } },
              { type: "valg", spm: "Hvilken formel giver volumenet af sølv(I)nitrat?", til: "b3",
                start: function (s) { s.saetArk(["forbrug?", "b1", "b2", "b3F"], 3); },
                svar: [{ t: "*V* = {*n*|*c*}", ok: true },
                       { t: "*V* = *n* · *c*", forkl: "*n* = *c* · *V*. For at finde *V* skal der divideres med *c*." },
                       { t: "*V* = {*c*|*n*}", forkl: "Brøken er vendt om. Enheden skal blive liter, så mol står øverst." }],
                hint: ["Du kender stofmængden og koncentrationen.", "Begynd med *n* = *c* · *V*.", "Divider begge sider med *c*."],
                efter: function (s) { s.saetArk(["forbrug?", "b1", "b2", "b3?"], 3); },
                slut: "Volumenet er stofmængden delt med koncentrationen." },
              { type: "felt", spm: "Hvor mange mL sølv(I)nitrat skal der bruges?", til: "b3",
                pre: "*V* =", enhed: "mL", facit: function (s) { return s.f.bV; }, facitTekst: function (s) { return bet(s.f.bV); },
                start: function (s) { s.saetArk(["forbrug?", "b1", "b2", "b3?"], 3); },
                fejl: function (v, s) {
                    if (naer(v, s.f.bV / 1000)) return "Det er volumenet i liter. Skriv det i mL.";
                    if (naer(v, s.f.bnr * D.C * 1000) || naer(v, s.f.bnr * D.C)) return "Du har ganget. Volumenet er {*n*|*c*}.";
                    return "";
                }, forkert: "Del stofmængden med koncentrationen, og regn om til mL.",
                hint: ["Volumenet er stofmængden delt med koncentrationen.", "Svaret kommer i liter. Gang med 1000 for at få mL.", function (s) { return "{" + bet(s.f.bnr) + " mol|0,0500 M} · 1000"; }],
                efter: function (s) { s.saetArk(["forbrug", "b1", "b2", "b3"], 4); },
                film: function (s) { s.titrer(); },
                seIgen: function (s) { s.titrerIgen(); },
                slut: function (s) { return "Beregningen gav " + bet(s.f.bV) + " mL, og buretten viser " + to(s.f.bVr) + " mL ved omslaget. Beregningen passer."; } }
          ],
          faerdig: function (s) { s.straks(); s.saetArk(["forbrug", "b1", "b2", "b3"], 4); } }
    ];

    /* =====================================================================
       FANE 3: FEJLKILDER (begreb) og spillet Titrer på tid
       Runde T18b (3. dec. 2026). Niels: "akavet at se en lang titreringsvideo
       ... man får så få informationer ... Her må man gerne bygge lidt op".
       Kolbe A er titreret og staar uden burette. Eleven gør selv kolbe B klar
       (hælder bægerglasset i), titrerer B med ét klik paa hanen pr. Cl⁻ som paa
       fane 1 og sammenligner. Arket viser antallet af Cl⁻, forbruget og
       masseprocenten i A og B.
       B.foer: det, der er i kolbe B, foer bægerglasset hældes i (ellers er den tom).
       baeger: det, der staar paa bægerglasset, og hvad der kommer i kolben.
       Hver Cl⁻ paa tegningen svarer til Ve/N = 1,597 mL sølv(I)nitrat.
       ===================================================================== */
    var CL = D.TIT.Ve / D.TIT.N;
    D.A = { N: 6, Ve: D.TIT.Ve, vand: 48, tekst: "2,00 g chips i 25 mL vand" };

    function haeldTrin(o) {
        return { type: "handling", spm: o.haeldSpm || "Hæld bægerglasset i kolbe B.", el: "baeger", boble: "Klik",
            start: function (s) { s.saetArk(["A"]); },
            maal: function (s) { return s.haeldt; },
            goer: function (s) { s.klik("baeger"); },
            seIgen: function (s) { s.haeldIgen(); },
            hint: ["Bægerglasset står på bordet mellem kolberne.", "Bægerglasset har en gul ramme.", "Klik på bægerglasset."],
            svarTekst: "Bægerglasset hældes i kolbe B.",
            efter: function (s) { s.saetArk(["A", "nB"]); } };
    }
    function titrerTrinB() {
        return { type: "handling", spm: "Titrer kolbe B. Klik på hanen, til omslaget kommer.", el: "haneB", boble: "Klik",
            start: function (s) { s.saetArk(["A", "nB"]); },
            maal: function (s) { return s.kB.omslag; },
            goer: function (s) { s.titrerRest(); },
            seIgen: function (s) { s.titrerBIgen(); },
            hint: ["Hver gang hanen åbnes, fælder én Ag⁺ én Cl⁻.", "Når alle Cl⁻ er fældet, giver den næste dråbe omslaget.", "Klik på hanen, til opløsningen i kolbe B skifter farve."],
            svarTekst: "Kolbe B titreres til omslaget." };
    }
    function sammenlign(rigtig, forkl, svarT) {
        var t = svarT || ["Mindre end i A", "Det samme som i A", "Større end i A"];
        var svar = [{ t: t[0], forkl: forkl[0] }, { t: t[1], forkl: forkl[1] }, { t: t[2], forkl: forkl[2] }];
        svar[rigtig].ok = true;
        delete svar[rigtig].forkl;
        return { type: "valg", spm: "Hvordan blev forbruget i kolbe B?", til: "B", fastOrden: true,
            start: function (s) { s.saetArk(["A", "nB", "B?"]); },
            svar: svar,
            hint: ["Den stiplede linje ved buretten viser, hvor buretten stod ved omslaget i kolbe A.", "Forbruget i kolbe A var 9,60 mL.", function (s) { return "Buretten over kolbe B viser " + D.to(s.kB.aflaes()) + " mL."; }],
            efter: function (s) { s.saetArk(["A", "nB", "B"]); },
            slut: function (s) { return "Kolbe B brugte " + D.to(s.kB.aflaes()) + " mL. Kolbe A brugte 9,60 mL."; } };
    }
    function procent(rigtig, forkl, slut) {
        var svar = [{ t: "For lav", forkl: forkl[0] }, { t: "Den samme som i A", forkl: forkl[1] }, { t: "For høj", forkl: forkl[2] }];
        svar[rigtig].ok = true;
        delete svar[rigtig].forkl;
        return { type: "valg", spm: "Hvordan bliver masseprocenten med forbruget fra kolbe B?", til: "pB", fastOrden: true,
            start: function (s) { s.saetArk(["A", "nB", "B", "pA", "pB?"]); },
            svar: svar,
            hint: ["Forbruget giver stofmængden og massen af NaCl i beregningen.", "Der regnes med den masse chips, der blev vejet af.", "Masseprocenten er {*m*(NaCl)|*m*(chips)} · 100 %."],
            efter: function (s) { s.saetArk(["A", "nB", "B", "pA", "pB"]); },
            slut: slut };
    }
    function faerdigB(ark) { return function (s) { s.haeldStraks(); s.kB.hop(NK.Kolbe.omslagV(s.kB.Ve)); s.saetArk(ark); }; }

    D.FEJL = [
        { id: "vand", navn: "Mere vand", haeldSpm: "Hæld 25 mL demineraliseret vand i kolbe B.",
          B: { N: 6, Ve: D.TIT.Ve, vand: 96, foer: { vand: 48, tekst: "2,00 g chips i 25 mL vand" }, tekst: "2,00 g chips i 50 mL vand" },
          baeger: ["25 mL", "demin. vand"],
          trin: [] },
        { id: "halv", navn: "Mindre prøve",
          B: { N: 3, Ve: 3 * CL, vand: 48, tekst: "1,00 g chips i 25 mL vand" },
          baeger: ["1,00 g chips", "25 mL vand"],
          trin: [] },
        { id: "post", navn: "Postevand",
          B: { N: 7, ekstra: 1, Ve: 7 * CL, vand: 48, tekst: "2,00 g chips i 25 mL postevand" },
          baeger: ["2,00 g chips", "25 mL postevand"],
          trin: [] },
        { id: "spild", navn: "Spildt prøve",
          B: { N: 5, Ve: 5 * CL, vand: 42, spild: true, tekst: "2,00 g chips, men lidt er spildt" },
          baeger: ["2,00 g chips", "25 mL vand"],
          trin: [] }
    ];
    /* Fane 4: highscoren Titrer paa tid paa sin egen fane (R26, T28c) */
    D.SPIL_OPG = [
        { id: "spil", navn: "Titrer på tid", spil: true,
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "sc6.3", titel: "Titrer på tid", runder: 10, bonusTid: 14,
                        regel: "Åbn hanen, og luk den, når der kommer farvede skyer. Tilsæt derefter én dråbe ad gangen. Klik på kolben ved omslaget.",
                        tillad: ["hane", "draabe", "kolbe"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function (s) { return "Titrer prøve " + s.spil.nr + ". Klik på kolben ved omslaget."; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];

    var F = {};
    D.FEJL.forEach(function (o) { F[o.id] = o; });
    F.vand.trin = [haeldTrin(F.vand), titrerTrinB(),
        sammenlign(1, ["Vandet fjerner ingen Cl⁻. Kolbe B indeholder 6 Cl⁻ ligesom kolbe A.", "", "Mere vand giver ikke flere Cl⁻. Kolbe B indeholder 6 Cl⁻ ligesom kolbe A."])];
    F.vand.trin[2].slut = "Begge kolber indeholdt 6 Cl⁻. Vandet fortynder prøven, men ændrer ikke antallet af Cl⁻. Derfor er forbruget det samme.";
    F.vand.faerdig = faerdigB(["A", "nB", "B"]);

    F.halv.trin = [haeldTrin(F.halv), titrerTrinB(),
        sammenlign(0, ["", "Kolbe B indeholder 3 Cl⁻ og kolbe A 6 Cl⁻. Der skal færre Ag⁺ til.", "Kolbe B indeholder halvt så mange Cl⁻ som kolbe A."], ["Halvt så stort", "Det samme som i A", "Dobbelt så stort"]),
        procent(1, ["Både massen af NaCl og massen af chips er halveret. Brøken er den samme.", "", "Der er halvt så meget NaCl i halvt så meget chips. Brøken er den samme."],
                "Masseprocenten er 1,40 % i begge kolber. Prøvens størrelse ændrer ikke masseprocenten.")];
    F.halv.trin[2].slut = "Kolbe B brugte 4,80 mL. Det er halvt så meget som kolbe A, fordi der var halvt så mange Cl⁻.";
    F.halv.faerdig = faerdigB(["A", "nB", "B", "pA", "pB"]);

    F.post.trin = [haeldTrin(F.post), titrerTrinB(),
        sammenlign(2, ["Buretten over kolbe B står under den stiplede linje. Der er løbet mere ned.", "Kolbe B indeholdt 7 Cl⁻ og kolbe A 6 Cl⁻. Der skal flere Ag⁺ til.", ""]),
        { type: "valg", spm: "Hvor kom den ekstra Cl⁻ i kolbe B fra?",
          start: function (s) { s.lysEkstra = true; },
          svar: [{ t: "Fra postevandet", ok: true },
                 { t: "Fra sølv(I)nitraten", forkl: "Sølv(I)nitrat indeholder ingen Cl⁻. Ag⁺ fælder Cl⁻." },
                 { t: "Fra indikatoren", forkl: "Indikatoren indeholder ingen Cl⁻. Den er også i kolbe A." }],
          hint: ["Den ekstra Cl⁻ havde en stiplet ring.", "Den eneste forskel er vandet.", "Postevand indeholder lidt Cl⁻."],
          efter: function (s) { s.lysEkstra = false; },
          slut: "Postevand indeholder lidt Cl⁻. Derfor bruges demineraliseret vand i en Mohrtitrering." },
        procent(2, ["Et større forbrug giver en større masse NaCl i beregningen.", "Kolbe B har et større forbrug end kolbe A. Så giver beregningen en anden masseprocent.", ""],
                "Masseprocenten bliver 1,64 % i stedet for 1,40 %. Den er for høj.")];
    F.post.faerdig = faerdigB(["A", "nB", "B", "pA", "pB"]);

    F.spild.trin = [haeldTrin(F.spild), titrerTrinB(),
        sammenlign(0, ["", "Buretten over kolbe B står over den stiplede linje. Der er løbet mindre ned.", "Der kom færre Cl⁻ i kolbe B, fordi lidt af prøven blev spildt."]),
        procent(0, ["", "Kolbe B har et mindre forbrug end kolbe A. Så giver beregningen en anden masseprocent.", "Et mindre forbrug giver en mindre masse NaCl i beregningen."],
                "Der regnes med 2,00 g chips, men der kom mindre i kolben. Masseprocenten bliver 1,17 %. Den er for lav.")];
    F.spild.faerdig = faerdigB(["A", "nB", "B", "pA", "pB"]);

    NK.Data = D;
}());
