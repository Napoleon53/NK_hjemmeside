/* =====================================================================
   app.js - binder de to faner sammen

   Dråbeforsøg (js/draabe*.js, navnerummet NKD) og Ukendt salt (js/ukendt*.js,
   navnerummet NK). Kun den aabne fane opdateres og tegnes. Fældningstabellen og
   de faelles filer kommer fra ../faeldningsreaktioner/js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, el = NK.el, aktiv = "draabe", sidst = 0, SET = "nk-faeldning-intro";

    function visFane(id) {
        aktiv = id === "ukendt" ? "ukendt" : "draabe";
        var k = document.querySelectorAll(".faneknap");
        for (var i = 0; i < k.length; i++) {
            var v = k[i].getAttribute("data-fane") === aktiv;
            k[i].classList.toggle("aktiv", v);
            k[i].setAttribute("aria-selected", v ? "true" : "false");
        }
        NK.Rundvisning.luk();
        el("introknap").hidden = aktiv !== "draabe";
        if (aktiv === "ukendt") { NK.UkendtFane.aabn(); return; }
        NK.UkendtFane.luk();
    }
    function lukOverlay() {
        var a = document.querySelectorAll(".overlay.vis");
        for (var i = 0; i < a.length; i++) a[i].classList.remove("vis");
        return a.length > 0;
    }
    function aabn(id) { NK.Rundvisning.luk(); lukOverlay(); el(id).classList.add("vis"); }

    function tastatur(e) {
        if (e.key === "Escape") {
            if (lukOverlay()) return;
            if (NK.Rundvisning.aktiv()) { NK.Rundvisning.luk(); return; }
            if (aktiv === "ukendt") NK.UkendtFane.lukOverlay(); else NK.DraabeFane.esc();
            return;
        }
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === "?" || e.key === "h" || e.key === "H") {
            if (NK.Rundvisning.aktiv()) NK.Rundvisning.luk(); else { lukOverlay(); NK.Rundvisning.start(aktiv); }
            return;
        }
        if (NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis")) return;
        if (aktiv === "draabe") NK.DraabeFane.tast(e);
        else if (e.key === "r" || e.key === "R") NK.UkendtFane.nyOpgave();
    }

    function loekke(ts) {
        window.requestAnimationFrame(loekke);
        var dt = (ts - sidst) / 1000;
        sidst = ts;
        dt = isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
        (aktiv === "ukendt" ? NK.UkendtFane : NK.DraabeFane).billede(dt);
    }

    function start() {
        NK.tabel = new NK.Tabel(el("tabel"), el("tabelinfo"), function () {});
        NK.DraabeFane.init();
        NK.UkendtFane.init();
        NK.visFane = visFane;
        var k = document.querySelectorAll(".faneknap");
        for (var i = 0; i < k.length; i++) k[i].addEventListener("click", function () { visFane(this.getAttribute("data-fane")); });
        el("teoriknap").addEventListener("click", function () { aabn("teori"); });
        el("introknap").addEventListener("click", function () { aabn("intro"); });
        el("hjaelpknap").addEventListener("click", function () { lukOverlay(); NK.Rundvisning.start(aktiv); });
        ["teori", "intro"].forEach(function (id) {
            el(id).addEventListener("click", function (e) { if (e.target === this || e.target.classList.contains("luk")) lukOverlay(); });
        });
        document.addEventListener("keydown", tastatur);

        /* Adressen kan pege paa en fane: #ukendt-salt eller #kemi-ol */
        var h = "";
        try { h = decodeURIComponent(window.location.hash.slice(1)).toLowerCase(); } catch (x) { /* daarlig adresse */ }
        if (h === "kemi-ol") NK.UkendtFane.S.niveau = "ol";
        visFane(h === "ukendt-salt" || h === "ukendt" || h === "kemi-ol" ? "ukendt" : "draabe");

        /* Introen aabner af sig selv den foerste gang */
        var set = false;
        try { set = !!window.localStorage.getItem(SET); if (aktiv === "draabe") window.localStorage.setItem(SET, "set"); } catch (x) { /* ingen hukommelse */ }
        if (!set && aktiv === "draabe") aabn("intro");
        window.requestAnimationFrame(function (ts) { sidst = ts; loekke(ts); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}());
