/* =====================================================================
   panel/panel.js - laboratoriepanelet: oversigten, skuffen og linkene

   Forsoeget vises i en iframe, der faar hele skaermen. Det aabnes med
   ?panel, og saa giver forsoeget selv plads til knappen i hjoernet og
   melder, hvor langt eleven er (nederst i laboratoriet/js/kerne.js).
   Meldingen gemmes kun i elevens egen browser (nk-lab-panel).

   Linket til et forsoeg er index.html#<emne>. ?emne=<emne> virker ogsaa,
   og de gamle koder (sc2.7) sendes videre. Andet i adressen, fx ?navn=,
   gives videre til forsoeget, men kommer aldrig med i Kopiér link.

   Besoegstal (GoatCounter) taelles kun paa kemiformler.dk, og aldrig naar
   der staar noget efter ? i adressen: Taelleren sender hele adressen med,
   og et navn maa ikke forlade elevens browser.
   ===================================================================== */
(function () {
    "use strict";
    var D = window.LAB_MENU, NOEGLE = "nk-lab-panel", TITEL = document.title, PAA_NETTET = window.location.hostname === "kemiformler.dk";
    var GAMMEL = { "sc1.3": "knaldgas", "sc2.6": "kobber_dibrom", "sc2.7": "blyiodid", "sc6.8": "substitution", "sc6.9": "fedt_i_chips",
                   "sc8.6": "jern_i_staaluld", "sb2.4": "jernthiocyanat" };
    var aktivt = null, ramme = null, status = {};
    try { status = JSON.parse(window.localStorage.getItem(NOEGLE)) || {}; } catch (e) { /* uden lager */ }

    function el(id) { return document.getElementById(id); }
    function lav(slags, klasse, tekst) {
        var e = document.createElement(slags);
        if (klasse) e.className = klasse;
        if (tekst !== undefined) e.textContent = tekst;
        return e;
    }
    function alle(fn) { D.forEach(function (n) { n.kapitler.forEach(function (k) { k.forsoeg.forEach(function (f) { fn(f, k, n); }); }); }); }
    function find(emne) {
        var ud = null;
        emne = (emne || "").toLowerCase();
        emne = GAMMEL[emne] || emne;
        alle(function (f) { if (f.emne === emne) ud = f; });
        return ud;
    }

    /* Kemibogens korte adresser: C4 -> /c/4/, B6.6 -> /b/6.6/, Tema 8 -> /b/t8/,
       T8.7 -> /b/t8.7/. Bogen er niveauets (Kemi B -> b). Linkene aabner i en
       ny fane, saa forsoeget bliver staaende. */
    function bogen(n, nr) {
        return "https://kemibogen.dk/" + n.niveau.slice(-1).toLowerCase() + "/" + nr.toLowerCase().replace("tema ", "t").replace(/^[abc](?=\d)/, "") + "/";
    }
    function boglink(klasse, n, nr, tekst) {
        var a = lav("a", klasse, tekst);
        a.href = bogen(n, nr); a.target = "_blank"; a.rel = "noopener";
        return a;
    }

    function vejledning(v) { return "https://kemibogen.dk/" + v[1]; }

    /* ----- Oversigten --------------------------------------------------- */
    function tegn() {
        var rod = el("niveauer");
        rod.textContent = "";
        D.forEach(function (n) {
            var s = lav("section", "niveau");
            s.appendChild(lav("h2", "", n.niveau));
            n.kapitler.forEach(function (k) {
                var r = lav("section", "kapitel"), h = lav("h3"), g = lav("div", "gitter"), a = boglink("kaplink", n, k.kode);
                a.appendChild(lav("span", "kode", k.kode));
                a.appendChild(lav("span", "kapnavn", k.navn));
                h.appendChild(a);
                r.appendChild(h);
                k.forsoeg.forEach(function (f) { g.appendChild(kort(f, n)); });
                r.appendChild(g);
                s.appendChild(r);
            });
            rod.appendChild(s);
        });
    }
    function kort(f, n) {
        var a = lav("div", "kort"), navn = lav("a", "kort-navn", f.navn), b = lav("img"), t = lav("span", "kort-tekst"), u = lav("span", "kort-bund"), l = lav("span", "kort-links"), v, st = status[f.emne] || {};
        navn.href = "#" + f.emne;   /* linket daekker hele kortet (panel.css) */
        b.src = "panel/billeder/" + f.emne + ".webp"; b.alt = ""; b.width = 480; b.height = 320;
        a.appendChild(b);
        t.appendChild(navn);
        t.appendChild(lav("span", "kort-om", f.tekst));
        u.appendChild(lav("b", "", st.gjort ? "Gennemført" : st.nu ? "Fortsæt forsøget" : "Start forsøget"));
        l.appendChild(boglink("teori", n, f.nr, "Teori: Afsnit " + f.nr));
        [f.vejledning, f.vejledning2].forEach(function (w) {
            if (!w) return;
            v = lav("a", "teori", "Vejledning: " + w[0]);
            v.href = vejledning(w); v.target = "_blank"; v.rel = "noopener";
            l.appendChild(v);
        });
        u.appendChild(l);
        t.appendChild(u);
        a.appendChild(t);
        return a;
    }

    /* ----- Skuffen ------------------------------------------------------- */
    function tegnListe() {
        var rod = el("skListe"), t = el("teoriKnap");
        rod.textContent = "";
        alle(function (f, k, n) {
            if (f !== aktivt) return;
            t.href = bogen(n, f.nr); t.textContent = "Læs teorien: Afsnit " + f.nr;
            [["vejledKnap", f.vejledning], ["vejledKnap2", f.vejledning2]].forEach(function (p) {
                var v = el(p[0]), w = p[1];
                v.hidden = !w;
                if (w) { v.href = vejledning(w); v.textContent = "Læs vejledningen: " + w[0]; }
            });
        });
        D.forEach(function (n) {
            n.kapitler.forEach(function (k) {
                var h = lav("h2");
                h.appendChild(boglink("", n, k.kode, k.kode));
                h.appendChild(document.createTextNode(k.navn));
                rod.appendChild(h);
                k.forsoeg.forEach(function (f) {
                    var b = lav("button", "", f.navn);
                    b.type = "button";
                    if (f === aktivt) b.setAttribute("aria-current", "true");
                    b.addEventListener("click", function () { skuffe(false); if (f !== aktivt) window.location.hash = f.emne; });
                    rod.appendChild(b);
                });
            });
        });
    }
    function skuffe(til) {
        document.body.classList.toggle("aaben", til);
        el("skuffe").inert = !til;
        el("hjoerne").setAttribute("aria-expanded", String(til));
        if (til) { tegnListe(); el("tilbage").focus(); }
        else if (ramme) ramme.focus();
    }

    /* ----- Forsoeget ------------------------------------------------------ */
    function adresse(f) {
        var p = new URLSearchParams(window.location.search);
        p.delete("emne"); p.delete("panel");
        var rest = p.toString();
        return "superlab_ny/" + f.mappe + "/index.html?panel" + (rest ? "&" + rest : "");
    }
    /* Adressen bestemmer, hvad der vises, saa browserens tilbageknap virker.
       Hvert forsoeg faar sin egen iframe: skiftede den samme side, kom der et
       ekstra skridt i browserens historie. */
    function vis() {
        var f = find(decodeURIComponent(window.location.hash.slice(1)));
        if (f === aktivt && (f || el("niveauer").firstChild)) return;
        if (ramme) { ramme.remove(); ramme = null; }
        aktivt = f;
        document.body.classList.toggle("i-forsoeg", !!f);
        el("forsoeg").hidden = el("hjoerne").hidden = !f;
        document.title = f ? f.navn + " - " + TITEL : TITEL;
        if (!f) { skuffe(false); tegn(); taelNu(); return; }
        ramme = document.createElement("iframe");
        ramme.title = f.navn;
        ramme.allow = "clipboard-write; fullscreen";
        ramme.src = adresse(f);
        el("forsoeg").appendChild(ramme);
        ramme.focus();
        taelNu();
    }
    function taelNu() {
        if (!window.goatcounter || !window.goatcounter.count) return;
        window.goatcounter.count({ path: window.location.host + "/laboratorium/" + (aktivt ? "#" + aktivt.emne : ""), title: document.title });
    }
    window.addEventListener("message", function (e) {
        var m = e.data;
        if (!ramme || e.source !== ramme.contentWindow || !m || m.nk !== "forloeb") return;
        var foer = status[aktivt.emne] || {}, nu = { nu: m.antal > 0, gjort: !!(foer.gjort || m.faerdig) };
        if (foer.nu === nu.nu && !!foer.gjort === nu.gjort) return;
        status[aktivt.emne] = nu;
        try { window.localStorage.setItem(NOEGLE, JSON.stringify(status)); } catch (x) { /* uden lager */ }
    });

    /* ----- Knapperne ------------------------------------------------------ */
    el("hjoerne").addEventListener("click", function () { skuffe(true); });
    el("skLuk").addEventListener("click", function () { skuffe(false); });
    el("slor").addEventListener("click", function () { skuffe(false); });
    el("tilbage").addEventListener("click", function () { window.location.hash = ""; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("aaben")) skuffe(false); });
    el("linkKnap").addEventListener("click", function () {
        var k = this, url = PAA_NETTET ? "https://kemiformler.dk/a/" + aktivt.emne : window.location.href.split(/[?#]/)[0] + "#" + aktivt.emne;
        function manuelt() { window.prompt("Kopiér linket med Ctrl+C:", url); }
        try {
            navigator.clipboard.writeText(url).then(function () {
                k.textContent = "Linket er kopieret";
                window.setTimeout(function () { k.textContent = "Kopiér link"; }, 1600);
            }, manuelt);
        } catch (e) { manuelt(); }
    });
    el("helKnap").addEventListener("click", function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { /* maa ikke her */ });
        skuffe(false);
    });
    document.addEventListener("fullscreenchange", function () { el("helKnap").textContent = document.fullscreenElement ? "Afslut hele skærmen" : "Hele skærmen"; });
    window.addEventListener("hashchange", vis);

    var emne = find(new URLSearchParams(window.location.search).get("emne"));
    if (emne && !window.location.hash) window.location.replace("#" + emne.emne);
    vis();
    if (PAA_NETTET && !window.location.search) {
        window.goatcounter = { no_onload: true };
        var g = document.createElement("script");
        g.async = true; g.src = "https://gc.zgo.at/count.js"; g.dataset.goatcounter = "https://napoleon53.goatcounter.com/count";
        g.onload = taelNu;
        document.head.appendChild(g);
    }
}());
