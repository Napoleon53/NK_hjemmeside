/* =====================================================================
   serie.js - sc6.9 som tegneserie

   Rammen staar i ../../laboratoriet/js/tegneserie.js: ruden, udsnittet af
   tegnebordet, oejebliksbilledet, pilen, etiketten og skemaet. Her staar
   kun, HVILKE ruder sc6.9 har, og ordene staar i js/tekst.js under
   noeglen "serie".

   Den gamle sc6.9 havde ingen tegneserie, men iagttagelser, der var
   fejlkilder: krummer, der sprang ud af morteren, delvist knuste chips,
   en blanding filtreret, foer den var roert faerdig, og vaade
   chipsrester i filteret, naar der ikke var skyllet. De er forlaegget,
   som den gamle sc2.6's iagttagelser var det: ruderne er forsoeget fra
   vejningen til resten i petriskaalen, og en iagttagelse, der er en
   fejlkilde, goer sin rude roed. Et uheld faar sin egen roede rude, og
   til sidst kommer beregningen paa en tavle og skemaet.

   Tre slags kilder:

     * journalen »fedt« (js/maaling.js): de tre vejninger, og med hver
       et oejebliksbillede - hvor vejebaaden stod, og petriskaalen med
       det, der laa i den.
     * oejeblikkene her i filen: morteren efter hver tur med pistillen
       (app.js kalder knust), baegerglasset, da chipsene kom i, da der kom
       oploesningsmiddel paa, og da det var roert faerdigt, tragten, da
       den begyndte at dryppe, og petriskaalen paa den taendte
       varmeplade med tragten, som den var dér (forloebets udloesere kalder
       se) - og skylningen, en haeldning i tragten, bordet ikke husker
       (app.js kalder haeldt).
     * verden: FEJLENE regnes af oejeblikkene. Hvor godt chipsene var
       knust, er andelen af krummer i baegerglasset, da de kom i; om det
       var roert faerdigt, er andelen af chips, der ikke havde givet fra
       sig, i tragten; og om filteret var vaadt, er det fedt, tragten
       stadig holdt, mod det, der var kommet i petriskaalen. Motoren
       spoerger, hvad der ER - der er ingen »skyllet«-tilstand.

   Petriskaalen er toemt, og tragten er ryddet, laenge foer tegneserien
   aabnes. Derfor tegnes hver rude af en loesreven kopi med det gemte
   indhold - aldrig af bordet, som det ser ud nu.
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

    var DEKLARATION = 34;        /* g fedt pr. 100 g chips (posen) */

    /* Graenserne. KNUST: hver tur med pistillen knuser halvdelen af det,
       der er tilbage, saa fire ture er 94 % og tre 88 % - den gamle sagde
       »halvknust« under 95 % af sin egen knusning, og her er det under
       90 %, saa fire ture er godt knust (som selvtesten kalder det).
       ROERT er forloebets trin: de chips, der ikke har givet fra sig, mod
       alt det faste. VAAD: uden skylning holder filteret ca. 16 % af
       fedtet tilbage og med én skylning ca. 3 %. */
    var KNUST = 0.9, ROERT = 0.05, VAAD = 0.08;
    var MIN_G = 0.05;            /* g, det der taeller som »der er noget« */

    var GUL = "#f2c53d", ROED = "#f0918a", GRAA = "#c8ced6";

    /* ----- Tal og ord ------------------------------------------------------ */
    function komma(x, d) { return NK.Journal.komma(x, d); }
    function saet(t, v) {
        t = t || "";
        Object.keys(v || {}).forEach(function (k) { t = t.split("{" + k + "}").join(String(v[k])); });
        return t;
    }
    /* Procent uden decimaler, rundet NED: 89,6 % under en graense paa 90
       skal ikke staa som 90 */
    function pct(x) { return String(Math.floor(x * 100 + 1e-9)); }

    /* ----- Oejeblikkene ----------------------------------------------------
       Gemmes én gang hver (knusningen efter hver tur) og ryddes med
       bordet (js/app.js). De gemmes med forloebet (M6), saa tegneserien
       ikke staar tom efter en genindlaesning. */
    var OEJEBLIKKE = {};

    /* Et glas som ren data: indholdet i alle faser som opskrifter og
       pladsen, det stod paa. Er det stillet paa noget (varmepladen,
       stativets fod), er pladsen dér, ogsaa naar det stadig er paa vej */
    function glasData(gg) {
        if (!gg || !gg.indhold) return null;
        var q = gg.paa && gg.hjem ? gg.hjem : gg.p;
        return {
            navn: gg.navn, p: { x: q.x, y: q.y, v: q.v || 0 },
            opl: St.opskrift(gg.indhold),
            lag: gg.lag ? St.opskrift(gg.lag) : null,
            fase2: gg.fase2 ? St.opskrift(gg.fase2) : null
        };
    }

    /* Baegerglasset, tragten og petriskaalen lige nu (forloebets
       udloesere »se_…«). Tragten gemmes med det glas, der stod under den,
       og petriskaalen paa varmepladen med tragten, som den var dér. */
    function se(navn, bord) {
        bord = bord || (NK.Side.nu && NK.Side.nu.bord());
        if (!bord || OEJEBLIKKE[navn]) return null;
        var g = bord.g, o = null;
        if (navn === "overfoer" || navn === "midl" || navn === "roer") {
            o = { baeger: glasData(g.baeger) };
        } else if (navn === "filtrer") {
            var under = bord.underTragt(g.tragt);
            o = { tragt: glasData(g.tragt), under: under ? glasData(under) : null };
        } else if (navn === "inddamp") {
            var tr = g.tragt;
            o = {
                skaal: glasData(g.skaal),
                tragt: glasData(tr),
                /* K9's tredje session: over braenderen i stedet for paa pladen */
                braender: !!g.braender && g.skaal.paa === g.braender,
                /* Det dryppede stadig: der var mere i tragten, end filteret holder */
                dryp: !!tr && B.volumen(tr) > bord.filterHolder(tr) + 0.3
            };
        }
        if (!o) return null;
        OEJEBLIKKE[navn] = o;
        return o;
    }

    /* Morteren efter en tur med pistillen (haendelsen »knust«, js/app.js).
       Den seneste erstatter den forrige: det er chipsene, som de var, da
       der blev holdt op med at knuse. */
    function knust(data, bord) {
        if (!data || !bord || data.til !== bord.g.morter) return null;
        OEJEBLIKKE.knus = { morter: glasData(bord.g.morter) };
        return OEJEBLIKKE.knus;
    }

    /* En haeldning fra en flaske i tragten, efter at der er chips i
       filteret (haendelsen »haeldt«, js/app.js): skylningen. Bordet
       husker den ikke; den afgoer kun, om der er en rude for den. */
    function haeldt(data, bord) {
        if (!data || !bord || !data.fra || data.til !== bord.g.tragt || OEJEBLIKKE.skyl) return null;
        var fra = data.fra;
        if (fra !== bord.g.heptan && fra !== bord.g.vand) return null;
        if (!OEJEBLIKKE.filtrer || fast(bord.g.tragt) < 1) return null;
        var under = bord.underTragt(bord.g.tragt);
        OEJEBLIKKE.skyl = { fra: fra.navn, mL: data.mL || 0, tragt: glasData(bord.g.tragt), under: under ? glasData(under) : null };
        return OEJEBLIKKE.skyl;
    }

    /* ----- Hvad der er i en kopi ------------------------------------------- */

    /* Et glas fra et oejebliksbillede: bordets egen genstand med det gemte
       indhold, dér hvor den stod */
    function glasSom(bord, d, p) {
        var gg = d && bord.g[d.navn];
        if (!gg) return null;
        var k = TS.kopi(gg, p || d.p);
        k.indhold = St.lav(d.opl);
        k.lag = d.lag ? St.lav(d.lag) : null;
        k.fase2 = d.fase2 ? St.lav(d.fase2) : null;
        return k;
    }

    function gram(k, navn) {
        if (!k) return 0;
        var s = 0;
        [k.indhold, k.lag, k.fase2].forEach(function (o) { if (o) s += St.gram(o, navn); });
        return s;
    }
    /* Chips, der ikke har givet fra sig, og alt det faste (forloeb.js) */
    function uroert(k) { return gram(k, "chips") + gram(k, "chipskrummer"); }
    function fast(k) { return uroert(k) + gram(k, "chipsrest") + gram(k, "chipsudvasket"); }
    function fedt(k) { return gram(k, "fedt") + gram(k, "fedt(s)"); }
    /* Andelen af knuste chips: krummer mod hele og knuste */
    function knustAndel(k) {
        var h = gram(k, "chips"), kr = gram(k, "chipskrummer");
        return h + kr > 1e-6 ? kr / (h + kr) : null;
    }

    /* Oploesningsmidlet i et glas: »heptan«, »vand«, »begge« eller »ingen« */
    function midlAf(k) {
        if (!k) return "ingen";
        var hp = (k.fase2 && k.fase2.sol === "heptan" && k.fase2.V > 1) || (k.indhold && k.indhold.sol === "heptan" && k.indhold.V > 1);
        var vd = !!(k.indhold && k.indhold.sol !== "heptan" && k.indhold.V > 1);
        return hp && vd ? "begge" : (hp ? "heptan" : (vd ? "vand" : "ingen"));
    }
    /* Det oploesningsmiddel, forsoeget blev gjort med: det, der kom paa chipsene */
    function forsoegetsMidl(bord) {
        var o = OEJEBLIKKE.midl;
        return o ? midlAf(glasSom(bord, o.baeger)) : "ingen";
    }

    /* ----- Tegning ---------------------------------------------------------- */

    /* Glasstaven i et glas, midt i omroeringen (bord.roer) */
    function stavI(bord, k) {
        var st = bord.g.glasstav;
        if (!st) return null;
        var o = B.aabning(k), dyb = Math.min(st.type.laengde - 30, k.type.h - 12);
        return TS.kopi(st, { x: o.x + 4, y: o.y - (st.type.laengde - dyb), v: 0.16 });
    }

    /* Pistillen nede i morteren (bord.stoed) */
    function pistilI(bord, m) {
        var pi = bord.g.pistil;
        if (!pi) return null;
        var o = B.aabning(m), dybst = -Infinity;
        (m.type.indre || []).forEach(function (q) { dybst = Math.max(dybst, q.y); });
        var bund = NK.tilVerden(m.p, m.anker, m.anker.x, isFinite(dybst) ? dybst + 2 : m.type.h - 16);
        return TS.kopi(pi, { x: o.x + 12, y: bund.y, v: 0.25 });
    }

    /* En flaske, der haelder i et glas, og straalen */
    function haelderI(bord, navn, k) {
        var fl = TS.kopi(bord.g[navn]);
        if (!fl || !k) return null;
        fl.p = B.haeldPositur(fl, k, 16);
        return fl;
    }
    function straale(ctx, fl, k) {
        var a = B.aabning(k), farve = B.farve(fl) || St.VAND;
        var top = k.niveau !== null && k.niveau !== undefined ? k.niveau : a.y + 30;
        T.tegnStraale(ctx, B.tudVerden(fl), { x: a.x + 2, y: top }, farve, 3, 0);
    }

    /* Draaber fra tragtens stilk ned i det, der staar under den */
    function draaberFra(ctx, bord, tr, u) {
        var sp = bord.filterSpids(tr);
        var bund = u ? (u.niveau !== null && u.niveau !== undefined ? u.niveau : B.aabning(u).y + 4) : bord.filterFod(tr).y;
        T.tegnDraaber(ctx, [0.25, 0.65].map(function (f) {
            return { x: sp.x, y: NK.lerp(sp.y + 4, bund - 3, f), rad: 2, liv: 1, farve: { r: 225, g: 232, b: 240, a: 0.5 } };
        }));
    }

    /* Et udsnit om en flaske, der haelder: de fire hjoerner, som de staar
       efter drejningen (som sc6.8's og sc8.6's) */
    function kasse(k) {
        var hj = [];
        [[0, 0], [k.type.b, 0], [0, k.type.h], [k.type.b, k.type.h]].forEach(function (c) { hj.push(NK.tilVerden(k.p, k.anker, c[0], c[1])); });
        var xs = hj.map(function (q) { return q.x; }), ys = hj.map(function (q) { return q.y; });
        var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys);
        return { p: { x: x0, y: y0 }, anker: { x: 0, y: 0 }, type: { b: Math.max.apply(null, xs) - x0, h: Math.max.apply(null, ys) - y0 } };
    }

    /* ----- Ruderne --------------------------------------------------------- */
    function ruder(bord) {
        var J = NK.MAALING.journal;
        var ud = [];
        ud.push(rudeVejning(bord, J));
        ud.push(rudeKnus(bord));
        ud.push(rudeMidl(bord));
        ud.push(rudeRoer(bord));
        ud.push(rudeSkaal(bord, J));
        ud.push(rudeFiltrer(bord));
        ud.push(rudeSkyl(bord));
        ud.push(rudeVaad(bord));
        ud.push(rudeInddamp(bord));
        ud.push(rudeRest(bord, J));
        uheldsruder(bord).forEach(function (r) { ud.push(r); });
        ud.push(rudeBeregning(J));
        ud.push(rudeSkema(bord, J));
        return ud;
    }

    /* 1. Vejningen: vaegten med vejebaaden og chipsene og posen ved siden
       af. Vejebaaden er tom, naar massen noteres, saa chipsene i ruden er
       massen i skemaet. */
    function rudeVejning(bord, J) {
        var m = J.svar("mChips"), b = J.billede("mChips");
        if (!(m > 0) || !bord.g.vaegt || !bord.g.baad) return null;
        var vg = TS.kopi(bord.g.vaegt), bd = TS.kopi(bord.g.baad, (b && b.baad) || bord.g.baad.hjem);
        vg.vaegtTekst = komma(m, 2) + " g";
        bd.indhold = St.lav({ V: 0, T: 20, umol: { chips: m * 1e6 } });
        var ting = [vg, bd];
        if (bord.g.chips) ting.push(TS.kopi(bord.g.chips));
        return {
            tekst: saet(R.vejning, { m: komma(m, 2) }),
            froe: 1,
            udsnit: TS.omkring(ting, 30),
            ting: ting,
            alt: ALT.vejning
        };
    }

    /* 2. Knusningen: pistillen i morteren med chipsene, som de var efter
       den sidste tur. Roed, hvis chipsene kun var delvist knust, da de
       kom i baegerglasset - eller slet ikke var knust. */
    function rudeKnus(bord) {
        var o = OEJEBLIKKE.knus, ov = OEJEBLIKKE.overfoer;
        var kb = ov ? glasSom(bord, ov.baeger) : null;
        var k = kb ? knustAndel(kb) : null;
        if (!o) {
            /* Ingen tur med pistillen: chipsene kom hele i baegerglasset */
            if (!kb || k === null || k >= 0.5) return null;
            return {
                tekst: FJ.uknust, fejl: true, froe: 2,
                udsnit: TS.omkring([kb], 50), ting: [kb], alt: ALT.knus
            };
        }
        var m = glasSom(bord, o.morter);
        if (!m) return null;
        var pi = pistilI(bord, m);
        var ting = [m];
        var halv = k !== null && k < KNUST;
        /* K9's tredje session: krummer, der sprang ud af morteren (bord.
           springKrummer) - det, der kom i baegerglasset, vejede mindre end
           det, der blev vejet */
        var mC = NK.MAALING.journal.svar("mChips"), tab = kb && mC > 0 ? mC - fast(kb) : 0;
        var krummer = tab > 0.01;
        var tekst = R.knus + (halv ? " " + saet(FJ.halvknust, { k: pct(k) }) : "") +
            (krummer ? " " + saet(FJ.krummer, { x: komma(tab, 2) }) : "");
        return {
            tekst: tekst,
            fejl: halv || krummer,
            froe: 2,
            udsnit: TS.omkring([m], 44),
            ting: ting,
            /* Pistillen tegnes efter morteren: hovedet er nede i den */
            tegn: function (ctx) {
                if (!pi) return;
                NK.Sprites.tegnPositur(ctx, pi.type.sprite, pi.p, pi.anker, undefined, pi.skala);
                if (T.tegnMorterkant && m.type.foto) T.tegnMorterkant(ctx, m);
            },
            alt: ALT.knus
        };
    }

    /* 3. Oploesningsmidlet: flasken haelder over chipsene i baegerglasset.
       Vand er roed: fedtet er upolaert og bliver i chipsene. */
    function rudeMidl(bord) {
        var o = OEJEBLIKKE.midl;
        if (!o) return null;
        var k = glasSom(bord, o.baeger);
        if (!k) return null;
        var midl = midlAf(k);
        if (midl === "ingen") return null;
        var fl = haelderI(bord, midl === "vand" ? "vand" : "heptan", k);
        if (!fl) return null;
        var ting = [k, fl];
        return {
            tekst: midl === "vand" ? FJ.vand : (midl === "begge" ? R.begge : R.heptan),
            fejl: midl === "vand",
            froe: 3,
            udsnit: TS.omkring([k, kasse(fl)], 26),
            ting: ting,
            tegn: function (ctx) { straale(ctx, fl, k); },
            alt: ALT.midl
        };
    }

    /* 4. Roeringen: glasstaven i baegerglasset, da det var roert faerdigt */
    function rudeRoer(bord) {
        var o = OEJEBLIKKE.roer;
        if (!o) return null;
        var k = glasSom(bord, o.baeger);
        if (!k) return null;
        var stav = stavI(bord, k);
        var midl = midlAf(k);
        return {
            tekst: midl === "vand" ? R.roerVand : R.roerHeptan,
            froe: 4,
            udsnit: TS.omkring([k], 50),
            ting: stav ? [k, stav] : [k],
            /* Det, der er trukket ud, ved siden af glasset */
            oven: function (ctx, pt) {
                var a = B.aabning(k), q = pt(a.x + k.type.b / 2 + 6, (k.niveau !== null && k.niveau !== undefined ? k.niveau : a.y + 30) + 12);
                if (fedt(k) > MIN_G) TS.etiket(ctx, E.fedt, q.x, q.y, { justering: "left", farve: GUL });
                else if (midl === "vand") TS.etiket(ctx, E.salt, q.x, q.y, { justering: "left", farve: GRAA });
            },
            alt: ALT.roer
        };
    }

    /* Petriskaalen paa vaegten, som i journalens billede */
    function paaVaegt(bord, b, m) {
        if (!b || !b.skaal || !bord.g.vaegt) return null;
        var vg = TS.kopi(bord.g.vaegt), s = glasSom(bord, b.skaal);
        if (!s) return null;
        vg.vaegtTekst = komma(m, 2) + " g";
        return [vg, s];
    }

    /* 5. Den tomme petriskaal paa vaegten */
    function rudeSkaal(bord, J) {
        var m = J.svar("mSkaal"), ting = paaVaegt(bord, J.billede("mSkaal"), m);
        if (!(m > 0) || !ting) return null;
        return {
            tekst: saet(R.skaal, { m: komma(m, 2) }),
            froe: 5,
            udsnit: TS.omkring(ting, 36),
            ting: ting,
            alt: ALT.skaal
        };
    }

    /* Tragten i sit stativ, med det, der stod under den */
    function filterTing(bord, o) {
        var st = bord.g.fstativ, tr = glasSom(bord, o.tragt);
        if (!st || !tr) return null;
        var ting = [TS.kopi(st)];
        var u = o.under ? glasSom(bord, o.under) : null;
        if (u) ting.push(u);
        ting.push(tr);
        return { ting: ting, tragt: tr, under: u };
    }

    /* 6. Filtreringen: tragten drypper ned i petriskaalen paa stativets
       fod. Roed, hvis blandingen ikke var roert faerdig. */
    function rudeFiltrer(bord) {
        var o = OEJEBLIKKE.filtrer;
        if (!o) return null;
        var f = filterTing(bord, o);
        if (!f) return null;
        var tr = f.tragt, alt = fast(tr), u = alt > 1 ? uroert(tr) / alt : 0;
        var midl = midlAf(tr), vand = midl === "vand";
        var kort = u >= ROERT;
        var tekst = vand ? R.filtrerVand : R.filtrerHeptan;
        if (kort) tekst += " " + saet(vand ? FJ.kortRoerVand : FJ.kortRoer, { p: pct(u) });
        return {
            tekst: tekst,
            fejl: kort,
            froe: 6,
            udsnit: TS.omkring(f.ting, 24),
            ting: f.ting,
            tegn: function (ctx) { draaberFra(ctx, bord, tr, f.under); },
            alt: ALT.filtrer
        };
    }

    /* 7. Skylningen: flasken haelder over filteret */
    function rudeSkyl(bord) {
        var o = OEJEBLIKKE.skyl;
        if (!o) return null;
        var f = filterTing(bord, o);
        if (!f) return null;
        var fl = haelderI(bord, o.fra, f.tragt);
        if (!fl) return null;
        var ting = f.ting.concat([fl]);
        return {
            tekst: R.skyl,
            froe: 7,
            udsnit: TS.omkring(f.ting.concat([kasse(fl)]), 20),
            ting: ting,
            tegn: function (ctx) { straale(ctx, fl, f.tragt); draaberFra(ctx, bord, f.tragt, f.under); },
            alt: ALT.skyl
        };
    }

    /* 8. Vaade chipsrester (den gamles »vaad«): det fedt, tragten stadig
       holdt, da petriskaalen kom paa varmepladen, mod det, der var kommet
       i skaalen. Uden skylning ca. 16 %, med ca. 3 %. Dryppede det stadig,
       blev skaalen taget for tidligt. */
    function rudeVaad(bord) {
        var o = OEJEBLIKKE.inddamp;
        if (!o || !o.tragt || !o.skaal) return null;
        var tr = glasSom(bord, o.tragt), s = glasSom(bord, o.skaal);
        if (!tr || !s) return null;
        var iTragt = gram(tr, "fedt"), iSkaal = fedt(s);
        if (iTragt + iSkaal < MIN_G) return null;
        var andel = iTragt / (iTragt + iSkaal);
        if (andel < VAAD) return null;
        var ting = [TS.kopi(bord.g.fstativ), tr];
        return {
            tekst: saet(o.dryp ? FJ.dryppede : FJ.vaad, { p: pct(andel) }),
            fejl: true,
            froe: 8,
            udsnit: TS.omkring(ting, 24),
            ting: ting,
            alt: ALT.filtrer
        };
    }

    /* 9. Inddampningen: petriskaalen paa den taendte varmeplade (eller
       over den taendte braender), og dampen */
    function rudeInddamp(bord) {
        var o = OEJEBLIKKE.inddamp;
        var kilde = o && (o.braender ? bord.g.braender : bord.g.plade);
        if (!o || !o.skaal || !kilde) return null;
        var s = glasSom(bord, o.skaal);
        if (!s) return null;
        var pl = TS.kopi(kilde);
        pl.taendt = true;
        pl.skjult = false;
        var vand = midlAf(s) === "vand" || (midlAf(s) === "ingen" && forsoegetsMidl(bord) === "vand");
        var ting = [pl, s];
        return {
            tekst: o.braender ? (vand ? R.inddampVandB : R.inddampHeptanB) : (vand ? R.inddampVand : R.inddampHeptan),
            froe: 9,
            udsnit: TS.omkring(ting, 40),
            ting: ting,
            tegn: function (ctx) {
                var a = B.aabning(s);
                T.tegnDampe(ctx, [
                    { x: a.x - 14, y: a.y - 12, rad: 7, liv: 1 },
                    { x: a.x + 8, y: a.y - 26, rad: 10, liv: 0.85 },
                    { x: a.x - 2, y: a.y - 44, rad: 12, liv: 0.6 }
                ]);
            },
            alt: ALT.inddamp
        };
    }

    /* 10. Petriskaalen med resten paa vaegten. Kom der chipsrester med
       (ingen filtrering), er den roed: de vejes med. */
    function rudeRest(bord, J) {
        var m = J.svar("mRest"), b = J.billede("mRest");
        var ting = paaVaegt(bord, b, m);
        if (!(m > 0) || !ting) return null;
        var s = ting[1], chipsrester = fast(s) > MIN_G;
        var tekst = saet(b.fedt > MIN_G ? R.restFedt : R.restSalt, { m: komma(m, 2) });
        if (chipsrester) tekst += " " + FJ.ufiltreret;
        return {
            tekst: tekst,
            fejl: chipsrester,
            froe: 10,
            udsnit: TS.omkring(ting, 36),
            ting: ting,
            alt: ALT.rest
        };
    }

    /* 11. Uheldene: én roed rude for hvert. Rammen tegner dem
       (TS.uheldsruder i ../../laboratoriet/js/tegneserie.js, M37) og
       kender tragten, der staar fast i sit stativ med pytten paa foden, og
       glasset paa braenderen med ilden over. Branden og det varme glas har
       ingen pyt og ingen Kemichael med koekkenrullen (K9's tredje
       session). Kemichael staar i 0,8, pytten er 40 bred og daekket 0,85,
       og ruderne har froe fra 40. */
    function uheldsruder(bord) {
        return TS.uheldsruder(bord, {
            tekster: TEK,
            froe: 40,
            figur: 0.8,
            pyt: { rx: 40, alfa: 0.85 },
            udenPyt: ["brand", "varmt"]
        });
    }

    /* 12. Beregningen paa en tavle: mellemregningerne af elevens egne tal,
       og resultatet mod varedeklarationen paa posen */
    function rudeBeregning(J) {
        var m = J.svar("mChips"), s = J.svar("mSkaal"), r = J.svar("mRest"), p = J.svar("procent");
        if (!(m > 0) || !(s > 0) || !(r > 0) || p === null || p === undefined) return null;
        var f = Math.round((r - s) * 100) / 100;
        var b = J.billede("mRest");
        var vurdering = p > DEKLARATION + 2 ? R.over : (p >= DEKLARATION - 3 ? R.passer :
            (b && b.fedt < MIN_G ? R.intet : R.under));
        return {
            tekst: vurdering,
            ren: true,
            froe: 12,
            oven: function (ctx) {
                var L = { justering: "left", font: "600 13px 'Segoe UI', sans-serif" };
                TS.etiket(ctx, saet(E.mFedt, { r: komma(r, 2), s: komma(s, 2), f: komma(f, 2) }), 14, 30, L);
                TS.etiket(ctx, saet(E.procent, { f: komma(f, 2), m: komma(m, 2), p: komma(p, 1) }), 14, 62, L);
                TS.soejle(ctx, 124, E.dit, p / 40, saet(E.soejle, { p: komma(p, 1) }), p < DEKLARATION - 3 || p > DEKLARATION + 2 ? ROED : GUL);
                TS.soejle(ctx, 158, E.deklaration, DEKLARATION / 40, saet(E.soejle, { p: String(DEKLARATION) }), "#8a95a3");
            },
            alt: ALT.beregning
        };
    }

    /* 13. Skemaet: dette forsoegs tal - og (K9's tredje session) de
       tidligere forsoeg ved siden af, som den gamle lod dem staa. Listen
       har sin egen noegle og overlever Start forfra (js/maaling.js). */
    function rudeSkema(bord, J) {
        var m = J.svar("mChips"), s = J.svar("mSkaal"), r = J.svar("mRest"), p = J.svar("procent");
        function tal(x, d, enhed) { return x === null || x === undefined ? "" : komma(x, d) + " " + enhed; }
        var raekker = [
            K.hoved || ["", ""],
            [K.midl, (TEK.midler || {})[forsoegetsMidl(bord)] || ""],
            [K.mChips, tal(m, 2, "g")],
            [K.mSkaal, tal(s, 2, "g")],
            [K.mRest, tal(r, 2, "g")],
            [K.mFedt, s > 0 && r > 0 ? tal(Math.round((r - s) * 100) / 100, 2, "g") : ""],
            [K.procent, tal(p, 1, "%")]
        ];
        return {
            tekst: K.titel || "",
            uden: true,
            bred: true,
            dom: function (div) {
                div.appendChild(TS.tabel(raekker));
                var liste = (NK.MAALING && NK.MAALING.resultater) || [], RT = NK.TEKST.resultater || {};
                if (liste.length > 1) {
                    var t2 = [["", K.midl, K.procent]];
                    liste.forEach(function (x) {
                        t2.push([saet(K.tidligere || "{n}", { n: x.nr }), (RT.midler || {})[x.midl] || x.midl,
                                 x.brand ? "—" : komma(x.procent, 1) + " %"]);
                    });
                    div.appendChild(TS.tabel(t2));
                }
                var q = document.createElement("p");
                q.className = "skema-note";
                q.textContent = K.note || "";
                div.appendChild(q);
            }
        };
    }

    NK.SERIE = {
        OEJEBLIKKE: OEJEBLIKKE,
        se: se,
        knust: knust,
        haeldt: haeldt,
        knustAndel: knustAndel,
        midlAf: midlAf,
        glasSom: glasSom,
        forsoegetsMidl: forsoegetsMidl,
        nulstil: function () { Object.keys(OEJEBLIKKE).forEach(function (n) { delete OEJEBLIKKE[n]; }); },
        ruder: ruder
    };
}());
