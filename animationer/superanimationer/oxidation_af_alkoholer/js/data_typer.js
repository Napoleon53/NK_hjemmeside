/* =====================================================================
   data_typer.js - opgaverne paa fane 2 Hvad dannes?

   Runde T27 (5. dec. 2026). Bogens figur b4-oxidation-oversigt bygges op
   paa et ark, én raekke ad gangen (R13), og ved siden af staar et
   reagensglas med alkoholen og en draabeflaske med kaliumpermanganat i
   neutral opløsning (B4.2): violet permanganat bliver til et brunt bundfald
   af mangan(IV)oxid, naar det oxiderer alkoholen (fra 14. dec. 2026; foer sur
   opløsning og farveloese mangan(II)ioner, som Niels slettede i B4.2). Pointen fra fane 1 gaar
   igen: antallet af H paa carbonatomet med OH-gruppen afgoer, hvor mange
   gange alkoholen kan oxideres. Spillet paa tid (R26) staar i D.SPIL_OPG og
   har sin egen fane 4, Highscore (T28c).

   9. dec. 2026: kaliumdichromat er skiftet ud med kaliumpermanganat i sur
   opløsning (Niels: ingen dichromat i B-bogen og dens animationer, for man
   maa ikke lave oevelser med det).

   Sprogrunden samme dag: hvert spoergsmaal naevner selv alkoholen og
   carbonatomet, "Tilsæt" i stedet for "Dryp", og bogens ord om
   carbonylgruppen (B4.3: for enden af kaeden = aldehyd, inde i kaeden =
   keton).

   Scenen staar i sim_typer.js. s.vis(raekke, del, trin) styrer arket.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;

    /* Et stofnavn deles ikke ved bindestregerne (ordsamler U+2060 efter hver) */
    function hel(navn) { return navn.replace(/-/g, "-\u2060"); }

    var NAB_HINT = ["Carbonatomet med OH-gruppen har en gul ring.",
        "En zigzagformel har et carbonatom i hver ende og i hvert knæk.",
        "Tæl stregerne fra carbonatomet med OH-gruppen til andre carbonatomer."];
    var H_HINT = ["Carbon danner altid 4 bindinger.", "Tæl bindingerne fra carbonatomet med OH-gruppen til C og O.",
        "De resterende bindinger fra carbonatomet er bindinger til H."];

    function dryp(r, tekst, mere) {
        return { type: "handling", spm: tekst, el: "flaske", boble: "Klik",
            maal: function (s) { return s.dryppet > (mere ? 1 : 0) && !s.iGang(); },
            klik: function (s) { s.dryp(); },
            goer: function (s) { s.dryp(); },
            seIgen: function (s) { s.dryp(true); },
            hint: ["Dråbeflasken med kaliumpermanganat står til højre for reagensglasset.", "Dråbeflasken har en gul ramme.", "Klik på dråbeflasken."],
            svarTekst: "Kaliumpermanganat er tilsat reagensglasset." };
    }

    D.TYPE_OPG = [
        /* ----- 1. Primaer alkohol: propan-1-ol til propanal ---------------------------------- */
        { id: "primaer", navn: "Primær alkohol",
          trin: [
              dryp(0, "Tilsæt kaliumpermanganat til propan-1-ol med dråbeflasken."),
              { type: "valg", spm: "Hvad viser det brune bundfald i glasset med propan-1-ol?", fastOrden: true,
                svar: [{ t: "Propan-1-ol er oxideret", ok: true },
                       { t: "Propan-1-ol er fordampet", forkl: "Bundfaldet kommer fra permanganat. Violet permanganat bliver til et brunt bundfald af mangan(IV)oxid, når det oxiderer et andet stof." },
                       { t: "Der sker ingen reaktion", forkl: "Et bundfald viser, at der sker en reaktion. Violet permanganat bliver reduceret til brunt mangan(IV)oxid." }],
                hint: ["Det brune bundfald kommer fra permanganat.", "I neutral opløsning bliver violet permanganat reduceret til et brunt bundfald af mangan(IV)oxid.", "Når permanganat bliver reduceret, bliver alkoholen oxideret."],
                slut: "Permanganat er reduceret til brunt mangan(IV)oxid, så propan-1-ol er blevet oxideret." },
              { type: "valg", spm: "Hvor mange andre carbonatomer er carbonatomet med OH-gruppen i propan-1-ol bundet til?", fastOrden: true,
                start: function (s) { s.vis(0, "type", 1); s.lys = { r: 0, i: 0 }; },
                svar: [{ t: "Ét carbonatom", ok: true },
                       { t: "To carbonatomer", forkl: "Carbonatomet med OH-gruppen sidder for enden af kæden." },
                       { t: "Tre carbonatomer", forkl: "Bindingen til OH-gruppen er en binding til oxygen." }],
                hint: NAB_HINT, til: "type0", efter: function (s) { s.vis(0, "type", 2); },
                slut: "Ét andet carbonatom gør propan-1-ol til en primær alkohol." },
              { type: "valg", spm: "Hvor mange hydrogenatomer har carbonatomet med OH-gruppen i propan-1-ol?", fastOrden: true,
                start: function (s) { s.vis(0, "h", 1); s.lys = { r: 0, i: 0 }; },
                svar: [{ t: "1", forkl: "Carbon danner 4 bindinger. Kun 2 af dem er bindinger til C og O." },
                       { t: "2", ok: true },
                       { t: "3", forkl: "Med 3 hydrogenatomer ville carbonatomet have 5 bindinger." }],
                hint: H_HINT, til: "hc0", efter: function (s) { s.vis(0, "h", 2); s.lys = null; },
                slut: "Ved hver oxidation mister carbonatomet ét af de 2 hydrogenatomer." },
              { type: "valg", spm: "Hvilken stofklasse hører propanal til?",
                start: function (s) { s.lys = { r: 0, i: 1 }; },
                svar: [{ t: "Et aldehyd", ok: true },
                       { t: "En keton", forkl: "I en keton sidder carbonylgruppen inde i kæden. I propanal sidder den for enden af kæden." },
                       { t: "En carboxylsyre", forkl: "En carboxylsyre har en OH-gruppe på carbonatomet i carbonylgruppen. Propanal har ingen OH-gruppe." }],
                hint: ["Carbonatomet med den gule ring er carbonatomet i carbonylgruppen, C=O.", "Carbonylgruppen i propanal sidder for enden af kæden.", "Et stof med carbonylgruppen for enden af kæden er et aldehyd."],
                til: "kl0_1", efter: function (s) { s.vis(0, "kl1", 2); s.lys = null; },
                slut: "Carbonylgruppen i propanal sidder for enden af kæden, så propanal er et aldehyd." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        /* ----- 2. Videre til propansyre ------------------------------------------------------ */
        { id: "videre", navn: "Videre til en syre",
          trin: [
              dryp(0, "Tilsæt mere kaliumpermanganat til propanal i reagensglasset.", true),
              { type: "valg", spm: "Hvilken stofklasse hører propansyre til?",
                start: function (s) { s.lys = { r: 0, i: 2 }; },
                svar: [{ t: "En carboxylsyre", ok: true },
                       { t: "Et aldehyd", forkl: "Propanal er aldehydet. Propansyre har en OH-gruppe på carbonatomet i carbonylgruppen." },
                       { t: "En keton", forkl: "I en keton sidder carbonylgruppen inde i kæden uden en OH-gruppe på carbonatomet." }],
                hint: ["Se på carbonatomet med den gule ring i propansyre.", "Carbonatomet har både en dobbeltbinding til O og en OH-gruppe.", "En carbonylgruppe og en OH-gruppe på samme carbonatom udgør en carboxylgruppe."],
                til: "kl0_2", efter: function (s) { s.vis(0, "kl2", 2); s.lys = null; },
                slut: "Propansyre har en carboxylgruppe og er derfor en carboxylsyre." },
              { type: "valg", spm: "Hvor mange gange er propan-1-ol blevet oxideret i reagensglasset?", fastOrden: true,
                start: function (s) { s.lys = { r: 0, i: 0 }; },
                svar: [{ t: "Én gang", forkl: "Rækken på arket har to pile med ordet oxidation. Propan-1-ol er oxideret til propanal og derefter til propansyre." },
                       { t: "To gange", ok: true },
                       { t: "Tre gange", forkl: "Carbonatomet med OH-gruppen havde kun 2 hydrogenatomer og mister ét ved hver oxidation." }],
                hint: ["Tæl pilene med ordet oxidation i rækken med propan-1-ol.", "Ved hver oxidation mister carbonatomet med OH-gruppen et hydrogenatom.", "Carbonatomet med OH-gruppen i propan-1-ol havde 2 hydrogenatomer."],
                efter: function (s) { s.lys = null; },
                slut: "Propan-1-ol er oxideret to gange, fordi carbonatomet med OH-gruppen havde 2 hydrogenatomer." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- 3. Sekundaer alkohol: propan-2-ol til propanon -------------------------------- */
        { id: "sekundaer", navn: "Sekundær alkohol",
          trin: [
              { type: "valg", spm: "Hvor mange andre carbonatomer er carbonatomet med OH-gruppen i propan-2-ol bundet til?", fastOrden: true,
                start: function (s) { s.vis(1, "type", 1); s.lys = { r: 1, i: 0 }; },
                svar: [{ t: "Ét carbonatom", forkl: "Carbonatomet med OH-gruppen sidder inde i kæden." },
                       { t: "To carbonatomer", ok: true },
                       { t: "Tre carbonatomer", forkl: "Den tredje streg fra carbonatomet er bindingen til OH-gruppen." }],
                hint: NAB_HINT, til: "type1", efter: function (s) { s.vis(1, "type", 2); },
                slut: "To andre carbonatomer gør propan-2-ol til en sekundær alkohol." },
              { type: "valg", spm: "Hvor mange hydrogenatomer har carbonatomet med OH-gruppen i propan-2-ol?", fastOrden: true,
                start: function (s) { s.vis(1, "h", 1); s.lys = { r: 1, i: 0 }; },
                svar: [{ t: "0", forkl: "Carbon danner 4 bindinger. Kun 3 af dem er bindinger til C og O." },
                       { t: "1", ok: true },
                       { t: "2", forkl: "Med 2 hydrogenatomer ville carbonatomet have 5 bindinger." }],
                hint: H_HINT, til: "hc1", efter: function (s) { s.vis(1, "h", 2); s.lys = null; },
                slut: "Med 1 hydrogenatom kan propan-2-ol kun oxideres én gang." },
              dryp(1, "Tilsæt kaliumpermanganat til propan-2-ol med dråbeflasken."),
              { type: "valg", spm: "Hvilken stofklasse hører propanon til?",
                start: function (s) { s.lys = { r: 1, i: 1 }; },
                svar: [{ t: "En keton", ok: true },
                       { t: "Et aldehyd", forkl: "I et aldehyd sidder carbonylgruppen for enden af kæden. I propanon sidder den inde i kæden." },
                       { t: "En carboxylsyre", forkl: "En carboxylsyre har en OH-gruppe på carbonatomet i carbonylgruppen. Propanon har ingen OH-gruppe." }],
                hint: ["Carbonatomet med den gule ring er carbonatomet i carbonylgruppen, C=O.", "Carbonylgruppen i propanon sidder inde i kæden.", "Et stof med carbonylgruppen inde i kæden er en keton."],
                til: "kl1_1", efter: function (s) { s.vis(1, "kl1", 2); s.lys = null; },
                slut: "Carbonylgruppen i propanon sidder inde i kæden, så propanon er en keton." },
              dryp(1, "Tilsæt mere kaliumpermanganat til propanon i reagensglasset.", true),
              { type: "valg", spm: "Hvorfor skifter de nye dråber permanganat ikke farve i propanon?",
                svar: [{ t: "Propanon oxideres ikke videre", ok: true },
                       { t: "Permanganat er brugt op", forkl: "De nye dråber tilfører nyt permanganat til reagensglasset." },
                       { t: "Opløsningen er for kold", forkl: "Propan-2-ol blev oxideret ved samme temperatur i samme reagensglas." }],
                hint: ["Se igen viser de nye dråber én gang til.", "Permanganat skifter kun farve, når det oxiderer et andet stof.", "Carbonatomet i carbonylgruppen i propanon har intet hydrogenatom."],
                efter: function (s) { s.vis(1, "slut", 2); },
                slut: "Carbonatomet i carbonylgruppen i propanon har intet hydrogenatom. Propanon oxideres derfor ikke videre, så permanganat forbliver violet." }
          ],
          faerdig: function (s) { s.faerdig(2); } },

        /* ----- 4. Tertiaer alkohol: 2-methylpropan-2-ol -------------------------------------- */
        { id: "tertiaer", navn: "Tertiær alkohol",
          trin: [
              { type: "valg", spm: "Hvor mange andre carbonatomer er carbonatomet med OH-gruppen i 2-methylpropan-2-ol bundet til?", fastOrden: true,
                start: function (s) { s.vis(2, "type", 1); s.lys = { r: 2, i: 0 }; },
                svar: [{ t: "Ét carbonatom", forkl: "Carbonatomet med OH-gruppen sidder ved en forgrening." },
                       { t: "To carbonatomer", forkl: "Den lodrette streg går også til et carbonatom." },
                       { t: "Tre carbonatomer", ok: true }],
                hint: NAB_HINT, til: "type2", efter: function (s) { s.vis(2, "type", 2); },
                slut: "Tre andre carbonatomer gør 2-methylpropan-2-ol til en tertiær alkohol." },
              { type: "valg", spm: "Hvor mange hydrogenatomer har carbonatomet med OH-gruppen i " + hel("2-methylpropan-2-ol") + "?", fastOrden: true,
                start: function (s) { s.vis(2, "h", 1); s.lys = { r: 2, i: 0 }; },
                svar: [{ t: "0", ok: true },
                       { t: "1", forkl: "Alle 4 bindinger fra carbonatomet er bindinger til C og O." },
                       { t: "2", forkl: "Med 2 hydrogenatomer ville carbonatomet have 6 bindinger." }],
                hint: H_HINT, til: "hc2", efter: function (s) { s.vis(2, "h", 2); s.lys = null; },
                slut: "Carbonatomet har intet hydrogenatom at miste ved en oxidation." },
              dryp(2, "Tilsæt kaliumpermanganat til 2-methylpropan-2-ol med dråbeflasken."),
              { type: "valg", spm: "Hvad viser den violette farve i glasset med 2-methylpropan-2-ol?",
                svar: [{ t: "2-methylpropan-2-ol oxideres ikke", ok: true },
                       { t: "Der dannes en keton", forkl: "Dannes der en keton, bliver opløsningen brun som med propan-2-ol." },
                       { t: "Der dannes et aldehyd", forkl: "Dannes der et aldehyd, bliver opløsningen brun som med propan-1-ol." }],
                hint: ["Violet permanganat bliver til et brunt bundfald af mangan(IV)oxid, når det oxiderer et andet stof.", "Opløsningen er violet efter tilsætningen af kaliumpermanganat.", "Carbonatomet med OH-gruppen i 2-methylpropan-2-ol har intet hydrogenatom."],
                efter: function (s) { s.vis(2, "slut", 2); },
                slut: "Carbonatomet med OH-gruppen har intet hydrogenatom, så en tertiær alkohol oxideres ikke." }
          ],
          faerdig: function (s) { s.faerdig(3); } }
    ];

    /* Highscorefanen (R26, T28c 5. dec. 2026): spillet paa tid har sin egen fane 4 */
    D.SPIL_OPG = [
        /* Spillet: nye alkoholer i bogens tre raekker (R26) */
        { id: "spil", navn: "Highscore",
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "sb4.4-typer", titel: "Sortér alkoholerne på tid", runder: 10, bonusTid: 10,
                        regel: "Til højre står navnet på en ny alkohol. Klik på den række på arket, der har samme type alkohol. Et hurtigt svar giver flere point.",
                        tillad: ["r0", "r1", "r2"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function (s) { return "Er " + s.spil.alk.navn + " en primær, sekundær eller tertiær alkohol?"; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];
}());
