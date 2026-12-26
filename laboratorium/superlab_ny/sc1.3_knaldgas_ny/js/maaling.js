/* =====================================================================
   maaling.js - lydstyrken i sc1.3

   Et knald er noget, der er sket, og det noteres i journalen »knald« i
   det oejeblik, det sker: bordet siger det (haendelsen »knald«, bord.js),
   og siden kalder vedKnald (js/app.js). Posten er blandingen - »40:20«,
   mL H2 og mL O2 - og svaret er lydstyrken i procent, som verden regnede
   den: energien fra reaktionen delt med den stoerste, et glas paa 60 mL
   kan give (Stof.antaend, Stof.antaendMaks). Facit er det samme tal, saa
   en maaling er altid rigtig: der er intet at aflaese forkert, kun noget
   at finde ud af, og det er grafen, der viser det.

   Kun de syv blandinger taeller. En blanding taeller, naar glasset var
   helt fyldt (60 mL gas), der ikke var luft i (dinitrogen fra luften, der
   loeb ind, da vandet loeb ud), og rumfangene er hele portioner à 10 mL.
   Ellers siger Kemichael hvorfor, og intet noteres. Proeves en blanding
   igen, erstatter den nye maaling den gamle - det er den samme blanding,
   og den giver det samme.

   Grafen (M9, laboratoriet/js/graf.js) er soejler, én pr. blanding i
   raekkefoelgen 0 : 60 til 60 : 0. En blanding, der ikke er proevet,
   staar uden soejle.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = NK.Stof;
    var T = function (n) { return NK.TEKST.maaling[n]; };

    var PORTION = 10;         /* mL pr. klik paa en trykflaske (udstyr.js) */
    var FULD = 60;            /* mL: glasset er fuldt */
    var BLANDINGER = [];
    for (var h = 0; h <= FULD; h += PORTION) BLANDINGER.push(h + ":" + (FULD - h));

    /* Glassets blanding foer knaldet: { h, o, n2, V } i mL */
    function blanding(foer) {
        var n = foer.n || {}, Vm = St.molrumfang(20);
        function mL(s) { return (n[s] || 0) * Vm; }
        return { h: mL("H2(g)"), o: mL("O2(g)"), n2: mL("N2(g)"), V: foer.V };
    }

    /* Hvilken af de syv er det, eller hvorfor taeller den ikke? */
    function afgoer(b) {
        if (b.n2 > 0.5) return { grund: "luft" };
        if (Math.abs(b.V - FULD) > 0.5) return { grund: "ikkeFuld" };
        var hh = Math.round(b.h / PORTION) * PORTION, oo = Math.round(b.o / PORTION) * PORTION;
        if (Math.abs(b.h - hh) > 0.5 || Math.abs(b.o - oo) > 0.5) return { grund: "ikkeFuld" };
        return { id: hh + ":" + oo, h: hh, o: oo };
    }

    function ordFor(styrke, a) {
        var liste = T("ord"), linje = liste[liste.length - 1].tekst;
        for (var i = 0; i < liste.length; i++) if (styrke >= liste[i].fra) { linje = liste[i].tekst; break; }
        var bl = T("blanding").replace("{h}", a.h).replace("{o}", a.o);
        return linje.replace("{blanding}", bl).replace("{styrke}", Math.round(styrke * 100));
    }

    var M = {
        BLANDINGER: BLANDINGER,
        sidste: null,

        nulstil: function () { M.sidste = null; },

        /* Haendelsen »knald« fra bordet. Returnerer posten eller null. */
        vedKnald: function (data, side) {
            var b = blanding(data.foer || {}), a = afgoer(b);
            if (!a.id) {
                side.sig(T(a.grund), { peg: "glas", udtryk: "skeptisk", slags: "advarsel" });
                return null;
            }
            M.sidste = { styrke: data.styrke, energi: data.energi, h: a.h, o: a.o };
            var post = M.journal.noter(a.id, Math.round(data.styrke * 100), side.bord());
            side.besked(ordFor(data.styrke, a), data.styrke >= 0.95 ? "gjort" : "info", 3.4);
            return post;
        },

        /* Grafen i maalingskortet (side.visGraf): null uden maalinger */
        graf: function () {
            var J = M.journal;
            if (!J.antal()) return null;
            var G = NK.TEKST.graf;
            return {
                x: { navn: G.x, enhed: G.xEnhed },
                y: { navn: G.y, enhed: G.yEnhed, min: 0, max: 100, trin: 25 },
                serier: [{
                    type: "soejler", navn: G.navn,
                    punkter: BLANDINGER.map(function (id) {
                        var p = J.post(id);
                        return { x: id.replace(":", " : "), y: p ? Number(p.svar) : 0 };
                    })
                }]
            };
        },

        /* Panelets kort med lydstyrken */
        visKort: function () {
            var J = M.journal, n = J.antal();
            NK.saetTekst("maaling-taeller", n + "/" + BLANDINGER.length);
            var tom = NK.el("maaling-tom");
            if (tom) { tom.hidden = n > 0; NK.saetTekst("maaling-tom", T("tom")); }
            var note = NK.el("graf-note");
            if (note) note.textContent = J.faerdig() ? T("noteFaerdig") : T("note");
        }
    };

    /* Journalen: én post pr. blanding. Facit er lydstyrken, som verden
       regnede den i knaldets oejeblik (M.sidste); oejebliksbilledet er
       blandingen og energien, til tegneserien (K7's anden session). */
    M.journal = NK.Journal.lav({
        id: "knald",
        kraevede: BLANDINGER.slice(),
        tolerance: 0.5,
        facit: function () { return M.sidste ? Math.round(M.sidste.styrke * 100) : null; },
        billede: function () {
            var s = M.sidste || {};
            return { h: s.h, o: s.o, styrke: s.styrke, energi: s.energi };
        }
    });

    NK.MAALING = M;
}());
