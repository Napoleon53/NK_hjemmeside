/* =====================================================================
   sim_kurve.js - fane 3: Kurven (log D som funktion af pH, runde T31)

   Bogens figurer b8-logd-kurve og b8-logd-syre-base gjort levende. Til
   venstre skilletragten med pH i vandlaget og luppen ved graensen med 12
   molekyler. Til hoejre grafen med pH-skyderen under pH-aksen. Naar
   skyderen traekkes, tegnes kurven over det stykke, skyderen har vaeret
   paa, og luppen viser, hvordan stoffet fordeler sig og skifter form:
     syre (acetylsalicylsyre): S graa og uladet, B⁻ blaa
     base (amfetamin):         B graa og uladet, S⁺ roed
   Kurverne har bogens farver: syren roed, basen blaa.

   Kroppens steder (mavesæk pH 1,5, tyndtarm 6,5 og blod 7,4, opgave
   B8.3.8) staar som stiplede linjer, naar de bruges (R13), og et klik paa
   et sted flytter skyderen derhen. Maerkerne paa kurven ("log D = log P
   = 1,2", "falder 1 for hver pH-enhed" og punkterne) staar med "?", til
   eleven har svaret (R13).

   Fri leg (18. dec. 2026): Stoffet vaelges paa en liste oeverst paa
   grafen (js/stoffer.js, godt 45 stoffer fra Niels' side logD.html). Hele
   kurven staar der straks, og de tre stoffer, der blev valgt foer, bliver
   staaende svagt, saa kurverne kan sammenlignes. Skyderen flytter punktet
   og luppen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, TT = NK.TT, M = NK.Model, F = H.FARVE;
    var N = 12;
    var PAPIR = { x: 440, y: 8, b: 752, h: 384 };
    var FARVE = { asa: F.SYRE, amf: F.BASE, ibu: "#c0661a", morf: "#6a4fc4" };
    var FRI_FARVER = [F.SYRE, F.BASE, "#c0661a", "#6a4fc4"];
    var SLAGS = { syre: "syre", base: "base", neutral: "hverken syre eller base" };
    /* Navnene paa stederne flyttes lidt til siden, saa tyndtarm og blod ikke rammer hinanden */
    var STED_DX = { mave: 0, tarm: -24, blod: 24 };

    function Sim() {
        this.bordY = 392;
        this.K = TT.kasse(4, 14, 150, 372, false);
        this.lup = new TT.Lup(300, 205, 116, 13);
        this.graf = new H.Graf({ x: PAPIR.x, y: PAPIR.y, b: PAPIR.b, h: PAPIR.h, top: 80, bund: 96, ymax: 4, skyder: 40 });
        this.koe = new H.Koe();
        this.boks = {};
        this.nulstil(0);
    }
    var P = Sim.prototype;

    /* Listen med stoffer i fri leg (HTML oven paa grafen) */
    P.byg = function (lag) {
        var mig = this, e = this.eStof = document.createElement("label");
        e.className = "ld-stof";
        e.style.left = (this.graf.x0 - 34) + "px";
        e.style.top = (PAPIR.y + 10) + "px";
        var h = "<span>Stof</span><select aria-label=\"Vælg et stof\">", gruppe = null;
        NK.Stoffer.liste.forEach(function (x) {
            if (x.gruppe !== gruppe) { h += (gruppe ? "</optgroup>" : "") + '<optgroup label="' + x.gruppe + '">'; gruppe = x.gruppe; }
            h += '<option value="' + x.id + '">' + NK.html(x.navn) + "</option>";
        });
        e.innerHTML = h + "</optgroup></select>";
        e.querySelector("select").addEventListener("change", function () { mig.vaelgStof(this.value); });
        /* Piletasterne i listen maa ikke blive til genveje */
        e.addEventListener("keydown", function (ev) { ev.stopPropagation(); });
        e.style.display = "none";
        lag.appendChild(e);
    };
    /* Fanen deles med de to skilletragte (sim_skift.js) */
    P.vis = function (paa) { this.skjult = !paa; if (this.eStof && !paa) this.eStof.style.display = "none"; };
    P.vaelgStof = function (id) {
        if (!M.STOF[id] || id === this.stof) return;
        this.foer = [this.stof].concat((this.foer || []).filter(function (x) { return x !== id; })).slice(0, 3);
        this.foer = this.foer.filter(function (x) { return x !== id; });
        this.stof = id;
        if (this.eStof) this.eStof.querySelector("select").value = id;
        this.sidstFord = "";
        this.saetLup(false);
    };
    P.farve = function (id) {
        if (!this.fri) return FARVE[id];
        var i = id === this.stof ? 0 : 1 + (this.foer || []).indexOf(id);
        return FRI_FARVER[i] || "#8a93a0";
    };

    P.st = function () { return M.STOF[this.stof]; };

    P.nulstilVis = function () {
        this.koe.tom();
        this.stof = "asa";
        this.pH = 0;
        this.maalPH = 0;
        this.fart = 30;           /* pH-enheder pr. sekund, naar skyderen glider */
        this.traek = false;
        this.omr = {};            /* det stykke, kurven er tegnet paa, for hvert stof: { asa: { fra, til } } */
        this.omr.asa = { fra: 0, til: 0 };
        this.m = {};              /* maerkerne: vandret, falder, mave, blod (undefined, "spm" eller true) */
        this.steder = {};         /* de steder i kroppen, der er fremme */
        this.spoegelse = false;   /* syrens kurve svagt bag basens (opgave 3) */
        this.fri = false;
        this.foer = [];
        this.graf.ymax = 4;
        this.sidstFord = "";
        this.saetLup(true);
    };

    /* Hver opgave begynder, som den forrige sluttede */
    P.nulstil = function (nr) {
        this.nulstilVis();
        /* 18. dec. 2026: spoergsmaalet om mavesækken er taget ud (det gentog den vandrette del i opgaven foer),
           saa punktet i mavesækken og maerket "log D = log P = 1,2" staar fremme fra start */
        if (nr >= 1) { this.omr.asa = { fra: 0, til: 14 }; this.m = { vandret: true, falder: true, mave: true }; this.saetPH(14, true); this.steder = { mave: true, blod: true }; }
        if (nr >= 2) {
            this.m = {};
            this.spoegelse = true;
            this.stof = "amf";
            this.omr.amf = { fra: 0, til: 0 };
            this.saetPH(0, true);
        }
    };
    P.saetOp = function (nr) {
        this.nulstil(nr);
        if (nr === 0) { this.omr.asa = { fra: 0, til: 14 }; this.m = { vandret: true, falder: true }; this.saetPH(14, true); }
        if (nr === 1) { this.m = { vandret: true, falder: true, mave: true, blod: true }; this.saetPH(7.4, true); }
        if (nr === 2) { this.omr.amf = { fra: 0, til: 14 }; this.steder = { mave: true, tarm: true, blod: true }; this.saetPH(6.5, true); }
    };
    P.friStart = function () {
        this.nulstilVis();
        this.fri = true;
        this.graf.ymax = 5;
        this.steder = { mave: true, tarm: true, blod: true };
        this.saetPH(7.4, true);
        if (this.eStof) this.eStof.querySelector("select").value = "asa";
    };

    P.iGang = function () { return this.koe.gang() || Math.abs(this.pH - this.maalPH) > 1e-6 || !this.lup.iRo(); };

    /* ----- pH og luppen ----------------------------------------------------------- */
    P.saetLup = function (straks) {
        var f = M.fordeling(this.st(), this.pH, N), noegle = JSON.stringify(f);
        if (noegle === this.sidstFord && !straks) return;
        this.sidstFord = noegle;
        this.lup.saet(f, straks);
    };
    P.saetPH = function (pH, straks) {
        this.maalPH = NK.klamp(pH, 0, 14);
        if (straks) { this.pH = this.maalPH; this.udvid(); this.saetLup(true); }
    };
    /* Skyderen glider til pH (et klik paa et sted, Vis svaret og Se igen) */
    P.glidTil = function (pH, fart) {
        this.fart = fart || 9;
        this.saetPH(pH);
    };
    P.udvid = function () {
        var o = this.omr[this.stof];
        if (!o) o = this.omr[this.stof] = { fra: this.pH, til: this.pH };
        o.fra = Math.min(o.fra, this.pH);
        o.til = Math.max(o.til, this.pH);
    };
    /* Kurven fra pH 0 til 14 igen fra begyndelsen (Se igen) */
    P.tegnForfra = function () {
        this.omr[this.stof] = { fra: 0, til: 0 };
        this.saetPH(0, true);
        this.glidTil(14, 5);
    };

    /* ----- Musen: knappen og sporet traekkes ------------------------------------------ */
    P.traekkes = function (id) { return id === "skyder"; };
    P.grib = function (id, pt) { this.traek = true; this.fart = 30; this.flyt(id, pt); };
    P.flyt = function (id, pt) {
        var pH = this.graf.pH(pt.x);
        /* Hele og halve pH-tal traekker lidt i knappen, og stederne gør det samme */
        var r = Math.round(pH * 2) / 2;
        if (Math.abs(pH - r) < 0.08) pH = r;
        var mig = this;
        M.STEDER.forEach(function (s) { if (mig.steder[s.id] && Math.abs(pH - s.pH) < 0.12) pH = s.pH; });
        this.saetPH(Math.round(pH * 10) / 10);
    };
    P.slip = function () { this.traek = false; };

    P.klik = function (id) {
        var m = /^sted_(\w+)$/.exec(id || "");
        if (m) { this.glidTil(M.sted(m[1]).pH); return; }
    };

    /* ----- Steder ---------------------------------------------------------------------- */
    P.hvad = function (pt) {
        var mig = this, ud = null;
        if (H.inden(pt, this.graf.spor(), 0)) return "skyder";
        M.STEDER.forEach(function (s) {
            if (!mig.steder[s.id] || ud) return;
            var b = mig.boks["sted_" + s.id];
            if (b && H.inden(pt, b, 3)) ud = "sted_" + s.id;
            var x = mig.graf.X(s.pH);
            if (Math.abs(pt.x - x) < 9 && pt.y > mig.graf.y0 && pt.y < mig.graf.y1) ud = "sted_" + s.id;
        });
        if (ud) return ud;
        return ud;
    };
    P.sted = function (id) {
        if (id === "skyder") { var y = this.graf.skyderY(), x = this.graf.X(this.pH); return { x: x - 20, y: y - 20, b: 40, h: 40 }; }
        return this.boks[id] || null;
    };

    P.opdater = function (dt) {
        this.koe.opdater(dt);
        if (Math.abs(this.pH - this.maalPH) > 1e-6) {
            var d = this.maalPH - this.pH, skridt = this.fart * dt;
            this.pH = Math.abs(d) <= skridt ? this.maalPH : this.pH + Math.sign(d) * skridt;
            this.udvid();
        }
        this.saetLup(false);
        this.lup.opdater(dt);
        if (this.eStof) this.eStof.style.display = this.fri && !this.skjult ? "" : "none";
    };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var K = this.K, lup = this.lup, g = this.graf, mig = this;
        TT.tegn(ctx, K, { lupPunkt: true, ph: "pH " + H.k(this.pH, 1) });
        TT.lupLinjer(ctx, TT.lupPunkt(K), { cx: lup.cx, cy: lup.cy, R: lup.R });
        lup.tegn(ctx, {});

        g.papir(ctx);
        this.boks = {};
        /* Kroppens steder */
        M.STEDER.forEach(function (s) {
            if (!mig.steder[s.id]) return;
            var her = Math.abs(mig.pH - s.pH) < 0.05;
            var b = g.sted(ctx, s.pH, s.navn, her, 1, STED_DX[s.id]);
            mig.boks["sted_" + s.id] = b;
            if (over === "sted_" + s.id) H.over(ctx, b.x - 2, b.y - 2, b.b + 4, b.h + 4);
        });
        /* Kurverne */
        if (this.spoegelse) g.kurve(ctx, function (p) { return M.logD(M.STOF.asa, p); }, 0, 14, FARVE.asa, 3, 0.3);
        if (this.fri) {
            this.foer.slice().reverse().concat([this.stof]).forEach(function (id) {
                var valgt = id === mig.stof;
                g.kurve(ctx, function (p) { return M.logD(M.STOF[id], p); }, 0, 14, mig.farve(id), valgt ? 3.8 : 2.6, valgt ? 1 : 0.5);
            });
        } else {
            var o = this.omr[this.stof];
            if (o) g.kurve(ctx, function (p) { return M.logD(M.STOF[mig.stof], p); }, o.fra, o.til, FARVE[this.stof], 3.8, 1);
        }
        this.tegnMaerker(ctx);
        /* Punktet paa kurven ved skyderen */
        var v = M.logD(this.st(), this.pH);
        if (v >= g.ymin) g.punkt(ctx, this.pH, v, this.farve(this.stof), 7);
        var sk = g.skyder(ctx, this.pH, {});
        if (over === "skyder") H.over(ctx, sk.x, sk.y, sk.b, sk.h);
        this.tegnStoffer(ctx, over);
    };

    /* Maerkerne paa syrens kurve og punkterne i mavesæk og blod (bogens b8-logd-kurve) */
    P.tegnMaerker = function (ctx) {
        var g = this.graf, m = this.m, mig = this, asa = M.STOF.asa;
        if (this.stof !== "asa" || this.fri) return;
        if (m.vandret) this.boks.vandret = H.skilt(ctx, "log *D* = log *P* = " + (m.vandret === "spm" ? "?" : "1,2"),
            g.X(2.3), g.Y(asa.logP) - 26, 15, m.vandret === "spm" ? "spm" : null, 1);
        if (m.falder) this.boks.falder = H.skilt(ctx, "falder " + (m.falder === "spm" ? "?" : "1") + " for hver pH-enhed",
            g.X(10.6), g.Y(-1.3), 15, m.falder === "spm" ? "spm" : null, 1);
        [["mave", 1.5, 1.2, "1,2", 1], ["blod", 7.4, -2.7, "−2,7", 1]].forEach(function (q) {
            var tilst = m[q[0]];
            if (!tilst) return;
            var p = g.punkt(ctx, q[1], M.logD(asa, q[1]), H.FARVE.PUNKT, 8);
            var t = tilst === "spm" ? "?" : q[3];
            var b = H.skilt(ctx, t, p.x + 38, p.y + (q[0] === "mave" ? 24 : 0), 15, tilst === "spm" ? "spm" : "god", 1);
            mig.boks["pkt_" + q[0]] = b;
        });
    };

    /* Stofferne oeverst paa grafen: i opgaverne kun det stof, der vises, i fri leg alle fire */
    P.tegnStoffer = function (ctx, over) {
        var mig = this, g = this.graf, x = g.x0 - 30, y = PAPIR.y + 28;
        if (this.fri) { this.tegnFri(ctx); return; }
        var liste = this.spoegelse ? ["asa", "amf"] : [this.stof];
        liste.forEach(function (id) {
            var st = M.STOF[id], valgt = id === mig.stof, svag = !mig.fri && !valgt;
            var t = mig.fri ? st.navn : st.navn + " (" + (st.slags === "syre" ? "syre" : "base") + ")";
            var b = H.bredde(ctx, t, 15, "600") + 46, h = 30;
            ctx.save();
            if (svag) ctx.globalAlpha *= 0.55;
            ctx.fillStyle = valgt && mig.fri ? "#eef6f1" : "#ffffff";
            H.rundt(ctx, x, y - h / 2, b, h, 8);
            ctx.fill();
            ctx.strokeStyle = valgt ? FARVE[id] : "#cfc9b9";
            ctx.lineWidth = valgt ? 2.5 : 1.5;
            ctx.stroke();
            ctx.strokeStyle = FARVE[id];
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(x + 11, y); ctx.lineTo(x + 29, y); ctx.stroke();
            ctx.restore();
            H.tekst(ctx, t, x + 37, y + 1, 15, F.TEKST, "left", "600", svag ? 0.55 : 1);
            var r = { x: x, y: y - h / 2, b: b, h: h };
            mig.boks["st_" + id] = r;
            if (over === "st_" + id) H.over(ctx, r.x - 2, r.y - 2, r.b + 4, r.h + 4);
            x += b + 10;
        });
    };

    /* Fri leg: tallene for det valgte stof ved listen, log D ved skyderen og de stoffer, der blev valgt foer */
    P.tegnFri = function (ctx) {
        var mig = this, g = this.graf, st = this.st(), y = PAPIR.y + 28;
        var t = "log *P* = " + H.k(st.logP, 1) + (st.pKs !== undefined ? "   p*K*_s = " + H.k(st.pKs, 1) : "") + "   " + SLAGS[st.slags];
        H.formel(ctx, t, g.x0 + 236, y, 15, F.TEKST, "left", "600");
        H.skilt(ctx, "log *D* = " + H.k(M.logD(st, this.pH), 1), g.x1 - 52, y + 36, 15, "god", 1);
        var x = g.x0 + 12, yy = g.y1 - 16, bred = 0;
        this.foer.forEach(function (id) { bred += 20 + H.bredde(ctx, M.STOF[id].navn, 13, "500") + 16; });
        if (bred) {
            ctx.save();
            ctx.globalAlpha = 0.86;
            ctx.fillStyle = F.PAPIR;
            H.rundt(ctx, x - 8, yy - 12, bred + 4, 24, 6);
            ctx.fill();
            ctx.restore();
        }
        this.foer.forEach(function (id) {
            var navn = M.STOF[id].navn;
            ctx.save();
            ctx.globalAlpha = 0.75;
            ctx.strokeStyle = mig.farve(id);
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 14, yy); ctx.stroke();
            ctx.restore();
            H.tekst(ctx, navn, x + 20, yy + 1, 13, F.MAT, "left", "500");
            x += 20 + H.bredde(ctx, navn, 13, "500") + 16;
        });
    };

    NK.SimKurve = Sim;
}());
