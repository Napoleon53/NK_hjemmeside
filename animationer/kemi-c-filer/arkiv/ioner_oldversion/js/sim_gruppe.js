/* =====================================================================
   sim_gruppe.js - fane 2 "Hovedgruppen"

   Ny 5. dec. 2026. Kemibogens figur ioner-hovedgrupper.svg (C 2.1) gjort
   levende: det periodiske system (periode 1-4) foroven til venstre, et
   kort med det valgte grundstof til hoejre og bogens tabel forneden.
   Tabellens soejler fyldes, efterhaanden som eleven svarer (R13), og
   den celle, kortet spoerger om, har "?" og gul ramme.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var PAPIR = { x: 12, y: 8, b: 1176, h: 360 };
    var PT = { x0: 40, y0: 44, d: 33, c: 31 };
    var KORT = { x: 660, y: 20, b: 516, h: 150 };
    var TAB = { x0: 20, lab: 150, x1: 176, cb: 126, y0: 184, hh: 28, rh: 38 };
    var RAD = ["e", "vil", "q", "eks"];
    var RADNAVN = ["Elektroner i yderste skal", "Atomet vil", "Ionens ladning", "Eksempler"];
    var VIL = ["afgive 1|elektron", "afgive 2|elektroner", "afgive 3|elektroner", "dele|elektroner", "optage 3|elektroner", "optage 2|elektroner", "optage 1|elektron", "ingenting,|har 8"];
    var LAD = ["+", "2+", "3+", "sjældent|ioner", "3−", "2−", "−", "ingen|ioner"];

    function SimGruppe() {
        this.bordY = 372;
        this.nulstil(0, null, {});
    }
    var P = SimGruppe.prototype;
    SimGruppe.VIL = VIL;
    SimGruppe.LAD = LAD;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.col = {};
        for (var g = 1; g <= 8; g++) this.col[g] = { e: false, vil: false, q: false, eks: [] };
        this.spm = null;            /* { g, rad } */
        this.valgt = null;          /* symbolet paa kortet */
        this.kortSpm = false;       /* kortet venter paa, at eleven finder grundstoffet */
        this.find = null;           /* det, eleven skal finde (ingen markering i systemet) */
        this.fundet = {};
        this.ionerKort = null;      /* "Fe²⁺ og Fe³⁺" */
        this.under = false;
        this.film = 0;
        this.pop = {};
        /* Søjlerne fra opgaverne før denne (fanen bygger tabellen op) */
        var mig = this;
        (this.o.foer || []).forEach(function (x) { mig.fyldSoejle(x[0], x[1]); });
        this.pop = {};
    };

    /* ----- Tabellen ----------------------------------------------------------------------- */
    P.fyldSoejle = function (g, eks) {
        var c = this.col[g];
        c.e = c.vil = c.q = true;
        (eks || []).forEach(function (x) { if (c.eks.indexOf(x) < 0) c.eks.push(x); });
        this.pop[g] = 0;
    };
    P.vis = function (g, rad, eks) {
        if (rad !== "eks") this.col[g][rad] = true;
        if (eks && this.col[g].eks.indexOf(eks) < 0) this.col[g].eks.push(eks);
        if (rad === "eks") this.col[g].q = true;
        this.pop[g + rad] = 0;
        this.spm = null;
    };
    P.spoerg = function (g, rad) { this.spm = { g: g, rad: rad }; };
    P.vaelg = function (s) { this.valgt = s; this.kortSpm = false; this.find = null; this.fundet[s] = true; };
    P.findStart = function (s) { this.find = s; this.valgt = null; this.kortSpm = true; };
    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) {
        if (this.film > 0) this.film = Math.max(0, this.film - dt);
        for (var k in this.pop) if (this.pop[k] !== null) { this.pop[k] += dt; if (this.pop[k] > 0.8) this.pop[k] = null; }
    };

    /* ----- Pladserne ---------------------------------------------------------------------- */
    function soejle(e) {
        if (e.g === 0) return 2 + (e.Z - 21);
        return e.g <= 2 ? e.g - 1 : 12 + (e.g - 3);
    }
    P.celleKasse = function (s) {
        var e = H.el(s);
        return { x: PT.x0 + soejle(e) * PT.d, y: PT.y0 + (e.p - 1) * PT.d, b: PT.c, h: PT.c };
    };
    P.tabKasse = function (g, rad) {
        var i = RAD.indexOf(rad);
        return { x: TAB.x1 + (g - 1) * TAB.cb, y: TAB.y0 + TAB.hh + 4 + i * TAB.rh, b: TAB.cb - 5, h: TAB.rh - 4 };
    };
    P.hvad = function (pt) {
        for (var i = 0; i < H.ELEM.length; i++) if (H.inde(pt, this.celleKasse(H.ELEM[i].s))) return "pt-" + H.ELEM[i].s;
        return null;
    };
    P.alle = function () { return H.ELEM.map(function (e) { return "pt-" + e.s; }); };
    P.klik = function () { /* opgavens trin tager sig af klikket */ };
    P.sted = function (id) {
        var m = /^celle-(\d)-(\w+)$/.exec(id || "");
        if (m) return this.tabKasse(+m[1], m[2]);
        if (id === "kort") return { x: KORT.x + 20, y: KORT.y + 20, b: 110, h: 110 };
        if (id === "kort-ion") return { x: KORT.x + 150, y: KORT.y + 96, b: 300, h: 40 };
        if (id === "pt") return { x: PT.x0, y: PT.y0, b: 18 * PT.d - 2, h: 4 * PT.d - 2, side: "under" };
        if (id && id.indexOf("pt-") === 0) { var k = this.celleKasse(id.slice(3)); k.side = "over"; return k; }
        return null;
    };

    /* ----- Tegningen ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        this.tegnPT(ctx, over);
        this.tegnKort(ctx);
        this.tegnTabel(ctx);
    };

    P.tegnPT = function (ctx, over) {
        var mig = this, i;
        /* Hovedgruppernes numre over søjlerne */
        for (i = 1; i <= 8; i++) {
            var x = PT.x0 + (i <= 2 ? i - 1 : 12 + i - 3) * PT.d + PT.c / 2;
            H.tekst(ctx, String(i), x, PT.y0 - 12, 14, F.GROEN, "center", "700");
        }
        H.tekst(ctx, "Undergrupperne", PT.x0 + 7 * PT.d - 1, PT.y0 + 2 * PT.d + PT.c / 2, 14, F.MAT, "center", "500");
        H.ELEM.forEach(function (e) {
            var k = mig.celleKasse(e.s), valgt = mig.valgt === e.s, lys = over === "pt-" + e.s;
            var bg = e.g === 0 ? "#eef0f3" : (e.g <= 3 ? "#fde9e5" : (e.g === 4 || e.g === 8 ? "#eef0f3" : "#e7effc"));
            if (valgt) bg = F.GUL_L;
            ctx.save();
            ctx.fillStyle = bg;
            H.rundt(ctx, k.x, k.y, k.b, k.h, 5);
            ctx.fill();
            ctx.strokeStyle = valgt ? "#e0a91a" : (lys ? "rgba(242, 197, 61, 0.95)" : "#c9cdd4");
            ctx.lineWidth = valgt || lys ? 3 : 1;
            ctx.stroke();
            ctx.restore();
            H.tekst(ctx, String(e.Z), k.x + 3, k.y + 7, 8.5, F.MAT, "left", "500");
            H.tekst(ctx, e.s, k.x + k.b / 2, k.y + k.h / 2 + 3, 14, F.TEKST, "center", "700");
        });
    };

    P.tegnKort = function (ctx) {
        var k = KORT;
        ctx.save();
        ctx.strokeStyle = F.PAPIR_K;
        ctx.lineWidth = 1.5;
        H.rundt(ctx, k.x, k.y, k.b, k.h, 10);
        ctx.stroke();
        ctx.restore();
        if (this.kortSpm || !this.valgt) {
            H.stiplet(ctx, k.x + 20, k.y + 20, 110, 110, null);
            if (this.find) H.tekst(ctx, H.stort(H.el(this.find).navn), k.x + 150, k.y + 50, 26, F.TEKST, "left", "700");
            return;
        }
        var e = H.el(this.valgt);
        var bg = e.g === 0 ? "#eef0f3" : (e.g <= 3 ? "#fde9e5" : (e.g === 4 || e.g === 8 ? "#eef0f3" : "#e7effc"));
        ctx.save();
        ctx.fillStyle = bg;
        H.rundt(ctx, k.x + 20, k.y + 20, 110, 110, 10);
        ctx.fill();
        ctx.strokeStyle = "#9aa1ad";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, String(e.Z), k.x + 30, k.y + 36, 15, F.MAT, "left", "500");
        H.tekst(ctx, e.s, k.x + 75, k.y + 82, 46, F.TEKST, "center", "700");
        H.tekst(ctx, H.stort(e.navn), k.x + 150, k.y + 50, 26, F.TEKST, "left", "700");
        H.tekst(ctx, "atomnummer " + e.Z + (e.g ? ", hovedgruppe " + e.g : ", undergruppe"), k.x + 150, k.y + 84, 16, F.MAT, "left", "500");
        if (this.ionerKort) H.formel(ctx, "danner " + this.ionerKort, k.x + 150, k.y + 116, 20, F.KAT_K, "left", "700");
        else if (this.spmKortIon) H.spm(ctx, k.x + 150, k.y + 98, 200, 36, 20);
        if (this.under) H.formel(ctx, "Andre: Cu⁺ og Cu²⁺, Zn²⁺, Ag⁺", k.x + 150, k.y + 140, 14, F.MAT, "left", "500");
    };

    function celleTekst(ctx, t, x, y, b, px, farve) {
        var d = t.split("|");
        if (d.length === 1) H.formel(ctx, t, x + b / 2, y, px, farve, "center", "600");
        else { H.tekst(ctx, d[0], x + b / 2, y - px * 0.55, px - 1, farve, "center", "500"); H.tekst(ctx, d[1], x + b / 2, y + px * 0.6, px - 1, farve, "center", "500"); }
    }

    P.tegnTabel = function (ctx) {
        var g, i, mig = this;
        H.tekst(ctx, "Hovedgruppe", TAB.x0 + 8, TAB.y0 + TAB.hh / 2, 14, F.TEKST, "left", "600");
        RADNAVN.forEach(function (n, r) {
            var y = TAB.y0 + TAB.hh + 4 + r * TAB.rh + (TAB.rh - 4) / 2;
            var d = n.split(" ");
            if (n.length > 16) { H.tekst(ctx, d.slice(0, 2).join(" "), TAB.x0 + 8, y - 8, 13.5, F.TEKST, "left", "500"); H.tekst(ctx, d.slice(2).join(" "), TAB.x0 + 8, y + 9, 13.5, F.TEKST, "left", "500"); }
            else H.tekst(ctx, n, TAB.x0 + 8, y, 13.5, F.TEKST, "left", "500");
        });
        for (g = 1; g <= 8; g++) {
            var c = this.col[g], aktiv = c.e || c.vil || c.q || c.eks.length || (this.spm && this.spm.g === g);
            var bg = g <= 3 ? F.KAT : (g === 4 || g === 8 ? "#e9ecef" : F.AN), fg = g <= 3 ? F.KAT_T : (g === 4 || g === 8 ? "#3a414d" : F.AN_T);
            var hx = TAB.x1 + (g - 1) * TAB.cb;
            ctx.save();
            ctx.fillStyle = aktiv ? bg : "#f1efe8";
            H.rundt(ctx, hx, TAB.y0, TAB.cb - 5, TAB.hh, 6);
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, String(g), hx + (TAB.cb - 5) / 2, TAB.y0 + TAB.hh / 2 + 1, 16, aktiv ? F.GROEN : F.MAT, "center", "700");
            for (i = 0; i < RAD.length; i++) {
                var rad = RAD[i], k = this.tabKasse(g, rad), vist = rad === "eks" ? c.eks.length > 0 || (c.q && (g === 4 || g === 8)) : c[rad];
                var erSpm = this.spm && this.spm.g === g && this.spm.rad === rad;
                if (erSpm) { H.spm(ctx, k.x, k.y, k.b, k.h, 20); continue; }
                if (!vist) continue;
                var p = this.pop[g] !== undefined && this.pop[g] !== null ? this.pop[g] : (this.pop[g + rad] !== undefined && this.pop[g + rad] !== null ? this.pop[g + rad] : null);
                ctx.save();
                if (p !== null) { var s = NK.pop(Math.min(1, p / 0.5)); ctx.translate(k.x + k.b / 2, k.y + k.h / 2); ctx.scale(s, s); ctx.translate(-k.x - k.b / 2, -k.y - k.h / 2); }
                ctx.fillStyle = bg;
                H.rundt(ctx, k.x, k.y, k.b, k.h, 6);
                ctx.fill();
                var ty = k.y + k.h / 2 + 1;
                if (rad === "e") H.tekst(ctx, String(g), k.x + k.b / 2, ty, 17, fg, "center", "600");
                if (rad === "vil") celleTekst(ctx, VIL[g - 1], k.x, ty, k.b, 14, fg);
                if (rad === "q") {
                    if (g === 4 || g === 8) celleTekst(ctx, LAD[g - 1], k.x, ty, k.b, 14, fg);
                    else {
                        ctx.fillStyle = "#ffffff";
                        H.rundt(ctx, k.x + k.b / 2 - 24, k.y + 5, 48, k.h - 10, (k.h - 10) / 2);
                        ctx.fill();
                        ctx.strokeStyle = g <= 3 ? F.KAT_K : F.AN_K;
                        ctx.lineWidth = 1.8;
                        ctx.stroke();
                        H.tekst(ctx, LAD[g - 1], k.x + k.b / 2, ty, 16, fg, "center", "700");
                    }
                }
                if (rad === "eks") H.formel(ctx, c.eks.join(", "), k.x + k.b / 2, ty, 16, fg, "center", "700");
                ctx.restore();
            }
        }
        void mig;
    };

    P.tilstandTekst = function () {
        var mig = this;
        return [1, 2, 3, 4, 5, 6, 7, 8].map(function (g) { var c = mig.col[g]; return g + ":" + (c.e ? "e" : "") + (c.vil ? "v" : "") + (c.q ? "q" : "") + c.eks.join(""); }).join(" ");
    };

    NK.SimGruppe = SimGruppe;
}());
