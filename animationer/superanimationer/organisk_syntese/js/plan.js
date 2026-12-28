/* =====================================================================
   plan.js - ugerne i Fabrikken og det bedst mulige overskud

   En uge er en opgave i at vaelge: alle ordrer er synlige fra start med
   faste priser, raavarerne koster det samme hele ugen, og kolben kan
   kun koere et vist antal gange. De foerste seks uger staar i data.js
   (FABRIK.uger). Derefter laver uge(nr) en uge ud fra ugens nummer, saa
   den samme uge altid er ens og kan proeves igen.

   bedst(uge) proever alle valg af ordrer og udstyr og finder det
   stoerste overskud. Regnestykket er det samme som spillets:

     * kolben har plads til en eller to portioner, saa n portioner af
       samme stof kraever n/2 koersler (rundet op)
     * en syre, butikken ikke har, skal laves foerst (egne koersler)
     * hver portion af et stof koster det, den koster i butikken
     * der er plads til ét stykke udstyr om ugen, saa det er et valg
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var K = NK.Kemi;
    var F = D.FABRIK;

    /* Det, en portion koster i butikken (med eller uden kundekort) */
    function stofPris(id, udstyr) {
        var p = K.stof(id).pris;
        return udstyr && udstyr.kundekort ? Math.round(p * (1 - F.rabatPct / 100)) : p;
    }

    /* Det, kunden betaler. Vandudskilleren giver mere ester */
    function ordrePris(o, udstyr) {
        var s = K.stofEfterNavn(o.maal);
        var gange = udstyr && udstyr.vandudskiller && s && s.klasse === "ester" ? 1 + F.esterPct / 100 : 1;
        return Math.round(o.pris * gange);
    }

    /* Ugens udstyr: { kundekort: 50, ekstra: 120 } med lejen i kroner */
    function udstyrPris(uge, id) { return (uge.udstyr || {})[id]; }

    /* Raavarerne til én portion af et stof og antallet af koersler, hvis
       man laver den alene: { stoffer: [id], koersler, syre } */
    function opskrift(navn) {
        var r = K.rute(navn);
        if (r.type === "ox") return { stoffer: [r.alk.id, "permanganat"], koersler: 1, syre: null };
        if (r.syre.hylde) return { stoffer: [r.alk.id, r.syre.id], koersler: 1, syre: null };
        return { stoffer: [r.alk.id, r.syreFra.id, "permanganat"], koersler: 2, syre: r.syre };
    }

    function raavarer(navn, udstyr) {
        return opskrift(navn).stoffer.reduce(function (sum, id) { return sum + stofPris(id, udstyr); }, 0);
    }

    function halve(n) { return Math.ceil(n / 2); }

    /* Koerslerne til et valg af ordrer: [{ navn, antal, a, b }] med syrerne foerst */
    function koersler(ordrer) {
        var maal = {}, syrer = {}, ud = [];
        ordrer.forEach(function (o) {
            maal[o.maal] = (maal[o.maal] || 0) + 1;
            var s = opskrift(o.maal).syre;
            if (s) syrer[s.motornavn] = (syrer[s.motornavn] || 0) + 1;
        });
        [syrer, maal].forEach(function (liste) {
            Object.keys(liste).forEach(function (navn) {
                var r = K.rute(navn), n = liste[navn];
                while (n > 0) {
                    ud.push({ stof: K.stofEfterNavn(navn), antal: Math.min(2, n), a: r.alk, b: r.type === "ox" ? K.stof("permanganat") : r.syre });
                    n -= 2;
                }
            });
        });
        return ud;
    }

    function delmaengder(liste) {
        var ud = [];
        for (var m = 0; m < (1 << liste.length); m++) {
            ud.push(liste.filter(function (x, i) { return m & (1 << i); }));
        }
        return ud;
    }

    /* Overskuddet for et valg af ordrer og udstyr (id eller null), eller null,
       hvis kolben ikke kan naa det */
    function overskud(uge, ordrer, lejet) {
        var udstyr = {};
        if (lejet) udstyr[lejet] = 1;
        var plads = uge.koersler + (udstyr.ekstra ? 1 : 0);
        var antal = {}, syrer = {}, n = 0, kr = 0;
        ordrer.forEach(function (o) {
            antal[o.maal] = (antal[o.maal] || 0) + 1;
            var s = opskrift(o.maal).syre;
            if (s) syrer[s.id] = (syrer[s.id] || 0) + 1;
            kr += ordrePris(o, udstyr) - raavarer(o.maal, udstyr);
        });
        Object.keys(antal).forEach(function (k) { n += halve(antal[k]); });
        Object.keys(syrer).forEach(function (k) { n += halve(syrer[k]); });
        if (n > plads) return null;
        return kr - (lejet ? udstyrPris(uge, lejet) : 0);
    }

    function bedst(uge) {
        var top = { kr: 0, ordrer: [], udstyr: null };
        [null].concat(Object.keys(uge.udstyr || {})).forEach(function (lejet) {
            delmaengder(uge.ordrer).forEach(function (valg) {
                var kr = overskud(uge, valg, lejet);
                if (kr !== null && kr > top.kr) top = { kr: kr, ordrer: valg, udstyr: lejet };
            });
        });
        top.koersler = koersler(top.ordrer);
        return top;
    }

    /* Den, der bare tager de dyreste ordrer foerst. Bruges til at vaelge
       uger, hvor det kan betale sig at taenke sig om */
    function dyresteFoerst(uge) {
        var valg = [];
        uge.ordrer.slice().sort(function (a, b) { return b.pris - a.pris; }).forEach(function (o) {
            if (overskud(uge, valg.concat([o]), null) !== null) valg.push(o);
        });
        return overskud(uge, valg, null);
    }

    /* ----- Ugerne ---------------------------------------------------------------- */
    /* Tilfaeldige tal, der er ens hver gang for samme froe */
    function terning(froe) {
        var t = froe >>> 0;
        return function () {
            t = (t + 0x6D2B79F5) >>> 0;
            var x = Math.imul(t ^ (t >>> 15), 1 | t);
            x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
            return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
        };
    }

    function lavUge(nr, forsoeg) {
        var r = terning(nr * 1000 + forsoeg);
        function en(liste) { return liste[Math.floor(r() * liste.length)]; }
        var ordrer = [];
        while (ordrer.length < 6) {
            /* Hver tredje ordre ligner en, der allerede er der */
            var o = ordrer.length && r() < 0.34 ? en(ordrer) : en(F.tilfaeldige);
            if (ordrer.filter(function (x) { return x.maal === o.maal; }).length >= 2) continue;
            var v = K.stofEfterNavn(o.maal).vaerdi;
            ordrer.push({ kunde: o.kunde, maal: o.maal, pris: Math.round(v * (0.8 + 0.5 * r()) / 10) * 10 });
        }
        return { ordrer: ordrer, koersler: 4 + Math.floor(r() * 2),
            udstyr: { kundekort: 30 + 10 * Math.floor(r() * 4), ekstra: 100 + 20 * Math.floor(r() * 6), vandudskiller: 240 + 20 * Math.floor(r() * 11) } };
    }

    var gemte = {};
    function uge(nr) {
        if (gemte[nr]) return gemte[nr];
        K.start();
        K.rute("");              /* reglerne regner alle estere ud, saa de har navn og vaerdi */
        var u = F.uger[nr - 1], i = 0;
        if (!u) {
            /* Det bedste udstyr skifter fra uge til uge, saa det skal regnes ud hver gang */
            var bedste = [null, "ekstra", "vandudskiller", "kundekort"][nr * 7 % 4];
            do { u = lavUge(nr, i++); u.top = bedst(u); } while (i < 200 && (u.top.udstyr !== bedste || dyresteFoerst(u) > 0.9 * u.top.kr));
        }
        u.nr = nr;
        u.top = u.top || bedst(u);
        gemte[nr] = u;
        return u;
    }

    function stjerner(kr, top) {
        if (kr >= top) return 3;
        if (kr >= F.toStjerner * top) return 2;
        return kr >= F.enStjerne * top ? 1 : 0;
    }

    NK.Plan = {
        uge: uge, bedst: bedst, overskud: overskud, dyresteFoerst: dyresteFoerst, stjerner: stjerner,
        stofPris: stofPris, ordrePris: ordrePris, udstyrPris: udstyrPris, opskrift: opskrift, raavarer: raavarer
    };
}());
