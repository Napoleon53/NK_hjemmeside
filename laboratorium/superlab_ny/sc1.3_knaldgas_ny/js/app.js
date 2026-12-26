/* =====================================================================
   app.js - forsoegets side

   Hele skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   tastatur, noter, forloebskort, Start forfra) ligger i
   ../../laboratoriet/js/side.js. Her staar kun det, der er saerligt for
   sc1.3: hvad bordet er, hvad forloebet er, hvilke af Kemichaels scener
   der skal med i »Sagt i laboratoriet« (S13), og at et knald bliver en
   maaling i journalen »knald« med en soejle i grafen (js/maaling.js), og
   de to krav, der aabner quizzen og tegneserien (K7's anden session).
   Spoergsmaalene og tegneseriens ord staar i js/tekst.js, og ruderne
   bygges af js/serie.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var M = NK.MAALING;

    NK.Side.start({
        navn: "sc13",
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: NK.TEKST,
        tomTekst: NK.TEKST["glas-tom-start"],
        forloeb: NK.FORLOEB,

        /* Kortet »Sagt i laboratoriet«: forloebets replikker og
           Kemichaels uheld - ogsaa vandet, der slukkede flammen */
        historik: ["spild", "slukket"],

        /* Et knald er en maaling (js/maaling.js). Panelet og forloebet
           proeves med det samme, saa grafen og trinnet foelger med.
           Tegneserien faar det foerste knald med luft i (det noteres ikke
           i journalen); stedet, hvor vandet loeb ud paa bordet, og
           blandingen i knaldet, der knaekkede glasset, husker bordet selv
           (M40). Det nye glas, Kemichael stiller i karret, er valgt, som
           det gamle var. */
        vedHaendelse: function (type, data) {
            if (type === "nyt" && data && data.navn === "glas" && !this.bord().valgt) this.bord().vaelg("glas");
            if (type !== "knald") return;
            NK.SERIE.knald(data);
            if (M.vedKnald(data, this)) {
                this.forloeb.opdater();
                this.opdaterForloeb();
            }
            this.opdaterPanel();
        },

        /* Start forfra: maalingernes hukommelse og tegneseriens
           oejeblikke ryddes med bordet. Journalen ryddes af forloebet. */
        vedAendring: function (grund) {
            if (grund === "nulstil") { M.nulstil(); NK.SERIE.nulstil(); }
        },

        /* Quizzen (../../laboratoriet/js/quiz.js) laases op, naar alle syv
           blandinger er proevet - som i den gamle sc1.3 */
        quiz: { krav: { journal: "knald", faerdig: true } },

        /* Tegneserien (../../laboratoriet/js/tegneserie.js) laases op, naar
           forsoeget er slut: alle syv, og braenderen slukket. Et flag
           (js/forloeb.js), saa den bliver aaben, hvis braenderen taendes
           igen. Ruderne bygges af js/serie.js ud fra journalen og de
           oejeblikke, der er set. */
        serie: { krav: { flag: "afsluttet" } },
        ruder: function (bord) { return NK.SERIE.ruder(bord); },

        /* M6: tegneseriens oejeblikke er historie og gemmes med forloebet
           og journalen, saa tegneserien ikke staar tom efter en
           genindlaesning */
        historie: { oejeblikke: NK.SERIE.OEJEBLIKKE },

        /* Panelet tegnes om, naar der er noteret en maaling */
        signatur: function () { return "k" + M.journal.antal(); },

        /* Grafen i maalingskortet (M9): én soejle pr. blanding */
        graf: function () { return M.graf(); },

        panel: function () { M.visKort(); },

        /* Glasset er valgt fra start, saa panelet viser gassen, mens det
           fyldes - som den gamle sc1.3's kort »Glasset« */
        efterStart: function (s) {
            s.bord().vaelg("glas");
            /* Et klik ved siden af tegneserien lukker den, som de andre
               overlays */
            NK.el("serie").addEventListener("click", function (e) {
                if (e.target === this && s.serie) s.serie.luk();
            });
            s.opdaterPanel();
        }
    });
}());
