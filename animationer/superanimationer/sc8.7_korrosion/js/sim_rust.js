/* =====================================================================
   sim_rust.js - fane 3: Rusten (begreb og regning)

   Runde T20 (3. dec. 2026). Kemibogens figurer i T5.6 Rust gjort levende:
   en jernplade i snit med en vanddråbe og luft med O₂ og N₂ over. Et klik
   paa kalenderen er én dag. Dagen gaar i fire skridt, ét sted ad gangen:
     1. midt under dråben gaar to jernatomer i vandet som Fe²⁺
     2. de fire elektroner gaar gennem jernet ud til dråbens kant
     3. ét O₂ og 2 H₂O kommer ned til dem og bliver til 4 OH⁻
     4. Fe²⁺ og OH⁻ mødes og bliver til rust i en ring om midten
   Det er det samlede skema: 2 Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 OH⁻.
   Dagene skifter mellem venstre og højre kant. Under glasklokken er der
   kun dinitrogen, og intet sker. I saltvand gaar det tre gange saa hurtigt.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;
    var BORD = 372, SY0 = 288, SY1 = 372, SX0 = -600, SX1 = 1800;
    var KAL = { x: 1030, y: 24, b: 104, h: 120 };
    var PIP = { x: 600, top: -14, spids: 150 };
    var KLOKKE = { x: 34, y: 8, b: 150, h: 120 };
    var SALT = { x: 1165, y: 205 };
    var DAG = 4.6;

    function modu(a, m) { return ((a % m) + m) % m; }

    function froe(n) {
        var s = n;
        return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    }

    function Draabe(cx, R, h) {
        this.cx = cx; this.R = R; this.h = h;
        this.salt = false;
        this.saltA = 0;
        this.huld = 0;           /* jernatomer gaaet i vandet */
        this.rust = [0, 0];      /* rust til venstre og til hoejre */
        this.side = -1;
        this.koe = new H.Koe();
        this.fe = []; this.e = []; this.oh = []; this.h2o = [];
        this.o2 = [];
        var d = this;
        [-1, 1].forEach(function (s) {
            d.o2.push({ x: cx + s * R * 0.78, y: SY0 - h * 0.16, s: s, a: 1, v: 0.3 * s });
            d.o2.push({ x: cx + s * R * 0.6, y: SY0 - h * 0.4, s: s, a: 1, v: -0.4 * s });
        });
        this.ioner = [];
    }

    function SimRust() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.navne = {};
        var rnd = froe(5), luft = [];
        for (var i = 0; i < 12; i++) luft.push({ slags: i % 3 === 0 ? "O" : "N", x: 60 + rnd() * 1080, y: 24 + rnd() * 120, f: rnd() * 6.28, v: rnd() * 6.28 });
        this.luft = luft;
        this.nyPlade(1);
    }
    var P = SimRust.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 210, 4, 360); };

    /* ----- Tilstanden ------------------------------------------------------------- */
    P.nyPlade = function (antal) {
        this.draaber = antal === 2 ? [new Draabe(330, 240, 112), new Draabe(870, 240, 112)] : [new Draabe(600, 330, 136)];
        this.vand = true;
        this.dag = 0;
        this.vend = 0;
        this.klokke = 0;           /* 0: paa hylden, 1: over pladen */
        this.klokkeT = null;
        this.fald = null;
        this.drys = null;
        this.dagT = null;
        this.navne = {};
        this.visPip = false;
        this.visKlokke = false;
        this.visSalt = false;
        this.lys = null;
    };
    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.nyPlade(o.draaber || 1);
        this.vand = o.vand !== false;
        this.visPip = !this.vand;
        this.visKlokke = !!o.klokke;
        this.visSalt = !!o.salt;
        this.saetArk(o.ark || []);
        if (o.foer) o.foer(this);
    };
    P.friStart = function () {
        this.nyPlade(1);
        this.visKlokke = true;
        this.visSalt = true;
        this.saetArk([]);
    };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };
    P.erstatArk = function (fra, til) { var i = this.arkR.indexOf(fra); if (i >= 0) this.arkR[i] = til; else this.tilfoejArk(til); };
    P.ilt = function () { return this.klokke < 0.5; };

    P.iGang = function () {
        return !!this.fald || !!this.klokkeT || !!this.drys || !!this.dagT || this.draaber.some(function (d) { return d.koe.gang(); });
    };

    /* ----- Handlingerne ------------------------------------------------------------- */
    P.dryp = function () {
        if (this.vand || this.fald) return;
        this.fald = { t: 0 };
    };
    P.saetKlokke = function (paa) {
        if (this.klokkeT) return;
        this.klokkeT = { fra: this.klokke, til: paa ? 1 : 0, t: 0 };
    };
    P.drysSalt = function () {
        var d = this.draaber[this.draaber.length - 1];
        if (d.salt || this.drys) return;
        this.drys = { t: 0, d: d };
    };
    P.nyDag = function () {
        if (this.dagT || !this.vand) return;
        this.dagT = { t: 0 };
        this.dag++;
        this.vend = 1;
        if (!this.ilt()) return;
        var mig = this;
        this.draaber.forEach(function (d) {
            var n = d.salt ? 3 : 1;
            for (var i = 0; i < n; i++) mig.cyklus(d, d.salt ? 3 : 1);
        });
    };
    /* Uden film: n dage er gaaet (Vis svaret og faerdig) */
    P.springDage = function (n) {
        var mig = this;
        for (var i = 0; i < n; i++) {
            this.dag++;
            if (!this.ilt() || !this.vand) continue;
            this.draaber.forEach(function (d) {
                for (var k = 0; k < (d.salt ? 3 : 1); k++) { d.huld += 2; d.rust[d.side < 0 ? 0 : 1] += 1; d.side = -d.side; }
            });
        }
        this.draaber.forEach(function (d) { d.koe.tom(); d.fe = []; d.e = []; d.oh = []; d.h2o = []; });
        void mig;
    };

    /* Én omgang ved den ene kant: 2 Fe → 2 Fe²⁺ + 4 e⁻, O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻, og rust */
    P.cyklus = function (d, fart) {
        var s = d.side, mig = this;
        d.side = -d.side;
        var kant = d.cx + s * (d.R - 46), ring = d.cx + s * d.R * 0.5;
        var fe = [{ x: d.cx - 9, y: SY0 + 2, a: 1 }, { x: d.cx + 9, y: SY0 + 2, a: 1 }];
        var feMaal = [{ x: d.cx + s * 14 - 16, y: SY0 - d.h * 0.42 }, { x: d.cx + s * 14 + 18, y: SY0 - d.h * 0.24 }];
        d.koe.paa(0.9 / fart, function (u) {
            fe.forEach(function (q, i) { q.x = NK.lerp(d.cx + (i ? 9 : -9), feMaal[i].x, u); q.y = NK.lerp(SY0 + 2, feMaal[i].y, u); });
        }, null, function () { d.huld += 2; d.fe = d.fe.concat(fe); });
        var el = [0, 1, 2, 3].map(function (i) { return { x: d.cx, y: SY0 + 16, a: 1, i: i }; });
        d.koe.paa(1.1 / fart, function (u) {
            el.forEach(function (q) {
                var v = NK.klamp(u * 1.3 - q.i * 0.1, 0, 1);
                q.x = NK.lerp(d.cx + s * 10, kant + s * (q.i - 1.5) * 18, v);
                q.y = v < 0.85 ? SY0 + 18 : NK.lerp(SY0 + 18, SY0 + 6, (v - 0.85) / 0.15);
            });
        }, null, function () { d.e = d.e.concat(el); });
        var o2 = null, h2o = [{ x: kant - 40, y: SY0 - d.h * 0.42, a: 0, v: 0.4 }, { x: kant + 40, y: SY0 - d.h * 0.38, a: 0, v: -0.5 }];
        d.koe.paa(0.9 / fart, function (u) {
            if (!o2) return;
            o2.x = NK.lerp(o2.x0, kant, u); o2.y = NK.lerp(o2.y0, SY0 - 22, u);
            h2o[0].a = h2o[1].a = Math.min(1, u * 3);
            h2o[0].x = NK.lerp(kant - 40, kant - 34, u); h2o[0].y = NK.lerp(SY0 - d.h * 0.42, SY0 - 14, u);
            h2o[1].x = NK.lerp(kant + 40, kant + 34, u); h2o[1].y = NK.lerp(SY0 - d.h * 0.38, SY0 - 14, u);
        }, null, function () {
            o2 = null;
            d.o2.forEach(function (q) { if (!o2 && q.s === s && q.a > 0.5 && !q.bruges) o2 = q; });
            if (!o2) { o2 = { x: kant, y: SY0 - d.h * 0.5, s: s, a: 1, v: 0 }; d.o2.push(o2); }
            o2.bruges = true;
            o2.x0 = o2.x; o2.y0 = o2.y;
            d.h2o = d.h2o.concat(h2o);
        });
        var oh = [-1.5, -0.5, 0.5, 1.5].map(function (i) { return { x: kant + i * 34, y: SY0 - 20 - (Math.abs(i) < 1 ? 22 : 0), s: 0 }; });
        d.koe.paa(0.5 / fart, function (u) { oh.forEach(function (q) { q.s = NK.pop(u); }); }, null, function () {
            d.o2 = d.o2.filter(function (q) { return q !== o2; });
            d.h2o = d.h2o.filter(function (q) { return h2o.indexOf(q) < 0; });
            d.e = d.e.filter(function (q) { return el.indexOf(q) < 0; });
            d.oh = d.oh.concat(oh);
        });
        var feFra, ohFra;
        d.koe.paa(1.2 / fart, function (u) {
            fe.forEach(function (q, i) { q.x = NK.lerp(feFra[i].x, ring - s * 6 + (i ? 12 : -12), u); q.y = NK.lerp(feFra[i].y, SY0 - 24 - i * 18, u); });
            oh.forEach(function (q, i) { q.x = NK.lerp(ohFra[i].x, ring + s * 10 + (i - 1.5) * 12, u); q.y = NK.lerp(ohFra[i].y, SY0 - 16 - (i % 2) * 22, u); });
        }, function () {
            d.fe = d.fe.filter(function (q) { return fe.indexOf(q) < 0; });
            d.oh = d.oh.filter(function (q) { return oh.indexOf(q) < 0; });
            d.rust[s < 0 ? 0 : 1] += 1;
            /* Nyt O₂ fra luften opløses ved kanten */
            d.o2.push({ x: d.cx + s * (d.R * 0.7), y: SY0 - d.h * 0.3, s: s, a: 0, v: 0.2, ind: true });
        }, function () {
            feFra = fe.map(function (q) { return { x: q.x, y: q.y }; });
            ohFra = oh.map(function (q) { return { x: q.x, y: q.y }; });
        });
        void mig;
    };

    /* ----- Opdatering --------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        var mig = this;
        if (this.fald) {
            this.fald.t += dt / 1.3;
            if (this.fald.t >= 1) { this.fald = null; this.vand = true; this.visPip = false; }
        }
        if (this.klokkeT) {
            var k = this.klokkeT;
            k.t += dt / 1.4;
            this.klokke = NK.lerp(k.fra, k.til, NK.blod(Math.min(1, k.t)));
            if (k.t >= 1) this.klokkeT = null;
        }
        if (this.drys) {
            this.drys.t += dt / 1.4;
            if (this.drys.t >= 0.6 && !this.drys.d.salt) this.drys.d.salt = true;
            if (this.drys.t >= 1) this.drys = null;
        }
        if (this.dagT) {
            this.dagT.t += dt;
            if (this.dagT.t >= 0.6) this.dagT = null;
        }
        if (this.vend > 0) this.vend = Math.max(0, this.vend - dt * 5);
        this.draaber.forEach(function (d) {
            d.koe.opdater(dt);
            d.saltA = NK.klamp(d.saltA + (d.salt ? dt * 2 : -dt * 3), 0, 1);
            d.o2.forEach(function (q) {
                var ud = !mig.ilt();
                q.a = NK.klamp(q.a + (ud ? -dt * 1.5 : (q.ind ? dt * 1.2 : 0)), 0, 1);
                if (q.ind && q.a >= 1) q.ind = false;
                if (!ud && q.a <= 0) q.a = 0;
            });
            if (mig.ilt()) d.o2.forEach(function (q) { if (q.a <= 0 && !q.bruges) q.ind = true; });
        });
        /* Luften: rolige molekyler (R23) */
        this.luft.forEach(function (m) {
            m.f += dt * 0.35;
            m.x += Math.cos(m.f) * dt * 7;
            m.y += Math.sin(m.f * 1.3) * dt * 5;
            m.v += dt * 0.2;
        });
        this.ark.saet(this.arkHTML());
    };

    /* ----- Arket -------------------------------------------------------------------- */
    P.arkHTML = function () {
        if (!this.arkR.length) return "";
        var h = "", T = H.tal;
        this.arkR.forEach(function (k) {
            if (k === "kraever") h += H.linje("Rust kræver", T("V", "både vand og dioxygen"));
            else if (k === "ox?") h += H.linje("Oxidation midt under dråben", "Fe → Fe²⁺ + " + T("spm", "", true, "ox") + " e⁻");
            else if (k === "ox") h += H.linje("Oxidation midt under dråben", T("n", "Fe → Fe²⁺ + 2 e⁻", false, "ox"));
            else if (k === "oh?") h += H.linje("Reduktion ved kanten", "O₂ + 2 H₂O → " + T("spm", "", true, "oh") + " OH⁻");
            else if (k === "red?") h += H.linje("Reduktion ved kanten", "O₂ + 2 H₂O + " + T("spm", "", true, "red") + " e⁻ → 4 OH⁻");
            else if (k === "red") h += H.linje("Reduktion ved kanten", T("n", "O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻", false, "red"));
            else if (k === "samlet?") h += H.linje("Samlet reaktion", T("spm", "", true, "samlet") + " Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 OH⁻");
            else if (k === "samlet") h += H.linje("Samlet reaktion", T("n", "2 Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 OH⁻", false, "samlet"));
            else if (k === "salt") h += H.linje("Dråbe med saltvand", T("V", "jernet tæres tre gange så hurtigt", false, "salt"));
        });
        return h;
    };

    /* ----- Steder ------------------------------------------------------------------- */
    P.klokkeKasse = function () {
        var u = this.klokke;
        return { x: NK.lerp(KLOKKE.x, 230, u), y: NK.lerp(KLOKKE.y, 28, u), b: NK.lerp(KLOKKE.b, 740, u), h: NK.lerp(KLOKKE.h, SY0 - 28, u) };
    };
    P.sted = function (id) {
        var d0 = this.draaber[0], dS = this.draaber[this.draaber.length - 1];
        if (id === "kalender") return { x: KAL.x, y: KAL.y, b: KAL.b, h: KAL.h, luft: 5, side: "venstre" };
        if (id === "pipette") return { x: PIP.x - 18, y: PIP.top - 4, b: 36, h: PIP.spids - PIP.top + 8, luft: 5, side: "hoejre" };
        if (id === "klokke") { var k = this.klokkeKasse(); return { x: k.x, y: k.y, b: k.b, h: k.h, luft: 5, side: "hoejre" }; }
        if (id === "salt") return { x: SALT.x - 30, y: SALT.y - 60, b: 60, h: 92, luft: 5, side: "venstre" };
        if (id === "midt") return { x: d0.cx - 60, y: SY0 - 40, b: 120, h: 70 };
        if (id === "kant") return { x: d0.cx - d0.R, y: SY0 - 40, b: 120, h: 70 };
        if (id === "draabe-salt") return { x: dS.cx - dS.R, y: SY0 - dS.h, b: 2 * dS.R, h: dS.h };
        return this.motor.domSted(this.ark.find(id));
    };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        if (H.inden(pt, this.sted("kalender"), 4)) return "kalender";
        if (this.visPip && H.inden(pt, this.sted("pipette"), 4)) return "pipette";
        if (this.visSalt && H.inden(pt, this.sted("salt"), 4)) return "salt";
        if (this.visKlokke && H.inden(pt, this.sted("klokke"), 2)) return "klokke";
        return null;
    };
    P.klik = function (id) {
        if (id === "kalender") this.nyDag();
        else if (id === "pipette") this.dryp();
        else if (id === "klokke") this.saetKlokke(this.klokke < 0.5);
        else if (id === "salt") {
            var d = this.draaber[this.draaber.length - 1];
            if (d.salt && this.motor && this.motor.erFri()) d.salt = false;
            else this.drysSalt();
        }
    };

    /* ----- Tegningen ------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        var mig = this;
        /* Luften */
        this.luft.forEach(function (m) {
            var x = 40 + modu(m.x - 40, 1120), y = 18 + modu(m.y - 18, 140);
            var iKlokke = mig.klokke > 0.5 && x > 240 && x < 960;
            if (m.slags === "O" && iKlokke) return;
            if (mig.draaber.some(function (d) { var u = (x - d.cx) / (d.R + 20), v = (y - SY0) / (d.h + 20); return u * u + v * v < 1; })) return;
            H.diatom(ctx, x, y, iKlokke ? "N" : m.slags, 12, m.v, 0.9);
        });
        this.tegnPlade(ctx);
        this.draaber.forEach(function (d) { mig.tegnDraabe(ctx, d); });
        this.tegnNavne(ctx);
        this.tegnLys(ctx);
        if (this.draaber.length === 2) {
            H.etiket(ctx, "rent vand", this.draaber[0].cx, SY0 - this.draaber[0].h - 20, 17);
            H.etiket(ctx, this.draaber[1].salt ? "saltvand" : "rent vand", this.draaber[1].cx, SY0 - this.draaber[1].h - 20, 17);
        }
        if (this.visPip || this.fald) this.tegnPipette(ctx);
        if (this.visKlokke) this.tegnKlokke(ctx);
        if (this.visSalt) this.tegnSaltbøsse(ctx);
        H.kalender(ctx, KAL.x, KAL.y, KAL.b, KAL.h, "Dag", String(this.dag), this.vend, over === "kalender");
        H.etiket(ctx, "jern", 76, SY0 + 42, 19);
    };

    P.tegnPlade = function (ctx) {
        var im = H.bil("plade");
        if (H.klar(im)) {
            /* ChatGPT's jernplade (bil/plade.png) gentaget over hele scenen, hver anden spejlvendt */
            var h = SY1 - SY0 + 10, b = im.width * h / im.height;
            for (var x = SX0, n = 0; x < SX1; x += b - 1, n++) {
                ctx.save();
                if (n % 2) { ctx.translate(2 * x + b, 0); ctx.scale(-1, 1); }
                ctx.drawImage(im, x, SY0 - 2, b, h);
                ctx.restore();
            }
            return;
        }
        var g = ctx.createLinearGradient(0, SY0, 0, SY1);
        g.addColorStop(0, "#b9c0c8");
        g.addColorStop(0.45, "#8b949e");
        g.addColorStop(1, "#5e6670");
        ctx.save();
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, SX0, SY0, SX1 - SX0, SY1 - SY0 + 8, 6);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 1;
        for (var y = SY0 + 14; y < SY1; y += 14) { ctx.beginPath(); ctx.moveTo(SX0 + 6, y); ctx.lineTo(SX1 - 6, y); ctx.stroke(); }
        ctx.restore();
    };

    P.tegnDraabe = function (ctx, d) {
        var mig = this, i;
        var sk = this.fald ? NK.klamp((this.fald.t - 0.35) / 0.65, 0, 1) : (this.vand ? 1 : 0);
        /* Hullet midt under dråben */
        var hb = Math.min(70, 10 + d.huld * 3.2), hd = Math.min(34, d.huld * 1.8);
        if (hd > 0.5) {
            ctx.save();
            ctx.fillStyle = "#2a5d8a";
            ctx.beginPath();
            ctx.ellipse(d.cx, SY0, hb, hd, 0, 0, Math.PI);
            ctx.fill();
            ctx.restore();
        }
        if (sk > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(d.cx, SY0, d.R * NK.blod(sk), d.h * NK.blod(sk), 0, Math.PI, 0);
            ctx.closePath();
            var g = ctx.createLinearGradient(0, SY0 - d.h, 0, SY0);
            g.addColorStop(0, d.saltA > 0.5 ? "rgba(140, 200, 225, 0.55)" : "rgba(150, 200, 245, 0.5)");
            g.addColorStop(1, d.saltA > 0.5 ? "rgba(70, 140, 180, 0.62)" : "rgba(60, 130, 205, 0.6)");
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "rgba(190, 225, 255, 0.75)";
            ctx.stroke();
            ctx.restore();
        }
        if (this.fald && this.fald.t < 0.4) {
            var u = this.fald.t / 0.4;
            H.kugle(ctx, PIP.x, NK.lerp(PIP.spids + 8, SY0 - 10, u * u), 10, "#d8ecff", "#6aa8e0", "#3b74a8");
        }
        if (!this.vand) return;
        /* Rusten i en ring om midten (R22: bogens figur T5.6) */
        [0, 1].forEach(function (k) {
            var n = d.rust[k];
            if (!n) return;
            var x = d.cx + (k ? 1 : -1) * d.R * 0.5, b = Math.min(d.R * 0.34, 28 + n * 12), h = Math.min(30, 9 + n * 6);
            ctx.save();
            ctx.fillStyle = "#b8602a";
            ctx.beginPath();
            ctx.ellipse(x, SY0, b, h, 0, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = "#8a3f15";
            for (var j = 0; j < Math.min(9, n * 2); j++) {
                ctx.beginPath();
                ctx.arc(x + Math.sin(j * 2.3) * b * 0.7, SY0 - 2 - Math.abs(Math.cos(j * 1.7)) * h * 0.6, 3 + (j % 3), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
        /* Saltet: Na⁺ og Cl⁻ */
        if (d.saltA > 0.01) {
            for (i = 0; i < 6; i++) {
                var vx = d.cx + (i - 2.5) * d.R * 0.27 + Math.sin(this.tid * 0.4 + i) * 6, vy = SY0 - d.h * (0.55 + 0.18 * Math.sin(i * 1.9)) + Math.cos(this.tid * 0.5 + i) * 4;
                H.ion(ctx, vx, vy, i % 2 ? "Cl" : "Na", 15, d.saltA);
            }
        }
        d.o2.forEach(function (q) { if (q.a > 0.01) H.diatom(ctx, q.x, q.y + Math.sin(mig.tid * 0.6 + q.x) * 2, "O", 12, q.v, q.a); });
        d.h2o.forEach(function (q) { if (q.a > 0.01) H.vand(ctx, q.x, q.y, 11, q.v, q.a); });
        d.oh.forEach(function (q) { if (q.s > 0.02) H.ion(ctx, q.x, q.y, "OH", 16 * Math.max(0.2, q.s), 1); });
        d.fe.forEach(function (q) { H.ion(ctx, q.x, q.y, "Fe", 18, q.a); });
        d.e.forEach(function (q) { H.elektron(ctx, q.x, q.y, q.a, 10); });
    };

    /* Navnene paa stederne kommer frem, naar eleven har svaret (R13) */
    P.tegnNavne = function (ctx) {
        var d = this.draaber[0], n = this.navne;
        if (n.ox) {
            H.tekst(ctx, "oxidation", d.cx, SY0 + 46, 18, "#5a2a06", "center", "600");
            H.tekst(ctx, "jern afgiver elektroner", d.cx, SY0 + 68, 15, "#14181f", "center", "500");
        }
        if (n.red) {
            [-1, 1].forEach(function (s) {
                var x = d.cx + s * (d.R - 40);
                H.tekst(ctx, "reduktion", x, SY0 + 46, 18, "#0f2f6b", "center", "600");
                H.tekst(ctx, "dioxygen optager", x, SY0 + 68, 15, "#14181f", "center", "500");
            });
        }
        if (n.rust) {
            [-1, 1].forEach(function (s) {
                H.etiket(ctx, "rust", d.cx + s * d.R * 0.5, SY0 - 64, 16);
            });
        }
    };

    /* Den gule ramme om det sted, kortet spørger om (R6) */
    P.tegnLys = function (ctx) {
        if (!this.lys) return;
        var d = this.draaber[0], steder = this.lys === "midt" ? [d.cx] : [d.cx - (d.R - 46), d.cx + (d.R - 46)];
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
        ctx.lineWidth = 3.5;
        steder.forEach(function (x) {
            ctx.beginPath();
            ctx.ellipse(x, SY0 - 6, 74, 44, 0, 0, Math.PI * 2);
            ctx.stroke();
        });
        ctx.restore();
    };

    P.tegnPipette = function (ctx) {
        var x = PIP.x, a = 1;
        if (this.fald) a = 1 - NK.klamp((this.fald.t - 0.5) / 0.5, 0, 1);
        var im = H.bil("pipette");
        if (H.klar(im)) {
            /* ChatGPT's pipette: spidsen ved PIP.spids, 136 enheder høj */
            var ph = PIP.spids - PIP.top, pb = im.width * ph / im.height;
            ctx.save();
            ctx.globalAlpha = a;
            ctx.drawImage(im, x - pb / 2, PIP.spids - ph, pb, ph);
            ctx.restore();
            H.tekst(ctx, "vand", x - 22, PIP.spids - 50, 16, "#e7edf3", "right", "600");
            return;
        }
        ctx.save();
        ctx.globalAlpha = a;
        /* Gummibolden og glasrøret */
        ctx.fillStyle = "#c2412f";
        NK.rundtRekt(ctx, x - 15, PIP.top, 30, 40, 12);
        ctx.fill();
        ctx.fillStyle = "rgba(220, 235, 250, 0.35)";
        ctx.strokeStyle = "rgba(230, 240, 250, 0.9)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 9, PIP.top + 38);
        ctx.lineTo(x + 9, PIP.top + 38);
        ctx.lineTo(x + 9, PIP.spids - 22);
        ctx.lineTo(x + 2.5, PIP.spids);
        ctx.lineTo(x - 2.5, PIP.spids);
        ctx.lineTo(x - 9, PIP.spids - 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(90, 160, 225, 0.7)";
        ctx.fillRect(x - 7, PIP.spids - 52, 14, 30);
        ctx.restore();
        H.tekst(ctx, "vand", x + 46, PIP.top + 64, 16, "#e7edf3", "left", "600");
    };

    P.tegnKlokke = function (ctx) {
        var k = this.klokkeKasse(), u = this.klokke, im = H.bil("klokke");
        if (H.klar(im)) {
            /* ChatGPT's glasklokke: knoppen er de øverste 11 % af billedet */
            var kn = k.h * 0.12;
            ctx.drawImage(im, k.x - 4, k.y - kn, k.b + 8, k.h + kn + 2);
            H.etiket(ctx, "dinitrogen", k.x + k.b * 0.8, k.y + Math.min(40, k.h * 0.32), u > 0.5 ? 18 : 15);
            return;
        }
        ctx.save();
        ctx.fillStyle = "rgba(210, 225, 240, " + (0.08 + 0.05 * u) + ")";
        ctx.strokeStyle = "rgba(225, 236, 248, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(k.x, k.y + k.h);
        ctx.lineTo(k.x, k.y + k.h * 0.35);
        ctx.quadraticCurveTo(k.x, k.y, k.x + k.b * 0.25, k.y);
        ctx.lineTo(k.x + k.b * 0.75, k.y);
        ctx.quadraticCurveTo(k.x + k.b, k.y, k.x + k.b, k.y + k.h * 0.35);
        ctx.lineTo(k.x + k.b, k.y + k.h);
        ctx.fill();
        ctx.stroke();
        /* Knoppen */
        ctx.fillStyle = "rgba(225, 236, 248, 0.85)";
        ctx.beginPath();
        ctx.arc(k.x + k.b / 2, k.y - 6, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        H.etiket(ctx, "dinitrogen", k.x + k.b * 0.8, k.y + Math.min(40, k.h * 0.32), u > 0.5 ? 18 : 15);
    };

    P.tegnSaltbøsse = function (ctx) {
        var x = SALT.x, y = SALT.y, v = 0, d = this.draaber[this.draaber.length - 1];
        if (this.drys) {
            var t = this.drys.t;
            v = t < 0.2 ? t / 0.2 : (t > 0.8 ? (1 - t) / 0.2 : 1);
            ctx.save();
            ctx.fillStyle = "#f4f6f8";
            for (var i = 0; i < 18; i++) {
                var u = ((t * 2.4 + i / 18) % 1);
                if (t > 0.85) break;
                ctx.globalAlpha = 0.85;
                ctx.fillRect(NK.lerp(x - 40, d.cx + Math.sin(i * 3.1) * d.R * 0.5, u), NK.lerp(y - 20, SY0 - d.h * 0.4, u), 3, 3);
            }
            ctx.restore();
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-v * 2.2);
        var im = H.bil("saltboesse");
        if (H.klar(im)) {
            /* ChatGPT's saltbøsse; NaCl står på glasset (R21) */
            var sh = 96, sb = im.width * sh / im.height;
            ctx.drawImage(im, -sb / 2, -60, sb, sh);
            H.etiket(ctx, "NaCl", 0, 6, 15);
            ctx.restore();
            return;
        }
        ctx.fillStyle = "#e9edf2";
        NK.rundtRekt(ctx, -22, -40, 44, 70, 9);
        ctx.fill();
        ctx.strokeStyle = "#8d96a3";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#b9c0ca";
        NK.rundtRekt(ctx, -22, -56, 44, 18, 6);
        ctx.fill();
        ctx.fillStyle = "#14181f";
        ctx.font = "600 16px Lexend, 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("NaCl", 0, -2);
        ctx.restore();
    };

    NK.SimRust = SimRust;
}());
