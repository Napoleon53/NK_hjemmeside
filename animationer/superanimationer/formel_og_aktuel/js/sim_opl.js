/* =====================================================================
   sim_opl.js - fane 1: Fra salt til ioner

   Krukken, literglasset med glasspatelen, luppen og arket med søjlerne,
   bygget op som figuren i Kemibogen 6.2: foer er der hele formelenheder i
   luppen, og naar eleven har roert rundt, er ionerne hver for sig. Én
   formelenhed eller ion er 0,10 M, altsaa ét stykke af en søjle. Naar
   eleven har svaret, flyver kuglerne fra luppen over i søjlen.
   Opgaverne staar i D.OPL.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372;
    var PA = { x: 764, y: 8, b: 430, h: 376 };                  /* papiret */
    var AX = { x0: 828, x1: 1182, y0: 316, top: 122, maks: 0.6 };  /* søjlernes akse */

    function yV(v) { return AX.y0 - (AX.y0 - AX.top) * v / AX.maks; }
    /* Aksen gaar til 0,60 M. I fri leg kan en ion naa 0,90 M, og saa gaar den til 1,00 M. */
    function saetMaks(st, n) { AX.maks = Math.max(st.kk || 1, st.ka || 1) * n * D.STYK > 0.65 ? 1 : 0.6; }

    function SimOpl() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.g = Tg.glas1Geo(190, BORD, 268);
        this.krukke = { x: 22, b: Tg.krukkeBredde(176), h: 176 };
        this.lup = { x: 576, y: 182, r: 142 };
        this.part = new H.Ioner(3, this.lup.r);
        this.s = {};
        this.akt = [];
        this.friNr = 0;
        this.skef = 0;
        this.st = D.salt("NaCl");
        this.rorV = 0;
        this.flyv = null;
        this.S = {
            krukke: { x: this.krukke.x, y: BORD - 176, b: this.krukke.b, h: 174 },
            stav: { x: this.g.cx + 16, y: 42, b: 72, h: 74, luft: 4, side: "venstre" }
        };
    }

    var P = SimOpl.prototype;

    P.byg = function (lag) {
        var mig = this, e = document.createElement("div");
        e.className = "opl-vaelg";
        e.hidden = true;
        e.innerHTML = '<button type="button" aria-label="Forrige stof">◀</button><span>Skift stof</span><button type="button" aria-label="Næste stof">▶</button>';
        lag.appendChild(e);
        this.eVaelg = e;
        Array.prototype.forEach.call(e.querySelectorAll("button"), function (b, i) {
            b.addEventListener("click", function () {
                if (mig.iGang() || !mig.motor.erFri()) return;
                var n = D.OPL_FRI_STOFFER.length;
                mig.friNr = (mig.friNr + (i ? 1 : n - 1)) % n;
                mig.friStart();
            });
        });
    };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o;
        this.st = D.salt(o.salt);
        this.plan = o.skefulde;
        saetMaks(this.st, this.plan);
        this.akt = o.akt;
        this.skef = 0;
        this.oplSkef = 0;
        this.opl = false;
        this.visStav = false;
        this.heap = 0;
        this.rorV = 0;
        this.flyv = null;
        this.spatel = this.fald = null;
        this.skema = null;
        this.skemaSted = null;
        this.hel = null;
        this.lupLys = false;
        this.part = new H.Ioner(7 + nr, this.lup.r);
        this.part.skala = o.skala || (this.st.ka === 3 && this.st.kk === 1 ? 0.88 : 1);
        this.s = {};
        this.hjem = this.lavHjem();
        if (o.visSalt) this.s.c = { vis: true, antal: 0, tal: true };
        if (this.eVaelg) this.eVaelg.hidden = true;
    };

    P.friStart = function () {
        var id = D.OPL_FRI_STOFFER[this.friNr], st = D.salt(id), mig = this;
        this.nulstil(this.friNr + 20, null, { id: "fri", salt: id, skefulde: 3, akt: st.hel ? [st.hel] : [st.kat, st.an], visSalt: true });
        this.visStav = true;
        this.skema = "fuldt";
        this.akt.forEach(function (i) { mig.s[i] = { vis: true, antal: 0, tal: true }; });
        this.eVaelg.hidden = false;
    };

    P.iGang = function () { return this.koe.gang(); };
    P.saetSkema = function (x) { this.skema = x; this.lupLys = x !== "fuldt"; this.visStav = false; };

    /* ----- Formelenhedernes pladser i luppen ------------------------------------------- */
    P.lavHjem = function () {
        var st = this.st, n = this.plan, k = this.part.skala, ud = [], u, j;
        if (st.hel) {
            for (u = 0; u < n; u++) ud.push([{ id: "sukker", x: (u % 2 ? 1 : -1) * 8, y: 24 - (u - (n - 1) / 2) * 54 }]);
            return ud;
        }
        var rk = H.ION[st.kat].r * k, ra = H.ION[st.an].r * k;
        if (st.kk === 1 && st.ka === 3) {
            [[-60, 50], [60, 50], [0, -50]].slice(0, n).forEach(function (c) {
                ud.push([{ id: st.kat, x: c[0], y: c[1] }, { id: st.an, x: c[0] - rk - ra, y: c[1] + 4 }, { id: st.an, x: c[0] + rk + ra, y: c[1] + 4 }, { id: st.an, x: c[0], y: c[1] - rk - ra }]);
            });
            return ud;
        }
        var raekke = st.kk === 1 && st.ka === 1 ? [st.kat, st.an] : (st.kk === 2 && st.ka === 3 ? [st.an, st.kat, st.an, st.kat, st.an] :
            (st.ka === 2 ? [st.an, st.kat, st.an] : [st.kat, st.an, st.kat]));
        for (u = 0; u < n; u++) {
            var l = raekke.slice(), x = 0, e = [], overlap = raekke.length > 4 ? 4 : 0;
            if (raekke.length === 2 && u % 2) l.reverse();
            for (j = 0; j < l.length; j++) {
                var r = l[j] === st.kat ? rk : ra;
                x += j ? r - overlap : 0;
                e.push({ id: l[j], x: x, y: 18 - (u - (n - 1) / 2) * (2 * Math.max(rk, ra) + 2) });
                x += r;
            }
            var midt = (e[0].x + e[e.length - 1].x) / 2;
            e.forEach(function (q) { q.x -= midt; });
            ud.push(e);
        }
        return ud;
    };

    P.nyEnhed = function (u, straks) {
        var mig = this;
        this.hjem[u].forEach(function (h) {
            mig.part.p.push({ id: h.id, u: u, hx: h.x, hy: h.y, x: h.x, y: straks ? h.y : h.y - 260, vx: 0, vy: 0, f: u * 2.1 + h.x, a: 1, doer: false, fri: false, lys: 0 });
        });
    };

    /* ----- Søjlerne ------------------------------------------------------------------------ */
    P.soejler = function () { return ["c"].concat(this.akt); };
    P.maal = function (id) {
        if (id === "c") return this.skef;
        if (id === "hel") return 0;
        return D.k(this.st, id) * this.oplSkef;
    };
    /* Mens der spoerges om noget, eleven skal taelle, har luppen gul kant */
    P.spoerg = function (id) { this.s[id] = { vis: true, spm: true, antal: 0, tal: false }; this.lupLys = id !== "c"; if (id !== "c") this.visStav = false; };
    P.svaret = function (id) { this.s[id] = { vis: true, spm: false, antal: 0, tal: true }; this.lupLys = false; };
    /* Skiltet, der viser, hvordan en hel formelenhed ser ud (Niels 1. dec. 2026: eleven skal se paa
       tegningen og taelle de hele NaCl). v: "spm" (med felt), "ok" (svaret) eller "uden" felt */
    P.visHel = function (v) { this.hel = v; this.lupLys = v !== "ok"; this.visStav = false; };
    P.kilder = function (id) {
        var mig = this;
        if (id === "c") {
            var ud = [];
            for (var u = 0; u < this.skef; u++) {
                var l = this.part.p.filter(function (q) { return q.u === u; });
                ud.push({ flere: l });
            }
            return ud;
        }
        return this.part.p.filter(function (q) { return q.id === id; }).map(function (q) { return { flere: [q] }; });
        void mig;
    };
    /* Kuglerne flyver fra luppen over i søjlen, én ad gangen */
    P.stabl = function (ids) {
        var mig = this, L = this.lup;
        ids.forEach(function (id) {
            mig.koe.paa(0.15, null, null, function () { mig.svaret(id); });
            mig.kilder(id).forEach(function (k, j) {
                var x0, y0, x1, y1;
                mig.koe.paa(0.46, function (u) {
                    mig.flyv = k.flere.map(function (q, n) {
                        var dx = k.flere.length > 1 ? (n - (k.flere.length - 1) / 2) * 16 * (1 - u) : 0;
                        return { id: q.id, x: NK.lerp(x0, x1, u) + dx, y: NK.lerp(y0, y1, u) - Math.sin(u * Math.PI) * 36, m: 1 - 0.45 * u };
                    });
                    k.flere.forEach(function (q) { q.lys = 1; });
                }, function () {
                    mig.flyv = null;
                    mig.s[id].antal = j + 1;
                    k.flere.forEach(function (q) { q.lys = 0.999; });
                }, function () {
                    x0 = L.x + k.flere.reduce(function (a, q) { return a + q.x; }, 0) / k.flere.length;
                    y0 = L.y + k.flere.reduce(function (a, q) { return a + q.y; }, 0) / k.flere.length;
                    x1 = mig.soejleX(id);
                    y1 = yV((j + 0.5) * D.STYK);
                });
            });
            mig.koe.paa(0.35, null);
        });
    };
    P.soejleX = function (id) {
        var l = this.soejler(), slot = (AX.x1 - AX.x0) / l.length;
        return AX.x0 + slot * (l.indexOf(id) + 0.5);
    };

    /* ----- Handlingerne ------------------------------------------------------------ */
    P.hvad = function (pt) {
        if (H.inden(pt, this.S.krukke, 8)) return "krukke";
        var g = this.g;
        if (this.visStav && (H.inden(pt, this.S.stav, 6) || (pt.x > g.x0 && pt.x < g.x0 + g.b && pt.y > g.y0 && pt.y < BORD))) return "stav";
        return null;
    };
    P.traekkes = function (id) { return id === "krukke"; };
    P.grib = function (id, pt) { this.spatel = { x: pt.x, y: pt.y, x0: pt.x, y0: pt.y }; };
    P.flyt = function (id, pt) { if (this.spatel) { this.spatel.x = pt.x; this.spatel.y = pt.y; } };
    P.slip = function (id, pt) {
        var s = this.spatel, ind = this.g.ind;
        this.spatel = null;
        if (!s) return;
        if (Math.hypot(pt.x - s.x0, pt.y - s.y0) < 8) { this.klik("krukke"); return; }
        if (pt.x > ind.x0 - 20 && pt.x < ind.x1 + 20 && pt.y < ind.bund && this.skef < this.plan) this.drys(NK.klamp(pt.x, ind.x0 + 20, ind.x1 - 20), Math.min(pt.y, ind.top - 4));
    };

    P.klik = function (id) {
        var mig = this, ind = this.g.ind;
        if (id === "krukke") {
            if (this.skef >= this.plan) return;
            var x0 = this.S.krukke.x + this.krukke.b / 2, y0 = this.S.krukke.y, x1 = this.g.cx - 14, y1 = ind.top - 16;
            this.koe.paa(0.7, function (u) {
                mig.spatel = { x: NK.lerp(x0, x1, u), y: NK.lerp(y0, y1, u) - Math.sin(u * Math.PI) * 30 };
            }, function () { mig.spatel = null; });
            this.drys(x1, y1);
        }
        if (id === "stav") this.roer();
    };
    P.auto = function (antal) {
        var mig = this;
        for (var i = 0; i < antal; i++) this.koe.paa(0.15, null, function () {
            var rest = mig.koe.l;
            mig.koe.l = [];
            mig.klik("krukke");
            mig.koe.l = mig.koe.l.concat(rest);
        });
    };

    P.drys = function (x, y) {
        var mig = this, ind = this.g.ind, u0 = this.skef, nye;
        this.koe.paa(0.55, function (u) { mig.fald = { x: x, y: NK.lerp(y, ind.bund - 4, u * u) }; }, function () {
            mig.fald = null;
            mig.heap++;
        });
        /* Én skefuld i glasset er én formelenhed i luppen */
        this.koe.paa(0.75, function (u) {
            nye.forEach(function (q) { q.y = NK.lerp(q.hy - 260, q.hy, u); });
        }, function () {
            mig.skef = u0 + 1;
            if (mig.s.c && mig.s.c.vis) mig.s.c.antal = mig.skef;
        }, function () {
            mig.nyEnhed(u0);
            nye = mig.part.p.filter(function (q) { return q.u === u0; });
        });
    };

    /* Glasspatelen roerer rundt: bunken forsvinder, og ionerne slipper hinanden */
    P.roer = function () {
        var mig = this, faste = this.part.p.filter(function (q) { return !q.fri; });
        if (!faste.length) return;
        var optaget = this.part.p.filter(function (q) { return q.fri; }).map(function (q) { return { x: q.x, y: q.y, r: mig.part.r(q) }; });
        /* Pladserne deles ud, saa hver ion faar den naermeste ledige */
        var pladser = faste.map(function () {
            var r = 26 * mig.part.skala, pl = mig.part.fri(r, optaget);
            optaget.push({ x: pl.x, y: pl.y, r: r });
            return pl;
        });
        NK.bland(faste).forEach(function (q) {
            var b = 0;
            pladser.forEach(function (pl, i) { if (Math.hypot(pl.x - q.x, pl.y - q.y) < Math.hypot(pladser[b].x - q.x, pladser[b].y - q.y)) b = i; });
            q.mx = pladser[b].x; q.my = pladser[b].y;
            pladser.splice(b, 1);
        });
        var h0 = this.heap;
        this.koe.paa(3.4, function (u) {
            mig.rorV = Math.sin(u * Math.PI * 5) * Math.sin(u * Math.PI);
            mig.heap = h0 * (1 - NK.klamp(u * 1.35, 0, 1));
            /* Ionerne slipper hinanden og skubber sig fri; de gaar ikke igennem hinanden */
            if (u > 0.12 && !mig.part.traek) {
                mig.part.traek = 0.55;
                faste.forEach(function (q) { q.fri = true; q.vx = q.vy = 0; });
            }
        }, function () {
            mig.rorV = 0;
            mig.heap = 0;
            mig.part.traek = 0;
            faste.forEach(function (q) { q.fri = true; q.mx = q.my = undefined; });
            mig.opl = true;
            mig.oplSkef = mig.skef;
            if (mig.motor.erFri()) mig.akt.forEach(function (id) { mig.s[id].antal = mig.maal(id); });
        });
    };
    P.roerIgen = function () {
        this.part.p.forEach(function (q) { q.fri = false; q.x = q.hx; q.y = q.hy; q.lys = 0; });
        this.part.traek = 0;
        this.heap = this.skef;
        this.koe.paa(0.6, null);
        this.roer();
    };

    /* Alt er gjort (en løst opgave) */
    P.faerdig = function () {
        var mig = this, optaget = [];
        for (var u = 0; u < this.plan; u++) this.nyEnhed(u, true);
        this.part.p.forEach(function (q) {
            var r = mig.part.r(q), pl = mig.part.fri(r, optaget);
            q.x = pl.x; q.y = pl.y; q.fri = true;
            optaget.push({ x: pl.x, y: pl.y, r: r });
        });
        this.skef = this.oplSkef = this.plan;
        this.opl = true;
        this.skema = "fuldt";
        this.soejler().forEach(function (id) { mig.s[id] = { vis: true, antal: mig.maal(id), tal: true }; });
    };

    P.sted = function (id) {
        if (id.slice(0, 2) === "s-") { var x = this.soejleX(id.slice(2)); return { x: x - 31, y: AX.y0 - 48, b: 62, h: 40 }; }
        if (id === "hel") return { x: 418, y: 37, b: 48, h: 44 };
        if (id === "skema") return this.skemaSted || { x: PA.x + 200, y: 26, b: 180, h: 34 };
        return this.S[id] || null;
    };

    /* ----- Hvert billede --------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.koe.opdater(dt);
        this.part.opdater(dt);
        this.part.p.forEach(function (q) { if (q.lys > 0 && q.lys < 1) q.lys = Math.max(0, q.lys - dt * 1.6); });
    };

    P.tegnStav = function (ctx) {
        var g = this.g, x0 = g.cx + 56, y0 = 56, x1 = g.cx - 8 + this.rorV * 46, y1 = g.ind.bund - 12;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(20, 28, 38, 0.35)";
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(x0 + 2, y0 + 3); ctx.lineTo(x1 + 2, y1 + 1); ctx.stroke();
        ctx.strokeStyle = "#d9e6ef";
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = "#8fa5b5";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x0 + 3, y0 + 2); ctx.lineTo(x1 + 3, y1 - 2); ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0 - 2, y0 + 2); ctx.lineTo(x1 - 2, y1 - 2); ctx.stroke();
        ctx.restore();
    };

    P.tegnHel = function (ctx) {
        var st = this.st, felt = this.hel !== "uden", b = felt ? 206 : 150, x0 = 480 - b, l = this.hjem[0], k = 0.62, mx = x0 + (felt ? 66 : b / 2);
        H.papir(ctx, x0, 6, b, 84);
        H.tekst(ctx, felt ? "Hele " + st.formel + " i luppen" : "En hel " + st.formel, x0 + b / 2, 22, 16, "#3a4150", "center", "500");
        if (felt) H.tekst(ctx, "=", x0 + 128, 59, 24, "#3a4150", "center", "500");
        l.forEach(function (q) { H.ion(ctx, mx + q.x * k, 59, q.id, H.ION[q.id].r * k * (mxSkala(st)), 1, 0); });
        if (!felt) return;
        if (this.hel === "spm") H.spmFelt(ctx, 418, 37, 48, 44, 22);
        else H.tekst(ctx, "0", 442, 59, 30, "#1f4d35", "center", "600");
    };
    function mxSkala(st) { return st.id === "NaCl" ? 1.35 : 1.25; }

    function soejleNavn(ctx, id, st, x, y, b) {
        var t = id === "c" ? "c(" + (st.hel ? "sukker" : st.formel) + ")" : "[" + (id === "hel" ? st.formel : (id === "sukker" ? "sukker" : D.ion(id).t)) + "]";
        var px = NK.passendeSkrift(ctx, t, b, 17, 13, "600"), farve = id === "c" || id === "hel" || id === "sukker" ? "#2b323b" : H.ION[id].tf;
        if (id !== "c") { H.tekst(ctx, t, x, y, px, farve, "center", "600"); return; }
        /* c er kursiv som i bogen */
        ctx.save();
        ctx.font = "italic " + H.font(px, "600");
        var b1 = ctx.measureText("c").width;
        ctx.font = H.font(px, "600");
        var b2 = ctx.measureText(t.slice(1)).width, x0 = x - (b1 + b2) / 2;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillStyle = farve;
        ctx.font = "italic " + H.font(px, "600");
        ctx.fillText("c", x0, y);
        ctx.font = H.font(px, "600");
        ctx.fillText(t.slice(1), x0 + b1 + 1, y);
        ctx.restore();
    }

    P.tegnArk = function (ctx) {
        var mig = this, l = this.soejler(), slot = (AX.x1 - AX.x0) / l.length, v;
        H.papir(ctx, PA.x, PA.y, PA.b, PA.h);
        if (this.skema) {
            var steder = H.skema(ctx, PA.x + PA.b / 2, 44, PA.b - 26, D.skemaDele(this.st, this.skema === "fuldt" ? null : this.skema), 20);
            if (steder.skema) this.skemaSted = steder.skema;
        }
        H.tekst(ctx, "Koncentration / M", PA.x + 16, 92, 16, "#1d2433", "left", "600");
        ctx.save();
        for (v = 0; v <= Math.round(AX.maks * 10); v++) {
            ctx.strokeStyle = v ? "#e3dfd3" : "#1d2433";
            ctx.lineWidth = v ? 1.2 : 2;
            ctx.beginPath();
            ctx.moveTo(AX.x0, yV(v / 10));
            ctx.lineTo(AX.x1, yV(v / 10));
            ctx.stroke();
            if (v % 2 === 0) H.tekst(ctx, v ? D.to(v / 10) : "0", AX.x0 - 9, yV(v / 10), 16, "#3a4150", "right", "500");
        }
        ctx.restore();
        var aktVis = false;
        l.forEach(function (id, i) {
            var s = mig.s[id], x = AX.x0 + slot * (i + 0.5), b = Math.min(62, slot * 0.64);
            if (!s || !s.vis) return;
            if (i) aktVis = true;
            soejleNavn(ctx, id, mig.st, x, AX.y0 + 20, slot - 6);
            if (s.spm) { H.spmFelt(ctx, x - 31, AX.y0 - 48, 62, 40, 22); return; }
            var f = id === "c" || id === "hel" ? H.SALTFARVE : (id === "sukker" ? { a: "#efe6cd", b: "#efe6cd", k: "#7d6a3c", tf: "#4a3a10" } : H.ION[id]);
            for (var j = 0; j < s.antal; j++) {
                var y1 = yV((j + 1) * D.STYK), y0 = yV(j * D.STYK);
                ctx.fillStyle = f.b || f.a;
                ctx.fillRect(x - b / 2, y1, b, y0 - y1);
                ctx.strokeStyle = f.k;
                ctx.lineWidth = 1.6;
                ctx.strokeRect(x - b / 2, y1, b, y0 - y1);
            }
            if (s.tal && s.antal >= mig.maal(id) && (s.antal > 0 || id === "hel")) H.tekst(ctx, s.antal ? D.to(s.antal * D.STYK) + " M" : "0 M", x, yV(s.antal * D.STYK) - 15, 18, f.tf, "center", "600");
        });
        /* Hældt i og I opløsningen (som figurens foer og efter) */
        function gruppe(x0, x1, t) {
            ctx.save();
            ctx.strokeStyle = "#b9b4a2";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x0 + 6, AX.y0 + 36);
            ctx.lineTo(x1 - 6, AX.y0 + 36);
            ctx.stroke();
            ctx.restore();
            H.tekst(ctx, t, (x0 + x1) / 2, AX.y0 + 51, 15.5, "#4a5160", "center", "500");
        }
        if (this.s.c && this.s.c.vis) gruppe(AX.x0, AX.x0 + slot, "Hældt i");
        if (aktVis) gruppe(AX.x0 + slot, AX.x1, "I opløsningen");
    };

    P.tegn = function (ctx, tid, over) {
        var g = this.g, ind = g.ind, L = this.lup, st = this.st, mig = this, fri = this.motor.erFri(), trin = this.motor.trin(), tillad = this.motor.tillad.bind(this.motor);

        /* Literglasset, bunken paa bunden og glasspatelen */
        var stavBag = this.visStav;
        Tg.glas1(ctx, g, { V: 1, farve: "rgba(140, 198, 240, 0.34)", prikker: null, vinkel: 0, dx: 0, dy: 0, tekst: 1, lys: over === "stav" && tillad("stav") ? 1 : 0, etiket: null });
        if (this.heap > 0.02) {
            var hb = 44 + 24 * this.heap, hh = 10 + 8 * this.heap;
            ctx.save();
            ctx.globalAlpha = NK.klamp(this.heap, 0, 1);
            Tg.pulver(ctx, g.cx, ind.bund - 1, hb, hh, st, 3);
            ctx.restore();
        }
        if (stavBag) this.tegnStav(ctx);
        H.skilt(ctx, "1,00 L", g.cx, BORD + 22, "V", 16);

        /* Krukken */
        Tg.krukke(ctx, this.krukke.x + this.krukke.b / 2, BORD, this.krukke.h, st, { linje3: "" });
        var kx = this.krukke.x + this.krukke.b / 2 + 4;
        if (!fri) H.skilt(ctx, trin && trin.el === "krukke" && this.motor.tilstand === "trin" ? this.skef + " af " + this.plan + " skefulde" : "1 skefuld = 0,10 mol", kx, BORD + 22, "n", 15);

        if (this.fald) Tg.pulver(ctx, this.fald.x, this.fald.y, 24, 10, st, 2);
        if (this.spatel) Tg.spatel(ctx, this.spatel.x, this.spatel.y, 112, -0.05, st, 1);

        /* Luppen */
        H.kegle(ctx, g.cx, ind.bund - 16, L.x, L.y, L.r);
        H.lup(ctx, L.x, L.y, L.r, function () { mig.part.tegn(ctx, L.x, L.y); }, this.lupLys);
        if (this.hel) this.tegnHel(ctx);
        var tekst = st.hel ? "Hvert molekyle i luppen svarer til 0,10 M" : (this.opl && this.oplSkef === this.skef ? "Hver ion i luppen svarer til 0,10 M" : "Hver formelenhed i luppen svarer til 0,10 M");
        if (this.part.p.length) H.tekst(ctx, tekst, L.x, L.y + L.r + 26, 16, "#c6ced8");

        /* Arket */
        var noget = this.skema || Object.keys(this.s).some(function (k) { return mig.s[k].vis; });
        if (noget) this.tegnArk(ctx);
        else H.plads(ctx, PA.x, PA.y, PA.b, PA.h);

        if (this.flyv) this.flyv.forEach(function (q) {
            if (q.id === "sukker") { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.m, q.m); H.sukker(ctx, 0, 0, 1, 0); ctx.restore(); }
            else H.ion(ctx, q.x, q.y, q.id, H.ION[q.id].r * q.m, 1, 0);
        });
    };

    NK.SimOpl = SimOpl;
}());
