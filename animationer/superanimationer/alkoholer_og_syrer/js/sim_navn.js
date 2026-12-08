/* =====================================================================
   sim_navn.js - fane 2 Navnene: byggepladen og arket med navnene

   Runde T33 (8. dec. 2026). Til venstre byggepladen (js/byg.js) med
   molekylet, navnet under det og grupperne paa hylden. Til hoejre et ark
   med alkanernes navne og endelserne, som bogen danner navnene af
   ("Navnet på en alkohol dannes af navnet på alkanen med samme antal
   carbonatomer og endelsen -ol"). Under kaeden staar carbonatomernes
   numre, naar der spoerges om tallet i navnet (propan-2-ol, bogens
   eksempel). Numrene taelles fra den ende, OH-gruppen sidder naermest
   (som hovedkaeden i C 4.2).

   OH-gruppen kan traekkes hen paa et carbonatom inde i kaeden. COOH og H
   sidder altid for enden. Niels 8. dec. 2026: "det ville være mere logisk
   at trække OH-gruppen der allerede sidder på atomet, så man flytter
   gruppen". Naar vis.flytOH er sat, gribes OH-gruppen paa molekylet
   ("gruppe-OH"); mens den holdes, staar dens plads svag og stiplet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F, D = NK.Data;
    var PLADE = { x: 16, y: 6, b: 724, h: 360 };
    var ARK = { x: 756, y: 6, b: 424, h: 360 };

    function SimNavn() {
        this.bordY = 372;
        this.tid = 0;
        this.plade = new NK.Byg(PLADE, { numre: true, grupper: ["H", "OH", "COOH"], maksSkala: 44 });
        this.nulstil(0, null, { start: ["OH", 2] });
    }
    var P = SimNavn.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.fri = false;
        this.greb = null;
        this.tilbage = null;
        var st = this.o.start || ["OH", 2];
        this.vis = { kontrol: false, brikker: [], navn: 2, numre: false, stil: false, flytOH: false };
        this.om = null;
        this.arkVis = false;            /* arket med navnene kommer frem, naar det bruges (R13) */
        this.skjulVedSkift = false;     /* navnet bliver til "?", naar molekylet aendres */
        this.stof = null;
        this.saet(D.stof(st[0], st[1], st[2]), false);
    };
    P.friStart = function () {
        this.nulstil(0, null, { start: ["OH", 3] });
        this.fri = true;
        this.arkVis = true;
        this.vis = { kontrol: true, brikker: ["H", "OH", "COOH"], navn: 2, numre: true, stil: true, flytOH: true };
    };

    P.stofNu = function () { return this.stof; };
    P.saet = function (s, film) {
        if (film && this.skjulVedSkift && this.stof && s.id !== this.stof.id) this.vis.navn = 1;
        this.stof = s;
        this.plade.saet(s, film);
    };
    P.iGang = function () { return this.plade.iGang() || !!this.tilbage; };
    P.opdater = function (dt) {
        this.tid += dt;
        this.plade.opdater(dt);
        if (this.tilbage) { this.tilbage.t += dt / 0.35; if (this.tilbage.t >= 1) this.tilbage = null; }
    };

    /* ----- Handlingerne ------------------------------------------------------------------ */
    P.laengde = function (d) {
        var s = this.stof, n = s.n + d;
        if (s.g === "glycerol") return;
        if (n < 0) { this.besked(D.kortest); return; }
        if (n > D.maksN(s.g)) { this.besked(D.laengst); return; }
        var i = s.i !== undefined && s.i < n - 1 ? s.i : undefined;
        this.saet(D.stof(s.g, n, i), true);
        if (!this.stof.organisk && this.fri) this.besked(D.PAASKE[this.stof.id]);
    };
    P.gruppe = function (g, i) {
        var s = this.stof, n = s.g === "glycerol" ? 3 : s.n;
        if (g === "COOH" && n > D.maksN("COOH")) n = D.maksN("COOH");
        var ny = D.stof(g, n, g === "OH" ? i : undefined);
        if (ny.id === s.id && ny.g === s.g) return;
        this.saet(ny, true);
    };
    function ohI(s) { return s.i !== undefined ? s.i : s.n - 1; }
    P.besked = function (t) {
        if (!t || !this.motor) return;
        this.motor.sig(NK.Opgavemotor.rig(t), "peger");
    };

    /* ----- Musen ------------------------------------------------------------------------- */
    P.hvad = function (pt) { this.plade.vis = this.vis; return this.plade.hvad(pt); };
    P.traekkes = function (id) { return /^(brik|gruppe)-/.test(id || ""); };
    P.grib = function (id, pt) {
        if (id === "gruppe-OH") { this.greb = { g: "OH", x: pt.x, y: pt.y, fra: true }; return; }
        this.greb = { g: id.slice(5), x: pt.x, y: pt.y };
    };
    /* Midten af OH-gruppen paa molekylet (dit, den glider tilbage) */
    P.gruppeMidte = function () {
        var q = this.plade.gruppeR();
        return q ? { x: q.x + q.b / 2, y: q.y + q.h / 2 } : { x: this.plade.r.formel.x + this.plade.r.formel.b / 2, y: this.plade.r.formel.y + this.plade.r.formel.h / 2 };
    };
    P.flyt = function (id, pt) { if (this.greb) { this.greb.x = pt.x; this.greb.y = pt.y; } };
    P.slip = function (id, pt) {
        var g = this.greb;
        this.greb = null;
        if (!g) return;
        if (g.fra) { this.slipGruppe(pt); return; }
        var b = this.plade.r.brik[g.g], ved = Math.hypot(pt.x - (b.x + b.b / 2), pt.y - (b.y + b.h / 2)) < 30;
        if (ved) { this.gruppe(g.g); return; }         /* et klik paa brikken: gruppen for enden */
        if (!this.plade.slipOmraade(pt)) {
            this.tilbage = { g: g.g, x: pt.x, y: pt.y, t: 0 };
            this.besked("Slip gruppen på molekylet.");
            return;
        }
        if (g.g === "OH") {
            var c = this.plade.carbonVed(pt), n = this.stof.g === "glycerol" ? 3 : this.stof.n, foer = this.stof;
            this.gruppe("OH", c >= 0 && n >= 3 ? c : undefined);
            this.sammeStof(foer, c);
            return;
        }
        this.gruppe(g.g);
    };
    /* Samme stof med OH-gruppen i den anden ende: formlen staar stille, saa det siges */
    P.sammeStof = function (foer, c) {
        var n = foer.n;
        if (foer.g === "OH" && c >= 0 && n >= 3 && D.stof("OH", n, c).id === foer.id && ohI(foer) !== c)
            this.besked("Det er stadig " + foer.navn + ". Tallet tælles fra den ende, OH-gruppen sidder nærmest.");
    };
    /* OH-gruppen fra molekylet slippes: ved et carbonatom flytter den derhen, ellers glider den tilbage */
    P.slipGruppe = function (pt) {
        var c = this.plade.slipOmraade(pt) ? this.plade.carbonVed(pt) : -1, foer = this.stof;
        if (c >= 0 && foer.g === "OH" && foer.n >= 3) {
            if (c !== ohI(foer)) this.gruppe("OH", c);
            this.sammeStof(foer, c);
            return;
        }
        this.tilbage = { g: "OH", x: pt.x, y: pt.y, t: 0, fra: true };
        if (foer.n < 3) this.besked("OH-gruppen kan først flyttes, når kæden har 3 carbonatomer.");
        else this.besked("Slip OH-gruppen ved et carbonatom i kæden.");
    };
    P.klik = function (id) {
        if (id === "plus") this.laengde(1);
        if (id === "minus") this.laengde(-1);
        if (id === "stil-alle" || id === "stil-zigzag") this.plade.stil = id.slice(5);
        if (/^brik-/.test(id || "")) this.gruppe(id.slice(5));
    };

    P.sted = function (id) {
        var r = this.plade.r;
        if (id === "plus" || id === "minus") return { x: r[id].x, y: r[id].y, b: r[id].b, h: r[id].h, side: id === "plus" ? "hoejre" : "venstre" };
        if (/^brik-/.test(id || "")) { var q = r.brik[id.slice(5)]; return { x: q.x, y: q.y, b: q.b, h: q.h, side: "over" }; }
        if (id === "gruppe-OH") { var gq = this.plade.gruppeR(); return gq ? { x: gq.x, y: gq.y, b: gq.b, h: gq.h, side: "over" } : null; }
        if (id === "navn") return this.plade.navnR();
        if (id === "formel") return this.plade.formelRamme();
        if (id === "ark") return ARK;
        return null;
    };

    /* ----- Tegningen ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var loeftet = (this.greb && this.greb.fra) || (this.tilbage && this.tilbage.fra);
        this.plade.tegn(ctx, { vis: this.vis, over: over, greb: this.greb, om: this.om, loeftet: !!loeftet });
        /* Mens OH-gruppen holdes, har carbonatomerne en stiplet ring */
        if (this.greb && this.greb.g === "OH" && this.plade.ud && this.plade.ud.kaedePx) {
            var s = this.plade.ud.p.s, mig = this;
            this.plade.ud.kaedePx.forEach(function (q, i) {
                var naer = mig.plade.carbonVed({ x: mig.greb.x, y: mig.greb.y }) === i;
                ctx.save();
                ctx.setLineDash([5, 4]);
                ctx.lineWidth = naer ? 3 : 1.6;
                ctx.strokeStyle = naer ? "#d39d12" : "rgba(180, 140, 30, 0.6)";
                ctx.beginPath();
                ctx.arc(q.x, q.y, s * 0.5, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            });
        }
        if (this.arkVis) this.tegnArk(ctx);
        if (this.greb && this.greb.fra) this.tegnOH(ctx, this.greb.x, this.greb.y);
        else if (this.greb) this.plade.tegnGreb(ctx, this.greb.g, this.greb.x, this.greb.y);
        if (this.tilbage) {
            var u = NK.blod(this.tilbage.t);
            if (this.tilbage.fra) {
                var m = this.gruppeMidte();
                this.tegnOH(ctx, this.tilbage.x + (m.x - this.tilbage.x) * u, this.tilbage.y + (m.y - this.tilbage.y) * u);
            } else {
                var b = this.plade.r.brik[this.tilbage.g];
                this.plade.tegnGreb(ctx, this.tilbage.g, this.tilbage.x + (b.x + b.b / 2 - this.tilbage.x) * u, this.tilbage.y + (b.y + b.h / 2 - this.tilbage.y) * u);
            }
        }
    };

    /* OH-gruppen, der er loeftet af molekylet: som i formlen, med groen ramme */
    P.tegnOH = function (ctx, x, y) {
        var ud = this.plade.ud, s = ud && ud.p ? ud.p.s : 40;
        var px = Math.max(16, Math.min(30, s * 0.5)), b = px * 2.9, h = px * 1.5;
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.18)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        H.rundt(ctx, x - b / 2, y - h / 2, b, h, 8);
        ctx.fillStyle = "#e3f1ec";
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.lineWidth = 2;
        ctx.strokeStyle = F.GROEN;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "O−H", x, y + 1, px, F.GROEN, "center", "700");
    };

    /* Arket med alkanernes navne (C 4.1) og endelserne (tabellen i 4.5) */
    P.tegnArk = function (ctx) {
        var R = ARK, x = R.x + 24, y = R.y + 36, s = this.stof, fri = this.fri;
        H.papir(ctx, R.x, R.y, R.b, R.h);
        H.tekst(ctx, "Alkanernes navne", x, y, 20, F.TEKST, "left", "600");
        for (var c = 1; c <= 8; c++) {
            var kol = c <= 4 ? 0 : 1, rk = (c - 1) % 4;
            var rx = x + kol * 196, ry = y + 38 + rk * 31;
            var nu = fri && s.C === c;
            if (nu) {
                ctx.save();
                ctx.fillStyle = "rgba(242, 197, 61, 0.28)";
                H.rundt(ctx, rx - 8, ry - 14, 176, 28, 6);
                ctx.fill();
                ctx.restore();
            }
            H.tekst(ctx, String(c), rx + 10, ry, 18, F.MAT, "center", "500");
            H.tekst(ctx, D.STAMME[c] + "an", rx + 34, ry, 19, F.TEKST, "left", nu ? "600" : "500");
        }
        var y2 = y + 38 + 4 * 31 + 14;
        ctx.save();
        ctx.strokeStyle = "#e2dccb";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(R.x + 18, y2 - 8); ctx.lineTo(R.x + R.b - 18, y2 - 8); ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "Endelserne", x, y2 + 22, 20, F.TEKST, "left", "600");
        [["alkan", "ingen gruppe", "-an"], ["alkohol", "OH", "-ol"], ["carboxylsyre", "COOH", "-syre"]].forEach(function (r, i) {
            var ry = y2 + 58 + i * 31, nu = fri && s.klasse === r[0];
            H.tekst(ctx, r[0], x, ry, 18, F.TEKST, "left", nu ? "600" : "500");
            H.tekst(ctx, r[1], x + 168, ry, 18, i ? F.GROEN : F.GRAA, "left", i ? "600" : "400");
            H.tekst(ctx, r[2], R.x + R.b - 24, ry, 19, F.TEKST, "right", "600");
        });
    };

    NK.SimNavn = SimNavn;
}());
