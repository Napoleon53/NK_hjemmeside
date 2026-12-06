/* =====================================================================
   app.js - binder de fem faner sammen

   Runde T28c (5. dec. 2026): fane 5 er highscoren Ram koncentrationen paa
   sin egen fane (R26), og slutfejringen kommer, naar fane 1-4 er klaret (R30).

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive
   fane opdateres og tegnes. Hver fane er en Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-kar", "fane-glas", "fane-kolbe", "fane-fortynd", "fane-spil"];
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
        if (NK.Rundvisning) NK.Rundvisning.luk();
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
        window.requestAnimationFrame(loekke);
    }

    /* ----- Tastatur ------------------------------------------------------ */
    function tastatur(e) {
        var sim = sims[aktivFane];
        if (e.key === "Escape") {
            lukAlle();
            if (NK.Rundvisning) NK.Rundvisning.luk();
            return;
        }
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis")) {
            if (e.key === "?" || e.key === "h" || e.key === "H") NK.Rundvisning.luk();
            return;
        }
        if (/^[1-5]$/.test(e.key)) { visFane(faner[parseInt(e.key, 10) - 1]); return; }
        if (e.key === "?" || e.key === "h" || e.key === "H") { lukAlle(); NK.Rundvisning.start(aktivFane); return; }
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
        NK.Sprites.start();

        var M = NK.Opgavemotor, D = NK.Data;
        sims["fane-kar"] = new M({ fane: "kar", sim: new NK.SimKar(), opgaver: D.KAR, gem: "nk-sc6.1-kar2", fri: D.KAR_FRI,
            naeste: { id: "fane-glas", navn: "fane 2" }, beskriv: "Et kar med kobber(II)sulfat, en krukke, to haner og en lup med ionerne" });
        sims["fane-glas"] = new M({ fane: "glas", sim: new NK.SimGlas(), opgaver: D.GLAS, gem: "nk-sc6.1-glas2",
            naeste: { id: "fane-kolbe", navn: "fane 3" }, beskriv: "Bægerglas med kobber(II)sulfat, kugler, der viser stofmængden, og lupper med ionerne" });
        sims["fane-kolbe"] = new M({ fane: "kolbe", sim: new NK.SimKolbe(), opgaver: D.KOLBE, gem: "nk-sc6.1-kolbe2",
            naeste: { id: "fane-fortynd", navn: "fane 4" }, beskriv: "Krukken, vægten og målekolben" });
        sims["fane-fortynd"] = new M({ fane: "fortynd", sim: new NK.SimFortynd(), opgaver: D.FORTYND, gem: "nk-sc6.1-fortynd2",
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "Flasken, pipetten, målekolben og sprøjteflasken" });
        sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimFortynd(), opgaver: D.SPIL_OPG, gem: "nk-sc6.1-spil", fri: null, spilfane: true,
            beskriv: "Spillet Ram koncentrationen: Vælg en pipette og en målekolbe, så fortyndingen giver den koncentration, kortet beder om" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-4 er klaret (R30, T28c) */
        M.slut({ navn: "Koncentration",
            punkter: ["Forklare forskellen på stofmængde og koncentration",
                      "Regne mellem koncentration, stofmængde og volumen",
                      "Lave en opløsning med en bestemt koncentration i en målekolbe",
                      "Fortynde en opløsning og regne på fortyndingen"],
            tekst: "Prøv highscoren Ram koncentrationen, eller løs ekstraopgaverne på fane 1 og 3.",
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

        NK.el("hjaelpknap").addEventListener("click", function () { lukAlle(); NK.Rundvisning.start(aktivFane); });
        NK.el("teoriknap").addEventListener("click", aabnTeori);

        document.addEventListener("keydown", tastatur);

        /* Man kan linke direkte til en fane med  index.html#kolbe  */
        var oenske = (window.location.hash || "").replace(/^#/, "").toLowerCase();
        if (oenske === "highscore") oenske = "spil";
        visFane(sims["fane-" + oenske] ? "fane-" + oenske : faner[0]);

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
