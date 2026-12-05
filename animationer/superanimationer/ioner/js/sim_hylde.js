/* =====================================================================
   sim_hylde.js - fane 4 "Ioner i hverdagen" i den samlede Ioner

   Ny 5. dec. 2026, da Ioner og Ionernes navne blev samlet. Niels om den
   gamle fane 3: "det er som om, vi reducerer vores animationsfaner til
   små miniopgaver". Her er alt én undersoegelse, der vokser:
     * hylden til venstre: varerne kommer frem én ad gangen og bliver
       staaende (R13). Oeverst grundstof eller ion (natriummetal,
       cornflakes, tandpasta), nederst mineralvand, kridt og salmiak.
     * luppen i midten viser partiklerne i den vare, der er klikket paa.
       En ion, eleven ikke har navngivet endnu, er en gul kugle med "?".
       En sammensat ion staar som én kugle med formlen; luppen kan zoome
       ind paa én sammensat ion og vise kuglemodellen i en klamme.
     * skemaet til hoejre er bogens tabel fra C 2.2 ("I hverdagen siger
       man ... Kemisk set er det ... Formel"). Én raekke pr. ion, og
       cellen, der spoerges om, har "?".
   Billederne er Ioners ChatGPT-figurer og bogens sammensatte-ioner.svg.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var HYLDE_Y = 200, BUND = 346;
    var LUP = { x: 618, y: 182, r: 136 };
    var TAB = { x: 772, y: 12, b: 414, h: 352 }, R0 = 100, RH = 33;
    var C1 = 16, C2 = 200, C3 = 364, NB = 122, FB = 84;
    var ZOOM = {
        SO4: { midt: "S", rundt: ["O", "O", "O", "O"], q: -2 },
        CO3: { midt: "C", rundt: ["O", "O", "O"], q: -2 },
        NH4: { midt: "N", rundt: ["H", "H", "H", "H"], q: 1 }
    };
    function ioner(liste) { return liste.map(function (f) { return { f: f, q: NK.Hj.ladningAf(f) }; }); }
    var VARER = {
        natriummetal: { plan: "op", cx: 58, h: 142, etiket: "Natrium|Na", klik: false },
        cornflakes: { plan: "op", cx: 180, h: 172, etiket: "Indeholder|natrium", ioner: ["Na⁺", "Na⁺", "Na⁺", "Na⁺", "Na⁺", "Na⁺", "Na⁺"] },
        tandpasta: { plan: "op", cx: 364, h: 104, tekst: "Med fluor", ioner: ["F⁻", "F⁻", "F⁻", "F⁻", "F⁻", "F⁻", "F⁻"] },
        mineralvand: { plan: "ned", cx: 50, h: 128, ioner: ["Na⁺", "Cl⁻", "Mg²⁺", "SO₄²⁻", "Cl⁻", "Na⁺", "Cl⁻"] },
        kridt: { plan: "ned", cx: 150, h: 60, ioner: ["Ca²⁺", "CO₃²⁻", "Ca²⁺", "CO₃²⁻", "Ca²⁺", "CO₃²⁻"] },
        salmiak: { plan: "ned", cx: 258, h: 66, ioner: ["NH₄⁺", "Cl⁻", "NH₄⁺", "Cl⁻", "NH₄⁺", "Cl⁻"] }
    };
    /* Bogens tabel, én raekke pr. ion */
    var RAEKKER = [
        { t: "natrium i cornflakes", navn: "natriumion", f: "Na⁺" },
        { t: "fluor i tandpasta", navn: "fluorid", f: "F⁻" },
        { t: "chlorid i mineralvand", navn: "chlorid", f: "Cl⁻" },
        { t: "magnesium i mineralvand", navn: "magnesiumion", f: "Mg²⁺" },
        { t: "sulfat i mineralvand", navn: "sulfat", f: "SO₄²⁻" },
        { t: "calciumcarbonat i kridt", navn: "carbonat", f: "CO₃²⁻" },
        { t: "ammoniumchlorid i salmiak", navn: "ammonium", f: "NH₄⁺" },
        { t: "calcium i kridt", navn: "calciumion", f: "Ca²⁺" }
    ];
    RAEKKER.forEach(function (r) { r.q = NK.Hj.ladningAf(r.f); });
    /* Faste pladser i luppen (som Ioners fane 3); kuglerne vugger kun lidt (R23) */
    var PL = [[-70, -58], [8, -84], [76, -42], [-88, 22], [2, 8], [74, 50], [-24, 82]];
    var PL6 = [[-62, -62], [22, -80], [86, -20], [-86, 24], [0, 14], [56, 74]];

    function SimHylde() {
        this.bordY = 372;
        this.nulstil(0, null, { ting: [] });
    }
    var P = SimHylde.prototype;
    SimHylde.RAEKKER = RAEKKER;
    SimHylde.VARER = VARER;
    SimHylde.ZOOM = ZOOM;

    P.nulstil = function (nr, tal, o) {
        var mig = this;
        this.o = o || {};
        this.ting = (this.o.ting || []).slice();       /* varerne paa hylden */
        this.tab = {};                                   /* raekke -> { n, f } (vist) */
        this.kendt = {};                                 /* formler, eleven har navngivet */
        (this.o.tab || []).forEach(function (i) { mig.tab[i] = { n: true, f: true }; mig.kendt[RAEKKER[i].f] = true; });
        this.spm = null;                                 /* { i, n, f }: cellerne med "?" */
        this.lup = null;
        this.zoom = null;
        this.skilt = null;
        this.skiltOk = true;                             /* et skilt uden facit staar uden groen farve */
        this.skiltSpm = false;
        this.film = 0; this.filmT = 0; this.filmHvad = null;
        this.tid = 0;
    };

    /* ----- Det, opgaverne goer ------------------------------------------------------------- */
    P.vis = function (navn) { if (this.ting.indexOf(navn) < 0) { this.ting.push(navn); this.film = 0.5; this.filmHvad = "ny"; this.filmT = 0; this.ny = navn; } };
    P.aabnLup = function (navn) {
        if (this.lup === navn && !this.zoom) return;
        this.lup = navn; this.zoom = null; this.skilt = null;
        this.film = 0.9; this.filmHvad = "lup"; this.filmT = 0;
    };
    P.zoomTil = function (navn, model) {
        this.lup = navn; this.zoom = model; this.skilt = null;
        this.film = 0.7; this.filmHvad = "zoom"; this.filmT = 0;
    };
    P.nyRad = function (i, n, f) { this.tab[i] = { n: !!n, f: !!f }; };
    P.spoerg = function (i, n, f) { if (!this.tab[i]) this.nyRad(i); this.spm = { i: i, n: !!n, f: !!f }; };
    P.svar = function (i, n, f) {
        if (!this.tab[i]) this.nyRad(i);
        if (n) this.tab[i].n = true;
        if (f) { this.tab[i].f = true; this.kendt[RAEKKER[i].f] = true; }
        this.spm = null;
    };
    P.klik = function (id) { if (id && id.indexOf("ting-") === 0) this.aabnLup(id.slice(5)); };
    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.film > 0) { this.film = Math.max(0, this.film - dt); this.filmT += dt; }
    };

    /* ----- Pladserne ------------------------------------------------------------------------ */
    P.kasse = function (navn) {
        var v = VARER[navn], m = H.MAAL[navn], b = v.h * m[0] / m[1], bund = (v.plan === "op" ? HYLDE_Y : BUND) - 4;
        return { x: v.cx - b / 2, y: bund - v.h, b: b, h: v.h };
    };
    P.hvad = function (pt) {
        for (var i = 0; i < this.ting.length; i++) {
            var n = this.ting[i];
            if (VARER[n].klik !== false && H.inde(pt, this.kasse(n), 4)) return "ting-" + n;
        }
        return null;
    };
    P.raekkeY = function (i) { return TAB.y + R0 + i * RH; };
    P.celle = function (i, hvilken) {
        var y = this.raekkeY(i) - 13;
        if (hvilken === "n") return { x: TAB.x + C2 - 4, y: y, b: NB, h: 26 };
        if (hvilken === "f") return { x: TAB.x + C3 - FB / 2, y: y, b: FB, h: 26 };
        return { x: TAB.x + C2 - 4, y: y, b: C3 + FB / 2 - C2 + 4, h: 26 };
    };
    P.sted = function (id) {
        var m;
        if (id && id.indexOf("ting-") === 0 && VARER[id.slice(5)]) { var k = this.kasse(id.slice(5)); k.side = "over"; return k; }
        if (id === "lup") return { x: LUP.x - 90, y: LUP.y - 90, b: 180, h: 180 };
        if (id === "skilt") return { x: LUP.x - 120, y: LUP.y + LUP.r, b: 240, h: 30 };
        if ((m = /^celle-(\d)-([nf])$/.exec(id || ""))) return this.celle(+m[1], m[2]);
        if ((m = /^rad-(\d)$/.exec(id || ""))) return this.celle(+m[1], "nf");
        return null;
    };

    /* ----- Tegningen ------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        this.tegnHylde(ctx, over);
        this.tegnLup(ctx);
        this.tegnTabel(ctx);
    };

    P.tegnHylde = function (ctx, over) {
        var mig = this;
        /* De to hyldebraetter */
        [HYLDE_Y, BUND].forEach(function (y) {
            ctx.save();
            var g = ctx.createLinearGradient(0, y - 4, 0, y + 10);
            g.addColorStop(0, "#a07a52");
            g.addColorStop(1, "#6e5136");
            ctx.fillStyle = g;
            ctx.fillRect(12, y - 4, 460, 12);
            ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
            ctx.fillRect(12, y + 8, 460, 4);
            ctx.restore();
        });
        this.ting.forEach(function (n) {
            var v = VARER[n], ny = mig.filmHvad === "ny" && mig.ny === n && mig.film > 0, a = ny ? H.ease(mig.filmT / 0.5) : 1;
            var k = mig.kasse(n);
            ctx.save();
            ctx.globalAlpha = a;
            H.figur(ctx, n, v.cx, k.y + k.h, v.h, over === "ting-" + n);
            if (mig.lup === n) {
                ctx.strokeStyle = "rgba(15, 118, 110, 0.85)";
                ctx.lineWidth = 3;
                H.rundt(ctx, k.x - 6, k.y - 6, k.b + 12, k.h + 12, 10);
                ctx.stroke();
            }
            var e = H.etiketKasse(n, k);
            if (v.etiket && e) {
                var d = v.etiket.split("|"), px = Math.min(16, e.h / (d.length + 0.6));
                d.forEach(function (l, i) {
                    var p = px;
                    while (p > 9 && H.bredde(ctx, l, p, "700") > e.b - 8) p -= 0.5;
                    H.tekst(ctx, l, e.x + e.b / 2, e.y + e.h / 2 + (i - (d.length - 1) / 2) * px * 1.25, p, "#3d3a32", "center", i === 0 ? "700" : "500");
                });
            }
            if (n === "tandpasta") {
                ctx.translate(k.x + 0.5 * k.b, k.y + 0.37 * k.h);
                ctx.rotate(0.41);
                H.tekst(ctx, v.tekst, 0, 0, 13, "#2f5f88", "center", "700");
            }
            if (n === "mineralvand" && e) {
                ctx.fillStyle = "#9aa1ad";
                for (var i = 0; i < 4; i++) ctx.fillRect(e.x + 6, e.y + 10 + i * (e.h - 16) / 4, e.b - 12, 2);
            }
            ctx.restore();
            if (n === "natriummetal" || n === "kridt" || n === "salmiak") {
                var navn = { natriummetal: "", kridt: "Kridt", salmiak: "Salmiak" }[n];
                if (navn) H.tekst(ctx, navn, v.cx, BUND + 30, 15, F.LYS, "center", "600");
            }
        });
    };

    P.tegnLup = function (ctx) {
        if (!this.lup) {
            /* Den tomme lup venter paa en vare */
            ctx.save();
            ctx.setLineDash([8, 7]);
            ctx.strokeStyle = "rgba(233, 238, 244, 0.35)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(LUP.x, LUP.y, LUP.r, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
            H.tekst(ctx, "Luppen", LUP.x, LUP.y, 18, "rgba(233, 238, 244, 0.6)", "center", "600");
            return;
        }
        var mig = this, k = this.kasse(this.lup), v = VARER[this.lup];
        var aab = this.filmHvad === "lup" && this.film > 0 ? H.ease(this.filmT / 0.9) : 1;
        var r = LUP.r * (0.25 + 0.75 * aab);
        /* Keglen fra varen til luppen */
        var fx = k.x + k.b * 0.7, fy = k.y + k.h * 0.4;
        var d0 = Math.hypot(LUP.x - fx, LUP.y - fy), vv = Math.atan2(LUP.y - fy, LUP.x - fx), dv = Math.asin(Math.min(0.99, r / d0));
        var L = Math.sqrt(Math.max(0, d0 * d0 - r * r));
        ctx.save();
        ctx.fillStyle = "rgba(255, 248, 225, 0.10)";
        ctx.strokeStyle = "rgba(255, 248, 225, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + L * Math.cos(vv - dv), fy + L * Math.sin(vv - dv));
        ctx.lineTo(fx + L * Math.cos(vv + dv), fy + L * Math.sin(vv + dv));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 248, 225, 0.6)";
        ctx.fill();
        ctx.restore();
        /* Luppen */
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "#f6f4ee";
        ctx.fill();
        ctx.clip();
        if (aab >= 1) {
            var z = this.filmHvad === "zoom" && this.film > 0 ? H.ease(this.filmT / 0.7) : 1;
            if (this.zoom) {
                ctx.globalAlpha = z;
                H.ionModel(ctx, ZOOM[this.zoom], LUP.x - 8, LUP.y + 4, 0.95);
            } else {
                var liste = v.ioner || [], pl = liste.length === 6 ? PL6 : PL, t2 = this.tid;
                liste.forEach(function (f, i) {
                    var p = pl[i % pl.length], kendt = mig.kendt[f];
                    var x = LUP.x + p[0] + 6 * Math.sin(t2 * 0.6 + i * 1.7), y = LUP.y + p[1] + 5 * Math.cos(t2 * 0.5 + i * 1.3);
                    H.kugle(ctx, f, kendt ? H.ladningAf(f) : null, x, y, 25, { px: f.length > 3 ? 13.5 : 17 });
                });
            }
        }
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.arc(LUP.x, LUP.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = "#cfd5dd";
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = "#7d8794";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        if (aab >= 1) {
            if (this.skiltSpm) H.spm(ctx, LUP.x - 110, LUP.y + LUP.r - 2, 220, 30, 18);
            else if (this.skilt) H.skilt(ctx, this.skilt, LUP.x, LUP.y + LUP.r + 14, 16, this.skiltOk === false ? null : "ok", 220);
        }
    };

    P.tegnTabel = function (ctx) {
        var mig = this, x = TAB.x;
        H.papir(ctx, TAB.x, TAB.y, TAB.b, TAB.h);
        H.tekst(ctx, "I hverdagen og kemisk set", x + C1, TAB.y + 30, 19, F.TEKST, "left", "700");
        var hy = TAB.y + 64;
        H.tekst(ctx, "I hverdagen", x + C1, hy, 13.5, F.MAT, "left", "500");
        H.tekst(ctx, "Ionen", x + C2, hy, 13.5, F.MAT, "left", "500");
        H.tekst(ctx, "Formel", x + C3, hy, 13.5, F.MAT, "center", "500");
        ctx.save();
        ctx.strokeStyle = "#d9d4c6";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x + 12, hy + 14); ctx.lineTo(x + TAB.b - 12, hy + 14); ctx.stroke();
        ctx.restore();
        RAEKKER.forEach(function (r, i) {
            var t = mig.tab[i];
            if (!t) return;
            var y = mig.raekkeY(i), sp = mig.spm && mig.spm.i === i ? mig.spm : null;
            if (sp) {
                ctx.save();
                ctx.fillStyle = F.GUL_L;
                H.rundt(ctx, x + 8, y - 15, TAB.b - 16, 30, 6);
                ctx.fill();
                ctx.restore();
            }
            var p = 14;
            while (p > 11 && H.bredde(ctx, r.t, p, "500") > C2 - C1 - 10) p -= 0.5;
            H.tekst(ctx, r.t, x + C1, y, p, F.TEKST, "left", "500");
            var farve = r.q > 0 ? F.KAT_K : F.AN_K, kn = mig.celle(i, "n"), kf = mig.celle(i, "f");
            if (t.n) H.tekst(ctx, r.navn, x + C2, y, 15, farve, "left", "700");
            else if (sp && sp.n) H.spm(ctx, kn.x, kn.y, kn.b, kn.h, 16);
            else H.stiplet(ctx, kn.x, kn.y, kn.b, kn.h, null, true);
            if (t.f) H.formel(ctx, r.f, x + C3, y + 1, 18, farve, "center", "700");
            else if (sp && sp.f) H.spm(ctx, kf.x, kf.y, kf.b, kf.h, 16);
            else H.stiplet(ctx, kf.x, kf.y, kf.b, kf.h, null, true);
        });
    };

    /* Plakaten med det periodiske system haenger paa vaeggen ved den nederste hylde */
    P.byg = function (lag) { NK.Periodisk.plakat(lag, 322, 246, 146, 64, "", true); };

    P.tilstandTekst = function () { return "ting=" + this.ting.join(",") + " lup=" + this.lup + " zoom=" + this.zoom + " tab=" + Object.keys(this.tab).join(","); };

    NK.SimHylde = SimHylde;
}());
