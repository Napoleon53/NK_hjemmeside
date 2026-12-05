/* =====================================================================
   data.js - stofferne og alle opgaver paa de tre faner

   Runde T19 (3. dec. 2026): hele animationen bygget om efter REGELSAET
   R1-R26 paa ../faelles/opgavemotor.js (felterne i et trin er forklaret
   oeverst i den fil). Ordene er Kemibogens (C 7.3): sur, neutral og basisk,
   oxoniumioner og hydroxidioner, ét trin er en faktor 10, og en sur
   opløsning bliver aldrig basisk ved fortynding.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, K = NK.Kemi;
    var D = {};

    /* ----- Stofferne paa bordet (fane 1). pH er typiske værdier ------------------ */
    D.STOFFER = [
        { id: "citron", navn: "Citronsaft", ph: 2.3 },
        { id: "cola", navn: "Cola", ph: 2.5 },
        { id: "kaffe", navn: "Kaffe", ph: 5.0 },
        { id: "maelk", navn: "Mælk", ph: 6.7 },
        { id: "vand", navn: "Demineraliseret vand", kort: "Rent vand", ph: 7.0, glas: true },
        { id: "natron", navn: "Natron i vand", ph: 8.3 },
        { id: "afloebsrens", navn: "Afløbsrens", ph: 13.5 }
    ];
    D.stof = function (id) {
        for (var i = 0; i < D.STOFFER.length; i++) if (D.STOFFER[i].id === id) return D.STOFFER[i];
        return null;
    };
    D.ph = function (id) { return K.phTekst(D.stof(id).ph, 1); };

    function maal(id, spm) {
        return { type: "handling", spm: spm, el: "stof-" + id, boble: "Klik",
            maal: function (s) { return !!s.malt[id] && !s.iGang(); },
            goer: function (s) { s.klik("stof-" + id); },
            seIgen: function (s) { s.maalIgen(id); },
            hint: ["pH-metret står til højre på bordet.", "Elektroden måler i det stof, du klikker på.", function () { return "Klik på " + D.stof(id).navn.toLowerCase() + " på bordet."; }],
            svarTekst: function () { return "pH-metret viser " + D.ph(id) + "."; } };
    }
    function surNeutralBasisk(id, rigtig, ark, slut) {
        var navn = D.stof(id).navn, ph = D.ph(id);
        var forkl = {
            sur: "En sur opløsning har pH under 7. " + navn + " har pH " + ph + ".",
            neutral: "En neutral opløsning har pH 7. " + navn + " har pH " + ph + ".",
            basisk: "En basisk opløsning har pH over 7. " + navn + " har pH " + ph + "."
        };
        var svar = ["sur", "neutral", "basisk"].map(function (o) {
            return o === rigtig ? { t: o.charAt(0).toUpperCase() + o.slice(1), ok: true } : { t: o.charAt(0).toUpperCase() + o.slice(1), forkl: forkl[o] };
        });
        return { type: "valg", spm: "Er " + (D.stof(id).kort || navn).toLowerCase() + " sur, neutral eller basisk?", fastOrden: true,
            start: function (s) { s.lysIkon = id; },
            svar: svar,
            hint: ["Se, hvor stoffet står på skalaen.", "Venstre ende af skalaen er sur, og højre ende er basisk.", "Under 7 er surt, 7 er neutralt, og over 7 er basisk."],
            efter: function (s) { s.lysIkon = null; s.tilfoejArk(ark); },
            slut: slut };
    }

    /* =====================================================================
       FANE 1: SKALAEN (forsøg og begreb, fuldt stilladseret)
       foer: stoffer, der er maalt i en tidligere opgave og staar paa skalaen.
       ===================================================================== */
    D.SKALA_OPG = [
        { id: "citron", navn: "Citronsaft", foer: [], ark: [],
          trin: [maal("citron", "Mål pH i citronsaften. Klik på citronsaften."),
                 surNeutralBasisk("citron", "sur", "sur", "Citronsaft har pH 2,3. En opløsning med pH under 7 er sur.")],
          faerdig: function (s) { s.alleMalt(["citron"]); s.saetArk(["sur"]); } },
        { id: "afloeb", navn: "Afløbsrens", foer: ["citron"], ark: ["sur"],
          trin: [maal("afloebsrens", "Mål pH i afløbsrensen. Klik på afløbsrensen."),
                 surNeutralBasisk("afloebsrens", "basisk", "basisk", "Afløbsrens har pH 13,5. En opløsning med pH over 7 er basisk. Afløbsrens er ætsende.")],
          faerdig: function (s) { s.alleMalt(["citron", "afloebsrens"]); s.saetArk(["sur", "basisk"]); } },
        { id: "vand", navn: "Rent vand", foer: ["citron", "afloebsrens"], ark: ["sur", "basisk"],
          trin: [maal("vand", "Mål pH i det demineraliserede vand. Klik på glasset."),
                 surNeutralBasisk("vand", "neutral", "neutral", "Rent vand har pH 7,0 og er neutralt. Det indeholder lige mange H₃O⁺ og OH⁻.")],
          faerdig: function (s) { s.alleMalt(["citron", "afloebsrens", "vand"]); s.saetArk(["sur", "neutral", "basisk"]); } },
        { id: "surest", navn: "Hvilken er surest?", foer: ["citron", "afloebsrens", "vand"], ark: ["sur", "neutral", "basisk"],
          trin: [maal("cola", "Mål pH i colaen. Klik på colaen."),
                 maal("kaffe", "Mål pH i kaffen. Klik på kaffen."),
                 { type: "valg", spm: "Hvilken opløsning er surest?", fastOrden: true,
                   start: function (s) { s.lysIkon = ["cola", "kaffe"]; },
                   svar: [{ t: "Colaen", ok: true },
                          { t: "Kaffen", forkl: "Kaffen har pH 5,0 og colaen pH 2,5. Jo lavere pH, jo surere er opløsningen." },
                          { t: "De er lige sure", forkl: "Begge er sure, men de har ikke samme pH. Jo lavere pH, jo surere er opløsningen." }],
                   hint: ["Se, hvor colaen og kaffen står på skalaen.", "Colaen har pH 2,5, og kaffen har pH 5,0.", "Jo længere mod venstre, jo surere."],
                   efter: function (s) { s.lysIkon = null; s.tilfoejArk("surest"); },
                   slut: "Colaen har den laveste pH. Jo lavere pH, jo surere er opløsningen." }],
          faerdig: function (s) { s.alleMalt(["citron", "afloebsrens", "vand", "cola", "kaffe"]); s.saetArk(["sur", "neutral", "basisk", "surest"]); } }
    ];
    D.SKALA_FRI = {
        pause: "Mål selv. Klik på et stof på bordet, så måler pH-metret det.",
        alle: "Du har klaret alle 4 opgaver. Mål selv de andre stoffer på bordet. Klik på et stof, så måler pH-metret det."
    };

    /* =====================================================================
       FANE 2: LUPPEN (begreb). 1 prik = 1 ion. Luppen zoomer selv ind, naar
       der bliver over 100 af den ion, der er flest af.
       ===================================================================== */
    function traek(til, fra) {
        return { type: "handling", spm: "Træk pH-mærket til pH " + til + ".", el: "maerke", tillad: ["maerke", "skala"], boble: "Træk",
            traek: true,
            start: function (s) { if (fra !== undefined) s.hop(fra); },
            maal: function (s) { return Math.abs(s.ph - til) < 0.05 && !s.traek && !s.iGang(); },
            goer: function (s) { s.glidTil(til); },
            seIgen: function (s) { s.glidFra(fra === undefined ? 7 : fra, til); },
            hint: ["pH-mærket er den hvide boble over skalaen.", "Træk boblen til højre eller venstre. Et klik på skalaen virker også.", "Slip mærket ved pH " + til + "."],
            svarTekst: "Mærket glider til pH " + til + "." };
    }
    function gange(spm, rigtig, forkert1, forkert2, ark, slut, hint) {
        return { type: "valg", spm: spm, fastOrden: true,
            svar: [{ t: rigtig, ok: true }, forkert1, forkert2],
            hint: hint,
            efter: function (s) { s.tilfoejArk(ark); },
            slut: slut };
    }
    D.LUP_OPG = [
        { id: "et", navn: "Ét trin", ph0: 7, ark: ["vand"],
          trin: [traek(6, 7),
                 gange("Hvor mange gange så mange H₃O⁺ er der ved pH 6 som ved pH 7?", "10 gange",
                       { t: "2 gange", forkl: "Luppen viste 10 H₃O⁺ ved pH 7 og viser 100 ved pH 6 i samme rum." },
                       { t: "6 gange", forkl: "pH er ikke antallet af ioner. Luppen viste 10 H₃O⁺ ved pH 7 og viser 100 ved pH 6." },
                       "et", "Ét trin ned på skalaen giver 10 gange så mange H₃O⁺.",
                       ["Se på tallene under luppen.", "Ved pH 7 var der 10 H₃O⁺ i luppen.", "Nu er der 100 H₃O⁺ i samme rum."])],
          faerdig: function (s) { s.hop(6); s.saetArk(["vand", "et"]); } },
        { id: "to", navn: "To trin", ph0: 6, ark: ["vand", "et"],
          trin: [traek(5, 6),
                 gange("Hvor mange gange så mange H₃O⁺ er der ved pH 5 som ved pH 7?", "100 gange",
                       { t: "20 gange", forkl: "To trin er ikke 2 · 10. Hvert trin ganger med 10, så to trin er 10 · 10." },
                       { t: "2 gange", forkl: "Ét trin gav 10 gange så mange. Det næste trin ganger igen med 10." },
                       "to", "To trin giver 10 · 10 = 100 gange så mange H₃O⁺. Luppen zoomede ind på et 10 gange mindre rum.",
                       ["Ét trin gav 10 gange så mange H₃O⁺.", "Det næste trin ganger igen med 10.", "Regn 10 · 10."])],
          faerdig: function (s) { s.hop(5); s.saetArk(["vand", "et", "to"]); } },
        { id: "fem", navn: "pH 2", ph0: 5, ark: ["vand", "et", "to"],
          trin: [traek(2, 5),
                 gange("Hvor mange gange så mange H₃O⁺ er der ved pH 2 som ved pH 7?", "100.000 gange",
                       { t: "50 gange", forkl: "Fem trin er ikke 5 · 10. Hvert trin ganger med 10, så fem trin er 10 · 10 · 10 · 10 · 10." },
                       { t: "5 gange", forkl: "Fra pH 7 til pH 2 er der fem trin, og hvert trin ganger med 10." },
                       "fem", "Fra pH 7 til pH 2 er der fem trin. Det giver 10 · 10 · 10 · 10 · 10 = 100.000 gange så mange H₃O⁺.",
                       ["Tæl trinene fra pH 7 til pH 2.", "Der er fem trin, og hvert trin ganger med 10.", "Skriv et 1-tal med fem nuller."])],
          faerdig: function (s) { s.hop(2); s.saetArk(["vand", "et", "to", "fem"]); } },
        { id: "tusind", navn: "pH 4 og pH 1", ph0: 2, ark: [],
          trin: [traek(4, 2),
                 (function () {
                     var t = traek(1, 4), st = t.start;
                     t.start = function (s) { st(s); s.tilfoejArk("p4"); };
                     return t;
                 }()),
                 gange("Hvor mange gange så mange H₃O⁺ er der ved pH 1 som ved pH 4?", "1.000 gange",
                       { t: "3 gange", forkl: "pH faldt tre trin, og hvert trin ganger med 10. Det er 10 · 10 · 10." },
                       { t: "4 gange", forkl: "pH er ikke et antal. Sammenlign 555.000 H₂O pr. H₃O⁺ ved pH 4 med 555 H₂O pr. H₃O⁺ ved pH 1." },
                       "p4", "Ved pH 4 er der 1 H₃O⁺ pr. 555.000 H₂O og ved pH 1 1 H₃O⁺ pr. 555 H₂O. Det er 1.000 gange så mange H₃O⁺.",
                       ["Sammenlign tallene for H₃O⁺ ved pH 4 og ved pH 1.", "555.000 er 1.000 gange så meget som 555.", "Fra pH 4 til pH 1 er der tre trin, og hvert trin ganger med 10."])],
          faerdig: function (s) { s.hop(1); s.saetArk(["p4"]); } },
        { id: "basisk", navn: "Basisk", ph0: 1, ark: [],
          trin: [traek(12, 1),
                 { type: "valg", spm: "Hvilken ion er der flest af ved pH 12?", fastOrden: true,
                   svar: [{ t: "OH⁻", ok: true },
                          { t: "H₃O⁺", forkl: "Luppen viser næsten kun blå ioner. Det er OH⁻." },
                          { t: "Lige mange", forkl: "Der er kun lige mange H₃O⁺ og OH⁻ ved pH 7." }],
                   hint: ["Se på farverne i luppen.", "Røde er H₃O⁺, og blå er OH⁻.", "Tallene står under luppen."],
                   slut: "Ved pH 12 er der langt flest OH⁻. En opløsning med flest OH⁻ er basisk." },
                 gange("Hvor mange gange så mange OH⁻ er der ved pH 12 som ved pH 7?", "100.000 gange",
                       { t: "12 gange", forkl: "pH er ikke antallet af ioner. Fra pH 7 til pH 12 er der fem trin." },
                       { t: "50 gange", forkl: "Fem trin er ikke 5 · 10. Hvert trin ganger med 10." },
                       "basisk", "Fra pH 7 til pH 12 er der fem trin. Hvert trin op giver 10 gange så mange OH⁻ og 10 gange færre H₃O⁺.",
                       ["Tæl trinene fra pH 7 til pH 12.", "Hvert trin op giver 10 gange så mange OH⁻.", "Fem trin er 10 · 10 · 10 · 10 · 10."])],
          faerdig: function (s) { s.hop(12); s.saetArk([]); } }
    ];
    D.LUP_FRI = {
        pause: "Træk pH-mærket, hvorhen du vil. Luppen zoomer selv ind, når der bliver over 100 af én slags ion.",
        alle: "Du har klaret alle 5 opgaver. Træk pH-mærket, hvorhen du vil, og se ionerne i luppen og vandmolekylerne pr. ion."
    };

    /* =====================================================================
       FANE 3: FORTYNDINGEN (begreb og regning)
       Hver fortynding: 1 mL fra glasset før og 9 mL vand, altsaa 10 gange.
       S og B: antal fortyndinger af saltsyren og natriumhydroxiden fra start.
       ===================================================================== */
    function fortynd(serie, til, spm, hint) {
        var navn = serie === "S" ? "saltsyren" : "natriumhydroxiden";
        return { type: "handling", spm: spm, el: "fortynd" + serie, boble: "Klik",
            maal: function (s) { return s.antal(serie) >= til && !s.iGang(); },
            goer: function (s) { s.fortyndTil(serie, til); },
            seIgen: function (s) { s.seIgen(serie); },
            hint: hint || ["Knappen Fortynd står ved det sidste glas med " + navn + ".", "Hver fortynding giver et nyt glas med 1 mL fra glasset før og 9 mL vand.", "Klik på Fortynd ved " + navn + "."],
            svarTekst: "Der fortyndes 10 gange." };
    }
    D.FORT_OPG = [
        { id: "syre", navn: "Saltsyren", S: 0, B: 0, ark: ["fortynd"],
          trin: [fortynd("S", 1, "Fortynd saltsyren 10 gange. Klik på Fortynd ved saltsyren."),
                 { type: "valg", spm: "Hvad skete der med pH, da saltsyren blev fortyndet 10 gange?", fastOrden: true,
                   start: function (s) { s.lysGlas = "S"; },
                   svar: [{ t: "pH steg med 1", ok: true },
                          { t: "pH faldt med 1", forkl: "Det nye glas har 10 gange færre H₃O⁺. Færre H₃O⁺ giver en højere pH." },
                          { t: "pH blev 10 gange større", forkl: "pH gik fra 1 til 2. Det er koncentrationen af H₃O⁺, der blev 10 gange mindre." }],
                   hint: ["Se, hvor det nye glas står på skalaen.", "Det gamle glas har pH 1,00.", "Det nye glas har pH 2,00."],
                   efter: function (s) { s.lysGlas = null; s.tilfoejArk("trin"); },
                   slut: "pH steg fra 1 til 2. 10 gange færre H₃O⁺ er ét trin op ad skalaen." }],
          faerdig: function (s) { s.hop(1, 0); s.saetArk(["fortynd", "trin"]); } },
        { id: "fem", navn: "Til pH 5", S: 1, B: 0, ark: ["trin"],
          trin: [fortynd("S", 4, "Fortynd saltsyren, til pH er 5.", ["Hver fortynding er ét trin op ad skalaen.", "Fra pH 2 til pH 5 er der tre trin.", "Klik på Fortynd tre gange."]),
                 { type: "felt", spm: "Hvor mange gange er saltsyren med pH 1 fortyndet i alt?", til: "gange",
                   pre: "fortyndet", enhed: "gange", facit: 10000, facitTekst: "10.000", tol: 0.001,
                   fejl: function (v) {
                       if (Math.abs(v - 40) < 1e-9) return "Hver fortynding ganger med 10. Fire fortyndinger er 10 · 10 · 10 · 10.";
                       if (Math.abs(v - 4) < 1e-9) return "Der er fortyndet fire gange, men hver gang 10 gange. Gang 10 med sig selv fire gange.";
                       if (Math.abs(v - 1000) < 1e-9) return "Tæl glassene fra pH 1 til pH 5. Der er fire fortyndinger.";
                       return "";
                   },
                   forkert: "Hver fortynding gør opløsningen 10 gange tyndere. Tæl fortyndingerne fra pH 1.",
                   hint: ["Tæl fortyndingerne fra glasset med pH 1 til glasset med pH 5.", "Der er fire fortyndinger, og hver er 10 gange.", "Regn 10 · 10 · 10 · 10."],
                   start: function (s) { s.saetArk(["trin", "gange?"]); },
                   efter: function (s) { s.saetArk(["trin", "gange"]); },
                   slut: "Fire fortyndinger er 10 · 10 · 10 · 10 = 10.000 gange. pH steg fire trin fra 1 til 5." }],
          faerdig: function (s) { s.hop(4, 0); s.saetArk(["trin", "gange"]); } },
        { id: "syv", navn: "Bliver den basisk?", S: 4, B: 0, ark: ["trin"],
          trin: [fortynd("S", 7, "Fortynd saltsyren med en faktor 1.000 igen.", ["Hver fortynding er 10 gange.", "10 · 10 · 10 = 1.000, så der skal fortyndes tre gange.", "Klik på Fortynd tre gange, og hold øje med, hvor de nye glas står på skalaen."]),
                 { type: "valg", spm: "Hvad sker der med pH, når saltsyren fortyndes mere og mere?", fastOrden: true,
                   start: function (s) { s.lysGlas = "S"; },
                   svar: [{ t: "pH nærmer sig 7", ok: true },
                          { t: "pH kommer over 7", forkl: "Glassene stopper ved 7. Saltsyre bliver aldrig basisk ved fortynding." },
                          { t: "pH stiger ét trin hver gang", forkl: "De sidste glas stiger mindre end ét trin, fordi vandet selv har lige mange H₃O⁺ og OH⁻." }],
                   hint: ["Se på de sidste tre glas på skalaen.", "pH går fra 6,00 til 6,79 og 6,98.", "Vandet selv har pH 7."],
                   efter: function (s) { s.lysGlas = null; s.tilfoejArk("syv"); },
                   slut: "pH nærmer sig 7 uden at komme over. Jo mere vand, jo mere ligner opløsningen rent vand." }],
          faerdig: function (s) { s.hop(7, 0); s.saetArk(["trin", "syv"]); } },
        { id: "base", navn: "Natriumhydroxiden", S: 7, B: 0, ark: ["syv"],
          trin: [fortynd("B", 1, "Fortynd natriumhydroxiden 10 gange. Klik på Fortynd ved natriumhydroxiden."),
                 { type: "valg", spm: "Hvad skete der med pH, da natriumhydroxiden blev fortyndet?", fastOrden: true,
                   start: function (s) { s.lysGlas = "B"; },
                   svar: [{ t: "pH faldt med 1", ok: true },
                          { t: "pH steg med 1", forkl: "Det nye glas står til venstre for det gamle. Det har 10 gange færre OH⁻." },
                          { t: "pH blev 7", forkl: "Det nye glas har pH 12,00. Én fortynding er ét trin mod 7." }],
                   hint: ["Se, hvor det nye glas står på skalaen.", "Natriumhydroxiden havde pH 13,00.", "Det nye glas har pH 12,00."],
                   efter: function (s) { s.lysGlas = null; s.tilfoejArk("base"); },
                   slut: "pH faldt fra 13 til 12. En basisk opløsning nærmer sig også 7, når den fortyndes." }],
          faerdig: function (s) { s.hop(7, 1); s.saetArk(["syv", "base"]); } }
    ];
    D.FORT_FRI = {
        pause: "Fortynd selv. Klik på et glas for at se det i luppen.",
        alle: "Du har klaret alle 4 opgaver. Fortynd selv saltsyren og natriumhydroxiden, og klik på et glas for at se det i luppen."
    };

    NK.Data = D;
}());
