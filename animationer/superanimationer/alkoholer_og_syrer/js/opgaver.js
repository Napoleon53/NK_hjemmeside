/* =====================================================================
   opgaver.js - opgaverne paa de fem faner (runde T33, 8. dec. 2026)

   Alt foelger Kemibogen C 4.5 Alkoholer og carboxylsyrer (R28): den
   funktionelle gruppe og stofklassen, navnene af alkanens navn med
   endelserne -ol og -syre, zigzagformlen, tommelfingerreglen for
   opløselighed og kogepunkterne i bogens tabel. Ordet hydrogenbinding
   staar ikke i 4.5, men Niels godkendte det i T11 (fane 3 og 4).

   Fane 3 har de opgaver og tekster, Niels godkendte i T11c (28. nov.
   2026), flyttet over paa ../faelles/opgavemotor.js. Svaret om glycerol er
   nu tre knapper i stedet for to (R8).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;
    function navnNu(sim) { return sim.stofNu().navn; }
    function Stort(t) { return D.stort(t); }

    /* =================================================================
       FANE 1 GRUPPERNE (js/sim_grupper.js): kun valg mellem tre (R12)
       ================================================================= */
    D.GRUPPER_OPG = [
        {
            id: "ethanol", navn: "Ethanol",
            trin: [
                {
                    type: "handling", el: "brik-OH", boble: "Træk",
                    spm: "Træk OH-gruppen hen på ethan.",
                    maal: function (sim) { return !!sim.slot[1].stof && sim.slot[1].stof.g === "OH"; },
                    goer: function (sim) { sim.paaOH(); },
                    svarTekst: "Ethan har fået en OH-gruppe. Det nye stof står til højre for ethan.",
                    hint: ["OH-gruppen står på hylden til højre.",
                           "Træk OH-gruppen hen på ethan.",
                           "Slip OH-gruppen oven på ethan."]
                },
                {
                    type: "valg", til: "klasse-1",
                    spm: "Hvilken stofklasse hører det nye stof til?",
                    start: function (sim) { sim.label(1, "klasse", 1); },
                    svar: [{ t: "alkohol", ok: true },
                           { t: "alkan", forkl: "En alkan har ingen funktionel gruppe. Det nye stof har en OH-gruppe." },
                           { t: "carboxylsyre", forkl: "En carboxylsyre har en COOH-gruppe. Det nye stof har en OH-gruppe." }],
                    efter: function (sim) { sim.label(1, "klasse", 2); },
                    hint: ["Se på gruppen, der sidder på kæden.",
                           "Stoffer med den samme funktionelle gruppe hører til samme stofklasse.",
                           "Stoffer med en OH-gruppe er alkoholer."],
                    slut: "Stoffer med en OH-gruppe er alkoholer. OH-gruppen kaldes en hydroxygruppe."
                },
                {
                    type: "valg", til: "navn-1",
                    spm: "Hvad hedder alkoholen?",
                    start: function (sim) { sim.label(1, "navn", 1); },
                    svar: [{ t: "ethanol", ok: true },
                           { t: "methanol", forkl: "Methanol har kun 1 carbonatom. Tæl carbonatomerne." },
                           { t: "ethan", forkl: "Ethan er alkanen. Navnet på en alkohol ender på -ol." }],
                    efter: function (sim) { sim.label(1, "navn", 2); },
                    hint: ["Navnet bygger på alkanen med det samme antal carbonatomer.",
                           "Alkanen med 2 carbonatomer hedder ethan.",
                           "Navnet på en alkohol ender på -ol."],
                    slut: "Navnet er alkanens navn med endelsen -ol. Ethanol er alkoholen i øl, vin og håndsprit."
                }
            ],
            faerdig: function (sim) { sim.alt("ethanol"); }
        },
        {
            id: "ethansyre", navn: "Ethansyre",
            trin: [
                {
                    type: "handling", el: "brik-O", boble: "Træk",
                    spm: "Træk det dobbeltbundne O hen på ethanol.",
                    maal: function (sim) { return !!sim.slot[2].stof && sim.slot[2].stof.g === "COOH"; },
                    goer: function (sim) { sim.paaO(); },
                    svarTekst: "Carbonatomet med OH-gruppen har fået et dobbeltbundet O. Det nye stof står til højre for ethanol.",
                    hint: ["O står på hylden til højre.",
                           "Træk O hen på ethanol.",
                           "Slip O oven på ethanol."]
                },
                {
                    type: "valg", til: "klasse-2",
                    spm: "Hvilken stofklasse hører det nye stof til?",
                    start: function (sim) { sim.label(2, "klasse", 1); },
                    svar: [{ t: "carboxylsyre", ok: true },
                           { t: "alkohol", forkl: "Gruppen er ikke længere en OH-gruppe. C med =O og OH er en COOH-gruppe." },
                           { t: "alkan", forkl: "En alkan har ingen funktionel gruppe. Det nye stof har en COOH-gruppe." }],
                    efter: function (sim) { sim.label(2, "klasse", 2); },
                    hint: ["Se på gruppen for enden af kæden.",
                           "C med et dobbeltbundet O og en OH-gruppe er en COOH-gruppe.",
                           "Stoffer med en COOH-gruppe er carboxylsyrer."],
                    slut: "C med =O og OH er en carboxylgruppe, COOH. Stoffer med en COOH-gruppe er carboxylsyrer."
                },
                {
                    type: "valg",
                    spm: "Hvor mange carbonatomer har den nye carboxylsyre?",
                    start: function (sim) { sim.om = ["slot-2"]; },
                    svar: [{ t: "2", ok: true },
                           { t: "1", forkl: "Carbonatomet i COOH-gruppen tæller med." },
                           { t: "3", forkl: "Tæl C i formlen. O og H er ikke carbonatomer." }],
                    efter: function (sim) { sim.om = []; },
                    hint: ["Tæl C i formlen.",
                           "Carbonatomet i COOH-gruppen er også et carbonatom.",
                           "Der er ét C i kæden og ét i COOH-gruppen."],
                    slut: "Carbonatomet i COOH-gruppen tæller med, så syren har 2 carbonatomer."
                },
                {
                    type: "valg", til: "navn-2",
                    spm: "Hvad hedder carboxylsyren?",
                    start: function (sim) { sim.label(2, "navn", 1); },
                    svar: [{ t: "ethansyre", ok: true },
                           { t: "methansyre", forkl: "Methansyre har kun 1 carbonatom. C i COOH-gruppen tæller med." },
                           { t: "ethanol", forkl: "Ethanol er alkoholen. Navnet på en carboxylsyre ender på -syre." }],
                    efter: function (sim) { sim.label(2, "navn", 2); },
                    hint: ["Navnet bygger på alkanen med det samme antal carbonatomer.",
                           "Syren har 2 carbonatomer, og alkanen med 2 hedder ethan.",
                           "Navnet på en carboxylsyre ender på -syre."],
                    slut: "Ethansyre kaldes også eddikesyre og findes i eddike."
                }
            ],
            faerdig: function (sim) { sim.alt("ethansyre"); }
        },
        {
            id: "zigzag", navn: "Zigzagformler",
            trin: [
                {
                    type: "handling", el: "zigzag", boble: "Klik",
                    spm: "Klik på Zigzag, og se stofferne som zigzagformler.",
                    maal: function (sim) { return sim.stil === "zigzag"; },
                    goer: function (sim) { sim.zigzag(); },
                    seIgen: function (sim) { sim.zigzag(true); },
                    svarTekst: "Stofferne står nu som zigzagformler.",
                    hint: ["Knappen Zigzag står øverst til højre.",
                           "Klik på Zigzag.",
                           "Klik på ordet Zigzag over hylden."]
                },
                {
                    type: "valg",
                    spm: "Hvilke hydrogenatomer står stadig i zigzagformlen for ethanol?",
                    start: function (sim) { sim.om = ["slot-1"]; },
                    svar: [{ t: "H i OH-gruppen", ok: true },
                           { t: "Alle", forkl: "I zigzagformlen er H på carbonatomerne væk. Se igen." },
                           { t: "Ingen", forkl: "Den funktionelle gruppe skrives med bogstaver, også H i OH-gruppen." }],
                    efter: function (sim) { sim.om = []; },
                    hint: ["Klik på Se igen, og se, hvilke H der forsvinder.",
                           "De H, der sidder på et carbonatom, forsvinder.",
                           "Den funktionelle gruppe skrives med bogstaver."],
                    slut: "I en zigzagformel udelades kun de hydrogenatomer, der er bundet til et carbonatom."
                },
                {
                    type: "valg",
                    spm: "Hvor mange carbonatomer har den nye carboxylsyre?",
                    start: function (sim) { sim.visFjerde(); sim.om = ["slot-3"]; },
                    svar: [{ t: "4", ok: true },
                           { t: "3", forkl: "Carbonatomet i COOH-gruppen er også et knæk uden bogstav." },
                           { t: "5", forkl: "Hvert knæk og hver ende uden bogstav er ét carbonatom. Tæl igen." }],
                    efter: function (sim) { sim.om = []; },
                    hint: ["I en zigzagformel er hvert knæk og hver ende uden bogstav et carbonatom.",
                           "Carbonatomet i COOH-gruppen er det knæk, hvor =O sidder.",
                           "Der er 3 carbonatomer i kæden og 1 i COOH-gruppen."],
                    slut: "Hvert knæk og hver ende er et carbonatom. Med C i COOH-gruppen er der 4."
                },
                {
                    type: "valg", til: "navn-3",
                    spm: "Hvad hedder carboxylsyren?",
                    start: function (sim) { sim.label(3, "navn", 1); },
                    svar: [{ t: "butansyre", ok: true },
                           { t: "propansyre", forkl: "Propansyre har 3 carbonatomer. C i COOH-gruppen tæller med." },
                           { t: "butan-1-ol", forkl: "Stoffet har en COOH-gruppe. Navnet på en carboxylsyre ender på -syre." }],
                    efter: function (sim) { sim.label(3, "navn", 2); sim.label(3, "klasse", 2); },
                    hint: ["Syren har 4 carbonatomer.",
                           "Alkanen med 4 carbonatomer hedder butan.",
                           "Navnet på en carboxylsyre ender på -syre."],
                    slut: "Butansyre kaldes også smørsyre. Den lugter af harsk smør."
                }
            ],
            faerdig: function (sim) { sim.alt("zigzag"); }
        }
    ];

    /* =================================================================
       FANE 2 NAVNENE (js/sim_navn.js): tallet i navnet og syrens C
       ================================================================= */
    D.NAVN_OPG = [
        {
            id: "propanol", navn: "Propan-1-ol og propan-2-ol", start: ["OH", 2],
            trin: [
                {
                    type: "handling", el: "plus", boble: "Klik", tillad: ["plus"],
                    spm: "Gør kæden i ethanol ét carbonatom længere.",
                    start: function (sim) { sim.vis.kontrol = true; sim.skjulVedSkift = true; },
                    maal: function (sim) { var s = sim.stofNu(); return s.g === "OH" && s.C === 3; },
                    goer: function (sim) { sim.saet(D.stof("OH", 3), true); },
                    svarTekst: "Kæden har nu 3 carbonatomer.",
                    hint: ["Knapperne − og + under molekylet gør kæden kortere og længere.",
                           "Klik på +.",
                           "Klik én gang på +."]
                },
                {
                    type: "valg", til: "navn",
                    spm: "Hvad hedder alkoholen nu?",
                    start: function (sim) { sim.vis.kontrol = false; sim.vis.numre = true; sim.vis.navn = 1; sim.arkVis = true; },
                    svar: [{ t: "propan-1-ol", ok: true },
                           { t: "propan-2-ol", forkl: "OH-gruppen sidder for enden, på carbonatom 1. Se tallene under kæden." },
                           { t: "butan-1-ol", forkl: "Butan har 4 carbonatomer. Tæl carbonatomerne." }],
                    efter: function (sim) { sim.vis.navn = 2; },
                    hint: ["Navnet bygger på alkanen med samme antal carbonatomer. Se arket.",
                           "Alkanen med 3 carbonatomer hedder propan.",
                           "Tallet foran -ol viser, hvilket carbonatom OH-gruppen sidder på."],
                    slut: "Tallet foran -ol viser, at OH-gruppen sidder på carbonatom 1."
                },
                {
                    type: "handling", el: "gruppe-OH", boble: "Træk", tillad: ["gruppe-OH"],
                    spm: "Flyt OH-gruppen hen på det midterste carbonatom.",
                    start: function (sim) { sim.vis.flytOH = true; },
                    maal: function (sim) { return sim.stofNu().id === "alkohol3-2"; },
                    goer: function (sim) { sim.saet(D.stof("OH", 3, 1), true); },
                    svarTekst: "OH-gruppen sidder nu på det midterste carbonatom.",
                    hint: ["Tag fat i OH-gruppen på molekylet.",
                           "Træk OH-gruppen hen over kæden. Carbonatomet, den slippes ved, får en ring.",
                           "Slip OH-gruppen ved det midterste C."]
                },
                {
                    type: "valg", til: "navn",
                    spm: "Hvad hedder alkoholen nu?",
                    start: function (sim) { sim.vis.flytOH = false; sim.vis.navn = 1; },
                    svar: [{ t: "propan-2-ol", ok: true },
                           { t: "propan-1-ol", forkl: "OH-gruppen sidder ikke længere for enden. Se tallene under kæden." },
                           { t: "butan-2-ol", forkl: "Kæden har stadig 3 carbonatomer." }],
                    efter: function (sim) { sim.vis.navn = 2; },
                    hint: ["Kæden har stadig 3 carbonatomer.",
                           "Se tallet under det carbonatom, OH-gruppen sidder på.",
                           "OH-gruppen sidder på carbonatom 2."],
                    slut: "I propan-2-ol sidder OH-gruppen på carbonatom nummer 2, som er det midterste."
                }
            ],
            faerdig: function (sim) {
                sim.saet(D.stof("OH", 3, 1), false);
                sim.vis.numre = true;
                sim.arkVis = true;
            }
        },
        {
            /* Niels 8. dec.: spoergsmaalet om butansyre, mens pladen viste ethan, var forvirrende.
               Begge syreopgaver begynder nu med ethansyre, som eleven kender fra fane 1. */
            id: "butansyre", navn: "Butansyre", start: ["COOH", 1],
            trin: [
                {
                    type: "valg",
                    indl: "Ethansyre har 2 carbonatomer.",
                    spm: "Hvor mange carbonatomer har butansyre?",
                    start: function (sim) { sim.arkVis = true; },
                    svar: [{ t: "4", ok: true },
                           { t: "5", forkl: "Navnet tæller alle carbonatomer, også C i COOH-gruppen. But- betyder 4." },
                           { t: "3", forkl: "But- betyder 4 carbonatomer. Se arket." }],
                    hint: ["Se arket med alkanernes navne.",
                           "Butan har 4 carbonatomer.",
                           "Navnet tæller alle carbonatomer, også C i COOH-gruppen."],
                    slut: "But- betyder 4 carbonatomer, og C i COOH-gruppen er ét af dem."
                },
                {
                    type: "handling", erSvar: true, el: "plus", boble: "Klik",
                    tillad: ["plus", "minus"],
                    spm: "Gør ethansyre til butansyre.",
                    start: function (sim) { sim.vis.kontrol = true; sim.skjulVedSkift = true; },
                    efter: function (sim) { sim.vis.navn = 2; },
                    maal: function (sim) { return sim.stofNu().id === "carboxylsyre4"; },
                    goer: function (sim) { sim.saet(D.stof("COOH", 3), true); },
                    svarTekst: "Butansyre har 3 carbonatomer i kæden og 1 i COOH-gruppen.",
                    hint: ["Gør kæden længere med +.",
                           "Butansyre har 4 carbonatomer i alt. C i COOH-gruppen er ét af dem.",
                           "Klik på +, til der står 4 carbonatomer i alt."],
                    slut: "Butansyre har 3 carbonatomer i kæden og 1 i COOH-gruppen. Den kaldes også smørsyre."
                }
            ],
            faerdig: function (sim) { sim.saet(D.stof("COOH", 3), false); sim.arkVis = true; }
        },
        {
            id: "methansyre", navn: "Methansyre", start: ["COOH", 1],
            trin: [
                {
                    type: "felt", pre: "Methansyre har", enhed: "carbonatom", facit: 1, tol: 0,
                    indl: "Ethansyre har 2 carbonatomer.",
                    spm: "Hvor mange carbonatomer har methansyre?",
                    start: function (sim) { sim.arkVis = true; },
                    fejl: function (v) {
                        if (v === 2) return "Meth- betyder 1 carbonatom. Det er C i COOH-gruppen.";
                        return "Meth- betyder 1 carbonatom. Se arket.";
                    },
                    hint: ["Se arket med alkanernes navne.",
                           "Meth- betyder 1 carbonatom.",
                           "Methansyre har 1 carbonatom. Det sidder i COOH-gruppen."],
                    slut: "Methansyre har kun 1 carbonatom. Det sidder i COOH-gruppen."
                },
                {
                    type: "handling", erSvar: true, el: "minus", boble: "Klik", tillad: ["minus", "plus"],
                    spm: "Gør ethansyre til methansyre.",
                    start: function (sim) { sim.vis.kontrol = true; sim.skjulVedSkift = true; },
                    efter: function (sim) { sim.vis.navn = 2; },
                    maal: function (sim) { return sim.stofNu().id === "carboxylsyre1"; },
                    goer: function (sim) { sim.saet(D.stof("COOH", 0), true); },
                    svarTekst: "I methansyre sidder COOH-gruppen på et H.",
                    hint: ["Gør kæden kortere med −.",
                           "Methansyre har kun carbonatomet i COOH-gruppen.",
                           "Klik på −, til der kun står H foran COOH-gruppen."],
                    slut: "I methansyre sidder COOH-gruppen på et H. Methansyre kaldes også myresyre."
                }
            ],
            faerdig: function (sim) { sim.saet(D.stof("COOH", 0), false); sim.arkVis = true; }
        },
        {
            id: "pentanol", navn: "Pentan-3-ol", start: ["OH", 2], frivillig: true, knap: "Udfordring →",
            trin: [
                {
                    type: "handling", erSvar: true, el: "plus", boble: "Klik", tillad: ["plus", "minus", "gruppe-OH"],
                    spm: "Byg pentan-3-ol.",
                    indl: "Udfordring.",
                    start: function (sim) { sim.vis.kontrol = true; sim.vis.flytOH = true; sim.vis.numre = true; sim.arkVis = true; sim.skjulVedSkift = true; },
                    efter: function (sim) { sim.vis.navn = 2; },
                    maal: function (sim) { return sim.stofNu().id === "alkohol5-3"; },
                    goer: function (sim) { sim.saet(D.stof("OH", 5, 2), true); },
                    svarTekst: "Pentan-3-ol har 5 carbonatomer og OH-gruppen på det midterste.",
                    hint: ["Pent- betyder 5 carbonatomer. Gør kæden længere med +.",
                           "Tallet 3 betyder, at OH-gruppen sidder på carbonatom 3.",
                           "Tag fat i OH-gruppen, og flyt den hen på det midterste af de 5 carbonatomer."],
                    slut: "I pentan-3-ol sidder OH-gruppen på carbonatom 3, uanset hvilken ende der tælles fra."
                }
            ],
            faerdig: function (sim) { sim.saet(D.stof("OH", 5, 2), false); sim.vis.numre = true; sim.arkVis = true; }
        }
    ];
    D.NAVN_FRI = {
        pause: "Byg selv, og se navnet under molekylet. Opgaven venter, til du går tilbage.",
        alle: "Byg selv alkaner, alkoholer og carboxylsyrer, og se navnet under molekylet."
    };

    /* =================================================================
       FANE 3 I VAND (js/sim_vand.js): Niels' tekster fra T11c
       ================================================================= */
    function mangler(sim) {
        var n = sim.lup.antalSteder() - sim.lup.antalFast();
        return n === 1 ? "Der mangler vand ved én OH-gruppe." : "Der mangler vand ved " + n + " OH-grupper.";
    }
    D.VAND_OPG = [
        {
            id: "alkohol", navn: "Alkoholer i vand",
            trin: [
                {
                    type: "handling", el: "plus", boble: "Klik", tillad: ["plus", "minus"],
                    spm: "Gør kæden i ethanol længere med +, til glasset viser to lag.",
                    start: function (sim) { sim.vis.kontrol = true; },
                    /* To tydelige lag: 5 carbonatomer eller flere. Butan-1-ol ligger paa graensen
                       og faar en besked (bogens tabel i 4.5) */
                    klik: function (sim, id) {
                        sim.klik(id);
                        var s = sim.stofNu();
                        if (s.g === "OH" && s.opl === "delvist") sim.besked("Butan-1-ol ligger på grænsen, så lidt af den opløses i vandet. Gør kæden én længere.");
                        else sim.stille();
                    },
                    maal: function (sim) { var s = sim.stofNu(); return s.g === "OH" && s.opl === "nej" && sim.glasFaerdigt(); },
                    goer: function (sim) { sim.saet(D.stof("OH", 5), true); },
                    svarTekst: "Pentan-1-ol med 5 carbonatomer giver to lag.",
                    hint: ["Klik på + under kæden. Glasset viser alkoholen rystet med vand.",
                           "Ét lag betyder, at stofferne blandes. To lag betyder, at de ikke blandes.",
                           "Gør kæden 5 carbonatomer lang."]
                },
                {
                    type: "handling", erSvar: true, el: "vand", boble: "Træk",
                    spm: function (sim) { return "Træk et vandmolekyle hen, hvor det hænger fast på " + navnNu(sim) + "."; },
                    start: function (sim) { sim.vis.kontrol = false; sim.lupVis = true; sim.lupModus("vand"); },
                    maal: function (sim) { return sim.lup.alleFast(); },
                    goer: function (sim) { sim.lup.fyldAlle(); },
                    svarTekst: "Vandet hænger fast ved H i OH-gruppen.",
                    hint: [function (sim) { return "Vandet hænger kun fast ét sted på " + navnNu(sim) + "."; },
                           "Prøv for enden af molekylet, hvor O og H sidder.",
                           "Slip vandmolekylet ved H i OH-gruppen."],
                    slut: "Vandet hænger fast ved OH-gruppen. Den stiplede linje er en hydrogenbinding mellem H i OH-gruppen og O i vandet."
                },
                {
                    type: "handling", erSvar: true, el: "ord", boble: "Træk",
                    spm: "Træk polær og upolær hen på kæden og OH-gruppen.",
                    start: function (sim) { sim.lupModus("ord"); },
                    maal: function (sim) { return sim.lup.ordFaerdig(); },
                    goer: function (sim) { sim.lup.placerOrd(); },
                    svarTekst: "Kæden er upolær, og OH-gruppen er polær.",
                    hint: ["Vand er polært og hænger kun fast ved det, der også er polært.",
                           "Vandet hænger fast ved OH-gruppen, men ikke ved kæden.",
                           "Træk polær hen på OH-gruppen og upolær hen på kæden."],
                    slut: function (sim) { return "Den lange upolære kæde holder vandet væk. Én OH-gruppe er ikke nok, så " + navnNu(sim) + " giver to lag med vand."; }
                }
            ],
            faerdig: function (sim) { sim.saet(D.stof("OH", 5), false); sim.lupVis = true; sim.lupModus("alt"); }
        },
        {
            id: "syre", navn: "En syre i to lag",
            trin: [
                {
                    type: "handling", el: "brik-COOH", boble: "Træk",
                    spm: "Træk COOH-gruppen hen på enden af kæden.",
                    start: function (sim) { sim.vis.brikker = ["COOH"]; },
                    maal: function (sim) { return sim.stofNu().g === "COOH"; },
                    goer: function (sim) { sim.gruppe("COOH"); },
                    svarTekst: "COOH-gruppen sidder nu for enden af kæden.",
                    hint: ["COOH-gruppen står under kæden.",
                           "Træk COOH-gruppen hen på kæden, eller klik på den.",
                           "Klik på COOH-gruppen."]
                },
                {
                    type: "valg",
                    spm: "Hvor mange carbonatomer skal en carboxylsyre mindst have for at give to lag med vand?",
                    start: function (sim) { sim.vis.brikker = []; sim.regelVis = true; sim.om = "regel"; },
                    svar: [{ t: "5", ok: true },
                           { t: "4", forkl: "Med 4 carbonatomer ligger syren på grænsen, og noget af den opløses." },
                           { t: "3", forkl: "Med 3 carbonatomer er COOH-gruppen stærkest, og syren blandes med vand." }],
                    efter: function (sim) { sim.om = null; },
                    hint: ["Se på tommelfingerreglen.",
                           "4 carbonatomer ophæver én polær gruppe. Så ligger stoffet på grænsen.",
                           "Der skal ét carbonatom mere end grænsen til to tydelige lag."],
                    slut: "Med 5 carbonatomer er kæden stærkere end den ene polære gruppe."
                },
                {
                    type: "handling", erSvar: true, el: "plus", boble: "Klik", tillad: ["plus", "minus"],
                    spm: "Byg carboxylsyren med 5 carbonatomer.",
                    start: function (sim) { sim.vis.kontrol = true; },
                    maal: function (sim) { var s = sim.stofNu(); return s.g === "COOH" && s.C === 5; },
                    goer: function (sim) { sim.saet(D.stof("COOH", 4), true); },
                    svarTekst: "Pentansyre har 4 carbonatomer i kæden og 1 i COOH-gruppen.",
                    hint: ["Gør kæden længere med +.",
                           "C i COOH-gruppen tæller med.",
                           "Pentansyre har 5 carbonatomer."],
                    efter: function (sim) { sim.vis.kontrol = false; sim.visGlas(true); },
                    slut: "Pentansyre har 5 carbonatomer og kun én polær gruppe, så glasset viser to lag."
                }
            ],
            faerdig: function (sim) { sim.saet(D.stof("COOH", 4), false); sim.regelVis = true; sim.visGlas(false); }
        },
        {
            id: "glycerol", navn: "Glycerol i vand",
            trin: [
                {
                    type: "handling", erSvar: true, el: "vand", boble: "Træk",
                    indl: "Glycerol har 3 carbonatomer og 3 OH-grupper.",
                    spm: "Træk et vandmolekyle hen til hver OH-gruppe i glycerol.",
                    start: function (sim) { sim.lupVis = true; sim.lupModus("vand"); },
                    maal: function (sim) { return sim.lup.alleFast(); },
                    goer: function (sim) { sim.lup.fyldAlle(); },
                    svarTekst: "Der hænger vand ved alle tre OH-grupper.",
                    hint: ["Glycerol har en OH-gruppe på hvert carbonatom.",
                           "Slip vandmolekylet ved H i en OH-gruppe.",
                           mangler],
                    slut: "Alle tre OH-grupper i glycerol holder fast i vandet med en hydrogenbinding."
                },
                {
                    /* Niels 28. nov. 2026: "det er jo bare tekst", saa svaret er knapper (R11) */
                    type: "valg", til: "glas",
                    spm: "Hvad viser glasset med glycerol og vand?",
                    start: function (sim) { sim.regelVis = true; sim.om = "regel"; },
                    svar: [{ t: "Ét lag", ok: true },
                           { t: "To lag", forkl: "Glycerol har kun 1 carbonatom pr. OH-gruppe. Se på tommelfingerreglen." },
                           { t: "Kun delvist", forkl: "Grænsen er 4 carbonatomer pr. polær gruppe. Glycerol har 1." }],
                    efter: function (sim) { sim.om = null; sim.visGlas(true); },
                    hint: ["Se på tommelfingerreglen.",
                           "Glycerol har 3 carbonatomer og 3 OH-grupper, altså 1 carbonatom pr. gruppe.",
                           "Med færre end 4 carbonatomer pr. polær gruppe blandes stoffet med vand."],
                    slut: "Glycerol har 1 carbonatom pr. OH-gruppe og blandes med vand i alle forhold."
                }
            ],
            faerdig: function (sim) { sim.lupVis = true; sim.lupModus("alt"); sim.regelVis = true; sim.visGlas(false); }
        }
    ];
    D.VAND_FRI = {
        pause: "Byg selv, og træk vand hen på molekylet i luppen. Opgaven venter, til du går tilbage.",
        alle: "Byg selv alkaner, alkoholer og carboxylsyrer, og træk vand hen på dem i luppen."
    };

    /* =================================================================
       FANE 4 KOGEPUNKTET (js/sim_kog.js): bogens tabel i 4.5
       ================================================================= */
    D.KOG_OPG = [
        {
            id: "propan", navn: "Propan og ethanol",
            trin: [
                {
                    type: "handling", el: "termo-0", boble: "Klik",
                    spm: "Mål kogepunktet for propan. Klik på termometeret.",
                    maal: function (sim) { return sim.maalt(0); },
                    goer: function (sim) { sim.maal(0, true); },
                    svarTekst: "Propan koger ved −42 °C.",
                    hint: ["Termometeret står under propan.",
                           "Klik på termometeret.",
                           "Klik på termometeret under navnet propan."]
                },
                {
                    type: "valg", til: "tilst-0", fastOrden: true,
                    spm: "Hvad er propan ved 20 °C?",
                    start: function (sim) { sim.tilstand(0, 1); },
                    svar: [{ t: "En gas", ok: true },
                           { t: "En væske", forkl: "Propan koger ved −42 °C. Ved 20 °C er propan over sit kogepunkt." },
                           { t: "Et fast stof", forkl: "Et fast stof smelter, før det koger. Propan koger allerede ved −42 °C." }],
                    flyvTekst: "gas",
                    efter: function (sim) { sim.tilstand(0, 2); },
                    hint: ["Sammenlign kogepunktet med den stiplede linje ved 20 °C.",
                           "Over kogepunktet er stoffet en gas.",
                           "20 °C er højere end −42 °C."],
                    slut: "Propan koger ved −42 °C, så ved 20 °C er propan en gas."
                },
                {
                    type: "handling", el: "termo-1", boble: "Klik",
                    spm: "Mål kogepunktet for ethanol.",
                    start: function (sim) { sim.visKol(1); },
                    maal: function (sim) { return sim.maalt(1); },
                    goer: function (sim) { sim.maal(1, true); },
                    svarTekst: "Ethanol koger ved 78 °C.",
                    hint: ["Termometeret står under ethanol.",
                           "Klik på termometeret.",
                           "Klik på termometeret under navnet ethanol."]
                },
                {
                    type: "valg",
                    spm: "Hvad får ethanol til at koge ved en højere temperatur end propan?",
                    start: function (sim) { sim.visLup([0, 1]); sim.om = "lup"; },
                    svar: [{ t: "OH-gruppen", ok: true },
                           { t: "En længere kæde", forkl: "Ethanol har 2 carbonatomer og propan 3. Kæden er kortere." },
                           { t: "Tungere molekyler", forkl: "De to molekyler vejer næsten det samme." }],
                    efter: function (sim) { sim.om = null; },
                    hint: ["Se i luppen. Hvad holder ethanolmolekylerne sammen?",
                           "Den stiplede linje går mellem to OH-grupper.",
                           "OH-gruppen er polær."],
                    slut: "OH-grupperne får ethanolmolekylerne til at holde bedre fast i hinanden. Den stiplede linje er en hydrogenbinding."
                }
            ],
            faerdig: function (sim) {
                sim.maal(0, false); sim.maal(1, false); sim.tilstand(0, 2); sim.visLup([0, 1]);
            }
        },
        {
            id: "methansyre", navn: "Methansyre",
            trin: [
                {
                    type: "handling", el: "termo-2", boble: "Klik",
                    spm: "Mål kogepunktet for methansyre.",
                    start: function (sim) { sim.maal(0, false); sim.maal(1, false); sim.tilstand(0, 2); sim.visLup([0, 1]); sim.visKol(2); },
                    maal: function (sim) { return sim.maalt(2); },
                    goer: function (sim) { sim.maal(2, true); },
                    svarTekst: "Methansyre koger ved 101 °C.",
                    hint: ["Termometeret står under methansyre.",
                           "Klik på termometeret.",
                           "Klik på termometeret under navnet methansyre."]
                },
                {
                    type: "valg", fastOrden: true,
                    spm: "Hvor mange af de tre stoffer er væsker ved 20 °C?",
                    start: function (sim) { sim.tilstand(1, 1); sim.tilstand(2, 1); sim.visLup([0, 1, 2]); },
                    svar: [{ t: "Ét", forkl: "Ethanol koger ved 78 °C og methansyre ved 101 °C. Begge er under deres kogepunkt ved 20 °C." },
                           { t: "To", ok: true },
                           { t: "Alle tre", forkl: "Propan koger ved −42 °C og er en gas ved 20 °C." }],
                    efter: function (sim) { sim.tilstand(1, 2); sim.tilstand(2, 2); },
                    hint: ["Sammenlign hvert kogepunkt med den stiplede linje ved 20 °C.",
                           "Under sit kogepunkt er stoffet en væske.",
                           "Ethanol og methansyre koger over 20 °C."],
                    slut: "De tre molekyler vejer næsten det samme, men kun propan er en gas. De polære grupper holder molekylerne sammen."
                }
            ],
            faerdig: function (sim) {
                [0, 1, 2].forEach(function (i) { sim.maal(i, false); sim.tilstand(i, 2); });
                sim.visLup([0, 1, 2]);
            }
        },
        {
            id: "udfordring", navn: "Pentan og butan-1-ol", frivillig: true, knap: "Udfordring →",
            trin: [
                {
                    type: "valg",
                    indl: "Udfordring. Pentan og butan-1-ol vejer næsten det samme.",
                    spm: "Hvilket stof har det højeste kogepunkt?",
                    svar: [{ t: "Butan-1-ol", ok: true },
                           { t: "Pentan", forkl: "Pentan har en længere kæde, men ingen polær gruppe." },
                           { t: "Samme kogepunkt", forkl: "Molekylerne vejer det samme, men kun butan-1-ol har en polær gruppe." }],
                    efter: function (sim) { sim.maal(0, true); sim.maal(1, true); },
                    hint: ["Kun det ene stof har en funktionel gruppe.",
                           "OH-gruppen er polær og holder molekylerne sammen.",
                           "Alkoholer har højere kogepunkter end alkaner af samme størrelse."],
                    slut: "Butan-1-ol koger ved 118 °C og pentan ved 36 °C. OH-gruppen holder molekylerne sammen."
                }
            ],
            faerdig: function (sim) { sim.maal(0, false); sim.maal(1, false); }
        }
    ];
    D.KOG_FRI = {
        pause: "Klik på termometrene, og se i luppen. Opgaven venter, til du går tilbage.",
        alle: "Klik på termometrene, og se kogepunkterne igen."
    };

    /* =================================================================
       FANE 5 HIGHSCORE (js/sim_spil.js, R26)
       ================================================================= */
    D.SPIL_OPG = [
        {
            id: "spil", navn: "Navne på tid",
            trin: [{
                type: "spil", start: function (s) { s.spilKlar(); },
                spil: {
                    liste: "alkoholer_og_syrer", titel: "Navne på tid", runder: 10, bonusTid: 10,
                    regel: "Klik på det rigtige navn til molekylet. Hver anden runde er molekylet en zigzagformel, og de to sidste runder er ekstra svære. Jo hurtigere du er, jo flere point får du.",
                    tillad: ["svar-0", "svar-1", "svar-2"],
                    ny: function (s, nr) { s.spilNy(nr); },
                    spm: function (s) { return s.spilSpm(); }
                }
            }],
            faerdig: function (s) { s.spilKlar(); }
        }
    ];

    void Stort;
}());
