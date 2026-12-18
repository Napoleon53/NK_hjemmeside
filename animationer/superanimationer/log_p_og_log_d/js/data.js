/* =====================================================================
   data.js - opgaverne paa de tre faner (18. dec. 2026)

   Animationen gik 18. dec. 2026 fra fire faner til tre (Niels: "helst
   ikke ... mere end 3 faner", "ikke ... alt for mange gentagende
   spørgsmål" og "en animation, hvor man kan tegne, og så kommer der et
   estimat af en log D kurve"). Bogens afsnit er nu B8.2 Log *P* og log *D*
   (R28):
     Fane 1 Log *P*        uaendret fra runde T31: 10 kugler i octan-1-ol og
                         1 i vand, K_F = 10 og log *P* = 1. Glucose og
                         ibuprofen fra log *P*-skalaen.
     Fane 2 Log *D* og pH  de gamle faner 2 og 3 lagt sammen: tragt A og
                         tragt B (opgave B8.2.7) og saa kurven for
                         acetylsalicylsyre (1,2 og 3,5, blodet −2,7) og
                         amfetamin (1,8 og 9,9). Syv spoergsmaal, der
                         gentog sig, er taget ud (se README).
     Fane 3 Tegn et lægemiddel  ny: eleven tegner, og overslaget giver log *P*
                         og kurven (js/overslag.js). Formlen staar siden
                         13. dec. kun i bogens udfordringsopgave B8.2.12,
                         saa den gamle fane 4 er blevet til udfordringen
                         Beregn log *D* (amfetamin i tyndtarmen, −1,6; ikke
                         bogens opgavetal).
   Hvert trin har tre hint og svar paa hoejst 36 tegn (R7, R8).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data = NK.Data || {};
    function naer(v, f, tol) { return Math.abs(v - f) <= Math.max(Math.abs(f) * (tol || 0.02), 0.03); }

    /* Fane 2 og 3 har to opstillinger hver (js/sim_skift.js). Opgaverne til en opstilling er
       skrevet, som om den stod alene, og faar her deres egen opstilling som "sim". */
    function paa(del, opgaver) {
        function om(f, navn) {
            if (typeof f !== "function") return f;
            if (navn === "fejl") return function (v, s) { return f(v, s.del[del]); };
            if (navn === "klik") return function (s, id) { return f(s.del[del], id); };
            return function (s, m) { return f(s.del[del], m); };
        }
        return opgaver.map(function (o) {
            var ny = {};
            Object.keys(o).forEach(function (k) { ny[k] = k === "trin" ? o.trin.map(function (t) {
                var nt = {};
                Object.keys(t).forEach(function (n) { nt[n] = om(t[n], n); });
                return nt;
            }) : om(o[k], k); });
            return ny;
        });
    }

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
       FANE 2: LOG D OG pH. Foerst de to skilletragte ...
       ================================================================= */
    var TRAGT_OPG = [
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
              { type: "valg", spm: "Hvad er log *D* i tragt A?",
                start: function (s) { s.gul = null; s.a = { kfA: true, logpA: true, dA: true, logdA: "spm" }; },
                svar: [{ t: "1", ok: true },
                       { t: "0", forkl: "Log *D* = 0 betyder, at stoffet fordeler sig ligeligt. I tragt A er *D* = 10." },
                       { t: "10", forkl: "10 er D. Log *D* er logaritmen til D." }],
                hint: ["*D* står i skemaet til højre.", "I tragt A er der ingen B⁻ i vandet, så *D* = 10.", "log(10) = 1."],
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
                slut: "Ved høj pH har syren i vandet afgivet en hydron. Ionen B⁻ går ikke over i octan-1-ol." },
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
          faerdig: function (s) { s.saetOp(1); } }
    ];

    /* ... og saa kurven (den gamle fane 3) */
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

    var KURVE_OPG = [
        { id: "syre", navn: "Kurven for en syre",
          trin: [
              traek("asa"),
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
              { type: "valg", spm: "Hvorfor er log *D* lav for amfetamin ved lav pH?",
                svar: [{ t: "Basen har optaget en hydron", ok: true },
                       { t: "Basen har afgivet en hydron", forkl: "En base optager hydroner. Ved lav pH er B blevet til den ladede S⁺." },
                       { t: "Basen er mest hydrofob her", forkl: "Ved lav pH er basen ladet. En ion er hydrofil og bliver i vandet." }],
                hint: ["Ved lav pH er der mange hydroner i vandet.", "En base optager en hydron og bliver til S⁺.", "S⁺ er ladet og bliver i vandet."],
                slut: "Basens kurve er spejlvendt. Ved lav pH har basen optaget en hydron og er blevet til ionen S⁺." },
              { type: "valg", spm: "Hvor går amfetamin lettest gennem en cellemembran og bliver dermed optaget, i mavesækken eller i tyndtarmen?",
                start: function (s) { s.steder.tarm = true; },
                svar: [{ t: "I tyndtarmen", ok: true },
                       { t: "I mavesækken", forkl: "Ved pH 1,5 er basen næsten helt ladet, og log *D* er meget lav." },
                       { t: "Lige godt begge steder", forkl: "Kurven ligger højere ved pH 6,5 end ved pH 1,5." }],
                hint: ["Tyndtarmen har pH 6,5, og mavesækken har pH 1,5.", "Basens kurve stiger mod højre.", "Kurven ligger højere ved pH 6,5 end ved pH 1,5."],
                slut: "Amfetamin går lettest gennem membranen i tyndtarmen, hvor mere af basen er uladet. Derfor bliver den optaget der." }
          ],
          faerdig: function (s) { s.saetOp(2); } }
    ];

    D.LOGD_OPG = paa("tragte", TRAGT_OPG).concat(paa("kurve", KURVE_OPG));

    /* =================================================================
       FANE 3: TEGN ET LÆGEMIDDEL. Foerst tavlen ...
       ================================================================= */
    function tegn(spm, boble, maal, goer, hint, svarTekst, start) {
        return { type: "handling", spm: spm, el: "tavle", boble: boble,
            start: start,
            maal: function (s) { return s.iRo() && maal(s); },
            goer: goer, hint: hint, svarTekst: svarTekst };
    }

    var TAVLE_OPG = [
        { id: "syre", navn: "En carboxylsyre",
          trin: [
              tegn("Sæt en COOH-gruppe på propan.", "Klik på et C",
                  function (s) { return s.harSyre(); },
                  function (s) { s.saetMol("butansyre"); },
                  ["Propan står som en zigzagformel på tavlen.", "Hver ende og hvert knæk i zigzagformlen er et carbonatom.", "Klik på et af carbonatomerne i propan."],
                  "Stoffet har fået en COOH-gruppe.",
                  function (s) { s.husk(); }),
              { type: "valg", spm: "Hvordan ændrede kurven sig, da stoffet fik en COOH-gruppe?",
                svar: [{ t: "Den falder ved høj pH", ok: true },
                       { t: "Den stiger ved høj pH", forkl: "Den røde kurve er vandret ved lav pH og falder ved høj pH. Det er en base, der har en kurve, som stiger." },
                       { t: "Den er stadig vandret", forkl: "Den grå linje er propan fra før. Den røde kurve knækker og falder." }],
                hint: ["Den grå linje er propan fra før. Den røde kurve er stoffet på tavlen nu.", "Følg den røde kurve mod højre.", "Ved høj pH afgiver COOH-gruppen en hydron, og stoffet bliver ladet."],
                slut: "COOH-gruppen gør stoffet til en syre. Ved høj pH er syren ladet, og log *D* falder." },
              { type: "valg", spm: "Hvilken størrelse bestemmer, ved hvilken pH kurven knækker?",
                svar: [{ t: "Syrens pKₛ", ok: true },
                       { t: "Stoffets log *P*", forkl: "Log *P* bestemmer, hvor højt den vandrette del af kurven ligger." },
                       { t: "Blodets pH", forkl: "Kurven er den samme i hele kroppen. Blodets pH er kun ét sted på pH-aksen." }],
                hint: ["Kurven knækker, hvor syren begynder at blive ladet.", "En syre er halvt ladet, når pH er lig med pKₛ.", "Overslaget i midten viser pKₛ for COOH-gruppen."],
                efter: function (s) { s.sp.pks = true; },
                slut: "Kurven knækker ved pKₛ. En carboxylsyre har pKₛ omkring 4,8." }
          ],
          faerdig: function (s) { s.saetOp(0); } },

        { id: "kaede", navn: "Carbonkæden",
          trin: [
              tegn("Forlæng carbonkæden med to carbonatomer.", "Træk fra et C",
                  function (s) { return s.harSyre() && s.antalC() >= s.startC + 2; },
                  function (s) { s.saetMol("hexansyre"); },
                  ["Værktøjet C er valgt til venstre for tavlen.", "Træk fra det yderste carbonatom i kæden.", "Et klik på et carbonatom sætter ét carbonatom på."],
                  "Carbonkæden er blevet to carbonatomer længere."),
              { type: "valg", spm: "Hvordan flyttede kurven sig, da carbonkæden blev længere?",
                svar: [{ t: "Hele kurven rykkede op", ok: true },
                       { t: "Knækket rykkede mod højre", forkl: "Knækket ligger stadig ved pKₛ. COOH-gruppen er den samme som før." },
                       { t: "Hele kurven rykkede ned", forkl: "Den grå kurve er stoffet fra før. Den røde kurve ligger højere." }],
                hint: ["Den grå kurve er stoffet fra før.", "Sammenlign den røde og den grå kurve ved pH 2.", "Den røde kurve ligger over den grå ved alle pH."],
                slut: "En længere carbonkæde gør stoffet mere hydrofobt. Log *P* stiger, og hele kurven rykker op." },
              { type: "valg", spm: "Hvor meget steg log *P* for hvert carbonatom, kæden blev længere?",
                svar: [{ t: "Ca. 0,5", ok: true },
                       { t: "Ca. 0,1", forkl: "Log *P* steg med ca. 1 for to carbonatomer. Det er ca. 0,5 for hvert." },
                       { t: "Ca. 2", forkl: "Log *P* steg med ca. 1 for to carbonatomer tilsammen." }],
                hint: ["Overslaget i midten viser log *P* nu og før.", "Træk log *P* fra før fra log *P* nu.", "Stigningen er for to carbonatomer. Divider med 2."],
                slut: "Hvert carbonatom i kæden hæver log *P* med ca. 0,5." }
          ],
          faerdig: function (s) { s.saetOp(1); } },

        { id: "amin", navn: "En amin",
          trin: [
              tegn("Sæt en NH₂-gruppe på pentan.", "Klik på et C",
                  function (s) { return s.harAmin(); },
                  function (s) { s.saetMol("pentan-1-amin"); },
                  ["Pentan står som en zigzagformel på tavlen.", "Værktøjet −NH₂ er valgt til venstre for tavlen.", "Klik på et af carbonatomerne i pentan."],
                  "Stoffet har fået en NH₂-gruppe og er en amin."),
              { type: "valg", spm: "Er aminen mest ladet eller mest uladet i blodet ved pH 7,4?",
                start: function (s) { s.sp.blod = true; s.sp.pks = true; },
                svar: [{ t: "Mest ladet", ok: true },
                       { t: "Mest uladet", forkl: "pH 7,4 ligger under aminens pKₛ på ca. 10,5. Så har aminen optaget en hydron." },
                       { t: "Lige meget af hver", forkl: "Der er lige meget af hver form, når pH er lig med pKₛ." }],
                hint: ["En amin er en base. Den optager en hydron og bliver positivt ladet.", "En base er mest ladet, når pH er lavere end pKₛ.", "Overslaget viser pKₛ omkring 10,5 for NH₂-gruppen."],
                slut: "I blodet er aminen mest ladet, for pH 7,4 ligger langt under pKₛ. Derfor er log *D* lav i blodet." },
              tegn("Sæt også en OH-gruppe på aminen.", "Klik på et C",
                  function (s) { return s.harAmin() && s.harOH(); },
                  function (s) { s.saetMol("5-aminopentan-1-ol"); },
                  ["Værktøjet −OH er valgt til venstre for tavlen.", "OH-gruppen kan sidde på et hvilket som helst carbonatom.", "Klik på et carbonatom i kæden."],
                  "Stoffet har nu både en NH₂-gruppe og en OH-gruppe.",
                  function (s) { s.husk(); s.vt = ["gruppe:OH"]; s.vaelg("gruppe:OH"); }),
              { type: "valg", spm: "Hvordan flyttede kurven sig, da stoffet fik en OH-gruppe?",
                svar: [{ t: "Hele kurven rykkede ned", ok: true },
                       { t: "Hele kurven rykkede op", forkl: "Den grå kurve er aminen fra før. Den blå kurve ligger lavere." },
                       { t: "Knækket rykkede mod venstre", forkl: "Knækket ligger stadig ved aminens pKₛ. En OH-gruppe på en carbonkæde er hverken syre eller base." }],
                hint: ["Den grå kurve er aminen fra før.", "Sammenlign den blå og den grå kurve ved pH 12.", "Den blå kurve ligger under den grå ved alle pH."],
                slut: "OH-gruppen danner hydrogenbindinger til vand. Stoffet bliver mere hydrofilt, og log *P* falder." }
          ],
          faerdig: function (s) { s.saetOp(2); } },

        { id: "membran", navn: "Gennem membranen", frivillig: true, knap: "Udfordring →",
          trin: [
              { type: "handling", erSvar: true, spm: "Tegn en carboxylsyre med log *D* over 0 i blodet.", el: "tavle", boble: "Tegn",
                maal: function (s) { return s.iRo() && s.harSyre() && !s.harAmin() && s.logD(7.4) > 0; },
                goer: function (s) { s.saetMol("decansyre"); },
                hint: ["Punktet på kurven viser log *D* i blodet ved pH 7,4.", "Log *D* stiger, når stoffet bliver mere hydrofobt.", "Gør carbonkæden længere, eller sæt en benzenring på."],
                svarTekst: "Decansyre har en lang carbonkæde og log *D* over 0 i blodet.",
                slut: "Stoffet er så hydrofobt, at log *D* er over 0 i blodet, selv om syren er næsten helt ladet." },
              { type: "valg", spm: "Hvorfor ligger log *D* i blodet ca. 2,6 under log *P* for en carboxylsyre?",
                svar: [{ t: "pH 7,4 ligger 2,6 over pKₛ", ok: true },
                       { t: "Blodet er upolært", forkl: "Blodet er en vandig opløsning. Det er syrens ladning, der sænker log *D*." },
                       { t: "Carbonkæden er for kort", forkl: "Carbonkæden ændrer log *P*. Afstanden mellem log *P* og log *D* afhænger af pH og pKₛ." }],
                hint: ["Over pKₛ falder log *D* med 1 for hver pH-enhed.", "En carboxylsyre har pKₛ omkring 4,8.", "Træk 4,8 fra 7,4."],
                slut: "Over pKₛ falder log *D* med 1 for hver pH-enhed, og blodets pH ligger 2,6 over pKₛ." }
          ],
          faerdig: function (s) { s.saetOp(3); } }
    ];

    /* ... og saa beregningen med formlen (den gamle fane 4). Formlen for en base er bogens
       (opgave B8.2.12); tyndtarmen med pH 6,5 er ikke blandt opgavens pH-vaerdier. */
    var REGN_OPG = [
        { id: "regn", navn: "Beregn log D", frivillig: true, knap: "Udfordring →",
          trin: [
              { type: "handling", spm: "Klik på tyndtarmen.", el: "sted_tarm", boble: "Klik",
                maal: function (s) { return s.aktiv === "tarm"; },
                goer: function (s) { s.klik("sted_tarm"); },
                hint: ["Kroppens tre steder står i midten.", "Kortet med tyndtarmen har en gul ramme.", "Klik på kortet."],
                svarTekst: "Tyndtarmen er valgt, og pH står på kortet." },
              { type: "valg", spm: "Amfetamin er en base. Hvilken eksponent står i formlen for log *D* for en base?",
                svar: [{ t: "pKₛ − pH", ok: true },
                       { t: "pH − pKₛ", forkl: "pH − pKₛ står i formlen for en syre. For en base står pKₛ først." },
                       { t: "pKₛ + pH", forkl: "Eksponenten er en forskel mellem pKₛ og pH." }],
                hint: ["En base er mest ladet, når pH er lavere end pKₛ.", "Eksponenten er positiv, når stoffet er mest ladet.", "For en base står pKₛ først."],
                efter: function (s) { s.a.formel = true; },
                slut: "For en base står pKₛ − pH i eksponenten. Formlen står nu på arket." },
              { type: "valg", spm: "Hvad er eksponenten pKₛ − pH i tyndtarmen?",
                start: function (s) { s.a.eks = "spm"; },
                svar: [{ t: "3,4", ok: true },
                       { t: "−3,4", forkl: "pKₛ står først. pKₛ er større end tyndtarmens pH, så eksponenten er positiv." },
                       { t: "16,4", forkl: "Eksponenten er en forskel. Træk pH fra pKₛ." }],
                hint: ["pKₛ står på kortet med amfetamin.", "Tyndtarmens pH står på kortet med tyndtarmen.", "Træk 6,5 fra 9,9."],
                til: "eks", flyvTekst: "3,4",
                efter: function (s) { s.a.eks = true; },
                slut: "Eksponenten er 9,9 − 6,5 = 3,4." },
              { type: "felt", spm: "Beregn log *D* for amfetamin i tyndtarmen.",
                start: function (s) { s.a.logd = "spm"; },
                pre: "log *D* =", enhed: "", facit: -1.6, tol: 0.02, facitTekst: "−1,6",
                fejl: function (v) {
                    if (naer(v, 1.6)) return "Logaritmen skal trækkes fra log *P*, så log *D* bliver negativ.";
                    if (naer(v, 5.2)) return "Logaritmen skal trækkes fra log *P*, ikke lægges til.";
                    if (naer(v, -3.4)) return "Husk log *P* = 1,8 forrest i formlen.";
                    if (naer(v, 1.8)) return "1,8 er log *P*. Træk logaritmen fra 1,8.";
                    return "";
                },
                forkert: "Regn 10 opløftet til 3,4, læg 1 til, og tag logaritmen. Træk resultatet fra 1,8.",
                hint: ["Formlen står på arket.", "log(1 + 10 opløftet til 3,4) er 3,4.", "Træk 3,4 fra 1,8."],
                til: "logd", efter: function (s) { s.a.logd = true; s.res.tarm = true; },
                slut: "I tyndtarmen er log *D* = −1,6. Det er samme tal, som kurven for amfetamin viser på fane 2." }
          ],
          faerdig: function (s) { s.saetOp(0); } }
    ];

    D.TEGN_OPG = paa("tavle", TAVLE_OPG).concat(paa("regn", REGN_OPG));
}());
