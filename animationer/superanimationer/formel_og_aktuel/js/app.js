/* =====================================================================
   app.js - binder de fire faner sammen

   Runde T28c (5. dec. 2026): fane 4 er highscoren Find flasken paa sin
   egen fane (R26), og slutfejringen kommer, naar fane 1-3 er klaret (R30).

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive
   fane opdateres og tegnes. Hver fane er en Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-opl", "fane-ioner", "fane-bland", "fane-spil"];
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
        NK.Sprites.start();

        var M = NK.Opgavemotor, D = NK.Data;
        sims["fane-opl"] = new M({ fane: "opl", sim: new NK.SimOpl(), opgaver: D.OPL, gem: "nk-sc6.2-opl2", fri: D.OPL_FRI,
            naeste: { id: "fane-ioner", navn: "fane 2" }, beskriv: "En krukke, et literglas med vand, en lup med ionerne og et ark med søjler" });
        sims["fane-ioner"] = new M({ fane: "ioner", sim: new NK.SimRegn(), opgaver: D.REGN, gem: "nk-sc6.2-ioner2",
            naeste: { id: "fane-bland", navn: "fane 3" }, beskriv: "En flaske med en saltopløsning, en lup med ionerne og et ark med beregningen" });
        sims["fane-bland"] = new M({ fane: "bland", sim: new NK.SimBland(), opgaver: D.BLAND, gem: "nk-sc6.2-bland2",
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "To glas med saltopløsninger, der hældes sammen, og et ark med beregningen" });
        sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimRegn(), opgaver: D.SPIL_OPG, gem: "nk-sc6.2-spil", fri: null, spilfane: true,
            beskriv: "Spillet Find flasken: Sedlen viser en ions aktuelle koncentration, og eleven klikker på den flaske, der har den" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-3 er klaret (R30, T28c) */
        M.slut({ navn: "Formel og aktuel koncentration",
            punkter: ["Forklare forskellen på formel og aktuel koncentration",
                      "Finde ionernes aktuelle koncentration med antalsforholdet i saltets formel",
                      "Regne fra en ions aktuelle koncentration tilbage til saltets formelle koncentration",
                      "Finde ionernes koncentration, når to opløsninger hældes sammen"],
            tekst: "Prøv highscoren Find flasken, eller løs ekstraopgaverne og udfordringen.",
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

        /* Man kan linke direkte til en fane med  index.html#ioner  */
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
