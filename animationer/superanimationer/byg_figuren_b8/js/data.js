/* =====================================================================
   data.js - fagordene og forklaringerne til kapitel B8

   Forklaringerne er kopieret ordret fra B-bogens fagordliste til
   kapitel B8 (NK_Undervisning/Kemibogen/b/fagord/kapitel-b8.qmd) den
   10. nov. 2026 med et lille script. Kursiv er taget af, K~F~ er skrevet
   KF og R~f~ Rf, fordi der ikke findes et saenket F og f.
   Rettes en forklaring i bogen, skal den rettes her med. Selvtesten
   tjekker, at alle fagord fra listen sidder paa en plads, undtagen dem
   i NK.UDELADT.
   ===================================================================== */
var NK = window.NK || {};
NK.SORT_TEKST = true;                 /* ingen grå tekst i B (se SV.el i svg.js, 18. dec. 2026) */
window.NK = NK;

(function () {
    "use strict";

    /* Kapitlet og antallet af fagord i bogens liste (selvtesten tjekker det) */
    NK.KAPITEL = "B8";
    /* Fanernes afsnit: B8.1 har to faner (lægemidler og kiralitet), efter sammenlægningen 24. nov. 2026 */
    NK.AFSNIT = ["B8.1", "B8.1", "B8.2", "B8.2", "B8.3", "B8.4", "B8.5"];   /* bogens B8.1-B8.5 fra 7. dec. 2026 */
    NK.ANTAL_FAGORD = 29;

    /* Forklaringerne er bogens fagordliste til B8, hentet igen 18. dec. 2026 (27 ord). TLC og løbevæske står i
       bogens liste i parentes efter tyndtlagschromatografi og mobil fase og er pladsernes andet navn. */
    NK.FORKLARING = {
        "virksomt stof": "Den del af en tablet, der virker mod sygdommen, for eksempel paracetamol i Panodil. Resten holder tabletten sammen.",
        "acetylsalicylsyre": "Det smertestillende stof i Aspirin og Magnyl. Molekylet har en benzenring med en carboxylgruppe og en estergruppe.",
        "paracetamol": "Det smertestillende stof i Panodil og Pinex. Molekylet har en hydroxygruppe på benzenringen og en amidgruppe.",
        "ibuprofen": "Det smertestillende stof i Ipren. Molekylet har en carboxylgruppe og en lang, upolær del.",
        "signalstof": "Lille molekyle, som en celle udskiller, og en anden celle opfanger. Adrenalin og noradrenalin er eksempler.",
        "receptor": "Protein, oftest i cellens membran, med en lomme, hvor signalstoffet passer ind.",
        "bindingslomme": "Det sted i en receptor, hvor signalstoffet eller lægemidlet bindes. Proteinet er foldet, så signalstoffet passer ind.",
        "agonist": "Stof, der ligner signalstoffet så meget, at det tænder receptoren og giver samme virkning. Et eksempel er salbutamol.",
        "antagonist": "Stof, der passer i receptorens lomme uden at tænde den. Det optager pladsen, så signalstoffet ikke kan bindes, og virkningen dæmpes.",
        "kiral": "Siges om et molekyle med ét carbonatom, der er bundet til fire forskellige grupper. Molekylet findes i to former, der er hinandens spejlbilleder, ligesom en højre og en venstre hånd.",
        "kiralt center": "Carbonatom bundet til fire forskellige grupper. Det samme som et asymmetrisk carbonatom.",
        "racemisk blanding": "Lige meget af de to spejlbilledformer af et stof. Det dannes normalt, når stoffet fremstilles i laboratoriet.",
        "fordelingskonstant": "Koncentrationen af et stof i octan-1-ol divideret med koncentrationen i vand. Stoffet er rystet med de to væsker, og symbolet er KF.",
        "log P": "Mål for, hvor hydrofob den uladede form af et stof er. Ved værdien 2 er koncentrationen 100 gange så stor i octanol som i vand.",
        "fordelingsforhold": "Koncentrationen af uladet form i octanol divideret med den samlede koncentration i vand. Begge former medregnes i vandlaget, og symbolet er D.",
        "log D": "Viser, hvordan en syre eller base fordeler sig mellem octanol og vand ved en bestemt pH. Den ladede form medregnes.",
        "hydrochlorid": "Salt, der dannes, når en amin reagerer med saltsyre. Saltet opløses let i vand, og derfor sælges mange lægemidler sådan.",
        "ethansyreanhydrid": "Stoffet, der reagerer med salicylsyre og danner acetylsalicylsyre. To molekyler af syren i eddike, bundet sammen under fraspaltning af vand.",
        "filtrering": "Metode, der skiller et fast stof fra en væske. Krystallerne suges fri for væske på en tragt.",
        "omkrystallisering": "Rensning af et fast stof, der opløses varmt og udfældes igen ved afkøling. Urenhederne bliver i opløsningen.",
        "chromatografi": "Fælles navn for metoder, der skiller en blanding ad med en mobil og en stationær fase. Stofferne vandrer med den mobile fase forbi den stationære fase med forskellig hastighed.",
        "tyndtlagschromatografi": "Metode, hvor en væske suges op gennem kiselgel på en plade og skiller stofferne ad. Pletter af prøverne sættes på pladen, og væsken fører dem med op.",
        "stationær fase": "Laget på pladen, som stofferne bindes til. For det meste kiselgel, som er polær.",
        "mobil fase": "Væsken, der suges op gennem laget på pladen og fører stofferne med sig. Et organisk opløsningsmiddel eller en blanding af flere.",
        "væskefront": "Den øverste kant af den mobile fase på pladen. Her tegnes en streg, straks pladen tages op af karret.",
        "Rf-værdi": "Plettens afstand fra startlinjen divideret med væskefrontens afstand fra startlinjen. Et tal mellem 0 og 1 uden enhed.",
        "salicylat": "Ion med en fri OH-gruppe på benzenringen. Den dannes, når det virksomme stof i Aspirin forsæbes, og giver et lilla kompleks med jern(III)ioner.",
        "TLC": "Forkortelse for tyndtlagschromatografi. Pletter af prøverne sættes på en plade med kiselgel, og en væske fører dem med op ad pladen.",
        "løbevæske": "Et andet ord for den mobile fase. Den står i bunden af karret, og dens overflade skal være under startlinjen."
    };

    /* Alle fagord fra listen sidder paa en figur */
    NK.UDELADT = [];

    /* Fagord fra tidligere kapitler, som eleven saetter paa igen (brugeren
       1. nov. 2026: "der maa gerne vaere lidt repeterende oevelser").
       Forklaringen er ordret fra det kapitels fagordliste (hentet 18. dec. 2026). */
    NK.TIDLIGERE = {
        "asymmetrisk carbonatom": "C-atom bundet til fire forskellige grupper. Det mærkes med en stjerne, og molekylet findes i to former, der er hinandens spejlbilleder.",
        "spejlbilledisomerer": "To stoffer, der forholder sig til hinanden som en højre og en venstre hånd. Molekylerne kan ikke bringes til at dække hinanden.",
        "carboxylgruppe": "Atomerne COOH. C=O og OH sidder på det samme C-atom, og hydrogenatomet kan afgives som en hydron.",
        "aminogruppe": "Nitrogenatomet i en amin og de hydrogenatomer, der sidder på det, for eksempel NH₂. Nitrogenatomet har et frit elektronpar og kan optage en hydron.",
        "estergruppe": "Atomerne −COO−, som binder syredelen og alkoholdelen sammen. De dannes ved en kondensation.",
        "kondensation": "Reaktion, hvor to molekyler bindes sammen, og der fraspaltes et lille molekyle. Det er næsten altid vand.",
        "forsæbning": "Spaltning af en ester i stærkt basisk miljø. Syren bliver straks til sin baseform, så reaktionen forløber fuldstændig.",
        "kompleks": "Stof eller ion, hvor en metalion har bundet andre ioner eller molekyler til sig. Et eksempel er [Ag(NH₃)₂]⁺ i Tollens' test.",
        "absorbans": "Størrelse uden enhed med symbolet A. Jo mere lys opløsningen optager, jo større er den.",
        "standardkurve": "Graf over absorbansen af en række kendte opløsninger som funktion af koncentrationen. I det lineære område ligger punkterne på en ret linje."
    };
    Object.keys(NK.TIDLIGERE).forEach(function (o) { NK.FORKLARING[o] = NK.TIDLIGERE[o]; });

    /* Ingen fagord staar paa mere end én figur */
    NK.GENTAGET = [];

    /* De syv faner i samme raekkefoelge som afsnittene. hash er de
       adresser, der aabner fanen direkte: index.html#b8.3 */
    NK.FANER = [
        { id: "laegemidler", nr: "B8.1", titel: "Lægemidler",      hash: ["laegemidler", "receptorer", "b8.1"] },
        { id: "kiral",       nr: "B8.1", titel: "Kiralitet",       hash: ["kiral", "kiralitet"] },
        { id: "syrebase",    nr: "B8.2", titel: "Syre/base",       hash: ["syrebase", "syrer-og-baser", "b8.2"] },
        { id: "logd",        nr: "B8.2", titel: "Log P og D",      hash: ["logd", "logp", "log-p-og-log-d", "b8.3"] },
        { id: "syntese",     nr: "B8.3", titel: "Syntese",         hash: ["syntese", "acetylsalicylsyre", "b8.4"] },
        { id: "tlc",         nr: "B8.4", titel: "TLC",             hash: ["tlc", "b8.5"] },
        { id: "maaling",     nr: "B8.5", titel: "Måling",          hash: ["maaling", "virksomt-stof", "b8.6"] }
    ];

    /* Foerste saetning af en forklaring (som brikken i Kort og godt) */
    NK.foersteSaetning = function (s) {
        var m = /^(.+?[.!?])\s+(?=[A-ZÆØÅ"])/.exec(s);
        return m ? m[1] : s;
    };

    /* Figurerne lægger sig her: NK.FIGURER.laegemidler = { ... } */
    NK.FIGURER = NK.FIGURER || {};
}());
