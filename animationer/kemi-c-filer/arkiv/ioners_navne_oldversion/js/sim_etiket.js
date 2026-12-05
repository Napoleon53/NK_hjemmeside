/* =====================================================================
   sim_etiket.js - fane 3 "Mineralvandet" (fra navn til formel)

   Ny 5. dec. 2026. Kemibogen C 2.2 begynder med etiketten paa en flaske
   mineralvand, hvor der staar ord som chlorid og sulfat. Flasken
   (ChatGPT-figur med tom etiket) staar til venstre, etiketten er
   forstoerret paa et ark i midten, og luppen til hoejre viser ionerne i
   vandet. Naar eleven har fundet formlen paa en ion, kommer formlen paa
   etiketten, og ionerne kommer frem i luppen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var FLASKE = { cx: 96, bund: 368, h: 352 };
    var ARK = { x: 196, y: 14, b: 470, h: 350 };
    var LUP = { x: 940, y: 200, r: 160 };
    var R0 = 108, RH = 50, MX = 262, FX = 380, FB = 116;
    SimEtiket.RAEKKER = [
        { navn: "Natrium", mg: "12 mg", f: "Na⁺", q: 1 },
        { navn: "Magnesium", mg: "9 mg", f: "Mg²⁺", q: 2 },
        { navn: "Chlorid", mg: "18 mg", f: "Cl⁻", q: -1 },
        { navn: "Fluorid", mg: "0,4 mg", f: "F⁻", q: -1 },
        { navn: "Sulfat", mg: "25 mg", f: "SO₄²⁻", q: -2 }
    ];
    var RAEKKER = SimEtiket.RAEKKER;
    /* Ionernes faste pladser i luppen: tre af hver */
    var PL = [[21,9], [-36,13], [23,-44], [15,57], [-56,-36], [73,-12], [-49,63], [-7,-86], [67,63], [-97,-1], [76,-68], [-10,106], [-67,-89], [114,21], [-102,64]];

    function SimEtiket() {
        this.bordY = 372;
        this.nulstil(0, null, { rad: 0 });
    }
    var P = SimEtiket.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.rad = this.o.rad || 0;
        this.fundet = [];
        for (var i = 0; i < this.rad; i++) this.fundet.push(i);
        this.valgt = true;             /* raekken, der spoerges om, er markeret */
        this.symbol = null;            /* symbolet foer ladningen (opgave 1) */
        this.spm = null;               /* "f" | "sym" */
        this.froe = H.froe(11);
        this.fase = PL.map(function () { return 0; }).map(function (x, i) { return i * 1.7; });
        this.tid = 0;
        this.film = 0;
    };
    P.find = function () { this.fundet.push(this.rad); this.spm = null; this.film = 0.7; };
    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) { this.tid += dt; if (this.film > 0) this.film = Math.max(0, this.film - dt); };
    P.radKasse = function (i) { return { x: ARK.x + 14, y: ARK.y + R0 + i * RH - RH / 2 + 4, b: ARK.b - 28, h: RH - 8 }; };
    P.hvad = function (pt) { return H.inde(pt, this.radKasse(this.rad)) ? "rad" : null; };
    P.klik = function (id) { if (id === "rad") this.valgt = true; };
    P.sted = function (id) {
        if (id === "rad") { var k = this.radKasse(this.rad); k.side = "hoejre"; return k; }
        if (id === "f") return { x: ARK.x + FX - FB / 2, y: ARK.y + R0 + this.rad * RH - 19, b: FB, h: 38 };
        if (id === "lup") return { x: LUP.x - 90, y: LUP.y - 90, b: 180, h: 180 };
        return null;
    };

    P.tegn = function (ctx) {
        var mig = this, i;
        /* Flasken og keglen til etiketten */
        var k = H.figur(ctx, "mineralvand", FLASKE.cx, FLASKE.bund, FLASKE.h, false);
        var e = H.etiketKasse("mineralvand", k);
        ctx.save();
        ctx.fillStyle = "rgba(255, 248, 225, 0.08)";
        ctx.strokeStyle = "rgba(255, 248, 225, 0.3)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(e.x + e.b, e.y); ctx.lineTo(ARK.x, ARK.y + 6); ctx.lineTo(ARK.x, ARK.y + ARK.h - 6); ctx.lineTo(e.x + e.b, e.y + e.h); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
        for (i = 0; i < 5; i++) { ctx.fillStyle = "#9aa1ad"; ctx.fillRect(e.x + 8, e.y + 12 + i * (e.h - 20) / 5, e.b - 16, 2); }
        /* Etiketten */
        H.papir(ctx, ARK.x, ARK.y, ARK.b, ARK.h);
        H.tekst(ctx, "Mineralvand", ARK.x + 28, ARK.y + 36, 26, F.TEKST, "left", "700");
        H.tekst(ctx, "Indhold pr. liter", ARK.x + 30, ARK.y + 66, 15, F.MAT, "left", "500");
        H.tekst(ctx, "Ion", ARK.x + FX, ARK.y + 66, 15, F.MAT, "center", "500");
        RAEKKER.forEach(function (r, j) {
            var y = ARK.y + R0 + j * RH, aktiv = j === mig.rad && mig.valgt && mig.fundet.indexOf(j) < 0;
            if (aktiv) {
                ctx.save();
                ctx.fillStyle = F.GUL_L;
                var kk = mig.radKasse(j);
                H.rundt(ctx, kk.x, kk.y, kk.b, kk.h, 8);
                ctx.fill();
                ctx.restore();
            }
            H.tekst(ctx, r.navn, ARK.x + 30, y, 21, F.TEKST, "left", "600");
            H.tekst(ctx, r.mg, ARK.x + MX, y, 19, F.MAT, "right", "500");
            if (mig.fundet.indexOf(j) >= 0) H.formel(ctx, r.f, ARK.x + FX, y, 24, r.q > 0 ? F.KAT_K : F.AN_K, "center", "700");
            else if (j === mig.rad && mig.valgt) {
                /* Symbolet foran og ladningen som "?" bagefter */
                if (mig.symbol) H.formel(ctx, mig.symbol, ARK.x + FX + 2, y, 24, F.TEKST, "right", "700");
                if (mig.spm) H.spm(ctx, ARK.x + FX + (mig.symbol ? 8 : -FB / 2), y - 19, mig.symbol ? 52 : FB, 38, 20);
                else H.stiplet(ctx, ARK.x + FX - FB / 2, y - 19, FB, 38, null);
            }
            ctx.save();
            ctx.strokeStyle = "#e4dfd2";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(ARK.x + 24, y + RH / 2); ctx.lineTo(ARK.x + ARK.b - 24, y + RH / 2); ctx.stroke();
            ctx.restore();
        });
        /* Luppen med ionerne i vandet */
        H.tekst(ctx, "Ionerne i vandet", LUP.x, LUP.y - LUP.r - 2, 17, F.LYS, "center", "600");
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, LUP.r, 0, Math.PI * 2);
        var g = ctx.createRadialGradient(LUP.x, LUP.y - 40, 20, LUP.x, LUP.y, LUP.r);
        g.addColorStop(0, "#eef6fb");
        g.addColorStop(1, "#d6e8f3");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.clip();
        var n = 0;
        this.fundet.forEach(function (j, nr) {
            var r = RAEKKER[j], ny = j === mig.rad && mig.film > 0, a = ny ? 1 - mig.film / 0.7 : 1;
            for (var q = 0; q < 3; q++) {
                /* Hver ion faar pladser spredt over hele luppen */
                var p = PL[(q * 5 + nr) % PL.length], f = mig.fase[n++ % mig.fase.length];
                H.kugle(ctx, r.f, r.q, LUP.x + p[0] + 4 * Math.sin(mig.tid * 0.6 + f), LUP.y + p[1] + 3 * Math.cos(mig.tid * 0.5 + f), 24, { alpha: a, px: r.f.length > 4 ? 13 : (r.f.length > 3 ? 15 : 17) });
            }
        });
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, LUP.r, 0, Math.PI * 2);
        ctx.strokeStyle = "#cfd5dd";
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.restore();
    };

    P.tilstandTekst = function () { return "rad=" + this.rad + " fundet=" + this.fundet.join(","); };

    NK.SimEtiket = SimEtiket;
}());
