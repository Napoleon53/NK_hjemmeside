/* =====================================================================
   stoftabel.js - den faelles tabel over stoffer, reaktioner og redoxpar

   Alle laboratoriets forsoeg henter deres stoffer her. Et forsoeg
   vaelger bare, hvilke flasker der staar paa bordet. Logikken (bundfald,
   syre-base, redox, varme, gas) er i stof.js; her staar kun data.

   Enheder: K for ligevaegte og oploselighedsprodukter i mM. Farvestyrken
   k er pr. mM pr. reagensglas-vejlaengde: 0,1 M CuSO4 giver A = 1,2.
   ΔH i kJ/mol, negativ = varmer op.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var St = NK.Stof;

    /* ----- Atomerne i et molekyle (M10) ---------------------------------
       Farverne er de samme, som den gamle sc6.8 brugte, og de holdes ens
       paa tvaers af alle molekyler: det graa er kulstof, uanset hvilken
       kaede det sidder i. rad er atomets radius i molekylets egne
       enheder - en kaede af seks C er cirka 30 bred, saa et C paa 3,3 og
       et H paa 1,7 giver den samme streg som i sc6.8.
       maerke: symbolet skrives i atomet. Det er sat paa halogenerne og
       paa svovl, fordi de sidder som enkelte substituenter paa en kaede,
       hvor man skal kunne se, HVAD der satte sig. C, H og O er umaerkede
       - de er kaeden selv og dens brinter.
       u: atommassen (K7). Et stof uden sin egen M faar sin molmasse af
       atomerne (Stof.molmasse) - det er den, farten i en gas regnes af. */
    St.defAtom("C",  { u: 12.011, rad: 3.3, lys: "#b4bcc6", moerk: "#4a525c" });
    St.defAtom("H",  { u: 1.008, rad: 1.7, lys: "#ffffff", moerk: "#aab4bf" });
    St.defAtom("O",  { u: 15.999, rad: 4.3, lys: "#ff9a90", moerk: "#b8332a", skrift: "#ffffff" });
    St.defAtom("N",  { u: 14.007, rad: 4.1, lys: "#9dbcff", moerk: "#2b4a96", skrift: "#ffffff" });
    /* sc6.8's brom var #ff9c70 - naesten den samme roede som ilt, fordi de
       to aldrig stod i det samme billede. Her kan de, saa brommet er
       drejet mod orange og ilten holdt paa roed */
    St.defAtom("Br", { u: 79.904, rad: 5.0, lys: "#ffab5e", moerk: "#8f3c0c", skrift: "#ffffff", maerke: true });
    St.defAtom("Cl", { u: 35.45, rad: 4.4, lys: "#b6e59a", moerk: "#3f7a2c", skrift: "#13260c", maerke: true });
    St.defAtom("I",  { u: 126.90, rad: 5.6, lys: "#c6a4e6", moerk: "#4a2270", skrift: "#ffffff", maerke: true });
    St.defAtom("S",  { u: 32.06, rad: 4.6, lys: "#ffe28a", moerk: "#9b7c14", skrift: "#2e2404", maerke: true });
    /* Kobberet har kobber(II)ionens blaa og ikke metallets kobberfarve
       (K6): det eneste kobberatom i en model sidder midt i
       tetraamminkobber(II)ionen, og dér ER det en kobber(II)ion - den
       samme blaa kugle, som liganderne satte sig paa. Metallet er et
       gitter (metal paa Cu(s)) og tegnes med stoffets egen farve. */
    St.defAtom("Cu", { u: 63.546, rad: 5.5, lys: "#9ccbf4", moerk: "#1f5896", skrift: "#ffffff", maerke: true });

    /* ----- Ioner og molekyler i oploesning ------------------------------ */
    St.def("H+",      { M: 1, formel: "H", q: 1, navn: "hydroner", atomer: { H: 1 } });
    St.def("OH-",     { M: 17, formel: "OH", q: -1, navn: "hydroxidioner", atomer: { O: 1, H: 1 } });
    St.def("Na+",     { M: 23, flamme: { r: 255, g: 200, b: 40 }, formel: "Na", q: 1, navn: "natriumioner", atomer: { Na: 1 } });
    St.def("K+",      { M: 39.1, flamme: { r: 200, g: 150, b: 255 }, formel: "K", q: 1, navn: "kaliumioner", atomer: { K: 1 } });
    St.def("Cl-",     { M: 35.5, formel: "Cl", q: -1, navn: "chloridioner", atomer: { Cl: 1 } });
    St.def("I-",      { M: 126.9, formel: "I", q: -1, navn: "iodidioner", atomer: { I: 1 } });
    St.def("NO3-",    { M: 62, formel: "NO₃", q: -1, navn: "nitrationer", atomer: { N: 1, O: 3 } });
    St.def("SO42-",   { M: 96.1, formel: "SO₄", q: -2, navn: "sulfationer", atomer: { S: 1, O: 4 } });
    St.def("CO32-",   { M: 60, formel: "CO₃", q: -2, navn: "carbonationer", atomer: { C: 1, O: 3 } });
    St.def("Pb2+",    { M: 207.2, formel: "Pb", q: 2, navn: "bly(II)ioner", atomer: { Pb: 1 } });
    St.def("Ag+",     { M: 107.9, formel: "Ag", q: 1, navn: "sølvioner", atomer: { Ag: 1 } });
    St.def("Mg2+",    { M: 24.3, formel: "Mg", q: 2, navn: "magnesiumioner", atomer: { Mg: 1 } });
    St.def("Zn2+",    { M: 65.4, formel: "Zn", q: 2, navn: "zinkioner", atomer: { Zn: 1 } });
    St.def("Fe2+",    { M: 55.8, formel: "Fe", q: 2, navn: "jern(II)ioner", atomer: { Fe: 1 }, farve: { r: 150, g: 200, b: 160 }, k: 0.004 });
    St.def("Cu2+",    { M: 63.5, flamme: { r: 60, g: 220, b: 130 }, formel: "Cu", q: 2, navn: "kobber(II)ioner", atomer: { Cu: 1 }, farve: { r: 70, g: 150, b: 225 }, k: 0.012 });
    /* Fe³⁺ er svagt gult. Tallet er sat hoejere, end kemien siger: i
       virkeligheden absorberer FeSCN²⁺ omkring femogtyve gange kraftigere
       end Fe³⁺, og saa ville den gule tone aldrig kunne ses ved siden af
       den roede. Her er forholdet under tre, saa gult traeder frem, naar
       komplekset bruges op - ved fortynding, og i glas 4, hvor soelvet
       tager thiocyanatet. Et modelbillede, ikke et regnskab. */
    St.def("Fe3+",    { M: 55.8, formel: "Fe", q: 3, navn: "jern(III)ioner", atomer: { Fe: 1 }, farve: { r: 215, g: 170, b: 80 }, k: 0.5 });
    St.def("SCN-",    { M: 58.1, formel: "SCN", q: -1, navn: "thiocyanationer", atomer: { S: 1, C: 1, N: 1 } });
    St.def("FeSCN2+", { M: 113.9, formel: "FeSCN", q: 2, navn: "jernthiocyanat-komplekset", atomer: { Fe: 1, S: 1, C: 1, N: 1 }, farve: { r: 185, g: 25, b: 20 }, k: 1.2 });
    /* K8: k er permanganatens rigtige molare absorptivitet, 2455 M⁻¹cm⁻¹
       ved 525 nm (k er i mM⁻¹cm⁻¹, se hovedet). Foer stod der 0,6, og det
       blev aldrig brugt paa et bord. Med det rigtige tal giver én draabe
       0,02 M i 70 mL den svage lyserøde farve, en titrering slutter ved -
       og flasken og buretten er naesten sorte, som de er. */
    St.def("MnO4-",   { M: 118.9, formel: "MnO₄", q: -1, navn: "permanganationer", atomer: { Mn: 1, O: 4 }, farve: { r: 130, g: 20, b: 150 }, k: 2.46,
        /* K8: permanganat, der er toerret op, efterlader en brun plet af
           mangandioxid (bord.js, toerOp) - »Permanganat gaar aldrig helt af« */
        plet: { r: 122, g: 78, b: 40 } });
    St.def("HAc",     { M: 60.1, formel: "CH₃COOH", q: 0, navn: "ethansyre", atomer: { C: 2, H: 4, O: 2 } });
    St.def("Ac-",     { M: 59.1, formel: "CH₃COO", q: -1, navn: "acetationer", atomer: { C: 2, H: 3, O: 2 } });
    /* Frugtfarven er blaa, saa den ikke kan forveksles med den roede
       ligevaegtsblanding: i en fortyndingsproeve staar de to ved siden af
       hinanden, og det er forskellen paa dem, der skal ses. */
    St.def("farve",   { formel: "farvestof", q: 0, navn: "frugtfarve", farve: { r: 45, g: 120, b: 215 }, k: 0.2 });

    /* Koncentrerede syrer: molekylet holder, til det er fortyndet, og
       fortyndingen varmer */
    St.def("H2SO4",   { M: 98.1, formel: "H₂SO₄", q: 0, navn: "koncentreret svovlsyre", atomer: { H: 2, S: 1, O: 4 }, dHfort: -95, cRef: 18000 });
    St.def("HNO3",    { M: 63, formel: "HNO₃", q: 0, navn: "koncentreret salpetersyre", atomer: { H: 1, N: 1, O: 3 }, dHfort: -33, cRef: 14000 });

    /* ----- Materialer og bulkstof (M13) ------------------------------------
       Et stof med gram maales i gram og ikke i mol, fordi det ikke HAR en
       molmasse, man kan regne med: chips er fedt, salt og en rest, og
       fedtet er en blanding af triglycerider. Andelene er
       varedeklarationens, som den gamle sc6.9 regner med: 34 g fedt og
       1,3 g salt pr. 100 g. Resten (0,647) har intet navn - det er
       stivelsen og vandet, og ingen af delene bliver vejet for sig.
       Saltet er almindeligt NaCl med en rigtig molmasse; en bestanddel
       behoever altsaa ikke selv at vaere et gram-stof.
       K9: saltet er ogsaa ATOMER paa materialet, som jernet paa staalulden
       (K8): SALT µmol Na og Cl pr. mikrogram chips (0,013 / 58,44). Saa er
       reaktionerne i K9, hvor saltet gaar i oploesning som ioner, afstemte
       i atomer - og udtraekket ogsaa, fordi de 0,66 g affedtede chips har
       det samme salt (SALT / 0,66 pr. mikrogram). */
    var SALT = 0.013 / 58.44;
    /* K9, tredje session: STYKKET. Et materiale er ikke en partikel i
       zoomboblen (M13), men det kan ses som et stykke af sig selv:
       kaeder af den del, der ikke har et navn - i chips stivelsen, ringe
       af glucose - med bestanddelene (andele) siddende imellem. Fedtet
       sidder som molekyler mellem kaederne, og saltet som en lille
       krystal. Naar noget traekker en bestanddel ud, er det DE
       molekyler, der forlader stykket (mikro.js, STYKKET). navn staar i
       legenden, farve og kant er ringenes. antal er, hvor mange af hver
       bestanddel et toert stykke viser (i en vaeske regnes det med samme
       maalestok som det, der er oploest). knust: stykket er knust og
       falder fra hinanden i tre (krummer og udvaskede chips). */
    var STIVELSE = { navn: "stivelse", farve: { r: 239, g: 230, b: 207 }, kant: { r: 170, g: 150, b: 104 },
                     antal: { "fedt": 6, "NaCl(s)": 3 } };
    function stykke(ekstra) {
        var s = {};
        Object.keys(STIVELSE).forEach(function (n) { s[n] = STIVELSE[n]; });
        Object.keys(ekstra || {}).forEach(function (n) { s[n] = ekstra[n]; });
        return s;
    }
    St.def("chips", { gram: true, fase: "s", korn: true, bunke: true, navn: "kartoffelchips", form: "flage",
        farve: { r: 226, g: 190, b: 120 }, andele: { "fedt": 0.34, "NaCl(s)": 0.013 }, atomer: { Na: SALT, Cl: SALT },
        stykke: stykke() });
    /* Materialet, naar fedtet er traukket ud: de samme 1,3 g salt sidder nu
       i 66 g i stedet for i 100, saa andelen er 0,0197. Et materiale, der
       har givet noget fra sig, ER et andet materiale - det er derfor
       andele kan staa fast i tabellen. Selve udtraekket er en reaktion med
       masseandele som koefficienter og hoerer i K9 sammen med farten og
       betingelsen (hvor knust, hvilket oploesningsmiddel, hvor laenge). */
    St.def("chipsrest", { gram: true, fase: "s", korn: true, bunke: true, navn: "affedtede chips", form: "flage",
        farve: { r: 214, g: 196, b: 158 }, andele: { "NaCl(s)": 0.0197 }, atomer: { Na: SALT / 0.66, Cl: SALT / 0.66 },
        stykke: stykke() });
    /* Fedtet har to former, som et bundfald har det. »aq« betyder i
       motoren OPLOEST og ikke »i vand«: fedtet er oploest i den organiske
       fase, og fordelingstallet holder det der - det er praktisk talt
       uopløseligt i vand. Naar oploesningsmidlet damper bort, bliver det
       til fedt(s): det, der ligger i petriskaalen og vejes. Begge former
       er den samme BESTANDDEL, saa massebalancen kan spoerges ét sted.
       Det oploeste fedt har med vilje INGEN farve: dels ville en farve paa
       et stof, der ikke er fast, flytte rundt paa ionernes kugler i
       zoomboblen (F83), dels er k absorbansen pr. mM - og et gram-stofs
       n/V er µg/mL, saa en k, der ser rigtig ud for et molstof, goer
       vaesken kulsort. En fedtoploesning i hexan er ogsaa naesten
       farveloes i virkeligheden. */
    /* K9, tredje session: fedtet er et MOLEKYLE i zoomboblen, som den
       gamle sc6.9 viste det - et triglycerid: glycerol med tre
       fedtsyrehaler. Det er en tegning og ikke en formel: halerne er fire
       C lange og ikke seksten, og brinterne er udeladt, ellers var det
       halvandet hundrede atomer, og ti af dem fyldte boblen. Den samme
       model i begge former, saa det toerre fedt i petriskaalen er de
       samme molekyler, der ligger i bunden. */
    function triglycerid() {
        var atomer = [], bindinger = [], t, j;
        for (t = 0; t < 3; t++) {
            for (j = 0; j < 4; j++) atomer.push(["C", -0.5 + j * 5, (t - 1) * 12 + (j % 2 ? -2.2 : 2.2)]);
            for (j = 0; j < 3; j++) bindinger.push([t * 4 + j, t * 4 + j + 1]);
        }
        for (t = 0; t < 3; t++) atomer.push(["C", -14.5, (t - 1) * 12]);
        for (t = 0; t < 3; t++) atomer.push(["O", -7.5, (t - 1) * 12]);
        bindinger.push([12, 13], [13, 14]);
        for (t = 0; t < 3; t++) bindinger.push([12 + t, 15 + t], [15 + t, t * 4]);
        return { atomer: atomer, bindinger: bindinger };
    }
    St.def("fedt",    { gram: true, navn: "fedt", toert: "fedt(s)", fordeling: { hexan: 5000, heptan: 5000 }, model: triglycerid() });
    St.def("fedt(s)", { gram: true, fase: "s", navn: "fedt", bestanddel: "fedt", daekke: 0.002,
        farve: { r: 240, g: 222, b: 150 }, model: triglycerid() });

    /* ----- Oploesningsmidler ud over vandet (M14) --------------------------
       Et stof med solvent laegger sig som sin egen vaeskefase i glasset.
       Hexanen er farveloes; dens tone i solvent er lysere og mindre blaa
       end vandets, saa de to lag kan skelnes i det samme glas. Farven staar
       i solvent og IKKE i stoffets farve: en farve paa et stof, der ikke er
       fast, kommer med i kuglefarvernes »taget«-liste og flytter rundt
       paa alle de farveloese ioners kugler i zoomboblen (F83).
       Massefylden er hexanens rigtige, 0,659 g/mL, saa den ligger oeverst. */
    St.def("hexan", { M: 86.2, formel: "C₆H₁₄", fase: "l", navn: "hexan", atomer: { C: 6, H: 14 },
        model: { kaede: 6 },
        solvent: { massefylde: 0.66, kogepunkt: 69, farve: { r: 238, g: 241, b: 240, a: 0.34 } } });

    /* ----- Organisk kemi: molekyler og ikke kugler (M10) --------------------
       Din beslutning 18. september: i uorganisk kemi er ionerne kugler med
       formlen paa; i organisk kemi skal molekylet ses, som i den gamle
       sc6.8. Valget sidder paa STOFFET og ikke paa forsoeget: et stof med
       en `model` tegnes som et molekyle, et stof uden som en kugle. Derfor
       bliver ascorbinsyren i sb2.4 ved med at vaere en kugle med
       forkortelsen paa - eleverne forventes ikke at kende dens struktur -
       mens hexanen og dens bromerede udgave er molekyler.

       De tre her er sc6.8's. M10 lagde dem ind med deres identitet og
       deres model; K5 gav dem deres kemi.

       **Brommets farve** er den, der kostede noget: et nyt FARVET,
       ikke-fast stof gaar ind i kuglefarvernes »taget«-liste og flytter
       rundt paa alle de farveloese ioners kugler i zoomboblen (F83, M14).
       Derfor stod Br2 uden farve, til dette forsoeg havde brug for den, og
       derfor er naermeste par maalt om samtidig.

       **k er absorbansen pr. mM pr. reagensglas-vejlaengde**, altsaa den
       molare absorptivitet i mM^-1 cm^-1, som tabellens egen maalestok
       siger (0,1 M CuSO4 giver A = 1,2, og k(Cu2+) = 0,012). Brom
       absorberer omkring 160-175 M^-1 cm^-1 ved sit maksimum, saa k er
       0,16 - et rigtigt tal og ikke et modelbillede.

       **Fordelingen** er ekstraktionens: den gamle sc6.8 regner med 97 %
       i hexanfasen ved lige store faser, og det er D = 32
       (0,97 = 32/(32+1)). HBr og hydroner hoerer omvendt til i vandet, og
       de faar derfor INGEN post: uden en post er D = 0 (M14), og saa gaar
       hydrogenbromidet af sig selv ned i vandfasen, hvor det er en staerk
       syre. Bromhexanen skal blive i hexanen og faar derfor et stort D,
       som fedtet i M13. */
    /* Brom er flygtigt (kogepunkt 59 °C), og dampen er roedbrun: damp er
       dens farve, som den ses, naar et slukket stinkskab lukker den ud i
       lokalet (K5, tredje session). D for hex-1-en er hexanens - de to er
       lige upolaere, og hex-1-en er kun med som paaskeaeg. */
    St.def("Br2",     { M: 159.8, formel: "Br₂", q: 0, navn: "dibrom", atomer: { Br: 2 },
        farve: { r: 224, g: 108, b: 24 }, k: 0.16, fordeling: { hexan: 32, hexen: 32 },
        damp: { r: 190, g: 80, b: 25 },
        model: { atomer: [["Br", -6, 0], ["Br", 6, 0]], bindinger: [[0, 1]], etiket: true } });
    St.def("HBr",     { M: 80.9, formel: "HBr", q: 0, navn: "hydrogenbromid", atomer: { H: 1, Br: 1 },
        model: { atomer: [["Br", 0, 0], ["H", 7, -4]], bindinger: [[0, 1]], etiket: true } });
    St.def("C6H13Br", { M: 165.1, formel: "C₆H₁₃Br", q: 0, navn: "bromhexan", atomer: { C: 6, H: 13, Br: 1 },
        fordeling: { hexan: 5000, hexen: 5000 },
        model: { kaede: 6, paa: { 1: "Br" } } });
    /* Selve substitutionen staar laengere nede, ved bromidionen: dér
       haenger hele raekken sammen, C6H14 + Br2 -> C6H13Br + HBr -> H+ +
       Br- -> AgBr. */


    /* ----- Indikatorer ---------------------------------------------------- */
    St.def("phph", { formel: "phenolphthalein", kort: "PP", q: 0, navn: "phenolphthalein", k: 6, indikator: { pKa: 9.4, syre: null, base: { r: 230, g: 60, b: 140 } } });
    St.def("btb",  { formel: "bromthymolblåt", kort: "BTB", q: 0, navn: "bromthymolblåt", k: 8, indikator: { pKa: 7.1, syre: { r: 230, g: 200, b: 40 }, base: { r: 40, g: 110, b: 200 } } });

    /* ----- Gasser ------------------------------------------------------------ */
    /* K7, tredje session: de tre gasser i sc1.3 er molekyler i zoomboblen
       - to atomer hver, tegnet som de to kugler, den gamle sc1.3 havde. En
       binding er ca. 74 pm (H2), 121 pm (O2) og 110 pm (N2); med atomernes
       radier fra defAtom ligger de lidt ind i hinanden, som i en
       kalottemodel. Ingen formel paa: legenden siger, hvad de er. */
    St.def("H2(g)",  { formel: "H₂", fase: "g", navn: "dihydrogen", atomer: { H: 2 },
        model: { atomer: [["H", -1.9, 0], ["H", 1.9, 0]], bindinger: [[0, 1]] } });
    St.def("CO2(g)", { formel: "CO₂", fase: "g", navn: "carbondioxid", atomer: { C: 1, O: 2 } });
    St.def("NO2(g)", { formel: "NO₂", fase: "g", navn: "nitrogendioxid", atomer: { N: 1, O: 2 }, farve: { r: 150, g: 70, b: 20 } });
    /* K7: dioxygen fra trykflasken og dinitrogen i luften, der loeber ind
       i et glas, naar vandet loeber ud. Luften er 21 % O2 og 79 % N2
       (argonen er regnet med til N2) - se Stof.luft. Uden farve og uden
       ladning, saa ingen kugle i zoomboblen flytter sig (F83). */
    St.def("O2(g)",  { formel: "O₂", fase: "g", navn: "dioxygen", atomer: { O: 2 },
        model: { atomer: [["O", -3.1, 0], ["O", 3.1, 0]], bindinger: [[0, 1, 2]] } });
    St.def("N2(g)",  { formel: "N₂", fase: "g", navn: "dinitrogen", atomer: { N: 2 },
        model: { atomer: [["N", -2.9, 0], ["N", 2.9, 0]], bindinger: [[0, 1, 3]] } });

    /* K7: knaldgas. 2 H2 + O2 -> 2 H2O, ΔH = -572 kJ (vandet fortaettes
       som dug paa glasset). Den loeber IKKE i en oploesning - fart 0 - men
       naar en gasblanding i et glas antaendes ved en flamme
       (Stof.antaend): saa loeber den til ende paa én gang, og energien er
       knaldet. brandbar er den mindste andel af al gassen, hvert
       udgangsstof skal have, for at blandingen kan antaendes: 4 %
       dihydrogen (den nedre graense) og 5 % dioxygen (den laveste
       iltkoncentration, der baerer en brint-flamme). Den sidste giver
       begge oevre graenser af sig selv: 95 % H2 i dioxygen og 75 % H2 i
       luft, hvor 25 % luft er 5 % O2. Ellers sker der ingenting. */
    St.reaktion({ id: "knaldgas", venstre: [[2, "H2(g)"], [1, "O2(g)"]], hoejre: [[2, "H2O"]], slags: "fuld", fart: 0, dH: -572,
                  antaendes: true, brandbar: { "H2(g)": 0.04, "O2(g)": 0.05 } });

    /* ----- Fast stof: pulver, metal og bundfald ----------------------------- */
    St.def("NaCl(s)",     { M: 58.4, formel: "NaCl", fase: "s", korn: true, farve: { r: 240, g: 240, b: 240 }, navn: "natriumchlorid", atomer: { Na: 1, Cl: 1 } });
    St.def("KI(s)",       { M: 166, formel: "KI", fase: "s", korn: true, farve: { r: 245, g: 245, b: 240 }, navn: "kaliumiodid", atomer: { K: 1, I: 1 } });
    St.def("CuSO4(s)",    { M: 159.6, formel: "CuSO₄", fase: "s", korn: true, farve: { r: 60, g: 120, b: 210 }, navn: "kobber(II)sulfat", atomer: { Cu: 1, S: 1, O: 4 } });
    St.def("Pb(NO3)2(s)", { M: 331.2, formel: "Pb(NO₃)₂", fase: "s", korn: true, farve: { r: 245, g: 245, b: 245 }, navn: "bly(II)nitrat", atomer: { Pb: 1, N: 2, O: 6 } });
    St.def("Na2CO3(s)",   { M: 106, formel: "Na₂CO₃", fase: "s", korn: true, farve: { r: 245, g: 245, b: 240 }, navn: "natriumcarbonat", atomer: { Na: 2, C: 1, O: 3 } });
    St.def("Mg(s)",       { M: 24.3, formel: "Mg", fase: "s", korn: true, farve: { r: 205, g: 208, b: 212 }, navn: "magnesium", atomer: { Mg: 1 } });
    St.def("Zn(s)",       { M: 65.4, formel: "Zn", fase: "s", korn: true, farve: { r: 160, g: 170, b: 185 }, navn: "zink", atomer: { Zn: 1 } });
    /* Kobber ligger i stykker - spaaner, traad, plade - og bliver i
       glasset, naar vaesken haeldes fra (stykker, K6). Og det er et
       metal: i zoomboblen et gitter af kobberatomer paa bunden, som
       brommet rammer (metal, K6's tredje session) */
    St.def("Cu(s)",       { M: 63.5, formel: "Cu", fase: "s", korn: true, stykker: true, metal: true, farve: { r: 184, g: 115, b: 51 }, navn: "kobber", atomer: { Cu: 1 } });
    St.def("Ag(s)",       { M: 107.9, formel: "Ag", fase: "s", korn: true, farve: { r: 200, g: 200, b: 205 }, navn: "sølv", atomer: { Ag: 1 } });
    St.def("PbI2(s)",     { M: 461, formel: "PbI₂", fase: "s", farve: { r: 245, g: 210, b: 40 }, daekke: 6, glimmer: true, navn: "bly(II)iodid", atomer: { Pb: 1, I: 2 } });
    St.def("AgCl(s)",     { M: 143.3, formel: "AgCl", fase: "s", farve: { r: 238, g: 238, b: 235 }, navn: "sølvchlorid", atomer: { Ag: 1, Cl: 1 } });
    St.def("AgI(s)",      { M: 234.8, formel: "AgI", fase: "s", farve: { r: 240, g: 230, b: 150 }, navn: "sølviodid", atomer: { Ag: 1, I: 1 } });
    St.def("PbCl2(s)",    { M: 278.1, formel: "PbCl₂", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "bly(II)chlorid", atomer: { Pb: 1, Cl: 2 } });
    St.def("Cu(OH)2(s)",  { M: 97.6, formel: "Cu(OH)₂", fase: "s", farve: { r: 90, g: 160, b: 215 }, navn: "kobber(II)hydroxid", atomer: { Cu: 1, O: 2, H: 2 } });
    St.def("Fe(OH)3(s)",  { M: 106.9, formel: "Fe(OH)₃", fase: "s", farve: { r: 150, g: 80, b: 30 }, navn: "jern(III)hydroxid", atomer: { Fe: 1, O: 3, H: 3 } });
    St.def("Mg(OH)2(s)",  { M: 58.3, formel: "Mg(OH)₂", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "magnesiumhydroxid", atomer: { Mg: 1, O: 2, H: 2 } });
    St.def("Zn(OH)2(s)",  { M: 99.4, formel: "Zn(OH)₂", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "zinkhydroxid", atomer: { Zn: 1, O: 2, H: 2 } });

    /* ----- Pulver oploeses ------------------------------------------------- */
    St.reaktion({ id: "nacl",   venstre: [[1, "NaCl(s)"]],     hoejre: [[1, "Na+"], [1, "Cl-"]],       slags: "oploes", fart: 0.35, dH: 4 });
    St.reaktion({ id: "ki",     venstre: [[1, "KI(s)"]],       hoejre: [[1, "K+"], [1, "I-"]],         slags: "oploes", fart: 0.4, dH: 20 });
    St.reaktion({ id: "cuso4",  venstre: [[1, "CuSO4(s)"]],    hoejre: [[1, "Cu2+"], [1, "SO42-"]],    slags: "oploes", fart: 0.25, dH: -70 });
    St.reaktion({ id: "pbno3",  venstre: [[1, "Pb(NO3)2(s)"]], hoejre: [[1, "Pb2+"], [2, "NO3-"]],     slags: "oploes", fart: 0.3, dH: 30 });
    St.reaktion({ id: "na2co3", venstre: [[1, "Na2CO3(s)"]],   hoejre: [[2, "Na+"], [1, "CO32-"]],     slags: "oploes", fart: 0.3, dH: -25 });

    /* ----- Bundfald (oploselighedsprodukter i mM) --------------------------- */
    /* PbI2 (K3, sc2.7): oploeseligheden stiger kraftigt med temperaturen -
       0,044 / 0,069 / 0,41 g pr. 100 mL ved 0 / 20 / 100 °C. K er
       oploselighedsproduktet ved 20 °C (4s³ med s = 1,50 mM), ΔH er
       oploesningsvarmen ved 20 °C, og dCp laeser ΔH med op til 77 kJ/mol ved
       100 °C; saa rammer K(T) tabellen inden for en halv procent fra 0 til
       100 °C. Et bundfald, der har lagt sig, oploeses langsomt uden
       omroering og hurtigt med (fartOploes, som den gamle sc2.7: 0,5 og 2,4). */
    St.reaktion({ id: "pbi2",  venstre: [[1, "Pb2+"], [2, "I-"]],  hoejre: [[1, "PbI2(s)"]],    slags: "faeld", K: 13.26, fart: 3,
        dH: 47.6, dCp: 356, fartOploes: { uden: 0.5, med: 2.4 } });
    St.reaktion({ id: "agcl",  venstre: [[1, "Ag+"], [1, "Cl-"]],  hoejre: [[1, "AgCl(s)"]],    slags: "faeld", K: 1.8e-4, fart: 4 });
    St.reaktion({ id: "agi",   venstre: [[1, "Ag+"], [1, "I-"]],   hoejre: [[1, "AgI(s)"]],     slags: "faeld", K: 8.5e-11, fart: 4 });
    St.reaktion({ id: "pbcl2", venstre: [[1, "Pb2+"], [2, "Cl-"]], hoejre: [[1, "PbCl2(s)"]],   slags: "faeld", K: 17000, fart: 2 });
    St.reaktion({ id: "cuoh2", venstre: [[1, "Cu2+"], [2, "OH-"]], hoejre: [[1, "Cu(OH)2(s)"]], slags: "faeld", K: 2e-11, fart: 3 });
    /* F98: Ksp = 2,8·10⁻³⁹ M⁴ = 2,8·10⁻²⁷ mM⁴ (foer 3·10⁻²⁹, en faktor 100
       for lille). Motoren kender ikke jern(III)ionens hydrolyse, saa en
       Fe³⁺-oploesning uden syre er neutral og overmaettet 10¹⁵ gange - i
       virkeligheden er den sur af sig selv (pH ca. 2), og derfor er
       flaskerne med Fe(NO₃)₃ syrnet med HNO₃ i opskriften. */
    St.reaktion({ id: "feoh3", venstre: [[1, "Fe3+"], [3, "OH-"]], hoejre: [[1, "Fe(OH)3(s)"]], slags: "faeld", K: 2.8e-27, fart: 3 });
    St.reaktion({ id: "mgoh2", venstre: [[1, "Mg2+"], [2, "OH-"]], hoejre: [[1, "Mg(OH)2(s)"]], slags: "faeld", K: 5.6e-3, fart: 2 });
    St.reaktion({ id: "znoh2", venstre: [[1, "Zn2+"], [2, "OH-"]], hoejre: [[1, "Zn(OH)2(s)"]], slags: "faeld", K: 3e-8, fart: 2 });

    /* ----- Syre og base --------------------------------------------------- */
    /* Vandets autoprotolyse: [H⁺][OH⁻] = 10⁻¹⁴ M² = 10⁻⁸ mM². Det er ogsaa
       neutralisationen (baglaens), som varmer med 57 kJ/mol. */
    St.reaktion({ id: "vand",  venstre: [[1, "H2O"]],  hoejre: [[1, "H+"], [1, "OH-"]], slags: "ligevaegt", K: 1e-8, fart: 25, dH: 57 });
    /* Ethansyre: Ka = 1,74·10⁻⁵ M = 1,74·10⁻² mM */
    St.reaktion({ id: "hac",   venstre: [[1, "HAc"]],  hoejre: [[1, "H+"], [1, "Ac-"]], slags: "ligevaegt", K: 1.74e-2, fart: 25 });
    /* Carbonat og syre giver CO₂ */
    St.reaktion({ id: "co2",   venstre: [[1, "CO32-"], [2, "H+"]], hoejre: [[1, "CO2(g)"], [1, "H2O"]], slags: "fuld", fart: 3, dH: -12 });
    /* Koncentrerede syrer dissocierer, saa snart der kommer vand til (i flasken
       holder molekylet, saa fortyndingsvarmen falder, naar der haeldes) */
    St.reaktion({ id: "h2so4", venstre: [[1, "H2SO4"]], hoejre: [[2, "H+"], [1, "SO42-"]], slags: "fuld", fart: 6,
        betingelse: function (o) { return St.konc(o, "H2SO4") < 17500; } });
    St.reaktion({ id: "hno3",  venstre: [[1, "HNO3"]],  hoejre: [[1, "H+"], [1, "NO3-"]], slags: "fuld", fart: 6,
        betingelse: function (o) { return St.konc(o, "HNO3") < 13500; } });

    /* ----- Ligevaegt ------------------------------------------------------ */
    St.reaktion({ id: "fescn", venstre: [[1, "Fe3+"], [1, "SCN-"]], hoejre: [[1, "FeSCN2+"]], slags: "ligevaegt", K: 0.14, fart: 2, dH: -20 });

    /* ----- Reaktioner med betingelser -------------------------------------- */
    /* Kobber og ufortyndet salpetersyre: brune dampe */
    St.reaktion({ id: "cu_hno3_konc", venstre: [[1, "Cu(s)"], [4, "HNO3"]], hoejre: [[1, "Cu2+"], [2, "NO3-"], [2, "NO2(g)"], [2, "H2O"]],
        slags: "fuld", fart: 1, dH: -140 });
    /* Kobber og koncentreret salpetersyre (over ca. 4 M): brune dampe */
    St.reaktion({ id: "cu_hno3", venstre: [[1, "Cu(s)"], [4, "H+"], [2, "NO3-"]], hoejre: [[1, "Cu2+"], [2, "NO2(g)"], [2, "H2O"]],
        slags: "fuld", fart: 0.8, dH: -140, min: { "H+": 4000, "NO3-": 4000 } });

    /* ----- Flere ioner og salte fra oploselighedstabellen ------------------- */
    St.def("Ba2+",       { M: 137.3, formel: "Ba", q: 2, navn: "bariumioner", atomer: { Ba: 1 }, flamme: { r: 180, g: 255, b: 120 } });
    /* Iod er langt mere oploeseligt i en upolaer vaeske end i vand, og det
       er den klassiske ekstraktion: D = [I2]hexan/[I2]vand. Tallet er en
       stoerrelsesorden (80-100 i litteraturen for de upolaere
       oploesningsmidler) og ikke en maaling paa netop hexan; det staar her,
       saa det kan rettes ét sted, naar en bedre kilde er fundet. */
    St.def("I2",         { M: 253.8, formel: "I₂", q: 0, navn: "iod", atomer: { I: 2 }, farve: { r: 170, g: 90, b: 20 }, k: 0.3, fordeling: { hexan: 85 } });
    St.def("Fe(s)",      { M: 55.8, formel: "Fe", fase: "s", korn: true, farve: { r: 120, g: 120, b: 125 }, navn: "jern", atomer: { Fe: 1 } });
    St.def("Pb(s)",      { M: 207.2, formel: "Pb", fase: "s", korn: true, farve: { r: 110, g: 115, b: 125 }, navn: "bly", atomer: { Pb: 1 } });
    St.def("CuI(s)",     { M: 190.5, formel: "CuI", fase: "s", farve: { r: 235, g: 230, b: 220 }, navn: "kobber(I)iodid", atomer: { Cu: 1, I: 1 } });
    St.def("PbSO4(s)",   { M: 303.3, formel: "PbSO₄", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "bly(II)sulfat", atomer: { Pb: 1, S: 1, O: 4 } });
    St.def("Pb(OH)2(s)", { M: 241.2, formel: "Pb(OH)₂", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "bly(II)hydroxid", atomer: { Pb: 1, O: 2, H: 2 } });
    St.def("PbCO3(s)",   { M: 267.2, formel: "PbCO₃", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "bly(II)carbonat", atomer: { Pb: 1, C: 1, O: 3 } });
    St.def("Ag2SO4(s)",  { M: 311.8, formel: "Ag₂SO₄", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "sølvsulfat", atomer: { Ag: 2, S: 1, O: 4 } });
    St.def("Ag2O(s)",    { M: 231.7, formel: "Ag₂O", fase: "s", farve: { r: 70, g: 55, b: 45 }, navn: "sølvoxid", atomer: { Ag: 2, O: 1 } });
    St.def("Ag2CO3(s)",  { M: 275.7, formel: "Ag₂CO₃", fase: "s", farve: { r: 235, g: 225, b: 170 }, navn: "sølvcarbonat", atomer: { Ag: 2, C: 1, O: 3 } });
    St.def("AgSCN(s)",   { M: 166, formel: "AgSCN", fase: "s", farve: { r: 238, g: 238, b: 235 }, navn: "sølvthiocyanat", atomer: { Ag: 1, S: 1, C: 1, N: 1 } });
    St.def("CuCO3(s)",   { M: 123.6, formel: "CuCO₃", fase: "s", farve: { r: 70, g: 170, b: 150 }, navn: "kobber(II)carbonat", atomer: { Cu: 1, C: 1, O: 3 } });
    St.def("MgCO3(s)",   { M: 84.3, formel: "MgCO₃", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "magnesiumcarbonat", atomer: { Mg: 1, C: 1, O: 3 } });
    St.def("ZnCO3(s)",   { M: 125.4, formel: "ZnCO₃", fase: "s", farve: { r: 240, g: 240, b: 240 }, navn: "zinkcarbonat", atomer: { Zn: 1, C: 1, O: 3 } });
    St.def("BaSO4(s)",   { M: 233.4, formel: "BaSO₄", fase: "s", farve: { r: 245, g: 245, b: 245 }, navn: "bariumsulfat", atomer: { Ba: 1, S: 1, O: 4 } });
    St.def("BaCO3(s)",   { M: 197.3, formel: "BaCO₃", fase: "s", farve: { r: 245, g: 245, b: 245 }, navn: "bariumcarbonat", atomer: { Ba: 1, C: 1, O: 3 } });
    /* K5: bromidionen og soelvbromidet - paavisningen af, at der ER
       dannet bromid i vandfasen. Bromidionen staar HER og ikke oppe ved
       de andre halogenider, fordi en ny FARVELOES ion sat ind midt i
       tabellen flytter rundt paa alle de efterfoelgende ioners
       kuglefarver i zoomboblen (kuglefarver vaelger graadigt i tabellens
       raekkefoelge, F83, M15). Sidst i raekken flytter den kun sig selv.
       Ksp(AgBr) = 5,4·10^-13 M², altsaa 5,4·10^-7 mM² - mellem AgCl og
       AgI, som soelvhalogenidernes raekke siger. AgBr er svagt gult. */
    St.def("Br-",        { M: 79.9, formel: "Br", q: -1, navn: "bromidioner", atomer: { Br: 1 } });
    St.def("AgBr(s)",    { M: 187.8, formel: "AgBr", fase: "s", farve: { r: 246, g: 238, b: 186 }, navn: "sølvbromid", atomer: { Ag: 1, Br: 1 } });

    St.reaktion({ id: "pbso4",  venstre: [[1, "Pb2+"], [1, "SO42-"]],  hoejre: [[1, "PbSO4(s)"]],   slags: "faeld", K: 1.6e-2, fart: 3 });
    St.reaktion({ id: "pboh2",  venstre: [[1, "Pb2+"], [2, "OH-"]],    hoejre: [[1, "Pb(OH)2(s)"]], slags: "faeld", K: 1.4e-6, fart: 3 });
    St.reaktion({ id: "pbco3",  venstre: [[1, "Pb2+"], [1, "CO32-"]],  hoejre: [[1, "PbCO3(s)"]],   slags: "faeld", K: 7.4e-8, fart: 3 });
    St.reaktion({ id: "ag2so4", venstre: [[2, "Ag+"], [1, "SO42-"]],   hoejre: [[1, "Ag2SO4(s)"]],  slags: "faeld", K: 12000, fart: 2 });
    St.reaktion({ id: "ag2o",   venstre: [[2, "Ag+"], [2, "OH-"]],     hoejre: [[1, "Ag2O(s)"], [1, "H2O"]], slags: "faeld", K: 4e-4, fart: 3 });
    St.reaktion({ id: "ag2co3", venstre: [[2, "Ag+"], [1, "CO32-"]],   hoejre: [[1, "Ag2CO3(s)"]],  slags: "faeld", K: 8.5e-3, fart: 3 });
    St.reaktion({ id: "agscn",  venstre: [[1, "Ag+"], [1, "SCN-"]],    hoejre: [[1, "AgSCN(s)"]],   slags: "faeld", K: 1e-6, fart: 4 });
    St.reaktion({ id: "cuco3",  venstre: [[1, "Cu2+"], [1, "CO32-"]],  hoejre: [[1, "CuCO3(s)"]],   slags: "faeld", K: 1.4e-4, fart: 3 });
    St.reaktion({ id: "mgco3",  venstre: [[1, "Mg2+"], [1, "CO32-"]],  hoejre: [[1, "MgCO3(s)"]],   slags: "faeld", K: 6.8, fart: 2 });
    St.reaktion({ id: "znco3",  venstre: [[1, "Zn2+"], [1, "CO32-"]],  hoejre: [[1, "ZnCO3(s)"]],   slags: "faeld", K: 1.5e-4, fart: 3 });
    St.reaktion({ id: "baso4",  venstre: [[1, "Ba2+"], [1, "SO42-"]],  hoejre: [[1, "BaSO4(s)"]],   slags: "faeld", K: 1.1e-4, fart: 4 });
    St.reaktion({ id: "baco3",  venstre: [[1, "Ba2+"], [1, "CO32-"]],  hoejre: [[1, "BaCO3(s)"]],   slags: "faeld", K: 2.6e-3, fart: 3 });
    St.reaktion({ id: "agbr",   venstre: [[1, "Ag+"], [1, "Br-"]],     hoejre: [[1, "AgBr(s)"]],    slags: "faeld", K: 5.4e-7, fart: 4 });

    /* ----- Substitutionen og det, der foelger af den (K5) ------------------
       C6H14 + Br2 -> C6H13Br + HBr, og den loeber KUN i lys.

       Lyset er drivkraften og ikke en betingelse: farten er
       fart + fartLys · lys, og fart er nul. Saa staar reaktionen helt
       stille i alufolien (lys = 0), gaar langsomt i lokalets lys
       (rumLys = 0,01 i sc6.8's BORD_VALG, tidskonstant omkring et
       kvarter) og er faerdig paa en halv snes sekunder under lampen
       (lys = 1, tidskonstant 8 s) - de samme tal som den gamle sc6.8's
       LYS.k = 0,12.

       Stoffet hedder "hexan" og ikke "C6H14": det ER oploesningsmidlet
       i tabellen, og et stof har ét navn. Formlen staar i dets `formel`.

       fase: "hexan" er ikke til pynt. Hexanen er REAGENS her, og et
       oploesningsmiddel taelles ikke i n (tilsaet springer fase "l"
       over), saa reaktionen ville ellers ogsaa loebe i en vandfase, hvor
       der slet ikke er noget hexan. Til gengaeld er det gratis, at
       hexanen er uudtoemmelig: 5 mL hexan er 38 mmol mod brommets 50
       µmol, saa den ER i praksis konstant - som vandet er det i sin egen
       autoprotolyse.

       HBr er en staerk syre og dissocierer fuldstaendigt, saa snart den
       er naaet ned i vandet. Reaktionen har ioner paa hoejre side, saa
       den loeber af sig selv kun i vandfasen (Stof.iFase). */
    St.reaktion({ id: "substitution", venstre: [[1, "hexan"], [1, "Br2"]], hoejre: [[1, "C6H13Br"], [1, "HBr"]],
        slags: "fuld", fart: 0, fartLys: 0.12, dH: -60, fase: "hexan" });
    St.reaktion({ id: "hbr", venstre: [[1, "HBr"]], hoejre: [[1, "H+"], [1, "Br-"]],
        slags: "fuld", fart: 8, dH: -85 });

    /* Redox mellem ioner: jern(III) og kobber(II) oxiderer iodid til iod */
    St.reaktion({ id: "fe_i",  venstre: [[2, "Fe3+"], [2, "I-"]], hoejre: [[2, "Fe2+"], [1, "I2"]], slags: "fuld", fart: 1.5, dH: -20 });
    St.reaktion({ id: "cu_i",  venstre: [[2, "Cu2+"], [4, "I-"]], hoejre: [[2, "CuI(s)"], [1, "I2"]], slags: "fuld", fart: 2, dH: -30 });
    /* Jern(III) og carbonat: hydroxid faelder, og carbonatet bliver til CO2 */
    St.reaktion({ id: "fe_co3", venstre: [[2, "Fe3+"], [3, "CO32-"], [3, "H2O"]], hoejre: [[2, "Fe(OH)3(s)"], [3, "CO2(g)"]], slags: "fuld", fart: 2, dH: -10 });

    /* ----- Ascorbinsyre og de faste salte til ligevaegtsforsoeget ------------
       Indgrebene i Fe3+ + SCN- = FeSCN2+ er: mere Fe3+ (fast Fe(NO3)3), mere
       SCN- (fast KSCN), faerre Fe3+ (ascorbinsyre reducerer til Fe2+) og
       faerre SCN- (AgNO3 faelder AgSCN, som allerede staar ovenfor).

       Ascorbinsyre er i virkeligheden ogsaa en svag syre (pKa1 = 4,1). Den
       ligevaegt er ikke med her, fordi forsoeget handler om jernthiocyanatet,
       og en syre-base-ligevaegt oveni ville flytte pH uden at laere noget
       bort. Skal den med senere, er det én linje som "hac" ovenfor. */
    St.def("Asc",    { M: 176.1, formel: "C₆H₈O₆", kort: "Asc", q: 0, navn: "ascorbinsyre", atomer: { C: 6, H: 8, O: 6 } });
    St.def("DHA",    { M: 174.1, formel: "C₆H₆O₆", kort: "DHA", q: 0, navn: "dehydroascorbinsyre", atomer: { C: 6, H: 6, O: 6 } });
    St.def("Asc(s)", { M: 176.1, formel: "C₆H₈O₆", kort: "Asc", fase: "s", korn: true, farve: { r: 245, g: 245, b: 240 }, navn: "ascorbinsyre", atomer: { C: 6, H: 8, O: 6 } });
    St.def("Fe(NO3)3(s)", { M: 241.9, formel: "Fe(NO₃)₃", fase: "s", korn: true, farve: { r: 210, g: 180, b: 130 }, navn: "jern(III)nitrat", atomer: { Fe: 1, N: 3, O: 9 } });
    St.def("KSCN(s)",     { M: 97.2, formel: "KSCN", fase: "s", korn: true, farve: { r: 245, g: 245, b: 240 }, navn: "kaliumthiocyanat", atomer: { K: 1, S: 1, C: 1, N: 1 } });

    St.reaktion({ id: "asc_s",  venstre: [[1, "Asc(s)"]],        hoejre: [[1, "Asc"]],                    slags: "oploes", fart: 0.3, dH: 10 });
    St.reaktion({ id: "feno33", venstre: [[1, "Fe(NO3)3(s)"]],   hoejre: [[1, "Fe3+"], [3, "NO3-"]],      slags: "oploes", fart: 0.3, dH: -40 });
    St.reaktion({ id: "kscn_s", venstre: [[1, "KSCN(s)"]],       hoejre: [[1, "K+"], [1, "SCN-"]],        slags: "oploes", fart: 0.4, dH: 24 });

    /* Ascorbinsyre reducerer jern(III) til jern(II), saa komplekset falder fra
       hinanden og farven bliver lysere. E0(DHA/Asc) = 0,06 V mod 0,77 V for
       Fe3+/Fe2+, saa den gaar til hoejre. */
    St.reaktion({ id: "asc_fe", venstre: [[2, "Fe3+"], [1, "Asc"]], hoejre: [[2, "Fe2+"], [1, "DHA"], [2, "H+"]], slags: "fuld", fart: 1.2, dH: -25 });

    /* ----- Hex-1-en: paaskeaegget i sc6.8 (K5, tredje session) -------------
       Den gamle sc6.8 havde en flaske hex-1-en ved siden af hexanen. Den
       hoerer ikke til forsoeget: haeldes den paa bromvand, og der rystes,
       forsvinder farven paa faa sekunder - OGSAA i moerke - fordi Br2
       laegges til dobbeltbindingen:

           C6H12 + Br2  ->  C6H12Br2        (addition, uden lys)

       Der dannes hverken HBr eller bromid, saa vandfasen bliver ikke sur,
       og AgNO3 giver ingenting. Det er det, der skiller en addition fra
       en substitution, og det er pointen med paaskeaegget.

       Hex-1-en er et oploesningsmiddel som hexanen: det ER fasen og er
       reagens i sin egen fase (fase: "hexen"), saa additionen loeber kun
       dér og aldrig i vandet. Massefylden er den rigtige, 0,673 g/mL, og
       fasens tone er hexanens - de to kan ikke skelnes med oejet. Farten er
       den gamle sc6.8's ADDITION.k = 0,35 pr. sekund, og der er intet
       fartLys: additionen er ligeglad med lyset.

       To organiske vaesker i det samme glas blander sig og deler fase2, og
       fasen hedder den, der er mest af (M14). Haeldes hex-1-en i et glas,
       der allerede har mere hexan, er fasen hexan, og saa loeber
       additionen ikke - en graense, der er skrevet i sc6.8's README.

       Stofferne staar SIDST i tabellen. De er ikke ioner og faar ingen
       kuglefarve, men en ny post midt i raekken flytter raekkefoelgen, og
       det er den, kuglefarverne vaelges efter (F83, M15). */
    St.def("hexen", { M: 84.2, formel: "C₆H₁₂", fase: "l", navn: "hex-1-en", atomer: { C: 6, H: 12 },
        model: { kaede: 6, dobbelt: 0 },
        solvent: { massefylde: 0.67, kogepunkt: 63, farve: { r: 238, g: 241, b: 240, a: 0.34 } } });
    St.def("C6H12Br2", { M: 244.0, formel: "C₆H₁₂Br₂", q: 0, navn: "1,2-dibromhexan", atomer: { C: 6, H: 12, Br: 2 },
        fordeling: { hexan: 5000, hexen: 5000 },
        model: { kaede: 6, paa: { 0: "Br", 1: "Br" } } });
    St.reaktion({ id: "addition", venstre: [[1, "hexen"], [1, "Br2"]], hoejre: [[1, "C6H12Br2"]],
        slags: "fuld", fart: 0.35, dH: -120, fase: "hexen" });

    /* ----- Kobber og dibrom, ammoniak og kobberkomplekset (K6, sc2.6) -------
       Kobberspaaner og bromvand i en konisk kolbe med prop:

           Cu(s) + Br2  ->  Cu2+ + 2 Br-            (kun paa overfladen)

       Reaktionen staar her som en navngiven reaktion og ikke som et
       redoxpar Br2/Br-, som tabellen ellers ville aflede den af (St.par):
       den afledte fart regnes af forskellen i E0 (0,75 V giver 0,9 pr.
       sekund), og saa ville bromvandet vaere farveloest, foer proppen var
       i. Det er metallets OVERFLADE, der reagerer, og brommet skal hen til
       den - det er dét, rystningen goer, og det er hele pointen i »prop i
       og ryst«. Farten er derfor lille i ro (0,004 pr. sekund: en
       tidskonstant paa fire minutter, saa farven gaar af sig selv paa et
       kvarter, hvis kolben bare staar) og stor, naar der rystes
       (fartRyst 0,3: fuld rystning er en tidskonstant paa godt tre
       sekunder, og tyve sekunders rystning fjerner farven - den gamle
       sc2.6's tal). Et par ville desuden have givet brommet fem
       reaktioner med andre metaller, intet forsoeg beder om. ΔH er
       tabelvaerdien, -176 kJ/mol (ΔfH for Cu2+, Br- og Br2(aq)). Kobberet
       har stykker, saa det bliver i kolben, naar kobberbromidet haeldes
       over i reagensglassene. */
    St.reaktion({ id: "cu_br2", venstre: [[1, "Cu(s)"], [1, "Br2"]], hoejre: [[1, "Cu2+"], [2, "Br-"]],
        slags: "fuld", fart: 0.004, fartRyst: 0.3, dH: -176 });

    /* Ammoniak er en svag base: NH3 + H2O = NH4+ + OH-, Kb = 1,8·10^-5 M
       = 1,8·10^-2 mM, og 2 M ammoniakvand har pH 11,8.

       Den staar som BASE og ikke som ammoniumionens syre (NH4+ = NH3 + H+,
       som ethansyren staar), og det er ikke en smagssag. En reaktion med
       vand paa HOEJRE side kan ikke loebe baglaens - graenser() saetter
       min = 0 for et oploesningsmiddel - saa syreformens afledte
       baseudgave (NH4+ + OH- = NH3 + H2O) kan aldrig lave OH- af NH3.
       Hydroxidionerne skulle saa komme gennem vandets autoprotolyse, og
       den leverer hoejst Kw/[OH-] pr. skridt, saa [OH-]^2 vokser lineaert
       med tiden. Maalt: med syreformen staar 2 M ammoniak efter et minut
       med [OH-] = 8,5·10^-6 M og pH 8,9, og det lyseblaa bundfald kom
       aldrig; med vandet paa VENSTRE side laver basen sine egne
       hydroxidioner, og det er 6,0·10^-3 M og pH 11,8, som det skal. En
       svag base, der kun skal bruge faa hydroxidioner, klarer sig uden:
       0,1 M acetat naar pH 8,95 paa et minut (rigtigt: 8,9). ΔH er
       ioniseringsvarmen, +4 kJ/mol.

       Kobberkomplekset: Cu2+ + 4 NH3 = [Cu(NH3)4]2+, β4 = 5·10^13 M^-4 =
       50 mM^-4. Ligevaegten er én reaktion med fire
       ligander og ikke fire trin - trinene er der i virkeligheden, men
       ved det overskud, en elev drypper i, er det kun det sidste, der
       ses. Og saa sker der noget, den gamle sc2.6 ikke viste, men som
       enhver laerebog naevner: de foerste draaber giver et LYSEBLAAT
       BUNDFALD af Cu(OH)2 (ammoniakken er en base, og kobber(II)hydroxid
       er tungtoploeseligt), som oploeses igen i overskud af ammoniak til
       den moerkeblaa oploesning. Det kommer af sig selv af de tre
       ligevaegte og de tal, der allerede staar i tabellen - ingen har
       skrevet det.

       log β4 er 12,6-13,7 i tabellerne; her staar 13,7 (Kf = 5·10^13
       M^-4, som i Chang). Tallet afgoer, hvor meget ammoniak der skal til,
       foer bundfaldet er vaek, og ved den lave ende bliver det aldrig
       vaek ved draabevis tilsaetning (maalt med en ligevaegtsregning af
       alle syv stoffer, K6).

       Komplekset er moerkeblaat: ε er omkring 50-60 M^-1 cm^-1 ved 600 nm,
       altsaa k = 0,06, fem gange Cu2+'s. Farven er den gamle sc2.6's
       (30, 58, 190) rundet til (30, 60, 190), og den er valgt, saa den
       ikke flytter én eneste af de farveloese ioners kugler i zoomboblen
       (F83: et nyt farvet stof gaar ind i »taget«-listen) - maalt paa
       hele tabellen. NH4+ er en ny farveloes ion og staar derfor SIDST;
       naermeste par er nu 84 (Ag+/NH4+), foer 86 (Mg2+/Br-).

       I zoomboblen er ammoniakken og komplekset MOLEKYLER (K6's tredje
       session): N med sine tre H, og kobberet med fire af dem om sig.
       Brinterne sidder som en vifte paa den ene side af N, saa det
       ledige elektronpar peger den anden vej - det er den side, der
       saetter sig paa kobberet. Kompleksets fire N er dets pladser (1-4),
       og en ligand, der kommer, drejer, saa dens vifte vender udad, som
       den goer i komplekset. Modellen er et fladt billede: komplekset er
       kvadratisk plant, og det er netop det, der kan tegnes i to
       dimensioner. Reaktionerne er trinvis: liganderne saetter sig én ad
       gangen i boblen, som i den gamle sc2.6. */
    St.def("NH3",        { M: 17.0, formel: "NH₃", q: 0, navn: "ammoniak", atomer: { N: 1, H: 3 },
        model: { atomer: [["N", 0, 0, true], ["H", 2.3, -3.98], ["H", 4.6, 0], ["H", 2.3, 3.98]],
                 bindinger: [[0, 1], [0, 2], [0, 3]] } });
    St.def("Cu(NH3)42+", { M: 131.7, formel: "[Cu(NH₃)₄]", q: 2, navn: "tetraamminkobber(II)ioner",
        atomer: { Cu: 1, N: 4, H: 12 }, farve: { r: 30, g: 60, b: 190 }, k: 0.06,
        model: {
            atomer: [["Cu", 0, 0, true],
                ["N", 10.5, 0, true], ["H", 12.8, -3.98], ["H", 15.1, 0], ["H", 12.8, 3.98],
                ["N", 0, 10.5, true], ["H", 3.98, 12.8], ["H", 0, 15.1], ["H", -3.98, 12.8],
                ["N", -10.5, 0, true], ["H", -12.8, 3.98], ["H", -15.1, 0], ["H", -12.8, -3.98],
                ["N", 0, -10.5, true], ["H", -3.98, -12.8], ["H", 0, -15.1], ["H", 3.98, -12.8]],
            bindinger: [[0, 1], [1, 2], [1, 3], [1, 4], [0, 5], [5, 6], [5, 7], [5, 8],
                        [0, 9], [9, 10], [9, 11], [9, 12], [0, 13], [13, 14], [13, 15], [13, 16]],
            pladser: { 1: [10.5, 0], 2: [0, 10.5], 3: [-10.5, 0], 4: [0, -10.5] }
        } });
    St.def("NH4+",       { M: 18.0, formel: "NH₄", q: 1, navn: "ammoniumioner", atomer: { N: 1, H: 4 } });
    St.reaktion({ id: "nh3", venstre: [[1, "NH3"], [1, "H2O"]], hoejre: [[1, "NH4+"], [1, "OH-"]], slags: "ligevaegt", K: 1.8e-2, fart: 25, dH: 4 });
    St.reaktion({ id: "cu_nh3", venstre: [[1, "Cu2+"], [4, "NH3"]], hoejre: [[1, "Cu(NH3)42+"]], slags: "ligevaegt", K: 50, fart: 6, dH: -92, trinvis: true });
    /* Bundfaldet oploeses DIREKTE i ammoniakken. Reaktionen er summen af
       de to ovenfor (oploeselighedsproduktet og komplekset), og K er
       deres produkt, regnet her, saa de tre ikke kan komme ud af trit.
       Den er ikke kemi, der mangler - den er en VEJ, der mangler, af
       samme grund som svage syrers afledte baseudgave (St.reaktion):
       ad omvejen skal kobberet gennem frie Cu2+, og dem er der hoejst
       Ksp/[OH-]^2 af - omkring 10^-10 mM i ammoniakvand. Saa kunne
       bundfaldet hverken oploeses i overskud af ammoniak eller dannes af
       komplekset, og glasset blev staaende med det, der tilfaeldigvis
       var dannet foerst. */
    (function () {
        var K = { cuoh2: 0, cu_nh3: 0 };
        St.REAKTIONER.forEach(function (rx) { if (K[rx.id] === 0) K[rx.id] = rx.K; });
        St.reaktion({ id: "cuoh2_nh3", venstre: [[1, "Cu(OH)2(s)"], [4, "NH3"]], hoejre: [[1, "Cu(NH3)42+"], [2, "OH-"]],
            slags: "ligevaegt", K: K.cuoh2 * K.cu_nh3, fart: 2, trinvis: true });
    }());

    /* ----- Jern i staaluld og permanganat (K8, sc8.6) ----------------------
       Staalulden opleses i syre, og jern(II)ionerne titreres med
       kaliumpermanganat:

           Fe(s) + 2 H+  ->  Fe2+ + H2(g)                    (varm syre)
           MnO4- + 5 Fe2+ + 8 H+  ->  Mn2+ + 5 Fe3+ + 4 H2O  (straks)

       STAALULDEN er et materiale (M13): den vejes i gram og er 98,5 %
       jern - den gamle sc8.6's tal - og resten (kulstof og det, der ellers
       er i staal) bliver liggende som sorte fnug, naar jernet er oploest.
       Opleesningen er derfor en reaktion med masseandele som koefficienter
       og ikke et redoxpar: pr. mikrogram staaluld er der FE µmol jern
       (0,985 / 55,845). Atomerne paa staalulden er det samme tal, saa
       reaktionen er afstemt i jern og brint, og vilkaaret tilsat: "Fe(s)"
       taeller jernet, uanset om det stadig sidder i uldet eller er blevet
       til ioner.

       Farten er den gamles: meget langsomt i kold syre og faerdig paa et
       halvt minut paa varmepladen. Det er aktiveringsenergien (Ea, stof.js):
       0,0175 pr. sekund ved 20 °C og 48 kJ/mol giver 0,02 ved 22 °C og 0,5
       ved 80 °C - den gamle sc8.6 havde 0,012 og 0,3 i en lineaer
       interpolation mellem de to temperaturer. ΔH er -89 kJ pr. mol jern.

       PERMANGANATEN reagerer straks med jern(II)ionerne (fart 100 pr.
       sekund), og det er den, der goer en titrering mulig: saa laenge der
       er Fe2+, forsvinder hver draabe, og den foerste draabe for meget
       farver kolben svagt lyserød. Draaben lander i et lag i toppen
       (beholder.js) sammen med lidt af kolbens indhold og reagerer DER: med
       meget jern(II) er den vaek med det samme, taet paa endepunktet bliver
       den haengende som en lilla sky, til kolben rystes - den gamle
       sc8.6's »lokale sky«, uden en linje kode til den.

       CHLORID oxideres ogsaa af permanganat, og det er grunden til, at man
       titrerer i svovlsyre og ikke i saltsyre. Mens der er jern(II) i
       kolben, gaar en del af permanganaten til chlorid (induceret
       oxidation, Zimmermann-Reinhardt). Den staar som ÉN reaktion med
       jernet, hvor en sekstendedel af elektronerne tages fra chlorid
       (fe_mno4_cl), og ikke som to reaktioner, der konkurrerer: to
       reaktioner, der koeres efter hinanden i hvert billede, deler efter
       billedets laengde, og saa ville andelen vaere 4 % ved 60 billeder i
       sekundet og 9 % ved 120. En sekstendedel (6,25 %) er naer den gamle
       sc8.6's KLOR.andel (7 %) og kan skrives eksakt i binaere tal, saa
       reaktionen er afstemt i ladning og atomer uden afrunding. Resultatet
       bliver 5 / 4,6875 = 106,7 %. Med under 50 mM chlorid er det den rene
       jernreaktion. Bagefter forsvinder overskuddet langsomt (0,06 pr.
       sekund, den gamles KLOR.fald), saa farven ikke er blivende. Dichlor
       er en gas og bobler ud; den har ingen farve i tabellen, for en farve
       paa et stof, der ikke er fast, flytter rundt paa ionernes kugler i
       zoomboblen (F83).

       Mn2+ er (naesten) farveloes og en ny ion. Den staar SIDST, som Br-
       (K5) og NH4+ (K6), saa ingen anden ions kuglefarve flytter sig. */
    var FE = 0.985 / 55.845;
    St.def("staaluld", { gram: true, fase: "s", korn: true, stykker: true, navn: "ståluld", form: "flage",
        farve: { r: 152, g: 154, b: 160 }, andele: { "Fe(s)": 0.985 }, atomer: { Fe: FE } });
    /* Det, der bliver tilbage, naar jernet er oploest: 1,5 % af massen som
       sorte fnug. Et materiale uden navngivne bestanddele (andele: {}), saa
       det heller ikke er en kugle i zoomboblen. */
    St.def("staaluldrest", { gram: true, fase: "s", korn: true, stykker: true, navn: "rest af ståluld", form: "flage",
        farve: { r: 42, g: 42, b: 46 }, andele: {} });
    St.def("Cl2(g)", { formel: "Cl₂", fase: "g", navn: "dichlor", atomer: { Cl: 2 } });
    St.def("Mn2+",   { M: 54.94, formel: "Mn", q: 2, navn: "mangan(II)ioner", atomer: { Mn: 1 } });
    St.reaktion({ id: "staaluld", venstre: [[1, "staaluld"], [2 * FE, "H+"]], hoejre: [[FE, "Fe2+"], [FE, "H2(g)"], [0.015, "staaluldrest"]],
        slags: "fuld", fart: 0.0175, Ea: 48, dH: -89 * FE });
    St.reaktion({ id: "fe_mno4", venstre: [[1, "MnO4-"], [5, "Fe2+"], [8, "H+"]], hoejre: [[1, "Mn2+"], [5, "Fe3+"], [4, "H2O"]],
        slags: "fuld", fart: 100, dH: -110, betingelse: function (o) { return St.konc(o, "Cl-") < 50; } });
    /* Den inducerede: i saltsyre tager permanganaten en sekstendedel af
       sine elektroner fra chlorid, mens der er jern(II) */
    St.reaktion({ id: "fe_mno4_cl", venstre: [[1, "MnO4-"], [4.6875, "Fe2+"], [0.3125, "Cl-"], [8, "H+"]],
        hoejre: [[1, "Mn2+"], [4.6875, "Fe3+"], [0.15625, "Cl2(g)"], [4, "H2O"]],
        slags: "fuld", fart: 100, dH: -110, min: { "Cl-": 50 } });
    St.reaktion({ id: "mno4_cl", venstre: [[2, "MnO4-"], [10, "Cl-"], [16, "H+"]], hoejre: [[2, "Mn2+"], [5, "Cl2(g)"], [8, "H2O"]],
        slags: "fuld", fart: 0.06 });

    /* ----- Fedt i chips: formaling og udtraek (K9, sc6.9) -------------------
       M13 lagde materialet ind (chips er 0,34 fedt og 0,013 salt) og
       sagde, at selve udtraekket hoerer til forsoeget: hvor knust, hvilket
       oploesningsmiddel, hvor laenge der roeres. Det er her - og det er
       kemi og ikke et forsoeg, saa det er data.

       FORMALINGEN er en reaktion: chips -> chipskrummer, med de samme
       andele (knuste chips er de samme chips). Den staar helt stille, til
       en pistil knuser i morteren (fartKnus, bord.stoed), og den loeber i
       en toer beholder (toer). Hvor godt chipsene er knust, er altsaa en
       TILSTAND - andelen af krummer - og ikke et tal, forsoeget holder
       styr paa: morteren kan spoerges, og det kan baegerglasset ogsaa.
       0,45 pr. sekund: én tur med pistillen (1,6 s) knuser halvdelen, fire
       ture 94 % - den gamle sc6.9 havde 2600 tegneenheder med musen til
       fuld knusning og kraevede halvdelen, foer chipsene kunne haeldes over.

       UDTRAEKKET er den reaktion, M13 skrev: 1 chips -> 0,34 fedt + 0,66
       chipsrest, med masseandele som koefficienter. Den loeber KUN i
       heptan (fase), og det er hele forsoegets pointe: fedtet er upolaert
       og oploeses i det upolaere heptan. Farten er den gamles (model.js):
       fuld omroering giver (0,3 + 0,7 · knust) / 1,5 pr. sekund, altsaa
       0,2 for hele chips og 0,67 for knuste, og uden omroering 4 % af det
       (diffusion). Omroeringen er rystningen (fartRyst): glasstaven giver
       ryst 0,6, saa fartRyst er farten ved fuld omroering / 0,6. Hvor godt
       chipsene er knust, afgoeres af, hvor meget der er af hver - to
       reaktioner, én for hver form, og ingen formel for »knusningsgrad«.

       Den gamle lod desuden heptan kun naa 97 % af fedtet og hele chips
       kun 85 %. Her naar heptan det hele med tiden - det, der bliver
       tilbage, bliver det i filteret (bord.js, filtreringen), og hele
       chips er bare langsomme. Resultatet er naesten det samme: ca. 29 %
       uden skylning, som den gamle, og ca. 33 % med, hvor den gamle sagde
       32 (dens README).

       I VAND oploeses kun saltet: chips -> Na+ + Cl- + udvaskede chips.
       Koefficienterne er masseandele omregnet til mol: 0,013 g NaCl pr. g
       chips er 0,013 / 58,44 = 2,2245·10⁻⁴ µmol pr. µg. Fedtet bliver i
       chipsene, og resultatet bliver omkring 1 % (den gamles tal).

       Stofferne staar SIDST og har ingen kuglefarve: heptan har sin farve i
       solvent, fedtet har ingen, og de to materialer er faste stoffer (F83,
       M14). Ingen ions kugle flytter sig. */
    St.def("heptan", { M: 100.2, formel: "C₇H₁₆", fase: "l", navn: "heptan", atomer: { C: 7, H: 16 },
        model: { kaede: 7 },
        solvent: { massefylde: 0.68, kogepunkt: 98, farve: { r: 238, g: 241, b: 240, a: 0.34 } } });
    /* Knuste chips: de samme andele som hele. form: "krumme" tegner dem
       som smaa stykker (tegning.js), saa man kan se, at der er knust */
    St.def("chipskrummer", { gram: true, fase: "s", korn: true, bunke: true, navn: "knuste chips", form: "krumme",
        farve: { r: 222, g: 186, b: 116 }, andele: { "fedt": 0.34, "NaCl(s)": 0.013 }, atomer: { Na: SALT, Cl: SALT },
        stykke: stykke({ knust: true }) });
    /* Chips, der har givet deres salt fra sig i vand: 34 g fedt i 98,7 g */
    St.def("chipsudvasket", { gram: true, fase: "s", korn: true, bunke: true, navn: "udvaskede chips", form: "krumme",
        farve: { r: 218, g: 190, b: 132 }, andele: { "fedt": 0.3445 }, stykke: stykke({ knust: true }) });
    St.reaktion({ id: "chips_knus", venstre: [[1, "chips"]], hoejre: [[1, "chipskrummer"]],
        slags: "fuld", fart: 0, fartKnus: 0.45, toer: true, fase: "alle" });
    St.reaktion({ id: "chips_udtraek", venstre: [[1, "chips"]], hoejre: [[0.34, "fedt"], [0.66, "chipsrest"]],
        slags: "fuld", fart: 0.008, fartRyst: 0.333, fase: "heptan" });
    St.reaktion({ id: "krummer_udtraek", venstre: [[1, "chipskrummer"]], hoejre: [[0.34, "fedt"], [0.66, "chipsrest"]],
        slags: "fuld", fart: 0.027, fartRyst: 1.11, fase: "heptan" });
    St.reaktion({ id: "chips_salt", venstre: [[1, "chips"]], hoejre: [[SALT, "Na+"], [SALT, "Cl-"], [0.987, "chipsudvasket"]],
        slags: "fuld", fart: 0.008, fartRyst: 0.333, fartRoer: 0.3, fase: "vand" });
    St.reaktion({ id: "krummer_salt", venstre: [[1, "chipskrummer"]], hoejre: [[SALT, "Na+"], [SALT, "Cl-"], [0.987, "chipsudvasket"]],
        slags: "fuld", fart: 0.027, fartRyst: 1.11, fase: "vand" });

    /* ----- Phosphat og sulfid (K10, sc2.5 faeldning) -------------------------
       De to sidste anioner fra den gamle sc2.5 og de bundfald, de giver.
       PO4³⁻ og S²⁻ er FARVELOESE ioner og staar derfor HER, sidst i
       tabellen: kuglefarver vaelger graadigt i tabellens raekkefoelge, og
       sat ind midt i ionerne ville de flytte alle de efterfoelgende ioners
       kugler i zoomboblen (F83, M15, K5). Sidst flytter de kun sig selv.

       Opløselighedsprodukterne er litteraturens ved 25 °C, omregnet til
       mM (en faeldning med n ioner i formlen har K i mMⁿ):
         Ag3PO4      8,9·10⁻¹⁷ M⁴        gult
         Ba3(PO4)2   6·10⁻³⁹ M⁵          hvidt
         Cu3(PO4)2   1,4·10⁻³⁷ M⁵        lyseblaat
         FePO4       1,3·10⁻²² M²        gulhvidt
         Ag2S        6·10⁻⁵⁰ M³          sort
         CuS         6·10⁻³⁷ M²          sort
         Fe2S3       sat til 10⁻⁸⁸ M⁵    sort - den gamle sc2.5's »Fe₂S₃«.
                     Et rigtigt jern(III)sulfid er ustabilt (Fe³⁺ oxiderer
                     sulfid til svovl og FeS), men bundfaldet ER sort, og
                     det er den gamles svar i det frie forsoeg
       Farverne er den gamle sc2.5's (data.js, D.BUNDFALD). Motoren kender
       ikke hydrolysen af PO4³⁻ og S²⁻ - som carbonat er de ikke baser her
       - saa en draabe natriumphosphat giver phosphat og ikke hydroxid, og
       soelvet faelder som Ag3PO4 og ikke som Ag2O. Det er det, der ses paa
       folien. Barium og sulfid giver intet bundfald: BaS er letopløseligt. */
    St.def("PO43-",        { M: 94.97, formel: "PO₄", q: -3, navn: "phosphationer", atomer: { P: 1, O: 4 } });
    St.def("S2-",          { M: 32.06, formel: "S", q: -2, navn: "sulfidioner", atomer: { S: 1 } });
    St.def("Ag3PO4(s)",    { M: 418.6, formel: "Ag₃PO₄", fase: "s", farve: { r: 240, g: 204, b: 62 }, navn: "sølvphosphat", atomer: { Ag: 3, P: 1, O: 4 } });
    St.def("Ba3(PO4)2(s)", { M: 601.9, formel: "Ba₃(PO₄)₂", fase: "s", farve: { r: 240, g: 240, b: 234 }, navn: "bariumphosphat", atomer: { Ba: 3, P: 2, O: 8 } });
    St.def("Cu3(PO4)2(s)", { M: 380.6, formel: "Cu₃(PO₄)₂", fase: "s", farve: { r: 128, g: 192, b: 234 }, navn: "kobber(II)phosphat", atomer: { Cu: 3, P: 2, O: 8 } });
    St.def("FePO4(s)",     { M: 150.8, formel: "FePO₄", fase: "s", farve: { r: 236, g: 222, b: 168 }, navn: "jern(III)phosphat", atomer: { Fe: 1, P: 1, O: 4 } });
    St.def("Ag2S(s)",      { M: 247.8, formel: "Ag₂S", fase: "s", farve: { r: 30, g: 30, b: 32 }, navn: "sølvsulfid", atomer: { Ag: 2, S: 1 } });
    St.def("CuS(s)",       { M: 95.61, formel: "CuS", fase: "s", farve: { r: 28, g: 28, b: 30 }, navn: "kobber(II)sulfid", atomer: { Cu: 1, S: 1 } });
    St.def("Fe2S3(s)",     { M: 207.9, formel: "Fe₂S₃", fase: "s", farve: { r: 36, g: 33, b: 30 }, navn: "jern(III)sulfid", atomer: { Fe: 2, S: 3 } });
    St.reaktion({ id: "ag3po4",   venstre: [[3, "Ag+"], [1, "PO43-"]],  hoejre: [[1, "Ag3PO4(s)"]],    slags: "faeld", K: 8.9e-5, fart: 3 });
    St.reaktion({ id: "ba3po42",  venstre: [[3, "Ba2+"], [2, "PO43-"]], hoejre: [[1, "Ba3(PO4)2(s)"]], slags: "faeld", K: 6e-24, fart: 3 });
    St.reaktion({ id: "cu3po42",  venstre: [[3, "Cu2+"], [2, "PO43-"]], hoejre: [[1, "Cu3(PO4)2(s)"]], slags: "faeld", K: 1.4e-22, fart: 3 });
    St.reaktion({ id: "fepo4",    venstre: [[1, "Fe3+"], [1, "PO43-"]], hoejre: [[1, "FePO4(s)"]],     slags: "faeld", K: 1.3e-16, fart: 3 });
    St.reaktion({ id: "ag2s",     venstre: [[2, "Ag+"], [1, "S2-"]],    hoejre: [[1, "Ag2S(s)"]],      slags: "faeld", K: 6e-41, fart: 4 });
    St.reaktion({ id: "cus",      venstre: [[1, "Cu2+"], [1, "S2-"]],   hoejre: [[1, "CuS(s)"]],       slags: "faeld", K: 6e-31, fart: 4 });
    St.reaktion({ id: "fe2s3",    venstre: [[2, "Fe3+"], [3, "S2-"]],   hoejre: [[1, "Fe2S3(s)"]],     slags: "faeld", K: 1e-73, fart: 4 });

    /* ----- Paaskeaegget: hele boetten i glasset (M20) --------------------------
       Et pulverglas, der er faldet ned i et glas, er stadig et pulverglas:
       ét stykke glas, der ligger paa bunden og ikke oploeses. Det er et
       gram-stof, saa vaegten og panelet siger, hvad det vejer (glasset og
       det pulver, der var i det), og en GENSTAND (genstand: udstyrstypen),
       saa zoomboblen viser det som én stor kugle med »glas« paa, og glasset
       tegner boettens sprite liggende paa bunden. korn: det er hverken
       uklarhed eller et bundfald, et trin kan forveksle med et rigtigt;
       stykker: det bliver i glasset ved en haeldning og ryger med i
       affaldet. Ingen reaktioner - glas er det eneste herinde, der ikke
       reagerer. Fast og farvet flytter det ingen ions kugle. */
    St.def("pulverglas(s)", { gram: true, formel: "glas", fase: "s", korn: true, stykker: true, genstand: "pulverglas",
        farve: { r: 206, g: 224, b: 230 }, navn: "pulverglas" });

    /* ----- Titreringer til Kemiolympiaden (kemiol_eddikesyre) -------------
       Benzoesyre er titersubstansen, som koncentrationen af natriumhydroxid
       bestemmes med. Den er tungtopleselig i vand og let opleselig i
       ethanol, og derfor opleses den kun, naar der er ethanol i kolben
       (over 1 M, altsaa omkring 6 %). Omroereren goer arbejdet (fartRoer).
       Syrens Ks er 6,3·10⁻⁵ M (pKs 4,20) = 6,3·10⁻² mM. Ethanolens
       indflydelse paa pKs er ikke med. */
    St.def("HBz",  { M: 122.12, formel: "C₆H₅COOH", q: 0, navn: "benzoesyre", atomer: { C: 7, H: 6, O: 2 } });
    St.def("Bz-",  { M: 121.11, formel: "C₆H₅COO", q: -1, navn: "benzoationer", atomer: { C: 7, H: 5, O: 2 } });
    St.def("EtOH", { M: 46.07, formel: "C₂H₅OH", q: 0, navn: "ethanol", atomer: { C: 2, H: 6, O: 1 } });
    St.def("benzoesyre(s)", { M: 122.12, formel: "C₆H₅COOH", fase: "s", korn: true, farve: { r: 246, g: 246, b: 244 }, navn: "benzoesyre", atomer: { C: 7, H: 6, O: 2 } });
    St.reaktion({ id: "hbz_s", venstre: [[1, "benzoesyre(s)"]], hoejre: [[1, "HBz"]], slags: "oploes", fart: 0.02, fartRoer: 0.3, fartRyst: 0.3,
        betingelse: function (o) { return o.V > 0 && (o.n.EtOH || 0) / o.V > 1000; } });
    St.reaktion({ id: "hbz", venstre: [[1, "HBz"]], hoejre: [[1, "H+"], [1, "Bz-"]], slags: "ligevaegt", K: 6.3e-2, fart: 25 });

    /* ----- Iodometri (kemiol_klorin, oevelse 2) ----------------------------
       Iodat og hypochlorit oxiderer iodid til diiod i sur opløsning, og
       thiosulfat reducerer diiod igen. Uden iodid danner hypochlorit og
       chlorid dichlor med syre - derfor skal iodidet i kolben foerst.
       Stivelse taelles i µmol bindingssteder; komplekset er blaasort, og
       ligevaegten (K i pr. mM) goer farven synlig ned til faa µM diiod. */
    St.def("IO3-",     { M: 174.9, formel: "IO₃", q: -1, navn: "iodationer", atomer: { I: 1, O: 3 } });
    St.def("ClO-",     { M: 51.45, formel: "ClO", q: -1, navn: "hypochloritioner", atomer: { Cl: 1, O: 1 } });
    St.def("S2O32-",   { M: 112.13, formel: "S₂O₃", q: -2, navn: "thiosulfationer", atomer: { S: 2, O: 3 } });
    St.def("S4O62-",   { M: 224.26, formel: "S₄O₆", q: -2, navn: "tetrathionationer", atomer: { S: 4, O: 6 } });
    St.def("KIO3(s)",  { M: 214.0, formel: "KIO₃", fase: "s", korn: true, farve: { r: 247, g: 247, b: 245 }, navn: "kaliumiodat", atomer: { K: 1, I: 1, O: 3 } });
    St.def("stivelse", { M: 1, formel: "stivelse", q: 0, navn: "stivelse", atomer: {} });
    St.def("stivelseI2", { M: 254.8, formel: "stivelse-I₂", q: 0, navn: "stivelse med diiod", atomer: { I: 2 }, farve: { r: 12, g: 34, b: 82 }, k: 15, sen: true });
    St.reaktion({ id: "kio3_s", venstre: [[1, "KIO3(s)"]], hoejre: [[1, "K+"], [1, "IO3-"]], slags: "oploes", fart: 0.35, fartRoer: 0.4, fartRyst: 0.6 });
    St.reaktion({ id: "io3_i",  venstre: [[1, "IO3-"], [5, "I-"], [6, "H+"]], hoejre: [[3, "I2"], [3, "H2O"]], slags: "fuld", fart: 5 });
    St.reaktion({ id: "clo_i",  venstre: [[1, "ClO-"], [2, "I-"], [2, "H+"]], hoejre: [[1, "I2"], [1, "Cl-"], [1, "H2O"]], slags: "fuld", fart: 20 });
    St.reaktion({ id: "clo_cl", venstre: [[1, "ClO-"], [1, "Cl-"], [2, "H+"]], hoejre: [[1, "Cl2(g)"], [1, "H2O"]], slags: "fuld", fart: 1.5,
        betingelse: function (o) { return St.konc(o, "I-") < 0.5; } });
    St.reaktion({ id: "i2_s2o3", venstre: [[1, "I2"], [2, "S2O32-"]], hoejre: [[2, "I-"], [1, "S4O62-"]], slags: "fuld", fart: 100 });
    St.reaktion({ id: "stiv_i2", venstre: [[1, "stivelse"], [1, "I2"]], hoejre: [[1, "stivelseI2"]], slags: "ligevaegt", K: 50, fart: 25 });

    /* ----- Permanganat med oxalat og hydrogenperoxid (oevelse 3) -----------
       Oxalaten reagerer langsomt i kulden (Ea) og hurtigere, naar der er
       dannet mangan(II), som katalyserer reaktionen. */
    St.def("C2O42-",   { M: 88.02, formel: "C₂O₄", q: -2, navn: "oxalationer", atomer: { C: 2, O: 4 } });
    St.def("H2O2",     { M: 34.01, formel: "H₂O₂", q: 0, navn: "hydrogenperoxid", atomer: { H: 2, O: 2 } });
    St.def("K2C2O4(s)", { M: 184.23, formel: "K₂C₂O₄·H₂O", fase: "s", korn: true, farve: { r: 247, g: 247, b: 246 }, navn: "kaliumoxalat-monohydrat", atomer: { K: 2, C: 2, O: 5, H: 2 } });
    St.reaktion({ id: "oxalat_s", venstre: [[1, "K2C2O4(s)"]], hoejre: [[2, "K+"], [1, "C2O42-"], [1, "H2O"]], slags: "oploes", fart: 0.2, fartRoer: 0.5, fartRyst: 0.6 });
    St.reaktion({ id: "mno4_ox", venstre: [[2, "MnO4-"], [5, "C2O42-"], [16, "H+"]], hoejre: [[2, "Mn2+"], [10, "CO2(g)"], [8, "H2O"]], slags: "fuld", fart: 0.006, Ea: 60 });
    St.reaktion({ id: "mno4_ox_mn", venstre: [[2, "MnO4-"], [5, "C2O42-"], [16, "H+"]], hoejre: [[2, "Mn2+"], [10, "CO2(g)"], [8, "H2O"]], slags: "fuld", fart: 0.15, Ea: 60, min: { "Mn2+": 0.1 } });
    St.reaktion({ id: "mno4_h2o2", venstre: [[2, "MnO4-"], [5, "H2O2"], [6, "H+"]], hoejre: [[2, "Mn2+"], [5, "O2(g)"], [8, "H2O"]], slags: "fuld", fart: 20 });

    /* ----- EDTA og vandets hårdhed (oevelse 4) ------------------------------
       H2Y2- er EDTA. Komplekserne er saa staerke, at reaktionen loeber til
       ende. EBT er eriochromsort T: blaa over pH 6 og vinroed, naar den er
       bundet til en metalion. Ved pH 10 er den HIn2-, altsaa EBT med
       ladningen -2. K for indikatorens komplekser er de betingede
       konstanter ved pH 10 i pr. mM. */
    St.def("Ca2+",     { M: 40.08, formel: "Ca", q: 2, navn: "calciumioner", atomer: { Ca: 1 } });
    St.def("CaCO3(s)", { M: 100.09, formel: "CaCO₃", fase: "s", korn: true, farve: { r: 248, g: 248, b: 246 }, navn: "calciumcarbonat", atomer: { Ca: 1, C: 1, O: 3 } });
    St.def("H2Y2-",    { M: 290.2, formel: "H₂Y", q: -2, navn: "EDTA", atomer: { Y: 1, H: 2 } });
    St.def("CaY2-",    { M: 328.3, formel: "CaY", q: -2, navn: "calcium bundet til EDTA", atomer: { Ca: 1, Y: 1 } });
    St.def("MgY2-",    { M: 312.5, formel: "MgY", q: -2, navn: "magnesium bundet til EDTA", atomer: { Mg: 1, Y: 1 } });
    St.def("EBT",      { M: 461.4, formel: "EBT", q: -2, navn: "eriochromsort T", atomer: { E: 1 }, k: 40, kort: "EBT", former: ["EBT", "MgEBT", "CaEBT"], kugle: { r: 6, g: 102, b: 236 },
        indikator: { pKa: 5.8, syre: { r: 176, g: 26, b: 74 }, base: { r: 30, g: 64, b: 178 } } });
    St.def("MgEBT",    { M: 485.7, formel: "Mg-EBT", q: 0, kort: "Mg-EBT", former: ["EBT", "MgEBT", "CaEBT"], navn: "EBT med Mg²⁺", atomer: { Mg: 1, E: 1 }, farve: { r: 158, g: 18, b: 70 }, k: 40, sen: true });
    St.def("CaEBT",    { M: 501.5, formel: "Ca-EBT", q: 0, kort: "Ca-EBT", former: ["EBT", "MgEBT", "CaEBT"], navn: "EBT med Ca²⁺", atomer: { Ca: 1, E: 1 }, farve: { r: 190, g: 44, b: 70 }, k: 40, sen: true });
    /* Indikatoren er blandet med natriumchlorid 1:200 */
    St.def("EBT-blanding", { gram: true, fase: "s", korn: true, navn: "eriochromsort T i natriumchlorid", farve: { r: 92, g: 62, b: 92 }, atomer: { Na: 0.995 / 58.44 + 0.01 / 461.4, Cl: 0.995 / 58.44, E: 0.005 / 461.4 } });
    St.reaktion({ id: "ebt_s", venstre: [[1, "EBT-blanding"]], hoejre: [[0.005 / 461.4, "EBT"], [0.995 / 58.44 + 0.01 / 461.4, "Na+"], [0.995 / 58.44, "Cl-"]], slags: "fuld", fart: 1.2, fartRoer: 1 });
    St.reaktion({ id: "caco3_h", venstre: [[1, "CaCO3(s)"], [2, "H+"]], hoejre: [[1, "Ca2+"], [1, "CO2(g)"], [1, "H2O"]], slags: "fuld", fart: 0.5, fartRoer: 0.6 });
    St.reaktion({ id: "ca_edta", venstre: [[1, "Ca2+"], [1, "H2Y2-"]], hoejre: [[1, "CaY2-"], [2, "H+"]], slags: "fuld", fart: 100 });
    St.reaktion({ id: "mg_edta", venstre: [[1, "Mg2+"], [1, "H2Y2-"]], hoejre: [[1, "MgY2-"], [2, "H+"]], slags: "fuld", fart: 100 });
    St.reaktion({ id: "ca_mgy",  venstre: [[1, "Ca2+"], [1, "MgY2-"]], hoejre: [[1, "CaY2-"], [1, "Mg2+"]], slags: "fuld", fart: 30 });
    St.reaktion({ id: "mg_ebt",  venstre: [[1, "Mg2+"], [1, "EBT"]], hoejre: [[1, "MgEBT"]], slags: "ligevaegt", K: 250, fart: 25 });
    St.reaktion({ id: "ca_ebt",  venstre: [[1, "Ca2+"], [1, "EBT"]], hoejre: [[1, "CaEBT"]], slags: "ligevaegt", K: 6, fart: 25 });
    /* EDTA afgiver H+, og det skal bufferen naa at optage i samme skridt.
       Derfor staar EDTA og indikatoren foerst i raekkefoelgen, foer
       syre-base-ligevaegtene; ellers dykker pH et oejeblik ved omslaget. */
    ["ca_ebt", "mg_ebt", "ca_mgy", "mg_edta", "ca_edta"].forEach(function (id) {
        var L = St.REAKTIONER, i = L.map(function (x) { return x.id; }).indexOf(id);
        L.unshift(L.splice(i, 1)[0]);
    });

    /* ----- Mohrtitrering (kemiol_mohr) --------------------------------------
       2',7'-dichlorfluorescein er gulgroen i oploesning. Naar chloriden er
       brugt op, saetter den sig sammen med soelvioner paa bundfaldet og
       bliver lyseroed. Det er her en ligevaegt med to soelvioner: K er valgt,
       saa skiftet kommer omkring 0,03 mM fri Ag+, altsaa lige over de
       0,013 mM, der er i aekvivalenspunktet. Chlorid fortraenger den fra
       bundfaldet (cl_dcf), saa de lyseroede skyer, hvor draaben lander,
       forsvinder igen. Dextrinen holder kun bundfaldet
       svaevende og reagerer ikke. */
    St.def("DCF",      { M: 399.2, formel: "DCF", q: -2, navn: "dichlorfluorescein", atomer: { D: 1 }, kort: "DCF", former: ["DCF", "AgDCF"], farve: { r: 190, g: 222, b: 38 }, k: 62, sen: true });
    St.def("AgDCF",    { M: 614.9, formel: "Ag-DCF", q: 0, navn: "dichlorfluorescein på sølvchlorid", atomer: { Ag: 2, D: 1 }, kort: "DCF", former: ["DCF", "AgDCF"], farve: { r: 236, g: 92, b: 140 }, k: 75, sen: true });
    St.def("dextrin",  { M: 1000, formel: "dextrin", q: 0, navn: "dextrin", atomer: {} });
    St.def("dextrin(s)", { gram: true, fase: "s", korn: true, navn: "dextrin", farve: { r: 244, g: 238, b: 222 }, atomer: {} });
    St.reaktion({ id: "dextrin_s", venstre: [[1, "dextrin(s)"]], hoejre: [[0.001, "dextrin"]], slags: "fuld", fart: 0.8, fartRoer: 1 });
    St.reaktion({ id: "ag_dcf", venstre: [[2, "Ag+"], [1, "DCF"]], hoejre: [[1, "AgDCF"]], slags: "ligevaegt", K: 1100, fart: 25,
        betingelse: function (o) { return St.konc(o, "Cl-") < 0.1; } });
    St.reaktion({ id: "cl_dcf", venstre: [[1, "AgDCF"], [2, "Cl-"]], hoejre: [[2, "AgCl(s)"], [1, "DCF"]], slags: "fuld", fart: 25, min: { "Cl-": 0.1 } });
    /* Kaliumchromat er Mohrs egen indikator. Den er gul i oploesning, og naar
       chloriden er brugt op, faelder den foerste soelv(I) i overskud som
       roedbrunt soelvchromat. K er litteraturens 1,1·10⁻¹² M³ i mM³. Med 3 mM
       chromat begynder det ved 0,019 mM fri Ag+, lige over aekvivalenspunktet.
       daekke: lidt soelvchromat farver alt det hvide bundfald */
    St.def("CrO42-",   { M: 115.99, formel: "CrO₄", q: -2, navn: "chromationer", atomer: { Cr: 1, O: 4 }, farve: { r: 246, g: 206, b: 24 }, k: 0.22, sen: true });
    St.def("Ag2CrO4(s)", { M: 331.7, formel: "Ag₂CrO₄", fase: "s", farve: { r: 158, g: 62, b: 34 }, daekke: 1500, navn: "sølvchromat", atomer: { Ag: 2, Cr: 1, O: 4 } });
    St.reaktion({ id: "ag2cro4", venstre: [[2, "Ag+"], [1, "CrO42-"]], hoejre: [[1, "Ag2CrO4(s)"]], slags: "faeld", K: 1.1e-3, fart: 4 });
    St.reaktion({ id: "cl_ag2cro4", venstre: [[1, "Ag2CrO4(s)"], [2, "Cl-"]], hoejre: [[2, "AgCl(s)"], [1, "CrO42-"]], slags: "fuld", fart: 25, min: { "Cl-": 0.1 } });

    /* ----- Faremaerkning (GHS, nogenlunde) og Kemichaels advarsel -----------
       over: koncentrationen i mM, hvor trinnet gaelder (0 for faste stoffer).
       sig: det, Kemichael siger, foerste gang flasken tages.
       med: trinnet gaelder kun, naar ogsaa det navngivne stof er der (K8). */
    function fare(navn, liste) { St.STOFFER[navn].fare = liste; }
    fare("H2SO4", [{ over: 1000, maerker: ["aetsende"], sig: ["Koncentreret svovlsyre. Briller på.", "Syre i vand. Aldrig vand i syre, og lidt ad gangen."] }]);
    fare("HNO3",  [{ over: 1000, maerker: ["aetsende", "oxiderende"], sig: ["Koncentreret salpetersyre. Den giver brune dampe med metal.", "Det foregår i stinkskabet."] }]);
    /* K8: det foerste trin gaelder kun, naar der ER chlorid (med: "Cl-"):
       foer sagde Kemichael »Koncentreret saltsyre« ogsaa om 1 M svovlsyre.
       Uden chlorid er det en syre over 1 M, og 1 M svovlsyre (9 %) er
       irriterende og ikke aetsende (GHS07), som paa den gamle sc8.6's
       flaske. Med chlorid er alt som foer.
       F108: og med chlorid gaelder det oeverste trin foerst fra 25 %
       (7,7 M, massefylde 1,125), CLP's graense for aetsende saltsyre
       (H314, H335). Rigtig koncentreret saltsyre er 12 M (37 %) og damper;
       under 25 % goer den ikke maerkbart. Fra 1 M er det fortyndet saltsyre
       med udraabstegnet og sin egen replik - sc8.6's 2 M (7 %) og
       proeverummets 1 M. CLP klassificerer foerst saltsyre som irriterende
       fra 10 % (2,9 M), men motorens trin for en syre er 1 M, som for
       svovlsyren (K8), og det er det, der er valgt. */
    fare("H+",    [{ over: 7700, med: "Cl-", maerker: ["aetsende", "sundhedsfare"], sig: ["Koncentreret saltsyre. Den damper, og dampen ætser.", "Stinkskab, og låget på igen."] },
                   { over: 1000, med: "Cl-", maerker: ["sundhedsfare"], sig: ["Fortyndet saltsyre. Den irriterer huden og øjnene.", "Den damper ikke, men briller på alligevel."] },
                   { over: 1000, maerker: ["sundhedsfare"], sig: ["Syre. Den irriterer huden og øjnene.", "Briller på, og låget på igen."] },
                   { over: 500, maerker: ["sundhedsfare"] }]);
    /* K8: 0,02 M kaliumpermanganat er under graenserne for piktogrammer,
       men det giver brune pletter; det faste salt er brandnaerende,
       sundhedsskadeligt og miljoefarligt */
    fare("MnO4-", [{ over: 100, maerker: ["oxiderende", "sundhedsfare", "miljoe"], sig: ["Kaliumpermanganat. Det er brandnærende.", "Og det giver brune pletter på alt."] },
                   { over: 5, maerker: [], sig: ["Kaliumpermanganat giver brune pletter på huden.", "Handsker, og tør spild op med det samme."] }]);
    fare("OH-",   [{ over: 500, maerker: ["aetsende"], sig: ["Natriumhydroxid. Den ætser, og man mærker det for sent.", "Briller. Og skyl, hvis det kommer på huden."] },
                   { over: 50, maerker: ["sundhedsfare"] }]);
    fare("Pb2+",  [{ over: 1, maerker: ["kronisk", "miljoe"], sig: ["Bly(II)ioner. De hober sig op i kroppen.", "Vask hænder bagefter, og intet i afløbet."] }]);
    fare("Pb(NO3)2(s)", [{ over: 0, maerker: ["oxiderende", "kronisk", "miljoe"], sig: ["Bly(II)nitrat. Det hober sig op i kroppen.", "Intet i afløbet."] }]);
    fare("Ag+",   [{ over: 20, maerker: ["aetsende", "miljoe"], sig: ["Sølvioner giver sorte pletter på huden.", "De går væk. Om en uge."] }]);
    fare("CrO42-", [{ over: 5, maerker: ["kronisk", "sundhedsfare", "miljoe"], sig: ["Kaliumchromat er kræftfremkaldende.", "Handsker på, og intet i vasken."] }]);
    fare("Ba2+",  [{ over: 20, maerker: ["sundhedsfare"], sig: ["Bariumsalte er giftige at indtage.", "Ikke at man skulle drikke noget herinde."] }]);
    fare("Cu2+",  [{ over: 20, maerker: ["sundhedsfare", "miljoe"], sig: ["Kobber(II)ioner skal ikke i afløbet.", "Dunken til uorganisk affald."] }]);
    fare("CuSO4(s)", [{ over: 0, maerker: ["sundhedsfare", "miljoe"], sig: ["Kobbersulfat. Ikke i afløbet, og ikke i munden."] }]);
    fare("Fe3+",  [{ over: 100, maerker: ["sundhedsfare"] }]);
    fare("SCN-",  [{ over: 100, maerker: ["sundhedsfare"] }]);
    fare("I2",    [{ over: 5, maerker: ["sundhedsfare", "miljoe"] }]);
    /* K5: bromvand. Brom er det farligste paa bordet i sc6.8 - det aetser,
       det er giftigt at indaande, og det maa ikke i afloebet. */
    fare("Br2",   [{ over: 1, maerker: ["aetsende", "giftig", "miljoe"],
                     sig: ["Bromvand. Dampen ætser luftvejene.", "Det bliver i stinkskabet, og låget på igen."] }]);
    fare("C6H13Br", [{ over: 0.5, maerker: ["brandfarlig", "sundhedsfare", "miljoe"] }]);
    /* K6: ammoniakvand er aetsende fra 5 % (2,9 M) og irriterende under,
       saa 2 M ammoniak i draabeflasken har udraabstegnet */
    fare("NH3",   [{ over: 2900, maerker: ["aetsende", "miljoe"], sig: ["Koncentreret ammoniak. Den ætser, og dampen stikker.", "Stinkskab, og låget på igen."] },
                   { over: 580, maerker: ["sundhedsfare"], sig: ["Ammoniak. Den stikker i næsen.", "Lugt ikke til den."] }]);
    /* Oploesningsmidlet selv (M14): hexan er brandfarlig hele vejen ned */
    fare("hexan", [{ over: 0, maerker: ["brandfarlig", "sundhedsfare", "miljoe"],
                     sig: ["Hexan. Den brænder, og dampen brænder først.", "Ingen flamme på bordet, og låget på igen."] }]);
    /* K9: heptan (H225, H304, H315, H336, H410) - den gamle sc6.9's flaske
       havde de samme fire piktogrammer */
    fare("heptan", [{ over: 0, maerker: ["brandfarlig", "sundhedsfare", "kronisk", "miljoe"],
                      sig: ["Heptan. Den brænder, og dampen brænder først.", "Ingen flamme i nærheden, og låget på igen."] }]);
    /* K5: hex-1-en (H225, H304) og dibromhexanen, det bliver til */
    fare("hexen", [{ over: 0, maerker: ["brandfarlig", "kronisk"],
                     sig: ["Hex-1-en. Den brænder som hexanen.", "Og den hører ikke til forsøget."] }]);
    fare("C6H12Br2", [{ over: 0.5, maerker: ["sundhedsfare", "miljoe"] }]);
    fare("Na2CO3(s)", [{ over: 0, maerker: ["sundhedsfare"] }]);
    /* K7: gasserne i trykflaskerne (H220 og H270). En gas holdes aldrig i
       en oploesning - den bobler ud - saa maerkerne ses kun paa det, der
       rummer gas: trykflaskens etiket (som ogsaa har GHS04, gas under
       tryk, fordi det er flasken og ikke stoffet) og maaleglasset med gas
       i panelet (Stof.gasFaremaerker). */
    fare("H2(g)", [{ over: 0, maerker: ["brandfarlig"], sig: ["Dihydrogen brænder. Blandet med dioxygen knalder det.", "Ingen flamme ved flasken."] }]);
    fare("O2(g)", [{ over: 0, maerker: ["oxiderende"], sig: ["Dioxygen får alt til at brænde kraftigere.", "Ingen fedt og olie ved ventilen."] }]);
    fare("phph",  [{ over: 1, maerker: ["brandfarlig", "kronisk"], sig: ["Phenolphthalein er opløst i sprit.", "Ikke i nærheden af flammen."] }]);
    fare("Mg(s)", [{ over: 0, maerker: ["brandfarlig"], sig: ["Magnesium brænder med et lys, man ikke kigger på.", "Og det slukkes ikke med vand."] }]);
    fare("Zn(s)", [{ over: 0, maerker: ["brandfarlig", "miljoe"] }]);
    fare("Fe(s)", [{ over: 0, maerker: ["brandfarlig"] }]);
    fare("Fe(NO3)3(s)", [{ over: 0, maerker: ["oxiderende", "sundhedsfare"], sig: ["Jern(III)nitrat. Nitrat er oxiderende.", "Ikke sammen med noget, der kan braende."] }]);
    fare("KSCN(s)", [{ over: 0, maerker: ["sundhedsfare", "miljoe"], sig: ["Thiocyanat. Ikke sammen med syre.", "Så udvikler det blåsyre, og det er ikke en øvelse."] }]);
    /* Ascorbinsyre er C-vitamin og faar ikke maerke */
    fare("benzoesyre(s)", [{ over: 0, maerker: ["aetsende", "kronisk"], sig: ["Benzoesyre kan give alvorlig øjenskade.", "Brug briller, og undgå at indånde støvet."] }]);
    fare("EtOH", [{ over: 3000, maerker: ["brandfarlig"], sig: ["Ethanol er brandfarlig.", "Flasken holdes væk fra åben ild."] }]);

    /* ----- Redoxpar (standardpotentialer i V) --------------------------------- */
    St.par({ ox: "Mg2+", red: "Mg(s)", e: 2, E0: -2.37 });
    St.par({ ox: "Zn2+", red: "Zn(s)", e: 2, E0: -0.76 });
    St.par({ ox: "Fe2+", red: "Fe(s)", e: 2, E0: -0.44 });
    St.par({ ox: "Pb2+", red: "Pb(s)", e: 2, E0: -0.13 });
    St.par({ ox: "H+",   red: "H2(g)", e: 2, E0: 0, oxKoef: 2 });
    St.par({ ox: "Cu2+", red: "Cu(s)", e: 2, E0: 0.34 });
    St.par({ ox: "Fe3+", red: "Fe2+",  e: 1, E0: 0.77 });
    St.par({ ox: "Ag+",  red: "Ag(s)", e: 1, E0: 0.80 });
    /* DHA/Asc er ikke et redoxpar her. Halvreaktionen DHA + 2e⁻ + 2H⁺ -> Asc
       kraever hydroner for at stemme i ladning, og de udledte reaktioner
       mellem par regner ikke med H⁺. Ascorbinsyrens reduktion af jern(III)
       staar derfor som den navngivne reaktion "asc_fe" ovenfor, ligesom de
       oevrige redoxreaktioner mellem ioner. */
}());
