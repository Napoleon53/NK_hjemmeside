/* =====================================================================
   trin.js - byggestenene til forsoegets js/forloeb.js (oevelse 2-4)

   Et trin afgoeres af, hvad der STAAR paa bordet, eller af et tal i
   resultatskemaet. kol er kolonnen, trinnet hoerer til: laves den om,
   aabnes trinnet igen (maaling.js). felt er den post, eleven skriver.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, T = NK.TEKST.trin, M = NK.MAALING, FS = NK.FORSOEG, gange = {};

    var H = NK.TRIN = {
        V: function (gg) { return B.volumen(gg); },
        trin: function (afsnit, id, kol, naar, peg, felt) {
            var t = T[id];
            return { id: id, afsnit: afsnit, kol: kol, felt: felt, kort: t.kort, tekst: t.tekst, hint: t.hint, sig: t.sig, peg: peg, naar: { proev: naar } };
        },
        post: function (afsnit, id, felt, peg) {
            return H.trin(afsnit, id, felt === "gen" ? null : felt.slice(0, 2), function () { return M.har(felt); }, peg, felt);
        },
        omslag: function (afsnit, id, k) {
            return H.trin(afsnit, id, k, function () { return !!M.TILSTAND["omslag_" + k] || M.har(k + "e"); }, "buret");
        },
        /* Hvert afsnit er delt i en udfoerelse og en beregning */
        beregn: function (t) { t.del = "beregning"; return t; },
        /* Titrering 2 er frivillig: trinnet er skjult i listen og gjort, saa
           snart titrering 1 er det - indtil eleven vaelger den til */
        ekstra: function (k, t) {
            var proev = t.naar.proev;
            t.ekstra = k;
            t.naar = { proev: function (b, F) { return M.ekstra(k) ? proev(b, F) : M.har(k + "1e"); } };
            return t;
        },
        /* Titreringerne af standarden (b) eller proeven (e) er faerdige */
        titreret: function (k) { return M.har(k + "1e") && (!M.ekstra(k) || M.har(k + "2e")); },
        /* Hanen er lukket, og menisken staar paa skalaen med mindst mL tilbage */
        buretKlar: function (bord, mL) { return B.volumen(bord.g.buret) >= mL && !M.buretFejl(bord); },
        /* En portion af slagsen s, der ikke er titreret, i en af kolberne */
        portion: function (bord, s, krav) {
            return M.kolber(bord).some(function (c) { return FS.kolonneAf(c) === s && M.titrant(c) < 0.03 && (!krav || krav(c)); });
        },
        baadTom: function (bord) { return NK.Stof.gram(bord.g.baad.indhold, FS.masse.stof) < 0.0015; },
        /* Kemichael kommer, hver gang eleven er paa vej ud ad et galt spor.
           Han stopper intet, og bemaerkningerne skifter */
        galt: function (id, peg, proev) {
            return { id: id, igen: 15, naar: { proev: proev }, saa: function (F, kilde) {
                var l = NK.TEKST.galt[id], nr = gange[id] || 0;
                gange[id] = nr + 1;
                F.udfoer({ sig: l[nr % l.length], udtryk: "skeptisk", slags: "advarsel", peg: peg }, kilde);
            } };
        }
    };
}());
