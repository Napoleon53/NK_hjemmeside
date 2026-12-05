/* =====================================================================
   app.js - binder de fire faner sammen (sb4.4's app.js, T28 5. dec. 2026)

   T28b samme aften: slutfejringen kommer, naar fane 1-4 er klaret (R30).
   T28c: fane 5 med highscoren Ram farven er slettet (Niels: faerdigheden
   er ikke det vaerd).

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-lys", "fane-spektrum", "fane-konj", "fane-chrom"];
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
        sims["fane-lys"] = new M({ fane: "lys", sim: new NK.SimLys(), opgaver: D.LYS_OPG, gem: "nk-sb5.1-lys28", fri: null, fejr: true,
            naeste: { id: "fane-spektrum", navn: "fane 2" }, beskriv: "En lommelygte sender hvidt lys gennem et prisme eller et glas med en farvet opløsning hen til et øje, en skala med det synlige lys og farvecirklen med bølgelængderne" });
        sims["fane-spektrum"] = new M({ fane: "spektrum", sim: new NK.SimSpektrum(), opgaver: D.SPEKTRUM_OPG, gem: "nk-sb5.1-spektrum28", fejr: true,
            fri: { pause: "Træk toppen i spektret, og se opløsningens farve skifte.", alle: "Du har løst opgaverne på fanen. Træk toppen i spektret, og se opløsningens farve skifte." },
            naeste: { id: "fane-konj", navn: "fane 3" }, beskriv: "Et absorptionsspektrum med absorbansen som funktion af bølgelængden, et spektrofotometer med en kuvette og farvecirklen" });
        sims["fane-konj"] = new M({ fane: "konj", sim: new NK.SimMol("konj"), opgaver: D.KONJ_OPG, gem: "nk-sb5.1-konj28", fejr: true,
            fri: { pause: "Gør kæden længere eller kortere, og se farven skifte.", alle: "Du har løst opgaverne på fanen. Gør kæden længere eller kortere, og se farven skifte." },
            naeste: { id: "fane-chrom", navn: "fane 4" }, beskriv: "En kæde af carbonatomer med konjugerede dobbeltbindinger, en bjælke med den bølgelængde, kæden absorberer mest, og et bægerglas med stoffets farve" });
        sims["fane-chrom"] = new M({ fane: "chrom", sim: new NK.SimMol("chrom"), opgaver: D.CHROM_OPG, gem: "nk-sb5.1-chrom28", fri: null, fejr: true,
            beskriv: "Et farvestofs strukturformel, hvor de chromofore grupper kan findes, en bjælke med den bølgelængde, stoffet absorberer mest, og et bægerglas med stoffets farve" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-4 er klaret (T28b) */
        M.slut({ navn: "Absorptionsspektre",
            punkter: ["Forklare en opløsnings farve med farvecirklen",
                      "Aflæse λₘₐₓ på et absorptionsspektrum",
                      "Finde konjugerede dobbeltbindinger og se, hvordan farven skifter med længden",
                      "Finde de chromofore grupper og hjælpegrupperne i et farvestof"],
            tekst: "Vil du prøve mere, kan du løse ekstraopgaven på fane 2 og udfordringerne på fane 4." });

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

        /* Man kan linke direkte til en fane med  index.html#konjugering  (de gamle adresser virker stadig:
           #farve og #spektrum var den gamle fane med spektret og gaar nu til fane 2) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { lys: "fane-lys", lyset: "fane-lys", farvecirkel: "fane-lys", farvecirklen: "fane-lys", quiz: "fane-lys", "1": "fane-lys",
                     farve: "fane-spektrum", farven: "fane-spektrum", spektrum: "fane-spektrum", spektret: "fane-spektrum", "2": "fane-spektrum",
                     konjugering: "fane-konj", konjugeringen: "fane-konj", tomat: "fane-konj", lycopen: "fane-konj", "3": "fane-konj",
                     chromofor: "fane-chrom", chromoforen: "fane-chrom", "4": "fane-chrom" };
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
