/* =====================================================================
   regnestykke.js - beregningerne i journalen

   Ét skridt ad gangen: Formlen bygges af brikker, saa skriver eleven
   hvert tal med enhed ind i broeken, og til sidst regner knappen Beregn
   facit af det, der staar dér. Der er ingen svarmuligheder at vaelge
   imellem. Tallene bedoemmes mod elevens egne i resultatskemaet.

   SVAR er data og gemmes med forloebet (valg.historie).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, T = NK.TEKST.regn, broek = NK.broek;

    var SVAR = {};
    var MASSE = { g: 1, mg: 0.001, kg: 1000 }, MOL = { mol: 1, mmol: 0.001 }, VOL = { L: 1, mL: 0.001 },
        KONC = { "mol/L": 1, M: 1, "mmol/mL": 1, "mmol/L": 0.001, mM: 0.001 }, MOLAR = { "g/mol": 1, "mg/mmol": 1 },
        TAET = { "g/L": 1, "g/mL": 1000, "kg/L": 1000, "mg/mL": 1 };

    function post(id, f) { return function () { return M.tal(id) * (f || 1); }; }
    function svar(id) { return function () { return SVAR[id] ? SVAR[id].tal : null; }; }
    function fast(x) { return function () { return x; }; }

    /* Stoerrelserne: symbol, vaerdi i grundenheden, enheder og hvor noeje */
    var S = {
        m1: { s: "m(C₆H₅COOH)", v: post("b1m"), e: MASSE, g: "g", tol: 0.0001 },
        m2: { s: "m(C₆H₅COOH)", v: post("b2m"), e: MASSE, g: "g", tol: 0.0001 },
        M: { s: "M(C₆H₅COOH)", v: fast(122.12), e: MOLAR, g: "g/mol", tol: 0.0011 },
        Me: { s: "M(CH₃COOH)", v: fast(60.05), e: MOLAR, g: "g/mol", tol: 0.0011, navn: "M" },
        n1: { s: "n(NaOH)", v: svar("nna1"), e: MOL, g: "mol", tol: 0.004 },
        n2: { s: "n(NaOH)", v: svar("nna2"), e: MOL, g: "mol", tol: 0.004 },
        v1: { s: "V(NaOH)", v: post("b1v", 0.001), e: VOL, g: "L", tol: 0.0004 },
        v2: { s: "V(NaOH)", v: post("b2v", 0.001), e: VOL, g: "L", tol: 0.0004 },
        c1: { s: "c₁", v: svar("c1"), e: KONC, g: "M", tol: 0.004 },
        c2: { s: "c₂", v: svar("c2"), e: KONC, g: "M", tol: 0.004 },
        c: { s: "c(NaOH)", v: function () { return R.cNaOH(); }, e: KONC, g: "M", tol: 0.004 },
        V: { s: "V(NaOH)", v: function () { return M.forbrug() * 0.001; }, e: VOL, g: "L", tol: 0.0006 },
        nh: { s: "n(CH₃COOH)", v: svar("nha"), e: MOL, g: "mol", tol: 0.004 },
        mh: { s: "m(CH₃COOH)", v: svar("mha"), e: MASSE, g: "g", tol: 0.006 },
        /* 2,00 mL eddike, eller de 2,50 mL eddike i 25,00 mL fortyndet */
        med: { s: "m(eddike)", v: function () { return M.fortyndet() ? 2.5 : 2; }, e: MASSE, g: "g", tol: 0.0001 }
    };

    /* Opgaverne i raekkefoelge, ét skridt ad gangen som i Kemibogens afsnit
       7.5. over/under er formlen; uden under er den et produkt. brikker er
       det, eleven kan vaelge fra. ens: stofmaengden er lig med den i en
       anden opgave, fordi stofferne reagerer 1:1 */
    var OPG = [
        { id: "nbz1", afsnit: "b", ud: "n(C₆H₅COOH)", over: ["m1"], under: ["M"], brikker: ["M", "v1", "m1"], enhed: "mol", dec: 6 },
        { id: "nna1", afsnit: "b", ud: "n(NaOH)", ens: "nbz1", lig: "n(C₆H₅COOH)", enhed: "mol", dec: 6 },
        { id: "c1", afsnit: "b", ud: "c(NaOH)", over: ["n1"], under: ["v1"], brikker: ["v1", "M", "n1"], enhed: "M", dec: 4 },
        { id: "nbz2", afsnit: "b", ekstra: true, ud: "n(C₆H₅COOH)", over: ["m2"], under: ["M"], brikker: ["M", "v2", "m2"], enhed: "mol", dec: 6 },
        { id: "nna2", afsnit: "b", ekstra: true, ud: "n(NaOH)", ens: "nbz2", lig: "n(C₆H₅COOH)", enhed: "mol", dec: 6 },
        { id: "c2", afsnit: "b", ekstra: true, ud: "c(NaOH)", over: ["n2"], under: ["v2"], brikker: ["v2", "M", "n2"], enhed: "M", dec: 4 },
        { id: "cgen", afsnit: "b", ekstra: true, ud: "c(NaOH)", plus: ["c1", "c2"], enhed: "M", dec: 4 },
        /* Aekvivalenspunktet aflaeses paa elevens egen titrerkurve
           (js/kurve.js). Tallet er forbruget i resultatskemaet */
        { id: "aekv", afsnit: "k", felt: true, graf: true, enhed: "mL", ok: function (x) { return NK.KURVE.aekvOk(x); }, dec: 1,
          gem: function (x) { M.skrivForbrug("e1", M.rund(x, 2), Math.abs(x * 10 - Math.round(x * 10)) < 1e-6 ? 1 : 2); } },
        { id: "nna", afsnit: "e", ud: "n(NaOH)", over: ["c", "V"], under: [], brikker: ["V", "Me", "c"], enhed: "mol", dec: 6 },
        { id: "nha", afsnit: "e", ud: "n(CH₃COOH)", ens: "nna", lig: "n(NaOH)", enhed: "mol", dec: 6 },
        { id: "mha", afsnit: "e", ud: "m(CH₃COOH)", over: ["nh", "Me"], under: [], brikker: ["Me", "V", "nh"], enhed: "g", dec: 4 },
        { id: "mp", afsnit: "e", ud: "m%(CH₃COOH)", over: ["mh"], under: ["med"], brikker: ["med", "Me", "mh"], gange: "· 100 %", faktor: 100, enhed: "%", dec: 2 },
        { id: "flaske", afsnit: "e", felt: true, enhed: "%", ok: function (x) { return Math.abs(x - 5) < 0.001; }, dec: 0 },
        /* pKs er pH ved halvaekvivalens, aflaest paa den samme kurve */
        { id: "halv", afsnit: "p", felt: true, enhed: "mL", ok: function (x) { return Math.abs(x - NK.KURVE.halv()) <= 0.051; }, dec: 1 },
        { id: "phalv", afsnit: "p", felt: true, graf: true, enhed: "", ok: function (x) { return Math.abs(x - NK.KURVE.pH(NK.KURVE.halv())) <= 0.11; }, dec: 1 }
    ];
    var EDDIKE = ["nna", "nha", "mha", "mp", "flaske"], PKS = ["halv", "phalv"];
    var FALDER = { b1: ["nbz1", "nna1", "c1", "cgen"].concat(EDDIKE), b2: ["nbz2", "nna2", "c2", "cgen"].concat(EDDIKE), e1: ["aekv"].concat(EDDIKE, PKS), e: EDDIKE.concat(PKS) };

    var R = NK.REGN = { SVAR: SVAR, OPG: OPG };
    /* Det, der er i gang: opgaven, brikkerne i broeken og tallene */
    var nu = { id: null, over: [], under: [], bygget: false, tal: {}, valgt: null, hint: "", forsoeg: 0, tekst: "", omregn: null };

    /* Koncentrationen, der regnes videre med: gennemsnittet, naar der er to
       titreringer af benzoesyre */
    R.cNaOH = function () { var s = SVAR[M.ekstra("b") ? "cgen" : "c1"]; return s ? s.tal : null; };
    /* Et forloeb, der er gemt, foer kurven blev aflaest, har allerede forbruget */
    function med(o) { return (!o.ekstra || M.ekstra("b")) && !(o.id === "aekv" && !SVAR.aekv && M.har("e1v")); }
    R.har = function (id) { return !!SVAR[id]; };
    R.sletFor = function (k) { (FALDER[k] || FALDER[k.charAt(0)]).forEach(function (id) { delete SVAR[id]; }); start(null); };
    R.nulstil = function () { Object.keys(SVAR).forEach(function (x) { delete SVAR[x]; }); start(null); };

    function opg(id) { return OPG.filter(function (o) { return o.id === id; })[0]; }
    function navn(id) { return T.navne[S[id].navn || id]; }
    R.aabent = function (afsnit) {
        if (afsnit === "b") return M.har("b1v") && (!M.ekstra("b") || M.har("b2v"));
        if (afsnit === "k") return M.naaet("e1");
        if (afsnit === "e") return R.cNaOH() !== null && M.forbrug() !== null;
        return !!SVAR.flaske && NK.KURVE.daekker();
    };
    /* Den foerste opgave, der ikke er loest, i et afsnit, der er aabent */
    R.naeste = function () {
        return OPG.filter(function (o) { return med(o) && !SVAR[o.id] && R.aabent(o.afsnit); })[0] || null;
    };
    function start(o) {
        nu = { id: o ? o.id : null, over: [], under: [], bygget: !!(o && !o.brikker), tal: {}, valgt: null, hint: "", forsoeg: 0, tekst: "", omregn: null };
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
        return o && !o.felt && !o.ens && nu.bygget ? led(o).filter(function (l) { return !nu.tal[l]; })[0] || null : null;
    };
    function laesTal(tekst) {
        var s = String(tekst || "").trim().replace(/\s+/g, "").replace(/−/g, "-").replace(/\*/g, "·").replace(/⁻/g, "-");
        var m = /^(\d+(?:[.,]\d+)?)(?:·10\^?\(?(-?\d+)\)?)?(.*)$/.exec(s.replace(/·10-?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/, function (x) {
            return x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c); });
        }));
        if (!m) return null;
        var e = m[3].replace(/ml/g, "mL").replace(/(^|\/)l$/g, "$1L").replace(/^Mol/, "mol").replace(/^m$/, "M");
        return { tal: parseFloat(m[1].replace(",", ".")) * (m[2] ? Math.pow(10, +m[2]) : 1), skrevet: m[1].replace(".", ",") + (m[2] ? "·10" + NK.haevet(m[2].replace("-", "−")) : ""), enhed: e };
    }
    R.indsend = function (tekst) {
        var o = opg(R.nu().id), l = R.naesteLed(), x = laesTal(tekst);
        nu.tekst = tekst;
        if (!o) return false;
        if (o.felt) {
            if (!x) { nu.hint = NK.TEKST.maaling.tom; return false; }
            if (!o.ok(x.tal)) { nu.hint = T.opgaver[o.id].fejl.replace("{halv}", SVAR.halv ? SVAR.halv.tekst : ""); return false; }
            SVAR[o.id] = { tal: x.tal, tekst: x.skrevet + (o.enhed ? " " + o.enhed : "") };
            if (o.gem) o.gem(x.tal);
            start(null);
            return true;
        }
        /* Stofmaengden er lig med den foerste, for forholdet er 1:1 */
        if (o.ens) {
            if (!x) { nu.hint = T.tomt; return false; }
            if (!x.enhed) { nu.hint = T.ingenEnhed; return false; }
            if (MOL[x.enhed] === undefined) { nu.hint = T.enhedFejl.replace("{navn}", "stofmængden"); return false; }
            var n0 = SVAR[o.ens].tal, n1 = x.tal * MOL[x.enhed];
            if (Math.abs(n1 - n0) > n0 * 0.004) { nu.hint = T.ensFejl; return false; }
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
        if ((o.id === "c1" || o.id === "c2") && x.enhed === "L" && / mmol$/.test(nu.tal[o.over[0]].tekst)) {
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
        if (enhed === "mol/L") return true;
        if ((o.id === "c1" || o.id === "c2") && enhed === "mL") {
            var n = nu.tal[o.over[0]];
            return !!n && / mmol$/.test(n.tekst);
        }
        return (o.id === "c1" || o.id === "c2") && enhed === "mmol";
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
        return o.ens ? o.lig : o.plus ? broek("c₁ + c₂", "2")
            : !o.under.length ? gange(o.over.map(function (l) { return S[l].s; })) : broek(o.over.map(function (l) { return S[l].s; }).join(" · "), o.under.map(function (l) { return S[l].s; }).join(" · ")) + (o.gange ? " " + o.gange : "");
    }
    function indsat(o, tal) {
        return o.plus ? broek(o.plus.map(function (l) { return tal[l]; }).join(" + "), "2")
            : !o.under.length ? gange(o.over.map(function (l) { return tal[l]; })) : broek(o.over.map(function (l) { return tal[l]; }).join(" · "), o.under.map(function (l) { return tal[l]; }).join(" · ")) + (o.gange ? " " + o.gange : "");
    }
    function pct(x) { return M.komma(x, 1); }
    function efter(o) {
        var a, b, x;
        if (o.id === "cgen") {
            a = SVAR.c1; b = SVAR.c2;
            if (!a || !b) return "";
            x = Math.abs(a.tal - b.tal) / SVAR.cgen.tal * 100;
            return T.afvigC.replace("{x}", pct(x)) + (x > 2.5 ? " " + T.afvigCstor : "");
        }
        if (o.id === "c1" && !M.ekstra("b")) {
            x = Math.abs(SVAR.c1.tal - 0.1) / 0.1 * 100;
            return T.flaskeC + " " + (x > 5 ? T.flaskeCstor : T.flaskeCok);
        }
        if (o.id === "nna") {
            if (!M.ekstra("e")) return "";
            x = Math.abs(M.tal("e1v") - M.tal("e2v"));
            return T.afvigE.replace("{x}", M.komma(x, 1)) + (x > 0.31 ? " " + T.afvigEstor : "");
        }
        if (o.id === "flaske" && SVAR.mp) {
            x = Math.abs(SVAR.mp.tal - 5) / 5 * 100;
            return T.slutE.replace("{x}", M.komma(SVAR.mp.tal, 2)).replace("{y}", pct(x)) + (x > 6 ? " " + T.slutEstor : "");
        }
        if (o.id === "phalv") return T.slutP.replace("{x}", M.komma(Math.abs(SVAR.phalv.tal - 4.76), 2));
        return "";
    }
    function info(o) {
        return T.opgaver[o.id].info || "";
    }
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
        ["b", "k", "e", "p"].forEach(function (af) {
            var sek = el("section", "regn-afsnit");
            sek.dataset.afsnit = af;
            sek.appendChild(el("h3", "", T.overskrifter[af]));
            boks.appendChild(sek);
            if (!R.aabent(af)) { sek.appendChild(el("p", "regn-venter", af === "p" && SVAR.flaske ? T.venter.kurve : T.venter[af])); return; }
            OPG.filter(function (o) { return o.afsnit === af && med(o); }).forEach(function (o) {
                var s = SVAR[o.id], t = T.opgaver[o.id];
                if (!s && a.id !== o.id) return;
                var d = el("div", "regn-opgave" + (s ? " loest" : " aktiv"));
                d.dataset.opgave = o.id;
                d.appendChild(el("p", "spm", t.spm.replace("{halv}", SVAR.halv ? SVAR.halv.tekst : "")));
                sek.appendChild(d);
                if (o.graf) {
                    var zg = NK.KURVE.zoomgraf(o.id, !!s, !!a.hint);
                    if (!s && t.info) d.appendChild(el("p", "regn-info", info(o)));
                    d.appendChild(zg.el);
                    zg.tegn();
                }
                if (s) {
                    d.appendChild(el("p", "regn-linje", o.felt ? ({ aekv: "V(NaOH) = ", phalv: "pKₛ = pH = " }[o.id] || "") + "<b>" + s.tekst + "</b>"
                        : o.ens ? o.ud + " = " + o.lig + " = <b>" + s.tekst + "</b>"
                        : o.ud + " = " + symboler(o) + " = " + indsat(o, s.led) + " = <b>" + s.tekst + "</b>"));
                    var e = efter(o);
                    if (e) d.appendChild(el("p", "regn-efter", e));
                    return;
                }
                if (t.info && !o.graf) d.appendChild(el("p", "regn-info", info(o)));
                if (o.felt) {
                    felt(d, "", t.eks, mig, R.indsend);
                    d.appendChild(hintEl());
                    return;
                }
                if (o.ens) {
                    d.appendChild(el("p", "regn-linje", o.ud + " = " + o.lig + ' = <span class="tomt nu">mol</span>'));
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
