/* =====================================================================
   sim_ligning.js - scenen paa fane 3 Ligningen

   Runde T29 (5. dec. 2026). Bogens eksempel "Bestemmelse af E129 i
   sodavand" i fire trin (regnearket, ligningen, isolér, prøven) og
   ekstinktionskoefficienten ud fra hældningen. Runde T29b samme aften
   (Niels: "Fane 3 er vigtig ... flere hjælpespørgsmål"): ligningen bygges
   op med akserne, enhederne og skæringen b, aktuel koncentration [E129],
   og hældningen sammenlignes med Lambert-Beers lov. Til venstre standardkurven
   med knappen Lineær regression (bogens figurer sodavand-graf-1 og -2,
   og sodavand-gamma-graf i ekstraopgaven). Til hoejre arket med
   regnestykkerne som bogens tavle.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;

    var PAPIR = { x: 8, y: 8, b: 592, h: 384 };
    var ARK = { x: 620, y: 8, b: 570 };
    var M_E129 = 496.41;
    var ST = [[5.00, 0.143], [10.0, 0.271], [15.0, 0.402], [20.0, 0.531], [25.0, 0.663]];
    var GRAF = {
        c: { xmax: 30, xtrin: 5, a: 0.0260, b: 0.012, xslut: 28.5, lig: "y = 0,0260x + 0,012",
             xtitel: [["Koncentration [E129] / µM"]] },
        g: { xmax: 16, xtrin: 2, a: 0.0524, b: 0.012, xslut: 15.2, lig: "y = 0,0524x + 0,012",
             xtitel: [["Massekoncentration "], ["γ", 1], ["(E129) / (mg/L)"]] }
    };

    function Sim() {
        this.bordY = 392;
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil(0, null, { id: "regneark" });
    }
    var P = Sim.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, ARK.x, ARK.y, ARK.b); };

    P.nulstil = function (nr, tal, o) {
        this.koe.tom();
        this.opg = o ? o.id : "regneark";
        this.tal = tal || null;
        this.gr = this.opg === "mgL" ? GRAF.g : GRAF.c;
        this.linjeTil = 0;
        this.lig = false;          /* regnearkets ligning staar paa grafen */
        this.knap = false;         /* knappen Lineær regression */
        this.afl = null;
        this.arkR = [];
        this.svar = {};
        this.saetOp(this.opg, false);
    };
    P.Aprove = function () { return this.opg === "soda" && this.tal ? this.tal.A : 0.350; };
    P.cprove = function () { return (this.Aprove() - this.gr.b) / this.gr.a; };

    /* Det, der er fundet i de tidligere opgaver paa fanen */
    var FOER = {
        regneark: {},
        enhed: { yA: 1, xc: 1, a: 1 },
        soda: {}, eps: {}, mgL: {}
    };
    P.saetOp = function (id, faerdig) {
        var sv = this.svar = {};
        Object.keys(FOER[id] || {}).forEach(function (q) { sv[q] = true; });
        if (id !== "regneark" && id !== "mgL") { this.linjeTil = 1; this.lig = true; }
        if (id === "regneark") {
            this.knap = true;
            if (faerdig) { this.knap = false; this.linjeTil = 1; this.lig = true; this.svar = { yA: true, xc: true, a: true }; this.arkR = ["lig0", "a"]; }
        } else if (id === "enhed") {
            this.arkR = ["lig0", "a", "enh"];
            if (faerdig) { sv.eA = sv.ec = sv.enh = sv.eb = true; this.arkR = ["enh", "b", "lig"]; }
        } else if (id === "soda") {
            this.arkR = ["lig"]; this.visA();
            if (faerdig) { this.svar = { csoda: true }; this.arkR = ["indsaet", "isoler", "csoda"]; this.afl = this.aflFaerdig(); }
        } else if (id === "eps") {
            this.arkR = ["lb"];
            if (faerdig) { this.svar = { al: true, eps: true }; this.arkR = ["lb", "eps1", "eps2"]; }
        } else if (id === "mgL") {
            this.knap = true; this.arkR = [];
            if (faerdig) { this.knap = false; this.linjeTil = 1; this.lig = true; this.svar = { enh2: true, gsoda: true }; this.arkR = ["lig2", "Asoda", "gsoda"]; this.afl = this.aflFaerdig(); }
        }
    };
    /* Proevens absorbans som skilt paa y-aksen, foer der regnes (Niels 5. dec. 2026: "highlightes at absorbansen er 0,35") */
    P.visA = function () { this.afl = { A: this.Aprove(), c: this.cprove(), f: 0, Askilt: true }; };
    P.aflFaerdig = function () {
        var c = this.cprove(), t = this.opg === "mgL" ? H.k(c, 2) + " mg/L" : H.k(c, 1) + " µM";
        return { A: this.Aprove(), c: c, f: 2, Askilt: true, ctekst: t };
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); };

    /* ----- Bevaegelserne -------------------------------------------------------------------- */
    P.regression = function () {
        var s = this;
        this.knap = false;
        this.linjeTil = 0;
        this.lig = false;
        this.koe.paa(1.1, function (u) { s.linjeTil = u; }, function () { s.lig = true; });
        this.koe.paa(0.3, null);
    };
    P.aflaes = function () {
        var s = this, c = this.cprove(), A = this.Aprove();
        this.afl = { A: A, c: c, f: 0, Askilt: true };
        this.koe.paa(0.9, function (u) { s.afl.f = u; });
        this.koe.paa(0.7, function (u) { s.afl.f = 1 + u; }, function () { s.afl = s.aflFaerdig(); });
    };

    /* ----- Klik og steder ------------------------------------------------------------------- */
    P.knapSted = function () {
        var g = this.g || { x0: PAPIR.x + 76, y0: PAPIR.y + 62 };
        return { x: g.x0 + 14, y: g.y0 - 4, b: 200, h: 36 };
    };
    P.klik = function (id) { if (id === "knap") this.regression(); };
    P.sted = function (id) {
        if (id === "knap") { var k = this.knapSted(); return { x: k.x - 4, y: k.y - 4, b: k.b + 8, h: k.h + 8, side: "under" }; }
        if (this.ark) { var e = this.ark.find(id); if (e) return this.motor.domSted(e); }
        return null;
    };
    P.hvad = function (pt) {
        if (this.knap && H.inden(pt, this.knapSted(), 4)) return "knap";
        return null;
    };

    /* ----- Arket ----------------------------------------------------------------------------- */
    P.arkHTML = function () {
        var s = this, sv = this.svar, tal = H.tal, br = H.broek, rig = H.rig, h = "", sp = "&nbsp; &nbsp;";
        var A = this.Aprove(), Atxt = H.k(A, 3), aU = "0,0260 µM⁻¹";
        this.arkR.forEach(function (r) {
            /* Standardkurvens ligning bygges op: y-aksen, x-aksen, hældningen og enhederne */
            if (r === "lig0") h += H.linje("Standardkurvens ligning",
                tal("A", "*A*", !sv.yA, "yA") + rig(" = *a* · ") + tal("c", "[E129]", !sv.xc, "xc") + rig(" + *b*"));
            else if (r === "a") h += H.linje("Hældningen", rig("*a* = ") + tal("a", "0,0260", !sv.a, "a"));
            else if (r === "enh") h += H.linje("Enheden for hældningen",
                rig("enhed for *a* = ") + br(rig("enhed for *A*"), "enhed for [E129]") + " = " +
                br(tal("A", "1", !sv.eA, "eA"), tal("c", "µM", !sv.ec, "ec")) + " = " + tal("a", "µM⁻¹", !sv.enh, "enh"));
            else if (r === "b") h += H.linje("Skæringen med y-aksen",
                rig("*b* = ") + tal("A", "0,012") + sp + rig("enhed for *b*: ") + tal("A", "ingen enhed", !sv.eb, "eb"));
            else if (r === "lig") h += H.linje("Standardkurven", rig("*A* = ") + tal("a", aU) + " · [E129] + " + tal("A", "0,012"));
            /* Sodavanden */
            else if (r === "indsaet") h += H.linje("Sodavanden har absorbansen " + Atxt,
                tal("A", Atxt) + " = " + tal("a", aU) + " · [E129] + " + tal("A", "0,012"));
            else if (r === "isoler") h += H.linje("Isolér [E129]", "[E129] = " + br(rig("*A* − *b*"), rig("*a*")));
            else if (r === "csoda") h += H.linje("Koncentrationen af E129 i sodavanden",
                "[E129] = " + br(tal("A", Atxt) + " − " + tal("A", "0,012"), tal("a", aU)) + " = " + tal("c", H.k(s.cprove(), 1) + " µM", !sv.csoda, "csoda"));
            /* Ekstinktionskoefficienten: hældningen er ε · l */
            else if (r === "lb") h += H.linje("Standardkurven og Lambert-Beers lov", [
                rig("*A* = ") + tal("a", "*a*") + " · [E129] + " + rig("*b*"),
                rig("*A* = ") + tal("a", "*ε* · *l*", !sv.al, "al") + " · [E129]"]);
            else if (r === "eps1") h += H.linje("Ekstinktionskoefficienten", [
                rig("*ε* = ") + br(rig("*a*"), rig("*l*")) + " = " + br(tal("a", aU), tal("l", "1,00 cm")),
                "= " + tal("e", "0,0260 µM⁻¹ · cm⁻¹")]);
            else if (r === "eps2") h += H.linje("I M⁻¹ · cm⁻¹, hvor 1 M = 10⁶ µM",
                rig("*ε* = 0,0260 · 10⁶ M⁻¹ · cm⁻¹ = ") + tal("e", "2,60 · 10⁴ M⁻¹ · cm⁻¹", !sv.eps, "eps"));
            /* Ekstraopgaven i mg/L */
            else if (r === "enh2") h += H.linje("Enheden for hældningen",
                rig("enhed for *a* = ") + br("1", "mg/L") + " = " + tal("a", "(mg/L)⁻¹", !sv.enh2, "enh2"));
            else if (r === "lig2") h += H.linje("Standardkurven", rig("*A* = ") + tal("a", "0,0524 (mg/L)⁻¹") + rig(" · *γ*(E129) + ") + tal("A", "0,012"));
            else if (r === "Asoda") h += H.linje("Sodavanden", rig("*A* = ") + tal("A", "0,350"));
            else if (r === "gsoda") h += H.linje("Massekoncentrationen af E129 i sodavanden", [
                rig("*γ*(E129) = ") + br(rig("*A* − *b*"), rig("*a*")),
                "= " + br(tal("A", "0,350") + " − " + tal("A", "0,012"), tal("a", "0,0524 (mg/L)⁻¹")) + " = " + tal("g", "6,45 mg/L", !sv.gsoda, "gsoda")]);
        });
        return h;
    };

    /* ----- Tegningen ------------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var gr = this.gr, pk = [];
        if (this.ark) this.ark.saet(this.arkHTML());
        ST.forEach(function (p) { pk.push({ c: gr === GRAF.g ? p[0] * M_E129 / 1000 : p[0], A: p[1] }); });
        var o = { xmax: gr.xmax, xtrin: gr.xtrin, ymax: 0.8, ytrin: 0.1, xtitel: gr.xtitel,
            titel: "Standardkurven for E129 ved 504 nm" + (gr === GRAF.g ? ", lysvej 1,00 cm" : ""),
            punkter: pk, linje: { a: gr.a, b: gr.b, xslut: gr.xslut, til: this.linjeTil }, aflaes: this.afl };
        if (this.lig) o.ligning = { t: gr.lig };
        this.g = H.kurve(ctx, PAPIR, o);
        if (this.knap) {
            var k = this.knapSted(), ov = over === "knap";
            ctx.save();
            ctx.fillStyle = ov ? "#2c6fb0" : "#1a5a94";
            ctx.beginPath();
            ctx.moveTo(k.x + 8, k.y); ctx.arcTo(k.x + k.b, k.y, k.x + k.b, k.y + k.h, 8); ctx.arcTo(k.x + k.b, k.y + k.h, k.x, k.y + k.h, 8);
            ctx.arcTo(k.x, k.y + k.h, k.x, k.y, 8); ctx.arcTo(k.x, k.y, k.x + k.b, k.y, 8); ctx.closePath();
            ctx.fill();
            ctx.restore();
            H.tekst(ctx, "Lineær regression", k.x + k.b / 2, k.y + k.h / 2, 16, "#ffffff", "center", "600");
        }
    };

    NK.SimLigning = Sim;
}());
