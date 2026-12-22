/* =====================================================================
   faelles/highscoreknap.js - knappen Highscore i toplinjen

   23. dec. 2026, Niels: "jeg savner en knap så man altid kan se highscore,
   når man er inde på en opgave, der indeholder en highscore". Knappen er
   kun fremme, naar den aabne fane eller opgave har en liste. Den aabner et
   ark med top 10 for ugen og alle tider. Spillet bag arket gaar videre.

   Siden fortaeller selv, hvilken liste der er fremme:
       NK.aktivHighscore = function () { return null eller {
           liste    navnet i Apps Scriptet (.claude/highscore/highscore.gs)
           navn     spillets navn til overskriften
           tid      true: listen er paa tid, og den laveste vinder
           rekord   elevens egen rekord (valgfri)
           hent     egen hentefunktion, som lover { uge, alle } (valgfri)
           engelsk  true: engelske tekster (valgfri)
           valg     flere lister i samme spil: [{ liste, navn, rekord }], og
                    nr er den, der vises foerst (Kemi-OL har to kategorier)
       } };
   Spil i ../faelles/highscore.js faar baade knap og liste af sig selv.
   Der hentes kun (GET), aldrig sendes. ?ingenNet og NK.ingenNet gaelder.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};
    if (NK.Highscoreknap) return;
    var ADRESSE = "https://script.google.com/macros/s/AKfycbz7CVe8KVRM-EB3oaiRYC8ezwq3th65d-eJ4NHq_J5L3eyO1mN8mRi04AhjqnAkCAXr/exec";
    var DA = { knap: "Highscore", uge: "Denne uge", alle: "Alle tider", rekord: "Din rekord er ", point: " point", ingen: "Ingen endnu", henter: "Henter listen …", fejl: "Listen kunne ikke hentes. Prøv igen om lidt.", luk: "Luk" };
    var EN = { knap: "Highscore", uge: "This week", alle: "All time", rekord: "Your record is ", point: " points", ingen: "None yet", henter: "Loading the list …", fejl: "The list could not be loaded. Try again soon.", luk: "Close" };
    var CSS = ".nk-hsknap[hidden] { display: none !important; }" +
        ".nk-hsknap { white-space: nowrap; flex: 0 0 auto; }" +
        "header.top .ikonknap.nk-hsknap { width: auto; padding-left: 13px; padding-right: 13px; font-size: 0.88rem; font-weight: 600; }" +
        "header.top.nk-hsvaert { position: relative; }" +
        "header.top .nk-hsknap.nk-hsfri { position: absolute; top: calc(100% + 9px); right: 14px; z-index: 40; margin: 0; height: 34px; background: #2e2e3a; color: #fff; border: 1px solid #5a5a6a; border-radius: 8px; }" +
        "@media (max-width: 1250px) { header.top .nk-hsknap { padding-left: 8px; padding-right: 8px; font-size: 0.82rem; } }" +
        ".nk-hsark { position: fixed; inset: 0; z-index: 9000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(8, 9, 14, 0.62); }" +
        ".nk-hsark[hidden] { display: none; }" +
        ".nk-hsboks { box-sizing: border-box; width: 620px; max-width: 100%; max-height: 100%; overflow: auto; padding: 18px 22px 16px; border-radius: 12px; background: #fdfcf7; color: #1f2430; box-shadow: 0 14px 50px rgba(0, 0, 0, 0.6); font-family: 'Lexend', 'Segoe UI', sans-serif; font-size: 16px; line-height: 1.35; text-align: left; }" +
        ".nk-hsboks h2 { margin: 0; padding: 0; border: 0; font: inherit; font-size: 21px; font-weight: 700; color: #1f2430; text-transform: none; letter-spacing: 0; }" +
        ".nk-hsboks p { margin: 3px 0 0; color: #1f2430; font-size: 16px; }" +
        ".nk-hsvalg { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 4px; }" +
        ".nk-hsvalg button { padding: 7px 15px; border: 1.5px solid #cfc8b2; border-radius: 8px; background: #fff; color: #1f2430; font: inherit; font-weight: 600; cursor: pointer; }" +
        ".nk-hsvalg button.valgt { background: #2a76ac; border-color: #2a76ac; color: #fff; }" +
        ".nk-hslister { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 14px 0; min-height: 285px; }" +
        ".nk-hsboks h3 { margin: 0 0 5px; padding: 0; font: inherit; font-size: 16px; font-weight: 600; color: #7a5d0c; text-transform: none; letter-spacing: 0; }" +
        ".nk-hsboks ol { margin: 0; padding: 0; list-style: none; counter-reset: nr; }" +
        ".nk-hsboks li { display: flex; gap: 8px; margin: 0; padding: 3px 0; border-bottom: 1px solid #e6e0cd; color: #1f2430; font-size: 15px; counter-increment: nr; }" +
        ".nk-hsboks li:not(.tom)::before { content: counter(nr); flex: 0 0 20px; font-weight: 600; color: #7a5d0c; }" +
        ".nk-hsboks li span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }" +
        ".nk-hsboks li b { font-weight: 600; font-variant-numeric: tabular-nums; }" +
        ".nk-hsluk { display: block; margin: 0 0 0 auto; padding: 9px 26px; border: 0; border-radius: 8px; background: #2a76ac; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }" +
        ".nk-hsluk:hover { background: #23658f; }";

    function html(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function tal(v) { return Math.floor(Number(v)) || 0; }
    function tid(s, en) {
        var t = Math.round((Number(s) || 0) * 10) / 10, m = Math.floor(t / 60), sek = (t - m * 60).toFixed(1);
        if (sek.length < 4) sek = "0" + sek;
        return m + ":" + (en ? sek : sek.replace(".", ","));
    }
    function aktiv() { try { return (NK.aktivHighscore && NK.aktivHighscore()) || null; } catch (e) { return null; } }

    var knap, ark, vist = null, nr = 0, gemt = {}, foerFokus = null;

    function hent(a) {
        if (a.hent) return a.hent();
        if (!window.fetch || NK.ingenNet || /[?&]ingenNet\b/.test(window.location.search)) return Promise.resolve(null);
        return window.fetch(ADRESSE + "?spil=" + encodeURIComponent(a.liste)).then(function (r) { return r.json(); })
            .then(function (d) { return d && !d.fejl && d.alle ? { uge: d.uge || [], alle: d.alle } : null; });
    }
    /* Den liste, der er fremme: spillets eneste eller den valgte af flere */
    function fremme() { return vist && vist.valg ? vist.valg[nr] : vist; }
    function tegn(status) {
        var h = vist, a = fremme(), T = h.engelsk ? EN : DA, l = gemt[a.liste];
        function ol(r) {
            return "<ol>" + (r.length ? r.slice(0, 10).map(function (x) { return "<li><span>" + html(x.navn) + "</span><b>" + (a.tid ? tid(x.sekunder, a.engelsk) : tal(x.point)) + "</b></li>"; }).join("") : '<li class="tom">' + T.ingen + "</li>") + "</ol>";
        }
        ark.querySelector(".nk-hsind").innerHTML = "<h2>" + T.knap + (h.navn ? ": " + html(h.navn) : "") + "</h2>" +
            (h.valg ? '<div class="nk-hsvalg">' + h.valg.map(function (v, i) { return '<button type="button" data-nr="' + i + '" class="' + (i === nr ? "valgt" : "") + '" aria-pressed="' + (i === nr) + '">' + html(v.navn) + "</button>"; }).join("") + "</div>" : "") +
            (a.rekord > 0 ? "<p>" + T.rekord + (a.tid ? tid(a.rekord, a.engelsk) : tal(a.rekord) + T.point) + ".</p>" : "") +
            '<div class="nk-hslister">' + (l ? "<div><h3>" + T.uge + "</h3>" + ol(l.uge) + "</div><div><h3>" + T.alle + "</h3>" + ol(l.alle) + "</div>" : "<p>" + (status || T.henter) + "</p>") + "</div>";
        ark.querySelector(".nk-hsluk").textContent = T.luk;
    }
    function aabn() {
        var a = aktiv();
        if (!a) return;
        vist = a;
        foerFokus = document.activeElement === knap ? null : document.activeElement;
        nr = a.nr || 0;
        ark.hidden = false;
        frisk();
        ark.querySelector(".nk-hsluk").focus();
    }
    /* Listen fra sidst staar der straks og bliver frisket op */
    function frisk() {
        var h = vist, a = fremme(), fejl = function () { if (vist === h && fremme() === a) tegn((h.engelsk ? EN : DA).fejl); };
        tegn();
        Promise.resolve(hent(a)).then(function (l) {
            if (!l) { fejl(); return; }
            gemt[a.liste] = l;
            if (vist === h && fremme() === a) tegn();
        }).catch(fejl);
    }
    function luk() {
        if (!vist) return;
        vist = null; ark.hidden = true;
        /* Skrivefeltet i et spil faar markoeren tilbage */
        if (foerFokus && foerFokus !== document.body && document.contains(foerFokus)) { try { foerFokus.focus({ preventScroll: true }); } catch (e) { /* aeldre browsere */ } }
        foerFokus = null;
    }
    /* Er der ikke plads i toplinjen, uden at fanerne bliver skaaret af, eller linjen bliver hoejere,
       staar knappen lige under den til hoejre */
    function plads() {
        var top = knap.parentNode, f = top.querySelector(".faneknapper");
        function mangler() { return Math.max(0, f ? f.scrollWidth - f.clientWidth : 0) + Math.max(0, top.scrollWidth - top.clientWidth); }
        knap.classList.remove("nk-hsfri");
        knap.hidden = true;
        var o = mangler(), h = top.offsetHeight;
        knap.hidden = false;
        var fri = mangler() > Math.max(o, 0) + 1 || top.offsetHeight > h + 2;
        top.classList.toggle("nk-hsvaert", fri && window.getComputedStyle(top).position === "static");
        knap.classList.toggle("nk-hsfri", fri);
    }
    var maalt = "";
    function opdater() {
        var a = aktiv(), skjul = !a;
        if (knap.hidden !== skjul) { knap.hidden = skjul; maalt = ""; }
        if (!skjul) {
            var nu = [window.innerWidth, window.innerHeight, knap.parentNode.childElementCount, document.fonts ? document.fonts.status : ""].join();
            if (nu !== maalt) { maalt = nu; plads(); }
        }
        if (vist && (!a || a.liste !== vist.liste)) luk();
    }

    function start() {
        var top = document.querySelector("header.top");
        if (!top || knap) return;
        var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
        knap = document.createElement("button");
        /* Samme stil som sidens knap Teori: .teoriknap paa nogle sider, .ikonknap.tekstknap paa andre */
        var stil = top.querySelector(".teoriknap") || !top.querySelector(".ikonknap") ? "teoriknap" : "ikonknap tekstknap";
        knap.type = "button"; knap.className = stil + " nk-hsknap"; knap.id = "highscoreknap"; knap.hidden = true;
        knap.textContent = DA.knap; knap.title = "Top 10";
        /* Et klik maa ikke tage markoeren fra et skrivefelt, foer arket er aabent */
        knap.addEventListener("pointerdown", function (e) { e.preventDefault(); });
        knap.addEventListener("mousedown", function (e) { e.preventDefault(); });
        knap.addEventListener("click", aabn);
        var foer = top.querySelector(".teoriknap, .topknap, .ikonknap, #hjaelpknap");
        if (foer && foer.parentNode === top) top.insertBefore(knap, foer); else top.appendChild(knap);
        ark = document.createElement("div");
        ark.className = "nk-hsark"; ark.hidden = true;
        ark.setAttribute("role", "dialog"); ark.setAttribute("aria-modal", "true"); ark.setAttribute("aria-label", "Highscore");
        ark.innerHTML = '<div class="nk-hsboks"><div class="nk-hsind"></div><button type="button" class="nk-hsluk"></button></div>';
        ark.addEventListener("click", function (e) {
            var v = e.target.getAttribute("data-nr");
            if (v !== null && vist) { nr = +v; frisk(); return; }
            if (e.target === ark || e.target.className === "nk-hsluk") luk();
        });
        document.body.appendChild(ark);
        /* Spillets egne taster virker ikke, mens arket er aabent */
        window.addEventListener("keydown", function (e) {
            if (!vist) return;
            e.stopImmediatePropagation();
            if (e.key === "Escape") { e.preventDefault(); luk(); }
            else if (e.key !== "Enter" && e.key !== " ") { if (!e.ctrlKey && !e.metaKey && !/^F\d+$/.test(e.key)) e.preventDefault(); }
        }, true);
        opdater();
        window.setInterval(opdater, 250);
    }

    NK.Highscoreknap = { aabn: aabn, luk: luk, opdater: function () { if (knap) opdater(); }, aaben: function () { return !!vist; } };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}());
