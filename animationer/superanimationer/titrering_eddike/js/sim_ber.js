/* =====================================================================
   sim_ber.js - fane 2: beregningen (gen 3, 19. dec. 2026)

   Til venstre den titrerede kolbe med buretten og eddikeflasken, til
   hoejre tavlen, der skrives op som bogens eksempel (C 7.5, "Eddikesyre i
   husholdningseddike"): kendte stoerrelser, reaktionen, de fire trin og
   konklusionen. Hvert trin har et navn i ord og regnestykket med enheder.

   Eleven skriver selv hver linje op i tre skridt (Niels 20. dec. 2026: "Det er netop
   mellemregningen der er svær at skrive op"): formlen med symboler, tallene og facit.
   Formlen for masseprocenten staar faerdig, for den "findes i mange udgaver" (21. dec.).
   Motoren (trinvis i ../faelles/opgavemotor.js) fortaeller i regnTavle(st), hvad der
   er rigtigt (st.ok) og hvilke felter der er aabne (st.aabne). Det er ens i Trin for
   trin og Regn selv (R33). En linje vises foerst, naar den er naaet.
     visNavn(id)     linjen med "?" under et spoergsmaal paa kortet
     heleTavlen()    alt er skrevet (opgaven er loest)
   De kendte stoerrelser staar uden farver som i bogen, og molarmassen kommer foerst,
   naar formlen m = n · M er skrevet (Niels samme dag).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;
    var Tg = NK.Tegn;

    function b3(v) { return NK.betydende(v, 3); }
    function b4(v) { return NK.betydende(v, 4); }
    function br(t, n) { return '<span class="bt-broek"><span>' + t + "</span><span>" + n + "</span></span>"; }
    var I = function (x) { return "<i>" + x + "</i>"; };
    var MOL_L = br("mol", "L"), G_MOL = br("g", "mol");

    /* Facit regnes af tallene (m, c, V) med fulde cifre */
    function facit(t) {
        var nb = t.c * t.V / 1000;
        var ms = nb * K.M_SYRE;
        return { nb: nb, ns: nb, ms: ms, pct: ms / t.m * 100 };
    }
    NK.berFacit = facit;
    /* Volumenet i liter, som bogen skriver det (17,0 mL = 0,0170 L) */
    function liter(V) {
        var cifre = String(V).replace(".", "").replace(/^0+/, "").length;
        return NK.betydende(V / 1000, Math.max(3, Math.min(4, cifre)));
    }
    function mLtekst(V) { return Math.abs(V * 10 - Math.round(V * 10)) < 1e-6 && V < 100 && !/\.\d\d/.test(String(V)) ? NK.betydende(V, 3) : K.mL(V); }
    NK.literTekst = liter;
    NK.mLTekst = mLtekst;

    var TOM = { ok: {}, fejl: {}, udkast: {}, byt: {}, aabne: [] };
    var LINJER = ["nb", "ns", "ms", "pct"];

    function SimBer() {
        this.t = new NK.Titrering(K.nyProeve(5.10));
        this.tal = { m: 2.00, c: 0.100, V: 17.0 };
        this.f = facit(this.tal);
        this.L = {};
        this.st = TOM;
    }
    var P = SimBer.prototype;
    P.bordY = 372;

    P.byg = function (lag) {
        this.eTavle = document.createElement("div");
        this.eTavle.className = "om-ark ber-tavle om-trinvis";
        lag.appendChild(this.eTavle);
    };

    /* Fanen vises: en ny maaling fra fane 1 skal med i opgave 2 */
    P.vist = function () {
        var m = this.motor, o = m && m.opgave();
        if (o && o.id === "egen" && m.tilstand === "trin" && !this.harRegnet()) {
            var ny = NK.hentMaaling(), gl = this.tal;
            if (ny && (!gl.egen || Math.abs(ny.V - gl.V) > 1e-6)) m.aabn(m.nr, true);
        }
    };
    P.harRegnet = function () {
        var m = this.motor;
        if (!m) return false;
        return Object.keys(m.regnSt.ok).length > 0 || (!m.regnAktiv && m.trinNr > 0);
    };

    /* ----- Opgaverne ---------------------------------------------------------------------- */
    P.nulstil = function (nr, tal, o) {
        var t = tal || { m: 2.00, c: 0.100, V: 17.0 };
        if (t.egen) {
            var maal = NK.hentMaaling();
            t = maal ? { m: maal.m, c: maal.c, V: maal.V, p: maal.p, egen: true } : { m: 2.00, c: 0.100, V: 15.25, kammerat: true };
        }
        this.tal = t;
        this.f = facit(t);
        /* Kolben, der passer til tallene: eddikens masseprocent er den, tallene giver */
        /* Ved omslaget er der en brøkdel af en dråbe i overskud, ellers ser kolben farveløs ud */
        this.t.saetProeve({ m: t.m, p: t.p || this.f.pct * (t.V - 0.02) / t.V, vand: 20, c: t.c });
        this.t.hop(t.V);
        this.L = { V: true, navn: "", hele: false };
        this.st = TOM;
        this.titreret = true;
        this.tegnTavle();
    };
    /* Opgave 1 begynder med en kolbe, der ikke er titreret */
    P.utitreret = function () { this.t.hop(0); this.titreret = false; this.L.V = false; this.tegnTavle(); };
    P.titrer = function () {
        if (this.t.iGang()) return;
        this.t.koer(this.tal.V, 6);
        if (this.t.auto) this.t.auto.naer = 0.4;
    };
    P.visNavn = function (id) { this.L.navn = id; this.tegnTavle(); };
    P.heleTavlen = function () { this.L.hele = true; this.tegnTavle(); };
    /* Motoren fortaeller, hvad der er skrevet, og hvilke felter der er aabne */
    P.regnTavle = function (st) {
        this.st = st;
        if (st.aabne.length) this.L.navn = "";
        if (st.aktiv && !this.titreret) { this.L.V = true; this.titreret = true; this.t.hop(this.tal.V); }
        this.tegnTavle();
    };
    P.iGang = function () { return this.t.iGang(); };

    /* ----- Tavlen --------------------------------------------------------------------------- */
    /* Et felt: en <input>, naar det er aabent, ellers det, der er skrevet (h) */
    P.felt = function (id, h, kl) {
        var st = this.st;
        if (st.aabne.indexOf(id) < 0 || id in st.ok) return h;
        var f = this.motor.opgave().regn.felter.filter(function (x) { return x.id === id; })[0];
        return '<input type="text" inputmode="' + (kl ? "text" : "decimal") + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder=" " data-regn="' + id +
            '" aria-label="' + NK.html(this.navn(f.linje) + ". " + f.navn) + '" class="' + (kl || "") + (st.fejl[id] ? " forkert" : "") + '" value="' + NK.html(st.udkast[id] || "") + '"' + (st.laast ? " disabled" : "") + ">";
    };
    /* Hvor langt linjen er: 0 (ikke begyndt), 1 formlen, 2 tallene, 3 facit, 4 faerdig */
    P.trinPaa = function (id) {
        var st = this.st, F = NK.Data.BER_FELTER[id];
        if (this.L.hele || F.every(function (x) { return x in st.ok; })) return 4;
        var a = F.filter(function (x) { return st.aabne.indexOf(x) >= 0; })[0];
        if (a) return a === id ? 3 : (/\d$/.test(a) ? 1 : 2);
        /* Linjen er begyndt, men et spoergsmaal paa kortet er aabent. Masseprocenten
           har ingen formelfelter og begynder ved tallene (Niels 21. dec. 2026) */
        if (!(F[0] in st.ok)) return 0;
        var tal = F.filter(function (x) { return x !== id && !/\d$/.test(x); });
        return tal.every(function (x) { return x in st.ok; }) ? 3 : 2;
    };
    P.linje = function (id) {
        var mig = this, t = this.tal, f = this.f, st = this.st, n = this.trinPaa(id), LIG = " = ";
        function felt(x, h, kl) { return mig.felt(x, h, kl); }
        var venstre = { nb: I("n") + "(NaOH)", ns: I("n") + "(CH₃COOH)", ms: I("m") + "(CH₃COOH)", pct: I("m") + "%(CH₃COOH)" }[id];
        if (!n) return this.L.navn === id ? venstre + LIG + (id === "ns" ? '<span class="om-tal spm" data-sted="nsF">?</span> · ' + I("n") + "(NaOH)" : '<span class="om-tal spm">?</span>') : "";
        var h = venstre + LIG, byt = !!st.byt[id + "1"];
        if (id === "nb" || id === "ms") {
            var sy = id === "nb" ? ["c", "V"] : ["n", "M"];
            if (byt) sy.reverse();
            h += felt(id + "1", I(sy[0]), "om-symbol") + " · " + felt(id + "2", I(sy[1]), "om-symbol");
            if (n >= 2) {
                var tal = id === "nb" ? [felt("nbc", b3(t.c)) + " " + MOL_L, felt("nbV", liter(t.V)) + " L"] : [felt("msn", b3(f.ns)) + " mol", felt("msM", "60,05") + " " + G_MOL];
                if (byt) tal.reverse();
                h += LIG + tal.join(" · ");
            }
        } else if (id === "ns") {
            h += br(felt("ns1", "1", "om-symbol"), felt("ns2", "1", "om-symbol")) + " · " + I("n") + "(NaOH)";
            if (n === 4) h += LIG + br("1", "1") + " · " + b3(f.nb) + " mol";
        } else {
            /* Formlen staar paa tavlen som i bogen. Eleven skriver kun de to masser */
            h += br(I("m") + "(CH₃COOH)", I("m") + "(eddike)") + " · 100 %";
            if (n >= 2) h += LIG + br(felt("pctt", b3(f.ms)) + " g", felt("pctn", NK.tal2(t.m)) + " g") + " · 100 %";
        }
        var svar = { nb: b3(f.nb), ns: b3(f.ns), ms: b3(f.ms), pct: NK.tal2(f.pct) }[id], enhed = { nb: "mol", ns: "mol", ms: "g", pct: "%" }[id];
        if (n === 3) h += LIG + felt(id, '<span class="om-tal spm">?</span>') + " " + enhed;
        if (n === 4) h += LIG + "<b>" + svar + " " + enhed + "</b>";
        if (n < 4 && st.aabne.length && !(id === "pct" && n === 3)) h += '<span class="om-her">' + (id === "ns" ? "Skriv forholdet" : ["Skriv formlen", "Sæt tallene ind", "Beregn"][n - 1]) + "</span>";
        return h;
    };
    P.navn = function (id) {
        return { nb: "Stofmængden af natriumhydroxid", ns: "Stofmængden af eddikesyre", ms: "Massen af eddikesyre", pct: "Masseprocenten" }[id];
    };
    P.konklusion = function () {
        var t = this.tal, f = this.f, p = NK.tal2(f.pct);
        var o = this.motor && this.motor.opgave();
        return (o && o.id === "aeble" ? "Æblecidereddiken" : "Husholdningseddiken") + " indeholder " + p + " % eddikesyre.";
    };

    P.tegnTavle = function () {
        var t = this.tal, mig = this, L = this.L, st = this.st;
        if (!this.eTavle) return;
        /* Her staar kun mL. Literne skriver eleven selv i linje 1 (og de fire stoerrelser faar luft imellem sig) */
        var Vt = L.V ? mLtekst(t.V) + " mL" : '<span class="om-tal spm" data-sted="V">?</span>';
        var h = '<p class="bt-hoved">Kendte størrelser</p><p class="bt-kendte">' +
            "<span>" + I("m") + "(eddike) = " + NK.tal2(t.m) + " g</span>" +
            "<span>" + I("c") + "(NaOH) = " + b3(t.c) + " M</span>" +
            "<span>" + I("V") + "(NaOH) = " + Vt + "</span>" +
            (L.hele || ("ms1" in st.ok && "ms2" in st.ok) ? "<span>" + I("M") + "(CH₃COOH) = 60,05 g/mol</span>" : "") + "</p>" +
            '<p class="bt-reak">CH₃COOH(aq) + OH⁻(aq) → CH₃COO⁻(aq) + H₂O(l)</p><div class="bt-trin">';
        LINJER.forEach(function (id, i) {
            var l = mig.linje(id);
            if (!l) return;
            h += '<div class="bt-linje' + (mig.trinPaa(id) < 4 ? " aktiv" : "") + '" data-linje="' + id + '"><span class="bt-nr">' + (i + 1) + '</span><span class="bt-navn">' + mig.navn(id) +
                '</span><span class="bt-regn">' + l + "</span></div>";
        });
        h += "</div>";
        if (this.trinPaa("pct") === 4) h += '<p class="bt-konkl">' + this.konklusion() + "</p>";
        if (this._h === h) return;
        /* Felterne beholder fokus og det skrevne, naar tavlen skrives igen */
        var fokus = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute("data-regn") : null;
        this.eTavle.innerHTML = h;
        this._h = h;
        if (fokus) { var e = this.eTavle.querySelector('[data-regn="' + fokus + '"]'); if (e && !e.disabled) try { e.focus({ preventScroll: true }); } catch (x) { /* intet */ } }
    };

    /* ----- Scenen ------------------------------------------------------------------------------ */
    P.lay = function () {
        var g = Tg.opstilling(204, this.bordY, 8, 1, 1.45);
        return { g: g, eddike: { cx: 66, bund: this.bordY, h: 140 } };
    };
    P.sted = function (id) {
        var L = this.lay(), g = L.g;
        if (id === "hane") return { x: g.hane.x - 22, y: g.hane.y - 16, b: 44, h: 32, side: "hoejre" };
        var e = this.eTavle.querySelector('[data-sted="' + id + '"]');
        if (e && this.motor) return this.motor.domSted(e);
        return null;
    };
    P.hvad = function (pt) {
        var g = this.lay().g;
        if (Math.abs(pt.x - g.hane.x) < 24 && Math.abs(pt.y - g.hane.y) < 18) return "hane";
        return null;
    };
    P.klik = function (id) { if (id === "hane") this.titrer(); };
    P.opdater = function (dt) {
        var foer = this.t.vUd();
        this.t.opdater(dt);
        if (!this.titreret && !this.t.iGang() && this.t.vUd() >= this.tal.V - 0.01 && foer > 0) { this.titreret = true; this.L.V = true; this.tegnTavle(); }
    };
    P.tegn = function (ctx) {
        var L = this.lay(), g = L.g;
        Tg.eddike(ctx, L.eddike.cx, L.eddike.bund, L.eddike.h, [
            { t: "Eddike", px: 15 }, { t: NK.tal2(this.tal.m) + " g", px: 16 }
        ]);
        this.t.tegn(ctx, g, { haneLys: false });
    };
    P.friStart = function () { };

    NK.SimBer = SimBer;
}());
