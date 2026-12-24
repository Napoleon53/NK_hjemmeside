/* =====================================================================
   data.js - opgaverne paa de fire faner (gen 3, 19. dec. 2026)

   Alt, en laerer kan have lyst til at rette i, staar her. Felterne i et
   trin er forklaret oeverst i ../faelles/opgavemotor.js. Tallene regnes af
   modellen i js/kemi.js.

   Ordene og metoden er Kemibogens (C 7.5 Syre/base-titrering): burette,
   phenolphthalein, omslag, ækvivalenspunkt, forbrug, titrerkurve, forholdet
   1 : 1 og de fire trin til masseprocenten. Eksemplet paa fane 2 er bogens
   (2,00 g eddike, 0,100 M, 17,0 mL, 5,10 %), og fejlene paa fane 3 er
   bogens tabel (vand i kolben, spild og overtitrering).

   Sproget: NaOH kaldes natriumhydroxid eller NaOH, aldrig natronlud
   (Niels 25. sept. 2026). Tekst: *n* er kursiv, {a|b} en broek.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;
    var D = {};

    function mL(v) { return K.mL(v); }

    /* =====================================================================
       FANE 1: TITRERINGEN (forsøg og begreb, fuldt stilladseret, R12)
       Nye fagord: reaktionen og hydronen, forholdet 1 : 1, omslaget,
       forbruget, ækvivalenspunktet og titrerkurven. 8 spørgsmål.
       ===================================================================== */
    function bliv(s, ark) { s.saetArk(ark); }

    /* Tre aflaesninger af buretten: ved kanten af menisken, den rigtige og tallene
       laest opad (som i mohrtitrering). v(s) giver forbruget. */
    function opad(v) { var op = Math.ceil(v - 1e-9); return Math.abs(op - v) < 1e-9 ? v + 0.4 : op + (op - v); }
    function aflaesSvar(v) {
        return [{ t: function (s) { return mL(v(s) - 0.15) + " mL"; }, forkl: "Aflæs ved bunden af den buede overflade, ikke ved kanten." },
                { t: function (s) { return mL(v(s)) + " mL"; }, ok: true },
                { t: function (s) { return mL(opad(v(s))) + " mL"; }, forkl: function (s) { return "Tallene bliver større nedad på en burette. Tæl de små streger nedad fra " + Math.floor(v(s)) + "."; } }];
    }
    D.aflaesSvar = aflaesSvar;

    D.TIT_OPG = [
        { id: "reaktion", navn: "Reaktionen", V0: 0,
          trin: [
              { type: "handling", spm: "Åbn hanen på buretten.", el: "hane", boble: "Klik",
                maal: function (s) { return s.portioner >= 1 && !s.iGang(); },
                goer: function (s) { s.portion(); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Buretten er det lange glasrør over kolben. Den indeholder natriumhydroxid.", "Hanen sidder forneden på buretten og har en gul ramme.", "Klik på hanen."],
                svarTekst: "Hanen åbnes, og der løber natriumhydroxid ned i kolben." },
              { type: "valg", spm: "Hvad dannes, når OH⁻ reagerer med CH₃COOH?", til: "reak",
                start: function (s) { bliv(s, ["reak?"]); },
                svar: [{ t: "CH₃COO⁻ og H₂O", ok: true },
                       { t: "CH₃COO⁻ og H₃O⁺", forkl: "H₃O⁺ dannes, når eddikesyre afgiver en hydron til vand. Her afgiver den hydronen til OH⁻." },
                       { t: "Bundfaldet CH₃COONa", forkl: "Der dannes intet bundfald. Se på luppen: Na⁺ reagerer ikke." }],
                hint: ["Se på luppen. Hvad blev der af CH₃COOH, og hvad blev der af OH⁻?", "Eddikesyren afgiver en hydron, H⁺, til hydroxidionen.", "CH₃COOH bliver til CH₃COO⁻, og OH⁻ bliver til H₂O."],
                efter: function (s) { bliv(s, ["reak"]); },
                slut: "Hvert eddikesyremolekyle afgiver en hydron til en hydroxidion. Der dannes acetationer og vand." },
              { type: "valg", spm: "Hvor mange CH₃COOH reagerer med én OH⁻?", til: "forhold", fastOrden: true,
                start: function (s) { bliv(s, ["reak", "forhold?"]); },
                svar: [{ t: "1 CH₃COOH", ok: true },
                       { t: "2 CH₃COOH", forkl: "I reaktionsskemaet står der 1 foran både CH₃COOH og OH⁻. Én OH⁻ optager én hydron." },
                       { t: "Al eddikesyren i kolben", forkl: "Se på luppen: Der er stadig CH₃COOH tilbage. OH⁻ tog kun hydronen fra én af dem." }],
                hint: ["Se på reaktionsskemaet på arket.", "Tallet foran et stof er 1, når der ikke står noget.", "Én OH⁻ optager én hydron fra én CH₃COOH."],
                efter: function (s) { bliv(s, ["reak", "forhold"]); },
                slut: "Én OH⁻ reagerer med én CH₃COOH. Forholdet mellem eddikesyre og hydroxid er 1 : 1." }
          ],
          faerdig: function (s) { s.saetArk(["reak", "forhold"]); } },

        { id: "omslag", navn: "Omslaget", V0: function (s) { return s.graense(1); },
          trin: [
              { type: "handling", spm: "Åbn hanen, til der kun er én CH₃COOH tilbage i luppen.", el: "hane", boble: "Klik",
                start: function (s) { bliv(s, ["reak", "forhold"]); },
                maal: function (s) { return s.portioner >= 7 && !s.iGang(); },
                goer: function (s) { s.restPortioner(); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Hver gang hanen åbnes, løber der natriumhydroxid ned til den næste CH₃COOH.", "Se på luppen. Tallet under den viser, hvor mange CH₃COOH der er tilbage.", "Klik på hanen, til der kun er én CH₃COOH tilbage."],
                svarTekst: "Hanen åbnes, til der er én CH₃COOH tilbage." },
              { type: "valg", spm: "Hvad fjernede OH⁻, så de lyserøde skyer forsvandt?",
                start: function (s) { bliv(s, ["reak", "forhold", "pheno"]); },
                svar: [{ t: "Eddikesyren", ok: true },
                       { t: "Vandet", forkl: "Vandet fjerner ikke OH⁻. Se på luppen, hvad hver OH⁻ reagerer med." },
                       { t: "Phenolphthalein", forkl: "Phenolphthalein viser kun, om der er OH⁻ i overskud. Se på luppen, hvad hver OH⁻ reagerer med." }],
                hint: ["Phenolphthalein er kun lyserød, når der er OH⁻ i overskud.", "Se på luppen. Hvad reagerer hver OH⁻ med?", "OH⁻ reagerer med CH₃COOH i luppen."],
                slut: "Hver OH⁻ reagerer straks med eddikesyren. Så er der ikke OH⁻ i overskud, og den lyserøde farve forsvinder." },
              { type: "handling", spm: "Tilsæt én dråbe natriumhydroxid.", el: "draabe", boble: "Klik",
                start: function (s) { s.vis.draabe = true; bliv(s, ["reak", "forhold", "pheno"]); },
                maal: function (s) { return s.t.lyserod() && !s.iGang(); },
                goer: function (s) { s.draabe(); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Knappen 1 dråbe sidder ved hanen.", "Knappen giver én dråbe ad gangen.", "Klik på knappen 1 dråbe."],
                svarTekst: "Der falder én dråbe ned i kolben." },
              { type: "valg", spm: "Hvorfor bliver kolben ved med at være lyserød?", til: "omslag",
                start: function (s) { s.vis.draabe = false; bliv(s, ["reak", "forhold", "pheno", "omslag?"]); },
                svar: [{ t: "Al eddikesyren er brugt", ok: true },
                       { t: "Natriumhydroxid er lyserødt", forkl: "Natriumhydroxid er farveløst. Det er phenolphthalein, der bliver lyserød, når opløsningen er basisk." },
                       { t: "Dråben var større end de andre", forkl: "Alle dråber er 0,05 mL. Se på luppen: Der er ingen CH₃COOH tilbage." }],
                hint: ["Se på luppen. Hvor mange CH₃COOH er der tilbage?", "Den sidste OH⁻ fandt ingen eddikesyre at reagere med.", "Der var ikke mere syre til at fjerne hydroxidionerne."],
                efter: function (s) { bliv(s, ["reak", "forhold", "pheno", "omslag"]); },
                slut: "Der er ikke mere eddikesyre til at fjerne OH⁻. Én dråbe mere gjorde derfor kolben lyserød. Farveskiftet hedder omslaget." }
          ],
          faerdig: function (s) { s.omslag(); s.saetArk(["reak", "forhold", "pheno", "omslag"]); } },

        { id: "forbrug", navn: "Forbruget", V0: function (s) { return s.t.vOmslag; },
          trin: [
              { type: "valg", spm: "Aflæs buretten i luppen. Hvor mange mL natriumhydroxid er brugt?", til: "V", fastOrden: true,
                start: function (s) { s.vis.menisk = true; s.vis.meniskLys = true; bliv(s, ["reak", "forhold", "omslag", "V?"]); },
                svar: aflaesSvar(function (s) { return s.t.vOmslag; }),
                hint: ["Tallene på en burette bliver større nedad.", "Hver lille streg er 0,1 mL. Aflæs ved bunden af den buede overflade.",
                       function (s) { var v = s.t.vOmslag, h = Math.floor(v), d = Math.round((v - h) * 100); return "Bunden af overfladen står " + (d >= 10 ? Math.floor(d / 10) + " små streger" : "lige") + " under " + h + (d % 10 ? " og en halv streg til." : "."); }],
                efter: function (s) { s.vis.meniskLys = false; NK.gemMaaling(s.t.pr, s.t.vOmslag, "opgave"); bliv(s, ["reak", "forhold", "omslag", "V"]); },
                slut: function (s) { return "Buretten stod på 0,00 mL før titreringen. Forbruget er " + mL(s.t.vOmslag) + " mL natriumhydroxid."; } },
              { type: "valg", spm: "Hvad gælder for stofmængderne, når al syren har reageret?", til: "ae",
                start: function (s) { s.vis.menisk = true; bliv(s, ["reak", "forhold", "omslag", "V", "ae?"]); },
                svar: [{ t: "*n*(OH⁻) = *n*(CH₃COOH)", ok: true },
                       { t: "*c*(OH⁻) = *c*(CH₃COOH)", forkl: "Opløsningerne har ikke samme koncentration. Det er antallet af OH⁻ og CH₃COOH, der er det samme." },
                       { t: "*V*(NaOH) = *V*(eddike)", forkl: "Der er løbet mange flere mL natriumhydroxid ned, end der var eddike i kolben. Det er antallet, der er det samme." }],
                hint: ["Én OH⁻ reagerer med én CH₃COOH.", "Stofmængden *n* er et mål for antallet af molekyler og ioner.", "Der er tilsat lige så mange OH⁻, som der var CH₃COOH."],
                efter: function (s) { bliv(s, ["reak", "forhold", "omslag", "V", "ae"]); },
                slut: "Stofmængden af tilsat hydroxid er den samme som stofmængden af eddikesyre. Det punkt hedder ækvivalenspunktet." }
          ],
          faerdig: function (s) { s.vis.menisk = true; s.saetArk(["reak", "forhold", "omslag", "V", "ae"]); } },

        { id: "kurve", navn: "Titrerkurven", V0: 0,
          trin: [
              { type: "handling", spm: "Sæt elektroden fra pH-metret ned i kolben.", el: "elektrode", boble: "Klik",
                start: function (s) { s.vis = { ph: true }; s.saetArk([]); },
                maal: function (s) { return s.elektrode >= 1 && !s.iGang(); },
                goer: function (s) { s.elektrodeInd(); },
                hint: ["pH-metret står på bordet ved siden af opstillingen.", "Elektroden er glasrøret, der hænger i ledningen fra pH-metret.", "Klik på elektroden."],
                svarTekst: "Elektroden står nu i kolben, og pH-metret måler pH." },
              { type: "handling", spm: "Tilsæt 25 mL natriumhydroxid. Klik på hanen.", el: "hane", boble: "Klik",
                start: function (s) { s.vis = { ph: true }; s.elektrode = 1; },
                maal: function (s) { return s.t.vUd() >= 24.99 && !s.iGang(); },
                goer: function (s) { s.tilsaet25(); },
                seIgen: function (s) { s.seIgen(); },
                hint: ["Hanen sidder forneden på buretten.", "Kurven tegnes, mens natriumhydroxiden løber ned.", "Klik på hanen."],
                svarTekst: "Der løber 25 mL natriumhydroxid ned, og kurven tegnes." },
              { type: "valg", spm: "Hvad sker der med pH i kolben ved ækvivalenspunktet?",
                start: function (s) { s.vis = { ph: true }; s.elektrode = 1; },
                svar: [{ t: "pH springer flere enheder", ok: true },
                       { t: "pH bliver præcis 7", forkl: "Kurven går lodret op gennem pH 7 uden at stoppe. Acetationen er en svag base, så ækvivalenspunktet ligger lidt over pH 7." },
                       { t: "pH stiger jævnt hele vejen", forkl: "Se på kurven: Den er næsten vandret før og efter ækvivalenspunktet og næsten lodret ved det." }],
                hint: ["Find det sted på kurven, hvor den er næsten lodret.", "Ved ækvivalenspunktet er syren lige brugt op.", "Én dråbe ændrer pH flere enheder, når syren er brugt op."],
                efter: function (s) { s.vis.aek = true; },
                slut: "Ved ækvivalenspunktet springer pH flere enheder for én dråbe, fordi syren er brugt op. Til sidst flader kurven ud, fordi der er overskud af hydroxid." },
              /* Ikke "Hvorfor kan phenolphthalein vise ækvivalenspunktet?": der var mere end ét rigtigt svar (Niels 20. dec. 2026) */
              { type: "valg", spm: "Ved hvilke pH-værdier skifter phenolphthalein farve?", fastOrden: true,
                start: function (s) { s.vis = { ph: true, aek: true, baand: true }; s.elektrode = 1; },
                svar: [{ t: "pH 4 til 6", forkl: "Aflæs det lyserøde bånd på pH-aksen. Det ligger højere oppe." },
                       { t: "pH 8 til 10", ok: true },
                       { t: "pH 11 til 13", forkl: "Aflæs det lyserøde bånd på pH-aksen. Det ligger længere nede." }],
                hint: ["Det lyserøde bånd på kurven viser, hvor phenolphthalein skifter farve.", "Aflæs båndets nederste og øverste kant på pH-aksen.", "Båndet begynder ved pH 8 og slutter ved pH 10."],
                slut: "Kurven springer op gennem hele det lyserøde bånd ved ækvivalenspunktet. Derfor kommer omslaget netop dér." }
          ],
          faerdig: function (s) { s.vis = { ph: true, aek: true, baand: true }; s.elektrode = 1; s.t.hop(25); } }
    ];


    /* =====================================================================
       FANE 2: BEREGNINGEN (regning, R33: Trin for trin eller Regn selv)
       Bogens fire trin: n(NaOH) = c · V, forholdet 1 : 1, m = n · M og
       m% = m(CH₃COOH) / m(eddike) · 100 %. Opgave 1 er bogens eksempel og
       begynder i Trin for trin; opgave 2 og 3 begynder i Regn selv. Eleven skriver
       selv formlen og mellemregningen op paa tavlen, én linje ad gangen.
       Nye fagord: ingen (masseprocent, stofmængde og molarmasse er fra C 5 og 6).
       s.tal er opgavens tal { m, c, V }, s.f facit (js/sim_ber.js).
       ===================================================================== */
    function b3(v) { return NK.betydende(v, 3); }
    function naer(v, x, tol) { return Math.abs(v - x) <= Math.abs(x) * (tol || 0.012) + 1e-12; }
    function kommaFlyttet(v, x) { for (var e = -4; e <= 4; e++) if (e && naer(v, x * Math.pow(10, e))) return true; return false; }

    /* Fejlbeskederne fra gen 2 (js/tjek.js), med bogens ord */
    function fejlNb(v, s) {
        var t = s.tal, n = s.f.nb;
        if (naer(v, t.c * t.V)) return "Volumenet skal stå i liter. " + NK.mLTekst(t.V) + " mL = " + NK.literTekst(t.V) + " L.";
        if (naer(v, t.V / t.c) || naer(v, t.V / t.c / 1000) || naer(v, t.c / t.V) || naer(v, t.c / (t.V / 1000))) return "Du har divideret. *n* = *c* · *V*.";
        if (naer(v, t.V) || naer(v, t.V / 1000)) return "Det er volumenet. Gang det med koncentrationen.";
        if (naer(v, t.c)) return "Det er koncentrationen. Gang den med volumenet i liter.";
        if (kommaFlyttet(v, n)) return "Tjek omregningen fra mL til L. 1 mL = 0,001 L.";
        return "*n* = *c* · *V* med volumenet i liter.";
    }
    function fejlMs(v, s) {
        var n = s.f.ns, m = s.f.ms;
        if (naer(v, n * K.M_NAOH)) return "40,00 g/mol er molarmassen for NaOH. Brug eddikesyrens molarmasse, 60,05 g/mol.";
        if (naer(v, n / K.M_SYRE) || naer(v, K.M_SYRE / n)) return "Du har divideret. *m* = *n* · *M*.";
        if (naer(v, s.tal.m)) return "Det er massen af hele eddiken. Her skal du kun finde massen af eddikesyren.";
        if (naer(v, n)) return "Det er stofmængden. Gang den med molarmassen.";
        if (kommaFlyttet(v, m)) return "Tjek kommaet. Tallet er for " + (v > m ? "stort." : "lille.");
        return "*m* = *n* · *M*. Gang stofmængden med 60,05 g/mol.";
    }
    function fejlPct(v, s) {
        var p = s.f.pct, ms = s.f.ms, me = s.tal.m;
        if (naer(v, p / 100)) return "Det er brøkdelen. Gang med 100 % for at få procent.";
        if (naer(v, me / ms * 100) || naer(v, me / ms)) return "Brøken er vendt om. Massen af eddikesyre står øverst.";
        if (naer(v, ms * 100)) return "Del også med eddikens masse, " + NK.tal2(me) + " g.";
        if (kommaFlyttet(v, p)) return "Tjek kommaet. Eddike indeholder nogle få procent eddikesyre.";
        return "*m*%(CH₃COOH) = {*m*(CH₃COOH)|*m*(eddike)} · 100 %.";
    }

    /* ----- Tavlens felter (Niels 20. dec. 2026) -----------------------------------------
       Hver linje skrives op i tre skridt, og kun det ene er aabent ad gangen: foerst
       formlen med symboler, saa mellemregningen med tal, saa facit (Vis facit eller Tjek
       facit). Trin for trin og Regn selv bruger de samme felter (trinvis i motoren).
       Masseprocenten har ingen formelfelter: Formlen staar paa tavlen som i bogen, og
       eleven saetter de to masser ind (Niels 21. dec. 2026: "en underlig formel at
       opskrive, fordi den findes i mange udgaver"). */
    function ren(raa) { return String(raa).replace(/\s/g, "").replace(/[₀-₉]/g, function (c) { return String(c.charCodeAt(0) - 0x2080); }); }
    function erTal(raa) { return /^[\d.,]+/.test(ren(raa)); }
    function symbol(raa) { return ren(raa).replace(/\(.*$/, ""); }
    var FOERST = "Skriv symbolerne først. Tallene sættes ind bagefter.";
    function tjekC(raa) {
        var x = symbol(raa);
        if (/^c$/i.test(x) || /^\[(NaOH|OH[-⁻]?)\]$/i.test(x)) return true;
        if (/^v$/i.test(x)) return "Volumenet skal ganges med koncentrationen.";
        return fejlSymbolNb(x, raa);
    }
    function tjekV(raa) {
        var x = symbol(raa);
        if (/^v$/i.test(x)) return true;
        if (/^c$/i.test(x)) return "Koncentrationen skal ganges med volumenet.";
        return fejlSymbolNb(x, raa);
    }
    function fejlSymbolNb(x, raa) {
        if (erTal(raa)) return FOERST;
        if (/^n$/i.test(x)) return "*n* er det, der skal beregnes. Brug det, der er kendt om natriumhydroxid.";
        if (/^m$/i.test(x)) return "Massen af natriumhydroxid er ikke kendt. Det er koncentrationen og volumenet.";
        return "Brug symbolerne for det, der er kendt om natriumhydroxid.";
    }
    function tjekN(raa) {
        var x = symbol(raa);
        if (/^n$/i.test(x)) return true;
        if (x === "M") return "Molarmassen skal ganges med stofmængden.";
        return fejlSymbolMs(x, raa);
    }
    function tjekM(raa) {
        var x = symbol(raa);
        if (x === "M") return true;
        if (/^n$/i.test(x)) return "Stofmængden skal ganges med molarmassen.";
        return fejlSymbolMs(x, raa);
    }
    function fejlSymbolMs(x, raa) {
        if (erTal(raa)) return FOERST;
        if (x === "m") return "Lille *m* er massen, der skal beregnes. Molarmassen skrives med stort *M*.";
        return "Brug symbolerne for stofmængden og molarmassen af eddikesyre.";
    }
    function fejlTalC(v, s) { return naer(v, s.tal.V) || naer(v, s.tal.V / 1000) ? "Det er volumenet. Her skal koncentrationen stå." : "Koncentrationen står under Kendte størrelser."; }
    function fejlTalV(v, s) {
        if (naer(v, s.tal.V, 0.002)) return "Volumenet skal stå i liter, fordi koncentrationen er i mol/L.";
        if (naer(v, s.tal.c)) return "Det er koncentrationen. Her skal volumenet stå.";
        if (kommaFlyttet(v, s.tal.V)) return "Tjek omregningen fra mL til L. 1 mL = 0,001 L.";
        return "Volumenet står under Kendte størrelser. Regn det om til liter.";
    }
    function fejlTalMol(v, s) { return naer(v, K.M_SYRE, 0.002) ? "Det er molarmassen. Her skal stofmængden stå." : "Stofmængden af eddikesyre står i linje 2."; }
    function fejlTalM(v, s) {
        if (naer(v, K.M_NAOH, 0.002)) return "40,00 g/mol er molarmassen for NaOH. Brug eddikesyrens molarmasse.";
        return naer(v, s.f.ns) ? "Det er stofmængden. Her skal molarmassen stå." : "Molarmassen for eddikesyre står under Kendte størrelser.";
    }
    function fejlTalTop(v, s) { return naer(v, s.tal.m, 0.002) ? "Det er massen af hele eddiken. Den skal stå nederst." : "Massen af eddikesyre står i linje 3."; }
    function fejlTalBund(v, s) { return naer(v, s.f.ms) ? "Det er massen af eddikesyre. Den skal stå øverst." : "Eddikens masse står under Kendte størrelser."; }

    /* Hintene til hver gruppe af felter. Facit har ingen hint, men Vis facit. */
    var HINT = {
        "nb-formel": function () { return ["Koncentrationen og volumenet af natriumhydroxid er kendt.", "Koncentrationen har symbolet *c*, og volumenet har symbolet *V*.", "*n* = *c* · *V*"]; },
        "nb-tal": function (s) { return ["Tallene står under Kendte størrelser.", "Volumenet skal stå i liter. 1 mL = 0,001 L.", b3(s.tal.c) + " mol/L · " + NK.literTekst(s.tal.V) + " L"]; },
        "ns-formel": function () { return ["Se på reaktionsskemaet øverst på tavlen.", "Tallet foran et stof er 1, når der ikke står noget.", "Forholdet mellem CH₃COOH og OH⁻ er 1 : 1."]; },
        "ms-formel": function () { return ["Stofmængden af eddikesyre er fundet i linje 2. Molarmassen kan også findes.", "Stofmængden har symbolet *n*, og molarmassen har symbolet *M*.", "*m* = *n* · *M*"]; },
        "ms-tal": function (s) { return ["Stofmængden af eddikesyre står i linje 2.", "Molarmassen for eddikesyre står under Kendte størrelser.", b3(s.f.ns) + " mol · 60,05 g/mol"]; },
        "pct-tal": function (s) { return ["Massen af eddikesyre står i linje 3.", "Eddikens masse står under Kendte størrelser.", "{" + b3(s.f.ms) + " g|" + NK.tal2(s.tal.m) + " g} · 100 %"]; }
    };
    var NAVN = { nb: "stofmængden af natriumhydroxid", ns: "stofmængden af eddikesyre", ms: "massen af eddikesyre", pct: "masseprocenten af eddikesyre" };
    /* Det, kortet siger, naar gruppen er aaben (i begge maader) */
    var OPGAVE = {
        "nb-formel": "Skriv først formlen for " + NAVN.nb + ".",
        "nb-tal": "Sæt koncentrationen og volumenet ind i formlen.",
        "nb-facit": "Beregn " + NAVN.nb + ".",
        "ns-formel": "Eddikesyren har reageret med natriumhydroxid. Skriv forholdet mellem CH₃COOH og OH⁻.",
        "ms-formel": "Stofmængden af eddikesyre er nu kendt. Skriv formlen for massen af eddikesyre.",
        "ms-tal": "Sæt stofmængden og molarmassen ind i formlen.",
        "ms-facit": "Beregn " + NAVN.ms + ".",
        "pct-tal": "Massen af eddikesyre er nu kendt. Sæt de to masser ind i formlen for masseprocenten.",
        "pct-facit": "Beregn " + NAVN.pct + "."
    };
    /* Kortet paa fane 2 (Niels 20. dec. 2026: "en mere naturlig tekst som binder det hele sammen"):
       formaalet staar som en rolig linje oeverst og er ikke et spoergsmaal. Saetningen under
       beder om det samme som det aabne felt paa tavlen: formlen, tallene eller facit (Niels samme dag:
       "der er stadig konflikt mellem kortet og beregningerne", da kortet bad om stofmaengden). */
    function formaal(s) {
        var o = s.motor && s.motor.opgave(), id = o ? o.id : "bogen";
        if (id === "aeble") return "Formålet er at undersøge, om æblecidereddiken indeholder 5 % eddikesyre.";
        if (id === "egen") return "Formålet er at finde masseprocenten af eddikesyre ud fra " + (s.tal.kammerat ? "en klassekammerats titrering." : (s.tal.egen ? "din titrering på fane 1." : "en ny titrering."));
        return "Formålet er at bestemme masseprocenten af eddikesyre i husholdningseddiken.";
    }
    function vej(s) {
        var n = s.motor && s.motor.regnNaeste();
        return OPGAVE[n ? n.gruppe : "pct-facit"];
    }

    function regnFelter() {
        function f(id, linje, slags, o) {
            o.id = id; o.linje = linje; o.slags = slags; o.gruppe = linje + "-" + slags;
            o.navn = o.navn || NAVN[linje].charAt(0).toUpperCase() + NAVN[linje].slice(1);
            o.hint = HINT[o.gruppe] || [];
            return o;
        }
        function facit(id, tjekfejl) {
            return f(id, id, "facit", { facit: function (s) { return s.f[id]; }, tol: 0.012, fejl: tjekfejl,
                facitTekst: function (s) { return id === "pct" ? NK.tal2(s.f.pct) : b3(s.f[id]); } });
        }
        return [
            f("nb1", "nb", "formel", { tjek: tjekC, bytte: "nb2", facitTekst: "c", navn: "Det første symbol" }),
            f("nb2", "nb", "formel", { tjek: tjekV, bytte: "nb1", facitTekst: "V", navn: "Det andet symbol" }),
            f("nbc", "nb", "tal", { facit: function (s) { return s.tal.c; }, tol: 0.002, fejl: fejlTalC, facitTekst: function (s) { return b3(s.tal.c); }, navn: "Koncentrationen i mol/L" }),
            f("nbV", "nb", "tal", { facit: function (s) { return s.tal.V / 1000; }, tol: 0.002, fejl: fejlTalV, facitTekst: function (s) { return NK.literTekst(s.tal.V); }, navn: "Volumenet i L" }),
            facit("nb", fejlNb),
            f("ns1", "ns", "formel", { facit: 1, tol: 0.001, forkert: "Der står 1 foran både CH₃COOH og OH⁻ i reaktionsskemaet.", facitTekst: "1", navn: "Tallet foran CH₃COOH" }),
            f("ns2", "ns", "formel", { facit: 1, tol: 0.001, forkert: "Der står 1 foran både CH₃COOH og OH⁻ i reaktionsskemaet.", facitTekst: "1", navn: "Tallet foran OH⁻" }),
            f("ms1", "ms", "formel", { tjek: tjekN, bytte: "ms2", facitTekst: "n", navn: "Det første symbol" }),
            f("ms2", "ms", "formel", { tjek: tjekM, bytte: "ms1", facitTekst: "M", navn: "Det andet symbol" }),
            f("msn", "ms", "tal", { facit: function (s) { return s.f.ns; }, tol: 0.012, fejl: fejlTalMol, facitTekst: function (s) { return b3(s.f.ns); }, navn: "Stofmængden i mol" }),
            f("msM", "ms", "tal", { facit: K.M_SYRE, tol: 0.002, fejl: fejlTalM, facitTekst: "60,05", navn: "Molarmassen i g/mol" }),
            facit("ms", fejlMs),
            f("pctt", "pct", "tal", { facit: function (s) { return s.f.ms; }, tol: 0.012, fejl: fejlTalTop, facitTekst: function (s) { return b3(s.f.ms); }, navn: "Massen over brøkstregen i g" }),
            f("pctn", "pct", "tal", { facit: function (s) { return s.tal.m; }, tol: 0.002, fejl: fejlTalBund, facitTekst: function (s) { return NK.tal2(s.tal.m); }, navn: "Massen under brøkstregen i g" }),
            facit("pct", fejlPct)
        ];
    }
    var FELTER = { nb: ["nb1", "nb2", "nbc", "nbV", "nb"], ns: ["ns1", "ns2"], ms: ["ms1", "ms2", "msn", "msM", "ms"], pct: ["pctt", "pctn", "pct"] };
    D.BER_FELTER = FELTER;

    /* En linje paa tavlen i Trin for trin: kortets tekst foelger det skridt, der er aabent */
    function tavleTrin(linje, slut, ekstra) {
        return { type: "tavle", linje: linje, regnFelt: FELTER[linje].concat(ekstra || []), slut: slut, indl: formaal,
            spm: function (s) {
                var t = s.motor.trin(), n = t && t.type === "tavle" && t.linje === linje ? s.motor.regnNaeste() : null;
                return OPGAVE[n ? n.gruppe : linje + "-facit"];
            } };
    }

    /* Opgave 2 og 3 i Trin for trin: tre linjer. n(CH₃COOH) skrives af tavlen, naar
       n(NaOH) er regnet (forholdet er 1 : 1, og det er vist i opgave 1). */
    function kortTrin(slut) {
        return [
            tavleTrin("nb", function (s) { return "Forholdet er 1 : 1, så stofmængden af eddikesyre er også " + b3(s.f.nb) + " mol."; }, FELTER.ns),
            tavleTrin("ms", "Massen er stofmængden ganget med molarmassen."),
            tavleTrin("pct", slut)
        ];
    }

    function egenSlut(s) {
        var t = s.tal, p = NK.tal2(s.f.pct);
        if (t.kammerat) return "Klassekammeratens eddike indeholder " + p + " % eddikesyre. Titrer selv på fane 1, så regner opgaven på din egen måling.";
        if (!t.egen || !t.p) return "Eddiken indeholder " + p + " % eddikesyre.";
        var forskel = s.f.pct - t.p;
        if (Math.abs(forskel) < 0.006) return "Eddiken indeholder " + p + " % eddikesyre. Dit resultat rammer eddikens masseprocent på hundrededelen.";
        if (forskel > 0.05) return "Din titrering giver " + p + " %, men eddiken indeholdt " + NK.tal2(t.p) + " %. Du titrerede forbi omslaget, så forbruget og masseprocenten blev for store.";
        return "Din titrering giver " + p + " %, og eddiken indeholdt " + NK.tal2(t.p) + " %. Resultatet passer.";
    }

    D.BER = [
        { id: "bogen", navn: "Husholdningseddike",
          tal: [{ m: 2.00, c: 0.100, V: 17.0 }, { m: 2.00, c: 0.100, V: 17.5 }, { m: 2.00, c: 0.100, V: 16.2 }],
          regn: { indl: formaal, spm: vej, trinvis: true, felter: regnFelter(),
                  slut: function (s) { return "Husholdningseddiken indeholder " + NK.tal2(s.f.pct) + " % eddikesyre. Det passer godt med de 5 %, der står på flasken."; } },
          trin: [
              { type: "handling", spm: "Titrer husholdningseddiken. Klik på hanen.", el: "hane", boble: "Klik",
                start: function (s) { s.utitreret(); },
                maal: function (s) { return s.titreret && !s.iGang(); },
                goer: function (s) { s.titrer(); },
                hint: ["Hanen sidder forneden på buretten.", "Buretten lukker selv ved omslaget.", "Klik på hanen."],
                svarTekst: "Husholdningseddiken titreres til omslaget." },
              /* Ikke "Hvilken formel giver stofmængden?": n = m/M er ogsaa rigtig, bare ikke her (Niels 19. dec.
                 2026). Svaret skriver intet paa tavlen: Formlen skriver eleven selv bagefter (Niels 20. dec. 2026) */
              { type: "valg", spm: "Hvad er kendt om natriumhydroxid?",
                start: function (s) { s.visNavn("nb"); },
                svar: [{ t: "Koncentration og volumen", ok: true },
                       { t: "Masse og molarmasse", forkl: "Natriumhydroxid er ikke vejet af. Se de kendte størrelser på tavlen." },
                       { t: "Masse og volumen", forkl: "Det er husholdningseddiken, der er vejet af. Se de kendte størrelser på tavlen." }],
                hint: ["Se de kendte størrelser på tavlen. Hvilke har NaOH i parentesen?", "Volumenet er aflæst på buretten.", "Koncentrationen står på buretten, og volumenet er aflæst."],
                slut: "Koncentrationen og volumenet er kendt. Formlen skal bruge dem begge." },
              tavleTrin("nb", "Volumenet blev regnet om til liter, før det blev ganget med koncentrationen."),
              { type: "valg", spm: "Hvad er forholdet mellem CH₃COOH og OH⁻ i reaktionsskemaet?", til: "nsF", fastOrden: true, regnFelt: FELTER.ns,
                start: function (s) { s.visNavn("ns"); },
                svar: [{ t: "1 : 1", ok: true },
                       { t: "1 : 2", forkl: "Der står 1 foran både CH₃COOH og OH⁻ i reaktionsskemaet." },
                       { t: "2 : 1", forkl: "Der står 1 foran både CH₃COOH og OH⁻ i reaktionsskemaet." }],
                hint: ["Se på reaktionsskemaet øverst på tavlen.", "Tallet foran et stof er 1, når der ikke står noget.", "Én OH⁻ reagerer med én CH₃COOH."],
                slut: function (s) { return "Forholdet er 1 : 1, så *n*(CH₃COOH) = *n*(NaOH) = " + b3(s.f.nb) + " mol."; } },
              tavleTrin("ms", "Massen er stofmængden ganget med molarmassen for eddikesyre."),
              tavleTrin("pct", function (s) { return "Husholdningseddiken indeholder " + NK.tal2(s.f.pct) + " % eddikesyre. Det passer godt med de 5 %, der står på flasken."; })
          ],
          faerdig: function (s) { s.heleTavlen(); } },

        { id: "egen", navn: "Din egen titrering",
          tal: [{ egen: true }, { m: 1.95, c: 0.100, V: 14.65 }, { m: 2.10, c: 0.105, V: 16.15 }],
          regn: { indl: formaal, spm: vej, trinvis: true, felter: regnFelter(), slut: egenSlut },
          trin: kortTrin(egenSlut),
          faerdig: function (s) { s.heleTavlen(); } },

        { id: "aeble", navn: "Æblecidereddike",
          tal: [{ m: 5.00, c: 0.200, V: 20.8 }, { m: 5.00, c: 0.200, V: 19.5 }, { m: 3.00, c: 0.100, V: 24.6 }],
          regn: { indl: formaal, spm: vej, trinvis: true, felter: regnFelter(),
                  slut: function (s) { var p = s.f.pct; return "Æblecidereddiken indeholder " + NK.tal2(p) + " % eddikesyre. " + (Math.abs(p - 5) <= 0.25 ? "Det passer med de 5 %, der står på flasken." : "Det passer ikke helt med de 5 %, der står på flasken."); } },
          trin: kortTrin(function (s) { var p = s.f.pct; return "Æblecidereddiken indeholder " + NK.tal2(p) + " % eddikesyre. " + (Math.abs(p - 5) <= 0.25 ? "Det passer med de 5 %, der står på flasken." : "Det passer ikke helt med de 5 %, der står på flasken."); }),
          faerdig: function (s) { s.heleTavlen(); } }
    ];

    /* =====================================================================
       FANE 3: SAMMENLIGNING AF FORSØG (to kolber; forsøg og begreb: hvad betyder noget for resultatet?)
       Bogens tabel: ekstra vand (det samme, den samme), spild (for lille, for
       lav) og overtitrering (for stort, for høj). Fra gen 2: halvt saa meget
       eddike. Udfordringen (R29): den forkerte flaske, hvor eleven regner med
       0,100 M, men buretten indeholdt 0,200 M. Nye fagord: overtitrering og
       fejlkilde. 8 spørgsmål.
       ===================================================================== */
    var FORBRUG = ["Større", "Det samme", "Mindre"];
    var PROCENT = ["For høj", "Den samme", "For lav"];
    function valg3(navne, rigtig, forkl) {
        return navne.map(function (t, i) { return i === rigtig ? { t: t, ok: true } : { t: t, forkl: forkl[i] }; });
    }
    function aendrTrin(o) {
        return { type: "handling", spm: o.spm, el: o.el, boble: o.boble || "Klik",
                 maal: function (s) { return s.vis.aendret && !s.iGang(); },
                 goer: function (s) { s.aendringStraks(); },
                 hint: o.hint, svarTekst: o.svarTekst };
    }
    function titrerTrin(spm, hint) {
        return { type: "handling", spm: spm || "Titrer kolbe B. Klik på hanen.", el: "haneB", boble: "Klik",
                 maal: function (s) { return s.titreretB(); },
                 goer: function (s) { s.titrerStraks(); },
                 seIgen: function (s) { s.seIgen(); },
                 hint: hint || ["Hanen sidder forneden på burette B.", "Buretten titrerer kolbe B til omslaget.", "Klik på hanen ved kolbe B."],
                 svarTekst: "Kolbe B er titreret." };
    }
    function forbrugTrin(rigtig, forkl, slut, spm) {
        return { type: "valg", spm: spm || "Hvordan blev forbruget for kolbe B i forhold til kolbe A?", til: "forbrugB", fastOrden: true,
                 start: function (s) { s.saetVis({ forbrugB: "?", pctB: "" }); },
                 svar: valg3(FORBRUG, rigtig, forkl),
                 hint: ["Se på burette B. Den stiplede linje viser, hvor kolbe A stoppede.", "Står menisken i B over eller under linjen?", "Forbruget afhænger af, hvor meget eddikesyre der er i kolben."],
                 efter: function (s) { s.saetVis({ forbrugB: "ok" }); }, slut: slut };
    }
    function procentTrin(rigtig, forkl, slut, spm) {
        return { type: "valg", spm: spm || "Hvordan bliver masseprocenten af eddikesyre for kolbe B?", til: "pctB", fastOrden: true,
                 start: function (s) { s.saetVis({ forbrugB: "ok", pctB: "?" }); },
                 svar: valg3(PROCENT, rigtig, forkl),
                 hint: ["Masseprocenten regnes ud fra forbruget og eddikens masse.", "Et for stort forbrug giver en for høj masseprocent.", "Se på forbruget, og se på, hvilken masse eddike der deles med."],
                 efter: function (s) { s.saetVis({ pctB: "ok" }); }, slut: slut };
    }
    function faerdigKolber(s) { s.titrerStraks(); s.saetVis({ forbrugB: "ok", pctB: "ok" }); }

    D.KOLBER = [
        { id: "vand", navn: "Mere vand", B: { vand: 60, skilt: "60 mL vand", aFoerst: true },
          trin: [
              { type: "handling", spm: "De to kolber er ens. Titrer kolbe A. Klik på hanen.", el: "haneA", boble: "Klik",
                maal: function (s) { return s.titreretA(); },
                goer: function (s) { s.titrerAStraks(); },
                hint: ["Hanen sidder forneden på burette A.", "Buretten titrerer kolbe A til omslaget.", "Klik på hanen ved kolbe A."],
                svarTekst: "Kolbe A er titreret. Forbruget og masseprocenten står i tabellen." },
              aendrTrin({ spm: "Lav én ting om ved kolbe B. Hæld 40 mL vand mere i den.", el: "flaske",
                          hint: ["Sprøjteflasken med vand står ved siden af kolbe B.", "Vandet skal i kolbe B, ikke i kolbe A.", "Klik på sprøjteflasken."], svarTekst: "Der kommer 40 mL vand mere i kolbe B." }),
              titrerTrin(),
              forbrugTrin(1, ["Vandet indeholder ingen eddikesyre, og NaOH reagerer kun med syren.", "", "Syren bliver mere fortyndet, men antallet af eddikesyremolekyler er det samme."],
                          "Vandet ændrer koncentrationen af eddikesyre i kolben, men ikke antallet af eddikesyremolekyler. Derfor skal der det samme antal hydroxidioner til."),
              procentTrin(1, ["Forbruget er det samme, og der regnes med den samme masse eddike.", "", "Forbruget er det samme, og der regnes med den samme masse eddike."],
                          "Masseprocenten bliver den samme. Ekstra vand i kolben ændrer ikke resultatet.")
          ], faerdig: faerdigKolber },

        { id: "halv", navn: "Halvt så meget eddike", B: { tom: true, m: 1.00, skilt: "1,00 g eddike", skiltFoer: "kun vand", regning: true },
          trin: [
              aendrTrin({ spm: "Hæld 1,00 g husholdningseddike i kolbe B.", el: "eddike",
                          hint: ["Eddikeflasken står ved siden af kolbe B.", "Kolbe B indeholder kun vand og phenolphthalein.", "Klik på eddikeflasken."], svarTekst: "Der kommer 1,00 g eddike i kolbe B." }),
              titrerTrin(),
              forbrugTrin(2, ["Halvt så meget eddike indeholder halvt så mange eddikesyremolekyler.", "NaOH reagerer med eddikesyren, og der er kun halvt så meget af den i kolbe B.", ""],
                          "Forbruget blev halvt så stort. Halvt så meget eddike indeholder halvt så mange eddikesyremolekyler."),
              procentTrin(1, ["Massen af eddikesyre er halvt så stor, og eddiken vejer også halvt så meget. Brøken ændrer sig ikke.", "", "Massen af eddikesyre er halvt så stor, men der deles også med en halvt så stor masse eddike."],
                          "Masseprocenten bliver den samme. Det er den samme eddike, og halvt så meget syre deles med en halvt så stor masse.")
          ], faerdig: faerdigKolber },

        { id: "spild", navn: "Spildt eddike", B: { tom: true, m: 2.00, spild: 0.15, skilt: "noget eddike spildt", skiltFoer: "kun vand" },
          trin: [
              aendrTrin({ spm: "Hæld 2,00 g husholdningseddike i kolbe B, og spild lidt af den.", el: "eddike",
                          hint: ["Eddikeflasken står ved siden af kolbe B.", "Eddiken er vejet af, før den hældes i kolben.", "Klik på eddikeflasken."], svarTekst: "Eddiken hældes i kolbe B, og lidt af den løber ved siden af." }),
              titrerTrin(),
              forbrugTrin(2, ["Det spildte kom aldrig i kolben, så der er færre eddikesyremolekyler at titrere.", "Der kom mindre eddikesyre i kolbe B end i kolbe A.", ""],
                          "Forbruget blev for lille. Der er mindre eddikesyre i kolben, end der regnes med."),
              procentTrin(2, ["Forbruget er for lille, og der deles stadig med 2,00 g.", "Der deles med 2,00 g, men der kom mindre end 2,00 g eddike i kolben.", ""],
                          "Masseprocenten bliver for lav. Forbruget er for lille, men der deles stadig med 2,00 g.")
          ], faerdig: faerdigKolber },

        { id: "over", navn: "Overtitrering", B: { forbi: 0.50, skilt: "titreret for længe" },
          trin: [
              titrerTrin("Titrer kolbe B, og luk hanen for sent.", ["Hanen sidder forneden på burette B.", "Buretten titrerer kolbe B forbi omslaget.", "Klik på hanen ved kolbe B."]),
              forbrugTrin(0, ["", "Kolbe B er mørk lyserød. Der er løbet mere natriumhydroxid ned, end der skulle til.", "Se på luppen: Menisken i burette B står under den stiplede linje. Tallene bliver større nedad."],
                          "Forbruget blev for stort. Der er tilsat mere natriumhydroxid, end der skulle til."),
              procentTrin(0, ["", "Et for stort forbrug giver en for stor stofmængde natriumhydroxid.", "Forbruget er for stort, og så bliver resultatet også for stort."],
                          "Masseprocenten bliver for høj. Et for stort forbrug giver for meget eddikesyre i beregningen.")
          ], faerdig: faerdigKolber },

        { id: "flaske", navn: "Den forkerte flaske", frivillig: true, knap: "Udfordring →", B: { c: 0.200, cTror: 0.100, skilt: "0,200 M i buretten" },
          trin: [
              titrerTrin("Buretten ved kolbe B indeholder 0,200 M NaOH. Titrer kolbe B.", ["Hanen sidder forneden på burette B.", "Se på skiltet på burette B.", "Klik på hanen ved kolbe B."]),
              forbrugTrin(2, ["Hver mL indeholder dobbelt så mange OH⁻, så der skal færre mL til den samme mængde syre.", "Syren er den samme, men hver mL indeholder dobbelt så mange OH⁻.", ""],
                          "Forbruget blev halvt så stort. Hver mL indeholder dobbelt så mange OH⁻."),
              procentTrin(2, ["Der regnes med 0,100 M, men der var dobbelt så mange OH⁻ i hver mL.", "Forbruget er halvt så stort, og der regnes med den forkerte koncentration.", ""],
                          "Masseprocenten bliver halvt så stor, fordi der regnes med 0,100 M.",
                          "Der regnes med 0,100 M. Hvordan bliver masseprocenten for kolbe B?")
          ], faerdig: faerdigKolber }
    ];

    /* =====================================================================
       FANE 4: HIGHSCORE (R26): Titrer paa tid. Én eddike ad gangen, 1,70-2,50 g
       med ca. 5 % eddikesyre (Niels 19. dec. 2026: ti i traek er "for voldsomt"). Skyderen ved hanen, knappen 1 dråbe og et klik paa
       kolben ved omslaget, som paa fane 1's fri leg.
       ===================================================================== */
    D.SPIL_OPG = [
        { id: "spil", navn: "Titrer på tid", spil: true,
          trin: [
              { type: "spil", start: function (s) { s.spilKlar(); },
                spil: { liste: "titrering_eddike", titel: "Titrer på tid", runder: 1, bonusTid: 40, ur: "scene", linje: "Ca. 5 % eddikesyre i husholdningseddiken",
                        /* Niels 24. dec. 2026: 590 point for omslaget paa draaben (saa det bedste holder sig under 1000), 100 mindre pr. draabe, forbruget afviger (for lidt eller
                           for meget), op til 400 for fart (10 pr. sekund) og 105 % af det, én mL koster i tid med helt aaben hane, for hver
                           mL frem til omslaget. En stor titrering er altsaa en anelse bedre end en lille. */
                        point: function (s, t) {
                            var mL = Math.min(s.t.vUd(), s.t.vOmslag), prmL = 1.05 * 400 / 40 / s.t.fart;
                            return Math.min(1000, Math.round(590 - 100 * s.afvig() + 400 * Math.max(0, 1 - t / 40) + prmL * mL));
                        },
                        regel: "Husholdningseddiken indeholder ca. 5 % eddikesyre, og massen står under kolben. Regn selv ud, hvornår omslaget kommer. Fart giver point, og hver dråbe ved siden af omslaget koster point.",
                        ros: function (s) { return s.afvig() ? "Tæt på" : ""; },
                        tillad: ["skyder", "hane", "draabe", "kolbe"],
                        ny: function (s, nr) { s.spilNy(nr); },
                        spm: function () { return "Titrer husholdningseddiken. Klik på kolben ved omslaget."; } } }
          ],
          faerdig: function (s) { s.spilKlar(); } }
    ];

    D.TIT_FRI = {
        pause: "Titrer selv en ny husholdningseddike. Træk skyderen ved hanen mod højre. Dryp til sidst, og luk hanen, så snart kolben bliver svagt lyserød.",
        alle: "Du har klaret alle 4 opgaver. Titrer selv en ny husholdningseddike. Træk skyderen ved hanen, dryp til sidst, og luk hanen ved omslaget."
    };
    D.FRI_AFLAES = "Hanen er lukket ved omslaget. Aflæs forbruget i luppen, og beregn masseprocenten på fane 2.";
    D.FRI_FOR_LANGT = "Kolben er mørk lyserød. Forbruget er for stort, og masseprocenten bliver for høj. Start forfra giver en ny husholdningseddike.";
    /* Paaskeaegget fra gen 2 (det var Kemichaels replik) */
    D.BEM_TOM = "Du har tømt hele buretten ned i kolben. Eddikesyren var brugt op for længe siden.";

    NK.Data = D;
}());
