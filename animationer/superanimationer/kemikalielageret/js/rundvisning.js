/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Fane 1 slutter med at pege paa fane 2. Samme kode som i
   sc1.1; kun TURE er ny.

   Hvert trin er en CSS-selector plus en titel og en kort tekst. Dele af
   laerredet (reolen, bordet, plakaterne, baandet, kassen) har et
   usynligt felt oven paa sig, som fanen selv flytter paa plads
   (saetAnker i sim_lager.js og sim_baand.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var TURE = {
        "fane-lager": [
            { sel: "#lager-anker-reol", titel: "Reolen", tekst: "Tredive glas fra lageret har mistet halvdelen af etiketten. Klik på et glas for at tage det ned på bordet." },
            { sel: "#lager-skort", titel: "Opgaven", tekst: "Kortet stiller ét spørgsmål ad gangen, først om ionerne og så om formlen eller navnet. Skriv svaret i feltet på kortet, og tryk Indsend svar eller Enter." },
            { sel: "#lager-anker-bord", titel: "Arbejdsbordet", tekst: "De ioner, du finder, lægger sig ved glasset. Er svaret rigtigt, printer etiketmaskinen en ny etiket." },
            { sel: "#lager-anker-plakater", titel: "Plakaterne", tekst: "Plakaterne viser det periodiske system og de sammensatte ioner. Klik på en plakat for at se den i stort format." },
            { sel: "#lager-nulstil", titel: "Ny levering", tekst: "Et glas, du løser uden at se svaret, får en stjerne. Knappen sætter 30 andre glas fra lageret på reolen." },
            { sel: "#svaer-kontakt", titel: "Sværere ioner", tekst: "Slå kontakten til, så reolen og samlebåndet også får glas med sværere ioner, bl.a. Pb²⁺, Mn²⁺, CrO₄²⁻ og MnO₄⁻." },
            { sel: ".faneknapper", titel: "Samlebåndet", tekst: "Fanen Samlebåndet har de samme stoffer, men på tid." }
        ],
        "fane-baand": [
            { sel: "#baand-anker-baand", titel: "Samlebåndet", tekst: "Glassene kører mod kassen. Pilen viser det forreste glas." },
            { sel: "#baand-skort", titel: "Kortet", tekst: "Kortet øverst viser opgaven og forklaringen, når et svar er forkert." },
            { sel: "#baand-lcd", titel: "Etiketmaskinen", tekst: "Skriv den halvdel af etiketten, der mangler på det forreste glas, og tryk Enter." },
            { sel: "#baand-anker-kasse", titel: "Kassen", tekst: "Et glas, der når kassen, koster et liv. Efter tre mistede liv er spillet slut." },
            { sel: "#baand-anker-plakater", titel: "Plakaterne", tekst: "Plakaterne er de samme som på lageret. Klik på en plakat for at slå op, men båndet kører imens." },
            { sel: "#baand-knap", titel: "Start", tekst: "Hvert femte rigtige svar giver et nyt niveau. Til sidst kører båndet hurtigere. Afslut spillet stopper båndet, så du kan sætte dit resultat på listen." },
            { sel: "#langsom-kontakt-ark", titel: "Langsomt tempo", tekst: "Båndet kører halvt så hurtigt, og et nyt glas kommer, så snart du har svaret rigtigt. Der er ingen point og ingen plads på listen, men stimen tæller." },
            { sel: "#svaer-kontakt-ark", titel: "Sværere ioner", tekst: "Slå kontakten til, før båndet starter, så glassene også har sværere ioner, bl.a. Pb²⁺, Mn²⁺, CrO₄²⁻ og MnO₄⁻." }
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
        return { top: top, left: left, right: right, bottom: bottom, width: right - left, height: bottom - top };
    }

    /* Boksen laegges der, hvor der er plads: foerst under maalet, saa
       over det, saa til hoejre, saa til venstre, og til sidst midt paa
       skaermen, hvis intet af det passer. */
    function plasserBoks(rect) {
        var boks = NK.el("rv-boks");
        var margin = 16;
        var vb = window.innerWidth, vh = window.innerHeight;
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
