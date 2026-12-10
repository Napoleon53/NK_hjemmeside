/* =====================================================================
   opgaver.js - opgaverne paa de fire faner (den store gennemgang 10. dec. 2026)

   Alt foelger Kemibogen C 3.4 Polære molekyler og blandbarhed (R28):
     * Polære stoffer blandes med polære, og upolære med upolære.
     * Densiteten afgør, hvilket lag der ligger øverst.
     * En polær gruppe er en gruppe med et oxygenatom.
     * Der skal 4 carbonatomer til at ophæve virkningen af én polær gruppe
       (færre: polært, flere: upolært, netop 4: på grænsen).
     * Diiod opløses i heptan, som bliver violet.
   Ordene hydrogenbinding og "vinder" bruges ikke (de staar ikke i 3.4).

   Fane 1 Vand og heptan: fuldt stilladseret, kun valg mellem tre (R12).
   Fane 2 Polære grupper: forsoeget foerst, saa grupperne og tallene.
   Fane 3 Tommelfingerreglen: tallet og forudsigelsen foerst, saa viser
          forsoeget svaret. Udfordringen er en alkohol med to OH-grupper.
   Fane 4 Highscore: klik paa det glas, stoffet blandes med (R26).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;

    function navn(s) { return D.stof(s.stof).navn; }
    function Navn(s) { return D.stort(navn(s)); }

    /* ----- Faelles trin ------------------------------------------------- */

    /* Stoffet tilsaettes begge glas, ét klik pr. glas (R5) */
    function tilsaetBegge() {
        return {
            type: "handling", boble: "Klik",
            el: function (s) { return s.naesteGlas() || "glas-0"; },
            tillad: function (s) { return s.tommeGlas(); },
            spm: function (s) { return "Tilsæt " + navn(s) + " til begge glas."; },
            maal: function (s) { return s.begge(); },
            goer: function (s) { s.testBegge(); },
            seIgen: function (s) { s.forfraTest(); },
            svarTekst: function (s) { return D.stort(navn(s)) + " er tilsat begge glas, og glassene er rystet."; },
            hint: [
                function (s) { return "Klik på et glas. " + (s.redskab() === "spatel" ? "Spatlen" : "Pipetten") + " tilsætter " + navn(s) + ", og glasset rystes."; },
                "Klik på det andet glas bagefter.",
                function (s) { return "Begge glas skal have " + navn(s) + "."; }
            ]
        };
    }

    /* Felt: carbonatomer pr. polaer gruppe (fane 2 og 3) */
    function prTrin(id, ekstraFejl) {
        var a = D.antal(id), pr = a.C / a.grupper;
        var prTekst = String(Math.round(pr * 100) / 100).replace(".", ",");
        return {
            type: "felt", til: "linje-pr",
            spm: "Hvor mange carbonatomer er der pr. polær gruppe?",
            pre: "Pr. polær gruppe", enhed: "", facit: pr, tol: 0.01,
            start: function (s) { s.taelLinjer(id, ["pr"]); },
            efter: function (s) { s.visLinje("pr"); },
            fejl: function (v) {
                var e = ekstraFejl && ekstraFejl(v);
                if (e) return e;
                if (Math.abs(v - a.grupper / a.C) < 0.02 && a.C !== a.grupper) return "Del antallet af carbonatomer med antallet af polære grupper, ikke omvendt.";
                return "Del antallet af carbonatomer med antallet af polære grupper.";
            },
            hint: ["Brug tallene på kortet.",
                   "Der er " + a.C + " carbonatom" + (a.C === 1 ? "" : "er") + " og " + a.grupper + " polær" + (a.grupper === 1 ? " gruppe" : "e grupper") + ".",
                   "Del " + a.C + " med " + a.grupper + "."],
            slut: "Der er " + prTekst + " carbonatom" + (pr === 1 ? "" : "er") + " pr. polær gruppe. Det er " +
                  (pr < 4 ? "færre end 4, så molekylet er polært." : (pr > 4 ? "flere end 4, så molekylet er upolært." : "netop 4, så molekylet ligger på grænsen."))
        };
    }

    /* Valg: polaert eller upolaert, med "Paa graensen" som tredje svar */
    function polTrin(id, spm, forkl, hint, slut) {
        var pol = D.polaer(id);
        return {
            type: "valg", til: "pol-stof", flyvTekst: pol ? "polært" : "upolært",
            spm: spm,
            start: function (s) { s.kortPol = "spm"; },
            svar: [{ t: "Polært", ok: pol, forkl: pol ? "" : forkl.polaert },
                   { t: "Upolært", ok: !pol, forkl: pol ? forkl.upolaert : "" },
                   { t: "På grænsen", forkl: forkl.graense }],
            efter: function (s) { s.kortPol = "vis"; s.obs = true; },
            hint: hint,
            slut: slut
        };
    }

    /* Valg: hvilken vaeske blandes stoffet med? Forsoeget viser svaret bagefter (fane 3) */
    function blandTrin(id, forkl, hint) {
        var s0 = D.stof(id), vand = D.blandbar(id, "vand"), fast = s0.tilstand === "fast";
        return {
            type: "valg",
            spm: fast ? "Hvilken væske opløses " + s0.navn + " i?" : "Hvilken væske blandes " + s0.navn + " med?",
            svar: [{ t: "Vand", ok: vand, forkl: vand ? "" : forkl.vand },
                   { t: "Heptan", ok: !vand, forkl: vand ? forkl.heptan : "" },
                   { t: "Begge væsker", forkl: forkl.begge }],
            efter: function (s) { s.kortPol = "vis"; },
            film: function (s) { s.forfraTest(); },
            seIgen: function (s) { s.forfraTest(); },
            hint: hint,
            slut: "Forsøget viser, at " + s0.navn + (fast ? " opløses i " : " blandes med ") + (vand ? "vand og ikke " + (fast ? "i" : "med") + " heptan." : "heptan og ikke " + (fast ? "i" : "med") + " vand.")
        };
    }

    /* Et stof paa kortet, klar til forsoeget. Fane 2: skiltet ved glassene venter, til
       eleven har svaret. Fane 3 (med linjer): grupperne er blaa, for dem fandt fane 2 */
    function stofOpsaet(id, linjer) {
        return function (s) {
            s.saetStof(id);
            s.glasPol = ["vis", "vis"];
            s.reserver = 3;
            if (linjer) {
                s.taelLinjer(id, linjer);
                s.markerAlle();
                s.facit = true;
            } else s.obs = false;
        };
    }
    /* Alt fremme, naar en loest opgave aabnes igen */
    function alt(id, s) {
        s.saetStof(id);
        s.faerdigeGlas(id);
        s.glasPol = ["vis", "vis"];
        s.obs = true;
        s.kortPol = "vis";
        s.reserver = 3;
        s.taelLinjer(id, ["grp:vis", "c:vis", "pr:vis"]);
        s.markerAlle();
        s.facit = true;
    }

    /* =================================================================
       FANE 1 VAND OG HEPTAN (fuldt stilladseret)
       ================================================================= */
    D.OPG_VAND = [
        {
            id: "heptan-i-vand", navn: "Heptan i vand",
            opsaet: function (s) {
                s.kort = "begge";
                s.saetStof("heptan");
                s.obs = false;
            },
            trin: [
                {
                    type: "handling", el: "glas-0", boble: "Klik",
                    spm: "Tilsæt heptan til glasset med vand.",
                    maal: function (s) { return s.harResultat(0); },
                    goer: function (s) { s.test(0); },
                    seIgen: function (s) { s.glas[0].nulstil(); s.test(0); },
                    svarTekst: "Heptan er tilsat glasset med vand, og glasset er rystet.",
                    hint: ["Glasset med vand står til venstre i stativet.",
                           "Klik på glasset med vand.",
                           "Pipetten tilsætter heptan, og glasset rystes."]
                },
                {
                    type: "valg",
                    spm: "Blandes vand og heptan?",
                    svar: [{ t: "Nej, der er to lag", ok: true },
                           { t: "Ja, der er ét lag", forkl: "Se på glasset. Der er en grænse mellem to væsker." },
                           { t: "Kun når glasset rystes", forkl: "Glasset er lige blevet rystet. Der er stadig to lag." }],
                    efter: function (s) { s.obs = true; },
                    hint: ["Se på glasset med vand.",
                           "Er der én væske i glasset, eller ligger to væsker oven på hinanden?",
                           "Der er en tydelig grænse mellem to lag."],
                    slut: "Vand og heptan blandes ikke. Der er to lag, også efter rystningen."
                },
                {
                    type: "valg", til: "lag-top",
                    spm: "Hvilken væske ligger øverst?",
                    start: function (s) { s.lagSpm = true; },
                    svar: [{ t: "Heptan", ok: true },
                           { t: "Vand", forkl: "Vand har den højeste densitet og ligger nederst." },
                           { t: "Det skifter, når glasset rystes", forkl: "Efter rystningen lægger heptanen sig øverst igen. Densiteten afgør, hvilket lag der ligger øverst." }],
                    efter: function (s) { s.lagSpm = false; s.lagVis = true; },
                    hint: ["Densiteten afgør, hvilket lag der ligger øverst.",
                           "Heptan har en lavere densitet end vand.",
                           "Væsken med den laveste densitet lægger sig øverst."],
                    slut: "Heptan har en lavere densitet end vand og ligger derfor øverst."
                }
            ],
            faerdig: function (s) { s.fyld(0, "heptan"); s.obs = true; s.lagVis = true; }
        },
        {
            id: "vandmolekylet", navn: "Vandmolekylet",
            opsaet: function (s) {
                s.kortStof = "vand";
                s.fyld(0, "heptan");
                s.lagVis = true;
            },
            trin: [
                {
                    type: "valg", til: "delta-o", flyvTekst: "δ−",
                    spm: "Hvilken ende af vandmolekylet er negativ (δ−)?",
                    start: function (s) { s.delta = "spm"; },
                    svar: [{ t: "Ved oxygenatomet", ok: true },
                           { t: "Ved hydrogenatomerne", forkl: "Oxygen har en højere elektronegativitet end hydrogen og trækker elektronerne mod sig." },
                           { t: "Ingen ende er negativ", forkl: "Bindingerne mellem O og H er polære, fordi ΔEN = 3,5 − 2,1 = 1,4." }],
                    efter: function (s) { s.delta = "vis"; },
                    hint: ["Elektronegativiteten afgør, hvilket atom der trækker mest i elektronerne.",
                           "O har elektronegativiteten 3,5, og H har 2,1.",
                           "Atomet med den højeste elektronegativitet bliver δ−."],
                    slut: "Oxygen trækker elektronerne mod sig. Derfor er O-enden δ−, og H-enderne er δ+."
                },
                {
                    type: "valg", til: "pol-vand", flyvTekst: "polært",
                    spm: "Er vand polært eller upolært?",
                    start: function (s) { s.glasPol[0] = "spm"; },
                    svar: [{ t: "Polært", ok: true },
                           { t: "Upolært", forkl: "Vandmolekylet har en negativ og en positiv ende." },
                           { t: "En ion", forkl: "Vand har ingen samlet ladning. Det er et molekyle med δ− og δ+." }],
                    efter: function (s) { s.glasPol[0] = "vis"; s.kortPol = "vis"; },
                    hint: ["Et molekyle med en negativ og en positiv ende er polært.",
                           "Vandmolekylet er δ− ved O og δ+ ved H.",
                           "Vand har polære bindinger og er vinklet."],
                    slut: "Vandmolekylet har en negativ og en positiv ende, så vand er polært."
                }
            ],
            faerdig: function (s) { s.delta = "vis"; s.glasPol[0] = "vis"; s.kortPol = "vis"; }
        },
        {
            id: "heptanmolekylet", navn: "Heptanmolekylet",
            opsaet: function (s) {
                s.kortStof = "heptan";
                s.fyld(0, "heptan");
                s.lagVis = true;
                s.glasPol = ["vis", "skjult"];
            },
            trin: [
                {
                    type: "valg",
                    spm: "Er bindingen mellem C og H polær eller upolær?",
                    svar: [{ t: "Upolær", ok: true },
                           { t: "Polær", forkl: "ΔEN = 2,5 − 2,1 = 0,4. Det er under 0,5." },
                           { t: "En ionbinding", forkl: "C og H er ikke-metaller, og ΔEN er kun 0,4." }],
                    hint: ["Brug elektronegativiteterne C 2,5 og H 2,1.",
                           "Find forskellen i elektronegativitet, ΔEN.",
                           "Er ΔEN under 0,5, er bindingen upolær."],
                    slut: "ΔEN = 2,5 − 2,1 = 0,4, så bindingen mellem C og H er upolær. Bindingen mellem to C er også upolær."
                },
                {
                    type: "valg", til: "pol-heptan", flyvTekst: "upolært",
                    spm: "Er heptan polært eller upolært?",
                    start: function (s) { s.glasPol[1] = "spm"; },
                    svar: [{ t: "Upolært", ok: true },
                           { t: "Polært", forkl: "Heptan har kun upolære bindinger og ingen negativ og positiv ende." },
                           { t: "En ion", forkl: "Heptan har ingen ladning. Det er et molekyle af C og H." }],
                    efter: function (s) { s.glasPol[1] = "vis"; s.kortPol = "vis"; },
                    hint: ["Et molekyle med kun upolære bindinger er upolært.",
                           "Heptan har kun bindinger mellem C og C og mellem C og H.",
                           "De bindinger er upolære."],
                    slut: "Heptan har kun upolære bindinger og er derfor upolært."
                },
                {
                    type: "valg",
                    spm: "Hvorfor blandes vand og heptan ikke?",
                    svar: [{ t: "Vand er polært, og heptan er upolært", ok: true },
                           { t: "Heptan har en lavere densitet end vand", forkl: "Densiteten afgør kun, hvilket lag der ligger øverst. Den afgør ikke, om væskerne blandes." },
                           { t: "Glasset er ikke rystet nok", forkl: "Glasset er rystet. Der er stadig to lag." }],
                    hint: ["Se på mærkerne under navnene på glassene.",
                           "Vand er polært, og heptan er upolært.",
                           "Polære stoffer blandes med polære, og upolære med upolære."],
                    slut: "Polære stoffer blandes med polære, og upolære med upolære. Vand er polært, og heptan er upolært."
                }
            ],
            faerdig: function (s) { s.glasPol = ["vis", "vis"]; s.kortPol = "vis"; }
        },
        {
            id: "glycerol", navn: "Glycerol",
            opsaet: function (s) {
                s.saetStof("glycerol");
                s.glasPol = ["vis", "vis"];
                s.obs = false;
            },
            trin: [
                tilsaetBegge(),
                {
                    type: "valg",
                    spm: "Hvilken væske blandes glycerol med?",
                    svar: [{ t: "Vand", ok: true },
                           { t: "Heptan", forkl: "Se på glasset med heptan. Der er to lag." },
                           { t: "Begge væsker", forkl: "Der er to lag i glasset med heptan." }],
                    efter: function (s) { s.obs = true; },
                    hint: ["Se på glassene.",
                           "Ét lag betyder, at væskerne blandes.",
                           "Glasset med vand har kun ét lag."],
                    slut: "Glycerol blandes med vand, men ikke med heptan."
                },
                {
                    type: "valg", til: "pol-stof", flyvTekst: "polært",
                    spm: "Hvad har glycerol og vand tilfælles?",
                    start: function (s) { s.kortPol = "spm"; },
                    svar: [{ t: "Begge er polære", ok: true },
                           { t: "Begge er upolære", forkl: "Vand er polært." },
                           { t: "Begge er væsker", forkl: "Heptan er også en væske, men blandes ikke med vand." }],
                    efter: function (s) { s.kortPol = "vis"; },
                    hint: ["Se på mærket under vand.",
                           "Polære stoffer blandes med polære.",
                           "Glycerol blandes med vand, som er polært."],
                    slut: "Glycerol er polært ligesom vand. Polære stoffer blandes med polære."
                }
            ],
            faerdig: function (s) { s.faerdigeGlas("glycerol"); s.obs = true; s.kortPol = "vis"; }
        },
        {
            id: "diiod", navn: "Diiod",
            opsaet: function (s) {
                s.saetStof("iod");
                s.glasPol = ["vis", "vis"];
                s.obs = false;
            },
            trin: [
                tilsaetBegge(),
                {
                    type: "valg",
                    spm: "Hvilken væske opløses diiod i?",
                    svar: [{ t: "Heptan", ok: true },
                           { t: "Vand", forkl: "Se på glasset med vand. Diiod opløses næsten ikke." },
                           { t: "Begge væsker", forkl: "Diiod opløses næsten ikke i vand." }],
                    efter: function (s) { s.obs = true; },
                    hint: ["Se på glassene.",
                           "Et stof, der opløses, farver væsken.",
                           "Heptanen bliver violet."],
                    slut: "Diiod opløses i heptan, som bliver violet. I vand opløses diiod næsten ikke."
                },
                {
                    type: "valg", til: "pol-stof", flyvTekst: "upolært",
                    spm: "Hvad har diiod og heptan tilfælles?",
                    start: function (s) { s.kortPol = "spm"; },
                    svar: [{ t: "Begge er upolære", ok: true },
                           { t: "Begge er polære", forkl: "Heptan er upolært." },
                           { t: "Begge er væsker", forkl: "Diiod er et fast stof." }],
                    efter: function (s) { s.kortPol = "vis"; },
                    hint: ["Se på mærket under heptan.",
                           "Upolære stoffer opløses i upolære.",
                           "Diiod opløses i heptan, som er upolært."],
                    slut: "Diiod er upolært ligesom heptan. Upolære stoffer opløses i upolære."
                }
            ],
            faerdig: function (s) { s.faerdigeGlas("iod"); s.obs = true; s.kortPol = "vis"; }
        }
    ];
    D.FRI_VAND = {
        pause: "Vælg et stof på kortet, og klik på et glas. Opgaven venter, til du går tilbage.",
        alle: "Vælg et stof på kortet, og klik på glassene."
    };

    /* =================================================================
       FANE 2 POLAERE GRUPPER (forsoeget foerst, saa grupperne)
       ================================================================= */
    D.OPG_GRUPPER = [
        {
            id: "hexanol", navn: "Hexan-1-ol",
            opsaet: stofOpsaet("hexanol"),
            trin: [
                tilsaetBegge(),
                polTrin("hexanol", "Er hexan-1-ol polært eller upolært?",
                    { polaert: "Et polært stof blandes med vand. Hexan-1-ol giver to lag med vand.",
                      graense: "Hexan-1-ol blandes med heptan og giver to lag med vand. Det er tegn på et upolært stof." },
                    ["Se på glassene. Hvilken væske blandes hexan-1-ol med?",
                     "Hexan-1-ol blandes med heptan, men ikke med vand.",
                     "Upolære stoffer blandes med upolære, og heptan er upolært."],
                    "Hexan-1-ol blandes med heptan og er derfor upolært."),
                {
                    type: "handling", erSvar: true, el: "formel", boble: "Klik",
                    spm: "Klik på den polære gruppe i hexan-1-ol.",
                    start: function (s) { s.grpKlik = true; s.taelLinjer("hexanol", ["grp"]); },
                    maal: function (s) { return s.alleMarkeret(); },
                    goer: function (s) { s.markerAlle(); },
                    efter: function (s) { s.grpKlik = false; s.facit = true; s.visLinje("grp"); },
                    svarTekst: "OH-gruppen er den polære gruppe.",
                    hint: ["En polær gruppe er en gruppe med et oxygenatom.",
                           "Find O i formlen.",
                           "Klik på OH for enden af kæden."],
                    slut: "OH-gruppen er polær, fordi oxygen har en høj elektronegativitet. Resten af molekylet er en upolær carbonkæde."
                },
                {
                    type: "felt", til: "linje-c",
                    spm: "Hvor mange carbonatomer har hexan-1-ol?",
                    pre: "Carbonatomer", enhed: "", facit: 6, tol: 0.01,
                    start: function (s) { s.taelLinjer("hexanol", ["c"]); },
                    efter: function (s) { s.visLinje("c"); },
                    fejl: function (v) {
                        if (v === 7) return "Tæl kun C. O og H er ikke carbonatomer.";
                        if (v < 6) return "Tæl alle C i kæden, også det, OH-gruppen sidder på.";
                        return "Tæl C i formlen.";
                    },
                    hint: ["Tæl C i formlen.",
                           "Carbonatomerne sidder i en række i kæden.",
                           "Hex- i navnet betyder 6."],
                    slut: "Hexan-1-ol har 6 carbonatomer og 1 polær gruppe."
                },
                prTrin("hexanol")
            ],
            faerdig: function (s) { alt("hexanol", s); }
        },
        {
            id: "glucose", navn: "Glucose",
            opsaet: stofOpsaet("glucose"),
            trin: [
                tilsaetBegge(),
                polTrin("glucose", "Er glucose polært eller upolært?",
                    { upolaert: "Et upolært stof opløses i heptan. Glucose opløses i vand.",
                      graense: "Glucose opløses i vand og slet ikke i heptan." },
                    ["Se på glassene. Hvilken væske opløses glucose i?",
                     "Glucose opløses i vand, men ikke i heptan.",
                     "Polære stoffer opløses i polære, og vand er polært."],
                    "Glucose opløses i vand og er derfor polært."),
                {
                    type: "felt", til: "linje-grp",
                    spm: "Hvor mange polære grupper har glucose?",
                    pre: "Polære grupper", enhed: "", facit: 6, tol: 0.01,
                    start: function (s) { s.taelLinjer("glucose", ["grp"]); },
                    efter: function (s) { s.visLinje("grp"); s.markerAlle(); s.facit = true; },
                    fejl: function (v) {
                        if (v === 5) return "Gruppen med det dobbeltbundne O har også et oxygenatom. Den er også en polær gruppe.";
                        return "Tæl alle grupper med et oxygenatom.";
                    },
                    hint: ["En polær gruppe er en gruppe med et oxygenatom.",
                           "Tæl OH-grupperne, og husk gruppen med det dobbeltbundne O.",
                           "Glucose har 5 OH-grupper og 1 gruppe med et dobbeltbundet O."],
                    slut: "Glucose har 6 polære grupper, 5 OH-grupper og en gruppe med et dobbeltbundet O."
                },
                (function () {
                    var t = prTrin("glucose");
                    t.start = function (s) { s.taelLinjer("glucose", ["c:vis", "pr"]); };
                    return t;
                }())
            ],
            faerdig: function (s) { alt("glucose", s); }
        },
        {
            id: "citronsyre", navn: "Citronsyre",
            opsaet: stofOpsaet("citronsyre"),
            trin: [
                tilsaetBegge(),
                polTrin("citronsyre", "Er citronsyre polært eller upolært?",
                    { upolaert: "Et upolært stof opløses i heptan. Citronsyre opløses i vand.",
                      graense: "Citronsyre opløses i vand og slet ikke i heptan." },
                    ["Se på glassene. Hvilken væske opløses citronsyre i?",
                     "Citronsyre opløses i vand, men ikke i heptan.",
                     "Polære stoffer opløses i polære, og vand er polært."],
                    "Citronsyre opløses i vand og er derfor polært."),
                {
                    type: "handling", erSvar: true, el: "formel", boble: "Klik",
                    spm: "Klik på alle de polære grupper i citronsyre.",
                    start: function (s) { s.grpKlik = true; s.taelLinjer("citronsyre", ["grp"]); },
                    maal: function (s) { return s.alleMarkeret(); },
                    goer: function (s) { s.markerAlle(); },
                    efter: function (s) { s.grpKlik = false; s.facit = true; s.visLinje("grp"); },
                    svarTekst: "Citronsyre har tre COOH-grupper og en OH-gruppe.",
                    hint: ["En polær gruppe er en gruppe med et oxygenatom. En COOH-gruppe er én polær gruppe.",
                           "Citronsyre har tre COOH-grupper og en OH-gruppe.",
                           "Der er fire polære grupper i alt. Klik på hver af dem."],
                    slut: "Citronsyre har 4 polære grupper, tre COOH-grupper og en OH-gruppe."
                },
                (function () {
                    var t = prTrin("citronsyre", function (v) {
                        if (v === 4) return "4 er antallet af polære grupper. Del antallet af carbonatomer med det.";
                        return "";
                    });
                    t.start = function (s) { s.taelLinjer("citronsyre", ["c:vis", "pr"]); };
                    return t;
                }())
            ],
            faerdig: function (s) { alt("citronsyre", s); }
        }
    ];

    /* =================================================================
       FANE 3 TOMMELFINGERREGLEN (tallet og forudsigelsen foerst)
       ================================================================= */
    var POL_HINT = ["Der skal 4 carbonatomer til at ophæve virkningen af én polær gruppe.",
                    "Er der færre end 4 carbonatomer pr. polær gruppe, er molekylet polært. Er der flere, er det upolært."];

    D.OPG_REGEL = [
        {
            id: "methanol", navn: "Methanol",
            opsaet: stofOpsaet("methanol", ["grp:vis", "c:vis"]),
            trin: [
                prTrin("methanol"),
                polTrin("methanol", "Er methanol polært eller upolært?",
                    { upolaert: "Der skal 4 carbonatomer til at ophæve virkningen af én polær gruppe. Methanol har kun 1.",
                      graense: "Et molekyle ligger på grænsen med netop 4 carbonatomer pr. polær gruppe. Methanol har 1." },
                    POL_HINT.concat(["Methanol har 1 carbonatom pr. polær gruppe."]),
                    "Methanol har færre end 4 carbonatomer pr. polær gruppe og er polært."),
                blandTrin("methanol",
                    { heptan: "Heptan er upolært, og methanol er polært.",
                      begge: "Polære stoffer blandes med polære. Heptan er upolært." },
                    ["Methanol er polært.", "Polære stoffer blandes med polære.", "Vand er polært, og heptan er upolært."])
            ],
            faerdig: function (s) { alt("methanol", s); }
        },
        {
            id: "pentanol", navn: "Pentan-1-ol",
            opsaet: stofOpsaet("pentanol", ["grp:vis", "c:vis"]),
            trin: [
                prTrin("pentanol"),
                polTrin("pentanol", "Er pentan-1-ol polært eller upolært?",
                    { polaert: "Pentan-1-ol har 5 carbonatomer pr. polær gruppe. Det er flere end 4.",
                      graense: "Et molekyle ligger på grænsen med netop 4 carbonatomer pr. polær gruppe. Pentan-1-ol har 5." },
                    POL_HINT.concat(["Pentan-1-ol har 5 carbonatomer pr. polær gruppe."]),
                    "Pentan-1-ol har flere end 4 carbonatomer pr. polær gruppe og er upolært."),
                blandTrin("pentanol",
                    { vand: "Pentan-1-ol er upolært, og vand er polært.",
                      begge: "Upolære stoffer blandes med upolære. Vand er polært." },
                    ["Pentan-1-ol er upolært.", "Upolære stoffer blandes med upolære.", "Vand er polært, og heptan er upolært."])
            ],
            faerdig: function (s) { alt("pentanol", s); }
        },
        {
            id: "ethandiol", navn: "Ethan-1,2-diol",
            opsaet: stofOpsaet("ethandiol", ["grp:vis", "c:vis"]),
            trin: [
                prTrin("ethandiol", function (v) {
                    if (v === 2) return "2 er antallet af carbonatomer. Del det med antallet af polære grupper.";
                    return "";
                }),
                blandTrin("ethandiol",
                    { heptan: "Ethan-1,2-diol har 1 carbonatom pr. polær gruppe og er polært. Heptan er upolært.",
                      begge: "Ethan-1,2-diol er polært og blandes ikke med et upolært stof som heptan." },
                    POL_HINT.concat(["Ethan-1,2-diol er polært, og polære stoffer blandes med polære."]))
            ],
            faerdig: function (s) { alt("ethandiol", s); }
        },
        {
            id: "hexansyre", navn: "Hexansyre",
            opsaet: stofOpsaet("hexansyre", ["grp:vis", "c:vis"]),
            trin: [
                prTrin("hexansyre", function (v) {
                    if (v === 3) return "En COOH-gruppe er én polær gruppe.";
                    if (v === 5) return "Carbonatomet i COOH-gruppen tæller med.";
                    return "";
                }),
                blandTrin("hexansyre",
                    { vand: "Hexansyre har 6 carbonatomer pr. polær gruppe og er upolært. Vand er polært.",
                      begge: "Hexansyre er upolært og blandes ikke med et polært stof som vand." },
                    POL_HINT.concat(["Hexansyre er upolært, og upolære stoffer blandes med upolære."]))
            ],
            faerdig: function (s) { alt("hexansyre", s); }
        },
        {
            /* Udfordringen (R29): hvor lang maa kaeden vaere med to OH-grupper? */
            id: "to-oh", navn: "To OH-grupper", frivillig: true, knap: "Udfordring →",
            opsaet: function (s) {
                s.kort = "udf";
                s.visVial = false;
                s.glasPol = ["vis", "vis"];
                s.reserver = 3;
                s.linje("grp", "Polære grupper", 2, "vis");
                s.linje("c", "Carbonatomer", 7, "spm");
            },
            trin: [
                {
                    type: "felt", til: "linje-c",
                    spm: "Hvor mange carbonatomer kan alkoholen højst have og være polær?",
                    pre: "Carbonatomer", enhed: "", facit: 7, tol: 0.001,
                    fejl: function (v) {
                        if (v !== Math.round(v)) return "Antallet af carbonatomer er et helt tal.";
                        if (v === 8) return "Med 8 carbonatomer er der netop 4 pr. polær gruppe. Så ligger alkoholen på grænsen.";
                        if (v > 8) return "Med " + v + " carbonatomer er der flere end 4 pr. polær gruppe, så alkoholen er upolær.";
                        return "Alkoholen kan godt have flere carbonatomer og stadig være polær.";
                    },
                    efter: function (s) {
                        s.visLinje("c");
                        s.linje("pr", "Carbonatomer pr. polær gruppe", 3.5, "vis");
                        s.facit = true;
                        s.saetStof("heptandiol");
                    },
                    film: function (s) { s.testBegge(); },
                    seIgen: function (s) { s.forfraTest(); },
                    hint: ["Hver OH-gruppe kan ophæve virkningen af 4 carbonatomer.",
                           "To OH-grupper kan ophæve 8 carbonatomer. Med netop 8 ligger alkoholen på grænsen.",
                           "Der skal være færre end 8 carbonatomer."],
                    slut: "Med 7 carbonatomer er der 3,5 pr. polær gruppe, så alkoholen er polær og blandes med vand."
                }
            ],
            faerdig: function (s) {
                s.visLinje("c");
                s.linje("pr", "Carbonatomer pr. polær gruppe", 3.5, "vis");
                s.facit = true;
                s.saetStof("heptandiol");
                s.faerdigeGlas("heptandiol");
            }
        }
    ];

    /* =================================================================
       FANE 4 HIGHSCORE (R26): Spil paa tid og Oev uden tid
       ================================================================= */
    D.SPIL_OPG = [
        {
            id: "spil", navn: "Vand eller heptan",
            trin: [{
                type: "spil", start: function (s) { s.spilKlar(); },
                spil: {
                    liste: "vand_eller_heptan", titel: "Vand eller heptan", runder: 10, bonusTid: 10,
                    regel: "Klik på det glas, som stoffet blandes med eller opløses i. Jo hurtigere du er, jo flere point får du.",
                    tillad: ["glas-0", "glas-1"],
                    ny: function (s, nr) { s.spilNy(nr); },
                    spm: function (s) { return s.spilSpm(); }
                }
            }],
            faerdig: function (s) { s.spilKlar(); }
        }
    ];

    void Navn;
}());
