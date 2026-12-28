/* =====================================================================
   data_kort.js - opgaverne paa fane 2 Syntesekortet (gen 3, 19. dec. 2026)

   Bogens B4.7 "En syntese kraever ofte flere trin" med gen 2's ordrer.
   Nye fagord: syntese i flere trin, oxidation, primaer og sekundaer alkohol,
   aldehyd, keton og addition. Foerste opgave i trin med handlinger (R12),
   derefter faerre. Opgave 3 er bogens eksempel "Fra ethen til
   ethyl(ethanoat)". Udfordringen (R29) er en ester, hvor begge dele kommer
   fra den samme alkohol.

   Rettet efter Niels 27. dec. 2026: Kortet viser kun de kasser, opgaven
   bruger, og de kommer frem undervejs. Maalet staar paa kortet og ikke over
   kolben. Butansyren renses, og esteren laves i et nyt forsoeg, for der er
   meget vand i kolben efter oxidationen. "Hvor mange trin har syntesen?"
   er taget ud: Svaret afhaenger af, hvad man taeller med.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;

    var KMNO4 = { id: "ox", navn: "kaliumpermanganat", etiket: "KMnO₄(aq)" };
    var SVOVL = { id: "svovl", navn: "svovlsyre", etiket: "H₂SO₄" };
    function med(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

    /* Uden en alken er der plads til laengere pile (kassernes y paa kortet) */
    var HOEJ = { alkohol: 16, aldehyd: 157, syre: 298 };

    D.KORT = [
        { id: "ananas", maal: "ethyl(butanoat)", maalKasse: "ester", raekke: HOEJ, linje: "Esteren skal bruges i ananasjuice.",
          med: "med ethanol",
          flasker: [{ id: "butansyre", navn: "butansyre", etiket: "C₃H₇COOH", pos: 0 },
                    { id: "alk", navn: "butan-1-ol", etiket: "C₄H₉OH", pos: 0 },
                    med(KMNO4, { pos: 2 }),
                    { id: "ren", navn: "ren butansyre", etiket: "C₃H₇COOH", pos: 0 },
                    { id: "eth", navn: "ethanol", etiket: "C₂H₅OH", pos: 1 },
                    med(SVOVL, { pos: 2 })],
          start: function (s) { s.saetStof("ester", "ethyl(butanoat)"); s.frem(["ester"]); },
          faerdig: function (s) {
              s.saetStof("syre", "butansyre"); s.saetStof("alkohol", "butan-1-ol"); s.saetStof("aldehyd", "butanal");
              s.frem(["syre", "alkohol", "aldehyd"], ["prim", "ox2", "kond"]);
              s.lys = { prim: true, ox2: true, kond: true };
              s.forsoeg = FORSOEG.ananas2;
              ["ren", "eth", "svovl"].forEach(function (id) { s.lab.vis(id, true); });
              s.lab.saet({ niv: 0.5, koger: 1, brugt: ["ren", "eth", "svovl"] });
              s.lavet = { syre: true, ren: true, ester: true };
              s.leveret = true;
          } },
        { id: "acetone", maal: "propanon", maalKasse: "keton", raekke: { keton: 110, alkohol: 256 }, linje: "Det kaldes også acetone.",
          flasker: [{ id: "alk", navn: "propan-2-ol", etiket: "C₃H₇OH", pos: 0 }, med(KMNO4, { pos: 2 })],
          start: function (s) { s.saetStof("keton", "propanon"); s.frem(["keton"]); s.udenKlasse = "keton"; },
          faerdig: function (s) {
              s.saetStof("alkohol", "propan-2-ol"); s.udenKlasse = null;
              s.frem(["alkohol"], ["sek"]);
              s.lys = { sek: true };
              s.forsoeg = FORSOEG.acetone;
              s.lab.vis("alk", true); s.lab.vis("ox", true);
              s.lab.saet({ niv: 0.32, koger: 1, farve: NK.Lab.V.mangan, brugt: ["alk", "ox"] });
              s.lavet = { keton: true };
              s.leveret = true;
          } },
        { id: "ethen", maal: "ethyl(ethanoat)", maalKasse: "ester", raekke: { alken: 72, alkohol: 72, aldehyd: 185, syre: 298 }, linje: "Limfabrikken har kun ethen på lageret.",
          med: "med ethanol",
          flasker: [],
          start: function (s) { s.saetStof("alken", "ethen"); s.saetStof("ester", "ethyl(ethanoat)"); s.frem(["ester", "alken"]); },
          faerdig: function (s) {
              s.saetStof("alkohol", "ethanol"); s.saetStof("syre", "ethansyre"); s.saetStof("aldehyd", "ethanal");
              s.frem(["alkohol", "syre", "aldehyd"], ["add", "prim", "ox2", "kond"]);
              s.lys = { add: true, prim: true, ox2: true, kond: true };
              s.leveret = true;
          } },
        { id: "propyl", maal: "propyl(propanoat)", maalKasse: "ester", raekke: HOEJ, linje: "Parfumeriet har kun propan-1-ol på lageret.",
          med: "med propan-1-ol",
          flasker: [{ id: "alk", navn: "propan-1-ol", etiket: "C₃H₇OH", pos: 0 }, med(KMNO4, { pos: 2 }),
                    { id: "ren", navn: "ren propansyre", etiket: "C₂H₅COOH", pos: 0 },
                    { id: "alk2", navn: "propan-1-ol", etiket: "C₃H₇OH", pos: 1 }, med(SVOVL, { pos: 2 })],
          start: function (s) { s.saetStof("alkohol", "propan-1-ol"); s.saetStof("ester", "propyl(propanoat)"); s.frem(["ester", "alkohol"]); },
          faerdig: function (s) {
              s.saetStof("syre", "propansyre"); s.saetStof("aldehyd", "propanal");
              s.frem(["syre", "aldehyd"], ["prim", "ox2", "kond"]);
              s.lys = { prim: true, ox2: true, kond: true };
              s.forsoeg = FORSOEG.propyl2;
              ["ren", "alk2", "svovl"].forEach(function (id) { s.lab.vis(id, true); });
              s.lab.saet({ niv: 0.5, koger: 1, brugt: ["ren", "alk2", "svovl"] });
              s.lavet = { syre: true, ren: true, ester: true };
              s.leveret = true;
          } }
    ];

    /* Sedlen over kolben: det forsoeg, der er i gang */
    var FORSOEG = {
        ananas1: { nr: "Forsøg 1: Oxidation", t: "Butansyre laves af butan-1-ol." },
        ananasR: { nr: "Rensning", t: "Butansyren skilles fra vandet." },
        ananas2: { nr: "Forsøg 2: Kondensation", t: "Esteren laves i en ren kolbe." },
        acetone: { nr: "Forsøget: Oxidation", t: "Propanon laves af propan-2-ol." },
        propyl1: { nr: "Forsøg 1: Oxidation", t: "Propansyre laves af propan-1-ol." },
        propylR: { nr: "Rensning", t: "Propansyren skilles fra vandet." },
        propyl2: { nr: "Forsøg 2: Kondensation", t: "Esteren laves i en ren kolbe." }
    };

    /* Et valg, hvis svar kommer frem i en kasse paa kortet. foer(s) viser de kasser, spoergsmaalet bruger */
    function kasse(hvad, navn, spm, svar, hint, slut, foer, efter) {
        return { type: "valg", spm: spm, svar: svar, hint: hint, slut: slut,
            start: function (s) { if (foer) foer(s); s.frem([hvad]); s.spm = hvad; }, til: hvad,
            efter: function (s) { s.spm = null; s.saetStof(hvad, navn); if (efter) efter(s); } };
    }
    /* Haeld flaskerne i kolben, én ad gangen. Efter den sidste koerer reaktionen */
    function haeld(spm, forsoeg, liste, reaktion, start) {
        return { type: "handling", spm: spm, boble: "Klik på flasken", flasker: liste, reaktion: reaktion,
            el: function (s) { return s.naeste(liste); },
            start: function (s) { s.forsoeg = FORSOEG[forsoeg]; if (start) start(s); liste.forEach(function (id) { s.vis(id); }); },
            maal: function (s) { return !!s.lavet[reaktion.id]; },
            goer: function (s) {
                liste.forEach(function (id) { if (!s.lab.fl[id].brugt) { s.lab.haeld(id); s.lab.spring(); } });
                s.springKoer(reaktion);
            },
            hint: ["Flasken med gul ramme skal i rundkolben.", "Klik på flasken. Den hælder sig selv i kolben.", "Klik på flaskerne én ad gangen."] };
    }
    /* Carboxylsyren skilles fra vandet, foer den bruges til esteren */
    function rens(spm, forsoeg) {
        return { type: "handling", spm: spm, boble: "Klik på kolben",
            el: function () { return "kolbe"; },
            start: function (s) { s.forsoeg = FORSOEG[forsoeg]; },
            maal: function (s) { return !!s.lavet.ren; },
            goer: function (s) { s.rens(); s.lab.spring(); },
            hint: ["Der er stadig vand i rundkolben fra opløsningen af kaliumpermanganat.", "Den gule ramme viser, hvad der skal klikkes på.", "Klik på rundkolben."] };
    }

    D.KORT_OPG = [
        /* ----- 1. Ananasjuice: butansyre er udsolgt ------------------------------------------ */
        { id: "ananas", navn: "Ananasjuice",
          trin: [
              kasse("syre", "butansyre", "Hvilken carboxylsyre skal bruges til esteren ethyl(butanoat)?",
                  [{ t: "Butansyre", ok: true },
                   { t: "Butan-1-ol", forkl: "Butan-1-ol er en alkohol. Syredelen kommer fra en carboxylsyre." },
                   { t: "Propansyre", forkl: "Propansyre har tre carbonatomer og giver propanoat. Butanoat har fire." }],
                  ["Syredelen står i parentesen.", "But- betyder fire carbonatomer.", "Carboxylsyren med fire carbonatomer hedder butansyre."],
                  "Butansyre er udsolgt og skal laves først. Butikken fører den ikke, for den lugter af opkast.",
                  function (s) { s.frem([], ["kond"]); },
                  function (s) { s.lys.kond = true; s.vis("butansyre"); s.lab.fl.butansyre.udsolgt = true; }),
              kasse("alkohol", "butan-1-ol", "Hvilken alkohol kan oxideres til butansyre?",
                  [{ t: "Butan-1-ol", ok: true },
                   { t: "Butan-2-ol", forkl: "Butan-2-ol er en sekundær alkohol. Den oxideres til en keton, butanon." },
                   { t: "Ethanol", forkl: "Ethanol har to carbonatomer og oxideres til ethansyre. Butansyre har fire." }],
                  ["Butansyre og alkoholen har lige mange carbonatomer.", "Kun en primær alkohol kan oxideres til en carboxylsyre.", "En primær alkohol har OH-gruppen for enden af kæden, som butan-1-ol."],
                  "Butan-1-ol er en primær alkohol. Den oxideres først til butanal og derefter til butansyre.",
                  null,
                  function (s) { s.saetStof("aldehyd", "butanal"); s.frem(["aldehyd"], ["prim", "ox2"]); s.lys.prim = s.lys.ox2 = true; s.skjul("butansyre"); }),
              haeld("Lav butansyren: Hæld butan-1-ol og opløsningen af kaliumpermanganat i rundkolben.", "ananas1", ["alk", "ox"],
                  { id: "syre", ox: true }),
              rens("Butansyren er blandet med vand. Klik på rundkolben, så butansyren bliver renset.", "ananasR"),
              haeld("Lav esteren: Hæld butansyre, ethanol og koncentreret svovlsyre i den rene rundkolbe.", "ananas2", ["ren", "eth", "svovl"], { id: "ester" },
                  function (s) { s.skjul("alk"); s.skjul("ox"); s.renKolbe(); }),
              { type: "valg", spm: "Hvorfor skulle vandet væk fra butansyren, før esteren blev lavet?",
                svar: [{ t: "Vand giver mindre ester", ok: true },
                       { t: "Vand giver mere ester", forkl: "Vand er et produkt i kondensationen. Mere vand forskyder ligevægten væk fra esteren." },
                       { t: "Vand oxiderer ethanol", forkl: "Vand oxiderer ikke ethanol. Det gør et oxidationsmiddel som kaliumpermanganat." }],
                hint: ["Se på kortet: Hvad bliver fraspaltet ved kondensationen?", "Vand er et produkt, når esteren dannes.", "Er der meget vand fra start, forskydes ligevægten mod carboxylsyren og alkoholen."],
                efter: function (s) { s.leveret = true; },
                slut: "Vand er et produkt i kondensationen. Meget vand forskyder ligevægten mod butansyre og ethanol." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        /* ----- 2. Acetone: en sekundaer alkohol ------------------------------------------------ */
        { id: "acetone", navn: "Acetone",
          trin: [
              { type: "valg", spm: "Hvilken stofklasse hører propanon til?",
                svar: [{ t: "Keton", ok: true },
                       { t: "Aldehyd", forkl: "Et aldehyd har C=O for enden af kæden og endelsen -al." },
                       { t: "Alkohol", forkl: "En alkohol har en OH-gruppe og endelsen -ol." }],
                hint: ["Se på endelsen i propanon.", "Propanon har C=O inde i kæden.", "Stoffer med endelsen -on er ketoner."],
                til: "klasse",
                efter: function (s) { s.udenKlasse = null; },
                slut: "Propanon er en keton. C=O sidder på det midterste carbonatom." },
              kasse("alkohol", "propan-2-ol", "Hvilken alkohol kan oxideres til propanon?",
                  [{ t: "Propan-2-ol", ok: true },
                   { t: "Propan-1-ol", forkl: "Propan-1-ol er en primær alkohol. Den oxideres til propanal og videre til propansyre." },
                   { t: "Propansyre", forkl: "Propansyre er en carboxylsyre. Den kan ikke oxideres til en keton." }],
                  ["C=O i propanon sidder på det midterste carbonatom.", "En sekundær alkohol oxideres til en keton.", "En sekundær alkohol har OH-gruppen inde i kæden, som propan-2-ol."],
                  "Propan-2-ol er en sekundær alkohol. Den oxideres til propanon.",
                  null,
                  function (s) { s.frem([], ["sek"]); s.lys.sek = true; }),
              haeld("Hæld propan-2-ol og opløsningen af kaliumpermanganat i rundkolben.", "acetone", ["alk", "ox"], { id: "keton", ox: true }),
              { type: "valg", spm: "Hvad sker der, når propanon varmes med mere kaliumpermanganat?", fastOrden: true,
                svar: [{ t: "Ingen reaktion", ok: true },
                       { t: "Der dannes propansyre", forkl: "Propansyre dannes af propan-1-ol over propanal. En keton oxideres ikke videre." },
                       { t: "Der dannes propanal", forkl: "Propanal er et aldehyd og dannes af propan-1-ol. En keton oxideres ikke videre." }],
                hint: ["Et aldehyd kan oxideres videre, fordi C=O har et H-atom ved siden af sig.", "I propanon sidder C=O mellem to carbonatomer.", "En keton kan ikke oxideres videre."],
                efter: function (s) { s.leveret = true; },
                slut: "En keton oxideres ikke videre, for carbonatomet i C=O har ikke noget H-atom." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- 3. Bogens eksempel: fra ethen til ethyl(ethanoat) -------------------------------- */
        { id: "ethen", navn: "Fra ethen",
          trin: [
              kasse("alkohol", "ethanol", "Hvilket stof dannes, når vand adderes til ethen?",
                  [{ t: "Ethanol", ok: true },
                   { t: "Ethan", forkl: "Ethan dannes, når dihydrogen adderes til ethen." },
                   { t: "Ethansyre", forkl: "Ethansyre dannes først, når ethanol oxideres." }],
                  ["Følg pilen fra Alken på kortet.", "Addition af H₂O fører fra Alken til Alkohol.", "Alkoholen med to carbonatomer hedder ethanol."],
                  "Vand adderes til dobbeltbindingen i ethen, og der dannes ethanol.",
                  function (s) { s.frem(["alkohol"], ["add"]); },
                  function (s) { s.lys.add = true; }),
              kasse("syre", "ethansyre", "Hvad skal en del af ethanolen oxideres til?",
                  [{ t: "Ethansyre", ok: true },
                   { t: "Ethanal", forkl: "Ethanal dannes undervejs, men esteren skal bruge en carboxylsyre." },
                   { t: "Propanon", forkl: "Propanon er en keton med tre carbonatomer. Ethanol har kun to." }],
                  ["Esteren ethyl(ethanoat) dannes af en alkohol og en carboxylsyre.", "Syredelen ethanoat kommer fra en carboxylsyre med to carbonatomer.", "Ethanol oxideres over ethanal til ethansyre."],
                  "Ethanol oxideres over ethanal til ethansyre.",
                  function (s) { s.frem(["syre"], ["kond"]); },
                  function (s) { s.saetStof("aldehyd", "ethanal"); s.frem(["aldehyd"], ["prim", "ox2"]); s.lys.prim = s.lys.ox2 = s.lys.kond = true; }),
              { type: "valg", spm: "Hvorfor skal kun en del af ethanolen oxideres?",
                svar: [{ t: "Resten bliver til ethyl i esteren", ok: true },
                       { t: "Resten bliver til ethanoat i esteren", forkl: "Ethanoat kommer fra ethansyre, og den er lavet af den del, der blev oxideret." },
                       { t: "Resten bruges som katalysator", forkl: "Katalysatoren er svovlsyre. Ethanol er et udgangsstof til esteren." }],
                hint: ["Esteren dannes af to stoffer.", "Ethansyren reagerer med en alkohol.", "Alkoholdelen ethyl kommer fra ethanol."],
                efter: function (s) { s.leveret = true; },
                slut: "Ethanol giver begge dele af esteren: Ethyl direkte og ethanoat efter en oxidation." }
          ],
          faerdig: function (s) { s.faerdig(2); } },

        /* ----- Udfordring: begge dele fra propan-1-ol ----------------------------------------- */
        { id: "propyl", navn: "Udfordring", frivillig: true, knap: "Udfordring →",
          trin: [
              kasse("syre", "propansyre", "Hvad skal en del af propan-1-olen oxideres til?",
                  [{ t: "Propansyre", ok: true },
                   { t: "Propanon", forkl: "Propanon dannes af propan-2-ol. Propan-1-ol er en primær alkohol." },
                   { t: "Butansyre", forkl: "Butansyre har fire carbonatomer. Propan-1-ol har tre." }],
                  ["Esteren propyl(propanoat) dannes af en alkohol og en carboxylsyre.", "Syredelen propanoat kommer fra en carboxylsyre med tre carbonatomer.", "Propan-1-ol er en primær alkohol og kan oxideres til propansyre."],
                  "Propan-1-ol giver både alkoholdelen propyl og, efter en oxidation, syredelen propanoat.",
                  function (s) { s.frem(["syre"], ["kond"]); },
                  function (s) { s.lys.kond = true; }),
              haeld("Lav propansyren: Hæld propan-1-ol og opløsningen af kaliumpermanganat i rundkolben.", "propyl1", ["alk", "ox"], { id: "syre", ox: true }),
              rens("Propansyren er blandet med vand. Klik på rundkolben, så propansyren bliver renset.", "propylR"),
              haeld("Lav esteren: Hæld propansyre, propan-1-ol og koncentreret svovlsyre i den rene rundkolbe.", "propyl2", ["ren", "alk2", "svovl"], { id: "ester" },
                  function (s) { s.skjul("alk"); s.skjul("ox"); s.renKolbe(); }),
              kasse("aldehyd", "propanal", "Hvilket stof blev dannet undervejs i oxidationen?",
                  [{ t: "Propanal", ok: true },
                   { t: "Propanon", forkl: "Propanon er en keton. Den dannes, når propan-2-ol oxideres." },
                   { t: "Propan-2-ol", forkl: "Propan-2-ol er en alkohol. Den dannes ikke ved en oxidation af propan-1-ol." }],
                  ["En primær alkohol oxideres i to skridt til en carboxylsyre.", "Først dannes et aldehyd.", "Aldehydet med tre carbonatomer har endelsen -al."],
                  "Propan-1-ol oxideres først til propanal og derefter til propansyre.",
                  function (s) { s.frem(["aldehyd"], ["prim", "ox2"]); },
                  function (s) { s.lys.prim = s.lys.ox2 = true; s.leveret = true; })
          ],
          faerdig: function (s) { s.faerdig(3); } }
    ];
}());
