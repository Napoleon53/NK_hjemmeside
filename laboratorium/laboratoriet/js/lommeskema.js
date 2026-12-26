/* =====================================================================
   lommeskema.js - skemaet paa plastlommen, i panelet (K10)

   En plastlomme med et skema (udstyr.js, typen plastlomme) har et felt
   pr. soejle og raekke, og hvert felt er sin egen beholder (typen
   draabe). Her staar, hvordan skemaet ses i panelet: en tabel med
   draabeflaskernes formler over soejlerne og ud for raekkerne, og i
   hver celle feltets tilstand, som den ER - regnet af draaben og ikke
   af, hvad der er dryppet i den:

       tom        der er intet i feltet
       delvis     kun den ene af de to oploesninger (½)
       forurenet  noget, der ikke er soejlens og raekkens (!)
       intet      begge oploesninger og intet bundfald
       bundfald   begge oploesninger og et bundfald, der kan ses - cellen
                  har en prik i bundfaldets farve, og et flueben, naar
                  reaktionen er skrevet rigtigt i journalen (data-journal)

   Et felt er begge oploesninger, naar draaben ER en blanding af netop de
   to (NK.Vilkaar.blandingsTal, K10) - mindst HVER mL af hver. Et klik paa
   en celle er et klik paa feltet paa bordet (bord.klik): er en
   draabeflaske klar, drypper den dér; ellers vaelges draaben, og luppen
   flyver derhen.

   Som quizzen, tegneserien og regningen er det en ramme: den binder kun
   det, der findes i sidens markup, og den naevner ikke ét af forsoegets
   ord. Ordene staar i forsoegets tekst.js under "lommeskema":

     <div class="kort" id="skema-kort">
         <h2><span>…</span> <span class="taeller" id="lskema-taeller"></span></h2>
         <table class="lommeskema" id="lommeskema" data-lomme="lomme"
                data-journal="reaktioner"></table>
         <div class="knaprad">
             <button class="knap" id="lskema-toer" type="button">…</button>
             <button class="knap" id="lskema-toer-alt" type="button">…</button>
         </div>
     </div>

   De to knapper toerrer den valgte draabe og hele folien af med
   koekkenrullen paa bordet (en genstand med kan.papir), som et slip af
   rullen gør. Side.js bygger rammen, naar siden har tabellen.

   ----- Et skema uden navne (K10, tredje session) -------------------------
   Det frie forsoeg er den anden side af folien: tolv felter, hvor alle
   flaskerne kan blandes frit, og intet staar paa kanten (skema: {
   soejler: 3, raekker: 4, hvide: [2, 3] }). Et felt er saa:

       tom        der er intet i feltet
       enkelt     én oploesning (·) - draaben kan skrives som én flaske
       intet      en blanding og intet bundfald
       bundfald   et bundfald, der kan ses (en prik i dets farve)

   regnet af draaben og flaskerne paa bordet med det samme vilkaar
   (blandingsTal). Raekkerne paa hvidt og sort papir faar forsoegets ord
   for de to (papir: { sort, hvid }), og taelleren er forsoegets frit
   ({dryppet} af {antal}). Er den navngivne lomme skjult (den anden side
   er fremme), viser skemaet den lomme, der ses.

   ----- Hvad der ville ske ----------------------------------------------
   forudsig(felt) er det, der ville vaere i feltet med én draabe af hver
   af de to oploesninger, regnet af verden (NK.Vilkaar.blandPaaPapir) af
   det, der ER i draabeflaskerne nu. Reaktionsskemaet bruger det til at
   taelle felterne med bundfald og til at pege paa et felt, der viser
   noget. Svaret gemmes, til flaskernes indhold aendrer sig.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var V = function () { return NK.Vilkaar; };
    var B = function () { return NK.Beholder; };

    /* Mindst saa mange mL af hver (en draabe er 0,05) */
    var HVER = 0.04;

    function ord(side) {
        var t = side && side.valg && side.valg.tekster;
        return (t && t.lommeskema) || {};
    }

    function udfyld(tekst, v) {
        return String(tekst || "").replace(/\{(\w+)\}/g, function (hele, n) { return v[n] !== undefined ? v[n] : hele; });
    }

    function rgb(f, a) {
        return "rgba(" + Math.round(f.r) + "," + Math.round(f.g) + "," + Math.round(f.b) + "," + (a === undefined ? 1 : a) + ")";
    }

    /* ----- Tilstanden af et felt, regnet af draaben ---------------------- */
    function kilder(felt) {
        var l = felt && felt.iLomme, sk = l && l.spec && l.spec.skema;
        if (!sk || !felt.felt) return null;
        var s = (sk.soejler || [])[felt.felt.soejle], r = (sk.raekker || [])[felt.felt.raekke];
        return s && r ? [s, r] : null;
    }

    /* K10, tredje session: et felt i et skema uden navne - én oploesning
       eller en blanding af flaskerne paa bordet */
    function fritStatus(bord, felt, ud) {
        var bf = V().bundfaldI(B().samlet(felt));
        if (bf.length) { ud.status = "bundfald"; ud.bundfald = bf[0]; return ud; }
        var fl = (bord.liste || []).filter(function (x) {
            return x.kan && x.kan.drypper && x.indhold && (!bord.synlig || bord.synlig(x));
        }).map(function (x) { return x.navn; });
        var bt = fl.length ? V().blandingsTal(felt, fl, bord) : null;
        var n = bt && bt.rest <= 0.01 ? bt.mL.filter(function (x) { return x >= HVER - 1e-9; }).length : 2;
        ud.status = n <= 1 ? "enkelt" : "intet";
        return ud;
    }

    function udenNavne(felt) {
        var l = felt && felt.iLomme, sk = l && l.spec && l.spec.skema;
        return !!(sk && !Array.isArray(sk.soejler) && !Array.isArray(sk.raekker));
    }

    /* { status, mangler: [navne], bundfald: { navn, stof } | null } */
    function status(bord, felt) {
        var ud = { status: "tom", mangler: [], bundfald: null };
        if (!felt || B().volumen(felt) < 1e-6) return ud;
        if (udenNavne(felt)) return fritStatus(bord, felt, ud);
        var k = kilder(felt);
        if (!k) return ud;
        var bt = V().blandingsTal(felt, k, bord);
        if (!bt || bt.rest > 0.01) { ud.status = "forurenet"; return ud; }
        ud.mangler = k.filter(function (n, i) { return bt.mL[i] < HVER - 1e-9; });
        if (ud.mangler.length) { ud.status = "delvis"; return ud; }
        var bf = V().bundfaldI(B().samlet(felt));
        ud.status = bf.length ? "bundfald" : "intet";
        ud.bundfald = bf.length ? bf[0] : null;
        return ud;
    }

    /* Det, der ville vaere i feltet med én draabe af hver - gemt, til det,
       der er i flaskerne, aendrer sig */
    var husk = {};
    function forudsig(bord, felt) {
        var k = kilder(felt);
        if (!k || !bord) return null;
        var draabe = NK.Bord.DRAABE;
        var aftryk = k.map(function (n) {
            var g = bord.g[n];
            if (!g || !g.indhold) return n + "-";
            var o = B().samlet(g);
            return n + ":" + Object.keys(o.n).sort().map(function (x) { return x + Math.round(o.n[x] / Math.max(o.V, 1e-9) * 1000); }).join(",");
        }).join("|");
        if (husk[felt.navn] && husk[felt.navn].aftryk === aftryk) return husk[felt.navn].o;
        var o = V().blandPaaPapir(bord, k, draabe);
        husk[felt.navn] = { aftryk: aftryk, o: o };
        return o;
    }

    /* Felterne i lommen, i skemaets raekkefoelge (raekke for raekke) */
    function felter(bord, lomme) {
        if (!bord || !lomme || !bord.felterI) return [];
        return bord.felterI(lomme).slice().sort(function (a, b) {
            return a.felt.raekke - b.felt.raekke || a.felt.soejle - b.felt.soejle;
        });
    }

    /* ----- Rammen ------------------------------------------------------ */
    var L = function (side) {
        this.side = side || null;
        this.tabel = NK.el("lommeskema");
        this.lommeNavn = this.tabel.dataset.lomme || null;
        this.journal = this.tabel.dataset.journal || null;
        this.bygget = null;
        var mig = this;
        var toer = NK.el("lskema-toer"), alt = NK.el("lskema-toer-alt");
        if (toer) toer.addEventListener("click", function () { mig.toer(false); });
        if (alt) alt.addEventListener("click", function () { mig.toer(true); });
        this.vis();
    };

    var P = L.prototype;

    P.bord = function () { return this.side && this.side.bord ? this.side.bord() : null; };

    P.lomme = function () {
        var b = this.bord();
        if (!b) return null;
        var n = this.lommeNavn && b.g[this.lommeNavn];
        /* K10, tredje session: er den navngivne skjult, er det den lomme,
           der ses (den anden side af folien) */
        if (n && !n.skjult) return n;
        var ud = null;
        (b.liste || []).forEach(function (x) { if (!ud && x.kan && x.kan.lomme && !x.skjult) ud = x; });
        return ud || n || null;
    };

    P.felter = function () { return felter(this.bord(), this.lomme()); };

    P.loest = function (felt) {
        var j = this.journal && NK.Journal ? NK.Journal.find(this.journal) : null;
        return !!(j && j.rigtig(felt.navn) === true);
    };

    /* Et kort aftryk, saa panelet tegnes om, naar et felt skifter
       tilstand - ogsaa naar ingen draabe er valgt (side.js) */
    P.signatur = function () {
        var b = this.bord(), mig = this;
        if (!b) return "";
        return this.felter().map(function (f) {
            var s = status(b, f);
            return s.status.charAt(0) + (s.bundfald ? s.bundfald.navn : "") + (mig.loest(f) ? "L" : "") + (b.valgt === f.navn ? "V" : "");
        }).join(",");
    };

    P.byg = function () {
        var b = this.bord(), l = this.lomme(), mig = this;
        var fl = this.felter();
        this.bygget = l;
        this.tabel.innerHTML = "";
        if (!l || !fl.length) return;
        var tekster = b.lommeTekster ? b.lommeTekster(l) : { soejler: [], raekker: [] };
        var soejler = l.type.soejler, raekker = l.type.raekker;
        /* K10, tredje session: raekkerne i et skema uden navne hedder
           deres papir (forsoegets ord), naar nogle af dem er hvide */
        var hvide = (l.spec && l.spec.skema && l.spec.skema.hvide) || [], t = ord(this.side);
        if (!tekster.raekker.length && hvide.length && t.papir) {
            tekster = { soejler: tekster.soejler, raekker: [] };
            for (var h = 0; h < raekker; h++) tekster.raekker.push(hvide.indexOf(h) >= 0 ? (t.papir.hvid || "") : (t.papir.sort || ""));
        }
        var hoved = document.createElement("thead"), tr = document.createElement("tr");
        tr.appendChild(document.createElement("th"));
        for (var s = 0; s < soejler; s++) {
            var th = document.createElement("th");
            th.scope = "col";
            th.textContent = tekster.soejler[s] || "";
            tr.appendChild(th);
        }
        hoved.appendChild(tr);
        this.tabel.appendChild(hoved);
        var krop = document.createElement("tbody");
        for (var r = 0; r < raekker; r++) {
            var rk = document.createElement("tr");
            var rh = document.createElement("th");
            rh.scope = "row";
            rh.textContent = tekster.raekker[r] || "";
            rk.appendChild(rh);
            for (var c = 0; c < soejler; c++) {
                var td = document.createElement("td");
                var f = null;
                fl.forEach(function (x) { if (x.felt.soejle === c && x.felt.raekke === r) f = x; });
                if (f) {
                    var knap = document.createElement("button");
                    knap.type = "button";
                    knap.className = "skemafelt tom";
                    knap.dataset.felt = f.navn;
                    knap.addEventListener("click", (function (navn) {
                        return function () { mig.klik(navn); };
                    }(f.navn)));
                    td.appendChild(knap);
                }
                rk.appendChild(td);
            }
            krop.appendChild(rk);
        }
        this.tabel.appendChild(krop);
    };

    /* Et klik paa en celle er et klik paa feltet paa bordet */
    P.klik = function (navn) {
        var b = this.bord();
        if (!b) return false;
        var ud = b.klik(navn);
        if (this.side && this.side.opdaterPanel) this.side.opdaterPanel();
        return ud;
    };

    /* Koekkenrullen paa den valgte draabe - eller paa hele folien */
    P.toer = function (alt) {
        var b = this.bord(), l = this.lomme();
        if (!b || !l) return false;
        var papir = null;
        (b.liste || []).forEach(function (x) { if (!papir && x.kan && x.kan.papir && b.synlig(x)) papir = x; });
        var c = alt ? l : (b.valgt ? b.g[b.valgt] : null);
        if (!papir || !c || (!alt && !(c.kan && c.kan.draabe)) || (b.koer && b.koer.optaget())) return false;
        if (b.baerer || b.holdt) return false;
        return b.toerFelt(papir, c);
    };

    P.vis = function () {
        var b = this.bord(), l = this.lomme(), mig = this, t = ord(this.side);
        if (this.bygget !== l) this.byg();
        var fl = this.felter();
        var gjort = 0;
        var knapper = this.tabel.querySelectorAll(".skemafelt");
        for (var i = 0; i < knapper.length; i++) {
            var k = knapper[i], f = b.g[k.dataset.felt];
            if (!f) continue;
            var s = status(b, f), loest = s.status === "bundfald" && mig.loest(f);
            if (s.status === "intet" || s.status === "bundfald") gjort++;
            var klasse = "skemafelt " + s.status + (b.valgt === f.navn ? " valgt" : "") + (loest ? " loest" : "");
            if (k.className !== klasse) k.className = klasse;
            var navn = udfyld(t.celle || "{felt}: {status}", { felt: f.titel, status: (t.status && t.status[s.status]) || s.status }) +
                (loest && t.loest ? t.loest : "");
            k.setAttribute("aria-label", navn);
            k.title = navn;
            var indhold = "";
            if (s.status === "bundfald") {
                indhold = "<i style=\"background-color:" + rgb(s.bundfald.stof.farve || { r: 240, g: 240, b: 240 }) + "\"></i>" + (loest ? "<b>✓</b>" : "");
            } else {
                indhold = (t.tegn && t.tegn[s.status]) || "";
                indhold = indhold.replace(/[&<>]/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[x]; });
            }
            if (k.innerHTML !== indhold) k.innerHTML = indhold;
        }
        var ta = NK.el("lskema-taeller");
        /* K10, tredje session: i et skema uden navne er intet »gjort« -
           der taelles de felter, der er dryppet i (forsoegets frit) */
        var fri = !!(l && l.spec && l.spec.skema && !Array.isArray(l.spec.skema.soejler));
        var dryppet = fl.filter(function (f) { return B().volumen(f) > 1e-6; }).length;
        if (ta) NK.saetTekst("lskema-taeller", fri ? udfyld(t.frit || "", { dryppet: dryppet, antal: fl.length })
                                                   : udfyld(t.taeller || "{gjort}/{antal}", { gjort: gjort, antal: fl.length }));
        var toer = NK.el("lskema-toer"), alt = NK.el("lskema-toer-alt");
        var valgt = b && b.valgt ? b.g[b.valgt] : null;
        if (toer) toer.disabled = !(valgt && valgt.kan && valgt.kan.draabe && B().volumen(valgt) > 1e-6);
        if (alt) alt.disabled = !fl.some(function (f) { return B().volumen(f) > 1e-6; });
    };

    P.nulstil = function () { husk = {}; this.bygget = null; this.vis(); };

    NK.Lommeskema = {
        Lommeskema: L,
        HVER: HVER,
        status: status,
        kilder: kilder,
        forudsig: forudsig,
        felter: felter,
        /* null, naar siden ikke har tabellen */
        lav: function (side) {
            return NK.el("lommeskema") ? new L(side) : null;
        }
    };
}());
