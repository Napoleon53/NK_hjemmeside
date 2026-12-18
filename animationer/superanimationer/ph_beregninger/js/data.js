/* =====================================================================
   data.js - stofferne, flaskerne, fanerne og replikkerne

   Alt, der kan staa som data, staar her. Facit regnes af modellen i
   kemi.js. Hverdagsstofferne og deres pH er de samme som i sc7.2
   (typiske vaerdier; de varierer fra produkt til produkt). Energidrikken
   og danskvandet er bogens eksempler i C 7.4 (pH 2,60 og 4,30).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = {};

    /* ----- Hverdagsstofferne (fane 1 og 2) -------------------------------------
       id er ogsaa navnet paa spritet. Opgaven laegger hoejst 0,25 til eller
       fra, saa det ikke er de samme tal hver gang. */
    D.STOFFER = [
        { id: "citron", navn: "Citronsaft", ph: 2.3 },
        { id: "cola", navn: "Cola", ph: 2.5 },
        { id: "kaffe", navn: "Kaffe", ph: 5.0 },
        { id: "maelk", navn: "Mælk", ph: 6.7 },
        { id: "natron", navn: "Natron i vand", ph: 8.3 },
        { id: "afloebsrens", navn: "Afløbsrens", ph: 13.5 },
        { id: "mavesaft", navn: "Mavesaft", ph: 1.5 },
        { id: "oel", navn: "Øl", ph: 4.5 },
        { id: "regnvand", navn: "Regnvand", ph: 5.6 },
        { id: "blod", navn: "Blod", ph: 7.4 },
        { id: "saebevand", navn: "Sæbevand", ph: 9.5 },
        { id: "klorin", navn: "Klorin", ph: 12.5 },
        { id: "energidrik", navn: "Energidrik", ph: 2.6 },
        { id: "danskvand", navn: "Danskvand", ph: 4.3 }
    ];
    D.VARIATION = 0.25;

    D.stof = function (id) {
        for (var i = 0; i < D.STOFFER.length; i++) if (D.STOFFER[i].id === id) return D.STOFFER[i];
        return null;
    };

    /* De foerste opgaver paa hver fane, i den raekkefoelge. Den foerste er
       bogens eksempel (C 7.4): energidrik med [H3O+] = 0,0025 M paa fane 1
       og danskvand med pH 4,30 paa fane 2. Saa kommer hurtigt en base. */
    D.START_PH = ["energidrik", "saebevand", "kaffe", "afloebsrens"];
    D.START_KONC = ["danskvand", "blod", "mavesaft", "klorin"];

    /* ----- De staerke syrer og baser (fane 3) ------------------------------------
       c: koncentrationerne paa flaskerne, mol/L, med to betydende cifre.
       Calciumhydroxid kan kun opløses til ca. 0,02 M, derfor de smaa tal. */
    D.SYRER = [
        { formel: "HCl", navn: "Saltsyre", rest: "Cl⁻", c: [0.020, 0.10, 0.050, 0.0050, 0.0012, 0.25] },
        { formel: "HNO₃", navn: "Salpetersyre", rest: "NO₃⁻", c: [0.15, 0.040, 0.0080, 0.0025, 0.030] }
    ];
    D.BASER = [
        { formel: "NaOH", navn: "Natriumhydroxid", ion: "Na⁺", n: 1, c: [0.010, 0.10, 0.050, 0.025, 0.0040, 0.0015] },
        { formel: "KOH", navn: "Kaliumhydroxid", ion: "K⁺", n: 1, c: [0.050, 0.20, 0.030, 0.0060, 0.012] },
        { formel: "Ca(OH)₂", navn: "Calciumhydroxid", ion: "Ca²⁺", n: 2, c: [0.020, 0.015, 0.010, 0.0050, 0.0025] },
        { formel: "Ba(OH)₂", navn: "Bariumhydroxid", ion: "Ba²⁺", n: 2, c: [0.10, 0.050, 0.020, 0.0080] }
    ];
    D.SYRER.forEach(function (s) {
        s.skema = s.formel + "(aq) + H₂O(l) → H₃O⁺(aq) + " + s.rest + "(aq)";
    });

    /* De foerste flasker er bogens (C 7.4): 0,020 M HCl og 0,010 M NaOH fra
       eksemplerne og 0,050 M KOH fra opgave 7.4.6. Calcium- og
       bariumhydroxid, som giver to OH⁻, staar ikke i C-bogen og kommer
       foerst bagefter blandt de tilfaeldige flasker. */
    D.START_STAERK = [["syre", "HCl"], ["base", "NaOH"], ["syre", "HNO₃"], ["base", "KOH"]];

    /* ----- Fanerne ----------------------------------------------------------------
       Linjen under scenen siger ellers altid det naeste skridt (visStatus i
       sim_regn.js). Her er det, der staar, mens pH-metret maaler og bagefter. */
    D.FANER = {
        ph: {
            titel: "Find pH",
            status: {
                maaler: "pH-metret måler pH.",
                faerdig: "pH-metret viser {ph}. Dit svar passer."
            }
        },
        konc: {
            titel: "Find koncentrationen",
            status: {
                maaler: "pH-metret måler pH.",
                faerdig: "Begge koncentrationer står nu på etiketten ved glasset."
            }
        },
        staerk: {
            titel: "Stærke syrer og baser",
            status: {
                maaler: "pH-metret måler pH.",
                faerdig: "pH-metret viser {ph}. Dit svar passer."
            }
        }
    };

    /* Klik paa en station paa regnevejen: hvad stoerrelsen er */
    D.STATION = {
        h: "[H₃O⁺] er koncentrationen af H₃O⁺-ioner. Den måles i M, som betyder mol pr. liter.",
        oh: "[OH⁻] er koncentrationen af OH⁻-ioner. Den måles i M, som betyder mol pr. liter.",
        ph: "pH er et tal uden enhed. Jo mindre pH, jo surere er væsken.",
        c: "c er syrens eller basens formelle koncentration. Den står på flasken."
    };

    /* ----- Kemichael -----------------------------------------------------------------
       Praesentationen (D.INTRO) er taget ud ved den lette gennemgang 18. dec.
       2026 (R25). Han kommer kun med rosen og paaskeaegget. */

    /* Ros efter fem opgaver, som eleven selv har regnet paa en fane (én
       gang pr. browser). Det er sammen med paaskeaegget de eneste gange,
       han kommer ind af sig selv (brugerens regel 4. nov. 2026). */
    D.ROS = {
        ph: "Du har selv regnet pH rigtigt i fem opgaver. pH-metret er begyndt at kede sig.",
        konc: "Du har udfyldt fem etiketter rigtigt. Så mange korrekte etiketter har kemikalielageret aldrig haft.",
        staerk: "Du har regnet pH for fem flasker uden at åbne en eneste. Sådan skal stærke syrer og baser behandles."
    };
    D.ROS_ANTAL = 5;

    /* Paaskeaeg: lommeregneren giver 42 (én gang pr. besoeg) */
    D.AEG_42 = "Lommeregneren viser 42. Det er svaret på alt, men ikke på denne opgave.";

    NK.Data = D;
}());
