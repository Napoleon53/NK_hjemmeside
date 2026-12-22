/* =====================================================================
   app.js - rammen om de tre lag: fanerne, start- og slutkortet, panelet,
   toplisterne og tastaturet

   Hvert lag er et modul i NK.Lag[1..3] med
     titel, startTekst              til startkortet
     vis(), skjul()                 naar fanen skiftes
     start(), stop()                et nyt spil, eller spillet afbrydes
     koerer()                       er et spil i gang?
     pause(), fortsaet(), pauset()  kun lag 1 (har tid)
     tast(e)                        taster, mens spillet koerer (sand = brugt)
   og kalder NK.App.panel(...), NK.App.opgave(...), NK.App.slut(...).

   Link til et lag: index.html#lag1, #lag2, #lag3.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.Topliste;
    var L = NK.Spillyd;
    var $ = NK.el;

    var lag = 1;
    var lister = {};          /* lag -> { uge, alle } */
    var sidsteRes = null;     /* resultatet paa slutkortet */

    function modul() { return NK.Lag[lag]; }
    function koerer() { return modul().koerer(); }

    /* ----- Opgavekortet oeverst i midten -------------------------------- */
    function opgave(html, klasse) {
        var k = $("opgavekort");
        if (html === null) { k.hidden = true; k.innerHTML = ""; return k; }
        k.className = "opgavekort" + (klasse ? " " + klasse : "");
        k.innerHTML = html;
        k.hidden = false;
        return k;
    }

    /* ----- Beskeder ------------------------------------------------------- */
    var toastTid = null;
    function toast(tekst, klasse) {
        var t = $("toast");
        t.className = "toast" + (klasse ? " " + klasse : "");
        t.textContent = tekst;
        t.hidden = false;
        void t.offsetWidth;
        t.classList.add("vis");
        clearTimeout(toastTid);
        toastTid = setTimeout(function () { t.hidden = true; }, 2700);
    }

    /* Et lille tal, der flyver op fra et punkt i scenen (px i scenen) */
    function pop(x, y, tekst, klasse) {
        var p = document.createElement("div");
        p.className = "pop " + (klasse || "");
        p.textContent = tekst;
        p.style.left = x + "px";
        p.style.top = y + "px";
        $("popper").appendChild(p);
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1100);
    }

    /* ----- Panelet ------------------------------------------------------- */
    function panel(v) {
        if (v.point !== undefined) NK.saetTekst("point", String(v.point));
        NK.saetTekst("point-navn", v.pointNavn || "Point");
        if (v.tal2) {
            NK.saetTekst("tal2-navn", v.tal2.navn);
            var e2 = $("tal2");
            if (e2.textContent !== String(v.tal2.vaerdi)) e2.textContent = v.tal2.vaerdi;
            e2.className = v.tal2.klasse || "";
        }
        if (v.tal3) {
            NK.saetTekst("tal3-navn", v.tal3.navn);
            NK.saetTekst("tal3", String(v.tal3.vaerdi));
        }
        if (v.fremgang !== undefined) {
            var f = $("fremgang");
            if (!v.fremgang) f.hidden = true;
            else {
                f.hidden = false;
                $("fremgang-bar").style.width = Math.round(NK.klamp(v.fremgang.andel, 0, 1) * 100) + "%";
                $("fremgang-bar").className = v.fremgang.klasse || "";
                NK.saetTekst("fremgang-tekst", v.fremgang.tekst || "");
            }
        }
    }

    function lagkort(titel, html) {
        $("lagkort-titel").innerHTML = titel;
        $("lagkort-indhold").innerHTML = html;
    }

    function spilknap() {
        var k = $("spilknap"), m = modul();
        if (!m.koerer()) { k.textContent = "Start spil"; k.hidden = false; }
        else if (m.pause) { k.textContent = m.pauset() ? "Fortsæt" : "Pause"; k.hidden = false; }
        else k.hidden = true;
        $("forfraknap").hidden = !m.koerer();
        ekstrakort();
    }

    function rekorder() {
        var ul = $("rekordliste");
        ul.innerHTML = [1, 2, 3].map(function (n) {
            var p = T.personlig(n);
            return '<li class="' + (n === lag ? "aktiv" : "") + '"><span class="rl-nr">' + n + '</span><span class="rl-navn">' +
                D.LAG[n].navn + '</span><b>' + p.alle + "</b></li>";
        }).join("");
        NK.saetTekst("rekord", String(T.personlig(lag).alle));
    }

    /* ----- Toplisten paa kortet ---------------------------------------- */
    /* Knappen Highscore i toplinjen (../faelles/highscoreknap.js) */
    NK.aktivHighscore = function () { return { liste: D.TOPLISTE.spil[lag], navn: D.LAG[lag].navn, rekord: T.personlig(lag).alle }; };
    function listeHTML(n) {
        var l = lister[n];
        if (!l || !T.harDelt(n)) return "";
        function ol(rk) {
            if (!rk.length) return '<li class="tom">Ingen endnu</li>';
            return rk.map(function (r) {
                return "<li><span>" + NK.html(r.navn) + "</span><b>" + r.point + "</b></li>";
            }).join("");
        }
        return '<div class="mk-liste"><div class="mk-kol"><h3>Top 10 denne uge</h3><ol class="topliste">' + ol(l.uge) +
            '</ol></div><div class="mk-kol"><h3>Top 10 alle tider</h3><ol class="topliste">' + ol(l.alle) + "</ol></div></div>";
    }

    /* Navnet skrives paa slutkortet, og kun naar pointene kommer paa ugens eller alle tiders top 10.
       Niels 11. dec. 2026: "Måske skal man have ĺov til at skrive sit navn efter man har lavet
       highscore.. og ikke inden man starter" (foer stod feltet paa startkortet). Resultatet venter
       paa navnet og sendes, naar eleven trykker Sæt på listen (eller Enter), eller naar eleven gaar
       videre (et nyt spil, et andet lag, en anden side). */
    var ventende = null;          /* { lag, res } */
    function paaListen(n, point) {
        var l = lister[n];
        if (!l || !T.harDelt(n) || !(point > 0)) return false;
        return [l.uge, l.alle].some(function (r) {
            return r.length < 10 || point > Math.min.apply(null, r.slice(0, 10).map(function (x) { return Number(x.point) || 0; }));
        });
    }
    function sendVentende() {
        if (!ventende) return;
        var v = ventende, felt = $("navnefelt");
        ventende = null;
        if (felt) T.navn(felt.value);
        T.send(v.lag, v.res).then(function (l) {
            if (!l) return;
            lister[v.lag] = l;
            if (v.lag === lag && !koerer() && sidsteRes === v.res) visKort(sidsteRes);
        });
    }
    window.addEventListener("pagehide", sendVentende);
    function navnHTML() {
        return '<div class="mk-navn"><label for="navnefelt">Du er på top 10. Skriv dit navn til listen</label>' +
            '<input type="text" id="navnefelt" maxlength="20" placeholder="Anonym" autocomplete="off" spellcheck="false" value="' +
            NK.html(T.navn()) + '"><button class="knap blaa" id="mk-saet" type="button">Sæt på listen</button></div>';
    }

    function hentListe(n) {
        T.hent(n).then(function (l) {
            if (!l) return;
            lister[n] = l;
            var mk = $("midterkort");
            if (n === lag && !koerer() && !mk.hidden) visKort(sidsteRes);
            if (n === lag && modul().listeOpdateret) modul().listeOpdateret();
        });
    }

    /* ----- Start- og slutkortet ---------------------------------------- */
    function visKort(res) {
        var mk = $("midterkort"), m = modul(), p = T.personlig(lag), html;
        /* Lag 1 i standardudgaven har ingen rekord og ingen top 10 */
        var medRekord = !m.medRekord || m.medRekord();
        if (!res) {
            mk.className = "midterkort start";
            html = '<h2 class="mk-titel">' + m.titel + "</h2>" +
                '<div class="mk-intro">' + (typeof m.startTekst === "function" ? m.startTekst() : m.startTekst) + "</div>" + (m.valgHTML ? m.valgHTML() : "") +
                (!medRekord ? "" : '<p class="mk-rekord">Din rekord' + (m.rekordTekst ? " " + m.rekordTekst : "") + ": <b>" + p.alle + "</b> point" +
                (p.uge && p.uge !== p.alle ? " · denne uge <b>" + p.uge + "</b>" : "") + "</p>" +
                listeHTML(lag)) +
                '<div class="mk-handling"><button class="knap stor blaa" id="mk-start" type="button">' + (m.startKnap ? m.startKnap() : "Start") + " ↵</button></div>";
        } else {
            mk.className = "midterkort slut";
            html = '<h2 class="mk-titel">' + res.titel + "</h2>" +
                (res.udenPoint ? "" : '<p class="mk-point"><b>' + res.point + "</b> point" + (res.rekord === false ? '<span class="mk-oev">Øvelse</span>' :
                    (res.ny && res.ny.alle ? '<span class="mk-ny">Ny rekord</span>' :
                    (res.ny && res.ny.uge ? '<span class="mk-ny">Ugens rekord</span>' : ""))) + "</p>") +
                (ventende && ventende.res === res ? navnHTML() : "") +
                (res.rekord === false && res.oevelse ? '<p class="mk-oevtekst">' + res.oevelse + "</p>" : "") +
                (res.linjer && res.linjer.length ? '<div class="mk-resultat">' + res.linjer.join("") + "</div>" : "") +
                (m.valgHTML && !res.knapper ? '<div class="mk-igen">' + m.valgHTML() + "</div>" : "") +
                (medRekord ? listeHTML(lag) : "") +
                '<div class="mk-handling raekke">' + (res.knapper ? res.knapper.map(function (k, i) {
                    return '<button class="knap stor' + (k.hoved ? " blaa" : "") + '" type="button" ' + (k.hoved ? 'id="mk-start"' : "") + ' data-knap="' + i + '">' +
                        k.tekst + (k.hoved ? " ↵" : "") + "</button>";
                }).join("") : '<button class="knap stor blaa" id="mk-start" type="button">Spil igen ↵</button>' +
                (lag < 3 ? '<button class="knap stor" id="mk-videre" type="button">Prøv ' + D.LAG[lag + 1].navn + "</button>" : "")) + "</div>";
        }
        mk.innerHTML = html;
        mk.hidden = false;
        $("scene").classList.add("hvile");
        if (res && res.knapper) {
            Array.prototype.forEach.call(mk.querySelectorAll("[data-knap]"), function (b) {
                b.addEventListener("click", function () { sendVentende(); res.knapper[Number(b.getAttribute("data-knap"))].goer(); });
            });
            mk.enter = res.knapper.filter(function (k) { return k.hoved; })[0];
        } else {
            $("mk-start").addEventListener("click", function () { startSpil(); });
            mk.enter = null;
        }
        var v = $("mk-videre");
        if (v) v.addEventListener("click", function () { skiftLag(lag + 1); });
        /* Lagets eget valg (udgave, hastighed og niveau i lag 1) */
        Array.prototype.forEach.call(mk.querySelectorAll("[data-niv], [data-tilstand], [data-fart], [data-auto]"), function (b) {
            b.addEventListener("click", function () {
                if (m.valgKlik && m.valgKlik(b)) { var top = mk.scrollTop; visKort(res); $("midterkort").scrollTop = top; }
            });
            if (b.hasAttribute("data-niv")) b.addEventListener("dblclick", function () { startSpil(); });
        });
        var felt = $("navnefelt");
        if (felt) {
            $("mk-saet").addEventListener("click", function () { sendVentende(); visKort(res); });
            try { felt.focus({ preventScroll: true }); } catch (e) { felt.focus(); }
            felt.setSelectionRange(felt.value.length, felt.value.length);
        }
    }

    /* ----- Ekstra i panelet (lag 2 og 3): elimination --------------------
       Valget skiftes mellem spillene, ikke under et spil. */
    function ekstrakort() {
        var k = $("ekstrakort");
        k.hidden = lag === 1;
        if (k.hidden) return;
        var laast = koerer();
        k.innerHTML = '<h2>Ekstra</h2><button type="button" class="autoknap' + (NK.elimination ? " til" : "") + '" id="elimknap" role="switch" aria-checked="' +
            NK.elimination + '"' + (laast ? " disabled" : "") + '><span class="autospor"><i></i></span>Med elimination</button>' +
            '<p class="ek-tekst">' + (laast ? "Kan ændres, når spillet er slut." : "Så tæller spillet ikke til rekorden.") + "</p>";
        $("elimknap").addEventListener("click", function () {
            D.saetElimination(!NK.elimination);
            modul().vis();
            ekstrakort();
            sidsteRes = null;
            visKort(null);
        });
    }

    /* ----- Spillet ------------------------------------------------------- */
    function startSpil(valg) {
        L.vaek();
        sendVentende();
        $("midterkort").hidden = true;
        $("scene").classList.remove("hvile");
        sidsteRes = null;
        modul().start(valg);
        spilknap();
    }

    /* Laget er faerdigt: res = { titel, point, niveau, sekunder, linjer, rekord }.
       rekord: false er oevelse (lag 1 standard, lag 2 uden tid): saa
       gemmes og sendes intet. */
    function slut(res) {
        res.ny = res.rekord === false ? { alle: false, uge: false } : T.gem(lag, res.point);
        sidsteRes = res;
        rekorder();
        spilknap();
        var dette = lag;
        if (res.rekord !== false && paaListen(dette, res.point)) {
            ventende = { lag: dette, res: res };
            visKort(res);
            return;
        }
        var sendes = res.rekord === false ? T.hent(dette) : T.send(dette, res);
        sendes.then(function (l) {
            if (!l) return;
            lister[dette] = l;
            if (dette === lag && !koerer()) visKort(sidsteRes);
        });
        visKort(res);
    }

    function forfra() {
        if (!koerer()) return;
        modul().stop();
        sidsteRes = null;
        spilknap();
        visKort(null);
    }

    function skiftLag(n, stille) {
        n = Number(n);
        if (!NK.Lag[n]) return;
        sendVentende();
        if (koerer()) modul().stop();
        modul().skjul();
        lag = n;
        document.body.setAttribute("data-lag", String(n));
        Array.prototype.forEach.call(document.querySelectorAll(".faneknap"), function (b) {
            b.classList.toggle("valgt", Number(b.getAttribute("data-lag")) === n);
            b.setAttribute("aria-pressed", Number(b.getAttribute("data-lag")) === n ? "true" : "false");
        });
        if (!stille && location.hash !== "#lag" + n) {
            try { history.replaceState(null, "", "#lag" + n); } catch (e) { location.hash = "lag" + n; }
        }
        sidsteRes = null;
        opgave(null);
        $("valgkort").hidden = true;
        $("toast").hidden = true;
        $("popper").innerHTML = "";
        NK.saetTekst("spil-titel", "");
        $("spil-titel").innerHTML = NK.html(modul().titel) + ' <span class="taeller">rekord <b id="rekord">0</b></span>';
        modul().vis();
        rekorder();
        spilknap();
        visKort(null);
        hentListe(n);
    }

    function lagFraHash() {
        var m = /lag([123])|^#([123])$/.exec(location.hash || "");
        return m ? Number(m[1] || m[2]) : 1;
    }

    /* ----- Overlays og taster ------------------------------------------ */
    function aaben(id) {
        if (lag === 1 && koerer() && !NK.Lag[1].pauset()) { NK.Lag[1].pause(); spilknap(); }
        $(id).hidden = false;
    }
    function luk() { $("kortoverlay").hidden = true; $("regler").hidden = true; }
    function overlayAaben() { return !$("kortoverlay").hidden || !$("regler").hidden; }

    function typerForklaring() {
        $("typer-forklaring").innerHTML = D.TYPE_ORDEN.map(function (t) {
            return '<div class="tf"><span class="tf-navn" style="color:' + D.TYPER[t].farve + '">' + D.TYPER[t].navn + "</span>" +
                "<span>" + D.KENDETEGN[t] + "</span></div>";
        }).join("");
    }

    function lydIkon() { $("lydknap").textContent = L.til() ? "🔊" : "🔇"; }

    function tast(e) {
        if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.key !== "Enter" && e.key !== "Escape") return;
        if (e.key === "Enter" && e.target && e.target.id === "navnefelt" && ventende) { sendVentende(); visKort(sidsteRes); e.preventDefault(); return; }
        if (e.key === "Escape") {
            if (overlayAaben()) { luk(); e.preventDefault(); return; }
        }
        if (overlayAaben()) return;
        if (koerer() && modul().tast(e)) { e.preventDefault(); return; }
        var k = e.key.toLowerCase();
        if (e.key === "Enter") {
            if (!koerer() && !$("midterkort").hidden) {
                var mk = $("midterkort");
                if (mk.enter) mk.enter.goer(); else startSpil();
                e.preventDefault();
            }
            return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (k === "s") { aaben("kortoverlay"); }
        else if (k === "r") { aaben("regler"); }
        else if (k === "m") { L.skift(); lydIkon(); }
        else if (k === "p" && lag === 1 && koerer()) { knapKlik(); }
    }

    function knapKlik() {
        var m = modul();
        if (!m.koerer()) { startSpil(); return; }
        if (m.pause) {
            if (m.pauset()) m.fortsaet(); else m.pause();
        }
        spilknap();
    }

    function init() {
        NK.Kemi.start();
        $("spilknap").addEventListener("click", knapKlik);
        $("forfraknap").addEventListener("click", forfra);
        $("kortknap").addEventListener("click", function () { aaben("kortoverlay"); });
        $("regelknap").addEventListener("click", function () { aaben("regler"); });
        $("kort-luk").addEventListener("click", luk);
        $("regler-luk").addEventListener("click", luk);
        ["kortoverlay", "regler"].forEach(function (id) {
            $(id).addEventListener("click", function (e) { if (e.target.id === id) luk(); });
        });
        $("lydknap").addEventListener("click", function () { L.skift(); lydIkon(); });
        Array.prototype.forEach.call(document.querySelectorAll(".faneknap"), function (b) {
            b.addEventListener("click", function () { skiftLag(b.getAttribute("data-lag")); });
        });
        document.addEventListener("keydown", tast);
        window.addEventListener("hashchange", function () {
            var n = lagFraHash();
            if (n !== lag) skiftLag(n, true);
        });
        lydIkon();
        typerForklaring();
        [1, 2, 3].forEach(function (n) { NK.Lag[n].init(); });
        lag = lagFraHash();
        skiftLag(lag, true);
    }

    NK.App = {
        opgave: opgave,
        toast: toast,
        pop: pop,
        panel: panel,
        lagkort: lagkort,
        spilknap: spilknap,
        slut: slut,
        lag: function () { return lag; },
        liste: function (n) { return T.harDelt(n) ? lister[n] : null; },
        skiftLag: skiftLag,
        startSpil: startSpil,
        visKort: visKort
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
}());
