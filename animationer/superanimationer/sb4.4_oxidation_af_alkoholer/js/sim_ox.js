/* =====================================================================
   sim_ox.js - scenen paa fane 1 Oxidationstallet

   Runde T27 (5. dec. 2026). Bogens figur b4-oxidationstal paa et ark:
   ethanol -> ethanal -> ethansyre med alle atomer. Under hvert molekyle
   regner eleven oxidationstallet for carbonatomet med den funktionelle
   gruppe (groen ring) som et elektronregnskab (C-bogens 8.3, Niels 5. dec.
   2026: "gaa elektronegativitetsvejen"): elektroner optaget fra H,
   elektroner afgivet til O, en streg og oxidationstallet. Elektronparrene
   i carbonatomets bindinger staar som to prikker, én i hvert atoms farve
   (atomets egen elektron), og rykker hen til det mest elektronegative
   atom. Elektronegativiteten staar i en boks oeverst til venstre. Ved en oxidation glider en kopi af molekylet hen
   paa naeste plads, de atomer, der forsvinder, faar en gul ring, og
   molekylet skifter til det naeste (alle tre har de samme atomnavne).

   s.vis(slot, del, trin) styrer arket:
     h   1 "[?] optaget fra H"   2 "2 elektroner optaget fra H"   3 + "?" ved tallet   4 tallet
     o   1 "[?] afgivet til O"   2 "1 elektron afgivet til O"     3 + "?" ved tallet   4 tallet
     ox  1 stregen og "?"                        2 oxidationstallet
     stiger (under pilen) 1 "?"                  2 "stiger 2"
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, F = H.FARVE;

    var S = 72, Y0 = 178, CX = [240, 672, 1032];
    var PIL = [[412, 504], [772, 864]];
    var NAVN_Y = Y0 + 106, L1 = Y0 + 134, L2 = Y0 + 159, STREG = Y0 + 175, OX_Y = Y0 + 195;
    var PX = 16, R = 13;            /* linjerne i regnskabet (Niels: "lidt mindre skrift") */
    var GROEN = "#1f9a52";

    var MAAL = document.createElement("canvas").getContext("2d");
    function bred(t, px, v) { MAAL.font = H.font(px, v || "500"); return MAAL.measureText(t).width; }

    /* ----- Molekylerne som lister, saa de kan glide over i hinanden --------------------- */
    function fast(M) {
        return {
            atomer: M.atomer.map(function (a) { return { id: a[0], el: a[1], x: a[2], y: a[3], alfa: 1 }; }),
            bindinger: M.bindinger.map(function (b) { return { a: b[0], b: b[1], n1: 1, n2: b[2] >= 2 ? 1 : 0 }; })
        };
    }
    var FAST = D.SERIE.map(fast);

    function noegle(a, b) { return a < b ? a + "|" + b : b + "|" + a; }

    /* A glider over i B (u fra 0 til 1). Atomer, der kun er i A, glider vaek fra C2 og blegner */
    function morf(A, B, u) {
        var pa = {}, pb = {}, atomer = [], bindinger = [], ba = {}, bb = {};
        A.atomer.forEach(function (a) { pa[a[0]] = a; });
        B.atomer.forEach(function (b) { pb[b[0]] = b; });
        A.atomer.forEach(function (a) {
            var b = pb[a[0]];
            if (b) atomer.push({ id: a[0], el: a[1], x: NK.lerp(a[2], b[2], u), y: NK.lerp(a[3], b[3], u), alfa: 1 });
            else {
                var d = Math.sqrt(a[2] * a[2] + a[3] * a[3]) || 1;
                atomer.push({ id: a[0], el: a[1], x: a[2] + a[2] / d * 0.9 * u, y: a[3] + a[3] / d * 0.9 * u, alfa: 1 - u, ud: true });
            }
        });
        B.atomer.forEach(function (b) { if (!pa[b[0]]) atomer.push({ id: b[0], el: b[1], x: b[2], y: b[3], alfa: u, ny: true }); });
        A.bindinger.forEach(function (x) { ba[noegle(x[0], x[1])] = x; });
        B.bindinger.forEach(function (x) { bb[noegle(x[0], x[1])] = x; });
        A.bindinger.forEach(function (x) {
            var y = bb[noegle(x[0], x[1])];
            if (y) bindinger.push({ a: x[0], b: x[1], n1: 1, n2: NK.lerp(x[2] >= 2 ? 1 : 0, y[2] >= 2 ? 1 : 0, u) });
            else bindinger.push({ a: x[0], b: x[1], n1: 1 - u, n2: x[2] >= 2 ? 1 - u : 0 });
        });
        B.bindinger.forEach(function (y) {
            if (!ba[noegle(y[0], y[1])]) bindinger.push({ a: y[0], b: y[1], n1: u, n2: y[2] >= 2 ? u : 0 });
        });
        return { atomer: atomer, bindinger: bindinger };
    }

    function pos(m, id, cx) {
        for (var i = 0; i < m.atomer.length; i++) {
            var a = m.atomer[i];
            if (a.id === id) return { x: cx + a.x * S, y: Y0 + a.y * S, a: a };
        }
        return null;
    }

    /* Tegner bindingerne og atomerne. o.ring: id'er med gul ring (t er tiden til pulsen) */
    function tegnMol(ctx, m, cx, o) {
        o = o || {};
        ctx.save();
        ctx.lineCap = "round";
        m.bindinger.forEach(function (bd) {
            var p = pos(m, bd.a, cx), q = pos(m, bd.b, cx);
            if (!p || !q) return;
            var dx = q.x - p.x, dy = q.y - p.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
            var ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
            var x1 = p.x + ux * R, y1 = p.y + uy * R, x2 = q.x - ux * R, y2 = q.y - uy * R;
            var off = 5 * bd.n2;
            ctx.strokeStyle = "#2a3140";
            ctx.lineWidth = 2.6;
            if (bd.n1 > 0.01) {
                ctx.globalAlpha = Math.min(bd.n1, p.a.alfa, q.a.alfa);
                ctx.beginPath();
                ctx.moveTo(x1 - nx * off, y1 - ny * off);
                ctx.lineTo(x2 - nx * off, y2 - ny * off);
                ctx.stroke();
            }
            if (bd.n2 > 0.01) {
                ctx.globalAlpha = Math.min(bd.n2, p.a.alfa, q.a.alfa);
                ctx.beginPath();
                ctx.moveTo(x1 + nx * off, y1 + ny * off);
                ctx.lineTo(x2 + nx * off, y2 + ny * off);
                ctx.stroke();
            }
        });
        ctx.globalAlpha = 1;
        if (o.c !== false) {
            var c = pos(m, "C2", cx);
            if (c) H.ring(ctx, c.x, c.y, 16, GROEN, "rgba(31, 154, 82, 0.10)", 2.4);
        }
        if (o.lys) o.lys.forEach(function (id) {
            var p = pos(m, id, cx);
            if (p) H.ring(ctx, p.x, p.y, 17, "#e0a91a", "rgba(242, 197, 61, 0.34)", 2.5);
        });
        if (o.par) tegnPar(ctx, m, cx, o.par);
        m.atomer.forEach(function (a) {
            var x = cx + a.x * S, y = Y0 + a.y * S;
            if (o.ring && o.ring.indexOf(a.id) >= 0 && a.alfa > 0.02) {
                var r = 17 + 2.5 * Math.sin((o.t || 0) * 9);
                ctx.save();
                ctx.globalAlpha = a.alfa;
                H.ring(ctx, x, y, r, "#e0a91a", "rgba(242, 197, 61, 0.4)", 3);
                ctx.restore();
            }
            H.tekst(ctx, a.el, x, y + 1, 23, H.ATOM[a.el], "center", "700", a.alfa);
        });
        ctx.restore();
    }

    /* Elektronparrene i C2's bindinger: to prikker paa tvaers af stregen, én i hvert atoms
       farve. u = 0 midt paa bindingen, u = 1 helt henne ved det mest elektronegative atom */
    function tegnPar(ctx, m, cx, par) {
        var c = pos(m, "C2", cx);
        m.bindinger.forEach(function (bd) {
            if (bd.a !== "C2" && bd.b !== "C2") return;
            var andenId = bd.a === "C2" ? bd.b : bd.a, q = pos(m, andenId, cx);
            if (!q) return;
            var el = q.a.el, u = el === "H" ? par.h : (el === "O" ? par.o : 0);
            var mod = D.EN[el] > D.EN.C ? q : c;          /* mod det mest elektronegative atom */
            var dx = q.x - c.x, dy = q.y - c.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
            var ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
            var mx = (c.x + q.x) / 2, my = (c.y + q.y) / 2;
            var tx = mod === q ? q.x - ux * 21 : c.x + ux * 21, ty = mod === q ? q.y - uy * 21 : c.y + uy * 21;
            if (el === "C") { tx = mx; ty = my; }
            var px = NK.lerp(mx, tx, u), py = NK.lerp(my, ty, u);
            /* Ved en dobbeltbinding staar de to par uden for de to streger, saa prikkerne ikke ligger paa stregerne */
            var lag = bd.n2 > 0.5 ? [-12, 12] : [0], d = bd.n2 > 0.5 ? 5.0 : 5.4, r = bd.n2 > 0.5 ? 4.0 : 4.5;
            /* Ved en enkeltbinding staar parrets to prikker paa tvaers af stregen; ved en
               dobbeltbinding staar hvert par langs bindingen, saa de to par ses som 2 x 2 (Niels) */
            var langs = bd.n2 > 0.5;
            lag.forEach(function (o) {
                [[-1, H.ATOM.C], [1, H.ATOM[el]]].forEach(function (s) {
                    var x = langs ? px + nx * o + ux * s[0] * d : px + nx * (o + s[0] * d),
                        y = langs ? py + ny * o + uy * s[0] * d : py + ny * (o + s[0] * d);
                    ctx.beginPath();
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                    ctx.fillStyle = s[1];
                    ctx.fill();
                    ctx.strokeStyle = "#ffffff";
                    ctx.lineWidth = 1.3;
                    ctx.stroke();
                });
            });
        });
    }

    function Sim() {
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil(0);
    }
    var P = Sim.prototype;
    P.bordY = 396;

    P.nulstil = function (nr) {
        this.koe.tom();
        this.n = Math.max(1, nr);
        this.pile = nr;
        this.ark = [{ h: 0, o: 0, ox: 0 }, { h: 0, o: 0, ox: 0 }, { h: 0, o: 0, ox: 0 }];
        this.par = [null, null, null];
        this.stiger = [0, 0];
        this.lys = null;
        this.sp = null;
        this.skjul = -1;
        this.en = nr > 0;
        for (var j = 0; j < nr; j++) this.fuld(j);
    };

    P.fuld = function (j) {
        this.ark[j] = { h: 4, o: 4, ox: 2 };
        this.par[j] = { h: 1, o: 1 };
        this.en = true;
        if (j > 0) this.stiger[j - 1] = 2;
        this.n = Math.max(this.n, j + 1);
    };

    /* Alt fremme efter opgave k */
    P.faerdig = function (k) {
        this.koe.spring();
        this.lys = null;
        for (var j = 0; j <= k; j++) this.fuld(j);
        this.pile = Math.max(this.pile, k);
    };

    P.vis = function (j, del, v) {
        if (del === "stiger") { this.stiger[j] = v; return; }
        this.ark[j][del] = v;
        var p = this.par[j];
        if (del === "h") {
            if (!p) this.par[j] = { h: v >= 1 ? 1 : 0, o: 0 };
            else if (v >= 1 && !this.koe.gang()) p.h = 1;
        }
        if (del === "o" && v >= 1) {
            if (!this.par[j]) this.par[j] = { h: 1, o: 0 };
            p = this.par[j];
            if (p.o < 1 && !this.koe.gang()) this.koe.paa(0.25, null).paa(0.9, function (u) { p.o = u; });
        }
    };

    /* Boksen med elektronegativiteten og elektronparrene midt i bindingerne (opgave 1, trin 1) */
    P.visEN = function () { this.en = true; };
    P.visPar = function (j) { if (!this.par[j]) this.par[j] = { h: 0, o: 0 }; };

    /* Elektronparrene i bindingerne til H rykker hen til C (opgave 1, trin 1) */
    P.flytPar = function (j, igen) {
        var p = this.par[j];
        if (!p) return;
        if (igen) p.h = 0;
        if (p.h >= 1) return;
        this.koe.paa(0.25, null).paa(1.0, function (u) { p.h = u; });
    };

    /* Elektronparret i bindingen til O rykker hen til O (opgave 1, trin 3) */
    P.flytO = function (j, igen) {
        var p = this.par[j];
        if (!p) return;
        if (igen) p.o = 0;
        if (p.o >= 1) return;
        this.koe.paa(0.25, null).paa(1.0, function (u) { p.o = u; });
    };

    /* Oxidationen fra plads i til i + 1 (en kopi glider, ringe, molekylet skifter) */
    P.oxider = function (i, igen) {
        if (this.koe.gang()) return;
        if (!igen && this.n > i + 1) return;
        var mig = this, nFoer = this.n;
        this.skjul = i + 1;
        this.pile = Math.max(this.pile, i + 1);
        var sp = this.sp = { i: i, x: CX[i], fase: 0, u: 0, t: 0 };
        this.koe.paa(0.9, function (u) { sp.x = NK.lerp(CX[i], CX[i + 1], u); })
            .paa(0.9, function (u, raa) { sp.t = raa; }, null, function () { sp.fase = 1; })
            .paa(1.2, function (u) { sp.u = u; }, null, function () { sp.fase = 2; })
            .paa(0.35, null, function () {
                mig.sp = null;
                mig.skjul = -1;
                mig.n = Math.max(nFoer, i + 2);
            });
    };

    P.spring = function () { this.koe.spring(); };
    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); };

    /* ----- Steder: svarene flyver hertil, og pilene kan klikkes ------------------------- */
    function E(j) { return CX[j] + 62; }
    function V(j) { return CX[j] + 100; }
    /* "2 e⁻ delvist optaget fra H" -> ["2 e⁻", " delvist optaget fra H"] */
    function delt(t) { var k = t.search(/ delvist /); return [t.slice(0, k), t.slice(k)]; }

    P.sted = function (id) {
        var m = /^(h|o|ox|stiger|pil)(\d)(tal)?$/.exec(id || "");
        if (!m) return null;
        var j = +m[2];
        if (m[1] === "pil") return { x: PIL[j][0] - 4, y: Y0 - 34, b: PIL[j][1] - PIL[j][0] + 8, h: 48, side: "over" };
        if (m[1] === "stiger") { var mx = (PIL[j][0] + PIL[j][1]) / 2; return { x: mx - 46, y: Y0 + 14, b: 92, h: 28 }; }
        if (m[1] === "ox") return { x: V(j) - 28, y: OX_Y - 17, b: 56, h: 34 };
        var y = m[1] === "h" ? L1 : L2;
        if (m[3]) return { x: V(j) - 22, y: y - 14, b: 44, h: 28 };
        var lin = D.SERIE[j].linjer[m[1] === "h" ? 0 : 1];
        var dele = delt(lin), w = bred(lin, PX), w0 = bred(dele[0], PX);
        return { x: E(j) - w - 5, y: y - 15, b: w0 + 10, h: 30 };
    };

    P.hvad = function (pt) {
        for (var j = 0; j < this.pile; j++) if (H.inden(pt, this.sted("pil" + j), 6)) return "pil" + j;
        return null;
    };
    P.klik = function (id) { if (/^pil\d$/.test(id || "")) this.oxider(+id.charAt(3)); };

    /* ----- Tegning ------------------------------------------------------------------------ */
    P.synlig = function (j) { return j < this.n && j !== this.skjul; };

    P.lysListe = function (j) {
        var l = this.lys;
        if (!l || l.slot !== j) return null;
        var M = D.SERIE[j], ud = [];
        if (l.c) ud.push("C2");
        if (l.oh) ud.push("O2", "H4");
        if (l.el) M.bindinger.forEach(function (b) {
            var anden = b[0] === "C2" ? b[1] : (b[1] === "C2" ? b[0] : null);
            if (anden && anden.charAt(0) === l.el && ud.indexOf(anden) < 0) ud.push(anden);
        });
        return ud;
    };

    P.tegn = function (ctx, tid, over) {
        H.papir(ctx, 20, 8, 1160, 384);

        /* Pilene og den naeste plads (R13) */
        for (var j = 0; j < this.pile; j++) {
            var aktiv = over === "pil" + j || (this.sp && this.sp.i === j);
            H.pil(ctx, PIL[j][0], PIL[j][1], Y0, aktiv ? F.TEAL : F.TEKST, "oxidation", null, 1, aktiv ? 3.2 : 2.4);
            var st = this.stiger[j], mx = (PIL[j][0] + PIL[j][1]) / 2;
            if (st === 1) H.spm(ctx, mx, Y0 + 28, 17, 70);
            if (st === 2) H.tekst(ctx, "stiger 2", mx, Y0 + 28, 17, F.TEAL, "center", "700");
        }
        if (this.pile >= this.n && this.n < 3 && !this.sp) {
            var nx = CX[this.n];
            H.plads(ctx, nx - 160, Y0 - 80, 248, 160);
        }

        if (this.en) this.tegnEN(ctx);

        for (j = 0; j < 3; j++) {
            if (!this.synlig(j)) continue;
            tegnMol(ctx, FAST[j], CX[j], { lys: this.lysListe(j), par: this.par[j] });
            this.tegnArk(ctx, j);
        }

        /* Kopien under oxidationen */
        var sp = this.sp;
        if (sp) {
            var A = D.SERIE[sp.i], B = D.SERIE[sp.i + 1], ud = D.UD[sp.i];
            if (sp.fase < 2) tegnMol(ctx, fast(A), sp.x, { ring: sp.fase === 1 ? ud : null, t: tid });
            else tegnMol(ctx, morf(A, B, sp.u), CX[sp.i + 1], { ring: ud, t: tid });
        }
    };

    /* Boksen med elektronegativiteten oeverst til venstre paa arket */
    P.tegnEN = function (ctx) {
        var x = 40, y = 22, b = 214, h = 54;
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.strokeStyle = "#c9c2b0";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(x, y, b, h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "elektronegativitet", x + b / 2, y + 16, 14, F.MAT, "center", "600");
        [["H", "2,1"], ["C", "2,5"], ["O", "3,5"]].forEach(function (e, i) {
            var cx = x + 38 + i * 69;
            H.tekst(ctx, e[0], cx - 11, y + 39, 19, H.ATOM[e[0]], "center", "700");
            H.tekst(ctx, e[1], cx + 15, y + 39, 16, F.TEKST, "center", "600");
        });
    };

    /* Én linje i regnskabet: trin 1 "[?] optaget fra H", 2 hele teksten, 3 + "?" ved tallet, 4 tallet */
    function linje(ctx, t, trin, tal, e, v, y) {
        if (trin < 1) return;
        if (trin === 1) {
            var dele = delt(t), w0 = bred(dele[0], PX), hoejre = e - bred(dele[1], PX) - 9;
            H.spm(ctx, hoejre - (w0 + 6) / 2, y, PX, w0 + 6);
            H.tekst(ctx, dele[1], e, y, PX, F.TEKST, "right", "500");
        } else H.tekst(ctx, t, e, y, PX, F.TEKST, "right", "500");
        if (trin === 3) H.spm(ctx, v, y, PX, 40);
        if (trin >= 4) H.tekst(ctx, H.fortegn(tal), v, y, 20, F.TEKST, "center", "700");
    }

    P.tegnArk = function (ctx, j) {
        var a = this.ark[j], M = D.SERIE[j], e = E(j), v = V(j);
        H.tekst(ctx, D.stor(M.navn), CX[j], NAVN_Y, 22, F.TEKST, "center", "700");
        linje(ctx, M.linjer[0], a.h, M.tal[0], e, v, L1);
        linje(ctx, M.linjer[1], a.o, M.tal[1], e, v, L2);
        if (a.ox >= 1) {
            ctx.save();
            ctx.strokeStyle = F.MAT;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(e - 150, STREG);
            ctx.lineTo(v + 26, STREG);
            ctx.stroke();
            ctx.restore();
            H.tekst(ctx, "oxidationstal", e, OX_Y, 17, F.MAT, "right", "600");
            if (a.ox === 1) H.spm(ctx, v, OX_Y, 22, 52);
            else H.tekst(ctx, H.rom(M.ox), v, OX_Y, 27, F.ROED, "center", "700");
        }
    };

    NK.SimOx = Sim;
}());
