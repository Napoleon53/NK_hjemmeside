/* =====================================================================
   tekst.js - teksten til "Mohrtitrering: Salt i chips"

   Ordene er bogens (Øvelse 6.3b, og 6.3a til bonusopgaven). Det, der er
   ens i titreringerne, staar i kemiol_faelles/js/faellestekst.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    NK.TEKST = NK.flet({ titrant: "sølv(I)nitrat", std: "chips", stdb: "chipsene", stam: "chipsene", proeve: "chips", flade: "bunden af menisken" }, {
        titel: "Mohrtitrering",
        "top-ligning": "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)",
        "intro-titel": "Mohrtitrering: Salt i chips",
        "intro-formaal": "Forsøget bestemmer, hvor mange procent salt der er i chips.",
        "intro-trin": [
            "Saltet i omkring 2 g chips opløses i vand.",
            "Saltvandet titreres med 0,0500 M sølv(I)nitrat.",
            "Saltindholdet beregnes og sammenlignes med tallet på posen."
        ],
        "intro-uheld": "Brug briller og kittel. Sølv(I)nitrat er ætsende og giver sorte pletter på hud og tøj.",

        "teori-titel": "Teori",
        "teori-indhold": [
            { overskrift: "Sølv(I)ioner fælder chlorid" },
            "Når sølv(I)nitrat drypper ned i en kolbe med chloridioner, dannes der sølvchlorid, AgCl. Det er tungtopløseligt og ses som et hvidt bundfald.",
            "Reaktionen sker i forholdet 1:1. Stofmængden af sølv(I)ioner fra buretten er derfor lig med stofmængden af chloridioner i kolben, når al chlorid er fældet.",
            { overskrift: "Saltet i chips" },
            "Saltet sidder på overfladen af chipsene og opløses i vandet i kolben. Stivelsen og fedtet bliver i chipsene og reagerer ikke med sølv(I)ioner.",
            "Mængden af vand skal ikke måles præcist. Vandet ændrer ikke, hvor mange chloridioner der er i kolben.",
            { overskrift: "Indikatoren viser, at al chlorid er fældet" },
            "Dichlorfluorescein er gulgrøn, når den er opløst i vand. Så længe der er chloridioner tilbage, sætter de sig på bundfaldet og holder indikatoren væk.",
            "Når al chlorid er fældet, sætter de næste sølv(I)ioner sig på bundfaldet. Så kan indikatoren også sætte sig der, og bundfaldet bliver lyserødt.",
            "Dextrin holder bundfaldet som små korn i hele væsken. Så er der mere overflade, som indikatoren kan sætte sig på.",
            { overskrift: "Kaliumchromat er den klassiske indikator" },
            "Kaliumchromat farver kolben gul. Når al chlorid er fældet, danner de næste sølv(I)ioner rødbrunt sølvchromat, Ag₂CrO₄, med chromationerne.",
            "Kaliumchromat er kræftfremkaldende. Derfor bruges dichlorfluorescein i et rigtigt laboratorium på skolen."
        ],
        afsnit: { del1: "Salt i chips" },

        /* Ordene til hver indikator (NK.FORSOEG.INDIKATORER) */
        indikatorer: {
            dcf: { navn: "dichlorfluorescein", titrer: "Lad sølv(I)nitrat dryppe ned i kolben. Stop, når hele kolben er lyserød, og farven bliver.",
                navne: ["gulgrøn", "lyserød"], nu: ["Kolben er gulgrøn, så der er stadig chlorid tilbage. Titrér videre.", "Kolben er lyserød. Stop her."] },
            chromat: { navn: "kaliumchromat", titrer: "Lad sølv(I)nitrat dryppe ned i kolben. Stop, når hele kolben er rødbrun, og farven bliver.",
                navne: ["gul", "rødbrun"], nu: ["Kolben er gul, så der er stadig chlorid tilbage. Titrér videre.", "Kolben er rødbrun. Stop her."] }
        },

        formaal: {
            linje: { del1: "Bestem, hvor mange procent salt der er i chips" },
            nu: { del1: "Saltet i omkring 2 g chips titreres med 0,0500 M sølv(I)nitrat." },
            dele: {
                del1: { titel: "Formål", begynd: "Begynd", trin: [
                    { titel: "Hvor meget salt er der i chips?", tekst: [
                        "På posen står der, hvor meget salt chipsene indeholder. Titreringen viser, om tallet passer."
                    ] },
                    { titel: "Sølv(I)ioner reagerer med chlorid", tekst: [
                        "Saltet fra chipsene opløses i vand. Sølv(I)ionerne fra buretten reagerer med chloridionerne i kolben, og der dannes et hvidt bundfald:",
                        { ligning: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)" },
                        "Forholdet er 1:1, så forbruget fra buretten viser, hvor mange chloridioner der var i kolben."
                    ] },
                    { titel: "Farven viser, hvornår der skal stoppes", tekst: [
                        "Indikatoren dichlorfluorescein farver kolben <b>gulgrøn</b>.",
                        "Når al chlorid er fældet, bliver kolben <b>lyserød</b>. Så lukkes hanen."
                    ] }
                ] }
            }
        },

        /* Den aabne bonusopgave (js/bonus.js) */
        bonus: {
            titel: "Bonusopgave",
            spm: "Hvor mange procent natriumchlorid er der i øjenskyllevand?",
            tekst: "Øjenskyllevandet står på hylden, og på flasken står der 0,9 %. Undersøg med en titrering, om tallet passer. 5,00 mL øjenskyllevand vejer 5,00 g.",
            laast: "Lav først titreringen af chips færdig, eller skift til Frit laboratorium.",
            felt: "Hvad viser din titrering?",
            hint: "Kolben skal være tom. Pipettér 5,00 mL øjenskyllevand i kolben, og tilsæt vand og indikator. Titrér og beregn på samme måde som med chips.",
            tom: "Skriv et tal i feltet.",
            dec: "Skriv masseprocenten med 2 decimaler.",
            foerst: "Der mangler en titrering af øjenskyllevandet. Titrér til omslaget først.",
            forkert: "Tallet passer ikke med din titrering. Beregn først stofmængden af sølv(I)nitrat, så massen af natriumchlorid og til sidst masseprocenten.",
            slut: "Din titrering giver {x} %, og på flasken står der 0,9 %.",
            slutStor: "Afvigelsen er stor. Hanen kan være lukket for sent, eller buretten kan være aflæst forkert."
        },

        /* Forstå forsøget (kemiol_faelles/js/forstaa.js): svaret uden hint er det rigtige */
        forstaa: {
            om: "8 korte spørgsmål om bundfaldet, farverne og resultatet.",
            kan: ["Forklare, hvad der sker med chloridionerne", "Kende omslaget på farven", "Vurdere, hvad en fejl betyder for resultatet"],
            spm: [
                { sp: "Sølv(I)nitrat drypper ned i kolben med salt fra chips, og kolben bliver uklar. Hvad er det hvide stof?",
                  valg: [{ t: "Sølvchlorid, AgCl" }, { t: "Natriumchlorid, NaCl", hint: "Natriumchlorid er letopløseligt og er allerede opløst i vandet." }, { t: "Natriumnitrat, NaNO₃", hint: "Alle nitrater er letopløselige, så natrium- og nitrationerne bliver i vandet." }],
                  efter: "Sølv(I)ioner og chloridioner danner sølvchlorid, som er tungtopløseligt." },
                { sp: "Hvilke ioner er tilskuerioner, når sølv(I)nitrat reagerer med natriumchlorid?",
                  valg: [{ t: "Na⁺ og NO₃⁻" }, { t: "Ag⁺ og Cl⁻", hint: "De to ioner reagerer med hinanden og danner bundfaldet." }, { t: "Na⁺ og Cl⁻", hint: "Chloridionen bliver en del af bundfaldet." }],
                  efter: "Natrium- og nitrationerne er opløst både før og efter reaktionen." },
                { sp: "Indikatoren er dichlorfluorescein. Hvilken farve har kolben, når hanen skal lukkes?",
                  valg: [{ t: "Gulgrøn", mM: { "DCF": 0.009 }, hint: "Her er der stadig chloridioner tilbage i kolben." }, { t: "Lyserød", mM: { "AgDCF": 0.009 } }, { t: "Farveløs", mM: { "Na+": 10 }, hint: "Indikatoren forsvinder ikke. Den skifter farve." }],
                  efter: "Kolben bliver lyserød, når al chlorid er fældet." },
                { sp: "Hvorfor skifter dichlorfluorescein farve ved omslaget?", figur: [{ mM: { "DCF": 0.009 }, navn: "Opløst i vandet" }, { mM: { "AgDCF": 0.009 }, navn: "På bundfaldet" }],
                  valg: [{ t: "Den sætter sig på bundfaldet, når der ikke er mere chlorid" }, { t: "Den reagerer med chloridionerne", hint: "Chloridionerne reagerer med sølv(I)ionerne. Se, hvor indikatoren sidder på de to billeder." }, { t: "Den bliver fortyndet", hint: "Fortynding gør farven svagere, men giver ikke en ny farve." }],
                  efter: "Først når al chlorid er fældet, er der plads til indikatoren på bundfaldet." },
                { sp: "Der tilsættes omkring 50 mL vand til chipsene, og volumenet måles ikke præcist. Hvorfor ændrer det ikke resultatet?",
                  valg: [{ t: "Stofmængden af chlorid er den samme" }, { t: "Koncentrationen af chlorid er den samme", hint: "Koncentrationen falder, når der kommer mere vand i. Tænk på antallet af chloridioner." }, { t: "Vandet reagerer med sølv(I)nitrat", hint: "Vand reagerer ikke med sølv(I)ioner." }],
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
            afvej1: { kort: "Afvej omkring 2 g chips", tekst: "Smuldr omkring 2 g chips ned i kolben på vægten.",
                hint: "Træk posen med chips til kolben, og skriv 2 i feltet Fyld op til. Massen skal være mellem 1,8 og 2,2 g." },
            vand1: { kort: "Tilsæt omkring 50 mL vand", tekst: "Tilsæt omkring 50 mL demineraliseret vand til chipsene. Volumenet skal ikke være præcist.",
                hint: "Træk sprøjteflasken til kolben, og skriv 50 i feltet Fyld op til." },
            klar1: { kort: "Rør, til saltet er opløst", tekst: "Stil kolben på magnetomrøreren, og tænd den. Lad den røre, til saltet er opløst. Det tager 5 minutter i virkeligheden, men her går det hurtigere.",
                hint: "Omrøreren er den flade kasse under buretten. Affaldsbægeret bliver flyttet til side. Klik på omrøreren for at tænde den." },
            ind1: { kort: "Tilsæt 10-15 dråber indikator", tekst: "Tilsæt 10-15 dråber af indikatoren dichlorfluorescein til kolben. Du kan også vælge kaliumchromat, som er den klassiske indikator.",
                hint: "Træk dråbeflasken med dichlorfluorescein til kolben. Hvert klik på pilen giver 4 dråber mere." },
            dex1: { kort: "Tilsæt en spatelspids dextrin", tekst: "Tilsæt en spatelspids dextrin til kolben. Dextrin holder bundfaldet fordelt i væsken, så farveskiftet er lettere at se.",
                hint: "Træk glasset med dextrin til kolben. En ren spatel tager selv en spatelspids." },
            titrer1: { kort: "Titrér til omslaget", tekst: "Lad sølv(I)nitrat dryppe ned i kolben. Stop, når hele kolben har skiftet farve, og farven bliver.",
                hint: "Hold hanen nede til de første 7 mL. Tilsæt én dråbe ad gangen med korte klik på hanen, når der er omkring 1 mL tilbage." },
            regnc: { kort: "Beregn saltindholdet", tekst: "Beregn, hvor mange procent salt der er i chipsene. Beregningen står i journalen.", hint: "Tryk på knappen Åbn journalen." }
        },
        rigtigt: {
            afvej1: ["Massen er rigtig", "kolbe1"], vand1: ["Vandet er tilsat", "kolbe1"], klar1: ["Saltet er opløst", "glas"],
            ind1: ["Indikatoren er tilsat", "glas"], dex1: ["Dextrinen er tilsat", "glas"], regnc: ["Saltindholdet er bestemt", "midt"]
        },
        pil: { kommVand: "Tilsæt vand her", indikator: "Dryp indikatoren herned", dextrin: "Kom dextrin heri", vent: "Vent, til saltet er opløst" },
        sikker: {
            pulver: "Kom chips heri", vand: "Kom 50 mL vand heri", paaVaegt: "Stil kolben her",
            led: {
                skrivMasse: "Aflæs vægten, og skriv massen af chips i feltet.",
                forTung: "Vægten viser over {max} g. Tøm kolben i affaldsbeholderen, og afvej igen.",
                vaad: "Indholdet af kolben kan ikke bruges. Tøm kolben i affaldsbeholderen, og begynd igen.",
                paaVaegt: "Stil kolben tilbage på vægten.",
                vand: "Tilsæt omkring 50 mL demineraliseret vand til chipsene. Skriv 50 i feltet, og tryk Fyld.",
                oploes: "Vent, til saltet fra chipsene er opløst. Det tager 5 minutter i virkeligheden, men her går det hurtigere.",
                indikator: "Tilsæt 10-15 dråber af indikatoren dichlorfluorescein. Hvert klik på pilen giver 4 dråber mere. Du kan også vælge kaliumchromat, som er den klassiske indikator.",
                draaber: "Der skal 10-15 dråber {navn} i kolben. Hvert klik på pilen giver 4 dråber mere.",
                dextrin: "Tilsæt en spatelspids dextrin til kolben. Dextrin holder bundfaldet fordelt i væsken."
            }
        },
        felter: { b1m: { spm: "Hvad er massen af de afvejede chips?", enhed: "g", dec: 3, eks: "fx 1,284" } },
        maaling: {
            vaegtTom: "Der er ingen chips i kolben på vægten.",
            vaegtLidt: "Vægten viser under 1,8 g. Der skal flere chips i kolben.",
            vaegtMeget: "Vægten viser over 2,2 g. Tøm kolben i affaldsbeholderen, og afvej igen.",
            forkertB: "Kolben under buretten skal indeholde omkring 2 g chips.",
            ingenVand: "Der mangler vand i kolben.", ikkeOploest: "Saltet fra chipsene er ikke opløst endnu. Lad omrøreren køre lidt længere.",
            ingenIndikator: "Der mangler indikator i kolben. Der skal 10-15 dråber i.", ingenDextrin: "Der mangler en spatelspids dextrin i kolben.",
            tabtB: "Chipsene er væk. Tallene er slettet. Afvej en ny portion chips i kolben.",
            genopret: "Siden er åbnet igen, og kolben er tom. Titreringen begynder forfra.",
            slettet: "Tallene for {navn} er slettet. Tøm kolben, og afvej en ny portion chips.",
            farve: "Hele kolben skal have skiftet farve, og farven skal blive."
        },
        vaadBaad: "Der er allerede vand i kolben, og det vejer med. Tøm kolben, før der afvejes igen.",
        stopur: { gaar: "Vent, og se, om farven bliver.", faerdig: "Farven er blevet.", vaek: "Farven forsvandt igen. Tilsæt én dråbe mere." },
        formelt: { vask: "Sølv og sølvchlorid må ikke komme i vasken. De hører til i affaldsbeholderen.", dab: "Sølv(I)nitrat på huden skylles af med meget vand. Pletten bliver først sort i morgen." },
        galt: {
            formeget: ["Der er kommet rigeligt med chips i kolben. Omkring 2 g er en prøve. Resten er aftensmad.",
                "Vejledningen siger omkring 2 g. Den mængde her er mere en skål end en prøve."],
            udenIndikator: ["Indikatoren står stadig på hylden. Uden den er der kun hvidt bundfald at kigge på, og det skifter aldrig farve.",
                "Der mangler indikator i kolben. Omslaget er svært at se, når der ikke er noget, der kan slå om."],
            hastvaerk: ["Noget af saltet sidder stadig på chipsene. Det bliver ikke målt, bare fordi nogen har travlt.",
                "Omrøreren skal have lov at arbejde lidt. Salt, der sidder på en chip, kan buretten ikke finde."],
            overtitreret: ["Omslaget er passeret for et godt stykke tid siden. Sølv er for resten ikke billigt.",
                "Et kort klik på hanen giver én dråbe. Den mulighed bliver som regel opdaget lidt for sent."]
        },
        regn: {
            overskrifter: { b: "Salt i chips" },
            venter: { b: "Beregningen kan laves, når massen af chips og forbruget står i skemaet." },
            opgaver: {
                nagb: { spm: "Trin 1: Hvad er stofmængden af sølv(I)nitrat, der er tilsat?", hint: "Stofmængden er koncentrationen ganget med volumenet." },
                nnab: { spm: "Trin 2: Hvad er stofmængden af natriumchlorid i kolben?", info: "Sølv(I)ioner og chloridioner reagerer i forholdet 1:1, og der er én chloridion for hver enhed natriumchlorid." },
                mnab: { spm: "Trin 3: Hvad er massen af natriumchlorid i kolben?", info: "Molarmassen for natriumchlorid er 58,44 g/mol.", hint: "Massen er stofmængden ganget med molarmassen." },
                pctb: { spm: "Trin 4: Hvor mange procent natriumchlorid indeholder chipsene?", hint: "Masseprocenten er massen af natriumchlorid divideret med massen af chips og ganget med 100 %." }
            },
            navne: { c: "koncentrationen af sølv(I)nitrat", V: "forbruget af sølv(I)nitrat", M: "molarmassen", n: "stofmængden af natriumchlorid", m: "massen af natriumchlorid", p: "massen af chips" },
            slut: "Forsøget giver {x} %, og på posen står der 1,3 g salt pr. 100 g chips, altså 1,3 %. Resultatet ligger {y} % fra posen.",
            slutStor: "Afvigelsen er stor. Hanen kan være lukket for sent, eller buretten kan være aflæst forkert. Titreringen kan laves om under Resultatskema."
        },
        skema: { m: "Masse af chips (g)" }
    });
}());
