/* =====================================================================
   byg.js - byggepladen paa fane 2 og 3 (runde T33, 8. dec. 2026)

   Brugerens idé fra 12. nov. 2026: "Eleven sætter en gruppe (–H, –OH
   eller –COOH) på en kulstofkæde og gør kæden længere." Pladen er et lyst
   ark med molekylet (js/formel.js), navnet under det, knapperne − og +
   og en hylde med grupperne. Alle molekyler tegnes i samme skala, saa
   atomerne ikke skifter stoerrelse, naar kaeden vokser.

   Pladen viser kun det, eleven kan bruge nu (R13): st.vis = { kontrol,
   brikker: [...], stil, navn: 0 (vaek) | 1 ("?") | 2 (navnet),
   flytOH (OH-gruppen paa molekylet kan gribes og flyttes, Niels 8. dec.) }.
   Under en carboxylsyre staar "heraf 1 i COOH-gruppen" (Niels 8. dec.).
   Pladen tegner og siger, hvad musen er over; fanen bestemmer, hvad et
   klik eller et traek goer.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F, Fo = NK.Formel, D = NK.Data;

    /* Den stoerste kasse, et molekyle kan faa i stilen (i enheder) */
    var MAKS = {};
    function maksKasse(stil) {
        if (MAKS[stil]) return MAKS[stil];
        var b = 0, h = 0;
        D.alle().concat([D.stof("glycerol", 3)]).forEach(function (s) {
            var k = Fo.kasse(Fo.graf(s, stil));
            b = Math.max(b, k.x1 - k.x0);
            h = Math.max(h, k.y1 - k.y0);
        });
        MAKS[stil] = { b: b, h: h };
        return MAKS[stil];
    }

    function Byg(R, valg) {
        valg = valg || {};
        this.R = R;
        this.stof = null;
        this.gammel = null;
        this.t = 1;
        this.stil = "alle";
        var pad = 14, kontrolH = 44, hyldeH = valg.hyldeH || 68, navnH = valg.navnH || 40;
        var fh = R.h - pad - navnH - kontrolH - hyldeH - 22;
        this.r = {
            formel: { x: R.x + pad, y: R.y + pad, b: R.b - 2 * pad, h: fh },
            navn: { x: R.x + pad, y: R.y + pad + fh, b: R.b - 2 * pad, h: navnH },
            stilAlle: { x: R.x + R.b - 222, y: R.y + 10, b: 108, h: 30 },
            stilZig: { x: R.x + R.b - 110, y: R.y + 10, b: 96, h: 30 }
        };
        var ky = R.y + pad + fh + navnH + 6;
        this.r.minus = { x: R.x + R.b / 2 - 160, y: ky, b: 44, h: kontrolH - 6 };
        this.r.plus = { x: R.x + R.b / 2 + 116, y: ky, b: 44, h: kontrolH - 6 };
        this.r.kaede = { x: R.x + R.b / 2, y: ky + (kontrolH - 6) / 2 };
        var hy = ky + kontrolH + 6;
        this.r.hylde = { x: R.x + pad, y: hy, b: R.b - 2 * pad, h: hyldeH };
        this.grupper = valg.grupper || ["H", "OH", "COOH"];
        var gap = 10, n = this.grupper.length, tb = Math.min(170, (this.r.hylde.b - 16 - (n - 1) * gap) / n), th = hyldeH - 12;
        var tx0 = R.x + R.b / 2 - (n * tb + (n - 1) * gap) / 2, mig = this;
        this.r.brik = {};
        this.grupper.forEach(function (g, i) { mig.r.brik[g] = { x: tx0 + i * (tb + gap), y: hy + 6, b: tb, h: th }; });
        this.numre = false;
        this.skala = {};
        var f = this.r.formel, ekstra = valg.numre ? 1.3 : 0;
        ["alle", "zigzag"].forEach(function (st) {
            var m = maksKasse(st);
            mig.skala[st] = Math.min((f.b - 16) / m.b, (f.h - 12) / (m.h + ekstra), valg.maksSkala || 46);
        });
    }
    var P = Byg.prototype;

    P.saet = function (stof, film) {
        if (this.stof && stof.id === this.stof.id && stof.g === this.stof.g) return;
        this.gammel = film && this.stof ? this.stof : null;
        this.stof = stof;
        this.t = this.gammel ? 0 : 1;
    };
    P.opdater = function (dt) {
        if (this.t < 1) { this.t = Math.min(1, this.t + dt / 0.3); if (this.t >= 1) this.gammel = null; }
    };
    P.iGang = function () { return this.t < 1; };

    /* ----- Tegning --------------------------------------------------------------------- */
    P.tegn = function (ctx, st) {
        st = st || {};
        var r = this.r, R = this.R, vis = st.vis || {}, stof = this.stof;
        this.vis = vis;
        H.papir(ctx, R.x, R.y, R.b, R.h);
        if (!stof) return;
        if (vis.stil) this.tegnStil(ctx, st.over);
        var valg = { stil: this.stil, maksSkala: this.skala[this.stil], numre: !!vis.numre, spoegelse: !!st.loeftet };
        if (this.gammel && this.t < 1) {
            valg.alfa = 1 - this.t;
            Fo.tegn(ctx, this.gammel, r.formel, valg);
        }
        valg.alfa = this.t;
        this.ud = Fo.tegn(ctx, stof, r.formel, valg);
        /* OH-gruppen, der kan gribes, lyser svagt gult, naar musen er over den */
        if (vis.flytOH && st.over === "gruppe-OH" && !st.loeftet && this.ud.gruppe) {
            var q = this.gruppeR();
            ctx.save();
            H.rundt(ctx, q.x, q.y, q.b, q.h, 10);
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(214, 160, 20, 0.9)";
            ctx.stroke();
            ctx.restore();
        }
        this.tegnNavn(ctx, vis.navn === undefined ? 2 : vis.navn);
        this.tegnKontrol(ctx, vis, st.over);
        if (vis.brikker && vis.brikker.length) this.tegnHylde(ctx, vis.brikker, st);
        if (st.om === "formel") H.omRing(ctx, this.formelRamme(), 10);
        if (st.om === "navn") H.omRing(ctx, { x: r.navn.x + r.navn.b / 2 - 130, y: r.navn.y + 2, b: 260, h: r.navn.h - 4 }, 4);
    };

    /* Kassen om formlen, som den staar nu */
    P.formelRamme = function () {
        var k = this.ud ? Fo.ramme(this.ud) : null;
        return k || this.r.formel;
    };

    P.navnR = function () {
        var n = this.r.navn;
        return { x: n.x + n.b / 2 - 110, y: n.y + n.h / 2 - 17, b: 220, h: 34 };
    };

    P.tegnNavn = function (ctx, tilst) {
        var R = this.r.navn, stof = this.stof, cy = R.y + R.h / 2;
        if (!tilst) return;
        if (tilst === 1) { var q = this.navnR(); H.spm(ctx, q.x, q.y, q.b, q.h, 22); return; }
        var navn = stof.navn, kl = stof.klasse;
        var px = H.passer(ctx, navn + "    " + kl, R.b - 20, "600", 26, 14);
        var bN = H.bredde(ctx, navn, px, "600"), bK = H.bredde(ctx, kl, px * 0.66, "500");
        var x0 = R.x + R.b / 2 - (bN + 14 + bK) / 2;
        H.tekst(ctx, navn, x0, cy, px, F.TEKST, "left", "600");
        H.tekst(ctx, kl, x0 + bN + 14, cy + 2, px * 0.66, stof.g === "H" || !stof.organisk ? F.GRAA : F.GROEN, "left", "500");
    };

    P.kaedeTekst = function () {
        var s = this.stof;
        if (s.g === "glycerol") return "3 carbonatomer i alt";
        return s.C === 0 ? "Intet carbonatom" : (s.C === 1 ? "1 carbonatom i alt" : s.C + " carbonatomer i alt");
    };
    /* Linjen under: C i COOH-gruppen er et af carbonatomerne */
    P.kaedeTekst2 = function () {
        var s = this.stof;
        if (s.g !== "COOH" || !s.C) return "";
        return s.C === 1 ? "Det sidder i COOH-gruppen" : "heraf 1 i COOH-gruppen";
    };
    /* OH-gruppen paa molekylet i px (med lidt luft), eller null */
    P.gruppeR = function () {
        var g = this.ud && this.ud.gruppe;
        if (!g || !this.stof || this.stof.g !== "OH") return null;
        var l = 8;
        return { x: g.x - l, y: g.y - l, b: g.b + 2 * l, h: g.h + 2 * l };
    };

    P.tegnKontrol = function (ctx, vis, over) {
        var r = this.r, s = this.stof;
        if (vis.kontrol) {
            var lav = s.n <= 0 || s.g === "glycerol", hoej = s.n >= D.maksN(s.g) || s.g === "glycerol";
            H.knap(ctx, r.minus, "−", { slukket: lav, over: over === "minus" && !lav, px: 26 });
            H.knap(ctx, r.plus, "+", { slukket: hoej, over: over === "plus" && !hoej, px: 26 });
        }
        if (vis.kaede !== false) {
            var t2 = this.kaedeTekst2();
            H.tekst(ctx, this.kaedeTekst(), r.kaede.x, r.kaede.y - (t2 ? 9 : 0), 18, F.TEKST, "center", "500");
            if (t2) H.tekst(ctx, t2, r.kaede.x, r.kaede.y + 12, 16, F.TEKST, "center", "400");
        }
    };

    P.tegnHylde = function (ctx, vis, st) {
        var r = this.r, mig = this;
        ctx.save();
        H.rundt(ctx, r.hylde.x, r.hylde.y, r.hylde.b, r.hylde.h, 10);
        ctx.fillStyle = "#efe9dc";
        ctx.fill();
        ctx.restore();
        this.grupper.forEach(function (g) {
            if (vis.indexOf(g) < 0) return;
            var t = mig.stof.g === g ? "paa" : "";
            if (st.greb && st.greb.g === g) t = "tom";
            else if (st.over === "brik-" + g && t !== "paa") t = "over";
            H.brik(ctx, g, r.brik[g], t);
        });
    };

    P.tegnStil = function (ctx) {
        var mig = this;
        [["alle", this.r.stilAlle, "Alle atomer"], ["zigzag", this.r.stilZig, "Zigzag"]].forEach(function (d) {
            H.knap(ctx, d[1], d[2], { lys: true, valgt: mig.stil === d[0], px: 14, v: "600", radius: 8 });
        });
    };

    /* Brikken, der holdes, foelger musen */
    P.tegnGreb = function (ctx, g, x, y) {
        var b = this.r.brik[g] || this.r.brik[this.grupper[0]];
        H.brik(ctx, g, { x: x - b.b / 2, y: y - b.h / 2, b: b.b, h: b.h }, "holdt");
    };

    /* ----- Musen ----------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var r = this.r, vis = this.vis || {};
        if (vis.stil && H.inde(pt, r.stilAlle)) return "stil-alle";
        if (vis.stil && H.inde(pt, r.stilZig)) return "stil-zigzag";
        if (vis.kontrol && H.inde(pt, r.minus, 3)) return "minus";
        if (vis.kontrol && H.inde(pt, r.plus, 3)) return "plus";
        var b = vis.brikker || [];
        for (var i = 0; i < this.grupper.length; i++) {
            var g = this.grupper[i];
            if (b.indexOf(g) >= 0 && H.inde(pt, r.brik[g])) return "brik-" + g;
        }
        var q = vis.flytOH ? this.gruppeR() : null;
        if (q && H.inde(pt, q)) return "gruppe-OH";
        if (H.inde(pt, r.formel)) return "formel";
        return null;
    };

    /* Det carbonatom i kaeden, der er naermest punktet (til OH-gruppen), eller −1 */
    P.carbonVed = function (pt) {
        if (!this.ud || !this.ud.kaedePx) return -1;
        var bedst = -1, bd = Infinity, s = this.ud.p.s;
        this.ud.kaedePx.forEach(function (q, i) {
            var d = Math.hypot(q.x - pt.x, q.y - pt.y);
            if (d < bd) { bd = d; bedst = i; }
        });
        return bd < s * 1.6 ? bedst : -1;
    };
    P.carbonPx = function (i) { return this.ud && this.ud.kaedePx ? this.ud.kaedePx[i] : null; };
    P.slipOmraade = function (pt) { return H.inde(pt, this.r.formel, 10); };

    NK.Byg = Byg;
}());
