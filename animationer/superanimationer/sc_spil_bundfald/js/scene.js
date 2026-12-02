/* =====================================================================
   scene.js - glasset, kortene, bundfaldet og effekterne

   Glasset er sprites/baegerglas.svg (viewBox 1000 x 800) i fast forhold,
   nederst i midten af scenen. Maalene herunder er i glassets enheder.
   Kortene er DOM (skarp tekst i Lexend), bundfaldet og effekterne tegnes
   paa to lag canvas: bag kortene (uklarheden, bundfaldet, skyen, kornene og
   guldregnen) og foran dem (bobler, gnister, ringe, konfetti og point).

   Et rigtigt svar: kortet bliver groent, og i dets sted dannes en farvet
   sky, der synker som korn. Hvert korn laegger sit bidrag i et baand af
   bundfaldet, hvor det lander. Hver fjerde fagord skifter farven.

   var sc = new NK.Scene(elementer); sc.forbind(spil); sc.tegn(dt);
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};

    var G = { B: 1000, H: 800, venstre: 78, hoejre: 922, overflade: 112, bund: 758, hjoerne: 40 };
    var KORT_MAKS = 330, KORT_MIN = 200;
    var SOEJLER = 48;                      // bundfaldets overflade er delt i saa mange soejler

    /* Bundfaldets farver, en ny for hver fire fagord: blyiodid, kobber(II)-
       hydroxid, soelvchlorid, jern(III)hydroxid, nikkel(II)hydroxid,
       antimon(III)sulfid, cobalt(II)carbonat og kobber(II)sulfid. */
    var FARVER = [
        { navn: "gul", fyld: "#f4cf4d", korn: "#d3a520" },
        { navn: "blaa", fyld: "#74b2e4", korn: "#3f81bd" },
        { navn: "hvid", fyld: "#f2f1ec", korn: "#b4bac1" },
        { navn: "rødbrun", fyld: "#b96a41", korn: "#8a4525" },
        { navn: "grøn", fyld: "#8fd09c", korn: "#559a66" },
        { navn: "orange", fyld: "#f0994a", korn: "#c96c1d" },
        { navn: "rosa", fyld: "#df97bd", korn: "#b5628f" },
        { navn: "sort", fyld: "#4b5160", korn: "#2b303b" }
    ];
    var UKLAR_FARVE = "#8d8168";

    function froe(n) {
        return function () {
            n = (n * 1664525 + 1013904223) >>> 0;
            return n / 4294967296;
        };
    }

    function Scene(el) {
        this.el = el;                      // { scene, glas, bag, for, kortlag }
        this.kort = {};                    // id -> { el, data }
        this.partikler = [];
        this.tekster = [];
        this.baand = [];                   // bundfaldet nedefra: { farve, tyk: [], korn: [] }
        this.visUklar = 0;                 // den tegnede uklarhed (glider efter spillet)
        this.tid = 0;
        var r = froe(1971);
        this.slam = [];
        for (var i = 0; i < 260; i++) this.slam.push([r(), r(), 0.7 + r() * 1.6, r()]);
        this.maal();
    }

    /* Glassets plads i scenen i px. */
    Scene.prototype.maal = function () {
        var s = this.el.scene;
        var W = s.clientWidth || 800, H = s.clientHeight || 600;
        var skala = Math.min((W - 24) / G.B, (H - 10) / G.H);
        skala = Math.max(0.25, skala);
        var gx = (W - G.B * skala) / 2, gy = H - G.H * skala - 4;
        this.W = W; this.H = H; this.skala = skala;
        this.gx = gx; this.gy = gy;
        this.venstre = gx + G.venstre * skala;
        this.hoejre = gx + G.hoejre * skala;
        this.overflade = gy + G.overflade * skala;
        this.bundY = gy + G.bund * skala;
        this.hoejde = this.bundY - this.overflade;
        var g = this.el.glas;
        g.style.left = gx + "px";
        g.style.top = gy + "px";
        g.style.width = G.B * skala + "px";
        g.style.height = G.H * skala + "px";

        var indre = this.hoejre - this.venstre;
        this.baner = Math.max(1, Math.min(3, Math.floor(indre / 250)));
        this.kortBredde = Math.max(KORT_MIN, Math.min(KORT_MAKS, indre / this.baner - 20));
        if (this.kortBredde * this.baner > indre - 8) this.kortBredde = indre / this.baner - 8;
        if (this.spil) this.spil.baner = this.baner;

        var dpr = window.devicePixelRatio || 1;
        [this.el.bag, this.el.for].forEach(function (c) {
            c.width = Math.round(W * dpr);
            c.height = Math.round(H * dpr);
            c.style.width = W + "px";
            c.style.height = H + "px";
            c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
        });
        var self = this;
        Object.keys(this.kort).forEach(function (id) { self.saetF0(self.kort[id]); });
    };

    Scene.prototype.forbind = function (spil) {
        this.spil = spil;
        spil.baner = this.baner;
        this.ryd();
    };

    Scene.prototype.ryd = function () {
        var self = this;
        Object.keys(this.kort).forEach(function (id) { self.kort[id].el.remove(); });
        this.kort = {};
        this.partikler = [];
        this.tekster = [];
        this.baand = [];
        this.visUklar = this.spil ? this.spil.uklar : 0;
    };

    /* ----- Kortene ---------------------------------------------------- */
    Scene.prototype.nytKort = function (k) {
        var o = this.spil.ord[k.i];
        var el = document.createElement("div");
        el.className = "krystal ind";
        el.style.width = this.kortBredde + "px";
        var p = document.createElement("p");
        p.className = "kr-tekst";
        p.textContent = o.tekst;
        var sk = document.createElement("p");
        sk.className = "kr-skelet";
        sk.setAttribute("aria-hidden", "true");
        /* Hjaelpen: det foerste bogstav og en streg for hvert af de andre,
           saa stregerne kan taelles. */
        NK.Ord.skelet(NK.Ord.hoved(o.ord)).replace(/ {3}/g, " ").split("").forEach(function (t) {
            var s = document.createElement("span");
            if (t === "_") s.className = "streg";
            else if (t === " ") s.className = "mellem";
            else { s.className = "tegn"; s.textContent = t; }
            sk.appendChild(s);
        });
        var svar = document.createElement("p");
        svar.className = "kr-svar";
        svar.textContent = "✓ " + o.ord;
        var indre = document.createElement("div");
        indre.className = "kr-indre";
        indre.appendChild(p);
        indre.appendChild(sk);
        indre.appendChild(svar);
        el.appendChild(indre);
        this.el.kortlag.appendChild(el);
        var v = { el: el, data: k, hoejde: 0 };
        this.kort[k.id] = v;
        this.saetF0(v);
        this.placer(v);
        window.setTimeout(function () { el.classList.remove("ind"); }, 30);
        this.plask(this.kortX(k), this.overflade);
        return v;
    };

    Scene.prototype.saetF0 = function (v) {
        v.hoejde = v.el.offsetHeight || 110;
        v.data.f0 = Math.max(0.08, Math.min(0.5, (v.hoejde + 12) / this.hoejde));
    };

    Scene.prototype.kortX = function (k) {
        var indre = this.hoejre - this.venstre;
        var bane = indre / this.baner;
        var plads = Math.max(0, bane - this.kortBredde - 10);
        return this.venstre + bane * (Math.min(k.bane, this.baner - 1) + 0.5) + k.skub * plads * 0.45;
    };

    Scene.prototype.placer = function (v) {
        var k = v.data, D = NK.Spil.D;
        var x = this.kortX(k) - this.kortBredde / 2;
        var y = this.overflade + this.spil.f(k) * this.hoejde - v.hoejde;
        /* Kortet glider ned i vaesken, staar stille og svinger saa roligt, mens det synker */
        var r = Math.max(0, Math.min(1, (k.alder - D.GLID - D.STAAR) / 1.5));
        var sving = r * Math.sin((k.alder - D.GLID - D.STAAR) * 0.9) * 5 * this.skala * (k.id % 2 ? 1 : -1);
        var drej = r * Math.sin((k.alder - D.GLID - D.STAAR) * 0.7) * 1.2 * (k.id % 2 ? 1 : -1);
        if (k.alder < D.GLID) y -= (1 - k.alder / D.GLID) * (1 - k.alder / D.GLID) * 60;
        v.el.style.transform = "translate(" + (x + sving).toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + drej.toFixed(2) + "deg)";
    };

    Scene.prototype.kortMidte = function (v) {
        return { x: this.kortX(v.data), y: this.overflade + this.spil.f(v.data) * this.hoejde - v.hoejde / 2 };
    };

    Scene.prototype.hjaelp = function (k) {
        var v = this.kort[k.id];
        if (v) v.el.classList.add("hjaelp");
    };

    /* Kortet lyser op, naar svaret var taet paa. */
    Scene.prototype.taet = function (k) {
        var v = this.kort[k.id];
        if (!v) return;
        v.el.classList.remove("taet");
        void v.el.offsetWidth;
        v.el.classList.add("taet");
    };

    Scene.prototype.loest = function (k, point, stime) {
        var v = this.kort[k.id];
        if (!v) return;
        delete this.kort[k.id];
        v.el.classList.add("loest");
        var self = this, m = this.kortMidte(v), spil = this.spil;
        var nr = spil.antalLoest - 1;
        this.tekster.push({ x: m.x, y: m.y - v.hoejde / 2 - 6, tekst: "+" + point, liv: 1.3, maks: 1.3, farve: "#1f7a4a" });
        this.ringe(m.x, m.y);
        window.setTimeout(function () {
            v.el.classList.add("opl");
            if (self.spil === spil) self.faeld(m.x, m.y, self.kortBredde, v.hoejde, nr, stime);
        }, 620);
        window.setTimeout(function () { v.el.remove(); }, 1400);
    };

    Scene.prototype.bund = function (k) {
        var v = this.kort[k.id];
        if (v) v.el.classList.add("bund");
    };

    /* Kortet smuldrer, og vaesken bliver mere uklar. */
    Scene.prototype.sloer = function (k) {
        var v = this.kort[k.id];
        if (!v) return;
        delete this.kort[k.id];
        var m = this.kortMidte(v);
        v.el.classList.add("smuldrer");
        for (var n = 0; n < 60; n++) {
            this.partikler.push({
                type: "slam", x: m.x + (Math.random() - 0.5) * this.kortBredde, y: m.y + (Math.random() - 0.5) * v.hoejde,
                vx: (Math.random() - 0.5) * 170, vy: -20 - Math.random() * 110, liv: 2.2, maks: 2.2,
                r: 2 + Math.random() * 5
            });
        }
        window.setTimeout(function () { v.el.remove(); }, 700);
    };

    /* ----- Bundfaldet ------------------------------------------------- */
    Scene.prototype.baandFor = function (nr) {
        var gruppe = Math.floor(nr / NK.Spil.D.ORD_PR_NIVEAU);
        for (var i = 0; i < this.baand.length; i++) if (this.baand[i].gruppe === gruppe) return this.baand[i];
        var r = froe(97 + gruppe * 31), tyk = [], korn = [];
        for (var c = 0; c <= SOEJLER; c++) tyk.push(0);
        for (var k = 0; k < 150; k++) korn.push([r(), r(), 0.6 + r() * 1.2, r()]);
        var b = { gruppe: gruppe, farve: FARVER[gruppe % FARVER.length], tyk: tyk, korn: korn };
        this.baand.push(b);
        this.baand.sort(function (x, y) { return x.gruppe - y.gruppe; });
        return b;
    };

    /* Bundfaldets hoejde i en soejle, i andele af vaeskens hoejde */
    Scene.prototype.hoejdeI = function (c) {
        var h = 0;
        for (var i = 0; i < this.baand.length; i++) h += this.baand[i].tyk[c];
        return h;
    };
    Scene.prototype.soejle = function (x) {
        var c = Math.round((x - this.venstre) / (this.hoejre - this.venstre) * SOEJLER);
        return Math.max(0, Math.min(SOEJLER, c));
    };
    Scene.prototype.topY = function (x) { return this.bundY - this.hoejdeI(this.soejle(x)) * this.hoejde; };

    Scene.prototype.laeg = function (p) {
        var c = this.soejle(p.x), sum = 0, v = [], i;
        for (i = -5; i <= 5; i++) {
            if (c + i < 0 || c + i > SOEJLER) continue;
            var w = Math.exp(-i * i / 8);
            v.push([c + i, w]);
            sum += w;
        }
        v.forEach(function (x) { p.baand.tyk[x[0]] += p.bidrag * x[1] / sum; });
    };

    /* Det oeverste baand falder til ro, saa overfladen bliver naesten plan. */
    Scene.prototype.udjaevn = function (dt) {
        if (!this.baand.length) return;
        var top = this.baand[this.baand.length - 1], h = [], c, sum0 = 0, sum1 = 0;
        for (c = 0; c <= SOEJLER; c++) { h.push(this.hoejdeI(c)); sum0 += top.tyk[c]; }
        var f = Math.min(0.45, dt * 9), g = Math.min(0.3, dt * 0.9), snit = 0;
        for (c = 0; c <= SOEJLER; c++) snit += h[c] / (SOEJLER + 1);
        for (c = 0; c <= SOEJLER; c++) {
            var v = h[Math.max(0, c - 1)], w = h[Math.min(SOEJLER, c + 1)];
            top.tyk[c] = Math.max(0, top.tyk[c] + f * ((v + w) / 2 - h[c]) + g * (snit - h[c]));
            sum1 += top.tyk[c];
        }
        if (sum1 > 0) for (c = 0; c <= SOEJLER; c++) top.tyk[c] *= sum0 / sum1;
    };

    /* ----- Effekter ------------------------------------------------- */
    Scene.prototype.plask = function (x, y) {
        for (var n = 0; n < 10; n++) {
            this.partikler.push({
                type: "boble", x: x + (Math.random() - 0.5) * this.kortBredde * 0.8, y: y + 6 + Math.random() * 20,
                vx: 0, vy: -10 - Math.random() * 18, liv: 0.9, maks: 0.9, r: 2 + Math.random() * 3
            });
        }
    };

    Scene.prototype.ringe = function (x, y) {
        for (var n = 0; n < 2; n++) {
            this.partikler.push({ type: "ring", x: x, y: y, vx: 0, vy: 0, liv: 0.75 + n * 0.2, maks: 0.75 + n * 0.2,
                r: this.kortBredde * (0.35 + n * 0.1) });
        }
    };

    /* Fagordet faelder ud: en farvet sky, der synker som korn. */
    Scene.prototype.faeld = function (cx, cy, b, h, nr, stime) {
        var baand = this.baandFor(nr), farve = baand.farve, s = this.skala, n;
        for (n = 0; n < 22; n++) {
            this.partikler.push({
                type: "sky", x: cx + (Math.random() - 0.5) * b * 0.9, y: cy + (Math.random() - 0.5) * h * 0.8,
                vx: (Math.random() - 0.5) * 26, vy: 8 + Math.random() * 46, liv: 1.5 + Math.random() * 0.7, maks: 2.2,
                r: (26 + Math.random() * 34) * Math.max(0.6, s), farve: farve.fyld
            });
        }
        for (n = 0; n < 16; n++) {
            var v = Math.random() * Math.PI * 2, fart = 60 + Math.random() * 130;
            this.partikler.push({
                type: "gnist", x: cx, y: cy, vx: Math.cos(v) * fart, vy: Math.sin(v) * fart,
                liv: 0.8, maks: 0.8, r: 3 + Math.random() * 4
            });
        }
        var antal = 110 + 14 * Math.min(6, stime - 1);
        var bidrag = NK.Spil.D.BUNDFALD_MAKS / this.spil.n * (SOEJLER + 1) / antal;
        for (n = 0; n < antal; n++) {
            this.partikler.push({
                type: "korn", x: cx + (Math.random() - 0.5) * b, y: cy + (Math.random() - 0.5) * h,
                vx: (Math.random() - 0.5) * 150, vy: -15 + Math.random() * 30, fald: (150 + Math.random() * 190) * Math.max(0.6, s),
                fase: Math.random() * 6, liv: 5, maks: 5, r: (1.8 + Math.random() * 2.6) * Math.max(0.75, s * 1.15),
                farve: Math.random() < 0.6 ? farve.fyld : farve.korn, baand: baand, bidrag: bidrag
            });
        }
    };

    /* Guldregn: fem rigtige i traek. Gyldne flager falder gennem hele glasset. */
    Scene.prototype.guldregn = function () {
        for (var n = 0; n < 130; n++) {
            this.partikler.push({
                type: "flage", x: this.venstre + 8 + Math.random() * (this.hoejre - this.venstre - 16),
                y: this.overflade + 4 - Math.random() * this.hoejde * 0.8,
                vx: (Math.random() - 0.5) * 24, vy: 90 + Math.random() * 110, liv: 4.2, maks: 4.2,
                r: 3 + Math.random() * 4, drej: Math.random() * 6, fart: 2 + Math.random() * 5
            });
        }
    };

    Scene.prototype.konfetti = function () {
        var farver = ["#3d9ee0", "#3fae72", "#f2c53d", "#e6892a", "#9b6bd6", "#e05446"];
        for (var n = 0; n < 160; n++) {
            this.partikler.push({
                type: "konfetti", x: Math.random() * this.W, y: -20 - Math.random() * this.H * 0.5,
                vx: (Math.random() - 0.5) * 60, vy: 80 + Math.random() * 120, liv: 4, maks: 4,
                r: 4 + Math.random() * 4, farve: farver[n % farver.length], drej: Math.random() * 6
            });
        }
    };

    /* ----- Tegning ---------------------------------------------------- */
    Scene.prototype.tegn = function (dt) {
        this.tid += dt;
        var self = this, spil = this.spil;
        if (spil) {
            this.visUklar += (spil.uklar - this.visUklar) * Math.min(1, dt * 1.8);
            if (Math.abs(spil.uklar - this.visUklar) < 0.002) this.visUklar = spil.uklar;
            Object.keys(this.kort).forEach(function (id) { self.placer(self.kort[id]); });
        }
        this.flyt(dt);
        this.udjaevn(dt);
        this.tegnBag();
        this.tegnFor(dt);
    };

    Scene.prototype.indreSti = function (c) {
        var s = this.skala, x0 = this.venstre, x1 = this.hoejre, y1 = this.bundY, r = G.hjoerne * s;
        c.beginPath();
        c.moveTo(x0, this.overflade);
        c.lineTo(x0, y1 - r);
        c.quadraticCurveTo(x0, y1, x0 + r, y1);
        c.lineTo(x1 - r, y1);
        c.quadraticCurveTo(x1, y1, x1, y1 - r);
        c.lineTo(x1, this.overflade);
        c.closePath();
    };

    Scene.prototype.tegnBag = function () {
        var c = this.el.bag.getContext("2d"), self = this, i, p;
        c.clearRect(0, 0, this.W, this.H);
        var x0 = this.venstre, b = this.hoejre - x0, s = this.skala;
        c.save();
        this.indreSti(c);
        c.clip();

        /* Uklarheden */
        if (this.visUklar > 0.01) {
            c.fillStyle = UKLAR_FARVE;
            c.globalAlpha = 0.1 * this.visUklar;
            c.fillRect(x0, this.overflade, b, this.hoejde);
            var antal = this.visUklar * this.slam.length / NK.Spil.D.UKLAR_MAKS;
            for (i = 0; i < antal && i < this.slam.length; i++) {
                var sl = this.slam[i];
                c.globalAlpha = 0.35 * Math.min(1, antal - i);
                c.beginPath();
                c.arc(x0 + sl[0] * b, this.overflade + 6 + sl[1] * (this.hoejde - 6), sl[2] * s * 2.4, 0, Math.PI * 2);
                c.fill();
            }
            c.globalAlpha = 1;
        }

        /* Bundfaldet, et baand ad gangen nedefra */
        var nede = [], k;
        for (p = 0; p <= SOEJLER; p++) nede.push(0);
        for (i = 0; i < this.baand.length; i++) {
            var bd = this.baand[i], oppe = [];
            for (p = 0; p <= SOEJLER; p++) oppe.push(nede[p] + bd.tyk[p]);
            c.beginPath();
            c.moveTo(x0, this.bundY - nede[0] * this.hoejde + 2);
            for (p = 0; p <= SOEJLER; p++) c.lineTo(x0 + b * p / SOEJLER, this.bundY - oppe[p] * this.hoejde);
            for (p = SOEJLER; p >= 0; p--) c.lineTo(x0 + b * p / SOEJLER, this.bundY - nede[p] * this.hoejde + 2);
            c.closePath();
            c.fillStyle = bd.farve.fyld;
            c.fill();
            c.fillStyle = bd.farve.korn;
            for (k = 0; k < bd.korn.length; k++) {
                var kn = bd.korn[k], ci = Math.round(kn[0] * SOEJLER);
                if (bd.tyk[ci] * this.hoejde < 3) continue;
                c.globalAlpha = 0.5 + kn[3] * 0.4;
                c.beginPath();
                c.arc(x0 + kn[0] * b, this.bundY - (nede[ci] + kn[1] * bd.tyk[ci]) * this.hoejde, kn[2] * s * 2.2, 0, Math.PI * 2);
                c.fill();
            }
            c.globalAlpha = 1;
            nede = oppe;
        }
        if (this.baand.length) {
            c.strokeStyle = "rgba(29, 36, 51, 0.22)";
            c.lineWidth = 1;
            c.beginPath();
            for (p = 0; p <= SOEJLER; p++) c.lineTo(x0 + b * p / SOEJLER, this.bundY - nede[p] * this.hoejde);
            c.stroke();
        }

        /* Skyen, kornene, sloeret og guldregnen: bag kortene, saa teksten altid kan laeses */
        this.partikler.forEach(function (p) {
            var a = Math.max(0, Math.min(1, p.liv / p.maks * 1.4));
            if (p.type === "sky") {
                var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
                g.addColorStop(0, p.farve);
                g.addColorStop(1, p.farve + "00");
                c.globalAlpha = 0.5 * a;
                c.fillStyle = g;
                c.beginPath();
                c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                c.fill();
            } else if (p.type === "korn") {
                c.globalAlpha = 1;
                c.fillStyle = p.farve;
                c.beginPath();
                c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                c.fill();
                c.strokeStyle = "rgba(29, 36, 51, 0.16)";
                c.lineWidth = 0.8;
                c.stroke();
            } else if (p.type === "slam") {
                c.globalAlpha = 0.55 * a;
                c.fillStyle = UKLAR_FARVE;
                c.beginPath();
                c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                c.fill();
            } else if (p.type === "flage" && p.y > self.overflade) {
                var bred = Math.abs(Math.cos(p.drej));
                c.save();
                c.translate(p.x, p.y);
                c.rotate(p.drej * 0.35);
                c.scale(0.25 + 0.75 * bred, 1);
                c.globalAlpha = a;
                c.fillStyle = bred > 0.8 ? "#fff2b0" : "#f0bc2c";
                c.strokeStyle = "#b98a10";
                c.lineWidth = 0.9;
                c.beginPath();
                for (var i = 0; i < 6; i++) c.lineTo(Math.cos(i * Math.PI / 3) * p.r, Math.sin(i * Math.PI / 3) * p.r);
                c.closePath();
                c.fill();
                c.stroke();
                c.restore();
            }
        });
        c.restore();
    };

    /* Flytter alt det, der bevaeger sig, og lader kornene lande. */
    Scene.prototype.flyt = function (dt) {
        var self = this;
        this.partikler = this.partikler.filter(function (p) {
            p.liv -= dt;
            if (p.type === "korn") {
                p.vx *= Math.pow(0.12, dt);
                p.vy += (p.fald - p.vy) * Math.min(1, dt * 1.5);
                p.x += (p.vx + Math.sin(self.tid * 2.4 + p.fase) * 12) * dt;
                p.x = Math.max(self.venstre + 4, Math.min(self.hoejre - 4, p.x));
                p.y = Math.max(self.overflade + 4, p.y + p.vy * dt);
                if (p.liv <= 0 || p.y >= self.topY(p.x)) { self.laeg(p); return false; }
                return true;
            }
            if (p.liv <= 0) return false;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.type === "boble") return p.y >= self.overflade + 4;
            if (p.type === "gnist") { p.vx *= Math.pow(0.02, dt); p.vy *= Math.pow(0.02, dt); }
            else if (p.type === "sky") { p.vx *= Math.pow(0.4, dt); p.r += 14 * dt; }
            else if (p.type === "slam") {
                p.vx *= Math.pow(0.25, dt); p.vy *= Math.pow(0.25, dt);
                p.x = Math.max(self.venstre + 6, Math.min(self.hoejre - 6, p.x));
                p.y = Math.max(self.overflade + 8, p.y);
            } else if (p.type === "flage") {
                p.drej += p.fart * dt;
                p.x = Math.max(self.venstre + 6, Math.min(self.hoejre - 6, p.x));
                if (p.y >= self.topY(p.x) - 2) { p.vy = 0; p.vx = 0; p.fart = 0; p.liv = Math.min(p.liv, 0.7); }
            } else if (p.type === "konfetti") { p.drej += dt * 5; }
            return true;
        });
    };

    Scene.prototype.tegnFor = function (dt) {
        var c = this.el.for.getContext("2d");
        c.clearRect(0, 0, this.W, this.H);
        var self = this;

        c.save();
        this.partikler.forEach(function (p) {
            var a = Math.max(0, Math.min(1, p.liv / p.maks * 1.4));
            c.globalAlpha = 1;
            if (p.type === "boble") {
                c.strokeStyle = "rgba(255, 255, 255, " + (0.9 * a) + ")";
                c.fillStyle = "rgba(255, 255, 255, " + (0.25 * a) + ")";
                c.lineWidth = 1.5;
                c.beginPath();
                c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                c.fill();
                c.stroke();
            } else if (p.type === "ring") {
                var t = 1 - p.liv / p.maks;
                c.strokeStyle = "rgba(63, 174, 114, " + (0.75 * (1 - t)) + ")";
                c.lineWidth = 5 * (1 - t) + 1;
                c.beginPath();
                c.ellipse(p.x, p.y, p.r * (0.9 + t * 0.9), p.r * (0.35 + t * 0.55), 0, 0, Math.PI * 2);
                c.stroke();
            } else if (p.type === "gnist") {
                c.fillStyle = "rgba(242, 197, 61, " + a + ")";
                stjerne(c, p.x, p.y, p.r * (0.6 + a * 0.6));
            } else if (p.type === "konfetti") {
                c.save();
                c.translate(p.x, p.y);
                c.rotate(p.drej);
                c.globalAlpha = a;
                c.fillStyle = p.farve;
                c.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
                c.restore();
            }
        });
        c.restore();

        this.tekster = this.tekster.filter(function (t) {
            t.liv -= dt;
            if (t.liv <= 0) return false;
            t.y -= 28 * dt;
            c.save();
            c.globalAlpha = Math.min(1, t.liv / t.maks * 2);
            c.font = "700 " + Math.round(20 + 6 * self.skala) + "px Lexend, Segoe UI, sans-serif";
            c.textAlign = "center";
            c.lineWidth = 4;
            c.strokeStyle = "rgba(255,255,255,0.9)";
            c.strokeText(t.tekst, t.x, t.y);
            c.fillStyle = t.farve;
            c.fillText(t.tekst, t.x, t.y);
            c.restore();
            return true;
        });
    };

    function stjerne(c, x, y, r) {
        c.beginPath();
        for (var i = 0; i < 8; i++) {
            var v = i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r;
            c.lineTo(x + Math.cos(v) * rr, y + Math.sin(v) * rr);
        }
        c.closePath();
        c.fill();
    }

    Scene.FARVER = FARVER;
    Scene.UKLAR_FARVE = UKLAR_FARVE;
    NK.Scene = Scene;
}());
