/* =====================================================================
   sim_ind.js - fane 3: Indikatoren (forsoeg og begreb, runde T30)

   Bogens figur b6-indikatorer (B6.6) gjort levende. Eleven drypper selv
   indikatoren i ethansyren og titrerer: methylorange skifter farve laenge
   foer aekvivalenspunktet, phenolphthalein i springet. Derefter bogens
   svage base, 25,0 mL 0,100 M ammoniak titreret med 0,100 M saltsyre, hvor
   methylroedt passer. Udfordringen er en syre X, som eleven skal kende
   paa kurvens form (bogens tabel "Stærk syre / Svag syre").
   Omslagsomraadet staar som et farvet baand paa kurven.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, T = NK.Tit, H = NK.Hj, Kemi = NK.Kemi;
    var GRAF_B = { x: 580, y: 8, b: 612, h: 384, Vmaks: 40, Vtrin: 5, xtitel: "Tilsat 0,100 M NaOH / mL" };
    var GRAF_S = { x: 580, y: 8, b: 612, h: 384, Vmaks: 40, Vtrin: 5, xtitel: "Tilsat 0,100 M HCl / mL" };
    var FL = { mo: 400, pp: 480 };

    var FORSOEG = {
        mo: { ops: T.ops(T.STOF.ethansyre, 0.100, 25, T.STOF.naoh, 0.100, 40), tit: ["NaOH", "0,100 M"], pr: ["CH₃COOH", "0,100 M"], graf: "b" },
        pp: { ops: T.ops(T.STOF.ethansyre, 0.100, 25, T.STOF.naoh, 0.100, 40), tit: ["NaOH", "0,100 M"], pr: ["CH₃COOH", "0,100 M"], graf: "b" },
        nh3: { ops: T.ops(T.STOF.ammoniak, 0.100, 25, T.STOF.hcl, 0.100, 40), tit: ["HCl", "0,100 M"], pr: ["NH₃", "0,100 M"], graf: "s" },
        x: { ops: T.ops(T.STOF.hcl, 0.100, 25, T.STOF.naoh, 0.100, 40), tit: ["NaOH", "0,100 M"], pr: ["Syre X", "0,100 M"], graf: "b" }
    };
    var ORDEN = ["mo", "pp", "nh3", "x"];

    function SimInd() {
        this.bordY = T.BORDY;
        this.graf = { b: new T.Graf(GRAF_B), s: new T.Graf(GRAF_S) };
        this.op = new T.Opstilling(FORSOEG.mo.ops, T.IND.ingen, {});
        this.tid = 0;
        this.saetForsoeg("mo");
    }
    var P = SimInd.prototype;

    P.saetForsoeg = function (id) {
        var f = FORSOEG[id];
        this.f = id;
        this.op.saet(f.ops, T.IND.ingen, { titrator: f.tit, proeve: f.pr });
        this.ind = null;               /* indikatoren i baegerglasset */
        this.baand = [];               /* baandene paa kurven */
        this.lysBaand = "";
        this.flasker = [];
        this.omslag = null;            /* volumenet, hvor farven skiftede */
        this.hv = false;               /* halvaekvivalenspunktet for ammoniak */
        this.sidst = null;
    };
    P.nulstil = function (nr) {
        this.saetForsoeg(ORDEN[nr] || "mo");
        if (this.f === "mo") this.flasker = ["mo"];
        if (this.f === "pp") { this.flasker = ["pp"]; this.baand = ["mo"]; }
        this.op.hop(0);
    };
    P.saetOp = function (nr) {
        var id = ORDEN[nr];
        this.saetForsoeg(id);
        if (id === "mo" || id === "pp") { this.dryp(id); this.flasker = [id]; }
        if (id === "pp") this.baand = ["mo", "pp"];
        if (id === "nh3") { this.baand = ["mr", "btb", "pp"]; this.lysBaand = "mr"; this.hv = true; }
        this.op.hop(40);
        this.findOmslag();
    };

    P.dryp = function (id) {
        this.ind = id;
        this.op.bord.ind = T.IND[id];
        if (this.baand.indexOf(id) < 0) this.baand.push(id);
    };
    P.titrer = function () { this.sidst = true; this.op.koerTil(40, 3.6); };
    P.seIgen = function () { if (this.sidst && !this.op.iGang()) { this.op.hop(0); this.omslag = null; this.op.koerTil(40, 3.6); } };
    P.titreret = function () { return this.op.V() >= 40 - 1e-6 && !this.op.iGang(); };
    P.iGang = function () { return this.op.iGang(); };

    /* Omslaget: det foerste volumen, hvor pH er naaet ind i omslagsomraadet fra den anden side */
    P.findOmslag = function () {
        if (!this.ind) return;
        var b = T.BAAND[this.ind], p = this.op.bord.punkter, stiger = this.f !== "nh3";
        for (var i = 0; i < p.length; i++) {
            var pH = p[i].pH, m = (b.fra + b.til) / 2;
            if (stiger ? pH >= m : pH <= m) {
                /* Punktet midt i omslagsomraadet, ogsaa naar kurvens punkter ligger tyndt i springet */
                var q = p[i - 1], V = p[i].V;
                if (q && q.pH !== pH) V = q.V + (p[i].V - q.V) * (m - q.pH) / (pH - q.pH);
                this.omslag = { V: V, pH: m };
                return;
            }
        }
    };

    P.klik = function (id) {
        if (id === "hane") this.titrer();
        else if (/^fl_/.test(id)) this.dryp(id.slice(3));
    };

    /* ----- Steder ------------------------------------------------------------------- */
    P.flSted = function (id) {
        /* Navnet over flasken hoerer med, saa boblen "Klik" ikke daekker det */
        return { x: FL[id] - 50, y: T.BORDY - T.FLASKE_H - 26, b: 100, h: T.FLASKE_H + 26, side: "over", luft: 5 };
    };
    P.hvad = function (pt) {
        if (H.inden(pt, T.HANE, 4)) return "hane";
        for (var i = 0; i < this.flasker.length; i++) if (H.inden(pt, this.flSted(this.flasker[i]), 4)) return "fl_" + this.flasker[i];
        return null;
    };
    P.sted = function (id) {
        if (id === "hane") return T.HANE;
        if (/^fl_/.test(id)) return this.flSted(id.slice(3));
        if (id === "kurve") return this.graf[FORSOEG[this.f].graf].sted();
        return null;
    };

    /* ----- Hvert billede ------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        this.op.opdater(dt);
        if (this.ind && !this.omslag) this.findOmslag();
    };

    P.tegn = function (ctx, tid, over) {
        var g = this.graf[FORSOEG[this.f].graf], mig = this;
        this.op.tegn(ctx, { haneLys: over === "hane" });
        this.flasker.forEach(function (id) {
            var s = T.flaske(ctx, FL[id], T.BORDY, id, over === "fl_" + id);
            H.tekst(ctx, T.BAAND[id].navn, FL[id], s.y - 14, 15, "#dfe6ee", "center", "600");
        });
        g.papir(ctx);
        /* Kurven stiger: phenolphthaleins navn til venstre, hvor kurven ikke er (punktet ved springet er frit) */
        this.baand.forEach(function (id) { g.baand(ctx, id, mig.lysBaand === id, id === "pp" && mig.f !== "nh3"); });
        g.kurve(ctx, this.op.bord.punkter);
        var ae = this.f === "nh3" ? 25 : 25, pHae = Kemi.pHVed(this.op.ops, ae);
        if (this.op.V() >= ae) {
            g.stiplet(ctx, ae, pHae, true, false);
            g.punkt(ctx, ae, pHae);
            T.papirTekst(ctx, "ækvivalenspunktet", g.X(ae) + 8, g.py + g.ph - 12, 15, "#1d2433", "left", "600");
        }
        if (this.omslag && this.ind) {
            var q = g.punkt(ctx, this.omslag.V, this.omslag.pH, true);
            var hoejre = this.omslag.V < 20;   /* til venstre for punktet, hvis det ligger ved springet */
            T.papirTekst(ctx, "farveskift", q.x + (hoejre ? 14 : -14), q.y + (this.f === "nh3" ? -16 : (hoejre ? 18 : 34)), 15, T.BAAND[this.ind].tekst, hoejre ? "left" : "right", "700");
        }
        if (this.hv) {
            var pHh = Kemi.pHVed(this.op.ops, 12.5);
            g.stiplet(ctx, 12.5, pHh, true, true);
            g.punkt(ctx, 12.5, pHh);
            T.papirTekst(ctx, "pH 9,25", g.X(12.5) + 12, g.Y(pHh) - 18, 15, "#1f6b43", "left", "600");
            T.papirTekst(ctx, "12,5 mL", g.X(12.5) + 6, g.py + g.ph - 12, 14, "#1d2433", "left", "500");
        }
    };

    NK.SimInd = SimInd;
}());
