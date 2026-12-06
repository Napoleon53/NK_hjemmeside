/* =====================================================================
   sim_regn.js - fane 4: Beregn log D (regning, runde T31)

   Bogens eksempel "Log D for acetylsalicylsyre" (mavesækken pH 1,5 og
   blodet pH 7,4) og tilnaermelsen for amfetamin i blodet (−0,7), regnet
   trin for trin. Til venstre et kort med stoffet (strukturformel, syre
   eller base, log P og pKₛ), i midten kroppens tre steder med pH og
   log D, og til hoejre arket, hvor beregningen vokser linje for linje
   (R13, R24). Et klik paa et sted vaelger det.

   Opgaverne:
     0  acetylsalicylsyre i blodet (formlen for en syre)        −2,7
     1  acetylsalicylsyre i mavesækken (formlen, log D = log P)   1,2
     2  amfetamin i blodet med tilnaermelsen (bogens eksempel)   −0,7
     3  ibuprofen i tyndtarmen (pH 6,5, ikke bogens opgavetal)     1,9
     4  udfordring: ved hvilken pH er log D = 0 for
        acetylsalicylsyre? Den fulde formel loest med CAS giver 4,67;
        tilnaermelsen maa ikke bruges, for pH ligger kun 1,2 fra pKs
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, M = NK.Model, ST = NK.Struktur, F = H.FARVE;
    var KORT = { x: 8, y: 8, b: 300, h: 384 };
    var STED = { x: 322, y: 8, b: 262, h: 118, mellem: 15 };
    var ARK = { x: 600, y: 12, b: 590 };
    var MOL = { asa: "asaHA", amf: "amfB", ibu: "ibu" };
    var STOF_I = ["asa", "asa", "amf", "ibu", "asa"];
    var VAERDI = { asa: { mave: "1,2", blod: "−2,7" }, amf: { blod: "−0,7" }, ibu: { tarm: "1,9" } };

    function Sim() {
        this.bordY = 392;
        this.boks = {};
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, ARK.x, ARK.y, ARK.b); };

    P.st = function () { return M.STOF[this.stof]; };

    P.nulstil = function (nr) {
        this.opg = nr;
        this.stof = STOF_I[nr] || "asa";
        this.aktiv = null;
        this.a = {};
        this.res = { asa: {}, amf: {}, ibu: {} };
        /* Resultaterne fra opgaverne foer staar paa stedernes kort */
        if (nr >= 1) this.res.asa.blod = true;
        if (nr >= 2) this.res.asa.mave = true;
        if (nr >= 4) { this.res.amf.blod = true; this.res.ibu.tarm = true; }
        /* Formlen for en syre er kendt fra opgave 1 */
        if (nr === 1 || nr === 3) this.a = { formel: true };
    };
    P.saetOp = function (nr) {
        this.nulstil(nr);
        if (nr === 0) { this.aktiv = "blod"; this.a = { formel: true, eks: true, logd: true }; this.res.asa.blod = true; }
        if (nr === 1) { this.aktiv = "mave"; this.a = { formel: true, eks: true, logd: true }; this.res.asa.mave = true; }
        if (nr === 2) { this.aktiv = "blod"; this.a = { afst: true, tiln: true, logd: true }; this.res.amf.blod = true; }
        if (nr === 3) { this.aktiv = "tarm"; this.a = { formel: true, logd: true }; this.res.ibu.tarm = true; }
        if (nr === 4) { this.a = { d0: true, formel: true, ind: true, ph0: true }; }
    };
    P.friStart = function () { this.saetOp(3); };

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
    var FORMEL = {
        syre: LOGD + " = " + LOGP + " − log(1 + 10" + sup("pH − " + PKS) + ")",
        base: LOGD + " = " + LOGP + " − log(1 + 10" + sup(PKS + " − pH") + ")"
    };
    var TILN = {
        syre: LOGD + " ≈ " + LOGP + " − (pH − " + PKS + ")",
        base: LOGD + " ≈ " + LOGP + " − (" + PKS + " − pH)"
    };
    P.arkHTML = function () {
        var a = this.a, tal = H.tal, st = this.st(), h = "", nr = this.opg;
        var sted = this.aktiv ? M.sted(this.aktiv) : null, i = sted ? (sted.id === "mave" ? "i mavesækken" : (sted.id === "tarm" ? "i tyndtarmen" : "i blodet")) : "";
        var k = H.k, pH = sted ? k(sted.pH, 1) : "", lp = k(st.logP, 1), pk = k(st.pKs, 1);
        if (nr <= 1 || nr === 3) {
            if (a.formel) h += H.linje("Formlen for log *D* for en syre", FORMEL.syre);
            if (a.eks) h += H.linje("Eksponenten " + i, "pH − " + PKS + " = " + pH + " − " + pk + " = " + tal("p", nr === 0 ? "3,9" : "−2,0", a.eks === "spm", "eks"));
            if (a.logd) {
                var eks = nr === 0 ? "3,9" : (nr === 1 ? "−2,0" : pH + " − " + pk);
                h += H.linje("Log *D* " + i, LOGD + " = " + lp + " − log(1 + 10" + sup(eks) + ") = " + tal("l", VAERDI[this.stof][sted.id], a.logd === "spm", "logd"));
            }
        }
        if (nr === 2) {
            if (a.afst) h += H.linje("Afstanden mellem pKₛ og pH " + i, PKS + " − pH = " + pk + " − " + pH + " = " + tal("p", "2,5", a.afst === "spm", "afst"));
            if (a.tiln) h += H.linje("Tilnærmelsen for en base, der er næsten helt ladet", TILN.base);
            if (a.logd) h += H.linje("Log *D* " + i, LOGD + " ≈ " + lp + " − 2,5 = " + tal("l", "−0,7", a.logd === "spm", "logd"));
        }
        if (nr === 4) {
            if (a.d0) h += H.linje("Når log *D* = 0, er fordelingsforholdet", "<i>D</i> = 10" + sup("0") + " = " + tal("k", "1", a.d0 === "spm", "d0"));
            if (a.formel) h += H.linje("Formlen for log *D* for en syre", FORMEL.syre);
            if (a.ind) h += H.linje("Log *D* = 0 og tallene for acetylsalicylsyre sat ind", "0 = " + lp + " − log(1 + 10" + sup("pH − " + pk) + ")");
            if (a.ph0) h += H.linje("Den pH, hvor log *D* = 0", "pH = " + tal("p", "4,7", a.ph0 === "spm", "ph0"));
        }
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
        var aktiv = this.aktiv === s.id, res = this.res[this.stof][s.id];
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
        if (res === true) H.skilt(ctx, "log *D* = " + VAERDI[this.stof][s.id], k.x + k.b / 2, k.y + 80, 19, "god", 1);
    };

    NK.SimRegn = Sim;
}());
