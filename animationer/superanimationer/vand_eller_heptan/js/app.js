/* =====================================================================
   app.js - binder de fire faner sammen (den store gennemgang 10. dec. 2026)

   Moenstret er alkoholer_og_syrer's app.js: faneskift, teorien,
   tastaturgenveje og tegneloekken. Hver fane er en Opgavemotor
   (../faelles/opgavemotor.js) med sin egen scene (js/scene.js). Kun den
   aktive fane opdateres og tegnes.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-vand", "fane-grupper", "fane-regel", "fane-spil"];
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
        if (/^[1-4]$/.test(e.key)) { visFane(faner[parseInt(e.key, 10) - 1]); return; }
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
        /* Glassene, stativet, pipetten og spatlen (bil/ og sprites/) */
        NK.Sprites.start();
        sims["fane-vand"] = new M({ fane: "vand", sim: new NK.SimVH(1), opgaver: D.OPG_VAND, gem: "nk-vh-vand4", fri: D.FRI_VAND, fejr: true,
            naeste: { id: "fane-grupper", navn: "fane 2" }, beskriv: "Et stativ med et glas vand og et glas heptan, et prøveglas med stoffet og et kort med stoffets strukturformel" });
        sims["fane-grupper"] = new M({ fane: "grupper", sim: new NK.SimVH(2), opgaver: D.OPG_GRUPPER, gem: "nk-vh-grupper4", fri: null, fejr: true,
            naeste: { id: "fane-regel", navn: "fane 3" }, beskriv: "Glassene med vand og heptan og et kort med strukturformlen, de polære grupper og antallet af carbonatomer" });
        sims["fane-regel"] = new M({ fane: "regel", sim: new NK.SimVH(3), opgaver: D.OPG_REGEL, gem: "nk-vh-regel4", fri: null, fejr: true,
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "Glassene med vand og heptan og et kort med tommelfingerreglen for et stof" });
        /* Highscoren har sin egen fane (R26) */
        sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimVH(4), opgaver: D.SPIL_OPG, gem: "nk-vh-spil4", fri: null, spilfane: true,
            beskriv: "Vand eller heptan på tid: et stof og to glas at vælge imellem" });
        NK.sims = sims;              /* saa scenerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-3 er klaret (R30) */
        M.slut({ navn: "Vand eller heptan",
            punkter: ["Forklare, hvorfor vand og heptan ikke blandes",
                      "Finde de polære grupper i et molekyle",
                      "Bruge tommelfingerreglen for polaritet",
                      "Forudsige, om et stof blandes med vand eller heptan"],
            tekst: "Prøv highscoren Vand eller heptan, eller løs udfordringen på fane 3.",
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

        /* Man kan linke direkte til en fane med  index.html#grupper  (de gamle adresser virker stadig) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { vand: "fane-vand", forsoeg: "fane-vand", forsoeget: "fane-vand", heptan: "fane-vand",
                     grupper: "fane-grupper", gruppe: "fane-grupper",
                     regel: "fane-regel", reglen: "fane-regel", tommelfingerreglen: "fane-regel",
                     spil: "fane-spil", highscore: "fane-spil", gaet: "fane-spil" };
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
