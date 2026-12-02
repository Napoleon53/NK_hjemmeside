/* =====================================================================
   sim_tit.js - fane 1: Titreringen (forsøg og begreb)

   Kemibogens figur mohr-trin gjort levende: buretten over en stor konisk
   kolbe med 2,00 g chips i vand og indikator. Cl⁻ og indikatoren er tegnet
   i vaesken. Et klik paa hanen sender én Ag⁺ ned (en portion), og knappen
   1 dråbe giver én dråbe. Luppen ved buretten kommer, naar der skal
   aflaeses. Arket til hoejre vokser linje for linje (R24).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372, CX = 560;

    function SimTit() {
        this.bordY = BORD;
        this.g = Tg.kolbeGeo(CX, BORD, 212, 360, 40);
        this.bg = Tg.buretGeo(CX, 2, 14, 5, 154);
        this.arkR = [];
        this.lupG = { x: 250, y: 150, r: 112 };
        this.knap = { x: CX + 54, y: 146, b: 86, h: 26 };
        this.tid = 0;
    }
    var P = SimTit.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 786, 10, 406); };

    P.nyKolbe = function (N, Ve, froe) {
        this.k = new NK.Kolbe({ g: this.g, bg: this.bg, N: N, Ve: Ve, vand: 48, froe: froe || 11 });
        this.prove = N === D.TIT.N ? D.TIT.prove : "Ny prøve i vand";
    };

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.nyKolbe(D.TIT.N, D.TIT.Ve, 11);
        this.k.hop(o.V0 || 0);
        this.lup = false; this.lupLys = false;
        this.lysKolbe = false; this.lysNy = false;
        this.draabeKnap = !!o.V0 && o.V0 >= 9.6;
        this.sidst = null;
        this.saetArk(o.V0 > 0 ? ["reak", "forhold"] : []);
    };

    P.iGang = function () { return this.k.iGang(); };
    P.saetArk = function (r) { this.arkR = r.slice(); };

    /* ----- Handlingerne ------------------------------------------------------------------ */
    P.klik = function (id) {
        if (this.k.iGang()) return;
        if (id === "hane") { this.sidst = { V: this.k.V, hvad: "hane" }; this.k.portion(); }
        else if (id === "draabe") { this.sidst = { V: this.k.V, hvad: "draabe" }; this.k.draabe(); }
    };
    /* Vis svaret paa "klik, til der ikke er flere Cl⁻": resten af portionerne én ad gangen */
    P.restPortioner = function () {
        var mig = this, k = this.k;
        for (var i = Math.round(k.V / k.dV + 1e-9); i < k.N; i++) {
            (function (ii) { k.koe.paa(0.01, null, function () { k.loebTil(Math.floor((ii + 1) * k.dV / D.DRAABE + 1e-6) * D.DRAABE, 0.5); }); }(i));
            k.koe.paa(0.9, null);
        }
        void mig;
    };
    /* Se igen: det sidste klik én gang til */
    P.seIgen = function () {
        var s = this.sidst;
        if (!s || this.k.iGang()) return;
        var lys = this.draabeKnap;
        this.nyKolbe(this.k.N, this.k.Ve, 11);
        this.k.hop(s.V);
        this.draabeKnap = lys;
        if (s.hvad === "hane") this.k.portion();
        else this.k.draabe();
    };

    P.friStart = function () {
        var N = [4, 5, 7, 8][Math.floor(Math.random() * 4)];
        this.nyKolbe(N, N * D.TIT.Ve / D.TIT.N + (Math.random() - 0.5) * 0.6, 5 + N);
        this.lup = false; this.lupLys = false; this.lysKolbe = false; this.lysNy = false;
        this.draabeKnap = true;
        this.saetArk(["reak", "forhold", "omslag", "live"]);
    };

    /* ----- Arket ------------------------------------------------------------------------- */
    P.arkHTML = function () {
        var h = "", mig = this, I = H.i, tal = H.tal;
        if (!this.arkR.length) return "";
        var ind = D.dcf();
        this.arkR.forEach(function (r) {
            var k = r.replace(/\?$/, ""), spm = /\?$/.test(r);
            if (k === "reak") h += '<div class="om-linje tit-reak"><span class="om-navn">Reaktionen</span><span class="om-regn">Ag⁺(aq) + Cl⁻(aq) → AgCl(s)</span></div>';
            else if (k === "forhold") h += H.linje("Antalsforholdet mellem Ag⁺ og Cl⁻", "1 : 1");
            else if (k === "omslag") h += H.linje("Omslaget, når der ikke er flere Cl⁻", '<span class="tit-farve ' + (ind ? "gg" : "gu") + '">' + D.startFarve() + '</span> → <span class="tit-farve ' + (ind ? "ly" : "rb") + '">' + D.farve() + "</span>");
            else if (k === "V") h += H.linje("Forbruget", I("V") + " = " + tal("V", "9,60 mL", spm, "V"));
            else if (k === "ae") h += H.linje("Ækvivalenspunktet", spm ? tal("n", "", true, "ae") : I("n") + "(Ag⁺) = " + I("n") + "(Cl⁻)");
            else if (k === "dob") h += H.linje("Forbruget og mængden af chips", ["2,00 g chips → " + tal("V", "9,60 mL", false), "4,00 g chips → " + tal("V", "19,20 mL", spm, "dob")]);
            else if (k === "live") h += H.linje("Buretten viser", tal("V", D.to(mig.k.aflaes()) + " mL", false) + '<span class="tit-tael">' + mig.k.frieCl() + " Cl⁻ tilbage</span>");
        });
        return h;
    };

    /* ----- Steder ------------------------------------------------------------------------ */
    P.hvad = function (pt) {
        if (H.inden(pt, Tg.haneSted(this.bg), 6)) return "hane";
        if (this.draabeKnap && H.inden(pt, this.knap, 6)) return "draabe";
        return null;
    };
    P.sted = function (id) {
        if (id === "hane") return Tg.haneSted(this.bg);
        if (id === "draabe") { var k = this.knap; return { x: k.x, y: k.y, b: k.b, h: k.h, luft: 4, side: "hoejre" }; }
        if (id === "kolbe") return { x: this.g.cx - this.g.b / 2, y: this.g.top, b: this.g.b, h: BORD - this.g.top };
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Hvert billede ------------------------------------------------------------------ */
    P.opdater = function (dt) {
        this.tid += dt;
        this.k.opdater(dt);
        this.ark.saet(this.arkHTML());
    };

    P.tegn = function (ctx, tid, over) {
        var g = this.g, bg = this.bg, k = this.k, mig = this;
        Tg.stativ(ctx, CX - 196, 6, BORD, 58, CX);
        /* Skiltet paa buretten */
        k.tegnBuret(ctx, { haneLys: over === "hane" });
        this.skilt(ctx);
        k.tegn(ctx, tid, { lys: this.lysKolbe });
        if (this.lysNy && k.klodser.length) {
            var kl = k.klodser[k.klodser.length - 1];
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            Tg.rundt(ctx, kl.x - k.BW / 2 - 6, kl.y - k.BH / 2 - k.BH * 0.24 - 6, k.BW + k.BH * 0.24 + 12, k.BH * 1.24 + 12, 8);
            ctx.stroke();
            ctx.restore();
        }
        if (this.draabeKnap) this.tegnKnap(ctx, over === "draabe");
        /* Proeven staar paa bordet foran kolben */
        H.tekst(ctx, this.prove + " og indikator", CX, BORD + 15, 16, "#dfe6ee", "center", "500");
        if (this.lup) {
            var my = bg.y(k.aflaes());
            H.kegle(ctx, CX - 8, my, this.lupG.x, this.lupG.y, this.lupG.r);
            Tg.buretLup(ctx, this.lupG.x, this.lupG.y, this.lupG.r, k.aflaes(), { lys: this.lupLys });
        }
        void mig;
    };

    P.skilt = function (ctx) {
        var x = CX + 48, y = 48;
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

    P.tegnKnap = function (ctx, over) {
        var k = this.knap;
        ctx.save();
        ctx.fillStyle = over ? "#3a4252" : "#2c313b";
        Tg.rundt(ctx, k.x, k.y, k.b, k.h, 8);
        ctx.fill();
        ctx.strokeStyle = "#8f97a3";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        Tg.draabe(ctx, k.x + 15, k.y + k.h / 2 + 3, 5);
        H.tekst(ctx, "1 dråbe", k.x + 52, k.y + k.h / 2 + 1, 15, "#e9eef4", "center", "500");
    };

    NK.SimTit = SimTit;
}());
