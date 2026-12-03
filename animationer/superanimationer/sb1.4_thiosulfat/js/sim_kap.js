/* =====================================================================
   sim_kap.js - scenen på begge faner: kapløbet og arket (runde T24b og T24c, 3. dec. 2026)

   Fane 1 (Koncentration): 0,10, 0,20 og 0,40 M thiosulfat ved 20 °C.
   Fane 2 (Temperatur): 0,10 M ved tre temperaturer med et termometer i glasset.
   Opgaven sætter glassene i foer() med kapGlas(). Tiden kommer under hvert
   glas, idet dets kryds forsvinder; reaktionshastigheden står under tiden,
   når opgaven viser den ("?" under spørgsmålet). Arket øverst til højre har
   regnestykkerne. Uret går i almindelig tid (T24c).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, K = NK.Kemi;

    function SimKap(navn) {
        this.navn = navn;
        this.bordY = 0.01;          /* glassene ses oppefra: hele scenen er bordet */
        this.F = new NK.Kaploeb({
            glas: [{ x: 140, y: 268 }, { x: 410, y: 268 }, { x: 680, y: 268 }],
            b: 190,
            maale: { dx: 124, dy: 38, b: 34 },
            ur: { x: 1020, y: 300, b: 112 }
        });
        this.F.under = this.underGlas.bind(this);
        this.vis = {};
        this.linjer = [];
        this.kap = null;
    }
    var P = SimKap.prototype;
    P.byg = function (lag) { this.ark = new H.Ark(lag, 840, 4, 356); };

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.vis = {};
        this.linjer = [];
        this.kapGlas((o && o.glas) || [{ c: 0.10, navn: "Glas 1" }, { c: 0.20, navn: "Glas 2" }, { c: 0.40, navn: "Glas 3" }], o && o.termo);
        if (o && o.foer) o.foer(this);
    };
    P.friStart = function () { this.kapGlas(this.kap.glas, this.kap.termo); this.vis = { v: [1, 1, 1] }; this.linjer = []; };

    /* Tre glas: [{ c, T, navn, linje2 }]; uret går i almindelig tid */
    P.kapGlas = function (glas, termo) {
        var fart = 1;
        this.kap = { glas: glas, termo: termo };
        this.F.nulstil({ glas: glas.map(function (g) { return { c: g.c, h: 0.10, T: g.T === undefined ? 20 : g.T, navn: g.navn, linje2: g.linje2 }; }), fart: fart });
        this.F.termometre = !!termo;
    };
    P.g = function (i) { return this.F.glas[i]; };
    /* Tiden og reaktionshastigheden i glas i, som de står under glasset */
    P.dt = function (i) { var g = this.g(i); return Math.round((g.r ? g.r.dt : K.dt(g.c, g.h, g.T)) * 10) / 10; };
    P.v = function (i) { return K.vFra(this.dt(i)); };

    P.iGang = function () { return this.F.iGang(); };
    P.opdater = function (dt) {
        this.F.opdater(dt);
        this.ark.saet(this.arkHTML());
    };
    P.helt = function () { this.F.helt(); };

    /* Etiketterne under glasset: tiden, når krydset er væk, og reaktionshastigheden */
    P.underGlas = function (i) {
        var g = this.g(i), ud = [], v = this.vis;
        if (!g || g.tid === null) return ud;
        ud.push({ tekst: "Væk efter " + K.k2(this.dt(i), 1) + " s", id: "dt" + i });
        var vv = v.v && v.v[i];
        if (vv === "?") ud.push({ tekst: "?", spm: true, id: "v" + i });
        else if (vv) ud.push({ tekst: this.v(i) + " µM/s", spm: "ok", id: "v" + i });
        return ud;
    };

    /* ----- Arket: kun de regnestykker, opgaven bruger ----------------------------------------- */
    P.tilfoej = function (k) { if (this.linjer.indexOf(k) < 0) this.linjer.push(k); };
    P.erstat = function (fra, til) { var i = this.linjer.indexOf(fra); if (i >= 0) this.linjer[i] = til; else this.tilfoej(til); };
    P.saetLinjer = function (l) { this.linjer = l.slice(); };
    P.arkHTML = function () {
        var mig = this, h = "";
        function svar(spm, kl, tekst, id) { return spm ? H.tal("spm", "", true, id) : H.tal(kl, tekst, false, id); }
        var L = {
            /* Reaktionsskemaet i kapløbet; svovlet er "?", indtil eleven har svaret */
            skema: function (spm) { return H.linje("Reaktionen i glasset", ["S₂O₃²⁻(aq) + 2 H⁺(aq) →", (spm ? H.tal("spm", "", true, "S") : H.tal("p", "S(s)", false, "S")) + " + SO₂(aq) + H₂O(l)"]); },
            /* Reaktionshastigheden i glas 1 eller 3 */
            v0: function (spm) { return H.linje("Reaktionshastigheden i glas 1", "<i>v</i> = " + H.broek("1500 µM", "Δ<i>t</i>") + " = " + H.broek("1500 µM", K.k2(mig.dt(0), 1) + " s") + " = " + svar(spm, "p", mig.v(0) + " µM/s", "vr")); },
            v2: function (spm) { return H.linje("Reaktionshastigheden i glas 3", "<i>v</i> = " + H.broek("1500 µM", K.k2(mig.dt(2), 1) + " s") + " = " + svar(spm, "p", mig.v(2) + " µM/s", "vr")); },
            /* Blandingen i glas 2 (og glas 1) */
            opskrift: function () { return H.linje("Glas 2 er blandet af", ["20 mL 0,50 M Na₂S₂O₃ og 25 mL vand", "og 5 mL 1,0 M HCl"]); },
            V: function (spm) { return H.linje("Volumenet i glas 2", "20 mL + 25 mL + 5 mL = " + svar(spm, "V", "50 mL", "V")); },
            c: function (spm) { return H.linje("Koncentrationen af thiosulfat i glas 2", "[S₂O₃²⁻] = 0,50 M · " + H.broek("20 mL", "50 mL") + " = " + svar(spm, "c", "0,20 M", "c")); },
            c1: function (spm) { return H.linje("Glas 1 med 0,10 M thiosulfat", "[S₂O₃²⁻] = 0,50 M · " + H.broek(spm ? H.tal("spm", "", true, "V1") : H.tal("V", "10 mL", false, "V1"), "50 mL") + " = 0,10 M"); },
            /* Forudsigelsen på fane 2 */
            dtF: function (spm) { return H.linje("Forventet tid ved 10 °C", "Δ<i>t</i> = " + svar(spm, "p", "40 s", "dtF")); }
        };
        this.linjer.forEach(function (k) {
            var spm = /\?$/.test(k), id = k.replace(/\?$/, "");
            if (L[id]) h += L[id](spm);
        });
        return h;
    };

    /* ----- Steder og klik ----------------------------------------------------------------------- */
    P.sted = function (id) {
        var e = this.F.etiketSted && this.F.etiketSted[id], mm = /^(v|dt)(\d)$/.exec(id || "");
        if (mm) return e || this.F.sted("under" + mm[2]);
        var s = this.F.sted(id);
        if (s) return s;
        return this.motor.domSted(this.ark.find(id));
    };
    P.hvad = function (pt) {
        if (this.iGang()) return null;
        return this.F.hvad(pt, ["syre"]);
    };
    P.klik = function (id) {
        if (id !== "syre") return;
        /* Fri leg: kapløbet køres igen med fyldte glas */
        if (this.F.startet && this.F.ur.stoppet && this.motor && this.motor.erFri()) {
            this.kapGlas(this.kap.glas, this.kap.termo);
        }
        if (!this.F.startet) this.F.haeld();
    };

    P.tegn = function (ctx, tid, over) {
        this.F.tegn(ctx, { syre: over === "syre" });
    };

    NK.SimKap = SimKap;
}());
