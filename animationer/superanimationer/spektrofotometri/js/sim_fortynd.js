/* =====================================================================
   sim_fortynd.js - scenen paa fane 2 Standardopløsningerne

   Runde T29 (5. dec. 2026). Bogens eksempel "Koncentrationen i standard 1"
   i B5.3 gjort levende: Til venstre flasken med stamopløsningen (100 µM
   E129), maalepipetten, maalekolben og sproejteflasken med vand (nye
   ChatGPT-figurer, R27). Til hoejre arket med kendte stoerrelser og
   beregningen som i bogen, og til sidst tabellen over de fem standarder.

   Et klik paa pipetten suger stamopløsning op af flasken og toemmer den i
   maalekolben. Et klik paa sproejteflasken fylder kolben op til maerket,
   og farven bliver lysere, mens vandet kommer i.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;

    var BORD = 392;
    var FL = { cx: 92, h: 190 };                       /* flasken med stamopløsningen */
    var PIP = { cx: 238, top: 46, h: 210 };            /* pipettens hvileplads */
    var KO = { cx: 352 };                              /* maalekolben */
    var SP = { x: 440, h: 168 };                       /* sproejteflasken */
    var ARK = { x: 630, y: 8, b: 560 };
    var STAM = 100;                                    /* µM E129 */
    var A_PR_UM = 0.0260;                              /* farven foelger absorbansen ved 504 nm */
    var ETIKET_SP = [0.5386, 0.5296, 0.9554, 0.7914];
    var NIV = 0.8;                                     /* saa hoejt staar stamopløsningen i flasken */

    function Sim() {
        this.bordY = BORD;
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil(0, null, { id: "s1" });
    }
    var P = Sim.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, ARK.x, ARK.y, ARK.b); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o ? o.id : "s1";
        this.f = this.opg === "s3" ? { V1: 15.0, V2: 100.0, c2: 15.0 } : { V1: 5.00, V2: 100.0, c2: 5.00 };
        this.fase = 0;           /* 0: tom kolbe, 2: stamopløsningen er i kolben, 3: fyldt op til maerket */
        this.p = { cx: PIP.cx, top: PIP.top, v: 0 };
        this.kV = 0;             /* mL i kolben */
        this.kn = 0;             /* mL stamopløsning i kolben */
        this.sp = { dx: 0, dy: 0, straale: 0 };
        this.arkR = [];
        this.svar = {};          /* tallene, eleven har fundet */
        this.saetOp(this.opg, false);
    };

    /* Scenen ved begyndelsen af en opgave (faerdig: opgaven er loest) */
    P.saetOp = function (id, faerdig) {
        if (id === "s1") {
            this.arkR = ["kendte"];
            if (faerdig) { this.straks(); this.svar = { vefter: true, c2: true }; this.arkR = ["kendte", "beregn"]; }
        } else if (id === "s3") {
            this.arkR = ["kendte"];
            this.svar.vefter = true;
            if (faerdig) { this.straks(); this.svar = { vefter: true, c2: true, t5: true }; this.arkR = ["kendte", "tabel"]; }
        }
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); };

    /* ----- Geometrien --------------------------------------------------------------------- */
    P.kolbeH = function () { return 196; };
    P.kg = function () { return H.kolbeGeo(KO.cx, BORD, this.kolbeH()); };
    P.pg = function () { return H.pipetteGeo(this.p.cx, this.p.top, PIP.h, NK.klamp(Math.sqrt(this.f.V1 / 11), 1.1, 1.5)); };
    P.spGeo = function () {
        var M = H.MAAL.sproejteflaske, b = SP.h * M.b / M.h;
        return { x: SP.x, y: BORD - SP.h, b: b, h: SP.h, tx: SP.x + M.spids[0] * b, ty: BORD - SP.h + M.spids[1] * SP.h };
    };
    P.flGeo = function () {
        var M = H.MAAL.flaske, b = FL.h * M.b / M.h, y = BORD - FL.h * M.fod;
        var yb = y + M.bund * FL.h, yt = y + M.top * FL.h;
        return { x: FL.cx - b / 2, y: y, b: b, h: FL.h, yv: yb - (yb - yt) * NIV };
    };

    /* ----- Pipetteringen og opfyldningen ---------------------------------------------------- */
    P.pipetter = function () {
        var s = this, p = this.p, f = this.f, fl = this.flGeo(), kg = this.kg();
        var M = H.MAAL.pipette, spids = M.spids * PIP.h;
        var t1 = fl.yv + 34 - spids, t2 = kg.y + 20 - spids, fri = fl.y - 12 - spids;
        /* Op, hen over og lodret ned, saa spidsen gaar gennem halsen */
        function vej(x0, y0, x1, y1) {
            var y = Math.min(y0, y1, fri), a = (y0 - y) / (y0 - y + y1 - y + 150), b = 1 - (y1 - y) / (y0 - y + y1 - y + 150);
            return function (u) {
                p.cx = NK.lerp(x0, x1, NK.klamp((u - a) / (b - a), 0, 1));
                p.top = u < a ? NK.lerp(y0, y, u / a) : (u > b ? NK.lerp(y, y1, (u - b) / (1 - b)) : y);
            };
        }
        this.koe.paa(1.0, vej(PIP.cx, PIP.top, FL.cx, t1));
        this.koe.paa(0.9, function (u) { p.v = f.V1 * u; });
        this.koe.paa(1.2, vej(FL.cx, t1, KO.cx, t2));
        this.koe.paa(1.0, function (u) { p.v = f.V1 * (1 - u); s.kV = s.kn = f.V1 * u; });
        this.koe.paa(0.9, vej(KO.cx, t2, PIP.cx, PIP.top), function () { s.fase = 2; });
    };
    P.fyld = function () {
        var s = this, f = this.f, kg = this.kg(), g = this.spGeo(), sp = this.sp;
        var dx = kg.cx + 5 - g.tx, dy = kg.y - 12 - g.ty;
        this.koe.paa(0.8, function (u) { sp.dx = dx * u; sp.dy = dy * u - Math.sin(u * Math.PI) * 24; });
        this.koe.paa(1.7, function (u) { sp.straale = 1; s.kV = NK.lerp(f.V1, f.V2, u); }, function () { sp.straale = 0; });
        this.koe.paa(0.7, function (u) { sp.dx = dx * (1 - u); sp.dy = dy * (1 - u) - Math.sin(u * Math.PI) * 24; },
            function () { s.fase = 3; });
    };
    /* Begge dele i én omgang (opgave 2 og 3, hvor eleven kender fremgangsmaaden) */
    P.lav = function () {
        var s = this;
        if (this.fase < 2) this.pipetter();
        this.koe.paa(0.01, null, function () { s.fyld(); });
    };
    P.fyldIgen = function () { this.koe.tom(); this.kV = this.f.V1; this.sp = { dx: 0, dy: 0, straale: 0 }; this.fyld(); };
    P.straks = function () { this.fase = 3; this.kV = this.f.V2; this.kn = this.f.V1; this.p.v = 0; };
    P.igen = function (begge) {
        this.koe.tom();
        this.fase = 0; this.kV = 0; this.kn = 0;
        this.p = { cx: PIP.cx, top: PIP.top, v: 0 };
        this.sp = { dx: 0, dy: 0, straale: 0 };
        if (begge) this.lav(); else this.pipetter();
    };

    /* ----- Klik og steder ------------------------------------------------------------------ */
    P.klik = function (id) {
        if (id === "pipette") { if (this.opg === "s1") this.pipetter(); else this.lav(); }
        else if (id === "sproejte") this.fyld();
    };
    P.sted = function (id) {
        if (id === "pipette") { var g = this.pg(); return { x: g.cx - 30, y: g.y - 4, b: 60, h: g.h + 8, side: "hoejre" }; }
        if (id === "sproejte") { var s = this.spGeo(); return { x: s.x - 8, y: s.y - 6, b: s.b + 16, h: s.h + 10, side: "hoejre" }; }
        if (id === "kolbe") { var k = this.kg(); return { x: k.x - 6, y: k.y - 6, b: k.b + 12, h: k.h + 10 }; }
        if (this.ark) { var e = this.ark.find(id); if (e) return this.motor.domSted(e); }
        return null;
    };
    P.hvad = function (pt) {
        if (H.inden(pt, this.sted("pipette"))) return "pipette";
        if (H.inden(pt, this.sted("sproejte"))) return "sproejte";
        return null;
    };

    /* ----- Arket ---------------------------------------------------------------------------- */
    function mL(v) { return H.k(v, v >= 10 ? 1 : 2) + " mL"; }
    function uM(v) { return H.k(v, v >= 10 ? 1 : 2) + " µM"; }
    Sim.mL = mL; Sim.uM = uM;
    P.arkHTML = function () {
        var s = this, f = this.f, sv = this.svar, tal = H.tal, br = H.broek, rig = H.rig, h = "";
        var sp = "&nbsp; &nbsp;";
        this.arkR.forEach(function (r) {
            if (r === "kendte") {
                var l2 = "";
                if (s.fase >= 2 || s.p.v > 0.01) l2 += rig("V_før = ") + tal("V", mL(f.V1));
                if (s.fase >= 3) l2 += sp + rig("V_efter = ") + tal("V", mL(f.V2), !sv.vefter, "vefter");
                h += H.linje("Kendte størrelser", [rig("c_før = ") + tal("c", "100 µM")].concat(l2 ? [l2] : []));
            } else if (r === "beregn") {
                h += H.linje(s.opg === "s1" ? "Koncentrationen i standard 1" : "Koncentrationen i standard 3", [
                    rig("c_efter = ") + br(rig("c_før · V_før"), rig("V_efter")),
                    "= " + br(tal("c", "100 µM") + " · " + tal("V", mL(f.V1)), tal("V", mL(f.V2))) + " = " + tal("c", uM(f.c2), !sv.c2, "c2")]);
            } else if (r === "tabel") {
                var rk = "";
                [[1, 5.00], [2, 10.0], [3, 15.0], [4, 20.0], [5, 25.0]].forEach(function (x) {
                    var v = x[0] === 5 ? tal("V", "25,0 mL", !sv.t5, "t5") : tal("V", mL(x[1]));
                    rk += "<tr><td>Standard " + x[0] + "</td><td>" + v + "</td><td>" + tal("c", uM(x[1])) + "</td></tr>";
                });
                h += '<div class="om-linje"><span class="om-navn">De fem standarder i målekolber på 100,0 mL</span>' +
                    '<table class="sb53-tabel"><tr><th></th><th>' + rig("V_før") + "</th><th>" + rig("c_efter") + "</th></tr>" + rk + "</table></div>";
            }
        });
        return h;
    };

    /* ----- Tegningen ------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        var s = this, f = this.f;
        if (this.ark) this.ark.saet(this.arkHTML());
        var stamF = H.vaeske("e129", STAM * A_PR_UM);
        /* Pipetten i sit stativ. Nede i flasken eller kolben er den bag glasset */
        H.labstativ(ctx, 200, 60, BORD, 188, 290, 104, PIP.cx);
        var bag = Math.abs(this.p.cx - FL.cx) < 1 || Math.abs(this.p.cx - KO.cx) < 1;
        function pip() { H.pipette(ctx, s.pg(), s.p.v / f.V1, stamF, over === "pipette"); }
        if (bag) pip();
        /* Flasken med stamopløsningen */
        H.flaske(ctx, FL.cx, BORD, FL.h, stamF, ["E129", "100 µM"], NIV, false);
        if (Math.abs(this.p.cx - FL.cx) > 30) H.tekst(ctx, "Stamopløsning", FL.cx, BORD - FL.h - 13, 14, "#e9eef4", "center", "600");
        /* Maalekolben */
        var kg = this.kg(), c = this.kV > 0.001 ? STAM * this.kn / this.kV : 0;
        H.kolbe(ctx, kg, this.kV / f.V2, H.vaeske("e129", c * A_PR_UM), "", over === "kolbe");
        /* Navnet staar til venstre for halsen, saa sproejteflasken ikke daekker det, naar den fylder op */
        H.tekst(ctx, "Målekolbe", kg.cx - 22, kg.y + 18, 14, "#e9eef4", "right", "600");
        H.tekst(ctx, mL(f.V2), kg.cx - 22, kg.y + 36, 13.5, "#b9c2cd", "right", "500");
        /* Sproejteflasken med vand */
        var g = this.spGeo(), sp = this.sp, sx = g.x + sp.dx, sy = BORD + sp.dy;
        H.sproejte(ctx, sx, sy, g.h, sp.dy ? "loeftet" : over === "sproejte", 0);
        var e = ETIKET_SP;
        H.tekst(ctx, "Vand", sx + g.b * (e[0] + e[2]) / 2, sy - g.h + g.h * (e[1] + e[3]) / 2, 15, "#1d2433", "center", "700");
        if (sp.straale) {
            var tx = g.tx + sp.dx, ty = g.ty + sp.dy, yv = kg.y + H.kolbeNiveau(this.kV / f.V2) * kg.h;
            ctx.save();
            ctx.strokeStyle = "rgba(190, 220, 245, 0.85)";
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(tx, ty + 1); ctx.quadraticCurveTo(tx - 2, ty + 12, kg.cx + 1, Math.min(yv, ty + 60)); ctx.lineTo(kg.cx + 1, yv); ctx.stroke();
            ctx.restore();
        }
        /* Pipetten foran */
        if (!bag) pip();
        if (!this.koe.gang() && this.p.cx === PIP.cx) H.tekst(ctx, "Pipette", PIP.cx, PIP.top - 14 > 8 ? PIP.top - 14 : 12, 14, "#e9eef4", "center", "600");
        void s;
    };

    NK.SimFortynd = Sim;
}());
