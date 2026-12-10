/* =====================================================================
   scene.js - scenen paa alle fire faner (den store gennemgang 10. dec. 2026)

   Scenen er 1200 x 400 enheder (../faelles/opgavemotor.js), og bordet
   er i y 372. Fra venstre:
     * stativet med to reagensglas, vand til venstre og heptan til hoejre.
       Navnet staar ved siden af glasset og under det, om vaesken er polaer
       eller upolaer (et "?", til eleven har svaret)
     * proeveglasset med stoffet og pipetten (vaesker) eller spatlen
       (faste stoffer). Et klik paa et glas sender pipetten derover: den
       drypper, flyver hjem, og glasset rystes af sig selv (R5: ét skridt
       pr. klik)
     * kortet (lyst papir) med stoffets navn og strukturformel og linjerne
       Polære grupper, Carbonatomer og Carbonatomer pr. polær gruppe (R24),
       der kommer frem én ad gangen (R13)

   Glassene (js/glas.js), formlerne (js/molekyle.js) og ChatGPT-figurerne
   (js/sprites.js) er de samme som foer gennemgangen.

   Opgaverne (js/opgaver.js) styrer scenen gennem metoderne her. Fanen
   bestemmer intet selv: en opgave saetter stoffet, kortet og linjerne i
   sin opsaet(sim), og trinene viser resten.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, S = NK.Sprites, M = NK.Molekyle, T = NK.Tegn;
    var rundt = NK.Opgavemotor.rundt;

    var BORD = 372;
    var K = 0.76;                           /* glassene og stativet */
    var PK = 0.7;                           /* pipetten (saa den kan naa ned i glasset under kortet) */
    var RACK_CX = 250;
    var GLASY = BORD - 375 * K;             /* glassenes top */
    var GLAS = [
        { opl: "vand", cx: RACK_CX - 50 * K, side: -1 },
        { opl: "heptan", cx: RACK_CX + 50 * K, side: 1 }
    ];
    var RACK = { x: RACK_CX - 120 * K, y: BORD - 230 * K, b: 240 * K, h: 230 * K };
    var VK = 1.1;
    var VIAL = { x: 492, y: BORD - 110 * VK, b: 90 * VK, h: 110 * VK, k: VK };
    VIAL.cx = VIAL.x + VIAL.b / 2;
    var KORT = { x: 624, y: 8, b: 568, h: 356 };
    var LINJE_H = 40;
    var FLISE_TOP = 150;
    var FLYV = 0.32, HJEM = 0.35;

    var F = { PAPIR: "#fbfaf6", PAPIR_K: "#d9d4c6", TEKST: "#1d2433", MAT: "#5f5a4c", GUL_L: "#fff8e1", GUL_M: "#8a6510",
              GROEN: "#0f766e", GROEN_L: "#dcf2ee", ROED: "#b4382c", ROED_L: "#fde2df", LYS: "#eef2f6" };

    /* ----- Smaa tegnehjaelpere (som hj.js i alkoholer_og_syrer) ----------------------- */
    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    function tekst(ctx, t, x, y, px, farve, just, v) {
        ctx.save();
        ctx.font = font(px, v || "500");
        ctx.fillStyle = farve || F.LYS;
        ctx.textAlign = just || "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y);
        ctx.restore();
    }
    function bredde(ctx, t, px, v) {
        ctx.save();
        ctx.font = font(px, v);
        var b = ctx.measureText(t).width;
        ctx.restore();
        return b;
    }
    function inde(pt, r, luft) {
        luft = luft || 0;
        return !!r && !!pt && pt.x >= r.x - luft && pt.x <= r.x + r.b + luft && pt.y >= r.y - luft && pt.y <= r.y + r.h + luft;
    }
    /* Den tomme plads med "?" og gul ramme (R4, R13) */
    function spm(ctx, r, px) {
        ctx.save();
        ctx.fillStyle = F.GUL_L;
        rundt(ctx, r.x, r.y, r.b, r.h, 7);
        ctx.fill();
        ctx.strokeStyle = "#e0a91a";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        tekst(ctx, "?", r.x + r.b / 2, r.y + r.h / 2 + 1, px || 20, F.GUL_M, "center", "700");
    }
    function papir(ctx, r) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = F.PAPIR;
        rundt(ctx, r.x, r.y, r.b, r.h, 10);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = F.PAPIR_K;
        ctx.lineWidth = 1.5;
        rundt(ctx, r.x, r.y, r.b, r.h, 10);
        ctx.stroke();
        ctx.restore();
    }
    /* En rolig gul ring om det, spoergsmaalet handler om */
    function omRing(ctx, r, m) {
        m = m === undefined ? 6 : m;
        ctx.save();
        rundt(ctx, r.x - m, r.y - m, r.b + 2 * m, r.h + 2 * m, 12);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "rgba(242, 197, 61, 0.22)";
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#d39d12";
        ctx.stroke();
        ctx.restore();
    }
    /* Polaert (blaat som vandet) eller upolaert (gult som heptanen), som T.praedikat */
    function tag(ctx, x, y, polaer, px, just) {
        var t = polaer ? "polært" : "upolært", f = T.PRAEDIKAT[!!polaer];
        var b = bredde(ctx, t, px, "700") + 22, h = px + 12;
        var x0 = just === "right" ? x - b : (just === "left" ? x : x - b / 2);
        ctx.save();
        rundt(ctx, x0, y - h / 2, b, h, h / 2);
        ctx.fillStyle = f.fyld;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = f.kant;
        ctx.stroke();
        ctx.restore();
        tekst(ctx, t, x0 + b / 2, y + 1, px, f.tekst, "center", "700");
        return { x: x0, y: y - h / 2, b: b, h: h };
    }

    function mellem(a, b, t) {
        return { x: NK.lerp(a.x, b.x, t), y: NK.lerp(a.y, b.y, t), v: NK.lerp(a.v, b.v, t) };
    }

    /* =================================================================================== */
    function SimVH(nr) {
        this.fane = nr;                     /* 1-4 */
        this.bordY = BORD;
        this.tid = 0;
        this.glas = GLAS.map(function (g) { return new NK.Glas(g.opl); });
        this.nulstil(0, null, {});
    }
    var P = SimVH.prototype;
    SimVH.GLAS = GLAS;
    SimVH.KORT = KORT;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.fri = false;
        this.stof = null;                   /* stoffet i proeveglasset */
        this.visVial = false;
        this.glasPol = ["skjult", "skjult"];/* "skjult", "spm" eller "vis" */
        this.obs = true;                    /* skiltet med iagttagelsen ved glasset */
        this.lagSpm = false;                /* "?" ud for det oeverste lag i vandglasset */
        this.lagVis = false;                /* navnene paa lagene */
        this.kort = "stof";                 /* "stof", "begge", "udf", "fri", "spil", "skjult" */
        this.kortStof = null;
        this.kortPol = "skjult";            /* maerket polaert/upolaert paa kortet */
        this.delta = "skjult";              /* delta-minus og delta-plus paa vandmolekylet */
        this.linjer = [];                   /* [{ id, navn, v, tilstand }] */
        this.reserver = 0;                  /* pladser til linjer, der kommer senere (formlen hopper ikke) */
        this.marker = {};                   /* de polaere grupper, eleven har klikket paa */
        this.grpKlik = false;               /* maa grupperne i formlen klikkes nu */
        this.facit = false;                 /* formlen med blaa grupper og gul kaede */
        this.blink = null;                  /* et upolaert atom, der lige er klikket paa */
        this.om = null;                     /* det, spoergsmaalet handler om (gul ring) */
        this.koe = [];
        this.pip = { tilstand: "hjemme", t: 0, fra: null, til: -1, hop: 0 };
        this.runde = null;
        this.glas.forEach(function (g) { g.nulstil(); });
        if (this.o.opsaet) this.o.opsaet(this);
    };

    /* ----- Stoffet, glassene og kortet -------------------------------------------------- */
    P.saetStof = function (id) {
        this.stof = id;
        this.kortStof = id;
        this.visVial = true;
    };
    P.nyeGlas = function () {
        this.glas.forEach(function (g) { g.nulstil(); });
        this.koe = [];
        this.pip.tilstand = "hjemme";
        this.pip.til = -1;
    };
    P.linje = function (id, navn, v, tilstand) {
        var l = this.find(id);
        if (!l) { l = { id: id }; this.linjer.push(l); }
        l.navn = navn;
        l.v = v;
        l.tilstand = tilstand || "spm";
    };
    P.find = function (id) {
        for (var i = 0; i < this.linjer.length; i++) if (this.linjer[i].id === id) return this.linjer[i];
        return null;
    };
    P.visLinje = function (id) { var l = this.find(id); if (l) l.tilstand = "vis"; };
    P.vaerdi = function (id) { var l = this.find(id); return l ? l.v : null; };

    /* Standardlinjerne for et stof: polaere grupper, carbonatomer, pr. polaer gruppe */
    P.taelLinjer = function (id, hvilke) {
        var a = D.antal(id), mig = this;
        var tal = { grp: a.grupper, c: a.C, pr: a.grupper ? a.C / a.grupper : 0 };
        var navne = { grp: "Polære grupper", c: "Carbonatomer", pr: "Carbonatomer pr. polær gruppe" };
        hvilke.forEach(function (h) {
            var k = h.split(":");
            mig.linje(k[0], navne[k[0]], tal[k[0]], k[1] || "spm");
        });
    };

    /* Glasset er fyldt og faerdigt med det samme (spillet og Vis svaret uden film) */
    P.faerdigeGlas = function (stofId) {
        this.fyld(0, stofId);
        this.fyld(1, stofId);
        this.koe = [];
        this.pip.tilstand = "hjemme";
    };

    /* Ét glas med stoffet, faerdigt med det samme (en opgave, der er loest foer) */
    P.fyld = function (i, stofId) {
        var g = this.glas[i];
        g.nulstil();
        g.stof = stofId;
        g.portioner = 1;
        g.blandet = 1;
        g.rystet = true;
        g.rystTotal = 2;
        g.resultat = { blandes: g.blandbar(), obs: D.iagttagelse(stofId, g.opl) };
    };

    /* ----- Forsoeget: et klik paa et glas tilsaetter stoffet og ryster glasset ------------- */
    P.redskab = function () {
        var s = D.stof(this.stof);
        return s && s.tilstand === "fast" ? "spatel" : "pipette";
    };
    P.tom = function (i) { var g = this.glas[i]; return !g.stof && g.tilsaetT < 0 && this.pip.til !== i && this.koe.indexOf(i) < 0; };
    P.test = function (i) {
        if (!this.stof || this.pip.tilstand !== "hjemme") { if (this.koe.indexOf(i) < 0) this.koe.push(i); return; }
        this.pip.fra = this.pipPos();
        this.pip.tilstand = "flyv";
        this.pip.t = 0;
        this.pip.til = i;
    };
    /* Begge glas, der ikke er testet endnu, ét ad gangen (film og Vis svaret) */
    P.testBegge = function () {
        for (var i = 0; i < 2; i++) if (this.tom(i)) this.test(i);
    };
    P.forfraTest = function () { this.nyeGlas(); this.testBegge(); };
    P.harResultat = function (i) { return !!this.glas[i].resultat; };
    P.begge = function () { return this.harResultat(0) && this.harResultat(1); };
    /* Det glas, eleven skal klikke paa nu (det foerste, der ikke er testet) */
    P.naesteGlas = function () {
        for (var i = 0; i < 2; i++) if (this.tom(i)) return "glas-" + i;
        return null;
    };
    P.tommeGlas = function () {
        var ud = [];
        for (var i = 0; i < 2; i++) if (this.tom(i)) ud.push("glas-" + i);
        return ud;
    };

    P.pipHjem = function () {
        if (this.redskab() === "spatel") return { x: VIAL.cx - 12 * VK, y: VIAL.y + 84 * VK, v: -1.15 };
        return { x: VIAL.cx + 4 * VK, y: VIAL.y + 88 * VK, v: 0.08 };
    };
    P.pipOver = function (i) {
        var g = GLAS[i];
        if (this.redskab() === "spatel") return { x: g.cx + 3 * K, y: GLASY + 2 * K, v: -0.38 };
        return { x: g.cx, y: GLASY + 42 * K, v: 0 };
    };
    P.pipPos = function () {
        var p = this.pip;
        if (p.tilstand === "flyv") return mellem(p.fra, this.pipOver(p.til), NK.blod(p.t));
        if (p.tilstand === "dryp") return this.pipOver(p.til);
        if (p.tilstand === "hjem") return mellem(p.fra, this.pipHjem(), NK.blod(p.t));
        return this.pipHjem();
    };

    P.iGang = function () {
        if (this.pip.tilstand !== "hjemme" || this.koe.length) return true;
        for (var i = 0; i < 2; i++) {
            var g = this.glas[i];
            if (g.tilsaetT >= 0 || g.rystT >= 0) return true;
            if (g.stof && g.portioner > 0 && !g.resultat) return true;
        }
        return !!(this.blink && this.blink.t > 0.6);
    };

    P.opdater = function (dt) {
        this.tid += dt;
        var p = this.pip;
        this.glas.forEach(function (g) { g.opdater(dt); });
        if (p.tilstand === "flyv") {
            p.t += dt / FLYV;
            if (p.t >= 1) {
                if (this.glas[p.til].tilsaet(this.stof)) { p.tilstand = "dryp"; p.t = 0; }
                else this.sendHjem();
            }
        } else if (p.tilstand === "dryp") {
            p.t += dt;
            var g = this.glas[p.til];
            if (g.tilsaetT < 0) {
                g.ryst();                   /* glasset rystes af sig selv (ét klik, R5) */
                this.sendHjem();
            }
        } else if (p.tilstand === "hjem") {
            p.t += dt / HJEM;
            if (p.t >= 1) { p.tilstand = "hjemme"; p.til = -1; }
        }
        if (p.tilstand === "hjemme" && this.koe.length) this.test(this.koe.shift());
        if (this.blink) { this.blink.t -= dt * 1.4; if (this.blink.t <= 0) this.blink = null; }
    };
    P.sendHjem = function () {
        this.pip.fra = this.pipPos();
        this.pip.tilstand = "hjem";
        this.pip.t = 0;
    };

    /* ----- Kortets dele ---------------------------------------------------------------- */
    P.linjeR = function (i) {
        var n = Math.max(this.linjer.length, this.reserver), y0 = KORT.y + KORT.h - 12 - n * LINJE_H;
        return { x: KORT.x + 22, y: y0 + i * LINJE_H, b: KORT.b - 44, h: LINJE_H - 6 };
    };
    P.vaerdiR = function (i) {
        var r = this.linjeR(i);
        return { x: r.x + r.b - 112, y: r.y + 2, b: 104, h: r.h - 4 };
    };
    P.formelR = function () {
        var n = Math.max(this.linjer.length, this.reserver);
        var y0 = KORT.y + 58, y1 = KORT.y + KORT.h - 14 - n * LINJE_H - (n ? 8 : 0);
        if (this.kort === "fri") return { x: KORT.x + 300, y: KORT.y + 66, b: KORT.b - 320, h: KORT.h - 86 };
        return { x: KORT.x + 24, y: y0, b: KORT.b - 48, h: y1 - y0 };
    };
    P.tagR = function () {
        return { x: KORT.x + KORT.b - 22 - 118, y: KORT.y + 16, b: 118, h: 34 };
    };
    P.plan = function (id, r, uMaks) {
        var mol = M.laes(D.stof(id));
        return { mol: mol, plan: M.plan(mol, r, uMaks || 50) };
    };
    P.deltaR = function () {
        var p = this.plan("vand", this.formelR(), 74), o = p.mol.atomer.filter(function (a) { return a.el === "O"; })[0];
        var q = M.px(p.plan, o);
        return { x: q.x - 26, y: q.y - Math.max(p.plan.u * 0.72, 16) - 17, b: 52, h: 34 };
    };

    /* Navnet ved glasset og pladsen til polaert/upolaert under det */
    P.navnPos = function (i) {
        var g = GLAS[i], x = g.cx + g.side * (30 * K + 14);
        return { x: x, y: GLASY + 28, just: g.side < 0 ? "right" : "left" };
    };
    P.polR = function (i) {
        var n = this.navnPos(i), b = 92, h = 30;
        return { x: n.just === "right" ? n.x - b : n.x, y: n.y + 20, b: b, h: h };
    };
    /* Skiltet og lagenes navne staar uden for stativets stolper */
    P.kant = function (i) {
        var g = GLAS[i];
        return g.side < 0 ? Math.min(g.cx - 30 * K - 10, RACK.x - 4) : Math.max(g.cx + 30 * K + 10, RACK.x + RACK.b + 4);
    };
    P.lagSpmR = function () {
        var g = this.glas[0], l = g.lagMidter(), top = l[l.length - 1];
        var y = GLASY + top.y * K, x1 = this.kant(0) - 4;
        return { x: x1 - 96, y: y - 15, b: 96, h: 30 };
    };

    /* ----- Musen ----------------------------------------------------------------------- */
    P.glasVed = function (pt) {
        for (var i = 0; i < 2; i++) {
            if (Math.abs(pt.x - GLAS[i].cx) <= 30 * K + 6 && pt.y >= GLASY - 6 && pt.y <= BORD) return i;
        }
        return -1;
    };
    P.hvad = function (pt) {
        var i = this.glasVed(pt);
        if (i >= 0) return "glas-" + i;
        if (this.kort === "fri") {
            var k = this.friKnapVed(pt);
            if (k) return "fri-" + k;
        }
        if (this.grpKlik && inde(pt, this.formelR())) return "formel";
        return null;
    };

    P.klik = function (id, pt) {
        var m = /^glas-(\d)$/.exec(id || "");
        if (m) {
            var i = +m[1];
            if (this.motor && this.motor.iSpil()) { this.spilKlik(i); return; }
            if (this.fri && !this.tom(i)) {
                if (this.iGang()) return;
                this.glas[i].nulstil();
            }
            if (this.tom(i)) this.test(i);
            return;
        }
        if (id === "formel") { this.klikFormel(pt); return; }
        if (/^fri-/.test(id || "")) { this.vaelgFri(id.slice(4)); return; }
    };

    /* Et klik paa formlen: en polaer gruppe faar en blaa boble (et nyt klik fjerner den),
       et C- eller H-atom i kaeden giver en graa ring og en kort besked */
    P.klikFormel = function (pt) {
        if (!this.kortStof) return;
        var p = this.plan(this.kortStof, this.formelR()), a = M.atomVed(p.mol, p.plan, pt.x, pt.y);
        if (a < 0) return;
        var g = M.grupper(p.mol), k = -1;
        g.forEach(function (x, j) { if (x.atomer.indexOf(a) >= 0) k = j; });
        if (k >= 0) {
            if (this.marker[k]) delete this.marker[k]; else this.marker[k] = true;
            return;
        }
        this.blink = { atom: a, t: 1 };
        if (this.motor) this.motor.sceneFejl("C og H hører til den upolære carbonkæde. En polær gruppe har et oxygenatom.");
    };
    P.antalMarkeret = function () { return Object.keys(this.marker).length; };
    P.alleMarkeret = function () {
        if (!this.kortStof) return false;
        var n = M.grupper(M.laes(D.stof(this.kortStof))).length;
        return n > 0 && this.antalMarkeret() === n;
    };
    P.markerAlle = function () {
        var n = M.grupper(M.laes(D.stof(this.kortStof))).length;
        for (var k = 0; k < n; k++) this.marker[k] = true;
    };

    P.sted = function (id) {
        var m = /^glas-(\d)$/.exec(id || "");
        if (m) {
            var g = GLAS[+m[1]];
            return { x: g.cx - 30 * K, y: GLASY - 4, b: 60 * K, h: BORD - GLASY + 2, side: "over" };
        }
        if (id === "pol-vand") return this.polR(0);
        if (id === "pol-heptan") return this.polR(1);
        if (id === "pol-stof") return this.tagR();
        if (id === "delta-o") return this.deltaR();
        if (id === "lag-top") return this.lagSpmR();
        if (id === "glassene") return { x: RACK.x - 120, y: GLASY - 6, b: RACK.b + 240, h: BORD - GLASY + 4 };
        if (id === "kort") return KORT;
        if (id === "formel") { var f = this.formelR(); f.side = "venstre"; f.luft = 4; return f; }
        var l = /^linje-(\w+)$/.exec(id || "");
        if (l) {
            for (var i = 0; i < this.linjer.length; i++) if (this.linjer[i].id === l[1]) return this.vaerdiR(i);
        }
        return null;
    };

    /* ----- Fri leg (fane 1): stofferne staar paa kortet ---------------------------------- */
    P.friStart = function () {
        this.nulstil(0, null, {});
        this.fri = true;
        this.kort = "fri";
        this.glasPol = ["vis", "vis"];
        this.lagVis = true;
        this.saetStof(this.friStof || "glycerol");
    };
    P.friKnapR = function (j) {
        var kol = j % 2, raek = Math.floor(j / 2);
        return { x: KORT.x + 20 + kol * 138, y: KORT.y + 60 + raek * 47, b: 130, h: 39 };
    };
    P.friKnapVed = function (pt) {
        for (var j = 0; j < D.FRI.length; j++) if (inde(pt, this.friKnapR(j))) return D.FRI[j];
        return null;
    };
    P.vaelgFri = function (id) {
        if (this.iGang()) return;
        this.friStof = id;
        this.nyeGlas();
        this.saetStof(id);
    };

    /* ----- Highscoren (fane 4): klik paa det glas, stoffet blandes med ------------------- */
    P.spilKlar = function () {
        this.runde = null;
        this.hist = [];
        this.nyeGlas();
        this.kort = "spil";
        this.kortStof = null;
        this.glasPol = ["vis", "vis"];
        this.visVial = false;
    };
    P.spilNy = function (nr) {
        if (nr === 0) this.hist = [];
        var mig = this, kand = D.SPIL.filter(function (id) { return mig.hist.indexOf(id) < 0; });
        var id = kand[Math.floor(Math.random() * kand.length)];
        this.hist.push(id);
        this.nyeGlas();
        this.kortStof = id;
        this.runde = { stof: id, valgt: -1 };
    };
    P.spilSpm = function () {
        if (!this.runde) return "";
        var s = D.stof(this.runde.stof);
        return s.tilstand === "fast" ? "Hvilken væske opløses " + s.navn + " i?" : "Hvilken væske blandes " + s.navn + " med?";
    };
    P.spilKlik = function (i) {
        var r = this.runde;
        if (!r || r.valgt >= 0) return;
        r.valgt = i;
        this.faerdigeGlas(r.stof);
        var ok = D.blandbar(r.stof, GLAS[i].opl);
        if (this.motor) this.motor.spilSvar(ok, D.obsSaetning(r.stof) + " " + D.stof(r.stof).hvorfor);
    };

    /* ----- Tegningen ------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        this.tegnFliser(ctx);
        if (this.kort !== "skjult") this.tegnKort(ctx, over);
        this.tegnStativ(ctx, over);
        if (this.visVial) this.tegnVial(ctx);
        if (this.om) { var r = this.sted(this.om); if (r) omRing(ctx, r, this.om === "kort" ? 4 : 8); }
    };

    /* Hvide fliser bag glassene: man holder et reagensglas op mod noget hvidt for at se lagene */
    P.tegnFliser = function (ctx) {
        var x1 = KORT.x - 10, s = 42;
        ctx.save();
        ctx.fillStyle = "#dfe3e8";
        ctx.fillRect(0, FLISE_TOP, x1, BORD - FLISE_TOP);
        ctx.strokeStyle = "rgba(120, 130, 142, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var y = BORD; y > FLISE_TOP; y -= s) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(x1, Math.round(y) + 0.5); }
        for (var x = s / 2; x < x1; x += s) { ctx.moveTo(Math.round(x) + 0.5, FLISE_TOP); ctx.lineTo(Math.round(x) + 0.5, BORD); }
        ctx.stroke();
        var lys = ctx.createLinearGradient(0, FLISE_TOP, 0, BORD);
        lys.addColorStop(0, "rgba(255, 255, 255, 0)");
        lys.addColorStop(1, "rgba(255, 255, 255, 0.25)");
        ctx.fillStyle = lys;
        ctx.fillRect(0, FLISE_TOP, x1, BORD - FLISE_TOP);
        ctx.fillStyle = "#9aa2ab";
        ctx.fillRect(0, FLISE_TOP - 5, x1, 5);
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.fillRect(0, FLISE_TOP - 5, x1, 1);
        ctx.fillStyle = "#9aa2ab";
        ctx.fillRect(x1, FLISE_TOP - 5, 4, BORD - FLISE_TOP + 5);
        ctx.restore();
    };

    P.tegnStativ = function (ctx, over) {
        var mig = this, spil = this.runde && this.runde.valgt >= 0 ? this.runde : null;
        S.tegn(ctx, "stativ", RACK.x, RACK.y, RACK.b, RACK.h);
        this.glas.forEach(function (g, i) {
            var gl = GLAS[i], x = gl.cx - 30 * K;
            if (over === "glas-" + i) {
                ctx.save();
                ctx.fillStyle = "rgba(242, 197, 61, 0.22)";
                rundt(ctx, x - 7, GLASY - 6, 60 * K + 14, BORD - GLASY + 4, 12);
                ctx.fill();
                ctx.restore();
            }
            if (spil && spil.valgt === i) {
                var ok = D.blandbar(spil.stof, gl.opl);
                ctx.save();
                ctx.lineWidth = 4;
                ctx.strokeStyle = ok ? "#2e9e62" : "#c9503d";
                rundt(ctx, x - 8, GLASY - 7, 60 * K + 16, BORD - GLASY + 5, 12);
                ctx.stroke();
                ctx.restore();
            }
            ctx.save();
            ctx.translate(x + 30 * K, GLASY + 160 * K);
            ctx.rotate(g.vinkel());
            ctx.scale(K, K);
            ctx.translate(-30, -160);
            g.tegn(ctx);
            S.tegn(ctx, "reagensglas", 0, 0, 60, 360);
            ctx.restore();
        });
        S.tegn(ctx, "stativ_forkant", RACK.x, RACK.y + 22 * K, RACK.b, 14 * K);

        /* Navnene og polaert/upolaert */
        this.glas.forEach(function (g, i) {
            var n = mig.navnPos(i), st = mig.glasPol[i];
            tekst(ctx, GLAS[i].opl, n.x, n.y, 23, "#f2f4f7", n.just, "600");
            if (st === "spm") spm(ctx, mig.polR(i), 19);
            else if (st === "vis") {
                var r = mig.polR(i);
                tag(ctx, n.just === "right" ? r.x + r.b : r.x, r.y + r.h / 2, D.polaer(GLAS[i].opl), 16, n.just);
            }
            mig.tegnIagttagelse(ctx, g, i);
        });
        if (this.lagSpm) spm(ctx, this.lagSpmR(), 18);
    };

    /* Skiltet med iagttagelsen og navnene paa lagene ved siden af glasset */
    P.tegnIagttagelse = function (ctx, g, i) {
        if (!g.resultat) return;
        var gl = GLAS[i], side = gl.side, kant = this.kant(i), ind = gl.cx + side * 13 * K;
        var top = GLASY + g.overflade() * K;
        if (this.obs) this.skilt(ctx, kant, top - 26, g.resultat.obs, g.resultat.blandes, side);
        var s = g.s(), mig = this;
        if (!this.lagVis || g.resultat.blandes) return;
        if (s.tilstand === "vaeske") {
            g.lagMidter().forEach(function (l) { mig.lagNavn(ctx, kant + side * 4, GLASY + l.y * K, ind, l.navn, side); });
        } else {
            this.lagNavn(ctx, kant + side * 4, GLASY + (NK.Glas.BUND - 8) * K, ind, s.navn, side);
        }
    };
    P.skilt = function (ctx, x, y, t, god, side) {
        var tegn = god ? "✓ " : "✗ ", px = 15, b = bredde(ctx, tegn + t, px, "600") + 20, h = 28;
        var x0 = side < 0 ? x - b : x;
        ctx.save();
        ctx.fillStyle = god ? "#2e8a57" : "#b8483a";
        rundt(ctx, x0, y - h / 2, b, h, h / 2);
        ctx.fill();
        ctx.restore();
        tekst(ctx, tegn + t, x0 + b / 2, y + 1, px, "#ffffff", "center", "600");
    };
    P.lagNavn = function (ctx, x, y, tilX, t, side) {
        ctx.save();
        ctx.strokeStyle = "rgba(40, 48, 58, 0.75)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tilX, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tilX, y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(40, 48, 58, 0.9)";
        ctx.fill();
        ctx.restore();
        tekst(ctx, t, x + (side < 0 ? -6 : 6), y, 15, "#1f252d", side < 0 ? "right" : "left", "600");
    };

    /* Proeveglasset; pipetten eller spatlen staar i det, naar den er hjemme */
    P.tegnVial = function (ctx) {
        var mig = this, s = D.stof(this.stof), hjemme = this.pip.tilstand === "hjemme";
        T.proeveglas(ctx, VIAL.x, VIAL.y, VK, s, hjemme ? function () { mig.tegnPip(ctx); } : null);
        if (!hjemme) this.tegnPip(ctx);
    };
    P.tegnPip = function (ctx) {
        var navn = this.redskab(), p = this.pipPos(), mf = S.MAAL[navn], s = D.stof(this.stof);
        var sk = navn === "pipette" ? PK : K;
        var vaeske = navn === "pipette" && S.bil("pipette") ? function (c) { pipVaeske(c, s); } : null;
        S.tegnPositur(ctx, navn, p, mf.anker, 1, sk, vaeske);
        var fuld = this.pip.tilstand !== "hjem" && !(this.pip.tilstand === "dryp" && this.pip.t > 0.25);
        if (navn === "spatel" && s && fuld) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.v);
            ctx.scale(sk, sk);
            ctx.translate(-mf.anker.x, -mf.anker.y);
            T.spatelIndhold(ctx, s);
            ctx.restore();
        }
    };
    /* Vaesken i pipetten (pipettens enheder), som i bord.js foer gennemgangen */
    function pipVaeske(ctx, s) {
        var ind = S.BIL_MAAL.pipette.ind;
        ctx.beginPath();
        ind.forEach(function (r, i) { if (i === 0) ctx.moveTo(r[1], r[0]); else ctx.lineTo(r[1], r[0]); });
        for (var i = ind.length - 1; i >= 0; i--) ctx.lineTo(ind[i][2], ind[i][0]);
        ctx.closePath();
        ctx.fillStyle = "rgba(207, 227, 243, 0.55)";
        ctx.fill();
        if (s && s.tint) {
            var t = s.tint;
            ctx.fillStyle = "rgba(" + t[0] + "," + t[1] + "," + t[2] + "," + Math.min(0.6, t[3] * 2.6) + ")";
            ctx.fill();
        }
    }

    /* ----- Kortet ---------------------------------------------------------------------- */
    P.tegnKort = function (ctx, over) {
        papir(ctx, KORT);
        if (this.kort === "begge") { this.tegnBegge(ctx); return; }
        if (this.kort === "fri") { this.tegnFri(ctx, over); return; }
        if (this.kort === "udf") { this.tegnUdf(ctx); return; }
        if (this.kort === "spil" && !this.kortStof) {
            tekst(ctx, "Ti stoffer. Klik på det glas,", KORT.x + KORT.b / 2, KORT.y + KORT.h / 2 - 18, 22, F.MAT, "center", "500");
            tekst(ctx, "som stoffet blandes med.", KORT.x + KORT.b / 2, KORT.y + KORT.h / 2 + 16, 22, F.MAT, "center", "500");
            return;
        }
        var id = this.kortStof;
        if (!id) return;
        this.tegnHoved(ctx, id);
        this.tegnFormel(ctx, id, this.formelR());
        this.tegnLinjer(ctx);
    };

    /* Navnet og formlen foroven og maerket polaert/upolaert til hoejre */
    P.tegnHoved = function (ctx, id, titel) {
        var s = D.stof(id), x = KORT.x + 24, y = KORT.y + 33;
        var navn = titel || D.stort(s.navn);
        tekst(ctx, navn, x, y, 25, F.TEKST, "left", "600");
        if (!titel) {
            var bn = bredde(ctx, navn, 25, "600");
            ctx.save();
            ctx.font = "600 19px 'Segoe UI', sans-serif";
            ctx.fillStyle = "#5d6570";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(NK.formel(s.formel), x + bn + 16, y + 1);
            ctx.restore();
        }
        var r = this.tagR();
        if (this.kortPol === "spm") spm(ctx, r, 20);
        else if (this.kortPol === "vis") tag(ctx, r.x + r.b, r.y + r.h / 2, D.polaer(id), 18, "right");
    };

    P.tegnFormel = function (ctx, id, r, uMaks) {
        var p = this.plan(id, r, uMaks || (id === "vand" ? 74 : 50));
        var grp = M.grupper(p.mol).filter(function (g) { return g.slags !== "H2O"; });
        M.tegn(ctx, p.mol, p.plan, { grupper: grp, markeret: this.marker, facit: this.facit, blink: this.blink });
        if (id === "vand") {
            if (this.delta === "spm") spm(ctx, this.deltaR(), 20);
            else if (this.delta === "vis") T.delta(ctx, p.mol, p.plan);
        }
        return p;
    };

    P.tegnLinjer = function (ctx) {
        var mig = this;
        this.linjer.forEach(function (l, i) {
            var r = mig.linjeR(i), v = mig.vaerdiR(i);
            ctx.save();
            ctx.strokeStyle = "rgba(120, 110, 90, 0.25)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(r.x, r.y - 3.5);
            ctx.lineTo(r.x + r.b, r.y - 3.5);
            ctx.stroke();
            ctx.restore();
            tekst(ctx, l.navn, r.x + 6, r.y + r.h / 2 + 1, 19, F.TEKST, "left", "500");
            if (l.tilstand === "spm") spm(ctx, v, 20);
            else if (l.tilstand === "vis") {
                ctx.save();
                ctx.fillStyle = F.GROEN_L;
                rundt(ctx, v.x, v.y, v.b, v.h, 7);
                ctx.fill();
                ctx.restore();
                var t = typeof l.v === "number" ? String(Math.round(l.v * 100) / 100).replace(".", ",") : String(l.v);
                tekst(ctx, t, v.x + v.b / 2, v.y + v.h / 2 + 1, 21, F.GROEN, "center", "700");
            }
        });
    };

    /* Fane 1, opgave 1: vand og heptan ved siden af hinanden */
    P.tegnBegge = function (ctx) {
        tekst(ctx, "Vand og heptan", KORT.x + 24, KORT.y + 33, 25, F.TEKST, "left", "600");
        var y = KORT.y + 70, h = KORT.h - 120;
        var rv = { x: KORT.x + 30, y: y, b: 150, h: h }, rh = { x: KORT.x + 200, y: y, b: KORT.b - 230, h: h };
        this.tegnFormel(ctx, "vand", rv, 46);
        this.tegnFormel(ctx, "heptan", rh, 40);
        tekst(ctx, "vand, H₂O", rv.x + rv.b / 2, KORT.y + KORT.h - 34, 18, F.MAT, "center", "500");
        tekst(ctx, "heptan, C₇H₁₆", rh.x + rh.b / 2, KORT.y + KORT.h - 34, 18, F.MAT, "center", "500");
    };

    /* Udfordringen paa fane 3: en alkohol med to OH-grupper og en kaede med "?" */
    P.tegnUdf = function (ctx) {
        tekst(ctx, "En alkohol med to OH-grupper", KORT.x + 24, KORT.y + 33, 25, F.TEKST, "left", "600");
        var r = this.formelR();
        if (this.facit) {
            this.tegnFormel(ctx, "heptandiol", { x: r.x, y: r.y, b: r.b, h: r.h - 22 }, 44);  /* plads til navnet under */
            tekst(ctx, "heptan-1,7-diol", r.x + r.b / 2, r.y + r.h - 8, 17, F.MAT, "center", "500");
        } else {
            /* H−O−C−C−···−C−O−H med de to OH-grupper i blaat */
            var dele = ["H", "O", "C", "C", "···", "C", "O", "H"], u = 52, x0 = r.x + r.b / 2 - 3.5 * u, cy = r.y + r.h / 2;
            ctx.save();
            [[0, 1], [6, 7]].forEach(function (par) {
                ctx.fillStyle = M.BLAA.fyld;
                ctx.strokeStyle = M.BLAA.kant;
                ctx.lineWidth = 2;
                rundt(ctx, x0 + par[0] * u - 22, cy - 22, u + 44, 44, 22);
                ctx.fill();
                ctx.stroke();
            });
            ctx.strokeStyle = "#1d2129";
            ctx.lineWidth = 2.6;
            for (var i = 0; i < dele.length - 1; i++) {
                ctx.beginPath();
                ctx.moveTo(x0 + i * u + 15, cy);
                ctx.lineTo(x0 + (i + 1) * u - 15, cy);
                ctx.stroke();
            }
            ctx.font = "600 26px 'Segoe UI', sans-serif";
            ctx.fillStyle = "#1d2129";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            dele.forEach(function (d, k) { ctx.fillText(d, x0 + k * u, cy + 1); });
            ctx.restore();
            tekst(ctx, "H-atomerne på carbonkæden er ikke tegnet", r.x + r.b / 2, r.y + r.h - 8, 16, F.MAT, "center", "400");
        }
        this.tegnLinjer(ctx);
    };

    /* Fri leg: stofferne til venstre paa kortet, formlen til hoejre */
    P.tegnFri = function (ctx, over) {
        var mig = this;
        tekst(ctx, "Vælg et stof", KORT.x + 24, KORT.y + 33, 22, F.TEKST, "left", "600");
        D.FRI.forEach(function (id, j) {
            var r = mig.friKnapR(j), valgt = mig.stof === id, o = over === "fri-" + id;
            ctx.save();
            rundt(ctx, r.x, r.y, r.b, r.h, 9);
            ctx.fillStyle = valgt ? "#2f3a4a" : (o ? "#ffffff" : "#f1ede3");
            ctx.fill();
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = valgt ? "#2f3a4a" : (o ? "#d39d12" : "#cfc6b0");
            ctx.stroke();
            ctx.restore();
            var navn = D.stof(id).navn, px = bredde(ctx, navn, 16, "500") > r.b - 14 ? 13.5 : 16;
            tekst(ctx, navn, r.x + r.b / 2, r.y + r.h / 2 + 1, px, valgt ? "#ffffff" : F.TEKST, "center", "500");
        });
        if (this.stof) {
            var f = this.formelR();
            tekst(ctx, D.stort(D.stof(this.stof).navn), f.x + f.b / 2, KORT.y + 33, 20, F.TEKST, "center", "600");
            this.tegnFormel(ctx, this.stof, f, 40);
        }
    };

    NK.SimVH = SimVH;
}());
