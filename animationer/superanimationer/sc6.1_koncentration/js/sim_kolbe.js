/* =====================================================================
   sim_kolbe.js - fane 3: Regn på opløsninger

   Krukken, vaegten og maalekolben til venstre og arket med beregningen
   til hoejre. Formlen vaelges blandt tre, arket saetter tallene ind, og
   eleven regner én stoerrelse ad gangen (R8, R16, R24). Scenen goer det,
   der er regnet. I sidste opgave laver eleven selv opløsningen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372;

    function SimKolbe() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.arkR = [];
        this.arkSpm = null;
        this.fyld = 1; this.pulver = 0; this.vaegtM = 0; this.bunke = 0; this.oploest = 1;
    }

    var P = SimKolbe.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 766, 14, 430); };
    P.st = function () { return D.stof(this.opg.stof); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o;
        this.t = tal;
        var st = D.stof(o.stof), VL = tal.V / 1000, f = {};
        if (tal.m !== undefined) { f.m = tal.m; f.n = tal.m / st.Mv; f.c = f.n / VL; }
        else if (tal.n !== undefined) { f.n = tal.n; f.c = tal.n / VL; f.m = f.n * st.Mv; }
        else { f.c = tal.c; f.n = tal.c * VL; f.m = f.n * st.Mv; }
        this.f = f;
        this.etiket = null;
        this.tomKolbe = o.ting.indexOf("vaegt") >= 0;
        this.fyld = this.tomKolbe ? 0 : 1;
        this.pulver = 0;
        this.oploest = this.tomKolbe ? 0 : 1;
        this.vaegtM = 0;
        this.bunke = 0;
        this.sp = { dx: 0, dy: 0, v: 0, straale: 0 };
        this.flyv = null;
        var har = function (x) { return o.ting.indexOf(x) >= 0; };
        this.har = har;
        var x = 30;
        this.krX = 92;
        this.vX = har("krukke") ? 330 : 170;
        this.kX = har("vaegt") ? (har("sproejte") ? 420 : 590) : 400;
        var lav = har("sproejte");
        if (lav) { this.vX = 330; this.kX = 620; }
        var fak = lav ? 1.1 : NK.klamp(Math.pow(tal.V / 500, 1 / 3), 0.92, 1.12);
        this.kg = Tg.kolbeGeo(this.kX, BORD, 318 * fak);
        this.sg = Tg.sproejteGeo(780, BORD, 168);
        this.saetArk([], null);
        void x;
    };

    P.iGang = function () { return this.koe.gang(); };
    P.saetArk = function (r, spm) { this.arkR = r; this.arkSpm = spm; };

    /* Alt er gjort (en loest opgave) */
    P.straks = function () { this.fyld = 1; this.oploest = 1; this.pulver = 0; this.vaegtM = 0; this.bunke = 0; this.tomKolbe = false; };

    /* ----- Arket: hver linje har et navn i ord og saa regnestykket ------------------------- */
    P.arkHTML = function () {
        var s = this, h = "", t = this.t, f = this.f, st = this.st(), spm = this.arkSpm;
        if (!t) return "";
        var fo = "(" + st.formel + ")";
        var VL = D.bet(t.V / 1000) + " L", nT = D.bet(f.n) + " mol", cT = D.bet(f.c) + " M", MT = D.to(st.Mv) + " g/mol", mT = D.to(f.m) + " g";
        var I = H.i, tal = H.tal, br = H.broek;
        this.arkR.forEach(function (r) {
            var k = r.replace(/[?F]$/, ""), slags = r.slice(-1);
            var hel = slags !== "?" && slags !== "F";
            if (r === "nGivet") h += H.linje("Stofmængden af " + st.formel, I("n") + " = " + tal("n", nT));
            else if (r === "cGivet") h += H.linje("Koncentrationen af " + st.formel, I("c") + " = " + tal("c", cT));
            else if (r === "V") h += H.linje("Volumenet i liter", I("V") + " = " + t.V + " mL = " + tal("V", VL, spm === "V", "V"));
            else if (k === "c") {
                h += H.linje("Koncentrationen af " + st.formel, slags === "F" ? I("c") + " = " + tal("c", "", true, "c") :
                    [I("c") + " = " + br(I("n"), I("V")) + " = " + br(nT, VL), I("c") + " = " + tal("c", cT, !hel, "c")]);
            } else if (k === "n") {
                h += H.linje("Stofmængden af " + st.formel, slags === "F" ? I("n") + " = " + tal("n", "", true, "n") :
                    [I("n") + " = " + I("c") + " · " + I("V") + " = " + cT + " · " + VL, I("n") + " = " + tal("n", nT, !hel, "n")]);
            } else if (k === "nm") {
                h += H.linje("Stofmængden af " + st.formel, slags === "F" ? I("n") + " = " + tal("n", "", true, "n") :
                    [I("n") + " = " + br(I("m"), I("M")) + " = " + br(mT, MT), I("n") + " = " + tal("n", nT, !hel, "n")]);
            } else if (k === "m") {
                h += H.linje("Massen af " + st.formel, slags === "F" ? I("m") + " = " + tal("n", "", true, "m") :
                    [I("m") + " = " + I("n") + " · " + I("M") + " = " + nT + " · " + MT, I("m") + " = " + tal("V", mT, !hel, "m")]);
            }
        });
        void s; void fo;
        return h.replace(/ (M|L|mol|g|g\/mol)(?=<| )/g, " $1");
    };

    /* ----- Scenens handlinger ------------------------------------------------------------ */
    P.hvad = function (pt) {
        if (this.har && this.har("vaegt") && Math.abs(pt.x - this.vX) < 110 && pt.y > BORD - 150 && pt.y < BORD) return "vaegt";
        if (this.har && this.har("sproejte") && H.inden(pt, this.sted("sproejte"), 6)) return "sproejte";
        var g = this.kg;
        if (g && Math.abs(pt.x - g.cx) < g.b / 2 && pt.y > g.y0 && pt.y < BORD) return "kolbe";
        return null;
    };
    P.klik = function () { };
    P.sted = function (id) {
        var g = this.kg;
        if (id === "n" || id === "c" || id === "V" || id === "m") return this.motor.domSted(this.ark.find(id));
        if (id === "vaegt") return { x: this.vX - 108, y: BORD - 146, b: 216, h: 144 };
        if (id === "sproejte") return { x: this.sg.x0 + 14, y: this.sg.y0 + 2, b: this.sg.b - 8, h: this.sg.h - 6 };
        if (id === "etiket") return { x: g.cx - 54, y: g.boble.y - g.boble.r * 0.3 - 23, b: 108, h: 46 };
        return null;
    };

    P.haeldPulver = function () {
        var mig = this, x0 = this.vX, y0 = BORD - 128, g = this.kg;
        this.koe.paa(1.0, function (u) { mig.flyv = { x: NK.lerp(x0, g.cx, u), y: NK.lerp(y0, g.hals.y - 6, u) - Math.sin(u * Math.PI) * 50 }; mig.bunke = 1 - u; }, function () { mig.vaegtM = 0; });
        this.koe.paa(0.6, function (u) { mig.flyv = { x: g.cx, y: NK.lerp(g.hals.y, g.bund - 8, u * u) }; }, function () { mig.flyv = null; mig.pulver = 1; });
    };
    P.vand = function (til) {
        var mig = this, sg = this.sg, g = this.kg, dx = g.cx + 6 - sg.tud.x, dy = g.hals.y - 20 - sg.tud.y, f0;
        this.koe.paa(0.8, function (u) { mig.sp.dx = dx * u; mig.sp.dy = dy * u; mig.sp.v = -0.35 * u; });
        this.koe.paa(1.6, function (u) {
            mig.sp.straale = 1;
            mig.fyld = NK.lerp(f0, til, u);
            mig.pulver = Math.max(0, mig.pulver - 0.02);
            mig.oploest = Math.min(1, mig.oploest + 0.02);
        }, function () { mig.sp.straale = 0; mig.pulver = 0; mig.oploest = 1; }, function () { f0 = mig.fyld; });
        this.koe.paa(0.8, function (u) { mig.sp.dx = dx * (1 - u); mig.sp.dy = dy * (1 - u); mig.sp.v = -0.35 * (1 - u); });
    };
    P.igenVand = function () { this.fyld = 0.4; this.vand(1); };

    /* Opgave 3: stoffet hældes i kolben, og der fyldes op (filmen efter svaret) */
    P.heldIKolben = function () {
        var mig = this;
        this.haeldPulver();
        this.koe.paa(1.6, function (u) { mig.fyld = u; mig.pulver = Math.max(0, 1 - u * 2); mig.oploest = u; }, function () { mig.pulver = 0; mig.oploest = 1; });
    };
    P.igen = function () { this.vaegtM = this.f.m; this.bunke = 1; this.fyld = 0; this.oploest = 0; this.pulver = 0; this.heldIKolben(); };
    P.vejAf = function () {
        var mig = this;
        this.koe.paa(1.3, function (u) { mig.vaegtM = mig.f.m * u; mig.bunke = u; });
    };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        if (!this.koe.gang()) this.bunke = this.vaegtM > 0 ? 1 : 0;
        this.ark.saet(this.arkHTML());
    };

    P.tegn = function (ctx, tid, over) {
        if (!this.kg) return;
        var st = this.st(), g = this.kg, o = this.opg, trin = this.motor.trin();
        var mSpm = trin && trin.til === "vaegt" && this.motor.tilstand === "trin";
        if (this.har("krukke")) Tg.krukke(ctx, this.krX, BORD, 190, st, { linje3: D.to(st.Mv) + " g/mol" });
        if (this.har("vaegt")) {
            var sk = Tg.vaegt(ctx, this.vX, BORD, 216, mSpm ? "? g" : D.to(this.vaegtM) + " g", {});
            Tg.bunke(ctx, sk.x, sk.y, sk.b * 0.72, st, this.bunke, 24, 3);
            if (mSpm) {
                ctx.save();
                ctx.strokeStyle = "#e0a91a";
                ctx.lineWidth = 3.5;
                NK.Opgavemotor.rundt(ctx, this.vX - 48, BORD - 58, 96, 34, 6);
                ctx.stroke();
                ctx.restore();
            }
        }
        /* Kolben */
        var et = null, spm = this.etiket === "spm";
        Tg.kolbe(ctx, g, { fyld: this.fyld, farve: Tg.vaeske(st, this.fyld > 0.02 ? this.f.c * this.oploest / Math.max(0.4, this.fyld) : 0), tekst: null,
            etiket: et, pulver: this.pulver, st: st, lys: 0 });
        if (this.etiket) {
            var b = 108, h = 46, x = g.cx, y = g.boble.y - g.boble.r * 0.3;
            ctx.save();
            ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
            ctx.fillRect(x - b / 2 + 3, y - h / 2 + 4, b, h);
            ctx.fillStyle = spm ? "#fff8e1" : "#fbfaf5";
            ctx.fillRect(x - b / 2, y - h / 2, b, h);
            ctx.strokeStyle = spm ? "#e0a91a" : "#b9b4a2";
            ctx.lineWidth = spm ? 3.5 : 1;
            ctx.strokeRect(x - b / 2, y - h / 2, b, h);
            H.tekst(ctx, st.formel, x, y - 11, 16, "#1c1f26", "center", "600");
            H.tekst(ctx, spm ? "? M" : D.bet(this.f.c) + " M", x, y + 11, 19, spm ? "#8a6510" : "#9a4f0c", "center", "600");
            ctx.restore();
        }
        H.tekst(ctx, this.t.V + " mL", g.cx, g.boble.y + g.boble.r * 0.52, 19, "#ffffff", "center", "600");
        if (o.id === "c") H.skilt(ctx, D.bet(this.f.n) + " mol " + st.formel, g.cx, BORD + 20, "n", 16);
        if (this.flyv) Tg.pulver(ctx, this.flyv.x, this.flyv.y, 30, 13, st, 6);
        if (this.har("sproejte")) {
            var sg = this.sg, sp = this.sp;
            ctx.save();
            ctx.translate(sp.dx, sp.dy);
            Tg.sproejte(ctx, sg, over === "sproejte" && this.motor.tillad("sproejte") ? 1 : 0, sp.v);
            ctx.restore();
            if (sp.straale) Tg.straale(ctx, g.cx, g.hals.y - 12, g.hals.y + 60, 4, null, tid);
        }
    };

    NK.SimKolbe = SimKolbe;
}());
