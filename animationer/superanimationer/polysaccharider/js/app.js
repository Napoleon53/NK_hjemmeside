/* =====================================================================
   app.js - binder de tre faner sammen (gen 3 af polysaccharider, 19. dec. 2026;
   moensteret er dnph_og_tollens)

   Faneskift, teorien, tastaturgenveje og tegneloekken. Kun den aktive fane opdateres og tegnes. Hver fane er en
   Opgavemotor med sin egen scene.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var sims = {};
    var faner = ["fane-kaede", "fane-gren", "fane-iod"];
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
        tegnTeori();
    }

    /* Et stykke amylose og et stykke cellulose, tegnet af samme model som fane 1 (gen 2) */
    function tegnTeori() {
        var c = NK.el("teori-kaeder"), E = NK.Enhed;
        if (!c) return;
        var dpr = window.devicePixelRatio || 1, W = 660, H = 210;
        c.width = W * dpr; c.height = H * dpr;
        var ctx = c.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);
        var s = 25, AF = NK.Data.AFSTAND;
        [["alfa", 168, "Amylose: α-1,4-glykosidbindinger"], ["beta", 498, "Cellulose: β-1,4-glykosidbindinger"]].forEach(function (k) {
            var form = k[0], x0 = k[1] - AF * s, y = 86, V = [], i;
            for (i = 0; i < 3; i++) {
                var vend = form === "beta" && i === 1 ? 1 : 0;
                V.push({ v: E.enhed(ctx, { X: x0 + i * AF * s, Y: y, s: s, vend: vend, form: form, sub: { 1: null, 4: null }, tekst: 1 }).v, vend: vend });
            }
            for (i = 1; i < 3; i++) {
                var a = V[i - 1].v[1], b = V[i].v[4], dir = E.retning1(form) * (V[i - 1].vend ? -1 : 1);
                E.bro(ctx, a, b, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + dir * 0.42 * s }, s, { gloed: true });
            }
            E.stump(ctx, V[0].v[4], -1, 1, s);
            E.stump(ctx, V[2].v[1], 1, form === "beta" ? -1 : 1, s);
            NK.tekst(ctx, k[2], k[1], 188, { font: "700 13px " + E.FONT, farve: "#1d2433", justering: "center", linje: "middle" });
        });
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
        sims["fane-kaede"] = new M({ fane: "kaede", sim: new NK.SimKaede(), opgaver: D.KAEDE_OPG, gem: "nk-poly3-kaede", fri: null, fejr: true,
            naeste: { id: "fane-gren", navn: "fane 2" }, beskriv: "Et ark med glucoseenheder som haworthformler, der bindes sammen til maltose, amylose og cellulose" });
        sims["fane-gren"] = new M({ fane: "gren", sim: new NK.SimGren(), opgaver: D.GREN_OPG, gem: "nk-poly3-gren", fri: null, fejr: true,
            naeste: { id: "fane-iod", navn: "fane 3" }, beskriv: "Et stykke amylopectin med en forgrening og et kapløb, hvor enzymer spalter glucose af amylose, amylopectin og glykogen" });
        sims["fane-iod"] = new M({ fane: "iod", sim: new NK.SimIod(), opgaver: D.IOD_OPG, gem: "nk-poly3-iod", fri: null, fejr: true,
            beskriv: "Kartoffel og vat i petriskåle med iodopløsning, reagensglas med spyt i et vandbad og lupper med molekylerne" });
        /* Slutfejringen, naar fane 1-3 er klaret (R30) */
        M.slut({ navn: "Polysaccharider",
            punkter: ["Forklare, hvordan to glucose bindes sammen ved en kondensation",
                      "Aflæse en glykosidbinding som α-1,4, α-1,6 eller β-1,4",
                      "Forklare forskellen på stivelse, glykogen og cellulose",
                      "Påvise stivelse med en iodopløsning"],
            tekst: "Bonusopgaven på fane 3 samler det hele." });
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
        var HASH = { kaede: "fane-kaede", k: "fane-kaede", "1": "fane-kaede",
                     gren: "fane-gren", g: "fane-gren", forgreninger: "fane-gren", "2": "fane-gren",
                     iod: "fane-iod", i: "fane-iod", spyt: "fane-iod", "3": "fane-iod",
                     bonus: "fane-iod", spil: "fane-iod", highscore: "fane-iod", "4": "fane-iod" };   /* fane 4 var highscoren indtil 27. dec. 2026 */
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
