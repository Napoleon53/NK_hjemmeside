/* =====================================================================
   sim_bonus.js - bonusopgaven sidst paa fane 3 (27. dec. 2026)

   Niels: "lav det til en bonusopgave i slutningen af fane 3 (?), hvor man
   lige bliver testet i alt det man har lært inklusiv disse opgaver". Den
   afloeste highscoren Hvilken binding?. Ét ark paa bordet, og hvert
   spoergsmaal har sin egen figur:
     beta, alfa, gren   et kaedestykke uden numre med en gul ring om én binding
     tre                cellulose, amylose og glykogen side om side
     fem                en kort kaede med fem glucoseenheder
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, E = NK.Enhed, H = NK.Hj, F = H.FARVE;
    var ARK = { x: 14, y: 6, b: 1172, h: 358 };
    var CX = ARK.x + ARK.b / 2;
    var KOL = [CX - 400, CX - 12, CX + 390];
    var BINDING = { beta: "β-1,4-glykosidbinding", alfa: "α-1,4-glykosidbinding", gren: "α-1,6-glykosidbinding" };
    var NAVNE = ["cellulose", "amylose", "glykogen"];

    function Bonus() {
        this.fig = "beta";
        this.svar = false;           /* svaret staar paa arket */
        this.navne = [];             /* navnene under A, B og C */
        this.kasse = {};
        this.mol = null;
    }
    var P = Bonus.prototype;

    P.vis = function (fig) { this.fig = fig; this.svar = false; };
    P.faerdig = function () { this.fig = "fem"; this.svar = true; this.navne = NAVNE.slice(); };
    P.navn = function (i) { this.navne[i] = NAVNE[i]; };
    P.sted = function (id) { return this.kasse[id] || null; };

    function ring(ctx, o, s) { H.ring(ctx, o.x, o.y, s * 0.55, "#d69e0c", "rgba(242, 197, 61, 0.25)", 3.5); }

    /* En kaede af β-glucose med tre enheder; den foerste binding har en gul ring */
    function kaede(ctx, form, cx, cy, s) {
        var n = 3, V = [], vend = function (i) { return form === "beta" && i % 2 === 1 ? 1 : 0; }, r1 = E.retning1(form), oo = null, i;
        for (i = 0; i < n; i++) V.push(E.enhed(ctx, { X: cx + (i - 1) * D.AFSTAND * s, Y: cy, s: s, vend: vend(i), form: form, sub: { 1: null, 4: null }, tekst: 1 }).v);
        for (i = 1; i < n; i++) {
            var a = V[i - 1][1], b = V[i][4], dir = r1 * (vend(i - 1) ? -1 : 1);
            var o = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + dir * 0.42 * s };
            E.bro(ctx, a, b, o, s, {});
            if (i === 1) oo = o;
        }
        E.stump(ctx, V[0][4], -1, 1, s);
        E.stump(ctx, V[n - 1][1], 1, r1 * (vend(n - 1) ? -1 : 1), s);
        ring(ctx, oo, s);
    }

    /* Et stykke amylopectin; ringen sidder om forgreningen eller om en binding i kaeden */
    function gren(ctx, omGren, cx, cy, s) {
        var AF = D.AFSTAND, pos = { A: [-AF, 0], B: [0, 0], C: [AF, 0], D: [-2.2, -2.75] }, r = {}, oo = null;
        Object.keys(pos).forEach(function (id) {
            var sub = { 1: null, 4: null };
            if (id === "B") sub[6] = "CH₂";
            r[id] = E.enhed(ctx, { X: cx + pos[id][0] * s, Y: cy + pos[id][1] * s, s: s, form: "alfa", sub: sub, tekst: 1 });
        });
        [["A", "B"], ["B", "C"]].forEach(function (p, k) {
            var a = r[p[0]].v[1], b = r[p[1]].v[4], o = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 0.42 * s };
            E.bro(ctx, a, b, o, s, {});
            if (k === 1) oo = o;
        });
        E.stump(ctx, r.A.v[4], -1, 1, s);
        E.stump(ctx, r.C.v[1], 1, 1, s);
        E.stump(ctx, r.D.v[4], -1, 1, s);
        var k6 = r.B.lab[6], o6 = { x: k6.cx, y: k6.cy - 0.8 * s };
        E.bro(ctx, r.D.v[1], { x: k6.cx, y: k6.y - 2 }, o6, s, {});
        ring(ctx, omGren ? o6 : oo, s);
    }

    /* Molekylerne A, B og C: amylose og glykogen er kaploebets molekyler fra fane 2 */
    P.tegnTre = function (ctx) {
        var y = ARK.y + 180, mig = this;
        E.fibre(ctx, KOL[0], y, 16, 8, 16 * 2.35, 58, 0);
        if (!this.mol) { this.mol = new NK.SimGren(); this.mol.nulstil(1); }
        var g = this.mol.gitter;
        [[0, 1, 32], [2, 2, 29]].forEach(function (p) {
            g.L = p[2]; g.h = 0.36 * p[2];
            g.mx0 = KOL[p[1]] - 100; g.mx1 = KOL[p[1]] + 100;
            mig.mol.raekker[p[0]].y = y;
            mig.mol.tegnMolekyle(ctx, p[0]);
        });
        [0, 1, 2].forEach(function (i) {
            H.tekst(ctx, "ABC".charAt(i), KOL[i], ARK.y + 34, 24, F.TEKST, "center", "700");
            if (mig.navne[i]) H.tekst(ctx, mig.navne[i], KOL[i], ARK.y + ARK.h - 32, 20, E.GROEN, "center", "700");
        });
    };

    P.tegn = function (ctx) {
        var bund = ARK.y + ARK.h - 34, cy = ARK.y + ARK.h / 2;
        this.kasse = {};
        H.papir(ctx, ARK.x, ARK.y, ARK.b, ARK.h);
        if (this.fig === "tre") { this.tegnTre(ctx); return; }
        if (this.fig === "fem") {
            var h = 38, dx = 3.1 * h, i, x = function (j) { return CX + (j - 2) * dx; };
            for (i = 1; i < 5; i++) E.binding(ctx, { x: x(i - 1), y: cy - 20 }, { x: x(i), y: cy - 20 }, h);
            for (i = 0; i < 5; i++) E.hex(ctx, x(i), cy - 20, h);
            H.tekst(ctx, "vand til hydrolysen:", CX - 8, bund - 20, 19, F.TEKST, "right", "600");
            if (this.svar) H.tekst(ctx, "4 H₂O", CX + 8, bund - 20, 21, E.GROEN, "left", "700");
            else this.kasse.svar = H.spm(ctx, CX + 50, bund - 20, 20, 80);
            return;
        }
        if (this.fig === "beta") kaede(ctx, "beta", CX, cy - 22, 64);
        else gren(ctx, this.fig === "gren", CX + 10, cy + 42, 50);
        if (this.svar) H.tekst(ctx, BINDING[this.fig], CX, bund, 21, E.GROEN, "center", "700");
        else this.kasse.svar = H.spm(ctx, CX, bund, 20, 240);
    };

    NK.Bonus = Bonus;
}());
