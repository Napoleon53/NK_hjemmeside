/* =====================================================================
   vand.js - to baegerglas med vand og to flasker (fane 1, 27. dec. 2026)

   Niels 27. dec.: "Så hellere dvæl ved at den sidste har 5 C-atomer.. og
   spørg i stedet ind til opløseligheden." Eleven haelder propan-1-ol i det
   ene glas og esteren i det andet. Alkoholen blander sig med vandet, og
   esteren laegger sig som et lag oven paa det (B4.5).

   Flaskerne er js/lab.js' flasker, og glasset er kittets foto. Vaeskerne er
   farveloese som i virkeligheden, saa laget ses paa graensen og skiltene.

     var v = new NK.Vandglas([{ id, navn, etiket, x, glas, lag }])
     v.haeld(id, efter)      flasken haelder sig i sit eget glas
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, Lab = NK.Lab, BORD = Lab.BORD, FL = Lab.FL;
    var G = { b: 134 }; G.h = G.b * 1.306; G.y = BORD - G.h;
    G.v = 0.093 * G.b; G.i = 0.838 * G.b; G.bund = BORD - 0.045 * G.h;
    var VAND = "rgba(206, 224, 238, 0.66)", ESTER = "rgba(246, 240, 214, 0.8)";
    var HV = 78, HL = 24;              /* vandets hoejde og lagets hoejde */

    function Vandglas(def) { Lab.call(this, { kx: 0, flasker: def }); }
    var P = Vandglas.prototype = Object.create(Lab.prototype);

    P.nulstil = function () {
        Lab.prototype.nulstil.call(this);
        this.glas = {};
        this.def.forEach(function (f) { this.glas[f.id] = { x: f.glas, lag: !!f.lag, i: 0, bland: 0 }; }, this);
    };
    P.haeld = function (id, efter) {
        var f = this.fl[id], g = this.glas[id], mig = this;
        if (!f || this.koe.gang()) return false;
        var fra = { x: f.x, y: f.y }, over = { x: g.x + 48, y: G.y - 74, rot: -1.75 };
        this.koe.paa(0.9, function (u) { f.x = NK.lerp(fra.x, over.x, u); f.y = NK.lerp(fra.y, over.y, u); f.rot = over.rot * u; })
            .paa(1.4, function (u, raa) {
                mig.straale = { x0: over.x - 40, y0: over.y + 8, x1: g.x, y1: G.bund - HV - g.i * HL, a: Math.sin(Math.PI * Math.min(1, raa * 1.1)), farve: ESTER };
                g.i = raa;
            }, function () { mig.straale = null; })
            .paa(0.9, function (u) { f.x = NK.lerp(over.x, fra.x, u); f.y = NK.lerp(over.y, fra.y, u); f.rot = over.rot * (1 - u); })
            .paa(1.8, function (u) { g.bland = u; }, function () { f.brugt = true; if (efter) efter(); });
        return true;
    };
    P.faerdig = function () {
        Object.keys(this.fl).forEach(function (id) {
            this.vis(id, true); this.fl[id].brugt = true; this.glas[id].i = this.glas[id].bland = 1;
        }, this);
    };
    P.sted = function (id) {
        var m = /^glas:(.+)$/.exec(id || "");
        if (m && this.glas[m[1]]) return { x: this.glas[m[1]].x - G.b / 2, y: G.y, b: G.b, h: G.h };
        return /^fl:/.test(id || "") ? Lab.prototype.sted.call(this, id) : null;
    };

    P.tegnGlas = function (ctx, id) {
        var g = this.glas[id], f = this.fl[id], x = g.x - G.b / 2, xi = x + G.v, top = G.bund - HV, h = g.i * HL;
        H.skygge(ctx, g.x, BORD - 1, G.b);
        ctx.save();
        H.rundt(ctx, xi, G.y, G.i, G.bund - G.y, 9);
        ctx.clip();
        ctx.fillStyle = VAND;
        ctx.fillRect(xi, top, G.i, HV + 2);
        if (h > 0) {
            /* Esteren bliver liggende. Alkoholen fordeler sig i vandet, og graensen forsvinder */
            ctx.fillStyle = VAND;
            if (!g.lag) ctx.fillRect(xi, top - h, G.i, h);
            ctx.globalAlpha = g.lag ? 1 : 1 - g.bland;
            ctx.fillStyle = ESTER;
            ctx.fillRect(xi, top - h, G.i, h);
            ctx.strokeStyle = "rgba(120, 105, 60, 0.85)";
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(xi, top); ctx.lineTo(xi + G.i, top); ctx.stroke();
            ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(xi, top - h); ctx.lineTo(xi + G.i, top - h); ctx.stroke();
        ctx.restore();
        H.figur(ctx, "baegerglas", x, G.y, G.b, G.h, function (c) {
            c.strokeStyle = "rgba(220, 232, 240, 0.8)"; c.lineWidth = 2.5; c.strokeRect(x + G.v, G.y, G.i, G.h);
        });
        if (g.lag || !g.bland) H.skilt(ctx, "vand", g.x, G.bund - HV / 2, 13);
        else H.skilt(ctx, "vand og " + f.navn, g.x, G.bund - HV / 2, 11, null, g.bland);
        if (g.lag && g.bland) H.skilt(ctx, "ester", g.x, top - h - 15, 13, null, g.bland);
    };
    P.tegn = function (ctx, over) {
        var mig = this;
        this.def.forEach(function (d) { mig.tegnGlas(ctx, d.id); });
        var liste = this.def.map(function (d) { return mig.fl[d.id]; });
        liste.sort(function (a, b) { return (a.rot !== 0) - (b.rot !== 0); });
        liste.forEach(function (f) { mig.tegnFlaske(ctx, f, over === "fl:" + f.id); });
        this.tegnStraale(ctx);
    };

    NK.Vandglas = Vandglas;
}());
