/* =====================================================================
   sim_modvirk.js - fane 1: Modvirk indgrebet (den lette fane)

   CO(g) + H2O(g) <=> CO2(g) + H2(g). Molekylerne i beholderen staar
   sorteret i fire soejler, én under hvert stof i reaktionsskemaet, saa de
   kan taelles. Der er hverken Y eller K paa denne fane.

     orange  indgrebet: knappen over stoffet og pilen til venstre for det
     blaa    det, ligevaegten goer: pilen til hoejre for stoffet
             (modvirker), pilen under <=> (retningen) og pilene ved de
             andre stoffer

   Til hoejre staar forklaringen, der vokser med én linje ad gangen:
   Indgreb, Modvirke og Forskydning. I den sidste opgave vaelger eleven
   selv ordene, og til sidst bliver den til et overblik.

   Alt gaar langsomt: et molekyle ad gangen ved indgrebet, og ét par
   molekyler ad gangen, naar ligevaegten modvirker (RAMME_S sekunder).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var Tg = NK.Tegn;

    var STOF = D.P_STOFFER, SIDE = D.P_SIDE, FORMEL = D.P_FORMEL;
    var RAEKKER = 8;             /* den hoejeste soejle */
    var IND_PAUSE = 0.55;        /* sekunder mellem to molekyler i indgrebet */
    var IND_TID = 0.9;           /* saa laenge er ét molekyle om at falde eller stige */
    var RAMME_S = 4.6;           /* ét par molekyler, der reagerer */
    var EFTER = 0.8;             /* ro, foer kortet skifter */

    var ORANGE = "#d9730d", ORANGE_M = "#a85405", BLAA = "#1f6fb5", BLAA_M = "#15508a";
    var PAPIR = "#fbfaf6", KANT = "#d9d4c6", TEKST = "#1d2433", MAT = "#6b6656";
    var SKRIFT = "'Lexend', 'Segoe UI', sans-serif";
    function font(v, px) { return v + " " + px + "px " + SKRIFT; }

    /* Atomernes pladser (samme former som i tegning.js), i enheden k */
    var R = { H: 5.8, O: 8.6, C: 8.2 };
    var FORM = {
        CO: [["C", -6.6, 0], ["O", 6.6, 0]],
        H2O: [["H", -10, 3.4], ["H", 10, 3.4], ["O", 0, -1.6]],
        CO2: [["O", -13, 0], ["O", 13, 0], ["C", 0, 0]],
        H2: [["H", -5.4, 0], ["H", 5.4, 0]]
    };

    function kopi(n) { return { CO: n.CO, H2O: n.H2O, CO2: n.CO2, H2: n.H2 }; }
    function blod(t) { return NK.blod(t); }

    function SimModvirk() {
        this.n = kopi(D.P_MAAL[0].n);
        this.pilValg = {};
        this.linjeValg = [-1, -1, -1];
        this.bygDOM();
        this.startFane(D.P_MAAL);
    }

    var P = SimModvirk.prototype;
    NK.Fane.paa(P, { navn: "p", naesteFane: "fane-i", naesteNavn: "fane 2" });

    /* ----- Ordene indgreb og modvirke har pilenes farver i al tekst --------- */
    function farv(html) {
        /* Aldrig paa knapperne: en farve paa et svar kunne pege paa det rigtige */
        return String(html || "").replace(/(<button[\s\S]*?<\/button>)|(<[^>]*>)|([^<]+)/g, function (m, knap, maerke, txt) {
            if (knap || maerke) return m;
            return txt.replace(/([Ii]ndgreb(?:et)?|[Mm]odvirke(?:r|de|t)?)/g, function (o) {
                return '<span class="' + (/^i/i.test(o) ? "ord-ind" : "ord-mod") + '">' + o + "</span>";
            });
        });
    }
    P.farv = farv;

    var kortFoer = P.kortHTML;
    P.kortHTML = function () { return farv(kortFoer.call(this)); };
    var beskedFoer = P.besked;
    P.besked = function (html, klasse) { beskedFoer.call(this, farv(html), klasse); };

    /* Handlingen og spoergsmaalet staar halvfedt paa deres egen linje */
    P.tekstHTML = function (del, spm) {
        var chip = '<span class="sk-chip">' + this.chip(spm) + "</span>";
        var t = '<span class="sk-spm">' + NK.html(del.tekst) + "</span>";
        if (del.intro) {
            return '<p class="sk-tekst">' + chip + NK.html(del.intro) + "</p>" +
                '<p class="sk-tekst sk-spm-linje">' + t + "</p>";
        }
        return '<p class="sk-tekst">' + chip + '</p><p class="sk-tekst sk-spm-linje">' + t + "</p>";
    };

    /* Kortet har en fast plads under opgaveraekken */
    P.kortTop = function () { return window.innerHeight <= 720 ? 40 : 46; };
    P.kortZone = function () { return this.kortTop() + (window.innerHeight <= 720 ? 168 : 196); };

    /* ----- Opgaverne i raekken oeverst i scenen (intet panel) ---------------- */
    P.bygListe = function () {
        var mig = this;
        this.el.liste.innerHTML = "";
        this.chips = [];
        this.opgaver.forEach(function (o, i) {
            var knap = document.createElement("button");
            knap.type = "button";
            knap.className = "or-knap";
            knap.innerHTML = '<span class="or-nr">' + (i + 1) + '</span><span class="or-navn"></span>';
            knap.addEventListener("click", function () { if (mig.aabenOpgave(i)) mig.vaelg(i); });
            mig.el.liste.appendChild(knap);
            mig.chips[i] = knap;
        });
    };

    P.visListe = function () {
        var mig = this;
        this.status.forEach(function (s, i) {
            var c = mig.chips[i], o = mig.opgaver[i], aaben = mig.aabenOpgave(i);
            c.querySelector(".or-navn").textContent = aaben ? o.navn + (s.loest ? " ✓" : "") : "";
            c.querySelector(".or-navn").hidden = !aaben;
            c.disabled = !aaben;
            c.setAttribute("aria-label", aaben ? o.navn : "Opgave " + (i + 1) + ", kommer senere");
            c.className = "or-knap" + (aaben ? "" : " laast") + (i === mig.nr ? " valgt" : "") + (s.loest ? " loest" : "");
        });
    };

    /* ----- Knapperne og forklaringen (DOM oven paa laerredet) ---------------- */
    P.bygDOM = function () {
        var mig = this;
        this.dom = {
            ind: NK.el("p-indknap"), mod: NK.el("p-modknap"), tavle: NK.el("p-tavle"),
            boble: NK.el("p-boble"), pile: {}
        };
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
            NK.el("p-scene").appendChild(e);
            mig.dom.pile[s] = e;
        });
        this.dom.tavle.addEventListener("click", function (ev) {
            var b = ev.target.closest ? ev.target.closest("[data-ord]") : null;
            if (!b || b.disabled) return;
            mig.saetOrd(parseInt(b.getAttribute("data-linje"), 10), parseInt(b.getAttribute("data-ord"), 10));
        });
    };

    /* ----- Opgaven ------------------------------------------------------------- */
    P.nyOpgave = function (o) {
        this.n = kopi(o.n);
        this.foer = kopi(o.n);
        this.anim = null;
        this.indDel = 0;            /* 0-1: saa meget af indgrebet er lavet */
        this.modDel = 0;            /* 0-1: saa meget har ligevaegten modvirket */
        this.indFaerdig = false;
        this.modFaerdig = false;
        this.pilValg = {};
        this.pilFejl = {};
        this.linjeValg = [-1, -1, -1];
        this.linjeFejl = [false, false, false];
        this.klarT = 0;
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

    P.slags = function () {
        var d = this.opg ? this.del() : null;
        return (d && d.slags) || "";
    };

    /* Den del af scenen, der venter paa eleven lige nu */
    P.venterPaa = function (slags) {
        return !this.faerdig && !this.venter && this.slags() === slags && !this.anim && !this.klarT;
    };

    /* ----- Indgrebet --------------------------------------------------------- */
    P.klikInd = function () {
        if (this.spaer()) return;
        if (!this.venterPaa("ind")) { this.kortBlink(); return; }
        this.nulstilHjaelp();
        this.anim = { slags: "ind", t: 0 };
        this.naesteLinje("", "");
    };

    P.klikMod = function () {
        if (this.spaer()) return;
        if (!this.venterPaa("mod")) { this.kortBlink(); return; }
        this.nulstilHjaelp();
        this.anim = { slags: "mod", t: 0 };
        this.naesteLinje("", "");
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
        } else if (this.klarT > 0) {
            this.klarT -= dt;
            if (this.klarT <= 0) {
                this.klarT = 0;
                var del2 = this.del();
                if (this.iForsoeg()) this.forsoegKlaret(del2.set, "");
            }
        }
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

    P.sceneLinje = function () { return ""; };

    /* ----- Pilene ved de andre stoffer --------------------------------------- */
    P.saetPil = function (s, v) {
        if (!this.venterPaa("pile")) { this.kortBlink(); return; }
        this.pilValg[s] = v;
        this.pilFejl[s] = false;
        this.visKnap();
        this.synk(true);
    };

    P.saetOrd = function (i, j) {
        if (!this.venterPaa("linjer")) { this.kortBlink(); return; }
        this.linjeValg[i] = j;
        this.linjeFejl[i] = false;
        this.visKnap();
        this.synk(true);
    };

    P.felterKlar = function () {
        var mig = this;
        if (this.slags() === "pile") return this.andre().every(function (s) { return !!mig.pilValg[s]; });
        if (this.slags() === "linjer") return this.linjeValg.every(function (v) { return v >= 0; });
        return false;
    };

    P.indsendFelter = function () {
        var mig = this, o = this.opg.o;
        if (!this.felterKlar()) {
            this.kortBlink();
            this.kortBesked(this.slags() === "pile" ? "Klik på en pil ved hvert af de tre stoffer først." : "Vælg et ord i alle tre linjer først.", 3.5);
            return;
        }
        if (this.slags() === "pile") {
            var fejl = this.andre().filter(function (s) { return mig.pilValg[s] !== mig.rigtigPil(s); });
            if (fejl.length) {
                fejl.forEach(function (s) { mig.pilFejl[s] = true; });
                var s0 = fejl[0];
                this.synk(true);
                this.fejlLinje(FORMEL[s0] + " står til " + (SIDE[s0] < 0 ? "venstre" : "højre") + " for ⇌. Mod " +
                    (o.x > 0 ? "højre" : "venstre") + " bliver der " + (this.rigtigPil(s0) > 0 ? "dannet " : "forbrugt ") + FORMEL[s0] + ".");
                return;
            }
        } else {
            var gal = -1;
            o.valg.forEach(function (v, i) {
                var ok = mig.linjeValg[i] === v.ok;
                mig.linjeFejl[i] = !ok;
                if (!ok && gal < 0) gal = i;
            });
            if (gal >= 0) {
                this.synk(true);
                this.fejlLinje(o.valg[gal].f);
                return;
            }
        }
        this.felterLoest("selv");
    };

    P.felterLoest = function (maade) {
        var g = this.opg, del = this.del();
        if (g.fi >= g.faser.length - 1) { this.loest(maade, g.o.loest); return; }
        this.mellemsvar(maade, del.godt);
    };

    P.felterSvar = function (o) {
        var mig = this;
        if (this.slags() === "pile") {
            this.andre().forEach(function (s) { mig.pilValg[s] = mig.rigtigPil(s); mig.pilFejl[s] = false; });
        } else {
            o.valg.forEach(function (v, i) { mig.linjeValg[i] = v.ok; mig.linjeFejl[i] = false; });
        }
        this.felterLoest("svar");
    };

    /* ----- Pladserne ----------------------------------------------------------- */
    P.layout = function () {
        var W = this.L.b, H = this.L.h;
        var y0 = this.kortZone() + 6, bund = H - 10;
        /* Paa en stor skaerm bliver det hele stoerre (s), men figuren bliver aldrig
           hoejere, end molekylerne kan fylde */
        var B = Math.min(W - 24, Math.max(1240, H * 1.42));
        var x0 = Math.round((W - B) / 2);
        var tb = Math.round(NK.klamp(B * 0.285, 262, 410));
        var fb = B - tb - 12;
        var s = NK.klamp(fb / 884, 0.88, 1.2);
        var rhMaks = NK.klamp(fb * 0.054, 36, 60);
        var fh = NK.klamp(bund - y0, 200, RAEKKER * rhMaks + 130 * s);
        var F = { x: x0, y: y0, b: fb, h: fh };
        var T = { x: x0 + fb + 12, y: y0, b: tb, h: fh };
        var skema = Math.round(NK.klamp(fh * 0.12, 40, 62));
        var fod = Math.round(NK.klamp(fh * 0.125, 46, 66));
        var rh = Math.max(20, Math.min(rhMaks, (fh - skema - fod - 8) / RAEKKER));
        var grund = F.y + F.h - fod;
        var cx = { CO: F.x + fb * 0.135, H2O: F.x + fb * 0.365, CO2: F.x + fb * 0.635, H2: F.x + fb * 0.865 };
        this.lay = {
            W: W, H: H, s: s, F: F, T: T, skema: skema, fod: fod, rh: rh, grund: grund, cx: cx,
            midt: F.x + fb / 2, k: rh / 21, dx: Math.round(NK.klamp(fb * 0.088, 54, 96)),
            top: grund - RAEKKER * rh
        };
        this.placerDOM();
        this.saetAnker("figur", F.x, F.y, F.b, F.h);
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
        saet(dom.tavle, l.T.x, l.T.y, l.T.b, l.T.h);
        dom.tavle.style.fontSize = NK.klamp(l.T.b / 20.5, 13.5, 19) + "px";
        dom.ind.style.fontSize = (16.5 * l.s).toFixed(1) + "px";
        dom.mod.style.fontSize = (15.5 * l.s).toFixed(1) + "px";
    };

    /* Pilen ved et af de andre stoffer: til venstre for CO og H2O, til hoejre for CO2 og H2 */
    P.pilX = function (s) {
        var l = this.lay;
        return l.cx[s] + SIDE[s] * l.dx;
    };

    /* ----- Knapperne og forklaringen foelger opgaven --------------------------- */
    /* En tyk pil i tekstens farve: op, ned, hoejre eller venstre */
    function pilSVG(vej) {
        var grad = { op: 0, hoejre: 90, ned: 180, venstre: 270 }[vej];
        return '<svg class="pt-svg" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(' + grad +
            ' 12 12)" d="M12 1.5 21.5 12H15.6v10.5H8.4V12H2.5Z" fill="currentColor"/></svg>';
    }
    function pilHTML(op, kl) { return '<b class="' + kl + '">' + pilSVG(op ? "op" : "ned") + "</b>"; }

    P.tavleHTML = function () {
        var o = this.opg.o, mig = this;
        if (this.synlig("overblik") && o.valg) {
            var h = '<h2>De fire indgreb</h2><table class="pt-overblik"><tr><th></th><th class="ord-ind">indgreb</th><th class="ord-mod">modvirker</th><th>forskudt mod</th></tr>';
            D.P_OVERBLIK.forEach(function (r) {
                h += "<tr><td>" + r.ind + "</td><td>" + pilHTML(r.op, "ord-ind") + "</td><td>" + pilHTML(!r.op, "ord-mod") +
                    '</td><td class="ord-mod">' + (r.vej > 0 ? "højre " + pilSVG("hoejre") : "venstre " + pilSVG("venstre")) + "</td></tr>";
            });
            return h + "</table>";
        }
        var f = FORMEL[o.stof], op = o.ind > 0;
        var NAVNE = ["Indgreb", "Modvirke", "Forskydning"], KL = ["ind", "mod", "mod"];
        var tegn = [f + " " + pilSVG(op ? "op" : "ned"), f + " " + pilSVG(op ? "ned" : "op"), pilSVG(o.x > 0 ? "hoejre" : "venstre")];
        var vaelger = !this.faerdig && !this.venter && this.slags() === "linjer";
        var html = "<h2>Forklaring</h2>", aktiv = this.aktivLinje();
        for (var i = 0; i < 3; i++) {
            var vist = this.synlig("linje" + (i + 1));
            var kl = "pt-linje " + KL[i] + (vist ? " vist" : (aktiv === i ? " aktiv" : " tom"));
            if (vaelger) kl = "pt-linje " + KL[i] + " vaelg" + (mig.linjeFejl[i] ? " fejl" : "");
            html += '<div class="' + kl + '">';
            if (vist || aktiv === i || vaelger) html += '<span class="pt-navn">' + NAVNE[i] + "</span>";
            if (vaelger) {
                var v = o.valg[i];
                html += '<p>' + v.foer + ' <span class="pt-valg">' + v.ord.map(function (ord, j) {
                    return '<button type="button" data-linje="' + i + '" data-ord="' + j + '" class="' + (mig.linjeValg[i] === j ? "valgt" : "") + (mig.linjeValg[i] < 0 ? "mangler" : "") + '">' + ord + "</button>";
                }).join("") + "</span>" + (v.efter === "." ? "" : " ") + v.efter + "</p>";
            } else if (vist) {
                html += "<p>" + o.linjer[i] + "</p><b class=\"pt-pil\">" + tegn[i] + "</b>";
            } else if (aktiv === i) {
                html += "<p>?</p>";
            }
            html += "</div>";
        }
        return html;
    };

    /* Den linje i forklaringen, kortet spoerger om lige nu */
    P.aktivLinje = function () {
        if (this.faerdig || this.venter) return -1;
        var vis = this.del().vis || [];
        if (this.del().del !== "spm") return -1;
        for (var i = 0; i < 3; i++) if (vis.indexOf("linje" + (i + 1)) >= 0) return i;
        return -1;
    };

    P.synk = function (tving) {
        if (!this.opg || !this.lay) return;
        var g = this.opg, o = g.o, mig = this, dom = this.dom;
        var noegle = [this.nr, g.fi, this.faerdig, this.venter, !!this.anim, this.klarT > 0, this.indFaerdig, this.modFaerdig].join("|");
        if (!tving && noegle === this._noegle) return;
        this._noegle = noegle;
        this.placerDOM();

        var ind = this.venterPaa("ind"), mod = this.venterPaa("mod"), pile = this.venterPaa("pile");
        dom.ind.hidden = !ind;
        dom.ind.className = "p-pilknap ind " + (o.ind > 0 ? "ned" : "op");
        dom.ind.textContent = o.navn;

        var retning = this.synlig("retning");
        dom.mod.hidden = !retning;
        dom.mod.disabled = !mod;
        dom.mod.className = "p-pilknap mod " + (o.x > 0 ? "hoejre" : "venstre") + (mod ? " klar" : "");
        dom.mod.textContent = o.x > 0 ? "mod højre" : "mod venstre";

        dom.boble.hidden = !ind && !mod;
        if (ind || mod) {
            var l = this.lay;
            dom.boble.textContent = "Klik";
            dom.boble.className = "p-boble " + (mod ? "under" : "ved");
            if (mod) { dom.boble.style.left = Math.round(l.midt) + "px"; dom.boble.style.top = Math.round(l.modknap.y + l.modknap.h + 12) + "px"; }
            else {
                dom.boble.style.left = Math.round(l.indknap.x + l.indknap.b + 12) + "px";
                dom.boble.style.top = Math.round(l.indknap.y + l.indknap.h / 2) + "px";
                if (l.indknap.x + l.indknap.b + 80 > l.F.x + l.F.b) {
                    dom.boble.className = "p-boble ved vend";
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
        NK.saetHTML("p-tavle", this.tavleHTML());
        dom.tavle.classList.toggle("om", this.omNu().indexOf("tavle") >= 0);
    };

    P.nyFase = function () { this._noegle = ""; };
    P.efterDel = function () { this._noegle = ""; };
    P.efterOpgave = function () { this._noegle = ""; };

    /* ----- Tegningen -------------------------------------------------------------- */
    function kugle(ctx, x, y, r, a) {
        Tg.kugle(ctx, x, y, r, a);
        ctx.font = font("600", Math.round(r * (a === "H" ? 1.18 : 1.02)));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = a === "H" ? "#2b3140" : "#ffffff";
        ctx.fillText(a, x, y + r * 0.06);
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
        ctx.fillText("modvirker", x, x2 < 0 ? y1 - 13 : y2 - 13);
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
            var b1 = ctx.measureText(FORMEL[s]).width;
            ctx.font = font("400", Math.round(px * 0.68));
            var b2 = ctx.measureText("(g)").width;
            var x = l.cx[s] - (b1 + b2 + 2) / 2;
            ctx.textAlign = "left";
            ctx.fillStyle = MAT;
            ctx.fillText("(g)", x + b1 + 2, y + 1);
            ctx.font = font("600", px);
            ctx.fillStyle = TEKST;
            ctx.fillText(FORMEL[s], x, y);
        });
        ctx.textAlign = "center";
        ctx.font = font("500", px);
        ctx.fillStyle = TEKST;
        ctx.fillText("+", (l.cx.CO + l.cx.H2O) / 2, y);
        ctx.fillText("+", (l.cx.CO2 + l.cx.H2) / 2, y);
        ctx.font = "500 " + Math.round(px * 1.25) + "px 'Cambria Math', 'Segoe UI Symbol', 'Segoe UI', sans-serif";
        ctx.fillText("⇌", l.midt, y);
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

    /* Ét par molekyler reagerer. u loeber 0-1; mod venstre tegnes det baglaens.
       S1: CO og H2O er paa vej fra deres soejler til midten
       S2: atomerne flytter sig, saa CO og H2O bliver til CO2 og H2
       S3: CO2 og H2 glider hen paa deres soejler */
    P.tegnReaktion = function (ctx, a) {
        var o = this.opg.o, l = this.lay, k = l.k, u = o.x > 0 ? a.u : 1 - a.u;
        var mx = l.midt, my = l.grund - 3.4 * l.rh;
        /* Pladserne i soejlerne (oeverst) */
        var e = this.efterInd(), nr = a.nr, hoejre = o.x > 0;
        function top(s) { return hoejre ? (SIDE[s] < 0 ? e[s] - 1 - nr : e[s] + nr) : (SIDE[s] > 0 ? e[s] - 1 - nr : e[s] + nr); }
        var S0 = { CO: this.hvor("CO", top("CO")), H2O: this.hvor("H2O", top("H2O")) };
        var S3 = { CO2: this.hvor("CO2", top("CO2")), H2: this.hvor("H2", top("H2")) };
        /* Moedestedet, i enheden k fra midten */
        var M1 = { CO: { x: mx - 13 * k, y: my, v: Math.PI }, H2O: { x: mx + 9 * k, y: my, v: -Math.PI / 2 } };
        var M2 = { CO2: { x: mx - 6 * k, y: my, v: 0 }, H2: { x: mx + 21 * k, y: my, v: Math.PI / 2 } };
        var t1 = 0.30, t2 = 0.40, t3 = 0.62, t4 = 0.70;

        function bue(p, q, t) {
            var s = blod(t), y = NK.lerp(p.y, q.y, s) - Math.sin(s * Math.PI) * 14;
            return { x: NK.lerp(p.x, q.x, s), y: y, v: NK.lerp(p.v || 0, q.v || 0, s) };
        }
        if (u > 0.28 && u < 0.72) {
            var gl = Math.sin((u - 0.28) / 0.44 * Math.PI);
            ctx.save();
            ctx.globalAlpha = 0.5 * gl;
            ctx.beginPath();
            ctx.arc(mx, my, 34 * k, 0, Math.PI * 2);
            ctx.fillStyle = "#dbeaf7";
            ctx.fill();
            ctx.restore();
        }
        if (u < t2) {
            var t = NK.klamp(u / t1, 0, 1), c = bue(S0.CO, M1.CO, t), h = bue(S0.H2O, M1.H2O, t);
            molekyle(ctx, "CO", c.x, c.y, c.v, k);
            molekyle(ctx, "H2O", h.x, h.y, h.v, k);
            return;
        }
        if (u > t4) {
            var tt = NK.klamp((u - t4) / (1 - t4), 0, 1), d = bue(M2.CO2, S3.CO2, tt), g = bue(M2.H2, S3.H2, tt);
            molekyle(ctx, "CO2", d.x, d.y, d.v, k);
            molekyle(ctx, "H2", g.x, g.y, g.v, k);
            return;
        }
        /* Atomerne flytter sig */
        var w = blod(NK.klamp((u - t2) / (t3 - t2), 0, 1));
        function plads(slags, i, m) {
            var f = FORM[slags][i], cc = Math.cos(m.v), ss = Math.sin(m.v);
            return { x: m.x + (f[1] * cc - f[2] * ss) * k, y: m.y + (f[1] * ss + f[2] * cc) * k };
        }
        var fra = {
            C: plads("CO", 0, M1.CO), O1: plads("CO", 1, M1.CO),
            O2: plads("H2O", 2, M1.H2O), H1: plads("H2O", 0, M1.H2O), H2: plads("H2O", 1, M1.H2O)
        };
        var til = {
            C: plads("CO2", 2, M2.CO2), O1: plads("CO2", 0, M2.CO2), O2: plads("CO2", 1, M2.CO2),
            H1: plads("H2", 0, M2.H2), H2: plads("H2", 1, M2.H2)
        };
        if (Math.abs(fra.H1.y - til.H1.y) > Math.abs(fra.H1.y - til.H2.y)) { var b = til.H1; til.H1 = til.H2; til.H2 = b; }
        ["H1", "H2", "O1", "O2", "C"].forEach(function (n) {
            var p = fra[n], q = til[n], at = n.charAt(0);
            kugle(ctx, NK.lerp(p.x, q.x, w), NK.lerp(p.y, q.y, w), R[at] * k, at);
        });
    };

    P.tegnPapir = function (ctx) {
        var f = this.lay.F;
        NK.rundtRekt(ctx, f.x, f.y, f.b, f.h, 12);
        ctx.fillStyle = PAPIR;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = KANT;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(f.x + 14, f.y + this.lay.skema + 4);
        ctx.lineTo(f.x + f.b - 14, f.y + this.lay.skema + 4);
        ctx.strokeStyle = "#e6e1d3";
        ctx.stroke();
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

    P.tegn = function () {
        if (!this.lay) return;
        this.synk(false);
        var L = this.L, ctx = L.ctx;
        L.ryd("#14141a");
        this.tegnPapir(ctx);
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
    P.overScene = function () { return null; };
    P.klikScene = function (pt) {
        var s = this.ved(pt);
        if (!s || this.faerdig || this.venter) return;
        this.kortBesked(FORMEL[s] + " er " + D.STOF[s].navn + ". Søjlen viser, hvor mange molekyler der er i beholderen.", 4);
    };

    NK.SimModvirk = SimModvirk;
}());
