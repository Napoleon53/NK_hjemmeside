/* =====================================================================
   data.js - fagordene og forklaringerne til kapitel B7

   Forklaringerne er kopieret ordret fra B-bogens fagordliste til
   kapitel B7 (NK_Undervisning/Kemibogen/b/fagord/kapitel-b7.qmd) den
   10. nov. 2026 med et lille script, og igen 1. dec. 2026, da B7 blev
   skrevet om (sidekæde med syreegenskaber og med baseegenskaber, syretal
   er ikke fagord mere); sænkede tal er skrevet som tegn
   (CH₂OH, I₂, pKₛ), og kursiv er taget af. Galactose er ikke fagord
   længere (brugeren 10. nov. 2026).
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
    NK.KAPITEL = "B7";
    NK.ANTAL_FAGORD = 50;

    NK.FORKLARING = {
        /* B7.1 Monosaccharider */
        "monosaccharid": "Sukkerstof af én enhed, som ikke kan spaltes til mindre sukkerstoffer. Et eksempel er glucose.",
        "disaccharid": "Sukkerstof af to enheder, der er bundet sammen, for eksempel maltose og lactose.",
        "fischerprojektion": "Hurtig måde at tegne et sukkerstof som åben kæde. Kæden står lodret med carbonatom 1 øverst, og OH-grupperne peger til højre eller venstre.",
        "glucose": "Druesukker. Det monosaccharid, blodet fører rundt til kroppens celler.",
        "fructose": "Frugtsukker. Monosaccharid i frugt og honning, som smager mere sødt end druesukker.",
        "aldose": "Monosaccharid med en aldehydgruppe, for eksempel glucose og galactose.",
        "ketose": "Monosaccharid med en ketongruppe, for eksempel fructose.",
        "D-form": "Stereoisomer, hvor OH på det nederste asymmetriske carbonatom peger til højre. Retningen aflæses i fischerprojektionen, og næsten alle sukkerstoffer i naturen har denne opbygning.",
        "L-form": "Stereoisomer, hvor OH på det nederste asymmetriske carbonatom peger til venstre. Retningen aflæses i fischerprojektionen. Kroppen kan ikke udnytte glucose med denne opbygning.",
        /* B7.2 Ringslutning */
        "ringslutning": "Reaktion, hvor kæden i et sukkerstof bøjer og lukker sig om sig selv. I glucose binder oxygenatomet på carbonatom 5 sig til carbonatom 1.",
        "α-glucose": "Ringform af druesukker, hvor OH-gruppen på carbonatom 1 peger ned.",
        "β-glucose": "Ringform af druesukker, hvor OH-gruppen på carbonatom 1 peger op. Den peger til samme side som CH₂OH-gruppen.",
        /* B7.3 Disaccharider og polysaccharider */
        "glykosidbinding": "Gruppen C−O−C, der forbinder to sukkerenheder. Den dannes ved en kondensation, hvor to OH-grupper reagerer, og der fraspaltes vand.",
        "maltose": "Disaccharid af to glucoseenheder. Det dannes, når stivelse spaltes, for eksempel i korn, der spirer.",
        "lactose": "Sukkeret i mælk. Disaccharid af glucose og galactose, bundet sammen med en β-1,4-glykosidbinding.",
        "saccharose": "Det sukker, man køber i en pose. Består af glucose og fructose.",
        "polysaccharid": "Kæde af hundreder eller tusinder af sukkerenheder. Stivelse og cellulose er eksempler.",
        "stivelse": "Planternes lager af energi i korn, kartofler og ris. Blanding af to polysaccharider, som farves blåsort af diiod.",
        "amylose": "Den del af stivelse, der er en lang kæde uden forgreninger. Kæden snor sig som en spiral.",
        "amylopectin": "Den del af stivelse, hvor kæden forgrener sig med jævne mellemrum. I en forgrening går bindingen fra carbonatom 1 til carbonatom 6.",
        "glykogen": "Dyrs og menneskers lager af glucose i leveren og musklerne. Kæden har mange forgreninger, så glucosen hurtigt kan frigives.",
        "cellulose": "Stoffet i planternes cellevægge og i træ, papir og bomuld. Glucoseenhederne har β-bindinger, så kæderne er helt lige og danner stærke fibre.",
        "hydrolyse": "Reaktion, hvor vand spalter en binding, for eksempel i et disaccharid. Det modsatte af en kondensation.",
        /* B7.4 Fehlings test */
        "Fehlings væske": "Dybblå, basisk blanding med kobber(II)ioner, som tartrat holder opløst. Giver rødt bundfald med stoffer, der har en aldehydgruppe.",
        /* B7.5 Fedtstoffer */
        "glycerol": "Alkohol med tre OH-grupper, propan-1,2,3-triol. I et fedtstof er den bundet til tre fedtsyrer.",
        "fedtsyre": "Carboxylsyre med en lang carbonkæde uden forgreninger. De fleste har 16 eller 18 carbonatomer.",
        "triglycerid": "Ester med tre estergrupper, dannet af en alkohol med tre OH-grupper og tre fedtsyrer. Fedtstoffer består af disse molekyler.",
        "mættet fedtsyre": "Carboxylsyre med en lang carbonkæde uden dobbeltbindinger mellem carbonatomer. Kæden er lige, så molekylerne kan pakkes tæt, og smeltepunktet bliver højt.",
        "umættet fedtsyre": "Carboxylsyre, hvis lange carbonkæde har én eller flere dobbeltbindinger. Cis-dobbeltbindinger giver et knæk i kæden og et lavt smeltepunkt.",
        "hærdning": "Addition af dihydrogen til dobbeltbindingerne i en olie, så den bliver et fast fedtstof. Sådan kan margarine fremstilles af planteolie.",
        "transfedtsyre": "Lang carboxylsyre med en dobbeltbinding, der ikke er cis, så kæden er næsten lige. Kan dannes, når kun en del af dobbeltbindingerne i en olie adderer dihydrogen.",
        "iodtal": "Massen af I₂ i gram, som 100 g fedtstof kan addere. Jo højere værdien er, jo flere dobbeltbindinger har fedtstoffet.",
        "tilbagetitrering": "Metode, hvor der tilsættes et kendt overskud, og resten bagefter måles og trækkes fra. Den bruges til langsomme reaktioner.",
        "sæbe": "Natrium- eller kaliumsalte af fedtsyrer. Ionen har en upolær hale og et ladet hoved og kan derfor fordele fedt som små dråber i vand.",
        /* B7.6 Aminosyrer */
        "aminosyre": "Proteinernes byggesten. Molekyle med en NH₂-gruppe og en carboxylgruppe på det samme carbonatom.",
        "sidekæde": "Den fjerde gruppe på det midterste carbonatom i en aminosyre. Den skrives R og gør de 20 aminosyrer forskellige.",
        "essentiel aminosyre": "Byggesten til proteiner, som kroppen ikke selv kan danne, men skal tilføres med maden. Et voksent menneske skal have ni forskellige.",
        "amfoion": "Partikel med en positiv ladning i den ene ende og en negativ i den anden. Den samlede ladning er 0, og sådan findes en aminosyre i neutral opløsning.",
        "isoelektrisk punkt": "Den pH, hvor næsten alle molekyler af en aminosyre er amfoioner med samlet ladning 0. Ligger midt mellem de to pKₛ-værdier.",
        /* B7.7 Proteiner */
        "peptidbinding": "Forbinder to aminosyrer i en kæde. Carbon fra den enes carboxylgruppe er bundet til nitrogen fra den andens aminogruppe.",
        "dipeptid": "To aminosyrer, der er bundet sammen, for eksempel Ala-Gly.",
        "protein": "Én eller flere lange kæder af typisk 100 til 1000 aminosyrer, foldet til en bestemt form.",
        "primær struktur": "Rækkefølgen af aminosyrer i kæden. Den er bestemt af generne og ændres ikke ved denaturering.",
        "sekundær struktur": "De faste mønstre, en proteinkæde lægger sig i på grund af hydrogenbindinger i kæden. Hydrogenbindingerne går mellem C=O og N−H, og spiral og foldeblad er de to vigtigste mønstre.",
        "α-helix": "Mønster, hvor proteinkæden snor sig som en spiral. Hydrogenbindingerne går mellem vindingerne.",
        "β-foldeblad": "Mønster, hvor flere stykker af proteinkæden ligger side om side. De holdes sammen af hydrogenbindinger.",
        "tertiær struktur": "Den måde, hele kæden til sidst er foldet på, enten kugleformet eller som en fiber. Holdes sammen af bindinger mellem sidekæderne.",
        "disulfidbro": "Elektronparbinding mellem to svovlatomer, −S−S−, fra to sidekæder af cystein. Den stærkeste af bindingerne mellem sidekæder. Kaldes også svovlbro.",
        "kvaternær struktur": "Måden, flere peptidkæder er samlet på i ét protein. Hæmoglobin består af fire kæder.",
        "denaturering": "Proteinet folder sig ud og mister sin form, fordi de svage bindinger brydes. Peptidbindingerne brydes ikke. Et eksempel er et kogt æg."
    };

    /* Alle fagord fra listen sidder paa en figur */
    NK.UDELADT = [];

    /* Kondensation fra kapitel B4 (afsnit B4.5) staar igen i B7.3 over for
       hydrolyse (gentagelse er godt, brugeren 1. nov. 2026). Forklaringen er
       fra B4's fagordliste. Alkohol, keton, aldehyd og aromatisk fra B4 er
       stofklasserne i Fehlings test (B7.4, 18. dec. 2026). Fordelingsdiagram er fagord i B6.5 fra 1. dec.
       2026 og staar stadig i B7.7. */
    NK.TIDLIGERE = {
        "kondensation": "Reaktion, hvor to molekyler bindes sammen, og der fraspaltes et lille molekyle. Det er næsten altid vand.",
        "alkohol": "Organisk stof med OH-grupper bundet til carbonatomer, der kun har enkeltbindinger. Navnet ender på -ol.",
        "keton": "Stof, hvor C=O sidder inde i kæden, så carbonatomet er bundet til to andre carbonatomer. Navnet ender på -on.",
        "aldehyd": "Stof, hvor carbonatomet i C=O er bundet til mindst ét hydrogenatom. Navnet ender på -al.",
        "aromatisk": "Siges om et stof med en benzenring. Ringen er særlig stabil, adderer ikke dibrom og regnes ikke som en funktionel gruppe.",
        "fordelingsdiagram": "Graf, der viser andelen på syreform og på baseform som funktion af pH. Kurverne skærer hinanden, hvor pH er lig med pKₛ."
    };
    Object.keys(NK.TIDLIGERE).forEach(function (o) { NK.FORKLARING[o] = NK.TIDLIGERE[o]; });

    /* Polysaccharid staar paa kortet med de tre slags kulhydrater i B7.1 og
       igen som overskrift over polysacchariderne i B7.3 */
    NK.GENTAGET = ["polysaccharid"];

    /* Bogens afsnit for hver fane. Fedtstoffer og iodtal er begge B7.5, fordi
       B7.5 og B7.6 blev lagt sammen 7. dec. 2026 */
    NK.AFSNIT = ["B7.1", "B7.2", "B7.3", "B7.4", "B7.5", "B7.5", "B7.6", "B7.7"];

    /* Fanerne i samme raekkefoelge som afsnittene. hash er de adresser, der
       aabner fanen direkte: index.html#b7.3 */
    NK.FANER = [
        { id: "mono",    nr: "B7.1", titel: "Monosaccharider", hash: ["mono", "monosaccharider", "b7.1"] },
        { id: "ring",    nr: "B7.2", titel: "Ringslutning",    hash: ["ring", "ringslutning", "b7.2"] },
        { id: "poly",    nr: "B7.3", titel: "Di- og poly",     hash: ["poly", "disaccharider", "polysaccharider", "b7.3"] },
        { id: "fehling", nr: "B7.4", titel: "Fehlings test",   hash: ["fehling", "fehlings-test", "b7.4"] },
        { id: "fedt",    nr: "B7.5", titel: "Fedtstoffer", hash: ["fedt", "fedtstoffer", "b7.5"] },
        { id: "iodtal",  nr: "B7.5", titel: "Iodtal",      hash: ["iodtal", "forsaebning", "iodtal-og-forsaebning"] },
        { id: "amino",   nr: "B7.6", titel: "Aminosyrer",  hash: ["amino", "aminosyrer", "b7.6"] },
        { id: "protein", nr: "B7.7", titel: "Proteiner",   hash: ["protein", "proteiner", "b7.7"] }
    ];

    /* Foerste saetning af en forklaring (som brikken i Kort og godt) */
    NK.foersteSaetning = function (s) {
        var m = /^(.+?[.!?])\s+(?=[A-ZÆØÅ"])/.exec(s);
        return m ? m[1] : s;
    };

    /* Figurerne lægger sig her: NK.FIGURER.mono = { ... } */
    NK.FIGURER = NK.FIGURER || {};
}());
