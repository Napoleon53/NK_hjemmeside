/* =====================================================================
   tekst.js - al prosa i sc6.8

   Ét sted for hvert ord, eleven laeser: titlen, introen, teorien,
   trinnenes tekster og hints, Kemichaels replikker og rundvisningens
   stop. Noeglerne er id'er i index.html; side.js skriver dem ind ved
   start. Teorien og trinnene er den gamle sc6.8's, skrevet om til
   motorens betjening (traek og slip, eller klik paa det, der skal
   bruges, og saa paa maalet).

   Reglen fra F65 gaelder: en aktuel koncentration skrives [Br2]; c(X)
   bruges kun om det, der er oploest eller staar paa flasken.

   Quizzen og tegneserien kom i K5's anden session. Quizzen er den gamle
   sc6.8's ti spoergsmaal; det om pH-papiret er skrevet om til
   pH-meteret. Tegneseriens ord staar under "serie", og js/serie.js
   saetter kun elevens egne tal ind i dem.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.TEKST = {
        /* ----- Toplinjen ----------------------------------------------- */
        "titel": "Substitution i benzin",
        "top-ligning": "C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr",

        /* ----- Introen -------------------------------------------------- */
        "intro-titel": "Substitution i benzin",
        "intro-formaal":
            "Hexan, C₆H₁₄, er et alkan og reagerer ikke med brom i mørke. I lys sker der en " +
            "substitution: et bromatom tager pladsen fra et brintatom på kulstofkæden, og der " +
            "dannes bromhexan og hydrogenbromid. Forsøget viser, at det er LYSET, der skal til: " +
            "to ens glas, det ene under en lampe og det andet pakket ind i alufolie.",
        "intro-trin": [
            "Hæld 5 mL bromvand i begge reagensglas, og hæld 5 mL hexan oven på.",
            "Sæt prop i, og ryst begge glas. Brommet vandrer op i hexanlaget.",
            "Stil det ene glas i lampens holder, og tænd lampen.",
            "Pak det andet glas ind i alufolie. Det er kontrolforsøget.",
            "Vent, til den orange farve i lyset er væk.",
            "Tag proppen og folien af, mål pH i vandfasen, og dryp AgNO₃ i begge glas.",
            "Hæld resterne i dunken til halogenholdigt organisk affald."
        ],
        "intro-uheld":
            "Forkerte handlinger afvises ikke. Der kommer ikke noget i et glas, der har prop i eller " +
            "er pakket ind i folie — og det kan ikke tømmes, før proppen og folien er af. Et glas " +
            "uden prop skvulper ud, hvis det rystes for voldsomt. Kemichael rydder op.",

        /* ----- Panelet --------------------------------------------------- */
        "glas-tom-start":
            "Klik på et glas for at se rumfang, temperatur og indhold. Alt andet gør du ved at trække.",
        "tilskuere-tekst": "Vis tilskuerioner",

        /* ----- Teoriboksen ----------------------------------------------- */
        "teori-titel": "Substitution i benzin",
        "teori-indhold": [
            { overskrift: "To væsker, der ikke blander sig" },
            "Hexan er upolært og blander sig ikke med vand. Det vejer mindre end vand " +
            "(0,66 g/mL mod 1,00 g/mL) og lægger sig derfor øverst i glasset.",
            "Brom, Br₂, er også et upolært molekyle. Det er derfor langt mere opløseligt i hexan " +
            "end i vand. Når glasset rystes, får de to lag stor berøringsflade, og brommet vandrer op " +
            "i hexanlaget: det, der kaldes en ekstraktion. Ved lige store lag står 97 % af brommet " +
            "øverst, og vandet bliver næsten farveløst.",
            { overskrift: "Substitution" },
            "Et alkan har kun enkeltbindinger, og der er ikke noget sted, brommet kan lægge sig til. " +
            "Derimod kan et bromatom bytte plads med et brintatom, hvis bindingen i Br₂ først " +
            "bliver spaltet. Det er lyset, der gør det:",
            { ligning: "C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr" },
            "Reaktionen kaldes en substitution, fordi ét atom erstatter et andet. Den er også grunden " +
            "til, at den orange farve forsvinder: brommet er ikke længere Br₂.",
            { overskrift: "HBr går ned i vandet" },
            "Hydrogenbromid er polært og har intet at gøre i hexanen. Det går ned i vandfasen, og dér " +
            "er det en stærk syre:",
            { ligning: "HBr + H₂O → H₃O⁺ + Br⁻" },
            "Derfor bliver vandfasen sur, og derfor kan bromidet påvises med sølvnitrat:",
            { ligning: "Ag⁺(aq) + Br⁻(aq) → AgBr(s)" },
            "AgBr er et lysegult bundfald. I glasset fra mørket er der intet bromid, og der sker ingenting.",
            { overskrift: "Kontrolforsøget" },
            "Alt andet skal være ens i de to glas: samme mængder, samme rystning, samme tid. Kun lyset " +
            "er forskelligt. Det er dét, der gør, at forskellen kan tilskrives lyset og ikke noget andet.",
            { overskrift: "Sikkerhed" },
            "Bromvand ætser, og dampen er giftig at indånde. Arbejdet foregår i stinkskab, og låget " +
            "kommer på flasken igen. Hexan og bromhexan er brandfarlige — ingen åben flamme på bordet. " +
            "Resterne er halogenholdigt organisk affald og må ikke i afløbet."
        ],

        /* ----- Forloebets trin -------------------------------------------- */
        trin: {
            brom: {
                kort: "5 mL bromvand i begge glas",
                tekst: "Hæld 5 mL bromvand i begge reagensglas.",
                hint: "Træk flasken med bromvand hen over glas 1, og slip den. Pilen ved siden af giver en portion mere. " +
                      "Så det samme i glas 2."
            },
            hexan: {
                kort: "5 mL hexan oven på",
                tekst: "Hæld 5 mL hexan i begge glas. Den lægger sig oven på vandet.",
                hint: "Træk flasken med hexan hen over hvert glas. Hexanen vejer mindre end vand og bliver liggende øverst — " +
                      "du kan se grænsefladen mellem de to lag."
            },
            ryst: {
                kort: "Prop i, og ryst",
                tekst: "Sæt prop i begge glas, og ryst dem, til brommet er gået op i hexanlaget.",
                hint: "Træk en prop hen over hvert glas. Tag så fat i glasset, og ryst det med musen — eller vælg det og hold " +
                      "knappen Ryst glasset (eller R) nede. Følg med i farven: det øverste lag bliver orange, og vandet bliver klart."
            },
            lys: {
                kort: "Det ene glas under lampen",
                tekst: "Stil det ene glas i lampens holder, og tænd lampen.",
                hint: "Træk glasset hen i hullet under lampeskærmen, og slip det. Klik derefter på lampen for at tænde. " +
                      "Der er kun plads til ét glas under skærmen."
            },
            moerke: {
                kort: "Det andet i alufolie",
                tekst: "Pak det andet glas ind i alufolie. Det er kontrolforsøget.",
                hint: "Træk rullen med alufolie hen over det glas, der står i stativet. Den samme rulle pakker ud igen."
            },
            reageret: {
                kort: "Vent, til farven i lyset er væk",
                tekst: "Vent, til den orange farve i glasset under lampen er væk.",
                hint: "Lampen skal være tændt. Se på zoomboblen imens: Br₂ spaltes, det ene bromatom sætter sig på kæden, " +
                      "og det andet tager brintatomet med sig som HBr."
            },
            paavis: {
                kort: "Mål pH, og dryp AgNO₃ i",
                tekst: "Tag proppen og folien af, mål pH i vandfasen, og dryp AgNO₃ i begge glas.",
                hint: "Klik på proppen for at tage den af, og brug folien igen for at pakke ud. Træk pH-meteret ned i glasset — " +
                      "det måler i vandfasen under hexanen. Træk så dråbeflasken hen over glasset; hvert klik på pilen er én dråbe mere."
            },
            affald: {
                kort: "Aflever resterne",
                tekst: "Hæld resterne i dunken til halogenholdigt organisk affald.",
                hint: "Bromhexan er halogenholdigt organisk affald og må ikke i afløbet. Træk hvert glas hen over dunken. " +
                      "Proppen og folien skal af først."
            }
        },
        /* Det groenne flueben, og det Sikker vejledning siger (js/plan.js) */
        rigtigt: { brom: ["Bromvandet er i begge glas", "stativ"], hexan: ["Der er to lag i begge glas", "stativ"], ryst: ["Dibrom er nu i hexanlaget", "stativ"], lys: ["Lampen er tændt", "lampe"],
            moerke: ["Kontrolforsøget er pakket ind", "stativ"], reageret: ["Farven er væk", "lampe"], paavis: ["Begge glas er undersøgt", "stativ"], affald: ["Alt er afleveret", "dunk"] },
        vejled: {
            brom: "Hæld 5 mL bromvand heri", hexan: "Hæld 5 mL hexan heri", prop: "Sæt en prop i her", ryst: "Tag fat her, og ryst {glas}", lampe: "Stil glasset under lampen", taend: "Klik her for at tænde lampen",
            sluk: "Klik her for at slukke lampen", folie: "Pak glasset ind her", vent: "Vent, til farven er væk", folieAf: "Pak glasset ud her", ph: "Mål pH her", ag: "Dryp AgNO₃ heri",
            led: {
                folieAf: "Tag alufolien af kontrolforsøget. Den samme rulle pakker glasset ud igen.",
                ph: "Mål pH i vandfasen. En lav pH viser, at der er dannet syre.",
                ag: "Dryp AgNO₃ i glasset. Er der bromidioner i vandfasen, dannes et bundfald af AgBr."
            }
        },
        "forloeb-slut": "Alle trin er gjort. Forskellen mellem de to glas er lyset — og kun lyset.",

        /* ----- Kemichaels replikker i dette forsoeg (M18) ------------------
           Samme kategorier som de faelles puljer i proevebord/js/laerer.js;
           staar de her, bruger han dem i stedet. */
        "kemichael": {
            prik1: [
                "Ja? Brommet reagerer ikke hurtigere af det.",
                "Jeg er ikke en lampe. Jeg spalter ingenting.",
                "Se på det øverste lag i stedet. Der sker faktisk noget."
            ],
            prik2: [
                "Du kan prikke, eller du kan tænde lampen. Det ene rykker forsøget.",
                "Hexan er brandfarligt. Jeg er bare træt.",
                "Proppen er vigtigere end mig."
            ],
            prik3: [
                "Brom, handsker, stinkskab — og hold så op med at prikke.",
                "Tre gange. Det er flere gange, end du har rystet.",
                "Kontrolforsøget står stadig i folie. Det venter også."
            ],
            prik4: [
                "Nej. Og resterne skal stadig i halogendunken.",
                "Færdig. Der er brom nok i lokalet i forvejen.",
                "Så er det nok. Gå hen til stativet."
            ],
            gaaUd: [
                "Jeg går. Husk, at resterne er halogenholdigt affald.",
                "Farvel. Lampen gør arbejdet herfra.",
                "Jeg er ved forberedelsen. Der er også brom derinde."
            ],
            ros: [
                "To ens glas, én forskel. Sådan laver man et kontrolforsøg.",
                "Farven er væk i det ene og ikke i det andet. Det er hele pointen.",
                "Fint. Og du kan forklare, hvorfor der kom bundfald i kun det ene."
            ],
            uheld: [
                "Brom på bordet. Derfor køkkenrulle, og derfor handsker.",
                "Tør op, og vask hænder. I den rækkefølge.",
                "Det er ikke vand. Det er bromvand og hexan."
            ],
            advarsel: [
                "Bromvand ætser. Det står på etiketten og på plakaten.",
                "Prop i, før du ryster. Ellers står det på bordet.",
                "Hexan brænder, og dampen brænder først. Ingen flamme herinde."
            ],
            forbi: [
                "Jeg henter mere alufolie. Vi bruger det hurtigere end brommet.",
                "Der er hexan i kassen. Bliv siddende."
            ],
            stilstand: [
                "Er lampen tændt? Uden lys sker der ingenting.",
                "Har du husket proppen? Så kan du ryste.",
                "Det øverste lag er hexanen. Det er dér, farven skal være.",
                "Kontrolforsøget skal i folie, ellers kan det ikke bruges til noget."
            ],
            spild: [
                "Brom på bordet. Det er ikke en pyt. Det er affald.",
                "Hold glasset ned, mens du hælder. Så bliver det i glasset."
            ],
            vaeltet: [
                "Glasset står bedst, når det står."
            ],
            knust: [
                "Glas og brom. To ting, der ikke skal ligge på gulvet."
            ],
            /* K5, tredje session: paaskeaeggene. prop er anden gang, proppen
               springer; dampe er tredje gang, stinkskabet slukkes */
            prop: [
                "Proppen skal holde brommet inde. Ikke skyde det ud.",
                "Man ryster lidt og lufter ud. Hexan damper, og trykket stiger."
            ],
            dampe: [
                "Brom i lokalet. Stinkskabet er der af en grund.",
                "Kontakten er ikke et legetøj. Den er en luftvej."
            ]
        },

        /* ----- Kemichaels replikker (udloeserne i js/forloeb.js) ---------- */
        "sig-ryst-uden-prop": [
            "Der er ingen prop i det glas.",
            "Ryst det, og du har bromvand på bordet og på dig."
        ],
        "sig-fordelt": [
            "Se på det: farven er gået op i hexanen, og vandet er klart.",
            "Brom er upolært. Det vil hellere være i hexanen end i vandet."
        ],
        "sig-lampen-slukket": [
            "Glasset står under lampen, men lampen er slukket.",
            "Kontakten sidder på foden."
        ],
        "sig-begge-i-lys": [
            "Begge glas står i lys nu.",
            "Så har du ikke noget at sammenligne med. Det ene skal i folie."
        ],
        "sig-sur": [
            "Vandfasen er blevet sur.",
            "Det er HBr'en. Den bliver ikke oppe i hexanen — den er polær."
        ],
        "sig-bundfald": [
            "Lysegult bundfald. Det er sølvbromid.",
            "Så ER der dannet bromid. Og det kom fra brommet, der blev spaltet."
        ],
        "sig-intet-bundfald": [
            "Ingenting i det glas. Der er heller ikke noget bromid.",
            "Det er kontrolforsøget. Det er derfor, det står der."
        ],

        /* Paaskeaeggene (K5, tredje session). Hex-1-en er den gamle sc6.8's,
           og det samme er dabbet efter et saerlig godt forsoeg. */
        "sig-hexen": [
            "Hex-1-en? Det giver en addition.",
            "Den hører ikke til forsøget. Tøm glasset i dunken, hvis det skal bruges."
        ],
        "sig-addition": [
            "Farven forsvandt uden lys. Br₂ har lagt sig på dobbeltbindingen: en addition.",
            "Og der er hverken HBr eller bromid. Prøv selv med pH-meteret og AgNO₃."
        ],
        "sig-dab": [
            "Flot!",
            "Et rigtigt kontrolforsøg."
        ],

        /* ----- Quizzen (../../laboratoriet/js/quiz.js) ---------------------
           Den gamle sc6.8's ti spoergsmaal. Svarene blandes hver gang, og
           begrundelsen kommer ogsaa, naar svaret er rigtigt. Spoergsmaal 7
           handlede om pH-papir; her maales pH med pH-meteret. Laasen staar
           i js/app.js: der er dryppet AgNO3 i begge glas. */
        "quiz": {
            laast: "Låses op, når der er dryppet AgNO₃ i begge glas.",
            klar: "Begge glas er testet med AgNO₃.",
            spoergsmaal: [
                {
                    sp: "Hexan lægger sig oven på bromvandet. Hvorfor?",
                    valg: [
                        "Hexan har lavere densitet end vand og blandes ikke med det",
                        "Hexan er tungere end vand",
                        "Hexan opløses i vandet",
                        "Br₂ skubber hexanen op"
                    ],
                    rigtig: 0,
                    forklaring: "Hexan er upolært og blandes ikke med det polære vand. Hexan har lavere densitet (0,66 g/mL) og lægger sig derfor øverst."
                },
                {
                    sp: "Hvorfor flytter den orange farve op i hexanlaget, når glasset rystes?",
                    valg: [
                        "Br₂ er upolært og opløses bedst i det upolære hexan",
                        "Br₂ er lettere end vand",
                        "Br₂ reagerer med hexan med det samme",
                        "Vandet bliver varmt"
                    ],
                    rigtig: 0,
                    forklaring: "Br₂ er et upolært molekyle. Det opløses langt bedre i upolært hexan end i polært vand og vandrer derfor over i hexanlaget."
                },
                {
                    sp: "Hvad viser det, at den orange farve forsvinder i lyset?",
                    valg: [
                        "Br₂ er brugt op i en kemisk reaktion",
                        "Br₂ er fordampet",
                        "Br₂ er gået tilbage i vandet",
                        "Lyset bleger hexanen"
                    ],
                    rigtig: 0,
                    forklaring: "Farven skyldes Br₂. Når den forsvinder, er Br₂ omdannet til andre stoffer: bromhexan og hydrogenbromid."
                },
                {
                    sp: "Hvilket reaktionsskema beskriver reaktionen i lyset?",
                    valg: [
                        "C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr",
                        "C₆H₁₄ + Br₂ → C₆H₁₄Br₂",
                        "C₆H₁₄ + Br₂ → C₆H₁₂ + 2 HBr",
                        "C₆H₁₄ + Br₂ → C₆H₁₃ + HBr₂"
                    ],
                    rigtig: 0,
                    forklaring: "Et H-atom i hexan udskiftes med et Br-atom. Det andet Br-atom binder sig til det frigjorte H-atom som HBr."
                },
                {
                    sp: "Hvorfor kaldes reaktionen en substitution?",
                    valg: [
                        "Et atom i molekylet erstattes af et andet",
                        "To molekyler lægges sammen til ét",
                        "Molekylet spaltes i to",
                        "Br₂ opløses i hexan"
                    ],
                    rigtig: 0,
                    forklaring: "Substitution betyder udskiftning. Et H-atom i hexan erstattes af et Br-atom. Ved en addition ville Br₂ i stedet lægge sig til en dobbeltbinding."
                },
                {
                    sp: "Hvad er lysets rolle i reaktionen?",
                    valg: [
                        "Lyset leverer energi til at spalte Br₂ i to Br-atomer",
                        "Lyset varmer hexanen op, så den koger",
                        "Lyset gør hexan polært",
                        "Lyset har ingen betydning"
                    ],
                    rigtig: 0,
                    forklaring: "Bindingen i Br₂ brydes af lysenergi. Uden lys dannes der ingen Br-atomer, og reaktionen går i stå. Det viste glasset i alufolien."
                },
                {
                    sp: "pH-meteret viste en lav pH i vandfasen fra glasset i lyset. Hvad skyldes det?",
                    valg: [
                        "HBr er en syre og afgiver H⁺ til vand, så der dannes H₃O⁺",
                        "Br₂ er en syre",
                        "Hexan er en syre",
                        "Bromhexan opløses i vandet"
                    ],
                    rigtig: 0,
                    forklaring: "Det dannede HBr er polært og går ned i vandfasen. HBr er en stærk syre: HBr + H₂O → H₃O⁺ + Br⁻. Det giver en lav pH."
                },
                {
                    sp: "Hvad viser det lysegule bundfald med AgNO₃?",
                    valg: [
                        "Der er bromidioner, Br⁻, i vandfasen",
                        "Der er Br₂ i vandfasen",
                        "Der er sølv i hexanen",
                        "Vandfasen er basisk"
                    ],
                    rigtig: 0,
                    forklaring: "Ag⁺ danner et tungtopløseligt bundfald med Br⁻: Ag⁺ + Br⁻ → AgBr(s). Bromidionerne stammer fra HBr."
                },
                {
                    sp: "Hvorfor pakkes det ene glas ind i alufolie?",
                    valg: [
                        "Som kontrol, der viser, at det er lyset, der får reaktionen til at ske",
                        "For at Br₂ kan opløses bedre",
                        "Fordi bromvand skal beskyttes mod stød",
                        "For at reaktionen skal gå hurtigere"
                    ],
                    rigtig: 0,
                    forklaring: "Et kontrolforsøg er magen til, bortset fra den ene ting, der undersøges. Glasset i folien beholder farven, og der er hverken syre eller bromid i vandfasen."
                },
                {
                    sp: "Hvor skal resterne fra forsøget hen?",
                    valg: [
                        "I beholderen til halogenholdigt organisk affald",
                        "I vasken med rigeligt vand",
                        "I beholderen til tungmetalaffald",
                        "I skraldespanden"
                    ],
                    rigtig: 0,
                    forklaring: "Bromhexan er et halogeneret organisk stof og må ikke hældes i vasken. Det afleveres som halogenholdigt organisk affald."
                }
            ]
        },

        /* ----- Tegneserien (../../laboratoriet/js/tegneserie.js) -----------
           Ordene staar her; js/serie.js saetter elevens egne tal ind: {nr}
           er glassets nummer, {hex} og {vand} er [Br2] i de to faser i mM,
           og {ph} er det, pH-meteret viste. Ruderne er tegnet af det, der
           stod i glassene, da det skete - ikke af bordet, som det ser ud,
           naar serien aabnes. */
        "serie": {
            titel: "Tegneserien",
            laast: "Tegneserien låses op, når begge glas er testet med AgNO₃, og resterne er afleveret.",
            klar: "Sådan gik forsøget. Ruderne er tegnet af dine egne glas og tal.",

            ruder: {
                lag: "{maengder}. Bromvandet er orange. Hexanen er farveløs og ligger øverst: den blander sig ikke med vand og vejer mindre (0,66 g/mL mod 1,00 g/mL).",
                fordelt: "Efter rystning er den orange farve gået op i hexanlaget. I glas {nr} er [Br₂] = {hex} mM i hexanen og {vand} mM i vandet, så {pct} % af brommet står øverst. Br₂ er upolært og opløses bedst i det upolære hexan.",
                opstillet: "Glas {lys} står i lampens holder, og lampen er tændt. Glas {moerk} er pakket ind i alufolie som kontrolforsøg. Alt andet er ens: kun lyset er forskelligt.",
                lyset: "I lyset forsvandt farven: i glas {nr} er [Br₂] i hexanlaget nede på {hex} mM. Brommet er brugt i substitutionen C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr.",
                lysetFolie: "Glas {nr} stod i folie, og dér er [Br₂] stadig {hex} mM: det er orange.",
                lysetUden: "Glas {nr} stod uden for lampen, og dér er [Br₂] {hex} mM.",
                ph: "pH i vandfasen: {ph1} i glas 1 og {ph2} i glas 2. Det dannede HBr går ned i vandet, og dér er det en stærk syre: HBr + H₂O → H₃O⁺ + Br⁻.",
                ag: "AgNO₃ i vandfasen: {ag1} i glas 1 og {ag2} i glas 2. Bromidionerne fra HBr fælder sølvionerne: Ag⁺(aq) + Br⁻(aq) → AgBr(s).",
                agIntet: "AgNO₃ i vandfasen: {ag1} i glas 1 og {ag2} i glas 2. Der er intet bromid, som sølvionerne kan fælde, for der er ikke dannet HBr.",
                affald: "Resterne blev hældt i dunken til halogenholdigt organisk affald. Bromhexan og hexan må ikke i afløbet.",
                hexen: "Uden for forsøget: glas {nr} fik hex-1-en i stedet for hexan. Farven forsvandt på få sekunder, også uden lys: Br₂ har lagt sig på dobbeltbindingen, C₆H₁₂ + Br₂ → C₆H₁₂Br₂. En addition giver hverken HBr eller bromid, så vandfasen har pH {ph}.",
                konklusion: "Forskellen mellem de to glas skyldes lyset. Lyset spalter Br₂, og et Br-atom tager pladsen fra et H-atom i hexan: en substitution. HBr i vandfasen viser det."
            },

            /* Stykkerne, {maengder} i den foerste rude bygges af */
            maengde: "{vand} mL bromvand og {hex} mL hexan",
            maengdeHexen: "{vand} mL bromvand og {hex} mL hex-1-en",
            iHvert: "{m} i hvert glas",
            iGlas: "{m} i glas {nr}",
            og: ", og ",

            /* Det, der staar i selve ruderne */
            etiketter: {
                hexan: "hexan",
                bromvand: "bromvand",
                br2: "[Br₂]",
                lys: "lys",
                moerke: "mørke",
                farveloes: "farveløs",
                svag: "svagt orange",
                orange: "orange",
                bundfald: "AgBr(s)",
                intet: "intet",
                mM: "{x} mM",
                ph: "pH {ph}",
                hv: "hν",
                ligning: "C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr",
                kunLys: "kun i lys",
                ikkeMoerke: "i mørke: ingen reaktion",
                hexen: "hex-1-en",
                addition: "addition, uden lys"
            },

            /* Rudernes tekst for skaermlaesere */
            alt: {
                lag: "To reagensglas i stativet med bromvand forneden og hexan øverst",
                fordelt: "De to reagensglas med prop i, efter rystning: det øverste lag er orange",
                opstillet: "Det ene glas under den tændte lampe, det andet i alufolie i stativet",
                lyset: "Glasset under lampen er farveløst, glasset i folien er stadig orange",
                ph: "De to reagensglas med pH i vandfasen skrevet under",
                ag: "De to reagensglas efter AgNO₃, det ene med lysegult bundfald",
                affald: "Et reagensglas hældes ned i dunken til halogenholdigt organisk affald",
                konklusion: "Substitutionen skrevet på en tavle: kun i lys",
                hexen: "Et reagensglas med hex-1-en over vandet: farven er væk, uden lys",
                uheld: "Uheldet med {glas}"
            },

            uheld: {
                spild:    "Uheld: {glas} skvulpede ud på bordet.",
                rystet:   "Uheld: {glas} blev rystet uden prop, og en del af indholdet røg ud på bordet.",
                overloeb: "Uheld: {glas} løb over.",
                knust:    "Uheld: {glas} gik i stykker.",
                vaeltet:  "Uheld: {glas} væltede.",
                /* K5, tredje session: paaskeaeggenes uheld */
                prop:     "Uheld: {glas} blev rystet så voldsomt, at proppen sprang af, og en del af indholdet sprøjtede ud.",
                dampe:    "Uheld: udsugningen blev slukket, mens der var brom fremme, og bromdampene fra {glas} kom ud i lokalet."
            },
            /* F41: kun hvis han faktisk greb ind, var det ham */
            oprydning: {
                laerer: "Kemichael så det og tørrede op.",
                laererKnust: "Kemichael så det og fejede skårene op.",
                laererDampe: "Kemichael løb ind og tændte udsugningen igen.",
                elev: "Du tørrede selv op.",
                elevDampe: "Du tændte selv udsugningen igen.",
                ingen: "Ingen tørrede op.",
                ingenDampe: "Udsugningen blev ikke tændt igen."
            },

            /* Skemaet siger, hvad der stod i glassene, og om det er det,
               et kontrolforsoeg skal vise. Det retter ikke eleven. */
            skema: {
                titel: "Resultatskemaet for de to glas.",
                hoved: ["", "Glas 1", "Glas 2"],
                raekker: {
                    sted: "Stod i",
                    hexan: "Hexanlaget til sidst",
                    ph: "pH i vandfasen",
                    ag: "AgNO₃ i vandfasen"
                },
                sted: { lys: "lys under lampen", moerke: "mørke i alufolie", ingen: "hverken lampe eller folie" },
                farve: { orange: "orange", svag: "svagt orange", farveloes: "farveløst" },
                ph: { ikke: "ikke målt" },
                ag: { bundfald: "lysegult bundfald", intet: "ingen forandring", ikke: "ikke testet" },
                konklusion: "Kun glasset i lyset blev farveløst og surt og gav bundfald med AgNO₃. Det er lyset, der får substitutionen til at ske.",
                konklusionAfvig: "De to glas skiller sig ikke ud, som de skal i et kontrolforsøg: det ene skal stå i lys og det andet i mørke, til farven i lyset er væk, og begge skal testes."
            }
        },

        /* ----- Rundvisningen (js/tur.js) --------------------------------- */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Træk det, der skal bruges, hen over det, det skal bruges på, og slip. Eller klik på det og så på målet. Arbejdet foregår i stinkskabet: flaskerne står på hylden, de to reagensglas i stativet, og lampen har ét hul til ét glas." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Klik på et glas, og se rumfang, temperatur og indhold. Har glasset to lag, står de hver for sig. Partiklerne ses i zoomboblen i laboratoriets venstre hjørne — også dér med en grænseflade mellem de to faser." },
            { sel: "#rystknap", titel: "Ryst glasset", tekst: "Vælg et glas, og hold knappen (eller tasten R) nede. Du kan også tage fat i glasset og ryste det med musen — men så skal der være prop i, ellers skvulper det ud." },
            { sel: "#top-ligning", titel: "Substitutionen", tekst: "Reaktionen, det hele handler om. Teorien ligger under knappen Teori, eller tasten T." },
            { sel: "#forloeb-kort", titel: "Forløbet", tekst: "Trinnene får flueben, når bordet ser rigtigt ud. Hint viser, hvad du skal gøre, og markerer det, det handler om." },
            { sel: "#noterknap", titel: "Noter", tekst: "Uheld og det, Kemichael har sagt, står her. Dine egne noter står under Mine noter, og knappen skriver det valgte glas' aflæsning." },
            { sel: "#tilquiz", titel: "Quizzen", tekst: "Ti spørgsmål om det, du lige har set. Quizkortet kommer af sig selv, når der er dryppet AgNO₃ i begge glas — men knappen her fører dig derhen når som helst. Svarene blandes hver gang, og begrundelsen kommer, også når du svarer rigtigt." },
            { sel: "#serieknap", titel: "Tegneserien", tekst: "Hele forsøget i ruder, når resterne er afleveret. Knappen står med en hængelås, indtil den er låst op. Ruderne er tegnet af dine egne glas — også efter at de er tømt. Tasten G åbner og lukker den." },
            { sel: "#foldknap", titel: "Panelet", tekst: "Knappen folder panelet til højre væk, så laboratoriet fylder hele vinduet, og frem igen. Tasten P gør det samme." },
            { sel: "#tavsknap", titel: "Kemichael", tekst: "Taler han for meget, kan han få en mundkurv her eller med tasten L. Så kommer han kun, når der skal ryddes op; det, han ellers ville have sagt, står nederst på scenen og under Noter." }
        ]
    };
}());
