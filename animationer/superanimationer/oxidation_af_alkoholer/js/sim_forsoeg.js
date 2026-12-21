/* =====================================================================
   sim_forsoeg.js - scenen paa fane 3 Ukendte alkoholer

   Runde T27 (5. dec. 2026). Bogens oevelse B4.2 med ChatGPT-figurerne i
   bil/ (R27): stativet med glas A, B og C, draabeflasken med
   kaliumpermanganat, varmebadet, pipetten og indikatorpapiret. Koden
   tegner vaeskerne: alkoholen er farveloes, permanganaten violet, og i
   varmebadet bliver glas A og B brune, og brunsten (MnO₂) falder til
   bunds. Glas A og B faar lige meget brunsten, fordi permanganaten bliver
   brugt op i begge (oevelsens efterbehandling 4). Glas C er stadig violet.

   Elementerne kommer frem, naar de bruges (R13): varmebadet i opgave 1,
   kortene med alkoholernes navne, naar glas C skal have sit, papiret og
   pipetten i opgave 2 og arket med skemaet i opgave 3.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, F = H.FARVE, A = D.AFSTEM;

    var BORD = 372, TS = 1.25;                         /* glassene er 1,25 gange bil-glassets 60 x 200 */
    var RK = { x: 30, b: 525 };
    RK.h = RK.b * 388 / 1180;
    RK.y = BORD - RK.h;
    var HUL = [0.2, 0.5, 0.8].map(function (f) { return RK.x + f * RK.b; });
    var BUND_I = 195.6 * TS;                         /* glassets yderste bund under glassets top */
    var Y_ST = RK.y + 0.815 * RK.h - BUND_I;          /* glassets y0 i stativet */
    /* Varmebadet staar paa en varmeplade */
    var PLADE = { b: 232 };
    PLADE.h = PLADE.b * 0.3443;
    var BAD = { x: 692, b: 236 };
    BAD.h = BAD.b * 690 / 640;
    BAD.y = BORD - PLADE.h - BAD.h + 3;
    PLADE.x = BAD.x + BAD.b * 0.5 - PLADE.b / 2;
    var BAD_X = [752, 810, 868], Y_BAD = BAD.y + 0.925 * BAD.h - BUND_I, BAD_VAND = BAD.y + 0.22 * BAD.h;
    var FL = { b: 48, h: 48 * 640 / 154, hjem: { x: 633, rot: 0 } };
    FL.hjem.y = BORD - FL.h;
    var PIP = { b: 16.5, h: 186, hjem: { x: 895, y: 364 } };
    var PAP = { x: 640, y: 290, b: 220, h: 74 }, SPOT = [685, 750, 815];
    var KORT_HJEM = [{ x: 1070, y: 150 }, { x: 1070, y: 192 }, { x: 1070, y: 234 }];
    var KORT_Y = Y_ST - 22;
    var ARK = { x: 345, y: 14, b: 843, h: 350 };
    var FARVE = { alk: "#d9e6ee", alkL: "#ffffff", lilla: "#6d2a8f", lillaL: "#b06ad6", brun: "#a8844f", brunL: "#d4b483" };
    var TOP0 = 143, TOP1 = 124;                       /* vaeskens top i glassets enheder: alkohol, med permanganat */

    var MAAL = document.createElement("canvas").getContext("2d");
    function bred(t, px, v) { MAAL.font = H.font(px, v || "600"); return MAAL.measureText(t).width; }

    function nytGlas(i) { return { x: HUL[i], y0: Y_ST, sted: "stativ", lilla: 0, brun: 0, sky: 0, bund: 0, top: TOP0, alfa: 1 }; }

    function Sim() {
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil(0);
    }
    var P = Sim.prototype;
    P.bordY = BORD;

    P.nulstil = function (nr) {
        this.koe.tom();
        this.glas = [nytGlas(0), nytGlas(1), nytGlas(2)];
        this.fl = { x: FL.hjem.x, y: FL.hjem.y, rot: 0 };
        this.pip = { x: PIP.hjem.x, y: PIP.hjem.y };
        this.draaber = null;
        this.bad = 0;
        this.papir = 0;
        this.ph = [0, 0, 0];
        this.kortVis = 0;
        this.kort = [0, 1, 2].map(function (k) { return { x: KORT_HJEM[k].x, y: KORT_HJEM[k].y, paa: -1 }; });
        this.ark = null;
        this.lysGlas = -1;
        this.vent = 0;
        this.dryppet = this.badet = this.maalt = false;
        this.foer = null;
        for (var k = 0; k < nr; k++) this.faerdig(k);
        /* Opgave 2 og 3 bruger hverken varmebadet eller flasken (fanens ene skift, R14) */
        this.flVis = nr === 0;
        if (nr >= 1) this.bad = 0;
    };

    P.faerdig = function (k) {
        this.koe.spring();
        this.lysGlas = -1;
        if (k === 0) {
            var mig = this;
            this.dryppet = this.badet = true;
            this.bad = 1;
            this.glas.forEach(function (g, i) { mig.efterBad(g, i); });
            this.kortVis = 1;
            this.saetKort(2, 2);
        }
        if (k === 1) {
            this.papir = 1;
            this.ph = [1, 1, 1];
            this.maalt = true;
            this.saetKort(0, 1);
            this.saetKort(1, 0);
        }
        if (k === 2) {
            this.visArk();
            var a = this.ark;
            a.oxC0 = a.oxC1 = a.oxMn = a.stiger = a.falder = a.k0 = a.k1 = a.oh = a.ladning = a.vand = 2;
            this.lysGlas = 0;
        }
    };

    P.efterBad = function (g, i) {
        g.x = HUL[i]; g.y0 = Y_ST; g.sted = "stativ"; g.alfa = 1; g.lilla = 1; g.top = TOP1;
        if (D.GLAS[i].type !== "tertiaer") { g.brun = 1; g.sky = 0.22; g.bund = 1; }
    };

    P.visBad = function () { this.bad = 1; };
    P.visKort = function () { this.kortVis = 1; };
    P.visPapir = function () { this.papir = 1; };
    P.visArk = function () {
        if (!this.ark) this.ark = { oxC0: 0, oxC1: 0, oxMn: 0, stiger: 0, falder: 0, k0: 0, k1: 0, oh: 0, ladning: 0, vand: 0 };
        this.lysGlas = 0;
    };
    P.vis = function (del, v) { if (!this.ark) this.visArk(); this.ark[del] = v; };

    P.saetKort = function (k, i) {
        var c = this.kort[k];
        c.paa = i;
        c.x = HUL[i];
        c.y = KORT_Y;
    };

    /* ----- Snapshot til Se igen ------------------------------------------------------ */
    P.gem = function () { return JSON.stringify({ g: this.glas, ph: this.ph }); };
    P.gendan = function (s) { var o = JSON.parse(s); this.glas = o.g; this.ph = o.ph; };

    function farve(g) {
        var c = H.bland(FARVE.alk, FARVE.lilla, g.lilla), l = H.bland(FARVE.alkL, FARVE.lillaL, g.lilla);
        if (g.brun > 0) { c = H.bland(c, FARVE.brun, g.brun); l = H.bland(l, FARVE.brunL, g.brun); }
        return { c: c, l: l, a: NK.lerp(0.42, 0.9, g.lilla) };
    }

    /* ----- Draaberne med permanganat ------------------------------------------------- */
    function drypStilling(i) { return { x: HUL[i] + 8, y: Y_ST - 2, rot: -2.0 }; }
    P.dryp = function (igen) {
        if (this.koe.gang()) return;
        if (igen) { if (!this.foerDryp) return; this.gendan(this.foerDryp); this.dryppet = false; }
        else this.foerDryp = this.gem();
        var mig = this, fl = this.fl, glas = this.glas;
        var fra = { x: FL.hjem.x, y: FL.hjem.y, rot: 0 };
        function stilling(a, b, u) { fl.x = NK.lerp(a.x, b.x, u); fl.y = NK.lerp(a.y, b.y, u); fl.rot = NK.lerp(a.rot, b.rot, u); }
        [0, 1, 2].forEach(function (i) {
            var over = drypStilling(i), a = i === 0 ? fra : drypStilling(i - 1);
            mig.koe.paa(i === 0 ? 0.7 : 0.45, function (u) { stilling(a, over, u); })
                .paa(0.75, function (u, raa) {
                    var g = glas[i];
                    mig.draaber = [0, 1].map(function (k) {
                        var t = NK.klamp((raa - k * 0.3) / 0.4, 0, 1);
                        return { x: over.x, t: t, y: NK.lerp(over.y + 4, g.y0 + g.top * TS, t * t) };
                    });
                    var d = NK.klamp(raa * 1.3, 0, 1);
                    g.lilla = d;
                    g.top = NK.lerp(TOP0, TOP1, d);
                }, function () { mig.draaber = null; });
        });
        this.koe.paa(0.7, function (u) { stilling(drypStilling(2), fra, u); })
            .paa(0.3, null, function () { mig.dryppet = true; });
    };

    /* ----- Varmebadet ----------------------------------------------------------------
       Glassene er hoejere end pladsen over badet, saa de loeftes lidt, blegner og
       kommer frem oven over badet, hvor de saenkes ned (og samme vej tilbage). */
    P.varm = function (igen) {
        if (this.koe.gang()) return;
        if (igen) { if (!this.foerBad) return; this.gendan(this.foerBad); this.badet = false; }
        else this.foerBad = this.gem();
        var mig = this, glas = this.glas;
        function flyt(fraX, fraY, tilX, tilY, sted) {
            mig.koe.paa(0.5, function (u) {
                glas.forEach(function (g, i) { g.x = fraX[i]; g.y0 = fraY - 34 * u; g.alfa = 1 - u; });
            }).paa(0.55, function (u) {
                glas.forEach(function (g, i) { g.sted = sted; g.x = tilX[i]; g.y0 = tilY - 34 * (1 - u); g.alfa = u; });
            });
        }
        flyt(HUL, Y_ST, BAD_X, Y_BAD, "bad");
        this.koe.paa(3.2, function (u, raa) {
            mig.vent = raa;
            glas.forEach(function (g, i) {
                if (D.GLAS[i].type === "tertiaer") return;
                g.brun = NK.klamp(raa * 2, 0, 1);
                g.sky = raa < 0.5 ? NK.klamp(raa * 2, 0, 1) * 0.9 : NK.lerp(0.9, 0.22, (raa - 0.5) * 2);
                g.bund = NK.klamp((raa - 0.35) / 0.65, 0, 1);
            });
        }, function () { mig.vent = 0; });
        flyt(BAD_X, Y_BAD, HUL, Y_ST, "stativ");
        this.koe.paa(0.3, null, function () { mig.badet = true; });
    };

    /* ----- Pipetten og indikatorpapiret ---------------------------------------------- */
    P.maal = function (igen) {
        if (this.koe.gang()) return;
        if (igen) { this.ph = [0, 0, 0]; this.maalt = false; }
        var mig = this, p = this.pip, glas = this.glas, sidst = { x: PIP.hjem.x, y: PIP.hjem.y };
        function til(x, y, d, slut) {
            var a = null;
            mig.koe.paa(d, function (u) { p.x = NK.lerp(a.x, x, u); p.y = NK.lerp(a.y, y, u); }, slut, function () { a = { x: p.x, y: p.y }; });
            sidst = { x: x, y: y };
        }
        [0, 1, 2].forEach(function (i) {
            var g = glas[i];
            til(HUL[i], Y_ST - 12, i === 0 ? 0.7 : 0.5);
            til(HUL[i], Y_ST + g.top * TS + 16, 0.35);
            til(HUL[i], Y_ST - 12, 0.35);
            til(SPOT[i], PAP.y + 8, 0.6);
            til(SPOT[i], PAP.y + 34, 0.3, function () { mig.ph[i] = 1; });
            til(SPOT[i], PAP.y + 8, 0.3);
        });
        til(PIP.hjem.x, PIP.hjem.y, 0.7);
        this.koe.paa(0.25, null, function () { mig.maalt = true; });
        void sidst;
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); };

    /* ----- Kortene kan traekkes hen paa glassene (opgave 2, trin 4) ------------------- */
    P.traekkes = function (id) { return /^kort[01]$/.test(id || "") && this.kort[+id.charAt(4)].paa < 0; };
    P.grib = function (id, pt) { var c = this.kort[+id.charAt(4)]; this.greb = { dx: c.x - pt.x, dy: c.y - pt.y }; };
    P.flyt = function (id, pt) {
        var c = this.kort[+id.charAt(4)], g = this.greb || { dx: 0, dy: 0 };
        c.x = NK.klamp(pt.x + g.dx, 60, 1140);
        c.y = NK.klamp(pt.y + g.dy, 20, 380);
    };
    P.slip = function (id, pt) {
        var k = +id.charAt(4), c = this.kort[k], i = -1;
        for (var j = 0; j < 3; j++) if (Math.abs(c.x - HUL[j]) < 60 && c.y > Y_ST - 80 && c.y < BORD) i = j;
        this.greb = null;
        if (i < 0) { c.x = KORT_HJEM[k].x; c.y = KORT_HJEM[k].y; return; }
        if (D.GLAS[i].alkohol === D.KORT[k]) { this.saetKort(k, i); return; }
        c.x = KORT_HJEM[k].x; c.y = KORT_HJEM[k].y;
        var tekst;
        if (i === 2) tekst = "Glas C indeholder 2-methylpropan-2-ol, som ikke blev oxideret i varmebadet.";
        else if (D.KORT[k] === "propan-2-ol") tekst = "Propan-2-ol giver den højeste pH, fordi der ikke dannes en carboxylsyre. Glas A har pH 10, og glas B har pH 8.";
        else tekst = "Propan-1-ol danner en carboxylsyre og giver derfor den laveste pH. Glas A har pH 10, og glas B har pH 8.";
        if (this.motor) this.motor.sceneFejl(tekst);
    };

    /* ----- Steder ---------------------------------------------------------------------- */
    P.kortB = function (k) { return bred(D.KORT[k], 13, "700") + 18; };

    P.sted = function (id) {
        var m;
        if (id === "flaske") {
            /* Rammen gaar uden om flasken og navneskiltet over den, saa boblen ikke daekker navnet */
            var fb = Math.max(FL.b, bred("kaliumpermanganat", 14) + 14) + 10;
            return { x: FL.hjem.x - fb / 2, y: FL.hjem.y - 34, b: fb, h: FL.h + 36 };
        }
        if (id === "bad") return { x: BAD.x - 4, y: BAD.y - 32, b: BAD.b + 8, h: BORD - BAD.y + 34 };   /* med skiltet "varmebad" */
        if (id === "pipette") return { x: PIP.hjem.x - 16, y: PIP.hjem.y - PIP.h - 2, b: 32, h: PIP.h + 4, side: "over" };
        if (id === "papir") return { x: PAP.x, y: PAP.y, b: PAP.b, h: PAP.h };
        if (id === "stativ") return { x: RK.x, y: Y_ST, b: RK.b, h: BORD - Y_ST };
        if ((m = /^kort(\d)$/.exec(id || ""))) {
            var c = this.kort[+m[1]], b = this.kortB(+m[1]);
            return { x: c.x - b / 2, y: c.y - 13, b: b, h: 26, side: "under" };
        }
        if ((m = /^glas(\d)$/.exec(id || ""))) return { x: HUL[+m[1]] - 60, y: KORT_Y - 13, b: 120, h: 26 };
        if (this.ark || /^(oxC0|oxC1|falder|k0|k1|k4)$/.test(id || "")) {
            var L = this.layout(), s = L.steder[id];
            if (s) return s;
        }
        return null;
    };

    P.hvad = function (pt) {
        if (this.ark) return null;
        var mig = this, ud = null;
        [0, 1].forEach(function (k) { if (mig.kortVis && mig.kort[k].paa < 0 && H.inden(pt, mig.sted("kort" + k), 3)) ud = "kort" + k; });
        if (ud) return ud;
        if (this.papir && H.inden(pt, this.sted("pipette"), 6)) return "pipette";
        if (this.bad && H.inden(pt, this.sted("bad"))) return "bad";
        if (this.flVis && H.inden(pt, this.sted("flaske"), 4)) return "flaske";
        return null;
    };
    P.klik = function (id) {
        if (id === "flaske") this.dryp();
        if (id === "bad") this.varm();
        if (id === "pipette") this.maal();
    };

    /* ----- Skemaet paa arket ----------------------------------------------------------
       Skemaet placeres i sine egne enheder (grundlinjen er y = 0) og skaleres ind paa
       arket. Udseendet er C-bogens figurer i afsnit 8.4: oxidationstallene i farve over
       atomerne, koefficienterne i groenblaa rammer og to pile under skemaet med
       stigningen (orange) og faldet (blaa) lige under reaktionspilen. */
    var ZS = 30;
    var ZGEO = {};
    function zgeo(navn, cx) {
        var k = navn + "|" + cx;
        if (ZGEO[k]) return ZGEO[k];
        var mol = H.mol(navn).kopi(), c = null, o = null;
        mol.atomer.forEach(function (a) {
            if (a.el !== "O") return;
            o = a.id;
            mol.naboer(a.id).forEach(function (n) { if (mol.atom(n).el === "C") c = n; });
        });
        /* O nedad, saa oxidationstallet kan staa over carbonatomet */
        if (mol.atom(o).y < mol.atom(c).y) mol.atomer.forEach(function (a) { a.y = -a.y; });
        var v = { mol: mol, fremhaev: [c, o], skrift: 19 };
        var g = H.zigzag(null, navn, cx, 0, ZS, v);
        g = H.zigzag(null, navn, cx, -10 - g.P[c].y, ZS, v);
        ZGEO[k] = { g: g, c: c, mol: mol };
        return ZGEO[k];
    }

    P.layout = function () {
        if (this._L) return this._L;
        var px = 23, kb = 30, gap = 8, x = 0, el = [];
        function tilfoej(type, v, b, del) { el.push({ type: type, v: v, x: x, b: b, del: del }); x += b + gap; }
        var zb = function (n) { var z = zgeo(n, 0); return z.g.x1 - z.g.x0; };
        tilfoej("k", 0, kb);
        tilfoej("z", "propan-2-ol", zb("propan-2-ol"));
        tilfoej("t", "+", bred("+", px));
        tilfoej("k", 1, kb);
        tilfoej("t", "MnO₄⁻", bred("MnO₄⁻", px));
        tilfoej("p", "→", 50);
        var hoejre = x;
        tilfoej("k", 2, kb);
        tilfoej("z", "propanon", zb("propanon"));
        tilfoej("t", "+", bred("+", px));
        tilfoej("k", 3, kb);
        tilfoej("t", "MnO₂", bred("MnO₂", px));
        tilfoej("t", "+", bred("+", px), "oh");
        tilfoej("k", 4, kb, "oh");
        tilfoej("t", "OH⁻", bred("OH⁻", px), "oh");
        tilfoej("t", "+", bred("+", px), "vand");
        tilfoej("k", 5, kb, "vand");
        tilfoej("t", "H₂O", bred("H₂O", px), "vand");
        var w = x - gap;
        el.forEach(function (e) { e.cx = e.x + e.b / 2; if (e.type === "z") e.G = zgeo(e.v, e.cx); });
        var L = { el: el, px: px, w: w, kb: kb };
        L.f = Math.min(1, (ARK.b - 44) / w);
        L.tx = ARK.x + (ARK.b - w * L.f) / 2;
        L.ty = ARK.y + 128;
        L.venstre = (0 + hoejre - gap - 50 - gap) / 2;
        L.hoejre = (hoejre + w) / 2;
        var zA = el[1].G, zB = el[7].G;
        L.c0 = zA.g.P[zA.c]; L.c1 = zB.g.P[zB.c];
        L.mn0 = el[4].x + bred("Mn", px) / 2; L.mn1 = el[10].x + bred("Mn", px) / 2;
        L.pilX = el[5].cx;
        L.bund = Math.max(zA.g.y1, zB.g.y1, 16) + 6;
        L.yOx = L.bund + 26; L.yRed = L.bund + 86; L.yLad = L.yRed + 62;
        function S(r) { return { x: L.tx + r.x * L.f, y: L.ty + r.y * L.f, b: r.b * L.f, h: r.h * L.f }; }
        function k(i) { var e = el.filter(function (q) { return q.type === "k" && q.v === i; })[0]; return S({ x: e.x - 2, y: -18, b: e.b + 4, h: 36 }); }
        L.steder = {
            oxC0: S({ x: L.c0.x - 24, y: L.c0.y - 38, b: 48, h: 26 }),
            oxC1: S({ x: L.c1.x - 24, y: L.c1.y - 38, b: 48, h: 26 }),
            falder: S({ x: L.pilX - 50, y: L.yRed - 13, b: 100, h: 26 }),
            k0: k(0), k1: k(1), k4: k(4)
        };
        this._L = L;
        return L;
    };

    /* ----- Tegning ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var mig = this;
        /* Stativet og glassene i det */
        H.skygge(ctx, RK.x + RK.b / 2, BORD - 2, RK.b);
        this.glas.forEach(function (g, i) { if (g.sted === "stativ") mig.tegnGlas(ctx, g, i); });
        /* Stativets braedder er foran glassene */
        H.figur(ctx, "stativ", RK.x, RK.y, RK.b, RK.h, function (c, x, y, b, h) {
            c.fillStyle = "#9a6a3a"; c.fillRect(x, y + h * 0.1, b, h * 0.15); c.fillRect(x, y + h * 0.77, b, h * 0.21);
        });

        if (this.bad && !this.ark) this.tegnBad(ctx, over);
        if (!this.ark) {
            if (this.flVis) this.tegnFlaske(ctx, over);
            if (this.papir) this.tegnPapir(ctx, over);
        }
        this.glas.forEach(function (g, i) { if (g.sted === "luft") mig.tegnGlas(ctx, g, i); });
        if (this.draaber) this.draaber.forEach(function (d) {
            if (d.t <= 0 || d.t >= 1) return;
            ctx.fillStyle = FARVE.lilla;
            ctx.beginPath();
            ctx.ellipse(d.x, d.y, 3.2, 4.4, 0, 0, Math.PI * 2);
            ctx.fill();
        });
        if (this.kortVis) this.kort.forEach(function (c, k) { if (!mig.ark || c.paa >= 0) mig.tegnKort(ctx, k, over); });
        if (this.ark) this.tegnArk(ctx);
    };

    P.tegnGlas = function (ctx, g, i) {
        var f = farve(g);
        if (this.lysGlas === i && g.sted === "stativ") {
            ctx.save();
            H.rundt(ctx, g.x - 36, g.y0 - 4, 72, BUND_I + 10, 12);
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.restore();
        }
        H.reagensglas(ctx, g.x - 30 * TS, g.y0, 60 * TS, 200 * TS, { farve: f.c, lys: f.l, top: g.top, alfa: f.a, sky: g.sky, bund: g.bund }, g.alfa);
        H.tape(ctx, D.GLAS[i].bogstav, g.x, g.y0 + 48, 19, g.alfa);
    };

    P.tegnBad = function (ctx, over) {
        var mig = this, lys = over === "bad";
        H.skygge(ctx, PLADE.x + PLADE.b / 2, BORD - 2, PLADE.b * 0.95);
        H.figur(ctx, "varmeplade", PLADE.x, BORD - PLADE.h, PLADE.b, PLADE.h, function (c, x, y, b, h) {
            c.fillStyle = "#c9ced5"; c.fillRect(x + 8, y, b - 16, 8); c.fillStyle = "#39404a"; c.fillRect(x, y + 12, b, h - 12);
        });
        var vx = BAD.x + BAD.b * 0.122, vb = BAD.b * 0.756, vy = BAD.y + BAD.h * 0.925, ov = vb * 0.035;
        ctx.save();
        ctx.fillStyle = "rgba(120, 178, 220, 0.30)";
        ctx.beginPath();
        ctx.moveTo(vx, BAD_VAND); ctx.lineTo(vx + vb, BAD_VAND); ctx.lineTo(vx + vb, vy);
        ctx.ellipse(vx + vb / 2, vy, vb / 2, ov, 0, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(vx + vb / 2, BAD_VAND, vb / 2, ov * 0.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(205, 230, 248, 0.28)"; ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
        this.glas.forEach(function (g, i) { if (g.sted === "bad") mig.tegnGlas(ctx, g, i); });
        ctx.save();
        if (lys) { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 16; }
        H.figur(ctx, "varmebad", BAD.x, BAD.y, BAD.b, BAD.h, function (c, x, y, b, h) {
            c.strokeStyle = "rgba(220, 232, 240, 0.8)"; c.lineWidth = 3; c.strokeRect(x + 6, y + 4, b - 12, h - 8);
        });
        ctx.restore();
        H.skilt(ctx, this.vent > 0 ? "5 minutter" : "varmebad", BAD.x + BAD.b / 2, BAD.y - 16, 15, this.vent > 0 ? "god" : null);
    };

    P.tegnFlaske = function (ctx, over) {
        var fl = this.fl, lys = over === "flaske";
        if (fl.rot === 0) H.skygge(ctx, fl.x, BORD - 1, FL.b);
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.rotate(fl.rot);
        if (lys) { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 16; }
        H.figur(ctx, "draabeflaske", -FL.b / 2, 0, FL.b, FL.h, function (c, x, y, b, h) {
            c.fillStyle = "#6b3a17"; c.fillRect(x, y + h * 0.3, b, h * 0.7); c.fillStyle = "#eee"; c.fillRect(x + b * 0.4, y, b * 0.2, h * 0.3);
        });
        ctx.shadowBlur = 0;
        var e0 = 0.664 * FL.h, e1 = 0.923 * FL.h;
        H.tekst(ctx, "KMnO₄", 0, (e0 + e1) / 2, 11.5, F.TEKST, "center", "700");
        ctx.restore();
        if (fl.rot === 0) H.skilt(ctx, "kaliumpermanganat", fl.x, fl.y - 18, 14);
    };

    P.tegnPapir = function (ctx, over) {
        var mig = this;
        /* Farveskalaen bag papiret */
        var sx = PAP.x, sb = PAP.b / 15;
        H.papir(ctx, PAP.x - 6, PAP.y - 58, PAP.b + 12, 46);
        D.PH_FARVE.forEach(function (c, i) {
            ctx.fillStyle = c;
            ctx.fillRect(sx + i * sb + 1, PAP.y - 52, sb - 2, 16);
            H.tekst(ctx, String(i), sx + i * sb + sb / 2, PAP.y - 25, 11, F.TEKST, "center", "600");
        });
        /* Flisen og indikatorpapiret */
        H.papir(ctx, PAP.x, PAP.y, PAP.b, PAP.h);
        ctx.fillStyle = "#f2d6a2";
        ctx.fillRect(PAP.x + 10, PAP.y + 24, PAP.b - 20, 22);
        [0, 1, 2].forEach(function (i) {
            H.tekst(ctx, D.GLAS[i].bogstav, SPOT[i], PAP.y + 12, 14, F.TEKST, "center", "700");
            if (!mig.ph[i]) return;
            ctx.fillStyle = D.PH_FARVE[D.GLAS[i].ph];
            ctx.beginPath();
            ctx.ellipse(SPOT[i], PAP.y + 35, 13, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            H.tekst(ctx, "pH " + D.GLAS[i].ph, SPOT[i], PAP.y + 61, 14, F.TEKST, "center", "700");
        });
        /* Pipetten: (pip.x, pip.y) er spidsen */
        var p = this.pip, lys = over === "pipette";
        ctx.save();
        if (lys) { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 14; }
        H.figur(ctx, "pipette", p.x - PIP.b / 2, p.y - PIP.h, PIP.b, PIP.h, function (c, x, y, b, h) {
            c.fillStyle = "rgba(235, 240, 245, 0.9)"; c.fillRect(x + b * 0.3, y, b * 0.4, h);
        });
        ctx.restore();
    };

    P.tegnKort = function (ctx, k, over) {
        var c = this.kort[k], b = this.kortB(k), lys = over === "kort" + k;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        H.rundt(ctx, c.x - b / 2 + 2, c.y - 13 + 3, b, 26, 6);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        H.rundt(ctx, c.x - b / 2, c.y - 13, b, 26, 6);
        ctx.fill();
        ctx.strokeStyle = lys ? "#e0a91a" : (c.paa >= 0 ? "#2b9a5a" : "#cfc9b9");
        ctx.lineWidth = lys || c.paa >= 0 ? 2.5 : 1.5;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, D.KORT[k], c.x, c.y + 1, 13, F.TEKST, "center", "700");
    };

    P.tegnArk = function (ctx) {
        var a = this.ark, L = this.layout(), px = L.px;
        H.papir(ctx, ARK.x, ARK.y, ARK.b, ARK.h);
        H.tekst(ctx, "Propan-2-ol og permanganat i glas A", ARK.x + 22, ARK.y + 26, 17, F.TEKST, "left", "700");
        ctx.save();
        ctx.translate(L.tx, L.ty);
        ctx.scale(L.f, L.f);

        L.el.forEach(function (e) {
            if (e.del === "oh" && !a.oh) return;
            if (e.del === "vand" && a.vand < 2) return;
            if (e.type === "z") { NK.Struktur.tegnGeo(ctx, e.G.g); return; }
            if (e.type === "t") { H.tekst(ctx, e.v, e.cx, 0, px, F.TEKST, "center", "600"); return; }
            if (e.type === "p") { H.pil(ctx, e.x + 4, e.x + e.b - 2, 0, F.TEKST, null, null, 1, 2.4); return; }
            /* Koefficienterne: tom ramme, "?" eller tallet i en groenblaa ramme */
            var tal = [A.kAlk, A.kMn, A.kAlk, A.kMn, A.oh, A.h2o][e.v];
            var trin = [a.k0, a.k1, a.k0 >= 2 ? 2 : 0, a.k1 >= 2 ? 2 : 0, a.oh, a.vand][e.v];
            if (trin === 1) { H.spm(ctx, e.cx, 0, 20, e.b); return; }
            ctx.save();
            H.rundt(ctx, e.x, -17, e.b, 34, 7);
            if (trin === 2) {
                ctx.fillStyle = "#e3f3ef";
                ctx.fill();
                ctx.strokeStyle = F.KOEF;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
                H.tekst(ctx, String(tal), e.cx, 1, px + 2, F.KOEF, "center", "700");
                return;
            }
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = "#c9c2b0";
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.restore();
        });

        /* Oxidationstallene over atomerne: orange for carbon, blaa for mangan */
        function ox(v, x, y, n, farve) {
            if (v === 1) H.spm(ctx, x, y, 17, 44);
            if (v === 2) H.tekst(ctx, H.rom(n), x, y, 17, farve, "center", "700");
        }
        ox(a.oxC0, L.c0.x, L.c0.y - 25, A.cFra, F.OX);
        ox(a.oxC1, L.c1.x, L.c1.y - 25, A.cTil, F.OX);
        ox(a.oxMn, L.mn0, -32, A.mnFra, F.RED);
        ox(a.oxMn, L.mn1, -32, A.mnTil, F.RED);

        /* Pilene under skemaet: fra atomet ned, hen under reaktionspilen og op til atomet */
        function pil(x0, x1, y, farve, tekst, navn, v) {
            if (!v) return;
            ctx.save();
            ctx.strokeStyle = ctx.fillStyle = farve;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(x0, L.bund);
            ctx.lineTo(x0, y);
            ctx.lineTo(x1, y);
            ctx.lineTo(x1, L.bund + 10);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x1, L.bund);
            ctx.lineTo(x1 - 6.5, L.bund + 13);
            ctx.lineTo(x1 + 6.5, L.bund + 13);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            if (v === 1) { H.spm(ctx, L.pilX, y, 17, 90); return; }
            var b = bred(tekst, 18, "700") + 16;
            ctx.save();
            ctx.fillStyle = F.PAPIR;
            ctx.fillRect(L.pilX - b / 2, y - 13, b, 26);
            ctx.restore();
            H.tekst(ctx, tekst, L.pilX, y + 1, 18, farve, "center", "700");
            H.tekst(ctx, navn, L.pilX, y + 21, 14, farve, "center", "600");
        }
        var st = A.cTil - A.cFra, fa = A.mnFra - A.mnTil;
        pil(L.c0.x, L.c1.x, L.yOx, F.OX, a.k0 >= 2 ? A.kAlk + " · ↑ " + st + " = " + A.kAlk * st : "↑ " + st, "oxidation", a.stiger);
        pil(L.mn0, L.mn1, L.yRed, F.RED, a.k1 >= 2 ? A.kMn + " · ↓ " + fa + " = " + A.kMn * fa : "↓ " + fa, "reduktion", a.falder);

        /* Ladningen paa hver side (trin 6) */
        if (a.ladning) {
            H.tekst(ctx, "ladning −" + A.kMn, L.venstre, L.yLad, 18, F.MAT, "center", "600");
            H.tekst(ctx, "ladning " + (a.ladning >= 2 ? "−" + A.oh : "0"), L.hoejre, L.yLad, 18, a.ladning >= 2 ? F.KOEF : F.MAT, "center", "600");
        }
        ctx.restore();
    };

    NK.SimForsoeg = Sim;
}());
