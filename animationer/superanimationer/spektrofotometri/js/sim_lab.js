/* =====================================================================
   sim_lab.js - scenen paa fane 1 Standardrækken og fane 4 Nitrit

   Runde T29 (5. dec. 2026). Bogens figur standardraekke i B5.3 gjort
   levende: Til venstre spektrofotometeret og under det stativet med
   blindprøven, standardopløsningerne og prøven. Navnet og koncentrationen
   staar over hver kuvette, og den maalte absorbans staar paa stativet
   under den, naar den er maalt. Til hoejre standardkurven paa et lyst
   ark (bogens figurer sodavand-graf-1 og -2) eller, paa fane 4 fra
   opgave 3, arket med regnestykkerne (T8.4's eksempel med brøndvandet).

   Et klik paa en kuvette maaler den: kuvetten flytter op i
   spektrofotometeret, displayet viser absorbansen, og kuvetten flytter
   tilbage. Kuvetterne kommer frem i den opgave, der bruger dem (R13).

   Fane 4: nitrit er farveløs. Dråbeflaskerne med sulfanilamid og
   koblingsreagens tilsættes, og farven kommer frem efter et kvarter.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;

    var BORD = 392;
    var BAGEST = 190;                        /* spektrofotometeret og flaskerne staar bagest paa bordet, stativet forrest (BORD) */
    var INSTR = { x: 14, b: 364 };
    INSTR.y = BAGEST - INSTR.b * H.MAAL.spektro.h / H.MAAL.spektro.b;
    var KH = 108, KH_INDE = 90;              /* kuvettens hoejde i stativet og i spektrofotometeret (laengere vaek) */
    var PAPIR = { x: 604, y: 8, b: 584, h: 384 };

    /* Bogens tal: STANDARDER i B5.3 (E129 ved 504 nm, regnearket y = 0,0260x + 0,012)
       og T_NITRIT_STANDARDER i T8.4 (nitrit ved 540 nm, A = 0,0500 µM⁻¹ · c) */
    var OPSAET = {
        raekke: {
            lambda: 504, S: 78, x0: 10, stof: "E129",
            kuv: [
                { id: "blind", plads: 0, navn: "Blindprøve", sub: "0 µM", A: 0, slags: "vand" },
                { id: "s1", plads: 1, navn: "Standard 1", sub: "5,00 µM", c: 5.0, A: 0.143, slags: "e129" },
                { id: "s2", plads: 2, navn: "Standard 2", sub: "10,0 µM", c: 10.0, A: 0.271, slags: "e129" },
                { id: "s3", plads: 3, navn: "Standard 3", sub: "15,0 µM", c: 15.0, A: 0.402, slags: "e129" },
                { id: "s4", plads: 4, navn: "Standard 4", sub: "20,0 µM", c: 20.0, A: 0.531, slags: "e129" },
                { id: "s5", plads: 5, navn: "Standard 5", sub: "25,0 µM", c: 25.0, A: 0.663, slags: "e129" },
                { id: "soda", plads: 6, navn: "Sodavand", sub: "", c: 13.0, A: 0.350, slags: "e129", proeve: true }
            ],
            graf: { xmax: 30, xtrin: 5, ymax: 0.8, ytrin: 0.1, xtitel: [["Koncentration [E129] / µM"]] },
            linje: { a: 0.0260, b: 0.012, xslut: 28.5 }
        },
        nitrit: {
            lambda: 540, S: 78, x0: 10, stof: "NO₂⁻",
            kuv: [
                { id: "blind", plads: 0, navn: "Blindprøve", sub: "0 µM", A: 0, slags: "reagens" },
                { id: "n1", plads: 1, navn: "Standard 1", sub: "2,0 µM", c: 2.0, A: 0.098, slags: "nitrit" },
                { id: "n2", plads: 2, navn: "Standard 2", sub: "4,0 µM", c: 4.0, A: 0.203, slags: "nitrit" },
                { id: "n3", plads: 3, navn: "Standard 3", sub: "8,0 µM", c: 8.0, A: 0.397, slags: "nitrit" },
                { id: "n4", plads: 4, navn: "Standard 4", sub: "12,0 µM", c: 12.0, A: 0.604, slags: "nitrit" },
                { id: "n5", plads: 5, navn: "Standard 5", sub: "16,0 µM", c: 16.0, A: 0.799, slags: "nitrit" },
                { id: "broend", plads: 6, navn: "Brøndvand", sub: "", A: 0.130, slags: "nitrit", proeve: true },
                { id: "aa1", plads: 2, navn: "Åvand", sub: "10,0 mL", A: 1.85, slags: "nitrit", proeve: true },
                { id: "aa2", plads: 4, navn: "Åvand", sub: "2,00 mL", A: 0.410, slags: "nitrit", proeve: true },
                { id: "groen", plads: 3, navn: "Sodavand", sub: "grøn", A: 0.650, A427: 0.540, slags: "groen", proeve: true }
            ],
            graf: { xmax: 18, xtrin: 2, ymax: 1.0, ytrin: 0.1, xtitel: [["Koncentration "], ["c", 1], ["(NO₂⁻) / µM"]] },
            linje: { a: 0.0500, b: 0, xslut: 17.5 }
        }
    };
    var FLASKER = { sulf: { cx: 438, navn: "Sulfanilamid" }, kobl: { cx: 548, navn: "Koblingsreagens" } };
    var FL_BUND = BAGEST, FL_H = 122;

    function Sim(type) {
        this.type = type;
        this.op = OPSAET[type];
        this.K = {};
        var mig = this;
        this.op.kuv.forEach(function (k) { mig.K[k.id] = k; });
        this.st = H.stativGeo(this.op.x0, BORD, this.op.S);
        this.sg = H.spektroGeo(INSTR);
        this.koe = new H.Koe();
        this.bordY = BAGEST + 8;
        this.forkant = BORD + 14;            /* bordet er dybt: der er to raekker paa det */
        this.t = 0;
        this.nulstil(0, null, { id: type === "raekke" ? "blind" : "farven" });
    }
    var P = Sim.prototype;

    P.byg = function (lag) {
        if (this.type === "nitrit") this.ark = new H.Ark(lag, PAPIR.x, PAPIR.y, PAPIR.b);
    };

    /* ----- Tilstanden ----------------------------------------------------------------- */
    P.ren = function () {
        this.koe.tom();
        this.vis = {};             /* de kuvetter, der staar i stativet */
        this.maalt = {};           /* kuvetter, hvis absorbans staar paa stativet */
        this.punkt = {};           /* punkterne paa grafen: 0-1 (popper frem) */
        this.farve = {};           /* nitrit: 0-1, hvor meget farvestof der er dannet */
        this.reag = {};            /* nitrit: tilsatte reagenser i proeverne */
        this.disp = { A: null, maaler: false };
        this.nul = false;
        this.lambda = this.op.lambda;
        this.flyt = null;          /* kuvetten, der er paa vej op i spektrofotometeret */
        this.flFlyt = null;        /* dråbeflasken, der er paa vej hen over kuvetten */
        this.draabe = null;
        this.ur = null;            /* "efter 15 min" */
        this.linjeTil = 0;
        this.titelSpm = false;
        this.titel = null;
        this.afl = null;
        this.cSoda = false;
        this.flasker = false;      /* nitrit: dråbeflaskerne staar fremme */
        this.sodaFlaske = false;   /* fane 1: sodavandsflasken staar fremme */
        this.ligning = null;       /* nitrit: { regneark, spm, kemi } */
        this.mode = "graf";        /* "graf" eller "ark" */
        this.arkR = [];
        this.auto = false;         /* punktet kommer selv frem efter maalingen */
        this.felt = {};            /* tallene, eleven har regnet, paa arket */
        this.uden = false;         /* fane 4 opgave 1: brøndvandet er maalt uden reagenser */
        this.A630 = this.A427 = false;   /* udfordringen med den grønne sodavand */
        this.lSkift = 0;
        this.maalFor = null;
    };

    P.nulstil = function (nr, tal, o) {
        this.ren();
        this.opg = o ? o.id : null;
        this.saetOp(this.opg, false);
    };

    function alle(s, ids) { ids.forEach(function (id) { s.vis[id] = true; }); }
    function maaltAlle(s, ids) { ids.forEach(function (id) { s.maalt[id] = true; s.punkt[id] = 1; }); }

    /* Scenen ved begyndelsen af en opgave (faerdig: alt er fremme, opgaven er loest) */
    P.saetOp = function (id, faerdig) {
        var s = this, ST = ["s1", "s2", "s3", "s4", "s5"], NT = ["n1", "n2", "n3", "n4", "n5"];
        if (this.type === "raekke") {
            if (id === "blind") {
                alle(s, ["blind"]);
                if (faerdig) { s.nul = true; s.maalt.blind = true; s.disp.A = 0; }
            } else if (id === "s1") {
                alle(s, ["blind", "s1"]); s.nul = true; s.maalt.blind = true; s.disp.A = 0;
                if (faerdig) { s.maalt.s1 = true; s.punkt.s1 = 1; s.disp.A = 0.143; }
            } else if (id === "resten") {
                alle(s, ["blind"].concat(ST)); s.nul = true; s.maalt.blind = true; s.maalt.s1 = true; s.punkt.s1 = 1;
                s.disp.A = 0.143; s.auto = true;
                if (faerdig) { maaltAlle(s, ST); s.disp.A = 0.663; s.linjeTil = 1; s.titel = "Standardkurven for E129 ved 504 nm"; }
            } else if (id === "soda") {
                alle(s, ["blind", "soda"].concat(ST)); s.nul = true; s.maalt.blind = true; maaltAlle(s, ST);
                s.disp.A = 0.663; s.linjeTil = 1; s.titel = "Standardkurven for E129 ved 504 nm"; s.sodaFlaske = true;
                if (faerdig) { s.maalt.soda = true; s.disp.A = 0.350; s.afl = { A: 0.350, c: 13.0, f: 2, Askilt: true, ctekst: "13,0 µM" }; s.cSoda = true; }
            }
            return;
        }
        /* Fane 4 Nitrit */
        if (id === "farven") {
            alle(s, ["broend"]); s.nul = true; s.flasker = true; s.mode = "ark";
            if (faerdig) { s.uden = true; s.disp.A = 0; s.reag.broend = { sulf: true, kobl: true }; s.farve.broend = 1; s.felt.en = true; }
        } else if (id === "kurve") {
            alle(s, ["blind"].concat(NT)); s.flasker = true; s.auto = true;
            NT.concat(["blind"]).forEach(function (k) { s.reag[k] = { sulf: true, kobl: true }; s.farve[k] = 1; });
            s.ligning = null;
            if (faerdig) {
                s.nul = true; s.maalt.blind = true; maaltAlle(s, NT); s.disp.A = 0.799; s.linjeTil = 1;
                s.ligning = { regneark: true, kemi: true };
            }
        } else if (id === "broend") {
            alle(s, ["blind", "broend"].concat(NT)); s.flasker = true; s.nul = true; s.maalt.blind = true; maaltAlle(s, NT);
            NT.concat(["blind", "broend"]).forEach(function (k) { s.reag[k] = { sulf: true, kobl: true }; s.farve[k] = 1; });
            s.mode = "ark"; s.arkR = ["kurve", "vol"];
            if (faerdig) { s.maalt.broend = true; s.disp.A = 0.130; s.arkR = ["c1", "g", "graense"]; s.felt = { c2: true, c1: true, g: true, graense: true }; }
        } else if (id === "aa") {
            alle(s, ["aa1"]); s.nul = true; s.reag.aa1 = { sulf: true, kobl: true }; s.farve.aa1 = 1;
            s.mode = "ark"; s.arkR = ["kurve", "hoejst"];
            if (faerdig) {
                alle(s, ["aa2"]); s.reag.aa2 = { sulf: true, kobl: true }; s.farve.aa2 = 1; s.maalt.aa1 = s.maalt.aa2 = true; s.disp.A = 0.410;
                s.arkR = ["kurve", "hoejst", "aa1", "aa2", "caa"]; s.felt = { caa: true };
            }
        } else if (id === "groen") {
            alle(s, ["groen"]); s.nul = true; s.mode = "ark"; s.lambda = 630; s.arkR = ["e133", "e102"];
            if (faerdig) { s.maalt.groen = true; s.disp.A = 0.540; s.lambda = 427; s.A630 = true; s.A427 = true; s.arkR = ["c133", "e102", "m427", "c102"]; s.felt = { c133: true, c102: true }; }
        }
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); if (this.lSkift > 0) this.lSkift = Math.max(0, this.lSkift - dt / 0.6); };

    /* ----- Kuvetternes pladser -------------------------------------------------------- */
    P.kuvX = function (id) { return this.st.midt[this.K[id].plads]; };
    P.kuvTop = function () { return this.st.klip + 9 - KH; };
    P.kuvFarve = function (id) {
        var k = this.K[id];
        if (k.slags === "vand") return H.vaeske("vand");
        if (k.slags === "groen") return H.vaeske("groen");
        if (k.slags === "reagens") return H.vaeske("reagens");
        if (k.slags === "nitrit") {
            var f = this.farve[id] || 0;
            if (f <= 0) return H.vaeske(this.reag[id] && this.reag[id].sulf ? "reagens" : "vand");
            return H.vaeske("nitrit", Math.min(k.A, 1.0) * f);
        }
        return H.vaeske("e129", k.A);
    };
    /* Absorbansen, displayet viser for en kuvette */
    P.kuvA = function (id) {
        var k = this.K[id];
        if (id === "blind") return 0;
        if (k.slags === "nitrit" && !(this.farve[id] >= 1)) return 0;
        if (id === "groen") return this.lambda === 427 ? k.A427 : k.A;
        return k.A;
    };

    /* ----- Maalingen: op i spektrofotometeret og tilbage --------------------------------- */
    P.maal = function (id) {
        var s = this, k = this.K[id];
        if (!k || !this.vis[id]) return;
        this.koe.tom();
        this.koeMaal(id, 1);
        if (this.auto && k.c !== undefined && !k.proeve) this.popPunkt(id);
        if (this.auto && this.type === "nitrit" && this.opg === "kurve" && /^n/.test(id)) {
            var mangler = ["n1", "n2", "n3", "n4", "n5"].filter(function (q) { return q !== id && !s.maalt[q]; });
            if (!mangler.length) this.visLinje(true);
        }
        if (id === "soda") this.aflaes(0.350, 13.0);
    };
    /* Hele standardrækken i én omgang (fane 4, Niels 5. dec. 2026: "måle standard 1-5
       automatisk uden 5 kliks"). Kuvetterne maales efter hinanden lidt hurtigere. */
    P.maalRaekke = function (ids) {
        var s = this;
        this.koe.tom();
        ids.forEach(function (id) {
            if (s.maalt[id] || !s.vis[id]) return;
            s.koeMaal(id, 0.6);
            if (s.auto) s.popPunkt(id);
        });
        if (this.auto && !(this.linjeTil >= 1)) this.visLinje(true);
    };
    /* Kuvetten op i spektrofotometeret og tilbage; v < 1 er hurtigere */
    P.koeMaal = function (id, v) {
        var s = this;
        var x0 = this.kuvX(id), t0 = this.kuvTop(), a = this.sg.aab, x1 = a.x + a.b / 2;
        var tInde = a.y + a.h - KH_INDE * 0.38, tHoej = a.y + a.h - KH_INDE - 4;
        var f = { id: id, x: x0, top: t0, h: KH, inde: false };
        this.koe.paa(0.65 * v, function (u) {
            if (s.flyt !== f) { s.flyt = f; s.disp.A = null; }
            f.x = NK.lerp(x0, x1, u); f.top = NK.lerp(t0, tHoej, u) - Math.sin(u * Math.PI) * 16; f.h = NK.lerp(KH, KH_INDE, u);
        });
        this.koe.paa(0.3 * v, function (u) { f.top = NK.lerp(tHoej, tInde, u); f.inde = true; }, function () { s.disp.maaler = true; });
        this.koe.paa(0.45 * v, null, function () {
            s.disp.maaler = false;
            s.disp.A = s.kuvA(id);
            if (id === "blind") s.nul = true;
        });
        this.koe.paa(0.55 * v, null);
        this.koe.paa(0.3 * v, function (u) { f.top = NK.lerp(tInde, tHoej, u); f.inde = true; });
        this.koe.paa(0.6 * v, function (u) { f.inde = false; f.x = NK.lerp(x1, x0, u); f.top = NK.lerp(tHoej, t0, u) - Math.sin(u * Math.PI) * 16; f.h = NK.lerp(KH_INDE, KH, u); },
            function () {
                s.flyt = null;
                if (id !== "groen") s.maalt[id] = true;
                if (s.opg === "farven" && id === "broend" && !(s.farve.broend >= 1)) s.uden = true;
                if (id === "groen") { if (s.lambda === 630) s.A630 = true; else s.A427 = true; }
            });
    };
    /* Punktet kommer foerst frem, naar maalingen er faerdig (ogsaa naar flere maales i koe) */
    P.popPunkt = function (id) {
        var s = this;
        this.koe.paa(0.55, function (u) { s.punkt[id] = Math.max(0.001, u); });
    };
    P.visLinje = function (lig) {
        var s = this;
        this.koe.paa(1.0, function (u) { s.linjeTil = u; }, function () { if (lig) s.ligning = { regneark: true, spm: false, kemi: false }; });
    };
    P.aflaes = function (A, c) {
        var s = this;
        this.afl = { A: A, c: c, f: 0, Askilt: true, spm: true };
        this.koe.paa(0.9, function (u) { s.afl.f = u; });
        this.koe.paa(0.7, function (u) { s.afl.f = 1 + u; });
    };
    /* Alle de naeste i én omgang (Vis svaret) */
    P.maalAlle = function (ids) {
        var s = this;
        ids.forEach(function (id) {
            if (!s.maalt[id]) { s.maal(id); s.koe.spring(); }
        });
    };

    /* ----- Reagenserne (fane 4) --------------------------------------------------------- */
    P.tilsaet = function (navn, id) {
        var s = this, fl = FLASKER[navn], x1 = this.kuvX(id), y1 = this.kuvTop() - 10;
        /* Flasken vender sig paa vejen hen over kuvetten, saa spidsen peger ned i den */
        var c0 = FL_BUND - FL_H / 2, c1 = y1 - FL_H / 2, vej = x1 < fl.cx ? -Math.PI : Math.PI;
        var f = this.flFlyt = { navn: navn, cx: fl.cx, cy: c0, v: 0 };
        this.koe.tom();
        this.koe.paa(0.7, function (u) { f.cx = NK.lerp(fl.cx, x1, u); f.cy = NK.lerp(c0, c1, u) - Math.sin(u * Math.PI) * 34; f.v = vej * u; });
        this.koe.paa(0.45, function (u) { s.draabe = { x: x1, y: NK.lerp(y1 + 2, y1 + 40, u) }; }, function () { s.draabe = null; });
        this.koe.paa(0.25, null, function () {
            s.reag[id] = s.reag[id] || {};
            s.reag[id][navn] = true;
            s.maalt[id] = false;           /* den gamle absorbans gaelder ikke laengere */
        });
        this.koe.paa(0.7, function (u) { f.cx = NK.lerp(x1, fl.cx, u); f.cy = NK.lerp(c1, c0, u) - Math.sin(u * Math.PI) * 34; f.v = vej * (1 - u); }, function () { s.flFlyt = null; });
        if (navn === "kobl") {
            this.koe.paa(1.8, function (u) { s.ur = u; s.farve[id] = u; }, function () { s.ur = null; s.farve[id] = 1; });
        }
    };

    /* ----- Bølgelængden (udfordringen med to farvestoffer) ------------------------------------ */
    P.skiftLambda = function (l) {
        var s = this;
        this.lambda = l;
        this.disp.A = null;
        this.lSkift = 1;            /* displayet blinker kort; scenen er ikke i gang imens */
        void s;
    };

    /* ----- Klik --------------------------------------------------------------------------- */
    P.klik = function (id) {
        var NT = ["n1", "n2", "n3", "n4", "n5"];
        /* Nitritkurven: et klik paa en af standarderne maaler dem alle fem */
        if (this.type === "nitrit" && this.opg === "kurve" && (id === "standarder" || NT.indexOf(id) >= 0)) { this.maalRaekke(NT); return; }
        if (this.K[id]) { this.maal(id); return; }
        if (id === "sulf" || id === "kobl") this.tilsaet(id, this.maalFor || "broend");
    };
    P.friStart = function () {
        this.ren();
        if (this.type === "raekke") {
            alle(this, ["blind", "s1", "s2", "s3", "s4", "s5", "soda"]);
            this.nul = true; this.auto = true; this.sodaFlaske = true;
            this.maalt.blind = true; this.disp.A = 0;
        }
    };

    /* ----- Hvor tingene staar ------------------------------------------------------------- */
    P.kuvSted = function (id) {
        var x = this.kuvX(id), top = this.kuvTop(), b = this.op.S - 8;
        return { x: x - b / 2, y: top - 50, b: b, h: BORD - (top - 50) - 2 };
    };
    P.sted = function (id) {
        if (this.K[id]) return this.kuvSted(id);
        if (id === "standarder") {
            var f1 = this.kuvSted("n1"), f5 = this.kuvSted("n5");
            return { x: f1.x, y: f1.y, b: f5.x + f5.b - f1.x, h: f1.h, side: "over" };
        }
        if (id === "sulf" || id === "kobl") {
            var fl = FLASKER[id], bb = FL_H * H.MAAL.draabeflaske.b / H.MAAL.draabeflaske.h;
            return { x: fl.cx - 52, y: FL_BUND - FL_H - 26, b: 104, h: FL_H + 32, side: "under" };
        }
        if (id === "titel" && this.g && this.g.titel) return this.g.titel;
        if (id === "csoda" && this.g && this.g.cspm) return this.g.cspm;
        if (id === "lig" && this.g && this.g.lspm) return this.g.lspm;
        if (this.mode === "ark" && this.ark) { var e = this.ark.find(id); if (e) return this.motor.domSted(e); }
        return null;
    };
    P.hvad = function (pt) {
        var s = this, fundet = null;
        Object.keys(this.vis).forEach(function (id) {
            if (s.vis[id] && !fundet && H.inden(pt, s.kuvSted(id), 2)) fundet = id;
        });
        if (fundet) return fundet;
        if (this.flasker) {
            if (H.inden(pt, this.sted("sulf"))) return "sulf";
            if (H.inden(pt, this.sted("kobl"))) return "kobl";
        }
        return null;
    };

    /* ----- Arket (fane 4 fra opgave 3) ---------------------------------------------------- */
    P.arkHTML = function () {
        var h = "", I = H.i, tal = H.tal, br = H.broek, rig = H.rig, s = this, f = this.felt;
        if (this.opg === "farven") {
            var rb = this.reag.broend || {};
            if (this.uden) h += H.linje("Brøndvandet uden reagenser", rig("*A* = ") + tal("A", "0,000"));
            if (rb.sulf) h += H.linje("Trin 1 med sulfanilamid", "nitrit + sulfanilamid → diazoniumion");
            if ((this.farve.broend || 0) >= 1) h += H.linje("Trin 2 med koblingsreagens", "diazoniumion + koblingsreagens → farvestof");
            if (f.en) h += H.linje("Én nitrition giver ét molekyle farvestof", rig("*c*(farvestof) = *c*(NO₂⁻)"));
            return h;
        }
        var aU = "0,0500 µM⁻¹";
        this.arkR.forEach(function (r) {
            if (r === "kurve") h += H.linje("Standardkurven", rig("*A* = ") + tal("a", aU) + " · " + rig("*c*(NO₂⁻)"));
            else if (r === "vol") h += H.linje("Brøndvandet blev fortyndet i en målekolbe", rig("V_før = ") + tal("V", "10,0 mL") + " &nbsp; " + rig("V_efter = ") + tal("V", "25,0 mL"));
            else if (r === "c2") h += H.linje("Koncentrationen af nitrit i målekolben",
                rig("c_efter = ") + br(I("A"), I("a")) + " = " + br(tal("A", "0,130"), tal("a", aU)) + " = " + tal("c", "2,60 µM", !f.c2, "c2"));
            else if (r === "c1") h += H.linje("Koncentrationen af nitrit i brøndvandet",
                rig("c_før = ") + br(rig("c_efter · V_efter"), rig("V_før")) + " = " + br(tal("c", "2,60 µM") + " · " + tal("V", "25,0 mL"), tal("V", "10,0 mL")) + " = " + tal("c", "6,50 µM", !f.c1, "c1"));
            else if (r === "g") h += H.linje("Massekoncentrationen af nitrit",
                [rig("*γ*(NO₂⁻) = *c* · *M* = ") + tal("c", "6,50 · 10⁻⁶ mol/L") + " · " + tal("M", "46,01 g/mol"), "= " + tal("g", "0,299 mg/L", !f.g, "g")]);
            else if (r === "graense") h += H.linje("Grænsen for nitrit i drikkevand", tal("g", "0,10 mg/L"));
            else if (r === "hoejst") h += H.linje("Den højeste standard", rig("*A* = ") + tal("A", "0,799"));
            else if (r === "aa1") h += H.linje("10,0 mL åvand i en målekolbe på 25,0 mL", rig("*A* = ") + tal("A", "1,85"));
            else if (r === "aa2") h += H.linje("2,00 mL åvand i en målekolbe på 25,0 mL", rig("*A* = ") + tal("A", "0,410"));
            else if (r === "caa") h += H.linje("Koncentrationen af nitrit i åvandet", rig("*c*(NO₂⁻) = ") + tal("c", "103 µM", !f.caa, "caa"));
            else if (r === "e133") h += H.linje("Hældningen for E133 ved 630 nm", rig("*a* = ") + tal("a", "0,130 µM⁻¹"));
            else if (r === "e102") h += H.linje("Hældningen for E102 ved 427 nm", rig("*a* = ") + tal("a", "0,0270 µM⁻¹"));
            else if (r === "m630") h += H.linje("Den grønne sodavand ved 630 nm", rig("*A* = ") + tal("A", "0,650"));
            else if (r === "c133") h += H.linje("Koncentrationen af E133", rig("[E133] = ") + tal("c", "5,0 µM", !f.c133, "c133"));
            else if (r === "m427") h += H.linje("Den grønne sodavand ved 427 nm", rig("*A* = ") + tal("A", "0,540"));
            else if (r === "c102") h += H.linje("Koncentrationen af E102", rig("[E102] = ") + tal("c", "20 µM", !f.c102, "c102"));
        });
        void s;
        return h;
    };

    /* ----- Tegningen ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var s = this, st = this.st;
        if (this.ark) this.ark.saet(this.mode === "ark" ? this.arkHTML() : "");
        /* Kuvetten i spektrofotometeret er skjult under aabningens forkant */
        var f = this.flyt, ab = this.sg.aab;
        H.spektro(ctx, INSTR, { lambda: this.lambda, A: this.disp.A, maaler: this.disp.maaler, nul: this.nul, lambdaSkift: (this.lSkift || 0) > 0.05 });
        if (f && f.inde) H.kuvette(ctx, f.x, f.top, f.h, { farve: this.kuvFarve(f.id), niveau: 0.78 }, undefined, ab.y + ab.h * 0.93);
        /* Stativet med kuvetterne */
        H.stativ(ctx, st);
        var top = this.kuvTop();
        this.op.kuv.forEach(function (k) {
            if (!s.vis[k.id]) return;
            var x = s.kuvX(k.id);
            if (!f || f.id !== k.id) H.kuvette(ctx, x, top, KH, { farve: s.kuvFarve(k.id), niveau: 0.78 }, undefined, st.klip);
        });
        this.op.kuv.forEach(function (k) {
            if (!s.vis[k.id]) return;
            var x = s.kuvX(k.id), ly = top - 35;
            H.tekst(ctx, k.navn, x, ly, 12.5, "#e9eef4", "center", "600");
            var sub = k.sub;
            if (k.id === "soda" && s.cSoda) sub = "13,0 µM";
            if (sub) H.tekst(ctx, sub, x, ly + 18, 12.5, "#dde4ec", "center", "500");
            if (s.maalt[k.id] && (!f || f.id !== k.id)) H.skilt(ctx, H.k(s.kuvA(k.id), k.A >= 1 ? 2 : 3), x, BORD - 23, 12.5, "god");
            if (over === k.id) H.over(ctx, x - s.op.S / 2 + 4, top - 50, s.op.S - 8, BORD - top + 48);
        });
        if (this.type === "raekke" && this.sodaFlaske) {
            H.sodavand(ctx, 470, BAGEST, 160, H.vaeske("e129", 0.5), "E129");
            H.tekst(ctx, "Sodavanden", 470, 15, 13.5, "#e9eef4", "center", "600");
        }
        if (this.flasker) this.tegnFlasker(ctx, over);
        if (this.ur !== null && this.ur !== undefined) {
            var x2 = this.kuvX(this.maalFor || "broend");
            H.skilt(ctx, "efter " + Math.round(15 * this.ur) + " min", x2, BORD - 23, 13, null);
        }
        /* Kuvetten paa vej mellem stativet og spektrofotometeret er forrest */
        if (f && !f.inde) H.kuvette(ctx, f.x, f.top, f.h, { farve: this.kuvFarve(f.id), niveau: 0.78 });
        /* Til hoejre: standardkurven eller arket */
        if (this.mode === "graf") this.tegnGraf(ctx);
        else this.g = null;
    };

    P.tegnFlasker = function (ctx, over) {
        var s = this;
        ["sulf", "kobl"].forEach(function (n) {
            var fl = FLASKER[n], ff = s.flFlyt && s.flFlyt.navn === n ? s.flFlyt : null;
            if (ff) return;
            H.draabe(ctx, fl.cx, FL_BUND, FL_H, fl.navn, over === n);
            H.tekst(ctx, fl.navn, fl.cx, FL_BUND - FL_H - 14, 13, "#e9eef4", "center", "600");
        });
        if (this.flFlyt) {
            var f = this.flFlyt;
            ctx.save();
            ctx.translate(f.cx, f.cy);
            ctx.rotate(f.v);
            H.draabe(ctx, 0, FL_H / 2, FL_H, "", false);
            ctx.restore();
        }
        if (this.draabe) {
            ctx.save();
            ctx.fillStyle = "rgba(230, 235, 210, 0.9)";
            ctx.beginPath(); ctx.arc(this.draabe.x, this.draabe.y, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
    };

    P.tegnGraf = function (ctx) {
        var s = this, op = this.op, pk = [];
        op.kuv.forEach(function (k) {
            if (k.c !== undefined && !k.proeve && s.punkt[k.id]) pk.push({ c: k.c, A: k.A, ny: s.punkt[k.id] });
        });
        var titel = this.titel || ("Absorbansen ved " + op.lambda + " nm");
        var o = { xmax: op.graf.xmax, xtrin: op.graf.xtrin, ymax: op.graf.ymax, ytrin: op.graf.ytrin, xtitel: op.graf.xtitel,
            titel: titel, titelSpm: this.titelSpm, titelEfter: "for E129 ved 504 nm",
            punkter: pk, linje: { a: op.linje.a, b: op.linje.b, xslut: op.linje.xslut, til: this.linjeTil }, aflaes: this.afl };
        if (this.afl && this.cSoda) { o.aflaes = { A: this.afl.A, c: this.afl.c, f: this.afl.f, Askilt: true, ctekst: "13,0 µM" }; }
        if (this.ligning && this.ligning.regneark) {
            o.ligning = this.ligning.kemi ? { t: "A = 0,0500 µM⁻¹ · c(NO₂⁻)" } : { t: "y = 0,0500x" };
            if (this.ligning.spm) o.ligning = { spm: true };
        }
        this.g = H.kurve(ctx, PAPIR, o);
        if (this.ligning && this.ligning.spm) H.tekst(ctx, "Regnearket: y = 0,0500x", this.g.x0 + 210, this.g.y0 + 14, 15, H.FARVE.MAT, "left", "600");
    };

    P.OPSAET = OPSAET;
    P.PAPIR = PAPIR;
    NK.SimLab = Sim;
}());
