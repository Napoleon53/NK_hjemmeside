/* =====================================================================
   sim_begr.js - fane 3: begraensende maengde

   To reaktanter med kendt masse (den gamle c5.5 opgave 4 med magnesium
   og saltsyre og fem andre). Eleven regner begge stofmaengder, vaelger
   det stof, der slipper op foerst, og regner saa produktet.

   Paa bordet har hvert stof sin hylde. Naar stofmaengden er fundet, kommer
   poserne med 1 mol ud af feltet i skemaet og ned paa hylden, én ad gangen.
   Eleven vaelger, hvad der slipper op (svarene paa kortet eller et klik paa
   raekken), og proever det saa selv: et klik paa bakken fylder ét saet, som
   gaar gennem pilen. Et saet er lige saa mange poser af hvert stof, som
   koefficienterne siger. Det sidste klik viser det saet, der ikke kan fyldes:
   den plads, der mangler, er orange, og det andet stof gaar tilbage som rest.
   Vaelger eleven forkert, sker det samme, og forklaringen kommer bagefter.
   Produktets poser kommer foerst, naar eleven har regnet dets stofmaengde;
   foer det ville antallet af poser vaere facit. (Runde T12b, 1. dec. 2026,
   Niels: "grafikken lidt hurtigt og vupti nede i bunden.. man når ikke at
   forstå den logik der ligger bag den, når man trykker på S".)

   Tallene: foerste gang de tal, der staar i D.BEGR. "Nye tal" traekker
   nye, hvor det begraensende stof giver 1 til 3 hele saet, og der er
   0,5 til 2 mol af det andet til overs.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var Tg = NK.Tegn;

    function SimBegr() {
        var mig = this;
        this.startFane();
        this.igenKnap = NK.el("begr-igen");
        this.igenKnap.addEventListener("click", function () { mig.seIgen(); });
        this.brugt = {};
        this.introNu = true;
        this.nr = -1;
        var i = this.naesteUloeste();
        this.vaelg(i >= 0 ? i : 0, false);
    }

    var P = SimBegr.prototype;

    NK.Fane.paa(P, { navn: "begr", opgaver: D.BEGR, naesteFane: null, zone: [146, 130] });

    /* ----- Tallene ---------------------------------------------------------------------
       Et saet med det begraensende stof L og det andet stof E: nL = kL · saet,
       nE = kE · saet + rest. */
    P.muligeTal = function (o) {
        var r = D.reaktion(o.r), ud = [];
        [o.a, o.b].forEach(function (L) {
            var E = L === o.a ? o.b : o.a;
            var kL = r.led[D.plads(r, L)].k, kE = r.led[D.plads(r, E)].k;
            [1, 2, 3].forEach(function (saet) {
                if (kL * saet > D.BEGR_MAKS) return;
                [0.5, 1, 1.5, 2].forEach(function (rest) {
                    if (kE * saet + rest > D.BEGR_MAKS) return;
                    if (rest / kE / saet < 0.2) return;
                    ud.push({ L: L, saet: saet, rest: rest });
                });
            });
        });
        return ud;
    };

    P.lavSpec = function (i, nyeTal) {
        var o = D.BEGR[i], r = D.reaktion(o.r);
        var tal = o.std;
        if (nyeTal || this.brugt[o.id]) {
            var mulige = this.muligeTal(o), sidst = this.brugt[o.id];
            var andre = mulige.filter(function (t) { return !sidst || t.L !== sidst.L || t.saet !== sidst.saet || t.rest !== sidst.rest; });
            tal = NK.tilfaeldig(andre.length ? andre : mulige);
        }
        this.brugt[o.id] = tal;
        var L = tal.L, E = L === o.a ? o.b : o.a;
        var kL = r.led[D.plads(r, L)].k, kE = r.led[D.plads(r, E)].k;
        var n = {};
        n[L] = kL * tal.saet;
        n[E] = kE * tal.saet + tal.rest;
        var givet = {};
        [o.a, o.b].forEach(function (s) { givet[s] = Math.round(n[s] * D.stof(s).M) / 100; });
        this.x = { o: o, tal: tal, L: L, E: E, n: n, givet: givet };
        return {
            r: r, givet: givet, kilde: L, visM: [o.a, o.b, o.p],
            spoerg: [[o.a, "n"], [o.b, "n"], "valg", [o.p, "n"], [o.p, "m"]]
        };
    };

    /* Opgaven paa kortet: de to kendte masser og spoergsmaalet */
    P.kortTekst = function () {
        var o = this.x.o, g = this.x.givet;
        /* Under valget staar kun spoergsmaalet; masserne staar i skemaet og paa hylderne */
        if (this.valgData()) return "";
        return NK.html(o.tekst).replace("{a} g", D.tekstMasse(g[o.a]) + "\u00a0g").replace("{b} g", D.tekstMasse(g[o.b]) + "\u00a0g");
    };

    P.nyOpgave = function () {
        var r = this.opg.r, o = this.x.o;
        this.jA = D.plads(r, o.a);
        this.jB = D.plads(r, o.b);
        this.jP = D.plads(r, o.p);
        this.a = { fase: 0, t: 0, nr: 0 };
        this.film = null;
        this.saet = this.x.tal.saet;
        this.valgtJ = -1;
        this.valgBliv = null;
        this.pTid = null;
    };

    /* ----- Valget ----------------------------------------------------------------------------
       Valget staar paa kortet som et spoergsmaal med to svar. Et svar (eller
       et klik paa poserne) vaelger kun; Indsend svar sender ind. Mens poserne
       reagerer, er svarene laast. Bagefter bliver kortet paa spoergsmaalet:
       det valgte svar er groent (eller roedt, og det rigtige gult),
       forklaringen staar under, og Naeste skridt fører videre. */
    P.reagerer = function () { return !!(this.a && this.a.fase !== 3 && (this.film || this.a.fase === 1)); };

    P.valgData = function () {
        if (!this.opg || this.faerdig) return null;
        /* Mens poserne kommer ned paa hylden, venter spoergsmaalet (REGELSAET 72) */
        if (this.film && this.film.slags === "poser") return null;
        var aktiv = this.skema.naeste() === "valg";
        var vist = this.reagerer() || (this.venter && this.valgBliv);
        if (!aktiv && !vist) return null;
        var o = this.x.o, mig = this, kilde = this.opg.kilde, vb = this.valgBliv;
        var svar = [[this.jA, o.a], [this.jB, o.b]].map(function (x) {
            var j = x[0], s = { j: j, t: D.stof(x[1]).formel + " slipper op først" };
            if (aktiv) { s.valgt = mig.valgtSvar === j; return s; }
            s.laast = true;
            if (mig.reagerer()) { s.valgt = mig.valgtJ === j; s.dim = mig.valgtJ !== j; return s; }
            if (vb.svar) { s.svarVist = j === kilde; s.dim = j !== kilde; return s; }
            if (j === mig.valgtJ) { s.rigtig = j === kilde; s.forkert = j !== kilde; }
            else if (j === kilde) s.svarVist = true;
            else s.dim = true;
            return s;
        });
        return { spm: "Hvilket stof slipper op først?", svar: svar };
    };

    P.valgTekst = function () {
        var o = this.x.o;
        return "Vælg " + D.stof(o.a).formel + " eller " + D.stof(o.b).formel + " på kortet, og tryk Indsend svar.";
    };

    P.valgHint = function () {
        var r = this.opg.r, o = this.x.o;
        var kA = r.led[this.jA].k, kB = r.led[this.jB].k;
        var br = NK.Skema.broek;
        return "Del hver stofmængde med sin koefficient, " + br("n(" + D.stof(o.a).formel + ")", kA) + " og " +
            br("n(" + D.stof(o.b).formel + ")", kB) + ". Det stof, der giver det mindste tal, slipper op først.";
    };

    /* Den paene begrundelse til panelet */
    P.valgHTML = function () {
        var r = this.opg.r, o = this.x.o, n = this.opg.n, br = NK.Skema.broek;
        var kA = r.led[this.jA].k, kB = r.led[this.jB].k;
        var A = D.stof(o.a).formel, B = D.stof(o.b).formel;
        return br("n(" + A + ")", kA) + " = " + br(D.tekstN(n[this.jA]) + " mol", kA) + " = " + D.tekstN(n[this.jA] / kA) + " mol og " +
            br("n(" + B + ")", kB) + " = " + br(D.tekstN(n[this.jB]) + " mol", kB) + " = " + D.tekstN(n[this.jB] / kB) + " mol. " +
            "<b>" + D.stof(this.x.L).formel + " slipper op først.</b>";
    };

    /* maade: "gaet" (eleven vaelger), eller "svar" (knappen Vis svaret) */
    P.vaelgBegr = function (j, maade) {
        var o = this.opg;
        if (!o || this.skema.naeste() !== "valg") return;
        var rigtig = j === o.kilde;
        o.valgt = true;
        this.valgtJ = j;
        this.valgRigtig = rigtig && maade !== "svar";
        if (!this.valgRigtig) this.brugtSvar = true;
        this.hjaelp = 0;
        this.valgSvar = maade === "svar";
        this.valgtSvar = null;
        this.a = { fase: 1, t: 0, nr: 0 };
        this.visLinjer();
        this.skema.byg();
        this.besked("Klik på bakken, til et af stofferne slipper op.", "peger");
        this.visKort();
    };

    /* Efter reaktionen bliver kortet paa valget med forklaringen, til eleven
       trykker Naeste skridt */
    P.efterReaktion = function () {
        var L = D.stof(this.x.L).formel, E = D.stof(this.x.E).formel;
        var linje = L + " slap op. " + E + " er til overs.", rigtig = true, maerke = "Rigtigt";
        if (this.valgSvar) { maerke = "Svaret"; rigtig = false; }
        else if (this.valgtJ >= 0 && !this.valgRigtig && this.valgtJ !== this.opg.kilde) {
            var r = this.opg.r, n = this.opg.n;
            var jV = this.valgtJ, jL = this.opg.kilde;
            var V = D.stof(r.led[jV].s).formel;
            if (n[jV] < n[jL]) {
                linje = "Der var færre mol " + V + ", men " + L + " skal bruges " + r.led[jL].k + " ad gangen. " + L + " slap op.";
            } else {
                linje = L + " slap op, ikke " + V + ". Del stofmængderne med koefficienterne.";
            }
            rigtig = false;
            maerke = "Ikke rigtigt";
        }
        /* Begrundelsen i panelet kommer foerst, naar eleven har set det */
        this.ekstra.push({ trin: "valg", html: this.valgHTML(), svar: !this.valgRigtig });
        this.visLinjer();
        this.valgBliv = { rigtig: rigtig, svar: this.valgSvar, maerke: maerke, html: NK.html(linje) };
        this.venter = true;
        this.hjaelp = 0;
        this.besked("", "");
        this.visKort();
    };

    P.slutLinje = function () {
        return D.tekstMasse(this.opg.m[this.jP]) + " g " + D.stof(this.x.o.p).formel + ".";
    };

    /* ----- Layout -------------------------------------------------------------------------------
       Runde T12b (1. dec. 2026): bordet har to hylder, én til hvert stof, en bakke med
       plads til ét saet (saa mange poser af hvert stof, som koefficienterne siger), pilen
       og pladsen til produktet. */
    P.layout = function () {
        var W = this.L.b, H = this.L.h;
        var lay = { W: W, H: H };
        var kant = NK.klamp(W * 0.014, 8, 16);
        /* Bordet staar nederst i scenen: forkanten gaar helt ned til bunden */
        lay.bordY = Math.round(H - NK.klamp(H * 0.058, 34, 44));
        /* Kortet staar oeverst; tavlen begynder under det */
        lay.zone = this.kortZone();
        var y0 = this.top();
        var tH = NK.klamp((H - y0) * 0.47, 165, 380);
        lay.tavle = { x: kant + 6, y: y0, b: W - 2 * kant - 12, h: tH };
        var ind = NK.klamp(lay.tavle.b * 0.03, 8, 22);
        this.skema.layout({ x: lay.tavle.x + ind, y: lay.tavle.y + ind * 0.6, b: lay.tavle.b - 2 * ind, h: tH - ind * 1.2 }, this.L.ctx);
        var zoneTop = lay.tavle.y + tH + 14;
        var A = lay.bordY - zoneTop;
        lay.zoneTop = zoneTop;
        lay.skiltB = NK.klamp(W * 0.105, 84, 120);
        lay.x0 = kant + lay.skiltB + 10;          /* her begynder poserne */
        lay.x1 = W * 0.485;                       /* og her slutter hylderne */
        /* Posen: to hylder i hoejden, og alle poserne af et stof paa én raekke */
        var n = this.x ? this.x.n : {}, flest = 3;
        Object.keys(n).forEach(function (s) { flest = Math.max(flest, Math.ceil(n[s] - 0.01)); });
        lay.pose = NK.klamp(Math.min(A / 2 - 14, (lay.x1 - lay.x0) / (flest * 0.96)), 24, 140);
        lay.yB = lay.bordY - 2;
        lay.yA = lay.yB - Math.max(lay.pose + 16, A / 2 - 4);
        /* Bakken med ét saet */
        lay.bakke = { x: W * 0.505, b: W * 0.175, y: lay.yA - lay.pose - 6, h: lay.yB - lay.yA + lay.pose + 8 };
        lay.pilX0 = lay.bakke.x + lay.bakke.b + 8;
        lay.pilX1 = lay.pilX0 + W * 0.075;
        lay.pilY = (lay.yA - lay.pose + lay.yB) / 2;
        lay.prod = { x: lay.pilX1 + 8, y: lay.bakke.y, b: W - kant - lay.pilX1 - 8, h: lay.bakke.h };
        lay.xP = lay.prod.x + lay.prod.b / 2;
        this.lay = lay;
        if (this.igenKnap) {
            this.igenKnap.style.left = Math.round(lay.bakke.x + lay.bakke.b / 2) + "px";
            this.igenKnap.style.top = Math.round(lay.bordY + 4) + "px";
        }
        this.saetAnker("skema", lay.tavle.x, lay.tavle.y, lay.tavle.b, tH);
        this.saetAnker("bord", kant, zoneTop, W - 2 * kant, lay.bordY - zoneTop + 8);
    };

    /* ----- Tid og film (REGELSAET 72) --------------------------------------------------------------
       film: { slags: "poser", j, t, slut }  poserne kommer ud af feltet i skemaet, hvor
                                             eleven lige har skrevet, og ned paa hylden
             { slags: "saet", t, slut }      ét helt saet: op paa bakken og gennem pilen
             { slags: "forsoeg", t, slut }   det saet, der ikke kan fyldes
       Mens filmen koerer, kommer der ikke ny tekst paa kortet. Et klik springer frem. */
    var SAET = { op: 0.9, lys: 0.5, vaek: 0.7 };
    var FORSOEG = { op: 0.9, mangler: 2.0, hjem: 0.8 };
    SAET.slut = SAET.op + SAET.lys + SAET.vaek;
    FORSOEG.slut = FORSOEG.op + FORSOEG.mangler + FORSOEG.hjem;

    P.efterLoest = function (id) {
        var mig = this;
        [this.jA, this.jB, this.jP].forEach(function (j) {
            if (id !== j + "_n") return;
            mig.stopGensyn();
            var antal = Tg.posePladser(mig.opg.n[j], 0, 0, 10, 12).length;
            if (j === mig.jP) mig.pTid = mig.tid;
            mig.film = { slags: "poser", j: j, t: 0, antal: antal, takt: Math.min(0.5, 2 / antal) };
            mig.film.slut = 0.35 + antal * mig.film.takt + 0.8;
        });
    };

    P.slutFilm = function () {
        var f = this.film;
        if (!f) return;
        this.film = null;
        if (f.slags === "poser") {
            if (!this.faerdig) {
                if (this.fast.html.indexOf("b-maerke") >= 0 && this.fast.klasse === "god") this.naesteLinje('<span class="b-maerke">Rigtigt</span>', "god");
                else if (this.fast.klasse !== "gul") this.naesteLinje("", "");
            }
            this.visKort();
            this.fokus();
        } else if (f.slags === "saet") {
            this.a.nr = Math.min(this.a.nr + 1, this.saet);
            /* Gensynet koerer selv videre, ét saet ad gangen */
            if (this.a.fase === 3) this.naesteIGensyn();
        } else if (this.a.fase === 3) {
            this.a = { fase: 2, t: 0, nr: this.saet };
        } else {
            this.a = { fase: 2, t: 0, nr: this.saet };
            this.efterReaktion();
        }
    };

    /* Mens en film koerer, siger kortet kun Rigtigt; naeste skridt kommer bagefter */
    var naesteLinje0 = P.naesteLinje, fokus0 = P.fokus, tjekCelle0 = P.tjekCelle, enter0 = P.enter;
    P.naesteLinje = function (foer, slags) {
        if (this.film) { this.besked(foer || "", slags || ""); return; }
        naesteLinje0.call(this, foer, slags);
    };
    P.fokus = function () { if (!this.film) fokus0.call(this); };
    P.tjekCelle = function (id) {
        if (this.film && this.film.slags === "poser") this.slutFilm();
        this.stopGensyn();
        tjekCelle0.call(this, id);
    };
    P.enter = function () {
        if (this.film && this.film.slags === "poser") { this.slutFilm(); return; }
        if (this.a.fase === 1) { this.klikSaet(); return; }
        enter0.call(this);
    };

    /* Eleven fylder selv bakken: ét saet pr. klik. Naar et af stofferne er sluppet op,
       viser naeste klik, hvad der mangler. */
    P.klikSaet = function () {
        if (this.a.fase !== 1 || this.film) return false;
        var hel = this.a.nr < this.saet;
        this.film = hel ? { slags: "saet", t: 0, slut: SAET.slut } : { slags: "forsoeg", t: 0, slut: FORSOEG.slut };
        return true;
    };

    /* Se igen: alle saet én gang til, af sig selv og i samme rolige takt. Kortet er uroert */
    P.seIgen = function () {
        if (this.film || this.a.fase !== 2) return;
        this.a = { fase: 3, t: 0, nr: 0 };
        this.naesteIGensyn();
    };

    P.naesteIGensyn = function () {
        var hel = this.a.nr < this.saet;
        /* Et halvt sekund i ro foer hvert saet */
        this.film = hel ? { slags: "saet", t: -0.5, slut: SAET.slut } : { slags: "forsoeg", t: -0.5, slut: FORSOEG.slut };
    };

    P.stopGensyn = function () {
        if (this.a.fase !== 3) return;
        this.film = null;
        this.a = { fase: 2, t: 0, nr: this.saet };
    };

    P.opdaterScene = function (dt) {
        var vis = this.a && this.a.fase === 2 && !this.film;
        if (this.igenKnap.hidden === vis) this.igenKnap.hidden = !vis;
        if (this.a) this.a.t += dt;
        /* Feltet til naeste tal er lukket, mens noget bevaeger sig (REGELSAET 72) */
        this.skema.vaert.classList.toggle("venter", this.reagerer());
        if (!this.film) return;
        this.film.t += dt;
        if (this.film.t >= this.film.slut) this.slutFilm();
    };

    /* ----- Tegning ------------------------------------------------------------------------------- */
    P.tegn = function () {
        var ctx = this.L.ctx, lay = this.lay;
        if (!lay || !this.opg) return;
        Tg.rum(ctx, lay.W, lay.H, lay.bordY + 6);
        Tg.tavle(ctx, lay.tavle);
        this.skema.tegn(ctx, this.tid);
        Tg.bord(ctx, 0, lay.W, lay.bordY, lay.H);
        this.tegnBord(ctx);
    };

    /* Poserne af et stof paa én raekke fra venstre */
    P.raekke = function (n, y) {
        var lay = this.lay, s = lay.pose;
        return Tg.posePladser(n, 0, y, s, 12).map(function (p, i) { return { x: lay.x0 + (i + 0.5) * s * 0.96, y: y, andel: p.andel }; });
    };

    /* Pladserne paa bakken: k poser paa stoffets hylde */
    P.bakkePladser = function (k, y) {
        var b = this.lay.bakke, s = Math.min(this.lay.pose, (b.b - 12) / (k * 0.96)), ud = [];
        for (var i = 0; i < k; i++) ud.push({ x: b.x + b.b / 2 + (i - (k - 1) / 2) * s * 0.96, y: y, s: s });
        return ud;
    };

    P.produktPladser = function (n) {
        var p = this.lay.prod, antal = Tg.posePladser(n, 0, 0, 10, 12).length;
        var pr = Math.min(antal, 3), raekker = Math.ceil(antal / pr);
        var s = NK.klamp(Math.min((p.b - 10) / (pr * 0.96), (p.h - 34) / (1 + (raekker - 1) * 0.9)), 22, this.lay.pose * 1.1);
        return Tg.posePladser(n, this.lay.xP, this.lay.yB - 22, s, pr).map(function (q) {
            return { x: q.x, y: q.y, andel: q.andel, s: s };
        });
    };

    function bue(p0, p1, t, hoejde) {
        var u = NK.blod(t);
        return { x: NK.lerp(p0.x, p1.x, u), y: NK.lerp(p0.y, p1.y, u) - Math.sin(u * Math.PI) * hoejde };
    }

    function klampTid(t, fra, dur) { return NK.klamp((t - fra) / dur, 0, 1); }

    P.tegnBord = function (ctx) {
        var lay = this.lay, o = this.x.o, r = this.opg.r, a = this.a, mig = this, f = this.film;
        var s = lay.pose, valgNu = this.skema.naeste() === "valg" && !f;
        var stP = D.stof(o.p), b = lay.bakke, svag = "rgba(170, 178, 192, 0.5)";
        var beggeFundet = [this.jA, this.jB].every(function (j) { var c = mig.skema.celle(j + "_n"); return c.status === "ok" || c.status === "svar"; }) &&
            !(f && f.slags === "poser" && f.j !== this.jP);
        var stoffer = [{ j: this.jA, s: o.a, y: lay.yA }, { j: this.jB, s: o.b, y: lay.yB }];
        var nr = a.nr || 0;

        /* Hylden til det oeverste stof */
        ctx.save();
        ctx.fillStyle = "#3a3d4a";
        ctx.fillRect(lay.x0 - lay.skiltB - 6, lay.yA, lay.x1 - lay.x0 + lay.skiltB + 6, 5);
        ctx.restore();

        /* Bakken, pilen og pladsen til produktet, naar begge stofmaengder er fundet */
        if (beggeFundet) {
            ctx.save();
            NK.rundtRekt(ctx, b.x, b.y, b.b, b.h, 12);
            ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
            ctx.fill();
            var klar = a.fase === 1 && !f;
            var lys = f && f.slags === "saet" && f.t > SAET.op && f.t < SAET.op + SAET.lys;
            ctx.lineWidth = klar || lys ? 3.5 : 1.6;
            ctx.strokeStyle = lys ? "#3fae72" : (klar ? "#f2c53d" : "#6b7180");
            ctx.stroke();
            ctx.restore();
            Tg.reaktionsPil(ctx, lay.pilX0, lay.pilX1, lay.pilY, "", { lys: f && f.slags === "saet" && f.t > SAET.op + SAET.lys ? 0.8 : 0 });
            if (this.pTid === null) {
                ctx.save();
                NK.rundtRekt(ctx, lay.prod.x, lay.prod.y, lay.prod.b, lay.prod.h, 12);
                ctx.setLineDash([7, 6]);
                ctx.lineWidth = 1.5;
                ctx.strokeStyle = "#4a4f5e";
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = "#8f97a3";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.font = "500 " + NK.klamp(s * 0.36, 16, 26) + "px Lexend, 'Segoe UI', sans-serif";
                ctx.fillText(stP.formel + "  ?", lay.xP, lay.pilY);
                ctx.restore();
            }
        }

        stoffer.forEach(function (x) {
            var st = D.stof(x.s), c = mig.skema.celle(x.j + "_n"), k = r.led[x.j].k;
            var vist = c.status === "ok" || c.status === "svar";
            /* Skiltet med massen staar foran raekken */
            Tg.maerkat(ctx, lay.x0 - 6 - lay.skiltB / 2, x.y - s * 0.5, D.tekstMasse(mig.x.givet[x.s]) + " g " + st.formel, { farve: "#e9e6dc", px: NK.klamp(lay.skiltB * 0.12, 11, 14) });
            var pl = vist ? mig.raekke(mig.opg.n[x.j], x.y) : [];
            var bp = beggeFundet ? mig.bakkePladser(k, x.y) : [];
            var valgt = valgNu && mig.valgtSvar === x.j;

            /* Under valget har begge raekker en ramme, der kan klikkes paa */
            if (valgNu) {
                ctx.save();
                NK.rundtRekt(ctx, lay.x0 - 4, x.y - s * 1.05, pl.length * s * 0.96 + 8, s * 1.08, 10);
                ctx.lineWidth = valgt ? 3.5 : 2;
                ctx.strokeStyle = valgt ? "#3d9ee0" : "rgba(242, 197, 61, 0.75)";
                if (valgt) { ctx.fillStyle = "rgba(61, 158, 224, 0.16)"; ctx.fill(); }
                ctx.stroke();
                ctx.restore();
            }

            /* Bakkens tomme pladser: et saet. I forsoeget lyser den plads, der mangler, orange */
            var iForsoeg = f && f.slags === "forsoeg", mangler = iForsoeg && f.t > FORSOEG.op && f.t < FORSOEG.op + FORSOEG.mangler;
            var hele = pl.filter(function (p) { return p.andel >= 1; }).length;
            var brugt = k * nr, maerkeMangler = false;
            bp.forEach(function (q, i) {
                var fyldt = iForsoeg && i < Math.min(k, pl.length - brugt);
                var orange = mangler && !fyldt;
                if (a.fase === 2 && x.j === mig.opg.kilde) orange = true;
                Tg.pose(ctx, q.x, q.y, q.s, st, { omrids: orange ? "#f0913a" : svag });
                if (orange && i === k - 1) maerkeMangler = true;
            });

            if (!vist) return;
            /* Poserne: de brugte er omrids, det aktuelle saet er paa vej, resten staar */
            var kommer = f && f.slags === "poser" && f.j === x.j;
            var felt = mig.skema.feltRekt(x.j + "_n");
            var rest = [];
            pl.forEach(function (p, i) {
                var masse = undefined;
                if (kommer) {
                    var tk = klampTid(f.t, 0.35 + i * f.takt, 0.8);
                    if (tk <= 0) return;
                    var qk = bue({ x: felt.cx, y: felt.cy + felt.h }, p, tk, 0);
                    Tg.pose(ctx, qk.x, qk.y, s * (0.35 + 0.65 * NK.blod(tk)), st, { andel: p.andel });
                    return;
                }
                var erBrugt = i < Math.min(brugt, hele);
                if (erBrugt) { Tg.pose(ctx, p.x, p.y, s, st, { andel: p.andel, omrids: "rgba(170, 178, 192, 0.28)" }); return; }
                var pladsNr = i - brugt;
                if (f && f.slags === "saet" && pladsNr < k) {
                    var q = bp[pladsNr], t1 = klampTid(f.t, 0, SAET.op), t2 = klampTid(f.t, SAET.op + SAET.lys, SAET.vaek);
                    Tg.pose(ctx, p.x, p.y, s, st, { andel: p.andel, omrids: "rgba(170, 178, 192, 0.28)" });
                    var pos = t2 > 0 ? { x: NK.lerp(q.x, lay.pilX1 - 6, NK.blod(t2)), y: NK.lerp(q.y, lay.pilY + s * 0.2, NK.blod(t2)) } : bue(p, q, t1, s * 0.25);
                    Tg.pose(ctx, pos.x, pos.y, NK.lerp(s, q.s, t1) * (1 - 0.5 * t2), st, { andel: p.andel, alfa: 1 - klampTid(t2, 0.6, 0.4) });
                    return;
                }
                if (iForsoeg && pladsNr < k && bp[pladsNr]) {
                    var qf = bp[pladsNr], tf = f.t < FORSOEG.op + FORSOEG.mangler ? klampTid(f.t, 0, FORSOEG.op) : 1 - klampTid(f.t, FORSOEG.op + FORSOEG.mangler, FORSOEG.hjem);
                    var pf = bue(p, qf, tf, s * 0.25);
                    if (tf > 0.02) Tg.pose(ctx, p.x, p.y, s, st, { andel: p.andel, omrids: "rgba(170, 178, 192, 0.28)" });
                    Tg.pose(ctx, pf.x, pf.y, NK.lerp(s, qf.s, tf), st, { andel: p.andel });
                    return;
                }
                Tg.pose(ctx, p.x, p.y, s, st, { andel: p.andel });
                rest.push(p);
            });
            if (maerkeMangler) Tg.maerkat(ctx, b.x + b.b / 2, x.y - bp[0].s * 0.12, "mangler", { px: 13 });
            if (a.fase === 2) {
                if (rest.length) {
                    var xv = rest[0].x - s * 0.5, xh = rest[rest.length - 1].x + s * 0.5;
                    ctx.save();
                    NK.rundtRekt(ctx, xv, x.y - s * 1.05, xh - xv, s * 1.08, 10);
                    ctx.setLineDash([7, 5]);
                    ctx.lineWidth = 2.5;
                    ctx.strokeStyle = "#f0913a";
                    ctx.stroke();
                    ctx.restore();
                    Tg.maerkat(ctx, (xv + xh) / 2, x.y - s * 1.0, "til overs", { px: 13 });
                } else {
                    Tg.maerkat(ctx, lay.x0 + pl.length * s * 0.48, x.y - s * 0.5, "sluppet op", { px: 13, farve: "#f5c08a" });
                }
            }
        });

        /* Opfordringen staar paa bakken, hvor det sker (REGELSAET 19-21) */
        if (a.fase === 1 && !f) {
            ctx.save();
            var bx = b.x + b.b / 2, by = b.y - 2;
            ctx.font = "600 15px Lexend, 'Segoe UI', sans-serif";
            var bt = "Klik: fyld bakken", bw = ctx.measureText(bt).width + 24;
            ctx.fillStyle = "#f2c53d";
            NK.rundtRekt(ctx, bx - bw / 2, by - 32, bw, 26, 8);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(bx - 8, by - 7);
            ctx.lineTo(bx + 8, by - 7);
            ctx.lineTo(bx, by + 4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#2a2206";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(bt, bx, by - 18);
            ctx.restore();
        }

        /* Produktet: poserne kommer foerst, naar eleven har regnet stofmaengden, og
           de kommer fra feltet i skemaet. Foer det ville antallet af poser vaere facit. */
        if (this.pTid !== null) {
            var fp = f && f.slags === "poser" && f.j === this.jP, feltP = this.skema.feltRekt(this.jP + "_n");
            this.produktPladser(this.opg.n[this.jP]).forEach(function (p, i) {
                var t = fp ? klampTid(f.t, 0.35 + i * f.takt, 0.8) : 1;
                if (t <= 0) return;
                var q = bue({ x: feltP.cx, y: feltP.cy + feltP.h }, p, t, 0);
                Tg.pose(ctx, q.x, q.y, p.s * (0.35 + 0.65 * NK.blod(t)), stP, { andel: p.andel });
            });
        }
        var mP = this.skema.celle(this.jP + "_m").status;
        if (mP === "ok" || mP === "svar") {
            Tg.maerkat(ctx, lay.xP, lay.yB - 10, D.tekstMasse(this.opg.m[this.jP]) + " g " + stP.formel, { farve: "#bfe8cf", px: 13 });
        }
    };

    /* ----- Musen: raekkerne kan vaelges, og bakken kan fyldes ------------------------------------ */
    P.hvilket = function (pt) {
        var lay = this.lay;
        if (!lay || pt.x > lay.x1 || pt.y < lay.yA - lay.pose * 1.1 || pt.y > lay.bordY) return -1;
        return pt.y <= lay.yA + 6 ? this.jA : this.jB;
    };

    P.paaBakken = function (pt) {
        var b = this.lay && this.lay.bakke;
        return !!b && pt.x > b.x - 12 && pt.x < b.x + b.b + 12 && pt.y > b.y - 40 && pt.y < b.y + b.h + 8;
    };

    P.overScene = function (pt) {
        if (!pt || this.film) return null;
        if (this.a.fase === 1) return this.paaBakken(pt) ? "bakke" : null;
        if (this.skema.naeste() !== "valg") return null;
        return this.hvilket(pt) >= 0 ? "pose" : null;
    };

    P.klikScene = function (pt) {
        /* Et klik for meget maa ikke springe noget over: kun bakken starter et saet,
           og et saet, der er i gang, koerer faerdigt (Niels 1. dec. 2026) */
        if (this.film) return true;
        if (this.a.fase === 1) {
            if (this.paaBakken(pt)) this.klikSaet();
            return true;
        }
        var j = this.hvilket(pt);
        if (j < 0) return false;
        if (this.skema.naeste() === "valg") {
            this.vaelgKortSvar(j);
            this.kortBesked("Du har valgt " + this.skema.stof(j).formel + ". Tryk Indsend svar på kortet.", 4);
            return true;
        }
        var st = this.skema.stof(j), c = this.skema.celle(j + "_n");
        if (c.status === "ok" || c.status === "svar") this.kortBesked(D.tekstN(this.opg.n[j]) + " mol " + st.formel + ". Én pose er 1 mol.", 4);
        else this.kortBesked(D.tekstMasse(this.x.givet[st.id]) + " g " + st.formel + ". Regn stofmængden ud i skemaet.", 4);
        return true;
    };

    NK.SimBegr = SimBegr;
}());
