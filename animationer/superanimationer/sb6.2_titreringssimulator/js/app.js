/* =====================================================================
   app.js - binder de tre faner sammen (sb5.3's app.js, runde T30 5. dec. 2026)

   Generation 3 (REGELSAET R1-R31) efter B6.6: Fane 1 Titrerkurven,
   fane 2 Ukendt syre og fane 3 Indikatoren. Ingen highscore (mohrtitrering
   har allerede Titrer på tid). Slutfejringen kommer, naar fane 1-3 er
   klaret (R30).

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-kurve", "fane-ukendt", "fane-ind"];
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
        if (/^[1-3]$/.test(e.key)) { visFane(faner[parseInt(e.key, 10) - 1]); return; }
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
        sims["fane-kurve"] = new M({ fane: "kurve", sim: new NK.SimKurve(), opgaver: D.KURVE_OPG, gem: "nk-sb6.2-kurve30", fejr: true,
            fri: { pause: "Klik på hanen, og tilsæt 2,5 mL natriumhydroxid ad gangen.", alle: "Du har løst opgaverne på fanen. Klik på hanen, og titrer selv." },
            naeste: { id: "fane-ukendt", navn: "fane 2" }, beskriv: "En burette med 0,100 M natriumhydroxid over et bægerglas med 25,0 mL 0,100 M ethansyre, et pH-meter og en lup. Til højre titrerkurven" });
        sims["fane-ukendt"] = new M({ fane: "ukendt", sim: new NK.SimUkendt(), opgaver: D.UKENDT_OPG, gem: "nk-sb6.2-ukendt30", fri: null, fejr: true,
            naeste: { id: "fane-ind", navn: "fane 3" }, beskriv: "En burette med natriumhydroxid over 25,0 mL af en ukendt syre. I midten titrerkurven og til højre et ark med beregningen" });
        sims["fane-ind"] = new M({ fane: "ind", sim: new NK.SimInd(), opgaver: D.IND_OPG, gem: "nk-sb6.2-ind30", fri: null, fejr: true,
            beskriv: "En burette over et bægerglas, dråbeflasker med indikator og titrerkurven med indikatorernes omslagsområder" });
        NK.sims = sims;

        /* Slutfejringen, naar fane 1-3 er klaret (R30) */
        M.slut({ navn: "Titrering af en svag syre",
            punkter: ["Beskrive titrerkurvens fire områder for en svag syre",
                      "Aflæse ækvivalenspunktet og beregne syrens koncentration",
                      "Aflæse syrens pKₛ i halvækvivalenspunktet",
                      "Vælge en indikator, hvis omslagsområde ligger i springet"],
            tekst: "Vil du prøve mere, kan du løse udfordringen på fane 3 eller titrere selv i Fri leg på fane 1." });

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

        /* Direkte link til en fane. De gamle adresser virker stadig (R19) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { lab: "fane-kurve", kurve: "fane-kurve", titrerkurven: "fane-kurve", "1": "fane-kurve",
                     ukendt: "fane-ukendt", "2": "fane-ukendt",
                     fordeling: "fane-ind", indikator: "fane-ind", indikatoren: "fane-ind", "3": "fane-ind" };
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
