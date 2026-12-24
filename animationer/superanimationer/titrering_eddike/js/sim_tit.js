/* =====================================================================
   sim_tit.js - fane 1: titreringen (gen 3, 19. dec. 2026)

   Scenen til ../faelles/opgavemotor.js i det faste maal 1200 x 400. Kolben
   staar klar med 2,00 g eddike, 20 mL vand og phenolphthalein, og buretten
   er fyldt med 0,100 M NaOH til 0,00 mL (som i gen 2). Eddikens
   masseprocent er tilfaeldig mellem 4,00 og 5,50 % ("? %" paa flasken) og
   huskes i browseren, saa forbruget foelger med til fane 2.

   Opgaverne (js/data.js) bruger:
     s.portion()       et klik paa hanen: NaOH til den naeste CH₃COOH i luppen.
                       Den syvende loeber til draaben foer omslaget.
     s.vis             hvad der staar i scenen: lup, menisk, ark, ph (pH-metret
                       og kurven), draabe (knappen 1 dråbe), skyder, baand, aek
     s.saetArk(liste)  linjerne paa arket; "V?" er linjen med "?"
   Fri leg er gen 2's titrering: skyderen ved hanen (lukket, dryp, loeb),
   1 dråbe, luppen, kurven og datatabellen til Excel.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;
    var Tg = NK.Tegn;
    var MAAL_NOEGLE = "nk-titrering-eddike-maaling";
    var PROEVE_NOEGLE = "nk-titrering-eddike-proeve";

    /* Eddikens masseprocent paa fane 1 huskes, saa en loest opgave viser det samme */
    function gemtProeve(ny) {
        var p = null;
        if (!ny) { try { p = parseFloat(window.localStorage.getItem(PROEVE_NOEGLE)); } catch (e) { p = null; } }
        if (!(p >= 4 && p <= 5.5)) {
            p = Math.round((4.0 + Math.random() * 1.5) * 100) / 100;
            try { window.localStorage.setItem(PROEVE_NOEGLE, String(p)); } catch (e) { /* privat vindue */ }
        }
        return K.nyProeve(p);
    }
    /* Elevens egen maaling til fane 2: { p, V, m, c } */
    NK.gemMaaling = function (pr, V, kilde) {
        try { window.localStorage.setItem(MAAL_NOEGLE, JSON.stringify({ p: pr.p, V: Math.round(V * 100) / 100, m: pr.m, c: pr.c, kilde: kilde })); } catch (e) { /* privat vindue */ }
    };
    NK.hentMaaling = function () {
        try {
            var v = JSON.parse(window.localStorage.getItem(MAAL_NOEGLE) || "null");
            if (v && v.V > 0 && v.V < 26.5 && v.p >= 3 && v.p <= 7 && v.m > 0 && v.c > 0) return v;
        } catch (e) { /* oedelagt */ }
        return null;
    };

    var LINJER = {
        reak: { navn: "Reaktionen", tekst: "CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O", spm: "CH₃COOH + OH⁻ → " },
        forhold: { navn: "Forholdet mellem eddikesyre og hydroxid", tekst: "1 : 1", spm: "" },
        pheno: { navn: "Phenolphthalein", tekst: "Lyserød, når der er OH⁻ i overskud", spm: "" },
        omslag: { navn: "Omslaget", tekst: "Farveløs → svagt lyserød, når al eddikesyren er brugt", spm: "" },
        V: { navn: "Forbruget", tekst: null, spm: "<i>V</i>(NaOH) = " },
        ae: { navn: "Ækvivalenspunktet", tekst: "<i>n</i>(OH⁻) = <i>n</i>(CH₃COOH)", spm: "" }
    };

    function SimTit() {
        this.t = new NK.Titrering(gemtProeve(), { lup: true });
        this.vis = {};
        this.ark = [];
        this.tid = 0;
        this.portioner = 0;
        this.elektrode = 0;          /* 0 paa bordet, 1 i kolben */
        this.elFilm = null;
        this.traek = null;
        this.besked = null;
    }
    var P = SimTit.prototype;
    P.bordY = 372;

    /* ----- Laget: arket og knappen Tabel ------------------------------------------------- */
    P.byg = function (lag) {
        var mig = this;
        this.eArk = document.createElement("div");
        this.eArk.className = "om-ark tit-ark";
        this.eArk.hidden = true;
        lag.appendChild(this.eArk);
        this.eTabel = document.createElement("button");
        this.eTabel.type = "button";
        this.eTabel.className = "tit-tabelknap";
        this.eTabel.textContent = "Tabel til Excel";
        this.eTabel.hidden = true;
        this.eTabel.addEventListener("click", function () { if (NK.aabnTabel) NK.aabnTabel(mig.t.punkter); });
        lag.appendChild(this.eTabel);
    };

    P.saetArk = function (liste) {
        this.ark = liste.slice();
        var mig = this, h = "";
        liste.forEach(function (id) {
            var spm = /\?$/.test(id), n = id.replace(/\?$/, ""), L = LINJER[n];
            var tekst = n === "V" ? "<i>V</i>(NaOH) = " + K.mL(mig.t.vOmslag) + " mL" : L.tekst;
            h += '<p class="om-linje"><span class="om-navn">' + L.navn + '</span><span class="om-regn">' +
                (spm ? L.spm + '<span class="om-tal spm" data-sted="' + n + '">?</span>' : tekst) + "</span></p>";
        });
        if (this._ark !== h) { this.eArk.innerHTML = h; this._ark = h; }
        this.eArk.hidden = !liste.length || !this.vis.ark;
    };

    /* ----- Opgaverne -------------------------------------------------------------------- */
    P.nulstil = function (nr, tal, o) {
        this.vis = { lup: true, ark: true };
        this.portioner = 0;
        this.elektrode = 0;
        this.elFilm = null;
        this.besked = null;
        this.seIgenFra = null;
        this.t.saetProeve(this.t.pr);
        this.t.hop(o && o.V0 ? (typeof o.V0 === "function" ? o.V0(this) : o.V0) : 0);
        this.portioner = this.antalPortioner();
        this.saetArk([]);
        this.eTabel.hidden = true;
    };

    /* Graenserne for hanens klik: NaOH til den naeste CH₃COOH. Den syvende
       loeber til draaben foer omslaget, saa den sidste CH₃COOH er tilbage. */
    P.graense = function (i) {
        var t = this.t;
        if (i >= 7) return t.vOmslag - K.DRAABE;
        return Math.floor(i * t.vAek / 8 / K.DRAABE + 1e-6) * K.DRAABE + K.DRAABE;
    };
    P.antalPortioner = function () {
        var v = this.t.vUd(), n = 0;
        while (n < 7 && v >= this.graense(n + 1) - 1e-9) n++;
        return n;
    };
    P.portion = function () {
        if (this.portioner >= 7 || this.t.iGang()) return;
        this.seIgenFra = this.t.vUd();
        this.portioner++;
        this.t.koer(this.graense(this.portioner), 3);
        if (this.t.auto) this.t.auto.naer = 0;
    };
    P.restPortioner = function () { this.t.hop(this.graense(7)); this.portioner = 7; };
    P.omslag = function () { this.t.hop(this.t.vOmslag); this.portioner = 7; };
    P.draabe = function () {
        if (this.t.iGang()) return;
        this.seIgenFra = this.t.vUd();
        this.t.enDraabe();
    };
    /* Se igen: den sidste bevaegelse én gang til */
    P.seIgen = function () {
        if (this.seIgenFra === null || this.t.iGang()) return;
        var til = this.t.vUd();
        this.t.hop(this.seIgenFra);
        this.t.koer(til, 3);
    };
    /* Elektroden fra pH-metret ned i kolben */
    P.elektrodeInd = function () {
        if (this.elektrode >= 1 || this.elFilm) return;
        this.elFilm = { t: 0 };
    };
    P.tilsaet25 = function () {
        if (this.t.iGang()) return;
        this.seIgenFra = this.t.vUd();
        this.t.koer(25, 7);
        if (this.t.auto) this.t.auto.naer = 0;
    };

    P.iGang = function () {
        if (this.t.iGang() || this.elFilm) return true;
        /* I opgaverne ventes der, til de lyserøde skyer er væk, for kortet spørger til dem */
        return !(this.motor && this.motor.erFri()) && this.t.skyer.length > 0;
    };

    /* ----- Fri leg: gen 2's titrering ---------------------------------------------------- */
    P.friStart = function () {
        this.t.saetProeve(gemtProeve(true));
        this.vis = { lup: true, ph: true, skyder: true, draabe: true, baand: true, fri: true };
        this.elektrode = 1;
        this.elFilm = null;
        this.portioner = 0;
        this.fase = "titrer";
        this.besked = null;
        this.saetArk([]);
        this.eTabel.hidden = false;
        if (this.motor) this.motor.sig("", "");
    };
    P.friTjek = function () {
        var t = this.t, m = this.motor;
        if (!this.vis.fri || !m || !m.erFri()) return;
        if (t.tom && this.fase !== "tom") {
            this.fase = "tom";
            m.sig(NK.Data.BEM_TOM, "gul");
            return;
        }
        if (this.fase === "titrer" && !t.iGang() && t.lyserod()) {
            this.fase = "aflaes";
            this.vis.menisk = true;
            NK.gemMaaling(t.pr, t.vUd(), "fri");
            var forbi = t.forbi();
            m.sig(forbi > 0.45 ? NK.Data.FRI_FOR_LANGT : NK.Data.FRI_AFLAES, forbi > 0.45 ? "gul" : "god");
        }
        if (this.fase === "aflaes" && t.iGang()) {
            this.fase = "titrer";
            this.vis.menisk = false;
            m.sig("", "");
        }
    };

    /* ----- Layoutet ------------------------------------------------------------------------ */
    P.lay = function () {
        var g = Tg.opstilling(300, this.bordY, 8, 1, 1.6);
        var L = { g: g };
        L.eddike = { cx: 110, bund: this.bordY, h: 150 };
        L.draabe = { x: g.hane.x + (this.vis.skyder ? 44 : 34), y: g.hane.y + (this.vis.skyder ? 36 : 24), b: 96, h: 32, px: 16 };
        L.skyder = { x0: g.hane.x + 40, x1: g.hane.x + 196, y: g.hane.y - 2, px: 15 };
        L.lup = this.vis.ph ? { cx: 666, cy: 188, R: 150 } : { cx: 625, cy: 186, R: 162 };
        L.menisk = this.vis.fri ? L.lup : { cx: 640, cy: 200, R: 160 };
        L.ph = this.vis.fri ? { x: 205, bund: this.bordY, h: 126 } : { x: 465, bund: this.bordY, h: 140 };
        L.kurve = this.vis.fri ? { x: 830, y: 6, b: 362, h: 360 } : { x: 560, y: 6, b: 632, h: 366 };
        return L;
    };

    P.sted = function (id) {
        var L = this.lay(), g = L.g;
        if (id === "hane") return { x: g.hane.x - 22, y: g.hane.y - 16, b: 44, h: 32, side: "venstre" };
        if (id === "draabe") return { x: L.draabe.x, y: L.draabe.y, b: L.draabe.b, h: L.draabe.h, side: "under" };
        if (id === "elektrode") { var e = this.elSted(); return { x: e.x - 30, y: e.top - 6, b: 110, h: e.l + 12, side: "over" }; }
        if (id === "skyder") return { x: L.skyder.x0 - 14, y: L.skyder.y - 14, b: L.skyder.x1 - L.skyder.x0 + 28, h: 28 };
        var e2 = this.eArk.querySelector('[data-sted="' + id + '"]');
        if (e2 && this.motor) return this.motor.domSted(e2);
        return null;
    };

    /* Elektroden: paa vej fra bordet ved pH-metret ned i kolbens hals */
    P.elSted = function () {
        var L = this.lay(), g = L.g;
        var u = this.elektrode;
        if (this.elFilm) u = NK.blod(Math.min(1, this.elFilm.t / 0.9));
        var l = 128;
        var x0 = L.ph.x + 52, y0 = this.bordY - 6;
        var x1 = g.cx - 7, y1 = g.kolbe.y + 150 * g.k;
        var x = NK.lerp(x0, x1, u), y = NK.lerp(y0, y1, u) - Math.sin(u * Math.PI) * 60;
        return { x: x, y: y, top: y - l, l: l, inde: u >= 0.999 };
    };

    /* ----- Musen ---------------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var L = this.lay(), g = L.g;
        function i(r) { return pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h; }
        if (this.vis.skyder && pt.y > L.skyder.y - 16 && pt.y < L.skyder.y + 16 && pt.x > L.skyder.x0 - 16 && pt.x < L.skyder.x1 + 16) return "skyder";
        if (this.vis.draabe && i(L.draabe)) return "draabe";
        if (Math.abs(pt.x - g.hane.x) < 24 && Math.abs(pt.y - g.hane.y) < 18) return "hane";
        if (this.vis.ph && this.elektrode < 1) {
            var e = this.elSted();
            if (pt.x > e.x - 30 && pt.x < e.x + 80 && pt.y > e.top - 6 && pt.y < this.bordY) return "elektrode";
        }
        if (pt.x > g.kolbe.x && pt.x < g.kolbe.x + 150 * g.k && pt.y > g.kolbe.y && pt.y < this.bordY) return "kolbe";
        return null;
    };
    P.klik = function (id) {
        var fri = this.motor && this.motor.erFri();
        if (id === "hane") {
            if (fri) { this.t.auto = null; this.t.skiftHane(); }
            else if (this.vis.ph) this.tilsaet25();
            else this.portion();
        } else if (id === "draabe") this.draabe();
        else if (id === "elektrode") this.elektrodeInd();
    };
    P.traekkes = function (id) { return id === "skyder"; };
    P.skyderA = function (x) { var s = this.lay().skyder; return NK.klamp((x - s.x0) / (s.x1 - s.x0), 0, 1); };
    P.grib = function (id, pt) { this.traek = id; this.t.auto = null; this.t.saetHane(this.skyderA(pt.x)); };
    P.flyt = function (id, pt) { if (this.traek) this.t.saetHane(this.skyderA(pt.x)); };
    P.slip = function () { this.traek = null; };
    /* Tasterne i fri leg (gen 2): mellemrum aabner og lukker, D giver én draabe, pilene doser */
    P.tast = function (e) {
        if (!this.motor || !this.motor.erFri()) return false;
        if (e.key === " ") { this.t.auto = null; this.t.skiftHane(); return true; }
        if (e.key === "d" || e.key === "D") { this.draabe(); return true; }
        if (e.key === "ArrowRight") { this.t.saetHane(this.t.a + 0.1); return true; }
        if (e.key === "ArrowLeft") { this.t.saetHane(this.t.a - 0.1); return true; }
        return false;
    };

    /* ----- Opdater og tegn --------------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        this.t.opdater(dt);
        if (this.elFilm) {
            this.elFilm.t += dt;
            if (this.elFilm.t >= 0.9) { this.elFilm = null; this.elektrode = 1; }
        }
        this.friTjek();
    };

    P.tegn = function (ctx, tid, over) {
        var L = this.lay(), g = L.g, t = this.t, mig = this, vis = this.vis;
        var px = 17;
        /* Eddikeflasken */
        Tg.eddike(ctx, L.eddike.cx, L.eddike.bund, L.eddike.h, [
            { t: "Eddike", px: 16 }, { t: "? %", px: 16, farve: "#c9412f" }
        ]);
        NK.tekst(ctx, "2,00 g husholdningseddike, 20 mL vand og phenolphthalein", g.cx, this.bordY + 14, {
            font: Tg.font("600", 15), justering: "center", linje: "middle", farve: "#dde3ea", kant: true });

        /* pH-metret og kurven (opgave 4 og fri leg) */
        if (vis.ph) {
            var tekst = this.elektrode >= 1 ? NK.tal2(t.phNu()) : "--,--";
            var stik = NK.Tegn.phmeter ? NK.Tegn.phmeter(ctx, L.ph.x, L.ph.bund, L.ph.h, tekst, { lys: over === "elektrode" ? 1 : 0 }) : null;
            this.stik = stik;
        }
        var e = vis.ph ? this.elSted() : null;
        if (e && !e.inde) this.tegnElektrode(ctx, e);

        t.tegn(ctx, g, {
            haneLys: over === "hane",
            iKolben: e && e.inde ? function () { mig.tegnElektrode(ctx, e); } : null
        });

        /* Luppen med figurerne */
        if (vis.lup && !vis.menisk) {
            var lp = L.lup, ov = Tg.kolbeOverflade(g, t.mL());
            Tg.zoomKegle(ctx, g.cx + 22 * g.k, ov + 14 * g.k, lp.cx, lp.cy, lp.R);
            t.lup.tegn(ctx, lp.cx, lp.cy, lp.R, { farve: K.kolbeFarve(t.styrke(), 0.1 + 0.35 * t.styrke()) });
            var tilbage = t.lup.syreTilbage();
            NK.tekst(ctx, "Luppen: eddikesyren i kolben", lp.cx, lp.cy - lp.R - 16, {
                font: Tg.font("700", px), justering: "center", linje: "middle", farve: "#e3e8ee", kant: true });
            NK.tekst(ctx, tilbage > 0 ? "CH₃COOH tilbage: " + tilbage : "Al eddikesyren er brugt", lp.cx, lp.cy + lp.R + 15, {
                font: Tg.font("700", px), justering: "center", linje: "middle", farve: tilbage > 0 ? "#e3e8ee" : "#f7a8cf", kant: true });
        }
        /* Luppen paa menisken */
        if (vis.menisk) {
            var m = L.menisk, ny = Tg.niveauY(g, t.vUd());
            Tg.zoomKegle(ctx, g.cx, ny, m.cx, m.cy, m.R);
            NK.Graf.menisk(ctx, m, t.vUd(), { lys: vis.meniskLys ? 1 : 0, px: 22 });
            NK.tekst(ctx, "Luppen: buretten ved menisken", m.cx, m.cy - m.R - 16, {
                font: Tg.font("700", px), justering: "center", linje: "middle", farve: "#e3e8ee", kant: true });
        }
        /* Knappen 1 dråbe og skyderen (oven paa luppens kegle) */
        if (vis.draabe) Tg.pilleKnap(ctx, L.draabe, "1 dråbe", { lys: over === "draabe" });
        if (vis.skyder) Tg.skyder(ctx, L.skyder, t.a, NK.Titrering.DRYP, { lys: over === "skyder" || !!this.traek });
        /* Titrerkurven */
        if (vis.ph && (this.elektrode >= 1 || vis.fri)) {
            var punkter = this.elektrode >= 1 ? t.punkter : [];
            NK.Graf.kurve(ctx, L.kurve, punkter, { baand: vis.baand, aek: vis.aek ? t.vAek : null, aekPh: K.ph(t.pr, t.vAek), px: vis.fri ? 15 : 17 });
            if (!this.eTabel.hidden) {
                this.eTabel.style.left = (L.kurve.x + L.kurve.b - 150) + "px";
                this.eTabel.style.top = (L.kurve.y + 8) + "px";
            }
        }
    };

    P.tegnElektrode = function (ctx, e) {
        var s = this.stik || { x: this.lay().ph.x, y: this.bordY - 140 };
        if (NK.Tegn.elektrode) NK.Tegn.elektrode(ctx, s, e.x, e.y, e.l);
    };

    NK.SimTit = SimTit;
}());
