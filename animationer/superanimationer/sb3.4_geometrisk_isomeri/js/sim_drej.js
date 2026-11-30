/* =====================================================================
   sim_drej.js - fane 1: dobbeltbindingen

   Kuglemodellen af to C-atomer og deres grupper, set lidt fra siden.
   To slags opgaver:

     drej  eleven tager fat i den hoejre halvdel og drejer den om
           bindingen i midten. En enkeltbinding drejer frit; en
           dobbeltbinding fjedrer tilbage, og stregerne bliver roede.
     to    to molekyler side om side, A og B. Er de det samme stof?
           Knappen Vend B om under B vender hele B, saa tit eleven vil.
           Eleven bytter aldrig rundt paa grupper: det goer man ikke med
           et molekyle, og det skulle ikke ligne noget, der kan lade sig
           goere (brugeren 30. nov. 2026).

   Rummet: x mod hoejre langs bindingen, y nedad, z ind i skaermen.
   En gruppe sidder i vinklen phi rundt om bindingen: 0 er oppe, 180
   nede, 90 inde bag C-atomet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.T;
    var GRAD = Math.PI / 180;

    var C_KUGLE = { farve: "#3b4049", r: 22, tekst: "#ffffff" };
    var ENHED = 60;            /* kuglernes radius i data er i pixels ved s = ENHED */

    function SimDrej() {
        var mig = this;
        this.valg = NK.el("dr-valg");
        this.vendKnap = NK.el("dr-vend");
        this.vendKnap.addEventListener("click", function () { mig.vend(); mig.fokus(); });
        this.startFane(D.DREJ, D.DREJ_GRUPPER);
        this.vaelg(0);
        window.addEventListener("resize", function () { mig.layout(); });
    }

    var P = SimDrej.prototype;
    NK.Fane.paa(P, { navn: "dr", naesteFane: "fane-sp", naesteNavn: "spillet Cis eller trans?" });

    P.chipTekst = function (o, i) { return String(i + 1); };

    /* ----- Opgaven ------------------------------------------------------------------- */
    P.lavOpgave = function (i) {
        var o = this.opgaver[i];
        this.o = o;
        this.theta = (o.drej || 0) * GRAD;   /* hoejre halvdel: elevens drejning */
        this.thetaVis = this.theta;          /* det, der vises (fjedrer ved en dobbeltbinding) */
        this.spaending = 0;
        this.proevet = false;
        this.hold = null;
        this.roert = false;
        this.psi = 0;                        /* B vendt om bindingen */
        this.psiMaal = 0;
        this.vendKnap.classList.remove("ryst");
        this.svar = null;
        this.autoMaal = null;
        this.auto = false;
        this.bygValg();
    };

    /* Svarene paa kortet vaelger kun (Indsend svar sender ind) */
    P.bygValg = function () {
        var mig = this, o = this.o;
        this.valg.innerHTML = "";
        this.knapper = {};
        if (o.id === "d2") {
            this.lavKnap("Ja, CH₃ kan drejes op", "ja", function () { mig.svarD2("ja"); });
            this.lavKnap("Nej, CH₃ fjedrer tilbage", "nej", function () { mig.svarD2("nej"); });
        } else if (o.slags === "to") {
            this.lavKnap("Det samme stof", "samme", function () { mig.svarTo("samme"); });
            this.lavKnap("To forskellige stoffer", "to", function () { mig.svarTo("to"); });
        }
        this.valg.hidden = o.id === "d1";
    };

    /* Det, Indsend svar sender, naar intet svar er valgt: drejningen af butan */
    P.indsendScene = function () {
        var mig = this;
        if (this.o.id !== "d1") return null;
        return { klar: this.roert, mangler: "Træk først i den højre halvdel af butanmolekylet. Tryk så Indsend svar.",
            fn: function () { mig.tjekD1(); } };
    };

    P.tjekD1 = function () {
        if (this.faerdig) return;
        if (Math.abs(vinkelForskel(this.theta)) < 22 * GRAD) {
            this.hold = null;
            this.theta = Math.round(this.theta / (2 * Math.PI)) * 2 * Math.PI;
            this.thetaVis = this.theta;
            this.loest("De to CH₃ i butan står nu på samme side. En enkeltbinding kan drejes frit, så det er stadig det samme stof.");
        } else {
            this.fejlLinje("De to CH₃ står ikke på samme side endnu. Træk videre i den højre halvdel, til CH₃ står øverst.");
        }
    };

    P.svarD2 = function (svar) {
        if (this.faerdig) return;
        if (svar === "nej") { this.faerdigD2(); return; }
        this.markerValg("ja", false);
        this.fejlLinje("Træk hårdt i CH₃ nederst til højre. Kommer CH₃ helt op, eller fjedrer den tilbage?");
    };

    P.promptHTML = function () { return NK.html(this.o.maal); };

    /* ----- Hinttrappen -------------------------------------------------------------- */
    P.hintTrin = function () {
        var o = this.o;
        if (o.id === "d1") return [
            "Tag fat i en af kuglerne på det højre C-atom i butan med musen.",
            "Træk op eller ned. Hele den højre halvdel af butanmolekylet drejer om bindingen i midten.",
            "Bliv ved, til CH₃ til højre står øverst ligesom CH₃ til venstre."
        ];
        if (o.id === "d2") return [
            "Tag fat i CH₃ nederst til højre i but-2-en med musen.",
            "Træk CH₃ op. Mærk, at but-2-en fjedrer tilbage.",
            "Træk hårdt. Dobbeltbindingen kan ikke drejes, for så skulle den ene af de to bindinger brydes."
        ];
        if (o.id === "d3") return [
            "Se på de to Cl i A og i B.",
            "I A sidder begge Cl øverst. I B sidder det ene Cl øverst og det andet nederst.",
            "Dobbeltbindingen kan ikke drejes, så A kan ikke blive til B. A og B er to forskellige stoffer."
        ];
        var vend = "Tryk på knappen Vend B om. B er stadig det samme molekyle, set fra den anden side.";
        if (o.svar === "to") return [
            vend,
            "Se på de to CH₃. Sidder de på samme side af dobbeltbindingen i både A og B?",
            "I A sidder de to CH₃ på samme side, i B på hver sin side. A og B er to forskellige stoffer."
        ];
        return [
            vend,
            "På det højre C-atom sidder " + o.a.h.map(D.tekst).join(" og ") + " i både A og B. Se så på " + o.a.v.map(D.tekst).join(" og ") + " til venstre.",
            "Når B er vendt om, sidder alle grupper som i A. A og B er det samme stof."
        ];
    };

    P.visSvar = function () {
        var o = this.o;
        if (o.id === "d1") { this.autoMaal = 0; this.auto = true; return; }
        if (o.id === "d2") { this.proevet = true; this.ryk = 1; this.faerdigD2(); return; }
        /* Vis svaret paa butan drejer molekylet og loeser opgaven, naar det er der */
        this.svarTo(o.svar);
    };

    /* ----- Molekylet som kugler i rummet ------------------------------------------------- */
    function retning(side, alfa, phi) {
        return [side * Math.cos(alfa), -Math.sin(alfa) * Math.cos(phi), Math.sin(alfa) * Math.sin(phi)];
    }

    /* cfg: { binding, v, h, theta, psi } -> atomer og bindinger */
    function byg(cfg) {
        var d = cfg.binding === 2 ? 0.67 : 0.77;
        var alfa = (cfg.binding === 2 ? 60 : 70.5) * GRAD;
        var phis = cfg.binding === 2 ? [0, 180] : [0, 120, 240];
        var atomer = [
            { p: [-d, 0, 0], id: "C", side: "c", k: 0 },
            { p: [d, 0, 0], id: "C", side: "c", k: 1 }
        ];
        var bindinger = [];
        function laengde(id) { return id === "H" ? 0.86 : 1.02; }
        cfg.v.forEach(function (id, k) {
            var r = retning(-1, alfa, phis[k] * GRAD);
            var L = laengde(id);
            var p = [-d + r[0] * L, r[1] * L, r[2] * L];
            atomer.push({ p: p, id: id, side: "v", k: k });
            bindinger.push({ a: 0, b: atomer.length - 1, orden: 1 });
        });
        cfg.h.forEach(function (id, k) {
            var r = retning(1, alfa, phis[k] * GRAD + cfg.theta);
            var L = laengde(id);
            atomer.push({ p: [d + r[0] * L, r[1] * L, r[2] * L], id: id, side: "h", k: k });
            bindinger.push({ a: 1, b: atomer.length - 1, orden: 1 });
        });
        bindinger.push({ a: 0, b: 1, orden: cfg.binding });
        if (cfg.psi) atomer.forEach(function (a) { a.p = T.drejX(a.p, cfg.psi); });
        return { atomer: atomer, bindinger: bindinger, d: d };
    }

    /* Til selvtesten: molekylet som kugler i rummet */
    P.molekyle = function (cfg) { return byg(cfg); };

    P.cfg = function (ekstra) {
        var o = this.o;
        var c = { binding: o.binding, v: o.v, h: o.h, theta: this.thetaVis, psi: 0 };
        if (ekstra) for (var k in ekstra) c[k] = ekstra[k];
        return c;
    };

    /* ----- Layout --------------------------------------------------------------------- */
    P.layout = function () {
        var L = this.L;
        /* Pladsen til knapperne er sat af i hele opgaven, saa molekylerne ikke
           flytter sig, naar knapperne kommer frem */
        var valgH = 0;   /* knapperne staar paa kortet */
        var top = this.kortZone(), bund = L.h - valgH - 12;
        var h = Math.max(160, bund - top);
        this.lay = { cx: L.b / 2, cy: top + h * 0.5, h: h, top: top, bund: bund };
        var s = Math.min(L.b * 0.17, h * 0.27);
        if (this.o && this.o.slags !== "drej") s = Math.min(L.b * 0.105, h * 0.22);
        this.lay.s = s;
        this.valg.style.bottom = "14px";
        this.saetAnker("model", L.b * 0.06, top, L.b * 0.88, h);
    };

    P.kamera = function (cx, cy, s, yaw) {
        return { cx: cx, cy: cy, s: s, f: 7, yaw: yaw === undefined ? -24 * GRAD : yaw, pitch: 13 * GRAD };
    };

    /* Kameraet for molekylet i en drej-opgave */
    P.kamNu = function () { return this.kamera(this.lay.cx, this.lay.cy, this.lay.s); };

    /* ----- Musen -------------------------------------------------------------------- */
    /* De projicerede kugler for molekylet, eleven kan roere (forrest foerst) */
    P.kugler = function () {
        var m = byg(this.cfg());
        var kam = this.kamNu();
        var ud = m.atomer.map(function (a) {
            var pr = T.projekter(a.p, kam);
            var kug = a.id === "C" ? C_KUGLE : D.G[a.id].kugle;
            return { a: a, x: pr.x, y: pr.y, r: kug.r * pr.k * kam.s / ENHED, z: pr.z };
        });
        ud.sort(function (p, q) { return p.z - q.z; });
        return ud;
    };

    P.ramt = function (pt) {
        if (!pt || this.o.slags === "to") return null;
        var k = this.kugler();
        for (var i = 0; i < k.length; i++) {
            if (Math.hypot(pt.x - k[i].x, pt.y - k[i].y) <= k[i].r + 6) return k[i];
        }
        return null;
    };

    /* Kan kuglen flyttes i det skridt, eleven er ved? */
    P.kanTages = function (a) {
        if (this.faerdig || this.auto) return false;
        if (this.o.slags === "drej") return a.side === "h" || (a.side === "c" && a.k === 1);
        return false;
    };

    P.overScene = function (pt) {
        var k = this.ramt(pt);
        this.over = k ? k.a : null;
        return k && this.kanTages(k.a) ? "greb" : null;
    };

    P.nedScene = function (pt) {
        var k = this.ramt(pt);
        if (!k || !this.kanTages(k.a)) return false;
        this.hold = { type: "drej", y: pt.y, phi: k.a.side === "h" ? k.a.k : 0, start: pt };
        this.roert = true;
        return true;
    };

    P.flytScene = function (pt) {
        var g = this.hold;
        if (!g || this.faerdig) return;
        if (g.type === "drej") {
            var dy = pt.y - g.y;
            g.y = pt.y;
            /* Den kugle, der holdes, foelger musen: dy = sin(phi) dphi */
            var phis = this.o.binding === 2 ? [0, 180] : [0, 120, 240];
            var phi = phis[g.phi] * GRAD + this.theta;
            var s = Math.sin(phi);
            var fortegn = s >= -0.05 ? 1 : -1;
            this.theta += fortegn * dy * 1.15 * GRAD;
            this.nulstilHjaelp();
            if (this.o.binding === 2 && Math.abs(this.theta) > 55 * GRAD && !this.proevet) {
                this.proevet = true;
                this.besked('<span class="b-maerke">Fast</span> Dobbeltbindingen i but-2-en kan ikke drejes. Slip musen.', "gul");
            }
        }
    };

    P.opScene = function (pt) {
        var g = this.hold;
        this.hold = null;
        if (!g) return;
        var flyttet = Math.hypot(pt.x - g.start.x, pt.y - g.start.y);
        if (this.o.binding === 2) {
            if (this.proevet) this.besked('<span class="b-maerke">Fast</span> CH₃ fjedrede tilbage. Svar på kortet, og tryk Indsend svar.', "gul");
            else if (flyttet >= 6) this.kortBesked("Træk længere. Kan du få CH₃ helt op?", 4);
        } else this.visIndsend();
    };

    P.klikScene = function (pt) {
        /* Et klik paa B vender B, ligesom knappen under B */
        if (this.o.slags === "to") { if (pt && pt.x > this.L.b / 2 && pt.y > this.lay.top) this.vend(); return; }
        var k = this.ramt(pt);
        if (!k || this.faerdig) return;
        if (this.o.slags === "drej" && k.a.side === "v") this.kortBesked("Den venstre halvdel står fast. Tag fat i den højre.", 4);
    };

    /* ----- Knappen Vend B om, under B ----------------------------------------------- */
    P.placerVend = function () {
        var k = this.vendKnap, vis = this.o.slags === "to" && !this.faerdig;
        if (k.hidden === vis) k.hidden = !vis;
        if (!vis) return;
        k.style.left = Math.round(this.L.b * 0.72) + "px";
        k.style.top = Math.round(this.lay.bund - 34) + "px";
    };

    P.rystVend = function () {
        var k = this.vendKnap;
        k.classList.remove("ryst");
        void k.offsetWidth;
        k.classList.add("ryst");
        setTimeout(function () { k.classList.remove("ryst"); }, 520);
    };

    P.vend = function () {
        if (this.faerdig || this.o.slags !== "to") return;
        this.psiMaal += Math.PI;
        this.nulstilHjaelp();
    };

    /* Ses B fra den anden side? */
    P.erVendt = function () { return Math.round(this.psiMaal / Math.PI) % 2 === 1; };

    /* ----- Svaret -------------------------------------------------------------------- */
    P.svarTo = function (svar) {
        if (this.faerdig) return;
        var o = this.o;
        this.svar = svar;
        if (svar === o.svar) {
            this.markerValg(svar, true);
            /* Det samme stof: B vendes, saa det ses, at B ligner A */
            if (svar === "samme" && !this.erVendt()) this.psiMaal += Math.PI;
            this.loest({
                d3: "A er cis-1,2-dichlorethen og koger ved 60 °C. B er trans-1,2-dichlorethen og koger ved 48 °C. " +
                    "Dobbeltbindingen kan ikke drejes, så A kan ikke blive til B.",
                d4: "Når B er vendt om, sidder alle grupper som i A. De to H på det højre C-atom er ens, så propen findes kun i én form.",
                d5: "A er cis-but-2-en og koger ved 4 °C. B er trans-but-2-en og koger ved 1 °C. " +
                    "Dobbeltbindingen kan ikke drejes, så A kan ikke blive til B.",
                d6: "Når B er vendt om, sidder alle grupper som i A. De to CH₃ på det højre C-atom er ens, så 2-methylbut-2-en findes kun i én form."
            }[o.id]);
        } else {
            this.markerValg(svar, false);
            if (o.svar === "to") {
                this.fejlLinje("Se på de to " + (o.id === "d3" ? "Cl" : "CH₃") + ". I A sidder de på samme side, i B på hver sin side. Kan A drejes over i B?");
            } else if (this.erVendt()) {
                this.fejlLinje("Sammenlign A og B igen. De grønne ringe i B viser de grupper, der sidder som i A.");
            } else {
                this.fejlLinje("Tryk på knappen Vend B om. Sidder grupperne så som i A?");
                this.rystVend();
            }
        }
    };

    P.markerValg = function (svar, rigtig) {
        var k = this.knapper[svar];
        if (!k) return;
        for (var n in this.knapper) this.knapper[n].classList.remove("forkert");
        k.classList.add(rigtig ? "rigtig" : "forkert");
    };

    P.faerdigD2 = function () {
        if (this.faerdig) return;
        this.markerValg("nej", true);
        this.loest("Dobbeltbindingen i but-2-en kan ikke drejes, for så skulle den ene af de to bindinger brydes. De to CH₃ bliver på hver sin side.");
    };

    P.efterOpgave = function () {
        this.auto = false;
        this.visKnap();
    };

    /* ----- Tiden ---------------------------------------------------------------------- */
    P.opdaterScene = function (dt) {
        var o = this.o;
        if (o.slags === "drej") {
            if (this.autoMaal !== null) {
                /* Vis svaret: drej den korteste vej hen til CH₃ oppe (theta = 0) */
                var maal = this.theta - vinkelForskel(this.theta);
                this.theta = NK.mod(this.theta, maal, 3, dt);
            }
            if (o.binding === 2) {
                var maks = 20 * GRAD;
                if (!this.hold) this.theta = NK.mod(this.theta, 0, 7, dt);
                this.thetaVis = maks * Math.tanh(this.theta / maks);
                this.spaending = Math.min(1, Math.abs(this.theta) / (50 * GRAD));
                if (this.ryk) { this.ryk = Math.max(0, this.ryk - dt * 1.5); this.thetaVis += Math.sin(this.tid * 40) * 6 * GRAD * this.ryk; }
            } else {
                this.thetaVis = this.theta;
                /* Loest: CH₃ til hoejre (phi 0 + drejning) staar oppe */
                var v = vinkelForskel(this.theta);
                /* Butan loeses med Indsend svar (tjekD1); kun Vis svaret loeser den selv */
                if (!this.faerdig && this.autoMaal !== null && Math.abs(v) < 2 * GRAD) {
                    this.autoMaal = null;
                    this.tjekD1();
                }
            }
        }
        this.placerVend();
        this.psi = NK.mod(this.psi, this.psiMaal, 5, dt);
        if (Math.abs(this.psi - this.psiMaal) < 0.002) this.psi = this.psiMaal;
    };

    function vinkelForskel(v) {
        v = ((v + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        return v;
    }

    /* ----- Tegningen ------------------------------------------------------------------ */
    P.tegn = function () {
        var L = this.L, ctx = L.ctx, o = this.o;
        L.ryd("#14141a");
        if (o.slags === "to") { this.tegnTo(ctx); return; }

        var kam = this.kamNu();
        var m = byg(this.cfg());
        this.tegnMolekyle(ctx, m, kam, { spaending: this.spaending, over: this.over });
        if (!this.faerdig && !this.roert && !this.hold) this.tegnPil(ctx, m, kam);

        /* Bindingens navn under molekylet */
        NK.tekst(ctx, o.binding === 2 ? "dobbeltbinding" : "enkeltbinding", this.lay.cx, this.lay.bund - 6,
            { font: "600 14px 'Segoe UI', sans-serif", farve: "#7e8590", justering: "center" });
    };

    /* En stiplet pil, der viser, hvad der kan traekkes, til eleven har roert noget */
    P.tegnPil = function (ctx, m, kam) {
        var o = this.o, fra = null, til = null, ud = 1;
        function skaerm(p) { return T.projekter(p, kam); }
        if (o.slags === "drej") {
            var k = o.h.indexOf("CH3");
            var a = m.atomer.filter(function (x) { return x.side === "h" && x.k === k; })[0];
            /* Maalet: der, hvor CH3 til hoejre staar, naar den er drejet op */
            var phis = o.binding === 2 ? [0, 180] : [0, 120, 240];
            var maal = byg({ binding: o.binding, v: o.v, h: o.h, theta: -phis[k] * GRAD, psi: 0 });
            var b = maal.atomer.filter(function (x) { return x.side === "h" && x.k === k; })[0];
            fra = skaerm(a.p); til = skaerm(b.p);
        }
        if (!fra) return;
        var puls = 0.55 + 0.45 * Math.sin(this.tid * 3.2);
        var mx = (fra.x + til.x) / 2 + ud * Math.abs(til.y - fra.y) * 0.45, my = (fra.y + til.y) / 2;
        var r = 26 * kam.s / ENHED;
        ctx.save();
        ctx.globalAlpha = puls;
        ctx.strokeStyle = T.GUL;
        ctx.fillStyle = T.GUL;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        /* Start og slut lidt uden for kuglerne */
        var sx = fra.x + ud * r * 0.9, sy = fra.y + (til.y > fra.y ? r * 0.4 : -r * 0.4);
        var ex = til.x + ud * r * 0.9, ey = til.y + (til.y > fra.y ? -r * 0.4 : r * 0.4);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx + ud * r, my, ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);
        var v = Math.atan2(ey - my, ex - (mx + ud * r));
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - 14 * Math.cos(v - 0.45), ey - 14 * Math.sin(v - 0.45));
        ctx.lineTo(ex - 14 * Math.cos(v + 0.45), ey - 14 * Math.sin(v + 0.45));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };

    /* opt: sammenlign (molekyle at sammenligne med: groen ring, hvor gruppen
       passer, gul, hvor den ikke goer), spaending (0-1), fast (molekylet
       foelger ikke elevens drejning, og intet kan tages i det)

       Pindene starter og slutter ved kuglernes overflade (i rummet), og hver
       pind tegnes lige efter den bageste af sine to kugler. Bogstaverne
       tegnes til sidst, medmindre en kugle laengere fremme daekker dem. */
    P.tegnMolekyle = function (ctx, m, kam, opt) {
        opt = opt || {};
        var pr = m.atomer.map(function (a) {
            var p = T.projekter(a.p, kam);
            var kug = a.id === "C" ? C_KUGLE : D.G[a.id].kugle;
            return { a: a, x: p.x, y: p.y, k: p.k, z: p.z, r: kug.r * p.k * kam.s / ENHED, rm: kug.r / ENHED, kug: kug };
        });
        var ting = [];
        m.bindinger.forEach(function (b) {
            var za = pr[b.a].z, zb = pr[b.b].z;
            ting.push({ slags: "b", b: b, z: Math.max(za, zb) - 0.001 });
        });
        pr.forEach(function (p, i) { ting.push({ slags: "a", i: i, z: p.z }); });
        ting.sort(function (p, q) { return q.z - p.z; });

        /* En pind i rummet fra kugle A til kugle B, afkortet ved overfladerne */
        function pind3(pa, pb, ra, rb, oa, ob, bred, farve) {
            var d = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
            var L = Math.hypot(d[0], d[1], d[2]) || 1;
            var u = [d[0] / L, d[1] / L, d[2] / L];
            var s = [pa[0] + u[0] * ra * 0.8 + oa[0], pa[1] + u[1] * ra * 0.8 + oa[1], pa[2] + u[2] * ra * 0.8 + oa[2]];
            var e = [pb[0] - u[0] * rb * 0.8 + ob[0], pb[1] - u[1] * rb * 0.8 + ob[1], pb[2] - u[2] * rb * 0.8 + ob[2]];
            var ps = T.projekter(s, kam), pe = T.projekter(e, kam);
            T.pind(ctx, ps.x, ps.y, pe.x, pe.y, bred, farve);
        }

        var mig = this;
        ting.forEach(function (t) {
            if (t.slags === "b") {
                var A = pr[t.b.a], B = pr[t.b.b];
                var bred = 9 * (A.k + B.k) / 2 * kam.s / ENHED;
                if (opt.omrids) {
                    ctx.save();
                    ctx.setLineDash([5, 5]);
                    ctx.strokeStyle = "rgba(220,226,235,0.35)";
                    ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
                    ctx.restore();
                    return;
                }
                var pa = m.atomer[t.b.a].p, pb = m.atomer[t.b.b].p;
                if (t.b.orden === 2) {
                    /* To pinde i molekylets plan. Til hoejre foelger de drejningen */
                    var o1 = [0, -0.13, 0], o2 = T.drejX([0, -0.13, 0], opt.fast ? 0 : mig.thetaVis);
                    if (mig.psi && !opt.fast) { o1 = T.drejX(o1, mig.psi); o2 = T.drejX(o2, mig.psi); }
                    var farve = opt.spaending ? lerpFarve("#9aa3ad", "#e05446", opt.spaending) : "#9aa3ad";
                    [1, -1].forEach(function (sgn) {
                        pind3(pa, pb, A.rm * 0.7, B.rm * 0.7, [o1[0] * sgn, o1[1] * sgn, o1[2] * sgn],
                            [o2[0] * sgn, o2[1] * sgn, o2[2] * sgn], bred * 0.72, farve);
                    });
                } else {
                    pind3(pa, pb, A.rm, B.rm, [0, 0, 0], [0, 0, 0], bred, "#9aa3ad");
                }
                return;
            }
            var p = pr[t.i], a = p.a;
            if (opt.omrids) {
                if (a.id !== "C") T.kugle(ctx, p.x, p.y, p.r, p.kug.farve, "", { omrids: true });
                return;
            }
            var ring = null;
            if (opt.sammenlign && a.id !== "C") {
                var match = null;
                opt.sammenlign.atomer.forEach(function (s) {
                    if (s.id === "C") return;
                    var dd = Math.hypot(s.p[0] - a.p[0], s.p[1] - a.p[1], s.p[2] - a.p[2]);
                    if (dd < 0.3) match = s;
                });
                if (match) ring = match.id === a.id ? T.GROEN : T.GUL;
            } else if (!opt.fast && opt.over === a && mig.kanTages(a)) {
                ring = "rgba(242,197,61,0.8)";
            }
            T.kugle(ctx, p.x, p.y, p.r, p.kug.farve, "", { ring: ring });
        });

        /* Bogstaverne: kun dem, ingen kugle laengere fremme daekker */
        if (!opt.omrids) {
            pr.forEach(function (p) {
                var daekket = pr.some(function (q) {
                    return q !== p && q.z < p.z - 0.05 && Math.hypot(q.x - p.x, q.y - p.y) < q.r * 0.85;
                });
                if (daekket) return;
                T.kugleTekst(ctx, p.x, p.y, p.r, p.a.id === "C" ? "C" : D.tekst(p.a.id), p.kug.tekst);
            });
        }
    };

    function lerpFarve(a, b, t) {
        var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
        var r = Math.round(NK.lerp((x >> 16) & 255, (y >> 16) & 255, t));
        var g = Math.round(NK.lerp((x >> 8) & 255, (y >> 8) & 255, t));
        var bl = Math.round(NK.lerp(x & 255, y & 255, t));
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
    }

    /* To molekyler side om side, der vipper lidt, saa de ses i rummet. Ringene i B
       (groen: sidder som i A, gul: goer ikke) kommer foerst, naar eleven har
       svaret, og er aldrig roede: de siger ikke, om svaret er rigtigt */
    P.tegnTo = function (ctx) {
        var o = this.o, lay = this.lay, L = this.L;
        var yaw = -24 * GRAD + Math.sin(this.tid * 0.8) * 18 * GRAD;
        var cy = lay.cy - lay.h * 0.04;
        function m(x, psi) { return byg({ binding: 2, v: x.v, h: x.h, theta: 0, psi: psi }); }
        var A = m(o.a, 0), ro = Math.abs(this.psi - this.psiMaal) < 0.01;
        this.tegnMolekyle(ctx, A, this.kamera(L.b * 0.28, cy, lay.s, yaw), { fast: true });
        this.tegnMolekyle(ctx, m(o.b, this.psi), this.kamera(L.b * 0.72, cy, lay.s, yaw),
            { sammenlign: this.svar !== null && ro ? A : null });
        for (var i = 0; i < 2; i++) {
            var x = L.b * (i ? 0.72 : 0.28);
            NK.tekst(ctx, "AB"[i], x, lay.top + 28, { font: "800 26px 'Segoe UI', sans-serif", farve: "#f2c53d", justering: "center" });
            if (this.faerdig) NK.tekst(ctx, o.navne[i], x, lay.bund - 10, { font: "700 17px 'Segoe UI', sans-serif", farve: "#cfd6de", justering: "center" });
        }
        /* Skillelinje */
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.beginPath();
        ctx.moveTo(L.b / 2, lay.top + 10);
        ctx.lineTo(L.b / 2, lay.bund - 10);
        ctx.stroke();
        ctx.restore();
    };

    P.fokusFelt = function () { /* ingen felter paa denne fane */ };

    NK.SimDrej = SimDrej;
}());
