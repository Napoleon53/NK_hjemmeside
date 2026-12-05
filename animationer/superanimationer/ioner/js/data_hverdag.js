/* =====================================================================
   data_hverdag.js - fane 4 "Ioner i hverdagen" i den samlede Ioner

   Ny 5. dec. 2026, da Ioner og Ionernes navne blev samlet. Fanen samler
   Ioners "Grundstof eller ion?" (cornflakes og tandpasta), Ionernes navnes
   mineralvand (fra navn til formel) og sammensatte ioner (sulfat, kridt og
   salmiak med kuglemodellen) paa én hylde, der fyldes op (js/sim_hylde.js).
   Udfordringen (R29) bruger det hele: en ion i kridt ud fra protoner og
   elektroner, og dens navn. Spillet paa tid (R26, js/sim_spil.js) har sin egen
   fane 5, Highscore (T28c), og udfordringen er frivillig (R29).

   Teksterne er for det meste Ioners og Ionernes navnes, rettet til hylden.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    function tre(svar) { return [{ t: svar[0], ok: true }, svar[1], svar[2]]; }
    function klikVare(navn, spm, hint, zoom) {
        return { type: "handling", spm: spm, el: "ting-" + navn, boble: "Klik",
            start: function (s) { s.vis(navn); },
            klik: function (s, id) { if (id !== "ting-" + navn) return; if (zoom) s.zoomTil(navn, zoom); else s.aabnLup(navn); },
            maal: function (s) { return s.lup === navn && (!zoom || s.zoom === zoom) && !s.iGang(); },
            goer: function (s) { if (zoom) s.zoomTil(navn, zoom); else s.aabnLup(navn); },
            hint: hint };
    }
    /* Et spoergsmaal om én raekke i skemaet: n = ionens navn, f = formlen */
    function raekke(i, n, f, spm, svar, hint, slut, ekstra) {
        return { type: "valg", spm: spm, til: n && f ? "rad-" + i : "celle-" + i + (n ? "-n" : "-f"),
            svar: tre(svar),
            start: function (s) { if (ekstra) ekstra(s); s.spoerg(i, n, f); },
            efter: function (s) { s.svar(i, n, f); },
            hint: hint, slut: slut };
    }
    var ALLE = ["natriummetal", "cornflakes", "tandpasta", "mineralvand", "kridt", "salmiak"];

    D.HVERDAG_OPG = [
        { id: "natrium", navn: "Grundstof eller ion?", ting: ["natriummetal", "cornflakes"],
          trin: [klikVare("cornflakes", "Pakken siger natrium. Klik på cornflakespakken, og se indholdet i luppen.",
                     ["Cornflakespakken står på den øverste hylde.", "Luppen viser partiklerne i cornflakes.", "Klik på cornflakespakken."]),
                 raekke(0, true, true, "Cornflakespakken siger natrium. Hvilke partikler viser luppen?",
                     ["natriumioner, Na⁺", { t: "natriumatomer, Na", forkl: "Natriumatomer er grundstoffet natrium, et blødt metal, der reagerer voldsomt med vand. Det står i glasset til venstre." },
                                          { t: "neonatomer, Ne", forkl: "Natriumionen har samme elektronstruktur som neon, men kernen har stadig 11 protoner. Det er natrium." }],
                     ["Grundstoffet natrium er et blødt metal, der reagerer voldsomt med vand.", "I maden er natrium til stede som ioner.", "Natrium står i hovedgruppe 1 og danner Na⁺."],
                     "Cornflakes indeholder natriumioner, Na⁺. Grundstoffet natrium er et metal og hører ikke hjemme i maden."),
                 { type: "valg", spm: "Hvor mange protoner har natriumionen Na⁺ i kernen?", til: "skilt",
                   svar: tre(["11", { t: "10", forkl: "10 er antallet af elektroner i Na⁺. Protonerne bliver i kernen." },
                                    { t: "12", forkl: "Natriumatomet afgiver en elektron og optager ikke en proton. Kernen har stadig 11 protoner." }]),
                   start: function (s) { s.skiltSpm = true; },
                   efter: function (s) { s.skiltSpm = false; s.skilt = "Na⁺: 11 protoner"; },
                   hint: ["Natrium har atomnummer 11.", "Det er elektronerne, der afgives.", "Protonerne bliver i kernen."],
                   slut: "Natriumionen har 11 protoner ligesom natriumatomet. Antallet af protoner afgør grundstoffet, så Na⁺ er stadig natrium." },
                 klikVare("tandpasta", "Tandpastaen siger fluor. Klik på tandpastaen.",
                     ["Tandpastaen ligger på den øverste hylde til højre.", "Luppen viser partiklerne i tandpastaen.", "Klik på tandpastatuben."]),
                 raekke(1, false, true, "Tandpastaen siger fluor. Hvilken ion viser luppen?",
                     ["F⁻", { t: "F⁺", forkl: "Fluor står i hovedgruppe 7 og optager 1 elektron. Ionen er negativ." },
                            { t: "F₂", forkl: "F₂ er difluor, grundstoffet fluor, en giftig gas. I tandpastaen er fluor til stede som ioner." }],
                     ["Fluor er et ikke-metal i hovedgruppe 7.", "Ikke-metaller optager elektroner.", "Fluoratomet optager 1 elektron."],
                     "Tandpastaen indeholder ionen F⁻."),
                 raekke(1, true, false, "Hvad hedder ionen F⁻?",
                     ["fluorid", { t: "fluor", forkl: "Fluor er grundstoffets navn. Navnet på en negativ ion ender på -id." },
                                 { t: "fluor(I)id", forkl: "Ikke-metaller danner kun én slags ion, så ladningen står ikke i navnet." }],
                     ["F⁻ er en negativ ion.", "Navnet på en negativ ion ender på -id.", "Chlor bliver til chlorid."],
                     "I hverdagen siger man fluor i tandpastaen. Kemisk set er det fluorid, F⁻.")],
          faerdig: function (s) { s.vis("tandpasta"); s.aabnLup("tandpasta"); s.svar(0, true, true); s.svar(1, true, true); s.film = 0; } },

        { id: "mineralvand", navn: "Mineralvandet", ting: ALLE.slice(0, 3), tab: [0, 1],
          trin: [klikVare("mineralvand", "Klik på mineralvandet, og se ionerne i vandet.",
                     ["Mineralvandet står på den nederste hylde.", "Luppen viser partiklerne i vandet.", "Klik på flasken."]),
                 raekke(2, false, true, "Etiketten siger chlorid. Hvordan skrives chlorid?",
                     ["Cl⁻", { t: "Cl₂", forkl: "Cl₂ er dichlor, et molekyle af to chloratomer. Endelsen -id betyder en negativ ion." },
                             { t: "Cl⁺", forkl: "Endelsen -id betyder en negativ ion." }],
                     ["Endelsen -id betyder en negativ ion af ikke-metallet.", "Chlor står i hovedgruppe 7 og optager 1 elektron.", "Er ladningen 1, skrives kun fortegnet."],
                     "Chlorid skrives Cl⁻. Nu kan chloridionerne ses i luppen.",
                     function (s) { s.nyRad(2, true, false); }),
                 raekke(3, false, true, "Etiketten siger magnesium. Hvordan skrives magnesiumionen?",
                     ["Mg²⁺", { t: "Mg⁺", forkl: "I hovedgruppe 2 afgiver atomet 2 elektroner. Ladningen er +2." },
                              { t: "Mg²⁻", forkl: "Magnesium er et metal og afgiver elektroner. Ionen er positiv." }],
                     ["Åbn det periodiske system på væggen.", "Magnesium står i hovedgruppe 2.", "Metaller afgiver elektroner og bliver til positive ioner."],
                     "Magnesiumionen skrives Mg²⁺. Kuglen med ? i luppen er en sammensat ion.",
                     function (s) { s.nyRad(3, true, false); })],
          faerdig: function (s) { s.vis("mineralvand"); s.aabnLup("mineralvand"); s.svar(2, true, true); s.svar(3, true, true); s.film = 0; } },

        { id: "sammensat", navn: "Sammensatte ioner", ting: ALLE.slice(0, 4), tab: [0, 1, 2, 3],
          trin: [raekke(4, false, true, "Luppen viser én sulfation fra mineralvandet. Hvordan skrives sulfat?",
                     ["SO₄²⁻", { t: "S²⁻", forkl: "S²⁻ hedder sulfid og er ét svovlatom. Tæl atomerne i luppen." },
                               { t: "SO₄⁻", forkl: "Se ladningen ved klammen. Sulfat har ladningen 2−." }],
                     ["Tæl atomerne i luppen.", "Der er ét svovlatom og fire oxygenatomer.", "Ladningen står ved klammen."],
                     "Sulfat er en sammensat ion af et svovlatom og fire oxygenatomer med en fælles ladning. Den skrives SO₄²⁻.",
                     function (s) { s.zoomTil("mineralvand", "SO4"); s.nyRad(4, true, false); }),
                 { type: "valg", spm: "Hvad gælder ladningen 2− i sulfat, SO₄²⁻, for?", til: "skilt",
                   svar: tre(["hele ionen", { t: "hvert oxygenatom", forkl: "Klammen om modellen viser, at ladningen gælder for hele gruppen af atomer." },
                                            { t: "svovlatomet", forkl: "Svovlatomet har ikke ladningen alene. Klammen om modellen viser, hvad ladningen gælder for." }]),
                   start: function (s) { s.skiltSpm = true; },
                   efter: function (s) { s.skiltSpm = false; s.skilt = "Ladningen gælder hele ionen"; },
                   hint: ["Se på klammen om modellen.", "Ladningen står uden for klammen.", "Klammen omslutter alle fem atomer."],
                   slut: "Ladningen 2− gælder for hele ionen. En sammensat ion opfører sig som én samlet partikel." },
                 klikVare("kridt", "Kridt består af calciumcarbonat. Klik på kridtet.",
                     ["Kridtet er kommet frem på den nederste hylde.", "Luppen viser én af ionerne i kridt.", "Klik på kridtet."], "CO3"),
                 raekke(5, true, true, "Kridt består af calciumcarbonat. Hvilken sammensat ion viser luppen?",
                     ["carbonat, CO₃²⁻", { t: "carbondioxid, CO₂", forkl: "CO₂ er et molekyle uden ladning. Modellen har tre oxygenatomer og en ladning." },
                                        { t: "carbid, C⁴⁻", forkl: "Et navn på -id er en ion af ét atom. Modellen viser et carbonatom med tre oxygenatomer." }],
                     ["Navnet calciumcarbonat ender på ionens navn.", "Calcium er den positive ion.", "Modellen viser ét C og tre O."],
                     "Kridt indeholder carbonat, CO₃²⁻."),
                 klikVare("salmiak", "Salmiak består af ammoniumchlorid. Klik på salmiakken.",
                     ["Salmiakken er kommet frem på den nederste hylde.", "Luppen viser én af ionerne i salmiak.", "Klik på salmiakpastillerne."], "NH4"),
                 raekke(6, true, true, "Salmiak består af ammoniumchlorid. Hvilken sammensat ion viser luppen?",
                     ["ammonium, NH₄⁺", { t: "ammoniak, NH₃", forkl: "Ammoniak er et molekyle uden ladning. Modellen har fire hydrogenatomer og en ladning." },
                                       { t: "chlorid, Cl⁻", forkl: "Chlorid er også i salmiak, men den består af ét atom. Den sammensatte ion er den positive." }],
                     ["I ammoniumchlorid er chlorid den negative ion.", "Den sammensatte ion er den positive.", "Modellen viser ét N og fire H."],
                     "Salmiak indeholder ammonium, NH₄⁺, den eneste positive sammensatte ion.")],
          faerdig: function (s) { s.vis("kridt"); s.vis("salmiak"); s.zoomTil("salmiak", "NH4"); s.svar(4, true, true); s.svar(5, true, true); s.svar(6, true, true); s.film = 0; } },

        { id: "udfordring", navn: "Udfordring", frivillig: true, knap: "Udfordring →", ting: ALLE, tab: [0, 1, 2, 3, 4, 5, 6],
          trin: [raekke(7, false, true, "Kridt indeholder også en ion med 20 protoner og 18 elektroner. Hvilken ion er det?",
                     ["Ca²⁺", { t: "Ar", forkl: "Ionen har 18 elektroner ligesom argon, men argon har 18 protoner. 20 protoner er calcium." },
                              { t: "Ca²⁻", forkl: "Der er 2 protoner mere end elektroner. Ladningen er +2." }],
                     ["Antallet af protoner afgør grundstoffet. Åbn det periodiske system.", "Grundstoffet med atomnummer 20 er calcium.", "Ladningen er protoner minus elektroner."],
                     "20 protoner er calcium, og 20 − 18 giver ladningen +2. Ionen er Ca²⁺.",
                     function (s) { s.aabnLup("kridt"); s.skilt = "20 protoner og 18 elektroner"; s.skiltOk = false; s.nyRad(7); }),
                 raekke(7, true, false, "Hvad hedder ionen Ca²⁺?",
                     ["calciumion", { t: "calcium(II)ion", forkl: "Calcium står i hovedgruppe 2 og danner kun én slags ion. Derfor skal der ikke romertal i navnet." },
                                    { t: "calcium", forkl: "Calcium er grundstoffet, et metal. Ionen hedder metallets navn efterfulgt af ion." }],
                     ["Calcium står i hovedgruppe 2.", "Metallerne i hovedgruppe 1, 2 og 3 får ikke romertal.", "Metallets navn efterfulgt af ion."],
                     "Ca²⁺ hedder calciumion. Kridt består af calciumioner og carbonationer.",
                     function (s) { s.skilt = "Ca²⁺: 20 protoner og 18 elektroner"; s.skiltOk = true; })],
          faerdig: function (s) { s.aabnLup("kridt"); s.svar(7, true, true); s.skilt = "Ca²⁺: 20 protoner og 18 elektroner"; s.skiltOk = true; s.film = 0; } }
    ];

    /* Highscorefanen (R26, T28c 5. dec. 2026): spillet paa tid har sin egen fane 5 */
    D.SPIL_OPG = [
        { id: "spil", navn: "Navne på tid", scene: "spil", slags: "spil",
          trin: [{ type: "spil", start: function (s) { s.spilKlar(); },
                   spil: { liste: "ioner", titel: "Ionernes navne på tid", runder: 10, bonusTid: 10,
                           regel: "Klik på det rigtige navn eller den rigtige formel. Hver anden runde går den anden vej. Jo hurtigere du er, jo flere point får du.",
                           tillad: ["svar-0", "svar-1", "svar-2"],
                           ny: function (s, nr) { s.spilNy(nr); },
                           spm: function (s) { return s.spilSpm(); } } }],
          faerdig: function (s) { s.spilKlar(); } }
    ];
}());
