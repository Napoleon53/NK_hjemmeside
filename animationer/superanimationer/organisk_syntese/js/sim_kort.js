/* =====================================================================
   sim_kort.js - fane 2: Syntesekortet (gen 3, 19. dec. 2026)

   Bogens syntesekort (B4.7, figur b4-syntesekort) gjort levende. Kun de
   seks stofklasser, gen 2's fabrik bruger, er med: alken, alkohol, keton,
   aldehyd, carboxylsyre og ester, paa de samme pladser og med pilenes
   farver fra bogen (oxidation roed, addition groenblaa, kondensation blaa).
   Naar et stof er fundet, staar det i sin kasse med navn og zigzagformel,
   og pilene paa ruten lyser.

   Kun de kasser og pile, opgaven bruger, er paa kortet, og de kommer frem,
   naar kortet spoerger om dem (Niels 27. dec. 2026: "det kun være de
   nødvendige kort som er til stede"). Oeverst staar maalet.

   Til venstre er flaskerne og reaktoren (js/lab.js), og over kolben staar,
   hvilket forsoeg der er i gang: Butansyre er
   udsolgt (gen 2's butik: "Den lugter af opkast"), saa den laves ved at
   oxidere butan-1-ol med kaliumpermanganat. Vaesken er violet og bliver
   naesten farveloes, naar permanganaten er brugt. Butansyren renses, foer
   esteren laves i en ren kolbe, for vand forskyder ligevaegten.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, F = H.FARVE;
    var KX = 410;
    var POS = [38, 126, 222];
    var KORT = { x: 532, y: 6, b: 660, h: 386 };
    var KB = 236, KH = 74;
    var KOL = { A: 548, B: 938 };
    var RAEKKE = [16, 110, 204, 298];
    var KASSER = {
        keton:  { navn: "Keton", kol: "B", r: 0 },
        alkohol: { navn: "Alkohol", kol: "B", r: 1 },
        aldehyd: { navn: "Aldehyd", kol: "B", r: 2 },
        syre:   { navn: "Carboxylsyre", kol: "B", r: 3 },
        alken:  { navn: "Alken", kol: "A", r: 1 },
        ester:  { navn: "Ester", kol: "A", r: 3 }
    };
    var ROED = "#b4322a", TEAL = "#0f766e", BLAA = "#2546c4";
    /* Pilene: fra, til, farve, tekst (bogens ord) */
    var PILE = {
        sek:  { fra: "alkohol", til: "keton", farve: ROED, t: "oxidation", u: "sekundær alkohol" },
        prim: { fra: "alkohol", til: "aldehyd", farve: ROED, t: "oxidation", u: "primær alkohol" },
        ox2:  { fra: "aldehyd", til: "syre", farve: ROED, t: "oxidation" },
        add:  { fra: "alken", til: "alkohol", farve: TEAL, t: "addition", u: "af H₂O" },
        kond: { fra: "syre", til: "ester", farve: BLAA, t: "kondensation", u: "med alkohol", v: "vand fraspaltes" }
    };

    function kasse(id, o) {
        var k = KASSER[id], y = o.raekke && o.raekke[id] !== undefined ? o.raekke[id] : RAEKKE[k.r];
        return { x: KOL[k.kol], y: KORT.y + y, b: KB, h: KH };
    }

    function Sim() { this.nulstil(0); }
    var P = Sim.prototype;
    P.bordY = NK.Lab.BORD;

    P.nulstil = function (nr) {
        this.nr = nr;
        var o = this.o = D.KORT[nr];
        this.lab = new NK.Lab({ kx: KX, flasker: o.flasker.map(function (f, i) {
            return { id: f.id, navn: f.navn, etiket: f.etiket, x: POS[f.pos === undefined ? i : f.pos],
                     vaeske: f.id === "ox" ? NK.Lab.V.permanganat : undefined };
        }) });
        this.stof = {};               /* stofklasse -> navnet paa det stof, der staar i kassen */
        this.spm = null;              /* den kasse, kortet spoerger om */
        this.fremme = {};             /* kasserne, der er paa kortet */
        this.pile = {};               /* pilene, der er paa kortet */
        this.lys = {};                /* pilene paa ruten */
        this.udenKlasse = null;       /* en kasse, hvis stofklasse kortet spoerger om */
        this.forsoeg = null;          /* sedlen over kolben */
        this.lavet = {};              /* stoffer, der er lavet i kolben */
        this.leveret = false;
        this.steder = {};
        if (o.start) o.start(this);
    };
    P.faerdig = function (nr) {
        this.nulstil(nr);
        if (this.o.faerdig) this.o.faerdig(this);
        this.lab.spring();
    };

    /* ----- Det, scenen goer ------------------------------------------------------------- */
    P.saetStof = function (klasse, navn) { this.stof[klasse] = navn; };
    P.frem = function (kasser, pile) {
        kasser.forEach(function (id) { this.fremme[id] = true; }, this);
        (pile || []).forEach(function (id) { this.pile[id] = true; }, this);
    };
    P.vis = function (id) { this.lab.vis(id); };
    P.skjul = function (id) { this.lab.skjul(id); };
    P.naeste = function (liste) {
        for (var i = 0; i < liste.length; i++) if (!this.lab.fl[liste[i]].brugt) return "fl:" + liste[i];
        return null;
    };
    P.haeldt = function (liste) {
        var lab = this.lab;
        return liste.every(function (id) { return lab.fl[id].brugt; });
    };
    /* Haeld flasken i kolben. Naar den sidste flaske i handlingen er i, taendes
       varmen, og reaktionen koerer (efter) */
    P.klik = function (id) {
        var m = /^fl:(.+)$/.exec(id || ""), mig = this;
        if (id === "kolbe") { this.rens(); return; }
        if (!m) return;
        var t = H.trin(this), liste = t && t.flasker ? t.flasker : [];
        this.lab.haeld(m[1], function () {
            if (mig.haeldt(liste) && t.reaktion) mig.koer(t.reaktion);
        }, m[1] === "svovl" ? 0.04 : (m[1] === "ox" ? 0.3 : 0.18));
    };
    /* Reaktionen i kolben: varmen og en rolig farveaendring (oxidationen) */
    P.koer = function (r) {
        var mig = this, lab = this.lab;
        if (!lab.paa) lab.taend(null, 1.0);
        if (r.ox) lab.farve(NK.Lab.V.mangan, 2.4);
        else lab.koe.paa(2.0, null);
        lab.koe.paa(0.2, null, function () { mig.lavet[r.id] = true; if (r.efter) r.efter(mig); });
    };
    P.springKoer = function (r) {
        this.lab.saet({ koger: 1 });
        if (r.ox) this.lab.saet({ farve: NK.Lab.V.mangan });
        this.lavet[r.id] = true;
        if (r.efter) r.efter(this);
    };

    /* Kolben toemmes, og den rene carboxylsyre staar i en flaske */
    P.rens = function () {
        var mig = this, lab = this.lab;
        if (this.lavet.ren || lab.iGang()) return;
        this.skjul("alk"); this.skjul("ox");
        var n0 = lab.niv;
        lab.paa = false;
        lab.koe.paa(2.2, function (u) { lab.niv = n0 * (1 - u); lab.koger = lab.damp = 1 - u; },
            function () { mig.renKolbe(); mig.vis("ren"); })
            .paa(1.0, null, function () { mig.lavet.ren = true; });
    };
    P.renKolbe = function () {
        this.lab.saet({ niv: 0, koger: 0, farve: NK.Lab.V.klar });
    };

    P.iGang = function () { return this.lab.iGang(); };
    P.opdater = function (dt) { this.lab.opdater(dt); };

    /* ----- Musen ------------------------------------------------------------------------- */
    P.sted = function (id) {
        var s = this.lab.sted(id);
        if (s) return s;
        if (this.steder && this.steder[id]) return this.steder[id];
        return null;
    };
    P.hvad = function (pt) {
        var t = H.trin(this), el = t && t.type === "handling" ? (typeof t.el === "function" ? t.el(this) : t.el) : null;
        if (!el) return null;
        var s = this.sted(el);
        return s && H.inden(pt, s, 4) ? el : null;
    };

    /* ----- Tegning ------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        this.steder = {};
        this.tegnForsoeg(ctx);
        this.lab.tegn(ctx, over);
        this.tegnKort(ctx);
    };

    /* Sedlen over kolben: det forsoeg, der er i gang. Den kommer med den foerste flaske */
    P.tegnForsoeg = function (ctx) {
        var f = this.forsoeg;
        if (!f) return;
        H.papir(ctx, 14, 8, 258, 62);
        H.tekst(ctx, f.nr, 28, 28, 16, F.TEKST, "left", "700");
        H.tekst(ctx, f.t, 28, 51, 14, F.MAT, "left", "500");
    };

    /* Maalet staar oeverst paa kortet */
    P.tegnMaal = function (ctx) {
        var o = this.o, x = KORT.x + 18, y = KORT.y + 26, d = o.maal.split("(");
        var b = H.bredde(ctx, "Mål: ", 20, "700");
        H.tekst(ctx, "Mål:", x, y, 20, F.TEKST, "left", "700");
        if (d.length > 1) H.esterNavn(ctx, H.stort(d[0]), d[1].replace(")", ""), x + b, y, 20, 1, "left");
        else H.tekst(ctx, H.stort(o.maal), x + b, y, 20, F.TEKST, "left", "700");
        H.tekst(ctx, o.linje, x, y + 28, 14, F.MAT, "left", "500");
        /* Er der plads, staar maalet ogsaa som en stor zigzagformel */
        if (!this.stof.alken) {
            if (d.length > 1) H.farvet(ctx, H.mol(o.maal), KORT.x + 200, KORT.y + 162, 46, function (id) { return H.delAf(o.maal, id); }, { skrift: 21, linje: 3 });
            else H.zigzag(ctx, o.maal, KORT.x + 200, KORT.y + 190, 60, { skrift: 26, linje: 3.4 });
        }
        if (this.leveret) {
            ctx.save();
            ctx.translate(x + 330, y - 1);
            ctx.rotate(-0.1);
            ctx.strokeStyle = "#2b7d51";
            ctx.lineWidth = 2.5;
            H.rundt(ctx, -48, -15, 96, 30, 5);
            ctx.stroke();
            H.tekst(ctx, "Leveret", 0, 1, 17, "#2b7d51", "center", "700");
            ctx.restore();
        }
    };

    P.tegnKort = function (ctx) {
        var mig = this;
        H.papir(ctx, KORT.x, KORT.y, KORT.b, KORT.h);
        this.tegnMaal(ctx);
        Object.keys(PILE).forEach(function (id) { if (mig.pile[id]) mig.tegnPil(ctx, id); });
        Object.keys(KASSER).forEach(function (id) { if (mig.fremme[id]) mig.tegnKasse(ctx, id); });
    };

    P.tegnPil = function (ctx, id) {
        var p = PILE[id], a = kasse(p.fra, this.o), b = kasse(p.til, this.o), lyser = !!this.lys[id];
        var x1, y1, x2, y2, tx, ty, just;
        if (KASSER[p.fra].kol === KASSER[p.til].kol) {
            /* Lodret i kolonne B: pilen i venstre side, teksten til hoejre for den */
            x1 = x2 = a.x + 34;
            if (b.y < a.y) { y1 = a.y - 2; y2 = b.y + b.h + 2; } else { y1 = a.y + a.h + 2; y2 = b.y - 2; }
            tx = x1 + 14; ty = (y1 + y2) / 2; just = "left";
        } else {
            y1 = y2 = a.y + a.h / 2;
            if (b.x > a.x) { x1 = a.x + a.b + 2; x2 = b.x - 2; } else { x1 = a.x - 2; x2 = b.x + b.b + 2; }
            tx = (x1 + x2) / 2; ty = y1 - 16; just = "center";
        }
        ctx.save();
        if (lyser) { ctx.shadowColor = "rgba(242, 197, 61, 0.95)"; ctx.shadowBlur = 12; }
        ctx.strokeStyle = ctx.fillStyle = p.farve;
        ctx.globalAlpha = lyser ? 1 : 0.55;
        ctx.lineWidth = lyser ? 4.5 : 2.4;
        var dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, sp = lyser ? 15 : 12;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2 - ux * sp, y2 - uy * sp);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - ux * sp - uy * sp * 0.5, y2 - uy * sp + ux * sp * 0.5);
        ctx.lineTo(x2 - ux * sp + uy * sp * 0.5, y2 - uy * sp - ux * sp * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        var al = lyser ? 1 : 0.8;
        if (just === "left") {
            var tekst = p.t + (p.u ? ", " + p.u : "");
            H.tekst(ctx, tekst, tx, ty, 13, p.farve, "left", "700", al);
        } else {
            H.tekst(ctx, p.t, tx, ty, 14, p.farve, "center", "700", al);
            var u = id === "kond" && this.o.med ? this.o.med : p.u;
            if (u) H.tekst(ctx, u, tx, y1 + 16, 13, p.farve, "center", "500", al);
            if (p.v) H.tekst(ctx, p.v, tx, y1 + 33, 13, p.farve, "center", "500", al);
        }
    };

    P.tegnKasse = function (ctx, id) {
        var k = kasse(id, this.o), navn = this.stof[id], spm = this.spm === id, mig = this;
        var paaRute = Object.keys(this.lys).some(function (p) { return mig.lys[p] && (PILE[p].fra === id || PILE[p].til === id); });
        ctx.save();
        ctx.fillStyle = paaRute || navn ? "#eef6f3" : "#ffffff";
        H.rundt(ctx, k.x, k.y, k.b, k.h, 9);
        ctx.fill();
        ctx.strokeStyle = paaRute ? "#0f766e" : "#cfd8dc";
        ctx.lineWidth = paaRute ? 2.4 : 1.5;
        ctx.stroke();
        ctx.restore();
        if (this.udenKlasse === id) {
            this.steder.klasse = H.spm(ctx, k.x + 70, k.y + 18, 15, 112);
        } else {
            H.tekst(ctx, KASSER[id].navn, k.x + 12, k.y + 17, 15, F.TEKST, "left", "700");
            this.steder.klasse = this.steder.klasse || (id === "keton" ? { x: k.x + 8, y: k.y + 6, b: 120, h: 24 } : null);
            if (this.o.maalKasse === id) H.skilt(ctx, "mål", k.x + k.b - 26, k.y + 1, 12, "god");
        }
        if (spm) {
            this.steder[id] = H.spm(ctx, k.x + 78, k.y + 50, 18, 120);
        } else if (navn) {
            var farve = id === "alkohol" ? H.ALK : (id === "syre" ? H.SYRE : F.TEKST);
            var px = 16;
            while (px > 12 && H.bredde(ctx, navn, px, "700") > 128) px -= 0.5;
            H.tekst(ctx, navn, k.x + 12, k.y + 50, px, farve, "left", "700");
            this.steder[id] = { x: k.x + 6, y: k.y + 36, b: 136, h: 28 };
            /* Zigzagformlen til hoejre i kassen */
            var mol = null;
            try { mol = H.mol(navn); } catch (e) { mol = null; }
            if (mol) {
                var g = H.zigzag(null, navn, 0, 0, 16, { skrift: 12, linje: 1.6 });
                var s = Math.min(16, 16 * 84 / Math.max(1, g.x1 - g.x0), 16 * 50 / Math.max(1, g.y1 - g.y0));
                H.zigzag(ctx, navn, k.x + k.b - 50, k.y + k.h / 2 + 4, s, { skrift: Math.max(10, s * 0.75), linje: 1.6 });
            }
        }
    };

    NK.SimKort = Sim;
    NK.SimKort.PILE = PILE;
}());
