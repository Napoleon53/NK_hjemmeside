/* =====================================================================
   sim_grupper.js - fane 1 Grupperne: bogens figurer i 4.5 gjort levende

   Runde T33 (8. dec. 2026). Arket viser Kemibogens figur
   funktionelle-grupper (ethan, ethanol og ethansyre med den funktionelle
   gruppe i en groen ramme) og bagefter alkoholer-syrer (zigzagformler).
     * Opgave 1: eleven traekker OH-gruppen hen paa ethan, og en kopi
       glider ud til hoejre og bliver til ethanol (Niels 8. dec.: to ethan
       ved siden af hinanden var forvirrende, saa der er kun én ethan, og
       det er den, gruppen slippes paa).
     * Opgave 2: eleven traekker =O hen paa ethanol, og en kopi glider ud
       og bliver til ethansyre (bogen: "Carbonatomet i gruppen er bundet til
       et oxygenatom med en dobbeltbinding og til en OH-gruppe").
     * Opgave 3: de tre stoffer tegnes som zigzagformler, og butansyre
       kommer til som fjerde stof (bogens anden figur).
   Navn og stofklasse under et stof staar som "?", til eleven har svaret,
   og svaret flyver ned paa pladsen (R13). Hylden med brikken staar paa
   den fjerde plads, til den bruges til butansyre.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F, Fo = NK.Formel, D = NK.Data;
    var PAPIR = { x: 24, y: 6, b: 1152, h: 360 };
    var CX = [172, 452, 732, 1012];
    var FR = { y: 50, b: 250, h: 140 };           /* formlens felt */
    var NAVN_Y = 214, KLASSE_Y = 246, KENDT_Y = 274;
    var HYLDE = { x: 900, y: 70, b: 240, h: 230 };
    var BRIK = { x: 920, y: 146, b: 200, h: 84 };
    var STIL = { x: 942, y: 14, b: 210, h: 32 };
    var SKALA = 40;

    function stof(g, n) { return D.stof(g, n); }
    var ETHAN = stof("H", 2), ETHANOL = stof("OH", 2), ETHANSYRE = stof("COOH", 1), BUTANSYRE = stof("COOH", 3);

    function SimGrupper() {
        this.bordY = 372;
        this.tid = 0;
        this.nulstil(0, null, { id: "ethanol" });
    }
    var P = SimGrupper.prototype;

    function slot(s, fuld) { return { stof: s, gammel: null, t: 1, fra: -1, vis: !!s, navn: fuld ? 2 : 0, klasse: fuld ? 2 : 0 }; }

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.greb = null;
        this.tilbage = null;
        this.film = 0;
        this.stil = "alle";
        this.stilFra = null;
        this.stilT = 1;
        this.visStil = false;
        this.om = [];
        var id = this.o.id;
        /* Gruppen slippes paa det navngivne stof (maalSlot); det nye stof glider ud paa pladsen til hoejre */
        this.slot = [slot(ETHAN, true), slot(null), slot(null), slot(null)];
        this.brikker = ["OH"];
        this.maalSlot = 0;
        if (id === "ethansyre") {
            this.slot[1] = slot(ETHANOL, true);
            this.brikker = ["O"];
            this.maalSlot = 1;
        }
        if (id === "zigzag") {
            this.slot[1] = slot(ETHANOL, true);
            this.slot[2] = slot(ETHANSYRE, true);
            this.brikker = [];
            this.visStil = true;
            this.maalSlot = -1;
        }
    };
    P.friStart = function () { this.nulstil(0, null, { id: "zigzag" }); };

    /* Opgaven er loest foer: alt er fremme (R12) */
    P.alt = function (id) {
        if (id === "ethanol") { this.slot[1] = slot(ETHANOL, true); this.brikker = []; }
        if (id === "ethansyre") { this.slot[2] = slot(ETHANSYRE, true); this.brikker = []; }
        if (id === "zigzag") { this.stil = "zigzag"; this.stilT = 1; this.slot[3] = slot(BUTANSYRE, true); }
    };

    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.film > 0) this.film = Math.max(0, this.film - dt);
        this.slot.forEach(function (s) { if (s.t < 1) { s.t = Math.min(1, s.t + dt / 0.9); if (s.t >= 1) { s.gammel = null; s.fra = -1; } } });
        if (this.stilT < 1) { this.stilT = Math.min(1, this.stilT + dt / 0.8); if (this.stilT >= 1) this.stilFra = null; }
        if (this.tilbage) { this.tilbage.t += dt / 0.35; if (this.tilbage.t >= 1) this.tilbage = null; }
    };

    /* ----- Det, opgaverne bruger ------------------------------------------------------------ */
    /* fra: pladsen, det nye stof glider ud fra (en kopi af stoffet dér skifter til det nye) */
    P.saetStof = function (k, s, film, fra) {
        var sl = this.slot[k];
        sl.gammel = film ? (fra >= 0 ? this.slot[fra].stof : sl.stof) : null;
        sl.fra = film && fra >= 0 ? fra : -1;
        sl.stof = s;
        sl.vis = true;
        sl.t = film ? 0 : 1;
        if (film) this.film = 0.95;
    };
    P.paaOH = function (film) { this.saetStof(1, ETHANOL, film !== false, 0); this.brikker = []; };
    P.paaO = function (film) { this.saetStof(2, ETHANSYRE, film !== false, 1); this.brikker = []; };
    P.zigzag = function (igen) {
        if (igen) { this.stil = "alle"; }
        this.stilFra = this.stil === "zigzag" ? "alle" : this.stil;
        this.stil = "zigzag";
        this.stilT = 0;
        this.film = 0.85;
    };
    P.visFjerde = function () { if (!this.slot[3].vis) { this.slot[3] = slot(BUTANSYRE, false); this.slot[3].t = 0; this.slot[3].gammel = null; } };
    P.label = function (k, hvad, v) { this.slot[k][hvad] = v; };

    /* ----- Musen ---------------------------------------------------------------------------- */
    function fr(k) { return { x: CX[k] - FR.b / 2, y: FR.y, b: FR.b, h: FR.h }; }
    P.brikR = function () { return BRIK; };
    P.hvad = function (pt) {
        if (this.brikker.length && H.inde(pt, BRIK)) return "brik-" + this.brikker[0];
        if (this.visStil && H.inde(pt, STIL)) return "zigzag";
        for (var k = 0; k < 4; k++) if (this.slot[k].vis && H.inde(pt, fr(k))) return "slot-" + k;
        return null;
    };
    P.traekkes = function (id) { return /^brik-/.test(id || ""); };
    P.grib = function (id, pt) { this.greb = { g: id.slice(5), x: pt.x, y: pt.y }; };
    P.flyt = function (id, pt) { if (this.greb) { this.greb.x = pt.x; this.greb.y = pt.y; } };
    P.slip = function (id, pt) {
        var g = this.greb;
        this.greb = null;
        if (!g) return;
        if (this.maalSlot >= 0 && H.inde(pt, fr(this.maalSlot), 30)) {
            if (g.g === "OH") this.paaOH();
            else this.paaO();
            return;
        }
        this.tilbage = { g: g.g, x: pt.x, y: pt.y, t: 0 };
        if (this.motor && Math.abs(pt.x - (BRIK.x + BRIK.b / 2)) + Math.abs(pt.y - (BRIK.y + BRIK.h / 2)) > 40)
            this.motor.sig(NK.Opgavemotor.rig(g.g === "OH" ? "Slip OH-gruppen på ethan." : "Slip O på ethanol."), "peger");
    };
    P.klik = function (id) {
        if (id === "zigzag") this.zigzag();
        if (/^brik-/.test(id || "")) { if (id === "brik-OH") this.paaOH(); else this.paaO(); }
    };

    P.sted = function (id) {
        var m;
        if (/^brik-/.test(id || "")) return { x: BRIK.x, y: BRIK.y, b: BRIK.b, h: BRIK.h, side: "over" };
        if (id === "zigzag") return { x: STIL.x + STIL.b / 2, y: STIL.y, b: STIL.b / 2, h: STIL.h, side: "under" };
        if ((m = /^navn-(\d)$/.exec(id || ""))) return { x: CX[+m[1]] - 90, y: NAVN_Y - 17, b: 180, h: 34 };
        if ((m = /^klasse-(\d)$/.exec(id || ""))) return { x: CX[+m[1]] - 90, y: KLASSE_Y - 15, b: 180, h: 30 };
        if ((m = /^slot-(\d)$/.exec(id || ""))) return fr(+m[1]);
        return null;
    };

    /* ----- Tegningen ------------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var mig = this;
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        if (this.visStil) this.tegnStil(ctx, over);
        this.slot.forEach(function (s, k) { if (s.vis) mig.tegnSlot(ctx, s, k); });
        (this.om || []).forEach(function (id) { var r = mig.sted(id); if (r) H.omRing(ctx, r, 8); });
        if (this.brikker.length) this.tegnHylde(ctx, over);
        /* Mens brikken holdes, har maalet en gul ramme */
        if (this.greb && this.maalSlot >= 0) {
            var r = fr(this.maalSlot), p = 0.5 + 0.5 * Math.sin(this.tid * 4.2);
            ctx.save();
            H.rundt(ctx, r.x - 4 - p * 3, r.y - 4 - p * 3, r.b + 8 + p * 6, r.h + 8 + p * 6, 14);
            ctx.lineWidth = 3;
            ctx.strokeStyle = "rgba(214, 160, 20, " + (0.55 + 0.4 * p) + ")";
            ctx.stroke();
            ctx.restore();
        }
        if (this.greb) H.brik(ctx, this.greb.g, { x: this.greb.x - BRIK.b / 2, y: this.greb.y - BRIK.h / 2, b: BRIK.b, h: BRIK.h }, "holdt");
        if (this.tilbage) {
            var u = NK.blod(this.tilbage.t), x = this.tilbage.x + (BRIK.x + BRIK.b / 2 - this.tilbage.x) * u, y = this.tilbage.y + (BRIK.y + BRIK.h / 2 - this.tilbage.y) * u;
            H.brik(ctx, this.tilbage.g, { x: x - BRIK.b / 2, y: y - BRIK.h / 2, b: BRIK.b, h: BRIK.h }, "holdt");
        }
    };

    P.tegnStof = function (ctx, s, k, stil, alfa, dx) {
        if (!s || alfa <= 0) return;
        var R = fr(k);
        if (dx) R.x += dx;
        Fo.tegn(ctx, s, R, { stil: stil, maksSkala: SKALA, alfa: alfa });
    };

    P.tegnSlot = function (ctx, s, k) {
        var a = s.t;
        /* En kopi glider ud fra stoffet til venstre: forskydningen og et blødt skift fra det gamle stof */
        var glid = s.fra >= 0 && a < 1, dx = glid ? (CX[s.fra] - CX[k]) * (1 - NK.blod(Math.min(1, a / 0.6))) : 0;
        var skift = glid ? NK.klamp((a - 0.45) / 0.55, 0, 1) : a;
        if (this.stilFra && this.stilT < 1) {
            this.tegnStof(ctx, s.stof, k, this.stilFra, 1 - this.stilT);
            this.tegnStof(ctx, s.stof, k, this.stil, this.stilT * (s.gammel ? 1 : a));
        } else {
            if (s.gammel) this.tegnStof(ctx, s.gammel, k, this.stil, glid ? 1 - skift : 1 - a, dx);
            this.tegnStof(ctx, s.stof, k, this.stil, s.gammel ? skift : Math.max(a, 0.001), dx);
        }
        var cx = CX[k];
        /* Navnet og stofklassen: "?" naar der spoerges, ellers tekst, naar svaret er givet */
        if (s.navn === 1) H.spm(ctx, cx - 70, NAVN_Y - 17, 140, 34, 22);
        else if (s.navn === 2) H.tekst(ctx, s.stof.Navn, cx, NAVN_Y, 24, F.TEKST, "center", "600");
        if (s.klasse === 1) H.spm(ctx, cx - 60, KLASSE_Y - 14, 120, 28, 18);
        else if (s.klasse === 2) H.tekst(ctx, s.stof.klasse, cx, KLASSE_Y, 18, s.stof.g === "H" ? F.GRAA : F.GROEN, "center", "500");
        if (s.navn === 2 && s.klasse === 2 && !glid) {
            var kendt = { ethanol: "alkoholen i øl og vin", ethansyre: "eddikesyre", butansyre: "smørsyre" }[s.stof.navn];
            if (kendt) H.tekst(ctx, kendt, cx, KENDT_Y, 16, F.MAT, "center", "400");
        }
    };

    P.tegnHylde = function (ctx, over) {
        ctx.save();
        H.rundt(ctx, HYLDE.x, HYLDE.y, HYLDE.b, HYLDE.h, 12);
        ctx.fillStyle = "#efe9dc";
        ctx.fill();
        ctx.restore();
        var g = this.brikker[0];
        var tilst = this.greb || this.tilbage ? "tom" : (over === "brik-" + g ? "over" : "");
        H.brik(ctx, g, BRIK, tilst);
    };

    P.tegnStil = function (ctx, over) {
        var mig = this, b2 = STIL.b / 2;
        [["alle", "Alle atomer"], ["zigzag", "Zigzag"]].forEach(function (d, i) {
            var r = { x: STIL.x + i * b2, y: STIL.y, b: b2 - 4, h: STIL.h };
            H.knap(ctx, r, d[1], { lys: true, valgt: mig.stil === d[0], px: 15, v: "600", radius: 8, over: false });
        });
        void over;
    };

    NK.SimGrupper = SimGrupper;
}());
