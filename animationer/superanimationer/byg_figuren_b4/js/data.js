/* =====================================================================
   data.js - fagordene og forklaringerne til kapitel B4

   Forklaringerne er kopieret ordret fra B-bogens fagordliste til
   kapitel B4 (NK_Undervisning/Kemibogen/b/fagord/kapitel-b4.qmd) den
   2. nov. 2026 med et lille script og igen 18. dec. 2026; saenkede tal er
   skrevet som tegn (NH₂), og kursiv er taget af.
   Rettes en forklaring i bogen, skal den rettes her med. Selvtesten
   tjekker, at alle fagord fra listen sidder paa en plads, undtagen dem
   i NK.UDELADT.
   ===================================================================== */
var NK = window.NK || {};
NK.SORT_TEKST = true;                 /* ingen grå tekst i B (se SV.el i svg.js, 18. dec. 2026) */
window.NK = NK;

(function () {
    "use strict";

    /* Kapitlet og antallet af fagord i bogens liste (selvtesten tjekker det).
       Afsnittene hedder B4.1 til B4.7. */
    NK.KAPITEL = "B4";
    NK.ANTAL_FAGORD = 44;

    NK.FORKLARING = {
        /* B4.1 Carbonhydriders reaktioner */
        "substitution": "Reaktion, hvor et atom erstattes af et andet atom. Alkaner reagerer sådan med dichlor og dibrom, når blandingen belyses.",
        "halogenalkan": "Stof, hvor hydrogenatomer i en carbonkæde er erstattet af chlor-, brom- eller iodatomer. Chlormethan og 2-brompropan er eksempler.",
        "umættet": "Siges om et carbonhydrid med dobbelt- eller tripelbindinger mellem carbonatomer. Det gælder alkener og alkyner.",
        "addition": "Reaktion, hvor to atomer eller atomgrupper bindes til en dobbelt- eller tripelbinding. To stoffer bliver til ét.",
        "polyaddition": "Reaktion, hvor tusindvis af alkenmolekyler bindes sammen til ét kædeformet molekyle. Dobbeltbindingerne åbner sig, og mange slags plast fremstilles sådan.",
        "monomer": "Lille molekyle, som i tusindvis bindes sammen til et kædeformet molekyle. Et eksempel er ethen.",
        "polymer": "Kædeformet molekyle, der dannes, når tusindvis af små molekyler bindes sammen. Et eksempel er plasten i poser og flasker.",
        "aromatisk": "Siges om et stof med en benzenring. Ringen er særlig stabil, adderer ikke dibrom og regnes ikke som en funktionel gruppe.",
        "elimination": "Reaktion, hvor to atomer eller grupper på nabocarbonatomer fraspaltes, så der dannes C=C. Ét stof bliver til to.",
        /* B4.2 Alkoholer */
        "alkohol": "Organisk stof med OH-grupper bundet til carbonatomer, der kun har enkeltbindinger. Navnet ender på -ol.",
        "hydroxygruppe": "Atomerne OH bundet til et carbonatom. De findes i alkoholer og phenoler.",
        "phenol": "Stof, hvor en OH-gruppe sidder direkte på en benzenring. Stoffet er en svag syre, mens alkoholer praktisk talt ikke afgiver hydroner til vand.",
        "primær alkohol": "OH-gruppen sidder på et carbonatom, der er bundet til ét andet carbonatom. Et eksempel er ethanol.",
        "sekundær alkohol": "OH-gruppen sidder på et carbonatom, der er bundet til to andre carbonatomer. Et eksempel er propan-2-ol.",
        "tertiær alkohol": "OH-gruppen sidder på et carbonatom, der er bundet til tre andre carbonatomer. Carbonatomet sidder derfor ved en forgrening.",
        "gæring": "Proces, hvor levende celler omdanner glucose til ethanol og carbondioxid. Ethanolen i øl og vin dannes på den måde.",
        "mild oxidation": "Omdannelse af en primær alkohol til et aldehyd, men ikke videre til en carboxylsyre.",
        "kraftig oxidation": "Omdannelse af en primær alkohol helt til carboxylsyren.",
        /* B4.3 Aldehyder og ketoner */
        "aldehyd": "Stof, hvor carbonatomet i C=O er bundet til mindst ét hydrogenatom. Navnet ender på -al.",
        "keton": "Stof, hvor C=O sidder inde i kæden, så carbonatomet er bundet til to andre carbonatomer. Navnet ender på -on.",
        "DNPH": "Stof, der giver gult eller orange bundfald med både aldehyder og ketoner. Et bundfald viser, at stoffet er et aldehyd eller en keton.",
        "Tollens' test": "Påvisning af aldehyder med sølv(I)ioner i basisk opløsning. Et aldehyd giver et sølvspejl, mens en keton intet sølvspejl giver.",
        "kompleks": "Stof eller ion, hvor en metalion har bundet andre ioner eller molekyler til sig. Et eksempel er [Ag(NH₃)₂]⁺ i Tollens' test.",
        /* B4.4 Carboxylsyrer */
        "carboxylsyre": "Organisk stof med en COOH-gruppe, som kan afgive en hydron. Findes i eddike, citroner og yoghurt.",
        "carboxylgruppe": "Atomerne COOH. C=O og OH sidder på det samme C-atom, og hydrogenatomet kan afgives som en hydron.",
        /* B4.5 Estere */
        "ester": "Stof, der dannes af en carboxylsyre og en alkohol, mens der fraspaltes vand. Mange dufter af frugt.",
        "kondensation": "Reaktion, hvor to molekyler bindes sammen, og der fraspaltes et lille molekyle. Det er næsten altid vand.",
        "estergruppe": "Atomerne −COO−, som binder syredelen og alkoholdelen sammen. De dannes ved en kondensation.",
        "hydrolyse": "Spaltning af et molekyle med vand, for eksempel en ester til carboxylsyre og alkohol. Det modsatte af en kondensation.",
        "sur hydrolyse": "Spaltning af en ester med vand, hvor en syre er katalysator. Reaktionen er en ligevægt.",
        "forsæbning": "Spaltning af en ester i stærkt basisk miljø. Syren bliver straks til sin baseform, så reaktionen forløber fuldstændig.",
        "teoretisk udbytte": "Den masse af produkt, der kan dannes, hvis hele den begrænsende faktor bliver omdannet.",
        "faktisk udbytte": "Massen af det rensede produkt, der bliver vejet efter forsøget.",
        "udbytteprocent": "Forholdet mellem den fremstillede og den størst mulige masse af produkt, gange 100 %. Et eksempel er 60 %.",
        /* B4.6 Aminer */
        "amin": "Organisk stof, hvor et eller flere hydrogenatomer i ammoniak er erstattet af carbonkæder.",
        "aminogruppe": "Nitrogenatomet i en amin og de hydrogenatomer, der sidder på det, for eksempel NH₂. Nitrogenatomet har et frit elektronpar og kan optage en hydron.",
        "primær amin": "Nitrogenatomet er bundet til én carbonkæde og to hydrogenatomer. Skrives R−NH₂.",
        "sekundær amin": "Nitrogenatomet er bundet til to carbonkæder og ét hydrogenatom. Skrives R−NH−R′.",
        "tertiær amin": "Nitrogenatomet er bundet til tre carbonkæder og har intet hydrogenatom. Molekylerne kan derfor ikke danne hydrogenbindinger med hinanden.",
        "svag base": "Stof, hvor kun en lille del af molekylerne har optaget en hydron i vand. Et eksempel er ammoniak.",
        "amidgruppe": "Atomerne −CO−NH−, som opstår, når en carboxylsyre og en amin kondenserer. De binder aminosyrerne sammen i et protein.",
        "polykondensation": "Reaktion, hvor molekyler med en reaktiv gruppe i hver ende danner en lang kæde. Der fraspaltes vand, og sådan dannes både proteiner og nylon.",
        /* B4.7 Overblik: Reaktionstyper og test */
        "oxidation": "Reaktion, hvor et carbonatom får flere bindinger til oxygen eller færre til hydrogen. En primær alkohol omdannes sådan til et aldehyd.",
        "syntese": "Fremstilling af et stof ud fra andre stoffer, ofte i flere trin. Den planlægges baglæns fra produktet."
    };

    /* Alle bogens fagord sidder paa en figur (18. dec. 2026). Makromolekyle
       er ikke laengere et fagord i bogen. */
    NK.UDELADT = [];

    /* Ord fra tidligere kapitler: carbonylgruppe fra B3 og svag syre fra
       afsnit 7.2 i bogen til C-niveau. Aminosyre, protein og sæbe er fagord
       i B7 og reduktion i kapitel 8 i bogen til C-niveau (om elektroner), saa
       de staar som tekst og ikke som pladser. */
    NK.TIDLIGERE = {
        "carbonylgruppe": "Et C-atom og et O-atom bundet med en dobbeltbinding, C=O. Findes blandt andet i aldehyder og ketoner.",
        "svag syre": "Stof, hvor kun få af molekylerne afgiver en hydron i vand, for eksempel CH₃COOH. Reaktionen skrives med en dobbeltpil."
    };
    Object.keys(NK.TIDLIGERE).forEach(function (o) { NK.FORKLARING[o] = NK.TIDLIGERE[o]; });

    /* Ingen fagord staar paa mere end én figur. */
    NK.GENTAGET = [];

    /* De syv faner i samme raekkefoelge som afsnittene. hash er de
       adresser, der aabner fanen direkte: index.html#b4.5 */
    NK.FANER = [
        { id: "carbonhydrider", nr: "B4.1", titel: "Reaktioner",        hash: ["carbonhydrider", "reaktionstyper", "b4.1"] },
        { id: "alkoholer",      nr: "B4.2", titel: "Alkoholer",         hash: ["alkoholer", "b4.2"] },
        { id: "carbonyl",       nr: "B4.3", titel: "Aldehyder",         hash: ["carbonyl", "aldehyder", "ketoner", "b4.3"] },
        { id: "syrer",          nr: "B4.4", titel: "Syrer",             hash: ["syrer", "carboxylsyrer", "b4.4"] },
        { id: "estere",         nr: "B4.5", titel: "Estere",            hash: ["estere", "b4.5"] },
        { id: "aminer",         nr: "B4.6", titel: "Aminer",            hash: ["aminer", "b4.6"] },
        { id: "overblik",       nr: "B4.7", titel: "Overblik",          hash: ["overblik", "syntese", "b4.7"] }
    ];

    /* Foerste saetning af en forklaring (som brikken i Kort og godt) */
    NK.foersteSaetning = function (s) {
        var m = /^(.+?[.!?])\s+(?=[A-ZÆØÅ"])/.exec(s);
        return m ? m[1] : s;
    };

    /* Figurerne lægger sig her: NK.FIGURER.estere = { ... } */
    NK.FIGURER = NK.FIGURER || {};
}());
