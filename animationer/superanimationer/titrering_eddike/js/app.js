/* =====================================================================
   app.js - binder de fire faner sammen (gen 3, 19. dec. 2026; som
   mohrtitreringens app.js)

   Faneskift, teorien, datatabellen til Excel, tastaturgenveje og
   tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor (../faelles/opgavemotor.js) med sin egen scene. Fane 4 er
   highscoren Titrer paa tid (R26), og slutfejringen kommer, naar fane 1-3
   er klaret (R30). Fane 2 har Trin for trin og Regn selv (R33).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-tit", "fane-ber", "fane-kolber", "fane-spil"];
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
        var m = sims[id];
        if (m) {
            /* Fane 2 henter elevens egen maaling fra fane 1, naar den vises */
            if (m.sim.vist) m.sim.vist();
            m.tilpas();
            m.layout();
            m.fokus();
        }
    }
    NK.visFane = visFane;

    /* ----- Overlays ---------------------------------------------------- */
    function lukAlle() {
        var aabne = document.querySelectorAll(".overlay.vis");
        for (var i = 0; i < aabne.length; i++) aabne[i].classList.remove("vis");
        var m = sims[aktivFane];
        if (m && m.fokus) m.fokus();
    }
    function aabnTeori() {
        lukAlle();
        NK.el("teori").classList.add("vis");
    }

    /* ----- Datatabellen til Excel (gen 2) ------------------------------ */
    var tabelPunkter = [];
    function tabelRaekker() {
        var trin = parseFloat(NK.el("tabel-trin").value) || 0.5;
        return NK.Graf.tabel(tabelPunkter, trin);
    }
    function fyldTabel() {
        var r = tabelRaekker(), tb = NK.el("tabel-krop");
        if (r.length < 2) { tb.innerHTML = '<tr><td colspan="2" class="tom">Der er ingen målinger endnu. Åbn hanen.</td></tr>'; return; }
        tb.innerHTML = r.map(function (x) { return "<tr><td>" + NK.tal2(x[0]) + "</td><td>" + NK.tal2(x[1]) + "</td></tr>"; }).join("");
    }
    NK.aabnTabel = function (punkter) {
        tabelPunkter = punkter || [];
        lukAlle();
        fyldTabel();
        NK.el("tabel").classList.add("vis");
    };
    function kopierTabel() {
        var linjer = ["Tilsat NaOH (mL)\tpH"], knap = NK.el("tabel-kopier");
        tabelRaekker().forEach(function (x) { linjer.push(NK.tal2(x[0]) + "\t" + NK.tal2(x[1])); });
        var tekst = linjer.join("\n");
        function faerdig() { knap.textContent = "Kopieret ✓"; setTimeout(function () { knap.textContent = "Kopiér tabellen"; }, 2000); }
        function reserve() {
            var ta = document.createElement("textarea");
            ta.value = tekst;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); faerdig(); } catch (e) { /* intet */ }
            document.body.removeChild(ta);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tekst).then(faerdig, reserve);
        else reserve();
    }

    /* ----- Tegneloekken ------------------------------------------------- */
    function loekke(tidsstempel) {
        /* Naeste billede bestilles foerst, saa en fejl i én fane ikke stopper tegningen paa alle */
        window.requestAnimationFrame(loekke);
        var dt = (tidsstempel - sidsteTid) / 1000;
        sidsteTid = tidsstempel;
        if (!isFinite(dt) || dt < 0) dt = 0;
        if (dt > 0.1) dt = 0.1;
        var m = sims[aktivFane];
        if (m) {
            m.tilpas();
            m.opdater(dt * NK.tid.skala);
            m.tegn();
        }
    }

    /* ----- Tastatur ------------------------------------------------------ */
    function tastatur(e) {
        var m = sims[aktivFane];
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
        /* Hanen i fri leg og highscoren: mellemrum, D og pilene (gen 2) */
        if (m && m.sim.tast && m.sim.tast(e)) { e.preventDefault(); return; }
        if (e.key === "r" || e.key === "R") { if (m) m.nulstil(); return; }
        if ((e.key === "Enter" || e.key === " ") && m && m.enter) {
            if (e.target && e.target.tagName === "BUTTON") return;
            e.preventDefault();
            m.enter();
            return;
        }
        if (e.key.length === 1 && m) m.fokus();
    }

    /* ----- Opstart --------------------------------------------------------- */
    function start() {
        NK.Sprites.start();
        var M = NK.Opgavemotor, D = NK.Data;
        sims["fane-tit"] = new M({ fane: "tit", sim: new NK.SimTit(), opgaver: D.TIT_OPG, gem: "nk-titrering-eddike-tit", fri: D.TIT_FRI,
            naeste: { id: "fane-ber", navn: "fane 2" }, beskriv: "En burette med natriumhydroxid over en kolbe med eddike på en magnetomrører, en lup med eddikesyren i kolben og et ark med reaktionen" });
        sims["fane-ber"] = new M({ fane: "ber", sim: new NK.SimBer(), opgaver: D.BER, gem: "nk-titrering-eddike-ber", regnSelv: { gem: "nk-titrering-eddike-maade", paaTavlen: true },
            naeste: { id: "fane-kolber", navn: "fane 3" }, beskriv: "En titreret kolbe med eddike og en tavle med beregningen af masseprocenten i fire trin" });
        sims["fane-kolber"] = new M({ fane: "kolber", sim: new NK.SimKolber(), opgaver: D.KOLBER, gem: "nk-titrering-eddike-kolber",
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "To titreringer ved siden af hinanden, kolbe A og kolbe B, og en tabel med forbruget og masseprocenten" });
        sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimSpil(), opgaver: D.SPIL_OPG, gem: "nk-titrering-eddike-spil", fri: null, spilfane: true,
            beskriv: "Spillet Titrer på tid: en burette med skyder ved hanen over en kolbe med eddike" });
        NK.sims = sims;

        /* Slutfejringen, naar fane 1-3 er klaret (R30) */
        M.slut({ navn: "Titrering af eddike",
            punkter: ["Forklare, hvad phenolphthalein viser, og hvad der gælder ved ækvivalenspunktet",
                      "Aflæse forbruget på buretten og læse en titrerkurve",
                      "Beregne masseprocenten af eddikesyre i fire trin ud fra forbruget",
                      "Vurdere, hvordan en fejl ved titreringen påvirker resultatet"],
            tekst: "Prøv highscoren Titrer på tid, eller titrer selv en ny eddike i fri leg på fane 1.",
            knap: { id: "fane-spil", navn: "Highscore" } });

        var knapper = document.querySelectorAll(".faneknap"), i;
        function bindFane(knap) { knap.addEventListener("click", function () { visFane(knap.getAttribute("data-fane")); }); }
        for (i = 0; i < knapper.length; i++) bindFane(knapper[i]);
        var lukKnapper = document.querySelectorAll("[data-luk]");
        for (i = 0; i < lukKnapper.length; i++) lukKnapper[i].addEventListener("click", lukAlle);
        var overlays = document.querySelectorAll(".overlay");
        function bindBaggrund(o) { o.addEventListener("click", function (e) { if (e.target === o) lukAlle(); }); }
        for (i = 0; i < overlays.length; i++) bindBaggrund(overlays[i]);
        NK.el("hjaelpknap").addEventListener("click", function () { lukAlle(); NK.Rundvisning.start(aktivFane); });
        NK.el("teoriknap").addEventListener("click", aabnTeori);
        NK.el("tabel-trin").addEventListener("change", fyldTabel);
        NK.el("tabel-kopier").addEventListener("click", kopierTabel);
        document.addEventListener("keydown", tastatur);

        /* Direkte links: index.html#beregning (de gamle adresser fra gen 2 virker stadig) */
        var GAMLE = { titrering: "tit", beregning: "ber", kolber: "kolber", forbrug: "kolber", highscore: "spil" };
        var oenske = (window.location.hash || "").replace(/^#/, "").toLowerCase();
        oenske = GAMLE[oenske] || oenske;
        visFane(sims["fane-" + oenske] ? "fane-" + oenske : faner[0]);

        window.requestAnimationFrame(function (ts) {
            sidsteTid = ts;
            window.requestAnimationFrame(loekke);
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
}());
