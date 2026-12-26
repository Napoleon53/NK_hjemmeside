/* =====================================================================
   app.js - proevebordets side

   Hele skallen - tegneloekken, panelet og zoomboblen i det, noterne med
   uheldene og det, Kemichael har sagt, lyd, intro, rundvisning,
   tastatur, panelknappen, mundkurven og Start forfra - ligger i
   ../../js/side.js. Proevebordets egen app.js var forlaegget for den
   faelles skal og den sidste dublering af den; siden M4 staar her kun,
   hvad bordet er.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.Side.start({
        navn: "proevebord",              /* nk-proevebord-logbog og -intro som foer */
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tomTekst: "Klik på et glas eller en flaske for at se, hvad der er i. Alt andet gør du ved at trække.",

        /* »Sagt i laboratoriet«: Kemichaels uheld og advarsler. Der er
           ingen vask paa proevebordet, saa »vask« staar ikke i listen */
        historik: ["spild", "voldsom", "affald", "forurenet"]
    });
}());
