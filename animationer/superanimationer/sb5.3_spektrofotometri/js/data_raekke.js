/* =====================================================================
   data_raekke.js - opgaverne paa fane 1 Standardrækken (B5.3)

   Runde T29 (5. dec. 2026). Bogens figur standardraekke gjort levende:
   blindprøven, standard 1, standard 2 til 5 og sodavanden med bogens tal
   (STANDARDER i Kemibogens lav_figurer.py, prøven A = 0,350 giver 13,0 µM).
   Fane 1 er fuldt stilladseret: kun valg mellem tre (R12).
   Scenen staar i sim_lab.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    function maal(id, spm, hint, svarTekst) {
        return { type: "handling", spm: spm, el: id, boble: "Klik",
            maal: function (s) { return !!s.maalt[id]; },
            goer: function (s) { s.maal(id); },
            seIgen: function (s) { s.maal(id); },
            hint: hint, svarTekst: svarTekst };
    }
    var REST = ["s2", "s3", "s4", "s5"];
    function naeste(s) { for (var i = 0; i < REST.length; i++) if (!s.maalt[REST[i]]) return REST[i]; return REST[3]; }

    D.RAEKKE_OPG = [
        /* ----- 1. Blindprøven --------------------------------------------------------------- */
        { id: "blind", navn: "Blindprøven",
          trin: [
              maal("blind", "Sæt blindprøven i spektrofotometeret.",
                  ["Blindprøven står i stativet under spektrofotometeret.", "Blindprøven har en gul ramme.", "Klik på blindprøven."],
                  "Blindprøven er målt, og spektrofotometeret er nulstillet."),
              { type: "valg", spm: "Hvad indeholder blindprøven ved målingen af E129?",
                svar: [{ t: "Vand uden E129", ok: true },
                       { t: "Sodavand", forkl: "Sodavanden er prøven, der skal måles. Blindprøven indeholder ikke E129." },
                       { t: "Stamopløsningen", forkl: "Stamopløsningen har den højeste koncentration af E129. Blindprøven indeholder ikke E129." }],
                hint: ["Blindprøven sætter absorbansen til 0.", "Det, der er i blindprøven, tæller ikke med i de næste målinger.", "Blindprøven har det samme vand som standarderne, men ingen E129."],
                slut: "Blindprøven er vand uden E129. Spektrofotometeret nulstilles med den, så kuvetten og vandet ikke tæller med i absorbansen." }
          ],
          faerdig: function (s) { s.saetOp("blind", true); } },

        /* ----- 2. Standard 1 --------------------------------------------------------------- */
        { id: "s1", navn: "Standard 1",
          trin: [
              maal("s1", "Mål absorbansen af standard 1.",
                  ["Standard 1 står ved siden af blindprøven.", "Standard 1 har en gul ramme.", "Klik på standard 1."],
                  "Absorbansen af standard 1 er 0,143."),
              { type: "valg", spm: "Hvor skal punktet for standard 1 stå på grafen?", fastOrden: true,
                svar: [{ t: "Ved c = 5,00 µM og A = 0,143", ok: true },
                       { t: "Ved c = 0,143 µM og A = 5,00", forkl: "Koncentrationen står på førsteaksen, og absorbansen står på andenaksen." },
                       { t: "Ved c = 1 µM og A = 0,143", forkl: "1 er standardens nummer. Standard 1 har koncentrationen 5,00 µM." }],
                hint: ["Hver standardopløsning giver ét punkt på grafen.", "Koncentrationen står på førsteaksen, og absorbansen står på andenaksen.", "Standard 1 har 5,00 µM E129 og absorbansen 0,143."],
                efter: function (s) { s.popPunkt("s1"); },
                slut: "Punktet for standard 1 står ved 5,00 µM og 0,143. Hver standardopløsning giver ét punkt." }
          ],
          faerdig: function (s) { s.saetOp("s1", true); } },

        /* ----- 3. Standard 2 til 5 ------------------------------------------------------------ */
        { id: "resten", navn: "Standard 2 til 5",
          trin: [
              { type: "handling", spm: "Mål absorbansen af standard 2, 3, 4 og 5.", boble: "Klik",
                el: naeste, tillad: function (s) { return REST.filter(function (id) { return !s.maalt[id]; }); },
                maal: function (s) { return REST.every(function (id) { return s.maalt[id]; }); },
                goer: function (s) { s.maalAlle(REST); },
                hint: ["Standard 2 til 5 står efter standard 1 i stativet.", "Den næste standard har en gul ramme.", "Klik på standarderne én ad gangen."],
                svarTekst: "Standard 2 til 5 er målt, og punkterne står på grafen." },
              { type: "valg", spm: "Hvordan ligger punkterne for de fem standarder?",
                svar: [{ t: "På en ret linje", ok: true },
                       { t: "På en kurve, der flader ud", forkl: "Det sker først ved høje koncentrationer. De fem punkter her ligger på en ret linje." },
                       { t: "Spredt uden system", forkl: "Absorbansen stiger, hver gang koncentrationen stiger. De fem punkter ligger på en ret linje." }],
                hint: ["Se på de fem punkter på grafen.", "Forestil dig en lineal langs punkterne.", "Alle fem punkter ligger langs den samme lige linje."],
                efter: function (s) { s.visLinje(false); },
                slut: "Punkterne ligger på en ret linje. Absorbansen stiger i samme forhold som koncentrationen af E129." },
              { type: "valg", spm: "Hvad kaldes grafen med standardopløsningernes absorbans?",
                start: function (s) { s.titelSpm = true; },
                svar: [{ t: "Standardkurven", ok: true },
                       { t: "Absorptionsspektret", forkl: "Et absorptionsspektrum viser absorbansen som funktion af bølgelængden. Her er bølgelængden 504 nm hele tiden." },
                       { t: "Titrerkurven", forkl: "En titrerkurve viser pH under en titrering. Denne graf viser absorbansen som funktion af koncentrationen." }],
                hint: ["Grafen er lavet med standardopløsninger.", "Den viser absorbansen som funktion af koncentrationen.", "Navnet begynder med standard."],
                til: "titel", flyvTekst: "Standardkurven",
                efter: function (s) { s.titelSpm = false; s.titel = "Standardkurven for E129 ved 504 nm"; },
                slut: "Grafen hedder standardkurven. Den viser standardopløsningernes absorbans som funktion af koncentrationen." }
          ],
          faerdig: function (s) { s.saetOp("resten", true); } },

        /* ----- 4. Sodavanden ------------------------------------------------------------------ */
        { id: "soda", navn: "Sodavanden",
          trin: [
              maal("soda", "Mål absorbansen af sodavanden.",
                  ["Sodavanden står yderst til højre i stativet.", "Sodavanden har en gul ramme.", "Klik på sodavanden."],
                  "Absorbansen af sodavanden er 0,350."),
              { type: "valg", spm: "Hvad er koncentrationen af E129 i sodavanden?", fastOrden: true,
                svar: [{ t: "0,350 µM", forkl: "0,350 er absorbansen. Følg den røde linje fra 0,350 hen til standardkurven og ned til førsteaksen." },
                       { t: "13,0 µM", ok: true },
                       { t: "15,0 µM", forkl: "15,0 µM er standard 3. Sodavanden har en lidt lavere absorbans end standard 3." }],
                hint: ["Den røde linje går vandret fra sodavandens absorbans hen til standardkurven.", "Fra standardkurven går linjen lodret ned til førsteaksen.", "Linjen rammer førsteaksen mellem 10 og 15 µM."],
                til: "csoda", flyvTekst: "13,0 µM",
                efter: function (s) { s.cSoda = true; },
                slut: "Koncentrationen af E129 i sodavanden er 13,0 µM. Absorbansen ligger mellem standard 2 og 3. Det gør koncentrationen også." }
          ],
          faerdig: function (s) { s.saetOp("soda", true); } }
    ];
}());
