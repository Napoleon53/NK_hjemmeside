/* =====================================================================
   lab.js - laboratoriebordet paa fane 1 og 2 (gen 3, 19. dec. 2026)

   Flaskerne paa bordet og reaktoren: en rundkolbe i en varmekappe med en
   svaler paa et stativ (tilbagesvaling, som i gen 2's apparat). Eleven
   klikker paa en flaske, og den haelder sig selv i kolbens hals. Varmekappen
   taendes med et klik. Vaesken, farven, boblerne og dampen tegnes af koden.

   Fotoene (R27) er estersyntese's rundkolbe, svaler og varmekappe og kittets
   flaske, stativ og klemme (loeft-19-dec/kit). De er lavet uden gen 2's
   tegning som forlaeg. Geometrien er estersyntese's (sim_syntese.js).

     var lab = new NK.Lab({ kx: 440, flasker: [{ id, navn, etiket, x, vaeske }] })
     lab.vis(id)                    flasken kommer frem (R13)
     lab.haeld(id, efter)           flasken haelder sig i kolben
     lab.taend(efter)               varmekappen taendes
     lab.farve(til, sek)            vaesken skifter farve (permanganaten)
     lab.sted(id) / lab.hvad(pt)    "fl:<id>" og "kappe"
     lab.tegn(ctx, over)            alt, bag til forrest
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;
    var BORD = 372;
    var KAPPE = { b: 196 }; KAPPE.h = KAPPE.b * 178 / 420; KAPPE.y = BORD - KAPPE.h;
    var KOLBE = { b: 124 }; KOLBE.h = KOLBE.b * 547 / 360;
    KOLBE.y = KAPPE.y + 18 - KOLBE.h * 540 / 547;
    KOLBE.cy = KOLBE.y + KOLBE.h * 355 / 547; KOLBE.r = KOLBE.b * 175 / 360;
    KOLBE.hals = KOLBE.y + KOLBE.h * 14 / 547;
    var SV = { b: 56, mid: 10 };
    SV.top = 54.2; SV.bund = 81; SV.h = SV.top + SV.mid + SV.bund;
    SV.y = KOLBE.hals + 28 - SV.h;
    var FL = { b: 64 }; FL.s = FL.b / 90; FL.h = 166.5 * FL.s;

    /* Vaeskerne (farverne er pointen ved permanganaten, R4) */
    var V = {
        klar: "rgba(236, 238, 230, 0.78)",
        permanganat: "rgba(120, 28, 150, 0.9)",
        mangan: "rgba(238, 214, 224, 0.62)"
    };

    function Lab(opt) {
        this.kx = opt.kx;
        this.def = opt.flasker;
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil();
    }
    var P = Lab.prototype;
    Lab.BORD = BORD;
    Lab.V = V;
    Lab.FL = FL;

    P.nulstil = function () {
        this.koe.tom();
        this.fl = {};
        var mig = this;
        this.def.forEach(function (f) {
            mig.fl[f.id] = { id: f.id, navn: f.navn, etiket: f.etiket, vaeske: f.vaeske || V.klar, x: f.x, y: BORD - FL.h, rot: 0,
                             vis: false, a: 0, brugt: false, udsolgt: false };
        });
        this.niv = 0;
        this.vfarve = V.klar;
        this.koger = 0;
        this.damp = 0;
        this.straale = null;
        this.paa = false;
    };
    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) {
        this.t += dt;
        this.koe.opdater(dt);
        var mig = this;
        Object.keys(this.fl).forEach(function (k) {
            var f = mig.fl[k], m = f.vis ? 1 : 0;
            f.a += (m - f.a) * Math.min(1, dt * 4);
            if (Math.abs(f.a - m) < 0.01) f.a = m;
        });
    };
    P.spring = function () { this.koe.spring(); };

    /* ----- Tilstanden uden bevaegelse (opgaven er loest, eller trinet springes til) ----- */
    P.vis = function (id, nu) { var f = this.fl[id]; if (f) { f.vis = true; if (nu) f.a = 1; } };
    P.skjul = function (id) { var f = this.fl[id]; if (f) { f.vis = false; f.a = 0; } };
    P.saet = function (v) {
        if (v.niv !== undefined) this.niv = v.niv;
        if (v.farve) this.vfarve = v.farve;
        if (v.koger !== undefined) { this.koger = v.koger; this.damp = v.koger; this.paa = v.koger > 0; }
        if (v.brugt) { var mig = this; v.brugt.forEach(function (id) { if (mig.fl[id]) mig.fl[id].brugt = true; }); }
    };

    /* ----- Bevaegelserne ------------------------------------------------------------- */
    P.haeld = function (id, efter, dNiv) {
        var f = this.fl[id];
        if (!f || this.koe.gang()) return false;
        var mig = this, fra = { x: f.x, y: f.y }, kx = this.kx;
        var til = { x: kx, y: KOLBE.hals };
        var over = { x: til.x + 46, y: til.y - FL.h * 0.35, rot: -1.75 };
        /* Flasken gaar uden om svaleren: op foerst, saa ind over halsen */
        var n0 = this.niv, n1 = Math.min(0.62, this.niv + (dNiv === undefined ? 0.2 : dNiv));
        var farve = f.vaeske;
        this.koe.paa(0.9, function (u) { f.x = NK.lerp(fra.x, over.x, u); f.y = NK.lerp(fra.y, over.y, u); f.rot = NK.lerp(0, over.rot, u); })
            .paa(1.3, function (u, raa) {
                mig.straale = { x0: over.x - 40, y0: over.y + 8, x1: til.x, y1: til.y + 30, a: Math.sin(Math.PI * Math.min(1, raa * 1.1)), farve: farve };
                mig.niv = NK.lerp(n0, n1, raa);
                if (farve === V.permanganat) mig.vfarve = raa > 0.2 ? V.permanganat : mig.vfarve;
            }, function () { mig.straale = null; })
            .paa(0.9, function (u) { f.x = NK.lerp(over.x, fra.x, u); f.y = NK.lerp(over.y, fra.y, u); f.rot = NK.lerp(over.rot, 0, u); },
                 function () { f.brugt = true; if (efter) efter(); });
        return true;
    };
    P.taend = function (efter, sek) {
        var mig = this;
        this.paa = true;
        this.koe.paa(0.8, function (u) { mig.koger = Math.max(mig.koger, 0.5 * u); })
            .paa(sek || 1.4, function (u) { mig.koger = Math.max(mig.koger, 0.5 + 0.5 * u); mig.damp = Math.max(mig.damp, u); }, efter);
    };
    /* Vaesken skifter roligt farve (violet til naesten farveloes) */
    P.farve = function (til, sek, efter) {
        var mig = this, fra = this.vfarve;
        this.koe.paa(sek || 1.6, function (u) { mig.vfarveFra = fra; mig.vfarveTil = til; mig.vfarveU = u; },
            function () { mig.vfarve = til; mig.vfarveU = null; if (efter) efter(); });
    };

    /* ----- Steder og klik -------------------------------------------------------------- */
    P.sted = function (id) {
        var m = /^fl:(.+)$/.exec(id || "");
        if (m) {
            var f = this.fl[m[1]];
            if (!f) return null;
            return { x: f.x - FL.b / 2 - 6, y: f.y - 8, b: FL.b + 12, h: FL.h + 40 };
        }
        if (id === "kappe") return { x: this.kx - KAPPE.b / 2, y: KAPPE.y, b: KAPPE.b, h: KAPPE.h, side: "hoejre" };
        if (id === "kolbe") return { x: this.kx - KOLBE.r - 6, y: KOLBE.cy - KOLBE.r - 6, b: 2 * KOLBE.r + 12, h: 2 * KOLBE.r + 12 };
        return null;
    };
    P.kolbe = function () { return { x: this.kx, y: KOLBE.cy, r: KOLBE.r }; };

    /* ----- Tegning ---------------------------------------------------------------------- */
    function lys(ctx, paa) { if (paa) { ctx.shadowColor = "rgba(242, 197, 61, 0.95)"; ctx.shadowBlur = 18; } }

    function blandRgba(a, b, u) {
        var x = a.match(/[\d.]+/g).map(Number), y = b.match(/[\d.]+/g).map(Number);
        var r = [0, 1, 2, 3].map(function (i) { return x[i] + (y[i] - x[i]) * u; });
        return "rgba(" + Math.round(r[0]) + ", " + Math.round(r[1]) + ", " + Math.round(r[2]) + ", " + r[3].toFixed(3) + ")";
    }

    P.tegnFlaske = function (ctx, f, paa) {
        if (f.a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha *= f.a;
        if (f.rot === 0) H.skygge(ctx, f.x, BORD - 1, FL.b);
        ctx.translate(f.x, f.y + FL.h * 0.15);
        ctx.rotate(f.rot);
        ctx.translate(0, -FL.h * 0.15);
        lys(ctx, paa);
        /* Vaesken bag glasset (en brugt flaske har mindre tilbage) */
        var vt = f.rot === 0 ? (f.brugt ? 112 : 75.84) : 100;
        ctx.fillStyle = f.vaeske;
        ctx.fillRect(-FL.b / 2 + 6 * FL.s, vt * FL.s, FL.b - 12 * FL.s, (149 - vt) * FL.s);
        H.figur(ctx, "flaske", -FL.b / 2, 0, FL.b, FL.h, function (c, x, y, b, h) {
            c.strokeStyle = "rgba(220, 230, 240, 0.8)"; c.lineWidth = 2; c.strokeRect(x + 4, y + h * 0.3, b - 8, h * 0.68);
        });
        ctx.shadowBlur = 0;
        var e0 = 94.16 * FL.s, e1 = 131.27 * FL.s, px = 13;
        while (px > 9 && H.bredde(ctx, f.etiket, px, "700") > FL.b - 10) px -= 0.5;
        H.tekst(ctx, f.etiket, 0, (e0 + e1) / 2, px, "#14181f", "center", "700");
        ctx.restore();
        if (f.rot === 0 && f.y >= BORD - FL.h - 1) {
            H.skilt(ctx, f.navn, f.x, BORD + 16, f.navn.length > 12 ? 11 : (f.navn.length > 8 ? 12 : 13), null, f.a);
            if (f.udsolgt) {
                /* Butikkens seddel paa flasken: den kan ikke koebes */
                ctx.save();
                ctx.translate(f.x, BORD - FL.h * 0.45);
                ctx.rotate(-0.22);
                H.skilt(ctx, "udsolgt", 0, 0, 15, "spm", f.a);
                ctx.restore();
            }
        }
    };

    P.tegnStraale = function (ctx) {
        var r = this.straale;
        if (!r || r.a <= 0) return;
        ctx.save();
        ctx.globalAlpha = r.a;
        ctx.strokeStyle = r.farve;
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(r.x0, r.y0);
        ctx.quadraticCurveTo(r.x1 - 6, r.y0, r.x1, r.y1);
        ctx.stroke();
        ctx.restore();
    };

    P.tegnVaeske = function (ctx) {
        if (this.niv <= 0) return;
        var cx = this.kx, cy = KOLBE.cy, r = KOLBE.r - 3, yv = cy + r - 2 * r * this.niv;
        var farve = this.vfarveU !== null && this.vfarveU !== undefined ? blandRgba(this.vfarveFra, this.vfarveTil, this.vfarveU) : this.vfarve;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = farve;
        ctx.fillRect(cx - r, yv, 2 * r, cy + r - yv + 2);
        var g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
        g.addColorStop(0, "rgba(10, 14, 28, 0.25)"); g.addColorStop(0.3, "rgba(10, 14, 28, 0)");
        g.addColorStop(0.7, "rgba(10, 14, 28, 0)"); g.addColorStop(1, "rgba(10, 14, 28, 0.25)");
        ctx.fillStyle = g;
        ctx.fillRect(cx - r, yv, 2 * r, cy + r - yv + 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        var hb = Math.sqrt(Math.max(0, r * r - (yv - cy) * (yv - cy)));
        ctx.ellipse(cx, yv, hb, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
        /* Rolige bobler, mens der koges (R23) */
        if (this.koger > 0) {
            for (var i = 0; i < 9; i++) {
                var fase = (this.t * 0.35 + i * 0.113) % 1, by = cy + r * 0.85 - fase * (cy + r * 0.85 - yv);
                var bx = cx + ((((i * 37) % 19) / 19) * 2 - 1) * r * 0.55;
                ctx.beginPath();
                ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(255, 255, 255, " + (0.75 * this.koger).toFixed(3) + ")";
                ctx.stroke();
            }
        }
        ctx.restore();
    };

    P.tegnSvaler = function (ctx) {
        var im = H.bil("svaler"), x = this.kx - 31 * SV.b / 120, y = SV.y;
        if (!H.klar(im)) {
            ctx.strokeStyle = "rgba(220, 232, 240, 0.8)"; ctx.lineWidth = 2.5;
            ctx.strokeRect(this.kx - 9, y, 18, SV.h);
            return;
        }
        var W = im.naturalWidth, Hh = im.naturalHeight;
        var r0 = 125 / 717 * Hh, r1 = 530 / 717 * Hh;
        ctx.drawImage(im, 0, 0, W, r0, x, y, SV.b, SV.top);
        ctx.drawImage(im, 0, r0, W, r1 - r0, x, y + SV.top, SV.b, SV.mid);
        ctx.drawImage(im, 0, r1, W, Hh - r1, x, y + SV.top + SV.mid, SV.b, SV.bund);
    };

    /* Kold vand ind forneden og ud foroven (to roelige slanger bag ved) */
    P.tegnSlanger = function (ctx) {
        var x = this.kx - 31 * SV.b / 120, s = SV.b / 120;
        var tud = x + 112 * s, nedre = SV.y + SV.top + SV.mid + (555 - 530) * s, oevre = SV.y + 102 * s;
        ctx.save();
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        /* Blaa: koldt vand ind forneden. Roed: vand ud foroven (som i Estersyntese) */
        ctx.strokeStyle = "rgba(90, 150, 214, 0.9)";
        ctx.beginPath();
        ctx.moveTo(tud, nedre);
        ctx.bezierCurveTo(tud + 40, nedre, tud + 44, BORD - 40, tud + 58, BORD - 8);
        ctx.stroke();
        ctx.strokeStyle = "rgba(214, 120, 90, 0.85)";
        ctx.beginPath();
        ctx.moveTo(tud, oevre);
        ctx.bezierCurveTo(tud + 52, oevre, tud + 60, BORD - 60, tud + 74, BORD - 8);
        ctx.stroke();
        ctx.restore();
    };

    P.tegn = function (ctx, over) {
        var kx = this.kx, mig = this;
        /* Stativet og klemmen bag svaleren */
        var stang = kx - 112;
        H.labstativ(ctx, stang, 4, BORD, stang - 50, stang + 74, SV.y + 62, kx);
        this.tegnSlanger(ctx);
        /* Kolben, vaesken og varmekappen */
        H.skygge(ctx, kx, BORD - 1, KAPPE.b);
        this.tegnVaeske(ctx);
        H.figur(ctx, "rundkolbe", kx - KOLBE.b / 2, KOLBE.y, KOLBE.b, KOLBE.h, function (c) {
            c.strokeStyle = "rgba(220, 232, 240, 0.8)"; c.lineWidth = 2.5; c.beginPath(); c.arc(kx, KOLBE.cy, KOLBE.r, 0, Math.PI * 2); c.stroke();
        });
        /* Dampen i halsen og svaleren: svag og rolig, draaber loeber tilbage */
        if (this.damp > 0) {
            var yTop = SV.y + SV.top + SV.mid * (1 - 0.6 * this.damp);
            var g = ctx.createLinearGradient(0, KOLBE.cy - KOLBE.r * 0.2, 0, yTop);
            g.addColorStop(0, "rgba(255, 255, 255, " + (0.3 * this.damp).toFixed(3) + ")");
            g.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(kx - 6, yTop, 12, KOLBE.cy - KOLBE.r * 0.2 - yTop);
            for (var d = 0; d < 3; d++) {
                var fase = (this.t * 0.4 + d / 3) % 1, dy = NK.lerp(SV.y + SV.top + SV.mid * 0.6, KOLBE.cy - KOLBE.r * 0.3, fase);
                ctx.fillStyle = "rgba(230, 240, 250, " + (0.8 * this.damp).toFixed(3) + ")";
                ctx.beginPath();
                ctx.ellipse(kx + 2, dy, 2.2, 3, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.save();
        lys(ctx, over === "kappe");
        H.figur(ctx, "varmekappe", kx - KAPPE.b / 2, KAPPE.y, KAPPE.b, KAPPE.h, function (c, x, y, b, h) {
            c.fillStyle = "#3b4048"; c.fillRect(x, y, b, h);
        });
        ctx.restore();
        if (this.paa) {
            ctx.save();
            ctx.fillStyle = "rgba(255, 160, 40, " + (0.85 * Math.min(1, Math.max(0.4, this.koger * 2))).toFixed(3) + ")";
            ctx.shadowColor = "rgba(255, 150, 30, 0.9)";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(kx + KAPPE.b * 0.21, KAPPE.y + KAPPE.h * 0.52, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        this.tegnSvaler(ctx);
        H.skilt(ctx, "varmekappe", kx, BORD + 16, 13);
        H.skilt(ctx, "rundkolbe", kx - KOLBE.r - 30, KOLBE.y + 52, 13);
        H.skilt(ctx, "svaler", kx - 50, SV.y + SV.top + 14, 13);
        /* Flaskerne: den, der haeldes, tegnes sidst, saa den ligger foran kolben */
        var liste = Object.keys(this.fl).map(function (k) { return mig.fl[k]; });
        liste.sort(function (a, b) { return (a.rot !== 0) - (b.rot !== 0); });
        liste.forEach(function (f) { mig.tegnFlaske(ctx, f, over === "fl:" + f.id); });
        this.tegnStraale(ctx);
    };

    NK.Lab = Lab;
}());
