/* =====================================================================
   vejledning.js - Sikker vejledning, pilene, fluebenet og hintet i de
   laboratorieoevelser, der ikke er titreringer (26. dec. 2026)

   Titreringerne har det samme i app.js. Et forsoeg faar det ved at have
   js/plan.js og indlaese, efter side.js og foer tur.js:

     js/plan.js                         NK.FORSOEG = { id, sikker, skala }
     ../kemiol_faelles/js/sikker.js     spaerringen og planen
     ../kemiol_faelles/js/hint.js       hintet bliver staaende i panelet
     ../kemiol_faelles/js/farveskala.js kun, hvis forsoeget har skala
     ../kemiol_faelles/js/vejledning.js

   Filen pakker sig om NK.Side.start, saa forsoegets app.js er uroert. Alt,
   der skal staa paa siden (pilene, fluebenet, hintet), laves her.
   Forsoegets egne ord staar i js/tekst.js:
     rigtigt: { trin: [tekst, ting] }   det groenne flueben og hvor
     vejled:  det, planen siger
   Planens felter staar i sikker.js. Her er der én mere:
     vis     det glas, zoomboblen skal vise i trinnet
   og knap er id'et paa den knap i panelet, der skal trykkes paa.

   I Frit laboratorium er der ingen pile, og alt er som foer. Med ?proeve
   er Sikker vejledning slaaet fra, medmindre der staar &sikker=1.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, T = NK.TEKST, SI = NK.SIKKER, H = SI.H;
    var side = null, kendt = null, sidst = null, vist = null, ur = null, peger = null;

    function el(id) { return NK.el(id); }
    function fri() { return !(NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis")); }
    function skriv(e, t) { if (e.textContent !== t) e.textContent = t; }

    /* ----- Byggestenene til planerne ----------------------------------------- */
    /* Afvejningen i vejebaaden: o = { stof, min, max, skriv, heri }. Giver
       null, naar massen passer, og vejebaaden kan haeldes ud */
    H.vej = function (b, flaske, o) {
        var g = b.g, x = NK.Stof.gram(g.baad.indhold, o.stof), dec = g.vaegt.spec.decimaler || 3, V = T.vejled.vej, t = {};
        ["min", "max", "skriv"].forEach(function (n) { t[n] = o[n].toFixed(dec).replace(".", ","); });
        t.flaske = flaske.titel;
        var fremmed = B.volumen(g.baad) > 0.05 || NK.Stof.faste(g.baad.indhold).some(function (f) { return f.navn !== o.stof; });
        if (fremmed || x > o.max + 0.0004) return H.toem(b, g.baad, H.tekst(fremmed ? V.fremmed : V.forTung, t));
        if (x >= o.min - 0.0004) return null;
        if (g.baad.paa !== g.vaegt && !g.baad.svaev) return H.par(g.baad, g.vaegt, { tekst: T.sikker.paaVaegt, led: T.sikker.led.paaVaegt });
        return H.par(flaske, g.baad, { tekst: o.heri, skriv: H.tekst(V.skriv, t), mL: o.skriv, led: H.tekst(V.led, t) });
    };
    /* Det foerste af glassene, der mangler noget */
    H.foerste = function (b, navne, mangler) {
        return navne.map(function (n) { return b.g[n]; }).filter(mangler)[0] || null;
    };
    H.klik = function (gg, tekst, hvor, led) { return { klik: [{ gg: gg, tekst: tekst, hvor: hvor }], tekst: led || null }; };
    H.vent = function (gg, tekst, led) { return { vent: { gg: gg, tekst: tekst }, tekst: led || null }; };
    H.ryst = function (gg, tekst, led) { return { ryst: { gg: gg, tekst: tekst }, vis: gg, tekst: led || null }; };
    H.knap = function (id, led) { return { knap: id, tekst: led || null }; };

    /* ----- Det, der staar paa scenen og i panelet --------------------------------- */
    var PIL = '<svg viewBox="0 0 24 26" width="26" height="28"><path d="M8 1h8v12h7L12 25 1 13h7z"/></svg>';
    function byg() {
        var sc = el("scene");
        ["pegepil", "tagpil"].forEach(function (id) {
            var e = document.createElement("div");
            e.className = "pegepil"; e.id = id; e.hidden = true;
            e.setAttribute("aria-hidden", "true");
            e.innerHTML = '<span id="' + id + '-tekst"></span>' + PIL;
            sc.appendChild(e);
        });
        var r = document.createElement("div");
        r.className = "rigtigt"; r.id = "rigtigt";
        r.setAttribute("aria-live", "polite");
        r.innerHTML = '<svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14.5 27l8 8 15.5-17"/></svg><span id="rigtigt-tekst"></span>';
        sc.appendChild(r);
        var h = document.createElement("div"), k = el("hintknap");
        h.className = "hintboks"; h.id = "hintboks"; h.hidden = true;
        h.setAttribute("aria-live", "polite");
        h.innerHTML = '<p id="hint-tekst"></p>';
        k.parentNode.parentNode.insertBefore(h, k.parentNode.nextSibling);
        k.setAttribute("aria-expanded", "false"); k.setAttribute("aria-controls", "hintboks");
        if (NK.FARVESKALA) {
            var f = document.createElement("div");
            f.className = "farveskala"; f.id = "farveskala"; f.hidden = true;
            f.setAttribute("aria-live", "polite");
            f.innerHTML = '<ol id="farveskala-proever"></ol><p id="farveskala-nu"></p>';
            k.parentNode.parentNode.insertBefore(f, k.parentNode);
        }
    }

    /* ----- Trinnet: teksten foelger det led, eleven er ved ------------------------ */
    function visTrin(s) {
        var t = s.forloeb.nuTrin(), led = t ? SI.tekst(s.bord()) : null;
        if (t) skriv(el("forloeb-tekst"), led || t.tekst);
        NK.HINT.opdater();
    }
    /* Trinnet er gjort: et groent flueben dér, hvor det skete */
    function visRigtigt(s) {
        var G = {}, ny = null;
        s.forloeb.trin.forEach(function (x) {
            if (!s.forloeb.erGjort(x.id)) return;
            G[x.id] = true;
            if (kendt && !kendt[x.id]) ny = x;
        });
        kendt = G;
        var t = ny && T.rigtigt[ny.id];
        if (!t || !fri()) return;
        var e = el("rigtigt"), b = s.bord(), sk = NK.Scene.skala(b.laerred.b, b.laerred.h), gg = b.g[t[1]], r = gg ? b.rekt(gg, 0) : null,
            x = r ? r.x + r.b / 2 : NK.BORD_VALG.bredde / 2, y = r ? r.y - 24 : NK.BORD_VALG.hoejde * 0.42, kort = SI.til();
        skriv(el("rigtigt-tekst"), t[0]);
        e.classList.remove("vis");
        void e.offsetWidth;
        e.style.left = NK.klamp(sk.dx + x * sk.s, e.offsetWidth / 2 + 10, el("scene").clientWidth - e.offsetWidth / 2 - 10) + "px";
        e.style.top = Math.max(sk.dy + y * sk.s, 60) + "px";
        e.classList.toggle("kort", kort);
        e.classList.add("vis");
        el("forloeb-kort").classList.add("blinkgroen");
        if (NK.Lyd) NK.Lyd.succes();
        window.clearTimeout(ur);
        ur = window.setTimeout(function () { e.classList.remove("vis"); el("forloeb-kort").classList.remove("blinkgroen"); }, kort ? 1500 : 2600);
    }

    /* ----- Pilen: der er kun én ad gangen ------------------------------------------- */
    function saetPil(id, x, y, tekst) {
        var e = el(id);
        skriv(el(id + "-tekst"), tekst);
        e.hidden = false;
        var x2 = NK.klamp(x, e.offsetWidth / 2 + 8, el("scene").clientWidth - e.offsetWidth / 2 - 8);
        e.style.left = x2 + "px";
        e.style.top = Math.max(y, e.offsetHeight + 4) + "px";
        e.lastElementChild.style.marginLeft = 2 * (x - x2) + "px";
    }
    function vedTing(b, id, x) {
        var gg = x[0], sk = NK.Scene.skala(b.laerred.b, b.laerred.h), r = b.rekt(gg, 0), top = r.y, hvor = x[2];
        if (gg.kan.holder && !gg.kan.flaske && !gg.kan.sproejter && !gg.kan.opsamler) top = B.aabning(gg).y;
        saetPil(id, sk.dx + (r.x + r.b * (hvor || 0.5)) * sk.s, sk.dy + (top + (hvor ? 2 : -6) + (x[3] || 0)) * sk.s, x[1]);
    }
    function visPil(s) {
        var b = s.bord(), p = SI.plan(b), f = null, m = p ? p.trin + "|" + (p.tekst || "") : "", brugt = {}, sk, v, q;
        if (sidst !== m) {
            sidst = m;
            s.opdaterForloeb();
        }
        /* Zoomboblen viser det, trinnet handler om, én gang pr. trin */
        if (p && p.vis && vist !== p.trin + p.vis.navn && !b.baerer) { vist = p.trin + p.vis.navn; b.vaelg(p.vis.navn); s.opdaterPanel(); }
        b.ventetMaal = null;
        /* Pilen venter, til det groenne flueben er vaek */
        if (p && fri() && !b.koer.igang() && (b.baerer || !el("rigtigt").classList.contains("vis"))) {
            f = SI.pile(b);
            b.ventetMaal = f.maal || null;
            if (f.til) { vedTing(b, "pegepil", f.til); brugt.pegepil = true; }
            if (f.tag) { vedTing(b, "tagpil", f.tag); brugt.tagpil = true; }
            q = f.felt && el("fyldop");
            if (q && !q.hidden) { saetPil("pegepil", q.offsetLeft + q.offsetWidth / 2, q.offsetTop - 4, f.felt); brugt.pegepil = true; }
            sk = NK.Scene.skala(b.laerred.b, b.laerred.h);
            if (f.ring && (q = b.svaevRing())) { saetPil("pegepil", sk.dx + q.x * sk.s, sk.dy + (q.y - q.r - 3) * sk.s, f.ring); brugt.pegepil = true; }
            if (f.hane) {
                q = b.g.buret; v = NK.tilVerden(q.p, q.anker, q.type.ror.x + 7, q.type.ror.bund - 2);
                saetPil("pegepil", sk.dx + v.x * sk.s, sk.dy + v.y * sk.s, f.hane); brugt.pegepil = true;
            }
        }
        ["pegepil", "tagpil"].forEach(function (id) { if (!brugt[id] && !el(id).hidden) el(id).hidden = true; });
        /* Knappen i panelet */
        var k = p && p.knap && fri() ? el(p.knap) : null;
        if (peger !== k) { if (peger) peger.classList.remove("vejled-peg"); if (k) k.classList.add("vejled-peg"); peger = k; }
        if (NK.FARVESKALA) NK.FARVESKALA.opdater(b, s.forloeb.nuTrin());
    }

    /* ----- Opstart -------------------------------------------------------------------- */
    function klar(s) {
        side = s;
        byg();
        NK.HINT.start(s, function () {
            var p = SI.plan(s.bord()), x = p && (p.par[0] ? p.par[0].tag : p.klik[0] ? p.klik[0].gg : null);
            return x ? { ting: x.navn } : p && p.knap ? { ting: p.knap } : null;
        });
        var grund = s.opdaterForloeb;
        s.opdaterForloeb = function () { grund.call(s); visTrin(s); visRigtigt(s); };
        SI.start(s, function () { sidst = null; s.opdaterForloeb(); s.opdaterPanel(); });
        s.opdaterForloeb();
        window.setInterval(function () { visPil(s); }, 100);
    }
    NK.VEJLEDNING = { puls: function () { if (side) visPil(side); } };

    var start = NK.Side.start;
    NK.Side.start = function (valg) {
        var efter = valg.efterStart;
        valg.forfraHold = valg.forfraHold || 1000;      /* Start forfra holdes nede i 1 sekund */
        valg.efterStart = function (s) { if (efter) efter.call(this, s); klar(s); };
        return start.call(NK.Side, valg);
    };
    if (Array.isArray(T.rundvisning)) T.rundvisning.splice(1, 0, { sel: "#tilstand", titel: T.sikker.tur.titel, tekst: T.sikker.tur.tekst });
}());
