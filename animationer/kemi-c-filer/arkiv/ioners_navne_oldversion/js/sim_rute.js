/* =====================================================================
   sim_rute.js - fane 1 "Rutediagrammet" (fra formel til navn)

   Ny 5. dec. 2026. Kemibogens figur navne-rutediagram.svg (C 2.2) gjort
   levende. Ionen staar som en stor kugle til venstre med grundstoffets
   navn under. Hvert svar paa et af diagrammets spoergsmaal faar en lille
   kopi af kuglen til at gaa ad pilen til den naeste kasse, og vejen
   bliver tyk og farvet. I slutkassen staar ionen med "?", til eleven
   har valgt navnet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var PAPIR = { x: 284, y: 10, b: 902, h: 356 };
    var KUGLE = { x: 142, y: 150, r: 74 };
    var KASSE = {
        A: { x: 560, y: 26, b: 360, h: 46, t: "Hvilken ladning har ionen?", slags: "spm" },
        B: { x: 330, y: 122, b: 470, h: 46, t: "Står metallet i hovedgruppe 1, 2 eller 3?", slags: "spm" },
        N: { x: 870, y: 122, b: 300, h: 108, t: "Navnet ender på -id", slags: "an" },
        J: { x: 322, y: 236, b: 252, h: 112, t: "navn og ion", slags: "kat" },
        U: { x: 590, y: 236, b: 300, h: 112, t: "navn, romertal og ion", slags: "kat" }
    };
    var VEJ = {
        pos: { fra: "A", til: "B", p: [[740, 72], [740, 96], [565, 96], [565, 122]], ord: "positiv", ox: 640, oy: 86 },
        neg: { fra: "A", til: "N", p: [[740, 72], [740, 96], [1020, 96], [1020, 122]], ord: "negativ", ox: 900, oy: 86 },
        ja: { fra: "B", til: "J", p: [[565, 168], [565, 202], [448, 202], [448, 236]], ord: "ja", ox: 500, oy: 192 },
        nej: { fra: "B", til: "U", p: [[565, 168], [565, 202], [740, 202], [740, 236]], ord: "nej", ox: 650, oy: 192 }
    };
    var GAA = 1.0;

    function SimRute() {
        this.bordY = 372;
        this.nulstil(0, null, { ion: { f: "Na⁺", q: 1, navn: "natriumion" }, info: "natrium, hovedgruppe 1" });
    }
    var P = SimRute.prototype;
    SimRute.KASSE = KASSE;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.ion = this.o.ion;
        this.vej = [];
        this.her = "A";
        this.gang = null;           /* { vej, t } */
        this.navnVist = false;
        this.navnSpm = false;
        this.spm = null;            /* kassen, kortet spoerger om */
        /* Tidligere ioners eksempler i slutkasserne (fanen bygger diagrammet op) */
        this.eks = { N: [], J: [], U: [] };
        var mig = this;
        (this.o.foer || []).forEach(function (x) { mig.eks[x[0]].push({ f: x[1], navn: x[2] }); });
    };
    /* Det periodiske system haenger under ionen og kan altid aabnes (Niels 5. dec. 2026) */
    P.byg = function (lag) {
        var mig = this;
        NK.Periodisk.plakat(lag, 30, 300, 224, 62, function () { return mig.ion ? mig.ion.f.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, "") : ""; });
    };
    P.gaa = function (v) {
        this.vej.push(v);
        this.gang = { vej: v, t: 0 };
        this.her = VEJ[v].til;
    };
    /* Opgaven er loest: hele vejen og navnet staar fremme */
    P.alt = function (veje) {
        var mig = this;
        this.vej = []; this.her = "A";
        veje.forEach(function (v) { mig.vej.push(v); mig.her = VEJ[v].til; });
        this.gang = null; this.navnVist = true; this.navnSpm = false; this.spm = null;
    };
    P.iGang = function () { return !!this.gang; };
    P.opdater = function (dt) {
        if (this.gang) { this.gang.t += dt / GAA; if (this.gang.t >= 1) this.gang = null; }
    };
    P.hvad = function () { return null; };
    P.klik = function () {};

    function kant(k) { return { x: k.x, y: k.y, b: k.b, h: k.h }; }
    P.eksKasse = function (k) {
        var K = KASSE[k];
        return { x: K.x + 16, y: K.y + K.h - 40, b: K.b - 32, h: 32 };
    };
    P.sted = function (id) {
        if (id && id.indexOf("boks-") === 0) return kant(KASSE[id.slice(5)]);
        if (id && id.indexOf("eks-") === 0) return this.eksKasse(id.slice(4));
        if (id === "kugle") return { x: KUGLE.x - KUGLE.r, y: KUGLE.y - KUGLE.r, b: 2 * KUGLE.r, h: 2 * KUGLE.r };
        return null;
    };

    /* Den lille kugles plads: til venstre i kassen, den staar i */
    P.markor = function () {
        if (this.gang) {
            var p = VEJ[this.gang.vej].p, u = H.ease(this.gang.t), L = 0, i, seg = [];
            for (i = 1; i < p.length; i++) { var l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); L += l; }
            var s = u * L;
            for (i = 1; i < p.length; i++) {
                if (s <= seg[i - 1] || i === p.length - 1) {
                    var f = Math.min(1, s / seg[i - 1]);
                    return { x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f };
                }
                s -= seg[i - 1];
            }
        }
        var K = KASSE[this.her];
        if (this.her === "A") return { x: K.x - 30, y: K.y + K.h / 2 };
        if (this.her === "B") return { x: K.x + K.b + 30, y: K.y + K.h / 2 };
        return { x: K.x + K.b / 2, y: K.y + 32 + (K.h - 40) / 2 - 6 };
    };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.tegn = function (ctx) {
        var mig = this;
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        /* Ionen til venstre */
        H.kugle(ctx, this.ion.f, this.ion.q, KUGLE.x, KUGLE.y, KUGLE.r, { px: 38 });
        H.tekst(ctx, "Ionen", KUGLE.x, 44, 18, F.LYS, "center", "600");
        var d = this.o.info.split("|");
        d.forEach(function (l, i) { H.tekst(ctx, l, KUGLE.x, KUGLE.y + KUGLE.r + 30 + i * 24, 17, F.LYS, "center", i ? "500" : "600"); });
        /* Pilene */
        Object.keys(VEJ).forEach(function (v) {
            var V = VEJ[v], brugt = mig.vej.indexOf(v) >= 0, farve = brugt ? (v === "neg" ? F.AN_K : (v === "pos" ? F.KAT_K : F.GROEN)) : "#7d8794";
            ctx.save();
            ctx.strokeStyle = farve;
            ctx.fillStyle = farve;
            ctx.lineWidth = brugt ? 4 : 2;
            ctx.beginPath();
            V.p.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
            ctx.stroke();
            var e = V.p[V.p.length - 1];
            ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[0] - 7, e[1] - 11); ctx.lineTo(e[0] + 7, e[1] - 11); ctx.closePath(); ctx.fill();
            ctx.restore();
            H.tekst(ctx, V.ord, V.ox, V.oy, 15, brugt ? farve : "#4b5260", "center", "700");
        });
        /* Kasserne */
        Object.keys(KASSE).forEach(function (k) {
            var K = KASSE[k], bg = K.slags === "an" ? F.AN : (K.slags === "kat" ? F.KAT : "#e6f2f0");
            var kk = K.slags === "an" ? F.AN_K : (K.slags === "kat" ? F.KAT_K : F.GROEN), tf = K.slags === "an" ? F.AN_T : (K.slags === "kat" ? F.KAT_T : F.TEKST);
            var aktiv = mig.her === k && !mig.gang;
            ctx.save();
            ctx.fillStyle = bg;
            H.rundt(ctx, K.x, K.y, K.b, K.h, 10);
            ctx.fill();
            ctx.strokeStyle = kk;
            ctx.lineWidth = aktiv || mig.spm === k ? 3.2 : 1.8;
            ctx.stroke();
            ctx.restore();
            H.tekst(ctx, K.t, K.x + K.b / 2, K.y + (K.h > 60 ? 22 : K.h / 2 + 1), 17, tf, "center", "700");
            if (K.h > 60) {
                /* Eksemplerne: de tidligere ioner og den nuvaerende */
                var liste = mig.eks[k].slice(-1), y = K.y + 50;
                liste.forEach(function (x) { H.formel(ctx, x.f + " hedder " + x.navn, K.x + K.b / 2, y, 15, tf, "center", "500"); });
                if (mig.her === k && !mig.gang) {
                    var t = mig.ion.f + " hedder ", b = H.formelBredde(ctx, t, 17, "700"), e = mig.eksKasse(k);
                    if (mig.navnVist) H.formel(ctx, t + mig.ion.navn, K.x + K.b / 2, e.y + e.h / 2, 17, tf, "center", "700");
                    else {
                        var x0 = K.x + K.b / 2 - (b + 110) / 2;
                        H.formel(ctx, t, x0, e.y + e.h / 2, 17, tf, "left", "700");
                        if (mig.navnSpm) H.spm(ctx, x0 + b + 6, e.y + 1, 104, e.h - 2, 18);
                        else H.stiplet(ctx, x0 + b + 6, e.y + 1, 104, e.h - 2, null);
                    }
                }
            }
        });
        /* Den lille kugle paa vejen */
        var m = this.markor();
        if (!(this.her !== "A" && this.her !== "B" && !this.gang)) H.kugle(ctx, this.ion.f, this.ion.q, m.x, m.y, 20, { px: 13.5 });
    };

    P.tilstandTekst = function () { return this.ion.f + " her=" + this.her + " vej=" + this.vej.join(","); };

    NK.SimRute = SimRute;
}());
