/* =====================================================================
   sim_fejl.js - fane 3: Fejlkilder (begreb) og spillet Titrer på tid

   To opstillinger ved siden af hinanden med ionerne tegnet i kolberne
   (R22). Kolbe A er titreret fra start. Kolbe B er ændret på én måde
   (mere vand, mindre prøve, postevand, spildt prøve). Eleven titrerer B
   og sammenligner. Den stiplede linje ved buretten over B viser, hvor A
   stoppede.

   Spillet (R26) har én stor kolbe uden ioner: hanen aabnes og lukkes med
   et klik, knappen 1 dråbe giver én dråbe, og et klik paa kolben er
   svaret "omslaget er naaet". Lyserøde skyer, der forsvinder igen,
   betyder, at der stadig er Cl⁻ tilbage.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372, XA = 140, XG = 335, XB = 620, SX = 560;
    var GH = 96;                         /* bægerglassets hoejde */

    function SimFejl() {
        this.bordY = BORD;
        this.gA = Tg.kolbeGeo(XA, BORD - 2, 205, 0, 40);
        this.gB = Tg.kolbeGeo(XB, BORD - 2, 205, 0, 40);
        this.bgA = Tg.buretGeo(XA, 2, 34, 3.12, 146.6, BORD);
        this.bgB = Tg.buretGeo(XB, 2, 34, 3.12, 146.6, BORD);
        this.gS = Tg.kolbeGeo(SX, BORD - 2, 205, 0, 40);
        this.bgS = Tg.buretGeo(SX, 2, 34, 3.12, 146.6, BORD);
        this.knap = { x: SX + 54, y: 146, b: 86, h: 26 };
        this.arkR = [];
        this.tid = 0;
    }
    var P = SimFejl.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 790, 10, 400); };

    function nyB(mig, B, fyld) {
        var k = new NK.Kolbe({ g: mig.gB, bg: mig.bgB, N: B.N, ekstra: B.ekstra || 0, Ve: B.Ve, vand: B.vand, sk: 0.75, fart: 1.5, froe: 31 + D.FEJL.indexOf(mig.opg) });
        k.fyldU = fyld;
        return k;
    }

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.spil = null;
        this.arkR = [];
        this.haeld = null;
        this.lysEkstra = false;
        if (o.spil) { this.spilKlar(); return; }
        var A = D.A;
        this.kA = new NK.Kolbe({ g: this.gA, bg: this.bgA, N: A.N, Ve: A.Ve, vand: A.vand, sk: 0.75, froe: 21 });
        this.kA.hop(9.60);
        this.foerHaeld();
        this.f = { VA: 9.60, pA: this.procent(9.60, 2.00) };
        this.saetArk(["A"]);
    };
    /* Kolbe B, foer bægerglasset er hældt i: tom, eller med prøven (Mere vand) */
    P.foerHaeld = function () {
        var B = this.opg.B;
        this.haeldt = false;
        this.haeld = null;
        this.pyt = 0;
        if (B.foer) {
            this.kB = nyB(this, { N: B.N, Ve: B.Ve, vand: B.foer.vand }, 1);
            this.vandFra = B.foer.vand;
        } else this.kB = nyB(this, B, 0);
        this.glasFyld = 1;
    };
    P.haeldStraks = function () {
        this.kB = nyB(this, this.opg.B, 1);
        this.haeldt = true;
        this.haeld = null;
        this.glasFyld = 0;
        this.pyt = this.opg.B.spild ? 1 : 0;
    };

    /* Masseprocenten regnet som paa fane 2 (tre betydende cifre i hvert trin) */
    P.procent = function (V, m) {
        var n = D.r3(D.C * V / 1000), mm = D.r4(n * D.M_NACL);
        return mm / m * 100;
    };
    P.proeveMasse = function () { return this.opg.id === "halv" ? 1.00 : 2.00; };

    P.iGang = function () {
        if (this.spil) return !!this.spil.lukker;
        return !!this.haeld || this.kA.iGang() || this.kB.iGang();
    };
    P.saetArk = function (r) { this.arkR = r.slice(); };

    P.klik = function (id) {
        if (this.spil) { this.spilKlik(id); return; }
        if (id === "baeger" && !this.haeldt && !this.haeld) { this.startHaeld(); return; }
        if (id === "haneB" && this.haeldt && !this.kB.iGang() && !this.kB.omslag) {
            if (this.kB.frieCl() > 0) this.kB.portion();
            else this.kB.draabe();
        }
    };
    P.titrerRest = function () { if (!this.kB.iGang() && !this.kB.omslag) this.kB.titrerSelv(true); };
    P.titrerBIgen = function () {
        this.kB = nyB(this, this.opg.B, 1);
        this.kB.titrerSelv(true);
    };
    P.haeldIgen = function () { this.foerHaeld(); this.startHaeld(); };

    /* ----- Bægerglasset hældes i kolbe B --------------------------------------------------------
       Faserne (sekunder): flyt 0,6, vip 0,4, hæld 1,3, vip tilbage 0,35, hjem 0,6. */
    var FASER = [0.6, 0.4, 1.3, 0.35, 0.6];
    P.startHaeld = function () {
        var B = this.opg.B;
        if (!B.foer) this.kB = nyB(this, B, 0);
        this.haeld = { t: 0 };
    };
    P.glasSted = function () {
        var h = this.haeld, m = Tg.baegerMaal(GH), v = Tg.VARER.baeger;
        var tx = m.b / 2 - v.tud[0] * m.b, ty = -GH + v.tud[1] * GH;
        var maalX = XB - 16 - tx, maalY = this.gB.top - 4 - ty;
        if (!h) return { x: XG, y: BORD, vinkel: 0 };
        var t = h.t, a = FASER, u;
        function bl(x) { x = NK.klamp(x, 0, 1); return x * x * (3 - 2 * x); }
        if (t < a[0]) { u = bl(t / a[0]); return { x: NK.lerp(XG, maalX, u), y: NK.lerp(BORD, maalY, u), vinkel: 0 }; }
        t -= a[0];
        if (t < a[1]) return { x: maalX, y: maalY, vinkel: 1.25 * bl(t / a[1]) };
        t -= a[1];
        if (t < a[2]) return { x: maalX, y: maalY, vinkel: 1.25, haeld: t / a[2] };
        t -= a[2];
        if (t < a[3]) return { x: maalX, y: maalY, vinkel: 1.25 * (1 - bl(t / a[3])) };
        t -= a[3];
        u = bl(t / a[4]);
        return { x: NK.lerp(maalX, XG, u), y: NK.lerp(maalY, BORD, u), vinkel: 0 };
    };
    P.opdaterHaeld = function (dt) {
        var h = this.haeld, B = this.opg.B;
        if (!h) return;
        h.t += dt;
        var st = this.glasSted();
        if (st.haeld !== undefined) {
            var u = st.haeld;
            this.glasFyld = 1 - u;
            if (B.foer) this.kB.vand = NK.lerp(B.foer.vand, B.vand, u);
            else this.kB.fyldU = u;
            if (B.spild) this.pyt = Math.max(this.pyt, NK.klamp((u - 0.25) / 0.6, 0, 1));
        }
        var tot = FASER.reduce(function (a, b) { return a + b; }, 0);
        if (h.t >= tot) {
            this.haeld = null;
            this.haeldt = true;
            this.glasFyld = 0;
            this.kB.fyldU = 1;
            this.kB.vand = B.vand;
        }
    };

    /* ----- Arket: en tabel med A og B ----------------------------------------------------------- */
    P.arkHTML = function () {
        if (this.spil || !this.arkR.length) return "";
        var r = this.arkR, tal = H.tal, kB = this.kB, f = this.f, mig = this, B = this.opg.B;
        function har(k) { return r.indexOf(k) >= 0 || r.indexOf(k + "?") >= 0; }
        function spm(k) { return r.indexOf(k + "?") >= 0; }
        var VB = kB.aflaes(), h = '<table class="fejl-tabel"><tr><th></th><th>Kolbe A</th><th>Kolbe B</th></tr>';
        h += "<tr><td>Cl⁻ i kolben</td><td>" + tal("n", String(D.A.N), false) + "</td><td>" +
            (har("nB") ? tal("n", String(B.N), false) : (B.foer ? tal("n", String(B.N), false) : '<span class="fejl-tom">tom</span>')) + "</td></tr>";
        h += "<tr><td>Forbrug</td><td>" + tal("V", "9,60 mL", false) + "</td><td>" + (har("B") ? tal("V", D.to(VB) + " mL", spm("B"), "B") : '<span class="fejl-tom">ikke titreret</span>') + "</td></tr>";
        if (har("pA")) {
            h += "<tr><td>Masse&shy;procent</td><td>" + tal("p", D.bet(f.pA) + " %", false) + "</td><td>" + tal("p", D.bet(mig.procent(VB, mig.proeveMasse())) + " %", spm("pB"), "pB") + "</td></tr>";
        }
        return h + "</table>";
    };

    /* ----- Steder -------------------------------------------------------------------------------- */
    P.glasKasse = function () {
        var m = Tg.baegerMaal(GH);
        return { x: XG - m.b / 2 - 6, y: BORD - GH - 6, b: m.b + 12, h: GH + 8 };
    };
    P.hvad = function (pt) {
        if (this.spil) {
            if (H.inden(pt, Tg.haneSted(this.bgS), 6)) return "hane";
            if (H.inden(pt, this.knap, 6)) return "draabe";
            if (H.inden(pt, this.sted("kolbe"), 0)) return "kolbe";
            return null;
        }
        if (!this.haeldt && !this.haeld && H.inden(pt, this.glasKasse(), 4)) return "baeger";
        if (H.inden(pt, Tg.haneSted(this.bgB), 6)) return "haneB";
        return null;
    };
    P.sted = function (id) {
        if (id === "haneB") return Tg.haneSted(this.bgB);
        if (id === "baeger") { var g = this.glasKasse(); g.luft = 4; g.side = "hoejre"; return g; }
        if (id === "hane") return Tg.haneSted(this.bgS);
        if (id === "draabe") { var k = this.knap; return { x: k.x, y: k.y, b: k.b, h: k.h, luft: 4, side: "hoejre" }; }
        if (id === "kolbe") return { x: this.gS.cx - this.gS.b / 2, y: this.gS.halsBund, b: this.gS.b, h: BORD - this.gS.halsBund };
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Spillet (R26) -------------------------------------------------------------------------- */
    P.spilKlar = function () {
        this.spil = { nr: 0, svaret: true };
        this.saetArk([]);
        this.nySpilKolbe(7.33);
    };
    P.nySpilKolbe = function (Ve) {
        this.kS = new NK.Kolbe({ g: this.gS, bg: this.bgS, N: 0, Ve: Ve, vand: 35, mikro: false, rate: this.spilRate(), froe: 4 });
        this.kS.spil = true;
    };
    P.spilRate = function () { return 1.5 + 0.12 * (this.spil ? this.spil.nr : 0); };
    P.spilNy = function (nr) {
        /* Ækvivalenspunktet ligger mellem 4 og 9 mL og aldrig paa en hel dråbe */
        var Ve = 4 + (Math.floor(Math.random() * 100) + 0.3 + Math.random() * 0.4) * D.DRAABE;
        this.spil = { nr: nr + 1, svaret: false };
        this.nySpilKolbe(Ve);
    };
    P.spilKlik = function (id) {
        var s = this.spil, k = this.kS;
        if (!s || s.svaret) return;
        if (id === "hane") { k.loeber = !k.loeber; return; }
        if (id === "draabe") { if (!k.loeber) k.draabe(); return; }
        if (id === "kolbe") {
            k.loeber = false;
            s.svaret = true;
            var over = k.V - k.Ve;
            if (over <= 1e-9) this.motor.spilSvar(false, "For tidligt. Skyerne forsvandt igen, fordi der stadig var Cl⁻ i kolben.");
            else if (over > 0.12) this.motor.spilSvar(false, "For sent. Der kom " + D.to(over) + " mL for meget i kolben. Luk hanen, når der kommer skyer.");
            else this.motor.spilSvar(true, "");
        }
    };

    /* ----- Hvert billede -------------------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.spil) {
            this.kS.rate = this.spilRate();
            this.kS.opdater(dt);
            var s = this.spil, k = this.kS;
            if (!s.svaret && this.motor.iSpil() && k.V > k.Ve + 2.0) {
                k.loeber = false;
                s.svaret = true;
                this.motor.spilSvar(false, "Hanen stod åben alt for længe. Luk hanen, når der kommer skyer.");
            }
            if (!this.motor.iSpil() || (this.motor.spil && this.motor.spil.fase !== "spil")) k.loeber = false;
        } else {
            this.opdaterHaeld(dt);
            this.kA.opdater(dt);
            this.kB.opdater(dt);
        }
        this.ark.saet(this.arkHTML());
    };

    P.tegn = function (ctx, tid, over) {
        if (this.spil) { this.tegnSpil(ctx, tid, over); return; }
        var o = this.opg, B = o && o.B, mig = this;
        if (!o) return;
        /* Kolbe A: titreret, uden burette */
        this.kA.tegn(ctx, tid, {});
        this.bogstav(ctx, "A", this.gA);
        H.tekst(ctx, D.A.tekst, XA, BORD + 15, 15, "#dfe6ee", "center", "500");
        /* Kolbe B under buretten */
        this.kB.tegnBuret(ctx, { haneLys: over === "haneB", foer: 9.60 });
        H.tekst(ctx, "A", XB - 18, this.bgB.y(9.60), 14, "#f5dd8a", "right", "600");
        this.skilt(ctx, XB + 42, 40);
        if (this.pyt > 0) this.tegnPyt(ctx, XB + 168, BORD, this.pyt);
        this.kB.tegn(ctx, tid, {});
        this.bogstav(ctx, "B", this.gB);
        var bt = this.haeldt ? B.tekst : (B.foer ? B.foer.tekst : "tom kolbe");
        H.tekst(ctx, bt, XB, BORD + 15, 15, "#dfe6ee", "center", "500");
        /* Straalen fra bægerglasset */
        var st = this.glasSted();
        /* Demineraliseret vand er klart (samme farve som strålen); prøverne har indikatoren i sig */
        var glasF = o && o.id === "vand" ? [200, 225, 246] : Tg.IND[this.kB.ind()].vaeske;
        if (st.haeld !== undefined && st.haeld < 0.97) {
            var r = Tg.baeger(ctx, st.x, st.y, GH, this.glasFyld, glasF, null, st.vinkel);
            if (r) Tg.straale(ctx, r.tud.x, r.tud.y, this.kB.niveau() - 2, 4.5, tid);
        } else if (this.glasFyld > 0 || this.haeld) {
            Tg.baeger(ctx, st.x, st.y, GH, this.glasFyld, glasF, st.vinkel ? null : o.baeger, st.vinkel, over === "baeger");
        }
        void mig;
    };

    /* Et stort bogstav paa et lille papir paa kolbens hals (R21) */
    P.bogstav = function (ctx, t, g) {
        var x = g.cx, y = g.top + 62;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(x - 15, y - 15, 32, 32);
        ctx.fillStyle = "#fbfaf5";
        ctx.fillRect(x - 17, y - 17, 32, 32);
        ctx.strokeStyle = "#a79e88";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x - 17, y - 17, 32, 32);
        ctx.restore();
        H.tekst(ctx, t, x - 1, y, 24, "#14181f", "center", "700");
    };
    P.skilt = function (ctx, x, y) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(x + 2, y + 3, 104, 46);
        ctx.fillStyle = "#fbfaf5";
        ctx.fillRect(x, y, 104, 46);
        ctx.strokeStyle = "#a79e88";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x, y, 104, 46);
        ctx.restore();
        H.tekst(ctx, "AgNO₃", x + 52, y + 14, 16, "#14181f", "center", "600");
        H.tekst(ctx, "0,0500 M", x + 52, y + 33, 15, "#9a4f0c", "center", "600");
    };
    /* Det spildte: en pyt paa bordet med én Cl⁻ */
    P.tegnPyt = function (ctx, x, y, u) {
        var c = Tg.IND[this.kB.ind()].vaeske;
        ctx.save();
        ctx.fillStyle = Tg.rgba(c, 0.55 * u);
        ctx.beginPath();
        ctx.ellipse(x, y - 3, 44 * u + 4, 8 * u + 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (u > 0.5) H.ion(ctx, x, y - 16, "Cl", 15, NK.klamp((u - 0.5) * 2, 0, 1));
        if (u >= 1) H.tekst(ctx, "spildt", x, y - 40, 14, "#f5dd8a", "center", "600");
    };

    P.tegnSpil = function (ctx, tid, over) {
        var k = this.kS, s = this.spil, aktiv = this.motor.iSpil() && this.motor.spil.fase === "spil";
        Tg.stativ(ctx, SX - 196, 6, BORD, 58, SX);
        k.tegnBuret(ctx, { haneLys: over === "hane" });
        k.tegn(ctx, tid, { lys: over === "kolbe" ? 1 : 0 });
        /* Knappen 1 dråbe */
        var b = this.knap;
        ctx.save();
        ctx.globalAlpha = k.loeber ? 0.45 : 1;
        ctx.fillStyle = over === "draabe" ? "#3a4252" : "#2c313b";
        Tg.rundt(ctx, b.x, b.y, b.b, b.h, 8);
        ctx.fill();
        ctx.strokeStyle = "#8f97a3";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        Tg.draabe(ctx, b.x + 15, b.y + b.h / 2 + 3, 5);
        H.tekst(ctx, "1 dråbe", b.x + 52, b.y + b.h / 2 + 1, 15, "#e9eef4", "center", "500");
        if (aktiv) {
            H.tekst(ctx, k.loeber ? "Hanen er åben" : "Hanen er lukket", SX - 30, this.bgS.hane, 15, k.loeber ? "#9fe0b8" : "#c9d0d8", "right", "600");
            H.tekst(ctx, "Klik på kolben ved omslaget", SX, BORD + 15, 16, "#dfe6ee", "center", "500");
        }
        void s;
    };

    NK.SimFejl = SimFejl;
}());
