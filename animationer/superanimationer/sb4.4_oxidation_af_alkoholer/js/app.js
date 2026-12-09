/* =====================================================================
   app.js - binder de tre faner sammen (sb2.2's app.js, T27 5. dec. 2026)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-ox", "fane-typer", "fane-forsoeg", "fane-spil"];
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
        /* Naeste billede bestilles foerst, saa en fejl i én fane ikke stopper tegningen paa alle (3. dec. 2026) */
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
        if (/^[1-4]$/.test(e.key)) { visFane(faner[parseInt(e.key, 10) - 1]); return; }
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


        var M = NK.Opgavemotor, D = NK.Data;
        sims["fane-ox"] = new M({ fane: "ox", sim: new NK.SimOx(), opgaver: D.OX_OPG, gem: "nk-sb4.4-ox27", fri: null,
            naeste: { id: "fane-typer", navn: "fane 2" }, beskriv: "Strukturformlerne for ethanol, ethanal og ethansyre med alle atomer, elektronparrene i bindingerne og oxidationstallet under hver formel" });
        if (NK.SimTyper) sims["fane-typer"] = new M({ fane: "typer", sim: new NK.SimTyper(), opgaver: D.TYPE_OPG, gem: "nk-sb4.4-typer27", fri: null,
            naeste: { id: "fane-forsoeg", navn: "fane 3" }, beskriv: "Tre rækker med en primær, en sekundær og en tertiær alkohol og det, de oxideres til, og et reagensglas med en dråbeflaske med permanganat" });
        if (NK.SimForsoeg) sims["fane-forsoeg"] = new M({ fane: "forsoeg", sim: new NK.SimForsoeg(), opgaver: D.FORS_OPG, gem: "nk-sb4.4-forsoeg27", fri: null,
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "Tre reagensglas A, B og C i et stativ, en dråbeflaske med permanganat, et varmebad, indikatorpapir og tre kort med alkoholerne" });
        /* Highscoren har sin egen fane (R26, T28c 5. dec. 2026) */
        if (NK.SimTyper) sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimTyper(), opgaver: D.SPIL_OPG, gem: "nk-sb4.4-spil", fri: null, spilfane: true,
            beskriv: "Bogens ark med en primær, en sekundær og en tertiær alkohol og navnet på en ny alkohol, der skal sorteres i den rigtige række" });
        /* Slutfejringen, naar fane 1-3 er klaret (R30, T28c) */
        M.slut({ navn: "Oxidation af alkoholer",
            punkter: ["Finde oxidationstallet for carbonatomet i ethanol, ethanal og ethansyre",
                      "Afgøre, om en alkohol er primær, sekundær eller tertiær",
                      "Forudsige, hvad en alkohol kan oxideres til",
                      "Finde ukendte alkoholer med permanganat, varmebad og pH"],
            tekst: "Prøv highscoren Sortér alkoholerne på tid.",
            knap: { id: "fane-spil", navn: "Highscore" } });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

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

        /* Man kan linke direkte til en fane med  index.html#blod  (de gamle adresser virker stadig) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { ox: "fane-ox", oxidationstal: "fane-ox", oxidationstallet: "fane-ox", "1": "fane-ox",
                     typer: "fane-typer", dannes: "fane-typer", produkt: "fane-typer", produktet: "fane-typer", "2": "fane-typer",
                     ukendte: "fane-forsoeg", forsoeg: "fane-forsoeg", "forsøg": "fane-forsoeg", permanganat: "fane-forsoeg", "3": "fane-forsoeg",
                     spil: "fane-spil", highscore: "fane-spil", "4": "fane-spil" };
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
