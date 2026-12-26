/* =====================================================================
   tekst.js - al prosa i sc8.6

   Ét sted for hvert ord, eleven laeser: titlen, introen, teorien,
   trinnenes tekster og hints, Kemichaels replikker, aflaesningens ord,
   beregningens hint og guiden, quizzen og tegneseriens ord (K8's anden
   session) og rundvisningens stop. Noeglerne er id'er
   i index.html; side.js skriver dem ind ved start. Teorien, introen og
   hintene til beregningen er den gamle sc8.6's, skrevet om til motorens
   betjening (traek - eller klik paa det, der skal bruges, og saa paa
   maalet) og til en buret, der staar i sit eget stativ.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    NK.TEKST = {
        /* ----- Toplinjen ----------------------------------------------- */
        "titel": "Jern i ståluld",
        /* Uden tilstandsformer, som sb2.4's og sc6.8's og den gamles teori:
           med dem og tegneserieknappen var der ikke plads til titlen ved
           1366 x 768, og ved 1280 x 720 gik knapperne ud over kanten.
           Teorien har den fulde. */
        "top-ligning": "MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O",

        /* ----- Introen -------------------------------------------------- */
        "intro-titel": "Jern i ståluld",
        "intro-formaal":
            "Forsøget bestemmer, hvor mange procent jern der er i ståluld, ved en titrering med " +
            "kaliumpermanganat.",
        "intro-trin": [
            "Afvej ca. 0,1 g ståluld, og opløs den i syre på varmepladen.",
            "Fyld buretten med KMnO₄, og tap af, til menisken står på 0.",
            "Titrer, til opløsningen er svagt og blivende lyserød, og aflæs buretten igen.",
            "Beregn jernindholdet."
        ],
        "intro-uheld":
            "Alt kan prøves, også det forkerte. Kemichael rydder op og kommenterer, men forsøget kan " +
            "altid fortsætte — og jernindholdet regnes af dine egne tal, så det, der gik galt, kan ses i resultatet.",

        /* ----- Panelet --------------------------------------------------- */
        "glas-tom-start":
            "Klik på et glas for at se, hvad der er i det. Klik på buretten, så viser zoomboblen skalaen ved menisken.",
        "tilskuere-tekst": "Vis tilskuerioner",

        /* ----- Teoriboksen ----------------------------------------------- */
        "teori-titel": "Jern i ståluld",
        "teori-indhold": [
            { overskrift: "Opløsning" },
            "Jernet i stålulden oxideres af syren. Der dannes jern(II)ioner og dihydrogen, som ses som bobler. " +
            "I kold syre går det meget langsomt; på varmepladen er stålulden opløst på et halvt minut.",
            { ligning: "Fe(s) + 2 H⁺(aq) → Fe²⁺(aq) + H₂(g)" },
            "Stålulden er ikke rent jern. Det, der ikke er jern, bliver liggende som små sorte fnug.",
            { overskrift: "Titrering" },
            "Fe²⁺ titreres med kaliumpermanganat. Den lilla MnO₄⁻ reduceres til den næsten farveløse Mn²⁺. " +
            "Så længe der er Fe²⁺ i kolben, forsvinder farven fra hver dråbe. Når al Fe²⁺ er brugt, farver den " +
            "næste dråbe opløsningen svagt og blivende lyserød.",
            { ligning: "MnO₄⁻(aq) + 5 Fe²⁺(aq) + 8 H⁺(aq) → Mn²⁺(aq) + 5 Fe³⁺(aq) + 4 H₂O(l)" },
            { overskrift: "Beregning" },
            { ligning: "n(Fe²⁺) = 5 · c(KMnO₄) · V(KMnO₄)" },
            { ligning: "jernindhold = n(Fe²⁺) · M(Fe) / m(ståluld) · 100 %" },
            "V er forskellen mellem slutaflæsningen og startaflæsningen, regnet i liter. M(Fe) = 55,85 g/mol.",
            { overskrift: "Sikkerhed" },
            "Svovlsyre og saltsyre irriterer hud og øjne. Kaliumpermanganat er oxiderende og giver brune pletter. " +
            "Brug briller, og tør spild op med det samme."
        ],

        /* ----- Knapperne ved buretten ------------------------------------ */
        "buret-note": "Klik på hanen på buretten for at åbne og lukke den. Klik på buretten, så viser zoomboblen skalaen ved menisken.",

        /* ----- Forloebets trin -------------------------------------------- */
        trin: {
            afvej: {
                kort: "Afvej ca. 0,1 g ståluld",
                tekst: "Afvej ca. 0,1 g ståluld i vejebåden, og hæld den i kolben i stinkskabet.",
                hint: "Træk glasset med ståluld hen over vejebåden på vægten: en ren spatel tager en tot ad gangen. " +
                      "Når vægten viser ca. 0,100 g, trækkes vejebåden hen over kolben.",
                sig: ["Massen står i skemaet under Beregning."]
            },
            syre: {
                kort: "Tilsæt syre",
                tekst: "Hæld syre i kolben: træk en af de to syreflasker hen over den.",
                hint: "Syreflaskerne står på hylden i stinkskabet. En hældning er 50 mL."
            },
            oploes: {
                kort: "Opløs stålulden",
                tekst: "Stil kolben på varmepladen, og tænd den. Vent, til stålulden er væk, og der ikke kommer flere bobler.",
                hint: "Klik på varmepladen for at tænde den. I kold syre opløses stålulden meget langsomt.",
                sig: ["Stålulden er opløst.", "De sorte fnug er det, der ikke var jern."]
            },
            fyld: {
                kort: "Fyld buretten med KMnO₄",
                tekst: "Træk flasken med kaliumpermanganat hen over tragten på buretten.",
                hint: "Buretten fyldes, til menisken står lidt over nulstregen. Klik på buretten for at se skalaen i zoomboblen."
            },
            nul: {
                kort: "Tap af til 0 mL",
                tekst: "Klik på hanen på buretten, og klik igen, når menisken står på 0 i zoomboblen.",
                hint: "Affaldsbægeret under buretten tager det, der tappes af. Hanen løber langsomt, indtil buretten er aflæst. " +
                      "Lidt under 0 er også i orden."
            },
            start: {
                kort: "Aflæs V(start)",
                tekst: "Klik på knappen Aflæs, eller tryk A. Aflæsningen skrives i skemaet.",
                hint: "Hanen skal være lukket, og menisken må ikke stå over nulstregen."
            },
            under: {
                kort: "Stil kolben under buretten",
                tekst: "Træk kolben hen på flisen under buretten.",
                hint: "Affaldsbægeret bliver sat til side. Du kan også klikke på kolben og så på buretten."
            },
            titrer: {
                kort: "Titrer til en svag, blivende lyserød farve",
                tekst: "Åbn hanen, og ryst kolben. Giv de sidste dråber én ad gangen med knappen Dråbe.",
                hint: "Vælg Hane: Hurtig i starten, og luk hanen i god tid. Klik på kolben, og hold R nede (eller knappen " +
                      "Ryst glasset) for at blande. Farven skal holde med lukket hane.",
                sig: ["Svagt lyserødt, og det bliver.", "Aflæs buretten."]
            },
            slut: {
                kort: "Aflæs V(slut)",
                tekst: "Klik på knappen Aflæs, eller tryk A. Aflæsningen skrives i skemaet.",
                hint: "Buretten kan aflæses igen, så længe jernindholdet ikke er beregnet."
            },
            beregn: {
                kort: "Beregn jernindholdet",
                tekst: "Klik på knappen Lav beregningen, og beregn jernindholdet i procent.",
                hint: "Knappen Lav beregningen står her i vejledningen og på kortet Beregning. Tallene står i skemaet.",
                sig: ["Jernindholdet er beregnet."]
            }
        },
        /* Det groenne flueben, og det Sikker vejledning siger (js/plan.js) */
        rigtigt: { afvej: ["Stålulden er i kolben", "kolbe"], syre: ["Svovlsyren er i kolben", "kolbe"], oploes: ["Jernet er opløst", "kolbe"], fyld: ["Buretten er fyldt", "buret"], nul: ["Buretten er klar", "buret"],
            start: ["V(start) er aflæst", "buret"], under: ["Kolben står rigtigt", "kolbe"], titrer: ["Titreringen er færdig", "kolbe"], slut: ["V(slut) er aflæst", "buret"], beregn: ["Jernindholdet er rigtigt", ""] },
        vejled: {
            staaluld: "Kom ståluld heri", haeld: "Hæld stålulden heri", syre: "Hæld svovlsyre heri", plade: "Stil kolben her", taend: "Klik her for at tænde", sluk: "Klik her for at slukke", oploes: "Vent, til stålulden er opløst",
            fyld: "Fyld buretten her", hane: "Klik på hanen for at åbne den", nul: "Klik igen, når menisken står på 0", luk: "Klik her for at lukke hanen", under: "Stil kolben her",
            titrer: "Klik på hanen for at titrere", titrerLuk: "Klik for at lukke, når farven bliver hængende",
            led: {
                haeld: "Massen passer. Hæld stålulden i kolben i stinkskabet.",
                syre: "Hæld 50 mL svovlsyre i kolben. Syren omdanner jern til jern(II)ioner, som kan titreres.",
                sluk: "Stålulden er opløst. Sluk varmepladen."
            }
        },
        skala: { navne: ["Før", "Omslaget", "For langt"], nu: ["Titrér videre. Permanganationerne bliver stadig brugt op.", "Svagt lyserød. Luk hanen, og se, om farven bliver.", "Farven er for kraftig. Der er tilsat for meget KMnO₄."] },
        "forloeb-slut": "Alle trin er gjort. Resultatet står i skemaet under Beregning.",

        /* ----- Kemichaels replikker (udloeserne i js/forloeb.js) ---------- */
        /* Den gamle sc8.6's »glemtStart«: han skriver aflaesningen op for
           eleven - én gang */
        "sig-glemtStart": [
            "Startaflæsningen? Jeg skrev den op. Denne gang."
        ],
        "sig-overNul": [
            "Buretten stod over nulstregen.",
            "Jeg skrev 0,00. Så passer startaflæsningen ikke."
        ],

        /* K8's tredje session: den gamle sc8.6's bemaerkninger om fejl
           (BEMAERK i dens js/laerer.js), ordret, hvor det kunne lade sig
           goere. Han lader fejlen ske og siger det; kan den ikke goeres god
           igen, faar han et vink om Start forfra med (den gamles tre
           vendinger om Nyt forsoeg, én til hver). Udloeserne staar i
           js/forloeb.js. */
        "sig-lidtStaal": ["Ca. 0,1 g, stod der. Det der er et fnug."],
        "sig-megetStaal": ["Ca. 0,1 g. Det der er en hel pude."],
        "sig-toSyrer": ["Svovlsyre og saltsyre i samme kolbe. Modigt.", "Knappen Start forfra sidder øverst."],
        "sig-kmno4Kolbe": ["Permanganat hører til i buretten. Ikke i kolben.", "Et nyt forsøg er en mulighed."],
        "sig-ingenSyre": ["Uden syre er der intet opløst jern at titrere.", "Du kan også fortsætte. Det bliver spændende."],
        "sig-uoploest": ["Stålulden er ikke opløst. Det jern tæller ikke med."],
        "sig-affaldTaelt": ["Efter aflæsningen tæller hver dråbe. Også i affaldet."],
        "sig-genfyldt": ["Buretten er fyldt op efter aflæsningen. Nu passer tallene ikke."],
        "sig-toemt": ["Kolben er tømt. Så er det forfra med stålulden."],
        /* Og paaskeaeggene, der er ord: syren over vaegten, langt forbi
           endepunktet, over 100 % og et godt resultat med svovlsyre */
        "sig-vaegt": ["Vægten er ikke et bægerglas.", "Syren skal i kolben."],
        "sig-aubergine": ["Svagt lyserød. Ikke aubergine."],
        "sig-over100": ["Over 100 % jern. Det er noget af en ståluld."],
        "sig-lavt": ["Hvor blev resten af jernet af?"],
        "sig-nulProcent": ["Næsten 0 % jern. Så er det vist ikke ståluld."],
        "sig-negativ": ["Negativt jernindhold. Det har jeg ikke set før."],
        "sig-rustfrit": ["Rustfrit."],

        /* ----- Aflaesningen og vejningen (js/maaling.js) ------------------ */
        maaling: {
            "tom": "Buretten er tom. Fyld den fra flasken med KMnO₄.",
            "over": "Menisken står over nulstregen. Tap lidt af først.",
            "aaben": "Luk hanen, før du aflæser buretten.",
            "beregnet": "Jernindholdet er beregnet. Start forfra for et nyt forsøg.",
            "start": "V(start) = {V} mL. Den står i skemaet.",
            "slut": "V(slut) = {V} mL. Den står i skemaet.",
            "masse": "{m} g ståluld i kolben. Massen står i skemaet.",
            "fart": { langsom: "Hanen løber langsomt.", hurtig: "Hanen løber hurtigt." }
        },

        /* ----- Beregningen (js/maaling.js, js/beregning.js) ----------------
           Den gamle sc8.6's hint, ordret - fejltypen afgoer, hvilket */
        beregning: {
            navn: { mStaal: "m(ståluld)", vStart: "V(start)", vSlut: "V(slut)", procent: "jernindhold" },
            tom: "Skriv jernindholdet som et tal.",
            broek: "Tallet er en brøkdel. Jernindholdet skal angives i procent.",
            gram: "Det er massen af jernet. Hvor mange procent er det af stålulden?",
            slut: "Brug det forbrugte volumen: slutaflæsningen minus startaflæsningen.",
            fem: "Husk forholdet i reaktionsskemaet: hver MnO₄⁻ reagerer med 5 Fe²⁺.",
            femDiv: "Der er 5 Fe²⁺ for hver MnO₄⁻. Stofmængden af Fe²⁺ er derfor større end stofmængden af MnO₄⁻.",
            ml: "Volumen skal regnes i liter, når koncentrationen er i M (mol/L).",
            omvendt: "Du har divideret den forkerte vej. Jernet er en del af stålulden.",
            hint: [
                "Find først stofmængden af MnO₄⁻ ud fra koncentrationen og det forbrugte volumen.",
                "Jernindhold = 5 · c · V · M(Fe) / m(ståluld) · 100 %."
            ]
        },

        /* ----- Quizzen (../../laboratoriet/js/quiz.js) ---------------------
           Den gamle sc8.6's ti spoergsmaal, ordret. Laasen staar i
           js/app.js: jernindholdet er beregnet i et forsoeg med svovlsyre,
           som i den gamle (flaget »svovl«, js/forloeb.js). */
        "quiz": {
            laast: "Låses op, når du har fundet jernindholdet i et forsøg med svovlsyre.",
            klar: "Jernindholdet er fundet i et forsøg med svovlsyre.",
            spoergsmaal: [
                {
                    sp: "Hvad sker der med jernet, når stålulden opløses i syren?",
                    valg: [
                        "Fe oxideres til Fe²⁺, og H⁺ reduceres til H₂",
                        "Fe reduceres til Fe²⁺, og H⁺ oxideres til H₂",
                        "Fe opløses som atomer uden at reagere",
                        "Fe oxideres direkte til Fe³⁺ af syren"
                    ],
                    rigtig: 0,
                    forklaring: "Hvert Fe-atom afgiver to elektroner og bliver til Fe²⁺. To H⁺ optager elektronerne og bliver til H₂, som ses som bobler."
                },
                {
                    sp: "Hvorfor opløses stålulden i svovlsyre og ikke i saltsyre?",
                    valg: [
                        "MnO₄⁻ kan også oxidere Cl⁻, så der bruges for meget KMnO₄",
                        "Saltsyre kan ikke opløse jern",
                        "Svovlsyre farver opløsningen lyserød ved endepunktet",
                        "Saltsyre fordamper under titreringen"
                    ],
                    rigtig: 0,
                    forklaring: "Permanganat oxiderer chloridioner til dichlor. Så bruges der mere KMnO₄, end jernet alene kræver, og resultatet bliver for højt. Sulfationen oxideres ikke."
                },
                {
                    sp: "Hvordan ses endepunktet i titreringen?",
                    valg: [
                        "Opløsningen får en svag, blivende lyserød farve",
                        "Opløsningen bliver helt farveløs",
                        "Der dannes bobler i kolben",
                        "Opløsningen bliver grøn"
                    ],
                    rigtig: 0,
                    forklaring: "Så længe der er Fe²⁺, reduceres den lilla MnO₄⁻ til den næsten farveløse Mn²⁺. Når Fe²⁺ er brugt op, bliver MnO₄⁻ i opløsningen og farver den."
                },
                {
                    sp: "Hvorfor skal der ikke bruges en indikator i titreringen?",
                    valg: [
                        "Permanganationen er selv stærkt farvet",
                        "Fe³⁺ er lyserød",
                        "Svovlsyren virker som indikator",
                        "Mn²⁺ er stærkt lilla"
                    ],
                    rigtig: 0,
                    forklaring: "MnO₄⁻ er intenst lilla, mens Mn²⁺ er næsten farveløs. Titranten virker derfor selv som indikator."
                },
                {
                    sp: "Hvad er oxidationstallet for Mn i MnO₄⁻?",
                    valg: ["+7", "+2", "+4", "−1"],
                    rigtig: 0,
                    forklaring: "O har oxidationstallet −2. Fire O giver −8, og ionens ladning er −1, så Mn har oxidationstallet +7."
                },
                {
                    sp: "Hvorfor reagerer én MnO₄⁻ med netop fem Fe²⁺?",
                    valg: [
                        "Mn optager 5 elektroner, og hver Fe²⁺ afgiver 1 elektron",
                        "Der er 5 gange så meget jern som permanganat i kolben",
                        "MnO₄⁻ indeholder 5 atomer",
                        "Fe²⁺ afgiver 5 elektroner, og Mn optager 1 elektron"
                    ],
                    rigtig: 0,
                    forklaring: "Mn går fra +7 til +2 og optager 5 elektroner. Fe går fra +2 til +3 og afgiver 1 elektron. Der skal afgives lige så mange elektroner, som der optages."
                },
                {
                    sp: "Der bruges 20,00 mL 0,0200 M KMnO₄. Hvad er stofmængden af Fe²⁺?",
                    valg: ["2,00·10⁻³ mol", "4,00·10⁻⁴ mol", "8,00·10⁻⁵ mol", "2,00 mol"],
                    rigtig: 0,
                    forklaring: "n(MnO₄⁻) = 0,0200 M · 0,02000 L = 4,00·10⁻⁴ mol. n(Fe²⁺) = 5 · 4,00·10⁻⁴ mol = 2,00·10⁻³ mol."
                },
                {
                    sp: "Titreringen fortsættes, til opløsningen er kraftigt lilla. Hvordan påvirker det resultatet?",
                    valg: [
                        "Jernindholdet bliver for højt",
                        "Jernindholdet bliver for lavt",
                        "Det påvirker ikke resultatet",
                        "Jernindholdet kan ikke beregnes"
                    ],
                    rigtig: 0,
                    forklaring: "Der er aflæst et større volumen KMnO₄, end jernet kræver. Beregningen giver derfor mere jern, end der var."
                },
                {
                    sp: "Der var stadig ståluld i kolben, da titreringen begyndte. Hvordan påvirker det resultatet?",
                    valg: [
                        "Jernindholdet bliver for lavt",
                        "Jernindholdet bliver for højt",
                        "Det påvirker ikke resultatet",
                        "Opløsningen bliver lilla med det samme"
                    ],
                    rigtig: 0,
                    forklaring: "Kun Fe²⁺ i opløsningen reagerer med MnO₄⁻. Jern, der ikke er opløst, bliver ikke talt med."
                },
                {
                    sp: "Hvorfor aflæses buretten både før og efter titreringen?",
                    valg: [
                        "Det forbrugte volumen er forskellen mellem de to aflæsninger",
                        "For at kontrollere, at buretten er ren",
                        "Fordi koncentrationen ændrer sig undervejs",
                        "For at se, om der er luftbobler i spidsen"
                    ],
                    rigtig: 0,
                    forklaring: "Buretten står sjældent præcis på 0,00 mL, når titreringen begynder. Forbruget er slutaflæsningen minus startaflæsningen."
                }
            ]
        },

        /* ----- Tegneserien (../../laboratoriet/js/tegneserie.js) -----------
           Den gamle sc8.6's ruder, tegnet af det, eleven gjorde (js/serie.js):
           vejningen, syren, opleesningen, V(start), titreringen og V(slut),
           én roed rude for hver fejl og hvert uheld, beregningen paa en tavle
           og skemaet. Fejlene regnes af kolben ved V(slut). {m} er massen,
           {v} en aflaesning, {syre} syren og {x} mL. */
        "serie": {
            titel: "Tegneserien",
            laast: "Tegneserien låses op, når jernindholdet er beregnet.",
            klar: "Sådan gik forsøget. Ruderne er tegnet af dine egne målinger og aflæsninger.",

            ruder: {
                vejning: "Stålulden afvejes i en vejebåd: m = {m} g.",
                syre: "{syre} hældes over stålulden i kolben.",
                oploes: "På varmepladen oxideres jernet af syren: Fe(s) + 2 H⁺(aq) → Fe²⁺(aq) + H₂(g). Boblerne er H₂.",
                oploesKold: "Jernet oxideres af syren: Fe(s) + 2 H⁺(aq) → Fe²⁺(aq) + H₂(g). Boblerne er H₂. I kold syre går det langsomt.",
                start: "Buretten fyldes med 0,0200 M KMnO₄ og tappes af til nulstregen: V(start) = {v} mL.",
                titrer: "Hver dråbe MnO₄⁻ reagerer straks med Fe²⁺, så den lilla farve forsvinder: MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O.",
                slutLyserod: "Når al Fe²⁺ er brugt, bliver den næste dråbe ikke omsat, og opløsningen bliver svagt lyserød. V(slut) = {v} mL.",
                slut: "Buretten aflæses igen: V(slut) = {v} mL.",
                over: "Resultatet er over 100 %. Der er brugt mere KMnO₄, end jernet kan forklare.",
                under: "Resultatet er lavere end de 98,5 %, som ståluld typisk indeholder.",
                passer: "Resultatet passer med, at ståluld er næsten rent jern."
            },

            /* Syren, som kolben havde den */
            syrer: { svovlsyre: "Svovlsyre", saltsyre: "Saltsyre", begge: "Svovlsyre og saltsyre", ingen: "Ingen syre" },

            /* Det, der staar i selve ruderne */
            etiketter: {
                h2: "H₂",
                cl2: "Cl₂",
                toSyrer: "H₂SO₄ + HCl",
                vStart: "V(start)",
                vSlut: "V(slut)",
                V: "V = {v} mL",
                nMn: "n(MnO₄⁻) = {n} mol",
                nFe: "n(Fe²⁺) = 5 · n(MnO₄⁻) = {n} mol",
                mFe: "m(Fe) = {m} g",
                dit: "Dit resultat",
                typisk: "Ståluld",
                procent: "{v} %"
            },

            /* De roede ruder for fejlene (den gamle sc8.6's ord) */
            fejl: {
                lidt: "Kun {m} g ståluld. Et lille forbrug af KMnO₄ giver en større relativ usikkerhed.",
                meget: "Hele {m} g ståluld. Titreringen kræver meget KMnO₄, og buretten kan løbe tør.",
                glemtStart: "Buretten blev ikke aflæst, før titreringen begyndte. Kemichael skrev V(start) = {v} mL op.",
                overNul: "Titreringen begyndte, mens menisken stod over nulstregen. V(start) blev skrevet som 0,00 mL, så resultatet bliver for lavt.",
                toSyrer: "Både svovlsyre og saltsyre kom i kolben. Chloridet fra saltsyren bruger også KMnO₄, så resultatet bliver for højt.",
                saltsyre: "Stålulden blev opløst i saltsyre. MnO₄⁻ oxiderer også Cl⁻ til Cl₂, så der bruges mere KMnO₄, end jernet kræver, og resultatet bliver for højt.",
                falmer: "Den lyserøde farve forsvandt igen. Chlorid bruger langsomt overskuddet af MnO₄⁻.",
                uoploest: "Der var stadig ståluld i kolben ved endepunktet. Det uopløste jern blev ikke titreret, så resultatet bliver for lavt.",
                ikkeLyserod: "Buretten blev aflæst, før opløsningen var lyserød. Titreringen var ikke færdig, så resultatet bliver for lavt.",
                lilla: "Opløsningen var kraftigt lilla ved aflæsningen. Der er tilsat for meget KMnO₄, så resultatet bliver for højt.",
                kmno4Kolbe: "KMnO₄ blev hældt direkte i kolben. Det reagerede med jernet uden at blive målt, så resultatet bliver for lavt.",
                genfyldt: "Buretten blev fyldt op efter startaflæsningen. Aflæsningerne passer ikke længere til forbruget, så resultatet bliver for lavt.",
                foerStart: "Der er {x} mL mere KMnO₄ i kolben, end aflæsningerne viser. Det kom i, før buretten blev aflæst, og tæller ikke med i forbruget, så resultatet bliver for lavt.",
                vaek: "Efter startaflæsningen løb {x} mL KMnO₄ et andet sted hen end i kolben. Det tæller med i forbruget, så resultatet bliver for højt."
            },

            /* Uheldene. {glas} er genstandens titel; buretten har sine egne */
            uheld: {
                spildBuret: "Uheld: hanen var åben uden noget under buretten, og KMnO₄ løb ud på flisen.",
                overloebBuret: "Uheld: buretten blev fyldt, mens den var fuld, og løb over.",
                spild: "Uheld: det løb ud af {glas} og ned på bordet.",
                overloeb: "Uheld: {glas} løb over.",
                rystet: "Uheld: {glas} blev rystet så voldsomt, at noget af opløsningen skvulpede ud.",
                vaeltet: "Uheld: {glas} væltede, og indholdet løb ud.",
                knust: "Uheld: {glas} gik i stykker."
            },
            /* F41: kun hvis han faktisk greb ind, var det ham */
            oprydning: {
                laerer: "Kemichael så det og tørrede op.",
                laererKnust: "Kemichael fejede skårene op.",
                elev: "Du tørrede selv op.",
                ingen: "Ingen tørrede op."
            },

            /* Skemaet: dette forsoegs tal */
            skema: {
                titel: "Resultatskemaet.",
                hoved: ["", "Dit forsøg"],
                syre: "Syre",
                m: "m(ståluld)",
                c: "c(KMnO₄)",
                cVaerdi: "0,0200 M",
                v0: "V(start)",
                v1: "V(slut)",
                V: "V(KMnO₄)",
                procent: "Jernindhold",
                note: "Ståluld indeholder typisk 98,5 % jern."
            },

            /* Rudernes tekst for skaermlaesere */
            alt: {
                vejning: "Vægten med vejebåden og stålulden",
                syre: "Syren hældes over stålulden i kolben",
                oploes: "Kolben med ståluld i syre, og bobler af dihydrogen",
                start: "Buretten tappet af til nulstregen, og skalaen tæt på",
                titrer: "Dråber fra buretten ned i kolben",
                slut: "Kolben under buretten ved endepunktet, og skalaen tæt på",
                beregning: "Mellemregningerne og jernindholdet som søjler",
                fejl: "Kolben under buretten ved slutaflæsningen",
                uheld: "Uheldet med {glas}"
            }
        },

        /* ----- Kemichaels replikker i dette forsoeg (M18) ------------------
           Samme kategorier som de faelles puljer i proevebord/js/laerer.js;
           staar de her, bruger han dem i stedet. */
        "kemichael": {
            prik1: [
                "Ja? Buretten aflæser ikke sig selv.",
                "Jeg er ikke en titrerkolbe.",
                "Klik på hanen i stedet."
            ],
            prik2: [
                "Dråbe for dråbe. Ikke prik for prik.",
                "Svagt lyserød er målet. Ikke mig.",
                "Buretten er derovre."
            ],
            prik3: [
                "Tre gange. Det er flere, end der skal dråber til i sidste ende.",
                "Permanganat i buretten, jern i kolben — og hold så op med at prikke.",
                "Jernet venter. Jeg venter ikke."
            ],
            prik4: [
                "Nej. Og menisken står stadig, hvor den står.",
                "Færdig. Der er nok, der oxideres herinde.",
                "Så er det nok. Gå hen til buretten."
            ],
            gaaUd: [
                "Jeg går. Luk hanen, når du er færdig.",
                "Farvel. Stålulden opløser sig selv. Med varme.",
                "Jeg er ved forberedelsen. Der er ingen permanganat derinde."
            ],
            ros: [
                "Svagt lyserødt. Det er et endepunkt.",
                "Fem jern(II) pr. permanganat. Det er hele beregningen.",
                "Fint. Og du kan forklare, hvorfor man ikke bruger saltsyre."
            ],
            uheld: [
                "Permanganat på bordet. Det giver brune pletter.",
                "Tør op. Og hold hanen lukket, når der ikke står noget under den.",
                "Det var syre. Det gik godt."
            ],
            advarsel: [
                "Kaliumpermanganat er oxiderende.",
                "Syre og varme. Briller på.",
                "Ingen flamme ved kolben. Der kommer dihydrogen."
            ],
            stilstand: [
                "Ca. 0,1 g. Ikke en hel pude.",
                "Stålulden opløses hurtigere på varmepladen.",
                "Menisken skal stå på 0, før du aflæser.",
                "Luk hanen i god tid. De sidste dråber tager man én ad gangen."
            ],
            /* Buretten paa flisen og over tragten har sine egne noegler
               (K8's tredje session, laerer.js): spild er alt det andet */
            spildBuret: [
                "Permanganat på flisen. Der skal stå noget under buretten.",
                "Hold hanen lukket, når kolben ikke står der.",
                "Permanganat går aldrig helt af."
            ],
            overloebBuret: [
                "Buretten var fuld. Nu er bordet også lilla.",
                "Permanganat går aldrig helt af."
            ],
            /* Den gamle sc8.6's svar, naar kolben rystes, saa det skvulper */
            rystet: [
                "Det er en titrerkolbe. Ikke en cocktailshaker.",
                "Blidt. Som en kop te.",
                "Jernet er opløst. Det skal ikke rystes ud af kolben.",
                "Hvis det skal skvulpe, kan du gå i svømmehallen.",
                "Imponerende. Der er stadig noget i kolben."
            ]
        },

        /* ----- Rundvisningen (js/tur.js) --------------------------------- */
        "rundvisning": [
            { sel: "#scene", titel: "Bordet", tekst: "Vægten og stålulden til venstre, buretten i sit stativ og kolben og syrerne i stinkskabet. Træk det, der skal bruges, derhen, hvor det skal bruges — eller klik på det og så på målet. Hanen på buretten åbnes og lukkes med et klik." },
            { sel: "#glas-kort", titel: "Det valgte glas", tekst: "Klik på et glas for at se, hvad der er i det. Klik på buretten, så viser zoomboblen skalaen ved menisken — det er dér, du aflæser." },
            { sel: "#buret-kort", titel: "Buretten", tekst: "Aflæs skriver burettens aflæsning i skemaet (tasten A). Dråbe giver én dråbe (D), og hanens fart vælges her (F). O åbner og lukker hanen." },
            { sel: "#forloeb-kort", titel: "Forløbet", tekst: "Trinnene får flueben, når bordet ser rigtigt ud. Hint viser, hvad du skal gøre, og markerer det, det handler om." },
            { sel: "#beregning-kort", titel: "Beregning", tekst: "Massen og aflæsningerne skrives i skemaet. Til sidst beregner du jernindholdet trin for trin med knappen Lav beregningen." },
            { sel: "#tilquiz", titel: "Quizzen", tekst: "Ti spørgsmål om det, du lige har set. Quizkortet kommer af sig selv, når jernindholdet er fundet i et forsøg med svovlsyre — men knappen her fører dig derhen når som helst. Svarene blandes hver gang, og begrundelsen kommer, også når du svarer rigtigt." },
            { sel: "#serieknap", titel: "Tegneserien", tekst: "Hele forsøget i ruder, når jernindholdet er beregnet. Knappen står med en hængelås, indtil den er låst op. Ruderne er tegnet af dine egne målinger og aflæsninger — også efter at kolben er tømt. Tasten G åbner og lukker den." },
            { sel: "#top-ligning", titel: "Reaktionen", tekst: "Titreringens reaktion. Teorien ligger under knappen Teori, eller tasten T." },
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
            navne: { c: "koncentrationen af kaliumpermanganat", V: "forbruget af kaliumpermanganat", nf: "stofmængden af jern", M: "molarmassen for jern",
                     mf: "massen af jern", ms: "massen af ståluld" },
            opgaver: {
                vf: { spm: "Trin 1: Hvor mange mL kaliumpermanganat er der brugt?", info: "Buretten er aflæst før og efter titreringen.", eks: "fx 23,40 mL",
                      fejl: "Forbruget er forskellen mellem de to aflæsninger af buretten.", slut: "Det er aflæsningen ved slut. Træk aflæsningen ved start fra." },
                nmn: { spm: "Trin 2: Hvad er stofmængden af permanganat, MnO₄⁻, der er brugt?", info: "Koncentrationen af kaliumpermanganat er 0,0200 M.", hint: "Stofmængden er koncentrationen ganget med volumenet." },
                nfe: { spm: "Trin 3: Hvad er stofmængden af Fe²⁺ i kolben?", info: "Reaktionen er MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O.",
                       forhold: "Hvor mange mol Fe²⁺ reagerer med 1 mol MnO₄⁻?", forholdFejl: "Brug koefficienterne foran MnO₄⁻ og Fe²⁺ i reaktionsskemaet." },
                mfe: { spm: "Trin 4: Hvad er massen af jern i stålulden?", info: "Hvert jernatom i stålulden er blevet til én Fe²⁺. Molarmassen for jern er 55,85 g/mol.",
                       hint: "Massen er stofmængden ganget med molarmassen." },
                pct: { spm: "Trin 5: Hvor mange procent af stålulden er jern?", hint: "Massen af jern divideres med massen af ståluld." }
            }
        }
    }).regn;
}());
