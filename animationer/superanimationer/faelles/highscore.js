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
        return window.fetch(ADRESSE, { method: "POST", body: JSON.stringify({ spil: spil, navn: navn() || "Anonym", point: res.point, niveau: res.niveau, sekunder: Math.floor(res.sekunder) }) })
            .then(function (r) { return r.json(); }).then(function (d) { return lister(d) || hent(spil); }).catch(function () { return hent(spil); });
    }

    function html(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

    /* ----- Spillet --------------------------------------------------------------- */
    function Spil(motor, s) {
        this.m = motor;
        this.s = s;
        this.fase = "start";
        this.runde = 0; this.score = 0; this.rigtige = 0;
        this.rekord = parseInt(laes("nk-rekord-" + s.liste) || "0", 10) || 0;
        this.liste = null;
        var mig = this;
        hent(s.liste).then(function (l) { mig.saetListe(l); });
    }
    var P = Spil.prototype;

    P.saetListe = function (l) { if (l) { this.liste = l; if (this.m.spil === this) this.m.vis(); } };

    P.start = function () {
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
            p = 50 + Math.round(50 * Math.max(0, 1 - this.t / this.s.bonusTid));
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
        if (this.score > this.rekord) { this.rekord = this.score; this.nyRekord = true; skriv("nk-rekord-" + this.s.liste, String(this.score)); }
        var mig = this;
        if (this.liste) send(this.s.liste, { point: this.score, niveau: this.rigtige, sekunder: this.sekunder }).then(function (l) { mig.saetListe(l); });
        this.m.spilFaerdig(this.rigtige >= Math.ceil(this.s.runder * 0.8));
    };

    P.opdater = function (dt) {
        if (this.fase === "spil" && !this.m.sim.iGang()) { this.t += dt; this.sekunder += dt; this.bar(); }
        if (this.fase === "dom" && this.dom.ok && !this.m.sim.iGang()) { this.vent += dt; if (this.vent > 0.9) this.naeste(); }
    };

    P.bar = function () {
        var e = this.m.eBesked.querySelector(".om-bar > span");
        if (e) e.style.width = Math.max(0, 100 * (1 - this.t / this.s.bonusTid)).toFixed(1) + "%";
    };

    /* Knappen paa kortet: Start spillet, Næste (efter en fejl) og Prøv igen */
    P.knap = function () {
        if (this.fase === "start" || this.fase === "slut") this.start();
        else if (this.fase === "dom" && !this.dom.ok) this.naeste();
    };

    P.knapTekst = function () {
        if (this.fase === "start") return "Start spillet";
        if (this.fase === "slut") return "Prøv igen";
        return this.fase === "dom" && !this.dom.ok ? "Næste →" : "";
    };

    P.chip = function () { return this.fase === "start" || this.fase === "slut" ? "Highscore" : "Runde " + this.runde + " af " + this.s.runder; };
    P.spm = function () {
        if (this.fase === "start") return this.s.titel;
        if (this.fase === "slut") return this.score + " point";
        return this.s.spm(this.m.sim);
    };
    P.midt = function () {
        if (this.fase === "start") {
            return '<span class="om-spilfelt">' + (this.liste ? '<label>Navn på listen <input type="text" maxlength="20" class="om-navnefelt" value="' + html(navn()).replace(/"/g, "&quot;") + '"></label>' : "") +
                (this.rekord ? "<span>Din rekord er " + this.rekord + " point</span>" : "") + "</span>";
        }
        if (this.fase === "slut") return '<span class="om-spilfelt"><span>' + this.rigtige + " af " + this.s.runder + " rigtige" + (this.nyRekord ? ". <b>Ny rekord!</b>" : ". Din rekord er " + this.rekord + " point") + "</span></span>";
        return '<span class="om-spilfelt"><span class="om-point">' + this.score + " point</span></span>";
    };
    P.besked = function () {
        if (this.fase === "start") return { kl: "peger", h: NK.Opgavemotor.rig(this.s.regel) };
        if (this.fase === "spil") return { kl: "bar", h: '<div class="om-bar"><span></span></div>' };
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
