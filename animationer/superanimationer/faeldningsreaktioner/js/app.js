/* =====================================================================
   app.js - binder niveauerne sammen

   Faneskift (de tre niveauer), tastaturgenveje, teorien og tegneloekken.
   Kun det aktive niveaus baegerglas opdateres og tegnes.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var niveauer = {};
    var raekke = ["tabel", "vaelg", "skriv"];
    var aktivId = "tabel";
    var laerred = null;
    var sidsteTid = 0;

    function visNiveau(id) {
        if (!niveauer[id]) return;
        aktivId = id;
        var knapper = document.querySelectorAll(".faneknap");
        for (var i = 0; i < knapper.length; i++) {
            var valgt = knapper[i].getAttribute("data-niveau") === id;
            knapper[i].classList.toggle("aktiv", valgt);
            knapper[i].setAttribute("aria-selected", valgt ? "true" : "false");
        }
        document.body.setAttribute("data-niveau", id);
        NK.Rundvisning.luk();
        NK.Niveau.aktiver(niveauer[id]);
    }

    function aabn(id) { NK.el(id).classList.add("vis"); }
    function lukOverlay() {
        var aabne = document.querySelectorAll(".overlay.vis");
        for (var i = 0; i < aabne.length; i++) aabne[i].classList.remove("vis");
    }

    function loekke(tidsstempel) {
        var dt = (tidsstempel - sidsteTid) / 1000;
        sidsteTid = tidsstempel;
        if (!isFinite(dt) || dt < 0) dt = 0;
        if (dt > 0.1) dt = 0.1;
        laerred.tilpas();
        var b = niveauer[aktivId].baeger;
        /* Mens opslaget daekker scenen, staar glassene stille, saa
           eleven ser glassene blive haeldt sammen bagefter. */
        if (!NK.Opslag.aaben()) b.opdater(dt, laerred.b, laerred.h);
        b.tegn(laerred);
        window.requestAnimationFrame(loekke);
    }

    function tastatur(e) {
        if (e.key === "Escape") {
            if (NK.Opslag.aaben()) { NK.Opslag.luk(NK.Opslag.lukker()); return; }
            lukOverlay();
            NK.Rundvisning.luk();
            return;
        }
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (NK.Opslag.aaben()) return;
        if (e.key >= "1" && e.key <= "3") { visNiveau(raekke[parseInt(e.key, 10) - 1]); return; }
        if (e.key === "?" || e.key === "h" || e.key === "H") {
            if (NK.Rundvisning.aktiv()) NK.Rundvisning.luk();
            else { lukOverlay(); NK.Rundvisning.start(aktivId); }
            return;
        }
        if (NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis") || NK.Opslag.aaben()) return;
        if (e.key === "r" || e.key === "R") niveauer[aktivId].nyOpgave();
    }

    function start() {
        NK.Niveau.init();
        laerred = new NK.Laerred(NK.el("laerred"));
        raekke.forEach(function (id) { niveauer[id] = new NK.Niveau(NK.NIVEAUER[id]); });
        NK.niveauer = niveauer;        /* saa de kan pilles ved fra konsollen og selvtesten */
        NK.visNiveau = visNiveau;

        var knapper = document.querySelectorAll(".faneknap");
        for (var i = 0; i < knapper.length; i++) {
            (function (k) {
                k.addEventListener("click", function () { visNiveau(k.getAttribute("data-niveau")); });
            }(knapper[i]));
        }

        NK.el("hjaelpknap").addEventListener("click", function () { lukOverlay(); NK.Rundvisning.start(aktivId); });
        NK.el("teoriknap").addEventListener("click", function () { aabn("teori"); });
        NK.el("teori-luk").addEventListener("click", lukOverlay);
        NK.el("teori").addEventListener("click", function (e) { if (e.target === NK.el("teori")) lukOverlay(); });
        document.addEventListener("keydown", tastatur);

        /* Et klik paa blandingen roerer rundt (paaskeaegget). */
        var cv = NK.el("laerred");
        function punkt(e) {
            var r = cv.getBoundingClientRect(), z = window.NK_SKALA || 1;
            return { x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z };
        }
        cv.addEventListener("click", function (e) {
            var p = punkt(e);
            niveauer[aktivId].baeger.klik(p.x, p.y);
        });
        cv.addEventListener("pointermove", function (e) {
            var p = punkt(e);
            var over = niveauer[aktivId].baeger.kanRoeres(p.x, p.y);
            cv.style.cursor = over ? "pointer" : "default";
        });

        /* Direkte link til en fane: index.html#reaktionsskema (eller #skriv).
           De gamle navne #let, #middel og #svaer virker stadig. */
        var oenske = (window.location.hash || "").replace(/^#/, "").toLowerCase();
        oenske = {
            "introduktion": "tabel", "ionskema": "vaelg", "ionskemaet": "vaelg",
            "reaktionsskema": "skriv", "reaktionsskemaet": "skriv",
            "let": "tabel", "middel": "vaelg", "svaer": "skriv", "svær": "skriv"
        }[oenske] || oenske;
        visNiveau(niveauer[oenske] ? oenske : "tabel");

        window.requestAnimationFrame(function (ts) {
            sidsteTid = ts;
            window.requestAnimationFrame(loekke);
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
}());
