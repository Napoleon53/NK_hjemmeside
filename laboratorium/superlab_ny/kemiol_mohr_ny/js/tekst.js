/* =====================================================================
   tekst.js - teksten til "Mohrtitrering: Salt i øjenskyllevand og chips"

   Ordene er bogens (Øvelse 6.3a og 6.3b). Det, der er ens i titreringerne,
   staar i kemiol_faelles/js/faellestekst.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;
    var SLUT = "Tilsæt én dråbe ad gangen med korte klik på hanen, når der er omkring 1 mL tilbage.";
    var IND = { kort: "Tilsæt 10-15 dråber dichlorfluorescein", tekst: "Tilsæt 10-15 dråber af indikatoren dichlorfluorescein til kolben. Den er gulgrøn.",
        hint: "Træk dråbeflasken med dichlorfluorescein til kolben. Hvert klik på pilen giver 4 dråber mere." };
    var DEX = { kort: "Tilsæt en spatelspids dextrin", tekst: "Tilsæt en spatelspids dextrin til kolben. Dextrin holder bundfaldet fordelt i væsken, så farveskiftet er lettere at se.",
        hint: "Træk glasset med dextrin til kolben. En ren spatel tager selv en spatelspids." };
    var TITRER = { kort: "Titrér til lyserød", tekst: "Lad sølv(I)nitrat dryppe ned i kolben. Stop, når hele kolben er lyserød, og farven bliver." };
    function titrer(mL) { return { kort: TITRER.kort, tekst: TITRER.tekst, hint: "Hold hanen nede til de første " + mL + " mL. " + SLUT }; }
    function regn(x, p) {
        return {
            nag: { spm: "Trin 1: Hvad er stofmængden af sølv(I)nitrat, der er tilsat " + x + "?", hint: "Stofmængden er koncentrationen ganget med volumenet." },
            nna: { spm: "Trin 2: Hvad er stofmængden af natriumchlorid i kolben?", info: "Sølv(I)ioner og chloridioner reagerer i forholdet 1:1, og der er én chloridion for hver enhed natriumchlorid." },
            mna: { spm: "Trin 3: Hvad er massen af natriumchlorid i kolben?", info: "Molarmassen for natriumchlorid er 58,44 g/mol.", hint: "Massen er stofmængden ganget med molarmassen." },
            pct: p
        };
    }
    var OB = regn("øjenskyllevandet", { spm: "Trin 4: Hvad er masseprocenten af natriumchlorid i øjenskyllevand?", info: "Øjenskyllevand har næsten samme densitet som vand, så 5,00 mL vejer 5,00 g.",
            hint: "Masseprocenten er massen af natriumchlorid divideret med massen af øjenskyllevandet og ganget med 100 %." }),
        OE = regn("saltet fra chipsene", { spm: "Trin 4: Hvad er masseprocenten af natriumchlorid i chips?",
            hint: "Masseprocenten er massen af natriumchlorid divideret med massen af chips og ganget med 100 %." }), OPGAVER = {};
    Object.keys(OB).forEach(function (k) { OPGAVER[k + "b"] = OB[k]; OPGAVER[k + "e"] = OE[k]; });

    NK.TEKST = NK.flet({ titrant: "sølv(I)nitrat", std: "øjenskyllevand", stdb: "øjenskyllevandet", stam: "øjenskyllevandet", proeve: "chips", flade: "bunden af menisken" }, {
        titel: "Mohrtitrering",
        "top-ligning": "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)",
        "intro-titel": "Mohrtitrering: Salt i øjenskyllevand og chips",
        "intro-formaal": "Forsøget bestemmer, hvor mange procent natriumchlorid der er i øjenskyllevand og i chips.",
        "intro-trin": [
            "Del 1: 5,00 mL øjenskyllevand titreres med 0,0500 M sølv(I)nitrat.",
            "Del 2: Saltet i omkring 2 g chips opløses i vand og titreres på samme måde.",
            "Hver del har først en udførelse og derefter en beregning. De to dele kan laves hver for sig."
        ],
        "intro-uheld": "Brug briller og kittel. Sølv(I)nitrat er ætsende og giver sorte pletter på hud og tøj.",

        "teori-titel": "Teori",
        "teori-indhold": [
            { overskrift: "Sølv(I)ioner fælder chlorid" },
            "Når sølv(I)nitrat drypper ned i en kolbe med chloridioner, dannes der sølvchlorid, AgCl. Det er tungtopløseligt og ses som et hvidt bundfald.",
            "Reaktionen sker i forholdet 1:1. Stofmængden af sølv(I)ioner fra buretten er derfor lig med stofmængden af chloridioner i kolben, når al chlorid er fældet.",
            "Øjenskyllevand er 0,9 % natriumchlorid i vand. Det er den samme saltkoncentration som i tårer, og derfor svier det ikke.",
            { overskrift: "Saltet i chips" },
            "Saltet sidder på overfladen af chipsene og opløses i vandet i kolben. Stivelsen og fedtet bliver i chipsene og reagerer ikke med sølv(I)ioner.",
            "Mængden af vand skal ikke måles præcist. Vandet ændrer ikke, hvor mange chloridioner der er i kolben.",
            { overskrift: "Indikatoren viser, at al chlorid er fældet" },
            "Dichlorfluorescein er gulgrøn, når den er opløst i vand. Så længe der er chloridioner tilbage, sætter de sig på bundfaldet og holder indikatoren væk.",
            "Når al chlorid er fældet, sætter de næste sølv(I)ioner sig på bundfaldet. Så kan indikatoren også sætte sig der, og bundfaldet bliver lyserødt.",
            "Dextrin holder bundfaldet som små korn i hele væsken. Så er der mere overflade, som indikatoren kan sætte sig på."
        ],
        afsnit: { del1: "Natriumchlorid i øjenskyllevand", del2: "Natriumchlorid i chips" },

        formaal: {
            linje: { del1: "Del 1: Bestem, hvor mange procent natriumchlorid der er i øjenskyllevand", del2: "Del 2: Bestem, hvor mange procent natriumchlorid der er i chips" },
            nu: { del1: "5,00 mL øjenskyllevand titreres med 0,0500 M sølv(I)nitrat.", del2: "Saltet i omkring 2 g chips titreres med 0,0500 M sølv(I)nitrat." },
            kaede: [["Del 1", "Bestem natriumchlorid i øjenskyllevand"], ["Del 2", "Bestem natriumchlorid i chips"]],
            dele: {
                del1: { titel: "Del 1", begynd: "Begynd Del 1", trin: [
                    { titel: "Hvor meget salt er der i øjenskyllevand?", tekst: [
                        "På flasken med øjenskyllevand står der, at det indeholder 0,9 % natriumchlorid. Titreringen viser, om tallet passer.",
                        { kaede: 0 }
                    ] },
                    { titel: "Sølv(I)ioner reagerer med chlorid", tekst: [
                        "Buretten fyldes med sølv(I)nitrat. Sølv(I)ionerne reagerer med chloridionerne i kolben, og der dannes et hvidt bundfald:",
                        { ligning: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)" },
                        "Forholdet er 1:1, så forbruget fra buretten viser, hvor mange chloridioner der var i kolben."
                    ] },
                    { titel: "Farven viser, hvornår der skal stoppes", tekst: [
                        "Indikatoren dichlorfluorescein farver kolben <b>gulgrøn</b>.",
                        "Når al chlorid er fældet, bliver kolben <b>lyserød</b>. Så lukkes hanen."
                    ] }
                ] },
                del2: { titel: "Del 2", begynd: "Begynd Del 2", trin: [
                    { titel: "Hvor meget salt er der i chips?", tekst: [
                        "Del 1 er færdig. Nu bestemmes saltet i chips med den samme titrering og den samme sølv(I)nitrat:",
                        { tal: "c(AgNO₃) = 0,0500 M" }
                    ] },
                    { titel: "Saltet skal først ud i vandet", tekst: [
                        "Omkring 2 g chips røres i vand, til saltet er opløst. Chipsene bliver i kolben under titreringen.",
                        "Omslaget er det samme som i Del 1: fra gulgrøn til lyserød."
                    ] }
                ] }
            }
        },
        spring: {
            knap: "Gå direkte til chips", sikker: "Ryd bordet, og gå til chips",
            forklar: "De to dele kan laves hver for sig.",
            titel: "Hvor meget salt er der i chips?",
            tekst: "Saltet i chips bestemmes ved at titrere det med sølv(I)nitrat:",
            oplyst: "Del 1 er sprunget over. Koncentrationen står på flasken:",
            venter: "Beregningen kan laves, når massen af chips og forbruget står i skemaet.",
            fyldE: "Fyld buretten med sølv(I)nitrat. Dryp til omkring 0."
        },

        /* Forstå forsøget (kemiol_faelles/js/forstaa.js): svaret uden hint er det rigtige */
        forstaa: {
            om: "8 korte spørgsmål om bundfaldet, farverne og resultatet.",
            kan: ["Forklare, hvad der sker med chloridionerne", "Kende omslaget på farven", "Vurdere, hvad en fejl betyder for resultatet"],
            spm: [
                { sp: "Sølv(I)nitrat drypper ned i øjenskyllevandet, og kolben bliver uklar. Hvad er det hvide stof?",
                  valg: [{ t: "Sølvchlorid, AgCl" }, { t: "Natriumchlorid, NaCl", hint: "Natriumchlorid er letopløseligt og er opløst i øjenskyllevandet fra starten." }, { t: "Natriumnitrat, NaNO₃", hint: "Alle nitrater er letopløselige, så natrium- og nitrationerne bliver i vandet." }],
                  efter: "Sølv(I)ioner og chloridioner danner sølvchlorid, som er tungtopløseligt." },
                { sp: "Hvilke ioner er tilskuerioner, når sølv(I)nitrat reagerer med natriumchlorid?",
                  valg: [{ t: "Na⁺ og NO₃⁻" }, { t: "Ag⁺ og Cl⁻", hint: "De to ioner reagerer med hinanden og danner bundfaldet." }, { t: "Na⁺ og Cl⁻", hint: "Chloridionen bliver en del af bundfaldet." }],
                  efter: "Natrium- og nitrationerne er opløst både før og efter reaktionen." },
                { sp: "Hvilken farve har kolben, når hanen skal lukkes?",
                  valg: [{ t: "Gulgrøn", mM: { "DCF": 0.009 }, hint: "Her er der stadig chloridioner tilbage i kolben." }, { t: "Lyserød", mM: { "AgDCF": 0.009 } }, { t: "Farveløs", mM: { "Na+": 10 }, hint: "Indikatoren forsvinder ikke. Den skifter farve." }],
                  efter: "Kolben bliver lyserød, når al chlorid er fældet." },
                { sp: "Hvorfor skifter dichlorfluorescein farve ved omslaget?", figur: [{ mM: { "DCF": 0.009 }, navn: "Opløst i vandet" }, { mM: { "AgDCF": 0.009 }, navn: "På bundfaldet" }],
                  valg: [{ t: "Den sætter sig på bundfaldet, når der ikke er mere chlorid" }, { t: "Den reagerer med chloridionerne", hint: "Chloridionerne reagerer med sølv(I)ionerne. Se, hvor indikatoren sidder på de to billeder." }, { t: "Den bliver fortyndet", hint: "Fortynding gør farven svagere, men giver ikke en ny farve." }],
                  efter: "Først når al chlorid er fældet, er der plads til indikatoren på bundfaldet." },
                { sp: "Der tilsættes omkring 25 mL vand til øjenskyllevandet, og volumenet måles ikke præcist. Hvorfor ændrer det ikke resultatet?",
                  valg: [{ t: "Stofmængden af chlorid er den samme" }, { t: "Koncentrationen af chlorid er den samme", hint: "Koncentrationen falder, når der kommer vand i. Tænk på antallet af chloridioner." }, { t: "Vandet reagerer med sølv(I)nitrat", hint: "Vand reagerer ikke med sølv(I)ioner." }],
                  efter: "Titreringen måler stofmængden af chlorid, og den ændrer sig ikke af vand." },
                { sp: "Chipsene røres i vand før titreringen. Hvorfor?",
                  valg: [{ t: "Saltet skal opløses i vandet" }, { t: "Fedtet skal opløses i vandet", hint: "Fedt er hydrofobt og opløses ikke i vand." }, { t: "Stivelsen skal reagere med sølv(I)nitrat", hint: "Stivelse reagerer ikke med sølv(I)ioner." }],
                  efter: "Kun chloridioner, der er opløst i vandet, reagerer med sølv(I)ionerne." },
                { sp: "Chipsene røres kun kort, så noget af saltet stadig sidder på dem ved omslaget. Hvad sker der med det beregnede saltindhold?",
                  valg: [{ t: "Det bliver for lavt" }, { t: "Det bliver for højt", hint: "Der er færre chloridioner i vandet, så forbruget af sølv(I)nitrat bliver mindre." }, { t: "Det bliver det samme", hint: "Saltet på chipsene bliver ikke målt med." }],
                  efter: "Forbruget bliver for lille, og så bliver massen af natriumchlorid også for lille." },
                { sp: "Hanen bliver lukket 1 mL for sent. Hvad sker der med det beregnede saltindhold?",
                  valg: [{ t: "Det bliver for højt" }, { t: "Det bliver for lavt", hint: "Der er tilsat for meget sølv(I)nitrat, så forbruget er for stort." }, { t: "Det bliver det samme", hint: "Forbruget fra buretten bruges direkte i beregningen." }],
                  efter: "Forbruget er for stort. Så ser det ud, som om der var mere chlorid i kolben." }
            ]
        },

        trin: {
            pip1: { kort: "Pipettér 5,00 mL øjenskyllevand i en kolbe", tekst: "Pipettér 5,00 mL øjenskyllevand over i en konisk kolbe.",
                hint: "Træk fuldpipetten på 5 mL til flasken med øjenskyllevand. Klik derefter på kolben." },
            vand1: { kort: "Tilsæt omkring 25 mL vand", tekst: "Tilsæt omkring 25 mL demineraliseret vand til øjenskyllevandet. Volumenet skal ikke være præcist.",
                hint: "Træk sprøjteflasken til kolben, og skriv 30 i feltet Fyld op til. Så er der 5 mL øjenskyllevand og 25 mL vand." },
            ind1: IND, dex1: DEX,
            klar1: { kort: "Stil kolben under buretten", tekst: "Stil kolben på magnetomrøreren under buretten, og tænd omrøreren.",
                hint: "Omrøreren er den flade kasse under buretten. Affaldsbægeret bliver flyttet til side. Klik på omrøreren for at tænde den." },
            titrer1: titrer(14),
            regnc: { kort: "Beregn natriumchlorid i øjenskyllevand", tekst: "Beregn, hvor mange procent natriumchlorid der er i øjenskyllevandet. Beregningen står i journalen.", hint: "Tryk på knappen Åbn journalen." },

            fyldE: { kort: "Fyld buretten igen", tekst: "Fyld buretten igen med sølv(I)nitrat, og dryp til omkring 0." },
            afvej3: { kort: "Afvej omkring 2 g chips", tekst: "Afvej omkring 2 g chips i vejebåden.",
                hint: "Træk posen med chips til vejebåden, og skriv 2 i feltet Fyld op til. Massen skal være mellem 1,8 og 2,2 g." },
            portion3: { kort: "Hæld chipsene i en ren kolbe", tekst: "Hæld chipsene fra vejebåden ned i en ren kolbe.", hint: "Træk vejebåden til den rene kolbe, og slip." },
            vand3: { kort: "Tilsæt omkring 50 mL vand", tekst: "Tilsæt omkring 50 mL demineraliseret vand til chipsene.", hint: "Træk sprøjteflasken til kolben, og skriv 50 i feltet Fyld op til." },
            klar3: { kort: "Rør, til saltet er opløst", tekst: "Stil kolben med chips på magnetomrøreren, og tænd den. Lad den røre, til saltet er opløst. Det tager 5 minutter i virkeligheden, men her går det hurtigere.",
                hint: "Omrøreren er den flade kasse under buretten. Klik på omrøreren for at tænde den." },
            ind3: IND, dex3: DEX,
            titrer3: titrer(7),
            regne: { kort: "Beregn natriumchlorid i chips", tekst: "Beregn, hvor mange procent natriumchlorid der er i chipsene. Beregningen står i journalen.", hint: "Tryk på knappen Åbn journalen." }
        },
        rigtigt: {
            pip1: ["Øjenskyllevandet er afmålt", "kolbe1"], vand1: ["Vandet er tilsat", "kolbe1"], ind1: ["Indikatoren er tilsat", "kolbe1"], dex1: ["Dextrinen er tilsat", "kolbe1"], klar1: ["Kolben er klar", "glas"],
            regnc: ["Indholdet er bestemt", "midt"],
            afvej3: ["Massen er rigtig", "boble"], portion3: ["Chipsene er i kolben", "kolbe2"], vand3: ["Vandet er tilsat", "kolbe2"], klar3: ["Saltet er opløst", "glas"], ind3: ["Indikatoren er tilsat", "kolbe2"], dex3: ["Dextrinen er tilsat", "kolbe2"],
            regne: ["Indholdet er bestemt", "midt"]
        },
        pil: { haeld: "Hæld chipsene herned", kommVand: "Tilsæt vand her", indikator: "Dryp indikatoren herned", dextrin: "Kom dextrin heri", vent: "Vent, til saltet er opløst" },
        sikker: {
            pulver: "Kom chips heri", vandb: "Kom 25 mL vand heri", vande: "Kom 50 mL vand heri",
            led: {
                skrivMasse: "Aflæs vægten, og skriv massen af chips i feltet.",
                forTung: "Vægten viser over {max} g. Tøm vejebåden i affaldsbeholderen, og afvej igen.",
                portion: "Hæld chipsene fra vejebåden ned i {glas}.",
                oeje: ["Der skal 5,00 mL øjenskyllevand i {glas}. Træk først fuldpipetten på 5 mL til flasken med øjenskyllevand.", "Fuldpipetten er fyldt med øjenskyllevand. Tøm den i {glas}."],
                vandb: "Tilsæt omkring 25 mL demineraliseret vand til {glas}. Skriv 30 i feltet, og tryk Fyld. Så er der 5 mL øjenskyllevand og 25 mL vand.",
                vande: "Tilsæt omkring 50 mL demineraliseret vand til {glas}. Skriv 50 i feltet, og tryk Fyld.",
                oploes: "Vent, til saltet fra chipsene er opløst. Det tager 5 minutter i virkeligheden, men her går det hurtigere.",
                indikator: "Tilsæt 10-15 dråber dichlorfluorescein til {glas}. Hvert klik på pilen giver 4 dråber mere.",
                dextrin: "Tilsæt en spatelspids dextrin til {glas}. Dextrin holder bundfaldet fordelt i væsken."
            }
        },
        skala: { navne: ["gulgrøn", "lyserød"], nu: ["Kolben er gulgrøn, så der er stadig chlorid tilbage. Titrér videre.", "Kolben er lyserød. Stop her."] },
        felter: { e1m: { spm: "Hvad er massen af de afvejede chips?", enhed: "g", dec: 3, eks: "fx 1,284" } },
        maaling: {
            vaegtTom: "Der ligger ingen chips i vejebåden på vægten.",
            vaegtLidt: "Vægten viser under 1,8 g. Der skal flere chips i vejebåden.",
            vaegtMeget: "Vægten viser over 2,2 g. Tøm vejebåden i affaldsbeholderen, og afvej igen.",
            forkertB: "Kolben under buretten skal indeholde 5,00 mL øjenskyllevand.",
            forkertE: "Kolben under buretten skal indeholde omkring 2 g chips.",
            ingenVand: "Der mangler vand i kolben.", ikkeOploest: "Saltet fra chipsene er ikke opløst endnu. Lad omrøreren køre lidt længere.",
            ingenIndikator: "Der mangler dichlorfluorescein i kolben. Der skal 10-15 dråber i.", ingenDextrin: "Der mangler en spatelspids dextrin i kolben.",
            farve: "Hele kolben skal være lyserød, og farven skal blive."
        },
        stopur: { gaar: "Vent, og se, om den lyserøde farve bliver.", faerdig: "Den lyserøde farve er blevet.", vaek: "Farven forsvandt igen. Tilsæt én dråbe mere." },
        formelt: { vask: "Sølv og sølvchlorid må ikke komme i vasken. De hører til i affaldsbeholderen.", dab: "Sølv(I)nitrat på huden skylles af med meget vand. Pletten bliver først sort i morgen." },
        galt: {
            formeget: ["Der er kommet rigeligt med chips i vejebåden. Omkring 2 g er en prøve. Resten er aftensmad.",
                "Vejledningen siger omkring 2 g. Den mængde her er mere en skål end en prøve."],
            udenIndikator: ["Indikatoren står stadig på hylden. Uden den er der kun hvidt bundfald at kigge på, og det skifter aldrig farve.",
                "Der mangler indikator i kolben. Omslaget er svært at se, når der ikke er noget, der kan slå om."],
            hastvaerk: ["Noget af saltet sidder stadig på chipsene. Det bliver ikke målt, bare fordi nogen har travlt.",
                "Omrøreren skal have lov at arbejde lidt. Salt, der sidder på en chip, kan buretten ikke finde."],
            overtitreret: ["Omslaget er passeret for et godt stykke tid siden. Sølv er for resten ikke billigt.",
                "Et kort klik på hanen giver én dråbe. Den mulighed bliver som regel opdaget lidt for sent."]
        },
        regn: {
            overskrifter: { b: "Del 1: Natriumchlorid i øjenskyllevand", e: "Del 2: Natriumchlorid i chips" },
            venter: { b: "Beregningen kan laves, når forbruget til øjenskyllevandet står i skemaet.", e: "Beregningen kan laves, når massen af chips og forbruget står i skemaet." },
            opgaver: OPGAVER,
            navne: { c: "koncentrationen af sølv(I)nitrat", M: "molarmassen", Vb: "forbruget af sølv(I)nitrat", Ve: "forbruget af sølv(I)nitrat", n: "stofmængden af natriumchlorid", m: "massen af natriumchlorid",
                     pb: "massen af øjenskyllevandet", pe: "massen af chips" },
            slutB: "Forsøget giver {x} %, og på flasken står der 0,9 %. Resultatet ligger {y} % fra flasken.",
            slutE: "Forsøget giver {x} %, og ifølge producenten er der 1,3 g salt i 100 g chips, altså 1,3 %. Resultatet ligger {y} % fra det tal.",
            slutStor: "Afvigelsen er stor. Hanen kan være lukket for sent, eller buretten kan være aflæst forkert. Titreringen kan laves om under Resultatskema."
        },
        skema: { m: "Masse af chips (g)", b: "Øjenskyllevand", p: "Chips" }
    });
}());
