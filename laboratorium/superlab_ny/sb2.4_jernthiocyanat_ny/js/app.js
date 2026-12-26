/* =====================================================================
   app.js - forsoegets side

   Hele skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   tastatur, logbog, forloebskort, Start forfra) ligger i
   ../../laboratoriet/js/side.js. Her staar kun det, der er saerligt for
   dette forsoeg: de to dele (som data til motorens dele.js, M39),
   billedet af de syv glas, de fire glas ovenfra og de to krav, der
   aabner quizzen og tegneserien.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var side = NK.Side.start({
        navn: "sb24",
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: NK.TEKST,
        tomTekst: NK.TEKST["glas-tom-start"],
        forloeb: NK.FORLOEB,

        /* Kortet »Sagt i laboratoriet« (S13): forloebets replikker kommer
           altid med; her ogsaa Kemichaels uheld og advarsler. Smaasnakken
           (kaffen, kigget ind) kommer aldrig. */
        historik: ["spild", "voldsom", "affald", "vask", "forurenet"],

        /* De to dele paa ét bord (../../laboratoriet/js/dele.js, M39): del 1
           er de syv glas, del 2 fortyndingen. Hver genstand har sit `del` i
           js/opstilling.js, og knapperne har data-del i index.html. Der
           skiftes aldrig del af sig selv (F28): pilen paa vaeggen dukker op
           og blinker, naar del 1 er gjort (F43), og eleven skifter med den,
           med knapperne eller med tasterne 1 og 2. Forloebslisten viser den
           del, eleven staar i, og den anden som én linje (F49). Start forfra
           begynder HELE forsoeget forfra og siger det, hvis man kom fra
           del 2. */
        dele: {
            liste: [1, 2],
            titler: NK.TEKST.dele,
            taster: { "1": 1, "2": 2 },
            pil: { i: 1, til: 2, flag: "del1_gjort", besked: NK.TEKST["del1-gjort"] },
            forfra: NK.TEKST["forfra-del2"],
            /* Billedet og visningen ovenfra lukkes foer et skift */
            foerSkift: function () { NK.BILLEDE.luk(); NK.OVENFRA.luk(); }
        },

        /* Quizzen (../../laboratoriet/js/quiz.js) laases op, naar eleven har
           taget billedet og noteret alle syv glas. Spoergsmaalene staar i
           js/tekst.js under "quiz". */
        quiz: { krav: { journal: "billede", faerdig: true } },

        /* Tegneserien (../../laboratoriet/js/tegneserie.js) laases op, naar
           BEGGE dele er gjort: billedet af de syv glas og sammenligningen
           ovenfra. Ruderne bygges af js/serie.js ud fra de to journalers
           oejebliksbilleder, og teksterne staar i js/tekst.js under
           "serie". */
        serie: { krav: { alle: [
            { journal: "billede", faerdig: true },
            { journal: "fortynding", faerdig: true }
        ] } },
        ruder: function (bord) { return NK.SERIE.ruder(bord); },

        tast: function (e) {
            if (e.key === "s" || e.key === "S") { this.visning(); return true; }
            return false;
        },

        efterStart: function (s) {
            /* ----- Billedet og visningen ovenfra ------------------------- */
            function efterSvar() {
                /* Et nyt svar kan goere trinnet faerdigt med det samme */
                s.forloeb.opdater();
                s.opdaterForloeb();
                s.opdaterPanel();
            }

            s.tagBillede = function () {
                if (NK.el("billede").classList.contains("vis")) { NK.BILLEDE.luk(); return; }
                s.lukOverlay();
                NK.BILLEDE.aabn(s.bord(), efterSvar);
            };
            s.seOvenfra = function () {
                if (NK.el("ovenfra").classList.contains("vis")) { NK.OVENFRA.luk(); return; }
                s.lukOverlay();
                NK.OVENFRA.aabn(s.bord(), efterSvar);
            };
            /* Tasten S viser den visning, delen hoerer til */
            s.visning = function () {
                if (s.dele.nu() === 2) s.seOvenfra(); else s.tagBillede();
            };

            NK.el("billedknap").addEventListener("click", function () { s.tagBillede(); });
            NK.el("billede-luk").addEventListener("click", function () { NK.BILLEDE.luk(); });
            NK.el("billede").addEventListener("click", function (e) {
                if (e.target === this) NK.BILLEDE.luk();
            });
            NK.el("ovenfraknap").addEventListener("click", function () { s.seOvenfra(); });
            NK.el("ovenfra-luk").addEventListener("click", function () { NK.OVENFRA.luk(); });
            NK.el("ovenfra").addEventListener("click", function (e) {
                if (e.target === this) NK.OVENFRA.luk();
            });

            NK.el("serie").addEventListener("click", function (e) {
                if (e.target === this && s.serie) s.serie.luk();
            });

            NK.billede = NK.BILLEDE;
            NK.ovenfra = NK.OVENFRA;
        }
    });
}());
