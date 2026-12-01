/* =====================================================================
   faelles/skala.js - scenen skalerer som en helhed, 1. dec. 2026

   Niels om sc5.6: "Desuden er animationen ret sårbar overfor scrolling."
   Zoomer man ind (Ctrl og scroll), eller er vinduet lille, er der faa
   CSS-punkter at lægge ud i, og kort, tavle og apparater ligger oven i
   hinanden. Her lægges siden altid ud i mindst MIN_B x MIN_H punkter og
   skaleres saa ned, til den passer. Intet overlapper, og siden kan ikke
   scrolles. Under TELEFON (en smal telefon) er alt som foer.

   Brug: <script src="../faelles/skala.js"></script> i <head>.
   window.NK_SKALA er skalaen (1 = ingen). Maal fra getBoundingClientRect
   og musens clientX/Y er i skaermens punkter og deles med NK_SKALA, foer
   de bruges i lærredet eller i style.left (se NK.Laerred i sc5.6's
   kerne.js). clientWidth og offsetHeight er allerede uskalerede.
   ===================================================================== */
(function () {
    "use strict";
    /* En animation, der er bygget til en hoejere scene, skriver data-h="720" paa script-maerket */
    var egen = document.currentScript, MIN_B = 1100, MIN_H = (egen && parseInt(egen.getAttribute("data-h"), 10)) || 640, TELEFON = 700;
    window.NK_SKALA = 1;

    function saet() {
        var b = document.body, W = window.innerWidth, H = window.innerHeight;
        if (!b || !W || !H) return;
        var z = W < TELEFON ? 1 : Math.min(1, W / MIN_B, H / MIN_H);
        window.NK_SKALA = z;
        document.documentElement.style.overflow = W < TELEFON ? "" : "hidden";
        if (z >= 0.999) {
            b.style.transform = b.style.transformOrigin = b.style.width = b.style.height = "";
            return;
        }
        b.style.transformOrigin = "0 0";
        b.style.transform = "scale(" + z + ")";
        b.style.width = W / z + "px";
        b.style.height = H / z + "px";
    }

    window.addEventListener("resize", saet);
    if (document.body) saet();
    else document.addEventListener("DOMContentLoaded", saet);
}());
