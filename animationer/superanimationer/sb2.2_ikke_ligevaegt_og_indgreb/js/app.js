/* =====================================================================
   app.js - binder de fire faner sammen (sc8.7's app.js, T26 3. dec. 2026)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-modvirk", "fane-blod", "fane-yk", "fane-regn"];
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
        if (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4") { visFane(faner[parseInt(e.key, 10) - 1]); return; }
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
        sims["fane-modvirk"] = new M({ fane: "modvirk", sim: new NK.SimSoejler("modvirk"), opgaver: D.MODVIRK_OPG, gem: "nk-sb2.2-modvirk3", fri: D.MODVIRK_FRI,
            naeste: { id: "fane-blod", navn: "fane 2" }, beskriv: "En lukket beholder med molekyler af CO, H₂O, CO₂ og H₂ i hver sin søjle, en gasflaske og en hane" });
        sims["fane-blod"] = new M({ fane: "blod", sim: new NK.SimSoejler("blod"), opgaver: D.BLOD_OPG, gem: "nk-sb2.2-blod3", fri: D.BLOD_FRI,
            naeste: { id: "fane-yk", navn: "fane 3" }, beskriv: "En blodåre med Hb, O₂ og HbO₂ i hver sin søjle mellem lungerne og en muskel" });
        if (NK.SimYK) sims["fane-yk"] = new M({ fane: "yk", sim: new NK.SimYK(), opgaver: D.YK_OPG, gem: "nk-sb2.2-yk3", fri: null,
            naeste: { id: "fane-regn", navn: "fane 4" }, beskriv: "En beholder med fire koncentrationer, reaktionsbrøken Y, K og en tallinje" });
        if (NK.SimRegn) sims["fane-regn"] = new M({ fane: "regn", sim: new NK.SimRegn(), opgaver: D.REGN_OPG, gem: "nk-sb2.2-regn3", fri: null,
            beskriv: "En beholder med koncentrationerne og et ark med udregningen af Y" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar alle faner er klaret (R30, T28c 5. dec. 2026) */
        M.slut({ navn: "Ikke-ligevægt og indgreb",
            punkter: ["Forudsige, hvilken vej en ligevægt forskydes efter et indgreb",
                      "Bruge Le Chateliers princip på dioxygen i blodet",
                      "Sammenligne reaktionsbrøken *Y* med ligevægtskonstanten *K*",
                      "Beregne *Y* og afgøre, hvilken vej reaktionen forløber"],
            tekst: "Vil du prøve mere, kan du vælge Fri leg på fane 1 og 2." });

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
        var HASH = { modvirk: "fane-modvirk", lechatelier: "fane-modvirk", "le-chatelier": "fane-modvirk",
                     blod: "fane-blod", blodet: "fane-blod", oxygen: "fane-blod", dioxygen: "fane-blod", haemoglobin: "fane-blod",
                     indgreb: "fane-yk", yk: "fane-yk", beholder: "fane-yk", gas: "fane-yk",
                     regn: "fane-regn", beregning: "fane-regn", y: "fane-regn" };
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
