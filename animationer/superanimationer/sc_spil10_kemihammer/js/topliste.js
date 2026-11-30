/* =====================================================================
   topliste.js - top 10 i rekordudgaven

   Den faelles liste er det samme Google-regneark med Apps Script som de
   andre spil (koden i .claude/highscore/highscore.gs). Der er én liste pr.
   kapitel ("spil10-k1" til "spil10-k8") og én for alle ("spil10-alle").

   Listen vises foerst, naar scriptet kender spillet. Selvtesten saetter
   NK.ingenNet (?ingenNet), saa en test aldrig sender et resultat.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var ADRESSE = "https://script.google.com/macros/s/AKfycbz7CVe8KVRM-EB3oaiRYC8ezwq3th65d-eJ4NHq_J5L3eyO1mN8mRi04AhjqnAkCAXr/exec";
    var NAVN = "nk-spil-navn";
    var GAMMELT_NAVN = "orgSortering_playerName";     /* navnet fra spillet om organiske grupper */

    if (/[?&]ingenNet\b/.test(window.location.search)) NK.ingenNet = true;

    function laes(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function skriv(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ingen hukommelse */ } }

    function rens(navn) {
        return String(navn || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().substring(0, 20);
    }

    function navn(nyt) {
        if (nyt !== undefined) skriv(NAVN, rens(nyt));
        return rens(laes(NAVN) || laes(GAMMELT_NAVN) || "");
    }

    function kanSpoerge() { return !!window.fetch && !NK.ingenNet; }

    /* Scriptets svar: { uge: [...], alle: [...] } med { navn, point }, eller null */
    function lister(d) {
        if (!d || d.fejl || !d.alle) return null;
        return { uge: d.uge || [], alle: d.alle || [] };
    }

    function hent(spil) {
        if (!kanSpoerge()) return Promise.resolve(null);
        return window.fetch(ADRESSE + "?spil=" + encodeURIComponent(spil))
            .then(function (r) { return r.json(); })
            .then(lister)
            .catch(function () { return null; });
    }

    /* Sender et resultat { point, niveau, sekunder } og giver listen bagefter.
       Content-Type udelades, saa det er en simpel forespoergsel uden
       CORS-forespoergsel foerst (Apps Script kan ikke svare paa den). */
    function send(spil, res) {
        if (!kanSpoerge()) return Promise.resolve(null);
        if (!(res.point > 0)) return hent(spil);
        var krop = JSON.stringify({ spil: spil, navn: navn() || "Anonym", point: res.point,
            niveau: res.niveau, sekunder: Math.floor(res.sekunder) });
        return window.fetch(ADRESSE, { method: "POST", body: krop })
            .then(function (r) { return r.json(); })
            .then(function (d) { return lister(d) || hent(spil); })
            .catch(function () { return hent(spil); });
    }

    NK.Topliste = { hent: hent, send: send, navn: navn };
}());
