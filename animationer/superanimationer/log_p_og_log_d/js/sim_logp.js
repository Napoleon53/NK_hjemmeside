/* =====================================================================
   sim_logp.js - fane 1: Log P (forsoeg og begreb, runde T31)

   Bogens figur b8-fordeling-octanol gjort levende: skilletragten i
   stativet med octan-1-ol over vand, luppen ved graensen mellem lagene og
   arket "Fordelingskonstanten" til hoejre. Foer rystningen er laegemidlet
   opløst i vandet. Et klik paa tragten ryster den, og bagefter er der 10
   kugler i octan-1-ol og 1 i vandet (1 kugle = 0,0010 M), som i bogen.
   Arket vokser linje for linje: [stof i octanol], [stof i vand], K_F og
   log P (R13, R24).

   Opgave 4 (stof X): to kort med strukturformlerne for glucose og
   ibuprofen (opgave B8.3.1 og B8.3.4). Stof X gaar helt over i octan-1-ol.

   Fri leg: log P-skalaen fra bogen (b8-logp-skala) staar til hoejre, og
   et klik paa et stof paa skalaen fylder tragten med det stof.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, TT = NK.TT, M = NK.Model, ST = NK.StofTegning;
    var N = 11;
    var ARK = { x: 690, y: 18, b: 494 };
    var KORT = [{ id: "glu", x: 690, navn: "Glucose", mol: "glu" }, { id: "ibu", x: 944, navn: "Ibuprofen", mol: "ibu" }];
    var KORT_Y = 18, KORT_B = 240, KORT_H = 236;
    /* Log P-skalaen i fri leg: x fra log P −4 til 6 */
    var SK = { x0: 724, x1: 1150, y: 250 };
    var SK_STOF = ["glu", "para", "laeg", "asa", "ibu"];
    var SK_NIV = { glu: 0, para: 0, laeg: 1, asa: 2, ibu: 0 };      /* skiltenes hoejde, saa de ikke overlapper */

    function Sim() {
        this.bordY = 392;
        this.K = TT.kasse(8, 6, 244, 386, true);
        this.lup = new TT.Lup(488, 200, 146, 17);
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil(0);
    }
    var P = Sim.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, ARK.x, ARK.y, ARK.b); };

    P.stofData = function () {
        if (this.stof === "x") return { navn: "Stof X", logP: 4, slags: "neutral" };
        var s = M.STOF[this.stof];
        return { navn: s.navn, logP: s.logP, slags: "neutral" };
    };
    P.maal = function () { return M.fordeling(this.stofData(), null, N); };

    P.nulstilVis = function () {
        this.koe.tom();
        this.lup.ryster = false;
        this.lup.blandet = 0;
        this.vinkel = 0;
        this.blandet = 0;
        this.stof = "laeg";
        this.rystet = false;
        this.a = {};              /* arkets linjer: undefined, "spm" eller true */
        this.gul = null;          /* den halvdel af luppen, der skal taelles i */
        this.kort = false;        /* kortene med glucose og ibuprofen */
        this.xValgt = false;
        this.logP4 = false;
        this.fri = false;
        this.lup.saet({ o: {}, v: { X: N } }, true);
    };

    /* Hver opgave begynder, som den forrige sluttede */
    P.nulstil = function (nr) {
        this.nulstilVis();
        if (nr === 1) { this.lup.saet(this.maal(), true); this.rystet = true; }
        if (nr === 2) { this.lup.saet(this.maal(), true); this.rystet = true; this.a = { skala: true, coct: true, cvand: true, kf: true }; }
        if (nr === 3) { this.stof = "x"; this.kort = true; this.lup.saet({ o: {}, v: { X: N } }, true); }
    };
    P.saetOp = function (nr) {
        this.nulstil(nr);
        if (nr === 3) this.stof = "x";
        this.lup.saet(this.maal(), true);
        this.rystet = true;
        if (nr === 1) this.a = { skala: true, coct: true, cvand: true, kf: true };
        if (nr === 2) this.a = { skala: true, coct: true, cvand: true, kf: true, logp: true };
        if (nr === 3) { this.xValgt = true; this.logP4 = true; }
    };
    P.friStart = function () {
        this.nulstilVis();
        this.fri = true;
    };

    P.iGang = function () { return this.koe.gang() || !this.lup.iRo(); };

    /* ----- Rystningen ---------------------------------------------------------------
       Tragten vippes frem og tilbage, lagene blandes, og kuglerne vandrer frit i luppen.
       Bagefter skilles lagene igen, og kuglerne finder deres plads (ca. 3 sekunder). */
    P.ryst = function () {
        if (this.koe.gang()) return;
        var mig = this, maal = this.maal();
        this.lup.saet({ o: {}, v: { X: N } }, true);
        this.rystet = false;
        this.koe.paa(2.0, function (u, t) {
            mig.vinkel = 0.2 * Math.sin(t * Math.PI * 2 * 3) * Math.sin(t * Math.PI);
            mig.blandet = Math.min(1, t * 3);
            mig.lup.blandet = mig.blandet;
        }, null, function () { mig.lup.ryster = true; })
            .paa(1.0, function (u) {
                mig.vinkel = 0;
                mig.blandet = 1 - u;
                mig.lup.blandet = mig.blandet;
            }, function () { mig.rystet = true; }, function () { mig.lup.ryster = false; mig.lup.saet(maal); });
    };

    P.klik = function (id) {
        if (id === "tragt") this.ryst();
        var m = /^st_(\w+)$/.exec(id || "");
        if (m && !this.koe.gang()) {
            this.stof = m[1];
            this.rystet = false;
            this.lup.saet({ o: {}, v: { X: N } }, true);
        }
    };

    /* ----- Steder -------------------------------------------------------------------- */
    P.skalaX = function (v) { return SK.x0 + (SK.x1 - SK.x0) * (v + 4) / 10; };
    P.hvad = function (pt) {
        if (H.inden(pt, TT.glas(this.K), 4)) return "tragt";
        if (this.fri) {
            for (var i = 0; i < SK_STOF.length; i++) {
                var b = this.skalaBoks(SK_STOF[i]);
                if (H.inden(pt, b, 2)) return "st_" + SK_STOF[i];
            }
        }
        return null;
    };
    P.skalaBoks = function (id) {
        if (this.boks && this.boks[id]) return this.boks[id];
        var x = this.skalaX(M.STOF[id].logP), y = SK.y - 40 - SK_NIV[id] * 36;
        return { x: x - 60, y: y - 15, b: 120, h: 30 };
    };
    P.sted = function (id) {
        if (id === "tragt") return TT.glas(this.K);
        if (this.ark && this.ark.find(id)) return this.motor.domSted(this.ark.find(id));
        return null;
    };

    /* ----- Arket ----------------------------------------------------------------------- */
    P.arkHTML = function () {
        var a = this.a, h = "", tal = H.tal, KF = H.KF;
        if (this.kort || this.fri) return "";
        if (a.skala) h += H.linje("Hver kugle i luppen svarer til", "1 kugle = 0,0010 M");
        if (a.coct) h += H.linje("Koncentrationen i octan-1-ol", "[stof i octanol] = " + tal("c", "0,010 M", a.coct === "spm", "coct"));
        if (a.cvand) h += H.linje("Koncentrationen i vand", "[stof i vand] = " + tal("c", "0,0010 M", a.cvand === "spm", "cvand"));
        if (a.kf) h += H.linje("Fordelingskonstanten",
            KF + " = " + H.broek("[stof i octanol]", "[stof i vand]") + " = " + H.broek("0,010 M", "0,0010 M") + " = " + tal("k", "10", a.kf === "spm", "kf"));
        if (a.logp) h += H.linje("Logaritmen til fordelingskonstanten", H.logP + " = log " + KF + " = log(10) = " + tal("l", "1", a.logp === "spm", "logp"));
        return h;
    };

    P.opdater = function (dt) {
        this.t += dt;
        this.koe.opdater(dt);
        this.lup.opdater(dt);
        if (this.ark) this.ark.saet(this.arkHTML());
    };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var K = this.K, lup = this.lup, mig = this;
        TT.tegn(ctx, K, { vinkel: this.vinkel, blandet: this.blandet, lupPunkt: true });
        if (over === "tragt") { var g = TT.glas(K); H.over(ctx, g.x, g.y, g.b, g.h); }
        TT.lupLinjer(ctx, TT.lupPunkt(K), { cx: lup.cx, cy: lup.cy, R: lup.R });
        lup.tegn(ctx, { gul: this.gul });
        /* Foer rystningen: stoffet er opløst i vandet */
        if (!this.rystet && !this.koe.gang()) {
            var navn = this.stof === "x" ? "Stof X" : this.stofData().navn;
            H.tekst(ctx, navn + " er opløst i vandet", lup.cx, lup.cy - lup.R * 0.42, 17, "#5a4710", "center", "600");
        }
        if (this.kort) this.tegnKort(ctx);
        if (this.fri) this.tegnSkala(ctx, over);
        void mig;
    };

    /* Kortene med glucose og ibuprofen (opgave 4) */
    P.tegnKort = function (ctx) {
        var mig = this;
        KORT.forEach(function (k) {
            var valgt = mig.xValgt && k.id === "ibu", svag = mig.xValgt && k.id !== "ibu";
            ctx.save();
            if (svag) ctx.globalAlpha *= 0.55;
            H.papir(ctx, k.x, KORT_Y, KORT_B, KORT_H);
            if (valgt) {
                ctx.strokeStyle = "#2b7d51";
                ctx.lineWidth = 3.5;
                H.rundt(ctx, k.x, KORT_Y, KORT_B, KORT_H, 12);
                ctx.stroke();
            }
            H.tekst(ctx, k.navn, k.x + KORT_B / 2, KORT_Y + 26, 20, H.FARVE.TEKST, "center", "600");
            var L = ST.passendeL(ctx, k.mol, KORT_B - 30, KORT_H - 104, 30);
            ST.tegn(ctx, k.mol, k.x + KORT_B / 2, KORT_Y + 46 + (KORT_H - 104) / 2, L);
            ctx.restore();
            if (valgt) H.skilt(ctx, "stof X", k.x + KORT_B / 2, KORT_Y + KORT_H - 46, 16, "god");
            if (k.id === "ibu" && mig.logP4) H.formel(ctx, "log *P* = 4,0", k.x + KORT_B / 2, KORT_Y + KORT_H - 16, 17, H.FARVE.TEKST, "center", "600");
            if (k.id === "glu" && mig.logP4) H.formel(ctx, "log *P* = −3,0", k.x + KORT_B / 2, KORT_Y + KORT_H - 16, 17, H.FARVE.TEKST, "center", "600", 0.55);
        });
    };

    /* Log P-skalaen (bogens b8-logp-skala) som vaelger i fri leg */
    P.tegnSkala = function (ctx, over) {
        var mig = this, y = SK.y;
        H.papir(ctx, ARK.x, ARK.y, ARK.b, 330);
        H.tekst(ctx, "Vælg et stof på skalaen, og ryst tragten", ARK.x + ARK.b / 2, ARK.y + 30, 18, H.FARVE.TEKST, "center", "600");
        ctx.save();
        var g = ctx.createLinearGradient(SK.x0, 0, SK.x1, 0);
        g.addColorStop(0, "#7fb0dc"); g.addColorStop(0.5, "#e8e2c4"); g.addColorStop(1, "#e9bd52");
        ctx.fillStyle = g;
        H.rundt(ctx, SK.x0 - 8, y - 8, SK.x1 - SK.x0 + 16, 16, 8);
        ctx.fill();
        ctx.restore();
        for (var v = -4; v <= 6; v += 2) H.tekst(ctx, v < 0 ? "−" + (-v) : String(v), this.skalaX(v), y + 26, 15, H.FARVE.TEKST, "center", "500");
        H.formel(ctx, "log *P*", SK.x1 + 6, y + 26, 15, H.FARVE.TEKST, "left", "700");
        H.tekst(ctx, "hydrofil: mest i vand", SK.x0 - 8, y + 56, 15, H.FARVE.VAND, "left", "600");
        H.tekst(ctx, "hydrofob: mest i octanol", SK.x1 + 8, y + 56, 15, H.FARVE.OCT, "right", "600");
        this.boks = {};
        SK_STOF.forEach(function (id) {
            var st = M.STOF[id], x = mig.skalaX(st.logP), b = mig.skalaBoks(id), valgt = mig.stof === id;
            ctx.save();
            ctx.strokeStyle = "#6b7683"; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(x, b.y + b.h); ctx.lineTo(x, y); ctx.stroke();
            ctx.fillStyle = "#ffffff"; ctx.strokeStyle = H.FARVE.TEKST; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
            var r = H.skilt(ctx, st.navn + " " + H.k(st.logP, st.logP % 1 ? 1 : 0), x, b.y + b.h / 2, 15, valgt ? "god" : null);
            mig.boks[id] = r;
            if (over === "st_" + id) H.over(ctx, r.x - 2, r.y - 2, r.b + 4, r.h + 4);
        });
    };

    NK.SimLogP = Sim;
}());
