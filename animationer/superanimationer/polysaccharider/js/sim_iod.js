/* =====================================================================
   sim_iod.js - fane 3: Spyt og iod (gen 3, 19. dec. 2026)

   Gen 2's to forsoeg som et rigtigt forsoeg paa laboratoriebordet (fotos, R27):
     Iodproeven   en skive kartoffel og en tot vat i hver sin petriskaal.
                  Eleven drypper iodopløsning paa dem med draabeflasken;
                  kartoflen bliver blaasort og vattet gulbrunt. Lupperne over
                  proeverne viser triiodidionerne inde i spiralen af amylose og
                  frit mellem de lige cellulosekaeder.
     Spyt         kogt stivelse og vat i vand i to reagensglas. Eleven tilsaetter
                  spyt med pipetten, saetter glassene i vandbadet ved 37 °C og
                  drypper bagefter iodopløsning i. Lupperne viser amylase, der
                  spalter amylosen til maltose med et vandmolekyle pr. spaltning
                  og preller af paa cellulosen.
     Udfordring   tre glas med glucose, stivelse og cellulose i vand.
     Bonusopgave  et ark med kaedestykker og molekyler fra alle tre faner
                  (tegnes i sim_bonus.js; afloeste highscoren 27. dec. 2026).
   Gen 2's lupper (spiralen, ionerne og enzymerne) er flyttet med over.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, E = NK.Enhed, T = NK.Tegning, H = NK.Hj, F = H.FARVE;

    var BORD = 372;
    /* Opgave 1: petriskaalene og draabeflasken */
    var SKAAL = [{ x: 330 }, { x: 830 }], SK_B = 300, SK_H = SK_B * 182 / 440;
    var LUP_A = [{ x: 330, y: 116 }, { x: 830, y: 116 }], LUP_R = 100;
    /* Opgave 2 og 3: stativet, glassene, pipetten og vandbadet */
    var TS = 1.25;
    var RK = { x: 40, b: 330 };
    RK.h = RK.b * 388 / 1180;
    RK.y = BORD - RK.h;
    var BUND_I = 195.6 * TS;
    var Y_ST = RK.y + 0.815 * RK.h - BUND_I;
    var PLADE = { b: 214 };
    PLADE.h = PLADE.b * 0.3443;
    var BAD = { x: 548, b: 214 };
    BAD.h = BAD.b * 690 / 640;
    BAD.y = BORD - PLADE.h - BAD.h + 3;
    PLADE.x = BAD.x + BAD.b * 0.5 - PLADE.b / 2;
    var BAD_X = BAD.x + BAD.b / 2, Y_BAD = BAD.y + 0.925 * BAD.h - BUND_I, BAD_VAND = BAD.y + 0.22 * BAD.h;
    var LUP_B = [{ x: 884, y: 128 }, { x: 1094, y: 128 }];
    var FL = { b: 46, h: 46 * 640 / 154 };
    var PIP = { b: 16, h: 16 * 700 / 61 }, PIP_X = 418;
    var TOP0 = 112, TOP1 = 104;

    /* Gen 2's lupper (maal i luppens radius) */
    var SP = { n: 12, h: 0.12 };
    var PLADSER_I3 = [-0.45, 0, 0.45];
    var KLIP = [[0, 1, 1.3], [1, 3, 1.7], [0, 5, 2.1], [1, 7, 2.5], [0, 9, 2.9]];
    var MALTOSE = [[-0.5, -0.48, 0.4], [0.32, -0.58, -0.3], [-0.55, 0.25, -0.2], [0, -0.02, 0.5], [0.6, 0.1, 0.1], [0.12, 0.56, -0.1]];
    var PAR = 1.25;
    var AMYLASE_SLUT = 4.4;

    var STIVELSE = "#ebe7dc", VAND = "#cfe3f0", GLUCOSE = "#d8e8f2";

    function Sim() { this.koe = new H.Koe(); this.t = 0; this.nulstil(0); }
    var P = Sim.prototype;
    P.bordY = BORD;

    P.nulstil = function (nr) {
        this.koe.tom();
        this.nr = nr;
        this.draaber = null;
        this.fl = { x: this.flHjem().x, y: this.flHjem().y, rot: 0 };
        this.pip = { x: PIP_X, y: BORD - PIP.h, rot: 0 };
        this.vent = 0;
        this.lys = null;
        this.navne = [];
        this.bonus = null;
        this.glas = [];
        if (nr === 3) this.bonus = new NK.Bonus();
        else if (nr === 0) {
            this.plet = [0, 0];          /* 0-1: iodpletten paa kartoflen og vattet */
            this.blaa = 0;               /* kartoflens plet: fra gulbrun til blaasort */
            this.tA = null;              /* tiden siden ionerne begyndte i lupperne */
            this.dryppet = false;
        } else {
            var tre = nr === 2;
            var xs = tre ? [0.2, 0.5, 0.8] : [0.3, 0.7];
            this.glas = xs.map(function (f, i) {
                var slags = tre ? ["glucose", "stivelse", "vat"][i] : ["stivelse", "vat"][i];
                return { x: RK.x + f * RK.b, y0: Y_ST, sted: "stativ", top: TOP0, slags: slags, iod: 0, spyt: false, alfa: 1 };
            });
            this.spyttet = false;
            this.badet = false;
            this.iodet = false;
            this.tB = null;              /* amylase i lupperne */
            this.tI = null;              /* ionerne i lupperne */
        }
    };
    P.flHjem = function () { return this.nr === 0 ? { x: 580, y: BORD - FL.h } : { x: 504, y: BORD - FL.h }; };

    P.faerdig = function (nr) {
        this.nulstil(nr);
        if (nr === 3) { this.bonus.faerdig(); return; }
        if (nr === 0) { this.plet = [1, 1]; this.blaa = 1; this.tA = 9; this.dryppet = true; return; }
        this.glas.forEach(function (g) { g.iod = 1; g.spyt = nr === 1; g.top = TOP1; });
        this.spyttet = this.badet = this.iodet = true;
        if (nr === 1) { this.tB = 9; this.tI = 9; }
        else this.navne = ["glucose", "stivelse", "cellulose"];
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) {
        this.t += dt;
        this.koe.opdater(dt);
        if (this.tA !== null && this.tA < 9) this.tA += dt;
        if (this.tI !== null && this.tI < 9) this.tI += dt;
    };

    /* ----- Draabeflasken og pipetten ------------------------------------------------- */
    function flyt(o, a, b, u) { o.x = NK.lerp(a.x, b.x, u); o.y = NK.lerp(a.y, b.y, u); o.rot = NK.lerp(a.rot, b.rot, u); }

    /* Pipetten loeftes lodret op over glassene, foer den foeres hen over dem (u = 0 hjemme, 1 over glasset) */
    function loeft(o, hjem, over, u) { o.x = NK.lerp(hjem.x, over.x, u * u); o.y = NK.lerp(hjem.y, over.y, 1 - Math.pow(1 - u, 3)); o.rot = 0; }

    /* Draaberne fra flasken (eller pipetten) ned paa maalene. maal: [{ x, y, slut() }] */
    P.drypPaa = function (ting, hjem, maal, overY, farve) {
        var mig = this, sidst = hjem;
        maal.forEach(function (m) {
            var pip = ting === mig.pip, over = { x: pip ? m.x : m.x + 8, y: overY(m), rot: pip ? 0 : -2.0 }, a = sidst;
            sidst = over;
            mig.koe.paa(a === hjem ? 0.9 : 0.7, function (u) { if (pip && a === hjem) loeft(ting, hjem, over, u); else flyt(ting, a, over, u); })
                .paa(0.9, function (u, raa) {
                    mig.draaber = [0, 1].map(function (k) {
                        var t = NK.klamp((raa - k * 0.35) / 0.45, 0, 1);
                        return { x: over.x, t: t, y: NK.lerp(over.y + (pip ? PIP.h : 0) + 4, m.y, t * t), farve: farve };
                    });
                    if (m.under) m.under(NK.klamp(raa * 1.4 - 0.4, 0, 1));
                }, function () { mig.draaber = null; if (m.slut) m.slut(); });
        });
        this.koe.paa(0.8, function (u) { if (ting === mig.pip) loeft(ting, hjem, sidst, 1 - u); else flyt(ting, sidst, hjem, u); });
    };

    P.spot = function (i) {
        var s = SKAAL[i];
        return i === 0 ? { x: s.x + 4, y: 262 } : { x: s.x + 2, y: 250 };
    };

    /* Opgave 1: iodopløsning paa kartoflen og vattet */
    P.iodPaaProever = function () {
        if (this.koe.gang() || this.dryppet) return;
        var mig = this, hjem = { x: this.flHjem().x, y: this.flHjem().y, rot: 0 };
        this.drypPaa(this.fl, hjem, [0, 1].map(function (i) {
            var sp = mig.spot(i);
            return { x: sp.x, y: sp.y, under: function (u) { mig.plet[i] = u; } };
        }), function (m) { return m.y - 90; }, D.GULBRUN);
        this.koe.paa(1.2, function (u) { mig.blaa = u; })
            .paa(0.1, null, function () { mig.dryppet = true; mig.tA = 0; })
            .paa(1.4, null);
    };

    /* Opgave 2: spyt i begge glas */
    P.spyt = function () {
        if (this.koe.gang() || this.spyttet) return;
        var mig = this, hjem = { x: this.pip.x, y: this.pip.y, rot: 0 };
        this.drypPaa(this.pip, hjem, this.glas.map(function (g) {
            return { x: g.x, y: g.y0 + g.top * TS, under: function (u) { g.top = NK.lerp(TOP0, TOP1, u); }, slut: function () { g.spyt = true; } };
        }), function () { return Y_ST - PIP.h - 4; }, "rgba(240, 240, 235, 0.95)");
        this.koe.paa(0.1, null, function () { mig.spyttet = true; });
    };

    /* Opgave 2: glassene i vandbadet ved 37 °C i 10 minutter */
    P.varm = function () {
        if (this.koe.gang() || this.badet) return;
        var mig = this, xs = [BAD_X - 38, BAD_X + 38];
        this.glas.forEach(function (g, i) {
            var fx = g.x;
            mig.koe.paa(0.45, function (u) { g.y0 = Y_ST - 40 * u; g.alfa = 1 - u; })
                .paa(0.5, function (u) { g.sted = "bad"; g.x = xs[i]; g.y0 = Y_BAD - 40 * (1 - u); g.alfa = u; });
            g.hjemX = fx;
        });
        this.koe.paa(AMYLASE_SLUT + 0.6, function (u, raa) { mig.vent = raa; mig.tB = raa * (AMYLASE_SLUT + 0.6); }, function () { mig.vent = 0; mig.tB = 9; });
        this.glas.forEach(function (g) {
            mig.koe.paa(0.45, function (u) { g.y0 = Y_BAD - 40 * u; g.alfa = 1 - u; })
                .paa(0.5, function (u) { g.sted = "stativ"; g.x = g.hjemX; g.y0 = Y_ST - 40 * (1 - u); g.alfa = u; });
        });
        this.koe.paa(0.2, null, function () { mig.badet = true; });
    };

    /* Opgave 2 og 3: iodopløsning i glassene */
    P.iodIGlas = function () {
        if (this.koe.gang() || this.iodet) return;
        var mig = this, hjem = { x: this.flHjem().x, y: this.flHjem().y, rot: 0 };
        this.drypPaa(this.fl, hjem, this.glas.map(function (g) {
            return { x: g.x, y: g.y0 + g.top * TS, under: function (u) { g.iod = u; } };
        }), function () { return Y_ST - 30; }, D.GULBRUN);
        this.koe.paa(0.1, null, function () { mig.iodet = true; if (mig.nr === 1) mig.tI = 0; });
        if (this.nr === 1) this.koe.paa(1.8, null);
    };

    /* Vis svaret */
    P.goerAlt = function (hvad) {
        if (hvad === "iod") { if (this.nr === 0) this.iodPaaProever(); else this.iodIGlas(); }
        if (hvad === "spyt") this.spyt();
        if (hvad === "bad") this.varm();
    };
    P.klar = function (hvad) {
        if (this.koe.gang()) return false;
        if (hvad === "iod") return this.nr === 0 ? this.dryppet : this.iodet;
        if (hvad === "spyt") return this.spyttet;
        if (hvad === "bad") return this.badet;
        return false;
    };

    /* ----- Steder og musen -------------------------------------------------------------- */
    P.sted = function (id) {
        if (this.bonus) return this.bonus.sted(id);
        if (id === "flaske") { var h = this.flHjem(); return { x: h.x - 34, y: h.y - 10, b: 68, h: FL.h + 10 }; }
        if (id === "pipette") return { x: PIP_X - 30, y: BORD - PIP.h - 10, b: 60, h: PIP.h + 10 };
        if (id === "bad") return { x: BAD.x - 4, y: BAD.y - 6, b: BAD.b + 8, h: BORD - BAD.y + 8 };
        return null;
    };
    P.hvad = function (pt) {
        if (this.bonus) return null;
        if (this.nr > 0 && H.inden(pt, this.sted("bad"))) return "bad";
        if (H.inden(pt, this.sted("flaske"))) return "flaske";
        if (this.nr === 1 && H.inden(pt, this.sted("pipette"))) return "pipette";
        return null;
    };
    P.klik = function (id) {
        if (this.bonus) return;
        if (id === "flaske") this.goerAlt("iod");
        if (id === "pipette") this.spyt();
        if (id === "bad") this.varm();
    };

    /* ----- Tegning ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        if (this.bonus) { this.bonus.tegn(ctx); return; }
        if (this.nr === 0) this.tegnProever(ctx, over);
        else this.tegnGlasForsoeg(ctx, over);
        this.tegnDraaber(ctx);
    };

    P.tegnDraaber = function (ctx) {
        if (!this.draaber) return;
        this.draaber.forEach(function (d) {
            if (d.t <= 0 || d.t >= 1) return;
            T.draabe(ctx, d.x, d.y, 4.2, d.farve, 0.95);
        });
    };

    P.tegnFlaske = function (ctx, over) {
        var fl = this.fl;
        if (fl.rot === 0) H.skygge(ctx, fl.x, BORD - 1, FL.b);
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.rotate(fl.rot);
        if (over === "flaske") { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 16; }
        H.figur(ctx, "draabeflaske", -FL.b / 2, 0, FL.b, FL.h, function (c, x, y, b, h) {
            c.fillStyle = "#6b3a17"; c.fillRect(x, y + h * 0.3, b, h * 0.7); c.fillStyle = "#eee"; c.fillRect(x + b * 0.4, y, b * 0.2, h * 0.3);
        });
        ctx.restore();
    };

    /* Opgave 1: petriskaalene med kartoffel og vat */
    P.tegnProever = function (ctx, over) {
        var mig = this;
        [0, 1].forEach(function (i) {
            var s = SKAAL[i], y = BORD - SK_H;
            H.skygge(ctx, s.x, BORD - 2, SK_B * 0.95);
            H.figur(ctx, "petriskaal", s.x - SK_B / 2, y, SK_B, SK_H, null, 0.95);
            if (i === 0) {
                var kb = 200, kh = kb * 247 / 380;
                H.figur(ctx, "kartoffel", s.x - kb / 2, BORD - SK_H * 0.24 - kh, kb, kh, function (c, x, yy, b, h) {
                    c.fillStyle = "#e8d07a"; c.beginPath(); c.ellipse(x + b / 2, yy + h * 0.45, b / 2, h * 0.4, 0, 0, Math.PI * 2); c.fill();
                });
            } else {
                var vb = 170, vh = vb * 246 / 300;
                H.figur(ctx, "vat", s.x - vb / 2, BORD - SK_H * 0.26 - vh, vb, vh, function (c, x, yy, b, h) {
                    c.fillStyle = "#f4f4f4"; c.beginPath(); c.ellipse(x + b / 2, yy + h / 2, b / 2, h / 2.2, 0, 0, Math.PI * 2); c.fill();
                });
            }
            var sp = mig.spot(i);
            if (mig.plet[i] > 0) {
                var farve = i === 0 ? H.bland(D.GULBRUN, D.BLAASORT, mig.blaa) : D.GULBRUN;
                ctx.save();
                ctx.globalCompositeOperation = "multiply";
                T.plet(ctx, sp.x, sp.y, 30 * mig.plet[i], farve, 0.92);
                ctx.restore();
            }
            H.skilt(ctx, i === 0 ? "kartoffel" : "vat", s.x, BORD + 14, 15);
            if (mig.tA !== null) mig.tegnLup(ctx, i, LUP_A[i], sp, "A");
        });
        this.tegnFlaske(ctx, over);
        if (this.fl.rot === 0) H.skilt(ctx, "iodopløsning", this.fl.x, BORD + 14, 14);
        if (this.dryppet) {
            H.skilt(ctx, this.blaa > 0.6 ? "blåsort" : "gulbrun", SKAAL[0].x + 120, BORD - 28, 14, "god");
            H.skilt(ctx, "gulbrun", SKAAL[1].x + 115, BORD - 28, 14, "god");
        }
    };

    /* Opgave 2 og 3: glassene, stativet, pipetten, vandbadet og lupperne */
    P.tegnGlasForsoeg = function (ctx, over) {
        var mig = this;
        H.skygge(ctx, RK.x + RK.b / 2, BORD - 2, RK.b);
        this.glas.forEach(function (g) { if (g.sted === "stativ") mig.tegnGlas(ctx, g); });
        H.figur(ctx, "stativ", RK.x, RK.y, RK.b, RK.h, function (c, x, y, b, h) {
            c.fillStyle = "#9a6a3a"; c.fillRect(x, y + h * 0.1, b, h * 0.15); c.fillRect(x, y + h * 0.77, b, h * 0.21);
        });
        if (this.nr === 1) {
            this.tegnBad(ctx, over);
            var p = this.pip;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            if (over === "pipette") { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 16; }
            H.figur(ctx, "pipette", -PIP.b / 2, 0, PIP.b, PIP.h, function (c, x, y, b, h) { c.fillStyle = "rgba(230,240,245,0.8)"; c.fillRect(x + b * 0.35, y, b * 0.3, h); });
            ctx.restore();
        }
        this.tegnFlaske(ctx, over);
        /* Lupperne (opgave 2), naar spyttet er i vandbadet */
        if (this.nr === 1 && this.tB !== null) {
            this.glas.forEach(function (g, i) { mig.tegnLup(ctx, i, LUP_B[i], { x: g.x, y: g.y0 + 150 * TS }, "B"); });
        }
        /* Skiltene sidst (LAERT.md) */
        this.glas.forEach(function (g, i) {
            if (g.alfa < 0.99) return;
            var navn = mig.nr === 2 ? "ABC".charAt(i) : (g.slags === "stivelse" ? "stivelse" : "vat");
            H.tape(ctx, navn, g.x, g.y0 + 50, mig.nr === 2 ? 18 : 14, g.alfa);
            if (mig.navne[i] && g.sted === "stativ") H.skilt(ctx, mig.navne[i], g.x, BORD + 14, 14, "god");
        });
        if (this.nr === 1) {
            if (this.pip.y > BORD - PIP.h - 2 && !this.spyttet) H.skilt(ctx, "spyt", this.pip.x, BORD + 14, 14);
            H.skilt(ctx, this.vent > 0 ? "10 minutter" : "37 °C", BAD_X, BORD - PLADE.h * 0.45, 14, this.vent > 0 ? "god" : null);
        }
        if (this.fl.rot === 0) H.skilt(ctx, "iodopløsning", this.fl.x, BORD + 14, 14);
    };

    P.glasFarve = function (g) {
        var hvid = g.slags === "stivelse", blaa = hvid && !g.spyt;
        var foer = hvid ? STIVELSE : (g.slags === "glucose" ? GLUCOSE : VAND);
        var efter = blaa ? D.BLAASORT : "#d6a04a";
        return { farve: H.bland(foer, efter, g.iod), alfa: hvid ? NK.lerp(0.62, 0.9, g.iod) : NK.lerp(0.18, 0.6, g.iod) };
    };

    P.tegnGlas = function (ctx, g) {
        var f = this.glasFarve(g);
        if (this.lys === "glas" + this.glas.indexOf(g)) {
            ctx.save();
            H.rundt(ctx, g.x - 42, g.y0 - 4, 84, BUND_I + 10, 12);
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.restore();
        }
        H.reagensglas(ctx, g.x - 30 * TS, g.y0, 60 * TS, 200 * TS, { farve: f.farve, top: g.top, alfa: f.alfa, vat: g.slags === "vat" ? 1 : 0 }, g.alfa);
    };

    P.tegnBad = function (ctx, over) {
        var mig = this;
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
        ctx.restore();
        this.glas.forEach(function (g) { if (g.sted === "bad") mig.tegnGlas(ctx, g); });
        ctx.save();
        if (over === "bad") { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 16; }
        H.figur(ctx, "varmebad", BAD.x, BAD.y, BAD.b, BAD.h, function (c, x, y, b, h) {
            c.strokeStyle = "rgba(220, 232, 240, 0.8)"; c.lineWidth = 3; c.strokeRect(x + 6, y + 4, b - 12, h - 8);
        });
        ctx.restore();
    };

    /* ----- Lupperne (gen 2) ---------------------------------------------------------------- */
    P.tegnLup = function (ctx, i, L, fra, saet) {
        var stiv = saet === "A" ? i === 0 : this.glas[i].slags === "stivelse";
        var r = { lx: L.x, ly: L.y, R: LUP_R };
        T.lupStart(ctx, L.x, L.y, LUP_R, fra);
        if (stiv) this.lupStivelse(ctx, r, saet);
        else this.lupCellulose(ctx, r, saet);
        T.lupSlut(ctx, L.x, L.y, LUP_R);
        if (this.lys === "lup" + i) T.gulRamme(ctx, L.x - LUP_R - 8, L.y - LUP_R - 8, 2 * LUP_R + 16, 2 * LUP_R + 16, LUP_R);
        H.skilt(ctx, stiv ? (saet === "B" && this.tB > 3.5 ? "maltose" : "amylose") : "cellulose", L.x + LUP_R * 0.78, L.y + LUP_R * 0.86, 13);
    };

    P.los = function (saet) {
        return saet === "B" && this.tB !== null ? NK.blod(NK.klamp((this.tB - 3.0) / 1.0, 0, 1)) : 0;
    };

    P.spiralPladser = function (r, saet) {
        var ud = [], R = r.R, los = this.los(saet);
        for (var i = 0; i < SP.n; i++) {
            var sp = D.spiralPunkt(i, SP.h);
            var p = { x: sp.x - (SP.n - 1) * D.SPIRAL.dx * SP.h / 2, y: sp.y, z: sp.z };
            if (los > 0) {
                var m = MALTOSE[Math.floor(i / 2)], side = i % 2 ? 1 : -1;
                var mx = m[0] + side * Math.cos(m[2]) * PAR * SP.h, my = m[1] + side * Math.sin(m[2]) * PAR * SP.h;
                p.x = NK.lerp(p.x, mx, los); p.y = NK.lerp(p.y, my, los); p.z = NK.lerp(p.z, 1, los);
            }
            ud.push({ x: r.lx + p.x * R, y: r.ly + p.y * R, z: p.z });
        }
        return ud;
    };

    P.klippet = function (i, saet) {
        if (saet !== "B" || this.tB === null) return false;
        var tb = this.tB;
        return KLIP.some(function (k) { return k[1] === i && tb >= k[2]; });
    };

    P.ionTid = function (saet) {
        if (saet === "A") return this.tA;
        return this.tI;
    };

    P.lupStivelse = function (ctx, r, saet) {
        var mig = this, R = r.R, h = SP.h * R, pl = this.spiralPladser(r, saet);
        var i3 = this.ionerStivelse(r, saet), los = this.los(saet);
        var pts = pl.map(function (p, i) { return { x: p.x, y: p.y, z: p.z, brud: mig.klippet(i, saet) }; });
        var bane = function (i, u) {
            var sp = D.spiralPunkt(i + u, SP.h);
            var hx = r.lx + (sp.x - (SP.n - 1) * D.SPIRAL.dx * SP.h / 2) * R, hy = r.ly + sp.y * R;
            var lx = NK.lerp(pl[i].x, pl[i + 1].x, u), ly = NK.lerp(pl[i].y, pl[i + 1].y, u);
            return { x: NK.lerp(hx, lx, los), y: NK.lerp(hy, ly, los), z: NK.lerp(sp.z, 1, los) };
        };
        ["bag", "for"].forEach(function (lag) {
            E.spiral(ctx, pts, { h: h, lag: lag, bane: bane });
            pl.forEach(function (p) {
                if ((p.z < 0) !== (lag === "bag")) return;
                E.hex(ctx, p.x, p.y, h * (1 + 0.12 * p.z), { bleg: E.bleg(p.z) });
            });
            if (lag === "bag") i3.forEach(function (ion) { if (ion.inde) T.triiodid(ctx, ion.x, ion.y, h * 0.36, { alfa: ion.a, vinkel: ion.v }); });
        });
        i3.forEach(function (ion) { if (!ion.inde) T.triiodid(ctx, ion.x, ion.y, h * 0.36, { alfa: ion.a, vinkel: ion.v }); });
        if (saet === "B") this.tegnAmylase(ctx, r, pl, h);
    };

    /* Triiodidionerne: i saet A laegger tre sig inde i spiralen; efter spyttet er der ingen spiral */
    P.ionerStivelse = function (r, saet) {
        var R = r.R, ud = [], inde = saet === "A", t = this.ionTid(saet);
        if (t === null || t === undefined || t < 0) return ud;
        var maal = inde ? PLADSER_I3.map(function (x) { return [x, 0, 0]; }).concat([[-0.55, 0.62, 0.5], [0.5, -0.66, -0.4]])
                        : [[-0.68, -0.14, 0.3], [-0.1, -0.82, -0.2], [0.32, 0.32, 0.3], [0.62, -0.22, 0.1], [-0.42, 0.66, -0.2]];
        var tt = Math.min(t, 9);
        maal.forEach(function (m, j) {
            var start = [-0.9 + j * 0.42, -1.25];
            var u = NK.blod(NK.klamp((tt - j * 0.12) / 1.1, 0, 1));
            var fri = !(inde && j < PLADSER_I3.length);
            /* Frie ioner ligger stille, naar de er paa plads (R23: roligt) */
            ud.push({ x: r.lx + NK.lerp(start[0], m[0], u) * R, y: r.ly + NK.lerp(start[1], m[1], u) * R,
                      v: m[2] * u, a: NK.klamp((tt - j * 0.12) / 0.25, 0, 1), inde: !fri && u > 0.6 });
        });
        return ud;
    };

    P.tegnAmylase = function (ctx, r, pl, h) {
        var tb = this.tB;
        if (tb === null || tb < 0.5 || tb > 4.2) {
            this.tegnVandKlip(ctx, pl, h, tb);
            return;
        }
        var R = r.R, IND = 0.5, UD = 3.1, HOLD = 0.12;
        var start = [[-1.25, 0.95], [1.25, -0.95]], slut = [[-1.3, 1.1], [1.3, -1.1]];
        [0, 1].forEach(function (z) {
            var side = z === 0 ? 1 : -1;
            var punkter = [{ p: [r.lx + start[z][0] * R, r.ly + start[z][1] * R], t: IND }];
            KLIP.forEach(function (k) {
                if (k[0] !== z) return;
                var a = pl[k[1]], b = pl[k[1] + 1];
                punkter.push({ p: [(a.x + b.x) / 2, (a.y + b.y) / 2 + side * h * 1.7], t: k[2], klip: true });
            });
            punkter.push({ p: [r.lx + slut[z][0] * R, r.ly + slut[z][1] * R], t: UD });
            var pos = punkter[0].p, mund = 1;
            for (var j = 0; j < punkter.length - 1; j++) {
                var A = punkter[j], B = punkter[j + 1];
                var tA = A.t + (A.klip ? HOLD : 0), tB = B.t - (B.klip ? 0.08 : 0);
                if (tb >= A.t && tb < tA) { pos = A.p; mund = 0.3; break; }
                if (tb >= tA && tb < tB) { pos = lerpP(A.p, B.p, NK.blod((tb - tA) / Math.max(0.05, tB - tA))); break; }
                if (tb >= tB && tb < B.t) { pos = B.p; break; }
                pos = B.p;
            }
            var a = NK.klamp((tb - IND) / 0.3, 0, 1) * (tb > 3.6 ? NK.klamp(1 - (tb - 3.6) / 0.4, 0, 1) : 1);
            T.enzym(ctx, pos[0], pos[1], h * 1.25, side > 0 ? -Math.PI / 2 : Math.PI / 2, { alfa: a, mund: mund });
        });
        this.tegnVandKlip(ctx, pl, h, tb);
    };

    /* Vandmolekylerne, der bruges ved spaltningerne */
    P.tegnVandKlip = function (ctx, pl, h, tb) {
        if (tb === null) return;
        KLIP.forEach(function (k) {
            var dt = tb - k[2];
            if (dt < -0.35 || dt > 0.35) return;
            var a = pl[k[1]], b = pl[k[1] + 1], side = k[0] === 0 ? 1 : -1;
            T.vand(ctx, (a.x + b.x) / 2, (a.y + b.y) / 2 - side * h * 1.7, Math.max(11, h * 0.95), 1 - Math.abs(dt) / 0.35);
        });
    };

    function lerpP(a, b, u) { return [NK.lerp(a[0], b[0], u), NK.lerp(a[1], b[1], u)]; }

    P.lupCellulose = function (ctx, r, saet) {
        var R = r.R, h = 0.11 * R;
        E.fibre(ctx, r.lx, r.ly, h, 8, 0.265 * R, 0.42 * R, 0);
        var t = this.ionTid(saet);
        if (t !== null && t !== undefined && t >= 0) {
            var tt = Math.min(t, 9);
            var maal = [[-0.6, -0.2, 0.2], [-0.05, 0.22, -0.3], [0.45, -0.22, 0.4], [0.62, 0.22, 0], [-0.3, -0.62, 0.1]];
            maal.forEach(function (m, j) {
                var u = NK.blod(NK.klamp((tt - j * 0.12) / 1.1, 0, 1));
                var x = NK.lerp(-0.9 + j * 0.42, m[0], u), y = NK.lerp(-1.25, m[1], u);
                T.triiodid(ctx, r.lx + x * R, r.ly + y * R, h * 0.36, { alfa: NK.klamp((tt - j * 0.12) / 0.25, 0, 1), vinkel: m[2] * u });
            });
        }
        /* Amylase preller af paa cellulose */
        if (saet === "B" && this.tB !== null && this.tB > 0.5 && this.tB < 3.7) {
            var tb = this.tB;
            var veje = [
                [[-1.2, 0.95], [-0.25, 0.62], 0.5, 1.4, 1.6, 2.3, [-0.75, 0.95]],
                [[1.2, -0.95], [0.32, -0.62], 0.7, 1.6, 1.8, 2.5, [0.8, -0.95]]
            ];
            veje.forEach(function (v, z) {
                var s0 = [r.lx + v[0][0] * R, r.ly + v[0][1] * R], m = [r.lx + v[1][0] * R, r.ly + v[1][1] * R], e = [r.lx + v[6][0] * R, r.ly + v[6][1] * R];
                var pos, mund = 1;
                if (tb < v[3]) pos = lerpP(s0, m, NK.blod(NK.klamp((tb - v[2]) / (v[3] - v[2]), 0, 1)));
                else if (tb < v[4]) { pos = m; mund = 0.6; }
                else pos = lerpP(m, e, NK.blod(NK.klamp((tb - v[4]) / (v[5] - v[4]), 0, 1)));
                var a = NK.klamp((tb - v[2]) / 0.3, 0, 1) * NK.klamp(1 - (tb - 3.2) / 0.4, 0, 1);
                T.enzym(ctx, pos[0], pos[1], h * 1.4, z === 0 ? -Math.PI / 2 : Math.PI / 2, { alfa: a, mund: mund });
            });
        }
    };

    NK.SimIod = Sim;
}());
