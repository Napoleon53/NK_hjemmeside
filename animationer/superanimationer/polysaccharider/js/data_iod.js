/* =====================================================================
   data_iod.js - opgaverne paa fane 3 Spyt og iod (gen 3, 19. dec. 2026)

   Forsoeg og begreb, den sidste faglige fane. Nye fagord: iodopløsning,
   triiodidion (I₃⁻), blaasort og gulbrun, amylase, hydrolyse og kostfibre
   (5 spoergsmaal). Gen 2's gaet er blevet til handling og saa spoergsmaal
   (R15). Udfordringen Tre hvide stoffer bruger iodproeven og bogens
   saetning om, at cellulose er uopløselig i vand (R29). Bonusopgaven Det
   hele samlet proever stoffet fra alle tre faner af (Niels 27. dec. 2026;
   den afloeste highscoren Hvilken binding?).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;

    function handling(spm, el, hvad, hint, svarTekst) {
        return { type: "handling", spm: spm, el: el, boble: "Klik",
            maal: function (s) { return s.klar(hvad); },
            goer: function (s) { s.goerAlt(hvad); },
            hint: hint, svarTekst: svarTekst };
    }
    function lys(hvad) { return function (s) { s.lys = hvad; }; }
    function sluk(s) { s.lys = null; }
    function visFig(fig) { return function (s) { s.bonus.vis(fig); }; }
    function visSvar(s) { s.bonus.svar = true; }
    /* Bonusopgaven: hvilken binding har den gule ring? */
    function binding(fig, svar, hint, slut) {
        return { type: "valg", spm: "Hvad hedder glykosidbindingen i den gule ring?", start: visFig(fig), svar: svar, hint: hint,
            fastOrden: true, til: "svar", flyvTekst: svar.filter(function (q) { return q.ok; })[0].t + "-glykosidbinding", efter: visSvar, slut: slut };
    }

    D.IOD_OPG = [
        { id: "iod", navn: "Iodprøven",
          trin: [
              handling("Dryp iodopløsning på kartoflen og på vattet.", "flaske", "iod",
                  ["Iodopløsningen er i den brune dråbeflaske.", "Dråbeflasken har en gul ramme.", "Klik på dråbeflasken."],
                  "Iodopløsningen er dryppet på kartoflen og vattet."),
              { type: "valg", spm: "Hvor ligger triiodidionerne, I₃⁻, i luppen over kartoflen?",
                start: lys("lup0"),
                svar: [{ t: "Inde i spiralen af amylose", ok: true },
                       { t: "Mellem lige kæder", forkl: "Kartoflen indeholder stivelse. Luppen over kartoflen viser en spiral." },
                       { t: "Ved enden af kæden", forkl: "Se på de lilla ioner midt i luppen. Tre af dem ligger på en række." }],
                hint: ["Triiodidionerne er de lilla kugler i luppen.", "Luppen over kartoflen viser amylose, som snor sig.", "Tre ioner ligger på en række midt i spiralen."],
                efter: sluk,
                slut: "Triiodidionerne lejrer sig i spiralen af amylose, og det giver den blåsorte farve." },
              { type: "valg", spm: "Vat er næsten ren cellulose. Hvorfor bliver vattet ikke blåsort?",
                start: lys("lup1"),
                svar: [{ t: "Cellulose har ingen spiral", ok: true },
                       { t: "Cellulose er ikke bygget af glucose", forkl: "Cellulose er også bygget af glucose. Se på formen af kæderne i luppen." },
                       { t: "Vat optager ikke iodopløsning", forkl: "Vattet blev gulbrunt af iodopløsningen. Se, hvor ionerne ligger i luppen." }],
                hint: ["Sammenlign de to lupper.", "Kæderne i cellulose er lige.", "Ionerne har ingen spiral at lægge sig i."],
                efter: sluk,
                slut: "Cellulose har lige kæder uden spiral, så vattet får iodopløsningens gulbrune farve." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        { id: "spyt", navn: "Spyt",
          trin: [
              handling("Tilsæt spyt til den kogte stivelse og til vattet.", "pipette", "spyt",
                  ["Spyt indeholder enzymet amylase.", "Pipetten med spyt har en gul ramme.", "Klik på pipetten."],
                  "Der er spyt i begge glas."),
              handling("Sæt glassene i vandbadet ved 37 °C.", "bad", "bad",
                  ["37 °C er kroppens temperatur.", "Vandbadet har en gul ramme.", "Klik på vandbadet."],
                  "Glassene har stået 10 minutter i vandbadet."),
              handling("Dryp iodopløsning i begge glas.", "flaske", "iod",
                  ["Iodopløsningen er i den brune dråbeflaske.", "Dråbeflasken har en gul ramme.", "Klik på dråbeflasken."],
                  "Iodopløsningen er dryppet i begge glas."),
              { type: "valg", spm: "Hvorfor blev den kogte stivelse ikke blåsort?",
                start: lys("lup0"),
                svar: [{ t: "Amylase spaltede amylosen", ok: true },
                       { t: "Spyttet fortyndede iodopløsningen", forkl: "Luppen viser, at spiralen er spaltet i små stykker. Uden spiral bliver farven ikke blåsort." },
                       { t: "Varmen ødelagde iodopløsningen", forkl: "Iodopløsningen kom først i efter vandbadet. Se på spiralen i luppen." }],
                hint: ["Se på luppen over den kogte stivelse.", "Spiralen er væk.", "Amylase har spaltet den i små stykker med to enheder."],
                efter: sluk,
                slut: "Amylase i spyttet har spaltet amylosen til maltose. Uden spiral bliver iodopløsningen ikke blåsort." },
              { type: "valg", spm: "Hvad hedder en spaltning af en glykosidbinding med vand?",
                svar: [{ t: "Hydrolyse", ok: true },
                       { t: "Kondensation", forkl: "Ved en kondensation fraspaltes vand. Her bruges vand til at spalte." },
                       { t: "Oxidation", forkl: "Der afgives ingen elektroner. Bindingen spaltes af vand." }],
                hint: ["Spaltningen er det modsatte af en kondensation.", "Hydro- betyder vand, og -lyse betyder spaltning.", "En glykosidbinding spaltet af vand er en hydrolyse."],
                slut: "Ved en hydrolyse spaltes en glykosidbinding af vand. Det er det modsatte af en kondensation." },
              { type: "valg", spm: "Hvorfor kunne amylase ikke spalte cellulosen i vattet?",
                start: lys("lup1"),
                svar: [{ t: "Amylase spalter kun α-bindinger", ok: true },
                       { t: "Cellulose har ingen glykosidbindinger", forkl: "Cellulose har β-1,4-glykosidbindinger mellem glucoseenhederne." },
                       { t: "Cellulose er ikke bygget af glucose", forkl: "Cellulose er også bygget af glucose. Forskellen er bindingerne mellem enhederne." }],
                hint: ["Stivelse og cellulose er begge bygget af glucose.", "Stivelse har α-bindinger, og cellulose har β-bindinger.", "Hvert enzym spalter kun én slags binding."],
                efter: sluk,
                slut: "Mennesket kan ikke spalte β-bindingerne. Cellulose passerer ufordøjet gennem tarmen som kostfibre." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- Udfordring (R29) --------------------------------------------------------------- */
        { id: "tre", navn: "Tre hvide stoffer", frivillig: true, knap: "Udfordring →",
          trin: [
              handling("Dryp iodopløsning i alle tre glas.", "flaske", "iod",
                  ["Iodopløsningen er i den brune dråbeflaske.", "Dråbeflasken har en gul ramme.", "Klik på dråbeflasken."],
                  "Iodopløsningen er dryppet i alle tre glas."),
              { type: "valg", spm: "Der er stivelse, cellulose og glucose i hver sit glas. Hvilket glas indeholder stivelse?", fastOrden: true,
                svar: [{ t: "Glas A", forkl: "Glas A blev gulbrunt. Stivelse giver en blåsort farve." },
                       { t: "Glas B", ok: true },
                       { t: "Glas C", forkl: "Glas C blev gulbrunt. Stivelse giver en blåsort farve." }],
                hint: ["Iodopløsning påviser stivelse.", "Stivelse giver en blåsort farve.", "Kun ét glas blev blåsort."],
                efter: function (s) { s.navne = ["", "stivelse", ""]; },
                slut: "Glas B blev blåsort, fordi stivelsen har en spiral af amylose." },
              { type: "valg", spm: "Hvilket glas indeholder cellulose?", fastOrden: true,
                svar: [{ t: "Glas A", forkl: "Stoffet i glas A er opløst i vandet. Cellulose er uopløselig i vand." },
                       { t: "Glas B", forkl: "Glas B blev blåsort. Det er stivelsen." },
                       { t: "Glas C", ok: true }],
                hint: ["Hverken glucose eller cellulose giver en blåsort farve.", "Se, om stoffet er opløst i vandet.", "Cellulose er fibre, der er uopløselige i vand."],
                efter: function (s) { s.navne = ["glucose", "stivelse", "cellulose"]; },
                slut: "Glucose er opløst i glas A. Cellulose ligger som uopløste fibre i glas C." }
          ],
          faerdig: function (s) { s.faerdig(2); } },

        /* ----- Bonusopgave: alt fra de tre faner (27. dec. 2026) -------------------------------- */
        { id: "samlet", navn: "Det hele samlet", frivillig: true, knap: "Bonusopgave →",
          trin: [
              binding("beta",
                  [{ t: "α-1,4", forkl: "Hver anden ring er vendt om, og oxygenatomerne sidder skiftevis over og under ringene. Det er ikke en α-binding." },
                   { t: "α-1,6", forkl: "Bindingen sidder mellem to ringe i samme kæde. Der er ingen forgrening." },
                   { t: "β-1,4", ok: true }],
                  ["Se, om hver anden ring er vendt om.", "Oxygenatomerne i bindingerne sidder skiftevis over og under ringene.", "Kæden er et stykke cellulose."],
                  "Bindingen går fra carbonatom 1 til carbonatom 4, og ringene er skiftevis vendt om som i cellulose."),
              binding("alfa",
                  [{ t: "α-1,4", ok: true },
                   { t: "α-1,6", forkl: "Den gule ring sidder inde i kæden og ikke ved forgreningen." },
                   { t: "β-1,4", forkl: "Ingen af ringene er vendt om, og oxygenatomet sidder under ringene." }],
                  ["Se, om den gule ring sidder i kæden eller ved forgreningen.", "Oxygenatomet peger ned fra carbonatom 1 som i α-glucose.", "Bindingen går til carbonatom 4 i den næste ring."],
                  "Bindingen går fra carbonatom 1 til carbonatom 4, og oxygenatomet peger ned som i α-glucose."),
              binding("gren",
                  [{ t: "α-1,4", forkl: "Den gule ring sidder ved forgreningen. Find det carbonatom, bindingen går til." },
                   { t: "α-1,6", ok: true },
                   { t: "β-1,4", forkl: "Den gule ring sidder ved forgreningen, og ingen af ringene er vendt om." }],
                  ["Den gule ring sidder ved forgreningen.", "Bindingen går fra carbonatom 1 til CH₂ i ringen under den.", "CH₂ er carbonatom 6."],
                  "Bindingen går fra carbonatom 1 til CH₂ på carbonatom 6. Den giver forgreningerne i amylopectin og glykogen."),
              { type: "valg", spm: "Hvilket molekyle giver en blåsort farve med iodopløsning?", fastOrden: true, start: visFig("tre"),
                svar: [{ t: "Molekyle A", forkl: "Kæderne i A er lige. Triiodidionerne har ingen spiral at lægge sig i." },
                       { t: "Molekyle B", ok: true },
                       { t: "Molekyle C", forkl: "C er forgrenet og har ingen lang spiral. Find molekylet med en lang spiral." }],
                hint: ["Den blåsorte farve kommer fra triiodidioner inde i et molekyle.", "Triiodidionerne lægger sig i en spiral.", "Kun ét af molekylerne er en lang spiral."],
                efter: function (s) { s.bonus.navn(1); },
                slut: "B er amylose. Triiodidionerne lejrer sig i spiralen, og det giver den blåsorte farve." },
              { type: "valg", spm: "Hvilket molekyle kan amylase ikke spalte?", fastOrden: true,
                start: function (s) { s.bonus.vis("tre"); s.bonus.navn(1); },
                svar: [{ t: "Molekyle A", ok: true },
                       { t: "Molekyle B", forkl: "B er amylose med α-1,4-bindinger. Dem spalter amylase til maltose." },
                       { t: "Molekyle C", forkl: "C er glykogen med α-bindinger ligesom stivelse. Dem kan amylase spalte." }],
                hint: ["Amylase spalter kun α-bindinger.", "Kæder med β-bindinger er lige og ligger side om side.", "De røde prikker mellem kæderne er hydrogenbindinger."],
                efter: function (s) { s.bonus.navn(0); s.bonus.navn(2); },
                slut: "A er cellulose med β-1,4-bindinger. Cellulose passerer ufordøjet gennem tarmen som kostfibre." },
              { type: "valg", spm: "Hvor mange H₂O bruges, når kæden hydrolyseres helt til glucose?", fastOrden: true, start: visFig("fem"),
                svar: [{ t: "1", forkl: "Hver glykosidbinding i kæden skal spaltes af et vandmolekyle. Tæl bindingerne." },
                       { t: "4", ok: true },
                       { t: "5", forkl: "Der er fem glucoseenheder, men kun fire bindinger mellem dem." }],
                hint: ["Ved en hydrolyse spalter ét vandmolekyle én glykosidbinding.", "Der er et rødt oxygenatom i hver binding mellem to sekskanter.", "Tæl bindingerne mellem de fem sekskanter."],
                til: "svar", flyvTekst: "4 H₂O", efter: visSvar,
                slut: "Fem glucoseenheder har fire glykosidbindinger. Der bruges lige så meget vand, som der fraspaltes ved kondensationen." }
          ],
          faerdig: function (s) { s.faerdig(3); } }
    ];
}());
