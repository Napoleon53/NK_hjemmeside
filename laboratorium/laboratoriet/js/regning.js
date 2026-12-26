/* =====================================================================
   regning.js - maaleskemaet, regnefeltet og beregningsguiden (M12)

   Journalen (journal.js) kan regne facit af elevens egne tal og
   navngive en fejl. Her staar, hvordan det ses paa siden. Som quizzen og
   tegneserien er det en ramme: den binder kun det, der findes i sidens
   markup, og den naevner ikke ét af forsoegets ord - titler, formler,
   regnestykker og hint staar i journalens poster, som forsoeget skriver
   (med teksterne fra sit tekst.js). Side.js bygger den, naar siden har
   noget af det nedenfor, og efter at gemningen er hentet (M6), saa det,
   eleven skrev sidst, staar der igen.

   ----- Maaleskemaet ---------------------------------------------------
   En tabel, hvor de raekker, der har data-post, faar elevens tal:

     <table class="maaleskema" data-journal="jern">
         <tr data-post="mStaal"><th>m(ståluld)</th><td></td></tr>
         <tr><th>c(KMnO₄)</th><td>0,0200 M</td></tr>      (faar lov at vaere)
     </table>

   Tallet skrives med postens dec decimaler (2) og enhed. En raekke, der
   lige er noteret, blinker (ny); en forkert aflaesning faar klassen
   forkert.

   ----- Regnefeltet ----------------------------------------------------
     <form class="regnefelt" data-journal="jern" data-post="procent">
         <label>Jernindhold <input type="text" inputmode="decimal"
                autocomplete="off" spellcheck="false"> %</label>
         <button class="knap blaa" type="submit">Tjek</button>
         <p class="hint" hidden></p>
     </form>

   Tjek noterer svaret i journalen, og hintet er fejltypens eget (eller
   postens, naar ingen fejltype passer). Et rigtigt svar faar klassen
   rigtig. Bagefter proeves forloebet, saa et trin, der venter paa svaret,
   bliver gjort med det samme.

   ----- Beregningsguiden -----------------------------------------------
     <button class="knap" id="guideknap" type="button">…</button>
     <div class="overlay" id="guide" data-journal="guide" data-til="jern.procent">
         <div class="overlay-boks guide-boks">
             <h2>…</h2>
             <ol class="guide" id="guide-trin"></ol>
             <div class="knapper">
                 <button class="knap" id="guide-luk" type="button">Luk</button>
                 <button class="knap blaa" id="guide-brug" type="button" hidden>…</button>
             </div>
         </div>
     </div>

   Guidens journal har iRaekkefoelge: true, og hvert af dens kraevede
   trin bliver én linje med postens titel, formel og regning - en
   skabelon, der skrives med elevens egne tal fra trinnene foer
   (NK.Journal.udfyld: »0,0200 M · {g1:2|V} mL =«). Kun det trin, der er
   naeste, kan skrives i. Naar alle er rigtige, skriver »brug« det sidste
   trins tal i regnefeltet data-til og tjekker det. Er en af de
   aflaesninger, guiden er regnet af, rettet siden sidst, begynder guiden
   forfra, naar den aabnes (J.gyldig).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var J = function () { return NK.Journal; };

    function alle(sel, rod) { return Array.prototype.slice.call((rod || document).querySelectorAll(sel)); }

    /* Hvad der skal staa i feltet for en post: det, eleven skrev, eller
       tallet med komma */
    function feltTekst(post) {
        if (!post) return "";
        if (post.tekst !== undefined) return post.tekst;
        var x = post.svar;
        if (typeof x !== "number") return String(x);
        if (x && Math.abs(x) < 0.01) return J().videnskabelig(x, 3);
        return J().komma(x, 4).replace(/0+$/, "").replace(/,$/, "");
    }

    function noegle(post) { return post ? post.tid + "|" + post.svar : ""; }

    var R = function (side) {
        this.side = side || null;
        this.skemaer = alle("table.maaleskema[data-journal]");
        this.felter = alle("form.regnefelt[data-journal][data-post]");
        this.guide = NK.el("guide");
        if (this.guide && !this.guide.dataset.journal) this.guide = null;
        this.bindFelter();
        if (this.guide) this.bygGuide();
        this.vis();
    };

    var P = R.prototype;

    P.bord = function () { return this.side && this.side.bord ? this.side.bord() : null; };

    /* Forloebet og panelet proeves igen efter et svar */
    P.efterSvar = function () {
        var s = this.side;
        if (!s) { this.vis(); return; }
        if (s.forloeb) s.forloeb.opdater();
        if (s.opdaterForloeb) s.opdaterForloeb();
        if (s.opdaterPanel) s.opdaterPanel(); else this.vis();
    };

    /* ----- Maaleskemaet --------------------------------------------------- */
    P.visSkemaer = function () {
        this.skemaer.forEach(function (tab) {
            var j = J().find(tab.dataset.journal);
            if (!j) return;
            alle("tr[data-post]", tab).forEach(function (tr) {
                var id = tr.dataset.post, p = j.post(id), d = j.def(id) || {};
                var td = tr.querySelector("td");
                if (!td) return;
                var t = p && typeof p.svar === "number" ? J().komma(p.svar, d.dec === undefined ? 2 : d.dec) + (d.enhed ? " " + d.enhed : "") : "";
                if (td.textContent !== t) {
                    td.textContent = t;
                    tr.classList.remove("ny");
                    if (t) { void tr.offsetWidth; tr.classList.add("ny"); }
                }
                tr.classList.toggle("forkert", j.rigtig(id) === false);
            });
        });
    };

    /* ----- Regnefeltet og guidens trin: ét felt, én post ------------------- */
    function visFelt(el, j, id, hintEl) {
        var p = j.post(id), inp = el.querySelector("input");
        var r = j.rigtig(id), k = noegle(p);
        if (el.dataset.noegle === k) return;
        el.dataset.noegle = k;
        if (inp && document.activeElement !== inp) inp.value = feltTekst(p);
        if (inp) {
            inp.classList.toggle("forkert", r === false);
            inp.classList.toggle("rigtig", r === true);
        }
        if (hintEl) {
            var h = r === false ? j.hint(id) : null;
            hintEl.textContent = h || "";
            hintEl.hidden = !h;
        }
    }

    /* Svaret i et felt: noteres, og hintet vises. Et svar, der ikke kan
       laeses som et tal, noteres ikke - saa staar hintet der alene. */
    P.svar = function (el, j, id, hintEl) {
        var inp = el.querySelector("input");
        if (!inp || !j) return null;
        var r = j.noter(id, inp.value, this.bord());
        if (!r) return null;
        if (r.fejl === "tom") {
            inp.classList.add("forkert");
            inp.classList.remove("rigtig");
            if (hintEl) { hintEl.textContent = r.hint || "Skriv et tal."; hintEl.hidden = false; }
        } else {
            el.dataset.noegle = "";
            visFelt(el, j, id, hintEl);
        }
        if (j.rigtig(id) !== true) { inp.focus(); if (inp.select) inp.select(); }
        return r;
    };

    P.bindFelter = function () {
        var mig = this;
        this.felter.forEach(function (f) {
            f.addEventListener("submit", function (e) {
                e.preventDefault();
                mig.tjek(f);
            });
        });
    };

    P.tjek = function (f) {
        var j = J().find(f.dataset.journal);
        var r = this.svar(f, j, f.dataset.post, f.querySelector(".hint"));
        this.efterSvar();
        return r;
    };

    P.visFelter = function () {
        this.felter.forEach(function (f) {
            var j = J().find(f.dataset.journal);
            if (j) visFelt(f, j, f.dataset.post, f.querySelector(".hint"));
        });
    };

    /* ----- Beregningsguiden ----------------------------------------------- */
    P.gj = function () { return this.guide ? J().find(this.guide.dataset.journal) : null; };

    P.bygGuide = function () {
        var mig = this, j = this.gj(), ol = NK.el("guide-trin");
        if (!j || !ol) { this.guide = null; return; }
        ol.textContent = "";
        this.trin = [];
        j.kraevede.forEach(function (id, i) {
            var d = j.def(id) || {};
            var li = document.createElement("li");
            li.dataset.post = id;
            li.innerHTML = '<span class="nr"></span><div><p class="guide-titel"></p><p class="guide-formel"></p>' +
                '<form class="guide-regning"><span class="guide-tal"></span>' +
                '<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false">' +
                '<span class="enhed"></span><button class="knap blaa" type="submit">Tjek</button></form>' +
                '<p class="hint" hidden></p></div>';
            li.querySelector(".nr").textContent = String(i + 1);
            li.querySelector(".guide-titel").textContent = d.titel || "";
            li.querySelector(".guide-titel").hidden = !d.titel;
            li.querySelector(".guide-formel").textContent = d.formel || "";
            li.querySelector(".guide-formel").hidden = !d.formel;
            li.querySelector(".enhed").textContent = d.enhed || "";
            if (d.etiket || d.titel) li.querySelector("input").setAttribute("aria-label", d.etiket || d.titel);
            var form = li.querySelector("form");
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                mig.guideTjek(id);
            });
            ol.appendChild(li);
            mig.trin.push({ id: id, li: li, form: form, hint: li.querySelector(".hint") });
        });
        var knap = NK.el("guideknap");
        if (knap) knap.addEventListener("click", function () { mig.aabnGuide(); });
        if (NK.el("guide-luk")) NK.el("guide-luk").addEventListener("click", function () { mig.lukGuide(); });
        if (NK.el("guide-brug")) NK.el("guide-brug").addEventListener("click", function () { mig.guideBrug(); });
        this.guide.addEventListener("click", function (e) { if (e.target === this) mig.lukGuide(); });
        /* Esc i et felt: tastaturet i side.js ser ikke tekstfelter */
        this.guide.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { mig.lukGuide(); e.stopPropagation(); }
        });
    };

    P.visGuide = function () {
        var j = this.gj();
        if (!j || !this.trin) return;
        var naeste = j.naeste();
        this.trin.forEach(function (t) {
            var r = j.rigtig(t.id) === true, aaben = j.aaben(t.id) && !r;
            t.li.classList.toggle("gjort", r);
            t.li.classList.toggle("aktiv", aaben);
            t.li.classList.toggle("laast", !r && !aaben);
            var d = j.def(t.id) || {};
            var tal = t.li.querySelector(".guide-tal");
            var tekst = d.regning ? J().udfyld(d.regning, j) : "";
            if (tal.textContent !== tekst) tal.textContent = tekst;
            var inp = t.form.querySelector("input"), kn = t.form.querySelector("button");
            inp.disabled = !aaben;
            kn.disabled = !aaben;
            visFelt(t.form, j, t.id, t.hint);
        });
        var brug = NK.el("guide-brug");
        if (brug) brug.hidden = naeste !== null || !this.guide.dataset.til;
    };

    P.guideAaben = function () { return !!(this.guide && this.guide.classList.contains("vis")); };

    P.aabnGuide = function () {
        var j = this.gj(), mig = this;
        if (!j) return;
        /* Er en aflaesning rettet, siden guiden blev regnet, passer
           trinnene ikke laengere - saa begynder den forfra */
        if (j.kraevede.some(function (id) { return !j.gyldig(id); })) {
            j.nulstil();
            this.trin.forEach(function (t) { t.form.dataset.noegle = "-"; });
        }
        if (this.side && this.side.lukOverlay) this.side.lukOverlay();
        if (NK.Rundvisning && NK.Rundvisning.luk) NK.Rundvisning.luk();
        this.guide.classList.add("vis");
        this.visGuide();
        var t = this.trin.filter(function (x) { return x.id === j.naeste(); })[0];
        if (t) t.form.querySelector("input").focus({ preventScroll: true });
        else if (NK.el("guide-brug") && !NK.el("guide-brug").hidden) NK.el("guide-brug").focus();
        return mig;
    };

    P.lukGuide = function () { if (this.guide) this.guide.classList.remove("vis"); };

    P.guideTjek = function (id) {
        var j = this.gj(), t = (this.trin || []).filter(function (x) { return x.id === id; })[0];
        if (!j || !t || !j.aaben(id)) return null;
        var r = this.svar(t.form, j, id, t.hint);
        this.visGuide();
        if (r && j.rigtig(id) === true) {
            var n = j.naeste(), nt = this.trin.filter(function (x) { return x.id === n; })[0];
            if (nt) nt.form.querySelector("input").focus({ preventScroll: true });
            else if (NK.el("guide-brug") && !NK.el("guide-brug").hidden) NK.el("guide-brug").focus();
        }
        this.efterSvar();
        return r;
    };

    /* Det sidste trins tal skrives i regnefeltet og tjekkes dér */
    P.guideBrug = function () {
        var j = this.gj(), til = this.guide && this.guide.dataset.til;
        if (!j || j.naeste() !== null || !til) return null;
        var i = til.indexOf("."), jid = til.slice(0, i), pid = til.slice(i + 1);
        var f = this.felter.filter(function (x) { return x.dataset.journal === jid && x.dataset.post === pid; })[0];
        var sidst = j.post(j.kraevede[j.kraevede.length - 1]);
        if (!f || !sidst) return null;
        f.querySelector("input").value = feltTekst(sidst);
        this.lukGuide();
        return this.tjek(f);
    };

    /* ----- Hele siden --------------------------------------------------- */
    P.vis = function () {
        this.visSkemaer();
        this.visFelter();
        this.visGuide();
    };

    /* Start forfra: journalerne er ryddet af forloebet; felterne toemmes */
    P.nulstil = function () {
        this.felter.concat((this.trin || []).map(function (t) { return t.form; })).forEach(function (f) {
            var inp = f.querySelector("input");
            if (inp) { inp.value = ""; inp.classList.remove("forkert", "rigtig"); }
            f.dataset.noegle = "-";
        });
        this.lukGuide();
        this.vis();
    };

    NK.Regning = {
        Regning: R,
        /* null, naar siden hverken har et skema, et regnefelt eller en guide */
        lav: function (side) {
            var har = document.querySelector("table.maaleskema[data-journal], form.regnefelt[data-journal], #guide[data-journal]");
            return har ? new R(side) : null;
        }
    };
}());
