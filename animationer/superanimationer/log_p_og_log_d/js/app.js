/* =====================================================================
   app.js - binder de tre faner sammen (sb5.3's app.js, runde T31 6. dec. 2026)

   Generation 3 (REGELSAET R1-R32). Fra 18. dec. 2026 tre faner, og fra
   samme aften med tegnefanen foerst (Niels): fane 1 Tegn et lægemiddel
   (tavlen med overslaget, begynder i fri leg med valgfrie opgaver), fane 2
   Log P og fane 3 Log D og pH (de to skilletragte og kurven, to
   opstillinger via js/sim_skift.js). Ingen highscore (der er ingen
   faerdighed, der er vaerd at oeve paa tid). Slutfejringen kommer, naar
   fane 2 og 3 er klaret (R30); fane 1 taeller som klaret fra start, fordi
   alle dens opgaver er frivillige.

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-tegn", "fane-logp", "fane-logd"];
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
        sims["fane-tegn"] = new M({ fane: "tegn", sim: new NK.SimTegn(), opgaver: D.TEGN_OPG, gem: "nk-sb8.4-tegn33", fejr: true,
            fri: { pause: "Tegn et stof på tavlen, eller skriv et navn i feltet. Vil du prøve en opgave, så klik på en i rækken øverst.",
                   alle: "Tegn et stof på tavlen, eller skriv et navn i feltet. Vil du prøve en opgave, så klik på en i rækken øverst." },
            /* Ingen naeste: knappen efter en loest opgave hedder saa "Fri leg →" og gaar tilbage til tavlen i stedet for til fane 2 */
            beskriv: "En tavle, hvor et molekyle tegnes. I midten et overslag over log P ud fra molekylets grupper, og til højre en graf med den anslåede kurve over log D som funktion af pH" });
        sims["fane-logp"] = new M({ fane: "logp", sim: new NK.SimLogP(), opgaver: D.LOGP_OPG, gem: "nk-sb8.4-logp31", fejr: true,
            fri: { pause: "Vælg et stof på log P-skalaen, og ryst skilletragten.", alle: "Du har løst opgaverne på fanen. Vælg et stof på log P-skalaen, og ryst skilletragten." },
            naeste: { id: "fane-logd", navn: "fane 3" }, beskriv: "En skilletragt i et stativ med octan-1-ol over vand og en lup ved grænsen mellem lagene. Til højre et ark med fordelingskonstanten og log P" });
        sims["fane-logd"] = new M({ fane: "logd", opgaver: D.LOGD_OPG, gem: "nk-sb8.4-logd32", fejr: true,
            sim: new NK.SimSkift([{ navn: "tragte", sim: new NK.SimLogD(), antal: 2 }, { navn: "kurve", sim: new NK.SimKurve(), antal: 3 }], "kurve"),
            fri: { pause: "Vælg et stof på listen over grafen, og træk pH-knappen.", alle: "Du har løst opgaverne på fanen. Vælg et stof på listen over grafen, og træk pH-knappen." },
            beskriv: "To skilletragte med den samme syre ved lav og høj pH. Derefter en skilletragt med en lup og en graf over log D som funktion af pH med en pH-knap under pH-aksen" });
        NK.sims = sims;              /* saa modellerne kan pilles ved fra konsollen og selvtesten */

        /* Slutfejringen, naar fane 2 og 3 er klaret (R30); fane 1 er altid klaret */
        M.slut({ navn: "Log P og log D",
            punkter: ["Beregne log P ud fra koncentrationerne i octan-1-ol og vand",
                      "Forklare forskellen på log P og log D",
                      "Aflæse en kurve over log D som funktion af pH",
                      "Vurdere ud fra strukturformlen, om et stof er en syre eller en base, og om det er hydrofobt"],
            tekst: "Vil du prøve mere, kan du tegne dit eget lægemiddel på fane 1 og løse opgaverne der." });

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

        /* Man kan linke direkte til en fane med  index.html#logp  (de gamle adresser virker stadig:
           #kurve, #base og #syre er nu fane 3, og #regn og #beregn gaar til tegnefanen) */
        var oenske = "";
        try { oenske = decodeURIComponent((window.location.hash || "").replace(/^#/, "")).toLowerCase(); } catch (x) { oenske = ""; }
        var HASH = { logp: "fane-logp", "log-p": "fane-logp", p: "fane-logp", fordeling: "fane-logp", let: "fane-logp", "2": "fane-logp",
                     logd: "fane-logd", "log-d": "fane-logd", d: "fane-logd", tragte: "fane-logd", middel: "fane-logd", "3": "fane-logd",
                     kurve: "fane-logd", kurven: "fane-logd", base: "fane-logd", syre: "fane-logd", ph: "fane-logd",
                     tegn: "fane-tegn", tavle: "fane-tegn", overslag: "fane-tegn", "1": "fane-tegn",
                     regn: "fane-tegn", beregn: "fane-tegn", beregning: "fane-tegn", svaer: "fane-tegn", "svær": "fane-tegn", "4": "fane-tegn" };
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
