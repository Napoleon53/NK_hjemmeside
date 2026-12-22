/* =====================================================================
   draabe_forsoeg.js - selve dråbeforsøget: flasker, folie, lup og papir

   Bygger paa den frosne v2/superlab/faeldning/js/forsoeg.js (22. dec. 2026).
   Eleven tager en flaske og klikker paa et felt i skemaet: Flasken vendes og
   klemmes, og én draabe falder ned paa folien. Et felt er udfoert, naar det har
   mindst én draabe af soejlens og raekkens opløsning og intet andet. Der maa
   klikkes saa hurtigt, eleven vil: Draaberne staar i koe, og koen gaar hurtigere,
   jo laengere den er. Tager eleven en ny flaske, lander resten med det samme.

   Luppen traekkes hen over en draabe eller flyver derhen ved et klik. Saa viser
   cirklen i panelet ionerne i netop den draabe, se draabe_mikro.js.

   To sider paa folien: "skema" (de tolv felter) og "frit" (tolv tomme felter,
   laases op sammen med Na₂S og Fe(NO₃)₃, naar skemaet er udfoert).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NKD;
    var S = NK.Scene;
    var D = NK.Data;

    var MAKS_DRAABER = 4;          /* draaber pr. felt, foer det er fyldt */
    var RADIUS = 20;               /* én draabes radius paa folien */
    var TYNGDE = 1800;
    var KLEM_TID = 0.3;            /* sekunder om at klemme én draabe ud */
    var MAKRO_TID = 2.2;           /* sekunder om at bundfaldet ses fuldt ud */
    NK.MIKRO_TID = 4.5;            /* sekunder om at samle bundfaldet i luppen */
    var TOER_TID = 1.1;
    NK.Forsoeg = function (canvas) {
        this.canvas = canvas;
        this.laerred = canvas ? new NK.Laerred(canvas) : null;
        this.vedAendring = null;
        this.vedBesked = null;
        this.mikro = new NK.Mikro();
        this.nulstil();
        if (canvas) this.bindMus();
    };

    var P = NK.Forsoeg.prototype;
    P.MAKS_DRAABER = MAKS_DRAABER;

    function nyeFelter() {
        return D.FELTER.map(function (F) {
            return {
                nr: F.nr, draaber: {}, antal: 0, r: 0, rMaal: 0, bobl: 0,
                blandTid: -1, analyse: D.analyser({}), loest: false, fyldtTalt: false, froe: F.nr * 37 + 11
            };
        });
    }

    P.nulstil = function () {
        this.tid = 0;
        this.sider = { skema: nyeFelter(), frit: nyeFelter() };
        this.side = "skema";
        this.felter = this.sider.skema;
        this.bonus = false;
        this.flasker = D.OPLOESNINGER.map(function (o, i) {
            var h = S.hjem(i);
            return { opl: o.id, nr: i, bonus: !!o.bonus, x: h.x, y: h.y, vinkel: 0, klem: 0, iStativ: true };
        });
        this.haand = -1;
        this.dryp = null;
        this.koe = [];
        this.brugt = false;       /* har eleven taget en flaske? */
        this.faldende = [];
        this.papir = [];
        this.lup = { x: S.LUP_HVILE.x, y: S.LUP_HVILE.y, vinkel: S.LUP_HVILE.vinkel, traek: null, over: false };
        this.valgt = -1;
        this.pointer = null;
        this.hover = { felt: -1, flaske: -1, lup: false };
        this.markoer = -1;
        this.harKigget = false;
    };

    P.aendret = function (grund) {
        if (this.vedAendring) this.vedAendring(grund);
    };

    P.besked = function (tekst, slags) {
        if (this.vedBesked) this.vedBesked(tekst, slags || "info");
    };

    /* ----- Til panelet -------------------------------------------------- */
    /* skema: "tom" | "delvis" | "forurenet" | "intet" | "bundfald"
       frit:  "tom" | "enkelt" | "intet" | "bundfald" */
    P.status = function (nr, side) {
        side = side || this.side;
        var f = this.sider[side][nr], F = D.FELTER[nr];
        if (!f.antal) return "tom";
        if (side === "frit") {
            if (f.analyse.bundfald.length) return "bundfald";
            return f.analyse.opl.length > 1 ? "intet" : "enkelt";
        }
        if (D.fremmede(F, f.draaber).length) return "forurenet";
        if (!D.udfoert(F, f.draaber)) return "delvis";
        return f.analyse.bundfald.length ? "bundfald" : "intet";
    };

    /* Udfoerte felter i skemaet, uanset hvilken side der vises. */
    P.antalUdfoert = function () {
        var n = 0;
        for (var i = 0; i < D.FELTER.length; i++) {
            var s = this.status(i, "skema");
            if (s === "bundfald" || s === "intet") n++;
        }
        return n;
    };

    P.makroGrad = function (nr) {
        var f = this.felter[nr];
        return f.blandTid < 0 ? 0 : NK.klamp((this.tid - f.blandTid) / MAKRO_TID, 0, 1);
    };

    P.mikroGrad = function (nr) {
        var f = this.felter[nr];
        return f.blandTid < 0 ? 0 : NK.klamp((this.tid - f.blandTid) / NK.MIKRO_TID, 0, 1);
    };

    /* 1: dryp, 2: brug luppen, 3: opskriv reaktionen */
    P.trin = function () {
        if (this.antalUdfoert() === 0) return 1;
        return this.harKigget ? 3 : 2;
    };

    /* ----- Sider og bonus ------------------------------------------ */
    P.skiftSide = function (side) {
        if (side === this.side || !this.sider[side]) return false;
        if (side === "frit" && !this.bonus) return false;
        this.side = side;
        this.felter = this.sider[side];
        this.valgt = -1;
        this.dryp = null;
        this.koe = [];
        this.faldende = [];
        this.papir = [];
        this.aendret("side");
        return true;
    };

    /* Skemaet er udfoert: de ekstra flasker falder ned i det lille stativ. */
    P.laasOp = function () {
        if (this.bonus) return false;
        this.bonus = true;
        var mig = this;
        D.BONUS.forEach(function (id, i) {
            var fl = mig.flasker[D.opl(id).nr];
            var h = S.hjem(fl.nr);
            fl.x = h.x;
            fl.y = h.y - 240 - i * 70;
            fl.vinkel = 0;
            fl.iStativ = false;
        });
        this.aendret("bonus");
        return true;
    };

    /* ----- Flaskerne ------------------------------------------------------ */
    P.tagFlaske = function (i) {
        if (i < 0 || i >= this.flasker.length) return false;
        if (this.flasker[i].bonus && !this.bonus) return false;
        if (this.haand === i) return true;
        if (this.haand >= 0) this.saetTilbage();
        this.haand = i;
        this.brugt = true;
        this.flasker[i].iStativ = false;
        this.aendret("tag");
        return true;
    };

    P.saetTilbage = function () {
        if (this.haand < 0) return false;
        this.landAlt();
        this.flasker[this.haand].klem = 0;
        this.haand = -1;
        this.dryp = null;
        this.aendret("tilbage");
        return true;
    };

    /* Et klik paa et felt: Flasken i haanden flyver hen over det og klemmer én
       draabe ud. Er den optaget, stiller draaben sig i koe. */
    P.drypI = function (nr) {
        if (this.haand < 0 || nr < 0 || nr >= this.felter.length) return false;
        if (this.dryp) { if (this.koe.length < 30) this.koe.push(nr); }
        else this.dryp = { felt: nr, fase: "flyt", t: 0, faeldet: false };
        return true;
    };

    /* Ny flaske, mens der staar draaber i koe: Resten lander med det samme */
    P.landAlt = function () {
        var mig = this, opl = this.flasker[this.haand].opl, liste = this.koe;
        this.koe = [];
        if (this.dryp && !this.dryp.faeldet) liste.unshift(this.dryp.felt);
        this.dryp = null;
        liste.forEach(function (nr) { mig.lander({ felt: nr, opl: opl }); });
    };

    /* Uheld: en draabe mere i et fyldt felt faar det til at loebe over i
       nabofeltet, og papiret toerrer begge felter af. */
    P.loeberOver = function (d) {
        var n = D.SOEJLER.length;
        var nr = d.felt;
        var nabo = nr % n < n - 1 ? nr + 1 : nr - 1;
        var f = this.felter[nr], fn = this.felter[nabo];
        f.draaber[d.opl] = (f.draaber[d.opl] || 0) + 1;
        f.antal++;
        f.rMaal = RADIUS * Math.cbrt(f.antal) * 1.15;
        f.bobl = 1;
        f.analyse = D.analyser(f.draaber);
        for (var id in f.draaber) {
            if (f.draaber[id] > 0) { fn.draaber[id] = (fn.draaber[id] || 0) + 1; fn.antal++; }
        }
        fn.rMaal = RADIUS * Math.cbrt(fn.antal);
        if (fn.r < 1) fn.r = RADIUS * 0.6;
        fn.bobl = 1;
        fn.analyse = D.analyser(fn.draaber);
        fn.blandTid = fn.analyse.bundfald.length ? this.tid : -1;
        this.overloeb = (this.overloeb || 0) + 1;
        this.besked("Feltet løb over i nabofeltet. Begge felter bliver tørret af.", "advarsel");
        this.toerAf(nr, 0.9);
        this.toerAf(nabo, 1.1);
        this.aendret("overloeb");
    };

    P.lander = function (d) {
        var f = this.felter[d.felt], F = D.FELTER[d.felt];
        if (f.antal >= MAKS_DRAABER) { this.loeberOver(d); return; }
        var skema = this.side === "skema";
        var foer = f.analyse.bundfald.length;

        f.draaber[d.opl] = (f.draaber[d.opl] || 0) + 1;
        f.antal++;
        f.rMaal = RADIUS * Math.cbrt(f.antal);
        if (f.r < 1) f.r = RADIUS * 0.6;
        f.bobl = 1;
        f.analyse = D.analyser(f.draaber);
        if (f.analyse.bundfald.length && !foer) {
            f.blandTid = this.tid;
            var note = f.analyse.bundfald[0].info.note;
            if (note) this.besked(note, "info");
        }
        if (!f.analyse.bundfald.length) f.blandTid = -1;

        if (skema && d.opl !== F.soejle && d.opl !== F.raekke) {
            this.besked(D.opl(d.opl).formel + " skal ikke i feltet " + D.feltNavn(F) + ".", "advarsel");
        }
        this.aendret("dryp");
        if (skema && !this.bonus && this.antalUdfoert() === D.FELTER.length) this.laasOp();
    };

    /* ----- Luppen ----------------------------------------------------------- */
    P.vaelgFelt = function (nr) {
        if (nr >= 0 && !this.felter[nr].antal) nr = -1;
        if (this.valgt === nr) return false;
        this.valgt = nr;
        this.aendret("lup");
        return true;
    };

    P.lupMaal = function () {
        if (this.valgt >= 0) {
            var c = S.felt(this.valgt);
            return { x: c.cx, y: c.cy };
        }
        return S.LUP_HVILE;
    };

    /* ----- Køkkenrullen ---------------------------------------------------- */
    P.toerAf = function (nr, forsinkelse) {
        var f = this.felter[nr];
        if (!f || !f.antal) return false;
        for (var i = 0; i < this.papir.length; i++) if (this.papir[i].felt === nr) return false;
        this.papir.push({ felt: nr, t: -(forsinkelse || 0), ryddet: false, x: 0, y: 0, vinkel: 0, alfa: 0 });
        return true;
    };

    P.toerAlt = function () {
        var n = 0;
        for (var i = 0; i < this.felter.length; i++) if (this.toerAf(i, n * 0.07)) n++;
        return n > 0;
    };

    P.ryd = function (nr) {
        var f = this.felter[nr];
        f.draaber = {};
        f.antal = 0;
        f.rMaal = 0;
        f.blandTid = -1;
        f.fyldtTalt = false;
        f.analyse = D.analyser({});
        if (this.valgt === nr) this.valgt = -1;
        this.aendret("toer");
    };

    /* ----- Mus og beroering --------------------------------------------- */
    P.tilBord = function (ev) {
        var rect = this.canvas.getBoundingClientRect(), z = window.NK_SKALA || 1;
        var sk = S.skala(this.laerred.b, this.laerred.h);
        return { x: ((ev.clientX - rect.left) / z - sk.dx) / sk.s, y: ((ev.clientY - rect.top) / z - sk.dy) / sk.s };
    };

    P.flaskeVed = function (p) {
        for (var i = 0; i < this.flasker.length; i++) {
            if (i === this.haand || (this.flasker[i].bonus && !this.bonus)) continue;
            var h = S.hjem(i);
            if (Math.abs(p.x - h.x) < 40 && p.y > h.y - 40 && p.y < h.y + S.FLASKE.H + 8) return i;
        }
        return -1;
    };

    P.overLup = function (p) {
        var L = this.lup;
        var dx = p.x - L.x, dy = p.y - L.y;
        if (dx * dx + dy * dy < S.LUP.R * S.LUP.R * 1.15) return true;
        var a = Math.PI / 4 + L.vinkel;
        var ux = Math.cos(a), uy = Math.sin(a);
        var t = NK.klamp((dx * ux + dy * uy) / S.LUP.SKAFT, 0, 1);
        var hx = dx - ux * S.LUP.SKAFT * t, hy = dy - uy * S.LUP.SKAFT * t;
        return t > 0 && hx * hx + hy * hy < 15 * 15;
    };

    P.ned = function (p) {
        this.pointer = p;
        var nr, fi;
        if (this.haand >= 0) {
            nr = S.feltVed(p);
            if (nr >= 0) { this.drypI(nr); return true; }
            fi = this.flaskeVed(p);
            if (fi >= 0) { this.tagFlaske(fi); return true; }
            this.saetTilbage();
            if (!this.overLup(p)) return false;
        }
        if (this.overLup(p)) {
            this.lup.traek = { dx: p.x - this.lup.x, dy: p.y - this.lup.y };
            return true;
        }
        fi = this.flaskeVed(p);
        if (fi >= 0) { this.tagFlaske(fi); return true; }
        nr = S.feltVed(p);
        if (nr >= 0 && this.felter[nr].antal > 0) { this.vaelgFelt(nr); return false; }
        return false;
    };

    P.flyt = function (p) {
        this.pointer = p;
        if (this.lup.traek) {
            this.lup.x = NK.klamp(p.x - this.lup.traek.dx, 20, S.BREDDE - 20);
            this.lup.y = NK.klamp(p.y - this.lup.traek.dy, 20, S.HOEJDE - 20);
            var nr = S.feltVed(this.lup);
            this.vaelgFelt(nr >= 0 && this.felter[nr].antal > 0 ? nr : -1);
            return;
        }
        this.hover.felt = S.feltVed(p);
        this.hover.flaske = this.flaskeVed(p);
        this.hover.lup = this.haand < 0 && this.overLup(p);
    };

    P.op = function () {
        if (!this.lup.traek) return;
        this.lup.traek = null;
        var nr = S.feltVed(this.lup);
        this.vaelgFelt(nr >= 0 && this.felter[nr].antal > 0 ? nr : -1);
    };

    P.markoerStil = function () {
        if (this.lup.traek) return "grabbing";
        if (this.haand >= 0) return this.hover.felt >= 0 ? "none" : (this.hover.flaske >= 0 ? "pointer" : "default");
        if (this.hover.lup || this.hover.flaske >= 0) return "grab";
        if (this.hover.felt >= 0 && this.felter[this.hover.felt].antal > 0) return "zoom-in";
        return "default";
    };

    P.bindMus = function () {
        var mig = this;
        var c = this.canvas;
        c.addEventListener("pointerdown", function (ev) {
            var p = mig.tilBord(ev);
            mig.flyt(p);
            if (mig.ned(p)) {
                try { c.setPointerCapture(ev.pointerId); } catch (fejl) { /* ignoreres */ }
                ev.preventDefault();
            }
            c.style.cursor = mig.markoerStil();
        });
        c.addEventListener("pointermove", function (ev) {
            mig.flyt(mig.tilBord(ev));
            c.style.cursor = mig.markoerStil();
        });
        c.addEventListener("pointerup", function () { mig.op(); });
        c.addEventListener("pointercancel", function () { mig.op(); });
        c.addEventListener("pointerleave", function () {
            if (mig.lup.traek) return;
            mig.pointer = null;
            mig.hover = { felt: -1, flaske: -1, lup: false };
        });
    };

    /* ----- Tidens gang --------------------------------------------------- */
    P.opdater = function (dt) {
        var i;
        if (dt > 0.1) dt = 0.1;
        this.tid += dt;

        this.opdaterFlasker(dt);

        for (i = this.faldende.length - 1; i >= 0; i--) {
            var d = this.faldende[i];
            d.vy += TYNGDE * dt;
            d.y += d.vy * dt;
            if (d.y >= d.maalY) {
                this.faldende.splice(i, 1);
                this.lander(d);
            }
        }

        for (var side in this.sider) {
            var liste = this.sider[side];
            for (i = 0; i < liste.length; i++) {
                var f = liste[i];
                f.r = NK.mod(f.r, f.rMaal, 9, dt);
                if (f.rMaal === 0 && f.r < 0.5) f.r = 0;
                f.bobl = Math.max(0, f.bobl - dt * 2.5);
            }
        }

        this.opdaterPapir(dt);

        /* Luppen: ligger paa skraa, naar den ikke bruges */
        if (!this.lup.traek) {
            var m = this.lupMaal();
            this.lup.x = NK.mod(this.lup.x, m.x, 8, dt);
            this.lup.y = NK.mod(this.lup.y, m.y, 8, dt);
        }
        /* Skaftet peger ned fra de oeverste raekker og op fra de nederste, saa det ikke stikker ud af billedet */
        var hviler = this.valgt < 0 && !this.lup.traek;
        this.lup.vinkel = NK.mod(this.lup.vinkel, hviler ? S.LUP_HVILE.vinkel : (this.lup.y > S.SKEMA.lysY ? -Math.PI / 2 : 0), 6, dt);
        var K = S.SKEMA;
        this.lup.over = this.lup.x > K.x0 - 30 && this.lup.x < K.x1 + 30 && this.lup.y > K.y0 - 30 && this.lup.y < K.y1 + 30;

        if (this.valgt >= 0) {
            var vf = this.felter[this.valgt];
            this.mikro.byg(vf.draaber, this.side + this.valgt);
            this.mikro.opdater(dt, this.mikroGrad(this.valgt));
            if (!this.harKigget && this.status(this.valgt) === "bundfald" && this.mikroGrad(this.valgt) >= 1) {
                this.harKigget = true;
                this.aendret("kigget");
            }
        }
    };

    P.opdaterFlasker = function (dt) {
        for (var i = 0; i < this.flasker.length; i++) {
            var fl = this.flasker[i];
            if (i === this.haand) {
                var maal;
                if (this.dryp) {
                    var c = S.felt(this.dryp.felt);
                    maal = { x: c.cx, y: c.cy - S.OVER_FELT };
                } else if (this.pointer) {
                    maal = { x: this.pointer.x, y: this.pointer.y - S.OVER_FELT };
                } else {
                    maal = { x: (S.SKEMA.x0 + S.SKEMA.x1) / 2, y: S.SKEMA.y0 + 20 };
                }
                /* Jo flere draaber i koen, jo hurtigere */
                var hast = 1 + 0.7 * this.koe.length;
                fl.x = NK.mod(fl.x, maal.x, 16 * hast, dt);
                fl.y = NK.mod(fl.y, maal.y, 16 * hast, dt);
                fl.vinkel = NK.mod(fl.vinkel, Math.PI, 12 * hast, dt);

                if (this.dryp) {
                    var dr = this.dryp;
                    var dx = maal.x - fl.x, dy = maal.y - fl.y;
                    if (dr.fase === "flyt" && dx * dx + dy * dy < 9 && Math.abs(fl.vinkel - Math.PI) < 0.15) {
                        dr.fase = "klem";
                        dr.t = 0;
                    }
                    if (dr.fase === "klem") {
                        dr.t += dt * hast;
                        fl.klem = Math.sin(Math.PI * NK.klamp(dr.t / KLEM_TID, 0, 1));
                        if (!dr.faeldet && dr.t >= KLEM_TID * 0.5) {
                            dr.faeldet = true;
                            var cc = S.felt(dr.felt);
                            var o = D.opl(fl.opl);
                            this.faldende.push({ x: fl.x, y: fl.y + 4, vy: 60, maalY: cc.cy, felt: dr.felt, opl: fl.opl, vaeske: o.farve });
                        }
                        if (dr.t >= KLEM_TID) {
                            fl.klem = 0;
                            this.dryp = this.koe.length ? { felt: this.koe.shift(), fase: "flyt", t: 0, faeldet: false } : null;
                        }
                    }
                }
            } else if (!fl.iStativ) {
                var h = S.hjem(i);
                fl.x = NK.mod(fl.x, h.x, 12, dt);
                fl.y = NK.mod(fl.y, h.y, 12, dt);
                fl.vinkel = NK.mod(fl.vinkel, 0, 12, dt);
                fl.klem = 0;
                if (Math.abs(fl.x - h.x) < 0.6 && Math.abs(fl.y - h.y) < 0.6 && Math.abs(fl.vinkel) < 0.02) {
                    fl.x = h.x;
                    fl.y = h.y;
                    fl.vinkel = 0;
                    fl.iStativ = true;
                }
            }
        }
    };

    /* Papiret glider hen over feltet; draaben er vaek halvvejs. */
    P.opdaterPapir = function (dt) {
        for (var i = this.papir.length - 1; i >= 0; i--) {
            var p = this.papir[i];
            p.t += dt;
            var t = NK.klamp(p.t / TOER_TID, 0, 1);
            var c = S.felt(p.felt);
            p.x = c.cx - 60 + 120 * NK.blod(t);
            p.y = c.cy + 6 * Math.sin(t * Math.PI * 3);
            p.vinkel = -0.25 + 0.2 * Math.sin(t * Math.PI * 4);
            p.alfa = p.t < 0 ? 0 : Math.min(1, Math.min(t * 6, (1 - t) * 6));
            if (!p.ryddet && t >= 0.45) {
                p.ryddet = true;
                this.ryd(p.felt);
            }
            if (p.t >= TOER_TID) this.papir.splice(i, 1);
        }
    };

    /* ----- Tegning -------------------------------------------------------- */
    P.tilpas = function () {
        if (!this.laerred) return false;
        var ny = this.laerred.tilpas();
        if (ny) this.opstil(this.laerred.b / this.laerred.h > 2.05 ? "bred" : "smal");
        return ny;
    };

    /* Vinduet har faaet en anden form: tingene flytter til deres nye pladser */
    P.opstil = function (navn) {
        if (!S.opstil(navn)) return;
        this.flasker.forEach(function (fl, i) { if (fl.iStativ) { var h = S.hjem(i); fl.x = h.x; fl.y = h.y; } });
        if (!this.lup.traek) { var m = this.lupMaal(); this.lup.x = m.x; this.lup.y = m.y; }
    };

    P.draabeData = function (nr) {
        var f = this.felter[nr], c = S.felt(nr);
        var farve = null;
        for (var id in f.draaber) {
            var o = D.opl(id);
            if (f.draaber[id] > 0 && o.farve) farve = o.farve;
        }
        var b = f.analyse.bundfald[0];
        return {
            x: c.cx, y: c.cy,
            r: f.r * (1 + 0.05 * f.bobl * Math.sin(this.tid * 14)),
            vaeske: farve, bundfald: b ? b.info : null, grad: this.makroGrad(nr),
            siden: f.blandTid < 0 ? 99 : this.tid - f.blandTid, froe: f.froe,
            hvid: this.side === "frit" && S.hvidtFelt(nr)
        };
    };

    P.vaeskeFarve = function (draaber) {
        var farve = null;
        for (var id in draaber) if (draaber[id] > 0 && D.opl(id).farve) farve = D.opl(id).farve;
        return farve;
    };

    /* Teksten i feltet: hvad der mangler, eller det, eleven er naaet frem til */
    P.feltTekst = function (nr) {
        if (this.side !== "skema") return null;
        var f = this.felter[nr], F = D.FELTER[nr], s = this.status(nr);
        if (f.loest && s === "bundfald") { var b = f.analyse.bundfald[0]; return ["✓ " + D.bundfaldFormel(b.kat, b.an) + "(s)", "#7ee0a8"]; }
        if (s === "intet") return ["intet bundfald", "#aeb6c0"];
        if (s === "forurenet") return ["tør feltet af", "#ffb27a"];
        if (s === "delvis") return ["mangler " + D.opl(f.draaber[F.soejle] > 0 ? F.raekke : F.soejle).formel, "#f2d98a"];
        return null;
    };

    P.tegnFolie = function (ctx, medFremhaev) {
        var fremhaev = {};
        if (medFremhaev) {
            if (this.haand >= 0) {
                var id = this.flasker[this.haand].opl;
                fremhaev.soejle = D.SOEJLER.indexOf(id);
                fremhaev.raekke = D.RAEKKER.indexOf(id);
                fremhaev.felt = this.dryp ? this.dryp.felt : this.hover.felt;
            }
            fremhaev.markoer = this.markoer;
        }
        S.tegnLomme(ctx, fremhaev, this.side);
        for (var i = 0; i < this.felter.length; i++) {
            if (this.felter[i].r > 0.5) S.tegnDraabe(ctx, this.draabeData(i));
            var ft = this.feltTekst(i);
            if (ft) S.tegnFeltTekst(ctx, i, ft[0], ft[1]);
        }
    };

    P.tegn = function () {
        var L = this.laerred;
        var ctx = L.ctx;
        var i;
        ctx.clearRect(0, 0, L.b, L.h);
        var sk = S.skala(L.b, L.h);
        var mig = this;

        ctx.save();
        ctx.translate(sk.dx, sk.dy);
        ctx.scale(sk.s, sk.s);

        /* Rummet daekker hele laerredet, ogsaa siderne uden om tegnebordet */
        ctx.save();
        ctx.setTransform(L._dpr, 0, 0, L._dpr, 0, 0);
        if (!NK.Fotorum || !NK.Fotorum.tegn(ctx, L.b, L.h, sk.dy + S.BORD * sk.s, sk.s)) { ctx.fillStyle = "#1c1f26"; ctx.fillRect(0, 0, L.b, L.h); }
        ctx.restore();

        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.75)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
        ctx.fillStyle = "#111"; ctx.fillRect(S.LOMME.x + 2, S.LOMME.y + 2, S.LOMME.b - 4, S.LOMME.h - 4);
        ctx.restore();

        this.tegnFolie(ctx, true);
        S.tegnPapir(ctx, { x: S.PAPIR.x, y: S.PAPIR.y, vinkel: 0.08, alfa: 1 }, 1);
        for (i = 0; i < this.papir.length; i++) if (this.papir[i].alfa > 0) S.tegnPapir(ctx, this.papir[i]);

        var ring = !this.brugt && this.ringe;
        for (i = 0; i < this.flasker.length; i++) {
            var fl = this.flasker[i];
            if ((fl.bonus && !this.bonus) || i === this.haand || !fl.iStativ) continue;
            fl.fremhaev = this.hover.flaske === i && !this.lup.traek;
            fl.ring = ring && i === 0;
            S.tegnFlaske(ctx, fl);
        }

        S.tegnLup(ctx, { x: this.lup.x, y: this.lup.y, vinkel: this.lup.vinkel, over: this.lup.over, fremhaev: this.hover.lup || this.pegLup }, function (c) {
            mig.tegnFolie(c, false);
        });
        /* Luppen daekker formlen i sit eget felt, saa den skrives igen ovenpaa */
        var vt = this.valgt >= 0 && this.felter[this.valgt].loest ? this.feltTekst(this.valgt) : null;
        if (vt) S.tegnFeltTekst(ctx, this.valgt, vt[0], vt[1], true);

        for (i = 0; i < this.flasker.length; i++) {
            if (!this.flasker[i].iStativ && i !== this.haand && (this.bonus || !this.flasker[i].bonus)) { this.flasker[i].fremhaev = this.flasker[i].ring = false; S.tegnFlaske(ctx, this.flasker[i]); }
        }
        for (i = 0; i < this.faldende.length; i++) S.tegnFaldendeDraabe(ctx, this.faldende[i]);
        if (this.haand >= 0) { var fh = this.flasker[this.haand]; fh.fremhaev = fh.ring = false; S.tegnFlaske(ctx, fh); }
        this.tegnFyr(ctx);
        ctx.restore();
    };

    /* Luppens cirkel i panelet */
    P.tegnLup = function (L) {
        var Z = S.ZOOM, s = Math.min(L.b / Z.B, L.h / Z.H), c = L.ctx;
        c.clearRect(0, 0, L.b, L.h);
        c.save();
        c.translate((L.b - Z.B * s) / 2, (L.h - Z.H * s) / 2);
        c.scale(s, s);
        S.tegnZoom(c, this.valgt >= 0 ? this.mikro : null, this.valgt >= 0 ? this.vaeskeFarve(this.felter[this.valgt].draaber) : null);
        c.restore();
    };

    /* ----- Fejringen: roligt fyrvaerkeri i bundfaldenes farver ----------------- */
    P.fyr = function (antal) {
        this.gnister = [];
        this.fyrT = this.tid;
        var farver = [[242, 242, 236], [240, 204, 62], [104, 190, 172], [128, 192, 234], [238, 224, 168], [255, 141, 125]];
        for (var i = 0; i < antal; i++) {
            var x = S.BREDDE * 0.12 + S.BREDDE * 0.76 * (i + 0.5) / antal, y = 150 + 130 * ((i * 3) % 4) / 3;
            for (var j = 0; j < 44; j++) {
                var v = j / 44 * Math.PI * 2, f = 60 + 90 * Math.random();
                this.gnister.push({ x: x, y: y, vx: Math.cos(v) * f, vy: Math.sin(v) * f, t0: i * 0.45, f: farver[i % farver.length] });
            }
        }
    };
    P.tegnFyr = function (c) {
        if (!this.gnister) return;
        var alder = this.tid - this.fyrT, live = false;
        c.save();
        this.gnister.forEach(function (g) {
            var t = alder - g.t0;
            if (t < 2.6) live = true;
            if (t < 0 || t > 2.6) return;
            var k = (1 - Math.exp(-1.6 * t)) / 1.6;
            c.fillStyle = NK.rgba(g.f, 1 - t / 2.6);
            c.beginPath(); c.arc(g.x + g.vx * k * 1.5, g.y + g.vy * k * 1.5 + 22 * t * t, 3.2, 0, Math.PI * 2); c.fill();
        });
        c.restore();
        if (!live) this.gnister = null;
    };
}());
