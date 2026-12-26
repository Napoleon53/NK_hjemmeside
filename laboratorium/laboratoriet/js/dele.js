/* =====================================================================
   dele.js - dele af ét bord (M39)

   Et forsoeg kan have flere dele paa det samme bord, og kun den ene er
   fremme ad gangen: sb2.4's del 1 (de syv glas) og del 2 (fortyndingen),
   sc2.5's to sider af folien (skemaet og det frie forsoeg). Et rigtigt
   bord har det fremme, man arbejder med.

   DELEN STAAR PAA GENSTANDEN. Hver post i opstillingen kan have et `del`
   (et tal eller et navn); det, der bruges i alle dele - affaldet,
   koekkenrullen, flaskerne - har intet og staar hele tiden. Herfra
   saettes motorens `skjult` paa det, der ikke er fremme, og saa er det
   vaek for tegningen, for musen, for slipmaalet og for zoomboblen paa
   én gang. Ingen ny mekanik: det er den samme `skjult`, et knust glas
   bruger. Det, der er knust, bliver ved med at vaere knust. Et trin kan
   ogsaa have et `del`: saa viser panelet det trin, eleven kan gaa i gang
   med HER, og forloebslisten folder de andre dele sammen til én linje
   (F49), naar delene har titler.

   Et forsoeg giver sine dele som data i sidens valg:

     dele: {
         liste: [1, 2],              // delene; den foerste er den, siden
                                     // aabner i, og den, Start forfra
                                     // vender tilbage til
         titler: { 1: "…", 2: "…" }, // forloebslistens foldede linje (F49)
         taster: { "1": 1, "2": 2 }, // en tast gaar til en del
         vend: "f",                  // en tast vender til den naeste del
         laas: { flag: "frit", del: "frit" },
                                     // delen og posterne med `bonus` er
                                     // laast, til forloebet saetter flaget
         pil: { i: 1, til: 2, flag: "del1_gjort", besked: "…" },
                                     // bordets pil paa vaeggen (bord.visPil)
                                     // staar i delen `i`, naar flaget er
                                     // sat, og foerer til `til`
         forfra: "…",                // siges ved Start forfra fra en
                                     // anden del end den foerste
         vent: "…",                  // siges, naar der ikke kan skiftes
         tekster: { id: { del: "…" } }, // et element faar delens tekst
         foerSkift: function (del) {} // forsoegets egne overlays lukkes
     }

   Markup'en binder sig selv:

     data-del="2"      en knap, der skifter til del 2; aria-pressed foelger.
                       Knappen til en laast del banker, fra den er laast op,
                       til man har vaeret der
     data-kun-del="2"  staar kun fremme i del 2 (en knap, et kort)
     data-laas         staar kun fremme, naar laasen er aaben

   DER SKIFTES ALDRIG AF SIG SELV (F28): eleven skifter med knapperne,
   tasterne eller pilen. Og der skiftes ikke midt i en handling - saa
   ville det, haanden baerer, forsvinde under den - og ikke, mens
   Kemichael rydder op (samme regel som skiftet mellem rum i rum.js).
   Det, der svaever over et glas, stilles ned foer skiftet.

   LAASEN er et flag i forloebet og ikke en tilstand her, saa den huskes
   med historien (M6). Naar flaget saettes, falder posterne med `bonus`
   ned paa deres plads, én efter én (den gamle sc2.5's »falder ned i det
   lille stativ«). Efter en genindlaesning staar de der bare.

   Side.js bygger delene, naar valgene har dem, og de faas som side.dele
   (og NK.dele, til konsollen og selvtesten). Som quizzen og tegneserien
   er det en ramme: den naevner ikke ét af forsoegets ord.

   Afloeser sb2.4's js/dele.js og sc2.5's js/sider.js, som var den samme
   evne skrevet to gange.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var VENT = "Vent, til det, der er i gang, er færdigt.";

    function lig(a, b) { return String(a) === String(b); }

    function alle(sel) {
        return Array.prototype.slice.call(document.querySelectorAll(sel));
    }

    var D = function (side, valg) {
        this.side = side;
        this.valg = valg || {};
        this.liste = (this.valg.liste || []).slice();
        this.aktuel = this.liste[0];
        /* De dele, eleven har staaet i (knappen til det, der lige er laast
           op, banker, til man har vaeret der) */
        this.besoegt = {};
    };

    var P = D.prototype;

    P.bord = function () { return this.side.bord(); };

    P.nu = function () { return this.aktuel; };

    /* Delen, som den staar i listen (en knaps data-del er en tekst) */
    P.find = function (d) {
        for (var i = 0; i < this.liste.length; i++) if (lig(this.liste[i], d)) return this.liste[i];
        return undefined;
    };

    P.flag = function (navn) {
        var f = this.side.forloeb;
        return !!(navn && f && f.flag(navn));
    };

    /* Er laasen aaben? En side uden laas er altid aaben */
    P.aaben = function () {
        var l = this.valg.laas;
        return !l || this.flag(l.flag);
    };

    P.laast = function (d) {
        var l = this.valg.laas;
        return !!(l && lig(l.del, d) && !this.aaben());
    };

    /* Der skiftes ikke midt i en handling, og ikke mens Kemichael rydder
       op. En genstand paa vej hjem er ikke en handling (koer.optaget), og
       det, der svaever, stilles ned foer skiftet (F28). */
    P.kanSkifte = function () {
        var b = this.bord();
        return !!b && !b.baerer && !b.holdt && !b.koer.optaget() &&
            !(b.laererOptaget && b.laererOptaget());
    };

    /* Skjul det, der ikke er fremme. aaben: laasens tilstand (ellers
       spoerges forloebet) - Start forfra giver false, for forloebets flag
       ryddes foerst lige efter bordet. */
    P.anvend = function (aaben) {
        var b = this.bord(), nu = this.aktuel;
        if (!b) return;
        if (aaben === undefined) aaben = this.aaben();
        b.liste.forEach(function (gg) {
            if (gg.knust) return;
            var s = gg.spec || {};
            gg.skjult = !!((s.del && !lig(s.del, nu)) || (s.bonus && !aaben));
        });
        /* En lup bliver liggende, hvor den ligger - nu over det, der er
           fremme - og det valgte foelger den (K10) */
        var lup = null;
        b.liste.forEach(function (x) { if (!lup && x.kan && x.kan.lup) lup = x; });
        if (lup && lup.over && lup.over.skjult) lup.over = b.feltVed ? b.feltVed(lup.p) : null;
        if (b.valgt && b.g[b.valgt] && b.g[b.valgt].skjult) b.vaelg(lup && lup.over ? lup.over.navn : null);
        b.ordnDybde();
        b.aendret("del");
    };

    /* Vis delen i markup'en og paa vaeggen. ryddet: Start forfra, hvor
       forloebets flag ryddes lige efter - saa er laasen lukket og pilen
       vaek, selv om flagene staar der endnu (F114). */
    P.vis = function (ryddet) {
        var mig = this, v = this.valg, nu = this.aktuel;
        var aaben = ryddet ? false : this.aaben();
        this.besoegt[String(nu)] = true;
        var laasDel = v.laas ? v.laas.del : undefined;
        alle("[data-del]").forEach(function (k) {
            var d = k.getAttribute("data-del");
            k.setAttribute("aria-pressed", lig(d, nu) ? "true" : "false");
            if (laasDel !== undefined && lig(d, laasDel)) {
                k.classList.toggle("banker", aaben && !mig.besoegt[String(laasDel)]);
            }
        });
        alle("[data-kun-del]").forEach(function (e) { e.hidden = !lig(e.getAttribute("data-kun-del"), nu); });
        alle("[data-laas]").forEach(function (e) { e.hidden = !aaben; });
        Object.keys(v.tekster || {}).forEach(function (id) {
            var t = v.tekster[id] || {};
            NK.saetTekst(id, t[nu] || "");
        });
        if (v.pil) {
            var b = this.bord();
            if (b) b.visPil(lig(nu, v.pil.i) && !ryddet && this.flag(v.pil.flag));
        }
        this.side.opdaterForloeb();
        this.side.opdaterPanel();
    };

    /* Skift til en del. Returnerer true, hvis der blev skiftet. stille:
       ingen besked og ingen lyd, naar der ikke kan skiftes (selvtesten). */
    P.skift = function (d, stille) {
        d = this.find(d);
        if (d === undefined || lig(d, this.aktuel) || this.laast(d)) return false;
        var b = this.bord();
        if (!this.kanSkifte()) {
            if (!stille && b) b.besked(this.valg.vent || VENT);
            return false;
        }
        this.side.lukOverlay();
        if (this.side.serie) this.side.serie.luk();
        if (this.valg.foerSkift) this.valg.foerSkift.call(this.side, d);
        if (b.stilSvaevendeNed) b.stilSvaevendeNed(true);
        this.aktuel = d;
        this.anvend();
        if (!stille && NK.Lyd && NK.Lyd.papir) NK.Lyd.papir();
        this.vis();
        return true;
    };

    /* Den naeste del i listen (og saa den foerste igen) */
    P.naeste = function () {
        var i = -1, mig = this;
        this.liste.forEach(function (x, j) { if (lig(x, mig.aktuel)) i = j; });
        return this.liste[(i + 1) % this.liste.length];
    };

    /* Tasterne. Returnerer true, hvis tasten blev brugt: en tast til en
       del er altid brugt, en tast, der vender til en laast del, er ikke */
    P.tast = function (e) {
        var v = this.valg, k = String(e.key || "").toLowerCase(), mig = this, brugt = false;
        Object.keys(v.taster || {}).forEach(function (t) {
            if (!brugt && t.toLowerCase() === k) { mig.skift(v.taster[t]); brugt = true; }
        });
        if (brugt) return true;
        if (v.vend && String(v.vend).toLowerCase() === k && this.liste.length > 1) {
            var til = this.naeste();
            if (this.laast(til)) return false;
            this.skift(til);
            return true;
        }
        return false;
    };

    /* Laasen er aabnet: posterne med bonus falder ned paa deres plads */
    P.laasOp = function () {
        var b = this.bord();
        if (!b) return;
        this.anvend(true);
        var trin = [];
        b.liste.forEach(function (gg) {
            if (!(gg.spec && gg.spec.bonus) || !gg.hjem) return;
            var hjem = { x: gg.hjem.x, y: gg.hjem.y, v: 0 };
            gg.p = { x: hjem.x, y: hjem.y - 150, v: 0 };
            trin.push({ flyt: gg, til: hjem, tid: 0.32 });
            trin.push({ kald: function () { if (NK.Lyd && NK.Lyd.dunk) NK.Lyd.dunk(); } });
        });
        if (trin.length && b.koer && !b.koer.optaget()) b.koer.start(trin, "bonus");
        else b.liste.forEach(function (gg) { if (gg.spec && gg.spec.bonus && gg.hjem) gg.p = { x: gg.hjem.x, y: gg.hjem.y, v: 0 }; });
    };

    /* Forloebet har sat eller ryddet et flag (side.js giver det videre) */
    P.vedFlag = function (navn, sat) {
        var v = this.valg;
        if (v.laas && navn === v.laas.flag) {
            if (sat) this.laasOp(); else this.anvend(false);
            this.vis();
        }
        if (v.pil && navn === v.pil.flag) {
            this.vis();
            var b = this.bord();
            if (sat && b && v.pil.besked && lig(this.aktuel, v.pil.i)) b.besked(v.pil.besked);
        }
    };

    /* Start forfra: bordet er bygget op fra opstillingen igen. HELE
       forsoeget begynder forfra - forloebet og journalen er ét og kan
       ikke halveres - og saa begynder man i den foerste del, med laasen
       lukket. At det ogsaa rydder den anden del, siges (valg.forfra),
       ellers er det en overraskelse. */
    P.nulstil = function () {
        var foer = this.aktuel, b = this.bord();
        this.aktuel = this.liste[0];
        this.besoegt = {};
        this.anvend(false);
        this.vis(true);
        if (this.valg.forfra && b && !lig(foer, this.aktuel)) b.besked(this.valg.forfra);
        return foer;
    };

    /* Bygges af side.js efter hentningen (M6), saa en laas, der var aaben,
       er det igen - uden at noget falder ned */
    P.start = function () {
        var mig = this, s = this.side, v = this.valg;
        alle("[data-del]").forEach(function (k) {
            k.addEventListener("click", function () { mig.skift(k.getAttribute("data-del")); });
        });
        if (v.pil) {
            var b = this.bord();
            if (b) b.vedPil = function () { mig.skift(v.pil.til); };
        }
        /* Panelet viser det trin, eleven kan gaa i gang med HER */
        var f = s.forloeb;
        if (f && f.trin.some(function (t) { return !!t.del; })) {
            f.kun = function (t) { return !t.del || lig(t.del, mig.aktuel); };
        }
        this.anvend();
        this.vis();
    };

    NK.Dele = {
        VENT: VENT,
        lav: function (side, valg) {
            if (!valg || !valg.liste || !valg.liste.length) return null;
            return new D(side, valg);
        }
    };
}());
