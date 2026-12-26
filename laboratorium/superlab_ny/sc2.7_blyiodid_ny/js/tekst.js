/* =====================================================================
   tekst.js - al prosa i sc2.7

   Ét sted for hvert ord, eleven laeser: titlen, introen, teorien,
   trinnenes tekster og hints, beskederne om afvejningen og maalingerne,
   Kemichaels replikker og rundvisningens stop. Noeglerne er id'er i
   index.html; side.js skriver dem ind ved start. Teorien og trinnene er
   den gamle sc2.7's, skrevet om til motorens betjening (traek og slip,
   eller klik paa det, der skal bruges, og saa paa maalet).

   Reglen fra F65 gaelder: en aktuel koncentration skrives [Pb²⁺]; c(X)
   bruges kun om det, der er opløst eller staar paa flasken.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.TEKST = {
        /* ----- Toplinjen ----------------------------------------------- */
        "titel": "Opløselighed af bly(II)iodid",
        "top-ligning": "Pb²⁺(aq) + 2 I⁻(aq) ⇌ PbI₂(s)",

        /* ----- Introen -------------------------------------------------- */
        "intro-titel": "Opløselighed af bly(II)iodid",
        "intro-formaal":
            "Pb(NO₃)₂ og KI danner et gult bundfald af PbI₂. Forsøget måler, hvordan " +
            "opløseligheden af PbI₂ afhænger af temperaturen: hvor meget PbI₂ der kan være " +
            "opløst i 100 mL vand ved en given temperatur.",
        "intro-trin": [
            "Hent 100 mL vand, H₂O(l), ved hanen i måleglasset, og hæld det i bægerglasset på varmepladen.",
            "Afvej ca. 0,100 g Pb(NO₃)₂(s) på vejebåden, og hæld det i vandet. Afvej samme masse KI(s), og hæld det i.",
            "Sæt termometeret i bægerglasset. Varm op under omrøring, til det gule bundfald, PbI₂(s), er væk.",
            "Sluk for varmen og omrøringen, og notér temperaturen, når de første krystaller kommer.",
            "Tilsæt ca. 0,050 g mere af hvert stof, og mål igen, til der er tre målinger.",
            "Aflever resterne i dunken til tungmetalaffald."
        ],
        "intro-uheld":
            "Forkerte handlinger afvises ikke, bortset fra afvejningen: vejebåden hældes først i, når massen passer. " +
            "Det, der kan gå galt, går galt, og Kemichael rydder op. " +
            "Bægerglasset kan ikke tages op, så længe det er over 50 °C: et varmt glas ser ud præcis som et koldt, " +
            "og hånden rykker. Sluk for varmen, og lad det køle af.",

        /* ----- Panelet --------------------------------------------------- */
        "glas-tom-start":
            "Klik på et glas for at se rumfang, temperatur og indhold. Alt andet gør du ved at trække.",
        "tilskuere-tekst": "Vis tilskuerioner",

        /* ----- Teoriboksen ----------------------------------------------- */
        "teori-titel": "Opløselighed af bly(II)iodid",
        "teori-indhold": [
            { overskrift: "Fældning" },
            "Pb(NO₃)₂ og KI er letopløselige salte. I vandet findes ionerne Pb²⁺, NO₃⁻, K⁺ og I⁻. " +
            "Pb²⁺ og I⁻ danner det tungtopløselige salt PbI₂, der fældes som et gult bundfald:",
            { ligning: "Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)" },
            "K⁺ og NO₃⁻ er tilskuerioner.",
            { overskrift: "Samme masse" },
            "Der skal to I⁻ til hver Pb²⁺. M(Pb(NO₃)₂) = 331,2 g/mol er næsten det dobbelte af " +
            "M(KI) = 166,0 g/mol. Samme masse af de to stoffer giver derfor dobbelt så mange mol KI som Pb(NO₃)₂:",
            { ligning: "Pb(NO₃)₂ + 2 KI → PbI₂ + 2 KNO₃" },
            { overskrift: "Opløselighed og temperatur" },
            "Opløseligheden er den største masse af et stof, der kan opløses i 100 mL vand. For PbI₂ er den " +
            "0,044 g ved 0 °C, 0,069 g ved 20 °C og 0,41 g ved 100 °C. Ved opvarmning opløses bundfaldet. " +
            "Ved afkøling falder opløseligheden, og PbI₂ krystalliserer igen som glinsende, gule flager.",
            "Når de første krystaller kommer, er opløsningen netop mættet, og massen af PbI₂ pr. 100 mL er " +
            "opløseligheden ved den temperatur. Derfor giver hver måling ét punkt på opløselighedskurven.",
            { overskrift: "Beregning" },
            "Stofmængden af Pb(NO₃)₂ er n = m / M. Der dannes lige så mange mol PbI₂, og massen er " +
            "m(PbI₂) = n · 461,0 g/mol. 0,100 g Pb(NO₃)₂ giver 0,139 g PbI₂, og det er netop opløst ved ca. 52 °C.",
            { overskrift: "Sikkerhed" },
            "Pb(NO₃)₂ er giftigt, brandnærende og kan skade forplantningsevnen. Brug handsker, og undgå spild. " +
            "Resterne indeholder bly(II)ioner og afleveres som tungmetalaffald."
        ],

        /* ----- Forløbets trin -------------------------------------------- */
        trin: {
            vand: {
                kort: "100 mL vand i bægerglasset",
                tekst: "Hent 100 mL vand ved hanen i måleglasset, og hæld det i bægerglasset på varmepladen.",
                hint: "Måleglasset står tomt. Træk det hen under hanen til højre, og slip det. Skriv 100 i »Fyld op til«, " +
                      "og tryk Fyld. Træk så måleglasset hen over bægerglasset, og slip det."
            },
            pb: {
                kort: "Ca. 0,100 g Pb(NO₃)₂",
                tekst: "Afvej ca. 0,100 g Pb(NO₃)₂(s) på vejebåden, og hæld det i vandet.",
                hint: "Træk glasset med Pb(NO₃)₂ hen over vejebåden: en ren spatel tager en spatelspids på 0,04–0,06 g. " +
                      "Vægten skal vise 0,090–0,110 g. Er der for meget, tager en tom spatel lidt af igen. Træk så vejebåden hen over bægerglasset."
            },
            ki: {
                kort: "Samme masse KI",
                tekst: "Afvej samme masse KI(s), højst 0,010 g fra, og hæld det i.",
                hint: "Træk glasset med KI hen over vejebåden, til vægten viser samme masse som Pb(NO₃)₂. " +
                      "For meget tages af med en tom spatel. Hæld så vejebåden i bægerglasset."
            },
            klar: {
                kort: "Varm op, til bundfaldet er væk",
                tekst: "Sæt termometeret i bægerglasset, og varm op under omrøring, til det gule bundfald er væk.",
                hint: "Træk termometeret over i bægerglasset. Tænd for varmen (venstre knap på varmepladen) og omrøringen (højre knap). " +
                      "Hold øje med glasset og zoomboblen: opløsningen skal blive helt klar."
            },
            maal1: {
                kort: "Første måling",
                tekst: "Sluk for varmen og omrøringen, og notér temperaturen, når de første krystaller kommer.",
                hint: "Klik på de to knapper på varmepladen, så de slukker. Så snart de første gule krystaller kommer, " +
                      "trykker du på Notér temperatur (eller K)."
            },
            maal3: {
                kort: "Tre målinger",
                tekst: "Tilsæt ca. 0,050 g af hvert stof, og mål igen, til der er tre målinger.",
                hint: "Afvej ca. 0,050 g Pb(NO₃)₂ og samme masse KI, og hæld dem i. Varm op, til bundfaldet er væk, " +
                      "sluk, og notér temperaturen, når krystallerne kommer."
            },
            affald: {
                kort: "Aflever resterne",
                tekst: "Aflever resterne i dunken til tungmetalaffald.",
                hint: "Resterne indeholder bly(II)ioner. Træk bægerglasset hen over dunken til tungmetalaffald. Er glasset over 50 °C, kan det ikke tages op: sluk for varmen, og lad det køle af."
            }
        },
        /* Det groenne flueben, og det Sikker vejledning siger (js/plan.js) */
        rigtigt: { vand: ["Vandet er i bægerglasset", "baeger"], pb: ["Pb(NO₃)₂ er i bægerglasset", "baeger"], ki: ["KI er i bægerglasset", "baeger"], klar: ["Bundfaldet er opløst", "baeger"],
            maal1: ["Den første måling er noteret", "baeger"], maal3: ["Alle tre målinger er noteret", "baeger"], affald: ["Alt er afleveret", "dunk"] },
        vejled: {
            hane: "Stil måleglasset her", haeldVand: "Hæld vandet heri", pb: "Kom Pb(NO₃)₂ heri", ki: "Kom KI heri", haeld: "Hæld saltet heri", termometer: "Sæt termometeret heri",
            varme: "Klik her for at tænde varmen", roer: "Klik her for at tænde omrøringen", varmeSluk: "Klik her for at slukke varmen", roerSluk: "Klik her for at slukke omrøringen",
            oploes: "Vent, til bundfaldet er væk", krystaller: "Vent på de første gule krystaller", koel: "Vent, til glasset er under 50 °C",
            led: {
                hane: "Hent 100 mL vand. Træk måleglasset til hanen, skriv tallet i feltet, og tryk Fyld.",
                haeldVand: "Hæld vandet fra måleglasset over i bægerglasset på varmepladen.",
                haeld: "Massen passer. Hæld saltet fra vejebåden over i bægerglasset.",
                termometer: "Sæt termometeret i bægerglasset, så temperaturen kan følges.",
                varme: "Tænd for varmen og omrøringen. PbI₂ er mere opløseligt i varmt vand.",
                oploes: "Vent, til det gule bundfald af PbI₂ er opløst.",
                sluk: "Alt PbI₂ er opløst. Sluk for varmen og omrøringen, så vandet køler af.",
                krystaller: "Hold øje med glasset. Ved den temperatur, hvor de første krystaller kommer, er opløsningen netop mættet.",
                noter: "De første krystaller er kommet. Klik på knappen Notér temperatur.",
                koel: "Bægerglasset er for varmt til at tage op. Vent, til det er kølet af."
            }
        },
        "forloeb-slut": "Alle trin er gjort. Målingerne står under Målinger.",

        /* ----- Målingerne og afvejningen (js/maaling.js) ----------------- */
        maaling: {
            "tom": "Ingen målinger endnu. Notér temperaturen, når de første krystaller kommer.",
            "kolonner": ["Nr.", "Pb(NO₃)₂", "KI", "PbI₂", "Temperatur"],
            "noteret": "Måling {n}: de første krystaller kom ved {T} °C.",
            "intet-glas": "Der er intet bægerglas.",
            "intet-stof": "Der er ikke noget at måle endnu. Hæld Pb(NO₃)₂ og KI i vandet først.",
            "termometer": "Sæt termometeret i bægerglasset, så du kan aflæse temperaturen.",
            "allerede": "Den måling er noteret. Tilsæt ca. 0,050 g mere af hvert stof, og mål igen.",
            "ikke-klar": "Varm op, til bundfaldet er helt væk. Så kan du måle, når krystallerne kommer igen.",
            "ingen-krystaller": "Der er ingen krystaller endnu. Vent, til de første kommer.",
            "blandet": "Der er to stoffer på vejebåden. Hæld den i affaldet, og afvej forfra.",
            "foerst-ki": "Hæld KI i, før der kommer mere Pb(NO₃)₂.",
            "foerst-pb": "Hæld Pb(NO₃)₂ i først, og så samme masse KI."
        },

        /* ----- Grafen i målingskortet (js/maaling.js, M9) ----------------- */
        graf: {
            x: "Temperatur",
            y: "Opløselighed",
            yEnhed: "g PbI₂ pr. 100 mL",
            punkter: "Dine målinger",
            kurve: "Tabelværdier",
            note: "Hvert punkt er en måling: temperaturen, og hvor meget PbI₂ der er i 100 mL. Kurven med tabelværdierne kommer, når du har tre målinger.",
            noteFaerdig: "Den stiplede kurve er tabelværdierne. Jo tættere dine punkter ligger på den, jo bedre passer dine målinger."
        },

        /* ----- Quizzen ---------------------------------------------------
           Rammen staar i ../../laboratoriet/js/quiz.js; her staar kun
           spoergsmaalene. Fire svar hver, blandet ved hvert forsoeg, saa
           »rigtig« er nummeret her i listen og ikke paa skaermen.
           Forklaringen vises ogsaa ved rigtigt svar - det er dér, der
           bliver lært noget. Spoergsmaalene er den gamle sc2.7's. */
        "quiz": {
            laast: "Låses op, når der er tre målinger.",
            klar: "Tre målinger er noteret.",
            spoergsmaal: [
                {
                    sp: "Hvilket stof er det gule bundfald?",
                    valg: ["PbI₂", "KNO₃", "Pb(NO₃)₂", "KI"],
                    rigtig: 0,
                    forklaring: "Pb²⁺ og I⁻ danner det tungtopløselige salt PbI₂. KNO₃ er letopløseligt og bliver i opløsningen."
                },
                {
                    sp: "Hvilket reaktionsskema beskriver fældningen?",
                    valg: [
                        "Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)",
                        "Pb²⁺(aq) + I⁻(aq) → PbI(s)",
                        "Pb⁺(aq) + I⁻(aq) → PbI(s)",
                        "K⁺(aq) + NO₃⁻(aq) → KNO₃(s)"
                    ],
                    rigtig: 0,
                    forklaring: "Pb²⁺ har to positive ladninger, og I⁻ har én negativ. Der skal to I⁻ til hver Pb²⁺, før PbI₂ er neutral."
                },
                {
                    sp: "Hvilke ioner er tilskuerioner?",
                    valg: ["K⁺ og NO₃⁻", "Pb²⁺ og I⁻", "K⁺ og I⁻", "Pb²⁺ og NO₃⁻"],
                    rigtig: 0,
                    forklaring: "K⁺ og NO₃⁻ er i opløsningen både før og efter fældningen. De deltager ikke i reaktionen."
                },
                {
                    sp: "Hvorfor forsvinder bundfaldet, når vandet varmes op?",
                    valg: [
                        "Opløseligheden af PbI₂ stiger med temperaturen",
                        "PbI₂ fordamper",
                        "PbI₂ reagerer med vandet og bliver til et nyt stof",
                        "Omrøringen knuser krystallerne, så de ikke kan ses"
                    ],
                    rigtig: 0,
                    forklaring: "I varmt vand kan der opløses mere PbI₂. Ved en bestemt temperatur er der plads til det hele, og ionerne er frie i opløsningen igen."
                },
                {
                    sp: "Hvad er de glinsende krystaller, der kommer ved afkøling?",
                    valg: [
                        "PbI₂, der krystalliserer, fordi opløseligheden falder",
                        "Is, der dannes i det kolde vand",
                        "KNO₃, der fældes ud",
                        "Urenheder fra bægerglasset"
                    ],
                    rigtig: 0,
                    forklaring: "Når temperaturen falder, kan der ikke længere være så meget PbI₂ opløst. Ionerne samles igen til krystaller af PbI₂."
                },
                {
                    sp: "Hvorfor afvejes samme masse Pb(NO₃)₂ og KI?",
                    valg: [
                        "M(Pb(NO₃)₂) er næsten det dobbelte af M(KI), så der bliver dobbelt så mange mol KI",
                        "Fordi massen er bevaret i en kemisk reaktion",
                        "Fordi de to stoffer har samme molare masse",
                        "Fordi der så dannes mest KNO₃"
                    ],
                    rigtig: 0,
                    forklaring: "Reaktionen kræver 2 mol KI pr. mol Pb(NO₃)₂. M(Pb(NO₃)₂) = 331,2 g/mol og M(KI) = 166,0 g/mol, så samme masse giver netop dobbelt så mange mol KI."
                },
                {
                    sp: "Der bruges 0,100 g Pb(NO₃)₂ og 0,100 g KI. Hvor meget PbI₂ kan der højst dannes? M(PbI₂) = 461,0 g/mol.",
                    valg: ["0,139 g", "0,100 g", "0,200 g", "0,278 g"],
                    rigtig: 0,
                    forklaring: "n(Pb(NO₃)₂) = 0,100 g / 331,2 g/mol = 0,302 mmol. Der dannes 0,302 mmol PbI₂, og 0,302 mmol · 461,0 g/mol = 0,139 g."
                },
                {
                    sp: "Der er 0,139 g PbI₂ i 100 mL vand. Ved afkøling kommer de første krystaller ved 52 °C. Hvad fortæller det?",
                    valg: [
                        "Opløseligheden af PbI₂ ved 52 °C er ca. 0,139 g pr. 100 mL",
                        "PbI₂ smelter ved 52 °C",
                        "Ved 52 °C kan der ikke opløses PbI₂",
                        "Opløseligheden er 0,139 g pr. 100 mL ved alle temperaturer"
                    ],
                    rigtig: 0,
                    forklaring: "Når de første krystaller kommer, er opløsningen netop mættet med 0,139 g PbI₂. Det er ét punkt på opløselighedskurven."
                },
                {
                    sp: "Opløseligheden af PbI₂ er 0,069 g pr. 100 mL ved 20 °C. Er PbI₂ tungtopløseligt?",
                    valg: [
                        "Ja, det er under 1 g pr. 100 mL",
                        "Nej, fordi det kan opløses i varmt vand",
                        "Nej, fordi der opløses lidt",
                        "Ja, fordi det er gult"
                    ],
                    rigtig: 0,
                    forklaring: "Grænsen er 1 g pr. 100 mL. PbI₂ ligger langt under, selv om opløseligheden stiger meget, når vandet varmes op."
                },
                {
                    sp: "Hvor skal resterne fra forsøget hen?",
                    valg: [
                        "I beholderen til tungmetalaffald",
                        "I vasken med rigeligt vand",
                        "I beholderen til organisk affald",
                        "I skraldespanden"
                    ],
                    rigtig: 0,
                    forklaring: "Resterne indeholder bly(II)ioner, som er giftige og skadelige for miljøet. Det afleveres som tungmetalaffald."
                }
            ]
        },

        /* ----- Kemichaels eget katalog i sc2.7 (M18) ----------------------
           Hans faelles puljer staar i ../../kemichael/kemichael.js. Her
           staar de vendinger, der kun giver mening i DETTE forsoeg: bly,
           vægten, varmepladen og de krystaller, man venter paa. side.js
           giver dem videre til NK.Kemichael.katalog, og han blander dem
           ind i de faelles, saa han lyder som sig selv - her.
           Kategorier: prik1-4 (klik paa ham), gaaUd, ros, uheld, advarsel,
           forbi, stilstand og uheldenes egne (spild, rystet, vaeltet,
           overloeb, varmt, knust). */
        "kemichael": {
            prik1: [
                "Ja? Krystallerne kommer ikke hurtigere af det.",
                "Jeg står og venter på et bundfald. Det gør du også.",
                "Vægten viser tre decimaler. Jeg viser én."
            ],
            prik2: [
                "Du kan prikke, eller du kan veje 0,050 g af. Det ene rykker forsøget.",
                "Termometeret er mere interessant end mig.",
                "Jeg er ikke en varmeplade. Jeg bliver ikke varmere af det."
            ],
            prik3: [
                "Bly(II)ioner, handsker, og hold så op med at prikke.",
                "Tre gange. Det er flere end dine målinger.",
                "Se på glasset i stedet. Der sker faktisk noget."
            ],
            prik4: [
                "Nej. Og resterne skal stadig i dunken.",
                "Færdig. Bly er tungt nok i forvejen.",
                "Så er det nok. Gå hen til vægten."
            ],
            gaaUd: [
                "Jeg går. Husk, at resterne er tungmetalaffald.",
                "Farvel. Bundfaldet venter ikke på mig.",
                "Jeg er ved forberedelsen. Der er også bly derinde."
            ],
            ros: [
                "Tre punkter på en opløselighedskurve. Dem har du lavet selv.",
                "Den temperatur er dit eget tal. Det er sådan, en tabel bliver til.",
                "Fint. Og du kan se, hvorfor bundfaldet kom igen."
            ],
            uheld: [
                "Bly(II)ioner på bordet. Derfor køkkenrulle, og derfor handsker.",
                "Tør op, og vask hænder. I den rækkefølge.",
                "Det er ikke vand. Det er bly(II)ioner i vand."
            ],
            advarsel: [
                "Pb(NO₃)₂ er giftigt. Det står på etiketten og på plakaten.",
                "Vej af på vejebåden. Ikke i glasset.",
                "Samme masse af hvert stof. Ikke samme stofmængde."
            ],
            forbi: [
                "Jeg henter mere kaliumiodid. Det bruger vi hurtigere end blyet.",
                "Der er bly i kassen. Bliv siddende."
            ],
            stilstand: [
                "Køler det af? Krystallerne kommer, når de kommer.",
                "Bundfaldet forsvinder ikke af sig selv. Der skal varme til.",
                "Sidder termometeret i glasset?",
                "Har du husket omrøreren? Den gør arbejdet."
            ],
            spild: [
                "Bly(II)ioner på bordet. Det er ikke en pyt. Det er affald.",
                "Hold glasset ned, mens du hælder. Så bliver det i glasset."
            ],
            vaeltet: [
                "Glasset står bedst, når det står."
            ],
            varmt: [
                "Det stod på en varmeplade for et øjeblik siden. Det husker det.",
                "Bly(II)ioner og kogende vand. To ting, man ikke fanger med hænderne.",
                "Termometeret sidder i glasset. Det er ikke pynt."
            ],
            knust: [
                "Glas og bly(II)ioner. To ting, der ikke skal ligge på gulvet."
            ]
        },

        /* ----- Kemichaels replikker (udløserne i js/forloeb.js) ------------ */
        "sig-for-meget": [
            "Det koger, og der er stadig bundfald.",
            "Så er der mere stof, end 100 mL vand kan opløse. Start forfra, og brug mindre."
        ],
        /* F91: alle masser må hældes i. Er der væsentligt mere af det ene
           salt end det andet, siger han det i stedet - for så står der en
           overskudsion i glasset, og den holder på sin modpart. */
        "sig-mest-ki": [
            "Der er meget mere KI i glasset end Pb(NO₃)₂.",
            "Det overskydende iodid holder på bly(II)ionerne. Så er det ikke det rene PbI₂, du måler opløseligheden af."
        ],
        "sig-mest-pb": [
            "Der er meget mere Pb(NO₃)₂ i glasset end KI.",
            "De overskydende bly(II)ioner holder på iodidionerne. Så er det ikke det rene PbI₂, du måler opløseligheden af."
        ],
        "sig-tre-rigtige": [
            "Tre målinger, og de ligger alle på kurven.",
            "Det er sådan, en tabel over opløselighed bliver til."
        ],
        /* Tre målinger, hvor mindst én er mere end 6 °C ved siden af. Den
           gamle sc2.7 sagde det samme: der er stadig noget at læse af. */
        "sig-tre-skaeve": [
            "Tre målinger. Sammenlign dem med kurven.",
            "Et punkt, der ligger ved siden af, er også et resultat. Spørgsmålet er hvorfor."
        ],

        /* ----- Tegneserien -----------------------------------------------
           Rammen staar i ../../laboratoriet/js/tegneserie.js, og hvilke
           ruder sc2.7 har, staar i js/serie.js. Her staar kun ordene.
           Tuborgklammerne byttes ud med elevens egne tal. */
        "serie": {
            titel: "Tegneserien",
            laast: "Tegneserien låses op, når de tre målinger er noteret og resterne afleveret.",
            klar: "Sådan gik forsøget. Ruderne er tegnet af dine egne tal.",

            ruder: {
                vand: "100 mL vand i bægerglasset på varmepladen. Vandet er klart og farveløst.",
                afvejning: "Der blev afvejet {pb} g Pb(NO₃)₂ og {ki} g KI. Samme masse giver dobbelt så mange mol KI som Pb(NO₃)₂ — og fældningen skal netop have to I⁻ til hver Pb²⁺.",
                bundfald: "Da KI kom i, dannedes der straks et gult bundfald: Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s). K⁺ og NO₃⁻ blev i opløsningen som tilskuerioner.",
                varm: "Ved opvarmning under omrøring forsvandt bundfaldet. Ved {T} blev opløsningen klar: så meget PbI₂ kan der være opløst i 100 mL vand så varmt.",
                regn: "Måling {nr}: ved afkøling kom de første glinsende, gule krystaller ved {T}. Glasset indeholdt {m} g PbI₂, og det er opløseligheden ved netop den temperatur.",
                koger: "Vandet kogte, men bundfaldet forsvandt ikke. Der var mere stof, end 100 mL vand kan opløse ved 100 °C.",
                affald: "Resterne blev afleveret i dunken til tungmetalaffald. De indeholder bly(II)ioner og må ikke i vasken.",
                graf: "Dine tre målinger tegnet op mod tabelværdierne. Opløseligheden af PbI₂ stiger kraftigt med temperaturen — derfor forsvinder bundfaldet ved opvarmning og kommer igen ved afkøling."
            },

            uheld: {
                spild:    "Uheld: {glas} skvulpede ud på bordet.",
                rystet:   "Uheld: {glas} blev rystet så voldsomt, at en tiendedel af indholdet røg ud på bordet.",
                overloeb: "Uheld: {glas} løb over.",
                knust:    "Uheld: {glas} gik i stykker.",
                vaeltet:  "Uheld: {glas} væltede.",
                /* K3: uheldet med det varme glas fik ogsaa sin egen rude i
                   den gamle sc2.7 */
                varmt:    "Uheld: {glas} blev taget op, mens det var over 50 °C. Hånden rykkede, og der skvulpede lidt ud."
            },
            /* F41: kun hvis han faktisk greb ind, var det ham */
            oprydning: {
                laerer: "Kemichael så det og tørrede op.",
                laererKnust: "Kemichael så det og fejede skårene op.",
                elev: "Du tørrede selv op.",
                ingen: "Ingen tørrede op."
            },

            /* F40: skemaet gentager det, eleven noterede, og siger, hvad
               verden sagde. Det retter ikke målingen. */
            skema: {
                titel: "Resultatskemaet: masserne er i alt i 100 mL vand, og temperaturen er den, der blev noteret, da de første krystaller kom.",
                hoved: ["Måling", "Pb(NO₃)₂", "KI", "PbI₂", "Du noterede", "Mættet ved"],
                konklusion: "De tre punkter ligger på opløselighedskurven for PbI₂.",
                konklusionAfvig: "Nogle punkter ligger langt fra kurven. Temperaturen skal noteres, lige når de første krystaller kommer."
            }
        },

        /* ----- Rundvisningen (js/tur.js) --------------------------------- */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Træk det, der skal bruges, hen over det, det skal bruges på, og slip. Eller klik på det og så på målet. Vandet hentes ved hanen i højre side: stil måleglasset under tuden, og fyld op til det rumfang, du skriver. Vægten viser tre decimaler, og varmepladen har en knap til varmen og en til omrøringen." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Klik på et glas, og se rumfang, temperatur og indhold. Partiklerne ses i zoomboblen i laboratoriets venstre hjørne." },
            { sel: "#top-ligning", titel: "Fældningen", tekst: "Reaktionen, det hele handler om. Teorien ligger under knappen Teori, eller tasten T." },
            { sel: "#forloeb-kort", titel: "Forløbet", tekst: "Trinnene får flueben, når bordet ser rigtigt ud. Hint viser, hvad du skal gøre, og markerer det, det handler om." },
            { sel: "#maaleknap", titel: "Notér temperatur", tekst: "Tryk her (eller K), så snart de første krystaller kommer, når opløsningen køler af. Termometeret skal sidde i bægerglasset." },
            { sel: "#maaling-kort", titel: "Målingerne", tekst: "Hver måling står her med masserne, den masse PbI₂ der kan dannes, og temperaturen. Grafen viser målingerne, og når du har tre, kommer kurven med tabelværdierne." },
            { sel: "#noterknap", titel: "Noter", tekst: "Uheld og det, Kemichael har sagt, står her. Dine egne noter står under Mine noter." },
            { sel: "#tilquiz", titel: "Quizzen", tekst: "Ti spørgsmål om det, du lige har set. Quizkortet kommer af sig selv, når du har tre målinger — men knappen her fører dig derhen når som helst. Svarene blandes hver gang, og begrundelsen kommer, også når du svarer rigtigt." },
            { sel: "#serieknap", titel: "Tegneserien", tekst: "Hele forsøget i ruder, når resterne er afleveret. Knappen står med en hængelås, indtil den er låst op. Ruderne er tegnet af dine egne målinger — også efter at glasset er tømt. Tasten G åbner og lukker den." },
            { sel: "#foldknap", titel: "Panelet", tekst: "Knappen folder panelet til højre væk, så laboratoriet fylder hele vinduet, og frem igen. Tasten P gør det samme." },
            { sel: "#tavsknap", titel: "Kemichael", tekst: "Taler han for meget, kan han få en mundkurv her eller med tasten L. Så kommer han kun, når der skal ryddes op; det, han ellers ville have sagt, står nederst på scenen og under Noter." }
        ]
    };
}());
