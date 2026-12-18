/* =====================================================================
   sim_regn.js - udfordringen Beregn log D paa fane 3 (regning)

   Indtil 18. dec. 2026 var det fane 4 med fem opgaver. Bogens B8.2 har
   siden 13. dec. kun formlen i udfordringsopgaven B8.2.12 (formlen for en
   base, amfetamin), saa beregningen er nu én udfordring sidst paa fane 3:
   amfetamin i tyndtarmen ved pH 6,5 (ikke blandt opgavens pH-vaerdier),
   log D = 1,8 − log(1 + 10^3,4) = −1,6.

   Til venstre et kort med stoffet (strukturformel, base, log P og pKₛ),
   i midten kroppens tre steder med pH, og til hoejre arket, hvor
   beregningen vokser linje for linje (R13, R24). Et klik paa et sted
   vaelger det.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, M = NK.Model, ST = NK.StofTegning, F = H.FARVE;
    var KORT = { x: 8, y: 8, b: 300, h: 384 };
    var STED = { x: 322, y: 8, b: 262, h: 118, mellem: 15 };
    var ARK = { x: 600, y: 12, b: 590 };
    var MOL = { amf: "amfB" };
    var VAERDI = { tarm: "−1,6" };

    function Sim() {
        this.bordY = 392;
        this.boks = {};
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, ARK.x, ARK.y, ARK.b); };

    P.st = function () { return M.STOF[this.stof]; };

    P.nulstil = function () {
        this.stof = "amf";
        this.aktiv = null;
        this.a = {};          /* arkets linjer: formel, eks, logd (undefined, "spm" eller true) */
        this.res = {};        /* de steder, log D er beregnet for */
    };
    P.saetOp = function () {
        this.nulstil();
        this.aktiv = "tarm";
        this.a = { formel: true, eks: true, logd: true };
        this.res.tarm = true;
    };
    P.friStart = function () { this.saetOp(); };

    P.iGang = function () { return false; };

    P.klik = function (id) {
        var m = /^sted_(\w+)$/.exec(id || "");
        if (m) this.aktiv = m[1];
    };

    /* ----- Steder ---------------------------------------------------------------------- */
    P.stedKasse = function (i) { return { x: STED.x, y: STED.y + i * (STED.h + STED.mellem), b: STED.b, h: STED.h }; };
    P.hvad = function (pt) {
        for (var i = 0; i < M.STEDER.length; i++) if (H.inden(pt, this.stedKasse(i), 0)) return "sted_" + M.STEDER[i].id;
        return null;
    };
    P.sted = function (id) {
        var m = /^sted_(\w+)$/.exec(id || "");
        if (m) { for (var i = 0; i < M.STEDER.length; i++) if (M.STEDER[i].id === m[1]) return this.stedKasse(i); }
        if (this.ark && this.ark.find(id)) return this.motor.domSted(this.ark.find(id));
        return null;
    };

    /* ----- Arket ----------------------------------------------------------------------- */
    var LOGD = H.logD, LOGP = H.logP, PKS = H.pKs;
    function sup(s) { return "<sup>" + s + "</sup>"; }
    var FORMEL = LOGD + " = " + LOGP + " − log(1 + 10" + sup(PKS + " − pH") + ")";
    P.arkHTML = function () {
        var a = this.a, tal = H.tal, st = this.st(), h = "", k = H.k;
        var pH = k(M.sted("tarm").pH, 1), lp = k(st.logP, 1), pk = k(st.pKs, 1);
        if (a.formel) h += H.linje("Formlen for log *D* for en base", FORMEL);
        if (a.eks) h += H.linje("Eksponenten i tyndtarmen", PKS + " − pH = " + pk + " − " + pH + " = " + tal("p", "3,4", a.eks === "spm", "eks"));
        if (a.logd) h += H.linje("Log *D* i tyndtarmen", LOGD + " = " + lp + " − log(1 + 10" + sup("3,4") + ") = " + tal("l", VAERDI.tarm, a.logd === "spm", "logd"));
        return h;
    };

    P.opdater = function () { if (this.ark) this.ark.saet(this.arkHTML()); };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        this.tegnStof(ctx);
        var mig = this;
        M.STEDER.forEach(function (s, i) { mig.tegnSted(ctx, s, mig.stedKasse(i), over === "sted_" + s.id); });
    };

    P.tegnStof = function (ctx) {
        var st = this.st(), x = KORT.x, y = KORT.y, b = KORT.b, cx = x + b / 2;
        H.papir(ctx, x, y, b, KORT.h);
        H.tekst(ctx, st.navn, cx, y + 30, 22, F.TEKST, "center", "600");
        var L = ST.passendeL(ctx, MOL[this.stof], b - 34, 176, 30);
        ST.tegn(ctx, MOL[this.stof], cx, y + 58 + 88, L);
        var syre = st.slags === "syre";
        H.skilt(ctx, syre ? "en syre" : "en base", cx, y + 262, 17, null, 1, "600");
        H.formel(ctx, "log *P* = " + H.k(st.logP, 1), cx, y + 306, 20, F.TEKST, "center", "600");
        H.formel(ctx, "p*K*_s = " + H.k(st.pKs, 1), cx, y + 344, 20, F.TEKST, "center", "600");
    };

    P.tegnSted = function (ctx, s, k, over) {
        var aktiv = this.aktiv === s.id, res = this.res[s.id];
        H.papir(ctx, k.x, k.y, k.b, k.h);
        if (aktiv) {
            ctx.save();
            ctx.strokeStyle = "#2b7d51";
            ctx.lineWidth = 3.5;
            H.rundt(ctx, k.x, k.y, k.b, k.h, 12);
            ctx.stroke();
            ctx.restore();
        }
        if (over) H.over(ctx, k.x - 3, k.y - 3, k.b + 6, k.h + 6);
        H.tekst(ctx, s.Navn, k.x + 20, k.y + 30, 20, F.TEKST, "left", "600");
        H.tekst(ctx, "pH " + H.k(s.pH, 1), k.x + k.b - 20, k.y + 30, 18, F.VAND, "right", "600");
        if (res === true) H.skilt(ctx, "log *D* = " + VAERDI[s.id], k.x + k.b / 2, k.y + 80, 19, "god", 1);
    };

    NK.SimRegn = Sim;
}());
