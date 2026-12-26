/* =====================================================================
   regnestykke.js - beregningerne i journalen (oevelse 2-4)

   Ét skridt ad gangen: Formlen bygges af brikker, saa skriver eleven
   hvert tal med enhed ind i broeken, og til sidst regner knappen Beregn
   facit af det, der staar dér. Der er ingen svarmuligheder at vaelge
   imellem. Tallene bedoemmes mod elevens egne i resultatskemaet.

   Opgaverne er forsoegets egne (js/beregning.js), og de saettes ind med
   NK.REGN.opsaet({ S, OPG, efter }). S er stoerrelserne: symbol, vaerdi i
   grundenheden, enheder og hvor noeje. OPG er opgaverne i raekkefoelge:

     formel   over/under er brikkerne; uden under er formlen et produkt.
              brikker er det, eleven vaelger fra. gange og faktor: · 100 %.
              konc: true  mmol divideret med mL maa ogsaa bruges
     ens      stofmaengden foelger af den i en anden opgave (ens), fordi
              stofferne reagerer i et bestemt forhold. Er faktor ikke 1,
              svarer eleven foerst paa, hvor mange mol det er pr. mol.
              ord: forholdet som broek, fx "½"
     afstem   { v, h }: koefficienterne i et reaktionsskema skrives.
              Hvert led er [koefficient, formel, { atomer }, ladning]
     plus     gennemsnittet af to
     felt     et enkelt tal; ok(x) afgoer det. fejl(x) giver teksten til et
              bestemt forkert tal, og linje() er mellemregningen, naar det er loest

   afsnit er "b" (standarden) eller "e" (proeven). kol: opgaven hoerer til
   én kolonne og slettes kun med den; fast: opgaven afhaenger ikke af
   nogen maaling. ekstra: kun med den ekstra titrering.

   SVAR er data og gemmes med forloebet (valg.historie).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, T = NK.TEKST.regn, broek = NK.broek;

    var SVAR = {};
    var MASSE = { g: 1, mg: 0.001, kg: 1000 }, MOL = { mol: 1, mmol: 0.001 }, VOL = { L: 1, mL: 0.001 },
        KONC = { "mol/L": 1, M: 1, "mmol/mL": 1, "mmol/L": 0.001, mM: 0.001 }, MOLAR = { "g/mol": 1, "mg/mmol": 1 },
        TAET = { "g/L": 1, "g/mL": 1000, "kg/L": 1000, "mg/mL": 1 };

    var S = {}, OPG = [], EFTER = null, AFSNIT = ["b", "e"];
    var R = NK.REGN = {
        SVAR: SVAR, OPG: OPG, S: S,
        MASSE: MASSE, MOL: MOL, VOL: VOL, KONC: KONC, MOLAR: MOLAR, TAET: TAET,
        post: function (id, f) { return function () { return M.tal(id) * (f || 1); }; },
        svar: function (id) { return function () { return SVAR[id] ? SVAR[id].tal : null; }; },
        fast: function (x) { return function () { return x; }; },
        opsaet: function (o) {
            S = R.S = o.S; EFTER = o.efter || null; AFSNIT = o.afsnit || AFSNIT;
            OPG.length = 0;
            o.OPG.forEach(function (x) { OPG.push(x); });
        }
    };
    /* Det, der er i gang: opgaven, brikkerne i broeken og tallene */
    var nu = { id: null, over: [], under: [], bygget: false, tal: {}, valgt: null, hint: "", forsoeg: 0, tekst: "", omregn: null, forhold: false, koef: {} };

    /* Koncentrationen i buretten, der regnes videre med: gennemsnittet, naar
       der er to titreringer af standarden */
    /* FS.fast: koncentrationen staar paa flasken (kemiol_mohr), og saa er de
       to dele uafhaengige af hinanden */
    var FS = NK.FORSOEG || {}, FAST = FS.fast || null, MD = FS.masse && FS.masse.del || "b";
    R.cT = function () { if (FAST) return FAST.tal; var s = SVAR[M.ekstra("b") ? "cgen" : "c1"]; return s ? s.tal : null; };
    function med(o) { return (!o.ekstra || M.ekstra("b")); }
    R.har = function (id) { return !!SVAR[id]; };
    /* Kolonnen k er lavet om. s0 er den afvejede portion til maalekolben */
    R.sletFor = function (k) {
        var s = k.charAt(0);
        OPG.forEach(function (o) {
            if (o.fast || (FAST && o.afsnit !== s)) return;
            if (o.afsnit === "b" && (s === "e" || (s === "b" && o.kol && o.kol !== k))) return;
            delete SVAR[o.id];
        });
        start(null);
    };
    R.nulstil = function () { Object.keys(SVAR).forEach(function (x) { delete SVAR[x]; }); start(null); };

    function opg(id) { return OPG.filter(function (o) { return o.id === id; })[0]; }
    function navn(id) { return T.navne[S[id].navn || id]; }
    R.aabent = function (afsnit) {
        if (afsnit === "b") return (MD !== "b" || M.har(M.masseTil("b1"))) && M.har("b1v") && (!M.ekstra("b") || M.har("b2v"));
        return R.cT() !== null && M.forbrug() !== null && (MD !== "e" || M.har("e1m"));
    };
    /* Den foerste opgave, der ikke er loest, i et afsnit, der er aabent */
    R.naeste = function () {
        return OPG.filter(function (o) { return med(o) && !SVAR[o.id] && R.aabent(o.afsnit); })[0] || null;
    };
    function start(o) {
        nu = { id: o ? o.id : null, over: [], under: [], bygget: !!(o && !o.brikker), tal: {}, valgt: null, hint: "", forsoeg: 0, tekst: "", omregn: null, forhold: false, koef: {} };
    }
    R.nu = function () {
        var o = R.naeste();
        if ((o ? o.id : null) !== nu.id) start(o);
        return nu;
    };

    /* ----- Formlen --------------------------------------------------------- */
    R.placer = function (brik, sted) {
        R.nu();
        if (nu.bygget) return;
        ["over", "under"].forEach(function (s) { nu[s] = nu[s].filter(function (b) { return b !== brik; }); });
        if (sted) nu[sted].push(brik);
        nu.valgt = null; nu.hint = "";
    };
    function ens(a, b) { return a.slice().sort().join() === b.slice().sort().join(); }
    R.indsendFormel = function () {
        var o = opg(R.nu().id);
        if (!o.under.length && nu.over.length !== 2) { nu.hint = T.formelTomG; return false; }
        if (o.under.length && (!nu.over.length || !nu.under.length)) { nu.hint = T.formelTom; return false; }
        if (!ens(nu.over, o.over) || !ens(nu.under, o.under)) {
            nu.forsoeg++;
            nu.hint = T.formelFejl.replace("{navn}", o.ud) + " " + T.opgaver[o.id].hint;
            return false;
        }
        nu.over = o.over.slice(); nu.under = o.under.slice();
        nu.bygget = true; nu.hint = "";
        return true;
    };

    /* ----- Tallene ---------------------------------------------------------- */
    function led(o) { return o.plus ? o.plus : o.over.concat(o.under); }
    R.naesteLed = function () {
        var o = opg(R.nu().id);
        return o && !o.felt && !o.ens && !o.afstem && nu.bygget ? led(o).filter(function (l) { return !nu.tal[l]; })[0] || null : null;
    };
    function laesTal(tekst) {
        var s = String(tekst || "").trim().replace(/\s+/g, "").replace(/−/g, "-").replace(/\*/g, "·").replace(/⁻/g, "-");
        var m = /^(-?\d+(?:[.,]\d+)?)(?:·10\^?\(?(-?\d+)\)?)?(.*)$/.exec(s.replace(/·10-?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/, function (x) {
            return x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c); });
        }));
        if (!m) return null;
        var e = m[3].replace(/ml/g, "mL").replace(/(^|\/)l$/g, "$1L").replace(/^Mol/, "mol").replace(/^m$/, "M");
        return { tal: parseFloat(m[1].replace(",", ".")) * (m[2] ? Math.pow(10, +m[2]) : 1), skrevet: m[1].replace(".", ",").replace("-", "−") + (m[2] ? "·10" + NK.haevet(m[2].replace("-", "−")) : ""), enhed: e };
    }
    /* ----- Forholdet mellem to stofmaengder og afstemningen ------------------- */
    function harForhold(o) { return !!o.faktor && o.faktor !== 1; }
    function forholdTekst(o) { return o.ord || M.komma(o.faktor, 0); }
    /* 0,4 eller 2/5 */
    function laesForhold(tekst) {
        var m = /^(\d+(?:[.,]\d+)?)(?:\s*[\/:]\s*(\d+(?:[.,]\d+)?))?\s*(?:mol)?$/.exec(String(tekst || "").trim().replace(/^½$/, "1/2"));
        if (!m) return null;
        return parseFloat(m[1].replace(",", ".")) / (m[2] ? parseFloat(m[2].replace(",", ".")) : 1);
    }
    function sum(led, k, fra, f) { return led.reduce(function (a, l, i) { return a + k[fra + i] * f(l); }, 0); }
    /* tal: teksterne i felterne, venstre side foerst. Et tomt felt er 1 */
    R.indsendAfstem = function (tal) {
        var o = opg(R.nu().id), v = o.afstem.v, h = o.afstem.h, alle = v.concat(h), k, fejl = null, stoffer = {};
        nu.koef = tal.slice();
        if (tal.some(function (t) { return t.trim() && !/^[1-9]\d?$/.test(t.trim()); })) { nu.hint = T.koefTal; return false; }
        k = tal.map(function (t) { return t.trim() ? +t : 1; });
        alle.forEach(function (l) { Object.keys(l[2]).forEach(function (a) { stoffer[a] = true; }); });
        /* Hydrogen og dioxygen afstemmes til sidst, saa de naevnes ogsaa sidst */
        Object.keys(stoffer).sort(function (a, b) { return "HO".indexOf(a) - "HO".indexOf(b); }).some(function (a) {
            var x = sum(v, k, 0, function (l) { return l[2][a] || 0; }), y = sum(h, k, v.length, function (l) { return l[2][a] || 0; });
            if (x !== y) fejl = T.koefAtom.replace("{a}", a).replace("{x}", x).replace("{y}", y);
            return !!fejl;
        });
        if (!fejl) {
            var qx = sum(v, k, 0, function (l) { return l[3]; }), qy = sum(h, k, v.length, function (l) { return l[3]; });
            if (qx !== qy) fejl = T.koefLadning.replace("{x}", ladning(qx)).replace("{y}", ladning(qy));
        }
        if (!fejl && alle.some(function (l, i) { return l[0] !== k[i]; })) fejl = k[0] > alle[0][0] ? T.koefForkort : T.koefAndet;
        if (fejl) { nu.forsoeg++; nu.hint = fejl; return false; }
        SVAR[o.id] = { tal: 1, tekst: R.skema(o) };
        start(null);
        return true;
    };
    function ladning(q) { return q === 0 ? "0" : (q > 0 ? "+" : "−") + Math.abs(q); }
    /* Det afstemte reaktionsskema */
    R.skema = function (o) {
        function side(l) { return l.map(function (x) { return (x[0] === 1 ? "" : x[0] + " ") + x[1]; }).join(" + "); }
        return "<span>" + side(o.afstem.v) + "</span> <span>→ " + side(o.afstem.h) + "</span>";
    };
    R.indsend = function (tekst) {
        var o = opg(R.nu().id), l = R.naesteLed(), x = laesTal(tekst);
        nu.tekst = tekst;
        if (!o) return false;
        if (o.felt) {
            if (!x) { nu.hint = T.tom || NK.TEKST.maaling.tom; return false; }
            if (!o.ok(x.tal)) { nu.hint = (o.fejl && o.fejl(x.tal)) || T.opgaver[o.id].fejl; return false; }
            SVAR[o.id] = { tal: x.tal, tekst: x.skrevet + (o.enhed ? " " + o.enhed : "") };
            start(null);
            return true;
        }
        /* Forholdet mellem stofmaengderne, aflaest af reaktionsskemaet */
        if (o.ens && harForhold(o) && !nu.forhold) {
            var q = laesForhold(tekst);
            if (q === null) { nu.hint = T.tom || NK.TEKST.maaling.tom; return false; }
            if (Math.abs(q - o.faktor) > 0.0051) { nu.hint = T.opgaver[o.id].forholdFejl; return false; }
            nu.forhold = true; nu.hint = ""; nu.tekst = "";
            return true;
        }
        if (o.ens) {
            if (!x) { nu.hint = T.tomt; return false; }
            if (!x.enhed) { nu.hint = T.ingenEnhed; return false; }
            if (MOL[x.enhed] === undefined) { nu.hint = T.enhedFejl.replace("{navn}", "stofmængden"); return false; }
            var n0 = SVAR[o.ens].tal * (o.faktor || 1), n1 = x.tal * MOL[x.enhed];
            if (Math.abs(n1 - n0) > Math.abs(n0) * 0.004) { nu.hint = harForhold(o) ? T.gangFejl.replace("{x}", forholdTekst(o)) : T.ensFejl; return false; }
            SVAR[o.id] = { tal: n1, tekst: x.skrevet + " " + x.enhed };
            start(null);
            return true;
        }
        if (!l) return false;
        var s = S[l];
        if (nu.omregn) return omregn(s, l, x);
        if (!x) { nu.hint = T.tomt; return false; }
        if (!x.enhed) { nu.hint = T.ingenEnhed; return false; }
        if (s.e[x.enhed] === undefined) { nu.hint = T.enhedFejl.replace("{navn}", navn(l)); return false; }
        var facit = s.v(), v = x.tal * s.e[x.enhed];
        if (Math.abs(v - facit) > Math.abs(facit) * s.tol + 1e-12) { nu.hint = T.talFejl.replace("{navn}", navn(l)); return false; }
        /* Enhederne skal gaa op: g med g/mol, og L med mol og M. Et rigtigt
           tal i en anden enhed er rigtigt, og eleven regner det selv om */
        if (s.g !== x.enhed && !forligt(o, l, x.enhed)) {
            nu.omregn = { fra: x.skrevet + " " + x.enhed, enhed: s.g, faktor: s.e[x.enhed], gammel: x.enhed };
            nu.hint = ""; nu.tekst = "";
            return true;
        }
        nu.tal[l] = { v: v, tekst: x.skrevet + " " + x.enhed, enhed: x.enhed };
        /* Staar stofmaengden i mmol, skal volumenet vaere i mL, og omvendt */
        if (o.konc && x.enhed === "L" && / mmol$/.test(nu.tal[o.over[0]].tekst)) {
            delete nu.tal[l];
            nu.hint = T.blandet.replace("{navn}", navn(l)).replace("{enhed}", "mL"); return false;
        }
        nu.hint = ""; nu.tekst = "";
        return true;
    };
    /* 16,7 mL er rigtigt og skal nu skrives i liter. Enheden staar ved feltet */
    function omregn(s, l, x) {
        var om = nu.omregn, v = s.v(), f = om.faktor;
        if (!x || (x.enhed && x.enhed !== om.enhed) || Math.abs(x.tal - v) > Math.abs(v) * s.tol + 1e-12) {
            nu.hint = T.omregnFejl.replace("{hjaelp}", f < 1 ? "1 " + om.enhed + " = " + M.komma(1 / f, 0) + " " + om.gammel + "." : "1 " + om.gammel + " = " + M.komma(f, 0) + " " + om.enhed + ".");
            return false;
        }
        nu.tal[l] = { v: v, tekst: x.skrevet + " " + om.enhed };
        nu.omregn = null; nu.hint = ""; nu.tekst = "";
        return true;
    }
    /* mol/L er det samme som M, og mmol gaar op med mL */
    function forligt(o, l, enhed) {
        if (enhed === "mol/L" && S[l].g === "M") return true;
        if (enhed === "mM" && S[l].g === "mmol/L") return true;
        if (o.konc && enhed === "mL") {
            var n = nu.tal[o.over[0]];
            return !!n && / mmol$/.test(n.tekst);
        }
        return !!o.konc && enhed === "mmol";
    }

    R.beregn = function () {
        var o = opg(R.nu().id);
        if (!o || o.felt || R.naesteLed()) return false;
        var x;
        if (o.plus) x = (nu.tal[o.plus[0]].v + nu.tal[o.plus[1]].v) / 2;
        else x = o.over.reduce(function (a, l) { return a * nu.tal[l].v; }, 1) / o.under.reduce(function (a, l) { return a * nu.tal[l].v; }, 1) * (o.faktor || 1);
        var tal = {};
        led(o).forEach(function (l) { tal[l] = nu.tal[l].tekst; });
        SVAR[o.id] = { tal: x, tekst: M.komma(x, o.dec) + " " + o.enhed, led: tal };
        start(null);
        return true;
    };

    /* ----- Tegningen i journalen ---------------------------------------------- */
    function el(tag, klasse, html) {
        var e = document.createElement(tag);
        if (klasse) e.className = klasse;
        if (html !== undefined) e.innerHTML = html;
        return e;
    }
    function gange(l) { return '<span class="produkt">' + l.join(" · ") + "</span>"; }
    function symboler(o) {
        return o.ens ? (harForhold(o) ? forholdTekst(o) + " · " : "") + o.lig : o.plus ? broek("c₁ + c₂", "2")
            : !o.under.length ? gange(o.over.map(function (l) { return S[l].s; })) : broek(o.over.map(function (l) { return S[l].s; }).join(" · "), o.under.map(function (l) { return S[l].s; }).join(" · ")) + (o.gange ? " " + o.gange : "");
    }
    function indsat(o, tal) {
        return o.plus ? broek(o.plus.map(function (l) { return tal[l]; }).join(" + "), "2")
            : !o.under.length ? gange(o.over.map(function (l) { return tal[l]; })) : broek(o.over.map(function (l) { return tal[l]; }).join(" · "), o.under.map(function (l) { return tal[l]; }).join(" · ")) + (o.gange ? " " + o.gange : "");
    }
    function efter(o) { return EFTER ? EFTER(o) || "" : ""; }
    function brikEl(id, vis) {
        var b = el("button", "brik" + (nu.valgt === id ? " valgt" : ""), S[id].s);
        b.type = "button"; b.draggable = true; b.dataset.brik = id;
        b.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", id); nu.valgt = id; });
        b.addEventListener("click", function (e) {
            var ligger = nu.over.concat(nu.under).indexOf(id) >= 0;
            /* En valgt brik skal op paa pladsen, ogsaa naar der klikkes paa den, der ligger der */
            if (ligger && nu.valgt && nu.valgt !== id) return;
            e.stopPropagation();
            if (ligger) R.placer(id, null);
            else nu.valgt = nu.valgt === id ? null : id;
            vis();
        });
        return b;
    }
    function zone(sted, vis, produkt) {
        var z = el("div", "plads" + (nu[sted].length ? " fyldt" : ""));
        z.dataset.plads = sted;
        if (!nu[sted].length) z.appendChild(el("span", "plads-tekst", T[produkt ? "gange" : sted]));
        nu[sted].forEach(function (id, i) { if (i) z.appendChild(el("span", "gangetegn", "·")); z.appendChild(brikEl(id, vis)); });
        z.addEventListener("dragover", function (e) { e.preventDefault(); });
        z.addEventListener("drop", function (e) { e.preventDefault(); var id = e.dataTransfer.getData("text/plain"); if (S[id]) { R.placer(id, sted); vis(); } });
        z.addEventListener("click", function () { if (nu.valgt) { R.placer(nu.valgt, sted); vis(); } });
        return z;
    }
    function hintEl() { var h = el("p", "regn-hint"); h.textContent = nu.hint; h.hidden = !nu.hint; h.setAttribute("aria-live", "polite"); return h; }
    function knap(tekst, fn, id) { var b = el("button", "knap blaa", tekst); b.type = "button"; if (id) b.id = id; b.addEventListener("click", fn); return b; }
    function felt(boks, spm, eks, vis, haandter, enhed) {
        var f = el("form", "svarform");
        if (spm) f.appendChild(el("p", "spm", spm));
        var r = el("div", "svarraekke"), i = el("input");
        i.type = "text"; i.autocomplete = "off"; i.spellcheck = false; i.placeholder = T.pladsholder; i.value = nu.hint ? nu.tekst : ""; i.id = "regn-felt";
        i.setAttribute("aria-label", spm || "Svar");
        var b = el("button", "knap blaa", T.indsend); b.type = "submit";
        r.appendChild(i); if (enhed) r.appendChild(el("span", "enhed", enhed)); r.appendChild(b); f.appendChild(r);
        f.appendChild(el("p", "eksempel", eks));
        f.addEventListener("submit", function (e) { e.preventDefault(); haandter(i.value); vis(); });
        boks.appendChild(f);
    }

    /* Reaktionsskemaet med et lille felt foran hver formel */
    function afstemFelter(d, o, a, vis) {
        var f = el("form", "afstem"), felter = [], nr = 0;
        function side(led) {
            led.forEach(function (l, i) {
                if (i) f.appendChild(el("span", "tegn", "+"));
                var b = el("span", "led"), x = el("input", "koef");
                x.type = "text"; x.inputMode = "numeric"; x.maxLength = 2; x.autocomplete = "off";
                x.value = a.koef[nr] || ""; if (!nr) x.id = "regn-felt";
                x.setAttribute("aria-label", T.koefLabel.replace("{f}", l[1]));
                nr++; felter.push(x);
                b.appendChild(x); b.appendChild(el("span", "", l[1])); f.appendChild(b);
            });
        }
        side(o.afstem.v); f.appendChild(el("span", "tegn", "→")); side(o.afstem.h);
        var r = el("div", "knaprad"), b = el("button", "knap blaa", T.indsend);
        b.type = "submit"; b.id = "regn-afstemknap"; r.appendChild(b); f.appendChild(r);
        f.addEventListener("submit", function (e) { e.preventDefault(); R.indsendAfstem(felter.map(function (x) { return x.value; })); vis(); });
        d.appendChild(f);
        d.appendChild(hintEl());
    }

    /* Bygger beregningerne i boksen. efterSvar kaldes, naar noget er loest */
    R.vis = function (boks, efterSvar) {
        var a = R.nu(), mig = function () { R.vis(boks, efterSvar); if (efterSvar) efterSvar(); fokus(); rul(); };
        function fokus() { var i = document.getElementById("regn-felt"); if (i) i.focus({ preventScroll: true }); }
        /* Den opgave, eleven er naaet til, skal kunne ses helt */
        function rul() {
            var o = boks.querySelectorAll(".regn-opgave"), d = boks.querySelector(".aktiv") || o[o.length - 1];
            if (d) d.scrollIntoView({ block: "nearest" });
        }
        boks.innerHTML = "";
        AFSNIT.forEach(function (af) {
            var sek = el("section", "regn-afsnit");
            sek.appendChild(el("h3", "", T.overskrifter[af]));
            boks.appendChild(sek);
            if (!R.aabent(af)) { sek.appendChild(el("p", "regn-venter", T.venter[af])); return; }
            OPG.filter(function (o) { return o.afsnit === af && med(o); }).forEach(function (o) {
                var s = SVAR[o.id], t = T.opgaver[o.id];
                if (!s && a.id !== o.id) return;
                var d = el("div", "regn-opgave" + (s ? " loest" : " aktiv"));
                d.dataset.opgave = o.id;
                d.appendChild(el("p", "spm", t.spm));
                sek.appendChild(d);
                if (s) {
                    d.appendChild(el("p", "regn-linje" + (o.afstem ? " skema" : ""), o.afstem ? s.tekst
                        : o.felt ? (o.linje ? o.linje() + " = " : "") + "<b>" + s.tekst + "</b>"
                        : o.ens ? o.ud + " = " + symboler(o) + " = <b>" + s.tekst + "</b>"
                        : o.ud + " = " + symboler(o) + " = " + indsat(o, s.led) + " = <b>" + s.tekst + "</b>"));
                    var e = efter(o);
                    if (e) d.appendChild(el("p", "regn-efter", e));
                    return;
                }
                if (t.info) d.appendChild(el("p", "regn-info", t.info));
                if (o.felt) {
                    felt(d, "", t.eks, mig, R.indsend);
                    d.appendChild(hintEl());
                    return;
                }
                if (o.afstem) { afstemFelter(d, o, a, mig); return; }
                if (o.ens && harForhold(o) && !a.forhold) {
                    felt(d, t.forhold, T.eksempler.forhold, mig, R.indsend);
                    d.appendChild(hintEl());
                    return;
                }
                if (o.ens) {
                    d.appendChild(el("p", "regn-linje", o.ud + " = " + symboler(o) + ' = <span class="tomt nu">mol</span>'));
                    felt(d, "", T.eksempler.mol, mig, R.indsend);
                    d.appendChild(hintEl());
                    return;
                }
                if (!a.bygget) {
                    d.appendChild(el("p", "regn-info", o.under.length ? T.valgFormel : T.valgGange));
                    var rk = el("div", "regn-linje byg");
                    rk.appendChild(el("span", "", o.ud + " ="));
                    var br = el("div", "byggebroek" + (o.under.length ? "" : " etled"));
                    br.appendChild(zone("over", mig, !o.under.length));
                    if (o.under.length) br.appendChild(zone("under", mig));
                    rk.appendChild(br);
                    if (o.gange) rk.appendChild(el("span", "", o.gange));
                    d.appendChild(rk);
                    var lager = el("div", "brikker");
                    o.brikker.forEach(function (b) { if (a.over.concat(a.under).indexOf(b) < 0) lager.appendChild(brikEl(b, mig)); });
                    d.appendChild(lager);
                    d.appendChild(knap(T.indsend, function () { R.indsendFormel(); mig(); }, "regn-formelknap"));
                    d.appendChild(hintEl());
                    return;
                }
                var l = R.naesteLed(), tal = {};
                led(o).forEach(function (x) {
                    tal[x] = a.tal[x] ? "<b>" + a.tal[x].tekst + "</b>" : '<span class="tomt' + (x === l ? " nu" : "") + '">' + S[x].s + "</span>";
                });
                d.appendChild(el("p", "regn-linje", o.ud + " = " + symboler(o) + " = " + indsat(o, tal)));
                if (l && a.omregn) {
                    d.appendChild(el("p", "regn-rigtigt", T.omregn.replace("{fra}", a.omregn.fra).replace("{enhed}", a.omregn.enhed)));
                    felt(d, T.omregnSpm.replace("{fra}", a.omregn.fra).replace("{enhed}", a.omregn.enhed), T.omregnet[S[l].g], mig, R.indsend, a.omregn.enhed);
                } else if (l) felt(d, T.spoerg.replace("{navn}", navn(l)), T.eksempler[S[l].g], mig, R.indsend);
                else d.appendChild(knap(T.beregn, function () { R.beregn(); mig(); }, "regn-beregn"));
                d.appendChild(hintEl());
            });
        });
    };
}());
