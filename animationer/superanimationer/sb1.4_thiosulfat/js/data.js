/* =====================================================================
   data.js - alle opgaver på de to faner

   Runde T24b (3. dec. 2026): kapløbet. Niels fandt det frustrerende selv at
   stoppe uret og vente, og sb1.1 og sb1.2 dækker allerede koncentration og
   10 °C-reglen. Nu hælder eleven syren i tre glas på én gang, urene stopper
   selv, og det langsomste glas tager ca. 5 s. Det nye her er metoden (samme
   mængde svovl, så tiden måler reaktionshastigheden), blandingen og forsøget
   ved forskellige temperaturer. Felterne i et trin er forklaret øverst i
   ../faelles/opgavemotor.js. Tallene er Kemibogens (B1.2 og B1.3).

   T24c (Niels): uret går i almindelig tid (20, 10 og 5 s), krydset forsvinder
   roligt under væsken, og kapløbet begynder med et spørgsmål, der præsenterer
   forsøget, før syren hældes i.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi;
    var D = {};

    function tus(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

    var KONC = [{ c: 0.10, navn: "Glas 1", linje2: "0,10 M S₂O₃²⁻" }, { c: 0.20, navn: "Glas 2", linje2: "0,20 M S₂O₃²⁻" }, { c: 0.40, navn: "Glas 3", linje2: "0,40 M S₂O₃²⁻" }];
    var VARM = [{ c: 0.10, T: 20, navn: "20 °C" }, { c: 0.10, T: 30, navn: "30 °C" }, { c: 0.10, T: 40, navn: "40 °C" }];
    var KOLD = [{ c: 0.10, T: 10, navn: "10 °C" }, { c: 0.10, T: 20, navn: "20 °C" }, { c: 0.10, T: 30, navn: "30 °C" }];

    /* De to trin i hvert kapløb: hæld syren i, og se krydsene forsvinde */
    function haeldTrin(spm, indl) {
        return { type: "handling", indl: indl, spm: spm || "Hæld syren i alle tre glas på én gang. Klik på et måleglas.",
                 el: function (s) { return s.F.startet ? null : "syre"; }, boble: "Hæld",
                 maal: function (s) { return s.F.startet && !s.iGang(); },
                 goer: function (s) { s.F.haeld(true); },
                 hint: ["Der står et måleglas med saltsyre ved hvert glas.", "Et klik på et af måleglassene hælder syren i alle tre glas.", "Klik på et af måleglassene med HCl."],
                 svarTekst: "Syren er hældt i alle tre glas. Uret er startet." };
    }
    function seTrin(spm) {
        return { type: "handling", se: true, spm: spm || "Se, hvilket kryds der forsvinder først. Uret stopper selv, når alle tre er væk.",
                 el: null,
                 maal: function (s) { return s.F.ur.stoppet && !s.iGang(); },
                 goer: function (s) { s.F.helt(); },
                 hint: ["Kig på krydsene under glassene.", "Væsken bliver uklar, og krydset bliver svagere.", "Tiden står under glasset, når dets kryds er væk."],
                 svarTekst: "Alle tre kryds er væk, og tiderne står under glassene." };
    }

    /* =====================================================================
       FANE 1: KONCENTRATION (fuldt stilladseret: kun valg og handlinger)
       ===================================================================== */
    D.KONC_OPG = [
        { id: "kaploeb", navn: "Kapløbet", glas: KONC,
          trin: [/* Forsøget præsenteres, før syren hældes i */
                 { type: "valg", indl: "Tre glas med thiosulfat og vand står hver på et papir med et kryds.",
                   spm: "Hvad er forskelligt i de tre glas?", fastOrden: true,
                   svar: [{ t: "Thiosulfatet", ok: true },
                          { t: "Saltsyren", forkl: "Alle tre måleglas har 5 mL af den samme saltsyre. Det er thiosulfatet, der er forskelligt." },
                          { t: "Temperaturen", forkl: "Alle tre glas er 20 °C. Det er koncentrationen af thiosulfat, der er forskellig." }],
                   hint: ["Se på etiketterne over glassene.", "S₂O₃²⁻ er thiosulfat.", "Glassene har 0,10, 0,20 og 0,40 M thiosulfat."],
                   til: "glas2",
                   slut: "Glassene har 0,10, 0,20 og 0,40 M thiosulfat. Alt andet er ens, så kun koncentrationen kan gøre en forskel." },
                 haeldTrin(),
                 seTrin(),
                 { type: "valg", spm: "Hvad gør væsken uklar?", fastOrden: true,
                   start: function (s) { s.saetLinjer(["skema?"]); },
                   svar: [{ t: "Fast svovl", ok: true },
                          { t: "Svovldioxid", forkl: "Svovldioxiden er opløst i vandet. Det er det faste svovl, der gør væsken uklar." },
                          { t: "Saltsyren", forkl: "Saltsyren er klar som vand. Det er det faste svovl, der gør væsken uklar." }],
                   hint: ["Se på reaktionsskemaet på arket.", "Et fast stof i en væske gør den uklar.", "Svovl dannes som et fast stof, S(s)."],
                   til: "S",
                   efter: function (s) { s.saetLinjer(["skema"]); },
                   slut: "Thiosulfat og syre danner fast svovl. Bittesmå korn af svovl gør væsken uklar, så krydset til sidst ikke kan ses." },
                 { type: "valg", spm: "Hvorfor forsvandt krydset først i glas 3?", fastOrden: true,
                   svar: [{ t: "Flest sammenstød pr. sekund", ok: true },
                          { t: "Mest syre", forkl: "Alle tre glas fik 5 mL af den samme saltsyre. Det er thiosulfatet, der er forskelligt." },
                          { t: "Højest temperatur", forkl: "Alle tre glas er 20 °C. Det er koncentrationen af thiosulfat, der er forskellig." }],
                   hint: ["Glas 3 har den største koncentration af thiosulfat.", "Jo flere partikler der er, jo oftere støder de sammen.", "Der er flest sammenstød pr. sekund i glas 3."],
                   til: "glas2",
                   slut: "Glas 3 har den største koncentration af thiosulfat. Så er der flest sammenstød pr. sekund, og svovlet dannes hurtigst." },
                 { type: "valg", spm: "Hvor meget svovl er der dannet i et glas, når krydset er væk?", fastOrden: true,
                   svar: [{ t: "Lige meget i alle tre glas", ok: true },
                          { t: "Mest i glas 3", forkl: "Glas 3 danner svovlet hurtigst, men krydset forsvinder ved den samme mængde svovl i alle tre glas." },
                          { t: "Mest i glas 1", forkl: "Glas 1 er længst tid om det, men krydset forsvinder ved den samme mængde svovl i alle tre glas." }],
                   hint: ["Krydset forsvinder, når væsken er uklar nok.", "Væsken er lige uklar i de tre glas, når krydset forsvinder.", "Det kræver den samme mængde svovl hver gang."],
                   til: "kryds0",
                   slut: "Krydset forsvinder, når der er dannet 1500 µM svovl. Mængden er den samme i alle tre glas, så tiden viser, hvor hurtigt svovlet dannes." }],
          faerdig: function (s) { s.helt(); s.saetLinjer(["skema"]); } },

        { id: "hastighed", navn: "Reaktionshastigheden", glas: KONC,
          foer: function (s) { s.helt(); s.vis = { v: [] }; },
          trin: [{ type: "valg", spm: "Hvad er reaktionshastigheden i glas 1?", fastOrden: true,
                   start: function (s) { s.vis.v[0] = "?"; s.saetLinjer(["v0?"]); },
                   svar: [{ t: function (s) { return s.v(0) + " µM/s"; }, ok: true },
                          { t: function (s) { return tus(1500 * s.dt(0)) + " µM/s"; }, forkl: "Du har ganget. Reaktionshastigheden er svovlet divideret med tiden." },
                          { t: function (s) { return K.k2(s.dt(0) / 1500, 3) + " µM/s"; }, forkl: "Brøken er vendt om. De 1500 µM svovl står i tælleren, og tiden står i nævneren." }],
                   hint: ["Krydset forsvinder, når der er dannet 1500 µM svovl.", "Reaktionshastigheden er svovlet divideret med tiden.", function (s) { return "Regn 1500 µM divideret med " + K.k2(s.dt(0), 1) + " s."; }],
                   til: "vr",
                   efter: function (s) { s.vis.v[0] = 1; s.saetLinjer(["v0"]); },
                   slut: function (s) { return "Der dannes " + s.v(0) + " µM svovl pr. sekund i glas 1. Det er reaktionshastigheden."; } },
                 { type: "valg", indl: "Tiden i glas 3 er 4 gange så kort som i glas 1.", spm: "Hvad er reaktionshastigheden i glas 3?", fastOrden: true,
                   start: function (s) { s.vis.v[2] = "?"; },
                   svar: [{ t: function (s) { return s.v(2) + " µM/s"; }, ok: true },
                          { t: function (s) { return s.v(0) + " µM/s"; }, forkl: "Det er reaktionshastigheden i glas 1. Glas 3 danner svovlet hurtigere." },
                          { t: function (s) { return Math.round(s.v(0) / 4) + " µM/s"; }, forkl: "Kortere tid betyder større reaktionshastighed. Svovlet dannes 4 gange så hurtigt." }],
                   hint: ["Den samme mængde svovl dannes på 4 gange så kort tid.", "Så dannes der 4 gange så meget svovl pr. sekund.", function (s) { return "Regn " + s.v(0) + " µM/s · 4."; }],
                   til: "v2",
                   efter: function (s) { s.vis.v[2] = 1; s.vis.v[1] = 1; s.saetLinjer(["v0", "v2"]); },
                   slut: function (s) { return "*v* = {1500 µM|" + K.k2(s.dt(2), 1) + " s} = " + s.v(2) + " µM/s. Glas 2 i midten har " + s.v(1) + " µM/s."; } },
                 { type: "valg", spm: "Hvad gør dobbelt så stor koncentration ved reaktionshastigheden?", fastOrden: true,
                   svar: [{ t: "Den fordobles", ok: true },
                          { t: "Den halveres", forkl: "Det er tiden, der halveres. Kortere tid betyder større reaktionshastighed." },
                          { t: "Den bliver 4 gange så stor", forkl: "Det sker fra glas 1 til glas 3, hvor koncentrationen bliver 4 gange så stor." }],
                   hint: ["Glas 2 har dobbelt så stor koncentration som glas 1.", "Sammenlign reaktionshastighederne under glas 1 og glas 2.", function (s) { return s.v(0) + " µM/s og " + s.v(1) + " µM/s."; }],
                   slut: "Reaktionshastigheden stiger i samme forhold som koncentrationen af thiosulfat." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; s.saetLinjer(["v0", "v2"]); } },

        { id: "bland", navn: "Blandingen", glas: KONC,
          foer: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; s.saetLinjer(["opskrift"]); },
          trin: [{ type: "valg", spm: "Hvor stort er volumenet i glas 2?", fastOrden: true,
                   start: function (s) { s.tilfoej("V?"); s.g(1).linje2 = "?"; s.g(1).linje2Spm = true; },
                   svar: [{ t: "50 mL", ok: true },
                          { t: "45 mL", forkl: "45 mL er thiosulfat og vand. Syren kommer også i glasset." },
                          { t: "25 mL", forkl: "25 mL er kun vandet. Thiosulfatet og syren kommer også i glasset." }],
                   hint: ["Glasset får thiosulfat, vand og syre.", "Læg de tre volumener sammen.", "20 mL + 25 mL + 5 mL."],
                   til: "V",
                   efter: function (s) { s.erstat("V?", "V"); },
                   slut: "Volumenet er 20 mL + 25 mL + 5 mL = 50 mL. Alle tre glas har 50 mL." },
                 { type: "valg", spm: "Hvad er koncentrationen af thiosulfat i glas 2?", fastOrden: true,
                   start: function (s) { s.saetLinjer(["V", "c?"]); s.g(1).linje2 = "?"; s.g(1).linje2Spm = true; },
                   svar: [{ t: "0,20 M", ok: true },
                          { t: "0,50 M", forkl: "0,50 M er koncentrationen i måleglasset. Thiosulfatet fordeles i alle 50 mL." },
                          { t: "0,40 M", forkl: "Thiosulfatet fordeles i alle 50 mL, ikke kun i de 25 mL vand." }],
                   hint: ["Thiosulfatet fra måleglasset fordeles i hele glasset.", "De 20 mL fordeles i 50 mL.", "Regn 0,50 M · {20 mL|50 mL}."],
                   til: "c",
                   efter: function (s) { s.erstat("c?", "c"); s.g(1).linje2 = "0,20 M S₂O₃²⁻"; s.g(1).linje2Spm = false; },
                   slut: "[S₂O₃²⁻] = 0,50 M · {20 mL|50 mL} = 0,20 M. Thiosulfatet er fortyndet 2,5 gange." },
                 { type: "valg", spm: "Hvor mange mL 0,50 M thiosulfat skal der i glas 1 med 0,10 M?", fastOrden: true,
                   start: function (s) { s.saetLinjer(["c", "c1?"]); },
                   svar: [{ t: "10 mL", ok: true },
                          { t: "20 mL", forkl: "20 mL giver 0,20 M som i glas 2. Glas 1 skal have halvt så stor koncentration." },
                          { t: "5 mL", forkl: "5 mL i 50 mL giver 0,05 M. Det er halvt så meget som i glas 1." }],
                   hint: ["Glas 1 skal have halvt så stor koncentration som glas 2.", "Halvt så meget thiosulfat i de samme 50 mL giver halvt så stor koncentration.", "Det halve af 20 mL."],
                   til: "V1",
                   efter: function (s) { s.erstat("c1?", "c1"); },
                   slut: "0,50 M · {10 mL|50 mL} = 0,10 M. Glas 1 har 10 mL thiosulfat, 35 mL vand og 5 mL syre." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; s.saetLinjer(["c", "c1"]); } }
    ];
    D.KONC_FRI = { pause: "Klik på måleglassene for at køre kapløbet igen.",
                   alle: "Du har klaret alle opgaverne. Klik på måleglassene for at køre kapløbet igen." };

    /* =====================================================================
       FANE 2: TEMPERATUR
       ===================================================================== */
    D.TEMP_OPG = [
        { id: "varm", navn: "Varmere glas", glas: VARM, termo: true,
          trin: [haeldTrin(),
                 seTrin(),
                 { type: "valg", spm: "Hvorfor forsvandt krydset først i glasset ved 40 °C?", fastOrden: true,
                   svar: [{ t: "Flere sammenstød har energi nok", ok: true },
                          { t: "Der er mere thiosulfat", forkl: "Alle tre glas har 0,10 M thiosulfat. Kun temperaturen er forskellig." },
                          { t: "Syren er stærkere", forkl: "Alle tre glas fik 5 mL af den samme saltsyre. Kun temperaturen er forskellig." }],
                   hint: ["Kun temperaturen er forskellig i de tre glas.", "Ved en højere temperatur bevæger partiklerne sig hurtigere.", "Partiklerne skal have energi nok til at reagere, når de støder sammen."],
                   til: "glas2",
                   slut: "Ved en højere temperatur bevæger partiklerne sig hurtigere. Flere sammenstød har energi nok til, at partiklerne reagerer." },
                 { type: "valg", spm: "Hvor meget større er reaktionshastigheden ved 30 °C end ved 20 °C?", fastOrden: true,
                   start: function (s) { s.vis.v = [1, 1, 1]; },
                   svar: [{ t: "Ca. 2 gange så stor", ok: true },
                          { t: "Ca. 10 gange så stor", forkl: function (s) { return "Temperaturen er 10 °C højere, men reaktionshastigheden er kun steget fra " + s.v(0) + " til " + s.v(1) + " µM/s."; } },
                          { t: "Ca. 1,5 gange så stor", forkl: "30 °C er 1,5 gange 20 °C, men det er reaktionshastighederne under glassene, der skal sammenlignes." }],
                   hint: ["Reaktionshastighederne står under glassene.", function (s) { return "Sammenlign " + s.v(0) + " µM/s og " + s.v(1) + " µM/s."; }, function (s) { return "Det dobbelte af " + s.v(0) + " µM/s er " + 2 * s.v(0) + " µM/s."; }],
                   til: "v1",
                   slut: function (s) { return "Reaktionshastigheden er steget fra " + s.v(0) + " til " + s.v(1) + " µM/s. Den er ca. 2 gange så stor."; } },
                 { type: "valg", spm: "Hvad sker der med reaktionshastigheden for hver 10 °C?", fastOrden: true,
                   svar: [{ t: "Den fordobles ca.", ok: true },
                          { t: "Den stiger ca. 75 µM/s", forkl: function (s) { return "Den steg " + (s.v(1) - s.v(0)) + " µM/s fra 20 °C til 30 °C og " + (s.v(2) - s.v(1)) + " µM/s fra 30 °C til 40 °C."; } },
                          { t: "Den bliver 10 gange så stor", forkl: "Temperaturen stiger 10 °C, men reaktionshastigheden bliver kun ca. 2 gange så stor." }],
                   hint: ["Sammenlign 20 °C med 30 °C og 30 °C med 40 °C.", "Hvor mange gange så stor bliver reaktionshastigheden hver gang?", function (s) { return s.v(0) + ", " + s.v(1) + " og " + s.v(2) + " µM/s. Hver er ca. det dobbelte af den forrige."; }],
                   slut: "Reaktionshastigheden omtrent fordobles for hver 10 °C, temperaturen stiger." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; } },

        { id: "kold", navn: "Køleskabet", glas: KOLD, termo: true,
          trin: [{ type: "felt", indl: "Et nyt kapløb med 10, 20 og 30 °C. Glasset ved 10 °C har stået i køleskabet.", spm: "Hvor lang tid tager det ved 10 °C, tror du?", pre: "Δ*t* =", enhed: "s", facit: 40, facitTekst: "40", tol: 0.12,
                   start: function (s) { s.saetLinjer(["dtF?"]); },
                   fejl: function (v) {
                       if (v < 20) return "Ved en lavere temperatur går reaktionen langsommere. Så tager det længere tid end de 20 s ved 20 °C.";
                       if (Math.abs(v - 30) < 1) return "Tiden ændrer sig ikke med et fast antal sekunder. Reaktionshastigheden halveres, når temperaturen falder 10 °C.";
                       return "Reaktionshastigheden halveres, når temperaturen falder 10 °C.";
                   },
                   hint: ["Ved 20 °C tog det 20 s, før krydset var væk.", "Reaktionshastigheden halveres, når temperaturen falder 10 °C.", "Halvt så stor reaktionshastighed giver dobbelt så lang tid som 20 s."],
                   til: "dtF",
                   efter: function (s) { s.saetLinjer(["dtF"]); },
                   slut: "Reaktionshastigheden halveres, så det tager dobbelt så lang tid som ved 20 °C, ca. 40 s." },
                 haeldTrin("Hæld syren i for at se, om det passer. Klik på et måleglas."),
                 seTrin(),
                 { type: "valg", spm: "Hvorfor holder mælk sig længere i et køleskab end på køkkenbordet?", fastOrden: true,
                   svar: [{ t: "Reaktionerne går langsommere", ok: true },
                          { t: "Der sker ingen reaktioner", forkl: function (s) { return "Reaktionerne går ikke i stå. Ved 10 °C tog det " + K.k2(s.dt(0), 1) + " s, men krydset forsvandt."; } },
                          { t: "Mælken fryser", forkl: "Mælken fryser ikke ved 5 °C. Reaktionerne i mælken går bare langsommere." }],
                   hint: ["Se tiden under glasset ved 10 °C.", "Ved en lav temperatur går reaktionerne langsommere.", "Køleskabet er ca. 20 °C koldere end køkkenet."],
                   slut: "Et køleskab på 5 °C er 20 °C koldere end et køkken på 25 °C. Reaktionerne i mælken går ca. 2 · 2 = 4 gange så langsomt." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; s.saetLinjer(["dtF"]); } }
    ];

    D.tus = tus;
    NK.Data = D;
}());
