/* =====================================================================
   forloeb.js - trinnene i sc6.9, skrevet som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js og sproget i
   ../../laboratoriet/js/vilkaar.js. Her staar kun, hvornaar hvert trin
   er gjort. Teksterne staar i js/tekst.js.

   Den gamle sc6.9's ti trin, i samme raekkefoelge. Et trin afgoeres af,
   hvad der STAAR paa bordet, eller af, hvad der er skrevet i journalen
   »fedt« (js/maaling.js): de tre vejninger og fedtindholdet.

   KNUST er en tilstand: andelen af knuste chips (chipskrummer) af alle
   chips, hele og knuste, i morteren eller i baegerglasset (bord.knust).
   Halvdelen, som den gamle kraevede, foer chipsene kunne haeldes over.

   ROERT er ogsaa en tilstand: der er naesten ingen chips tilbage, der
   ikke har givet fra sig (hele eller knuste mod alt det faste i
   baegerglasset, under 5 %) - i heptan er fedtet trukket ud, i vand
   saltet. Den gamle kraevede, at roergraden var 95 %.

   K9's anden session: udloeserne tager tegneseriens OEJEBLIKKE, én gang
   hver (js/serie.js) - morteren, naar halvdelen er knust; baegerglasset,
   naar chipsene kommer i, naar der er oploesningsmiddel paa, og naar det
   er roert faerdigt; tragten, naar den begynder at dryppe med chips i;
   og petriskaalen, naar den staar paa den taendte varmeplade med vaeske
   i. Det er verden i det sekund, der gemmes, og tegneseriens roede ruder
   regnes af den.

   K9's tredje session: den gamle sc6.9's bemaerkninger og paaskeaeg er
   udloesere, der spoerger om en tilstand, med ordene i js/tekst.js
   (»sig-…«), som i sc8.6 - krummerne, der er sprunget ud af morteren
   (morter.sprunget, bord.springKrummer), flasken, der er i haanden,
   den toerre skaal med salt og det fedtindhold, der er fundet. Tre af
   dem goer noget: heptanflasken glider ud af haanden efter otte
   sekunder (bord.glid), pistillen knuser petriskaalen ved den ottende
   krumme, hvis skaalen staar tom paa sin plads, og et fundet
   fedtindhold skrives i listen over forsoeg (js/maaling.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.TEKST.trin;
    var B = NK.Beholder;

    /* Filtratet staar i petriskaalen: vaeske, der har trukket noget ud af
       chipsene. Rent heptan haeldt i skaalen er ikke et filtrat. */
    var FILTRERET = { proev: function (bord) {
        var s = bord.g.skaal;
        return !!s && B.volumen(s) > 3 && B.toerstof(s) > 0.01;
    } };

    function trin(id, naar, peg) {
        var t = T[id];
        return { id: id, kort: t.kort, tekst: t.tekst, hint: t.hint, sig: t.sig, peg: peg, naar: naar };
    }

    /* Gram chips, der ikke har givet noget fra sig endnu, og gram fast
       stof i alt, i et glas */
    function uroert(gg) { return gg ? B.gram(gg, "chips") + B.gram(gg, "chipskrummer") : 0; }
    function fast(gg) {
        if (!gg) return 0;
        return uroert(gg) + B.gram(gg, "chipsrest") + B.gram(gg, "chipsudvasket");
    }

    var KNUST = { proev: function (bord) {
        return [bord.g.morter, bord.g.baeger].some(function (gg) {
            var k = bord.knust(gg);
            return k !== null && k >= 0.5;
        });
    } };
    var I_BAEGER = { proev: function (bord) { return fast(bord.g.baeger) > 1; } };
    var ROERT = { proev: function (bord) {
        var b = bord.g.baeger, alt = fast(b);
        return B.volumen(b) > 5 && alt > 1 && uroert(b) < 0.05 * alt;
    } };
    /* Inddampet: toer, og der ligger noget i skaalen. Mens tragten drypper,
       taeller det ikke: den foerste draabe er under 0,05 mL og har fedt i sig,
       og saa var trinnet gjort, foer der var noget at inddampe (26. dec. 2026) */
    var INDDAMPET = { proev: function (bord) {
        var s = bord.g.skaal, t = bord.g.tragt;
        return !!s && !(t && t.drypper) && B.volumen(s) < 0.05 && B.toerstof(s) > B.TOER_MIN;
    } };

    /* ----- K9's tredje session: bemaerkningerne og paaskeaeggene ---------- */
    function bemaerk(id, naar, valg, ekstra) {
        var u = { id: id, naar: naar };
        var k = { sig: NK.TEKST["sig-" + id], udtryk: "skeptisk", slags: "advarsel" };
        Object.keys(valg || {}).forEach(function (n) { k[n] = valg[n]; });
        u.saa = [k];
        Object.keys(ekstra || {}).forEach(function (n) { u[n] = ekstra[n]; });
        return u;
    }
    /* Mindst n krummer er sprunget ud af morteren (bord.springKrummer) */
    function sprunget(n) { return { proev: function (bord) { var m = bord.g.morter; return !!m && (m.sprunget || 0) >= n; } }; }
    /* Petriskaalen staar tom paa sin plads ved siden af morteren */
    var SKAAL_HJEMME = { proev: function (bord) {
        var s = bord.g.skaal;
        return !!s && !s.skjult && !s.paa && bord.baerer !== s && !bord.koer.igang() && B.tom(s) &&
            Math.abs(s.p.x - s.hjem.x) < 2 && Math.abs(s.p.y - s.hjem.y) < 2;
    } };
    /* Pistillen glider ud af haanden og knuser skaalen (den gamle sc6.9's
       »den knuste petriskaal«). Kemichael fejer op og stiller en ny frem
       (laerer.js) - med sin egen masse. */
    function knusSkaal() {
        var bord = NK.Side.nu.bord(), g = bord.g, pi = g.pistil, s = g.skaal;
        if (!s || s.skjult || !pi || bord.koer.igang()) return;
        var a = B.aabning(s);
        bord.frigoer(pi);
        bord.koer.start([
            { flyt: pi, til: { x: a.x, y: a.y - 36, v: 1.3 }, tid: 0.35, loeft: 40 },
            { kald: function () { bord.knus(s, "pistil", NK.TEKST["pistil-skaal"]); } },
            NK.Koer.hjemTil(pi, 0.6, 30)
        ], "tab");
    }
    /* En flaske er i haanden */
    function holder(navn) { return { proev: function (bord) { return !!bord.baerer && bord.baerer === bord.g[navn]; } }; }
    /* Der er intet oploesningsmiddel i baegerglasset endnu */
    var INTET_MIDL = { proev: function (bord) { var b = bord.g.baeger; return !!b && B.volumen(b) < 0.05; } };
    /* Der er vand i baegerglasset (den vandige fase) */
    var VAND_I = { proev: function (bord) { var b = bord.g.baeger; return !!b && !!b.indhold && b.indhold.V > 1; } };
    /* Den toerre skaal med salt og intet fedt */
    var SALT_I_SKAAL = { proev: function (bord) {
        var s = bord.g.skaal;
        if (!s || !s.indhold || B.volumen(s) > 0.05) return false;
        var o = B.samlet(s);
        return (o.n["Na+"] || 0) > 50 && B.gram(s, "fedt(s)") + B.gram(s, "fedt") < 0.05;
    } };
    /* Den nye petriskaal (efter den knuste) er ikke vejet: dens masse er
       ikke den, der staar som m(tom petriskål) */
    var NY_SKAAL = { proev: function (bord) {
        var s = bord.g.skaal, J = NK.MAALING && NK.MAALING.journal, m = J ? J.svar("mSkaal") : null;
        return !!s && !s.skjult && m > 0 && B.tom(s) && Math.abs((s.masse || 0) - m) > 0.005;
    } };
    /* Fedtindholdet er fundet med heptan og ligger hoejst 3 procentpoint
       under varedeklarationen (den gamles »Fedt.«) */
    var FEDT = { proev: function () {
        var M = NK.MAALING, J = M && M.journal, b = J && J.billede("mRest");
        if (!J || J.rigtig("procent") !== true || !b || !(b.fedt > 0.05)) return false;
        return M.fedtprocent(J.svar("mChips"), J.svar("mSkaal"), J.svar("mRest")) >= 31;
    } };
    /* Branden tog petriskaalen (laerer.js, laererBrand) */
    var BRAENDT = { proev: function (bord) { var s = bord.g.skaal; return !!s && !!s.skjult && !bord.brand && !!bord.haendt["brand_skaal"]; } };
    /* En af tre linjer, ikke alle tre */
    function enAf(id, valg) {
        return function (F, kilde) {
            var l = NK.TEKST["sig-" + id], t = l[Math.floor(Math.random() * l.length)];
            var k = { sig: t, udtryk: "skeptisk" };
            Object.keys(valg || {}).forEach(function (n) { k[n] = valg[n]; });
            if (F.valg.sig) F.valg.sig(t, k, kilde);
        };
    }

    /* Tegneseriens oejeblikke (js/serie.js) */
    function se(navn) {
        return { kald: function () { NK.SERIE.se(navn, NK.Side.nu.bord()); } };
    }
    var KNUST_MORTER = { proev: function (bord) { var k = bord.knust(bord.g.morter); return k !== null && k >= 0.5; } };
    var MED_MIDL = { alle: [I_BAEGER, { beholder: "baeger", V: { over: 5 } }] };
    /* Tragten drypper, og der er chips i filteret */
    var FILTRERER = { proev: function (bord) { var t = bord.g.tragt; return !!t && !!t.drypper && fast(t) > 1; } };

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. */
        raekkefoelge: { overfoer: ["afvej"], midl: ["overfoer"], roer: ["midl"], vejTom: ["afvej"],
                        filtrer: ["midl"], inddamp: ["filtrer"], vejRest: ["inddamp"], beregn: ["vejRest"] },
        trin: [
            trin("afvej", { journal: "fedt", post: "mChips" }, "chips"),
            trin("knus", KNUST, "pistil"),
            trin("overfoer", I_BAEGER, "morter"),
            trin("midl", { beholder: "baeger", V: { over: 5 } }, "heptan"),
            trin("roer", ROERT, "glasstav"),
            trin("vejTom", { journal: "fedt", post: "mSkaal" }, "skaal"),
            trin("filtrer", FILTRERET, "tragt"),
            trin("inddamp", INDDAMPET, "plade"),
            trin("vejRest", { journal: "fedt", post: "mRest" }, "vaegt"),
            trin("beregn", { journal: "fedt", post: "procent", rigtig: true }, "beregning-kort")
        ],
        udloesere: [
            { id: "se_knus", naar: KNUST_MORTER, saa: [se("knus")] },
            { id: "se_overfoer", naar: I_BAEGER, saa: [se("overfoer")] },
            { id: "se_midl", naar: MED_MIDL, saa: [se("midl")] },
            { id: "se_roer", naar: ROERT, saa: [se("roer")] },
            { id: "se_filtrer", naar: FILTRERER, saa: [se("filtrer")] },
            { id: "se_inddamp", naar: { alle: [
                { beholder: "skaal", staarI: "plade" },
                { beholder: "plade", taendt: true },
                { beholder: "skaal", V: { over: 1 } }
            ] }, saa: [se("inddamp")] },
            /* K9's tredje session: eller over den taendte braender */
            { id: "se_inddampB", naar: { alle: [
                { beholder: "skaal", staarI: "braender" },
                { beholder: "braender", taendt: true },
                { beholder: "skaal", V: { over: 1 } }
            ] }, saa: [se("inddamp")] },

            /* ----- K9's tredje session: den gamles paaskeaeg ------------- */
            /* Amok med morteren: krummer springer ud, og han kommer */
            bemaerk("amok", sprunget(3), { peg: "morter", glimt: "phd" }),
            bemaerk("amok2", sprunget(6), { peg: "morter", udtryk: "streng" }),
            { id: "skaalKnust", naar: { alle: [sprunget(8), SKAAL_HJEMME] }, saa: [{ flag: "skaalKnust" }, { kald: knusSkaal }] },
            bemaerk("amok3", { alle: [sprunget(8), { ikke: SKAAL_HJEMME }, { ikke: { flag: "skaalKnust" } }] }, { peg: "morter" }, { i: 1 }),
            bemaerk("nySkaal", NY_SKAAL, { peg: "skaal", udtryk: "streng" }, { i: 1 }),
            /* Heptanflasken glider ud af haanden efter otte sekunder */
            { id: "heptanTab", naar: holder("heptan"), i: 8, igen: 5, saa: [{ kald: function () {
                var b = NK.Side.nu.bord();
                if (b.baerer === b.g.heptan) b.glid(b.g.heptan);
            } }] },
            /* Vandflasken: advarslen, og saa blev det alligevel vand */
            { id: "vandAdvarsel", naar: { alle: [holder("vand"), INTET_MIDL] }, i: 1,
              saa: [{ sig: NK.TEKST["sig-vandAdvarsel"], udtryk: "skeptisk", peg: "baeger" }, { flag: "vandAdvaret" }] },
            bemaerk("vandAlligevel", { alle: [{ flag: "vandAdvaret" }, VAND_I] }, { udtryk: "streng" }, { i: 0.5 }),
            /* Salt i skaalen efter vand */
            { id: "salt", naar: SALT_I_SKAAL, i: 1, saa: [enAf("salt", { peg: "skaal" })] },
            /* »Fedt.« - et godt resultat med heptan */
            bemaerk("fedt", FEDT, { udtryk: "mild", slags: "info", ros: true }),
            /* Branden tog petriskaalen: forsoeget kan ikke reddes */
            bemaerk("braendt", BRAENDT, { udtryk: "streng" }, { i: 1 }),
            /* Et fundet fedtindhold skrives i listen over forsoeg */
            { id: "resultat", naar: { journal: "fedt", post: "procent", rigtig: true }, saa: [{ kald: function () {
                if (NK.MAALING && NK.MAALING.noterResultat) NK.MAALING.noterResultat(NK.Side.nu);
            } }] }
        ],
        /* Udloeserne kalder kode (tegneseriens se), men den saetter intet
           flag - saa er et flag, ingen data saetter, stadig en fejl for
           oevelsestjekket (K3, F71) */
        flagFraKode: []
    };

    /* Til proeverne: de samme to maal som trinnene bruger */
    NK.FORLOEB.maal = { uroert: uroert, fast: fast };
}());
