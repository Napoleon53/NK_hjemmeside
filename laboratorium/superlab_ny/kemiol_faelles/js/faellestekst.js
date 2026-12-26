/* =====================================================================
   faellestekst.js - de tekster, oevelse 2-4 har til faelles

   NK.flet(ord, egne) giver forsoegets NK.TEKST: teksterne herunder med
   forsoegets egne ord sat ind og med forsoegets egne tekster (js/tekst.js)
   oven paa. ord er
     titrant   det, der er i buretten, fx "natriumthiosulfat"
     std       standarden, der afvejes, fx "kaliumiodat"
     stdb      standarden i bestemt form, fx "kaliumiodaten"
     stam      det, der er i maalekolben, i bestemt form, fx "kaliumiodaten".
               Teksterne siger aldrig bare "opløsningen": stoffet naevnes
     proeve    det, der analyseres, fx "klorin"
     flade     "bunden af menisken" eller "væskens overkant"
   Mellem tal og enhed staar et haardt mellemrum.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;

    function broek(o, u) { return '<span class="broek"><span>' + o + "</span><span>" + u + "</span></span>"; }
    NK.broek = broek;

    var AFLAES = "Klik på buretten, så viser forstørrelsen skalaen. Aflæs ved {flade} med 1 decimal.";
    var KLIK = "eller klik på en brik og derefter på pladsen.";
    var FAELLES = {
        "glas-tom-start": "Klik på et glas for at se indholdet.",
        dele: { udfoerelse: "Udførelse", beregning: "Beregning" },
        delbar: { del1: "Del 1", del2: "Del 2", faerdig: "færdig" },
        nuBeregning: "Udførelsen er færdig. Nu følger beregningen.",
        /* Tuschen paa maalekolben (tusch.js) og Forstaa forsoeget (forstaa.js) */
        tusch: { spm: "Skriv på målekolben, hvis du har lyst", eksempel: "Fx dit navn", knap: "Skriv", skrevet: "Teksten står nu på målekolben.", vaek: "Målekolben er tørret ren." },
        forstaaord: { titel: "Forstå forsøget", nr: "Spørgsmål {i} af {n}", indsend: "Indsend svar", rigtigt: "✓ Rigtigt", naeste: "Næste spørgsmål", sidste: "Se, hvad du kan nu",
            kan: "Det kan du nu", foerst: "{a} af {n} svar var rigtige i første forsøg.", igen: "Tag spørgsmålene igen", luk: "Luk", begynd: "Begynd", fortsaet: "Fortsæt", se: "Se, hvad du kan nu" },
        formaal: { laes: "Læs mere", naeste: "Næste", luk: "Luk", nr: "{i} af {n}" },
        spring: {
            knap: "Spring Del 1 over", sikker: "Ryd bordet, og spring Del 1 over",
            forklar: "Vil du kun lave Del 2, får du den præcise koncentration oplyst.",
            titel: "Del 1 er sprunget over",
            tekst: "Den præcise koncentration af {titrant} er oplyst:",
            oplyst: "Del 1 er sprunget over. Koncentrationen er oplyst:",
            venter: "Beregningen kan laves, når forbruget i titreringen står i skemaet.",
            del: "sprunget over",
            fyldE: "Fyld buretten med {titrant}. Dryp til omkring 0."
        },
        trin: {
            fyld: { kort: "Fyld buretten med {titrant}", tekst: "Fyld buretten med {titrant}.",
                hint: "Træk flasken med {titrant} til buretten, og slip. Buretten bliver fyldt til lidt over 0." },
            spids: { kort: "Dryp til omkring 0",
                tekst: "Hold hanen på buretten nede, så den overskydende {titrant} løber ud i affaldsbægeret. Slip, når {flade} står nogenlunde ved 0.",
                hint: "Et kort klik på hanen giver én dråbe. {Flade} må gerne stå lidt under 0, for buretten aflæses før hver titrering." },
            fyldE: { kort: "Fyld buretten igen",
                tekst: "Fyld buretten igen, så der er {titrant} nok til titreringen af {proeve}. Dryp til omkring 0.",
                hint: "Stil først affaldsbægeret under buretten. Træk så flasken med {titrant} til buretten, og hold hanen nede, til {flade} står nogenlunde ved 0." },
            vend: { kort: "Sæt proppen i, og vend 10 gange", tekst: "Sæt proppen i målekolben, og vend den 10 gange.",
                hint: "Træk proppen til målekolben. Klik på målekolben, og tryk på knappen Vend målekolben 10 gange." },
            start1: { kort: "Aflæs buretten ved start", tekst: "Aflæs buretten, før titreringen af {std} begynder.", hint: AFLAES + " Skalaen begynder med 0 øverst." },
            slut1: { kort: "Aflæs buretten ved omslaget", tekst: "Aflæs buretten ved omslaget.", hint: AFLAES },
            forbrug1: { kort: "Beregn forbruget", tekst: "Beregn forbruget af {titrant} i titreringen af {std}.", hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },
            start2: { kort: "Aflæs buretten ved start", tekst: "Aflæs buretten, før den ekstra titrering af {std} begynder.", hint: AFLAES + " Er der for lidt {titrant} tilbage, fyldes buretten først." },
            slut2: { kort: "Aflæs buretten ved omslaget", tekst: "Aflæs buretten ved omslaget.", hint: AFLAES },
            forbrug2: { kort: "Beregn forbruget i den ekstra titrering", tekst: "Beregn forbruget af {titrant} i den ekstra titrering af {std}.", hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },
            start3: { kort: "Aflæs buretten ved start", tekst: "Aflæs buretten, før titreringen af {proeve} begynder.", hint: AFLAES },
            slut3: { kort: "Aflæs buretten ved omslaget", tekst: "Aflæs buretten ved omslaget.", hint: AFLAES },
            forbrug3: { kort: "Beregn forbruget", tekst: "Beregn forbruget af {titrant} i titreringen af {proeve}.", hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },
            start4: { kort: "Aflæs buretten ved start", tekst: "Aflæs buretten, før den ekstra titrering af {proeve} begynder.", hint: AFLAES + " Er der for lidt {titrant} tilbage, fyldes buretten først." },
            slut4: { kort: "Aflæs buretten ved omslaget", tekst: "Aflæs buretten ved omslaget.", hint: AFLAES },
            forbrug4: { kort: "Beregn forbruget i den ekstra titrering", tekst: "Beregn forbruget af {titrant} i den ekstra titrering af {proeve}.", hint: "Forbruget er forskellen mellem de to aflæsninger af buretten." },
            gen: { kort: "Beregn det gennemsnitlige forbrug", tekst: "Beregn det gennemsnitlige forbrug af {titrant} fra de to titreringer af {proeve}.",
                hint: "Læg de to forbrug til {proeve} sammen, og divider med 2." }
        },
        rigtigt: {
            fyld: ["Buretten er fyldt", "buret"], spids: ["Buretten er klar", "buret"], fyldE: ["Buretten er klar", "buret"],
            maerke: ["Målekolben er fyldt til mærket", "maalekolbe"], vend: ["{Stam} er fordelt jævnt", "maalekolbe"],
            titrer1: ["Titreringen er færdig", "glas"], titrer2: ["Titreringen er færdig", "glas"], titrer3: ["Titreringen er færdig", "glas"], titrer4: ["Titreringen er færdig", "glas"],
            forbrug1: ["Forbruget er rigtigt", "midt"], forbrug2: ["Forbruget er rigtigt", "midt"], forbrug3: ["Forbruget er rigtigt", "midt"], forbrug4: ["Forbruget er rigtigt", "midt"],
            gen: ["Gennemsnittet er rigtigt", "midt"], klar2: ["Kolben er klar", "glas"], klar4: ["Kolben er klar", "glas"],
            aflaest: ["Aflæsningen er rigtig", "boble"]
        },
        pil: { stil: "Stil {glas} her", taend: "Klik her for at tænde omrøreren", tag: "Træk {glas}", vand: "sprøjteflasken med vand",
               sproejt: "Sprøjt vand i vejebåden", skyl: "Hæld skyllevandet herned", maerke: "Fyld op til mærket her", vent: "Vent, til alt er opløst", reddes: "Hæld {stam} herned", toemKolbe: "Tøm {glas} her" },
        sikker: {
            sikker: "Sikker vejledning", frit: "Frit laboratorium", gruppe: "Vælg, hvor meget vejledning der er",
            sikkerTitel: "I Sikker vejledning kan kun det udstyr, trinnet skal bruge, tages.",
            fritTitel: "I Frit laboratorium kan alt udstyret bruges, også forkert.",
            tur: { titel: "Sikker vejledning", tekst: "I Sikker vejledning kan kun det rigtige udstyr tages, og de gule pile viser vej. I Frit laboratorium kan alt bruges. Du kan altid skifte mellem de to." },
            traek: "Træk {a} til {b}", under: "omrøreren under buretten",
            skriv: "Skriv {mL}, og tryk Fyld", skrivFrit: "Skriv tallet, og tryk Fyld",
            mere: "Klik her for at hælde mere", toem: "Tøm {glas} her", stilHer: "Stil affaldsbægeret her", fyldBuret: "Fyld buretten her",
            hane: "Hold hanen nede her", haneTitrer: "Hold hanen nede for at titrere",
            maalOp: "Mål {mL} mL op her", haeldStof: "Hæld det ned her", fyldPip: "Fyld pipetten her", toemPip: "Tøm pipetten her",
            propAf: "Klik her for at tage proppen af", prop: "proppen", propI: "Sæt proppen i her", vend: "Klik her for at vende målekolben 10 gange",
            pulver: "Kom {stdb} heri", skrivMasse: "Skriv {skriv}, og tryk Fyld", paaVaegt: "Stil vejebåden her",
            ikkeNu: "{Glas} skal ikke bruges nu.", forkert: "Det er ikke det rigtige sted.", ingenHane: "Hanen skal ikke bruges nu.", vejledning: "Læs trinnet i vejledningen.",
            led: {
                forTung: "Vægten viser over {max} g. Tøm vejebåden i affaldsbeholderen. Derefter afvejes en ny portion.",
                vaad: "Vejebåden er våd, og vandet vejer med. Tøm den i affaldsbeholderen.",
                paaVaegt: "Stil vejebåden tilbage på vægten.",
                skrivMasse: "Massen er mellem {min} og {max} g. Aflæs vægten, og skriv massen i feltet.",
                skylBaad: "Der sidder stadig lidt {std} i vejebåden, og det er vejet med. Sprøjt derfor lidt demineraliseret vand i vejebåden.",
                skylNed: "Hæld skyllevandet fra vejebåden ned i {glas}.",
                overMaerket: "Målekolben er fyldt over mærket, så volumenet er ukendt. Tøm den i affaldsbeholderen. Derefter afvejes en ny portion.",
                spildt: "Der er spildt for meget {std}. Tøm glasset i affaldsbeholderen. Derefter afvejes en ny portion.",
                affald: "Stil affaldsbægeret under buretten.", fyld: "Fyld buretten med {titrant} fra flasken på hylden.",
                maalOp: "Mål {mL} mL {stof} op i måleglasset. Træk {flaske} til måleglasset, skriv {mL} i feltet, og tryk Fyld.",
                haeldStof: "Hæld {stoffet} fra måleglasset ned i {glas}.",
                forMeget: "Der er {v} mL i måleglasset, og der skal kun bruges {mL} mL. Tøm måleglasset i affaldsbeholderen, og mål op igen.",
                andet: "Der er noget andet i måleglasset. Tøm det i affaldsbeholderen.",
                propAf: "Tag proppen af {glas}.",
                pipette: "Der er noget andet i fuldpipetten. Tøm den i affaldsbeholderen.",
                pipFra: "Pipettér 25,00 mL over i {glas}. Træk først fuldpipetten til {fra}.", pipTil: "Fuldpipetten er fyldt. Tøm den i {glas}.",
                brugt: "{Glas} er brugt. Tøm den i affaldsbeholderen, så den kan bruges igen.",
                stil: "Stil {glas} på omrøreren under buretten.", taend: "Tænd omrøreren med et klik.",
                propI: "Sæt proppen i målekolben.", vend: "Vend målekolben 10 gange, så {stam} bliver fordelt jævnt i vandet. Klik på målekolben."
            }
        },
        "tilskuere-tekst": "Vis også", "tilskuere-overskrift": "Tilskuere",
        "forloeb-slut": "Forsøget er gennemført, og resultaterne står i journalen.",
        felter: {
            b1s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 1,3" },
            b1e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            b1v: { spm: "Hvor stort er forbruget af {titrant} i titreringen af {std}?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            b2s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 1,3" },
            b2e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            b2v: { spm: "Hvor stort er forbruget af {titrant} i den ekstra titrering af {std}?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            e1s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 1,3" },
            e1e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            e1v: { spm: "Hvor stort er forbruget af {titrant} i titreringen af {proeve}?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            e2s: { spm: "Hvad viser buretten ved start?", enhed: "mL", dec: 1, eks: "fx 1,3" },
            e2e: { spm: "Hvad viser buretten ved omslaget?", enhed: "mL", dec: 1, eks: "fx 28,7" },
            e2v: { spm: "Hvor stort er forbruget af {titrant} i den ekstra titrering af {proeve}?", enhed: "mL", dec: 1, eks: "fx 27,4" },
            gen: { spm: "Hvad er det gennemsnitlige forbrug af {titrant} til {proeve}?", enhed: "mL", dec: [1, 2], eks: "fx 27,4" }
        },
        maaling: {
            tom: "Skriv et tal i feltet.",
            dec1: "Buretten aflæses med 1 decimal.",
            dec12: "Skriv volumenet med 1 eller 2 decimaler.",
            dec3: "Skriv massen med tre decimaler, som vægten viser den.",
            vaegt: "Tallet er ikke det, vægten viser.",
            vaegtTom: "Der ligger ingen {std} i vejebåden på vægten.",
            buretTom: "Buretten er tom.",
            haneAaben: "Luk hanen, før buretten aflæses.",
            tragt: "Vent, til buretten er fyldt.",
            spids: "Spidsen af buretten er ikke fyldt endnu. Lad lidt {titrant} løbe ud i affaldsbægeret.",
            overNul: "{Flade} står over 0. Lad lidt {titrant} løbe ud i affaldsbægeret.",
            intetGlas: "Stil kolben med prøven under buretten.",
            harTitrant: "Der er allerede tilsat {titrant} til kolben. Lav en ny portion.",
            forLidt: "Der er for lidt {titrant} i buretten til hele titreringen. Fyld den først.",
            aflaes: "Tallet passer ikke med buretten. Aflæs ved {flade}. Skalaen begynder med 0 øverst.",
            omvendt: "Skalaen på buretten begynder med 0 øverst, og tallene stiger nedad.",
            holder: "Vent, og se, om farven bliver.",
            brud: "Noget af den {titrant}, der har forladt buretten, er ikke kommet i kolben, eller buretten er fyldt undervejs. Lav titreringen om.",
            forbrug: "Forbruget er aflæsningen ved omslaget minus aflæsningen ved start.",
            gen: "Gennemsnittet er summen af de to forbrug divideret med 2.",
            fraNul: "Buretten stod på 0,0 mL ved start, så forbruget er {v} mL. Det er skrevet i resultatskemaet.",
            nuBeregning: "Nu følger beregningen.",
            auto: "Buretten står på {v} mL ved start. Tallet er skrevet i resultatskemaet. Nu kan titreringen begynde.",
            tabtB: "Portionen med {std} er væk. Tallene er slettet. Lav en ny portion.",
            tabtE: "Prøven af {proeve} er væk. Aflæsningen er slettet. Lav en ny prøve i en ren kolbe.",
            genopret: "Siden er åbnet igen, og kolberne er tomme. Den titrering, der var i gang, begynder forfra.",
            slettet: "Tallene for {navn} er slettet. Lav en ny portion."
        },
        hintReddes: "Træk {glas} til målekolben, og slip.", hintToem: "Træk {glas} til affaldsbeholderen, og slip.",
        fortsaet: "Forløbet er hentet, og glassene er stillet op forfra. Knappen Start forfra begynder helt forfra.",
        husk: {
            maerke: "Skriv tallet ned her",
            masse: "Skriv massen ned nu", start: "Skriv aflæsningen ned nu", slut: "Skriv aflæsningen ned nu",
            vist: { masse: "Vægten viste {m} g. Skriv massen ned", start: "Buretten viste {m} mL ved start. Skriv tallet ned",
                    slut: "Buretten viste {m} mL til sidst. Skriv tallet ned" },
            reddes: "{Stam} er havnet i {glas}, men er ikke tabt. Hæld alt fra {glas} ned i målekolben.",
            gal: "Indholdet af {glas} kan ikke bruges. Der er kommet for meget i, eller det er det forkerte stof. Tøm {glas} i affaldsbeholderen, og begynd igen.",
            mangler: "Et tal fra udførelsen mangler i resultatskemaet.", hentet: "Målingerne fra bordet er skrevet i resultatskemaet."
        },
        kolonner: { b1: "titreringen af {std}", b2: "den ekstra titrering af {std}", e1: "titreringen af {proeve}", e2: "den ekstra titrering af {proeve}" },
        vaadBaad: "Der er skyllevand i vejebåden, og det vejer med. Tøm vejebåden, før der afvejes igen.",
        ublandet: "Målekolben er ikke vendt endnu, så prøven fra toppen er for tynd. Tøm pipetten i affaldsbeholderen, og vend målekolben.",
        "sig-klik": ["Vejledningen står i panelet. Knappen Hint giver hjælp til det aktuelle trin."],
        formelt: {
            spild: "Væske på bordet tørres op med papir.",
            affald: "En hel flaske i affaldsbeholderen er en dyr måde at rydde op på. Flasken er fyldt igen.",
            forurenet: "En brugt spatel må ikke komme i et andet glas. Brug en ren spatel.",
            boette: "Kemikalierne må ikke blandes i flaskerne. Glasset er skiftet ud.",
            voldsom: "Reaktionen udvikler varme. Hold afstand til kolben.",
            glas: "Knust glas fejes op med det samme.",
            spist: "I laboratoriet må intet smages på."
        },
        galt: {
            formeget: ["Vejledningen giver et interval for massen af {std}. Det var ikke ment som et åbningsbud.",
                "Der er kommet lidt rigeligt {std} i vejebåden. De andre hold vil også gerne have noget."],
            overMaerket: ["Målekolben har ét mærke, og det er passeret. Hæld ud, og begynd forfra.",
                "Mærket på målekolben er ikke vejledende. Hæld ud, og begynd forfra."],
            alleTitrant: ["Det meste af indholdet fra buretten er nu i affaldsbægeret. Den titrering er forløbet uden prøve.",
                "Affaldsbægeret er nu grundigt titreret. Kolben med prøven skal stå under buretten."]
        },
        regn: {
            valgFormel: "Byg formlen: Træk brikkerne op i brøken, " + KLIK,
            valgGange: "Byg formlen: Træk de to rigtige brikker op på pladsen, " + KLIK,
            gange: "de to størrelser, der ganges",
            over: "over brøkstregen", under: "under brøkstregen",
            indsend: "Indsend svar", beregn: "Beregn", pladsholder: "Skriv svaret her",
            formelFejl: "Formlen giver ikke {navn}.",
            formelTom: "Der mangler en brik over og en brik under brøkstregen.",
            formelTomG: "Formlen skal have to brikker, der ganges med hinanden.",
            tomt: "Skriv tallet og enheden.", ingenEnhed: "Skriv også enheden.",
            enhedFejl: "Enheden passer ikke til {navn}.",
            talFejl: "Tallet for {navn} passer ikke med det, der står i journalen.",
            blandet: "Enhederne passer ikke sammen. Skriv {navn} i {enhed}.",
            omregn: "{fra} er rigtigt. Omregn til {enhed}, så enhederne passer sammen.", omregnSpm: "Hvad er {fra} i {enhed}?",
            omregnFejl: "Omregningen passer ikke. {hjaelp}",
            ensFejl: "Stofferne reagerer i forholdet 1:1. Stofmængderne er derfor lige store.",
            gangFejl: "Gang den kendte stofmængde med {x}.",
            koefTal: "Skriv et helt tal i hvert felt. Et tomt felt tæller som 1.",
            koefAtom: "Der er ikke lige mange {a}-atomer på de to sider. Til venstre er der {x}, og til højre er der {y}.",
            koefLadning: "Den samlede ladning er ikke den samme på de to sider. Til venstre er den {x}, og til højre er den {y}.",
            koefForkort: "Skemaet er afstemt, men koefficienterne kan forkortes.",
            koefAndet: "Atomer og ladning stemmer, men elektronerne gør ikke. Tjek oxidationstallene.",
            koefLabel: "Koefficienten foran {f}",
            spoerg: "Hvad er {navn}? Skriv tal og enhed.",
            eksempler: { g: "fx 7,25 g", "g/mol": "fx 18,02 g/mol", mol: "fx 0,0425 mol", L: "fx 31,4 mL", M: "fx 0,425 M", "mmol/L": "fx 0,425 mmol/L", forhold: "fx 7 eller 3/7" },
            omregnet: { g: "fx 0,725 g", mol: "fx 0,0425 mol", L: "fx 0,0314 L", M: "fx 0,425 M", "g/mol": "fx 18,02 g/mol", "mmol/L": "fx 0,425 mmol/L" },
            afvigC: "De to koncentrationer af {titrant} afviger {x} % fra hinanden.",
            afvigCstor: "Det er meget. Den titrering, der er mest usikker, kan laves om under Resultatskema.",
            afvigE: "De to forbrug til {proeve} afviger {x} mL fra hinanden.",
            afvigEstor: "Det er meget. Et overskredet omslag giver et for stort forbrug. Den titrering, der er mest usikker, kan laves om under Resultatskema.",
            flaskeCok: "Dit resultat er det præcise. Etiketten er gammel, og tallet på den er kun omtrentligt. Regn derfor videre med din egen koncentration.",
            flaskeCstor: "Resultatet ligger langt fra flasken. Et overskredet omslag, en rest {std} i vejebåden eller en forkert aflæsning kan være årsagen. Titreringen kan laves om under Resultatskema."
        },
        knapper: { ekstra: { b: "Ekstra titrering (frivillig)", e: "Ekstra titrering (frivillig)" }, hint: "Hint", skjulHint: "Skjul hintet", om: "Lav om", sikker: "Slet tallene", omLabel: "Lav {navn} om" },
        skema: {
            t1: "Titrering", t2: "Ekstra titrering", s: "Buretten ved start (mL)", e: "Buretten ved omslaget (mL)",
            v: "Forbrug af {titrant} (mL)", gen: "Gennemsnitligt forbrug til {proeve}"
        },
        rundvisning: [
            { sel: "#scene", titel: "Bordet", tekst: "Vægten står til venstre, og buretten står over magnetomrøreren. Træk et glas derhen, hvor indholdet skal bruges, eller klik på glasset og derefter på målet." },
            { sel: "#forloeb-kort", titel: "Vejledningen", tekst: "Trinnene følger vejledningen på papir. Hver del har først en udførelse og derefter en beregning. Aflæsninger skrives i feltet under trinnet." },
            { sel: "#maalet", titel: "Formål", tekst: "Her står, hvad der skal bestemmes i den aktuelle del. Knappen Læs mere åbner en forklaring." },
            { sel: "#scene", titel: "Buretten", tekst: "Hold hanen på buretten nede for at titrere, og slip for at lukke. Et kort klik giver én dråbe. Mellemrumstasten virker som hanen. Et klik på buretten viser skalaen i forstørrelsen." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Indholdet af det valgte glas står her." },
            { sel: "#skema-kort", titel: "Resultatskemaet", tekst: "Skemaet er det fra papiret. En titrering kan laves om med knappen under skemaet." },
            { sel: "#journalknap", titel: "Journalen", tekst: "Journalen samler målingerne og beregningerne." }
        ]
    };

    function kopi(x, ord) {
        if (typeof x === "string") {
            Object.keys(ord).forEach(function (o) {
                x = x.split("{" + o + "}").join(ord[o]).split("{" + o.charAt(0).toUpperCase() + o.slice(1) + "}").join(ord[o].charAt(0).toUpperCase() + ord[o].slice(1));
            });
            /* Haardt mellemrum mellem tal og enhed */
            return x.replace(/(\d|\{[vmxy]\}) (mL|g|mg|M|L|mol|mmol|°C|%|µL|cm|bar)(?![\wæøå/])/g, "$1\u00a0$2").replace(/(\d) (g\/mol|g\/L|mmol\/L|g\/mL|mol\/L|°dH)/g, "$1\u00a0$2");
        }
        if (Array.isArray(x)) return x.map(function (y) { return kopi(y, ord); });
        if (x && typeof x === "object") { var ud = {}; Object.keys(x).forEach(function (n) { ud[n] = kopi(x[n], ord); }); return ud; }
        return x;
    }
    function oveni(a, b) {
        Object.keys(b).forEach(function (n) {
            if (a[n] && b[n] && typeof a[n] === "object" && typeof b[n] === "object" && !Array.isArray(b[n])) oveni(a[n], b[n]);
            else a[n] = b[n];
        });
        return a;
    }
    NK.flet = function (ord, egne) { return oveni(kopi(FAELLES, ord), kopi(egne, ord)); };
    /* De aeldre laboratorieoevelser (vejledning.js) har deres egne tekster og
       laaner kun knapperne, pilene og Sikker vejledning herfra */
    NK.vejledtekst = function () {
        var T = NK.TEKST, F = NK.flet({}, {}), egne = kopi({ rigtigt: T.rigtigt || {}, vejled: T.vejled || {} }, {});
        ["sikker", "pil", "knapper"].forEach(function (n) { T[n] = F[n]; });
        T.rigtigt = egne.rigtigt;
        T.vejled = oveni(kopi({ vej: {
            skriv: "Skriv {skriv}, og tryk Fyld",
            led: "Træk {flaske} til vejebåden. Skriv, hvor mange gram der skal afvejes, og tryk Fyld.",
            forTung: "Vægten viser over {max} g. Tøm vejebåden i affaldsdunken, og afvej igen.",
            fremmed: "Der er noget andet i vejebåden. Tøm den i affaldsdunken."
        } }, {}), egne.vejled);
    };
}());
