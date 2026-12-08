/* =====================================================================
   app.js - binder de fem faner sammen (runde T33, 8. dec. 2026)

   Moenstret er sc2.2's app.js: faneskift, teorien, tastaturgenveje og
   tegneloekken. Hver fane er en Opgavemotor (../faelles/opgavemotor.js)
   med sin egen scene. Kun den aktive fane opdateres og tegnes.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-grupper", "fane-navn", "fane-vand", "fane-kog", "fane-spil"];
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
    /* Fanerne kan selv gaa videre til den naeste (knappen efter sidste opgave) */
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
        /* Naeste billede bestilles foerst, saa en fejl i én fane ikke stopper tegningen paa alle */
        window.requestAnimationFrame(loekke);
        var dt = (tidsstempel - sidsteTid) / 1000;
        sidsteTid = tidsstempel;
        if (!isFinite(dt) || dt < 0) dt = 0;
        if (dt > 0.1) dt = 0.1;                    /* undgaa spring efter faneskift */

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
        if (/^[1-5]$/.test(e.key)) { visFane(faner[parseInt(e.key, 10) - 1]); return; }
        if (e.key === "t" || e.key === "T") { aabnTeori(); return; }
        if (e.key === "r" || e.key === "R") { if (sim) sim.nulstil(); return; }
        if ((e.key === "Enter" || e.key === " ") && sim && sim.enter) {
            if (e.target && e.target.tagName === "BUTTON") return;
            e.preventDefault();
            sim.enter();
            return;
        }
        /* Et tal uden for feltet: skriv i feltet i stedet */
        if (e.key.length === 1 && sim) sim.fokus();
    }

    /* ----- Opstart --------------------------------------------------------- */
    function start() {
        var M = NK.Opgavemotor, D = NK.Data;
        /* Reagensglasset paa fane 3 (bil/ og sprites/). Kaldet faldt ud ved ombygningen
           i T33, saa fane 3 stod uden glas til T33d (8. dec. 2026). */
        NK.Sprites.start();
        sims["fane-grupper"] = new M({ fane: "grupper", sim: new NK.SimGrupper(), opgaver: D.GRUPPER_OPG, gem: "nk-alkoholer-grupper33", fri: null, fejr: true,
            naeste: { id: "fane-navn", navn: "fane 2" }, beskriv: "Et ark med ethan, ethanol og ethansyre og en hylde med en funktionel gruppe" });
        sims["fane-navn"] = new M({ fane: "navn", sim: new NK.SimNavn(), opgaver: D.NAVN_OPG, gem: "nk-alkoholer-navn33", fri: D.NAVN_FRI, fejr: true,
            naeste: { id: "fane-vand", navn: "fane 3" }, beskriv: "En byggeplade med et molekyle og dets navn og et ark med alkanernes navne" });
        sims["fane-vand"] = new M({ fane: "vand", sim: new NK.SimVand(), opgaver: D.VAND_OPG, gem: "nk-alkoholer-vand33", fri: D.VAND_FRI, fejr: true,
            naeste: { id: "fane-kog", navn: "fane 4" }, beskriv: "En byggeplade, et reagensglas med vand og stoffet, tommelfingerreglen og en lup" });
        sims["fane-kog"] = new M({ fane: "kog", sim: new NK.SimKog(), opgaver: D.KOG_OPG, gem: "nk-alkoholer-kog33", fri: D.KOG_FRI, fejr: true,
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "Tre termometre med kogepunkterne for propan, ethanol og methansyre og en lup med molekylerne" });
        /* Highscoren har sin egen fane (R26) */
        sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimSpil(), opgaver: D.SPIL_OPG, gem: "nk-alkoholer-spil33", fri: null, spilfane: true,
            beskriv: "Navne på tid: et molekyle og tre navne at vælge imellem" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-4 er klaret (R30) */
        M.slut({ navn: "Alkoholer og carboxylsyrer",
            punkter: ["Finde den funktionelle gruppe og stofklassen",
                      "Give navne til alkoholer og carboxylsyrer",
                      "Vurdere opløseligheden i vand med tommelfingerreglen",
                      "Forklare, hvorfor alkoholer og syrer koger ved højere temperaturer end alkaner"],
            tekst: "Prøv highscoren Navne på tid, eller løs udfordringerne på fane 2 og 4.",
            knap: { id: "fane-spil", navn: "Highscore" } });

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

        /* Man kan linke direkte til en fane med  index.html#vand  (de gamle adresser virker stadig) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { grupper: "fane-grupper", gruppe: "fane-grupper",
                     navn: "fane-navn", navne: "fane-navn", navnet: "fane-navn",
                     vand: "fane-vand", oploeselighed: "fane-vand",
                     kog: "fane-kog", kogepunkt: "fane-kog", kogepunktet: "fane-kog",
                     spil: "fane-spil", highscore: "fane-spil" };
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
