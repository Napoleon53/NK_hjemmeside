/* =====================================================================
   sim_hverdag.js - fane 3 "Grundstof eller ion?"

   Ny 5. dec. 2026. Kemibogen C 2.2 "Grundstof eller ion?": I hverdagen
   siger man natrium, calcium, kalium og fluor, men kemisk set er det
   ioner. To opstillinger (R14: ét skift):
     "hylde"  - varerne fra bogens tabel (ChatGPT-figurer med tomme
                etiketter) og en lup, der viser partiklerne i varen.
                Kuglerne har "?", til eleven har svaret.
     "kugler" - bogens figur ion-stoerrelse.svg: atom og ion side om
                side, og udfordringen med den ukendte ion.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var LUP = { x: 1030, y: 178, r: 142 };
    var BUND = 368;
    var NA = { atom: { x: 160, y: 196, r: 66 }, ion: { x: 410, y: 196, r: 46 } };
    var CL = { atom: { x: 720, y: 196, r: 48 }, ion: { x: 970, y: 196, r: 68 } };
    var UK = { x: 420, y: 206, r: 50 }, UKATOM = { x: 800, y: 206, r: 64 };
    var FILM = 1.2;

    function SimHverdag() {
        this.bordY = 372;
        this.nulstil(0, null, { slags: "hylde", ting: [] });
    }
    var P = SimHverdag.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.slags = this.o.slags || "hylde";
        this.ting = this.o.ting || [];
        this.lup = null;            /* navnet paa den vare, luppen viser */
        this.lupVist = {};          /* varer, hvis ioner er navngivet */
        this.skilt = null;          /* teksten paa skiltet under luppen */
        this.skiltSpm = false;
        this.film = 0;
        this.filmT = 0;
        this.filmHvad = null;
        this.na = "atom"; this.cl = "atom";
        this.naSvar = this.clSvar = false;
        this.ukVist = false; this.ukAtom = false;
        this.spm = null;
        this.froe = H.froe(7 + nr);
        this.prik = [];
        /* Faste pladser spredt i luppen; kuglerne vugger kun lidt (R23) */
        var PL = [[-70, -58], [8, -84], [76, -42], [-88, 22], [2, 8], [74, 50], [-24, 82]];
        for (var i = 0; i < PL.length; i++) this.prik.push({ x: PL[i][0], y: PL[i][1], f: this.froe() * 6.28, v: 0.5 + this.froe() * 0.4 });
    };

    P.tingen = function (navn) { return this.ting.filter(function (t) { return t.navn === navn; })[0] || null; };
    P.kasse = function (t) {
        var m = H.MAAL[t.navn], b = t.h * m[0] / m[1];
        return { x: t.cx - b / 2, y: BUND - t.h, b: b, h: t.h };
    };

    /* ----- Handlingerne -------------------------------------------------------------------- */
    P.aabnLup = function (navn) {
        if (this.lup === navn) return;
        this.lup = navn;
        this.film = 0.9; this.filmHvad = "lup"; this.filmT = 0;
        this.skilt = null;
    };
    P.klik = function (id) {
        if (id && id.indexOf("ting-") === 0) this.aabnLup(id.slice(5));
        if (id === "na-atom" && this.na === "atom") { this.na = "ion"; this.film = FILM; this.filmHvad = "na"; this.filmT = 0; }
        if (id === "cl-atom" && this.cl === "atom") { this.cl = "ion"; this.film = FILM; this.filmHvad = "cl"; this.filmT = 0; }
    };
    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) {
        if (this.film > 0) { this.film = Math.max(0, this.film - dt); this.filmT += dt; }
        this.tid = (this.tid || 0) + dt;
    };

    /* ----- Musen --------------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var i;
        if (this.slags === "hylde") {
            for (i = 0; i < this.ting.length; i++) if (this.ting[i].klik !== false && H.inde(pt, this.kasse(this.ting[i]))) return "ting-" + this.ting[i].navn;
            return null;
        }
        if (Math.hypot(pt.x - NA.atom.x, pt.y - NA.atom.y) < NA.atom.r + 6) return "na-atom";
        if (Math.hypot(pt.x - CL.atom.x, pt.y - CL.atom.y) < CL.atom.r + 6) return "cl-atom";
        return null;
    };
    function cirkel(c, m, side) { return { x: c.x - c.r - m, y: c.y - c.r - m, b: 2 * (c.r + m), h: 2 * (c.r + m), side: side || "over" }; }
    P.sted = function (id) {
        if (id && id.indexOf("ting-") === 0) {
            var t = this.tingen(id.slice(5));
            if (!t) return null;
            var k = this.kasse(t);
            return { x: k.x, y: k.y, b: k.b, h: k.h, side: "over" };
        }
        if (id === "lup") return cirkel(LUP, -40);
        if (id === "skilt") return { x: LUP.x - 120, y: LUP.y + LUP.r - 2, b: 240, h: 30 };
        if (id === "na-atom") return cirkel(NA.atom, 2);
        if (id === "cl-atom") return cirkel(CL.atom, 2);
        if (id === "na-ion") return { x: NA.ion.x - 60, y: NA.ion.y + 80, b: 120, h: 30 };
        if (id === "cl-ion") return { x: CL.ion.x - 60, y: CL.ion.y + 80, b: 120, h: 30 };
        if (id === "uk") return cirkel(UK, 0);
        return null;
    };

    /* ----- Tegningen ----------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        if (this.slags === "hylde") this.tegnHylde(ctx, tid, over);
        else this.tegnKugler(ctx, tid, over);
    };

    P.tegnHylde = function (ctx, tid, over) {
        var mig = this;
        this.ting.forEach(function (t) {
            var k = H.figur(ctx, t.navn, t.cx, BUND, t.h, over === "ting-" + t.navn);
            var e = H.etiketKasse(t.navn, k);
            if (t.etiket && e) {
                var d = t.etiket.split("|"), px = Math.min(18, e.h / (d.length + 0.8));
                d.forEach(function (l, i) {
                    var p = px;
                    while (p > 9 && H.bredde(ctx, l, p, "700") > e.b - 10) p -= 0.5;
                    H.tekst(ctx, l, e.x + e.b / 2, e.y + e.h / 2 + (i - (d.length - 1) / 2) * px * 1.25, p, "#3d3a32", "center", i === 0 ? "700" : "500");
                });
            }
            if (t.navn === "tandpasta" && t.etiket) {
                ctx.save();
                ctx.translate(k.x + 0.5 * k.b, k.y + 0.37 * k.h);
                ctx.rotate(0.41);
                H.tekst(ctx, t.etiket, 0, 0, 17, "#2f5f88", "center", "700");
                ctx.restore();
            }
            if (t.skilt) H.skilt(ctx, t.skilt, t.cx, BUND - t.h - 22, 15, null);
        });
        if (!this.lup) return;
        var tg = this.tingen(this.lup), kk = tg ? this.kasse(tg) : null;
        var aab = this.filmHvad === "lup" && this.film > 0 ? H.ease(this.filmT / 0.9) : 1;
        var r = LUP.r * (0.25 + 0.75 * aab);
        /* Keglen fra varen til luppen */
        if (kk) {
            var fx = kk.x + kk.b * 0.75, fy = kk.y + kk.h * 0.35;
            var vv = Math.atan2(LUP.y - fy, LUP.x - fx), dv = Math.asin(Math.min(0.99, r / Math.hypot(LUP.x - fx, LUP.y - fy)));
            ctx.save();
            ctx.fillStyle = "rgba(255, 248, 225, 0.10)";
            ctx.strokeStyle = "rgba(255, 248, 225, 0.35)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            var L = Math.sqrt(Math.max(0, Math.pow(Math.hypot(LUP.x - fx, LUP.y - fy), 2) - r * r));
            ctx.lineTo(fx + L * Math.cos(vv - dv), fy + L * Math.sin(vv - dv));
            ctx.lineTo(fx + L * Math.cos(vv + dv), fy + L * Math.sin(vv + dv));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(fx, fy, 5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 248, 225, 0.6)";
            ctx.fill();
            ctx.restore();
        }
        /* Luppen */
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "#f6f4ee";
        ctx.fill();
        ctx.clip();
        if (aab >= 1 && tg) {
            var vist = this.lupVist[this.lup], q = vist ? tg.q : null, t2 = this.tid || 0;
            this.prik.forEach(function (p) {
                var x = LUP.x + p.x + 7 * Math.sin(t2 * p.v + p.f), y = LUP.y + p.y + 6 * Math.cos(t2 * p.v * 0.8 + p.f);
                H.kugle(ctx, tg.ion, q, x, y, 24, {});
            });
        }
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = "#cfd5dd";
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = "#7d8794";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        if (aab >= 1) {
            if (this.skiltSpm) H.spm(ctx, LUP.x - 110, LUP.y + LUP.r - 2, 220, 30, 18);
            else if (this.skilt) H.skilt(ctx, this.skilt, LUP.x, LUP.y + LUP.r + 14, 16, "ok", 220);
        }
        void mig;
    };

    function pil(ctx, x1, x2, y) {
        ctx.save();
        ctx.strokeStyle = "#2b313c";
        ctx.fillStyle = "#2b313c";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - 10, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - 12, y - 6); ctx.lineTo(x2 - 12, y + 6); ctx.closePath(); ctx.fill();
        ctx.restore();
    }
    function stiplCirkel(ctx, x, y, r, farve) {
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = farve || "rgba(110, 118, 130, 0.8)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    P.tegnKugler = function (ctx, tid, over) {
        H.papir(ctx, 24, 22, 1152, 340);
        var u;
        if (this.o.udfordring) {
            H.skilt(ctx, "12 protoner og 10 elektroner", UK.x, UK.y - UK.r - 40, 17, null);
            H.kugle(ctx, "Mg²⁺", this.ukVist ? 2 : null, UK.x, UK.y, UK.r, { px: 24 });
            H.tekst(ctx, this.ukVist ? "magnesiumion" : "ukendt ion", UK.x, UK.y + UK.r + 26, 17, F.TEKST, "center", "500");
            if (this.ukAtom) {
                H.kugle(ctx, "Mg", 0, UKATOM.x, UKATOM.y, UKATOM.r, { px: 26 });
                stiplCirkel(ctx, UKATOM.x, UKATOM.y, UK.r, "rgba(192, 57, 43, 0.7)");
                H.tekst(ctx, "magnesiumatom", UKATOM.x, UKATOM.y + UKATOM.r + 26, 17, F.TEKST, "center", "500");
            }
            return;
        }
        /* Skillelinjen mellem natrium og chlor */
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(120, 110, 90, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(575, 40); ctx.lineTo(575, 345); ctx.stroke();
        ctx.restore();
        /* Natrium */
        H.kugle(ctx, "Na", 0, NA.atom.x, NA.atom.y, NA.atom.r, { px: 28, lys: over === "na-atom" });
        H.tekst(ctx, "natriumatom", NA.atom.x, NA.atom.y + NA.atom.r + 26, 17, F.TEKST, "center", "500");
        pil(ctx, NA.atom.x + NA.atom.r + 18, NA.ion.x - NA.atom.r - 14, NA.atom.y);
        if (this.na === "ion") {
            u = this.filmHvad === "na" && this.film > 0 ? H.ease(this.filmT / FILM) : 1;
            stiplCirkel(ctx, NA.ion.x, NA.ion.y, NA.atom.r);
            H.kugle(ctx, "Na⁺", 1, NA.ion.x, NA.ion.y, NA.atom.r + (NA.ion.r - NA.atom.r) * u, { px: 24 });
            this.tegnElektron(ctx, NA.atom.x + NA.atom.r * 0.7, NA.atom.y - NA.atom.r * 0.7, NA.atom.x + 70, NA.atom.y - 130, u);
            H.tekst(ctx, "natriumion", NA.ion.x, NA.ion.y + NA.atom.r + 26, 17, F.TEKST, "center", "500");
        } else H.stiplet(ctx, NA.ion.x - NA.atom.r, NA.ion.y - NA.atom.r, 2 * NA.atom.r, 2 * NA.atom.r, null, true);
        /* Chlor */
        H.kugle(ctx, "Cl", 0, CL.atom.x, CL.atom.y, CL.atom.r, { px: 26, lys: over === "cl-atom" });
        H.tekst(ctx, "chloratom", CL.atom.x, CL.atom.y + CL.ion.r + 26, 17, F.TEKST, "center", "500");
        if (this.naSvar || this.cl === "ion" || this.o.clVist) {
            pil(ctx, CL.atom.x + CL.atom.r + 30, CL.ion.x - CL.ion.r - 14, CL.atom.y);
            if (this.cl === "ion") {
                u = this.filmHvad === "cl" && this.film > 0 ? H.ease(this.filmT / FILM) : 1;
                H.kugle(ctx, "Cl⁻", -1, CL.ion.x, CL.ion.y, CL.atom.r + (CL.ion.r - CL.atom.r) * u, { px: 26 });
                stiplCirkel(ctx, CL.ion.x, CL.ion.y, CL.atom.r, "rgba(255, 255, 255, 0.85)");
                if (u < 1) this.tegnElektron(ctx, CL.atom.x + 40, CL.atom.y - 140, CL.atom.x + CL.atom.r * 0.6, CL.atom.y - CL.atom.r * 0.6, u);
                H.tekst(ctx, "chloridion", CL.ion.x, CL.ion.y + CL.ion.r + 26, 17, F.TEKST, "center", "500");
            } else H.stiplet(ctx, CL.ion.x - CL.atom.r, CL.ion.y - CL.atom.r, 2 * CL.atom.r, 2 * CL.atom.r, null, true);
        }
        if (this.naSvar) H.skilt(ctx, "blev mindre", NA.ion.x, 54, 16, "ok");
        if (this.clSvar) H.skilt(ctx, "blev større", CL.ion.x, 54, 16, "ok");
    };

    P.tegnElektron = function (ctx, x1, y1, x2, y2, u) {
        var x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
        H.ladningKugle(ctx, x, y, 11, "e");
        H.tekst(ctx, "e⁻", x + 18, y - 10, 15, F.AN_K, "left", "700");
    };

    P.tilstandTekst = function () { return this.slags + " lup=" + this.lup + " na=" + this.na + " cl=" + this.cl; };

    NK.SimHverdag = SimHverdag;
}());
