/* =====================================================================
   data_ox.js - opgaverne paa fane 1 Oxidationstallet

   Runde T27 (5. dec. 2026). Fanen er bogens figur b4-oxidationstal gjort
   levende: ethanol -> ethanal -> ethansyre. Fuldt stilladseret (R12):
   hvert trin er et valg mellem tre eller én handling (klik paa pilen
   "oxidation").

   Oxidationstallet findes ad elektronegativitetsvejen fra C-bogens 8.3
   (Niels 5. dec. 2026, efter to udkast med "hver binding til H tæller −1":
   "Jeg vil næsten foretrække, at man går elektronegativitetsvejen, og så
   bagefter vurderer hvor mange elektroner, som C-atomer har delvis
   afgivet ... og så kan man tælle op"). Ethanol gaar hele vejen: hvor
   ligger elektronparret i C−H, hvor mange elektroner har carbonatomet
   delvist optaget, hvor ligger parret i C−O, hvor mange har det delvist
   afgivet, og til sidst oxidationstallet. Ethanal og ethansyre spoerger
   kun om det nye (elektronerne til oxygen) og om oxidationstallet.
   Ordene er C-bogens: "delvist afgivet", "delvist optaget", "ligger
   tættest på atomet med den højeste elektronegativitet". Aldrig
   "afgivne/optagne elektroner" (Niels 23. okt. 2026).

   Felterne i et trin er forklaret oeverst i ../faelles/opgavemotor.js.
   Scenen staar i sim_ox.js (s.vis(slot, del, trin) styrer arket).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;

    var TEGN = "Elektroner, som atomet har afgivet, tæller positivt, og elektroner, som det har optaget, tæller negativt.";

    function oxider(i, fra, til, Fra) {
        return { type: "handling", spm: "Klik på pilen for at oxidere " + fra + " til " + til + ".", el: "pil" + i, boble: "Klik",
            maal: function (s) { return s.n > i + 1 && !s.iGang(); },
            klik: function (s) { s.oxider(i); },
            goer: function (s) { s.oxider(i); },
            seIgen: function (s) { s.oxider(i, true); },
            hint: ["Pilen med ordet oxidation står til højre for " + fra + ".", "Pilen har en gul ramme.", "Klik på pilen."],
            svarTekst: Fra + " er oxideret til " + til + "." };
    }

    D.OX_OPG = [
        /* ----- 1. Ethanol: hele vejen fra elektronegativiteten til oxidationstallet ---------- */
        { id: "ethanol", navn: "Ethanol",
          trin: [
              { type: "valg", spm: "Hvor ligger elektronparret i en C−H-binding?", fastOrden: true,
                start: function (s) { s.visEN(); s.visPar(0); s.lys = { slot: 0, el: "H" }; },
                svar: [{ t: "Tættest på carbonatomet", ok: true },
                       { t: "Tættest på hydrogenatomet", forkl: "Elektronparret ligger tættest på atomet med den højeste elektronegativitet. Carbon har 2,5, og hydrogen har 2,1." },
                       { t: "Midt i bindingen", forkl: "Elektronparret ligger kun midt i bindingen, når de to atomer har samme elektronegativitet, som i C−C-bindingen." }],
                hint: ["Elektronegativiteten står øverst til venstre på arket.", "Elektronparret ligger tættest på atomet med den højeste elektronegativitet.", "Carbon har elektronegativiteten 2,5, og hydrogen har 2,1."],
                efter: function (s) { s.lys = null; }, film: function (s) { s.flytPar(0); }, seIgen: function (s) { s.flytPar(0, true); },
                slut: "Carbon har højere elektronegativitet end hydrogen, så elektronparret i en C−H-binding ligger tættest på carbonatomet." },
              { type: "valg", spm: "Hvor mange elektroner har carbonatomet med OH-gruppen delvist optaget fra hydrogen?", fastOrden: true,
                start: function (s) { s.vis(0, "h", 1); s.lys = { slot: 0, el: "H" }; },
                svar: [{ t: "1 elektron", forkl: "Carbonatomet har 2 bindinger til hydrogen." },
                       { t: "2 elektroner", ok: true },
                       { t: "3 elektroner", forkl: "Kun 2 hydrogenatomer er bundet til carbonatomet med OH-gruppen." }],
                hint: ["Hydrogenatomerne med en gul ring er bundet til carbonatomet.", "I hver C−H-binding optager carbonatomet delvist 1 elektron.", "Carbonatomet har 2 bindinger til hydrogen."],
                til: "h0", efter: function (s) { s.vis(0, "h", 2); s.lys = null; },
                slut: "Carbonatomet har delvist optaget 2 elektroner fra hydrogen." },
              { type: "valg", spm: "Hvor ligger elektronparret i C−O-bindingen?", fastOrden: true,
                start: function (s) { s.lys = { slot: 0, el: "O" }; },
                svar: [{ t: "Tættest på carbonatomet", forkl: "Elektronparret ligger tættest på atomet med den højeste elektronegativitet. Oxygen har 3,5, og carbon har 2,5." },
                       { t: "Tættest på oxygenatomet", ok: true },
                       { t: "Midt i bindingen", forkl: "Elektronparret ligger kun midt i bindingen, når de to atomer har samme elektronegativitet." }],
                hint: ["Elektronegativiteten står øverst til venstre på arket.", "Elektronparret ligger tættest på atomet med den højeste elektronegativitet.", "Oxygen har elektronegativiteten 3,5, og carbon har 2,5."],
                efter: function (s) { s.lys = null; }, film: function (s) { s.flytO(0); }, seIgen: function (s) { s.flytO(0, true); },
                slut: "Oxygen har højere elektronegativitet end carbon, så elektronparret i C−O-bindingen ligger tættest på oxygenatomet." },
              { type: "valg", spm: "Hvor mange elektroner har carbonatomet delvist afgivet til oxygen?", fastOrden: true,
                start: function (s) { s.vis(0, "o", 1); s.lys = { slot: 0, el: "O" }; },
                svar: [{ t: "0 elektroner", forkl: "Elektronparret i C−O-bindingen ligger tættest på oxygenatomet. Carbonatomets egen elektron er dermed delvist afgivet." },
                       { t: "1 elektron", ok: true },
                       { t: "2 elektroner", forkl: "Elektronparret består af 1 elektron fra carbon og 1 elektron fra oxygen. Carbonatomet har kun afgivet sin egen." }],
                hint: ["Carbonatomet med OH-gruppen har 1 binding til oxygen.", "Elektronparret består af 1 elektron fra carbon og 1 elektron fra oxygen.", "Carbonatomet har delvist afgivet sin egen elektron i C−O-bindingen."],
                til: "o0", efter: function (s) { s.vis(0, "o", 2); s.lys = null; },
                slut: "Carbonatomet har delvist afgivet 1 elektron til oxygen." },
              { type: "valg", spm: "Hvad er oxidationstallet for carbonatomet med OH-gruppen i ethanol?", fastOrden: true,
                start: function (s) { s.vis(0, "ox", 1); },
                svar: [{ t: "−III", forkl: "−III er oxidationstallet for carbonatomet i CH₃-gruppen, som har delvist optaget 3 elektroner fra hydrogen." },
                       { t: "−I", ok: true },
                       { t: "+I", forkl: "Carbonatomet har optaget flere elektroner, end det har afgivet, så oxidationstallet er negativt." }],
                hint: [TEGN, "Carbonatomet har afgivet 1 elektron og optaget 2 elektroner.", "+1 − 2 = −1, som skrives −I."],
                til: "ox0", efter: function (s) { s.vis(0, "h", 4); s.vis(0, "o", 4); s.vis(0, "ox", 2); },
                slut: "Carbonatomet med OH-gruppen har optaget én elektron mere, end det har afgivet, så oxidationstallet er −I." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        /* ----- 2. Ethanal: den foerste oxidation ---------------------------------------------- */
        { id: "ethanal", navn: "Ethanal",
          trin: [
              oxider(0, "ethanol", "ethanal", "Ethanol"),
              { type: "valg", spm: "Hvilket atom mistede carbonatomet med OH-gruppen i ethanol?", fastOrden: true,
                start: function (s) { s.lys = { slot: 1, c: true }; },
                svar: [{ t: "Et hydrogenatom", ok: true },
                       { t: "Et oxygenatom", forkl: "Oxygenatomet er bundet til carbonatomet i ethanal med en dobbeltbinding." },
                       { t: "Et carbonatom", forkl: "Ethanal har 2 carbonatomer ligesom ethanol. Atomerne med en gul ring blev fjernet ved oxidationen." }],
                hint: ["Se igen viser oxidationen én gang til. Atomerne, der bliver fjernet, har en gul ring.", "Carbonatomet med OH-gruppen har 2 hydrogenatomer i ethanol og 1 hydrogenatom i ethanal.", "Hydrogenatomet i OH-gruppen bliver også fjernet."],
                efter: function (s) { s.lys = null; },
                slut: "Carbonatomet og OH-gruppen mistede hver et hydrogenatom, så C−O-bindingen blev til en dobbeltbinding." },
              { type: "valg", spm: "Hvor mange elektroner har carbonatomet delvist afgivet til oxygen?", fastOrden: true,
                start: function (s) { s.vis(1, "h", 2); s.vis(1, "o", 1); s.lys = { slot: 1, el: "O" }; },
                svar: [{ t: "1 elektron", forkl: "Dobbeltbindingen består af 2 elektronpar. Carbonatomet har delvist afgivet sin egen elektron i hvert af dem." },
                       { t: "2 elektroner", ok: true },
                       { t: "4 elektroner", forkl: "Hvert elektronpar består af 1 elektron fra carbon og 1 elektron fra oxygen. Carbonatomet har kun afgivet sine egne." }],
                hint: ["En dobbeltbinding består af 2 elektronpar.", "Begge elektronpar ligger tættest på oxygenatomet.", "Carbonatomet har delvist afgivet 1 elektron i hvert elektronpar."],
                til: "o1", efter: function (s) { s.vis(1, "o", 2); s.lys = null; },
                slut: "Begge elektronpar i dobbeltbindingen ligger tættest på oxygenatomet, så carbonatomet har delvist afgivet 2 elektroner." },
              { type: "valg", spm: "Hvad er oxidationstallet for carbonatomet i aldehydgruppen?", fastOrden: true,
                start: function (s) { s.vis(1, "ox", 1); },
                svar: [{ t: "−I", forkl: "−I er oxidationstallet i ethanol. I ethanal har carbonatomet afgivet 2 elektroner og optaget 1 elektron." },
                       { t: "+I", ok: true },
                       { t: "+III", forkl: "Carbonatomet har også optaget 1 elektron fra hydrogen, og den tæller negativt." }],
                hint: [TEGN, "Carbonatomet har afgivet 2 elektroner og optaget 1 elektron.", "+2 − 1 = +1, som skrives +I."],
                til: "ox1", efter: function (s) { s.vis(1, "h", 4); s.vis(1, "o", 4); s.vis(1, "ox", 2); },
                slut: "Carbonatomet i aldehydgruppen har afgivet én elektron mere, end det har optaget, så oxidationstallet er +I." },
              { type: "valg", spm: "Hvor meget steg oxidationstallet ved oxidationen af ethanol?", fastOrden: true,
                start: function (s) { s.vis(0, "stiger", 1); },
                svar: [{ t: "Det steg 1", forkl: "Stigningen fra −I til +I er +1 − (−1) = 2." },
                       { t: "Det steg 2", ok: true },
                       { t: "Det faldt 2", forkl: "+I er større end −I. Ved en oxidation stiger oxidationstallet." }],
                hint: ["Oxidationstallet er −I i ethanol og +I i ethanal.", "Stigningen er det nye oxidationstal minus det gamle.", "+1 − (−1) = 2."],
                til: "stiger0", efter: function (s) { s.vis(0, "stiger", 2); },
                slut: "Ved oxidationen af ethanol til ethanal steg oxidationstallet 2, fra −I til +I." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- 3. Ethansyre: den anden oxidation ---------------------------------------------- */
        { id: "ethansyre", navn: "Ethansyre",
          trin: [
              oxider(1, "ethanal", "ethansyre", "Ethanal"),
              { type: "valg", spm: "Hvad blev hydrogenatomet i aldehydgruppen erstattet af?", fastOrden: true,
                start: function (s) { s.lys = { slot: 2, c: true }; },
                svar: [{ t: "En OH-gruppe", ok: true },
                       { t: "En carbonylgruppe", forkl: "Carbonylgruppen, C=O, fandtes allerede i ethanal, før hydrogenatomet blev erstattet." },
                       { t: "En CH₃-gruppe", forkl: "Ethansyre har 2 carbonatomer ligesom ethanal. CH₃-gruppen fandtes allerede i ethanal." }],
                hint: ["Se igen viser oxidationen én gang til. Hydrogenatomet med den gule ring bliver erstattet.", "Et oxygenatom bliver sat ind mellem carbonatomet og hydrogenatomet.", "Et oxygenatom og et hydrogenatom udgør tilsammen en OH-gruppe."],
                efter: function (s) { s.lys = null; },
                slut: "Hydrogenatomet i aldehydgruppen blev erstattet af en OH-gruppe, så carbonatomet fik et oxygenatom mere." },
              { type: "valg", spm: "Hvor mange elektroner har carbonatomet delvist afgivet til oxygen?", fastOrden: true,
                start: function (s) { s.vis(2, "h", 2); s.vis(2, "o", 1); s.lys = { slot: 2, el: "O" }; },
                svar: [{ t: "2 elektroner", forkl: "Carbonatomet har også delvist afgivet 1 elektron i bindingen til OH-gruppen." },
                       { t: "3 elektroner", ok: true },
                       { t: "6 elektroner", forkl: "Hvert elektronpar består af 1 elektron fra carbon og 1 elektron fra oxygen. Carbonatomet har kun afgivet sine egne." }],
                hint: ["Carbonatomet har en dobbeltbinding og en enkeltbinding til oxygen.", "Der er 3 elektronpar mellem carbonatomet og oxygenatomerne.", "Carbonatomet har delvist afgivet 1 elektron i hvert elektronpar."],
                til: "o2", efter: function (s) { s.vis(2, "o", 2); s.lys = null; },
                slut: "Carbonatomet har delvist afgivet 2 elektroner i dobbeltbindingen og 1 elektron i bindingen til OH-gruppen." },
              { type: "valg", spm: "Hvad er oxidationstallet for carbonatomet i carboxylgruppen?", fastOrden: true,
                start: function (s) { s.vis(2, "ox", 1); },
                svar: [{ t: "+I", forkl: "+I er oxidationstallet i ethanal. I ethansyre har carbonatomet afgivet 3 elektroner og ikke optaget nogen." },
                       { t: "+II", forkl: "Carbonatomet har afgivet 3 elektroner og har ingen bindinger til hydrogen." },
                       { t: "+III", ok: true }],
                hint: ["Carbonatomet i carboxylgruppen har ingen bindinger til hydrogen.", "Carbonatomet har afgivet 3 elektroner og ikke optaget nogen.", "+3 skrives +III."],
                til: "ox2", efter: function (s) { s.vis(2, "h", 4); s.vis(2, "o", 4); s.vis(2, "ox", 2); s.vis(1, "stiger", 2); },
                slut: "Oxidationstallet steg igen 2, fra +I i ethanal til +III i ethansyre." },
              { type: "valg", spm: "Kan ethansyre oxideres videre på samme måde som ethanol?", fastOrden: true,
                start: function (s) { s.lys = { slot: 2, c: true }; },
                svar: [{ t: "Ja, én gang til", forkl: "Ved hver oxidation mister carbonatomet et hydrogenatom. Carbonatomet i carboxylgruppen har intet hydrogenatom." },
                       { t: "Ja, to gange til", forkl: "Carbonatomet med OH-gruppen i ethanol havde 2 hydrogenatomer. De to oxidationer har fjernet dem begge." },
                       { t: "Nej", ok: true }],
                hint: ["Ved hver oxidation mister carbonatomet med den funktionelle gruppe et hydrogenatom.", "Tæl hydrogenatomerne på carbonatomet i carboxylgruppen.", "Carbonatomet i carboxylgruppen har intet hydrogenatom."],
                efter: function (s) { s.lys = null; },
                slut: "Carbonatomet i carboxylgruppen har intet hydrogenatom, så ethansyre oxideres ikke videre på denne måde." }
          ],
          faerdig: function (s) { s.faerdig(2); } }
    ];
}());
