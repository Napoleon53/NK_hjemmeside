/* =====================================================================
   app3.js - binder de tre faner sammen (gen 3 af organisk_syntese, 19. dec. 2026; moensteret er estersyntese)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Fane 1 og 2 er
   hver en Opgavemotor med sin egen scene. Fane 3 Fabrikken er et taktisk spil i en iframe (fabrik.html), som
   foerst hentes, naar fanen vises. Den er en legeanimation med fri start og taeller ikke med i slutfejringen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-ordre", "fane-kort", "fane-fabrik"];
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
        if (id === "fane-fabrik") {
            var r = NK.el("fabrik-ramme");
            if (r && !r.getAttribute("src")) r.setAttribute("src", "fabrik.html?indlejret&v=g3d");
        }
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
        sims["fane-ordre"] = new M({ fane: "ordre", sim: new NK.SimOrdre(), opgaver: D.ORDRE_OPG, gem: "nk-orgsyn3-ordre", fri: null,
            naeste: { id: "fane-kort", navn: "fane 2" }, beskriv: "Et laboratoriebord med flasker, en rundkolbe i en varmekappe med en svaler og et ark med kundens ordre og en tavle, der viser reaktionen" });
        sims["fane-kort"] = new M({ fane: "kort", sim: new NK.SimKort(), opgaver: D.KORT_OPG, gem: "nk-orgsyn3-kort", fri: null,
            naeste: { id: "fane-fabrik", navn: "Fabrikken" }, beskriv: "Et laboratoriebord med flasker og en rundkolbe og bogens syntesekort med stofklasserne og pilene mellem dem" });
        /* Slutfejringen, naar fane 1 og 2 er klaret (R30). Fabrikken er fri leg og taeller ikke med */
        M.slut({ navn: "Organisk syntese",
            punkter: ["Finde en esters alkohol og carboxylsyre ud fra navnet og lave den med svovlsyre som katalysator",
                      "Forklare, hvorfor kun de mindste estere er nævneværdigt opløselige i vand",
                      "Lave en carboxylsyre eller en keton ved at oxidere en alkohol",
                      "Planlægge en syntese i flere trin baglæns på syntesekortet"],
            tekst: "Prøv nu at planlægge en uge i Fabrikken.",
            knap: { id: "fane-fabrik", navn: "Fabrikken" } });
        /* Nulstil alt begynder ogsaa Fabrikken forfra, hvad enten den er hentet eller ej */
        var nulstilOpgaver = M.nulstilAlt;
        M.nulstilAlt = function () {
            var r = NK.el("fabrik-ramme"), spil = null;
            try { spil = r && r.contentWindow && r.contentWindow.NK && r.contentWindow.NK.sim; } catch (x) { spil = null; }
            if (spil) spil.forfra();
            else { try { window.localStorage.removeItem("nk-orgsyn3-fabrik"); } catch (x2) { /* privat vindue */ } }
            nulstilOpgaver();
        };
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
        var HASH = { ordre: "fane-ordre", reaktoren: "fane-ordre", "1": "fane-ordre",
                     kort: "fane-kort", syntese: "fane-kort", syntesekortet: "fane-kort", "2": "fane-kort",
                     fabrik: "fane-fabrik", fabrikken: "fane-fabrik", fb: "fane-fabrik", "3": "fane-fabrik" };
        visFane(HASH[oenske] || faner[0]);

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
