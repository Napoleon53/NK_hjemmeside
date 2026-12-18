/* =====================================================================
   app.js - binder de tre faner sammen (18. dec. 2026)

   Moenstret er vand_eller_heptan's app.js: faneskift, teorien,
   tastaturgenveje og tegneloekken. Hver fane er en Opgavemotor
   (../../superanimationer/faelles/opgavemotor.js) med sin egen scene
   (js/scene.js). Kun den aktive fane opdateres og tegnes.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-figur", "fane-aar", "fane-jorden"];
    var aktivFane = faner[0];
    var sidsteTid = 0;

    /* ----- Faner ------------------------------------------------------ */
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

    /* ----- Overlays ---------------------------------------------------- */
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

    /* ----- Tegneloekken ------------------------------------------------- */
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

    /* ----- Tastatur ------------------------------------------------------ */
    function tastatur(e) {
        var sim = sims[aktivFane];
        if (e.key === "Escape") { lukAlle(); return; }
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (document.querySelector(".overlay.vis")) return;
        if (/^[1-3]$/.test(e.key)) { visFane(faner[parseInt(e.key, 10) - 1]); return; }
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

    /* ----- Opstart --------------------------------------------------------- */
    function start() {
        var M = NK.Opgavemotor, D = NK.Data;
        sims["fane-figur"] = new M({ fane: "figur", sim: new NK.SimSol(1), opgaver: D.OPG_FIGUR, gem: "nk-sol-figur1", fri: D.FRI_FIGUR, fejr: true,
            naeste: { id: "fane-aar", navn: "fane 2" }, beskriv: "Jorden med en person, solstrålerne og en bakke med fagord, der skal sættes på figuren" });
        sims["fane-aar"] = new M({ fane: "aar", sim: new NK.SimSol(2), opgaver: D.OPG_AAR, gem: "nk-sol-aar1", fri: D.FRI_AAR, fejr: true,
            naeste: { id: "fane-jorden", navn: "fane 3" }, beskriv: "Jordens bane om Solen, Jorden med en person i Danmark, en tavle med formlen og udsigten ved middag" });
        sims["fane-jorden"] = new M({ fane: "jorden", sim: new NK.SimSol(3), opgaver: D.OPG_JORD, gem: "nk-sol-jorden1", fri: D.FRI_AAR, fejr: true,
            beskriv: "Jordens bane om Solen, Jorden med en person, der kan flyttes rundt, en tavle og udsigten ved middag" });
        NK.sims = sims;

        /* Slutfejringen, naar alle tre faner er klaret (R30) */
        M.slut({ navn: "Solhøjden ved middag",
            punkter: ["Sætte breddegrad, horisont, deklination og solhøjde på figuren",
                      "Beregne solhøjden ved middag med β = 90° − L + δ",
                      "Forklare, hvorfor solen står højere om sommeren end om vinteren",
                      "Finde vendekredsen og polarcirklen"],
            tekst: "Træk Jorden og personen rundt i Fri leg, eller løs udfordringerne på fane 3." });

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

        /* Link direkte til en fane med  index.html#aarstider */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { figur: "fane-figur", byg: "fane-figur",
                     aar: "fane-aar", aaret: "fane-aar", aarstider: "fane-aar", "årstiderne": "fane-aar",
                     jorden: "fane-jorden", rundt: "fane-jorden" };
        visFane(HASH[oenske] && sims[HASH[oenske]] ? HASH[oenske] : faner[0]);

        window.requestAnimationFrame(function (ts) {
            sidsteTid = ts;
            window.requestAnimationFrame(loekke);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
}());
