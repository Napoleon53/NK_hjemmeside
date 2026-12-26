/* =====================================================================
   app.js - forsoegets side

   Hele skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   tastatur, noter, forloebskort, Start forfra) ligger i
   ../../laboratoriet/js/side.js. sc2.6 har hverken et maaleskema eller
   en beregning, saa her staar kun det allermindste: hvad bordet er, hvad
   forloebet er, hvilke af Kemichaels scener der skal med i »Sagt i
   laboratoriet« (S13), og de to krav, der aabner quizzen og
   tegneserien (K6's anden session). Spoergsmaalene og tegneseriens ord
   staar i js/tekst.js, og ruderne bygges af js/serie.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.Side.start({
        navn: "sc26",
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: NK.TEKST,
        tomTekst: NK.TEKST["glas-tom-start"],
        forloeb: NK.FORLOEB,

        /* Kortet »Sagt i laboratoriet«: forloebets replikker og
           Kemichaels uheld og advarsler. Der er en vask i stinkskabet, saa
           »vask« skal med - ellers noteres hans ord om kobber i kloakken
           ikke (M27). */
        historik: ["spild", "voldsom", "affald", "vask", "forurenet"],

        /* Quizzen (../../laboratoriet/js/quiz.js) laases op, naar begge
           tests er lavet - som i den gamle sc2.6. De to flag saettes af
           forloebets udloesere (js/forloeb.js), saa quizzen bliver aaben,
           ogsaa naar glassene er toemt. */
        quiz: { krav: { alle: [{ flag: "cu_paavist" }, { flag: "br_paavist" }] } },

        /* Tegneserien (../../laboratoriet/js/tegneserie.js) laases op, naar
           forsoeget er slut: begge tests lavet og resterne afleveret. Et
           flag, saa den bliver aaben, ogsaa hvis et glas fyldes igen. */
        serie: { krav: { flag: "afleveret" } },
        ruder: function (bord) { return NK.SERIE.ruder(bord); },

        /* M6: tegneseriens oejeblikke er historie - de gemmes med flagene,
           saa en tegneserie, som flaget afleveret har laast op, ikke staar
           tom efter en genindlaesning */
        historie: { oejeblikke: NK.SERIE.OEJEBLIKKE },

        /* Start forfra: tegneseriens oejeblikke ryddes med bordet */
        vedAendring: function (grund) {
            if (grund === "nulstil") NK.SERIE.nulstil();
        },

        /* Et klik ved siden af tegneserien lukker den, som de andre
           overlays */
        efterStart: function (s) {
            NK.el("serie").addEventListener("click", function (e) {
                if (e.target === this && s.serie) s.serie.luk();
            });
        }
    });
}());
