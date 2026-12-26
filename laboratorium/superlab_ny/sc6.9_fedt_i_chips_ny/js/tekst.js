/* =====================================================================
   tekst.js - al prosa i sc6.9

   Ét sted for hvert ord, eleven laeser: titlen, introen, teorien,
   trinnenes tekster og hints, vejningernes ord, beregningens hint og
   guiden, quizzen og tegneseriens ord, Kemichaels replikker og
   rundvisningens stop. Noeglerne er id'er i index.html; side.js skriver
   dem ind ved start. Teorien, introen, trinnene og hintene til
   beregningen er den gamle sc6.9's, skrevet om til motorens betjening
   (traek - eller klik paa det, der skal bruges, og saa paa maalet).
   Quizzen og tegneserien er K9's anden session.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.TEKST = {
        /* ----- Toplinjen ----------------------------------------------- */
        "titel": "Fedt i chips",
        "top-ligning": "fedt(s) → fedt(heptan)",

        /* ----- Introen -------------------------------------------------- */
        "intro-titel": "Fedt i chips",
        "intro-formaal":
            "Forsøget bestemmer, hvor mange procent fedt der er i chips, og sammenligner resultatet med " +
            "varedeklarationen på posen.",
        "intro-trin": [
            "Afvej ca. 5 g chips, og knus dem i morteren.",
            "Kom dem i bægerglasset, tilsæt et opløsningsmiddel, og rør rundt.",
            "Vej en tom petriskål, og filtrer ned i den.",
            "Inddamp filtratet, vej petriskålen igen, og beregn fedtindholdet."
        ],
        "intro-uheld":
            "Alt kan prøves, også det forkerte. Kemichael rydder op og kommenterer, men forsøget kan " +
            "altid fortsætte — og fedtindholdet regnes af dine egne vejninger, så det, der gik galt, kan ses i resultatet.",

        /* ----- Panelet --------------------------------------------------- */
        "glas-tom-start":
            "Klik på et glas for at se, hvad der er i det. Chipsene er et materiale og ses ikke i zoomboblen — " +
            "det, der trækkes ud af dem, gør.",
        "tilskuere-tekst": "Vis tilskuerioner",

        /* ----- Teoriboksen ----------------------------------------------- */
        "teori-titel": "Fedt i chips",
        "teori-indhold": [
            { overskrift: "Ekstraktion" },
            "Fedtstoffer er upolære. De opløses i upolære opløsningsmidler som heptan, men ikke i et polært " +
            "opløsningsmiddel som vand. Heptan trækker derfor fedtet ud af de knuste chips, mens stivelsen bliver " +
            "tilbage som fast stof. Jo bedre chipsene er knust, og jo længere der røres, jo mere fedt kommer ud.",
            "Vand opløser kun saltet i chipsene.",
            { overskrift: "Filtrering" },
            "Filtrerpapiret holder på chipsresterne. Opløsningen af fedt i heptan løber igennem og kaldes filtratet. " +
            "Lidt af opløsningen bliver siddende i filteret og i chipsresterne og kan skylles igennem med mere heptan.",
            { overskrift: "Inddampning" },
            "Heptan koger ved 98 °C. Fedtstofferne fordamper ikke ved den temperatur. Når filtratet varmes op, " +
            "fordamper heptanen, og fedtet bliver tilbage i petriskålen.",
            { overskrift: "Beregning" },
            { ligning: "m(fedt) = m(petriskål med rest) − m(tom petriskål)" },
            { ligning: "fedtindhold = m(fedt) / m(chips) · 100 %" },
            "Varedeklarationen på posen siger 34 g fedt pr. 100 g chips.",
            { overskrift: "Sikkerhed" },
            "Heptan er meget brandfarligt og sundhedsskadeligt. Der arbejdes i stinkskab. Heptandampe kan antændes " +
            "af en åben flamme, også i et stinkskab, så filtratet inddampes på en varmeplade."
        ],

        /* ----- Forloebets trin -------------------------------------------- */
        trin: {
            afvej: {
                kort: "Afvej ca. 5 g chips",
                tekst: "Afvej ca. 5 g chips i vejebåden, og hæld dem i morteren.",
                hint: "Træk posen med chips hen over vejebåden på vægten: en ren spatel tager en chip ad gangen. " +
                      "Når vægten viser ca. 5 g, trækkes vejebåden hen over morteren.",
                sig: ["Massen står i skemaet under Beregning."]
            },
            knus: {
                kort: "Knus chipsene i morteren",
                tekst: "Knus chipsene med pistillen: træk pistillen hen over morteren, eller klik på den og så på morteren.",
                hint: "Hver gang går pistillen tre gange rundt. Gør det nogle gange — jo mindre stykkerne er, jo " +
                      "hurtigere kommer fedtet ud."
            },
            overfoer: {
                kort: "Kom chipsene i bægerglasset",
                tekst: "Hæld de knuste chips i bægerglasset i stinkskabet.",
                hint: "Klik på morteren og så på bægerglasset, eller træk morteren derhen."
            },
            midl: {
                kort: "Tilsæt et opløsningsmiddel",
                tekst: "Tilsæt et opløsningsmiddel til chipsene i bægerglasset.",
                hint: "Flaskerne står på hylden i stinkskabet. Træk en af dem hen over bægerglasset."
            },
            roer: {
                kort: "Rør rundt",
                tekst: "Rør rundt med glasstaven, til opløsningsmidlet har gjort sit.",
                hint: "Glasstaven hænger i stinkskabet. Træk den hen over bægerglasset, eller klik på den og så på " +
                      "bægerglasset — flere gange. Du kan også holde R nede, når bægerglasset er valgt."
            },
            vejTom: {
                kort: "Vej den tomme petriskål",
                tekst: "Stil den tomme petriskål på vægten. Vejningen skrives i skemaet.",
                hint: "Petriskålen står forrest på bordet. Træk den hen på vægten."
            },
            filtrer: {
                kort: "Filtrer blandingen",
                tekst: "Stil petriskålen under tragten, og hæld blandingen i tragten.",
                hint: "Træk petriskålen hen på foden af stativet under tragten. Klik så på bægerglasset og på tragten, " +
                      "eller træk bægerglasset derhen. Filteret kan skylles med lidt mere af det samme opløsningsmiddel."
            },
            inddamp: {
                kort: "Inddamp opløsningsmidlet",
                tekst: "Stil petriskålen på varmepladen, og tænd den. Vent, til al væsken er fordampet.",
                hint: "Klik på varmepladen for at tænde den. Et klik på uret får tiden til at gå hurtigere."
            },
            vejRest: {
                kort: "Vej petriskålen igen",
                tekst: "Stil petriskålen på vægten igen. Vejningen skrives i skemaet.",
                hint: "Træk petriskålen fra varmepladen hen på vægten, når al væsken er fordampet."
            },
            beregn: {
                kort: "Beregn fedtindholdet",
                tekst: "Klik på knappen Lav beregningen, og beregn fedtindholdet i procent.",
                hint: "Knappen Lav beregningen står her i vejledningen og på kortet Beregning. De tre masser står i skemaet.",
                sig: ["Fedtindholdet er beregnet."]
            }
        },
        /* Det groenne flueben, og det Sikker vejledning siger (js/plan.js) */
        rigtigt: { afvej: ["Chipsene er i morteren", "morter"], knus: ["Chipsene er knust", "morter"], overfoer: ["Chipsene er i bægerglasset", "baeger"], midl: ["Heptan er tilsat", "baeger"], roer: ["Fedtet er trukket ud", "baeger"],
            vejTom: ["Den tomme petriskål er vejet", "vaegt"], filtrer: ["Blandingen er filtreret", "tragt"], inddamp: ["Al heptan er fordampet", "skaal"], vejRest: ["Petriskålen er vejet igen", "vaegt"], beregn: ["Fedtindholdet er rigtigt", ""] },
        vejled: {
            chips: "Kom chips heri", haeld: "Hæld chipsene heri", knus: "Knus chipsene her", over: "Hæld chipsene heri", heptan: "Hæld heptan heri", roer: "Rør rundt her", vaegt: "Stil petriskålen her",
            under: "Stil petriskålen under tragten", filtrer: "Hæld blandingen heri", drypper: "Vent, til tragten er dryppet af", plade: "Stil petriskålen her", taend: "Klik her for at tænde", sluk: "Klik her for at slukke",
            inddamp: "Vent, til al heptan er fordampet", koel: "Vent, til petriskålen er kølet af",
            led: {
                haeld: "Massen passer. Hæld chipsene over i morteren.",
                heptan: "Hæld 20 mL heptan over chipsene. Heptan er upolært og opløser derfor fedtet.",
                roer: "Rør rundt med glasstaven, til fedtet er trukket ud af chipsene. Træk den hen over bægerglasset flere gange, eller hold tasten R nede.",
                under: "Stil petriskålen på foden af stativet, så den står under tragten.",
                filtrer: "Hæld blandingen i tragten. Chipsene bliver i filteret, mens heptan med fedt løber ned i petriskålen.",
                drypper: "Vent, til al heptan er løbet gennem filteret.",
                sluk: "Al heptan er fordampet. Sluk varmepladen.",
                koel: "Petriskålen er varm. Vent, til den er kølet af."
            }
        },
        "forloeb-slut": "Alle trin er gjort. Resultatet står i skemaet under Beregning.",

        /* ----- Vejningerne (js/maaling.js) -------------------------------- */
        maaling: {
            "chips": "{m} g chips i morteren. Massen står i skemaet. Vejebåden er sat til side, og vægten er nulstillet.",
            "mSkaal": "Den tomme petriskål vejer {m} g. Det står i skemaet.",
            "mRest": "Petriskålen med rest vejer {m} g. Det står i skemaet.",
            "vaad": "Der er stadig væske i petriskålen. Inddamp den først.",
            "beregnet": "Fedtindholdet er beregnet. Start forfra for et nyt forsøg."
        },

        /* ----- Beregningen (js/maaling.js, js/beregning.js) ----------------
           Den gamle sc6.9's hint, ordret - fejltypen afgoer, hvilket */
        beregning: {
            navn: { mChips: "m(chips)", mSkaal: "m(tom petriskål)", mRest: "m(petriskål med rest)", procent: "fedtindhold" },
            tom: "Skriv fedtindholdet som et tal.",
            broek: "Tallet er en brøkdel. Fedtindholdet skal angives i procent.",
            gram: "Det er massen af fedtet. Hvor mange procent er det af chipsenes masse?",
            skaal: "Petriskålen vejer også noget. Træk massen af den tomme petriskål fra.",
            omvendt: "Du har divideret den forkerte vej. Fedtet er en del af chipsene.",
            hint: [
                "Find først massen af fedtet ud fra de to vejninger af petriskålen.",
                "Fedtindhold = m(fedt) / m(chips) · 100 %."
            ]
        },

        /* ----- Quizzen (../../laboratoriet/js/quiz.js) ---------------------
           Den gamle sc6.9's ti spoergsmaal, i samme raekkefoelge. Laasen
           staar i js/app.js: fedtindholdet er beregnet i et forsoeg med
           heptan, som i den gamle - der laa fedt i petriskaalen, da den blev
           vejet med resten (journalens oejebliksbillede, js/maaling.js).
           Ét er skrevet om efter motoren: saltet efter vand ligger i skaalen
           som ioner og ses ikke som en hvid belaegning (spoergsmaal 2).
           Spoergsmaal 9 har faaet den gamles ord igen i K9's tredje
           session, nu hvor braenderen staar i stinkskabet. */
        "quiz": {
            laast: "Låses op, når du har fundet fedtindholdet i et forsøg med heptan.",
            klar: "Fedtindholdet er fundet i et forsøg med heptan.",
            spoergsmaal: [
                {
                    sp: "Hvorfor kan heptan trække fedtet ud af chipsene, mens vand ikke kan?",
                    valg: [
                        "Heptan og fedtstof er begge upolære",
                        "Heptan er varmere end vand",
                        "Fedtstof er polært ligesom heptan",
                        "Vand fordamper, før det når fedtet"
                    ],
                    rigtig: 0,
                    forklaring: "Stoffer med samme polaritet blander sig med hinanden. Fedtstof og heptan er upolære, mens vand er polært."
                },
                {
                    sp: "Med vand som opløsningsmiddel lå der lidt tilbage i petriskålen efter inddampningen. Hvad var det?",
                    valg: ["Salt fra chipsene", "Fedt fra chipsene", "Heptan", "Kalk fra glasset"],
                    rigtig: 0,
                    forklaring: "Salt består af ionerne Na⁺ og Cl⁻. De tiltrækkes af de polære vandmolekyler og opløses. Fedtet opløses ikke i vand."
                },
                {
                    sp: "Hvorfor knuses chipsene, før opløsningsmidlet tilsættes?",
                    valg: [
                        "Så opløsningsmidlet hurtigere når fedtet inde i chipsene",
                        "Så fedtet bliver polært",
                        "Så chipsene kan løbe gennem filteret",
                        "Så stivelsen opløses"
                    ],
                    rigtig: 0,
                    forklaring: "Når chipsene knuses, bliver overfladen større. Heptanen kommer i kontakt med mere af fedtet på én gang, og ekstraktionen går hurtigere."
                },
                {
                    sp: "Hvad bliver tilbage i filtrerpapiret?",
                    valg: ["Stivelse og andre faste dele af chipsene", "Fedtet", "Heptanen", "Både fedtet og heptanen"],
                    rigtig: 0,
                    forklaring: "Filtrerpapiret holder på de faste stoffer. Fedtet er opløst i heptanen og løber igennem."
                },
                {
                    sp: "Hvorfor fordamper heptanen, mens fedtet bliver tilbage i petriskålen?",
                    valg: [
                        "Heptan har et meget lavere kogepunkt end fedtstof",
                        "Heptan er tungere end fedtstof",
                        "Fedtet reagerer med glasset",
                        "Heptan er polært"
                    ],
                    rigtig: 0,
                    forklaring: "Heptan koger ved 98 °C. Fedtstofmolekylerne er meget større og tiltrækker hinanden kraftigere, så de fordamper ikke ved den temperatur."
                },
                {
                    sp: "Hvorfor vejes den tomme petriskål, før filtratet hældes i?",
                    valg: [
                        "Så massen af fedtet kan findes som forskellen mellem to vejninger",
                        "Så vægten kan nulstilles",
                        "For at se, om skålen er ren",
                        "Fordi skålen bliver lettere af at blive varmet op"
                    ],
                    rigtig: 0,
                    forklaring: "Massen af fedtet er massen af petriskålen med fedt minus massen af den tomme petriskål."
                },
                {
                    sp: "5,00 g chips giver 1,60 g fedt. Hvad er fedtindholdet?",
                    valg: ["32 %", "1,6 %", "3,1 %", "0,32 %"],
                    rigtig: 0,
                    forklaring: "Fedtindholdet er 1,60 g / 5,00 g · 100 % = 32 %."
                },
                {
                    sp: "Resultatet er lidt lavere end varedeklarationen. Hvad er en sandsynlig grund?",
                    valg: [
                        "Noget af opløsningen med fedt blev i filteret og chipsresterne",
                        "Heptanen var ikke fordampet helt, da petriskålen blev vejet",
                        "Chipsene indeholdt salt",
                        "Den tomme petriskål blev vejet først"
                    ],
                    rigtig: 0,
                    forklaring: "Filtrerpapiret og chipsresterne holder på lidt af opløsningen. Skylles filteret med lidt mere heptan, kommer mere af fedtet med. Rester af heptan ville give et for højt resultat."
                },
                {
                    sp: "Hvorfor inddampes heptanen på en varmeplade og ikke over bunsenbrænderen, selv om begge står i stinkskabet?",
                    valg: [
                        "Heptandampe er brandfarlige og kan antændes af en åben flamme",
                        "En bunsenbrænder er ikke varm nok",
                        "Varmepladen får fedtet til at fordampe",
                        "Udsugningen fjerner al brandfare"
                    ],
                    rigtig: 0,
                    forklaring: "Heptan er meget brandfarligt. Dampene kan antændes af en flamme, også i et stinkskab. Udsugningen fjerner dampene, men ikke brandfaren."
                },
                {
                    sp: "Hvilken del af et fedtstofmolekyle gør det upolært?",
                    valg: [
                        "De lange kæder af C og H i fedtsyrerne",
                        "Glyceroldelen",
                        "Oxygenatomerne",
                        "Saltet i chipsene"
                    ],
                    rigtig: 0,
                    forklaring: "Et fedtstof er opbygget af glycerol og tre fedtsyrer. Fedtsyrernes lange kulbrintekæder er upolære og udgør langt det meste af molekylet."
                }
            ]
        },

        /* ----- Tegneserien (../../laboratoriet/js/tegneserie.js) -----------
           Den gamle sc6.9 havde ingen tegneserie, men iagttagelser, der var
           fejlkilder: krummer, der sprang ud af morteren, delvist knuste
           chips, en blanding filtreret, foer den var roert faerdig, og vaade
           chipsrester i filteret. De er forlaegget (som i sc2.6), og ruderne
           er tegnet af det, eleven gjorde (js/serie.js): vejningen,
           knusningen, oploesningsmidlet, roeringen, den tomme petriskaal,
           filtreringen, skylningen, inddampningen og petriskaalen med
           resten - roed, naar noget gik galt - én roed rude for hvert uheld,
           beregningen paa en tavle og skemaet. {m} er en masse, {k} og {p}
           procent og {x} gram. */
        "serie": {
            titel: "Tegneserien",
            laast: "Tegneserien låses op, når fedtindholdet er beregnet.",
            klar: "Sådan gik forsøget. Ruderne er tegnet af dine egne vejninger og af det, der skete på bordet.",

            ruder: {
                vejning: "Chipsene afvejes i en vejebåd: m(chips) = {m} g.",
                knus: "Chipsene knuses i morteren. Så bliver overfladen større, og fedtet kommer hurtigere ud.",
                heptan: "Heptan hældes over chipsene i bægerglasset i stinkskabet.",
                begge: "Heptan og vand hældes over chipsene. De blander sig ikke, og fedtet opløses kun i heptanen.",
                roerHeptan: "Der røres, til heptanen har trukket fedtet ud af chipsene. Fedtet er upolært og opløses i heptanen; stivelsen bliver tilbage.",
                roerVand: "Der røres. Vandet opløser saltet i chipsene, men ikke fedtet.",
                skaal: "Den tomme petriskål vejes: m(tom petriskål) = {m} g.",
                filtrerHeptan: "Blandingen filtreres. Chipsresterne bliver i filteret, og opløsningen af fedt i heptan løber ned i petriskålen.",
                filtrerVand: "Blandingen filtreres. Chipsresterne bliver i filteret, og saltvandet løber ned i petriskålen.",
                skyl: "Filteret skylles med lidt mere af opløsningsmidlet, så det, filteret holdt tilbage, også kommer med.",
                inddampHeptan: "Filtratet inddampes på varmepladen. Heptanen koger ved 98 °C og fordamper, og fedtet bliver tilbage i petriskålen.",
                inddampVand: "Filtratet inddampes på varmepladen. Vandet fordamper, og saltet bliver tilbage i petriskålen.",
                inddampHeptanB: "Filtratet inddampes over bunsenbrænderen. Heptanen koger ved 98 °C og fordamper, og fedtet bliver tilbage i petriskålen.",
                inddampVandB: "Filtratet inddampes over bunsenbrænderen. Vandet fordamper, og saltet bliver tilbage i petriskålen.",
                restFedt: "Petriskålen med fedtet vejes: m(petriskål med rest) = {m} g.",
                restSalt: "Petriskålen med saltet vejes: m(petriskål med rest) = {m} g.",
                passer: "Resultatet ligger tæt på varedeklarationen: 34 g fedt pr. 100 g chips.",
                under: "Resultatet er lavere end varedeklarationen. Noget af fedtet kom ikke med i petriskålen.",
                over: "Resultatet er højere end varedeklarationen.",
                intet: "Næsten intet fedt. Det, der ligger i petriskålen, er saltet fra chipsene."
            },

            /* Oploesningsmidlet, som baegerglasset havde det */
            midler: { heptan: "Heptan", vand: "Vand", begge: "Heptan og vand", ingen: "Intet" },

            /* Det, der staar i selve ruderne */
            etiketter: {
                fedt: "fedt i heptan",
                salt: "Na⁺ + Cl⁻",
                mFedt: "m(fedt) = {r} g − {s} g = {f} g",
                procent: "{f} g / {m} g · 100 % = {p} %",
                dit: "Dit resultat",
                deklaration: "Posen",
                soejle: "{p} %"
            },

            /* De roede ruder: den gamle sc6.9's iagttagelser, regnet af det,
               der ER - i baegerglasset, da chipsene kom i, i tragten, da den
               begyndte at dryppe, og i tragten, da petriskaalen kom paa
               varmepladen */
            fejl: {
                halvknust: "Chipsene var kun delvist knust: {k} % var knust, da de kom i bægerglasset. Hele stykker giver fedtet langsomt fra sig.",
                uknust: "Chipsene kom i bægerglasset uden at være knust. Hele chips giver fedtet langsomt fra sig.",
                vand: "Vand hældes over chipsene. Fedtet er upolært og opløses ikke i vand, så det bliver i chipsene. Kun saltet opløses.",
                kortRoer: "Blandingen blev filtreret, før den var rørt færdig: {p} % af chipsene havde ikke givet deres fedt fra sig.",
                kortRoerVand: "Blandingen blev filtreret, før den var rørt færdig: {p} % af chipsene havde ikke givet deres salt fra sig.",
                vaad: "Chipsresterne i filteret var stadig våde af opløsning med fedt, da petriskålen blev taget væk: {p} % af fedtet kom ikke med. Filteret kan skylles med lidt mere heptan.",
                dryppede: "Petriskålen blev taget væk, før filteret var færdigt med at dryppe: {p} % af fedtet kom ikke med.",
                ufiltreret: "Der kom chipsrester med i petriskålen. De vejes med, så resultatet bliver for højt.",
                /* K9's tredje session: den gamles »krummer, der sprang ud af
                   morteren« - regnet af massen, der kom i baegerglasset */
                krummer: "Der sprang krummer ud af morteren: {x} g af chipsene kom ikke med i bægerglasset, og fedtet i dem heller ikke."
            },

            /* Uheldene. {glas} er genstandens titel; tragten har sine egne */
            uheld: {
                spildFilter: "Uheld: der stod ingen petriskål under tragten, og filtratet dryppede ned på stativets fod.",
                spild: "Uheld: det løb ud af {glas} og ned på bordet.",
                overloeb: "Uheld: {glas} løb over.",
                rystet: "Uheld: {glas} blev rystet så voldsomt, at noget af indholdet skvulpede ud.",
                vaeltet: "Uheld: {glas} væltede, og indholdet løb ud.",
                knust: "Uheld: {glas} gik i stykker.",
                /* K9's tredje session */
                brand: "Uheld: heptandampene over {glas} blev antændt af brænderens flamme.",
                varmt: "Uheld: {glas} var for varm at tage i."
            },
            /* F41: kun hvis han faktisk greb ind, var det ham */
            oprydning: {
                laerer: "Kemichael så det og tørrede op.",
                laererKnust: "Kemichael fejede skårene op.",
                elev: "Du tørrede selv op.",
                ingen: "Ingen tørrede op.",
                /* K9's tredje session: det, der ikke var en oprydning */
                brand: "Kemichael kastede et brandtæppe over og tog brænderen med sig.",
                varmt: "Glas husker varme længe."
            },

            /* Skemaet: dette forsoegs tal */
            skema: {
                titel: "Resultatskemaet.",
                hoved: ["", "Dit forsøg"],
                midl: "Opløsningsmiddel",
                mChips: "m(chips)",
                mSkaal: "m(tom petriskål)",
                mRest: "m(petriskål med rest)",
                mFedt: "m(fedt)",
                procent: "Fedtindhold",
                note: "Varedeklarationen på posen siger 34 g fedt pr. 100 g chips.",
                /* K9's tredje session: de tidligere forsoeg ved siden af */
                tidligere: "Forsøg {n}"
            },

            /* Rudernes tekst for skaermlaesere */
            alt: {
                vejning: "Vægten med vejebåden og chipsene",
                knus: "Pistillen i morteren med de knuste chips",
                midl: "Flasken hælder over chipsene i bægerglasset",
                roer: "Glasstaven i bægerglasset med chipsene",
                skaal: "Den tomme petriskål på vægten",
                filtrer: "Tragten i sit stativ, og filtratet, der drypper ned i petriskålen",
                skyl: "Flasken hælder over filteret i tragten",
                inddamp: "Petriskålen på varmepladen, og dampen fra den",
                rest: "Petriskålen med resten på vægten",
                beregning: "Mellemregningerne og fedtindholdet som søjler",
                uheld: "Uheldet med {glas}"
            }
        },

        /* ----- Kemichaels replikker i dette forsoeg (M18) ------------------
           Samme kategorier som de faelles puljer i proevebord/js/laerer.js;
           staar de her, bruger han dem i stedet. Den gamle sc6.9's
           paaskeaeg og bemaerkninger er K9's tredje session. */
        "kemichael": {
            prik1: [
                "Ja? Chipsene vejer ikke sig selv.",
                "Jeg er ikke en morter.",
                "Klik på pistillen i stedet."
            ],
            prik2: [
                "Knus chipsene. Ikke mig.",
                "Heptan trækker fedtet ud. Prik trækker ingenting ud.",
                "Morteren er derovre."
            ],
            prik3: [
                "Tre gange. Pistillen går også tre gange rundt — men i morteren.",
                "Fedt i heptan, chips i morteren — og hold så op med at prikke.",
                "Varmepladen venter. Jeg venter ikke."
            ],
            prik4: [
                "Nej. Og petriskålen er stadig ikke vejet.",
                "Færdig. Der er nok, der trækkes ud herinde.",
                "Så er det nok. Gå hen til vægten."
            ],
            gaaUd: [
                "Jeg går. Sluk varmepladen, når du er færdig.",
                "Farvel. Heptanen damper af sig selv. Med varme.",
                "Jeg er ved forberedelsen. Der er ingen chips derinde."
            ],
            ros: [
                "Fedt.",
                "Tæt på varedeklarationen. Det er en ekstraktion.",
                "Fint. Og du kan forklare, hvorfor vand ikke virker."
            ],
            uheld: [
                "Heptan på bordet. Den fordamper, men dampen brænder.",
                "Tør op. Og hold skålen under tragten.",
                "Det var vand. Det gik godt."
            ],
            advarsel: [
                "Heptan er brandfarligt. Ingen flammer.",
                "Heptan i stinkskabet, og låget på igen.",
                "Varmepladen, ikke en brænder. Heptandampe brænder."
            ],
            stilstand: [
                "Ca. 5 g. Ikke hele posen.",
                "Knuste chips giver fedtet fra sig hurtigere.",
                "Petriskålen skal vejes, før der kommer noget i den.",
                "Et klik på uret, så går inddampningen hurtigere."
            ],
            /* K9's tredje session: den gamle sc6.9's paaskeaeg. knust_heptan
               og knust_skaal er ord til netop den genstand (laerer.js), og
               de kommer i raekkefoelge: foerste, anden og saa den sidste */
            knust_heptan: [
                "Nu lugter hele lokalet af tankstation.",
                "Igen? Jeg begynder at tro, det er en hobby.",
                "Heptan er ikke en jonglørkugle."
            ],
            knust_skaal: [
                "Pistillen i morteren. Ikke i petriskålen.",
                "To petriskåle. Jeg fører regnskab.",
                "Endnu en petriskål. Regnskabet vokser."
            ],
            varmt: [
                "Glas husker varme længe. Fingre gør også.",
                "Vent, til den er kølet af. Eller klik på uret."
            ],
            brand: [
                "Heptan og åben ild? Heller ikke i et stinkskab."
            ]
        },

        /* ----- K9's tredje session: den gamle sc6.9's bemaerkninger og
           paaskeaeg (js/forloeb.js, bemaerk). Hver er én udloeser, der
           spoerger om en tilstand - morterens krummer, flasken i haanden,
           den toerre skaal - og ordene staar her. salt er tre, én af dem
           vaelges. */
        "sig-amok": "Det er en morter. Ikke et trommesæt.",
        "sig-amok2": "Chipsene har ikke gjort dig noget.",
        "sig-amok3": "Imponerende. Nu er der chips på hele bordet.",
        "pistil-skaal": "Pistillen gled ud af hånden og knuste petriskålen.",
        "sig-nySkaal": ["Den nye petriskål vejer ikke det samme som den gamle.", "Vej den, før der kommer noget i den."],
        "sig-vandAdvarsel": "Jeg håber ikke, at du har tænkt dig at hælde det i bægerglasset.",
        "sig-vandAlligevel": "Nå. Så blev det alligevel vand.",
        "sig-salt": [
            "Tillykke. Du har udvundet salt af chips med havsalt.",
            "Salt? Det har vi også i kantinen.",
            "Stadig intet fedt. Men sikke noget salt."
        ],
        "sig-fedt": "Fedt.",
        "sig-braendt": ["Petriskålen er brændt, og brænderen er væk.", "Start forfra. Heptanen inddampes på varmepladen."],

        /* Resultaterne af flere forsoeg ved siden af hinanden (js/maaling.js,
           K9's tredje session): de bliver staaende efter Start forfra */
        "resultater": {
            titel: "Dine forsøg",
            raekke: "Forsøg {n}: {midl}, {p} %",
            brand: "Forsøg {n}: {midl}, brand — intet resultat",
            ryd: "Ryd listen",
            midler: { heptan: "heptan", vand: "vand", begge: "heptan og vand", ingen: "intet opløsningsmiddel" }
        },

        /* ----- Rundvisningen (js/tur.js) --------------------------------- */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Vægten, chipsposen, morteren og pistillen til venstre, og bægerglasset, filteret, bunsenbrænderen, varmepladen og de to flasker i stinkskabet. Træk det, der skal bruges, derhen, hvor det skal bruges — eller klik på det og så på målet." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Klik på et glas for at se, hvad der er i det, og hvor meget det vejer." },
            { sel: "#forloeb-kort", titel: "Forløbet", tekst: "Trinnene får flueben, når bordet ser rigtigt ud. Hint viser, hvad du skal gøre, og markerer det, det handler om." },
            { sel: "#beregning-kort", titel: "Beregning", tekst: "De tre vejninger skrives i skemaet. Til sidst beregner du fedtindholdet trin for trin med knappen Lav beregningen." },
            { sel: "#tilquiz", titel: "Quizzen", tekst: "Ti spørgsmål om det, du lige har set. Quizkortet kommer af sig selv, når fedtindholdet er fundet i et forsøg med heptan — men knappen her fører dig derhen når som helst. Svarene blandes hver gang, og begrundelsen kommer, også når du svarer rigtigt." },
            { sel: "#serieknap", titel: "Tegneserien", tekst: "Hele forsøget i ruder, når fedtindholdet er beregnet. Knappen står med en hængelås, indtil den er låst op. Ruderne er tegnet af dine egne vejninger og af det, der skete på bordet — også efter at petriskålen er tømt. Tasten G åbner og lukker den." },
            { sel: "#top-ligning", titel: "Processen", tekst: "Fedtet i chipsene opløses i heptan. Teorien ligger under knappen Teori, eller tasten T." },
            { sel: "#noterknap", titel: "Noter", tekst: "Uheld og det, Kemichael har sagt, står her. Dine egne noter står under Mine noter." },
            { sel: "#foldknap", titel: "Panelet", tekst: "Knappen folder panelet til højre væk, så laboratoriet fylder hele vinduet, og frem igen. Tasten P gør det samme." },
            { sel: "#tavsknap", titel: "Kemichael", tekst: "Taler han for meget, kan han få en mundkurv her eller med tasten L. Så kommer han kun, når der skal ryddes op; det, han ellers ville have sagt, står nederst på scenen og under Noter." }
        ]
    };

    /* ----- Beregningen trin for trin (js/beregning.js) ---------------------
       De faelles ord er titreringernes (kemiol_faelles/js/faellestekst.js) */
    NK.TEKST.regn = NK.flet({}, {
        regn: {
            lav: "Lav beregningen", se: "Se beregningen", tom: "Skriv svaret som et tal.",
            vent: "Beregningen kan laves, når de tre målinger står i skemaet.",
            talFejl: "Tallet for {navn} passer ikke med det, der står ovenfor.",
            overskrifter: { e: "Trin for trin" },
            navne: { mf: "massen af fedtet", mc: "massen af chipsene", mr: "massen af petriskålen med rest" },
            opgaver: {
                mfedt: { spm: "Trin 1: Hvor mange gram fedt kom der ud af chipsene?", info: "Petriskålen er vejet tom og igen med resten fra filtratet.", eks: "fx 2,15 g",
                         fejl: "Massen af fedtet er forskellen mellem de to vejninger af petriskålen.", rest: "Det er massen af petriskålen med rest. Træk massen af den tomme petriskål fra." },
                pct: { spm: "Trin 2: Hvor mange procent af chipsene er fedt?", hint: "Massen af fedtet divideres med massen af chipsene." }
            }
        }
    }).regn;
}());
