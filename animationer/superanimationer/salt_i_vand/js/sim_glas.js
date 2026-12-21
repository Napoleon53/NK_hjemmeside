/* =====================================================================
   sim_glas.js - fane 2 (Let og tungt) og fane 3 (Varmt og koldt)

   Runde T32 (8. dec. 2026, generation 3) paa faelles/opgavemotor.js.
   Til venstre en krukke med saltet og et baegerglas med 100 mL vand med
   en etiket paa glasset (Tilsat, Opløst, Bundfald). Et klik paa krukken
   giver en skefuld paa 8 g (Niels 8. dec. 2026: "5-8 gram pr skefuld"; 5 x 8 g = 40 g giver det foerste bundfald af NaCl). Paa fane 3 staar glasset paa en varmeplade
   med − og + og et termometer.

   Til hoejre et lyst papir, der skifter efter opgaven:
     tavle   fane 2: hvor meget 100 mL vand hoejst kan opløse ved 20 °C,
             og om saltet er let- eller tungtopløseligt (Kemibogen C 2.4)
     hylder  fane 2: krukkerne traekkes op paa den rigtige hylde
     kurve   fane 3: opløselighedskurven (KNO₃ og NaCl)

   Tegnekoden til glasset, skeen og kurven er den samme som i anden
   generation (git foer 8. dec. 2026, js/sim_maetning.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.Tegn;
    var S = NK.Sprites;

    var BORD = 372;
    var LEX = "'Lexend', 'Segoe UI', sans-serif";
    var PAPIR = "#fbfaf6", PAPIR_KANT = "#d9d4c6";
    var BLAEK = "#1d2433", BLAEK_SVAG = "#4a5160";
    var FARVE_KURVE = "#2a76ac", FARVE_KURVE2 = "#5d7f3a";
    var FARVE_TILSAT = "#b87d00";
    var FARVE_GITTER = "#e7e3d8";
    var FARVE_AKSE = "#8f897b";
    var GUL = "rgba(214, 160, 20, 0.95)";
    var MAX_PRIKKER = 34, PRIK_GRAM = 40;
    var SKEFULD = 8;
    var KURVE_SEK = 1.8;                             /* saa lang tid tager det at tegne en ny kurve ind */
    var FRI_SALTE = ["NaCl", "KNO3", "CaCl2", "CuSO4", "CaCO3", "AgCl"];

    var KRUKKE = { x: 40, y: BORD - 139, b: 108, h: 139 };
    var SG = 1;                                      /* glassets skala (fotoet er 200 enheder bredt) */
    var HOEJRE = { x: 470, y: 8, b: 718, h: 360 };   /* papiret til hoejre */

    /* "36 g", "0,0014 g", "0,00015 g" */
    function gramKort(v) {
        if (v === 0) return "0 g";
        if (v >= 10) return NK.tal(v, v % 1 === 0 ? 0 : 1) + " g";
        if (v >= 1) return NK.tal(v, 1) + " g";
        var d = Math.max(2, 1 - Math.floor(Math.log(v) / Math.LN10));
        return NK.tal(v, d) + " g";
    }
    NK.gramKort = gramKort;

    function papir(ctx, x, y, b, h) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
        NK.rundtRekt(ctx, x, y, b, h, 10);
        ctx.fillStyle = PAPIR;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = PAPIR_KANT;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }
    function spmBoks(ctx, x, y, b, h, aktiv) {
        ctx.save();
        ctx.strokeStyle = aktiv ? GUL : "rgba(74, 81, 96, 0.45)";
        ctx.setLineDash(aktiv ? [] : [5, 4]);
        ctx.lineWidth = aktiv ? 2.6 : 1.5;
        NK.rundtRekt(ctx, x, y, b, h, 6);
        ctx.stroke();
        ctx.restore();
        NK.tekst(ctx, "?", x + b / 2, y + h / 2 + 1, { justering: "center", linje: "middle", farve: BLAEK, font: "600 " + Math.round(h * 0.62) + "px " + LEX });
    }
    function ramme(ctx, x, y, b, h) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.6)";
        ctx.lineWidth = 3;
        NK.rundtRekt(ctx, x - 2, y - 4, b + 4, h + 6, 10);
        ctx.stroke();
        ctx.restore();
    }
    function inde(pt, r) { return pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h; }

    function SimGlas(fane) {
        this.fane = fane;                 /* "let" (fane 2) eller "varm" (fane 3) */
        this.bordY = BORD;
        this.tid = 0;
        this.nulstil(0, null, {});
    }
    NK.SimGlas = SimGlas;
    var P = SimGlas.prototype;

    /* ----- Motorens indgang ----------------------------------------------- */
    P.nulstil = function (nr, tal, o) {
        o = o || {};
        this.o = o;
        this.fri = false;
        this.salt = D.salt(o.salt || (this.fane === "varm" ? "KNO3" : "NaCl"));
        this.plade = this.fane === "varm";
        this.temp = o.temp === undefined ? 20 : o.temp;
        this.visTemp = this.temp;
        this.tilsat = o.tilsat || 0;
        this.krukkeVis = o.krukke !== false && !o.hylder;
        this.glasVis = !o.hylder;
        this.skjul = {};
        (o.skjul || []).forEach(function (k) { this.skjul[k] = true; }, this);
        this.etiketAktiv = null;
        this.haeld = null;
        this.korn = [];
        this.prikker = [];
        this.prikUr = 0;
        this.bunke = 0;
        this.knapAktiv = null;            /* "minus" eller "plus" lyser kort efter et klik */
        this.knapUr = 0;
        /* Papiret til hoejre */
        this.visning = o.hylder ? "hylder" : (o.kurver ? "kurve" : (o.tavle ? "tavle" : null));
        this.raekker = (o.tavle || []).map(function (r) { return { id: r.id, g: r.g === undefined ? null : r.g, type: r.type || null }; });
        this.graenseVis = !!o.graense;
        this.tavleAktiv = null;
        this.kurver = (o.kurver || []).slice();
        this.markT = null;               /* et "?" paa kurven ved denne temperatur */
        this.kurveKnap = false;          /* knappen "+ NaCl" paa papiret (opgave 2 paa fane 3) */
        this.kurveFrem = {};             /* kurver, der er ved at blive tegnet ind: id -> 0-1 */
        this.aflaest = [];               /* aflaesninger, der er svaret paa: { salt, t } */
        this.visTilsatLinje = !!o.tilsatLinje;
        this.krukker = null;
        if (o.hylder) this.bygHylder(o.hylder);
        this.bunke = this.bunkeHoejde(this.bundfald());
        this.fyldPrikker();
    };

    P.friStart = function () {
        this.nulstil(0, null, { salt: this.fane === "varm" ? "KNO3" : "NaCl", kurver: this.fane === "varm" ? ["KNO3"] : null, tilsatLinje: true });
        this.fri = true;
    };

    P.iGang = function () {
        return !!this.haeld || this.korn.length > 0 || Math.abs(this.visTemp - this.temp) > 0.3 ||
            (this.krukker && this.krukker.some(function (k) { return k.glid; })) ||
            Object.keys(this.kurveFrem).some(function (id) { return this.kurveFrem[id] < 1; }, this);
    };

    P.graense = function () { return D.oploeselighed(this.salt, this.visTemp); };
    P.oploest = function () { return Math.min(this.tilsat, this.graense()); };
    P.bundfald = function () { return Math.max(0, this.tilsat - this.graense()); };

    P.klik = function (id) {
        if (id === "krukke") this.skefuld();
        else if (id === "minus") this.skiftTemp(-10);
        else if (id === "plus") this.skiftTemp(10);
        else if (id === "toem") { this.tilsat = 0; this.korn = []; }
        else if (id === "kurve-NaCl") {
            /* Eleven tegner selv NaCl-kurven ind (Niels 8. dec. 2026: det var
               forvirrende, at den pludselig dukkede op paa grafen) */
            if (this.kurver.indexOf("NaCl") < 0) this.kurver.push("NaCl");
            this.kurveFrem.NaCl = 0;
            this.kurveKnap = false;
        }
        else if (/^salt-/.test(id)) {
            this.salt = D.salt(id.slice(5));
            this.tilsat = 0;
            this.korn = [];
            if (this.fane === "varm") this.kurver = [this.salt.id];
        }
    };

    P.skefuld = function () {
        if (this.haeld) return;
        this.haeld = { tid: 0 };
        var mig = this;
        for (var i = 0; i < 14; i++) {
            this.korn.push({ vent: 0.55 + i * 0.012, x: 0, y: 0, vx: 0, fart: 0, drej: i, str: 2.6 + (i % 3), spredning: (i % 7) / 3 - 1 });
        }
        window.setTimeout(function () { void mig; }, 0);
    };
    P.skiftTemp = function (d) {
        this.temp = NK.klamp(Math.round((this.temp + d) / 10) * 10, 0, 100);
        this.knapAktiv = d < 0 ? "minus" : "plus";
        this.knapUr = 0.4;
    };

    /* ----- Glassets maal ----------------------------------------------------- */
    P.glas = function () {
        var MB = S.MAAL.baegerglas, MP = S.MAAL.varmeplade, MT = S.MAAL.termometer;
        var g = {};
        g.s = SG;
        g.bw = MB.b * SG;
        g.x = 211;
        if (this.plade) {
            g.pladeB = g.bw * 1.2;
            g.pladeH = g.pladeB * MP.h / MP.b;
            g.pladeY = BORD - g.pladeH;
            g.pladeX = g.x + g.bw / 2 - g.pladeB / 2;
            g.y = g.pladeY - (MB.fod - 3) * SG;
        } else {
            g.y = BORD - (MB.fod - 1) * SG;
        }
        g.glasX = g.x + MB.indV * SG;
        g.glasB = (MB.indH - MB.indV) * SG;
        g.bund = g.y + MB.bund * SG;
        g.overflade = g.y + MB.ml100 * SG;
        g.hjoerne = 14 * SG;
        g.termoH = (MB.bund - 6 + 14) * SG;
        g.termoB = g.termoH * MT.b / MT.h;
        g.termoX = g.x + 152 * SG - g.termoB / 2;
        g.termoY = g.y - 14 * SG;
        g.etiket = { x: 8, y: KRUKKE.y - 90, b: 140, h: 86 };   /* over krukken, saa skalaen og ionerne ses */
        /* Skeen hviler over glasset og haelder ind fra venstre */
        g.spatelPX = g.glasX - 6;
        g.spatelPY = g.y - 22;
        g.spatelB = 122;
        return g;
    };

    /* ----- Hvad er under musen, og hvor staar tingene ---------------------------- */
    function chip(i) { return { x: HOEJRE.x - 112 + (i % 2) * 0, y: 0, b: 0, h: 0, i: i }; }
    void chip;
    function friChip(i) { return { x: 8 + (i % 2) * 74, y: 10 + Math.floor(i / 2) * 34, b: 68, h: 28 }; }

    P.knapper = function () {
        var g = this.glas();
        if (!this.plade) return null;
        var kv = T.pladeKnap(g.pladeX, g.pladeY, g.pladeB, "varme"), kr = T.pladeKnap(g.pladeX, g.pladeY, g.pladeB, "roer");
        var r = kv.r * 1.35;
        return { minus: { x: kv.x, y: kv.y, r: r }, plus: { x: kr.x, y: kr.y, r: r }, vis: { x: (kv.x + kr.x) / 2, y: kv.y } };
    };

    P.hvad = function (pt) {
        if (this.krukker) {
            for (var i = this.krukker.length - 1; i >= 0; i--) {
                var k = this.krukker[i];
                if (!k.paaHylde && inde(pt, { x: k.x, y: k.y, b: k.b, h: k.h })) return "krukke-" + i;
            }
            return null;
        }
        if (this.fri) {
            for (var j = 0; j < FRI_SALTE.length; j++) if (inde(pt, friChip(j))) return "salt-" + FRI_SALTE[j];
            if (inde(pt, this.sted("toem"))) return "toem";
        }
        var kn = this.knapper();
        if (kn) {
            if (Math.hypot(pt.x - kn.minus.x, pt.y - kn.minus.y) <= kn.minus.r + 6) return "minus";
            if (Math.hypot(pt.x - kn.plus.x, pt.y - kn.plus.y) <= kn.plus.r + 6) return "plus";
        }
        if (this.kurveKnap && this.visning === "kurve" && inde(pt, this.sted("kurve-NaCl"))) return "kurve-NaCl";
        if (this.krukkeVis && inde(pt, KRUKKE)) return "krukke";
        return null;
    };

    P.sted = function (id) {
        var g = this.glas(), kn = this.knapper();
        if (id === "krukke") return { x: KRUKKE.x, y: KRUKKE.y, b: KRUKKE.b, h: KRUKKE.h, side: "over" };
        if ((id === "minus" || id === "plus") && kn) {
            var k = kn[id];
            return { x: k.x - k.r - 2, y: k.y - k.r - 2, b: 2 * k.r + 4, h: 2 * k.r + 4, side: "over" };
        }
        if (id === "toem") return { x: 8, y: 10 + 3 * 34, b: 142, h: 28 };
        if (id === "kurve-NaCl") return { x: HOEJRE.x + HOEJRE.b - 126, y: HOEJRE.y + 12, b: 110, h: 32, side: "venstre" };
        var e = g.etiket;
        if (id === "etiket-oploest") return { x: e.x + e.b - 62, y: e.y + 44, b: 56, h: 20 };
        if (id === "etiket-bundfald") return { x: e.x + e.b - 62, y: e.y + 64, b: 56, h: 20 };
        var m = /^raekke-(.+)$/.exec(id);
        if (m) {
            var t = this.tavleCelle(m[1], "g");
            return t;
        }
        m = /^type-(.+)$/.exec(id);
        if (m) return this.tavleCelle(m[1], "type");
        if (id === "kurve-maerke" && this.markT !== null) {
            var gr = this.grafMaal(), p = gr.punkt(this.kurver[0], this.markT);
            return { x: p.x - 16, y: p.y - 16, b: 32, h: 32 };
        }
        m = /^hylde-(let|tung)$/.exec(id);
        if (m) return this.hylde(m[1]);
        return null;
    };

    /* ----- Fane 2: hylderne ------------------------------------------------------ */
    var KB = 84, KH = 108;
    P.bygHylder = function (liste) {
        this.krukker = liste.map(function (id, i) {
            var x = 18 + i * 104, y = BORD - KH;
            return { id: id, salt: D.salt(id), x: x, y: y, hx: x, hy: y, b: KB, h: KH, paaHylde: null, glid: null };
        });
    };
    P.hylde = function (slags) {
        var b = (HOEJRE.b - 24) / 2;
        return { x: HOEJRE.x + (slags === "let" ? 0 : b + 24), y: 30, b: b, h: 250 };
    };
    P.traekkes = function (id) { return !!this.krukker && /^krukke-\d$/.test(id); };
    P.grib = function (id, pt) {
        var k = this.krukker[+id.slice(7)];
        k.dx = pt.x - k.x; k.dy = pt.y - k.y;
        k.glid = null;
        this.loeftet = k;
    };
    P.flyt = function (id, pt) {
        var k = this.krukker[+id.slice(7)];
        k.x = pt.x - k.dx; k.y = pt.y - k.dy;
    };
    P.slip = function (id) {
        var k = this.krukker[+id.slice(7)];
        this.loeftet = null;
        var midt = { x: k.x + k.b / 2, y: k.y + k.h / 2 };
        var paa = inde(midt, this.hylde("let")) ? "let" : (inde(midt, this.hylde("tung")) ? "tung" : null);
        var rigtig = D.erTung(k.salt) ? "tung" : "let";
        if (paa === rigtig) {
            var h = this.hylde(paa), plads = this.krukker.filter(function (a) { return a.paaHylde === paa; }).length;
            k.paaHylde = paa;
            k.glid = { fx: k.x, fy: k.y, tx: h.x + 30 + plads * (KB + 26), ty: h.y + h.h - KH - 22, t: 0 };
            return;
        }
        k.glid = { fx: k.x, fy: k.y, tx: k.hx, ty: k.hy, t: 0 };
        if (paa && this.motor) {
            var g = gramKort(D.oploeselighed(k.salt, 20));
            this.motor.fejl(paa === "let"
                ? "100 mL vand kan kun opløse " + g + " " + k.salt.formel + ". Det er under 2 g."
                : "100 mL vand kan opløse " + g + " " + k.salt.formel + ". Det er over 2 g.");
        }
    };
    P.alleSorteret = function () { return !!this.krukker && this.krukker.every(function (k) { return k.paaHylde && !k.glid; }); };
    P.springSorteret = function () {
        var mig = this;
        if (!this.krukker) return;
        var tael = { let: 0, tung: 0 };
        this.krukker.forEach(function (k) {
            var paa = D.erTung(k.salt) ? "tung" : "let", h = mig.hylde(paa);
            k.paaHylde = paa;
            k.glid = null;
            k.x = h.x + 30 + tael[paa] * (KB + 26);
            k.y = h.y + h.h - KH - 22;
            tael[paa]++;
        });
    };

    /* ----- Opdatering --------------------------------------------------------- */
    function blod(t) { return t * t * (3 - 2 * t); }
    P.spatelVinkel = function () {
        var hvile = -0.06, maks = 0.4;
        if (!this.haeld) return hvile;
        var t = this.haeld.tid - 0.35;
        if (t < 0) return hvile;
        if (t < 0.18) return hvile + (maks - hvile) * blod(t / 0.18);
        if (t < 0.58) return maks;
        if (t < 0.92) return maks - (maks - hvile) * blod((t - 0.58) / 0.34);
        return hvile;
    };
    P.spatelSpids = function (g) {
        var MS = S.MAAL.spatel, a = this.spatelVinkel();
        var laengde = (MS.skaftX - MS.spidsX) * g.spatelB / MS.b;
        return { x: g.spatelPX + laengde * Math.cos(a), y: g.spatelPY + laengde * Math.sin(a) };
    };

    P.opdater = function (dt) {
        var i, g = this.glas();
        this.tid += dt;
        for (var kid in this.kurveFrem) {
            if (Object.prototype.hasOwnProperty.call(this.kurveFrem, kid)) this.kurveFrem[kid] = Math.min(1, this.kurveFrem[kid] + dt / KURVE_SEK);
        }
        this.visTemp = NK.mod(this.visTemp, this.temp, 2.2, dt);
        if (Math.abs(this.visTemp - this.temp) < 0.3) this.visTemp = this.temp;
        if (this.knapUr > 0) { this.knapUr -= dt; if (this.knapUr <= 0) this.knapAktiv = null; }

        if (this.haeld) {
            this.haeld.tid += dt;
            if (this.haeld.tid > 0.6 && !this.haeld.lagt) { this.haeld.lagt = true; this.tilsat += SKEFULD; }
            if (this.haeld.tid > 1.35) this.haeld = null;
        }
        for (i = this.korn.length - 1; i >= 0; i--) {
            var k = this.korn[i];
            if (k.vent > 0) {
                k.vent -= dt;
                if (k.vent <= 0) {
                    var sp = this.spatelSpids(g);
                    k.x = sp.x + k.spredning * 8;
                    k.y = sp.y;
                    k.vx = k.spredning * 26;
                    k.fart = 20;
                }
                continue;
            }
            k.fart += 900 * dt;
            if (k.y > g.overflade) k.fart = Math.min(k.fart, 130);
            k.y += k.fart * dt;
            k.x += k.vx * dt;
            k.drej += dt * 3;
            if (k.y > g.bund - 6 - this.bunke) this.korn.splice(i, 1);
        }

        /* Ionprikkerne foelger den opløste maengde, én ad gangen */
        var maal = Math.round(NK.klamp(this.oploest() / PRIK_GRAM, 0, 1) * MAX_PRIKKER);
        if (this.oploest() > 0 && maal === 0) maal = 1;
        this.prikUr += dt;
        if (this.prikUr > 0.05) {
            this.prikUr = 0;
            if (this.prikker.length < maal) this.prikker.push(this.nyPrik(g));
            else if (this.prikker.length > maal) this.prikker.pop();
        }
        var venstre = g.glasX + 12, hoejre = g.termoX - 10;
        for (i = 0; i < this.prikker.length; i++) {
            var p = this.prikker[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.x < venstre) { p.x = venstre; p.vx = Math.abs(p.vx); }
            if (p.x > hoejre) { p.x = hoejre; p.vx = -Math.abs(p.vx); }
            if (p.y < g.overflade + 10) { p.y = g.overflade + 10; p.vy = Math.abs(p.vy); }
            if (p.y > g.bund - 12 - this.bunke) { p.y = g.bund - 12 - this.bunke; p.vy = -Math.abs(p.vy); }
        }
        this.bunke = NK.mod(this.bunke, this.bunkeHoejde(this.bundfald()), 4, dt);

        if (this.krukker) {
            this.krukker.forEach(function (kr) {
                if (!kr.glid) return;
                kr.glid.t += dt / 0.45;
                var u = blod(Math.min(1, kr.glid.t));
                kr.x = kr.glid.fx + (kr.glid.tx - kr.glid.fx) * u;
                kr.y = kr.glid.fy + (kr.glid.ty - kr.glid.fy) * u;
                if (kr.glid.t >= 1) kr.glid = null;
            });
        }
    };

    P.nyPrik = function (g) {
        var venstre = g.glasX + 14, hoejre = g.termoX - 12;
        return {
            x: venstre + Math.random() * Math.max(10, hoejre - venstre),
            y: g.overflade + 12 + Math.random() * Math.max(10, g.bund - g.overflade - 28),
            vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24,
            positiv: Math.random() < 0.5
        };
    };
    P.fyldPrikker = function () {
        var g = this.glas();
        var maal = Math.round(NK.klamp(this.oploest() / PRIK_GRAM, 0, 1) * MAX_PRIKKER);
        if (this.oploest() > 0 && maal === 0) maal = 1;
        this.prikker = [];
        while (this.prikker.length < maal) this.prikker.push(this.nyPrik(g));
    };

    /* Kvadratroden, saa smaa maengder ogsaa kan ses */
    P.bunkeHoejde = function (gram) {
        var g = this.glas();
        var maks = (g.bund - g.overflade) * 0.42;
        if (gram <= 0) return 0;
        return Math.max(3, maks * Math.sqrt(NK.klamp(gram / 80, 0, 1)));
    };

    /* ----- Tegning --------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        if (this.visning === "tavle") this.tegnTavle(ctx);
        else if (this.visning === "kurve") this.tegnKurve(ctx, over);
        else if (this.visning === "hylder") this.tegnHylder(ctx, over);
        if (this.glasVis) this.tegnGlasset(ctx, over);
        if (this.krukkeVis) this.tegnKrukke(ctx, this.salt, KRUKKE.x, KRUKKE.y, KRUKKE.b, over === "krukke");
        if (this.fri) this.tegnFri(ctx, over);
    };

    P.tegnGlasset = function (ctx, over) {
        var g = this.glas(), salt = this.salt, i;
        if (this.plade) this.tegnPlade(ctx, g, over);
        else T.skygge(ctx, g.x + g.bw / 2, g.y + S.MAAL.baegerglas.fod * SG - 1, g.bw * 0.86);
        this.tegnIndhold(ctx, g, salt);
        if (this.plade) T.termometer(ctx, g.termoX, g.termoY, g.termoB, this.visTemp);
        T.streger(ctx, g.x, g.y, SG);
        S.tegn(ctx, "baegerglas", g.x, g.y, g.bw);
        ctx.save();
        ctx.fillStyle = D.pulverfarve(salt);
        for (i = 0; i < this.korn.length; i++) {
            var k = this.korn[i];
            if (k.vent > 0) continue;
            ctx.save();
            ctx.translate(k.x, k.y);
            ctx.rotate(k.drej);
            ctx.fillRect(-k.str / 2, -k.str / 2, k.str, k.str);
            ctx.restore();
        }
        ctx.restore();
        if (this.haeld) this.tegnSpatel(ctx, g, salt);
        /* Sedlen kun, naar der er salt i glasset eller en krukke ved siden af */
        if (this.krukkeVis || this.tilsat > 0 || this.fri) this.tegnEtiket(ctx, g);
    };

    P.tegnIndhold = function (ctx, g, salt) {
        var x0 = g.glasX, x1 = g.glasX + g.glasB, top = g.overflade, bund = g.bund, i;
        ctx.save();
        T.vandSti(ctx, x0, x1, top, bund + 4 * SG, g.hjoerne);
        var v = ctx.createLinearGradient(0, top, 0, bund);
        v.addColorStop(0, "rgba(58, 110, 150, 0.34)");
        v.addColorStop(1, "rgba(30, 66, 96, 0.52)");
        ctx.fillStyle = v;
        ctx.fill();
        if (salt.vandfarve) {
            var toning = NK.klamp(this.oploest() / 60, 0, 1);
            if (toning > 0.01) {
                ctx.globalAlpha = toning * 0.55;
                ctx.fillStyle = salt.vandfarve;
                ctx.fill();
                ctx.globalAlpha = 1;
            }
        }
        ctx.clip();
        if (this.bunke > 0.6 && NK.tegnSaltBunke(ctx, salt, x0, x1, bund, this.bunke * 0.8)) {
            /* bundfaldet er et foto */
        } else if (this.bunke > 0.6) {
            var b = this.bunke;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(x0, bund);
            ctx.quadraticCurveTo((x0 + x1) / 2, bund - b * 1.5, x1, bund);
            ctx.closePath();
            ctx.fillStyle = salt.pulver ? "#5b9fc9" : "#dfe5ec";
            ctx.globalAlpha = 0.92;
            ctx.fill();
            ctx.clip();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = "rgba(30, 40, 54, 0.6)";
            var bredde = Math.max(1, x1 - x0);
            for (i = 0; i < 70; i++) {
                var kx = x0 + ((i * 37) % bredde);
                var ky = bund - ((i * 23) % Math.max(1, b * 1.4));
                ctx.fillRect(kx, ky, 2.4, 2.4);
            }
            ctx.restore();
        }
        for (i = 0; i < this.prikker.length; i++) {
            var p = this.prikker[i];
            NK.ladningsprik(ctx, p.x, p.y, 5.2, p.positiv, 0.92);
        }
        ctx.restore();
        T.overflade(ctx, x0, x1, top, 5);
    };

    /* Etiketten paa glasset (R21): store sorte bogstaver paa lyst papir. Et tal,
       kortet spoerger om, staar som "?" (R13) */
    P.tegnEtiket = function (ctx, g) {
        var e = g.etiket, mig = this;
        ctx.save();
        ctx.globalAlpha = 0.97;
        NK.rundtRekt(ctx, e.x, e.y, e.b, e.h, 6);
        ctx.fillStyle = "#f7f6f1";
        ctx.fill();
        ctx.strokeStyle = "#cfc9b9";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        NK.tekst(ctx, "100 mL vand", e.x + 8, e.y + 17, { farve: BLAEK_SVAG, font: "500 13px " + LEX });
        ctx.save();
        ctx.strokeStyle = "#ddd8ca";
        ctx.beginPath();
        ctx.moveTo(e.x + 6, e.y + 24);
        ctx.lineTo(e.x + e.b - 6, e.y + 24);
        ctx.stroke();
        ctx.restore();
        [["Tilsat", "tilsat", this.tilsat], ["Opløst", "oploest", this.oploest()], ["Bundfald", "bundfald", this.bundfald()]].forEach(function (r, i) {
            var y = e.y + 24 + i * 20;
            NK.tekst(ctx, r[0], e.x + 8, y + 15, { farve: BLAEK, font: "400 14px " + LEX });
            if (mig.skjul[r[1]]) spmBoks(ctx, e.x + e.b - 62, y + 2, 56, 17, mig.etiketAktiv === r[1]);
            else NK.tekst(ctx, gramKort(r[2]), e.x + e.b - 8, y + 15, { justering: "right", farve: BLAEK, font: "600 15px " + LEX });
        });
    };

    P.tegnSpatel = function (ctx, g, salt) {
        var MS = S.MAAL.spatel, ss = g.spatelB / MS.b, t = this.haeld.tid;
        /* Skeen loeftes fra krukken over i glasset (0-0,35 s), haelder og bliver */
        var u = blod(Math.min(1, t / 0.35));
        var px = KRUKKE.x + KRUKKE.b / 2 + (g.spatelPX - KRUKKE.x - KRUKKE.b / 2) * u;
        var py = KRUKKE.y - 10 + (g.spatelPY - KRUKKE.y + 10) * u - Math.sin(u * Math.PI) * 30;
        var a = this.spatelVinkel();
        var bunke = t < 0.57 ? 1 : (t < 1.2 ? 0 : 0);
        var bx = -(MS.skaftX - MS.bladX) * ss;
        ctx.save();
        ctx.globalAlpha = t > 1.15 ? Math.max(0, 1 - (t - 1.15) / 0.2) : 1;
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.scale(-1, 1);
        S.tegn(ctx, "spatel", -MS.skaftX * ss, -MS.bladY * ss, g.spatelB);
        if (bunke > 0 && NK.tegnSaltBunke(ctx, salt, bx - 15 * ss, bx + 14 * ss, -2 * ss, 9 * ss)) {
            /* saltet paa skeen er den samme bunke, bare lille */
        } else if (bunke > 0) {
            ctx.fillStyle = D.pulverfarve(salt);
            ctx.beginPath();
            ctx.moveTo(bx - 15 * ss, -2 * ss);
            ctx.quadraticCurveTo(bx - 8 * ss, -10 * ss, bx, -10 * ss);
            ctx.quadraticCurveTo(bx + 9 * ss, -10 * ss, bx + 14 * ss, -2 * ss);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    };

    P.tegnKrukke = function (ctx, salt, x, y, b, over, tal) {
        var MG = S.MAAL.pulverglas, s = b / MG.b, h = MG.fod * s;
        var fx = x + MG.pulverV * s, fy = y + MG.pulverTop * s, fb = (MG.pulverH - MG.pulverV) * s, fh = (MG.pulverBund - MG.pulverTop) * s;
        T.skygge(ctx, x + b / 2, y + h - 1, b);
        if (!NK.tegnSaltFyld(ctx, salt, fx, fy, fb, fh, 6 * s)) {
            ctx.save();
            ctx.fillStyle = D.pulverfarve(salt);
            ctx.globalAlpha = 0.9;
            NK.rundtRekt(ctx, fx, fy, fb, fh, 6 * s);
            ctx.fill();
            ctx.restore();
        }
        if (!S.tegn(ctx, "pulverglas", x, y, b)) {
            ctx.save();
            ctx.strokeStyle = "rgba(220, 230, 240, 0.7)";
            ctx.lineWidth = 2;
            NK.rundtRekt(ctx, x + 6, y + 14, b - 12, h - 16, 8);
            ctx.stroke();
            ctx.restore();
        }
        T.etiket(ctx, salt.formel, x, y, s);
        if (tal) {
            /* Det, 100 mL vand hoejst kan opløse, paa et lille skilt over laaget */
            ctx.save();
            NK.rundtRekt(ctx, x + 2, y - 28, b - 4, 24, 5);
            ctx.fillStyle = "#f7f6f1";
            ctx.fill();
            ctx.strokeStyle = "#cfc9b9";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, tal, x + b / 2, y - 16, { justering: "center", linje: "middle", farve: BLAEK, font: "600 14px " + LEX });
        }
        if (over) ramme(ctx, x, y, b, h);
    };

    /* Varmepladen med − og + og temperaturen imellem (paa selve pladen, R1) */
    P.tegnPlade = function (ctx, g, over) {
        var gloed = NK.klamp((this.visTemp - 25) / 75, 0, 1);
        var MP = S.MAAL.varmeplade, s = g.pladeB / MP.b;
        T.skygge(ctx, g.pladeX + g.pladeB / 2, g.pladeY + g.pladeH - 2, g.pladeB * 0.95);
        S.tegn(ctx, "varmeplade", g.pladeX, g.pladeY, g.pladeB);
        if (gloed > 0) {
            ctx.save();
            ctx.globalAlpha = gloed;
            var gr = ctx.createLinearGradient(0, g.pladeY, 0, g.pladeY + MP.pladeBund * s);
            gr.addColorStop(0, "rgba(255, 120, 60, 0.95)");
            gr.addColorStop(1, "rgba(200, 50, 30, 0.75)");
            ctx.fillStyle = gr;
            NK.rundtRekt(ctx, g.pladeX + MP.pladeV * s, g.pladeY + 1, (MP.pladeH - MP.pladeV) * s, (MP.pladeBund - 1) * s, 2 * s);
            ctx.fill();
            ctx.restore();
        }
        var kn = this.knapper(), mig = this;
        ["minus", "plus"].forEach(function (id) {
            var k = kn[id], aktiv = mig.knapAktiv === id;
            ctx.save();
            ctx.beginPath();
            ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2);
            var kg = ctx.createRadialGradient(k.x - k.r * 0.35, k.y - k.r * 0.4, k.r * 0.1, k.x, k.y, k.r * 1.05);
            kg.addColorStop(0, aktiv ? (id === "plus" ? "#ee7a61" : "#69a8e0") : "#ffffff");
            kg.addColorStop(1, aktiv ? (id === "plus" ? "#c4442c" : "#2f73b2") : "#c9ced6");
            ctx.fillStyle = kg;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = over === id ? "rgba(242, 197, 61, 0.95)" : "#2a2f38";
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, id === "plus" ? "+" : "−", k.x, k.y + 1, {
                justering: "center", linje: "middle", farve: aktiv ? "#ffffff" : "#1d2433", font: "700 " + Math.round(k.r * 1.5) + "px " + LEX
            });
        });
        var v = kn.vis;
        NK.tekst(ctx, Math.round(this.visTemp) + " °C", v.x, v.y + 1, { justering: "center", linje: "middle", farve: "#ffd27a", font: "600 16px " + LEX });
    };

    /* ----- Fane 2: tavlen med opløseligheden ved 20 °C --------------------------- */
    P.tavleMaal = function () {
        var x = HOEJRE.x + 40, b = HOEJRE.b - 80, rh = 40;
        return { x: x, y: 26, b: b, rh: rh, k1: x + 20, k2: x + 190, k3: x + 430 };
    };
    P.tavleCelle = function (id, kol) {
        var t = this.tavleMaal(), i = -1;
        for (var j = 0; j < this.raekker.length; j++) if (this.raekker[j].id === id) i = j;
        if (i < 0) return null;
        var y = t.y + 62 + i * t.rh;
        return kol === "g" ? { x: t.k2, y: y + 6, b: 120, h: 28 } : { x: t.k3, y: y + 6, b: 200, h: 28 };
    };
    P.tegnTavle = function (ctx) {
        var t = this.tavleMaal(), mig = this;
        var h = 70 + this.raekker.length * t.rh + (this.graenseVis ? 52 : 6);
        papir(ctx, t.x, t.y, t.b, h);
        NK.tekst(ctx, "Opløst højst i 100 mL vand ved 20 °C", t.x + 20, t.y + 30, { farve: BLAEK, font: "600 17px " + LEX });
        NK.tekst(ctx, "Salt", t.k1, t.y + 56, { farve: BLAEK_SVAG, font: "400 14px " + LEX });
        NK.tekst(ctx, "Opløst højst", t.k2, t.y + 56, { farve: BLAEK_SVAG, font: "400 14px " + LEX });
        if (this.raekker.some(function (r) { return r.type !== null || mig.tavleAktiv === "type-" + r.id; }))
            NK.tekst(ctx, "Salttype", t.k3, t.y + 56, { farve: BLAEK_SVAG, font: "400 14px " + LEX });
        this.raekker.forEach(function (r, i) {
            var y = t.y + 62 + i * t.rh, salt = D.salt(r.id);
            ctx.save();
            ctx.strokeStyle = "#e7e3d8";
            ctx.beginPath();
            ctx.moveTo(t.x + 14, y);
            ctx.lineTo(t.x + t.b - 14, y);
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, salt.formel, t.k1, y + 26, { farve: BLAEK, font: "600 19px " + LEX });
            var cg = mig.tavleCelle(r.id, "g");
            if (r.g === null) spmBoks(ctx, cg.x, cg.y, 64, cg.h, mig.tavleAktiv === "raekke-" + r.id);
            else NK.tekst(ctx, gramKort(r.g), cg.x, y + 26, { farve: BLAEK, font: "600 18px " + LEX });
            var ct = mig.tavleCelle(r.id, "type");
            if (r.type) NK.tekst(ctx, r.type === "tung" ? "tungtopløseligt" : "letopløseligt", ct.x, y + 26,
                { farve: r.type === "tung" ? "#a65a17" : "#2e7a4c", font: "600 17px " + LEX });
            else if (mig.tavleAktiv === "type-" + r.id) spmBoks(ctx, ct.x, ct.y, 64, ct.h, true);
        });
        if (this.graenseVis) {
            var gy = t.y + 62 + this.raekker.length * t.rh + 10;
            ctx.save();
            NK.rundtRekt(ctx, t.x + 14, gy, t.b - 28, 34, 6);
            ctx.fillStyle = "#f3eedf";
            ctx.fill();
            ctx.restore();
            NK.tekst(ctx, "Tungtopløseligt salt: under 2 g i 100 mL vand", t.x + 26, gy + 23, { farve: "#7a4a12", font: "500 16px " + LEX });
        }
    };

    /* ----- Fane 2: hylderne -------------------------------------------------------- */
    P.tegnHylder = function (ctx, over) {
        var mig = this;
        ["let", "tung"].forEach(function (slags) {
            var h = mig.hylde(slags);
            papir(ctx, h.x, h.y, h.b, h.h);
            NK.tekst(ctx, slags === "let" ? "Letopløselige salte" : "Tungtopløselige salte", h.x + h.b / 2, h.y + 32,
                { justering: "center", farve: slags === "let" ? "#2e7a4c" : "#a65a17", font: "600 19px " + LEX });
            NK.tekst(ctx, slags === "let" ? "2 g eller mere i 100 mL vand" : "under 2 g i 100 mL vand", h.x + h.b / 2, h.y + 56,
                { justering: "center", farve: BLAEK_SVAG, font: "400 14px " + LEX });
            ctx.save();
            /* Moerk niche med en traehylde, saa krukkernes glas kan ses */
            var ng = ctx.createLinearGradient(0, h.y + 70, 0, h.y + h.h);
            ng.addColorStop(0, "#10151d");
            ng.addColorStop(1, "#2b3442");
            NK.rundtRekt(ctx, h.x + 10, h.y + 70, h.b - 20, h.h - 80, 6);
            ctx.fillStyle = ng;
            ctx.fill();
            var hy = NK.bil("hylde");
            if (hy) ctx.drawImage(hy, h.x + 10, h.y + h.h - 24, h.b - 20, 14);
            ctx.restore();
        });
        NK.tekst(ctx, "Opløst højst i 100 mL vand ved 20 °C", 18, BORD - KH - 42, { farve: "rgba(220, 228, 238, 0.9)", font: "500 14px " + LEX });
        var orden = this.krukker.slice().sort(function (a, b) { return (a === mig.loeftet) - (b === mig.loeftet); });
        orden.forEach(function (k) {
            var i = mig.krukker.indexOf(k);
            mig.tegnKrukke(ctx, k.salt, k.x, k.y, k.b, over === "krukke-" + i, gramKort(D.oploeselighed(k.salt, 20)));
        });
    };

    /* ----- Fane 3: opløselighedskurven ------------------------------------------- */
    P.grafMaal = function () {
        var x = HOEJRE.x, y = HOEJRE.y, b = HOEJRE.b, h = HOEJRE.h;
        var g = { x: x + 78, y: y + 50, b: b - 116, h: h - 50 - 66 };
        var ymax = 250;
        g.ymax = ymax;
        g.tilX = function (t) { return g.x + (t / 100) * g.b; };
        g.tilY = function (v) { return g.y + g.h - (v / ymax) * g.h; };
        g.punkt = function (id, t) { return { x: g.tilX(t), y: g.tilY(D.oploeselighed(D.salt(id), t)) }; };
        return g;
    };
    P.tegnKurve = function (ctx, over) {
        var g = this.grafMaal(), i, mig = this;
        papir(ctx, HOEJRE.x, HOEJRE.y, HOEJRE.b, HOEJRE.h);
        NK.tekst(ctx, "Opløst højst (g i 100 mL vand)", g.x - 50, g.y - 22, { farve: BLAEK, font: "600 15px " + LEX });
        ctx.save();
        ctx.lineWidth = 1;
        for (var v = 0; v <= g.ymax; v += 50) {
            ctx.strokeStyle = FARVE_GITTER;
            ctx.beginPath();
            ctx.moveTo(g.x, g.tilY(v));
            ctx.lineTo(g.x + g.b, g.tilY(v));
            ctx.stroke();
            NK.tekst(ctx, String(v), g.x - 9, g.tilY(v), { justering: "right", linje: "middle", farve: BLAEK_SVAG, font: "400 13.5px " + LEX });
        }
        for (i = 0; i <= 100; i += 10) {
            ctx.strokeStyle = FARVE_GITTER;
            ctx.beginPath();
            ctx.moveTo(g.tilX(i), g.y);
            ctx.lineTo(g.tilX(i), g.y + g.h);
            ctx.stroke();
        }
        ctx.strokeStyle = FARVE_AKSE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y);
        ctx.lineTo(g.x, g.y + g.h);
        ctx.lineTo(g.x + g.b, g.y + g.h);
        ctx.stroke();
        ctx.restore();
        for (i = 0; i <= 100; i += 20) {
            NK.tekst(ctx, String(i), g.tilX(i), g.y + g.h + 19, { justering: "center", farve: BLAEK_SVAG, font: "400 13.5px " + LEX });
        }
        NK.tekst(ctx, "Temperatur (°C)", g.x + g.b / 2, g.y + g.h + 44, { justering: "center", farve: BLAEK, font: "600 15px " + LEX });

        this.kurver.forEach(function (id, nr) {
            var salt = D.salt(id), farve = nr === 0 ? FARVE_KURVE : FARVE_KURVE2;
            var frem = mig.kurveFrem[id] === undefined ? 1 : NK.blod(mig.kurveFrem[id]);
            var tSlut = Math.max(0, Math.min(100, frem * 100));
            ctx.save();
            ctx.beginPath();
            ctx.rect(g.x, g.y - 2, g.b, g.h + 2);
            ctx.clip();
            ctx.strokeStyle = farve;
            ctx.lineWidth = 3;
            ctx.lineJoin = "round";
            ctx.beginPath();
            for (var t = 0; t <= tSlut; t++) {
                var p = g.punkt(id, t);
                if (t === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
            }
            if (tSlut < 100) {
                var spids = g.punkt(id, tSlut);
                ctx.lineTo(spids.x, spids.y);
                ctx.stroke();
                /* En prik viser, hvor kurven er ved at blive tegnet */
                ctx.fillStyle = farve;
                ctx.beginPath();
                ctx.arc(spids.x, spids.y, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                return;
            }
            ctx.stroke();
            ctx.restore();
            var ende = g.punkt(id, 100);
            var fy = ende.y < g.y + 26 ? ende.y + 22 : ende.y - 12;
            NK.tekst(ctx, salt.formel, g.x + g.b - 6, NK.klamp(fy, g.y + 16, g.y + g.h - 8), {
                justering: "right", farve: farve, font: "600 17px " + LEX, kant: true, kantFarve: PAPIR, kantBredde: 5
            });
        });

        /* Knappen, der tegner NaCl-kurven ind */
        if (this.kurveKnap) {
            var kk = this.sted("kurve-NaCl");
            ctx.save();
            NK.rundtRekt(ctx, kk.x, kk.y, kk.b, kk.h, 7);
            ctx.fillStyle = over === "kurve-NaCl" ? "#efe9d6" : "#f3f1ea";
            ctx.fill();
            ctx.strokeStyle = FARVE_KURVE2;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, "+ NaCl", kk.x + kk.b / 2, kk.y + kk.h / 2 + 1, { justering: "center", linje: "middle", farve: FARVE_KURVE2, font: "600 16px " + LEX });
        }

        /* Det tilsatte som en stiplet linje, naar opgaven bruger den */
        if (this.visTilsatLinje && this.tilsat > 0) {
            var ty = g.tilY(this.tilsat);
            ctx.save();
            ctx.strokeStyle = FARVE_TILSAT;
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(g.x, ty);
            ctx.lineTo(g.x + g.b, ty);
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, "tilsat " + gramKort(this.tilsat), g.x + 10, ty - 8, { farve: FARVE_TILSAT, font: "500 14px " + LEX, kant: true, kantFarve: PAPIR, kantBredde: 5 });
        }

        /* Glassets temperatur som et punkt paa den foerste kurve */
        if (this.kurver.length && this.glasVis) {
            var hp = g.punkt(this.kurver[0], this.visTemp);
            ctx.save();
            ctx.strokeStyle = "rgba(184, 125, 0, 0.45)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(hp.x, g.y);
            ctx.lineTo(hp.x, g.y + g.h);
            ctx.stroke();
            ctx.fillStyle = FARVE_KURVE;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(hp.x, Math.max(g.y, hp.y), 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        /* Aflaesninger, eleven har svaret paa */
        this.aflaest.forEach(function (a) {
            var p = g.punkt(a.salt, a.t), vaerdi = D.oploeselighed(D.salt(a.salt), a.t);
            ctx.save();
            ctx.strokeStyle = "rgba(29, 36, 51, 0.45)";
            ctx.setLineDash([3, 4]);
            ctx.beginPath();
            ctx.moveTo(p.x, g.y + g.h);
            ctx.lineTo(p.x, p.y);
            ctx.lineTo(g.x, p.y);
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, a.t + " °C: " + gramKort(Math.round(vaerdi)), p.x - 12, p.y - 12, { justering: "right", farve: BLAEK, font: "600 15px " + LEX, kant: true, kantFarve: PAPIR, kantBredde: 5 });
        });

        /* Det, kortet spoerger om: "?" paa kurven og en stiplet linje op fra aksen (R4) */
        if (this.markT !== null && this.kurver.length) {
            var mp = g.punkt(this.kurver[0], this.markT);
            ctx.save();
            ctx.strokeStyle = GUL;
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(mp.x, g.y + g.h);
            ctx.lineTo(mp.x, mp.y + 14);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(mp.x, mp.y, 13, 0, Math.PI * 2);
            ctx.fillStyle = PAPIR;
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, "?", mp.x, mp.y + 1, { justering: "center", linje: "middle", farve: BLAEK, font: "700 16px " + LEX });
            ctx.save();
            ctx.strokeStyle = GUL;
            ctx.lineWidth = 2.5;
            NK.rundtRekt(ctx, mp.x - 18, g.y + g.h + 4, 36, 22, 5);
            ctx.stroke();
            ctx.restore();
        }
        void mig;
    };

    /* ----- Fri leg ------------------------------------------------------------------ */
    P.tegnFri = function (ctx, over) {
        var mig = this;
        papir(ctx, 4, 4, 154, 3 * 34 + 38);
        FRI_SALTE.forEach(function (id, i) {
            var c = friChip(i), salt = D.salt(id), valgt = mig.salt.id === id;
            ctx.save();
            NK.rundtRekt(ctx, c.x, c.y, c.b, c.h, 6);
            ctx.fillStyle = valgt ? "#2a76ac" : (over === "salt-" + id ? "#efe9d6" : "#f3f1ea");
            ctx.fill();
            ctx.strokeStyle = valgt ? "#2a76ac" : "#cfc9b9";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, salt.formel, c.x + c.b / 2, c.y + c.h / 2 + 1, { justering: "center", linje: "middle", farve: valgt ? "#ffffff" : BLAEK, font: "600 14px " + LEX });
        });
        var t = this.sted("toem");
        ctx.save();
        NK.rundtRekt(ctx, t.x, t.y, t.b, t.h, 6);
        ctx.fillStyle = over === "toem" ? "#efe9d6" : "#f3f1ea";
        ctx.fill();
        ctx.strokeStyle = "#cfc9b9";
        ctx.stroke();
        ctx.restore();
        NK.tekst(ctx, "Tøm glasset", t.x + t.b / 2, t.y + t.h / 2 + 1, { justering: "center", linje: "middle", farve: BLAEK, font: "500 14px " + LEX });
    };

    P.tilstandTekst = function () {
        return this.salt.formel + " " + this.tilsat + " g ved " + Math.round(this.visTemp) + " °C: opløst " + this.oploest().toFixed(2) + ", bundfald " + this.bundfald().toFixed(2);
    };
}());
