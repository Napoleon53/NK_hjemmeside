/* =====================================================================
   lag1.js - Grupperne: molekylerne dukker op i ni huller, og eleven slaar
   dem, der hoerer til gruppen (eller har egenskaben) paa det groenne baand

   To udgaver (Niels 30. nov. 2026):
     standard  ti niveauer uden ur, liv og point. Eleven vaelger hastigheden
               (ogsaa undervejs), klikker sig videre mellem niveauerne
               (eller slaar automatisk skift til i panelet) og faar en stjerne, naar
               alle ti er klaret. Det naaede gemmes i browseren.
     rekord    begynder i den hurtigste hastighed, 5-10 slag pr. gruppe,
               skifter uden klik, tre liv og ur. Giver rekord og top 10.

   Molekylerne er sorte; gruppen bliver kun groen i forklaringen efter et
   forkert slag og paa kortet med en ny stofklasse.

   Niveauerne og balancen staar i D.LAG1 (data.js). Hullerne har tasterne
   1-9 som et numerisk tastatur: 7 8 9 foroven, 1 2 3 forneden.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemi;
    var C = D.LAG1;
    var L = NK.Spillyd;
    var $ = NK.el;
    function App() { return NK.App; }

    var R = C.REKORD;
    var ANTAL = C.NIVEAUER.length;
    var N_TILSTAND = "nk-syntese-1-tilstand";
    var N_FART = "nk-syntese-1-fart";
    var N_AUTO = "nk-syntese-1-auto";
    var N_KLARET = "nk-syntese-1-klaret";
    var huller = [];
    var s = null;
    var raf = 0, sidst = 0;

    /* ----- Det, eleven har valgt og naaet -------------------------------- */
    var tilstand = NK.hent(N_TILSTAND, "standard") === "rekord" ? "rekord" : "standard";
    var fart = NK.klamp(Number(NK.hent(N_FART, 0)) || 0, 0, C.FARTER.length - 1);
    /* Automatisk skift: sekunder, til kortet eller boksen lukker (0: klik) */
    var auto = C.AUTO.indexOf(Number(NK.hent(N_AUTO, 0))) >= 0 ? Number(NK.hent(N_AUTO, 0)) : 0;
    /* For hvert niveau den hurtigste hastighed, det er klaret i (-1: ikke klaret) */
    var klaret = laesKlaret();
    var valgtNiv = foersteNiveau();

    function laesKlaret() {
        var l = NK.hent(N_KLARET, null), ud = [];
        for (var i = 0; i < ANTAL; i++) {
            var v = l && typeof l[i] === "number" ? l[i] : -1;
            ud.push(NK.klamp(v, -1, C.FARTER.length - 1));
        }
        return ud;
    }
    /* Det foerste niveau, eleven mangler; er alle klaret, det foerste, der
       ikke er klaret i den valgte hastighed */
    function foersteNiveau() {
        for (var i = 0; i < ANTAL; i++) if (klaret[i] < 0) return i;
        for (i = 0; i < ANTAL; i++) if (klaret[i] < fart) return i;
        return 0;
    }
    /* Stjernens hastighed: alle ti niveauer er klaret i mindst den (-1: ingen stjerne) */
    function stjerne() { return Math.min.apply(null, klaret); }

    function erStandard() { return !!(s && !s.rekord); }

    /* ----- Grupperne og egenskaberne ------------------------------------- */
    function maalAf(noegle, antal) {
        if (noegle.indexOf("t:") === 0) {
            var t = D.TEST[noegle.slice(2)];
            return { noegle: noegle, antal: antal, test: noegle.slice(2), foran: "Slå alle stoffer, der", stort: t.tekst, gruppe: "" };
        }
        var k = D.KLASSER[noegle];
        return { noegle: noegle, antal: antal, klasse: noegle, foran: "Slå alle", stort: k.flertal, gruppe: k.gruppe + " · " + k.kort };
    }

    function tempoTal() {
        if (!s.rekord) return C.FARTER[s.fart];
        var b = C.FARTER[R.FART], k = Math.pow(R.HURTIGERE, s.grupper);
        return { oppe: Math.max(R.MIN_OPPE, Math.round(b.oppe * k)), nyt: Math.max(R.MIN_NYT, Math.round(b.nyt * k)), maks: b.maks };
    }

    function typer() { return s.rekord ? R.TYPER : C.NIVEAUER[s.nivNr].typer; }
    function erMaal(stof) { return K.passer(stof, s.maal.noegle) === true; }

    /* ----- Hullerne -------------------------------------------------------- */
    function tastFor(i) { var r = Math.floor(i / 3), c = i % 3; return (2 - r) * 3 + c + 1; }

    function init() {
        var bord = $("l1-bord");
        bord.innerHTML = "";
        huller = [];
        for (var i = 0; i < 9; i++) {
            var h = document.createElement("div");
            h.className = "hul";
            h.innerHTML = '<div class="hul-bag"></div><div class="vindue"><div class="molkort"><div class="mk-mol"></div>' +
                '<div class="mk-navn"></div></div></div><div class="hul-for"></div><span class="hul-tast">' + tastFor(i) + "</span>";
            bord.appendChild(h);
            var o = { el: h, kort: h.querySelector(".molkort"), mol: h.querySelector(".mk-mol"), navn: h.querySelector(".mk-navn"), aktiv: null };
            huller.push(o);
            (function (idx) {
                o.kort.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); slag(idx, e); });
            }(i));
        }
        bord.addEventListener("pointerdown", function (e) {
            if (!s || !s.koerer) return;
            bonk(e.clientX, e.clientY, true);
        });
        document.addEventListener("visibilitychange", function () {
            if (document.hidden && s && s.koerer && !s.pauset) { pause(); App().spilknap(); }
        });
    }

    function scenePunkt(x, y) {
        var r = $("scene").getBoundingClientRect();
        return { x: x - r.left, y: y - r.top };
    }

    /* Stjernen, hvor hammeren rammer */
    function bonk(cx, cy, tom) {
        var p = scenePunkt(cx, cy);
        var b = document.createElement("div");
        b.className = "bonk" + (tom ? " tom" : "");
        b.style.left = p.x + "px";
        b.style.top = p.y + "px";
        $("popper").appendChild(b);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 380);
    }

    function tegn(h) {
        var r = h.kort.getBoundingClientRect();
        K.tegnI(h.mol, h.aktiv.stof, { skala: 46, maksB: Math.max(60, r.width - 14), maksH: Math.max(40, r.height - 30) });
    }

    function op(i, stof) {
        var h = huller[i];
        h.aktiv = { stof: stof, maal: erMaal(stof), tilbage: tempoTal().oppe * NK.r(0.9, 1.1), slaaet: false };
        h.kort.className = "molkort";
        h.navn.textContent = "";
        tegn(h);
        void h.kort.offsetWidth;
        h.kort.classList.add("op");
        s.sidsteHuller.push(i);
        if (s.sidsteHuller.length > 3) s.sidsteHuller.shift();
        s.sidsteStoffer.push(stof.navn);
        if (s.sidsteStoffer.length > 6) s.sidsteStoffer.shift();
        L.spil("op");
    }

    function ned(i, smuttet) {
        var h = huller[i];
        if (!h.aktiv) return;
        if (smuttet && h.aktiv.maal && !h.aktiv.slaaet) {
            s.serie = 0;
            s.faktor = 1;
            s.smuttede++;
            L.spil("smut");
            visSkilt(false);
        }
        h.aktiv = null;
        h.kort.classList.remove("op");
    }

    /* Alle molekyler ned; et molekyle, der lige er slaaet, gaar selv ned
       (undtagen ved stop) */
    function rydBord(alle) {
        huller.forEach(function (h, i) { if (h.aktiv && (alle || !h.aktiv.slaaet)) ned(i, false); });
    }

    /* ----- Valget af molekyle ---------------------------------------------- */
    function vaelgStof() {
        var paaBordet = {};
        huller.forEach(function (h) { if (h.aktiv) paaBordet[h.aktiv.stof.navn] = true; });
        /* Stofferne i hver klasse: dem, der passer, og dem, der ikke goer.
           Stoffer uden et entydigt svar (null) kommer ikke paa bordet. */
        var ja = {}, nej = {};
        typer().forEach(function (k) {
            K.alle(k).forEach(function (x) {
                var p = K.passer(x, s.maal.noegle);
                if (p === null || paaBordet[x.navn]) return;
                var m = p ? ja : nej;
                (m[k] = m[k] || []).push(x);
            });
        });
        function fra(liste) {
            var friske = liste.filter(function (x) { return s.sidsteStoffer.indexOf(x.navn) < 0; });
            return NK.tilfaeldig(friske.length ? friske : liste);
        }
        var valgt = null;
        if ((Math.random() < C.ANDEL_MAAL || s.udenMaal >= 2) && Object.keys(ja).length) {
            valgt = fra(ja[NK.tilfaeldig(Object.keys(ja))]);
        } else if (Object.keys(nej).length) {
            var ligner = (s.maal.test ? D.TEST[s.maal.test].ligner : D.LIGNER[s.maal.klasse] || [])
                .filter(function (k) { return nej[k]; });
            valgt = fra(nej[ligner.length && Math.random() < 0.6 ? NK.tilfaeldig(ligner) : NK.tilfaeldig(Object.keys(nej))]);
        }
        if (valgt) s.udenMaal = erMaal(valgt) ? 0 : s.udenMaal + 1;
        return valgt;
    }

    function frietHul() {
        var frie = [];
        huller.forEach(function (h, i) { if (!h.aktiv && s.sidsteHuller.indexOf(i) < 0) frie.push(i); });
        if (!frie.length) huller.forEach(function (h, i) { if (!h.aktiv) frie.push(i); });
        return frie.length ? NK.tilfaeldig(frie) : -1;
    }

    /* ----- Slaget --------------------------------------------------------- */
    function slag(i, e) {
        if (!s || !s.koerer) return;
        if (s.pauset || s.venter || s.skift > 0 || s.skiftVent) { blinkKort(); return; }
        var h = huller[i];
        if (e) bonk(e.clientX, e.clientY, !h.aktiv || h.aktiv.slaaet);
        else {
            var r = h.el.getBoundingClientRect();
            bonk(r.left + r.width / 2, r.top + r.height * 0.45, !h.aktiv || h.aktiv.slaaet);
        }
        if (!h.aktiv || h.aktiv.slaaet) return;
        var a = h.aktiv;
        a.slaaet = true;
        /* Hullets plads, ikke kortets: kortet kan vaere paa vej op */
        var r2 = h.el.getBoundingClientRect(), p = scenePunkt(r2.left + r2.width / 2, r2.top + r2.height * 0.25);
        h.navn.textContent = a.stof.navn;
        if (a.maal) {
            s.serie++;
            s.bedsteSerie = Math.max(s.bedsteSerie, s.serie);
            s.rigtige++;
            s.iMaal++;
            s.iNiveau++;
            h.kort.classList.add("ramt");
            if (s.rekord) {
                var gevinst = R.POINT * s.faktor;
                s.point += gevinst;
                s.faktor = Math.min(R.MAKS_FAKTOR, 1 + Math.floor(s.serie / R.SERIE));
                App().pop(p.x, p.y, "+" + gevinst, "plus");
            } else {
                App().pop(p.x, p.y, "✓", "plus");
            }
            L.spil("bonk", { faktor: s.faktor });
            sidste(a.stof, true);
            a.tilbage = s.rekord ? 520 : 800;
            visSkilt(false);
            panel();
            if (s.iMaal >= s.maal.antal) naesteMaal();
        } else {
            s.forkerte++;
            s.serie = 0;
            s.faktor = 1;
            if (s.rekord) s.liv--;
            var fejl = s.maal.noegle + "|" + a.stof.klasse;
            s.fejl[fejl] = (s.fejl[fejl] || 0) + 1;
            h.kort.classList.add("forkert");
            L.spil("forkert");
            App().pop(p.x, p.y, s.rekord ? "−1 liv" : "✗", "minus");
            sidste(a.stof, false);
            panel();
            visSkilt(false);
            fejlKort(a.stof, function () {
                ned(i, false);
                if (s.rekord && s.liv <= 0) slut("Tre forkerte slag");
            });
        }
    }

    function blinkKort() {
        var v = $("valgkort");
        if (v.hidden) return;
        v.classList.remove("blink");
        void v.offsetWidth;
        v.classList.add("blink");
    }

    /* ----- Kortene midt i scenen --------------------------------------------- */
    function kortHTML(titel, krop, knap) {
        return '<p class="vk-titel">' + titel + "</p>" + krop +
            '<div class="vk-knapper"><button class="knap stor blaa" type="button" id="vk-videre">' + knap + " ↵</button></div>";
    }

    function visValg(html, klasse, videre) {
        var v = $("valgkort");
        v.className = "valgkort " + (klasse || "");
        v.innerHTML = html;
        v.hidden = false;
        s.venter = true;
        s.autoLuk = 0;
        s.videre = function () {
            v.hidden = true;
            s.venter = false;
            s.autoLuk = 0;
            s.videre = null;
            videre();
        };
        $("vk-videre").addEventListener("click", function () { if (s && s.videre) s.videre(); });
        Array.prototype.forEach.call(v.querySelectorAll("[data-tegn]"), function (el) {
            var st = K.stof(el.getAttribute("data-tegn"));
            var lille = el.classList.contains("lille");
            K.tegnI(el, st, { skala: 42, maksB: lille ? 190 : 300, maksH: lille ? 90 : 130, fremhaev: el.getAttribute("data-fremhaev") || null });
        });
    }

    function fejlKort(stof, videre) {
        var maalTekst = s.maal.test ? "Du skal slå stoffer, der " + D.TEST[s.maal.test].tekst + ". " + D.TEST[s.maal.test].hvorfor :
            "Du skal slå " + D.KLASSER[s.maal.klasse].flertal + ": " + D.KENDES_PAA[s.maal.klasse].charAt(0).toLowerCase() +
            D.KENDES_PAA[s.maal.klasse].slice(1);
        var k = D.KLASSER[stof.klasse];
        var art = stof.klasse === "aldehyd" || stof.klasse === "amid" ? "et" : "en";
        var html = kortHTML("Forkert slag: " + stof.navn + " er " + art + " " + k.navn,
            '<div class="vk-mol" data-tegn="' + NK.html(stof.navn) + '" data-fremhaev="' + stof.klasse + '"></div>' +
            '<p class="vk-tekst"><b>' + NK.stortForbogstav(k.navn) + ":</b> " + D.KENDES_PAA[stof.klasse] +
            (stof.klasse === "alkan" ? "" : " Gruppen er grøn på tegningen.") + "</p>" +
            '<p class="vk-tekst">' + maalTekst + "</p>",
            !s.rekord || s.liv > 0 ? "Fortsæt" : "Se resultatet");
        visValg(html, "fejl", videre);
    }

    /* Kortet, naar et niveau begynder: de nye stofklasser (eller egenskaberne)
       og det foerste, der skal slaas. Det venter paa et klik; skiftes der af
       sig selv, lukker det efter KORT_AUTO_MS. */
    function niveauKort(n, klaretNu, videre) {
        var b = C.NIVEAUER[n], krop = "";
        var titel = (klaretNu >= 0 ? '<span class="vk-klaret">✓ Niveau ' + (klaretNu + 1) + " er klaret</span>" : "") +
            "Niveau " + (n + 1) + " af " + ANTAL + ": " + b.navn;
        if (b.ny.length) {
            krop = '<div class="vk-klasser">' + b.ny.map(function (k) {
                var eks = K.alle(k).filter(function (x) { return x.antalC >= 3; })[0] || K.alle(k)[0];
                return '<div class="vk-klasse"><div class="vk-mol lille" data-tegn="' + NK.html(eks.navn) + '" data-fremhaev="' + k + '"></div>' +
                    '<p class="vk-knavn">' + D.KLASSER[k].navn + "</p>" +
                    '<p class="vk-ktekst">' + D.KENDES_PAA[k] + "</p></div>";
            }).join("") + "</div>";
        }
        var test = b.maal.filter(function (m) { return m[0].indexOf("t:") === 0; });
        if (test.length) {
            krop += '<div class="vk-tests">' + test.map(function (m) {
                var t = D.TEST[m[0].slice(2)];
                return "<p><b>" + NK.stortForbogstav(t.tekst) + ":</b> " + t.hvem + "</p>";
            }).join("") + "</div>";
        }
        krop += '<p class="vk-foerst">Først: ' + s.maal.foran.charAt(0).toLowerCase() + s.maal.foran.slice(1) + " <b>" + s.maal.stort + "</b></p>";
        visValg(kortHTML(titel, krop, "Start"), "ny", videre);
        if (auto && klaretNu >= 0) autoLuk($("valgkort"));
    }

    /* Kortet (eller boksen) lukker af sig selv; stregen viser, hvor laenge der er igen */
    function autoLuk(kort) {
        fjernAuto();
        s.autoLuk = auto * 1000;
        var b = document.createElement("div");
        b.className = "vk-auto";
        b.innerHTML = "<i></i>";
        kort.appendChild(b);
    }

    function fjernAuto() {
        s.autoLuk = 0;
        Array.prototype.forEach.call(document.querySelectorAll(".vk-auto"), function (b) { b.parentNode.removeChild(b); });
    }

    /* Nedtaellingen; sand, naar den er naaet til ende */
    function taelNed(dt) {
        if (!(s.autoLuk > 0)) return false;
        s.autoLuk -= dt;
        var bar = document.querySelector(".vk-auto i");
        if (bar) bar.style.width = (NK.klamp(s.autoLuk / (auto * 1000 || 1), 0, 1) * 100).toFixed(1) + "%";
        return s.autoLuk <= 0;
    }

    /* Boksen med den naeste gruppe midt i scenen; bordet er tomt, og tiden
       staar stille. I standardudgaven venter den paa et klik (Niels 27. nov.
       2026: 'en "naeste boks", naar den skifter gruppe.. saa man ved hvad man
       skal slaa efter'); med automatisk skift lukker den selv. I
       rekordudgaven lukker den altid af sig selv. */
    function visSkift() {
        var el = $("l1-skift");
        var vent = !s.rekord;
        el.innerHTML = '<span class="sk-titel">' + (s.rigtige === 0 && !s.skiftVist ? "Første gruppe" : "Næste gruppe") + "</span>" +
            '<span class="sk-foran">' + s.maal.foran + '</span><span class="sk-stort' + (s.maal.test ? " lang" : "") + '">' + s.maal.stort + "</span>" +
            (s.maal.gruppe ? '<span class="sk-gruppe">' + s.maal.gruppe + "</span>" : "") +
            (vent ? '<button class="knap stor blaa" type="button" id="sk-videre">Start ↵</button>' : "");
        el.className = "maalskift" + (vent ? " vent" : "");
        el.hidden = false;
        void el.offsetWidth;
        el.classList.add("vis");
        s.skiftVist = true;
        if (vent) {
            s.skift = 0;
            s.skiftVent = true;
            $("sk-videre").addEventListener("click", lukSkift);
            if (auto) autoLuk(el);
        } else {
            s.skift = C.SKIFT_MS;
        }
        rydBord(false);
        L.spil("niveau");
    }

    function lukSkift() {
        if (!s || !s.skiftVent) return;
        s.skiftVent = false;
        s.autoLuk = 0;
        $("l1-skift").hidden = true;
        s.naeste = 250;
        sidst = 0;
    }

    /* ----- Forloebet -------------------------------------------------------- */
    function saetNiveau(n, klaretNu) {
        var m = C.NIVEAUER[n].maal[0];
        s.nivNr = n;
        s.nivFart = s.fart;
        s.maalNr = 0;
        s.iNiveau = 0;
        s.maal = maalAf(m[0], m[1]);
        s.iMaal = 0;
        s.udenMaal = 0;
        s.naeste = 400;
        rydBord(false);
        visSkilt(true);
        panel();
        niveauKort(n, klaretNu, function () { s.skiftVist = true; s.naeste = 250; sidst = 0; });
    }

    function nyRekordgruppe() {
        var nye = R.MAAL.filter(function (m) { return !s.maal || m !== s.maal.noegle; });
        s.maal = maalAf(NK.tilfaeldig(nye), R.PR_MAAL[0] + Math.floor(Math.random() * (R.PR_MAAL[1] - R.PR_MAAL[0] + 1)));
        s.iMaal = 0;
        s.udenMaal = 0;
        visSkilt(true);
        panel();
        visSkift();
    }

    function naesteMaal() {
        if (s.rekord) {
            s.grupper++;
            s.tid += R.TID_PR_GRUPPE;
            App().toast("Hurtigere · +" + R.TID_PR_GRUPPE + " sekunder");
            nyRekordgruppe();
            return;
        }
        var b = C.NIVEAUER[s.nivNr];
        s.maalNr++;
        if (s.maalNr >= b.maal.length) { niveauKlaret(); return; }
        s.maal = maalAf(b.maal[s.maalNr][0], b.maal[s.maalNr][1]);
        s.iMaal = 0;
        s.udenMaal = 0;
        visSkilt(true);
        panel();
        visSkift();
    }

    /* Niveauet er klaret: gem den langsomste hastighed, det er spillet med.
       Derefter det naeste niveau; efter niveau 10 det foerste, der mangler. */
    function niveauKlaret() {
        var n = s.nivNr, foer = stjerne();
        klaret[n] = Math.max(klaret[n], s.nivFart);
        NK.gem(N_KLARET, klaret);
        s.klarede++;
        var mangler = klaret.map(function (v, i) { return v < 0 ? i : -1; }).filter(function (i) { return i >= 0; });
        var naeste = n + 1 < ANTAL ? n + 1 : (mangler.length ? mangler[0] : -1);
        if (stjerne() > foer || naeste < 0) { slutStandard(stjerne() > foer); return; }
        L.spil("maal");
        saetNiveau(naeste, n);
    }

    function trin(dt) {
        if (!s.koerer || s.pauset) return;
        if (s.venter) {
            if (taelNed(dt) && s.videre) s.videre();
            return;
        }
        /* Skiftet til en ny gruppe: tiden staar stille */
        if (s.skiftVent) {
            if (taelNed(dt)) { lukSkift(); return; }
            huller.forEach(function (h, i) {
                var a = h.aktiv;
                if (a && a.slaaet && a.maal) { a.tilbage -= dt; if (a.tilbage <= 0) ned(i, false); }
            });
            return;
        }
        if (s.skift > 0) {
            s.skift -= dt;
            huller.forEach(function (h, i) {
                var a = h.aktiv;
                if (a && a.slaaet && a.maal) { a.tilbage -= dt; if (a.tilbage <= 0) ned(i, false); }
            });
            if (s.skift <= 0) {
                s.skift = 0;
                $("l1-skift").hidden = true;
                s.naeste = 250;
            }
            return;
        }
        if (s.rekord) s.tid -= dt / 1000;
        s.spilletid += dt / 1000;
        /* Et ramt molekyle gaar ned efter et halvt sekund; et forkert ramt
           bliver staaende, til kortet er lukket */
        huller.forEach(function (h, i) {
            var a = h.aktiv;
            if (!a || (a.slaaet && !a.maal)) return;
            a.tilbage -= dt;
            if (a.tilbage <= 0) ned(i, !a.slaaet);
        });
        s.naeste -= dt;
        var aktive = huller.filter(function (h) { return h.aktiv; }).length;
        var fartNu = tempoTal();
        if (s.naeste <= 0 && aktive < fartNu.maks) {
            var i = frietHul(), st = i >= 0 ? vaelgStof() : null;
            if (st) op(i, st);
            s.naeste = fartNu.nyt * NK.r(0.8, 1.2);
        }
        opdaterTid();
        if (s.rekord && s.tid <= 0) { s.tid = 0; slut("Tiden er gået"); }
    }

    function loekke(t) {
        if (!s || !s.koerer) { raf = 0; return; }
        var dt = sidst ? Math.min(100, t - sidst) : 16;
        sidst = t;
        trin(dt);
        raf = requestAnimationFrame(loekke);
    }

    /* ----- Skiltet oeverst og panelet ---------------------------------------- */
    function etiket() {
        return s.rekord ? "Rekord · gruppe " + (s.grupper + 1) : "Niveau " + (s.nivNr + 1) + " af " + ANTAL;
    }

    function visSkilt(nyt) {
        if (!s) return;
        var m = s.maal;
        var html = '<div class="maalskilt"><span class="ms-etiket">' + etiket() + '</span><span class="ms-foran">' + m.foran + "</span>" +
            '<span class="ms-maal' + (m.test ? " lang" : "") + '">' + m.stort + "</span>" + (m.gruppe ? '<span class="ms-gruppe">' + m.gruppe + "</span>" : "") +
            (s.rekord ? '<span class="ms-serie' + (s.faktor > 1 ? " aktiv" : "") + '">×' + s.faktor + "</span>" :
                '<span class="ms-serie aktiv">' + s.iMaal + " af " + m.antal + "</span>") + "</div>" +
            (s.rekord ? '<div class="tidbar"><i id="l1-tid"></i></div>' : "");
        var k = App().opgave(html, "lag1-opgave");
        if (nyt) { k.classList.remove("nyt"); void k.offsetWidth; k.classList.add("nyt"); }
        opdaterTid();
    }

    function opdaterTid() {
        var i = $("l1-tid");
        if (!i || !s) return;
        var andel = NK.klamp(s.tid / R.TID, 0, 1);
        i.style.width = (andel * 100).toFixed(1) + "%";
        i.className = s.tid < 10 ? "lav" : "";
        var sek = Math.ceil(s.tid);
        if (sek !== s.visteSek) {
            s.visteSek = sek;
            panel();
        }
    }

    function niveauAntal(n) { return C.NIVEAUER[n].maal.reduce(function (a, m) { return a + m[1]; }, 0); }

    function panel() {
        if (!s) return;
        if (s.rekord) {
            App().panel({
                point: s.point,
                tal2: { navn: "Liv", vaerdi: "♥♥♥".slice(0, Math.max(0, s.liv)) + "♡♡♡".slice(0, R.LIV - Math.max(0, s.liv)), klasse: "liv" },
                tal3: { navn: "Tid", vaerdi: Math.ceil(s.tid) + " s" },
                fremgang: { andel: s.iMaal / s.maal.antal, tekst: s.iMaal + " af " + s.maal.antal + " til næste gruppe" }
            });
            return;
        }
        var alt = niveauAntal(s.nivNr);
        App().panel({
            point: s.rigtige, pointNavn: "Rigtige",
            tal2: { navn: "Forkerte", vaerdi: s.forkerte, klasse: "" },
            tal3: { navn: "Niveau", vaerdi: s.nivNr + 1 },
            fremgang: { andel: s.iNiveau / alt, tekst: s.iNiveau + " af " + alt + (s.nivNr + 1 < ANTAL ? " til næste niveau" : " på det sidste niveau") }
        });
    }

    function sidste(stof, ok) {
        var k = D.KLASSER[stof.klasse];
        App().lagkort("Det sidste molekyle", '<div class="sidste-mol" id="l1-sidste"></div>' +
            '<p class="sidste-navn">' + (ok ? '<span class="ok">✓</span> ' : '<span class="nej">✗</span> ') + NK.html(K.navn(stof)) + "</p>" +
            '<p class="sidste-klasse"><b>' + k.navn + "</b> · " + k.gruppe + "</p>");
        K.tegnI($("l1-sidste"), stof, { skala: 34, maksB: 280, maksH: 90, blaek: "#e9edf2" });
    }

    /* ----- Valget paa startkortet og i panelet ------------------------------ */
    function fartHTML() {
        return '<div class="fartknapper" role="group" aria-label="Hastighed">' + C.FARTER.map(function (f, i) {
            return '<button type="button" class="fartknap' + (i === fart ? " valgt" : "") + '" data-fart="' + i + '" aria-pressed="' + (i === fart) + '">' + f.navn + "</button>";
        }).join("") + "</div>";
    }

    function autoHTML() {
        return '<div class="fartknapper" role="group" aria-label="Automatisk skift">' + C.AUTO.map(function (a) {
            return '<button type="button" class="fartknap' + (a === auto ? " valgt" : "") + '" data-auto="' + a + '" aria-pressed="' + (a === auto) + '">' +
                (a ? a + " s" : "Fra") + "</button>";
        }).join("") + "</div>";
    }

    function valgHTML() {
        var st = stjerne();
        var html = '<div class="mk-valg"><div class="tilstande">' +
            '<button type="button" class="tilstandknap' + (tilstand === "standard" ? " valgt" : "") + '" data-tilstand="standard"><b>Standard' +
            (st >= 0 ? ' <span class="stjerne">★</span>' : "") + "</b><small>" +
            (st >= 0 ? "Stjerne i hastigheden " + C.FARTER[st].navn : "Ti niveauer uden ur. Alle ti giver en stjerne.") + "</small></button>" +
            '<button type="button" class="tilstandknap rekord' + (tilstand === "rekord" ? " valgt" : "") + '" data-tilstand="rekord"><b>Rekord</b><small>' +
            "For øvede: alt på én gang og på tid.</small></button></div>";
        if (tilstand === "standard") {
            html += '<div class="mk-fartraekke"><span class="mk-valgtitel">Hastighed</span>' + fartHTML() + "</div>" +
                '<div class="niveaugitter">' + C.NIVEAUER.map(function (b, i) {
                    return '<button type="button" class="niveauknap' + (i === valgtNiv ? " valgt" : "") + (klaret[i] >= 0 ? " klaret" : "") + '" data-niv="' + i + '"><b>' +
                        (i + 1) + (klaret[i] >= 0 ? ' <span class="nk-klaret">✓ ' + C.FARTER[klaret[i]].navn + "</span>" : "") + "</b><small>" + b.navn + "</small></button>";
                }).join("") + "</div>";
        }
        return html + "</div>";
    }

    function valgKlik(el) {
        if (el.hasAttribute("data-tilstand")) {
            tilstand = el.getAttribute("data-tilstand");
            NK.gem(N_TILSTAND, tilstand);
            nulPanel();
        } else if (el.hasAttribute("data-fart")) {
            saetFart(Number(el.getAttribute("data-fart")));
        } else if (el.hasAttribute("data-auto")) {
            saetAuto(Number(el.getAttribute("data-auto")));
        } else if (el.hasAttribute("data-niv")) {
            valgtNiv = Number(el.getAttribute("data-niv"));
        } else return false;
        return true;
    }

    /* Hastigheden kan skiftes undervejs. Niveauet taeller med den langsomste,
       det er spillet med. */
    function saetFart(f) {
        fart = NK.klamp(f, 0, C.FARTER.length - 1);
        NK.gem(N_FART, fart);
        if (erStandard() && s.koerer) {
            s.fart = fart;
            s.nivFart = s.iNiveau === 0 ? fart : Math.min(s.nivFart, fart);
        }
        fartkort();
    }

    function saetAuto(sek) {
        auto = sek;
        NK.gem(N_AUTO, auto);
        if (erStandard() && s.koerer) {
            fjernAuto();
            if (auto && s.venter && !$("valgkort").classList.contains("fejl") && s.rigtige) autoLuk($("valgkort"));
            else if (auto && s.skiftVent) autoLuk($("l1-skift"));
        }
        fartkort();
    }

    function fartkort() {
        var k = $("fartkort");
        k.hidden = !(erStandard() && s.koerer && !$("lag1").hidden);
        /* Rekorderne fylder intet, mens standardudgaven spilles */
        document.querySelector(".rekordkort").hidden = !k.hidden;
        if (k.hidden) return;
        k.innerHTML = "<h2>Hastighed</h2>" + fartHTML() + '<h2 class="fk-auto">Automatisk skift efter</h2>' + autoHTML();
        Array.prototype.forEach.call(k.querySelectorAll("[data-fart], [data-auto]"), function (b) {
            b.addEventListener("click", function () { valgKlik(b); });
        });
    }

    function nulPanel() {
        if (tilstand === "rekord") {
            App().panel({ point: 0, tal2: { navn: "Liv", vaerdi: "♥♥♥", klasse: "liv" }, tal3: { navn: "Tid", vaerdi: R.TID + " s" }, fremgang: null });
        } else {
            App().panel({ point: 0, pointNavn: "Rigtige", tal2: { navn: "Forkerte", vaerdi: 0, klasse: "" }, tal3: { navn: "Niveau", vaerdi: valgtNiv + 1 }, fremgang: null });
        }
    }

    /* ----- Start, pause og slut ---------------------------------------------- */
    function start(niv) {
        stop();
        var rekord = niv === undefined ? tilstand === "rekord" : niv === "rekord";
        s = {
            koerer: true, pauset: false, venter: false, videre: null, autoLuk: 0, skift: 0, skiftVent: false, skiftVist: false,
            rekord: rekord, fart: fart, nivFart: fart, nivNr: -1, klarede: 0, grupper: 0,
            point: 0, liv: R.LIV, tid: R.TID, spilletid: 0, visteSek: -1,
            serie: 0, bedsteSerie: 0, faktor: 1, rigtige: 0, forkerte: 0, smuttede: 0,
            maal: null, maalNr: 0, iMaal: 0, iNiveau: 0, naeste: 600,
            udenMaal: 0, sidsteHuller: [], sidsteStoffer: [], fejl: {}
        };
        App().lagkort("Det sidste molekyle", '<p class="mat">Intet endnu.</p>');
        if (rekord) nyRekordgruppe();
        else saetNiveau(typeof niv === "number" ? niv : valgtNiv, -1);
        fartkort();
        sidst = 0;
        raf = requestAnimationFrame(loekke);
    }

    function stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (s) {
            if (s.koerer && !s.rekord) valgtNiv = s.nivNr;
            s.koerer = false;
            rydBord(true);
        }
        fartkort();
        $("valgkort").hidden = true;
        $("l1-skift").hidden = true;
        $("l1-bord").classList.remove("pauset");
        App().opgave(null);
    }

    function pause() {
        if (!s || !s.koerer || s.pauset) return;
        s.pauset = true;
        $("l1-bord").classList.add("pauset");
    }

    function fortsaet() {
        if (!s || !s.pauset) return;
        s.pauset = false;
        $("l1-bord").classList.remove("pauset");
        sidst = 0;
    }

    function ryd() {
        s.koerer = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        rydBord(true);
        fartkort();
        $("valgkort").hidden = true;
        $("l1-skift").hidden = true;
        App().opgave(null);
    }

    function drillere() {
        var fejl = Object.keys(s.fejl).sort(function (a, b) { return s.fejl[b] - s.fejl[a]; });
        if (!fejl.length) return "";
        return '<div class="mk-drillere"><p class="mk-drilletitel">Det drillede</p><ul>' + fejl.slice(0, 4).map(function (f) {
            var d = f.split("|"), m = maalAf(d[0]);
            var hvad = m.test ? "stoffer, der " + D.TEST[m.test].tekst : D.KLASSER[m.klasse].flertal;
            return "<li>" + NK.stortForbogstav(D.KLASSER[d[1]].navn) + " slået, da du skulle slå " + hvad +
                (s.fejl[f] > 1 ? " (" + s.fejl[f] + " gange)" : "") + "</li>";
        }).join("") + "</ul></div>";
    }

    /* Rekordudgaven */
    function slut(titel) {
        if (!s || !s.koerer) return;
        ryd();
        L.spil("slut");
        App().slut({ titel: titel, point: s.point, niveau: s.grupper + 1, sekunder: s.spilletid, rekord: true,
            linjer: ["<p>Gruppe <b>" + (s.grupper + 1) + "</b> nået · <b>" + s.rigtige + "</b> rigtige slag · bedste serie <b>" + s.bedsteSerie + "</b></p>", drillere()] });
    }

    /* Standardudgaven: alle ti niveauer er klaret (ny: en stjerne mere end foer) */
    function slutStandard(ny) {
        ryd();
        L.spil("maal");
        var st = stjerne();
        valgtNiv = foersteNiveau();
        var naesteFart = st + 1 < C.FARTER.length ? st + 1 : -1;
        var knapper = [];
        if (naesteFart > 0) knapper.push({ tekst: "Prøv i hastigheden " + C.FARTER[naesteFart].navn, hoved: true, goer: function () {
            saetFart(naesteFart);
            valgtNiv = foersteNiveau();
            App().startSpil(valgtNiv);
        } });
        knapper.push({ tekst: "Prøv rekordudgaven", hoved: naesteFart < 0, goer: function () {
            tilstand = "rekord";
            NK.gem(N_TILSTAND, tilstand);
            App().startSpil("rekord");
        } });
        App().slut({ titel: ny ? "Alle ti niveauer er klaret" : "Niveau 10 er klaret", udenPoint: true, rekord: false, point: 0,
            linjer: ['<p class="mk-stjerne">★</p><p>Stjerne i hastigheden <b>' + C.FARTER[st].navn + "</b> · <b>" + s.rigtige + "</b> rigtige slag · <b>" +
                s.forkerte + "</b> " + (s.forkerte === 1 ? "forkert" : "forkerte") + "</p>", drillere()],
            knapper: knapper });
    }

    function tast(e) {
        if (!s || !s.koerer) return false;
        if (e.key === "Enter" || e.key === " ") {
            if (s.videre) { s.videre(); return true; }
            if (s.skiftVent) { lukSkift(); return true; }
            if (s.pauset) { fortsaet(); App().spilknap(); return true; }
            return e.key === " ";
        }
        if (/^[1-9]$/.test(e.key)) {
            var n = Number(e.key);
            var r = 2 - Math.floor((n - 1) / 3), c = (n - 1) % 3;
            slag(r * 3 + c, null);
            return true;
        }
        if (e.key.toLowerCase() === "p") {
            if (s.venter || s.skiftVent) return true;
            if (s.pauset) fortsaet(); else pause();
            App().spilknap();
            return true;
        }
        return false;
    }

    NK.Lag = NK.Lag || {};
    NK.Lag[1] = {
        titel: "Grupperne",
        startTekst: function () {
            return tilstand === "rekord" ?
                "<p>Alle grupper og egenskaber på én gang. Gruppen skifter af sig selv efter 5 til 10 rigtige, og så går det hurtigere. " +
                "Et forkert slag koster et liv. Du har tre liv og " + R.TID + " sekunder.</p>" :
                "<p>Molekylerne dukker op i hullerne. <b>Slå dem, der passer til teksten på det grønne bånd</b>, før de forsvinder igen.</p>";
        },
        startKnap: function () { return tilstand === "rekord" ? "Start" : "Start niveau " + (valgtNiv + 1); },
        medRekord: function () { return tilstand === "rekord"; },
        rekordTekst: "i rekordudgaven",
        init: init,
        valgHTML: valgHTML,
        valgKlik: valgKlik,
        vis: function () {
            $("lag1").hidden = false;
            nulPanel();
            App().lagkort("Det sidste molekyle", '<p class="mat">Intet endnu.</p>');
        },
        skjul: function () { stop(); $("lag1").hidden = true; fartkort(); },
        start: function (valg) { start(valg); },
        stop: stop,
        koerer: function () { return !!(s && s.koerer); },
        pause: pause,
        fortsaet: fortsaet,
        pauset: function () { return !!(s && s.pauset); },
        tast: tast,
        /* Til selvtesten */
        _s: function () { return s; },
        _start: start,
        _huller: function () { return huller; },
        _slag: slag,
        _lukSkift: lukSkift,
        _klaret: function () { return klaret; },
        _nulstil: function () { for (var i = 0; i < ANTAL; i++) klaret[i] = -1; NK.gem(N_KLARET, klaret); valgtNiv = 0; },
        _stjerne: stjerne,
        _tempo: tempoTal,
        _trin: function (dt) { if (s) trin(dt); }
    };
}());
