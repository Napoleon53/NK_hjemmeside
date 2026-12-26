/* =====================================================================
   reaktionsskema.js - opskriv faeldningsreaktionen for et bundfald (K10)

   Den gamle sc2.5's opgave: for en draabe med bundfald opskrives
   faeldningsreaktionen i to trin.
     ioner   Hvilke to ioner gaar sammen og danner bundfaldet? Ionerne i
             draaben staar som knapper, og eleven vaelger en positiv og
             en negativ.
     formel  Reaktionspilen kommer frem, og eleven opskriver den neutrale
             formel ved at klikke paa de smaa tal efter hver ion (1, 2, 3).
   Naar formlen er rigtig, vises hele reaktionsskemaet (NK.Formel.skema).

   **Alt spoerges af draaben, som den ER.** Ionerne er de frie ioner og
   ionerne i bundfaldet (NK.Vilkaar.ionerI), og det rigtige svar er det
   bundfald, der er i draaben, naar eleven svarer - dets iongitter
   (Stof.gitter) giver ionerne og tallene. Ingen facitliste: hvilke felter
   der giver bundfald, afgoer opløselighedsprodukterne i stoftabellen.

   Svaret noteres i journalen (data-journal) under beholderens navn, og
   journalens facit regnes af verden i svaroejeblikket:

       NK.Journal.lav({ id: "reaktioner", facit: NK.Reaktionsskema.facit });

   Er en post rigtig, er reaktionen opskrevet - det gemmes med forloebet
   (M6), og et trin kan spoerge om det ({ journal, post, rigtig: true }).
   Et forkert svar i formeltrinnet noteres ogsaa (forkert); et forkert
   ionvalg giver kun et hint.

   ----- Hintene ---------------------------------------------------------
   Der er ingen forklaring foer opgaven. Et forkert svar giver et hint,
   der passer til fejlen:
     forkert ion   et andet felt i samme plastlomme, hvor den forkerte ion
                   og den rigtige partner begge er, og der intet bundfald
                   er - regnet af verden (NK.Lommeskema.forudsig). Er det
                   felt ikke dryppet, opfordres eleven til det. Findes
                   intet, peges der paa luppen.
     ladning       formlens samlede ladning regnes ud (2 · (+1) + 1 · (−3))
     mindste tal   ladningerne gaar op, men tallene er ikke de mindste
   Efter to forkerte svar i samme trin kommer »Vis svaret«. Et vist svar
   noteres ikke, og feltet kan proeves igen, naar det vaelges igen.

   ----- Siden -----------------------------------------------------------
   En ramme som regning.js: den binder kun det, der findes i markup'en, og
   naevner ikke ét af forsoegets ord. Ordene staar i forsoegets tekst.js
   under "reaktionsskema" (sporgsmaalene, hintene som skabeloner med
   {ion}, {partner}, {felt}, {formel}, {regning}, {sum}). Markup'en:

     <div class="kort" id="reaktion-kort" data-journal="reaktioner">
       <h2>… <span class="taeller" id="rs-taeller"></span></h2>
       <p class="besked" id="rs-tekst"></p>
       <div id="rs-bygger" hidden>
         <div class="ionvalg" id="rs-ioner"></div>
         <div class="skemalinje" id="rs-linje">
           <span class="plads tom" id="rs-kat">?</span> … <span id="rs-an">
           <span class="produktdel" id="rs-produkt" hidden> → formlen:
             rs-p1 ( rs-f-kat rs-p2 ) rs-i1 rs-p3 ( rs-f-an rs-p4 ) rs-i2
         </div>
         <div class="skemalinje loest" id="rs-facit" hidden></div>
         <button id="rs-tjek"> <button id="rs-svar" hidden>
       </div>
       <p class="besked" id="rs-besked" hidden></p>
       <button id="rs-naeste" hidden>
     </div>

   Side.js bygger rammen, naar siden har kortet, efter at gemningen er
   hentet, og viser den, naar panelet opdateres.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = function () { return NK.Stof; };
    var V = function () { return NK.Vilkaar; };
    var B = function () { return NK.Beholder; };
    var F = function () { return NK.Formel; };
    var LS = function () { return NK.Lommeskema || null; };

    var MAKS_TAL = 3;

    function udfyld(tekst, v) {
        return String(tekst || "").replace(/\{(\w+)\}/g, function (hele, n) { return v[n] !== undefined ? v[n] : hele; });
    }

    function rgb(f) {
        return "rgb(" + Math.round(f.r) + "," + Math.round(f.g) + "," + Math.round(f.b) + ")";
    }

    function stor(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

    /* ----- Draaben, som den er ------------------------------------------ */

    /* Bundfaldet i beholderen som to ioner og deres tal, eller null: det
       stoerste bundfald, der kan ses og er et iongitter af to slags ioner */
    function rigtig(gg) {
        if (!gg || !gg.indhold) return null;
        var bf = V().bundfaldI(B().samlet(gg));
        for (var i = 0; i < bf.length; i++) {
            var d = bf[i].dele;
            if (!d || d.length !== 2) continue;
            var k = St().STOFFER[d[0].navn].q > 0 ? d[0] : d[1], a = k === d[0] ? d[1] : d[0];
            if (!(St().STOFFER[k.navn].q > 0) || !(St().STOFFER[a.navn].q < 0)) continue;
            return { kat: k.navn, an: a.navn, iKat: k.antal, iAn: a.antal, stof: bf[i].stof, navn: bf[i].navn };
        }
        return null;
    }

    function noegle(kat, iKat, an, iAn) { return kat + ":" + iKat + "|" + an + ":" + iAn; }

    /* Journalens facit: bundfaldet i beholderen med det navn, nu */
    function facit(id, bord) {
        var r = rigtig(bord && bord.g ? bord.g[id] : null);
        return r ? noegle(r.kat, r.iKat, r.an, r.iAn) : null;
    }

    /* ----- Rammen ------------------------------------------------------ */
    var R = function (side) {
        this.side = side || null;
        this.kort = NK.el("reaktion-kort");
        this.journalId = this.kort.dataset.journal;
        this.felt = undefined;
        this.nulstilBygger();
        var mig = this;
        function paa(id, fn) { var el = NK.el(id); if (el) el.addEventListener("click", fn); }
        paa("rs-i1", function () { mig.skiftTal("iKat"); });
        paa("rs-i2", function () { mig.skiftTal("iAn"); });
        paa("rs-tjek", function () { mig.tjek(); });
        paa("rs-svar", function () { mig.visSvar(); });
        paa("rs-naeste", function () { mig.naeste(); });
        this.vis();
    };

    var P = R.prototype;

    P.ord = function () {
        var t = this.side && this.side.valg && this.side.valg.tekster;
        return (t && t.reaktionsskema) || {};
    };

    P.bord = function () { return this.side && this.side.bord ? this.side.bord() : null; };
    P.journal = function () { return NK.Journal ? NK.Journal.find(this.journalId) : null; };

    P.nulstilBygger = function () {
        this.trin = "ioner";
        this.kat = null;
        this.an = null;
        this.iKat = 1;
        this.iAn = 1;
        this.fejl = 0;
        this.laast = false;
        this.vist = false;
        this.besked = null;
    };

    /* Den valgte beholder, eller null */
    P.valgt = function () {
        var b = this.bord();
        var c = b && b.valgt ? b.g[b.valgt] : null;
        return c && c.indhold ? c : null;
    };

    P.loest = function (gg) {
        var j = this.journal();
        return !!(gg && j && j.rigtig(gg.navn) === true);
    };

    /* Lommen og felterne i den, hvis beholderen er et felt */
    P.felterMed = function (gg) {
        var b = this.bord(), ls = LS();
        if (!gg || !gg.iLomme || !ls) return [];
        return ls.felter(b, gg.iLomme);
    };

    P.lomme = function () {
        var b = this.bord(), ud = null;
        if (!b) return null;
        (b.liste || []).forEach(function (x) { if (!ud && x.kan && x.kan.lomme) ud = x; });
        return ud;
    };

    /* Status for beholderen: "ingen", "delvis", "forurenet", "intet",
       "bundfald" - fra lommeskemaet, naar den er et felt */
    P.status = function (gg) {
        if (!gg || B().volumen(gg) < 1e-6) return { status: "ingen", mangler: [] };
        var ls = LS();
        if (gg.iLomme && ls) {
            var s = ls.status(this.bord(), gg);
            return s.status === "tom" ? { status: "ingen", mangler: [] } : s;
        }
        return { status: rigtig(gg) ? "bundfald" : "intet", mangler: [] };
    };

    /* Antallet af felter, der giver bundfald - regnet af verden, af det,
       der er i draabeflaskerne (lommeskema.js). null uden en lomme. */
    P.antal = function () {
        var b = this.bord(), ls = LS(), l = this.lomme();
        if (!ls || !l) return null;
        var n = 0;
        ls.felter(b, l).forEach(function (f) {
            var o = ls.forudsig(b, f);
            if (o && V().bundfaldI(o).length) n++;
        });
        return n;
    };

    /* ----- Indgreb ------------------------------------------------------ */
    P.vaelgIon = function (id) {
        if (this.laast || this.trin !== "ioner") return;
        if (St().STOFFER[id].q > 0) this.kat = this.kat === id ? null : id;
        else this.an = this.an === id ? null : id;
        this.besked = null;
        this.vis(true);
    };

    P.skiftTal = function (hvilket) {
        if (this.laast || this.trin !== "formel") return;
        this[hvilket] = this[hvilket] % MAKS_TAL + 1;
        this.besked = null;
        this.vis(true);
    };

    /* true, naar svaret i det aktuelle trin er rigtigt */
    P.tjek = function () {
        var gg = this.valgt(), t = this.ord();
        if (this.laast || !gg || this.status(gg).status !== "bundfald") return false;
        var r = rigtig(gg);
        if (!r) return false;
        if (this.trin === "ioner") {
            if (!this.kat || !this.an) {
                this.besked = { tekst: t["vaelg-to"] || "", slags: "skidt" };
                this.vis(true);
                return false;
            }
            if (this.kat === r.kat && this.an === r.an) {
                this.trin = "formel";
                this.fejl = 0;
                this.besked = null;
                this.vis(true);
                return true;
            }
            this.fejl++;
            this.besked = { tekst: this.ionHint(gg, r), slags: "skidt" };
            this.vis(true);
            return false;
        }
        var j = this.journal();
        if (j) j.noter(gg.navn, noegle(this.kat, this.iKat, this.an, this.iAn), this.bord());
        var ok = j ? j.rigtig(gg.navn) === true : (this.iKat === r.iKat && this.iAn === r.iAn);
        if (ok) {
            this.laast = true;
            this.besked = { tekst: (t.rigtigt ? t.rigtigt + " " : "") + this.efterskrift(gg, r), slags: "god" };
            this.efterSvar();
            return true;
        }
        this.fejl++;
        this.besked = { tekst: this.formelHint(), slags: "skidt" };
        this.efterSvar();
        return false;
    };

    /* Forloebet og panelet proeves igen efter et svar (som regning.js) */
    P.efterSvar = function () {
        var s = this.side;
        if (s && s.forloeb) s.forloeb.opdater();
        if (s && s.opdaterForloeb) s.opdaterForloeb();
        if (s && s.opdaterPanel) s.opdaterPanel();
        this.vis(true);
    };

    P.visSvar = function () {
        var gg = this.valgt();
        if (this.laast || !gg) return;
        var r = rigtig(gg);
        if (!r) return;
        this.kat = r.kat; this.an = r.an; this.iKat = r.iKat; this.iAn = r.iAn;
        this.trin = "formel";
        this.laast = true;
        this.vist = true;
        this.besked = { tekst: this.efterskrift(gg, r), slags: "" };
        this.vis(true);
    };

    /* Det naeste felt med bundfald, der ikke er opskrevet */
    P.naesteFelt = function () {
        var gg = this.valgt(), b = this.bord(), mig = this, ls = LS(), l = this.lomme();
        if (!ls || !l) return null;
        var fl = ls.felter(b, l);
        var i0 = gg ? fl.indexOf(gg) : -1;
        for (var i = 1; i <= fl.length; i++) {
            var f = fl[(i0 + i + fl.length) % fl.length];
            if (f === gg) continue;
            if (mig.status(f).status === "bundfald" && !mig.loest(f)) return f;
        }
        return null;
    };

    P.naeste = function () {
        var f = this.naesteFelt(), b = this.bord();
        if (!f || !b) return false;
        b.vaelg(f.navn);
        if (b.lupTil) b.lupTil(f);
        if (this.side && this.side.opdaterPanel) this.side.opdaterPanel();
        return true;
    };

    /* ----- Tekster ------------------------------------------------------ */
    P.liste = function (navne) {
        var sidst = this.ord().og || ", ";
        if (navne.length < 2) return navne.join("");
        return navne.slice(0, -1).join(", ") + sidst + navne[navne.length - 1];
    };

    P.efterskrift = function (gg, r) {
        var t = this.ord(), ioner = V().ionerI(B().samlet(gg));
        var st = r.stof || St().STOFFER[r.navn];
        var tekst = udfyld(t.efterskrift || "{formel}.", { navn: st.dansk || st.navn, formel: F().medTal(r.kat, r.iKat, r.an, r.iAn) });
        var tilsk = ioner.filter(function (x) { return x !== r.kat && x !== r.an; }).map(F().ionTekst);
        if (tilsk.length) tekst += " " + udfyld(tilsk.length > 1 ? t.tilskuere : t.tilskuer, { ioner: this.liste(tilsk) });
        return tekst;
    };

    /* Et andet felt, hvor den forkerte ion og den rigtige partner begge
       er, og der intet bundfald er. Findes intet, peges der paa luppen. */
    P.ionHint = function (gg, r) {
        var t = this.ord(), b = this.bord(), ls = LS(), mig = this;
        var ion = this.kat !== r.kat ? this.kat : this.an;
        var partner = St().STOFFER[ion].q > 0 ? r.an : r.kat;
        var felt = null;
        this.felterMed(gg).forEach(function (f) {
            if (felt || f === gg) return;
            var o = ls.forudsig(b, f);
            if (!o) return;
            var ioner = V().ionerI(o);
            if (ioner.indexOf(ion) >= 0 && ioner.indexOf(partner) >= 0 && !V().bundfaldI(o).length) felt = f;
        });
        var v = { ion: F().ionTekst(ion), partner: F().ionTekst(partner) };
        if (felt) {
            v.felt = felt.titel;
            var tekst = udfyld(t["hint-felt"], v);
            if (mig.status(felt).status !== "intet" && t["hint-dryp"]) tekst += " " + t["hint-dryp"];
            return tekst;
        }
        return udfyld(t["hint-lup"], v);
    };

    P.formelHint = function () {
        var t = this.ord(), qk = St().STOFFER[this.kat].q, qa = St().STOFFER[this.an].q;
        var sum = this.iKat * qk + this.iAn * qa;
        if (sum !== 0) {
            return udfyld(t["hint-ladning"], {
                formel: F().medTal(this.kat, this.iKat, this.an, this.iAn),
                regning: this.iKat + " · (" + NK.fortegn(qk) + ") + " + this.iAn + " · (" + NK.fortegn(qa) + ")",
                sum: NK.fortegn(sum)
            });
        }
        return t["hint-mindste"] || "";
    };

    /* Navnene paa det, der mangler, eller det, der ikke hoerer til:
       etiketterne paa draabeflaskerne */
    P.flaskeTekst = function (navne) {
        var b = this.bord();
        return this.liste(navne.map(function (n) {
            var g = b.g[n], e = g && g.etiket;
            return Array.isArray(e) ? e[0] : (e || (g ? g.titel : n));
        }));
    };

    /* Det, der ikke hoerer til i et forurenet felt: de flasker fra
       skemaet, draaben kan skrives som en blanding af (vilkaar.js) */
    P.fremmede = function (gg) {
        var ls = LS(), b = this.bord(), sk = gg.iLomme && gg.iLomme.spec && gg.iLomme.spec.skema;
        if (!ls || !sk) return [];
        /* Et skema uden navne (det frie forsoeg) har ingen flasker, der hoerer til */
        var alle = [].concat(Array.isArray(sk.soejler) ? sk.soejler : [], Array.isArray(sk.raekker) ? sk.raekker : []);
        var egne = ls.kilder(gg) || [];
        var bt = V().blandingsTal(gg, alle, b);
        if (!bt || bt.rest > 0.01) return [];
        return alle.filter(function (n, i) { return egne.indexOf(n) < 0 && bt.mL[i] > 0.01; });
    };

    /* ----- Visning ------------------------------------------------------ */
    P.vis = function (tvungen) {
        var gg = this.valgt(), t = this.ord(), j = this.journal();
        var navn = gg ? gg.navn : null;
        if (navn !== this.felt) {
            this.felt = navn;
            this.nulstilBygger();
            tvungen = true;
        }
        var antal = this.antal(), loeste = j ? j.antalRigtige() : 0;
        if (NK.el("rs-taeller")) NK.saetTekst("rs-taeller", antal === null ? String(loeste) : udfyld(t.taeller || "{loest}/{antal}", { loest: loeste, antal: antal }));

        var st = this.status(gg), status = st.status;
        var loest = status === "bundfald" && this.loest(gg);
        /* Et felt, der er opskrevet, vises med svaret og kan ikke aendres */
        if (loest && !this.laast) {
            var rr = rigtig(gg);
            this.kat = rr.kat; this.an = rr.an; this.iKat = rr.iKat; this.iAn = rr.iAn;
            this.trin = "formel";
            this.laast = true;
            this.besked = { tekst: this.efterskrift(gg, rr), slags: "god" };
            tvungen = true;
        }

        var tekst;
        if (status === "ingen") {
            tekst = antal !== null && loeste >= antal && antal > 0 ? udfyld(t.alle, { antal: antal }) : t.ingen;
        } else if (status === "delvis") {
            tekst = udfyld(t.mangler, { felt: gg.titel, flasker: this.flaskeTekst(st.mangler || []) });
        } else if (status === "forurenet") {
            var fr = this.fremmede(gg);
            tekst = fr.length ? udfyld(t.forurenet, { felt: gg.titel, flasker: this.flaskeTekst(fr) }) : udfyld(t["forurenet-andet"] || t.forurenet, { felt: gg.titel, flasker: "" });
        } else if (status === "intet") {
            tekst = udfyld(t.intet, { felt: gg.titel });
        } else if (loest) {
            tekst = udfyld(t.loest, { felt: gg.titel });
        } else if (this.vist) {
            tekst = t.vist;
        } else {
            tekst = this.trin === "ioner" ? t["sporg-ioner"] : t["sporg-formel"];
        }
        if (NK.el("rs-tekst")) NK.saetTekst("rs-tekst", stor(tekst || ""));

        var visBygger = status === "bundfald";
        var bygger = NK.el("rs-bygger");
        if (bygger) bygger.hidden = !visBygger;
        if (visBygger && (tvungen || this.byggetTil !== navn)) this.tegnBygger(gg);

        var bk = NK.el("rs-besked");
        if (bk) {
            bk.hidden = !this.besked || !visBygger;
            if (this.besked) {
                bk.textContent = this.besked.tekst;
                bk.className = "besked" + (this.besked.slags ? " " + this.besked.slags : "");
            }
        }
        if (NK.el("rs-tjek")) NK.el("rs-tjek").hidden = this.laast;
        if (NK.el("rs-svar")) NK.el("rs-svar").hidden = this.laast || this.fejl < 2;

        var knap = NK.el("rs-naeste");
        if (knap) {
            var naeste = this.naesteFelt();
            knap.hidden = !(naeste && (status !== "bundfald" || this.laast));
            knap.classList.toggle("banker", this.laast && !this.vist);
        }
    };

    function saetPlads(id, tekst, fyldt, ok) {
        var el = NK.el(id);
        if (!el) return;
        el.textContent = tekst;
        el.classList.toggle("tom", !fyldt);
        el.classList.toggle("ok", !!ok);
    }

    function saetTal(id, tal) {
        var el = NK.el(id);
        if (!el) return;
        el.textContent = String(tal);
        el.classList.toggle("en", tal === 1);
    }

    function skjul(id, h) { var el = NK.el(id); if (el) el.hidden = h; }

    P.tegnBygger = function (gg) {
        var mig = this, r = rigtig(gg);
        this.byggetTil = gg.navn;
        var ionTrin = this.trin === "ioner" && !this.laast;
        var formelTrin = this.trin === "formel" && !this.laast;
        var boks = NK.el("rs-ioner");
        if (boks) {
            boks.innerHTML = "";
            V().ionerI(B().samlet(gg)).forEach(function (id) {
                var knap = document.createElement("button");
                knap.type = "button";
                knap.className = "ionchip" + (mig.kat === id || mig.an === id ? " valgt" : "");
                knap.disabled = !ionTrin;
                knap.dataset.ion = id;
                var prik = document.createElement("i");
                prik.style.backgroundColor = rgb(St().kuglefarve(id));
                knap.appendChild(prik);
                knap.appendChild(document.createTextNode(F().ionTekst(id)));
                knap.addEventListener("click", function () { mig.vaelgIon(id); });
                boks.appendChild(knap);
            });
        }
        saetPlads("rs-kat", this.kat ? F().ionTekst(this.kat) : "?", !!this.kat, formelTrin);
        saetPlads("rs-an", this.an ? F().ionTekst(this.an) : "?", !!this.an, formelTrin);

        /* Reaktionspilen og formlen kommer frem, naar ionerne er rigtige */
        skjul("rs-linje", this.laast);
        skjul("rs-produkt", !formelTrin);
        if (formelTrin) {
            if (NK.el("rs-f-kat")) NK.el("rs-f-kat").textContent = St().STOFFER[this.kat].formel;
            if (NK.el("rs-f-an")) NK.el("rs-f-an").textContent = St().STOFFER[this.an].formel;
            saetTal("rs-i1", this.iKat);
            saetTal("rs-i2", this.iAn);
            var pk = F().sammensat(this.kat) && this.iKat > 1, pa = F().sammensat(this.an) && this.iAn > 1;
            skjul("rs-p1", !pk); skjul("rs-p2", !pk);
            skjul("rs-p3", !pa); skjul("rs-p4", !pa);
        }
        /* Hele reaktionsskemaet, naar det er opskrevet eller vist */
        var fa = NK.el("rs-facit");
        if (fa) {
            fa.hidden = !this.laast || !r;
            fa.textContent = this.laast && r ? F().skema(r.kat, r.an) : "";
        }
    };

    /* Start forfra: journalen er ryddet af forloebet */
    P.nulstil = function () {
        this.felt = undefined;
        this.byggetTil = null;
        this.nulstilBygger();
        this.vis(true);
    };

    NK.Reaktionsskema = {
        Reaktionsskema: R,
        rigtig: rigtig,
        facit: facit,
        noegle: noegle,
        MAKS_TAL: MAKS_TAL,
        /* null, naar siden ikke har kortet */
        lav: function (side) {
            var k = NK.el("reaktion-kort");
            return k && k.dataset.journal ? new R(side) : null;
        }
    };
}());
