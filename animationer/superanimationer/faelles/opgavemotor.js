/* =====================================================================
   faelles/opgavemotor.js - opgaverne paa en fane uden panel

   Bygget 1. dec. 2026 til sc6.1 efter REGELSAET R1-R25, saa de naeste
   animationer i gennemgangen kan bruge den samme motor. Den gamle
   motor ligger som kopier i sc3.3, sc4.1, sc4.5, sc4.7, sc5.6 og sc5.8.

   Motoren ejer alt det, fanerne har til faelles:
     * opgaveraekken oeverst, laast op i takt, Start forfra, Fri leg, Nye tal
     * papirkortet: stort spoergsmaal, svarene, feltet, hint, Indsend svar,
       det groenne "✓ Rigtigt", forklaringen og Næste
     * scenen: et laerred og et lag HTML i det samme faste maal
       (VB x VH = 1200 x 400), der skaleres som én helhed under kortet
     * det, der maa klikkes paa nu (gul ramme og boble), og laasen ellers
     * flyveren: svaret flyver fra kortet ned paa sin plads i scenen

   Brug:
     new NK.Opgavemotor({ fane: "kar", sim: sim, opgaver: [...],
         gem: "nk-sc6.1-kar2", naeste: { id: "fane-glas", navn: "..." },
         fri: { pause: "...", alle: "..." } | null,
         fejr: true (frivillig, 5. dec. 2026),
         spilfane: true (fanen er kun highscoren, R26: ingen opgaveraekke) })
   i en <section class="fane" id="fane-kar"><div class="scene"></div>.

   En opgave: { id, navn, tal: [..] (varianter, kan mangles),
                trin: [...], faerdig: function (sim) {} (alt fremme),
                frivillig: true (en ekstraopgave eller udfordring, R14 og R29),
                knap: "Udfordring →" (knappen til ekstraopgaven, ellers "Ekstraopgave →") }

   Ekstraopgaver (T28b, Niels 5. dec. 2026: "nogle af spørgsmålene, som mere
   selvstændige ekstraopgaver, som er tilgængelig når man er færdigt med det
   obligatoriske program"): Opgaver med frivillig: true staar sidst i
   raekken med "+" og ordet Ekstra. De er laast, til fanens andre opgaver er
   loest, og kan derefter vaelges frit. Fanen er klaret uden dem. Efter den
   sidste obligatoriske opgave har kortet to knapper: Ekstraopgave og Videre.

   Slutfejringen (T28b, Niels samme dag: "slutfejring (måske ikke bare alm
   konfetti) og afsluttende besked, når man har klaret alt i en animation"):
     NK.Opgavemotor.slut({ navn: "Absorptionsspektre", punkter: ["...", ...],
         knap: { id: "fane-spil", navn: "Ram farven på tid" } })
   i app.js. Naar den sidste fane bliver klaret, og alle fanerne paa motoren
   er klaret (spilfanen taeller ikke), kommer fyrvaerkeri i flammefarver og
   et slutkort med det, eleven nu kan. Med Rolig fart kun slutkortet.
   I animationspanelet har slutkortet ogsaa knappen "Næste animation: <navn> →"
   (9. dec. 2026; panelet giver navnet via window.NK_PANEL).

   Nulstil alt (T28b, Niels samme aften: "en mulighed for at genstarte alt
   i animationen.. måske skal den ligge helt oppe i højre hjørne.. Det skal
   være en generel regel"): Motoren saetter knappen "Nulstil alt" yderst
   til hoejre i toplinjen (efter #hjaelpknap). Efter et ja i et lille kort
   begynder alle fanerne paa motoren forfra. Rekorderne i highscoren og
   navnet paa listen bliver.
   Et trin (felterne kan vaere funktioner af sim):
     type     "valg" | "felt" | "handling" | "spil" (faelles/highscore.js)
     indl     kort indledning (helst ingen), spm spoergsmaalet/handlingen
     hint     tre hint
     slut     én saetning om det, scenen viser (det groenne kort)
     efter    det, scenen viser, naar svaret er rigtigt
     til      id paa det sted (sim.sted), svaret flyver hen til. Kun naar svaret
              udfylder et "?" dér (R13, Niels 5. dec. 2026); ellers udelades det
     film     en bevaegelse, der begynder bagefter (sim.iGang() til den er slut)
     seIgen   viser bevaegelsen én gang til
     start    naar trinet aabner
     valg:     svar [{ t, ok, forkl }]
     felt:     pre, enhed, facit, tol (relativ, 0.01), fejl(v, sim) -> tekst
     handling: el (det, der har gul ramme), boble, tillad (ellers [el]),
               klik(sim, id) (ellers sim.klik), maal(sim), goer(sim) (Vis svaret)
               En handling er en besked ("Hæld vand i") og giver aldrig
               "✓ Rigtigt" (Niels 1. dec. 2026): naar scenen staar stille,
               gaar kortet selv videre til spoergsmaalet om den og blinker,
               og Se igen kan bruges imens. Er handlingen et svar (eleven
               traekker noget hen paa sin plads), saet erSvar: true.
   Tekst: *x* er kursiv, {a|b} en broek, V_før saenket skrift.

   Bordet (3. dec. 2026, sc6.3 fane 2): opt.bord = { fra, krav, spm, chip,
   klaret, knap }. Naar opgaverne foer nr. fra er loest, vaelger eleven selv
   de naeste paa et bord i scenen (sim.bord(status), sim.bordNr(id) giver
   opgavens nummer, -1 ellers). Fanen er klaret, naar krav af dem er loest;
   resten er frivillige. Uden opt.bord er alt som foer.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};
    var VB = 1200, VH = 400;
    var RAEKKE = 46;                /* kortets top: under opgaveraekken */
    var KORT = 168;                 /* pladsen til kortet (selvtesten maaler den) */
    var RO = 0.6;                   /* sekunder i ro paa maalet, foer kortet bliver groent */
    var FLYV = 0.85;

    function html(s) {
        return String(s === undefined || s === null ? "" : s)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    /* Tal og enhed, og et regnestykkes led, deles ikke over to linjer */
    function fast(s) {
        return s.replace(/(\d) (M|L|mL|mol|g|g\/mol)(?![A-Za-zæøå])/g, "$1 $2").replace(/ ([=·+−]) /g, " $1 ");
    }

    function rig(s) {
        return fast(html(s))
            .replace(/\{([^|{}]*)\|([^|{}]*)\}/g, '<span class="om-broek"><span>$1</span><span>$2</span></span>')
            .replace(/([A-Za-z])_(før|efter|vand)/g, "<i>$1</i><sub>$2</sub>")
            .replace(/\*([^*]+)\*/g, "<i>$1</i>");
    }

    function af(v, sim, m) { return typeof v === "function" ? v(sim, m) : v; }

    function bland(n) {
        var a = [], i, j, t;
        for (i = 0; i < n; i++) a.push(i);
        for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }

    /* "0,25", "0.25", " 0,250 M" -> 0.25. Giver null, hvis det ikke er et tal.
       Potensform som fra en lommeregner eller CAS virker ogsaa (2. dec. 2026, sc6.3):
       "4,8e-4", "4.8E-4", "4,8·10^-4", "4,8*10^(-4)" og "4,8 · 10⁻⁴". */
    var HAEVET = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
    function laesTal(s) {
        /* Dansk tusindtalspunktum (3. dec. 2026, sc7.2): "10.000" og "1.500.000" uden komma er hele tal */
        var raa = String(s || "").trim().replace(/\s/g, "").replace(/[A-Za-zæøåÆØÅ\/]+$/, "");
        if (/^[-−]?[1-9]\d{0,2}(\.\d{3})+$/.test(raa)) return parseFloat(raa.replace(/\./g, "").replace("−", "-"));
        var t = String(s || "").trim().replace(/\s/g, "").replace(",", ".").replace(/[A-Za-zæøåÆØÅ\/]+$/, "");
        var p = /^([-−]?\d*\.?\d+)(?:[eE]([-−+]?\d+)|[·*×x]10\^\(?([-−+]?\d+)\)?|[·*×x]10(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))$/.exec(t);
        if (p) {
            var e = p[2] !== undefined ? p[2] : (p[3] !== undefined ? p[3] : p[4].split("").map(function (c) { return HAEVET[c]; }).join(""));
            return parseFloat(p[1].replace("−", "-")) * Math.pow(10, parseInt(e.replace("−", "-"), 10));
        }
        if (!/^[-−]?\d*\.?\d+$/.test(t)) return null;
        return parseFloat(t.replace("−", "-"));
    }

    function knap(klasse, tekst) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = klasse;
        if (tekst) b.innerHTML = tekst;
        return b;
    }

    function Motor(opt) {
        var mig = this;
        this.opt = opt;
        this.sim = opt.sim;
        this.sim.motor = this;
        this.opg = opt.opgaver;
        this.fane = document.getElementById("fane-" + opt.fane);
        this.scene = this.fane.querySelector(".scene");
        this.status = this.hent();
        this.nr = -1;
        this.trinNr = 0;
        this.tilstand = "trin";         /* trin, film, bliv, fri */
        this.tid = 0;
        this.variant = {};
        this.b = this.h = 1;
        this.k = 1; this.x0 = 0; this.y0 = 0;
        this.byg();
        this.sim.lag = this.lag;
        if (this.sim.byg) this.sim.byg(this.lag);
        ALLE.push(this);
        Motor.indsaetNulstil();
        window.setTimeout(function () { mig.start(); }, 0);
    }

    var P = Motor.prototype;
    var ALLE = [];                  /* alle motorer paa siden (slutfejringen) */
    Motor.VB = VB;
    Motor.VH = VH;
    Motor.KORT = KORT;
    Motor.rig = rig;
    Motor.laesTal = laesTal;

    /* ----- Slutfejringen: hele animationen er klaret (T28b) ------------------------------ */
    Motor.slutOpt = null;
    Motor.slut = function (o) { Motor.slutOpt = o; };
    Motor.altKlaret = function () {
        var n = 0;
        for (var i = 0; i < ALLE.length; i++) {
            if (ALLE[i].opt.spilfane) continue;
            if (!ALLE[i].klaret()) return false;
            n++;
        }
        return n > 0;
    };

    /* Fyrvaerkeri i flammefarver: strontium, natrium, kobber, kalium, barium og calcium */
    var FLAMME = ["#ff3b3b", "#ffc21a", "#28c98a", "#b07cff", "#c4e23c", "#ff8a2a"];
    Motor.fyrvaerkeri = function (lag) {
        var c = document.createElement("canvas"), z = window.NK_SKALA || 1, dpr = (window.devicePixelRatio || 1) * z;
        c.className = "om-fyrvaerkeri";
        if (lag) lag.insertBefore(c, lag.firstChild); else document.body.appendChild(c);
        var W = c.clientWidth || window.innerWidth / z, Hh = c.clientHeight || window.innerHeight / z;
        c.width = Math.round(W * dpr); c.height = Math.round(Hh * dpr);
        var ctx = c.getContext("2d");
        ctx.scale(dpr, dpr);
        var raketter = [], gnister = [], t = 0, sidst = null, i;
        var str = Math.max(0.8, Math.min(1.5, Math.min(W / 1200, Hh / 640)));
        for (i = 0; i < 9; i++) {
            raketter.push({ start: i * 0.2 + Math.random() * 0.1, x: W * (0.1 + 0.8 * ((i * 0.41 + Math.random() * 0.15) % 1)),
                y1: Hh * (0.14 + Math.random() * 0.3), farve: FLAMME[i % FLAMME.length], sprunget: false });
        }
        function spring(r) {
            r.sprunget = true;
            var n = 90;
            for (var k = 0; k < n; k++) {
                var v = (k / n) * Math.PI * 2 + Math.random() * 0.1, fart = (150 + Math.random() * 190) * str;
                gnister.push({ x: r.x, y: r.y1, vx: Math.cos(v) * fart, vy: Math.sin(v) * fart, liv: 1.7 + Math.random() * 0.8, alder: 0, farve: r.farve });
            }
        }
        function trin(ts) {
            var dt = sidst === null ? 0 : Math.min(0.05, (ts - sidst) / 1000);
            sidst = ts;
            t += dt;
            ctx.clearRect(0, 0, W, Hh);
            raketter.forEach(function (r) {
                var u = (t - r.start) / 0.6;
                if (u < 0 || r.sprunget) return;
                if (u >= 1) { spring(r); return; }
                var e = 1 - (1 - u) * (1 - u), y = Hh + 10 + (r.y1 - Hh - 10) * e;
                ctx.strokeStyle = "rgba(255, 236, 200, 0.85)";
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x, y + 22); ctx.stroke();
            });
            gnister.forEach(function (g) {
                g.alder += dt;
                if (g.alder > g.liv) return;
                g.vx *= 0.985; g.vy = g.vy * 0.985 + 120 * dt;
                var x0 = g.x, y0 = g.y;
                g.x += g.vx * dt; g.y += g.vy * dt;
                var a = 1 - g.alder / g.liv;
                ctx.globalAlpha = Math.max(0, Math.min(1, a * 1.6));
                ctx.strokeStyle = g.farve;
                ctx.lineWidth = 2.8 * str;
                ctx.beginPath(); ctx.moveTo(x0 - g.vx * 0.03, y0 - g.vy * 0.03); ctx.lineTo(g.x, g.y); ctx.stroke();
            });
            ctx.globalAlpha = 1;
            if (t < 4.8) window.requestAnimationFrame(trin);
            else if (c.parentNode) c.parentNode.removeChild(c);
        }
        window.requestAnimationFrame(trin);
        return c;
    };

    /* Slutkortet: det, eleven nu kan, og vejen videre. Laget kommer straks med fyrvaerkeriet
       paa baggrunden, og kortet kommer frem efter vent sekunder. */
    Motor.slutKort = function (o, vent) {
        var gl = document.querySelector(".om-slutlag");
        if (gl && gl.parentNode) gl.parentNode.removeChild(gl);
        /* Naeste animation (9. dec. 2026, Niels: "en genvej til at gå videre til næste animation"):
           panelet fortaeller, hvilken animation der kommer efter denne (window.NK_PANEL i
           panel/panel.js). Uden panelet (alene, selvtest) er der ingen knap. */
        var P = null, naeste = null;
        try { P = window.parent !== window ? window.parent.NK_PANEL : null; if (P && P.naeste) naeste = P.naeste(); } catch (x) { naeste = null; }
        var naesteKnap = naeste ? '<button type="button" class="om-slut-naeste' + (o.knap ? "" : " fyldt") + '">Næste animation: ' + html(naeste.navn) + " →</button>" : "";
        var lag = document.createElement("div");
        lag.className = "overlay om-slutlag vis";
        lag.setAttribute("role", "dialog");
        lag.setAttribute("aria-label", "Du har klaret hele animationen");
        lag.innerHTML = '<div class="om-slutkort' + (vent ? " venter" : "") + '">' +
            '<p class="om-slut-chip">' + html(o.navn || "") + "</p>" +
            "<h2>Du har klaret hele animationen</h2>" +
            (o.punkter && o.punkter.length ? '<p class="om-slut-kan">Det kan du nu</p><ul>' + o.punkter.map(function (p) { return "<li>" + rig(p) + "</li>"; }).join("") + "</ul>" : "") +
            (o.tekst ? '<p class="om-slut-tekst">' + rig(o.tekst) + "</p>" : "") +
            '<div class="om-slut-knapper">' + naesteKnap + (o.knap ? '<button type="button" class="om-slut-ja">' + html(o.knap.navn) + " →</button>" : "") +
            '<button type="button" class="om-slut-luk">Luk</button></div></div>';
        document.body.appendChild(lag);
        var kort = lag.querySelector(".om-slutkort");
        /* Paa en stor skaerm foelger kortet med op i stoerrelse ligesom opgavekortet */
        var z = window.NK_SKALA || 1, sk = Math.max(1, Math.min(1.45, window.innerWidth / z / 1400, window.innerHeight / z / 740));
        if (sk > 1) kort.style.scale = sk.toFixed(3);
        function luk() {
            lag.classList.remove("vis");
            document.removeEventListener("keydown", tast, true);
            if (lag.parentNode) lag.parentNode.removeChild(lag);
        }
        function tast(e) {
            if (!lag.parentNode) { document.removeEventListener("keydown", tast, true); return; }
            if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); luk(); }
        }
        document.addEventListener("keydown", tast, true);
        lag.addEventListener("click", function (e) { if (e.target === lag || e.target.tagName === "CANVAS") luk(); });
        lag.querySelector(".om-slut-luk").addEventListener("click", luk);
        var ja = lag.querySelector(".om-slut-ja");
        if (ja) ja.addEventListener("click", function () { luk(); if (NK.visFane) NK.visFane(o.knap.id); });
        var vidre = lag.querySelector(".om-slut-naeste");
        if (vidre) vidre.addEventListener("click", function () { luk(); try { P.gaaTilNaeste(); } catch (x) { /* intet */ } });
        window.setTimeout(function () {
            kort.classList.remove("venter");
            var k = ja || lag.querySelector(".om-slut-luk");
            try { k.focus({ preventScroll: true }); } catch (x) { /* intet */ }
        }, (vent || 0) * 1000);
        return lag;
    };

    /* ----- Nulstil alt (T28b): knappen yderst til hoejre i toplinjen ---------------------- */
    Motor.indsaetNulstil = function () {
        if (document.getElementById("nulstilknap")) return;
        var nabo = document.getElementById("hjaelpknap") || document.getElementById("teoriknap");
        if (!nabo || !nabo.parentNode) return;
        var k = document.createElement("button");
        k.type = "button";
        k.id = "nulstilknap";
        k.className = (nabo.className || "ikonknap").replace(/\s*\bom-nulstil\b/, "") + " tekstknap om-nulstil";
        k.textContent = "Nulstil alt";
        k.title = "Nulstil alt: alle opgaver i animationen begynder forfra";
        k.addEventListener("click", function () { k.blur(); Motor.spoergNulstil(); });
        var top = nabo.parentNode;
        top.insertBefore(k, nabo.nextSibling);
        /* Kan fanerne ikke vaere i toplinjen, ryger alt lidt taettere sammen (klassen om-trang),
           og er der stadig ikke plads, maa lange fanenavne gaa over to linjer (om-trang2) */
        var tjekPlads = function () {
            var f = top.querySelector("[role=tablist]");
            if (!f) return;
            top.classList.remove("om-trang", "om-trang2");
            var over = function () { return f.scrollWidth > f.clientWidth + 1; };
            if (over()) top.classList.add("om-trang");
            if (over()) top.classList.add("om-trang2");
        };
        tjekPlads();
        setTimeout(tjekPlads, 400);
        window.addEventListener("resize", tjekPlads);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(tjekPlads);
    };
    Motor.spoergNulstil = function () {
        var gl = document.querySelector(".om-slutlag");
        if (gl && gl.parentNode) gl.parentNode.removeChild(gl);
        var lag = document.createElement("div");
        lag.className = "overlay om-slutlag om-nulstillag vis";
        lag.setAttribute("role", "dialog");
        lag.setAttribute("aria-label", "Nulstil alt");
        lag.innerHTML = '<div class="om-slutkort om-lille"><h2>Nulstil alt?</h2>' +
            '<p class="om-slut-tekst">Alle opgaver i animationen begynder forfra, og stjernerne bliver slettet. Rekorderne i highscoren bliver.</p>' +
            '<div class="om-slut-knapper"><button type="button" class="om-slut-luk">Fortryd</button><button type="button" class="om-slut-ja">Nulstil alt</button></div></div>';
        document.body.appendChild(lag);
        function luk() { document.removeEventListener("keydown", tast, true); if (lag.parentNode) lag.parentNode.removeChild(lag); }
        function tast(e) {
            if (!lag.parentNode) { document.removeEventListener("keydown", tast, true); return; }
            if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); luk(); }
        }
        document.addEventListener("keydown", tast, true);
        lag.addEventListener("click", function (e) { if (e.target === lag) luk(); });
        lag.querySelector(".om-slut-luk").addEventListener("click", luk);
        lag.querySelector(".om-slut-ja").addEventListener("click", function () { luk(); Motor.nulstilAlt(); });
        try { lag.querySelector(".om-slut-luk").focus({ preventScroll: true }); } catch (x) { /* intet */ }
        return lag;
    };
    /* Alle fanerne forfra: fremskridtet slettes, og hver fane aabner sin foerste opgave */
    Motor.nulstilAlt = function () {
        ALLE.forEach(function (m) {
            try { window.localStorage.removeItem(m.opt.gem); } catch (e) { /* privat vindue */ }
            m.status = {};
            m.variant = {};
            m.pause = null;
            m.lukket = false;
            m.start();
        });
        Motor.fejret = 0;
        if (ALLE.length && NK.visFane) NK.visFane(ALLE[0].fane.id);
    };

    /* Fyrvaerkeriet foerst og saa kortet. Med Rolig fart kun kortet. */
    Motor.slutFejr = function () {
        var o = Motor.slutOpt;
        if (!o) return;
        Motor.fejret = (Motor.fejret || 0) + 1;
        var rolig = !!window.NK_ROLIG;
        var lag = Motor.slutKort(o, rolig ? 0.3 : 2.1);
        if (!rolig) Motor.fyrvaerkeri(lag);
    };

    /* ----- DOM ------------------------------------------------------------- */
    P.byg = function () {
        var mig = this, s = this.scene;
        s.classList.add("om-scene");
        this.fane.classList.add("uden-panel");
        this.canvas = document.createElement("canvas");
        this.canvas.id = this.opt.fane + "-laerred";
        if (this.opt.beskriv) this.canvas.setAttribute("aria-label", this.opt.beskriv);
        this.ctx = this.canvas.getContext("2d");
        s.appendChild(this.canvas);
        this.lag = document.createElement("div");
        this.lag.className = "om-lag";
        s.appendChild(this.lag);
        this.seIgen = knap("om-seigen", "↺ Se igen");
        this.seIgen.hidden = true;
        this.lag.appendChild(this.seIgen);

        var r = document.createElement("nav");
        r.className = "opgaverad";
        r.id = this.opt.fane + "-raekke";
        r.setAttribute("aria-label", "Opgaverne");
        this.liste = document.createElement("div");
        this.liste.className = "or-opgaver";
        r.appendChild(this.liste);
        this.kNye = knap("or-knap or-stille", 'Nye tal <span class="or-tegn">⟳</span>');
        this.kForfra = knap("or-knap or-stille", '<span class="or-tegn">↺</span> Start forfra');
        this.kForfra.title = "Opgaven forfra (R)";
        this.kFri = knap("or-knap or-fri", "Fri leg");
        r.appendChild(this.kNye);
        r.appendChild(this.kForfra);
        if (this.opt.fri) r.appendChild(this.kFri);
        /* Highscore-fanen (R26): ingen opgaveraekke, kun Start forfra */
        if (this.opt.spilfane) { r.classList.add("spilfane"); this.liste.hidden = true; }
        s.appendChild(r);

        var k = document.createElement("div");
        k.className = "scenekort om-kort";
        k.id = this.opt.fane + "-skort";
        k.innerHTML = '<div class="om-ind"></div><div class="om-raekke"><div class="om-svarplads"></div><div class="om-knapper"></div></div>' +
            '<div class="om-besked" aria-live="polite" hidden></div>';
        s.appendChild(k);
        this.kort = k;
        this.eInd = k.querySelector(".om-ind");
        this.eSvar = k.querySelector(".om-svarplads");
        this.eKnapper = k.querySelector(".om-knapper");
        this.eBesked = k.querySelector(".om-besked");
        this.kHjaelp = knap("knap hjaelp", "Giv et hint");
        this.kIndsend = knap("knap indsend ikke-klar", "Indsend svar");
        this.kVidere = knap("sk-videre", "Næste →");
        /* Den anden knap: Ekstraopgave (efter den sidste obligatoriske) og Øv uden tid (spillet) */
        this.kAnden = knap("sk-videre sk-anden", "");
        this.kAnden.hidden = true;
        this.kLuk = knap("sk-luk", "✕");
        this.kLuk.setAttribute("aria-label", "Luk kortet");
        this.eKnapper.appendChild(this.kHjaelp);
        this.eKnapper.appendChild(this.kIndsend);
        this.eKnapper.appendChild(this.kAnden);
        this.eKnapper.appendChild(this.kVidere);
        k.appendChild(this.kLuk);

        this.kHjaelp.addEventListener("click", function () { mig.hjaelpKlik(); });
        this.kIndsend.addEventListener("click", function () { mig.indsend(); });
        this.kVidere.addEventListener("click", function () { mig.videre(); });
        this.kAnden.addEventListener("click", function () { mig.anden(); });
        this.kLuk.addEventListener("click", function () { mig.lukket = true; mig.vis(); });
        this.kForfra.addEventListener("click", function () { mig.forfra(); });
        this.kNye.addEventListener("click", function () { mig.nyeTal(); });
        this.kFri.addEventListener("click", function () { if (mig.tilstand === "fri") mig.tilbage(); else mig.friLeg(); });
        this.seIgen.addEventListener("click", function () { mig.visIgen(); });
        this.eSvar.addEventListener("click", function (e) {
            var b = e.target.closest ? e.target.closest("[data-nr]") : null;
            if (b && !b.disabled) mig.vaelg(parseInt(b.getAttribute("data-nr"), 10));
        });
        this.eSvar.addEventListener("input", function (e) {
            if (e.target.tagName !== "INPUT") return;
            if (e.target.classList.contains("om-navnefelt")) { NK.Highscore.navn(e.target.value); return; }
            mig.udkast = e.target.value;
            e.target.classList.remove("forkert");
            if (mig.besked.kl === "skidt") mig.sig("", "");
            mig.visKnapper();
        });
        this.eSvar.addEventListener("keydown", function (e) {
            if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
            e.preventDefault();
            e.stopPropagation();
            e.target.blur();
            mig.enter();
        });
        this.knapper = this.opg.map(function (o, i) {
            var b = knap("or-knap", '<span class="or-nr"></span><span class="or-navn"></span>');
            b.addEventListener("click", function () { if (!b.classList.contains("laast")) mig.aabn(i); });
            mig.liste.appendChild(b);
            return b;
        });
        this.kort.addEventListener("animationend", function (e) { if (/^pk-/.test(e.animationName)) mig.kort.classList.remove("blink"); });
        this.kobl();
    };

    /* ----- Hukommelse ------------------------------------------------------ */
    P.hent = function () {
        try {
            var v = JSON.parse(window.localStorage.getItem(this.opt.gem) || "{}");
            return v && typeof v === "object" ? v : {};
        } catch (e) { return {}; }
    };
    P.gem = function () {
        try { window.localStorage.setItem(this.opt.gem, JSON.stringify(this.status)); } catch (e) { /* privat vindue */ }
    };
    P.alle = function () {
        var s = this.status;
        return this.opg.every(function (o) { return o.frivillig || !!s[o.id]; });
    };
    P.foerste = function () {
        for (var i = 0; i < this.opg.length; i++) if (!this.opg[i].frivillig && !this.status[this.opg[i].id]) return i;
        return 0;
    };
    /* Den sidste obligatoriske opgave (ekstraopgaverne staar efter den) */
    P.sidsteObl = function () {
        for (var i = this.opg.length - 1; i > 0; i--) if (!this.opg[i].frivillig) return i;
        return 0;
    };
    /* Den foerste ekstraopgave, der ikke er loest (ikke den aabne). -1, hvis der ingen er. */
    P.naesteEkstra = function () {
        for (var i = 0; i < this.opg.length; i++) {
            var o = this.opg[i];
            if (o.frivillig && !this.status[o.id] && i !== this.nr) return i;
        }
        return -1;
    };

    /* ----- Bordet: eleven vaelger selv de sidste opgaver -------------------------- */
    P.bordAktiv = function () {
        var b = this.opt.bord;
        if (!b) return false;
        for (var i = 0; i < b.fra; i++) if (!this.status[this.opg[i].id]) return false;
        return true;
    };
    P.klaret = function () {
        var b = this.opt.bord, n = 0;
        if (!b) return this.alle();
        if (!this.bordAktiv()) return false;
        for (var i = b.fra; i < this.opg.length; i++) if (this.status[this.opg[i].id]) n++;
        return n >= (b.krav || 1);
    };
    P.tilBord = function () {
        this.spil = null;
        this.foerTrin = null;
        this.pause = null;
        this.tilstand = "bord";
        this.nulTrin();
        if (this.sim.bord) this.sim.bord(this.status);
        this.visAlt();
    };

    /* ----- Opgaver og trin --------------------------------------------------- */
    P.start = function () {
        if (this.alle()) {
            if (this.opt.fri) this.friLeg(true);
            else if (this.opt.bord) this.tilBord();
            else this.aabn(this.sidsteObl());
        } else if (this.bordAktiv()) this.tilBord();
        else this.aabn(this.foerste());
    };

    P.opgave = function () { return this.opg[this.nr] || null; };
    P.trin = function () {
        var o = this.opgave();
        return o && this.tilstand !== "fri" && this.tilstand !== "bord" ? o.trin[this.trinNr] : null;
    };
    P.tal = function () {
        var o = this.opgave();
        return o && o.tal ? o.tal[this.variant[o.id] || 0] : null;
    };

    P.nulTrin = function () {
        this.valgt = -1;
        this.forkerte = {};
        this.orden = null;
        this.hjaelp = 0;
        this.besked = { h: "", kl: "" };
        this.peger = false;
        this.udkast = "";
        this.vistTrin = false;
        this.brugt = {};
        this.ur = 0;
        this.flyver = null;
        this.filmKoerer = false;
        this.rettet = null;
        this.fejlIFelt = false;
        this.fjernFlyver();
    };

    P.aabn = function (nr, forfra) {
        this.spil = null;
        this.foerTrin = null;
        this.nr = Math.max(0, Math.min(this.opg.length - 1, nr));
        this.pause = null;
        this.vist = this.fejlet = false;
        var o = this.opgave(), fremme = !forfra && !!this.status[o.id];
        this.tilstand = "trin";
        this.trinNr = 0;
        this.sim.nulstil(this.nr, this.tal(), o);
        this.nulTrin();
        if (fremme && o.trin[o.trin.length - 1].type !== "spil") {
            /* Loest foer: alt er fremme, og kortet staar groent (R12) */
            this.trinNr = o.trin.length - 1;
            if (o.faerdig) o.faerdig(this.sim);
            this.tilstand = "bliv";
            var t = this.trin();
            if (t.type === "valg") this.valgt = t.svar.map(function (s) { return !!s.ok; }).indexOf(true);
            if (t.type === "felt") this.rettet = this.facitTekst(t);
            this.visAlt();
            return;
        }
        this.nytTrin();
    };

    P.nytTrin = function () {
        this.nulTrin();
        this.tilstand = "trin";
        var t = this.trin();
        if (t.type === "valg") this.orden = af(t.fastOrden, this.sim) ? t.svar.map(function (s, i) { return i; }) : bland(t.svar.length);
        if (t.start) t.start(this.sim);
        this.spil = t.type === "spil" ? new NK.Highscore.Spil(this, t.spil) : null;
        this.visAlt();
        this.fokus();
    };

    /* ----- Spillet (R26): scenen melder svaret, og spillet melder, naar det er slut ---- */
    P.spilSvar = function (ok, tekst) { if (this.spil) this.spil.svar(ok, tekst); };
    P.spilFaerdig = function (godt) {
        var o = this.opgave();
        if (this.status[o.id] !== "stjerne") this.status[o.id] = godt ? "stjerne" : "loest";
        this.gem();
        this.visAlt();
    };
    P.iSpil = function () { return !!this.spil && this.tilstand === "trin"; };

    P.forfra = function () {
        if (this.tilstand === "bord") return;
        if (this.tilstand === "fri") {
            if (this.sim.friStart) this.sim.friStart();
            this.lukket = false;
            this.vis();
            return;
        }
        this.aabn(this.nr, true);
    };

    P.nyeTal = function () {
        var o = this.opgave();
        if (!o || !o.tal) return;
        this.variant[o.id] = ((this.variant[o.id] || 0) + 1) % o.tal.length;
        this.aabn(this.nr, true);
    };

    /* ----- Fri leg (R18) ----------------------------------------------------- */
    P.friLeg = function (alle) {
        if (!this.opt.fri) return;
        if (!alle && this.tilstand !== "fri") this.pause = { nr: this.nr };
        this.tilstand = "fri";
        this.friAlle = !!alle;
        this.lukket = false;
        this.nulTrin();
        this.sim.friStart();
        this.visAlt();
    };
    P.tilbage = function () {
        var p = this.pause;
        this.tilstand = "trin";
        this.aabn(p ? p.nr : (this.alle() ? this.sidsteObl() : this.foerste()));
    };
    P.erFri = function () { return this.tilstand === "fri"; };

    /* ----- Svar ---------------------------------------------------------------- */
    P.vaelg = function (i) {
        var t = this.trin();
        if (this.tilstand !== "trin" || !t || t.type !== "valg" || this.forkerte[i]) return;
        this.valgt = i;
        if (this.besked.kl === "skidt") this.besked = { h: "", kl: "" };
        this.vis();
    };

    P.klar = function () {
        var t = this.trin();
        if (this.tilstand !== "trin" || !t) return false;
        if (this.sim.iGang() || t.type === "spil") return false;
        if (t.type === "valg") return this.valgt >= 0;
        if (t.type === "felt") return !!String(this.udkast).trim();
        return !!t.maal(this.sim) && !this.sim.iGang();
    };

    P.indsend = function () {
        var t = this.trin();
        if (this.tilstand !== "trin" || !t || t.type === "spil") return;
        if (!this.klar()) {
            this.blink();
            if (t.type === "felt") { this.sig(rig("Skriv tallet i feltet først."), "peger"); this.fokus(); }
            return;
        }
        if (t.type === "valg") {
            var s = t.svar[this.valgt];
            if (s.ok) { this.loest("ok"); return; }
            this.forkerte[this.valgt] = true;
            this.valgt = -1;
            this.fejl(af(s.forkl, this.sim));
            return;
        }
        if (t.type === "felt") {
            var v = laesTal(this.udkast), f = af(t.facit, this.sim), tol = t.tol || 0.01;
            if (v === null) { this.fejlIFelt = true; this.sig(rig("Skriv kun tallet. Enheden står efter feltet."), "peger"); this.fokus(); return; }
            if (Math.abs(v - f) <= Math.abs(f) * tol + 1e-12) { this.rettet = String(this.udkast).trim().replace(".", ","); this.loest("ok"); return; }
            this.fejlIFelt = true;
            this.fejl((t.fejl && t.fejl(v, this.sim)) || af(t.forkert, this.sim) || "Tallet passer ikke. Brug et hint.");
            this.fokus();
            return;
        }
        this.loest("ok");
    };

    P.fejl = function (tekst) {
        this.fejlet = true;
        this.peger = true;
        this.sig('<b>Ikke rigtigt.</b> ' + rig(tekst), "skidt");
        this.eBesked.classList.remove("ryst");
        void this.eBesked.offsetWidth;
        this.eBesked.classList.add("ryst");
    };

    P.facitTekst = function (t) {
        var f = af(t.facitTekst, this.sim);
        return f || String(af(t.facit, this.sim)).replace(".", ",");
    };

    /* Trinet er loest: ✓ Rigtigt straks, saa flyver og film, saa forklaringen (R5, R10) */
    P.loest = function (maade) {
        var t = this.trin(), fra = null;
        if (maade === "svar") { this.vist = this.vistTrin = true; }
        if (t.type === "valg" && maade === "svar") this.valgt = t.svar.map(function (s) { return !!s.ok; }).indexOf(true);
        if (t.type === "felt" && maade === "svar") this.rettet = this.facitTekst(t);
        this.besked = { h: "", kl: "" };
        this.tilstand = "film";
        this.vis();
        if (t.til) {
            fra = this.eSvar.querySelector(t.type === "valg" ? ".sk-knap.rigtig, .sk-knap.svar-vist" : ".om-felt");
            var sted = this.sim.sted(af(t.til, this.sim));
            if (fra && sted) { this.startFlyver(fra, sted, t); return; }
        }
        this.efterFlyver();
    };

    P.efterFlyver = function () {
        var t = this.trin();
        if (t.efter) t.efter(this.sim);
        if (t.film) t.film(this.sim);
        this.filmKoerer = true;
        this.ur = 0;
    };

    P.bliv = function () {
        var o = this.opgave(), sidste = this.trinNr >= o.trin.length - 1, varAlle = this.alle();
        var varAlt = sidste && Motor.slutOpt && Motor.altKlaret();
        this.filmKoerer = false;
        this.tilstand = "bliv";
        if (sidste) {
            var foer = this.status[o.id];
            this.status[o.id] = ((!this.vist && !this.fejlet) || foer === "stjerne") ? "stjerne" : "loest";
            this.gem();
        }
        this.visAlt();
        /* Hele animationen er lige blevet klaret: fyrvaerkeri og slutkort i stedet for konfetti */
        if (sidste && Motor.slutOpt && !varAlt && Motor.altKlaret()) { if (this.opt.fejr) this.fejr(false); Motor.slutFejr(); return; }
        if (this.opt.fejr && !this.vistTrin) this.fejr(sidste && !varAlle && this.alle());
    };

    /* Fejringen (opt.fejr, Niels 5. dec. 2026: "lidt konfetti og fejring undervejs ... ikke
       overdrevent"): kortet hopper let ved hvert rigtigt svar. Konfetti kun én gang, naar
       hele fanen er klaret (Niels samme dag: "Der er for konfetti.. det har taget overhånd").
       Ingen konfetti med Rolig fart. */
    P.fejr = function (stor) {
        var k = this.kort;
        k.classList.remove("om-fejr");
        void k.offsetWidth;
        k.classList.add("om-fejr");
        window.setTimeout(function () { k.classList.remove("om-fejr"); }, 800);
        if (!stor || window.NK_ROLIG) return;
        var r = k.getBoundingClientRect(), z = window.NK_SKALA || 1;
        var b = document.createElement("div");
        b.className = "om-konfetti";
        b.style.left = (r.left / z + r.width / z / 2) + "px";
        b.style.top = (r.top / z + r.height / z * 0.7) + "px";
        var farver = ["#f2c53d", "#3fae72", "#3d9ee0", "#e05446", "#9b6bd6", "#ffffff"];
        for (var i = 0; i < 40; i++) {
            var e = document.createElement("i");
            e.style.background = farver[i % farver.length];
            e.style.setProperty("--dx", Math.round((Math.random() - 0.5) * 560) + "px");
            e.style.setProperty("--op", Math.round(-60 - Math.random() * 140) + "px");
            e.style.setProperty("--ned", Math.round(220 + Math.random() * 380) + "px");
            e.style.setProperty("--rot", Math.round((Math.random() - 0.5) * 1080) + "deg");
            e.style.animationDelay = Math.round(Math.random() * 220) + "ms";
            b.appendChild(e);
        }
        document.body.appendChild(b);
        window.setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 3000);
    };

    P.videre = function () {
        var mig = this;
        if (this.iSpil()) { this.spil.knap(); this.vis(); return; }
        if (this.tilstand === "bord") {
            if (this.klaret() && this.opt.naeste && NK.visFane) NK.visFane(this.opt.naeste.id);
            return;
        }
        if (this.tilstand === "fri") {
            if (this.friAlle && this.opt.naeste && NK.visFane) NK.visFane(this.opt.naeste.id);
            return;
        }
        if (this.tilstand !== "bliv" || this.sim.iGang()) return;
        var o = this.opgave();
        if (this.trinNr < o.trin.length - 1) { this.trinNr++; this.nytTrin(); return; }
        if (this.opt.bord && this.bordAktiv()) {
            if (this.alle() && this.opt.naeste && NK.visFane) NK.visFane(this.opt.naeste.id);
            else this.tilBord();
            return;
        }
        if (!o.frivillig && this.nr < this.sidsteObl()) { this.aabn(this.nr + 1); return; }
        if (!this.alle()) { this.aabn(this.foerste()); return; }
        if (this.opt.fri) this.friLeg(true);
        if (this.opt.naeste && NK.visFane) NK.visFane(this.opt.naeste.id);
        void mig;
    };

    /* Den anden knap: Øv uden tid i spillet, ellers den naeste ekstraopgave */
    P.anden = function () {
        if (this.iSpil()) { if (this.spil.knap2) this.spil.knap2(); this.vis(); return; }
        if (this.tilstand !== "bliv" || this.sim.iGang()) return;
        var e = this.naesteEkstra();
        if (e >= 0) this.aabn(e);
    };

    /* Se igen: efter et svar med en film, og under spoergsmaalet efter en handling */
    P.igenTrin = function () {
        var t = this.trin();
        if (this.tilstand === "bliv" && t && t.seIgen) return t;
        if (this.tilstand === "trin" && this.foerTrin && this.foerTrin.seIgen) return this.foerTrin;
        return null;
    };
    P.visIgen = function () {
        var t = this.igenTrin();
        if (!t || this.sim.iGang()) return;
        t.seIgen(this.sim);
        this.igenNu = this.tilstand === "trin";
        this.vis();
    };

    /* En handling er gjort: scenen staar stille, og kortet gaar videre (R10) */
    P.handlingGjort = function () {
        var o = this.opgave(), t = this.trin();
        if (t.efter) t.efter(this.sim);
        if (this.trinNr >= o.trin.length - 1) { this.bliv(); return; }
        this.trinNr++;
        this.nytTrin();
        this.foerTrin = t;
        this.vis();
        this.blink();
    };

    /* ----- Hint ----------------------------------------------------------------- */
    P.hjaelpKlik = function () {
        var t = this.trin();
        if (this.tilstand !== "trin" || !t || t.type === "spil") return;
        var h = af(t.hint, this.sim) || [];
        this.peger = false;
        if (this.hjaelp < h.length) {
            this.hjaelp++;
            this.sig("<b>Hint " + this.hjaelp + " af " + h.length + ".</b> " + rig(af(h[this.hjaelp - 1], this.sim)), "hint");
            return;
        }
        if (t.type !== "handling") { this.loest("svar"); return; }
        this.vist = this.vistTrin = true;
        if (t.goer) t.goer(this.sim);
        this.sig("<b>Svaret.</b> " + rig(af(t.svarTekst, this.sim) || "Scenen viser det nu."), "gul");
    };

    P.sig = function (h, kl) {
        this.besked = { h: h || "", kl: kl || "" };
        this.vis();
    };

    P.blink = function () {
        var e = this.kort;
        if (this.lukket) { this.lukket = false; this.vis(); }
        e.classList.remove("blink");
        void e.offsetWidth;
        e.classList.add("blink");
    };

    /* ----- Kortet ------------------------------------------------------------------ */
    P.visAlt = function () { this.visRaekke(); this.vis(); };

    P.visRaekke = function () {
        var mig = this, foerste = this.foerste(), alle = this.alle(), fri = this.erFri();
        var bord = this.tilstand === "bord", paaBord = this.bordAktiv();
        var foersteEkstra = true;
        this.opg.forEach(function (o, i) {
            var b = mig.knapper[i], s = mig.status[o.id], ek = !!o.frivillig;
            var aaben = !!s || (!fri && !bord && i === mig.nr) || (!alle && i === foerste) || (paaBord && i >= mig.opt.bord.fra) || (ek && alle);
            b.classList.toggle("laast", !aaben);
            b.disabled = !aaben;
            b.classList.toggle("valgt", !fri && !bord && i === mig.nr);
            b.classList.toggle("loest", !!s);
            b.classList.toggle("stjerne", s === "stjerne");
            /* Ekstraopgaverne (R14): "+" og ordet Ekstra, til de er laast op */
            b.classList.toggle("ekstra", ek);
            b.classList.toggle("ekstra-foerst", ek && foersteEkstra);
            if (ek) foersteEkstra = false;
            b.querySelector(".or-nr").textContent = s === "stjerne" ? "★" : (s ? "✓" : (ek ? "+" : String(i + 1)));
            var etiket = ek ? (o.knap ? o.knap.replace(/\s*→\s*$/, "") : "Ekstra") : "";
            b.querySelector(".or-navn").textContent = aaben ? o.navn : etiket;
            b.title = aaben ? (ek && !o.knap ? "Ekstraopgave: " : "") + o.navn : (ek ? (o.knap ? etiket : "Ekstraopgave") + ". Den låses op, når fanens andre opgaver er løst" : "Låses op, når de forrige opgaver er løst");
        });
        var o = this.opgave();
        this.kNye.hidden = fri || bord || !o || !o.tal || o.tal.length < 2 || !this.status[o.id];
        if (this.opt.bord) this.kForfra.hidden = bord;
        this.kFri.innerHTML = fri ? "Tilbage til opgaverne" : "Fri leg";
        this.kFri.classList.toggle("valgt", fri);
        this.liste.classList.remove("kompakt");
        if (this.liste.scrollWidth > this.liste.clientWidth + 1) this.liste.classList.add("kompakt");
    };

    P.chip = function () {
        var o = this.opgave();
        return o.trin.length > 1 ? "Trin " + (this.trinNr + 1) + " af " + o.trin.length : "Opgave " + (this.nr + 1);
    };

    P.vis = function () {
        var t = this.trin(), fri = this.erFri(), bliv = this.tilstand === "bliv", film = this.tilstand === "film";
        var loest = bliv || film;
        if (this.tilstand === "bord") { this.visBord(); return; }
        this.kort.className = "scenekort om-kort " + (fri ? "fri" : (loest ? "loest" + (this.vistTrin ? " svar" : "") : (t.type === "handling" ? "opgave" : "spm")) + (t && t.type === "handling" ? " handling" : "") + (t && t.type === "spil" ? " spil" : "")) +
            (this.kort.classList.contains("blink") ? " blink" : "");
        this.kort.hidden = fri && this.lukket;
        this.kLuk.hidden = !fri;
        var ind, spil = this.iSpil() ? this.spil : null;
        if (spil) {
            ind = '<p class="sk-tekst"><span class="sk-chip">' + spil.chip() + '</span><span class="sk-spm">' + rig(spil.spm()) + "</span></p>";
        } else if (fri) {
            ind = '<p class="sk-tekst"><span class="sk-chip">Fri leg</span>' + rig(this.friAlle ? this.opt.fri.alle : this.opt.fri.pause) + "</p>";
        } else {
            var indl = af(t.indl, this.sim), spm = af(t.spm, this.sim);
            ind = '<p class="sk-tekst"><span class="sk-chip">' + html(this.chip()) + "</span>" +
                (indl ? '<span class="om-indl">' + rig(indl) + "</span> " : "") +
                '<span class="sk-spm' + (indl ? " sk-linje" : "") + '">' + rig(spm) + "</span></p>";
        }
        if (this._ind !== ind) { this.eInd.innerHTML = ind; this._ind = ind; }
        var sv = fri ? "" : (spil ? spil.midt() : this.svarHTML(t, loest));
        if (this._sv !== sv) {
            var fokus = this.eSvar.contains(document.activeElement);
            this.eSvar.innerHTML = sv;
            this._sv = sv;
            var inp = this.eSvar.querySelector("input");
            if (inp && !spil) { inp.value = this.udkast || ""; if (fokus) this.fokus(); }
        }
        var inp2 = this.eSvar.querySelector("input");
        if (inp2 && !spil) inp2.classList.toggle("forkert", this.fejlIFelt && this.besked.kl === "skidt");
        /* Beskeden: hint, fejl eller det store groenne ✓ Rigtigt */
        var b = spil ? spil.besked() : this.besked, h = b.h, kl = b.kl;
        this.visTop(spil ? spil.topHTML() : "");
        if (loest) {
            kl = this.vistTrin ? "gul stor" : "god stor";
            if (t.type === "handling" && !t.erSvar) kl = "peger stor";
            h = '<span class="om-rigtigt">' + (t.type === "handling" && !t.erSvar ? "Opgaven er løst" : (this.vistTrin ? "Svaret" : "✓ Rigtigt")) + "</span>";
            if (bliv) {
                var o = this.opgave(), slut = af(t.slut, this.sim);
                var sidst = this.trinNr >= o.trin.length - 1 && (this.opt.bord ? this.alle() : (!o.frivillig && this.nr === this.sidsteObl())) && this.alle() && !this.opt.spilfane;
                var nObl = this.opg.filter(function (x) { return !x.frivillig; }).length;
                h += '<span class="om-forkl">' + rig(slut || "") + (sidst ? " <b>Du har klaret alle " + nObl + " opgaver.</b>" : "") + "</span>";
            }
        }
        var bk = "om-besked " + kl + (this.eBesked.classList.contains("ryst") ? " ryst" : "");
        if (this.eBesked.className !== bk) this.eBesked.className = bk;
        this.eBesked.hidden = !h;
        if (this._b !== h) { this.eBesked.innerHTML = h; this._b = h; }
        this.visKnapper();
    };

    /* Kortet paa bordet: vaelg en opgave i scenen, og gaa videre, naar fanen er klaret */
    P.visBord = function () {
        var b = this.opt.bord, klaret = this.klaret();
        this.kort.className = "scenekort om-kort opgave handling" + (this.kort.classList.contains("blink") ? " blink" : "");
        this.kort.hidden = false;
        this.kLuk.hidden = true;
        var ind = '<p class="sk-tekst"><span class="sk-chip">' + html(b.chip || "Vælg") + '</span><span class="sk-spm">' + rig(b.spm) + "</span></p>";
        if (this._ind !== ind) { this.eInd.innerHTML = ind; this._ind = ind; }
        if (this._sv !== "") { this.eSvar.innerHTML = ""; this._sv = ""; }
        this.visTop("");
        var h = klaret && b.klaret ? '<span class="om-forkl">' + rig(b.klaret) + "</span>" : "";
        var bk = "om-besked peger";
        if (this.eBesked.className !== bk) this.eBesked.className = bk;
        this.eBesked.hidden = !h;
        if (this._b !== h) { this.eBesked.innerHTML = h; this._b = h; }
        this.visKnapper();
    };

    P.svarHTML = function (t, loest) {
        var mig = this, h = "";
        if (t.type === "valg") {
            h = '<div class="sk-svar om-svar n' + t.svar.length + '">';
            (this.orden || t.svar.map(function (s, i) { return i; })).forEach(function (i) {
                var s = t.svar[i], kl = "sk-knap";
                if (mig.forkerte[i]) kl += " forkert";
                else if (loest && s.ok) kl += mig.vistTrin ? " svar-vist" : " rigtig";
                else if (loest) kl += " dim";
                else if (i === mig.valgt) kl += " valgt";
                h += '<button type="button" class="' + kl + '" data-nr="' + i + '"' + (loest || mig.forkerte[i] ? " disabled" : "") + "><span>" +
                    rig(af(s.t, mig.sim)) + "</span></button>";
            });
            return h + "</div>";
        }
        if (t.type === "felt") {
            var pre = rig(af(t.pre, this.sim)), enh = rig(af(t.enhed, this.sim));
            if (loest) return '<span class="om-felt ' + (this.vistTrin ? "svar" : "ok") + '"><span>' + pre + " <b>" + html(this.rettet) + "</b> " + enh + "</span></span>";
            return '<label class="om-felt"><span>' + pre + '</span><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="tal" aria-label="Svaret"><span>' + enh + "</span></label>";
        }
        return "";
    };

    P.visTop = function (h) {
        if (h && !this.eTop) { this.eTop = document.createElement("div"); this.eTop.className = "om-ark om-toplag"; this.lag.appendChild(this.eTop); }
        if (!this.eTop || this._top === h) return;
        this._top = h;
        this.eTop.innerHTML = h;
        this.eTop.hidden = !h;
    };

    P.visKnapper = function () {
        var t = this.trin(), trin = this.tilstand === "trin", bliv = this.tilstand === "bliv";
        var igen = this.igenTrin();
        this.seIgen.hidden = !igen;
        this.seIgen.disabled = this.sim.iGang();
        if (this.iSpil()) {
            var st = this.spil.knapTekst(), st2 = this.spil.knap2Tekst ? this.spil.knap2Tekst() : "";
            this.kHjaelp.hidden = this.kIndsend.hidden = true;
            this.kVidere.hidden = !st;
            this.kVidere.classList.remove("venter");
            if (this.kVidere.textContent !== st) this.kVidere.textContent = st;
            this.kAnden.hidden = !st2;
            if (this.kAnden.textContent !== st2) this.kAnden.textContent = st2;
            this.eKnapper.hidden = !st && !st2;
            return;
        }
        this.kAnden.hidden = true;
        if (this.tilstand === "bord") {
            var vt = this.opt.naeste ? "Videre til " + this.opt.naeste.navn + " →" : "";
            this.kHjaelp.hidden = this.kIndsend.hidden = true;
            this.kVidere.hidden = !(this.klaret() && vt);
            this.kVidere.classList.remove("venter");
            if (this.kVidere.textContent !== vt) this.kVidere.textContent = vt;
            this.eKnapper.hidden = this.kVidere.hidden;
            return;
        }
        this.kHjaelp.hidden = !trin;
        this.kIndsend.hidden = !trin || (t && t.type === "handling");
        var sidst = false, tekst = "Næste →";
        if (bliv) {
            var o = this.opgave();
            if (this.trinNr >= o.trin.length - 1) {
                tekst = "Næste opgave →";
                if (this.opt.bord && this.bordAktiv() && !this.alle()) tekst = this.opt.bord.knap || "Til bordet →";
                if ((this.opt.bord ? true : (o.frivillig || this.nr >= this.sidsteObl())) && this.alle()) {
                    sidst = true;
                    tekst = this.opt.naeste ? "Videre til " + this.opt.naeste.navn + " →" : (this.opt.fri ? "Fri leg →" : "");
                    /* Ekstraopgaverne (R14): en knap mere ved siden af Videre */
                    var ek = this.opt.bord ? -1 : this.naesteEkstra();
                    if (ek >= 0) {
                        var kt2 = this.opg[ek].knap || "Ekstraopgave →";
                        this.kAnden.hidden = false;
                        if (this.kAnden.textContent !== kt2) this.kAnden.textContent = kt2;
                        this.kAnden.classList.toggle("venter", this.sim.iGang());
                    }
                }
            }
        }
        if (this.erFri() && this.friAlle && this.opt.naeste) tekst = "Videre til " + this.opt.naeste.navn + " →";
        this.kVidere.hidden = !((bliv && tekst) || (this.erFri() && this.friAlle && this.opt.naeste));
        if (this.kVidere.textContent !== tekst) this.kVidere.textContent = tekst;
        var iGang = bliv && this.sim.iGang();
        this.kVidere.classList.toggle("venter", iGang);
        if (trin) {
            var n = (af(t.hint, this.sim) || []).length;
            var kt = this.hjaelp === 0 ? "Giv et hint" : (this.hjaelp < n ? "Næste hint (" + (this.hjaelp + 1) + " af " + n + ")" : "Vis svaret");
            if (this.kHjaelp.textContent !== kt) this.kHjaelp.textContent = kt;
            this.kHjaelp.className = "knap hjaelp" + (this.hjaelp >= n ? " svar" : "") + (this.peger ? " peg" : "");
            this.kHjaelp.disabled = this.vistTrin;
            var kan = this.klar();
            this.kIndsend.className = "knap indsend " + (kan ? "klar" : "ikke-klar");
            this.kIndsend.setAttribute("aria-disabled", kan ? "false" : "true");
        }
        this.eKnapper.hidden = this.erFri() && this.kVidere.hidden;
        void sidst;
    };

    P.fokus = function () {
        if (this.tilstand !== "trin" || !this.fane.classList.contains("aktiv") || document.querySelector(".overlay.vis") ||
            (NK.Rundvisning && NK.Rundvisning.aktiv && NK.Rundvisning.aktiv())) return;
        var inp = this.eSvar.querySelector("input:not(.om-navnefelt)");
        if (inp) try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
    };

    P.enter = function () {
        if (this.tilstand === "bord") { this.videre(); return; }
        if (this.tilstand === "bliv" || (this.iSpil() && this.spil.knapTekst())) this.videre();
        else if (this.tilstand === "trin" && this.trin().type !== "handling" && this.trin().type !== "spil") this.indsend();
    };
    P.nulstil = function () { this.forfra(); };

    /* ----- Det, der maa bruges nu (R20) ----------------------------------------- */
    P.tillad = function (id) {
        if (!id) return false;
        if (this.erFri()) return true;
        if (this.tilstand === "bord") return !!this.sim.bordNr && this.sim.bordNr(id) >= 0;
        var t = this.trin();
        if (this.iSpil()) return this.spil.fase === "spil" && this.spil.s.tillad.indexOf(id) >= 0;
        if (this.tilstand !== "trin" || !t || t.type !== "handling" || this.vistTrin || t.maal(this.sim)) return false;
        var el = af(t.el, this.sim), liste = af(t.tillad, this.sim) || (Array.isArray(el) ? el : [el]);
        return liste.indexOf(id) >= 0;
    };

    P.opfordring = function () {
        var t = this.trin();
        if (this.tilstand !== "trin" || !t || t.type !== "handling" || this.sim.iGang() || this.vistTrin || t.maal(this.sim)) return null;
        var el = af(t.el, this.sim);
        if (!el) return null;
        var id = Array.isArray(el) ? el[0] : el;
        return { id: id, tekst: this.brugt[id] ? "" : (af(t.boble, this.sim) || "Klik") };
    };

    /* ----- Musen ---------------------------------------------------------------------- */
    P.punkt = function (e) {
        var r = this.canvas.getBoundingClientRect(), z = window.NK_SKALA || 1;
        var x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z;
        return { x: (x - this.x0) / this.k, y: (y - this.y0) / this.k };
    };

    /* Et klik paa boblen "Klik" eller inden for den gule ramme taeller som et klik paa
       tingen (Niels 5. dec. 2026: "når der er klik-elementer, så skal et klik på selve
       klikteksten også tælle"). Ikke for ting, der traekkes: Dem griber man selv. */
    P.hvadHer = function (pt) {
        var id = this.sim.hvad(pt), o = this.oKasser;
        if (this.tillad(id) || !o || !this.tillad(o.id)) return id;
        if (this.sim.traekkes && this.sim.traekkes(o.id)) return id;
        for (var i = 0; i < o.k.length; i++) {
            var q = o.k[i];
            if (pt.x >= q.x && pt.x <= q.x + q.b && pt.y >= q.y && pt.y <= q.y + q.h) return o.id;
        }
        return id;
    };

    P.kobl = function () {
        var mig = this, c = this.canvas;
        this.greb = null;
        c.addEventListener("pointermove", function (e) {
            var pt = mig.punkt(e);
            if (mig.greb) { mig.sim.flyt(mig.greb, pt); return; }
            var id = mig.hvadHer(pt), ok = mig.tillad(id) && !mig.sim.iGang();
            mig.over = ok ? id : null;
            c.style.cursor = ok ? (mig.sim.traekkes && mig.sim.traekkes(id) ? "grab" : "pointer") : "default";
        });
        c.addEventListener("pointerleave", function () { mig.over = null; });
        c.addEventListener("pointerdown", function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            var pt = mig.punkt(e), id = mig.hvadHer(pt);
            if (mig.sim.iGang() || mig.tilstand === "film") return;
            if (!mig.tillad(id)) {
                if ((mig.tilstand === "trin" && !mig.iSpil()) || mig.tilstand === "bliv" || mig.tilstand === "bord") mig.blink();
                return;
            }
            if (mig.tilstand === "bord") { mig.aabn(mig.sim.bordNr(id)); e.preventDefault(); return; }
            mig.brugt[id] = true;
            if (mig.besked.kl === "skidt") mig.sig("", "");
            if (mig.sim.traekkes && mig.sim.traekkes(id)) {
                mig.greb = id;
                mig.sim.grib(id, pt);
                try { c.setPointerCapture(e.pointerId); } catch (x) { /* ingen capture */ }
            } else {
                var tr = mig.trin();
                if (tr && tr.klik) tr.klik(mig.sim, id);
                else mig.sim.klik(id, pt);
            }
            e.preventDefault();
        });
        function slip(e) {
            if (!mig.greb) return;
            var id = mig.greb;
            mig.greb = null;
            mig.sim.slip(id, mig.punkt(e));
        }
        c.addEventListener("pointerup", slip);
        c.addEventListener("pointercancel", slip);
    };

    /* Hvor et HTML-element i laget staar, i scenens faste maal */
    P.domSted = function (e) {
        if (!e) return null;
        var z = (window.NK_SKALA || 1) * this.k, l = this.lag.getBoundingClientRect(), r = e.getBoundingClientRect();
        return { x: (r.left - l.left) / z, y: (r.top - l.top) / z, b: r.width / z, h: r.height / z };
    };

    /* Et svar, scenen selv bedoemmer (R9: traek bedoemmes, naar det slippes) */
    P.sceneFejl = function (tekst) { if (this.tilstand === "trin") this.fejl(tekst); };

    /* ----- Flyveren ----------------------------------------------------------------- */
    P.fjernFlyver = function () {
        if (this.eFlyver && this.eFlyver.parentNode) this.eFlyver.parentNode.removeChild(this.eFlyver);
        this.eFlyver = null;
    };

    P.startFlyver = function (fra, sted, t) {
        var z = window.NK_SKALA || 1, s = this.scene.getBoundingClientRect(), r = fra.getBoundingClientRect();
        var e = document.createElement("div");
        e.className = "om-flyver";
        e.innerHTML = t.type === "felt" ? html(this.rettet) + " " + rig(af(t.enhed, this.sim)) : rig(af(t.flyvTekst, this.sim) || af(t.svar[this.valgt].t, this.sim));
        this.scene.appendChild(e);
        this.eFlyver = e;
        this.flyver = {
            t: 0,
            x0: (r.left - s.left + r.width / 2) / z, y0: (r.top - s.top + r.height / 2) / z,
            x1: this.x0 + (sted.x + sted.b / 2) * this.k, y1: this.y0 + (sted.y + sted.h / 2) * this.k
        };
        this.placerFlyver();
    };

    P.placerFlyver = function () {
        var f = this.flyver, u = Math.min(1, f.t / FLYV);
        u = u * u * (3 - 2 * u);
        this.eFlyver.style.left = (f.x0 + (f.x1 - f.x0) * u) + "px";
        this.eFlyver.style.top = (f.y0 + (f.y1 - f.y0) * u) + "px";
    };

    /* ----- Layout og tegneloekke ----------------------------------------------------- */
    P.tilpas = function () {
        var z = window.NK_SKALA || 1, r = this.canvas.getBoundingClientRect();
        var b = Math.max(1, Math.round(r.width / z)), h = Math.max(1, Math.round(r.height / z));
        var dpr = (window.devicePixelRatio || 1) * z;
        if (b === this.b && h === this.h && dpr === this._dpr) return;
        this.b = b; this.h = h; this._dpr = dpr;
        this.canvas.width = Math.round(b * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.layout();
    };

    P.layout = function () {
        var smal = this.b < 760;
        /* Paa en stor skaerm foelger kortet med op i stoerrelse */
        var s = Math.max(1, Math.min(1.35, this.b / 1400, this.h / 740));
        this.kort.style.transform = s > 1 ? "translateX(-50%) scale(" + s.toFixed(3) + ")" : "";
        var zone = RAEKKE + (smal ? Math.max(KORT, this.kort.offsetHeight) : KORT * s) + 6;
        var fri = Math.max(120, this.h - zone - 6);
        this.k = Math.min((this.b - 16) / VB, fri / VH);
        this.x0 = (this.b - VB * this.k) / 2;
        this.y0 = zone + (fri - VH * this.k) * 0.55;
        this.lag.style.transform = "translate(" + this.x0 + "px," + this.y0 + "px) scale(" + this.k + ")";
        this.liste.classList.remove("kompakt");
        if (this.liste.scrollWidth > this.liste.clientWidth + 1) this.liste.classList.add("kompakt");
    };

    P.opdater = function (dt) {
        this.tid += dt;
        this.sim.opdater(dt);
        if (this.flyver) {
            this.flyver.t += dt;
            this.placerFlyver();
            if (this.flyver.t >= FLYV) { this.flyver = null; this.fjernFlyver(); this.efterFlyver(); }
            return;
        }
        if (this.tilstand === "film" && this.filmKoerer) {
            this.ur += dt;
            if (!this.sim.iGang() && this.ur >= 0.35) this.bliv();
            return;
        }
        var t = this.trin();
        if (this.igenNu && !this.sim.iGang()) {
            /* Filmen er vist igen: scenen staar, som spoergsmaalet bruger den */
            this.igenNu = false;
            if (this.tilstand === "trin" && t && t.start) t.start(this.sim);
        }
        if (this.iSpil()) { this.spil.opdater(dt); this.visKnapper(); }
        else if (this.tilstand === "trin" && t) {
            this.visKnapper();
            if (t.type === "handling") {
                if (t.maal(this.sim) && !this.sim.iGang()) {
                    this.ur += dt;
                    if (this.ur >= RO) {
                        if (t.erSvar) this.loest(this.vistTrin ? "svar" : "ok");
                        else this.handlingGjort();
                        return;
                    }
                } else this.ur = 0;
                this.vis();
            }
        } else if (this.tilstand === "bliv") this.visKnapper();
    };

    P.tegn = function () {
        var ctx = this.ctx, d = this._dpr || 1;
        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.clearRect(0, 0, this.b, this.h);
        var bordY = this.y0 + (this.sim.bordY || 372) * this.k;
        /* Rummet og bordet i hele bredden. Har animationen indlaest faelles/fotorum.js,
           er det fotoet af laboratoriet (19. dec. 2026). */
        if (!(window.NK.Fotorum && window.NK.Fotorum.tegn(ctx, this.b, this.h, bordY, this.k, this.sim.forkant ? this.y0 + this.sim.forkant * this.k : 0))) {
            var g = ctx.createLinearGradient(0, 0, 0, bordY);
            g.addColorStop(0, "#262833");
            g.addColorStop(1, "#1b1d24");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, this.b, bordY);
            ctx.fillStyle = "#2a2e37";
            ctx.fillRect(0, bordY, this.b, this.h - bordY);
            ctx.fillStyle = "#3b404c";
            ctx.fillRect(0, bordY, this.b, 10 * this.k);
            ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
            ctx.fillRect(0, bordY, this.b, 2);
        }
        ctx.save();
        ctx.translate(this.x0, this.y0);
        ctx.scale(this.k, this.k);
        this.sim.tegn(ctx, this.tid, this.over && this.tillad(this.over) && !this.sim.iGang() ? this.over : null);
        this.tegnOpfordring(ctx);
        ctx.restore();
    };

    function rundt(ctx, x, y, b, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + b, y, x + b, y + h, r);
        ctx.arcTo(x + b, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + b, y, r);
        ctx.closePath();
    }
    Motor.rundt = rundt;

    /* Den gule ramme om det, der skal bruges, og boblen med pil */
    P.tegnOpfordring = function (ctx) {
        this.oKasser = null;
        var o = this.opfordring();
        if (!o) return;
        var s = this.sim.sted(o.id);
        if (!s) return;
        var m = s.luft === undefined ? 6 : s.luft;
        /* Rammen og boblen kan klikkes som selve tingen (Niels 5. dec. 2026, R20) */
        this.oKasser = { id: o.id, k: [{ x: s.x - m, y: s.y - m, b: s.b + 2 * m, h: s.h + 2 * m }] };
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
        ctx.lineWidth = 3.5;
        rundt(ctx, s.x - m, s.y - m, s.b + 2 * m, s.h + 2 * m, 10);
        ctx.stroke();
        ctx.strokeStyle = "rgba(242, 197, 61, " + (0.22 + 0.16 * Math.sin(this.tid * 3)) + ")";
        ctx.lineWidth = 9;
        ctx.stroke();
        if (o.tekst) {
            var side = s.side || "over", hop = Math.sin(this.tid * 4) * 2.5;
            ctx.font = "600 17px Lexend, 'Segoe UI', sans-serif";
            var b = ctx.measureText(o.tekst).width + 26, h = 32, x, y;
            if (side === "hoejre") { x = s.x + s.b + m + 14 + hop; y = s.y + s.h / 2 - h / 2; }
            else if (side === "venstre") { x = s.x - m - 14 - b - hop; y = s.y + s.h / 2 - h / 2; }
            else if (side === "under") { x = s.x + s.b / 2 - b / 2; y = s.y + s.h + m + 13 + hop; }
            else { x = s.x + s.b / 2 - b / 2; y = s.y - m - 13 - h + hop; }
            x = Math.max(4, Math.min(VB - b - 4, x));
            ctx.fillStyle = "#ffdf6b";
            ctx.beginPath();
            if (side === "hoejre") { ctx.moveTo(x - 10, y + h / 2); ctx.lineTo(x + 2, y + 8); ctx.lineTo(x + 2, y + h - 8); }
            else if (side === "venstre") { ctx.moveTo(x + b + 10, y + h / 2); ctx.lineTo(x + b - 2, y + 8); ctx.lineTo(x + b - 2, y + h - 8); }
            else {
                var px = s.x + s.b / 2, py = side === "under" ? y - 10 : y + h + 10, q = side === "under" ? y + 2 : y + h - 2;
                ctx.moveTo(px, py); ctx.lineTo(px - 9, q); ctx.lineTo(px + 9, q);
            }
            ctx.closePath();
            ctx.fill();
            rundt(ctx, x, y, b, h, 8);
            ctx.fill();
            ctx.fillStyle = "#33290a";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(o.tekst, x + b / 2, y + h / 2 + 1);
            this.oKasser.k.push({ x: x - 12, y: y - 12, b: b + 24, h: h + 24 });
        }
        ctx.restore();
    };

    NK.Opgavemotor = Motor;
}());
