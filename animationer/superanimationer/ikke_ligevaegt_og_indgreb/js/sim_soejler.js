/* =====================================================================
   sim_soejler.js - fane 1 (Modvirk indgrebet) og fane 2 (Dioxygen i blodet)

   Runde T26 (3. dec. 2026). Molekylerne staar i en soejle pr. stof under
   reaktionsskemaet: CO + H₂O ⇌ CO₂ + H₂ i en lukket beholder (ChatGPT-
   figur) og Hb + O₂ ⇌ HbO₂ i en blodåre. Betjeningen sidder paa
   apparaterne (R1): gasflasken tilsaetter, hanen fjerner H₂, lungerne
   giver O₂, musklen bruger O₂, og efter højdetræning er der mere Hb.

   Et klik paa beholderen (eller blodet) lader reaktionen forloebe ét
   saet molekyler ad gangen (R5): to molekyler moedes midt i beholderen,
   atomerne bytter plads, og produkterne saetter sig oeverst paa deres
   soejler. Retningen er den, der bringer Y naermere K; det er kemien,
   ikke opgaven, der bestemmer den. Opgavernes tal giver Y = K praecist
   (fane 1: K = 4,0 som bogens eksempel ved 530 °C; fane 2: 0,5).

   Pilene: den orange gaar fra antallet foer indgrebet til antallet lige
   efter (indgreb), og den blaa ved siden af gaar den modsatte vej og er
   altid kortere (modvirker). Niels 4. dec. 2026 (T26b): den blaa vokser
   frem, mens eleven klikker, ét saet molekyler ad gangen, saa Le
   Chateliers princip kan ses, mens det sker. Retningspilen ("mod højre")
   kommer stadig foerst, naar eleven har svaret (R13).

   Klik igen (Niels 4. dec. 2026): mens reaktionstrinet staar aabent, er
   skiltet "ikke i ligevægt" stort og gult, og efter hvert klik, der ikke
   naaede ligevaegt, staar boblen "Klik igen" ved beholderen (motoren
   viser kun "Klik" foerste gang). Naar der er ligevaegt, er skiltet stort
   og groent et oejeblik.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.FARVE;

    /* Atomerne i hvert molekyle har et navn, saa filmen kan foelge dem fra
       reaktanterne til produkterne (raekkefoelgen er H.FORM's). */
    var REAK = {
        co: { venstre: [{ s: "CO", id: ["O1", "C"] }, { s: "H2O", id: ["H1", "H2", "O2"] }],
              hoejre: [{ s: "CO2", id: ["O1", "O2", "C"] }, { s: "H2", id: ["H1", "H2"] }] },
        hb: { venstre: [{ s: "Hb", id: ["Hb"] }, { s: "O2", id: ["Oa", "Ob"] }],
              hoejre: [{ s: "HbO2", id: ["Ob", "Oa", "Hb"] }] }
    };
    function grund(id) { return id === "Hb" ? "Hb" : id.charAt(0); }

    var A_TID = 0.45, B_TID = 0.55, C_TID = 0.5;     /* filmen: moedes, bytter, saetter sig */
    var IND_TID = 0.85, IND_PAUSE = 0.32;            /* et molekyle i indgrebet */

    /* ----- Opstillingerne ----------------------------------------------------------- */
    var OPST = {
        modvirk: {
            reak: "co", K: 4, stoffer: ["CO", "H2O", "CO2", "H2"], side: { CO: -1, H2O: -1, CO2: 1, H2: 1 },
            formel: { CO: "CO", H2O: "H₂O", CO2: "CO₂", H2: "H₂" }, tilst: "(g)",
            x: { CO: 395, H2O: 530, CO2: 670, H2: 805 }, plus: [462, 737], pil: 600,
            pilSide: { CO: -1, H2O: -1, CO2: 1, H2: 1 }, retY: 50, retTekstY: 79,
            kar: { navn: "beholder", x: 260, y: 32, b: 680, h: 360 },
            bund: 372, rh: 25, k: 1.2, maks: 9, midt: { x: 600, y: 250 }, ligY: 133, talY: 55, skemaY: 19,
            app: {
                flaske: { x: 150, y: 132, b: 73, h: 260 },
                hane: { x: 939, y: 146, b: 160, h: 60 }
            }
        },
        blod: {
            reak: "hb", K: 0.5, stoffer: ["Hb", "O2", "HbO2"], side: { Hb: -1, O2: -1, HbO2: 1 },
            formel: { Hb: "Hb", O2: "O₂", HbO2: "HbO₂" }, tilst: "(aq)",
            x: { Hb: 430, O2: 590, HbO2: 790 }, plus: [510], pil: 682,
            pilSide: { Hb: -1, O2: -1, HbO2: 1 },
            kar: { navn: "blodkar", x: 250, y: 62, b: 700, h: 330 },
            bund: 330, rh: 21, k: 0.95, maks: 10, midt: { x: 682, y: 225 }, ligY: 138, talY: 92, skemaY: 22,
            app: {
                lunger: { x: 18, y: 150, b: 215, h: 230 },
                muskel: { x: 968, y: 168, b: 220, h: 216 },
                bjerg: { x: 966, y: 226, b: 220, h: 162 }
            }
        }
    };

    function SimSoejler(navn) {
        this.C = OPST[navn];
        this.navn = navn;
        this.bordY = 392;
        this.tid = 0;
        this.n = {};
        this.flyv = [];
        this.film = null;
        this.vis = {};          /* hvilke apparater der staar fremme */
        this.pile = null;
        this.fri = false;
        this.fremhaev = 0;      /* 0-1: hvor stort og gult skiltet "ikke i ligevægt" er */
        this.nulN({});
        this.reakNu = false; this.reakKlik = 0; this.reakStatus = null; this.ligVist = 0;
    }
    var P = SimSoejler.prototype;
    NK.SimSoejler = SimSoejler;

    P.nulN = function (n) {
        var mig = this;
        this.C.stoffer.forEach(function (s) { mig.n[s] = n[s] || 0; });
    };
    P.kopi = function () { var u = {}, mig = this; this.C.stoffer.forEach(function (s) { u[s] = mig.n[s]; }); return u; };

    /* ----- Opgaverne -------------------------------------------------------------------- */
    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.fri = false;
        this.nulN(o.start);
        this.flyv = [];
        this.film = null;
        this.vis = {};
        this.vis[o.app] = true;
        this.pile = { ind: o.ind.s, n0: this.kopi(), n1: null, n2: null, mod: false, retning: 0, alle: false };
        this.seIgenN = null;
        this.nulReak();
    };
    /* Reaktionstrinet: aabent (reakNu), antal klik, og hvordan det sidste endte ("igen" eller "lig") */
    P.nulReak = function () { this.reakNu = false; this.reakKlik = 0; this.reakStatus = null; this.ligVist = 0; };
    P.reaktionStart = function () { this.nulReak(); this.reakNu = !this.lig(); };
    P.friStart = function () {
        this.opg = null;
        this.fri = true;
        this.nulN(this.navn === "modvirk" ? { CO: 2, H2O: 2, CO2: 4, H2: 4 } : { Hb: 4, O2: 3, HbO2: 6 });
        this.flyv = [];
        this.film = null;
        this.vis = this.navn === "modvirk" ? { flaske: true, hane: true } : { lunger: true, muskel: true };
        this.pile = null;
        this.nulReak();
    };

    /* ----- Kemien ------------------------------------------------------------------------- */
    P.Y = function (n) {
        n = n || this.n;
        var C = this.C, t = 1, b = 1;
        C.stoffer.forEach(function (s) { if (C.side[s] > 0) t *= n[s]; else b *= n[s]; });
        return b > 0 ? t / b : Infinity;
    };
    P.afstand = function (n) {
        var C = this.C, t = 1, b = 1;
        C.stoffer.forEach(function (s) { if (C.side[s] > 0) t *= n[s] + 0.01; else b *= n[s] + 0.01; });
        return Math.abs(Math.log(t / b) - Math.log(C.K));
    };
    /* Den retning, der bringer Y naermere K (+1 mod hoejre, -1 mod venstre, 0 = ligevaegt) */
    P.retning = function () {
        var C = this.C, n = this.n, mig = this, bedst = 0, a0 = this.afstand(n);
        [1, -1].forEach(function (r) {
            var m = {}, ok = true;
            C.stoffer.forEach(function (s) { m[s] = n[s] + C.side[s] * r; if (m[s] < 0 || m[s] > C.maks) ok = false; });
            if (ok && mig.afstand(m) < a0 - 1e-9) { bedst = r; a0 = mig.afstand(m); }
        });
        return bedst;
    };
    P.lig = function () { return !this.iGang() && this.retning() === 0; };
    P.indgrebSket = function () { return !!this.pile && !!this.pile.n1 && !this.iGang(); };
    P.iGang = function () { return this.flyv.length > 0 || !!this.film || !!this.autoReager; };

    /* ----- Geometrien ---------------------------------------------------------------------- */
    P.plads = function (s, i) { var C = this.C; return { x: C.x[s], y: C.bund - C.rh * (i + 0.5) }; };
    P.niveau = function (s, n) { return this.C.bund - this.C.rh * n; };
    P.karKasse = function () { var k = this.C.kar; return { x: k.x + 16, y: k.y + (this.navn === "modvirk" ? 88 : 60), b: k.b - 32, h: k.h - (this.navn === "modvirk" ? 92 : 120) }; };
    P.appKasse = function (id) {
        var a = this.C.app[id];
        if (!a) return null;
        if (id === "hane") return { x: a.x + 40, y: a.y - 6, b: a.b - 40, h: a.h + 12 };
        return { x: a.x, y: a.y, b: a.b, h: a.h };
    };
    /* Vejen, et molekyle tager ind i eller ud af beholderen */
    P.ind = function () {
        var C = this.C;
        if (this.navn === "modvirk") { var f = C.app.flaske; return [{ x: f.x + f.b, y: f.y + 0.1234 * f.h }, { x: C.kar.x + 26, y: f.y + 0.1234 * f.h }]; }
        if (this.vis.bjerg) return [{ x: 1075, y: 320 }, { x: 1000, y: 250 }, { x: C.kar.x + C.kar.b - 24, y: 226 }];
        return [{ x: 130, y: 250 }, { x: 225, y: 228 }, { x: C.kar.x + 24, y: 226 }];
    };
    P.ud = function () {
        var C = this.C;
        if (this.navn === "modvirk") { var h = C.app.hane; return [{ x: C.kar.x + C.kar.b - 24, y: h.y + 0.285 * h.h }, { x: h.x + h.b + 8, y: h.y + 0.285 * h.h }]; }
        return [{ x: C.kar.x + C.kar.b - 24, y: 226 }, { x: 1010, y: 240 }, { x: 1080, y: 285 }];
    };

    /* ----- Indgrebet ----------------------------------------------------------------------- */
    P.indgreb = function (s, d) {
        var C = this.C, mig = this, i, vej;
        if (this.pile && !this.pile.n1) this.pile.n0 = this.kopi();
        var maal = this.n[s] + d;
        maal = Math.max(0, Math.min(C.maks, maal));
        d = maal - this.n[s];
        if (!d) return;
        if (this.pile) { this.pile.ind = s; this.pile.n1 = null; this.pile.n2 = null; this.pile.mod = false; this.pile.retning = 0; }
        this.indMaal = { s: s, til: maal };
        if (d > 0) {
            vej = this.ind();
            for (i = 0; i < d; i++) this.flyv.push({ s: s, t: -i * IND_PAUSE, d: IND_TID + 0.25 * vej.length, vej: vej, ind: true, slot: this.n[s] + i });
        } else {
            vej = this.ud();
            for (i = 0; i < -d; i++) {
                (function (j) {
                    mig.flyv.push({ s: s, t: -j * IND_PAUSE, d: IND_TID + 0.25 * vej.length, vej: vej, ind: false, slot: mig.n[s] - 1 - j });
                }(i));
            }
        }
    };
    P.klikApp = function (id) {
        var o = this.opg;
        if (o) { this.indgreb(o.ind.s, o.ind.d); return; }
        if (id === "flaske") this.indgreb("CO", 2);
        else if (id === "hane") this.indgreb("H2", -2);
        else if (id === "lunger") this.indgreb("O2", 3);
        else if (id === "muskel") this.indgreb("O2", -3);
    };

    /* ----- Reaktionen: ét saet molekyler ----------------------------------------------- */
    P.reager = function (r) {
        var C = this.C, mig = this, R = REAK[C.reak];
        r = r || this.retning();
        if (!r || this.film || this.flyv.length) return false;
        var fra = r > 0 ? R.venstre : R.hoejre, til = r > 0 ? R.hoejre : R.venstre;
        var m = C.midt, k = C.k;
        function moede(liste) {
            if (liste.length === 1) return [{ x: m.x, y: m.y }];
            var a = H.maal(liste[0].s).b * k, b = H.maal(liste[1].s).b * k;
            return [{ x: m.x - b * 0.25 - a * 0.75 - 4, y: m.y }, { x: m.x + a * 0.25 + b * 0.75 + 4, y: m.y + 3 }];
        }
        var mf = moede(fra), mt = moede(til);
        var film = { t: 0, r: r, fra: [], til: [], atomer: {} };
        fra.forEach(function (d, i) {
            var p = mig.plads(d.s, mig.n[d.s] - 1);
            mig.n[d.s]--;
            film.fra.push({ s: d.s, id: d.id, p0: p, p1: mf[i] });
        });
        til.forEach(function (d, i) {
            var p = mig.plads(d.s, mig.n[d.s] + mig.ventende(d.s));
            film.til.push({ s: d.s, id: d.id, p0: mt[i], p1: p });
        });
        this.film = film;
        return true;
    };
    P.ventende = function (s) {
        var f = this.film, n = 0;
        if (f) f.til.forEach(function (d) { if (d.s === s) n++; });
        return n;
    };
    /* Atomernes pladser i et molekyle med midte i p */
    function atomer(s, id, p, k) {
        var u = {};
        H.FORM[s].forEach(function (d, i) { u[id[i]] = { a: d[0], x: p.x + d[1] * k, y: p.y + d[2] * k }; });
        return u;
    }

    P.klikKar = function () {
        if (this.reager()) { this.harReageret = true; if (this.reakNu) this.reakKlik++; }
    };
    /* Antallet af stof s lige nu, ogsaa midt i filmen: det molekyle, der forlader
       soejlen, eller det, der saetter sig, taeller med en broekdel (den blaa pil) */
    P.antalNu = function (s) {
        var f = this.film, n = this.n[s];
        if (!f) return n;
        f.fra.forEach(function (d) { if (d.s === s) n += 1 - NK.blod(Math.min(1, f.t / A_TID)); });
        f.til.forEach(function (d) { if (d.s === s) n += NK.blod(Math.max(0, Math.min(1, (f.t - A_TID - B_TID) / C_TID))); });
        return n;
    };

    /* ----- Opdatering ----------------------------------------------------------------------- */
    P.opdater = function (dt) {
        var mig = this, C = this.C;
        this.tid += dt;
        /* Molekylerne i indgrebet */
        if (this.autoReager && !this.film && !this.flyv.length && !this.reager()) this.autoReager = false;
        this.flyv.forEach(function (f) {
            f.t += dt;
            if (!f.ind && !f.startet && f.t >= 0) { f.startet = true; mig.n[f.s] = Math.max(0, mig.n[f.s] - 1); }
        });
        var faerdige = this.flyv.filter(function (f) { return f.t >= f.d; });
        faerdige.forEach(function (f) { if (f.ind) mig.n[f.s] = Math.min(C.maks, mig.n[f.s] + 1); });
        this.flyv = this.flyv.filter(function (f) { return f.t < f.d; });
        if (faerdige.length && !this.flyv.length && this.pile && !this.pile.n1) this.pile.n1 = this.kopi();
        /* Filmen */
        if (this.film) {
            var f = this.film;
            f.t += dt;
            if (f.t >= A_TID + B_TID + C_TID) {
                f.til.forEach(function (d) { mig.n[d.s]++; });
                this.film = null;
                if (this.pile && this.pile.n1 && this.retning() === 0) this.pile.n2 = this.kopi();
                if (this.reakNu) {
                    this.reakStatus = this.retning() === 0 ? "lig" : "igen";
                    if (this.reakStatus === "lig") { this.reakNu = false; this.ligVist = 1.6; }
                }
            }
        }
        /* Skiltet "ikke i ligevægt" vokser og skrumper blødt */
        if (this.ligVist > 0) this.ligVist -= dt;
        var maal = this.reakNu || this.ligVist > 0 ? 1 : 0;
        this.fremhaev += (maal - this.fremhaev) * Math.min(1, dt * 6);
        if (Math.abs(maal - this.fremhaev) < 0.002) this.fremhaev = maal;
    };

    /* ----- Det, kortet kan bruge ------------------------------------------------------------- */
    P.visMod = function () { if (this.pile) { this.pile.mod = true; if (!this.pile.n2) this.pile.n2 = this.kopi(); } };
    P.visRetning = function () { if (this.pile) this.pile.retning = this.pile.n2 && this.pile.n1 ? (this.Y(this.pile.n1) < this.C.K ? 1 : -1) : 0; };
    /* Alt fremme (en loest opgave): efter indgrebet og efter forskydningen */
    P.faerdig = function () {
        var o = this.opg, C = this.C;
        this.flyv = [];
        this.film = null;
        this.nulN(o.start);
        this.pile.n0 = this.kopi();
        this.n[o.ind.s] = Math.max(0, Math.min(C.maks, this.n[o.ind.s] + o.ind.d));
        this.pile.n1 = this.kopi();
        var r, g = 0;
        while ((r = this.retning()) !== 0 && g++ < 20) {
            var mig = this;
            C.stoffer.forEach(function (s) { mig.n[s] += C.side[s] * r; });
        }
        this.pile.n2 = this.kopi();
        this.pile.mod = true;
        this.visRetning();
        this.nulReak();
    };
    P.springIndgreb = function () {
        var o = this.opg;
        this.flyv = [];
        this.film = null;
        this.n[o.ind.s] = Math.max(0, Math.min(this.C.maks, o.start[o.ind.s] + o.ind.d));
        this.pile.n1 = this.kopi();
    };
    P.springReaktion = function () {
        var r, g = 0, C = this.C, mig = this;
        if (!this.pile.n1) this.springIndgreb();
        this.film = null;
        while ((r = this.retning()) !== 0 && g++ < 20) C.stoffer.forEach(function (s) { mig.n[s] += C.side[s] * r; });
        this.pile.n2 = this.kopi();
        if (this.reakNu) { this.reakNu = false; this.reakStatus = "lig"; this.ligVist = 1.6; }
    };
    /* Se igen: reaktionen fra lige efter indgrebet, med alle saet efter hinanden */
    P.seIgenReaktion = function () {
        if (!this.pile || !this.pile.n1) return;
        this.nulN(this.pile.n1);
        this.film = null;
        this.flyv = [];
        this.autoReager = true;
        this.reakNu = false;
    };
    P.seIgenIndgreb = function () {
        var o = this.opg;
        this.nulN(o.start);
        this.film = null;
        this.flyv = [];
        this.pile.n1 = null;
        this.reakNu = false;
        this.indgreb(o.ind.s, o.ind.d);
    };

    /* ----- Steder og klik -------------------------------------------------------------------- */
    P.sted = function (id) {
        if (id === "kar") { var k = this.karKasse(); k.luft = 6; k.side = this.navn === "modvirk" ? "hoejre" : "under"; return k; }
        var a = this.appKasse(id);
        if (a) { a.luft = 6; a.side = { flaske: "venstre", hane: "under", lunger: "over", muskel: "over", bjerg: "over" }[id] || "over"; return a; }
        return null;
    };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        var mig = this, svar = null;
        Object.keys(this.vis).forEach(function (id) { if (mig.vis[id] && H.inden(pt, mig.appKasse(id), 4)) svar = id; });
        if (svar) return svar;
        if (H.inden(pt, this.karKasse(), 2)) return "kar";
        return null;
    };
    P.klik = function (id) {
        if (id === "kar") this.klikKar();
        else this.klikApp(id);
    };

    /* ----- Tegningen -------------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var C = this.C;
        this.tegnApparater(ctx, over);
        this.tegnKar(ctx, over === "kar");
        this.tegnSkema(ctx);
        this.tegnSoejler(ctx);
        this.tegnPile(ctx);
        this.tegnFlyv(ctx);
        this.tegnFilm(ctx);
        this.tegnLig(ctx);
        if (this.reakNu && this.reakKlik > 0 && !this.iGang() && this.retning() !== 0) this.tegnKlikIgen(ctx, tid);
        void C;
    };

    /* "Klik igen" i samme gule boble som motorens "Klik" (motoren viser den kun foerste gang) */
    P.tegnKlikIgen = function (ctx, tid) {
        var s = this.sted("kar"), m = s.luft, side = s.side, tekst = "Klik igen", hop = Math.sin((tid || this.tid) * 4) * 2.5;
        ctx.save();
        ctx.font = "600 17px Lexend, 'Segoe UI', sans-serif";
        var b = ctx.measureText(tekst).width + 26, h = 32, x, y;
        if (side === "hoejre") { x = s.x + s.b + m + 14 + hop; y = s.y + s.h / 2 - h / 2; }
        else { x = s.x + s.b / 2 - b / 2; y = s.y + s.h + m + 4 + hop; }     /* lidt hoejere end motorens, saa den gaar fri af Se igen */
        x = Math.max(4, Math.min(1200 - b - 4, x));
        ctx.fillStyle = "#ffdf6b";
        ctx.beginPath();
        if (side === "hoejre") { ctx.moveTo(x - 10, y + h / 2); ctx.lineTo(x + 2, y + 8); ctx.lineTo(x + 2, y + h - 8); }
        else { var px = s.x + s.b / 2; ctx.moveTo(px, y - 10); ctx.lineTo(px - 9, y + 2); ctx.lineTo(px + 9, y + 2); }
        ctx.closePath();
        ctx.fill();
        H.rundt(ctx, x, y, b, h, 8);
        ctx.fill();
        ctx.fillStyle = "#33290a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, x + b / 2, y + h / 2 + 1);
        ctx.restore();
    };

    P.tegnKar = function (ctx, lys) {
        var k = this.C.kar;
        H.figur(ctx, k.navn, k.x, k.y, k.b, k.h, function (c, x, y, b, h) {
            c.save();
            c.strokeStyle = "rgba(200, 230, 225, 0.7)";
            c.lineWidth = 5;
            H.rundt(c, x + 8, y + 40, b - 16, h - 44, 12);
            c.stroke();
            c.restore();
        });
        if (lys) {
            ctx.save();
            ctx.fillStyle = "rgba(242, 197, 61, 0.06)";
            var kk = this.karKasse();
            H.rundt(ctx, kk.x, kk.y, kk.b, kk.h, 10);
            ctx.fill();
            ctx.restore();
        }
    };

    P.tegnSkema = function (ctx) {
        var C = this.C, mig = this, y = C.skemaY;
        C.stoffer.forEach(function (s) {
            var x = C.x[s], f = C.formel[s];
            var b1 = H.bredde(ctx, f, 30, "600"), b2 = H.bredde(ctx, C.tilst, 18, "500");
            var x0 = x - (b1 + b2) / 2;
            H.tekst(ctx, f, x0, y, 30, F.LYS, "left", "600");
            H.tekst(ctx, C.tilst, x0 + b1 + 1, y + 4, 18, F.SVAG, "left", "500");
            /* Antallet under formlen */
            H.pille(ctx, String(mig.n[s]), x, C.talY, 18, "#2f3441", "#f3f5f8", "#4a5060");
        });
        C.plus.forEach(function (x) { H.tekst(ctx, "+", x, y, 30, F.SVAG, "center", "500"); });
        H.tekst(ctx, "⇌", C.pil, y, 34, F.LYS, "center", "500");
    };

    P.tegnSoejler = function (ctx) {
        var C = this.C, mig = this;
        C.stoffer.forEach(function (s) {
            for (var i = 0; i < mig.n[s]; i++) {
                var p = mig.plads(s, i);
                H.molekyle(ctx, s, p.x, p.y, C.k);
            }
        });
    };

    P.tegnFlyv = function (ctx) {
        var C = this.C, mig = this;
        this.flyv.forEach(function (f) {
            if (f.t < 0) return;
            var u = Math.min(1, f.t / f.d), punkter;
            var slot = mig.plads(f.s, f.slot);
            punkter = f.ind ? f.vej.concat([slot]) : [slot].concat(f.vej);
            var p = vej(punkter, NK.blod(u));
            var alfa = 1;
            if (!f.ind && u > 0.8) alfa = (1 - u) / 0.2;
            if (f.ind && u < 0.12 && mig.navn === "blod") alfa = u / 0.12;
            H.molekyle(ctx, f.s, p.x, p.y, C.k, alfa);
        });
    };
    function vej(pk, u) {
        var l = [], sum = 0, i;
        for (i = 1; i < pk.length; i++) { var d = Math.hypot(pk[i].x - pk[i - 1].x, pk[i].y - pk[i - 1].y); l.push(d); sum += d; }
        var m = u * sum;
        for (i = 0; i < l.length; i++) {
            if (m <= l[i] || i === l.length - 1) {
                var v = l[i] > 0 ? Math.min(1, m / l[i]) : 1;
                return { x: pk[i].x + (pk[i + 1].x - pk[i].x) * v, y: pk[i].y + (pk[i + 1].y - pk[i].y) * v };
            }
            m -= l[i];
        }
        return pk[pk.length - 1];
    }

    P.tegnFilm = function (ctx) {
        var f = this.film, C = this.C, k = C.k;
        if (!f) return;
        var t = f.t, liste = [];
        if (t < A_TID) {
            var u = NK.blod(t / A_TID);
            f.fra.forEach(function (d) {
                var p = { x: d.p0.x + (d.p1.x - d.p0.x) * u, y: d.p0.y + (d.p1.y - d.p0.y) * u };
                liste.push({ s: d.s, p: p });
            });
            liste.forEach(function (m) { H.molekyle(ctx, m.s, m.p.x, m.p.y, k); });
            return;
        }
        if (t < A_TID + B_TID) {
            var v = NK.blod((t - A_TID) / B_TID), fra = {}, til = {};
            f.fra.forEach(function (d) { var a = atomer(d.s, d.id, d.p1, k); Object.keys(a).forEach(function (q) { fra[q] = a[q]; }); });
            f.til.forEach(function (d) { var a = atomer(d.s, d.id, d.p0, k); Object.keys(a).forEach(function (q) { til[q] = a[q]; }); });
            /* Brintatomer og kulstof tegnes foerst, saa oxygen ligger oeverst som i molekylerne */
            var ider = Object.keys(fra).sort(function (a, b) { return (grund(a) === "O" ? 1 : 0) - (grund(b) === "O" ? 1 : 0); });
            ider.forEach(function (q) {
                var a = fra[q], b = til[q] || a;
                var x = a.x + (b.x - a.x) * v, y = a.y + (b.y - a.y) * v;
                var g = grund(q), hbu = g === "Hb" ? (f.r > 0 ? v : 1 - v) : 0;
                H.kugle(ctx, x, y, H.R[g] * k, g, 1, hbu);
            });
            return;
        }
        var w = NK.blod((t - A_TID - B_TID) / C_TID);
        f.til.forEach(function (d) {
            H.molekyle(ctx, d.s, d.p0.x + (d.p1.x - d.p0.x) * w, d.p0.y + (d.p1.y - d.p0.y) * w, k);
        });
    };

    /* "i ligevægt" eller "ikke i ligevægt" over midten af beholderen */
    P.tegnLig = function (ctx) {
        var C = this.C, f = this.fremhaev;
        if (this.flyv.length) return;
        var lig = this.retning() === 0;
        if (this.film) lig = false;
        if (f < 0.01) {
            H.pille(ctx, lig ? "i ligevægt" : "ikke i ligevægt", C.midt.x, C.ligY, 16, lig ? "#dcf2ee" : "#3a3328", lig ? F.GROEN : "#f0c48a", lig ? null : "#8a6a3a");
            return;
        }
        /* Reaktionstrinet: stort og gult, mens der mangler klik; stort og groent, naar der er ligevaegt */
        var px = 16 + 3 * f, tekst = lig ? "i ligevægt" : (this.reakKlik > 0 ? "ikke i ligevægt endnu" : "ikke i ligevægt");
        /* Skubbes til hoejre, hvis det stoeder ind i "indgreb" (fane 2: pilene ved O₂ staar under midten) */
        var x = C.midt.x, bb = H.bredde(ctx, tekst, px, "600") + px * 1.1, hh = px * 1.65, r = this._indRekt;
        if (r && r.y < C.ligY + hh / 2 + 4 && r.y + r.h > C.ligY - hh / 2 - 4 && r.x < x + bb / 2 + 8 && r.x + r.b > x - bb / 2 - 8) x = r.x + r.b + 10 + bb / 2;
        ctx.save();
        ctx.shadowColor = lig ? "rgba(63, 191, 160, " + (0.55 * f) + ")" : "rgba(242, 197, 61, " + ((0.45 + 0.2 * Math.sin(this.tid * 3)) * f) + ")";
        ctx.shadowBlur = 16 * f;
        if (lig) H.pille(ctx, tekst, x, C.ligY, px, "#dcf2ee", F.GROEN, F.GROEN);
        else H.pille(ctx, tekst, x, C.ligY, px, "#ffdf6b", "#33290a", "#c9961a");
        ctx.restore();
    };

    /* Den orange og den blaa pil ved det stof, indgrebet handler om */
    P.tegnPile = function (ctx) {
        var p = this.pile, C = this.C;
        this._indRekt = null;
        if (!p || !p.ind) return;
        var s = p.ind, side = C.pilSide[s], x0 = C.x[s] + side * (H.maal(s).b * C.k + 16);
        var x1 = x0 + side * 44;
        var a = p.n0[s], b = p.n1 ? p.n1[s] : this.n[s];
        if (!p.n1 && !this.flyv.length) return;
        var ya = this.niveau(s, a), yb = this.niveau(s, b);
        H.lodretPil(ctx, x0, ya, yb, F.ORANGE, 12);
        /* "indgreb" over den oeverste ende af den orange pil (der staar ingen molekyler) */
        if (p.n1) this._indRekt = H.pille(ctx, "indgreb", x0 + side * 6, Math.min(ya, yb) - 17, 13, "#fdeedd", F.ORANGE_M);
        if (p.n1) {
            /* Den blaa vokser med reaktionen: fra antallet lige efter indgrebet til antallet nu */
            var yc = this.niveau(s, this.antalNu(s)), l = Math.abs(yc - yb);
            H.lodretPil(ctx, x1, yb, yc, F.BLAA, 12);
            if (l > 6) {
                /* "modvirker" ved spidsen af den blaa pil, ude til siden for den orange */
                var ym = yc + (yc < yb ? -16 : 16);
                if (Math.abs(ym - (Math.min(ya, yb) - 17)) < 24) ym = yc + (yc < yb ? 16 : -16);
                ctx.save();
                ctx.globalAlpha *= Math.min(1, (l - 6) / 12);
                H.pille(ctx, "modvirker", x1 + side * 10, ym, 12, F.BLAA_L, F.BLAA_M);
                ctx.restore();
            }
        }
        if (p.retning) {
            /* Fane 1: under ⇌ i skemaet (soejlerne staar for taet inde i beholderen). Fane 2: midt i blodet. */
            var m = C.midt, x = C.retY ? C.pil : m.x, y = C.retY || m.y - 40, ty = C.retTekstY || y + 26;
            H.vandretPil(ctx, x - p.retning * 34, x + p.retning * 34, y, F.BLAA, 13);
            H.pille(ctx, p.retning > 0 ? "mod højre" : "mod venstre", x, ty, 14, F.BLAA_L, F.BLAA_M);
        }
    };

    /* ----- Apparaterne ---------------------------------------------------------------------- */
    P.tegnApparater = function (ctx, over) {
        var C = this.C, v = this.vis, mig = this;
        if (this.navn === "modvirk") {
            if (v.flaske) this.tegnFlaske(ctx, over === "flaske");
            if (v.hane) this.tegnHane(ctx, over === "hane");
            return;
        }
        ["lunger", "muskel", "bjerg"].forEach(function (id) {
            if (!v[id]) return;
            var a = C.app[id];
            H.figur(ctx, id, a.x, a.y, a.b, a.h, function (c, x, y, b, h) {
                c.save(); c.fillStyle = id === "lunger" ? "#e59a9a" : (id === "muskel" ? "#b8323a" : "#9aa1aa");
                H.rundt(c, x + 10, y + 10, b - 20, h - 20, 30); c.fill(); c.restore();
            }, over === id ? 1 : 0.96);
            var navn = id === "lunger" ? "lungerne" : (id === "muskel" ? "musklen" : "3 uger i bjergene");
            H.pille(ctx, navn, a.x + a.b / 2, a.y + a.h + 0 - 2, 15, "#2f3441", "#e9eef4", "#4a5060");
            void mig;
        });
    };
    P.tegnFlaske = function (ctx, lys) {
        var f = this.C.app.flaske, s = this.opg ? this.opg.ind.s : "CO";
        var ud = { x: f.x + f.b - 2, y: f.y + 0.1234 * f.h }, ind = { x: this.C.kar.x + 22, y: ud.y };
        /* Slangen fra flasken til beholderen */
        ctx.save();
        ctx.strokeStyle = "#5d6470";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(ud.x, ud.y); ctx.lineTo(ind.x, ind.y); ctx.stroke();
        ctx.strokeStyle = "#8b929d";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ud.x, ud.y - 1.5); ctx.lineTo(ind.x, ind.y - 1.5); ctx.stroke();
        ctx.restore();
        H.figur(ctx, "gasflaske", f.x, f.y, f.b, f.h, function (c, x, y, b, h) {
            c.save(); c.fillStyle = "#7c828c"; H.rundt(c, x, y + h * 0.12, b * 0.9, h * 0.88, 14); c.fill(); c.restore();
        });
        /* Formlen paa etiketten */
        var cx = f.x + f.b * 0.458, cy = f.y + f.h * 0.436;
        H.tekst(ctx, this.C.formel[s], cx, cy, 24, "#111", "center", "700");
        void lys;
    };
    P.tegnHane = function (ctx, lys) {
        var h = this.C.app.hane, y = h.y + 0.285 * h.h, x0 = this.C.kar.x + this.C.kar.b - 22;
        ctx.save();
        ctx.strokeStyle = "#5d6470";
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(h.x + 6, y); ctx.stroke();
        ctx.restore();
        H.figur(ctx, "hane", h.x, h.y, h.b, h.h, function (c, x, yy, b, hh) {
            c.save(); c.fillStyle = "#8b929d"; H.rundt(c, x, yy + hh * 0.1, b, hh * 0.4, 6); c.fill(); c.restore();
        });
        H.pille(ctx, "kun H₂ slipper ud", h.x + h.b / 2 + 8, h.y - 28, 14, "#2f3441", "#e9eef4", "#4a5060");
        void lys;
    };

    /* ----- Hjaelp til selvtesten og konsollen --------------------------------------------------- */
    P.tilstandTekst = function () { var mig = this; return this.C.stoffer.map(function (s) { return s + " " + mig.n[s]; }).join(", "); };
}());
