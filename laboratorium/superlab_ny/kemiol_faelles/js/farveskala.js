/* =====================================================================
   farveskala.js - farveproever under et trin, der slutter ved en farve

   Naar der skal titreres til en bestemt farve, er det svaert at vide,
   hvornaar farven er naaet. Under trinnet staar derfor to-tre proever med
   de farver, kolben faktisk faar (regnet med samme model som glasset), og
   den, kolben ligner nu, er fremhaevet med en linje om, hvad der skal ske.

   Forsoeget leverer NK.FORSOEG.skala:
     trin(id)     sand for de trin, skalaen hoerer til
     proever      [{ mM: {stof: mM} }] eller [{ farve: {r, g, b} }] (bundfald)  i samme raekkefoelge som teksterne
     nu(bord)     nummeret paa den proeve, kolben ligner, eller null
     saet(bord)   valgfri: { proever, navne, nu } til den indikator, der er i
                  kolben. Uden den bruges proever og teksterne herunder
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
            var v = vis && S.saet ? S.saet(bord) : null, navne = v ? v.navne : T && T.navne, noegle = vis ? trin.id + nr + (v ? v.navne[0] : "") : "";
            if (!vis || sidst === noegle) return;
            sidst = noegle;
            el("farveskala-proever").innerHTML = (v ? v.proever : S.proever).map(function (p, i) {
                var f = p.farve ? { r: p.farve.r, g: p.farve.g, b: p.farve.b, a: 1 } : NK.Stof.farve(NK.Stof.lav({ V: 50, T: 20, mM: p.mM }));
                var c = "rgba(" + [f.r, f.g, f.b].map(Math.round).join(",") + "," + f.a.toFixed(2) + ")";
                /* Farven ligger oven paa den graa bund, som glassets vaeske goer paa vaeggen */
                return '<li class="' + (i === nr ? "nu" : "") + (i === S.maal ? " maal" : "") + '"><span style="background:linear-gradient(' + c + "," + c + '),#3b424d"></span>' + navne[i] + "</li>";
            }).join("");
            el("farveskala-nu").textContent = (v ? v.nu : T.nu)[nr];
        }
    };
}());
