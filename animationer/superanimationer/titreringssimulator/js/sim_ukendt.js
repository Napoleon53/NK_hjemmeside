/* =====================================================================
   sim_ukendt.js - fane 2: Ukendt syre (regning, runde T30)

   Bogens afsnit "Titrerkurven viser syrens koncentration og styrke"
   (B6.6): 25,0 mL af en ukendt syre titreres med 0,100 M NaOH. Eleven
   klikker paa aekvivalenspunktet og halvaekvivalenspunktet paa kurven,
   regner koncentrationen ud paa arket og finder syren i bogens tabel
   over pKₛ (B6.2). Syren er methansyre (pKₛ 3,75), 0,0736 M, saa
   volumenet i aekvivalenspunktet er 18,4 mL.
   Arket til hoejre vokser linje for linje, og linjen, kortet spoerger
   om, har "?" (R24). Gamle fane 4 "Ukendt prøve" (T30).
   Runde T30b (6. dec.): eleven vaelger selv, om stofmaengden regnes i mol
   eller mmol (knapperne oeverst paa arket, valget huskes). Med mmol staar
   volumenerne i mL. Regnelinjerne staar paa to raekker, saa intet stikker
   ud af arket.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, T = NK.Tit, H = NK.Hj, Kemi = NK.Kemi;
    var GRAF = { x: 342, y: 8, b: 440, h: 384, Vmaks: 30, Vtrin: 5, xtitel: "Tilsat 0,100 M NaOH / mL" };
    var C = 0.0736, V0 = 25.0, VAE = 18.4, VH = 9.2;
    var TABEL = [["hydrogenfluorid", "3,17"], ["methansyre", "3,75"], ["ethansyre", "4,76"], ["kulsyre", "6,35"]];

    function SimUkendt() {
        this.bordY = T.BORDY;
        this.ops = T.ops(T.STOF.methansyre, C, V0, T.STOF.naoh, 0.100, 30);
        this.op = new T.Opstilling(this.ops, T.IND.ingen, { titrator: ["NaOH", "0,100 M"], proeve: ["Ukendt syre", ""] });
        this.graf = new T.Graf(GRAF);
        /* Bogens regel pH = pKₛ i halvaekvivalenspunktet. Den fulde ladningsbalance giver 3,76;
           arket og svarene bruger bogens 3,75, saa tallet passer med tabellen */
        this.pHh = 3.75;
        this.pHhKurve = Kemi.pHVed(this.ops, VH);
        this.pHae = Kemi.pHVed(this.ops, VAE);
        this.tid = 0;
        this.enh = "mol";
        try { if (localStorage.getItem(ENH_NOEGLE) === "mmol") this.enh = "mmol"; } catch (x) { /* privat vindue */ }
        this.nulstilVis();
    }
    var P = SimUkendt.prototype;
    SimUkendt.VAE = VAE; SimUkendt.VH = VH; SimUkendt.C = C;

    var ENH_NOEGLE = "nk-sb6.2-enhed";
    P.byg = function (lag) {
        var mig = this;
        this.ark = new H.Ark(lag, 796, 8, 396);
        this.ark.e.addEventListener("click", function (e) {
            var k = e.target.closest ? e.target.closest("[data-enh]") : null;
            if (k) mig.saetEnh(k.getAttribute("data-enh"));
        });
    };
    /* Stofmaengden i mol eller mmol */
    P.mmol = function () { return this.enh === "mmol"; };
    P.saetEnh = function (e) {
        if (e !== "mol" && e !== "mmol" || e === this.enh) return;
        this.enh = e;
        try { localStorage.setItem(ENH_NOEGLE, e); } catch (x) { /* privat vindue */ }
        if (this.motor) this.motor.vis();
    };
    /* Tre betydende cifre: 0,00184 mol eller 1,84 mmol */
    function cifre3(v) { return NK.tal(v, Math.max(0, 2 - Math.floor(Math.log(Math.abs(v)) / Math.LN10 + 1e-9))); }
    P.nTekst = function (f) { return this.mmol() ? cifre3(f * 1000) + " mmol" : cifre3(f) + " mol"; };

    P.nulstilVis = function () {
        this.ae = false; this.halv = false;
        this.linjer = []; this.spm = "";
        this.klikMaal = "";
        this.lysTabel = false;
    };
    P.nulstil = function (nr) {
        this.nulstilVis();
        if (nr === 0) this.op.hop(0);
        else { this.op.hop(30); this.ae = true; this.linjer = ["c"]; }
        this.sidst = null;
    };
    P.saetOp = function (nr) {
        this.op.hop(30);
        this.ae = true;
        this.spm = "";
        if (nr === 0) this.linjer = ["V", "n", "nS", "c"];
        else { this.halv = true; this.linjer = ["c", "Vh", "pKs", "tabel", "navn"]; }
    };
    P.vis = function (linjer, spm) { this.linjer = linjer.slice(); this.spm = spm || ""; };

    P.iGang = function () { return this.op.iGang(); };
    P.titrer = function () { this.sidst = true; this.op.koerTil(30, 3.2); };
    P.seIgen = function () { if (this.sidst && !this.op.iGang()) { this.op.hop(0); this.op.koerTil(30, 3.2); } };
    P.titreret = function () { return this.op.V() >= 30 - 1e-6 && !this.op.iGang(); };

    /* Et klik paa kurven: er det aekvivalenspunktet eller halvaekvivalenspunktet? */
    P.klik = function (id, pt) {
        if (id === "hane") { this.titrer(); return; }
        if (id !== "kurve") return;
        var V = this.graf.V(pt.x);
        if (this.klikMaal === "ae") {
            if (Math.abs(V - VAE) <= 0.8) this.ae = true;
            else this.motor.sceneFejl(V < VAE ? "Ækvivalenspunktet ligger midt på det lodrette spring. Du har klikket før springet." : "Ækvivalenspunktet ligger midt på det lodrette spring. Du har klikket efter springet.");
        } else if (this.klikMaal === "halv") {
            if (Math.abs(V - VH) <= 0.8) this.halv = true;
            else if (Math.abs(V - VAE) <= 1.2) this.motor.sceneFejl("Det er ækvivalenspunktet. Halvækvivalenspunktet ligger ved det halve volumen, 9,20 mL.");
            else this.motor.sceneFejl("Halvækvivalenspunktet ligger ved 9,20 mL, det halve af volumenet i ækvivalenspunktet.");
        }
    };

    /* ----- Steder ------------------------------------------------------------------- */
    P.hvad = function (pt) {
        if (H.inden(pt, T.HANE, 4)) return "hane";
        if (this.graf.inde(pt)) return "kurve";
        return null;
    };
    P.sted = function (id) {
        if (id === "hane") return T.HANE;
        if (id === "kurve") return this.graf.sted();
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Arket ----------------------------------------------------------------------- */
    P.arkHTML = function () {
        var h = "", mig = this, I = H.i, tal = H.tal, br = H.broek, mm = this.mmol();
        var n = this.nTekst(0.00184), V = mm ? "18,4 mL" : "0,0184 L", V0 = mm ? "25,0 mL" : "0,0250 L";
        if (this.linjer.indexOf("n") >= 0 || this.linjer.indexOf("nS") >= 0)
            h += '<div class="tit-enh"><span>Stofmængde i</span>' +
                '<button type="button" data-enh="mol"' + (mm ? "" : ' class="valgt"') + ">mol</button>" +
                '<button type="button" data-enh="mmol"' + (mm ? ' class="valgt"' : "") + ">mmol</button></div>";
        this.linjer.forEach(function (k) {
            var spm = mig.spm === k;
            if (k === "V") h += H.linje("Volumenet af NaOH i ækvivalenspunktet", I("V") + "(NaOH) = " + tal("V", "18,4 mL", false));
            else if (k === "n") h += H.linje("Stofmængden af tilsat hydroxid", [I("n") + "(OH⁻) = " + I("c") + " · " + I("V"), "= 0,100 M · " + V + " = " + tal("n", n, spm, "n")]);
            else if (k === "nS") h += H.linje("Stofmængden af syre fra start", I("n") + "(syre) = " + tal("n", n, spm, "nS"));
            else if (k === "c") h += H.linje("Syrens koncentration", I("c") + "(syre) = " + (mig.linjer.indexOf("n") >= 0 ? br(n, V0) + " = " : "") + tal("c", "0,0736 M", spm, "c"));
            else if (k === "Vh") h += H.linje("Volumenet i halvækvivalenspunktet", I("V") + "<sub>½</sub> = " + br("18,4 mL", "2") + " = " + tal("V", "9,20 mL", spm, "Vh"));
            else if (k === "pKs") h += H.linje("Syrens pKₛ er pH i halvækvivalenspunktet", "p" + I("K") + "<sub>s</sub> = " + tal("p", NK.tal(mig.pHh, 2), spm, "pKs"));
            else if (k === "tabel") {
                h += '<div class="om-linje"><span class="om-navn">pKₛ for syrer i bogens tabel</span><table class="tit-tabel">' +
                    [0, 2].map(function (i) { return "<tr><td>" + TABEL[i][0] + "</td><td>" + TABEL[i][1] + "</td><td>" + TABEL[i + 1][0] + "</td><td>" + TABEL[i + 1][1] + "</td></tr>"; }).join("") + "</table></div>";
            }
            else if (k === "navn") h += H.linje("Den ukendte syre", tal("p", "methansyre", spm, "navn"));
        });
        return h;
    };

    /* ----- Hvert billede ------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        this.op.opdater(dt);
        this.ark.saet(this.arkHTML());
    };

    P.tegn = function (ctx, tid, over) {
        var g = this.graf;
        this.op.tegn(ctx, { haneLys: over === "hane" });
        g.papir(ctx);
        g.kurve(ctx, this.op.bord.punkter);
        if (over === "kurve" && this.motor && this.motor.over) { /* ingen markoer: eleven skal selv finde punktet */ }
        if (this.ae) {
            g.stiplet(ctx, VAE, this.pHae, true, false);
            g.punkt(ctx, VAE, this.pHae);
            T.papirTekst(ctx, "18,4 mL", g.X(VAE) + 6, g.py + g.ph - 12, 15, "#12665a", "left", "600");
            T.papirTekst(ctx, "ækvivalenspunktet", g.X(VAE) + 12, g.Y(this.pHae), 15, "#1d2433", "left", "600");
        }
        if (this.halv) {
            g.stiplet(ctx, VH, this.pHhKurve, true, true);
            g.punkt(ctx, VH, this.pHhKurve);
            T.papirTekst(ctx, "9,20 mL", g.X(VH) + 6, g.py + g.ph - 12, 15, "#12665a", "left", "600");
            T.papirTekst(ctx, "pH " + NK.tal(this.pHh, 2), g.X(VH) + 6, g.Y(this.pHhKurve) + 18, 15, "#1f6b43", "left", "600");
            T.papirTekst(ctx, "halvækvivalenspunktet", g.X(VH) + 6, g.Y(this.pHhKurve) + 38, 15, "#1d2433", "left", "600");
        }
    };

    NK.SimUkendt = SimUkendt;
}());
