/* =====================================================================
   tekst.js - teksten til "Permanganattitrering: Hydrogenperoxid"

   Ordene er vejledningens (Kemiolympiaden, oevelse 3). Det, der er ens i
   oevelse 2-4, staar i kemiol_faelles/js/faellestekst.js. De to afstemte
   reaktionsskemaer staar ikke her: eleven afstemmer dem selv i journalen.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;
    var SLUT = "Tilsæt én dråbe ad gangen med korte klik på hanen. Vent, og se, om den lyserøde farve bliver.";
    var TOEM = "En brugt kolbe tømmes i affaldsbeholderen. ";

    NK.TEKST = NK.flet({ titrant: "kaliumpermanganat", std: "kaliumoxalat", stdb: "kaliumoxalaten", stam: "kaliumoxalaten", proeve: "hydrogenperoxid", flade: "væskens overkant" }, {
        titel: "Hydrogenperoxid",
        "top-ligning": "Mn(+VII) → Mn(+II)",
        "intro-titel": "Permanganattitrering: Hydrogenperoxid",
        "intro-formaal": "Forsøget bestemmer, hvor meget hydrogenperoxid, H₂O₂, der er i 3 % hydrogenperoxid fra apoteket.",
        "intro-trin": [
            "Del 1: Koncentrationen af kaliumpermanganat bestemmes ved at titrere en afvejet portion kaliumoxalat i varm, sur opløsning.",
            "Del 2: 1,00 mL hydrogenperoxid titreres med kaliumpermanganat ved stuetemperatur.",
            "Hver del har først en udførelse og derefter en beregning. Under beregningen kan titreringen gentages, men det er frivilligt."
        ],
        "intro-uheld": "Brug briller. Svovlsyre er ætsende, kaliumoxalat er giftigt, og permanganat giver brune pletter.",

        "teori-titel": "Teori",
        "teori-indhold": [
            { overskrift: "Permanganat er sin egen indikator" },
            "Permanganat, MnO₄⁻, er violet og et kraftigt oxidationsmiddel. I sur opløsning reduceres det til Mn²⁺, som er næsten farveløs.",
            "Så længe der er oxalat eller hydrogenperoxid tilbage i kolben, forsvinder den violette farve. Når stoffet er brugt op, farver den næste dråbe hele opløsningen svagt lyserød.",
            { overskrift: "Koncentrationen af kaliumpermanganat" },
            "Permanganat reagerer langsomt med vand, så koncentrationen falder med tiden. Den bestemmes derfor med kaliumoxalat, som kan afvejes præcist. Saltet indeholder krystalvand: K₂C₂O₄·H₂O.",
            "Permanganat oxiderer oxalat, C₂O₄²⁻, til carbondioxid. Reaktionen er langsom ved stuetemperatur, og opløsningen skal derfor være mellem 60 og 80 °C. Mn²⁺ er katalysator for reaktionen. De første dråber mister farven langsomt, og resten går hurtigere, fordi der er dannet Mn²⁺.",
            { overskrift: "Hydrogenperoxid" },
            "Permanganat oxiderer hydrogenperoxid til dioxygen. Den reaktion er hurtig nok ved stuetemperatur, og der kommer små gasbobler i kolben.",
            { overskrift: "Aflæsning ved overkanten" },
            "Kaliumpermanganat er så mørk, at bunden af menisken ikke kan ses. Buretten aflæses derfor ved væskens overkant, både før og efter titreringen. Forbruget er forskellen mellem de to tal, så det bliver stadig rigtigt."
        ],
        afsnit: { del1: "Koncentrationen af kaliumpermanganat", del2: "Hydrogenperoxid i flasken" },

        formaal: {
            linje: { del1: "Del 1: Bestem den præcise koncentration af kaliumpermanganat", del2: "Del 2: Bestem indholdet af hydrogenperoxid" },
            nu: { del1: "Der står ca. 0,02 M på flasken med kaliumpermanganat, men det tal er ikke præcist.",
                  del2: "1,00 mL hydrogenperoxid titreres med kaliumpermanganat, {c}." },
            kaede: [["Del 1", "Bestem den præcise koncentration af kaliumpermanganat"], ["Del 2", "Brug den til at bestemme indholdet af hydrogenperoxid"]],
            dele: {
                del1: { titel: "Del 1", begynd: "Begynd Del 1", trin: [
                    { titel: "Bestem den præcise koncentration af kaliumpermanganat", tekst: [
                        "På flasken med kaliumpermanganat, KMnO₄, står der <b>ca.</b> 0,02 M. Tallet er ikke præcist, for permanganat reagerer langsomt med vandet i flasken.",
                        { kaede: 0 },
                        "Er koncentrationen af kaliumpermanganat upræcis, bliver resultatet for hydrogenperoxid i Del 2 det også."
                    ] },
                    { titel: "Oxalat titreres i varm opløsning", tekst: [
                        "Kaliumoxalat kan afvejes præcist. Permanganat oxiderer oxalat, C₂O₄²⁻, til carbondioxid.",
                        "Reaktionen er langsom ved stuetemperatur. Derfor tilsættes varmt vand, så kolben er <b>mellem 60 og 80 °C</b>."
                    ] },
                    { titel: "Permanganat viser selv omslaget", tekst: [
                        "Den violette farve forsvinder, så længe der er oxalat tilbage i kolben.",
                        "Titreringen er færdig, når én dråbe farver hele kolben svagt lyserød, og farven bliver."
                    ] }
                ] },
                del2: { titel: "Del 2", begynd: "Begynd Del 2", trin: [
                    { titel: "Del 1 er færdig", tekst: [
                        "Koncentrationen af kaliumpermanganat er bestemt med kaliumoxalat:",
                        { tal: "c(KMnO₄) = {c}" },
                        "Koncentrationen ganget med forbruget fra buretten giver stofmængden af permanganat. Derfra kan der regnes tilbage til hydrogenperoxid."
                    ] },
                    { titel: "Hydrogenperoxid titreres ved stuetemperatur", tekst: [
                        "Permanganat oxiderer hydrogenperoxid, H₂O₂, til dioxygen. Reaktionen er hurtig, så kolben skal ikke varmes op.",
                        "Omslaget er det samme som i Del 1: svagt lyserød."
                    ] }
                ] }
            }
        },

        /* Forstå forsøget (kemiol_faelles/js/forstaa.js): svaret uden hint er det rigtige */
        forstaa: {
            om: "8 korte spørgsmål om farverne og kemien i titreringen.",
            kan: ["Forklare, hvorfor den violette farve forsvinder", "Kende omslaget på farven", "Forklare, hvorfor den første titrering skal være varm"],
            spm: [
                { sp: "Kaliumpermanganat er violet. Hvorfor forsvinder farven, når det drypper ned i kolben?", figur: [{ mM: { "MnO4-": 0.6 }, navn: "Permanganat, MnO₄⁻" }, { mM: { "Mn2+": 0.6 }, navn: "Mangan(II), Mn²⁺" }],
                  valg: [{ t: "Permanganat omdannes til Mn²⁺, som er næsten farveløs" }, { t: "Permanganat bliver fortyndet", hint: "Én dråbe permanganat kan farve hele kolben, når den ikke reagerer. Der må ske en reaktion." }, { t: "Permanganat fordamper", hint: "Permanganat er en ion i vand og kan ikke fordampe." }],
                  efter: "Permanganat oxiderer det andet stof i kolben og bliver selv reduceret til Mn²⁺." },
                { sp: "Hvornår er titreringen færdig?",
                  valg: [{ t: "Farveløs", mM: { "Mn2+": 0.6 }, hint: "Her er der stadig stof tilbage, som fjerner den violette farve." }, { t: "Svagt lyserød", mM: { "MnO4-": 0.02 } }, { t: "Kraftigt violet", mM: { "MnO4-": 0.6 }, hint: "Her er der tilsat for meget kaliumpermanganat." }],
                  efter: "Den første dråbe, der ikke reagerer, farver kolben svagt lyserød." },
                { sp: "Hvorfor skal der ikke en indikator i kolben?",
                  valg: [{ t: "Permanganat har selv en farve, der viser omslaget" }, { t: "Svovlsyren virker som indikator", hint: "Svovlsyre er farveløs før og efter omslaget." }, { t: "Oxalat skifter farve ved omslaget", hint: "Oxalat er farveløst. Se på farven i buretten." }],
                  efter: "Så længe der er noget at reagere med, forsvinder farven. Når den bliver, er stoffet i kolben brugt." },
                { sp: "I Del 1 skal kolben med oxalat være mellem 60 og 80 °C. Hvorfor?",
                  valg: [{ t: "Reaktionen er for langsom ved stuetemperatur" }, { t: "Kaliumoxalat kan kun opløses i varmt vand", hint: "Kaliumoxalat kan også opløses i koldt vand. Tænk på reaktionens hastighed." }, { t: "Permanganat er kun violet, når det er varmt", hint: "Kaliumpermanganat i buretten er koldt, og det er violet." }],
                  efter: "I en varm kolbe reagerer permanganat og oxalat hurtigt nok til, at farven forsvinder med det samme." },
                { sp: "I Del 1 mister de første dråber farven langsomt, og de næste mister den hurtigt. Hvorfor?",
                  valg: [{ t: "Der er dannet Mn²⁺, som er katalysator for reaktionen" }, { t: "Kolben bliver varmere under titreringen", hint: "Kolben bliver langsomt koldere, mens den står." }, { t: "Der kommer mere oxalat i kolben", hint: "Oxalat bliver brugt under titreringen, så der bliver mindre af det." }],
                  efter: "Reaktionen danner selv sin katalysator. Derfor går den hurtigere efter de første dråber." },
                { sp: "I Del 2 kommer der små bobler i kolben. Hvilken gas er det?",
                  valg: [{ t: "Dioxygen, O₂" }, { t: "Carbondioxid, CO₂", hint: "Carbondioxid dannes af oxalat i Del 1. I Del 2 er der hydrogenperoxid i kolben." }, { t: "Dihydrogen, H₂", hint: "Hydrogenperoxid, H₂O₂, bliver oxideret. Det er oxygenatomerne, der afgiver elektroner." }],
                  efter: "Permanganat oxiderer hydrogenperoxid til dioxygen." },
                { sp: "Buretten aflæses ved væskens overkant og ikke ved bunden af menisken. Hvorfor bliver forbruget alligevel rigtigt?",
                  valg: [{ t: "Begge aflæsninger er ved overkanten, og forbruget er forskellen" }, { t: "Overkanten og bunden af menisken sidder samme sted", hint: "Overkanten sidder lidt højere end bunden af menisken." }, { t: "Kaliumpermanganat har ingen menisk", hint: "Menisken er der, men væsken er så mørk, at bunden af den ikke kan ses." }],
                  efter: "Begge tal er lige meget forskudt. Forskydningen går ud, når de trækkes fra hinanden." },
                { sp: "I Del 2 er kolben kraftigt violet, da buretten bliver lukket. Hvad sker der med det beregnede indhold af hydrogenperoxid?", figur: [{ mM: { "MnO4-": 0.6 } }],
                  valg: [{ t: "Det bliver for højt" }, { t: "Det bliver for lavt", hint: "Der er tilsat for meget kaliumpermanganat, så forbruget er for stort." }, { t: "Det bliver det samme", hint: "Forbruget fra buretten bruges direkte i beregningen." }],
                  efter: "Forbruget er for stort. Så ser det ud, som om der var mere hydrogenperoxid i kolben." }
            ]
        },

        trin: {
            afvej1: { kort: "Afvej 0,150-0,200 g kaliumoxalat", tekst: "Afvej 0,150-0,200 g kaliumoxalat, K₂C₂O₄·H₂O, i vejebåden. Det er omkring 4 spatelfulde.",
                hint: "Træk glasset med kaliumoxalat til vejebåden, og skriv massen i feltet Fyld op til. Et klik på pilen giver en spatelfuld mere. Viser vægten over 0,200 g, tømmes vejebåden i affaldsbeholderen, og der afvejes igen." },
            portion1: { kort: "Hæld kaliumoxalaten i kolbe 1", tekst: "Hæld kaliumoxalaten fra vejebåden ned i kolbe 1.", hint: "Træk vejebåden til kolbe 1, og slip." },
            skyl1: { kort: "Sprøjt vand i vejebåden", tekst: "Der sidder stadig lidt kaliumoxalat i vejebåden. Det er vejet med og skal også ned i kolben. Sprøjt derfor lidt demineraliseret vand i vejebåden.",
                hint: "Træk sprøjteflasken med vand til vejebåden, og slip." },
            skylv1: { kort: "Hæld skyllevandet ned i kolben", tekst: "Hæld skyllevandet fra vejebåden ned i kolben med kaliumoxalat.", hint: "Træk vejebåden til kolben, og slip." },
            syre1: { kort: "Tilsæt 15 mL svovlsyre", tekst: "Mål 15 mL svovlsyre op i måleglasset, og hæld det i kolben med kaliumoxalat.",
                hint: "Træk flasken med svovlsyre til måleglasset, og skriv 15 i feltet Fyld op til. Træk derefter måleglasset til kolben." },
            varm1: { kort: "Tilsæt 50 mL varmt vand", tekst: "Mål 50 mL vand fra elkedlen op i måleglasset, og hæld det i kolben.",
                hint: "Træk elkedlen til måleglasset, og skriv 50 i feltet Fyld op til. Træk derefter måleglasset til kolben." },
            klar1: { kort: "Stil kolben under buretten, og opløs saltet", tekst: "Stil kolben på magnetomrøreren under buretten, og tænd omrøreren. Vent, til kaliumoxalaten er opløst.",
                hint: "Omrøreren er den flade kasse under buretten. Affaldsbægeret bliver flyttet til side. Klik på omrøreren for at tænde den." },
            temp1: { kort: "Mål temperaturen: 60-80 °C", tekst: "Sæt termometeret ned i kolben. Temperaturen skal være mellem 60 og 80 °C.",
                hint: "Termometeret hænger til højre på væggen. Træk det til kolben. Er kolben for kold, tilsættes mere vand fra elkedlen." },
            foerste1: { kort: "Tilsæt de første 2 mL, og vent", tekst: "Tilsæt omkring 2 mL kaliumpermanganat. Vent, til den violette farve er væk, før der tilsættes mere.",
                hint: "Hold hanen på buretten nede et øjeblik, og slip. Farven forsvinder langsomt i starten." },
            titrer1: { kort: "Titrér til svag lyserød", tekst: "Titrér videre. Stop, når én dråbe farver hele kolben svagt lyserød, og farven bliver.",
                hint: "Hold hanen nede, til farven begynder at hænge ved. " + SLUT },
            afvej2: { kort: "Afvej en ny portion kaliumoxalat", tekst: "Afvej igen 0,150-0,200 g kaliumoxalat i vejebåden.",
                hint: "Er vejebåden våd, tømmes den først i affaldsbeholderen. Træk derefter glasset med kaliumoxalat til vejebåden." },
            klar2: { kort: "Gør kolben klar til den ekstra titrering",
                tekst: "Fyld først buretten igen. Hæld kaliumoxalaten i en ren kolbe, og skyl vejebåden ned i kolben. Tilsæt 15 mL svovlsyre og 50 mL varmt vand, og stil kolben under buretten.",
                hint: TOEM + "Kaliumoxalaten skal være opløst, og kolben skal være mellem 60 og 80 °C." },
            titrer2: { kort: "Titrér til svag lyserød", tekst: "Titrér igen, til én dråbe farver hele kolben svagt lyserød, og farven bliver.", hint: "Tilsæt de første 2 mL langsomt. " + SLUT },
            regnc: { kort: "Beregn koncentrationen af kaliumpermanganat", tekst: "Beregn koncentrationen af kaliumpermanganat ud fra titreringen af kaliumoxalat. Beregningen står i journalen.", hint: "Tryk på knappen Åbn journalen." },

            pip1: { kort: "Pipettér 1,00 mL hydrogenperoxid i en ren kolbe", tekst: "Pipettér 1,00 mL hydrogenperoxid over i en ren kolbe.",
                hint: "Træk fuldpipetten på 1 mL til flasken med hydrogenperoxid. Klik derefter på den rene kolbe." },
            syre3: { kort: "Tilsæt 15 mL svovlsyre", tekst: "Mål 15 mL svovlsyre op i måleglasset, og hæld det i kolben med hydrogenperoxid.",
                hint: "Træk flasken med svovlsyre til måleglasset, og skriv 15 i feltet Fyld op til. Træk derefter måleglasset til kolben." },
            vand3: { kort: "Tilsæt 50 mL demineraliseret vand", tekst: "Tilsæt omkring 50 mL demineraliseret vand til kolben. Vandet gør farveskiftet lettere at se og ændrer ikke stofmængden af hydrogenperoxid.",
                hint: "Træk sprøjteflasken til kolben, og skriv 66 i feltet Fyld op til. Så er der 1 mL hydrogenperoxid, 15 mL svovlsyre og 50 mL vand." },
            klar3: { kort: "Stil kolben under buretten", tekst: "Stil kolben med hydrogenperoxid på magnetomrøreren under buretten, og tænd omrøreren.", hint: "Træk kolben til omrøreren. Klik på omrøreren for at tænde den." },
            titrer3: { kort: "Titrér til svag lyserød", tekst: "Titrér ved stuetemperatur. Stop, når én dråbe farver hele kolben svagt lyserød, og farven bliver.",
                hint: "Hold hanen nede til de første 14 mL. " + SLUT },
            klar4: { kort: "Gør kolben klar til den ekstra titrering",
                tekst: "Fyld først buretten igen. Pipettér igen 1,00 mL hydrogenperoxid over i en ren kolbe. Tilsæt 15 mL svovlsyre og omkring 50 mL demineraliseret vand, og stil kolben under buretten.",
                hint: TOEM + "Både hydrogenperoxid og svovlsyre skal være i kolben." },
            titrer4: { kort: "Titrér til svag lyserød", tekst: "Titrér igen, til én dråbe farver hele kolben svagt lyserød, og farven bliver.", hint: "Forbruget bliver tæt på det i den første titrering. " + SLUT },
            regne: { kort: "Beregn indholdet af hydrogenperoxid", tekst: "Beregn massen af hydrogenperoxid i 1,00 mL, og omregn den til masseprocent. Beregningerne står i journalen.", hint: "Tryk på knappen Åbn journalen." }
        },
        rigtigt: {
            afvej1: ["Massen er rigtig", "boble"], afvej2: ["Massen er rigtig", "boble"], portion1: ["Kaliumoxalaten er i kolben", "kolbe1"], skyl1: ["Der er vand i vejebåden", "baad"],
            skylv1: ["Al kaliumoxalaten er i kolben", "kolbe1"], syre1: ["Svovlsyren er tilsat", "kolbe1"], varm1: ["Kolben er varm", "kolbe1"], klar1: ["Kaliumoxalaten er opløst", "glas"],
            temp1: ["Temperaturen er rigtig", "glas"], foerste1: ["Farven er væk igen", "glas"], regnc: ["Koncentrationen er bestemt", "midt"],
            pip1: ["Hydrogenperoxiden er afmålt", "kolbe2"], syre3: ["Svovlsyren er tilsat", "kolbe2"], vand3: ["Vandet er tilsat", "kolbe2"], klar3: ["Kolben er klar", "glas"],
            regne: ["Indholdet af hydrogenperoxid er bestemt", "midt"]
        },
        pil: { haeld: "Hæld kaliumoxalaten herned", varm: "Hæld det varme vand herned", maal: "Mål varmt vand op her", temp: "Sæt termometeret herned" },
        /* Sikker vejledning: det, der er saerligt for denne oevelse */
        sikker: {
            stof: { syre: ["svovlsyre", "svovlsyren"] },
            vand: "Kom 50 mL vand heri", ventT: "Vent, til termometeret viser temperaturen", ventKoel: "Vent, til kolben er kølet af til 80 °C",
            ventFarve: "Vent, til den violette farve er væk", haneFoerste: "Hold hanen nede til omkring 2 mL",
            led: {
                portion: "Hæld kaliumoxalaten fra vejebåden ned i {glas}.",
                kedel: "Mål 50 mL varmt vand op i måleglasset. Træk elkedlen til måleglasset, skriv 50 i feltet, og tryk Fyld.",
                varm: "Hæld det varme vand fra måleglasset ned i {glas}.",
                mere: "{Glas} er under 60 °C. Mål mere varmt vand op i måleglasset. Skriv 50 i feltet, og tryk Fyld.",
                koldt: "Vandet i måleglasset er blevet koldt. Tøm det i affaldsbeholderen.",
                oploes: "Vent, til kaliumoxalaten er opløst.",
                temp: "Sæt termometeret ned i {glas}. Temperaturen skal være mellem 60 og 80 °C.",
                vand: "Tilsæt 50 mL demineraliseret vand til {glas}. Skriv 66 i feltet, og tryk Fyld. Så er vandet lagt oven i svovlsyren og hydrogenperoxiden.",
                h2o2: ["Der skal 1,00 mL hydrogenperoxid i {glas}. Træk først fuldpipetten på 1 mL til flasken med hydrogenperoxid.", "Fuldpipetten er fyldt med hydrogenperoxid. Tøm den i {glas}."],
                foerste: "Tilsæt omkring 2 mL kaliumpermanganat, og slip hanen."
            }
        },
        felter: {
            b1m: { spm: "Hvad er massen af den afvejede kaliumoxalat?", enhed: "g", dec: 3, eks: "fx 1,284" },
            b2m: { spm: "Hvad er massen af den nye portion kaliumoxalat?", enhed: "g", dec: 3, eks: "fx 1,284" }
        },
        maaling: {
            vaegtLidt: "Vægten viser under 0,150 g. Der skal mere kaliumoxalat i vejebåden.",
            vaegtMeget: "Vægten viser over 0,200 g. Tøm vejebåden i affaldsbeholderen, og afvej en ny portion.",
            forkertB: "Kolben under buretten skal indeholde den afvejede kaliumoxalat.",
            forkertE: "Kolben under buretten skal indeholde 1,00 mL hydrogenperoxid.",
            ingenSyre: "Der mangler svovlsyre i kolben.", ikkeOploest: "Kaliumoxalaten er ikke opløst endnu.",
            forKold: "Kolben er for kold. Tilsæt mere vand fra elkedlen.",
            farve: "Kolben skal være svagt lyserød, og farven skal blive."
        },
        stopur: { gaar: "Vent, og se, om den lyserøde farve bliver.", faerdig: "Den lyserøde farve er blevet.", vaek: "Farven forsvandt igen. Tilsæt én dråbe mere." },
        formelt: { vask: "Rester med mangan hører til i affaldsbeholderen.", dab: "Hydrogenperoxid og svovlsyre på huden skylles af med meget vand." },
        galt: {
            forkertGlas: ["Kaliumoxalaten skulle i en konisk kolbe. I det glas sker der ikke meget.",
                "Kaliumoxalaten er havnet i det forkerte glas. Kolberne venter stadig."],
            kold: ["Kolben er kold, og farven bliver hængende. Det ligner et omslag, men er mest et tegn på utålmodighed.",
                "Elkedlen er ikke til kaffe. Uden varme reagerer oxalat alt for langsomt."],
            hastvaerk: ["Den violette farve skal forsvinde, før der tilsættes mere. Kolben ligner efterhånden rødbedesaft.",
                "Permanganaten kommer hurtigere, end oxalaten kan nå at reagere. Det plejer ikke at gøre omslaget lettere at finde."],
            udenSyre: ["Svovlsyren står stadig på hylden. Uden den dannes der brunsten, og det er lige så kønt, som det lyder.",
                "Der mangler syre i kolben. Hydronerne i reaktionsskemaet var ikke til pynt."],
            overtitreret: ["Svagt lyserød blev passeret for et godt stykke tid siden. Nu er kolben klar til at farve tekstiler.",
                "Et kort klik på hanen giver én dråbe. Den mulighed bliver som regel opdaget lidt for sent."],
            ufortyndet: ["Så meget hydrogenperoxid kræver langt mere permanganat, end der er plads til i buretten. 1,00 mL er nok.",
                "Der er rigeligt hydrogenperoxid i kolben. Fuldpipetten på 1 mL hænger der stadig."]
        },
        regn: {
            overskrifter: { b: "Del 1: Koncentrationen af kaliumpermanganat", e: "Del 2: Hydrogenperoxid i flasken" },
            venter: { b: "Beregningen kan laves, når titreringen af kaliumoxalat står i skemaet.",
                      e: "Beregningen kan laves, når koncentrationen af kaliumpermanganat er beregnet, og forbruget til hydrogenperoxid står i skemaet." },
            opgaver: {
                afox: { spm: "Trin 1: Afstem reaktionen mellem permanganat og oxalat i sur opløsning.",
                    info: "Mn går fra oxidationstallet +VII til +II, og hvert C går fra +III til +IV. Afstem først, så stigningen og faldet i oxidationstal er lige store. Afstem derefter ladningen med H⁺ og hydrogen med H₂O." },
                nox: { spm: "Trin 2: Hvad er stofmængden af oxalat i kolben?", info: "Molarmassen for K₂C₂O₄·H₂O er 184,23 g/mol, når krystalvandet regnes med. Der er 1 mol oxalat i 1 mol af saltet.", hint: "Stofmængden er massen divideret med molarmassen." },
                nmn: { spm: "Trin 3: Hvad er stofmængden af permanganat, der reagerer med oxalat?", forhold: "Hvor mange mol permanganat reagerer med 1 mol oxalat? Skriv en brøk eller et decimaltal.",
                    forholdFejl: "Se på koefficienterne i trin 1: 2 MnO₄⁻ reagerer med 5 C₂O₄²⁻. Divider 2 med 5." },
                c1: { spm: "Trin 4: Hvad er koncentrationen af kaliumpermanganat?", hint: "Koncentrationen er stofmængden divideret med volumenet af kaliumpermanganat fra buretten." },
                nox2: { spm: "Hvad er stofmængden af oxalat i den ekstra titrering?", info: "Molarmassen er stadig 184,23 g/mol.", hint: "Stofmængden er massen divideret med molarmassen." },
                nmn2: { spm: "Hvad er stofmængden af permanganat i den ekstra titrering?", forhold: "Hvor mange mol permanganat reagerer med 1 mol oxalat? Skriv en brøk eller et decimaltal.",
                    forholdFejl: "Se på koefficienterne i trin 1: 2 MnO₄⁻ reagerer med 5 C₂O₄²⁻. Divider 2 med 5." },
                c2: { spm: "Hvad er koncentrationen af kaliumpermanganat ifølge den ekstra titrering?", hint: "Koncentrationen er stofmængden divideret med volumenet af kaliumpermanganat fra buretten." },
                cgen: { spm: "Hvad er gennemsnittet af de to koncentrationer af kaliumpermanganat?", hint: "Læg koncentrationerne sammen, og divider med 2." },
                afhyd: { spm: "Trin 1: Afstem reaktionen mellem permanganat og hydrogenperoxid i sur opløsning.",
                    info: "Mn går fra oxidationstallet +VII til +II, og hvert O i hydrogenperoxid går fra −I til 0. Afstem derefter ladningen med H⁺ og hydrogen med H₂O." },
                nperm: { spm: "Trin 2: Hvad er stofmængden af permanganat, der er tilsat fra buretten?", hint: "Stofmængden er koncentrationen ganget med volumenet." },
                nhyd: { spm: "Trin 3: Hvad er stofmængden af hydrogenperoxid i kolben?", forhold: "Hvor mange mol hydrogenperoxid reagerer med 1 mol permanganat? Skriv en brøk eller et decimaltal.",
                    forholdFejl: "Se på koefficienterne i trin 1: 5 H₂O₂ reagerer med 2 MnO₄⁻. Divider 5 med 2." },
                mhyd: { spm: "Trin 4: Hvad er massen af hydrogenperoxid i kolben?", info: "Molarmassen for hydrogenperoxid er 34,01 g/mol.", hint: "Massen er stofmængden ganget med molarmassen." },
                pct: { spm: "Trin 5: Hvad er masseprocenten af hydrogenperoxid i flasken?", info: "Der blev pipetteret 1,00 mL opløsning. Densiteten er 1,00 g/mL, så opløsningen vejer 1,00 g.",
                    hint: "Masseprocenten er massen af hydrogenperoxid divideret med massen af opløsningen og ganget med 100 %." }
            },
            navne: { m: "massen af kaliumoxalat", M: "molarmassen", nm: "stofmængden af permanganat", v1: "forbruget af kaliumpermanganat til kaliumoxalat", v2: "forbruget i den ekstra titrering",
                     c1: "koncentrationen fra den første titrering", c2: "koncentrationen fra den ekstra titrering", c: "koncentrationen af kaliumpermanganat", V: "forbruget af kaliumpermanganat til hydrogenperoxid",
                     Vh: "volumenet af hydrogenperoxid", nh: "stofmængden af hydrogenperoxid", Mh: "molarmassen", mh: "massen af hydrogenperoxid", mo: "massen af opløsningen" },
            flaskeC: "På flasken står der ca. 0,02 M.",
            slutE: "Forsøget giver {x} %, og på flasken står der 3 %. Resultatet ligger {y} % fra flasken.",
            slutEstor: "Afvigelsen er større end de små udsving, der er mellem flasker med hydrogenperoxid. Fejlen må findes i titreringerne eller i afmålingen af hydrogenperoxid."
        },
        skema: { m: "Masse af kaliumoxalat (g)", b: "Kaliumoxalat", p: "Hydrogenperoxid" }
    });
}());
