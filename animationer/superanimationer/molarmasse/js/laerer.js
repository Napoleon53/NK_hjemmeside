/* =====================================================================
   laerer.js - Kemichael ved vaegten, skaalvaegten og flaskerne

   Selve figuren (gang, arm, ansigt, tale, kaffen og klik paa ham) staar
   i ../../v2/kemichael/kemichael.js. Den er bygget til et fast tegnebord
   paa 1000 x 600 enheder. Denne animation har intet fast tegnebord, saa
   laereren tegnes skaleret efter laerredets hoejde (laererLaerredSkala),
   som i sc1.2 og sc2.3.

   Hver fane kobles paa for sig og skal have:
     this.tid              et ur, der altid gaar (sekunder)
     this.L                laerredet
     laererPladsPx()       hvor laereren stiller sig, i pixels fra venstre

   Scener (praesentationen er taget ud ved den lette gennemgang
   10. dec. 2026; resten er som foer):
     niveau    fane 1 og 3: alle tolv stoffer eller flasker er loest
     slut      fane 2: en runde med ni rigtige af ni
   Brugerens regel 4. nov. 2026: han kommer kun ind af sig selv, naar
   noget er helt gennemfoert, eller naar eleven goer noget vildt. Rosen
   efter hvert niveau og kommentaren efter hver runde er taget ud.
   Kaffekoppen er skjult (../kemichael/superanimation.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemichael;
    if (!K) return;

    NK.Scene = NK.Scene || { BREDDE: 1000, HOEJDE: 600, ANKER: {} };
    Object.keys(K.ANKER).forEach(function (navn) { NK.Scene.ANKER[navn] = K.ANKER[navn]; });

    var UDE = K.UDE, HAENGER = K.HAENGER;

    function kobl(P, valg) {
        K.paa(P, valg);

        P.aendret = function () {};

        P.laererLaerredSkala = function () {
            return NK.klamp(this.L.h / 600 * 0.92, 0.45, 1.25);
        };

        /* Tegnes til sidst, ovenpaa alt andet paa laerredet. */
        P.laererTegnOver = function (ctx) {
            var L = this.laerer;
            if (!L || (L.x < UDE + 40 && !L.scene && L.taleAlfa < 0.01)) return;
            var s = this.laererLaerredSkala();
            NK.Scene.BREDDE = this.L.b / s;
            ctx.save();
            ctx.scale(s, s);
            this.tegnLaerer(ctx, this.tid);
            ctx.restore();
        };

        /* Musen i pixels: er den over laereren? */
        P.laererUnder = function (px, py) {
            if (!this.laerer || !this.overLaerer) return false;
            var s = this.laererLaerredSkala();
            return !!this.overLaerer({ x: px / s, y: py / s });
        };

        /* Et klik i pixels: true, hvis det ramte laereren. */
        P.laererKlik = function (px, py) {
            if (!this.laererUnder(px, py)) return false;
            return this.klikLaerer();
        };

        /* Aldrig saa langt ude, at han staar halvt uden for billedet */
        P.laererPlads = function () {
            return Math.max(150, this.laererPladsPx() / this.laererLaerredSkala());
        };
    }

    function replikTid(tekst) { return K.taleTid(tekst) + 0.4; }

    /* Toer ros: han loefter fingeren, nikker og siger replikken */
    function rosTrin(P, replik) {
        return [
            { udtryk: { vrede: 0, humoer: 0.8, roed: 0, skeptisk: 0, briller: 0 } },
            { gaa: P.laererPlads },
            { tid: 0.3 },
            { arm: 0.3, tid: 0.5 },
            { sig: replik, vis: replikTid(replik), tid: replikTid(replik),
              hver: function (t) { this.laerer.nik = Math.sin(t * Math.PI * 3) * 4; } },
            { kald: function () { this.laerer.nik = 0; } },
            { arm: HAENGER, tid: 0.4 }
        ].concat(K.ros(), [
            { taleFaerdig: true },
            { gaa: UDE }
        ]);
    }

    function kaffeValg(pos) {
        return {
            kaffeX: function () {
                var lay = this.lay;
                return lay ? lay.kop.x / this.laererLaerredSkala() - 150 * pos : 700;
            },
            kaffeArm: function () {
                var lay = this.lay, s = this.laererLaerredSkala();
                return lay ? this.pegVinkel(lay.kop.x / s, (lay.kop.y - 24) / s) : 2;
            }
        };
    }

    /* ----- Fane 1: vaegten ---------------------------------------------------- */
    var PV = NK.SimVaegt.prototype;
    var vv = kaffeValg(1);
    vv.fredet = ["niveau"];
    kobl(PV, vv);

    PV.laererPladsPx = function () {
        return this.lay ? Math.max(90, this.lay.kop.x - 110) : 250;
    };

    /* Kun naar alle tolv stoffer er vejet (alt), ikke efter hvert niveau */
    PV.laererNiveau = function (niveau, alt) {
        if (!this.laerer || !alt) return;
        this.laererKoer("niveau", rosTrin(PV, D.VAEGT_FAERDIG), false);
    };

    /* ----- Fane 2: skaalvaegten ------------------------------------------------- */
    var PS = NK.SimSkaal.prototype;
    kobl(PS, { fredet: ["slut"] });

    PS.laererPladsPx = function () {
        return this.lay ? Math.max(90, this.lay.v.x - this.lay.v.L - 150) : 150;
    };

    /* Kun efter en runde med alle par rigtige */
    PS.laererSlut = function (point) {
        if (!this.laerer || !this.runde || point < this.runde.length) return;
        var replik = D.RUNDE_FULDT;
        this.laererKoer("slut", [
            { udtryk: { vrede: 0, humoer: 0.8, roed: 0 } },
            { gaa: PS.laererPlads },
            { tid: 0.3 },
            { sig: replik, vis: replikTid(replik), tid: replikTid(replik) }
        ].concat(K.ros(), [
            { taleFaerdig: true },
            { gaa: UDE }
        ]), false);
    };

    /* ----- Fane 3: ukendt stof --------------------------------------------------- */
    var PU = NK.SimUkendt.prototype;
    var vu = kaffeValg(1);
    vu.fredet = ["niveau"];
    kobl(PU, vu);

    PU.laererPladsPx = function () {
        return this.lay ? Math.max(90, this.lay.flaske.x - this.lay.flaskeB / 2 - 90) : 150;
    };

    /* Kun naar alle tolv flasker har faaet etiket (alt) */
    PU.laererNiveau = function (niveau, alt) {
        if (!this.laerer || !alt) return;
        this.laererKoer("niveau", rosTrin(PU, D.GAADER_FAERDIG), false);
    };
}());
