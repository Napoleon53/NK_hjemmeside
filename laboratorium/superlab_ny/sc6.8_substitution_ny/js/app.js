/* =====================================================================
   app.js - forsoegets side

   Hele skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   tastatur, noter, forloebskort, Start forfra) ligger i
   ../../laboratoriet/js/side.js. sc6.8 har hverken et maaleskema eller
   en beregning, saa her staar kun det allermindste: hvad bordet er, hvad
   forloebet er, hvilke af Kemichaels scener der skal med i »Sagt i
   laboratoriet« (S13), og de to krav, der aabner quizzen og
   tegneserien. Spoergsmaalene og tegneseriens ord staar i js/tekst.js,
   og ruderne bygges af js/serie.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.Side.start({
        navn: "sc68",
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: NK.TEKST,
        tomTekst: NK.TEKST["glas-tom-start"],
        forloeb: NK.FORLOEB,

        /* Kortet »Sagt i laboratoriet«: forloebets replikker og
           Kemichaels uheld og advarsler. Der er hverken vask eller
           pulverglas paa bordet i sc6.8, saa »vask« og »forurenet« staar
           ikke i listen (M27). */
        historik: ["spild", "voldsom", "affald"],

        /* Quizzen (../../laboratoriet/js/quiz.js) laases op, naar der er
           dryppet AgNO3 i begge glas - trinnet paavis, som saetter flaget
           paavist (js/forloeb.js). I den gamle sc6.8 var det pH-papiret og
           AgNO3; pH-maalingen er ikke et vilkaar her, fordi trinnet ikke
           kraever den. */
        quiz: { krav: { flag: "paavist" } },

        /* Tegneserien (../../laboratoriet/js/tegneserie.js) laases op, naar
           forsoeget er slut: begge glas testet og resterne afleveret. Et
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
