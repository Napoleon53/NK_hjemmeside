/* =====================================================================
   forloeb.js - trinnene i sc1.3, skrevet som betingelser

   Motoren staar i ../../laboratoriet/js/forloeb.js og sproget i
   ../../laboratoriet/js/vilkaar.js. Her staar kun, hvornaar hvert trin
   er gjort. Teksterne staar i js/tekst.js.

   Reglen er den samme som i de andre forsoeg: et trin afgoeres af, hvad
   der STAAR paa bordet. Glasset er fyldt, naar der ER 60 mL gas i det
   (vilkaaret gas, K7) - ikke naar der er klikket seks gange. En maaling
   er noget, der er sket, og den staar i journalen »knald«
   (js/maaling.js): trin 2 er gjort, naar den foerste er noteret, og trin
   3, naar alle syv er.

   Den gamle sc1.3 havde tre trin, der gik i ring for hver blanding (fyld,
   antaend, aflaes). Her er ringen ét trin - »prøv alle syv« - for et
   forloeb gaar kun fremad, og aflaesningen er grafen, der fyldes af sig
   selv. Til sidst slukkes braenderen.

   K7's anden session: udloeseren »se_fuldt« tager tegneseriens foerste
   oejeblik (js/serie.js), og »afsluttet« saetter det flag, der laaser
   tegneserien op (js/app.js).

   K7's tredje session: Kemichaels to bemaerkninger fra den gamle sc1.3 -
   gas i et fuldt glas anden gang (»overfyldt«) og glasset, der knaekkede
   ved det kraftigste knald (»knaek«, paaskeaegget) - og »slukket« venter,
   mens han er i gang: vandet, der slukkede flammen, toerrer han op, og
   braenderen taender han selv bagefter (laerer.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.TEKST.trin;

    /* Glasset er fuldt: gassen staar helt ned til aabningen (60 mL) */
    var FULDT = { beholder: "glas", gas: { over: 59.5 } };

    /* Forsoeget er slut: alle syv blandinger er proevet, og braenderen er
       slukket - det samme som de to sidste trin */
    var SLUT = { alle: [{ journal: "knald", faerdig: true }, { beholder: "braender", taendt: false }] };

    /* Tegneseriens oejeblik (js/serie.js): glassets gas, som den er nu */
    function se(navn) {
        return { kald: function () { NK.SERIE.se(navn, NK.Side.nu.bord()); } };
    }

    /* Han rydder op (laererUheld koerer scenen »spild«): efter vandet, der
       slukkede flammen, slutter oprydningen med, at han taender braenderen,
       saa det skal ikke ogsaa siges. En replik, han er i gang med, venter
       udloeseren ikke paa - den kommer bagefter. */
    function ledig(bord) { return !(bord.laerer && bord.laerer.scene && bord.laerer.scene.navn === "spild"); }

    function trin(id, naar, peg) {
        var t = T[id];
        return { id: id, kort: t.kort, tekst: t.tekst, hint: t.hint, sig: t.sig, peg: peg, naar: naar };
    }

    NK.FORLOEB = {
        /* Hvad hvert trin bygger paa (motorens forloeb.js). Et flueben er et
           svar paa, at eleven er kommet hertil - ikke paa, at noget paa
           bordet tilfaeldigvis passer (Niels 27/12). Trin, der ikke staar
           her, kraever alle trinnene foer dem. */
        raekkefoelge: true,
        trin: [
            trin("fyld", FULDT, "h2"),
            trin("antaend", { journal: "knald", noterede: { over: 0 } }, "braender"),
            trin("alle", { journal: "knald", faerdig: true }, "glas"),
            trin("sluk", { beholder: "braender", taendt: false }, "braender")
        ],

        udloesere: [
            /* De foerste bobler i glasset: han siger, hvad der sker. 5 mL er
               en halv portion, og i: 1, saa det kan ses */
            {
                id: "bobler",
                i: 1,
                naar: { beholder: "glas", gas: { over: 5 } },
                saa: [{ sig: NK.TEKST["sig-bobler"], peg: "glas", udtryk: "mild", slags: "info" }]
            },

            /* Glasset er fuldt i karret for foerste gang: tegneseriens
               billede af det. Helt fuldt (59,99 og ikke trinnets 59,5), saa
               den sidste boble er oppe og tallene er hele portioner, og
               med det samme - en hurtig elev har glasset i flammen et
               halvt sekund efter. I karret, for et glas, der er loeftet for
               tidligt, er ogsaa fuldt - af gas og luft (vilkaaret staarI
               kender karret, K7). */
            { id: "se_fuldt", naar: { beholder: "glas", gas: { over: 59.99 }, staarI: "kar" }, saa: [se("fuldt")] },

            /* Forsoeget er slut: tegneseriens laas (js/app.js). Et flag og
               ikke vilkaaret selv, saa serien bliver aaben, ogsaa hvis
               braenderen taendes igen bagefter - det er sket. */
            { id: "afsluttet", naar: SLUT, saa: [{ flag: "afsluttet" }] },

            /* Braenderen er slukket - af vandet fra et glas, der ikke var
               fuldt, eller af eleven - mens der stadig er blandinger at
               proeve: han siger, hvordan den taendes igen. Efter tre
               sekunder, og ikke oftere end hvert halve minut. */
            {
                id: "slukket",
                i: 3,
                igen: 30,
                naar: { alle: [{ beholder: "braender", taendt: false }, { ikke: { journal: "knald", faerdig: true } }, { proev: ledig }] },
                saa: [{ sig: NK.TEKST["sig-slukket"], peg: "braender", udtryk: "skeptisk", slags: "advarsel" }]
            },

            /* Gas i et fuldt glas anden gang: resten gaar til loftet. Karret
               taeller, hvor mange portioner der er boblet ud under kanten
               (bord.js, K7). Én gang. */
            {
                id: "overfyldt",
                naar: { proev: function (bord) { return !!bord.g.kar && (bord.g.kar.overfyldt || 0) >= 2; } },
                saa: [{ sig: NK.TEKST["sig-overfyldt"], peg: "glas", udtryk: "skeptisk", slags: "info" }]
            },

            /* Paaskeaegget (knaekker paa glassets post, js/opstilling.js):
               glasset knaekkede ved det kraftigste knald. Han har fejet og
               stillet et nyt i karret, foer han siger det - replikken venter
               paa oprydningen. */
            {
                id: "knaek",
                i: 1,
                naar: { proev: function (bord) { return !!bord.haendt.knust_glas; } },
                saa: [{ sig: NK.TEKST["sig-knaek"], peg: "glas", udtryk: "mild", slags: "info" }]
            }
        ],

        /* Ingen udloeser saetter flag fra kode */
        flagFraKode: [],

        slutTekst: NK.TEKST["forloeb-slut"]
    };
}());
