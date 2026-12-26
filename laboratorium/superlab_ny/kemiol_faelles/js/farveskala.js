/* =====================================================================
   farveskala.js - farveproever under et trin, der slutter ved en farve

   Naar der skal titreres til en bestemt farve, er det svaert at vide,
   hvornaar farven er naaet. Under trinnet staar derfor to-tre proever med
   de farver, kolben faktisk faar (regnet med samme model som glasset), og
   den, kolben ligner nu, er fremhaevet med en linje om, hvad der skal ske.

   Forsoeget leverer NK.FORSOEG.skala:
     trin(id)     sand for de trin, skalaen hoerer til
     proever      [{ mM: {stof: mM} }]  i samme raekkefoelge som teksterne
     nu(bord)     nummeret paa den proeve, kolben ligner, eller null
   og teksterne i js/tekst.js: skala: { navne: [...], nu: [...] }
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, S = NK.FORSOEG && NK.FORSOEG.skala, T = NK.TEKST.skala, sidst = "";
    function el(id) { return NK.el(id); }
    NK.FARVESKALA = {
        opdater: function (bord, trin) {
            var e = el("farveskala"), nr = S && trin && S.trin(trin.id) ? S.nu(bord) : null, vis = nr !== null && nr !== undefined;
            if (e.hidden !== !vis) e.hidden = !vis;
            if (!vis || sidst === trin.id + nr) return;
            sidst = trin.id + nr;
            el("farveskala-proever").innerHTML = S.proever.map(function (p, i) {
                var f = NK.Stof.farve(NK.Stof.lav({ V: 50, T: 20, mM: p.mM }));
                var c = "rgba(" + [f.r, f.g, f.b].map(Math.round).join(",") + "," + f.a.toFixed(2) + ")";
                /* Farven ligger oven paa den graa bund, som glassets vaeske goer paa vaeggen */
                return '<li class="' + (i === nr ? "nu" : "") + (i === S.maal ? " maal" : "") + '"><span style="background:linear-gradient(' + c + "," + c + '),#3b424d"></span>' + T.navne[i] + "</li>";
            }).join("");
            el("farveskala-nu").textContent = T.nu[nr];
        }
    };
}());
