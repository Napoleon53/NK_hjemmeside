/* =====================================================================
   sim_lys.js - scenen paa fane 1 Farven (B5.1 Lys og farver)

   Runde T28 (5. dec. 2026). Bogens figurer gjort levende:
     * Opgave 1: lommelygten sender hvidt lys gennem et prisme, og de seks
       farver lander paa skalaen med det synlige lys (lys-spektrum).
     * Opgave 2: hvidt lys gennem rød saft hen til øjet (lys-absorption).
     * Opgave 3-4: permanganat og kobber(II)sulfat med farvecirklen
       (farvecirkel og bogens eksempel med kobber(II)sulfat).
   Lommelygten, prismet, glassene, øjet er ChatGPT-figurer (R27). Straalerne,
   vaesken, skalaen og farvecirklen tegnes her.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.FARVE;

    var Y0 = 205, DY = [-20, -12, -4, 4, 12, 20];
    var LAMPE = { x: 18, b: 232 };
    LAMPE.h = LAMPE.b * H.MAAL.lommelygte.h / H.MAAL.lommelygte.b;
    LAMPE.y = Y0 - LAMPE.h / 2;
    var LINSE = LAMPE.x + LAMPE.b - 4;
    var PRISME = { x: 352, y: 136, b: 150 };
    var DY_PRISME = -56;       /* lygten og prismet staar hoejere end glasset, saa vifte og skala fylder scenen */
    PRISME.h = PRISME.b * H.MAAL.prisme.h / H.MAAL.prisme.b;
    var STRIP = { x: 545, y: 296, b: 640 };
    var GLAS_X = 470;
    var OEJE = { x: 654, y: 0, b: 176 };
    OEJE.h = OEJE.b * H.MAAL.oeje.h / H.MAAL.oeje.b;
    OEJE.y = Y0 - OEJE.h / 2;
    var PUPIL = { x: OEJE.x + OEJE.b * 0.5, y: Y0 };
    var FREM = 640;            /* det lys, der slipper igennem, staar mellem glasset og oejet */
    var PAPIR = { x: 852, y: 8, b: 338, h: 384 };
    var CIRKEL = { cx: 1021, cy: 206, R: 104, r: 74 };

    /* Hvor straalerne rammer og forlader prismet (venstre og hoejre flade ved hoejden y) */
    function prismeInd(y) { var a = PRISME.x + PRISME.b / 2; return a - (y - PRISME.y) / PRISME.h * (PRISME.b / 2); }
    function prismeUd(y) { var a = PRISME.x + PRISME.b / 2; return a + (y - PRISME.y) / PRISME.h * (PRISME.b / 2); }

    /* Stofferne i glasset. abs er de straaler, der bliver absorberet. */
    var STOF = {
        saft: { navn: "Rød saft", glas: "drikkeglas", h: 200, farve: "rgba(206, 32, 52, 0.82)", abs: ["violet", "blaa", "groen"], ser: "rød" },
        permanganat: { navn: "Permanganat", glas: "baegerglas", h: 172, farve: "rgba(128, 30, 168, 0.86)", abs: ["groen"], ser: "lilla",
            kryds: { fra: 98, til: 150 }, krav: ["grøn"], fra: 124, til: 304 },
        kobbersulfat: { navn: "Kobber(II)sulfat", glas: "baegerglas", h: 172, farve: "rgba(38, 160, 196, 0.8)", abs: ["orange", "roed"], ser: "turkis",
            kryds: { fra: -12, til: 46 }, krav: ["rød", "orange"], fra: 17, til: 197 }
    };

    function Sim() {
        this.koe = new H.Koe();
        this.t = 0;
        this.bordY = 392;
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.nulstil = function (nr) {
        this.koe.tom();
        this.nr = nr;
        this.lys = { a: 0, b: 0 };
        this.oejeBlink = 0;
        this.opst = nr === 0 ? "prisme" : "glas";
        this.bordY = nr === 0 ? 215 : 310;         /* prismet og glasset staar paa bordet */
        this.stof = [null, STOF.saft, STOF.permanganat, STOF.kobbersulfat][nr] || STOF.saft;
        this.farveVist = nr === 1;                 /* saften er rød fra start; de andre er "?" */
        this.abs = null; this.frem = null; this.ser = null;     /* etiketterne: null, "?" eller teksten */
        this.uv = "usynligt"; this.uvSpm = false;
        this.mark = null;                          /* { l, svar } paa skalaen */
        this.cirkel = 0;                           /* 0 skjult, 1 vist */
        this.kryds = null; this.pil = null; this.prik = null; this.spmV = null;
        this.klikOk = false;
        this.fejlKlik = null;
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) {
        this.t += dt;
        this.koe.opdater(dt);
        if (this.oejeBlink > 0) this.oejeBlink = Math.max(0, this.oejeBlink - dt);
    };

    /* ----- Handlingerne ------------------------------------------------------------------ */
    P.taend = function () {
        var s = this;
        this.lys = { a: 0, b: 0 };
        this.koe.tom();
        this.koe.paa(0.9, function (u) { s.lys.a = u; })
            .paa(1.3, function (u) { s.lys.b = u; });
    };
    P.lyser = function () { return this.lys.b >= 1; };

    /* Et klik i farvecirklen: det absorberede lys (R11: svar med haenderne) */
    P.klikRing = function (pt) {
        var v = H.cirkelTone(CIRKEL, pt, 10), st = this.stof;
        if (v === null || this.klikOk) return;
        var navn = H.toneNavn(v);
        if (st.krav.indexOf(navn) >= 0) { this.findAbs(); return; }
        this.fejlKlik = v;
        var tekst = "Du klikkede på " + navn + ". Find " + (st.krav.length > 1 ? "orange og rød" : "grøn") + " i ringen. Det er det lys, der stopper i glasset.";
        if (this.motor) this.motor.sceneFejl(tekst);
    };
    P.findAbs = function () {
        this.kryds = this.stof.kryds;
        this.klikOk = true;
        this.fejlKlik = null;
    };
    /* Pilen tvaers over cirklen */
    P.tvaers = function () {
        var s = this;
        this.pil = { fra: this.stof.fra, til: this.stof.til, t: 0 };
        this.spmV = this.stof.til;
        this.koe.tom();
        this.koe.paa(1.0, function (u) { s.pil.t = u; });
    };
    P.vis = function () {
        this.prik = this.stof.til;
        this.spmV = null;
        this.farveVist = true;
        this.ser = "ser " + this.stof.ser + " ud";
    };

    P.klik = function (id, pt) {
        if (id === "lygte") { this.taend(); return; }
        if (id === "ring") { this.klikRing(pt); return; }
        if (id === "oeje") { this.oejeBlink = 0.35; }
    };

    /* ----- Hvor tingene staar ------------------------------------------------------------ */
    P.glasKasse = function () {
        var st = this.stof, M = H.MAAL[st.glas], b = st.h * M.b / M.h;
        return { x: GLAS_X - b / 2, y: 305 - st.h, b: b, h: st.h };
    };
    P.sted = function (id) {
        if (id === "lygte") return { x: LAMPE.x, y: LAMPE.y - 4 + this.dy(), b: LAMPE.b, h: LAMPE.h + 8, side: "under" };
        if (id === "ring") return { x: CIRKEL.cx - CIRKEL.R - 52, y: CIRKEL.cy - CIRKEL.R - 28, b: CIRKEL.R * 2 + 104, h: CIRKEL.R * 2 + 56, side: "under" };
        if (id === "m650") return { x: this.strip.l2x(650) - 40, y: STRIP.y - 82, b: 80, h: 26 };
        if (id === "uv") return { x: STRIP.x, y: STRIP.y, b: 78, h: 34 };
        if (id === "abs") return { x: GLAS_X - 110, y: 52, b: 220, h: 26 };
        if (id === "frem") return { x: FREM - 110, y: 265, b: 220, h: 26 };
        if (id === "modsat") { var p = H.cirkelPunkt(CIRKEL, this.stof.til, (CIRKEL.R + CIRKEL.r) / 2); return { x: p.x - 14, y: p.y - 14, b: 28, h: 28 }; }
        if (id === "ser") return { x: PUPIL.x - 80, y: 119, b: 160, h: 26 };
        return null;
    };
    P.hvad = function (pt) {
        this.musPt = pt;
        if (H.inden(pt, this.sted("lygte"), 6)) return "lygte";
        if (this.cirkel && H.cirkelTone(CIRKEL, pt, 10) !== null) return "ring";
        if (this.opst === "glas" && H.inden(pt, { x: OEJE.x, y: OEJE.y, b: OEJE.b, h: OEJE.h }, 4)) return "oeje";
        return null;
    };

    P.dy = function () { return this.opst === "prisme" ? DY_PRISME : 0; };

    /* ----- Tegningen --------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        this.strip = this.strip || { l2x: function () { return 0; } };
        if (this.opst === "prisme") this.tegnPrisme(ctx); else this.tegnGlas(ctx, over);
        ctx.save();
        ctx.translate(0, this.dy());
        /* Lygten er spaendt fast i et stativ */
        H.stativ(ctx, LAMPE.x + 74, LAMPE.y - 34, this.bordY - 2 - this.dy(), 150);
        H.figur(ctx, "lommelygte", LAMPE.x, LAMPE.y, LAMPE.b, LAMPE.h, function (c, x, y, b, h) {
            c.fillStyle = "#2b2f36"; H.rundt(c, x, y + h * 0.2, b, h * 0.6, 8); c.fill();
        });
        if (this.lys.a > 0) {
            ctx.save();
            /* Skaeret i linsen */
            ctx.globalAlpha = Math.min(1, this.lys.a * 3);
            var gl = ctx.createRadialGradient(LINSE + 2, Y0, 2, LINSE + 2, Y0, 40);
            gl.addColorStop(0, "rgba(255, 255, 255, 0.95)"); gl.addColorStop(0.3, "rgba(255, 252, 238, 0.4)"); gl.addColorStop(1, "rgba(255, 250, 230, 0)");
            ctx.fillStyle = gl;
            ctx.beginPath(); ctx.arc(LINSE + 2, Y0, 40, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        ctx.restore();
        if (this.cirkel) this.tegnCirkel(ctx, over);
    };

    /* Opgave 1: prismet og skalaen */
    P.tegnPrisme = function (ctx) {
        var s = this, ya = Y0 + 2;
        this.strip = H.strip(ctx, STRIP, { uv: this.uvSpm ? "" : this.uv, ir: "usynligt", moerk: true });
        if (this.uvSpm) H.spm(ctx, STRIP.x + 39, STRIP.y + 17, 18);
        /* Det hvide lys ind i prismet (lygten og prismet er flyttet DY_PRISME op) */
        ctx.save();
        ctx.translate(0, DY_PRISME);
        var xi = prismeInd(ya), xu = prismeUd(ya + 6);
        if (this.lys.a > 0) {
            var xa = LINSE + (xi - LINSE) * this.lys.a;
            H.straale(ctx, LINSE, ya, xa, ya, "#ffffff", 0.95, 9);
            if (this.lys.a >= 1) H.straale(ctx, xi, ya, xu, ya + 6, "#ffffff", 0.55, 7);
        }
        if (this.lys.b > 0) {
            H.STRAALER.forEach(function (st) {
                var x2 = s.strip.l2x(st.l), y2 = STRIP.y - DY_PRISME;
                H.straale(ctx, xu, ya + 6, xu + (x2 - xu) * s.lys.b, ya + 6 + (y2 - ya - 6) * s.lys.b, st.css, 1, 3.5);
            });
        }
        if (NK.Fotorum) NK.Fotorum.skygge(ctx, PRISME.x + PRISME.b / 2, PRISME.y + PRISME.h, PRISME.b * 1.05);
        H.figur(ctx, "prisme", PRISME.x, PRISME.y, PRISME.b, PRISME.h, function (c, x, y, b, h) {
            c.strokeStyle = "rgba(210, 235, 235, 0.8)"; c.lineWidth = 3;
            c.beginPath(); c.moveTo(x + b / 2, y); c.lineTo(x + b, y + h); c.lineTo(x, y + h); c.closePath(); c.stroke();
        });
        if (this.lys.b >= 1) H.tekst(ctx, "hvidt lys", (LINSE + xi) / 2, Y0 - 30, 17, "#e9eef4", "center", "700");
        ctx.restore();
        if (this.mark) {
            var xm = this.strip.l2x(this.mark.l);
            if (this.mark.l < 400) {
                /* Under skalaen: ▲ og bølgelængden */
                ctx.save();
                ctx.fillStyle = "#e9eef4";
                ctx.beginPath(); ctx.moveTo(xm, STRIP.y + 36); ctx.lineTo(xm - 8, STRIP.y + 49); ctx.lineTo(xm + 8, STRIP.y + 49); ctx.closePath(); ctx.fill();
                ctx.restore();
                H.skilt(ctx, this.mark.l + " nm", xm, STRIP.y + 66, 15);
            } else {
                H.mark(ctx, xm, STRIP.y - 2, this.mark.l + " nm", 15, null, undefined, "#e9eef4");
                if (this.mark.svar) H.skilt(ctx, this.mark.svar, xm, STRIP.y - 69, 16, "god");
                else H.spm(ctx, xm, STRIP.y - 69, 16, 50);
            }
        }
    };

    /* Opgave 2-4: glasset, øjet og etiketterne */
    P.tegnGlas = function (ctx, over) {
        var s = this, st = this.stof, k = this.glasKasse();
        var ind = H.glas(ctx, st.glas, GLAS_X, k.y, st.h, { niveau: st.glas === "drikkeglas" ? 0.86 : 0.8, farve: st.farve, spm: !this.farveVist, alfa: 1 });
        var xg0 = ind.x0, xg1 = ind.x1;
        /* Straalerne */
        if (this.lys.a > 0) {
            H.STRAALER.forEach(function (str, i) {
                var y = Y0 + DY[i], x2 = LINSE + (xg0 - LINSE) * s.lys.a;
                H.straale(ctx, LINSE, y, x2, y, str.css, 1, 4.5);
                if (s.lys.a < 1) return;
                var absorberes = st.abs.indexOf(str.id) >= 0;
                if (absorberes) H.straaleUd(ctx, xg0, y, xg0 + (xg1 - xg0) * 0.75, str.css, 0.95, 4.5);
                else if (s.lys.b > 0) {
                    /* Gennem glasset, ud mod øjet og ind i pupillen */
                    var xk = 600, u = s.lys.b, xe = xg0 + (PUPIL.x - xg0) * u;
                    var x3 = Math.min(xe, xk);
                    H.straale(ctx, xg0, y, x3, y, str.css, 0.9, 4.5);
                    if (xe > xk) {
                        var v = (xe - xk) / (PUPIL.x - xk);
                        H.straale(ctx, xk, y, xk + (PUPIL.x - xk) * v, y + (PUPIL.y + DY[i] * 0.15 - y) * v, str.css, 0.9, 4.5);
                    }
                }
            });
        }
        /* Glassets navn under glasset (R21) */
        H.skilt(ctx, st.navn, GLAS_X, 326, 17);
        /* Øjet */
        ctx.save();
        if (this.oejeBlink > 0) { ctx.translate(0, Y0); ctx.scale(1, 0.25 + 0.75 * Math.abs(this.oejeBlink / 0.35 - 0.5) * 2); ctx.translate(0, -Y0); }
        H.figur(ctx, "oeje", OEJE.x, OEJE.y, OEJE.b, OEJE.h, function (c, x, y, b, h) {
            c.fillStyle = "#f4efe8"; c.beginPath(); c.ellipse(x + b / 2, y + h / 2, b / 2, h / 2, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = "#4b6c8c"; c.beginPath(); c.arc(x + b * 0.4, y + h / 2, h * 0.32, 0, Math.PI * 2); c.fill();
        });
        ctx.restore();
        /* Etiketterne som i bogens figur */
        if (this.abs) {
            H.tekst(ctx, "bliver absorberet", GLAS_X, 92, 16, "#e9eef4", "center", "500");
            if (this.abs === "?") H.spm(ctx, GLAS_X, 65, 17, 60); else H.tekst(ctx, this.abs, GLAS_X, 65, 18, "#ffffff", "center", "700");
        }
        if (this.frem) {
            H.tekst(ctx, "slipper igennem", FREM, 302, 16, "#e9eef4", "center", "500");
            if (this.frem === "?") H.spm(ctx, FREM, 278, 17, 60); else H.tekst(ctx, this.frem, FREM, 278, 18, "#ffffff", "center", "700");
        }
        if (this.ser) H.tekst(ctx, this.ser, PUPIL.x, 132, 18, "#7fe0a8", "center", "700");
        void over;
    };

    P.tegnCirkel = function (ctx, over) {
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        H.tekst(ctx, "Farvecirklen", PAPIR.x + PAPIR.b / 2, PAPIR.y + 24, 18, F.TEKST, "center", "700");
        var ov = null;
        if (over === "ring" && this.musPt) ov = H.cirkelTone(CIRKEL, this.musPt, 10);
        H.cirkel(ctx, CIRKEL, { kryds: this.kryds ? [this.kryds] : [], pil: this.pil, prik: this.prik, spm: this.spmV,
            over: ov, navne: this.navneSkjul || null });
        if (this.fejlKlik !== null && this.fejlKlik !== undefined) {
            var p = H.cirkelPunkt(CIRKEL, this.fejlKlik, (CIRKEL.R + CIRKEL.r) / 2);
            H.tekst(ctx, "✕", p.x, p.y, 20, "#ffffff", "center", "700");
        }
        H.tekst(ctx, "Tallene i ringen er bølgelængder i nm.", PAPIR.x + PAPIR.b / 2, PAPIR.y + 48, 14, F.MAT, "center", "500");
    };

    P.CIRKEL = CIRKEL;
    P.STOF = STOF;
    NK.SimLys = Sim;
}());
