/* =====================================================================
   sim_isomerer.js - fane 3: isomerer (den gamle 6.3)

   Formlen staar paa papirkortet: C4H10, C5H12, C6H14 eller C7H16 (2, 3, 5
   og 9 isomerer). Eleven tegner et molekyle og trykker Indsend svar, naar
   alle C-atomer er brugt. Saa navngives det. Et nyt navn kommer i listen,
   kortet bliver paa fundet, og Tegn den naeste rydder tavlen. Et navn,
   der allerede er fundet, er det samme stof tegnet paa en anden maade:
   dets plads i listen ryster, og tavlen bliver staaende.

   Isomererne og deres tegninger laves af NK.Opgaver.isomerer(n).
   Alle niveauer kan vaelges. Knappen paa kortet gaar videre til den naeste
   formel; knappen i panelet banker ikke laengere (let gennemgang 12. dec.
   2026: én opfordring ad gangen, og intet pulserer uden ophoer).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var O = NK.Opgaver;
    var GROEN = "#1d7a48", BLAA = "#2563eb";
    var NIVEAUER = [4, 5, 6, 7];

    function SimIsomerer() {
        this.n = 4;
        this.fundet = {};
        this.vist = {};
        NIVEAUER.forEach(function (n) { this.fundet[n] = []; this.vist[n] = {}; }, this);
        this.startFane();
        this.bygPanel();
        this.nytNiveau(4);
    }

    var P = SimIsomerer.prototype;
    NK.Fane.bland(P, "is");

    P.regler = function () {
        var mig = this;
        return {
            kunC: true, dobbelt: false, knaek: true, sletAlt: false,
            maks: function () { return mig.n; },
            maksTekst: function () { return "Alle " + mig.n + " C-atomer er brugt."; }
        };
    };

    P.isomerer = function () { return O.isomerer(this.n); };

    P.nytNiveau = function (n) {
        this.n = n;
        this.hjaelp = 0;
        this.ryd = 0;
        this.venter = false;
        this.sidst = null;
        this.besked("", "");
        this.braet.atomFarve = this.braet.bindingFarve = this.braet.lokanter = null;
        this.braet.laast = false;
        this.braet.hist = [];
        this.braet.nulstil(true, true);
        this.visPanel();
    };

    P.faerdig = function () { return this.fundet[this.n].length >= this.isomerer().length; };

    P.kanRydde = function () { return !this.venter && !this.faerdig() && this.braet.antal() > 1; };
    P.nulstil = function () {
        if (this.kanRydde()) this.braet.nulstil(true);
    };

    /* ----- Tegningen tjekkes, naar alle C-atomer er brugt ---------------------- */
    P.aendret = function (hvad) {
        if (hvad === "laerer" || this.ryd || this.venter) return;
        /* En forklaring til et forkert svar staar, til tegningen aendres */
        if (this.beskedKlasse === "skidt") this.besked("", "");
        this.sidst = null;
        this.visPanel();
    };

    /* Indsend svar: tegningen navngives og holdes op mod listen */
    P.indsend = function () {
        if (this.venter || this.faerdig() || this.braet.antal() !== this.n) return;
        var res = NK.Navn.analyser(this.braet.mol);
        if (!res.navn) { this.besked("Molekylet skal hænge sammen.", "skidt"); return; }
        var liste = this.fundet[this.n], navn = res.navn;
        this.farv(res);
        if (liste.indexOf(navn) >= 0) {
            this.sidst = { navn: navn, igen: true };
            this.besked("Tegningen er <b>" + NK.html(navn) + "</b>, som allerede står på listen. Giver to tegninger samme navn, viser de det samme stof. " +
                "Højreklik på enderne, og tegn en anden.", "skidt");
            this.visPanel();
            return;
        }
        liste.push(navn);
        this.sidst = { navn: navn, igen: false };
        this.hjaelp = 0;
        if (this.faerdig()) {
            var alle = this.isomerer().length;
            this.besked("Isomeren <b>" + NK.html(navn) + "</b> står nu på listen. " + (alle === 2 ? "Begge" : "Alle " + alle) + " isomerer af " + this.formel() + " er fundet.", "god");
            this.braet.laast = true;
            this.klaretNiveau();
        } else {
            this.besked("Isomeren <b>" + NK.html(navn) + "</b> står nu på listen.", "god");
            this.venter = true;
            this.braet.laast = true;
        }
        this.visPanel();
    };

    P.farv = function (res) {
        var b = this.braet, kaede = {}, lok = {};
        if (!res.kaede) return;
        res.kaede.forEach(function (id, i) { kaede[id] = true; lok[id] = i + 1; });
        b.bindingFarve = function (bd) { return kaede[bd.a] && kaede[bd.b] ? GROEN : BLAA; };
        b.lokanter = lok;
    };

    /* Tegn den naeste: tavlen ryddes */
    P.rydTavlen = function () {
        this.venter = false;
        this.ryd = 0;
        this.hjaelp = 0;
        this.sidst = null;
        this.besked("", "");
        this.braet.bindingFarve = this.braet.lokanter = null;
        this.braet.laast = false;
        this.braet.nulstil(true, true);
        this.braet.hist = [];
        this.visPanel();
    };

    P.opdaterEkstra = function () {
        NK.saetTekst("is-tael", this.braet.antal() + " af " + this.n);
        this.visStatus();
        this.visKort();
    };

    /* ----- Knappen: Giv hint -> Vis en isomer -> ------------------------------------ */
    P.mangler = function () {
        var f = this.fundet[this.n];
        return this.isomerer().filter(function (m) { return f.indexOf(m.navn) < 0; });
    };

    /* Den naeste formel, der ikke er klaret (kortets knap gaar altid fremad) */
    P.naesteNiveau = function () {
        var i = NIVEAUER.indexOf(this.n);
        for (var k = 1; k < NIVEAUER.length; k++) {
            var n = NIVEAUER[(i + k) % NIVEAUER.length];
            if (this.fundet[n].length < O.isomerer(n).length) return n;
        }
        return 0;
    };

    /* Efter den sidste formel gaar knappen videre til naeste animation i panelet
       (window.NK_PANEL i panel/panel.js) eller alene til tegnebraettet. Fanen
       Oploeselighed, der kom efter, er taget ud 10. dec. 2026. */
    function naesteAnimation() {
        try {
            var PN = window.parent !== window ? window.parent.NK_PANEL : null, i = PN && PN.naeste ? PN.naeste() : null;
            return i ? { panel: PN, navn: i.navn } : null;
        } catch (x) { return null; }
    }

    P.videre = function () {
        if (this.faerdig()) {
            var n = this.naesteNiveau(), na;
            if (n) this.nytNiveau(n);
            else if ((na = naesteAnimation())) na.panel.gaaTilNaeste();
            else window.location.href = "../tegnebraet/index.html";
            return;
        }
        if (this.venter) this.rydTavlen();
    };

    P.knap = function () {
        if (this.faerdig() || this.venter) { this.videre(); return; }
        this.hjaelpKlik();
    };

    P.hjaelpKlik = function () {
        if (this.faerdig() || this.venter) return;
        var mangler = this.mangler();
        if (this.hjaelp === 0) {
            this.hjaelp = 1;
            var m = mangler[0], k = m.res.kaede.length, sg = m.res.sub.length;
            this.besked("<b>Hint:</b> " + (mangler.length === 1 ? "Den manglende isomer" : "En manglende isomer") +
                " har en hovedkæde på " + k + " C-atomer og " + (sg ? (sg === 1 ? "én sidegruppe" : sg + " sidegrupper") : "ingen sidegrupper") + ".", "gul");
            this.visPanel();
            return;
        }
        /* Vis den isomer, hintet handlede om */
        var vis = mangler[0];
        this.fundet[this.n].push(vis.navn);
        this.vist[this.n][vis.navn] = true;
        this.sidst = { navn: vis.navn, igen: false };
        this.hjaelp = 0;
        this.braet.saet(vis.mol.kopi(), true);
        this.farv(NK.Navn.analyser(this.braet.mol));
        this.braet.laast = true;
        this.venter = !this.faerdig();
        this.besked("En af de manglende isomerer er <b>" + NK.html(vis.navn) + "</b>. Den står nu på listen.", "gul");
        if (this.faerdig()) {
            this.besked("Den sidste isomer er <b>" + NK.html(vis.navn) + "</b>. Alle isomerer af " + this.formel() + " er på listen.", "gul");
            this.klaretNiveau();
        }
        this.visPanel();
    };

    /* Alle isomerer er fundet: klistermaerket kraever, at hoejst halvdelen er vist */
    P.klaretNiveau = function () {
        var vist = Object.keys(this.vist[this.n]).length;
        this.klaret("is-" + this.n, vist <= Math.floor(this.isomerer().length / 2),
            D.KLISTER_KRAV.isomer.replace("{formel}", "C" + NK.saenket(this.n) + "H" + NK.saenket(2 * this.n + 2)));
    };

    P.formel = function () { return "C" + NK.saenket(this.n) + "H" + NK.saenket(2 * this.n + 2); };

    /* ----- Panelet --------------------------------------------------------------------- */
    P.bygPanel = function () {
        var mig = this;
        NK.el("is-forfra").addEventListener("click", function () {
            mig.fundet[mig.n] = [];
            mig.vist[mig.n] = {};
            mig.nytNiveau(mig.n);
        });
        Array.prototype.forEach.call(document.querySelectorAll("#is-niveau button"), function (k) {
            k.addEventListener("click", function () { mig.nytNiveau(+k.getAttribute("data-v")); });
        });
    };

    /* Papirkortet (js/opgavefane.js) */
    P.kortData = function () {
        var iso = this.isomerer(), f = this.fundet[this.n], faerdig = this.faerdig();
        var videre = "Tegn den næste →";
        if (faerdig) {
            var n = this.naesteNiveau();
            var na = n ? null : naesteAnimation();
            videre = n ? "Videre til C" + NK.saenket(n) + "H" + NK.saenket(2 * n + 2) + " →"
                : na ? "Næste animation: " + na.navn + " →" : "Videre til Tegnebrættet →";
        }
        /* Spoergsmaalet eller handlingen staar stort paa sin egen linje (R6) */
        return {
            chip: "Fundet " + f.length + " af " + iso.length,
            spm: "Tegn en isomer af " + this.formel() + ".",
            loest: faerdig || this.venter, vist: this.beskedKlasse === "gul", rigtigt: this.beskedKlasse === "god",
            videre: videre,
            klar: !faerdig && !this.venter && this.braet.antal() === this.n,
            hint: this.hjaelp === 0 ? "Giv et hint" : "Vis en isomer"
        };
    };

    P.visPanel = function () {
        var mig = this, iso = this.isomerer(), f = this.fundet[this.n];
        Array.prototype.forEach.call(document.querySelectorAll("#is-niveau button"), function (k) {
            var n = +k.getAttribute("data-v");
            var klar = mig.fundet[n].length >= O.isomerer(n).length;
            k.classList.toggle("aktiv", n === mig.n);
            k.innerHTML = "C" + NK.saenket(n) + "H" + NK.saenket(2 * n + 2) + (klar ? '<span class="flueben">✓</span>' : "");
        });
        NK.saetTekst("is-fundet", String(f.length));
        NK.saetTekst("is-antal", String(iso.length));
        NK.saetTekst("is-tael", this.braet.antal() + " af " + this.n);
        NK.saetTekst("is-liste-t", f.length + " af " + iso.length);
        this.visKort();
        NK.el("is-kort").classList.toggle("sejr", this.faerdig());

        /* Listen: de fundne med tegning, resten som tomme pladser */
        var html = "";
        iso.forEach(function (m) {
            if (f.indexOf(m.navn) < 0) return;
            var kl = "fund" + (mig.vist[mig.n][m.navn] ? " vist" : "");
            if (mig.sidst && mig.sidst.navn === m.navn) kl += mig.sidst.igen ? " igen" : " ny";
            html += '<div class="' + kl + '" data-navn="' + NK.html(m.navn) + '">' + NK.Fane.miniature(m.mol, m.res, 150, 70) +
                '<span class="fund-navn">' + NK.html(m.navn) + "</span></div>";
        });
        for (var i = f.length; i < iso.length; i++) html += '<div class="fund tom"><span>Isomer ' + (i + 1) + '</span><span>?</span></div>';
        var e = NK.el("is-liste");
        if (e.getAttribute("data-html") !== html || (this.sidst && this.sidst.igen)) {
            e.innerHTML = html;
            e.setAttribute("data-html", html);
            var ny = e.querySelector(".ny, .igen");
            if (ny) ny.scrollIntoView({ block: "nearest" });
        }
        this.visStatus();
    };

    P.visStatus = function () {
        if (this.faerdig() || this.venter) return;
        var n = this.braet.antal();
        this.status(n <= 1 ? D.STATUS.isomer : (n >= this.n ? D.STATUS.tegnFuld : D.STATUS.tegnVidere));
    };

    P.tegnFane = function (ctx) { this.braet.tegn(ctx); };

    P.enter = function () {
        if (this.faerdig() || this.venter) this.videre();
        else if (this.kortData().klar) this.indsend(); else this.kortBlink();
    };
    P.fokus = function () {};

    NK.SimIsomerer = SimIsomerer;
}());
