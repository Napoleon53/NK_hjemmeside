/* =====================================================================
   app.js - binder de fem faner sammen (den samlede Ioner, 5. dec. 2026)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene. Fane 1 og 3 har mere end én scene (js/flere.js): fane 1 ionens
   stoerrelse, fane 3 elevens liste med Find fejlen og bly. Fane 5 er highscoren (spillet paa tid, T28c).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-atom", "fane-gruppe", "fane-navne", "fane-hverdag", "fane-spil"];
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


        var M = NK.Opgavemotor, D = NK.Data, Flere = NK.SimFlere;
        sims["fane-atom"] = new M({ fane: "atom", sim: new Flere({ atom: new NK.SimAtom(), kugler: new NK.SimHverdag() }, "atom"),
            opgaver: D.ATOM_OPG, gem: "nk-ioner2-atom", fri: null, fejr: true,
            naeste: { id: "fane-gruppe", navn: "fane 2" }, beskriv: "Et atom med kerne og elektronskaller og et ladningsregnskab med protoner og elektroner" });
        sims["fane-gruppe"] = new M({ fane: "gruppe", sim: new NK.SimGruppe(), opgaver: D.GRUPPE_OPG, gem: "nk-ioner2-gruppe", fri: null, fejr: true,
            naeste: { id: "fane-navne", navn: "fane 3" }, beskriv: "Det periodiske system og en tabel over hovedgruppernes ioner" });
        sims["fane-navne"] = new M({ fane: "navne", sim: new Flere({ rute: new NK.SimRute(), liste: new NK.SimSpil() }, "rute"),
            opgaver: D.RUTE_OPG, gem: "nk-ioner2-navne", fri: null, fejr: true,
            naeste: { id: "fane-hverdag", navn: "fane 4" }, beskriv: "Kemibogens rutediagram for ionernes navne med en ion, der går ad pilene" });
        sims["fane-hverdag"] = new M({ fane: "hverdag", sim: new Flere({ hylde: new NK.SimHylde() }, "hylde"),
            opgaver: D.HVERDAG_OPG, gem: "nk-ioner2-hverdag", fri: null, fejr: true,
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "Varer fra hverdagen på en hylde, en lup med ionerne i dem og et skema med ionernes navne og formler" });
        /* Highscoren har sin egen fane (R26, T28c 5. dec. 2026) */
        sims["fane-spil"] = new M({ fane: "spil", sim: new Flere({ spil: new NK.SimSpil() }, "spil"),
            opgaver: D.SPIL_OPG, gem: "nk-ioner2-spil", fri: null, spilfane: true,
            beskriv: "Ionernes navne på tid: en ion og tre navne eller tre formler at vælge imellem" });
        /* Slutfejringen, naar fane 1-4 er klaret (R30, T28c) */
        M.slut({ navn: "Ioner",
            punkter: ["Finde en ions ladning ud fra protoner og elektroner",
                      "Forudsige ladningen ud fra hovedgruppen",
                      "Give ionerne navne med bogens rutediagram",
                      "Finde ionerne i varer fra hverdagen"],
            tekst: "Prøv highscoren Navne på tid, eller løs ekstraopgaven på fane 1 og udfordringerne på fane 2, 3 og 4.",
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

        /* Man kan linke direkte til en fane med  index.html#vand  (de gamle adresser virker stadig) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { atom: "fane-atom", gruppe: "fane-gruppe", hovedgruppe: "fane-gruppe", navne: "fane-navne", rute: "fane-navne",
                     hverdag: "fane-hverdag", sammensatte: "fane-hverdag", spil: "fane-spil", highscore: "fane-spil" };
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
