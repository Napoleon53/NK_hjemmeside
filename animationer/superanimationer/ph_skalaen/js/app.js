/* =====================================================================
   app.js - binder de tre faner sammen (sc6.3's app.js, T19 3. dec. 2026)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-skala", "fane-lup", "fane-fortynd"];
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
        if (e.key === "1" || e.key === "2" || e.key === "3") { visFane(faner[parseInt(e.key, 10) - 1]); return; }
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
        NK.Sprites.start();
        sims["fane-skala"] = new M({ fane: "skala", sim: new NK.SimSkala(), opgaver: D.SKALA_OPG, gem: "nk-sc7.2-skala2", fri: D.SKALA_FRI,
            naeste: { id: "fane-lup", navn: "fane 2" }, beskriv: "pH-skalaen fra −1 til 15, syv stoffer på et bord og et pH-meter med elektrode" });
        sims["fane-lup"] = new M({ fane: "lup", sim: new NK.SimLup(), opgaver: D.LUP_OPG, gem: "nk-sc7.2-lup3", fri: D.LUP_FRI,
            naeste: { id: "fane-fortynd", navn: "fane 3" }, beskriv: "pH-skalaen med et mærke, et bægerglas med universalindikator og en lup med H₃O⁺ og OH⁻" });
        sims["fane-fortynd"] = new M({ fane: "fortynd", sim: new NK.SimFortynd(), opgaver: D.FORT_OPG, gem: "nk-sc7.2-fortynd2", fri: D.FORT_FRI,
            beskriv: "pH-skalaen med glas fortyndet saltsyre og natriumhydroxid under deres pH og en lup" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar alle faner er klaret (R30, T28c 5. dec. 2026) */
        M.slut({ navn: "pH-skalaen",
            punkter: ["Afgøre ud fra pH, om en opløsning er sur, neutral eller basisk",
                      "Forklare, at ét trin på pH-skalaen svarer til 10 gange så mange H₃O⁺",
                      "Forudsige pH, når en syre fortyndes 10 gange ad gangen",
                      "Forklare, hvorfor en fortyndet syre eller base nærmer sig pH 7"],
            tekst: "Vil du prøve mere, kan du vælge Fri leg på fanerne." });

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

        /* Man kan linke direkte til en fane med  index.html#beregning  (de gamle adresser virker stadig) */
        var GAMLE = { skalaen: "skala", luppen: "lup", fortyndingen: "fortynd" };
        var oenske = (window.location.hash || "").replace(/^#/, "").toLowerCase();
        oenske = GAMLE[oenske] || oenske;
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
