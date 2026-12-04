/* =====================================================================
   spil.js - Bundfalds regler, uden tegning

   Et kort er en forklaring, der synker ned gennem glasset. Dens plads er p:
   hvor langt den er naaet fra startpladsen (0) mod bunden (1). Kortet staar
   stille lidt, foer det synker. Bundfaldet vokser for hvert rigtigt svar og
   loefter bunden; tiden til bunden er den samme, for p foelger uret og ikke
   afstanden. Scenen saetter f0 (hvor kortets underkant starter, i andele af
   vaesken fra overfladen til glassets bund), naar kortet er bygget; uden
   scene er f0 0,2.

   En forklaring, der naar bunden, goer vaesken mere uklar. Fem rigtige i
   traek goer den klarere.

   var s = new NK.Spil(ord, { tempo: "roligt" }, rnd);
   s.haendelse = function (type, data) { ... };
   s.start(); s.opdater(dt); s.svar("elektron"); s.afskriv("elektron");

   Haendelser: nyt, hjaelp, loest, forkert, taet, bund, uklar, stime, niveau,
   slut, tabt. Alle tal, der kan skrues paa, staar i NK.Spil.D.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};

    var D = {
        UKLAR_MAKS: 5,          // fem gange paa bunden, og vaesken er for uklar
        BUNDFALD_MAKS: 0.26,    // alle fagord fylder 26 % af vejen fra bunden til overfladen
        HJAELP_VED: 0.5,        // foerste bogstav og stregerne kommer halvvejs nede
        GLID: 0.35,             // s, kortet glider ned i vaesken
        STAAR: 2,               // s, kortet staar stille, foer det synker
        /* Sekunder fra startpladsen til bunden pr. niveau (1 til 8), efter
           at kortet har staaet stille. */
        FALDTID: {
            roligt:  [32, 29, 26, 24, 22, 20, 19, 18],
            normalt: [24, 21, 19, 17, 15, 13.5, 12.5, 11.5],
            hurtigt: [16, 14, 12.5, 11, 10, 9, 8, 7.5]
        },
        SAMTIDIG: [1, 1, 2, 2, 2, 3, 3, 3],   // kort i glasset paa én gang pr. niveau
        ORD_PR_NIVEAU: 4,       // nyt niveau for hver 4 rigtige fagord
        NIVEAU_MAKS: 8,
        POINT_FOER: 100,        // rigtigt, foer hjaelpen kom
        POINT_EFTER: 50,        // rigtigt efter hjaelpen eller med ordbanken
        POINT_STIME: 10,        // bonus pr. rigtigt svar i traek (efter det foerste)
        STIME_MAKS: 10,
        STRAF: 0.05,            // et forkert fagord: kortene synker 5 % af vejen
        STIME_KLAR: 5,          // fem rigtige i traek: guldregn, og vaesken bliver klarere
        FOERSTE_EFTER: 0.7,     // s fra start til det foerste kort
        NY_EFTER: 0.9,          // s fra glasset er tomt, til det naeste kommer
        AFSTAND: 0.3,           // et nyt kort, naar det nyeste er naaet 30 % af vejen
        MELLEM: 2.5,            // og mindst saa mange sekunder efter det forrige
        IGEN_EFTER: 3,          // et fagord, der naaede bunden, kommer igen efter 3 andre
        F0: 0.2
    };

    function Spil(ord, valg, rnd) {
        this.ord = ord;
        this.valg = valg || {};
        this.tempo = D.FALDTID[this.valg.tempo] ? this.valg.tempo : "roligt";
        this.ordbank = !!this.valg.ordbank;
        this.rnd = rnd || Math.random;
        this.data = ord.map(function (o) { return NK.Ord.lav(o.ord); });
        this.baner = 3;
        this.haendelse = function () {};
        this.nulstil();
    }

    Spil.D = D;

    Spil.prototype.nulstil = function () {
        var n = this.ord.length;
        this.koe = NK.Ord.bland(this.ord.map(function (o, i) { return i; }), this.rnd);
        this.aktive = [];
        this.loest = this.ord.map(function () { return false; });
        this.fejl = this.ord.map(function () { return 0; });
        this.antalLoest = 0;
        this.bundfald = 0;        // hvor stor en del af bundfaldet der er faldet til ro (0 til 1)
        this.uklar = 0;
        this.point = 0;
        this.stime = 0;
        this.bedsteStime = 0;
        this.niveau = 1;
        this.tid = 0;
        this.sidstNy = -99;
        this.sidstTom = D.FOERSTE_EFTER - D.NY_EFTER;
        this.status = "klar";
        this.bundKort = null;
        this.naesteId = 1;
        this.n = n;
    };

    Spil.prototype.start = function () {
        this.nulstil();
        this.status = "koerer";
    };

    Spil.prototype.pause = function (til) {
        if (til && this.status === "koerer") this.status = "pause";
        else if (!til && this.status === "pause") this.status = "koerer";
    };

    /* Ordbanken kan slaas til og fra undervejs. Et kort, der har vaeret i
       glasset, mens den var aaben, giver de faa point. */
    Spil.prototype.saetOrdbank = function (til) {
        this.ordbank = !!til;
        this.maerkBank();
    };
    Spil.prototype.maerkBank = function () {
        if (this.ordbank) this.aktive.forEach(function (k) { k.bank = true; });
    };

    Spil.prototype.bund = function () { return 1 - this.bundfald * D.BUNDFALD_MAKS; };
    Spil.prototype.faldtid = function () { return D.FALDTID[this.tempo][this.niveau - 1]; };
    Spil.prototype.samtidig = function () {
        return Math.max(1, Math.min(D.SAMTIDIG[this.niveau - 1], this.baner));
    };
    /* Kortets underkant i andele af vaesken (0 overfladen, 1 glassets bund) */
    Spil.prototype.f = function (k) { return k.f0 + Math.min(1, k.p) * (this.bund() - k.f0); };

    Spil.prototype.frieBaner = function () {
        var brugt = this.aktive.map(function (k) { return k.bane; });
        var frie = [];
        for (var b = 0; b < this.baner; b++) if (brugt.indexOf(b) < 0) frie.push(b);
        return frie;
    };

    Spil.prototype.nytKort = function () {
        var i = this.koe.shift();
        var frie = this.frieBaner();
        var bane = frie.length ? frie[Math.floor(this.rnd() * frie.length)] : 0;
        /* Med ét kort ad gangen falder det gerne naer midten. */
        if (this.samtidig() === 1 && this.baner === 3 && frie.length === 3 && this.rnd() < 0.5) bane = 1;
        var k = {
            id: this.naesteId++, i: i, bane: bane, skub: this.rnd() * 2 - 1,
            f0: D.F0, p: 0, alder: 0, hjaelp: false, bank: this.ordbank
        };
        this.aktive.push(k);
        this.sidstNy = this.tid;
        this.haendelse("nyt", { kort: k });
        return k;
    };

    Spil.prototype.opdater = function (dt) {
        dt = Math.min(dt, 0.1);
        /* Bundfaldet falder til ro, ogsaa naar spillet er slut */
        var maal = this.n ? this.antalLoest / this.n : 0;
        if (this.status !== "pause") this.bundfald += (maal - this.bundfald) * Math.min(1, dt * 1.4);
        if (this.status !== "koerer") return;
        this.tid += dt;

        if (this.koe.length && this.aktive.length < this.samtidig()) {
            var nyeste = this.aktive[this.aktive.length - 1];
            var klar = nyeste ?
                (nyeste.p >= D.AFSTAND && this.tid - this.sidstNy >= D.MELLEM) :
                (this.tid - this.sidstTom >= D.NY_EFTER);
            if (klar) this.nytKort();
        }

        var tid = this.faldtid();
        for (var j = 0; j < this.aktive.length; j++) {
            var k = this.aktive[j];
            k.alder += dt;
            if (k.alder > D.GLID + D.STAAR) k.p += dt / tid;
            if (!k.hjaelp && k.p >= D.HJAELP_VED) {
                k.hjaelp = true;
                this.haendelse("hjaelp", { kort: k });
            }
            if (k.p >= 1) {
                k.p = 1;
                this.status = "bund";
                this.bundKort = k;
                this.stime = 0;
                this.haendelse("bund", { kort: k });
                return;
            }
        }
    };

    Spil.prototype.fjern = function (k) {
        this.aktive.splice(this.aktive.indexOf(k), 1);
        if (!this.aktive.length) this.sidstTom = this.tid;
    };

    /* Elevens svar, mens kortene synker. */
    Spil.prototype.svar = function (tekst) {
        if (this.status !== "koerer") return { ok: false, grund: "status" };
        if (!NK.Ord.norm(tekst)) return { ok: false, grund: "tom" };
        var mulige = this.aktive.map(function (k) { return k.i; });
        var fund = NK.Ord.find(tekst, mulige, this.data);
        if (!fund) {
            /* Taet paa koster ikke noget: ingen kort synker, og rigtige i traek bliver staaende */
            var taet = NK.Ord.taet(tekst, mulige, this.data);
            if (taet) {
                this.haendelse("taet", { tekst: tekst, i: taet.i, vink: taet.vink });
                return { ok: false, grund: "taet" };
            }
            this.stime = 0;
            this.aktive.forEach(function (k) { k.p = Math.min(0.995, k.p + D.STRAF); });
            this.haendelse("forkert", { tekst: tekst });
            return { ok: false, grund: "forkert" };
        }
        var k = this.aktive.filter(function (x) { return x.i === fund.i; })[0];
        this.fjern(k);
        this.loest[k.i] = true;
        this.antalLoest++;
        this.stime++;
        this.bedsteStime = Math.max(this.bedsteStime, this.stime);
        var point = (k.hjaelp || k.bank ? D.POINT_EFTER : D.POINT_FOER) +
            Math.min(this.stime - 1, D.STIME_MAKS) * D.POINT_STIME;
        this.point += point;
        this.haendelse("loest", { kort: k, point: point, maade: fund.maade, stime: this.stime });

        if (this.stime % D.STIME_KLAR === 0) {
            var klarere = this.uklar > 0;
            if (klarere) this.uklar--;
            this.haendelse("stime", { stime: this.stime, klarere: klarere });
        }
        var niveau = Math.min(D.NIVEAU_MAKS, 1 + Math.floor(this.antalLoest / D.ORD_PR_NIVEAU));
        if (niveau !== this.niveau && this.antalLoest < this.n) {
            var foer = this.samtidig();
            this.niveau = niveau;
            this.haendelse("niveau", { niveau: niveau, flere: this.samtidig() > foer, samtidig: this.samtidig() });
        }
        if (this.antalLoest >= this.n) {
            this.status = "slut";
            this.haendelse("slut", this.statistik());
        }
        return { ok: true, kort: k, point: point, maade: fund.maade };
    };

    /* Et kort har naaet bunden. Eleven skriver fagordet af (eller trykker
       Fortsaet i ordbanken), og saa bliver vaesken mere uklar. */
    Spil.prototype.afskriv = function (tekst, udenTekst) {
        if (this.status !== "bund") return false;
        var k = this.bundKort;
        if (!udenTekst && !NK.Ord.find(tekst, [k.i], this.data)) return false;
        this.fjern(k);
        this.bundKort = null;
        this.fejl[k.i]++;
        this.koe.splice(Math.min(D.IGEN_EFTER, this.koe.length), 0, k.i);
        this.uklar++;
        this.haendelse("uklar", { uklar: this.uklar, kort: k });
        if (this.uklar >= D.UKLAR_MAKS) {
            this.status = "tabt";
            this.haendelse("tabt", this.statistik());
        } else {
            this.status = "koerer";
        }
        return true;
    };

    Spil.prototype.statistik = function () {
        var self = this;
        var drillere = [];
        this.fejl.forEach(function (f, i) { if (f) drillere.push(i); });
        return {
            point: this.point,
            loest: this.antalLoest,
            ialt: this.n,
            foersteGang: this.loest.filter(function (l, i) { return l && !self.fejl[i]; }).length,
            drillere: drillere,
            uklar: this.uklar,
            bedsteStime: this.bedsteStime,
            stjerner: this.status === "slut" ? (this.uklar === 0 ? 3 : (this.uklar <= 2 ? 2 : 1)) : 0
        };
    };

    NK.Spil = Spil;
}());
