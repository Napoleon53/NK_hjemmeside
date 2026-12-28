/* =====================================================================
   tavle_lys.js - gen 2's tavle (js/morf.js) paa lyst papir (gen 3, 19. dec. 2026)

   Indlaeses kun i index.html efter morf.js. Tavlen tegnes i arket paa
   fane 1 (R24: et roligt, lyst papir) i bogens farver: syren groen,
   alkoholen orange, ilten fra permanganaten violet og resten sort.
   Fabrikken (fabrik.html) har sin egen moerke tavle som foer.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, T = NK.Tavlen, F = T.FARVE;
    F.syre = "#0f766e";
    F.alk = "#b45309";
    F.ox = "#7c3aed";
    F.hvid = "#1d2433";
    F.svag = "#5d6878";
    F.roed = "#b4232a";
    F.gul = "#8a6510";
    F.groen = "#2b7d51";
    F.braet = "#fbfaf6";
    /* Ingen ikoner og ingen trivialnavne som ethyl(acetat) paa arket (bogens navne) */
    T.udenTrivialnavne = true;
    /* De atomer, der flytter sig, lyser roligt uden at pulsere (R23) */
    T.udenPuls = true;

    /* Papiret er arket selv: titlen staar smaat og uden versaler (R24) */
    T.prototype.tegnBraet = function (ctx, W, H, titel) {
        ctx.fillStyle = F.braet;
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#e4dfd2";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10, 0.5);
        ctx.lineTo(W - 10, 0.5);
        ctx.stroke();
        if (titel) {
            ctx.font = "600 14px Lexend, 'Segoe UI', sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillStyle = F.svag;
            ctx.fillText(titel, 12, 8);
        }
    };
}());
