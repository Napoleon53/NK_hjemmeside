/* =====================================================================
   data.js - fagordene og forklaringerne til kapitel B1

   Forklaringerne er kopieret ordret fra B-bogens fagordliste til
   kapitel B1 (NK_Undervisning/Kemibogen/b/fagord/kapitel-b1.qmd) den
   1. nov. 2026 med et lille script; sænkede tal er skrevet som tegn
   (v₀, Eₐ), og kursiv er taget af.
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
       Afsnittene hedder B1.1 til B1.5. */
    NK.KAPITEL = "B1";
    /* Fanernes afsnit: B1.3 har to faner (aktiveringsenergi og temperatur), 24. nov. 2026 */
    NK.AFSNIT = ["B1.1", "B1.2", "B1.3", "B1.3", "B1.4"];
    NK.ANTAL_FAGORD = 16;

    NK.FORKLARING = {
        /* B1.1 Reaktionshastighed */
        "reaktionshastighed": "Ændringen i et stofs koncentration pr. sekund. Symbolet er v, og enheden er M/s.",
        "gennemsnitlig reaktionshastighed": "Ændringen i koncentrationen i et tidsrum divideret med den tid, der er gået. På grafen er det hældningen af linjen mellem to punkter på kurven, regnet uden fortegn.",
        "starthastighed": "Ændringen i koncentration pr. sekund ved tiden 0, lige når reaktionen begynder. Den skrives v₀.",
        /* B1.2 Koncentration */
        "hastighedsudtryk": "Formel, der angiver v som funktion af koncentrationerne. Eksponenterne i formlen kan kun findes ved forsøg.",
        "hastighedskonstant": "Tallet k i formlen for v. Det er fast for den enkelte reaktion ved en bestemt temperatur.",
        /* B1.3 Aktiveringsenergi */
        "energiprofil": "Graf over stoffernes energi som funktion af, hvor langt reaktionen er nået. Vejen fra reaktanter til produkter går over en bakke.",
        "det aktiverede kompleks": "Tilstanden på toppen af bakken i en energiprofil. De gamle bindinger er ved at blive brudt, og de nye er ved at blive dannet.",
        "aktiveringsenergi": "Energiforskellen mellem reaktanterne og toppen af energiprofilen. Molekylerne skal støde sammen med mindst denne energi for at reagere. Symbolet er Eₐ, og enheden er kJ/mol.",
        "exoterm": "Siges om en reaktion, der afgiver energi til omgivelserne, som regel som varme. Produkterne ligger lavere end reaktanterne på energiprofilen.",
        "endoterm": "Siges om en reaktion, der optager energi fra omgivelserne, for eksempel fotosyntesen. Produkterne ligger højere end reaktanterne på energiprofilen.",
        /* B1.4 Katalysatorer og enzymer */
        "katalysator": "Stof, der øger en reaktions hastighed uden selv at blive forbrugt. Det giver reaktionen et forløb med lavere aktiveringsenergi.",
        "enzym": "Protein, der virker som katalysator i en levende organisme. Navnet ender som regel på -ase.",
        "substrat": "Stof, hvis reaktion et enzym katalyserer. For enzymet amylase i spyt er det stivelse.",
        "aktivt center": "Fordybning i et enzym, hvor substratet passer præcis ind som en nøgle i en lås.",
        "optimum": "Den temperatur, hvor et enzym er mest aktivt. Ved højere temperaturer mister enzymet sin foldning.",
        "inhibitor": "Stof, der nedsætter en reaktions hastighed. Mange af dem binder sig til katalysatoren, så den mister sin virkning."
    };

    /* Fagord fra listen, der med vilje ikke er paa en figur. Brugeren
       1. nov. 2026, da figurerne var lavet: "fjern energidiagrammet fra
       1.5", hvor katalysator sad paa den lave kurve. Sammenstødsmodel er
       ikke fagord i bogens liste fra 18. dec. 2026, og forklaringerne er
       bogens (tangent, eksponent, temperatur og denaturere er taget ud, og
       gennemsnitshastighed hedder gennemsnitlig reaktionshastighed).
       Brugeren vil senere slaa afsnit i kapitel B1 sammen (B1.2 og B1.4),
       saa kapitlet faar 3 eller 4 afsnit. */
    NK.UDELADT = ["katalysator"];

    /* Ingen ord fra andre kapitler. Ordet tommelfingerregel (titlen paa
       bogens boks i B1.4) var med som ord, der er vaerd at traene, men er
       taget ud paa brugerens oenske 1. nov. 2026. */
    NK.TIDLIGERE = {};

    /* Fagord, der med vilje staar paa mere end én figur (brugeren 1. nov.
       2026: "der maa gerne vaere lidt repeterende oevelser"):
       reaktionshastighed i B1.1 og ved soejlerne i B1.4,
       aktiveringsenergi i B1.3 og ved energifordelingen i B1.4. */
    NK.GENTAGET = ["reaktionshastighed", "aktiveringsenergi"];

    /* De fem faner i samme raekkefoelge som afsnittene. hash er de
       adresser, der aabner fanen direkte: index.html#b1.3 */
    NK.FANER = [
        { id: "hastighed",   nr: "B1.1", titel: "Reaktionshastighed", hash: ["hastighed", "reaktionshastighed", "b1.1"] },
        { id: "sammenstoed", nr: "B1.2", titel: "Koncentration",      hash: ["sammenstoed", "koncentration", "hastighedsudtryk", "b1.2"] },
        { id: "aktivering",  nr: "B1.3", titel: "Aktiveringsenergi",  hash: ["aktivering", "aktiveringsenergi", "energiprofil", "b1.3"] },
        { id: "temperatur",  nr: "B1.3", titel: "Temperatur",         hash: ["temperatur"] },
        { id: "katalyse",    nr: "B1.4", titel: "Enzymer",            hash: ["katalyse", "katalysatorer", "enzymer", "b1.4"] }
    ];

    /* Foerste saetning af en forklaring (som brikken i Kort og godt) */
    NK.foersteSaetning = function (s) {
        var m = /^(.+?[.!?])\s+(?=[A-ZÆØÅ"])/.exec(s);
        return m ? m[1] : s;
    };

    /* Figurerne lægger sig her: NK.FIGURER.hastighed = { ... } */
    NK.FIGURER = NK.FIGURER || {};
}());
