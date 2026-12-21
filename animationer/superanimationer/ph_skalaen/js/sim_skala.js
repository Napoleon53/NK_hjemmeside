/* =====================================================================
   sim_skala.js - fane 1: Skalaen (forsøg og begreb, fuldt stilladseret)

   Runde T19 (3. dec. 2026). Skalaen fra −1 til 15 staar oeverst. Paa
   bordet staar syv stoffer og pH-metret. Et klik paa et stof sender
   elektroden derhen, displayet ruller til stoffets pH, og et lille billede
   af stoffet lægger sig under skalaen ved sin pH. Kortet spørger bagefter,
   om stoffet er surt, neutralt eller basisk (R15: gør først, forklar
   bagefter). Arket nederst til hoejre vokser linje for linje.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi, Tg = NK.Tegn, H = NK.Hj, D = NK.Data;
    var BORD = 372, S = { x0: 60, x1: 1140, y: 24, h: 30 };
    var STOF_H = 104, MX = 1112, MH = 150;
    var FLYT = 0.7, RUL = 0.9, FLYV = 0.7, HJEM = 0.5;
    var X = {};
    D.STOFFER.forEach(function (s, i) { X[s.id] = 84 + i * 100; });

    function SimSkala() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.malt = {};
        this.maaling = null;
        this.sidst = null;
    }
    var P = SimSkala.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 738, 196, 300); };

    P.nulstil = function (nr, tal, o) {
        var mig = this;
        this.opg = o;
        this.malt = {};
        (o.foer || []).forEach(function (id) { mig.malt[id] = true; });
        this.maaling = null;
        this.sidst = null;
        this.lysIkon = null;
        this.saetArk(o.ark || []);
    };
    P.alleMalt = function (liste) {
        var mig = this;
        liste.forEach(function (id) { mig.malt[id] = true; });
        this.sidst = liste[liste.length - 1];
        this.maaling = null;
    };
    P.friStart = function () {
        this.malt = {};
        this.maaling = null;
        this.sidst = null;
        this.lysIkon = null;
        this.saetArk(["sur", "neutral", "basisk"]);
    };

    P.iGang = function () { return !!this.maaling; };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };

    /* ----- Maalingen ------------------------------------------------------------- */
    P.klik = function (id) {
        var m = /^stof-(\w+)$/.exec(id || "");
        if (!m || this.maaling) return;
        this.maaling = { id: m[1], t: 0 };
        this.malt[m[1]] = false;
    };
    P.maalIgen = function (id) { this.malt[id] = false; this.maaling = { id: id, t: 0 }; };

    P.opdater = function (dt) {
        this.tid += dt;
        var m = this.maaling;
        if (m) {
            m.t += dt;
            if (m.t >= FLYT + RUL + FLYV + HJEM) {
                this.malt[m.id] = true;
                this.sidst = m.id;
                this.maaling = null;
            }
        }
        this.ark.saet(this.arkHTML());
    };

    /* ----- Arket -------------------------------------------------------------------- */
    P.arkHTML = function () {
        if (!this.arkR.length) return "";
        var h = '<table class="skala-tabel">';
        this.arkR.forEach(function (k) {
            if (k === "sur") h += "<tr><td>Sur opløsning</td><td>pH under 7</td></tr>";
            else if (k === "neutral") h += "<tr><td>Neutral opløsning</td><td>pH 7</td></tr>";
            else if (k === "basisk") h += "<tr><td>Basisk opløsning</td><td>pH over 7</td></tr>";
            else if (k === "surest") h += '<tr><td colspan="2">Jo lavere pH, jo surere opløsning</td></tr>';
        });
        return h + "</table>";
    };

    /* ----- Steder ----------------------------------------------------------------------- */
    P.kasse = function (id) {
        var b = Tg.stofBredde(STOF_H);
        /* Rammen foelger tingens egen hoejde */
        var h = STOF_H * Math.min(1, Tg.STOF_BIL[id] || 1);
        return { x: X[id] - b / 2, y: BORD - h, b: b, h: h, luft: 4, side: "over" };
    };
    P.hvad = function (pt) {
        if (this.maaling) return null;
        for (var i = 0; i < D.STOFFER.length; i++) {
            var id = D.STOFFER[i].id;
            if (H.inden(pt, this.kasse(id), 2)) return "stof-" + id;
        }
        return null;
    };
    P.sted = function (id) {
        var m = /^stof-(\w+)$/.exec(id || "");
        if (m) return this.kasse(m[1]);
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Tegningen -------------------------------------------------------------------- */
    /* Ikonernes pladser under skalaen: to raekker, saa taette stoffer ikke daekker hinanden */
    P.ikonPlads = function (id) {
        var ph = D.stof(id).ph, x = Tg.skalaX(S, ph), raekke = 0, mig = this;
        D.STOFFER.forEach(function (s) {
            if (s.id === id || !mig.malt[s.id]) return;
            if (D.STOFFER.indexOf(s) < D.STOFFER.indexOf(D.stof(id)) && Math.abs(Tg.skalaX(S, s.ph) - x) < 46) raekke = 1 - raekke;
        });
        return { x: x, bund: 136 + raekke * 70 };
    };

    P.tegnIkon = function (ctx, id, x, bund, a) {
        var s = D.stof(id), lys = this.lysIkon === id || (Array.isArray(this.lysIkon) && this.lysIkon.indexOf(id) >= 0);
        ctx.save();
        ctx.globalAlpha *= a === undefined ? 1 : a;
        /* En tynd streg op til skalaen */
        ctx.strokeStyle = "rgba(221, 227, 234, 0.55)";
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, S.y + S.h + 26);
        ctx.lineTo(x, bund - 44);
        ctx.stroke();
        ctx.setLineDash([]);
        if (s.glas) Tg.baegerglas(ctx, x, bund, 40, 100, "rgba(190, 225, 245, 0.55)");
        else Tg.stof(ctx, id, x, bund, 44);
        var t = "pH " + K.phTekst(s.ph, 1);
        ctx.font = Tg.font("800", 14);
        var b = ctx.measureText(t).width + 12;
        ctx.fillStyle = lys ? "#fff3c4" : "#fbfaf5";
        NK.rundtRekt(ctx, x - b / 2, bund + 2, b, 19, 6);
        ctx.fill();
        if (lys) { ctx.strokeStyle = "#e0a91a"; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.restore();
        H.tekst(ctx, t, x, bund + 12, 14, "#14181f", "center", "700");
    };

    /* Hvor langt nede den forreste kant er, som andel af tingens hoejde */
    var KANT = { cola: 0.025, kaffe: 0.085, maelk: 0.004, afloebsrens: 0.01 };
    P.elektrodeSted = function () {
        var hvile = { x: MX - 92, y: BORD - 70 }, m = this.maaling;
        if (!m) return hvile;
        var k = this.kasse(m.id), maal = { x: X[m.id] - (m.id === "natron" ? 24 : 0), y: k.y + (m.id === "natron" ? 52 : KANT[m.id] !== undefined ? 36 : 26) }, t = m.t, u;
        if (t < FLYT) { u = NK.blod(t / FLYT); return { x: NK.lerp(hvile.x, maal.x, u), y: NK.lerp(hvile.y, maal.y, u) - Math.sin(u * Math.PI) * 60 }; }
        t -= FLYT + RUL + FLYV;
        if (t < 0) return maal;
        u = NK.blod(Math.min(1, t / HJEM));
        return { x: NK.lerp(maal.x, hvile.x, u), y: NK.lerp(maal.y, hvile.y, u) - Math.sin(u * Math.PI) * 60 };
    };

    P.display = function () {
        var m = this.maaling;
        if (!m) return this.sidst ? K.phTekst(D.stof(this.sidst).ph, 1) : "--,-";
        var t = m.t - FLYT;
        if (t < 0) return this.sidst ? K.phTekst(D.stof(this.sidst).ph, 1) : "--,-";
        var u = Math.min(1, t / RUL), ph = D.stof(m.id).ph;
        if (u < 1) return K.phTekst(NK.lerp(7, ph, u) + Math.sin(t * 40) * 0.3 * (1 - u), 1);
        return K.phTekst(ph, 1);
    };

    P.tegn = function (ctx, tid, over) {
        var mig = this, m = this.maaling;
        Tg.skala(ctx, S, { px: 14, ord: true });
        /* Diskret: pH 7 er neutral ved 25 °C (Niels 5. dec. 2026) */
        H.tekst(ctx, "ved 25 °C", Tg.skalaX(S, 7), S.y - 11, 13, "#b9c2cd", "center", "500");
        /* Ikonerne paa skalaen */
        D.STOFFER.forEach(function (s) {
            if (!mig.malt[s.id]) return;
            var p = mig.ikonPlads(s.id);
            mig.tegnIkon(ctx, s.id, p.x, p.bund);
        });
        /* Stofferne paa bordet */
        D.STOFFER.forEach(function (s) {
            var x = X[s.id], lys = over === "stof-" + s.id ? 1 : 0;
            if (s.glas) Tg.baegerglas(ctx, x, BORD, 84, 100, "rgba(190, 225, 245, 0.55)", { lys: lys });
            else Tg.stof(ctx, s.id, x, BORD, STOF_H, { lys: lys });
            var navn = s.kort || s.navn;
            Tg.navn(ctx, navn, x, BORD + 6, NK.passendeSkrift(ctx, navn, 90, 14, 11, "700"));
        });
        /* pH-metret og elektroden */
        var fra = Tg.phmeter(ctx, MX, BORD, MH, this.display(), {});
        var e = this.elektrodeSted();
        /* Nede i en ting, man ikke kan se igennem, forsvinder elektroden bag den forreste kant */
        var kant = m ? KANT[m.id] : undefined;
        ctx.save();
        if (kant !== undefined && Math.abs(e.x - X[m.id]) < 24) {
            var ks = this.kasse(m.id);
            ctx.beginPath();
            ctx.rect(0, -400, 2000, 400 + ks.y + kant * ks.h);
            ctx.clip();
        }
        Tg.elektrode(ctx, fra, e.x, e.y, 92);
        ctx.restore();
        /* Ikonet flyver fra bordet op til skalaen */
        if (m && m.t > FLYT + RUL) {
            var u = NK.blod(Math.min(1, (m.t - FLYT - RUL) / FLYV)), p = this.ikonPlads(m.id);
            var bx = NK.lerp(X[m.id], p.x, u), bb = NK.lerp(BORD - 40, p.bund, u);
            this.tegnIkon(ctx, m.id, bx, bb, u);
        }
    };

    NK.SimSkala = SimSkala;
}());
