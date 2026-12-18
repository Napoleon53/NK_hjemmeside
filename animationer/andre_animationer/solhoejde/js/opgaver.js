/* =====================================================================
   opgaver.js - opgaverne paa de tre faner (18. dec. 2026)

   Fysikken foelger figuren fra Niels' slide (figur 4.9, R28):
       β = 90° − L + δ
   med L = breddegraden og δ = deklinationen (±23,5° ved solhverv, 0° ved
   jaevndoegn). Fagordene er de danske for slidens Equator, Local
   horizontal, L, δ og β_N. Zenit, jordaksen og laengdegraden er taget ud
   (Niels 18. dec. 2026: "man bliver bombarderet med fagord").

   Fane 1 Byg figuren: to lag fagord paa figuren (Jorden, Solen), og
          foerst derefter spoergsmaal: formlen (β = 90° ved aekvator, så
          90° − L, så + δ) og Danmark.
   Fane 2 Årstiderne: Jordens bane kommer til. Jorden traekkes til
          solhverv og jaevndoegn, og eleven skriver δ og β selv.
   Fane 3 Rundt om Jorden: personen flyttes, og regningen gaar baglaens
          (vendekredsen, polarcirklen, find stedet). Udfordringerne er
          Nordkap og Sydney.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, S = NK.Sol;
    var D = NK.Data = NK.Data || {};

    /* Tilgivende tal (Niels 18. dec. 2026): et svar maa vaere afrundet til hele grader.
       Motoren bruger en relativ tolerance, saa ±0,5° bliver til 0,5 / |facit| */
    function halvGrad(f) { return (0.5 + 1e-9) / Math.abs(f); }

    /* Et trin, hvor Jorden traekkes til en dato i banen (fane 2 og 3).
       magnet: scenen traekker Jorden ind paa datoen, naar den er taet paa */
    function jordTil(n, navn, ekstra) {
        var t = {
            type: "handling", boble: "Træk", el: "jord", magnet: { dag: n },
            spm: "Træk Jorden rundt om Solen til " + navn + ".",
            maal: function (s) { return s.dag() === n; },
            goer: function (s) { s.animDag(n, 1.4); },
            svarTekst: "Jorden står nu ved " + navn + ".",
            hint: ["Træk Jorden langs banen rundt om Solen.",
                   "Datoerne står ved de fire gule prikker i banen.",
                   S.dato(n).replace(/^./, function (c) { return c.toUpperCase(); }) + " står ved " + navn + "."]
        };
        for (var k in ekstra) if (ekstra.hasOwnProperty(k)) t[k] = ekstra[k];
        return t;
    }
    /* Et trin, hvor personen traekkes til en breddegrad */
    function personTil(L, spm, hint, ekstra) {
        var t = {
            type: "handling", boble: "Træk", el: "person", magnet: { L: L },
            spm: spm,
            maal: function (s) { return s.Lr() === L; },
            goer: function (s) { s.animL(L, 1.1); },
            svarTekst: "Personen står nu på " + S.bredde(L) + ".",
            hint: hint
        };
        for (var k in ekstra) if (ekstra.hasOwnProperty(k)) t[k] = ekstra[k];
        return t;
    }

    /* =================================================================
       FANE 1 BYG FIGUREN
       ================================================================= */
    function lagOpgave(n, id, navn, spm, hint, slut) {
        return {
            id: id, navn: navn,
            opsaet: function (s) { s.byggeLag(n); },
            faerdig: function (s) { s.byggeLag(n); s.pl.forEach(function (p) { if (p.lag <= n) p.sat = true; }); s.ord.forEach(function (o) { o.sat = "x"; }); },
            trin: [{
                type: "handling", erSvar: true, boble: "Træk", el: "bakke",
                tillad: function (s) { return s.tilladOrd(); },
                spm: spm,
                maal: function (s) { return s.lagFyldt(n); },
                goer: function (s) { s.fyldLag(n); },
                svarTekst: "Fagordene sidder nu på deres pladser.",
                hint: hint, slut: slut
            }]
        };
    }

    D.OPG_FIGUR = [
        lagOpgave(1, "jorden", "Jorden", "Træk fagordene hen på de gule pladser.",
            ["Ækvator er den stiplede linje midt på Jorden.",
             "Breddegraden er vinklen ved Jordens centrum fra ækvator op til personen.",
             "Horisonten er den vandrette linje, personen står på."],
            "Breddegraden L er vinklen fra ækvator op til personen. Horisonten er den vandrette linje, personen står på."),
        lagOpgave(2, "solen", "Solen", "Træk fagordene hen på de to vinkler ved solstrålen.",
            ["Begge vinkler har solstrålen som det ene ben.",
             "Den ene vinkel går fra den stiplede linje, der er parallel med ækvator.",
             "Den anden vinkel går fra horisonten op til solstrålen."],
            "Deklinationen δ er vinklen mellem solstrålen og ækvators plan. Solhøjden β er vinklen mellem horisonten og solstrålen."),
        {
            /* Formlen bygges op uden geometri (Niels 18. dec. 2026: "den gule vinkel" var et
               underligt spoergsmaal): ved aekvator er β = 90°, og for hver grad mod nord
               staar solen én grad lavere. Saa loftes solen δ op */
            id: "formlen", navn: "Formlen",
            opsaet: function (s) { s.bygget(); s.L = 45; s.d1 = 23.5; s.tavle = { formel: false, linjer: [] }; },
            faerdig: function (s) {
                s.bygget(); s.L = 40; s.d1 = 23.5;
                s.tavle = { formel: true, linjer: [] };
                s.udsigt = true; s.vis.b = "vis"; s.vis.L = "vis";
                s.linje(0, "Ved jævndøgn", "β = ", "90° − L", "vis");
                s.linje(1, "Alle dage", "β = ", "90° − L + δ", "vis");
            },
            trin: [
                {
                    type: "handling", boble: "Træk", el: "sol", magnet: { d: 0 },
                    spm: "Træk solen ned til jævndøgn, hvor solstrålerne er parallelle med ækvator.",
                    maal: function (s) { return s.delta() === 0; },
                    goer: function (s) { s.animD(0, 1.2); },
                    svarTekst: "Solen står nu ved jævndøgn, og δ = 0°.",
                    hint: ["Træk solen nedad langs sin bue.",
                           "Solstrålerne skal være vandrette ligesom ækvator.",
                           "Ved jævndøgn er deklinationen δ = 0°."]
                },
                personTil(0, "Træk personen ned til ækvator. Se på udsigten til højre.",
                    ["Træk personen langs Jordens overflade mod syd.",
                     "Ækvator er den stiplede linje midt på Jorden.",
                     "Personen klikker fast på ækvator."],
                    { start: function (s) { s.udsigt = true; s.vis.b = "ingen"; s.vis.L = "vis"; } }),
                {
                    type: "valg", til: "b",
                    spm: "Hvor stor er solhøjden β ved ækvator ved jævndøgn?",
                    start: function (s) { s.vis.b = "spm"; },
                    svar: [{ t: "90°", ok: true },
                           { t: "0°", forkl: "Ved 0° står solen i horisonten. Se på udsigten." },
                           { t: "45°", forkl: "Solen står højere end halvvejs op. Se på udsigten." }],
                    efter: function (s) { s.vis.b = "vis"; },
                    hint: ["Se på udsigten til højre.",
                           "Solen står lodret over personens hoved.",
                           "Lodret op er 90° over horisonten."],
                    slut: "Ved ækvator står solen lodret ved jævndøgn. Se, hvad der sker, når personen går mod nord."
                },
                /* Eleven flytter selv personen mod nord (Niels 18. dec. 2026: før fløj personen
                   op i Europa af sig selv lige efter svaret, "ingen når at læse hvad der sker") */
                personTil(40, "Træk personen op mod nord til 40° N. Se, hvad der sker med solen i udsigten.",
                    ["Træk personen langs Jordens overflade mod nord.",
                     "40° N ligger lidt under halvvejs fra ækvator op til Nordpolen.",
                     "Personen klikker fast på 40° N."]),
                {
                    type: "valg", til: "tavle-0",
                    spm: "Personen står nu på breddegraden L. Hvor stor er solhøjden β ved jævndøgn?",
                    start: function (s) { s.linje(0, "Ved jævndøgn", "β = ", "90° − L", "spm"); },
                    svar: [{ t: "90° − L", ok: true },
                           { t: "L − 90°", forkl: "L − 90° er negativ. Solhøjden er det, der mangler op til 90°." },
                           { t: "90° + L", forkl: "Solen står lavere, jo længere mod nord personen går. L skal trækkes fra." }],
                    efter: function (s) { s.visLinje(0); },
                    hint: ["Ved ækvator er L = 0° og β = 90°.",
                           "Når personen går 1° mod nord, står solen 1° lavere.",
                           "Her er L = 40° og β = 50°. Det er 90° − 40°."],
                    slut: "Ved jævndøgn er β = 90° − L. Jo længere mod nord, jo lavere står solen."
                },
                {
                    type: "handling", boble: "Træk", el: "sol", magnet: { d: 23.5 },
                    spm: "Træk solen op til sommersolhverv, hvor δ = 23,5°.",
                    maal: function (s) { return s.delta() === 23.5; },
                    goer: function (s) { s.animD(23.5, 1.2); },
                    svarTekst: "Solen står nu ved sommersolhverv, og δ = 23,5°.",
                    hint: ["Træk solen opad langs sin bue.",
                           "Solen kan ikke komme højere op end ved sommersolhverv.",
                           "Ved sommersolhverv er deklinationen δ = 23,5°."]
                },
                {
                    type: "valg", til: "tavle-1",
                    spm: "Solstrålen kommer nu δ højere op. Hvor stor er solhøjden β?",
                    start: function (s) { s.linje(1, "Alle dage", "β = ", "90° − L + δ", "spm"); },
                    svar: [{ t: "90° − L + δ", ok: true },
                           { t: "90° − L − δ", forkl: "Solen står højere end ved jævndøgn. Deklinationen δ skal lægges til." },
                           { t: "90° − δ", forkl: "Breddegraden L skal stadig trækkes fra 90°." }],
                    efter: function (s) { s.visLinje(1); s.tavle.formel = true; },
                    hint: ["Ved jævndøgn var β = 90° − L.",
                           "Solstrålen er drejet δ op, så solhøjden bliver δ større.",
                           "β = 90° − L + δ."],
                    slut: "Solhøjden ved middag er β = 90° − L + δ."
                }
            ]
        },
        {
            id: "danmark", navn: "Danmark",
            opsaet: function (s) {
                s.bygget(); s.L = 45; s.d1 = 23.5;
                s.tavle = { formel: true, linjer: [] };
                s.maerke = { L: 56, navn: "Danmark" };
            },
            faerdig: function (s) {
                s.bygget(); s.L = 56; s.d1 = 23.5;
                s.tavle = { formel: true, linjer: [] };
                s.maerke = { L: 56, navn: "Danmark" };
                s.udsigt = true; s.vis.b = "vis";
                s.linje(0, "Danmark til sommersolhverv", "β = 90° − 56° + 23,5° = ", "57,5°", "vis");
            },
            trin: [
                personTil(56, "Træk personen op til Danmark på 56° N.",
                    ["Træk personen langs Jordens overflade.",
                     "Danmark er den gule prik nord for personen.",
                     "Danmark ligger på breddegraden L = 56°."]),
                {
                    type: "valg", til: "b",
                    spm: "Hvor stor er solhøjden β ved middag i Danmark til sommersolhverv?",
                    start: function (s) {
                        s.udsigt = true; s.vis.b = "spm";
                        s.linje(0, "Danmark til sommersolhverv", "β = 90° − 56° + 23,5° = ", "57,5°", "spm");
                    },
                    svar: [{ t: "57,5°", ok: true },
                           { t: "10,5°", forkl: "Om sommeren står solen højere end ved jævndøgn. δ = 23,5° skal lægges til." },
                           { t: "79,5°", forkl: "Breddegraden L = 56° skal trækkes fra 90°." }],
                    efter: function (s) { s.vis.b = "vis"; s.visLinje(0); },
                    hint: ["Brug formlen β = 90° − L + δ på tavlen.",
                           "L = 56° og δ = 23,5°.",
                           "90° − 56° = 34°, og 34° + 23,5° = 57,5°."],
                    slut: "Ved middag til sommersolhverv står solen 57,5° over horisonten i Danmark."
                }
            ]
        }
    ];
    D.FRI_FIGUR = {
        pause: "Træk personen rundt på Jorden, og træk solen op og ned. Tavlen regner solhøjden ud.",
        alle: "Du har bygget figuren. Træk personen rundt på Jorden, og træk solen op og ned. Tavlen regner solhøjden ud."
    };

    /* =================================================================
       FANE 2 ÅRSTIDERNE (Jordens bane kommer til)
       ================================================================= */
    function danmark(s, dag) {
        s.L = 56;
        s.saetDag(dag);
        s.maerke = { L: 56, navn: "Danmark" };
    }
    var fdBeta = 34;   /* solhoejden paa foedselsdagen (tolerancen) */
    D.OPG_AAR = [
        {
            id: "sommer", navn: "Sommersolhverv",
            opsaet: function (s) { danmark(s, 32); s.vis.d = "ingen"; s.vis.b = "ingen"; },
            faerdig: function (s) { danmark(s, 172); s.vis.d = "vis"; s.vis.b = "ingen"; },
            trin: [
                jordTil(172, "sommersolhverv"),
                {
                    type: "valg",
                    spm: "Hvilken vej hælder Nordpolen ved sommersolhverv?",
                    start: function (s) { s.om = "jord"; },
                    svar: [{ t: "Mod Solen", ok: true },
                           { t: "Væk fra Solen", forkl: "Se på Jordens akse i banen. Enden med N er Nordpolen." },
                           { t: "Den hælder ikke", forkl: "Jordaksen hælder altid 23,5°. Se på Jordens akse i banen." }],
                    efter: function (s) { s.om = null; },
                    hint: ["Se på Jorden i banen til venstre.",
                           "Enden af aksen med N er Nordpolen.",
                           "Nordpolen hælder hen mod Solen."],
                    slut: "Nordpolen hælder mod Solen. Derfor rammer solstrålerne den nordlige halvkugle stejlt."
                },
                {
                    type: "valg", til: "d",
                    spm: "Hvad er deklinationen δ ved sommersolhverv?",
                    start: function (s) { s.vis.d = "spm"; },
                    svar: [{ t: "+23,5°", ok: true },
                           { t: "0°", forkl: "δ er 0° ved jævndøgn. Ved sommersolhverv kommer solstrålerne skråt oppefra." },
                           { t: "−23,5°", forkl: "En negativ δ betyder, at solstrålerne kommer under ækvators plan. Det er vinter i Danmark." }],
                    efter: function (s) { s.vis.d = "vis"; },
                    hint: ["Se på solstrålen ved personen.",
                           "Solstrålen kommer skråt oppefra, over ækvators plan.",
                           "Jordaksen hælder 23,5°, så δ = +23,5°."],
                    slut: "Solstrålerne kommer 23,5° over ækvators plan. Deklinationen er δ = +23,5°."
                }
            ]
        },
        {
            id: "vinter", navn: "Vintersolhverv",
            opsaet: function (s) { danmark(s, 172); s.vis.d = "ingen"; s.vis.b = "ingen"; },
            faerdig: function (s) {
                danmark(s, 355); s.vis.d = "vis"; s.vis.b = "vis";
                s.linje(0, "Danmark til vintersolhverv", "β = 90° − 56° + (−23,5°) = ", "10,5°", "vis");
            },
            trin: [
                jordTil(355, "vintersolhverv"),
                {
                    type: "felt", til: "d",
                    spm: "Hvad er deklinationen δ ved vintersolhverv?",
                    pre: "δ =", enhed: "°", facit: -23.5, facitTekst: "−23,5", tol: halvGrad(-23.5),
                    start: function (s) { s.vis.d = "spm"; },
                    efter: function (s) { s.vis.d = "vis"; },
                    fejl: function (v) {
                        if (Math.abs(v - 23.5) < 0.05) return "Nordpolen hælder nu væk fra Solen. Solstrålen kommer under ækvators plan, så δ er negativ.";
                        if (Math.abs(v) < 0.05) return "δ er 0° ved jævndøgn. Se på solstrålen ved personen.";
                        return "Ved vintersolhverv er δ lige så stor som ved sommersolhverv, men negativ.";
                    },
                    hint: ["Se på solstrålen ved personen.",
                           "Solstrålen kommer 23,5° under ækvators plan.",
                           "Under ækvators plan er δ negativ. Skriv −23,5."],
                    slut: "Ved vintersolhverv er δ = −23,5°."
                },
                {
                    type: "felt", til: "tavle-0",
                    spm: "Beregn solhøjden β ved middag i Danmark til vintersolhverv.",
                    pre: "β =", enhed: "°", facit: 10.5, tol: halvGrad(10.5),
                    start: function (s) {
                        s.vis.b = "spm";
                        s.linje(0, "Danmark til vintersolhverv", "β = 90° − 56° + (−23,5°) = ", "10,5°", "spm");
                    },
                    efter: function (s) { s.vis.b = "vis"; s.visLinje(0); },
                    fejl: function (v) {
                        if (Math.abs(v - 57.5) < 0.05) return "Du har lagt 23,5° til. Om vinteren er δ negativ, så 23,5° skal trækkes fra.";
                        if (Math.abs(v - 34) < 0.05) return "Du har glemt deklinationen δ = −23,5°.";
                        return "Regn 90° − 56° − 23,5° ud.";
                    },
                    hint: ["Regningen står på tavlen.",
                           "90° − 56° = 34°.",
                           "34° − 23,5° = 10,5°."],
                    slut: "Ved middag til vintersolhverv står solen kun 10,5° over horisonten i Danmark."
                }
            ]
        },
        {
            id: "jaevndoegn", navn: "Jævndøgn",
            opsaet: function (s) { danmark(s, 355); s.vis.d = "vis"; s.vis.b = "ingen"; },
            faerdig: function (s) {
                danmark(s, 79); s.vis.d = "vis"; s.vis.b = "vis";
                s.linje(0, "Danmark ved forårsjævndøgn", "β = ", "34°", "vis");
            },
            trin: [
                jordTil(79, "forårsjævndøgn"),
                {
                    type: "felt", til: "tavle-0",
                    spm: "Beregn solhøjden β ved middag i Danmark ved forårsjævndøgn.",
                    pre: "β =", enhed: "°", facit: 34, tol: halvGrad(34),
                    start: function (s) { s.vis.b = "spm"; s.linje(0, "Danmark ved forårsjævndøgn", "β = ", "34°", "spm"); },
                    efter: function (s) { s.vis.b = "vis"; s.visLinje(0); },
                    fejl: function (v) {
                        if (Math.abs(v - 57.5) < 0.05 || Math.abs(v - 10.5) < 0.05) return "Ved jævndøgn er δ = 0°.";
                        if (Math.abs(v - 56) < 0.05) return "56° er breddegraden. Træk den fra 90°.";
                        return "Brug β = 90° − L + δ med L = 56° og δ = 0°.";
                    },
                    hint: ["Deklinationen står ved solstrålen.",
                           "Ved jævndøgn er δ = 0°.",
                           "β = 90° − 56° = 34°."],
                    slut: "Ved jævndøgn er δ = 0°, så β = 90° − 56° = 34°."
                }
            ]
        },
        {
            id: "aaret", navn: "Hele året",
            opsaet: function (s) { danmark(s, 79); s.startGraf(); },
            faerdig: function (s) { danmark(s, 79); s.startGraf(); s.fyldGraf(); s.graf.forskel = "vis"; },
            trin: [
                {
                    type: "handling", boble: "Træk", el: "jord",
                    spm: "Træk Jorden en hel omgang rundt om Solen.",
                    maal: function (s) { return s.grafFaerdig(); },
                    goer: function (s) { s.anim("lam", s.lam + 360, 4); },
                    svarTekst: "Grafen viser solhøjden ved middag hele året.",
                    hint: ["Træk Jorden langs banen. Grafen tegnes, mens du trækker.",
                           "Bliv ved, til Jorden er kommet hele vejen rundt.",
                           "Hele året er 365 dage."]
                },
                {
                    type: "felt", til: "graf-forskel",
                    spm: "Hvor mange grader højere står solen ved middag til sommersolhverv end til vintersolhverv?",
                    pre: "Forskel", enhed: "°", facit: 47, tol: halvGrad(47),
                    start: function (s) { s.graf.forskel = "spm"; },
                    efter: function (s) { s.graf.forskel = "vis"; },
                    fejl: function (v) {
                        if (Math.abs(v - 57.5) < 0.05 || Math.abs(v - 10.5) < 0.05) return "Træk solhøjden ved vintersolhverv fra solhøjden ved sommersolhverv.";
                        if (Math.abs(v - 23.5) < 0.05) return "23,5° er kun vejen fra jævndøgn op til sommersolhverv.";
                        if (Math.abs(v - 68) < 0.05) return "Træk fra i stedet for at lægge til.";
                        return "Aflæs de to tal på grafen, og træk dem fra hinanden.";
                    },
                    hint: ["Aflæs solhøjden ved sommersolhverv og ved vintersolhverv på grafen.",
                           "Den er 57,5° og 10,5°.",
                           "57,5° − 10,5° = 47°."],
                    slut: "Forskellen er 47°. Det er 2 · 23,5°, fordi jordaksen hælder 23,5°."
                }
            ]
        },
        {
            id: "foedselsdag", navn: "Din fødselsdag", frivillig: true,
            opsaet: function (s) { danmark(s, 1); s.vis.d = "vis"; s.vis.b = "ingen"; },
            trin: [
                {
                    type: "handling", boble: "Træk", el: "jord",
                    spm: "Træk Jorden rundt om Solen til din fødselsdag.",
                    maal: function (s) { return s.flyttet; },
                    goer: function (s) { s.flyttet = true; s.animDag(141, 1.4); },
                    svarTekst: "Jorden står nu ved 21. maj.",
                    hint: ["Træk Jorden langs banen. Datoen står under banen.",
                           "Slip Jorden, når datoen er din fødselsdag.",
                           "Har du travlt, så brug 21. maj."]
                },
                {
                    type: "felt", til: "tavle-0",
                    spm: function (s) { return "Beregn solhøjden β ved middag i Danmark den " + S.dato(s.dag()) + "."; },
                    pre: "β =", enhed: "°",
                    /* Motoren laeser tol som et tal: det foelger datoen, som start husker */
                    get tol() { return halvGrad(fdBeta); },
                    facit: function (s) { return s.beta(); },
                    facitTekst: function (s) { return S.tal(s.beta()); },
                    start: function (s) { fdBeta = s.beta(); s.vis.b = "spm"; s.linje(0, "Danmark den " + S.dato(s.dag()), "β = ", S.grad(s.beta()), "spm"); },
                    efter: function (s) { s.vis.b = "vis"; s.visLinje(0); },
                    fejl: function (v, s) {
                        var d = s.delta();
                        if (Math.abs(v - (90 - 56 - d)) < 0.05 && Math.abs(d) > 0.05) return "Læg deklinationen δ = " + S.grad(d) + " til, ikke fra.";
                        return "Brug β = 90° − L + δ med L = 56° og δ = " + S.grad(d) + ".";
                    },
                    hint: [function (s) { return "Deklinationen står ved solstrålen. Den er δ = " + S.grad(s.delta()) + "."; },
                           "Brug β = 90° − L + δ med L = 56°.",
                           function (s) { return "β = 90° − 56° + " + (s.delta() < 0 ? "(" + S.grad(s.delta()) + ")" : S.grad(s.delta())) + " = " + S.grad(s.beta()) + "."; }],
                    slut: function (s) { return "På din fødselsdag står solen " + S.grad(s.beta()) + " over horisonten ved middag i Danmark."; }
                }
            ]
        }
    ];
    D.FRI_AAR = {
        pause: "Træk Jorden rundt om Solen, og træk personen rundt på Jorden. Tavlen regner solhøjden ud.",
        alle: "Træk Jorden rundt om Solen, og træk personen rundt på Jorden. Tavlen regner solhøjden ud."
    };

    /* =================================================================
       FANE 3 RUNDT OM JORDEN (personen flyttes, regningen baglaens)
       ================================================================= */
    D.OPG_JORD = [
        {
            id: "vendekreds", navn: "Vendekredsen",
            opsaet: function (s) { s.L = 56; s.saetDag(172); },
            faerdig: function (s) {
                s.L = 23.5; s.saetDag(172);
                s.linje(0, "Solhøjden 90°", "L = ", "23,5° N", "vis");
            },
            trin: [
                {
                    type: "felt", til: "tavle-0",
                    spm: "På hvilken breddegrad er solhøjden 90° ved middag til sommersolhverv?",
                    pre: "L =", enhed: "° N", facit: 23.5, tol: halvGrad(23.5),
                    start: function (s) { s.linje(0, "Solhøjden 90°", "L = ", "23,5° N", "spm"); },
                    efter: function (s) { s.visLinje(0); s.maerke = { L: 23.5, navn: "23,5° N" }; },
                    fejl: function (v) {
                        if (Math.abs(v - 66.5) < 0.05) return "Ved 66,5° N står solen kun 47° over horisonten.";
                        if (Math.abs(v - 56) < 0.05) return "56° N er Danmark. Her står solen 57,5° over horisonten.";
                        if (Math.abs(v) < 0.05) return "Ved ækvator er solhøjden 90° ved jævndøgn. Nu er δ = 23,5°.";
                        return "Sæt β = 90° ind i β = 90° − L + δ.";
                    },
                    hint: ["Sæt β = 90° ind i formlen.",
                           "90° = 90° − L + δ giver L = δ.",
                           "L = δ = 23,5°."],
                    slut: "Solhøjden er 90°, hvor L = δ. Ved sommersolhverv er det på 23,5° N."
                },
                personTil(23.5, "Træk personen ned til 23,5° N.",
                    ["Træk personen langs Jordens overflade mod ækvator.",
                     "23,5° N er den gule prik.",
                     "Personen klikker fast på 23,5° N."]),
                {
                    type: "valg",
                    spm: "Hvor lang er personens skygge ved middag?",
                    start: function (s) { s.om = "skygge"; },
                    svar: [{ t: "Der er ingen skygge", ok: true },
                           { t: "Lige så lang som personen", forkl: "Skyggen er lige så lang som personen, når solhøjden er 45°. Se på udsigten." },
                           { t: "Længere end personen", forkl: "Skyggen er lang, når solen står lavt. Se på udsigten." }],
                    efter: function (s) { s.om = null; },
                    hint: ["Se på udsigten til højre.",
                           "Solen står lodret over personens hoved.",
                           "Solstrålen falder lige ned, så der er ingen skygge ved siden af personen."],
                    slut: "Solen står lodret over personen, så der er ingen skygge. Breddegraden 23,5° N kaldes Krebsens vendekreds."
                }
            ]
        },
        {
            id: "polarcirkel", navn: "Polarcirklen",
            opsaet: function (s) { s.L = 56; s.saetDag(172); },
            faerdig: function (s) {
                s.L = 66.5; s.saetDag(355);
                s.linje(0, "Solen i horisonten", "L = ", "66,5° N", "vis");
            },
            trin: [
                jordTil(355, "vintersolhverv"),
                {
                    type: "felt", til: "tavle-0",
                    spm: "På hvilken breddegrad står solen lige i horisonten ved middag?",
                    pre: "L =", enhed: "° N", facit: 66.5, tol: halvGrad(66.5),
                    start: function (s) { s.linje(0, "Solen i horisonten", "L = ", "66,5° N", "spm"); },
                    efter: function (s) { s.visLinje(0); s.maerke = { L: 66.5, navn: "66,5° N" }; },
                    film: function (s) { s.animL(66.5, 1.2); },
                    seIgen: function (s) { s.L = 56; s.animL(66.5, 1.2); },
                    fejl: function (v) {
                        if (Math.abs(v - 23.5) < 0.05) return "Ved 23,5° N står solen 43° over horisonten. I horisonten er β = 0°.";
                        if (Math.abs(v - 113.5) < 0.05) return "Husk, at δ = −23,5° er negativ.";
                        if (Math.abs(v - 90) < 0.05) return "Ved Nordpolen står solen 23,5° under horisonten.";
                        return "Sæt β = 0° og δ = −23,5° ind i β = 90° − L + δ.";
                    },
                    hint: ["I horisonten er solhøjden β = 0°.",
                           "0° = 90° − L + (−23,5°).",
                           "L = 90° − 23,5° = 66,5°."],
                    slut: "Ved polarcirklen på 66,5° N står solen lige i horisonten. Længere mod nord står den ikke op."
                }
            ]
        },
        {
            id: "find-stedet", navn: "Find stedet",
            opsaet: function (s) { s.L = 50; s.saetDag(79); s.vis.L = "spm"; },
            faerdig: function (s) {
                s.L = 50; s.saetDag(172);
                s.linje(0, "Personens breddegrad", "L = ", "50° N", "vis");
                s.linje(1, "Til sommersolhverv", "β = ", "63,5°", "vis");
            },
            trin: [
                {
                    type: "felt", til: "L",
                    spm: "Solen står 40° over horisonten ved middag til forårsjævndøgn. Hvilken breddegrad står personen på?",
                    pre: "L =", enhed: "° N", facit: 50, tol: halvGrad(50),
                    efter: function (s) { s.vis.L = "vis"; s.linje(0, "Personens breddegrad", "L = ", "50° N", "vis"); },
                    fejl: function (v) {
                        if (Math.abs(v - 40) < 0.05) return "40° er solhøjden. Breddegraden er vinklen fra ækvator ved Jordens centrum.";
                        if (Math.abs(v - 130) < 0.05) return "Løs 40° = 90° − L. Så er L = 90° − 40°.";
                        return "Ved jævndøgn er δ = 0°, så 40° = 90° − L.";
                    },
                    hint: ["Ved jævndøgn er δ = 0°.",
                           "40° = 90° − L.",
                           "L = 90° − 40° = 50°."],
                    slut: "40° = 90° − L giver L = 50°. Personen står på 50° N."
                },
                jordTil(172, "sommersolhverv", { start: function (s) { s.vis.b = "ingen"; } }),
                {
                    type: "felt", til: "tavle-1",
                    spm: "Hvor stor er solhøjden β ved middag på samme sted nu?",
                    pre: "β =", enhed: "°", facit: 63.5, tol: halvGrad(63.5),
                    start: function (s) { s.vis.b = "spm"; s.linje(1, "Til sommersolhverv", "β = ", "63,5°", "spm"); },
                    efter: function (s) { s.vis.b = "vis"; s.visLinje(1); },
                    fejl: function (v) {
                        if (Math.abs(v - 16.5) < 0.05) return "Ved sommersolhverv er δ positiv. Læg 23,5° til.";
                        if (Math.abs(v - 40) < 0.05) return "40° var solhøjden ved jævndøgn. Nu er δ = 23,5°.";
                        return "Brug β = 90° − L + δ med L = 50° og δ = 23,5°.";
                    },
                    hint: ["Brug formlen øverst på tavlen.",
                           "L = 50° og δ = 23,5°.",
                           "β = 90° − 50° + 23,5° = 63,5°."],
                    slut: "β = 90° − 50° + 23,5° = 63,5°. Solen står 23,5° højere end ved jævndøgn."
                }
            ]
        },
        {
            id: "nordkap", navn: "Nordkap", frivillig: true, knap: "Udfordring →",
            opsaet: function (s) { s.L = 56; s.saetDag(355); s.vis.b = "ingen"; s.maerke = { L: 71, navn: "Nordkap" }; },
            faerdig: function (s) { s.L = 71; s.saetDag(355); s.vis.b = "vis"; s.maerke = { L: 71, navn: "Nordkap" }; },
            trin: [{
                type: "valg",
                spm: "Nordkap ligger på 71° N. Hvor står solen ved middag 21. december?",
                svar: [{ t: "Under horisonten", ok: true },
                       { t: "4,5° over horisonten", forkl: "90° − 71° − 23,5° giver −4,5°. Et negativt tal betyder under horisonten." },
                       { t: "42,5° over horisonten", forkl: "Om vinteren er δ = −23,5°. Den skal trækkes fra." }],
                efter: function (s) { s.vis.b = "vis"; },
                film: function (s) { s.animL(71, 1.2); },
                seIgen: function (s) { s.L = 56; s.animL(71, 1.2); },
                hint: ["Brug β = 90° − L + δ med L = 71° og δ = −23,5°.",
                       "90° − 71° − 23,5° = −4,5°.",
                       "En negativ solhøjde betyder, at solen er under horisonten."],
                slut: "β = 90° − 71° − 23,5° = −4,5°. Solen står ikke op. Det kaldes mørketid."
            }]
        },
        {
            id: "sydney", navn: "Sydney", frivillig: true, knap: "Udfordring →",
            opsaet: function (s) { s.L = 56; s.saetDag(355); s.vis.b = "ingen"; s.maerke = { L: -34, navn: "Sydney", klode: "oest" }; },
            faerdig: function (s) { s.L = -34; s.saetDag(355); s.vis.b = "vis"; s.maerke = { L: -34, navn: "Sydney", klode: "oest" }; },
            trin: [{
                type: "valg",
                spm: "Sydney ligger på 34° S. Hvor stor er solhøjden β ved middag i Sydney 21. december?",
                svar: [{ t: "79,5° mod nord", ok: true },
                       { t: "32,5° mod syd", forkl: "Det er solhøjden i Sydney 21. juni. I december er det sommer på den sydlige halvkugle." },
                       { t: "10,5° mod syd", forkl: "Det er solhøjden i Danmark 21. december." }],
                efter: function (s) { s.vis.b = "vis"; },
                film: function (s) { s.animL(-34, 1.6); },
                seIgen: function (s) { s.L = 56; s.animL(-34, 1.6); },
                hint: ["21. december står solen lodret over 23,5° S.",
                       "Sydney ligger 34° − 23,5° = 10,5° syd for det sted.",
                       "Solen står 10,5° fra lodret, mod nord. Så er β = 90° − 10,5°."],
                slut: "Solen står lodret over 23,5° S, 10,5° nord for Sydney. Så er β = 79,5° mod nord."
            }]
        }
    ];
}());
