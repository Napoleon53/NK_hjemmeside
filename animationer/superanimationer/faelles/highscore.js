/* =====================================================================
   faelles/highscore.js - et spil paa tid med rekord og top 10 (R26)

   1. dec. 2026, Niels: "en af de senere opgaver, der indeholder mulighed
   for Highscore". Spillet er et trin af typen "spil" i en opgave paa
   ../faelles/opgavemotor.js. Motoren kalder NK.Highscore; fanens scene
   leverer runderne.

   Et spil-trin: { type: "spil", spil: {
       liste    navnet i Apps Scriptet (.claude/highscore/highscore.gs)
       titel, regel   teksten paa startkortet
       runder, bonusTid   antal runder og sekunder, til bonussen er 0
       ny(sim, nr)    goer scenen klar til runde nr (0, 1, ...)
       spm(sim)       det, runden beder om (staar stort paa kortet)
       tillad         de ting i scenen, der maa klikkes
   } }
   Scenen kalder motor.spilSvar(rigtigt, forklaring), naar eleven har svaret.

   Point: 50 for et rigtigt svar og op til 50 for fart (som sb3.4 og sb3.5).
   Efter et rigtigt svar kommer naeste runde af sig selv, efter en fejl
   venter spillet paa Næste. Rekorden huskes i browseren. Top 10 vises
   foerst, naar Apps Scriptet kender spillet. ?ingenNet slaar nettet fra
   (selvtesten saetter NK.ingenNet).

   Øv uden tid (T28b, Niels 5. dec. 2026: "det skal altid være muligt at
   lave en softcore-udgave, hvor man ikke spiller med samme tidspres ...
   men hvor man så ikke kan komme på highscores"): Startkortet har to
   knapper, Spil på tid og Øv uden tid. Uden tid er der ingen tidsbjaelke
   og ingen point, eleven trykker selv Næste efter hvert svar, og
   resultatet kommer hverken paa rekorden eller listen.

   Navnet skrives paa slutkortet, og kun naar pointene kommer paa ugens
   eller alle tiders top 10 (Niels 11. dec. 2026: "Måske skal man have ĺov
   til at skrive sit navn efter man har lavet highscore.. og ikke inden man
   starter"; foer stod feltet paa startkortet). Hovedknappen er da Sæt mit
   navn på listen. Gaar eleven videre uden at trykke (Prøv igen, en anden
   opgave, en anden side), sendes resultatet alligevel med det navn, der
   staar i feltet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};
    var ADRESSE = "https://script.google.com/macros/s/AKfycbz7CVe8KVRM-EB3oaiRYC8ezwq3th65d-eJ4NHq_J5L3eyO1mN8mRi04AhjqnAkCAXr/exec";
    var NAVN = "nk-spil-navn", GAMMELT = "orgSortering_playerName";
    if (/[?&]ingenNet\b/.test(window.location.search)) NK.ingenNet = true;

    function laes(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function skriv(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ingen hukommelse */ } }
    function rens(n) { return String(n || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().substring(0, 20); }
    function navn(nyt) {
        if (nyt !== undefined) skriv(NAVN, rens(nyt));
        return rens(laes(NAVN) || laes(GAMMELT) || "");
    }
    function kan() { return !!window.fetch && !NK.ingenNet; }
    function lister(d) { return !d || d.fejl || !d.alle ? null : { uge: d.uge || [], alle: d.alle || [] }; }
    function hent(spil) {
        if (!kan()) return Promise.resolve(null);
        return window.fetch(ADRESSE + "?spil=" + encodeURIComponent(spil)).then(function (r) { return r.json(); }).then(lister).catch(function () { return null; });
    }
    function send(spil, res) {
        if (!kan() || !(res.point > 0)) return hent(spil);
        return window.fetch(ADRESSE, { method: "POST", keepalive: true, body: JSON.stringify({ spil: spil, navn: navn() || "Anonym", point: res.point, niveau: res.niveau, sekunder: Math.floor(res.sekunder) }) })
            .then(function (r) { return r.json(); }).then(function (d) { return lister(d) || hent(spil); }).catch(function () { return hent(spil); });
    }

    /* Kommer pointene paa ugens eller alle tiders top 10? */
    function paaListen(l, point) {
        if (!l || !(point > 0)) return false;
        return [l.uge, l.alle].some(function (r) {
            return r.length < 10 || point > Math.min.apply(null, r.slice(0, 10).map(function (x) { return Number(x.point) || 0; }));
        });
    }
    /* Et resultat, der venter paa navnet. Det sendes, naar et nyt spil begynder, eller naar siden lukkes. */
    var ventende = null;
    function sendVentende() { if (ventende) ventende.sendNu(); }
    window.addEventListener("pagehide", sendVentende);

    function html(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

    /* Knappen Highscore i toplinjen (highscoreknap.js) viser listen, naar spillets fane er aaben */
    var sidste = null;
    NK.aktivHighscore = function () {
        var s = sidste;
        if (!s || s.m.spil !== s || !s.m.iSpil() || !s.m.kort || !s.m.kort.offsetParent) return null;
        return { liste: s.s.liste, navn: s.s.titel, rekord: s.rekord };
    };
    (function () {
        var her = document.currentScript && document.currentScript.src;
        if (NK.Highscoreknap || !her) return;
        var e = document.createElement("script");
        e.src = her.replace(/highscore\.js.*$/, "highscoreknap.js?v=23decd");
        document.head.appendChild(e);
    }());

    /* ----- Spillet --------------------------------------------------------------- */
    function Spil(motor, s) {
        sendVentende();
        this.m = motor;
        this.s = s;
        sidste = this;
        this.fase = "start";
        this.runde = 0; this.score = 0; this.rigtige = 0;
        this.rekord = parseInt(laes("nk-rekord-" + s.liste) || "0", 10) || 0;
        this.liste = null;
        var mig = this;
        hent(s.liste).then(function (l) { mig.saetListe(l); });
    }
    var P = Spil.prototype;

    P.saetListe = function (l) { if (l) { this.liste = l; if (this.m.spil === this) this.m.vis(); } };

    P.start = function (uden) {
        sendVentende();
        this.uden = !!uden;
        this.top = false; this.sendt = true;
        this.runde = 0; this.score = 0; this.rigtige = 0; this.sekunder = 0;
        this.nyRekord = false;
        this.naeste();
    };

    P.naeste = function () {
        if (this.runde >= this.s.runder) { this.slut(); return; }
        this.fase = "spil";
        this.t = 0;
        this.dom = null;
        this.s.ny(this.m.sim, this.runde);
        this.runde++;
        this.m.vis();
    };

    P.svar = function (ok, tekst) {
        if (this.fase !== "spil") return;
        var p = 0;
        if (ok) {
            p = this.uden ? 0 : 50 + Math.round(50 * Math.max(0, 1 - this.t / this.s.bonusTid));
            this.score += p;
            this.rigtige++;
        }
        this.fase = "dom";
        this.dom = { ok: ok, p: p, tekst: tekst };
        this.vent = 0;
        this.m.vis();
    };

    P.slut = function () {
        this.fase = "slut";
        if (this.uden) { this.m.spilFaerdig(false); return; }
        if (this.score > this.rekord) { this.rekord = this.score; this.nyRekord = true; skriv("nk-rekord-" + this.s.liste, String(this.score)); }
        this.sendt = !this.liste;
        this.top = !!this.liste && paaListen(this.liste, this.score);
        if (this.liste && !this.top) this.sendNu();
        else if (this.top) ventende = this;
        this.m.spilFaerdig(this.rigtige >= Math.ceil(this.s.runder * 0.8));
        var f = this.m.eSvar && this.m.eSvar.querySelector(".om-navnefelt");
        if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } f.setSelectionRange(f.value.length, f.value.length); }
    };

    /* Resultatet sendes én gang med navnet i feltet (det gemmes, mens der skrives) */
    P.sendNu = function () {
        if (this.sendt) return;
        this.sendt = true;
        if (ventende === this) ventende = null;
        var mig = this;
        send(this.s.liste, { point: this.score, niveau: this.rigtige, sekunder: this.sekunder }).then(function (l) { mig.saetListe(l); });
    };
    P.afventer = function () { return this.fase === "slut" && !this.uden && !!this.top && !this.sendt; };

    P.opdater = function (dt) {
        if (this.uden) return;
        if (this.fase === "spil" && !this.m.sim.iGang()) { this.t += dt; this.sekunder += dt; this.bar(); }
        if (this.fase === "dom" && this.dom.ok && !this.m.sim.iGang()) { this.vent += dt; if (this.vent > 0.9) this.naeste(); }
    };

    P.bar = function () {
        var e = this.m.eBesked.querySelector(".om-bar > span");
        if (e) e.style.width = Math.max(0, 100 * (1 - this.t / this.s.bonusTid)).toFixed(1) + "%";
    };

    /* Knapperne paa kortet: Spil på tid og Øv uden tid, Næste (efter en fejl, og efter
       hvert svar uden tid) og bagefter samme slags igen eller den anden slags */
    P.knap = function () {
        if (this.afventer()) { this.sendNu(); return; }
        if (this.fase === "start") this.start(false);
        else if (this.fase === "slut") this.start(this.uden);
        else if (this.fase === "dom" && (!this.dom.ok || this.uden)) this.naeste();
    };
    P.knap2 = function () {
        if (this.afventer()) { this.start(false); return; }
        if (this.fase === "start") this.start(true);
        else if (this.fase === "slut") this.start(!this.uden);
    };

    P.knapTekst = function () {
        if (this.afventer()) return "Sæt mit navn på listen";
        if (this.fase === "start") return "Spil på tid";
        if (this.fase === "slut") return this.uden ? "Øv igen" : "Prøv igen";
        return this.fase === "dom" && (!this.dom.ok || this.uden) ? "Næste →" : "";
    };
    P.knap2Tekst = function () {
        if (this.afventer()) return "Prøv igen";
        if (this.fase === "start") return "Øv uden tid";
        if (this.fase === "slut") return this.uden ? "Spil på tid" : "Øv uden tid";
        return "";
    };

    P.chip = function () {
        if (this.fase === "start") return "Highscore";
        if (this.fase === "slut") return this.uden ? "Uden tid" : "Highscore";
        return (this.uden ? "Uden tid · " : "") + "Runde " + this.runde + " af " + this.s.runder;
    };
    P.spm = function () {
        if (this.fase === "start") return this.s.titel;
        if (this.fase === "slut") return this.uden ? this.rigtige + " af " + this.s.runder + " rigtige" : this.score + " point";
        return this.s.spm(this.m.sim);
    };
    P.midt = function () {
        if (this.fase === "start") return this.rekord ? '<span class="om-spilfelt"><span>Din rekord er ' + this.rekord + " point</span></span>" : "";
        if (this.afventer()) {
            return '<span class="om-spilfelt"><span>' + this.rigtige + " af " + this.s.runder + " rigtige" + (this.nyRekord ? ". <b>Ny rekord!</b>" : "") + "</span>" +
                '<label class="om-paalisten">Du er på top 10. Navn til listen <input type="text" maxlength="20" class="om-navnefelt" placeholder="Anonym" value="' +
                html(navn()).replace(/"/g, "&quot;") + '"></label></span>';
        }
        if (this.fase === "slut" && this.uden) return '<span class="om-spilfelt"><span>Uden tid kommer du ikke på listen.</span></span>';
        if (this.fase === "slut") return '<span class="om-spilfelt"><span>' + this.rigtige + " af " + this.s.runder + " rigtige" + (this.nyRekord ? ". <b>Ny rekord!</b>" : ". Din rekord er " + this.rekord + " point") + "</span></span>";
        if (this.uden) return '<span class="om-spilfelt"><span class="om-point">' + this.rigtige + (this.rigtige === 1 ? " rigtigt svar" : " rigtige svar") + "</span></span>";
        return '<span class="om-spilfelt"><span class="om-point">' + this.score + " point</span></span>";
    };
    P.besked = function () {
        if (this.fase === "start") return { kl: "peger", h: NK.Opgavemotor.rig(this.s.regel) };
        if (this.fase === "spil") return this.uden ? { kl: "", h: "" } : { kl: "bar", h: '<div class="om-bar"><span></span></div>' };
        if (this.fase === "dom" && this.dom.ok && this.uden) return { kl: "god stor", h: '<span class="om-rigtigt">✓ Rigtigt</span>' + (this.dom.tekst ? '<span class="om-forkl">' + NK.Opgavemotor.rig(this.dom.tekst) + "</span>" : "") };
        if (this.fase === "dom") return this.dom.ok ? { kl: "god stor", h: '<span class="om-rigtigt">✓ +' + this.dom.p + "</span>" } :
            { kl: "skidt", h: "<b>Ikke rigtigt.</b> " + NK.Opgavemotor.rig(this.dom.tekst || "") };
        return { kl: "", h: "" };
    };

    /* Top 10 paa et ark i scenen */
    P.topHTML = function () {
        if (!this.liste || (this.fase !== "start" && this.fase !== "slut")) return "";
        function ol(r) {
            return "<ol>" + (r.length ? r.slice(0, 10).map(function (x) { return "<li><span>" + html(x.navn) + "</span><b>" + (Math.floor(Number(x.point)) || 0) + "</b></li>"; }).join("") : "<li>Ingen endnu</li>") + "</ol>";
        }
        return '<div class="om-top"><div><h4>Denne uge</h4>' + ol(this.liste.uge) + "</div><div><h4>Alle tider</h4>" + ol(this.liste.alle) + "</div></div>";
    };

    NK.Highscore = { Spil: Spil, navn: navn };
}());
