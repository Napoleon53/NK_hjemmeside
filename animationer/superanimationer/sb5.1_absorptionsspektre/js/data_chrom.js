/* =====================================================================
   data_chrom.js - opgaverne paa fane 4 Chromoforen (B5.1 og T7.2)

   Runde T28 (5. dec. 2026). Eleven finder de chromofore grupper
   (benzenringe og grupper med en dobbeltbinding som C=C, C=O og N=N), som
   tilsammen er det konjugerede system, og finder farven paa bjaelken.
   Stilben er trinvis, smoergult viser azogruppen og hjaelpegruppen (T7.2),
   indigo er i ét stykke. Til sidst to udfordringer (R29): β-caroten, hvor
   en elev har glemt dobbeltbindingerne i ringene, og E129, hvor eleven
   finder sulfonatgruppen og familien. Tallene for toppene staar i D.CH.

   Runde T28b (5. dec. 2026): farvecirklen kommer frem under glasset ved
   spoergsmaalet om farven (sim.cirkelVis). E129's spoergsmaal bruger bogens
   saetning fra T7.2 ("Den ændrer næsten ikke farven, men dens ladning gør
   farvestoffet opløseligt i vand"), saa OH ikke ogsaa er et svar (Niels:
   "man kunne godt tro at man skulle trykke på den polære OH-gruppe").

   Scenen staar i sim_mol.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var GUL = "rgba(242, 197, 61, 0.75)", VALGT = "rgba(52, 168, 98, 0.55)";

    /* Klik paa de chromofore grupper (benzenringe og dobbeltbindinger) */
    function grupper(navn, enkelt, slut) {
        return { type: "handling", erSvar: true, spm: "Klik på de chromofore grupper i " + navn + ".", el: "mol0", boble: "Klik",
            start: function (s) {
                s.glasVis = true;
                s.glasSpm = true;
                s.regel = function (s2, h) {
                    if (h.bi === undefined) return "Klik på en binding i " + navn + ".";
                    var gi = s2.gruppeAf(0, h.bi);
                    if (gi < 0) return enkelt;
                    if (s2.mols[0].fundet[gi]) return "Den chromofore gruppe har du allerede fundet. Find de andre.";
                    s2.vaelgGruppe(0, gi);
                    return "ok";
                };
            },
            maal: function (s) { return s.antalFundet(0) >= s.mols[0].grupper.length; },
            goer: function (s) { s.alleGrupper(0); },
            hint: ["De chromofore grupper er benzenringe og grupper med en dobbeltbinding som C=C, C=O og N=N.", "Et klik på en binding i en benzenring giver hele ringen.", "Klik på hver benzenring og hver dobbeltbinding uden for ringene."],
            svarTekst: "Alle de chromofore grupper er fundet.", slut: slut };
    }

    /* Farven: pilen paa bjaelken og "?" ved glasset */
    function farve(navn, svar, hint, slut) {
        return { type: "valg", spm: "Hvilken farve har " + navn + "?",
            start: function (s) { s.regel = null; s.visBar(); s.glasVis = true; s.glasSpm = true; s.cirkelVis = true; s.cirkelSvar = false; },
            svar: svar, hint: hint, til: "farve", flyvTekst: function (s) { return s.navn() === "farveløs" ? "farveløs" : "ser " + s.navn() + " ud"; },
            efter: function (s) { s.glasSpm = false; s.visCirkelSvar(); }, slut: slut };
    }

    D.CHROM_OPG = [
        /* ----- 1. Stilben: to benzenringe og C=C ------------------------------------------------ */
        { id: "stilben", navn: "Stilben",
          trin: [
              grupper("stilben", "Det er en enkeltbinding mellem to chromofore grupper. Klik på en benzenring eller på C=C.",
                  "De to benzenringe og C=C er chromofore grupper. Sammen danner de ét konjugeret system."),
              { type: "valg", spm: "Hvor mange konjugerede dobbeltbindinger har stilben?", fastOrden: true,
                start: function (s) { s.regel = null; s.antal = "?"; },
                svar: [{ t: "3", forkl: "Hver benzenring har tre dobbeltbindinger. Tæl begge ringe og C=C i midten." },
                       { t: "6", forkl: "Tæl også C=C mellem de to benzenringe." },
                       { t: "7", ok: true }],
                hint: ["Alle de grønne dobbeltbindinger hører til samme konjugerede system.", "Hver benzenring har tre dobbeltbindinger.", "Læg C=C i midten til de to ringes dobbeltbindinger."],
                til: "antal", flyvTekst: "7", efter: function (s) { s.antal = "7 konjugerede dobbeltbindinger"; },
                slut: "De to benzenringe og C=C har tilsammen 7 konjugerede dobbeltbindinger." },
              farve("stilben",
                  [{ t: "Farveløs", ok: true },
                   { t: "Gul", forkl: "Toppen ligger ved 295 nm i det ultraviolette lys. Stilben absorberer intet synligt lys." },
                   { t: "Violet", forkl: "Lys ved 295 nm er ultraviolet. Det kan øjet ikke se." }],
                  ["Pilen på bjælken viser, hvor stilben absorberer mest.", "295 nm ligger til venstre for 400 nm.", "Et stof, der kun absorberer ultraviolet lys, er farveløst."],
                  "Stilben absorberer ultraviolet lys ved 295 nm og er farveløst. 7 konjugerede dobbeltbindinger er ikke nok til farve.")
          ],
          faerdig: function (s) { s.alleGrupper(0); s.antal = "7 konjugerede dobbeltbindinger"; s.visBar(); s.glasVis = true; s.cirkelVis = s.cirkelSvar = true; } },

        /* ----- 2. Smørgult: azogruppen og en hjælpegruppe (T7.2) ------------------------------ */
        { id: "smoergult", navn: "Smørgult",
          trin: [
              { type: "valg", spm: "Hvilken chromofor gruppe sidder mellem ringene i smørgult?",
                start: function (s) { s.glasVis = true; s.glasSpm = true; },
                svar: [{ t: "N=N", ok: true },
                       { t: "C=C", forkl: "I stilben er det C=C. Se på bogstaverne mellem ringene i smørgult." },
                       { t: "C=O", forkl: "Smørgult har intet oxygenatom. Se på bogstaverne mellem ringene." }],
                hint: ["Se på bindingen mellem de to benzenringe.", "N står for nitrogen.", "Mellem ringene er der en dobbeltbinding mellem to nitrogenatomer."],
                efter: function (s) { s.alleGrupper(0); },
                slut: "Azogruppen N=N binder ringene sammen i ét konjugeret system. Smørgult er et azofarvestof." },
              { type: "handling", erSvar: true, spm: "Klik på hjælpegruppen i smørgult.", el: "mol0", boble: "Klik",
                start: function (s) {
                    s.regel = function (s2, h) {
                        var mo = s2.mols[0];
                        if (h.ai !== undefined) {
                            var l = mo.m.atomer[h.ai].lbl;
                            if (l === "N(CH₃)₂") { mo.atomer[h.ai] = "#e07b12"; s2.ok.hjaelp = true; return "ok"; }
                            if (l === "N") return "Det N sidder i azogruppen N=N, som er en chromofor gruppe. Hjælpegruppen sidder i enden af smørgult.";
                        }
                        return "Det er en del af det konjugerede system. Hjælpegruppen sidder i enden af smørgult.";
                    };
                },
                maal: function (s) { return !!s.ok.hjaelp; },
                goer: function (s) {
                    var mo = s.mols[0];
                    mo.m.atomer.forEach(function (a, i) { if (a.lbl === "N(CH₃)₂") mo.atomer[i] = "#e07b12"; });
                    s.ok.hjaelp = true;
                },
                hint: ["En hjælpegruppe er ikke selv en chromofor gruppe.", "En hjælpegruppe har et ledigt elektronpar.", "Hjælpegruppen sidder til højre i enden af smørgult."],
                svarTekst: "N(CH₃)₂ er hjælpegruppen.",
                slut: "N(CH₃)₂ har et ledigt elektronpar, der indgår i det konjugerede system og gør det større." },
              farve("smørgult",
                  [{ t: "Gul", ok: true },
                   { t: "Farveløs", forkl: "Toppen ligger ved 408 nm i det synlige lys. Smørgult absorberer violet lys." },
                   { t: "Blå", forkl: "En blå opløsning absorberer orange lys. Smørgult absorberer violet lys ved 408 nm." }],
                  ["Pilen på bjælken viser, hvor smørgult absorberer mest.", "Lys ved 408 nm er violet.", "Vi ser farven lige over for violet i farvecirklen."],
                  "Smørgult absorberer violet lys ved 408 nm og er gult. Det blev brugt til at farve smør, til man fandt ud af, at det giver kræft.")
          ],
          faerdig: function (s) {
              var mo = s.mols[0];
              s.alleGrupper(0);
              mo.m.atomer.forEach(function (a, i) { if (a.lbl === "N(CH₃)₂") mo.atomer[i] = "#e07b12"; });
              s.visBar(); s.glasVis = true; s.cirkelVis = s.cirkelSvar = true;
          } },

        /* ----- 3. Indigo i ét stykke ----------------------------------------------------------- */
        { id: "indigo", navn: "Indigo",
          trin: [
              grupper("indigo", "Det er en enkeltbinding. Klik på benzenringene og på dobbeltbindingerne.",
                  "De to benzenringe, C=C og de to C=O er chromofore grupper. Sammen danner de ét konjugeret system."),
              farve("indigo",
                  [{ t: "Blå", ok: true },
                   { t: "Orange", forkl: "Indigo absorberer orange lys ved 606 nm. Vi ser komplementærfarven til orange." },
                   { t: "Gul", forkl: "En gul opløsning absorberer violet og blåt lys. Indigo absorberer orange lys ved 606 nm." }],
                  ["Pilen på bjælken viser, hvor indigo absorberer mest.", "Lys ved 606 nm er orange.", "Vi ser farven lige over for orange i farvecirklen."],
                  "Indigo absorberer orange lys ved 606 nm og er blåt. Indigo farver cowboybukser blå.")
          ],
          faerdig: function (s) { s.alleGrupper(0); s.visBar(); s.glasVis = true; s.cirkelVis = s.cirkelSvar = true; } },

        /* ----- 4. Udfordring: β-caroten, en elev har glemt ringene (R29) ------------------------ */
        { id: "betacaroten", navn: "Udfordring", frivillig: true, knap: "Udfordring →",
          trin: [
              { type: "handling", erSvar: true, spm: "En elev har talt 9 konjugerede dobbeltbindinger i β-caroten. Klik på dem, eleven har glemt.", el: "mol0", boble: "Klik",
                start: function (s) {
                    var mo = s.mols[0];
                    mo.konj.systemer[0].dob.forEach(function (bi) { if (!mo.m.bindinger[bi].c) mo.gule[bi] = GUL; });
                    s.regel = function (s2, h) {
                        var m2 = s2.mols[0];
                        if (h.bi === undefined) return "Klik på en binding.";
                        var b = m2.m.bindinger[h.bi];
                        if (m2.gule[h.bi]) return "Den dobbeltbinding har eleven talt med. Find de dobbeltbindinger, der ikke er gule.";
                        if (b.o !== 2) return "Det er en enkeltbinding. Eleven har glemt to dobbeltbindinger.";
                        m2.valgt[h.bi] = VALGT;
                        if (Object.keys(m2.valgt).length >= 2) m2.stribe = true;
                        return "ok";
                    };
                },
                maal: function (s) { return Object.keys(s.mols[0].valgt).length >= 2; },
                goer: function (s) {
                    var mo = s.mols[0];
                    mo.konj.systemer[0].dob.forEach(function (bi) { if (mo.m.bindinger[bi].c) mo.valgt[bi] = VALGT; });
                    mo.stribe = true;
                },
                hint: ["De gule dobbeltbindinger har eleven talt med.", "Konjugerede dobbeltbindinger kan også sidde i en ring.", "Se på ringene i hver ende af β-caroten."],
                svarTekst: "Eleven har glemt dobbeltbindingerne i ringene.",
                slut: "Dobbeltbindingerne i ringene har præcis én enkeltbinding til kæden. Derfor er de også konjugerede." },
              { type: "felt", spm: "Hvor mange konjugerede dobbeltbindinger har β-caroten?",
                pre: "", enhed: "dobbeltbindinger", facit: 11, tol: 0.001,
                start: function (s) { s.regel = null; s.antal = "?"; },
                fejl: function (v) {
                    if (Math.abs(v - 9) < 1e-9) return "Eleven har glemt de to dobbeltbindinger i ringene.";
                    if (Math.abs(v - 2) < 1e-9) return "Tæl også de 9 gule dobbeltbindinger i kæden.";
                    return "";
                },
                forkert: "Læg de to dobbeltbindinger i ringene til elevens 9.",
                hint: ["Eleven har talt 9 dobbeltbindinger i kæden.", "Der er én dobbeltbinding i hver ring.", "Læg de to i ringene til de 9."],
                til: "antal", efter: function (s) { s.antal = "11 konjugerede dobbeltbindinger"; },
                slut: "β-caroten i gulerødder har 11 konjugerede dobbeltbindinger ligesom lycopen. To af dem sidder i ringene." }
          ],
          faerdig: function (s) {
              var mo = s.mols[0];
              mo.konj.systemer[0].dob.forEach(function (bi) { if (mo.m.bindinger[bi].c) mo.valgt[bi] = VALGT; else mo.gule[bi] = GUL; });
              mo.stribe = true;
              s.antal = "11 konjugerede dobbeltbindinger";
          } },

        /* ----- 5. Udfordring: E129, et farvestof, eleven ikke har set (R29) ----------------------- */
        { id: "e129", navn: "Udfordring", frivillig: true, knap: "Udfordring →",
          trin: [
              { type: "handling", erSvar: true, spm: "Klik på en gruppe i E129, der næsten ikke ændrer farven, men gør stoffet opløseligt i vand.", el: "mol0", boble: "Klik",
                start: function (s) {
                    s.glasVis = true;
                    s.regel = function (s2, h) {
                        var mo = s2.mols[0];
                        if (h.ai === undefined) return "Det er en del af E129's chromofor, og den bestemmer farven. Klik på en af grupperne med bogstaver.";
                        var l = mo.m.atomer[h.ai].lbl;
                        if (l === "SO₃⁻") { mo.atomer[h.ai] = "#1f5fa8"; s2.ok.so3 = true; return "ok"; }
                        if (l === "OH" || l === "OCH₃") return l + " er en hjælpegruppe. En hjælpegruppe ændrer farven.";
                        if (l === "N") return "Det N sidder i azogruppen N=N, som er en chromofor gruppe. Den bestemmer farven.";
                        return "Find en gruppe med en ladning.";
                    };
                },
                maal: function (s) { return !!s.ok.so3; },
                goer: function (s) {
                    var mo = s.mols[0];
                    mo.m.atomer.forEach(function (a, i) { if (a.lbl === "SO₃⁻") mo.atomer[i] = "#1f5fa8"; });
                    s.ok.so3 = true;
                },
                hint: ["OH og OCH₃ er hjælpegrupper, og de ændrer farven.", "En gruppe med en ladning gør et farvestof opløseligt i vand.", "Sulfonatgruppen SO₃⁻ har ladningen 1−."],
                svarTekst: "SO₃⁻ gør E129 opløseligt i vand.",
                slut: "Sulfonatgruppen SO₃⁻ ændrer næsten ikke farven, men ladningen gør E129 opløseligt i vand." },
              { type: "valg", spm: "Hvilken familie af farvestoffer hører E129 til?",
                start: function (s) { s.regel = null; },
                svar: [{ t: "Azofarvestoffer", ok: true },
                       { t: "Carotenoider", forkl: "Carotenoider er lange kæder af C=C uden N. E129 har azogruppen N=N." },
                       { t: "Indigo", forkl: "Indigo har C=O og NH på begge sider af en C=C. E129 har azogruppen N=N." }],
                hint: ["Find den chromofore gruppe mellem ringsystemerne.", "E129 har en N=N-gruppe.", "Farvestoffer med N=N kaldes azofarvestoffer."],
                efter: function (s) { s.mols[0].stribe = true; },
                slut: "E129 har azogruppen N=N mellem ringene og er et azofarvestof ligesom smørgult." }
          ],
          faerdig: function (s) {
              var mo = s.mols[0];
              s.glasVis = true;
              mo.m.atomer.forEach(function (a, i) { if (a.lbl === "SO₃⁻") mo.atomer[i] = "#1f5fa8"; });
              mo.stribe = true;
          } }
    ];
}());
