/* =====================================================================
   data.js - tekster: rosen, naar en hel fane er klaret, og det naeste
   skridt paa papirkortet

   Kemichael taler formelt i hele saetninger som i Kemibogen (brugerens
   regel 4. nov. 2026) og fortaeller ingen vittigheder (8. dec. 2026).
   Hans praesentation (D.INTRO_*) er taget ud ved den lette gennemgang
   12. dec. 2026.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Ros, naar en hel fane er klaret -------------------------------------
       zz, nv, is: fanens sidste klistermaerke er laast op (laerer.js). */
    D.ROS = {
        zz: "Du har klaret begge serier og kan nu skifte mellem stregformler og zigzagformler.",
        nv: "Du har klaret alle fire serier og kan nu give alkaner og alkener navne.",
        is: "Du har fundet alle isomerer fra C₄H₁₀ til C₇H₁₆."
    };

    /* ----- Papirkortet, naar en quiz er klaret med for mange viste svar ---------
       (tidligere Kemichaels "Skuffen aabner kun, naar du selv svarer") */
    D.KLISTER_KRAV = {
        serie: "Serien er klaret, men klistermærket kræver, at du højst har set tre af svarene.",
        isomer: "Isomererne af {formel} er fundet, men klistermærket kræver, at du højst har set halvdelen af svarene."
    };

    /* ----- Det naeste skridt i papirkortets nederste raekke -----------------------
       tegnStart, tegnDobbelt, tegnSide og tegnVidere vaelges efter molekylet,
       der skal tegnes (tegneStatus i opgavefane.js): tippet om dobbeltbindingen
       kommer kun, naar molekylet har en, og tippet om sidegrupper kun, naar
       det har sidegrupper (let gennemgang 12. dec. 2026). */
    D.STATUS = {
        tegnStart: "Hver ende og hvert knæk er et C-atom. Træk fra C-atomet på tavlen for at tegne kæden.",
        tegnDobbelt: "Klik på en binding for at gøre den dobbelt. Højreklik på en ende for at slette den.",
        tegnSide: "Træk fra et C-atom i kæden for at sætte en sidegruppe på. Højreklik på en ende for at slette den.",
        tegnVidere: "Tegn videre. Højreklik på en ende for at slette den.",
        tegnTael: "Tæl C-atomerne i stregformlen, og tryk Indsend svar, når zigzagformlen er færdig.",
        tegnFuld: "Alle C-atomer er brugt. Tryk Indsend svar, eller højreklik på en ende og tegn om.",
        atomerC: "Klik på hvert knæk og hver ende for at sætte et C-atom.",
        atomerH: "Klik på et C for at sætte et H på. Højreklik fjerner et H. Tryk Indsend svar, når H-atomerne er sat.",
        atomerFormel: "Skriv molekylformlen i feltet til højre, fx C5H12, og tryk Indsend svar.",
        navnSkriv: "Skriv navnet i feltet til højre, og tryk Indsend svar.",
        isomer: "Isomerer har samme molekylformel, men forskellig strukturformel. Træk fra C-atomet på tavlen for at tegne en.",
        loest: "Tryk på den grønne knap på kortet for at gå videre."
    };

    D.SERIE_LAENGDE = 10;

    NK.Data = D;
}());
