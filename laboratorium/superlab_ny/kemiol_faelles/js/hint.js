/* =====================================================================
   hint.js - knappen Hint (alle fire titreringer)

   Hintet staar i panelet under trinnet og bliver der, til trinnet er
   gjort, eller knappen trykkes igen. Foer laa det som en besked nederst
   paa scenen i 2,8 sekunder, og det kunne ikke naas at blive laest.
   Det foelger det, der staar paa bordet: Er en kolbe kun halvt faerdig
   eller forkert, handler hintet om den. Samtidig markeres den ting, der
   skal tages.

     NK.HINT.start(side, nu)   nu() giver { tekst, ting } for det, eleven
                               er ved, naar det ikke er trinnets eget hint
     NK.HINT.opdater()         kaldes, naar trinnet vises
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, T = NK.TEKST.knapper, side = null, nu = null, aabent = null;

    function el(id) { return NK.el(id); }
    function det() {
        var t = side.forloeb.nuTrin(), x = t && nu ? nu(t) : null;
        if (!t) return null;
        return { id: t.id + (x && x.tekst ? "|" + x.tekst : ""), tekst: x && x.tekst || t.hint, ting: x && x.ting || t.peg };
    }
    function peg(navn) {
        if (!navn) return;
        if (side.bord().g[navn]) { side.bord().markér(navn, 3.5); return; }
        var e = el(navn);
        if (!e) return;
        e.classList.remove("peger"); void e.offsetWidth; e.classList.add("peger");
        window.setTimeout(function () { e.classList.remove("peger"); }, 2400);
    }
    var H = NK.HINT = {
        aabent: function () { return !!aabent; },
        opdater: function () {
            if (!side) return;
            var d = det();
            if (!d || !d.tekst || aabent !== d.id) aabent = null;
            el("hintboks").hidden = !aabent;
            if (aabent && el("hint-tekst").textContent !== d.tekst) el("hint-tekst").textContent = d.tekst;
            var k = el("hintknap"), navn = aabent ? T.skjulHint : T.hint;
            if (k.textContent !== navn) k.textContent = navn;
            k.setAttribute("aria-expanded", aabent ? "true" : "false");
        },
        start: function (s, fn) {
            side = s; nu = fn || null;
            /* Knappen og tasten I kalder begge side.visHint */
            s.visHint = function () {
                var d = det();
                if (!d || !d.tekst || el("hintknap").hidden) return;
                aabent = aabent === d.id ? null : d.id;
                H.opdater();
                if (aabent) peg(d.ting);
            };
            H.opdater();
        }
    };
}());
