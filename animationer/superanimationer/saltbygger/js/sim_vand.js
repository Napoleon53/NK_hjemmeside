/* =====================================================================
   sim_vand.js - fane 2 (Opløs i vand): krukken, bægerglasset og luppen

   Runde T44 (4. dec. 2026). Makro til venstre: krukken med saltet, spatlen,
   bægerglasset med vand og glasstaven. Mikro til hoejre: luppen med kegle
   fra bunden af glasset (R22), hvor ionerne sidder i krystallen og gaar
   fra hinanden én formelenhed ad gangen, naar eleven roerer rundt.
   Sammensatte ioner er én kugle med formlen inde i og holder sammen.

   Faserne: tom -> spatel (saltet kommer i) -> krystal -> roer -> oploest,
   og paa den sidste opgave oploest -> fordamp -> inddampet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, I = NK.Ioner, F = H.F;
    var LUP = { x: 880, y: 196, r: 168 };
    var S = 21;                                     /* pixels pr. radius-enhed i luppen */
    var KRUKKE = { x: 40, y: 168, b: 158, h: 204 };
    var BAEGER = { x: 300, y: 96, b: 217, h: 278 };          /* paa bordet */
    var BAEGER_P = { x: 318, y: 22, b: 206, h: 264 };         /* paa varmepladen */
    var PLADE = { x: 296, y: 283, b: 260, h: 89.5 };
    /* Glassets inderside (broekdele af bægerglasset, maalt paa alfa) */
    var G = { v: 0.1125, h: 0.8875, bund: 0.907 };

    function SimVand() {
        this.bordY = 372;
        this.nulstil(0, null, null);
    }
    var P = SimVand.prototype;

    P.nulstil = function (nr, tal, o) {
        o = o || {};
        this.o = o;
        this.fri = false;
        this.plade = !!o.plade;
        this.etiketBaeger = o.plade ? { formel: null } : null;
        this.saetSalt(o.salt || ["Na", "Cl"]);
        this.fase = "tom";
        this.t = 0;
        this.krukkeVis = !o.plade;
        this.vand = 1;
        this.lupVis = false;
        this.lupLys = false;
        if (o.oploest) this.springOploest();
    };
    P.friStart = function () {
        this.nulstil(0, null, { salt: ["Na", "Cl"] });
        this.fri = true;
        this.krukkeVis = false;
    };

    P.saetSalt = function (s) {
        this.salt = I.salt(s[0], s[1]);
        this.gitter = NK.lavGitter(this.salt);
        var mig = this, rnd = H.froe(7 + s[0].length * 13 + s[1].length * 31);
        var bundY = LUP.y + LUP.r - 22;
        this.ioner = this.gitter.punkter.map(function (p) {
            var ion = p.side === "kat" ? mig.salt.kat : mig.salt.an;
            return { ion: ion, side: p.side, r: p.r * S, kx: LUP.x + p.x * S, ky: bundY - p.y * S, x: 0, y: 0, fx: 0, fy: 0, fri: 0, enhed: -1, fase: rnd() * 6.28 };
        });
        this.ioner.forEach(function (a) { a.x = a.kx; a.y = a.ky; });
        this.enheder();
        this.pladser(rnd);
        this.loesnet = 0;
    };

    /* Formelenhederne: oeverste lag foerst, hver med p positive og n negative ioner,
       der sidder taet paa hinanden */
    P.enheder = function () {
        var p = this.salt.p, n = this.salt.n, rest = this.ioner.slice(), nr = 0;
        rest.sort(function (a, b) { return a.ky - b.ky || a.kx - b.kx; });
        while (rest.length) {
            var foer = rest.shift(), grp = [foer], brug = { kat: foer.side === "kat" ? 1 : 0, an: foer.side === "an" ? 1 : 0 };
            var mangler = { kat: p - brug.kat, an: n - brug.an };
            rest.sort(function (a, b) { return Math.hypot(a.kx - foer.kx, a.ky - foer.ky) - Math.hypot(b.kx - foer.kx, b.ky - foer.ky); });
            for (var i = 0; i < rest.length && (mangler.kat > 0 || mangler.an > 0);) {
                if (mangler[rest[i].side] > 0) { mangler[rest[i].side]--; grp.push(rest.splice(i, 1)[0]); } else i++;
            }
            grp.forEach(function (a) { a.enhed = nr; });
            nr++;
            rest.sort(function (a, b) { return a.ky - b.ky || a.kx - b.kx; });
        }
        this.antalEnheder = nr;
    };

    /* Frie pladser i luppen, saa ionerne ikke overlapper */
    P.pladser = function (rnd) {
        var ok = [], mig = this;
        this.ioner.forEach(function (a) {
            var bedst = null, bedstD = -Infinity;
            for (var f = 0; f < 240; f++) {
                var v = rnd() * 6.283, d = Math.sqrt(rnd()) * (LUP.r - a.r - 12);
                var x = LUP.x + Math.cos(v) * d, y = LUP.y + Math.sin(v) * d * 0.92;
                var mind = 1e9;
                ok.forEach(function (b) { mind = Math.min(mind, Math.hypot(b.x - x, b.y - y) - b.r - a.r); });
                if (mind > bedstD) { bedstD = mind; bedst = { x: x, y: y, r: a.r }; }
                if (mind > 10) break;
            }
            ok.push(bedst);
            a.fx = bedst.x; a.fy = bedst.y;
        });
        void mig;
    };

    P.iGang = function () { return this.fase === "spatel" || this.fase === "roer" || this.fase === "fordamp"; };
    P.harSalt = function () { return this.fase !== "tom" && this.fase !== "spatel"; };
    P.oploest = function () { return this.fase === "oploest"; };
    P.inddampet = function () { return this.fase === "inddampet"; };

    /* ----- Handlingerne ----------------------------------------------------------------- */
    P.tilsaet = function () {
        if (this.fase !== "tom") return;
        this.fase = "spatel";
        this.t = 0;
    };
    P.roer = function () {
        if (this.fase !== "krystal") return;
        this.fase = "roer";
        this.t = 0;
    };
    P.fordamp = function () {
        if (this.fase !== "oploest") return;
        this.fase = "fordamp";
        this.t = 0;
    };
    P.klik = function (id) {
        if (this.fri) {
            var m = /^krukke-(\d)$/.exec(id);
            if (m) { var s = FRI[+m[1]]; this.saetSalt(s); this.fase = "tom"; this.lupVis = false; this.tilsaet(); return; }
        }
        if (id === "krukke") this.tilsaet();
        if (id === "baeger") this.roer();
        if (id === "plade") this.fordamp();
    };

    /* Vis svaret / spring frem */
    P.springTilsaet = function () { this.fase = "krystal"; this.lupVis = true; this.t = 0; };
    P.springOploest = function () {
        this.fase = "oploest"; this.lupVis = true; this.loesnet = this.antalEnheder;
        this.ioner.forEach(function (a) { a.fri = 1; a.x = a.fx; a.y = a.fy; });
    };
    P.springInddamp = function () {
        this.fase = "inddampet"; this.vand = 0;
        this.ioner.forEach(function (a) { a.fri = 0; a.x = a.kx; a.y = a.ky; });
    };

    P.opdater = function (dt) {
        var mig = this, tid = (this._tid = (this._tid || 0) + dt);
        this.t += dt;
        if (this.fase === "spatel" && this.t >= 1.7) { this.fase = "krystal"; this.lupVis = true; this.t = 0; }
        if (this.fase === "roer") {
            /* Én formelenhed slipper krystallen hvert 0,45 s; ionerne glider ud i vandet */
            this.loesnet = Math.min(this.antalEnheder, Math.floor(this.t / 0.45) + 1);
            var faerdig = this.loesnet >= this.antalEnheder;
            this.ioner.forEach(function (a) {
                if (a.enhed < mig.loesnet) a.fri = Math.min(1, a.fri + dt / 1.3);
                if (a.fri < 1) faerdig = false;
            });
            if (faerdig && this.t > 1) { this.fase = "oploest"; this.t = 0; }
        }
        if (this.fase === "fordamp") {
            this.vand = Math.max(0, 1 - this.t / 3);
            var alle = true;
            this.ioner.forEach(function (a) {
                var start = 0.4 + (mig.antalEnheder - 1 - a.enhed) * 0.12;
                if (mig.t > start) a.fri = Math.max(0, a.fri - dt / 1.2);
                if (a.fri > 0) alle = false;
            });
            if (alle && this.t > 3) { this.fase = "inddampet"; this.t = 0; }
        }
        /* Ionernes plads: krystallen (fri = 0) eller en fri plads, der vugger roligt (fri = 1) */
        this.ioner.forEach(function (a) {
            var u = H.ease(a.fri);
            var vx = Math.sin(tid * 0.55 + a.fase) * 6 * u, vy = Math.cos(tid * 0.47 + a.fase * 1.3) * 5 * u;
            a.x = a.kx + (a.fx - a.kx) * u + vx;
            a.y = a.ky + (a.fy - a.ky) * u + vy;
        });
    };

    /* ----- Hvad er under musen, og hvor staar tingene ---------------------------------- */
    var FRI = [["Na", "Cl"], ["Ca", "Cl"], ["Na", "SO4"], ["Cu", "NO3"]];
    function friKrukke(i) { return { x: 6 + i * 72, y: 276, b: 70, h: 96 }; }
    function inde(pt, r) { return pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h; }
    P.baeger = function () { return this.plade ? BAEGER_P : BAEGER; };
    P.hvad = function (pt) {
        if (this.fri) for (var i = 0; i < FRI.length; i++) if (inde(pt, friKrukke(i))) return "krukke-" + i;
        if (this.krukkeVis && inde(pt, KRUKKE)) return "krukke";
        if (this.plade && inde(pt, PLADE)) return "plade";
        if (inde(pt, this.baeger())) return "baeger";
        return null;
    };
    P.sted = function (id) {
        var B = this.baeger();
        if (id === "krukke") return { x: KRUKKE.x + 8, y: KRUKKE.y, b: KRUKKE.b - 16, h: KRUKKE.h, side: "over" };
        if (id === "baeger") return { x: B.x + 14, y: B.y + 8, b: B.b - 28, h: B.h - 10, side: "over" };
        if (id === "plade") return { x: PLADE.x, y: PLADE.y, b: PLADE.b, h: PLADE.h, side: "hoejre" };
        if (id === "lup") return { x: LUP.x - LUP.r, y: LUP.y - LUP.r, b: 2 * LUP.r, h: 2 * LUP.r };
        if (id === "etiket") return { x: B.x + B.b / 2 - 70, y: B.y + B.h * 0.3, b: 140, h: 40 };
        return null;
    };

    /* ----- Tegningen --------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var B = this.baeger();
        if (this.plade) this.tegnPlade(ctx, over);
        if (this.fri) this.tegnFriKrukker(ctx, over);
        if (this.krukkeVis) {
            H.krukke(ctx, KRUKKE, 0.62, this.salt.farve, { formel: this.salt.formel, navn: this.salt.navn });
            if (over === "krukke") this.ramme(ctx, KRUKKE);
        }
        if (this.lupVis) this.tegnKegle(ctx, B);
        this.tegnBaeger(ctx, B, over);
        if (this.fase === "spatel") this.tegnSpatel(ctx, B);
        if (this.lupVis) this.tegnLup(ctx);
    };

    P.ramme = function (ctx, r) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.6)";
        ctx.lineWidth = 3;
        H.rundt(ctx, r.x + 4, r.y - 4, r.b - 8, r.h + 6, 12);
        ctx.stroke();
        ctx.restore();
    };

    P.inderside = function (B) {
        return { x0: B.x + B.b * G.v, x1: B.x + B.b * G.h, bund: B.y + B.h * G.bund, top: B.y + B.h * 0.12 };
    };

    P.tegnBaeger = function (ctx, B, over) {
        if (!this.plade) H.skygge(ctx, B.x + B.b * 0.5, B.y + B.h * 0.99, B.b * 0.86);
        var g = this.inderside(B), lvl = g.bund - (g.bund - g.top) * 0.72 * this.vand;
        /* Vandet (bag glasset) */
        var oploest = this.fase === "oploest" || this.fase === "roer" ? (this.loesnet / this.antalEnheder) : (this.fase === "fordamp" ? this.vand : 0);
        var farve = this.salt.farve;
        /* Når vandet er fordampet, er der intet vand tilbage (Niels 5. dec. 2026) */
        if (this.vand > 0.005) {
            ctx.save();
            var gr = ctx.createLinearGradient(0, lvl, 0, g.bund);
            gr.addColorStop(0, "rgba(140, 190, 235, 0.30)");
            gr.addColorStop(1, "rgba(90, 150, 215, 0.42)");
            ctx.fillStyle = gr;
            ctx.fillRect(g.x0 + 2, lvl, g.x1 - g.x0 - 4, g.bund - lvl);
            if (farve && oploest > 0) {
                ctx.globalAlpha = 0.45 * oploest;
                ctx.fillStyle = farve;
                ctx.fillRect(g.x0 + 2, lvl, g.x1 - g.x0 - 4, g.bund - lvl);
                ctx.globalAlpha = 1;
            }
            /* Overfladen er en flad ellipse, og vandet naar ned i bundens runding */
            var mx = (g.x0 + g.x1) / 2, rx = (g.x1 - g.x0) / 2 - 2;
            ctx.fillStyle = gr;
            ctx.beginPath();
            ctx.ellipse(mx, g.bund, rx, 6, 0, 0, Math.PI);
            ctx.fill();
            ctx.fillStyle = "rgba(205, 230, 248, 0.22)";
            ctx.strokeStyle = "rgba(215, 236, 255, 0.5)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(mx, lvl, rx, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        /* Saltet paa bunden: hele bunken, mindre og mindre, mens det gaar i opløsning */
        var rest = 0;
        if (this.fase === "krystal") rest = 1;
        if (this.fase === "roer") rest = 1 - this.loesnet / this.antalEnheder * 0.92 - Math.min(0.08, this.t * 0.02);
        if (this.fase === "inddampet" || this.fase === "fordamp") rest = this.fase === "inddampet" ? 0.55 : Math.max(0, (this.t - 1.2) / 2.2) * 0.55;
        if (rest > 0.02) {
            var bu = H.bunke(farve), bb = (g.x1 - g.x0) * (0.42 + 0.3 * rest), bh = bb * 0.317 * (0.5 + 0.5 * rest);
            if (bu) ctx.drawImage(bu, (g.x0 + g.x1) / 2 - bb / 2, g.bund - bh + 2, bb, bh);
            else { ctx.fillStyle = farve || "#eef0f2"; ctx.fillRect((g.x0 + g.x1) / 2 - bb / 2, g.bund - bh, bb, bh); }
        }
        /* Glasstaven, mens der roeres */
        if (this.fase === "roer") {
            var st = H.bil("glasstav"), v = Math.sin(this.t * 5) * 0.22, cx = (g.x0 + g.x1) / 2 + Math.sin(this.t * 5) * 34;
            ctx.save();
            ctx.translate(cx, g.bund - 26);
            ctx.rotate(0.28 + v);
            if (H.klar(st)) { ctx.rotate(-Math.PI / 2); ctx.drawImage(st, -8, -9.5, 290, 19); }
            else { ctx.strokeStyle = "rgba(220, 240, 255, 0.8)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -300); ctx.stroke(); }
            ctx.restore();
        }
        var im = H.bil("baegerglas");
        if (H.klar(im)) ctx.drawImage(im, B.x, B.y, B.b, B.h);
        else {
            ctx.strokeStyle = "rgba(220, 235, 245, 0.8)";
            ctx.lineWidth = 3;
            H.rundt(ctx, g.x0, B.y + 6, g.x1 - g.x0, g.bund - B.y - 6, 8);
            ctx.stroke();
        }
        if (over === "baeger") this.ramme(ctx, { x: B.x + 10, y: B.y + 6, b: B.b - 20, h: B.h - 8 });
        /* Etiketten paa glasset (sidste opgave: saltet er ukendt) */
        if (this.etiketBaeger) {
            var e = this.sted("etiket");
            ctx.save();
            ctx.fillStyle = "#f7f6f1";
            H.rundt(ctx, e.x - 6, e.y - 6, e.b + 12, e.h + 12, 5);
            ctx.fill();
            ctx.strokeStyle = "#cfc9b9";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
            if (this.etiketBaeger.formel) H.formel(ctx, this.etiketBaeger.formel, e.x + e.b / 2, e.y + e.h / 2 + 1, 26, F.TEKST, "center", "700");
            else H.spm(ctx, e.x + 6, e.y + 2, e.b - 12, e.h - 4, 22);
        }
    };

    P.tegnSpatel = function (ctx, B) {
        /* Spatlen loefter en portion fra krukken over i glasset og vipper (1,7 s) */
        var im = H.bil("spatel"), u = H.ease(Math.min(1, this.t / 1.1)), vip = H.ease(Math.max(0, (this.t - 1.1) / 0.45));
        var x0 = KRUKKE.x + KRUKKE.b * 0.5, y0 = KRUKKE.y + 20, g = this.inderside(B);
        var x1 = (g.x0 + g.x1) / 2, y1 = B.y - 18;
        var x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 60;
        var b = 190, h = b * 39 / 480;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-vip * 0.6);      /* bladet ned, skaftet op */
        if (H.klar(im)) ctx.drawImage(im, -b * 0.08, -h * 0.5, b, h);
        if (vip < 0.6) {
            var bu = H.bunke(this.salt.farve);
            if (bu) ctx.drawImage(bu, -b * 0.07, -b * 0.045, b * 0.15, b * 0.15 * 0.317);
        }
        ctx.restore();
        if (vip > 0.3) {
            /* Kornene falder */
            var fald = (vip - 0.3) / 0.7;
            ctx.fillStyle = this.salt.farve || "#f1f3f5";
            for (var i = 0; i < 14; i++) {
                var fx = x + ((i * 37) % 23) - 8, fy = y + 10 + fald * (g.bund - y - 20) * (0.6 + ((i * 13) % 7) / 14);
                ctx.fillRect(fx, Math.min(g.bund - 6, fy), 4, 4);
            }
        }
    };

    P.tegnKegle = function (ctx, B) {
        var g = this.inderside(B), fx = (g.x0 + g.x1) / 2, fy = g.bund - 18, fr = 20;
        var dx = LUP.x - fx, dy = LUP.y - fy, d = Math.hypot(dx, dy), v = Math.atan2(dy, dx);
        var a = Math.asin((LUP.r - fr) / d);
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
        ctx.beginPath();
        ctx.moveTo(fx + Math.cos(v + Math.PI / 2 + a) * fr, fy + Math.sin(v + Math.PI / 2 + a) * fr);
        ctx.lineTo(LUP.x + Math.cos(v + Math.PI / 2 + a) * LUP.r, LUP.y + Math.sin(v + Math.PI / 2 + a) * LUP.r);
        ctx.lineTo(LUP.x + Math.cos(v - Math.PI / 2 - a) * LUP.r, LUP.y + Math.sin(v - Math.PI / 2 - a) * LUP.r);
        ctx.lineTo(fx + Math.cos(v - Math.PI / 2 - a) * fr, fy + Math.sin(v - Math.PI / 2 - a) * fr);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    P.tegnLup = function (ctx) {
        var mig = this;
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, LUP.r, 0, Math.PI * 2);
        ctx.save();
        ctx.clip();
        var vandet = this.fase === "inddampet" ? 0 : (this.fase === "fordamp" ? this.vand : 1);
        var gr = ctx.createLinearGradient(0, LUP.y - LUP.r, 0, LUP.y + LUP.r);
        gr.addColorStop(0, "rgba(36, 58, 84, 1)");
        gr.addColorStop(1, "rgba(22, 40, 62, 1)");
        ctx.fillStyle = gr;
        ctx.fillRect(LUP.x - LUP.r, LUP.y - LUP.r, 2 * LUP.r, 2 * LUP.r);
        if (vandet < 1) {
            ctx.fillStyle = "rgba(30, 32, 38, " + (1 - vandet).toFixed(2) + ")";
            ctx.fillRect(LUP.x - LUP.r, LUP.y - LUP.r, 2 * LUP.r, 2 * LUP.r);
        }
        var orden = this.ioner.slice().sort(function (a, b) { return a.fri - b.fri; });
        orden.forEach(function (a) { H.kugle(ctx, a.ion, a.x, a.y, a.r, { lys: mig.lupLys === a.side }); });
        ctx.restore();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, LUP.r, 0, Math.PI * 2);
        ctx.strokeStyle = this.lupLys === true ? "rgba(242, 197, 61, 0.95)" : "#c9d3de";
        ctx.lineWidth = this.lupLys === true ? 6 : 5;
        ctx.stroke();
        ctx.restore();
    };

    P.tegnPlade = function (ctx, over) {
        var im = H.bil("varmeplade");
        H.skygge(ctx, PLADE.x + PLADE.b / 2, PLADE.y + PLADE.h - 2, PLADE.b * 0.95);
        if (H.klar(im)) ctx.drawImage(im, PLADE.x, PLADE.y, PLADE.b, PLADE.h);
        else { ctx.fillStyle = "#c9ccd2"; H.rundt(ctx, PLADE.x, PLADE.y, PLADE.b, PLADE.h, 6); ctx.fill(); }
        if (this.fase === "fordamp") {
            /* Pladen er taendt: den gloeder svagt, og displayet viser det */
            ctx.save();
            var gl = ctx.createLinearGradient(0, PLADE.y - 2, 0, PLADE.y + PLADE.h * 0.14);
            gl.addColorStop(0, "rgba(255, 110, 60, 0.75)");
            gl.addColorStop(1, "rgba(235, 60, 30, 0.35)");
            ctx.fillStyle = gl;
            H.rundt(ctx, PLADE.x + PLADE.b * 0.043, PLADE.y + 1, PLADE.b * 0.915, PLADE.h * 0.1, 4);
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, "varm", PLADE.x + PLADE.b * 0.5, PLADE.y + PLADE.h * 0.575, 17, "#ff9a6b", "center", "600");
        }
        if (over === "plade") this.ramme(ctx, PLADE);
    };

    P.tegnFriKrukker = function (ctx, over) {
        FRI.forEach(function (s, i) {
            var salt = I.salt(s[0], s[1]), k = friKrukke(i);
            /* Krukkerne er smaa, saa formlen staar over krukken og ikke paa etiketten */
            H.krukke(ctx, k, 0.6, salt.farve, { formel: "", navn: "" });
            var px = 16;
            while (px > 12 && H.formelBredde(ctx, salt.formel, px, "700") > k.b) px -= 0.5;
            H.formel(ctx, salt.formel, k.x + k.b / 2, k.y - 12, px, "#e9eef4", "center", "700");
            if (over === "krukke-" + i) {
                ctx.save();
                ctx.strokeStyle = "rgba(242, 197, 61, 0.7)";
                ctx.lineWidth = 3;
                H.rundt(ctx, k.x, k.y - 4, k.b, k.h + 6, 10);
                ctx.stroke();
                ctx.restore();
            }
        });
    };

    P.antal = function (side) { return this.ioner.filter(function (a) { return a.side === side; }).length; };
    P.tilstandTekst = function () { return this.salt.formel + " " + this.fase + ", " + this.loesnet + "/" + this.antalEnheder; };

    NK.SimVand = SimVand;
    NK.SimVand.LUP = LUP;
}());
