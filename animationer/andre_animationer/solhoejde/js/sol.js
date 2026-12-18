/* =====================================================================
   sol.js - fysikken: deklinationen gennem aaret og solhoejden ved middag

   Solhoejden ved middag (figuren fra Niels' slide, 18. dec. 2026):
       beta = 90° − L + delta
   L er breddegraden (nord er positiv) og delta deklinationen. Formlen
   gaelder, naar solen staar mod syd ved middag (L > delta). I alle
   tilfaelde er solens vinkel fra zenit |L − delta|, saa
       beta = 90° − |L − delta|,
   og solen staar mod nord, naar L < delta. Er beta negativ, staar solen
   ikke op (moerketid).

   Jordens bane er en cirkel. Vinklen i banen (lam, 0° ved forårsjævndøgn)
   gaar jaevnt mellem de fire faste datoer, saa jaevndoegn og solhverv
   altid falder paa 20. marts, 21. juni, 22. september og 21. december, og
   sin(delta) = sin(23,5°) · sin(lam). Hældningen 23,5° er slidens tal.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var RAD = Math.PI / 180;
    var EPS = 23.5;
    var MAANED = ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"];
    var DAGE = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    /* Jordens fire pladser i banen: dag i aaret (1 = 1. januar) og vinklen i banen */
    var MARK = [
        { id: "foraar", n: 79, lam: 0, navn: "Forårsjævndøgn", dato: "20. marts" },
        { id: "sommer", n: 172, lam: 90, navn: "Sommersolhverv", dato: "21. juni" },
        { id: "efteraar", n: 265, lam: 180, navn: "Efterårsjævndøgn", dato: "22. september" },
        { id: "vinter", n: 355, lam: 270, navn: "Vintersolhverv", dato: "21. december" }
    ];

    function rund1(v) { var r = Math.round(v * 10) / 10; return Math.abs(r) < 1e-9 ? 0 : r; }

    /* Dag i aaret -> vinklen i banen (lam). Fire stykker med lige fart. */
    function lamAfDag(n) {
        var m = ((n - 79) % 365 + 365) % 365;
        if (m < 93) return m / 93 * 90;
        if (m < 186) return 90 + (m - 93) / 93 * 90;
        if (m < 276) return 180 + (m - 186) / 90 * 90;
        return 270 + (m - 276) / 89 * 90;
    }
    /* Vinklen i banen -> dag i aaret (kommatal, 1 til 365) */
    function dagAfLam(lam) {
        lam = ((lam % 360) + 360) % 360;
        var m;
        if (lam < 90) m = lam / 90 * 93;
        else if (lam < 180) m = 93 + (lam - 90) / 90 * 93;
        else if (lam < 270) m = 186 + (lam - 180) / 90 * 90;
        else m = 276 + (lam - 270) / 90 * 89;
        var n = 79 + m;
        return n > 365.5 ? n - 365 : n;
    }
    /* Hel dag (1-365) */
    function helDag(lam) {
        var n = Math.round(dagAfLam(lam));
        if (n < 1) n += 365;
        if (n > 365) n -= 365;
        return n;
    }
    /* Deklinationen (grader, én decimal) for en vinkel i banen */
    function deltaAfLam(lam) {
        return rund1(Math.asin(Math.sin(EPS * RAD) * Math.sin(lam * RAD)) / RAD);
    }
    function deltaAfDag(n) { return deltaAfLam(lamAfDag(n)); }

    /* "21. juni" */
    function dato(n) {
        n = ((Math.round(n) - 1) % 365 + 365) % 365;
        for (var i = 0; i < 12; i++) {
            if (n < DAGE[i]) return (n + 1) + ". " + MAANED[i];
            n -= DAGE[i];
        }
        return "";
    }

    /* Solhoejden ved middag og solens side */
    function beta(L, d) { return rund1(90 - Math.abs(L - d)); }
    function side(L, d) { return L - d > 1e-9 ? "syd" : (L - d < -1e-9 ? "nord" : "zenit"); }

    /* Tal med dansk komma og hoejst én decimal: 23,5 og 56 */
    function tal(v) {
        var r = rund1(v), a = Math.abs(r);
        var s = Math.abs(a - Math.round(a)) < 1e-9 ? String(Math.round(a)) : a.toFixed(1).replace(".", ",");
        return (r < 0 ? "−" : "") + s;
    }
    function grad(v) { return tal(v) + "°"; }
    function gradFortegn(v) { return (rund1(v) > 0 ? "+" : "") + grad(v); }
    /* Breddegraden: 56° N, 34° S, 0° */
    function bredde(L) {
        var r = rund1(L);
        return r > 0 ? grad(r) + " N" : (r < 0 ? grad(-r) + " S" : "0°");
    }
    /* Markoererne i banen, der passer paa en dag */
    function maerke(n) {
        for (var i = 0; i < MARK.length; i++) if (MARK[i].n === n) return MARK[i];
        return null;
    }

    NK.Sol = {
        EPS: EPS, RAD: RAD, MARK: MARK,
        lamAfDag: lamAfDag, dagAfLam: dagAfLam, helDag: helDag,
        deltaAfLam: deltaAfLam, deltaAfDag: deltaAfDag,
        dato: dato, beta: beta, side: side, rund1: rund1,
        tal: tal, grad: grad, gradFortegn: gradFortegn, bredde: bredde, maerke: maerke
    };
}());
