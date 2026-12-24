/* =====================================================================
   sim_kolber.js - fane 3: to kolber (gen 3, 19. dec. 2026)

   Gen 2's idé: kolbe A og kolbe B, hvor én ting er aendret ved B. Kolbe A
   (bogens 2,00 g eddike med 5,10 %, omslaget ved 17,00 mL) titrerer eleven
   selv i den foerste opgave (B.aFoerst; Niels 19. dec. 2026: det var "lidt
   indforstået", at A var titreret), og i de naeste staar den titreret. Eleven goer selv aendringen ved B (haelder vand eller eddike
   i, eller titrerer for laenge), titrerer B med et klik paa hanen og
   sammenligner. En stiplet linje paa burette B viser, hvor A stoppede
   (R21). Tabellen til hoejre har A og B ved siden af hinanden.

   En opgave i js/data.js har B: { m, vand, c, spild, cTror, forbi, tom }:
     tom    kolbe B har kun vand og phenolphthalein, til eddiken haeldes i
     forbi  mL, eleven titrerer forbi omslaget (overtitreringen, vist i en lup)
     cTror  den koncentration, eleven regner med (udfordringen)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;
    var Tg = NK.Tegn;
    var A_PR = { m: 2.00, p: 5.10, vand: 20, c: 0.100 };

    function SimKolber() {
        this.A = new NK.Titrering(NK.Kemi.nyProeve(5.10));
        this.B = new NK.Titrering(NK.Kemi.nyProeve(5.10));
        this.bOpt = {};
        this.film = null;
        this.vis = {};
    }
    var P = SimKolber.prototype;
    P.bordY = 372;

    P.byg = function (lag) {
        this.eTabel = document.createElement("div");
        this.eTabel.className = "om-ark kol-tabel";
        lag.appendChild(this.eTabel);
    };

    P.nulstil = function (nr, tal, o) {
        var b = (o && o.B) || {};
        this.bOpt = b;
        this.film = null;
        this.pyt = 0;
        this.vis = { forbrugB: "", pctB: "", aendret: false };
        this.A.saetProeve({ m: A_PR.m, p: A_PR.p, vand: A_PR.vand, c: A_PR.c });
        this.A.hop(b.aFoerst ? 0 : this.A.vOmslag);
        this.A.fart = 2.5;
        this.B.saetProeve({ m: b.tom ? 0 : (b.m || 2.00), p: 5.10, vand: 20, c: b.c || 0.100, spild: 0 });
        this.B.fart = 2.5;
        this.tegnTabel();
    };

    /* Kolbe B, som den er efter aendringen */
    P.bProeve = function () {
        var b = this.bOpt;
        return { m: b.m || 2.00, p: 5.10, vand: b.vand || 20, c: b.c || 0.100, spild: b.spild || 0 };
    };
    P.goerAendring = function () {
        if (this.film || this.vis.aendret) return;
        var b = this.bOpt;
        this.film = { t: 0, slags: b.vand ? "vand" : "eddike", varighed: 1.6 };
    };
    P.aendringStraks = function () {
        this.film = null;
        this.vis.aendret = true;
        var pr = this.bProeve();
        this.B.saetProeve(pr);
        this.B.fart = 2.5;
        this.pyt = this.bOpt.spild ? 1 : 0;
        this.tegnTabel();
    };
    P.titrerA = function () {
        if (this.A.iGang() || this.film || this.titreretA()) return;
        this.A.koer(this.A.vOmslag, 6);
        if (this.A.auto) this.A.auto.naer = 0.35;
    };
    P.titreretA = function () { return this.A.vUd() >= this.A.vOmslag - 1e-6 && !this.A.iGang(); };
    P.titrerAStraks = function () { this.A.hop(this.A.vOmslag); this.tegnTabel(); };
    P.titrerB = function () {
        if (this.B.iGang() || this.film) return;
        if (!this.vis.aendret) this.aendringStraks();
        this.seIgenFra = this.B.vUd();
        this.B.koer(this.B.vOmslag + (this.bOpt.forbi || 0), 6);
        if (this.B.auto) this.B.auto.naer = this.bOpt.forbi ? 0 : 0.35;
    };
    P.titreretB = function () { return this.B.vUd() >= this.B.vOmslag + (this.bOpt.forbi || 0) - 1e-6 && !this.B.iGang(); };
    P.titrerStraks = function () {
        if (!this.vis.aendret) this.aendringStraks();
        this.B.hop(this.B.vOmslag + (this.bOpt.forbi || 0));
    };
    P.seIgen = function () {
        if (this.B.iGang()) return;
        this.B.hop(0);
        this.titrerB();
    };
    P.saetVis = function (v) {
        var mig = this;
        Object.keys(v).forEach(function (k) { mig.vis[k] = v[k]; });
        this.tegnTabel();
    };
    P.iGang = function () { return this.A.iGang() || this.B.iGang() || !!this.film; };

    /* Masseprocenten, som eleven ville regne den for kolbe B */
    P.pctB = function () {
        var b = this.bOpt;
        return K.procent(this.B.vUd(), b.cTror || this.B.pr.c, b.m || 2.00);
    };

    /* ----- Tabellen --------------------------------------------------------------------------- */
    P.tegnTabel = function () {
        var b = this.bOpt, v = this.vis, A = this.A, B = this.B;
        function celle(tekst, nyt) { return "<td" + (nyt ? ' class="nyt"' : "") + ">" + tekst + "</td>"; }
        function spm(sted) { return '<span class="om-tal spm" data-sted="' + sted + '">?</span>'; }
        var eddB = b.tom && !v.aendret ? "" : NK.tal2(b.m || 2.00) + " g" + (b.spild ? "<small>lidt er spildt</small>" : "");
        var vandB = (v.aendret || !b.vand ? (b.vand || 20) : 20) + " mL";
        var cB = K.c(b.c || 0.100) + " M", klarA = this.titreretA();
        var fB = v.forbrugB === "?" ? spm("forbrugB") : (v.forbrugB === "ok" ? K.mL(B.vUd()) + " mL" : "");
        var pB = v.pctB === "?" ? spm("pctB") : (v.pctB === "ok" ? NK.tal2(this.pctB()) + " %" : "");
        var h = "<table><thead><tr><th></th><th>Kolbe A</th><th>Kolbe B</th></tr></thead><tbody>" +
            "<tr><th>Husholdningseddike</th>" + celle("2,00 g") + celle(eddB, !!b.m || !!b.spild) + "</tr>" +
            "<tr><th>Vand</th>" + celle("20 mL") + celle(vandB, !!b.vand && v.aendret) + "</tr>" +
            "<tr><th>NaOH</th>" + celle(K.c(A.pr.c) + " M") + celle(cB, !!b.c) + "</tr>" +
            "<tr><th>Forbrug</th>" + celle(klarA ? K.mL(A.vUd()) + " mL" : "") + celle(fB, !!b.forbi) + "</tr>" +
            "<tr><th>Masseprocent</th>" + celle(klarA ? NK.tal2(K.procent(A.vUd(), A.pr.c, 2.00)) + " %" : "") + celle(pB) + "</tr>" +
            "</tbody></table>" + this.regning() + (b.cTror && (v.pctB === "?" || v.pctB === "ok") ? '<p class="kol-note">Masseprocenten for B er regnet med ' + K.c(b.cTror) + " M.</p>" : "");
        if (this._h !== h) { this.eTabel.innerHTML = h; this._h = h; }
    };

    /* B.regning: formlen og de to regnestykker under tabellen, naar der
       spoerges om masseprocenten (Niels 19. dec. 2026: "vise formlen og de 2
       beregninger.. så bliver det tydeligt"). B's resultat kommer efter svaret. */
    P.regning = function () {
        var b = this.bOpt, v = this.vis;
        if (!b.regning || (v.pctB !== "?" && v.pctB !== "ok")) return "";
        function br(t, n) { return '<span class="broek"><span>' + t + "</span><span>" + n + "</span></span>"; }
        function ms(t) { return K.gram(t.vUd() / 1000 * t.pr.c * K.M_SYRE, 3) + " g"; }
        var mB = b.m || 2.00;
        return '<div class="kol-regning">' +
            "<p>masseprocent = " + br("<i>m</i>(eddikesyre)", "<i>m</i>(eddike)") + " · 100 %</p>" +
            "<p><b>Kolbe A</b> " + br(ms(this.A), "2,00 g") + " · 100 % = " + NK.tal2(K.procent(this.A.vUd(), this.A.pr.c, 2.00)) + " %</p>" +
            "<p><b>Kolbe B</b> " + br(ms(this.B), NK.tal2(mB) + " g") + " · 100 % = " + (v.pctB === "ok" ? NK.tal2(this.pctB()) + " %" : "<b>?</b>") + "</p></div>";
    };

    /* ----- Scenen ------------------------------------------------------------------------------ */
    P.lay = function () {
        var gA = Tg.opstilling(140, this.bordY, 8, 1, 1.35), gB = Tg.opstilling(410, this.bordY, 8, 1, 1.35);
        return { gA: gA, gB: gB, flaske: { cx: 590, bund: this.bordY, h: 112 }, eddike: { cx: 590, bund: this.bordY, h: 128 } };
    };
    P.sted = function (id) {
        var L = this.lay();
        if (id === "haneA") return { x: L.gA.hane.x - 22, y: L.gA.hane.y - 16, b: 44, h: 32, side: "hoejre" };
        if (id === "haneB") return { x: L.gB.hane.x - 22, y: L.gB.hane.y - 16, b: 44, h: 32, side: "hoejre" };
        if (id === "flaske") return { x: L.flaske.cx - 45, y: L.flaske.bund - L.flaske.h, b: 90, h: L.flaske.h, side: "over" };
        if (id === "eddike") return { x: L.eddike.cx - 30, y: L.eddike.bund - L.eddike.h, b: 60, h: L.eddike.h, side: "over" };
        var e = this.eTabel.querySelector('[data-sted="' + id + '"]');
        if (e && this.motor) return this.motor.domSted(e);
        return null;
    };
    P.hvad = function (pt) {
        var L = this.lay(), g = L.gB;
        if (Math.abs(pt.x - g.hane.x) < 24 && Math.abs(pt.y - g.hane.y) < 18) return "haneB";
        if (Math.abs(pt.x - L.gA.hane.x) < 24 && Math.abs(pt.y - L.gA.hane.y) < 18) return "haneA";
        if (this.bOpt.vand && pt.x > L.flaske.cx - 45 && pt.x < L.flaske.cx + 45 && pt.y > L.flaske.bund - L.flaske.h && pt.y < L.flaske.bund) return "flaske";
        if (!this.bOpt.vand && (this.bOpt.tom || this.bOpt.spild) && pt.x > L.eddike.cx - 30 && pt.x < L.eddike.cx + 30 && pt.y > L.eddike.bund - L.eddike.h && pt.y < L.eddike.bund) return "eddike";
        if (pt.x > g.kolbe.x && pt.x < g.kolbe.x + 150 * g.k && pt.y > g.kolbe.y && pt.y < this.bordY) return "kolbeB";
        return null;
    };
    P.klik = function (id) {
        if (id === "haneA") this.titrerA();
        else if (id === "haneB") this.titrerB();
        else if (id === "flaske" || id === "eddike") this.goerAendring();
    };
    P.friStart = function () { };

    P.opdater = function (dt) {
        var foer = this.titreretA();
        this.A.opdater(dt);
        if (!foer && this.titreretA()) this.tegnTabel();
        this.B.opdater(dt);
        var f = this.film;
        if (f) {
            f.t += dt;
            var u = NK.klamp((f.t - 0.45) / (f.varighed - 0.75), 0, 1), pr = this.bProeve();
            if (f.slags === "vand") this.B.pr.vand = NK.lerp(20, pr.vand, u);
            else {
                this.B.pr.m = NK.lerp(0, pr.m, u);
                this.B.pr.spild = pr.spild ? NK.lerp(0, pr.spild, u) : 0;
                this.pyt = pr.spild ? u : 0;
            }
            if (f.t >= f.varighed) this.aendringStraks();
        }
    };

    /* Haeldningen: flasken flyver hen over kolbe B, vipper og haelder */
    P.haeldPos = function (hvil, mund) {
        var f = this.film;
        if (!f) return { x: hvil.cx, y: hvil.bund, v: 0, straale: false };
        var ud = NK.blod(NK.klamp(f.t / 0.45, 0, 1)), hjem = NK.blod(NK.klamp((f.t - (f.varighed - 0.35)) / 0.35, 0, 1));
        var u = ud * (1 - hjem);
        return { x: NK.lerp(hvil.cx, mund.x, u), y: NK.lerp(hvil.bund, mund.y, u), v: u, straale: f.t > 0.45 && f.t < f.varighed - 0.35 };
    };

    P.tegn = function (ctx, tid, over) {
        var L = this.lay(), b = this.bOpt, v = this.vis, mig = this;
        this.A.tegn(ctx, L.gA, { haneLys: over === "haneA" });
        NK.Tegn.skilt(ctx, L.gA.cx, this.bordY + 14, "Kolbe A", { px: 15 });
        /* Pytten ved kolbe B, naar eddike er spildt */
        if (this.pyt > 0) {
            ctx.save();
            ctx.fillStyle = "rgba(225, 236, 244, " + (0.35 * this.pyt) + ")";
            ctx.beginPath();
            ctx.ellipse(L.gB.cx + 62, this.bordY - 2, 26 * this.pyt + 4, 5 * this.pyt + 1, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        this.B.tegn(ctx, L.gB, { haneLys: over === "haneB", maerke: this.titreretA() ? this.A.vUd() : undefined, etiket: "NaOH " + K.c(this.B.pr.c) + " M" });
        /* Overtitreringen er 0,50 mL (Niels 20. dec. 2026: 1,50 var "lidt voldsomt"), saa en lup
           viser, at menisken i B staar under stregen, hvor A stoppede */
        if (b.forbi && this.titreretB()) {
            var lu = { cx: 594, cy: 168, R: 108 };
            Tg.zoomKegle(ctx, L.gB.cx, Tg.niveauY(L.gB, this.B.vUd()), lu.cx, lu.cy, lu.R);
            NK.Graf.menisk(ctx, lu, this.B.vUd(), { px: 18, maerke: this.A.vUd() });
            /* Navnet paa den stiplede linje staar uden for luppen, saa det ikke daekker tallene */
            var dy = (this.A.vUd() - this.B.vUd()) * 2 * lu.R / 1.8;
            NK.tekst(ctx, "Kolbe A", lu.cx + Math.sqrt(lu.R * lu.R - dy * dy) + 8, lu.cy + dy, { font: Tg.font("700", 15), justering: "left", linje: "middle", farve: "#f2c53d", kant: true });
            NK.tekst(ctx, "Luppen: burette B", lu.cx, lu.cy - lu.R - 16, { font: Tg.font("700", 15), justering: "center", linje: "middle", farve: "#e3e8ee", kant: true });
        }
        var bTekst = "Kolbe B" + (v.aendret && b.skilt ? " · " + b.skilt : (b.skiltFoer ? " · " + b.skiltFoer : ""));
        NK.Tegn.skilt(ctx, L.gB.cx, this.bordY + 14, bTekst, { px: 15, kant: v.aendret && b.skilt ? "#f2c53d" : null });

        /* Flasken, der skal haeldes af */
        var hals = { x: L.gB.cx + 4, y: L.gB.kolbe.y - 8 };
        if (b.vand) {
            var p = this.haeldPos(L.flaske, { x: hals.x + 68, y: hals.y + 40 });
            if (!v.aendret || this.film) {
                var tud = NK.Tegn.sproejteflaske(ctx, p.x, p.y, L.flaske.h, -0.55 * p.v, { lys: over === "flaske" });
                if (p.straale) {
                    ctx.save();
                    ctx.strokeStyle = "rgba(214, 234, 248, 0.75)";
                    ctx.lineWidth = 2.4;
                    ctx.beginPath();
                    ctx.moveTo(tud.x, tud.y);
                    ctx.quadraticCurveTo(tud.x - 6, tud.y + 20, L.gB.cx + 2, Tg.kolbeOverflade(L.gB, this.B.mL()));
                    ctx.stroke();
                    ctx.restore();
                }
            } else NK.Tegn.sproejteflaske(ctx, L.flaske.cx, L.flaske.bund, L.flaske.h, 0, {});
        } else if (b.tom || b.spild) {
            /* Flaskens munding lander ved kolbens hals til hoejre for buretten,
               og flasken selv ligger skraat op til hoejre (ikke hen over buretten) */
            var VINKEL = -1.9, hE = L.eddike.h, lang = hE * 0.9;
            var mundM = { x: hals.x + 18, y: hals.y - 4 };
            var q = this.haeldPos(L.eddike, { x: mundM.x - lang * Math.sin(VINKEL), y: mundM.y + lang * Math.cos(VINKEL) });
            var th = VINKEL * q.v, mund = { x: q.x + lang * Math.sin(th), y: q.y - lang * Math.cos(th) };
            if (q.straale) {
                ctx.save();
                ctx.strokeStyle = "rgba(243, 239, 216, 0.85)";
                ctx.lineWidth = 3;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(mund.x, mund.y);
                ctx.quadraticCurveTo(mund.x - 3, mund.y + 30, L.gB.cx + 12, Tg.kolbeOverflade(L.gB, this.B.mL()));
                ctx.stroke();
                if (b.spild) {
                    ctx.strokeStyle = "rgba(243, 239, 216, 0.6)";
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.moveTo(mund.x + 2, mund.y);
                    ctx.quadraticCurveTo(L.gB.cx + 58, hals.y + 40, L.gB.cx + 62, this.bordY - 4);
                    ctx.stroke();
                }
                ctx.restore();
            }
            ctx.save();
            ctx.translate(q.x, q.y);
            ctx.rotate(th);
            ctx.translate(-q.x, -q.y);
            if (!v.aendret || this.film) Tg.eddike(ctx, q.x, q.y, hE, [{ t: "Eddike", px: 14 }, { t: NK.tal2(b.m || 2.00) + " g", px: 14 }], { lys: over === "eddike" ? 1 : 0, skygge: q.v < 0.05, aaben: q.v > 0.05 });
            ctx.restore();
        }
        void mig;
    };

    NK.SimKolber = SimKolber;
}());
