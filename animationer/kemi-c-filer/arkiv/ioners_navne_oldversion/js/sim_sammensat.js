/* =====================================================================
   sim_sammensat.js - fane 2 "Sammensatte ioner"

   Ny 5. dec. 2026. Kemibogens figur sammensatte-ioner.svg (C 2.2) gjort
   levende: til venstre hverdagstingen fra bogen (billederne er bogens),
   til hoejre kuglemodellen af den sammensatte ion i en klamme med
   ladningen. Modellen kommer frem, naar eleven klikker paa tingen, og
   ionens navn og formel staar som "?", til eleven har svaret.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var KORT = { x: 24, y: 12, b: 380, h: 352 };
    var ARK = { x: 424, y: 12, b: 760, h: 352 };
    var MODEL = { x: 610, y: 172 };
    var TX = 812;
    var RAEKKER = [{ id: "ion", t: "Ionen", y: 132 }, { id: "gaelder", t: "Ladningen gælder for", y: 214 }];

    function SimSammensat() {
        this.bordY = 372;
        this.nulstil(0, null, { ting: [] });
    }
    var P = SimSammensat.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.ting = this.o.ting || [];
        this.valgt = null;
        this.vist = {};             /* ting, hvis ion er navngivet */
        this.gaelder = null;        /* teksten i raekken "Ladningen gaelder for" */
        this.spm = null;
        this.film = 0;
    };
    P.tingen = function (n) { return this.ting.filter(function (t) { return t.navn === n; })[0] || null; };
    P.kasse = function (t) {
        var m = H.MAAL[t.navn], h = Math.min(t.h, t.maxB * m[1] / m[0]), b = h * m[0] / m[1];
        return { x: t.cx - b / 2, y: t.bund - h, b: b, h: h };
    };
    P.klik = function (id) {
        if (id && id.indexOf("ting-") === 0 && this.valgt !== id.slice(5)) { this.valgt = id.slice(5); this.film = 0.6; }
    };
    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) { if (this.film > 0) this.film = Math.max(0, this.film - dt); };
    P.hvad = function (pt) {
        for (var i = 0; i < this.ting.length; i++) if (H.inde(pt, this.kasse(this.ting[i]))) return "ting-" + this.ting[i].navn;
        return null;
    };
    P.sted = function (id) {
        if (id && id.indexOf("ting-") === 0) { var t = this.tingen(id.slice(5)); if (!t) return null; var k = this.kasse(t); k.side = "over"; return k; }
        if (id === "ion") return { x: TX, y: RAEKKER[0].y + 6, b: 340, h: 40 };
        if (id === "gaelder") return { x: TX, y: RAEKKER[1].y + 6, b: 340, h: 40 };
        if (id === "model") return { x: MODEL.x - 120, y: MODEL.y - 120, b: 240, h: 240 };
        return null;
    };

    P.tegn = function (ctx, tid, over) {
        var mig = this;
        H.papir(ctx, KORT.x, KORT.y, KORT.b, KORT.h);
        H.papir(ctx, ARK.x, ARK.y, ARK.b, ARK.h);
        this.ting.forEach(function (t) {
            var k = mig.kasse(t), im = H.bil(t.navn);
            if (H.klar(im)) ctx.drawImage(im, k.x, k.y, k.b, k.h);
            if (over === "ting-" + t.navn || mig.valgt === t.navn) {
                ctx.save();
                ctx.strokeStyle = mig.valgt === t.navn ? "rgba(15, 118, 110, 0.8)" : "rgba(242, 197, 61, 0.95)";
                ctx.lineWidth = 3;
                H.rundt(ctx, k.x - 8, k.y - 8, k.b + 16, k.h + 16, 12);
                ctx.stroke();
                ctx.restore();
            }
            H.tekst(ctx, t.titel, t.cx, t.bund + 18, 17, F.TEKST, "center", "700");
        });
        var tg = this.valgt ? this.tingen(this.valgt) : null;
        if (!tg) {
            H.stiplet(ctx, MODEL.x - 100, MODEL.y - 100, 200, 200, null);
            return;
        }
        var u = this.film > 0 ? 1 - this.film / 0.6 : 1;
        ctx.save();
        ctx.globalAlpha = u;
        H.ionModel(ctx, tg.model, MODEL.x, MODEL.y, 1.45);
        ctx.restore();
        H.tekst(ctx, "I " + tg.lille + " er der", TX, 62, 18, F.MAT, "left", "500");
        H.tekst(ctx, tg.salt, TX, 92, 24, F.TEKST, "left", "700");
        RAEKKER.forEach(function (r) {
            if (r.id === "gaelder" && !mig.o.gaelder) return;
            H.tekst(ctx, r.t, TX, r.y, 16, F.MAT, "left", "500");
            var vist = r.id === "ion" ? mig.vist[tg.navn] : !!mig.gaelder;
            if (vist) H.formel(ctx, r.id === "ion" ? tg.ionNavn + ", " + tg.f : mig.gaelder, TX, r.y + 28, 24, tg.model.q > 0 ? F.KAT_K : F.AN_K, "left", "700");
            else if (mig.spm === r.id) H.spm(ctx, TX, r.y + 8, 200, 40, 20);
            else H.stiplet(ctx, TX, r.y + 8, 200, 40, null);
        });
    };

    P.tilstandTekst = function () { return "valgt=" + this.valgt + " vist=" + Object.keys(this.vist).join(","); };

    NK.SimSammensat = SimSammensat;
}());
