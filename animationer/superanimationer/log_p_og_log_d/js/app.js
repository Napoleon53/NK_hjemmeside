/* =====================================================================
   app.js - binder de fire faner sammen (sb5.3's app.js, runde T31 6. dec. 2026)

   Generation 3 (REGELSAET R1-R31): Fane 1 Log P, fane 2 Log D, fane 3
   Kurven og fane 4 Beregn log D. Ingen highscore (der er ingen faerdighed,
   der er vaerd at oeve paa tid). Slutfejringen kommer, naar fane 1-4 er
   klaret (R30).

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-logp", "fane-logd", "fane-kurve", "fane-regn"];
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
        sims["fane-logp"] = new M({ fane: "logp", sim: new NK.SimLogP(), opgaver: D.LOGP_OPG, gem: "nk-sb8.4-logp31", fejr: true,
            fri: { pause: "Vælg et stof på log P-skalaen, og ryst skilletragten.", alle: "Du har løst opgaverne på fanen. Vælg et stof på log P-skalaen, og ryst skilletragten." },
            naeste: { id: "fane-logd", navn: "fane 2" }, beskriv: "En skilletragt i et stativ med octan-1-ol over vand og en lup ved grænsen mellem lagene. Til højre et ark med fordelingskonstanten og log P" });
        sims["fane-logd"] = new M({ fane: "logd", sim: new NK.SimLogD(), opgaver: D.LOGD_OPG, gem: "nk-sb8.4-logd31", fri: null, fejr: true,
            naeste: { id: "fane-kurve", navn: "fane 3" }, beskriv: "To skilletragte med den samme syre. Vandlaget har lav pH i tragt A og høj pH i tragt B. Til højre et skema med log P og log D for begge tragte" });
        sims["fane-kurve"] = new M({ fane: "kurve", sim: new NK.SimKurve(), opgaver: D.KURVE_OPG, gem: "nk-sb8.4-kurve31", fejr: true,
            fri: { pause: "Vælg et stof øverst på grafen, og træk pH-knappen.", alle: "Du har løst opgaverne på fanen. Vælg et stof øverst på grafen, og træk pH-knappen." },
            naeste: { id: "fane-regn", navn: "fane 4" }, beskriv: "En skilletragt med en lup og til højre en graf over log D som funktion af pH med en pH-knap under pH-aksen" });
        sims["fane-regn"] = new M({ fane: "regn", sim: new NK.SimRegn(), opgaver: D.REGN_OPG, gem: "nk-sb8.4-regn31", fri: null, fejr: true,
            beskriv: "Et kort med stoffets strukturformel, log P og pKₛ, tre kort med mavesækken, tyndtarmen og blodet og et ark med beregningen af log D" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 1-4 er klaret (R30) */
        M.slut({ navn: "Log P og log D",
            punkter: ["Beregne log P ud fra koncentrationerne i octan-1-ol og vand",
                      "Forklare forskellen på log P og log D",
                      "Aflæse en kurve over log D som funktion af pH",
                      "Beregne log D for en syre eller en base ved en bestemt pH"],
            tekst: "Vil du prøve mere, kan du løse udfordringen på fane 4 eller lege med kurverne på fane 3." });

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

        /* Man kan linke direkte til en fane med  index.html#kurve  (den gamle udgaves adresser virker
           stadig: #logp og #p er fane 1, #logd og #d fane 2, og #base og #syre fane 3 Kurven) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { logp: "fane-logp", "log-p": "fane-logp", p: "fane-logp", fordeling: "fane-logp", let: "fane-logp", "1": "fane-logp",
                     logd: "fane-logd", "log-d": "fane-logd", d: "fane-logd", tragte: "fane-logd", middel: "fane-logd", "2": "fane-logd",
                     kurve: "fane-kurve", kurven: "fane-kurve", base: "fane-kurve", syre: "fane-kurve", ph: "fane-kurve", "3": "fane-kurve",
                     regn: "fane-regn", beregn: "fane-regn", beregning: "fane-regn", svaer: "fane-regn", "svær": "fane-regn", "4": "fane-regn" };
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
