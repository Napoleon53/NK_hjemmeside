/* =====================================================================
   data.js - opgaverne paa de tre faner (runde T30, 5. dec. 2026)

   Bogen er B6.6 Titrering af en svag syre: ethansyre 0,100 M med 0,100 M
   NaOH (pH 2,88, 4,76, 8,73 og 11,96), ammoniak med saltsyre (pKₛ 9,25)
   og indikatorerne fra bogens tabel. Ingen x i syre/base (Niels 25. nov.).
   Fane 1 er fuldt stilladseret: kun valg mellem tre (R12).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    var HANE_HINT = ["Natriumhydroxid står i buretten.", "Hanen nederst på buretten har en gul ramme.", "Klik på hanen."];
    function hane(spm, V, hint) {
        return { type: "handling", spm: spm, el: "hane", boble: "Klik",
            maal: function (s) { return s.naaet(V); },
            klik: function (s) { s.til(V); },
            goer: function (s) { s.til(V); },
            seIgen: function (s) { s.seIgen(); },
            hint: hint || HANE_HINT };
    }

    /* ===================== Fane 1: Titrerkurven ===================== */
    D.KURVE_OPG = [
        { id: "start", navn: "Før titreringen",
          trin: [
              { type: "handling", spm: "Mål pH i ethansyren, før der er tilsat natriumhydroxid.", el: "phmeter", boble: "Klik",
                maal: function (s) { return s.pH0; }, goer: function (s) { s.maalPH(); },
                hint: ["pH-metret står til højre for bægerglasset.", "pH-metret har en gul ramme.", "Klik på pH-metret."] },
              { type: "valg", spm: "Hvad er der i bægerglasset før titreringen?",
                start: function (s) { s.spm = 0; },
                svar: [{ t: "Kun den svage syre", ok: true },
                       { t: "Syren og dens base", forkl: "Der er endnu ikke tilsat hydroxid, så ingen ethansyre er omdannet til ethanoat." },
                       { t: "En stærk syre", forkl: "Ethansyre er en svag syre. Luppen viser, at alle molekylerne stadig er CH₃COOH." }],
                hint: ["Se i luppen.", "Ethansyre har pKₛ 4,76.", "Der er endnu ikke tilsat natriumhydroxid."],
                til: "omr0", flyvTekst: "kun den svage syre",
                efter: function (s) { s.omr[0] = true; s.spm = -1; },
                slut: "Før titreringen er der kun den svage syre i bægerglasset, og pH er 2,88." },
              { type: "valg", spm: "Hvordan beregnes pH i ethansyren før titreringen?",
                svar: [{ t: "Med genvejen for en svag syre", ok: true },
                       { t: "Med pufferligningen", forkl: "Pufferligningen kræver både syren og dens korresponderende base. Før titreringen er der kun syren." },
                       { t: "Med pH = −log(0,100)", forkl: "Det gælder kun en stærk syre. Ethansyre har kun afgivet få hydroner, så pH er 2,88 og ikke 1,00." }],
                hint: ["Bægerglasset indeholder kun ethansyre.", "Ethansyre er en svag syre.", "Genvejen er pH = ½ · (pKₛ − log cₛ)."],
                slut: "Genvejen for en svag syre giver pH = ½ · (4,76 − log(0,100)) = 2,88." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "puffer", navn: "Puffersystemet",
          trin: [
              hane("Tilsæt 12,5 mL natriumhydroxid til ethansyren.", 12.5),
              { type: "valg", spm: "Hvad sker der med OH⁻ fra buretten i bægerglasset?",
                svar: [{ t: "Den optager en hydron fra CH₃COOH", ok: true },
                       { t: "Den bliver i bægerglasset", forkl: "OH⁻ er en stærk base, så reaktionen med ethansyre forløber fuldstændig. Luppen viser ingen OH⁻." },
                       { t: "Den afgiver en hydron til CH₃COOH", forkl: "OH⁻ er en base og optager en hydron. Ethansyre afgiver hydronen og bliver til CH₃COO⁻." }],
                hint: ["OH⁻ er en stærk base.", "En base optager en hydron.", "Luppen viser CH₃COO⁻, men ingen OH⁻."],
                slut: "CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O. Hver OH⁻ omdanner ét molekyle ethansyre til en ethanoat-ion." },
              { type: "valg", spm: "Hvor stor en del af ethansyren er omdannet til ethanoat ved 12,5 mL?",
                svar: [{ t: "Halvdelen", ok: true },
                       { t: "Det hele", forkl: "Det sker først ved 25,0 mL. Syren og natriumhydroxiden har samme koncentration, så der skal 25,0 mL til de 25,0 mL syre." },
                       { t: "En fjerdedel", forkl: "Luppen viser 4 CH₃COO⁻ og 4 CH₃COOH. Halvdelen af molekylerne er omdannet." }],
                hint: ["Se i luppen.", "Tæl CH₃COO⁻ og CH₃COOH.", "Der skal 25,0 mL natriumhydroxid til at omdanne al syren."],
                slut: "Ved 12,5 mL er halvdelen af ethansyren omdannet. Luppen viser 4 CH₃COO⁻ og 4 CH₃COOH." },
              { type: "valg", spm: "Hvad kaldes en opløsning med både CH₃COOH og CH₃COO⁻?",
                start: function (s) { s.spm = 1; },
                svar: [{ t: "Et puffersystem", ok: true },
                       { t: "En neutral opløsning", forkl: "pH er 4,76, så opløsningen er sur. En svag syre sammen med dens korresponderende base er et puffersystem." },
                       { t: "En stærk base", forkl: "CH₃COO⁻ er en svag base. Sammen med syren danner den et puffersystem." }],
                hint: ["CH₃COOH er en svag syre.", "CH₃COO⁻ er syrens korresponderende base.", "Blandingen holder pH næsten konstant."],
                til: "omr1", flyvTekst: "et puffersystem",
                efter: function (s) { s.omr[1] = true; s.spm = -1; },
                slut: "Syren og dens korresponderende base danner et puffersystem, som holder pH næsten konstant. Derfor er kurven næsten vandret her." },
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "puflig", navn: "Pufferligningen",
          trin: [
              { type: "valg", spm: "Hvilken ligning beregner pH i et puffersystem?",
                start: function (s) { s.puf = 1; },
                svar: [{ t: "Pufferligningen", ok: true },
                       { t: "Genvejen for en svag syre", forkl: "Genvejen gælder kun, når der er syren alene. Her er både syren og dens korresponderende base." },
                       { t: "pH = 14 − pOH", forkl: "Den bruges, når [OH⁻] er kendt. Her er der en svag syre og dens korresponderende base, altså et puffersystem." }],
                hint: ["Bægerglasset er et puffersystem.", "Der er både CH₃COOH og CH₃COO⁻.", "Ligningen har både syren og basen med."],
                til: "puf_lig", flyvTekst: "Pufferligningen",
                efter: function (s) { s.puf = 2; },
                slut: "I et puffersystem beregnes pH med pufferligningen. Den står nu over kurven." },
              { type: "valg", spm: "Hvad er brøken {[CH₃COO⁻]|[CH₃COOH]} ved 12,5 mL?", fastOrden: true,
                start: function (s) { s.puf = 3; },
                svar: [{ t: "0,5", forkl: "Luppen viser 4 CH₃COO⁻ og 4 CH₃COOH. Brøken er {4|4} = 1." },
                       { t: "1", ok: true },
                       { t: "2", forkl: "Luppen viser 4 CH₃COO⁻ og 4 CH₃COOH. Brøken er {4|4} = 1." }],
                hint: ["Tæl CH₃COO⁻ i luppen.", "Tæl CH₃COOH i luppen.", "Der er lige mange af dem."],
                til: "puf_b", efter: function (s) { s.puf = 4; },
                slut: "Halvdelen af ethansyren er omdannet. Der er lige meget CH₃COO⁻ og CH₃COOH, så brøken er 1." },
              { type: "valg", spm: "Hvad er log(1)?", fastOrden: true,
                start: function (s) { s.puf = 5; },
                svar: [{ t: "0", ok: true },
                       { t: "1", forkl: "log(10) = 1. Men 10⁰ = 1, så log(1) = 0." },
                       { t: "10", forkl: "log(1) er den potens, 10 skal opløftes i for at give 1. 10⁰ = 1, så log(1) = 0." }],
                hint: ["log(10) = 1.", "10⁰ = 1.", "Prøv log(1) på lommeregneren."],
                til: "puf_l", efter: function (s) { s.puf = 6; },
                slut: "log(1) = 0, så pH = 4,76 + 0 = 4,76." },
              { type: "valg", spm: "Hvad gælder for pH, når der er lige meget syre og base?",
                start: function (s) { s.spmPKs = true; },
                svar: [{ t: "pH = pKₛ", ok: true },
                       { t: "pH = 7", forkl: "pH er 4,76, så opløsningen er sur. Pufferligningen giver pH = pKₛ + 0." },
                       { t: "pH = pKₛ + 1", forkl: "log(1) er 0, ikke 1. Pufferligningen giver pH = pKₛ + 0." }],
                hint: ["Se den sidste linje på arket.", "4,76 er ethansyrens pKₛ.", "pH = pKₛ + 0."],
                til: "pks", flyvTekst: "pH = pKₛ = 4,76",
                efter: function (s) { s.spmPKs = false; s.pKs = true; },
                slut: "Når halvdelen af syren er omdannet, er pH = pKₛ. Punktet hedder halvækvivalenspunktet, og her kan syrens pKₛ aflæses på kurven." }
          ],
          faerdig: function (s) { s.saetOp(2); } },

        { id: "ae", navn: "Ækvivalenspunktet",
          trin: [
              hane("Tilsæt natriumhydroxid, til der i alt er tilsat 25,0 mL.", 25),
              { type: "valg", spm: "Hvorfor stiger pH så brat lige før 25,0 mL?",
                svar: [{ t: "Puffersystemet er opbrugt", ok: true },
                       { t: "Hanen løber hurtigere", forkl: "Hanen løber lige hurtigt hele tiden. pH stiger brat, fordi der ikke er mere ethansyre til at optage OH⁻." },
                       { t: "Der dannes mere ethansyre", forkl: "Ethansyre bliver brugt, ikke dannet. Ved 25,0 mL er al ethansyren omdannet." }],
                hint: ["Se i luppen, hvad der er tilbage af CH₃COOH.", "Puffersystemet kræver både syren og basen.", "Ved 25,0 mL er al ethansyren omdannet."],
                slut: "Ved ækvivalenspunktet er al ethansyren omdannet, og puffersystemet er opbrugt. Få dråber natriumhydroxid ændrer derfor pH flere enheder." },
              { type: "valg", spm: "Hvad er der i bægerglasset i ækvivalenspunktet?",
                start: function (s) { s.spm = 2; },
                svar: [{ t: "Kun den svage base", ok: true },
                       { t: "Den svage syre", forkl: "Al ethansyren er omdannet til ethanoat. Luppen viser kun CH₃COO⁻." },
                       { t: "Overskud af OH⁻", forkl: "Der er tilsat præcis lige så meget OH⁻, som der var syre. Overskuddet kommer først efter 25,0 mL." }],
                hint: ["Se i luppen.", "CH₃COO⁻ er ethansyrens korresponderende base.", "Ethanoat er en svag base."],
                til: "omr2", flyvTekst: "kun den svage base",
                efter: function (s) { s.omr[2] = true; s.spm = -1; },
                slut: "I ækvivalenspunktet er der kun ethanoat, som er en svag base. Derfor er pH over 7, nemlig 8,73." }
          ],
          faerdig: function (s) { s.saetOp(3); } },

        { id: "efter", navn: "Efter ækvivalenspunktet",
          trin: [
              hane("Tilsæt natriumhydroxid, til der i alt er tilsat 30,0 mL.", 30),
              { type: "valg", spm: "Hvad bestemmer pH efter ækvivalenspunktet?",
                start: function (s) { s.spm = 3; },
                svar: [{ t: "Overskuddet af OH⁻", ok: true },
                       { t: "Ethanoat-ionerne", forkl: "Ethanoat er så svag en base, at bidraget til pH er ubetydeligt i forhold til overskuddet af hydroxid." },
                       { t: "Ethansyren", forkl: "Al ethansyren blev omdannet ved 25,0 mL. Luppen viser ingen CH₃COOH." }],
                hint: ["Se i luppen, hvad der er kommet til.", "OH⁻ er en stærk base.", "Der er tilsat 5,0 mL natriumhydroxid mere end ved ækvivalenspunktet."],
                til: "omr3", flyvTekst: "overskud af OH⁻",
                efter: function (s) { s.omr[3] = true; s.spm = -1; },
                slut: "Efter ækvivalenspunktet bestemmer overskuddet af hydroxid pH, som er 11,96 ved 30,0 mL." },
              { type: "valg", spm: "Hvilket volumen skal bruges, når [OH⁻] beregnes ved 30,0 mL?",
                svar: [{ t: "55,0 mL", ok: true },
                       { t: "5,0 mL", forkl: "5,0 mL er overskuddet af natriumhydroxid. Hydroxidionerne fordeles i hele bægerglasset, 25,0 mL + 30,0 mL." },
                       { t: "30,0 mL", forkl: "Det samlede volumen er ethansyren og natriumhydroxiden tilsammen, 25,0 mL + 30,0 mL." }],
                hint: ["Hydroxidionerne fordeles i hele bægerglasset.", "Bægerglasset indeholdt 25,0 mL ethansyre fra start.", "Læg det tilsatte volumen til."],
                slut: "Det samlede volumen er 25,0 mL + 30,0 mL = 55,0 mL. Det giver [OH⁻] = 0,0091 M og pH 11,96." }
          ],
          faerdig: function (s) { s.saetOp(4); } }
    ];

    /* ===================== Fane 2: Ukendt syre ===================== */
    function naer(v, m) { return Math.abs(v - m) <= Math.abs(m) * 0.02; }
    D.UKENDT_OPG = [
        { id: "konc", navn: "Koncentrationen",
          trin: [
              { type: "handling", spm: "Titrer 25,0 mL af den ukendte syre med natriumhydroxid.", el: "hane", boble: "Klik",
                maal: function (s) { return s.titreret(); }, goer: function (s) { s.titrer(); }, seIgen: function (s) { s.seIgen(); },
                hint: HANE_HINT },
              { type: "handling", erSvar: true, spm: "Klik på ækvivalenspunktet på titrerkurven.", el: "kurve", boble: "Klik",
                start: function (s) { s.klikMaal = "ae"; s.vis([]); },
                maal: function (s) { return s.ae; }, goer: function (s) { s.ae = true; },
                hint: ["Ækvivalenspunktet ligger på det lodrette spring.", "Find midten af springet, hvor kurven er stejlest.", "Klik på kurven lidt over 18 mL."],
                efter: function (s) { s.klikMaal = ""; s.vis(["V"]); },
                slut: "Ækvivalenspunktet ligger midt på springet ved 18,4 mL natriumhydroxid." },
              { type: "felt", spm: "Beregn stofmængden af hydroxid, der er tilsat i ækvivalenspunktet.",
                start: function (s) { s.vis(["V", "n"], "n"); },
                pre: "*n*(OH⁻) =", enhed: function (s) { return s.enh; },
                facit: function (s) { return s.mmol() ? 1.84 : 0.00184; }, tol: 0.01,
                fejl: function (v, s) {
                    if (s.mmol() && naer(v, 0.00184)) return "0,00184 er stofmængden i mol. Feltet er i mmol, så skriv 1,84. Du kan også vælge mol øverst på arket.";
                    if (!s.mmol() && naer(v, 1.84)) return "1,84 er stofmængden i mmol. Feltet er i mol, så skriv 0,00184. Du kan også vælge mmol øverst på arket.";
                    if (naer(v, 18.4) || naer(v, 0.0184)) return "Gang også med koncentrationen af natriumhydroxid, 0,100 M.";
                    return "";
                },
                hint: function (s) {
                    return ["Brug n = c · V for natriumhydroxid.",
                        s.mmol() ? "Med mmol skal volumenet være i mL, 18,4 mL." : "Med mol skal volumenet være i liter, 18,4 mL = 0,0184 L.",
                        s.mmol() ? "n(OH⁻) = 0,100 M · 18,4 mL." : "n(OH⁻) = 0,100 M · 0,0184 L."];
                },
                til: "n", efter: function (s) { s.spm = ""; },
                slut: function (s) { return "Der er tilsat " + s.nTekst(0.00184) + " hydroxid, når ækvivalenspunktet er nået."; } },
              { type: "valg", spm: "Hvor stor er stofmængden af syre fra start?", fastOrden: true,
                start: function (s) { s.vis(["V", "n", "nS"], "nS"); },
                svar: [{ t: function (s) { return s.nTekst(0.00092); }, forkl: "Det er det halve. Hver OH⁻ omdanner ét syremolekyle, så antalsforholdet er 1 : 1." },
                       { t: function (s) { return s.nTekst(0.00184); }, ok: true },
                       { t: function (s) { return s.nTekst(0.00368); }, forkl: "Det er det dobbelte. Hver OH⁻ omdanner ét syremolekyle, så antalsforholdet er 1 : 1." }],
                hint: ["I ækvivalenspunktet er syren netop omsat.", "Hver OH⁻ omdanner ét syremolekyle.", "Stofmængden af syre er lig med stofmængden af tilsat hydroxid."],
                til: "nS", efter: function (s) { s.spm = ""; },
                slut: "I ækvivalenspunktet er stofmængden af tilsat hydroxid lig med stofmængden af syre fra start." },
              { type: "felt", spm: "Beregn koncentrationen af den ukendte syre.",
                start: function (s) { s.vis(["V", "n", "nS", "c"], "c"); },
                pre: "*c*(syre) =", enhed: "M", facit: 0.0736, tol: 0.01,
                fejl: function (v, s) {
                    if (naer(v, 0.00184 / 0.0434)) return "Brug syrens eget volumen, 25,0 mL. Det er det volumen, syren var opløst i fra start.";
                    if (naer(v, 73.6)) return s.mmol() ? "Med mmol skal volumenet være i mL, 25,0 mL." : "Volumenet skal være i liter, 25,0 mL = 0,0250 L.";
                    if (naer(v, 0.0000736)) return "Med mol skal volumenet være i liter, 25,0 mL = 0,0250 L.";
                    if (naer(v, 0.1)) return "0,100 M er koncentrationen af natriumhydroxid. Brug syrens stofmængde og syrens volumen.";
                    return "";
                },
                hint: function (s) {
                    return ["Brug c = {n|V} for syren.",
                        s.mmol() ? "Med mmol skal volumenet være i mL, 25,0 mL." : "Syrens volumen er 25,0 mL = 0,0250 L.",
                        s.mmol() ? "c(syre) = {1,84 mmol|25,0 mL}." : "c(syre) = {0,00184 mol|0,0250 L}."];
                },
                til: "c", efter: function (s) { s.spm = ""; },
                slut: "Den ukendte syre har koncentrationen 0,0736 M." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "navn", navn: "Syrens navn",
          trin: [
              { type: "felt", spm: "Beregn volumenet af natriumhydroxid i halvækvivalenspunktet.",
                start: function (s) { s.vis(["c", "Vh"], "Vh"); },
                pre: "*V*½ =", enhed: "mL", facit: 9.2, tol: 0.01,
                fejl: function (v) {
                    if (naer(v, 36.8)) return "Halvækvivalenspunktet ligger ved det halve volumen, ikke det dobbelte.";
                    if (naer(v, 12.5)) return "12,5 mL var halvækvivalenspunktet for ethansyre på fane 1. Her er volumenet i ækvivalenspunktet 18,4 mL.";
                    return "";
                },
                hint: ["Halvækvivalenspunktet ligger ved halvdelen af volumenet i ækvivalenspunktet.", "Volumenet i ækvivalenspunktet er 18,4 mL.", "Divider 18,4 mL med 2."],
                til: "Vh", efter: function (s) { s.spm = ""; },
                slut: "Halvækvivalenspunktet ligger ved 9,20 mL. Her er halvdelen af syren omdannet." },
              { type: "handling", erSvar: true, spm: "Klik på halvækvivalenspunktet på titrerkurven.", el: "kurve", boble: "Klik",
                start: function (s) { s.klikMaal = "halv"; },
                maal: function (s) { return s.halv; }, goer: function (s) { s.halv = true; },
                hint: ["Halvækvivalenspunktet ligger ved 9,20 mL.", "Find 9,20 mL på førsteaksen, og gå lodret op til kurven.", "Klik på kurven lige før 10 mL."],
                efter: function (s) { s.klikMaal = ""; },
                slut: function (s) { return "Halvækvivalenspunktet ligger ved 9,20 mL, og pH er her " + NK.tal(s.pHh, 2) + "."; } },
              { type: "valg", spm: "Hvad er den ukendte syres pKₛ?", fastOrden: true,
                start: function (s) { s.vis(["c", "Vh", "pKs"], "pKs"); },
                svar: [{ t: function (s) { return NK.tal(s.pHh, 2); }, ok: true },
                       { t: function (s) { return NK.tal(s.pHae, 2); }, forkl: "Det er pH i ækvivalenspunktet. pKₛ aflæses i halvækvivalenspunktet." },
                       { t: "9,20", forkl: "9,20 er volumenet i mL. pKₛ er pH i halvækvivalenspunktet." }],
                hint: ["Syren og dens base er der i lige store mængder i halvækvivalenspunktet.", "Så er pH = pKₛ.", "Aflæs pH ved halvækvivalenspunktet."],
                til: "pKs", efter: function (s) { s.spm = ""; },
                slut: function (s) { return "I halvækvivalenspunktet er pH = pKₛ, så syrens pKₛ er " + NK.tal(s.pHh, 2) + "."; } },
              { type: "valg", spm: "Hvilken syre er den ukendte syre?",
                start: function (s) { s.vis(["c", "Vh", "pKs", "tabel", "navn"], "navn"); },
                svar: [{ t: "Methansyre", ok: true },
                       { t: "Ethansyre", forkl: "Ethansyre har pKₛ 4,76. Find den syre i tabellen, der har pKₛ tættest på den aflæste." },
                       { t: "Hydrogenfluorid", forkl: "Hydrogenfluorid har pKₛ 3,17. Find den syre i tabellen, der har pKₛ tættest på den aflæste." }],
                hint: ["Sammenlign den aflæste pKₛ med tabellen.", "Find den syre, hvis pKₛ er tættest på.", "Methansyre har pKₛ 3,75."],
                til: "navn", flyvTekst: "methansyre", efter: function (s) { s.spm = ""; },
                slut: "Den ukendte syre er 0,0736 M methansyre. Titreringen viser både syrens koncentration og syrens identitet." }
          ],
          faerdig: function (s) { s.saetOp(1); } }
    ];

    /* ===================== Fane 3: Indikatoren ===================== */
    function dryp(id, spm, navn) {
        return { type: "handling", spm: spm, el: "fl_" + id, boble: "Klik",
            maal: function (s) { return s.ind === id; }, goer: function (s) { s.dryp(id); },
            hint: ["Dråbeflasken med " + navn + " står ved siden af bægerglasset.", "Dråbeflasken har en gul ramme.", "Klik på dråbeflasken."] };
    }
    function titrer(spm, hint) {
        return { type: "handling", spm: spm, el: "hane", boble: "Klik",
            maal: function (s) { return s.titreret(); }, goer: function (s) { s.titrer(); }, seIgen: function (s) { s.seIgen(); },
            hint: hint || HANE_HINT };
    }
    D.IND_OPG = [
        { id: "mo", navn: "Methylorange",
          trin: [
              dryp("mo", "Tilsæt methylorange til ethansyren.", "methylorange"),
              titrer("Titrer ethansyren med natriumhydroxid."),
              { type: "valg", spm: "Hvornår skiftede methylorange farve?", fastOrden: true,
                svar: [{ t: "Længe før ækvivalenspunktet", ok: true },
                       { t: "I ækvivalenspunktet", forkl: "Methylorange skifter ved pH 3,1 til 4,4. Ethansyren når pH 4,4 efter få mL natriumhydroxid." },
                       { t: "Efter ækvivalenspunktet", forkl: "Farveskiftet ligger ved få mL, længe før 25,0 mL." }],
                hint: ["Find punktet med farveskiftet på kurven.", "Ækvivalenspunktet ligger ved 25,0 mL.", "Farveskiftet ligger ved få mL."],
                slut: "Methylorange skiftede farve, længe før al ethansyren var omdannet. Den passer ikke til titreringen af ethansyre." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "pp", navn: "Phenolphthalein",
          trin: [
              dryp("pp", "Tilsæt phenolphthalein til en ny portion ethansyre.", "phenolphthalein"),
              titrer("Titrer ethansyren med natriumhydroxid."),
              { type: "valg", spm: "Hvorfor passer phenolphthalein til titreringen af ethansyre?",
                svar: [{ t: "Omslaget ligger i springet", ok: true },
                       { t: "Den skifter ved pH 7", forkl: "Phenolphthalein skifter ved pH 8,2 til 10,0. Det er netop i springet for ethansyre." },
                       { t: "Den er en stærk base", forkl: "En indikator er selv en svag syre. Det afgørende er, at omslagsområdet ligger i springet." }],
                hint: ["Se, hvor phenolphthaleins bånd ligger på kurven.", "Springet går fra ca. pH 7 til ca. pH 11.", "Båndet 8,2 til 10,0 ligger inde i springet."],
                slut: "Phenolphthaleins omslagsområde, 8,2 til 10,0, ligger i springet. Farven skifter derfor i ækvivalenspunktet." }
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "nh3", navn: "Ammoniak",
          trin: [
              titrer("Titrer 25,0 mL 0,100 M ammoniak med 0,100 M saltsyre.", ["Saltsyre står i buretten.", "Hanen nederst på buretten har en gul ramme.", "Klik på hanen."]),
              { type: "valg", spm: "Hvorfor er pH under 7 i ækvivalenspunktet for ammoniak?",
                svar: [{ t: "NH₄⁺ er en svag syre", ok: true },
                       { t: "Ammoniak er en stærk base", forkl: "Ammoniak er en svag base. I ækvivalenspunktet er al ammoniakken omdannet til NH₄⁺." },
                       { t: "Der er overskud af H₃O⁺", forkl: "Overskuddet af oxoniumioner kommer først efter 25,0 mL." }],
                hint: ["NH₃ + H₃O⁺ → NH₄⁺ + H₂O.", "I ækvivalenspunktet er al ammoniakken omdannet.", "NH₄⁺ er ammoniaks korresponderende syre."],
                slut: "I ækvivalenspunktet er der kun ammonium, NH₄⁺, som er en svag syre. Derfor er pH under 7." },
              { type: "valg", spm: "Hvilken indikator passer til titreringen af ammoniak?",
                start: function (s) { s.baand = ["mr", "btb", "pp"]; },
                svar: [{ t: "Methylrødt", ok: true },
                       { t: "Bromthymolblåt", forkl: "Bromthymolblåt skifter ved 6,0 til 7,6, lidt før springet." },
                       { t: "Phenolphthalein", forkl: "Phenolphthalein skifter ved 8,2 til 10,0, længe før al ammoniakken er omdannet." }],
                hint: ["Indikatorens bånd skal ligge i springet.", "Springet ligger under pH 7.", "Methylrødt skifter ved 4,4 til 6,2."],
                efter: function (s) { s.lysBaand = "mr"; },
                slut: "Methylrødts omslagsområde, 4,4 til 6,2, ligger i springet for ammoniak." },
              { type: "valg", spm: "Hvad er pH i halvækvivalenspunktet ved 12,5 mL saltsyre?",
                start: function (s) { s.hv = true; },
                svar: [{ t: "pKₛ for NH₄⁺", ok: true },
                       { t: "pH i ækvivalenspunktet", forkl: "Ækvivalenspunktet ligger ved 25,0 mL. Halvækvivalenspunktet ligger ved 12,5 mL." },
                       { t: "pKₛ for HCl", forkl: "Saltsyre er en stærk syre med pKₛ −7. Kurven viser pKₛ for ammoniaks korresponderende syre, NH₄⁺." }],
                hint: ["I halvækvivalenspunktet er der lige meget NH₃ og NH₄⁺.", "Det er et puffersystem af NH₄⁺ og NH₃.", "pH = pKₛ for syren i puffersystemet."],
                slut: "pH 9,25 er pKₛ for ammonium, NH₄⁺. Ammoniaks egen styrke findes som 14,00 − 9,25 = 4,75." }
          ],
          faerdig: function (s) { s.saetOp(2); } },

        { id: "x", navn: "Syre X", frivillig: true, knap: "Udfordring →",
          trin: [
              titrer("Titrer 25,0 mL 0,100 M af syre X med natriumhydroxid."),
              { type: "valg", spm: "Er syre X en stærk eller en svag syre?",
                svar: [{ t: "En stærk syre", ok: true },
                       { t: "En svag syre", forkl: "En svag syre har en kurve, der stiger hurtigt i begyndelsen og flader ud ved pKₛ. Syre X begynder ved pH 1,00 med en flad og lav kurve." },
                       { t: "En svag base", forkl: "pH stiger, når der tilsættes natriumhydroxid, så syre X er en syre." }],
                hint: ["Se på pH fra start.", "Se på pH i ækvivalenspunktet.", "En stærk syre har lav pH fra start og pH 7 i ækvivalenspunktet."],
                slut: "Syre X begynder ved pH 1,00, kurven er flad og lav, og pH er 7 i ækvivalenspunktet. Syre X er en stærk syre." },
              { type: "valg", spm: "Hvorfor kan pKₛ for syre X ikke aflæses på kurven?",
                svar: [{ t: "Alle molekylerne har afgivet en hydron", ok: true },
                       { t: "Kurven har intet spring", forkl: "Kurven har et stort spring ved 25,0 mL." },
                       { t: "Der er tilsat for lidt base", forkl: "Der er tilsat 40 mL natriumhydroxid, mere end nok til ækvivalenspunktet." }],
                hint: ["pKₛ aflæses i halvækvivalenspunktet, hvor der er et puffersystem.", "Et puffersystem kræver syremolekyler, der ikke har afgivet hydronen.", "En stærk syre reagerer fuldstændigt med vand."],
                slut: "I en stærk syre har alle molekylerne afgivet en hydron til vand. Der er intet puffersystem, så pH i halvækvivalenspunktet er ikke pKₛ." }
          ],
          faerdig: function (s) { s.saetOp(3); } }
    ];
}());
