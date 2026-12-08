/* =====================================================================
   sim_kog.js - fane 4 Kogepunktet: bogens tabel i 4.5 som tre termometre

   Runde T33 (8. dec. 2026). Arket har en kolonne for hvert stof i bogens
   tabel (propan −42, ethanol 78 og methansyre 101 °C) med formlen,
   navnet og et termometer. Eleven klikker paa termometeret, og soejlen
   stiger til kogepunktet. En stiplet linje viser 20 °C, saa eleven kan se,
   om stoffet er en gas eller en vaeske ved stuetemperatur. Kogepunktet
   og tilstanden staar som "?", til de er maalt og besvaret (R13).

   Til hoejre er luppen: et par molekyler af hvert stof. I ethanol og
   methansyre holder OH-grupperne molekylerne sammen med hydrogenbindinger
   (tynde, fint stiplede linjer, R22). Bogen: "De polære grupper får
   molekylerne til at holde bedre fast i hinanden". Luppen kommer frem, naar
   spoergsmaalet bruger den, og en raekke kommer, naar stoffet er maalt.

   Udfordringen har to kolonner: pentan og butan-1-ol, der vejer naesten
   det samme (som bogens tre stoffer).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F, D = NK.Data, Fo = NK.Formel, K = NK.Kugler;
    var PAPIR = { x: 12, y: 6, b: 748, h: 360 };
    var LUP = { x: 776, y: 36, b: 416, h: 330 };
    var SKALA = 28;                     /* samme stoerrelse paa alle formlerne */
    var LAV = -60, HOEJ = 120;          /* termometerets skala, °C */
    var STIG = 1.3;                     /* saa laenge stiger soejlen */

    var BOG = [D.stof("H", 3), D.stof("OH", 2), D.stof("COOH", 0)];
    var UDF = [D.stof("H", 5), D.stof("OH", 4)];

    function SimKog() {
        this.bordY = 372;
        this.tid = 0;
        this.nulstil(0, null, { id: "bog" });
    }
    var P = SimKog.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.fri = false;
        var udf = this.o.id === "udfordring", liste = udf ? UDF : BOG;
        /* Kun foerste kolonne er fremme fra start; de andre kommer, naar de bruges (R13) */
        this.kol = liste.map(function (s, i) {
            return { stof: s, vis: udf || i === 0, maalt: false, t: 0, temp: D.STUE, tilst: 0 };
        });
        this.lupVis = false;
        this.lupRaekker = [];
        this.om = null;
        this.film = 0;
        this.layout();
    };
    P.friStart = function () {
        this.nulstil(0, null, { id: "bog" });
        this.fri = true;
        var mig = this;
        this.kol.forEach(function (k, i) { k.vis = true; mig.maal(i, false); k.tilst = 2; });
        this.lupVis = true;
        this.lupRaekker = [0, 1, 2];
    };

    /* Kolonnernes plads paa arket */
    P.layout = function () {
        var n = this.kol.length, bk = PAPIR.b / n;
        this.kol.forEach(function (k, i) {
            var cx = PAPIR.x + bk * (i + 0.5);
            k.cx = cx;
            k.formel = { x: cx - bk / 2 + 12, y: PAPIR.y + 8, b: bk - 24, h: 86 };
            k.navnY = PAPIR.y + 104;
            /* Termometeret til venstre i kolonnen med skalaen foran og svarene til hoejre.
               Boblen "Klik" staar mellem kogepunktet og tilstanden ved 20 °C */
            k.termo = { x: cx - 70, y: PAPIR.y + 120, h: 230 };
            k.termo.b = k.termo.h * 96 / 800;
            k.kpR = { x: cx - 14, y: PAPIR.y + 172, b: 116, h: 34 };
            k.tilR = { x: cx - 14, y: PAPIR.y + 288, b: 116, h: 34 };
        });
    };

    /* ----- Det, opgaverne bruger --------------------------------------------------------- */
    /* Soejlen stiger til kogepunktet (film) */
    P.maal = function (i, film) {
        var k = this.kol[i];
        if (!k) return;
        k.vis = true;
        k.maalt = true;
        k.t = film === false ? 1 : 0;
        if (film !== false) this.film = Math.max(this.film, STIG + 0.2);
    };
    P.visKol = function (i) { if (this.kol[i]) this.kol[i].vis = true; };
    P.tilstand = function (i, v) { if (this.kol[i]) this.kol[i].tilst = v; };
    P.visLup = function (raekker) { this.lupVis = true; this.lupRaekker = raekker.slice(); };
    P.maalt = function (i) { return !!this.kol[i] && this.kol[i].maalt && this.kol[i].t >= 1; };

    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.film > 0) this.film = Math.max(0, this.film - dt);
        this.kol.forEach(function (k) {
            if (k.maalt && k.t < 1) k.t = Math.min(1, k.t + dt / STIG);
            k.temp = k.maalt ? D.STUE + (k.stof.kp - D.STUE) * NK.blod(k.t) : D.STUE;
        });
    };

    /* ----- Musen -------------------------------------------------------------------------- */
    P.termoR = function (i) {
        var t = this.kol[i].termo;
        return { x: t.x - 4, y: t.y - 4, b: t.b + 8, h: t.h + 8 };
    };
    P.hvad = function (pt) {
        for (var i = 0; i < this.kol.length; i++) if (this.kol[i].vis && H.inde(pt, this.termoR(i))) return "termo-" + i;
        return null;
    };
    P.klik = function (id) {
        var m = /^termo-(\d)$/.exec(id || "");
        if (m) this.maal(+m[1], true);
    };
    P.sted = function (id) {
        var m = /^(termo|kp|tilst)-(\d)$/.exec(id || "");
        if (m && this.kol[+m[2]]) {
            var k = this.kol[+m[2]];
            if (m[1] === "termo") { var r = this.termoR(+m[2]); r.side = "hoejre"; return r; }
            return m[1] === "kp" ? k.kpR : k.tilR;
        }
        if (id === "lup") return LUP;
        return null;
    };

    /* ----- Tegningen ------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        var mig = this;
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        /* 20 °C som en stiplet linje tvaers over alle termometre */
        var k0 = this.kol[0], y20 = this.yAf(k0, D.STUE);
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = "rgba(176, 124, 10, 0.75)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(PAPIR.x + 12, y20);
        ctx.lineTo(PAPIR.x + PAPIR.b - 12, y20);
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "20 °C", PAPIR.x + PAPIR.b - 14, y20 - 11, 13, "#8a6510", "right", "600");
        this.kol.forEach(function (k, i) { if (k.vis) mig.tegnKolonne(ctx, k, i, over); });
        if (this.lupVis) this.tegnLup(ctx);
    };

    P.yAf = function (k, t) {
        var T = k.termo, top = T.y + T.h * 0.06, bund = T.y + T.h * 0.88;
        return bund - NK.klamp((t - LAV) / (HOEJ - LAV), 0, 1) * (bund - top);
    };

    P.tegnKolonne = function (ctx, k, i, over) {
        var s = k.stof;
        Fo.tegn(ctx, s, k.formel, { stil: "alle", maksSkala: SKALA });
        H.tekst(ctx, s.navn, k.cx, k.navnY, 21, F.TEKST, "center", "600");
        /* Skalaen til venstre for termometeret */
        var T = k.termo, mig = this;
        [-50, 0, 50, 100].forEach(function (g) {
            var y = mig.yAf(k, g);
            ctx.save();
            ctx.strokeStyle = "#8a8474";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(T.x + T.b * 0.18, y);
            ctx.lineTo(T.x + T.b * 0.02 - 4, y);
            ctx.stroke();
            ctx.restore();
            H.tekst(ctx, g < 0 ? "−" + (-g) : String(g), T.x - 8, y, 13, F.MAT, "right", "500");
        });
        H.termometer(ctx, T.x, T.y, T.h, k.temp, LAV, HOEJ);
        if (over === "termo-" + i && this.fri) H.omRing(ctx, this.termoR(i), 2);

        /* Kogepunktet og tilstanden ved 20 °C */
        var x = k.kpR.x;
        H.tekst(ctx, "Kogepunkt", x, k.kpR.y - 14, 15, F.MAT, "left", "500");
        if (k.maalt && k.t >= 1) H.tekst(ctx, D.grader(s.kp), x + 4, k.kpR.y + k.kpR.h / 2, 22, F.TEKST, "left", "600");
        else if (k.maalt) H.tekst(ctx, D.grader(Math.round(k.temp)), x + 4, k.kpR.y + k.kpR.h / 2, 22, F.TEKST, "left", "600");
        else H.spm(ctx, x, k.kpR.y, 88, k.kpR.h, 20);
        if (k.tilst) H.tekst(ctx, "Ved 20 °C", x, k.tilR.y - 14, 15, F.MAT, "left", "500");
        if (k.tilst === 2) H.tekst(ctx, s.tilstand === "gas" ? "gas" : "væske", x + 4, k.tilR.y + k.tilR.h / 2, 22, F.TEKST, "left", "600");
        else if (k.tilst === 1) H.spm(ctx, x, k.tilR.y, 88, k.tilR.h, 20);
    };

    /* ----- Luppen: et par molekyler af hvert stof ---------------------------------------- */
    var PAR = {};
    function par(s) {
        if (!PAR[s.id]) {
            var p = K.par(s);
            PAR[s.id] = { mol: p, k: K.kasse(p), hb: K.hBindinger(p) };
        }
        return PAR[s.id];
    }

    P.tegnLup = function (ctx) {
        var R = LUP, mig = this;
        H.tekst(ctx, "Luppen: to molekyler af hvert stof", R.x + R.b / 2, R.y - 16, 16, "#e6eaef", "center", "500");
        H.papir(ctx, R.x, R.y, R.b, R.h);
        var n = this.kol.length, rh = R.h / n, navnB = 118;
        /* Samme stoerrelse i alle raekker, saa molekylerne kan sammenlignes */
        var r = 30;
        this.kol.forEach(function (k) {
            var p = par(k.stof);
            r = Math.min(r, (R.b - navnB - 24) / (p.k.x1 - p.k.x0), (rh - 16) / (p.k.y1 - p.k.y0));
        });
        this.lupRaekker.forEach(function (i) {
            var k = mig.kol[i];
            if (!k) return;
            var p = par(k.stof), y0 = R.y + i * rh;
            if (i > 0) {
                ctx.save();
                ctx.strokeStyle = "#e2dccb";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(R.x + 14, y0); ctx.lineTo(R.x + R.b - 14, y0);
                ctx.stroke();
                ctx.restore();
            }
            H.tekst(ctx, k.stof.navn, R.x + 18, y0 + rh / 2, 17, F.TEKST, "left", "600");
            var feltX = R.x + navnB, feltB = R.b - navnB - 12;
            var ox = feltX + feltB / 2 - (p.k.x0 + p.k.x1) / 2 * r, oy = y0 + rh / 2 - (p.k.y0 + p.k.y1) / 2 * r;
            K.tegnMolekyler(ctx, p.mol, ox, oy, r, 1);
            p.hb.forEach(function (b) { tegnHB(ctx, b.h, b.o, ox, oy, r); });
        });
        if (this.om === "lup") H.omRing(ctx, R, 6);
    };

    /* Hydrogenbindingen som en tynd, fint stiplet linje fra kanten af H til kanten af O
       (R22, samme som i luppen paa fane 3) */
    function tegnHB(ctx, h, o, ox, oy, r) {
        var hx = ox + h.x * r, hy = oy + h.y * r, qx = ox + o.x * r, qy = oy + o.y * r;
        var dx = qx - hx, dy = qy - hy, l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l;
        var a1 = 0.62 * r + 2, a2 = r + 2;
        ctx.save();
        ctx.lineCap = "butt";
        ctx.lineWidth = Math.max(1.6, r * 0.085);
        ctx.setLineDash([Math.max(3, r * 0.15), Math.max(3, r * 0.15)]);
        ctx.strokeStyle = K.HB_LYS;
        ctx.beginPath();
        ctx.moveTo(hx + ux * a1, hy + uy * a1);
        ctx.lineTo(qx - ux * a2, qy - uy * a2);
        ctx.stroke();
        ctx.restore();
    }

    NK.SimKog = SimKog;
}());
