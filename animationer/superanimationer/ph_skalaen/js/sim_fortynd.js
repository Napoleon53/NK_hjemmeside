/* =====================================================================
   sim_fortynd.js - fane 3: Fortyndingen (begreb og regning)

   Runde T19 (3. dec. 2026). Skalaen staar oeverst, og hvert glas staar
   paa bordet lige under sin pH med en stiplet streg op til skalaen. Knappen
   Fortynd ved det nyeste glas med saltsyre og med natriumhydroxid laver et nyt
   glas: 1 mL fra glasset før og 9 mL vand. Det nye glas glider fra det
   gamle hen under sin nye pH, og luppen viser det: først 10 gange færre
   ioner i samme rum, saa zoomer den ud. Taet ved 7 rykker glassene til
   siden, og den stiplede streg knaekker hen til dem. Syren kommer aldrig over 7 (vandets egne ioner er
   med i NK.Kemi.syre).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi, Tg = NK.Tegn, H = NK.Hj;
    var BORD = 346, S = { x0: 60, x1: 1140, y: 24, h: 30 };
    var GB = 58, L = { cx: 766, cy: 178, R: 84 };
    var KNAP_B = 104, KNAP_H = 34;
    var GLID = 0.9;
    var C0 = 0.1;

    function SimFortynd() {
        this.bordY = BORD;
        this.tid = 0;
        this.arkR = [];
        this.lup = new NK.Lup();
        this.glas = { S: [], B: [] };
        this.valgt = null;
    }
    var P = SimFortynd.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 862, 96, 330); };

    function model(serie, k) {
        var c = C0 * Math.pow(10, -k);
        return serie === "S" ? K.syre(c) : K.base(c);
    }

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.lysGlas = null;
        this.hop(o.S || 0, o.B || 0);
        this.saetArk(o.ark || []);
    };
    P.friStart = function () { this.lysGlas = null; this.hop(0, 0); this.saetArk(["fortynd"]); };

    /* Straks til S fortyndinger af syren og B af basen */
    P.hop = function (nS, nB) {
        var mig = this;
        this.glas = { S: [], B: [] };
        for (var i = 0; i <= nS; i++) this.glas.S.push(this.nytGlas("S", i));
        for (i = 0; i <= nB; i++) this.glas.B.push(this.nytGlas("B", i));
        ["S", "B"].forEach(function (s) { mig.glas[s].forEach(function (g) { g.t = GLID; }); });
        this.vaelg(nB > 0 ? "B" : "S", nB > 0 ? nB : nS, true);
    };
    P.nytGlas = function (serie, k) {
        var m = model(serie, k);
        return { serie: serie, k: k, ph: m.ph, h3o: m.h3o, oh: m.oh, t: 0 };
    };
    P.antal = function (serie) { return this.glas[serie].length - 1; };

    /* Det glas, luppen viser */
    P.vaelg = function (serie, k, straks) {
        var g = this.glas[serie][k];
        this.valgt = { serie: serie, k: k };
        if (straks) { this.lup.nulstil(); this.lup.saet(g.h3o, g.oh); this.lup.straks(); }
        else this.lup.saet(g.h3o, g.oh, 0.9);
    };

    P.fortynd = function (serie) {
        if (this.iGang()) return;
        var k = this.antal(serie) + 1;
        if (serie === "S" && k > 9) return;
        if (serie === "B" && k > 9) return;
        this.glas[serie].push(this.nytGlas(serie, k));
        this.vaelg(serie, k);
    };
    /* Vis svaret: fortynd til der er til fortyndinger (ét ad gangen) */
    P.fortyndTil = function (serie, til) {
        this.auto = { serie: serie, til: til };
    };
    P.seIgen = function (serie) {
        var n = this.antal(serie);
        if (n < 1) return;
        this.glas[serie].pop();
        this.vaelg(serie, n - 1, true);
        this.fortynd(serie);
    };

    P.iGang = function () {
        var g = this.glas.S.concat(this.glas.B).some(function (x) { return x.t < GLID; });
        return g || !this.lup.rolig() || !!this.auto;
    };
    P.saetArk = function (r) { this.arkR = r.slice(); };
    P.tilfoejArk = function (k) { if (this.arkR.indexOf(k) < 0) this.arkR.push(k); };

    P.klik = function (id) {
        if (id === "fortyndS") { this.fortynd("S"); return; }
        if (id === "fortyndB") { this.fortynd("B"); return; }
        var m = /^glas-(S|B)-(\d+)$/.exec(id || "");
        if (m && !this.iGang()) this.vaelg(m[1], parseInt(m[2], 10));
    };

    /* ----- Hvor glassene staar ----------------------------------------------------------------
       Under sin pH. Ligger et glas for taet paa et tidligere, rykker det til siden (syren mod
       hoejre, basen mod venstre), og den stiplede streg knaekker hen til det. */
    P.plads = function (serie, k) {
        var orden = this.glas.S.concat(this.glas.B), xs = [], i;
        for (i = 0; i < orden.length; i++) {
            var g = orden[i], x = Tg.skalaX(S, g.ph), ret = g.serie === "S" ? 1 : -1, flyttet = true;
            while (flyttet) {
                flyttet = false;
                for (var j = 0; j < xs.length; j++) {
                    if (Math.abs(xs[j] - x) < GB + 4) { x = xs[j] + ret * (GB + 6); flyttet = true; }
                }
            }
            xs.push(x);
            if (g.serie === serie && g.k === k) return { x: x, bund: BORD, xs: Tg.skalaX(S, g.ph) };
        }
        return { x: 0, bund: BORD, xs: 0 };
    };
    /* Hvor glasset tegnes lige nu (det nye glider fra det gamle) */
    P.sted0 = function (g) {
        var p = this.plads(g.serie, g.k);
        if (g.t >= GLID || g.k === 0) return p;
        var f = this.plads(g.serie, g.k - 1), u = NK.blod(g.t / GLID);
        return { x: NK.lerp(f.x, p.x, u), bund: NK.lerp(f.bund, p.bund, u) - Math.sin(u * Math.PI) * 30 };
    };
    P.glasKasse = function (g) {
        var p = this.plads(g.serie, g.k), h = GB * 1.2;
        return { x: p.x - GB / 2, y: p.bund - h, b: GB, h: h };
    };

    /* Knappen Fortynd staar ved siden af det nyeste glas i serien, dér hvor oejnene er
       (Niels 5. dec. 2026: knappen paa bordkanten var "gemt et sted, hvor mennesker ikke
       kigger"). Syrens knap til hoejre for glasset, basens til venstre. Den er skjult,
       mens glasset glider, og mens kortet stiller et spoergsmaal (R20). */
    P.knap = function (serie) {
        var n = this.antal(serie), g = this.glas[serie][n];
        if (!g || g.t < GLID) return null;
        var id = "fortynd" + serie, m = this.motor;
        if (m && !m.tillad(id)) return null;
        var p = this.plads(serie, n), y = BORD - GB * 0.6 - KNAP_H / 2;
        var x = serie === "S" ? p.x + GB / 2 + 12 : p.x - GB / 2 - 12 - KNAP_B;
        x = Math.max(4, Math.min(1196 - KNAP_B, x));
        return { x: x, y: y, b: KNAP_B, h: KNAP_H };
    };
    P.hvad = function (pt) {
        var kS = this.knap("S"), kB = this.knap("B");
        if (kS && H.inden(pt, kS, 2)) return "fortyndS";
        if (kB && H.inden(pt, kB, 2)) return "fortyndB";
        var ud = null, mig = this;
        ["S", "B"].forEach(function (s) { mig.glas[s].forEach(function (g) { if (!ud && H.inden(pt, mig.glasKasse(g), 2)) ud = "glas-" + s + "-" + g.k; }); });
        return ud;
    };
    P.sted = function (id) {
        if (id === "fortyndS" || id === "fortyndB") {
            var serie = id.slice(-1), k = this.knap(serie);
            if (!k) return null;
            return { x: k.x, y: k.y, b: k.b, h: k.h, luft: 4, side: serie === "S" ? "hoejre" : "venstre" };
        }
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Hvert billede --------------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        this.glas.S.concat(this.glas.B).forEach(function (g) { if (g.t < GLID) g.t = Math.min(GLID, g.t + dt); });
        this.lup.opdater(dt);
        if (this.auto) {
            var a = this.auto;
            var glider = this.glas.S.concat(this.glas.B).some(function (x) { return x.t < GLID; });
            if (!glider && this.lup.rolig()) {
                if (this.antal(a.serie) >= a.til) this.auto = null;
                else { this.auto = null; this.fortynd(a.serie); this.auto = a; }
            }
        }
        this.ark.saet(this.arkHTML());
    };

    /* Arket begynder med taelleren for det glas, luppen viser: vandmolekyler pr. H₃O⁺ og
       pr. OH⁻ (Niels 5. dec. 2026: "H₃O⁺ 100 OH⁻ 0" under luppen gav ikke mening fagligt).
       Den ion, der er flest af, staar fedt. */
    P.arkHTML = function () {
        var h = "", tal = H.tal, v = this.valgt, g = v ? this.glas[v.serie][v.k] : null;
        h = '<table class="skala-tabel taet">';
        if (g) {
            var fH = g.h3o >= g.oh * 0.9999, fO = g.oh >= g.h3o * 0.9999;
            h += '<tr><td colspan="2">I glasset med pH ' + K.phTekst(g.ph, 2) + "</td></tr>";
            h += "<tr" + (fH ? "" : ' class="svag"') + "><td>1 H₃O⁺ pr.</td><td>" + K.prH2O(g.h3o) + "</td></tr>";
            h += "<tr" + (fO ? "" : ' class="svag"') + "><td>1 OH⁻ pr.</td><td>" + K.prH2O(g.oh) + "</td></tr>";
        }
        this.arkR.forEach(function (k) {
            var r = k.replace(/\?$/, ""), spm = /\?$/.test(k);
            /* Kun regnestykket i opgave 2 (5. dec. 2026): De andre linjer gentog forklaringerne,
               og arket blev saa hoejt, at det daekkede knappen ved natriumhydroxiden */
            if (r === "gange") h += "<tr><td>Fra pH 1 til pH 5</td><td>" + tal("n", "10.000", spm, "gange") + " gange</td></tr>";
        });
        void g;
        return h + "</table>";
    };

    P.tegnKnap = function (ctx, r, tekst, over, ok) {
        ctx.save();
        ctx.globalAlpha = ok ? 1 : 0.45;
        ctx.fillStyle = over ? "#3a4252" : "#2c313b";
        NK.rundtRekt(ctx, r.x, r.y, r.b, r.h, 9);
        ctx.fill();
        ctx.strokeStyle = "#8f97a3";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, tekst, r.x + r.b / 2, r.y + r.h / 2 + 1, 16, ok ? "#e9eef4" : "#9aa3ad", "center", "600");
    };

    P.tegn = function (ctx, tid, over) {
        var mig = this, v = this.valgt;
        Tg.skala(ctx, S, { px: 14, ord: true });
        var alle = this.glas.S.concat(this.glas.B);
        alle.forEach(function (g) {
            var p = mig.sted0(g), lys = (mig.lysGlas === g.serie && g.k >= mig.antal(g.serie) - 1) || over === "glas-" + g.serie + "-" + g.k;
            ctx.save();
            ctx.strokeStyle = "rgba(221, 227, 234, 0.45)";
            ctx.setLineDash([3, 4]);
            var xs = Tg.skalaX(S, g.ph), knaek = p.bund - GB * 1.25 - 60;
            ctx.beginPath();
            ctx.moveTo(xs, S.y + S.h + 26);
            ctx.lineTo(xs, knaek);
            ctx.lineTo(p.x, knaek + 26);
            ctx.lineTo(p.x, p.bund - GB * 1.25 - 20);
            ctx.stroke();
            ctx.restore();
            Tg.baegerglas(ctx, p.x, p.bund, GB, 100, K.farveCss(g.ph, 0.82), { lys: lys ? 1 : 0 });
            var t = K.phTekst(g.ph, 2);
            ctx.font = Tg.font("800", 13);
            var b = ctx.measureText(t).width + 10, valgt = v && v.serie === g.serie && v.k === g.k;
            ctx.fillStyle = valgt ? "#fff3c4" : "#fbfaf5";
            NK.rundtRekt(ctx, p.x - b / 2, p.bund - GB * 1.25 - 19, b, 18, 5);
            ctx.fill();
            H.tekst(ctx, t, p.x, p.bund - GB * 1.25 - 9.5, 13, "#14181f", "center", "700");
        });
        /* Luppen viser det valgte glas */
        if (v) {
            var g = this.glas[v.serie][v.k], p = this.sted0(g);
            Tg.zoomKegle(ctx, p.x, p.bund - GB * 0.5, L.cx, L.cy, L.R);
            this.lup.tegn(ctx, L.cx, L.cy, L.R, tid, { farve: K.farveCss(g.ph, 0.1), lys: 0 });
        }
        /* Knapperne ved det nyeste glas */
        var kS = this.knap("S"), kB = this.knap("B");
        if (kS) this.tegnKnap(ctx, kS, "Fortynd", over === "fortyndS", this.antal("S") < 9);
        if (kB) this.tegnKnap(ctx, kB, "Fortynd", over === "fortyndB", this.antal("B") < 9);
    };

    NK.SimFortynd = SimFortynd;
}());
