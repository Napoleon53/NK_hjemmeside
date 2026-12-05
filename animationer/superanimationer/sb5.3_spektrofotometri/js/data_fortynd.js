/* =====================================================================
   data_fortynd.js - opgaverne paa fane 2 Standardopløsningerne (B5.3)

   Runde T29 (5. dec. 2026). Bogens eksempel "Koncentrationen i standard 1":
   5,00 mL stamopløsning med 100 µM E129 i en maalekolbe paa 100,0 mL giver
   5,00 µM. Standard 2 til 5 laves med 10,0, 15,0, 20,0 og 25,0 mL.
   Opgaven med V_før og nye tal blev taget ud 5. dec. 2026 (Niels: "for
   mange spørgsmål, bare for at stille spørgsmål"). Scenen staar i
   sim_fortynd.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};
    function naer(v, f, tol) { return Math.abs(v - f) <= Math.abs(f) * (tol || 0.02); }

    D.FORTYND_OPG = [
        /* ----- 1. Standard 1 (bogens eksempel) ----------------------------------------------------- */
        { id: "s1", navn: "Standard 1",
          trin: [
              { type: "handling", spm: "Pipettér 5,00 mL stamopløsning over i målekolben.", el: "pipette", boble: "Klik",
                maal: function (s) { return s.fase >= 2; },
                goer: function (s) { s.igen(false); },
                seIgen: function (s) { s.igen(false); },
                hint: ["Pipetten hænger over bordet.", "Pipetten har en gul ramme.", "Klik på pipetten."],
                svarTekst: "Pipetten har overført 5,00 mL stamopløsning til målekolben." },
              { type: "handling", spm: "Fyld målekolben op til mærket med vand.", el: "sproejte", boble: "Klik",
                maal: function (s) { return s.fase >= 3; },
                goer: function (s) { s.fyldIgen(); },
                seIgen: function (s) { s.fyldIgen(); },
                hint: ["Vandet er i sprøjteflasken.", "Sprøjteflasken har en gul ramme.", "Klik på sprøjteflasken."],
                svarTekst: "Målekolben er fyldt op til mærket med vand." },
              { type: "valg", spm: "Hvor meget opløsning er der nu i målekolben?",
                svar: [{ t: "100,0 mL", ok: true },
                       { t: "105,0 mL", forkl: "Målekolben er fyldt op til mærket, og mærket viser 100,0 mL. De 5,00 mL stamopløsning er en del af de 100,0 mL." },
                       { t: "95,0 mL", forkl: "95,0 mL er vandet. Opløsningen i målekolben er vandet og stamopløsningen tilsammen, altså 100,0 mL." }],
                hint: ["Målekolben er fyldt op til mærket.", "Mærket på halsen svarer til det rumfang, der står på målekolben.", "Der står 100,0 mL på målekolben."],
                til: "vefter", flyvTekst: "100,0 mL",
                efter: function (s) { s.svar.vefter = true; },
                slut: "Der er 100,0 mL opløsning i målekolben. Det er V_efter i fortyndingsformlen." },
              { type: "felt", spm: "Beregn koncentrationen af E129 i standard 1.",
                start: function (s) { s.arkR = ["kendte", "beregn"]; },
                pre: "c_efter =", enhed: "µM", facit: 5.00, tol: 0.012, facitTekst: "5,00",
                fejl: function (v) {
                    if (naer(v, 2000)) return "Rumfangene er byttet om. Stamopløsningen bliver fortyndet, så koncentrationen bliver mindre end 100 µM.";
                    if (naer(v, 500)) return "Du mangler at dividere med V_efter = 100,0 mL.";
                    if (naer(v, 5.26)) return "V_efter er hele rumfanget i målekolben, 100,0 mL.";
                    if (naer(v, 0.05)) return "Du mangler at gange med c_før = 100 µM.";
                    return "";
                },
                forkert: "Gang c_før med V_før, og divider med V_efter.",
                hint: ["Brug fortyndingsformlen på arket.", "Gang 100 µM med 5,00 mL.", "Divider 500 µM · mL med 100,0 mL."],
                til: "c2", efter: function (s) { s.svar.c2 = true; },
                slut: "Standard 1 har koncentrationen 5,00 µM. Stamopløsningen er fortyndet 20 gange." }
          ],
          faerdig: function (s) { s.saetOp("s1", true); } },

        /* ----- 2. Standard 3 og tabellen ------------------------------------------------------------ */
        { id: "s3", navn: "Standard 3",
          trin: [
              { type: "handling", spm: "Pipettér 15,0 mL stamopløsning over i en ny målekolbe, og fyld op med vand.", el: "pipette", boble: "Klik",
                maal: function (s) { return s.fase >= 3; },
                goer: function (s) { s.igen(true); },
                seIgen: function (s) { s.igen(true); },
                hint: ["Begynd med pipetten.", "Pipetten har en gul ramme.", "Klik på pipetten."],
                svarTekst: "Målekolben indeholder 15,0 mL stamopløsning og er fyldt op til mærket." },
              { type: "felt", spm: "Beregn koncentrationen af E129 i standard 3.",
                start: function (s) { s.arkR = ["kendte", "beregn"]; },
                pre: "c_efter =", enhed: "µM", facit: 15.0, tol: 0.012, facitTekst: "15,0",
                fejl: function (v) {
                    if (naer(v, 666.7)) return "Rumfangene er byttet om. Stamopløsningen bliver fortyndet, så koncentrationen bliver mindre end 100 µM.";
                    if (naer(v, 1500)) return "Du mangler at dividere med V_efter = 100,0 mL.";
                    if (naer(v, 0.15)) return "Du mangler at gange med c_før = 100 µM.";
                    return "";
                },
                forkert: "Gang c_før med V_før, og divider med V_efter.",
                hint: ["Brug fortyndingsformlen på arket.", "Gang 100 µM med 15,0 mL.", "Divider 1500 µM · mL med 100,0 mL."],
                til: "c2", efter: function (s) { s.svar.c2 = true; },
                slut: "Standard 3 har koncentrationen 15,0 µM." },
              { type: "valg", spm: "Hvor meget stamopløsning skal der bruges til standard 5 med 25,0 µM?",
                start: function (s) { s.arkR = ["kendte", "tabel"]; },
                svar: [{ t: "25,0 mL", ok: true },
                       { t: "2,50 mL", forkl: "2,50 mL stamopløsning giver 2,50 µM. Se på tabellen. Antallet af mL stamopløsning er det samme tal som koncentrationen i µM." },
                       { t: "250 mL", forkl: "Målekolben kan kun rumme 100,0 mL. Se på tabellen. Antallet af mL stamopløsning er det samme tal som koncentrationen i µM." }],
                hint: ["Se på de fire første standarder i tabellen.", "Standard 1 får 5,00 mL og har 5,00 µM.", "Antallet af mL er det samme tal som antallet af µM."],
                til: "t5", flyvTekst: "25,0 mL",
                efter: function (s) { s.svar.t5 = true; },
                slut: "Standard 5 skal have 25,0 mL stamopløsning. Med 100 µM i en målekolbe på 100,0 mL giver hver mL stamopløsning 1 µM." }
          ],
          faerdig: function (s) { s.saetOp("s3", true); } }
    ];
}());
