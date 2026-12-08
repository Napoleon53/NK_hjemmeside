/* =====================================================================
   opgaver.js - opgaverne paa de tre faner (runde T32, 8. dec. 2026)

   Bygger paa Kemibogen C 2.3 (ionerne slipper iongitteret og bevaeger
   sig frit rundt mellem vandmolekylerne) og C 2.4 (let- og
   tungtopløselige salte, graensen 2 g i 100 mL vand, (s) og (aq),
   bundfald, og at der kan opløses mere i varmt vand som i gylden regn).
   Opløselighedskurven paa fane 3 staar ikke i C-bogen (se README).

   Trinene er beskrevet i ../faelles/opgavemotor.js. Felterne salt,
   start, varm, morter, skema, tider, tilsat, temp, skjul, tavle,
   graense, kurver, tilsatLinje og hylder laeses af scenerne
   (js/sim_krystal.js og js/sim_glas.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;
    var O = NK.Opgaver = {};

    /* =====================================================================
       FANE 1: OPLØSNINGEN (fuldt stilladseret, kun valg mellem tre, R12)
       ===================================================================== */
    function lys(hvad) { return function (s) { s.lys = hvad; }; }
    function sluk(s) { s.lys = null; }
    function lunkentTid() { return NK.SimKrystal.MAALT.lunkent || 25; }

    O.KRYSTAL = [
        { id: "korn", navn: "Saltkornet", salt: "NaCl",
          trin: [
            { type: "handling", spm: "Kom et korn natriumchlorid i vandet. Klik på krukken.", el: "krukke", boble: "Klik",
              start: function (s) { s.venterPaa = "to"; },
              maal: function (s) { return s.kornI && s.frie >= 2; },
              goer: function (s) { s.springKorn(); s.spolFrem(function () { return s.frie >= 2; }, 20); },
              hint: ["Krukken står til venstre for glasset.", "Der står NaCl på krukken.", "Klik på krukken."] },
            { type: "valg", spm: "Hvad sker der med ionerne i krystallen?",
              start: function (s) { s.venterPaa = null; },
              svar: [{ t: "De slipper krystallen én ad gangen", ok: true },
                     { t: "Hele krystallen smelter", forkl: "Krystallen smelter ikke. Den bliver mindre, fordi vandet river én ion løs ad gangen." },
                     { t: "De bliver til vandmolekyler", forkl: "Ionerne er de samme før og efter. De bevæger sig nu rundt mellem vandmolekylerne." }],
              hint: ["Se i luppen til højre.", "Følg en ion, der forlader krystallen.", "Vandmolekylerne tager fat i én ion ad gangen."],
              slut: "Vandmolekylerne river ionerne løs én ad gangen. Ionerne bevæger sig derefter frit rundt mellem vandmolekylerne." },
            { type: "valg", spm: "Hvor i krystallen sidder de ioner, som vandet river løs?",
              start: lys("overflade"), efter: sluk,
              svar: [{ t: "I krystallens overflade", ok: true },
                     { t: "Inde midt i krystallen", forkl: "Vandmolekylerne kan ikke komme ind til ionerne midt i krystallen. De når kun dem i overfladen." },
                     { t: "Nederst mod glassets bund", forkl: "Glassets bund er ikke vand. Vandet tager fat i de ioner, der vender ud mod vandet." }],
              hint: ["Krystallen har gul kant i luppen.", "Se, hvor vandmolekylerne sætter sig.", "Vandet kan kun nå de ioner, der vender ud mod vandet."],
              slut: "Vandet tager kun fat i ionerne i overfladen. Krystallen bliver mindre udefra og ind." },
            { type: "valg", spm: "Hvad er der rundt om en Na⁺, der er kommet ud i vandet?",
              start: lys("kat"), efter: sluk,
              svar: [{ t: "Vandmolekyler", ok: true },
                     { t: "Cl⁻-ioner", forkl: "Na⁺ og Cl⁻ sidder sammen i krystallen. I vandet er hver ion omgivet af vandmolekyler." },
                     { t: "Ingenting", forkl: "Se på Na⁺ med gul ring i luppen. Der sidder vandmolekyler hele vejen rundt om den." }],
              hint: ["Find Na⁺ med gul ring i luppen.", "Se på det, der sidder rundt om den.", "Vandmolekylerne følger med ionen."],
              slut: "Hver opløst ion er omgivet af vandmolekyler." }],
          faerdig: function (s) { s.springKorn(); s.spolFrem(function () { return s.frie >= 3; }, 20); } },

        { id: "skema", navn: "Opløsningsskemaet", salt: "NaCl", start: "oploest", skema: true,
          trin: [
            { type: "valg", spm: "Hvilket tilstandssymbol har NaCl i krukken?", til: "skema-s",
              start: function (s) { s.skema.aktiv = "skema-s"; },
              efter: function (s) { s.skema.s = "(s)"; s.skema.aktiv = null; },
              svar: [{ t: "(s)", ok: true },
                     { t: "(aq)", forkl: "(aq) betyder opløst i vand. NaCl i krukken er tørt." },
                     { t: "(l)", forkl: "(l) betyder flydende. NaCl i krukken er et fast stof." }],
              hint: ["Saltet i krukken er ikke kommet i vand.", "Saltet i krukken er et fast stof.", "Et fast stof får (s)."],
              slut: "NaCl i krukken er et fast stof. Det skrives NaCl(s)." },
            { type: "valg", spm: "Hvilket tilstandssymbol har ionerne i vandet?", til: "skema-aq",
              start: function (s) { s.skema.aktiv = "skema-aq"; },
              efter: function (s) { s.skema.aq = "(aq)"; s.skema.aktiv = null; },
              svar: [{ t: "(aq)", ok: true },
                     { t: "(s)", forkl: "(s) betyder fast stof. Ionerne sidder ikke længere i en krystal." },
                     { t: "(l)", forkl: "(l) bruges om et rent stof, der er flydende, fx vand. Ionerne er opløst i vand." }],
              hint: ["Ionerne bevæger sig frit rundt mellem vandmolekylerne.", "De er opløst i vand.", "Opløst i vand skrives (aq)."],
              slut: "Opløste ioner får (aq). Opløsningsskemaet er NaCl(s) → Na⁺(aq) + Cl⁻(aq)." }],
          faerdig: function (s) { s.skema.s = "(s)"; s.skema.aq = "(aq)"; } },

        { id: "varmt", navn: "Varmt vand", salt: "NaCl",
          tider: [{ navn: "Lunkent vand", tid: 25 }, { navn: "Varmt vand", maal: true }],
          trin: [
            { type: "handling", spm: "Tænd for varmen. Klik på knappen for varme på varmepladen.", el: "varme", boble: "Klik",
              start: function (s) { s.tider[0].tid = lunkentTid(); s.venterPaa = "varm"; },
              maal: function (s) { return s.tempValg.id === "varm" && Math.abs(s.vandTemp - 70) < 1.5; },
              goer: function (s) { s.saetTemp(NK.SimKrystal.temperatur("varm")); s.vandTemp = 70; },
              hint: ["Varmepladen har to knapper.", "Knappen for varme sidder til venstre.", "Klik på den venstre knap."] },
            { type: "handling", spm: "Kom et korn natriumchlorid i det varme vand. Klik på krukken.", el: "krukke", boble: "Klik",
              start: function (s) { s.venterPaa = "opløst"; },
              maal: function (s) { return s.kornI && s.tilbage() === 0; },
              goer: function (s) { s.springKorn(); s.spolFrem(function () { return s.tilbage() === 0; }, 60); },
              hint: ["Krukken står til venstre.", "Klik på krukken.", "Vent, til krystallen er væk."] },
            { type: "valg", spm: "Hvor hurtigt bliver NaCl opløst i varmt vand?",
              start: function (s) { s.venterPaa = null; },
              svar: [{ t: "Hurtigere end i lunkent vand", ok: true },
                     { t: "Langsommere end i lunkent vand", forkl: "Se på papiret med tiderne. Krystallen var væk hurtigere i det varme vand." },
                     { t: "Lige så hurtigt som i lunkent", forkl: "Se på papiret med tiderne. De to tider er forskellige." }],
              hint: ["Se på papiret øverst til venstre.", "Sammenlign de to tider.", "Den korteste tid er den hurtigste opløsning."],
              slut: function (s) { return "I varmt vand var krystallen væk efter " + Math.round(s.tider[1].tid || 13) + " s mod " + Math.round(s.tider[0].tid) + " s i lunkent vand."; } },
            { type: "valg", spm: "Hvorfor bliver NaCl opløst hurtigere i varmt vand?",
              svar: [{ t: "Vandmolekylerne har mere fart", ok: true },
                     { t: "Ionerne bliver mindre", forkl: "Ionerne er lige store. Det er vandmolekylerne, der får mere fart." },
                     { t: "Saltet smelter", forkl: "NaCl smelter først ved 801 °C. Vandet er kun 70 °C." }],
              hint: ["Tænk på det, du så i luppen.", "Varme giver partiklerne mere fart.", "Det er vandmolekylerne, der river ionerne løs."],
              slut: "I varmt vand har vandmolekylerne mere fart, så de river ionerne løs hurtigere." }],
          faerdig: function (s) {
              s.tider[0].tid = lunkentTid();
              s.saetTemp(NK.SimKrystal.temperatur("varm")); s.vandTemp = 70;
              s.springKorn(); s.spolFrem(function () { return s.tilbage() === 0; }, 60);
              if (s.tider[1].tid === null) s.tider[1].tid = 13;
          } },

        { id: "knust", navn: "Knust salt", salt: "NaCl", morter: true,
          tider: [{ navn: "Et helt korn", tid: 25 }, { navn: "Knust salt", maal: true }],
          trin: [
            { type: "handling", spm: "Knus et korn natriumchlorid, og kom det i vandet. Klik på morteren.", el: "morter", boble: "Klik",
              start: function (s) { s.tider[0].tid = lunkentTid(); s.venterPaa = "opløst"; },
              maal: function (s) { return s.kornI && s.tilbage() === 0; },
              goer: function (s) { s.springKnust(); s.spolFrem(function () { return s.tilbage() === 0; }, 60); },
              hint: ["Morteren står til venstre for glasset.", "Klik på morteren.", "Vent, til krystallen er væk."] },
            { type: "valg", spm: "Hvorfor bliver knust salt opløst hurtigere end et helt korn?",
              start: function (s) { s.venterPaa = null; },
              svar: [{ t: "Flere ioner sidder i overfladen", ok: true },
                     { t: "Knust salt er varmere", forkl: "Morteren gør ikke saltet varmere, og vandet er stadig lunkent." },
                     { t: "Knust salt er et andet stof", forkl: "Det er stadig NaCl. Kun stykkerne er mindre." }],
              hint: ["Knust salt er mange små stykker.", "Hvor mange steder kan vandet tage fat?", "Vandet tager kun fat i ionerne i overfladen."],
              slut: "Når saltet er knust, sidder flere ioner i overfladen, og vandet tager fat mange steder på én gang." }],
          faerdig: function (s) {
              s.tider[0].tid = lunkentTid();
              s.springKnust(); s.spolFrem(function () { return s.tilbage() === 0; }, 60);
              if (s.tider[1].tid === null) s.tider[1].tid = 12;
          } }
    ];
    O.KRYSTAL_FRI = { pause: "Vælg et salt, og prøv varmen og omrøringen på varmepladen.",
                      alle: "Du har klaret alle fire opgaver. Vælg et salt, og prøv varmen og omrøringen på varmepladen." };

    /* =====================================================================
       FANE 2: LET OG TUNGT (Kemibogen C 2.4). Foerste opgave i trin med valg,
       derefter felter til tal (R12)
       ===================================================================== */
    function spatelfuld(navn, maal, hint) {
        return { type: "handling", spm: "Tilsæt " + navn + " med spatlen. Klik på krukken.", el: "krukke", boble: "Klik",
            maal: maal, hint: hint,
            goer: function (s) { s.tilsat = 8; s.korn = []; s.bunke = s.bunkeHoejde(s.bundfald()); s.fyldPrikker(); } };
    }

    O.LET = [
        { id: "bundfald", navn: "Bundfald", salt: "NaCl", skjul: ["oploest"], tavle: [{ id: "NaCl" }],
          trin: [
            { type: "handling", spm: "Tilsæt natriumchlorid, til der ligger salt på bunden af glasset. Klik på krukken.", el: "krukke", boble: "Klik",
              maal: function (s) { return s.bundfald() > 0; },
              goer: function (s) { s.tilsat = 40; s.korn = []; s.bunke = s.bunkeHoejde(s.bundfald()); s.fyldPrikker(); },
              hint: ["Krukken står til venstre.", "Hvert klik giver en spatelfuld på 8 g.", "Klik, til der ligger salt på bunden."] },
            { type: "valg", spm: "Hvor mange gram NaCl kan 100 mL vand højst opløse ved 20 °C?", til: "raekke-NaCl",
              start: function (s) { s.etiketAktiv = "oploest"; s.tavleAktiv = "raekke-NaCl"; },
              efter: function (s) { s.skjul.oploest = false; s.etiketAktiv = null; s.tavleAktiv = null; s.raekker[0].g = 36; },
              svar: [{ t: "36 g", ok: true },
                     { t: "40 g", forkl: "40 g er det, du har tilsat. 4 g ligger som bundfald på bunden." },
                     { t: "4 g", forkl: "4 g er bundfaldet på bunden. Resten er opløst." }],
              hint: ["Se på sedlen over krukken.", "Der er tilsat 40 g, og 4 g ligger på bunden.", "Det opløste er det tilsatte minus bundfaldet."],
              slut: "100 mL vand kan højst opløse 36 g NaCl ved 20 °C. Resten bliver liggende på bunden." },
            { type: "valg", spm: "Hvad kaldes det faste salt på bunden af glasset?",
              svar: [{ t: "Bundfald", ok: true },
                     { t: "Opløsning", forkl: "Opløsningen er vandet med de opløste ioner. Saltet på bunden er ikke opløst." },
                     { t: "Opløsningsmiddel", forkl: "Opløsningsmidlet er vandet. Saltet på bunden er ikke opløst." }],
              hint: ["Saltet på bunden er ikke opløst.", "Det står på sedlen.", "Se den nederste linje på sedlen."],
              slut: "Det faste salt, der ikke kan opløses, kaldes bundfald." }],
          faerdig: function (s) { s.tilsat = 40; s.skjul.oploest = false; s.raekker[0].g = 36; s.bunke = s.bunkeHoejde(s.bundfald()); s.fyldPrikker(); } },

        { id: "kalk", navn: "Kalk", salt: "CaCO3", skjul: ["oploest"], tavle: [{ id: "NaCl", g: 36 }, { id: "CaCO3" }],
          trin: [
            spatelfuld("calciumcarbonat", function (s) { return s.tilsat > 0; },
                    ["Krukken med CaCO₃ står til venstre.", "Klik på krukken.", "Én spatelfuld er nok."]),
            { type: "valg", spm: "Hvor meget af CaCO₃ bliver opløst i vandet?", til: "raekke-CaCO3",
              start: function (s) { s.etiketAktiv = "oploest"; s.tavleAktiv = "raekke-CaCO3"; },
              efter: function (s) { s.skjul.oploest = false; s.etiketAktiv = null; s.tavleAktiv = null; s.raekker[1].g = 0.0014; },
              svar: [{ t: "Næsten ingenting", ok: true },
                     { t: "Det hele", forkl: "Se på bunden af glasset. Næsten alt CaCO₃ ligger som bundfald." },
                     { t: "Halvdelen", forkl: "Kun 0,0014 g af de 8 g bliver opløst. Det er næsten ingenting." }],
              hint: ["Se på bunden af glasset.", "Næsten hele spatelfulden ligger på bunden.", "Der kommer næsten ingen ioner i vandet."],
              slut: "100 mL vand kan kun opløse 0,0014 g CaCO₃. Næsten alt ligger som bundfald." },
            { type: "valg", spm: "Hvilket af de to salte er tungtopløseligt?", til: "type-CaCO3",
              start: function (s) { s.graenseVis = true; s.tavleAktiv = "type-CaCO3"; },
              efter: function (s) { s.tavleAktiv = null; s.raekker[0].type = "let"; s.raekker[1].type = "tung"; },
              svar: [{ t: "CaCO₃", ok: true },
                     { t: "NaCl", forkl: "100 mL vand kan opløse 36 g NaCl. Det er over 2 g, så NaCl er letopløseligt." },
                     { t: "Begge", forkl: "NaCl er letopløseligt, fordi 36 g er over 2 g." }],
              hint: ["Se på grænsen nederst på papiret.", "Et tungtopløseligt salt kan opløses med under 2 g i 100 mL vand.", "Sammenlign 36 g og 0,0014 g med 2 g."],
              slut: "CaCO₃ er tungtopløseligt, fordi under 2 g kan opløses i 100 mL vand. NaCl er letopløseligt." }],
          faerdig: function (s) {
              s.tilsat = 8; s.skjul.oploest = false; s.graenseVis = true;
              s.raekker[1].g = 0.0014; s.raekker[0].type = "let"; s.raekker[1].type = "tung";
              s.bunke = s.bunkeHoejde(s.bundfald()); s.fyldPrikker();
          } },

        { id: "sorter", navn: "Sorter saltene", hylder: ["KNO3", "CaSO4", "CaCl2", "AgCl"],
          trin: [
            { type: "handling", erSvar: true, spm: "Træk hver krukke op på den rigtige hylde.", el: function (s) { return s.krukker.filter(function (k) { return !k.paaHylde; }).map(function (k) { return "krukke-" + s.krukker.indexOf(k); }); },
              boble: "Træk",
              maal: function (s) { return s.alleSorteret(); },
              goer: function (s) { s.springSorteret(); },
              hint: ["Tallet under krukken er det, 100 mL vand højst kan opløse.", "Grænsen er 2 g.", "Under 2 g er tungtopløseligt."],
              svarTekst: "Krukkerne står på hylderne.",
              slut: "CaSO₄ (gips) og AgCl er tungtopløselige. KNO₃ og CaCl₂ er letopløselige." }],
          faerdig: function (s) { s.springSorteret(); } },

        { id: "regn", navn: "Regn bundfaldet ud", salt: "NaCl", tilsat: 60, krukke: false, skjul: ["oploest", "bundfald"], tavle: [{ id: "NaCl", g: 36, type: "let" }],
          trin: [
            { type: "felt", spm: "Der er tilsat 60 g NaCl. Hvor mange gram NaCl er opløst?", pre: "Opløst", enhed: "g", facit: 36, tol: 0.005, til: "etiket-oploest",
              start: function (s) { s.etiketAktiv = "oploest"; },
              efter: function (s) { s.skjul.oploest = false; s.etiketAktiv = null; },
              fejl: function (v) {
                  if (v === 60) return "60 g er det tilsatte. Vandet kan højst opløse det, der står på papiret.";
                  if (v === 24) return "24 g er bundfaldet. Spørgsmålet er, hvor meget der er opløst.";
                  return "Se på papiret. 100 mL vand kan højst opløse 36 g NaCl ved 20 °C.";
              },
              hint: ["Se på papiret til højre.", "Vandet kan ikke opløse mere end det, der står på papiret.", "100 mL vand opløser højst 36 g NaCl."],
              slut: "Vandet har opløst de 36 g, det højst kan." },
            { type: "felt", spm: "Hvor mange gram NaCl ligger som bundfald?", pre: "Bundfald", enhed: "g", facit: 24, tol: 0.005, til: "etiket-bundfald",
              start: function (s) { s.etiketAktiv = "bundfald"; },
              efter: function (s) { s.skjul.bundfald = false; s.etiketAktiv = null; },
              fejl: function (v) {
                  if (v === 60) return "60 g er alt det tilsatte. 36 g af det er opløst.";
                  if (v === 36) return "36 g er det opløste. Bundfaldet er resten.";
                  if (v === 96) return "Bundfaldet er det tilsatte minus det opløste.";
                  return "Bundfaldet er det tilsatte minus det opløste.";
              },
              hint: ["Bundfaldet er den del, der ikke er opløst.", "Der er tilsat 60 g, og 36 g er opløst.", "Regn 60 g − 36 g."],
              slut: "60 g − 36 g = 24 g. Der ligger 24 g NaCl som bundfald." }],
          faerdig: function (s) { s.skjul.oploest = false; s.skjul.bundfald = false; } }
    ];

    /* =====================================================================
       FANE 3: VARMT OG KOLDT (gylden regn i Kemibogen C 2.4 og kurven)
       ===================================================================== */
    O.VARM = [
        { id: "varm", navn: "Varm vandet op", salt: "KNO3", tilsat: 50, temp: 20, krukke: false,
          trin: [
            { type: "handling", spm: "Varm vandet op til 40 °C. Klik på + på varmepladen.", el: "plus", boble: "Klik",
              maal: function (s) { return s.temp >= 40; },
              goer: function (s) { s.temp = 40; s.visTemp = 40; s.bunke = 0; s.fyldPrikker(); },
              hint: ["Knappen + sidder på varmepladen.", "Hvert klik gør vandet 10 °C varmere.", "Klik to gange på +."] },
            { type: "valg", spm: "Hvad skete der med bundfaldet, da vandet blev varmere?",
              svar: [{ t: "Det blev opløst", ok: true },
                     { t: "Det fordampede", forkl: "Saltet fordamper ikke ved 40 °C. Sedlen viser, at alt er opløst." },
                     { t: "Det smeltede", forkl: "KNO₃ smelter først ved 334 °C. Saltet er blevet opløst i vandet." }],
              hint: ["Se på bunden af glasset.", "Se på sedlen.", "Bundfaldet er 0 g, og opløst er 50 g."],
              slut: "Bundfaldet blev opløst, da vandet blev varmere." },
            { type: "valg", spm: "Hvad sker der med den mængde KNO₃, vandet kan opløse, når det bliver varmere?",
              svar: [{ t: "Den bliver større", ok: true },
                     { t: "Den bliver mindre", forkl: "Ved 20 °C lå der bundfald. Ved 40 °C er alt opløst, så vandet kan opløse mere." },
                     { t: "Den er den samme", forkl: "Ved 20 °C lå der bundfald, og ved 40 °C er alt opløst. Mængden har ændret sig." }],
              hint: ["Ved 20 °C lå der bundfald.", "Ved 40 °C er alle 50 g opløst.", "Varmt vand kan opløse mere."],
              slut: "Varmt vand kan opløse mere KNO₃ end koldt vand." }],
          faerdig: function (s) { s.temp = 40; s.visTemp = 40; s.bunke = 0; s.fyldPrikker(); } },

        { id: "kurve", navn: "Opløselighedskurven", salt: "KNO3", krukke: false, kurver: ["KNO3"],
          trin: [
            { type: "felt", spm: "Aflæs kurven. Hvor mange gram KNO₃ kan 100 mL vand højst opløse ved 60 °C?", pre: "Højst", enhed: "g", facit: 110, tol: 0.05, til: "kurve-maerke",
              start: function (s) { s.markT = 60; },
              efter: function (s) { s.markT = null; s.aflaest.push({ salt: "KNO3", t: 60 }); },
              fejl: function (v) {
                  if (v === 60) return "60 er temperaturen. Gå lodret op fra 60 °C til kurven, og aflæs til venstre.";
                  if (v > 140) return "Gå lodret op fra 60 °C til kurven, og vandret ind til aksen til venstre.";
                  return "Aflæs igen. Gå lodret op fra 60 °C, og vandret ind til aksen.";
              },
              hint: ["Find 60 °C på den vandrette akse.", "Gå lodret op til kurven, hvor der står \"?\".", "Gå vandret ind til aksen til venstre. Den er lidt over 100 g."],
              slut: "Ved 60 °C kan 100 mL vand opløse ca. 110 g KNO₃." },
            { type: "handling", spm: "Tegn kurven for natriumchlorid ind. Klik på + NaCl øverst på papiret.", el: "kurve-NaCl", boble: "Klik",
              start: function (s) { s.kurveKnap = true; },
              maal: function (s) { return s.kurver.indexOf("NaCl") >= 0; },
              goer: function (s) { s.klik("kurve-NaCl"); },
              efter: function (s) { s.kurveKnap = false; },
              hint: ["Knappen står øverst til højre på papiret.", "Der står + NaCl på knappen.", "Klik på + NaCl."] },
            { type: "valg", spm: "Hvilket salt opløses næsten lige godt i koldt og varmt vand?",
              svar: [{ t: "NaCl", ok: true },
                     { t: "KNO₃", forkl: "KNO₃-kurven stiger fra 13 g til 246 g. Det er NaCl-kurven, der næsten er vandret." },
                     { t: "Begge", forkl: "KNO₃-kurven stiger meget. Kun NaCl-kurven er næsten vandret." }],
              hint: ["Sammenlign de to kurver på papiret.", "Find den kurve, der er næsten vandret.", "Formlen står ved enden af kurven."],
              slut: "NaCl-kurven er næsten vandret. Varmt vand opløser kun lidt mere NaCl." }],
          faerdig: function (s) { s.aflaest.push({ salt: "KNO3", t: 60 }); if (s.kurver.indexOf("NaCl") < 0) s.kurver.push("NaCl"); } },

        { id: "afkoel", navn: "Afkøl opløsningen", salt: "KNO3", tilsat: 100, temp: 60, krukke: false, kurver: ["KNO3"], tilsatLinje: true, skjul: ["bundfald"],
          trin: [
            { type: "handling", spm: "Afkøl opløsningen til 20 °C. Klik på − på varmepladen.", el: "minus", boble: "Klik",
              maal: function (s) { return s.temp <= 20; },
              goer: function (s) { s.temp = 20; s.visTemp = 20; s.bunke = s.bunkeHoejde(s.bundfald()); s.fyldPrikker(); },
              hint: ["Knappen − sidder på varmepladen.", "Hvert klik gør vandet 10 °C koldere.", "Klik fire gange på −."] },
            { type: "valg", spm: "Hvad skete der i glasset, da opløsningen blev afkølet?",
              svar: [{ t: "Der kom bundfald", ok: true },
                     { t: "Vandet frøs", forkl: "Vandet fryser først ved 0 °C. Det faste stof på bunden er KNO₃." },
                     { t: "Saltet fordampede", forkl: "Saltet er ikke fordampet. Det ligger som fast stof på bunden." }],
              hint: ["Se på bunden af glasset.", "Koldt vand kan opløse mindre end varmt vand.", "Det, der ikke kan være opløst, bliver fast."],
              slut: "Koldt vand kan opløse mindre KNO₃. Det, der ikke kan være opløst, bliver til bundfald. Sådan virker forsøget gylden regn i Kemibogen." },
            { type: "felt", spm: "Hvor mange gram KNO₃ ligger som bundfald ved 20 °C?", pre: "Bundfald", enhed: "g", facit: 68.4, tol: 0.025, til: "etiket-bundfald",
              start: function (s) { s.etiketAktiv = "bundfald"; },
              efter: function (s) { s.skjul.bundfald = false; s.etiketAktiv = null; },
              fejl: function (v) {
                  if (Math.abs(v - 31.6) < 1.5) return "Det er den mængde, der stadig er opløst ved 20 °C. Bundfaldet er resten.";
                  if (Math.abs(v - 100) < 0.5) return "100 g er alt det tilsatte. En del er stadig opløst.";
                  return "Aflæs, hvor meget 100 mL vand kan opløse ved 20 °C, og træk det fra 100 g.";
              },
              hint: ["Aflæs kurven ved 20 °C.", "100 mL vand kan opløse ca. 32 g KNO₃ ved 20 °C.", "Regn 100 g − 32 g."],
              slut: "Ved 20 °C er ca. 32 g opløst. 100 g − 32 g = 68 g ligger som bundfald." }],
          faerdig: function (s) { s.temp = 20; s.visTemp = 20; s.skjul.bundfald = false; s.bunke = s.bunkeHoejde(s.bundfald()); s.fyldPrikker(); } },

        { id: "hvorvarm", navn: "Hvor varmt?", frivillig: true, knap: "Udfordring →", salt: "KNO3", tilsat: 80, temp: 20, krukke: false, kurver: ["KNO3"], tilsatLinje: true,
          trin: [
            { type: "felt", spm: "Der er tilsat 80 g KNO₃. Hvor varmt skal vandet mindst være, før alt er opløst?", pre: "Temperatur", enhed: "°C",
              facit: function () { return Math.round(D.temperaturFor(D.salt("KNO3"), 80)); }, tol: 0.08,
              film: function (s) { s.temp = Math.round(D.temperaturFor(D.salt("KNO3"), 80)); },
              fejl: function (v) {
                  if (v === 80) return "80 er antallet af gram. Find det sted, hvor den stiplede linje for 80 g møder kurven.";
                  return "Find det sted, hvor den stiplede linje for 80 g møder kurven, og aflæs temperaturen under det.";
              },
              hint: ["Den stiplede linje viser de 80 g, der er tilsat.", "Find, hvor linjen møder kurven.", "Gå lodret ned til temperaturaksen."],
              slut: "Ved ca. 48 °C kan 100 mL vand netop opløse 80 g KNO₃. Varmepladen viser det nu." }],
          faerdig: function (s) { s.temp = s.visTemp = Math.round(D.temperaturFor(D.salt("KNO3"), 80)); s.bunke = 0; s.fyldPrikker(); } }
    ];
    O.VARM_FRI = { pause: "Vælg et salt, tilsæt det med spatlen, og skru op og ned for varmen.",
                   alle: "Du har klaret fanen. Vælg et salt, tilsæt det med spatlen, og skru op og ned for varmen." };
}());
