/* =====================================================================
   sim_stoed.js - fane 2: Sammenstød (T22, 3. dec. 2026)

   Bogens B1.2: to partikler reagerer kun, når de støder sammen, og en
   højere koncentration giver flere sammenstød pr. sekund. Magnesium som
   én klump og som tolv små korn i saltsyre.

   To glas med partikler, der bevæger sig i ret linje og støder elastisk
   (todimensionalt, samme fart hele tiden). Fysikken regnes i faste skridt
   på 1/120 s med en fast startværdi for tilfældighederne, så et forsøg
   giver det samme hver gang, uanset skærmen og Rolig fart.

   Glassenes indhold (slags):
     "e"     brilliant blue (E) og ClO⁻; et sammenstød giver produktet
             med sandsynligheden P_E
     "mg"    H⁺ og magnesiumatomer i en klump (6 × 4) eller tolv korn (2 × 1);
             et H⁺, der rammer et Mg-atom, reagerer med sandsynligheden P_MG,
             og der dannes H₂ (to H⁺ forbruges)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;
    var BORD = 384, SKRIDT = 1 / 120;
    var FART = 52, P_E = 0.3, P_MG = 0.07;   /* P_MG var 0,3 med 36 Mg og 40 H⁺ */
    /* Saltsyren er i overskud (Niels 5. dec. 2026: "der er lidt meget mg.. og der er ikke plads
       til syre... normalvis tilsætter man jo h+ i overskud"): 24 Mg-atomer bruger 48 H⁺, og der
       hældes 60 i. Før var det 36 Mg og 40 H⁺. */
    var N_HP = 60;
    var R = { E: 18, P: 18, ClO: 16, Hp: 13, Mg: 14, Mg2: 14 };
    var GLAS = [{ x: 64, y: 40, b: 470, h: 338 }, { x: 666, y: 40, b: 470, h: 338 }];
    var FLASKE = { x: 600, y: BORD };
    var MAAL = 12;                         /* sekunder, der tælles i */
    var N_FORT = 6, N_E2 = 12;             /* ClO⁻ i den fortyndede klorin og E133, der hældes i */
    /* Fortyndet og koncentreret klorin (Niels 5. dec. 2026: koncentreret i stedet for ufortyndet,
       "synligt højere (måske 4 gange højere)", og så langsomt, at et menneske kan følge
       sammenstødene): fire gange så mange ClO⁻, langsomme partikler og 20 s at tælle i.
       Det giver ca. 10 og 40 sammenstød, ca. 2 i sekundet i det koncentrerede glas. */
    var K_E2 = 4, FART_E2 = 10, MAAL_E2 = 20;
    var P_E2 = 0.12;
    /* Afprøvede startværdier til fri leg (selvtesten tjekker, at de alle giver det rigtige billede) */
    var FRI_FROE = { e1: [1234], e2: [9, 13, 10, 31, 26], mg1: [1234], mg2: [34, 52, 123, 150, 145] };

    function froe(s) {
        return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    }
    /* Fysikken bruger kun + − · / og kvadratrod, som alle browsere regner ens
       (Math.hypot, cos og sin kan give forskellige sidste decimaler, og de
       vokser sig store, når partiklerne støder: så kan glassene bytte resultat) */
    function afst(dx, dy) { return Math.sqrt(dx * dx + dy * dy); }
    function retning(rnd) {
        var x, y, m;
        do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; m = x * x + y * y; } while (m < 0.04 || m > 1);
        m = Math.sqrt(m);
        return { x: x / m, y: y / m };
    }

    /* ----- Ét glas ------------------------------------------------------------------- */
    function Glas(nr) {
        this.nr = nr;
        this.G = GLAS[nr];
        this.p = [];
        this.mg = [];
        this.h2 = [];
        this.lys = [];
        this.stoed = 0;          /* sammenstød i tælletiden */
        this.dannet = 0;         /* H₂ i tælletiden */
        this.taeller = false;
        this.vindue = 0;         /* sekunder, der stadig tælles */
        this.fyld = 0.92;
        this.vist = true;
        this.stille = true;      /* partiklerne vugger kun, til der hældes i glasset */
        this.pE = P_E;
    }
    /* Væsken i glasset (glassets inderside er målt på billedet, se H.MAAL) */
    Glas.prototype.indre = function () {
        var G = this.G, I = H.inderside("glas_bredt", G.x, G.y, G.b, G.h), top = I.y + I.h * (1 - this.fyld);
        return { x: I.x + 4, y: top + 4, b: I.b - 8, h: I.y + I.h - top - 8 };
    };
    Glas.prototype.ledig = function (x, y, r) {
        return this.p.every(function (q) { return afst(q.x - x, q.y - y) > q.r + r + 4; }) &&
            this.mg.every(function (m) { return m.vaek || afst(m.x - x, m.y - y) > R.Mg + r + 4; });
    };
    Glas.prototype.tilfoej = function (slags, n, rnd, ind) {
        var I = this.indre(), r = R[slags];
        for (var i = 0; i < n; i++) {
            var x, y, tries = 0;
            do {
                x = I.x + r + rnd() * (I.b - 2 * r);
                y = I.y + r + rnd() * (I.h - 2 * r);
            } while (!this.ledig(x, y, r) && ++tries < 300);
            var v = retning(rnd), f = this.fart || FART;
            this.p.push({ s: slags, x: x, y: ind ? I.y - 30 - rnd() * 60 : y, ty: y, ind: !!ind, vx: v.x * f, vy: v.y * f, r: r, a: 1 });
        }
    };
    Glas.prototype.midt = function () { var G = this.G, I = H.inderside("glas_bredt", G.x, G.y, G.b, G.h); return { x: I.x + I.b / 2, y: I.y + I.h * 0.08 + I.h * 0.92 / 2 }; };
    Glas.prototype.klump = function (korn) {
        var M = this.midt(), cx = M.x, cy = M.y, I = this.indre(), cx0  = cx, d = 2 * R.Mg, mig = this;
        this.mg = [];
        if (!korn) {
            for (var i = 0; i < 6; i++) for (var j = 0; j < 4; j++)
                this.mg.push({ x: cx + (i - 2.5) * d, y: cy + (j - 1.5) * d, lys: 0, a: 1 });
        } else {
            [-1.5, -0.5, 0.5, 1.5].forEach(function (gx) {
                [-1, 0, 1].forEach(function (gy) {
                    var kx = cx + gx * 100, ky = cy + gy * 88;
                    for (var i = 0; i < 2; i++)
                        mig.mg.push({ x: kx + (i - 0.5) * d, y: ky, lys: 0, a: 1 });
                });
            });
        }
    };
    Glas.prototype.antal = function (s) { return this.p.filter(function (q) { return q.s === s && !q.vaek; }).length; };
    Glas.prototype.mgTilbage = function () { return this.mg.filter(function (m) { return !m.vaek; }).length; };

    /* Ét skridt i fysikken */
    Glas.prototype.skridt = function (h, rnd) {
        var I = this.indre(), p = this.p, i, j, a, b;
        for (i = 0; i < p.length; i++) {
            a = p[i];
            if (a.vaek) continue;
            if (a.ind) {             /* falder ned i væsken fra flasken */
                a.y += 140 * h;
                if (a.y >= a.ty) { a.y = a.ty; a.ind = false; }
                continue;
            }
            a.x += a.vx * h; a.y += a.vy * h;
            if (a.x < I.x + a.r) { a.x = I.x + a.r; a.vx = Math.abs(a.vx); }
            if (a.x > I.x + I.b - a.r) { a.x = I.x + I.b - a.r; a.vx = -Math.abs(a.vx); }
            if (a.y < I.y + a.r) { a.y = I.y + a.r; a.vy = Math.abs(a.vy); }
            if (a.y > I.y + I.h - a.r) { a.y = I.y + I.h - a.r; a.vy = -Math.abs(a.vy); }
        }
        for (i = 0; i < p.length; i++) {
            a = p[i];
            if (a.vaek || a.ind) continue;
            if (a.s === "Mg2") continue;
            for (j = i + 1; j < p.length; j++) {
                b = p[j];
                if (b.vaek || b.ind || b.s === "Mg2") continue;
                var dx = b.x - a.x, dy = b.y - a.y, d = afst(dx, dy), m = a.r + b.r;
                if (d >= m || d === 0) continue;
                var nx = dx / d, ny = dy / d, rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                var ov = (m - d) / 2;
                a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
                if (rv >= 0) continue;
                a.vx += rv * nx; a.vy += rv * ny; b.vx -= rv * nx; b.vy -= rv * ny;
                var par = (a.s === "E" && b.s === "ClO") || (a.s === "ClO" && b.s === "E");
                if (!par) continue;
                var e = a.s === "E" ? a : b, c = a.s === "E" ? b : a;
                if (this.taeller) this.stoed++;
                this.lys.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0 });
                if (rnd() < this.pE) { e.s = "P"; e.skift = 0; c.vaek = true; c.ud = 0; }
            }
            if (a.s !== "Hp") continue;
            for (j = 0; j < this.mg.length; j++) {
                var g = this.mg[j];
                if (g.vaek) continue;
                var gx = a.x - g.x, gy = a.y - g.y, gd = afst(gx, gy), gm = a.r + R.Mg;
                if (gd >= gm || gd === 0) continue;
                var ux = gx / gd, uy = gy / gd, vn = a.vx * ux + a.vy * uy;
                a.x = g.x + ux * gm; a.y = g.y + uy * gm;
                if (vn < 0) { a.vx -= 2 * vn * ux; a.vy -= 2 * vn * uy; }
                g.lys = 1;
                if (rnd() < P_MG) this.reagerMg(g, a);
                break;
            }
        }
        /* Mg²⁺ glider gennem H⁺, men støder fra de andre Mg²⁺ og fra atomerne, så de ikke ligger oven i hinanden */
        var ioner = p.filter(function (q) { return q.s === "Mg2" && !q.vaek; });
        for (i = 0; i < ioner.length; i++) {
            a = ioner[i];
            for (j = i + 1; j < ioner.length; j++) {
                b = ioner[j];
                var ex = b.x - a.x, ey = b.y - a.y, ed = afst(ex, ey), em = a.r + b.r;
                if (ed >= em || ed === 0) continue;
                var fx = ex / ed, fy = ey / ed, fv = (b.vx - a.vx) * fx + (b.vy - a.vy) * fy, fo = (em - ed) / 2;
                a.x -= fx * fo; a.y -= fy * fo; b.x += fx * fo; b.y += fy * fo;
                if (fv < 0) { a.vx += fv * fx; a.vy += fv * fy; b.vx -= fv * fx; b.vy -= fv * fy; }
            }
            for (j = 0; j < this.mg.length; j++) {
                var m2 = this.mg[j];
                if (m2.vaek) continue;
                var hx = a.x - m2.x, hy = a.y - m2.y, hd = afst(hx, hy), hm = a.r + R.Mg;
                if (hd >= hm || hd === 0) continue;
                var kx = hx / hd, ky = hy / hd, kv = a.vx * kx + a.vy * ky;
                a.x = m2.x + kx * hm; a.y = m2.y + ky * hm;
                if (kv < 0) { a.vx -= 2 * kv * kx; a.vy -= 2 * kv * ky; }
            }
        }
        this.p = p.filter(function (q) { return !q.vaek || (q.ud !== undefined && q.ud < 1); });
    };
    /* Mg + 2 H⁺ → Mg²⁺ + H₂: atomet bliver til en ion, to H⁺ forsvinder, og en H₂-boble stiger op */
    Glas.prototype.reagerMg = function (g, a) {
        var anden = null, bedst = 1e9;
        this.p.forEach(function (q) {
            if (q === a || q.vaek || q.s !== "Hp" || q.ind) return;
            var d = afst(q.x - g.x, q.y - g.y);
            if (d < bedst) { bedst = d; anden = q; }
        });
        if (!anden) return;
        g.vaek = true;
        a.vaek = true; a.ud = 0;
        anden.vaek = true; anden.ud = 0;
        var v = retning(this.rnd || froe(Math.round(g.x * 7 + g.y * 3)));
        this.p.push({ s: "Mg2", x: g.x, y: g.y, vx: v.x * FART * 0.5, vy: v.y * FART * 0.5, r: 13, a: 1 });
        this.h2.push({ x: g.x, y: g.y - 8, t: 0, v: 0 });
        if (this.taeller) this.dannet++;
    };

    /* ----- Scenen --------------------------------------------------------------------- */
    function SimStoed() {
        this.bordY = BORD;
        this.tid = 0;
        this.rest = 0;
        this.arkR = [];
        this.nyt("e1");
    }
    var P = SimStoed.prototype;
    P.byg = function () { };

    /* Opstillingerne:
         e1   ét glas med brilliant blue; der hældes klorin i
         e2   fortyndet og koncentreret klorin; der hældes brilliant blue i begge
         mg1  ét glas med en klump magnesium; der hældes saltsyre i
         mg2  en klump og en klump, der skal knuses; saltsyre i begge */
    /* Startværdien for tilfældighederne pr. opstilling (FROE); selvtesten prøver mange andre */
    var FROE = { e1: 1234, e2: 9, mg1: 1234, mg2: 34 };
    P.nyt = function (op, froeTal) {
        this.op = op;
        var frø = froeTal !== undefined ? froeTal : FROE[op];
        this.rnd = froe(frø);
        this.haeld = null;
        this.rest = 0;
        this.knus = null;
        this.knust = false;
        this.haeldt = false;
        this.g = [new Glas(0), new Glas(1)];
        var g0 = this.g[0], g1 = this.g[1];
        g0.rnd = froe(frø + 1); g1.rnd = froe(frø + 2);
        /* I forsøget med fortyndet og koncentreret klorin giver færre sammenstød en reaktion, så
           brilliant blue ikke bliver brugt op undervejs, og sammenstødene følger koncentrationen */
        if (op === "e2") { g0.pE = P_E2; g1.pE = P_E2; g0.fart = FART_E2; g1.fart = FART_E2; }
        if (op === "e1") { g0.tilfoej("E", 12, g0.rnd); g1.vist = false; }
        else if (op === "e2") { g0.tilfoej("ClO", N_FORT, g0.rnd); g1.tilfoej("ClO", K_E2 * N_FORT, g1.rnd); }
        else if (op === "mg1") { g0.klump(false); g0.fyld = 0; g1.vist = false; }
        else { g0.klump(false); g1.klump(false); g0.fyld = 0; g1.fyld = 0; }
    };
    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.nyt(o.op);
        this.saetArk(o.ark || []);
        if (o.foer) o.foer(this);
    };
    P.friStart = function () { this.friNr = 0; this.nyt("e2"); this.saetArk([]); };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };
    P.erstatArk = function (fra, til) { var i = this.arkR.indexOf(fra); if (i >= 0) this.arkR[i] = til; else this.tilfoejArk(til); };
    P.har = function (k) { return this.arkR.indexOf(k) >= 0; };
    P.iGang = function () { return !!this.haeld || !!this.knus || this.g.some(function (g) { return g.vindue > 0; }); };

    /* ----- Handlingerne --------------------------------------------------------------- */
    P.haeldNu = function () {
        if (this.iGang()) return;
        var maal = this.op === "e1" || this.op === "mg1" ? [0] : [0, 1];
        this.haeld = { t: 0, maal: maal, nr: 0 };
    };
    /* Det, flasken hælder i glas nr. i, kommer ned i væsken */
    P.indhold = function (i) {
        var g = this.g[i];
        g.stille = false;
        g.vindue = this.op === "e1" || this.op === "mg1" ? 4 : this.op === "e2" ? MAAL_E2 : MAAL;
        g.taeller = true; g.stoed = 0; g.dannet = 0;
        if (this.op === "e1") g.tilfoej("ClO", 12, g.rnd, true);
        else if (this.op === "e2") g.tilfoej("E", N_E2, g.rnd, true);
        else { g.fyld = 0.92; g.tilfoej("Hp", N_HP, g.rnd, true); }
    };
    P.knusKlump = function () {
        if (this.iGang() || this.knust || this.op !== "mg2") return;
        this.knus = { t: 0, fra: this.g[1].mg.map(function (m) { return { x: m.x, y: m.y }; }) };
        this.g[1].klump(true);
        this.knus.til = this.g[1].mg.map(function (m) { return { x: m.x, y: m.y }; });
    };
    /* Hele forsøget er gjort (en løst opgave, Vis svaret) */
    /* Hele forsøget er gjort (en løst opgave, Vis svaret): det samme forløb som med klik, bare med det samme */
    P.helt = function () {
        if (this.op === "mg2" && !this.knust && !this.knus) this.knusKlump();
        var n = 0;
        while (this.knus && n++ < 2000) this.fysik(SKRIDT);
        if (!this.haeldt && !this.haeld) this.haeldNu();
        n = 0;
        while (this.iGang() && n++ < 6000) this.fysik(SKRIDT);
        this.g.forEach(function (g) { g.lys = []; g.h2 = []; g.p.forEach(function (q) { if (q.ud !== undefined) q.ud = 1; if (q.skift !== undefined) q.skift = 1; }); });
    };
    P.seIgen = function () { var o = this.op, ark = this.arkR; this.nyt(o); if (o === "mg2") { this.g[1].klump(true); this.knust = true; } this.arkR = ark; this.haeldNu(); };

    /* ----- Opdatering ------------------------------------------------------------------- */
    /* Ét fast skridt: hældningen, knusningen, tælletiden og partiklerne (så alt er ens hver gang) */
    P.fysik = function (h) {
        var mig = this;
        if (this.haeld) {
            var hd = this.haeld;
            hd.t += h / 1.6;
            if (hd.t >= 0.5 && !hd.inde) { hd.inde = true; this.indhold(hd.maal[hd.nr]); }
            if (hd.t >= 1) {
                hd.nr++;
                if (hd.nr < hd.maal.length) { hd.t = 0; hd.inde = false; }
                else { this.haeld = null; this.haeldt = true; }
            }
        }
        if (this.knus) {
            var k = this.knus;
            k.t += h / 1.2;
            var u = NK.blod(Math.min(1, k.t));
            this.g[1].mg.forEach(function (m, i) { m.x = NK.lerp(k.fra[i].x, k.til[i].x, u); m.y = NK.lerp(k.fra[i].y, k.til[i].y, u); });
            /* Til sidst præcis på pladsen, så klik og Vis svaret giver det samme forsøg */
            if (k.t >= 1) { this.g[1].mg.forEach(function (m, i) { m.x = k.til[i].x; m.y = k.til[i].y; }); this.knus = null; this.knust = true; }
        }
        this.g.forEach(function (g) {
            if (!g.vist || g.stille) return;
            g.skridt(h, g.rnd || mig.rnd);
            if (g.vindue > 0) { g.vindue = Math.max(0, g.vindue - h); if (g.vindue <= 0) g.taeller = false; }
        });
    };
    P.opdater = function (dt) {
        this.tid += dt;
        this.rest += dt;
        var n = 0;
        while (this.rest >= SKRIDT && n < 40) { this.fysik(SKRIDT); this.rest -= SKRIDT; n++; }
        if (n >= 40) this.rest = 0;
        this.g.forEach(function (g) {
            g.lys.forEach(function (l) { l.t += dt / 0.9; });
            g.lys = g.lys.filter(function (l) { return l.t < 1; });
            g.mg.forEach(function (m) { if (m.lys > 0) m.lys = Math.max(0, m.lys - dt * 1.6); });
            g.h2.forEach(function (b) { b.t += dt; b.y -= dt * 46; b.v += dt; });
            var top = g.indre().y - 10;
            g.h2 = g.h2.filter(function (b) { return b.y > top; });
            g.p.forEach(function (q) {
                if (q.ud !== undefined) q.ud = Math.min(1, q.ud + dt * 1.5);
                if (q.skift !== undefined && q.skift < 1) q.skift = Math.min(1, q.skift + dt * 1.2);
            });
        });
    };

    /* ----- Steder ----------------------------------------------------------------------- */
    P.sted = function (id) {
        if (id === "flaske") return { x: FLASKE.x - H.FLASKE_B / 2 - 3, y: FLASKE.y - H.FLASKE_H - 4, b: H.FLASKE_B + 6, h: H.FLASKE_H + 8, luft: 4, side: "hoejre" };
        if (id === "klump") { var M = this.g[1].midt(); return { x: M.x - 90, y: M.y - 90, b: 180, h: 180, luft: 6, side: "venstre" }; }
        if (id === "glas0") return { x: GLAS[0].x, y: GLAS[0].y, b: GLAS[0].b, h: GLAS[0].h };
        if (id === "glas1") return { x: GLAS[1].x, y: GLAS[1].y, b: GLAS[1].b, h: GLAS[1].h };
        if (id === "t0") return this.taelSted(0);
        if (id === "t1") return this.taelSted(1);
        if (id === "overflade") { var M0 = this.g[0].midt(); return { x: M0.x - 92, y: M0.y - 92, b: 184, h: 184 }; }
        return null;
    };
    P.taelSted = function (i) { var G = GLAS[i]; return { x: G.x + G.b / 2 - 110, y: G.y + G.h + 0 - 34, b: 220, h: 30 }; };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        if (this.op !== "mg2" || this.knust) { if (H.inden(pt, this.sted("flaske"), 6)) return "flaske"; }
        if (this.op === "mg2" && !this.knust && H.inden(pt, this.sted("klump"), 6)) return "klump";
        return null;
    };
    P.klik = function (id) {
        if (id === "flaske") {
            /* Fri leg: et nyt forsøg med den næste af de afprøvede startværdier */
            if (this.haeldt && this.motor && this.motor.erFri()) { var o = this.op, L = FRI_FROE[o]; this.friNr = ((this.friNr || 0) + 1) % L.length; this.nyt(o, L[this.friNr]); }
            this.haeldNu();
        } else if (id === "klump") this.knusKlump();
    };

    /* ----- Tegningen -------------------------------------------------------------------- */
    P.flaskeNavn = function () { return this.op === "e1" ? "klorin" : this.op === "e2" ? "E133" : "saltsyre"; };
    P.tegn = function (ctx, tid, over) {
        var mig = this;
        this.g.forEach(function (g, i) { if (g.vist) mig.tegnGlas(ctx, g, i, over); });
        /* Flasken: i midten, eller over det glas, der hældes i */
        var x = FLASKE.x, y = FLASKE.y, v = 0;
        var flaskeVist = this.op !== "mg2" || this.knust || this.haeld;
        if (this.haeld) {
            var hd = this.haeld, u = hd.t, w = u < 0.3 ? NK.blod(u / 0.3) : (u > 0.75 ? 1 - NK.blod((u - 0.75) / 0.25) : 1);
            var mi = hd.maal[hd.nr], til = mi === 0 ? { x: 489, v: -1.95 } : { x: 711, v: 1.95 };
            x = NK.lerp(FLASKE.x, til.x, w); y = NK.lerp(FLASKE.y, -36, w); v = NK.lerp(0, til.v, w);
            if (u > 0.32 && u < 0.72) {
                var mx = x + H.FLASKE_HALS * Math.sin(v), my = y - H.FLASKE_HALS * Math.cos(v);
                ctx.save();
                ctx.strokeStyle = this.op === "e2" ? "rgba(60, 120, 235, 0.8)" : "rgba(220, 240, 225, 0.75)";
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(mx + (mi === 0 ? -4 : 4), Math.max(my + 30, this.g[mi].indre().y + 6));
                ctx.stroke();
                ctx.restore();
            }
        }
        if (flaskeVist) H.flaske(ctx, x, y, v, this.flaskeNavn(), over === "flaske");
    };

    P.navn = function (i) {
        if (this.op === "e1") return "brilliant blue";
        if (this.op === "e2") return i === 0 ? "fortyndet klorin" : "koncentreret klorin";
        if (this.op === "mg1") return "magnesiumklump";
        return i === 0 ? "magnesiumklump" : (this.knust ? "magnesiumpulver" : "magnesiumklump");
    };

    P.tegnGlas = function (ctx, g, i, over) {
        var G = g.G, mig = this;
        /* Lys væske (R22: partiklerne skal kunne ses), svagt blå af brilliant blue */
        var blaa = this.op.charAt(0) === "e" ? Math.min(1, g.antal("E") / 12) : 0, f = function (a, b) { return Math.round(NK.lerp(a, b, blaa * 0.55)); };
        var farve = "rgba(" + f(234, 186) + ", " + f(239, 208) + ", " + f(244, 246) + ", 0.96)";
        H.vaeske(ctx, "glas_bredt", G.x, G.y, G.b, G.h, g.fyld, farve, false);
        /* Partiklerne */
        g.mg.forEach(function (m) { if (!m.vaek) H.partikel(ctx, m.x, m.y, "Mg", R.Mg, 1, m.lys * 0.9); });
        var tid = this.tid;
        g.p.forEach(function (q, k) {
            var a = q.ud !== undefined ? 1 - q.ud : 1;
            if (a <= 0) return;
            if (g.stille && !q.ind) {
                /* Før der hældes, vugger partiklerne lidt på stedet (kun tegningen, ikke fysikken) */
                var vx = Math.sin(tid * 0.9 + k * 1.7) * 3, vy = Math.cos(tid * 0.7 + k * 2.3) * 3;
                H.partikel(ctx, q.x + vx, q.y + vy, q.s, q.r, a);
                return;
            }
            if (q.s === "P" && q.skift !== undefined && q.skift < 1) {
                H.partikel(ctx, q.x, q.y, "E", q.r, 1 - q.skift);
                H.partikel(ctx, q.x, q.y, "P", q.r, q.skift);
            } else H.partikel(ctx, q.x, q.y, q.s, q.r, a);
        });
        g.h2.forEach(function (b) { H.h2(ctx, b.x + Math.sin(b.v * 3) * 3, b.y, 9, 0, 0.95); });
        /* Sammenstødene: en blød ring, der falmer (R23: ingen blink) */
        g.lys.forEach(function (l) {
            ctx.save();
            ctx.strokeStyle = "rgba(214, 146, 18, " + (0.9 * (1 - l.t)).toFixed(3) + ")";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(l.x, l.y, 10 + 16 * l.t, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        });
        if (this.op === "mg2" && i === 1 && !this.knust && !this.knus) {
            var s = this.sted("klump");
            if (over === "klump") { ctx.save(); ctx.strokeStyle = "#e0a91a"; ctx.lineWidth = 3; ctx.strokeRect(s.x, s.y, s.b, s.h); ctx.restore(); }
        }
        H.glasOver(ctx, "glas_bredt", G.x, G.y, G.b, G.h, false);
        /* Etiketten på glasset og tallene under det (R21) */
        H.etiket(ctx, this.navn(i), G.x + G.b / 2, G.y + 26, 18);
        var t = this.taelTekst(g);
        if (t) H.etiket(ctx, t, G.x + G.b / 2, G.y + G.h - 20, 17);
        void mig;
    };
    P.taelTekst = function (g) {
        if (!this.haeldt && !this.haeld) return "";
        if (this.op === "e1") return "brilliant blue tilbage: " + g.antal("E");
        if (this.op === "e2") return "sammenstød: " + g.stoed;
        if (this.op === "mg1") return "";
        return "H₂ dannet: " + g.dannet;
    };

    SimStoed.MAAL = MAAL;
    SimStoed.MAAL_E2 = MAAL_E2;
    SimStoed.FROE = FROE;
    SimStoed.FRI_FROE = FRI_FROE;
    /* Til selvtesten: sæt antallet af partikler og sandsynlighederne */
    SimStoed.saet = function (o) { if (o.nFort) N_FORT = o.nFort; if (o.nE2) N_E2 = o.nE2; if (o.pE) P_E2 = o.pE; if (o.pMg) P_MG = o.pMg; if (o.fart) FART = o.fart; };
    NK.SimStoed = SimStoed;
}());
