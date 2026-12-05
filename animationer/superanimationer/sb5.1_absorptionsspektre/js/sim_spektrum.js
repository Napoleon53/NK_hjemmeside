/* =====================================================================
   sim_spektrum.js - scenen paa fane 2 Spektret

   Runde T28 (5. dec. 2026). B5.2's absorptionsspektrum: Til venstre et
   lyst ark med spektret (absorbansen som funktion af bølgelængden,
   regnbuen under aksen). Til hoejre et spektrofotometer (lampe, kuvette og
   detektor, ChatGPT-figurerne fra spektro-figurer), og under det
   farvecirklen fra fane 1.

   Et klik paa spektrofotometeret maaler spektret fra 400 til 700 nm: en
   lodret streg gaar hen over arket, og lyset gennem kuvetten har farven
   ved bølgelængden. I Byg farven og spillet er der én top, som eleven
   traekker eller klikker paa plads. Opløsningens farve regnes af spektret
   (js/farve.js), saa glasset og skiltet altid passer til kurven.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.FARVE, Fa = NK.Farve;

    var ARK = { x: 14, y: 8, b: 752, h: 384 };
    var LAMPE = { x: 796, y: 44, h: 120 };
    LAMPE.b = LAMPE.h * H.MAAL.lampe.b / H.MAAL.lampe.h;
    var STRAALE_Y = LAMPE.y + H.MAAL.lampe.ly * LAMPE.h;
    var DET = { x: 1036, h: 120 };
    DET.b = DET.h * H.MAAL.detektor.b / H.MAAL.detektor.h;
    DET.y = STRAALE_Y - H.MAAL.detektor.sy * DET.h;
    var KUV = { cx: 972, h: 108 };
    KUV.y = STRAALE_Y - 0.56 * KUV.h;
    var SPEKTRO = { x: LAMPE.x - 6, y: LAMPE.y - 4, b: DET.x + DET.b - LAMPE.x + 12, h: LAMPE.h + 10 };
    var PAPIR = { x: 784, y: 206, b: 406, h: 186 };
    var CIRKEL = { cx: 900, cy: 299, R: 62, r: 44 };
    var TOP = { w: 30, h: 1.4 };

    /* Farvestofferne (B5.2 og opgaverne til B5.1). lmax er bogens tal, toppe er spektret,
       ring er stykket af farvecirklen med det absorberede lys og farven lige over for. */
    var STOF = {
        e129: { navn: "E129", toppe: [{ c: 509, w: 36, h: 1.3 }, { c: 445, w: 30, h: 0.4 }, { c: 320, w: 16, h: 0.45 }],
            lmax: 504, farve: "rød", ring: { fra: 152, til: 196, pil: 174 } },
        e133: { navn: "E133", toppe: [{ c: 630, w: 32, h: 1.25 }, { c: 412, w: 22, h: 0.12 }],
            lmax: 630, farve: "blå", ring: { fra: -10, til: 46, pil: 22 } },
        groen: { navn: "E102 og E133", toppe: [{ c: 427, w: 36, h: 1.15 }, { c: 630, w: 32, h: 1.25 }, { c: 412, w: 22, h: 0.12 }],
            lmax: null, farve: "grøn", navne: [{ t: "E102", l: 427, A: 1.15 }, { t: "E133", l: 630, A: 1.25 }] },
        byg: { navn: "Opløsningen", toppe: null, lmax: null, farve: null }
    };
    var RAEKKE = ["e129", "e133", "groen", "byg", "byg"];

    function Sim() {
        this.koe = new H.Koe();
        this.t = 0;
        this.bordY = 392;
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.nulstil = function (nr) {
        this.koe.tom();
        this.nr = nr || 0;
        this.stof = STOF[RAEKKE[this.nr] || "byg"];
        this.scan = null;          /* bølgelængden under maalingen */
        this.maalt = false;
        this.lmax = 0;             /* 0 intet, 1 "?", 2 tallet */
        this.farveVist = false;    /* kuvetten har sin farve */
        this.farveSpm = false;     /* "?" under kuvetten */
        this.cirkel = 0;
        this.kryds = null; this.pil = null; this.spmV = null; this.prik = null;
        this.navneSkjul = null;
        this.top = { l: 650 };
        this.greb = null;
        this.spil = null;
        if (this.stof === STOF.byg) { this.maalt = true; this.farveVist = true; this.cirkel = 1; }
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); };

    P.byg = function () { return this.stof === STOF.byg; };
    P.toppe = function () {
        if (!this.byg()) return this.stof.toppe;
        if (this.spil && !this.spil.dom) return [];
        return [{ c: this.top.l, w: TOP.w, h: TOP.h }];
    };
    P.A = function () { return H.A(this.toppe()); };
    /* λmax-skiltet staar lige til hoejre for toppen af kurven, saa det ikke daekker titlen */
    P.lmaxY = function () { return this.g.a2y(this.A()(this.stof.lmax)) - 16; };
    P.navn = function () { return Fa.navn(Fa.farve(this.toppe())).toLowerCase(); };

    /* ----- Maalingen ------------------------------------------------------------------- */
    P.maalSpektret = function () {
        var s = this;
        this.koe.tom();
        this.maalt = false;
        this.scan = 400;
        this.koe.paa(2.6, function (u, raa) { s.scan = 400 + 300 * raa; }, function () { s.scan = null; s.maalt = true; });
    };

    /* Farvecirklen: det absorberede lys (hvid ramme) og pilen tvaers over til "?" */
    P.visCirkel = function () {
        var r = this.stof.ring, s = this;
        this.cirkel = 1;
        this.kryds = { fra: r.fra, til: r.til };
        this.pil = { fra: r.pil, til: r.pil + 180, t: 0 };
        this.spmV = (r.pil + 180) % 360;
        this.koe.tom();
        this.koe.paa(1.0, function (u) { s.pil.t = u; });
    };
    P.visFarve = function () {
        this.farveVist = true;
        this.farveSpm = false;
        this.spmV = null;
        if (this.cirkel && this.stof.ring) this.prik = (this.stof.ring.pil + 180) % 360;
    };

    /* ----- Toppen, der kan traekkes (Byg farven) ------------------------------------------- */
    P.traekkes = function (id) { return id === "top"; };
    P.grib = function (id, pt) {
        var hx = this.g ? this.g.l2x(this.top.l) : pt.x;
        if (Math.abs(pt.x - hx) < 22) this.greb = { dx: hx - pt.x };
        else { this.greb = { dx: 0 }; this.flyt(id, pt); }
    };
    P.flyt = function (id, pt) {
        if (!this.g) return;
        this.top.l = Math.round(NK.klamp(this.g.x2l(pt.x + (this.greb ? this.greb.dx : 0)), 385, 715));
    };
    P.slip = function () { this.greb = null; };

    /* ----- Spillet Ram farven (R26) --------------------------------------------------------
       Kun farver, hvor pladsen lige over for i farvecirklen ligger inde i modellens omraade
       (orange er kun 20 nm bred og ligger i kanten, saa den er ikke med). */
    var MAAL_FARVER = ["gul", "rød", "lilla", "blå"];
    P.spilKlar = function () {
        this.nulstil(4);
        this.kryds = null; this.prik = null;
        this.spil = { maal: null, dom: null };
    };
    P.spilNy = function (nr) {
        if (!this.spil) this.spilKlar();
        var sp = this.spil, valg = MAAL_FARVER.filter(function (f) { return f !== sp.maal; });
        sp.maal = valg[Math.floor(Math.random() * valg.length)];
        sp.dom = null;
        this.kryds = null; this.prik = null;
        void nr;
    };
    P.spilKlik = function (pt) {
        var sp = this.spil;
        if (!sp || sp.dom || !this.g) return;
        this.top.l = Math.round(NK.klamp(this.g.x2l(pt.x), 385, 715));
        sp.dom = "?";
        var navn = this.navn(), ok = navn === sp.maal;
        sp.dom = ok ? "ok" : "nej";
        var tekst = "Toppen ved " + this.top.l + " nm gør opløsningen " + navn + ".";
        if (!ok) tekst += " En " + sp.maal + " opløsning absorberer lyset lige over for " + sp.maal + " i farvecirklen.";
        if (navn === "farveløs") tekst = "Toppen ved " + this.top.l + " nm ligger i kanten af det synlige lys, så opløsningen er næsten farveløs.";
        if (this.motor) this.motor.spilSvar(ok, tekst);
    };

    /* Fri leg: én top, der kan traekkes */
    P.friStart = function () { this.nulstil(3); };

    P.klik = function (id, pt) {
        if (id === "spektro") { this.maalSpektret(); return; }
        if (id === "graf") { this.spilKlik(pt); return; }
    };

    /* ----- Hvor tingene staar ------------------------------------------------------------ */
    P.sted = function (id) {
        if (id === "spektro") return { x: SPEKTRO.x, y: SPEKTRO.y, b: SPEKTRO.b, h: SPEKTRO.h, side: "under" };
        if (id === "top" && this.g) return { x: this.g.l2x(this.top.l) - 18, y: this.g.a2y(TOP.h) - 18, b: 36, h: 36, side: "hoejre" };
        if (id === "graf" && this.g) return { x: this.g.x0, y: this.g.y0, b: this.g.x1 - this.g.x0, h: this.g.y1 - this.g.y0 };
        if (id === "lmax" && this.g) return { x: this.g.l2x(this.stof.lmax || 500) + 4, y: this.lmaxY() - 16, b: 150, h: 32 };
        if (id === "farve") return { x: KUV.cx - 60, y: KUV.y + KUV.h + 32, b: 120, h: 26 };
        if (id === "modsat" && this.spmV !== null) { var p = H.cirkelPunkt(CIRKEL, this.spmV, (CIRKEL.R + CIRKEL.r) / 2); return { x: p.x - 12, y: p.y - 12, b: 24, h: 24 }; }
        return null;
    };
    P.hvad = function (pt) {
        if (H.inden(pt, SPEKTRO, 4)) return "spektro";
        if (this.g && this.byg()) {
            if (this.spil) return this.g.inde(pt) ? "graf" : null;
            var hx = this.g.l2x(this.top.l), hy = this.g.a2y(TOP.h);
            if (Math.abs(pt.x - hx) < 22 && Math.abs(pt.y - hy) < 22) return "top";
            if (this.g.inde(pt)) return "top";
        }
        return null;
    };

    /* ----- Tegningen --------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var st = this.stof, byg = this.byg(), sp = this.spil;
        var kurver = [];
        if (this.maalt || this.scan !== null) kurver.push({ A: this.A(), til: this.scan !== null ? this.scan : 700 });
        var visTop = byg && !(sp && !sp.dom);
        this.g = H.graf(ctx, ARK, { ymax: 1.5, kurver: kurver, scan: this.scan, skjult: !kurver.length && !byg,
            lmax: this.lmax && st.lmax ? { l: st.lmax } : null,
            titel: "Absorptionsspektrum for " + (byg ? "opløsningen" : st.navn),
            /* Grebet paa toppen staar der kun, naar toppen maa traekkes (R20) */
            haandtag: visTop && !sp && (!this.motor || this.motor.tillad("top")) ? { l: this.top.l, A: TOP.h, over: over === "top" || !!this.greb } : null });
        var g = this.g;
        if (this.lmax && st.lmax) {
            var xm = g.l2x(st.lmax), y = this.lmaxY();
            if (this.lmax === 1) {
                H.lmax(ctx, " =", xm + 12, y, 17, null, "left");
                H.spm(ctx, xm + 104, y, 16, 54);
            } else H.lmax(ctx, " = " + st.lmax + " nm", xm + 12, y, 16, "god", "left");
        }
        if (st.navne && this.maalt) st.navne.forEach(function (n) {
            H.skilt(ctx, n.t, g.l2x(n.l), g.a2y(n.A) - 22, 15);
        });
        if (sp && !sp.dom) H.tekst(ctx, "Klik der, hvor toppen skal stå", (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2, 22, "rgba(29, 36, 51, 0.35)", "center", "600");
        if (sp && sp.dom) {
            var x = g.l2x(this.top.l);
            /* Skiltet staar ved siden af toppen, saa det ikke daekker aksens titel */
            var hoejre = this.top.l < 620;
            H.skilt(ctx, this.top.l + " nm", x + (hoejre ? 58 : -58), g.a2y(TOP.h) + 6, 15, sp.dom === "ok" ? "god" : null);
        }
        this.tegnApparat(ctx, over);
        /* Farvecirklen */
        if (this.cirkel) {
            H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
            var kr = this.kryds;
            if (byg && visTop) { var v = H.tone(this.top.l); kr = { fra: v - 20, til: v + 20 }; }
            H.cirkel(ctx, CIRKEL, { kryds: kr ? [kr] : [], pil: this.pil, spm: this.spmV, prik: this.prik, nm: true, navne: this.navneSkjul || true });
            var tx = PAPIR.x + PAPIR.b - 16;
            H.tekst(ctx, "Farvecirklen", tx, PAPIR.y + 26, 17, F.TEKST, "right", "700");
            if (kr) {
                H.tekst(ctx, "Den hvide ramme er", tx, PAPIR.y + 120, 14, F.MAT, "right", "500");
                H.tekst(ctx, "det absorberede lys.", tx, PAPIR.y + 139, 14, F.MAT, "right", "500");
            }
        }
    };

    P.tegnApparat = function (ctx, over) {
        var st = this.stof, byg = this.byg(), sp = this.spil;
        H.tekst(ctx, "Spektrofotometer", SPEKTRO.x + SPEKTRO.b / 2, SPEKTRO.y - 16, 15, "#e9eef4", "center", "600");
        if (over === "spektro") {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
            ctx.lineWidth = 2;
            H.rundt(ctx, SPEKTRO.x, SPEKTRO.y + 4, SPEKTRO.b, SPEKTRO.h - 4, 10);
            ctx.stroke();
            ctx.restore();
        }
        if (this.scan !== null) H.straale(ctx, LAMPE.x + LAMPE.b - 8, STRAALE_Y, DET.x + 6, STRAALE_Y, H.lysCss(this.scan), 0.95, 5);
        H.figur(ctx, "lampe", LAMPE.x, LAMPE.y, LAMPE.b, LAMPE.h, kasse);
        H.figur(ctx, "detektor", DET.x, DET.y, DET.b, DET.h, kasse);
        /* Kuvetten med opløsningen: graa, til farven er fundet */
        var fc = this.farveVist ? H.glasFarve(this.toppe()) : "#9aa3ad";
        var fl = this.farveVist && this.navn() === "farveløs";
        H.glas(ctx, "kuvette", KUV.cx, KUV.y, KUV.h, { farve: fc, alfa: !this.farveVist ? 0.6 : (fl ? 0.8 : 0.92), niveau: 0.86 });
        var yl = KUV.y + KUV.h + 16;
        H.skilt(ctx, st.navn, KUV.cx, yl, 15);
        var y2 = yl + 28;
        if (this.farveSpm) H.spm(ctx, KUV.cx, y2, 15, 54);
        else if (byg && !(sp && !sp.dom)) H.skilt(ctx, "ser " + this.navn() + " ud", KUV.cx, y2, 15, "god");
        else if (!byg && this.farveVist) H.skilt(ctx, "ser " + st.farve + " ud", KUV.cx, y2, 15, "god");
    };
    function kasse(c, x, y, b, h) { c.fillStyle = "#3a3f49"; H.rundt(c, x, y, b, h, 6); c.fill(); }

    P.STOF = STOF;
    P.MAAL_FARVER = MAAL_FARVER;
    P.TOP = TOP;
    NK.SimSpektrum = Sim;
}());
