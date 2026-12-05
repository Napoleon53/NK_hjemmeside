/* =====================================================================
   app.js - binder de fire faner sammen (sc6.2's app.js, T18 2. dec. 2026)

   Runde T28c (5. dec. 2026): fane 4 er highscoren Titrer paa tid paa sin
   egen fane (R26), og slutfejringen kommer, naar fane 1-3 er klaret (R30).

   Faneskift, teorien, tastaturgenveje, valget af indikator og
   tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-tit", "fane-ber", "fane-fejl", "fane-spil"];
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

    /* ----- Indikatoren (18. okt. 2026): dichlorfluorescein eller kaliumchromat ---------
       Valget huskes i browseren. ?indikator=chromat eller ?indikator=dcf vaelger uden at
       huske. Et skift begynder opgaven forfra, saa kolberne faar den nye indikator. */
    var IND_NOEGLE = "nk-sc6.3-indikator";
    function startIndikator() {
        var m = /[?&]indikator=(dcf|chromat)\b/.exec(window.location.search);
        if (m) { NK.indikator = m[1]; return; }
        var v = null;
        try { v = window.localStorage.getItem(IND_NOEGLE); } catch (e) { /* privat vindue */ }
        NK.indikator = v === "chromat" ? "chromat" : "dcf";
    }
    function visIndikator() {
        var k = document.querySelectorAll(".indknap"), i;
        for (i = 0; i < k.length; i++) k[i].setAttribute("aria-pressed", k[i].getAttribute("data-ind") === NK.indikator ? "true" : "false");
        var t = document.querySelectorAll("#teori [data-ind]");
        for (i = 0; i < t.length; i++) t[i].hidden = t[i].getAttribute("data-ind") !== NK.indikator;
    }
    function saetIndikator(ind) {
        if (ind !== "dcf" && ind !== "chromat") return;
        var skift = ind !== NK.indikator;
        NK.indikator = ind;
        try { window.localStorage.setItem(IND_NOEGLE, ind); } catch (e) { /* privat vindue */ }
        visIndikator();
        if (!skift) return;
        Object.keys(sims).forEach(function (id) {
            var m = sims[id];
            if (m.erFri()) { m.sim.friStart(); m.visAlt(); }
            else if (!m.iSpil()) m.aabn(m.nr);
        });
    }
    NK.saetIndikator = saetIndikator;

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
        if (e.key === "i" || e.key === "I") { saetIndikator(NK.indikator === "dcf" ? "chromat" : "dcf"); return; }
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
        startIndikator();
        visIndikator();
        sims["fane-tit"] = new M({ fane: "tit", sim: new NK.SimTit(), opgaver: D.TIT_OPG, gem: "nk-sc6.3-tit3", fri: D.TIT_FRI,
            naeste: { id: "fane-ber", navn: "fane 2" }, beskriv: "En burette over en stor konisk kolbe med Cl⁻ og indikator tegnet i væsken, og et ark med reaktionen" });
        sims["fane-ber"] = new M({ fane: "ber", sim: new NK.SimBer(), opgaver: D.BER, gem: "nk-sc6.3-ber3", bord: D.BORD,
            naeste: { id: "fane-fejl", navn: "fane 3" }, beskriv: "En prøve, en burette og en titreret kolbe, og et ark med beregningen i fire trin" });
        sims["fane-fejl"] = new M({ fane: "fejl", sim: new NK.SimFejl(), opgaver: D.FEJL, gem: "nk-sc6.3-fejl3",
            naeste: { id: "fane-spil", navn: "Highscore" }, beskriv: "To titreringer ved siden af hinanden, kolbe A og kolbe B, og en tabel med forbruget" });
        sims["fane-spil"] = new M({ fane: "spil", sim: new NK.SimFejl(), opgaver: D.SPIL_OPG, gem: "nk-sc6.3-spil", fri: null, spilfane: true,
            beskriv: "Spillet Titrer på tid: en burette over en kolbe, hvor eleven titrerer til omslaget og klikker på kolben" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-3 er klaret (R30, T28c) */
        M.slut({ navn: "Mohrtitrering",
            punkter: ["Titrere en prøve med sølv(I)nitrat til omslaget",
                      "Aflæse forbruget på buretten",
                      "Beregne indholdet af chlorid i en prøve med bogens fire trin",
                      "Afgøre, hvilke fejl der ændrer forbruget"],
            tekst: "Prøv highscoren Titrer på tid, eller løs flere prøver fra bordet på fane 2.",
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
        var ik = document.querySelectorAll(".indknap");
        for (i = 0; i < ik.length; i++) ik[i].addEventListener("click", function (e) { saetIndikator(e.currentTarget.getAttribute("data-ind")); });

        document.addEventListener("keydown", tastatur);

        /* Man kan linke direkte til en fane med  index.html#beregning  (de gamle adresser virker stadig) */
        var GAMLE = { titrering: "tit", beregning: "ber", fejlkilder: "fejl", kolber: "fejl", forbrug: "fejl", highscore: "spil" };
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
