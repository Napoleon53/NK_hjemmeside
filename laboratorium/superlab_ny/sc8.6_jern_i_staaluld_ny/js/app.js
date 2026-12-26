/* =====================================================================
   app.js - forsoegets side

   Hele skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   tastatur, noter, forloebskort, Start forfra, maaleskemaet, regnefeltet
   og guiden) ligger i ../../laboratoriet/js/side.js og regning.js. Her
   staar kun det, der er saerligt for sc8.6: knapperne ved buretten -
   Aflaes (A), Draabe (D), hanen (O) og hanens fart (F) - og at
   vejebaaden, der haeldes i kolben, bliver massen i skemaet
   (js/maaling.js) - og de to krav, der aabner quizzen og tegneserien
   (K8's anden session). Spoergsmaalene og tegneseriens ord staar i
   js/tekst.js, og ruderne bygges af js/serie.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var M = NK.MAALING;

    NK.Side.start({
        navn: "sc86",
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: NK.TEKST,
        tomTekst: NK.TEKST["glas-tom-start"],
        forloeb: NK.FORLOEB,

        /* Kortet »Sagt i laboratoriet«: forloebets replikker og
           Kemichaels uheld og advarsler */
        historik: ["spild", "voldsom", "affald", "forurenet"],

        /* A aflaeser, D giver en draabe, O aabner og lukker hanen, F
           skifter hanens fart */
        tast: function (e) {
            var k = (e.key || "").toLowerCase();
            if (k === "a") { this.aflaes(); return true; }
            if (k === "d") { this.draabe(); return true; }
            if (k === "o") { this.hane(); return true; }
            if (k === "f") { this.skiftFart(); return true; }
            return false;
        },

        /* Vejebaaden i kolben er massen; et klik paa burettens roer er en
           aflaesning, som i den gamle sc8.6. Tegneserien faar de to
           haeldninger fra flasken med KMnO4, bordet ikke husker: direkte i
           kolben, og i buretten efter startaflaesningen (js/serie.js). */
        vedHaendelse: function (type, data) {
            var noteret = null;
            if (type === "haeldt") NK.SERIE.haeldt(data, this.bord());
            if (type === "fast") noteret = M.vedFast(data, this);
            if (type === "buretKlik" && M.kan(this.bord()).ok) noteret = M.aflaes(this);
            if (noteret) {
                this.forloeb.opdater();
                this.opdaterForloeb();
            }
            /* K8's tredje session: bordet vaelger buretten, naar hanen
               aabnes, saa zoomboblen viser skalaen under nulstillingen.
               Efter V(start) er det titreringen, der skal ses (den gamle
               sc8.6): boblen viser glasset under buretten, og permanganaten,
               der kommer ind og moeder fem jern(II). */
            if (type === "buretHane" && data && data.aaben && M.journal.post("vStart")) {
                var under = this.bord().underBuret(data.buret);
                if (under) this.bord().vaelg(under.navn);
            }
            if (type === "buretHane" || type === "hanefart" || noteret) this.opdaterPanel();
        },

        /* Start forfra: maalingernes hukommelse og tegneseriens
           oejeblikke ryddes med bordet. Journalen ryddes af forloebet. */
        vedAendring: function (grund) {
            if (grund === "nulstil") { M.nulstil(); NK.REGN.nulstil(); NK.SERIE.nulstil(); }
            M.opdater(this);
        },

        /* Quizzen (../../laboratoriet/js/quiz.js) laases op, naar
           jernindholdet er beregnet i et forsoeg med svovlsyre - som i den
           gamle sc8.6. Flaget »svovl« saettes ved V(slut) (js/forloeb.js). */
        quiz: { krav: { alle: [{ flag: "svovl" }, { journal: "jern", post: "procent", rigtig: true }] } },

        /* Tegneserien (../../laboratoriet/js/tegneserie.js) laases op, naar
           jernindholdet er beregnet - med hvilken som helst syre. Ruderne
           bygges af js/serie.js ud fra journalen og de oejeblikke, der er
           set. */
        serie: { krav: { journal: "jern", post: "procent", rigtig: true } },
        ruder: function (bord) { return NK.SERIE.ruder(bord); },

        /* M6: tegneseriens oejeblikke er historie og gemmes med forloebet
           og journalen, saa tegneserien ikke staar tom efter en
           genindlaesning */
        historie: { oejeblikke: NK.SERIE.OEJEBLIKKE, regn: NK.REGN.SVAR },

        /* Panelet tegnes om, naar knapperne skifter tilstand */
        signatur: function (s) {
            var bu = s.bord().g.buret;
            return (M.kan(s.bord()).ok ? "k" : "-") + (bu && bu.taendt ? "a" : "l") + (bu ? bu.fart : "") +
                (s.forloeb && s.forloeb.flag("endepunkt") ? "e" : "") + M.journal.antal();
        },

        panel: function (s) { M.visKort(s); },

        efterStart: function (s) {
            NK.REGNEVINDUE.lav(s, { maalinger: ["mStaal", "vStart", "vSlut"], post: "procent", sidste: "pct" });
            var bord = s.bord();
            function fri() { return !(NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis")); }
            s.aflaes = function () {
                if (!fri()) return;
                if (M.aflaes(s)) {
                    s.forloeb.opdater();
                    s.opdaterForloeb();
                }
                s.opdaterPanel();
            };
            s.draabe = function () {
                if (!fri()) return;
                var bu = s.bord().g.buret;
                if (bu) s.bord().buretDraabe(bu);
                s.opdaterPanel();
            };
            s.hane = function () {
                if (!fri()) return;
                var b = s.bord(), bu = b.g.buret;
                if (!bu) return;
                if (!bu.taendt && b.laererOptaget && b.laererOptaget()) return;
                b.buretHane(bu, !bu.taendt);
                s.opdaterPanel();
            };
            s.skiftFart = function () {
                if (!fri()) return;
                var bu = s.bord().g.buret;
                if (bu) M.saetFart(s, bu.fart === "hurtig" ? "langsom" : "hurtig");
                s.opdaterPanel();
            };
            NK.el("aflaesknap").addEventListener("click", function () { s.aflaes(); });
            NK.el("draabeknap").addEventListener("click", function () { s.draabe(); });
            NK.el("haneknap").addEventListener("click", function () { s.hane(); });
            ["langsom", "hurtig"].forEach(function (f) {
                NK.el("fart-" + f).addEventListener("click", function () { M.saetFart(s, f); s.opdaterPanel(); });
            });
            /* Et klik ved siden af tegneserien lukker den, som de andre
               overlays */
            NK.el("serie").addEventListener("click", function (e) {
                if (e.target === this && s.serie) s.serie.luk();
            });
            M.opdater(s);
            /* Kolben er valgt fra start, saa panelet viser, hvad der kommer i den */
            bord.vaelg("kolbe");
            s.opdaterPanel();
        }
    });
}());
