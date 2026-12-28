/* =====================================================================
   sim_ordre.js - fane 1: Ordren (gen 3, 19. dec. 2026)

   Gen 2's idé paa opgavemotoren: En kunde siger kun navnet paa esteren.
   Eleven finder alkoholen og carboxylsyren ud fra navnets to dele, haelder
   dem i rundkolben, tilsaetter svovlsyre og taender for varmekappen.
   Gen 2's tavle (js/morf.js) viser reaktionen med strukturformler, nu paa
   lyst papir og i bogens farver: syren groen og alkoholen orange.

   Til venstre staar flaskerne og reaktoren (js/lab.js). Til hoejre er
   arket med ordren: kunden, esterens navn i to farver og under hver del
   det stof, den kommer fra ("?", til eleven har svaret). Nederst paa arket
   er tavlen. Efter sidste svar faar ordren stemplet "Leveret", og kassen
   vokser (gen 2's penge).

   I Pærebolsjer (27. dec. 2026) er reaktoren skiftet ud med to baegerglas
   med vand (js/vand.js), og arket viser esterens zigzagformel, saa eleven
   kan sammenligne oploeseligheden med propan-1-ol.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, F = H.FARVE, K = NK.Kemi;
    var ARK = { x: 474, y: 6, b: 718, h: 386 };
    var TAV = { x: 480, y: 134, b: 706, h: 254 };
    var KX = 352;
    var POS = [38, 124, 208];
    /* Oploeseligheden i vand ved 20 grader, g pr. 100 mL (afrundede tabelvaerdier) */
    var OPL = [{ navn: "pentyl(ethanoat)", c: 7, g: "0,2 g" }, { navn: "propyl(ethanoat)", c: 5, g: "2 g" }, { navn: "methyl(ethanoat)", c: 3, g: "24 g" }];

    function Sim() {
        this.tav = new NK.Tavlen(document.createElement("canvas"));
        this.kasse = 0;
        this.nulstil(0);
    }
    var P = Sim.prototype;
    P.bordY = NK.Lab.BORD;

    P.nulstil = function (nr) {
        this.nr = nr;
        var o = this.o = D.ORDRE[nr];
        var alk = K.stof(o.alk), syre = K.stof(o.syre);
        this.alk = alk; this.syre = syre;
        this.lab = new NK.Lab({ kx: KX, flasker: [
            { id: "alk", navn: alk.navn, etiket: alk.formel, x: POS[0] },
            { id: "syre", navn: syre.navn, etiket: syre.formel, x: POS[1] },
            { id: "svovl", navn: "svovlsyre", etiket: "H₂SO₄", x: POS[2] }
        ] });
        this.svar = { alk: false, syre: false };
        this.spm = null;            /* "alk" eller "syre": den del, kortet spoerger om ("?" med gul ramme) */
        this.tavle = "tom";
        this.tav.vis({ type: "tom" });
        this.ark = null;            /* Pærebolsjer: "ester", "to", "grupper", "tre" eller "tal" */
        this.leveret = false;
        this.stempel = 0;
        this.kasse = this.kasseFoer();
        this.steder = {};
    };
    /* Kassen: det, kunderne i de opgaver, der er loest foer denne, har betalt */
    P.kasseFoer = function () {
        var sum = 0, m = this.motor;
        for (var i = 0; i < this.nr; i++) if (!m || m.status[D.ORDRE[i].id]) sum += D.ORDRE[i].pris;
        return sum;
    };

    /* Alt fremme: opgaven er loest foer */
    P.faerdig = function (nr) {
        this.nulstil(nr);
        if (nr === 2) {
            this.vandforsoeg();
            this.lab.faerdig();
            this.ark = "tal";
            this.lever(true);
            return;
        }
        this.svar.alk = this.svar.syre = true;
        ["alk", "syre", "svovl"].forEach(function (id) { this.lab.vis(id, true); }, this);
        this.lab.saet({ niv: 0.6, koger: 1, brugt: ["alk", "syre", "svovl"] });
        this.reaktion(true);
        this.lever(true);
    };

    /* De to glas med vand i stedet for reaktoren */
    P.vandforsoeg = function () {
        if (this.ark) return;
        this.lab = new NK.Vandglas([
            { id: "alkohol", navn: "propan-1-ol", etiket: "C₃H₇OH", x: 46, glas: 150 },
            { id: "ester", navn: "propyl(ethanoat)", etiket: "ester", x: 272, glas: 384, lag: true }
        ]);
        this.svar.alk = this.svar.syre = true;
        this.ark = "ester";
    };

    /* ----- Det, scenen goer ------------------------------------------------------------- */
    P.vis = function (id) { this.lab.vis(id); };
    P.naeste = function (liste) {
        for (var i = 0; i < liste.length; i++) if (!this.lab.fl[liste[i]].brugt) return "fl:" + liste[i];
        return null;
    };
    P.haeldt = function (liste) {
        var lab = this.lab;
        return liste.every(function (id) { return lab.fl[id].brugt; });
    };
    /* Et klik paa en flaske: den haelder sig i kolben. Naar alkoholen og syren er i,
       viser tavlen dem. Er svovlsyren med i samme handling, taendes varmen bagefter */
    P.klik = function (id) {
        var m = /^fl:(.+)$/.exec(id || ""), mig = this;
        if (m) {
            var navn = m[1];
            this.lab.haeld(navn, function () {
                if (!mig.ark && mig.haeldt(["alk", "syre"]) && mig.tavle === "tom") { mig.tavle = "foer"; mig.tav.vis({ type: "foer", a: mig.alk, b: mig.syre }); }
            }, navn === "svovl" ? 0.04 : 0.28);
            return;
        }
        if (id === "kappe") this.varm();
    };
    P.varm = function () {
        var mig = this;
        if (this.lab.paa) return;
        this.lab.taend(function () { mig.reaktion(); });
    };
    P.reaktion = function (nu) {
        var u = K.reaktion(this.o.syre, this.o.alk, { hplus: true, varme: true });
        this.udfald = u;
        this.tavle = "udfald";
        this.tav.vis({ type: "udfald", udfald: u });
        if (nu) this.tav.spring();
    };
    P.reageret = function () { return this.tavle === "udfald" && this.tav.faerdig(); };
    P.lever = function (nu) {
        this.leveret = true;
        this.kasse = this.kasseFoer() + this.o.pris;
        this.stempel = nu ? 1 : 0.001;
    };
    P.seIgen = function () {
        this.tav.vis({ type: "udfald", udfald: this.udfald });
    };

    P.iGang = function () { return this.lab.iGang() || (this.tavle !== "tom" && !this.tav.faerdig()); };
    P.opdater = function (dt) {
        this.lab.opdater(dt);
        this.tav.opdater(dt);
        if (this.stempel > 0 && this.stempel < 1) this.stempel = Math.min(1, this.stempel + dt * 2.5);
    };

    /* ----- Musen ------------------------------------------------------------------------- */
    P.sted = function (id) {
        var s = this.lab.sted(id);
        if (s) return s;
        if (this.steder && this.steder[id]) return this.steder[id];
        return null;
    };
    P.hvad = function (pt) {
        var t = H.trin(this), el = t && t.type === "handling" ? (typeof t.el === "function" ? t.el(this) : t.el) : null;
        if (!el) return null;
        var s = this.sted(el);
        return s && H.inden(pt, s, 4) ? el : null;
    };

    /* ----- Tegning ------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        this.steder = {};
        this.lab.tegn(ctx, over);
        this.tegnArk(ctx);
    };

    P.tegnArk = function (ctx) {
        var o = this.o, x0 = ARK.x, cx = ARK.x + ARK.b / 2;
        H.papir(ctx, ARK.x, ARK.y, ARK.b, ARK.h);
        /* Kunden og prisen */
        H.tekst(ctx, "Ordre fra " + o.kunde, x0 + 22, ARK.y + 24, 16, F.MAT, "left", "600");
        H.tekst(ctx, o.pris + " kr.", ARK.x + ARK.b - 22, ARK.y + 24, 18, F.TEKST, "right", "700");
        /* Esterens navn i to farver */
        var dele = o.maal.split("("), alkDel = dele[0], syreDel = dele[1].replace(")", "");
        var px = 28, yN = ARK.y + 50;
        var wa = H.bredde(ctx, alkDel, px, "700"), wo = H.bredde(ctx, "(" + syreDel + ")", px, "700");
        var xa = cx - (wa + wo) / 2;
        H.esterNavn(ctx, alkDel, syreDel, cx, yN, px);
        H.tekst(ctx, o.brug, cx, yN + 25, 14, F.MAT, "center", "500");
        if (this.ark) { this.tegnVandark(ctx); this.tegnStempel(ctx); return; }
        /* Under hver del: det stof, den kommer fra */
        var mA = xa + wa / 2, mS = xa + wa + wo / 2;
        var yB = ARK.y + 104;
        mA = Math.min(mA, cx - 110); mS = Math.max(mS, cx + 110);
        this.tegnDel(ctx, "alk", mA, yB, "alkohol", this.alk.navn, H.ALK);
        this.tegnDel(ctx, "syre", mS, yB, "carboxylsyre", this.syre.navn, H.SYRE);
        /* Esteren i to farver, til tavlen skal bruges */
        if (this.tavle === "tom") H.farvet(ctx, H.mol(o.maal), cx, ARK.y + 256, 58, function (id) { return H.delAf(o.maal, id); }, { skrift: 25, linje: 3.4 });
        /* Tavlen */
        if (this.tavle !== "tom") {
            ctx.save();
            ctx.beginPath();
            ctx.rect(TAV.x, TAV.y, TAV.b, TAV.h);
            ctx.clip();
            ctx.translate(TAV.x, TAV.y);
            this.tav.L = { ctx: ctx, b: TAV.b, h: TAV.h, tilpas: function () { return false; } };
            this.tav.tegn();
            ctx.restore();
        }
        this.tegnStempel(ctx);
    };

    /* Stemplet "Leveret" og kassen */
    P.tegnStempel = function (ctx) {
        if (this.stempel > 0) {
            var a = this.stempel, sk = 1.6 - 0.6 * NK.blod(a);
            ctx.save();
            ctx.globalAlpha *= a;
            ctx.translate(ARK.x + ARK.b - 104, ARK.y + 92);
            ctx.rotate(-0.16);
            ctx.scale(sk, sk);
            ctx.strokeStyle = "#2b7d51";
            ctx.lineWidth = 3;
            H.rundt(ctx, -66, -20, 132, 40, 6);
            ctx.stroke();
            H.tekst(ctx, "Leveret", 0, 1, 22, "#2b7d51", "center", "700");
            ctx.restore();
            H.tekst(ctx, "Kassen " + this.kasse + " kr.", ARK.x + ARK.b - 22, ARK.y + 48, 14, "#2b7d51", "right", "700", a);
        }
    };

    /* Pærebolsjer: esterens zigzagformel, de to stoffer side om side eller de tre estere */
    P.tegnVandark = function (ctx) {
        var x0 = ARK.x, cx = ARK.x + ARK.b / 2, a = this.ark, mig = this;
        function hvem(id) { return H.delAf(mig.o.maal, id); }
        if (a === "ester") {
            H.farvet(ctx, H.mol("propyl(ethanoat)"), cx, ARK.y + 230, 74, hvem, { skrift: 30, linje: 4 });
            return;
        }
        if (a === "to" || a === "grupper") {
            [{ navn: "propan-1-ol", x: x0 + 170, c: "3 carbonatomer" }, { navn: "propyl(ethanoat)", x: x0 + 520, c: "5 carbonatomer" }].forEach(function (d) {
                H.tekst(ctx, H.stort(d.navn), d.x, ARK.y + 128, 19, F.TEKST, "center", "700");
                H.tekst(ctx, d.c, d.x, ARK.y + 154, 15, F.MAT, "center", "500");
                H.zigzag(ctx, d.navn, d.x, ARK.y + 236, 48, { skrift: 23, linje: 3, fremhaev: a === "grupper" ? H.polaer(d.navn) : null });
                if (a === "grupper") H.tekst(ctx, "polær gruppe", d.x, ARK.y + 316, 15, F.TEAL, "center", "700");
            });
            return;
        }
        /* De tre estere under hinanden. Tallene kommer foerst efter svaret */
        if (a === "tal") {
            H.tekst(ctx, "Opløselighed i 100 mL vand", x0 + 688, ARK.y + 126, 14, F.MAT, "right", "600");
        }
        OPL.forEach(function (e, i) {
            var y = ARK.y + 168 + i * 78;
            if (i) { ctx.fillStyle = "#e4dfd2"; ctx.fillRect(x0 + 24, y - 40, ARK.b - 48, 1.5); }
            H.tekst(ctx, H.stort(e.navn), x0 + 30, y, 18, F.TEKST, "left", "700");
            H.zigzag(ctx, e.navn, x0 + 370, y, 31, { skrift: 16, linje: 2.4 });
            if (a === "tal") H.tekst(ctx, e.g, x0 + 688, y, 22, e.g === "24 g" ? "#2b7d51" : F.TEKST, "right", "700");
        });
    };

    /* "alkohol" og stoffet eller "?" under en del af navnet. Linjen viser, hvilken del */
    P.tegnDel = function (ctx, id, x, y, slags, navn, farve) {
        H.tekst(ctx, slags, x, y - 14, 14, F.MAT, "center", "500");
        if (this.svar[id]) {
            var w = H.bredde(ctx, navn, 20, "700");
            H.tekst(ctx, navn, x, y + 12, 20, farve, "center", "700");
            this.steder[id] = { x: x - w / 2 - 6, y: y - 4, b: w + 12, h: 32 };
        } else if (this.spm === id || this.spm === "begge") {
            this.steder[id] = H.spm(ctx, x, y + 12, 20, 130);
        } else {
            ctx.save();
            ctx.setLineDash([6, 5]);
            ctx.strokeStyle = "#c9c2b0";
            ctx.lineWidth = 2;
            H.rundt(ctx, x - 65, y - 3, 130, 30, 6);
            ctx.stroke();
            ctx.restore();
        }
    };

    NK.SimOrdre = Sim;
}());
