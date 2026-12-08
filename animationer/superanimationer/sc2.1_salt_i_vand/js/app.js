/* =====================================================================
   app.js - binder de tre faner sammen (runde T32, 8. dec. 2026)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive
   fane opdateres og tegnes. Hver fane er en Opgavemotor
   (../faelles/opgavemotor.js) med sin egen scene. Moenstret er sc2.2's
   app.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-krystal", "fane-let", "fane-varm"];
    var aktivFane = faner[0];
    var sidsteTid = 0;

    function visFane(id) {
        var afsnit = document.querySelectorAll(".fane");
        var knapper = document.querySelectorAll(".faneknap");
        var i;
        for (i = 0; i < afsnit.length; i++) afsnit[i].classList.toggle("aktiv", afsnit[i].id === id);
        for (i = 0; i < knapper.length; i++) {
            var valgt = knapper[i].getAttribute("data-fane") === id;
            knapper[i].classList.toggle("aktiv", valgt);
            knapper[i].setAttribute("aria-selected", valgt ? "true" : "false");
        }
        aktivFane = id;
        if (sims[id]) {
            sims[id].tilpas();
            sims[id].layout();
            sims[id].fokus();
        }
    }
    NK.visFane = visFane;

    function lukAlle() {
        var aabne = document.querySelectorAll(".overlay.vis");
        for (var i = 0; i < aabne.length; i++) aabne[i].classList.remove("vis");
        var sim = sims[aktivFane];
        if (sim && sim.fokus) sim.fokus();
    }

    function aabnTeori() {
        lukAlle();
        NK.el("teori").classList.add("vis");
    }

    function loekke(tidsstempel) {
        window.requestAnimationFrame(loekke);
        var dt = (tidsstempel - sidsteTid) / 1000;
        sidsteTid = tidsstempel;
        if (!isFinite(dt) || dt < 0) dt = 0;
        if (dt > 0.1) dt = 0.1;
        var sim = sims[aktivFane];
        if (sim) {
            sim.tilpas();
            sim.opdater(dt * NK.tid.skala);
            sim.tegn();
        }
    }

    function tastatur(e) {
        var sim = sims[aktivFane];
        if (e.key === "Escape") { lukAlle(); return; }
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (document.querySelector(".overlay.vis")) return;
        if (e.key === "1" || e.key === "2" || e.key === "3") { visFane(faner[parseInt(e.key, 10) - 1]); return; }
        if (e.key === "t" || e.key === "T") { aabnTeori(); return; }
        if (e.key === "r" || e.key === "R") { if (sim) sim.nulstil(); return; }
        if ((e.key === "Enter" || e.key === " ") && sim && sim.enter) {
            if (e.target && e.target.tagName === "BUTTON") return;
            e.preventDefault();
            sim.enter();
            return;
        }
        if (e.key.length === 1 && sim) sim.fokus();
    }

    function start() {
        NK.Sprites.start();
        var M = NK.Opgavemotor, O = NK.Opgaver;
        sims["fane-krystal"] = new M({ fane: "krystal", sim: new NK.SimKrystal(), opgaver: O.KRYSTAL, gem: "nk-sc2.1-krystal32", fri: O.KRYSTAL_FRI, fejr: true,
            naeste: { id: "fane-let", navn: "fane 2" }, beskriv: "Et bægerglas med vand på en varmeplade, en krukke med salt og en lup, der viser ionerne og vandmolekylerne" });
        sims["fane-let"] = new M({ fane: "let", sim: new NK.SimGlas("let"), opgaver: O.LET, gem: "nk-sc2.1-let32", fri: null, fejr: true,
            naeste: { id: "fane-varm", navn: "fane 3" }, beskriv: "Et bægerglas med 100 mL vand og en etiket, en krukke med salt og et papir med, hvor meget vandet højst kan opløse" });
        sims["fane-varm"] = new M({ fane: "varm", sim: new NK.SimGlas("varm"), opgaver: O.VARM, gem: "nk-sc2.1-varm32", fri: O.VARM_FRI, fejr: true,
            beskriv: "Et bægerglas på en varmeplade med − og +, en krukke med salt og en opløselighedskurve" });
        NK.sims = sims;

        /* Slutfejringen, naar alle faner er klaret (R30) */
        M.slut({ navn: "Salt i vand",
            punkter: ["Forklare, at vandmolekylerne river ionerne løs fra krystallens overflade",
                      "Skrive (s) og (aq) i et opløsningsskema",
                      "Afgøre, om et salt er let- eller tungtopløseligt, med grænsen 2 g i 100 mL vand",
                      "Regne bundfaldet ud og aflæse en opløselighedskurve"],
            tekst: "Vil du prøve mere, kan du løse udfordringen på fane 3 eller vælge Fri leg på fane 1 og 3." });

        var knapper = document.querySelectorAll(".faneknap");
        function bindFane(knap) {
            knap.addEventListener("click", function () { visFane(knap.getAttribute("data-fane")); });
        }
        for (var i = 0; i < knapper.length; i++) bindFane(knapper[i]);

        var lukKnapper = document.querySelectorAll("[data-luk]");
        for (i = 0; i < lukKnapper.length; i++) lukKnapper[i].addEventListener("click", lukAlle);
        var overlays = document.querySelectorAll(".overlay");
        function bindBaggrund(o) {
            o.addEventListener("click", function (e) { if (e.target === o) lukAlle(); });
        }
        for (i = 0; i < overlays.length; i++) bindBaggrund(overlays[i]);
        NK.el("teoriknap").addEventListener("click", aabnTeori);
        document.addEventListener("keydown", tastatur);

        /* Direkte link til en fane: index.html#let (de gamle adresser virker stadig) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { krystal: "fane-krystal", oploes: "fane-krystal", oploesningen: "fane-krystal", opgaver: "fane-krystal",
                     let: "fane-let", tung: "fane-let", bundfald: "fane-let",
                     varm: "fane-varm", kurve: "fane-varm", maetning: "fane-varm", maettet: "fane-varm" };
        visFane(HASH[oenske] && sims[HASH[oenske]] ? HASH[oenske] : faner[0]);

        window.requestAnimationFrame(function (ts) {
            sidsteTid = ts;
            window.requestAnimationFrame(loekke);
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
}());
