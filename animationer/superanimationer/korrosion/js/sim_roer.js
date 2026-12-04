/* =====================================================================
   sim_roer.js - fane 1: Rørene (forsøg og begreb, fuldt stilladseret)

   Runde T20 (3. dec. 2026). To vandrør er skruet sammen og skåret op,
   saa vandet og væggen kan ses. Vandet løber fra venstre mod højre.
   Et klik paa kalenderen lader 20 år gå (4 år i sekundet), og væggen
   tæres efter modellen i js/kemi.js (K.roerpar og K.tab). Går der hul,
   sprøjter vandet ud, og tiden standser.

   Luppen over samlingen (fra opgave 2) viser atomerne i væggen og vandet
   over dem. Den kører kun, når eleven klikker paa et atom eller en ion:
     jernatomet   Fe → Fe²⁺ + 2 e⁻, og elektronerne gaar gennem metallet
                  til kobberet. Naar der venter 4 e⁻, kommer O₂ og 2 H₂O
                  ned og bliver til 4 OH⁻.
     kobberionen  Cu²⁺ fra kobberrøret lander paa jernet, tager 2 e⁻ fra
                  et jernatom og bliver siddende som Cu (Cu²⁺ + Fe → Cu + Fe²⁺).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi, H = NK.Hj;
    var BORD = 394;
    var Y0 = 262, Y1 = 362, VAEG = 22, JX = 600, LAENGDE = 580;
    var AAR_PR_S = 4;
    var KAL = { x: 900, y: 60, b: 126, h: 150 };
    var LUP = { x: 352, y: 128, r: 120 };
    var GRID = { x0: -85, dx: 34, y0: 22, dy: 34, kol: 6, raek: 2, r: 16, flade: 4 };
    var VENT = [{ x: -96, y: 2 }, { x: -76, y: 2 }, { x: -56, y: 2 }, { x: -36, y: 2 }];
    var NAVN = { Cu: "kobber", Fe: "jern", Zn: "zink" };
    var OHPLADS = [{ x: -76, y: -22 }, { x: -42, y: -22 }, { x: -60, y: -52 }, { x: -26, y: -52 }];

    function SimRoer() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.a = "Cu";
        this.b = "Fe";
        this.plast = false;
        this.t = 0;
        this.koer = null;
        this.lupVis = false;
        this.lupA = 0;
        this.nyLup();
        this.beregn();
    }
    var P = SimRoer.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 190, 4, 460); };

    /* ----- Tilstanden ----------------------------------------------------------- */
    P.beregn = function () {
        this.par = K.roerpar(this.a, this.b, this.plast);
        this.hulAar = this.par.hul;
    };
    P.saetRoer = function (a, b, plast) {
        this.a = a; this.b = b; this.plast = !!plast;
        this.t = 0;
        this.koer = null;
        this.skift = null;
        this.beregn();
    };
    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.saetRoer(o.a, o.b, o.plast);
        this.lupVis = !!o.lup;
        this.lupA = this.lupVis ? 1 : 0;
        this.lysRoer = null;
        this.lysArk = null;
        this.nyLup(o.ioner);
        this.saetArk(o.ark || []);
    };
    P.friStart = function () {
        this.saetRoer("Cu", "Fe", false);
        this.lupVis = false;
        this.lupA = 0;
        this.lysRoer = null;
        this.nyLup();
        this.saetArk(["rk"]);
    };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };
    P.erstatArk = function (fra, til) { var i = this.arkR.indexOf(fra); if (i >= 0) this.arkR[i] = til; else this.tilfoejArk(til); };

    P.iGang = function () { return !!this.koer || !!this.skift || this.koe.gang(); };
    P.hul = function () { return this.hulAar !== null && this.t >= this.hulAar - 1e-9; };

    /* ----- Tiden ------------------------------------------------------------------ */
    P.koerTid = function () {
        if (this.koer) return;
        if (this.hul() || this.t >= K.ROER.aar - 1e-9) this.t = 0;
        this.koer = { til: K.ROER.aar };
        this.vend = 0;
    };
    P.springTid = function (aar) {
        this.koer = null;
        this.t = this.hulAar !== null ? Math.min(aar, this.hulAar) : aar;
    };

    /* Et rør skifter metal (klik paa røret) */
    P.skiftMetal = function (side, metal) {
        var mig = this;
        this.skift = { side: side, fra: side === "v" ? this.a : this.b, til: metal, t: 0 };
        if (side === "v") this.a = metal; else this.b = metal;
        this.t = 0;
        this.beregn();
        void mig;
    };
    /* Rørene byttes om (vandet loeber gennem det andet roer foerst) */
    P.bytOm = function () {
        this.skift = { side: "begge", t: 0 };
        var a = this.a;
        this.a = this.b;
        this.b = a;
        this.t = 0;
        this.beregn();
    };
    P.saetPlast = function (p) {
        this.skift = { side: "plast", t: 0 };
        this.plast = p;
        this.t = 0;
        this.beregn();
    };

    /* ----- Luppen ------------------------------------------------------------------ */
    P.nyLup = function (ioner) {
        this.koe = new H.Koe();
        this.vaek = {};             /* "k,r": atomet er gaaet i vandet */
        this.cuAtom = {};           /* "k,r": en kobberion har sat sig som Cu */
        this.lupIoner = [];         /* Fe²⁺ i vandet */
        this.el = [];               /* elektronerne */
        this.oh = [];
        this.o2 = { x: -56, y: -72, a: 1 };
        this.h2o = [{ x: -98, y: -38, v: 0.3, a: 1 }, { x: -14, y: -50, v: -0.4, a: 1 }];
        this.cuIoner = ioner ? [{ x: -86, y: -46, f: 0 }, { x: -30, y: -86, f: 2 }, { x: 22, y: -30, f: 4 }] : [];
        this.antalAfgivet = 0;
        this.cuLandet = 0;
        this.lysAtom = false;
    };
    P.atomPos = function (k, r) { return { x: GRID.x0 + k * GRID.dx, y: GRID.y0 + r * GRID.dy }; };
    P.lupMetal = function (k) { return k < GRID.kol / 2 ? this.a : this.b; };
    /* Det naeste jernatom ved samlingen, der kan klikkes paa */
    P.naesteAtom = function () {
        var liste = [[3, 0], [4, 0], [5, 0]];
        for (var i = 0; i < liste.length; i++) {
            var n = liste[i][0] + "," + liste[i][1];
            if (!this.vaek[n] && !this.cuAtom[n] && this.lupMetal(liste[i][0]) === "Fe") return liste[i];
        }
        return null;
    };
    P.gem = function () {
        return JSON.stringify({ vaek: this.vaek, cuAtom: this.cuAtom, ioner: this.lupIoner, el: this.el, oh: this.oh, o2: this.o2, h2o: this.h2o, cu: this.cuIoner, n: this.antalAfgivet, l: this.cuLandet });
    };
    P.hentGemt = function (s) {
        var g = JSON.parse(s);
        this.vaek = g.vaek; this.cuAtom = g.cuAtom; this.lupIoner = g.ioner; this.el = g.el; this.oh = g.oh;
        this.o2 = g.o2; this.h2o = g.h2o; this.cuIoner = g.cu; this.antalAfgivet = g.n; this.cuLandet = g.l;
    };

    /* Et jernatom gaar i vandet som Fe²⁺, og to elektroner gaar til kobberet */
    P.afgiv = function () {
        var at = this.naesteAtom();
        if (!at || this.koe.gang()) return;
        this.foerAfgiv = this.gem();
        var mig = this, p = this.atomPos(at[0], at[1]), n = at[0] + "," + at[1];
        var ion = { id: "Fe", x: p.x, y: p.y, a: 1 }, nr = this.antalAfgivet;
        var maal = { x: p.x + 14, y: -64 + nr * 10 };
        this.koe.paa(1.0, function (u) {
            ion.x = NK.lerp(p.x, maal.x, u);
            ion.y = NK.lerp(p.y, maal.y, u);
        }, null, function () { mig.vaek[n] = true; mig.lupIoner.push(ion); });
        var e1 = { x: p.x - 7, y: p.y, a: 0 }, e2 = { x: p.x + 7, y: p.y, a: 0 };
        var v1 = VENT[nr * 2], v2 = VENT[nr * 2 + 1];
        function sti(v, d) {
            return [{ x: p.x + d, y: p.y }, { x: p.x + d, y: GRID.y0 + GRID.dy * 0.55 }, { x: v.x, y: GRID.y0 + GRID.dy * 0.55 }, { x: v.x, y: v.y }];
        }
        var s1 = sti(v1, -7), s2 = sti(v2, 7);
        this.koe.paa(1.4, function (u) {
            var q1 = langs(s1, u), q2 = langs(s2, NK.klamp(u * 1.08 - 0.08, 0, 1));
            e1.x = q1.x; e1.y = q1.y; e2.x = q2.x; e2.y = q2.y;
            e1.a = e2.a = Math.min(1, u * 6);
        }, null, function () { mig.el.push(e1, e2); });
        this.antalAfgivet++;
        if (this.antalAfgivet === 2) this.reduktion();
    };
    /* Et punkt paa en knaekket linje: u fra 0 til 1 */
    function langs(sti, u) {
        var l = [], sum = 0, i;
        for (i = 1; i < sti.length; i++) { var d = Math.hypot(sti[i].x - sti[i - 1].x, sti[i].y - sti[i - 1].y); l.push(d); sum += d; }
        var m = u * sum;
        for (i = 1; i < sti.length; i++) {
            if (m <= l[i - 1] || i === sti.length - 1) {
                var f = l[i - 1] ? NK.klamp(m / l[i - 1], 0, 1) : 1;
                return { x: NK.lerp(sti[i - 1].x, sti[i].x, f), y: NK.lerp(sti[i - 1].y, sti[i].y, f) };
            }
            m -= l[i - 1];
        }
        return sti[sti.length - 1];
    }
    /* O₂ og 2 H₂O kommer ned til de 4 e⁻ og bliver til 4 OH⁻ */
    P.reduktion = function () {
        var mig = this, o2 = this.o2, h = this.h2o, f0 = { x: o2.x, y: o2.y }, h0 = h.map(function (q) { return { x: q.x, y: q.y }; });
        this.koe.paa(1.0, function (u) {
            o2.x = NK.lerp(f0.x, -66, u); o2.y = NK.lerp(f0.y, -24, u);
            h[0].x = NK.lerp(h0[0].x, -102, u); h[0].y = NK.lerp(h0[0].y, -16, u);
            h[1].x = NK.lerp(h0[1].x, -30, u); h[1].y = NK.lerp(h0[1].y, -16, u);
        });
        this.koe.paa(0.5, null, function () {
            o2.a = 0; h[0].a = 0; h[1].a = 0;
            mig.el = [];
            mig.oh = OHPLADS.map(function (q) { return { x: q.x, y: q.y, s: 0 }; });
        });
        this.koe.paa(0.9, function (u) {
            mig.oh.forEach(function (q, i) { q.s = NK.pop(u); q.y = OHPLADS[i].y - u * 14; });
        });
    };
    /* Kobberionen lander paa jernet og tager to elektroner fra et jernatom */
    P.cuIon = function () {
        var at = this.naesteAtom(), q = this.cuIoner[0];
        if (!at || !q || this.koe.gang()) return;
        this.foerAfgiv = this.gem();
        var mig = this, p = this.atomPos(at[0], at[1]), n = at[0] + "," + at[1], q0 = { x: q.x, y: q.y };
        q.lander = true;
        this.koe.paa(1.1, function (u) { q.x = NK.lerp(q0.x, p.x, u); q.y = NK.lerp(q0.y, p.y - 38, u); });
        var e1 = { x: p.x - 7, y: p.y, a: 1 }, e2 = { x: p.x + 7, y: p.y, a: 1 };
        this.koe.paa(0.9, function (u) {
            e1.y = NK.lerp(p.y, p.y - 36, u);
            e2.y = NK.lerp(p.y, p.y - 36, u);
            e1.a = e2.a = u < 0.85 ? 1 : (1 - u) / 0.15;
        }, function () { mig.el = []; }, function () { mig.el = [e1, e2]; });
        var ion = { id: "Fe", x: p.x, y: p.y, a: 1 };
        this.koe.paa(1.0, function (u) {
            q.y = NK.lerp(p.y - 38, p.y, u);
            ion.x = NK.lerp(p.x, p.x + 44, u);
            ion.y = NK.lerp(p.y, -74, u);
        }, function () {
            mig.cuAtom[n] = true;
            mig.cuIoner.shift();
            mig.cuLandet++;
        }, function () {
            mig.vaek[n] = true;
            mig.lupIoner.push(ion);
        });
    };
    P.seIgenLup = function () {
        if (!this.foerAfgiv || this.koe.gang()) return;
        var n = this.antalAfgivet, l = this.cuLandet;
        this.hentGemt(this.foerAfgiv);
        if (l > this.cuLandet) this.cuIon();
        else if (n > this.antalAfgivet) this.afgiv();
    };

    /* Spændingsrækken øverst paa arket */
    P.visRk = function () { if (this.arkR[0] !== "rk") this.arkR.unshift("rk"); };
    P.visLup = function (ioner) { this.lupVis = true; this.nyLup(ioner); };
    /* Luppen, som den staar efter opgave 2 (uden film) */
    P.lupFaerdig = function () {
        this.lupVis = true;
        this.lupA = 1;
        this.nyLup(false);
        this.vaek = { "3,0": true, "4,0": true };
        this.lupIoner = [{ id: "Fe", x: 31, y: -64, a: 1 }, { id: "Fe", x: 65, y: -54, a: 1 }];
        this.o2.a = 0;
        this.h2o.forEach(function (q) { q.a = 0; });
        this.oh = OHPLADS.map(function (q) { return { x: q.x, y: q.y - 14, s: 1 }; });
        this.antalAfgivet = 2;
    };
    /* Luppen efter kobberionen i opgave 4 */
    P.lupCuFaerdig = function () {
        this.lupVis = true;
        this.lupA = 1;
        this.nyLup(true);
        this.cuIoner.shift();
        this.vaek = { "3,0": true };
        this.cuAtom = { "3,0": true };
        this.lupIoner = [{ id: "Fe", x: 61, y: -74, a: 1 }];
        this.cuLandet = 1;
    };

    /* ----- Opdatering ------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.koer) {
            var foer = Math.floor(this.t);
            this.t = Math.min(this.koer.til, this.t + dt * AAR_PR_S);
            if (Math.floor(this.t) !== foer) this.vend = 1;
            if (this.hul()) { this.t = this.hulAar; this.koer = null; }
            else if (this.t >= this.koer.til - 1e-9) this.koer = null;
        }
        if (this.vend > 0) this.vend = Math.max(0, this.vend - dt * 5);
        if (this.skift) {
            this.skift.t += dt / 0.8;
            if (this.skift.t >= 1) this.skift = null;
        }
        this.lupA = NK.klamp(this.lupA + (this.lupVis ? dt * 2 : -dt * 3), 0, 1);
        this.koe.opdater(dt);
        var mig = this;
        this.cuIoner.forEach(function (q) {
            if (q.lander) return;
            q.f += dt * 0.6;
            q.x += Math.cos(q.f) * dt * 4;
            q.y += Math.sin(q.f * 1.3) * dt * 3;
        });
        this.oh.forEach(function (q) { q.y += Math.sin(mig.tid * 0.8 + q.x) * dt * 1.5; });
        this.ark.saet(this.arkHTML());
    };

    /* ----- Arket -------------------------------------------------------------------- */
    P.raekke = function () {
        var vis = { Zn: 1, Fe: 1, Cu: 1 };
        return '<div class="rk-navn">Spændingsrækken</div><div class="rk-raekke">' + K.RAEKKE.map(function (s) {
            return '<span class="' + (vis[s] ? "rk-vis rk-" + s : "") + '">' + s + "</span>";
        }).join("") + '</div><div class="rk-pil"><span>uædel</span><span>ædel</span></div>';
    };
    /* Arket viser kun spændingsrækken, mens kortet spørger om uædel og ædel (trin med rk). Resten står i scenen. */
    P.arkHTML = function () {
        var t = H.trin(this);
        return t && t.rk ? '<div class="rk-stor">' + H.raekke({ Zn: 1, Fe: 1, Cu: 1 }) + "</div>" : "";
    };

    /* Resultatet som etiket over samlingen (runde T20c): det seneste punkt, der passer til rørene nu.
       "?" står, til eleven har svaret (R13). */
    var RES = { cufe: "hul efter 10 år", fecu: "hul efter 20 år", znfe: "zinkrøret tæres", plast: "intet hul på 20 år" };
    P.resultat = function () {
        if (this.t <= 0) return null;
        var ok = { cufe: this.a === "Cu" && this.b === "Fe" && !this.plast, fecu: this.a === "Fe" && this.b === "Cu" && !this.plast,
                   znfe: this.a === "Zn" && !this.plast, plast: this.plast };
        for (var i = this.arkR.length - 1; i >= 0; i--) {
            var k = this.arkR[i], id = k.replace(/\?$/, "");
            if (RES[id] && ok[id]) return { id: id, spm: /\?$/.test(k), tekst: RES[id], x: id === "znfe" ? JX - 150 : JX + 150, y: Y0 - 22 };
        }
        return null;
    };

    /* ----- Steder ------------------------------------------------------------------- */
    P.roerKasse = function (side) {
        return side === "v" ? { x: 40, y: Y0, b: JX - 60, h: Y1 - Y0, luft: 4, side: "under" } : { x: JX + 20, y: Y0, b: 1160 - JX - 20, h: Y1 - Y0, luft: 4, side: "under" };
    };
    P.sted = function (id) {
        if (id === "kalender") return { x: KAL.x, y: KAL.y, b: KAL.b, h: KAL.h, luft: 5, side: "hoejre" };
        if (id === "roer-v") return this.roerKasse("v");
        if (id === "roer-h") return this.roerKasse("h");
        if (id === "samling") return { x: JX - 24, y: Y0 - 12, b: 48, h: Y1 - Y0 + 24, luft: 4, side: "under" };
        if (id === "atom") {
            var at = this.naesteAtom();
            if (!at) return null;
            var p = this.atomPos(at[0], at[1]);
            return { x: LUP.x + p.x - 20, y: LUP.y + p.y - 20, b: 40, h: 40, luft: 3, side: "hoejre" };
        }
        if (id === "cu-ion") {
            var q = this.cuIoner[0];
            if (!q) return null;
            return { x: LUP.x + q.x - 22, y: LUP.y + q.y - 22, b: 44, h: 44, luft: 3, side: "venstre" };
        }
        if (RES[id]) {
            var r = this.resultat();
            var x = r && r.id === id ? r.x : JX + 150;
            return { x: x - 75, y: Y0 - 38, b: 150, h: 32, luft: 2, side: "over" };
        }
        return this.motor.domSted(this.ark.find(id));
    };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        if (H.inden(pt, this.sted("kalender"), 4)) return "kalender";
        if (this.lupA > 0.5) {
            var c = this.sted("cu-ion");
            if (c && H.inden(pt, c, 4)) return "cu-ion";
            var a = this.sted("atom");
            if (a && H.inden(pt, a, 2)) return "atom";
        }
        if (H.inden(pt, this.sted("samling"), 4)) return "samling";
        if (H.inden(pt, this.roerKasse("v"), 2)) return "roer-v";
        if (H.inden(pt, this.roerKasse("h"), 2)) return "roer-h";
        return null;
    };
    /* Fri leg: et klik paa et rør skifter metal, paa samlingen sætter plast i */
    P.klik = function (id) {
        var ring = ["Cu", "Fe", "Zn"];
        if (id === "kalender") this.koerTid();
        else if (id === "roer-v") this.skiftMetal("v", ring[(ring.indexOf(this.a) + 1) % 3]);
        else if (id === "roer-h") this.skiftMetal("h", ring[(ring.indexOf(this.b) + 1) % 3]);
        else if (id === "samling") this.saetPlast(!this.plast);
        else if (id === "atom") this.afgiv();
        else if (id === "cu-ion") this.cuIon();
    };

    /* ----- Tegningen ------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        this.tegnVaeg(ctx);
        this.tegnRoer(ctx, tid);
        H.kalender(ctx, KAL.x, KAL.y, KAL.b, KAL.h, "År", String(Math.floor(this.t + 1e-9)), this.vend, over === "kalender");
        if (this.lupA > 0.01) {
            ctx.save();
            ctx.globalAlpha *= this.lupA;
            H.kegle(ctx, JX, (Y0 + Y1) / 2 - 14, LUP.x, LUP.y, LUP.r);
            var mig = this;
            H.lup(ctx, LUP.x, LUP.y, LUP.r, function (c) { mig.tegnLup(c, over); });
            ctx.restore();
        }
    };

    P.tegnVaeg = function (ctx) {
        /* Kældervæggen: rolige mursten */
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
        ctx.lineWidth = 1;
        for (var y = 8, r = 0; y < BORD; y += 34, r++) {
            ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1800, y); ctx.stroke();
            for (var x = -600 + (r % 2) * 46; x < 1800; x += 92) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke(); }
        }
        ctx.restore();
    };

    P.farve = function (side) {
        var m = side === "v" ? this.a : this.b, F = K.METAL[m];
        var s = this.skift;
        if (s && (s.side === side || s.side === "begge") && s.t < 1) {
            var fra = s.side === "begge" ? (side === "v" ? this.b : this.a) : s.fra;
            return { m: m, alfa: NK.blod(s.t), fra: K.METAL[fra], fraM: fra };
        }
        return { m: m, alfa: 1, fra: null, F: F };
    };

    /* Saa mange px af væggen er tæret ved x */
    P.taeret = function (x) {
        var side = x < JX ? "v" : "h", d = Math.abs(x - JX) / LAENGDE;
        return K.tab(this.par, side, this.t, d) / K.ROER.vaeg * VAEG;
    };

    P.tegnRoer = function (ctx, tid) {
        var mig = this;
        /* Bøjlerne paa væggen */
        ctx.fillStyle = "#3b404c";
        [190, 1010].forEach(function (x) { ctx.fillRect(x - 6, Y0 - 30, 12, 30); ctx.fillRect(x - 16, Y0 - 6, 32, 8); ctx.fillRect(x - 16, Y1 - 2, 32, 8); });
        /* Vandet */
        var g = ctx.createLinearGradient(0, Y0, 0, Y1);
        g.addColorStop(0, "#2f78b4");
        g.addColorStop(1, "#1c4f7e");
        ctx.fillStyle = g;
        ctx.fillRect(-600, Y0 + 2, 2400, Y1 - Y0 - 4);
        /* Strømmen: rolige streger mod højre */
        ctx.save();
        ctx.strokeStyle = "rgba(200, 230, 255, 0.35)";
        ctx.lineWidth = 2;
        var fart = this.hul() ? 20 : 34, off = (tid * fart) % 120;
        for (var yy = Y0 + VAEG + 10; yy < Y1 - VAEG - 4; yy += 16) {
            for (var xx = -600 + off + (yy % 3) * 30; xx < 1800; xx += 120) {
                ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 34, yy); ctx.stroke();
            }
        }
        ctx.restore();
        /* Pilen "vand" i begyndelsen af det første rør */
        H.tekst(ctx, "vand →", 70, (Y0 + Y1) / 2, 17, "#e7f2fc", "center", "600");
        /* Væggene, kolonne for kolonne */
        ["v", "h"].forEach(function (side) {
            var f = mig.farve(side), F = K.METAL[f.m];
            var x0 = side === "v" ? -600 : JX, x1 = side === "v" ? JX : 1800;
            for (var x = x0; x < x1; x += 3) {
                var midt = x + 1.5, tab = (midt > -20 && midt < 1220) ? mig.taeret(midt) : mig.taeret(side === "v" ? -20 : 1220);
                var tyk = Math.max(0, VAEG - tab);
                tegnVaegStykke(ctx, x, 3.5, tyk, tab, F, f, x0, x1);
            }
        });
        /* Samlingen */
        this.tegnSamling(ctx);
        /* Etiketterne paa rørene (R21) */
        var lys = this.lysRoer;
        H.etiket(ctx, NAVN[this.a], 150, Y0 - 4, 19, lys === "v");
        H.etiket(ctx, NAVN[this.b], 1050, Y0 - 4, 19, lys === "h");
        /* Resultatet over samlingen */
        var res = this.resultat();
        if (res) H.etiket(ctx, res.spm ? "?" : res.tekst, res.x, res.y, 18, res.spm);
        /* Hullet: vandet sprøjter ud */
        if (this.hul()) this.tegnHul(ctx, tid);
    };

    /* Væggen er ChatGPT's rørvæg (bil/vaeg_*.png, ydersiden foroven) strakt over hele røret.
       Kun den yderste del (tyk) tegnes; den nederste væg er den samme spejlvendt. */
    function tegnVaegStykke(ctx, x, b, tyk, tab, F, f, x0, x1) {
        function lag(farve, m, alfa) {
            ctx.globalAlpha = alfa;
            if (tyk <= 0.2) return;
            var im = H.bil("vaeg_" + m.toLowerCase());
            if (!H.klar(im)) {
                ctx.fillStyle = farve;
                ctx.fillRect(x, Y0, b, tyk);
                ctx.fillRect(x, Y1 - tyk, b, tyk);
                return;
            }
            var sx = (x - x0) / (x1 - x0) * im.width, sw = Math.max(1, b / (x1 - x0) * im.width), sh = im.height * tyk / VAEG;
            ctx.drawImage(im, sx, 0, sw, sh, x, Y0, b + 0.4, tyk);
            ctx.save();
            ctx.translate(0, Y1);
            ctx.scale(1, -1);
            ctx.drawImage(im, sx, 0, sw, sh, x, 0, b + 0.4, tyk);
            ctx.restore();
        }
        ctx.save();
        if (f.fra && f.alfa < 1) {
            lag(f.fra.farve, f.fraM, 1);
            lag(F.farve, f.m, f.alfa);
        } else lag(F.farve, f.m, 1);
        ctx.globalAlpha = 1;
        /* Belægningen, hvor væggen er tæret (rust paa jern, hvidt paa zink) */
        if (tab > 0.6 && F.belaeg && f.m !== "Cu") {
            ctx.fillStyle = F.belaeg;
            var l = Math.min(4, tab * 0.35);
            if (tyk > 0.2) {
                ctx.fillRect(x, Y0 + tyk, b, l);
                ctx.fillRect(x, Y1 - tyk - l, b, l);
            }
        }
        ctx.restore();
    }

    P.tegnSamling = function (ctx) {
        var s = this.skift, p = this.plast, a = s && s.side === "plast" ? NK.blod(s.t) : 1;
        ctx.save();
        var metal = { f: "#b89a4e", k: "#6d5a24" }, plast = { f: "#f1f3f5", k: "#9aa3ad" };
        function stykke(F, alfa) {
            ctx.globalAlpha = alfa;
            var im = H.bil(F === plast ? "muffe_plast" : "muffe_messing");
            if (H.klar(im)) {
                /* Muffen er skåret over som rørene: kun væggen foroven og forneden, vandet løber igennem */
                var b = 62, y0 = Y0 - 12, h = Y1 - Y0 + 24, sx = im.width * 0.31, sw = im.width * 0.38;
                [[y0, Y0 + VAEG + 3], [Y1 - VAEG - 3, Y1 + 12]].forEach(function (z) {
                    ctx.save();
                    ctx.beginPath(); ctx.rect(JX - b / 2 - 1, z[0], b + 2, z[1] - z[0]); ctx.clip();
                    ctx.drawImage(im, sx, 0, sw, im.height, JX - b / 2, y0, b, h);
                    ctx.restore();
                });
                return;
            }
            ctx.fillStyle = F.f;
            NK.rundtRekt(ctx, JX - 15, Y0 - 8, 30, Y1 - Y0 + 16, 4);
            ctx.fill();
            ctx.strokeStyle = F.k;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
            ctx.fillRect(JX - 15, Y0 + VAEG, 30, Y1 - Y0 - 2 * VAEG);
        }
        if (a < 1) stykke(p ? metal : plast, 1);
        stykke(p ? plast : metal, a);
        ctx.restore();
        if (p) H.tekst(ctx, "plast", JX, Y1 + 24, 16, "#e7edf3", "center", "600");
    };

    P.tegnHul = function (ctx, tid) {
        var side = this.par.svag, x = side === "v" ? JX - 22 : JX + 22, y = Y1;
        ctx.save();
        ctx.fillStyle = "rgba(120, 190, 240, 0.75)";
        for (var i = 0; i < 14; i++) {
            var u = ((tid * 1.1 + i / 14) % 1), dx = Math.sin(i * 2.4) * 10 * u;
            ctx.globalAlpha = 0.85 * (1 - u * 0.6);
            ctx.beginPath();
            ctx.arc(x + dx, y + 4 + u * (BORD - y - 6), 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.ellipse(x, BORD + 3, 70, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* Luppen: (0, 0) er luppens midte */
    P.tegnLup = function (ctx, over) {
        var mig = this, cx = LUP.x, cy = LUP.y, k, r;
        /* Vandet foroven og metallet forneden */
        ctx.fillStyle = "#cfe3f4";
        ctx.fillRect(cx - LUP.r, cy - LUP.r, 2 * LUP.r, LUP.r + GRID.flade);
        [this.a, this.b].forEach(function (m, i) {
            ctx.fillStyle = H.lysere(K.METAL[m].farve, 0.55);
            ctx.fillRect(i ? cx : cx - LUP.r, cy + GRID.flade, LUP.r, LUP.r);
        });
        /* Hullerne efter de atomer, der er gaaet i vandet */
        for (k = 0; k < GRID.kol; k++) for (r = 0; r < GRID.raek; r++) {
            var n = k + "," + r, p = this.atomPos(k, r);
            if (this.vaek[n] && !this.cuAtom[n]) {
                ctx.fillStyle = "#cfe3f4";
                ctx.fillRect(cx + p.x - GRID.dx / 2, cy + GRID.flade - 1, GRID.dx, p.y + GRID.dy / 2 - GRID.flade);
            }
        }
        if (this.plast) {
            ctx.fillStyle = "#f1f3f5";
            ctx.fillRect(cx - 6, cy + GRID.flade, 12, LUP.r);
        }
        /* Atomerne */
        for (k = 0; k < GRID.kol; k++) for (r = 0; r < GRID.raek; r++) {
            var nn = k + "," + r, q = this.atomPos(k, r);
            if (this.vaek[nn] && !this.cuAtom[nn]) continue;
            var sym = this.cuAtom[nn] ? "Cu" : this.lupMetal(k);
            H.atom(ctx, cx + q.x, cy + q.y, sym, GRID.r, 1, 0);
        }
        /* Det i vandet */
        this.h2o.forEach(function (q2) { if (q2.a > 0) H.vand(ctx, cx + q2.x, cy + q2.y, 12, q2.v, q2.a); });
        if (this.o2.a > 0) H.diatom(ctx, cx + this.o2.x, cy + this.o2.y, "O", 13, 0.2, this.o2.a);
        this.oh.forEach(function (q3) { if (q3.s > 0.02) H.ion(ctx, cx + q3.x, cy + q3.y, "OH", 17 * q3.s, 1); });
        this.cuIoner.forEach(function (q4) { H.ion(ctx, cx + q4.x, cy + q4.y, "Cu", 18, 1); });
        this.lupIoner.forEach(function (q5) { H.ion(ctx, cx + q5.x, cy + q5.y, q5.id, 18, q5.a); });
        this.el.forEach(function (e) { H.elektron(ctx, cx + e.x, cy + e.y, e.a === undefined ? 1 : e.a, 10.5); });
        void mig; void over;
    };

    NK.SimRoer = SimRoer;
}());
