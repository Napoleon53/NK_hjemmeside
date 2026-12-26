/* =====================================================================
   serie.js - sc2.6 som tegneserie

   Rammen staar i ../../laboratoriet/js/tegneserie.js: ruden, udsnittet af
   tegnebordet, oejebliksbilledet, pilen, etiketten og skemaet. Her staar
   kun, HVILKE ruder sc2.6 har, og ordene staar i js/tekst.js under
   noeglen "serie".

   Den gamle sc2.6 havde ingen tegneserie, men et kort med iagttagelser,
   hver med en farveproeve: kobberspaanerne og bromvandet, farven, der
   forsvinder, det moerkeblaa med ammoniak og det lysegule med
   soelvnitrat. Ruderne er de samme iagttagelser - plus det lyseblaa
   bundfald, de foerste draaber ammoniak giver, som den gamle ikke viste -
   og saa resterne i dunken, konklusionen og et resultatskema for de to
   glas. Et uheld faar sin roede rude, som i sc2.7 og sc6.8.

   sc2.6 har ingen journal. Alt, hvad ruderne viser, er derfor
   OEJEBLIKKE: hvad der stod i kolben og i hvert glas, da noget skete.
   Forloebets udloesere (js/forloeb.js) kalder SE i det sekund, det sker,
   saa det er verden i det oejeblik, der gemmes - ikke en historie skrevet
   i forvejen. Et oejeblik gemmes PR. GLAS, og hvert glas tegnes i sin
   egen rude, naar DET er dér: eleven kan tage de to tests i hver sin
   raekkefoelge, og et glas, der aldrig naaede dertil, er bare ikke med.

   Haelder eleven glassene ud bagefter, staar tegneserien stadig med det,
   han saa: hver rude tegnes af en loesreven kopi af glasset med den
   gemte opskrift i - aldrig af bordet, som det ser ud nu.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var TS = NK.Tegneserie;
    var St = NK.Stof, B = NK.Beholder, T = NK.Tegning;

    var TEK = NK.TEKST.serie || {};
    var R = TEK.ruder || {};
    var E = TEK.etiketter || {};
    var ALT = TEK.alt || {};
    var GLAS = ["glas1", "glas2"];

    /* En draabe fra en draabeflaske (DRAABE i bord.js) */
    var DRAABE = 0.05;

    /* Farverne paa etiketterne: brommets orange, kobberets roedbrune, det
       lyseblaa bundfald, komplekset, soelvbromidet og det graa */
    var ORANGE = "#f0a060", KOBBER = "#e39a62", LYSEBLAA = "#a9d4f5", BLAA = "#9db8ff",
        LYSEGUL = "#fff0b0", GRAA = "#c8ced6";

    /* ----- Tal og ord ------------------------------------------------------ */
    function komma(x, n) {
        return (Math.round(x * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n).replace(".", ",");
    }
    /* Et rumfang: 5 og ikke 5,0, men 4,5 */
    function ml(V) {
        return Math.abs(V - Math.round(V)) < 0.05 ? String(Math.round(V)) : komma(V, 1);
    }
    function saet(t, v) {
        t = t || "";
        Object.keys(v).forEach(function (k) { t = t.split("{" + k + "}").join(String(v[k])); });
        return t;
    }
    function nr(navn) { return navn.replace("glas", ""); }

    /* Koncentrationen i en gemt opskrift (mM), og hvor meget der er (µmol) */
    function konc(opl, navn) {
        if (!opl || !(opl.V > 1e-9)) return 0;
        return ((opl.umol && opl.umol[navn]) || 0) / opl.V;
    }
    function umol(opl, navn) { return (opl && opl.umol && opl.umol[navn]) || 0; }

    /* Graenserne er forloebets (js/forloeb.js): et bundfald, der kan ses,
       er 4 µmol AgBr; komplekset er paavist ved 7 mM, naar bundfaldet af
       kobber(II)hydroxid er under 2 µmol */
    var AGBR = 4, KOMPLEKS = 7, HYDROXID = 2;

    /* ----- Oejeblikkene ----------------------------------------------------
       OEJEBLIKKE[navn][glas] er det, der stod i kolben eller glasset. Et
       oejeblik, der allerede er gemt, bliver staaende, medmindre erstat er
       sat: saa er det det seneste, der taeller (de sidste draaber). */
    var OEJEBLIKKE = {};

    function billede(bord, gg) {
        var prop = null;
        bord.liste.forEach(function (x) { if (x.kan && x.kan.prop && x.i === gg) prop = x; });
        /* Draaberne fra draabeflasken lander i et lag i toppen af vandet;
           det hoerer til glassets indhold */
        var vand = St.kopi(gg.indhold);
        if (gg.lag) St.bland(vand, St.kopi(gg.lag));
        return {
            vand: St.opskrift(vand),
            prop: prop ? { navn: prop.navn, dx: prop.rel ? prop.rel.dx : 0, dy: prop.rel ? prop.rel.dy : 3 } : null
        };
    }

    function se(navn, bord, glas, erstat) {
        bord = bord || (NK.Side.nu && NK.Side.nu.bord());
        if (!bord) return null;
        var o = OEJEBLIKKE[navn] || (OEJEBLIKKE[navn] = {});
        (Array.isArray(glas) ? glas : [glas]).forEach(function (n) {
            var gg = bord.g[n];
            if (!gg || (o[n] && !erstat)) return;
            o[n] = billede(bord, gg);
        });
        return o;
    }

    /* Det seneste, der vides om et glas */
    function sidst(n) {
        var r = ["ag", "kompleks", "cuoh2", "fordelt"];
        for (var i = 0; i < r.length; i++) if (OEJEBLIKKE[r[i]] && OEJEBLIKKE[r[i]][n]) return OEJEBLIKKE[r[i]][n];
        return null;
    }

    /* Hvilket glas fik ammoniak, og hvilket soelvnitrat? Laeses af
       oejeblikkene. Et glas kan have faaet begge dele. */
    function glasMed(navn) {
        var o = OEJEBLIKKE[navn];
        return o ? GLAS.filter(function (n) { return !!o[n]; }) : [];
    }

    /* Hvor mange draaber der er kommet i: det, glasset har, over det, én
       draabe fra flasken giver. Ammoniakken taelles i alle sine former -
       fri, som ammonium og bundet i komplekset - og soelvnitratet paa
       nitrationen, som er tilskuer. */
    function draaber(bord, flaske, s, stoffer, iGlas) {
        var fl = bord.g[flaske];
        if (!fl || !s) return 0;
        var o = B.samlet(fl);
        if (!(o.V > 1e-9)) return 0;
        var pr = 0, har = 0;
        Object.keys(stoffer).forEach(function (n) { pr += (o.n[n] || 0) / o.V * DRAABE; });
        Object.keys(iGlas).forEach(function (n) { har += umol(s.vand, n) * iGlas[n]; });
        return pr > 0 ? Math.round(har / pr) : 0;
    }
    function draaberNH3(bord, s) {
        return draaber(bord, "nh3", s, { "NH3": 1, "NH4+": 1 }, { "NH3": 1, "NH4+": 1, "Cu(NH3)42+": 4 });
    }
    function draaberAg(bord, s) {
        return draaber(bord, "ag", s, { "NO3-": 1 }, { "NO3-": 1 });
    }

    /* ----- Kopier af glassene ----------------------------------------------- */
    function hjemme(gg) {
        var p = (gg.hjemPaa && gg.hjemPaa.p) || gg.hjem || gg.p;
        return { x: p.x, y: p.y, v: 0 };
    }

    /* Kolben og glassene tegnes, hvor de hoerer hjemme: kolben paa bordet og
       glassene i stativet */
    function glasSom(bord, n, s, valg) {
        valg = valg || {};
        var gg = bord.g[n];
        if (!gg || !s) return null;
        var k = TS.kopi(gg, valg.p || hjemme(gg));
        if (!k) return null;
        k.indhold = St.lav(s.vand);
        k.lag = null;
        k.fase2 = null;
        k.prop = valg.udenProp ? null : s.prop;
        return k;
    }

    function stativ(bord) { return TS.kopi(bord.g.stativ); }

    /* Proppen tegnes oven paa kolben, som i scenen */
    function tegnPropper(ctx, bord, kopier) {
        kopier.forEach(function (k) {
            if (!k || !k.prop) return;
            var pr = bord.g[k.prop.navn];
            if (!pr || !pr.type.sprite) return;
            NK.Sprites.tegnPositur(ctx, pr.type.sprite, { x: k.p.x + k.prop.dx, y: k.p.y + k.prop.dy, v: 0 }, pr.anker, undefined, pr.skala);
        });
    }

    /* Hoejderne i et glas: overfladen og bunden */
    function niveauer(k) {
        var verden = T.indreVerden(k), t = k.type, bund = -Infinity;
        verden.forEach(function (q) { bund = Math.max(bund, q.y); });
        return { top: NK.vaeskeNiveau(verden, B.volumen(k) * t.mlPrAreal), bund: bund };
    }

    /* En etiket lige under glasset */
    function under(ctx, pt, k, tekst, farve) {
        if (!k) return;
        var q = pt(k.p.x, k.p.y - k.anker.y + k.type.h + 16);
        TS.etiket(ctx, tekst, q.x, q.y, { farve: farve || GRAA });
    }

    /* En etiket under glasset, men skubbet ud til siden (side -1 til
       venstre, 1 til hoejre), saa to glas ved siden af hinanden ikke faar
       deres etiketter oven i hinanden */
    function underSide(ctx, pt, k, tekst, farve, side) {
        if (!k) return;
        var q = pt(k.p.x + side * 10, k.p.y - k.anker.y + k.type.h + 16);
        TS.etiket(ctx, tekst, q.x, q.y, { farve: farve || GRAA, justering: side < 0 ? "right" : "left" });
    }

    /* To etiketter paa kolbens hoejre side: vaesken over, kobberet i
       bunden under. Bromvandet er et tyndt lag i en kolbe paa 200 mL, saa
       de to ville staa oven i hinanden ud for selve laget. */
    function vedKolbe(ctx, pt, k, vaeske, farveV, bund, farveB) {
        if (!k) return;
        var h = niveauer(k);
        var x = k.p.x - k.anker.x + k.type.b + 6;
        var f = "700 12px 'Segoe UI', sans-serif";
        var q1 = pt(x, h.top - 12), q2 = pt(x, h.bund + 2);
        if (vaeske) TS.etiket(ctx, vaeske, q1.x, q1.y, { farve: farveV || GRAA, justering: "left", font: f });
        if (bund) TS.etiket(ctx, bund, q2.x, q2.y, { farve: farveB || GRAA, justering: "left", font: f });
    }

    /* Udsnittet om kolben: hele kolben med proppen, taet paa, og plads til
       etiketterne paa hoejre side. 222 enheder er rudens 300 pixels. */
    function omKolbe(k) {
        var x0 = k.p.x - k.anker.x, y0 = k.p.y - k.anker.y;
        return { x: x0 - 16, y: y0 - 24, b: 222 };
    }

    /* En lup om bunden af et reagensglas, hvor bundfaldet ligger */
    function lupOm(ctx, pt, k, farve) {
        var q = pt(k.p.x, niveauer(k).bund - 4);
        TS.lup(ctx, q.x, q.y, 13, farve);
    }

    /* Et reagensglas i stativet - et eller to, hvert med sit oejeblik */
    function iStativ(bord, glas) {
        var kopier = glas.filter(function (x) { return !!x.k; });
        if (!kopier.length) return null;
        var st = stativ(bord);
        var ting = [st].concat(kopier.map(function (x) { return x.k; }));
        return { st: st, ting: ting, udsnit: TS.omkring(ting, 40) };
    }

    /* ----- Ruderne -------------------------------------------------------- */
    function ruder(bord) {
        var ud = [];
        ud.push(rudeBrom(bord));
        ud.push(rudeReageret(bord));
        ud.push(rudeFordelt(bord));
        ud.push(rudeCuoh2(bord));
        ud.push(rudeKompleks(bord));
        ud.push(rudeAg(bord));
        uheldsruder(bord).forEach(function (r) { ud.push(r); });
        ud.push(rudeAffald(bord));
        ud.push(rudeKonklusion());
        ud.push(rudeSkema(bord));
        return ud;
    }

    /* 1. Kobberet og bromvandet i kolben, foer der er rystet */
    function rudeBrom(bord) {
        var s = OEJEBLIKKE.brom && OEJEBLIKKE.brom.kolbe;
        var k = glasSom(bord, "kolbe", s, { udenProp: true });
        if (!k) return null;
        var ting = [k];
        return {
            tekst: saet(R.brom, { V: ml(s.vand.V), cu: komma(umol(s.vand, "Cu(s)") / 1000, 1) }),
            froe: 1,
            udsnit: omKolbe(k),
            ting: ting,
            oven: function (ctx, pt) { vedKolbe(ctx, pt, k, E.bromvand, ORANGE, E.kobber, KOBBER); },
            alt: ALT.brom
        };
    }

    /* 2. Prop i og rystet: farven er vaek, og der er kobber tilbage. Tallene
       er elevens egne. */
    function rudeReageret(bord) {
        var s = OEJEBLIKKE.reageret && OEJEBLIKKE.reageret.kolbe;
        var k = glasSom(bord, "kolbe", s, {});
        if (!k) return null;
        var ting = [k];
        return {
            tekst: saet(R.reageret, {
                br: komma(konc(s.vand, "Br2"), 2), cu: komma(konc(s.vand, "Cu2+"), 1),
                rest: komma(umol(s.vand, "Cu(s)") / 1000, 1)
            }),
            froe: 2,
            udsnit: omKolbe(k),
            ting: ting,
            tegn: function (ctx) { tegnPropper(ctx, bord, [k]); },
            oven: function (ctx, pt) { vedKolbe(ctx, pt, k, E.ioner, LYSEBLAA, E.kobber, KOBBER); },
            alt: ALT.reageret
        };
    }

    /* 3. Haeldt over i reagensglassene: kobberet er i kolben, og glassene
       har kobber(II)ioner og bromidioner i forholdet 1 : 2 */
    function rudeFordelt(bord) {
        var o = OEJEBLIKKE.fordelt;
        if (!o) return null;
        var kK = glasSom(bord, "kolbe", o.kolbe, { udenProp: true });
        var P = iStativ(bord, GLAS.map(function (n) { return { n: n, k: glasSom(bord, n, o[n], { udenProp: true }) }; }));
        if (!P) return null;
        var ting = (kK ? [kK] : []).concat(P.ting);
        var s = o.glas1 || o.glas2;
        var v1 = o.glas1 ? o.glas1.vand.V : 0, v2 = o.glas2 ? o.glas2.vand.V : 0;
        var maengder = o.glas1 && o.glas2 && Math.abs(v1 - v2) < 0.05
            ? saet(TEK.iHvert, { v: ml(v1) })
            : saet(TEK.iHver, { v1: ml(v1), v2: ml(v2) });
        return {
            tekst: saet(R.fordelt, { maengder: maengder, cu: komma(konc(s.vand, "Cu2+"), 1), br: komma(konc(s.vand, "Br-"), 1) }),
            froe: 3,
            udsnit: TS.omkring(ting, 40),
            ting: ting,
            oven: function (ctx, pt) {
                if (kK) under(ctx, pt, kK, E.kobber, KOBBER);
                under(ctx, pt, P.st, E.ioner, LYSEBLAA);
            },
            alt: ALT.fordelt
        };
    }

    /* 4. De foerste draaber ammoniak: det lyseblaa bundfald */
    function rudeCuoh2(bord) {
        var n = glasMed("cuoh2")[0];
        if (!n) return null;
        var k = glasSom(bord, n, OEJEBLIKKE.cuoh2[n], { udenProp: true });
        var P = iStativ(bord, [{ n: n, k: k }]);
        if (!P) return null;
        var farve = St.stof("Cu(OH)2(s)") && St.stof("Cu(OH)2(s)").farve ? NK.css(St.stof("Cu(OH)2(s)").farve, 1) : LYSEBLAA;
        return {
            tekst: saet(R.cuoh2, { nr: nr(n) }),
            froe: 4,
            udsnit: P.udsnit,
            ting: P.ting,
            oven: function (ctx, pt) {
                under(ctx, pt, k, E.hydroxid, LYSEBLAA);
                lupOm(ctx, pt, k, farve);
            },
            alt: ALT.cuoh2
        };
    }

    /* 5. Bundfaldet er vaek, og glasset er moerkeblaat */
    function rudeKompleks(bord) {
        var n = glasMed("kompleks")[0];
        if (!n) return null;
        var s = OEJEBLIKKE.kompleks[n];
        var k = glasSom(bord, n, s, { udenProp: true });
        var P = iStativ(bord, [{ n: n, k: k }]);
        if (!P) return null;
        var d = draaberNH3(bord, s);
        return {
            tekst: saet(R.kompleks, { nr: nr(n), draaber: d > 0 ? saet(R.kompleksDraaber, { n: d }) : "" }),
            froe: 5,
            udsnit: P.udsnit,
            ting: P.ting,
            oven: function (ctx, pt) { under(ctx, pt, k, E.kompleks, BLAA); },
            alt: ALT.kompleks
        };
    }

    /* 6. Soelvbromidet - ved siden af glasset med komplekset, hvis det er
       et andet glas. Hvert glas er tegnet af sit eget oejeblik. */
    function rudeAg(bord) {
        var n = glasMed("ag")[0];
        if (!n) return null;
        var s = OEJEBLIKKE.ag[n];
        var kA = glasSom(bord, n, s, { udenProp: true });
        var m = glasMed("kompleks").filter(function (x) { return x !== n; })[0];
        var kN = m ? glasSom(bord, m, OEJEBLIKKE.kompleks[m], { udenProp: true }) : null;
        var P = iStativ(bord, [{ n: n, k: kA }, { n: m, k: kN }]);
        if (!P) return null;
        var d = draaberAg(bord, s);
        var agbr = St.stof("AgBr(s)") && St.stof("AgBr(s)").farve ? NK.css(St.stof("AgBr(s)").farve, 1) : LYSEGUL;
        return {
            tekst: saet(d > 1 ? R.ag : (d === 1 ? R.agEn : R.agUden), { n: d, nr: nr(n) }),
            froe: 6,
            udsnit: P.udsnit,
            ting: P.ting,
            oven: function (ctx, pt) {
                /* Etiketterne ud til hver sin side, efter glassenes plads */
                var sA = kN && kN.p.x > kA.p.x ? -1 : 1;
                if (kN) {
                    underSide(ctx, pt, kA, E.bundfald, LYSEGUL, sA);
                    underSide(ctx, pt, kN, E.kompleks, BLAA, -sA);
                } else under(ctx, pt, kA, E.bundfald, LYSEGUL);
                lupOm(ctx, pt, kA, agbr);
            },
            alt: ALT.ag
        };
    }

    /* 7. Uheldene: én roed rude for hvert. Rammen tegner dem
       (TS.uheldsruder i ../../laboratoriet/js/tegneserie.js, M37) af
       bordets haendt og opryddet; ordene staar i js/tekst.js under
       serie.uheld og serie.oprydning. Proppen, der sprang af, og dampene fra
       et slukket stinkskab kender rammen, som i sc6.8. */
    function uheldsruder(bord) {
        return TS.uheldsruder(bord, { tekster: TEK });
    }

    /* 8. Resterne i dunken: kolben haelder ned i dunken med det, der var
       tilbage i den, da glassene havde faaet deres - kobberet med. Kolbens
       anker er aabningen, saa straalen starter netop dér. */
    function rudeAffald(bord) {
        var s = (OEJEBLIKKE.fordelt && OEJEBLIKKE.fordelt.kolbe) || (OEJEBLIKKE.reageret && OEJEBLIKKE.reageret.kolbe);
        var d = bord.g.dunk, kolbe = bord.g.kolbe;
        var dunk = TS.kopi(d);
        if (!dunk || !s || !kolbe) return null;
        var top = { x: d.p.x - d.anker.x + d.type.b * 0.5, y: d.p.y - d.anker.y + 14 };
        /* Halvdelen af vaesken er haeldt i; kobberet ligger stadig i bunden */
        var halv = { vand: { V: s.vand.V / 2, T: s.vand.T, umol: {} }, prop: null };
        Object.keys(s.vand.umol || {}).forEach(function (n) {
            halv.vand.umol[n] = n === "Cu(s)" ? s.vand.umol[n] : s.vand.umol[n] / 2;
        });
        var g = glasSom(bord, "kolbe", halv, { udenProp: true, p: { x: top.x + 12, y: top.y - 40, v: -2.0 } });
        if (!g) return null;
        var farve = B.farve(g) || St.VAND;
        var ting = [dunk, g];
        /* Et skraat glas fylder noget andet end sin kasse: udsnittet regnes
           af de fire hjoerner, som de staar efter drejningen */
        var hj = [];
        [[0, 0], [g.type.b, 0], [0, g.type.h], [g.type.b, g.type.h]].forEach(function (c) {
            hj.push(NK.tilVerden(g.p, g.anker, c[0], c[1]));
        });
        var x0 = Math.min.apply(null, hj.map(function (q) { return q.x; }));
        var y0 = Math.min.apply(null, hj.map(function (q) { return q.y; }));
        var kasse = { p: { x: x0, y: y0 }, anker: { x: 0, y: 0 },
                      type: { b: Math.max.apply(null, hj.map(function (q) { return q.x; })) - x0,
                              h: Math.max.apply(null, hj.map(function (q) { return q.y; })) - y0 } };
        return {
            tekst: R.affald,
            froe: 8,
            udsnit: TS.omkring([dunk, kasse], 30),
            ting: ting,
            tegn: function (ctx) {
                NK.Tegning.tegnStraale(ctx, { x: g.p.x, y: g.p.y + 2 }, top, farve, 3, 0);
            },
            alt: ALT.affald
        };
    }

    /* 9. Konklusionen paa en tavle: kun naar begge tests ER set */
    function rudeKonklusion() {
        if (!glasMed("kompleks").length || !glasMed("ag").length) return null;
        return {
            tekst: R.konklusion,
            ren: true,
            froe: 9,
            oven: function (ctx, pt, m) {
                var x = m.b / 2;
                TS.etiket(ctx, E.reaktion, x, 40, { farve: "#ffe58a", font: "700 18px 'Segoe UI', sans-serif" });
                TS.etiket(ctx, E.cuTest, x, 90, { farve: BLAA, font: "700 15px 'Segoe UI', sans-serif" });
                TS.etiket(ctx, E.cuFarve, x, 114, { farve: GRAA, font: "600 12px 'Segoe UI', sans-serif" });
                TS.etiket(ctx, E.brTest, x, 152, { farve: LYSEGUL, font: "700 15px 'Segoe UI', sans-serif" });
                TS.etiket(ctx, E.brFarve, x, 176, { farve: GRAA, font: "600 12px 'Segoe UI', sans-serif" });
            },
            alt: ALT.konklusion
        };
    }

    /* 10. Resultatskemaet: de to glas ved siden af hinanden, som den gamle
       sc2.6's iagttagelser med en farveproeve. Hver celle siger, hvad der
       stod i glasset, og ikke hvad der burde have staaet. */
    function tilsat(s) {
        if (!s) return null;
        var nh = umol(s.vand, "NH3") + umol(s.vand, "NH4+") + umol(s.vand, "Cu(NH3)42+") > 50;
        var ag = umol(s.vand, "NO3-") > 1;
        return nh && ag ? "begge" : (nh ? "nh3" : (ag ? "ag" : "intet"));
    }
    /* Det, der skete i glasset: en liste, for et glas kan have faaet begge */
    function set(s) {
        if (!s) return [];
        var ud = [];
        var hyd = umol(s.vand, "Cu(OH)2(s)"), kx = konc(s.vand, "Cu(NH3)42+");
        if (kx > KOMPLEKS && hyd < HYDROXID) ud.push("kompleks");
        else if (hyd >= HYDROXID) ud.push("hydroxid");
        if (umol(s.vand, "AgBr(s)") > AGBR) ud.push("bundfald");
        return ud;
    }

    function rudeSkema(bord) {
        var K = TEK.skema || {}, RK = K.raekker || {};
        var paavist = {};
        function celleTilsat(n) { var t = tilsat(sidst(n)); return (K.tilsat && K.tilsat[t || "intet"]) || ""; }
        function celleSet(n) {
            var s = sidst(n), l = set(s), t = tilsat(s);
            if (!l.length) return (K.set && K.set[t && t !== "intet" ? "intet" : "ikke"]) || "";
            var k = glasSom(bord, n, s, { udenProp: true });
            var f = null;
            if (l[0] === "kompleks") f = k ? B.farve(k) : null;
            else if (l[0] === "hydroxid") f = St.stof("Cu(OH)2(s)").farve;
            else f = St.stof("AgBr(s)").farve;
            return TS.svarCelle({
                farve: f,
                svar: l.map(function (x) { return (K.set && K.set[x]) || ""; }).join(" og ")
            });
        }
        function cellePaavist(n) {
            var l = set(sidst(n));
            var cu = l.indexOf("kompleks") >= 0, br = l.indexOf("bundfald") >= 0;
            paavist[n] = cu && br ? "begge" : (cu ? "cu" : (br ? "br" : "intet"));
            return (K.paavist && K.paavist[paavist[n]]) || "";
        }
        var raekker = [K.hoved || ["", "", ""]];
        raekker.push([RK.tilsat].concat(GLAS.map(celleTilsat)));
        raekker.push([RK.set].concat(GLAS.map(celleSet)));
        raekker.push([RK.paavist].concat(GLAS.map(cellePaavist)));

        /* Hver test i sit eget glas, og begge viste det, de skulle */
        var p = GLAS.map(function (n) { return paavist[n]; }).sort().join(",");
        var rigtigt = p === "br,cu";
        return {
            tekst: K.titel || "",
            uden: true,
            bred: true,
            dom: function (div) {
                div.appendChild(TS.tabel(raekker));
                var q = document.createElement("p");
                q.textContent = rigtigt ? (K.konklusion || "") : (K.konklusionAfvig || "");
                div.appendChild(q);
            }
        };
    }

    NK.SERIE = {
        OEJEBLIKKE: OEJEBLIKKE,
        se: se,
        sidst: sidst,
        nulstil: function () { Object.keys(OEJEBLIKKE).forEach(function (n) { delete OEJEBLIKKE[n]; }); },
        ruder: ruder
    };
}());
