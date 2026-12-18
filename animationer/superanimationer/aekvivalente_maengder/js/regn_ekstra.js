/* =====================================================================
   regn_ekstra.js - fane 3: ekstraopgaverne med den begraensende faktor

   Niels 18. dec. 2026 ("Ja til alle tre"): den begraensende faktor skal
   ogsaa regnes i kemi som i bogens eksempel (C 5.4: 4,0 mol H₂ blandes
   med 3,0 mol O₂). Tre ekstraopgaver (D.BEGR_OPGAVER) paa tavlen, laast,
   til de tolv opgaver er loest (R14).

   Hver opgave har tre trin, ét ad gangen paa kortet:
     0  Hvad er den begraensende faktor?        to knapper med formlerne
     1  Hvor stor en stofmaengde dannes der?    feltet "Der dannes __ mol"
     2  Hvor meget bliver der tilovers?         feltet "Der bliver __ mol tilovers"
   Paa tavlen staar begge kendte stofmaengder i groenne bokse og produktet
   i en boks med "?". Naar den begraensende faktor er fundet, fyldes
   reaktanternes soejler i samme maalestok: den begraensende fylder netop
   sine blokke, og den anden naar over sine, og det, der er over, er
   orange (overskuddet). Bogens ord: den begraensende faktor, i overskud,
   tilovers.

   Filen udvider NK.SimRegn; sim_regn.js kalder e-metoderne, naar
   opg.begr er sat.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var Tg = NK.Tegn;
    var Tj = NK.Tjek;
    var P = NK.SimRegn.prototype;

    var NOEGLE = "nk-sc5.4-regn";
    var ORANGE = "#e6892a", LILLA = "#8e6fd8";
    var TOL = 0.01;

    function F(r, j) { return D.stof(r.led[j].s).formel; }
    function navn(r, j) { return D.stof(r.led[j].s).navn; }
    function nHTML(r, j) { return "n(" + F(r, j) + ")"; }
    function broek(op, ned) { return '<span class="broek"><span>' + op + "</span><span>" + ned + "</span></span>"; }
    function naer(a, b) { return Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * TOL); }

    /* ----- Hukommelse ---------------------------------------------------------- */
    P.eStatus = function () {
        if (!this._eStatus) {
            var gemt = NK.hent(NOEGLE, {}) || {};
            this._eStatus = D.BEGR_OPGAVER.map(function (E, i) {
                var s = gemt["e" + i];
                return { loest: !!(s && s.l), stjerne: !!(s && s.s) };
            });
        }
        return this._eStatus;
    };

    /* Ekstraopgaverne er aabne, naar de tolv opgaver er loest */
    P.eAaben = function () { return this.antalLoest() === D.OPGAVER.length; };

    /* Den foerste uloeste ekstraopgave efter fra (-1: ingen) */
    P.eNaeste = function (fra) {
        if (!this.eAaben()) return -1;
        var st = this.eStatus(), n = st.length;
        for (var d = 1; d <= n; d++) {
            var i = (fra + d + n) % n;
            if (!st[i].loest) return i;
        }
        return -1;
    };

    /* ----- Panelet: linjen Ekstra under de tre niveauer -------------------------- */
    P.eBygPanel = function () {
        var mig = this, knap = document.createElement("button");
        knap.type = "button";
        knap.className = "hyldelinje ekstra";
        knap.id = "regn-ekstra";
        knap.innerHTML = '<span class="hl-farve" style="background:' + LILLA + '"></span>' +
            '<span class="hl-navn">Ekstra<em id="regn-ekstra-kort"></em></span>' +
            '<span class="hl-tal" id="regn-e-tal"></span><span class="hl-stjerner" id="regn-e-stj"></span>';
        knap.addEventListener("click", function () {
            if (!mig.eAaben()) return;
            var e = mig.eNaeste(-1);
            mig.vaelgEkstra(e >= 0 ? e : 0);
        });
        this.el.niveauer.appendChild(knap);
    };

    P.eFremskridt = function () {
        var st = this.eStatus(), loest = 0, stj = 0, aaben = this.eAaben();
        st.forEach(function (s) { if (s.loest) loest++; if (s.stjerne) stj++; });
        var k = NK.el("regn-ekstra");
        if (!k) return;
        k.disabled = !aaben;
        k.classList.toggle("laast", !aaben);
        k.classList.toggle("valgt", !!(this.opg && this.opg.begr));
        NK.saetTekst("regn-ekstra-kort", aaben ? "den begrænsende faktor" : "låses op, når de tolv opgaver er løst");
        NK.saetTekst("regn-e-tal", aaben ? loest + "/" + st.length : "");
        NK.saetTekst("regn-e-stj", stj ? "★ " + stj : "");
    };

    /* ----- Opgaven -------------------------------------------------------------- */
    P.vaelgEkstra = function (i) {
        if (!this.eAaben()) return;
        this.ekstra = i;
        this.valgt = -1;
        this.nyEkstra(this.eStatus()[i].loest);
    };

    P.nyEkstra = function (gennemsyn) {
        var E = D.BEGR_OPGAVER[this.ekstra], r = E.r;
        this.opg = {
            begr: true, e: E, i: this.ekstra,
            /* Det, som sim_regn.js's faelles kode laeser */
            o: { r: r, kendt: E.begr, n: E.n[E.begr], nTekst: E.nT[E.begr], niveau: 3 },
            afstemt: true, vis: 1,
            koef: r.led.map(function () { return { status: "ok" }; }),
            felter: r.led.map(function (l, j) {
                var kendt = j < 2;
                return { j: j, kendt: kendt, status: kendt ? "kendt" : "aktiv", v: kendt ? E.n[j] : 0, vis: 0, fyld: 0, forsoeg: 0 };
            }),
            trin: 0, valgt: null, forkert: null, status: ["aktiv", "laast", "laast"],
            hjaelp: 0, brugtSvar: false, faerdig: false, gennemsyn: !!gennemsyn, aktiv: -1
        };
        var og = this.opg;
        this.fremhaev = null;
        this.besked("", "");
        if (gennemsyn) {
            og.trin = 3;
            og.status = ["ok", "ok", "ok"];
            og.faerdig = true;
            this.eFyld();
        }
        this.layoutSkema();
        this.bygFelter();
        this.visKort();
        this.visLinjer();
        this.visStatus();
        if (!gennemsyn) this.fokus();
    };

    /* Soejlerne efter trinnet: reaktanterne, naar den begraensende er fundet,
       og produktet, naar det er regnet */
    P.eFyld = function () {
        var og = this.opg, E = og.e;
        og.felter[0].vis = og.felter[1].vis = og.trin >= 1 ? 1 : 0;
        var fp = og.felter[E.jP];
        fp.vis = og.trin >= 2 ? 1 : 0;
        fp.v = og.trin >= 2 ? E.prod.v : 0;
        fp.status = og.trin >= 2 ? (og.status[1] === "svar" ? "svar" : "ok") : "aktiv";
    };

    /* ----- Kortet ---------------------------------------------------------------- */
    P.eSpoergsmaal = function () {
        var og = this.opg, E = og.e, r = E.r, t = Math.min(og.trin, 2);
        if (t === 0) return "Hvad er den begrænsende faktor?";
        if (t === 1) return "Hvor stor en stofmængde " + F(r, E.jP) + " dannes der?";
        return "Hvor stor en stofmængde " + F(r, E.andet) + " bliver der tilovers?";
    };

    P.eVisKort = function () {
        var og = this.opg, E = og.e, r = E.r;
        var tekst = r.navn + ". " + E.nT[0] + " mol " + F(r, 0) + " blandes med " + E.nT[1] + " mol " + F(r, 1) + ". " + this.eSpoergsmaal();
        var d = { chip: "Ekstra, opgave " + (E.nr + 1) + " af " + D.BEGR_OPGAVER.length, tekst: NK.html(tekst) };
        if (!og.faerdig && og.trin === 0) {
            d.svar = [0, 1].map(function (j) {
                return { j: String(j), t: F(r, j), valgt: og.valgt === j, forkert: og.forkert === j && og.valgt !== j };
            });
        }
        if (!og.faerdig && og.trin === 1) {
            d.felt = { n: "e" + E.nr + "-1", pre: "Der dannes", enh: "mol " + F(r, E.jP), navn: "Stofmængden af " + F(r, E.jP) + " i mol", mode: "decimal" };
        }
        if (!og.faerdig && og.trin === 2) {
            d.felt = { n: "e" + E.nr + "-2", pre: "Der bliver", enh: "mol " + F(r, E.andet) + " tilovers", navn: "Stofmængden af " + F(r, E.andet) + " tilovers i mol", mode: "decimal" };
        }
        this.kort.vis(d);
        this.el.igen.hidden = !og.gennemsyn;
        this.visKnap();
        this.opdaterFremskridt();
    };

    /* Konklusionen med bogens ord (C 5.4) */
    P.eKonklusion = function () {
        var E = this.opg.e, r = E.r;
        return D.stort(navn(r, E.begr)) + " er den begrænsende faktor, og der dannes " + E.prod.tekst + " mol " + navn(r, E.jP) + ". " +
            D.stort(navn(r, E.andet)) + " er i overskud, og der bliver " + E.over.tekst + " mol tilovers.";
    };

    P.eKnapper = function () {
        var og = this.opg, k = this.kort;
        if (og.faerdig) {
            var t = og.gennemsyn ? (this.eStatus()[og.i].stjerne ? "Løst uden hjælp. ★ " : "Løst. ") + this.eKonklusion() : this.eKonklusion();
            k.bliv(NK.html(t), og.gennemsyn ? null : (og.brugtSvar ? "Svaret" : "Rigtigt"), "Næste opgave", og.brugtSvar && !og.gennemsyn ? "svar" : "god");
        } else {
            k.bliv(null);
            k.knapper({ hint: og.hjaelp === 0 ? "Giv hint" : "Vis svaret", indsend: true, klar: this.eKanSende() });
        }
    };

    P.eValg = function (j) {
        var og = this.opg;
        if (!og || og.faerdig || og.trin !== 0) return;
        og.valgt = parseInt(j, 10);
        this.visKort();
    };

    P.eKanSende = function () {
        var og = this.opg;
        if (!og || og.faerdig) return false;
        if (og.trin === 0) return og.valgt === 0 || og.valgt === 1;
        var f = this.kort.feltEl();
        return !!(f && f.value.trim());
    };

    /* ----- Tjek ------------------------------------------------------------------- */
    /* Hvor meget af den anden reaktant hele den foerste skal bruge (bogens vej) */
    P.eBehov = function () {
        var E = this.opg.e, r = E.r;
        return { v: E.n[0] * r.led[1].k / r.led[0].k, tekst: NK.betydende(E.n[0] * r.led[1].k / r.led[0].k, 2) };
    };

    P.eIndsend = function () {
        var og = this.opg, E = og.e, r = E.r;
        if (og.trin === 0) {
            if (og.valgt === E.begr) { this.eTrinRigtigt("ok"); return; }
            og.forkert = og.valgt;
            og.valgt = null;
            this.besked("Regn efter. Hvor stor en stofmængde " + F(r, 1) + " skal de " + E.nT[0] + " mol " + F(r, 0) + " bruge?", "skidt");
            this.visKort();
            return;
        }
        var inp = this.kort.feltEl(), raa = inp ? inp.value : "";
        if (!raa.trim()) return;
        var v = Tj.tal(raa), b;
        if (v === null) b = "Skriv et tal, fx 1,5.";
        else if (og.trin === 1) b = this.eTjekProdukt(v);
        else b = this.eTjekOverskud(v);
        if (b === true) { this.eTrinRigtigt("ok"); return; }
        this.besked(NK.html(b), "skidt");
        if (inp) {
            inp.classList.remove("fejl");
            void inp.offsetWidth;
            inp.classList.add("fejl");
        }
        this.fokus();
    };

    P.eTjekProdukt = function (v) {
        var E = this.opg.e, r = E.r, a = E.andet, b = E.begr, jP = E.jP;
        if (naer(v, E.prod.v)) return true;
        var fraAndet = E.n[a] * r.led[jP].k / r.led[a].k;
        if (naer(v, fraAndet)) return "Det er regnet ud fra " + F(r, a) + ". Det er den begrænsende faktor, der bestemmer, hvor meget der dannes.";
        if (naer(v, E.n[b]) && !naer(E.n[b], E.prod.v)) return "Det er stofmængden af " + F(r, b) + ". Brug forholdet mellem koefficienterne.";
        if (naer(v, E.prod.v * 10) || naer(v, E.prod.v / 10)) return "Tjek kommaet. Tallet er for " + (v > E.prod.v ? "stort." : "lille.");
        return "Regn ud fra den begrænsende faktor: n(" + F(r, jP) + ") = " + r.led[jP].k + "/" + r.led[b].k + " · n(" + F(r, b) + ").";
    };

    P.eTjekOverskud = function (v) {
        var E = this.opg.e, r = E.r, a = E.andet;
        if (naer(v, E.over.v)) return true;
        if (naer(v, E.brugt.v)) return "Det er den stofmængde " + F(r, a) + ", der reagerer. Det, der bliver tilovers, er resten.";
        if (naer(v, E.n[a])) return "Det er hele stofmængden af " + F(r, a) + ". Træk det, der reagerer, fra.";
        if (naer(v, E.over.v * 10) || naer(v, E.over.v / 10)) return "Tjek kommaet. Tallet er for " + (v > E.over.v ? "stort." : "lille.");
        return "Find først, hvor meget " + F(r, a) + " der reagerer med de " + E.nT[E.begr] + " mol " + F(r, E.begr) + ", og træk det fra de " + E.nT[a] + " mol.";
    };

    /* Et trin er klaret (ok eller svar) */
    P.eTrinRigtigt = function (maade) {
        var og = this.opg, t = og.trin;
        og.status[t] = maade;
        og.hjaelp = 0;
        og.valgt = null;
        og.forkert = null;
        if (maade === "svar") og.brugtSvar = true;
        var linje = this.eLinje(t);
        if (maade === "ok") this.besked('<span class="b-maerke">Rigtigt</span> ' + linje, "god");
        else this.besked(linje, "gul");
        og.trin++;
        this.eFyld();
        if (og.trin >= 3) this.eLoes();
        this.visKort();
        this.visLinjer();
        this.visStatus();
        this.fokus();
    };

    P.eLoes = function () {
        var og = this.opg, s = this.eStatus()[og.i];
        og.faerdig = true;
        s.loest = true;
        s.stjerne = s.stjerne || !og.brugtSvar;
        this.gem();
        this.besked("", "");
    };

    P.eVidere = function () {
        var e = this.eNaeste(this.opg.i);
        this.vaelgEkstra(e >= 0 ? e : (this.opg.i + 1) % D.BEGR_OPGAVER.length);
    };

    /* ----- Hint, svaret og beregningerne ------------------------------------------ */
    P.eKnap = function () {
        var og = this.opg, E = og.e, r = E.r;
        if (og.faerdig) return;
        if (og.hjaelp === 0) {
            og.hjaelp = 1;
            var h;
            if (og.trin === 0) {
                h = "Hvor stor en stofmængde " + F(r, 1) + " skal de " + E.nT[0] + " mol " + F(r, 0) + " bruge? " +
                    nHTML(r, 1) + " = " + broek(r.led[1].k, r.led[0].k) + " · " + nHTML(r, 0) + ". Er der så meget " + F(r, 1) + "?";
            } else if (og.trin === 1) {
                h = "Det er den begrænsende faktor, der bestemmer, hvor meget der dannes: " + nHTML(r, E.jP) + " = " +
                    broek(r.led[E.jP].k, r.led[E.begr].k) + " · " + nHTML(r, E.begr) + ".";
            } else {
                h = "Hvor stor en stofmængde " + F(r, E.andet) + " reagerer med de " + E.nT[E.begr] + " mol " + F(r, E.begr) + "? " +
                    nHTML(r, E.andet) + " = " + broek(r.led[E.andet].k, r.led[E.begr].k) + " · " + nHTML(r, E.begr) +
                    ". Træk det fra de " + E.nT[E.andet] + " mol.";
            }
            this.besked("<b>Hint:</b> " + h, "gul");
            this.fokus();
            return;
        }
        this.eTrinRigtigt("svar");
    };

    /* Beregningen for trin t, som den skal skrives */
    P.eLinje = function (t) {
        var E = this.opg.e, r = E.r, b = E.begr, a = E.andet, behov = this.eBehov();
        if (t === 0) {
            /* Bogens vej: hvor meget af den anden reaktant den foerste skal bruge */
            return E.nT[0] + " mol " + F(r, 0) + " skal bruge " + nHTML(r, 1) + " = " + broek(r.led[1].k, r.led[0].k) + " · " + E.nT[0] +
                " mol = " + behov.tekst + " mol. " + (b === 0 ? "Der er " + E.nT[1] + " mol " + F(r, 1) + ", men der bruges kun " + behov.tekst + " mol" :
                    "Der er kun " + E.nT[1] + " mol " + F(r, 1)) + ", så <b>" + F(r, b) + " er den begrænsende faktor</b>.";
        }
        if (t === 1) {
            return nHTML(r, E.jP) + " = " + broek(r.led[E.jP].k, r.led[b].k) + " · " + nHTML(r, b) + " = " + broek(r.led[E.jP].k, r.led[b].k) +
                " · " + E.nT[b] + " mol = <b>" + E.prod.tekst + " mol</b>";
        }
        return "Der reagerer " + nHTML(r, a) + " = " + broek(r.led[a].k, r.led[b].k) + " · " + E.nT[b] + " mol = " + E.brugt.tekst +
            " mol, så der bliver " + E.nT[a] + " mol − " + E.brugt.tekst + " mol = <b>" + E.over.tekst + " mol " + F(r, a) + "</b> tilovers.";
    };

    P.eLinjer = function () {
        var og = this.opg, html = "";
        for (var t = 0; t < Math.min(og.trin, 3); t++) {
            html += '<div class="regn-linje' + (og.status[t] === "svar" ? " svar" : "") + '">' + this.eLinje(t) + "</div>";
        }
        return html || '<p class="note">Beregningerne kommer her, når svarene er rigtige.</p>';
    };

    /* ----- Tavlen ------------------------------------------------------------------- */
    P.eTegn = function (ctx) {
        var lay = this.lay, og = this.opg, E = og.e, r = E.r;
        var bh = 40, bb = lay.feltB;
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        /* De to kendte stofmaengder */
        [0, 1].forEach(function (j) {
            var bx = lay.midter[j] - bb / 2, by = lay.feltY;
            ctx.fillStyle = "rgba(63, 174, 114, 0.14)";
            NK.rundtRekt(ctx, bx, by, bb, bh, 7);
            ctx.fill();
            ctx.strokeStyle = "#3fae72";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "#1f6e45";
            NK.passendeSkrift(ctx, E.nT[j] + " mol", bb - 12, 18, 12, "800");
            ctx.fillText(E.nT[j] + " mol", bx + bb / 2, by + bh / 2 + 1);
        });
        /* Produktet: "?" til det er regnet */
        var px = lay.midter[E.jP] - bb / 2, py = lay.feltY, fundet = og.trin >= 2;
        ctx.fillStyle = fundet ? "rgba(61, 158, 224, 0.14)" : "rgba(255, 255, 255, 0.5)";
        NK.rundtRekt(ctx, px, py, bb, bh, 7);
        ctx.fill();
        ctx.strokeStyle = fundet ? (og.status[1] === "svar" ? "#e0b43a" : "#3d9ee0") : "rgba(40, 46, 58, 0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = fundet ? "#1d4f78" : "#6a7080";
        var pt = fundet ? E.prod.tekst + " mol" : "?";
        NK.passendeSkrift(ctx, pt, bb - 12, 18, 12, "800");
        ctx.fillText(pt, px + bb / 2, py + bh / 2 + 1);
        ctx.restore();

        /* Overskuddet: den del af soejlen, der naar over blokkene, er orange */
        var fa = og.felter[E.andet], ka = r.led[E.andet].k, top = ka * lay.blok.h;
        if (fa.vis && fa.fyld > top + 0.5) {
            var cx = lay.midter[E.andet], x0 = cx - lay.blok.b / 2, h = Math.min(fa.fyld, lay.loft) - top;
            ctx.save();
            ctx.fillStyle = ORANGE;
            ctx.fillRect(x0 + 2, lay.soejleBund - top - h, lay.blok.b - 4, h);
            ctx.restore();
            var tekst = og.trin >= 3 ? "tilovers: " + E.over.tekst + " mol" : "overskud";
            Tg.maerkat(ctx, cx + lay.blok.b / 2 + 58, lay.soejleBund - top - h / 2, tekst, { px: 12, farve: "#f2c53d" });
        }
        /* Den begraensende faktor faar sin maerkat over soejlen */
        if (og.trin >= 1) {
            var kb = r.led[E.begr].k * lay.blok.h;
            Tg.maerkat(ctx, lay.midter[E.begr], lay.soejleBund - kb - 14, "begrænsende faktor", { px: 12, farve: "#f2c53d" });
        }
    };

    P.eKlik = function (j) {
        var og = this.opg, E = og.e, r = E.r;
        if (j < 2) {
            this.besked("Der er " + E.nT[j] + " mol " + F(r, j) + ". Koefficienten er " + r.led[j].k + ".", "");
        } else {
            this.besked(og.trin >= 2 ? "Der dannes " + E.prod.tekst + " mol " + F(r, j) + "." : F(r, j) + " dannes. Koefficienten er " + r.led[j].k + ".", "");
        }
        this.fokus();
    };
}());
