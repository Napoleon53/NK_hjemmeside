/* =====================================================================
   sim_skib.js - fane 2: Skibet (forsøg og begreb)

   Runde T20 (3. dec. 2026). Agterenden af et skib i havvand: skroget er
   af jern, og propellen er af bronze, som regnes som kobber. Paa kajen
   ligger klodser af zink, magnesium og kobber. Eleven trækker en klods ned
   paa den stiplede plads paa skroget og klikker paa kalenderen: hvert klik
   er ét år (1,3 sekund). Det mindst ædle metal paa skibet afgiver
   elektronerne, som gaar gennem skroget til propellen, og ionerne gaar ud
   i havvandet. Enten ruster skroget ved propellen, eller ogsaa svinder
   klodsen. Modellen er K.sejl i js/kemi.js.

   I opgave 5 stopper året, naar zinkklodsen er brugt op, og den brugte
   klods lægges i kassen paa kajen, saa eleven kan tælle klodserne.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi, H = NK.Hj;
    var BORD = 600;
    var WL = 175, DAEK = 96, KOEL = 372;
    /* ChatGPT's skib (bil/skib.png, 1422 x 869): dækket ved y 312, vandlinjen ved 471, kølen ved 868,
       akslens ende ved (138, 701). s: scenens enheder pr. billedpunkt. hale: herfra gentages skroget mod højre. */
    var SKIB = { x0: 323.5, y0: DAEK - 312 * 0.496, s: 0.496, hale: 1022 };
    var PROP = { x: 392, y: 289, r: 50 };
    var AKSEL = { x: 424, y: 289 };
    var KAL = { x: 640, y: 2, b: 92, h: 88 };
    var KAJ = { x1: 262, y: 108, t: 16 };
    var STAK = { Zn: 60, Mg: 138, Cu: 216 };
    var KB = 60, KH = 28;
    var PLADS = [{ x: 560, y: 196, b: 80, h: 38 }, { x: 742, y: 196, b: 80, h: 38 }];
    var KASSE = { x: 150, y: 50, b: 92, h: 58 };
    var AAR_S = 3;
    var NAVN = { Zn: "zink", Mg: "magnesium", Cu: "kobber" };

    function aarTekst(a) {
        return Math.abs(a - Math.round(a)) < 0.05 ? String(Math.round(a)) : a.toFixed(1).replace(".", ",");
    }

    function froe(n) {
        var s = n;
        return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    }

    function SimSkib() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.part = [];
        var rnd = froe(11), pl = [];
        for (var i = 0; i < 60; i++) {
            var u = rnd(), v = rnd();
            pl.push({ x: 446 + u * u * 520, y: 190 + v * 170, r: 0.4 + rnd() * 0.6, f: rnd() });
        }
        pl = pl.filter(function (p) { return p.x > 450 + Math.max(0, (p.y - 290)) * 0.8 && !(p.y > 182 && p.y < 248 && ((p.x > 548 && p.x < 652) || (p.x > 730 && p.x < 834))); });
        pl.sort(function (a, b) { return Math.hypot(a.x - AKSEL.x, a.y - AKSEL.y) - Math.hypot(b.x - AKSEL.x, b.y - AKSEL.y); });
        this.pletter = pl;
        this.vaerft();
    }
    var P = SimSkib.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 770, 0, 420); };

    P.vaerft = function () {
        this.aar = 0;
        this.rust = 0;
        this.klodser = [null, null];
        this.brugt = 0;
        this.part = [];
        this.sejl = null;
        this.traek = null;
        this.hjem = null;
        this.vend = 0;
    };
    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.vaerft();
        this.pladser = o.pladser || 1;
        this.stak = o.stak || [];
        this.kasse = !!o.kasse;
        this.stopTom = !!o.stopTom;
        this.saetArk(o.ark || []);
    };
    P.friStart = function () {
        this.vaerft();
        this.pladser = 2;
        this.stak = ["Zn", "Mg", "Cu"];
        this.kasse = false;
        this.stopTom = false;
        this.saetArk([]);
    };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };
    P.erstatArk = function (fra, til) { var i = this.arkR.indexOf(fra); if (i >= 0) this.arkR[i] = til; else this.tilfoejArk(til); };

    P.iGang = function () { return !!this.sejl || !!this.hjem || !!this.taber; };

    /* ----- Klodserne -------------------------------------------------------------- */
    P.har = function (metal) { return this.klodser.some(function (k) { return k && k.metal === metal; }); };
    P.aktiv = function (metal) { return this.klodser.some(function (k) { return k && k.metal === metal && k.rest > 0; }); };
    P.rest = function (metal) {
        var r = 0;
        this.klodser.forEach(function (k) { if (k && k.metal === metal) r = Math.max(r, k.rest); });
        return r;
    };
    P.friPlads = function () {
        for (var i = 0; i < this.pladser; i++) if (!this.klodser[i]) return i;
        return -1;
    };
    P.monter = function (metal, i) {
        if (i === undefined) i = this.friPlads();
        if (i < 0) return false;
        this.klodser[i] = { metal: metal, rest: 100 };
        return true;
    };

    /* ----- Et år paa havet --------------------------------------------------------- */
    P.sejlAar = function () {
        if (this.sejl || this.rust >= 100) return;
        var til = Math.floor(this.aar + 1e-6) + 1;
        this.sejl = { til: til, t: 0, spawn: 0 };
    };
    P.springTil = function (aar) {
        /* Uden film (Vis svaret og faerdig) */
        while (this.aar < aar - 1e-6) {
            var dt = Math.min(0.01, aar - this.aar);
            K.sejl(this, dt);
            this.aar += dt;
        }
        this.aar = Math.round(this.aar * 1000) / 1000;
        this.sejl = null;
    };

    /* Opgave 5 uden film: 10 år, og en ny zinkklods, hver gang den gamle er brugt op */
    P.tiAar = function () {
        this.aar = 0; this.rust = 0; this.brugt = 0; this.sejl = null; this.taber = null;
        this.klodser = [{ metal: "Zn", rest: 100 }, null];
        while (this.aar < 10 - 1e-9) {
            var h = Math.min(0.004, 10 - this.aar);
            K.sejl(this, h);
            this.aar += h;
            if (this.klodser[0].rest <= 0) { this.brugt++; this.klodser[0] = { metal: "Zn", rest: 100 }; }
        }
        this.aar = 10;
    };

    P.opdater = function (dt) {
        this.tid += dt;
        var s = this.sejl, mig = this;
        if (s) {
            var skridt = dt / AAR_S, stop = false;
            if (this.aar + skridt >= s.til) { skridt = s.til - this.aar; stop = true; }
            var foer = this.klodser.map(function (k) { return k ? k.rest : 0; });
            /* I smaa skridt, saa en klods kan slippe op midt i året */
            var n = Math.max(1, Math.ceil(skridt / 0.004)), h = skridt / n;
            for (var i = 0; i < n; i++) {
                K.sejl(this, h);
                this.aar += h;
                if (this.stopTom && this.klodser.some(function (k, j) { return k && foer[j] > 0 && k.rest <= 0; })) { stop = true; break; }
            }
            s.spawn -= dt;
            if (s.spawn <= 0 && !stop) { this.udsend(); s.spawn = 0.9; }
            if (stop) {
                this.aar = Math.abs(this.aar - Math.round(this.aar)) < 1e-6 ? Math.round(this.aar) : this.aar;
                this.sejl = null;
                this.vend = 1;
                if (this.stopTom) this.klodser.forEach(function (k, j) { if (k && k.rest <= 0) mig.taber = { j: j, t: 0, metal: k.metal }; });
            }
        }
        if (this.vend > 0) this.vend = Math.max(0, this.vend - dt * 5);
        if (this.taber) {
            this.taber.t += dt / 1.8;
            if (this.taber.t >= 1) { this.klodser[this.taber.j] = null; this.brugt++; this.taber = null; }
        }
        if (this.hjem) {
            this.hjem.t += dt / 0.4;
            if (this.hjem.t >= 1) this.hjem = null;
        }
        this.part.forEach(function (p) { p.t += dt; });
        this.part = this.part.filter(function (p) { return p.t < p.d; });
        this.ark.saet(this.arkHTML());
    };

    /* Ionerne og elektronerne i ét år: fra det, der afgiver elektronerne */
    P.udsend = function () {
        var anode = K.skibAnode(this.klodser), fra;
        if (anode === "Fe") {
            var n = Math.min(this.pletter.length - 1, Math.floor(this.rust / 100 * this.pletter.length) + Math.floor(Math.random() * 4));
            fra = this.pletter[Math.max(0, n)];
        } else {
            var j = this.klodser.map(function (k) { return k && k.metal === anode && k.rest > 0; }).indexOf(true);
            var pl = PLADS[j];
            fra = { x: pl.x + pl.b / 2 + NK.r(-18, 18), y: pl.y + pl.h };
        }
        /* Rolige partikler (Niels 3. dec. 2026: "man når ikke at se hvad der sker") */
        this.part.push({ type: "ion", id: anode, x0: fra.x, y0: fra.y, x1: fra.x + NK.r(-30, 30), y1: fra.y + NK.r(60, 100), t: 0, d: 2.8 });
        this.part.push({ type: "e", x0: fra.x, y0: fra.y - 6, x1: AKSEL.x + 10, y1: AKSEL.y - 8, t: 0, d: 2.2 });
        this.part.push({ type: "e", x0: fra.x + 10, y0: fra.y, x1: AKSEL.x + 14, y1: AKSEL.y + 6, t: -0.35, d: 2.2 });
    };

    /* ----- Arket -------------------------------------------------------------------- */
    P.arkHTML = function () {
        var t = H.trin(this);
        return t && t.rk ? '<div class="rk-stor">' + H.raekke({ Mg: 1, Zn: 1, Fe: 1, Cu: 1 }) + "</div>" : "";
    };

    /* Resultatet som etiket på stedet (runde T20c); "?" til eleven har svaret (R13) */
    var RES = { uden: ["36 % rust", 770, 300], cu: ["60 % rust", 770, 300], zink: ["zinken er mindre", 600, 256],
                mg: ["brugt op på under 2 år", 600, 256], ti: ["3 zinkklodser", 196, 30] };
    P.resultat = function () {
        if (this.aar <= 0) return null;
        /* Kun et resultat, der passer til klodserne på skibet nu */
        var ingen = !this.klodser.some(Boolean);
        var ok = { uden: ingen && this.brugt === 0, zink: this.har("Zn"), cu: this.har("Cu"),
                   mg: this.har("Mg") || (ingen && this.brugt > 0), ti: this.brugt > 0 && this.har("Zn") };
        for (var i = this.arkR.length - 1; i >= 0; i--) {
            var k = this.arkR[i], id = k.replace(/\?$/, ""), r = RES[id];
            if (r && ok[id]) return { id: id, spm: /\?$/.test(k), tekst: r[0], x: r[1], y: r[2] };
        }
        return null;
    };

    /* ----- Steder ------------------------------------------------------------------- */
    P.stakKasse = function (m) { return { x: STAK[m] - KB / 2 - 4, y: KAJ.y - 2 * KH - 4, b: KB + 8, h: 2 * KH + 4, luft: 5, side: "under" }; };
    P.sted = function (id) {
        if (id === "kalender") return { x: KAL.x, y: KAL.y, b: KAL.b, h: KAL.h, luft: 5, side: "hoejre" };
        var m = /^stak-(\w+)$/.exec(id || "");
        if (m) return this.stakKasse(m[1]);
        m = /^plads-(\d)$/.exec(id || "");
        if (m) { var p = PLADS[+m[1]]; return { x: p.x, y: p.y, b: p.b, h: p.h, luft: 5, side: "under" }; }
        if (RES[id]) return { x: RES[id][1] - 70, y: RES[id][2] - 16, b: 140, h: 32, luft: 2, side: "over" };
        if (id === "propel") return { x: PROP.x - 20, y: PROP.y - PROP.r, b: 60, h: 2 * PROP.r };
        if (id === "kasse") return { x: KASSE.x, y: KASSE.y, b: KASSE.b, h: KASSE.h, luft: 4, side: "hoejre" };
        return this.motor.domSted(this.ark.find(id));
    };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        if (H.inden(pt, this.sted("kalender"), 4)) return "kalender";
        for (var m in STAK) if (STAK.hasOwnProperty(m) && this.stak.indexOf(m) >= 0 && H.inden(pt, this.stakKasse(m), 3)) return "stak-" + m;
        for (var i = 0; i < this.pladser; i++) if (this.klodser[i] && H.inden(pt, this.sted("plads-" + i), 4)) return "plads-" + i;
        return null;
    };
    P.traekkes = function (id) { return /^stak-/.test(id || ""); };
    P.grib = function (id, pt) { this.traek = { metal: id.slice(5), x: pt.x, y: pt.y }; };
    P.flyt = function (id, pt) { if (this.traek) { this.traek.x = pt.x; this.traek.y = pt.y; } };
    P.slip = function (id, pt) {
        var t = this.traek;
        this.traek = null;
        if (!t) return;
        var j = this.friPlads();
        if (j >= 0) {
            var p = PLADS[j];
            if (Math.hypot(pt.x - (p.x + p.b / 2), pt.y - (p.y + p.h / 2)) < 110) { this.monter(t.metal, j); return; }
        }
        /* Klodsen glider roligt tilbage til kajen */
        this.hjem = { metal: t.metal, x: pt.x, y: pt.y, t: 0 };
    };
    P.klik = function (id) {
        if (id === "kalender") { this.sejlAar(); return; }
        var m = /^stak-(\w+)$/.exec(id || "");
        if (m) { this.monter(m[1]); return; }
        m = /^plads-(\d)$/.exec(id || "");
        if (m && this.motor && this.motor.erFri()) this.klodser[+m[1]] = null;
    };

    /* ----- Tegningen ------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        this.tegnHav(ctx, tid);
        this.tegnSkib(ctx, tid, over);
        this.tegnKaj(ctx, over);
        H.kalender(ctx, KAL.x, KAL.y, KAL.b, KAL.h, "År", aarTekst(this.aar), this.vend, over === "kalender");
        this.tegnPartikler(ctx);
        var res = this.resultat();
        if (res) H.etiket(ctx, res.spm ? "?" : res.tekst, res.x, res.y, 18, res.spm);
        if (this.traek) this.tegnKlods(ctx, this.traek.x, this.traek.y, KB, KH, this.traek.metal, 100);
        if (this.hjem) {
            var u = NK.blod(this.hjem.t), mx = STAK[this.hjem.metal], my = KAJ.y - KH / 2;
            this.tegnKlods(ctx, NK.lerp(this.hjem.x, mx, u), NK.lerp(this.hjem.y, my, u), KB, KH, this.hjem.metal, 100);
        }
    };

    P.tegnHav = function (ctx, tid) {
        var g = ctx.createLinearGradient(0, -200, 0, WL);
        g.addColorStop(0, "#1b2130");
        g.addColorStop(1, "#2f3b52");
        ctx.fillStyle = g;
        ctx.fillRect(-800, -600, 2800, WL + 600);
        g = ctx.createLinearGradient(0, WL, 0, 560);
        g.addColorStop(0, "#1d6a8c");
        g.addColorStop(1, "#0c2638");
        ctx.fillStyle = g;
        ctx.fillRect(-800, WL, 2800, 800);
        void tid;
    };

    P.skrogSti = function (ctx) {
        ctx.beginPath();
        ctx.moveTo(300, DAEK);
        ctx.lineTo(318, 168);
        ctx.quadraticCurveTo(352, 214, 420, 236);
        ctx.lineTo(AKSEL.x, AKSEL.y);
        ctx.quadraticCurveTo(452, KOEL, 540, KOEL);
        ctx.lineTo(1900, KOEL);
        ctx.lineTo(1900, DAEK);
        ctx.closePath();
    };

    P.tegnSkib = function (ctx, tid, over) {
        var mig = this, i;
        var im = H.bil("skib");
        if (H.klar(im)) {
            /* ChatGPT's skib med rusten tegnet oven på det bare stål under vandlinjen */
            var w = im.width * SKIB.s, h = im.height * SKIB.s, hw = (im.width - SKIB.hale) * SKIB.s;
            ctx.drawImage(this.skibLaerred(im), SKIB.x0, SKIB.y0, w, h);
            for (var sx = SKIB.x0 + w - 1; sx < 1900; sx += hw - 1) ctx.drawImage(im, SKIB.hale, 0, im.width - SKIB.hale, im.height, sx, SKIB.y0, hw, h);
        } else this.tegnSkibGammel(ctx);
        H.tekst(ctx, "M/S REDOX", 410, (DAEK + WL) / 2 - 2, 17, "#e9eef4", "center", "600");
        /* Etiketterne paa skroget og propellen (R21) */
        H.etiket(ctx, "skrog af jern", 1040, 300, 18);
        H.etiket(ctx, "propel af bronze", 330, 352, 16);
        /* Propellen: tre blade set fra siden */
        var v = this.sejl ? tid * 9 : 0.6;
        ctx.fillStyle = "#c79a45";
        ctx.strokeStyle = "#7d5f22";
        ctx.lineWidth = 1.5;
        for (i = 0; i < 3; i++) {
            var a = v + i * Math.PI * 2 / 3, l = Math.cos(a) * PROP.r;
            ctx.beginPath();
            ctx.ellipse(PROP.x, PROP.y - l / 2, 10, Math.max(3, Math.abs(l) / 2), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(PROP.x, PROP.y, 14, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#d8ae58";
        ctx.fill();
        ctx.stroke();
        /* Pladserne: kun den næste frie som stiplet omrids med "?" (R13) */
        var fri = this.friPlads(), visFri = this.traek || (this.motor && this.motor.opfordring() && /^stak-/.test(this.motor.opfordring().id)) || (this.motor && this.motor.erFri());
        for (i = 0; i < 2; i++) {
            var pp = PLADS[i], k = this.klodser[i];
            if (k) {
                var tab = this.taber && this.taber.j === i ? this.taber.t : 0;
                ctx.save();
                if (tab) ctx.globalAlpha = 1 - NK.blod(tab);
                this.tegnKlods(ctx, pp.x + pp.b / 2, pp.y + pp.h / 2 + tab * 30, pp.b - 6, pp.h - 6, k.metal, k.rest);
                ctx.restore();
            } else if (i === fri && visFri) H.plads(ctx, pp.x, pp.y, pp.b, pp.h);
        }
        /* Vandlinjen med smaa bølger */
        ctx.strokeStyle = "rgba(190, 225, 250, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        var fart = this.sejl ? 60 : 12;
        for (var wx = -800; wx <= 2000; wx += 8) {
            var wy = WL + Math.sin((wx + tid * fart) / 26) * 2.2;
            if (wx === -800) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        void over; void mig;
    };

    /* Den tegnede udgave, indtil billedet er hentet */
    P.tegnSkibGammel = function (ctx) {
        var i;
        /* Overbygningen */
        ctx.fillStyle = "#d9dde3";
        ctx.fillRect(600, 30, 220, DAEK - 30);
        ctx.fillStyle = "#33435c";
        for (i = 0; i < 5; i++) ctx.fillRect(614 + i * 40, 44, 28, 16);
        ctx.strokeStyle = "#8d96a3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(300, DAEK - 10);
        ctx.lineTo(1900, DAEK - 10);
        for (var rx = 306; rx < 1900; rx += 26) { ctx.moveTo(rx, DAEK - 10); ctx.lineTo(rx, DAEK); }
        ctx.stroke();
        /* Roret og akslen */
        ctx.fillStyle = "#5c6673";
        ctx.fillRect(330, 200, 20, 118);
        ctx.fillStyle = "#8d7a4a";
        ctx.fillRect(PROP.x, AKSEL.y - 5, AKSEL.x - PROP.x + 6, 10);
        /* Skroget: jern under vandlinjen, malet over den */
        this.skrogSti(ctx);
        var g = ctx.createLinearGradient(0, WL, 0, KOEL);
        g.addColorStop(0, "#8a95a4");
        g.addColorStop(1, "#5e6774");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.save();
        this.skrogSti(ctx);
        ctx.clip();
        ctx.fillStyle = "#262d3c";
        ctx.fillRect(0, DAEK - 2, 1900, WL - DAEK + 2);
        ctx.fillStyle = "#b9c0ca";
        ctx.fillRect(0, WL - 5, 1900, 3);
        ctx.strokeStyle = "rgba(20, 24, 30, 0.25)";
        ctx.lineWidth = 1;
        for (var py = WL + 40; py < KOEL; py += 48) { ctx.beginPath(); ctx.moveTo(0, py + 0.5); ctx.lineTo(1900, py + 0.5); ctx.stroke(); }
        for (var px = 480; px < 1900; px += 100) { ctx.beginPath(); ctx.moveTo(px + 0.5, WL); ctx.lineTo(px + 0.5, KOEL); ctx.stroke(); }
        /* Rusten: pletterne nærmest propellen først */
        var vis = this.rust / 100 * this.pletter.length;
        for (i = 0; i < this.pletter.length && i < vis; i++) {
            var p = this.pletter[i], st = Math.min(1, vis - i) * (10 + 14 * p.r);
            ctx.fillStyle = p.f < 0.5 ? "#a9521f" : "#8a3f15";
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, st * 1.25, st * 0.8, p.f * 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
        this.skrogSti(ctx);
        ctx.strokeStyle = "#1a1e26";
        ctx.lineWidth = 2;
        ctx.stroke();
    };

    /* Skibet og rusten i et lærred for sig, så rusten kun lægger sig på stålet (source-atop) */
    P.skibLaerred = function (im) {
        var c = this.laerred || (this.laerred = document.createElement("canvas"));
        if (c.width !== im.width) { c.width = im.width; c.height = im.height; }
        var g = c.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = "source-over";
        g.clearRect(0, 0, c.width, c.height);
        g.drawImage(im, 0, 0);
        var vis = this.rust / 100 * this.pletter.length;
        if (vis > 0) {
            g.globalCompositeOperation = "source-atop";
            g.beginPath();
            g.rect(0, (WL + 4 - SKIB.y0) / SKIB.s, c.width, c.height);
            g.clip();
            g.setTransform(1 / SKIB.s, 0, 0, 1 / SKIB.s, -SKIB.x0 / SKIB.s, -SKIB.y0 / SKIB.s);
            for (var i = 0; i < this.pletter.length && i < vis; i++) {
                var p = this.pletter[i], st = Math.min(1, vis - i) * (10 + 14 * p.r);
                var rb = H.bil("rust_" + (i % 6));
                if (H.klar(rb)) {
                    /* ChatGPT's rustpletter (bil/rust_*.png), løbene peger nedad */
                    var rw = st * 2.9, rh = rw * rb.height / rb.width;
                    g.drawImage(rb, p.x - rw / 2, p.y - rh * 0.42, rw, rh);
                    continue;
                }
                g.fillStyle = p.f < 0.5 ? "#a9521f" : "#8a3f15";
                g.beginPath();
                g.ellipse(p.x, p.y, st * 1.25, st * 0.8, p.f * 3, 0, Math.PI * 2);
                g.fill();
            }
        }
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = "source-over";
        return c;
    };

    /* (x, y): midten. rest: procent tilbage, klodsen svinder ind mod midten. */
    P.tegnKlods = function (ctx, x, y, b, h, metal, rest) {
        var F = K.METAL[metal], f = 0.25 + 0.75 * Math.sqrt(Math.max(0, rest) / 100);
        var bb = b * f, hh = h * (0.5 + 0.5 * f);
        if (rest <= 0) return;
        var im = H.bil("klods_" + metal);
        if (H.klar(im)) {
            ctx.drawImage(im, x - bb / 2, y - hh / 2, bb, hh);
            if (bb > 30) H.tekst(ctx, metal, x, y + 1, 16, metal === "Cu" ? "#2a1407" : "#1b222b", "center", "600");
            return;
        }
        var g = ctx.createLinearGradient(0, y - hh / 2, 0, y + hh / 2);
        g.addColorStop(0, H.lysere(F.farve, 0.35));
        g.addColorStop(1, H.lysere(F.farve, -0.2));
        NK.rundtRekt(ctx, x - bb / 2, y - hh / 2, bb, hh, 4);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = F.kant;
        ctx.stroke();
        if (bb > 30) H.tekst(ctx, metal, x, y + 1, 16, metal === "Cu" ? "#2a1407" : "#1b222b", "center", "600");
    };

    P.tegnKaj = function (ctx, over) {
        var mig = this, kaj = H.bil("kaj");
        if (H.klar(kaj)) {
            /* ChatGPT's kaj (bil/kaj.png): dækket er de øverste 45 punkter, stolperne strækkes ned til bunden */
            /* Én periode er 810 punkter (fra den første til den sidste stolpe), så stolperne ikke står dobbelt */
            var ks = KAJ.t / 45, P0 = 810, kb = P0 * ks, kw = kaj.width * ks;
            ctx.drawImage(kaj, 0, 45, kaj.width, kaj.height - 45, KAJ.x1 - kw, KAJ.y + KAJ.t - 0.5, kw, 440 - KAJ.y);
            ctx.drawImage(kaj, 0, 0, kaj.width, 45, KAJ.x1 - kw, KAJ.y, kw, KAJ.t);
            for (var kx = KAJ.x1 - kw - kb; kx > -900 - kb; kx -= kb - 0.5) {
                ctx.drawImage(kaj, 0, 45, P0, kaj.height - 45, kx, KAJ.y + KAJ.t - 0.5, kb, 440 - KAJ.y);
                ctx.drawImage(kaj, 0, 0, P0, 45, kx, KAJ.y, kb + 0.5, KAJ.t);
            }
        } else {
            ctx.fillStyle = "#3b3128";
            [30, 140, 240].forEach(function (x) { ctx.fillRect(x - 6, KAJ.y, 12, 500); });
            ctx.fillStyle = "#6b5a48";
            ctx.fillRect(-800, KAJ.y, 800 + KAJ.x1, KAJ.t);
            ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
            ctx.fillRect(-800, KAJ.y, 800 + KAJ.x1, 2);
        }
        this.stak.forEach(function (m) {
            var x = STAK[m], lys = over === "stak-" + m;
            mig.tegnKlods(ctx, x + 3, KAJ.y - KH * 1.5 + 1, KB, KH, m, 100);
            mig.tegnKlods(ctx, x, KAJ.y - KH / 2, KB, KH, m, 100);
            if (lys) {
                ctx.strokeStyle = "#f2c53d";
                ctx.lineWidth = 2.5;
                NK.rundtRekt(ctx, x - KB / 2 - 5, KAJ.y - 2 * KH - 5, KB + 13, 2 * KH + 8, 6);
                ctx.stroke();
            }
            /* Navnet under stablen (R21) */
            H.tekst(ctx, NAVN[m], x, KAJ.y + KAJ.t + 13, m === "Mg" ? 14 : 15, "#e6ebf0", "center", "600");
        });
        if (this.kasse) {
            var ka = H.bil("kasse");
            for (var i = 0; i < this.brugt; i++) mig.tegnKlods(ctx, KASSE.x + 24 + i * 22, KASSE.y + 8 - i * 3, 40, 18, "Zn", 22);
            if (H.klar(ka)) {
                var kh = KASSE.b * ka.height / ka.width;
                ctx.drawImage(ka, KASSE.x, KASSE.y + KASSE.h - kh, KASSE.b, kh);
                H.etiket(ctx, "brugte", KASSE.x + KASSE.b / 2, KASSE.y + KASSE.h - kh / 2 + 8, 14);
            } else {
                ctx.fillStyle = "#6b5a48";
                ctx.fillRect(KASSE.x, KASSE.y + 26, KASSE.b, KASSE.h - 26);
                H.tekst(ctx, "brugte", KASSE.x + KASSE.b / 2, KASSE.y + 42, 14, "#f1e9dd", "center", "600");
            }
        }
    };

    P.tegnPartikler = function (ctx) {
        this.part.forEach(function (p) {
            if (p.t < 0) return;
            var u = NK.blod(Math.min(1, p.t / (p.type === "e" ? p.d : 1.1)));
            var x = NK.lerp(p.x0, p.x1, u), y = NK.lerp(p.y0, p.y1, u);
            if (p.type === "e") H.elektron(ctx, x, y, Math.min(1, (p.d - p.t) * 4), 10.5);
            else H.ion(ctx, x, y, p.id, 18, Math.min(1, (p.d - p.t) * 2));
        });
    };

    NK.SimSkib = SimSkib;
}());
