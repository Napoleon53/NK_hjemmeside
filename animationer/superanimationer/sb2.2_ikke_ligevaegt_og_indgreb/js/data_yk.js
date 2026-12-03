/* =====================================================================
   data_yk.js - opgaverne paa fane 3 (Y og K) og fane 4 (Regn på Y)

   Runde T26 (3. dec. 2026). Fane 3 viser bogens tallinje (figuren
   indgreb-tallinje.svg i B2.3): en raekke pr. oejeblik ("Før indgrebet",
   "Lige efter indgrebet", "Bagefter"). Fane 4 regner Y ud som i bogens
   eksempel "Hvilken vej går reaktionen?" med de fire trin Reaktionsbrøken,
   Tallene, Sammenligningen og Konklusion.

   Tallene giver Y = K praecist ved ligevaegt (K = 4,0 ved 530 °C):
     opgave 1: alle fire 0,30 M (Y = 1,0) -> 0,20 / 0,20 / 0,40 / 0,40 M
     opgave 2: 0,10 / 0,10 / 0,50 / 0,50 M (Y = 25) -> det samme
     opgave 3: bogens indgreb, [H₂] 0,20 -> 0,45 M (Y = 9,0) -> [H₂] = 0,42 M
     opgave 4: [CO] 0,20 -> 0,50 M (Y = 1,6) -> [CO] = 0,43 M
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};

    /* ----- Trin, der gaar igen ------------------------------------------------------------- */
    function maal(spm) {
        return { type: "handling", spm: spm, el: "kar", boble: "Klik",
            maal: function (s) { return s.maaltFaerdig(); },
            goer: function (s) { s.springMaal(); },
            hint: ["Beholderen er glaskassen til venstre.", "Et klik måler alle koncentrationerne i beholderen.", "Klik på beholderen."],
            svarTekst: "Koncentrationerne er målt." };
    }
    function koer(spm, raekke) {
        return { type: "handling", spm: spm, el: "kar", boble: "Klik",
            maal: function (s) { return s.reageret(); },
            goer: function (s) { s.springReaktion(); },
            seIgen: function (s) { s.seIgenReaktion(); },
            efter: raekke === undefined ? undefined : function (s) { s.skriv(raekke); },
            hint: ["Beholderen er glaskassen til venstre.", "Et klik lader reaktionen forløbe, til der er ligevægt.", "Klik på beholderen."],
            svarTekst: "Reaktionen har forløbet, til der er ligevægt." };
    }
    function tilsaet(stof, formel) {
        return { type: "handling", spm: "Tilsæt " + formel + ". Klik på gasflasken med " + formel + ".", el: "flaske", boble: "Klik",
            maal: function (s) { return s.indgrebSket(); },
            goer: function (s) { s.springIndgreb(); },
            seIgen: function (s) { s.seIgenIndgreb(); },
            hint: ["Gasflasken står til venstre for beholderen.", "Der står " + formel + " på flaskens etiket.", "Klik på gasflasken."],
            svarTekst: "Der er tilsat " + formel + " til beholderen." };
    }
    function retning(spm, ok, forkl, efter, slut, hint) {
        var hoejre = ok === "hoejre";
        return { type: "valg", spm: spm, fastOrden: true,
            svar: [{ t: "Mod højre", ok: hoejre, forkl: hoejre ? "" : forkl.hoejre },
                   { t: "Mod venstre", ok: !hoejre, forkl: hoejre ? forkl.venstre : "" },
                   { t: "Den forløber ikke", forkl: forkl.ikke }],
            hint: hint, efter: efter, slut: slut };
    }

    /* =====================================================================
       FANE 3: Y OG K (tallinjen)
       ===================================================================== */
    D.YK_OPG = [
        { id: "lille", navn: "Y mindre end K", start: { CO: 0.30, H2O: 0.30, CO2: 0.30, H2: 0.30 },
          raekker: ["Lige efter blandingen", "Bagefter"],
          tekster: ["*Y* er mindre end *K*", "reaktionen forløb mod højre, til *Y* = *K*"],
          trin: [maal("Mål koncentrationerne i beholderen. Klik på beholderen."),
                 { type: "valg", spm: "Sammenlign *Y* med *K*. Hvad gælder for blandingen?", fastOrden: true,
                   svar: [{ t: "*Y* er mindre end *K*", ok: true },
                          { t: "*Y* er større end *K*", forkl: "*Y* = 1,0 og *K* = 4,0. *Y* ligger til venstre for *K* på tallinjen." },
                          { t: "*Y* er lig med *K*", forkl: "*Y* = 1,0 og *K* = 4,0 er ikke ens. Derfor er blandingen ikke i ligevægt." }],
                   hint: ["*Y* står på arket, og *K* står i den grønne boks.", "*Y* = 1,0 og *K* = 4,0.", "Punktet *Y* ligger til venstre for stregen *K* på tallinjen."],
                   efter: function (s) { s.skriv(0); },
                   slut: "*Y* = 1,0 er mindre end *K* = 4,0. Blandingen er ikke i ligevægt." },
                 koer("Lad reaktionen forløbe. Klik på beholderen."),
                 retning("Hvilken vej forløb reaktionen?", "hoejre",
                         { venstre: "Koncentrationerne af CO₂ og H₂ blev større. Stofferne til højre blev dannet, så reaktionen forløb mod højre.",
                           ikke: "Koncentrationerne ændrede sig. Koncentrationen af CO faldt fra 0,30 M til 0,20 M." },
                         function (s) { s.skriv(1); },
                         "Reaktionen forløb mod højre. Der blev dannet CO₂ og H₂, så *Y* voksede.",
                         ["Se på skiltene i beholderen.", "Koncentrationerne af CO₂ og H₂ blev større.", "CO₂ og H₂ står til højre for ⇌."]),
                 { type: "valg", spm: "Hvorfor ændrer koncentrationerne sig ikke mere?", fastOrden: true,
                   svar: [{ t: "*Y* er blevet lig med *K*", ok: true },
                          { t: "Der er ikke mere CO", forkl: "Der er stadig 0,20 M CO i beholderen." },
                          { t: "Reaktionerne er gået i stå", forkl: "Reaktionerne i begge retninger forløber hele tiden. Ved ligevægt forløber de lige hurtigt." }],
                   hint: ["Se på tallinjen under Bagefter.", "Punktet *Y* står nu ved stregen *K*.", "Når *Y* = *K*, er blandingen i ligevægt."],
                   slut: "Reaktionen forløber, indtil *Y* = *K*. Så er blandingen i ligevægt, og koncentrationerne ændrer sig ikke mere." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "stor", navn: "Y større end K", start: { CO: 0.10, H2O: 0.10, CO2: 0.50, H2: 0.50 },
          raekker: ["Lige efter blandingen", "Bagefter"],
          tekster: ["*Y* er større end *K*", "reaktionen forløb mod venstre, til *Y* = *K*"],
          trin: [maal("Der er en ny blanding i beholderen. Klik på beholderen for at måle."),
                 { type: "valg", spm: "Sammenlign *Y* med *K*. Hvad gælder for den nye blanding?", fastOrden: true,
                   svar: [{ t: "*Y* er mindre end *K*", forkl: "*Y* = 25 og *K* = 4,0. *Y* ligger til højre for *K* på tallinjen." },
                          { t: "*Y* er større end *K*", ok: true },
                          { t: "*Y* er lig med *K*", forkl: "*Y* = 25 og *K* = 4,0 er ikke ens. Derfor er blandingen ikke i ligevægt." }],
                   hint: ["*Y* står på arket, og *K* står i den grønne boks.", "*Y* = 25 og *K* = 4,0.", "Punktet *Y* ligger til højre for stregen *K* på tallinjen."],
                   efter: function (s) { s.skriv(0); },
                   slut: "*Y* = 25 er større end *K* = 4,0. Der er for meget produkt i forhold til ligevægten." },
                 retning("Hvilken vej vil reaktionen forløbe for at bringe *Y* nærmere *K*?", "venstre",
                         { hoejre: "Mod højre bliver der dannet mere CO₂ og H₂, og *Y* bliver endnu større.",
                           ikke: "Blandingen er ikke i ligevægt, fordi *Y* ikke er lig med *K*. Derfor forløber reaktionen." },
                         null,
                         "Mod venstre bliver CO₂ og H₂ forbrugt, så *Y* bliver mindre og kommer nærmere *K*.",
                         ["*Y* skal blive mindre for at komme ned til *K*.", "CO₂ og H₂ står over brøkstregen.", "Når CO₂ og H₂ bliver forbrugt, bliver *Y* mindre."]),
                 koer("Prøv efter. Klik på beholderen.", 1),
                 { type: "valg", spm: "Hvad skete der med koncentrationerne af CO₂ og H₂?", fastOrden: true,
                   svar: [{ t: "De blev mindre", ok: true },
                          { t: "De blev større", forkl: "Koncentrationen af CO₂ faldt fra 0,50 M til 0,40 M. Mod venstre bliver CO₂ og H₂ forbrugt." },
                          { t: "De ændrede sig ikke", forkl: "Koncentrationen af CO₂ faldt fra 0,50 M til 0,40 M, da reaktionen forløb." }],
                   hint: ["Se på skiltene med CO₂ og H₂ i beholderen.", "Før reaktionen var de 0,50 M.", "Stofferne til højre bliver forbrugt, når reaktionen forløber mod venstre."],
                   slut: "CO₂ og H₂ blev forbrugt, og CO og H₂O blev dannet. Derfor faldt *Y* fra 25 til 4,0." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "tilH2", navn: "Tilsæt H₂", start: { CO: 0.10, H2O: 0.10, CO2: 0.20, H2: 0.20 }, maalt: true, ind: { s: "H2", til: 0.45 },
          raekker: ["Før indgrebet", "Lige efter indgrebet", "Bagefter"],
          tekster: ["blandingen er i ligevægt, så *Y* = *K*", "der er tilsat H₂, så *Y* er større end *K*", "reaktionen forløber mod venstre, til *Y* = *K* igen"],
          trin: [tilsaet("H2", "H₂"),
                 { type: "valg", spm: "Hvad skete der med *Y*, da der kom mere H₂ i beholderen?", fastOrden: true,
                   svar: [{ t: "*Y* blev større end *K*", ok: true },
                          { t: "*Y* blev mindre end *K*", forkl: "H₂ står over brøkstregen. Når koncentrationen af H₂ stiger, bliver *Y* større." },
                          { t: "*Y* er stadig lig med *K*", forkl: "*Y* = 9,0 nu, og *K* = 4,0. Indgrebet ændrede *Y*, men ikke *K*." }],
                   hint: ["Se på tallinjen under Lige efter indgrebet.", "H₂ står over brøkstregen i *Y*.", "*Y* = 9,0 og *K* = 4,0."],
                   efter: function (s) { s.skriv(1); },
                   slut: "*Y* steg fra 4,0 til 9,0. *K* er den samme, fordi temperaturen ikke har ændret sig." },
                 retning("Hvilken vej vil reaktionen forløbe nu?", "venstre",
                         { hoejre: "Mod højre bliver der dannet mere H₂, og *Y* bliver endnu større.",
                           ikke: "Efter indgrebet er *Y* ikke lig med *K*. Derfor forløber reaktionen." },
                         null,
                         "*Y* er større end *K*, så reaktionen forløber mod venstre og forbruger noget af det tilsatte H₂.",
                         ["*Y* skal blive mindre for at komme ned til *K*.", "Mod venstre bliver CO₂ og H₂ forbrugt.", "Når CO₂ og H₂ bliver forbrugt, bliver *Y* mindre."]),
                 koer("Prøv efter. Klik på beholderen.", 2),
                 { type: "valg", spm: "Hvordan er koncentrationen af H₂ ved den nye ligevægt?", fastOrden: true,
                   svar: [{ t: "Mellem 0,20 M og 0,45 M", ok: true },
                          { t: "Tilbage på 0,20 M", forkl: "Koncentrationen af H₂ er 0,42 M nu. Reaktionen modvirker indgrebet, men ophæver det ikke." },
                          { t: "Større end 0,45 M", forkl: "Reaktionen forløb mod venstre og forbrugte H₂. Koncentrationen faldt fra 0,45 M til 0,42 M." }],
                   hint: ["Se på skiltet med H₂ i beholderen.", "Før indgrebet var koncentrationen af H₂ 0,20 M.", "Lige efter indgrebet var den 0,45 M."],
                   slut: "Ved den nye ligevægt er koncentrationen af H₂ 0,42 M. Det er mindre end 0,45 M, men mere end 0,20 M før indgrebet." }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "tilCO", navn: "Tilsæt CO", start: { CO: 0.20, H2O: 0.20, CO2: 0.40, H2: 0.40 }, maalt: true, ind: { s: "CO", til: 0.50 }, skjulY: true,
          raekker: ["Før indgrebet", "Lige efter indgrebet", "Bagefter"],
          tekster: ["blandingen er i ligevægt, så *Y* = *K*", "der er tilsat CO, så *Y* er mindre end *K*", "reaktionen forløber mod højre, til *Y* = *K* igen"],
          trin: [tilsaet("CO", "CO"),
                 { type: "felt", spm: "Regn *Y* ud lige efter indgrebet.", pre: "*Y* =", enhed: "", facit: 1.6, tol: 0.02,
                   hint: ["Tallene står i brøken på arket.", "Over brøkstregen giver 0,40 M · 0,40 M = 0,16 M².", "Under brøkstregen giver 0,50 M · 0,20 M = 0,10 M²."],
                   fejl: function (v) {
                       if (Math.abs(v - 0.625) < 0.02) return "Du har byttet om på tæller og nævner. Produkterne CO₂ og H₂ står over brøkstregen.";
                       if (Math.abs(v - 4) < 0.05) return "4,0 var *Y* før indgrebet. Nu er koncentrationen af CO 0,50 M.";
                       return "";
                   },
                   til: "Y",
                   efter: function (s) { s.visY(); s.skriv(1); },
                   slut: "*Y* = 1,6 er mindre end *K* = 4,0. CO står under brøkstregen, så *Y* blev mindre." },
                 retning("Hvilken vej vil reaktionen forløbe nu?", "hoejre",
                         { venstre: "Mod venstre bliver der dannet mere CO, og *Y* bliver endnu mindre.",
                           ikke: "Efter indgrebet er *Y* ikke lig med *K*. Derfor forløber reaktionen." },
                         null,
                         "*Y* er mindre end *K*, så reaktionen forløber mod højre og forbruger noget af det tilsatte CO.",
                         ["*Y* skal blive større for at komme op til *K*.", "Mod højre bliver CO₂ og H₂ dannet.", "CO₂ og H₂ står over brøkstregen."]),
                 koer("Prøv efter. Klik på beholderen.", 2),
                 { type: "valg", spm: "Hvad skete der med det tilsatte CO, da reaktionen forløb?", fastOrden: true,
                   svar: [{ t: "Noget af det blev forbrugt", ok: true },
                          { t: "Det hele blev forbrugt", forkl: "Koncentrationen af CO er 0,43 M nu og var 0,20 M før indgrebet. Kun noget af det tilsatte CO blev forbrugt." },
                          { t: "Der blev dannet mere CO", forkl: "Koncentrationen af CO faldt fra 0,50 M til 0,43 M. Når reaktionen forløber mod højre, bliver CO forbrugt." }],
                   hint: ["Se på skiltet med CO i beholderen.", "Lige efter indgrebet var koncentrationen af CO 0,50 M.", "Før indgrebet var den 0,20 M."],
                   slut: "Noget af det tilsatte CO blev forbrugt. Ligevægten modvirker indgrebet, men ophæver det ikke." }],
          faerdig: function (s) { s.faerdig(); } }
    ];

    /* =====================================================================
       FANE 4: REGN PÅ Y (bogens eksempel og de fire trin)
       ===================================================================== */
    var BROEK_CO = "*Y* = {[CO₂] · [H₂]|[CO] · [H₂O]}";

    /* Opgave 2 har nye tal, og den rigtige retning afhaenger af tallene.
       Svarene laves derfor ud fra den variant, scenen staar med (D.regnTal). */
    var NYE = [{ c: { CO: 0.20, H2O: 0.10, CO2: 0.20, H2: 0.30 }, Y: 3.0, ret: "hoejre" },
               { c: { CO: 0.10, H2O: 0.20, CO2: 0.30, H2: 0.40 }, Y: 6.0, ret: "venstre" },
               { c: { CO: 0.20, H2O: 0.20, CO2: 0.40, H2: 0.40 }, Y: 4.0, ret: "lig" }];
    function nyeSvar() {
        var v = D.regnTal || NYE[0], yt = NK.Hj.tal(v.Y, 1);
        return [{ t: "Mod højre", ok: v.ret === "hoejre",
                  forkl: v.ret === "lig" ? "*Y* = *K* = 4,0, så blandingen er i ligevægt." : "*Y* = " + yt + " er større end *K* = 4,0. Så forløber reaktionen mod venstre." },
                { t: "Mod venstre", ok: v.ret === "venstre",
                  forkl: v.ret === "lig" ? "*Y* = *K* = 4,0, så blandingen er i ligevægt." : "*Y* = " + yt + " er mindre end *K* = 4,0. Så forløber reaktionen mod højre." },
                { t: "Den er i ligevægt", ok: v.ret === "lig",
                  forkl: "*Y* = " + yt + " og *K* = 4,0 er ikke ens. Blandingen er kun i ligevægt, når *Y* = *K*." }];
    }

    D.REGN_OPG = [
        { id: "bog", navn: "Bogens eksempel", reak: "co", start: { CO: 0.10, H2O: 0.10, CO2: 0.20, H2: 0.45 },
          trin: [maal("Er blandingen i ligevægt? Mål først koncentrationerne. Klik på beholderen."),
                 { type: "valg", spm: "Hvilken brøk er reaktionsbrøken *Y*?", fastOrden: true,
                   start: function (s) { s.vis("broek?"); },
                   svar: [{ t: BROEK_CO, ok: true },
                          { t: "*Y* = {[CO] · [H₂O]|[CO₂] · [H₂]}", forkl: "Produkterne står over brøkstregen, og reaktanterne står under." },
                          { t: "*Y* = {[CO₂] + [H₂]|[CO] + [H₂O]}", forkl: "Koncentrationerne ganges i reaktionsbrøken. De lægges ikke sammen." }],
                   hint: ["Produkterne står over brøkstregen.", "CO₂ og H₂ er produkterne.", "Koncentrationerne ganges med hinanden."],
                   til: "broek",
                   efter: function (s) { s.vis("broek"); },
                   slut: "Alle fire stoffer er gasser, så de er alle med i brøken. Produkterne står over brøkstregen, og reaktanterne står under." },
                 { type: "felt", spm: "Sæt koncentrationerne ind i reaktionsbrøken, og regn *Y* ud.", pre: "*Y* =", enhed: "", facit: 9.0, facitTekst: "9,0", tol: 0.02,
                   start: function (s) { s.vis("tal?"); },
                   hint: ["Koncentrationerne står på skiltene i beholderen.", "Over brøkstregen giver 0,20 M · 0,45 M = 0,090 M².", "Under brøkstregen giver 0,10 M · 0,10 M = 0,010 M²."],
                   fejl: function (v) {
                       if (Math.abs(v - 1 / 9) < 0.005) return "Du har byttet om på tæller og nævner. Produkterne CO₂ og H₂ står over brøkstregen.";
                       if (Math.abs(v - 3.25) < 0.05) return "Koncentrationerne skal ganges med hinanden. De lægges ikke sammen.";
                       return "";
                   },
                   til: "Y",
                   efter: function (s) { s.vis("tal"); },
                   slut: "*Y* = 9,0. Farverne viser, hvilke koncentrationer der står over og under brøkstregen." },
                 { type: "valg", spm: "Sammenlign *Y* med *K*. Hvad gælder for blandingen?", fastOrden: true,
                   svar: [{ t: "*Y* er mindre end *K*", forkl: "*Y* = 9,0 og *K* = 4,0. 9,0 er større end 4,0." },
                          { t: "*Y* er større end *K*", ok: true },
                          { t: "*Y* er lig med *K*", forkl: "*Y* = 9,0 og *K* = 4,0 er ikke ens." }],
                   hint: ["*K* står i den grønne boks under beholderen.", "*Y* = 9,0 og *K* = 4,0.", "9,0 er større end 4,0."],
                   til: "sml",
                   start: function (s) { s.vis("sml?"); },
                   efter: function (s) { s.vis("sml"); },
                   slut: "*Y* = 9,0 og *K* = 4,0, så *Y* er større end *K*. Blandingen er ikke i ligevægt." },
                 retning("Hvilken vej forløber reaktionen?", "venstre",
                         { hoejre: "Mod højre bliver *Y* endnu større. Reaktionen forløber i den retning, der bringer *Y* nærmere *K*.",
                           ikke: "Blandingen er ikke i ligevægt, fordi *Y* ikke er lig med *K*. Derfor forløber reaktionen." },
                         function (s) { s.vis("konk"); },
                         "CO₂ og H₂ bliver forbrugt, og CO og H₂O bliver dannet, indtil *Y* er faldet til 4,0.",
                         ["*Y* er større end *K*.", "*Y* skal blive mindre for at komme ned til *K*.", "Når CO₂ og H₂ bliver forbrugt, bliver *Y* mindre."])],
          faerdig: function (s) { s.faerdig(); } },

        { id: "nye", navn: "Nye tal", reak: "co", tal: NYE, ark: ["broek"],
          trin: [maal("Der er en ny blanding i beholderen. Klik på beholderen for at måle."),
                 { type: "felt", spm: "Sæt koncentrationerne ind i reaktionsbrøken, og regn *Y* ud.", pre: "*Y* =", enhed: "",
                   facit: function (s) { return s.Yv(); }, facitTekst: function (s) { return NK.Hj.tal(s.Yv(), 1); }, tol: 0.02,
                   start: function (s) { s.vis("tal?"); },
                   hint: ["Koncentrationerne står på skiltene i beholderen.", "Over brøkstregen står [CO₂] · [H₂].", "Under brøkstregen står [CO] · [H₂O]."],
                   fejl: function (v, s) { return Math.abs(v * s.Yv() - 1) < 0.03 ? "Du har byttet om på tæller og nævner. Produkterne CO₂ og H₂ står over brøkstregen." : ""; },
                   til: "Y",
                   efter: function (s) { s.vis("tal"); },
                   slut: function (s) { return "*Y* = " + NK.Hj.tal(s.Yv(), 1) + ", og *K* = 4,0."; } },
                 { type: "valg", spm: "Hvilken vej forløber reaktionen?", fastOrden: true,
                   get svar() { return nyeSvar(); },
                   hint: ["Sammenlign *Y* med *K* = 4,0.", "Er *Y* mindre end *K*, forløber reaktionen mod højre.", "Er *Y* større end *K*, forløber reaktionen mod venstre."],
                   efter: function (s) { s.vis("sml"); s.vis("konk"); },
                   film: function (s) { s.reager(); },
                   seIgen: function (s) { s.seIgenReaktion(); },
                   slut: function () {
                       var v = D.regnTal || NYE[0];
                       return v.ret === "lig" ? "*Y* = *K*, så blandingen er i ligevægt, og koncentrationerne ændrer sig ikke." :
                           v.ret === "hoejre" ? "*Y* er mindre end *K*, så reaktionen forløber mod højre, indtil *Y* = *K*." :
                           "*Y* er større end *K*, så reaktionen forløber mod venstre, indtil *Y* = *K*.";
                   } }],
          faerdig: function (s) { s.faerdig(); } },

        { id: "so3", navn: "Svovltrioxid", reak: "so3", start: { SO2: 0.20, O2: 0.10, SO3: 0.40 },
          trin: [maal("Nu er reaktionen en anden. Mål koncentrationerne. Klik på beholderen."),
                 { type: "valg", spm: "Hvilken brøk er reaktionsbrøken *Y* for den nye reaktion?", fastOrden: true,
                   start: function (s) { s.vis("broek?"); },
                   svar: [{ t: "*Y* = {[SO₃]|[SO₂] · [O₂]}", forkl: "Tallet 2 foran SO₃ og SO₂ i reaktionsskemaet bliver til eksponenten 2 i reaktionsbrøken." },
                          { t: "*Y* = {[SO₃]²|[SO₂]² · [O₂]}", ok: true },
                          { t: "*Y* = {2 · [SO₃]|2 · [SO₂] · [O₂]}", forkl: "Tallet 2 foran SO₃ og SO₂ bliver til en eksponent. Koncentrationen ganges ikke med 2." }],
                   hint: ["Produktet SO₃ står over brøkstregen.", "Der står 2 foran SO₃ og SO₂ i reaktionsskemaet.", "Tallet foran et stof bliver til en eksponent."],
                   til: "broek",
                   efter: function (s) { s.vis("broek"); },
                   slut: "Tallet 2 foran SO₃ og SO₂ bliver til eksponenten 2. O₂ har eksponenten 1, som ikke skrives." },
                 { type: "felt", spm: "Sæt koncentrationerne ind i reaktionsbrøken, og regn *Y* ud.", pre: "*Y* =", enhed: "M⁻¹", facit: 40, tol: 0.02,
                   start: function (s) { s.vis("tal?"); },
                   hint: ["Koncentrationerne står på skiltene i beholderen.", "Over brøkstregen giver (0,40 M)² = 0,16 M².", "Under brøkstregen giver (0,20 M)² · 0,10 M = 0,0040 M³."],
                   fejl: function (v) {
                       if (Math.abs(v - 20) < 0.5) return "Husk eksponenterne. Koncentrationerne af SO₃ og SO₂ skal sættes i anden.";
                       if (Math.abs(v - 0.025) < 0.001) return "Du har byttet om på tæller og nævner. Produktet SO₃ står over brøkstregen.";
                       return "";
                   },
                   til: "Y",
                   efter: function (s) { s.vis("tal"); },
                   slut: "*Y* = 40 M⁻¹. Enheden er M⁻¹, fordi der står M² over brøkstregen og M³ under." },
                 { type: "valg", spm: "*K* = 280 M⁻¹ ved 727 °C. Hvilken vej forløber reaktionen?", fastOrden: true,
                   svar: [{ t: "Mod højre", ok: true },
                          { t: "Mod venstre", forkl: "*Y* = 40 M⁻¹ er mindre end *K* = 280 M⁻¹. Så forløber reaktionen mod højre." },
                          { t: "Den er i ligevægt", forkl: "*Y* = 40 M⁻¹ og *K* = 280 M⁻¹ er ikke ens. Blandingen er kun i ligevægt, når *Y* = *K*." }],
                   hint: ["Sammenlign *Y* med *K*.", "*Y* = 40 M⁻¹ er mindre end *K* = 280 M⁻¹.", "Er *Y* mindre end *K*, forløber reaktionen mod højre."],
                   efter: function (s) { s.vis("sml"); s.vis("konk"); },
                   film: function (s) { s.reager(); },
                   seIgen: function (s) { s.seIgenReaktion(); },
                   slut: "*Y* er mindre end *K*, så reaktionen forløber mod højre. Der dannes SO₃, indtil *Y* = 280 M⁻¹." }],
          faerdig: function (s) { s.faerdig(); } }
    ];
    D.REGN_NYE = NYE;
}());
