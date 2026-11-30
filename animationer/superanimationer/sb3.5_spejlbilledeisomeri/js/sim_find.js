/* =====================================================================
   sim_find.js - fane 2: find det asymmetriske C-atom

   Molekylet staar paa tavlen som zigzagformel, tegnet af molekylemotoren
   (../../molekylemotor/). Eleven klikker paa de C-atomer, der har fire
   forskellige grupper (de faar en stjerne, som i bogen), eller paa den store
   knap nederst paa tavlen (Der er ingen asymmetriske C-atomer), og trykker saa
   Indsend svar. Knappen Vis alle H paa tavlen tegner strukturformlen.

   Ringene (brugeren 30. nov. 2026): et klik paa et C-atom saetter ring om dets
   grupper, alle i samme lyse farve. Naar der er svaret (eller ved hint 3), faar
   forskellige grupper hver sin farve, og ens grupper bliver roede.

   De asymmetriske C-atomer regnes af js/kiral.js ud fra molekylets graf,
   og et forkert klik faar grunden: to H, en dobbeltbinding eller to ens
   grupper (med gruppernes formel).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.T;
    var K = NK.Kiral;

    /* Et hoejt molekyle (ibuprofen) drejes en kvart omgang, saa det fylder tavlen */
    function laegNed(mol) {
        function spaend(k) {
            var t = mol.atomer.map(function (a) { return a[k]; });
            return Math.max.apply(null, t) - Math.min.apply(null, t);
        }
        if (spaend("y") < spaend("x") * 1.5) return;
        mol.atomer.forEach(function (a) { var x = a.x; a.x = a.y; a.y = -x; });
    }

    function SimFind() {
        var mig = this;
        this.valg = NK.el("fi-valg");
        this.molekyler = D.FIND.map(function (o) {
            var mol = NK.Smiles.laes(o.smiles);
            var res = NK.Navn.analyser(mol);
            NK.Layout.zigzag(mol, res);
            laegNed(mol);
            return { mol: mol, asym: K.asymmetriske(mol) };
        });
        this.startFane(D.FIND, D.FIND_GRUPPER);
        this.vaelg(0);
        window.addEventListener("resize", function () { mig.layout(); });
    }

    var P = SimFind.prototype;
    NK.Fane.paa(P, { navn: "fi", naesteFane: "fane-rs", naesteNavn: "R eller S" });

    P.chipTekst = function (o, i) { return String(i + 1); };

    /* ----- Opgaven ------------------------------------------------------------------- */
    P.lavOpgave = function (i) {
        this.o = this.opgaver[i];
        this.mm = this.molekyler[i];
        this.mol = this.mm.mol;
        this.marker = {};
        this.forkerte = {};
        this.lys = null;
        this.fokusC = null;       /* det C-atom, hvis grupper har ring */
        this.facitC = null;       /* samme, men med farverne */
        this.lag = null;
        this.visH = false;
        this.over = null;
        this.bygValg();
    };

    P.bygValg = function () {
        var mig = this;
        this.valg.innerHTML = "";
        this.knapper = {};
        /* Vis alle H virker straks. Der er ingen ... er et svar, der
           vaelges; Indsend svar sender det eller stjernerne */
        this.lavKnap("Vis alle H", "h", function () { mig.skiftH(); }, "handling");
        this.lavKnap("Der er ingen asymmetriske C-atomer", "intet", function () { mig.intet(); });
        var h = NK.el("fi-tavleh");
        h.innerHTML = "";
        h.appendChild(this.knapper.h);
    };

    /* Vaelges "ingen", forsvinder stjernerne og ringene */
    P.efterValg = function (noegle) {
        if (noegle !== "intet") return;
        this.marker = {};
        this.forkerte = {};
        this.lys = this.fokusC = this.facitC = null;
    };

    /* Det, Indsend svar sender uden et valgt svar: stjernerne */
    P.indsendScene = function () {
        var mig = this;
        return { klar: this.antalMarker() > 0, mangler: "Klik på et C-atom på tavlen, eller på den store knap nederst.",
            fn: function () { mig.tjek(); } };
    };

    P.skiftH = function (til) {
        this.visH = til === undefined ? !this.visH : til;
        this.knapper.h.textContent = this.visH ? "Skjul H igen" : "Vis alle H";
        this.knapper.h.classList.toggle("til", this.visH);
        this.bygTegning();
    };

    P.promptHTML = function () {
        return NK.html("Hvilke C-atomer er asymmetriske? Klik på dem.");
    };

    P.antalMarker = function () { return Object.keys(this.marker).length; };

    /* Det C-atom, der ligner et asymmetrisk mest, uden at vaere det */
    P.fristende = function () {
        var mol = this.mol, bedst = null, bedstN = -1;
        mol.atomer.forEach(function (a) {
            if (a.el !== "C") return;
            var gr = K.grupperPaa(mol, a.id);
            var n = {};
            gr.forEach(function (x) { n[x.noegle] = true; });
            var forsk = Object.keys(n).length + (gr.some(function (x) { return x.orden > 1; }) ? 0.5 : 0) - (mol.naboer(a.id).length < 2 ? 2 : 0) +
                (gr.length === 4 && mol.implicitH(a.id) < 2 ? 1 : 0);
            if (forsk > bedstN) { bedstN = forsk; bedst = a.id; }
        });
        return bedst;
    };

    /* ----- Hinttrappen og Vis svaret ------------------------------------------------- */
    P.hintTrin = function () {
        var asym = this.mm.asym, mig = this;
        var mangler = asym.filter(function (id) { return !mig.marker[id]; });
        var forkert = Object.keys(this.marker).map(Number).filter(function (id) { return asym.indexOf(id) < 0; });
        var t3;
        if (forkert.length) t3 = "Se på det C-atom, der lyser. " + K.grund(this.mol, forkert[0]);
        else if (mangler.length) t3 = "Se på det C-atom, der lyser. Det har fire forskellige grupper: " + K.grupperTekst(this.mol, mangler[0]) + ".";
        else if (!asym.length) t3 = "Se på det C-atom, der lyser. " + K.grund(this.mol, this.fristende()) + " Intet C-atom har fire forskellige grupper.";
        else t3 = "Du har fundet " + (asym.length === 1 ? "det asymmetriske C-atom" : "alle de asymmetriske C-atomer") + ". Tryk Indsend svar.";
        return [
            "Et asymmetrisk C-atom har fire forskellige grupper. Et C med to H eller med en dobbeltbinding kan ikke være asymmetrisk.",
            "Nu er alle H tegnet. Se på de C-atomer, der har ét H eller slet intet H, og tæl grupperne.",
            t3
        ];
    };

    P.efterHint = function (n) {
        if (n === 2) this.skiftH(true);
        if (n === 3) {
            var asym = this.mm.asym, mig = this;
            var forkert = Object.keys(this.marker).map(Number).filter(function (id) { return asym.indexOf(id) < 0; });
            var mangler = asym.filter(function (id) { return !mig.marker[id]; });
            this.lys = forkert.length ? forkert[0] : (mangler.length ? mangler[0] : (asym.length ? null : this.fristende()));
            this.facitC = this.lys;
        }
    };

    P.visSvar = function () {
        var mig = this;
        this.marker = {};
        this.forkerte = {};
        this.mm.asym.forEach(function (id) { mig.marker[id] = true; });
        this.lys = null;
        if (!this.mm.asym.length) this.knapper.intet.classList.add("svar-vist");
        this.loest(this.svarTekst());
    };

    P.svarTekst = function () {
        var mol = this.mol, asym = this.mm.asym;
        if (!asym.length) {
            var f = this.fristende();
            return "Intet C-atom har fire forskellige grupper. " + (f !== null ? K.grund(mol, f).replace("Det C-atom", "C-atomet med ring om") : "");
        }
        if (asym.length === 1) return "Det asymmetriske C-atom har " + K.grupperTekst(mol, asym[0]) + ". Derfor findes " + this.o.navn + " som to spejlbilledisomerer.";
        return "Begge de markerede C-atomer har fire forskellige grupper: " + K.grupperTekst(mol, asym[0]) + ".";
    };

    /* ----- Svarene ----------------------------------------------------------------------- */
    P.tjek = function () {
        if (this.faerdig) return;
        var asym = this.mm.asym, mig = this;
        var valgte = Object.keys(this.marker).map(Number);
        if (!valgte.length) {
            this.fejlLinje("Du har ikke markeret noget. Klik på et C-atom på tavlen, eller på den store knap nederst.");
            return;
        }
        var forkert = valgte.filter(function (id) { return asym.indexOf(id) < 0; });
        var mangler = asym.filter(function (id) { return !mig.marker[id]; });
        this.forkerte = {};
        if (forkert.length) {
            forkert.forEach(function (id) { mig.forkerte[id] = true; });
            this.facitC = forkert[0];
            this.fejlLinje(K.grund(this.mol, forkert[0]) + (forkert.length > 1 ? " Der er flere stjerner, der ikke passer." : ""));
            return;
        }
        if (mangler.length) {
            this.fejlLinje("De stjerner, du har sat, er rigtige. Men der er " + (mangler.length === 1 ? "et" : "to") + " asymmetrisk" +
                (mangler.length === 1 ? "" : "e") + " C-atom" + (mangler.length === 1 ? "" : "er") + " mere.");
            return;
        }
        this.loest(this.svarTekst());
    };

    P.intet = function () {
        if (this.faerdig) return;
        var asym = this.mm.asym;
        if (!asym.length) {
            this.marker = {};
            this.knapper.intet.classList.add("rigtig");
            this.loest(this.svarTekst());
            return;
        }
        this.knapper.intet.classList.add("forkert");
        this.fejlLinje("Der er " + (asym.length === 1 ? "et asymmetrisk C-atom" : "to asymmetriske C-atomer") + ". Se efter et C-atom med fire forskellige grupper.");
    };


    /* Loest: ringene viser grunden, ogsaa naar der ingen er */
    P.efterOpgave = function () {
        var asym = this.mm.asym;
        this.lys = null;
        this.facitC = !asym.length ? this.fristende() : (this.fokusC !== null && asym.indexOf(this.fokusC) >= 0 ? this.fokusC : asym[0]);
    };

    /* ----- Layout og tegningen --------------------------------------------------------- */
    /* Kortet er lavt paa denne fane, saa tavlen faar resten */
    P.kortZone = function () { return 12 + Math.max(this.el.kort.offsetHeight, 118) + 6; };

    P.layout = function () {
        var L = this.L;
        var top = this.kortZone(), side = 18;
        var bund = L.h - 14;
        this.lay = { tavle: { x: side, y: top, b: L.b - side * 2, h: Math.max(200, bund - top) } };
        this.saetAnker("tavle", this.lay.tavle.x, top, this.lay.tavle.b, this.lay.tavle.h);
        var tv = this.lay.tavle, vh = NK.el("fi-tavleh").style, vv = NK.el("fi-valg").style;
        vh.left = Math.round(tv.x + tv.b - 22) + "px";
        vh.top = Math.round(tv.y + 20) + "px";
        vv.left = Math.round(tv.x + tv.b / 2) + "px";
        vv.top = Math.round(tv.y + tv.h - 74) + "px";
        this.bygTegning();
    };

    P.geoMed = function (s, ox, oy) {
        var mig = this;
        return NK.Struktur.geometri(this.mol, {
            skala: s, ox: ox, oy: oy, stil: this.visH ? "alle" : "zigzag",
            farve: T.KRIDT,
            skrift: NK.klamp(s * 0.38, 14, 28),
            linje: NK.klamp(s * 0.055, 2, 3.6),
            atomFarve: function (id) { return mig.mol.atom(id).el === "O" ? "#ff9d8f" : (mig.mol.atom(id).el === "N" ? "#9cc3ff" : null); }
        });
    };

    /* Tegningen skaleres, saa den fylder tavlen (uden at blive kaempestor) */
    P.bygTegning = function () {
        if (!this.lay || !this.mol) return;
        var tv = this.lay.tavle;
        var s0 = 60;
        var g = this.geoMed(s0, 0, 0);
        var b = (g.x1 - g.x0) || 1, h = (g.y1 - g.y0) || 1;
        /* Navnet staar oeverst, knappen nederst, og der er luft til ringene og H */
        var o0 = tv.y + 50, frih = tv.h - 50 - 84;
        var s = Math.min(s0 * (tv.b - 150) / b, s0 * (frih - 30) / (h + s0 * (this.visH ? 0.4 : 1)), 105);
        g = this.geoMed(s, 0, 0);
        var ox = tv.x + tv.b / 2 - (g.x0 + g.x1) / 2, oy = o0 + frih / 2 - (g.y0 + g.y1) / 2;
        this.geo = this.geoMed(s, ox, oy);
        this.s = s;
        this.lag = null;
    };

    /* ----- Ringene om grupperne ---------------------------------------------------------- */
    var FARVER = ["#6db8f2", "#f0903a", "#c99bf0", "#f2dc5c"];
    var NEUTRAL = "#d5dfd9";
    var NAVN_FS = 18;
    var GRAD = Math.PI / 180;

    /* Atomerne i gruppen fra C-atomet id ud gennem naboen n (null: vejen gaar rundt i en ring) */
    P.gruppeAtomer = function (id, n) {
        var mol = this.mol, med = {}, ko = [n], rundt = false;
        med[n] = true;
        while (ko.length) {
            var x = ko.shift();
            mol.naboer(x).forEach(function (y) {
                if (y === id) { if (x !== n) rundt = true; return; }
                if (med[y]) return;
                med[y] = true;
                ko.push(y);
            });
        }
        return rundt ? null : Object.keys(med).map(Number);
    };

    /* Grupperne paa et C-atom, klar til at tegne: streger, farve og navn (null: C sidder i en ring) */
    P.ringeOm = function (id, facit) {
        var mig = this, mol = this.mol, PP = this.geo.P, s = this.s;
        var gr = K.grupperPaa(mol, id), antal = {}, nr = 0, rundt = false;
        gr.forEach(function (x) { antal[x.noegle] = (antal[x.noegle] || 0) + 1; });
        var ens = Object.keys(antal).some(function (k) { return antal[k] > 1; });
        var hv = NK.Layout.hRetninger(mol, id, mol.implicitH(id)), hNr = 0;
        var ud = gr.map(function (x) {
            var o = { id: id, noegle: x.noegle, streger: [], atomer: [], H: null, r: s * (mig.visH ? 0.27 : 0.3), tekst: "", navn: null };
            o.farve = !facit ? NEUTRAL : (antal[x.noegle] > 1 ? T.ROED : (ens ? NEUTRAL : FARVER[nr++ % 4]));
            if (x.n === null) {
                var vk = hv[hNr++] * GRAD, L = s * (mig.visH ? 0.64 : 0.74);
                o.H = { x: PP[id].x + Math.cos(vk) * L, y: PP[id].y + Math.sin(vk) * L };
                o.streger.push([o.H, o.H]);
                o.r = s * 0.23;
                return o;
            }
            var atomer = mig.gruppeAtomer(id, x.n);
            if (!atomer) { rundt = true; return o; }
            o.atomer = atomer;
            var med = {};
            atomer.forEach(function (a) { med[a] = true; });
            atomer.forEach(function (a) {
                var p = PP[a];
                o.streger.push([p, p]);
                mol.naboer(a).forEach(function (b) { if (med[b] && b > a) o.streger.push([p, PP[b]]); });
                if (mig.visH) {
                    NK.Layout.hRetninger(mol, a, mol.implicitH(a)).forEach(function (v) {
                        o.streger.push([p, { x: p.x + Math.cos(v * GRAD) * s * 0.64, y: p.y + Math.sin(v * GRAD) * s * 0.64 }]);
                    });
                } else if (mol.atom(a).el !== "C") {
                    /* Teksten er bredere end atomet: OH, NH₂ */
                    mig.geo.tekster.forEach(function (t) {
                        if (Math.abs(t.y - p.y) > 1) return;
                        var x0 = t.juster === "left" ? t.x : (t.juster === "right" ? t.x - t.b : t.x - t.b / 2);
                        if (p.x < x0 - 2 || p.x > x0 + t.b + 2) return;
                        var d = Math.min(t.b / 2, mig.geo.fs * 0.35);
                        o.streger.push([{ x: x0 + d, y: p.y }, { x: x0 + t.b - d, y: p.y }]);
                    });
                }
            });
            if (!(atomer.length === 1 && mol.atom(x.n).el !== "C")) o.tekst = K.gruppeTekst(mol, x.n, id).replace("en gren", "gren");
            return o;
        });
        return rundt ? null : ud;
    };

    /* Navnene paa grupperne staar lige uden for ringen, hvor der er mest plads */
    P.placerNavne = function (ringe) {
        var tv = this.lay.tavle, ctx = this.L.ctx, lagt = [], mig = this, punkter = [];
        ctx.save();
        ctx.font = "700 " + NAVN_FS + "px 'Segoe UI', sans-serif";
        ringe.forEach(function (o, i) {
            o.streger.forEach(function (st) {
                [0, 0.5, 1].forEach(function (k) {
                    punkter.push({ x: st[0].x + (st[1].x - st[0].x) * k, y: st[0].y + (st[1].y - st[0].y) * k, r: o.r, i: i });
                });
            });
        });
        var c = this.geo.P[ringe[0].id];
        punkter.push({ x: c.x, y: c.y, r: this.s * 0.65, i: -1 });
        ringe.forEach(function (o, i) {
            if (!o.tekst) return;
            var b = ctx.measureText(o.tekst).width, bedst = null, mx = 0, my = 0;
            o.atomer.forEach(function (a) { mx += mig.geo.P[a].x / o.atomer.length; my += mig.geo.P[a].y / o.atomer.length; });
            var steder = [];
            o.streger.forEach(function (st) { steder.push(st[0], st[1]); });
            steder.forEach(function (p) {
                for (var k = 0; k < 24; k++) {
                    var v = k * 15 * GRAD, ux = Math.cos(v), uy = Math.sin(v);
                    var x = p.x + ux * (o.r + 10 + Math.abs(ux) * b / 2), y = p.y + uy * (o.r + 10 + Math.abs(uy) * NAVN_FS / 2);
                    var pris = Math.hypot(x - mx, y - my) * 0.15;
                    punkter.forEach(function (q) {
                        var dx = Math.max(0, Math.abs(q.x - x) - b / 2), dy = Math.max(0, Math.abs(q.y - y) - NAVN_FS / 2);
                        var luft = Math.hypot(dx, dy) - q.r;
                        if (luft < 4) pris += (4 - luft) * (q.i === i ? 5 : 8);
                    });
                    lagt.forEach(function (n) {
                        if (Math.abs(n.x - x) < (n.b + b) / 2 + 8 && Math.abs(n.y - y) < NAVN_FS + 4) pris += 300;
                    });
                    if (x - b / 2 < tv.x + 18 || x + b / 2 > tv.x + tv.b - 18 || y < tv.y + 56 || y > tv.y + tv.h - 90) pris += 400;
                    if (!bedst || pris < bedst.pris) bedst = { x: x, y: y, b: b, pris: pris };
                }
            });
            o.navn = bedst;
            lagt.push(bedst);
        });
        ctx.restore();
    };

    /* Ringene tegnes én gang paa et lag for sig: en bred streg gennem gruppens
       atomer, hvor det indre viskes ud, saa kun kanten staar tilbage */
    P.lavLag = function (ctx, id, facit) {
        var ringe = this.ringeOm(id, facit), lag = { ringe: ringe };
        if (!ringe) return lag;
        this.placerNavne(ringe);
        var m = ctx.getTransform(), w = this.L.canvas.width, h = this.L.canvas.height;
        var ud = document.createElement("canvas"), tmp = document.createElement("canvas");
        ud.width = tmp.width = w;
        ud.height = tmp.height = h;
        var lc = ud.getContext("2d"), tc = tmp.getContext("2d");
        ringe.forEach(function (o) {
            function streger(bredde) {
                tc.lineCap = tc.lineJoin = "round";
                tc.lineWidth = bredde;
                tc.strokeStyle = o.farve;
                o.streger.forEach(function (st) {
                    tc.beginPath();
                    tc.moveTo(st[0].x, st[0].y);
                    tc.lineTo(st[1].x + 0.01, st[1].y);
                    tc.stroke();
                });
            }
            tc.setTransform(1, 0, 0, 1, 0, 0);
            tc.globalCompositeOperation = "source-over";
            tc.clearRect(0, 0, w, h);
            tc.setTransform(m);
            streger(o.r * 2);
            lc.globalAlpha = facit ? 0.2 : 0.1;
            lc.drawImage(tmp, 0, 0);
            tc.globalCompositeOperation = "destination-out";
            streger(o.r * 2 - 6);
            lc.globalAlpha = 1;
            lc.drawImage(tmp, 0, 0);
        });
        lag.billede = ud;
        return lag;
    };

    /* Stjernen staar midt i det stoerste hul mellem bindingerne (og H) */
    P.stjerneVinkel = function (id) {
        var mol = this.mol, a = mol.atom(id), v = mol.naboer(id).map(function (n) { var b = mol.atom(n); return Math.atan2(b.y - a.y, b.x - a.x); });
        NK.Layout.hRetninger(mol, id, mol.implicitH(id)).forEach(function (h) { var r = h * GRAD; v.push(Math.atan2(Math.sin(r), Math.cos(r))); });
        v.sort(function (x, y) { return x - y; });
        var bedst = 0, stoerst = -1;
        v.forEach(function (x, i) {
            var gab = (i + 1 < v.length ? v[i + 1] : v[0] + 2 * Math.PI) - x;
            var midt = x + gab / 2, pris = gab + Math.cos(midt) * 0.02;
            if (pris > stoerst) { stoerst = pris; bedst = midt; }
        });
        return bedst;
    };

    P.tegnRinge = function (ctx, id, facit) {
        var noegle = [id, facit ? 1 : 0, this.visH ? 1 : 0, this.L.canvas.width, this.L.canvas.height].join("|");
        if (!this.lag || this.lag.noegle !== noegle) {
            this.lag = this.lavLag(ctx, id, facit);
            this.lag.noegle = noegle;
        }
        if (!this.lag.ringe) return;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(this.lag.billede, 0, 0);
        ctx.restore();
        var mig = this, p = this.geo.P[id], s = this.s;
        this.lag.ringe.forEach(function (o) {
            /* H, der ikke er tegnet i zigzagformlen, tegnes med i ringen */
            if (o.H && !mig.visH) {
                var l = Math.hypot(o.H.x - p.x, o.H.y - p.y), ux = (o.H.x - p.x) / l, uy = (o.H.y - p.y) / l;
                ctx.save();
                ctx.strokeStyle = ctx.fillStyle = T.KRIDT;
                ctx.lineWidth = mig.geo.lw;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(o.H.x - ux * s * 0.2, o.H.y - uy * s * 0.2);
                ctx.stroke();
                ctx.font = "600 " + mig.geo.fs + "px 'Segoe UI', Arial, sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("H", o.H.x, o.H.y + mig.geo.fs * 0.04);
                ctx.restore();
            }
            if (o.navn) {
                ctx.save();
                ctx.font = "700 " + NAVN_FS + "px 'Segoe UI', sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.lineWidth = 5;
                ctx.strokeStyle = "#1e2a25";
                ctx.strokeText(o.tekst, o.navn.x, o.navn.y);
                ctx.fillStyle = o.farve;
                ctx.fillText(o.tekst, o.navn.x, o.navn.y);
                ctx.restore();
            }
        });
    };

    P.atomVed = function (pt) {
        if (!this.geo) return null;
        var bedst = null, bd = this.s * 0.42;
        var mig = this;
        this.mol.atomer.forEach(function (a) {
            var p = mig.geo.P[a.id];
            if (!p) return;
            var d = Math.hypot(pt.x - p.x, pt.y - p.y);
            if (d < bd) { bd = d; bedst = a.id; }
        });
        return bedst;
    };

    P.overScene = function (pt) {
        if (!pt) { this.over = null; return null; }
        this.over = this.atomVed(pt);
        return this.over !== null && !this.faerdig ? "peg" : null;
    };

    P.klikScene = function (pt) {
        if (this.faerdig) return;
        var id = this.atomVed(pt);
        if (id === null) return;
        var a = this.mol.atom(id);
        if (a.el !== "C") { this.kortBesked("Det er et " + a.el + "-atom. Kun C-atomer kan være asymmetriske her.", 4); return; }
        if (this.marker[id]) { delete this.marker[id]; this.fokusC = null; }
        else { this.marker[id] = true; this.fokusC = id; }
        this.facitC = null;
        delete this.forkerte[id];
        this.lys = null;
        /* En stjerne er et andet svar end Der er ingen asymmetriske C-atomer */
        if (this.valgt) this.rydValg();
        this.nulstilHjaelp();
        this.naesteLinje("", "");
    };

    P.tegn = function () {
        var L = this.L, ctx = L.ctx, tv = this.lay.tavle, mig = this;
        L.ryd("#14141a");
        T.tavle(ctx, tv, this.faerdig ? "rgba(95,207,146,0.75)" : null);
        NK.tekst(ctx, this.o.visNavn, tv.x + 24, tv.y + 36, { font: "700 17px 'Segoe UI', sans-serif", farve: "#9fb1a9" });
        if (!this.geo) return;
        var s = this.s;
        var visC = this.facitC !== null ? this.facitC : this.fokusC;
        if (visC !== null) this.tegnRinge(ctx, visC, this.facitC !== null);
        /* Svage pletter viser, hvor der kan klikkes */
        if (!this.faerdig && !this.visH) {
            ctx.save();
            ctx.fillStyle = "rgba(233,238,233,0.16)";
            this.mol.atomer.forEach(function (a) {
                if (a.el !== "C") return;
                ctx.beginPath();
                ctx.arc(mig.geo.P[a.id].x, mig.geo.P[a.id].y, s * 0.17, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.restore();
        }
        /* Ringene under tegningen: musen, hintet, stjernerne */
        function ring(id, farve, fyld) {
            var p = mig.geo.P[id];
            ctx.save();
            ctx.beginPath();
            ctx.arc(p.x, p.y, s * 0.3, 0, Math.PI * 2);
            if (fyld) { ctx.fillStyle = fyld; ctx.fill(); }
            ctx.strokeStyle = farve;
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();
        }
        if (this.over !== null && !this.faerdig && this.mol.atom(this.over).el === "C") ring(this.over, "rgba(242,197,61,0.6)", "rgba(242,197,61,0.08)");
        if (this.facitC !== null && !this.marker[this.facitC] && this.lys === null) ring(this.facitC, T.KRIDT, "rgba(233,238,233,0.1)");
        if (this.lys !== null) ring(this.lys, T.GUL, "rgba(242,197,61,0.18)");
        Object.keys(this.marker).forEach(function (k) {
            var id = Number(k);
            var farve = mig.forkerte[id] ? T.ROED : (mig.faerdig ? T.GROEN : T.GUL);
            ring(id, farve, mig.forkerte[id] ? "rgba(240,121,108,0.16)" : (mig.faerdig ? "rgba(95,207,146,0.16)" : "rgba(242,197,61,0.12)"));
        });
        NK.Struktur.tegnGeo(ctx, this.geo);
        /* Stjernen ved det markerede C-atom, som i bogen */
        Object.keys(this.marker).forEach(function (k) {
            var id = Number(k), p = mig.geo.P[id];
            var farve = mig.forkerte[id] ? T.ROED : (mig.faerdig ? T.GROEN : T.GUL);
            var v = mig.stjerneVinkel(id), fs = Math.round(NK.klamp(s * 0.55, 30, 58));
            /* Stjernen er hoejt placeret i sit bogstavfelt, deraf de 0,3 */
            NK.tekst(ctx, "*", p.x + Math.cos(v) * (s * 0.3 + fs * 0.26), p.y + Math.sin(v) * (s * 0.3 + fs * 0.26) + fs * 0.3,
                { font: "800 " + fs + "px 'Segoe UI', sans-serif", farve: farve, justering: "center" });
        });
    };

    P.fokusFelt = function () { };

    NK.SimFind = SimFind;
}());
