/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Fane 1 slutter med at pege paa de andre faner. Samme kode
   som i sc1.1, sc1.2 og sc5.1; kun TURE er ny.

   Hvert trin er en CSS-selector plus en titel og en kort tekst. Dele af
   laerredet (hylden, vaegtene, zoomboblen, krukken, plakaten og skiltet)
   har et usynligt felt oven paa sig, som fanen selv flytter paa plads
   (saetAnker i sim_vaegt.js, sim_atomer.js og sim_afvej.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var TURE = {
        "fane-vaegt": [
            { sel: "#vaegt-anker-hylde", titel: "Krukkerne", tekst: "Én krukke pr. grundstof. Molarmassen står på etiketten. Træk en klump op, eller klik på krukken." },
            { sel: "#vaegt-anker-vaegt", titel: "Vægten", tekst: "Træk klumper herop. Hver klump er 1 mol, og stofferne kan blandes. Klik på en klump for at tage den af." },
            { sel: "#vaegt-anker-zoom", titel: "Atomerne", tekst: "Når der ligger noget på vægten, zoomer boblen ind på atomerne i det." },
            { sel: "#vaegt-anker-plakat", titel: "Plakaten", tekst: "1 mol er altid lige mange atomer, uanset stoffet." },
            { sel: "#vaegt-maaling", titel: "På vægten", tekst: "Stofmængden, massen og antallet af atomer for det, der ligger på vægten. Ligger der flere stoffer, regnes massen for hvert af dem." },
            { sel: "#vaegt-skort", titel: "Opgaven", tekst: "Kortet øverst i scenen viser opgaven. Tryk Indsend svar, når vægten passer. Giv hint giver et hint og derefter svaret." },
            { sel: "#teoriknap", titel: "Teori", tekst: "Stofmængde, masse og antal atomer kort forklaret." },
            { sel: ".faneknapper", titel: "De andre faner", tekst: "Flest atomer: gæt, hvor der er flest. Afvejning: regn massen ud for en ordre." }
        ],
        "fane-atomer": [
            { sel: "#atomer-anker-vaegte", titel: "Vægtene", tekst: "En prøve på hver vægt. De viser massen, til du har svaret. Efter dit svar tæller de atomerne." },
            { sel: "#atomer-skort", titel: "Dit svar", tekst: "Kortet øverst i scenen spørger, hvor der er flest atomer. Vælg et svar, og tryk Indsend svar. Piletasterne vælger også." },
            { sel: "#atomer-anker-skilt", titel: "Sedlerne", tekst: "Prøverne står på sedlerne under vægtene. Hintet giver molarmasserne, og efter svaret står beregningen der." },
            { sel: "#atomer-runden", titel: "Runden", tekst: "Ni par. Her står dine rigtige svar og din rekord. Ny runde giver ni nye par." }
        ],
        "fane-afvej": [
            { sel: "#afvej-skort", titel: "Ordren", tekst: "Kortet øverst i scenen viser stofmængden, der skal afvejes. Giv hint giver et hint og derefter svaret." },
            { sel: "#afvej-regn", titel: "Regnestykket", tekst: "Skriv massen her, og tryk Indsend svar eller Enter." },
            { sel: "#afvej-anker-krukke", titel: "Krukken", tekst: "Molarmassen står på etiketten." },
            { sel: "#afvej-anker-plakat", titel: "Plakaten", tekst: "Formlen for massen. Mol går ud med mol, så mol · g/mol giver g." },
            { sel: "#afvej-anker-vaegt", titel: "Vægten", tekst: "Den afvejer, når massen er rigtig." },
            { sel: "#afvej-fremskridt", titel: "Ordrerne", tekst: "En ordre, du løser uden at se svaret, får en stjerne. Klik på et niveau for at tage dets næste ordre." }
        ]
    };

    var trin = [];
    var trinNr = 0;
    var erAktiv = false;

    function synligeElementer(sel) {
        var liste = document.querySelectorAll(sel);
        var ud = [];
        for (var i = 0; i < liste.length; i++) {
            if (liste[i].offsetWidth || liste[i].offsetHeight) ud.push(liste[i]);
        }
        return ud;
    }

    /* Den samlede begraensningskasse for alle elementer, en selector
       matcher - saa ét trin kan fremhaeve flere ting paa én gang. */
    function samletRect(sel) {
        var liste = synligeElementer(sel);
        if (!liste.length) return null;
        var r = liste[0].getBoundingClientRect();
        var top = r.top, left = r.left, right = r.right, bottom = r.bottom;
        for (var i = 1; i < liste.length; i++) {
            var r2 = liste[i].getBoundingClientRect();
            top = Math.min(top, r2.top);
            left = Math.min(left, r2.left);
            right = Math.max(right, r2.right);
            bottom = Math.max(bottom, r2.bottom);
        }
        /* Siden kan vaere skaleret af ../faelles/skala.js: maalene her er i skaermens punkter */
        var z = window.NK_SKALA || 1;
        top /= z; left /= z; right /= z; bottom /= z;
        return { top: top, left: left, right: right, bottom: bottom, width: right - left, height: bottom - top };
    }

    /* Boksen laegges der, hvor der er plads: foerst under maalet, saa
       over det, saa til hoejre, saa til venstre, og til sidst midt paa
       skaermen, hvis intet af det passer. */
    function plasserBoks(rect) {
        var boks = NK.el("rv-boks");
        var margin = 16;
        var vb = window.innerWidth / (window.NK_SKALA || 1), vh = window.innerHeight / (window.NK_SKALA || 1);
        var bB = boks.offsetWidth, bH = boks.offsetHeight;
        var top, left;

        if (rect.bottom + margin + bH <= vh) {
            top = rect.bottom + margin;
            left = rect.left + rect.width / 2 - bB / 2;
        } else if (rect.top - margin - bH >= 0) {
            top = rect.top - margin - bH;
            left = rect.left + rect.width / 2 - bB / 2;
        } else if (rect.right + margin + bB <= vb) {
            top = rect.top + rect.height / 2 - bH / 2;
            left = rect.right + margin;
        } else if (rect.left - margin - bB >= 0) {
            top = rect.top + rect.height / 2 - bH / 2;
            left = rect.left - margin - bB;
        } else {
            top = (vh - bH) / 2;
            left = (vb - bB) / 2;
        }

        boks.style.left = NK.klamp(left, 10, vb - bB - 10) + "px";
        boks.style.top = NK.klamp(top, 10, vh - bH - 10) + "px";
    }

    function visTrin() {
        var t = trin[trinNr];
        if (!t) { luk(); return; }

        var maal = synligeElementer(t.sel)[0];
        if (maal) maal.scrollIntoView({ behavior: "auto", block: "nearest", inline: "nearest" });

        var rect = samletRect(t.sel);
        if (!rect) { naeste(); return; }

        var pad = 6;
        var spot = NK.el("rv-spot");
        spot.style.top = (rect.top - pad) + "px";
        spot.style.left = (rect.left - pad) + "px";
        spot.style.width = (rect.width + pad * 2) + "px";
        spot.style.height = (rect.height + pad * 2) + "px";

        NK.saetTekst("rv-titel", t.titel);
        NK.saetTekst("rv-tekst", t.tekst);
        NK.saetTekst("rv-tal", (trinNr + 1) + "/" + trin.length);
        NK.el("rv-forrige").style.display = trinNr === 0 ? "none" : "";
        NK.saetTekst("rv-naeste", trinNr === trin.length - 1 ? "Afslut" : "Næste →");

        plasserBoks(rect);
    }

    function start(faneId) {
        var liste = TURE[faneId];
        if (!liste || !liste.length) return;
        trin = liste;
        trinNr = 0;
        erAktiv = true;
        NK.el("rundvisning").hidden = false;
        visTrin();
    }

    function luk() {
        erAktiv = false;
        NK.el("rundvisning").hidden = true;
    }

    function naeste() {
        if (trinNr >= trin.length - 1) { luk(); return; }
        trinNr++;
        visTrin();
    }

    function forrige() {
        if (trinNr <= 0) return;
        trinNr--;
        visTrin();
    }

    NK.Rundvisning = {
        start: start,
        luk: luk,
        aktiv: function () { return erAktiv; }
    };

    function init() {
        NK.el("rv-naeste").addEventListener("click", naeste);
        NK.el("rv-forrige").addEventListener("click", forrige);
        NK.el("rv-luk").addEventListener("click", luk);
        NK.el("rv-baggrund").addEventListener("click", luk);
        window.addEventListener("resize", function () { if (erAktiv) visTrin(); });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
}());
