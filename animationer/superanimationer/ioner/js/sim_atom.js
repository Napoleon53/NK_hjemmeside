/* =====================================================================
   sim_atom.js - fane 1 "Fra atom til ion"

   Ny 5. dec. 2026. Kemibogens to figurer i C 2.1 gjort levende:
   atommodellen (natriumion.svg, chloridion.svg) til venstre og
   ladningsregnskabet (ladningsregnskab.svg) til hoejre. Eleven klikker
   paa en elektron i yderste skal, som flyver ud (natrium, magnesium),
   eller paa en orange elektron ved siden af atomet, som flyver ind
   (chlor, oxygen). Regnskabet foelger med: en afgivet elektron bliver
   en stiplet cirkel, en optaget elektron er orange.

   Opgaven giver: o.el (symbolet), o.afgiv eller o.optag (antal).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var ATOM = { x: 20, y: 14, b: 540, h: 346 };
    var REGN = { x: 580, y: 14, b: 600, h: 346 };
    var C = { x: 250, y: 168 };
    var ER = 8;                                  /* elektronens radius */
    var PAR = [0, -Math.PI / 2, Math.PI, Math.PI / 2];   /* hoejre, op, venstre, ned (bogen: den ene elektron sidder til hoejre) */
    var UD = { x: 478, y: 150 };                 /* den afgivne elektron */
    var PULJE = { x: 478, y: 92 };               /* de elektroner, der kan optages */
    var BK = { x0: 712, dx: 25, r: 11, yP: 112, yE: 168 };
    var FLYV = 1.0;

    function SimAtom() {
        this.bordY = 372;
        this.nulstil(0, null, { el: "Na", afgiv: 1 });
    }
    var P = SimAtom.prototype;

    P.nulstil = function (nr, tal, o) {
        o = o || {};
        this.o = o;
        this.E = H.el(o.el || "Na");
        var sk = H.skaller(this.E.Z);
        this.nSkal = sk.length;
        this.R = this.nSkal === 2 ? [52, 100] : [40, 78, 116];
        this.e = [];
        var mig = this;
        sk.forEach(function (n, s) {
            for (var i = 0; i < n; i++) mig.e.push({ skal: s, slot: i, slags: s === sk.length - 1 ? "yderst" : "inde", t: 1, fra: null, til: "skal" });
        });
        this.yderst = sk.length - 1;
        this.pulje = [];
        for (var k = 0; k < (o.optag || 0); k++) this.pulje.push({ brugt: false, nr: k, vist: !o.skjulPulje });
        this.ud = 0;
        this.vis = { eAntal: false, ladning: false, navn: false, lysYderst: false, startTal: true };
        this.spm = null;
        this.film = 0;
    };

    /* ----- Tallene ------------------------------------------------------------------------- */
    P.antalE = function () { return this.e.filter(function (e) { return e.til === "skal"; }).length; };
    P.q = function () { return this.E.Z - this.antalE(); };
    P.iYderst = function () {
        var s = this.yderstNu();
        return this.e.filter(function (e) { return e.til === "skal" && e.skal === s; }).length;
    };
    P.yderstNu = function () {
        var mig = this, s = this.yderst;
        while (s > 0 && !this.e.some(function (e) { return e.til === "skal" && e.skal === s; })) s--;
        void mig;
        return s;
    };
    P.afgivet = function () { return this.e.filter(function (e) { return e.til === "ud"; }).length; };
    P.optaget = function () { return this.e.filter(function (e) { return e.slags === "ny"; }).length; };
    P.aendret = function () { return this.afgivet() > 0 || this.optaget() > 0; };
    P.iGang = function () {
        if (this.film > 0) return true;
        return this.e.some(function (e) { return e.t < 1; });
    };
    P.ionTekst = function () { return H.ion(this.E.s, this.q()); };
    /* Negative ioner hedder -id (C 2.2): chloridion og oxidion, ikke chlorion */
    var ID = { Cl: "chlorid", O: "oxid", N: "nitrid", F: "fluorid", S: "sulfid", Br: "bromid", I: "iodid" };
    P.ionNavn = function () {
        if (this.q() === 0) return H.stort(this.E.navn) + "atom";
        return H.stort(this.q() < 0 && ID[this.E.s] ? ID[this.E.s] : this.E.navn) + "ion";
    };

    /* ----- Pladserne -------------------------------------------------------------------- */
    P.slotXY = function (e) {
        var r = this.R[e.skal];
        /* Den inderste skal: én elektron foroven og én forneden (bogens figur) */
        if (e.skal === 0) return { x: C.x, y: C.y + (e.slot % 2 ? r : -r) };
        var par = e.slot % 4, med = Math.floor(e.slot / 4);
        /* Sidder der to i parret, skubbes de lidt fra hinanden */
        var mig = this, to = this.e.some(function (a) { return a !== e && a.skal === e.skal && a.slot % 4 === par && (a.til === "skal" || a.t < 1); });
        var v = PAR[par] + (to ? (med === 0 ? -0.15 : 0.15) : 0);
        void mig;
        return { x: C.x + r * Math.cos(v), y: C.y + r * Math.sin(v) };
    };
    P.pos = function (e) {
        var m;
        if (e.til === "ud") m = { x: UD.x, y: UD.y + (e.udNr || 0) * 34 };
        else m = this.slotXY(e);
        if (e.t >= 1 || !e.fra) return m;
        var u = H.ease(e.t);
        return { x: e.fra.x + (m.x - e.fra.x) * u, y: e.fra.y + (m.y - e.fra.y) * u - Math.sin(u * Math.PI) * 26 };
    };
    P.puljeXY = function (k) { return { x: PULJE.x, y: PULJE.y + k * 34 }; };

    /* ----- Handlingerne ----------------------------------------------------------------- */
    P.kanAfgive = function () { return (this.o.afgiv || 0) > this.afgivet(); };
    P.kanOptage = function () { return this.pulje.some(function (p) { return !p.brugt; }); };
    P.visPulje = function () { this.pulje.forEach(function (p) { p.vist = true; }); };
    P.afgiv = function (pt) {
        if (!this.kanAfgive()) return;
        var s = this.yderst, mig = this, kand = this.e.filter(function (e) { return e.til === "skal" && e.skal === s && e.t >= 1; });
        if (!kand.length) return;
        var e = kand[kand.length - 1];
        if (pt) {
            var bedst = 1e9;
            kand.forEach(function (a) { var p = mig.pos(a), d = Math.hypot(p.x - pt.x, p.y - pt.y); if (d < bedst) { bedst = d; e = a; } });
        }
        e.fra = this.pos(e);
        e.udNr = this.afgivet();
        e.til = "ud";
        e.t = 0;
        this.vis.startTal = false;
    };
    P.optag = function () {
        var p = this.pulje.filter(function (x) { return !x.brugt; })[0];
        if (!p) return;
        p.brugt = true;
        p.vist = true;
        var s = this.yderst, brugte = this.e.filter(function (e) { return e.skal === s && e.til === "skal"; }).map(function (e) { return e.slot; });
        var slot = 0;
        while (brugte.indexOf(slot) >= 0) slot++;
        this.e.push({ skal: s, slot: slot, slags: "ny", t: 0, fra: this.puljeXY(p.nr), til: "skal" });
        this.vis.startTal = false;
    };
    P.klik = function (id, pt) {
        if (id === "e-ud") this.afgiv(pt);
        if (id === "e-ind") this.optag();
    };
    /* Vis svaret: resten af elektronerne flytter sig */
    P.goerAlt = function () {
        while (this.kanAfgive()) { this.afgiv(null); }
        while (this.kanOptage()) this.optag();
    };
    P.faerdig = function (navn) {
        this.goerAlt();
        this.e.forEach(function (e) { e.t = 1; });
        this.vis.eAntal = this.vis.ladning = true;
        this.vis.navn = !!navn;
        this.spm = null;
    };

    P.opdater = function (dt) {
        this.e.forEach(function (e) { if (e.t < 1) e.t = Math.min(1, e.t + dt / FLYV); });
        if (this.film > 0) this.film = Math.max(0, this.film - dt);
    };

    /* ----- Musen ---------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var mig = this, s = this.yderst, i;
        if (this.kanAfgive()) {
            var hit = this.e.some(function (e) {
                if (e.til !== "skal" || e.skal !== s || e.t < 1) return false;
                var p = mig.pos(e);
                return Math.hypot(p.x - pt.x, p.y - pt.y) < 20;
            });
            if (hit) return "e-ud";
        }
        for (i = 0; i < this.pulje.length; i++) {
            if (this.pulje[i].brugt || !this.pulje[i].vist) continue;
            var q = this.puljeXY(this.pulje[i].nr);
            if (Math.hypot(q.x - pt.x, q.y - pt.y) < 24) return "e-ind";
        }
        return null;
    };
    P.sted = function (id) {
        if (id === "e-ud") {
            var s = this.yderst, mig = this, kand = this.e.filter(function (e) { return e.til === "skal" && e.skal === s && e.t >= 1; });
            if (!kand.length) return null;
            var p = this.pos(kand[kand.length - 1]);
            void mig;
            return { x: p.x - 13, y: p.y - 13, b: 26, h: 26, side: "hoejre", luft: 4 };
        }
        if (id === "e-ind") {
            var u = this.pulje.filter(function (x) { return !x.brugt && x.vist; })[0];
            if (!u) return null;
            var q = this.puljeXY(u.nr);
            return { x: q.x - 13, y: q.y - 13, b: 26, h: 26, side: "venstre", luft: 4 };
        }
        if (id === "e-antal") return { x: REGN.x + 300, y: 224, b: 60, h: 34 };
        if (id === "ladning") return { x: REGN.x + 382, y: 270, b: 76, h: 40 };
        if (id === "navn") {
            var bn = H.formelBredde(H.maalCtx(), this.ionNavn() + ", ", 19, "700");
            return { x: C.x - 30 + bn / 2 + 4, y: 320, b: 54, h: 32 };
        }
        if (id === "skal") return { x: C.x - this.R[this.yderst] - 14, y: C.y - this.R[this.yderst] - 14, b: 2 * this.R[this.yderst] + 28, h: 2 * this.R[this.yderst] + 28 };
        return null;
    };

    /* ----- Tegningen --------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        H.papir(ctx, ATOM.x, ATOM.y, ATOM.b, ATOM.h);
        H.papir(ctx, REGN.x, REGN.y, REGN.b, REGN.h);
        this.tegnAtom(ctx, tid, over);
        this.tegnRegnskab(ctx);
    };

    P.tegnAtom = function (ctx, tid, over) {
        var mig = this, i, ion = this.vis.navn && this.q() !== 0;
        /* Skallerne. En skal, der er blevet tom, er stiplet (bogens natriumion.svg) */
        for (i = 0; i < this.nSkal; i++) {
            var tom = !this.e.some(function (e) { return e.skal === i && e.til === "skal"; });
            ctx.save();
            if (tom) { ctx.setLineDash([5, 5]); ctx.strokeStyle = "rgba(120, 128, 140, 0.55)"; ctx.lineWidth = 1.6; }
            else if (i === this.yderstNu()) { ctx.strokeStyle = F.SKAL; ctx.lineWidth = 2.6; }
            else { ctx.strokeStyle = "#c3ccd6"; ctx.lineWidth = 1.8; }
            ctx.beginPath();
            ctx.arc(C.x, C.y, this.R[i], 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        H.kerne(ctx, C.x, C.y, 24, this.E.Z);
        /* Elektronerne */
        var lys = this.vis.lysYderst || over === "e-ud";
        this.e.forEach(function (e) {
            var p = mig.pos(e);
            H.elektron(ctx, p.x, p.y, ER, e.slags === "ny" ? "ny" : (e.skal === mig.yderst ? "yderst" : "inde"), lys && e.til === "skal" && e.skal === mig.yderst && e.slags !== "ny" && mig.kanAfgive());
        });
        /* De elektroner, der kan optages, og de afgivne */
        this.pulje.forEach(function (p) {
            if (p.brugt || !p.vist) return;
            var q = mig.puljeXY(p.nr);
            H.elektron(ctx, q.x, q.y, ER + 1, "ny", over === "e-ind");
        });
        var nUd = this.e.filter(function (e) { return e.til === "ud" && e.t >= 1; }).length;
        var nPulje = this.pulje.filter(function (p) { return !p.brugt && p.vist; }).length;
        if (nPulje) H.tekst(ctx, nPulje === 1 ? "elektron" : "elektroner", PULJE.x, PULJE.y + (this.pulje.length - 1) * 34 + 26, 15, F.MAT, "center", "500");
        if (nUd) H.tekst(ctx, nUd === 1 ? "afgivet elektron" : "afgivne", UD.x, UD.y - 26, 15, F.MAT, "center", "500");
        if (nUd > 1) H.tekst(ctx, "elektroner", UD.x, UD.y + (nUd - 1) * 34 + 26, 15, F.MAT, "center", "500");
        /* Klammen om ionen og ladningen (bogens figur) */
        if (ion) {
            var R = this.R[this.yderst] + 18, kat = this.q() > 0;
            ctx.save();
            ctx.strokeStyle = kat ? F.KAT_K : F.AN_K;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(C.x - R + 10, C.y - R); ctx.lineTo(C.x - R, C.y - R); ctx.lineTo(C.x - R, C.y + R); ctx.lineTo(C.x - R + 10, C.y + R);
            ctx.moveTo(C.x + R - 10, C.y - R); ctx.lineTo(C.x + R, C.y - R); ctx.lineTo(C.x + R, C.y + R); ctx.lineTo(C.x + R - 10, C.y + R);
            ctx.stroke();
            ctx.restore();
            H.tekst(ctx, NK.ladningstekst(this.q()), C.x + R + 6, C.y - R + 4, 20, kat ? F.KAT_K : F.AN_K, "left", "700");
        }
        /* Navnet under atomet */
        var y = 336;
        if (!this.aendret()) {
            H.formel(ctx, H.stort(this.E.navn) + "atom, " + this.E.s, C.x, y, 19, F.TEKST, "center", "700");
        } else if (this.vis.navn) {
            H.formel(ctx, this.ionNavn() + ", " + this.ionTekst(), C.x, y, 19, this.q() > 0 ? F.KAT_K : F.AN_K, "center", "700");
        } else {
            var t = this.ionNavn() + ", ", b = H.formelBredde(ctx, t, 19, "700");
            H.formel(ctx, t, C.x - 30, y, 19, F.TEKST, "center", "700");
            var sx = C.x - 30 + b / 2 + 4;
            if (this.spm === "navn") H.spm(ctx, sx, y - 16, 54, 32, 18);
            else H.stiplet(ctx, sx, y - 16, 54, 32, null);
        }
    };

    P.tegnRegnskab = function (ctx) {
        var x0 = REGN.x, i, Z = this.E.Z, mig = this;
        H.tekst(ctx, "Ladningsregnskab", x0 + REGN.b / 2, 46, 20, F.TEKST, "center", "700");
        H.tekst(ctx, "Protoner", x0 + 28, BK.yP, 16, F.TEKST, "left", "500");
        H.tekst(ctx, "Elektroner", x0 + 28, BK.yE, 16, F.TEKST, "left", "500");
        var n = Math.max(Z, this.antalE() + this.afgivet());
        var dx = n > 18 ? 22 : BK.dx, r = n > 18 ? 10 : BK.r;
        for (i = 0; i < Z; i++) H.ladningKugle(ctx, BK.x0 + i * dx, BK.yP, r, "p");
        /* Elektronerne: de oprindelige først, så de optagne (orange), og de afgivne som stiplede */
        var fast = this.e.filter(function (e) { return e.slags !== "ny"; }).length;
        var ny = this.e.filter(function (e) { return e.slags === "ny" && e.t >= 1; }).length;
        var vaek = this.e.filter(function (e) { return e.til === "ud" && e.t >= 1; }).length;
        for (i = 0; i < fast; i++) H.ladningKugle(ctx, BK.x0 + i * dx, BK.yE, r, i >= fast - vaek ? "tom" : "e");
        for (i = 0; i < ny; i++) H.ladningKugle(ctx, BK.x0 + (fast + i) * dx, BK.yE, r, "ny");
        void mig;
        /* Tællingen og den samlede ladning */
        var ty = 241, t1 = Z + " plusser og ";
        var b1 = H.bredde(ctx, t1, 18, "500");
        var sx = x0 + 300;
        H.tekst(ctx, t1, sx - 6, ty, 18, F.TEKST, "right", "500");
        var vis = this.vis.eAntal || !this.aendret();
        if (vis) H.tekst(ctx, String(this.antalE()), sx + 30, ty, 18, F.TEKST, "center", "700");
        else if (this.spm === "e") H.spm(ctx, sx, ty - 17, 60, 34, 18);
        else H.stiplet(ctx, sx, ty - 17, 60, 34, null);
        H.tekst(ctx, "minusser", sx + 68, ty, 18, F.TEKST, "left", "500");
        void b1;
        var ly = 290, q = this.q();
        H.tekst(ctx, "Samlet ladning", x0 + 372, ly, 20, F.TEKST, "right", "700");
        if (this.vis.ladning || !this.aendret()) {
            H.tekst(ctx, NK.fortegn(q), x0 + 420, ly, 24, q > 0 ? F.KAT_K : (q < 0 ? F.AN_K : F.TEKST), "center", "700");
        } else if (this.spm === "q") H.spm(ctx, x0 + 384, ly - 18, 72, 36, 20);
        else H.stiplet(ctx, x0 + 384, ly - 18, 72, 36, null);
    };

    /* Til selvtesten */
    P.tilstandTekst = function () { return this.E.s + " e=" + this.antalE() + " q=" + this.q(); };

    NK.SimAtom = SimAtom;
}());
