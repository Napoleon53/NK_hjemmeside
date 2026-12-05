/* =====================================================================
   data_konj.js - opgaverne paa fane 3 Konjugeringen
   (B5.1 "Hvorfor er farvestoffer farvede?", T7.1 og opgave B5.1.11)

   Runde T28 (5. dec. 2026). Opgave 1 er trinvis og begynder med et klik:
   konjugerede eller ej (buta-1,3-dien og penta-1,4-dien). Opgave 2 er
   bogens figur konjugering: kaeden goeres laengere, og pilen paa bjaelken
   glider fra 217 nm til 413 nm (gul) og 470 nm (orange). Opgave 3 er
   lycopen og dibrom fra opgave B5.1.11 og blegningen i T7.3.

   Runde T28b (5. dec. 2026): farvecirklen kommer frem under glasset, naar
   opgave 2 spoerger om lyset (sim.cirkelVis), og lycopens spoergsmaal siger
   "de 2 dobbeltbindinger, der ikke er konjugerede med resten" (Niels).

   Scenen staar i sim_mol.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var GUL = "rgba(242, 197, 61, 0.75)", GRAA = "rgba(120, 128, 140, 0.35)";

    D.KONJ_OPG = [
        /* ----- 1. Konjugerede eller ej (T7.1) -------------------------------------------------- */
        { id: "konjugeret", navn: "Konjugeret",
          trin: [
              { type: "handling", erSvar: true, spm: "Klik på enkeltbindingen mellem de to dobbeltbindinger i buta-1,3-dien.", el: "mol0", boble: "Klik",
                start: function (s) {
                    s.regel = function (s2, h) {
                        if (h.mi !== 0) return "Det er penta-1,4-dien. Klik på buta-1,3-dien øverst.";
                        if (h.bi === undefined) return "Klik på en binding.";
                        if (s2.mols[0].m.bindinger[h.bi].o === 2) return "Det er en dobbeltbinding. Klik på stregen mellem de to dobbeltbindinger.";
                        s2.mols[0].gule[h.bi] = GUL;
                        s2.mols[0].stribe = true;
                        s2.ok.enkelt = true;
                        return "ok";
                    };
                },
                maal: function (s) { return !!s.ok.enkelt; },
                goer: function (s) { s.mols[0].gule[1] = GUL; s.mols[0].stribe = true; s.ok.enkelt = true; },
                hint: ["Dobbeltbindingerne er tegnet med to streger.", "Mellem de to dobbeltbindinger er der én streg.", "Klik på stregen i midten af buta-1,3-dien."],
                svarTekst: "Der er én enkeltbinding mellem dobbeltbindingerne.",
                slut: "Der er præcis én enkeltbinding mellem dobbeltbindingerne, så de er konjugerede. Den grønne stribe viser, hvor elektronerne kan bevæge sig." },
              { type: "valg", spm: "Hvor mange enkeltbindinger er der mellem de to dobbeltbindinger i penta-1,4-dien?", fastOrden: true,
                start: function (s) { s.regel = null; },
                svar: [{ t: "Ingen", forkl: "Dobbeltbindingerne sidder ikke ved siden af hinanden. Tæl stregerne mellem dem." },
                       { t: "Én", forkl: "Carbonatomet i midten har to enkeltbindinger. Tæl stregerne mellem dobbeltbindingerne." },
                       { t: "To", ok: true }],
                hint: ["Dobbeltbindingerne sidder i hver sin ende af penta-1,4-dien.", "Tæl de enkelte streger mellem dobbeltbindingerne.", "Carbonatomet i midten har en enkeltbinding på hver side."],
                efter: function (s) { s.mols[1].gule[1] = GUL; s.mols[1].gule[2] = GUL; },
                slut: "Der er to enkeltbindinger mellem dobbeltbindingerne i penta-1,4-dien." },
              { type: "valg", spm: "Hvilket af de to stoffer har konjugerede dobbeltbindinger?",
                start: function (s) { s.status = ["?", "?"]; },
                svar: [{ t: "Buta-1,3-dien", ok: true },
                       { t: "Penta-1,4-dien", forkl: "I penta-1,4-dien er der to enkeltbindinger mellem dobbeltbindingerne." },
                       { t: "Begge stoffer", forkl: "Kun det ene stof har præcis én enkeltbinding mellem dobbeltbindingerne." }],
                hint: ["To dobbeltbindinger er konjugerede, når der er præcis én enkeltbinding imellem dem.", "Buta-1,3-dien har én enkeltbinding mellem dobbeltbindingerne.", "Penta-1,4-dien har to enkeltbindinger mellem dobbeltbindingerne."],
                efter: function (s) { s.status = ["konjugerede", "ikke konjugerede"]; },
                slut: "Dobbeltbindinger er kun konjugerede, når der er præcis én enkeltbinding imellem dem." }
          ],
          faerdig: function (s) { s.mols[0].gule[1] = GUL; s.mols[0].stribe = true; s.mols[1].gule[1] = GUL; s.mols[1].gule[2] = GUL; s.status = ["konjugerede", "ikke konjugerede"]; } },

        /* ----- 2. Længere kæde (bogens figur konjugering) ------------------------------------ */
        { id: "kaede", navn: "Længere kæde",
          trin: [
              { type: "handling", spm: "Klik på +, og giv kæden én konjugeret dobbeltbinding mere.", el: "plus", boble: "Klik",
                start: function (s) { s.pm = true; s.visBar(); s.glasVis = true; },
                maal: function (s) { return s.n >= 3; },
                goer: function (s) { s.plus(); },
                hint: ["Knappen + står under kæden.", "Knappen + har en gul ramme.", "Klik på +."],
                svarTekst: "Kæden har fået én dobbeltbinding mere." },
              { type: "valg", spm: "Hvad skete der med bølgelængden, da kæden blev længere?",
                svar: [{ t: "Den blev længere", ok: true },
                       { t: "Den blev kortere", forkl: "Pilen på bjælken flyttede mod højre fra 217 nm til 258 nm. Til højre er bølgelængden længere." },
                       { t: "Den blev den samme", forkl: "Pilen på bjælken flyttede fra 217 nm til 258 nm." }],
                hint: ["Se på pilen på bjælken under kæden.", "Den svage pil viser, hvor kæden absorberede før.", "Bølgelængden er længere mod højre på bjælken."],
                slut: "Bølgelængden steg fra 217 nm til 258 nm. Jo længere rækken er, jo længere bølgelængde absorberer kæden." },
              { type: "handling", spm: "Gør kæden længere med +, til stoffet i bægerglasset får farve.", el: "plus", tillad: ["plus", "minus"], boble: "Klik",
                maal: function (s) { return s.navn() !== "farveløs"; },
                goer: function (s) { s.bar.foer = s.bar.l; s.saetKaede(8); },
                hint: ["Stoffet får farve, når kæden absorberer synligt lys.", "Synligt lys begynder ved 400 nm på bjælken.", "Klik på +, til pilen er inde i det synlige lys."],
                svarTekst: "Stoffet har fået farve." },
              { type: "valg", spm: "Hvilket lys absorberer kæden med 8 konjugerede dobbeltbindinger?",
                start: function (s) { s.cirkelVis = true; s.cirkelSvar = false; },
                efter: function (s) { s.visCirkelSvar(); },
                svar: [{ t: "Violet lys", ok: true },
                       { t: "Ultraviolet lys", forkl: "Pilen står lige til højre for 400 nm. Det er synligt lys." },
                       { t: "Gult lys", forkl: "Det gule lys slipper igennem stoffet. Se på farven under pilen på bjælken." }],
                hint: ["Pilen på bjælken viser, hvor kæden absorberer mest.", "Pilen står ved 413 nm.", "Lys lige over 400 nm er violet."],
                slut: "Kæden absorberer violet lys ved 413 nm. Derfor er stoffet gult." },
              { type: "valg", spm: "Hvilken farve har kæden med 11 konjugerede dobbeltbindinger?",
                start: function (s) { s.pm = false; s.bar.foer = s.lmax(); s.saetKaede(11); s.glasSpm = true; s.cirkelVis = true; s.cirkelSvar = false; },
                svar: [{ t: "Orange", ok: true },
                       { t: "Gul", forkl: "Kæden med 8 er gul. Med 11 ligger toppen ved 470 nm i det blå lys." },
                       { t: "Blå", forkl: "Kæden absorberer blåt lys. Vi ser komplementærfarven til blå." }],
                hint: ["Pilen på bjælken står ved 470 nm.", "Lys ved 470 nm er blåt.", "Vi ser farven lige over for blå i farvecirklen."],
                til: "farve", flyvTekst: "orange", efter: function (s) { s.glasSpm = false; s.visCirkelSvar(); },
                slut: "Kæden absorberer blåt lys ved 470 nm og er orange. Lycopen i tomater har også 11 konjugerede dobbeltbindinger." }
          ],
          faerdig: function (s) { s.visBar(); s.saetKaede(11, true); s.bar.l = s.lmax(); s.glasVis = true; s.cirkelVis = s.cirkelSvar = true; } },

        /* ----- 3. Lycopen og dibrom (opgave B5.1.11) ----------------------------------------- */
        { id: "lycopen", navn: "Lycopen og dibrom",
          trin: [
              { type: "handling", erSvar: true, spm: "Lycopen har 13 dobbeltbindinger. Klik på de 2 dobbeltbindinger, der ikke er konjugerede med resten.", el: "mol0", boble: "Klik",
                start: function (s) {
                    s.glasVis = true;
                    s.regel = function (s2, h) {
                        var mo = s2.mols[0];
                        if (h.bi === undefined) return "Klik på en binding.";
                        if (mo.m.bindinger[h.bi].o !== 2) return "Det er en enkeltbinding. Klik på en dobbeltbinding, der ikke er konjugeret.";
                        if (s2.isolerede(0).indexOf(h.bi) < 0) return "Den dobbeltbinding har præcis én enkeltbinding til den næste dobbeltbinding. Den er konjugeret.";
                        mo.graa[h.bi] = GRAA;
                        if (Object.keys(mo.graa).length >= 2) mo.stribe = true;
                        return "ok";
                    };
                },
                maal: function (s) { return Object.keys(s.mols[0].graa).length >= 2; },
                goer: function (s) { s.isolerede(0).forEach(function (bi) { s.mols[0].graa[bi] = GRAA; }); s.mols[0].stribe = true; },
                hint: ["To dobbeltbindinger er konjugerede, når der er præcis én enkeltbinding imellem dem.", "Se på enderne af lycopen.", "Dobbeltbindingerne yderst i hver ende har flere enkeltbindinger til den næste."],
                svarTekst: "De to dobbeltbindinger i enderne er ikke konjugerede.",
                slut: "De to dobbeltbindinger i enderne har flere enkeltbindinger til den næste dobbeltbinding. De andre er konjugerede." },
              { type: "felt", spm: "Tæl dobbeltbindingerne i den grønne stribe. Hvor mange konjugerede dobbeltbindinger har lycopen?",
                pre: "", enhed: "dobbeltbindinger", facit: 11, tol: 0.001,
                start: function (s) { s.regel = null; s.antal = "?"; },
                fejl: function (v) {
                    if (Math.abs(v - 13) < 1e-9) return "To af de 13 dobbeltbindinger er ikke konjugerede. Tæl kun dem i den grønne stribe.";
                    if (Math.abs(v - 2) < 1e-9) return "2 er de dobbeltbindinger, der ikke er konjugerede. Tæl dem i den grønne stribe.";
                    return "";
                },
                forkert: "Tæl de dobbelte streger i den grønne stribe.",
                hint: ["En dobbeltbinding er tegnet med to streger.", "Tæl kun dobbeltbindingerne i den grønne stribe.", "Lycopen har 13 dobbeltbindinger, og de to grå er ikke konjugerede."],
                til: "antal", efter: function (s) { s.antal = "11 konjugerede dobbeltbindinger"; },
                slut: "Lycopen har 11 konjugerede dobbeltbindinger ligesom kæden med 11 på opgave 2." },
              { type: "handling", erSvar: true, spm: "Addér dibrom til dobbeltbindinger i den grønne stribe, til lycopen er farveløst.", el: "mol0", boble: "Klik på en dobbeltbinding",
                start: function (s) {
                    s.antal = null;
                    s.visBar();
                    s.regel = function (s2, h) {
                        var mo = s2.mols[0];
                        if (h.bi === undefined) return h.ai !== undefined ? "Der er allerede adderet dibrom til den binding." : "Klik på en dobbeltbinding.";
                        var b = mo.m.bindinger[h.bi];
                        if (b.br) return "Der er allerede adderet dibrom til den binding.";
                        if (b.o !== 2) return "Dibrom adderes kun til dobbeltbindinger. Klik på en dobbeltbinding.";
                        s2.brom(0, h.bi);
                        return "ok";
                    };
                },
                maal: function (s) { return s.navn() === "farveløs"; },
                goer: function (s) { var r = s.raekke(0); s.brom(0, r[Math.floor(r.length / 2)]); },
                hint: ["Dibrom adderes til en dobbeltbinding, som bliver til en enkeltbinding.", "En dobbeltbinding midt i rækken deler rækken i to.", "Klik på en dobbeltbinding midt i den grønne stribe."],
                svarTekst: "Lycopen er farveløst.",
                slut: function (s) { return "Den længste konjugerede række har nu " + s.laengst(0) + " dobbeltbindinger. Den absorberer kun ultraviolet lys."; } },
              { type: "valg", spm: "Hvorfor er lycopen farveløst efter additionen af dibrom?",
                start: function (s) { s.regel = null; },
                svar: [{ t: "Rækkerne er for korte", ok: true },
                       { t: "Lycopen er forsvundet", forkl: "Molekylet er der stadig. Kun nogle dobbeltbindinger er blevet til enkeltbindinger." },
                       { t: "Dibrom er farveløst", forkl: "Bromvand er gult. Lycopen mister farven, fordi den konjugerede række bliver delt." }],
                hint: ["Se på de grønne striber i lycopen.", "Dobbeltbindingen med dibrom er blevet til en enkeltbinding.", "Korte rækker absorberer ultraviolet lys."],
                slut: "De korte rækker absorberer kun ultraviolet lys. Derfor bliver tomatsaft med bromvand til sidst næsten farveløs." }
          ],
          faerdig: function (s) {
              s.glasVis = true;
              s.isolerede(0).forEach(function (bi) { s.mols[0].graa[bi] = GRAA; });
              s.mols[0].stribe = true;
              s.visBar();
              var r = s.raekke(0);
              s.brom(0, r[Math.floor(r.length / 2)]);
              s.koe.spring();
          } }
    ];
}());
