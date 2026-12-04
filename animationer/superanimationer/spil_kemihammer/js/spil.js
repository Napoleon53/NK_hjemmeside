/* =====================================================================
   spil.js - Kemihammeren: kort dukker op i ni huller, og eleven slaar dem,
   der passer til teksten paa det groenne baand

   Samme spil som fane 1 i Syntesemester (sb4.7_syntesemester/js/lag1.js),
   men med kort fra hele Kemi C (js/data.js). To udgaver pr. kapitel:
     standard  6 eller 7 niveauer uden ur, liv og point. Fire hastigheder,
               klik mellem niveauerne (eller automatisk skift i panelet) og
               en stjerne, naar alle kapitlets niveauer er klaret.
     rekord    begynder i den hurtigste hastighed, 5-10 slag pr. maal,
               skifter uden klik, tre liv og ur. Et kapitel eller alle.

   Link til et kapitel: index.html#k1 til #k8.
   Tasterne 1-9 slaar som et numerisk tastatur (7 8 9 foroven).

   Fagordsudgaven (2. dec. 2026, js/fagordsaet.js): fanen Fagord. Forklaringen
   staar paa baandet, og eleven slaar fagordet. Niveauerne er bogens afsnit,
   og et forkert slag faar forklaringen til at komme igen senere i niveauet.
   kap er da et saet ({ fagord: true, ... }) i stedet for et kapitel. Links:
   #c1 til #c8 og #b1 til #b8 (hele kapitlet, med top 10), #kort=<saet>
   (det valgte paa bogens fagordsside) og #fagord (det sidste saet).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var C = D.SPIL;
    var R = C.REKORD;
    var FF = C.FAGORD;
    var F = NK.Fagord;
    var L = NK.Spillyd;
    var $ = NK.el;

    var N = { tilstand: "nk-kemihammer-tilstand", fart: "nk-kemihammer-fart", auto: "nk-kemihammer-auto",
              klaret: "nk-kemihammer-klaret", rekord: "nk-kemihammer-rekord", omfang: "nk-kemihammer-omfang",
              fklaret: "nk-kemihammer-fagord-klaret", fsaet: "nk-kemihammer-fagord-saet" };

    var huller = [];
    var s = null;                 /* spillet, der koerer (eller det sidste) */
    var raf = 0, sidst = 0;
    var kap = D.kapitel(1);       /* kapitlet med kategorier, eller et saet fagord */
    var linkSaet = null, linkHash = "";   /* saettet fra bogens fagordsside (#kort=...) */
    var fagordNoegle = F.findes(NK.hent(N.fsaet, "")) ? NK.hent(N.fsaet, "") : "c1";
    var fklaret = NK.hent(N.fklaret, null) || {};
    var tilstand = NK.hent(N.tilstand, "standard") === "rekord" ? "rekord" : "standard";
    var omfang = NK.hent(N.omfang, "kapitel") === "alle" ? "alle" : "kapitel";
    var fart = NK.klamp(Number(NK.hent(N.fart, 0)) || 0, 0, C.FARTER.length - 1);
    var auto = C.AUTO.indexOf(Number(NK.hent(N.auto, 0))) >= 0 ? Number(NK.hent(N.auto, 0)) : 0;
    var klaret = laesKlaret();
    var valgtNiv = 0;
    var enter = null;             /* det, Enter goer paa start- og slutkortet */
    var lister = {}, spurgt = {}; /* top 10 pr. liste, naar scriptet har svaret */
    var visIgen = null;           /* tegner kortet igen, naar listen kommer */

    /* ----- Det, eleven har naaet --------------------------------------------- */
    function laesKlaret() {
        var g = NK.hent(N.klaret, null) || {}, ud = {};
        D.KAPITLER.forEach(function (k) {
            var l = g[k.nr] || [];
            ud[k.nr] = k.niveauer.map(function (n, i) { return typeof l[i] === "number" ? NK.klamp(l[i], -1, C.FARTER.length - 1) : -1; });
        });
        return ud;
    }
    /* Det klarede i et kapitel eller et saet: hastigheden pr. niveau (-1: ikke klaret).
       I fagordsudgaven gemmes det efter niveauets navn, saa et nyt fagord i bogen ikke
       flytter det klarede over paa et andet niveau. */
    function kl(k) {
        k = k || kap;
        if (!k.fagord) return klaret[k.nr];
        var g = fklaret[k.noegle] || {};
        return k.niveauer.map(function (n) { var v = g[n.navn]; return typeof v === "number" ? NK.klamp(v, -1, C.FARTER.length - 1) : -1; });
    }
    function saetKl(n, v) {
        if (!kap.fagord) { klaret[kap.nr][n] = v; NK.gem(N.klaret, klaret); return; }
        var g = fklaret[kap.noegle] = fklaret[kap.noegle] || {};
        g[kap.niveauer[n].navn] = v;
        NK.gem(N.fklaret, fklaret);
    }
    function antal() { return kap.niveauer.length; }
    function foersteNiveau() {
        var l = kl(), i;
        for (i = 0; i < l.length; i++) if (l[i] < 0) return i;
        for (i = 0; i < l.length; i++) if (l[i] < fart) return i;
        return 0;
    }
    /* Stjernens hastighed: alle kapitlets niveauer er klaret i mindst den */
    function stjerne(k) { return Math.min.apply(null, kl(typeof k === "number" ? D.kapitel(k) : k)); }
    function rekordNoegle() { return kap.fagord ? kap.noegle : (omfang === "alle" ? "alle" : String(kap.nr)); }
    function rekord() { return Number((NK.hent(N.rekord, null) || {})[rekordNoegle()]) || 0; }
    function gemRekord(noegle, point) {
        var r = NK.hent(N.rekord, null) || {};
        if (point <= (Number(r[noegle]) || 0)) return false;
        r[noegle] = point;
        NK.gem(N.rekord, r);
        return true;
    }
    /* ----- Top 10 (kun i rekordudgaven) ------------------------------------------ */
    /* Kategorierne: spil10-k1 til -k8 og spil10-alle. Fagordene: spil10-c1 til -c8 og
       spil10-b1 til -b8, kun for hele kapitler. Et udvalg af fagord har ingen liste. */
    function listeNavn(noegle) {
        if (noegle === "alle") return "spil10-alle";
        if (/^[1-8]$/.test(noegle)) return "spil10-k" + noegle;
        if (/^[cb][1-8]$/.test(noegle)) return "spil10-" + noegle;
        return null;
    }
    function hentListe() {
        var l = listeNavn(rekordNoegle());
        if (!l || spurgt[l]) return;
        spurgt[l] = true;
        NK.Topliste.hent(l).then(function (d) {
            if (!d) { spurgt[l] = false; return; }
            lister[l] = d;
            if (!koerer() && visIgen && listeNavn(rekordNoegle()) === l) visIgen();
        });
    }
    function sendResultat() {
        var l = listeNavn(s.noegle);
        if (!l || !lister[l]) return;
        NK.Topliste.send(l, { point: s.point, niveau: s.grupper + 1, sekunder: s.spilletid }).then(function (d) {
            if (!d) return;
            lister[l] = d;
            if (!koerer() && visIgen) visIgen();
        });
    }
    function listeHTML(noegle) {
        var l = listeNavn(noegle) && lister[listeNavn(noegle)];
        if (!l) return "";
        function ol(rk) {
            if (!rk.length) return '<li class="tom">Ingen endnu</li>';
            return rk.map(function (r) { return "<li><span>" + NK.html(String(r.navn)) + "</span><b>" + (Math.floor(Number(r.point)) || 0) + "</b></li>"; }).join("");
        }
        return '<div class="mk-liste"><div class="mk-kol"><h3>Top 10 denne uge</h3><ol class="topliste">' + ol(l.uge) +
            '</ol></div><div class="mk-kol"><h3>Top 10 alle tider</h3><ol class="topliste">' + ol(l.alle) + "</ol></div></div>";
    }
    /* Navnet skrives foer spillet: resultatet sendes, naar det er slut */
    function navnHTML(noegle) {
        if (!listeNavn(noegle) || !lister[listeNavn(noegle)]) return "";
        return '<div class="mk-navn"><label for="navnefelt">Navn til top 10</label><input type="text" id="navnefelt" maxlength="20" placeholder="Anonym" ' +
            'autocomplete="off" spellcheck="false" value="' + NK.html(NK.Topliste.navn()) + '"></div>';
    }
    function bindNavn() {
        var f = $("navnefelt");
        if (f) f.addEventListener("input", function () { NK.Topliste.navn(f.value); });
    }

    function erStandard() { return !!(s && !s.rekord); }
    function koerer() { return !!(s && s.koerer); }

    /* ----- Kortets indhold ------------------------------------------------------- */
    function markup(t) {
        return NK.html(t).replace(/_([^_]+)_/g, "<i>$1</i>").replace(/\{([^|}]*)\|([^}]*)\}/g, '<span class="broek"><span>$1</span><span>$2</span></span>');
    }
    /* En saetning med stort begyndelsesbogstav og punktum */
    function saetning(x) { return NK.stortForbogstav(x) + (/[.?!]$/.test(x) ? "" : "."); }
    function navnAf(k) { return k.mol ? k.om.split(", ")[0] : (k.fagord ? NK.html(k.t) : markup(k.t)); }

    var REG = {};
    function molekyle(smiles) {
        if (REG[smiles]) return REG[smiles];
        var mol = NK.Smiles.laes(smiles);
        NK.Layout.zigzag(mol, NK.Navn.analyser(mol));
        REG[smiles] = mol;
        return mol;
    }
    function svg(smiles, skala, blaek) {
        var mol = molekyle(smiles);
        var g = NK.Struktur.geometri(mol, { skala: skala, stil: "zigzag", farve: blaek, skrift: Math.max(13, Math.round(skala * 0.46)), linje: Math.max(1.6, skala * 0.06) });
        var pad = skala * 0.45, x0 = g.x0 - pad, y0 = g.y0 - pad, b = g.x1 - g.x0 + 2 * pad, h = g.y1 - g.y0 + 2 * pad;
        if (b < skala * 1.6) { x0 -= (skala * 1.6 - b) / 2; b = skala * 1.6; }
        if (h < skala * 1.2) { y0 -= (skala * 1.2 - h) / 2; h = skala * 1.2; }
        var d = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [x0, y0, b, h].map(function (t) { return +t.toFixed(1); }).join(" ") +
            '" data-b="' + b.toFixed(1) + '" data-h="' + h.toFixed(1) + '" aria-hidden="true"><g stroke-linecap="round">'];
        g.linjer.forEach(function (l) {
            d.push('<line x1="' + l.x1.toFixed(1) + '" y1="' + l.y1.toFixed(1) + '" x2="' + l.x2.toFixed(1) + '" y2="' + l.y2.toFixed(1) +
                '" stroke="' + l.farve + '" stroke-width="' + l.b.toFixed(2) + '"/>');
        });
        d.push("</g>");
        g.tekster.forEach(function (t) {
            var m = /^600 ([\d.]+)px/.exec(t.font);
            d.push('<text x="' + t.x.toFixed(1) + '" y="' + (t.y + t.h * 0.04).toFixed(1) + '" font-family="Segoe UI, Arial, sans-serif" font-weight="600" font-size="' +
                (m ? m[1] : 16) + '" fill="' + t.farve + '" text-anchor="' + (t.juster === "left" ? "start" : (t.juster === "right" ? "end" : "middle")) +
                '" dominant-baseline="central">' + NK.html(t.t) + "</text>");
        });
        return d.join("") + "</svg>";
    }
    /* Saetter kortet ind i et element, saa det fylder hoejst b x h px */
    function tegn(el, k, b, h, skala, blaek) {
        if (k.mol) {
            el.innerHTML = svg(k.t, skala || 46, blaek || "#1d2433");
            var e = el.firstChild, bb = Number(e.getAttribute("data-b")), hh = Number(e.getAttribute("data-h"));
            var f = Math.min(1, b / bb, h / hh);
            e.setAttribute("width", Math.round(bb * f));
            e.setAttribute("height", Math.round(hh * f));
            return;
        }
        el.innerHTML = '<span class="tk">' + (k.fagord ? NK.html(k.t) : markup(k.t)) + "</span>";
        var sp = el.firstChild, px = Math.min(44, h * 0.6);
        sp.style.display = "inline-block";
        function passer(str) { sp.style.fontSize = str + "px"; return sp.offsetWidth <= b && sp.offsetHeight <= h; }
        while (px > 17 && !passer(px)) px -= 1;
        if (passer(px)) return;
        /* En lang tekst brydes over flere linjer */
        sp.classList.add("bryd");
        sp.style.maxWidth = b + "px";
        px = Math.min(22, h * 0.3);
        while (px > 13 && !passer(px)) px -= 1;
    }

    /* ----- Maalet, tempoet og puljen --------------------------------------------- */
    function saetMaal(k, noegle, ant) {
        var m = k.maal[noegle];
        s.maal = { m: m, antal: ant, kapitel: k };
        s.iMaal = 0;
        s.udenMaal = 0;
    }
    /* Fagordsudgaven: maalet er ét fagord, og forklaringen staar paa baandet. De forkerte
       kort er faste for forklaringen: helst fra samme niveau og aldrig et ord, der betyder
       det samme (F.SAMME). */
    function saetFagordMaal(o) {
        s.maal = { o: o, m: null, antal: 1, kapitel: kap, forkerte: F.forkerte(kap, o, FF.FORKERTE) };
        s.iMaal = 0;
        s.udenMaal = 0;
    }
    function tempoTal() {
        if (!s.rekord) return C.FARTER[s.fart];
        var b = C.FARTER[kap.fagord ? FF.FART : R.FART], k = Math.pow(kap.fagord ? FF.HURTIGERE : R.HURTIGERE, s.grupper);
        return { oppe: Math.max(R.MIN_OPPE, Math.round(b.oppe * k)), nyt: Math.max(R.MIN_NYT, Math.round(b.nyt * k)), maks: b.maks };
    }
    function erMaal(k) { return s.maal.o ? k.id === s.maal.o.id : D.passer(k, s.maal.m) === true; }

    /* ----- Hullerne ----------------------------------------------------------------- */
    function tastFor(i) { return (2 - Math.floor(i / 3)) * 3 + i % 3 + 1; }
    function lavHuller() {
        var bord = $("bord");
        for (var i = 0; i < 9; i++) {
            var h = document.createElement("div");
            h.className = "hul";
            h.innerHTML = '<div class="hul-bag"></div><div class="vindue"><div class="molkort"><div class="mk-mol"></div></div></div>' +
                '<div class="hul-for"></div><span class="hul-tast">' + tastFor(i) + "</span>";
            bord.appendChild(h);
            var o = { el: h, kort: h.querySelector(".molkort"), mol: h.querySelector(".mk-mol"), aktiv: null };
            huller.push(o);
            (function (idx) {
                o.kort.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); slag(idx, e); });
            }(i));
        }
        bord.addEventListener("pointerdown", function (e) { if (koerer()) bonk(e.clientX, e.clientY, true); });
    }
    function scenePunkt(x, y) {
        var r = $("scene").getBoundingClientRect();
        return { x: x - r.left, y: y - r.top };
    }
    function bonk(cx, cy, tom) {
        var p = scenePunkt(cx, cy), b = document.createElement("div");
        b.className = "bonk" + (tom ? " tom" : "");
        b.style.left = p.x + "px";
        b.style.top = p.y + "px";
        $("popper").appendChild(b);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 380);
    }
    function pop(x, y, tekst, klasse) {
        var p = document.createElement("div");
        p.className = "pop " + klasse;
        p.textContent = tekst;
        p.style.left = x + "px";
        p.style.top = y + "px";
        $("popper").appendChild(p);
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1100);
    }
    var toastTid = null;
    function toast(tekst) {
        var t = $("toast");
        t.className = "toast";
        t.textContent = tekst;
        t.hidden = false;
        void t.offsetWidth;
        t.classList.add("vis");
        clearTimeout(toastTid);
        toastTid = setTimeout(function () { t.hidden = true; }, 2700);
    }
    function op(i, k) {
        var h = huller[i];
        h.aktiv = { k: k, maal: erMaal(k), tilbage: tempoTal().oppe * NK.r(0.9, 1.1), slaaet: false };
        h.kort.className = "molkort";
        var r = h.kort.getBoundingClientRect();
        tegn(h.mol, k, Math.max(60, r.width - 22), Math.max(34, r.height - 20));
        void h.kort.offsetWidth;
        h.kort.classList.add("op");
        s.sidsteHuller.push(i);
        if (s.sidsteHuller.length > 3) s.sidsteHuller.shift();
        s.sidsteKort.push(k.id);
        if (s.sidsteKort.length > 5) s.sidsteKort.shift();
        L.spil("op");
    }
    function ned(i, smuttet) {
        var h = huller[i];
        if (!h.aktiv) return;
        if (smuttet && h.aktiv.maal && !h.aktiv.slaaet) {
            s.serie = 0;
            s.faktor = 1;
            L.spil("smut");
            visBaand(false);
        }
        h.aktiv = null;
        h.kort.classList.remove("op");
    }
    function rydBord(alle) { huller.forEach(function (h, i) { if (h.aktiv && (alle || !h.aktiv.slaaet)) ned(i, false); }); }
    function vaelgFagord(paa) {
        var o = s.maal.o, nej = s.maal.forkerte.filter(function (k) { return !paa[k.id]; });
        var friske = nej.filter(function (k) { return s.sidsteKort.slice(-2).indexOf(k.id) < 0; });
        var valgt = null;
        if (!paa[o.id] && (Math.random() < FF.ANDEL || s.udenMaal >= FF.UDEN || !nej.length)) valgt = o;
        else if (nej.length) valgt = NK.tilfaeldig(friske.length ? friske : nej);
        if (valgt) s.udenMaal = valgt === o ? 0 : s.udenMaal + 1;
        return valgt;
    }
    function vaelgKort() {
        var paa = {}, ja = [], nej = [];
        huller.forEach(function (h) { if (h.aktiv) paa[h.aktiv.k.id] = true; });
        if (s.maal.o) return vaelgFagord(paa);
        s.maal.kapitel.puljer[s.maal.m.pulje].forEach(function (k) {
            var p = D.passer(k, s.maal.m);
            if (p === null || paa[k.id]) return;
            (p ? ja : nej).push(k);
        });
        function fra(l) {
            var friske = l.filter(function (x) { return s.sidsteKort.indexOf(x.id) < 0; });
            return NK.tilfaeldig(friske.length ? friske : l);
        }
        var valgt = null;
        if ((Math.random() < C.ANDEL_MAAL || s.udenMaal >= 2) && ja.length) valgt = fra(ja);
        else if (nej.length) valgt = fra(nej);
        else if (ja.length) valgt = fra(ja);
        if (valgt) s.udenMaal = erMaal(valgt) ? 0 : s.udenMaal + 1;
        return valgt;
    }
    function frietHul() {
        var frie = [];
        huller.forEach(function (h, i) { if (!h.aktiv && s.sidsteHuller.indexOf(i) < 0) frie.push(i); });
        if (!frie.length) huller.forEach(function (h, i) { if (!h.aktiv) frie.push(i); });
        return frie.length ? NK.tilfaeldig(frie) : -1;
    }

    /* ----- Slaget ---------------------------------------------------------------------- */
    function slag(i, e) {
        if (!koerer()) return;
        if (s.pauset || s.venter || s.skift > 0 || s.skiftVent) { blink(); return; }
        var h = huller[i], r = h.el.getBoundingClientRect();
        var tom = !h.aktiv || h.aktiv.slaaet;
        if (e) bonk(e.clientX, e.clientY, tom); else bonk(r.left + r.width / 2, r.top + r.height * 0.45, tom);
        if (tom) return;
        var a = h.aktiv, p = scenePunkt(r.left + r.width / 2, r.top + r.height * 0.25);
        a.slaaet = true;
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
                pop(p.x, p.y, "+" + gevinst, "plus");
            } else pop(p.x, p.y, "✓", "plus");
            L.spil("bonk", { faktor: s.faktor });
            sidste(a.k, true);
            a.tilbage = s.rekord ? 520 : 800;
            visBaand(false);
            panel();
            if (s.iMaal >= s.maal.antal) naesteMaal();
        } else {
            s.forkerte++;
            s.serie = 0;
            s.faktor = 1;
            if (s.rekord) s.liv--;
            s.fejl.push({ k: a.k, m: s.maal.m, o: s.maal.o });
            if (s.maal.o) igenSenere(s.maal.o);
            h.kort.classList.add("forkert");
            L.spil("forkert");
            pop(p.x, p.y, s.rekord ? "−1 liv" : "✗", "minus");
            sidste(a.k, false);
            panel();
            visBaand(false);
            fejlKort(a.k, function () {
                ned(i, false);
                if (s.rekord && s.liv <= 0) slutRekord("Tre forkerte slag");
            });
        }
    }
    function blink() {
        var v = $("valgkort");
        if (v.hidden) return;
        v.classList.remove("blink");
        void v.offsetWidth;
        v.classList.add("blink");
    }

    /* ----- Kortene midt i scenen ------------------------------------------------------- */
    function visValg(html, klasse, videre) {
        var v = $("valgkort");
        v.className = "valgkort " + klasse;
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
    }
    function knap(tekst) {
        return '<div class="vk-knapper"><button class="knap stor blaa" type="button" id="vk-videre">' + tekst + " ↵</button></div>";
    }
    function fejlKort(k, videre) {
        var m = s.maal.m;
        if (s.maal.o) {
            /* Fagordet, der blev slaaet, forklares. Det rigtige fagord siges ikke: forklaringen
               bliver paa baandet, og den kommer igen senere i niveauet. */
            visValg('<p class="vk-titel">Forkert slag</p><div class="vk-kort fagordkort">' + NK.html(k.t) + "</div>" +
                '<p class="vk-tekst"><b>' + NK.html(NK.stortForbogstav(k.fuld || k.t)) + ":</b> " + NK.html(saetning(k.lang)) + "</p>" +
                '<p class="vk-tekst">Find fagordet til forklaringen på båndet. Den kommer igen senere.</p>' +
                knap(!s.rekord || s.liv > 0 ? "Fortsæt" : "Se resultatet"), "fejl", videre);
            return;
        }
        visValg('<p class="vk-titel">Forkert slag</p><div class="vk-kort" id="vk-kort"></div>' +
            '<p class="vk-tekst">' + saetning(k.om) + "</p>" +
            '<p class="vk-tekst"><b>Du skal slå ' + m.tekst + (m.linje ? " (" + m.linje + ")" : "") + ".</b> " + m.hvorfor + "</p>" +
            knap(!s.rekord || s.liv > 0 ? "Fortsæt" : "Se resultatet"), "fejl", videre);
        if (k.mol) tegn($("vk-kort"), k, 300, 110, 42); else $("vk-kort").innerHTML = markup(k.t);
    }
    function niveauKort(n, klaretNu, videre) {
        var b = kap.niveauer[n], m = s.maal.m;
        if (kap.fagord) {
            visValg('<p class="vk-titel">' + (klaretNu >= 0 ? '<span class="vk-klaret">✓ Niveau ' + (klaretNu + 1) + " er klaret</span>" : "") +
                "Niveau " + (n + 1) + " af " + antal() + ": " + NK.html(b.navn) + "</p>" +
                '<div class="vk-tests vk-fagord"><p><b>' + b.ord.length + " fagord:</b> " + b.ord.map(function (o) { return NK.html(o.t); }).join(", ") + "</p></div>" +
                '<p class="vk-foerst">Slå det fagord, der passer til <b>forklaringen på båndet</b></p>' + knap("Start"), "ny", videre);
            if (auto && klaretNu >= 0) autoLuk($("valgkort"));
            return;
        }
        visValg('<p class="vk-titel">' + (klaretNu >= 0 ? '<span class="vk-klaret">✓ Niveau ' + (klaretNu + 1) + " er klaret</span>" : "") +
            "Niveau " + (n + 1) + " af " + antal() + ": " + b.navn + "</p>" +
            '<div class="vk-tests">' + b.maal.map(function (x) {
                var y = kap.maal[x[0]];
                return "<p><b>" + NK.stortForbogstav(y.tekst) + ":</b> " + y.hvem + "</p>";
            }).join("") + "</div>" +
            '<p class="vk-foerst">Først: slå alle <b>' + m.tekst + "</b></p>" + knap("Start"), "ny", videre);
        if (auto && klaretNu >= 0) autoLuk($("valgkort"));
    }

    /* ----- Automatisk skift ------------------------------------------------------------ */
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
    function taelNed(dt) {
        if (!(s.autoLuk > 0)) return false;
        s.autoLuk -= dt;
        var bar = document.querySelector(".vk-auto i");
        if (bar) bar.style.width = (NK.klamp(s.autoLuk / (auto * 1000 || 1), 0, 1) * 100).toFixed(1) + "%";
        return s.autoLuk <= 0;
    }

    /* Boksen med det naeste maal. I standardudgaven venter den paa et klik */
    function visSkift() {
        var el = $("skift"), m = s.maal.m, vent = !s.rekord;
        el.innerHTML = '<span class="sk-titel">' + (s.rekord && omfang === "alle" ? "Kapitel " + s.maal.kapitel.nr + ": " + s.maal.kapitel.navn :
            (s.rigtige === 0 ? "Først" : "Næste")) + "</span>" +
            '<span class="sk-foran">Slå alle</span><span class="sk-stort' + (m.tekst.length > 18 ? " lang" : "") + '">' + m.tekst + "</span>" +
            (m.linje ? '<span class="sk-gruppe">' + m.linje + "</span>" : "") +
            (vent ? '<button class="knap stor blaa" type="button" id="sk-videre">Start ↵</button>' : "");
        el.className = "maalskift" + (vent ? " vent" : "");
        el.hidden = false;
        void el.offsetWidth;
        el.classList.add("vis");
        if (vent) {
            s.skift = 0;
            s.skiftVent = true;
            $("sk-videre").addEventListener("click", lukSkift);
            if (auto) autoLuk(el);
        } else s.skift = C.SKIFT_MS;
        rydBord(false);
        L.spil("niveau");
    }
    function lukSkift() {
        if (!s || !s.skiftVent) return;
        s.skiftVent = false;
        s.autoLuk = 0;
        $("skift").hidden = true;
        s.naeste = 250;
        sidst = 0;
    }

    /* ----- Forloebet ---------------------------------------------------------------------- */
    function saetNiveau(n, klaretNu) {
        s.nivNr = n;
        s.nivFart = s.fart;
        s.maalNr = 0;
        s.iNiveau = 0;
        s.naeste = 400;
        if (kap.fagord) {
            s.koe = NK.bland(kap.niveauer[n].ord);
            s.igen = {};
            s.nivIalt = s.koe.length;
            saetFagordMaal(s.koe.shift());
        } else saetMaal(kap, kap.niveauer[n].maal[0][0], kap.niveauer[n].maal[0][1]);
        rydBord(false);
        visBaand(true);
        panel();
        niveauKort(n, klaretNu, function () { s.naeste = 250; sidst = 0; });
    }
    function nytRekordmaal() {
        var mulige = [];
        (omfang === "alle" ? D.KAPITLER : [kap]).forEach(function (k) {
            Object.keys(k.maal).forEach(function (m) { if (!s.maal || k.maal[m] !== s.maal.m) mulige.push([k, m]); });
        });
        var v = NK.tilfaeldig(mulige);
        saetMaal(v[0], v[1], R.PR_MAAL[0] + Math.floor(Math.random() * (R.PR_MAAL[1] - R.PR_MAAL[0] + 1)));
        visBaand(true);
        panel();
        visSkift();
    }
    /* Fagordsudgaven: en ny forklaring paa baandet uden boks. Kortene, der ikke er slaaet,
       gaar ned, og der gaar et kort ophold, foer det naeste kort kommer op. */
    function nytFagord(o) {
        saetFagordMaal(o);
        rydBord(false);
        s.naeste = FF.PAUSE;
        visBaand(true);
        panel();
    }
    /* Rekorden tager forklaringerne fra hele saettet i tilfaeldig orden og begynder forfra,
       naar de er brugt */
    function nytRekordFagord() {
        if (!s.koe.length) {
            var nu = s.maal && s.maal.o;
            s.koe = NK.bland(kap.ord.filter(function (o) { return o !== nu; }));
            if (nu) s.koe.push(nu);
        }
        nytFagord(s.koe.shift());
    }
    /* Et forkert slag: forklaringen kommer én gang til, efter to andre */
    function igenSenere(o) {
        if (s.igen[o.id]) return;
        s.igen[o.id] = true;
        if (!s.rekord) s.ekstra++;
        s.koe.splice(Math.min(s.koe.length, 2), 0, o);
    }
    function naesteMaal() {
        if (kap.fagord) {
            if (s.rekord) {
                s.grupper++;
                s.tid += FF.TID_PR_ORD;
                s.igen = {};
                nytRekordFagord();
                return;
            }
            if (!s.koe.length) { niveauKlaret(); return; }
            nytFagord(s.koe.shift());
            return;
        }
        if (s.rekord) {
            s.grupper++;
            s.tid += R.TID_PR_GRUPPE;
            toast("Hurtigere · +" + R.TID_PR_GRUPPE + " sekunder");
            nytRekordmaal();
            return;
        }
        var b = kap.niveauer[s.nivNr];
        s.maalNr++;
        if (s.maalNr >= b.maal.length) { niveauKlaret(); return; }
        saetMaal(kap, b.maal[s.maalNr][0], b.maal[s.maalNr][1]);
        visBaand(true);
        panel();
        visSkift();
    }
    function niveauKlaret() {
        var n = s.nivNr, foer = stjerne(), l = kl();
        saetKl(n, Math.max(l[n], s.nivFart));
        l = kl();
        stjerner();
        var mangler = l.map(function (v, i) { return v < 0 ? i : -1; }).filter(function (i) { return i >= 0; });
        var naeste = n + 1 < antal() ? n + 1 : (mangler.length ? mangler[0] : -1);
        if (stjerne() > foer || naeste < 0) { slutStandard(stjerne() > foer); return; }
        L.spil("maal");
        saetNiveau(naeste, n);
    }
    function trin(dt) {
        if (!koerer() || s.pauset) return;
        if (s.venter) { if (taelNed(dt) && s.videre) s.videre(); return; }
        if (s.skiftVent || s.skift > 0) {
            if (s.skiftVent && taelNed(dt)) { lukSkift(); return; }
            huller.forEach(function (h, i) {
                var a = h.aktiv;
                if (a && a.slaaet && a.maal) { a.tilbage -= dt; if (a.tilbage <= 0) ned(i, false); }
            });
            if (s.skift > 0) {
                s.skift -= dt;
                if (s.skift <= 0) { s.skift = 0; $("skift").hidden = true; s.naeste = 250; }
            }
            return;
        }
        if (s.rekord) s.tid -= dt / 1000;
        s.spilletid += dt / 1000;
        huller.forEach(function (h, i) {
            var a = h.aktiv;
            if (!a || (a.slaaet && !a.maal)) return;
            a.tilbage -= dt;
            if (a.tilbage <= 0) ned(i, !a.slaaet);
        });
        s.naeste -= dt;
        var f = tempoTal();
        if (s.naeste <= 0 && huller.filter(function (h) { return h.aktiv; }).length < f.maks) {
            var i = frietHul(), k = i >= 0 ? vaelgKort() : null;
            if (k) op(i, k);
            s.naeste = f.nyt * NK.r(0.8, 1.2);
        }
        opdaterTid();
        if (s.rekord && s.tid <= 0) { s.tid = 0; slutRekord("Tiden er gået"); }
    }
    function loekke(t) {
        if (!koerer()) { raf = 0; return; }
        var dt = sidst ? Math.min(100, t - sidst) : 16;
        sidst = t;
        trin(dt);
        raf = requestAnimationFrame(loekke);
    }

    /* ----- Baandet og panelet -------------------------------------------------------------- */
    function etiket() { return s.rekord ? "Rekord · " + (s.grupper + 1) : "Niveau " + (s.nivNr + 1) + " af " + antal(); }
    function visBaand(nyt) {
        var m = s.maal.m, k = $("opgavekort");
        k.className = "opgavekort lag1-opgave";
        if (s.maal.o) {
            var o = s.maal.o, alt = s.nivIalt + s.ekstra;
            k.classList.add("fagordbaand");
            k.innerHTML = '<div class="maalskilt"><span class="ms-etiket">' + etiket() + '</span><span class="ms-foran">Slå fagordet til forklaringen</span>' +
                (s.rekord ? '<span class="ms-serie' + (s.faktor > 1 ? " aktiv" : "") + '">×' + s.faktor + "</span>" :
                    '<span class="ms-serie aktiv">' + s.iNiveau + " af " + alt + "</span>") + "</div>" +
                '<p class="ms-forklaring' + (o.om.length > 70 ? " lang" : "") + '">' + NK.html(o.om) + "</p>" +
                (s.rekord ? '<div class="tidbar"><i id="tid"></i></div>' : "");
            k.hidden = false;
            if (nyt) { void k.offsetWidth; k.classList.add("nyt"); }
            opdaterTid();
            return;
        }
        k.innerHTML = '<div class="maalskilt"><span class="ms-etiket">' + etiket() + '</span><span class="ms-foran">Slå alle</span><span class="ms-maal' +
            (m.tekst.length > 22 ? " lang" : "") + '">' + m.tekst + "</span>" + (m.linje ? '<span class="ms-gruppe">' + m.linje + "</span>" : "") +
            (s.rekord ? '<span class="ms-serie' + (s.faktor > 1 ? " aktiv" : "") + '">×' + s.faktor + "</span>" :
                '<span class="ms-serie aktiv">' + s.iMaal + " af " + s.maal.antal + "</span>") + "</div>" +
            (s.rekord ? '<div class="tidbar"><i id="tid"></i></div>' : "");
        k.hidden = false;
        if (nyt) { void k.offsetWidth; k.classList.add("nyt"); }
        opdaterTid();
    }
    function opdaterTid() {
        var i = $("tid");
        if (!i || !s) return;
        i.style.width = (NK.klamp(s.tid / R.TID, 0, 1) * 100).toFixed(1) + "%";
        i.className = s.tid < 10 ? "lav" : "";
        var sek = Math.ceil(s.tid);
        if (sek !== s.visteSek) { s.visteSek = sek; panel(); }
    }
    function tal(a, b, c, klasse) {
        NK.saetTekst("tal1-navn", a[0]); NK.saetTekst("tal1", String(a[1]));
        NK.saetTekst("tal2-navn", b[0]); NK.saetTekst("tal2", String(b[1]));
        $("tal2").className = klasse || "";
        NK.saetTekst("tal3-navn", c[0]); NK.saetTekst("tal3", String(c[1]));
    }
    function fremgang(andel, tekst) {
        $("fremgang").hidden = andel === null;
        if (andel === null) return;
        $("fremgang-bar").style.width = Math.round(NK.klamp(andel, 0, 1) * 100) + "%";
        NK.saetTekst("fremgang-tekst", tekst);
    }
    function panel() {
        if (!koerer()) {
            if (tilstand === "rekord") tal(["Point", 0], ["Liv", "♥♥♥"], ["Tid", R.TID + " s"], "liv");
            else tal(["Rigtige", 0], ["Forkerte", 0], ["Niveau", valgtNiv + 1]);
            fremgang(null);
            return;
        }
        if (s.rekord) {
            tal(["Point", s.point], ["Liv", "♥♥♥".slice(0, Math.max(0, s.liv)) + "♡♡♡".slice(0, R.LIV - Math.max(0, s.liv))], ["Tid", Math.ceil(s.tid) + " s"], "liv");
            if (kap.fagord) fremgang(null);
            else fremgang(s.iMaal / s.maal.antal, s.iMaal + " af " + s.maal.antal + " til næste skift");
        } else {
            var alt = kap.fagord ? s.nivIalt + s.ekstra : kap.niveauer[s.nivNr].maal.reduce(function (x, m) { return x + m[1]; }, 0);
            tal(["Rigtige", s.rigtige], ["Forkerte", s.forkerte], ["Niveau", s.nivNr + 1]);
            fremgang(s.iNiveau / alt, s.iNiveau + " af " + alt + (s.nivNr + 1 < antal() ? " til næste niveau" : " på det sidste niveau"));
        }
    }
    function sidste(k, ok) {
        $("sidste").innerHTML = (k.mol ? '<div class="sidste-mol" id="sidste-mol"></div>' : "") +
            '<p class="sidste-kort">' + (ok ? '<span class="ok">✓</span> ' : '<span class="nej">✗</span> ') + navnAf(k) + "</p>" +
            '<p class="sidste-om">' + (k.fagord ? NK.html(saetning(k.lang)) : saetning(k.mol ? k.om.split(", ").slice(1).join(", ") : k.om)) + "</p>";
        if (k.mol) tegn($("sidste-mol"), k, 260, 80, 34, "#e9edf2");
    }
    /* I fagordsudgaven: bogens kapitler (C eller B) og et valgt saet fra bogen oeverst */
    function stjerner() {
        var raekker = kap.fagord ? F.kapitler(kap.bog).map(function (x) { return F.kapitel(x.noegle); }) : D.KAPITLER;
        if (kap.fagord && kap.link) raekker = [kap].concat(raekker);
        $("stjerneliste").innerHTML = raekker.map(function (k) {
            var l = kl(k), st = Math.min.apply(null, l), n = l.filter(function (v) { return v >= 0; }).length;
            var nr = k.fagord ? (k.link ? "•" : k.kortNavn.split(" ")[0]) : k.nr, navn = k.fagord ? (k.link ? "Valgt i bogen" : k.kortNavn.replace(/^\S+ /, "")) : k.navn;
            return '<li class="' + (k === kap ? "aktiv" : "") + '"><span class="rl-nr">' + nr + '</span><span class="sl-navn">' + NK.html(navn) + "</span>" +
                '<span class="sl-vaerdi' + (st >= 0 ? " har" : "") + '">' + (st >= 0 ? "★ " + C.FARTER[st].navn : n + " af " + k.niveauer.length) + "</span></li>";
        }).join("");
    }
    function fartHTML() {
        return '<div class="fartknapper" role="group" aria-label="Hastighed">' + C.FARTER.map(function (f, i) {
            return '<button type="button" class="fartknap' + (i === fart ? " valgt" : "") + '" data-fart="' + i + '" aria-pressed="' + (i === fart) + '">' + f.navn + "</button>";
        }).join("") + "</div>";
    }
    function fartkort() {
        var k = $("fartkort"), vis = erStandard() && koerer();
        k.hidden = !vis;
        $("stjernekort").hidden = koerer();
        if (!vis) return;
        k.innerHTML = "<h2>Hastighed</h2>" + fartHTML() + '<h2 class="fk-auto">Automatisk skift efter</h2>' +
            '<div class="fartknapper" role="group" aria-label="Automatisk skift">' + C.AUTO.map(function (a) {
                return '<button type="button" class="fartknap' + (a === auto ? " valgt" : "") + '" data-auto="' + a + '" aria-pressed="' + (a === auto) + '">' + (a ? a + " s" : "Fra") + "</button>";
            }).join("") + "</div>";
        bindValg(k);
    }
    function saetFart(f) {
        fart = NK.klamp(f, 0, C.FARTER.length - 1);
        NK.gem(N.fart, fart);
        if (erStandard() && koerer()) {
            s.fart = fart;
            s.nivFart = s.iNiveau === 0 ? fart : Math.min(s.nivFart, fart);
        }
        fartkort();
    }
    function saetAuto(sek) {
        auto = sek;
        NK.gem(N.auto, auto);
        if (erStandard() && koerer()) {
            fjernAuto();
            if (auto && s.venter && !$("valgkort").classList.contains("fejl") && s.rigtige) autoLuk($("valgkort"));
            else if (auto && s.skiftVent) autoLuk($("skift"));
        }
        fartkort();
    }
    function bindValg(el) {
        Array.prototype.forEach.call(el.querySelectorAll("[data-fart], [data-auto], [data-tilstand], [data-omfang], [data-niv]"), function (b) {
            b.addEventListener("click", function () {
                if (b.hasAttribute("data-fart")) saetFart(Number(b.getAttribute("data-fart")));
                else if (b.hasAttribute("data-auto")) saetAuto(Number(b.getAttribute("data-auto")));
                else if (b.hasAttribute("data-tilstand")) { tilstand = b.getAttribute("data-tilstand"); NK.gem(N.tilstand, tilstand); }
                else if (b.hasAttribute("data-omfang")) { omfang = b.getAttribute("data-omfang"); NK.gem(N.omfang, omfang); }
                else valgtNiv = Number(b.getAttribute("data-niv"));
                if (!koerer()) { panel(); visStart(); }
            });
            if (b.hasAttribute("data-niv")) b.addEventListener("dblclick", function () { start(); });
        });
    }

    /* ----- Start- og slutkortet ------------------------------------------------------------ */
    function visKort(html, klasse) {
        var mk = $("midterkort");
        mk.className = "midterkort " + klasse;
        mk.innerHTML = html;
        mk.hidden = false;
        $("scene").classList.add("hvile");
        $("spilknap").textContent = "Start spil";
        $("forfraknap").hidden = true;
        return mk;
    }
    /* Saettet vaelges i overskriften: det valgte i bogen og bogens kapitler */
    function saetValgHTML() {
        var h = '<label class="mk-saetvalg"><span class="skjult">Fagord fra</span><select id="mk-saet" aria-label="Fagord fra">';
        if (linkSaet) h += '<option value="link"' + (kap === linkSaet ? " selected" : "") + ">" + NK.html(linkSaet.navn) + " (" + linkSaet.ord.length + " fagord)</option>";
        [["c", "Kemi C"], ["b", "Kemi B"]].forEach(function (b) {
            h += '<optgroup label="' + b[1] + '">' + F.kapitler(b[0]).map(function (x) {
                return '<option value="' + x.noegle + '"' + (kap.noegle === x.noegle ? " selected" : "") + ">Fagord til kapitel " + x.nr + ": " + NK.html(x.navn) + "</option>";
            }).join("") + "</optgroup>";
        });
        return h + "</select></label>";
    }
    function gitterStil(n) {
        var kol = n <= 3 ? n : (n === 4 ? 4 : (n <= 6 ? 3 : (n <= 8 ? 4 : 5)));
        return ' style="grid-template-columns: repeat(' + kol + ', minmax(0, 1fr))"';
    }
    function visStartFagord() {
        var st = stjerne(), l = kl();
        var html = '<h2 class="mk-titel fagordtitel">' + saetValgHTML() + '</h2><div class="mk-intro"><p>' + (tilstand === "rekord" ?
            "Forklaringen skifter, hver gang du rammer, og så går det hurtigere. Et rigtigt slag giver " + FF.TID_PR_ORD + " sekunder mere, og et forkert koster et liv. Du har tre liv og " + R.TID + " sekunder." :
            "Forklaringen står på det grønne bånd. <b>Slå det fagord, der passer</b>, før det forsvinder igen.") + "</p></div>" +
            '<div class="mk-valg"><div class="tilstande"><button type="button" class="tilstandknap' + (tilstand === "standard" ? " valgt" : "") +
            '" data-tilstand="standard"><b>Standard' + (st >= 0 ? ' <span class="stjerne">★</span>' : "") + "</b><small>" +
            (st >= 0 ? "Stjerne i hastigheden " + C.FARTER[st].navn : (antal() === 1 ? "Ét niveau" : antal() + " niveauer") + " uden ur. Alle giver en stjerne.") + "</small></button>" +
            '<button type="button" class="tilstandknap rekord' + (tilstand === "rekord" ? " valgt" : "") + '" data-tilstand="rekord"><b>Rekord</b>' +
            "<small>For øvede: alle fagordene på tid." + (kap.top10 ? " Kapitlets top 10." : "") + "</small></button></div>";
        if (tilstand === "standard") {
            html += '<div class="mk-fartraekke"><span class="mk-valgtitel">Hastighed</span>' + fartHTML() + "</div>" +
                '<div class="niveaugitter"' + gitterStil(antal()) + ">" + kap.niveauer.map(function (b, i) {
                    return '<button type="button" class="niveauknap' + (i === valgtNiv ? " valgt" : "") + (l[i] >= 0 ? " klaret" : "") + '" data-niv="' + i + '"><b>' + (i + 1) +
                        (l[i] >= 0 ? ' <span class="nk-klaret">✓ ' + C.FARTER[l[i]].navn + "</span>" : "") + "</b><small>" + NK.html(b.navn) + " · " + b.ord.length + " fagord</small></button>";
                }).join("") + "</div>";
        } else {
            html += '<p class="mk-rekord">Din rekord: <b>' + rekord() + "</b> point</p>" +
                (kap.top10 ? listeHTML(rekordNoegle()) + navnHTML(rekordNoegle()) :
                    '<p class="mk-notop">Top 10 er kun til hele kapitler. Vælg et kapitel foroven, eller vælg alle afsnit i bogens fagordsliste.</p>');
            hentListe();
        }
        html += '</div><div class="mk-handling"><button class="knap stor blaa" id="mk-start" type="button">' +
            (tilstand === "rekord" ? "Start" : "Start niveau " + (valgtNiv + 1)) + " ↵</button></div>";
        var mk = visKort(html, "start fagordstart");
        visIgen = visStartFagord;
        bindNavn();
        $("mk-start").addEventListener("click", function () { start(); });
        $("mk-saet").addEventListener("change", function (e) {
            var v = e.target.value;
            if (v === "link") skiftSaet(linkSaet); else skiftSaet(F.kapitel(v));
        });
        enter = function () { start(); };
        bindValg(mk);
    }
    function visStart() {
        if (kap.fagord) { visStartFagord(); return; }
        var st = stjerne(), l = klaret[kap.nr];
        var html = '<h2 class="mk-titel">' + kap.nr + " " + kap.navn + '</h2><div class="mk-intro"><p>' + (tilstand === "rekord" ?
            "Det, der skal slås, skifter af sig selv efter 5 til 10 rigtige, og så går det hurtigere. Et forkert slag koster et liv. Du har tre liv og " + R.TID + " sekunder." :
            "Kortene dukker op i hullerne. <b>Slå dem, der passer til teksten på det grønne bånd</b>, før de forsvinder igen.") + "</p></div>" +
            '<div class="mk-valg"><div class="tilstande"><button type="button" class="tilstandknap' + (tilstand === "standard" ? " valgt" : "") +
            '" data-tilstand="standard"><b>Standard' + (st >= 0 ? ' <span class="stjerne">★</span>' : "") + "</b><small>" +
            (st >= 0 ? "Stjerne i hastigheden " + C.FARTER[st].navn : antal() + " niveauer uden ur. Alle giver en stjerne.") + "</small></button>" +
            '<button type="button" class="tilstandknap rekord' + (tilstand === "rekord" ? " valgt" : "") + '" data-tilstand="rekord"><b>Rekord</b>' +
            "<small>For øvede: alt på én gang og på tid.</small></button></div>";
        if (tilstand === "standard") {
            html += '<div class="mk-fartraekke"><span class="mk-valgtitel">Hastighed</span>' + fartHTML() + "</div>" +
                '<div class="niveaugitter ' + (antal() === 7 ? "syv" : "seks") + '">' + kap.niveauer.map(function (b, i) {
                    return '<button type="button" class="niveauknap' + (i === valgtNiv ? " valgt" : "") + (l[i] >= 0 ? " klaret" : "") + '" data-niv="' + i + '"><b>' + (i + 1) +
                        (l[i] >= 0 ? ' <span class="nk-klaret">✓ ' + C.FARTER[l[i]].navn + "</span>" : "") + "</b><small>" + b.navn + "</small></button>";
                }).join("") + "</div>";
        } else {
            html += '<div class="mk-omfang"><span class="mk-valgtitel">Kort fra</span><div class="fartknapper">' +
                '<button type="button" class="fartknap' + (omfang === "kapitel" ? " valgt" : "") + '" data-omfang="kapitel">' + kap.nr + " " + kap.navn + "</button>" +
                '<button type="button" class="fartknap' + (omfang === "alle" ? " valgt" : "") + '" data-omfang="alle">Alle kapitler</button></div></div>' +
                '<p class="mk-rekord">Din rekord: <b>' + rekord() + "</b> point</p>" + listeHTML(rekordNoegle()) + navnHTML(rekordNoegle());
            hentListe();
        }
        html += '</div><div class="mk-handling"><button class="knap stor blaa" id="mk-start" type="button">' +
            (tilstand === "rekord" ? "Start" : "Start niveau " + (valgtNiv + 1)) + " ↵</button></div>";
        var mk = visKort(html, "start");
        visIgen = visStart;
        bindNavn();
        $("mk-start").addEventListener("click", function () { start(); });
        enter = function () { start(); };
        bindValg(mk);
    }
    function drillere() {
        var set = {}, l = [];
        s.fejl.forEach(function (f) {
            var maal = f.o ? NK.html(f.o.t) : f.m.tekst, n = navnAf(f.k) + "|" + maal;
            if (set[n]) { set[n].antal++; return; }
            set[n] = { tekst: navnAf(f.k) + " slået, da du skulle slå " + maal, antal: 1 };
            l.push(set[n]);
        });
        if (!l.length) return "";
        l.sort(function (a, b) { return b.antal - a.antal; });
        return '<div class="mk-drillere"><p class="mk-drilletitel">Det drillede</p><ul>' + l.slice(0, 4).map(function (x) {
            return "<li>" + NK.stortForbogstav(x.tekst) + (x.antal > 1 ? " (" + x.antal + " gange)" : "") + "</li>";
        }).join("") + "</ul></div>";
    }
    function visSlut(titel, indhold, knapper) {
        visKort('<h2 class="mk-titel">' + titel + '</h2><div class="mk-resultat">' + indhold + '</div><div class="mk-handling raekke">' + knapper.map(function (k, i) {
            return '<button class="knap stor' + (i ? "" : " blaa") + '" type="button" data-knap="' + i + '">' + k[0] + (i ? "" : " ↵") + "</button>";
        }).join("") + "</div>", "slut");
        Array.prototype.forEach.call($("midterkort").querySelectorAll("[data-knap]"), function (b) {
            b.addEventListener("click", function () { knapper[Number(b.getAttribute("data-knap"))][1](); });
        });
        enter = knapper[0][1];
    }
    function slutRekord(titel) {
        if (!koerer()) return;
        stop();
        L.spil("slut");
        var ny = gemRekord(s.noegle, s.point);
        sendResultat();
        visIgen = function () {
            visSlut(titel, '<p class="mk-point"><b>' + s.point + "</b> point" + (ny ? '<span class="mk-ny">Ny rekord</span>' : "") + "</p><p><b>" + s.rigtige +
                "</b> rigtige slag · bedste serie <b>" + s.bedsteSerie + "</b></p>" + listeHTML(s.noegle) + drillere(),
                [["Spil igen", function () { start(); }], ["Til starten", function () { visStart(); panel(); }]]);
        };
        visIgen();
    }
    function slutStandard(ny) {
        stop();
        L.spil("maal");
        var st = stjerne(), kn = [];
        visIgen = null;
        valgtNiv = foersteNiveau();
        var naeste = kap.fagord ? (kap.link ? null : F.naeste(kap.noegle)) : null;
        if (naeste) kn.push(["Næste: " + F.kapitel(naeste).kortNavn, function () { skiftSaet(F.kapitel(naeste)); }]);
        if (!kap.fagord && kap.nr < D.KAPITLER.length) kn.push(["Næste: " + (kap.nr + 1) + " " + D.kapitel(kap.nr + 1).navn, function () { skiftKapitel(kap.nr + 1); }]);
        if (st + 1 < C.FARTER.length) kn.push(["Prøv i hastigheden " + C.FARTER[st + 1].navn, function () { saetFart(st + 1); valgtNiv = foersteNiveau(); start(); }]);
        kn.push(["Prøv rekordudgaven", function () { tilstand = "rekord"; NK.gem(N.tilstand, tilstand); visStart(); panel(); }]);
        visSlut(ny ? "Alle niveauer i " + NK.html(kap.fagord ? kap.kortNavn : kap.navn) + " er klaret" : "Det sidste niveau er klaret", '<p class="mk-stjerne">★</p><p>Stjerne i hastigheden <b>' + C.FARTER[st].navn +
            "</b> · <b>" + s.rigtige + "</b> rigtige slag · <b>" + s.forkerte + "</b> " + (s.forkerte === 1 ? "forkert" : "forkerte") + "</p>" + drillere(), kn);
    }

    /* ----- Start, pause og kapitel --------------------------------------------------------- */
    function start(valg) {
        L.vaek();
        if (koerer()) stop();
        enter = null;
        $("midterkort").hidden = true;
        $("scene").classList.remove("hvile");
        var rek = valg ? !!valg.rekord : tilstand === "rekord";
        s = { koerer: true, pauset: false, venter: false, videre: null, autoLuk: 0, skift: 0, skiftVent: false, rekord: rek, noegle: rekordNoegle(),
              fart: fart, nivFart: fart, nivNr: -1, grupper: 0, point: 0, liv: R.LIV, tid: R.TID, spilletid: 0, visteSek: -1, serie: 0, bedsteSerie: 0, faktor: 1,
              rigtige: 0, forkerte: 0, maal: null, maalNr: 0, iMaal: 0, iNiveau: 0, naeste: 600, udenMaal: 0, sidsteHuller: [], sidsteKort: [], fejl: [],
              koe: [], igen: {}, nivIalt: 0, ekstra: 0 };
        $("sidste").innerHTML = '<p class="mat">Intet endnu.</p>';
        $("forfraknap").hidden = false;
        if (rek && kap.fagord) { nytRekordFagord(); s.naeste = 900; } else if (rek) nytRekordmaal();
        else saetNiveau(valg && valg.niveau !== undefined ? valg.niveau : valgtNiv, -1);
        fartkort();
        spilknap();
        titel();
        sidst = 0;
        raf = requestAnimationFrame(loekke);
    }
    function titel() {
        NK.saetTekst("spil-titel", koerer() && s.noegle === "alle" && s.rekord ? "Alle kapitler" : (kap.fagord ? "Fagord: " + kap.kortNavn : kap.nr + " " + kap.navn));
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
        $("skift").hidden = true;
        $("bord").classList.remove("pauset");
        $("opgavekort").hidden = true;
        $("forfraknap").hidden = true;
        spilknap();
        titel();
    }
    function pause(til) {
        if (!koerer()) return;
        s.pauset = til;
        $("bord").classList.toggle("pauset", til);
        sidst = 0;
        spilknap();
    }
    function spilknap() { $("spilknap").textContent = !koerer() ? "Start spil" : (s.pauset ? "Fortsæt" : "Pause"); }
    function saetHash(h) {
        if (location.hash === h) return;
        try { history.replaceState(null, "", h); } catch (e) { location.hash = h.slice(1); }
    }
    function visKilde(fane) {
        valgtNiv = foersteNiveau();
        Array.prototype.forEach.call(document.querySelectorAll(".faneknap"), function (b) {
            var v = b.getAttribute("data-kap") === fane;
            b.classList.toggle("valgt", v);
            b.setAttribute("aria-pressed", v ? "true" : "false");
        });
        titel();
        $("sidste").innerHTML = '<p class="mat">Intet endnu.</p>';
        $("popper").innerHTML = "";
        stjerner();
        panel();
        visStart();
    }
    function skiftKapitel(nr, stille) {
        if (koerer()) stop();
        kap = D.kapitel(nr);
        if (!stille) saetHash("#k" + nr);
        visKilde(String(nr));
    }
    /* Fagordsudgaven: et kapitel fra bogens lister eller saettet fra bogens fagordsside */
    function skiftSaet(saet, stille) {
        if (koerer()) stop();
        kap = saet;
        if (!saet.link) { fagordNoegle = saet.noegle; NK.gem(N.fsaet, fagordNoegle); }
        if (!stille) saetHash(saet.link ? linkHash : "#" + saet.noegle);
        visKilde("fagord");
    }
    /* #k1 til #k8 (eller #1 til #8): kategorierne. #c1, #b4: et kapitels fagord. #kort=...: det
       valgte paa bogens fagordsside. #fagord: det sidste saet. Uden # er det kategorierne i kapitel 1. */
    function fraHash() {
        var h = location.hash || "", m;
        if ((m = /^#k?([1-8])$/.exec(h))) return { nr: Number(m[1]) };
        if ((m = /^#([cb][1-8])$/.exec(h)) && F.findes(m[1])) return { saet: F.kapitel(m[1]) };
        if ((m = /^#kort=([^&]+)/.exec(h))) {
            if (h !== linkHash) { linkHash = h; linkSaet = F.linkSaet(m[1]); }
            if (linkSaet) return { saet: linkSaet };
        }
        if (h === "#fagord") return { saet: linkSaet || F.kapitel(fagordNoegle) };
        /* Uden # (menuen) aabner fagordene i det sidst valgte kapitel, foerste gang C1
           (Niels 2. dec. 2026: "Det er vel her man nemmest kan åbne fagordene") */
        return { saet: F.kapitel(fagordNoegle) };
    }
    function fraHashSkift(stille) {
        var x = fraHash();
        if (x.saet) { if (x.saet !== kap) skiftSaet(x.saet, stille); }
        else if (kap.fagord || x.nr !== kap.nr) skiftKapitel(x.nr, stille);
    }
    function tast(e) {
        if (e.target && e.target.tagName === "INPUT") {
            if (e.key === "Enter" && enter && !koerer()) { e.preventDefault(); enter(); }
            return;
        }
        if (e.key === "Escape") { $("regler").hidden = true; return; }
        if (!$("regler").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
        var k = e.key.toLowerCase(), brugt = true;
        if (koerer()) {
            if (e.key === "Enter" || e.key === " ") {
                if (s.videre) s.videre();
                else if (s.skiftVent) lukSkift();
                else if (s.pauset) pause(false);
            } else if (/^[1-9]$/.test(e.key)) {
                var n = Number(e.key);
                slag((2 - Math.floor((n - 1) / 3)) * 3 + (n - 1) % 3, null);
            } else if (k === "p") { if (!s.venter && !s.skiftVent) pause(!s.pauset); } else brugt = false;
        } else if (e.key === "Enter" && enter) enter();
        else brugt = false;
        if (!brugt) {
            if (k === "r") $("regler").hidden = false;
            else if (k === "m") { L.skift(); lydIkon(); } else return;
        }
        e.preventDefault();
    }
    function lydIkon() { $("lydknap").textContent = L.til() ? "🔊" : "🔇"; }

    function init() {
        lavHuller();
        $("faner").innerHTML = '<button class="faneknap fagordfane" type="button" data-kap="fagord" title="Fagord fra Kemibogen C og B"><span class="fane-nr">Aa</span>' +
            '<span class="fane-navn">Fagord</span></button><span class="faneskel" aria-hidden="true"></span>' + D.KAPITLER.map(function (k) {
            return '<button class="faneknap" type="button" data-kap="' + k.nr + '" title="' + k.navn + '"><span class="fane-nr">' + k.nr + '</span><span class="fane-navn">' + k.navn + "</span></button>";
        }).join("");
        Array.prototype.forEach.call(document.querySelectorAll(".faneknap"), function (b) {
            b.addEventListener("click", function () {
                var v = b.getAttribute("data-kap");
                if (v === "fagord") { if (!kap.fagord) skiftSaet(linkSaet || F.kapitel(fagordNoegle)); }
                else skiftKapitel(Number(v));
            });
        });
        $("spilknap").addEventListener("click", function () { if (!koerer()) start(); else pause(!s.pauset); });
        $("forfraknap").addEventListener("click", function () { if (koerer()) { stop(); panel(); visStart(); } });
        $("regelknap").addEventListener("click", function () { if (koerer() && !s.venter && !s.skiftVent) pause(true); $("regler").hidden = false; });
        $("regler-luk").addEventListener("click", function () { $("regler").hidden = true; });
        $("regler").addEventListener("click", function (e) { if (e.target.id === "regler") $("regler").hidden = true; });
        $("lydknap").addEventListener("click", function () { L.skift(); lydIkon(); });
        document.addEventListener("keydown", tast);
        document.addEventListener("visibilitychange", function () { if (document.hidden && koerer() && !s.pauset) pause(true); });
        window.addEventListener("hashchange", function () { fraHashSkift(true); });
        lydIkon();
        var x = fraHash();
        if (x.saet) skiftSaet(x.saet, true); else skiftKapitel(x.nr, true);
    }

    /* Til selvtesten */
    NK.Spil = {
        s: function () { return s; }, start: start, stop: stop, trin: trin, huller: function () { return huller; }, slag: slag, lukSkift: lukSkift,
        skiftKapitel: skiftKapitel, skiftSaet: skiftSaet, visStart: visStart, klaret: function () { return klaret; }, kl: kl, stjerne: stjerne, tempo: tempoTal, tegn: tegn,
        kapitel: function () { return kap; }, rekord: rekord, saetListe: function (l, d) { lister[l] = d; if (visIgen && !koerer()) visIgen(); }, lister: lister, molekyle: molekyle, markup: markup,
        listeNavn: listeNavn, linkSaet: function () { return linkSaet; },
        nulstil: function () {
            Object.keys(klaret).forEach(function (n) { klaret[n] = klaret[n].map(function () { return -1; }); });
            NK.gem(N.klaret, klaret); NK.gem(N.rekord, {});
            fklaret = {}; NK.gem(N.fklaret, fklaret);
            valgtNiv = 0; stjerner();
        }
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
}());
