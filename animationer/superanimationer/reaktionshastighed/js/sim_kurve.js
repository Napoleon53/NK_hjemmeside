/* =====================================================================
   sim_kurve.js - fane 1: Kurven (T22, 3. dec. 2026)

   Bogens forsøg i B1.1: klorin hældes i en opløsning af brilliant blue
   (E133), og opløsningen bliver blegere. [E133] halveres hvert minut:
   10,0 µM ved 0 s, 5,0 µM ved 60 s, 2,5 µM ved 120 s osv. (bogens tabel).
   Grafen tegnes, mens reaktionen kører. Opgave 4 skifter til bogens
   eksempel med ammoniak: N₂ + 3 H₂ → 2 NH₃ i en beholder.

   Arket og mærkerne på grafen styres af listen arkR ("p60?" er punktet
   ved 60 s med "?", "p60" det samme med tallet).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;
    var BORD = 384;
    var GLAS = { x: 46, y: 138, b: 178, h: 246 };       /* bægerglassets foto */
    var UR = { x: 246, b: 64 };
    var FLASKE = { x: 366, y: BORD };
    var HAELD = { x: 326, y: 62, v: -1.95 };           /* halsen lige over glassets kant */
    var T_MAKS = 300, FART = 40;          /* 300 s på 7,5 s */
    var BEH = { x: 50, y: -7, b: 720, h: 391 };        /* gaskammerets foto */

    function konc(t) { return 10 * Math.pow(2, -t / 60); }
    /* Bogens tabel er afrundet: 1,3 og 0,6 og 0,3 µM */
    var TABEL = [[0, 10.0], [60, 5.0], [120, 2.5], [180, 1.3], [240, 0.6], [300, 0.3]];

    function SimKurve() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.G = new H.Graf({ x: 536, y: 56, b: 600, h: 262, xm: 300, ym: 10, xs: 60, ys: 2,
            xt: "Tid / s", yt: "[E133] / µM", yf: function (v) { return String(v); } });
        this.nyt("kurve");
    }
    var P = SimKurve.prototype;
    P.byg = function (lag) { this.ark = new H.Ark(lag, 14, 14, 432); };

    /* ----- Tilstanden ---------------------------------------------------------- */
    P.nyt = function (slags) {
        this.slags = slags;
        this.t = 0;
        this.haeldt = false;
        this.koer = false;
        this.haeld = null;
        if (slags === "nh3") this.nyBeholder();
    };
    /* Arket står til venstre for grafen, når glasset er væk, og til højre for beholderen */
    P.flytArk = function () {
        var e = this.ark.e, nh = this.slags === "nh3";
        e.style.left = (nh ? 800 : 14) + "px";
        e.style.top = (nh ? 40 : 14) + "px";
        e.style.width = (nh ? 370 : 432) + "px";
    };
    P.glasVist = function () { return this.slags === "kurve" && !(this.opg && this.opg.udenGlas && !(this.motor && this.motor.erFri())); };
    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.nyt(o.slags || "kurve");
        if (this.ark) this.flytArk();
        this.saetArk(o.ark || []);
        if (o.foer) o.foer(this);
    };
    P.friStart = function () { this.nyt("kurve"); this.saetArk([]); if (this.ark) this.flytArk(); };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };
    P.erstatArk = function (fra, til) { var i = this.arkR.indexOf(fra); if (i >= 0) this.arkR[i] = til; else this.tilfoejArk(til); };
    P.har = function (k) { return this.arkR.indexOf(k) >= 0; };
    P.harEn = function (k) { return this.har(k) || this.har(k + "?"); };
    P.iGang = function () { return !!this.haeld || this.koer || (this.slags === "nh3" && !!this.reak); };

    /* Hele forløbet er fremme (en opgave, der er løst, eller en senere opgave) */
    P.helKurve = function () { this.haeldt = true; this.t = T_MAKS; this.koer = false; this.haeld = null; };
    P.haeldKlorin = function () {
        if (this.haeld || this.koer) return;
        this.t = 0;
        this.haeldt = false;
        this.haeld = { t: 0 };
    };
    P.seIgenKurve = function () { this.haeldKlorin(); };

    /* ----- Beholderen med ammoniak -------------------------------------------- */
    P.nyBeholder = function () {
        var rnd = froe(11), m = [];
        var nN = 4, nH = 12, i, cel = [];
        /* 16 pladser i et gitter med lidt tilfældighed, så intet ligger oven i hinanden */
        for (i = 0; i < 16; i++) cel.push(i);
        var I = H.inderside("beholder", BEH.x, BEH.y, BEH.b, BEH.h);
        var plads = cel.map(function (c) { return { x: I.x + 80 + (c % 4) * 150 + (rnd() - 0.5) * 50, y: I.y + 30 + Math.floor(c / 4) * 50 + (rnd() - 0.5) * 14 }; });
        var orden = [5, 0, 10, 15, 1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14];
        for (i = 0; i < nN + nH; i++) {
            var q = plads[orden[i]];
            m.push({ s: i < nN ? "N2" : "H2", x: q.x, y: q.y, v: rnd() * 6.28, f: rnd() * 6.28, a: 1 });
        }
        /* Det N₂, der skal reagere, står tæt på midten */
        this.mol = m;
        this.reak = null;
        this.antalReag = 0;
    };
    P.taelBeh = function (s) { return this.mol.filter(function (q) { return q.s === s && q.a > 0.5 && !q.vaek; }).length; };
    P.maalN2 = function () {
        for (var i = 0; i < this.mol.length; i++) if (this.mol[i].s === "N2" && !this.mol[i].vaek) return this.mol[i];
        return null;
    };
    /* Ét N₂ reagerer: de tre nærmeste H₂ glider hen til det, og så bliver de til 2 NH₃ */
    P.reager = function () {
        if (this.reak) return;
        var n = this.maalN2();
        if (!n) return;
        var h = this.mol.filter(function (q) { return q.s === "H2" && !q.vaek; })
            .sort(function (a, b) { return Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y); }).slice(0, 3);
        h.forEach(function (q, i) { q.fra = { x: q.x, y: q.y }; q.til = { x: n.x + Math.cos(i * 2.1 + 0.5) * 46, y: n.y + Math.sin(i * 2.1 + 0.5) * 46 }; });
        this.reak = { t: 0, n: n, h: h };
    };
    P.reaktionFaerdig = function () {
        var r = this.reak, n = r.n;
        n.vaek = true;
        r.h.forEach(function (q) { q.vaek = true; });
        this.mol.push({ s: "NH3", x: n.x - 46, y: n.y, v: 0, f: 0, a: 1, ny: 0 });
        this.mol.push({ s: "NH3", x: n.x + 46, y: n.y, v: 3.14, f: 2, a: 1, ny: 0 });
        this.antalReag++;
        this.reak = null;
    };
    P.seIgenNh3 = function () { this.nyBeholder(); this.reager(); };
    P.reagerStraks = function () { if (!this.antalReag) { this.reager(); if (this.reak) this.reaktionFaerdig(); } };

    /* ----- Opdatering ------------------------------------------------------------ */
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.haeld) {
            this.haeld.t += dt / 1.8;
            if (this.haeld.t >= 0.55 && !this.haeldt) this.haeldt = true;
            if (this.haeld.t >= 1) { this.haeld = null; this.koer = true; }
        }
        if (this.koer) {
            this.t = Math.min(T_MAKS, this.t + dt * FART);
            if (this.t >= T_MAKS) this.koer = false;
        }
        if (this.slags === "nh3") {
            var B = H.inderside("beholder", BEH.x, BEH.y, BEH.b, BEH.h);
            this.mol.forEach(function (q) {
                if (q.vaek) return;
                if (q.til) return;
                q.f += dt * 0.4;
                q.x += Math.cos(q.f) * dt * 4;
                q.y += Math.sin(q.f * 1.3) * dt * 3;
                q.v += dt * 0.15;
                q.x = NK.klamp(q.x, B.x + 34, B.x + B.b - 34);
                q.y = NK.klamp(q.y, B.y + 26, B.y + B.h - 62);
                if (q.ny !== undefined && q.ny < 1) q.ny = Math.min(1, q.ny + dt * 1.5);
            });
            if (this.reak) {
                var r = this.reak;
                r.t += dt / 2.2;
                var u = NK.blod(Math.min(1, r.t / 0.6));
                r.h.forEach(function (q) { q.x = NK.lerp(q.fra.x, q.til.x, u); q.y = NK.lerp(q.fra.y, q.til.y, u); });
                if (r.t >= 1) {
                    r.h.forEach(function (q) { q.til = null; });
                    this.reaktionFaerdig();
                }
            }
        }
        this.ark.saet(this.arkHTML());
    };

    /* ----- Arket (R24): en linje pr. trin, "?" til eleven har svaret ---------------- */
    P.arkHTML = function () {
        var h = "", T = H.tal, mig = this;
        this.arkR.forEach(function (k) {
            var spm = /\?$/.test(k), id = k.replace(/\?$/, "");
            if (id === "mu") h += H.linje("Mikromolær", ["1 µM = " + T("p", "10⁻⁶ M", spm, "mu")]);
            else if (id === "d1") {
                h += H.linje("Faldet fra 0 s til 60 s", ["10,0 µM − 5,0 µM = " + T("c", "5,0 µM", spm, "d1")]);
                /* Bogens skrivemåde: ændringen er negativ, når koncentrationen falder */
                if (!spm) h += H.linje("Ændringen er negativ, fordi koncentrationen falder", ["Δ[E133] = −5,0 µM"]);
            }
            else if (id === "v1") h += H.linje("Gennemsnitlig reaktionshastighed", ["*v* = −" + H.broek("Δ[E133]", "Δ*t*") + " = −" + H.broek("−5,0 µM", "60 s"), "= " + T("p", "0,083 µM/s", spm, "v1")]);
            else if (id === "d2") h += H.linje("Faldet fra 60 s til 120 s", ["5,0 µM − 2,5 µM = " + T("c", "2,5 µM", spm, "d2")]);
            else if (id === "v2") h += H.linje("Hastigheden i det andet minut", [H.broek("2,5 µM", "60 s") + " = 0,042 µM/s", T("p", "halvt så stor", spm, "v2")]);
            else if (id === "skema") h += '<div class="om-skema-stort">N₂ + 3 H₂ → 2 NH₃</div>';
            else if (id === "h3") h += H.linje("Når ét N₂ reagerer", ["bruges " + T("n", "3", spm, "h3") + " H₂"]);
            else if (id === "nh") h += H.linje("Når ét N₂ reagerer", ["dannes " + T("n", "2", spm, "nh") + " NH₃"]);
            else if (id === "vh") h += H.linje("[H₂] falder", ["*v*(H₂) = " + T("p", "3", spm, "vh") + " · *v*(N₂)"]);
            else if (id === "vn") h += H.linje("[NH₃] stiger", ["*v*(NH₃) = " + T("p", "2", spm, "vn") + " · *v*(N₂)"]);
            else if (id === "tal") h += H.linje("Med tal", ["*v*(N₂) = 1,0 µM/s", "*v*(NH₃) = " + T("p", "2,0 µM/s", spm, "tal")]);
        });
        void mig;
        return h.replace(/\*([^*<>]+)\*/g, "<i>$1</i>");
    };

    /* ----- Steder -------------------------------------------------------------------- */
    P.punktSted = function (t) {
        var G = this.G, c = t === 60 ? 5 : 2.5;
        return { x: G.x - 70, y: G.py(c) - 16, b: 62, h: 32 };
    };
    P.sted = function (id) {
        var G = this.G;
        if (id === "flaske") return { x: FLASKE.x - H.FLASKE_B / 2 - 3, y: FLASKE.y - H.FLASKE_H - 4, b: H.FLASKE_B + 6, h: H.FLASKE_H + 8, luft: 4, side: "hoejre" };
        if (id === "glas") return { x: GLAS.x, y: GLAS.y, b: GLAS.b, h: GLAS.h };
        if (id === "p60") return this.punktSted(60);
        if (id === "p120") return this.punktSted(120);
        if (id === "start") return { x: G.px(0) - 10, y: G.py(10) - 24, b: 120, h: 48 };
        if (id === "v0") return { x: G.px(0) + 30, y: G.py(9) - 18, b: 210, h: 36 };
        if (id === "n2") {
            var n = this.maalN2();
            return n ? { x: n.x - 34, y: n.y - 24, b: 68, h: 48, luft: 6, side: "hoejre" } : null;
        }
        if (id === "beholder") return { x: BEH.x, y: BEH.y, b: BEH.b, h: BEH.h };
        return this.motor.domSted(this.ark.find(id));
    };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        if (this.glasVist() && H.inden(pt, this.sted("flaske"), 6)) return "flaske";
        if (this.slags === "nh3") { var s = this.sted("n2"); if (s && H.inden(pt, s, 8)) return "n2"; }
        return null;
    };
    P.klik = function (id) {
        if (id === "flaske") this.haeldKlorin();
        else if (id === "n2") this.reager();
    };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        if (this.slags === "nh3") { this.tegnBeholder(ctx, over); return; }
        if (this.glasVist()) this.tegnGlas(ctx, over);
        this.tegnGraf(ctx);
    };

    P.tegnGlas = function (ctx, over) {
        var c = this.haeldt ? konc(this.t) : 10;
        /* Blå ved 10 µM, næsten farveløs (og gennemsigtig) til sidst */
        var u = c / 10, f = function (a, b) { return Math.round(NK.lerp(b, a, u)); };
        var farve = "rgba(" + f(38, 214) + ", " + f(104, 226) + ", " + f(226, 238) + ", " + NK.lerp(0.14, 0.86, u).toFixed(3) + ")";
        H.vaeske(ctx, "baegerglas", GLAS.x, GLAS.y, GLAS.b, GLAS.h, 0.74, farve, false);
        H.glasOver(ctx, "baegerglas", GLAS.x, GLAS.y, GLAS.b, GLAS.h, false);
        H.etiket(ctx, "brilliant blue", GLAS.x + GLAS.b * 0.537, GLAS.y + GLAS.h * 0.62, 17);
        /* Stopuret ved siden af glasset */
        H.stopur(ctx, UR.x, BORD - UR.b * H.MAAL.stopur.forhold, UR.b, Math.round(this.haeldt ? this.t : 0) + " s");
        /* Flasken: på bordet, eller over glasset, mens der hældes */
        var x = FLASKE.x, y = FLASKE.y, v = 0;
        if (this.haeld) {
            var u = this.haeld.t, w = u < 0.3 ? NK.blod(u / 0.3) : (u > 0.75 ? 1 - NK.blod((u - 0.75) / 0.25) : 1);
            x = NK.lerp(FLASKE.x, HAELD.x, w); y = NK.lerp(FLASKE.y, HAELD.y, w); v = NK.lerp(0, HAELD.v, w);
            if (u > 0.32 && u < 0.72) {
                var mx = x + H.FLASKE_HALS * Math.sin(v), my = y - H.FLASKE_HALS * Math.cos(v);
                ctx.save();
                ctx.strokeStyle = "rgba(220, 240, 225, 0.75)";
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.quadraticCurveTo(mx - 4, my + 30, mx - 6, GLAS.y + GLAS.h * 0.29);
                ctx.stroke();
                ctx.restore();
            }
        }
        H.flaske(ctx, x, y, v, "klorin", over === "flaske");
    };

    P.tegnGraf = function (ctx) {
        var G = this.G, mig = this;
        G.tegn(ctx);
        var tSlut = this.haeldt ? this.t : 0;
        if (tSlut > 0) G.kurve(ctx, konc, 0, tSlut, "#2f6fe0", 4);
        TABEL.forEach(function (p) { if (mig.haeldt && p[0] <= tSlut + 1e-6) G.punkt(ctx, p[0], p[1], "#173f8f", 5.5); });
        if (!this.haeldt) H.tekst(ctx, "Grafen tegnes, når der er hældt klorin i", G.x + G.b / 2, G.y + G.h / 2, 18, "#8a8474", "center", "500");
        /* Opgave 1: stejlest i begyndelsen og starthastigheden */
        if (this.harEn("hurtig")) {
            G.kurve(ctx, konc, 0, 30, "rgba(242, 166, 40, 0.9)", 10);
            G.kurve(ctx, konc, 0, 30, "#2f6fe0", 4);
            H.etiket(ctx, this.har("hurtig") ? "stejlest" : "?", G.px(30) + 52, G.py(konc(30)) - 6, 17, !this.har("hurtig"));
        }
        if (this.harEn("v0")) {
            var s0 = -10 * Math.LN2 / 60;
            G.linje(ctx, 0, 10, 65, 10 + s0 * 65, "#c2412f", 3, [10, 7]);
            if (this.har("v0")) H.etiket(ctx, "starthastigheden v₀", G.px(0) + 135, G.py(9), 17);
        }
        /* Opgave 2 og 3: punkterne, sekanterne og Δ */
        this.tegnPunkt(ctx, 60, 5.0, "5,0 µM");
        this.tegnPunkt(ctx, 120, 2.5, "2,5 µM");
        /* Faldet står ved den lodrette, stiplede linje: "?" til eleven har svaret */
        var d1 = this.har("d1") || this.har("v1");
        if (this.harEn("d1") || this.harEn("v1")) this.tegnSekant(ctx, 0, 10, 60, 5, "#c2412f", d1 ? "faldet 5,0 µM" : "?", !d1);
        if (this.harEn("d2") || this.harEn("v2")) this.tegnSekant(ctx, 60, 5, 120, 2.5, "#7a3fb5", this.har("d2") || this.har("v2") ? "faldet 2,5 µM" : "?", this.harEn("d2") && !this.har("d2"));
    };
    P.tegnPunkt = function (ctx, t, c, tekst) {
        var k = "p" + t;
        if (!this.harEn(k)) return;
        var G = this.G;
        G.aflaes(ctx, t, c, "#5b6470");
        G.punkt(ctx, t, c, "#c2412f", 7);
        var s = this.punktSted(t);
        H.etiket(ctx, this.har(k) ? tekst : "?", s.x + s.b / 2, s.y + s.h / 2, 17, !this.har(k));
    };
    /* Sekanten mellem to punkter med Δt vandret og Δ[E133] lodret */
    P.tegnSekant = function (ctx, t0, c0, t1, c1, farve, dTekst, spm) {
        var G = this.G;
        G.linje(ctx, t0 - 8, c0 + (c1 - c0) / (t1 - t0) * -8, t1 + 8, c1 + (c1 - c0) / (t1 - t0) * 8, farve, 3.5);
        G.linje(ctx, t0, c0, t1, c0, farve, 2, [6, 5]);
        G.linje(ctx, t1, c0, t1, c1, farve, 2, [6, 5]);
        G.punkt(ctx, t0, c0, farve, 6);
        G.punkt(ctx, t1, c1, farve, 6);
        H.tekst(ctx, "Δt = " + (t1 - t0) + " s", (G.px(t0) + G.px(t1)) / 2 + 8, G.py(c0) + 15, 15, farve, "center", "600");
        H.etiket(ctx, dTekst, G.px(t1) + 20 + (dTekst.length * 8.4 + 14) / 2, (G.py(c0) + G.py(c1)) / 2, 16, spm);
    };

    P.tegnBeholder = function (ctx, over) {
        var B = BEH, mig = this;
        if (H.bil("beholder")) H.vaeske(ctx, "beholder", B.x, B.y, B.b, B.h, 1, "rgba(214, 228, 242, 0.07)");
        else {
            ctx.save();
            ctx.fillStyle = "rgba(214, 228, 242, 0.1)";
            NK.Opgavemotor.rundt(ctx, B.x, B.y, B.b, B.h, 20);
            ctx.fill();
            ctx.strokeStyle = "rgba(222, 232, 242, 0.85)";
            ctx.lineWidth = 5;
            ctx.stroke();
            ctx.restore();
        }
        var n = this.maalN2(), lys = n && this.motor && this.motor.opfordring && this.motor.opfordring() ? 0 : 0;
        this.mol.forEach(function (q) {
            if (q.vaek) return;
            var a = q.ny !== undefined ? q.ny : 1;
            if (q.s === "N2") H.diatom(ctx, q.x, q.y, "N", 17, q.v, 1, q === n && over === "n2" ? 1 : 0);
            else if (q.s === "H2") H.h2(ctx, q.x, q.y, 12, q.v, 1);
            else H.nh3(ctx, q.x, q.y, 16, q.v, a);
        });
        void lys; void mig;
        H.glasOver(ctx, "beholder", B.x, B.y, B.b, B.h, false);
        /* Antallet af hvert molekyle står på beholderen (R21) */
        var I = H.inderside("beholder", B.x, B.y, B.b, B.h), y = I.y + I.h - 22;
        H.etiket(ctx, "N₂: " + this.taelBeh("N2"), I.x + 90, y, 17);
        H.etiket(ctx, "H₂: " + this.taelBeh("H2"), I.x + I.b / 2, y, 17);
        H.etiket(ctx, "NH₃: " + this.taelBeh("NH3"), I.x + I.b - 90, y, 17);
    };

    function froe(s) {
        return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    }

    SimKurve.konc = konc;
    SimKurve.T_MAKS = T_MAKS;
    NK.SimKurve = SimKurve;
}());
