/* =====================================================================
   sim_spil.js - fane 5 Highscore: Navne på tid (R26)

   Runde T33 (8. dec. 2026). Et molekyle staar stort paa arket, og under
   det er tre navne. Klikket er svaret (R9). Hver anden runde er molekylet
   en zigzagformel. De forkerte navne er typiske fejl: C i COOH-gruppen er
   ikke talt med, kaeden er talt én for lang eller kort, endelsen passer
   ikke til gruppen, eller tallet i navnet er forkert.

   Niels 8. dec. 2026: "er der et tilpas stort repertoire af molekyler ...
   Kan man eventuelt lave de sidste 2 som ekstra svære?" Der er 36 stoffer
   (8 alkaner, 20 alkoholer, 8 syrer), hver som stregformel eller
   zigzagformel, og en alkohol staar tilfaeldigt med OH-gruppen til
   hoejre eller venstre. Runde 9 og 10 er ekstra svaere: en alkohol med 5-8
   carbonatomer og OH-gruppen inde i kaeden. De forkerte navne er talt fra
   den forkerte ende (hexan-5-ol for hexan-2-ol) og en kaede, der er talt
   én for kort eller lang.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F, D = NK.Data, Fo = NK.Formel;
    var PAPIR = { x: 60, y: 6, b: 1080, h: 360 };
    var FELT = { x: 220, y: 20, b: 760, h: 196 };
    var PLADE = { y: 246, b: 290, h: 84, x: [135, 455, 775] };

    /* Stofferne i spillet: alle de organiske stoffer, eleven kan bygge */
    var STOFFER = D.alle().filter(function (s) { return s.organisk && s.C >= 1; });

    function navn(g, n, i) {
        if (n < 0 || n > D.maksN(g)) return null;
        if (g === "COOH" && n + 1 < 1) return null;
        if (g !== "COOH" && n < 1) return null;
        return D.stof(g, n, i).navn;
    }

    /* To forkerte navne: én fejl i antallet og én i gruppen eller tallet */
    function fejl(s) {
        var tal = [], gruppe = [];
        if (s.g === "COOH") {
            tal.push(navn("COOH", s.n - 1), navn("COOH", s.n + 1));
            gruppe.push(navn("OH", s.C), navn("H", s.C));
        } else if (s.g === "OH") {
            tal.push(navn("OH", s.n - 1), navn("OH", s.n + 1));
            if (s.C >= 3) gruppe.push(s.nr === 1 ? navn("OH", s.n, 1) : navn("OH", s.n));
            gruppe.push(navn("COOH", s.n - 1), navn("H", s.n));
        } else {
            tal.push(navn("H", s.n - 1), navn("H", s.n + 1));
            gruppe.push(navn("OH", s.n), navn("COOH", s.n - 1));
        }
        function en(liste) {
            liste = liste.filter(function (x) { return x && x !== s.navn; });
            return liste[Math.floor(Math.random() * liste.length)];
        }
        var a = en(tal), b = en(gruppe);
        if (!a || a === b) a = en(gruppe.concat(tal).filter(function (x) { return x !== b; }));
        return [a, b];
    }
    /* De ekstra svaere: OH inde i en lang kaede og ikke i midten, saa enden betyder noget */
    var SVAERE = STOFFER.filter(function (s) { return s.g === "OH" && s.C >= 5 && s.nr >= 2 && 2 * s.nr !== s.C + 1; });
    function svaerFejl(s) {
        var forkertEnde = D.STAMME[s.C] + "an-" + (s.C + 1 - s.nr) + "-ol";
        var kort = s.C - 1 >= s.nr * 2 - 1 ? D.STAMME[s.C - 1] + "an-" + s.nr + "-ol" : null;
        var lang = s.C + 1 <= 8 ? D.STAMME[s.C + 1] + "an-" + s.nr + "-ol" : null;
        var tal = [kort, lang].filter(Boolean);
        return [forkertEnde, tal[Math.floor(Math.random() * tal.length)]];
    }
    /* Samme stof med OH-gruppen i den anden side (et nyt billede af det samme navn) */
    function spejl(s) {
        if (s.g !== "OH" || s.n < 3) return s;
        var i = s.i !== undefined ? s.i : s.n - 1;
        return D.stof("OH", s.n, s.n - 1 - i);
    }
    SimSpil.fejl = fejl;
    SimSpil.svaerFejl = svaerFejl;
    SimSpil.STOFFER = STOFFER;
    SimSpil.SVAERE = SVAERE;
    SimSpil.SVAER_FRA = 8;      /* runde 9 og 10 (nr. 8 og 9) */

    function SimSpil() {
        this.bordY = 372;
        this.nulstil(0, null, {});
    }
    var P = SimSpil.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.runde = null;
        this.pop = null;
        this.hist = [];
    };
    P.iGang = function () { return false; };
    P.opdater = function (dt) {
        if (this.pop !== null) { this.pop += dt; if (this.pop > 0.6) this.pop = null; }
    };

    /* ----- Spillet ---------------------------------------------------------------------------- */
    P.spilKlar = function () { this.runde = null; this.hist = []; };
    P.spilNy = function (nr) {
        if (nr === 0) this.hist = [];
        var mig = this, svaer = nr >= SimSpil.SVAER_FRA;
        /* Gruppen gaar paa skift (alkoholer, syrer og alkaner), stoffet er tilfaeldigt */
        var g = ["OH", "COOH", "OH", "H", "COOH", "OH", "H", "COOH"][nr % 8];
        var kand = (svaer ? SVAERE : STOFFER.filter(function (s) { return s.g === g; }))
            .filter(function (s) { return mig.hist.indexOf(s.id) < 0; });
        var s = kand[Math.floor(Math.random() * kand.length)];
        this.hist.push(s.id);
        if (Math.random() < 0.5) s = spejl(s);
        var svar = [s.navn].concat(svaer ? svaerFejl(s) : fejl(s)), orden = NK.bland([0, 1, 2]);
        this.runde = { stof: s, stil: nr % 2 ? "zigzag" : "alle", svaer: svaer, svar: orden.map(function (i) { return { t: svar[i], ok: i === 0 }; }), valgt: -1 };
        this.pop = 0;
    };
    P.spilSpm = function () { return this.runde ? (this.runde.svaer ? "Ekstra svær. Hvad hedder stoffet?" : "Hvad hedder stoffet?") : ""; };

    /* Forklaringen efter svaret */
    P.forklaring = function () {
        var s = this.runde.stof, t = "Stoffet hedder " + s.navn + ".";
        if (s.g === "COOH") t += " C i COOH-gruppen tæller med, så syren har " + s.C + (s.C === 1 ? " carbonatom." : " carbonatomer.");
        else if (s.g === "OH" && s.C >= 3) t += " OH-gruppen sidder på carbonatom " + s.nr + ", talt fra den ende, den sidder nærmest.";
        else t += " Det har " + s.C + (s.C === 1 ? " carbonatom." : " carbonatomer.");
        return t;
    };

    P.pladeKasse = function (i) { return { x: PLADE.x[i], y: PLADE.y, b: PLADE.b, h: PLADE.h }; };
    P.hvad = function (pt) {
        if (!this.runde) return null;
        for (var i = 0; i < 3; i++) if (H.inde(pt, this.pladeKasse(i))) return "svar-" + i;
        return null;
    };
    P.klik = function (id) {
        var r = this.runde;
        if (!r || !/^svar-\d$/.test(id || "") || r.valgt >= 0) return;
        var i = +id.slice(5);
        r.valgt = i;
        if (this.motor) this.motor.spilSvar(r.svar[i].ok, this.forklaring());
    };
    P.sted = function (id) {
        var m = /^svar-(\d)$/.exec(id || "");
        return m ? this.pladeKasse(+m[1]) : null;
    };

    /* ----- Tegningen ------------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        var r = this.runde, mig = this;
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        if (!r) {
            H.tekst(ctx, "Ti molekyler. Klik på det rigtige navn.", 600, 120, 24, F.MAT, "center", "500");
            for (var k = 0; k < 3; k++) { var pk = this.pladeKasse(k); H.stiplet(ctx, pk.x, pk.y, pk.b, pk.h, null, true); }
            return;
        }
        var s = this.pop !== null ? NK.pop(Math.min(1, this.pop / 0.4)) : 1, cx = FELT.x + FELT.b / 2, cy = FELT.y + FELT.h / 2;
        ctx.save();
        ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
        Fo.tegn(ctx, r.stof, FELT, { stil: r.stil, maksSkala: r.stil === "zigzag" ? 58 : 40 });
        ctx.restore();
        r.svar.forEach(function (x, i) {
            var k = mig.pladeKasse(i), valgt = r.valgt === i, vis = r.valgt >= 0;
            var bg = "#ffffff", kant = "#c9cdd4";
            if (vis && x.ok) { bg = F.GROEN_L; kant = F.GROEN; }
            else if (valgt && !x.ok) { bg = "#fde2df"; kant = "#c0392b"; }
            else if (over === "svar-" + i) kant = "rgba(242, 197, 61, 0.95)";
            ctx.save();
            ctx.fillStyle = bg;
            H.rundt(ctx, k.x, k.y, k.b, k.h, 12);
            ctx.fill();
            ctx.strokeStyle = kant;
            ctx.lineWidth = over === "svar-" + i || (vis && (x.ok || valgt)) ? 3.5 : 2;
            ctx.stroke();
            ctx.restore();
            var px = H.passer(ctx, x.t, k.b - 24, "600", 30, 18);
            H.tekst(ctx, x.t, k.x + k.b / 2, k.y + k.h / 2 + 1, px, F.TEKST, "center", "600");
        });
    };

    NK.SimSpil = SimSpil;
}());
