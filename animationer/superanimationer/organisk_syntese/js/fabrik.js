/* =====================================================================
   fabrik.js - spillet: Fabrikken

   Et taktisk spil uden ure (Niels 27. dec. 2026). Hver uge er en opgave:
   ordrerne er synlige fra start med faste priser, kolben kan kun koere et
   vist antal gange, og eleven vaelger de ordrer og det udstyr, der giver
   det stoerste overskud. js/plan.js kender ugerne og det bedst mulige.

     * Ordren giver kun stoffets navn; eleven finder selv syren og
       alkoholen ud fra navnet og laver syren ved oxidation, hvis butikken
       ikke har den. Er stoffet lavet foer, staar raavarerne og koerslerne
       paa ordrekortet.
     * Overskuddet er det, kunderne har betalt, minus det, der er koebt og
       lejet. Hver uge begynder paa 0 kr. med et tomt lager, og eleven kan
       altid koebe ind.
     * En koersel er brugt, naar en reaktion gaar i gang. En blanding, der
       ikke kan reagere, koster kun stofferne.
     * Fra uge 2 kan kolben koere med to portioner, og fra uge 4 kan der
       lejes ét stykke udstyr om ugen.
     * Afslut ugen viser resultatet med en til tre stjerner, et raad og den
       bedste plan. Ugen kan proeves igen, og naeste uge er altid aaben.
     * Titlerne foelger stjernerne i alt.

   Fabrikken huskes i browseren. Efter en levering bliver kortet paa den
   leverede ordre (blivPaa i fane.js), til eleven trykker Videre.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemi;
    var Plan = NK.Plan;
    var F = D.FABRIK;
    var NOEGLE = "nk-orgsyn3-fabrik";
    var GAMMEL = "nk-sb4.5-fabrik2";     /* gen 2's fabrik: kun esterkortet tages med, og den roeres ikke */
    var AFSLUT = "Afslut ugen";
    var IGEN = "Prøv ugen igen ↺";

    function Fabrik() {
        K.start();
        K.rute("");                  /* reglerne regner alle estere ud, saa de har navn og vaerdi */
        this.navn = "fb";
        this.el = {};
        this.startStatus();
        this.R = new NK.Reaktor("fb", this);
        this.hentGemt();
        this.vistPenge = this.overskud();
        this.kortet = new NK.Esterkort(this);
        this.butik = new NK.Butik(this);
        this.R.bygHylde();
        var mig = this;
        NK.el("fb-butikknap").addEventListener("click", function () { mig.aabnButik(); });
        NK.el("fb-kortknap").addEventListener("click", function () { mig.kortet.aabn(); });
        NK.el("fb-udstyr").addEventListener("click", function () { mig.aabnButik(); });
        NK.el("fb-afslut").addEventListener("click", function () { mig.afslut(); });
        NK.el("fb-igen").addEventListener("click", function () { mig.sikker("fb-igen", IGEN, function () { mig.startUge(mig.uge.nr); }); });
        NK.el("fb-forrige").addEventListener("click", function () { mig.sikker("fb-forrige", "‹", function () { mig.startUge(mig.uge.nr - 1); }); });
        NK.el("fb-naesteuge").addEventListener("click", function () { mig.sikker("fb-naesteuge", "›", function () { mig.startUge(mig.uge.nr + 1); }); });
        NK.el("re-igen").addEventListener("click", function () { mig.lukResultat(); mig.startUge(mig.uge.nr); });
        NK.el("re-naeste").addEventListener("click", function () { mig.lukResultat(); mig.startUge(mig.uge.nr + 1); });
        NK.el("re-raadknap").addEventListener("click", function () { mig.visRaad(); });
        NK.el("re-planknap").addEventListener("click", function () { mig.visPlan(); });
        this.visAlt();
        this.naesteLinje();
        this.visKnap();
    }

    var P = Fabrik.prototype;
    NK.Fane.paa(P, "fb");

    /* ----- Tilstanden ----------------------------------------------------------- */
    /* Ugen begynder: tomt lager, 0 kr. og alle ordrerne */
    P.nyUge = function (nr) {
        this.uge = Plan.uge(Math.max(1, nr));
        this.naaet = Math.max(this.naaet || 1, this.uge.nr);
        this.lager = {};
        this.ordrer = this.uge.ordrer.map(function (o) { return { kunde: o.kunde, maal: o.maal, pris: o.pris, leveret: false }; });
        this.aktiv = -1;
        this.ind = 0;
        this.ud = 0;
        this.koersler = this.uge.koersler;
        this.udstyr = {};
    };

    P.nyFabrik = function () {
        this.stjerner = {};
        this.bedst = {};
        this.kendt = {};
        this.naaet = 1;
        this.nyUge(1);
    };

    function heltal(v, mindst, hoejst) { return typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= mindst && v <= hoejst; }

    /* Et spil gemt før 1. dec. 2026 har esternavne uden parentes:
       ethylethanoat -> ethyl(ethanoat), methyl-2-hydroxybenzoat -> methyl(2-hydroxybenzoat) */
    function nytNavn(t) {
        var m = /^(.*yl)-?((?:2-hydroxy)?[a-z]+oat)$/.exec(String(t));
        return m ? m[1] + "(" + m[2] + ")" : t;
    }

    function rensKendt(o) {
        var ud = {};
        if (o && typeof o === "object") Object.keys(o).forEach(function (k) { if (o[k]) ud[nytNavn(k)] = 1; });
        return ud;
    }

    /* Det gemte tages kun med, naar det kan bruges. Ellers begynder den del forfra */
    P.hentGemt = function () {
        this.nyFabrik();
        var g = NK.hent(NOEGLE, null), mig = this;
        if (!g || typeof g !== "object") {
            var gl = NK.hent(GAMMEL, null);
            if (gl && typeof gl === "object") this.kendt = rensKendt(gl.kendt);
            return;
        }
        this.kendt = rensKendt(g.kendt);
        Object.keys(g.stjerner || {}).forEach(function (nr) {
            if (!heltal(+nr, 1, 999) || !heltal(g.stjerner[nr], 0, 3)) return;
            mig.stjerner[nr] = g.stjerner[nr];
            if (g.bedst && heltal(g.bedst[nr], -1e6, 1e6)) mig.bedst[nr] = g.bedst[nr];
        });
        if (heltal(g.naaet, 1, 999)) this.naaet = g.naaet;
        this.nyUge(heltal(g.uge, 1, 999) ? g.uge : 1);
        var n = g.nu;
        if (!n || !Array.isArray(n.leveret) || n.leveret.length !== this.ordrer.length ||
            !heltal(n.ind, 0, 1e6) || !heltal(n.ud, 0, 1e6) || !heltal(n.koersler, 0, this.uge.koersler + 1)) return;
        this.ind = n.ind;
        this.ud = n.ud;
        this.koersler = n.koersler;
        n.leveret.forEach(function (l, i) { mig.ordrer[i].leveret = !!l; });
        if (n.udstyr && Plan.udstyrPris(this.uge, n.udstyr)) this.udstyr[n.udstyr] = 1;
        Object.keys(n.lager || {}).forEach(function (id) { if (K.stof(id) && heltal(n.lager[id], 1, 99)) mig.lager[id] = n.lager[id]; });
    };

    P.gem = function () {
        NK.gem(NOEGLE, { uge: this.uge.nr, naaet: this.naaet, stjerner: this.stjerner, bedst: this.bedst, kendt: this.kendt,
            nu: { lager: this.lager, leveret: this.ordrer.map(function (o) { return o.leveret; }), ind: this.ind, ud: this.ud,
                koersler: this.koersler, udstyr: this.lejet() } });
    };

    P.overskud = function () { return this.ind - this.ud; };
    P.lejet = function () { return Object.keys(this.udstyr)[0] || null; };
    P.harUdstyr = function () { return Object.keys(this.uge.udstyr).length > 0; };
    /* Delene kommer foerst, naar de bruges: to portioner fra uge 2 */
    P.maaTo = function () { return this.uge.nr >= 2; };
    P.stjernerIalt = function () {
        var s = this.stjerner;
        return Object.keys(s).reduce(function (n, nr) { return n + s[nr]; }, 0);
    };
    P.titelNr = function () {
        var n = this.stjernerIalt(), nr = 0;
        F.titler.forEach(function (t, i) { if (n >= t.fra) nr = i; });
        return nr;
    };
    P.startet = function () { return this.ind > 0 || this.ud > 0; };

    /* En ny uge, eller den samme forfra */
    P.startUge = function (nr) {
        if (nr < 1) return;
        this.bliv = null;
        this.R.nulstil();
        this.R.saetBet(false, false);
        this.R.saetPortion(1);
        this.nyUge(nr);
        this.butik.kurv = {};
        this.vistPenge = 0;
        this.gem();
        this.R.bygHylde();
        this.nulstilHjaelp();
        this.visAlt();
        this.naesteLinje();
        this.visKnap();
    };

    /* Alt forfra, ogsaa stjernerne og esterkortet (Nulstil alt i index.html) */
    P.forfra = function () {
        this.lukResultat();
        this.butik.luk();
        this.nyFabrik();
        this.startUge(1);
    };

    /* To tryk, hvis ugen er i gang, saa man ikke mister den ved et uheld */
    P.sikker = function (id, tekst, fn) {
        if (this.R.auto) return;
        var e = NK.el(id);
        if (this.startet() && this.bekraeftId !== id) {
            this.slipBekraeft();
            this.bekraeftId = id;
            this.bekraeftTekst = tekst;
            this.bekraeftT = 4;
            e.classList.add("advar");
            if (id === "fb-igen") e.textContent = "Tryk igen for at begynde forfra";
            else this.kortBesked("Ugen er i gang. Tryk igen for at skifte uge.", 4);
            return;
        }
        this.slipBekraeft();
        fn();
    };

    P.slipBekraeft = function () {
        if (!this.bekraeftId) return;
        var e = NK.el(this.bekraeftId);
        e.classList.remove("advar");
        e.textContent = this.bekraeftTekst;
        this.bekraeftId = null;
    };

    /* ----- Priserne ----------------------------------------------------------------- */
    P.pris = function (o) { return Plan.ordrePris(o, this.udstyr); };
    /* medKort: kundekortet ligger i kurven og gaelder ogsaa resten af den */
    P.stofPris = function (id, medKort) { return Plan.stofPris(id, medKort ? { kundekort: 1 } : this.udstyr); };
    P.udstyrPris = function (u) { return Plan.udstyrPris(this.uge, u.id); };

    /* ----- Til reaktoren ------------------------------------------------------------- */
    P.antal = function (id) { return this.lager[id] || 0; };

    P.brug = function (id) {
        this.lager[id] = Math.max(0, (this.lager[id] || 0) - this.R.portion);
        this.gem();
        this.R.bygHylde();
    };

    P.nyt = function (s) {
        this.lager[s.id] = (this.lager[s.id] || 0) + this.R.portion;
        this.kortet.opdag(s);
        this.R.bygHylde();
        this.gem();
    };

    /* Kolben koerer kun et vist antal gange om ugen */
    P.maaStarte = function () {
        if (this.koersler > 0) return true;
        this.fejlLinje("Kolben kan ikke køre flere gange i denne uge." +
            (this.kanLejeEkstra() ? " Du kan leje en ekstra kørsel i butikken." : ""));
        return false;
    };

    P.kanLejeEkstra = function () { return !this.lejet() && !!this.uge.udstyr.ekstra; };

    /* Flaskerne paa lageret: foerst det lavede (saa det nye altid kan ses),
       saa det, butikken foerer. En flaske bliver staaende, mens dens sidste
       portion ligger i kolben. */
    P.lagerIds = function () {
        var mig = this, R = this.R;
        function med(id) { return (mig.lager[id] || 0) > 0 || (R && R.plads.indexOf(id) >= 0); }
        var hylde = D.STOFFER.filter(function (d) { return d.hylde && med(d.id); }).map(function (d) { return d.id; });
        var lavet = Object.keys(this.lager).filter(function (id) {
            var s = K.stof(id);
            return s && !s.hylde && med(id);
        });
        return lavet.concat(hylde);
    };

    P.mangler = function (id) {
        var s = K.stof(id), n = this.antal(id);
        var efter = s.hylde ? " Køb mere i butikken." : " Lav mere af det.";
        if (n > 0 && this.R.portion > n) this.kortBesked("Der skal " + this.R.portion + " portioner " + s.navn + " i kolben, og du har " + n + "." + efter, 5);
        else this.kortBesked("Du har ikke mere " + s.navn + "." + efter, 4);
    };

    P.aendret = function () {
        this.naesteLinje();
        this.visKnap();
    };

    /* ----- Butikken -------------------------------------------------------------------- */
    P.aabnButik = function () {
        if (this.R.auto) return;
        if (this.bliv) this.naesteOrdre(true);
        this.butik.aabn();
    };

    /* Kurven er koebt: varerne stilles paa lageret, og udstyret er lejet i denne uge */
    P.koeb = function (kurv, sum) {
        var mig = this, nyeStoffer = [], nytUdstyr = null;
        Object.keys(kurv).forEach(function (id) {
            var u = F.udstyr.filter(function (x) { return x.id === id; })[0];
            if (u) {
                mig.udstyr = {};
                mig.udstyr[id] = 1;
                if (id === "ekstra") mig.koersler++;
                nytUdstyr = u;
                return;
            }
            mig.lager[id] = (mig.lager[id] || 0) + kurv[id];
            nyeStoffer.push(id);
        });
        this.ud += sum;
        this.gem();
        this.R.bygHylde();
        nyeStoffer.forEach(function (id) { mig.R.blink(id); });
        this.visAlt();
        NK.Fx.tal(NK.el("fb-kasse"), "−" + sum + " kr", "minus");
        if (nytUdstyr) this.besked('<span class="b-maerke">Lejet</span> ' + NK.html(nytUdstyr.navn + ". " + nytUdstyr.tekst), "god");
        else this.naesteLinje();
        this.visKnap();
    };

    /* ----- Ordrerne ----------------------------------------------------------------------- */
    P.maalNu = function () {
        var o = this.ordrer[this.aktiv];
        return o ? o.maal : null;
    };

    P.chip = function () { return this.aktiv >= 0 || this.bliv ? "Ordre" : "Uge " + this.uge.nr; };

    function gange(n) { return n === 1 ? "én gang" : n + " gange"; }

    /* Ordren paa kortet: kunden, stoffet og hvad det skal bruges til.
       Er der ikke valgt en ordre, staar ugens opgave der */
    P.ordreHTML = function (o) {
        o = o || this.ordrer[this.aktiv];
        if (!o) return this.ugeHTML();
        var s = K.stofEfterNavn(o.maal);
        var k = D.KUNDER[o.kunde], brug = D.BRUG[o.kunde + " " + o.maal] || D.BRUG[o.maal];
        return NK.html(k.navn) + " vil have " + '<b class="maalnavn">' + NK.html(s ? s.navn : o.maal) + "</b>" +
            NK.html(brug ? " " + brug : "") + ".";
    };

    P.ugeHTML = function () {
        if (this.koersler === 0) {
            return NK.html("Kolben kan ikke køre flere gange i denne uge. " +
                (this.kanLejeEkstra() ? "Du kan leje en ekstra kørsel i butikken eller afslutte ugen." : "Afslut ugen, og se resultatet."));
        }
        /* Naar ugen er i gang, staar koerslerne kun i toplinjen */
        var mere = this.startet() ? "" :
            (this.uge.nyt ? this.uge.nyt + " " : "") + "Kolben kan køre " + gange(this.koersler) + " i denne uge.";
        return NK.html(mere) + (mere ? " " : "") + "<b>" + NK.html("Vælg de ordrer, der giver det største overskud.") + "</b>";
    };

    /* Et klik paa en ordre i panelet goer ogsaa det samme som Videre.
       Et klik paa den valgte ordre slipper den igen */
    P.vaelgOrdre = function (i) {
        if (this.ordrer[i].leveret || this.R.auto) return;
        this.aktiv = this.aktiv === i && !this.bliv ? -1 : i;
        this.bliv = null;
        this.nulstilHjaelp();
        this.visOrdrer();
        this.naesteLinje();
        this.visKnap();
    };

    /* Er stoffet til ordren allerede paa lageret? */
    P.paaLager = function (o) {
        var s = K.stofEfterNavn(o.maal);
        return !o.leveret && !!(s && (this.lager[s.id] || 0) > 0);
    };

    /* Stoffer, eleven har lavet foer, viser, hvad de koster at lave */
    P.regneHTML = function (o) {
        if (o.leveret) return "Leveret ✓";
        if (!this.kendt[o.maal]) return "";
        var n = Plan.opskrift(o.maal).koersler;
        return "Råvarer " + Plan.raavarer(o.maal, this.udstyr) + " kr · " + n + (n === 1 ? " kørsel" : " kørsler");
    };

    P.visOrdrer = function () {
        var mig = this, boks = NK.el("fb-ordrer");
        boks.innerHTML = "";
        this.ordrer.forEach(function (o, i) {
            var k = D.KUNDER[o.kunde];
            var s = K.stofEfterNavn(o.maal);
            var kort = document.createElement("div");
            kort.className = "ordrekort" + (i === mig.aktiv ? " valgt" : "") + (o.leveret ? " leveret" : "");
            var knap = document.createElement("button");
            knap.type = "button";
            knap.className = "ok-vaelg";
            knap.disabled = o.leveret;
            knap.title = o.leveret ? "Ordren er leveret" : "Vis ordren på kortet";
            knap.innerHTML =
                '<span class="ok-navn">' + NK.html(s ? s.navn : o.maal) + "</span>" +
                '<span class="ok-pris">' + mig.pris(o) + " kr</span>" +
                '<span class="ok-kunde">' + NK.html(k.navn) + "</span>" +
                '<span class="ok-regne">' + NK.html(mig.regneHTML(o)) + "</span>";
            knap.addEventListener("click", function () { mig.vaelgOrdre(i); });
            kort.appendChild(knap);
            if (mig.paaLager(o)) {
                var lever = document.createElement("button");
                lever.type = "button";
                lever.className = "ok-lever";
                lever.textContent = "Levér fra lageret";
                lever.addEventListener("click", function () { mig.leverFraLager(i); });
                kort.appendChild(lever);
            }
            boks.appendChild(kort);
        });
        if (this.el.opgave) this.visOpgave();
        NK.saetTekst("fb-leveret", this.antalLeveret() + " af " + this.ordrer.length);
        NK.el("fb-afslut").classList.toggle("peg", this.ugeFaerdig());
    };

    P.antalLeveret = function () { return this.ordrer.filter(function (o) { return o.leveret; }).length; };

    /* Der er ikke mere at goere i denne uge */
    P.ugeFaerdig = function () {
        var mig = this;
        if (this.antalLeveret() === this.ordrer.length) return true;
        if (this.koersler > 0 || this.kanLejeEkstra() || this.R.auto) return false;
        return !this.ordrer.some(function (o) { return mig.paaLager(o); });
    };

    /* ----- Toplinjen: overskuddet, titlen, koerslerne og udstyret ------------------------- */
    function stjerneTekst(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }

    P.visTop = function () {
        var nr = this.titelNr(), n = this.stjernerIalt();
        var naeste = F.titler[nr + 1], fra = F.titler[nr].fra, i;
        NK.saetTekst("fb-titel", F.titler[nr].titel);
        NK.el("fb-bar").style.width = (naeste ? Math.round((n - fra) / (naeste.fra - fra) * 100) : 100) + "%";
        NK.saetTekst("fb-maal", "★ " + n + (naeste ? " af " + naeste.fra : ""));
        NK.el("fb-titelfelt").title = naeste ? "Næste titel: " + naeste.titel + ", når du har " + naeste.fra + " stjerner i alt" : "Du har den højeste titel";
        var ialt = this.uge.koersler + (this.udstyr.ekstra ? 1 : 0), prikker = "";
        for (i = 0; i < ialt; i++) prikker += '<i class="' + (i < this.koersler ? "fri" : "") + '"></i>';
        NK.saetHTML("fb-koerselprikker", prikker);
        NK.saetTekst("fb-koersler", String(this.koersler));
        var lejet = this.lejet(), u = F.udstyr.filter(function (x) { return x.id === lejet; })[0];
        NK.el("fb-udstyr").hidden = !this.harUdstyr();
        NK.saetHTML("fb-udstyr", "Udstyr <b>" + (u ? NK.html(u.navn) : "intet") + "</b>");
        NK.el("fb-udstyr").title = u ? u.tekst : "Du kan leje ét stykke udstyr i butikken";
        NK.saetTekst("fb-uge", "Uge " + this.uge.nr);
        NK.saetTekst("fb-ugestjerner", stjerneTekst(this.stjerner[this.uge.nr] || 0));
        NK.el("fb-forrige").disabled = this.uge.nr <= 1;
        NK.el("fb-naesteuge").disabled = this.uge.nr >= this.naaet;
        this.R.visPortion();
    };

    P.visAlt = function () {
        this.visTop();
        this.visOrdrer();
        this.kortet.vis();
        if (this.butik.aaben()) this.butik.vis();
    };

    P.trinLinje = function () {
        var p = this.R.plads, n = (p[0] ? 1 : 0) + (p[1] ? 1 : 0);
        if (this.R.auto) return "";
        if (!this.R.iKolben && n === 0) {
            if (this.aktiv < 0 || this.koersler === 0) return "";
            if (this.paaLager(this.ordrer[this.aktiv])) return "Det står på lageret og kan leveres.";
            var harNoget = Object.keys(this.lager).some(function (id) { return this.lager[id] > 0; }, this);
            return harNoget ? "Læg to stoffer fra lageret i kolben, eller køb nye i butikken." : "Køb stofferne til ordren i butikken.";
        }
        return this.standardTrin(this.uge.nr === 1 && this.antalLeveret() === 0);
    };

    /* Vis svaret: opskriften staar i linjen */
    P.visSvar = function (h) {
        this.besked('<span class="b-maerke">Svaret</span> ' + NK.html(h.trin[h.trin.length - 1]), "gul");
    };

    /* ----- Udfaldet ------------------------------------------------------------------------ */
    P.udfald = function (u, fase) {
        var n = this.R.portion;
        if (fase === "start") {
            if (u.slags === "tom") { this.fejlLinje("Kolben er tom. Læg to stoffer fra lageret i den."); return; }
            if (u.slags === "en") { this.fejlLinje("Der skal to stoffer i kolben."); return; }
            var sker = u.mulig && !u.mangler.length;
            if (sker) {
                this.koersler--;
                this.gem();
                this.visTop();
            }
            this.besked('<span class="b-maerke">Reagerer</span> ' + NK.html(sker ? "Se på tavlen, hvad der sker med atomerne." : "…"), "");
            this.visKnap();
            return;
        }
        if (!u.mulig) { this.fejlLinje(u.tekst + " Blandingen er hældt ud, men den tæller ikke som en kørsel."); return; }
        if (u.mangler && u.mangler.length) { this.fejlLinje(u.tekst); return; }
        if (u.produkt && this.leverTil(u.produkt, u.tekst, n)) return;
        var r = K.rute(this.maalNu());
        var igen = n > 1 ? " Der står to portioner på lageret." : " Det står på lageret.";
        if (u.produkt && u.produkt.klasse === "syre") {
            this.nulstilHjaelp();
            this.besked('<span class="b-maerke">Godt</span> ' + NK.html(u.tekst + " Syren er renset, og " + (n > 1 ? "to portioner står" : "den står") + " på lageret." +
                (r && r.type === "ester" && u.produkt === r.syre ? " Brug den nu til esteren." : "")), "god");
        } else if (u.slags === "ether") {
            this.besked('<span class="b-maerke">Påskeæg</span> ' + NK.html(u.tekst + " Ingen af kunderne vil have den."), "gul");
        } else if (!u.produkt) {
            this.besked('<span class="b-maerke">Væk</span> ' + NK.html(u.tekst), "gul");
        } else {
            this.besked('<span class="b-maerke">Lavet</span> ' + NK.html(u.tekst + " Ingen kunde venter på det." + igen), "gul");
        }
        this.visAlt();
        this.visKnap();
    };

    P.leverFraLager = function (i) {
        var o = this.ordrer[i];
        var s = o ? K.stofEfterNavn(o.maal) : null;
        if (!s || o.leveret || !(this.lager[s.id] > 0) || this.R.auto) return;
        this.lever([i], s, K.cap(K.fuldtNavn(s)) + " stod på lageret.");
    };

    /* Det nye stof leveres til de kunder, der venter paa det: foerst den
       valgte ordre, saa den dyreste. true, hvis der var en */
    P.leverTil = function (produkt, tekst, n) {
        var mig = this, liste = [];
        this.ordrer.forEach(function (o, i) { if (!o.leveret && o.maal === produkt.motornavn) liste.push(i); });
        if (!liste.length) return false;
        liste.sort(function (a, b) {
            if (a === mig.aktiv || b === mig.aktiv) return a === mig.aktiv ? -1 : 1;
            return mig.ordrer[b].pris - mig.ordrer[a].pris;
        });
        this.lever(liste.slice(0, n), produkt, tekst + (n > liste.length ? " Den anden portion står på lageret." : ""));
        return true;
    };

    P.lever = function (liste, produkt, tekst) {
        var mig = this, sum = 0;
        var betalt = liste.map(function (i) {
            var o = mig.ordrer[i], pris = mig.pris(o);
            sum += pris;
            o.leveret = true;
            NK.Fx.moenter(NK.el("fb-ordrer").children[i], NK.el("fb-kasse"), 4 + Math.round(pris / 80));
            return D.KUNDER[o.kunde].navn + " har betalt " + pris + " kr.";
        });
        var ordre = liste.map(function (i) { return mig.ordreHTML(mig.ordrer[i]); }).join(" ");
        this.lager[produkt.id] = Math.max(0, (this.lager[produkt.id] || 0) - liste.length);
        this.ind += sum;
        NK.Fx.tal(NK.el("fb-kasse"), "+" + sum + " kr", "plus");
        this.aktiv = -1;
        this.nulstilHjaelp();
        this.gem();
        this.R.bygHylde();
        /* Kortet bliver paa den leverede ordre, til eleven trykker videre */
        this.blivPaa(ordre, NK.html(tekst + " " + betalt.join(" ")), this.ugeFaerdig() ? "Se resultatet →" : "Videre →");
        this.visAlt();
        this.visKnap();
    };

    /* Videre fra en leveret ordre: ugens opgave igen, eller resultatet, naar
       ugen er slut. stille: butikken eller en anden ordre er valgt i stedet */
    P.naesteOrdre = function (stille) {
        if (!this.bliv) return;
        this.bliv = null;
        this.naesteLinje();
        this.visKnap();
        if (!stille && this.ugeFaerdig()) this.afslut();
    };

    /* ----- Resultatet ------------------------------------------------------------------------ */
    P.afslut = function () {
        if (this.R.auto) return;
        if (this.bliv) this.naesteOrdre(true);
        var nr = this.uge.nr, kr = this.overskud(), top = Math.max(this.uge.top.kr, kr);
        var n = Plan.stjerner(kr, this.uge.top.kr), foer = this.titelNr();
        if (!(this.stjerner[nr] >= n)) this.stjerner[nr] = n;
        if (!(this.bedst[nr] >= kr)) this.bedst[nr] = kr;
        this.naaet = Math.max(this.naaet, nr + 1);
        this.gem();
        this.visTop();
        this.fyldResultat(kr, top, n);
        NK.el("resultat").classList.add("vis");
        if (this.titelNr() > foer) NK.Fx.forfrem(F.titler[this.titelNr()].titel, "Du har " + this.stjernerIalt() + " stjerner i alt.");
    };

    P.fyldResultat = function (kr, top, n) {
        var mig = this, rest = 0, nr = this.uge.nr;
        Object.keys(this.lager).forEach(function (id) { if (K.stof(id).hylde) rest += mig.lager[id] * mig.stofPris(id); });
        var ros = n === 3 ? "Det kan ikke gøres bedre." : n === 2 ? "Du er tæt på det bedst mulige." :
            n === 1 ? "Der er mere at hente i denne uge." : "Der er meget mere at hente i denne uge.";
        NK.saetTekst("re-titel", "Uge " + nr + " er slut");
        NK.saetHTML("re-stjerner", "★★★".split("").map(function (s, i) { return '<i class="' + (i < n ? "fyldt" : "") + '">★</i>'; }).join(""));
        NK.el("re-stjerner").setAttribute("aria-label", n + " af 3 stjerner");
        NK.saetHTML("re-tal", '<div class="re-boks"><span>Dit overskud</span><b>' + kr + ' kr</b></div><div class="re-boks"><span>Det bedst mulige</span><b>' + top + " kr</b></div>");
        NK.el("re-soejle").style.width = NK.klamp(Math.round(kr / top * 100), 0, 100) + "%";
        NK.saetHTML("re-tekst", "<b>" + ros + "</b> " + NK.html("Kunderne har betalt " + this.ind + " kr., og du har brugt " + this.ud + " kr. i butikken." +
            (rest ? " Der står ubrugte råvarer for " + rest + " kr. på lageret." : "") +
            (this.koersler > 0 ? " Kolben kunne have kørt " + gange(this.koersler) + " mere." : "")));
        NK.el("re-raad").hidden = true;
        NK.el("re-plan").hidden = true;
        NK.el("re-raadknap").hidden = n === 3;
        NK.el("re-planknap").hidden = true;
        /* Er ugen loest helt, er den naeste uge det oplagte valg, ellers at proeve igen */
        NK.el("re-naeste").classList.toggle("blaa", n >= 2);
        NK.el("re-igen").classList.toggle("blaa", n < 2);
    };

    /* Foerst raadet, saa den bedste plan */
    P.visRaad = function () {
        NK.saetHTML("re-raad", '<b>Et råd.</b> ' + NK.html(this.uge.raad ||
            "Regn ud, hvad hver ordre giver efter råvarerne, og hvor mange kørsler den kræver. Se efter ordrer, der kan dele en kørsel."));
        NK.el("re-raad").hidden = false;
        NK.el("re-raadknap").hidden = true;
        NK.el("re-planknap").hidden = false;
    };

    P.visPlan = function () {
        var t = this.uge.top, uge = this.uge, brugt = {}, h = "";
        if (t.udstyr) {
            brugt[t.udstyr] = 1;
            var u = F.udstyr.filter(function (x) { return x.id === t.udstyr; })[0];
            h += "<p>" + NK.html("Lej " + (u.id === "kundekort" ? "et " : "en ") + u.navn.toLowerCase() + " for " + Plan.udstyrPris(uge, t.udstyr) + " kr.") + "</p>";
        }
        h += "<ol>" + t.koersler.map(function (k) {
            return "<li><b>" + NK.html(K.cap(k.stof.navn)) + "</b>" + (k.antal > 1 ? " (to portioner)" : "") + " af " + NK.html(k.a.navn + " og " + k.b.navn) + "</li>";
        }).join("") + "</ol>";
        var ind = t.ordrer.reduce(function (s, o) { return s + Plan.ordrePris(o, brugt); }, 0);
        h += "<p>" + NK.html("Kunderne betaler " + ind + " kr., og udgifterne er " + (ind - t.kr) + " kr. Overskuddet er " + t.kr + " kr.") + "</p>";
        NK.saetHTML("re-plan", h);
        NK.el("re-plan").hidden = false;
        NK.el("re-raad").hidden = true;
        NK.el("re-planknap").hidden = true;
    };

    P.lukResultat = function () { NK.el("resultat").classList.remove("vis"); };

    P.enter = function () {
        if (this.bliv) { this.naesteOrdre(); return; }
        this.R.start();
    };
    P.fokus = function () { };
    P.tilpas = function () { this.R.tilpas(); };
    P.layout = function () { this.R.tilpas(); };

    P.opdater = function (dt) {
        this.opdaterStatus(dt);
        this.R.opdater(dt);
        if (this.knapAuto !== this.R.auto) { this.knapAuto = this.R.auto; this.visKnap(); }
        if (this.bekraeftId) {
            this.bekraeftT -= dt;
            if (this.bekraeftT <= 0) this.slipBekraeft();
        }
        /* Overskuddet taeller op og ned til det rigtige beloeb */
        var kr = this.overskud();
        if (this.vistPenge !== kr) {
            var d = kr - this.vistPenge;
            var skridt = Math.max(1, Math.ceil(Math.abs(d) * Math.min(1, dt * 7)));
            this.vistPenge += Math.abs(d) <= skridt ? d : (d > 0 ? skridt : -skridt);
        }
        NK.saetTekst("fb-penge", String(this.vistPenge).replace("-", "−"));
        /* Doeren til butikken lyser, naar der er en ordre, men intet at arbejde med */
        var tomt = this.aktiv >= 0 && this.koersler > 0 && !this.R.iKolben && !this.R.auto && !this.lagerIds().length;
        if (tomt !== this.pegButik) {
            this.pegButik = tomt;
            NK.el("fb-butikknap").classList.toggle("peg", tomt);
        }
    };

    P.tegn = function () { this.R.tegn(); };

    NK.Fabrik = Fabrik;
}());
