/* =====================================================================
   kerne.js - smaa hjaelpere (samme navne som i superanimationerne)

   Alt bor i det globale objekt NK. Ingen moduler og ingen fetch:
   mappen skal ogsaa virke, naar index.html aabnes direkte (file://).
   ===================================================================== */
var NK = window.NK || {};
window.NK = NK;

(function () {
    "use strict";

    NK.tid = { skala: 1.0 };

    NK.el = function (id) { return document.getElementById(id); };

    NK.klamp = function (v, lav, hoej) { return v < lav ? lav : (v > hoej ? hoej : v); };

    NK.lerp = function (a, b, t) { return a + (b - a) * t; };

    /* S-kurve paa tallet 0-1: glidende start og stop */
    NK.blod = function (t) {
        t = NK.klamp(t, 0, 1);
        return t * t * (3 - 2 * t);
    };

    NK.bland = function (liste) {
        var a = liste.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    };
}());
