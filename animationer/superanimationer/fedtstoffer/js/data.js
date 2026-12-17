/* =====================================================================
   data.js - fedtsyrerne, fedtstofferne, stederne, ordrerne,
   opgaverne og replikkerne

   Alt, der kan staa som data, staar her.

   Smeltepunkterne for de rene fedtstoffer er for den mest stabile
   krystalform (beta) og kommer fra oversigten "Triglycerides as Novel
   Phase-Change Materials: A Review and Assessment of Their Thermal
   Properties" (PubMed Central PMC7730147): tristearin 72,6-73,5 °C,
   triolein 4,0-5,0 °C, trilinolein -11 til -12,9 °C, trilinolenin
   -24,2 °C. SOS (1,3-distearoyl-2-oleoylglycerol, det typiske molekyle
   i kakaosmoer) smelter ved 43,0 °C (beta-1), fra "Binary Phase
   Behavior of 1,3-Distearoyl-2-oleoyl-sn-glycerol (SOS) and Trilaurin
   (LLL)" (PMC7698300). De oevrige 15 fedtstoffer er regnet med
   modellen i NK.Fedt.smp (se README).

   Sammensaetningen af de rigtige fedtstoffer paa fane 2 er typiske
   vaerdier for fedtsyrerne i procent (som paa en varedeklaration).
   Den faste andel ved de fire temperaturer er typiske vaerdier og
   afrundet; den afgoer, om fedtet er fast, delvist fast eller
   flydende.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Fedtsyrerne --------------------------------------------------------
       Alle har 18 C-atomer. cis: numrene paa de C-atomer, hvor en
       cis-dobbeltbinding begynder (C9=C10 osv.). smpRen: smeltepunktet
       for det rene fedtstof af tre ens fedtsyrer. */
    D.SYRER = [
        { id: "S",  navn: "stearinsyre",  Navn: "Stearinsyre",  db: 0, cis: [],         slags: "mættet",
          formel: "C17H35COOH", smpRen: 73,  farve: "#c4a3f2", omega3: false },
        { id: "O",  navn: "oliesyre",     Navn: "Oliesyre",     db: 1, cis: [9],        slags: "monoumættet",
          formel: "C17H33COOH", smpRen: 5,   farve: "#6fd08c", omega3: false },
        { id: "L",  navn: "linolsyre",    Navn: "Linolsyre",    db: 2, cis: [9, 12],    slags: "polyumættet",
          formel: "C17H31COOH", smpRen: -13, farve: "#5fb3f0", omega3: false },
        { id: "Ln", navn: "linolensyre",  Navn: "Linolensyre",  db: 3, cis: [9, 12, 15], slags: "polyumættet",
          formel: "C17H29COOH", smpRen: -24, farve: "#f0a04b", omega3: true }
    ];
    var syreEfterId = {};
    D.SYRER.forEach(function (s, i) { s.nr = i; syreEfterId[s.id] = s; });
    D.syre = function (id) { return syreEfterId[id] || null; };

    /* SOS: to stearinsyrer og én oliesyre (maalt, bruges til modellen) */
    D.SMP_SOS = 43;

    D.dbTekst = function (n) {
        return n === 0 ? "ingen dobbeltbindinger" : (n === 1 ? "1 dobbeltbinding" : n + " dobbeltbindinger");
    };

    /* ----- Stederne i koekkenet -------------------------------------------------- */
    D.STEDER = [
        { id: "fryser", navn: "fryseren",   Navn: "Fryseren",   i: "i fryseren",   T: -18, plads: 2 },
        { id: "koele",  navn: "køleskabet", Navn: "Køleskabet", i: "i køleskabet", T: 5,   plads: 3 },
        { id: "bord",   navn: "køkkenbordet", Navn: "Køkkenbordet", i: "på køkkenbordet", T: 20, plads: 6 },
        { id: "sol",    navn: "solen",      Navn: "I solen",    i: "i solen",      T: 35,  plads: 2 }
    ];
    var stedEfterId = {};
    D.STEDER.forEach(function (s, i) { s.nr = i; stedEfterId[s.id] = s; });
    D.sted = function (id) { return stedEfterId[id] || null; };

    /* Tilstandene. Graenserne er den faste andel i procent. */
    D.TILSTANDE = {
        fast:     { navn: "fast",          Navn: "Fast" },
        delvist:  { navn: "delvist fast",  Navn: "Delvist fast" },
        flydende: { navn: "flydende",      Navn: "Flydende" }
    };
    D.FAST_GRAENSE = 35;      /* mindst saa meget fast: fast */
    D.DELVIST_GRAENSE = 5;    /* mindst saa meget fast: delvist fast */

    D.tilstand = function (fastProcent) {
        if (fastProcent >= D.FAST_GRAENSE) return "fast";
        if (fastProcent >= D.DELVIST_GRAENSE) return "delvist";
        return "flydende";
    };

    /* ----- De rigtige fedtstoffer paa fane 2 ------------------------------------
       andel: fedtsyrerne i procent. Stearinsyre staar for alle de maettede
       (i smoer og kakaosmoer ogsaa palmitinsyre og kortere), oliesyre for
       de enkeltumaettede. fast: den faste andel i procent ved en
       temperatur; imellem regnes der lineaert. farve: fedtets farve. */
    D.FEDT = [
        { id: "smoer", navn: "smør", Navn: "Smør", delt: ["Smør"], farve: "#f3dc7a", laag: "#3f7fd1",
          andel: { S: 66, O: 30, L: 4, Ln: 0 },
          fast: [[-18, 100], [5, 55], [10, 40], [20, 18], [30, 4], [35, 1], [40, 0]] },
        { id: "kakao", navn: "kakaosmør", Navn: "Kakaosmør", delt: ["Kakao-", "smør"], farve: "#efe1c6", laag: "#7a4a2b",
          andel: { S: 62, O: 35, L: 3, Ln: 0 },
          fast: [[-18, 100], [5, 85], [20, 78], [25, 70], [30, 45], [35, 2], [40, 0]] },
        { id: "oliven", navn: "olivenolie", Navn: "Olivenolie", delt: ["Oliven-", "olie"], farve: "#c7c24e", laag: "#4c7a2e",
          andel: { S: 14, O: 75, L: 10, Ln: 1 },
          fast: [[-18, 90], [-5, 60], [0, 35], [5, 14], [10, 2], [15, 0]] },
        { id: "solsikke", navn: "solsikkeolie", Navn: "Solsikkeolie", delt: ["Solsikke-", "olie"], farve: "#f2cf4a", laag: "#e0a21a",
          andel: { S: 11, O: 21, L: 68, Ln: 0 },
          fast: [[-30, 90], [-18, 25], [-10, 3], [-5, 0]] },
        { id: "hoerfroe", navn: "hørfrøolie", Navn: "Hørfrøolie", delt: ["Hørfrø-", "olie"], farve: "#d9a441", laag: "#8a5a2b",
          andel: { S: 10, O: 20, L: 15, Ln: 55 },
          fast: [[-35, 90], [-25, 30], [-18, 2], [-10, 0]] }
    ];
    var fedtEfterId = {};
    D.FEDT.forEach(function (f) { fedtEfterId[f.id] = f; });
    D.fedt = function (id) { return fedtEfterId[id] || null; };

    /* Den faste andel i procent ved temperaturen T, lineaert mellem punkterne */
    D.fastAndel = function (fedt, T) {
        var p = fedt.fast;
        if (T <= p[0][0]) return p[0][1];
        for (var i = 1; i < p.length; i++) {
            if (T <= p[i][0]) {
                var t = (T - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
                return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t;
            }
        }
        return p[p.length - 1][1];
    };

    /* Typerne paa varedeklarationen: maettede, enkelt- og flerumaettede */
    D.typer = function (andel) {
        return { maettede: andel.S, enkelt: andel.O, fler: andel.L + andel.Ln };
    };

    /* ----- Tal og tekst --------------------------------------------------------- */
    D.grader = function (T) {
        var s = String(Math.abs(Math.round(T)));
        return (T < -0.5 ? "−" : "") + s;
    };
    D.gradTekst = function (T) { return D.grader(T) + " °C"; };

    /* ----- Fane 1: Fabrikken -------------------------------------------------------
       krav: stedets id -> "fast", "flydende", "ikkeFast" eller
       "ikkeFlydende". "Delvist fast" er hverken fast eller flydende.
       svar: den loesning, Vis svaret bygger. */
    /* ----- Fane 1 foer ordrerne (Niels 17. dec. 2026) ------------------------------
       Bogens raekkefoelge i C 4.6: foerst fedtsyrerne (mættet, monoumættet,
       polyumættet og knaekket ved dobbeltbindingen), saa hvordan et fedtstof
       er bygget af glycerol og tre fedtsyrer. Overgangen til ordrerne er et
       kort, eleven selv klikker sig videre fra ("lad overgangen til ordrene
       vaere noget man selv klikker sig ind i").
       Trintyper (js/fabrik_forloeb.js):
         valg     spm, svar [{ t, ok, nej }], hint [...], slut. syre: den
                  fedtsyre, der staar stort i scenen (opgave 1).
                  navngiv: den fedtsyre(r), der faar navnet mættet osv., naar
                  spoergsmaalet er besvaret ({ id: "mættet" }).
         db       klik paa dobbeltbindingerne i fedtsyren (svar med haenderne,
                  bedoemmes straks). slut kommer, naar alle er fundet.
         traek    traek fedtsyrer op paa glycerol, til der sidder n. */
    D.FORLOEB = [
        { navn: "Fedtsyrerne", trin: [
            { type: "valg", syre: "S", spm: "Hvor mange dobbeltbindinger er der mellem carbonatomerne i stearinsyre?",
              svar: [
                  { t: "Ingen", ok: true },
                  { t: "Én", nej: "Hver binding mellem to carbonatomer i stearinsyre er tegnet med én streg. En dobbeltbinding har to streger." },
                  { t: "To", nej: "Der er ingen steder i kæden med to streger mellem to carbonatomer. C=O i syregruppen er en binding mellem C og O." }
              ],
              hint: ["En dobbeltbinding tegnes med to streger. Følg kæden fra syregruppen og ud til enden."],
              slut: "Stearinsyre har kun enkeltbindinger, og kæden er lige. En fedtsyre uden dobbeltbindinger er mættet.",
              navngiv: { S: "mættet" } },
            { type: "db", syre: "O", spm: "Klik på dobbeltbindingen mellem to carbonatomer i oliesyre.",
              hint: ["En dobbeltbinding tegnes med to streger. Se efter stedet, hvor kæden knækker."],
              slut: "Oliesyre har én dobbeltbinding, og den giver et knæk på kæden." },
            { type: "valg", syre: "O", spm: "Hvad kaldes en fedtsyre som oliesyre, der har én dobbeltbinding?",
              svar: [
                  { t: "Mættet", nej: "En mættet fedtsyre har kun enkeltbindinger. Oliesyre har en dobbeltbinding og er umættet." },
                  { t: "Monoumættet", ok: true },
                  { t: "Polyumættet", nej: "Poly betyder mange. Oliesyre har kun én dobbeltbinding." }
              ],
              hint: ["Oliesyre er umættet, fordi den har en dobbeltbinding. Mono betyder én."],
              slut: "En fedtsyre med én dobbeltbinding er monoumættet.",
              navngiv: { O: "monoumættet" } },
            { type: "db", syre: "L", spm: "Klik på hver dobbeltbinding mellem to carbonatomer i linolsyre.",
              hint: ["Hver dobbeltbinding giver et knæk på kæden. Find alle knækkene."],
              slut: "Linolsyre har to dobbeltbindinger og derfor to knæk på kæden." },
            { type: "valg", syre: "L", spm: "Hvad kaldes en fedtsyre som linolsyre, der har flere dobbeltbindinger?",
              svar: [
                  { t: "Mættet", nej: "En mættet fedtsyre har kun enkeltbindinger. Linolsyre har to dobbeltbindinger." },
                  { t: "Monoumættet", nej: "Mono betyder én. Linolsyre har to dobbeltbindinger." },
                  { t: "Polyumættet", ok: true }
              ],
              hint: ["Poly betyder mange."],
              slut: "En fedtsyre med flere dobbeltbindinger er polyumættet. Linolensyre har tre dobbeltbindinger og er også polyumættet.",
              navngiv: { L: "polyumættet", Ln: "polyumættet" } }
        ] },
        { navn: "Byg et fedtstof", trin: [
            { type: "valg", spm: "Hvor mange OH-grupper har glycerol?",
              svar: [
                  { t: "1", nej: "Glycerol har en OH-gruppe på hvert af sine tre carbonatomer." },
                  { t: "2", nej: "Tæl OH-grupperne på glycerol. Der sidder en på hvert carbonatom." },
                  { t: "3", ok: true }
              ],
              hint: ["Tæl OH-grupperne på glycerol."],
              slut: "Glycerol er en alkohol med tre OH-grupper. Hver OH-gruppe kan binde én fedtsyre." },
            { type: "traek", n: 1, spm: "Træk en fedtsyre fra bordet hen på en OH-gruppe på glycerol.",
              hint: ["Tag fat i en af fedtsyrerne på bordet, og slip den ved en OH-gruppe på glycerol."] },
            { type: "valg", spm: "Hvilket molekyle blev dannet, da fedtsyren blev bundet til glycerol?",
              svar: [
                  { t: "Vand (H₂O)", ok: true },
                  { t: "Carbondioxid (CO₂)", nej: "Ingen carbonatomer forsvandt. OH fra fedtsyren og H fra glycerol gik sammen til det nye molekyle." },
                  { t: "Dihydrogen (H₂)", nej: "Der forsvandt også et oxygenatom. OH fra fedtsyren og H fra glycerol gik sammen til det nye molekyle." }
              ],
              hint: ["OH fra fedtsyrens carboxylgruppe og H fra glycerols OH-gruppe forsvandt. Hvilket molekyle giver de tilsammen?"],
              slut: "Carboxylgruppen og OH-gruppen bindes sammen, og der dannes et vandmolekyle.",
              vandNavn: true },
            { type: "traek", n: 3, spm: "Sæt to fedtsyrer mere på glycerol.",
              hint: ["Træk to fedtsyrer fra bordet hen på de to ledige OH-grupper."] },
            { type: "valg", spm: "Hvor mange vandmolekyler blev dannet, da fedtstoffet blev bygget?",
              svar: [
                  { t: "1", nej: "Der dannes et vandmolekyle ved hver binding. Tæl vandmolekylerne i scenen." },
                  { t: "2", nej: "Der sidder tre fedtsyrer på glycerol, og hver binding gav et vandmolekyle." },
                  { t: "3", ok: true }
              ],
              hint: ["Tæl vandmolekylerne ved siden af molekylet."],
              slut: "Der dannes ét vandmolekyle for hver fedtsyre. Fedtstoffet kaldes et triglycerid, fordi der sidder tre fedtsyrer på glycerol." }
        ] }
    ];

    /* Overgangen til ordrerne: eleven klikker sig selv videre */
    D.OVERGANG = {
        spm: "Nu skal du bygge fedtstoffer til fem kunder.",
        tekst: "Hver kunde vil have et fedtstof, der er fast eller flydende et bestemt sted i køkkenet. Kortet Dit fedtstof til højre viser, hvor dit fedtstof er fast.",
        knap: "Første ordre →"
    };

    D.ORDRER = [
        { kunde: "Fuglehuset", tekst: "Kunden skal bruge fedt til fuglekugler, og fedtet må ikke smelte i solen.",
          spm: "Byg et fedtstof, der er fast i solen.", ctx: "Fuglehuset skal bruge fedt til fuglekugler.",
          krav: { sol: "fast" },
          hint: "Lige kæder pakker tæt. Hvilken fedtsyre har ingen knæk?",
          svar: ["S", "S", "S"] },
        { kunde: "Salatbaren", tekst: "Kunden skal bruge olie til dressing, og olien skal være flydende i køleskabet.",
          spm: "Byg et fedtstof, der er flydende i køleskabet.", ctx: "Salatbaren skal bruge olie til dressing.",
          krav: { koele: "flydende" },
          hint: "Knæk holder kæderne fra hinanden. Vælg fedtsyrer med dobbeltbindinger.",
          svar: ["L", "L", "L"] },
        { kunde: "Restauranten", tekst: "Kunden skal bruge en olie, der er flydende på bordet, men stivner i køleskabet.",
          spm: "Byg et fedtstof, der er flydende på køkkenbordet, men ikke i køleskabet.", ctx: "Restauranten skal bruge olie, der stivner i køleskabet.",
          krav: { bord: "flydende", koele: "ikkeFlydende" },
          hint: "Olivenolie opfører sig sådan. Olivenolie består mest af oliesyre, som har ét knæk.",
          svar: ["O", "O", "O"] },
        { kunde: "Chokoladefabrikken", tekst: "Kunden skal bruge et fedt, der er fast på køkkenbordet, men smelter i solen.",
          spm: "Byg et fedtstof, der er fast på køkkenbordet, men ikke i solen.", ctx: "Chokoladefabrikken skal bruge fedt, der smelter i munden.",
          krav: { bord: "fast", sol: "ikkeFast" },
          hint: "Ét knæk sænker smeltepunktet meget. Prøv to lige kæder og én med mange knæk.",
          svar: ["S", "S", "Ln"] },
        { kunde: "Apoteket", tekst: "Kunden skal bruge omega-3-olie til kapsler, og olien skal være flydende i fryseren.",
          spm: "Byg et fedtstof, der er flydende i fryseren.", ctx: "Apoteket skal bruge omega-3-olie til kapsler.",
          krav: { fryser: "flydende" },
          hint: "Linolensyre er en omega-3-fedtsyre. Den har flest knæk.",
          svar: ["Ln", "Ln", "Ln"] }
    ];

    D.KRAV_TEKST = {
        fast: "fast", flydende: "flydende",
        ikkeFast: "ikke fast", ikkeFlydende: "ikke flydende"
    };

    /* Opfylder tilstanden kravet? */
    D.opfylder = function (krav, tilstand) {
        if (krav === "fast") return tilstand === "fast";
        if (krav === "flydende") return tilstand === "flydende";
        if (krav === "ikkeFast") return tilstand !== "fast";
        if (krav === "ikkeFlydende") return tilstand !== "flydende";
        return true;
    };

    /* ----- Fane 2: Fast eller flydende? (runde T10, 22. nov. 2026) ------------------
       Syv opgaver i fast raekkefoelge (js/koele_opgaver.js, REGELSAET 3, 11-17).
       Hver opgave har en raekke trin:
         valg      spm (halvfed, kan staa alene), tekst (indledning), svar
                   (ok: det rigtige, nej: forklaringen til et forkert svar),
                   hint (tre trin), slut (det groenne kort bagefter)
         handling  eleven traekker glasset (glas) hen til stedet (sted).
                   Kortet gaar selv videre ca. 1 s efter (REGELSAET 33).
       skjul: dele, der staar som en stiplet plads, til de bruges
       (zoom: vinduet med molekylerne, dekl: varedeklarationen).
       opsaet: hvor glassene staar, naar opgaven begynder. Glas, der ikke
       er naevnt, er ikke paa bordet endnu (REGELSAET 13). */
    D.BORD_ORDEN = ["smoer", "solsikke", "oliven", "kakao", "hoerfroe", "dit"];

    /* Traek glasset hen til stedet */
    var BOBLE = { fryser: "Træk: til fryseren", koele: "Træk: til køleskabet", bord: "Træk: til bordet", sol: "Træk: til solen" };
    function traek(glas, sted, spm, slut, ekstra) {
        var f = D.fedt(glas), st = D.sted(sted);
        var t = {
            type: "handling", glas: glas, sted: sted, tillad: ["glas:" + glas], el: "glas:" + glas, boble: BOBLE[sted],
            spm: spm,
            maal: function (s) { return s.staar(glas, sted); },
            ikkeEndnu: f.Navn + " står ikke " + st.i + " endnu.",
            hint: ["Tag fat i glasset med " + f.navn + ", og træk det hen til " + st.navn + ".",
                "Slip glasset, når " + st.navn + " lyser gult."],
            svarTekst: f.Navn + " flytter " + (sted === "bord" ? "ud på køkkenbordet" : (sted === "sol" ? "hen i solen" : "ind i " + st.navn)) + ".",
            visSvar: function (s) { s.flytTil(glas, sted); },
            slut: slut
        };
        if (ekstra) for (var k in ekstra) if (Object.prototype.hasOwnProperty.call(ekstra, k)) t[k] = ekstra[k];
        return t;
    }

    /* Runde T10e (22. nov. 2026). Niels om gaettene: "lidt svaert.. og
       maaske ogsaa forvirrende fordi man ser den paa stuebordet og kigger
       paa mikrotegningen.. og saa er det ikke sikkert at man skal gaette paa
       noget som til gengaeld ikke er sket endnu ... den er endnu ikke
       intuitiv og rar." Derfor intet gaet: eleven goer foerst noget (traek
       glasset ind i koeleskabet) og ser molekylerne skifte i vinduet, og saa
       forklarer kortet det, eleven har set. Tre fedtstoffer i samme
       koeleskab (T10b): smoer er fast, solsikkeolie flydende og olivenolie
       midt imellem. Kakaosmoer og hoerfroeolie staar kun i den fri leg. */
    D.OPG_KOELE = [
        {
            id: "smoer_koele", navn: "Smør i køleskabet",
            opsaet: function (s) { s.scene({ smoer: "bord" }, "smoer"); },
            trin: [
                traek("smoer", "koele", "Træk smørret ind i køleskabet.", "",
                    { skjul: ["dekl"], tekst: "Vinduet viser molekylerne i smørret på bordet." }),
                {
                    type: "valg", skjul: ["dekl"],
                    spm: "Hvordan ligger molekylerne i smørret ved 5 °C?",
                    svar: [
                        { t: "Tæt sammen i rækker", ok: true },
                        { t: "Hulter til bulter", nej: "Molekylerne i smørret flytter sig ikke. De ryster kun lidt på deres plads." },
                        { t: "Langt fra hinanden", nej: "Molekylerne i smørret ligger tæt op ad hinanden. Langt fra hinanden er molekylerne kun i en gas." }
                    ],
                    hint: ["Se på vinduet. Flytter molekylerne sig?",
                        "Ligger molekylerne tæt eller langt fra hinanden?",
                        "Molekylerne ligger stille og tæt op ad hinanden."],
                    slut: "Smør er fast i køleskabet. Molekylerne ligger tæt i rækker, fordi de fleste kæder er lige."
                }
            ]
        },
        {
            id: "solsikke", navn: "Solsikkeolie",
            opsaet: function (s) { s.scene({ smoer: "koele", solsikke: "bord" }, "solsikke"); },
            trin: [
                traek("solsikke", "koele", "Træk solsikkeolien ind i køleskabet ved siden af smørret.", "",
                    { tekst: "De turkise kugler er carbonatomerne i dobbeltbindingerne." }),
                {
                    type: "valg",
                    spm: "Hvorfor ligger molekylerne i solsikkeolie ikke i rækker som i smørret?",
                    svar: [
                        { t: "Kæderne har knæk", ok: true },
                        { t: "Det er for varmt", nej: "Smørret står i samme køleskab ved 5 °C og er fast." },
                        { t: "Olien indeholder vand", nej: "Solsikkeolie er rent fedtstof. Alle molekylerne i vinduet er fedtstof." }
                    ],
                    hint: ["Sammenlign kæderne i solsikkeolie med kæderne i smør.",
                        "Se på de turkise kugler. Hvad sker der med kæden dér?",
                        "Hver dobbeltbinding giver et knæk på kæden."],
                    slut: "Hver dobbeltbinding giver et knæk. Kæder med knæk kan ikke pakke sig tæt, så solsikkeolie er flydende ved 5 °C."
                }
            ]
        },
        {
            id: "oliven", navn: "Olivenolie",
            opsaet: function (s) { s.scene({ smoer: "koele", solsikke: "koele", oliven: "bord" }, "oliven"); },
            trin: [
                traek("oliven", "koele", "Træk olivenolien ind i køleskabet.", "",
                    { tekst: "De fleste kæder i olivenolie har én dobbeltbinding." }),
                {
                    type: "valg",
                    spm: "Hvorfor bliver olivenolie delvist fast i køleskabet, når solsikkeolie er flydende?",
                    svar: [
                        { t: "Den har færre knæk", ok: true },
                        { t: "Den har flere knæk", nej: "Det er omvendt. De fleste kæder i olivenolie har ét knæk, og de fleste i solsikkeolie har to." },
                        { t: "Den står koldere", nej: "Begge olier står i køleskabet ved 5 °C." }
                    ],
                    hint: ["Sammenlign de turkise kugler i olivenolie og i solsikkeolie.",
                        "Hvor mange knæk har de fleste kæder i olivenolie og i solsikkeolie?",
                        "Med færre knæk kan nogle af molekylerne lægge sig i rækker."],
                    slut: "Med kun ét knæk kan nogle af molekylerne lægge sig i rækker ved 5 °C. Jo flere knæk, jo lavere smeltepunkt."
                }
            ]
        }
    ];

    /* ----- Kemichael -------------------------------------------------------------
       Praesentationen (D.INTRO_*) er taget ud ved den lette gennemgang
       17. dec. 2026 (REGELSAET R25). Han kommer kun med ros, naar en hel
       fane er klaret, og ved det harske smoer. */
    /* Papirkortets plads oeverst i scenen i pixels: [almindelig skaerm, lav
       skaerm (hoejst 720 px)]. Tegningen begynder under den (js/kort.js zone).
       Fabrikken har plads til spoergsmaalet, tre svar og knapperne, saa
       scenen ikke flytter sig, naar kortet skifter (REGELSAET R3). */
    D.ZONE = { fabrik: [200, 158], koele: [156, 130] };

    /* Ros, naar en hel fane er klaret (kun foerste gang i browseren).
       Det er sammen med det harske smoer de eneste gange, han kommer ind
       af sig selv (brugerens regel 4. nov. 2026). */
    D.ORDRER_FAERDIG = "Du har leveret alle fem ordrer, og fabrikken kører som smurt.";
    D.KOELE_FAERDIG = "Du har bedre styr på køkkenet, end jeg har.";

    /* Paaskeaegget: smoerret har staaet i solen i tre uger */
    D.HARSK_TID = 12;           /* sekunder i solen, foer det bliver harskt */
    D.HARSK = "Smørret er blevet harskt, og der er dannet smørsyre. Nu lugter køkkenet af surströmming.";
    D.HARSK_IGEN = [
        "Smørret er harskt igen. Selv kaktussen kan lugte det.",
        "Smør hører til i køleskabet. Det står på pakken.",
        "Jeg har mere smør, men jeg har ikke uendeligt meget."
    ];
    D.NYT_SMOER = "Det nye smør hører til i køleskabet.";

    NK.Data = D;
}());
