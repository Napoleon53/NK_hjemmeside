/* =====================================================================
   reaktor.js - lagerets flasker, kolben og tavlen

   Eleven laegger to stoffer i kolben (klik paa en flaske paa lageret eller
   traek den hen paa en plads), taender for svovlsyre (H⁺) og varme og
   trykker Start. Saa haeldes stofferne i, og NK.Kemi.reaktion afgoer,
   hvad der sker. Tavlen (js/morf.js) viser det med strukturformler.

     * Kan stofferne reagere, men mangler der H⁺ eller varme, sker der
       intet: blandingen bliver i kolben, til eleven har rettet det.
     * Kan de ikke reagere, haeldes blandingen ud.
     * Er der et produkt, kommer det paa lageret.

   Ejeren (js/fabrik.js) har lageret og faar besked om udfaldet:

     ejer.antal(id)            hvor mange portioner der er
     ejer.brug(id)             et stof haeldes i kolben (portion gange)
     ejer.nyt(stof)            et produkt kommer paa lageret (portion gange)
     ejer.maaTo()              true, naar der kan koeres med to portioner
     ejer.maaStarte()          false, naar ugens koersler er brugt
     ejer.udfald(u, fase)      fase "start" og "slut"
     ejer.lagerIds()           de stoffer, der skal staa en flaske af
     ejer.mangler(id)          eleven klikker paa et stof, der er sluppet op
     ejer.aendret()            pladserne eller kontakterne er aendret
     ejer.spaer()              true, naar kortet venter paa et tryk videre:
                               saa saetter et klik intet i gang (kortet blinker)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemi;

    /* Det gamle sprits maal (se kommentaren i sprites/reaktor.svg) */
    var GEO_SVG = {
        b: 200, h: 440,
        kolbe: { x: 100, y: 319, r: 61 },
        hals: { x0: 91, x1: 109, y0: 214, y1: 262 },
        koeler: { x: 100, y0: 10, y1: 196 },
        bad: { x0: 26, x1: 174, y0: 322, y1: 394 },
        plade: { x0: 18, x1: 182, y: 398 },
        lampe: { x: 40, y: 418, r: 4.5 }
    };

    var sprite = new Image();
    var spriteKlar = false;
    sprite.onload = function () { spriteKlar = true; };
    sprite.src = "sprites/reaktor.svg";

    /* ----- Figurrunde 4. dec. 2026: ChatGPT-figurerne i bil/ (som sc8.7) --------
       Apparatet (bil/apparat_e.webp), flaskerne paa lageret og i butikken
       (bil/flaske_*.webp) og butikkens facade (bil/butik.webp). Indtil et
       billede er hentet, bruges den gamle tegning: sprites/reaktor.svg og
       CSS-flaskerne. Naar flaskerne eller facaden er hentet, faar <body>
       klassen bil-flasker eller bil-butik, og css/stil.css skifter til dem. */
    var BIL = {};
    function bil(navn, klasse) {
        var b = BIL[navn];
        if (!b) {
            b = BIL[navn] = new Image();
            if (klasse) b.onload = function () { if (document.body) document.body.classList.add(klasse); };
            b.src = (/\//.test(navn) ? navn : "bil/" + navn) + ".webp?v=g3a";
        }
        return b;
    }
    function klar(im) { return !!im && im.complete && im.naturalWidth > 0; }
    /* Gen 3 (19. dec. 2026): apparatet og flaskerne er i fotostil (R27), sat sammen af
       estersyntese's og kittets fotos (foto/, lav_fabrik.py i animationsforslag/
       organisk_syntese-figurer). Gen 2's apparat_e og flaskerne i bil/ bruges ikke mere */
    var apparat = bil("foto/apparat_foto");
    /* Klassen kommer, naar den foerste flaske er hentet */
    bil("foto/flaske_orange", "bil-flasker");
    ["foto/flaske_groen", "foto/flaske_lilla", "foto/flaske_blaa", "foto/flaske_graa"].forEach(function (n) { bil(n); });
    bil("butik", "bil-butik");

    /* Apparatets maal, maalt i billedet af vaerktoej/proces.py (maal.json i
       ~/NK_Undervisning/animationsforslag/sb4.5-figurer/) og omregnet til en
       kasse paa samme hoejde (440) som det gamle sprite. Vaesken, vandet i
       badet, boblerne, dampen, draaberne, gloeden og lampen tegnes af koden
       inden i, bag og oven paa billedet efter disse tal.
         kolbe   kuglens midte og indre radius
         hals    halsens indre kanal (dampen begynder ved y1)
         koeler  det inderste roer: draaberne falder fra y0, kappens bund er y1
         bad     skaalens indervaegge x0-x1; kant og bund er midten af de to
                 ellipser (halv hoejde e), vandet staar ved y0; vaeg er
                 kolbens glas, som vandet holder sig fra
         plade   den keramiske plade, der gloeder
         lampe   den slukkede lampe paa fronten */
    /* Gen 3: fotoapparatet (rundkolbe i varmekappe, intet vandbad). Maalene er skrevet
       af lav_fabrik.py; tud er svalerens slangestudse */
    var GEO_BIL = {
        b: 222.6, h: 440,
        kolbe: { x: 120.0, y: 303.9, r: 69.0 },
        hals: { x0: 112.0, x1: 128.0, y0: 165.6, y1: 195.6 },
        koeler: { x: 120.0, y0: 61.7, y1: 133.7 },
        bad: null,
        plade: { x0: 37.7, x1: 202.3, y0: 354.9, y1: 361.9 },
        lampe: { x: 161.2, y: 400.1, r: 4.5 },
        tud: { x: 153.8, nedre: 124.1, oevre: 52.1 }
    };

    /* De maal, der gaelder lige nu: billedets, naar det er hentet */
    function geo() { return GEO_BIL && klar(apparat) ? GEO_BIL : GEO_SVG; }

    function Reaktor(navn, ejer) {
        this.navn = navn;
        this.ejer = ejer;
        this.plads = [null, null];
        this.iKolben = false;        /* blandingen er haeldt i og venter */
        this.bet = { hplus: false, varme: false };
        this.portion = 1;            /* portioner af hvert stof i kolben: 1 eller 2 */
        this.auto = false;           /* en reaktion koerer */
        this.niveau = 0;             /* vaeskens hoejde (0-1), blidt */
        this.niveauMaal = 0;
        this.farve = D.FARVER.klar;
        this.farveMaal = D.FARVER.klar;
        this.dele = [];              /* partikler */
        this.draaber = [];
        this.koger = 0;
        this.tid = 0;
        this.el = {
            hylde: this.$("hylde"), p0: this.$("plads0"), p1: this.$("plads1"),
            hplus: this.$("hplus"), varme: this.$("varme"), start: this.$("start"), toem: this.$("toem"),
            portioner: this.$("portioner"), kolbe: this.$("kolbe"), tavle: this.$("tavle"), reaktor: this.$("reaktor")
        };
        this.L = new NK.Laerred(this.el.kolbe);
        this.tavle = new NK.Tavlen(this.el.tavle);
        this.bind();
        this.visPladser();
        this.visKontakter();
    }

    var P = Reaktor.prototype;

    P.$ = function (id) { return NK.el(this.navn + "-" + id); };

    /* ----- Knapperne ----------------------------------------------------------- */
    P.bind = function () {
        var mig = this;
        [this.el.p0, this.el.p1].forEach(function (e, i) {
            e.addEventListener("click", function () { mig.klikPlads(i); });
        });
        this.el.hplus.addEventListener("click", function () { mig.skift("hplus"); });
        this.el.varme.addEventListener("click", function () { mig.skift("varme"); });
        [].forEach.call(this.el.portioner.querySelectorAll("button"), function (b) {
            b.addEventListener("click", function () { mig.vaelgPortion(+b.getAttribute("data-n")); });
        });
        this.el.start.addEventListener("click", function () { mig.start(); });
        this.el.toem.addEventListener("click", function () { mig.toem(true); });
        /* Et klik paa tavlen under en reaktion springer animationen over */
        this.el.tavle.addEventListener("click", function () {
            if (!mig.auto || !mig.tavle.plan) return;
            mig.tavle.t = Math.max(mig.tavle.t, mig.tavle.plan.varighed);
            if (mig.ventFn) mig.ventT = Math.min(mig.ventT, 0.05);
        });
        this.koblTraek();
    };

    P.skift = function (k) {
        if (this.auto) return;
        if (this.ejer.spaer && this.ejer.spaer()) return;
        this.bet[k] = !this.bet[k];
        if (k === "hplus" && this.bet.hplus && this.niveau > 0.05) this.draabe("#f5dd8a");
        this.visKontakter();
        this.ejer.aendret();
    };

    P.saetBet = function (hplus, varme) {
        this.bet.hplus = !!hplus;
        this.bet.varme = !!varme;
        this.visKontakter();
    };

    /* ----- Portionerne: et eller to af hvert stof i samme koersel --------------- */
    P.vaelgPortion = function (n) {
        if (this.auto || n === this.portion) return;
        if (this.ejer.spaer && this.ejer.spaer()) return;
        if (this.iKolben) {
            this.ejer.besked("Stofferne er hældt i kolben. Tryk Start, eller tøm kolben.", "kort");
            return;
        }
        var foer = this.portion, mig = this;
        this.portion = n;
        var mangler = this.plads.filter(function (id) { return id && mig.ejer.antal(id) < mig.reserveret(id); })[0];
        if (mangler) {
            this.ejer.mangler(mangler);
            this.portion = foer;
            return;
        }
        this.saetPortion(n);
        this.ejer.aendret();
    };

    P.saetPortion = function (n) {
        this.portion = n;
        this.visPortion();
        this.visPladser();
        this.visAntal();
    };

    P.visPortion = function () {
        var mig = this;
        this.el.portioner.hidden = !this.ejer.maaTo();
        [].forEach.call(this.el.portioner.querySelectorAll("button"), function (b) {
            var til = +b.getAttribute("data-n") === mig.portion;
            b.classList.toggle("til", til);
            b.setAttribute("aria-pressed", til ? "true" : "false");
        });
    };

    P.visKontakter = function () {
        var mig = this;
        ["hplus", "varme"].forEach(function (k) {
            var e = mig.el[k];
            e.classList.toggle("til", mig.bet[k]);
            e.setAttribute("aria-pressed", mig.bet[k] ? "true" : "false");
        });
    };

    /* ----- Lageret ---------------------------------------------------------------
       Én flaske pr. stof, eleven har. Fanen bestemmer raekkefoelgen. */
    P.bygHylde = function () {
        var mig = this, h = this.el.hylde;
        h.innerHTML = "";
        this.kort = {};
        var ids = this.ejer.lagerIds();
        if (!ids.length) h.innerHTML = '<p class="hylde-tom">Lageret er tomt. Køb stoffer i butikken.</p>';
        ids.forEach(function (id) {
            var s = K.stof(id);
            if (!s) return;
            var f = document.createElement("button");
            f.type = "button";
            f.className = "flaske k-" + s.klasse;
            f.setAttribute("data-id", id);
            f.title = "Læg " + s.navn + " i kolben";
            /* fl-bil er ChatGPT-flasken (css/stil.css, klassen bil-flasker) */
            f.innerHTML = '<span class="fl-prop"></span><span class="fl-bil" aria-hidden="true"></span><span class="fl-krop">' +
                '<span class="sk-navn">' + NK.html(s.navn) + "</span>" +
                '<span class="sk-formel">' + NK.html(s.formel || "") + "</span></span>" +
                '<span class="sk-antal" hidden></span>';
            h.appendChild(f);
            mig.koblKort(f, id);
            mig.kort[id] = f;
        });
        this.visAntal();
    };

    P.visAntal = function () {
        var mig = this;
        Object.keys(this.kort || {}).forEach(function (id) {
            var k = mig.kort[id];
            var n = mig.ejer.antal(id);
            var fri = n - mig.reserveret(id);
            var e = k.querySelector(".sk-antal");
            if (n === Infinity || n <= 0) e.hidden = true;
            else { e.hidden = false; e.textContent = String(n); }
            k.classList.toggle("tom", n !== Infinity && fri <= 0);
            k.classList.toggle("valgt", mig.plads.indexOf(id) >= 0);
        });
    };

    P.reserveret = function (id) {
        if (this.iKolben) return 0;
        return ((this.plads[0] === id ? 1 : 0) + (this.plads[1] === id ? 1 : 0)) * this.portion;
    };

    P.blink = function (id) {
        var k = this.kort && this.kort[id];
        if (!k) return;
        k.classList.remove("ny");
        void k.offsetWidth;
        k.classList.add("ny");
    };

    /* ----- Pladserne ------------------------------------------------------------- */
    P.laeg = function (id, i) {
        if (this.auto) return false;
        if (this.ejer.spaer && this.ejer.spaer()) return false;
        var s = K.stof(id);
        if (this.iKolben) {
            this.ejer.besked("Kolben er i brug. Tryk Start, eller tøm kolben først.", "kort");
            return false;
        }
        var n = this.ejer.antal(id);
        if (n !== Infinity && n - this.reserveret(id) < this.portion) {
            this.ejer.mangler(id);
            return false;
        }
        if (i === undefined || i === null) i = this.plads[0] === null ? 0 : (this.plads[1] === null ? 1 : -1);
        if (i < 0) {
            this.ejer.besked("Der er kun plads til to stoffer. Klik på en plads for at tage stoffet af igen.", "kort");
            return false;
        }
        this.plads[i] = id;
        this.efterPlads();
        return !!s;
    };

    P.klikPlads = function (i) {
        if (this.auto) return;
        if (this.ejer.spaer && this.ejer.spaer()) return;
        if (this.iKolben) {
            this.ejer.besked("Stofferne er hældt i kolben. Tryk Start, eller tøm kolben.", "kort");
            return;
        }
        if (this.plads[i] === null) {
            this.ejer.besked("Klik på en flaske på lageret, eller træk den herhen.", "kort");
            return;
        }
        this.plads[i] = null;
        this.efterPlads();
    };

    /* Pladserne er aendret: tavlen viser, hvad der er i kolben */
    P.efterPlads = function (stille) {
        this.visPladser();
        this.visAntal();
        if (stille) return;
        var a = this.plads[0], b = this.plads[1];
        if (a || b) this.tavle.vis({ type: "foer", a: K.stof(a || b), b: a && b ? K.stof(b) : null });
        else this.tavle.vis({ type: "tom" });
        this.ejer.aendret();
    };

    P.visPladser = function () {
        var mig = this;
        [this.el.p0, this.el.p1].forEach(function (e, i) {
            var id = mig.plads[i];
            var s = id ? K.stof(id) : null;
            e.classList.toggle("fyldt", !!s);
            e.classList.toggle("ikolben", !!s && mig.iKolben);
            e.className = e.className.replace(/\bk-\S+/g, "").trim() + (s ? " k-" + s.klasse : "");
            if (s) {
                e.innerHTML = '<span class="pl-navn">' + NK.html(s.navn) + '</span><span class="pl-formel">' +
                    NK.html(s.formel || "") + "</span>" + (mig.iKolben || mig.portion > 1 ? '<span class="pl-note">' + (mig.portion > 1 ? mig.portion + " portioner" : "") +
                        (mig.iKolben ? (mig.portion > 1 ? " " : "") + "i kolben" : "") + "</span>" : "");
            } else {
                e.innerHTML = '<span class="pl-tom">+</span><span class="pl-note">Stof ' + (i + 1) + "</span>";
            }
        });
        this.el.toem.hidden = !this.iKolben;
        this.el.start.disabled = this.auto;
    };

    /* Tom kolben: blandingen haeldes ud */
    P.toem = function (afEleven) {
        if (this.auto) return;
        if (afEleven && this.ejer.spaer && this.ejer.spaer()) return;
        var var_ = this.iKolben;
        this.plads = [null, null];
        this.iKolben = false;
        this.niveauMaal = 0;
        this.farveMaal = D.FARVER.klar;
        this.efterPlads(!afEleven);
        if (afEleven && var_) this.ejer.besked("Kolben er tømt. Blandingen er hældt ud.", "kort");
    };

    /* Ryd alt (Start forfra) */
    P.nulstil = function () {
        this.auto = false;
        this.plads = [null, null];
        this.iKolben = false;
        this.niveau = this.niveauMaal = 0;
        this.farve = this.farveMaal = D.FARVER.klar;
        this.dele = [];
        this.draaber = [];
        this.koger = 0;
        this.visPladser();
        this.visAntal();
        this.tavle.vis({ type: "tom" });
    };

    /* ----- Start ----------------------------------------------------------------- */
    P.udfaldNu = function () {
        return K.reaktion(this.plads[0], this.plads[1], this.bet);
    };

    P.start = function () {
        if (this.auto) return;
        if (this.ejer.spaer && this.ejer.spaer()) return;
        var u = this.udfaldNu();
        if (u.slags === "tom" || u.slags === "en") {
            this.ejer.udfald(u, "start");
            return;
        }
        if (this.ejer.maaStarte && !this.ejer.maaStarte()) return;
        var mig = this;
        this.auto = true;
        this.el.start.disabled = true;
        var haeld = !this.iKolben;
        if (haeld) {
            this.ejer.brug(this.plads[0]);
            this.ejer.brug(this.plads[1]);
            this.iKolben = true;
            this.haeldI();
        }
        this.visPladser();
        this.visAntal();
        this.vent(haeld ? 0.9 : 0.15, function () { mig.reager(u); });
    };

    /* Smaa ventetider, der foelger tegneloekken (og virker i selvtesten) */
    P.vent = function (sek, fn) {
        this.ventT = sek;
        this.ventFn = fn;
    };

    P.haeldI = function () {
        var mig = this;
        var harOx = this.plads.indexOf("permanganat") >= 0;
        this.farveMaal = harOx ? D.FARVER.permanganat : D.FARVER.klar;
        [0, 1].forEach(function (i) {
            var s = K.stof(mig.plads[i]);
            mig.draabe(s && s.klasse === "ox" ? "#b04fd0" : "#cfe6f7", i * 0.25);
        });
        this.niveauMaal = 0.62;
    };

    P.draabe = function (farve, forsinkelse) {
        this.draaber.push({ y: geo().koeler.y0, v: 0, farve: farve, vent: forsinkelse || 0 });
    };

    P.reager = function (u) {
        var mig = this;
        this.tavle.vis({ type: "udfald", udfald: u });
        this.ejer.udfald(u, "start");
        var sker = u.mulig && !u.mangler.length;
        if (!u.mulig) {
            /* haeldes ud */
            this.vent(1.6, function () {
                mig.auto = false;
                mig.toem(false);
                mig.ejer.udfald(u, "slut");
            });
            return;
        }
        if (!sker) {
            this.auto = false;
            this.visPladser();
            this.ejer.udfald(u, "slut");
            return;
        }
        /* Reaktionen koerer: kog, tilbagesvaling og tavlen */
        this.koger = 1;
        this.tavle.tilpas();
        this.tavle.byg();
        var varighed = this.tavle.plan ? this.tavle.plan.varighed : 3;
        this.vent(Math.max(2.5, varighed), function () { mig.slut(u); });
        if (u.slags === "oxidation" || u.slags === "co2") this.farveSkift = { t: 0, til: D.FARVER.mangan };
    };

    P.slut = function (u) {
        this.koger = 0;
        this.auto = false;
        this.iKolben = false;
        this.plads = [null, null];
        if (u.produkt) {
            this.ejer.nyt(u.produkt);
        }
        this.niveauMaal = 0;
        this.visPladser();
        this.visAntal();
        if (u.produkt) this.blink(u.produkt.id);
        this.ejer.udfald(u, "slut");
        /* To portioner er et nyt valg i hver koersel */
        this.saetPortion(1);
    };

    /* Spring en igangvaerende reaktion til slutningen (selvtesten) */
    P.spring = function () {
        var n = 0;
        while ((this.ventFn || this.auto) && n++ < 20) {
            this.ventT = 0;
            this.tavle.spring();
            this.opdater(0.016);
        }
        this.tavle.spring();
    };

    /* ----- Traek fra lageret --------------------------------------------------------- */
    P.koblKort = function (knap, id) {
        var mig = this;
        knap.addEventListener("pointerdown", function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            mig.traek = { id: id, x: e.clientX, y: e.clientY, i: false, knap: knap };
        });
        knap.addEventListener("click", function () {
            if (mig.sidstTrukket) { mig.sidstTrukket = false; return; }
            mig.laeg(id, null);
        });
    };

    P.koblTraek = function () {
        var mig = this;
        document.addEventListener("pointermove", function (e) {
            var t = mig.traek;
            if (!t) return;
            if (!t.i && Math.abs(e.clientX - t.x) + Math.abs(e.clientY - t.y) > 7) {
                t.i = true;
                var s = K.stof(t.id);
                var g = document.createElement("div");
                g.className = "traek-spoegelse k-" + s.klasse;
                g.innerHTML = '<span class="sk-navn">' + NK.html(s.navn) + '</span><span class="sk-formel">' + NK.html(s.formel || "") + "</span>";
                document.body.appendChild(g);
                t.g = g;
                mig.el.reaktor.classList.add("modtager");
            }
            if (t.i) {
                t.g.style.left = (e.clientX + 10) + "px";
                t.g.style.top = (e.clientY + 6) + "px";
                var over = mig.pladsUnder(e.clientX, e.clientY);
                mig.el.p0.classList.toggle("over", over === 0);
                mig.el.p1.classList.toggle("over", over === 1);
            }
        });
        function slip(e) {
            var t = mig.traek;
            mig.traek = null;
            if (!t || !t.i) return;
            mig.sidstTrukket = true;
            setTimeout(function () { mig.sidstTrukket = false; }, 0);
            if (t.g && t.g.parentNode) t.g.parentNode.removeChild(t.g);
            mig.el.reaktor.classList.remove("modtager");
            mig.el.p0.classList.remove("over");
            mig.el.p1.classList.remove("over");
            var i = mig.pladsUnder(e.clientX, e.clientY);
            if (i === null && mig.overReaktor(e.clientX, e.clientY)) i = mig.plads[0] === null ? 0 : (mig.plads[1] === null ? 1 : null);
            if (i !== null) mig.laeg(t.id, i);
        }
        document.addEventListener("pointerup", slip);
        document.addEventListener("pointercancel", function () {
            var t = mig.traek;
            mig.traek = null;
            if (t && t.g && t.g.parentNode) t.g.parentNode.removeChild(t.g);
            mig.el.reaktor.classList.remove("modtager");
        });
    };

    function inde(el, x, y) {
        var r = el.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }

    P.pladsUnder = function (x, y) {
        if (inde(this.el.p0, x, y)) return 0;
        if (inde(this.el.p1, x, y)) return 1;
        return null;
    };

    P.overReaktor = function (x, y) { return inde(this.el.reaktor, x, y); };

    /* ----- Tegneloekken ----------------------------------------------------------------- */
    P.tilpas = function () {
        this.L.tilpas();
        this.tavle.tilpas();
    };

    P.opdater = function (dt) {
        this.tid += dt;
        if (this.ventFn) {
            this.ventT -= dt;
            if (this.ventT <= 0) {
                var fn = this.ventFn;
                this.ventFn = null;
                fn();
            }
        }
        this.niveau = NK.mod(this.niveau, this.niveauMaal, 2.2, dt);
        if (this.farveSkift && this.koger) {
            this.farveSkift.t += dt;
            if (this.farveSkift.t > 1.2) { this.farveMaal = this.farveSkift.til; this.farveSkift = null; }
        }
        if (!this.koger && !this.iKolben && this.niveauMaal === 0 && this.niveau < 0.02) this.farveMaal = D.FARVER.klar;
        this.farve = this.farveMaal;
        this.tavle.opdater(dt);

        /* Draaberne falder ned gennem koeleren */
        var GEO = geo();
        var bund = GEO.kolbe.y + GEO.kolbe.r - this.niveau * GEO.kolbe.r * 1.6;
        this.draaber = this.draaber.filter(function (d) {
            if (d.vent > 0) { d.vent -= dt; return true; }
            d.v += 900 * dt;
            d.y += d.v * dt;
            return d.y < bund;
        });

        /* Bobler og damp, naar det koger */
        var varmt = this.bet.varme && this.niveau > 0.1;
        var rate = this.koger ? 26 : (varmt ? 8 : 0);
        this.boble = (this.boble || 0) + rate * dt;
        while (this.boble >= 1) {
            this.boble -= 1;
            var r = GEO.kolbe.r * 0.75;
            this.dele.push({ type: "boble", x: GEO.kolbe.x + NK.r(-r, r), y: GEO.kolbe.y + GEO.kolbe.r * 0.8, v: NK.r(40, 80), liv: 1, r: NK.r(1.5, 3.5) });
            if (this.koger && Math.random() < 0.45) {
                this.dele.push({ type: "damp", x: GEO.kolbe.x + NK.r(-5, 5), y: GEO.hals.y1, v: NK.r(35, 60), liv: 1 });
            }
        }
        var top = GEO.kolbe.y + GEO.kolbe.r - this.niveau * GEO.kolbe.r * 1.6;
        this.dele = this.dele.filter(function (p) {
            if (p.type === "boble") { p.y -= p.v * dt; return p.y > top + 2; }
            if (p.type === "damp") {
                p.y -= p.v * dt;
                p.liv -= dt * 0.45;
                if (p.y < GEO.koeler.y1 - 70 || p.liv <= 0) return false;
                return true;
            }
            return false;
        });
        /* Tilbagesvalingen: draaber fra koeleren */
        if (this.koger) {
            this.svaler = (this.svaler || 0) + dt * 3;
            while (this.svaler >= 1) { this.svaler -= 1; this.draabe("rgba(200,230,250,0.9)"); }
        }
    };

    P.tegn = function () {
        var L = this.L, ctx = L.ctx, W = L.b, H = L.h;
        ctx.clearRect(0, 0, W, H);
        var GEO = geo(), med = GEO === GEO_BIL;   /* med = ChatGPT-apparatet */
        var k = Math.min(W / GEO.b, H / GEO.h);
        var x0 = (W - GEO.b * k) / 2, y0 = H - GEO.h * k;
        ctx.save();
        ctx.translate(x0, y0);
        ctx.scale(k, k);

        /* Vandbadet: vandet i skaalen, uden om kolben */
        var bad = GEO.bad, kb = GEO.kolbe;
        ctx.fillStyle = this.bet.varme ? "rgba(140, 190, 230, 0.26)" : "rgba(120, 180, 230, 0.18)";
        ctx.beginPath();
        if (!bad) {
            /* Fotoapparatet har intet vandbad: kolben staar i varmekappen */
        } else if (med) {
            /* Skaalen er set lidt oppefra: vandets overflade og skaalens bund
               er ellipser. Vandet fylder bag overfladen, ned ad vaeggen og langs
               bundens forkant, men ikke inde i kolben (klippet vaek) */
            var bx = (bad.x0 + bad.x1) / 2, brx = (bad.x1 - bad.x0) / 2;
            ctx.save();
            ctx.rect(0, 0, GEO.b, GEO.h);
            ctx.moveTo(kb.x + kb.r + bad.vaeg, kb.y);
            ctx.arc(kb.x, kb.y, kb.r + bad.vaeg, 0, Math.PI * 2, true);
            ctx.clip("evenodd");
            ctx.beginPath();
            ctx.ellipse(bx, bad.y0, brx, bad.e, 0, Math.PI, Math.PI * 2);
            ctx.lineTo(bad.x1, bad.bund);
            ctx.ellipse(bx, bad.bund, brx, bad.e, 0, 0, Math.PI);
            ctx.closePath();
            ctx.fill();
            /* Overfladen lidt lysere */
            ctx.beginPath();
            ctx.ellipse(bx, bad.y0, brx, bad.e, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(200, 230, 250, 0.14)";
            ctx.fill();
            ctx.restore();
        } else {
            ctx.rect(bad.x0, bad.y0, bad.x1 - bad.x0, bad.y1 - bad.y0);
            ctx.arc(GEO.kolbe.x, GEO.kolbe.y, GEO.kolbe.r + 3, 0, Math.PI * 2, true);
            ctx.fill("evenodd");
        }

        /* Vaesken i kolben */
        if (this.niveau > 0.01) {
            var top = kb.y + kb.r - this.niveau * kb.r * 1.6;
            ctx.save();
            ctx.beginPath();
            ctx.arc(kb.x, kb.y, kb.r, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = this.farve;
            ctx.fillRect(kb.x - kb.r, top, kb.r * 2, kb.y + kb.r - top);
            ctx.fillStyle = "rgba(255,255,255,0.25)";
            ctx.fillRect(kb.x - kb.r, top, kb.r * 2, 1.5);
            this.dele.forEach(function (p) {
                if (p.type !== "boble") return;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(255,255,255,0.55)";
                ctx.lineWidth = 1;
                ctx.stroke();
            });
            if (this.bet.hplus) {
                ctx.font = "700 15px 'Segoe UI', sans-serif";
                ctx.textAlign = "center";
                ctx.fillStyle = "rgba(245, 221, 138, 0.9)";
                ctx.fillText("H⁺", kb.x + kb.r * 0.45, kb.y + kb.r * 0.62);
            }
            ctx.restore();
        }

        /* Dampen i halsen og koeleren */
        this.dele.forEach(function (p) {
            if (p.type !== "damp") return;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(230, 240, 250," + (0.35 * p.liv).toFixed(3) + ")";
            ctx.fill();
        });

        /* Varmepladen gloeder (den gamle tegning: bag spritet) */
        if (this.bet.varme && !med) {
            var pl = GEO.plade;
            var g = ctx.createLinearGradient(0, pl.y - 8, 0, pl.y + 4);
            g.addColorStop(0, "rgba(255, 110, 40, 0)");
            g.addColorStop(1, "rgba(255, 110, 40, 0.55)");
            ctx.fillStyle = g;
            ctx.fillRect(pl.x0, pl.y - 8, pl.x1 - pl.x0, 12);
        }

        /* Med ChatGPT-apparatet falder draaberne bag glasset, saa slibningen og
           klemmen daekker dem som i virkeligheden */
        if (med) this.tegnDraaber(ctx, GEO);

        if (med) {
            ctx.drawImage(apparat, 0, 0, GEO.b, GEO.h);
            if (GEO.tud) this.tegnSlanger(ctx, GEO);
            if (this.bet.varme) this.tegnVarme(ctx, GEO);
        } else if (spriteKlar) ctx.drawImage(sprite, 0, 0, GEO.b, GEO.h);
        else {
            ctx.strokeStyle = "rgba(230,243,251,0.8)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(kb.x, kb.y, kb.r + 3, 0, Math.PI * 2);
            ctx.stroke();
        }

        /* Lampen paa pladen (i ChatGPT-apparatet tegnes den kun, naar den lyser) */
        var la = GEO.lampe;
        if (med && GEO.tud) {
            /* Varmekappens lampe er taendt paa fotoet: slukket daempes den */
            ctx.beginPath();
            ctx.arc(la.x, la.y, la.r + 0.6, 0, Math.PI * 2);
            ctx.fillStyle = this.bet.varme ? "rgba(255, 150, 40, 0.55)" : "rgba(38, 40, 46, 0.82)";
            ctx.fill();
        } else if (!med || this.bet.varme) {
            ctx.beginPath();
            ctx.arc(la.x, la.y, la.r, 0, Math.PI * 2);
            ctx.fillStyle = this.bet.varme ? "#ff5a3c" : "#3a3f4a";
            ctx.fill();
            if (med) {
                ctx.beginPath();
                ctx.arc(la.x - la.r * 0.3, la.y - la.r * 0.35, la.r * 0.35, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(255, 220, 200, 0.8)";
                ctx.fill();
            }
        }

        /* Draaberne */
        if (!med) this.tegnDraaber(ctx, GEO);
        ctx.restore();

        this.tavle.tegn();
    };

    /* Varmepladen gloeder: oven paa ChatGPT-apparatet, paa den keramiske
       plade under skaalen og som et svagt varmt skaer lige over den */
    P.tegnVarme = function (ctx, GEO) {
        var pl = GEO.plade, h = pl.y1 - pl.y0;
        /* Det varme skaer over pladen */
        var g = ctx.createLinearGradient(0, pl.y0 - 12, 0, pl.y0);
        g.addColorStop(0, "rgba(255, 110, 40, 0)");
        g.addColorStop(1, "rgba(255, 110, 40, 0.22)");
        ctx.fillStyle = g;
        ctx.fillRect(pl.x0 + 4, pl.y0 - 12, pl.x1 - pl.x0 - 8, 12);
        /* Pladen selv: roedest paa oversiden, svagere paa forkanten */
        g = ctx.createLinearGradient(0, pl.y0, 0, pl.y1);
        g.addColorStop(0, "rgba(255, 80, 30, 0.42)");
        g.addColorStop(0.55, "rgba(255, 90, 30, 0.32)");
        g.addColorStop(1, "rgba(255, 90, 30, 0.12)");
        ctx.fillStyle = g;
        ctx.fillRect(pl.x0, pl.y0, pl.x1 - pl.x0, h);
    };

    /* Koelevandet: ind forneden og ud foroven (to roelige slanger) */
    P.tegnSlanger = function (ctx, GEO) {
        var t = GEO.tud;
        ctx.save();
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(90, 150, 214, 0.95)";
        ctx.beginPath();
        ctx.moveTo(t.x, t.nedre);
        ctx.bezierCurveTo(t.x + 34, t.nedre, t.x + 40, GEO.h - 80, t.x + 52, GEO.h - 4);
        ctx.stroke();
        ctx.strokeStyle = "rgba(214, 120, 90, 0.9)";
        ctx.beginPath();
        ctx.moveTo(t.x, t.oevre);
        ctx.bezierCurveTo(t.x + 46, t.oevre, t.x + 58, GEO.h - 120, t.x + 64, GEO.h - 4);
        ctx.stroke();
        ctx.restore();
    };

    P.tegnDraaber = function (ctx, GEO) {
        this.draaber.forEach(function (d) {
            if (d.vent > 0) return;
            ctx.beginPath();
            ctx.ellipse(GEO.koeler.x, d.y, 2.6, 3.6, 0, 0, Math.PI * 2);
            ctx.fillStyle = d.farve;
            ctx.fill();
        });
    };

    NK.Reaktor = Reaktor;
    NK.Reaktor.GEO = GEO_SVG;
    NK.Reaktor.geo = geo;
}());
