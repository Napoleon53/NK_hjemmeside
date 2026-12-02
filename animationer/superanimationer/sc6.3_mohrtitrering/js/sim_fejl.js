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
    var BORD = 372, XA = 190, XB = 540, SX = 560;

    function SimFejl() {
        this.bordY = BORD;
        this.gA = Tg.kolbeGeo(XA, BORD, 172, 262, 28);
        this.gB = Tg.kolbeGeo(XB, BORD, 172, 262, 28);
        this.bgA = Tg.buretGeo(XA, 2, 14, 6.1, 184);
        this.bgB = Tg.buretGeo(XB, 2, 14, 6.1, 184);
        this.gS = Tg.kolbeGeo(SX, BORD, 212, 360, 40);
        this.bgS = Tg.buretGeo(SX, 2, 14, 5, 154);
        this.knap = { x: SX + 54, y: 146, b: 86, h: 26 };
        this.arkR = [];
        this.tid = 0;
    }
    var P = SimFejl.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 790, 10, 400); };

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.spil = null;
        this.arkR = [];
        if (o.spil) { this.spilKlar(); return; }
        var A = D.A, B = o.B;
        this.kA = new NK.Kolbe({ g: this.gA, bg: this.bgA, N: A.N, Ve: A.Ve, vand: A.vand, sk: 0.82, froe: 21 });
        this.kA.hop(9.60);
        this.kB = new NK.Kolbe({ g: this.gB, bg: this.bgB, N: B.N, ekstra: B.ekstra || 0, Ve: B.Ve, vand: B.vand, sk: 0.82, froe: 31 + nr });
        this.f = { VA: 9.60, pA: this.procent(9.60, 2.00) };
        this.saetArk(["A"]);
    };

    /* Masseprocenten regnet som paa fane 2 (tre betydende cifre i hvert trin) */
    P.procent = function (V, m) {
        var n = D.r3(D.C * V / 1000), mm = D.r4(n * D.M_NACL);
        return mm / m * 100;
    };
    P.proeveMasse = function () { return this.opg.id === "halv" ? 1.00 : 2.00; };

    P.iGang = function () {
        if (this.spil) return !!this.spil.lukker;
        return this.kA.iGang() || this.kB.iGang();
    };
    P.saetArk = function (r) { this.arkR = r.slice(); };

    P.klik = function (id) {
        if (this.spil) { this.spilKlik(id); return; }
        if (id === "haneB" && !this.kB.iGang() && !this.kB.omslag) this.kB.titrerSelv(true);
    };
    P.titrerBIgen = function () {
        var o = this.opg, B = o.B;
        this.kB = new NK.Kolbe({ g: this.gB, bg: this.bgB, N: B.N, ekstra: B.ekstra || 0, Ve: B.Ve, vand: B.vand, sk: 0.82, froe: 31 + D.FEJL.indexOf(o) });
        this.kB.titrerSelv(true);
    };

    /* ----- Arket: en tabel med A og B ----------------------------------------------------------- */
    P.arkHTML = function () {
        if (this.spil || !this.arkR.length) return "";
        var r = this.arkR, tal = H.tal, kB = this.kB, f = this.f, mig = this;
        function har(k) { return r.indexOf(k) >= 0 || r.indexOf(k + "?") >= 0; }
        function spm(k) { return r.indexOf(k + "?") >= 0; }
        var VB = kB.aflaes(), h = '<table class="fejl-tabel"><tr><th></th><th>Kolbe A</th><th>Kolbe B</th></tr>';
        h += "<tr><td>Forbrug</td><td>" + tal("V", "9,60 mL", false) + "</td><td>" + (har("B") ? tal("V", D.to(VB) + " mL", spm("B"), "B") : '<span class="fejl-tom">ikke titreret</span>') + "</td></tr>";
        if (har("pA")) {
            h += "<tr><td>Masse&shy;procent</td><td>" + tal("p", D.bet(f.pA) + " %", false) + "</td><td>" + tal("p", D.bet(mig.procent(VB, mig.proeveMasse())) + " %", spm("pB"), "pB") + "</td></tr>";
        }
        return h + "</table>";
    };

    /* ----- Steder -------------------------------------------------------------------------------- */
    P.hvad = function (pt) {
        if (this.spil) {
            if (H.inden(pt, Tg.haneSted(this.bgS), 6)) return "hane";
            if (H.inden(pt, this.knap, 6)) return "draabe";
            if (H.inden(pt, this.sted("kolbe"), 0)) return "kolbe";
            return null;
        }
        if (H.inden(pt, Tg.haneSted(this.bgB), 6)) return "haneB";
        return null;
    };
    P.sted = function (id) {
        if (id === "haneB") return Tg.haneSted(this.bgB);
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
            this.kA.opdater(dt);
            this.kB.opdater(dt);
        }
        this.ark.saet(this.arkHTML());
    };

    P.tegn = function (ctx, tid, over) {
        if (this.spil) { this.tegnSpil(ctx, tid, over); return; }
        var o = this.opg, mig = this;
        if (!o) return;
        [["A", this.kA, XA, this.bgA, D.A], ["B", this.kB, XB, this.bgB, o.B]].forEach(function (x) {
            var navn = x[0], k = x[1], cx = x[2], bg = x[3], c = x[4];
            Tg.stativ(ctx, cx - 140, 6, BORD, 58, cx);
            k.tegnBuret(ctx, { haneLys: navn === "B" && over === "haneB", foer: navn === "B" ? 9.60 : null });
            if (navn === "B") H.tekst(ctx, "A", cx - 26, bg.y(9.60), 15, "#f5dd8a", "right", "600");
            Tg.etiket(ctx, cx + 116, 236, c.linjer, navn, 172);
            if (navn === "B" && c.spild) mig.kruemmer(ctx, cx + 150, BORD);
            k.tegn(ctx, tid, {});
        });
    };

    /* Lidt spildt chips paa bordet ved kolbe B */
    P.kruemmer = function (ctx, x, y) {
        var r = Tg.froe(9);
        ctx.save();
        for (var i = 0; i < 7; i++) {
            ctx.fillStyle = "#f0cd6a";
            ctx.strokeStyle = "#a9801c";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(x + (r() - 0.5) * 60, y - 3 - r() * 4, 6 + r() * 5, 3 + r() * 2, r() * 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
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
