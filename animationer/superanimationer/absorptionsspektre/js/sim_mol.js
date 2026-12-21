/* =====================================================================
   sim_mol.js - scenen paa fane 3 Konjugeringen og fane 4 Chromoforen

   Runde T28 (5. dec. 2026). Til venstre et lyst ark med molekylet som
   zigzagformel (js/molekyle.js) og under det bjaelken "Absorberer mest
   ved" fra bogens figur konjugering (UV til venstre, synligt lys til
   hoejre). Til hoejre et baegerglas med opløsningens farve. Det
   konjugerede system har en groen stribe som i T7.1 og T7.2.

   Eleven klikker paa bindinger og grupper i molekylet. Hvilke klik der er
   rigtige, bestemmer trinet med sim.regel (se data_konj.js og
   data_chrom.js). Farven regnes af spektret: kaederne og lycopen af de
   konjugerede systemer (polyenernes toppe i js/farve.js), de andre
   molekyler af tabelvaerdierne i D.CH.

   Runde T28b (5. dec. 2026, Niels: "det er lidt svært at gætte om det er
   orange eller gul med 11 bindinger. Måske skal man lige have adgang til
   en farvecirkel her. (også fane 4)"): I scenerne med et spoergsmaal om
   farven staar baegerglasset hoejere og mindre, og farvecirklen fra fane 1
   staar under det. Den kommer frem i det trin, der spoerger om lyset
   eller farven (R13). Under spoergsmaalet er den uden markeringer, og
   efter svaret viser den det absorberede lys og farven lige over for.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.FARVE, Fa = NK.Farve, M = NK.Mol, D = NK.Data;

    var ARK = { x: 14, y: 8, b: 812, h: 384 };
    var ARK_FULD = { x: 14, y: 8, b: 1172, h: 384 };
    var GLAS = { cx: 1012, y: 74, h: 196 };
    /* Scener med farvecirklen: glasset oeverst og cirklen paa et lille ark under det */
    var GLAS_C = { cx: 1012, y: 6, h: 150 };
    var PAPIR_C = { x: 836, y: 226, b: 352, h: 166 };
    var CIRKEL_C = { cx: 952, cy: 309, R: 52, r: 35 };
    var STRIBE = "rgba(52, 168, 98, 0.34)";
    var VALGT = "rgba(52, 168, 98, 0.55)";
    var GRAA = "rgba(120, 128, 140, 0.35)";
    var GUL = "rgba(242, 197, 61, 0.75)";
    var ORANGE = "#e07b12";
    var KAEDE_S = 32;            /* fast bindingslaengde for kaeden, saa den ikke zoomer */

    /* Scenerne. konj: fane 3, chrom: fane 4. Hver opgave har sin. */
    var SCENER = {
        konj: [
            { mols: [{ id: "butadien", navn: "buta-1,3-dien", r: { x: 330, y: 44, b: 520, h: 140 }, maks: 76 },
                     { id: "pentadien", navn: "penta-1,4-dien", r: { x: 330, y: 214, b: 520, h: 140 }, maks: 76 }], fuld: true },
            { kaede: 2, glas: "kaede", cirkel: true },
            { mols: [{ id: "lycopen", navn: "lycopen", r: { x: 36, y: 54, b: 768, h: 170 }, maks: 40 }], glas: "lycopen", tomat: true }
        ],
        chrom: [
            { mols: [{ id: "stilben", navn: "stilben", ch: "stilben", r: { x: 60, y: 44, b: 720, h: 210 }, maks: 58 }], glas: "ch", antalY: 226, cirkel: true },
            { mols: [{ id: "smoergult", navn: "smørgult", ch: "smoergult", r: { x: 40, y: 44, b: 760, h: 210 }, maks: 54 }], glas: "ch", cirkel: true },
            { mols: [{ id: "indigo", navn: "indigo", ch: "indigo", r: { x: 60, y: 40, b: 720, h: 220 }, maks: 58 }], glas: "ch", cirkel: true },
            { mols: [{ id: "betacaroten", navn: "β-caroten", ch: "betacaroten", r: { x: 40, y: 60, b: 1120, h: 250 }, maks: 46 }], fuld: true },
            { mols: [{ id: "allura", navn: "E129", ch: "allura", r: { x: 50, y: 34, b: 740, h: 240 }, maks: 48 }], glas: "ch" }
        ]
    };

    function chData(id) {
        for (var i = 0; i < D.CH.length; i++) if (D.CH[i].id === id) return D.CH[i];
        return null;
    }

    /* Spektret af et molekyle: summen af de konjugerede systemers toppe */
    function toppeAf(konj) {
        var t = [];
        konj.systemer.forEach(function (s) { t = t.concat(Fa.polyenToppe(s.dob.length)); });
        return t;
    }
    /* Stort forbogstav, men ikke i β-caroten (et stort β ligner et B) */
    function stort(t) { return /^[a-zæøå]/.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

    /* Bogens tal i figuren konjugering: 217, 334, 413 og 470 nm (modellen giver 469,5 for 11) */
    function lTekst(l) { return Math.abs(l - 469.5) < 0.6 ? 470 : Math.round(l); }
    function lmaxAf(konj) { return konj.stoerst ? Fa.polyenMax(konj.stoerst) : 0; }

    /* De chromofore grupper: benzenringe (seks bindinger, tre dobbelte) og de andre dobbeltbindinger */
    function grupper(mol) {
        var ringe = {}, g = [], iRing = {};
        mol.bindinger.forEach(function (b, i) {
            if (!b.c) return;
            var k = Math.round(b.c.x * 100) + "," + Math.round(b.c.y * 100);
            (ringe[k] = ringe[k] || []).push(i);
        });
        Object.keys(ringe).forEach(function (k) {
            var l = ringe[k], nd = l.filter(function (i) { return mol.bindinger[i].o === 2; }).length;
            if (l.length === 6 && nd === 3) { g.push({ ring: true, bi: l }); l.forEach(function (i) { iRing[i] = true; }); }
        });
        mol.bindinger.forEach(function (b, i) { if (b.o === 2 && !iRing[i]) g.push({ ring: false, bi: [i] }); });
        return g;
    }

    function Sim(slags) {
        this.slags = slags;
        this.koe = new H.Koe();
        this.t = 0;
        this.bordY = 392;
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.nulstil = function (nr) {
        this.koe.tom();
        this.nr = nr || 0;
        var sc = this.sc = SCENER[this.slags][this.nr] || SCENER[this.slags][0];
        var mig = this;
        this.mols = (sc.mols || []).map(function (o) { return mig.nyMol(o); });
        this.n = sc.kaede || 0;
        if (this.n) this.saetKaede(this.n, true);
        this.pm = false;            /* + og - ved kaeden */
        this.bar = null;            /* { l, foer, spm } */
        this.glasVis = false;
        this.glasSpm = false;
        this.antal = null;          /* null, "?" eller teksten under molekylet */
        this.regel = null;          /* trinets klik: function (sim, hit) -> "ok" | tekst */
        this.fejl = null;           /* { mi, bi, ai, t } det forkerte klik, roedt et sekund */
        this.ok = {};               /* det, trinets klik har fundet */
        this.status = [null, null]; /* skiltene til hoejre for molekylerne paa opgave 1 (fane 3) */
        this.cirkelVis = false;     /* farvecirklen under glasset (scener med cirkel: true) */
        this.cirkelSvar = false;    /* cirklen viser det absorberede lys og farven lige over for */
        this.cirkelPil = 1;
    };
    P.glasSted = function () { return this.sc.cirkel ? GLAS_C : GLAS; };
    /* Efter svaret: den hvide ramme om det absorberede lys, og pilen gaar over til farven */
    P.visCirkelSvar = function () {
        var s = this;
        this.cirkelVis = true;
        this.cirkelSvar = true;
        this.cirkelPil = 0;
        this.koe.paa(0.9, function (u) { s.cirkelPil = u; });
    };

    P.nyMol = function (o) {
        var m = M.byg(o.id);
        var d = o.ch ? chData(o.ch) : null;
        return { o: o, m: m, navn: o.navn, konj: M.konjugering(m), stribe: false, valgt: {}, graa: {}, gule: {}, atomer: {}, ch: d, grupper: grupper(m), fundet: {} };
    };

    /* Kaeden H(CH=CH)nH med n konjugerede dobbeltbindinger */
    P.saetKaede = function (n, straks) {
        var s = this;
        this.n = NK.klamp(n, 1, 14);
        var m = M.byg("polyen", this.n);
        this.mols = [{ o: { id: "polyen", navn: "kæden", r: null }, m: m, navn: "kæden", konj: M.konjugering(m), stribe: true, valgt: {}, graa: {}, gule: {}, atomer: {}, grupper: [], fundet: {} }];
        var maal = Fa.polyenMax(this.n);
        if (!this.bar) return;
        if (straks) { this.bar.l = maal; return; }
        var fra = this.bar.l;
        this.koe.tom();
        this.koe.paa(0.6, function (u) { s.bar.l = fra + (maal - fra) * u; });
    };
    P.plus = function () { if (this.n < 14) { if (this.bar) this.bar.foer = Fa.polyenMax(this.n); this.saetKaede(this.n + 1); } };
    P.minus = function () { if (this.n > 1) { if (this.bar) this.bar.foer = Fa.polyenMax(this.n); this.saetKaede(this.n - 1); } };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) {
        this.t += dt;
        this.koe.opdater(dt);
        if (this.fejl) { this.fejl.t += dt; if (this.fejl.t > 1.4) this.fejl = null; }
    };

    /* ----- Farven ---------------------------------------------------------------------- */
    P.toppe = function () {
        var mo = this.mols[0];
        if (!mo) return [];
        if (mo.ch) return mo.ch.toppe || Fa.polyenToppe(mo.ch.polyen || 1);
        return toppeAf(mo.konj);
    };
    P.lmax = function () {
        var mo = this.mols[0];
        if (!mo) return 0;
        if (mo.ch) return mo.ch.lmax;
        return lmaxAf(mo.konj);
    };
    P.navn = function () { return Fa.navn(Fa.farve(this.toppe())).toLowerCase(); };
    P.visBar = function (spm) { this.bar = { l: this.lmax(), foer: null, spm: !!spm }; };

    /* ----- Klik i molekylet ------------------------------------------------------------- */
    P.vis = function (mi) {
        var mo = this.mols[mi];
        if (!mo) return null;
        if (mo.o.id === "polyen") return { s: KAEDE_S, ox: 60, oy: 128 };
        return M.pasning(mo.m, mo.o.r, mo.o.maks);
    };
    P.ramme = function (mi) {
        var mo = this.mols[mi];
        if (!mo) return null;
        if (mo.o.id === "polyen") {
            var bx = (2 * this.n - 1) * KAEDE_S * Math.cos(Math.PI / 6);
            return { x: 46, y: 100, b: Math.max(60, bx + 28), h: 56 };
        }
        var v = this.vis(mi), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        mo.m.atomer.forEach(function (a) {
            var p = M.P(v, a);
            x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
        });
        var l = v.s * 0.55;
        return { x: x0 - l - 12, y: y0 - l, b: x1 - x0 + 2 * l + 24, h: y1 - y0 + 2 * l };
    };
    P.ramt = function (pt) {
        for (var mi = 0; mi < this.mols.length; mi++) {
            var mo = this.mols[mi], v = this.vis(mi);
            var ai = M.atomVed(mo.m, v, pt);
            if (ai !== null) return { mi: mi, ai: ai };
            var bi = M.bindingVed(mo.m, v, pt, false);
            if (bi !== null) return { mi: mi, bi: bi };
        }
        return null;
    };
    P.klikMol = function (pt) {
        var h = this.ramt(pt);
        if (!h) { if (this.motor) this.motor.sceneFejl("Klik direkte på en binding i molekylet."); return; }
        if (!this.regel) return;
        var svar = this.regel(this, h);
        if (svar && svar !== "ok") {
            this.fejl = { mi: h.mi, bi: h.bi, ai: h.ai, t: 0 };
            if (this.motor) this.motor.sceneFejl(svar);
        }
    };

    /* Hjaelpere til reglerne */
    P.gruppeAf = function (mi, bi) {
        var g = this.mols[mi].grupper;
        for (var i = 0; i < g.length; i++) if (g[i].bi.indexOf(bi) >= 0) return i;
        return -1;
    };
    P.vaelgGruppe = function (mi, gi) {
        var mo = this.mols[mi];
        mo.fundet[gi] = true;
        mo.grupper[gi].bi.forEach(function (bi) { mo.valgt[bi] = VALGT; });
    };
    P.antalFundet = function (mi) { return Object.keys(this.mols[mi].fundet).length; };
    P.alleGrupper = function (mi) {
        var mo = this.mols[mi];
        for (var gi = 0; gi < mo.grupper.length; gi++) this.vaelgGruppe(mi, gi);
    };
    /* De dobbeltbindinger, der ikke er konjugerede med andre (systemer med én) */
    P.isolerede = function (mi) {
        var mo = this.mols[mi];
        return mo.konj.systemer.filter(function (s) { return s.dob.length === 1; }).map(function (s) { return s.dob[0]; });
    };
    P.laengst = function (mi) { return this.mols[mi].konj.stoerst; };
    /* Dibrom adderes til dobbeltbindingen bi */
    P.brom = function (mi, bi) {
        var mo = this.mols[mi];
        if (!mo.m.addérBrom(bi)) return false;
        mo.konj = M.konjugering(mo.m);
        delete mo.graa[bi];
        if (this.bar) {
            var s = this, fra = this.bar.l, maal = this.lmax();
            this.bar.foer = fra;
            this.koe.tom();
            this.koe.paa(0.6, function (u) { s.bar.l = fra + (maal - fra) * u; });
        }
        return true;
    };
    /* Dobbeltbindingerne langs den lange raekke i lycopen (fra enden) */
    P.raekke = function (mi) {
        var mo = this.mols[mi];
        return M.langs(mo.m, mo.konj.systemer[0]);
    };

    P.klik = function (id, pt) {
        if (id === "plus") { this.plus(); return; }
        if (id === "minus") { this.minus(); return; }
        if (/^mol\d$/.test(id)) { this.klikMol(pt); return; }
    };

    /* ----- Fri leg (fane 3): kaeden med + og - ---------------------------------------------- */
    P.friStart = function () {
        if (this.slags !== "konj") return;
        this.nulstil(1);
        this.pm = true;
        this.visBar();
        this.saetKaede(8, true);
        this.glasVis = true;
        this.cirkelVis = true;
    };

    /* ----- Hvor tingene staar ------------------------------------------------------------ */
    var KNAP = { minus: { x: 196, y: 196, b: 44, h: 40 }, plus: { x: 614, y: 196, b: 44, h: 40 } };
    P.barSted = function () {
        var a = this.sc.fuld ? ARK_FULD : ARK;
        return { x: a.x + 170, y: 318, b: a.b - 210 };
    };
    P.sted = function (id) {
        if (id === "plus" || id === "minus") { var k = KNAP[id]; return { x: k.x, y: k.y, b: k.b, h: k.h, side: "under" }; }
        var m = /^mol(\d)$/.exec(id || "");
        if (m) { var r = this.ramme(+m[1]); return r ? { x: r.x, y: r.y, b: r.b, h: r.h, side: "under" } : null; }
        if (id === "farve") { var gs = this.glasSted(); return { x: gs.cx - 70, y: gs.y + gs.h + 44, b: 140, h: 28 }; }
        if (id === "antal") return { x: 300, y: this.sc.antalY || 262, b: 240, h: 30 };
        if (id === "lmax" && this.bar) { var bs = this.barSted(); return { x: bs.x, y: bs.y - 44, b: bs.b, h: 30 }; }
        return null;
    };
    P.hvad = function (pt) {
        this.musPt = pt;
        var friKaede = this.n && (this.pm || (this.motor && this.motor.erFri && this.motor.erFri()));
        if (friKaede) {
            if (H.inden(pt, KNAP.plus, 4)) return "plus";
            if (H.inden(pt, KNAP.minus, 4)) return "minus";
        }
        var h = this.ramt(pt);
        if (h) return "mol" + h.mi;
        return null;
    };

    /* ----- Tegningen --------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var sc = this.sc, ark = sc.fuld ? ARK_FULD : ARK, mig = this;
        H.papir(ctx, ark.x, ark.y, ark.b, ark.h);
        this.mols.forEach(function (mo, mi) { mig.tegnMol(ctx, mo, mi, over); });
        if (this.slags === "konj" && this.nr === 0) this.tegnStatus(ctx);
        if (this.n) this.tegnKaede(ctx, over);
        if (this.antal) {
            var a = this.sted("antal");
            if (this.antal === "?") {
                H.spm(ctx, a.x + 22, a.y + a.h / 2, 17, 40);
                H.tekst(ctx, "konjugerede dobbeltbindinger", a.x + 50, a.y + a.h / 2, 17, F.TEKST, "left", "600");
            } else H.skilt(ctx, this.antal, a.x + a.b / 2 + 40, a.y + a.h / 2, 17, "god");
        }
        if (this.bar) this.tegnBar(ctx);
        if (sc.glas && this.glasVis) this.tegnGlas(ctx);
        if (sc.cirkel && (this.cirkelVis || H.fri(this))) this.tegnCirkel(ctx);
    };

    /* Farvecirklen fra fane 1 under glasset. Under spoergsmaalet er den uden markeringer (R13). */
    P.tegnCirkel = function (ctx) {
        H.papir(ctx, PAPIR_C.x, PAPIR_C.y, PAPIR_C.b, PAPIR_C.h);
        var l = this.bar ? this.bar.l : this.lmax(), kr = null, prik = null, pil = null;
        if ((this.cirkelSvar || H.fri(this)) && l >= 400 && this.navn() !== "farveløs") {
            var v = H.tone(l);
            kr = { fra: v - 20, til: v + 20 };
            pil = { fra: v, til: v + 180, t: H.fri(this) ? 1 : this.cirkelPil };
            if (pil.t >= 0.999) prik = (v + 180) % 360;
        }
        H.cirkel(ctx, CIRKEL_C, { kryds: kr ? [kr] : [], pil: pil, prik: prik, nm: false, navne: true });
        var tx = PAPIR_C.x + PAPIR_C.b - 16;
        H.tekst(ctx, "Farvecirklen", tx, PAPIR_C.y + 26, 17, F.TEKST, "right", "700");
        if (kr) {
            H.tekst(ctx, "Den hvide ramme er", tx, PAPIR_C.y + 74, 14, F.MAT, "right", "500");
            H.tekst(ctx, "det absorberede lys.", tx, PAPIR_C.y + 93, 14, F.MAT, "right", "500");
        }
    };

    P.tegnMol = function (ctx, mo, mi, over) {
        var v = this.vis(mi), baand = {}, marker = {}, k;
        if (mo.stribe) mo.konj.systemer.forEach(function (s) {
            if (s.dob.length < 2) return;
            s.dob.concat(s.enkelt).forEach(function (bi) { baand[bi] = STRIBE; });
        });
        for (k in mo.graa) baand[k] = GRAA;
        for (k in mo.valgt) marker[k] = mo.valgt[k];
        for (k in mo.gule) marker[k] = mo.gule[k];
        if (this.fejl && this.fejl.mi === mi && this.fejl.bi !== undefined) marker[this.fejl.bi] = "rgba(196, 50, 40, " + (0.7 * (1 - this.fejl.t / 1.4)) + ")";
        /* Musen over en binding */
        var ov = null;
        if (over === "mol" + mi && this.musPt) { var h = this.ramt(this.musPt); if (h && h.mi === mi && h.bi !== undefined) ov = h.bi; }
        M.tegn(ctx, mo.m, v, { farve: F.TEKST, lyst: true, baand: baand, marker: marker, over: ov, bredde: Math.max(2, v.s * 0.075) });
        if (ov !== null) {
            var b = mo.m.bindinger[ov], p = M.P(v, mo.m.atomer[b.a]), q = M.P(v, mo.m.atomer[b.b]);
            ctx.save();
            ctx.strokeStyle = "rgba(224, 169, 26, 0.55)";
            ctx.lineCap = "round";
            ctx.lineWidth = v.s * 0.5;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            ctx.restore();
        }
        /* Grupper med etiket, der er fundet (hjaelpegruppen, SO3-) */
        var mig = this;
        Object.keys(mo.atomer).forEach(function (ai) {
            var r = M.etiketKasse(mo.m, v, +ai);
            ctx.save();
            ctx.strokeStyle = mo.atomer[ai];
            ctx.lineWidth = 3;
            H.rundt(ctx, r.x - 3, r.y - 3, r.b + 6, r.h + 6, 6);
            ctx.stroke();
            ctx.restore();
        });
        if (this.fejl && this.fejl.mi === mi && this.fejl.ai !== undefined) {
            var r2 = M.etiketKasse(mo.m, v, this.fejl.ai);
            ctx.save();
            ctx.strokeStyle = "rgba(196, 50, 40, " + (0.85 * (1 - this.fejl.t / 1.4)) + ")";
            ctx.lineWidth = 3;
            H.rundt(ctx, r2.x - 3, r2.y - 3, r2.b + 6, r2.h + 6, 6);
            ctx.stroke();
            ctx.restore();
        }
        void mig;
        /* Navnet over molekylet (ikke paa opgave 1 paa fane 3, hvor det staar til venstre) */
        if (!(this.slags === "konj" && this.nr === 0) && mo.o.id !== "polyen") {
            var a = this.sc.fuld ? ARK_FULD : ARK;
            H.tekst(ctx, stort(mo.navn), a.x + 22, a.y + 26, 19, F.TEKST, "left", "700");
        }
    };

    /* Opgave 1 paa fane 3: navnene til venstre og skiltene til hoejre */
    P.tegnStatus = function (ctx) {
        var mig = this;
        this.mols.forEach(function (mo, mi) {
            var r = mo.o.r, y = r.y + r.h / 2;
            H.tekst(ctx, stort(mo.navn), 60, y, 22, F.TEKST, "left", "700");
            var st = mig.status[mi];
            if (st === "?") H.spm(ctx, 1010, y, 20, 60);
            else if (st) H.skilt(ctx, st, 1010, y, 18, mi === 0 ? "god" : null);
        });
        ctx.save();
        ctx.strokeStyle = F.LINJE;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(40, 199); ctx.lineTo(1160, 199); ctx.stroke();
        ctx.restore();
    };

    P.tegnKaede = function (ctx, over) {
        var friKaede = this.pm || (this.motor && this.motor.erFri && this.motor.erFri());
        var y = KNAP.plus.y + KNAP.plus.h / 2;
        var t = this.n + (this.n === 1 ? " dobbeltbinding" : " konjugerede dobbeltbindinger");
        H.tekst(ctx, t, (KNAP.minus.x + KNAP.minus.b + KNAP.plus.x) / 2, y, 18, F.TEKST, "center", "700");
        if (!friKaede) return;
        var mig = this;
        ["minus", "plus"].forEach(function (id) {
            var k = KNAP[id], slukket = (id === "minus" && mig.n <= 1) || (id === "plus" && mig.n >= 14);
            ctx.save();
            ctx.globalAlpha *= slukket ? 0.35 : 1;
            ctx.fillStyle = over === id ? "#ffe18a" : "#f4efe1";
            H.rundt(ctx, k.x, k.y, k.b, k.h, 9);
            ctx.fill();
            ctx.strokeStyle = "#8a7a4a";
            ctx.lineWidth = 2;
            ctx.stroke();
            H.tekst(ctx, id === "plus" ? "+" : "−", k.x + k.b / 2, k.y + k.h / 2 + 1, 28, F.TEKST, "center", "700");
            ctx.restore();
        });
    };

    P.tegnBar = function (ctx) {
        var bs = this.barSted(), b = this.bar;
        H.tekst(ctx, "Absorberer", bs.x - 16, bs.y + 2, 16, F.TEKST, "right", "700");
        H.tekst(ctx, "mest ved", bs.x - 16, bs.y + 21, 16, F.TEKST, "right", "700");
        var g = H.bar(ctx, bs.x, bs.y, bs.b, { akse: true });
        if (b.foer !== null && b.foer !== undefined && Math.abs(b.foer - b.l) > 2) {
            var xf = g.l2x(b.foer);
            ctx.save();
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = F.TEKST;
            ctx.beginPath(); ctx.moveTo(xf, bs.y + 2); ctx.lineTo(xf - 7, bs.y - 11); ctx.lineTo(xf + 7, bs.y - 11); ctx.closePath(); ctx.fill();
            ctx.restore();
            H.tekst(ctx, lTekst(b.foer) + " nm", xf, bs.y - 24, 14, F.MAT, "center", "500");
        }
        var xm = g.l2x(b.l);
        ctx.save();
        ctx.fillStyle = F.TEKST;
        ctx.beginPath(); ctx.moveTo(xm, bs.y + 2); ctx.lineTo(xm - 9, bs.y - 13); ctx.lineTo(xm + 9, bs.y - 13); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = F.TEKST;
        ctx.beginPath(); ctx.moveTo(xm, bs.y); ctx.lineTo(xm, bs.y + 20); ctx.stroke();
        ctx.restore();
        if (b.spm) H.spm(ctx, xm, bs.y - 30, 16, 54);
        else H.skilt(ctx, lTekst(b.l) + " nm", xm, bs.y - 30, 16);
    };

    P.tegnGlas = function (ctx) {
        var sc = this.sc, mo = this.mols[0];
        
        var navn = this.navn(), farve = this.glasSpm ? null : H.glasFarve(this.toppe()), G = this.glasSted();
        H.hylde(ctx, G.cx - (sc.tomat ? 12 : 0), G.y + G.h - 2, sc.tomat ? 340 : 250);
        if (sc.tomat) H.figur(ctx, "tomat", 838, G.y + G.h - 101, 102, 102 * H.MAAL.tomat.h / H.MAAL.tomat.b);
        H.glas(ctx, "baegerglas", G.cx, G.y, G.h, { farve: farve || "#9aa3ad", alfa: this.glasSpm ? 0.6 : (navn === "farveløs" ? 0.8 : 0.9), niveau: 0.62 });
        var y = G.y + G.h + 17;
        H.skilt(ctx, mo ? (mo.o.id === "polyen" ? "kæden" : mo.navn) : "", G.cx, y, 16);
        if (this.glasSpm) H.spm(ctx, G.cx, y + 30, 16, 56);
        else if (sc.glas !== "lycopen" || navn === "farveløs") H.skilt(ctx, navn === "farveløs" ? "farveløs" : "ser " + navn + " ud", G.cx, y + 30, 16, "god");
    };

    P.STRIBE = STRIBE; P.VALGT = VALGT; P.GRAA = GRAA; P.GUL = GUL; P.ORANGE = ORANGE;
    NK.SimMol = Sim;
}());
