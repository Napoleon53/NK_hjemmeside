/* =====================================================================
   data_forsoeg.js - opgaverne paa fane 3 Ukendte alkoholer

   Runde T27 (5. dec. 2026). Bogens oevelse B4.2: glas A, B og C med
   propan-1-ol, propan-2-ol og 2-methylpropan-2-ol, kaliumpermanganat,
   varmebadet og indikatorpapiret. Farven efter varmebadet finder den
   tertiaere, og pH skelner de to andre (oevelsens efterbehandling 5).
   Opgave 3 er efterbehandlingens spoergsmaal 2: skemaet for propan-2-ol og
   permanganat afstemmes med bogens trin (C-bogens afsnit 8.4).

   Glassenes indhold staar i data.js (D.GLAS, D.AFSTEM). Scenen staar i
   sim_forsoeg.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data, A = D.AFSTEM;

    D.FORS_OPG = [
        /* ----- 1. Forsoeget: permanganat og varmebadet --------------------------------------- */
        { id: "varmebad", navn: "Varmebadet",
          trin: [
              { type: "handling", spm: "Tilsæt kaliumpermanganat til glas A, B og C med dråbeflasken.", el: "flaske", boble: "Klik",
                maal: function (s) { return s.dryppet && !s.iGang(); },
                klik: function (s) { s.dryp(); }, goer: function (s) { s.dryp(); }, seIgen: function (s) { s.dryp(true); },
                hint: ["Dråbeflasken med kaliumpermanganat står ved siden af reagensglasstativet.", "Dråbeflasken har en gul ramme.", "Klik på dråbeflasken."],
                svarTekst: "Kaliumpermanganat er tilsat glas A, B og C." },
              { type: "handling", spm: "Sæt glas A, B og C i varmebadet.", el: "bad", boble: "Klik",
                start: function (s) { s.visBad(); },
                maal: function (s) { return s.badet && !s.iGang(); },
                klik: function (s) { s.varm(); }, goer: function (s) { s.varm(); }, seIgen: function (s) { s.varm(true); },
                hint: ["Varmebadet er bægerglasset med varmt vand.", "Varmebadet har en gul ramme.", "Klik på varmebadet."],
                svarTekst: "Glas A, B og C har stået i varmebadet." },
              { type: "valg", spm: "Hvilket glas er violet efter varmebadet?", fastOrden: true,
                svar: [{ t: "Glas A", forkl: "Glas A er brunt, fordi permanganat i glas A er reduceret til brunsten." },
                       { t: "Glas B", forkl: "Glas B er brunt, fordi permanganat i glas B er reduceret til brunsten." },
                       { t: "Glas C", ok: true }],
                hint: ["Se igen viser glassene i varmebadet én gang til.", "I to af glassene bliver permanganat til brunsten, som er et brunt bundfald.", "Ét glas har samme farve som før varmebadet."],
                efter: function (s) { s.lysGlas = 2; },
                slut: "Permanganat i glas C er ikke reduceret til brunsten, så alkoholen i glas C er ikke blevet oxideret." },
              { type: "valg", spm: "Hvilken alkohol indeholder glas C?", fastOrden: true,
                start: function (s) { s.visKort(); s.lysGlas = 2; },
                svar: [{ t: "propan-1-ol", forkl: "Propan-1-ol er en primær alkohol, som kan oxideres. Med propan-1-ol ville glas C være blevet brunt." },
                       { t: "propan-2-ol", forkl: "Propan-2-ol er en sekundær alkohol, som kan oxideres. Med propan-2-ol ville glas C være blevet brunt." },
                       { t: "2-methylpropan-2-ol", ok: true }],
                hint: ["Alkoholen i glas C bliver ikke oxideret.", "En tertiær alkohol har intet hydrogenatom på carbonatomet med OH-gruppen.", "2-methylpropan-2-ol er en tertiær alkohol."],
                til: "glas2", efter: function (s) { s.saetKort(2, 2); s.lysGlas = -1; },
                slut: "En tertiær alkohol oxideres ikke, så glas C indeholder 2-methylpropan-2-ol." }
          ],
          faerdig: function (s) { s.faerdig(0); } },

        /* ----- 2. pH skelner den primaere fra den sekundaere ---------------------------------- */
        { id: "ph", navn: "pH i glassene",
          trin: [
              { type: "handling", spm: "Sæt en dråbe fra glas A, B og C på indikatorpapiret med pipetten.", el: "pipette", boble: "Klik",
                start: function (s) { s.visPapir(); },
                maal: function (s) { return s.maalt && !s.iGang(); },
                klik: function (s) { s.maal(); }, goer: function (s) { s.maal(); }, seIgen: function (s) { s.maal(true); },
                hint: ["Pipetten står ved siden af indikatorpapiret.", "Pipetten har en gul ramme.", "Klik på pipetten."],
                svarTekst: "Der er sat en dråbe fra glas A, B og C på indikatorpapiret." },
              { type: "valg", spm: "Hvilken ion dannes der, når permanganat oxiderer en alkohol?",
                svar: [{ t: "OH⁻", ok: true },
                       { t: "H₃O⁺", forkl: "Dannes der H₃O⁺, falder pH til under 7. pH er steget i glas A og B." },
                       { t: "Mn²⁺", forkl: "I neutral opløsning bliver permanganat reduceret til brunsten, MnO₂, og ikke til Mn²⁺." }],
                hint: ["Indikatorpapiret viser, at pH er steget i glas A og B.", "En stigning i pH viser, at der er dannet en base.", "Hydroxidionen, OH⁻, er en base."],
                slut: "Permanganat danner hydroxidioner, OH⁻, når det oxiderer en alkohol, så pH stiger i glas A og B." },
              { type: "valg", spm: "Hvorfor er pH lavere i glas B end i glas A?",
                start: function (s) { s.lysGlas = 1; },
                svar: [{ t: "Alkoholen i glas B danner en syre", ok: true },
                       { t: "Glas B fik mindre permanganat", forkl: "Glas A, B og C fik lige meget permanganat. Permanganat blev brugt op i både glas A og glas B." },
                       { t: "Alkoholen i glas B er tertiær", forkl: "Glas B blev brunt, så alkoholen i glas B er blevet oxideret. Den tertiære alkohol er i glas C." }],
                hint: ["En primær alkohol oxideres videre end en sekundær alkohol.", "En primær alkohol oxideres til en carboxylsyre.", "Carboxylsyren afgiver sin hydron til OH⁻, så der bliver færre OH⁻."],
                efter: function (s) { s.lysGlas = -1; },
                slut: "En primær alkohol oxideres til en carboxylsyre. Carboxylsyren afgiver sin hydron til OH⁻, så glas B indeholder færre OH⁻ og har lavere pH." },
              { type: "handling", erSvar: true, spm: "Træk propan-1-ol og propan-2-ol hen på deres glas ud fra pH i glas A og glas B.",
                el: function (s) { return s.kort[1].paa < 0 ? "kort1" : "kort0"; }, tillad: ["kort0", "kort1"], boble: "Træk",
                maal: function (s) { return s.kort[0].paa >= 0 && s.kort[1].paa >= 0; },
                goer: function (s) { s.saetKort(0, 1); s.saetKort(1, 0); },
                hint: ["Den sekundære alkohol giver den højeste pH, fordi der ikke dannes en carboxylsyre.", "Glas A har den højeste pH.", "Propan-2-ol hører til glas A, og propan-1-ol hører til glas B."],
                svarTekst: "Propan-2-ol står ved glas A, og propan-1-ol står ved glas B.",
                slut: "Glas A indeholder propan-2-ol, og glas B indeholder propan-1-ol." }
          ],
          faerdig: function (s) { s.faerdig(1); } },

        /* ----- 3. Afstem skemaet for propan-2-ol og permanganat (glas A) ---------------------- */
        { id: "afstem", navn: "Afstem skemaet",
          trin: [
              { type: "valg", spm: "Hvad er oxidationstallet for carbonatomet med OH-gruppen?", fastOrden: true,
                start: function (s) { s.visArk(); s.vis("oxC0", 1); },
                svar: [{ t: "−I", forkl: "Carbonatomet har også delvist afgivet 1 elektron til oxygen." },
                       { t: "0", ok: true },
                       { t: "+I", forkl: "Carbonatomet har også delvist optaget 1 elektron fra hydrogen." }],
                hint: ["Carbonatomet med OH-gruppen har 1 binding til hydrogen og 1 binding til oxygen.", "Carbonatomet har optaget 1 elektron fra hydrogen og afgivet 1 elektron til oxygen.", "+1 − 1 = 0."],
                til: "oxC0", efter: function (s) { s.vis("oxC0", 2); },
                slut: "Carbonatomet har afgivet lige så mange elektroner, som det har optaget, så oxidationstallet er 0." },
              { type: "valg", spm: "Hvad er oxidationstallet for carbonatomet i carbonylgruppen?", fastOrden: true,
                start: function (s) { s.vis("oxC1", 1); },
                svar: [{ t: "+I", forkl: "Carbonatomet har afgivet 2 elektroner i dobbeltbindingen og har ingen bindinger til hydrogen." },
                       { t: "+II", ok: true },
                       { t: "+III", forkl: "Dobbeltbindingen består af 2 elektronpar, så carbonatomet har afgivet 2 elektroner til oxygen." }],
                hint: ["Carbonatomet har 2 bindinger til carbon og en dobbeltbinding til oxygen.", "I dobbeltbindingen har carbonatomet delvist afgivet 2 elektroner.", "Elektronparrene i bindingerne til carbon er delt ligeligt."],
                til: "oxC1", efter: function (s) { s.vis("oxC1", 2); s.vis("stiger", 2); },
                slut: "Oxidationstallet for carbonatomet stiger 2, fra 0 i propan-2-ol til +II i propanon." },
              { type: "valg", spm: "Hvordan ændres oxidationstallet for mangan fra MnO₄⁻ til MnO₂?", fastOrden: true,
                start: function (s) { s.vis("oxMn", 2); s.vis("falder", 1); },
                svar: [{ t: "Det falder 3", ok: true },
                       { t: "Det stiger 3", forkl: "+IV er mindre end +VII, så oxidationstallet falder." },
                       { t: "Det falder 7", forkl: "Oxidationstallet for mangan ændres fra +VII til +IV og ikke til 0." }],
                hint: ["Mangan har oxidationstallet +VII i MnO₄⁻ og +IV i MnO₂.", "+IV er mindre end +VII.", "7 − 4 = 3."],
                til: "falder", efter: function (s) { s.vis("falder", 2); },
                slut: "Oxidationstallet for mangan falder 3, fra +VII til +IV, så permanganat bliver reduceret." },
              { type: "felt", spm: "Hvilken koefficient foran propan-2-ol gør stigning og fald lige store?", pre: "", enhed: "", facit: A.kAlk, tol: 0,
                start: function (s) { s.vis("k0", 1); },
                fejl: function (v) {
                    if (v === 2) return "Med 2 propan-2-ol er den samlede stigning 2 · 2 = 4. 4 er ikke deleligt med faldet på 3.";
                    if (v === 6) return "6 er den samlede stigning. Hver propan-2-ol giver en stigning på 2.";
                    return "Den samlede stigning skal være et tal, der er deleligt med både 2 og 3.";
                },
                hint: ["Den samlede stigning skal være lige så stor som det samlede fald.", "Find det mindste tal, der er deleligt med både stigningen 2 og faldet 3.", "6 = 3 · 2, så der skal stå 3 foran propan-2-ol."],
                til: "k0", efter: function (s) { s.vis("k0", 2); },
                slut: "3 propan-2-ol giver en samlet stigning på 3 · 2 = 6. Koefficienten foran propanon er også 3." },
              { type: "felt", spm: "Hvilken koefficient foran MnO₄⁻ giver et samlet fald på 6?", pre: "", enhed: "", facit: A.kMn, tol: 0,
                start: function (s) { s.vis("k1", 1); },
                fejl: function (v) {
                    if (v === 3) return "Med 3 MnO₄⁻ er det samlede fald 3 · 3 = 9 og ikke 6.";
                    if (v === 6) return "6 er det samlede fald. Hver MnO₄⁻ giver et fald på 3.";
                    return "Det samlede fald skal være 6, og hver MnO₄⁻ giver et fald på 3.";
                },
                hint: ["Det samlede fald skal være 6 ligesom den samlede stigning.", "Hver MnO₄⁻ giver et fald på 3.", "2 · 3 = 6."],
                til: "k1", efter: function (s) { s.vis("k1", 2); },
                slut: "2 MnO₄⁻ giver et samlet fald på 2 · 3 = 6. Koefficienten foran MnO₂ er også 2." },
              { type: "valg", spm: "Hvor mange OH⁻ giver samme samlede ladning på begge sider?", fastOrden: true,
                start: function (s) { s.vis("ladning", 1); s.vis("oh", 1); },
                svar: [{ t: "1", forkl: "Den samlede ladning på venstre side er 2 · (−1) = −2. 1 OH⁻ giver kun −1." },
                       { t: "2", ok: true },
                       { t: "3", forkl: "Den samlede ladning på venstre side er 2 · (−1) = −2. 3 OH⁻ giver −3." }],
                hint: ["Ladningen på venstre side kommer fra 2 MnO₄⁻.", "2 MnO₄⁻ har den samlede ladning −2.", "Hver OH⁻ har ladningen −1."],
                til: "k4", efter: function (s) { s.vis("oh", 2); s.vis("ladning", 2); s.vis("vand", 2); },
                slut: "2 OH⁻ giver ladningen −2 på begge sider. Med 2 H₂O er der 24 H og 11 O på hver side." }
          ],
          faerdig: function (s) { s.faerdig(2); } }
    ];
}());
