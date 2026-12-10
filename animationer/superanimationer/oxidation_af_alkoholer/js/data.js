/* =====================================================================
   data.js - de faste tal, de tre faner deler (opgaverne staar i
   data_ox.js, data_typer.js og data_forsoeg.js)

   Runde T27 (5. dec. 2026). Elektronegativiteten er Paulings tal med
   én decimal (som sc8.2 og Databogen). Arket paa fane 1 er et regnskab med
   de elektroner, carbonatomet har delvist optaget og afgivet (C-bogens 8.3,
   Niels 5. dec. 2026: "gaa elektronegativitetsvejen"). Molekylerne paa fane 1 har alle
   atomer med pladser maalt i bindingslaengder, og C2 er carbonatomet med
   den funktionelle gruppe. Atomnavnene er de samme i alle tre, saa
   filmen kan foelge de atomer, der forlader molekylet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    D.EN = { H: 2.1, C: 2.5, O: 3.5 };

    D.TYPER = {
        primaer: { navn: "primær", Navn: "Primær", antal: "ét andet carbonatom" },
        sekundaer: { navn: "sekundær", Navn: "Sekundær", antal: "to andre carbonatomer" },
        tertiaer: { navn: "tertiær", Navn: "Tertiær", antal: "tre andre carbonatomer" }
    };

    /* ----- Fane 1: ethanol, ethanal og ethansyre (bogens figur b4-oxidationstal) ------------ */
    var CH3 = [["C1", "C", -1, 0], ["H1", "H", -2, 0], ["H2", "H", -1, -1], ["H3", "H", -1, 1]];
    var CH3B = [["C1", "C2", 1], ["C1", "H1", 1], ["C1", "H2", 1], ["C1", "H3", 1]];
    D.SERIE = [
        { id: "ethanol", navn: "ethanol", c: "C2",
          atomer: CH3.concat([["C2", "C", 0, 0], ["O1", "O", 1, 0], ["Ho", "H", 2, 0], ["H4", "H", 0, -1], ["H5", "H", 0, 1]]),
          bindinger: CH3B.concat([["C2", "O1", 1], ["O1", "Ho", 1], ["C2", "H4", 1], ["C2", "H5", 1]]),
          linjer: ["2 e⁻ delvist optaget fra H", "1 e⁻ delvist afgivet til O"], tal: [-2, 1], ox: -1, x0: -2, x1: 2 },
        { id: "ethanal", navn: "ethanal", c: "C2",
          atomer: CH3.concat([["C2", "C", 0, 0], ["O1", "O", 1, 0], ["H4", "H", 0, -1]]),
          bindinger: CH3B.concat([["C2", "O1", 2], ["C2", "H4", 1]]),
          linjer: ["1 e⁻ delvist optaget fra H", "2 e⁻ delvist afgivet til O"], tal: [-1, 2], ox: 1, x0: -2, x1: 1 },
        { id: "ethansyre", navn: "ethansyre", c: "C2",
          atomer: CH3.concat([["C2", "C", 0, 0], ["O1", "O", 1, 0], ["O2", "O", 0, -1], ["H4", "H", 0, -2]]),
          bindinger: CH3B.concat([["C2", "O1", 2], ["C2", "O2", 1], ["O2", "H4", 1]]),
          linjer: ["0 e⁻ delvist optaget fra H", "3 e⁻ delvist afgivet til O"], tal: [0, 3], ox: 3, x0: -2, x1: 1 }
    ];
    /* De atomer, der faar en gul ring i filmen paa fane 1: ved den foerste oxidation forlader
       H5 og Ho molekylet, ved den anden kommer et O (O2) ind mellem C2 og H4 */
    D.UD = [["H5", "Ho"], ["H4"]];

    /* ----- Fane 2: bogens tre alkoholer (figuren b4-oxidation-oversigt) ---------------------- */
    D.RAEKKER = [
        { type: "primaer", stoffer: ["propan-1-ol", "propanal", "propansyre"], klasser: ["", "et aldehyd", "en carboxylsyre"] },
        { type: "sekundaer", stoffer: ["propan-2-ol", "propanon"], klasser: ["", "en keton"], slut: "oxideres ikke videre" },
        { type: "tertiaer", stoffer: ["2-methylpropan-2-ol"], klasser: [""], slut: "oxideres ikke" }
    ];

    /* Spillet paa fane 2: nye alkoholer, eleven sorterer i bogens tre raekker. Methanol er ikke med:
       methansyre kan oxideres videre til carbondioxid, og det ligger uden for bogen */
    D.SPIL_ALK = ["butan-1-ol", "butan-2-ol", "2-methylpropan-1-ol", "2-methylbutan-2-ol", "pentan-3-ol", "3-methylbutan-1-ol",
        "3-methylbutan-2-ol", "pentan-2-ol", "ethanol", "3-methylpentan-3-ol", "hexan-1-ol", "2,3-dimethylbutan-2-ol",
        "hexan-3-ol", "2-methylpentan-2-ol"];

    /* ----- Fane 3: oevelse B4.2 (de ukendte alkoholer) -------------------------------------
       Glassene har fast indhold, saa de tre opgaver haenger sammen. pH er Niels' valg
       (3. nov. 2026) af paedagogiske grunde: tertiaer 7, primaer 8, sekundaer 10. */
    D.GLAS = [
        { bogstav: "A", alkohol: "propan-2-ol", type: "sekundaer", ph: 10 },
        { bogstav: "B", alkohol: "propan-1-ol", type: "primaer", ph: 8 },
        { bogstav: "C", alkohol: "2-methylpropan-2-ol", type: "tertiaer", ph: 7 }
    ];
    /* Kortenes raekkefoelge paa bordet (ikke glassenes) */
    D.KORT = ["propan-1-ol", "propan-2-ol", "2-methylpropan-2-ol"];

    /* Universalindikatorpapirets farver fra pH 0 til 14 */
    D.PH_FARVE = ["#b5121b", "#d6232b", "#e8562a", "#f08a24", "#f6b72a", "#f2d02a", "#c9d936", "#7cc142",
        "#2fa36b", "#1f8f9a", "#2c6db5", "#3b4aa8", "#4f3895", "#5b2c83", "#4a1f6b"];

    /* Afstemningen paa fane 3 (oevelsens efterbehandling, spoergsmaal 2): propan-2-ol og permanganat.
       Selvtesten tjekker tallene mod modellen (NK.Kemi.afstem) */
    D.AFSTEM = { kAlk: 3, kMn: 2, oh: 2, h2o: 2, cFra: 0, cTil: 2, mnFra: 7, mnTil: 4,
        hV: 24, hH: 20, oV: 11, oH: 11 };

    D.stor = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
}());
