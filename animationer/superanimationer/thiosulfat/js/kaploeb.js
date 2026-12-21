/* =====================================================================
   kaploeb.js - kapløbet med tre glas (runde T24b og T24c, 3. dec. 2026)

   Niels 3. dec. 2026: det var frustrerende selv at stoppe uret, krydset
   kunne ikke ses oppefra, og ventetiden var lang. Nu står tre bægerglas
   side om side på hver sit papir med et kryds og ses skråt oppefra, så
   krydset ses gennem bunden. Ét klik hælder syren i alle tre på én gang.
   Det fælles ur går hurtigere end virkeligheden, så det langsomste glas
   tager ca. 5 s, og hvert glas får sin tid, når dets kryds er væk. Uret
   stopper selv, når det sidste kryds er væk.

   T24c (Niels): uret går i almindelig tid, hældningen er roligere, og
   krydset ligger på papiret under væsken. Det bliver sløret og svagere,
   mens væsken bliver mælket, og er helt dækket, når [S₂O₃²⁻] er faldet 2,0 mM.

   5. dec. 2026: Et glas kan være færdigt fra start (g.faerdig: krydset er væk og
   tiden står under det). Så hældes der kun i de andre, og uret måler kun dem
   (Niels: et fjerde glas ved 50 °C ved siden af de tre fra før).

   Glasset, måleglasset, stopuret, termometeret, papiret og krydset er fotos
   (foto/, 19. dec. 2026, R27). Væsken, uklarheden, viseren og tallene
   tegnes her. Indtil et foto er hentet, tegnes en enkel figur.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, K = NK.Kemi, rundt = NK.Opgavemotor.rundt;

    /* Mål i fotoene som brøkdele af bredde og højde. Glasset: indersiden ved bunden (cx, yb, rxb, ryb) og ved
       randen (yt, rxt, ryt); 1 mL flytter overfladen ml af højden. Måleglasset: læben (lx, ly), indersiden
       (x0, x1) og bunden (yb). Uret: skivens midte og radius */
    var BO = { r: 593 / 620, cx: 0.46, rxb: 0.379, yb: 0.742, ryb: 0.2226, rxt: 0.413, yt: 0.274, ryt: 0.245, ml: 0.0046 };
    var MG = { r: 3.024, lx: 0.142, ly: 0.089, x0: 0.262, x1: 0.746, yb: 0.8525, ry: 0.042, ml: 0.017 };
    var UR = { r: 560 / 374, cx: 0.4987, cy: 0.6607, rs: 0.433 };
    var MAELK = [246, 241, 214];

    function lerp(a, b, u) { return a + (b - a) * u; }

    /* o: { glas: [{ x, y }] (midten af glassets bund på papiret), b (glassets bredde),
            maale: { dx, dy, b } (måleglasset i forhold til glasset), ur: { x, y, b } } */
    function Kaploeb(o) {
        this.o = o;
        this.koe = new H.Koe();
        this.under = null;          /* sim'ens etiketter under hvert glas: function (i) -> [{ tekst, spm }] */
        this.nulstil({ glas: [{}, {}, {}] });
    }
    var P = Kaploeb.prototype;

    /* g: { glas: [{ c, h, T, navn, linje2, faerdig }], pos (pladser i stedet for o.glas), fart } */
    P.nulstil = function (g) {
        var o = this.o, mig = this;
        var pos = (g.pos || o.glas).slice(0, g.glas.length);
        this.urPos = o.ur;
        this.koe.tom();
        this.glas = pos.map(function (p, i) {
            var d = g.glas[i] || {};
            return { i: i, x: p.x, y: p.y, b: p.b || o.b, V: 45, c: d.c || 0.10, h: d.h || 0.10, T: d.T === undefined ? 20 : d.T,
                     navn: d.navn || "", linje2: d.linje2 || "", r: null, tid: null, faerdig: !!d.faerdig };
        });
        this.maale = this.glas.map(function (gl) {
            var k = gl.b / o.b;
            var m = { i: gl.i, x: gl.x + o.maale.dx * k, y: gl.y + o.maale.dy * k, b: o.maale.b * k, V: 5, tom: false, pose: null, hjem: null };
            m.hjem = mig.hjemPose(m);
            m.pose = { x: m.hjem.x, y: m.hjem.y, a: 0 };
            return m;
        });
        this.t = 0;                 /* sekunder (på uret) siden syren ramte glassene */
        this.startet = false;
        this.ur = { t: 0, gaar: false, stoppet: false, fart: g.fart || 1 };
        this.straaler = null;
        this.maksDt = 0;
        /* De færdige glas: krydset er væk, tiden står under dem, og måleglasset er tomt */
        this.glas.forEach(function (gl, i) {
            if (!gl.faerdig) return;
            var v = K.v(gl.c, gl.h, gl.T);
            gl.r = { v: v, dt: K.S_KRYDS / v };
            gl.tid = gl.r.dt;
            gl.V = 50;
            mig.maale[i].V = 0; mig.maale[i].tom = true;
        });
    };
    P.nye = function () { return this.glas.filter(function (g) { return !g.faerdig; }); };

    P.iGang = function () { return this.koe.gang(); };

    /* ----- Reaktionerne og uret --------------------------------------------------------------- */
    P.start = function () {
        this.nye().forEach(function (g) {
            var v = K.v(g.c, g.h, g.T);
            g.r = { v: v, dt: K.S_KRYDS / v };
            g.tid = null;
        });
        this.maksDt = Math.max.apply(null, this.nye().map(function (g) { return g.r.dt; }));
        this.t = 0;
        this.startet = true;
        this.ur = { t: 0, gaar: true, stoppet: false, fart: this.ur.fart };
    };
    /* Svovlet i glas i i forhold til det, der skjuler krydset (1 = krydset er væk) */
    P.f = function (i) {
        var g = this.glas[i];
        if (g.faerdig) return 1.5;
        return g.r ? g.r.v * Math.min(this.t, g.r.dt * 1.5) / K.S_KRYDS : 0;
    };
    P.alleVaek = function () { return this.startet && this.glas.every(function (g) { return g.tid !== null; }); };
    /* Hele kapløbet på én gang (Vis svaret og en løst opgave) */
    P.helt = function () {
        this.koe.tom();
        this.maale.forEach(function (m) { if (!m.tom) { this.glas[m.i].V += m.V; m.V = 0; m.tom = true; } m.pose = { x: m.hjem.x, y: m.hjem.y, a: 0 }; }, this);
        if (!this.startet) this.start();
        this.straaler = null;
        this.t = this.maksDt * 1.3;
        this.glas.forEach(function (g) { g.tid = g.r.dt; });
        this.ur.t = this.maksDt;
        this.ur.gaar = false;
        this.ur.stoppet = true;
    };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        if (!this.startet) return;
        if (this.t < this.maksDt * 1.3) this.t = Math.min(this.maksDt * 1.3, this.t + dt * this.ur.fart);
        var t = this.t;
        this.glas.forEach(function (g) { if (g.tid === null && t >= g.r.dt) g.tid = g.r.dt; });
        if (this.ur.gaar) {
            this.ur.t = Math.min(t, this.maksDt);
            if (this.alleVaek()) { this.ur.gaar = false; this.ur.stoppet = true; this.ur.t = this.maksDt; }
        }
    };

    /* ----- Måleglassene: alle tre hældes i på én gang ------------------------------------------- */
    P.mgMaal = function (m) { return { b: m.b, h: m.b * MG.r }; };
    P.hjemPose = function (m) {
        var s = this.mgMaal(m);
        return { x: m.x - s.b / 2 + MG.lx * s.b, y: m.y - s.h + MG.ly * s.h, a: 0 };
    };
    P.rand = function (g) {
        var h = g.b * BO.r;
        return { y: g.y - (BO.yb - BO.yt) * h, rx: BO.rxt * g.b, ry: BO.ryt * h };
    };
    P.haeld = function (straks) {
        if (this.startet || this.koe.gang()) return false;
        var mig = this;
        if (straks) {
            this.maale.forEach(function (m) { if (m.tom) return; mig.glas[m.i].V += m.V; m.V = 0; m.tom = true; });
            this.start();
            return true;
        }
        var aktive = this.maale.filter(function (m) { return !m.tom; });
        var fra = aktive.map(function (m) { return { x: m.hjem.x, y: m.hjem.y, a: 0 }; });
        var til = aktive.map(function (m) { var g = mig.glas[m.i], r = mig.rand(g); return { x: g.x + r.rx * 0.35, y: r.y - r.ry * 0.2 - 8, a: -2.0 }; });
        this.koe.paa(0.8, function (u) {
            aktive.forEach(function (m, i) { m.pose = { x: lerp(fra[i].x, til[i].x, u), y: lerp(fra[i].y, til[i].y, u) - Math.sin(u * Math.PI) * 26, a: lerp(0, til[i].a, u) }; });
        }).paa(1.2, function (u) {
            mig.straaler = [];
            aktive.forEach(function (m, i) {
                var g = mig.glas[m.i];
                m.V = 5 * (1 - u);
                g.V = 45 + 5 * u;
                if (u < 0.96) mig.straaler.push({ x: til[i].x - 2, y0: til[i].y + 4, y1: mig.overflade(g).y });
            });
        }, function () {
            aktive.forEach(function (m) { m.V = 0; m.tom = true; mig.glas[m.i].V = 50; });
            mig.straaler = null;
        }, function () { mig.start(); })
            .paa(0.7, function (u) {
                aktive.forEach(function (m, i) { m.pose = { x: lerp(til[i].x, fra[i].x, u), y: lerp(til[i].y, fra[i].y, u) - Math.sin(u * Math.PI) * 18, a: lerp(til[i].a, 0, u) }; });
            });
        return true;
    };
    P.overflade = function (g) {
        var h = g.b * BO.r, u = Math.min(1, BO.ml * g.V / (BO.yb - BO.yt));
        return { y: g.y - BO.ml * h * g.V, rx: lerp(BO.rxb, BO.rxt, u) * g.b, ry: lerp(BO.ryb, BO.ryt, u) * h };
    };

    /* ----- Steder og klik ----------------------------------------------------------------- */
    P.sted = function (id) {
        var mig = this;
        /* Den gule ramme og boblen står ved det første måleglas; et klik på et hvilket som helst af dem hælder i alle tre */
        if (id === "syre") return this.mgSted(this.maale.filter(function (m) { return !m.tom; })[0] || this.maale[0]);
        var mg = /^syre(\d)$/.exec(id || "");
        if (mg) return this.mgSted(this.maale[+mg[1]]);
        if (id === "ur") { var u = this.urPos, uh = u.b * UR.r; return { x: u.x - UR.cx * u.b, y: u.y - UR.cy * uh, b: u.b, h: uh, luft: 4 }; }
        var mm = /^(glas|under|kryds)(\d)$/.exec(id || "");
        if (mm) {
            var g = this.glas[+mm[2]], h = g.b * BO.r;
            if (mm[1] === "glas") return { x: g.x - BO.cx * g.b, y: g.y - BO.yb * h, b: g.b, h: h, luft: 4 };
            if (mm[1] === "kryds") return { x: g.x - BO.rxb * g.b, y: g.y - BO.ryb * h, b: 2 * BO.rxb * g.b, h: 2 * BO.ryb * h };
            return this.underSted && this.underSted[+mm[2]] || { x: g.x - 50, y: g.y + 60, b: 100, h: 30 };
        }
        return null;
    };
    P.mgSted = function (m) { var s = this.mgMaal(m); return { x: m.x - s.b / 2 - 6, y: m.y - s.h - 4, b: s.b + 12, h: s.h + 8, luft: 4, side: "over" }; };
    P.hvad = function (pt, ider) {
        for (var i = 0; i < ider.length; i++) {
            if (ider[i] === "syre") { for (var k = 0; k < this.maale.length; k++) if (!this.maale[k].tom && H.inden(pt, this.sted("syre" + k), 2)) return "syre"; continue; }
            if (H.inden(pt, this.sted(ider[i]), 2)) return ider[i];
        }
        return null;
    };

    /* ----- Tegningen ------------------------------------------------------------------------- */
    P.tegn = function (ctx, lys) {
        lys = lys || {};
        var mig = this;
        this.glas.forEach(function (g) { mig.tegnPapir(ctx, g); });
        this.glas.forEach(function (g) { mig.tegnGlas(ctx, g); });
        this.maale.forEach(function (m) { if (!mig.erLoeftet(m)) mig.tegnMaale(ctx, m); });
        if (lys.syre) {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
            ctx.lineWidth = 4;
            this.maale.forEach(function (m) { if (m.tom) return; var q = mig.mgMaal(m); rundt(ctx, m.x - q.b / 2 - 5, m.y - q.h - 5, q.b + 10, q.h + 10, 8); ctx.stroke(); });
            ctx.restore();
        }
        this.tegnUr(ctx);
        this.glas.forEach(function (g) { mig.tegnEtiketter(ctx, g); });
        this.maale.forEach(function (m) { if (mig.erLoeftet(m)) mig.tegnMaale(ctx, m); });
        if (this.straaler) this.straaler.forEach(function (s) {
            ctx.save();
            ctx.strokeStyle = "rgba(214, 230, 242, 0.85)";
            ctx.lineWidth = 3.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(s.x, s.y0);
            ctx.quadraticCurveTo(s.x - 3, (s.y0 + s.y1) / 2, s.x - 6, s.y1);
            ctx.stroke();
            ctx.restore();
        });
    };
    P.erLoeftet = function (m) { return m.pose.a !== 0 || m.pose.x !== m.hjem.x || m.pose.y !== m.hjem.y; };

    /* Papiret ligger lidt på skrå under glasset */
    P.tegnPapir = function (ctx, g) {
        var pa = H.bil("papir");
        if (H.klar(pa)) {
            var pb = g.b * 1.26, ph = g.b * 0.62;
            ctx.save();
            ctx.shadowColor = "rgba(0, 0, 0, 0.6)"; ctx.shadowBlur = 9; ctx.shadowOffsetY = 4;
            ctx.drawImage(pa, g.x - pb / 2, g.y + g.b * 0.02 - ph / 2, pb, ph);
            ctx.restore();
            return;
        }
        var b = g.b, x = g.x, y = g.y + b * 0.02, hb = b * 0.6, hh = b * 0.3;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.beginPath();
        ctx.moveTo(x - hb * 0.94 + 4, y - hh + 5); ctx.lineTo(x + hb * 0.94 + 4, y - hh + 5); ctx.lineTo(x + hb + 4, y + hh + 5); ctx.lineTo(x - hb + 4, y + hh + 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f4f2ec";
        ctx.beginPath();
        ctx.moveTo(x - hb * 0.94, y - hh); ctx.lineTo(x + hb * 0.94, y - hh); ctx.lineTo(x + hb, y + hh); ctx.lineTo(x - hb, y + hh);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#cfcabb";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
    };
    /* Krydset er tegnet med sort tusch på papiret under glasset. Det ses gennem
       væsken og bliver sløret, efterhånden som svovlet spreder lyset */
    P.tegnKryds = function (ctx, g) {
        var h = g.b * BO.r, a = BO.rxb * g.b * 0.6, ay = BO.ryb * h * 0.6, u = Math.min(1, this.f(g.i));
        ctx.save();
        if (u > 0.02 && "filter" in ctx) ctx.filter = "blur(" + (u * g.b * 0.022).toFixed(1) + "px)";
        var kr = H.bil("kryds");
        if (H.klar(kr)) {
            ctx.globalAlpha = 0.92;
            ctx.drawImage(kr, g.x - a * 1.08, g.y - ay * 1.08, a * 2.16, ay * 2.16);
            ctx.restore();
            return;
        }
        ctx.strokeStyle = "#15181d";
        ctx.lineWidth = g.b * 0.05;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(g.x - a, g.y - ay); ctx.lineTo(g.x + a, g.y + ay);
        ctx.moveTo(g.x + a, g.y - ay); ctx.lineTo(g.x - a, g.y + ay);
        ctx.stroke();
        ctx.restore();
    };
    /* Væsken: klar som vand fra start og mælket gullig af svovlet. Hvor meget af
       krydset der kan ses, er (1 - f)^1,15, så det er helt dækket ved f = 1 */
    P.uklar = function (i) {
        var u = Math.min(1, this.f(i)), m = Math.pow(u, 0.6);
        return { alfa: 1 - 0.92 * Math.pow(1 - u, 1.15), r: lerp(200, MAELK[0], m), g: lerp(222, MAELK[1], m), b: lerp(238, MAELK[2], m) };
    };
    P.tegnGlas = function (ctx, g) {
        var b = g.b, h = b * BO.r, x0 = g.x - BO.cx * b, y0 = g.y - BO.yb * h;
        var cx = g.x, rxb = BO.rxb * b, yb = g.y, ryb = BO.ryb * h;
        this.tegnKryds(ctx, g);
        if (g.V > 0.2) {
            var o = this.overflade(g), k = this.uklar(g.i);
            /* Hele væskens omrids: overfladens bagkant, siderne og bundens forkant */
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(cx, o.y, o.rx, o.ry, 0, Math.PI, Math.PI * 2, false);
            ctx.lineTo(cx + rxb, yb);
            ctx.ellipse(cx, yb, rxb, ryb, 0, 0, Math.PI, false);
            ctx.closePath();
            ctx.fillStyle = "rgba(" + Math.round(k.r) + "," + Math.round(k.g) + "," + Math.round(k.b) + "," + k.alfa.toFixed(3) + ")";
            ctx.fill();
            ctx.save();
            ctx.clip();
            var gd = ctx.createLinearGradient(cx - o.rx, 0, cx + o.rx, 0), da = 0.1 + 0.22 * k.alfa;
            gd.addColorStop(0, "rgba(20, 26, 36, " + da.toFixed(3) + ")"); gd.addColorStop(0.2, "rgba(20, 26, 36, 0)");
            gd.addColorStop(0.8, "rgba(20, 26, 36, 0)"); gd.addColorStop(1, "rgba(20, 26, 36, " + da.toFixed(3) + ")");
            ctx.fillStyle = gd;
            ctx.fillRect(cx - o.rx, o.y - o.ry, 2 * o.rx, yb + ryb - o.y + o.ry);
            ctx.restore();
            /* Overfladen er lidt lysere end væsken under den */
            ctx.beginPath();
            ctx.ellipse(cx, o.y, o.rx, o.ry, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(" + Math.round(lerp(k.r, 255, 0.35)) + "," + Math.round(lerp(k.g, 255, 0.35)) + "," + Math.round(lerp(k.b, 255, 0.35)) + "," + (k.alfa * 0.5).toFixed(3) + ")";
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
        }
        if (g.T !== 20 || this.termometre) this.tegnTermometer(ctx, g, h);
        var im = H.bil("baegerglas_oppefra");
        if (H.klar(im)) ctx.drawImage(im, x0, y0, b, h);
        else {
            var r = this.rand(g);
            ctx.save();
            ctx.strokeStyle = "rgba(222, 232, 242, 0.85)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(cx, r.y, r.rx * 1.04, r.ry * 1.04, 0, 0, Math.PI * 2);
            ctx.moveTo(cx - r.rx, r.y); ctx.lineTo(cx - rxb, yb);
            ctx.ellipse(cx, yb, rxb, ryb, 0, Math.PI, 0, true);
            ctx.lineTo(cx + r.rx, r.y);
            ctx.stroke();
            ctx.restore();
        }
    };

    /* Termometeret står i glasset (fane 2): rødt efter temperaturen */
    P.tegnTermometer = function (ctx, g, h) {
        var r = this.rand(g), x = g.x + r.rx * 0.55, yBund = g.y - BO.ryb * h * 0.2, yTop = r.y - h * 0.42, b = 10;
        ctx.save();
        ctx.translate(x, yBund);
        ctx.rotate(0.22);
        var L = yBund - yTop, te = H.bil("termometer");
        if (H.klar(te)) {
            /* Fotoet er 104 x 1000: kuglen forneden er rød, og søjlen i midten tegnes her */
            var tb = L * 0.104 * 1.12, s0 = -0.09 * L, sh = 0.8 * L * Math.max(0, Math.min(1, g.T / 60));
            ctx.drawImage(te, -tb / 2, -L, tb, L);
            ctx.fillStyle = "#c01818";
            ctx.fillRect(-1.3, s0 - sh, 2.6, sh + 3);
            ctx.restore();
            return;
        }
        ctx.fillStyle = "rgba(235, 242, 248, 0.92)";
        rundt(ctx, -b / 2, -L, b, L, b / 2);
        ctx.fill();
        ctx.strokeStyle = "#8d98a6";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#d0342c";
        ctx.beginPath();
        ctx.arc(0, -7, 7.5, 0, Math.PI * 2);
        ctx.fill();
        var hoejde = 16 + (L - 36) * Math.max(0, Math.min(1, g.T / 50));
        ctx.fillRect(-2.3, -hoejde, 4.6, hoejde - 6);
        ctx.restore();
    };

    /* Navnet over glasset og sim'ens tal under papiret (R21) */
    P.tegnEtiketter = function (ctx, g) {
        var r = this.rand(g), yTop = r.y - r.ry - 30;
        if (g.navn) H.etiket(ctx, g.navn, g.x, yTop - (g.linje2 ? 26 : 0), 17);
        if (g.linje2) H.etiket(ctx, g.linje2, g.x, yTop, 16, g.linje2Spm ? true : false);
        this.underSted = this.underSted || [];
        var liste = this.under ? this.under(g.i) : [];
        if (!liste.length) { this.underSted[g.i] = null; return; }
        var y = g.y + g.b * 0.3 + 26, ramme = {}, bred = 0, yy = y;
        liste.forEach(function (e) {
            var ekstra = (String(e.tekst).split("\n").length - 1) * 17 * 1.2;   /* etiketter med to linjer */
            var rr = H.etiket(ctx, e.tekst, g.x, yy + ekstra / 2, 17, e.spm);
            if (e.id) ramme[e.id] = rr;
            if (rr) bred = Math.max(bred, rr.b);
            yy += 32 + ekstra;
        });
        bred = bred || 120;
        this.underSted[g.i] = { x: g.x - bred / 2, y: y - 14, b: bred, h: yy - y - 4 };
        this.etiketSted = this.etiketSted || {};
        for (var k in ramme) this.etiketSted[k] = ramme[k];
    };

    P.tegnMaale = function (ctx, m) {
        var s = this.mgMaal(m), p = m.pose, b = s.b, h = s.h;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.translate(-MG.lx * b, -MG.ly * h);
        if (m.V > 0.05) {
            var yb = MG.yb * h, top = yb - MG.ml * h * m.V * 4;
            var mx = (MG.x0 + MG.x1) / 2 * b, mr = (MG.x1 - MG.x0) / 2 * b, my = MG.ry * h;
            ctx.fillStyle = "rgba(196, 218, 236, 0.55)";
            ctx.beginPath();
            ctx.ellipse(mx, top, mr, my, 0, Math.PI, Math.PI * 2);
            ctx.lineTo(mx + mr, yb);
            ctx.ellipse(mx, yb, mr, my, 0, 0, Math.PI);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath(); ctx.ellipse(mx, top, mr, my, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 255, 255, 0.28)"; ctx.fill();
        }
        var im = H.bil("maaleglas");
        if (H.klar(im)) ctx.drawImage(im, 0, 0, b, h);
        else {
            ctx.strokeStyle = "rgba(222, 232, 242, 0.85)";
            ctx.lineWidth = 2.5;
            ctx.strokeRect(MG.x0 * b, 2, (MG.x1 - MG.x0) * b, MG.yb * h);
        }
        ctx.restore();
        if (p.a === 0 && !m.tom) H.etiket(ctx, "HCl", m.x, m.y - h * 0.62, 14);
    };

    P.tegnUr = function (ctx) {
        var u = this.urPos, b = u.b, h = b * UR.r, x0 = u.x - UR.cx * b, y0 = u.y - UR.cy * h, r = UR.rs * b;
        var im = H.bil("stopur");
        if (H.klar(im)) ctx.drawImage(im, x0, y0, b, h);
        else {
            ctx.save();
            ctx.fillStyle = "#c9ced5";
            ctx.beginPath(); ctx.arc(u.x, u.y, r * 1.12, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(u.x, u.y, r, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        ctx.save();
        ctx.strokeStyle = "#2a2f38";
        for (var i = 0; i < 60; i++) {
            var vi = i / 30 * Math.PI, stor = i % 5 === 0, r1 = r * (stor ? 0.84 : 0.9);
            ctx.lineWidth = stor ? Math.max(1.6, r * 0.035) : Math.max(0.8, r * 0.014);
            ctx.beginPath();
            ctx.moveTo(u.x + Math.cos(vi) * r1, u.y + Math.sin(vi) * r1);
            ctx.lineTo(u.x + Math.cos(vi) * r * 0.96, u.y + Math.sin(vi) * r * 0.96);
            ctx.stroke();
        }
        ctx.restore();
        [[0, "60"], [15, "15"], [30, "30"], [45, "45"]].forEach(function (z) {
            var v = z[0] / 60 * Math.PI * 2 - Math.PI / 2;
            H.tekst(ctx, z[1], u.x + Math.cos(v) * r * 0.63, u.y + Math.sin(v) * r * 0.63 + 1, Math.max(11, r * 0.24), "#2a2f38", "center", "600");
        });
        var t = this.ur.t, a = (t % 60) / 60 * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.strokeStyle = "#c62f25";
        ctx.lineWidth = Math.max(2.5, r * 0.04);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(u.x - Math.cos(a) * r * 0.16, u.y - Math.sin(a) * r * 0.16);
        ctx.lineTo(u.x + Math.cos(a) * r * 0.86, u.y + Math.sin(a) * r * 0.86);
        ctx.stroke();
        ctx.fillStyle = "#2a2f38";
        ctx.beginPath(); ctx.arc(u.x, u.y, r * 0.07, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        H.etiket(ctx, K.k2(t, 1) + " s", u.x, y0 + h + 20, 22);
        /* Skulle uret gå hurtigere end virkeligheden, står det over uret */
        if (this.ur.fart > 1) H.tekst(ctx, "Uret går " + this.ur.fart + " gange så hurtigt", u.x, y0 - 10, 15, "#dfe5ec", "center", "600");
    };

    Kaploeb.BO = BO;
    NK.Kaploeb = Kaploeb;
}());
