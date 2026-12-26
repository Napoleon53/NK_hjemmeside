/* =====================================================================
   regnevindue.js - beregningen trin for trin i et vindue, som i
   titreringerne (Jern i ståluld og Fedt i chips)

   Motoren er regnestykke.js. Forsoeget har maaleskemaet i sin journal
   (NK.MAALING.journal, laboratoriet/js/journal.js) og opgaverne i
   js/beregning.js. Det sidste facit noteres i journalens post, saa
   trinnet, quizzen, tegneserien og listen over forsoeg virker som foer.

     NK.REGNEVINDUE.tal(M)        foer regnestykke.js: det, motoren
                                  spoerger NK.MAALING om
     NK.REGNEVINDUE.lav(side, { maalinger: [poster], post, sidste })
                                  i efterStart. sidste er den opgave, hvis
                                  facit skal i journalens post

   Siden har knapperne #regnknap (paa kortet Beregning) og #regnknap2
   (i vejledningen) og vinduet #regnevindue med #regnestykker, som er
   overlays som de andre. Ordene staar i NK.TEKST.regn.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    function el(id) { return NK.el(id); }

    NK.REGNEVINDUE = {
        tal: function (M) {
            M.tal = function (id) { return M.journal.svar(id); };
            M.har = function (id) { return !!M.journal.post(id); };
            M.rund = function (x, d) { var f = Math.pow(10, d); return Math.round(x * f + 1e-9) / f; };
            M.ekstra = function () { return false; };
        },
        lav: function (side, valg) {
            var M = NK.MAALING, R = NK.REGN, T = NK.TEKST.regn, J = M.journal, boks = el("regnevindue");
            function klar() { return valg.maalinger.every(function (id) { return !!J.post(id); }); }
            function loest() { return !!R.SVAR[valg.sidste]; }
            /* Er en maaling lavet om, begynder beregningen forfra */
            function grundlag() {
                var g = valg.maalinger.map(function (id) { return J.svar(id); }).join("|");
                if ((R.SVAR.grundlag || {}).tekst === g) return;
                R.nulstil();
                R.SVAR.grundlag = { tekst: g };
            }
            R.aabent = klar;
            function noter() {
                if (!loest() || J.rigtig(valg.post) === true) return;
                J.noter(valg.post, R.SVAR[valg.sidste].tal, side.bord());
                /* Alle elevens mellemregninger er godkendt. Er de afrundet hver
                   sin vej, kan det sidste tal ligge lige uden for tolerancen */
                if (J.rigtig(valg.post) !== true) J.noter(valg.post, J.post(valg.post).facit, side.bord());
                side.forloeb.opdater(); side.opdaterForloeb(); side.opdaterPanel();
            }
            function vis() {
                R.vis(el("regnestykker"), function () { noter(); knapper(); });
            }
            function knapper() {
                var vises = klar() && (J.rigtig(valg.post) !== true || loest()), t = side.forloeb.nuTrin();
                el("regnknap").hidden = !vises;
                el("regnknap").textContent = loest() ? T.se : T.lav;
                el("regnknap").classList.toggle("blaa", !loest());
                el("regnvent").hidden = klar();
                el("regnknap2").hidden = !(vises && !loest() && t && t.id === "beregn");
                el("regnknap2").textContent = T.lav;
            }
            side.beregn = function () {
                if (!klar()) return;
                side.lukOverlay();
                NK.Rundvisning.luk();
                grundlag();
                boks.classList.add("vis");
                vis();
                var f = el("regn-felt") || boks.querySelector(".brik") || el("regnevindue-luk");
                f.focus({ preventScroll: true });
            };
            function luk() { boks.classList.remove("vis"); knapper(); }
            ["regnknap", "regnknap2"].forEach(function (id) { el(id).addEventListener("click", side.beregn); });
            ["regnevindue-luk", "regnevindue-luk2"].forEach(function (id) { el(id).addEventListener("click", luk); });
            boks.addEventListener("click", function (e) { if (e.target === boks) luk(); });
            boks.addEventListener("keydown", function (e) { if (e.key === "Escape") { luk(); e.stopPropagation(); } });
            el("regnvent").textContent = T.vent;
            var panel = side.opdaterPanel;
            side.opdaterPanel = function () { panel.apply(side, arguments); knapper(); };
            knapper();
        }
    };
}());
