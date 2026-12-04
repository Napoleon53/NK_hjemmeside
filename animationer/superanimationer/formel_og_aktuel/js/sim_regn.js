/* =====================================================================
   sim_regn.js - fane 2: Regn på ioner

   Flasken, luppen og arket med beregningen (opgave 1-3), vægten, krukken
   og målekolben (opgave 4) og spillet Find flasken (opgave 5). Arket
   viser "?", til eleven har svaret; så kommer regnestykket (R24).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372;

    function SimRegn() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.arkR = [];
        this.arkSpm = null;
        this.lup = { x: 478, y: 188, r: 150 };
        this.part = new H.Ioner(5, 150);
        this.fl = Tg.flaskeGeo(128, BORD, 264);
        this.kg = Tg.kolbeGeo(590, BORD, 318);
    }

    var P = SimRegn.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 752, 12, 440); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o;
        this.t = tal;
        this.spil = null;
        this.visLup = false;
        this.lupA = 0;
        this.etiketC = false;
        this.vaegtM = 0; this.bunke = 0; this.fyld = 0; this.pulver = 0; this.oploest = 0;
        this.flyv = null;
        this.saetArk([], null);
        if (!tal) return;
        var st = this.st = D.salt(tal.salt), f = this.f = {};
        if (o.bag) {
            f.k = D.k(st, st[tal.ion]);
            f.ionC = tal.ionC;
            f.c = tal.ionC / f.k;
            f.anden = tal.ion === "kat" ? "an" : "kat";
            f.k2 = D.k(st, st[f.anden]);
        } else if (tal.m !== undefined) {
            f.n = parseFloat(D.bet(tal.m / st.Mv).replace(",", "."));      /* tre betydende cifre, som paa arket */
            f.c = f.n / (tal.V / 1000);
            f.k = D.k(st, st[tal.ion]);
            this.kg = Tg.kolbeGeo(590, BORD, 318 * NK.klamp(Math.pow(tal.V / 500, 1 / 3), 0.92, 1.05));
        } else f.c = tal.c;
        f.kat = st.kk * f.c;
        f.an = st.ka * f.c;
        this.part = new H.Ioner(5 + nr, this.lup.r);
        var enh = st.kk + st.ka >= 5 ? 2 : 3, antal = {};
        antal[st.kat] = st.kk * enh;
        antal[st.an] = st.ka * enh;
        this.antal = antal;
    };

    P.iGang = function () { return this.koe.gang(); };
    P.saetArk = function (r, spm) { this.arkR = r; this.arkSpm = spm; };
    P.straks = function () { this.visLup = true; this.lupA = 1; this.vaegtM = 0; this.bunke = 0; this.fyld = 1; this.pulver = 0; this.oploest = 1; this.etiketC = true; };

    /* ----- Arket ---------------------------------------------------------------------------- */
    P.arkHTML = function () {
        var h = "", t = this.t, f = this.f, st = this.st, mig = this;
        if (!t || !this.arkR.length) return "";
        var I = H.i, tal = H.tal, br = H.broek, cS = I("c") + "(" + st.formel + ")";
        function ion(hvad) { return D.ion(st[hvad]).t; }
        function ionLinje(hvad, hel, id) {
            var k = hvad === "kat" ? st.kk : st.ka;
            return H.linje("Aktuel koncentration af " + ion(hvad), "[" + ion(hvad) + "] = " + (hel ? k + " · " + D.bet(f.c) + " M = " : "") + tal("c", D.bet(f[hvad]) + " M", !hel, id));
        }
        this.arkR.forEach(function (r) {
            var k = r.replace(/[?F]$/, ""), sl = r.slice(-1), F = sl === "F", hel = sl !== "?" && !F;
            if (k === "skema") {
                /* Antalsforholdet staar under reaktionsskemaet, et tal under hvert stof */
                if (F) h += '<div class="om-linje regn-skema"><span class="om-navn">Reaktionsskema</span><span class="om-regn">' + st.formel + '(s) → <span class="om-tal spm regn-bred" data-id="skema">?</span></span></div>';
                else h += '<div class="om-linje regn-skema"><span class="om-navn">Reaktionsskema og antalsforhold</span><span class="regn-forhold"><span>' + st.formel + "(s)</span><span>→</span><span>" +
                    (st.kk > 1 ? st.kk + " " : "") + ion("kat") + "(aq)</span><span>+</span><span>" + (st.ka > 1 ? st.ka + " " : "") + ion("an") + "(aq)</span>" +
                    "<b>1</b><i>:</i><b>" + st.kk + "</b><i>:</i><b>" + st.ka + "</b></span></div>";
            } else if (k === "kat" || k === "an") h += ionLinje(k, hel, k);
            else if (k === "anden") h += ionLinje(f.anden, hel, "anden");
            else if (k === "ion") h += ionLinje(t.ion, hel, "ion");
            else if (k === "cs") {
                h += H.linje("Formel koncentration af " + st.formel, F ? cS + " = " + tal("c", "", true, "cs") :
                    [cS + " = " + br("[" + ion(t.ion) + "]", f.k) + " = " + br(D.bet(f.ionC) + " M", f.k), cS + " = " + tal("c", D.bet(f.c) + " M", !hel, "cs")]);
            } else if (k === "n") {
                h += H.linje("Stofmængde af " + st.formel, F ? I("n") + " = " + tal("n", "", true, "n") :
                    [I("n") + " = " + br(I("m"), I("M")) + " = " + br(D.to(t.m) + " g", D.to(st.Mv) + " g/mol") + (hel ? " = " + tal("n", D.bet(f.n) + " mol", false, "n") : "")].concat(hel ? [] : [I("n") + " = " + tal("n", "", true, "n")]));
            } else if (k === "c") {
                h += H.linje("Formel koncentration af " + st.formel, F ? cS + " = " + tal("c", "", true, "c") :
                    [cS + " = " + br(I("n"), I("V")) + " = " + br(D.bet(f.n) + " mol", D.bet(t.V / 1000) + " L") + (hel ? " = " + tal("c", D.bet(f.c) + " M", false, "c") : "")].concat(hel ? [] : [cS + " = " + tal("c", "", true, "c")]));
            }
        });
        void mig;
        return h.replace(/(\d) (M|L|mol|g|g\/mol)(?=<| )/g, "$1 $2");
    };

    /* ----- Spillet: fem flasker, én har ionens koncentration (R26) ----------------------------- */
    P.spilKlar = function () {
        this.saetArk([], null);
        var alle = [], mig = this;
        NK.bland(D.SPIL[0]).slice(0, 3).forEach(function (x) { alle.push(x); });
        NK.bland(D.SPIL[1]).forEach(function (x) { alle.push(x); });
        NK.bland(D.SPIL[2]).slice(0, 3).forEach(function (x) { alle.push(x); });
        this.spil = { liste: alle, flasker: [], ion: "Cl", maal: 0.3, dom: null, valgt: -1 };
        this.spilNy(0);
        this.spil.klar = false;
        void mig;
    };
    P.spilNy = function (nr) {
        if (nr === 0 && this.spil.klar) { this.spilKlar(); }
        var s = this.spil, x = s.liste[nr % s.liste.length], R = x[0], ion = x[1];
        s.klar = true;
        s.valgt = -1;
        s.dom = null;
        s.ion = ion;
        var kR = D.k(D.salt(R), ion), maal = NK.tilfaeldig(D.SPIL_MAAL);
        if (kR === 1 && maal > 0.6) maal = 0.36;
        s.maal = maal;
        function c2(v) { return Math.round(v * 100) / 100; }
        function har(id, c) { return c2(D.k(D.salt(id), ion) * c); }
        var rigtig = { salt: R, c: c2(maal / kR) }, kand = [], med = [], uden = [];
        Object.keys(D.STOFFER).forEach(function (id) {
            var st = D.salt(id);
            if (st.hel) return;
            (D.k(st, ion) ? med : uden).push(id);
        });
        /* Fejlene: antalsforholdet glemt, ganget i stedet for divideret, den forkerte ion */
        med.forEach(function (id) {
            var k = D.k(D.salt(id), ion);
            if (k > 1) { kand.push({ salt: id, c: maal, p: 3 }); kand.push({ salt: id, c: c2(maal * k), p: 1 }); }
            [2, 3].forEach(function (d) { kand.push({ salt: id, c: c2(maal / d), p: id === R ? 2 : 1 }); });
        });
        uden.forEach(function (id) {
            var st = D.salt(id), kk = Math.max(st.kk, st.ka);
            kand.push({ salt: id, c: c2(maal / kk), p: 1 });
            kand.push({ salt: id, c: maal, p: 1 });
        });
        kand = NK.bland(kand.filter(function (q) { return q.c >= 0.02 && q.c <= 1.2 && Math.abs(har(q.salt, q.c) - maal) > 0.004; }));
        var valgt = [rigtig], brugt = {};
        brugt[R + rigtig.c] = 1;
        var salte = {};
        salte[R] = 1;
        [3, 2, 1, 1, 1, 1].forEach(function (p) {
            if (valgt.length >= 5) return;
            for (var i = 0; i < kand.length; i++) {
                var q = kand[i], n = q.salt + q.c;
                if (q.p < p || brugt[n] || (salte[q.salt] || 0) >= 2) continue;
                brugt[n] = 1;
                salte[q.salt] = (salte[q.salt] || 0) + 1;
                valgt.push(q);
                return;
            }
        });
        s.flasker = NK.bland(valgt);
        s.ret = s.flasker.indexOf(rigtig);
    };
    P.spilKlik = function (id) {
        var s = this.spil, i = parseInt(id.slice(1), 10), mig = this;
        if (!s || s.dom || !s.flasker[i]) return;
        s.valgt = i;
        var q = s.flasker[i], st = D.salt(q.salt), k = D.k(st, s.ion), it = D.ion(s.ion).t, ok = i === s.ret;
        this.koe.paa(0.25, null, function () {
            s.dom = ok ? "ok" : "fejl";
            mig.motor.spilSvar(ok, k ? "Hver " + st.formel + " giver " + k + " " + it + ". Flasken har [" + it + "] = " + k + " · " + D.to(q.c) + " M = " + D.to(k * q.c) + " M." :
                st.formel + " indeholder ingen " + it + ".");
        });
    };
    P.spilSted = function (i) {
        var g = this.spilFlaske(i);
        return { x: g.x0 + 4, y: g.y0, b: g.b - 8, h: BORD - g.y0 };
    };
    P.spilFlaske = function (i) { return Tg.flaskeGeo(86 + i * 168, BORD, 246); };

    P.tegnSpil = function (ctx, over) {
        var s = this.spil, mig = this, sp = this.motor.spil, spiller = sp && sp.fase !== "start" && sp.fase !== "slut";
        for (var i = 0; i < 5; i++) {
            var q = s.flasker[i];
            this.flaske(ctx, this.spilFlaske(i), spiller && q ? [D.salt(q.salt).formel, D.to(q.c) + " M"] : null, false, over === "f" + i && mig.motor.tillad("f" + i));
            if (!spiller || !q) continue;
            var vist = s.dom && (i === s.valgt || i === s.ret);
            if (i === s.valgt || vist) ramme(ctx, this.spilSted(i), !s.dom ? "valgt" : (i === s.ret ? "ok" : "fejl"));
            if (vist) H.skilt(ctx, "[" + D.ion(s.ion).t + "] = " + D.to(D.k(D.salt(q.salt), s.ion) * q.c).replace(/^0,00$/, "0") + " M", 86 + i * 168, BORD + 23, "c", 16);
        }
        if (spiller) {
            H.seddel(ctx, 1020, 170, 248, 150, [["Find", 23, "#6b5f36"], ["[" + D.ion(s.ion).t + "]", 36, (H.ION[s.ion] || {}).k], ["= " + D.to(s.maal) + " M", 36, "#9a4f0c"]], false, -0.02);
        }
    };
    function ramme(ctx, s, dom) {
        ctx.save();
        ctx.strokeStyle = dom === "ok" ? "#3fae72" : (dom === "fejl" ? "#e05446" : "#3d9ee0");
        ctx.lineWidth = 4.5;
        NK.Opgavemotor.rundt(ctx, s.x - 5, s.y - 5, s.b + 10, s.h + 6, 10);
        ctx.stroke();
        ctx.restore();
    }

    /* ----- Handlinger og steder ---------------------------------------------------------------- */
    P.hvad = function (pt) {
        if (this.spil && this.opg.ting === "spil") for (var i = 0; i < 5; i++) if (H.inden(pt, this.spilSted(i), 8)) return "f" + i;
        return null;
    };
    P.klik = function (id) { if (this.spil) this.spilKlik(id); };
    P.sted = function (id) { return this.motor.domSted(this.ark.find(id)); };

    /* Opgave 4: saltet haeldes i kolben, og der fyldes op (filmen efter svaret) */
    P.heldIKolben = function () {
        var mig = this, x0 = 330, y0 = BORD - 128, g = this.kg;
        this.koe.paa(1.0, function (u) { mig.flyv = { x: NK.lerp(x0, g.cx, u), y: NK.lerp(y0, g.hals.y - 6, u) - Math.sin(u * Math.PI) * 46 }; mig.bunke = 1 - u; }, function () { mig.vaegtM = 0; });
        this.koe.paa(0.6, function (u) { mig.flyv = { x: g.cx, y: NK.lerp(g.hals.y, g.bund - 8, u * u) }; }, function () { mig.flyv = null; mig.pulver = 1; });
        this.koe.paa(1.7, function (u) { mig.fyld = u; mig.pulver = Math.max(0, 1 - u * 2); }, function () { mig.pulver = 0; mig.oploest = 1; });
    };
    P.igenKolbe = function () { this.vaegtM = this.t.m; this.bunke = 1; this.fyld = 0; this.pulver = 0; this.heldIKolben(); };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        this.lupA = NK.klamp(this.lupA + (this.visLup ? dt * 1.6 : -dt * 4), 0, 1);
        if (!this.koe.gang()) this.bunke = this.vaegtM > 0 ? 1 : 0;
        if (this.st) {
            this.part.saet(this.visLup ? this.antal : {});
            this.part.opdater(dt);
        }
        this.ark.saet(this.arkHTML());
    };

    /* ----- Tegn ------------------------------------------------------------------------------- */
    P.flaske = function (ctx, g, linjer, spm, lys) {
        var M = NK.Sprites.MAAL.flaske, k = g.k;
        Tg.flaske(ctx, g, "rgba(140, 198, 240, 0.34)", null, lys ? 1 : 0);
        if (!linjer) return;
        var b = (M.etiketH - M.etiketV) * k, h = (M.etiketBund - M.etiketTop) * k, x = g.x0 + (M.etiketV + M.etiketH) / 2 * k, y = g.y0 + (M.etiketTop + M.etiketBund) / 2 * k;
        if (spm) {
            ctx.save();
            ctx.fillStyle = "#fff8e1";
            ctx.strokeStyle = "#e0a91a";
            ctx.lineWidth = 3;
            NK.Opgavemotor.rundt(ctx, x - b / 2, y - h / 2, b, h, 5);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        var p1 = NK.passendeSkrift(ctx, linjer[0], b - 8, h * 0.34, 12, "600");
        H.tekst(ctx, linjer[0], x, y - h * 0.19, p1, "#1c1f26", "center", "600");
        var p2 = NK.passendeSkrift(ctx, linjer[1], b - 8, h * 0.34, 12, "600");
        H.tekst(ctx, linjer[1], x, y + h * 0.22, p2, spm ? "#8a6510" : "#9a4f0c", "center", "600");
    };

    P.tegn = function (ctx, tid, over) {
        var o = this.opg, st = this.st, f = this.f, mig = this, L = this.lup;
        if (!o) return;
        if (o.ting === "spil") { if (this.spil) this.tegnSpil(ctx, over); return; }
        if (!st) return;
        if (o.ting === "kolbe") { this.tegnKolbe(ctx); return; }

        var g = this.fl;
        if (this.visLup) {
            H.kegle(ctx, g.cx + 26, BORD - 46, L.x, L.y, L.r);
            this.flaske(ctx, g, [st.formel, o.bag && !this.etiketC ? "? M" : D.bet(f.c) + " M"], o.bag && !this.etiketC && this.arkSpm === "cs");
            H.lup(ctx, L.x, L.y, L.r, function () { mig.part.tegn(ctx, L.x, L.y); }, false);
            H.tekst(ctx, "Luppen viser forholdet mellem ionerne", L.x, BORD + 23, 16, "#b9c2cd");
        } else {
            this.flaske(ctx, g, [st.formel, o.bag ? "? M" : D.bet(f.c) + " M"], false);
            H.plads(ctx, L.x, L.y, L.r, 0, true);
        }
        if (o.bag) H.seddel(ctx, 128, 58, 206, 76, [["Målt i flasken", 17, "#6b5f36"], ["[" + D.ion(st[this.t.ion]).t + "] = " + D.bet(f.ionC) + " M", 21, "#9a4f0c"]], false, -0.015);
    };

    P.tegnKolbe = function (ctx) {
        var st = this.st, g = this.kg, t = this.t, mig = this, a = this.lupA;
        /* Naar ionerne er fundet, er krukken og vaegten brugt, og luppen kommer frem */
        if (a < 1) {
            ctx.save();
            ctx.globalAlpha = 1 - a;
            Tg.krukke(ctx, 96, BORD, 190, st, { linje3: D.to(st.Mv) + " g/mol" });
            var sk = Tg.vaegt(ctx, 330, BORD, 216, D.to(this.vaegtM) + " g", {});
            Tg.bunke(ctx, sk.x, sk.y, sk.b * 0.72, st, this.bunke, 24, 3);
            ctx.restore();
        }
        if (a > 0) {
            ctx.save();
            ctx.globalAlpha = a;
            H.kegle(ctx, g.boble.x - 6, g.boble.y + g.boble.r * 0.84, 250, 188, 150);
            H.lup(ctx, 250, 188, 150, function () { mig.part.tegn(ctx, 250, 188); }, false);
            H.tekst(ctx, "Luppen viser forholdet mellem ionerne", 250, BORD + 23, 16, "#b9c2cd");
            ctx.restore();
        }
        Tg.kolbe(ctx, g, { fyld: this.fyld, farve: "rgba(140, 198, 240, 0.34)", tekst: null, etiket: null, pulver: this.pulver, st: st, lys: 0 });
        if (this.etiketC) H.seddel(ctx, g.cx, g.boble.y - g.boble.r * 0.3, 114, 50, [[st.formel, 17, "#1c1f26"], [D.bet(this.f.c) + " M", 19, "#9a4f0c"]], false, 0);
        H.tekst(ctx, t.V + " mL", g.cx, g.boble.y + g.boble.r * 0.54, 19, "#ffffff", "center", "600");
        if (this.flyv) Tg.pulver(ctx, this.flyv.x, this.flyv.y, 30, 13, st, 6);
    };

    NK.SimRegn = SimRegn;
}());
