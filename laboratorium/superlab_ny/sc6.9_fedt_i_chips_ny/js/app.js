/* =====================================================================
   app.js - forsoegets side

   Hele skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   tastatur, noter, forloebskort, Start forfra, maaleskemaet, regnefeltet
   og guiden) ligger i ../../laboratoriet/js/side.js og regning.js. Her
   staar kun det, der er saerligt for sc6.9: at vejebaaden, der haeldes i
   morteren, bliver m(chips) i skemaet, og at petriskaalen paa vaegten
   bliver m(tom petriskål) eller m(petriskål med rest) (js/maaling.js) -
   og de to krav, der aabner quizzen og tegneserien (K9's anden session).
   Spoergsmaalene og tegneseriens ord staar i js/tekst.js, og ruderne
   bygges af js/serie.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var M = NK.MAALING;

    /* Quizzens laas, som i den gamle sc6.9: fedtindholdet er beregnet i et
       forsoeg med heptan. Det laeses af journalens oejebliksbillede - der
       laa fedt i petriskaalen, da den blev vejet med resten - og ikke af
       et flag: vejningen er gemt, ogsaa efter at skaalen er toemt. */
    var MED_HEPTAN = { proev: function () {
        var b = M.journal.billede("mRest");
        return !!b && b.fedt > 0.05;
    } };

    NK.Side.start({
        navn: "sc69",
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: NK.TEKST,
        tomTekst: NK.TEKST["glas-tom-start"],
        forloeb: NK.FORLOEB,

        /* Kortet »Sagt i laboratoriet«: forloebets replikker og
           Kemichaels uheld og advarsler */
        historik: ["spild", "voldsom", "affald", "forurenet"],

        /* Vejebaaden i morteren er m(chips); petriskaalen paa vaegten er
           en af de to andre vejninger. Tegneserien faar morteren efter
           hver tur med pistillen og skylningen af filteret - en haeldning,
           bordet ikke husker (js/serie.js). */
        vedHaendelse: function (type, data) {
            var noteret = null;
            /* K9's tredje session: en brand er et forsoeg uden resultat */
            if (type === "brand") M.noterBrand(this);
            if (type === "knust") NK.SERIE.knust(data, this.bord());
            if (type === "haeldt") NK.SERIE.haeldt(data, this.bord());
            if (type === "fast") noteret = M.vedFast(data, this);
            if (type === "plade") noteret = M.vedPlade(data, this);
            if (noteret) {
                this.forloeb.opdater();
                this.opdaterForloeb();
                this.opdaterPanel();
            }
        },

        /* K9's tredje session: et klik paa posen, naar chipsene er afvejet,
           er at spise af den (bord.spis) - den gamle sc6.9's paaskeaeg.
           Foer da er posen det, chipsene tages fra. */
        vedKlik: function (navn) {
            var bord = this.bord();
            if (navn === "chips" && this.forloeb && this.forloeb.erGjort("afvej") && bord.spis) return bord.spis(bord.g.chips);
            return false;
        },

        /* Start forfra: vejningernes hukommelse og tegneseriens oejeblikke
           ryddes med bordet. Journalen ryddes af forloebet. */
        vedAendring: function (grund) {
            if (grund === "nulstil") { M.nulstil(); NK.REGN.nulstil(); NK.SERIE.nulstil(); }
        },

        /* Quizzen (../../laboratoriet/js/quiz.js) laases op, naar
           fedtindholdet er beregnet i et forsoeg med heptan */
        quiz: { krav: { alle: [{ journal: "fedt", post: "procent", rigtig: true }, MED_HEPTAN] } },

        /* Tegneserien (../../laboratoriet/js/tegneserie.js) laases op, naar
           fedtindholdet er beregnet - med hvilket som helst
           oploesningsmiddel. Ruderne bygges af js/serie.js ud fra
           journalen og de oejeblikke, der er set. */
        serie: { krav: { journal: "fedt", post: "procent", rigtig: true } },
        ruder: function (bord) { return NK.SERIE.ruder(bord); },

        /* M6: tegneseriens oejeblikke er historie og gemmes med forloebet
           og journalen, saa tegneserien ikke staar tom efter en
           genindlaesning */
        historie: { oejeblikke: NK.SERIE.OEJEBLIKKE, regn: NK.REGN.SVAR },

        /* Panelet tegnes om, naar en vejning er noteret */
        signatur: function () { return "v" + M.journal.antal(); },

        efterStart: function (s) {
            NK.REGNEVINDUE.lav(s, { maalinger: ["mChips", "mSkaal", "mRest"], post: "procent", sidste: "pct" });
            /* Et klik ved siden af tegneserien lukker den, som de andre
               overlays */
            NK.el("serie").addEventListener("click", function (e) {
                if (e.target === this && s.serie) s.serie.luk();
            });
            /* Morteren er valgt fra start, saa panelet viser, hvad der kommer i den */
            s.bord().vaelg("morter");
            s.opdaterPanel();
            /* K9's tredje session: de tidligere forsoeg under beregningen */
            M.visResultater();
        }
    });
}());
