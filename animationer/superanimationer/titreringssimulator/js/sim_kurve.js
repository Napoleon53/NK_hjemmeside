/* =====================================================================
   sim_kurve.js - fane 1: Titrerkurven (forsoeg og begreb, runde T30)

   Bogens figur b6-titrerkurve (B6.6) gjort levende: 25,0 mL 0,100 M
   ethansyre titreres med 0,100 M natriumhydroxid i fire skridt (0, 12,5,
   25,0 og 30,0 mL). Kurven tegnes, mens hanen loeber, og punkterne 1-4
   kommer frem med pH som i bogen. Luppen ved baegerglasset viser
   partiklerne som piller med formlen indeni (R22): 8 CH₃COOH foer start,
   4 + 4 i halvaekvivalenspunktet, 8 CH₃COO⁻ i aekvivalenspunktet og 8
   CH₃COO⁻ + 2 OH⁻ ved 30,0 mL (bogens figur har 2 OH⁻ ved 30 mL).
   Svarene om omraaderne flyver ned paa skiltet ved hvert punkt (R13).
   Runde T30b (6. dec.): pH = pKₛ staar ikke ved punkt 2 fra start. Opgaven
   "Pufferligningen" bygger den op paa et lille ark over kurven:
   pufferligningen, broeken = 1, log(1) = 0, og til sidst pH = pKₛ.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, T = NK.Tit, H = NK.Hj;
    var LUP = { x: 447, y: 262, r: 120 };
    var GRAF = { x: 580, y: 8, b: 612, h: 384, Vmaks: 40, Vtrin: 5, xtitel: "Tilsat 0,100 M NaOH / mL" };
    /* Punkterne fra bogen og skiltenes plads (dx, dy fra punktet) */
    var PUNKT = [
        { V: 0, nr: 1, tekst: "pH 2,88", dx: 24, dy: 4 },
        { V: 12.5, nr: 2, tekst: "pH = pKₛ = 4,76", dx: 20, dy: 26 },
        { V: 25, nr: 3, tekst: "pH 8,73", dx: 22, dy: 0 },
        { V: 30, nr: 4, tekst: "pH 11,96", dx: 0, dy: 34 }
    ];
    var OMR = ["kun den svage syre", "et puffersystem", "kun den svage base", "overskud af OH⁻"];

    /* Opgaverne: 0 Foer titreringen, 1 Puffersystemet, 2 Pufferligningen,
       3 Aekvivalenspunktet, 4 Efter aekvivalenspunktet */
    var V_FRA = [0, 0, 12.5, 12.5, 25], V_TIL = [0, 12.5, 12.5, 25, 30];
    var N_FRA = [0, 1, 2, 2, 3], N_TIL = [1, 2, 2, 3, 4];

    function SimKurve() {
        this.bordY = T.BORDY;
        this.op = new T.Opstilling(T.ops(T.STOF.ethansyre, 0.100, 25.0, T.STOF.naoh, 0.100, 40),
            T.IND.ingen, { titrator: ["NaOH", "0,100 M"], proeve: ["CH₃COOH", "0,100 M"] });
        this.graf = new T.Graf(GRAF);
        this.tid = 0;
        this.nulstilVis();
    }
    var P = SimKurve.prototype;

    P.nulstilVis = function () {
        this.vist = [false, false, false, false];     /* punkterne */
        this.omr = [false, false, false, false];      /* skiltene er udfyldt */
        this.spm = -1;                                 /* skiltet med "?" */
        this.lupVis = false;
        this.pH0 = false;
        this.fri = false;
        this.pKs = false;                              /* punkt 2 viser "pH = pKₛ = 4,76" */
        this.spmPKs = false;                           /* punkt 2 viser "?" */
        this.puf = 0;                                  /* arket med pufferligningen, trin 0-6 */
    };

    /* Arket staar oeverst til hoejre paa kurvepapiret, hvor kurven foerst kommer efter 25 mL.
       Det vises kun i opgaven Pufferligningen */
    P.byg = function (lag) {
        this.ark = new H.Ark(lag, this.graf.px + this.graf.pb - 296, this.graf.py + 6, 290);
        this.ark.e.classList.add("tit-puf");
    };

    /* Hvert opgavenummer begynder med scenen, som den forrige opgave sluttede */
    P.nulstil = function (nr) {
        this.nulstilVis();
        this.op.hop(V_FRA[nr] || 0);
        for (var i = 0; i < N_FRA[nr]; i++) { this.vist[i] = true; this.omr[i] = true; }
        this.lupVis = nr > 0;
        this.pH0 = nr > 0;
        this.pKs = nr >= 3;
        this.sidst = null;
    };
    P.saetOp = function (nr) {
        /* Opgaven er loest: alt fremme */
        this.op.hop(V_TIL[nr]);
        for (var i = 0; i < N_TIL[nr]; i++) { this.vist[i] = true; this.omr[i] = true; }
        this.lupVis = true; this.pH0 = true; this.spm = -1;
        this.pKs = nr >= 2; this.spmPKs = false;
        this.puf = nr === 2 ? 6 : 0;
    };
    P.friStart = function () {
        this.nulstilVis();
        this.fri = true;
        this.op.hop(0);
        this.lupVis = true; this.pH0 = true; this.pKs = true;
        this.vist = [true, true, true, true]; this.omr = [true, true, true, true];
    };

    P.iGang = function () { return this.op.iGang(); };

    /* ----- Handlingerne ---------------------------------------------------------- */
    P.maalPH = function () { this.pH0 = true; this.lupVis = true; this.vist[0] = true; };
    P.til = function (V) {
        this.sidst = { fra: this.op.V(), til: V };
        this.op.koerTil(V);
    };
    P.naaet = function (V) { return Math.abs(this.op.V() - V) < 1e-6 && !this.op.iGang(); };
    P.seIgen = function () {
        var s = this.sidst;
        if (!s || this.op.iGang()) return;
        this.op.hop(s.fra);
        this.op.koerTil(s.til);
    };
    P.klik = function (id) {
        if (id === "phmeter") this.maalPH();
        else if (id === "hane") {
            if (this.fri) { var V = Math.min(40, Math.round((this.op.V() + 2.5) * 10) / 10); if (this.op.V() >= 40) this.op.hop(0); else this.til(V); }
        }
    };

    /* ----- Steder ------------------------------------------------------------------- */
    P.hvad = function (pt) {
        if (H.inden(pt, T.HANE, 4)) return "hane";
        if (H.inden(pt, T.PHMETER, 4)) return "phmeter";
        return null;
    };
    P.sted = function (id) {
        if (id === "hane") return T.HANE;
        if (id === "phmeter") return T.PHMETER;
        if (id === "pks") return this.pksSted || null;
        if (/^puf_/.test(id)) return this.motor.domSted(this.ark.find(id));
        var m = /^omr(\d)$/.exec(id);
        if (m && this.skilte && this.skilte[+m[1]]) return this.skilte[+m[1]];
        return null;
    };

    /* ----- Hvert billede ------------------------------------------------------------ */
    /* Arket over kurven med pufferligningen, linje for linje */
    P.arkHTML = function () {
        var p = this.puf, I = H.i, tal = H.tal, h;
        if (!p) return "";
        if (p === 1) return H.linje("Ligningen for pH i et puffersystem", tal("p", "", true, "puf_lig"));
        var regn = ["pH = p" + I("K") + "<sub>s</sub> + log" + H.broek("[CH₃COO⁻]", "[CH₃COOH]")];
        if (p >= 3) regn.push("pH = 4,76 + log(" + tal("p", "1", p === 3, "puf_b") + ")");
        if (p >= 5) regn.push("pH = 4,76 + " + tal("p", "0", p === 5, "puf_l") + (p >= 6 ? " = 4,76" : ""));
        h = H.linje("Pufferligningen for ethansyre (pKₛ = 4,76)", regn);
        return h;
    };

    P.opdater = function (dt) {
        this.tid += dt;
        if (this.ark) this.ark.saet(this.arkHTML());
        this.op.opdater(dt);
        /* Punkterne kommer frem, naar hanen er naaet til dem */
        for (var i = 1; i < 4; i++) if (!this.vist[i] && this.naaet(PUNKT[i].V)) this.vist[i] = true;
    };

    /* Partiklerne i luppen ved det volumen, der er tilsat nu */
    P.partikler = function () {
        var V = this.op.V(), nA = Math.round(8 * Math.min(V, 25) / 25), nOH = V > 25 ? Math.round(8 * (V - 25) / 25) : 0, l = [], i;
        for (i = 0; i < 8; i++) l.push(i < nA ? ["A", "CH₃COO⁻"] : ["HA", "CH₃COOH"]);
        for (i = 0; i < Math.min(2, nOH); i++) l.push(["OH", "OH⁻"]);
        return l;
    };

    P.tegn = function (ctx, tid, over) {
        var g = this.graf, mig = this, i;
        this.op.tegn(ctx, { udenPH: !this.pH0, haneLys: over === "hane" });
        if (over === "phmeter") {
            ctx.save(); ctx.strokeStyle = "rgba(242,197,61,0.5)"; ctx.lineWidth = 2;
            NK.Opgavemotor.rundt(ctx, T.PHMETER.x, T.PHMETER.y, T.PHMETER.b, T.PHMETER.h, 8); ctx.stroke(); ctx.restore();
        }
        if (this.lupVis) {
            H.kegle(ctx, T.LUPFRA.x, T.LUPFRA.y, LUP.x, LUP.y, LUP.r);
            T.lup(ctx, LUP.x, LUP.y, LUP.r, this.partikler(), this.tid);
        }
        /* Kurven */
        g.papir(ctx);
        if (this.pH0) g.kurve(ctx, this.op.bord.punkter);
        this.skilte = [];
        PUNKT.forEach(function (p, j) {
            if (!mig.vist[j]) return;
            var pH = j === 0 ? 2.88 : (j === 1 ? 4.76 : (j === 2 ? 8.73 : 11.96));
            var tekst = j === 1 && !mig.pKs ? "pH 4,76" : p.tekst;
            if (j === 1) g.stiplet(ctx, p.V, pH, true, true);
            if (j === 2) g.stiplet(ctx, p.V, pH, true, false);
            var q = g.punkt(ctx, p.V, pH, mig.spm === j);
            var x = q.x + p.dx, y = q.y + p.dy;
            if (j === 3) { x = q.x - 4; y = q.y + 22; }   /* 12. dec. 2026: "overskud af OH⁻" ramte papirets kant */
            g.nr(ctx, x + 12, y, p.nr);
            if (j === 1 && mig.spmPKs) {
                H.spmFelt(ctx, x + 28, y - 13, 150, 26, 17);
                mig.pksSted = { x: x + 28, y: y - 13, b: 150, h: 26 };
            } else T.papirTekst(ctx, tekst, x + 30, y + 1, 16, "#1d2433", "left", "600");
            /* Skiltet med omraadet under teksten */
            var sy = y + 26, sx = x;
            if (mig.omr[j]) mig.skilte[j] = T.papirTekst(ctx, OMR[j], sx + 4, sy, 15, "#0f5f57", "left", "600");
            else if (mig.spm === j) {
                H.spmFelt(ctx, sx + 2, sy - 13, 150, 26, 17);
                mig.skilte[j] = { x: sx + 2, y: sy - 13, b: 150, h: 26 };
            }
        });
        if (this.vist[1] || this.vist[2]) {
            if (this.vist[1]) T.papirTekst(ctx, "12,5 mL", g.X(12.5) + 6, g.py + g.ph - 12, 14, "#1d2433", "left", "500");
            if (this.vist[2]) T.papirTekst(ctx, "25,0 mL", g.X(25) - 6, g.py + g.ph - 12, 14, "#1d2433", "right", "500");
        }
        void i;
    };

    NK.SimKurve = SimKurve;
}());
