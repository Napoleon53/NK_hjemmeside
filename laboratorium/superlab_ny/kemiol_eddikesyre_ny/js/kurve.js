/* =====================================================================
   kurve.js - titrerkurven, som pH-meteret maaler under Del 2

   Mens eddiken titreres med elektroden i kolben, bliver der ét punkt pr.
   0,1 mL: (tilsat volumen, det pH-meteret viser). Kurven er altsaa
   elevens egen og ikke tegnet paa forhaand. Der titreres forbi omslaget
   til K.maal(), og i journalen aflaeses foerst aekvivalenspunktet og
   derefter pH ved halvdelen af forbruget, som er pKs (K.zoomgraf).

   DATA gemmes med forloebet (valg.historie). Kurven hoerer til den foerste
   titrering af eddike (k er e1). Den ekstra titrering bruger farven.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, B = NK.Beholder, T = NK.TEKST.kurve;
    var SLUT = 30, TRIN = 0.1;

    var DATA = { k: null, punkter: [] };
    var glas = null;            /* kolben, der maales paa lige nu */
    var SYN = {};               /* zoomet i journalen, ét for hver opgave */
    var K = NK.KURVE = { DATA: DATA, SLUT: SLUT };

    K.nulstil = function () { DATA.k = null; DATA.punkter = []; glas = null; SYN = {}; };
    /* Saa meget skal der tilsaettes, foer hele kurven er maalt. Forbruget er
       hoejst 17,7 mL til 2,00 mL eddike og 22,1 mL til 25,00 mL fortyndet */
    K.maal = function () { return M.fortyndet() ? 25 : 20; };
    /* Er kurven maalt fra begyndelsen uden huller? */
    function hul() {
        var p = DATA.punkter;
        return !p.length || p[0].x > 2 || p.some(function (q, i) { return i > 0 && q.x - p[i - 1].x > 1; });
    }
    K.hel = function () { var p = DATA.punkter; return !hul() && p[p.length - 1].x >= K.maal() - 0.05; };
    /* Portionen er titreret saa langt uden elektroden, at kurven mangler et
       stykke. Saa skal der en ny portion til */
    K.spildt = function (bord) {
        var c = M.glas(bord), p = DATA.punkter, V;
        if (!c || M.kolonne(bord) !== "e1") return false;
        V = M.titrant(c);
        return V > 2 && (c !== glas || hul() || Math.min(V, SLUT) - p[p.length - 1].x > 1);
    };
    /* Glassene er tomme efter en genindlaesning: en halv kurve begynder forfra */
    K.genopret = function () {
        if (!DATA.k || !Array.isArray(DATA.punkter) || !M.naaet("e1")) K.nulstil();
    };

    /* Elektroden er i en kolbe med eddike under buretten */
    K.iKolben = function (bord) { var c = M.glas(bord); return !!c && bord.g.phmeter.i === c && M.portionOk(c); };
    /* Det, der mangler, foer kurven kan maales - eller null */
    K.mangler = function (bord) {
        if (!bord.kalibreret(bord.g.phmeter)) return T.kal;
        if (!bord.g.roerer.omroerer) return T.roer;
        return null;
    };
    /* Kaldes som M.puls. true, naar der er kommet et punkt */
    K.puls = function (bord) {
        var c = M.glas(bord), k = M.kolonne(bord), V, pH, y, p, sidst;
        if (!c || k === "e2" || !K.iKolben(bord) || K.mangler(bord)) return false;
        V = M.titrant(c); p = DATA.punkter; sidst = p[p.length - 1];
        /* En ny portion, i den samme kolbe eller i den anden */
        if (k === "e1" && (c !== glas || (sidst && V < sidst.x - 1))) { K.nulstil(); DATA.k = k; glas = c; p = DATA.punkter; sidst = null; }
        if (c !== glas) return false;
        if (V > SLUT || (sidst && V < sidst.x + 0.03)) return false;
        pH = bord.phIRo(c);         /* pH, naar omroereren har blandet det sidste */
        if (pH === null) return false;
        y = Math.round(bord.phVist(bord.g.phmeter, pH) * 100) / 100;
        if (sidst && V - sidst.x < TRIN && Math.abs(y - sidst.y) < 0.15) return false;
        p.push({ x: Math.round(V * 100) / 100, y: y });
        if (k === "e1" && K.hel()) M.TILSTAND.omslag_e1 = true;
        return true;
    };

    /* Aekvivalenspunktet, midt paa det stejle stykke: dér, hvor kurven gaar
       gennem pH 8,7, som er pH i en oploesning af acetat. null uden for kurven */
    var MIDT = 8.7;
    function midte() {
        var p = DATA.punkter;
        for (var i = 1; i < p.length; i++) if (p[i].y >= MIDT && p[i - 1].y < MIDT) return i;
        return 0;
    }
    K.aekv = function () {
        var p = DATA.punkter, i = midte();
        return i ? p[i - 1].x + (p[i].x - p[i - 1].x) * (MIDT - p[i - 1].y) / (p[i].y - p[i - 1].y) : null;
    };
    /* Er der langt mellem maalingerne paa det stejle stykke, kan det ikke
       aflaeses bedre end det */
    K.aekvOk = function (x) {
        var p = DATA.punkter, i = midte();
        return !!i && Math.abs(x - K.aekv()) <= Math.max(0.21, (p[i].x - p[i - 1].x) / 2 + 0.06);
    };
    /* Halvdelen af det forbrug, eleven har aflaest paa kurven, i mL */
    K.halv = function () { return DATA.k && M.har("e1v") ? M.tal("e1v") / 2 : null; };
    /* Er kurven maalt paa begge sider af halvdelen? */
    K.daekker = function () {
        var h = K.halv(), p = DATA.punkter;
        return h !== null && p.length > 5 && p[0].x < h - 0.5 && p[p.length - 1].x > h + 0.5;
    };
    /* pH paa kurven ved volumenet V */
    K.pH = function (V) {
        var p = DATA.punkter;
        for (var i = 1; i < p.length; i++) {
            if (p[i].x >= V) return p[i - 1].y + (p[i].y - p[i - 1].y) * (V - p[i - 1].x) / Math.max(1e-6, p[i].x - p[i - 1].x);
        }
        return null;
    };

    function akser() {
        var p = DATA.punkter;
        return { x: { navn: T.x, enhed: "", min: 0, max: Math.max(M.fortyndet() ? 26 : 20, Math.ceil((p[p.length - 1].x - 0.3) / 2) * 2), trin: 2 },
                 y: { navn: T.y, enhed: "", min: 2, max: 13, trin: 1 } };
    }
    /* Det, eleven har aflaest */
    function maerker(alle) {
        var R = NK.REGN.SVAR, m = [];
        if (M.har("e1v")) m.push({ x: M.tal("e1v"), navn: T.aekv, farve: "#7ee0a8" });
        if (alle && R.phalv && K.halv() !== null) m.push({ x: K.halv(), navn: T.halv, farve: "#f2c53d" });
        return m;
    }
    /* Grafen i panelet (NK.Graf) */
    K.graf = function () {
        var p = DATA.punkter, a;
        if (!p.length) return null;
        a = akser();
        a.serier = [{ type: "kurve", punkter: p }].concat(maerker(true).map(function (m) {
            return { type: "punkter", radius: 6, farve: m.farve, navn: m.navn, punkter: [{ x: m.x, y: K.pH(m.x) }] };
        }));
        return a;
    };
    /* Grafen i journalen, der kan zoomes. id er opgaven, og zoomet huskes,
       til den er loest. hjaelp: linjen saettes ved halvdelen af forbruget */
    K.zoomgraf = function (id, loest, hjaelp) {
        var a = akser(), syn = SYN[id] || (SYN[id] = {});
        if (loest && !syn.loest) syn = SYN[id] = { loest: true };
        else if (!loest && syn.loest) syn = SYN[id] = {};
        if (hjaelp && id === "phalv" && !syn.hjulpet) { syn.hjulpet = true; syn.sigte = K.halv(); syn.bredde = null; }
        return NK.ZoomGraf({ punkter: DATA.punkter, x: a.x, y: a.y, syn: syn, maerker: id === "aekv" && !loest ? [] : maerker(id === "phalv" && loest), tekst: T.zoom });
    };
    /* Linjen under overskriften i panelet */
    K.tekst = function (bord) {
        var p = DATA.punkter, sidst = p[p.length - 1], inde = K.iKolben(bord), m = inde ? K.mangler(bord) : null;
        if (M.naaet("e1")) return "";
        if (m) return m;
        if (!sidst) return T.klar;
        return inde && sidst.y > 9 ? T.videre.replace("{V}", K.maal()) : "";
    };
    /* Det sidste punkt, ud for overskriften */
    K.nu = function () {
        var p = DATA.punkter, q = p[p.length - 1];
        return q ? T.maalt.replace("{V}", M.komma(q.x, 1)).replace("{pH}", M.komma(q.y, 2)) : "";
    };
}());
