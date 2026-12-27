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

   T24e (5. dec. 2026, Niels): [S₂O₃²⁻] på etiketterne, 2000 µM i stedet for
   bogens 1,5 mM, glas 3 regnes på arket, ingen blanding, og køleskabet er
   afløst af et fjerde glas ved 50 °C ved siden af de tre færdige.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi;
    var D = {};

    function tus(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

    var KONC = [{ c: 0.10, navn: "Glas 1", linje2: "[S₂O₃²⁻] = 0,10 M" }, { c: 0.20, navn: "Glas 2", linje2: "[S₂O₃²⁻] = 0,20 M" }, { c: 0.40, navn: "Glas 3", linje2: "[S₂O₃²⁻] = 0,40 M" }];
    var VARM = [{ c: 0.10, T: 20, navn: "20 °C" }, { c: 0.10, T: 30, navn: "30 °C" }, { c: 0.10, T: 40, navn: "40 °C" }];
    /* 5. dec. 2026 (Niels): et fjerde glas ved 50 °C ved siden af de tre færdige glas, så eleven kan sammenligne */
    var VARM4 = VARM.map(function (g) { return { c: g.c, T: g.T, navn: g.navn, faerdig: true }; }).concat([{ c: 0.10, T: 50, navn: "50 °C" }]);
    var POS4 = [{ x: 110, y: 268, b: 150 }, { x: 345, y: 268, b: 150 }, { x: 580, y: 268, b: 150 }, { x: 815, y: 268, b: 150 }];

    /* De to trin i hvert kapløb: hæld syren i, og se krydsene forsvinde. et: kun ét glas er nyt */
    function haeldTrin(spm, et) {
        return { type: "handling", spm: spm || "Hæld syren i alle tre glas på én gang. Klik på et måleglas.",
                 el: function (s) { return s.F.startet ? null : "syre"; }, boble: "Hæld",
                 maal: function (s) { return s.F.startet && !s.iGang(); },
                 goer: function (s) { s.F.haeld(true); },
                 hint: et ? ["Måleglasset med saltsyre står ved glasset ved 50 °C.", "Et klik på måleglasset hælder syren i.", "Klik på måleglasset med HCl."]
                          : ["Der står et måleglas med saltsyre ved hvert glas.", "Et klik på et af måleglassene hælder syren i alle tre glas.", "Klik på et af måleglassene med HCl."],
                 svarTekst: et ? "Syren er hældt i glasset ved 50 °C. Uret er startet." : "Syren er hældt i alle tre glas. Uret er startet." };
    }
    function seTrin(spm, et) {
        return { type: "handling", se: true, spm: spm || "Se, hvilket kryds der forsvinder først. Uret stopper selv, når alle tre kryds er væk.",
                 el: null,
                 maal: function (s) { return s.F.ur.stoppet && !s.iGang(); },
                 goer: function (s) { s.F.helt(); },
                 hint: ["Kig på krydsene under glassene.", "Væsken bliver uklar, og krydset bliver svagere.", "Tiden står under glasset, når dets kryds er væk."],
                 svarTekst: et ? "Krydset er væk, og tiden står under glasset." : "Alle tre kryds er væk, og tiderne står under glassene." };
    }

    /* =====================================================================
       FANE 1: KONCENTRATION (fuldt stilladseret: kun valg og handlinger)

       5. dec. 2026 (Niels): Svaret flyver kun ned, hvor det udfylder et "?"
       (skemaet og arket), ikke til et tilfældigt glas. Krydset er væk, når
       [S₂O₃²⁻] er faldet med 2,0 mM: 0,10, 0,19 og 0,36 mM/s, næsten en fordobling hver
       gang (fra 27. dec. 2026, før 0,10, 0,20 og 0,40 mM/s)
       (først 2000 µM; samme aften mM, "nu hvor vi faktisk har så store tal").
       Blandingen med koncentrationsberegninger er taget ud ("ikke centrale her").
       ===================================================================== */
    D.KONC_OPG = [
        { id: "kaploeb", navn: "Kapløbet", glas: KONC,
          trin: [/* Forsøget præsenteres, før syren hældes i */
                 { type: "valg", indl: "Tre glas med thiosulfat og vand står hver på et papir med et kryds.",
                   spm: "Hvad er forskelligt i de tre glas?", fastOrden: true,
                   svar: [{ t: "Koncentrationen af thiosulfat", ok: true },
                          { t: "Saltsyren", forkl: "Alle tre måleglas har den samme saltsyre. Det er [S₂O₃²⁻], der er forskellig." },
                          { t: "Temperaturen", forkl: "Alle tre glas er 20 °C. Det er [S₂O₃²⁻], der er forskellig." }],
                   hint: ["Se på etiketterne over glassene.", "S₂O₃²⁻ er thiosulfat.", "[S₂O₃²⁻] er 0,10, 0,20 og 0,40 M i de tre glas."],
                   slut: "[S₂O₃²⁻] er 0,10, 0,20 og 0,40 M. Alt andet er ens, så kun koncentrationen af thiosulfat kan gøre en forskel." },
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
                   svar: [{ t: "Partiklerne støder oftest sammen", ok: true },
                          { t: "Mest syre", forkl: "Alle tre glas fik 5 mL af den samme saltsyre. Det er koncentrationen af thiosulfat, der er forskellig." },
                          { t: "Højest temperatur", forkl: "Alle tre glas er 20 °C. Det er koncentrationen af thiosulfat, der er forskellig." }],
                   hint: ["Glas 3 har den største koncentration af thiosulfat.", "Jo flere partikler der er, jo oftere støder de sammen.", "Partiklerne støder oftest sammen i glas 3."],
                   slut: "Glas 3 har den største koncentration af thiosulfat. Så støder partiklerne oftest sammen, og svovlet dannes hurtigst." },
                 { type: "valg", spm: "Hvor meget er [S₂O₃²⁻] faldet i et glas, når krydset er væk?", fastOrden: true,
                   svar: [{ t: "Lige meget i alle tre glas", ok: true },
                          { t: "Mest i glas 3", forkl: "Glas 3 danner svovlet hurtigst, men krydset forsvinder ved den samme mængde svovl i alle tre glas." },
                          { t: "Mest i glas 1", forkl: "Glas 1 er længst tid om det, men krydset forsvinder ved den samme mængde svovl i alle tre glas." }],
                   hint: ["Krydset forsvinder, når væsken er uklar nok.", "Væsken er lige uklar i de tre glas, når krydset forsvinder. Det kræver den samme mængde svovl.", "Hver S₂O₃²⁻-ion, der reagerer, danner ét S-atom."],
                   efter: function (s) { s.saetLinjer(["skema", "fald"]); },
                   slut: "Krydset er væk, når [S₂O₃²⁻] er faldet med 2,0 mM. Faldet er det samme i alle tre glas, så tiden viser, hvor hurtigt reaktionen går." }],
          faerdig: function (s) { s.helt(); s.saetLinjer(["skema", "fald"]); } },

        { id: "hastighed", navn: "Reaktionshastigheden", glas: KONC,
          foer: function (s) { s.helt(); s.vis = { v: [] }; },
          trin: [{ type: "valg", spm: "Hvad er reaktionshastigheden i glas 1?", fastOrden: true,
                   start: function (s) { s.saetLinjer(["fald", "v0?"]); },
                   svar: [{ t: function (s) { return s.v(0) + " mM/s"; }, ok: true },
                          { t: function (s) { return K.k2(2.0 * s.dt(0), 0) + " mM/s"; }, forkl: "Du har ganget. Reaktionshastigheden er faldet i [S₂O₃²⁻] divideret med tiden." },
                          { t: function (s) { return K.k2(s.dt(0) / 2.0, 0) + " mM/s"; }, forkl: "Brøken er vendt om. De 2,0 mM står i tælleren, og tiden står i nævneren." }],
                   hint: ["Krydset er væk, når [S₂O₃²⁻] er faldet med 2,0 mM.", "Reaktionshastigheden er faldet i [S₂O₃²⁻] divideret med tiden.", function (s) { return "Regn 2,0 mM divideret med " + K.k2(s.dt(0), 1) + " s."; }],
                   til: "vr",
                   efter: function (s) { s.vis.v[0] = 1; s.saetLinjer(["fald", "v0"]); },
                   slut: function (s) { return "[S₂O₃²⁻] falder " + s.v(0) + " mM pr. sekund i glas 1. Det er reaktionshastigheden."; } },
                 { type: "valg", spm: "Hvad er reaktionshastigheden i glas 3?", fastOrden: true,
                   start: function (s) { s.saetLinjer(["fald", "v0", "v2?"]); },
                   svar: [{ t: function (s) { return s.v(2) + " mM/s"; }, ok: true },
                          { t: function (s) { return s.v(0) + " mM/s"; }, forkl: "Det er reaktionshastigheden i glas 1. Krydset forsvinder hurtigere i glas 3." },
                          { t: function (s) { return K.k2(s.vn(0) / 4, 3) + " mM/s"; }, forkl: "Kortere tid betyder større reaktionshastighed. Regn 2,0 mM divideret med tiden i glas 3." }],
                   hint: ["Tiden står under glas 3.", "Regn på samme måde som i glas 1.", function (s) { return "Regn 2,0 mM divideret med " + K.k2(s.dt(2), 1) + " s."; }],
                   til: "vr2",
                   efter: function (s) { s.vis.v = [1, 1, 1]; s.saetLinjer(["fald", "v0", "v2"]); },
                   slut: function (s) { return "Reaktionshastigheden i glas 3 er " + s.v(2) + " mM/s. Glas 2 i midten har " + s.v(1) + " mM/s."; } },
                 { type: "valg", spm: "Hvad gør dobbelt så stor koncentration ved reaktionshastigheden?", fastOrden: true,
                   svar: [{ t: "Den bliver næsten fordoblet", ok: true },
                          { t: "Den bliver næsten halveret", forkl: "Det er tiden, der næsten bliver halveret. Kortere tid betyder større reaktionshastighed." },
                          { t: "Den bliver 4 gange så stor", forkl: "Fra glas 1 til glas 2 stiger reaktionshastigheden kun fra 0,10 til 0,19 mM/s." }],
                   hint: ["Glas 2 har dobbelt så stor koncentration som glas 1.", "Sammenlign reaktionshastighederne under glas 1 og glas 2.", function (s) { return s.v(0) + " mM/s og " + s.v(1) + " mM/s."; }],
                   slut: "Reaktionshastigheden stiger næsten i samme forhold som koncentrationen af thiosulfat." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; s.saetLinjer(["fald", "v0", "v2"]); } }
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
                          { t: "Der er mere thiosulfat", forkl: "[S₂O₃²⁻] er 0,10 M i alle tre glas. Kun temperaturen er forskellig." },
                          { t: "Syren er stærkere", forkl: "Alle tre glas fik 5 mL af den samme saltsyre. Kun temperaturen er forskellig." }],
                   hint: ["Kun temperaturen er forskellig i de tre glas.", "Ved en højere temperatur bevæger partiklerne sig hurtigere.", "Partiklerne skal have energi nok til at reagere, når de støder sammen."],
                   slut: "Ved en højere temperatur bevæger partiklerne sig hurtigere. Flere sammenstød har energi nok til, at partiklerne reagerer." },
                 { type: "valg", spm: "Hvor meget større er reaktionshastigheden ved 30 °C end ved 20 °C?", fastOrden: true,
                   start: function (s) { s.vis.v = [1, 1, 1]; },
                   svar: [{ t: "Ca. 2 gange så stor", ok: true },
                          { t: "Ca. 10 gange så stor", forkl: function (s) { return "Temperaturen er 10 °C højere, men reaktionshastigheden er kun steget fra " + s.v(0) + " til " + s.v(1) + " mM/s."; } },
                          { t: "Ca. 1,5 gange så stor", forkl: "30 °C er 1,5 gange 20 °C, men det er reaktionshastighederne under glassene, der skal sammenlignes." }],
                   hint: ["Reaktionshastighederne står under glassene.", function (s) { return "Sammenlign " + s.v(0) + " mM/s og " + s.v(1) + " mM/s."; }, function (s) { return "Det dobbelte af " + s.v(0) + " mM/s er " + K.k2(2 * s.vn(0), 2) + " mM/s."; }],
                   slut: function (s) { return "Reaktionshastigheden er steget fra " + s.v(0) + " til " + s.v(1) + " mM/s. Den er ca. 2 gange så stor."; } },
                 { type: "valg", spm: "Hvad sker der med reaktionshastigheden for hver 10 °C?", fastOrden: true,
                   svar: [{ t: "Den fordobles ca.", ok: true },
                          { t: "Den stiger 0,10 mM/s", forkl: function (s) { return "Den steg " + K.k2(s.vn(1) - s.vn(0), 2) + " mM/s fra 20 °C til 30 °C og " + K.k2(s.vn(2) - s.vn(1), 2) + " mM/s fra 30 °C til 40 °C."; } },
                          { t: "Den bliver 10 gange så stor", forkl: "Temperaturen stiger 10 °C, men reaktionshastigheden bliver kun ca. 2 gange så stor." }],
                   hint: ["Sammenlign 20 °C med 30 °C og 30 °C med 40 °C.", "Hvor mange gange så stor bliver reaktionshastigheden hver gang?", function (s) { return s.v(0) + ", " + s.v(1) + " og " + s.v(2) + " mM/s. Hver er ca. det dobbelte af den forrige."; }],
                   slut: "Reaktionshastigheden fordobles ca. for hver 10 °C. Det er kun en grov tommelfingerregel, for nogle reaktioner bliver 3 eller 4 gange så hurtige." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [1, 1, 1] }; } },

        { id: "femti", navn: "Ved 50 °C", glas: VARM4, pos: POS4, termo: true,
          foer: function (s) { s.vis = { v: [] }; },
          trin: [{ type: "felt", indl: "De tre glas fra før står der stadig. Et fjerde glas ved 50 °C er kommet til.", spm: "Hvor lang tid tager det ca., før krydset er væk ved 50 °C?", pre: "Δ*t* =", enhed: "s", facit: 2.7, facitTekst: "2,7", tol: 0.2,
                   start: function (s) { s.saetLinjer(["dtF?"]); },
                   fejl: function (v) {
                       if (v >= 5) return "Ved en højere temperatur går reaktionen hurtigere. Så tager det kortere tid end de 5,4 s ved 40 °C.";
                       if (v < 1) return "Tiden falder ikke med et fast antal sekunder. Reaktionshastigheden fordobles ca., når temperaturen stiger 10 °C.";
                       return "Reaktionshastigheden fordobles ca., når temperaturen stiger 10 °C. Så halveres tiden ca.";
                   },
                   hint: ["Se tiderne under de tre glas.", "Tiden halveres ca. for hver 10 °C, temperaturen stiger.", "Det halve af 5,4 s."],
                   til: "dtF",
                   efter: function (s) { s.saetLinjer(["dtF"]); },
                   slut: "Efter tommelfingerreglen fordobles reaktionshastigheden ca., så tiden halveres ca. Ved 50 °C tager det ca. 2,7 s, halvt så lang tid som de 5,4 s ved 40 °C." },
                 haeldTrin("Hæld syren i glasset ved 50 °C for at se, om det passer. Klik på måleglasset.", true),
                 seTrin("Se krydset i glasset ved 50 °C. Uret stopper selv, når krydset er væk.", true),
                 { type: "valg", indl: function (s) { return "Krydset var væk efter " + K.k2(s.dt(3), 1) + " s. Tommelfingerreglen gav ca. 2,7 s, så den passer kun groft."; },
                   spm: "Hvorfor holder mælk sig længere i et køleskab end på køkkenbordet?", fastOrden: true,
                   svar: [{ t: "Reaktionerne går langsommere", ok: true },
                          { t: "Der sker ingen reaktioner", forkl: "Reaktionerne går ikke i stå, når temperaturen falder. De går bare langsommere." },
                          { t: "Mælken fryser", forkl: "Mælken fryser ikke ved 5 °C. Reaktionerne i mælken går bare langsommere." }],
                   hint: ["Sammenlign tiderne ved 20 °C og 50 °C.", "Ved en lav temperatur går reaktionerne langsommere.", "Køleskabet er ca. 20 °C koldere end køkkenet."],
                   slut: "Et køleskab på 5 °C er 20 °C koldere end et køkken på 25 °C. Reaktionerne i mælken går ca. 2 · 2 = 4 gange så langsomt." }],
          faerdig: function (s) { s.helt(); s.vis = { v: [] }; s.saetLinjer(["dtF"]); } }
    ];

    D.tus = tus;
    NK.Data = D;
}());
