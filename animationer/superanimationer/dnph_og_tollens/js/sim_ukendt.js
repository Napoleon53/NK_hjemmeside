/* =====================================================================
   sim_ukendt.js - fane 3: Ukendte stoffer

   Brugerens journal 25 (Basiskemi B, Xperimentér 25): seks flasker med
   ethanal, propanon, benzaldehyd, ethansyre, vanillin (i stedet for
   journalens mandelessens) og husholdningssprit i tilfaeldig
   raekkefoelge. Hvert stof testes med DNPH og med Tollens' reagens i et
   varmt vandbad.

   Brugeren 10. dec. 2026: for mange oplysninger paa én gang, bedre
   adskillelse mellem de seks proever, strukturformlerne bagefter, ét
   slags bundfald (aldehyderne kan ikke skilles ad, og det er en pointe,
   at metoden ikke er entydig), og husholdningssprits minibundfald er en
   negativ test. Derfor:
     * hver flaske staar paa sit eget kort i sit eget lille stativ
     * teksterne under glassene kommer frem, naar flasken er den
       aktuelle; de kommende flasker er nedtonede
     * stofferne med strukturformler kommer foerst frem i trin 3 (glassene
       rykker op for at give plads)

   Forloebet:
     forsoeg  knappen Udfoer testene paa kortet. Glassene viser resultatet
              (js/glas.js) og bliver staaende hele tiden
     klasse   én flaske ad gangen: aldehyd, keton eller hverken? Eleven
              taenker selv over, hvad bundfaldet og soelvspejlet betyder.
              Hintene saetter en gul ramme om det glas, de handler om.
              Rutediagrammet fra bogen (figur b4-test-rute) staar i
              teorien, ikke paa tavlen (brugeren 7. nov. 2026)
     find     de seks stoffer kommer frem nederst paa tavlen, og tre
              spoergsmaal: hvilken flaske er propanon (den eneste keton),
              hvilken af de to uden aldehyd og keton er husholdningssprit
              (meget lidt bundfald fra en smule butanon), og kan testene
              vise, hvilket aldehyd der er ethanal (nej)
     slut     kortets knap afsloerer, hvad flaskerne indeholder: navnene
              afloeser stofklasserne under flaskerne én ad gangen, og
              flaskens bogstav kommer frem paa stofkortet. Det regner med
              konfetti. Kortet har ingen knap bagefter (brugeren 7. nov.
              2026: en ny runde paa kortets knap var et antiklimaks). En ny
              runde begynder med Begynd forfra i panelet eller R
   Resultaterne regnes af modellen ud af det, flaskerne indeholder
   (K.flaskeResultat i kemi.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemi;
    var F = NK.Fane;
    var G = NK.Glas;
    var NOEGLE = "nk-sb4.11-ukendt";
    var FONT = "'Segoe UI', sans-serif";

    var GUL = "#d69e0c";
    var TEAL = "#0f766e";
    var BLAEK = "#1d2433";
    var MAT = "#5d6878";
    var FORSINK = 0.22;              /* sekunder mellem flaskerne, naar testene udfoeres */
    var SKIFT = 0.7;                 /* sekunder, mens glassene rykker op og stofferne kommer frem */
    var NEDTONET = 0.38;             /* de kommende flasker i trin 2 */
    var FIND = ["propanon", "sprit", "aldehyder"];

    function SimUkendt() {
        var mig = this;
        var gemt = NK.hent(NOEGLE, {}) || {};
        this.runder = gemt.runder || 0;
        this.stofA = 0;
        this.startFane();
        this.bygTrin();
        NK.el("u-forfra").addEventListener("click", function () { mig.forfra(); });
        this.el.skort.addEventListener("click", function (e) {
            if (e.target.closest && e.target.closest("[data-udfoer]")) mig.udfoer();
        });
        /* Strukturformlerne paa stofkortene. Husholdningssprit vises som
           ethanol, som den mest bestaar af */
        this.stofTegn = {};
        D.FLASKER.forEach(function (f) {
            var navn = f.tegn || (f.indhold.length === 1 ? f.indhold[0][0] : null);
            if (navn) mig.stofTegn[f.id] = K.tegneMol(navn);
        });
    }

    var P = SimUkendt.prototype;
    F.paa(P, "u");

    P.naesteUloeste = function () { return 0; };

    /* ----- Panelet: trinene ------------------------------------------------------- */
    P.bygTrin = function () {
        var html = "";
        D.FORSOEG_TRIN.forEach(function (t, i) {
            html += '<div class="opg-chip trin" data-trin="' + t.id + '"><span class="oc-f"><span class="oc-nr">' + (i + 1) + "</span>" +
                '<span class="trin-navn">' + NK.html(t.navn) + '</span><span class="hl-streg" hidden></span></span><i class="oc-m"></i></div>';
        });
        NK.el("u-trinliste").innerHTML = html;
    };

    /* Titlerne laases op i takt (brugeren 21. nov. 2026, "husk dette"): de
       kommende trin staar som et nummer med en graa streg uden titel. Et
       trin er naaet, naar eleven er kommet dertil, naar trinnet foer er
       loest (Vis svaret taeller som loest), eller naar eleven har gennemfoert
       en runde foer (gemt i browseren). */
    P.aabenTrin = function (j, nu) {
        return j <= nu || this.runder > 0 || (j === 2 && this.fase === "klasse" && this.glasNr === 5 && !!this.groen);
    };

    P.visTrin = function () {
        var mig = this, orden = ["forsoeg", "klasse", "find"], nu = orden.indexOf(this.fase === "slut" ? "find" : this.fase);
        var chips = NK.el("u-trinliste").querySelectorAll("[data-trin]");
        for (var i = 0; i < chips.length; i++) {
            var j = orden.indexOf(chips[i].getAttribute("data-trin"));
            var aaben = mig.aabenTrin(j, nu);
            chips[i].querySelector(".trin-navn").hidden = !aaben;
            chips[i].querySelector(".hl-streg").hidden = aaben;
            chips[i].classList.toggle("laast", !aaben);
            if (aaben) chips[i].removeAttribute("aria-label");
            else chips[i].setAttribute("aria-label", "Trin " + (j + 1) + ", kommer senere");
            var loest = j < nu || mig.fase === "slut";
            chips[i].classList.toggle("valgt", j === nu && mig.fase !== "slut");
            chips[i].classList.toggle("loest", loest);
            chips[i].querySelector(".oc-m").textContent = loest ? "✓" : "";
        }
        NK.saetTekst("u-runder", String(this.runder));
    };

    /* ----- En runde --------------------------------------------------------------- */
    P.vaelg = function () { this.nyRunde(); };

    P.nyRunde = function () {
        this.indhold = NK.bland(D.FLASKER.map(function (f) { return f.id; }));
        this.res = this.indhold.map(function (id) { return K.flaskeResultat(id); });
        this.fase = "forsoeg";
        this.forsoegT = null;
        this.glasNr = 0;
        this.findNr = 0;
        this.klasseKendt = [];
        this.afsloeret = false;
        this.afsloerT = null;
        this.stofA = 0;
        this.nytSpm();
        this.layout();
    };

    P.nytSpm = function () {
        this.valgt = null;
        this.forkert = {};
        this.fejl = false;
        this.sv = false;
        this.groen = null;
        this.hintMaerke = 0;
        this.overGlas = -1;
        this.besked("", "");
        this.nulstilHjaelp();
        this.visKort();
        this.visTrin();
    };

    P.udfoert = function () { return this.forsoegT !== null && this.forsoegT >= FORSINK * 5 + G.VARIGHED; };

    P.find = function () { return FIND[this.findNr]; };

    /* Stofferne staar nederst paa tavlen fra trin 3 */
    P.stofferFremme = function () { return this.fase === "find" || this.fase === "slut"; };

    /* Flaskerne med en bestemt stofklasse (aldehyd, keton eller ingen) */
    P.medKlasse = function (k) {
        var ud = [];
        this.res.forEach(function (r, i) { if (K.rute(r) === k) ud.push(i); });
        return ud;
    };

    P.flaskeMed = function (id) { return this.indhold.indexOf(id); };

    P.bogstaver = function (liste) {
        var B = liste.map(function (i) { return D.BOGSTAVER[i]; });
        if (B.length < 2) return B.join("");
        return B.slice(0, -1).join(", ") + " og " + B[B.length - 1];
    };

    /* Svarene paa kortet i find-delen: bogstaverne paa de flasker, der kan
       vaelges. Spoergsmaalet om aldehyderne har udsagn i stedet (null) */
    P.findValg = function () {
        var f = this.find();
        if (f === "propanon") return [0, 1, 2, 3, 4, 5];
        if (f === "sprit") return this.medKlasse("ingen");
        return null;
    };

    P.kortData = function () {
        var mig = this, B = D.BOGSTAVER;
        if (this.fase === "forsoeg") {
            if (this.forsoegT === null)
                return { slags: "opgave", chip: "Forsøget",
                    tekst: "Seks flasker, A til F, indeholder hver sit ukendte stof. Hvert stof testes med DNPH og med Tollens' reagens.",
                    ekstra: '<div class="sk-handling"><button type="button" class="knap blaa" data-udfoer="1">Udfør testene</button></div>' };
            return { slags: "opgave", chip: "Forsøget", tekst: "En dråbe af hvert stof kommer i DNPH og i Tollens' reagens. Glassene med Tollens' reagens står et minut i et varmt vandbad." };
        }
        if (this.fase === "slut")
            return { slags: "opgave", chip: "Runden er slut",
                tekst: "Alle seks flasker er undersøgt, og navnene står under flaskerne. Testene viser stofklassen, men de tre aldehyder kan de ikke skille ad.",
                ekstra: '<p class="sk-note">Knappen Begynd forfra i panelet giver en ny runde med flaskerne i en anden rækkefølge.</p>' };
        if (this.fase === "klasse") {
            var L = B[this.glasNr];
            return { slags: "spm", chip: "Flaske " + L,
                tekst: "Stoffet i flaske " + L + " er testet med DNPH og med Tollens' reagens. Er stoffet i flaske " + L + " et aldehyd, en keton eller ingen af delene?",
                svar: D.RUTE_SVAR.map(function (s, j) { return { t: s.t, valgt: mig.valgt === j, forkert: !!mig.forkert[j] }; }) };
        }
        var f = this.find(), tekst, svar, chip = "Spørgsmål " + (this.findNr + 1) + " af 3";
        if (f === "propanon") tekst = "Nederst på tavlen står de seks stoffer, flaskerne indeholder. Hvilken flaske indeholder propanon?";
        else if (f === "sprit") tekst = "Flaske " + this.bogstaver(this.medKlasse("ingen")) + " viser hverken aldehyd eller keton. Den ene er ethansyre, den anden husholdningssprit. Hvilken flaske indeholder husholdningssprit?";
        else tekst = "Flaske " + this.bogstaver(this.medKlasse("aldehyd")) + " viser et aldehyd, og én af dem indeholder ethanal. Kan testene vise, hvilken flaske det er?";
        if (f === "aldehyder") svar = D.ALDEHYD_SVAR.map(function (s, j) { return { t: s.t, valgt: mig.valgt === j, forkert: !!mig.forkert[j] }; });
        else svar = this.findValg().map(function (i, j) { return { t: "Flaske " + B[i], valgt: mig.valgt === j, forkert: !!mig.forkert[j] }; });
        return { slags: "spm", chip: chip, tekst: tekst, svar: svar };
    };

    P.skjulIndsend = function () { return this.fase === "forsoeg" || this.fase === "slut"; };
    P.skjulHint = function () { return this.fase === "forsoeg" || this.fase === "slut"; };

    P.svarValg = function (j) {
        if (this.fase === "forsoeg" || this.fase === "slut") return;
        this.valgt = this.valgt === j ? null : j;
        this.visKort();
    };

    P.kanSendes = function () { return this.valgt !== null; };

    /* Paa slutkortet goer Enter ingenting */
    var indsendKlik = P.indsendKlik;
    P.indsendKlik = function () { if (this.fase !== "slut") indsendKlik.call(this); };

    P.indsendTekst = function () {
        if (this.valgt === null) return "Indsend svar";
        if (this.fase === "klasse") return "Indsend svar: " + D.RUTE_SVAR[this.valgt].t.toLowerCase();
        if (this.find() === "aldehyder") return "Indsend svar: " + D.ALDEHYD_SVAR[this.valgt].t.toLowerCase();
        return "Indsend svar: flaske " + D.BOGSTAVER[this.findValg()[this.valgt]];
    };

    P.ingentingTekst = function () {
        if (this.fase === "find" && this.find() !== "aldehyder") return "Klik på en flaske eller på et bogstav på kortet først.";
        return "Vælg et svar på kortet først.";
    };

    /* ----- Forsoeget -------------------------------------------------------------- */
    P.udfoer = function () {
        if (this.fase !== "forsoeg" || this.forsoegT !== null) return;
        this.forsoegT = 0;
        this.visKort();
    };

    P.efterForsoeg = function () {
        this.fase = "klasse";
        this.glasNr = 0;
        this.nytSpm();
    };

    /* ----- Bedoemmelsen ----------------------------------------------------------- */
    P.indsend = function () { this.bedoem(false); };

    P.rigtigNr = function () {
        if (this.fase === "klasse") {
            var k = K.rute(this.res[this.glasNr]);
            for (var j = 0; j < D.RUTE_SVAR.length; j++) if (D.RUTE_SVAR[j].id === k) return j;
        }
        var f = this.find();
        if (f === "aldehyder") {
            for (var a = 0; a < D.ALDEHYD_SVAR.length; a++) if (D.ALDEHYD_SVAR[a].rigtig) return a;
        }
        return this.findValg().indexOf(this.flaskeMed(f));
    };

    P.bedoem = function (vist) {
        var nr = this.valgt, rigtig = this.rigtigNr();
        if (nr !== rigtig) {
            this.forkert[nr] = true;
            this.fejl = true;
            this.valgt = null;
            this.visKort();
            this.fejlLinje(this.fejlTekst(nr));
            return;
        }
        this.valgt = null;
        this.sejrT = 0;
        var tekst = this.forklaring(), knap, naeste;
        if (this.fase === "klasse") {
            this.klasseKendt[this.glasNr] = K.rute(this.res[this.glasNr]);
            var sidste = this.glasNr === 5;
            knap = sidste ? "Næste spørgsmål →" : "Næste flaske →";
            naeste = function () {
                if (sidste) { this.fase = "find"; this.findNr = 0; }
                else this.glasNr++;
                this.nytSpm();
            };
        } else if (this.findNr < FIND.length - 1) {
            knap = "Næste spørgsmål →";
            naeste = function () { this.findNr++; this.nytSpm(); };
        } else {
            knap = "Se, hvad flaskerne indeholder →";
            naeste = function () { this.afslut(); };
        }
        this.groen = { spm: true, svarNr: nr, maade: vist ? "svar" : "selv", tekst: tekst, knap: knap, naeste: naeste };
        this.besked("", "");
        this.visKort();
        this.visTrin();
        NK.konfetti(this.el.skort, 24);
    };

    /* Runden er slut: navnene kommer frem under flaskerne, og det regner med
       konfetti. Kortet har ingen knap, saa ingen begynder forfra ved et uheld */
    P.afslut = function () {
        this.fase = "slut";
        this.afsloeret = true;
        this.afsloerT = 0;
        this.runder++;
        NK.gem(NOEGLE, { runder: this.runder });
        this.nytSpm();
        NK.konfettiRegn(NK.el("fane-u").querySelector(".scene"), 140);
    };

    /* Hvor meget af flaske i's navn der er kommet frem (0 til 1) */
    P.afsloerA = function (i) {
        if (!this.afsloeret) return 0;
        if (this.afsloerT === null) return 1;
        return NK.klamp((this.afsloerT - 0.3 - i * 0.25) / 0.35, 0, 1);
    };

    P.forklaring = function () {
        var B = D.BOGSTAVER;
        if (this.fase === "klasse") {
            var i = this.glasNr, r = this.res[i], k = K.rute(r), L = "Flaske " + B[i];
            if (r.dnph === "lidt") return L + " gav kun meget lidt bundfald med DNPH og intet sølvspejl. Så lidt bundfald regnes som en negativ test, så stoffet er hverken et aldehyd eller en keton.";
            if (k === "ingen") return L + " gav intet bundfald med DNPH. Både aldehyder og ketoner giver bundfald, så stoffet er hverken et aldehyd eller en keton.";
            var ud = L + " gav bundfald med DNPH, så stoffet har en carbonylgruppe. ";
            if (k === "aldehyd") return ud + "Sølvspejlet viser, at Tollens' reagens kan oxidere stoffet. Stoffet er derfor et aldehyd.";
            return ud + "Uden sølvspejl kan stoffet ikke oxideres af Tollens' reagens. Stoffet er derfor en keton.";
        }
        var f = this.find();
        if (f === "propanon") return "Propanon er en keton, for carbonylgruppen sidder mellem to carbonatomer. Flaske " + B[this.flaskeMed("propanon")] + " er den eneste, der viser en keton.";
        if (f === "sprit") return "Flaske " + B[this.flaskeMed("sprit")] + " gav meget lidt bundfald. Det kommer fra den smule butanon, der er tilsat husholdningssprit, så den ikke kan drikkes. Ethansyre i flaske " + B[this.flaskeMed("ethansyre")] + " gav intet bundfald.";
        return "Alle tre gav bundfald med DNPH og sølvspejl i Tollens' test. Testene viser, at stoffet er et aldehyd, men ikke hvilket aldehyd det er.";
    };

    P.fejlTekst = function (nr) {
        var B = D.BOGSTAVER;
        if (this.fase === "klasse") {
            var i = this.glasNr, r = this.res[i], valg = D.RUTE_SVAR[nr].id, L = "Flaske " + B[i];
            if (valg === "ingen") return L + " gav bundfald med DNPH. Bundfaldet viser en carbonylgruppe som i et aldehyd eller en keton.";
            if (r.dnph === "lidt") return L + " gav kun meget lidt bundfald med DNPH. Så lidt bundfald regnes som en negativ test.";
            if (!r.dnph) return L + " gav intet bundfald med DNPH. Et aldehyd eller en keton ville give bundfald med DNPH.";
            if (valg === "aldehyd") return L + " gav intet sølvspejl. Et aldehyd bliver oxideret af Tollens' reagens og giver et sølvspejl.";
            return L + " gav et sølvspejl. En keton kan ikke oxideres af Tollens' reagens og giver intet sølvspejl.";
        }
        var f = this.find();
        if (f === "propanon") {
            var j = this.findValg()[nr], k = K.rute(this.res[j]);
            if (k === "aldehyd") return "Flaske " + B[j] + " viser et aldehyd. Propanon er en keton og giver intet sølvspejl.";
            return "Flaske " + B[j] + " viser hverken et aldehyd eller en keton. Propanon har en carbonylgruppe og giver bundfald med DNPH.";
        }
        if (f === "sprit") return "Flaske " + B[this.findValg()[nr]] + " gav slet intet bundfald. Husholdningssprit er tilsat lidt butanon, som giver lidt bundfald med DNPH.";
        var al = "flaske " + this.bogstaver(this.medKlasse("aldehyd"));
        if (D.ALDEHYD_SVAR[nr].id === "spejl") return "Se på glassene med Tollens' reagens i " + al + ". Alle tre gav sølvspejl, også ethanal.";
        return "Se på DNPH-glassene i " + al + ". Alle tre gav bundfald, også ethanal.";
    };

    P.videre = function () { this.nyRunde(); };

    /* Begynd forfra giver en ny runde. Antallet af loeste runder bliver staaende */
    P.forfra = function () { this.nyRunde(); };

    /* ----- Hjaelpen ------------------------------------------------------------- */
    P.hintNu = function () {
        if (this.groen || this.fase === "forsoeg") return [];
        if (this.fase === "klasse") {
            var L = "flaske " + D.BOGSTAVER[this.glasNr];
            return ["Et tydeligt bundfald med DNPH viser en carbonylgruppe, C=O. Gav " + L + " et tydeligt bundfald?",
                "Tollens' reagens kan oxidere et aldehyd, men ikke en keton. Gav " + L + " et sølvspejl?"];
        }
        var f = this.find();
        if (f === "propanon") return ["Se på strukturformlen for propanon nederst på tavlen. Er propanon et aldehyd eller en keton?",
            "Propanon er en keton. Hvilken flaske viser en keton?"];
        if (f === "sprit") return ["Husholdningssprit er mest ethanol, men der er tilsat lidt butanon. Butanon er en keton.",
            "Se på DNPH-glassene i de to flasker. Hvilket af dem har meget lidt bundfald?"];
        return ["Se på glassene i de tre flasker med et aldehyd. Er der forskel på dem?",
            "Alle tre flasker gav bundfald med DNPH og sølvspejl i Tollens' test."];
    };

    P.efterHint = function (n) { this.hintMaerke = n; };

    P.visSvar = function () {
        this.sv = true;
        this.valgt = this.rigtigNr();
        this.bedoem(true);
    };

    /* ----- Klik paa flaskerne ------------------------------------------------------- */
    P.glasVed = function (pt) {
        if (!this.kol) return -1;
        for (var i = 0; i < this.kol.length; i++) {
            var k = this.kol[i];
            if (pt.x >= k.x && pt.x <= k.x + k.b && pt.y >= k.y && pt.y <= k.y + k.h) return i;
        }
        return -1;
    };

    P.overScene = function (pt) {
        this.overGlas = -1;
        if (!pt || this.groen || this.fase !== "find" || !this.findValg()) return null;
        var i = this.glasVed(pt);
        if (i >= 0 && this.findValg().indexOf(i) >= 0) this.overGlas = i;
        return this.overGlas >= 0 ? "pointer" : null;
    };

    P.klikScene = function (pt) {
        if (this.spaer()) return;
        if (this.fase === "forsoeg" && this.forsoegT === null) { this.kortBlink(); return; }
        if (this.fase !== "find") return;
        var i = this.glasVed(pt);
        if (i < 0) return;
        if (!this.findValg()) { this.kortBesked("Vælg et af de tre svar på kortet.", 3); return; }
        var j = this.findValg().indexOf(i);
        if (j < 0) { this.kortBesked("Vælg en af de to flasker, der hverken viser et aldehyd eller en keton.", 3); return; }
        if (this.forkert[j]) { this.kortBesked("Den flaske har du prøvet. Vælg en anden.", 3); return; }
        this.valgt = this.valgt === j ? null : j;
        this.visKort();
    };

    P.nulstil = function () { if (!this.groen && this.fase !== "forsoeg") this.nyRunde(); };

    /* ----- Layout og tegning ------------------------------------------------------
       Seks kort side om side, ét pr. flaske, hvert med sit eget stativ.
       Indtil trin 3 har kortene hele tavlen; saa rykker de op, og stofferne
       kommer frem i en raekke nederst (stofA gaar fra 0 til 1). Paa en stor
       skaerm saetter bredden graensen for glassene, saa de ikke bliver
       mindre, naar de rykker op */
    P.layout = function () {
        this.lay = this.tavleLayout();
        var t = this.lay.tavle, pad = 12, mel = Math.round(NK.klamp(t.b * 0.012, 8, 14));
        var e = NK.blod(this.stofA || 0);
        var sh = Math.round(NK.klamp(t.h * 0.27, 96, 132));
        var hFuld = t.h - 2 * pad, h1 = Math.round(hFuld - (sh + mel) * e);
        var kb = (t.b - 2 * pad - 5 * mel) / 6;
        /* Glassenes midte ligger d til hver side af kortets midte. Stativet
           (glassene, cellerne og mindst halve gavle) skal kunne staa i kortet */
        var dd = Math.round(kb * 0.23);
        var f = 1 + G.STATIV_UNDER / 200;
        var ghMaks = Math.min(200, (kb - 10 - 2 * dd) / 0.6, (hFuld - (sh + mel) - 120) / f + 26);
        var gh = NK.klamp((h1 - 120) / f, 56, Math.max(56, ghMaks)), gb = gh * 0.3;
        var indh = Math.min(h1, Math.round(120 + gh * f));
        var ky = t.y + pad + Math.round((h1 - indh) / 2 * (1 - e));
        this.kol = [];
        for (var i = 0; i < 6; i++) {
            var x = t.x + pad + i * (kb + mel), cx = x + kb / 2;
            var kk = { x: x, y: ky, b: kb, h: indh, gh: gh, gb: gb, d: dd,
                dnph: { x: cx - dd - gb / 2, y: ky + 50, b: gb, h: gh },
                tollens: { x: cx + dd - gb / 2, y: ky + 50, b: gb, h: gh } };
            /* under: saa meget rykker teksterne ned under stativet */
            kk.under = Math.max(0, G.stativBund(kk.dnph) - (kk.dnph.y + gh) - 2);
            this.kol.push(kk);
        }
        this.stofR = { x: t.x + pad, y: t.y + t.h - pad - sh + (1 - e) * 24, b: t.b - 2 * pad, h: sh, mel: mel };
        this.saetAnker("tavle", t.x, t.y, t.b, t.h);
        this.saetAnker("glas", t.x + pad, ky, t.b - 2 * pad, indh);
        this.saetAnker("stoffer", this.stofR.x, this.stofR.y, this.stofR.b, this.stofR.h);
        var a = NK.el("u-anker-stoffer");
        if (a) a.style.display = this.stofA > 0 ? "" : "none";
    };

    P.opdaterScene = function (dt) {
        if (this.forsoegT !== null && this.fase === "forsoeg") {
            this.forsoegT += dt;
            if (this.udfoert()) this.efterForsoeg();
        }
        var maal = this.stofferFremme() ? 1 : 0;
        if (this.stofA !== maal) {
            this.stofA = maal > this.stofA ? Math.min(1, this.stofA + dt / SKIFT) : Math.max(0, this.stofA - dt / SKIFT);
            this.layout();
        }
        if (this.afsloerT !== null && this.afsloerT !== undefined && this.afsloerT < 9) this.afsloerT += dt;
    };

    /* Tiden for flaske i, siden dens draaber kom i (eller −1 foer forsoeget) */
    P.glasT = function (i) {
        if (this.forsoegT === null) return -1;
        if (this.fase !== "forsoeg") return G.VARIGHED + 1;
        return this.forsoegT - i * FORSINK;
    };

    /* Teksterne under glassene: fra flasken er den aktuelle i trin 2 */
    P.visTekster = function (i) {
        if (this.fase === "forsoeg") return false;
        if (this.fase === "klasse") return i <= this.glasNr;
        return true;
    };

    /* De kommende flasker i trin 2 er nedtonede */
    P.nedtonet = function (i) { return this.fase === "klasse" && i > this.glasNr; };

    P.tegn = function () {
        var ctx = this.L.ctx, lay = this.lay, tv = lay.tavle, mig = this;
        NK.Tavle.tegn(ctx, lay);
        if (!this.kol) return;
        var puls = 0.5 + 0.5 * Math.sin(this.tid * 4);
        /* Hver flaske for sig: kortet og navnet, saa stativet, glassene og
           hyldens forkant foran dem, og til sidst teksterne under glassene */
        this.kol.forEach(function (k, i) {
            ctx.save();
            mig.tegnFlaske(ctx, k, i, puls, "ramme");
            if (mig.nedtonet(i)) ctx.globalAlpha = NEDTONET;
            var rammer = [k.dnph, k.tollens], kant = { x0: k.x + 3, x1: k.x + k.b - 3 };
            G.stativ(ctx, rammer, "bag", kant);
            mig.tegnFlaske(ctx, k, i, puls, "glas");
            G.stativ(ctx, rammer, "for", kant);
            mig.tegnFlaske(ctx, k, i, puls, "tekst");
            ctx.restore();
        });
        if (this.stofA > 0) {
            ctx.save();
            ctx.globalAlpha = NK.blod(this.stofA);
            this.tegnStoffer(ctx, this.stofR, puls);
            ctx.restore();
        }
        this.tegnSejr(ctx, tv);
    };

    /* Er flasken det, kortet spoerger om? */
    P.fremhaev = function (i) {
        if (this.groen) return false;
        if (this.fase === "klasse") return i === this.glasNr;
        if (this.fase !== "find") return false;
        var f = this.find();
        if (f === "sprit") return this.findValg().indexOf(i) >= 0;
        if (f === "aldehyder") return K.rute(this.res[i]) === "aldehyd";
        return false;
    };

    /* lag: "ramme" (kortet og navnet), "glas" (glassene og pipetterne)
       eller "tekst" (resultaterne og stofklassen under glassene) */
    P.tegnFlaske = function (ctx, k, i, puls, lag) {
        var fv = this.fase === "find" ? this.findValg() : null;
        var fr = this.fremhaev(i), valgt = !!fv && this.valgt !== null && fv[this.valgt] === i && !this.groen;
        var over = this.overGlas === i, ned = this.nedtonet(i);
        var cx = k.x + k.b / 2;
        if (lag === "ramme") {
            ctx.save();
            NK.rundtRekt(ctx, k.x, k.y, k.b, k.h, 12);
            ctx.fillStyle = valgt ? "rgba(242, 197, 61, 0.24)" : (fr || over ? "#fdf8e8" : (ned ? "rgba(255, 255, 255, 0.45)" : "#ffffff"));
            ctx.fill();
            ctx.strokeStyle = valgt || fr ? GUL : (over ? "rgba(214, 158, 12, 0.7)" : "#d5dae1");
            ctx.lineWidth = valgt ? 3.5 + puls : (fr || over ? 2.5 : 1.2);
            ctx.stroke();
            ctx.restore();
            ctx.save();
            if (ned) ctx.globalAlpha = NEDTONET;
            NK.tekst(ctx, "Flaske " + D.BOGSTAVER[i], cx, k.y + 18, { font: "800 16px " + FONT, farve: fr ? "#8a6200" : BLAEK, justering: "center", linje: "middle" });
            ctx.restore();
        }
        var res = this.res[i], t = this.glasT(i), mig = this;
        var ramme = this.hintRamme(i), tekster = this.visTekster(i);
        ["dnph", "tollens"].forEach(function (test) {
            var g = k[test];
            if (lag === "glas") {
                G.tegn(ctx, g, G.tilstand(test, res, t));
                G.pipette(ctx, g, t);
                return;
            }
            if (lag === "tekst") {
                if (tekster) {
                    var tekst = test === "dnph" ? K.dnphTekst(res) : K.tollensTekst(res);
                    var ja = test === "dnph" ? res.dnph === "meget" : res.tollens;
                    mig.toLinjer(ctx, tekst, g.x + g.b / 2, g.y + g.h + 12 + k.under, ja ? TEAL : MAT, 2 * k.d - 4);
                }
                return;
            }
            /* Hintet saetter en gul ramme om glasset, det handler om */
            if (ramme[test]) {
                var hb = k.d - 2;
                ctx.save();
                NK.rundtRekt(ctx, g.x + g.b / 2 - hb, g.y - 20, 2 * hb, g.h + 64 + k.under, 8);
                ctx.fillStyle = "rgba(242, 197, 61, 0.14)";
                ctx.fill();
                ctx.strokeStyle = GUL;
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.restore();
            }
            var lt = test === "dnph" ? "DNPH" : "Tollens", lf = NK.passendeSkrift(ctx, lt, 2 * k.d - 4, 12, 10, "700");
            ctx.save();
            if (ned) ctx.globalAlpha = NEDTONET;
            NK.tekst(ctx, lt, g.x + g.b / 2, g.y - 9, { font: "700 " + lf + "px " + FONT, farve: MAT, justering: "center", linje: "middle" });
            ctx.restore();
        });
        if (lag !== "tekst") return;
        /* Stofklassen, naar den er fundet. Naar runden er slut, glider navnet
           ind paa stofklassens plads i samme farve */
        var y = Math.min(k.y + k.h - 14, k.dnph.y + k.gh + 50 + k.under);
        var kl = this.klasseKendt[i], a = this.afsloerA(i);
        var farve = !kl || kl === "ingen" ? MAT : D.KLASSER[kl].blaek;
        if (kl && a < 1) {
            var tekst = kl === "ingen" ? "hverken" : D.KLASSER[kl].navn;
            ctx.save();
            ctx.globalAlpha = 1 - a;
            NK.tekst(ctx, tekst, cx, y - a * 8, { font: "800 15px " + FONT, farve: farve, justering: "center", linje: "middle" });
            ctx.restore();
        }
        if (a > 0) {
            var fl = K.flaske(this.indhold[i]);
            var fz = NK.passendeSkrift(ctx, fl.navn, k.b - 10, 15, 10, "800");
            ctx.save();
            ctx.globalAlpha = a;
            NK.tekst(ctx, fl.navn, cx, y + (1 - a) * 8, { font: "800 " + fz + "px " + FONT, farve: farve, justering: "center", linje: "middle" });
            ctx.restore();
        }
    };

    /* De gule rammer, hintene saetter om glassene:
       stofklassen: hint 1 DNPH-glasset, hint 2 ogsaa glasset med Tollens' reagens
       husholdningssprit: hint 2 DNPH-glassene i de to flasker
       aldehyderne: hint 1 begge glas i de tre flasker */
    P.hintRamme = function (i) {
        var ud = { dnph: false, tollens: false };
        if (this.groen) return ud;
        if (this.fase === "klasse" && i === this.glasNr) {
            ud.dnph = this.hintMaerke >= 1;
            ud.tollens = this.hintMaerke >= 2;
        } else if (this.fase === "find" && this.find() === "sprit" && this.findValg().indexOf(i) >= 0) {
            ud.dnph = this.hintMaerke >= 2;
        } else if (this.fase === "find" && this.find() === "aldehyder" && K.rute(this.res[i]) === "aldehyd") {
            ud.dnph = ud.tollens = this.hintMaerke >= 1;
        }
        return ud;
    };

    /* En kort tekst paa én eller to linjer under et glas */
    P.toLinjer = function (ctx, tekst, x, y, farve, maks) {
        var ord = tekst.split(" "), linjer;
        if (ord.length <= 1) linjer = [tekst];
        else if (ord.length === 2) linjer = ord;
        else linjer = [ord.slice(0, ord.length - 1).join(" "), ord[ord.length - 1]];
        var lang = linjer.reduce(function (a, l) { return l.length > a.length ? l : a; }, "");
        var fz = NK.passendeSkrift(ctx, lang, maks || 60, 13, 10, "700");
        linjer.forEach(function (l, j) {
            NK.tekst(ctx, l, x, y + j * (fz + 2), { font: "700 " + fz + "px " + FONT, farve: farve, justering: "center", linje: "middle" });
        });
    };

    /* ----- Stofferne nederst paa tavlen: seks kort i én raekke ------------------------ */
    P.tegnStoffer = function (ctx, r, puls) {
        var mig = this, mel = r.mel || 8, kb = (r.b - 5 * mel) / 6;
        var f = this.fase === "find" && !this.groen ? this.find() : null;
        D.FLASKER.forEach(function (fl, j) {
            var x = r.x + j * (kb + mel), y = r.y;
            var fr = (f === "propanon" && fl.id === "propanon") || (f === "sprit" && fl.id === "sprit") ||
                (f === "aldehyder" && fl.id === "ethanal");
            ctx.save();
            NK.rundtRekt(ctx, x, y, kb, r.h, 8);
            ctx.fillStyle = fr ? "#fdf5dc" : "#ffffff";
            ctx.fill();
            ctx.strokeStyle = fr ? GUL : "#d5dae1";
            ctx.lineWidth = fr ? 2.5 : 1.2;
            ctx.stroke();
            ctx.restore();
            /* Navnet foroven (plads til flaskens bogstav til hoejre), en
               linje om stoffet under det og strukturformlen nederst */
            var fsN = NK.passendeSkrift(ctx, fl.navn, kb - 46, 15, 11, "700");
            NK.tekst(ctx, fl.navn, x + 10, y + 16, { font: "700 " + fsN + "px " + FONT, farve: BLAEK, justering: "left", linje: "middle" });
            /* Linjen om stoffet udelades paa et lille kort, hvis
               strukturformlen ellers ikke kan vaere der (vanillin) */
            var tegn = mig.stofTegn[fl.id], visOm = !!fl.om, rr = null;
            function kasse(t0) { return F.iKasse(tegn.mol, { x: x + 4, y: t0 - 4, b: kb - 8, h: y + r.h - t0 + 2 }, { maks: 30 }); }
            if (tegn) {
                rr = kasse(visOm ? y + 42 : y + 28);
                if (visOm && rr.s < 16) { visOm = false; rr = kasse(y + 28); }
            }
            if (visOm) {
                var fsO = NK.passendeSkrift(ctx, fl.om, kb - 18, 12, 10, "600");
                NK.tekst(ctx, fl.om, x + 10, y + 33, { font: "600 " + fsO + "px " + FONT, farve: MAT, justering: "left", linje: "middle" });
            }
            if (rr) {
                rr.geo.tekster.forEach(function (t) { t.font = t.font.replace(/\d+(\.\d+)?px/, NK.klamp(rr.s * 0.42, 10, 14).toFixed(1) + "px"); });
                NK.Struktur.tegnGeo(ctx, rr.geo);
            }
            var i = mig.indhold.indexOf(fl.id), a = mig.afsloerA(i);
            if (a > 0) {
                ctx.save();
                ctx.globalAlpha *= a;
                ctx.beginPath();
                ctx.arc(x + kb - 17, y + 17, 11 + (1 - a) * 4, 0, Math.PI * 2);
                ctx.fillStyle = TEAL;
                ctx.fill();
                NK.tekst(ctx, D.BOGSTAVER[i], x + kb - 17, y + 17.5, { font: "800 13px " + FONT, farve: "#ffffff", justering: "center", linje: "middle" });
                ctx.restore();
            }
        });
    };

    NK.SimUkendt = SimUkendt;
}());
