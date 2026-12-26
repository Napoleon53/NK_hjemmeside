/* =====================================================================
   saltopgave.js - hvilke salte er tungtopløselige? (K10, tredje session)

   Den gamle sc2.5's opgave i det frie forsoeg: eleven markerer alle de
   salte i en gruppe, der er tungtopløselige - fx alle jern(III)salte og
   alle sulfider - og trykker Tjek. Der er ingen hints: er bare ét salt
   forkert, eller mangler et, er svaret forkert. Opgaven er til de
   dygtige, som kan dryppe sig frem til svaret.

   **Listen og svaret regnes af verden.** Grupperne er data (en kation
   eller en anion), og saltene bygges af ionerne i flaskerne paa bordet:
   en gruppe { kation: "Fe3+" } er jern(III) med hver anion, der er i en
   flaske, og { anion: "S2-" } er sulfid med hver kation. Vandets egne
   ioner (H+ og OH-) er ikke med - et salt har ikke dem. Om et salt er
   tungtopløseligt, afgoer det samme, eleven ville se: én draabe af en
   flaske med kationen og én af en flaske med anionen blandet paa papir
   (NK.Vilkaar.blandPaaPapir), og giver det saltet som et bundfald, der
   kan ses, er det tungtopløseligt. Staar de to ioner i samme flaske,
   er flasken selv svaret. Giver HVER blanding et andet bundfald med en
   af de to ioner i - jern(III) og carbonat giver Fe(OH)3 og CO2 - findes
   saltet ikke i vand og er ikke med paa listen. Ingen facitliste.

   Svaret noteres i en journal (data-journal) under dens eget id, og
   journalens facit regnes af verden i svaroejeblikket:

       NK.Journal.lav({ id: "salte", facit: function (id, bord) {
           return NK.Saltopgave.facit(GRUPPER, bord);
       }, grupper: GRUPPER });

   Svaret er noeglerne paa de markerede salte, sorteret og sat sammen
   ("Ag+|S2-,Fe3+|PO43-"), saa det gemmes med forloebet (M6) som alt
   andet, og et trin eller en udloeser kan spoerge { journal, post,
   rigtig: true }. Et salt, der staar i to grupper (Fe2S3), er én noegle,
   og de to knapper foelges ad.

   ----- Siden -----------------------------------------------------------
   En ramme som lommeskema.js og reaktionsskema.js: den binder kun det,
   der findes i markup'en, og naevner ikke ét af forsoegets ord. Ordene
   staar i forsoegets tekst.js under "saltopgave" (opgave, grupper -
   gruppernes navne i samme raekkefoelge som journalens grupper - tjek,
   rigtigt, forkert, ingen). Markup'en:

     <div class="kort" id="salt-kort" data-journal="salte">
       <h2>…</h2>
       <p class="besked" id="salt-tekst"></p>
       <div id="salt-grupper"></div>
       <div class="knaprad"><button id="salt-tjek" type="button">…</button></div>
       <p class="besked" id="salt-besked" hidden></p>
     </div>

   Side.js bygger rammen, naar siden har kortet, og viser den, naar
   panelet opdateres. Om kortet ses, er forsoegets sag.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = function () { return NK.Stof; };
    var V = function () { return NK.Vilkaar; };
    var B = function () { return NK.Beholder; };
    var F = function () { return NK.Formel; };

    /* Vandets egne ioner er ikke et salts */
    var VANDETS = { "H+": true, "OH-": true };

    function ord(side) {
        var t = side && side.valg && side.valg.tekster;
        return (t && t.saltopgave) || {};
    }

    /* ----- Flaskerne og ionerne i dem -------------------------------------
       De flasker, der staar fremme paa bordet, i opstillingens
       raekkefoelge, og ionerne i hver (en hundrededel af den stoerste,
       som reaktionsskemaet - ionerI) */
    function flasker(bord) {
        if (!bord || !bord.liste) return [];
        /* bord.liste er tegneraekkefoelgen; opstillingen er bord.specs */
        var raekke = bord.specs ? bord.specs.map(function (sp) { return bord.g[sp.navn]; }).filter(Boolean) : bord.liste;
        return raekke.filter(function (g) {
            return g.kan && g.kan.flaske && g.indhold && (!bord.synlig || bord.synlig(g)) && B().volumen(g) > 1e-6;
        });
    }

    function ionerIFlaske(g) {
        return V().ionerI(B().samlet(g)).filter(function (n) { return !VANDETS[n]; });
    }

    /* Grundstofferne i en ion, uden H og O (de er i vandet ogsaa) */
    function kerne(ion) {
        var a = (St().STOFFER[ion] && St().STOFFER[ion].atomer) || {};
        return Object.keys(a).filter(function (x) { return x !== "H" && x !== "O"; });
    }

    function rummer(stof, ion) {
        var a = (stof && stof.atomer) || {}, k = kerne(ion);
        return k.length > 0 && k.every(function (x) { return a[x] > 0; });
    }

    /* ----- Hvad blandingen giver -------------------------------------------
       Svaret gemmes, til det, der er i flaskerne, aendrer sig */
    var husk = {};
    function aftryk(bord, navne) {
        return navne.map(function (n) {
            var g = bord.g[n];
            if (!g || !g.indhold) return n + "-";
            var o = B().samlet(g);
            return n + ":" + Object.keys(o.n).sort().map(function (x) { return x + Math.round(o.n[x] / Math.max(o.V, 1e-9) * 1000); }).join(",");
        }).join("|");
    }

    function bland(bord, navne) {
        var noegle = navne.join("+"), a = aftryk(bord, navne);
        if (husk[noegle] && husk[noegle].aftryk === a) return husk[noegle].bf;
        var o = V().blandPaaPapir(bord, navne, NK.Bord.DRAABE);
        var bf = o ? V().bundfaldI(o) : [];
        husk[noegle] = { aftryk: a, bf: bf };
        return bf;
    }

    /* "tung", "let" eller "findesIkke" for saltet af kat og an */
    function afgoer(bord, kat, an, fl) {
        var formel = F().af(kat, an);
        var medK = fl.filter(function (f) { return f.ioner.indexOf(kat) >= 0; });
        var medA = fl.filter(function (f) { return f.ioner.indexOf(an) >= 0; });
        var set = {}, par = [];
        medK.forEach(function (a) {
            medA.forEach(function (b) {
                var navne = a.g === b.g ? [a.g.navn] : [a.g.navn, b.g.navn];
                var n = navne.slice().sort().join("+");
                if (set[n]) return;
                set[n] = true;
                par.push(navne);
            });
        });
        if (!par.length) return null;
        var tung = false, andet = 0;
        par.forEach(function (navne) {
            var bf = bland(bord, navne);
            if (bf.some(function (x) { return x.stof.formel === formel; })) tung = true;
            else if (bf.some(function (x) { return rummer(x.stof, kat) || rummer(x.stof, an); })) andet++;
        });
        if (tung) return "tung";
        return andet === par.length ? "findesIkke" : "let";
    }

    /* Grupperne med deres salte: [{ nr, salte: [{ noegle, kat, an, formel,
       tung }] }]. Et salt, der ikke findes, er ikke med. */
    function salte(bord, grupper) {
        var fl = flasker(bord).map(function (g) { return { g: g, ioner: ionerIFlaske(g) }; });
        var kat = [], an = [];
        fl.forEach(function (f) {
            f.ioner.forEach(function (n) {
                var q = St().STOFFER[n].q;
                if (q > 0 && kat.indexOf(n) < 0) kat.push(n);
                if (q < 0 && an.indexOf(n) < 0) an.push(n);
            });
        });
        return (grupper || []).map(function (gr, nr) {
            var par = gr.kation ? an.map(function (a) { return [gr.kation, a]; })
                                : kat.map(function (k) { return [k, gr.anion]; });
            if (gr.kation && kat.indexOf(gr.kation) < 0) par = [];
            if (gr.anion && an.indexOf(gr.anion) < 0) par = [];
            var ud = [];
            par.forEach(function (p) {
                var k = afgoer(bord, p[0], p[1], fl);
                if (!k || k === "findesIkke") return;
                ud.push({ noegle: p[0] + "|" + p[1], kat: p[0], an: p[1], formel: F().af(p[0], p[1]), tung: k === "tung" });
            });
            return { nr: nr, salte: ud };
        });
    }

    /* Alle salte én gang, ogsaa naar et staar i to grupper */
    function alleSalte(liste) {
        var set = {}, ud = [];
        liste.forEach(function (g) {
            g.salte.forEach(function (s) {
                if (set[s.noegle]) return;
                set[s.noegle] = true;
                ud.push(s);
            });
        });
        return ud;
    }

    function svarAf(noegler) { return noegler.slice().sort().join(","); }

    /* Journalens facit: de tungtopløselige, regnet af verden nu */
    function facit(grupper, bord) {
        return svarAf(alleSalte(salte(bord, grupper)).filter(function (s) { return s.tung; }).map(function (s) { return s.noegle; }));
    }

    /* ----- Rammen ------------------------------------------------------ */
    var R = function (side) {
        this.side = side || null;
        this.kort = NK.el("salt-kort");
        this.journalId = this.kort.dataset.journal;
        this.valgt = {};
        this.besked = null;
        this.bygget = "";
        var mig = this;
        var tjek = NK.el("salt-tjek");
        if (tjek) tjek.addEventListener("click", function () { mig.tjek(); });
        this.vis();
    };

    var P = R.prototype;

    P.bord = function () { return this.side && this.side.bord ? this.side.bord() : null; };
    P.journal = function () { return NK.Journal ? NK.Journal.find(this.journalId) : null; };
    P.grupper = function () { var j = this.journal(); return (j && j.valg && j.valg.grupper) || []; };
    P.salte = function () { return salte(this.bord(), this.grupper()); };

    P.loest = function () {
        var j = this.journal();
        return !!(j && j.rigtig(this.journalId) === true);
    };

    P.skift = function (noegle) {
        if (this.loest()) return;
        this.valgt[noegle] = !this.valgt[noegle];
        this.besked = null;
        this.vis();
    };

    P.tjek = function () {
        var j = this.journal(), b = this.bord(), t = ord(this.side), mig = this;
        if (!j || !b || this.loest()) return this.loest();
        var svar = svarAf(Object.keys(this.valgt).filter(function (n) { return mig.valgt[n]; }));
        j.noter(this.journalId, svar, b);
        var rigtigt = j.rigtig(this.journalId) === true;
        this.besked = rigtigt ? { tekst: t.rigtigt || "", slags: "god" } : { tekst: t.forkert || "", slags: "skidt" };
        this.vis(true);
        if (this.side && this.side.forloeb) this.side.forloeb.opdater();
        if (this.side && this.side.opdaterForloeb) this.side.opdaterForloeb();
        return rigtigt;
    };

    P.byg = function (liste) {
        var boks = NK.el("salt-grupper"), t = ord(this.side), mig = this;
        if (!boks) return;
        boks.innerHTML = "";
        liste.forEach(function (g) {
            if (!g.salte.length) return;
            var etiket = document.createElement("div");
            etiket.className = "gruppe-etiket";
            etiket.textContent = (t.grupper && t.grupper[g.nr]) || "";
            boks.appendChild(etiket);
            var raekke = document.createElement("div");
            raekke.className = "saltvalg";
            g.salte.forEach(function (s) {
                var k = document.createElement("button");
                k.type = "button";
                k.className = "saltchip";
                k.dataset.salt = s.noegle;
                k.textContent = s.formel;
                k.addEventListener("click", function () { mig.skift(s.noegle); });
                raekke.appendChild(k);
            });
            boks.appendChild(raekke);
        });
    };

    P.vis = function (blink) {
        var t = ord(this.side), j = this.journal(), mig = this;
        var liste = this.salte();
        var aftryk = liste.map(function (g) { return g.salte.map(function (s) { return s.noegle; }).join(","); }).join(";");
        if (aftryk !== this.bygget) { this.byg(liste); this.bygget = aftryk; }
        var loest = this.loest();
        /* Et loest svar er det, der staar i journalen - ogsaa efter en
           genindlaesning */
        if (loest) {
            this.valgt = {};
            String(j.svar(this.journalId) || "").split(",").forEach(function (n) { if (n) mig.valgt[n] = true; });
            if (!this.besked) this.besked = { tekst: t.rigtigt || "", slags: "god" };
        }
        var tekst = NK.el("salt-tekst");
        var ingen = !alleSalte(liste).length;
        if (tekst) NK.saetTekst("salt-tekst", ingen ? (t.ingen || "") : (t.opgave || ""));
        var chips = NK.el("salt-grupper") ? NK.el("salt-grupper").querySelectorAll(".saltchip") : [];
        for (var i = 0; i < chips.length; i++) {
            var v = !!this.valgt[chips[i].dataset.salt];
            chips[i].classList.toggle("valgt", v);
            chips[i].classList.toggle("rigtig", loest && v);
            chips[i].setAttribute("aria-pressed", v ? "true" : "false");
            chips[i].disabled = loest;
        }
        var knap = NK.el("salt-tjek");
        if (knap) { knap.hidden = loest || ingen; if (t.tjek) knap.textContent = t.tjek; }
        var bk = NK.el("salt-besked");
        if (bk) {
            bk.hidden = !this.besked;
            if (this.besked) {
                bk.textContent = this.besked.tekst;
                bk.className = "besked " + this.besked.slags;
                /* Samme besked to gange i traek skal ogsaa kunne ses */
                if (blink) { void bk.offsetWidth; bk.classList.add("blink"); }
            }
        }
    };

    /* Start forfra: journalen er ryddet af forloebet */
    P.nulstil = function () {
        this.valgt = {};
        this.besked = null;
        this.bygget = "";
        husk = {};
        this.vis();
    };

    NK.Saltopgave = {
        Saltopgave: R,
        salte: salte,
        facit: facit,
        svarAf: svarAf,
        VANDETS: VANDETS,
        /* null, naar siden ikke har kortet */
        lav: function (side) {
            var k = NK.el("salt-kort");
            return k && k.dataset.journal ? new R(side) : null;
        }
    };
}());
