/* =====================================================================
   sim_logd.js - fane 2: Log D (forsoeg og begreb, runde T31)

   Bogens figur b8-opg-4-former (opgave B8.3.5) gjort levende: to
   skilletragte med den samme syre. I tragt A har vandlaget lav pH, i
   tragt B hoej pH. Kuglerne staar direkte i glassene, fordi de to tragte
   skal sammenlignes (R22): S er den uladede syreform (graa, som i bogens
   b8-membran), B⁻ den ladede baseform (blaa med gloed).
     Tragt A: 10 S i octan-1-ol og 1 S i vandet
     Tragt B: 10 S i octan-1-ol, 1 S og 9 B⁻ i vandet
   Skemaet til hoejre har en kolonne for hver tragt: K_F og log P, D og
   log D (bogens facit: log P = 1 i begge, log D = 1 i A og 0 i B).
   Tragt B og dens kolonne kommer foerst frem i opgave 2 (R13).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, TT = NK.TT;
    var R_KUGLE = 11;
    var ARK = { x: 610, y: 16, b: 578 };
    var INDHOLD = {
        A: { o: ["S", "S", "S", "S", "S", "S", "S", "S", "S", "S"], v: ["S"] },
        B: { o: ["S", "S", "S", "S", "S", "S", "S", "S", "S", "S"], v: ["S", "B^-", "B^-", "B^-", "B^-", "B^-", "B^-", "B^-", "B^-", "B^-"] }
    };

    function Sim() {
        this.bordY = 392;
        this.K = { A: TT.kasse(4, -34, 230, 426, true), B: TT.kasse(300, -34, 230, 426, true) };
        this.koe = new H.Koe();
        var mig = this;
        this.plads = {};
        ["A", "B"].forEach(function (t) {
            var k = mig.K[t];
            mig.plads[t] = { o: TT.pladser(k, "o", 10, R_KUGLE), v: TT.pladser(k, "v", 10, R_KUGLE) };
        });
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, ARK.x, ARK.y, ARK.b); };

    P.nulstilVis = function () {
        this.koe.tom();
        this.visB = false;
        this.rystet = { A: false, B: false };
        this.vinkel = { A: 0, B: 0 };
        this.blandet = { A: 0, B: 0 };
        this.fade = { A: 1, B: 1 };
        this.a = {};          /* skemaets felter: undefined, "spm" eller true */
        this.gul = null;      /* { t: "A", lag: "v" }: det, eleven skal se paa */
        this.para = false;
    };
    P.nulstil = function (nr) {
        this.nulstilVis();
        if (nr >= 1) { this.rystet.A = true; this.a = { kfA: true, logpA: true, dA: true, logdA: true }; this.visB = true; }
        if (nr >= 2) { this.rystet.B = true; this.a = { kfA: true, logpA: true, dA: true, logdA: true, kfB: true, logpB: true, dB: true, logdB: true }; }
    };
    P.saetOp = function (nr) {
        this.nulstil(Math.min(2, nr + 1));
        if (nr === 2) this.para = true;
    };
    P.friStart = function () { this.nulstil(2); };

    P.iGang = function () { return this.koe.gang(); };

    /* Rystningen som paa fane 1. Kuglerne kommer frem, naar lagene har skilt sig */
    P.ryst = function (t) {
        if (this.koe.gang()) return;
        var mig = this;
        this.rystet[t] = false;
        this.koe.paa(1.8, function (u, x) {
            mig.vinkel[t] = 0.2 * Math.sin(x * Math.PI * 2 * 3) * Math.sin(x * Math.PI);
            mig.blandet[t] = Math.min(1, x * 3);
        }).paa(0.9, function (u) {
            mig.vinkel[t] = 0;
            mig.blandet[t] = 1 - u;
        }, null, function () { mig.rystet[t] = true; mig.fade[t] = 0; })
            .paa(0.7, function (u) { mig.fade[t] = u; });
    };
    P.klik = function (id) {
        if (id === "tragtA") this.ryst("A");
        if (id === "tragtB" && this.visB) this.ryst("B");
    };

    /* ----- Steder -------------------------------------------------------------------- */
    P.hvad = function (pt) {
        if (H.inden(pt, TT.glas(this.K.A), 4)) return "tragtA";
        if (this.visB && H.inden(pt, TT.glas(this.K.B), 4)) return "tragtB";
        return null;
    };
    P.sted = function (id) {
        if (id === "tragtA") return TT.glas(this.K.A);
        if (id === "tragtB") return TT.glas(this.K.B);
        if (this.ark && this.ark.find(id)) return this.motor.domSted(this.ark.find(id));
        return null;
    };

    /* ----- Skemaet ------------------------------------------------------------------- */
    P.arkHTML = function () {
        var a = this.a, tal = H.tal, KF = H.KF, mig = this;
        if (!a.kfA && !a.dA) return "";
        function celle(id, tekst, kl) { return a[id] ? tal(kl, tekst, a[id] === "spm", id) : ""; }
        var kolB = this.visB;
        var h = '<table class="sb84-tabel"><tr><th></th><th>Tragt A<br><span>lav pH</span></th>' + (kolB ? "<th>Tragt B<br><span>høj pH</span></th>" : "") + "</tr>";
        if (a.kfA) {
            h += "<tr><td>" + KF + " = " + H.broek("[S]<sub>octanol</sub>", "[S]<sub>vand</sub>") + "</td><td>" + H.broek("10", "1") + " = 10</td>" +
                (kolB ? "<td>" + (a.kfB ? H.broek("10", "1") + " = 10" : "") + "</td>" : "") + "</tr>";
            h += "<tr><td>" + H.logP + " = log " + KF + "</td><td>" + celle("logpA", "1", "l") + "</td>" + (kolB ? "<td>" + celle("logpB", "1", "l") + "</td>" : "") + "</tr>";
        }
        if (a.dA) {
            h += "<tr><td><i>D</i> = " + H.broek("[S]<sub>octanol</sub>", "[S]<sub>vand</sub> + [B]<sub>vand</sub>") + "</td><td>" + H.broek("10", "1 + 0") + " = 10</td>" +
                (kolB ? "<td>" + (a.dB ? H.broek("10", "1 + 9") + " = " + celle("dB", "1", "k") : "") + "</td>" : "") + "</tr>";
            h += "<tr><td>" + H.logD + "</td><td>" + celle("logdA", "1", "l") + "</td>" + (kolB ? "<td>" + celle("logdB", "0", "l") + "</td>" : "") + "</tr>";
        }
        h += "</table>";
        void mig;
        return h;
    };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        if (this.ark) this.ark.saet(this.arkHTML());
    };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.kugler = function (t) {
        /* Foer rystningen staar der ingen kugler: kortet siger, hvad der er i tragten */
        if (!this.rystet[t]) return [];
        var ud = [], pl = this.plads[t], f = this.fade[t];
        INDHOLD[t].o.forEach(function (form, i) { ud.push({ u: pl.o[i].u, v: pl.o[i].v, r: R_KUGLE, form: form, alfa: f }); });
        INDHOLD[t].v.forEach(function (form, i) { ud.push({ u: pl.v[i].u, v: pl.v[i].v, r: R_KUGLE, form: form, alfa: f }); });
        return ud;
    };

    P.tegn = function (ctx, tid, over) {
        var mig = this;
        ["A", "B"].forEach(function (t) {
            if (t === "B" && !mig.visB) return;
            var k = mig.K[t];
            /* Kuglernes radius er i skaermens enheder: tegn() ganger med k.s, saa del med den her */
            var kug = mig.kugler(t).map(function (q) { q.r = R_KUGLE / k.s; return q; });
            TT.tegn(ctx, k, { vinkel: mig.vinkel[t], blandet: mig.blandet[t], navne: true, kugler: kug, ph: null });
            if (over === "tragt" + t) { var g = TT.glas(k); H.over(ctx, g.x, g.y, g.b, g.h); }
            /* Navnet til hoejre for halsen, over glassets skulder, og pH under navnet til hoejre for glasset */
            var x = TT.X(k, 128);
            H.skilt(ctx, "Tragt " + t, x + 46, TT.Y(k, 26), 17, null, 1, "700");
            H.tekst(ctx, t === "A" ? "lav pH" : "høj pH", TT.X(k, TT.TR.midt + TT.TR.r(140) + 14), TT.Y(k, TT.TR.graense + 92), 16, TT.NAVN.VAND, "left", "700");
            if (mig.gul && mig.gul.t === t && mig.rystet[t] && !mig.koe.gang()) {
                var l = TT.lag(k, mig.gul.lag);
                H.gulKant(ctx, l.x, l.y, l.b, l.h, 10);
            }
        });
    };

    NK.SimLogD = Sim;
}());
