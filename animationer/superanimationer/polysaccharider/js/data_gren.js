/* =====================================================================
   data_gren.js - opgaverne paa fane 2 Forgreninger (gen 3, 19. dec. 2026)

   Forsoeg og begreb. Nye fagord: amylopectin, α-1,6-glykosidbinding,
   forgrening, glykogen og ender (4 spoergsmaal). Kaploebet er stilladseret
   efter Niels' gennemsyn (27. dec. 2026): Eleven saetter foerst enzymerne
   paa enderne, og saa kommer et forventningsspoergsmaal (motorens gratis
   gaet). Foerst naar gaettet er afgivet, begynder spaltningen i halv fart.
   Placeringerne ("1. færdig") kommer efter gaettet (R13).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;

    D.GREN_OPG = [
        { id: "amylopectin", navn: "Amylopectin",
          trin: [
              { type: "valg", spm: "Hvad hedder glykosidbindingen i forgreningen?",
                start: function (s) { s.plads.gren = "spm"; s.lys = "gren"; },
                svar: [{ t: "α-1,6", ok: true },
                       { t: "α-1,4", forkl: "α-1,4-bindingerne sidder inde i kæderne. Find tallet på det carbonatom, forgreningen sidder på." },
                       { t: "β-1,6", forkl: "Oxygenatomet i forgreningen peger ned fra carbonatom 1 som i α-glucose." }],
                hint: ["Find tallene på de to carbonatomer, som bindingen i forgreningen forbinder.", "Bindingen går fra carbonatom 1 i den øverste ring.", "Den går til CH₂ på carbonatom 6 i ringen under den."],
                til: "gren", flyvTekst: "α-1,6-glykosidbinding", efter: function (s) { s.plads.gren = "ok"; s.lys = null; },
                slut: "Amylopectin i stivelse har kæder med α-1,4-bindinger og forgreninger med α-1,6-bindinger." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        { id: "kaploeb", navn: "Kapløbet",
          trin: [
              { type: "valg", spm: "Hvilket af de tre molekyler har flest forgreninger?",
                svar: [{ t: "Glykogen", ok: true },
                       { t: "Amylopectin", forkl: "Amylopectin har to forgreninger. Tæl forgreningerne på det nederste molekyle." },
                       { t: "Amylose", forkl: "Amylose er én lang kæde uden forgreninger. Den snor sig som en spiral." }],
                hint: ["En forgrening er et sted, hvor kæden deler sig.", "Amylose har ingen forgreninger.", "Sammenlign amylopectin og glykogen."],
                slut: "Glykogen er bygget som amylopectin, men har endnu flere forgreninger." },
              { type: "handling", spm: "Sæt et enzym på hver ende af kæderne.", el: "mol", boble: "Klik",
                maal: function (s) { return s.paaPlads; },
                goer: function (s) { s.saetPaa(); },
                hint: ["En ende er den sidste glucoseenhed i en kæde eller en forgrening.", "Molekylerne har en gul ramme.", "Klik på molekylerne."],
                svarTekst: "Der sidder et enzym på hver ende." },
              { type: "valg", gaet: true, spm: "Hvert enzym spalter én glucoseenhed af ad gangen. Hvilket molekyle bliver først spaltet helt?",
                svar: [{ t: "Glykogen", ok: true }, { t: "Amylopectin" }, { t: "Amylose" }],
                hint: ["Alle tre molekyler har 30 glucoseenheder.", "Hvert enzym spalter én enhed af ad gangen.", "Sammenlign antallet af enzymer på de tre molekyler."],
                film: function (s) { s.visNr = true; s.spalt(); },
                seIgen: function (s) { s.igen(); },
                imens: "Enzymerne spalter glucoseenhederne af. Bjælkerne til højre viser, hvor meget glucose der er frigivet.",
                slut: "Glykogen blev spaltet først, og amylose blev spaltet sidst." },
              { type: "valg", spm: "Hvorfor frigiver glykogen glucose hurtigst?",
                start: function (s) { s.lys = "glykogen"; },
                svar: [{ t: "Flest ender", ok: true },
                       { t: "Bygget af β-glucose", forkl: "De tre molekyler er bygget af α-glucose. Tæl enderne på hvert molekyle." },
                       { t: "Færre glucoseenheder", forkl: "Alle tre molekyler har 30 glucoseenheder. Tæl enderne på hvert molekyle." }],
                hint: ["Der sad et enzym på hver ende, da spaltningen begyndte.", "Antallet af ender står under navnet.", "Hver forgrening giver en ende mere."],
                efter: function (s) { s.lys = null; },
                slut: "Mange ender giver mange enzymer på én gang. Dyr og mennesker lagrer glucose som glykogen." }
          ],
          faerdig: function (s) { s.faerdig(1); } }
    ];
}());
