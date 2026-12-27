/* =====================================================================
   opstilling.js - bordet og flaskerne i "Mohrtitrering" (Kemi C 6.3)

   Bogens Øvelse 6.3b: saltet i omkring 2 g chips oploeses i vand og titreres
   med 0,0500 M soelv(I)nitrat. Der er én kolbe, og chipsene smuldres direkte
   ned i den paa vaegten, som paa papiret.

   Flasken med oejenskyllevand og fuldpipetten staar altid fremme til
   bonusopgaven (bonus.js). Indholdet af natriumchlorid i oejenskyllevandet
   traekkes ved Start forfra. Chipsene er chips i stoftabel.js: 1,3 %.

   Der er to indikatorer paa hylden: dichlorfluorescein, som vejledningen
   bruger, og kaliumchromat, som Mohr brugte (kun paa skaermen).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK;
    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }
    function r(a, b) { return a + Math.random() * (b - a); }

    var NOEGLE = "nk-mohr-flasker" + (/[?&]proeve/.test(window.location.search) ? "-proeve" : "");
    var F = NK.FLASKER = {
        c: 0.05, procent: 0.9, chips: 1.3,
        nye: function () {
            F.procent = r(0.875, 0.925);
            try { window.localStorage.setItem(NOEGLE, JSON.stringify({ p: F.procent })); } catch (e) { /* uden lager */ }
        },
        hent: function () {
            try {
                var t = JSON.parse(window.localStorage.getItem(NOEGLE));
                if (t && t.p > 0.85 && t.p < 0.95) { F.procent = t.p; return true; }
            } catch (e) { /* uden lager */ }
            return false;
        },
        /* mM natriumchlorid; densiteten er 1,00 g/mL */
        nacl: function () { return F.procent * 10 / 58.44 * 1000; }
    };
    if (!F.hent()) F.nye();
    F.indhold = {
        titrant: function () { return opl(250, { "Ag+": 50, "NO3-": 50 }); },
        oeje: function () { return opl(250, { "Na+": F.nacl(), "Cl-": F.nacl() }); }
    };

    var BREDDE = 1150, HOEJDE = 650, BORD = 500, DYBDE = 64, FORREST = BORD + DYBDE, HYLDE = 250;

    NK.Udstyr.tilfoej("fuldpipette5", {
        sprite: null, b: 14, h: 190, anker: { x: 0, y: 0 },
        kan: { pipette: true }, mL: 5, spredning: 0.012, laengde: 190, krop: { y0: 84, y1: 116, b: 9 },
        glas: true, fylder: 1, skalaklasse: "fri",
        friFordi: "en fuldpipette på 5 mL er omkring 40 cm lang; den er tegnet i knap halv længde, så den kan hænge på skinnen",
        titel: "pipetten på 5 mL", overskrift: "fuldpipette, 5 mL"
    });
    NK.Sprites.tilfoej("foto_pipette5", { fil: "foto/pipette10.webp", b: 20, h: 190 });
    /* Posen er et foto som resten. Paa denne staar der saltindholdet og ikke fedtindholdet */
    NK.Sprites.tilfoej("foto_pose", { fil: "foto/pose_salt.webp", b: 100, h: 140 });
    var pose = NK.Udstyr.TYPER.pose;
    pose.sprite = "foto_pose"; pose.fil = null; pose.omrids = null; pose.foto = true;

    var PULVER_SKALA = 1.45;
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";

    NK.OPSTILLING = [
        /* ----- Bageste raekke ------------------------------------------- */
        { navn: "vaegt", type: "vaegt", p: { x: 610, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true, nulstillerSelv: true },
        { navn: "kolbe1", type: "kolbe", paa: "vaegt", x: 680, modtager: 60, titel: "kolben", overskrift: "konisk kolbe", fyldGram: { maks: 10 } },
        /* Hoejst 0,38 g ad gangen, saa 1,8-2,2 g altid kan rammes */
        { navn: "chips", type: "pose", x: 832, indhold: { V: 0, T: 20, umol: { "chips": 175000000 } }, pulverMaks: 175000000, spatelGram: [0.2, 0.38] },

        { navn: "roerer", type: "magnetroerer", x: 395, y: BORD + 6 },
        { navn: "buret", type: "buret", x: 380, roerer: "roerer", tragtSelv: true, holdHane: true, aflaesBund: true, luft: 0.3, overskrift: "burette" },
        { navn: "affald", type: "baegerLille", underBuret: "buret", x: 395, magnet: false, maerkat: { tekst: "affald", x: 21, y: 56, b: 31, str: 9 },
          titel: "affaldsbægeret", overskrift: "affaldsbæger" },

        { navn: "vand", type: "sproejteflaske", sigterBredt: true, x: 1088, y: 330, titel: "sprøjteflasken med demineraliseret vand",
          overskrift: "sprøjteflaske med demineraliseret vand", etiket: ["H₂O", "vand"], indhold: opl(500, {}) },

        /* ----- Flaskehylden paa vaeggen ---------------------------------- */
        { navn: "titrant", type: "flaske", sigterBredt: true, x: 500, y: HYLDE, etiket: ["AgNO₃", "0,0500 M"],
          titel: "flasken med sølv(I)nitrat", overskrift: "flaske med sølv(I)nitrat", indhold: F.indhold.titrant() },
        { navn: "oeje", type: "flaske", sigterBredt: true, x: 582, y: HYLDE, etiket: ["øjenskyl", "NaCl 0,9 %"],
          titel: "flasken med øjenskyllevand", overskrift: "flaske med øjenskyllevand", indhold: F.indhold.oeje() },
        /* Fire draaber for hvert klik: vejledningen bruger 10 til 15 */
        { navn: "indikator", type: "draabeflaske", sigterBredt: true, x: 664, y: HYLDE, draaber: 4, etiket: ["dichlor-", "fluorescein"],
          titel: "dråbeflasken med dichlorfluorescein", overskrift: "dråbeflaske med dichlorfluorescein", indhold: opl(60, { "DCF": 0.6, "Na+": 1.2 }) },
        { navn: "chromat", type: "draabeflaske", sigterBredt: true, x: 728, y: HYLDE, draaber: 4, etiket: ["K₂CrO₄"],
          titel: "dråbeflasken med kaliumchromat", overskrift: "dråbeflaske med kaliumchromat", indhold: opl(60, { "CrO42-": 257, "K+": 514 }) },
        { navn: "dextrin", type: "pulverglas", x: 800, y: HYLDE, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI,
          etiket: "dextrin", titel: "glasset med dextrin", overskrift: "glas med dextrin",
          indhold: { V: 0, T: 20, umol: { "dextrin(s)": 20000000 } }, pulverMaks: 20000000, spatelGram: [0.08, 0.12] },

        { navn: "ophaeng", type: "ophaeng", p: { x: 952, y: 176, v: 0 }, pladser: 2, afstand: 42 },
        { navn: "pipette5", type: "fuldpipette5", ophaeng: "ophaeng", krog: 0 },

        /* ----- Forreste raekke ------------------------------------------- */
        { navn: "kurv", type: "kurv", x: 80, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 292, y: FORREST - 2 },
        { navn: "dunk", type: "affaldsdunk", x: 1050, y: FORREST, etiket: ["AFFALD", "sølv"], titel: "affaldsbeholderen", overskrift: "affaldsbeholder" },
        { navn: "papir", type: "koekkenrulle", x: 372, y: FORREST }
    ];

    delete NK.Sprites.FILER.kaffekop;

    /* ----- Bord og zoom --------------------------------------------------- */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [{ x0: 460, x1: 850, y: HYLDE }, { x0: 1036, x1: 1144, y: 330 }],
        bagBord: { y: 358, skala: NK.PLAN.bagBord },
        roligHaand: 1.7,
        boble: { x: 172, y: 232 }, bobleR: 135, bobleViger: true, bobleIndhold: 0.9, partikler: 10, partikelRef: 20,
        tilskuere: { centrale: ["Ag+", "Cl-", "AgCl(s)", "DCF", "AgDCF", "CrO42-", "Ag2CrO4(s)", "chips"], ogsaaFaa: true, med: ["dextrin", "dextrin(s)"] }
    };
}());
