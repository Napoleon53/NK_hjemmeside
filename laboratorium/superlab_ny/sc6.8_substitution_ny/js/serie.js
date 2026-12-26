/* =====================================================================
   serie.js - sc6.8 som tegneserie

   Rammen staar i ../../laboratoriet/js/tegneserie.js: ruden, udsnittet af
   tegnebordet, oejebliksbilledet, pilen, etiketten og skemaet. Her staar
   kun, HVILKE ruder sc6.8 har, og ordene staar i js/tekst.js under
   noeglen "serie". Ruderne er den gamle sc6.8's: de to lag, rystningen,
   lys og moerke, farven, der forsvinder, pH, AgNO3, konklusionen og
   resultatskemaet for de to glas - plus en roed rude for hvert uheld og
   en for resterne i dunken.

   sc6.8 har ingen journal. Alt, hvad ruderne viser, er derfor
   OEJEBLIKKE: hvad der stod i hvert glas, da noget skete. Forloebets
   udloesere (js/forloeb.js) kalder SE i det sekund, det sker, saa det er
   verden i det oejeblik, der gemmes - ikke en historie skrevet i
   forvejen. Det er den samme regel som journalens og sc2.7's.

   Et oejeblik gemmes PR. GLAS. Eleven kan ryste det ene glas, stille
   det i lampen og foerst bagefter ryste det andet, og saa er der aldrig
   et oejeblik, hvor begge glas er rystede og ingen af dem har reageret.
   Hvert glas faar sit billede, naar DET er dér.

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

    /* Farverne paa etiketterne: brommets orange, det graa og lampens gule */
    var ORANGE = "#f0a060", GRAA = "#c8ced6", GUL = "#f2c53d", SUR = "#f0918a", LYSEGUL = "#fff0b0";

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

    /* Koncentrationen i en gemt fase (mM), og hvor meget der er i alt (µmol) */
    function konc(opl, navn) {
        if (!opl || !(opl.V > 1e-9)) return 0;
        return ((opl.umol && opl.umol[navn]) || 0) / opl.V;
    }
    function umol(opl, navn) { return (opl && opl.umol && opl.umol[navn]) || 0; }

    /* Hexanlagets farve i ord: over 2 mM er det tydeligt orange (A = 0,3
       gennem glasset), under 0,3 mM kan det ikke ses */
    function farveOrd(s) {
        var c = konc(s && s.org, "Br2");
        return c > 2 ? "orange" : (c > 0.3 ? "svag" : "farveloes");
    }
    /* Et bundfald, der kan ses: 4 µmol, samme graense som udloeseren
       »bundfald« i js/forloeb.js (0,004 mmol) */
    var BUNDFALD = 4;

    /* ----- Oejeblikkene ----------------------------------------------------
       OEJEBLIKKE[navn][glas] er det, der stod i glasset. Et oejeblik, der
       allerede er gemt, bliver staaende, medmindre erstat er sat: saa er
       det det seneste, der taeller (pH-maalingen, de sidste draaber). */
    var OEJEBLIKKE = {};

    function billede(bord, gg) {
        var L = bord.g.lampe;
        var holder = gg.sted && gg.sted.stativ;
        var iLampe = !!(L && holder === L);
        var prop = null;
        bord.liste.forEach(function (x) { if (x.kan && x.kan.prop && x.i === gg) prop = x; });
        /* Draaberne fra dråbeflasken lander i et lag i toppen af vandet;
           det hoerer til vandfasen */
        var vand = St.kopi(gg.indhold);
        if (gg.lag) St.bland(vand, St.kopi(gg.lag));
        var ph = bord.g.phmeter;
        return {
            vand: St.opskrift(vand),
            org: gg.fase2 && gg.fase2.V > 1e-9 ? St.opskrift(gg.fase2) : null,
            /* Pladsen gemmes kun, naar glasset STAAR et sted: et glas, der
               baeres, tegnes hjemme i stativet */
            p: holder ? { x: gg.p.x, y: gg.p.y, v: 0 } : null,
            iLampe: iLampe,
            taendt: iLampe && !!L.taendt,
            lys: bord.lysPaa ? bord.lysPaa(gg) : 0,
            folie: !!gg.folie,
            prop: prop ? { navn: prop.navn, dx: prop.rel ? prop.rel.dx : 0, dy: prop.rel ? prop.rel.dy : 3 } : null,
            pH: ph && ph.i === gg && ph.pH !== null && ph.pH !== undefined ? ph.pH : null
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

    /* Det seneste, der vides om et glas: efter AgNO3, efter pH, i lyset ... */
    function sidst(n) {
        var r = ["ag", "ph", "lyset", "opstillet", "fordelt", "lag"];
        for (var i = 0; i < r.length; i++) if (OEJEBLIKKE[r[i]] && OEJEBLIKKE[r[i]][n]) return OEJEBLIKKE[r[i]][n];
        return null;
    }

    /* Hvilket glas stod i lyset, og hvilket i moerke? Laeses af opstillingen
       og ellers af oejeblikket i lyset. */
    function roller() {
        var o = OEJEBLIKKE.opstillet || OEJEBLIKKE.lyset;
        if (!o) return null;
        var lys = null;
        GLAS.forEach(function (n) { if (!lys && o[n] && o[n].lys > 0.5) lys = n; });
        if (!lys) return null;
        return { lys: lys, moerk: lys === "glas1" ? "glas2" : "glas1" };
    }

    /* ----- Kopier af glassene ----------------------------------------------- */
    function hjemme(gg) {
        var p = (gg.hjemPaa && gg.hjemPaa.p) || gg.hjem || gg.p;
        return { x: p.x, y: p.y, v: 0 };
    }

    /* valg.hjemme: tegn det i stativet, uanset hvor det stod.
       valg.folie: folien, som tegnes af rammen (1), eller ikke (0) */
    function glasSom(bord, n, s, valg) {
        valg = valg || {};
        var gg = bord.g[n];
        if (!gg || !s) return null;
        var k = TS.kopi(gg, valg.hjemme || !s.p ? hjemme(gg) : s.p);
        if (!k) return null;
        k.indhold = St.lav(s.vand);
        k.lag = null;
        k.fase2 = s.org ? St.lav(s.org) : null;
        k.folieVis = valg.folie === undefined ? (s.folie ? 1 : 0) : valg.folie;
        k.prop = valg.udenProp ? null : s.prop;
        return k;
    }

    function stativ(bord) { return TS.kopi(bord.g.stativ); }

    function lampe(bord, taendt) {
        var k = TS.kopi(bord.g.lampe);
        if (k) k.taendt = !!taendt;
        return k;
    }

    /* Propperne tegnes oven paa glassene, som i scenen, og uden den skygge,
       en ting paa bordet faar */
    function tegnPropper(ctx, bord, kopier) {
        kopier.forEach(function (k) {
            if (!k || !k.prop) return;
            var pr = bord.g[k.prop.navn];
            if (!pr || !pr.type.sprite) return;
            NK.Sprites.tegnPositur(ctx, pr.type.sprite, { x: k.p.x + k.prop.dx, y: k.p.y + k.prop.dy, v: 0 }, pr.anker, undefined, pr.skala);
        });
    }

    /* Hoejderne i et glas med to lag: overfladen, graensefladen og bunden */
    function niveauer(k) {
        var verden = T.indreVerden(k), t = k.type;
        var fs = B.faser(k), Vtot = 0, bund = -Infinity;
        fs.forEach(function (f) { Vtot += f.V; });
        verden.forEach(function (q) { bund = Math.max(bund, q.y); });
        var ned = fs[fs.length - 1];
        return {
            top: NK.vaeskeNiveau(verden, Vtot * t.mlPrAreal),
            graense: fs.length > 1 ? NK.vaeskeNiveau(verden, ned.V * t.mlPrAreal) : null,
            bund: bund
        };
    }

    /* En etiket lige under glasset */
    function under(ctx, pt, k, tekst, farve) {
        if (!k) return;
        var q = pt(k.p.x, k.p.y - k.anker.y + k.type.h + 16);
        TS.etiket(ctx, tekst, q.x, q.y, { farve: farve || GRAA });
    }

    /* En etiket ud for hvert lag: side -1 er til venstre for glasset, 1
       til hoejre - og uden for stativet, saa den ikke staar oven i det.
       Returnerer, hvor den oeverste stod, saa en overskrift kan staa over. */
    function vedLag(ctx, pt, k, side, oeverst, nederst, st) {
        if (!k) return null;
        var h = niveauer(k);
        if (h.graense === null) return null;
        var x = k.p.x + side * (k.type.b / 2 + 8);
        if (st) {
            var sx0 = st.p.x - st.anker.x, sx1 = sx0 + st.type.b;
            x = side < 0 ? Math.min(x, sx0 - 6) : Math.max(x, sx1 + 6);
        }
        var just = side < 0 ? "right" : "left";
        var q1 = pt(x, (h.top + h.graense) / 2), q2 = pt(x, (h.graense + h.bund) / 2);
        var f = "700 12px 'Segoe UI', sans-serif";
        if (oeverst) TS.etiket(ctx, oeverst.t, q1.x, q1.y, { farve: oeverst.farve, justering: just, font: f });
        if (nederst) TS.etiket(ctx, nederst.t, q2.x, q2.y, { farve: nederst.farve, justering: just, font: f });
        return { x: q1.x, y: q1.y, justering: just };
    }

    /* To glas i stativet, hver med sit eget oejeblik */
    function par(bord, navn, valg) {
        var o = OEJEBLIKKE[navn];
        if (!o) return null;
        var kopier = GLAS.map(function (n) { return o[n] ? glasSom(bord, n, o[n], valg) : null; });
        if (!kopier[0] && !kopier[1]) return null;
        var st = stativ(bord);
        var ting = [st].concat(kopier.filter(function (k) { return !!k; }));
        return { o: o, kopier: kopier, st: st, ting: ting, udsnit: TS.omkring(ting, 40) };
    }

    /* ----- Ruderne -------------------------------------------------------- */
    function ruder(bord) {
        var ud = [];
        ud.push(rudeLag(bord));
        ud.push(rudeFordelt(bord));
        ud.push(rudeOpstillet(bord));
        ud.push(rudeLyset(bord));
        ud.push(rudePH(bord));
        ud.push(rudeAg(bord));
        ud.push(rudeHexen(bord));
        uheldsruder(bord).forEach(function (r) { ud.push(r); });
        ud.push(rudeAffald(bord));
        ud.push(rudeKonklusion());
        ud.push(rudeSkema(bord));
        return ud;
    }

    /* 1. Bromvandet og hexanen i to lag, foer rystningen */
    function rudeLag(bord) {
        var P = par(bord, "lag", { hjemme: true, udenProp: true, folie: 0 });
        if (!P) return null;
        /* Et glas, der fik hex-1-en i stedet for hexan (paaskeaegget), siger
           det - det er ikke hexan, der ligger oeverst */
        function erHexen(s) { return !!(s && s.org && s.org.sol === "hexen"); }
        var stk = GLAS.filter(function (n) { return !!P.o[n]; }).map(function (n) {
            var s = P.o[n];
            return { n: n, m: saet(erHexen(s) ? (TEK.maengdeHexen || TEK.maengde) : TEK.maengde, { vand: ml(s.vand.V), hex: ml(s.org ? s.org.V : 0) }) };
        });
        var maengder = stk.length === 2 && stk[0].m === stk[1].m
            ? saet(TEK.iHvert, { m: stk[0].m })
            : stk.map(function (x) { return saet(TEK.iGlas, { m: x.m, nr: nr(x.n) }); }).join(TEK.og || ", ");
        var foerste = P.kopier[0] || P.kopier[1];
        var foersteHexen = erHexen(P.o[P.kopier[0] ? "glas1" : "glas2"]);
        return {
            tekst: saet(R.lag, { maengder: maengder.charAt(0).toUpperCase() + maengder.slice(1) }),
            froe: 1,
            udsnit: P.udsnit,
            ting: P.ting,
            oven: function (ctx, pt) {
                vedLag(ctx, pt, foerste, -1, { t: foersteHexen ? E.hexen : E.hexan, farve: GRAA }, { t: E.bromvand, farve: ORANGE }, P.st);
            },
            alt: ALT.lag
        };
    }

    /* 2. Efter rystningen: brommet er gaaet op i hexanen. Tallene er
       elevens egne, ud for hvert lag. */
    function rudeFordelt(bord) {
        var P = par(bord, "fordelt", { hjemme: true, folie: 0 });
        if (!P) return null;
        var n = P.o.glas1 ? "glas1" : "glas2", s = P.o[n];
        var nHex = umol(s.org, "Br2"), nVand = umol(s.vand, "Br2");
        var pct = nHex + nVand > 0 ? 100 * nHex / (nHex + nVand) : 0;
        /* [Br2] ud for hvert lag: glas 1 til venstre, glas 2 til hoejre */
        function tal(ctx, pt, k, glas, side) {
            var o = P.o[glas];
            if (!k || !o) return null;
            return vedLag(ctx, pt, k, side,
                { t: saet(E.mM, { x: komma(konc(o.org, "Br2"), 1) }), farve: ORANGE },
                { t: saet(E.mM, { x: komma(konc(o.vand, "Br2"), 1) }), farve: GRAA }, P.st);
        }
        return {
            tekst: saet(R.fordelt, {
                nr: nr(n), hex: komma(konc(s.org, "Br2"), 1), vand: komma(konc(s.vand, "Br2"), 1), pct: Math.round(pct)
            }),
            froe: 2,
            udsnit: P.udsnit,
            ting: P.ting,
            tegn: function (ctx) { tegnPropper(ctx, bord, P.kopier); },
            oven: function (ctx, pt) {
                var v = tal(ctx, pt, P.kopier[0], "glas1", -1);
                var h = tal(ctx, pt, P.kopier[1], "glas2", 1);
                /* Overskriften over tallene: det er [Br2], der staar der */
                [v, h].forEach(function (q) {
                    if (q) TS.etiket(ctx, E.br2, q.x, q.y - 17, { farve: GRAA, justering: q.justering, font: "600 11px 'Segoe UI', sans-serif" });
                });
            },
            alt: ALT.fordelt
        };
    }

    /* Glassene, som de stod: det ene i lampen, det andet i stativet.
       Lampen tegnes EFTER glasset i dens holder, som i scenen. */
    function iLampen(bord, navn, valg) {
        var o = OEJEBLIKKE[navn], r = roller();
        if (!o || !r || !o[r.lys] || !o[r.moerk]) return null;
        var kL = glasSom(bord, r.lys, o[r.lys], {});
        var kM = glasSom(bord, r.moerk, o[r.moerk], valg);
        var L = lampe(bord, o[r.lys].taendt);
        if (!kL || !kM || !L) return null;
        var ting = [stativ(bord), kM, kL, L];
        return { o: o, r: r, kL: kL, kM: kM, ting: ting, udsnit: TS.omkring(ting, 40) };
    }

    /* 3. Det ene glas under lampen, det andet i folie */
    function rudeOpstillet(bord) {
        var P = iLampen(bord, "opstillet", {});
        if (!P) return null;
        return {
            tekst: saet(R.opstillet, { lys: nr(P.r.lys), moerk: nr(P.r.moerk) }),
            froe: 3,
            udsnit: P.udsnit,
            ting: P.ting,
            tegn: function (ctx) { tegnPropper(ctx, bord, [P.kL, P.kM]); },
            oven: function (ctx, pt) {
                under(ctx, pt, P.kL, E.lys, GUL);
                under(ctx, pt, P.kM, E.moerke, GRAA);
            },
            alt: ALT.opstillet
        };
    }

    /* 4. Farven er vaek i lyset og ikke i moerke. Folien tegnes halvt
       gennemsigtig, saa man kan se, at glasset derinde stadig er orange -
       en tegneserie maa gerne kigge igennem. */
    function rudeLyset(bord) {
        var P = iLampen(bord, "lyset", { folie: 0 });
        if (!P) return null;
        var sL = P.o[P.r.lys], sM = P.o[P.r.moerk];
        var tekst = saet(R.lyset, { nr: nr(P.r.lys), hex: komma(konc(sL.org, "Br2"), 1) }) + " " +
            saet(sM.folie ? R.lysetFolie : R.lysetUden, { nr: nr(P.r.moerk), hex: komma(konc(sM.org, "Br2"), 1) });
        function ord(s) { var o = farveOrd(s); return o === "farveloes" ? E.farveloes : (o === "svag" ? E.svag : E.orange); }
        return {
            tekst: tekst,
            froe: 4,
            udsnit: P.udsnit,
            ting: P.ting,
            tegn: function (ctx) {
                if (sM.folie) {
                    ctx.save();
                    ctx.globalAlpha *= 0.42;
                    P.kM.folieVis = 1;
                    T.tegnFolie(ctx, P.kM);
                    P.kM.folieVis = 0;
                    ctx.restore();
                }
                tegnPropper(ctx, bord, [P.kL, P.kM]);
            },
            oven: function (ctx, pt) {
                under(ctx, pt, P.kL, ord(sL), farveOrd(sL) === "farveloes" ? GRAA : ORANGE);
                under(ctx, pt, P.kM, ord(sM), farveOrd(sM) === "farveloes" ? GRAA : ORANGE);
            },
            alt: ALT.lyset
        };
    }

    /* pH-meterets tal, som eleven saa det: én decimal */
    function phTekst(s) {
        return s && s.pH !== null && s.pH !== undefined ? saet(E.ph, { ph: komma(s.pH, 1) }) : null;
    }

    /* 5. pH i vandfasen */
    function rudePH(bord) {
        var P = par(bord, "ph", { hjemme: true, udenProp: true, folie: 0 });
        if (!P) return null;
        var ikke = (TEK.skema && TEK.skema.ph && TEK.skema.ph.ikke) || "";
        return {
            tekst: saet(R.ph, { ph1: phTekst(P.o.glas1) || ikke, ph2: phTekst(P.o.glas2) || ikke }),
            froe: 5,
            udsnit: P.udsnit,
            ting: P.ting,
            oven: function (ctx, pt) {
                GLAS.forEach(function (n, i) {
                    var s = P.o[n];
                    if (!s || !phTekst(s)) return;
                    under(ctx, pt, P.kopier[i], phTekst(s), s.pH < 4.5 ? SUR : GRAA);
                });
            },
            alt: ALT.ph
        };
    }

    function agOrd(s) {
        if (!s) return null;
        return umol(s.vand, "AgBr(s)") > BUNDFALD ? "bundfald" : "intet";
    }

    /* 6. AgNO3 i vandfasen */
    function rudeAg(bord) {
        var P = par(bord, "ag", { hjemme: true, udenProp: true, folie: 0 });
        if (!P) return null;
        var K = (TEK.skema && TEK.skema.ag) || {};
        /* Gav ingen af glassene bundfald (ingen stod i lyset, eller kun
           hex-1-en), passer ligningen for faeldningen ikke til ruden */
        var intet = agOrd(P.o.glas1) !== "bundfald" && agOrd(P.o.glas2) !== "bundfald";
        return {
            tekst: saet(intet && R.agIntet ? R.agIntet : R.ag, {
                ag1: K[agOrd(P.o.glas1) || "ikke"] || "",
                ag2: K[agOrd(P.o.glas2) || "ikke"] || ""
            }),
            froe: 6,
            udsnit: P.udsnit,
            ting: P.ting,
            oven: function (ctx, pt) {
                GLAS.forEach(function (n, i) {
                    var a = agOrd(P.o[n]), k = P.kopier[i];
                    if (!a || !k) return;
                    under(ctx, pt, k, a === "bundfald" ? E.bundfald : E.intet, a === "bundfald" ? LYSEGUL : GRAA);
                    /* Bundfaldet er lille i et reagensglas - lupen viser,
                       hvor det ligger */
                    if (a === "bundfald") {
                        var q = pt(k.p.x, niveauer(k).bund - 4);
                        TS.lup(ctx, q.x, q.y, 13, LYSEGUL);
                    }
                });
            },
            alt: ALT.ag
        };
    }

    /* Uden for forsoeget: glasset med hex-1-en, da additionen var sket
       (K5, tredje session). Farven er vaek uden lys, og vandfasen er ikke
       blevet sur - det er det, der skiller en addition fra en
       substitution. Kun med, hvis eleven fandt paaskeaegget. */
    function rudeHexen(bord) {
        var o = OEJEBLIKKE.hexen;
        if (!o) return null;
        var n = o.glas1 ? "glas1" : (o.glas2 ? "glas2" : null);
        if (!n) return null;
        var s = o[n];
        var k = glasSom(bord, n, s, { hjemme: true, udenProp: true, folie: 0 });
        if (!k) return null;
        var st = stativ(bord);
        var ting = [st, k];
        var ph = St.pH(St.lav(s.vand));
        return {
            tekst: saet(R.hexen, { nr: nr(n), ph: komma(ph, 1) }),
            froe: 7,
            udsnit: TS.omkring(ting, 40),
            ting: ting,
            oven: function (ctx, pt) {
                vedLag(ctx, pt, k, n === "glas1" ? -1 : 1, { t: E.hexen, farve: GRAA }, { t: saet(E.ph, { ph: komma(ph, 1) }), farve: GRAA }, st);
                under(ctx, pt, k, E.addition, GUL);
            },
            alt: ALT.hexen
        };
    }

    /* 7. Uheldene: én roed rude for hvert. Rammen tegner dem
       (TS.uheldsruder i ../../laboratoriet/js/tegneserie.js, M37) af
       bordets haendt og opryddet; ordene staar i js/tekst.js under
       serie.uheld og serie.oprydning. Proppen, der sprang af, og dampene fra
       et slukket stinkskab (K5) kender rammen. */
    function uheldsruder(bord) {
        return TS.uheldsruder(bord, { tekster: TEK });
    }

    /* 8. Resterne i dunken: glasset fra lyset haelder ned i dunken med det,
       der var i det til sidst. Reagensglassets anker er aabningen, saa
       straalen starter netop dér, glasset haelder fra. */
    function rudeAffald(bord) {
        var r = roller();
        var n = r ? r.lys : "glas1";
        var s = sidst(n);
        var dunk = TS.kopi(bord.g.dunk);
        if (!dunk || !s) return null;
        var d = bord.g.dunk;
        var top = { x: d.p.x - d.anker.x + d.type.b * 0.5, y: d.p.y - d.anker.y + 14 };
        /* Halvdelen er haeldt i: den oeverste fase er det, der loeber ud
           foerst, saa hexanen er vaek, og halvdelen af vandet er tilbage */
        var halv = { vand: { V: s.vand.V / 2, T: s.vand.T, umol: {} }, org: null, folie: false, prop: null };
        Object.keys(s.vand.umol || {}).forEach(function (k) { halv.vand.umol[k] = s.vand.umol[k] / 2; });
        var g = glasSom(bord, n, halv, { folie: 0, udenProp: true });
        if (!g) return null;
        g.p = { x: top.x + 8, y: top.y - 30, v: -2.0 };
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

    /* 9. Konklusionen paa en tavle: kun naar der ER set en reaktion i lyset */
    function rudeKonklusion() {
        if (!OEJEBLIKKE.lyset) return null;
        return {
            tekst: R.konklusion,
            ren: true,
            froe: 9,
            oven: function (ctx, pt, m) {
                var x = m.b / 2;
                TS.etiket(ctx, E.hv, x, 42, { farve: "#ffe58a", font: "700 22px 'Segoe UI', sans-serif" });
                TS.etiket(ctx, E.ligning, x, 92, { farve: "#7ee0a8", font: "700 16px 'Segoe UI', sans-serif" });
                TS.etiket(ctx, E.kunLys, x, 134, { farve: GUL });
                TS.etiket(ctx, E.ikkeMoerke, x, 162, { farve: GRAA });
            },
            alt: ALT.konklusion
        };
    }

    /* 10. Resultatskemaet: de to glas ved siden af hinanden, som i den
       gamle sc6.8. Hver celle siger, hvad der stod i glasset, og ikke hvad
       der burde have staaet. */
    function rudeSkema(bord) {
        var K = TEK.skema || {}, RK = K.raekker || {};
        var r = roller();
        var o = OEJEBLIKKE.opstillet || OEJEBLIKKE.lyset || {};
        function sted(n) {
            var s = o[n];
            if (s && s.lys > 0.5) return "lys";
            if (s && s.folie) return "moerke";
            return "ingen";
        }
        function hexCelle(n) {
            var s = sidst(n);
            if (!s || !s.org) return "";
            var k = glasSom(bord, n, s, { folie: 0 });
            var fs = k ? B.faser(k) : [];
            var hx = fs.filter(function (f) { return f.sol === "hexan"; })[0];
            var ord = farveOrd(s);
            return TS.svarCelle({
                farve: hx && ord !== "farveloes" ? B.faseFarve(k, hx) : null,
                svar: (K.farve && K.farve[ord]) || ""
            });
        }
        function phCelle(n) {
            var s = OEJEBLIKKE.ph && OEJEBLIKKE.ph[n];
            return phTekst(s) || (K.ph && K.ph.ikke) || "";
        }
        function agCelle(n) {
            var a = agOrd(OEJEBLIKKE.ag && OEJEBLIKKE.ag[n]) || "ikke";
            return TS.svarCelle({
                farve: a === "bundfald" ? (St.stof("AgBr(s)").farve || null) : null,
                svar: (K.ag && K.ag[a]) || ""
            });
        }
        var raekker = [K.hoved || ["", "", ""]];
        raekker.push([RK.sted].concat(GLAS.map(function (n) { return (K.sted && K.sted[sted(n)]) || ""; })));
        raekker.push([RK.hexan].concat(GLAS.map(hexCelle)));
        raekker.push([RK.ph].concat(GLAS.map(phCelle)));
        raekker.push([RK.ag].concat(GLAS.map(agCelle)));

        /* Et kontrolforsoeg, der viste det, det skulle: glasset i lyset gav
           bundfald, glasset i moerke gav ingenting */
        var ag = OEJEBLIKKE.ag || {};
        var rigtigt = !!r && sted(r.lys) === "lys" && sted(r.moerk) === "moerke" &&
            agOrd(ag[r.lys]) === "bundfald" && agOrd(ag[r.moerk]) === "intet";
        return {
            tekst: K.titel || "",
            uden: true,
            bred: true,
            dom: function (div) {
                div.appendChild(TS.tabel(raekker));
                var p = document.createElement("p");
                p.textContent = rigtigt ? (K.konklusion || "") : (K.konklusionAfvig || "");
                div.appendChild(p);
            }
        };
    }

    NK.SERIE = {
        OEJEBLIKKE: OEJEBLIKKE,
        se: se,
        roller: roller,
        nulstil: function () { Object.keys(OEJEBLIKKE).forEach(function (n) { delete OEJEBLIKKE[n]; }); },
        ruder: ruder
    };
}());
