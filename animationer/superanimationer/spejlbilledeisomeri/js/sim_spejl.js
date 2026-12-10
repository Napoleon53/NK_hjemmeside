/* =====================================================================
   sim_spejl.js - fane 1: spejlbilledet

   Til venstre molekylet, til hoejre dets spejlbillede, og et spejl
   imellem. Eleven drejer molekylet med musen, eller trykker Drej for mig
   (knappen under molekylet), saa det drejer sig hen i en stilling, hvor
   kuglerne ligger oven i spejlbilledets. Groenne og roede ringe viser,
   hvilke grupper der passer. Svaret er Ja eller Nej paa kortet.

   Har molekylet to ens grupper, kan alle fire komme til at passe. Har
   det fire forskellige, passer hoejst to. Efter et svar (ogsaa et forkert)
   drejer molekylet selv hen i den bedste stilling, saa grunden kan ses.
   Her byttes aldrig rundt paa grupperne (brugeren 30. nov. 2026).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.T;
    var R = NK.Rum;
    var Q = R.Q;
    var NAER = 70 * Math.PI / 180;

    /* Startstillingen: den foerste gruppe peger op og den anden til hoejre,
       vippet lidt, saa de to bageste ikke daekker hinanden. Spejlbilledets
       tre nederste grupper ligger saa 60 grader forskudt, og molekylet skal
       drejes et godt stykke, foer det kan passe */
    var OP = [0, -1, 0];
    var HOEJRE = [0.943, 1 / 3, 0];
    var Q0 = Q.gange(Q.akse([1, 0, 0], 0.38), R.ramme(R.BASIS[0], R.BASIS[1], OP, HOEJRE));

    function SimSpejl() {
        var mig = this;
        this.valg = NK.el("sb-valg");
        this.startFane(D.SPEJL, D.SPEJL_GRUPPER);
        this.vaelg(0);
        NK.el("sb-drej").addEventListener("click", function () { mig.drejForMig(); mig.fokus(); });
        window.addEventListener("resize", function () { mig.layout(); });
    }

    var P = SimSpejl.prototype;
    NK.Fane.paa(P, { navn: "sb", naesteFane: "fane-fi", naesteNavn: "Find C-atomet" });

    P.chipTekst = function (o, i) { return String(i + 1); };

    /* ----- Opgaven ------------------------------------------------------------------- */
    P.lavOpgave = function (i) {
        var o = this.opgaver[i];
        this.o = o;
        this.m = D.MOL[o.mol];
        this.grupper = this.m.g;
        this.q = Q0.slice();
        this.maalQ = null;
        this.match = null;
        this.auto = false;
        this.langsom = false;
        this.stille = false;      /* sand: drejningen viser grunden og skriver ingen besked */
        this.set = {};            /* de stillinger, Drej for mig har vist */
        this.hold = null;
        this.roert = false;
        this.spejlRet = R.BASIS.map(function (b) { return R.spejl(Q.drej(Q0, b)); });
        this.bygValg();
        this.visDrej();
    };

    P.bygValg = function () {
        var mig = this;
        this.valg.innerHTML = "";
        this.knapper = {};
        this.lavKnap("Ja", "ja", function () { mig.svar(true); }, "svar", "", "stort-svar");
        this.lavKnap("Nej", "nej", function () { mig.svar(false); }, "svar", "", "stort-svar");
    };

    P.promptHTML = function () {
        return NK.html("Kan molekylet drejes, så det bliver magen til spejlbilledet?");
    };

    /* Knappen under molekylet */
    P.visDrej = function () {
        var k = NK.el("sb-drej"), n = this.match ? this.antalMatch() : 0;
        k.hidden = this.faerdig || n === 4;
        k.textContent = Object.keys(this.set).length ? "Prøv en anden drejning ↻" : "Drej for mig ↻";
    };

    /* ----- Hinttrappen og Vis svaret ------------------------------------------------- */
    P.hintTrin = function () {
        var o = this.o, g = this.m.g;
        var ens = g.filter(function (x, i) { return g.indexOf(x) !== i; })[0];
        return [
            "Tryk på den gule knap under molekylet. Grønne ringe viser de grupper, der passer.",
            "Se på de fire grupper. Er to af dem ens?",
            o.kan ? "Molekylet har to " + D.tekst(ens) + ", og man kan ikke se forskel på dem." :
                "Alle fire grupper er forskellige. Når to af dem passer, sidder de to andre byttet om."
        ];
    };

    P.visSvar = function () {
        this.knapper[this.o.kan ? "ja" : "nej"].classList.add("svar-vist");
        this.auto = true;
        this.match = null;
        this.maalQ = this.bedsteJustering(true).q;
        this.visIndsend();
        this.visDrej();
    };

    /* ----- Justeringen: drejninger, hvor kuglerne ligger oven i spejlbilledets ---------------- */
    P.justeringer = function () {
        return R.justeringer(R.BASIS, this.spejlRet);
    };

    P.flest = function () { return this.o.kan ? 4 : 2; };

    /* Den naermeste justering (kunFlest: kun dem, hvor flest mulige grupper passer) */
    P.bedsteJustering = function (kunFlest, filter) {
        var mig = this, bedst = null, flest = this.flest();
        this.justeringer().forEach(function (j) {
            if (kunFlest && mig.antalMatch(j.perm) !== flest) return;
            if (filter && !filter(j)) return;
            var v = Q.vinkel(mig.q, j.q);
            if (!bedst || v < bedst.v) bedst = { q: j.q, perm: j.perm, v: v };
        });
        return bedst;
    };

    P.antalMatch = function (perm) {
        perm = perm || (this.match && this.match.perm);
        if (!perm) return 0;
        var g = this.grupper;
        return [0, 1, 2, 3].filter(function (i) { return g[i] === g[perm[i]]; }).length;
    };

    /* Drej for mig: den naermeste gode stilling, der ikke er vist endnu */
    P.drejForMig = function () {
        if (this.faerdig || this.auto) return;
        var mig = this;
        function ny(j) { return !mig.set[j.perm.join("")]; }
        var j = this.bedsteJustering(true, ny);
        if (!j) {
            this.set = {};
            if (this.match) this.set[this.match.perm.join("")] = true;
            j = this.bedsteJustering(true, ny);
        }
        if (!j) return;
        this.roert = true;
        this.match = null;
        this.stille = false;
        this.langsom = true;
        this.maalQ = j.q;
        this.naesteLinje("", "");
    };

    /* Viser grunden: molekylet glider hen, hvor flest grupper passer */
    P.visGrund = function () {
        this.roert = true;
        this.hold = null;
        if (this.match && this.antalMatch() === this.flest()) return;
        this.match = null;
        this.stille = true;
        this.langsom = true;
        this.maalQ = this.bedsteJustering(true).q;
    };

    /* Kuglerne ligger oven i spejlbilledets: hvad passer? */
    P.vurder = function (j) {
        var stille = this.stille, g = this.grupper;
        this.match = { perm: j.perm };
        this.set[j.perm.join("")] = true;
        this.stille = false;
        if (this.brugtSvar && !this.faerdig) { this.loest(this.slutTekst()); return; }
        this.visDrej();
        if (this.faerdig || stille) return;
        var galt = [0, 1, 2, 3].filter(function (i) { return g[i] !== g[j.perm[i]]; });
        if (galt.length === 2) {
            this.besked('<span class="b-maerke">2 af 4</span> ' + NK.html(D.tekst(g[galt[0]]) + " og " + D.tekst(g[galt[1]]) + " sidder byttet om."), "gul");
        } else {
            this.besked("", "");
        }
        this.visKort();
    };

    P.slutTekst = function () {
        return {
            s1: "Bromchlormethan har to H. Molekylet og spejlbilledet er ens, så stoffet findes kun i én form.",
            s2: "Alle fire grupper er forskellige, og højst to kan passe ad gangen. Molekylet og spejlbilledet er to forskellige stoffer, som kaldes spejlbilledisomerer.",
            s4: "Propan-2-ol har to CH₃. Molekylet og spejlbilledet er ens, så stoffet findes kun i én form.",
            s5: "Butan-2-ol har fire forskellige grupper: OH, CH₂CH₃, CH₃ og H. Stoffet findes som to spejlbilledisomerer."
        }[this.o.id];
    };

    P.svar = function (ja) {
        if (this.faerdig) return;
        var k = this.knapper[ja ? "ja" : "nej"];
        this.maalQ = null;
        if (ja === this.o.kan) {
            k.classList.add("rigtig");
            this.loest(this.slutTekst());
        } else {
            k.classList.add("forkert");
            this.fejlLinje(ja ? "Alle fire grupper er forskellige. Når to passer, sidder de to andre byttet om." :
                "Molekylet har to ens grupper. Se, hvad der sker, når det drejes.");
        }
        this.visGrund();
        this.visDrej();
    };

    /* ----- Layout: overskrifterne, kuglerne, linjen med antallet og knappen ------------- */
    P.layout = function () {
        var L = this.L;
        var top = this.kortZone(), bund = L.h - 12;
        var h = Math.max(200, bund - top);
        var fri = h - 40 - 84;
        var s = Math.min(L.b * 0.115, fri / 3.2);
        this.lay = { top: top, bund: bund, h: h, s: s, cy: top + 40 + fri * 0.56, vx: L.b * 0.26, hx: L.b * 0.74, mx: L.b / 2, talY: bund - 60 };
        this.saetAnker("molekyle", 0, top, L.b * 0.48, h);
        this.saetAnker("spejl", L.b * 0.52, top, L.b * 0.48, h);
        var k = NK.el("sb-drej");
        k.style.left = Math.round(this.lay.vx) + "px";
        k.style.top = Math.round(bund - 46) + "px";
    };

    P.kamV = function () { return { cx: this.lay.vx, cy: this.lay.cy, s: this.lay.s, f: 8 }; };
    P.kamH = function () { return { cx: this.lay.hx, cy: this.lay.cy, s: this.lay.s, f: 8 }; };
    P.venstre = function () { return { g: this.grupper, q: this.q }; };
    P.hoejre = function () { return { g: this.grupper, retninger: this.spejlRet }; };

    /* ----- Musen -------------------------------------------------------------------- */
    P.overScene = function (pt) {
        if (!pt) return null;
        if (pt.x < this.lay.mx - 10 && !this.faerdig) return "greb";
        if (Math.abs(pt.x - this.lay.mx) < 14) return "peg";
        return null;
    };

    P.nedScene = function (pt) {
        if (this.faerdig || this.auto || pt.x > this.lay.mx - 10) return false;
        this.hold = { start: pt, sidst: pt, flyttet: 0 };
        return true;
    };

    P.flytScene = function (pt) {
        var h = this.hold;
        if (!h || this.faerdig) return;
        var dx = pt.x - h.sidst.x, dy = pt.y - h.sidst.y;
        h.sidst = pt;
        h.flyttet = Math.max(h.flyttet, Math.hypot(pt.x - h.start.x, pt.y - h.start.y));
        if (h.flyttet < 4) return;
        this.roert = true;
        this.maalQ = null;
        this.stille = false;
        var kk = 0.011;
        var dq = Q.gange(Q.akse([0, 1, 0], -dx * kk), Q.akse([1, 0, 0], dy * kk));
        this.q = Q.norm(Q.gange(dq, this.q));
        if (this.match) { this.match = null; this.naesteLinje("", ""); this.visDrej(); }
        this.nulstilHjaelp();
    };

    /* Slippes molekylet, klikker det paa plads. Den stilling, hvor flest grupper
       passer, vaelges foerst */
    P.opScene = function (pt) {
        var h = this.hold;
        this.hold = null;
        if (!h || this.faerdig) return;
        if (h.flyttet < 4) { this.klikPaa(pt); return; }
        var j = this.bedsteJustering(true);
        if (!j || j.v > NAER) j = this.bedsteJustering(false);
        if (j && j.v < NAER) { this.langsom = false; this.maalQ = j.q; }
    };

    P.klikPaa = function () {
        this.kortBesked("Træk i molekylet for at dreje det, eller tryk på den gule knap under det.", 4);
    };

    P.klikScene = function (pt) {
        if (Math.abs(pt.x - this.lay.mx) < 14 && pt.y > this.lay.top && pt.y < this.lay.bund) this.kortBesked(D.CARVON, 7);
    };

    /* ----- Tiden og tegningen ---------------------------------------------------------- */
    P.opdaterScene = function (dt) {
        if (!this.maalQ) return;
        this.q = Q.mod(this.q, this.maalQ, this.auto || this.langsom ? 3.5 : 9, dt);
        if (Q.vinkel(this.q, this.maalQ) < 0.004) {
            this.q = this.maalQ;
            this.maalQ = null;
            this.auto = false;
            var j = this.bedsteJustering(false);
            if (j && j.v < 0.01) this.vurder(j);
            this.visKnap();
            this.visIndsend();
        }
    };

    P.efterOpgave = function () { this.auto = false; this.visKnap(); this.visDrej(); };

    /* To buede pile om molekylet viser, at det kan drejes */
    function drejePil(ctx, cx, cy, r, fra, til) {
        ctx.save();
        ctx.strokeStyle = ctx.fillStyle = "rgba(242,197,61,0.8)";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy, r, fra, til);
        ctx.stroke();
        ctx.translate(cx + r * Math.cos(til), cy + r * Math.sin(til));
        ctx.rotate(til + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-4, -9);
        ctx.lineTo(-4, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    P.tegn = function () {
        var L = this.L, ctx = L.ctx, lay = this.lay, g = this.grupper;
        L.ryd("#14141a");
        /* Spejlet */
        ctx.save();
        var gr = ctx.createLinearGradient(lay.mx - 8, 0, lay.mx + 8, 0);
        gr.addColorStop(0, "rgba(160, 200, 230, 0.05)");
        gr.addColorStop(0.5, "rgba(190, 225, 250, 0.35)");
        gr.addColorStop(1, "rgba(160, 200, 230, 0.05)");
        ctx.fillStyle = gr;
        ctx.fillRect(lay.mx - 8, lay.top + 20, 16, lay.h - 40);
        ctx.restore();
        NK.tekst(ctx, "spejl", lay.mx, lay.bund - 4, { font: "600 13px 'Segoe UI', sans-serif", farve: "#7e8590", justering: "center" });
        NK.tekst(ctx, this.o.navn, lay.vx, lay.top + 24, { font: "700 19px 'Segoe UI', sans-serif", farve: "#cfd6de", justering: "center" });
        NK.tekst(ctx, "Spejlbilledet", lay.hx, lay.top + 24, { font: "700 19px 'Segoe UI', sans-serif", farve: "#cfd6de", justering: "center" });

        var ringV = {}, ringH = {};
        if (this.match) {
            var perm = this.match.perm;
            [0, 1, 2, 3].forEach(function (i) {
                var f = g[i] === g[perm[i]] ? T.GROEN : T.ROED;
                ringV[i] = f;
                ringH[perm[i]] = f;
            });
        }
        if (!this.roert && !this.faerdig) {
            drejePil(ctx, lay.vx, lay.cy, lay.s * 2.1, Math.PI * 0.86, Math.PI * 1.14);
            drejePil(ctx, lay.vx, lay.cy, lay.s * 2.1, -Math.PI * 0.14, Math.PI * 0.14);
        }
        R.tegn(ctx, this.venstre(), this.kamV(), { ring: ringV });
        R.tegn(ctx, this.hoejre(), this.kamH(), { ring: ringH });

        if (this.match) {
            var n = this.antalMatch();
            NK.tekst(ctx, n + " af 4 grupper passer", lay.vx, lay.talY,
                { font: "700 19px 'Segoe UI', sans-serif", farve: n === 4 ? "#7ee0a8" : "#f5dd8a", justering: "center" });
        }
    };

    P.fokusFelt = function () { };

    NK.SimSpejl = SimSpejl;
}());
