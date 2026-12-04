/* =====================================================================
   sim_vej.js - fane 1: Mængdeberegningsskemaet

   Runde T12 (27. nov. 2026) efter REGELSAET. Fanen bruger ikke laengere
   js/fane.js (panelet med felterne paa tavlen); opgaverne staar i
   js/vej_opgaver.js og D.OPG_VEJ i js/data.js.

     * Intet panel (REGELSAET 2-3): tre opgaver i raekken oeverst i scenen
       med Start forfra og Fri leg, og kortet centreret under raekken.
       Svaret gives i kortet: tre svar, formlen blandt tre knapper eller
       tallet i et felt.
     * Skemaet paa tavlen viser "?" med gul ramme i den celle, kortet
       spoerger om. Tallet kommer ind, naar svaret er rigtigt, og pilen
       for vejen kommer frem (· 1/M ned, forholdet paa tvaers, · M op).
     * Beregningen staar paa et lyst ark til hoejre for skemaet og vokser
       linje for linje med et navn i ord over hver linje (REGELSAET 28-29).
       Foer foerste linje er arket en stiplet plads.
     * Paa bordet: det kendte stof paa vaegten til venstre. Reaktionspilen
       kommer frem, naar stofmaengden af det kendte stof er fundet, og
       vaegten til hoejre er en stiplet plads, til massen skal findes
       (REGELSAET 13). Hvert rigtigt tal vises ogsaa her: pulveret bliver
       til poser med 1 mol, poserne gaar gennem pilen i forholdet, og det
       nye stof vejes.
     * Scenen staar samlet i midten, ogsaa paa en stor skaerm (REGELSAET 32).

   Runde T12b (1. dec. 2026, Niels: "de små sække er meget små.. og det er ikke
   helt tydeligt at det er 2 mol ... få skemaet til at spille lidt mere sammen
   med grafikken"):
     * Poserne er store, staar paa bordet mellem vaegten og pilen, og massen af
       1 mol staar paa dem. Over dem staar et skilt, der ser ud som feltet i
       skemaet: "? mol" med gul ramme, mens kortet spoerger, og "2,00 mol" med
       groen ramme bagefter. Foer svaret staar én pose og "× ?".
     * Filmen (REGELSAET 72): svaret flyver fra kortet ned i skemaet, derfra
       flytter poserne sig én ad gangen, og vaegten taeller med. Foerst bagefter
       kommer linjen paa arket og forklaringen paa kortet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var Tg = NK.Tegn;
    var Tj = NK.Tjek;
    function lex(v, px) { return v + " " + Math.round(px) + "px Lexend, 'Segoe UI', sans-serif"; }

    function vejData(id) {
        for (var i = 0; i < D.VEJ.length; i++) if (D.VEJ[i].id === id) return D.VEJ[i];
        return D.VEJ[0];
    }

    function SimVej() {
        var mig = this;
        this.navn = "vej";
        this.L = new NK.Laerred(NK.el("vej-laerred"));
        this.e = { skort: NK.el("vej-skort"), ark: NK.el("vej-ark") };
        this.tid = 0;
        this.linjer = [];
        this.skema = new NK.Skema({
            vaert: NK.el("vej-felter"), navn: "vej",
            kald: { klik: function () { mig.opgaver.spaer(); } }
        });
        this.skema.iKort = true;
        this.koblMus();
        this.e.igen = NK.el("vej-igen");
        this.e.igen.addEventListener("click", function () { mig.seIgen(); });
        this.opgaver = new NK.VejOpgaver(this);
        this.opgaver.start();
    }

    var P = SimVej.prototype;

    /* ----- Opgavens tal ------------------------------------------------------------
       o: { vej (D.VEJ-id), n (stofmaengden af det kendte stof) } */
    P.kontekst = function (o) {
        var v = vejData(o.vej), r = D.reaktion(v.r), stK = D.stof(v.kendt), stS = D.stof(v.soegt);
        var jK = D.plads(r, v.kendt), jS = D.plads(r, v.soegt), kK = r.led[jK].k, kS = r.led[jS].k;
        var m = Math.round(o.n * stK.M) / 100;
        var nK = m / stK.Mv, nS = nK * kS / kK;
        return { o: o, v: v, r: r, stK: stK, stS: stS, jK: jK, jS: jS, kK: kK, kS: kS, m: m, nK: nK, nS: nS, mS: nS * stS.Mv };
    };

    /* Teksterne for en anden opgave end den, der er i gang (maalingen af kortet) */
    P.medOpgave = function (o, f) {
        var gemt = this.x;
        this.x = this.kontekst(o);
        try { f(); } finally { this.x = gemt; }
    };

    P.traekN = function (liste, sidst) {
        var andre = liste.filter(function (x) { return x !== sidst; });
        return NK.tilfaeldig(andre.length ? andre : liste);
    };

    function variant(v, x) {
        if (!v || typeof v === "string") return v || "";
        var een = x.kK === 1 && x.kS === 1;
        if (v.ellers !== undefined) return een ? v.een : v.ellers;
        if (een && v.een !== undefined) return v.een;
        return x.kK === x.kS ? v.lige : v.ulige;
    }

    P.fyld = function (s) {
        var x = this.x;
        var tab = {
            K: x.stK.navn, S: x.stS.navn, Kf: x.stK.formel, Sf: x.stS.formel,
            m: D.tekstMasse(x.m), MK: D.tekstMolar(x.stK), MS: D.tekstMolar(x.stS),
            nK: D.tekstN(x.nK), nS: D.tekstN(x.nS), mS: D.tekstMasse(x.mS), kK: x.kK, kS: x.kS
        };
        return String(variant(s, x)).replace(/\{(\w+)\}/g, function (m, k) { return tab[k] !== undefined ? String(tab[k]) : m; });
    };

    /* Trinets tekster med tallene sat ind */
    P.tekster = function (t) {
        var mig = this, base = D.VEJ_TEKST[t.felt] || {};
        return {
            spm: this.fyld(t.spm || base.spm || ""),
            tekst: t.tekst ? this.fyld(t.tekst) : "",
            hint: (t.hint || base.hint || []).map(function (h) { return mig.fyld(h); }),
            slut: this.fyld(t.slut || base.slut || "")
        };
    };

    /* ----- Felterne --------------------------------------------------------------------- */
    P.celleId = function (felt) {
        var x = this.x;
        if (felt === "nK") return x.jK + "_n";
        if (felt === "nS") return x.jS + "_n";
        if (felt === "mS") return x.jS + "_m";
        return null;
    };

    P.venstre = function (felt) {
        var x = this.x;
        return (felt === "mS" ? "m" : "n") + "(" + (felt === "nK" ? x.stK.formel : x.stS.formel) + ")";
    };

    P.enhed = function (felt) { return felt === "mS" ? "g" : "mol"; };

    P.feltNavn = function (felt) {
        var x = this.x;
        return (felt === "mS" ? "Massen af " : "Stofmængden af ") + (felt === "nK" ? x.stK.navn : x.stS.navn);
    };

    P.vaerdi = function (felt) {
        var x = this.x;
        return felt === "nK" ? x.nK : (felt === "nS" ? x.nS : x.mS);
    };

    P.svarLinje = function (felt) {
        var v = this.vaerdi(felt);
        return NK.html(this.venstre(felt)) + " = " + (felt === "mS" ? D.tekstMasse(v) : D.tekstN(v)) + " " + this.enhed(felt);
    };

    /* Tallet, eleven har skrevet, med beskeder, der kender fejlene (js/tjek.js) */
    P.tjekTal = function (felt, raa) {
        var x = this.x;
        if (felt === "nK") return Tj.nFraM(raa, { st: x.stK, m: x.m, k: x.kK });
        if (felt === "nS") return Tj.nFraForhold(raa, { st: x.stS, kilde: x.stK, nKilde: x.nK, kj: x.kS, kk: x.kK, mKilde: x.m, andre: [] });
        return Tj.mFraN(raa, { st: x.stS, n: x.nS, k: x.kS, kilde: x.stK, mKilde: x.m, nKilde: x.nK, kj: x.kS, kk: x.kK });
    };

    /* Typiske forkerte tal til maalingen af kortet: beskederne, de giver */
    P.fejlProever = function (felt) {
        var x = this.x, MK = x.stK.Mv, MS = x.stS.Mv, v;
        if (felt === "nK") v = [x.m * MK, MK / x.m, x.m, x.nK * 10, x.nK * 1.04, 7.77];
        else if (felt === "nS") v = [x.nK * x.kK / x.kS, x.nK, x.m * x.kS / x.kK, x.m, x.nK * x.kS, x.nK / x.kK, x.kS, x.nS * 10, x.nS * 1.04, 7.77];
        else v = [x.nS / MS, MS / x.nS, x.m * x.kS / x.kK, x.nS * MK, x.m, x.mS * x.kS, x.nS, x.mS * 10, x.mS * 1.04, 7.77];
        var mig = this, ud = [];
        v.forEach(function (tal) {
            var r = mig.tjekTal(felt, String(Math.round(tal * 1000) / 1000).replace(".", ","));
            if (!r.ok && r.besked) {
                var h = Tj.htmlBesked(r.besked);
                if (ud.indexOf(h) < 0) ud.push(h);
            }
        });
        return ud;
    };

    /* ----- Opgaven ------------------------------------------------------------------------ */
    P.nyOpgave = function (o, fremme) {
        var x = this.x = this.kontekst(o), v = x.v;
        var givet = {};
        givet[v.kendt] = x.m;
        this.opg = NK.Skema.lavOpgave({
            r: x.r, givet: givet, kilde: v.kendt, visM: [v.kendt, v.soegt],
            spoerg: [[v.kendt, "n"], [v.soegt, "n"], [v.soegt, "m"]]
        });
        this.skema.spm = null;
        this.skema.fremhaev = null;
        this.skema.saet(this.opg);
        this.jK = x.jK;
        this.jS = x.jS;
        this.a = { fase: 0, t: 0 };
        this.visHoejre = 0;
        this.visVenstre = x.m;
        this.linjer = [];
        this.overgang = o.trin && o.trin[0] && o.trin[0].felt === "reaktion";
        this.film = null;
        this.demo = null;
        this.gemFlyver();
        if (fremme) {
            var mig = this;
            ["nK", "nS", "mS"].forEach(function (f) { mig.loes(f, "ok"); });
            this.skema.pile.forEach(function (p) { p.t = 1; });
            this.a = { fase: 3, t: 99 };
            this.visVenstre = 0;
            this.visHoejre = x.mS;
        }
        this.sidsteFelt = null;
        this.layout();
        this.visArk();
    };

    /* Kortet spoerger om feltet: "?" med gul ramme i skemaet og i scenen */
    P.spoerg = function (felt) {
        if (felt && this.film) this.film = null;
        var id = felt ? this.celleId(felt) : null;
        this.skema.fremhaev = null;
        if (felt) {
            /* Trinet om den nye reaktion (REGELSAET 42): poser efter koefficienterne */
            this.demo = felt === "reaktion" ? { nK: this.x.kK, nS: this.x.kS, vist: false } : null;
            this.felt = felt;
        }
        else this.felt = null;
        if (this.skema.spm !== id) {
            this.skema.spm = id;
            this.skema.byg();
        }
        if (this.lay) this.maalPoser();
    };

    /* Hintet lyser det op i skemaet, som feltet regnes af */
    P.fremhaev = function (felt) { this.skema.fremhaev = this.celleId(felt); };

    P.loes = function (felt, maade, udenArk) {
        var id = this.celleId(felt);
        if (!id) return;
        this.skema.loes(id, maade);
        if (!udenArk) { this.linjer.push({ felt: felt, id: id, svar: maade === "svar" }); this.visArk(); }
    };

    P.loest = function (felt) {
        var c = this.opg && this.skema.celle(this.celleId(felt));
        return !!c && (c.status === "ok" || c.status === "svar");
    };

    /* Delene paa bordet dukker op, naar de bruges (REGELSAET 13) */
    P.synlig = function (del) {
        if (this.opgaver.erFri()) return true;
        if (del === "pil") return this.overgang || (this.loest("nK") && this.filmFelt() !== "nK");
        if (del === "hoejre") return this.loest("nS") && this.filmFelt() !== "nS";
        return true;
    };

    /* ----- Arket med beregningen ------------------------------------------------------------ */
    P.visArk = function () {
        var e = this.e.ark, mig = this, x = this.x;
        if (!e || !x) return;
        var h;
        if (!this.linjer.length) h = '<p class="va-tom">Beregningen</p>';
        else {
            h = this.linjer.map(function (l) {
                var navn = l.felt === "mS" ? "Massen af " + x.stS.navn : "Stofmængden af " + (l.felt === "nK" ? x.stK.navn : x.stS.navn);
                /* Bliver linjen for lang, brydes den foer et lighedstegn (REGELSAET 50) */
                var regn = mig.skema.regnHTML(l.id).split(" = ").map(function (d, i) { return '<span class="va-led">' + (i ? "= " : "") + d + "</span>"; }).join(" ");
                return '<div class="va-linje' + (l.svar ? " svar" : "") + '"><div class="va-navn">' + NK.html(navn) + '</div><div class="va-regn">' + regn + "</div></div>";
            }).join("");
        }
        if (h !== this._ark) {
            e.innerHTML = h;
            this._ark = h;
        }
        e.classList.toggle("tom", !this.linjer.length);
        this.passArk();
    };

    /* Er arket lavt, bliver skriften lidt mindre, saa alle linjer kan ses (REGELSAET 50) */
    P.passArk = function () {
        var e = this.e.ark;
        if (!e || e.hidden || !this.arkPx) return;
        var px = this.arkPx;
        e.style.fontSize = px + "px";
        while (px > 10.5 && e.scrollHeight > e.clientHeight + 1) { px -= 0.5; e.style.fontSize = px + "px"; }
    };

    /* ----- Kortets plads -------------------------------------------------------------------
       Kortet staar under raekken (top 46 px). Pladsen er det hoejeste, kortet
       kan blive paa fanen, maalt i en usynlig kopi (REGELSAET 4). */
    P.zoneNoegle = function () {
        var e = this.e.skort;
        return e.parentNode.clientWidth + "x" + window.innerHeight + (document.fonts && document.fonts.status === "loaded" ? "f" : "");
    };

    P.kortZone = function () {
        var e = this.e.skort;
        var top = e.offsetTop || 46;
        if (!e.parentNode || !e.parentNode.clientWidth) return top + 170;
        var noegle = this.zoneNoegle();
        if (this.zone && this.zoneN === noegle) return top + this.zone;
        var kopi = e.cloneNode(true);
        kopi.removeAttribute("id");
        Array.prototype.forEach.call(kopi.querySelectorAll("[id]"), function (y) { y.removeAttribute("id"); });
        kopi.hidden = false;
        kopi.style.visibility = "hidden";
        kopi.style.pointerEvents = "none";
        kopi.classList.remove("blink");
        e.parentNode.appendChild(kopi);
        var h = this.opgaver.maalZone(kopi);
        kopi.parentNode.removeChild(kopi);
        this.zone = Math.max(90, Math.ceil(h) + 2);
        this.zoneN = noegle;
        return top + this.zone;
    };

    P.kortSkiftet = function () { };

    /* ----- Layout ---------------------------------------------------------------------------- */
    P.tilpas = function () {
        if (this.L.tilpas() || !this.lay || (this.zoneN && this.zoneN !== this.zoneNoegle())) this.layout();
    };

    P.layout = function () {
        var W = this.L.b, H = this.L.h;
        if (!this.opg || W < 10) return;
        var lay = { W: W, H: H };
        var top = this.kortZone() + 10;
        lay.bordY = Math.round(H - NK.klamp(H * 0.06, 34, 44));
        /* Scenen staar samlet i midten (REGELSAET 32) */
        var maxB = Math.min(W - 24, 1340), x0 = Math.round((W - maxB) / 2);
        lay.x0 = x0;
        lay.maxB = maxB;
        var fri = lay.bordY - top;
        var tH = Math.round(NK.klamp(fri * 0.46, 165, 400));
        /* Arket med beregningen til hoejre for skemaet; paa en smal skaerm er der ikke plads */
        lay.smal = W < 900;
        var aB = lay.smal ? 0 : Math.round(NK.klamp(maxB * 0.34, 300, 470));
        var tB = maxB - (aB ? aB + 14 : 0);
        lay.tavle = { x: x0, y: top, b: tB, h: tH };
        lay.ark = aB ? { x: x0 + tB + 14, y: top, b: aB, h: tH } : null;
        var ind = NK.klamp(tB * 0.03, 8, 22);
        this.skema.layout({ x: x0 + ind, y: top + ind * 0.6, b: tB - 2 * ind, h: tH - ind * 1.2 }, this.L.ctx);
        var ea = this.e.ark;
        if (ea) {
            ea.hidden = !lay.ark;
            if (lay.ark) {
                ea.style.left = lay.ark.x + "px";
                ea.style.top = lay.ark.y + "px";
                ea.style.width = lay.ark.b + "px";
                ea.style.height = lay.ark.h + "px";
                this.arkPx = Math.round(NK.klamp(aB / 27, 13, 16.5));
                this.passArk();
            }
        }
        /* Vaegtene og krukkerne paa bordet */
        var zoneTop = top + tH + 16;
        var A = lay.bordY - zoneTop;
        var vb = NK.klamp(Math.min(maxB * 0.15, A * 0.95), 90, 240);
        var vh = Tg.vaegtHoejde(vb);
        var jh = NK.klamp(Math.min(vb * 0.66, A * 0.66), 54, 140);
        var jb = Tg.krukkeBredde(jh);
        lay.vb = vb;
        lay.vh = vh;
        lay.jh = jh;
        lay.jb = jb;
        lay.krukkeV = { x: x0 + 8 + jb / 2, y: lay.bordY };
        lay.vaegtV = { x: lay.krukkeV.x + jb / 2 + 12 + vb / 2, y: lay.bordY };
        lay.krukkeH = { x: x0 + maxB - 8 - jb / 2, y: lay.bordY };
        lay.vaegtH = { x: lay.krukkeH.x - jb / 2 - 12 - vb / 2, y: lay.bordY };
        var sk = NK.Sprites.MAAL.vaegt, k = vb / sk.b;
        lay.skaalY = lay.bordY - sk.bund * k + sk.skaalY * k;
        lay.A = A;
        lay.zoneTop = zoneTop;
        /* Reaktionspilen midt mellem vaegtene og en gruppe poser paa hver side af den */
        var mid = (lay.vaegtV.x + lay.vaegtH.x) / 2;
        var halv = NK.klamp(maxB * 0.06, 44, 84);
        lay.pilX0 = mid - halv;
        lay.pilX1 = mid + halv;
        lay.gV0 = lay.vaegtV.x + vb / 2 + 10;
        lay.gV1 = lay.pilX0 - 12;
        lay.gH0 = lay.pilX1 + 12;
        lay.gH1 = lay.vaegtH.x - vb / 2 - 10;
        lay.gVx = (lay.gV0 + lay.gV1) / 2;
        lay.gHx = (lay.gH0 + lay.gH1) / 2;
        /* Den stiplede plads for vaegten til hoejre og krukken */
        var hp = Math.max(vh, jh) + 26;
        lay.hoejrePlads = { x: lay.vaegtH.x - vb / 2 - 8, y: lay.bordY - hp, b: lay.krukkeH.x + jb / 2 + 8 - (lay.vaegtH.x - vb / 2 - 8), h: hp - 6 };
        this.lay = lay;
        if (this.e.igen) {
            this.e.igen.style.left = Math.round(mid) + "px";
            this.e.igen.style.top = Math.round(lay.bordY + 4) + "px";
        }
        this.maalPoser();
        this.saetAnker("skema", lay.tavle.x, lay.tavle.y, lay.tavle.b, tH);
        this.saetAnker("vaegte", x0, zoneTop, maxB, lay.bordY - zoneTop + 10);
    };

    P.saetAnker = function (id, x, y, b, h) {
        var e = NK.el("vej-anker-" + id);
        if (!e) return;
        e.style.left = Math.round(x) + "px";
        e.style.top = Math.round(y) + "px";
        e.style.width = Math.round(Math.max(1, b)) + "px";
        e.style.height = Math.round(Math.max(1, h)) + "px";
    };

    /* ----- Poserne ------------------------------------------------------------------------------
       Antallet i hver gruppe, og den stoerste pose, der er plads til */
    P.antal = function () {
        var d = this.demo;
        return d ? { nK: d.nK, nS: d.nS } : { nK: this.opg.n[this.jK], nS: this.opg.n[this.jS] };
    };

    P.maalPoser = function () {
        var lay = this.lay;
        if (!lay || !this.opg) return;
        var a = this.antal(), flest = Math.max(2, Math.ceil(a.nK - 0.01), Math.ceil(a.nS - 0.01));
        lay.pose = NK.klamp(Math.min(lay.A - 64, (lay.gV1 - lay.gV0) / (flest * 0.96)), 30, 160);
        lay.skiltY = lay.bordY - lay.pose - 24;
        lay.pilY = lay.bordY - lay.pose * 0.5;
    };

    P.pladser = function (n, cx) {
        return Tg.posePladser(n, cx, this.lay.bordY - 1, this.lay.pose, 12);
    };

    /* ----- Filmen efter et rigtigt svar (REGELSAET 72) ---------------------------------------------
       1. svaret flyver fra kortet ned i feltet i skemaet (FLYV sekunder)
       2. poserne flytter sig, én (eller ét saet) ad gangen
       3. linjen kommer paa arket, og kortet faar forklaringen og Næste */
    var FLYV = 0.85, VENT = 0.35;

    P.filmFelt = function () { return this.film ? this.film.felt : null; };

    /* Saettene i pilen: koefficienterne forkortet, fx 4 : 2 bliver 2 ind og 1 ud */
    P.saet = function () {
        var x = this.x, g = NK.gcd(x.kK, x.kS), k = x.kK / g, s = x.kS / g, n = this.antal();
        var ind = this.pladser(n.nK, 0).length;
        return { k: k, s: s, antal: Math.max(1, Math.ceil(ind / k)) };
    };

    P.startFilm = function (felt, maade) {
        var f = { felt: felt, maade: maade, t: 0, landet: false }, n = this.antal();
        if (felt === "nK") f.trin = this.pladser(n.nK, 0).length;
        else if (felt === "mS") f.trin = this.pladser(n.nS, 0).length;
        else f.trin = this.saet().antal;
        f.takt = felt === "nS" || felt === "reaktion" ? Math.min(1.25, 3.4 / f.trin) : Math.min(0.85, 2.8 / f.trin);
        f.start = FLYV + VENT;
        f.slut = f.start + f.trin * f.takt + 0.7;
        this.film = f;
        this.sendFlyver(felt, maade);
    };

    /* Se igen: den sidste film én gang til. Svaret staar der allerede */
    P.seIgen = function () {
        var t = this.opgaver.trin();
        if (this.film || this.opgaver.tilstand !== "bliv" || !t) return;
        if (t.felt === "nK") this.visVenstre = this.x.m;
        if (t.felt === "mS") this.visHoejre = 0;
        if (this.demo) this.demo.vist = false;
        this.startFilm(t.felt, "ok");
        this.gemFlyver();
        this.film.landet = true;
        this.film.igen = true;
        this.film.t = FLYV;
    };

    /* Klik eller Enter: direkte til slutningen */
    P.slutFilm = function () {
        var f = this.film;
        if (!f) return;
        if (f.igen) {
            this.film = null;
            if (f.felt === "nK") this.visVenstre = 0;
            if (f.felt === "mS") this.visHoejre = this.x.mS;
            if (this.demo) this.demo.vist = true;
            return;
        }
        this.land();
        this.gemFlyver();
        this.film = null;
        if (f.felt === "nK") { this.a = { fase: 1, t: 9 }; this.visVenstre = 0; }
        if (f.felt === "nS") this.a = { fase: 2, t: 9 };
        if (f.felt === "mS") { this.a = { fase: 3, t: 9 }; this.visHoejre = this.x.mS; }
        if (f.felt === "reaktion" && this.demo) this.demo.vist = true;
        else this.linjer.push({ felt: f.felt, id: this.celleId(f.felt), svar: f.maade === "svar" });
        this.visArk();
        this.opgaver.filmSlut();
    };

    /* Svaret er naaet ned i skemaet */
    P.land = function () {
        var f = this.film;
        if (!f || f.landet) return;
        f.landet = true;
        this.skema.spm = null;
        if (f.felt !== "reaktion") this.loes(f.felt, f.maade, true);
        this.felt = null;
        this.gemFlyver();
    };

    /* Svaret som en lille brik: fra det groenne svar i kortet til feltet */
    P.sendFlyver = function (felt, maade) {
        var e = NK.el("vej-flyver"), scene = this.L.canvas.parentNode.getBoundingClientRect();
        this.flyv = null;
        if (!e || !scene.width) return;
        var fra = document.querySelector("#vej-ind .sk-knap.rigtig, #vej-ind .sk-knap.svar-vist, #vej-ind .kt-felt.ok, #vej-ind .kt-felt.svar");
        if (!fra) return;
        e.textContent = felt === "reaktion" ? this.x.kS + " mol" : (felt === "mS" ? D.tekstMasse(this.x.mS) + " g" : D.tekstN(this.vaerdi(felt)) + " mol");
        e.className = "vej-flyver" + (maade === "svar" ? " svar" : "");
        e.hidden = false;
        var z = window.NK_SKALA || 1, r = fra.getBoundingClientRect(), til;
        if (felt === "reaktion") til = { x: this.lay.gHx, y: this.lay.skiltY };
        else { var c = this.skema.feltRekt(this.celleId(felt)); til = { x: c.cx, y: c.cy }; }
        this.flyv = { felt: felt, b: e.offsetWidth, h: e.offsetHeight, x0: (r.left + r.width / 2 - scene.left) / z, y0: (r.top + r.height / 2 - scene.top) / z, x1: til.x, y1: til.y };
        this.flytFlyver(0);
    };

    P.flytFlyver = function (t) {
        var f = this.flyv, e = NK.el("vej-flyver");
        if (!f || !e) return;
        if (f.felt !== "reaktion") { var c = this.skema.feltRekt(this.celleId(f.felt)); f.x1 = c.cx; f.y1 = c.cy; }
        else { f.x1 = this.lay.gHx; f.y1 = this.lay.skiltY; }
        var u = NK.blod(NK.klamp(t, 0, 1));
        e.style.transform = "translate(" + Math.round(NK.lerp(f.x0, f.x1, u) - f.b / 2) + "px," + Math.round(NK.lerp(f.y0, f.y1, u) - f.h / 2) + "px)";
    };

    P.gemFlyver = function () {
        var e = NK.el("vej-flyver");
        if (e) e.hidden = true;
        this.flyv = null;
    };

    /* Hvor langt er bevaegelse nr. i (0-1)? */
    P.filmTrin = function (i, dur) {
        var f = this.film;
        return f ? NK.klamp((f.t - f.start - i * f.takt) / dur, 0, 1) : 1;
    };

    /* ----- Tegneloekken ------------------------------------------------------------------------ */
    P.opdater = function (dt) {
        this.tid += dt;
        this.skema.opdater(dt);
        this.opdaterScene(dt);
    };

    P.opdaterScene = function (dt) {
        var f = this.film, mig = this;
        if (this.a) this.a.t += dt;
        var ig = this.e.igen, vis = !f && this.opgaver.tilstand === "bliv";
        if (ig.hidden === vis) ig.hidden = !vis;
        if (!f) return;
        f.t += dt;
        if (!f.landet) {
            this.flytFlyver(f.t / FLYV);
            if (f.t >= FLYV) this.land();
        }
        /* Vaegtene taeller med, naar en pose fyldes eller toemmes */
        var andele = function (n) { return mig.pladser(n, 0).map(function (p) { return p.andel; }); };
        if (f.felt === "nK") {
            var ud = 0;
            andele(this.antal().nK).forEach(function (w, i) { ud += w * mig.filmTrin(i, 0.4); });
            this.visVenstre = Math.max(0, this.x.m - ud * this.x.stK.Mv);
            if (this.visVenstre < 0.005) this.visVenstre = 0;
        } else if (f.felt === "mS") {
            var ind = 0;
            andele(this.antal().nS).forEach(function (w, i) { ind += w * NK.klamp((mig.filmTrin(i, 0.75) - 0.6) / 0.4, 0, 1); });
            this.visHoejre = Math.min(this.x.mS, ind * this.x.stS.Mv);
        }
        if (f.t >= f.slut) this.slutFilm();
    };

    function bue(p0, p1, t, hoejde) {
        var u = NK.blod(t);
        return { x: NK.lerp(p0.x, p1.x, u), y: NK.lerp(p0.y, p1.y, u) - Math.sin(u * Math.PI) * hoejde };
    }

    /* En stiplet plads med navnet, til tingen bruges (REGELSAET 13) */
    P.tegnPlads = function (ctx, R, navn) {
        ctx.save();
        NK.rundtRekt(ctx, R.x, R.y, R.b, R.h, 12);
        ctx.setLineDash([7, 6]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#4a4f5e";
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = lex("400", NK.klamp(R.b / 16, 13, 16));
        ctx.fillStyle = "#8f97a3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(navn, R.x + R.b / 2, R.y + R.h / 2);
        ctx.restore();
    };

    /* Skiltet over poserne ser ud som feltet i skemaet: "? mol" med gul ramme,
       mens kortet spoerger, og "2,00 mol" med groen ramme bagefter */
    P.tegnSkilt = function (ctx, x, y, tekst, spm) {
        ctx.save();
        ctx.font = lex("600", 18);
        var b = ctx.measureText(tekst).width + 30, h = 32;
        NK.rundtRekt(ctx, x - b / 2, y - h / 2, b, h, 8);
        ctx.fillStyle = spm ? "#fff8e1" : "#e7f6ee";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = spm ? "#e0a91a" : "#3fae72";
        ctx.stroke();
        ctx.fillStyle = spm ? "#8a6510" : "#1f6e45";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, x, y + 1);
        ctx.restore();
    };

    /* Foer svaret: én pose med 1 mol og "× ?" */
    P.tegnGange = function (ctx, cx, st, gramPrMol) {
        var lay = this.lay, s = lay.pose, skrift = NK.klamp(s * 0.36, 20, 38);
        var x = cx - skrift * 0.8;
        Tg.pose(ctx, x, lay.bordY - 1, s, st, { masse: gramPrMol });
        ctx.save();
        ctx.font = lex("600", skrift);
        ctx.fillStyle = "#f2c53d";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("× ?", x + s * 0.5 + 6, lay.bordY - s * 0.45);
        ctx.restore();
    };

    P.tegn = function () {
        var ctx = this.L.ctx, lay = this.lay;
        if (!lay || !this.opg) return;
        var x = this.x, stK = x.stK, stS = x.stS, f = this.film, felt = this.felt;
        Tg.rum(ctx, lay.W, lay.H, lay.bordY + 6);
        Tg.tavle(ctx, lay.tavle);
        this.skema.tegn(ctx, this.tid);
        Tg.bord(ctx, 0, lay.W, lay.bordY, lay.H);

        /* Det kendte stof: krukken og vaegten til venstre. Bunken er det, der er tilbage */
        Tg.krukke(ctx, lay.krukkeV.x, lay.krukkeV.y, lay.jh, stK, {});
        var vV = Tg.vaegt(ctx, lay.vaegtV.x, lay.vaegtV.y, lay.vb, Tg.gram(this.visVenstre), {});
        var bb = vV.b * 0.72, bh = NK.klamp(lay.vb * 0.22, 18, 42);
        Tg.bunke(ctx, vV.x, vV.y, bb, stK, x.m ? this.visVenstre / x.m : 0, bh, 3);

        /* Reaktionspilen med koefficienterne */
        if (this.synlig("pil")) {
            var lys = f && (f.felt === "nS" || f.felt === "reaktion") && f.t > f.start ? 0.7 : 0;
            var lK = x.r.led[x.jK], lS = x.r.led[x.jS];
            Tg.reaktionsPil(ctx, lay.pilX0, lay.pilX1, lay.pilY, (lK.k > 1 ? lK.k + " " : "") + stK.formel + " ⟶ " + (lS.k > 1 ? lS.k + " " : "") + stS.formel, { lys: lys });
        }

        /* Det soegte stof: vaegten til hoejre, eller en stiplet plads */
        var vH = null;
        if (this.synlig("hoejre")) {
            Tg.krukke(ctx, lay.krukkeH.x, lay.krukkeH.y, lay.jh, stS, { fyld: 0.3 });
            vH = Tg.vaegt(ctx, lay.vaegtH.x, lay.vaegtH.y, lay.vb, felt === "mS" ? "? g" : Tg.gram(this.visHoejre), { lys: f && f.felt === "mS" ? 0.6 : 0 });
            Tg.bunke(ctx, vH.x, vH.y, bb, stS, x.mS ? this.visHoejre / x.mS : 0, bh, 5);
        } else {
            this.tegnPlads(ctx, lay.hoejrePlads, "Vægten til " + stS.navn);
        }
        this.tegnPoser(ctx, vV, vH, stK, stS);
    };

    /* Poserne i de to grupper, skiltene over dem, og filmen */
    P.tegnPoser = function (ctx, vV, vH, stK, stS) {
        var lay = this.lay, s = lay.pose, mig = this, f = this.film, felt = this.felt, n = this.antal(), d = this.demo;
        var ff = this.filmFelt(), landet = !f || f.landet;
        var gK = NK.komma(stK.M) + " g", gS = NK.komma(stS.M) + " g";
        var fraV = this.pladser(n.nK, lay.gVx), fraH = this.pladser(n.nS, lay.gHx);
        var pil0 = { x: lay.pilX0 + 8, y: lay.pilY + s * 0.2 }, pil1 = { x: lay.pilX1 - 8, y: lay.pilY + s * 0.2 };
        var svag = "rgba(170, 178, 192, 0.5)";
        function masse(g, st, p) { return p.andel >= 1 ? g : D.tekstMasse(p.andel * st.Mv) + " g"; }

        /* ----- Venstre gruppe: det kendte stof ----- */
        var harK = d || this.loest("nK");
        if (felt === "nK" || (ff === "nK" && !landet)) {
            this.tegnGange(ctx, lay.gVx, stK, gK);
            this.tegnSkilt(ctx, lay.gVx, lay.skiltY, "? mol", true);
        } else if (ff === "nK") {
            /* Vaegten toemmes: én pose fyldes ad gangen */
            fraV.forEach(function (p, i) {
                var t = mig.filmTrin(i, 0.75);
                if (t <= 0) { Tg.pose(ctx, p.x, p.y, s, stK, { andel: p.andel, omrids: svag }); return; }
                var q = bue({ x: vV.x, y: vV.y }, p, t, s * 0.35);
                Tg.pose(ctx, q.x, q.y, s * (0.35 + 0.65 * NK.blod(t)), stK, { andel: p.andel, masse: masse(gK, stK, p) });
            });
            this.tegnSkilt(ctx, lay.gVx, lay.skiltY, D.tekstN(n.nK) + " mol", false);
        } else if (harK) {
            var sv = this.saet(), gaar = ff === "nS" || ff === "reaktion";
            var vaek = (d && d.vist) || (!d && this.loest("nS") && !gaar);
            fraV.forEach(function (p, i) {
                var t = gaar ? mig.filmTrin(Math.floor(i / sv.k), 0.6) : 0;
                if (gaar) vaek = false;
                if (vaek || t > 0) Tg.pose(ctx, p.x, p.y, s, stK, { andel: p.andel, omrids: svag });
                if (vaek || t >= 1) return;
                var q = bue(p, pil0, t, s * 0.2);
                Tg.pose(ctx, q.x, q.y, s * (1 - 0.45 * t), stK, { andel: p.andel, masse: masse(gK, stK, p), alfa: 1 - NK.klamp((t - 0.75) / 0.25, 0, 1) });
            });
            this.tegnSkilt(ctx, lay.gVx, lay.skiltY, (d ? String(n.nK) : D.tekstN(n.nK)) + " mol", false);
        }

        /* ----- Hoejre gruppe: det soegte stof ----- */
        var spmS = felt === "nS" || felt === "reaktion" || ((ff === "nS" || ff === "reaktion") && !landet);
        if (spmS) {
            this.tegnGange(ctx, lay.gHx, stS, d ? "" : gS);
            this.tegnSkilt(ctx, lay.gHx, lay.skiltY, "? mol", true);
            return;
        }
        var harS = (d && d.vist) || this.loest("nS") || ff === "nS" || ff === "reaktion";
        if (!harS) return;
        if (ff === "nS" || ff === "reaktion") {
            var sv2 = this.saet();
            fraH.forEach(function (p, i) {
                var t = NK.klamp((mig.filmTrin(Math.floor(i / sv2.s), 1.2) - 0.45) / 0.55, 0, 1);
                if (t <= 0) return;
                var q = bue(pil1, p, t, s * 0.2);
                Tg.pose(ctx, q.x, q.y, s * (0.5 + 0.5 * t), stS, { andel: p.andel, masse: masse(gS, stS, p), alfa: NK.klamp(t * 3, 0, 1) });
            });
        } else if (ff === "mS" && vH) {
            /* Poserne toemmes paa vaegten én ad gangen */
            fraH.forEach(function (p, i) {
                var t = landet ? mig.filmTrin(i, 0.75) : 0;
                if (t > 0) Tg.pose(ctx, p.x, p.y, s, stS, { andel: p.andel, omrids: svag });
                if (t >= 1) return;
                var q = bue(p, { x: vH.x, y: vH.y }, t, s * 0.35);
                Tg.pose(ctx, q.x, q.y, s * (1 - 0.6 * t), stS, { andel: p.andel, masse: masse(gS, stS, p), alfa: 1 - NK.klamp((t - 0.8) / 0.2, 0, 1) });
            });
        } else {
            var tomt = !d && this.loest("mS");
            fraH.forEach(function (p) {
                Tg.pose(ctx, p.x, p.y, s, stS, tomt ? { andel: p.andel, omrids: svag } : { andel: p.andel, masse: masse(gS, stS, p) });
            });
        }
        this.tegnSkilt(ctx, lay.gHx, lay.skiltY, (d ? String(n.nS) : D.tekstN(n.nS)) + " mol", false);
    };

    /* ----- Musen: scenen er laast, mens kortet spoerger (REGELSAET 15) ----------------------- */
    P.koblMus = function () {
        var mig = this, c = this.L.canvas;
        c.addEventListener("pointermove", function (e) {
            c.style.cursor = mig.opgaver && mig.opgaver.erFri() && mig.overVaegt(mig.L.punkt(e)) ? "pointer" : "default";
        });
        c.addEventListener("click", function (e) {
            var pt = mig.L.punkt(e), O = mig.opgaver;
            if (mig.film) { mig.slutFilm(); return; }
            if (O.erFri()) {
                var v = mig.overVaegt(pt), x = mig.x;
                if (v === "v") O.saetBesked(NK.html(D.tekstMasse(x.m) + " g " + x.stK.navn + ". Den masse står også i skemaet."), "peger");
                else if (v === "h") O.saetBesked(NK.html(mig.loest("mS") ? "Vægten viser den masse, du har regnet ud." : "Vægten er tom, til massen er regnet ud."), "peger");
                return;
            }
            O.spaer();
        });
    };

    P.overVaegt = function (pt) {
        var lay = this.lay;
        if (!lay || !pt || pt.y < lay.skaalY - 40 || pt.y > lay.bordY) return null;
        if (Math.abs(pt.x - lay.vaegtV.x) < lay.vb / 2) return "v";
        if (Math.abs(pt.x - lay.vaegtH.x) < lay.vb / 2) return "h";
        return null;
    };

    P.fokus = function () { this.opgaver.fokus(); };
    P.enter = function () { this.opgaver.enter(); };
    P.nulstil = function () { this.opgaver.forfra(); };

    NK.SimVej = SimVej;
}());
