/* =====================================================================
   data.js - opgaverne paa de fire faner (runde T31, 6. dec. 2026)

   Bogens B8.3 Log *P* og log *D* (R28):
     Fane 1 Log *P*        b8-fordeling-octanol: 10 kugler i octan-1-ol og 1 i
                         vand, 1 kugle = 0,0010 M, K_F = 10 og log *P* = 1.
                         Glucose (log *P* −3,0) og ibuprofen (4,0) fra
                         opgave B8.3.1.
     Fane 2 Log *D*        b8-opg-4-former (opgave B8.3.5): tragt A med lav
                         pH (log *D* = log *P* = 1) og tragt B med hoej pH
                         (D = 10/(1 + 9) = 1 og log *D* = 0).
     Fane 3 Kurven       b8-logd-kurve og b8-logd-syre-base: acetylsalicylsyre
                         (log *P* 1,2, pKₛ 3,5, mavesæk 1,2 og blod −2,7) og
                         amfetamin (log *P* 1,8, pKₛ 9,9).
     Fane 4 Beregn log *D* Eksemplet "Log *D* for acetylsalicylsyre" og
                         tilnaermelsen for amfetamin i blodet (−0,7).
                         Ibuprofen i tyndtarmen (1,9) og udfordringen (pH 4,7,
                         hvor log *D* = 0) er ikke bogens opgavetal.
   Hvert trin har tre hint og svar paa hoejst 36 tegn (R7, R8).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};
    function naer(v, f, tol) { return Math.abs(v - f) <= Math.max(Math.abs(f) * (tol || 0.02), 0.03); }

    /* =================================================================
       FANE 1: LOG P
       ================================================================= */
    D.LOGP_OPG = [
        { id: "ryst", navn: "Ryst skilletragten",
          trin: [
              { type: "handling", spm: "Ryst skilletragten.", el: "tragt", boble: "Klik",
                maal: function (s) { return s.rystet; },
                goer: function (s) { s.ryst(); },
                seIgen: function (s) { s.ryst(); },
                hint: ["Skilletragten står i stativet til venstre.", "Skilletragten har en gul ramme.", "Klik på skilletragten."],
                svarTekst: "Lægemidlet har fordelt sig mellem octan-1-ol og vand." },
              { type: "valg", spm: "I hvilket lag er der flest molekyler af lægemidlet?",
                svar: [{ t: "I octan-1-ol", ok: true },
                       { t: "I vandet", forkl: "Luppen viser 10 molekyler i octan-1-ol foroven og kun 1 i vandet forneden." },
                       { t: "Lige mange i begge lag", forkl: "De to lag har samme rumfang, men der er 10 molekyler i octan-1-ol og 1 i vandet." }],
                hint: ["Luppen viser grænsen mellem de to lag forstørret.", "Octan-1-ol ligger øverst og vandet nederst.", "Tæl de orange kugler i hver halvdel af luppen."],
                slut: "Der er 10 molekyler i octan-1-ol og 1 i vandet. Lægemidlet går mest over i octan-1-ol." },
              { type: "valg", spm: "Er lægemidlet hydrofilt eller hydrofobt?",
                svar: [{ t: "Hydrofobt", ok: true },
                       { t: "Hydrofilt", forkl: "Et hydrofilt stof findes mest i vandlaget. Lægemidlet findes mest i octan-1-ol." },
                       { t: "Hverken hydrofilt eller hydrofobt", forkl: "Lægemidlet fordeler sig ikke ligeligt mellem lagene. Det findes mest i octan-1-ol." }],
                hint: ["Et hydrofilt stof findes mest i vandlaget.", "Et hydrofobt stof findes mest i det upolære lag.", "Lægemidlet findes mest i octan-1-ol."],
                slut: "Lægemidlet er hydrofobt, for det findes mest i octan-1-ol." },
              { type: "valg", spm: "Hvorfor bruges octan-1-ol i forsøget med lægemidler?",
                svar: [{ t: "Den ligner cellemembranens molekyler", ok: true },
                       { t: "Den er polær som vand", forkl: "Octan-1-ol har en lang, upolær carbonkæde og kan ikke blandes med vand." },
                       { t: "Den opløser alle stoffer lige godt", forkl: "Stofferne fordeler sig forskelligt mellem lagene. Det er netop forskellen, der måles." }],
                hint: ["Et lægemiddel skal gennem cellemembraner.", "Cellemembraner er bygget af fedtlignende molekyler med lange carbonkæder.", "Octan-1-ol har en lang, upolær carbonkæde og en lille OH-gruppe."],
                slut: "Octan-1-ol ligner de fedtlignende molekyler i cellemembranen." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "kf", navn: "Fordelingskonstanten",
          trin: [
              { type: "valg", spm: "Hvad er koncentrationen af lægemidlet i octan-1-ol?",
                start: function (s) { s.a = { skala: true, coct: "spm" }; s.gul = "o"; },
                svar: [{ t: "0,010 M", ok: true },
                       { t: "0,0010 M", forkl: "0,0010 M er én kugle. Der er 10 kugler i octan-1-ol, så koncentrationen er 10 gange større." },
                       { t: "10 M", forkl: "Hver kugle svarer kun til 0,0010 M, og 10 kugler svarer til 0,010 M." }],
                hint: ["Hver kugle i luppen svarer til 0,0010 M.", "Tæl kuglerne i den øverste halvdel af luppen.", "Gang 10 med 0,0010 M."],
                til: "coct", flyvTekst: "0,010 M",
                efter: function (s) { s.a.coct = true; },
                slut: "Koncentrationen af lægemidlet i octan-1-ol er 0,010 M." },
              { type: "valg", spm: "Hvad er koncentrationen af lægemidlet i vandet?",
                start: function (s) { s.a.cvand = "spm"; s.gul = "v"; },
                svar: [{ t: "0,0010 M", ok: true },
                       { t: "0,010 M", forkl: "0,010 M er koncentrationen i octan-1-ol. I vandet er der kun én kugle." },
                       { t: "0 M", forkl: "Der er én kugle i vandet, og den svarer til 0,0010 M." }],
                hint: ["Hver kugle svarer til 0,0010 M.", "Tæl kuglerne i den nederste halvdel af luppen.", "Der er én kugle i vandet."],
                til: "cvand", flyvTekst: "0,0010 M",
                efter: function (s) { s.a.cvand = true; },
                slut: "Koncentrationen af lægemidlet i vandet er 0,0010 M." },
              { type: "valg", spm: "Hvad er fordelingskonstanten?",
                start: function (s) { s.a.kf = "spm"; s.gul = null; },
                svar: [{ t: "10", ok: true },
                       { t: "10 M", forkl: "De to koncentrationer har samme enhed, så fordelingskonstanten har ingen enhed." },
                       { t: "0,10", forkl: "Koncentrationen i octan-1-ol står i tælleren og koncentrationen i vand i nævneren." }],
                hint: ["Formlen står på arket.", "Koncentrationen i octan-1-ol står i tælleren.", "Divider 0,010 M med 0,0010 M."],
                til: "kf", flyvTekst: "10",
                efter: function (s) { s.a.kf = true; },
                slut: "Fordelingskonstanten er 10. Koncentrationen er 10 gange større i octan-1-ol end i vand." }
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "logp", navn: "Log P",
          trin: [
              { type: "valg", spm: "Hvad er log *P* for lægemidlet?",
                start: function (s) { s.a.logp = "spm"; },
                svar: [{ t: "1", ok: true },
                       { t: "10", forkl: "10 er fordelingskonstanten. Log *P* er logaritmen til den." },
                       { t: "−1", forkl: "Log *P* er kun negativ, når der er mest stof i vandet. Her er der mest i octan-1-ol." }],
                hint: ["Log *P* er logaritmen til fordelingskonstanten.", "Fordelingskonstanten er 10.", "log(10) = 1."],
                til: "logp", flyvTekst: "1",
                efter: function (s) { s.a.logp = true; },
                slut: "Lægemidlet har log *P* = 1." },
              { type: "valg", spm: "Hvad betyder log *P* = 1 for koncentrationerne?",
                svar: [{ t: "10 gange større i octan-1-ol", ok: true },
                       { t: "Lige store i de to lag", forkl: "Lige store koncentrationer svarer til log *P* = 0." },
                       { t: "10 gange større i vand", forkl: "Er koncentrationen 10 gange større i vand, er log *P* = −1." }],
                hint: ["Log *P* = 1 betyder, at fordelingskonstanten er 10.", "Fordelingskonstanten er koncentrationen i octan-1-ol divideret med koncentrationen i vand.", "Tælleren er 10 gange større end nævneren."],
                slut: "Log *P* = 1 betyder, at koncentrationen er 10 gange større i octan-1-ol end i vand." }
          ],
          faerdig: function (s) { s.saetOp(2); } },

        { id: "x", navn: "Glucose eller ibuprofen",
          trin: [
              { type: "handling", spm: "Ryst skilletragten med stof X.", el: "tragt", boble: "Klik",
                maal: function (s) { return s.rystet; },
                goer: function (s) { s.ryst(); },
                seIgen: function (s) { s.ryst(); },
                hint: ["Stof X er opløst i vandet i skilletragten.", "Skilletragten har en gul ramme.", "Klik på skilletragten."],
                svarTekst: "Stof X har fordelt sig mellem octan-1-ol og vand." },
              { type: "valg", spm: "Stof X er glucose eller ibuprofen. Hvilket stof er det?",
                svar: [{ t: "Ibuprofen", ok: true },
                       { t: "Glucose", forkl: "Glucose har fem OH-grupper og er hydrofilt. Stof X er gået over i octan-1-ol." },
                       { t: "Det kan ikke afgøres", forkl: "Stof X er næsten kun i octan-1-ol. Det passer med et hydrofobt stof." }],
                hint: ["Luppen viser, hvor stof X er gået hen.", "Stof X er næsten kun i octan-1-ol, så stoffet er hydrofobt.", "OH-grupper gør et stof hydrofilt. Hvilket af stofferne har mange OH-grupper?"],
                efter: function (s) { s.xValgt = true; },
                slut: "Stof X er ibuprofen. Det er hydrofobt og går næsten helt over i octan-1-ol." },
              { type: "valg", spm: "Hvilken del af ibuprofen gør stoffet hydrofobt?",
                svar: [{ t: "Benzenringen og carbonkæderne", ok: true },
                       { t: "COOH-gruppen", forkl: "COOH-gruppen kan danne hydrogenbindinger til vand og er hydrofil." },
                       { t: "Oxygenatomerne", forkl: "Oxygenatomerne kan danne hydrogenbindinger til vand og trækker mod vandet." }],
                hint: ["Den hydrofobe del kan ikke danne hydrogenbindinger til vand.", "Se på den største del af molekylet.", "Benzenringe og lange carbonkæder hæver log *P*."],
                slut: "Benzenringen og carbonkæderne gør ibuprofen hydrofobt. Molekylet har kun én hydrofil gruppe." },
              { type: "valg", spm: "Ibuprofen har log *P* = 4,0. Hvor mange gange større er koncentrationen i octan-1-ol end i vand?",
                start: function (s) { s.logP4 = true; },
                svar: [{ t: "10.000 gange", ok: true },
                       { t: "4 gange", forkl: "Log *P* er en logaritme. Fordelingskonstanten er 10 opløftet til 4,0." },
                       { t: "40 gange", forkl: "Hver gang log *P* stiger med 1, bliver fordelingskonstanten 10 gange større." }],
                hint: ["Log *P* er logaritmen til fordelingskonstanten.", "Log *P* = 1 betyder 10 gange, og log *P* = 2 betyder 100 gange.", "Fordelingskonstanten er 10⁴."],
                slut: "Koncentrationen er 10⁴ = 10.000 gange større i octan-1-ol end i vand." }
          ],
          faerdig: function (s) { s.saetOp(3); } }
    ];

    /* =================================================================
       FANE 2: LOG D
       ================================================================= */
    D.LOGD_OPG = [
        { id: "a", navn: "Tragt A med lav pH",
          trin: [
              { type: "handling", spm: "Ryst tragt A. Vandlaget har lav pH.", el: "tragtA", boble: "Klik",
                maal: function (s) { return s.rystet.A; },
                goer: function (s) { s.ryst("A"); },
                seIgen: function (s) { s.ryst("A"); },
                hint: ["Tragt A står til venstre.", "Tragt A har en gul ramme.", "Klik på tragt A."],
                svarTekst: "Syren har fordelt sig mellem octan-1-ol og vand i tragt A." },
              { type: "valg", spm: "Hvilken form har syren i vandlaget i tragt A?",
                start: function (s) { s.gul = { t: "A", lag: "v" }; },
                svar: [{ t: "Den uladede syreform S", ok: true },
                       { t: "Den ladede baseform B⁻", forkl: "Der er ingen blå kugler i tragt A. Ved lav pH har syren ikke afgivet sin hydron." },
                       { t: "Både S og B⁻", forkl: "Alle kuglerne i tragt A er grå. Ved lav pH er hele syren på den uladede form S." }],
                hint: ["Se på kuglen i vandlaget i tragt A.", "Grå kugler er S, og blå kugler er B⁻.", "Der er kun én grå kugle i vandlaget."],
                slut: "Ved lav pH er syren uladet. Der er 10 S i octan-1-ol og 1 S i vandet." },
              { type: "valg", spm: "Hvad er log *P* i tragt A?",
                start: function (s) { s.gul = null; s.a = { kfA: true, logpA: "spm" }; },
                svar: [{ t: "1", ok: true },
                       { t: "10", forkl: "10 er fordelingskonstanten. Log *P* er logaritmen til den." },
                       { t: "−1", forkl: "Der er mest syre i octan-1-ol, så log *P* er positiv." }],
                hint: ["Fordelingskonstanten står på arket.", "Log *P* er logaritmen til fordelingskonstanten.", "log(10) = 1."],
                til: "logpA", flyvTekst: "1",
                efter: function (s) { s.a.logpA = true; },
                slut: "Log *P* = 1 i tragt A." },
              { type: "valg", spm: "Hvad er log *D* i tragt A?",
                start: function (s) { s.a.dA = true; s.a.logdA = "spm"; },
                svar: [{ t: "1", ok: true },
                       { t: "0", forkl: "Log *D* = 0 betyder, at stoffet fordeler sig ligeligt. I tragt A er *D* = 10." },
                       { t: "10", forkl: "10 er D. Log *D* er logaritmen til D." }],
                hint: ["*D* står på arket.", "I tragt A er der ingen B⁻ i vandet, så *D* = 10.", "log(10) = 1."],
                til: "logdA", flyvTekst: "1",
                efter: function (s) { s.a.logdA = true; },
                slut: "I tragt A er log *D* = log *P* = 1, fordi hele syren er uladet." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "b", navn: "Tragt B med høj pH",
          trin: [
              { type: "handling", spm: "Tragt A er færdig. Ryst tragt B med høj pH.", el: "tragtB", boble: "Klik",
                maal: function (s) { return s.rystet.B; },
                goer: function (s) { s.ryst("B"); },
                seIgen: function (s) { s.ryst("B"); },
                hint: ["Tragt B står til højre for tragt A.", "Tragt B har en gul ramme.", "Klik på tragt B."],
                svarTekst: "Syren har fordelt sig mellem octan-1-ol og vand i tragt B." },
              { type: "valg", spm: "Hvad er de blå kugler i vandlaget i tragt B?",
                start: function (s) { s.gul = { t: "B", lag: "v" }; },
                svar: [{ t: "Syren, der har afgivet en hydron", ok: true },
                       { t: "Syren, der har optaget en hydron", forkl: "En syre, der optager en hydron, bliver positiv. De blå kugler er negative." },
                       { t: "Et andet stof fra vandet", forkl: "Det er den samme syre. Ved høj pH har den afgivet en hydron og er blevet til B⁻." }],
                hint: ["De blå kugler har B⁻ i midten.", "B⁻ er syrens ladede baseform.", "En syre afgiver en hydron og bliver til sin baseform."],
                slut: "Ved høj pH har de fleste syremolekyler i vandet afgivet en hydron og er blevet til B⁻." },
              { type: "valg", spm: "Hvorfor er der ingen B⁻ i octan-1-ol?",
                svar: [{ t: "Ionen går ikke over i octan-1-ol", ok: true },
                       { t: "B⁻ er mere hydrofob end S", forkl: "En ion er hydrofil og bliver i vandet. Det er S, der går over i octan-1-ol." },
                       { t: "Octan-1-ol er polær", forkl: "Octan-1-ol har en lang, upolær carbonkæde. Derfor går en ion næsten ikke over i den." }],
                hint: ["B⁻ er en ion.", "Ioner er omgivet af vandmolekyler.", "Den ladede form går næsten ikke over i octan-1-ol."],
                slut: "Kun den uladede form S går over i octan-1-ol. Ionen B⁻ bliver i vandet." },
              { type: "valg", spm: "Hvad er log *P* i tragt B?",
                start: function (s) { s.gul = null; s.a.kfB = true; s.a.logpB = "spm"; },
                svar: [{ t: "1", ok: true },
                       { t: "0", forkl: "Log *P* handler kun om S. Der er 10 S i octan-1-ol og 1 S i vandet som i tragt A." },
                       { t: "−1", forkl: "Log *P* tæller ikke B⁻ med. Forholdet mellem S i de to lag er 10." }],
                hint: ["Log *P* tæller kun den uladede form S.", "Tæl S i octan-1-ol og S i vandet i tragt B.", "Forholdet er 10 som i tragt A."],
                til: "logpB", flyvTekst: "1",
                efter: function (s) { s.a.logpB = true; },
                slut: "Log *P* er 1 i begge tragte, for log *P* handler kun om den uladede form S." },
              { type: "felt", spm: "Beregn *D* i tragt B.",
                start: function (s) { s.a.dB = "spm"; },
                pre: "*D* =", enhed: "", facit: 1, tol: 0.02, facitTekst: "1",
                fejl: function (v) {
                    if (naer(v, 10)) return "B⁻ i vandet skal også med. Nævneren er 1 + 9.";
                    if (naer(v, 0.1)) return "Octan-1-ol står i tælleren og vandet i nævneren.";
                    if (naer(v, 1.11)) return "S i vandet skal også med i nævneren.";
                    return "";
                },
                forkert: "Divider S i octan-1-ol med både S og B⁻ i vandet.",
                hint: ["Formlen for *D* står på arket.", "Tælleren er 10, og nævneren er 1 + 9.", "Divider 10 med 10."],
                til: "dB", efter: function (s) { s.a.dB = true; },
                slut: "*D* = 1 i tragt B. Syren fordeler sig ligeligt, når begge former i vandet tælles med." },
              { type: "valg", spm: "Hvad er log *D* i tragt B?",
                start: function (s) { s.a.logdB = "spm"; },
                svar: [{ t: "0", ok: true },
                       { t: "1", forkl: "1 er log *P*. Log *D* medregner B⁻ i vandet." },
                       { t: "−1", forkl: "*D* = 1 i tragt B, og log(1) = 0." }],
                hint: ["*D* = 1 i tragt B.", "Log *D* er logaritmen til *D*.", "log(1) = 0."],
                til: "logdB", flyvTekst: "0",
                efter: function (s) { s.a.logdB = true; },
                slut: "Log *D* = 0 i tragt B, mens log *P* stadig er 1. Log *D* falder, når syren bliver ladet." }
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "pd", navn: "Log P eller log D",
          trin: [
              { type: "valg", spm: "Hvilken af de to størrelser afhænger af pH?",
                svar: [{ t: "Log *D*", ok: true },
                       { t: "Log *P*", forkl: "Log *P* var 1 i begge tragte. Den handler kun om den uladede form." },
                       { t: "Begge to", forkl: "Log *P* var 1 i begge tragte, mens log *D* faldt fra 1 til 0." }],
                hint: ["Sammenlign de to kolonner i skemaet.", "Log *P* er den samme i tragt A og tragt B.", "Log *D* er 1 i tragt A og 0 i tragt B."],
                slut: "Log *D* afhænger af pH. Log *P* er den samme ved alle pH." },
              { type: "valg", spm: "Hvornår er log *D* lig med log *P*?",
                svar: [{ t: "Når stoffet er uladet", ok: true },
                       { t: "Når stoffet er ladet", forkl: "Er stoffet ladet, er der B⁻ i vandet, og så er log *D* mindre end log *P*." },
                       { t: "Når pH er 7", forkl: "Det afhænger af stoffet. Log *D* er lig med log *P*, når hele stoffet er uladet." }],
                hint: ["Se på tragt A.", "I tragt A er der ingen B⁻.", "I tragt A er hele syren uladet."],
                slut: "Log *D* er lig med log *P*, når hele stoffet er uladet som i tragt A." },
              { type: "valg", spm: "Glucose er hverken en syre eller en base og har log *P* = −3,0. Hvad er log *D* i blodet ved pH 7,4?",
                svar: [{ t: "−3,0", ok: true },
                       { t: "7,4", forkl: "7,4 er blodets pH. Glucose er uladet ved alle pH, så log *D* er lig med log *P*." },
                       { t: "0", forkl: "Glucose bliver ikke ladet. Derfor er log *D* lig med log *P* = −3,0." }],
                hint: ["Glucose kan hverken afgive eller optage en hydron.", "Glucose er uladet ved alle pH.", "Når stoffet er uladet, er log *D* lig med log *P*."],
                slut: "For et stof, der hverken er en syre eller en base, er log *D* lig med log *P* ved alle pH." }
          ],
          faerdig: function (s) { s.saetOp(2); } }
    ];

    /* =================================================================
       FANE 3: KURVEN
       ================================================================= */
    function traek(stof) {
        return { type: "handling", spm: stof === "asa" ? "Træk pH-knappen fra pH 0 til pH 14." : "Træk pH-knappen fra 0 til 14 for amfetamin.",
            el: "skyder", boble: "Træk",
            maal: function (s) { var o = s.omr[stof]; return !!o && o.fra <= 0.01 && o.til >= 13.99 && !s.traek; },
            goer: function (s) { s.tegnForfra(); },
            seIgen: function (s) { s.tegnForfra(); },
            hint: ["pH-knappen er den hvide knap under grafen.", "Træk knappen helt til højre.", "Et klik på sporet flytter også knappen."],
            svarTekst: stof === "asa" ? "Kurven viser log *D* for acetylsalicylsyre fra pH 0 til pH 14." : "Kurven viser log *D* for amfetamin fra pH 0 til pH 14." };
    }
    function klikSted(id, navn) {
        return { type: "handling", spm: "Klik på " + navn + " på grafen.", el: "sted_" + id, boble: "Klik",
            maal: function (s) { return Math.abs(s.pH - NK.Model.sted(id).pH) < 1e-6; },
            goer: function (s) { s.glidTil(NK.Model.sted(id).pH); },
            hint: [navn.charAt(0).toUpperCase() + navn.slice(1) + " er en stiplet linje på grafen.", "Navnet står øverst ved linjen.", "Klik på navnet " + NK.Model.sted(id).navn + "."],
            svarTekst: "pH-knappen står ved pH " + NK.Hj.k(NK.Model.sted(id).pH, 1) + " i " + navn + "." };
    }

    D.KURVE_OPG = [
        { id: "syre", navn: "Kurven for en syre",
          trin: [
              traek("asa"),
              { type: "valg", spm: "Ved hvilken pH er log *D* størst for acetylsalicylsyre?",
                svar: [{ t: "Ved lav pH", ok: true },
                       { t: "Ved høj pH", forkl: "Kurven falder mod højre. Ved høj pH er log *D* meget lav." },
                       { t: "Ved pH 7", forkl: "Ved pH 7 er kurven allerede faldet langt. Den ligger højest til venstre." }],
                hint: ["Se på kurvens højde.", "Høj log *D* ligger højt oppe på grafen.", "Kurven ligger højest til venstre."],
                slut: "Log *D* er størst ved lav pH, hvor syren er uladet." },
              { type: "valg", spm: "Hvorfor falder log *D* ved høj pH?",
                svar: [{ t: "Syren afgiver en hydron", ok: true },
                       { t: "Syren optager en hydron", forkl: "En syre afgiver hydroner. Luppen viser, at S bliver til B⁻ i vandet." },
                       { t: "Octan-1-ol bliver mere polær", forkl: "Octan-1-ol er den samme ved alle pH. Det er syren, der ændrer sig." }],
                hint: ["Se på luppen ved pH 14.", "Ved høj pH er der kun blå B⁻ i vandet.", "B⁻ er ladet og går ikke over i octan-1-ol."],
                slut: "Ved høj pH afgiver syren en hydron og bliver til ionen B⁻, som bliver i vandet." },
              { type: "valg", spm: "Hvad er log *D* på den vandrette del af kurven?",
                start: function (s) { s.m.vandret = "spm"; },
                svar: [{ t: "1,2", ok: true },
                       { t: "3,5", forkl: "3,5 er pKₛ, hvor kurven begynder at bøje. Den vandrette del ligger lavere." },
                       { t: "0", forkl: "Den vandrette del ligger over linjen ved log *D* = 0." }],
                hint: ["Se på kurven til venstre.", "Gå vandret fra kurven over til aksen med log *D*.", "Kurven ligger lidt over 1."],
                til: "vandret", flyvTekst: "1,2",
                efter: function (s) { s.m.vandret = true; },
                slut: "Den vandrette del ligger i højden log *P* = 1,2. Her er syren uladet, så log *D* = log *P*." },
              { type: "valg", spm: "Hvor meget falder log *D* for hver pH-enhed på den skrå del?",
                start: function (s) { s.m.falder = "spm"; },
                svar: [{ t: "1", ok: true },
                       { t: "10", forkl: "Grafen viser log *D*. Fra pH 6 til pH 7 falder kurven kun 1." },
                       { t: "0,1", forkl: "Kurven falder mere end det. Fra pH 6 til pH 7 går den fra −1,3 til −2,3." }],
                hint: ["Se på den skrå del af kurven.", "Aflæs log *D* ved pH 6 og ved pH 7.", "Kurven går fra −1,3 til −2,3."],
                til: "falder", flyvTekst: "1",
                efter: function (s) { s.m.falder = true; },
                slut: "Over pKₛ falder log *D* med 1 for hver pH-enhed. Kurven har to rette dele." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "krop", navn: "Mavesæk og blod",
          trin: [
              klikSted("mave", "mavesækken"),
              { type: "valg", spm: "Hvad er log *D* for acetylsalicylsyre i mavesækken?",
                start: function (s) { s.m.mave = "spm"; },
                svar: [{ t: "1,2", ok: true },
                       { t: "1,5", forkl: "1,5 er pH i mavesækken. Log *D* aflæses på den lodrette akse." },
                       { t: "3,5", forkl: "3,5 er pKₛ. Punktet ligger på den vandrette del af kurven." }],
                hint: ["Punktet står på kurven ved pH 1,5.", "Gå vandret fra punktet over til aksen med log *D*.", "Punktet ligger på den vandrette del."],
                til: "pkt_mave", flyvTekst: "1,2",
                efter: function (s) { s.m.mave = true; s.m.vandret = true; },
                slut: "I mavesækken er log *D* = 1,2. Syren er næsten helt uladet." },
              klikSted("blod", "blodet"),
              { type: "felt", spm: "Aflæs log *D* for acetylsalicylsyre i blodet.",
                start: function (s) { s.m.blod = "spm"; },
                pre: "log *D* =", enhed: "", facit: -2.7, tol: 0.04, facitTekst: "−2,7",
                fejl: function (v) {
                    if (naer(v, 2.7, 0.05)) return "Punktet ligger under linjen ved log *D* = 0, så log *D* er negativ.";
                    if (naer(v, 7.4)) return "7,4 er blodets pH. Aflæs log *D* på den lodrette akse.";
                    return "";
                },
                forkert: "Gå vandret fra punktet over til aksen med log *D*.",
                hint: ["Punktet står på kurven ved pH 7,4.", "Gå vandret fra punktet over til aksen med log *D*.", "Punktet ligger lidt under −2,5."],
                til: "pkt_blod", efter: function (s) { s.m.blod = true; },
                slut: "I blodet er log *D* = −2,7. Næsten hele syren er ladet." },
              { type: "valg", spm: "Hvor går acetylsalicylsyre lettest gennem en cellemembran?",
                svar: [{ t: "I mavesækken", ok: true },
                       { t: "I blodet", forkl: "I blodet er log *D* = −2,7, så syren bliver i vandet." },
                       { t: "Lige godt begge steder", forkl: "Log *D* er 1,2 i mavesækken og −2,7 i blodet. Jo højere log *D*, jo lettere går stoffet gennem membranen." }],
                hint: ["Cellemembranen er bygget af fedtlignende molekyler.", "Jo højere log *D*, jo mere går stoffet over i fedt.", "Sammenlign 1,2 og −2,7."],
                slut: "Acetylsalicylsyre går lettest gennem membranen i mavesækken, hvor den er uladet." }
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "base", navn: "En base",
          trin: [
              traek("amf"),
              { type: "valg", spm: "Ved hvilken pH er log *D* størst for amfetamin?",
                svar: [{ t: "Ved høj pH", ok: true },
                       { t: "Ved lav pH", forkl: "Kurven for amfetamin stiger mod højre. Det er syrens kurve, der er højest ved lav pH." },
                       { t: "Ved pH 7", forkl: "Ved pH 7 er kurven for amfetamin stadig lav. Den ligger højest til højre." }],
                hint: ["Se på den blå kurve.", "Høj log *D* ligger højt oppe på grafen.", "Den blå kurve ligger højest til højre."],
                slut: "Basens kurve er spejlvendt. Log *D* er størst ved høj pH, hvor basen er uladet." },
              { type: "valg", spm: "Hvorfor er log *D* lav for amfetamin ved lav pH?",
                svar: [{ t: "Basen har optaget en hydron", ok: true },
                       { t: "Basen har afgivet en hydron", forkl: "En base optager hydroner. Ved lav pH er B blevet til den ladede S⁺." },
                       { t: "Basen er mest hydrofob her", forkl: "Ved lav pH er basen ladet. En ion er hydrofil og bliver i vandet." }],
                hint: ["Ved lav pH er der mange hydroner i vandet.", "En base optager en hydron og bliver til S⁺.", "S⁺ er ladet og bliver i vandet."],
                slut: "Ved lav pH har basen optaget en hydron og er blevet til ionen S⁺, som bliver i vandet." },
              { type: "valg", spm: "Hvor bliver amfetamin bedst optaget, i mavesækken eller i tyndtarmen?",
                start: function (s) { s.steder.tarm = true; },
                svar: [{ t: "I tyndtarmen", ok: true },
                       { t: "I mavesækken", forkl: "Ved pH 1,5 er basen næsten helt ladet, og log *D* er meget lav." },
                       { t: "Lige godt begge steder", forkl: "Kurven ligger højere ved pH 6,5 end ved pH 1,5." }],
                hint: ["Tyndtarmen har pH 6,5, og mavesækken har pH 1,5.", "Basens kurve stiger mod højre.", "Kurven ligger højere ved pH 6,5 end ved pH 1,5."],
                slut: "Amfetamin optages bedst i tyndtarmen, hvor mere af basen er uladet." }
          ],
          faerdig: function (s) { s.saetOp(2); } }
    ];

    /* =================================================================
       FANE 4: BEREGN LOG D
       ================================================================= */
    function klikKort(id, navn) {
        return { type: "handling", spm: "Klik på " + navn + ".", el: "sted_" + id, boble: "Klik",
            maal: function (s) { return s.aktiv === id; },
            goer: function (s) { s.klik("sted_" + id); },
            hint: ["Kroppens tre steder står i midten.", "Kortet med " + navn + " har en gul ramme.", "Klik på kortet."],
            svarTekst: "Pladsen i kroppen er valgt, og pH står på kortet." };
    }

    D.REGN_OPG = [
        { id: "blod", navn: "Acetylsalicylsyre i blodet",
          trin: [
              klikKort("blod", "blodet"),
              { type: "valg", spm: "Hvilken eksponent står i formlen for log *D* for en syre?",
                svar: [{ t: "pH − pKₛ", ok: true },
                       { t: "pKₛ − pH", forkl: "pKₛ − pH står i formlen for en base. For en syre står pH først." },
                       { t: "pH + pKₛ", forkl: "Eksponenten er en forskel mellem pH og pKₛ." }],
                hint: ["Acetylsalicylsyre er en syre.", "En syre er mest ladet, når pH er større end pKₛ.", "Eksponenten er positiv, når pH er større end pKₛ."],
                efter: function (s) { s.a.formel = true; },
                slut: "For en syre står pH − pKₛ i eksponenten. Formlen står nu på arket." },
              { type: "valg", spm: "Hvad er eksponenten pH − pKₛ i blodet?",
                start: function (s) { s.a.eks = "spm"; },
                svar: [{ t: "3,9", ok: true },
                       { t: "−3,9", forkl: "pH står først. Blodets pH er større end pKₛ, så eksponenten er positiv." },
                       { t: "10,9", forkl: "Eksponenten er en forskel. Træk pKₛ fra pH." }],
                hint: ["Blodets pH står på kortet.", "pKₛ står på kortet med acetylsalicylsyre.", "Træk 3,5 fra 7,4."],
                til: "eks", flyvTekst: "3,9",
                efter: function (s) { s.a.eks = true; },
                slut: "Eksponenten er 7,4 − 3,5 = 3,9." },
              { type: "felt", spm: "Beregn log *D* for acetylsalicylsyre i blodet.",
                start: function (s) { s.a.logd = "spm"; },
                pre: "log *D* =", enhed: "", facit: -2.70, tol: 0.02, facitTekst: "−2,7",
                fejl: function (v) {
                    if (naer(v, 2.7)) return "Logaritmen skal trækkes fra log *P*, så log *D* bliver negativ.";
                    if (naer(v, 5.1)) return "Logaritmen skal trækkes fra log *P*, ikke lægges til.";
                    if (naer(v, -3.9)) return "Husk log *P* = 1,2 forrest i formlen.";
                    if (naer(v, 1.2)) return "1,2 er log *P*. Træk logaritmen fra 1,2.";
                    return "";
                },
                forkert: "Regn 10 opløftet til 3,9, læg 1 til, og tag logaritmen. Træk resultatet fra 1,2.",
                hint: ["Formlen står på arket.", "log(1 + 10 opløftet til 3,9) er 3,9.", "Træk 3,9 fra 1,2."],
                til: "logd", efter: function (s) { s.a.logd = true; s.res.asa.blod = true; },
                slut: "I blodet er log *D* = −2,7. Det er samme tal, som kurven på fane 3 viser." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "mave", navn: "Acetylsalicylsyre i mavesækken",
          trin: [
              klikKort("mave", "mavesækken"),
              { type: "valg", spm: "Hvad er eksponenten pH − pKₛ i mavesækken?",
                start: function (s) { s.a.eks = "spm"; },
                svar: [{ t: "−2,0", ok: true },
                       { t: "2,0", forkl: "pH er mindre end pKₛ, så eksponenten er negativ." },
                       { t: "5,0", forkl: "Eksponenten er en forskel. Træk pKₛ fra pH." }],
                hint: ["Mavesækkens pH står på kortet.", "pH er 1,5, og pKₛ er 3,5.", "Træk 3,5 fra 1,5."],
                til: "eks", flyvTekst: "−2,0",
                efter: function (s) { s.a.eks = true; },
                slut: "Eksponenten er 1,5 − 3,5 = −2,0." },
              { type: "felt", spm: "Beregn log *D* for acetylsalicylsyre i mavesækken.",
                start: function (s) { s.a.logd = "spm"; },
                pre: "log *D* =", enhed: "", facit: 1.2, tol: 0.03, facitTekst: "1,2",
                fejl: function (v) {
                    if (naer(v, -0.8)) return "10 opløftet til −2,0 er 0,01, ikke −2,0. Regn logaritmen ud først.";
                    if (naer(v, 3.2)) return "10 opløftet til −2,0 er 0,01. Logaritmen er næsten 0.";
                    if (naer(v, -2.0)) return "Husk log *P* = 1,2 forrest i formlen.";
                    return "";
                },
                forkert: "Regn 10 opløftet til −2,0, læg 1 til, og tag logaritmen. Træk resultatet fra 1,2.",
                hint: ["Formlen står på arket.", "10 opløftet til −2,0 er 0,01, og log(1,01) er næsten 0.", "Træk 0,004 fra 1,2."],
                til: "logd", efter: function (s) { s.a.logd = true; s.res.asa.mave = true; },
                slut: "I mavesækken er log *D* = 1,2, samme tal som log *P*." },
              { type: "valg", spm: "Hvorfor er log *D* lig med log *P* i mavesækken?",
                svar: [{ t: "Syren er næsten helt uladet", ok: true },
                       { t: "Syren er næsten helt ladet", forkl: "pH 1,5 er langt under pKₛ = 3,5. Så har syren ikke afgivet sin hydron." },
                       { t: "pH er lig med pKₛ", forkl: "pH er 1,5, og pKₛ er 3,5. Ved pH = pKₛ ville log *D* ligge 0,3 under log *P*." }],
                hint: ["Sammenlign pH og pKₛ.", "pH er 2,0 lavere end pKₛ.", "Ved lav pH har syren ikke afgivet sin hydron."],
                slut: "I mavesækken er syren næsten helt uladet, og så er log *D* = log *P*." }
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "tiln", navn: "Tilnærmelsen",
          trin: [
              klikKort("blod", "blodet"),
              { type: "valg", spm: "Amfetamin er en base. Hvad er pKₛ − pH i blodet?",
                start: function (s) { s.a.afst = "spm"; },
                svar: [{ t: "2,5", ok: true },
                       { t: "−2,5", forkl: "For en base står pKₛ først, og pKₛ er større end blodets pH." },
                       { t: "17,3", forkl: "Afstanden er en forskel. Træk pH fra pKₛ." }],
                hint: ["pKₛ står på kortet med amfetamin.", "Blodets pH står på kortet med blodet.", "Træk 7,4 fra 9,9."],
                til: "afst", flyvTekst: "2,5",
                efter: function (s) { s.a.afst = true; },
                slut: "pH ligger 2,5 under pKₛ i blodet." },
              { type: "valg", spm: "Må tilnærmelsen bruges for amfetamin i blodet?",
                svar: [{ t: "Ja, afstanden er over 1,5", ok: true },
                       { t: "Nej, afstanden er under 1,5", forkl: "Afstanden er 2,5. Det er mere end 1,5." },
                       { t: "Nej, den gælder kun for syrer", forkl: "Tilnærmelsen findes både for syrer og for baser." }],
                hint: ["Tilnærmelsen kan bruges, når pH ligger mindst 1,5 fra pKₛ.", "Afstanden står på arket.", "2,5 er mere end 1,5."],
                efter: function (s) { s.a.tiln = true; },
                slut: "Amfetamin er næsten helt ladet i blodet, så tilnærmelsen kan bruges." },
              { type: "felt", spm: "Beregn log *D* for amfetamin i blodet med tilnærmelsen.",
                start: function (s) { s.a.logd = "spm"; },
                pre: "log *D* ≈", enhed: "", facit: -0.7, tol: 0.07, facitTekst: "−0,7",
                fejl: function (v) {
                    if (naer(v, 4.3)) return "Afstanden skal trækkes fra log *P*, ikke lægges til.";
                    if (naer(v, 0.7)) return "1,8 − 2,5 giver et negativt tal.";
                    if (naer(v, -2.5)) return "Husk log *P* = 1,8 forrest i tilnærmelsen.";
                    return "";
                },
                forkert: "Træk afstanden 2,5 fra log *P* = 1,8.",
                hint: ["Tilnærmelsen står på arket.", "Log *P* er 1,8, og afstanden er 2,5.", "Træk 2,5 fra 1,8."],
                til: "logd", efter: function (s) { s.a.logd = true; s.res.amf.blod = true; },
                slut: "Log *D* for amfetamin i blodet er −0,7." }
          ],
          faerdig: function (s) { s.saetOp(2); } },

        { id: "ibu", navn: "Ibuprofen i tyndtarmen",
          trin: [
              klikKort("tarm", "tyndtarmen"),
              { type: "valg", spm: "Er ibuprofen mest uladet eller mest ladet i tyndtarmen?",
                svar: [{ t: "Mest ladet", ok: true },
                       { t: "Mest uladet", forkl: "pH 6,5 er højere end pKₛ = 4,4, så det meste af syren har afgivet en hydron." },
                       { t: "Lige meget af hver", forkl: "Der er lige meget af hver form, når pH er lig med pKₛ = 4,4." }],
                hint: ["Ibuprofen er en syre med pKₛ = 4,4.", "En syre er mest ladet, når pH er højere end pKₛ.", "6,5 er højere end 4,4."],
                slut: "I tyndtarmen er ibuprofen mest ladet, så log *D* er lavere end log *P*." },
              { type: "felt", spm: "Beregn log *D* for ibuprofen i tyndtarmen.",
                start: function (s) { s.a.logd = "spm"; },
                pre: "log *D* =", enhed: "", facit: 1.9, tol: 0.03, facitTekst: "1,9",
                fejl: function (v) {
                    if (naer(v, 6.1)) return "Logaritmen skal trækkes fra log *P*, ikke lægges til.";
                    if (naer(v, -2.1)) return "Husk log *P* = 4,0 forrest i formlen.";
                    if (naer(v, 4.0)) return "4,0 er log *P*. Ibuprofen er ladet i tyndtarmen, så log *D* er lavere.";
                    return "";
                },
                forkert: "Brug formlen for en syre. Eksponenten er 6,5 − 4,4 = 2,1.",
                hint: ["Formlen står på arket.", "Eksponenten er 6,5 − 4,4 = 2,1.", "log(1 + 10 opløftet til 2,1) er 2,1."],
                til: "logd", efter: function (s) { s.a.logd = true; s.res.ibu.tarm = true; },
                slut: "Log *D* for ibuprofen i tyndtarmen er 1,9." }
          ],
          faerdig: function (s) { s.saetOp(3); } },

        { id: "nul", navn: "Hvornår er log D = 0?", frivillig: true, knap: "Udfordring →",
          trin: [
              { type: "valg", spm: "Hvad er *D*, når log *D* = 0?",
                start: function (s) { s.a.d0 = "spm"; },
                svar: [{ t: "1", ok: true },
                       { t: "0", forkl: "Når log *D* = 0, er *D* = 10⁰ = 1." },
                       { t: "10", forkl: "log(10) = 1. Når log *D* = 0, er *D* = 1." }],
                hint: ["*D* = 10 opløftet til log *D*.", "Ethvert tal opløftet til 0 giver 1.", "*D* = 10⁰."],
                til: "d0", flyvTekst: "1",
                efter: function (s) { s.a.d0 = true; },
                slut: "*D* = 1 betyder, at stoffet fordeler sig ligeligt mellem octan-1-ol og vand." },
              { type: "felt", spm: "Ved hvilken pH er log *D* = 0? Løs ligningen med CAS.",
                start: function (s) { s.a.formel = true; s.a.ind = true; s.a.ph0 = "spm"; },
                pre: "pH =", enhed: "", facit: 3.5 + Math.log(Math.pow(10, 1.2) - 1) / Math.LN10, tol: 0.007, facitTekst: "4,7",
                fejl: function (v) {
                    if (naer(v, 2.3)) return "Log *D* falder ved høj pH, så pH skal ligge over pKₛ.";
                    if (naer(v, 1.2)) return "1,2 er log *P*. Løs ligningen for pH.";
                    if (naer(v, 3.5)) return "Ved pH = pKₛ er log *D* = 1,2 − log(2) = 0,9. pH skal være lidt højere.";
                    return "";
                },
                forkert: "Løs ligningen på arket med CAS. Den ukendte er pH.",
                hint: ["Ligningen står på arket.", "Skriv ligningen i CAS, og løs den for pH.", "Svaret ligger lidt over pKₛ = 3,5."],
                til: "ph0", efter: function (s) { s.a.ph0 = true; },
                slut: "Log *D* = 0 ved pH 4,7. Tilnærmelsen må ikke bruges, for pH ligger kun 1,2 fra pKₛ." }
          ],
          faerdig: function (s) { s.saetOp(4); } }
    ];
}());
