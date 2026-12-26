/* =====================================================================
   vilkaar.js - en betingelse over bordets tilstand, skrevet som data

   Et vilkaar er et objekt, der kan vaere sandt eller falsk om bordet lige
   nu. Det er det sprog, et forsoegs trin er skrevet i - og senere det
   samme sprog, en laast doer i spillet er skrevet i. Forskellen er kun,
   hvad der sker, naar vilkaaret bliver sandt.

       { beholder: "glas2", stof: "FeSCN2+", over: 2 }
       { alleAf: ["glas1","glas2","glas3"], V: { over: 2.5 } }
       { alle: [ { beholder: "glas5", T: { over: 50 } }, { flag: "maalt" } ] }

   Vilkaaret maa ikke vide, hvordan eleven kom frem til tilstanden. Det
   spoerger kun, hvad der staar paa bordet, saa et trin kan naas ad flere
   veje - og saa et gemt spil kan spille sig selv tilbage.

   ----- Sammensaetning -----------------------------------------------
     { alle: [v, v, ...] }      alle skal vaere sande
     { nogen: [v, v, ...] }     mindst ét skal vaere sandt
     { ikke: v }                v skal vaere falsk
     en liste [v, v, ...]       det samme som alle

   ----- Verden -------------------------------------------------------
     { flag: "navn" }           verdenstilstanden har flaget sat
     { har: "noegle" }          man har genstanden med sig: den ligger i
                                holderen, eller man har den i haanden
                                (P10). Navnet er det, den har i
                                opstillingen, ogsaa naar den har faaet et
                                andet i et rum, hvor navnet var taget.
                                Uden holder er det kun haanden

   ----- Elevens journal (journal.js) ----------------------------------
     { journal: "billede", faerdig: true }          alle poster svaret
     { journal: "billede", rigtige: { over: 4 } }   antal rigtige
     { journal: "billede", forkerte: 0 }            ingen forkerte
     { journal: "billede", post: "glas1" }          posten er svaret
     { journal: "billede", post: "glas1", rigtig: true }
     { journal: "jern", post: "procent", fejl: "fem" }  ... med den fejltype (M12)

   ----- Hvilken beholder ---------------------------------------------
     { beholder: "glas1", ... }             proeven gaelder det ene glas
     { alleAf: ["glas1", "glas2"], ... }    den skal gaelde dem alle
     { nogenAf: ["glas1", "glas2"], ... }   den skal gaelde mindst ét

   ----- Proever paa en beholder ---------------------------------------
     stof: "FeSCN2+", over: 2   koncentration i mM (opløst), stofmaengde i
                                mmol (fast stof) eller MASSE I GRAM, hvis
                                stoffet maales i gram (M13: chips, fedt)
     stof: "Br2", fase: "hexan", over: 4
                                ... men kun i den ene vaeskefase (K5).
                                "vand" er den vandige, og navnet paa et
                                oploesningsmiddel er dets egen. Uden fase
                                spoerges der om glasset som helhed, som
                                hidtil. Det er dét, en ekstraktion handler
                                om: efter rystning ER brommet oppe i
                                hexanen, og det er en tilstand, ikke en
                                historie om, at nogen rystede
     V: { over: 2.5 }           rumfang i mL
     T: { over: 50 }            temperatur i grader
     pH: { under: 3 }           pH, som et pH-meter maaler den: i den
                                vandige fase, naar der er to (B.pH, F96)
     tilsat: "KI(s)", gram: { over: 0.09, under: 0.11 }
                                saa meget af saltet er kommet i glasset,
                                uanset hvad det er blevet til: regnet af
                                grundstofferne (KI er K og I, hvad enten
                                de staar som KI(s), K+, I- eller PbI2(s)).
                                Det grundstof, der er mindst af i forhold
                                til saltets formel, afgoer det (H og O
                                taeller ikke, vandet har dem). umol i
                                stedet for gram gaar ogsaa (K3)
     tom: true                  ingenting i den
     koger: true                den koger
     rystes: { over: 0.3 }      hvor kraftigt glasset rystes lige nu
                                (0-1). rystes: true er { over: 0,15 }.
                                Det er den samme ryst, kemien laeser
                                gennem en reaktions fartRyst (M14)
     faser: 2                   hvor mange vaeskelag der er i glasset -
                                2, naar vandet og et oploesningsmiddel
                                ligger oven paa hinanden (M14)
     lys: { over: 0.5 }         hvor meget lys der falder paa glasset lige
                                nu (0-1). lys: true er { over: 0,05 }.
                                Det er den samme lys, kemien laeser gennem
                                en reaktions fartLys (K5) - et glas i en
                                taendt lampes holder har lys, et glas i
                                alufolie har ingen
     proppet: true              der sidder en prop i glasset (K5)
     gas: { over: 59 }          gassen i et glas, der opsamler gas (et
                                maaleglas paa hovedet, K7), i mL ved
                                glassets temperatur. stof: "H2(g)" paa
                                samme glas er den ene gas i mL
     taendt: true               braenderen (eller lampen, pladen) er taendt
                                (K7)
     folie: true                glasset er pakket ind i alufolie (K5)
     staarI: "vandbad"          den staar i eller paa den navngivne genstand
                                - ogsaa et glas paa hovedet i et
                                pneumatisk kar (staarI: "kar", K7) og en
                                kolbe paa flisen under en buret
                                (staarI: "buret", K8)
     iStativ: true              den staar i et stativ
     blanding: ["ag", "nacl"]   det, der er i beholderen, er en blanding af
                                netop de navngivne genstandes indhold og
                                intet andet (K10): regnet af grundstofferne,
                                saa det gaelder, hvad draaben ER, og ikke
                                hvilke flasker der har dryppet i den. Med
                                hver: 0.04 skal der vaere mindst saa mange
                                mL af hver; uden er en delmaengde nok
     bundfald: true             der er et bundfald, der kan ses
                                (Stof.bundfaldSes), af hvad som helst;
                                false: der er intet (K10)
     lysere: "glas7"            den ser lysere ud end det andet glas
     moerkere: "glas7"          ... moerkere
     mindst: 0.03               hvor stor forskellen skal vaere (0-1)

   Et tal i stedet for et objekt betyder "over": V: 2.5 er V: { over: 2.5 }.
   Baade over og under kan staa sammen: T: { over: 60, under: 90 }.

   ----- Noednoedudgangen ----------------------------------------------
     { proev: function (bord, verden) { return ...; } }

   Den er der, fordi der altid er ét forsoeg, der vil noget saerligt. Skal
   den samme proev bruges to gange, hoerer den til her i stedet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = NK.Stof;
    var B = NK.Beholder;

    /* Hvor lys vaesken ser ud gennem glasset (0 = sort, 1 = hvid).
       Den samme graasteorning, oejet laver, naar to glas sammenlignes. */
    function lysstyrke(gg) {
        if (!gg) return 1;
        var f = B.farve(gg);
        if (!f) return 1;
        return (0.2126 * f.r + 0.7152 * f.g + 0.0722 * f.b) / 255;
    }

    /* Hvor lys vaesken ser ud, naar farven ligger paa hvidt papir (0-1).
       lysstyrke ser paa selve farven; lyshed ser paa det, oejet moeder.
       Forskellen betyder noget, naar lysvejen er kort: en tynd vaeske er
       naesten gennemsigtig, og saa er det papiret, man ser. Det er derfor
       den maaling, en sammenligning OVENFRA hviler paa - dér er vejen
       vaeskens dybde og kan vaere ganske kort (se NK.Udstyr.vejOvenfra).
       retning: "ovenfra" for kigget ned i glasset, ellers gennem siden. */
    function lyshed(gg, retning) {
        if (!gg || !gg.indhold) return 1;
        var f = St.gennem(B.samlet(gg), B.lysvej(gg, retning));
        return (0.2126 * f.r + 0.7152 * f.g + 0.0722 * f.b) / 255;
    }

    /* Den vaeskefase, et stofspoergsmaal gaelder (K5). Uden navn er det
       glasset som helhed - baade lag, som foer. "vand" er den vandige
       fase (gg.indhold, altid den vandige, M14), og et
       oploesningsmiddelnavn er den anden fase, hvis den ER det
       oploesningsmiddel. Er fasen der ikke, er svaret ingenting - og
       ikke glasset som helhed, for saa ville »4 mM i hexanen« vaere sandt
       i et glas uden hexan. */
    function faseAf(gg, fase) {
        if (!fase) return B.samlet(gg);
        if (fase === "vand") return gg.indhold;
        return gg.fase2 && gg.fase2.sol === fase ? gg.fase2 : null;
    }

    /* Et tal maales mod { over, under } - eller mod et bart tal, som
       betyder "over". */
    function passer(vaerdi, krav) {
        if (krav === undefined || krav === null) return true;
        if (typeof krav === "number") return vaerdi > krav;
        if (krav.over !== undefined && !(vaerdi > krav.over)) return false;
        if (krav.under !== undefined && !(vaerdi < krav.under)) return false;
        if (krav.mindst !== undefined && !(vaerdi >= krav.mindst)) return false;
        if (krav.hoejst !== undefined && !(vaerdi <= krav.hoejst)) return false;
        return true;
    }

    /* Maengden af et stof i en beholder: mM for oploest, mmol for fast -
       og GRAM for et stof, der maales i gram (M13). Enheden foelger
       stoffet, saa et trin skriver det tal, eleven ser paa vaegten. */
    function maengde(gg, navn, fase) {
        /* K7: et glas, der opsamler gas, har kun sin gas - i mL */
        if (gg && gg.gasrum) {
            var sg = St.STOFFER[navn];
            return sg && sg.fase === "g" ? St.gasMl(gg.gasrum, navn) : 0;
        }
        var o = faseAf(gg, fase);
        var s = St.STOFFER[navn];
        if (!o) return 0;
        if (!s) return 0;
        if (s.gram) return St.gram(o, navn);
        if (s.fase === "s") return (o.n[navn] || 0) / 1000;
        return St.konc(o, navn);
    }

    /* Hvor meget af saltet navn (µmol) indholdet svarer til, regnet af
       grundstofferne i alle stoffer i det (vilkaaret tilsat) */
    function tilsatUmol(o, navn) {
        var s = St.STOFFER[navn];
        if (!s || !s.atomer) return 0;
        var tot = {}, x, a;
        for (x in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, x)) continue;
            var st = St.STOFFER[x];
            if (!st || !st.atomer) continue;
            for (a in st.atomer) if (Object.prototype.hasOwnProperty.call(st.atomer, a)) tot[a] = (tot[a] || 0) + o.n[x] * st.atomer[a];
        }
        var kun = Object.keys(s.atomer).filter(function (e) { return e !== "H" && e !== "O"; });
        if (!kun.length) kun = Object.keys(s.atomer);
        var min = Infinity;
        kun.forEach(function (e) { min = Math.min(min, (tot[e] || 0) / s.atomer[e]); });
        return isFinite(min) ? min : 0;
    }

    /* ----- K10: en blanding af netop disse kilder -------------------------
       Beholderens grundstoffer (H og O taeller ikke - vandet har dem) skal
       kunne skrives som a·(kilde 1) + b·(kilde 2) + ..., hvor en kilde er
       det, der er i dens beholder, pr. mL. Koefficienterne er altsaa mL,
       og de findes ved mindste kvadraters metode med en aktiv maengde, saa
       ingen bliver negativ. Resten skal vaere under en hundrededel. Et
       bundfald taeller med sine grundstoffer, saa en draabe, der har
       reageret, er den samme blanding som foer. */
    function grundstoffer(o) {
        var tot = {}, x, a;
        for (x in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, x)) continue;
            var st = St.STOFFER[x];
            if (!st || !st.atomer) continue;
            for (a in st.atomer) {
                if (!Object.prototype.hasOwnProperty.call(st.atomer, a) || a === "H" || a === "O") continue;
                tot[a] = (tot[a] || 0) + o.n[x] * st.atomer[a];
            }
        }
        return tot;
    }

    /* Loes A c = b (n x n) ved Gauss-elimination; null, hvis den er singulaer */
    function loes(A, b) {
        var n = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); }), i, j, k;
        for (i = 0; i < n; i++) {
            var p = i;
            for (j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
            if (Math.abs(M[p][i]) < 1e-12) return null;
            var t = M[i]; M[i] = M[p]; M[p] = t;
            for (j = i + 1; j < n; j++) {
                var f = M[j][i] / M[i][i];
                for (k = i; k <= n; k++) M[j][k] -= f * M[i][k];
            }
        }
        var c = new Array(n);
        for (i = n - 1; i >= 0; i--) {
            var sum = M[i][n];
            for (j = i + 1; j < n; j++) sum -= M[i][j] * c[j];
            c[i] = sum / M[i][i];
        }
        return c;
    }

    /* { mL: [...], rest } eller null */
    function blandingsTal(gg, navne, bord) {
        if (!gg || !gg.indhold || !bord || !bord.g) return null;
        var maal = grundstoffer(B.samlet(gg));
        var kilder = navne.map(function (n) {
            var k = bord.g[n];
            if (!k || !k.indhold) return null;
            var ko = B.samlet(k);
            if (!(ko.V > 1e-9)) return null;
            var e = grundstoffer(ko), a;
            for (a in e) if (Object.prototype.hasOwnProperty.call(e, a)) e[a] /= ko.V;
            return e;
        });
        if (kilder.some(function (k) { return !k; })) return null;
        var alle = {};
        Object.keys(maal).forEach(function (a) { alle[a] = true; });
        kilder.forEach(function (k) { Object.keys(k).forEach(function (a) { alle[a] = true; }); });
        var el = Object.keys(alle);
        var aktiv = kilder.map(function (k, i) { return i; }), c = kilder.map(function () { return 0; });
        for (var runde = 0; runde < kilder.length && aktiv.length; runde++) {
            var A = aktiv.map(function (i) { return aktiv.map(function (j) {
                return el.reduce(function (s2, a) { return s2 + (kilder[i][a] || 0) * (kilder[j][a] || 0); }, 0); }); });
            var b = aktiv.map(function (i) { return el.reduce(function (s2, a) { return s2 + (kilder[i][a] || 0) * (maal[a] || 0); }, 0); });
            var x = loes(A, b);
            if (!x) return null;
            c = kilder.map(function () { return 0; });
            aktiv.forEach(function (i, n) { c[i] = x[n]; });
            var neg = aktiv.filter(function (i) { return c[i] < 0; });
            if (!neg.length) break;
            aktiv = aktiv.filter(function (i) { return c[i] > 0; });
            c = kilder.map(function (k, i) { return aktiv.indexOf(i) >= 0 ? c[i] : 0; });
        }
        var rest = 0, ialt = 0;
        el.forEach(function (a) {
            var m = maal[a] || 0, fit = 0;
            kilder.forEach(function (k, i) { fit += c[i] * (k[a] || 0); });
            rest += (m - fit) * (m - fit);
            ialt += m * m;
        });
        return { mL: c.map(function (x) { return Math.max(0, x); }), rest: ialt > 0 ? Math.sqrt(rest / ialt) : 1 };
    }

    function erBlanding(gg, navne, hver, bord) {
        if (B.volumen(gg) < 1e-6) return false;
        var bt = blandingsTal(gg, navne, bord);
        if (!bt || bt.rest > 0.01) return false;
        var ialt = bt.mL.reduce(function (a, x) { return a + x; }, 0);
        if (!(ialt > 1e-4)) return false;
        return bt.mL.every(function (x) { return x >= (hver || 0) - 1e-9; });
    }

    /* Er der et bundfald, der kan ses (K10)? */
    function harBundfald(gg) {
        var o = B.samlet(gg);
        var f = St.faste(o).filter(function (x) { return !x.stof.korn; });
        if (!f.length) return false;
        var m = f.reduce(function (a, x) { return a + x.umol * (x.stof.daekke || 1); }, 0);
        return St.bundfaldSes(m, B.volumen(gg));
    }

    /* ----- K10, anden session: ionerne og bundfaldet i en oploesning ------
       Det, reaktionsskemaet spoerger om, spoerges af oploesningen, som den ER:

       bundfaldI(o): de faste stoffer, der kan ses (Stof.bundfaldSes), med
         det stoerste foerst, og for hvert gitterets ioner (Stof.gitter), naar
         det er et iongitter - { navn, umol, stof, dele }.

       ionerI(o): ionerne i oploesningen - de frie ioner, der er mindst en
         hundrededel af den stoerste (saa vandets egne H+ og OH- og sporet,
         Ksp efterlader, ikke er med), og ionerne i et bundfald, der kan
         ses. Kationerne foerst, hver gruppe i stoftabellens raekkefoelge.

       blandPaaPapir(bord, navne, mL): det, der ville vaere i en draabe med
         mL af hver af de navngivne genstandes indhold, naar den har
         reageret faerdig. Kopier - intet paa bordet roeres. Verden regner:
         det er de samme reaktioner som i glasset, trin for trin, til
         intet aendrer sig mere (hoejst 20 s). */
    var ION_ANDEL = 0.01;

    function bundfaldI(o) {
        return St.faste(o).filter(function (x) {
            return !x.stof.korn && St.bundfaldSes(x.umol * (x.stof.daekke || 1), o.V);
        }).sort(function (a, b) { return b.umol - a.umol; }).map(function (x) {
            var g = St.gitter(x.navn);
            return { navn: x.navn, umol: x.umol, stof: x.stof, dele: g && g.dele ? g.dele : null };
        });
    }

    function ionerI(o) {
        var fri = [], stoerst = 0, n, raekke = Object.keys(St.STOFFER);
        for (n in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, n)) continue;
            var st = St.STOFFER[n];
            if (!st || !st.q || st.fase === "s" || !(o.n[n] > 0)) continue;
            fri.push(n);
            stoerst = Math.max(stoerst, o.n[n]);
        }
        var ud = fri.filter(function (x) { return o.n[x] >= stoerst * ION_ANDEL; });
        bundfaldI(o).forEach(function (b) {
            (b.dele || []).forEach(function (d) { if (ud.indexOf(d.navn) < 0) ud.push(d.navn); });
        });
        return ud.sort(function (a, b) {
            var qa = St.STOFFER[a].q > 0 ? 0 : 1, qb = St.STOFFER[b].q > 0 ? 0 : 1;
            return qa !== qb ? qa - qb : raekke.indexOf(a) - raekke.indexOf(b);
        });
    }

    function blandPaaPapir(bord, navne, mL) {
        if (!bord || !bord.g) return null;
        var o = null;
        for (var i = 0; i < navne.length; i++) {
            var k = bord.g[navne[i]];
            if (!k || !k.indhold) return null;
            var d = St.del(St.kopi(B.samlet(k)), mL);
            if (!o) o = d; else St.bland(o, d);
        }
        if (!o) return null;
        var forrige = "";
        for (var t = 0; t < 200; t++) {
            St.skridt(o, 0.1, null, {});
            if (t % 20 !== 19) continue;
            var aftryk = Object.keys(o.n).sort().map(function (x) { return x + ":" + Math.round(o.n[x] * 1000); }).join("|");
            if (aftryk === forrige) break;
            forrige = aftryk;
        }
        return o;
    }

    function tilsatGram(o, navn) {
        var s = St.STOFFER[navn];
        return s && s.M ? tilsatUmol(o, navn) * s.M * 1e-6 : 0;
    }

    /* Proeverne, der gaelder én beholder */
    function proevBeholder(v, gg, bord) {
        if (!gg) return false;
        if (v.tom !== undefined && B.tom(gg) !== !!v.tom) return false;
        if (v.koger !== undefined && !!gg.koger !== !!v.koger) return false;
        /* M14: rystningen er en tilstand som alle andre - vilkaaret
           spoerger, hvor kraftigt glasset rystes NU, ikke hvem der ryster
           det eller hvor laenge */
        if (v.rystes !== undefined) {
            var ry = bord && bord.omgivelser ? (bord.omgivelser(gg).ryst || 0) : 0;
            if (!passer(ry, v.rystes === true ? { over: 0.15 } : (v.rystes === false ? { hoejst: 0.15 } : v.rystes))) return false;
        }
        if (v.faser !== undefined && B.faser(gg).length !== v.faser) return false;
        /* K5: lyset er en tilstand som rystningen - vilkaaret spoerger,
           hvor meget lys der falder paa glasset NU, ikke hvor det kommer
           fra, eller hvor laenge det har staaet der */
        if (v.lys !== undefined) {
            var ly = bord && bord.lysPaa ? bord.lysPaa(gg) : 0;
            if (!passer(ly, v.lys === true ? { over: 0.05 } : (v.lys === false ? { hoejst: 0.05 } : v.lys))) return false;
        }
        if (v.proppet !== undefined && (bord && bord.proppet ? bord.proppet(gg) : false) !== !!v.proppet) return false;
        /* K7: gassen i et glas paa hovedet, og om braenderen er taendt */
        if (v.gas !== undefined && !passer(gg.gasrum ? St.gasMl(gg.gasrum) : 0, v.gas)) return false;
        if (v.taendt !== undefined && !!gg.taendt !== !!v.taendt) return false;
        if (v.folie !== undefined && !!gg.folie !== !!v.folie) return false;
        if (v.stof !== undefined) {
            var krav = v.over !== undefined || v.under !== undefined || v.mindst !== undefined || v.hoejst !== undefined
                ? { over: v.over, under: v.under, mindst: v.mindst, hoejst: v.hoejst }
                : { over: 0 };
            if (!passer(maengde(gg, v.stof, v.fase), krav)) return false;
        }
        if (v.tilsat !== undefined) {
            var ost = B.samlet(gg);
            if (v.gram !== undefined && !passer(tilsatGram(ost, v.tilsat), v.gram)) return false;
            if (v.umol !== undefined && !passer(tilsatUmol(ost, v.tilsat), v.umol)) return false;
            if (v.gram === undefined && v.umol === undefined && !(tilsatUmol(ost, v.tilsat) > 0)) return false;
        }
        if (v.V !== undefined && !passer(B.volumen(gg), v.V)) return false;
        if (v.T !== undefined && !passer(B.samlet(gg).T, v.T)) return false;
        if (v.pH !== undefined) {
            var ph = B.pH(gg);
            if (ph === null || !passer(ph, v.pH)) return false;
        }
        if (v.staarI !== undefined) {
            var maal = bord.g[v.staarI];
            if (!maal) return false;
            /* K10: luppen, der ligger over et felt, staar i det */
            if (gg.paa !== maal && !(gg.sted && gg.sted.stativ === maal) && gg.i !== maal && gg.iKar !== maal && gg.underBuret !== maal && gg.over !== maal) return false;
        }
        if (v.blanding !== undefined && !erBlanding(gg, v.blanding, v.hver, bord)) return false;
        if (v.bundfald !== undefined && harBundfald(gg) !== !!v.bundfald) return false;
        if (v.iStativ !== undefined && !!(gg.sted && gg.sted.stativ) !== !!v.iStativ) return false;
        if (v.lysere !== undefined) {
            var a = bord.g[v.lysere];
            if (!a || lysstyrke(gg) < lysstyrke(a) + (v.mindst === undefined ? 0.02 : v.mindst)) return false;
        }
        if (v.moerkere !== undefined) {
            var b2 = bord.g[v.moerkere];
            if (!b2 || lysstyrke(gg) > lysstyrke(b2) - (v.mindst === undefined ? 0.02 : v.mindst)) return false;
        }
        return true;
    }

    /* Proeverne paa en journal (journal.js):
         { journal: "billede", faerdig: true }         alle kraevede poster svaret
         { journal: "billede", rigtige: { over: 4 } }  antal rigtige
         { journal: "billede", forkerte: 0 }           antal forkerte
         { journal: "billede", post: "glas1" }         posten er svaret
         { journal: "billede", post: "glas1", rigtig: true } ... og rigtigt
         { journal: "jern", post: "procent", fejl: "fem" }  ... og forkert paa
                                                          netop den maade (M12) */
    function proevJournal(v) {
        var j = NK.Journal && NK.Journal.find(v.journal);
        if (!j) return false;
        if (v.post !== undefined) {
            var p = j.post(v.post);
            if (!p) return false;
            if (v.rigtig !== undefined && j.rigtig(v.post) !== v.rigtig) return false;
            if (v.svar !== undefined && p.svar !== v.svar) return false;
            if (v.fejl !== undefined && (p.fejl || null) !== v.fejl) return false;
            return true;
        }
        if (v.faerdig !== undefined && j.faerdig() !== !!v.faerdig) return false;
        if (v.rigtige !== undefined && !passer(j.antalRigtige(), v.rigtige)) return false;
        if (v.forkerte !== undefined && !passer(j.antalForkerte(), v.forkerte === 0 ? { hoejst: 0 } : v.forkerte)) return false;
        if (v.noterede !== undefined && !passer(j.antal(), v.noterede)) return false;
        return true;
    }

    /* P10: har man genstanden med sig - i holderen (bord.holder, som
       NK.Rum giver alle sine borde) eller i haanden? Spurgt om det, der
       ER, som alt andet: ikke om den nogensinde er blevet samlet op. */
    function harMed(bord, navn) {
        if (!bord) return false;
        function er(gg) { return !!gg && ((gg.spec && gg.spec.navn === navn) || gg.navn === navn); }
        if (er(bord.baerer)) return true;
        var h = bord.holder;
        return !!(h && h.ting && h.ting.some(function (x) { return er(x.gg); }));
    }

    /* bord er et NK.Bord (eller det aktive bord i et NK.Rum).
       verden er valgfri og har flag(navn). */
    function opfyldt(v, bord, verden) {
        if (v === undefined || v === null) return true;
        if (typeof v === "boolean") return v;
        if (typeof v === "function") return !!v(bord, verden);
        if (Array.isArray(v)) return v.every(function (x) { return opfyldt(x, bord, verden); });

        if (v.alle !== undefined && !v.alle.every(function (x) { return opfyldt(x, bord, verden); })) return false;
        if (v.nogen !== undefined && !v.nogen.some(function (x) { return opfyldt(x, bord, verden); })) return false;
        if (v.ikke !== undefined && opfyldt(v.ikke, bord, verden)) return false;
        if (v.flag !== undefined && !(verden && verden.flag(v.flag))) return false;
        if (v.har !== undefined && !harMed(bord, v.har)) return false;
        if (v.proev !== undefined && !v.proev(bord, verden)) return false;

        if (v.journal !== undefined && !proevJournal(v)) return false;

        if (v.beholder !== undefined) return proevBeholder(v, bord.g[v.beholder], bord);
        if (v.alleAf !== undefined) {
            return v.alleAf.every(function (navn) { return proevBeholder(v, bord.g[navn], bord); });
        }
        if (v.nogenAf !== undefined) {
            return v.nogenAf.some(function (navn) { return proevBeholder(v, bord.g[navn], bord); });
        }
        return true;
    }

    /* De beholdernavne, et vilkaar naevner. Bruges af oevelsestjekket til
       at opdage et trin, der peger paa et glas, som ikke staar paa bordet. */
    function naevnte(v, ud) {
        ud = ud || [];
        if (!v || typeof v !== "object") return ud;
        if (Array.isArray(v)) { v.forEach(function (x) { naevnte(x, ud); }); return ud; }
        ["alle", "nogen"].forEach(function (n) { if (v[n]) naevnte(v[n], ud); });
        if (v.ikke) naevnte(v.ikke, ud);
        if (v.beholder) ud.push(v.beholder);
        if (v.alleAf) v.alleAf.forEach(function (n) { ud.push(n); });
        if (v.nogenAf) v.nogenAf.forEach(function (n) { ud.push(n); });
        ["staarI", "lysere", "moerkere"].forEach(function (n) { if (v[n]) ud.push(v[n]); });
        if (v.blanding) v.blanding.forEach(function (n) { ud.push(n); });
        /* P10: genstanden, man skal have med sig */
        if (v.har) ud.push(v.har);
        return ud;
    }

    /* De stofnavne, et vilkaar naevner */
    function naevnteStoffer(v, ud) {
        ud = ud || [];
        if (!v || typeof v !== "object") return ud;
        if (Array.isArray(v)) { v.forEach(function (x) { naevnteStoffer(x, ud); }); return ud; }
        ["alle", "nogen"].forEach(function (n) { if (v[n]) naevnteStoffer(v[n], ud); });
        if (v.ikke) naevnteStoffer(v.ikke, ud);
        if (v.stof) ud.push(v.stof);
        if (v.tilsat) ud.push(v.tilsat);
        return ud;
    }

    /* ----- Tal i replikker (S3) ---------------------------------------
       En replik kan laese verdens tal i det oejeblik, den siges, saa en
       vittighed aldrig bliver faktuelt forkert, fordi eleven gik en anden
       vej: {{glas5.T}} bliver til »80 °C«. Formerne:
         {{navn.T}}      temperaturen i hele grader            »80 °C«
                         (et termometer: det, det viser)
         {{navn.V}}      rumfanget                             »4,0 mL«
         {{navn.pH}}     pH med én decimal                     »5,1«
         {{navn.STOF}}   et stof: mM for oploest, mmol for fast »1,06 mM«
       navn er genstandens navn paa bordet. Kan tallet ikke findes (ingen
       genstand, tomt glas), staar pladsholderen tilbage som den er, saa
       fejlen kan ses og ikke gaettes. */
    function komma(x, dec) { return x.toFixed(dec).replace(".", ","); }

    function udfyld(tekst, bord) {
        if (typeof tekst !== "string" || tekst.indexOf("{{") < 0 || !bord || !bord.g) return tekst;
        return tekst.replace(/\{\{\s*([A-Za-z0-9_]+)\.([^}\s]+)\s*\}\}/g, function (hele, navn, hvad) {
            var gg = bord.g[navn];
            if (gg && gg.kan && gg.kan.maaler && hvad === "T" && typeof gg.T === "number") return Math.round(gg.T) + " °C";
            /* K7: {{glas.gas}} og {{glas.H2(g)}} i et glas, der opsamler gas */
            if (gg && gg.gasrum) {
                if (hvad === "gas") return komma(St.gasMl(gg.gasrum), 0) + " mL";
                var sg = St.STOFFER[hvad];
                return sg && sg.fase === "g" ? komma(St.gasMl(gg.gasrum, hvad), 0) + " mL" : hele;
            }
            if (!gg || !gg.indhold) return hele;
            var o = B.samlet(gg);
            if (hvad === "T") return Math.round(o.T) + " °C";
            if (hvad === "V") return komma(B.volumen(gg), 1) + " mL";
            if (hvad === "pH") { var ph = B.pH(gg); return ph === null ? hele : komma(ph, 1); }
            var s = St.STOFFER[hvad];
            if (!s) return hele;
            /* M13: enheden foelger stoffet, saa {{skaal.fedt}} bliver
               »1,496 g« og ikke et tal i mmol, ingen kan bruge */
            if (s.gram) return St.maengdeTekst(o, hvad);
            var m = maengde(gg, hvad);
            return s.fase === "s" ? komma(m, 2) + " mmol" : komma(m, m < 1 ? 2 : 1) + " mM";
        });
    }

    NK.Vilkaar = {
        udfyld: udfyld,
        opfyldt: opfyldt,
        lysstyrke: lysstyrke,
        lyshed: lyshed,
        maengde: maengde,
        passer: passer,
        naevnte: naevnte,
        naevnteStoffer: naevnteStoffer,
        tilsatUmol: tilsatUmol,
        tilsatGram: tilsatGram,
        /* P10 */
        harMed: harMed,
        /* K10 */
        blandingsTal: blandingsTal,
        erBlanding: erBlanding,
        harBundfald: harBundfald,
        /* K10, anden session */
        bundfaldI: bundfaldI,
        ionerI: ionerI,
        blandPaaPapir: blandPaaPapir
    };
}());
