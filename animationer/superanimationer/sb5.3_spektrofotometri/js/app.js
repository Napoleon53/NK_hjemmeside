/* =====================================================================
   app.js - binder de fire faner sammen (sb5.1's app.js, runde T29 5. dec. 2026)

   Generation 3 (REGELSAET R1-R31): Fane 1 Standardrækken, fane 2
   Standardopløsningerne, fane 3 Ligningen og fane 4 Nitrit. Ingen
   highscore (som sb5.1 T28c). Slutfejringen kommer, naar fane 1-4 er
   klaret (R30).

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-raekke", "fane-fortynd", "fane-ligning", "fane-nitrit"];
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
        sims["fane-raekke"] = new M({ fane: "raekke", sim: new NK.SimLab("raekke"), opgaver: D.RAEKKE_OPG, gem: "nk-sb5.3-raekke29", fejr: true,
            fri: { pause: "Klik på en kuvette, og mål absorbansen.", alle: "Du har løst opgaverne på fanen. Klik på en kuvette, og mål absorbansen." },
            naeste: { id: "fane-fortynd", navn: "fane 2" }, beskriv: "Et spektrofotometer og et stativ med blindprøven, fem standardopløsninger af E129 og en sodavand. Til højre standardkurven med absorbansen som funktion af koncentrationen" });
        sims["fane-fortynd"] = new M({ fane: "fortynd", sim: new NK.SimFortynd(), opgaver: D.FORTYND_OPG, gem: "nk-sb5.3-fortynd29", fri: null, fejr: true,
            naeste: { id: "fane-ligning", navn: "fane 3" }, beskriv: "En flaske med stamopløsning af E129, en pipette, en målekolbe og en sprøjteflaske med vand. Til højre et ark med fortyndingsformlen" });
        sims["fane-ligning"] = new M({ fane: "ligning", sim: new NK.SimLigning(), opgaver: D.LIGNING_OPG, gem: "nk-sb5.3-ligning29", fri: null, fejr: true,
            naeste: { id: "fane-nitrit", navn: "fane 4" }, beskriv: "Standardkurven for E129 med knappen Lineær regression. Til højre et ark med standardkurvens ligning og beregningerne" });
        sims["fane-nitrit"] = new M({ fane: "nitrit", sim: new NK.SimLab("nitrit"), opgaver: D.NITRIT_OPG, gem: "nk-sb5.3-nitrit29", fri: null, fejr: true,
            beskriv: "Et spektrofotometer, et stativ med kuvetter og to dråbeflasker med reagenser. Til højre standardkurven for nitrit eller et ark med beregningerne" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-4 er klaret (R30) */
        M.slut({ navn: "Spektrofotometri",
            punkter: ["Måle standardopløsninger og lave en standardkurve",
                      "Beregne koncentrationen i en standardopløsning med fortyndingsformlen",
                      "Finde standardkurvens ligning og beregne koncentrationen i en prøve",
                      "Måle et farveløst stof som nitrit med to reagenser"],
            tekst: "Vil du prøve mere, kan du løse ekstraopgaven på fane 3 og udfordringerne på fane 4." });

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

        /* Man kan linke direkte til en fane med  index.html#nitrit  (de gamle adresser virker stadig:
           #sodavand er fane 1, #nitrit fane 4, og #farvestoffer og #groen åbner udfordringen med den grønne sodavand) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { sodavand: "fane-raekke", standardkurven: "fane-raekke", standardraekken: "fane-raekke", let: "fane-raekke", quiz: "fane-raekke", "1": "fane-raekke",
                     fortynding: "fane-fortynd", standarder: "fane-fortynd", standardopløsninger: "fane-fortynd", standardoploesninger: "fane-fortynd", "2": "fane-fortynd",
                     ligningen: "fane-ligning", beregning: "fane-ligning", ekstinktion: "fane-ligning", "3": "fane-ligning",
                     nitrit: "fane-nitrit", middel: "fane-nitrit", farvestoffer: "fane-nitrit", groen: "fane-nitrit", "grøn": "fane-nitrit", svaer: "fane-nitrit", "svær": "fane-nitrit", "4": "fane-nitrit" };
        visFane(HASH[oenske] && sims[HASH[oenske]] ? HASH[oenske] : faner[0]);
        /* Bogens tema T7.5 linker med #groen direkte til udfordringen med den grønne sodavand,
           selv om den ellers er låst, til nitritopgaverne er løst (5. dec. 2026) */
        if (/^(groen|grøn|farvestoffer)$/.test(oenske)) {
            var mN = sims["fane-nitrit"], iG = D.NITRIT_OPG.map(function (o) { return o.id; }).indexOf("groen");
            if (iG >= 0) window.setTimeout(function () { mN.aabn(iG); }, 0);   /* efter motorens egen start() */
        }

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
