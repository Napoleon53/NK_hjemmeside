/* =====================================================================
   draabe_opgave.js - papirkortet over dråbeforsøget

   For hvert felt med bundfald svarer eleven i to trin:
     ioner   Hvilke to ioner danner bundfaldet?
     formel  Hvad er formlen? Eleven klikker paa de to tal i formlen.
   Efter hvert rigtigt svar bliver kortet staaende med ✓ Rigtigt, til eleven
   trykker Næste. Til sidst vises hele reaktionsskemaet.

   Hint til et forkert svar passer til fejlen: en forkert ion peger paa et felt
   uden bundfald med samme ion eller paa luppen, og en forkert formel faar sin
   samlede ladning regnet ud. Efter to forkerte svar i samme trin kan svaret
   vises. Et vist svar taeller ikke med, og feltet kan proeves igen.

   I det frie forsøg har kortet opgaven om de tungtopløselige jern(III)salte
   og sulfider (NK.FritOpgave).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NKD, D = NK.Data;

    NK.Opgave = function (forsoeg) {
        this.f = forsoeg;
        this.felt = -2;
        this.nulstilBygger();
        this.ANTAL = D.FELTER.filter(function (F) { return D.forventet(F).bundfald.length > 0; }).length;
    };
    var O = NK.Opgave.prototype;

    O.nulstilBygger = function () {
        this.trin = "ioner";
        this.kat = null; this.an = null;
        this.iKat = 0; this.iAn = 0;      /* tallene i formlen, 0 = ikke valgt */
        this.fejl = 0;
        this.rigtigt = false;             /* trinnet er besvaret, og eleven skal trykke Næste */
        this.laast = false;               /* hele feltet er faerdigt eller vist */
        this.besked = null;               /* { kl: "skidt" | "hint", t } */
    };
    O.antalLoest = function () { return this.f.sider.skema.filter(function (f) { return f.loest; }).length; };
    O.rigtig = function () { return this.f.felter[this.felt].analyse.bundfald[0]; };
    O.iGang = function () { return this.felt >= 0 && this.f.status(this.felt) === "bundfald"; };

    /* ----- Indgreb ------------------------------------------------------ */
    O.vaelgIon = function (id) {
        if (this.laast || this.rigtigt || this.trin !== "ioner") return;
        if (D.IONER[id].q > 0) this.kat = this.kat === id ? null : id;
        else this.an = this.an === id ? null : id;
        this.besked = null;
    };
    O.skiftIndeks = function (hvilken) {
        if (this.laast || this.trin !== "formel") return;
        this[hvilken] = this[hvilken] % 3 + 1;
        this.besked = null;
    };
    O.klar = function () { return this.trin === "ioner" ? !!(this.kat && this.an) : !!(this.iKat && this.iAn); };

    /* Svarer true, naar svaret i det aktuelle trin er rigtigt */
    O.tjek = function () {
        if (this.laast || this.rigtigt || !this.iGang()) return false;
        var b = this.rigtig();
        if (!this.klar()) {
            this.besked = { kl: "hint", t: this.trin === "ioner" ? "Vælg én positiv ion og én negativ ion." : "Klik på begge tal i formlen." };
            return false;
        }
        if (this.trin === "ioner") {
            if (this.kat === b.kat && this.an === b.an) { this.rigtigt = true; this.fejl = 0; this.besked = null; return true; }
            this.fejl++;
            this.besked = { kl: "skidt", t: this.ionHint(b) };
            return false;
        }
        var k = D.koefficienter(b.kat, b.an);
        if (this.iKat === k.kat && this.iAn === k.an) {
            this.f.felter[this.felt].loest = true;
            this.laast = true;
            this.besked = null;
            this.f.aendret("loest");
            return true;
        }
        this.fejl++;
        this.besked = { kl: "skidt", t: this.formelHint() };
        return false;
    };
    O.tilFormel = function () { this.trin = "formel"; this.rigtigt = false; this.fejl = 0; this.besked = null; };
    O.hint = function () {
        if (this.trin === "ioner") this.besked = { kl: "hint", t: "Se på bunden af cirklen til højre. Ionerne i bundfaldet ligger stille." };
        else this.besked = { kl: "hint", t: "Ladningerne skal gå op: " + D.ionTekst(this.kat) + " har ladningen " + NK.fortegn(D.IONER[this.kat].q) + ", og " + D.ionTekst(this.an) + " har ladningen " + NK.fortegn(D.IONER[this.an].q) + "." };
    };
    O.visSvar = function () {
        if (this.laast) return;
        var b = this.rigtig(), k = D.koefficienter(b.kat, b.an);
        this.kat = b.kat; this.an = b.an; this.iKat = k.kat; this.iAn = k.an;
        this.trin = "formel"; this.rigtigt = false; this.laast = true; this.besked = null;
    };
    O.naeste = function () {
        this.f.saetTilbage();
        this.f.vaelgFelt(this.naesteFelt());
    };
    /* Det naeste udfoerte felt med bundfald, der ikke er løst endnu */
    O.naesteFelt = function () {
        var antal = this.f.felter.length;
        for (var i = 1; i <= antal; i++) {
            var nr = ((this.felt < 0 ? -1 : this.felt) + i) % antal;
            if (nr !== this.felt && this.f.status(nr) === "bundfald" && !this.f.felter[nr].loest) return nr;
        }
        return -1;
    };

    /* ----- Tekster ------------------------------------------------------ */
    O.efterskrift = function () {
        var b = this.rigtig(), a = this.f.felter[this.felt].analyse;
        var n = a.kationer.concat(a.anioner).filter(function (id) { return id !== b.kat && id !== b.an; }).map(D.ionTekst);
        return D.stort(b.info.ord) + " bundfald. " + n.join(" og ") + (n.length > 1 ? " er tilskuerioner." : " er tilskuerion.");
    };
    function indeholder(a, id) { return a.kationer.indexOf(id) >= 0 || a.anioner.indexOf(id) >= 0; }
    /* Et felt uden bundfald, hvor den forkerte ion moeder den ion, eleven skulle have valgt */
    O.ionHint = function (b) {
        var ion = this.kat !== b.kat ? this.kat : this.an, partner = D.IONER[ion].q > 0 ? b.an : b.kat, egen = this.felt;
        var F = D.FELTER.filter(function (x) {
            var a = D.forventet(x);
            return x.nr !== egen && !a.bundfald.length && indeholder(a, ion) && indeholder(a, partner);
        })[0];
        if (F) {
            return "I feltet " + D.feltNavn(F) + " er der både " + D.ionTekst(ion) + " og " + D.ionTekst(partner) +
                (this.f.status(F.nr, "skema") === "intet" ? ", men intet bundfald." : ". Dryp i det felt, og se, om der kommer et bundfald.");
        }
        return "Se i luppen: " + D.ionTekst(ion) + " bevæger sig frit rundt og er ikke med i bundfaldet.";
    };
    /* Ag₂PO₄ har ladningen 2 · (+1) + 1 · (−3) = −1. */
    O.formelHint = function () {
        var qk = D.IONER[this.kat].q, qa = D.IONER[this.an].q, sum = this.iKat * qk + this.iAn * qa;
        if (sum !== 0) {
            return D.formel(this.kat, this.iKat, this.an, this.iAn) + " har ladningen " + this.iKat + " · (" + NK.fortegn(qk) + ") + " +
                this.iAn + " · (" + NK.fortegn(qa) + ") = " + NK.fortegn(sum) + ". Den skal være 0.";
        }
        return "Ladningen er 0, men brug de mindste hele tal.";
    };

    /* ----- Kortet ---------------------------------------------------------- */
    function spm(chip, ind, s) {
        return '<p class="sk-tekst">' + (chip ? '<span class="sk-chip">' + chip + "</span>" : "") + ind + (s ? '<span class="sk-spm sk-linje">' + s + "</span>" : "") + "</p>";
    }
    function bund(b, knapper) { return '<div class="sk-bund ' + (b ? b.kl : "tom") + '"><p class="st-tekst">' + (b ? b.t : "") + "</p>" + knapper + "</div>"; }
    function k(navn, h, kl) { return '<button type="button" class="knap ' + kl + '" data-df="' + h + '">' + navn + "</button>"; }
    function videre(navn, h) { return '<button type="button" class="sk-videre" data-df="' + h + '">' + navn + " →</button>"; }
    function god(t, knap, vist) { return '<div class="sk-bund bliv ' + (vist ? "svar" : "god") + '"><p class="st-tekst">' + (vist ? "" : '<span class="b-maerke">Rigtigt</span> ') + t + "</p>" + knap + "</div>"; }
    NK.kort = { spm: spm, bund: bund, k: k, videre: videre, god: god };

    /* Kaldes, naar luppen har skiftet felt */
    O.foelgLup = function () {
        if (this.f.side !== "skema") { this.felt = -2; return; }
        if (this.f.valgt !== this.felt) { this.felt = this.f.valgt; this.nulstilBygger(); }
        /* Et felt, der er løst før, vises med svaret */
        if (this.iGang() && this.f.felter[this.felt].loest && !this.laast) { this.visSvar(); }
    };

    O.html = function () {
        this.foelgLup();
        var f = this.f, status = this.felt >= 0 ? f.status(this.felt) : "ingen", n = this.naesteFelt(), navn;
        var tilLup = n >= 0 ? videre("Se et bundfald i luppen", "naeste") : "";
        if (status === "ingen") {
            if (this.antalLoest() === this.ANTAL) {
                return spm("Alle " + this.ANTAL + " bundfald er fundet", "Du har fundet de ni salte og skrevet deres formler.", f.antalUdfoert() < D.FELTER.length ? "Dryp i de sidste felter for at få to nye opløsninger." : "Prøv Na₂S og Fe(NO₃)₃ i det frie forsøg.") +
                    '<div class="sk-bund bliv god"><p class="st-tekst"></p>' + (f.bonus ? videre("Frit forsøg", "frit") : "") + "</div>";
            }
            if (f.haand >= 0) return spm("", "Flasken med " + D.opl(f.flasker[f.haand].opl).navn + " er klar.", "Klik på et felt for at dryppe " + D.opl(f.flasker[f.haand].opl).formel + " i det.") + bund(null, tilLup);
            if (!f.brugt) return spm("", "Hvert felt skal have to dråber: én af opløsningen over feltet og én af opløsningen til venstre for det. ", "Hvilke opløsninger danner et bundfald? Klik på en dråbeflaske.") + bund(null, "");
            if (n >= 0) return spm("", "Der er dannet bundfald på folien.", "Klik på et bundfald for at se på det i luppen.") + bund(null, tilLup);
            if (f.antalUdfoert() === D.FELTER.length) return spm("", "Alle felter er fyldt.", "Klik på et felt for at se på det i luppen.") + bund(null, "");
            return spm("", "Nogle felter mangler stadig en dråbe.", "Klik på en dråbeflaske, og dryp i de næste felter.") + bund(null, "");
        }
        navn = D.feltNavn(D.FELTER[this.felt]);
        if (status === "delvis") {
            var id = [D.FELTER[this.felt].soejle, D.FELTER[this.felt].raekke].filter(function (x) { return !(f.felter[this.felt].draaber[x] > 0); }, this)[0];
            return spm(navn, "Der er kun én opløsning i feltet.", "Dryp " + D.opl(id).formel + " i feltet.") + bund(null, tilLup);
        }
        if (status === "forurenet") {
            return spm(navn, "Der er også " + D.fremmede(D.FELTER[this.felt], f.felter[this.felt].draaber).map(function (x) { return D.opl(x).formel; }).join(" og ") + " i feltet.", "Tør feltet af, og dryp igen.") + bund(null, k("Tør feltet af", "toer", "indsend"));
        }
        if (status === "intet") {
            return spm(navn, "Der er ikke dannet noget bundfald.", "Alle ionerne er stadig opløst i vandet.") + bund(null, tilLup || k("Læg luppen fra dig", "laeg", "hjaelp"));
        }
        return this.opgaveHTML(navn, n);
    };

    O.opgaveHTML = function (navn, n) {
        var a = this.f.felter[this.felt].analyse, b = this.rigtig(), mig = this, h;
        var frem = n >= 0 ? videre("Næste bundfald", "naeste") : videre(this.antalLoest() === this.ANTAL ? "Videre" : "Dryp i flere felter", "laeg");
        var hj = this.fejl >= 2 ? k("Vis svaret", "svar", "hjaelp") : k("Giv et hint", "hint", "hjaelp");
        var send = k("Indsend svar", "send", "indsend" + (this.klar() ? "" : " ikke-klar"));
        if (this.trin === "ioner") {
            h = spm(navn, "Luppen viser ionerne i dråben.", "Hvilke to ioner danner bundfaldet?") + '<div class="sk-svar chips df-ioner">' +
                a.kationer.concat(a.anioner).map(function (id) {
                    var v = mig.kat === id || mig.an === id;
                    return '<button type="button" class="sk-knap' + (v ? (mig.rigtigt ? " rigtig" : " valgt") : "") + '" data-ion="' + id + '"' + (mig.rigtigt ? " disabled" : "") + ">" + D.ionTekst(id) + "</button>";
                }).join("") + "</div>";
            return h + (this.rigtigt ? god("De andre ioner er stadig opløst.", videre("Skriv formlen", "formel")) : bund(this.besked, hj + send));
        }
        if (this.laast) {
            var egen = this.f.felter[this.felt].loest;
            return spm(navn, "Reaktionsskemaet for fældningen:") + '<p class="df-skema">' + D.reaktionsskema(b.kat, b.an) + "</p>" + god(this.efterskrift(), egen ? frem : k("Prøv selv", "igen", "hjaelp") + frem, !egen);
        }
        var parentes = D.IONER[this.an].sammensat && this.iAn > 1, valgt = this;
        function tal(hvilken, navn) { var v = valgt[hvilken]; return '<button type="button" class="df-tal' + (v ? "" : " tom") + '" data-tal="' + hvilken + '" aria-label="Antal ' + navn + '">' + (v || "?") + "</button>"; }
        h = spm(navn, D.ionTekst(this.kat) + " og " + D.ionTekst(this.an) + " danner bundfaldet. Klik på tallene for at ændre dem.", "Hvad er formlen for bundfaldet?") +
            '<p class="df-formel">' + D.IONER[this.kat].tegn + tal("iKat", D.ionTekst(this.kat)) + (parentes ? "(" : "") + D.IONER[this.an].tegn + (parentes ? ")" : "") + tal("iAn", D.ionTekst(this.an)) + "</p>";
        return h + bund(this.besked, hj + send);
    };

    /* ================================================================
       DET FRIE FORSØG: Fe₂S₃ er baade jern(III)salt og sulfid og staar én gang
       ================================================================ */
    NK.FritOpgave = function (forsoeg) { this.f = forsoeg; this.valgt = {}; this.loest = false; this.besked = null; };
    var F = NK.FritOpgave.prototype;
    F.salte = function () {
        var set = {}, ud = [];
        D.FRIT_OPGAVE.forEach(function (g) { g.salte.forEach(function (s) { if (!set[s.noegle]) { set[s.noegle] = true; ud.push(s); } }); });
        return ud;
    };
    F.skift = function (noegle) { if (!this.loest) { this.valgt[noegle] = !this.valgt[noegle]; this.besked = null; } };
    F.tjek = function () {
        if (this.loest) return true;
        var mig = this;
        if (!this.salte().some(function (s) { return mig.valgt[s.noegle]; })) { this.besked = { kl: "hint", t: "Vælg først de salte, du mener er tungtopløselige." }; return false; }
        this.loest = this.salte().every(function (s) { return !!mig.valgt[s.noegle] === s.tung; });
        this.besked = this.loest ? null : { kl: "skidt", t: "Mindst ét af saltene er forkert. Bland opløsningerne på folien, og se efter." };
        if (this.loest) this.f.aendret("frit-loest");
        return this.loest;
    };
    F.html = function () {
        var mig = this;
        return spm("Frit forsøg", "Her kan alle opløsninger blandes. Sorte bundfald ses bedst på hvidt papir.", "Hvilke af disse jern(III)salte og sulfider er tungtopløselige?") + '<div class="sk-svar chips df-frit">' +
            this.salte().map(function (s) {
                var v = mig.valgt[s.noegle];
                return '<button type="button" class="sk-knap' + (v ? (mig.loest ? " rigtig" : " valgt") : "") + '" data-salt="' + s.noegle + '"' + (mig.loest ? " disabled" : "") + ">" + s.formel + "</button>";
            }).join("") + "</div>" +
            (this.loest ? god("Du har fundet alle de tungtopløselige salte.", videre("Tilbage til skemaet", "skema")) : bund(this.besked, k("Indsend svar", "frit-send", "indsend")));
    };
}());
