/* =====================================================================
   sim_spil.js - fane 4: Spillet (30. nov. 2026)

   Bygget efter spillet i sb3.4 (brugeren: b3.4 og b3.5 "skal have en fane,
   hvor man kan saette highscores"). 15 molekyler, 50 point for et rigtigt
   svar og en bonus for fart, en stime og rang.

   To emner, hver med sin rekord og sin top 10:
     c    Hvor mange asymmetriske C-atomer? (ingen, ét, to). Molekylet staar
          som zigzagformel; antallet regnes af js/kiral.js.
     rs   R eller S? (R, S, hverken eller). Kuglemodellen staar, saa gruppen
          med lavest prioritet peger vaek. Hverken eller: to ens grupper.

   Fra start er spillet uden tid. Paa tid er et tilvalg i panelet med point,
   ur og top 10 (js/topliste.js): tre store felter, ét klik svarer, og efter
   et rigtigt svar kommer naeste molekyle af sig selv. Efter en fejl venter
   spillet med forklaringen. Intet skal byttes, og intet skal traekkes.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.T;
    var R = NK.Rum;
    var Q = R.Q;
    var K = NK.Kiral;

    /* ----- Emne c: molekylerne, efter antal asymmetriske C-atomer (selvtesten
       tjekker antallet mod kiral.js) */
    var PULJE = {
        ingen: ["CC(C)C", "CCC(C)CC", "CC(O)C", "CCCO", "CC(C)CC", "CC(=O)CC", "CCC(O)CC", "CC(C)(C)O", "CC(C)C(=O)O", "OCC(O)CO",
                "CC(Cl)C", "CCC(=O)O", "NCC(=O)O", "CC(C)CO", "C=CC(C)C", "CC(C)=CC", "CCC(Cl)CC", "OC(=O)CC(O)(CC(=O)O)C(=O)O"],
        en: ["CC(O)CC", "CC(Cl)CC", "CC(Br)CC", "CC(O)C(=O)O", "CC(N)C(=O)O", "CCC(C)CCC", "OCC(O)C=O", "CC(O)CCC", "CCC(C)C(=O)O",
             "CCC(C)CO", "CC(C)C(N)C(=O)O", "CC(C)C(C)CC", "CC(C)C(C)O", "C=CC(C)CC", "CC(Cl)C(=O)O", "OCC(N)C(=O)O", "CC(N)CC", "CC(O)C=C"],
        to: ["OC(=O)C(O)C(O)C(=O)O", "CC(O)C(O)CC", "CC(Cl)C(Cl)CC", "CC(O)C(N)C(=O)O", "CCC(C)C(N)C(=O)O", "CC(O)C(O)C", "CC(Br)C(Cl)C",
             "CC(Cl)C(C)CC", "CC(O)C(C)CC", "CCC(C)C(C)CC", "OCC(O)C(O)C=O", "CC(O)CC(Cl)C"]
    };
    var ANTAL = { ingen: 0, en: 1, to: 2 };
    var ORD = { ingen: "ingen asymmetriske C-atomer", en: "ét asymmetrisk C-atom", to: "to asymmetriske C-atomer" };

    var EMNER = {
        c: {
            titel: "Asymmetriske C-atomer", skilt: "ingen, ét eller to?", rekord: "nk-sb3.5-rekord-c", liste: "sb3.5-c", bonusTid: 10,
            typer: ["en", "to"],
            svar: [["ingen", "Ingen", "i", "Tast I"], ["en", "Ét", "e", "Tast E"], ["to", "To", "t", "Tast T"]],
            start: "Spillet har 15 molekyler. Et asymmetrisk C-atom har fire forskellige grupper.",
            spm: "Hvor mange asymmetriske C-atomer har molekylet?"
        },
        rs: {
            titel: "R eller S?", skilt: "R, S eller ingen?", rekord: "nk-sb3.5-rekord-rs", liste: "sb3.5-rs", bonusTid: 15,
            typer: ["R", "S"],
            svar: [["R", "R", "r", "Med uret (tast R)"], ["S", "S", "s", "Mod uret (tast S)"], ["ingen", "Hverken R eller S", "i", "To ens grupper (tast I)"]],
            start: "Spillet har 15 molekyler. Gruppen med lavest prioritet peger altid væk fra dig. Med uret er R, og mod uret er S.",
            spm: "Er molekylet R eller S?"
        }
    };

    /* ----- Emne c: et molekyle, tegnet som paa fane 2 ------------------------------------ */
    var hukommelse = {};
    function molekyle(smiles) {
        if (hukommelse[smiles]) return hukommelse[smiles];
        var mol = NK.Smiles.laes(smiles);
        NK.Layout.zigzag(mol, NK.Navn.analyser(mol));
        hukommelse[smiles] = { smiles: smiles, mol: mol, asym: K.asymmetriske(mol) };
        return hukommelse[smiles];
    }

    /* Det C-atom, der ligner et asymmetrisk mest, uden at vaere det */
    function fristende(mol) {
        var bedst = null, bedstN = -1;
        mol.atomer.forEach(function (a) {
            if (a.el !== "C") return;
            var n = {};
            K.grupperPaa(mol, a.id).forEach(function (x) { n[x.noegle] = true; });
            var v = Object.keys(n).length + (mol.implicitH(a.id) < 2 ? 1 : 0);
            if (v > bedstN) { bedstN = v; bedst = a.id; }
        });
        return bedst;
    }

    /* ----- Emne rs: fire grupper i rummet ------------------------------------------------- */
    var ANDRE = ["F", "Cl", "Br", "I", "OH", "NH2", "CH3", "C2H5", "CH2OH", "CHO", "COOH"];
    function rumMolekyle(type) {
        var g;
        if (type === "ingen") {
            var v = NK.bland(ANDRE);
            g = Math.random() < 0.5 ? ["H", "H", v[0], v[1]] : ["H", v[0], v[0], v[1]];
        } else g = ["H"].concat(NK.bland(ANDRE).slice(0, 3));
        g = NK.bland(g);
        if (type !== "ingen" && K.rs(g, R.BASIS) !== type) { var t = g[1]; g[1] = g[2]; g[2] = t; }
        return { g: g, q: vaekDrejning(g), orden: K.raekkefoelge(g) };
    }

    /* En drejning, hvor gruppen med lavest prioritet peger vaek, men stadig kan
       ses ved siden af C-atomet, og ingen kugler daekker hinandens bogstaver */
    function vaekDrejning(g) {
        var o = K.raekkefoelge(g), bedst = null, bedstV = -1e9;
        var kam = { cx: 0, cy: 0, s: 60, f: 8 };
        for (var n = 0; n < 240; n++) {
            var q = Q.norm([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1]);
            var z = R.retninger(q)[o[3]][2];
            if (z < 0.72 || z > 0.9) continue;
            var ku = R.kugler({ g: g, q: q }, kam), luft = 1e9;
            for (var i = 0; i < ku.length; i++) for (var j = i + 1; j < ku.length; j++) {
                luft = Math.min(luft, Math.hypot(ku[i].x - ku[j].x, ku[i].y - ku[j].y) - 0.5 * (ku[i].r + ku[j].r));
            }
            if (luft > bedstV) { bedstV = luft; bedst = q; }
        }
        return bedst || Q.en();
    }

    function SimSpil() {
        var mig = this;
        this.navn = "sp";
        this.L = new NK.Laerred(NK.el("sp-laerred"));
        this.tid = 0;
        this.el = { kort: NK.el("sp-skort"), besked: NK.el("sp-besked"), status: NK.el("sp-status"), valg: NK.el("sp-valg"),
                    indsend: NK.el("sp-indsend"), bliv: NK.el("sp-bliv"), forfra: NK.el("sp-forfra") };
        this.el.indsend.addEventListener("click", function () { mig.indsendKlik(); });
        this.el.forfra.addEventListener("click", function () { mig.start(); });
        this.el.kort.addEventListener("click", function (e) {
            if (e.target.closest && e.target.closest("[data-videre]")) mig.knap();
        });
        this.L.canvas.addEventListener("click", function () { if (mig.tilstand === "svar" || mig.tilstand === "start") mig.kortBlink(); });
        this.emneKnapper = document.querySelectorAll("#sp-emnekort [data-emne]");
        Array.prototype.forEach.call(this.emneKnapper, function (b) {
            b.addEventListener("click", function () { mig.saetEmne(b.getAttribute("data-emne")); });
        });
        this.paaTid = false;
        this.lister = {};
        this.spurgt = {};
        this.tidKnapper = document.querySelectorAll("#sp-emnekort [data-tid]");
        Array.prototype.forEach.call(this.tidKnapper, function (b) {
            b.addEventListener("click", function () { mig.saetTid(b.getAttribute("data-tid") === "ja"); });
        });
        this.ventende = null;          /* et resultat paa top 10, der venter paa navnet */
        var felt = NK.el("sp-navn");
        felt.value = NK.Topliste.navn();
        felt.addEventListener("input", function () { NK.Topliste.navn(felt.value); });
        felt.addEventListener("keydown", function (e) {
            if (e.key === "Enter") { e.preventDefault(); mig.sendVentende(); }
        });
        NK.el("sp-saet").addEventListener("click", function () { mig.sendVentende(); });
        window.addEventListener("pagehide", function () { mig.sendVentende(); });
        this.saetEmne("c");
        window.addEventListener("resize", function () { mig.layout(); });
    }

    var P = SimSpil.prototype;

    /* ----- Emnet og tiden ------------------------------------------------------------- */
    P.saetEmne = function (id) {
        var mig = this;
        this.emne = id;
        this.e = EMNER[id];
        this.rekord = NK.hent(this.rekordNoegle(), 0) || 0;
        Array.prototype.forEach.call(this.emneKnapper, function (b) {
            var valgt = b.getAttribute("data-emne") === id;
            b.classList.toggle("aktiv", valgt);
            b.setAttribute("aria-pressed", valgt ? "true" : "false");
        });
        this.el.valg.innerHTML = "";
        this.knapper = {};
        this.e.svar.forEach(function (s) {
            var k = document.createElement("button");
            k.type = "button";
            k.className = "sk-knap" + (s[1].length < 6 ? " stor-bogstav" : "");
            k.textContent = s[1];
            k.title = s[3];
            k.addEventListener("click", function () { mig.vaelgSvar(s[0]); });
            mig.el.valg.appendChild(k);
            mig.knapper[s[0]] = k;
        });
        this.nulstil();
        this.hentListe();
    };

    P.saetTid = function (ja) {
        this.paaTid = !!ja;
        Array.prototype.forEach.call(this.tidKnapper, function (b) {
            var valgt = (b.getAttribute("data-tid") === "ja") === !!ja;
            b.classList.toggle("aktiv", valgt);
            b.setAttribute("aria-pressed", valgt ? "true" : "false");
        });
        this.el.kort.classList.toggle("paatid", this.paaTid);
        this.rekord = NK.hent(this.rekordNoegle(), 0) || 0;
        this.nulstil();
        this.hentListe();
    };

    P.rekordNoegle = function () { return this.e.rekord + (this.paaTid ? "" : "-uden-tid"); };
    P.rangListe = function () { return this.paaTid ? D.SPIL.rang : D.SPIL.rangUdenTid; };
    P.resultat = function () { return this.paaTid ? this.score : this.rigtige; };
    P.resultatTekst = function (n) { return this.paaTid ? n + " point" : n + " af " + D.SPIL.runder + " rigtige"; };

    /* ----- Top 10 (kun paa tid) -------------------------------------------------------- */
    P.hentListe = function () {
        var mig = this, id = this.emne;
        if (!this.paaTid || this.spurgt[id]) return;
        this.spurgt[id] = true;
        NK.Topliste.hent(this.e.liste).then(function (l) {
            if (!l) { mig.spurgt[id] = false; return; }
            mig.saetListe(id, l);
        });
    };
    P.saetListe = function (id, l) {
        this.lister[id] = l;
        this.visTop();
    };
    /* Navnet skrives paa tavlen, naar spillet er slut, og kun naar pointene kommer paa ugens
       eller alle tiders top 10. Niels 11. dec. 2026: "Måske skal man have ĺov til at skrive sit
       navn efter man har lavet highscore.. og ikke inden man starter" (foer stod feltet paa
       tavlen ved start). Resultatet venter paa navnet og sendes, naar eleven trykker Sæt paa
       listen (eller Enter), eller naar eleven gaar videre (Spil igen, et andet emne, en anden side). */
    P.paaListen = function (point) {
        var l = this.lister[this.emne];
        if (!l || !(point > 0)) return false;
        return [l.uge, l.alle].some(function (r) {
            r = r || [];
            return r.length < 10 || point > Math.min.apply(null, r.slice(0, 10).map(function (x) { return Number(x.point) || 0; }));
        });
    };

    P.sendResultat = function () {
        var id = this.emne;
        if (!this.paaTid || !this.lister[id]) return;
        var v = { id: id, liste: this.e.liste, res: { point: this.score, niveau: this.rigtige, sekunder: this.tid - this.spilStart } };
        if (this.paaListen(this.score)) { this.ventende = v; return; }
        this.sendNu(v);
    };

    P.sendNu = function (v) {
        var mig = this;
        NK.Topliste.send(v.liste, v.res).then(function (l) { if (l) mig.saetListe(v.id, l); });
    };

    P.sendVentende = function () {
        var v = this.ventende, felt = NK.el("sp-navn");
        if (!v) return;
        this.ventende = null;
        NK.Topliste.navn(felt.value);
        if (document.activeElement === felt) felt.blur();
        this.sendNu(v);
        this.visTop();
    };
    P.topVist = function () {
        return this.paaTid && !!this.lister[this.emne] && (this.tilstand === "start" || this.tilstand === "slut");
    };
    P.visTop = function () {
        var e = NK.el("sp-top"), vis = this.topVist();
        e.hidden = !vis;
        if (!vis) return;
        function ol(rk) {
            if (!rk.length) return '<li class="tom">Ingen endnu</li>';
            return rk.map(function (r) {
                return "<li><span>" + NK.html(String(r.navn)) + "</span><b>" + (Math.floor(Number(r.point)) || 0) + "</b></li>";
            }).join("");
        }
        var l = this.lister[this.emne];
        NK.saetHTML("sp-topuge", ol(l.uge));
        NK.saetHTML("sp-topalle", ol(l.alle));
        NK.saetTekst("sp-tophoved", this.tilstand === "slut" ? this.score + " point · " + this.rang[1] : this.e.titel);
        /* Navnet skrives efter spillet, og kun med en plads paa listen */
        var navn = document.querySelector("#sp-top .spiltop-navn"), medNavn = this.tilstand === "slut" && !!this.ventende;
        if (navn.hidden === medNavn) {
            navn.hidden = !medNavn;
            if (medNavn) {
                var felt = NK.el("sp-navn");
                felt.value = NK.Topliste.navn();
                try { felt.focus({ preventScroll: true }); } catch (e) { felt.focus(); }
            }
        }
    };

    /* ----- Spillets gang ----------------------------------------------------------- */
    P.start = function () {
        this.sendVentende();
        var t = this.e.typer, emne = this.emne, typer, poser = {};
        typer = NK.bland([t[0], t[0], t[0], t[0], t[0], t[0], t[1], t[1], t[1], t[1], t[1], t[1], "ingen", "ingen", "ingen"]);
        if (emne === "c") typer = NK.bland(["en", "en", "en", "en", "en", "to", "to", "to", "to", "to", "ingen", "ingen", "ingen", "ingen", "ingen"]);
        this.molekyler = typer.map(function (x) {
            if (emne === "rs") return rumMolekyle(x);
            if (!poser[x] || !poser[x].length) poser[x] = NK.bland(PULJE[x]);
            return molekyle(poser[x].pop());
        });
        this.typer = typer;
        this.score = 0;
        this.stime = 0;
        this.rigtige = 0;
        this.runde = 0;
        this.spilStart = this.tid;
        this.naeste();
    };

    P.naeste = function () {
        if (this.runde >= D.SPIL.runder) { this.slut(); return; }
        this.m = this.molekyler[this.runde];
        this.type = this.typer[this.runde];
        this.runde++;
        this.tilstand = "spil";
        this.autoNaeste = 0;
        this.svaret = null;
        this.pilT = 0;
        this.startTid = this.tid;
        this.stempel = null;
        this.valgt = null;
        for (var k in this.knapper) this.knapper[k].classList.remove("rigtig", "forkert", "valgt");
        this.bygTegning();
        this.visPanel();
        this.visStatus();
    };

    P.vaelgSvar = function (s) {
        if (this.tilstand !== "spil" || !this.knapper[s]) return;
        if (this.paaTid) { this.svar(s); return; }
        this.valgt = s;
        for (var k in this.knapper) this.knapper[k].classList.toggle("valgt", k === s);
        this.visKnap();
    };
    P.indsendKlik = function () {
        if (this.tilstand !== "spil") return;
        if (!this.valgt) { this.besked("Vælg først et svar på kortet. Tryk så Indsend svar.", "peger"); return; }
        this.svar(this.valgt);
    };

    /* Forklaringen: efter et rigtigt svar kort, efter en fejl med grunden */
    P.dom = function () {
        if (this.emne === "c") {
            if (this.type === "ingen") return "Intet C-atom har fire forskellige grupper.";
            return (this.type === "en" ? "Det asymmetriske C-atom har " : "Det ene har ") + K.grupperTekst(this.m.mol, this.m.asym[0]) +
                (this.type === "to" ? ", og det andet har " + K.grupperTekst(this.m.mol, this.m.asym[1]) : "") + ".";
        }
        if (this.type === "ingen") {
            var g = this.m.g, ens = g.filter(function (x, i) { return g.indexOf(x) !== i; })[0];
            return "Der sidder to ens grupper, " + D.tekst(ens) + ", så C-atomet er ikke asymmetrisk.";
        }
        var m = this.m;
        return m.orden.slice(0, 3).map(function (i, n) { return (n + 1) + " er " + D.tekst(m.g[i]); }).join(", ") +
            ". 1 → 2 → 3 går " + (this.type === "R" ? "med uret: R." : "mod uret: S.");
    };
    P.fejl = function (s) {
        if (this.emne === "c") {
            if (this.type === "ingen") return "Intet C-atom har fire forskellige grupper. " + K.grund(this.m.mol, fristende(this.m.mol)).replace("Det C-atom", "C-atomet med ringen");
            return "Molekylet har " + ORD[this.type] + ". " + this.dom();
        }
        if (this.type !== "ingen" && s === "ingen") return "De fire grupper er forskellige. " + this.dom();
        return this.dom();
    };

    P.svar = function (s) {
        if (this.tilstand !== "spil") return;
        var sek = this.tid - this.startTid;
        this.svaret = s;
        this.valgt = null;
        this.tilstand = "svar";
        this.pilT = 0.001;
        for (var v in this.knapper) this.knapper[v].classList.remove("valgt");
        if (s === this.type) {
            var bonus = Math.round(D.SPIL.bonusMaks * NK.klamp(1 - sek / this.e.bonusTid, 0, 1)), ord = "";
            D.SPIL.ros.some(function (b) { if (sek < b[0]) { ord = b[1]; return true; } return false; });
            var p = D.SPIL.point + bonus;
            this.score += p;
            this.stime++;
            this.rigtige++;
            if (this.paaTid) this.autoNaeste = 0.8;
            this.stempel = { tekst: this.paaTid ? "+" + p : "Rigtigt", farve: T.GROEN, t: 0.001 };
            this.knapper[s].classList.add("rigtig");
            this.forklaring = { maerke: this.paaTid ? "Rigtigt +" + p : "Rigtigt", tekst: (this.paaTid ? (ord ? NK.html(ord) + "." : "") : NK.html(this.dom())), god: true };
        } else {
            this.stime = 0;
            this.stempel = { tekst: "Forkert", farve: T.ROED, t: 0.001 };
            this.knapper[s].classList.add("forkert");
            this.knapper[this.type].classList.add("rigtig");
            this.forklaring = { maerke: "Forkert", tekst: NK.html(this.fejl(s)), god: false };
        }
        this.visPanel();
        this.visStatus();
    };

    P.slut = function () {
        this.tilstand = "slut";
        for (var k in this.knapper) this.knapper[k].classList.remove("rigtig", "forkert");
        var mig = this;
        this.rang = this.rangListe()[0];
        this.rangListe().forEach(function (r) { if (mig.resultat() >= r[0]) mig.rang = r; });
        this.nyRekord = this.resultat() > this.rekord;
        if (this.nyRekord) { this.rekord = this.resultat(); NK.gem(this.rekordNoegle(), this.rekord); }
        this.sendResultat();
        this.forklaring = { maerke: this.rang[1], tekst: this.rigtige + " af " + D.SPIL.runder + " rigtige" +
            (this.paaTid ? " og " + this.score + " point. " : ". ") + NK.html(this.rang[2]) + (this.nyRekord ? " Ny rekord." : "") + " Spil igen med knappen i panelet.",
            god: this.rigtige >= 12 };
        this.visPanel();
        this.visStatus();
    };

    P.knap = function () {
        if (this.tilstand === "start") { this.start(); return; }
        if (this.tilstand === "svar") this.naeste();
    };
    P.enter = function () { if (this.tilstand === "spil") this.indsendKlik(); else this.knap(); };

    /* Tasterne svarer. R er svaret R, aldrig forfra, mens spillet koerer */
    P.tast = function (k) {
        var m = null;
        k = k.toLowerCase();
        this.e.svar.forEach(function (s) { if (s[2] === k) m = s[0]; });
        if (!m || (this.tilstand !== "spil" && this.tilstand !== "svar")) return k === "r";
        this.vaelgSvar(m);
        return true;
    };

    P.kortBlink = function () {
        var e = this.el.kort;
        e.classList.remove("blink");
        void e.offsetWidth;
        e.classList.add("blink");
    };

    P.nulstil = function () {
        this.sendVentende();
        this.tilstand = "start";
        this.score = this.stime = this.rigtige = this.runde = 0;
        this.autoNaeste = 0;
        this.stempel = null;
        this.valgt = null;
        this.m = null;
        for (var k in this.knapper) this.knapper[k].classList.remove("rigtig", "forkert", "valgt");
        this.visPanel();
        this.visStatus();
    };

    /* ----- Kortet oeverst i scenen og panelet --------------------------------------------- */
    P.besked = function (html, klasse) {
        this.el.besked.innerHTML = html;
        this.el.status.className = "sk-bund" + (klasse ? " " + klasse : "");
    };
    P.beskedTekst = function () {
        if (!this.el.bliv.hidden) { var t = this.el.bliv.querySelector(".st-tekst"); return t ? t.textContent : ""; }
        return this.el.besked.textContent;
    };

    P.visStatus = function () {
        var e = this.e, t = this.tilstand;
        var etiket = t === "start" || t === "slut" ? e.titel : "Molekyle " + this.runde + " af " + D.SPIL.runder;
        var prompt = t === "start" ? e.start : (t === "slut" ? "Spillet er slut." : e.spm);
        NK.saetHTML("sp-prompt", '<span class="sk-chip">' + NK.html(etiket) + "</span>" + NK.Papir.tekst(NK.html(prompt)));
        this.el.valg.hidden = t === "start" || t === "slut";
        if (t === "spil") this.besked("", "");
        var hurtig = this.paaTid && t === "svar" && this.forklaring.god;
        if (hurtig) this.besked('<span class="b-maerke">' + NK.html(this.forklaring.maerke) + "</span> " + this.forklaring.tekst, "god");
        var blivNu = t !== "spil" && !hurtig;
        this.el.status.hidden = blivNu;
        this.el.bliv.hidden = !blivNu;
        var html = "";
        if (t === "start") {
            html = '<div class="sk-bund bliv start"><p class="st-tekst">' + (this.rekord ? "Rekord: " + this.resultatTekst(this.rekord) + ". " : "") +
                (this.paaTid ? "Svar så hurtigt, du kan. Ét klik på et felt er dit svar." : "Spillet er ikke på tid.") + "</p>" +
                '<button type="button" class="sk-videre" data-videre="1">Start spillet</button></div>';
        } else if (t === "svar") {
            var f = this.forklaring;
            html = NK.Papir.bliv(f.tekst, NK.html(f.maerke), this.runde >= D.SPIL.runder ? "Se resultatet →" : "Næste molekyle →", !f.god);
            if (!f.god) html = html.replace("sk-bund bliv svar", "sk-bund bliv forkert");
        } else if (t === "slut") {
            html = NK.Papir.bliv(this.forklaring.tekst, NK.html(this.forklaring.maerke), "-", !this.forklaring.god).replace(/<button[\s\S]*?<\/button>/, "");
        }
        this.el.bliv.innerHTML = html;
        this.el.kort.classList.toggle("loest", t === "svar" && this.forklaring && this.forklaring.god);
        this.visKnap();
    };

    P.visKnap = function () {
        var aktiv = this.tilstand === "spil";
        for (var n in this.knapper) this.knapper[n].disabled = !aktiv;
        this.el.indsend.classList.toggle("ikke-klar", !this.valgt);
    };

    P.visPanel = function () {
        NK.saetTekst("sp-pointhoved", this.paaTid ? "Point" : "Resultat");
        NK.saetTekst("sp-scorenavn", this.paaTid ? "Point" : "Rigtige");
        NK.el("sp-bonusnote").hidden = !this.paaTid;
        NK.saetTekst("sp-bonusnote", "Et rigtigt svar giver 50 point og op til 50 mere for fart. Bonussen falder, til der er gået " + this.e.bonusTid + " s.");
        var enhed = this.paaTid ? "" : " rigtige";
        NK.saetHTML("sp-rangliste", this.rangListe().slice(1).map(function (r) {
            return "<div><span>" + NK.html(r[1]) + "</span><b>" + r[0] + enhed + "</b></div>";
        }).join(""));
        NK.el("sp-zkort").hidden = this.emne !== "rs";
        this.visTop();
        NK.saetTekst("sp-score", String(this.resultat()));
        NK.saetTekst("sp-stime", String(this.stime));
        NK.saetTekst("sp-runde", this.runde + "/" + D.SPIL.runder);
        NK.saetTekst("sp-rekord", String(this.rekord));
    };

    /* ----- Fanens kontrakt med app.js ------------------------------------------------------ */
    P.tilpas = function () {
        var h = this.el.kort.offsetHeight;
        if (this.L.tilpas() || !this.lay || h !== this._kortH) {
            this._kortH = h;
            this.layout();
        }
    };

    P.layout = function () {
        var L = this.L, top = NK.kortZone(this.el.kort), bund = L.h - 16;
        var tv = { x: 18, y: top, b: L.b - 36, h: Math.max(200, bund - top) };
        this.lay = { tavle: tv, cx: tv.x + tv.b / 2, cy: tv.y + tv.h / 2 + 4, s: Math.min(tv.b * 0.15, tv.h * 0.25) };
        ["sp-anker-tavle", "sp-top"].forEach(function (id) {
            var a = NK.el(id).style;
            a.left = tv.x + "px";
            a.top = tv.y + "px";
            a.width = tv.b + "px";
            a.height = tv.h + "px";
        });
        this.bygTegning();
    };

    function geo(mol, s, ox, oy) {
        return NK.Struktur.geometri(mol, { skala: s, ox: ox, oy: oy, stil: "zigzag", farve: T.KRIDT,
            skrift: NK.klamp(s * 0.38, 14, 28), linje: NK.klamp(s * 0.055, 2, 3.6),
            atomFarve: function (id) { return mol.atom(id).el === "O" ? "#ff9d8f" : (mol.atom(id).el === "N" ? "#9cc3ff" : null); } });
    }
    P.bygTegning = function () {
        this.geo = null;
        if (!this.lay || !this.m || this.emne !== "c") return;
        var tv = this.lay.tavle, g = geo(this.m.mol, 60, 0, 0);
        var s = Math.min(60 * (tv.b - 160) / ((g.x1 - g.x0) || 1), 60 * (tv.h - 120) / ((g.y1 - g.y0) + 24), 105);
        g = geo(this.m.mol, s, 0, 0);
        this.geo = geo(this.m.mol, s, tv.x + tv.b / 2 - (g.x0 + g.x1) / 2, tv.y + tv.h / 2 - (g.y0 + g.y1) / 2);
        this.s = s;
    };

    P.fokus = function () { };

    P.opdater = function (dt) {
        this.tid += dt;
        if (this.stempel && this.stempel.t < 1) this.stempel.t = Math.min(1, this.stempel.t + dt);
        if (this.pilT > 0) this.pilT = Math.min(1, this.pilT + dt * 1.6);
        if (this.autoNaeste > 0 && this.tilstand === "svar") {
            this.autoNaeste -= dt;
            if (this.autoNaeste <= 0) this.naeste();
        }
    };

    P.tegn = function () {
        var L = this.L, ctx = L.ctx, lay = this.lay, tv = lay.tavle;
        L.ryd("#14141a");
        T.tavle(ctx, tv, null);
        if (this.tilstand === "start" || this.tilstand === "slut" || !this.m) {
            if (!this.topVist()) this.tegnSkilt(ctx);
            return;
        }
        if (this.emne === "c") this.tegnFormel(ctx); else this.tegnRum(ctx);
        if (this.tilstand === "spil" && this.paaTid) {
            /* Uret: en tynd streg, der bliver kortere, mens bonussen falder */
            var andel = NK.klamp(1 - (this.tid - this.startTid) / this.e.bonusTid, 0, 1);
            ctx.save();
            ctx.fillStyle = "rgba(255,255,255,0.08)";
            ctx.fillRect(tv.x + 24, tv.y + tv.h - 30, tv.b - 48, 6);
            ctx.fillStyle = andel > 0.8 ? "#5fcf92" : (andel > 0.6 ? "#f2c53d" : "#e6892a");
            ctx.fillRect(tv.x + 24, tv.y + tv.h - 30, (tv.b - 48) * andel, 6);
            ctx.restore();
        }
        if (this.stempel) T.stempel(ctx, tv.x + tv.b - 100, tv.y + 52, this.stempel.tekst, this.stempel.farve, this.stempel.t, 30);
    };

    /* Zigzagformlen; efter svaret faar de asymmetriske C-atomer en ring */
    P.tegnFormel = function (ctx) {
        var mig = this;
        if (!this.geo) return;
        if (this.tilstand === "svar") {
            var farve = this.svaret === this.type ? T.GROEN : T.GUL;
            (this.m.asym.length ? this.m.asym : (farve === T.GROEN ? [] : [fristende(this.m.mol)])).forEach(function (id) {
                var p = mig.geo.P[id];
                ctx.save();
                ctx.beginPath();
                ctx.arc(p.x, p.y, mig.s * 0.3, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(242,197,61,0.12)";
                ctx.fill();
                ctx.strokeStyle = farve;
                ctx.lineWidth = 3;
                ctx.stroke();
                ctx.restore();
            });
        }
        NK.Struktur.tegnGeo(ctx, this.geo);
    };

    /* Kuglemodellen; efter svaret kommer numrene og buen 1 > 2 > 3 */
    P.tegnRum = function (ctx) {
        var lay = this.lay, m = this.m, opt = {}, kam = { cx: lay.cx, cy: lay.cy, s: lay.s, f: 8 };
        if (this.tilstand === "svar") {
            if (this.type === "ingen") {
                opt.ring = {};
                m.g.forEach(function (x, i) { if (m.g.indexOf(x) !== i || m.g.lastIndexOf(x) !== i) opt.ring[i] = T.GUL; });
            } else {
                opt.tal = {};
                m.orden.forEach(function (i, n) { opt.tal[i] = n + 1; });
            }
        }
        var kug = R.tegn(ctx, { g: m.g, q: m.q }, kam, opt);
        if (this.tilstand === "svar" && this.type !== "ingen")
            NK.SimRS.prototype.tegnPil.call({ orden: m.orden, svar: this.type, pilT: this.pilT, lay: { s: lay.s, cx: lay.cx, cy: lay.cy } }, ctx, kug);
    };

    P.tegnSkilt = function (ctx) {
        var lay = this.lay, cx = lay.cx, cy = lay.cy;
        if (this.tilstand === "start") {
            NK.tekst(ctx, this.e.skilt, cx, cy - 14, { font: "800 40px 'Segoe UI', sans-serif", farve: "#e9eee9", justering: "center" });
            if (this.rekord) NK.tekst(ctx, "Rekord: " + this.resultatTekst(this.rekord), cx, cy + 30,
                { font: "600 16px 'Segoe UI', sans-serif", farve: "#9fb1a9", justering: "center" });
            return;
        }
        NK.tekst(ctx, this.resultatTekst(this.resultat()), cx, cy - 22, { font: "800 54px 'Segoe UI', sans-serif", farve: "#f2c53d", justering: "center" });
        NK.tekst(ctx, this.rang[1], cx, cy + 30, { font: "800 30px 'Segoe UI', sans-serif", farve: "#7fc4ef", justering: "center" });
    };

    /* Til selvtesten */
    SimSpil.PULJE = PULJE;
    SimSpil.ANTAL = ANTAL;
    SimSpil.molekyle = molekyle;
    SimSpil.rumMolekyle = rumMolekyle;

    NK.SimSpil = SimSpil;
}());
