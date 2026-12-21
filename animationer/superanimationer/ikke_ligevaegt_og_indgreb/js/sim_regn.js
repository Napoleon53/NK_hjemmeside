/* =====================================================================
   sim_regn.js - fane 4: Regn på Y

   Runde T26 (3. dec. 2026). Beholderen fra fane 3 til venstre (skiltene
   kommer frem, naar eleven maaler), K i en groen boks under den og til
   hoejre et ark, der vokser linje for linje (R24) med Kemibogens fire
   trin: Reaktionsbrøken, Tallene, Sammenligningen og Konklusion.
   Produkterne staar groent over broekstregen og reaktanterne blaat
   under, som i bogens eksempel "Hvilken vej går reaktionen?" (B2.3).

   Arkets linjer taendes med s.vis(navn): "broek?" og "broek", "tal?" og
   "tal", "sml?" og "sml", "konk". En linje med "?" har det gule felt,
   som svaret flyver hen til.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, YK = NK.YK, B = YK.B;
    var MAAL_D = 1.8, REAK_D = 2.8;
    var LINJER = ["broek", "tal", "sml", "konk"];

    function SimRegn() {
        this.bordY = 312;
        this.tid = 0;
        this.o = null;
        this.arkR = [];
    }
    var P = SimRegn.prototype;
    NK.SimRegn = SimRegn;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 506, 8, 684, "yk-ark"); };

    P.nulstil = function (nr, tal, o) {
        this.o = o;
        this.R = YK.REAK[o.reak];
        this.c0 = YK.kopi(tal ? tal.c : o.start);
        this.c = YK.kopi(this.c0);
        NK.Data.regnTal = tal || null;
        this.cSlut = YK.flyt(this.R, this.c0, YK.ligevaegtX(this.R, this.c0));
        this.maalT = -1;
        this.reakT = -1;
        this.arkR = (o.ark || []).slice();
    };
    P.friStart = function () { };

    /* ----- Tilstanden ------------------------------------------------------------------------ */
    P.Yv = function () { return YK.Y(this.R, this.c0); };
    P.koerer = function (t, d) { return t >= 0 && t < d; };
    P.iGang = function () { return this.koerer(this.maalT, MAAL_D) || this.koerer(this.reakT, REAK_D); };
    P.maaltFaerdig = function () { return this.maalT >= MAAL_D && !this.iGang(); };
    P.lig = function () { return Math.abs(Math.log(YK.Y(this.R, this.c)) - Math.log(this.R.K)) < 0.004; };

    P.vis = function (k) {
        var navn = k.replace(/\?$/, "");
        var i = -1;
        this.arkR.forEach(function (r, j) { if (r.replace(/\?$/, "") === navn) i = j; });
        if (i >= 0) this.arkR[i] = k; else this.arkR.push(k);
    };
    P.har = function (navn) { return this.arkR.indexOf(navn) >= 0 || this.arkR.indexOf(navn + "?") >= 0; };
    P.spm = function (navn) { return this.arkR.indexOf(navn + "?") >= 0; };

    P.springMaal = function () { this.maalT = MAAL_D; };
    P.reager = function () { this.c = YK.kopi(this.c0); this.reakT = 0; };
    P.seIgenReaktion = function () { this.reager(); };
    P.faerdig = function () {
        this.maalT = MAAL_D;
        this.arkR = LINJER.slice();
        this.c = YK.kopi(this.cSlut);
        this.reakT = REAK_D;
    };

    P.opdater = function (dt) {
        this.tid += dt;
        if (!this.o) return;
        if (this.koerer(this.maalT, MAAL_D)) this.maalT = Math.min(MAAL_D, this.maalT + dt);
        if (this.koerer(this.reakT, REAK_D)) {
            this.reakT = Math.min(REAK_D, this.reakT + dt);
            var w = this.reakT / REAK_D, e = 1 - Math.pow(1 - w, 3);
            this.c = YK.flyt(this.R, this.c0, YK.ligevaegtX(this.R, this.c0) * e);
            if (this.reakT >= REAK_D) this.c = YK.kopi(this.cSlut);
        }
        if (this.ark) this.ark.saet(this.arkHTML());
    };

    /* ----- Arket ------------------------------------------------------------------------------ */
    function i(t) { return "<i>" + t + "</i>"; }
    function felt(id) { return '<span class="om-tal spm" data-id="' + id + '">?</span>'; }
    function broek(o, u) { return '<span class="om-broek"><span>' + o + "</span><span>" + u + "</span></span>"; }
    function tal(v) { return H.tal(v, 2) + "&nbsp;M"; }
    var HAEV = { 2: "²", 3: "³" };

    /* Reaktionsbroeken med symboler eller med tallene */
    P.broekHTML = function (medTal) {
        var R = this.R, c = this.c0, over = [], under = [];
        R.stoffer.forEach(function (s) {
            var k = R.koef[s], n = Math.abs(k), led;
            if (medTal) led = n > 1 ? "(" + tal(c[s]) + ")" + HAEV[n] : tal(c[s]);
            else led = "[" + R.formel[s] + "]" + (n > 1 ? HAEV[n] : "");
            (k > 0 ? over : under).push('<span class="' + (k > 0 ? "yk-p" : "yk-r") + '">' + led + "</span>");
        });
        return broek(over.join(" · "), under.join(" · "));
    };
    P.yTekst = function () { return YK.yTekst(this.Yv()) + (this.R.enhed ? "&nbsp;" + this.R.enhed : ""); };
    P.tegnTekst = function () {
        var y = this.Yv(), K = this.R.K;
        return Math.abs(Math.log(y) - Math.log(K)) < 0.004 ? "=" : (y < K ? "&lt;" : "&gt;");
    };
    P.konkTekst = function () {
        var t = this.tegnTekst();
        if (t === "=") return "Blandingen er i ligevægt, fordi " + i("Y") + " = " + i("K") + ".";
        return "Blandingen er ikke i ligevægt. Da " + i("Y") + " " + t + " " + i("K") + ", forløber reaktionen mod " +
            (t === "&lt;" ? "højre" : "venstre") + ", indtil " + i("Y") + " = " + i("K") + ".";
    };

    function linje(navn, regn, kl) {
        return '<div class="om-linje"><span class="om-navn">' + navn + '</span><span class="om-regn' + (kl ? " " + kl : "") + '">' + regn + "</span></div>";
    }
    P.arkHTML = function () {
        var mig = this, R = this.R, h = "";
        if (!this.o || this.maalT < MAAL_D) return "";
        LINJER.forEach(function (navn) {
            if (!mig.har(navn)) return;
            var spm = mig.spm(navn);
            if (navn === "broek") h += linje("Reaktionsbrøken", i("Y") + " = " + (spm ? felt("broek") : mig.broekHTML(false)));
            if (navn === "tal") h += linje("Tallene", i("Y") + " = " + mig.broekHTML(true) + " = " + (spm ? felt("Y") : "<b>" + mig.yTekst() + "</b>"));
            if (navn === "sml") h += linje("Sammenligningen", i("Y") + " = " + mig.yTekst() + " og " + i("K") + " = " + R.Ktekst.replace(" ", "&nbsp;") + ", så " +
                (spm ? felt("sml") : i("Y") + " " + mig.tegnTekst() + " " + i("K")));
            if (navn === "konk") h += linje("Konklusion", mig.konkTekst(), "yk-ord");
        });
        return h;
    };

    /* ----- Steder og klik ------------------------------------------------------------------------ */
    P.sted = function (id) {
        if (id === "kar") { var k = YK.kar(); k.luft = 6; k.side = "hoejre"; return k; }
        if (this.ark) {
            var e = this.ark.find(id);
            if (e) return this.motor.domSted(e);
        }
        return null;
    };
    P.hvad = function (pt) {
        if (this.iGang() || !this.o) return null;
        return H.inden(pt, YK.kar(), 2) ? "kar" : null;
    };
    P.klik = function (id) { if (id === "kar" && this.maalT < 0) this.maalT = 0; };

    /* ----- Tegningen --------------------------------------------------------------------------- */
    P.tegn = function (ctx) {
        var o = this.o, R = this.R, mig = this;
        if (!o) return;
        YK.tegnSkema(ctx, R, B.x + B.b / 2, 30);
        YK.tegnBeholder(ctx);
        R.stoffer.forEach(function (s, j) {
            var a = mig.maalT < 0 ? 0 : NK.klamp((mig.maalT - 0.2 - 0.3 * j) / 0.3, 0, 1);
            YK.tegnSkilt(ctx, R, s, mig.c[s], a, null);
        });
        /* K under beholderen */
        var kb = YK.rigSkilt(ctx, "*K* = " + R.Ktekst, B.x + B.b / 2 - 60, 352, 21, "K");
        H.tekst(ctx, "ved " + R.temp, kb.x + kb.b + 14, 353, 18, H.FARVE.LYS, "left", "500");
        /* i ligevaegt / ikke i ligevaegt: foerst naar konklusionen staar paa arket */
        if (this.har("konk")) YK.tegnPille(ctx, this.lig() && !this.koerer(this.reakT, REAK_D));
    };

    P.tilstandTekst = function () {
        var mig = this;
        return this.R.stoffer.map(function (s) { return s + " " + mig.c[s].toFixed(3); }).join(", ") + ", Y " + this.Yv().toFixed(3) + ", ark " + this.arkR.join(" ");
    };
}());
