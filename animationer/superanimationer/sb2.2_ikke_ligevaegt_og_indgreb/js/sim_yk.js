/* =====================================================================
   sim_yk.js - fane 3: Y og K (og det, fane 4 har til faelles med den)

   Runde T26 (3. dec. 2026). Til venstre staar beholderen (ChatGPT-figur)
   med et skilt pr. koncentration. Til hoejre ligger et lyst ark med
   reaktionsbroeken (produkterne groenne over broekstregen, reaktanterne
   blaa under, som i Kemibogens eksempel), K i en groen boks og bogens
   tallinje (figuren indgreb-tallinje.svg i B2.3): én raekke pr. oejeblik.

   Et klik paa beholderen maaler koncentrationerne (skiltene kommer frem
   ét ad gangen) eller lader reaktionen forloebe. Reaktionen forloeber
   til Y = K; tallene regnes af kemien (andengradsligningen loeses ved
   halvering), ikke af opgaven. Gasflasken tilsaetter et stof.

   Farverne er de samme som paa fane 1: orange er indgrebet, blaat er det,
   reaktionen goer, og groent er K (og ligevaegt).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.FARVE;
    var PROD = "#0f766e", REAKT = "#1d4ed8", MOERK = "#1d2433", MAT = "#5b6270";

    /* ----- Reaktionerne ------------------------------------------------------------------ */
    var REAK = {
        co: { stoffer: ["CO", "H2O", "CO2", "H2"], koef: { CO: -1, H2O: -1, CO2: 1, H2: 1 },
              formel: { CO: "CO", H2O: "H₂O", CO2: "CO₂", H2: "H₂" },
              K: 4.0, Ktekst: "4,0", enhed: "", temp: "530 °C",
              skilt: { CO: [0, 0], H2O: [0, 1], CO2: [1, 0], H2: [1, 1] } },
        so3: { stoffer: ["SO2", "O2", "SO3"], koef: { SO2: -2, O2: -1, SO3: 2 },
               formel: { SO2: "SO₂", O2: "O₂", SO3: "SO₃" },
               K: 280, Ktekst: "280 M⁻¹", enhed: "M⁻¹", temp: "727 °C",
               skilt: { SO2: [0, 0], O2: [0, 1], SO3: [1, 0] } }
    };

    function Yaf(R, c) {
        var y = 1;
        R.stoffer.forEach(function (s) { y *= Math.pow(c[s], R.koef[s]); });
        return y;
    }
    function flyt(R, c, x) {
        var u = {};
        R.stoffer.forEach(function (s) { u[s] = c[s] + R.koef[s] * x; });
        return u;
    }
    function kopi(c) { var u = {}; Object.keys(c).forEach(function (k) { u[k] = c[k]; }); return u; }
    /* Hvor langt reaktionen forloeber (x > 0 mod hoejre), til Y = K */
    function ligevaegtX(R, c) {
        var lo = -1e9, hi = 1e9, lnK = Math.log(R.K);
        R.stoffer.forEach(function (s) {
            var k = R.koef[s];
            if (k > 0) lo = Math.max(lo, -c[s] / k); else hi = Math.min(hi, c[s] / -k);
        });
        function g(x) {
            var t = 0;
            R.stoffer.forEach(function (s) { t += R.koef[s] * Math.log(Math.max(1e-12, c[s] + R.koef[s] * x)); });
            return t - lnK;
        }
        if (Math.abs(g(0)) < 1e-6) return 0;
        for (var i = 0; i < 80; i++) {
            var m = (lo + hi) / 2;
            if (g(m) > 0) hi = m; else lo = m;
        }
        return (lo + hi) / 2;
    }
    /* Y med to betydende cifre: 0,63 / 1,6 / 9,0 / 25 / 280 */
    function yTekst(y) {
        if (!isFinite(y)) return "∞";
        var a = Math.abs(y);
        return y.toFixed(a >= 9.95 ? 0 : (a >= 0.995 ? 1 : 2)).replace(".", ",");
    }

    /* ----- Tekst med kursiv og farver paa laerredet ----------------------------------------- */
    /* dele: [[tekst, farve, kursiv, vaegt], ...]; giver bredden. maal = kun maal bredden. */
    function dele(ctx, d, x, y, px, just, maal) {
        var b = 0;
        ctx.save();
        d.forEach(function (e) { ctx.font = (e[2] ? "italic " : "") + H.font(px, e[3] || "500"); e.b = ctx.measureText(e[0]).width; b += e.b; });
        if (!maal) {
            var x0 = just === "left" ? x : (just === "right" ? x - b : x - b / 2);
            ctx.textBaseline = "middle";
            ctx.textAlign = "left";
            d.forEach(function (e) {
                ctx.font = (e[2] ? "italic " : "") + H.font(px, e[3] || "500");
                ctx.fillStyle = e[1] || MOERK;
                ctx.fillText(e[0], x0, y);
                x0 += e.b;
            });
        }
        ctx.restore();
        return b;
    }
    /* "*Y* er mindre end *K*" -> dele med kursiv */
    function rigDele(t, farve, v) {
        return String(t).split("*").map(function (s, i) { return [s, farve, i % 2 === 1, v]; }).filter(function (e) { return e[0]; });
    }
    function rigTekst(ctx, t, x, y, px, farve, just, v) { return dele(ctx, rigDele(t, farve, v), x, y, px, just); }

    /* ----- Opstillingen (faelles for fane 3 og 4) ----------------------------------------------- */
    var B = { x: 66, y: 120, b: 400, h: 192 };               /* beholderen (bil/beholder.webp) */
    var FL = { x: 4, y: 72, b: 67, h: 240 };                 /* gasflasken (bil/gasflaske.webp) */
    var STUD = { x: B.x + 0.1273 * B.b, y: B.y + 2 };        /* venstre studs paa laaget */

    function tegnSkema(ctx, R, cx, y) {
        var px = 26, d = [];
        var plus = function () { d.push({ t: " + ", s: true }); };
        if (R === REAK.co) {
            d.push({ f: "CO" }); plus(); d.push({ f: "H₂O" }); d.push({ t: " ⇌ ", s: true }); d.push({ f: "CO₂" }); plus(); d.push({ f: "H₂" });
        } else {
            d.push({ f: "SO₂", n: "2 " }); plus(); d.push({ f: "O₂" }); d.push({ t: " ⇌ ", s: true }); d.push({ f: "SO₃", n: "2 " });
        }
        var b = 0;
        d.forEach(function (e) {
            if (e.s) { e.b = H.bredde(ctx, e.t, px, "500"); }
            else { e.b1 = H.bredde(ctx, (e.n || "") + e.f, px, "600"); e.b2 = H.bredde(ctx, "(g)", 17, "500"); e.b = e.b1 + e.b2 + 2; }
            b += e.b;
        });
        var x = cx - b / 2;
        d.forEach(function (e) {
            if (e.s) H.tekst(ctx, e.t, x + e.b / 2, y, px, F.SVAG, "center", "500");
            else {
                H.tekst(ctx, (e.n || "") + e.f, x, y, px, F.LYS, "left", "600");
                H.tekst(ctx, "(g)", x + e.b1 + 2, y + 5, 17, F.SVAG, "left", "500");
            }
            x += e.b;
        });
    }

    function tegnBeholder(ctx) {
        H.figur(ctx, "beholder", B.x, B.y, B.b, B.h, function (c, x, y, b, h) {
            c.save();
            c.fillStyle = "#4b5160";
            c.fillRect(x, y + h * 0.16, b, h * 0.09);
            c.strokeStyle = "rgba(200, 230, 225, 0.7)";
            c.lineWidth = 5;
            H.rundt(c, x + 8, y + h * 0.25, b - 16, h * 0.72, 12);
            c.stroke();
            c.restore();
        });
    }
    function kar() { return { x: B.x + 6, y: B.y + 26, b: B.b - 12, h: B.h - 26 }; }

    function skiltSted(R, s) {
        var p = R.skilt[s];
        return { x: B.x + B.b * (p[0] ? 0.73 : 0.27), y: B.y + B.h * (p[1] ? 0.745 : 0.44) };
    }
    /* Ét skilt: "[CO] = 0,30 M". slags "ind" = det stof, indgrebet aendrede */
    function tegnSkilt(ctx, R, s, v, alfa, slags) {
        if (alfa <= 0) return;
        var p = skiltSted(R, s);
        ctx.save();
        ctx.globalAlpha *= alfa;
        ctx.translate(0, (1 - alfa) * 10);
        H.skilt(ctx, "[" + R.formel[s] + "] = " + H.tal(Math.max(0, v), 2) + " M", p.x, p.y, 19, slags);
        ctx.restore();
    }

    function tegnFlaske(ctx, formel, lys) {
        var ud = { x: FL.x + FL.b - 2, y: FL.y + 0.1234 * FL.h };
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#5d6470";
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(ud.x, ud.y); ctx.lineTo(STUD.x, ud.y); ctx.lineTo(STUD.x, STUD.y + 4); ctx.stroke();
        ctx.strokeStyle = "#8b929d";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ud.x, ud.y - 1.5); ctx.lineTo(STUD.x - 1.5, ud.y - 1.5); ctx.lineTo(STUD.x - 1.5, STUD.y + 4); ctx.stroke();
        ctx.restore();
        H.figur(ctx, "gasflaske", FL.x, FL.y, FL.b, FL.h, function (c, x, y, b, h) {
            c.save(); c.fillStyle = "#7c828c"; H.rundt(c, x, y + h * 0.12, b * 0.9, h * 0.88, 14); c.fill(); c.restore();
        });
        H.tekst(ctx, formel, FL.x + FL.b * 0.458, FL.y + FL.h * 0.436, 21, "#111", "center", "700");
        void lys;
    }
    /* Vejen, et molekyle fra gasflasken tager ind i beholderen */
    function flaskeVej(i) {
        var ud = { x: FL.x + FL.b - 2, y: FL.y + 0.1234 * FL.h };
        var maal = { x: B.x + B.b * (0.2 + 0.13 * (i % 5)), y: B.y + B.h * (0.36 + 0.11 * ((i * 3) % 4)) };
        return [ud, { x: STUD.x, y: ud.y }, { x: STUD.x, y: B.y + B.h * 0.3 }, maal];
    }
    function langsVej(pk, u) {
        var l = [], sum = 0, i;
        for (i = 1; i < pk.length; i++) { var d = Math.hypot(pk[i].x - pk[i - 1].x, pk[i].y - pk[i - 1].y); l.push(d); sum += d; }
        var m = u * sum;
        for (i = 0; i < l.length; i++) {
            if (m <= l[i] || i === l.length - 1) {
                var v = l[i] > 0 ? Math.min(1, m / l[i]) : 1;
                return { x: pk[i].x + (pk[i + 1].x - pk[i].x) * v, y: pk[i].y + (pk[i + 1].y - pk[i].y) * v };
            }
            m -= l[i];
        }
        return pk[pk.length - 1];
    }

    function tegnPille(ctx, lig) {
        H.pille(ctx, lig ? "i ligevægt" : "ikke i ligevægt", B.x + B.b / 2, 80, 16,
            lig ? "#dcf2ee" : "#3a3328", lig ? F.GROEN : "#f0c48a", lig ? null : "#8a6a3a");
    }

    /* En boks med kursiv tekst (K i den groenne boks) */
    function rigSkilt(ctx, t, x, y, px, slags) {
        var bg = "#fbfaf6", fg = MOERK, kant = "#cfc9b9";
        if (slags === "K") { bg = F.GROEN_L; fg = F.GROEN; kant = F.GROEN; }
        if (slags === "spm") { bg = "#fff8e1"; fg = "#8a6510"; kant = "#e0a91a"; }
        var b = Math.max(px * 2.2, dele(ctx, rigDele(t, fg, "600"), 0, 0, px, "left", true) + px), h = px * 1.7;
        ctx.save();
        ctx.fillStyle = bg;
        H.rundt(ctx, x - b / 2, y - h / 2, b, h, 7);
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.lineWidth = slags === "spm" ? 3 : 1.5;
        ctx.stroke();
        ctx.restore();
        rigTekst(ctx, t, x, y + 1, px, fg, "center", "600");
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    }

    NK.YK = { REAK: REAK, Y: Yaf, flyt: flyt, kopi: kopi, ligevaegtX: ligevaegtX, yTekst: yTekst,
              dele: dele, rigDele: rigDele, rigTekst: rigTekst, rigSkilt: rigSkilt,
              B: B, FL: FL, tegnSkema: tegnSkema, tegnBeholder: tegnBeholder, kar: kar,
              tegnSkilt: tegnSkilt, tegnFlaske: tegnFlaske, tegnPille: tegnPille,
              flaskeVej: flaskeVej, langsVej: langsVej, PROD: PROD, REAKT: REAKT };

    /* =====================================================================
       FANE 3: SimYK
       ===================================================================== */
    var MAAL_D = 2.6, IND_D = 1.9, REAK_D = 2.8, VISY_D = 0.8;
    var PA = { x: 494, y: 6, b: 698, h: 388 };               /* arket til hoejre */
    var X0 = 540, X1 = 1160, LO = 0.2, HI = 40;               /* tallinjen (logaritmisk) */
    var R0 = 124, RH = 86;                                    /* raekkerne */

    function SimYK() {
        this.R = REAK.co;
        this.bordY = 312;
        this.tid = 0;
        this.o = null;
        this.c0 = this.c = this.c1 = this.cSlut = null;
        this.mol = [];
    }
    var P = SimYK.prototype;
    NK.SimYK = SimYK;

    P.nulstil = function (nr, tal, o) {
        var R = this.R;
        this.o = o;
        this.c0 = kopi(o.start);
        this.c = kopi(o.start);
        this.c1 = kopi(o.start);
        if (o.ind) this.c1[o.ind.s] = o.ind.til;
        this.cSlut = flyt(R, this.c1, ligevaegtX(R, this.c1));
        this.fra = kopi(this.c1);
        this.maalT = o.maalt ? MAAL_D : -1;
        this.indT = -1;
        this.reakT = -1;
        this.visYv = !o.skjulY;
        this.visYT = this.visYv ? VISY_D : -1;
        this.tekst = [!!o.maalt, false, false];
        this.mol = [];
        this.yBoks = null;
    };
    P.friStart = function () { };

    /* ----- Tilstanden ------------------------------------------------------------------------ */
    P.Y = function (c) { return Yaf(this.R, c || this.c); };
    P.lig = function () { return Math.abs(Math.log(this.Y()) - Math.log(this.R.K)) < 0.004; };
    P.koerer = function (t, d) { return t >= 0 && t < d; };
    P.iGang = function () { return this.koerer(this.maalT, MAAL_D) || this.koerer(this.indT, IND_D) || this.koerer(this.reakT, REAK_D) || this.koerer(this.visYT, VISY_D); };
    P.maaltFaerdig = function () { return this.maalT >= MAAL_D && !this.iGang(); };
    P.indgrebSket = function () { return this.indT >= IND_D && !this.iGang(); };
    P.reageret = function () { return this.reakT >= REAK_D && !this.iGang(); };
    P.skriv = function (i) { this.tekst[i] = true; };
    P.visY = function () { if (!this.visYv) { this.visYv = true; this.visYT = 0; } };

    /* ----- Handlingerne --------------------------------------------------------------------- */
    P.startMaal = function () { if (this.maalT < 0) this.maalT = 0; };
    P.startIndgreb = function () {
        var o = this.o;
        if (!o.ind || this.indT >= 0) return;
        this.c = kopi(this.c0);
        this.indT = 0;
        this.mol = [];
        for (var i = 0; i < 5; i++) this.mol.push({ t: -i * 0.22, vej: flaskeVej(i) });
    };
    P.startReaktion = function () {
        if (this.reakT >= 0) return;
        this.fra = kopi(this.c);
        this.cSlut = flyt(this.R, this.fra, ligevaegtX(this.R, this.fra));
        this.reakT = 0;
    };
    P.springMaal = function () { this.maalT = MAAL_D; };
    P.springIndgreb = function () { this.indT = IND_D; this.c = kopi(this.c1); this.mol = []; };
    P.springReaktion = function () {
        if (this.o.ind && this.indT < IND_D) this.springIndgreb();
        if (this.maalT < MAAL_D) this.maalT = MAAL_D;
        this.fra = kopi(this.c1);
        this.cSlut = flyt(this.R, this.fra, ligevaegtX(this.R, this.fra));
        this.c = kopi(this.cSlut);
        this.reakT = REAK_D;
    };
    P.seIgenIndgreb = function () { this.indT = -1; this.startIndgreb(); };
    P.seIgenReaktion = function () { this.c = kopi(this.fra); this.reakT = 0; };
    P.faerdig = function () {
        this.maalT = MAAL_D;
        if (this.o.ind) this.indT = IND_D;
        this.fra = kopi(this.c1);
        this.cSlut = flyt(this.R, this.fra, ligevaegtX(this.R, this.fra));
        this.c = kopi(this.cSlut);
        this.reakT = REAK_D;
        this.visYv = true;
        this.visYT = VISY_D;
        this.tekst = [true, true, true];
        this.mol = [];
    };

    P.opdater = function (dt) {
        var R = this.R, mig = this, o = this.o;
        this.tid += dt;
        if (!o) return;
        if (this.koerer(this.maalT, MAAL_D)) this.maalT = Math.min(MAAL_D, this.maalT + dt);
        if (this.koerer(this.visYT, VISY_D)) this.visYT = Math.min(VISY_D, this.visYT + dt);
        if (this.koerer(this.indT, IND_D)) {
            this.indT = Math.min(IND_D, this.indT + dt);
            var u = NK.blod(NK.klamp((this.indT - 0.3) / 1.3, 0, 1)), s = o.ind.s;
            this.c[s] = this.c0[s] + (this.c1[s] - this.c0[s]) * u;
            if (this.indT >= IND_D) this.c = kopi(this.c1);
        }
        this.mol.forEach(function (m) { m.t += dt; });
        this.mol = this.mol.filter(function (m) { return m.t < 1.0; });
        if (this.koerer(this.reakT, REAK_D)) {
            this.reakT = Math.min(REAK_D, this.reakT + dt);
            /* Reaktionen gaar hurtigst i begyndelsen og langsommere naer ligevaegten */
            var w = this.reakT / REAK_D, e = 1 - Math.pow(1 - w, 3);
            var x = ligevaegtX(R, this.fra) * e;
            this.c = flyt(R, this.fra, x);
            if (this.reakT >= REAK_D) this.c = kopi(this.cSlut);
        }
        void mig;
    };

    /* ----- Steder og klik ------------------------------------------------------------------------ */
    P.flaskeKasse = function () { return { x: FL.x, y: FL.y + 14, b: FL.b, h: FL.h - 14 }; };
    P.sted = function (id) {
        if (id === "kar") { var k = kar(); k.luft = 6; k.side = "under"; return k; }
        if (id === "flaske") { var f = this.flaskeKasse(); f.luft = 6; f.side = "under"; return f; }
        if (id === "Y") return this.yBoks ? { x: this.yBoks.x, y: this.yBoks.y, b: this.yBoks.b, h: this.yBoks.h } : { x: 940, y: 44, b: 40, h: 36 };
        return null;
    };
    P.hvad = function (pt) {
        if (this.iGang() || !this.o) return null;
        if (this.o.ind && H.inden(pt, this.flaskeKasse(), 4)) return "flaske";
        if (H.inden(pt, kar(), 2)) return "kar";
        return null;
    };
    P.klik = function (id) {
        if (id === "flaske") { this.startIndgreb(); return; }
        if (id !== "kar") return;
        if (this.maalT < 0) { this.startMaal(); return; }
        if (this.maalT >= MAAL_D && (!this.o.ind || this.indT >= IND_D)) this.startReaktion();
    };

    /* ----- Tegningen --------------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var o = this.o, R = this.R, mig = this;
        if (!o) return;
        tegnSkema(ctx, R, B.x + B.b / 2, 30);
        if (o.ind) tegnFlaske(ctx, R.formel[o.ind.s], over === "flaske");
        tegnBeholder(ctx);
        /* Molekylerne fra gasflasken */
        this.mol.forEach(function (m) {
            if (m.t < 0) return;
            var u = Math.min(1, m.t / 0.9), p = langsVej(m.vej, NK.blod(u));
            H.molekyle(ctx, o.ind.s, p.x, p.y, 0.95, u > 0.7 ? (1 - u) / 0.3 : 1);
        });
        /* Skiltene: et ad gangen, naar der maales */
        R.stoffer.forEach(function (s, i) {
            var a = mig.maalT < 0 ? 0 : NK.klamp((mig.maalT - 0.25 - 0.3 * i) / 0.3, 0, 1);
            var slags = o.ind && s === o.ind.s && mig.indT >= 0 ? "ind" : null;
            tegnSkilt(ctx, R, s, mig.c[s], a, slags);
        });
        /* i ligevaegt / ikke i ligevaegt (ikke foer eleven har svaret paa sammenligningen) */
        if (this.maalT >= MAAL_D) {
            var lig = this.lig() && !this.koerer(this.reakT, REAK_D) && !this.koerer(this.indT, IND_D);
            var ikkeR = o.raekker.length === 3 ? 1 : 0;
            if (lig || this.tekst[ikkeR] || this.reakT >= 0) tegnPille(ctx, lig);
        }
        this.tegnArk(ctx);
    };

    P.pos = function (y) {
        var v = NK.klamp(y, LO, HI);
        return X0 + (Math.log(v) - Math.log(LO)) / (Math.log(HI) - Math.log(LO)) * (X1 - X0);
    };

    P.tegnArk = function (ctx) {
        H.papir(ctx, PA.x, PA.y, PA.b, PA.h);
        var R = this.R;
        /* K i den groenne boks oeverst til hoejre */
        rigSkilt(ctx, "*K* = " + R.Ktekst, 1118, 42, 22, "K");
        H.tekst(ctx, "ved " + R.temp, 1118, 76, 15, MAT, "center", "500");
        var a = this.o.maalt ? 1 : NK.klamp((this.maalT - 1.5) / 0.4, 0, 1);
        if (a > 0) {
            ctx.save();
            ctx.globalAlpha *= a;
            this.tegnBroek(ctx);
            ctx.restore();
        }
        var mig = this;
        this.o.raekker.forEach(function (navn, i) { mig.tegnRaekke(ctx, i, navn); });
    };

    /* Y = [CO₂]·[H₂] / [CO]·[H₂O] = tallene = vaerdien */
    P.tegnBroek = function (ctx) {
        var R = this.R, c = this.c, o = this.o, px = 21, cy = 60, x = 514;
        var ind = o.ind && this.indT >= 0 ? o.ind.s : null;
        function broek(over, under, x) {
            var bo = dele(ctx, over, 0, 0, px, "left", true), bu = dele(ctx, under, 0, 0, px, "left", true), b = Math.max(bo, bu) + 12;
            dele(ctx, over, x + b / 2, cy - 15, px, "center");
            dele(ctx, under, x + b / 2, cy + 17, px, "center");
            ctx.save();
            ctx.strokeStyle = MOERK;
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(x, cy + 1); ctx.lineTo(x + b, cy + 1); ctx.stroke();
            ctx.restore();
            return b;
        }
        function tal(s, farve) {
            var v = H.tal(Math.max(0, c[s]), 2) + " M";
            return s === ind ? [v, F.ORANGE_M, false, "700"] : [v, farve];
        }
        x += dele(ctx, [["Y", MOERK, true], [" = ", MOERK]], x, cy, px + 2, "left");
        x += broek([["[CO₂]", PROD], [" · "], ["[H₂]", PROD]], [["[CO]", REAKT], [" · "], ["[H₂O]", REAKT]], x);
        x += dele(ctx, [[" = ", MOERK]], x, cy, px + 2, "left");
        x += broek([tal("CO2", PROD), [" · "], tal("H2", PROD)], [tal("CO", REAKT), [" · "], tal("H2O", REAKT)], x);
        x += dele(ctx, [[" = ", MOERK]], x, cy, px + 2, "left");
        var skjult = !this.visYv && this.indT >= 0;
        var av = this.o.maalt ? 1 : NK.klamp((this.maalT - 1.9) / 0.3, 0, 1);
        if (skjult) {
            this.yBoks = rigSkilt(ctx, "?", x + 26, cy, 22, "spm");
        } else {
            ctx.save();
            ctx.globalAlpha *= av;
            var b = dele(ctx, [[yTekst(this.Y()), MOERK, false, "600"]], x + 4, cy, px + 3, "left");
            ctx.restore();
            this.yBoks = { x: x, y: cy - 18, b: b + 8, h: 36 };
        }
        /* Skillelinjen mellem broeken og tallinjen */
        ctx.save();
        ctx.strokeStyle = "#e3ddd0";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(PA.x + 16, 112); ctx.lineTo(PA.x + PA.b - 16, 112); ctx.stroke();
        ctx.restore();
    };

    /* Hvad en raekke paa tallinjen viser lige nu */
    P.raekke = function (i) {
        var o = this.o, n = o.raekker.length;
        if (n === 2) {
            if (i === 0) return this.maalT >= 2.05 ? { a: NK.klamp((this.maalT - 2.05) / 0.4, 0, 1), slags: "blanding", Y: this.Y(this.c0) } : null;
            return this.reakT >= 0 ? { a: NK.klamp(this.reakT / 0.3, 0, 1), slags: "mod", fra: this.Y(this.fra), Y: this.Y() } : null;
        }
        if (i === 0) return { a: 1, slags: "lig", Y: this.Y(this.c0) };
        if (i === 1) {
            if (this.indT < 0) return null;
            var y1 = this.indT < IND_D ? this.Y() : this.Y(this.c1);
            var r = { a: NK.klamp(this.indT / 0.3, 0, 1), slags: "ind", Y: y1, prik: true };
            if (!this.visYv) r.prik = false;
            else if (this.visYT < VISY_D) {
                /* Svaret er givet: punktet glider fra K ud til Y */
                var u = NK.blod(this.visYT / VISY_D);
                r.Y = Math.exp(Math.log(this.R.K) + (Math.log(y1) - Math.log(this.R.K)) * u);
            }
            return r;
        }
        return this.reakT >= 0 ? { a: NK.klamp(this.reakT / 0.3, 0, 1), slags: "mod", fra: this.Y(this.fra), Y: this.Y() } : null;
    };

    P.tegnRaekke = function (ctx, i, navn) {
        var r = this.raekke(i);
        if (!r) return;
        var y0 = R0 + i * RH, ly = y0 + 42, K = this.R.K, pk = this.pos(K), py = this.pos(r.Y);
        ctx.save();
        ctx.globalAlpha *= r.a;
        H.tekst(ctx, navn, 512, y0 + 10, 16, "#3d4554", "left", "600");
        /* Linjen og K */
        ctx.strokeStyle = "#56616b";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(X0 - 22, ly); ctx.lineTo(X1 + 14, ly); ctx.stroke();
        ctx.strokeStyle = PROD;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(pk, ly - 13); ctx.lineTo(pk, ly + 13); ctx.stroke();
        if (r.slags === "ind" && r.prik) {
            ctx.strokeStyle = F.ORANGE;
            ctx.lineWidth = 6;
            ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(pk, ly); ctx.lineTo(py, ly); ctx.stroke();
        }
        if (r.slags === "mod") {
            var pf = this.pos(r.fra);
            if (Math.abs(py - pf) > 4) H.vandretPil(ctx, pf, py + (py > pf ? -8 : 8), ly, F.BLAA, 8);
        }
        /* Punktet Y og navnene over linjen */
        var vis = r.prik !== false;
        if (vis) {
            ctx.fillStyle = "#14181f";
            ctx.beginPath(); ctx.arc(py, ly, 7.5, 0, Math.PI * 2); ctx.fill();
        }
        var yx = py;
        if (yx > pk - 16 && yx < pk + 34) yx = pk - 14;
        if (vis) rigTekst(ctx, "*Y*", yx, ly - 22, 19, MOERK, "center", "600");
        rigTekst(ctx, "*K*", pk + 14, ly - 22, 19, PROD, "center", "600");
        /* Teksten under linjen kommer, naar eleven har svaret (R13) */
        if (this.tekst[i]) {
            var f = r.slags === "lig" ? PROD : (r.slags === "ind" ? F.ORANGE_M : (r.slags === "mod" ? F.BLAA_M : "#3d4554"));
            rigTekst(ctx, this.o.tekster[i], 512, ly + 26, 15, f, "left", "600");
        }
        ctx.restore();
    };

    P.tilstandTekst = function () {
        var mig = this;
        return this.R.stoffer.map(function (s) { return s + " " + mig.c[s].toFixed(3); }).join(", ") + ", Y " + this.Y().toFixed(3);
    };
}());
