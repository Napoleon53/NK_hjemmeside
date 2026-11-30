/* =====================================================================
   sim_soejler.js - fane 1 (Modvirk indgrebet) og fane 2 (Dioxygen i blodet)

   Molekylerne staar sorteret i soejler, én under hvert stof i
   reaktionsskemaet, saa de kan taelles. Der er hverken Y eller K.

     orange  indgrebet: knappen over stoffet og pilen til venstre for det
     blaa    det, ligevaegten goer: pilen til hoejre for stoffet
             (modvirker), pilen under <=> (retningen) og pilene ved de
             andre stoffer

   NK.lavSoejler(C) laver en fane. C.navn, C.maal, C.stoffer, C.side (−1
   til venstre, 1 til hoejre), C.formel, C.gas (skriv (g)), C.raekker (den
   hoejeste soejle), C.x (soejlernes plads) og C.reaktion: atomerne, der
   foelges, naar ét par molekyler reagerer, og moedestedet.

   Alt gaar langsomt: ét molekyle ad gangen ved indgrebet, og ét saet
   molekyler ad gangen, naar ligevaegten modvirker (RAMME_S sekunder).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var Tg = NK.Tegn;
    var L0 = NK.Let, pilSVG = L0.pilSVG, font = L0.font, FV = L0.FARVE;

    var IND_PAUSE = 0.55;        /* sekunder mellem to molekyler i indgrebet */
    var IND_TID = 0.9;           /* saa laenge er ét molekyle om at falde eller stige */
    var RAMME_S = 4.6;           /* ét saet molekyler, der reagerer */
    var EFTER = 0.8;             /* ro, foer kortet skifter */

    var ORANGE = FV.ORANGE, ORANGE_M = FV.ORANGE_M, BLAA = FV.BLAA, BLAA_M = FV.BLAA_M;
    var TEKST = FV.TEKST, MAT = FV.MAT;

    /* Atomernes pladser, i enheden k */
    var R = { H: 5.8, O: 8.6, C: 8.2, Hb: 9.8, HbO2: 9.8 };
    var FORM = {
        CO: [["C", -6.6, 0], ["O", 6.6, 0]],
        H2O: [["H", -10, 3.4], ["H", 10, 3.4], ["O", 0, -1.6]],
        CO2: [["O", -13, 0], ["O", 13, 0], ["C", 0, 0]],
        H2: [["H", -5.4, 0], ["H", 5.4, 0]],
        Hb: [["Hb", 0, 0]],
        O2: [["O", -6.2, 0], ["O", 6.2, 0]],
        HbO2: [["O", 14.4, 0], ["O", 2, 0], ["HbO2", -13, 0]]
    };
    function blod(t) { return NK.blod(t); }

    function kugle(ctx, x, y, r, a) {
        Tg.kugle(ctx, x, y, r, a);
        var hb = a === "Hb" || a === "HbO2";
        ctx.font = font("600", Math.round(r * (a === "H" ? 1.18 : (hb ? 0.86 : 1.02))));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = a === "H" ? "#2b3140" : "#ffffff";
        ctx.fillText(hb ? "Hb" : a, x, y + r * 0.06);
    }

    function molekyle(ctx, slags, x, y, v, k, alfa) {
        var c = Math.cos(v || 0), s = Math.sin(v || 0);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha = alfa;
        FORM[slags].forEach(function (d) {
            kugle(ctx, x + (d[1] * c - d[2] * s) * k, y + (d[1] * s + d[2] * c) * k, R[d[0]] * k, d[0]);
        });
        ctx.restore();
    }

    /* En tyk pil fra (x, y1) til (x, y2) */
    function lodretPil(ctx, x, y1, y2, farve, stiplet, b) {
        var op = y2 < y1 ? 1 : -1, laengde = Math.abs(y2 - y1);
        if (laengde < 4) return;
        b = b || 13;
        var hoved = Math.min(laengde, b * 1.35), hb = b * 1.15;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - b / 2, y1);
        ctx.lineTo(x - b / 2, y2 + op * hoved);
        ctx.lineTo(x - hb, y2 + op * hoved);
        ctx.lineTo(x, y2);
        ctx.lineTo(x + hb, y2 + op * hoved);
        ctx.lineTo(x + b / 2, y2 + op * hoved);
        ctx.lineTo(x + b / 2, y1);
        ctx.closePath();
        if (stiplet) {
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 2;
            ctx.strokeStyle = farve;
            ctx.globalAlpha = 0.85;
            ctx.stroke();
        } else {
            ctx.fillStyle = farve;
            ctx.fill();
        }
        ctx.restore();
    }


    NK.lavSoejler = function (C) {
        var STOF = C.stoffer, SIDE = C.side, FORMEL = C.formel, RAEKKER = C.raekker, navn = C.navn;
        function el(id) { return NK.el(navn + "-" + id); }
        function kopi(n) { var u = {}; STOF.forEach(function (s) { u[s] = n[s]; }); return u; }

        function Sim() {
            this.n = kopi(C.maal[0].n);
            this.bygDOM();
            this.startFane(C.maal);
        }
        var P = Sim.prototype;
        L0.paa(P, C);

        P.bygDOM = function () {
            var mig = this;
            this.bygFaelles();
            this.dom.ind = el("indknap");
            this.dom.mod = el("modknap");
            this.dom.boble = el("boble");
            this.dom.pile = {};
            this.dom.ind.addEventListener("click", function () { mig.klikInd(); });
            this.dom.mod.addEventListener("click", function () { mig.klikMod(); });
            STOF.forEach(function (s) {
                var e = document.createElement("div");
                e.className = "pilvalg";
                e.hidden = true;
                e.innerHTML = '<button type="button" data-v="1" aria-label="mere ' + FORMEL[s] + '">' + pilSVG("op") + "</button>" +
                    '<button type="button" data-v="-1" aria-label="mindre ' + FORMEL[s] + '">' + pilSVG("ned") + "</button>";
                e.addEventListener("click", function (ev) {
                    var b = ev.target.closest ? ev.target.closest("button") : null;
                    if (b) mig.saetPil(s, parseInt(b.getAttribute("data-v"), 10));
                });
                el("scene").appendChild(e);
                mig.dom.pile[s] = e;
            });
        };

        P.nyOpgave = function (o) {
            this.nulstilLet();
            this.n = kopi(o.n);
            this.pilValg = {};
            this.pilFejl = {};
        };

        /* De tre stoffer, eleven saetter pile ved */
        P.andre = function () {
            var stof = this.opg.o.stof;
            return STOF.filter(function (s) { return s !== stof; });
        };

        /* Den rigtige pil ved et stof: op, naar det bliver dannet */
        P.rigtigPil = function (s) {
            return SIDE[s] * (this.opg.o.x > 0 ? 1 : -1);
        };

        /* Saa mange molekyler er der lige efter indgrebet og ved den nye ligevaegt */
        P.efterInd = function () {
            var n = kopi(this.opg.o.n);
            n[this.opg.o.stof] += this.opg.o.ind;
            return n;
        };
        P.slutN = function () {
            var n = this.efterInd(), x = this.opg.o.x;
            STOF.forEach(function (s) { n[s] += SIDE[s] * x; });
            return n;
        };

        P.opdaterScene = function (dt) {
            var o = this.opg.o, a = this.anim;
            if (a) {
                a.t += dt;
                if (a.slags === "ind") {
                    var antal = Math.abs(o.ind), n = 0, del = 0;
                    for (var i = 0; i < antal; i++) {
                        var tt = NK.klamp((a.t - i * IND_PAUSE) / IND_TID, 0, 1);
                        del += blod(tt);
                        /* Et nyt molekyle taeller med, naar det er paa plads; et, der
                           bliver fjernet, er ude af soejlen med det samme */
                        if (o.ind > 0 ? tt >= 1 : tt > 0) n++;
                    }
                    this.n[o.stof] = o.n[o.stof] + (o.ind > 0 ? n : -n);
                    this.indDel = del / antal;
                    if (a.t >= (antal - 1) * IND_PAUSE + IND_TID) {
                        this.n = this.efterInd();
                        this.indDel = 1;
                        this.indFaerdig = true;
                        this.anim = null;
                        this.klarT = EFTER;
                    }
                } else {
                    var par = Math.abs(o.x);
                    var nr = Math.min(par - 1, Math.floor(a.t / RAMME_S));
                    var u = NK.klamp((a.t - nr * RAMME_S) / RAMME_S, 0, 1);
                    var ud = o.x > 0 ? -1 : 1;       /* den side, molekylerne forlader */
                    var n1 = this.efterInd();
                    STOF.forEach(function (s) {
                        n1[s] += SIDE[s] === ud ? -(nr + 1) : nr;
                    });
                    this.n = n1;
                    a.nr = nr;
                    a.u = u;
                    this.modDel = (nr + blod(u)) / par;
                    if (a.t >= par * RAMME_S) {
                        this.n = this.slutN();
                        this.modDel = 1;
                        this.modFaerdig = true;
                        this.anim = null;
                        this.klarT = EFTER;
                    }
                }
            } else this.klarNu(dt);
        };

        /* Vis svaret i et forsoeg: scenen springer til slutningen */
        P.forsoegSvar = function (o) {
            this.anim = null;
            this.klarT = 0;
            if (this.slags() === "ind") {
                this.n = this.efterInd(); this.indDel = 1; this.indFaerdig = true;
            } else {
                this.n = this.slutN(); this.modDel = 1; this.modFaerdig = true;
            }
            void o;
            return "";
        };

        /* ----- Pilene ved de andre stoffer --------------------------------------- */
        P.saetPil = function (s, v) {
            if (!this.venterPaa("pile")) { this.kortBlink(); return; }
            this.pilValg[s] = v;
            this.pilFejl[s] = false;
            this.visKnap();
            this.synk(true);
        };

        P.egneFelterKlar = function () {
            var mig = this;
            return this.slags() === "pile" && this.andre().every(function (s) { return !!mig.pilValg[s]; });
        };
        P.mangler = function () { return "Klik på en pil ved hvert af de " + (this.andre().length === 2 ? "to" : "tre") + " stoffer først."; };

        P.egneFelterTjek = function () {
            var mig = this, o = this.opg.o;
            var fejl = this.andre().filter(function (s) { return mig.pilValg[s] !== mig.rigtigPil(s); });
            if (!fejl.length) return "";
            fejl.forEach(function (s) { mig.pilFejl[s] = true; });
            var s0 = fejl[0];
            return FORMEL[s0] + " står til " + (SIDE[s0] < 0 ? "venstre" : "højre") + " for ⇌. Mod " +
                (o.x > 0 ? "højre" : "venstre") + " bliver der " + (this.rigtigPil(s0) > 0 ? "dannet " : "forbrugt ") + FORMEL[s0] + ".";
        };

        P.egneFelterSvar = function () {
            var mig = this;
            this.andre().forEach(function (s) { mig.pilValg[s] = mig.rigtigPil(s); mig.pilFejl[s] = false; });
        };

        /* ----- Pladserne ----------------------------------------------------------- */
        P.layout = function () {
            var l = this.lay = this.arkene(RAEKKER, 0), F = l.F;
            var skema = Math.round(NK.klamp(F.h * 0.12, 40, 62));
            var fod = Math.round(NK.klamp(F.h * 0.125, 46, 66));
            l.skema = skema;
            l.fod = fod;
            l.rh = Math.max(20, Math.min(l.rhMaks, (F.h - skema - fod - 8) / RAEKKER));
            l.grund = F.y + F.h - fod;
            l.cx = {};
            STOF.forEach(function (s) { l.cx[s] = F.x + F.b * C.x[s]; });
            l.midt = F.x + F.b * C.x.midt;
            l.k = l.rh / 21;
            l.dx = Math.round(NK.klamp(F.b * 0.088, 54, 96));
            l.top = l.grund - RAEKKER * l.rh;
            this.placerDOM();
            this.placerTavle();
            this.synk(true);
        };

        P.hvor = function (s, i) {
            var l = this.lay;
            return { x: l.cx[s], y: l.grund - (i + 0.5) * l.rh };
        };

        P.niveau = function (n) { return this.lay.grund - n * this.lay.rh; };

        P.placerDOM = function () {
            var l = this.lay, o = this.opg ? this.opg.o : null, dom = this.dom;
            if (!o) return;
            function saet(e, x, y, b, h) {
                e.style.left = Math.round(x) + "px"; e.style.top = Math.round(y) + "px";
                if (b) e.style.width = Math.round(b) + "px";
                if (h) e.style.height = Math.round(h) + "px";
            }
            var kh = Math.round(NK.klamp(l.rh * 1.7, 46, 72)), kb = Math.round(128 * l.s);
            var ky = l.top + 2;
            saet(dom.ind, NK.klamp(l.cx[o.stof] - kb / 2, l.F.x + 6, l.F.x + l.F.b - kb - 6), ky, kb, kh);
            var mb = Math.round(NK.klamp(l.F.b * 0.155, 112, 170)), mh = Math.round(NK.klamp(l.rh * 1.6, 44, 70));
            saet(dom.mod, l.midt - mb / 2, l.top + 6, mb, mh);
            this.lay.modknap = { x: l.midt - mb / 2, y: l.top + 6, b: mb, h: mh };
            this.lay.indknap = { x: NK.klamp(l.cx[o.stof] - kb / 2, l.F.x + 6, l.F.x + l.F.b - kb - 6), y: ky, b: kb, h: kh };
            var ph = Math.round(NK.klamp(l.rh * 1.25, 36, 54));
            var mig = this;
            STOF.forEach(function (s) {
                var e = dom.pile[s], px = mig.pilX(s);
                e.style.setProperty("--ph", ph + "px");
                saet(e, px - ph / 2, l.grund - 4 * l.rh - ph - 3);
            });
            dom.ind.style.fontSize = (16.5 * l.s).toFixed(1) + "px";
            dom.mod.style.fontSize = (15.5 * l.s).toFixed(1) + "px";
        };

        /* Pilen ved et af de andre stoffer: til venstre for CO og H2O, til hoejre for CO2 og H2 */
        P.pilX = function (s) {
            var l = this.lay;
            return l.cx[s] + SIDE[s] * l.dx;
        };

        /* ----- Forklaringen ---------------------------------------------------------- */
        P.linjer = function () {
            var o = this.opg.o, f = FORMEL[o.stof], op = o.ind > 0;
            return [
                { navn: "Indgreb", kl: "ind", t: o.linjer[0], tegn: f + " " + pilSVG(op ? "op" : "ned") },
                { navn: "Modvirke", kl: "mod", t: o.linjer[1], tegn: f + " " + pilSVG(op ? "ned" : "op") },
                { navn: "Forskydning", kl: "mod", t: o.linjer[2], tegn: pilSVG(o.x > 0 ? "hoejre" : "venstre") }
            ];
        };

        /* Til sidst paa fane 1 bliver forklaringen til et overblik */
        var tavleFoer = P.tavleHTML;
        P.tavleHTML = function () {
            if (!C.overblik || !this.synlig("overblik") || !this.opg.o.valg) return tavleFoer.call(this);
            var h = '<h2>De fire indgreb</h2><table class="lt-overblik"><tr><th></th><th class="ord-ind">indgreb</th><th class="ord-mod">modvirker</th><th>forskudt mod</th></tr>';
            C.overblik.forEach(function (r) {
                h += "<tr><td>" + r.ind + '</td><td><b class="ord-ind">' + pilSVG(r.op ? "op" : "ned") + '</b></td><td><b class="ord-mod">' + pilSVG(r.op ? "ned" : "op") +
                    '</b></td><td class="ord-mod">' + (r.vej > 0 ? "højre " + pilSVG("hoejre") : "venstre " + pilSVG("venstre")) + "</td></tr>";
            });
            return h + "</table>";
        };

        P.synkEgen = function () {
            var o = this.opg.o, mig = this, dom = this.dom;
            this.placerDOM();
            var ind = this.venterPaa("ind"), mod = this.venterPaa("mod"), pile = this.venterPaa("pile");
            dom.ind.hidden = !ind;
            dom.ind.className = "lt-pil ind " + (o.ind > 0 ? "ned" : "op");
            dom.ind.textContent = o.knap || o.navn;

            var retning = this.synlig("retning");
            dom.mod.hidden = !retning;
            dom.mod.disabled = !mod;
            dom.mod.className = "lt-pil mod " + (o.x > 0 ? "hoejre" : "venstre") + (mod ? " klar" : "");
            dom.mod.textContent = o.x > 0 ? "mod højre" : "mod venstre";

            dom.boble.hidden = !ind && !mod;
            if (ind || mod) {
                var l = this.lay;
                dom.boble.textContent = "Klik";
                dom.boble.className = "lt-boble " + (mod ? "under" : "ved");
                if (mod) { dom.boble.style.left = Math.round(l.midt) + "px"; dom.boble.style.top = Math.round(l.modknap.y + l.modknap.h + 12) + "px"; }
                else {
                    dom.boble.style.left = Math.round(l.indknap.x + l.indknap.b + 12) + "px";
                    dom.boble.style.top = Math.round(l.indknap.y + l.indknap.h / 2) + "px";
                    if (l.indknap.x + l.indknap.b + 80 > l.F.x + l.F.b) {
                        dom.boble.className = "lt-boble ved vend";
                        dom.boble.style.left = Math.round(l.indknap.x - 12) + "px";
                    }
                }
            }
            STOF.forEach(function (s) {
                var e = dom.pile[s], vis = pile && s !== o.stof;
                e.hidden = !vis;
                e.classList.toggle("fejl", !!mig.pilFejl[s]);
                [].forEach.call(e.querySelectorAll("button"), function (b) {
                    b.classList.toggle("valgt", parseInt(b.getAttribute("data-v"), 10) === mig.pilValg[s]);
                });
            });
        };

        /* Den orange pil: fra niveauet foer til niveauet lige efter indgrebet */
        P.tegnIndPil = function (ctx) {
            if (this.indDel <= 0) return;
            var o = this.opg.o, l = this.lay, x = l.cx[o.stof] - l.dx;
            var y1 = this.niveau(o.n[o.stof]), y2 = this.niveau(o.n[o.stof] + o.ind * this.indDel);
            lodretPil(ctx, x, y1, y2, ORANGE);
            ctx.font = font("600", 15 * l.s);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = ORANGE_M;
            ctx.fillText("indgreb", x, o.ind > 0 ? y1 + 14 : y1 - 13);
        };

        /* Den blaa pil ved samme stof: stiplet, til ligevaegten har modvirket */
        P.tegnModPil = function (ctx) {
            if (!this.synlig("modpil")) return;
            var o = this.opg.o, l = this.lay, x = l.cx[o.stof] + l.dx;
            var n1 = o.n[o.stof] + o.ind, x2 = this.slutN()[o.stof] - n1;
            var y1 = this.niveau(n1), y2 = this.niveau(n1 + x2);
            if (this.modDel < 1) lodretPil(ctx, x, y1, y2, BLAA, true);
            if (this.modDel > 0) lodretPil(ctx, x, y1, this.niveau(n1 + x2 * this.modDel), BLAA);
            ctx.font = font("600", 15 * l.s);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = BLAA_M;
            var yt = x2 < 0 ? y1 - 13 : y2 - 13;
            /* Er soejlen helt oppe ved skemaet, staar ordet under pilen */
            ctx.fillText("modvirker", x, yt < l.top + 8 ? y2 + 15 : yt);
        };

        P.tegnAndrePile = function (ctx) {
            if (!this.synlig("pile")) return;
            var mig = this, l = this.lay;
            this.andre().forEach(function (s) {
                var x = mig.pilX(s), op = mig.rigtigPil(s) > 0, h = Math.min(58, l.rh * 1.8), y = l.grund - 4 * l.rh;
                lodretPil(ctx, x, op ? y + h / 2 : y - h / 2, op ? y - h / 2 : y + h / 2, BLAA);
            });
        };

        /* Reaktionsskemaet: hvert stof staar over sin soejle */
        P.tegnSkema = function (ctx) {
            var l = this.lay, y = l.F.y + l.skema / 2 + 2, px = Math.round(NK.klamp(l.skema * 0.56, 22, 34));
            STOF.forEach(function (s) {
                ctx.textBaseline = "middle";
                ctx.font = font("600", px);
                var b1 = ctx.measureText(FORMEL[s]).width, b2 = 0;
                if (C.gas) { ctx.font = font("400", Math.round(px * 0.68)); b2 = ctx.measureText("(g)").width + 2; }
                var x = l.cx[s] - (b1 + b2) / 2;
                ctx.textAlign = "left";
                if (C.gas) { ctx.fillStyle = MAT; ctx.fillText("(g)", x + b1 + 2, y + 1); }
                ctx.font = font("600", px);
                ctx.fillStyle = TEKST;
                ctx.fillText(FORMEL[s], x, y);
            });
            ctx.textAlign = "center";
            ctx.font = font("500", px);
            ctx.fillStyle = TEKST;
            [-1, 1].forEach(function (side) {
                var p = STOF.filter(function (s) { return SIDE[s] === side; });
                for (var i = 1; i < p.length; i++) ctx.fillText("+", (l.cx[p[i - 1]] + l.cx[p[i]]) / 2, y);
            });
            ctx.font = "500 " + Math.round(px * 1.25) + "px 'Cambria Math', 'Segoe UI Symbol', 'Segoe UI', sans-serif";
            ctx.fillText("⇌", l.midt, y);
            ctx.beginPath();
            ctx.moveTo(l.F.x + 14, l.F.y + l.skema + 4);
            ctx.lineTo(l.F.x + l.F.b - 14, l.F.y + l.skema + 4);
            ctx.lineWidth = 1;
            ctx.strokeStyle = "#e6e1d3";
            ctx.stroke();
        };

        /* Tallene under soejlerne: foer, lige efter indgrebet og nu */
        P.tegnTal = function (ctx) {
            var l = this.lay, o = this.opg.o, mig = this;
            var y1 = l.grund + 15, y2 = l.grund + Math.min(38, l.fod - 14);
            var gjort = this.indFaerdig || this.indDel > 0, reag = this.modDel > 0;
            STOF.forEach(function (s) {
                var celler = [];
                if (!gjort) celler.push(["", o.n[s], TEKST]);
                else {
                    celler.push(["før", o.n[s], MAT]);
                    if (s === o.stof) celler.push(["lige efter", mig.indFaerdig ? o.n[s] + o.ind : mig.n[s], ORANGE_M]);
                    if (reag) celler.push(["nu", mig.n[s], BLAA_M]);
                }
                var bred = s === o.stof ? 60 * Math.max(0.95, l.s) : NK.klamp(l.F.b * 0.06, 44, 70), x = l.cx[s] - (celler.length - 1) * bred / 2;
                celler.forEach(function (c, i) {
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.font = font("400", 13.5 * Math.max(1, l.s));
                    ctx.fillStyle = c[2];
                    if (c[0]) ctx.fillText(c[0], x + i * bred, y1);
                    ctx.font = font("600", 20 * Math.max(0.95, l.s));
                    ctx.fillText(String(c[1]), x + i * bred, c[0] ? y2 : (y1 + y2) / 2);
                });
            });
            /* Er beholderen i ligevaegt? */
            var i3 = !gjort ? ["i ligevægt", "#2b7d51", "#e3f3ea"] : (this.modFaerdig ? ["ny ligevægt", "#2b7d51", "#e3f3ea"] : ["ikke i ligevægt", "#8a4a08", "#fdeedd"]);
            ctx.font = font("600", l.s < 0.95 ? 13.5 : 14.5 * l.s);
            var bt = ctx.measureText(i3[0]).width + (l.s < 0.95 ? 14 : 22);
            NK.rundtRekt(ctx, l.midt - bt / 2, l.grund + 12, bt, 28, 14);
            ctx.fillStyle = i3[2];
            ctx.fill();
            ctx.fillStyle = i3[1];
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(i3[0], l.midt, l.grund + 26.5);
        };

        /* Molekylerne i soejlerne, og dem, der er paa vej ind eller ud */
        P.tegnSoejler = function (ctx) {
            var l = this.lay, mig = this, o = this.opg.o, a = this.anim;
            STOF.forEach(function (s) {
                /* Grunden, soejlen staar paa */
                ctx.fillStyle = "#e6e1d3";
                NK.rundtRekt(ctx, l.cx[s] - 46, l.grund + 1, 92, 4, 2);
                ctx.fill();
                for (var i = 0; i < mig.n[s]; i++) {
                    var p = mig.hvor(s, i);
                    molekyle(ctx, s, p.x, p.y, 0, l.k);
                }
            });
            if (a && a.slags === "ind") {
                var antal = Math.abs(o.ind), yTop = l.top - 0.4 * l.rh;
                for (var i = 0; i < antal; i++) {
                    var tt = (a.t - i * IND_PAUSE) / IND_TID;
                    if (tt <= 0 || tt >= 1) continue;
                    if (o.ind > 0) {
                        var m = this.hvor(o.stof, o.n[o.stof] + i);
                        molekyle(ctx, o.stof, m.x, NK.lerp(yTop, m.y, blod(tt)), 0, l.k, Math.min(1, tt * 4));
                    } else {
                        var f = this.hvor(o.stof, o.n[o.stof] - 1 - i);
                        molekyle(ctx, o.stof, f.x, NK.lerp(f.y, yTop, blod(tt)), 0, l.k, Math.min(1, (1 - tt) * 3));
                    }
                }
            }
            if (a && a.slags === "mod") this.tegnReaktion(ctx, a);
        };

        /* Ét saet molekyler reagerer. u loeber 0-1; mod venstre tegnes det baglaens.
           Foerst glider de til midten, saa flytter atomerne sig, og saa glider de
           nye molekyler hen paa deres soejler. C.reaktion siger, hvordan:
           ind/ud: moedestedet (x og y i enheden k fra midten, v vinklen)
           atomer: [slags, [stof, nr] foer, [stof, nr] efter] i tegneraekkefoelgen */
        P.tegnReaktion = function (ctx, a) {
            var o = this.opg.o, l = this.lay, k = l.k, hoejre = o.x > 0, u = hoejre ? a.u : 1 - a.u, mig = this;
            var mx = l.midt, my = l.grund - Math.min(3.4, RAEKKER * 0.42) * l.rh;
            var e = this.efterInd(), nr = a.nr, RE = C.reaktion;
            function top(s) {
                var gaar = hoejre ? SIDE[s] < 0 : SIDE[s] > 0;
                return gaar ? e[s] - 1 - nr : e[s] + nr;
            }
            function sted(m) { return { x: mx + m.x * k, y: my + m.y * k, v: m.v || 0 }; }
            var t1 = 0.30, t2 = 0.40, t3 = 0.62, t4 = 0.70;
            function bue(p, q, t) {
                var s = blod(t);
                return { x: NK.lerp(p.x, q.x, s), y: NK.lerp(p.y, q.y, s) - Math.sin(s * Math.PI) * 14, v: NK.lerp(p.v || 0, q.v || 0, s) };
            }
            if (u > 0.28 && u < 0.72) {
                ctx.save();
                ctx.globalAlpha = 0.5 * Math.sin((u - 0.28) / 0.44 * Math.PI);
                ctx.beginPath();
                ctx.arc(mx, my, 34 * k, 0, Math.PI * 2);
                ctx.fillStyle = "#dbeaf7";
                ctx.fill();
                ctx.restore();
            }
            if (u < t2) {
                STOF.filter(function (s) { return SIDE[s] < 0; }).forEach(function (s) {
                    var p = bue(mig.hvor(s, top(s)), sted(RE.ind[s]), NK.klamp(u / t1, 0, 1));
                    molekyle(ctx, s, p.x, p.y, p.v, k);
                });
                return;
            }
            if (u > t4) {
                STOF.filter(function (s) { return SIDE[s] > 0; }).forEach(function (s) {
                    var p = bue(sted(RE.ud[s]), mig.hvor(s, top(s)), NK.klamp((u - t4) / (1 - t4), 0, 1));
                    molekyle(ctx, s, p.x, p.y, p.v, k);
                });
                return;
            }
            var w = blod(NK.klamp((u - t2) / (t3 - t2), 0, 1));
            function plads(ref, m) {
                var f = FORM[ref[0]][ref[1]], p = sted(m[ref[0]]), cc = Math.cos(p.v), ss = Math.sin(p.v);
                return { x: p.x + (f[1] * cc - f[2] * ss) * k, y: p.y + (f[1] * ss + f[2] * cc) * k };
            }
            RE.atomer.forEach(function (at) {
                var p = plads(at[1], RE.ind), q = plads(at[2], RE.ud);
                var slags = at[0] === "Hb" ? (w > 0.5 ? "HbO2" : "Hb") : at[0];
                kugle(ctx, NK.lerp(p.x, q.x, w), NK.lerp(p.y, q.y, w), R[slags] * k, slags);
            });
        };

        /* Den tomme plads til retningen, mens kortet spoerger om den */
        P.tegnPladsMidt = function (ctx) {
            if (this.synlig("retning")) return;
            if (this.aktivLinje() !== 2) return;
            var b = this.lay.modknap;
            ctx.save();
            NK.rundtRekt(ctx, b.x, b.y, b.b, b.h, 10);
            ctx.setLineDash([6, 5]);
            ctx.lineWidth = 2;
            ctx.strokeStyle = BLAA;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = font("600", 22);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = BLAA_M;
            ctx.fillText("← ? →", b.x + b.b / 2, b.y + b.h / 2);
            ctx.restore();
        };

        P.tegnOm = function (ctx) {
            var om = this.omNu(), l = this.lay, o = this.opg.o;
            if (om.indexOf("stof") >= 0) {
                var b = 2 * l.dx + 70;
                Tg.omRing(ctx, l.cx[o.stof] - b / 2, l.top - 2, b, RAEKKER * l.rh + 2, 14);
            }
            if (om.indexOf("midt") >= 0 && l.modknap) Tg.omRing(ctx, l.modknap.x, l.modknap.y, l.modknap.b, l.modknap.h, 12);
            if (om.indexOf("tal") >= 0) Tg.omRing(ctx, l.cx[o.stof] - 88, l.grund + 10, 176, l.fod - 20, 12);
        };

        P.tegnEgen = function (ctx) {
            this.tegnSkema(ctx);
            this.tegnPladsMidt(ctx);
            this.tegnTal(ctx);
            this.tegnIndPil(ctx);
            this.tegnModPil(ctx);
            this.tegnAndrePile(ctx);
            this.tegnSoejler(ctx);
            this.tegnOm(ctx);
        };

        /* ----- Musen: et klik paa et stof siger, hvad det er ----------------------- */
        P.ved = function (pt) {
            var l = this.lay, ud = null;
            if (!l) return null;
            STOF.forEach(function (s) {
                if (Math.abs(pt.x - l.cx[s]) < 46 && pt.y > l.F.y && pt.y < l.F.y + l.F.h) ud = s;
            });
            return ud;
        };
        P.klikScene = function (pt) {
            var s = this.ved(pt);
            if (!s || this.faerdig || this.venter) return;
            this.kortBesked(FORMEL[s] + " er " + D.STOF[s].navn + ". Søjlen viser, hvor mange der er.", 4);
        };

        return Sim;
    };
}());
