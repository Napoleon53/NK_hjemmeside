/* =====================================================================
   sim_lup.js - fane 2: Luppen (begreb)

   Runde T19 (3. dec. 2026). Et bægerglas med vand og universalindikator,
   skalaen med pH-maerket, som eleven trækker, og en stor lup med
   ionerne: 1 prik = 1 ion, røde er H₃O⁺, blaa er OH⁻. Luppen zoomer selv
   (js/lup.js): bliver der over 100 af den ion, der er flest af, zoomer den
   ind paa et 10 gange mindre rum. Arket til hoejre er en taeller: hvor mange
   H₂O der er pr. H₃O⁺ og pr. OH⁻ (5. dec. 2026).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi, Tg = NK.Tegn, H = NK.Hj;
    var BORD = 372, S = { x0: 60, x1: 1140, y: 48, h: 30 };
    var GX = 132, GB = 160, L = { cx: 505, cy: 222, R: 112 };

    function SimLup() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.lup = new NK.Lup();
        this.ph = 7;
        this.traek = false;
        this.glid = null;
    }
    var P = SimLup.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 790, 112, 400); };

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.traek = false;
        this.glid = null;
        this.hop(o.ph0 === undefined ? 7 : o.ph0);
        this.saetArk(o.ark || []);
    };
    P.friStart = function () { this.traek = false; this.glid = null; this.hop(7); this.saetArk(["vand"]); };

    /* Straks til en pH, med luppen faerdig */
    P.hop = function (ph) {
        this.ph = ph;
        this.glid = null;
        this.lup.nulstil();
        this.lup.saet(K.h3o(ph), K.oh(ph));
        this.lup.straks();
    };
    P.saetPh = function (ph) {
        this.ph = Math.round(NK.klamp(ph, K.PH_MIN, K.PH_MAKS) * 10) / 10;
        this.lup.saet(K.h3o(this.ph), K.oh(this.ph));
    };
    /* Maerket glider roligt hen til en pH (et klik paa skalaen, Vis svaret og Se igen) */
    P.glidTil = function (ph) { this.glid = { fra: this.ph, til: ph, t: 0, d: 0.5 + Math.abs(ph - this.ph) * 0.12 }; };
    P.glidFra = function (fra, til) { this.hop(fra); this.glidTil(til); };

    P.iGang = function () { return !!this.glid || !this.lup.rolig(); };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };

    /* ----- Musen: maerket traekkes, et klik paa skalaen faar det til at glide -------------- */
    P.traekkes = function (id) { return id === "maerke"; };
    P.grib = function () { this.traek = true; this.glid = null; };
    P.flyt = function (id, pt) {
        var ph = Tg.skalaPh(S, pt.x);
        if (Math.abs(ph - Math.round(ph)) < 0.15) ph = Math.round(ph);   /* hele tal trækker lidt i maerket */
        this.saetPh(ph);
    };
    P.slip = function () { this.traek = false; };
    P.klik = function (id, pt) {
        if (id === "skala" && pt) {
            var ph = Tg.skalaPh(S, pt.x);
            if (Math.abs(ph - Math.round(ph)) < 0.25) ph = Math.round(ph);
            this.glidTil(Math.round(ph * 10) / 10);
        }
    };

    P.maerkeKasse = function () {
        var x = Tg.skalaX(S, this.ph);
        return { x: x - 36, y: S.y - 46, b: 72, h: S.h + 54, luft: 4, side: "hoejre" };
    };
    P.hvad = function (pt) {
        if (H.inden(pt, this.maerkeKasse(), 4)) return "maerke";
        if (pt.y >= S.y - 4 && pt.y <= S.y + S.h + 24 && pt.x >= S.x0 && pt.x <= S.x1) return "skala";
        return null;
    };
    P.sted = function (id) {
        if (id === "maerke") return this.maerkeKasse();
        if (id === "skala") return { x: S.x0, y: S.y, b: S.x1 - S.x0, h: S.h };
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Hvert billede ---------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        var g = this.glid;
        if (g) {
            g.t += dt;
            var u = NK.blod(Math.min(1, g.t / g.d));
            this.saetPh(NK.lerp(g.fra, g.til, u));
            if (g.t >= g.d) { this.saetPh(g.til); this.glid = null; }
        }
        this.lup.opdater(dt);
        this.ark.saet(this.arkHTML());
    };

    /* Taelleren (Niels 5. dec. 2026, afloeser arket med "ét trin ned" osv.): hvor mange
       vandmolekyler der er pr. H₃O⁺ og pr. OH⁻ i glasset ved maerkets pH. Den ion, der er
       flest af, staar fedt. "p4" husker pH 4 til sammenligningen med pH 1. */
    P.arkHTML = function () {
        var ph = this.ph, h = '<table class="skala-tabel">';
        function blok(p, kunH) {
            var fH = p <= 7.0001, fO = p >= 6.9999;
            var r = '<tr><td colspan="2">I glasset ved pH ' + K.phTekst(p, 1) + "</td></tr>";
            r += '<tr' + (fH ? "" : ' class="svag"') + "><td>1 H₃O⁺ pr.</td><td>" + K.prH2O(K.h3o(p)) + "</td></tr>";
            if (!kunH) r += '<tr' + (fO ? "" : ' class="svag"') + "><td>1 OH⁻ pr.</td><td>" + K.prH2O(K.oh(p)) + "</td></tr>";
            return r;
        }
        if (this.arkR.indexOf("p4") >= 0) h += blok(4, true);
        h += blok(ph);
        return h + "</table>";
    };

    P.tegn = function (ctx, tid, over) {
        Tg.skala(ctx, S, { px: 14, ord: true, lys: over === "skala" ? 0.6 : 0 });
        Tg.phMaerke(ctx, S, this.ph, { lys: over === "maerke" || this.traek ? 1 : 0 });
        /* Glasset med universalindikator i pH'ens farve */
        var g = Tg.baegerglas(ctx, GX, BORD, GB, 110, K.farveCss(this.ph, 0.78));
        var px = GX + 10, py = BORD - g.k * 70;
        Tg.zoomKegle(ctx, px, py, L.cx, L.cy, L.R);
        this.lup.tegn(ctx, L.cx, L.cy, L.R, tid, { farve: K.farveCss(this.ph, 0.1), lys: 0 });
        NK.Lup.taelling(ctx, L.cx, L.cy + L.R + 8, L.R, this.lup, 14, 1200);
        Tg.navn(ctx, "Vand med universalindikator", GX, BORD + 6, 13);
    };

    NK.SimLup = SimLup;
}());
