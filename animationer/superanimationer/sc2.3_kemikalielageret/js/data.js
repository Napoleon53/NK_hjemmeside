/* =====================================================================
   data.js - grundstofferne, ionerne og de 30 stoffer paa lageret

   Alt, der kan regnes ud, regnes ud her og ikke i fanerne: formlen
   foelger af ionernes ladninger, navnet af ionernes navne, og trinene
   og hjaelpen af, hvilken slags ioner stoffet er bygget af. Saa kan en
   opgave aldrig komme til at sige noget andet end resten af animationen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Det periodiske system, periode 1-6 (uden lanthaniderne) -----
       [symbol, dansk navn, periode, soejle 1-18, slags]
       slags: m metal, i ikke-metal, h halvmetal, a aedelgas */
    var PT = [
        ["H", "hydrogen", 1, 1, "i"], ["He", "helium", 1, 18, "a"],
        ["Li", "lithium", 2, 1, "m"], ["Be", "beryllium", 2, 2, "m"], ["B", "bor", 2, 13, "h"], ["C", "carbon", 2, 14, "i"],
        ["N", "nitrogen", 2, 15, "i"], ["O", "oxygen", 2, 16, "i"], ["F", "fluor", 2, 17, "i"], ["Ne", "neon", 2, 18, "a"],
        ["Na", "natrium", 3, 1, "m"], ["Mg", "magnesium", 3, 2, "m"], ["Al", "aluminium", 3, 13, "m"], ["Si", "silicium", 3, 14, "h"],
        ["P", "phosphor", 3, 15, "i"], ["S", "svovl", 3, 16, "i"], ["Cl", "chlor", 3, 17, "i"], ["Ar", "argon", 3, 18, "a"],
        ["K", "kalium", 4, 1, "m"], ["Ca", "calcium", 4, 2, "m"], ["Sc", "scandium", 4, 3, "m"], ["Ti", "titan", 4, 4, "m"],
        ["V", "vanadium", 4, 5, "m"], ["Cr", "chrom", 4, 6, "m"], ["Mn", "mangan", 4, 7, "m"], ["Fe", "jern", 4, 8, "m"],
        ["Co", "cobalt", 4, 9, "m"], ["Ni", "nikkel", 4, 10, "m"], ["Cu", "kobber", 4, 11, "m"], ["Zn", "zink", 4, 12, "m"],
        ["Ga", "gallium", 4, 13, "m"], ["Ge", "germanium", 4, 14, "h"], ["As", "arsen", 4, 15, "h"], ["Se", "selen", 4, 16, "i"],
        ["Br", "brom", 4, 17, "i"], ["Kr", "krypton", 4, 18, "a"],
        ["Rb", "rubidium", 5, 1, "m"], ["Sr", "strontium", 5, 2, "m"], ["Y", "yttrium", 5, 3, "m"], ["Zr", "zirconium", 5, 4, "m"],
        ["Nb", "niobium", 5, 5, "m"], ["Mo", "molybdæn", 5, 6, "m"], ["Tc", "technetium", 5, 7, "m"], ["Ru", "ruthenium", 5, 8, "m"],
        ["Rh", "rhodium", 5, 9, "m"], ["Pd", "palladium", 5, 10, "m"], ["Ag", "sølv", 5, 11, "m"], ["Cd", "cadmium", 5, 12, "m"],
        ["In", "indium", 5, 13, "m"], ["Sn", "tin", 5, 14, "m"], ["Sb", "antimon", 5, 15, "h"], ["Te", "tellur", 5, 16, "h"],
        ["I", "iod", 5, 17, "i"], ["Xe", "xenon", 5, 18, "a"],
        ["Cs", "cæsium", 6, 1, "m"], ["Ba", "barium", 6, 2, "m"], ["La", "lanthan", 6, 3, "m"], ["Hf", "hafnium", 6, 4, "m"],
        ["Ta", "tantal", 6, 5, "m"], ["W", "wolfram", 6, 6, "m"], ["Re", "rhenium", 6, 7, "m"], ["Os", "osmium", 6, 8, "m"],
        ["Ir", "iridium", 6, 9, "m"], ["Pt", "platin", 6, 10, "m"], ["Au", "guld", 6, 11, "m"], ["Hg", "kviksølv", 6, 12, "m"],
        ["Tl", "thallium", 6, 13, "m"], ["Pb", "bly", 6, 14, "m"], ["Bi", "bismuth", 6, 15, "m"], ["Po", "polonium", 6, 16, "m"],
        ["At", "astat", 6, 17, "i"], ["Rn", "radon", 6, 18, "a"]
    ];

    D.GRUNDSTOFFER = PT.map(function (r) {
        return { s: r[0], navn: r[1], periode: r[2], soejle: r[3], slags: r[4] };
    });

    var efterSymbol = {};
    D.GRUNDSTOFFER.forEach(function (g) { efterSymbol[g.s] = g; });
    D.grundstof = function (s) { return efterSymbol[s] || null; };

    /* Hovedgruppenummeret 1-8, som det staar i bogen. Soejle 3-12 er
       overgangsmetallerne, som ikke har et hovedgruppenummer. */
    D.hovedgruppe = function (s) {
        var g = efterSymbol[s];
        if (!g) return null;
        if (g.soejle <= 2) return g.soejle;
        if (g.soejle >= 13) return g.soejle - 10;
        return null;
    };

    /* Metaller, der kan danne ioner med forskellig ladning. Sn og Pb
       staar i hovedgruppe 4, men ladningen kan heller ikke aflaeses. */
    D.FLERE_LADNINGER = ["Fe", "Cu", "Sn", "Pb", "Hg", "Mn", "Cr", "Co", "Ni"];

    /* ----- Ionerne ---------------------------------------------------
       formel      med almindelige tal ("SO4"); vises med NK.formel
       q           ladningen
       stamme      positive ioner: navnet uden "ion" og uden romertal
       navn        negative ioner: navnet
       variabel    metallet kan have flere ladninger: romertal i navnet
       enkelt      metallet staar ikke i en hovedgruppe, men har kun én
                   ladning (Ag, Zn): romertal i navnet som i Kemibogen
                   (soelv(I)ion), men navnet uden romertal godkendes ogsaa
                   (Niels 18. okt. 2026)
       sammensat   en sammensat ion: den skal man kende */
    var ROM = { 1: "I", 2: "II", 3: "III", 4: "IV" };
    D.ROM = ROM;

    var IONER = {};
    function ion(o) { IONER[o.id] = o; }

    ion({ id: "Na", formel: "Na", q: 1, stamme: "natrium" });
    ion({ id: "K", formel: "K", q: 1, stamme: "kalium" });
    ion({ id: "Li", formel: "Li", q: 1, stamme: "lithium" });
    ion({ id: "Mg", formel: "Mg", q: 2, stamme: "magnesium" });
    ion({ id: "Ca", formel: "Ca", q: 2, stamme: "calcium" });
    ion({ id: "Ba", formel: "Ba", q: 2, stamme: "barium" });
    ion({ id: "Sr", formel: "Sr", q: 2, stamme: "strontium" });
    ion({ id: "Be", formel: "Be", q: 2, stamme: "beryllium" });
    ion({ id: "Al", formel: "Al", q: 3, stamme: "aluminium" });

    ion({ id: "Fe2", formel: "Fe", q: 2, stamme: "jern", variabel: true });
    ion({ id: "Fe3", formel: "Fe", q: 3, stamme: "jern", variabel: true });
    ion({ id: "Cu1", formel: "Cu", q: 1, stamme: "kobber", variabel: true });
    ion({ id: "Cu2", formel: "Cu", q: 2, stamme: "kobber", variabel: true });
    ion({ id: "Pb2", formel: "Pb", q: 2, stamme: "bly", variabel: true });
    ion({ id: "Pb4", formel: "Pb", q: 4, stamme: "bly", variabel: true });
    ion({ id: "Sn2", formel: "Sn", q: 2, stamme: "tin", variabel: true });
    ion({ id: "Hg2", formel: "Hg", q: 2, stamme: "kviksølv", variabel: true });
    /* Kun med ioner fra kemi B (5. dec. 2026) */
    ion({ id: "Sn4", formel: "Sn", q: 4, stamme: "tin", variabel: true });
    ion({ id: "Mn2", formel: "Mn", q: 2, stamme: "mangan", variabel: true });
    ion({ id: "Mn4", formel: "Mn", q: 4, stamme: "mangan", variabel: true });
    ion({ id: "Cr3", formel: "Cr", q: 3, stamme: "chrom", variabel: true });
    ion({ id: "Co2", formel: "Co", q: 2, stamme: "cobalt", variabel: true });
    ion({ id: "Ni2", formel: "Ni", q: 2, stamme: "nikkel", variabel: true });
    ion({ id: "Ag", formel: "Ag", q: 1, stamme: "sølv", enkelt: true });
    ion({ id: "Zn", formel: "Zn", q: 2, stamme: "zink", enkelt: true });

    ion({ id: "NH4", formel: "NH4", q: 1, stamme: "ammonium", sammensat: true });

    ion({ id: "O", formel: "O", q: -2, navn: "oxid" });
    ion({ id: "S", formel: "S", q: -2, navn: "sulfid" });
    ion({ id: "F", formel: "F", q: -1, navn: "fluorid" });
    ion({ id: "Cl", formel: "Cl", q: -1, navn: "chlorid" });
    ion({ id: "Br", formel: "Br", q: -1, navn: "bromid" });
    ion({ id: "I", formel: "I", q: -1, navn: "iodid" });
    ion({ id: "N", formel: "N", q: -3, navn: "nitrid" });
    ion({ id: "P", formel: "P", q: -3, navn: "phosphid" });

    ion({ id: "OH", formel: "OH", q: -1, navn: "hydroxid", sammensat: true });
    ion({ id: "NO3", formel: "NO3", q: -1, navn: "nitrat", sammensat: true });
    ion({ id: "HCO3", formel: "HCO3", q: -1, navn: "hydrogencarbonat", sammensat: true });
    ion({ id: "SO4", formel: "SO4", q: -2, navn: "sulfat", sammensat: true });
    ion({ id: "CO3", formel: "CO3", q: -2, navn: "carbonat", sammensat: true });
    ion({ id: "PO4", formel: "PO4", q: -3, navn: "phosphat", sammensat: true });

    /* Kun med ioner fra kemi B: dem, der bruges på B-niveau (redox, Mohr,
       thiosulfat og syre, fødevarer, vand og fyrværkeri) */
    ion({ id: "MnO4", formel: "MnO4", q: -1, navn: "permanganat", sammensat: true });
    ion({ id: "S2O3", formel: "S2O3", q: -2, navn: "thiosulfat", sammensat: true });
    ion({ id: "CrO4", formel: "CrO4", q: -2, navn: "chromat", sammensat: true });
    ion({ id: "Cr2O7", formel: "Cr2O7", q: -2, navn: "dichromat", sammensat: true });
    ion({ id: "NO2", formel: "NO2", q: -1, navn: "nitrit", sammensat: true });
    ion({ id: "ClO", formel: "ClO", q: -1, navn: "hypochlorit", sammensat: true });
    ion({ id: "ClO3", formel: "ClO3", q: -1, navn: "chlorat", sammensat: true });
    ion({ id: "CN", formel: "CN", q: -1, navn: "cyanid", sammensat: true });
    ion({ id: "SO3", formel: "SO3", q: -2, navn: "sulfit", sammensat: true });
    ion({ id: "C2O4", formel: "C2O4", q: -2, navn: "oxalat", sammensat: true });

    /* Det, der kan regnes ud af hver ion */
    Object.keys(IONER).forEach(function (id) {
        var i = IONER[id];
        i.tekst = NK.formel(i.formel) + NK.ladningHaevet(i.q);
        if (!i.sammensat) {
            i.grundnavn = efterSymbol[i.formel].navn;
            i.gruppe = D.hovedgruppe(i.formel);
        }
        if (i.q > 0) {
            i.saltdel = i.stamme + (i.variabel || i.enkelt ? "(" + ROM[i.q] + ")" : "");
            i.navn = i.saltdel + "ion";
            i.navne = [i.navn];
            if (i.variabel || i.enkelt) i.navne.push(i.stamme + "(" + i.q + "+)ion");
            if (i.enkelt) i.navne.push(i.stamme + "ion");
        } else {
            i.saltdel = i.navn;
            i.navne = [i.navn];
        }
        /* Ladningen kan ikke aflaeses i det periodiske system, men maa
           regnes ud af formlen, naar man kun har den */
        i.beregnes = !!(i.variabel || i.enkelt);
    });

    D.IONER = IONER;
    D.ion = function (id) { return IONER[id]; };

    /* De sammensatte ioner paa plakaten, i den raekkefoelge de staar der
       (efter ladning). Kompendiets seks vigtige staar der altid; resten
       kommer kun med, naar kontakten Ioner fra kemi B er slaaet til. */
    D.PLAKAT_IONER = ["NH4", "OH", "NO3", "NO2", "HCO3", "MnO4", "ClO", "ClO3", "CN",
        "SO4", "SO3", "CO3", "S2O3", "C2O4", "CrO4", "Cr2O7", "PO4"];
    var PLAKAT_SVAER = ["NO2", "HCO3", "MnO4", "ClO", "ClO3", "CN", "SO3", "S2O3", "C2O4", "CrO4", "Cr2O7"];
    D.plakatIoner = function (svaer) {
        return D.PLAKAT_IONER.filter(function (id) { return svaer || PLAKAT_SVAER.indexOf(id) < 0; });
    };

    /* Kontakten Ioner fra kemi B (hed Sværere ioner til 5. dec. 2026).
       Huskes i browseren under den gamle noegle. */
    NK.indstil = NK.indstil || {};
    /* Sværere ioner er altid slaaet fra, naar siden aabnes, og huskes
       ikke (brugeren 5. dec. 2026: "skal default være slået fra") */
    NK.indstil.svaer = false;
    /* Langsomt tempo paa samlebaandet: ogsaa slaaet fra ved start */
    NK.indstil.langsom = false;

    /* ----- Hylderne ---------------------------------------------------- */
    D.HYLDER = [
        { navn: "Skriv formlen", kort: "navn → formel", farve: "#3d9ee0" },
        { navn: "Skriv navnet", kort: "formel → navn", farve: "#e6892a" },
        { navn: "Sammensatte ioner", kort: "begge veje", farve: "#3fae72" }
    ];

    /* ----- De 30 stoffer og de 11 sværere ----------------------------
       [positiv ion, negativ ion, retning, hylde, farve, form, fakta]
       retning "formel": etiketten har navnet, og eleven skriver formlen.
       retning "navn":   etiketten har formlen, og eleven skriver navnet.
       Farven er det vandfri stofs farve. form: pulver, krystal, piller.
       Alle stofferne findes og bruges til noget.

       Grundsaettet (S) holder sig til det, kompendiet til kapitel 2
       bruger: hovedgrupperne blandt de foerste 20 grundstoffer plus Br, I
       og Ba, metalionerne Fe, Cu, Ag og Zn og de seks vigtige sammensatte
       ioner. Pladsen paa hylden er raekkefoelgen inden for hylden. */
    var S = [
        ["Na", "O", "formel", 0, "#f2f0ea", "pulver", "Natriumoxid indgår i almindeligt vinduesglas."],
        ["Mg", "Cl", "formel", 0, "#f4f3ef", "krystal", "Magnesiumchlorid får sojamælk til at stivne til tofu."],
        ["K", "I", "formel", 0, "#f6f5f0", "krystal", "Kaliumiodid tages som tabletter mod radioaktivt iod ved atomulykker."],
        ["Al", "O", "formel", 0, "#eeeeea", "pulver", "Rubin og safir er aluminiumoxid med lidt urenheder."],
        ["K", "S", "formel", 0, "#e6d59a", "pulver", "Kaliumsulfid giver sølv en mørk, antik overflade."],
        ["Ba", "F", "formel", 0, "#f3f3f3", "pulver", "Bariumfluorid bruges i linser, der lukker infrarødt lys igennem."],
        ["Li", "N", "formel", 0, "#b8485e", "pulver", "Lithiumnitrid dannes, når lithium reagerer med luftens dinitrogen."],
        ["Ca", "Cl", "formel", 0, "#f5f4f0", "krystal", "Calciumchlorid tør is op ved lavere temperatur end køkkensalt."],
        ["Mg", "O", "formel", 0, "#f3f3ef", "pulver", "Magnesia (magnesiumoxid) bruges mod halsbrand og forstoppelse."],
        ["Ca", "P", "formel", 0, "#8a5a44", "krystal", "Calciumphosphid i nødblus giver med vand en gas, der selv tager fyr."],

        ["Fe2", "O", "navn", 1, "#2b2724", "pulver", "Sort jern(II)oxid findes i hammerskæl, der springer af ved smedning."],
        ["Cu2", "Cl", "navn", 1, "#b98a35", "pulver", "Kobber(II)chlorid farver en flamme blågrøn."],
        ["Fe3", "O", "navn", 1, "#8b3a1e", "pulver", "Jern(III)oxid er hovedbestanddelen i rust."],
        ["Zn", "O", "navn", 1, "#f7f7f5", "pulver", "Zink(II)oxid er den hvide solcreme på næsen."],
        ["Cu1", "O", "navn", 1, "#a8322a", "pulver", "Kobber(I)oxid er et rødt pigment i bundmaling til skibe."],
        ["Fe3", "Cl", "navn", 1, "#35331f", "krystal", "Jern(III)chlorid bruges til at ætse printplader."],
        ["Ag", "Br", "navn", 1, "#e6dfa4", "pulver", "Sølv(I)bromid var det lysfølsomme stof i gammeldags fotofilm."],
        ["Cu2", "O", "navn", 1, "#221e1c", "pulver", "Kobber(II)oxid er det sorte lag på kobber, der har været varmet op."],
        ["Ag", "S", "navn", 1, "#2e2d30", "pulver", "Sølv(I)sulfid er den sorte anløbning på sølvtøj."],
        ["Fe2", "Cl", "navn", 1, "#ddd6b8", "krystal", "Jern(II)chlorid dannes, når jern opløses i saltsyre."],

        ["Na", "OH", "formel", 2, "#f6f6f3", "piller", "Natriumhydroxid (kaustisk soda) opløser fedt i afløbsrens."],
        ["NH4", "Cl", "navn", 2, "#f5f5f2", "krystal", "Ammoniumchlorid (salmiak) giver smagen i salt lakrids."],
        ["K", "CO3", "formel", 2, "#f3f2ee", "pulver", "Kaliumcarbonat (potaske) er hævemiddel i brunkager."],
        ["K", "NO3", "navn", 2, "#f6f6f2", "krystal", "Kaliumnitrat (salpeter) er en af bestanddelene i sortkrudt."],
        ["Ba", "SO4", "formel", 2, "#f8f8f6", "pulver", "Bariumsulfat drikkes før røntgen, så mave og tarm kan ses."],
        ["Cu2", "SO4", "navn", 2, "#e7e9e8", "pulver", "Kobber(II)sulfat er hvidt uden vand og bliver blåt med vand."],
        ["Al", "SO4", "formel", 2, "#f1f1ed", "krystal", "Aluminiumsulfat renser drikkevand, fordi snavset fælder ud med det."],
        ["Ca", "PO4", "navn", 2, "#efede6", "pulver", "Knoglernes mineral er en form for calciumphosphat."],
        ["NH4", "SO4", "formel", 2, "#f2f1ec", "krystal", "Ammoniumsulfat er gødning med både nitrogen og svovl."],
        ["Fe3", "OH", "navn", 2, "#9a4a22", "pulver", "Jern(III)hydroxid er okker, det rødbrune slam i vandløb."]
    ];

    /* De sværere: tilvalg med kontakten Sværere ioner. Hvert stof tager
       pladsen [hylde, plads] fra et stof i grundsaettet. */
    var SVAER = [
        ["Sr", "Cl", "formel", 0, "#f4f4f0", "krystal", "Strontiumchlorid farver en flamme rød.", 7],
        ["Be", "O", "formel", 0, "#f0f0ec", "pulver", "Berylliumoxid er keramik, der leder varme næsten som et metal.", 8],
        ["Pb4", "O", "navn", 1, "#3b2718", "pulver", "Bly(IV)oxid sidder på pluspolen i et bilbatteri.", 7],
        ["Sn2", "F", "navn", 1, "#f5f5f2", "pulver", "Tin(II)fluorid er fluoren i nogle tandpastaer.", 8],
        ["Hg2", "O", "navn", 1, "#c23a20", "pulver", "Priestley fik dioxygen ud af kviksølv(II)oxid i 1774.", 9],
        ["K", "MnO4", "navn", 2, "#5a2168", "krystal", "Kaliumpermanganat er violette krystaller til fodbad mod svamp.", 1],
        ["Na", "S2O3", "formel", 2, "#f4f4f0", "krystal", "Natriumthiosulfat fjerner sølv(I)bromid, så et foto tåler lys.", 2],
        ["Na", "HCO3", "navn", 2, "#f7f7f4", "pulver", "Natron (natriumhydrogencarbonat) er hævemiddel i bagepulver.", 3],
        ["K", "CrO4", "formel", 2, "#efcd1c", "krystal", "Kaliumchromat er den gule indikator i Mohr-titrering af chlorid.", 4],
        ["Pb2", "NO3", "navn", 2, "#f4f4f1", "krystal", "Bly(II)nitrat giver gult bundfald med kaliumiodid.", 5],
        ["K", "Cr2O7", "formel", 2, "#e2621e", "krystal", "Orange kaliumdichromat blev grøn i gamle alkoholtestere.", 6]
    ];

    /* ----- Resten af lageret (5. dec. 2026) ------------------------------
       Niels: "man møder mange af de samme salte. Kan du ikke udbygge
       lageret, så man kan møde forskellige ioner". De 30 ovenfor er den
       foerste levering paa reolen; resten staar paa lageret og kommer
       frem med knappen Ny levering af glas og paa samlebaandet.
       EKSTRA_C bruger kun grundsaettets ioner. EKSTRA_B er med, naar
       kontakten Ioner fra kemi B er slaaet til, og har mindst én ion,
       der ikke er med i grundsaettet. Samme kolonner som S. */
    var EKSTRA_C = [
        ["K", "Cl", "formel", 0, "#f6f6f3", "krystal", "Kaliumchlorid erstatter noget af køkkensaltet i diætsalt."],
        ["Na", "F", "formel", 0, "#f5f5f2", "pulver", "Natriumfluorid er fluoren i mange tandpastaer."],
        ["Ca", "F", "formel", 0, "#efedf3", "krystal", "Calciumfluorid findes i naturen som mineralet flusspat."],
        ["Li", "F", "formel", 0, "#f4f4f1", "pulver", "Lithiumfluorid i dosimetre måler, hvor meget stråling man har fået."],
        ["Na", "Br", "formel", 0, "#f6f6f3", "krystal", "Natriumbromid giver et middel, der dræber bakterier i spabade."],
        ["K", "Br", "formel", 0, "#f5f5f2", "krystal", "Kaliumbromid var beroligende medicin i 1800-tallet."],
        ["Ca", "O", "formel", 0, "#f1f0ea", "pulver", "Calciumoxid (brændt kalk) dannes, når kalksten varmes kraftigt."],
        ["Li", "O", "formel", 0, "#f4f4f0", "pulver", "Lithiumoxid indgår i glaskeramikken i kogeplader."],
        ["Ba", "Cl", "formel", 0, "#f6f6f3", "krystal", "Bariumchlorid påviser sulfat, som fælder ud som bariumsulfat."],
        ["Na", "S", "formel", 0, "#eee3b6", "krystal", "Natriumsulfid fjerner hårene fra dyrehuder i garverier."],
        ["Mg", "N", "formel", 0, "#d8cf98", "pulver", "Magnesiumnitrid dannes, når magnesium brænder i luft."],
        ["Al", "N", "formel", 0, "#e9e9e6", "pulver", "Aluminiumnitrid er keramik, der leder varmen væk fra elektronik."],
        ["Al", "P", "formel", 0, "#6d6852", "pulver", "Aluminiumphosphid giver en giftig gas mod skadedyr i kornlagre."],
        ["Al", "Cl", "formel", 0, "#f2f0e4", "pulver", "Aluminiumchlorid er det aktive stof i nogle midler mod sved."],
        ["Li", "Cl", "formel", 0, "#f6f6f3", "krystal", "Lithiumchlorid trækker vand ud af luften i affugtere."],

        ["Fe2", "S", "navn", 1, "#2f2b28", "pulver", "Jern(II)sulfid dannes, når jernpulver og svovl varmes sammen."],
        ["Fe3", "Br", "navn", 1, "#5a2e1e", "krystal", "Jern(III)bromid er katalysator, når benzen reagerer med dibrom."],
        ["Cu1", "Cl", "navn", 1, "#f1f1e9", "pulver", "Kobber(I)chlorid giver det blå lys i noget fyrværkeri."],
        ["Cu1", "I", "navn", 1, "#f2f1ea", "pulver", "Kobber(I)iodid tilsættes salt i nogle lande som kilde til iod."],
        ["Cu1", "S", "navn", 1, "#2a2a2e", "pulver", "Kobber(I)sulfid findes i naturen som kobbermalmen kobberglans."],
        ["Cu2", "S", "navn", 1, "#1e2434", "pulver", "Kobber(II)sulfid findes i naturen som det blåsorte mineral covellin."],
        ["Ag", "Cl", "navn", 1, "#f4f4f2", "pulver", "Hvidt sølv(I)chlorid bliver violet i sollys."],
        ["Ag", "I", "navn", 1, "#efe4a2", "pulver", "Sølv(I)iodid spredes i skyer for at få dem til at give regn."],
        ["Ag", "O", "navn", 1, "#3a2e26", "pulver", "Sølv(I)oxid sidder i de små knapbatterier i ure."],
        ["Zn", "S", "navn", 1, "#f3f2e4", "pulver", "Zink(II)sulfid får selvlysende legetøj til at lyse i mørke."],
        ["Zn", "Cl", "navn", 1, "#f5f5f1", "krystal", "Zink(II)chlorid renser metallet, før man lodder."],
        ["Zn", "P", "navn", 1, "#4a4a4c", "pulver", "Zink(II)phosphid er gift mod rotter og mus."],

        ["K", "OH", "navn", 2, "#f5f5f2", "piller", "Kaliumhydroxid koges med fedt til blød sæbe."],
        ["Ca", "OH", "formel", 2, "#f4f4f0", "pulver", "Calciumhydroxid opløst i vand er kalkvand, der påviser CO₂."],
        ["Mg", "OH", "navn", 2, "#f4f4f1", "pulver", "Magnesiumhydroxid i plast gør plasten sværere at antænde."],
        ["Al", "OH", "formel", 2, "#f3f3f0", "pulver", "Aluminiumhydroxid udvindes af bauxit på vejen til aluminium."],
        ["Na", "NO3", "formel", 2, "#f6f6f3", "krystal", "Natriumnitrat (chilesalpeter) blev hentet i Chile som gødning."],
        ["Ca", "NO3", "navn", 2, "#f4f4f0", "krystal", "Calciumnitrat er gødning mod råd i bunden af tomater."],
        ["NH4", "NO3", "formel", 2, "#f6f6f2", "krystal", "Ammoniumnitrat er gødning og eksploderede i Beirut i 2020."],
        ["Ba", "NO3", "navn", 2, "#f6f6f3", "krystal", "Bariumnitrat giver det grønne lys i fyrværkeri."],
        ["Ag", "NO3", "navn", 2, "#f6f6f4", "krystal", "Sølv(I)nitrat i en lapisstift ætser vorter væk."],
        ["Cu2", "NO3", "formel", 2, "#3d86a8", "krystal", "Kobber(II)nitrat dannes, når kobber opløses i salpetersyre."],
        ["Fe3", "NO3", "navn", 2, "#d9c6d6", "krystal", "Jern(III)nitrat ætser mønstre i sølvsmykker."],
        ["Na", "CO3", "formel", 2, "#f6f6f3", "pulver", "Natriumcarbonat (soda) gør hårdt vand blødt."],
        ["Ca", "CO3", "navn", 2, "#f3f2ec", "pulver", "Calciumcarbonat er kalksten, kridt og marmor."],
        ["Mg", "CO3", "formel", 2, "#f6f6f4", "pulver", "Magnesiumcarbonat er det hvide pulver på klatreres hænder."],
        ["Li", "CO3", "navn", 2, "#f5f5f2", "pulver", "Lithiumcarbonat er medicin mod bipolar lidelse."],
        ["NH4", "CO3", "formel", 2, "#f6f6f2", "krystal", "Ammoniumcarbonat var lugtesalt, der vækkede folk, der var besvimet."],
        ["Ba", "CO3", "navn", 2, "#f5f5f2", "pulver", "Bariumcarbonat har været brugt som rottegift."],
        ["Fe2", "CO3", "navn", 2, "#b39a72", "pulver", "Jern(II)carbonat findes i naturen som jernmalmen siderit."],
        ["Cu2", "OH", "navn", 2, "#6fa8dc", "pulver", "Kobber(II)hydroxid fælder ud som et lyseblåt bundfald."],
        ["Fe2", "OH", "formel", 2, "#6b8f5a", "pulver", "Grønt jern(II)hydroxid bliver brunt i luften."],
        ["Na", "SO4", "navn", 2, "#f6f6f3", "krystal", "Natriumsulfat (glaubersalt) fylder i vaskepulver."],
        ["Mg", "SO4", "formel", 2, "#f6f6f4", "krystal", "Magnesiumsulfat (epsomsalt) kommes i fodbad."],
        ["Ca", "SO4", "navn", 2, "#f4f3ee", "pulver", "Calciumsulfat er gips."],
        ["K", "SO4", "formel", 2, "#f5f5f2", "krystal", "Kaliumsulfat er gødning med både kalium og svovl."],
        ["Fe2", "SO4", "navn", 2, "#d9e6cf", "krystal", "Jern(II)sulfat dræber mos i plænen."],
        ["Fe3", "SO4", "formel", 2, "#e8d9a0", "pulver", "Jern(III)sulfat fjerner phosphat fra spildevand."],
        ["Zn", "SO4", "navn", 2, "#f5f5f2", "krystal", "Zink(II)sulfat er zinken i nogle kosttilskud."],
        ["Na", "PO4", "formel", 2, "#f6f6f3", "krystal", "Natriumphosphat har været brugt til at vaske vægge før maling."],
        ["Al", "PO4", "navn", 2, "#f4f4f1", "pulver", "Aluminiumphosphat er hjælpestof i nogle vacciner."],
        ["Fe3", "PO4", "navn", 2, "#e9dcc0", "pulver", "Jern(III)phosphat er sneglegift, som må bruges i økologiske haver."],
        ["Zn", "PO4", "formel", 2, "#f2f1ec", "pulver", "Zink(II)phosphat er cementen, tandlægen sætter kroner fast med."],
        ["Zn", "CO3", "formel", 2, "#eeebe2", "pulver", "Zink(II)carbonat findes i naturen som mineralet smithsonit."]
    ];

    var EKSTRA_B = [
        ["Mn4", "O", "navn", 1, "#26231f", "pulver", "Mangan(IV)oxid er det sorte pulver i alkaliske batterier."],
        ["Mn2", "Cl", "navn", 1, "#f1d3da", "krystal", "Mangan(II)chlorid er lyserødt som mange stoffer med Mn²⁺."],
        ["Cr3", "O", "navn", 1, "#3f7a3a", "pulver", "Chrom(III)oxid er det grønne pigment chromoxidgrønt."],
        ["Co2", "Cl", "navn", 1, "#3a5fb0", "pulver", "Cobalt(II)chlorid er blåt, når det er tørt, og lyserødt med vand."],
        ["Ni2", "Cl", "navn", 1, "#c9a63a", "pulver", "Nikkel(II)chlorid er gult uden vand og grønt med vand."],
        ["Pb2", "I", "navn", 1, "#f2c12e", "krystal", "Bly(II)iodid danner gyldne krystaller, når en varm opløsning køler."],
        ["Pb2", "S", "navn", 1, "#4b4e55", "krystal", "Bly(II)sulfid findes i naturen som mineralet blyglans."],
        ["Pb2", "O", "navn", 1, "#e8b43c", "pulver", "Bly(II)oxid gør krystalglas tungt og funklende."],
        ["Sn4", "O", "navn", 1, "#e8e6de", "pulver", "Tin(IV)oxid findes i naturen som tinsten, den vigtigste tinmalm."],
        ["Sn2", "Cl", "navn", 1, "#f4f4f0", "krystal", "Tin(II)chlorid bruges, når glas skal have sølv på til et spejl."],
        ["Hg2", "Cl", "navn", 1, "#f6f6f4", "krystal", "Kviksølv(II)chlorid blev brugt til at konservere udstoppede dyr."],
        ["Hg2", "S", "navn", 1, "#c8321e", "pulver", "Kviksølv(II)sulfid er det røde pigment cinnober."],

        ["Na", "NO2", "navn", 2, "#f2efd8", "krystal", "Natriumnitrit (E250) giver skinke og spegepølse den røde farve."],
        ["Na", "ClO", "formel", 2, "#eef2d8", "krystal", "Natriumhypochlorit er det blegende stof i klorin."],
        ["Ca", "ClO", "navn", 2, "#f2f2ec", "pulver", "Calciumhypochlorit er klortabletter til svømmebassiner."],
        ["K", "ClO3", "navn", 2, "#f6f6f3", "krystal", "Kaliumchlorat sidder i hovedet på tændstikker."],
        ["Na", "SO3", "formel", 2, "#f5f5f2", "pulver", "Natriumsulfit er konserveringsmidlet E221."],
        ["Na", "CN", "navn", 2, "#f6f6f4", "pulver", "Natriumcyanid opløser guldet ud af knust malm i guldminer."],
        ["Ca", "C2O4", "formel", 2, "#f4f3ee", "pulver", "Calciumoxalat er det stof, nyresten oftest består af."],
        ["Pb2", "CrO4", "navn", 2, "#f3c51a", "pulver", "Bly(II)chromat er det gule pigment chromgult."],
        ["Ag", "CrO4", "formel", 2, "#9a3a24", "pulver", "Rødbrunt sølv(I)chromat viser, at en Mohr-titrering er færdig."],
        ["NH4", "Cr2O7", "navn", 2, "#e56a1c", "krystal", "Ammoniumdichromat brænder som en lille vulkan."],
        ["K", "HCO3", "navn", 2, "#f6f6f3", "pulver", "Kaliumhydrogencarbonat er hævemiddel i bagepulver uden natrium."],
        ["Mn2", "SO4", "navn", 2, "#f2dfe2", "krystal", "Mangan(II)sulfat giver planter mangan i gødning."],
        ["Ni2", "SO4", "formel", 2, "#d8c04a", "krystal", "Nikkel(II)sulfat bruges, når metal skal have et lag nikkel."],
        ["Cr3", "SO4", "navn", 2, "#6a3d6e", "pulver", "Chrom(III)sulfat garver det meste af verdens læder."],
        ["Pb2", "SO4", "navn", 2, "#f4f4f1", "pulver", "Bly(II)sulfat dannes på pladerne, når et bilbatteri aflades."],
        ["Sr", "NO3", "navn", 2, "#f6f6f3", "krystal", "Strontiumnitrat giver det røde lys i nødblus og fyrværkeri."]
    ];

    /* Det, kontakten Ioner fra kemi B tilføjer, med ord til knappens forklaring */
    D.SVAER_IONER = "Be²⁺, Sr²⁺, Mn²⁺, Cr³⁺, Co²⁺, Ni²⁺, Sn²⁺, Pb²⁺, Hg²⁺, NO₂⁻, HCO₃⁻, MnO₄⁻, ClO⁻, CN⁻, SO₃²⁻, S₂O₃²⁻, C₂O₄²⁻, CrO₄²⁻, Cr₂O₇²⁻ m.fl.";
    var TALORD = ["nul", "ét", "to", "tre", "fire", "fem", "seks", "syv", "otte", "ni", "ti", "elleve", "tolv"];
    D.SVAER_ANTAL = SVAER.length;
    D.SVAER_ANTAL_ORD = TALORD[SVAER.length] || String(SVAER.length);

    /* ----- Faremaerker ------------------------------------------------
       Kun to af GHS-piktogrammerne er med (sprites/ghs/): doedningehovedet
       (GHS06, akut giftig) og udraabstegnet (GHS07, sundhedsskadelig).
       Et glas har hoejst ét. Har stoffet GHS06, har det ikke ogsaa GHS07
       (CLP's forrangsregel). Stoffer, der kun er aetsende, brandnaerende
       eller miljoefarlige, har intet af de to og faar intet maerke.
       Kilde: CLP bilag VI, hvor stoffet staar der, ellers leverandoerernes
       sikkerhedsdatablade for det rene, faste stof. */
    var FARE = {
        /* doedningehovedet */
        K2S: "giftig", Ca3P2: "giftig", CuCl2: "giftig",
        BeO: "giftig", SnF2: "giftig", HgO: "giftig", K2Cr2O7: "giftig",
        /* udraabstegnet */
        BaF2: "sundhedsskadelig", CaCl2: "sundhedsskadelig", Cu2O: "sundhedsskadelig",
        FeCl3: "sundhedsskadelig", FeCl2: "sundhedsskadelig", NH4Cl: "sundhedsskadelig",
        K2CO3: "sundhedsskadelig", CuSO4: "sundhedsskadelig", PbO2: "sundhedsskadelig",
        "Pb(NO3)2": "sundhedsskadelig", KMnO4: "sundhedsskadelig", K2CrO4: "sundhedsskadelig",

        /* Resten af lageret (5. dec. 2026). Uden maerke: de ufarlige og dem,
           der kun er aetsende, brandnaerende, miljoefarlige eller kun har
           GHS08 (fx KOH er aetsende og sundhedsskadelig, NaOH kun aetsende) */
        NaF: "giftig", LiF: "giftig", BaCl2: "giftig", Na2S: "giftig", AlP: "giftig", Zn3P2: "giftig",
        MnCl2: "giftig", NiCl2: "giftig", HgCl2: "giftig", HgS: "giftig", NaNO2: "giftig", NaCN: "giftig",
        "(NH4)2Cr2O7": "giftig",
        CaO: "sundhedsskadelig", LiCl: "sundhedsskadelig", CuCl: "sundhedsskadelig", CuI: "sundhedsskadelig",
        ZnCl2: "sundhedsskadelig", KOH: "sundhedsskadelig", "Ca(OH)2": "sundhedsskadelig",
        NaNO3: "sundhedsskadelig", "Ca(NO3)2": "sundhedsskadelig", NH4NO3: "sundhedsskadelig",
        "Ba(NO3)2": "sundhedsskadelig", "Cu(NO3)2": "sundhedsskadelig", "Fe(NO3)3": "sundhedsskadelig",
        Na2CO3: "sundhedsskadelig", Li2CO3: "sundhedsskadelig", "(NH4)2CO3": "sundhedsskadelig",
        BaCO3: "sundhedsskadelig", "Cu(OH)2": "sundhedsskadelig", FeSO4: "sundhedsskadelig",
        "Fe2(SO4)3": "sundhedsskadelig", ZnSO4: "sundhedsskadelig", Na3PO4: "sundhedsskadelig",
        MnO2: "sundhedsskadelig", CoCl2: "sundhedsskadelig", PbI2: "sundhedsskadelig", PbS: "sundhedsskadelig",
        PbO: "sundhedsskadelig", SnCl2: "sundhedsskadelig", "Ca(ClO)2": "sundhedsskadelig",
        KClO3: "sundhedsskadelig", CaC2O4: "sundhedsskadelig", Ag2CrO4: "sundhedsskadelig",
        NiSO4: "sundhedsskadelig", PbSO4: "sundhedsskadelig"
    };
    D.FARE_NAVN = { giftig: "Akut giftig", sundhedsskadelig: "Sundhedsskadelig" };
    D.FARE = FARE;

    /* Én del af formlen: ionen og antallet. En sammensat ion, der er
       flere af, kommer i parentes; et ettal skrives ikke. */
    function formelDel(i, antal) {
        if (antal === 1) return i.formel;
        return (i.sammensat ? "(" + i.formel + ")" : i.formel) + antal;
    }

    function lavStof(r, nr, plads, svaer) {
        var k = IONER[r[0]], a = IONER[r[1]];
        var g = NK.gcd(k.q, a.q);
        var p = Math.abs(a.q) / g, n = k.q / g;
        var st = {
            nr: nr,
            id: formelDel(k, p) + formelDel(a, n),
            kat: r[0], an: r[1],
            katIon: k, anIon: a,
            retning: r[2], hylde: r[3],
            farve: r[4], form: r[5], fakta: r[6],
            p: p, n: n,
            pladsPaaHylde: plads,
            svaer: svaer
        };
        st.formel = st.id;
        st.formelTekst = NK.formel(st.formel);
        st.navn = k.saltdel + a.navn;
        st.navne = [st.navn];
        if (k.variabel || k.enkelt) st.navne.push(k.stamme + "(" + k.q + "+)" + a.navn);
        if (k.enkelt) st.navne.push(k.stamme + a.navn);
        st.fare = FARE[st.id] || null;
        return st;
    }

    /* Alle stoffer: grundsaettet foerst, saa de sværere, saa resten af
       lageret. svaer: stoffet er kun med, naar kontakten Ioner fra kemi B
       er slaaet til. pladsPaaHylde er pladsen i den foerste levering. */
    D.STOFFER = S.map(function (r, nr) { return lavStof(r, nr, nr % 10, false); })
        .concat(SVAER.map(function (r, i) { return lavStof(r, S.length + i, r[7], true); }));
    EKSTRA_C.forEach(function (r) { D.STOFFER.push(lavStof(r, D.STOFFER.length, -1, false)); });
    EKSTRA_B.forEach(function (r) { D.STOFFER.push(lavStof(r, D.STOFFER.length, -1, true)); });

    /* Hele lageret med eller uden ioner fra kemi B (samlebaandet og
       Ny levering af glas traekker herfra) */
    D.lager = function (svaer) {
        return D.STOFFER.filter(function (st) { return svaer || !st.svaer; });
    };

    /* Hvor svaert et stof er: antallet af ioner i formlen. KI og MgO (2)
       er lettere end MgCl2 (3), og Al2O3 og Ca3(PO4)2 (5) er svaerest. */
    D.svaerhed = function (st) { return st.p + st.n; };

    /* Den foerste levering paa reolen, i pladsernes raekkefoelge. Med ioner
       fra kemi B tager de elleve sværere stoffer deres pladser. */
    D.aktive = function (svaer) {
        var ud = D.STOFFER.filter(function (st) { return !st.svaer && st.pladsPaaHylde >= 0; });
        if (svaer) {
            D.STOFFER.forEach(function (st) {
                if (!st.svaer || st.pladsPaaHylde < 0) return;
                for (var i = 0; i < ud.length; i++) {
                    if (ud[i].hylde === st.hylde && ud[i].pladsPaaHylde === st.pladsPaaHylde) ud[i] = st;
                }
            });
        }
        return ud;
    };

    D.stof = function (id) {
        for (var i = 0; i < D.STOFFER.length; i++) if (D.STOFFER[i].id === id) return D.STOFFER[i];
        return null;
    };

    /* ----- Leveringer paa reolen -----------------------------------------
       En levering er 30 stoffer, ti paa hver hylde, skrevet som en liste
       af formler (hylde 0, saa 1, saa 2). Reolens glas er nye objekter med
       stoffet som prototype, saa det samme stof kan staa paa forskellige
       pladser i to leveringer. Er listen ugyldig, gives null. */
    D.reol = function (ider) {
        if (!ider || ider.length !== 30) return null;
        var ud = [], plads = [0, 0, 0];
        for (var i = 0; i < ider.length; i++) {
            var st = D.stof(ider[i]);
            if (!st) return null;
            var g = Object.create(st);
            g.pladsPaaHylde = plads[st.hylde]++;
            ud.push(g);
        }
        if (plads.join() !== "10,10,10") return null;
        return ud.sort(function (a, b) { return a.hylde - b.hylde || a.pladsPaaHylde - b.pladsPaaHylde; });
    };

    /* Formlerne i den foerste levering, hylde for hylde */
    D.foersteLevering = function (svaer) {
        return D.aktive(svaer).slice().sort(function (a, b) {
            return a.hylde - b.hylde || a.pladsPaaHylde - b.pladsPaaHylde;
        }).map(function (st) { return st.id; });
    };

    /* En ny levering: ti glas paa hver hylde fra hele lageret. Foerst
       stoffer, der ikke staar paa reolen nu, og som eleven ikke har
       loest; med ioner fra kemi B er halvdelen af glassene (eller saa
       mange, der er) stoffer med ioner fra kemi B. Paa hver hylde staar de
       lette foerst, saa det foerste glas med de tre svar er det letteste.
       loest(id) siger, om eleven har loest stoffet; nu er formlerne paa
       reolen. tilfaeldig kan skiftes ud i selvtesten. */
    D.nyLevering = function (svaer, loest, nu, tilfaeldig) {
        var r = tilfaeldig || Math.random;
        nu = nu || [];
        function point(st) {
            return (nu.indexOf(st.id) >= 0 ? 2 : 0) + (loest && loest(st.id) ? 1 : 0) + r() * 0.5;
        }
        var ud = [];
        [0, 1, 2].forEach(function (h) {
            var alle = D.lager(svaer).filter(function (st) { return st.hylde === h; })
                .map(function (st) { return { st: st, p: point(st) }; })
                .sort(function (a, b) { return a.p - b.p; });
            var valgt = [];
            if (svaer) {
                alle.filter(function (x) { return x.st.svaer; }).slice(0, 5).forEach(function (x) { valgt.push(x); });
            }
            alle.forEach(function (x) { if (valgt.length < 10 && valgt.indexOf(x) < 0) valgt.push(x); });
            valgt.map(function (x) { return { st: x.st, s: D.svaerhed(x.st) + r() * 0.5 }; })
                .sort(function (a, b) { return a.s - b.s; })
                .forEach(function (x) { ud.push(x.st.id); });
        });
        return ud;
    };

    /* Den halvdel af etiketten, der er tilbage, naar man skal skrive
       den anden. */
    D.kendt = function (st, retning) {
        return (retning || st.retning) === "formel" ? st.navn : st.formelTekst;
    };

    /* ----- Trinene i en opgave ------------------------------------------
       Navn -> formel: de to ioner, saa formlen.
       Formel -> navn: de to ioner med formel og navn, saa stoffets navn.
       Kan metallets ladning ikke aflaeses (jern, kobber, soelv ...),
       kommer den negative ion foerst: dens ladning skal bruges til at
       regne metallets ud. */
    D.trin = function (st) {
        var k = st.katIon, a = st.anIon;
        if (st.retning === "formel") {
            return [
                { etiket: "Positiv ion", del: k.saltdel, ion: k, felter: [{ slags: "ion" }] },
                { etiket: "Negativ ion", del: a.navn, ion: a, felter: [{ slags: "ion" }] },
                { etiket: "Formel", slut: true, felter: [{ slags: "formel" }] }
            ];
        }
        var raekke = k.beregnes ? [a, k] : [k, a];
        var r = raekke.map(function (i) {
            return {
                etiket: i.q > 0 ? "Positiv ion" : "Negativ ion",
                del: NK.formel(i.formel),
                ion: i,
                felter: [{ slags: "ion" }, { slags: "ionnavn" }]
            };
        });
        r.push({ etiket: "Navn", slut: true, felter: [{ slags: "navn" }] });
        return r;
    };

    /* ----- Hjaelpen: foerst et hint, saa svaret ---------------------------
       Hintet hoerer til det felt, eleven staar i. Svaret forklarer ogsaa,
       hvorfor det er det svar. plakat siger, om hintet peger paa en af
       plakaterne, og fremhaev, hvad der skal lyse op paa den. */
    function stort(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    D.stort = stort;

    function elektroner(n) { return n + (n === 1 ? " elektron" : " elektroner"); }

    function antalTekst(antal, i) { return antal + " " + i.tekst; }
    D.antalTekst = antalTekst;

    D.hjaelp = function (st, raekke, felt) {
        var k = st.katIon, a = st.anIon;
        var i = raekke.ion;

        if (felt.slags === "ion") {
            if (i.sammensat) {
                return {
                    hint: "Find " + (st.retning === "formel" ? (i.q > 0 ? i.stamme : i.navn) : NK.formel(i.formel)) +
                        " på plakaten med sammensatte ioner.",
                    svar: "<b>" + i.tekst + "</b> er en sammensat ion med ladningen " + NK.ladningstekst(i.q) + ".",
                    plakat: "ioner"
                };
            }
            if (i.beregnes && st.retning === "navn") {
                var anden = i === k ? a : k;
                var antalAnden = i === k ? st.n : st.p;
                var antalDenne = i === k ? st.p : st.n;
                var sum = antalAnden * Math.abs(anden.q);
                return {
                    hint: st.formelTekst + " er neutral. Hvor meget " + (anden.q < 0 ? "minus" : "plus") +
                        " giver " + antalTekst(antalAnden, anden) + "?",
                    svar: "<b>" + i.tekst + "</b>. " + antalTekst(antalAnden, anden) + " giver " +
                        NK.fortegn(antalAnden * anden.q) + ". Derfor skal " +
                        (antalDenne === 1 ? i.formel : antalDenne + " " + i.formel) + " give " +
                        NK.fortegn(-antalAnden * anden.q) + (antalDenne > 1 ? ", altså " + NK.fortegn(i.q) + " hver" : "") + "."
                };
            }
            if (i.beregnes) {
                return {
                    hint: "Tallet i parentesen i navnet er ionens ladning.",
                    svar: "<b>" + i.tekst + "</b>."
                };
            }
            var g = i.gruppe;
            return {
                hint: "Find " + i.grundnavn + " i det periodiske system. Hvilken hovedgruppe står det i?",
                svar: "<b>" + i.tekst + "</b>. " + stort(i.grundnavn) + " står i hovedgruppe " + g +
                    (i.q > 0
                        ? " og afgiver " + elektroner(g) + "."
                        : " og optager " + elektroner(8 - g) + ", så der er 8 i yderste skal."),
                plakat: "pt",
                fremhaev: i.formel
            };
        }

        if (felt.slags === "ionnavn") {
            if (i.sammensat) {
                return {
                    hint: "Find " + i.tekst + " på plakaten med sammensatte ioner.",
                    svar: "<b>" + i.navn + "</b>.",
                    plakat: "ioner"
                };
            }
            if (i.q < 0) {
                return {
                    hint: "En negativ ion af ét grundstof får endelsen -id.",
                    svar: "<b>" + i.navn + "</b>." + (i.formel === "S" ? " Navnet kommer af det latinske sulfur." : "")
                };
            }
            if (i.variabel) {
                return {
                    hint: stort(i.grundnavn) + " kan danne ioner med forskellig ladning. Ladningen skal stå i navnet med romertal i parentes.",
                    svar: "<b>" + i.navn + "</b>. " + ROM[i.q] + " er ladningen " + NK.ladningstekst(i.q) + "."
                };
            }
            if (i.enkelt) {
                return {
                    hint: stort(i.grundnavn) + " står i en undergruppe. Ladningen skal stå i navnet med romertal i parentes.",
                    svar: "<b>" + i.navn + "</b>. " + ROM[i.q] + " er ladningen " + NK.ladningstekst(i.q) + "."
                };
            }
            return {
                hint: "En positiv ion hedder som grundstoffet med -ion til sidst.",
                svar: "<b>" + i.navn + "</b>."
            };
        }

        if (felt.slags === "formel") {
            return {
                hint: "Plus og minus skal gå lige op. Hvor mange " + k.tekst + " og hvor mange " + a.tekst + " skal der til?",
                svar: "<b>" + st.formelTekst + "</b>. " + antalTekst(st.p, k) + " giver " + NK.fortegn(st.p * k.q) +
                    ", og " + antalTekst(st.n, a) + " giver " + NK.fortegn(st.n * a.q) + "." +
                    ((k.sammensat && st.p > 1) || (a.sammensat && st.n > 1)
                        ? " Den sammensatte ion står i parentes, fordi der er flere af den."
                        : ""),
                regnskab: true
            };
        }

        return {
            hint: "Navnet er den positive ion uden -ion og så den negative ion.",
            svar: "<b>" + st.navn + "</b>.",
            regnskab: true
        };
    };

    /* ----- Kemichaels replikker ----------------------------------------

       Praesentationen (../kemichael/praesentation.js): ét trin ad gangen,
       og eleven trykker Naeste. Hvert trin er to til fire hele saetninger
       i Kemibogens sprog: hvad fanen traener, og hvordan tingene bruges.
       sel: det, han peger paa, og som faar en gul ramme, der blinker
       (CSS-selectorer; felterne paa laerredet er de usynlige .anker fra
       rundvisningen). felt: noget, der er tegnet paa laerredet
       (introFelt i js/laerer.js). Ingen vittigheder i praesentationen. */
    D.INTRO_LAGER = [
        { tekst: "I denne fane øver du dig i at skrive ionforbindelser, både fra navn til formel og fra formel til navn. Glassene på reolen har mistet halvdelen af etiketten. Du tager et glas ned på arbejdsbordet ved at klikke på glasset.",
          sel: "#lager-anker-reol" },
        { tekst: "Hver ion, du finder, lægger sig som en kugle ved glasset på arbejdsbordet. Når formlen eller navnet er rigtigt, viser kuglerne, hvor mange af hver ion der skal til, for at ladningerne tilsammen giver nul. Et klik på en af plakaterne på væggen viser det periodiske system eller de sammensatte ioner i stort format.",
          sel: ["#lager-anker-bord", "#lager-anker-plakater"] },
        { tekst: "Kortet øverst i scenen stiller ét spørgsmål ad gangen, først om ionerne og så om formlen eller navnet. Du skriver svaret i feltet på kortet og trykker Indsend svar eller Enter. Knappen Giv et hint giver først et hint og derefter svaret, og et glas, du løser uden at se svaret, får en stjerne.",
          sel: "#lager-skort" }
    ];
    D.INTRO_BAAND = [
        { tekst: "I denne fane skriver du de samme slags etiketter som på lageret, men nu på tid. Glassene kører på samlebåndet hen mod kassen, og hvert glas mangler halvdelen af etiketten. Et glas, der når kassen, koster et liv, og spillet slutter, når alle tre liv er brugt.",
          sel: ["#baand-anker-baand", "#baand-anker-kasse"] },
        { tekst: "Du skriver den manglende halvdel af etiketten på etiketmaskinen og trykker Enter. Svaret gælder altid det forreste glas på båndet, og et rigtigt svar sender glasset op på hylden med en ny etiket. Plakaterne på væggen kan slås op med et klik, men båndet kører imens.",
          felt: "maskine", sel: ["#baand-anker-hylde", "#baand-anker-plakater"] },
        { tekst: "Panelet til højre viser dine point, dit niveau, din stime og dine liv. Hvert femte rigtige svar giver et nyt niveau, og en stime af rigtige svar i træk giver flere point for hvert svar. Spillet begynder, når du trykker på knappen Start samlebåndet.",
          sel: "#fane-baand .maaling" }
    ];

    /* Han kommer kun ind af sig selv, naar hele lageret har etiketter, og
       naar spillet paa samlebaandet er slut med ny rekord eller helt uden
       rigtige svar (brugerens regel 4. nov. 2026). Rosen af en enkelt
       hylde og replikkerne efter et almindeligt spil er taget ud. */
    D.LAGER_FAERDIGT = "Alle 30 glas på reolen har nu en etiket. Det eneste sted uden etiketter er mit kontor.";

    D.SLUT_REPLIK = {
        ingen: "Alle glassene endte i kassen. Kassen har heldigvis plads nok, og det har den haft siden 2009.",
        rekord: "Du har sat ny rekord på samlebåndet. Jeg skriver rekorden ned på en seddel et sted.",
        robot: "Ti etiketter på ti sekunder kan intet menneske skrive. Highscorelisten er kun for mennesker, men robotter er velkomne på lageret."
    };

    NK.Data = D;
}());
