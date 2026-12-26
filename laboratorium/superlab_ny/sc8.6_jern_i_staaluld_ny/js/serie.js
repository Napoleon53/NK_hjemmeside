/* =====================================================================
   serie.js - sc8.6 som tegneserie

   Rammen staar i ../../laboratoriet/js/tegneserie.js: ruden, udsnittet af
   tegnebordet, oejebliksbilledet, pilen, etiketten og skemaet. Her staar
   kun, HVILKE ruder sc8.6 har, og ordene staar i js/tekst.js under
   noeglen "serie".

   Ruderne er den gamle sc8.6's (js/tegneserie.js i
   superlab_gamle_frossen/): vejningen, syren, opleesningen, V(start),
   titreringen, V(slut) og beregningen paa en tavle - én roed rude for hver
   fejl og hvert uheld - og til sidst skemaet. Den gamle tegnede kolben af
   farver skrevet i forvejen; her er hver kolbe og hver buret en kopi af
   bordets egen med det indhold, den havde.

   Tre slags kilder:

     * journalen »jern« (js/maaling.js): massen og de to aflaesninger, og
       med hver aflaesning et oejebliksbillede af buretten, kolben og det
       glas, der stod under buretten (opskrifter, Stof.opskrift). Ruderne
       for V(start) og V(slut) er tegnet af dem, og skalaen i luppen er
       zoomboblens egen (T.tegnBuretSkala).
     * oejeblikkene her i filen: kolben, da syren kom i, midt i
       opleesningen, midt i titreringen og - i saltsyre - da den lyserøde
       farve var falmet igen (forloebets udloesere kalder se), og to
       haeldninger, bordet ikke kan huske: KMnO4 direkte i kolben og
       buretten fyldt igen efter startaflaesningen (app.js kalder haeldt).
     * verden: FEJLENE regnes af oejebliksbilledet ved V(slut). Motoren
       spoerger, hvad der ER - mangan i kolben mod forbruget paa skalaen,
       uopleest staaluld, farven, chlorid - og ikke, hvordan man kom
       dertil. Oejeblikkene afgoer kun, hvilke ord fejlen faar.

   Kolben er toemt, laenge foer tegneserien aabnes. Derfor tegnes hver
   rude af en loesreven kopi med det gemte indhold - aldrig af bordet,
   som det ser ud nu.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var TS = NK.Tegneserie;
    var St = NK.Stof, B = NK.Beholder, T = NK.Tegning;

    var TEK = NK.TEKST.serie || {};
    var R = TEK.ruder || {};
    var E = TEK.etiketter || {};
    var FJ = TEK.fejl || {};
    var ALT = TEK.alt || {};
    var K = TEK.skema || {};

    var C = 0.0200;              /* M, flaskens KMnO4 */
    var PR_ML = C * 1000;        /* µmol permanganat pr. mL */
    var M_FE = 55.85;            /* g/mol, som i skemaet */
    var TYPISK = 98.5;           /* % jern i staaluld */

    /* Graenserne. De to foerste er den gamle sc8.6's (model.js GRAENSE),
       lyserødt er forloebets endepunkt, og lilla den gamles TITRER.lilla:
       over 0,6 mL for meget i kolben er kraftigt lilla. De to sidste er
       forskellen mellem det, der er i kolben, og det, skalaen siger - over
       en draabe eller to, som kan vaere paa vej ned, naar hanen lukkes. */
    var LIDT = 0.06, MEGET = 0.16;      /* g staaluld */
    var LYSEROED = 0.008;               /* mM MnO4- i vandfasen */
    var LILLA = 0.6;                    /* mL KMnO4 for meget */
    var UDENOM = 0.5;                   /* mL mere i kolben end forbruget */
    var VAEK = 0.3;                     /* mL mere forbrugt, end der er i kolben */

    var GUL = "#f2c53d", ROED = "#f0918a", GRAA = "#c8ced6";

    /* ----- Tal og ord ------------------------------------------------------ */
    function komma(x, d) { return NK.Journal.komma(x, d); }
    function vid(x, d) { return NK.Journal.videnskabelig(x, d); }
    function afrund(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }
    function saet(t, v) {
        t = t || "";
        Object.keys(v || {}).forEach(function (k) { t = t.split("{" + k + "}").join(String(v[k])); });
        return t;
    }

    /* ----- Oejeblikkene ----------------------------------------------------
       Gemmes én gang hver og ryddes med bordet (js/app.js). De gemmes med
       forloebet (M6), saa tegneserien ikke staar tom efter en
       genindlaesning. */
    var OEJEBLIKKE = {};

    function glasData(gg, bord) {
        if (!gg || !gg.indhold) return null;
        var bu = bord && bord.g.buret;
        return {
            navn: gg.navn, p: { x: gg.p.x, y: gg.p.y, v: gg.p.v || 0 },
            opl: St.opskrift(gg.indhold), lag: gg.lag ? St.opskrift(gg.lag) : null,
            underBuret: !!(bu && gg.underBuret === bu),
            paa: gg.paa ? gg.paa.navn : null
        };
    }

    /* Kolben lige nu (forloebets udloesere »se_…«), og buretten med den.
       Ved opleesningen ogsaa varmepladen, hvis kolben staar paa den. */
    function se(navn, bord) {
        bord = bord || (NK.Side.nu && NK.Side.nu.bord());
        if (!bord || OEJEBLIKKE[navn]) return null;
        var kb = bord.g.kolbe, bu = bord.g.buret, pl = bord.g.plade;
        if (!kb || !kb.indhold) return null;
        var o = {
            kolbe: glasData(kb, bord),
            buret: bu && bu.indhold ? St.opskrift(bu.indhold) : null,
            taendt: !!(bu && bu.taendt),
            T: B.samlet(kb).T
        };
        if (pl && kb.paa === pl) o.plade = { taendt: !!pl.taendt };
        OEJEBLIKKE[navn] = o;
        return o;
    }

    /* To haeldninger fra flasken med KMnO4, bordet ikke husker (haendelsen
       »haeldt«, js/app.js): direkte i kolben, og i buretten, efter at
       V(start) er aflaest. De afgoer kun ordene i den roede rude - selve
       fejlen regnes af kolben ved V(slut). */
    function haeldt(data, bord) {
        if (!data || !data.fra || !data.til || !bord || data.fra !== bord.g.kmno4) return null;
        var J = NK.MAALING.journal;
        if (data.til === bord.g.kolbe && !OEJEBLIKKE.kmno4Kolbe) OEJEBLIKKE.kmno4Kolbe = { mL: data.mL || 0 };
        else if (data.til === bord.g.buret && J.post("vStart") && !J.post("vSlut") && !OEJEBLIKKE.genfyldt) OEJEBLIKKE.genfyldt = { mL: data.mL || 0 };
        return null;
    }

    /* ----- Kopierne -------------------------------------------------------- */

    /* Et glas fra et oejebliksbillede: bordets egen genstand med det gemte
       indhold, dér hvor den stod */
    function glasSom(bord, d, p) {
        var gg = d && bord.g[d.navn];
        if (!gg) return null;
        var k = TS.kopi(gg, p || d.p);
        k.indhold = St.lav(d.opl);
        k.lag = d.lag ? St.lav(d.lag) : null;
        k.fase2 = null;
        return k;
    }

    /* Buretten med et gemt indhold; hanen er lukket, til ruden aabner den */
    function buretSom(bord, opl, taendt) {
        var bu = bord.g.buret;
        if (!bu) return null;
        var k = TS.kopi(bu);
        k.indhold = opl ? St.lav(opl) : St.lav({ V: 0, T: 20 });
        k.lag = null;
        k.taendt = !!taendt;
        k.stroemTil = null;
        return k;
    }

    /* Burettens hjoerne og menisken paa tegnebordet */
    function hjoerne(bu) { return { x: bu.p.x - bu.anker.x, y: bu.p.y - bu.anker.y }; }
    function menisk(bu) {
        var t = bu.type, V = B.volumen(bu);
        var y = Math.max(t.tragt.y1, Math.min(t.nul + t.nominel * t.prMl, T.buretNiveau(t, V)));
        return NK.tilVerden(bu.p, bu.anker, t.ror.x + t.ror.halv, y);
    }
    function spids(bu) { return NK.tilVerden(bu.p, bu.anker, bu.type.spids.x, bu.type.spids.y); }

    /* Hvad der er i en kopi, i den form ruderne spoerger om. Farven er
       vandfasens (indhold uden laget), som forloebets endepunkt: en draabe,
       der ligger i toppen og ikke er rystet ind, er ikke lyserød. */
    function maal(k) {
        if (!k) return null;
        var o = B.samlet(k), vand = k.indhold;
        var mn = 0;
        Object.keys(o.n).forEach(function (x) {
            var s = St.STOFFER[x];
            if (s && s.atomer && s.atomer.Mn) mn += o.n[x] * s.atomer.Mn;
        });
        return {
            mnMl: mn / PR_ML,                                  /* titrant i kolben, mL */
            mno4: St.konc(vand, "MnO4-"),                      /* mM i vandfasen */
            mno4Ml: (o.n["MnO4-"] || 0) / PR_ML,               /* mL i overskud */
            fe2: St.konc(o, "Fe2+"),
            staal: St.gram(o, "staaluld"),
            cl: St.konc(o, "Cl-"),
            so4: St.konc(o, "SO42-")
        };
    }

    /* Syren i en kolbe: »svovlsyre«, »saltsyre«, »begge« eller »ingen« */
    function syreAf(m) {
        if (!m) return "ingen";
        var sv = m.so4 > 1, sa = m.cl > 1;
        return sv && sa ? "begge" : (sv ? "svovlsyre" : (sa ? "saltsyre" : "ingen"));
    }

    /* Bobler af dihydrogen op gennem vaesken: faste, saa ruden ser ens ud,
       og under overfladen, som tegnBeholder har tegnet den */
    function tegnBoblerI(ctx, k, n) {
        if (!k || !k.type.indre || k.niveau === null || k.niveau === undefined) return;
        var v = T.indreVerden(k), x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        v.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
        var top = k.niveau, ud = [];
        for (var i = 0; i < n; i++) {
            var f = (i * 0.618) % 1, g = (i * 0.382 + 0.17) % 1;
            ud.push({ x: NK.lerp(x0 + 8, x1 - 8, 0.2 + 0.6 * f), y: NK.lerp(top + 4, y1 - 4, g), r: 1.2 + (i % 3) * 0.6 });
        }
        T.tegnBobler(ctx, k, ud);
    }

    /* Draaber fra spidsen ned mod vaesken i kolben (spidsen sidder nede i
       halsen), i titrantens farve - og en lilla sky, hvor den sidste er
       landet, som endnu ikke er omsat */
    function tegnDraaberFra(ctx, bu, k, farve) {
        var sp = spids(bu), top = k.niveau !== null && k.niveau !== undefined ? k.niveau : B.aabning(k).y + 40;
        var liste = [0.3, 0.7].map(function (f) { return { x: sp.x, y: NK.lerp(sp.y + 5, top - 3, f), rad: 2.2, liv: 1, farve: farve }; });
        T.tegnDraaber(ctx, liste);
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = NK.css(farve, 1);
        ctx.beginPath();
        ctx.ellipse(sp.x, top + 3, 9, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    /* Et udsnit om en flaske, der haelder: de fire hjoerner, som de staar
       efter drejningen (som sc6.8's affaldsrude) */
    function kasse(k) {
        var hj = [];
        [[0, 0], [k.type.b, 0], [0, k.type.h], [k.type.b, k.type.h]].forEach(function (c) { hj.push(NK.tilVerden(k.p, k.anker, c[0], c[1])); });
        var xs = hj.map(function (q) { return q.x; }), ys = hj.map(function (q) { return q.y; });
        var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys);
        return { p: { x: x0, y: y0 }, anker: { x: 0, y: 0 }, type: { b: Math.max.apply(null, xs) - x0, h: Math.max.apply(null, ys) - y0 } };
    }

    /* Luppen med burettens skala ved menisken, i rudens pixels - den
       samme, zoomboblen viser, og med den stiplede streg til menisken */
    function lup(ctx, pt, bu, cx, cy, r, tekst) {
        var mp = menisk(bu), q = pt(mp.x, mp.y);
        T.tegnBuretSkala(ctx, bu, cx, cy, r, 1, q);
        if (tekst) TS.etiket(ctx, tekst, cx, cy + r + 12, { farve: GUL });
    }

    /* ----- Ruderne --------------------------------------------------------- */
    function ruder(bord) {
        var J = NK.MAALING.journal;
        var ud = [];
        ud.push(rudeVejning(bord, J));
        ud.push(rudeSyre(bord));
        ud.push(rudeOploes(bord));
        ud.push(rudeStart(bord, J));
        ud.push(rudeTitrer(bord));
        ud.push(rudeSlut(bord, J));
        fejlruder(bord, J).forEach(function (r) { ud.push(r); });
        uheldsruder(bord).forEach(function (r) { ud.push(r); });
        ud.push(rudeBeregning(J));
        ud.push(rudeSkema(J));
        return ud;
    }

    /* 1. Vejningen: vaegten med vejebaaden og stalulden. Vejebaaden er tom,
       naar massen noteres, saa staalulden i ruden er massen i skemaet.
       For lidt eller for meget er ruden roed. */
    function rudeVejning(bord, J) {
        var m = J.svar("mStaal");
        if (!(m > 0) || !bord.g.vaegt || !bord.g.baad) return null;
        var vg = TS.kopi(bord.g.vaegt), bd = TS.kopi(bord.g.baad, bord.g.baad.hjem);
        vg.vaegtTekst = komma(m, 3) + " g";
        bd.indhold = St.lav({ V: 0, T: 20, umol: { staaluld: m * 1e6 } });
        var lidt = m < LIDT, meget = m > MEGET;
        var ting = [vg, bd];
        return {
            tekst: saet(R.vejning, { m: komma(m, 3) }) + (lidt ? " " + saet(FJ.lidt, { m: komma(m, 3) }) : (meget ? " " + saet(FJ.meget, { m: komma(m, 3) }) : "")),
            fejl: lidt || meget,
            froe: 1,
            udsnit: TS.omkring(ting, 36),
            ting: ting,
            alt: ALT.vejning
        };
    }

    /* 2. Syren: flasken haelder over stalulden i kolben i stinkskabet */
    function rudeSyre(bord) {
        var o = OEJEBLIKKE.syre;
        if (!o) return null;
        var k = glasSom(bord, o.kolbe);
        if (!k) return null;
        var syre = syreAf(maal(k));
        var fl = TS.kopi(bord.g[syre === "saltsyre" ? "saltsyre" : "svovlsyre"]);
        if (!fl) return null;
        fl.p = B.haeldPositur(fl, k, 16);
        var farve = B.farve(fl) || St.VAND;
        var ting = [k, fl];
        return {
            tekst: saet(R.syre, { syre: (TEK.syrer || {})[syre] || "" }),
            froe: 2,
            udsnit: TS.omkring([k, kasse(fl)], 30),
            ting: ting,
            tegn: function (ctx) {
                var a = B.aabning(k), top = k.niveau !== null && k.niveau !== undefined ? k.niveau : a.y + 60;
                T.tegnStraale(ctx, B.tudVerden(fl), { x: a.x + 2, y: top }, farve, 3, 0);
            },
            alt: ALT.syre
        };
    }

    /* 3. Opleesningen: kolben paa varmepladen (eller dér, hvor den stod),
       stalulden halvt opleest og bobler af dihydrogen */
    function rudeOploes(bord) {
        var o = OEJEBLIKKE.oploes || OEJEBLIKKE.oploesKold;
        if (!o) return null;
        var k = glasSom(bord, o.kolbe);
        if (!k) return null;
        var ting = [], varm = o.T > 45;
        if (o.plade && bord.g.plade) {
            var pl = TS.kopi(bord.g.plade);
            pl.taendt = o.plade.taendt;
            ting.push(pl);
        }
        ting.push(k);
        return {
            tekst: varm ? R.oploes : R.oploesKold,
            froe: 3,
            udsnit: TS.omkring(ting, 40),
            ting: ting,
            tegn: function (ctx) {
                tegnBoblerI(ctx, k, 14);
                if (varm) {
                    var a = B.aabning(k);
                    T.tegnDampe(ctx, [{ x: a.x - 4, y: a.y - 12, rad: 6, liv: 1 }, { x: a.x + 5, y: a.y - 30, rad: 9, liv: 0.8 }]);
                }
            },
            /* H2 ved siden af kolben, i hoejde med boblerne */
            oven: function (ctx, pt) {
                var a = B.aabning(k), y = k.niveau !== null && k.niveau !== undefined ? k.niveau + 14 : a.y + 60;
                var q = pt(a.x + k.type.b / 2 + 4, y);
                TS.etiket(ctx, E.h2, q.x, q.y, { justering: "left", farve: GRAA });
            },
            alt: ALT.oploes
        };
    }

    /* 4. V(start): buretten tappet af til nulstregen, og luppen med skalaen.
       Skrev Kemichael den op, er ruden roed. */
    function rudeStart(bord, J) {
        var p = J.post("vStart"), b = p && p.billede;
        if (!p || !b || !b.buret) return null;
        var bu = buretSom(bord, b.buret, false);
        var ting = [bu];
        if (b.under) { var u = glasSom(bord, b.under); if (u) ting.push(u); }
        if (b.kolbe && b.kolbe.underBuret) { var kk = glasSom(bord, b.kolbe); if (kk) ting.push(kk); }
        var h = hjoerne(bu);
        var v = komma(p.svar, 2);
        var tekst = b.overNul ? FJ.overNul : (b.laerer ? saet(FJ.glemtStart, { v: v }) : saet(R.start, { v: v }));
        return {
            tekst: tekst,
            fejl: !!b.laerer,
            froe: 4,
            udsnit: { x: h.x - 60, y: h.y - 12, b: 330 },
            ting: ting,
            oven: function (ctx, pt) { lup(ctx, pt, bu, 222, 98, 74, E.vStart); },
            alt: ALT.start
        };
    }

    /* 5. Titreringen: hanen er aaben, og hver draabe mister sin farve i
       kolben, saa laenge der er jern(II) */
    function rudeTitrer(bord) {
        var o = OEJEBLIKKE.titrer;
        if (!o || !o.buret) return null;
        var bu = buretSom(bord, o.buret, true);
        var k = glasSom(bord, o.kolbe);
        if (!bu || !k) return null;
        var h = hjoerne(bu);
        /* En draabe er tynd: farven gennem 4 mm og ikke gennem roeret */
        var fb = St.farve(B.samlet(bu), 0.4) || St.VAND;
        return {
            tekst: R.titrer,
            froe: 5,
            udsnit: { x: h.x - 40, y: h.y + 170, b: 300 },
            ting: [bu, k],
            tegn: function (ctx) { tegnDraaberFra(ctx, bu, k, { r: fb.r, g: fb.g, b: fb.b, a: 1 }); },
            alt: ALT.titrer
        };
    }

    /* 6. V(slut): kolben under buretten ved aflaesningen, og luppen */
    function rudeSlut(bord, J) {
        var p = J.post("vSlut"), b = p && p.billede;
        if (!p || !b || !b.buret) return null;
        var bu = buretSom(bord, b.buret, false);
        var ting = [bu];
        var k = b.kolbe ? glasSom(bord, b.kolbe) : null;
        if (k && b.kolbe.underBuret) ting.push(k);
        var m = maal(k);
        var h = hjoerne(bu);
        var lyserod = !!(m && m.mno4 > LYSEROED);
        return {
            tekst: saet(lyserod ? R.slutLyserod : R.slut, { v: komma(p.svar, 2) }),
            froe: 6,
            udsnit: { x: h.x - 70, y: h.y + 76, b: 440 },
            ting: ting,
            oven: function (ctx, pt) { lup(ctx, pt, bu, 228, 84, 66, E.vSlut); },
            alt: ALT.slut
        };
    }

    /* 7. Fejlene: regnet af oejebliksbilledet ved V(slut) - hvad der ER i
       kolben, mod det, skalaen siger - og tegnet af det. Hver faar sin
       roede rude. */
    function fejlruder(bord, J) {
        var p = J.post("vSlut"), b = p && p.billede;
        var ps = J.post("vStart");
        if (!p || !b || !b.buret || !b.kolbe || !ps) return [];
        var ud = [];
        var k = glasSom(bord, b.kolbe), m = maal(k);
        if (!k || !m) return [];
        var bu = buretSom(bord, b.buret, false);
        var h = hjoerne(bu);
        var udsnit = { x: h.x - 40, y: h.y + 170, b: 300 };
        var ting = b.kolbe.underBuret ? [bu, k] : [k];
        var ud0 = b.kolbe.underBuret ? udsnit : TS.omkring([k], 60);
        function rude(tekst, froe, tegn, oven) {
            ud.push({ tekst: tekst, fejl: true, froe: froe, udsnit: ud0, ting: ting, tegn: tegn, oven: oven, alt: ALT.fejl });
        }
        function over(tekst, farve) {
            return function (ctx, pt) {
                var a = B.aabning(k), q = pt(a.x, a.y);
                TS.etiket(ctx, tekst, q.x, Math.max(14, q.y - 26), { farve: farve || ROED });
            };
        }
        var syre = syreAf(m);
        if (syre === "begge") rude(FJ.toSyrer, 30, null, over(E.toSyrer));
        else if (syre === "saltsyre") {
            rude(FJ.saltsyre, 31, function (ctx) {
                var a = B.aabning(k), d = [];
                for (var i = 0; i < 4; i++) d.push({ x: a.x - 6 + i * 5, y: a.y - 10 - i * 14, rad: 6 + i * 2.5, liv: 1 });
                T.tegnDampe(ctx, d);
            }, over(E.cl2, GRAA));
            /* Farven, der falmede igen (oejeblikket »falmer«) */
            var of = OEJEBLIKKE.falmer, kf = of ? glasSom(bord, of.kolbe) : null;
            if (kf) {
                var tf = of.kolbe.underBuret ? [buretSom(bord, of.buret, false), kf] : [kf];
                ud.push({ tekst: FJ.falmer, fejl: true, froe: 32, udsnit: of.kolbe.underBuret ? udsnit : TS.omkring([kf], 60), ting: tf, alt: ALT.fejl });
            }
        }
        if (m.staal > 0.0005) rude(FJ.uoploest, 33);
        if (m.mno4 < LYSEROED && m.fe2 > 0.05) rude(FJ.ikkeLyserod, 34);
        if (m.mno4Ml > LILLA) rude(FJ.lilla, 35);
        /* Mangan i kolben mod forbruget paa skalaen. Et skvulp har taget
           noget af kolben med sig, og saa passer regnskabet ikke - det
           er uheldets egen rude. */
        var forbrug = p.svar - ps.svar, forskel = m.mnMl - forbrug;
        var bs = ps.billede || {};
        if (!(bord.haendt && bord.haendt.rystet_kolbe) && !bs.overNul) {
            if (forskel > UDENOM) {
                var t = OEJEBLIKKE.kmno4Kolbe ? FJ.kmno4Kolbe : (OEJEBLIKKE.genfyldt ? FJ.genfyldt : saet(FJ.foerStart, { x: komma(forskel, 2) }));
                rude(t, 36);
            } else if (-forskel > VAEK) {
                rude(saet(FJ.vaek, { x: komma(-forskel, 2) }), 37);
            }
        }
        return ud;
    }

    /* 8. Uheldene: én roed rude for hvert. Rammen tegner dem
       (TS.uheldsruder i ../../laboratoriet/js/tegneserie.js, M37) og
       kender buretten: den staar i sit stativ med pytten paa flisen, med
       det, der var i den, og pytten i sin farve - bordet husker
       oejeblikket selv (bord.oejeblik, M40). Her staar kun, at Kemichael
       staar i 0,8, at pytten er 40 bred og daekket 0,85, og at ruderne
       har froe fra 40. */
    function uheldsruder(bord) {
        return TS.uheldsruder(bord, {
            tekster: TEK,
            froe: 40,
            figur: 0.8,
            pyt: { rx: 40, alfa: 0.85 }
        });
    }

    /* 9. Beregningen paa en tavle: mellemregningerne af elevens egne tal,
       og resultatet mod det, staluld typisk indeholder */
    function rudeBeregning(J) {
        var m = J.svar("mStaal"), v0 = J.svar("vStart"), v1 = J.svar("vSlut"), pr = J.svar("procent");
        if (!(m > 0) || v0 === null || v0 === undefined || v1 === null || v1 === undefined || !(pr > 0)) return null;
        var V = afrund(v1 - v0, 2), nMn = C * V / 1000, nFe = 5 * nMn, mFe = nFe * M_FE;
        var vurdering = pr > 101 ? R.over : (pr < 95 ? R.under : R.passer);
        return {
            tekst: vurdering,
            ren: true,
            froe: 9,
            oven: function (ctx) {
                var L = { justering: "left", font: "600 13px 'Segoe UI', sans-serif" };
                TS.etiket(ctx, saet(E.V, { v: komma(V, 2) }), 14, 24, L);
                TS.etiket(ctx, saet(E.nMn, { n: vid(nMn, 2) }), 14, 50, L);
                TS.etiket(ctx, saet(E.nFe, { n: vid(nFe, 2) }), 14, 76, L);
                TS.etiket(ctx, saet(E.mFe, { m: komma(mFe, 4) }), 14, 102, L);
                TS.soejle(ctx, 150, E.dit, pr / 120, saet(E.procent, { v: komma(pr, 1) }), pr > 101 || pr < 95 ? ROED : GUL);
                TS.soejle(ctx, 180, E.typisk, TYPISK / 120, saet(E.procent, { v: komma(TYPISK, 1) }), "#8a95a3");
            },
            alt: ALT.beregning
        };
    }

    /* 10. Skemaet: dette forsoegs tal. Syren er den, kolben havde ved
       V(slut). Den gamle viste de sidste fire forsoeg ved siden af
       hinanden; paa motoren sletter Start forfra alt (M6). */
    function rudeSkema(J) {
        var m = J.svar("mStaal"), v0 = J.svar("vStart"), v1 = J.svar("vSlut"), pr = J.svar("procent");
        var b = J.post("vSlut") && J.post("vSlut").billede;
        var syre = b && b.kolbe ? syreAf(maal({ indhold: St.lav(b.kolbe.opl), lag: b.kolbe.lag ? St.lav(b.kolbe.lag) : null, fase2: null })) : "ingen";
        function tal(x, d, enhed) { return x === null || x === undefined ? "" : komma(x, d) + " " + enhed; }
        var raekker = [
            K.hoved || ["", ""],
            [K.syre, (TEK.syrer || {})[syre] || ""],
            [K.m, tal(m, 3, "g")],
            [K.c, K.cVaerdi],
            [K.v0, tal(v0, 2, "mL")],
            [K.v1, tal(v1, 2, "mL")],
            [K.V, v0 !== null && v0 !== undefined && v1 !== null && v1 !== undefined ? tal(afrund(v1 - v0, 2), 2, "mL") : ""],
            [K.procent, tal(pr, 1, "%")]
        ];
        return {
            tekst: K.titel || "",
            uden: true,
            bred: true,
            dom: function (div) {
                div.appendChild(TS.tabel(raekker));
                var p = document.createElement("p");
                p.className = "skema-note";
                p.textContent = K.note || "";
                div.appendChild(p);
            }
        };
    }

    NK.SERIE = {
        OEJEBLIKKE: OEJEBLIKKE,
        se: se,
        haeldt: haeldt,
        maal: maal,
        syreAf: syreAf,
        nulstil: function () { Object.keys(OEJEBLIKKE).forEach(function (n) { delete OEJEBLIKKE[n]; }); },
        ruder: ruder
    };
}());
