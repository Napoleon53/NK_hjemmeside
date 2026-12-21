/* =====================================================================
   sim_regn.js - de tre faner: Find pH, Find koncentrationen og
   Staerke syrer og baser

   De tre faner er bygget ens og er tre objekter af samme slags
   (new SimRegn("ph"), "konc" og "staerk"). Forskellen er opgaverne
   (lavPh, lavKonc, lavStaerk).

   Scenen (ombygget 19. dec. 2026 efter Niels' kommentar, se README):
   i midten staar tavlen, hvor beregningen skrives op som i bogens
   eksempler (C 7.4): nummeret, stoerrelsens fulde navn, formlen, tallet
   sat ind, svaret og konklusionen (js/tavle.js). Under den ligger bogens
   pH-skala med en streg ved opgavens vaeske. Til venstre staar vaesken
   eller flasken paa bordet, og pH-metret staar paa hylden over den.

   Der er to maader at regne paa (maade(), se NK.maadeValg nedenfor):
     trin  Trin for trin. Papirkortet oeverst har opgaven og én bid ad
           gangen, og tavlen skrives, efterhaanden som eleven svarer:
             1 Vaelg formlen      svarknapper paa kortet
             2 Tast udregningen   lommeregneren siger til, naar tallet passer
             3 Skriv svaret       rund af, og skriv det i feltet paa kortet
     fri   Regn selv. Intet kort: opgaven, felterne, Giv hint og Indsend
           svar staar paa tavlen. Alle felter er aabne fra start, og paa
           fane 3 maa eleven noejes med at skrive pH.
   Et skift midt i en opgave beholder opgaven og det, der er regnet.

   Fane 1 og 3: pH-metret maaler, naar pH er regnet ud, og viser det
   samme tal. Fane 2: pH-metret maaler foerst.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemi;
    var Tg = NK.Tegn;
    var R = NK.Regner;

    var POP = 0.45;          /* det nye glas springer frem */
    var MAALER = 1.3;        /* elektroden dykker, og tallet ruller */
    var INFO = 6;            /* en besked fra et klik staar saa laenge */
    var N_OH = "n_oh";       /* trinet med OH⁻ i formlen: staar i skemaet, ikke paa sin egen linje */

    var NAVN = { h: "[H₃O⁺]", oh: "[OH⁻]", ph: "pH" };

    var KNAP = {
        formel: ["Giv hint", "Vis formlen"],
        tast: ["Giv hint", "Vis tasterne"],
        skriv: ["Giv hint", "Vis svaret"]
    };

    var NOEGLE_MAADE = "nk-sc7.3-maade";
    /* Elevens eget valg, "trin" eller "fri", eller null: saa begynder fanen i
       Trin for trin og gaar over til Regn selv (R33, Niels 19. dec. 2026:
       "Første opgave i trin, så frit"). Fane 3 har to opgaver i trin, den
       foerste syre og den foerste base, for de regnes paa hver sin maade. */
    var valg0 = NK.hent(NOEGLE_MAADE, null);
    NK.maadeValg = valg0 === "fri" || valg0 === "trin" ? valg0 : null;
    var TRIN_FOERST = { ph: 1, konc: 1, staerk: 2 };

    /* Eleven vaelger Trin for trin eller Regn selv. Gaelder alle tre faner. */
    NK.skiftMaade = function (m) {
        if (m !== "fri" && m !== "trin") return;
        var sims = NK.sims || {}, navne = Object.keys(sims);
        var foer = navne.map(function (n) { return sims[n].maade(); });
        NK.maadeValg = m;
        NK.gem(NOEGLE_MAADE, m);
        navne.forEach(function (n, i) { if (foer[i] !== m) sims[n].maadeSkiftet(); });
    };

    function SimRegn(p) {
        this.p = p;
        this.F = D.FANER[p];
        this.L = new NK.Laerred(NK.el(p + "-laerred"));
        this.Lover = new NK.Laerred(NK.el(p + "-over"));
        this.tid = 0;
        this.lay = null;
        this.over = null;
        this.info = null;
        this.g = { kaffekop: { skjult: false, iHaand: false } };
        this.noegle = "nk-sc7.3-" + p;
        var gemt = NK.hent(this.noegle, {}) || {};
        this.loest = gemt.loest || 0;
        this.rost = !!gemt.rost;
        this.nr = 0;
        this.pose = [];
        this.sidste = null;
        this.fast = { html: "", klasse: "" };

        this.bygPanel();
        this.koblMus();
        if (this.laererStart) this.laererStart();
        this.nyOpgave();
    }

    var P = SimRegn.prototype;

    /* ----- Opgaverne ------------------------------------------------------------------ */
    P.naesteStof = function (start, nr) {
        var s;
        if (nr < start.length) s = D.stof(start[nr]);
        else {
            if (!this.pose.length) this.pose = NK.bland(D.STOFFER);
            s = this.pose.shift();
            if (this.sidste === s.id && this.pose.length) { this.pose.push(s); s = this.pose.shift(); }
        }
        this.sidste = s.id;
        return s;
    };

    P.variation = function (st, nr) {
        if (nr === 0) return st.ph;
        return NK.klamp(st.ph + NK.r(-D.VARIATION, D.VARIATION), 0.3, 13.7);
    };

    /* Fane 1: [H₃O⁺] er kendt, eleven regner pH. Den foerste opgave er
       bogens eksempel og skriver koncentrationen som bogen: 0,0025 M. */
    P.lavPh = function (nr) {
        var st = this.naesteStof(D.START_PH, nr);
        var h = K.rund(K.h3o(this.variation(st, nr)));
        var kommatal = nr === 0;
        var t = K.trinPhAfH(h, null, kommatal);
        var hT = kommatal ? K.decimal(h) + " M" : K.konc(h);
        var foer = "I " + st.i + " er koncentrationen af oxoniumioner [H₃O⁺] = " + hT + ".";
        return {
            navn: st.navn, stof: st.id, h: h, hTekst: hT,
            foer: foer, spm: "Hvad er pH?",
            tekst: foer + " Hvad er pH?",
            udsagn: foer + " Du skal finde pH.",
            kendt: { navn: D.STOERRELSE.h, html: stoerrelse("[H₃O⁺]") + " = " + hT },
            trin: [t],
            konklusion: function () { return st.best + " har pH " + t.facitTekst + "."; },
            slutPh: t.facit
        };
    };

    /* Fane 2: pH-metret maaler, eleven regner [H₃O⁺] og [OH⁻] */
    P.lavKonc = function (nr) {
        var st = this.naesteStof(D.START_KONC, nr);
        var ph = Math.round(this.variation(st, nr) * 100) / 100;
        var t1 = K.trinHAfPh(ph);
        var t2 = K.trinOhAfH(K.rund(t1.facit), ph);
        var foer = "pH-metret har målt pH " + K.phTekst(ph) + " i " + st.i + ".";
        var et = /et$/.test(st.best);      /* Danskvandet er surt, colaen er sur */
        return {
            navn: st.navn, stof: st.id, maalFoer: ph, ph: ph,
            foer: foer, spm: "Hvad er koncentrationen af oxoniumioner og af hydroxidioner?",
            tekst: foer + " Hvad er koncentrationen af oxoniumioner og af hydroxidioner?",
            udsagn: foer + " Du skal finde koncentrationen af oxoniumioner, [H₃O⁺], og af hydroxidioner, [OH⁻].",
            kendt: { navn: "pH", html: stoerrelse("pH") + " = " + K.phTekst(ph) },
            trin: [t1, t2],
            konklusion: function () {
                return st.best + " er " + (ph < 7 ? "sur" + (et ? "t" : "") : "basisk") + ", fordi [H₃O⁺] er " + (ph < 7 ? "større" : "mindre") + " end [OH⁻].";
            }
        };
    };

    /* Fane 3: koncentrationen staar paa flasken */
    P.lavStaerk = function (nr) {
        var alle = D.SYRER.map(function (s) { return ["syre", s]; }).concat(D.BASER.map(function (b) { return ["base", b]; }));
        var valg, c;
        if (nr < D.START_STAERK.length) {
            var s0 = D.START_STAERK[nr];
            valg = alle.filter(function (a) { return a[1].formel === s0[1]; })[0];
            c = valg[1].c[0];
        } else {
            var mig = this;
            var andre = alle.filter(function (a) { return a[1].formel !== mig.sidste; });
            valg = NK.tilfaeldig(andre);
            c = NK.tilfaeldig(valg[1].c);
        }
        var s = valg[1];
        this.sidste = s.formel;
        var syre = valg[0] === "syre", cT = "c(" + s.formel + ") = " + K.decimal(c) + " M";
        var i = syre ? s.navn.toLowerCase() : "en opløsning af " + s.navn.toLowerCase();
        var foer = "Flasken indeholder " + i + " med koncentrationen " + cT + ".";
        var opg = {
            navn: s.navn, flaske: s, syre: syre, c: c,
            foer: foer, spm: "Hvad er pH i " + (syre ? s.navn.toLowerCase() + "n" : "opløsningen") + "?",
            tekst: "Hvad er pH i " + i + " med " + cT + "?",
            udsagn: foer + " Du skal finde pH.",
            kendt: { navn: syre ? D.STOERRELSE.cs : D.STOERRELSE.cb, html: cT }
        };
        if (syre) {
            var t1 = K.trinHAfSyre(s, c);
            var t2 = K.trinPhAfH(c, null, true);
            opg.trin = [t1, t2];
            opg.slutPh = t2.facit;
            opg.skema = function () { return NK.html(s.skema); };
        } else {
            var b1 = K.trinNOh(s);
            var b2 = K.trinOhAfBase(s, c);
            var oh = K.rund(b2.facit);
            var b3 = K.trinHAfOh(oh, true);
            var h = K.rund(b3.facit);
            var b4 = K.trinPhAfH(h, [
                [-K.log10(oh), "Du har regnet −log₁₀[OH⁻]. pH regnes ud fra [H₃O⁺]."],
                [-K.log10(c), "Du har regnet −log₁₀ af koncentrationen på flasken. pH regnes ud fra [H₃O⁺]."]
            ].concat(s.n > 1 ? [[14 + K.log10(c), "Hver formelenhed " + s.formel + " giver " + s.n + " OH⁻. Find [OH⁻] først."]] : []));
            opg.trin = [b1, b2, b3, b4];
            opg.slutPh = b4.facit;
            /* n: antallet af OH⁻ er fundet; ellers staar der et ? i skemaet */
            opg.skema = function (n) {
                return NK.html(b1.skemaFoer) + " " + (n ? (s.n > 1 ? s.n + " " : "") : '<span class="tv-hvad">?</span> ') + "OH⁻(aq)";
            };
        }
        var best = syre ? s.navn + "n" : "Opløsningen af " + s.navn.toLowerCase();
        opg.konklusion = function () { return best + " har pH " + opg.trin[opg.trin.length - 1].facitTekst + "."; };
        return opg;
    };

    /* Stoerrelsen med sin farve paa tavlen: samme farve som sin raekke i skalaen */
    function stoerrelse(t) {
        var kl = t === "[H₃O⁺]" ? "h" : (t === "[OH⁻]" ? "oh" : (t === "pH" ? "ph" : ""));
        return kl ? '<b class="st-' + kl + '">' + t + "</b>" : t;
    }

    P.nyOpgave = function () {
        var nr = this.nr++;
        this.opg = this.p === "ph" ? this.lavPh(nr) : (this.p === "konc" ? this.lavKonc(nr) : this.lavStaerk(nr));
        this.status = this.opg.trin.map(function () { return "aaben"; });
        this.faerdig = false;
        this.ind = 0;
        this.maaling = null;
        this.maalt = false;
        this.visning = "--,--";
        this.info = null;
        this.venter = null;
        this.vistNogen = false;
        this.trinNr = -1;      /* startTrin nedenfor saetter trinet; kortet venter til da */
        this.hint = {};        /* Regn selv: saa langt er hintet til hvert trin */
        this.fejlTrin = {};    /* Regn selv: felterne med et forkert svar */
        R.stopDemo();
        this.tavle.vaskAf();
        if (this.opg.maalFoer !== undefined) this.maaling = { t: -0.35, ph: this.opg.maalFoer };
        this.besked("", "");
        this.startTrin(0);
        if (this.lay) this.skalLayout = true;       /* tavlen kan have flere linjer nu */
    };

    P.trin = function () { return this.opg.trin[this.trinNr]; };

    /* Bidderne i et trin: formel, tast og skriv (dem, trinet har) */
    function bider(t) {
        var b = [];
        if (t.formler) b.push("formel");
        if (t.taster) b.push("tast");
        b.push("skriv");
        return b;
    }

    P.startTrin = function (i) {
        this.trinNr = i;
        var t = this.trin();
        this.bider = bider(t);
        this.bid = this.bider[0];
        this.hjaelp = 0;
        this.formelOk = !t.formler;
        this.tastOk = false;
        this.forkerteFormler = {};
        this.valgtFormel = null;
        this.venter = null;
        this.pegKnap = false;
        this.fokusNu = this.bid === "skriv";
        this.visKort();
    };

    /* Det foerste trin, der ikke er regnet (eller -1) */
    P.foersteAabne = function () { return this.status.indexOf("aaben"); };

    /* Videre til den naeste bid i trinet */
    P.naesteBid = function () {
        var i = this.bider.indexOf(this.bid);
        if (i < this.bider.length - 1) this.bid = this.bider[i + 1];
        this.hjaelp = 0;
        this.fokusNu = this.bid === "skriv";
        this.visKort();
    };

    function rigtigFormel(t) {
        for (var i = 0; i < t.formler.length; i++) if (t.formler[i].rigtig) return t.formler[i];
        return null;
    }

    /* ----- Skiftet mellem Trin for trin og Regn selv -------------------------------------- */
    P.maadeSkiftet = function () {
        R.stopDemo();
        this.info = null;
        this.hint = {};
        this.fejlTrin = {};
        this.besked("", "");
        this.tavle.sidst = {};
        if (!this.faerdig) {
            /* Er [OH⁻] fundet, er tallet i reaktionsskemaet ogsaa kendt */
            var mig = this;
            this.opg.trin.forEach(function (t, i) { if (t.slags === N_OH && mig.status[i + 1] !== "aaben") mig.status[i] = "udfyldt"; });
            this.startTrin(this.foersteAabne());
        }
        this.skalLayout = true;
        this.visKort();
    };

    /* Maaden, opgave nr. n paa fanen regnes paa */
    P.maadeFor = function (n) { return NK.maadeValg || (n > TRIN_FOERST[this.p] ? "fri" : "trin"); };
    P.maade = function () { return this.maadeFor(this.nr); };
    P.fri = function () { return this.maade() === "fri"; };

    /* ----- Bid 1: formlen -----------------------------------------------------------------
       En formel paa kortet vaelger kun; Indsend svar sender den (indsend). */
    P.vaelgFormel = function (nr) {
        if (this.faerdig || this.venter || this.bid !== "formel") return;
        var t = this.trin();
        if (!t.formler[nr] || this.forkerteFormler[nr]) return;
        this.valgtFormel = nr;
        this.besked("", "");
    };

    P.formelSvar = function (nr) {
        var t = this.trin(), f = t.formler[nr];
        if (!f) return;
        if (!f.rigtig) {
            this.forkerteFormler[nr] = true;
            this.valgtFormel = null;
            this.pegKnap = true;
            this.besked(NK.Skort.maerke("Ikke endnu", K.formelHtml(f.forkl)), "skidt");
            this.kort.ryst();
            return;
        }
        this.valgtFormel = nr;
        this.formelValgt(false);
    };

    /* Formlen er rigtig (eller vist): den skrives paa tavlen, og kortet bliver
       med formlen i groent og Naeste, dér hvor Indsend svar stod */
    P.formelValgt = function (vist) {
        this.formelOk = true;
        this.formelVist = !!vist;
        if (vist) this.vistNogen = true;
        this.venter = "formel";
        this.pegKnap = false;
        this.besked("", "");
    };

    /* Kortets groenne knap: videre fra formlen, til naeste trin eller ny opgave */
    P.videre = function () {
        if (this.venter === "formel") {
            this.venter = null;
            this.naesteBid();
            return;
        }
        if (this.venter === "trin") {
            this.venter = null;
            this.startTrin(this.foersteAabne());
            return;
        }
        if (this.faerdig) {
            /* Trin for trin venter paa pH-metret; den, der regner selv, skal ikke vente */
            if (this.maaling && !this.fri()) { this.kort.blink(); return; }
            this.nyOpgave();
        }
    };

    /* Indsend svar: formlen, der er valgt, eller tallet i feltet paa kortet */
    P.indsend = function () {
        if (!this.kanSendes()) { this.kort.blink(); return; }
        this.pegKnap = false;
        if (this.bid === "formel") { this.formelSvar(this.valgtFormel); return; }
        this.tjek();
    };

    /* Feltet paa kortet (R1): det staar der, naar formlen er valgt */
    P.feltInput = function () {
        return this.el.skort.querySelectorAll(".sk-feltplads .sk-felt input");
    };

    P.kanSendes = function () {
        if (this.faerdig || this.venter || R.iDemo()) return false;
        if (this.bid === "formel") return this.valgtFormel !== null;
        var ind = this.feltInput();
        return ind.length > 0 && !!ind[0].value.trim();
    };

    /* ----- Bid 2: lommeregneren --------------------------------------------------------------
       Kaldes fra app.js, hver gang eleven (eller Vis tasterne) trykker =. */
    P.lommeregnerSvar = function (v) {
        if (this.faerdig) return;
        var t, vis = R.tiTekst(v);
        if (this.fri()) {
            /* Lommeregneren blander sig ikke, naar eleven regner selv, undtagen
               efter Vis tasterne: saa siger tavlen, hvordan der rundes af */
            if (R.iDemo() && this.demoTrin !== undefined) {
                t = this.opg.trin[this.demoTrin];
                this.demoTrin = undefined;
                this.besked(maerke("Hint") + "Lommeregneren viser <b>" + NK.html(vis) + "</b>. " + K.formelHtml(t.rundHint), "gul");
            }
            return;
        }
        if (this.venter === "trin") return;
        if (this.venter === "formel") this.venter = null;
        t = this.trin();
        if (!t.taster) return;
        var rigtig = t.felt === "ph" ? Math.abs(v - t.facit) < 0.006 :
            (Math.abs(v / t.facit - 1) < 0.01 || (t.alternativ && Math.abs(v / t.alternativ - 1) < 0.01));
        if (rigtig) {
            this.formelOk = true;
            this.tastOk = true;
            this.besked((R.iDemo() ? "Lommeregneren viser <b>" : "Rigtigt regnet. Lommeregneren viser <b>") + NK.html(vis) + "</b>.", R.iDemo() ? "gul" : "god");
            if (this.bid !== "skriv") { this.bid = "skriv"; this.hjaelp = 0; this.fokusNu = true; }
            this.visKort();
            return;
        }
        var fejl = t.fejl(v);
        if (fejl && this.formelOk) this.besked("Lommeregneren viser <b>" + NK.html(vis) + "</b>. " + fejl, "gul");
    };

    /* ----- Hintknappen paa kortet: hjaelp til den bid, man er ved -------------------------------- */
    /* Den gamle ene knap (selvtesten bruger den): videre eller hjaelp */
    P.knap = function () {
        if (this.faerdig || this.venter) this.videre(); else this.hjaelpKlik();
    };

    P.hjaelpKlik = function () {
        this.el.knap.blur();
        if (this.faerdig || this.venter || R.iDemo()) return;
        this.pegKnap = false;
        var t = this.trin();
        if (this.hjaelp === 0) {
            this.hjaelp = 1;
            var hint = this.bid === "formel" ? t.formelHint : (this.bid === "tast" ? t.tastHint : t.skrivHint);
            this.besked(maerke("Hint") + K.formelHtml(hint) + (this.bid === "tast" ? this.mapleLinje(t, false) : ""), "gul");
        } else if (this.bid === "formel") {
            this.formelValgt(true);
            return;
        } else if (this.bid === "tast") {
            this.besked("Se lommeregneren til højre. Den taster selv, én tast ad gangen.", "gul");
            R.demo(t.taster);
        } else {
            this.visSvar();
            return;
        }
        this.visKort();
    };

    function maerke(ord) { return NK.Skort.maerke(ord, ""); }

    P.visSvar = function () {
        R.stopDemo();
        this.trinFaerdig("", true);
    };

    /* Et trin er regnet (eller vist) */
    P.trinFaerdig = function (note, vist) {
        this.status[this.trinNr] = vist ? "vist" : "loest";
        if (vist) this.vistNogen = true;
        this.trinNote = note || "";
        this.pegKnap = false;
        this.besked("", "");
        if (this.foersteAabne() < 0) this.opgaveFaerdig();
        else this.venter = "trin";       /* kortet bliver paa trinet med Naeste trin */
        this.visKort();
    };

    P.opgaveFaerdig = function () {
        this.faerdig = true;
        this.venter = null;
        this.trinNr = this.opg.trin.length;
        var selv = this.status.every(function (s) { return s !== "vist"; });
        if (selv) {
            this.loest++;
            if (this.loest >= D.ROS_ANTAL && !this.rost) {
                this.rost = true;
                this.ventRos = 1.8;
            }
            NK.gem(this.noegle, { loest: this.loest, rost: this.rost });
        }
        if (this.opg.slutPh !== undefined) this.maaling = { t: 0, ph: this.opg.slutPh };
    };

    /* ----- Bid 3: tjekket af feltet ------------------------------------------------------
       laes: tallet i et trins felter ({ tal } eller { fejl } eller { tom }) */
    P.laes = function (t, ind) {
        if (!ind.length || !ind[0].value.trim()) return { tom: true };
        var tal;
        if (t.felt === "konc") {
            tal = K.laesKonc(ind[0].value, ind[1] ? ind[1].value : "");
            if (!tal) return { fejl: "Det kan ikke læses som et tal. Skriv fx " + (t.enkelt ? "0,35." : "2,5 i det store felt og −4 i det lille.") };
        } else {
            tal = K.laesTal(ind[0].value);
            if (!tal) return { fejl: "Det kan ikke læses som et tal. Skriv fx " + (t.felt === "ph" ? "3,45." : "2.") };
            if (t.felt === "tal" && tal.v !== Math.round(tal.v)) return { fejl: "Skriv et helt tal." };
        }
        return { tal: tal };
    };

    /* Elevens rigtige svar, som det skrives paa tavlen */
    function elevSvar(t, v) {
        if (t.felt === "ph") return K.phTekst(v);
        if (t.felt === "konc") return t.enkelt ? K.decimal(v) + " M" : K.konc(v);
        return String(v);
    }

    var SKRIV_I_FELTET = "Skriv først dit svar i det hvide felt på tavlen.";
    var UKENDT_FEJL = "Det er ikke rigtigt. Regn det igen på lommeregneren, og se på linjen under det, du tastede. Står tallene, hvor de skal?";

    P.tjek = function () {
        if (this.faerdig || this.venter) return;
        var t = this.trin();
        var felt = this.el.skort.querySelector(".sk-feltplads .sk-felt");
        var svar = this.laes(t, this.feltInput());
        if (svar.tom) { this.besked("Skriv svaret i feltet.", "peger"); return; }
        if (svar.fejl) { this.fejl(felt, svar.fejl); return; }
        var r = K.tjek(t, svar.tal);
        if (r.rigtig) {
            t.elevSvar = elevSvar(t, svar.tal.v);
            this.trinFaerdig(r.note, false);
        } else this.fejl(felt, r.besked || UKENDT_FEJL);
    };

    P.fejl = function (felt, tekst) {
        this.pegKnap = true;
        this.besked(NK.Skort.maerke("Ikke endnu", tekst), "skidt");
        this.kort.ryst();
        if (!felt) return;
        felt.classList.remove("ryst");
        void felt.offsetWidth;
        felt.classList.add("ryst");
    };

    /* ----- Regn selv: felterne paa tavlen --------------------------------------------------- */
    /* De trin, der har en linje paa tavlen */
    P.linjer = function () {
        return this.opg.trin.map(function (t, i) { return i; }).filter(function (i) { return this.opg.trin[i].slags !== N_OH; }, this);
    };

    P.friKlar = function () {
        if (this.faerdig || R.iDemo()) return false;
        var mig = this;
        return this.linjer().some(function (i) {
            var ind = mig.tavle.felter(i);
            return ind.length && ind[0].value.trim();
        });
    };

    P.friIndsend = function () {
        if (this.faerdig || R.iDemo()) return;
        var mig = this, linjer = this.linjer(), sidste = linjer[linjer.length - 1];
        var frit = this.p === "staerk";       /* mellemregningerne er frivillige */
        var rigtige = 0, note = "", fejl = null, nogen = false;
        this.fejlTrin = {};
        this.info = null;
        linjer.forEach(function (i) {
            if (mig.status[i] !== "aaben") return;
            var t = mig.opg.trin[i], svar = mig.laes(t, mig.tavle.felter(i));
            if (svar.tom) return;
            nogen = true;
            var r = svar.fejl ? { rigtig: false, besked: svar.fejl } : K.tjek(t, svar.tal);
            if (r.rigtig) {
                t.elevSvar = elevSvar(t, svar.tal.v);
                mig.status[i] = "loest";
                rigtige++;
                if (r.note) note = r.note;
                return;
            }
            mig.fejlTrin[i] = true;
            if (!fejl) fejl = { i: i, tekst: r.besked || UKENDT_FEJL };
        });
        if (!nogen) { this.besked(SKRIV_I_FELTET, "peger"); return; }
        /* Er en senere linje rigtig, er de tomme linjer foer den ogsaa regnet */
        if (frit) {
            for (var j = this.opg.trin.length - 1, fundet = false; j >= 0; j--) {
                if (this.status[j] !== "aaben") fundet = true;
                else if (fundet && !this.fejlTrin[j]) this.status[j] = "udfyldt";
            }
        }
        if (fejl) {
            var tomme = linjer.some(function (i) { return i < fejl.i && mig.status[i] === "aaben" && !mig.fejlTrin[i]; });
            this.pegKnap = true;
            this.besked(maerke("Ikke endnu") + fejl.tekst + (tomme ? " Skriv også mellemregningerne, så kan du se, hvor fejlen er." : ""), "skidt");
            return;
        }
        if (this.foersteAabne() < 0) {
            this.trinNote = note;
            this.opgaveFaerdig();
            this.besked("", "");
            return;
        }
        var mangler = this.opg.trin[this.foersteAabne()];
        if (mangler.slags === N_OH) mangler = this.opg.trin[1];
        this.besked(maerke("Rigtigt") + (note ? note + " " : "") + "Nu mangler " + (this.status[sidste] === "aaben" && frit ? NAVN.ph : mangler.stoerrelse) + ".", "god");
    };

    /* Hintene i Regn selv gaelder den foerste linje, der mangler */
    P.friHintTrin = function () {
        var i = this.foersteAabne();
        if (i >= 0 && this.opg.trin[i].slags === N_OH) i++;
        return i;
    };

    function friHintListe(t) {
        return ["Giv hint", "Vis formlen"].concat(t.taster ? ["Vis tasterne"] : [], ["Vis svaret"]);
    }

    P.friHjaelp = function () {
        if (this.faerdig || R.iDemo()) return;
        var i = this.friHintTrin();
        if (i < 0) return;
        var t = this.opg.trin[i], n = this.hint[i] || 0, hvad = friHintListe(t)[n];
        this.pegKnap = false;
        this.info = null;
        this.hint[i] = n + 1;
        if (hvad === "Giv hint") this.besked(maerke("Hint") + K.formelHtml(t.formelHint), "gul");
        else if (hvad === "Vis formlen") {
            this.besked(maerke("Hint") + "Formlen står nu på tavlen. " + (t.taster ? "Sæt tallet ind, og regn det ud på lommeregneren." : K.formelHtml(t.skrivHint)), "gul");
        } else if (hvad === "Vis tasterne") {
            this.besked("Se lommeregneren til højre. Den taster selv, én tast ad gangen.", "gul");
            this.demoTrin = i;
            R.demo(t.taster);
        } else {
            this.status[i] = "vist";
            if (i > 0 && this.opg.trin[i - 1].slags === N_OH) this.status[i - 1] = "udfyldt";
            delete this.fejlTrin[i];
            this.vistNogen = true;
            this.trinNote = "";
            if (this.foersteAabne() < 0) { this.opgaveFaerdig(); this.besked("", ""); }
            else this.besked(maerke("Svaret") + "Svaret står nu på tavlen. Regn videre med det i næste linje.", "gul");
        }
        this.visKort();
    };

    /* Eleven skriver i et felt: den roede kant om et forkert svar forsvinder */
    P.friSkrevet = function () {
        this.fejlTrin = {};
        this.visKort();
    };

    /* ----- Panelet ------------------------------------------------------------------------ */
    P.bygPanel = function () {
        var mig = this, p = this.p;
        this.el = {
            knap: NK.el(p + "-knap"),
            besked: NK.el(p + "-besked"),
            status: NK.el(p + "-status"),
            indsend: NK.el(p + "-indsend"),
            skort: NK.el(p + "-skort"),
            kort: NK.el(p + "-kort"),
            maader: NK.el(p + "-maader"),
            raekker: NK.el(p + "-raekker")
        };
        this.kort = new NK.Skort(p, {
            valg: function (j) { mig.vaelgFormel(mig.formelOrden(mig.trin())[j]); },
            hjaelp: function () { mig.hjaelpKlik(); },
            indsend: function () { mig.indsend(); },
            videre: function () { mig.videre(); }
        });
        this.tavle = new NK.Tavle(p, {
            indsend: function () { if (mig.friKlar()) mig.friIndsend(); else if (!mig.faerdig && !R.iDemo()) mig.besked(SKRIV_I_FELTET, "peger"); },
            hjaelp: function () { mig.friHjaelp(); },
            videre: function () { mig.videre(); },
            skrevet: function () { mig.friSkrevet(); }
        });
        this.skala = new NK.Phskala(p);
        /* De to maader at regne paa, teksten under navnet */
        this.el.maader.innerHTML = D.MAADER.map(function (m) {
            return '<button type="button" class="maade" data-maade="' + m.id + '"><b>' + m.navn + "</b><span>" + m.tekst + "</span></button>";
        }).join("");
        this.el.maader.addEventListener("click", function (e) {
            var k = e.target.closest("[data-maade]");
            if (!k) return;
            NK.skiftMaade(k.getAttribute("data-maade"));
            k.blur();
        });
        /* Feltet paa kortet: Enter er Indsend svar */
        this.el.skort.addEventListener("keydown", function (e) {
            if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); mig.indsend(); }
        });
        this.el.skort.addEventListener("input", function () {
            var f = mig.el.skort.querySelector(".sk-felt.ryst");
            if (f) f.classList.remove("ryst");
            mig.visKort();
        });
    };

    /* Beskeden paa kortet (eller nederst paa tavlen): hint, fejl eller et svar paa et klik */
    P.besked = function (html, klasse) {
        this.fast = { html: html ? K.hel(html) : "", klasse: klasse || "" };
        if (this.kort && this.opg) this.visKort();
    };

    /* Maple-linjen under et hint eller et svar. Den ses kun med Maple slaaet til. */
    P.mapleLinje = function (t, medSvar) {
        if (!t.maple) return "";
        var ud = "";
        if (medSvar) {
            var tokens = R.tilTokens(t.maple);
            var p = R.parse(tokens);
            try {
                var v = R.regn(p.ast);
                ud = '<span class="m-ud">' + R.mapleSvar(p.ast, v).ud + "</span>";
            } catch (e) { ud = ""; }
        }
        return '<span class="maple-linje"><span class="m-hoved">Maple</span><span class="m-ind">&gt; ' +
            NK.html(t.maple) + ";</span>" + ud + "</span>";
    };

    /* Eksemplerne ved felterne. Ingen vaeske og ingen flaske har disse tal, saa
       de kan aldrig vaere svaret paa en opgave. */
    var FX = { konc: ["2,5", "−4"], enkelt: "0,35", ph: "3,45" };

    /* Maerket ved det felt paa tavlen, der skal skrives i nu (tavle.js viser det ved
       én linje ad gangen). Niels 19. dec. 2026: "ikke 100% klart hvor man forventer
       inputtet" */
    function herHtml(t) {
        var fx = t.felt === "konc" ? (t.enkelt ? FX.enkelt + " M" : FX.konc[0] + " · 10" + NK.haevet(-4) + " M") : FX.ph;
        return '<span class="tv-her" aria-hidden="true"><span class="tv-her-boble">Skriv svaret her</span><span class="tv-her-fx">fx ' + fx + "</span></span>";
    }

    /* Feltet til svaret, paa kortet (v = "sk") eller paa tavlen ("tv"). data-k
       holder det, eleven har skrevet, naar der tegnes om. Paa tavlen er felterne
       tomme og hvide, og eksemplet staar ved siden af. */
    function feltHtml(t, nr, v) {
        var sk = v === "sk";
        function fx(tekst) { return sk ? ' placeholder="fx ' + tekst + '"' : ""; }
        var ind = '<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="t' + nr;
        var kl = 'class="' + v + "-felt-in";
        if (t.felt === "konc" && t.enkelt) {
            return "<" + (sk ? "div" : "span") + ' class="' + v + "-felt " + v + '-felt-enkelt">' + (sk ? '<span class="sk-felt-pre">' + t.stoerrelse + " =</span>" : "") +
                ind + 'c" ' + kl + '"' + fx(FX.enkelt) + ' aria-label="' + t.stoerrelse + '"><span class="' + v + '-felt-enh">M</span></' + (sk ? "div" : "span") + ">";
        }
        if (t.felt === "konc") {
            return "<" + (sk ? "div" : "span") + ' class="' + v + "-felt " + v + '-felt-konc">' + (sk ? '<span class="sk-felt-pre">' + t.stoerrelse + " =</span>" : "") +
                ind + 'm" ' + kl + ' mant"' + fx(FX.konc[0]) + ' aria-label="' + t.stoerrelse + ', tallet foran · 10">' +
                '<span class="' + v + '-felt-mid">· 10</span>' +
                ind + 'e" ' + kl + ' eksp"' + fx(FX.konc[1]) + ' aria-label="' + t.stoerrelse + ', eksponenten">' +
                '<span class="' + v + '-felt-enh">M</span></' + (sk ? "div" : "span") + ">";
        }
        if (t.felt === "tal") {
            return '<div class="sk-felt sk-felt-tal"><span class="sk-felt-pre">' + t.skemaFoer + "</span>" +
                ind + 't" class="sk-felt-in lille" placeholder=" " aria-label="Antal OH⁻">' +
                '<span class="sk-felt-enh">' + t.skemaEfter + "</span></div>";
        }
        return "<" + (sk ? "div" : "span") + ' class="' + v + "-felt " + v + '-felt-ph">' + (sk ? '<span class="sk-felt-pre">pH =</span>' : "") +
            ind + 'p" ' + kl + '"' + fx(FX.ph) + ' aria-label="pH"></' + (sk ? "div" : "span") + ">";
    }

    /* Formlerne i en fast, blandet raekkefoelge pr. trin */
    P.formelOrden = function (t) {
        if (!t.orden) t.orden = NK.bland(t.formler.map(function (f, k) { return k; }));
        return t.orden;
    };

    /* Navnet paa det, trinet regner ud fra */
    P.fraNavn = function (t) {
        return t.fra === "c" ? "c(" + this.opg.flaske.formel + ")" : NAVN[t.fra];
    };

    /* Det, kortet siger om den bid, eleven er ved */
    P.bidTekst = function () {
        var t = this.trin();
        if (this.bid === "formel") return "Hvilken formel giver " + t.stoerrelse + ", når du kender " + this.fraNavn(t) + "?";
        if (this.bid === "tast") return K.formelHtml(t.tastTekst);
        return K.formelHtml(t.spmKort || t.skrivTekst);
    };

    /* Den store linje paa kortet: spoergsmaalet eller handlingen (R6, body.stort) */
    function stor(html) { return '<span class="sk-spm sk-linje">' + html + "</span>"; }

    /* ----- Det, der staar paa kortet, tavlen, skalaen og i panelet ----------------------------- */
    P.visKort = function () {
        if (!this.kort || !this.opg) return;
        if (!this.faerdig && !this.opg.trin[this.trinNr]) return;      /* en ny opgave er ved at blive stillet op */
        var fri = this.fri();
        NK.saetTekst(this.p + "-loest", String(this.loest));
        if (this.el.skort.hidden !== fri) this.el.skort.hidden = fri;
        this.visPanel();
        if (!fri) this.visPapir();
        this.tavle.vis(this.tavleData());
        this.skala.vis(this.skalaData());
    };

    P.visPanel = function () {
        var mig = this, kn = this.el.maader.children, i, nu = this.maade();
        for (i = 0; i < kn.length; i++) {
            var til = kn[i].getAttribute("data-maade") === nu;
            if (kn[i].classList.contains("til") !== til) {
                kn[i].classList.toggle("til", til);
                kn[i].setAttribute("aria-pressed", til ? "true" : "false");
            }
        }
        /* De regnede trin som Maple-kode (ses kun med Maple slaaet til) */
        var html = this.opg.trin.map(function (t, j) { return mig.status[j] === "aaben" ? "" : mig.mapleLinje(t, true); }).join("");
        if (this.sidstMaple !== html) { this.sidstMaple = html; this.el.raekker.innerHTML = html; }
    };

    /* Papirkortet: opgaven, trinet og bidden, formlerne, beskeden, Giv hint og
       Indsend svar. Efter en rigtig formel, et rigtigt trin og den sidste
       beregning bliver kortet med forklaringen og knappen videre. */
    P.visPapir = function () {
        var mig = this, opg = this.opg, flere = opg.trin.length > 1;
        var o = { chip: "Opgave " + this.nr, tekst: opg.udsagn, besked: this.fast, hint: null, indsend: null };
        var l = this.linje();
        if (l && (this.info || !o.besked.html)) o.besked = { html: l, klasse: "peger" };
        if (this.faerdig) {
            /* Kortet bliver paa opgavens spoergsmaal med ✓ Rigtigt; beregningen staar paa tavlen */
            o.tekst = opg.tekst;
            o.bliv = {
                vist: this.vistNogen,
                tekst: (this.trinNote ? this.trinNote + " " : "") + (this.maaling ? this.F.status.maaler :
                    this.F.status.faerdig.replace("{ph}", "<b>" + K.phTekst(opg.slutPh !== undefined ? opg.slutPh : 0) + "</b>") +
                    (this.maadeFor(this.nr + 1) === "fri" ? " I den næste opgave regner du selv på tavlen." : "")),
                knap: this.maaling ? "" : "Ny opgave →"
            };
            this.kort.vis(o);
            return;
        }
        var t = this.trin();
        if (flere) o.chip += " · Trin " + (this.trinNr + 1) + " af " + opg.trin.length;
        if (this.venter === "trin") {
            o.ekstra = '<p class="sk-trin">' + stor(K.formelHtml(t.spmKort || t.skrivTekst)) + "</p>";
            o.bliv = { vist: this.status[this.trinNr] === "vist", knap: "Næste trin →",
                tekst: (t.slags === N_OH ? "Se reaktionsskemaet på tavlen." : "Beregningen står på tavlen.") + (this.trinNote ? " " + this.trinNote : "") };
            this.kort.vis(o);
            return;
        }
        o.ekstra = '<p class="sk-trin">' + stor(this.bidTekst()) + "</p>";
        if (this.bid === "formel") {
            o.svar = this.formelOrden(t).map(function (k) {
                var kl = "";
                if (mig.venter === "formel") kl = t.formler[k].rigtig ? (mig.formelVist ? "svar-vist" : "rigtig") : (mig.forkerteFormler[k] ? "forkert" : "dim");
                else if (mig.forkerteFormler[k]) kl = "forkert";
                else if (mig.valgtFormel === k) kl = "valgt";
                return { html: K.fHtml(t.formler[k]), kl: kl };
            });
            o.laast = this.venter === "formel";
        } else {
            o.felt = feltHtml(t, this.trinNr, "sk");
        }
        if (this.venter === "formel") {
            o.bliv = { vist: this.formelVist, knap: "Næste →", tekst: "Formlen står nu på tavlen." };
            this.kort.vis(o);
            return;
        }
        var demo = R.iDemo();
        o.hint = { tekst: demo ? "Taster …" : KNAP[this.bid][Math.min(this.hjaelp, 1)], svar: this.hjaelp > 0, peg: this.pegKnap, laast: demo };
        o.indsend = { tekst: "Indsend svar", klar: this.kanSendes() };
        this.kort.vis(o);
        this.visKortIgen = demo;
        if (this.fokusNu && this.bid === "skriv") {
            this.fokusNu = false;
            var ind = this.feltInput();
            if (ind.length && document.activeElement !== ind[0] && this.L.canvas.clientWidth) ind[0].focus({ preventScroll: true });
        }
    };

    /* Saa mange af trinets dele er skrevet paa tavlen (formlen, tallet sat ind,
       svaret) */
    P.antalDele = function (i) {
        var t = this.opg.trin[i], alle = t.dele.length;
        if (this.status[i] !== "aaben") return alle;
        var n;
        if (this.fri()) {
            var h = this.hint[i] || 0;
            n = h >= 3 && t.taster ? 2 : (h >= 2 ? 1 : 0);
        } else {
            if (i !== this.trinNr || !this.formelOk) return 0;
            n = t.taster && (this.tastOk || (this.bid === "tast" && this.hjaelp > 0)) ? 2 : 1;
        }
        return Math.min(n, alle - 1);
    };

    P.tavleData = function () {
        var mig = this, opg = this.opg, fri = this.fri(), linjer = this.linjer();
        var foerste = fri ? this.friHintTrin() : this.trinNr;
        var o = { fri: fri, navne: linjer.length < 3, laeg: !this.lay ? "" : (this.lay.smal ? "smal" : (linjer.length > 2 && this.lay.tb > 800 ? "mange" : "")) };
        o.kendt = { navn: opg.kendt.navn, html: opg.kendt.html };
        if (opg.skema) {
            /* I Regn selv kommer skemaet med det foerste hint eller svar */
            var nKendt = opg.syre || this.status[0] !== "aaben";
            if (!fri || nKendt && !opg.syre || (this.hint[this.linjer()[0]] || 0) > 0 || this.status[linjer[0]] !== "aaben") o.kendt.ekstra = opg.skema(nKendt || fri);
            o.kendt.ekstraFuld = opg.skema(true);
        }
        o.raekker = linjer.map(function (i, nr) {
            var t = opg.trin[i], st = mig.status[i];
            var dele = t.dele.slice();
            if (t.elevSvar) dele[dele.length - 1] = [t.elevSvar, dele[dele.length - 1][1]];
            return {
                i: i, nr: fri || mig.faerdig || i <= mig.trinNr || st !== "aaben" ? nr + 1 : "", navn: D.STOERRELSE[t.til], v: stoerrelse(t.stoerrelse), dele: dele, antal: mig.antalDele(i),
                status: st === "aaben" && mig.fejlTrin[i] ? "fejl" : st,
                aktiv: !mig.faerdig && i === foerste,
                spoerg: st === "aaben",
                felt: fri && st === "aaben" ? feltHtml(t, i, "tv") + herHtml(t) : "",
                ses: fri || mig.faerdig || i <= mig.trinNr || st !== "aaben" || nr === linjer.length - 1
            };
        });
        /* Trin for trin: kun de linjer, opgaven er naaet til (R13), og det, der skal findes til sidst */
        o.alle = o.raekker;
        o.raekker = o.raekker.filter(function (r) { return r.ses; });
        o.konklusionFuld = opg.konklusion();
        o.konklusion = this.faerdig ? o.konklusionFuld : "";
        if (!fri) return o;

        /* Paa fane 3 er mellemregningerne frivillige, saa maerket staar ved pH, til
           eleven har bedt om et hint eller er gaaet i gang med mellemregningerne */
        o.herSidst = this.p === "staerk" && linjer.every(function (i) { return mig.status[i] === "aaben" && !mig.hint[i]; });

        o.chip = "Opgave " + this.nr;
        o.foer = K.hel(opg.foer);
        o.spm = K.hel(opg.spm);
        var l = this.linje(), demo = R.iDemo();
        if (this.faerdig) {
            o.besked = { klasse: this.vistNogen ? "svar" : "god", html: '<span class="tv-rigtigt">' + (this.vistNogen ? "Svaret" : "✓ Rigtigt") + "</span> " +
                (this.trinNote ? this.trinNote + " " : "") + (this.maaling ? "" : this.F.status.faerdig.replace("{ph}", K.phTekst(opg.slutPh || 0))) };
            o.videre = "Ny opgave →";
            o.fokusVidere = false;
            return o;
        }
        o.besked = l && (this.info || !this.fast.html) ? { html: l, klasse: "peger" } :
            (this.fast.html ? this.fast : { html: this.friNote(), klasse: "note" });
        var hi = this.friHintTrin(), liste = friHintListe(opg.trin[hi]);
        o.hint = { tekst: demo ? "Taster …" : liste[Math.min(this.hint[hi] || 0, liste.length - 1)], peg: this.pegKnap, laast: demo };
        o.indsend = { klar: this.friKlar() };
        this.visKortIgen = demo;
        return o;
    };

    /* Den stille linje nederst paa tavlen, naar der ikke er andet at sige */
    P.friNote = function () {
        var foerste = !NK.maadeValg && this.nr === TRIN_FOERST[this.p] + 1;      /* fanen er lige gaaet over til Regn selv */
        if (this.p === "staerk") return (foerste ? "Nu regner du selv. " : "") + "Du må gerne nøjes med at skrive pH.";
        return foerste ? "Nu regner du selv på tavlen. Vil du have kortet igen, så vælg Trin for trin til højre." : "";
    };

    /* Stregen paa pH-skalaen staar, saa snart en af stoerrelserne er kendt */
    P.skalaData = function () {
        var opg = this.opg, mig = this, o = { oh: this.p === "konc" || !!(opg.flaske && !opg.syre), sted: null, ph: null, h: null, ohv: null };
        var v = {};
        if (opg.h) { v.h = opg.hTekst; o.sted = K.ph(opg.h); }
        if (opg.ph !== undefined) { v.ph = K.phTekst(opg.ph); o.sted = opg.ph; }
        opg.trin.forEach(function (t, i) {
            if (t.slags === N_OH || mig.status[i] === "aaben") return;
            v[t.til] = t.elevSvar || t.facitTekst;
            if (o.sted === null) o.sted = t.til === "h" ? K.ph(t.facit) : (t.til === "oh" ? 14 + K.log10(t.facit) : t.facit);
        });
        if (o.sted === null) return o;
        o.sted = Math.round(o.sted * 100) / 100;
        o.ph = v.ph || "?";
        o.h = v.h || "?";
        if (o.oh) o.ohv = v.oh || "?";
        return o;
    };

    /* Det, kortet eller tavlen siger ud over beskeden: et svar paa et klik i
       scenen, lommeregneren, der taster, og pH-metret */
    P.linje = function () {
        if (this.info) return this.info.tekst;
        if (R.iDemo()) return "Lommeregneren taster selv. Se tasterne lyse op én ad gangen.";
        if (this.maaling && this.maaling.t > 0 && !this.faerdig) return "pH-metret måler pH i " + NK.html(this.opg.navn.toLowerCase()) + ".";
        return "";
    };

    P.visInfo = function (tekst) {
        this.info = { tekst: tekst, ur: INFO };
        this.visKort();
    };

    /* ----- Layout ----------------------------------------------------------------------
       Til venstre en smal spalte med vaesken paa bordet og pH-metret paa hylden
       over den; tavlen og skalaen har resten af scenen. */
    P.layout = function () {
        var W = this.L.b, H = this.L.h;
        this.skalLayout = false;
        var lay = { W: W, H: H, smal: W < 640 };
        var kant = NK.klamp(W * 0.012, 8, 18);
        lay.kant = kant;
        lay.bordY = Math.round(H - NK.klamp(H * 0.06, 30, 56));
        lay.px = NK.klamp(Math.min(W * 0.018, H * 0.03), 12, 17);
        lay.spalte = lay.smal ? 0 : Math.round(NK.klamp(W * 0.2, 150, 300));
        lay.x0 = lay.smal ? kant : lay.spalte;
        lay.tb = W - lay.x0 - kant;
        lay.top = this.fri() ? 12 : 10 + this.kortZone() + 8;
        this.lay = lay;

        /* Skalaen staar lige over bordet, tavlen mellem kortet og skalaen */
        var sk = this.skala.rod, tv = this.tavle.rod;
        sk.classList.toggle("smal", lay.smal);
        sk.style.fontSize = NK.klamp(lay.tb * 0.0155, 12, 18).toFixed(1) + "px";
        this.skala.vis(this.skalaData());
        this.saetPlads(sk, lay.x0, 0, lay.tb);
        lay.skalaH = sk.offsetHeight;
        lay.skalaY = lay.bordY - 8 - lay.skalaH;
        lay.tavleH = Math.max(120, lay.skalaY - 8 - lay.top);
        this.saetPlads(sk, lay.x0, lay.skalaY, lay.tb);
        this.saetPlads(tv, lay.x0, lay.top, lay.tb, lay.tavleH);
        /* Papirkortet staar over tavlen i samme spalte */
        var kb = Math.max(Math.min(lay.tb, 1000), Math.min(860, W - 24)), kort = this.el.skort;      /* paa en smal skaerm bredere end tavlen */
        kort.style.left = Math.round(NK.klamp(lay.x0 + (lay.tb - kb) / 2, 12, Math.max(12, W - 12 - kb))) + "px";
        kort.style.right = "auto";
        kort.style.width = Math.round(kb) + "px";
        var o = this.tavleData();
        o.raekker = o.alle;
        lay.tavlePx = this.tavle.passer(o, 11, NK.klamp(lay.tb * 0.026, 14, 30));
        this.skala.placer();

        /* Vaesken eller flasken paa bordet og pH-metret paa hylden */
        var sp = lay.spalte || 150;
        var hi = NK.klamp(Math.min((lay.bordY - (10 + this.kortZone())) * 0.46, sp * 0.86), 56, 270);
        lay.hi = hi;
        lay.kop = { x: kant + 24, y: lay.bordY };
        var gb = this.p === "staerk" ? hi * 90 / 140 : Tg.stofBredde(hi);
        lay.glas = { x: sp * 0.56, b: gb };
        var mh = NK.klamp(hi * 0.78, 50, 210), mb = mh * 80 / 140;
        lay.hylde = { y: lay.bordY - hi - NK.klamp(hi * 0.16, 14, 36), x0: kant, x1: 0 };
        lay.meter = { x: kant + 8 + mb / 2, bund: lay.hylde.y, h: mh, b: mb };
        lay.hylde.x1 = lay.meter.x + mb / 2 + 8;
        lay.elektrode = { x: Math.max(lay.glas.x + (this.p === "staerk" ? 0 : gb * 0.12), lay.hylde.x1 + 14), l: NK.klamp(hi * 0.42, 30, 78) };
        this.saetAnker(this.p + "-anker-glas", lay.glas.x - gb / 2 - 8, lay.bordY - hi - 6, gb + 16, hi + 28);
        this.saetAnker(this.p + "-anker-meter", lay.meter.x - mb / 2 - 6, lay.hylde.y - mh - 8, mb + 12, mh + 18);
    };

    /* Den plads, papirkortet har oeverst i scenen (selvtesten maaler den) */
    P.kortZone = function () { return NK.Skort.zone(this.L.canvas, 206, 222); };      /* stort spoergsmaal og feltet paa kortet */

    P.saetPlads = function (e, x, y, b, h) {
        e.style.left = Math.round(x) + "px";
        e.style.top = Math.round(y) + "px";
        e.style.width = Math.round(b) + "px";
        if (h !== undefined) e.style.height = Math.round(h) + "px";
    };

    P.saetAnker = function (id, x, y, b, h) {
        var e = NK.el(id);
        if (e) this.saetPlads(e, x, y, b, h);
    };

    P.tilpas = function () {
        var nyt = this.L.tilpas();
        if (!this.L.canvas.clientWidth) { this.skalLayout = true; return; }      /* fanen er skjult */
        if (nyt || !this.lay || this.skalLayout) { this.layout(); this.visKort(); }
    };

    /* ----- Tegneloekken ---------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        if (this.ind < 1) this.ind = Math.min(1, this.ind + dt / POP);
        var m = this.maaling;
        if (m) {
            m.t += dt / MAALER;
            if (m.t < 0.3) this.visning = "--,--";
            else if (m.t < 0.8) this.visning = K.phTekst(NK.lerp(7, m.ph, NK.blod((m.t - 0.3) / 0.5)));   /* glider roligt fra 7,00 (R23) */
            else this.visning = K.phTekst(m.ph);
            if (m.t >= 1) {
                this.maaling = null;
                this.maalt = true;
                this.visning = K.phTekst(m.ph);
            }
        }
        if (this.info) {
            this.info.ur -= dt;
            if (this.info.ur <= 0) this.info = null;
        }
        if (this.ventRos > 0) {
            this.ventRos -= dt;
            if (this.ventRos <= 0 && this.laererRos) this.laererRos(D.ROS[this.p]);
        }
        this.visKort();
        if (this.visKortIgen !== R.iDemo()) { this.visKortIgen = R.iDemo(); this.visKort(); }
        if (this.opdaterLaerer) this.opdaterLaerer(dt);
    };

    /* Elektrodens spids: i hvile over glasset, dykket under maalingen */
    P.elektrodeSpids = function () {
        var lay = this.lay, x = lay.elektrode.x, staerk = this.p === "staerk";
        var hvile = { x: x, y: lay.bordY - lay.hi - (staerk ? 12 : 4) };
        var m = this.maaling;
        if (!m || m.t <= 0) return hvile;
        var ned = lay.bordY - lay.hi * (staerk ? 0.72 : 0.42);
        var t = m.t, u = t < 0.2 ? NK.blod(t / 0.2) : (t > 0.88 ? 1 - NK.blod((t - 0.88) / 0.12) : 1);
        return { x: x, y: NK.lerp(hvile.y, ned, u) };
    };

    P.tegn = function () {
        var ctx = this.L.ctx, lay = this.lay;
        if (!lay) return;
        var opg = this.opg;
        Tg.rum(ctx, lay.W, lay.H, lay.bordY + 12);
        Tg.bord(ctx, 0, lay.W, lay.bordY, lay.H);
        if (!lay.smal) {
            /* pH-metret paa hylden */
            var M = lay.meter;
            Tg.hylde(ctx, lay.hylde.x0, lay.hylde.x1, lay.hylde.y);
            var ud = Tg.phmeter(ctx, M.x, M.bund, M.h, this.visning, { lys: this.over && this.over.slags === "meter" ? 0.8 : 0 });

            /* Glasset eller flasken, der springer frem */
            var gl = lay.glas, k = NK.pop(this.ind);
            var lysGlas = this.over && this.over.slags === "glas" ? 0.8 : 0;
            var sp = this.elektrodeSpids();
            if (this.p === "staerk") Tg.elektrode(ctx, ud, sp.x, sp.y, lay.elektrode.l);
            ctx.save();
            ctx.translate(gl.x, lay.bordY);
            ctx.scale(k, k);
            if (this.p === "staerk") {
                var fl = opg.flaske;
                Tg.flaske(ctx, 0, 0, gl.b, [
                    { t: fl.formel, px: NK.klamp(gl.b * 0.2, 10, 24), vaegt: "800" },
                    { t: K.decimal(opg.c) + " M", px: NK.klamp(gl.b * 0.16, 9, 20), vaegt: "700" }
                ], null, { lys: lysGlas });
            } else Tg.stof(ctx, opg.stof, 0, 0, lay.hi, { lys: lysGlas });
            ctx.restore();
            if (this.p !== "staerk") Tg.elektrode(ctx, ud, sp.x, sp.y, lay.elektrode.l);
            Tg.navn(ctx, opg.navn, gl.x, lay.bordY + 15, NK.klamp(lay.px, 12, 16));
        }
        this.tegnOver();
    };

    /* Kemichael gaar foran tavlen, saa han har sit eget laerred oeverst */
    P.tegnOver = function () {
        if (!this.laererTegnOver) return;
        var L = this.laerer, fremme = L && (L.scene || L.taleAlfa > 0.01 || L.x > -100);
        if (!fremme && !this.overTegnet) return;
        this.Lover.tilpas();
        this.Lover.ctx.clearRect(0, 0, this.Lover.b, this.Lover.h);
        this.laererTegnOver(this.Lover.ctx);
        this.overTegnet = fremme;
    };

    /* ----- Musen ------------------------------------------------------------------------- */
    P.hvadErUnder = function (pt) {
        var lay = this.lay;
        if (!lay) return null;
        if (this.laererUnder && this.laererUnder(pt.x, pt.y)) return { slags: "laerer" };
        if (lay.smal) return null;
        var M = lay.meter;
        if (Math.abs(pt.x - M.x) <= M.b / 2 && pt.y <= M.bund && pt.y >= M.bund - M.h) return { slags: "meter" };
        var gl = lay.glas;
        if (Math.abs(pt.x - gl.x) <= gl.b / 2 && pt.y <= lay.bordY && pt.y >= lay.bordY - lay.hi) return { slags: "glas" };
        return null;
    };

    P.koblMus = function () {
        var mig = this, c = this.L.canvas;
        c.addEventListener("pointermove", function (e) {
            mig.over = mig.hvadErUnder(mig.L.punkt(e));
            c.style.cursor = mig.over ? "pointer" : "default";
        });
        c.addEventListener("pointerleave", function () { mig.over = null; c.style.cursor = "default"; });
        c.addEventListener("pointerup", function (e) { mig.klik(mig.L.punkt(e)); });
    };

    P.klik = function (pt) {
        if (this.laererKlik && this.laererKlik(pt.x, pt.y)) return;
        var u = this.hvadErUnder(pt);
        if (!u) return;
        var opg = this.opg;
        if (u.slags === "meter") {
            if (this.maaling) this.visInfo("pH-metret måler lige nu.");
            else if (this.maalt) this.visInfo("pH-metret viser pH <b>" + this.visning + "</b>.");
            else this.visInfo("pH-metret måler pH, når du har regnet pH ud.");
        } else if (u.slags === "glas") {
            if (opg.flaske) this.visInfo("På flasken står den formelle koncentration: c(" + NK.html(opg.flaske.formel) + ") = " + K.decimal(opg.c) + " M.");
            else if (opg.h) this.visInfo("Koncentrationen af oxoniumioner i " + NK.html(D.stof(opg.stof).i) + " er " + opg.hTekst + ".");
            else this.visInfo("pH i " + NK.html(D.stof(opg.stof).i) + " er " + K.phTekst(opg.ph) + ".");
        }
    };

    /* Tastaturet uden for felterne gaar til lommeregneren */
    P.tast = function (e) { return R.tast(e); };

    P.nulstil = function () { this.nyOpgave(); };

    /* ----- De tre faner ------------------------------------------------------------------
       Kemichaels praesentation er taget ud ved den lette gennemgang 18. dec.
       2026 (R25). Han kommer kun med rosen og paaskeaegget (js/laerer.js). */

    function fane(p) {
        function Fane() { SimRegn.call(this, p); }
        Fane.prototype = Object.create(SimRegn.prototype);
        Fane.prototype.constructor = Fane;
        return Fane;
    }

    NK.SimRegn = SimRegn;
    NK.SimPh = fane("ph");
    NK.SimKonc = fane("konc");
    NK.SimStaerk = fane("staerk");
}());
