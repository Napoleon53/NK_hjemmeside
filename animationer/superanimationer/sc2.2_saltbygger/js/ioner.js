/* =====================================================================
   ioner.js - ionerne og det, der kan regnes ud af dem

   Runde T44 (4. dec. 2026): taget fra den gamle data.js og skaaret ned
   til det, de tre faner bruger. En ion har id, formel (med saenkede
   tal), ladningen q og navn (den del, der staar i saltets navn).
   Positive ioner faar "-ion" bagpaa, naar de staar alene (natriumion),
   negative ikke (sulfat). farve er saltets farve i krukken.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var I = NK.Ioner = {};

    I.LISTE = [
        { id: "Na",   formel: "Na",   q: 1,  navn: "natrium" },
        { id: "K",    formel: "K",    q: 1,  navn: "kalium" },
        { id: "NH4",  formel: "NH₄",  q: 1,  navn: "ammonium", sammensat: true },
        { id: "Mg",   formel: "Mg",   q: 2,  navn: "magnesium" },
        { id: "Ca",   formel: "Ca",   q: 2,  navn: "calcium" },
        { id: "Ba",   formel: "Ba",   q: 2,  navn: "barium" },
        { id: "Cu",   formel: "Cu",   q: 2,  navn: "kobber(II)", grund: "kobber" },
        { id: "Fe2",  formel: "Fe",   q: 2,  navn: "jern(II)", grund: "jern" },
        { id: "Al",   formel: "Al",   q: 3,  navn: "aluminium" },
        { id: "Fe3",  formel: "Fe",   q: 3,  navn: "jern(III)", grund: "jern" },
        { id: "Sn4",  formel: "Sn",   q: 4,  navn: "tin(IV)", grund: "tin" },

        { id: "Cl",   formel: "Cl",   q: -1, navn: "chlorid" },
        { id: "O",    formel: "O",    q: -2, navn: "oxid" },
        { id: "S",    formel: "S",    q: -2, navn: "sulfid" },
        { id: "OH",   formel: "OH",   q: -1, navn: "hydroxid", sammensat: true },
        { id: "NO3",  formel: "NO₃",  q: -1, navn: "nitrat", sammensat: true },
        { id: "CO3",  formel: "CO₃",  q: -2, navn: "carbonat", sammensat: true },
        { id: "SO4",  formel: "SO₄",  q: -2, navn: "sulfat", sammensat: true },
        { id: "PO4",  formel: "PO₄",  q: -3, navn: "phosphat", sammensat: true },
        { id: "CrO4", formel: "CrO₄", q: -2, navn: "chromat", sammensat: true }
    ];

    var efterId = {};
    I.LISTE.forEach(function (ion) { efterId[ion.id] = ion; });
    I.ion = function (id) { return efterId[id] || null; };

    /* Fri leg paa fane 1: ionerne paa de to hylder */
    I.FRI_KAT = ["Na", "K", "NH4", "Mg", "Ca", "Cu", "Al", "Fe3"];
    I.FRI_AN = ["Cl", "O", "S", "OH", "NO3", "CO3", "SO4", "PO4"];

    /* Saltenes farve i krukken (hvid, hvis den ikke staar her) */
    var FARVE = { "Cu-NO3": "#4f8fd6", "Cu-SO4": "#4f8fd6", "Cu-Cl": "#3fa38f", "Fe3-O": "#a5452a", "Fe3-Cl": "#c9962e",
                  "K-CrO4": "#e8c21e", "Ba-CrO4": "#e8c21e", "Fe2-S": "#3a3a3a", "Cu-O": "#3a3a3a", "Fe3-OH": "#a5582a",
                  "Cu-OH": "#5aa3d8", "Fe3-S": "#3a3a3a", "Cu-S": "#3a3a3a", "Fe3-SO4": "#e3c77a", "Fe3-NO3": "#d9c08a",
                  "Fe3-PO4": "#e7d9a6", "Fe2-SO4": "#a8d0b0", "Fe2-Cl": "#a8d0b0", "Fe2-O": "#3a3a3a", "Fe2-OH": "#86a36e" };
    I.farve = function (kat, an) { return FARVE[kat.id + "-" + an.id] || null; };

    I.ionTekst = function (ion) { return ion.formel + NK.ladningHaevet(ion.q); };
    I.ionNavn = function (ion) { return ion.q > 0 ? ion.navn + "ion" : ion.navn; };

    /* Det mindste forhold, hvor plus og minus gaar lige op */
    I.forhold = function (kat, an) {
        var a = kat.q, b = -an.q, g = NK.gcd(a, b);
        return { p: b / g, n: a / g };
    };
    /* Én ion med sit antal: Na₂, (SO₄)₃. Parentes kun om sammensatte. */
    I.formeldel = function (ion, antal) {
        if (antal === 1) return ion.formel;
        return ion.sammensat ? "(" + ion.formel + ")" + NK.saenket(antal) : ion.formel + NK.saenket(antal);
    };
    I.formel = function (kat, an, p, n) {
        if (p === undefined) { var f = I.forhold(kat, an); p = f.p; n = f.n; }
        return I.formeldel(kat, p) + I.formeldel(an, n);
    };
    I.navn = function (kat, an) { return kat.navn + an.navn; };
    I.salt = function (katId, anId) {
        var kat = I.ion(katId), an = I.ion(anId), f = I.forhold(kat, an);
        return { kat: kat, an: an, p: f.p, n: f.n, formel: I.formel(kat, an, f.p, f.n), navn: I.navn(kat, an), farve: I.farve(kat, an) };
    };

}());
