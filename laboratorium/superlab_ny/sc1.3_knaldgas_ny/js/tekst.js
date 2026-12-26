/* =====================================================================
   tekst.js - al prosa i sc1.3

   Ét sted for hvert ord, eleven laeser: titlen, introen, teorien,
   trinnenes tekster og hints, Kemichaels replikker, maalingernes ord og
   rundvisningens stop. Noeglerne er id'er i index.html; side.js skriver
   dem ind ved start. Teorien og introen er den gamle sc1.3's, skrevet om
   til motorens betjening (klik paa flaskerne, traek glasset - eller klik
   paa det og saa paa maalet) og til mL i stedet for streger.

   Quizzen (K7's anden session) er den gamles fem spoergsmaal, skrevet om
   fra streger til mL, og fem nye om det, den nye viser, og den gamle
   ikke gjorde: gas over vand, luften, der loeber ind, dihydrogen og luft
   som knaldgas, lige store rumfang og duggen. Den gamle sc1.3 havde ingen
   tegneserie; ruderne (js/serie.js) er forsoegets egne iagttagelser, og
   ordene staar her under "serie".
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.TEKST = {
        /* ----- Toplinjen ----------------------------------------------- */
        "titel": "Knaldgas",
        "top-ligning": "2 H₂(g) + O₂(g) → 2 H₂O(g)",

        /* ----- Introen -------------------------------------------------- */
        "intro-titel": "Knaldgas",
        "intro-formaal":
            "Dihydrogen og dioxygen reagerer og danner vand. Forsøget undersøger, hvilket " +
            "blandingsforhold der giver det kraftigste knald.",
        "intro-trin": [
            "Måleglasset står på hovedet i karret, fyldt med vand. Klik på en trykflaske: hvert klik giver 10 mL gas, der bobler op i glasset og skubber vandet ud.",
            "Fyld glasset helt med gas — seks portioner, 60 mL i alt — i den blanding af H₂ og O₂, du vil prøve.",
            "Hold glasset ind i flammen: træk det derhen, eller klik på det og så på brænderen. Lydstyrken kommer i grafen.",
            "Sæt glasset tilbage i karret, så det fyldes med vand igen, og prøv den næste blanding — alle syv fra 0 : 60 til 60 : 0.",
            "Sluk brænderen, når du er færdig."
        ],
        "intro-uheld":
            "Forkerte handlinger afvises ikke. Løfter du glasset op af karret, før det er fuldt, løber " +
            "vandet ud, og der kommer luft ind — så tæller blandingen ikke. Løber vandet ud over " +
            "flammen, slukker det den. Kemichael rydder op.",

        /* ----- Panelet --------------------------------------------------- */
        "glas-tom-start":
            "Klik på måleglasset for at se, hvor meget gas der er i det. Gassen kommer fra trykflaskerne: klik på dem.",
        "tilskuere-tekst": "Vis tilskuerioner",

        /* ----- Teoriboksen ----------------------------------------------- */
        "teori-titel": "Knaldgas",
        "teori-indhold": [
            { overskrift: "Reaktionen" },
            "Dihydrogen og dioxygen reagerer og danner vand:",
            { ligning: "2 H₂(g) + O₂(g) → 2 H₂O(g)" },
            "Vandet dannes som damp i den varme flamme og sætter sig som dug på indersiden af glasset, " +
            "når det køler af.",
            { overskrift: "Forholdet 2 : 1" },
            "Koefficienterne viser, at hvert O₂-molekyle reagerer med to H₂-molekyler. Lige store rumfang " +
            "gas indeholder lige mange molekyler ved samme tryk og temperatur. Forholdet gælder derfor " +
            "også for rumfang: 40 mL H₂ reagerer med 20 mL O₂.",
            { overskrift: "Knaldet" },
            "Reaktionen er exoterm. Når blandingen antændes, frigives energien på en brøkdel af et " +
            "sekund. Gassen opvarmes og udvider sig pludseligt, og det høres som et knald. Er der " +
            "overskud af den ene gas, reagerer der mindre, og knaldet bliver svagere. Rent H₂ og rent " +
            "O₂ knalder slet ikke.",
            { overskrift: "Gas over vand" },
            "Gassen opsamles i et måleglas, der står på hovedet i et kar med vand. Gassen stiger op i " +
            "glasset og skubber vandet ud, så man kan aflæse, hvor meget gas der er. Glasset skal være " +
            "helt fyldt med gas, før det løftes op: ellers løber vandet ud, og der kommer luft ind. " +
            "Luft er 21 % O₂, og blandingen er ikke længere den, man ville prøve."
        ],

        /* ----- Forloebets trin -------------------------------------------- */
        trin: {
            fyld: {
                kort: "Fyld måleglasset med gas",
                tekst: "Klik på trykflaskerne, til måleglasset er fyldt med gas: seks portioner à 10 mL i den blanding, du vil prøve.",
                hint: "Hvert klik på en flaske giver 10 mL gas, der bobler op i glasset og skubber vandet ud. Seks klik fylder det. " +
                      "Prøv fx 4 portioner H₂ og 2 portioner O₂.",
                /* Én linje: naar eleven er hurtig, er glasset allerede i flammen,
                   foer en anden linje ville komme */
                sig: ["Glasset er fuldt: 60 mL gas. Nu skal det ind i flammen."]
            },
            antaend: {
                kort: "Antænd blandingen",
                tekst: "Hold måleglasset ind i flammen: træk det derhen, eller klik på det og så på brænderen.",
                hint: "Glassets åbning skal ned i flammen. Glasset skal være helt fyldt med gas — ellers løber vandet ud, og der kommer luft ind.",
                sig: ["Den første blanding er målt.", "Lydstyrken står i grafen under Lydstyrke."]
            },
            alle: {
                kort: "Prøv alle syv blandinger",
                tekst: "Sæt glasset tilbage i karret, fyld det med en ny blanding, og antænd den. Prøv alle syv fra 0 : 60 til 60 : 0.",
                hint: "Når glasset sættes i karret, bliver det fyldt med vand igen. Hver blanding er seks portioner i alt: " +
                      "0 H₂ og 6 O₂, 1 og 5, 2 og 4 … til 6 og 0. Grafen viser, hvilke du har prøvet.",
                sig: ["Alle syv blandinger er prøvet.", "Se på grafen: hvilken blanding knaldede kraftigst?"]
            },
            sluk: {
                kort: "Sluk brænderen",
                tekst: "Sluk brænderen, når du er færdig.",
                hint: "Klik på brænderen.",
                sig: ["Brænderen er slukket. Sådan slutter man ved bordet."]
            }
        },
        /* Det groenne flueben, og det Sikker vejledning siger (js/plan.js) */
        rigtigt: { fyld: ["Glasset er fyldt med gas", "glas"], antaend: ["Den første blanding er målt", "glas"], alle: ["Alle syv blandinger er målt", "glas"], sluk: ["Brænderen er slukket", "braender"] },
        vejled: {
            h2: "Klik her for 10 mL H₂", o2: "Klik her for 10 mL O₂", bobler: "Gassen bobler op i glasset", flamme: "Hold glasset ind i flammen", straks: "Blandingen bliver antændt", kar: "Sæt glasset her", sluk: "Klik her for at slukke", nyt: "Vent på et nyt måleglas",
            led: {
                gas: "Fyld måleglasset med {h} mL H₂ og {o} mL O₂. Hvert klik på en trykflaske giver 10 mL gas.",
                flamme: "Glasset er fyldt med gas. Træk det til brænderen, så blandingen bliver antændt.",
                nyt: "Måleglasset knækkede ved knaldet. Målingen tæller stadig. Vent, til Kemichael har stillet et nyt i karret.",
                kar: "Sæt glasset tilbage i karret. Det bliver fyldt med vand igen, så en ny blanding kan prøves."
            }
        },
        "forloeb-slut": "Alle trin er gjort. Lydstyrken for alle syv blandinger står under Lydstyrke.",

        /* ----- Kemichaels replikker (udloeserne i js/forloeb.js) ---------- */
        "sig-bobler": [
            "Det bobler. Gassen stiger op i glasset og skubber vandet ud.",
            "Så kan man se, hvor meget gas der er."
        ],
        "sig-slukket": [
            "Brænderen er slukket.",
            "Klik på den for at tænde den igen."
        ],
        /* K7, tredje session: gas i et fuldt glas anden gang (den gamle
           sc1.3's »Seks streger. Resten går til loftet.«) og paaskeaegget,
           hvor glasset knaekker ved det kraftigste knald */
        "sig-overfyldt": [
            "Seks portioner. Resten går til loftet."
        ],
        "sig-knaek": [
            "Det helt rigtige forhold. Nogle gange er det for meget for glasset.",
            "Målingen tæller. Glasset gør ikke."
        ],

        /* ----- Maalingerne (js/maaling.js) ------------------------------- */
        maaling: {
            "tom": "Ingen blandinger prøvet endnu. Fyld glasset, og hold det ind i flammen.",
            "note": "Hver søjle er en blanding: mL H₂ og mL O₂ i glasset. Lydstyrken er energien fra knaldet, i procent af det kraftigste, glasset kan give.",
            "noteFaerdig": "Alle syv blandinger er prøvet. Den kraftigste har H₂ og O₂ i forholdet 2 : 1.",
            "luft": [
                "Der var luft i glasset: vandet løb ud, da du løftede det.",
                "Den blanding tæller ikke. Fyld glasset helt i karret, før du løfter det."
            ],
            "ikkeFuld": [
                "Glasset var ikke fyldt helt med gas.",
                "Fyld det med seks portioner, før du antænder."
            ],
            "ord": [
                { fra: 0.95, tekst: "KABOOM! {blanding}: {styrke} %" },
                { fra: 0.7, tekst: "Kraftigt knald. {blanding}: {styrke} %" },
                { fra: 0.45, tekst: "Knald. {blanding}: {styrke} %" },
                { fra: 0.01, tekst: "Svagt knald. {blanding}: {styrke} %" },
                { fra: 0, tekst: "Ingen reaktion. {blanding}: {styrke} %" }
            ],
            "blanding": "{h} mL H₂ og {o} mL O₂"
        },

        /* ----- Quizzen (../../laboratoriet/js/quiz.js) ---------------------
           De fem foerste er den gamle sc1.3's, med mL i stedet for streger
           (6 streger er 60 mL). De fem sidste handler om det, forsoeget paa
           motoren viser: gassen, der skubber vandet ud, luften, der loeber
           ind, naar glasset loeftes for tidligt, dihydrogen og luft, lige
           store rumfang og duggen. Laasen staar i js/app.js: alle syv
           blandinger er proevet, som i den gamle. */
        "quiz": {
            laast: "Låses op, når alle syv blandinger er prøvet.",
            klar: "Alle syv blandinger er prøvet.",
            spoergsmaal: [
                {
                    sp: "Glasset er fyldt med 60 mL H₂ og ingen O₂. Hvad sker der, når det holdes ind i flammen?",
                    valg: [
                        "Et kraftigt knald, fordi H₂ er brandbar",
                        "Intet knald, fordi der ikke er O₂ i glasset",
                        "Der dannes vand, men uden lyd",
                        "Glasset knalder altid, uanset indholdet"
                    ],
                    rigtig: 1,
                    forklaring: "H₂ reagerer med O₂. Uden O₂ i glasset er der intet at reagere med, og der kommer ikke noget knald."
                },
                {
                    sp: "Glasset er fyldt med 60 mL O₂ og ingen H₂. Hvad sker der i flammen?",
                    valg: [
                        "Et kraftigt knald, fordi O₂ er meget reaktiv",
                        "Der dannes ozon i stedet for vand",
                        "Intet knald, fordi der ikke er H₂ at reagere med",
                        "Gassen brænder langsomt af sig selv"
                    ],
                    rigtig: 2,
                    forklaring: "O₂ brænder ikke af sig selv. Reaktionen kræver begge stoffer, og uden H₂ sker der intet."
                },
                {
                    sp: "Ved hvilken blanding bliver knaldet kraftigst?",
                    valg: [
                        "60 mL H₂ og 0 mL O₂",
                        "30 mL H₂ og 30 mL O₂",
                        "40 mL H₂ og 20 mL O₂",
                        "10 mL H₂ og 50 mL O₂"
                    ],
                    rigtig: 2,
                    forklaring: "Reaktionsskemaet 2 H₂ + O₂ → 2 H₂O giver forholdet 2 : 1. Ved 40 mL H₂ og 20 mL O₂ reagerer al gassen, og der er intet overskud."
                },
                {
                    sp: "Glasset indeholder 50 mL H₂ og 10 mL O₂. Hvad er der i glasset lige efter knaldet?",
                    valg: [
                        "Kun vanddamp",
                        "Vanddamp og overskydende H₂",
                        "Vanddamp og overskydende O₂",
                        "H₂ og O₂ i forholdet 5 : 1"
                    ],
                    rigtig: 1,
                    forklaring: "10 mL O₂ reagerer med 20 mL H₂. De sidste 30 mL H₂ har intet O₂ at reagere med og bliver tilbage."
                },
                {
                    sp: "Hvorfor lyder der et knald, når H₂ og O₂ reagerer?",
                    valg: [
                        "Reaktionen er endoterm og optager energi fra omgivelserne",
                        "Reaktionen er exoterm og frigiver energien på meget kort tid, så gassen udvider sig voldsomt",
                        "Den dannede vanddamp udsender selv lyd",
                        "Glasset slår mod brænderen"
                    ],
                    rigtig: 1,
                    forklaring: "Reaktionen er exoterm. Energien frigives på en brøkdel af et sekund, gassen opvarmes og udvider sig pludseligt, og trykbølgen høres som et knald."
                },
                {
                    sp: "Hvorfor står måleglasset på hovedet i et kar med vand?",
                    valg: [
                        "Gassen stiger op og skubber vandet ud, så man kan aflæse, hvor meget gas der er",
                        "Vandet køler gassen, så den ikke kan eksplodere",
                        "Vandet reagerer med gassen og danner knaldgas",
                        "Så H₂ kan opløses i vandet, før den antændes"
                    ],
                    rigtig: 0,
                    forklaring: "Gassen er lettere end vandet og stiger op i glasset. Den skubber vandet ned og ud af åbningen, og stregerne på glasset viser, hvor meget gas der er."
                },
                {
                    sp: "Du løfter glasset op af karret, når der kun er 30 mL gas i det. Hvad sker der?",
                    valg: [
                        "Vandet løber ud, og der kommer luft ind i stedet",
                        "Gassen løber ud, og vandet bliver i glasset",
                        "Ingenting: gassen og vandet bliver, hvor de er",
                        "Glasset fyldes med ren O₂ fra luften"
                    ],
                    rigtig: 0,
                    forklaring: "Vandet løber ud af åbningen, og luft løber ind i stedet. Luft er 21 % O₂ og 79 % N₂, så blandingen i glasset er ikke længere den, du ville prøve."
                },
                {
                    sp: "Glasset har 30 mL H₂, og resten er luft. Hvad sker der i flammen?",
                    valg: [
                        "Det knalder, fordi luften indeholder O₂",
                        "Intet knald, fordi der ikke kom O₂ fra flasken",
                        "Det knalder lige så kraftigt som 40 mL H₂ og 20 mL O₂",
                        "N₂ fra luften reagerer med H₂ og giver knaldet"
                    ],
                    rigtig: 0,
                    forklaring: "Luft er 21 % O₂, så dihydrogen og luft er også en knaldgas. Men i 30 mL luft er der kun omkring 6 mL O₂, så knaldet er svagere end med gassen fra flasken."
                },
                {
                    sp: "Hvorfor gælder forholdet 2 : 1 fra reaktionsskemaet også for rumfangene af H₂ og O₂?",
                    valg: [
                        "Lige store rumfang gas indeholder lige mange molekyler ved samme tryk og temperatur",
                        "H₂ og O₂ har samme molare masse",
                        "Alle gasser fylder lige meget pr. gram",
                        "Det gælder kun, når gasserne er blandet i vand"
                    ],
                    rigtig: 0,
                    forklaring: "Ved samme tryk og temperatur fylder et mol af enhver gas det samme. 40 mL H₂ er derfor dobbelt så mange molekyler som 20 mL O₂ — præcis det, reaktionsskemaet kræver."
                },
                {
                    sp: "Efter knaldet er der dug på indersiden af glasset. Hvad er duggen?",
                    valg: [
                        "Vand, der er dannet af H₂ og O₂",
                        "H₂, der er blevet flydende",
                        "O₂, der er blevet flydende",
                        "Sod fra brænderen"
                    ],
                    rigtig: 0,
                    forklaring: "Reaktionen danner H₂O som damp i den varme flamme. Når glasset køler af, fortættes dampen til små dråber på indersiden. 40 mL H₂ og 20 mL O₂ giver omkring 30 mg vand."
                }
            ]
        },

        /* ----- Tegneserien (../../laboratoriet/js/tegneserie.js) -----------
           Den gamle sc1.3 havde ingen tegneserie. Ruderne er forsoegets egne
           iagttagelser, tegnet af det, eleven gjorde: det foerste glas, der
           blev fyldt, det kraftigste knald og duggen bagefter, et glas med
           overskud af hver gas, de to rene gasser, en blanding med luft i,
           hvis det skete, uheldene, grafen og et resultatskema for alle syv.
           js/serie.js saetter tallene ind: {h} og {o} er mL H2 og O2,
           {styrke} lydstyrken i procent, {energi} joule, {mg} milligram
           vand, {rest} det, der er tilbage, og {luft} mL luft. I uheldene
           saetter rammen dem ind af bordets oejeblik (M40): {H2(g)} og
           {O2(g)} er mL af hver gas i knaldet, der knaekkede glasset. */
        "serie": {
            titel: "Tegneserien",
            laast: "Tegneserien låses op, når alle syv blandinger er prøvet, og brænderen er slukket.",
            klar: "Sådan gik forsøget. Ruderne er tegnet af dine egne blandinger og knald.",

            ruder: {
                fuldt: "Måleglasset stod på hovedet i karret, fyldt med vand. Gassen fra trykflaskerne boblede op gennem slangerne og skubbede vandet ud: {gasser}. Nu er glasset fuldt af gas.",
                knald: "{h} mL H₂ og {o} mL O₂ ind i flammen: KABOOM, {styrke} %. Forholdet er 2 : 1, som i reaktionsskemaet, så al gassen reagerer, og der frigives {energi} J på en brøkdel af et sekund.",
                dug: "Bagefter er der dug på indersiden af glasset: {mg} mg vand, dannet af gassen. 2 H₂ + O₂ → 2 H₂O.",
                overskud: "{h1} mL H₂ og {o1} mL O₂ giver {s1} % — og {h2} mL H₂ og {o2} mL O₂ giver {s2} %. Der reagerer lige meget, og der er {rest} mL tilbage bagefter — af hver sin gas.",
                ingen: "Rent H₂ og rent O₂ ind i flammen: intet knald, 0 % begge gange. H₂ skal have O₂ at reagere med.",
                luft: "Glasset blev løftet, før det var fuldt: vandet løb ud, og der kom {luft} mL luft ind. Det knaldede med {styrke} % — luft er 21 % O₂ — men blandingen tæller ikke.",
                graf: "Lydstyrken for alle syv blandinger. Den højeste søjle er {bedst}: forholdet 2 : 1."
            },

            /* Stykkerne, {gasser} i rude 1 bygges af */
            gas: "{v} mL {formel}",
            og: " og ",

            /* Det, der staar i selve ruderne */
            etiketter: {
                h2: "H₂",
                o2: "O₂",
                dug: "H₂O",
                knald: "{styrke} %",
                intet: "0 %",
                luft: "+ luft",
                plus: " + ",
                blanding: "{h} : {o} mL — {s} %",
                foerEfter: "{f} → {e} mL",
                foerEfterForklaring: "svag: før knaldet · fuld: tilbage bagefter"
            },

            /* Rudernes tekst for skaermlaesere */
            alt: {
                fuldt: "Slangerne fra trykflaskerne og karret med måleglasset på hovedet, fuldt af gas",
                knald: "Måleglasset i brænderens flamme: et kraftigt knald",
                dug: "Måleglasset ved flammen med dug på indersiden",
                overskud: "Søjler for H₂ og O₂ før og efter knaldet i to blandinger",
                ingen: "Måleglasset i flammen: intet sker",
                luft: "Måleglasset i flammen med luft i: et svagt knald",
                graf: "Søjlediagram: lydstyrken for de syv blandinger",
                uheld: "Uheldet med {glas}"
            },

            uheld: {
                spild:   "Uheld: {glas} blev løftet op over bordet, før det var fuldt, og vandet løb ud på bordet.",
                slukket: "Uheld: vandet fra {glas} løb ud over flammen og slukkede brænderen.",
                /* K7, tredje session: paaskeaegget */
                knust:   "Ved det kraftigste knald — {H2(g)} mL H₂ og {O2(g)} mL O₂ — knækkede {glas}. Målingen tæller stadig."
            },
            /* F41: kun hvis han faktisk greb ind, var det ham */
            oprydning: {
                laerer: "Kemichael så det og tørrede op.",
                laererSlukket: "Kemichael så det, tørrede op og tændte brænderen igen.",
                laererKnust: "Kemichael fejede skårene op og stillede et nyt glas i karret.",
                elev: "Du tørrede selv op.",
                ingen: "Ingen tørrede op."
            },

            /* Skemaet er verdens tal for de syv blandinger: lydstyrken, som
               den blev maalt, vandet, der blev dannet, og det, der var
               tilbage. Det retter ikke eleven - der er intet at aflaese
               forkert. */
            skema: {
                titel: "Resultatskemaet for de syv blandinger.",
                hoved: ["H₂ : O₂", "Lydstyrke", "Vand dannet", "Tilbage efter knaldet"],
                blanding: "{h} : {o} mL",
                procent: "{v} %",
                mg: "{v} mg",
                tilbage: "{v} mL {formel}",
                intet: "intet",
                ikke: "ikke prøvet",
                konklusion: "Det kraftigste knald er 40 mL H₂ og 20 mL O₂ — forholdet 2 : 1, som i reaktionsskemaet. Jo mere vand der dannes, jo kraftigere er knaldet, og den gas, der er for meget af, bliver tilbage.",
                konklusionUden: "Når alle syv blandinger er prøvet, kan du se, hvilket forhold der giver det kraftigste knald."
            }
        },

        /* ----- Grafen i maalingskortet (js/maaling.js, M9) ---------------- */
        graf: {
            x: "H₂ : O₂",
            xEnhed: "mL",
            y: "Lydstyrke",
            yEnhed: "%",
            navn: "Dine målinger"
        },

        /* ----- Kemichaels replikker i dette forsoeg (M18) ------------------
           Samme kategorier som de faelles puljer i proevebord/js/laerer.js;
           staar de her, bruger han dem i stedet. */
        "kemichael": {
            prik1: [
                "Ja? Glasset fylder ikke sig selv.",
                "Jeg er ikke en trykflaske.",
                "Klik på flaskerne i stedet."
            ],
            prik2: [
                "Seks portioner i glasset. Ikke seks prik på mig.",
                "Knaldet kommer fra glasset, ikke fra mig.",
                "Flammen er derovre."
            ],
            prik3: [
                "Brint, ilt og en flamme — og hold så op med at prikke.",
                "Tre gange. Det er flere, end du har antændt.",
                "Syv blandinger venter. Jeg venter ikke."
            ],
            prik4: [
                "Nej. Og glasset skal stadig i karret.",
                "Færdig. Der er knald nok i lokalet i forvejen.",
                "Så er det nok. Gå hen til flaskerne."
            ],
            gaaUd: [
                "Jeg går. Hold glasset på hovedet.",
                "Farvel. Brænderen passer sig selv. Næsten.",
                "Jeg er ved forberedelsen. Der er ingen flammer derinde."
            ],
            ros: [
                "To til en. Det er det, ligningen siger.",
                "Lige store rumfang, lige mange molekyler. Det er hele forsøget.",
                "Fint. Og du kan forklare, hvorfor rent H₂ ikke knalder."
            ],
            uheld: [
                "Vand på bordet. Derfor holder man glasset på hovedet.",
                "Tør op. Og fyld glasset helt næste gang.",
                "Det var vand. Det gik godt."
            ],
            advarsel: [
                "Brint brænder. Ingen flamme ved flasken.",
                "Hold glasset på hovedet. Brint er lettere end luft.",
                "Ilt får alt til at brænde kraftigere."
            ],
            forbi: [
                "Jeg henter en ny flaske brint. Bliv siddende.",
                "Der er ilt i kassen. Den bliver i kassen."
            ],
            stilstand: [
                "Seks portioner. Så antænder man.",
                "Glasset skal være fuldt, før det løftes.",
                "Hvilken blanding mangler du endnu?",
                "Sæt glasset i karret, så fyldes det med vand igen."
            ],
            spild: [
                "Vand på bordet. Glasset var ikke fuldt.",
                "Fyld det helt, så bliver vandet i karret."
            ],
            /* K7, tredje session: glasset knaekkede (paaskeaegget) - kun
               anden gang; foerste gang siger han det faelles */
            knust: [
                "Et glas mere. Det var det kraftigste knald igen.",
                "To til en, og så er der ikke mere glas."
            ],
            /* K7: vandet fra glasset slukkede flammen (bord.slukFlamme) */
            slukket: [
                "Vand og flammer. Gæt, hvem der vinder.",
                "Seks portioner. Så antænder man.",
                "Brænderen er ikke til at slukke med glasset."
            ]
        },

        /* ----- Rundvisningen (js/tur.js) --------------------------------- */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Klik på en trykflaske for 10 mL gas. Gassen bobler op i måleglasset, der står på hovedet i karret. Træk glasset hen til flammen — eller klik på det og så på brænderen." },
            { sel: "#glas-kort", titel: "Måleglasset", tekst: "Klik på måleglasset, og se, hvor meget H₂ og O₂ der er i det. Stregerne på glasset viser det samme." },
            { sel: "#maaling-kort", titel: "Lydstyrken", tekst: "Hver blanding, du antænder, bliver en søjle. Når alle syv er prøvet, kan du se, hvilket forhold der giver det kraftigste knald." },
            { sel: "#top-ligning", titel: "Reaktionen", tekst: "Reaktionen i glasset. Teorien ligger under knappen Teori, eller tasten T." },
            { sel: "#forloeb-kort", titel: "Forløbet", tekst: "Trinnene får flueben, når bordet ser rigtigt ud. Hint viser, hvad du skal gøre, og markerer det, det handler om." },
            { sel: "#noterknap", titel: "Noter", tekst: "Uheld og det, Kemichael har sagt, står her. Dine egne noter står under Mine noter." },
            { sel: "#foldknap", titel: "Panelet", tekst: "Knappen folder panelet til højre væk, så laboratoriet fylder hele vinduet, og frem igen. Tasten P gør det samme." },
            { sel: "#tavsknap", titel: "Kemichael", tekst: "Taler han for meget, kan han få en mundkurv her eller med tasten L. Så kommer han kun, når der skal ryddes op; det, han ellers ville have sagt, står nederst på scenen og under Noter." }
        ]
    };
}());
