/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Samme kode som i sc7.5, sc1.4 og sc8.6; kun TURE er ny.

   Hvert trin er en CSS-selector plus en titel og en kort tekst. Dele af
   laerredet har et usynligt felt oven paa sig, som fanen selv flytter paa
   plads (saetAnker i fane.js og sim_*.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var TURE = {
        "fane-p": [
            { sel: "#p-skort", titel: "Opgaven", tekst: "Kortet øverst siger, hvad du skal nu. Vælg et svar på et spørgsmål, og tryk Indsend svar. Blinker kortet, skal du først gøre det, kortet siger." },
            { sel: "#p-anker-figur", titel: "Figuren", tekst: "Molekylerne i beholderen er sorteret, så de kan tælles. Hvert stof har en søjle under sin formel i reaktionsskemaet. Orange viser indgrebet, og blåt viser, hvordan ligevægten modvirker det." },
            { sel: "#p-tavle", titel: "Forklaringen", tekst: "Forklaringen vokser med én linje ad gangen. I de sidste opgaver vælger du selv ordene." },
            { sel: "#p-status", titel: "Hjælpen", tekst: "Knappen Giv et hint giver ét hint ad gangen og til sidst svaret." },
            { sel: "#p-rad", titel: "Opgaverne", tekst: "Én opgave ad gangen. Du kan altid vælge en løst opgave igen." },
            { sel: ".faneknapper", titel: "De andre faner", tekst: "På fane 2 ser du det samme i blodet. På fane 3 og 4 forklarer du det med Y og K." }
        ],
        "fane-b": [
            { sel: "#b-skort", titel: "Opgaven", tekst: "Kortet øverst siger, hvad du skal nu. Vælg et svar på et spørgsmål, og tryk Indsend svar. Blinker kortet, skal du først gøre det, kortet siger." },
            { sel: "#b-anker-figur", titel: "Figuren", tekst: "Hæmoglobin (Hb) og dioxygen (O₂) i en lille portion blod, sorteret, så de kan tælles. Orange viser indgrebet, og blåt viser, hvordan ligevægten modvirker det." },
            { sel: "#b-tavle", titel: "Forklaringen", tekst: "Forklaringen vokser med én linje ad gangen. I de sidste opgaver vælger du selv ordene." },
            { sel: "#b-status", titel: "Hjælpen", tekst: "Knappen Giv et hint giver ét hint ad gangen og til sidst svaret." },
            { sel: "#b-rad", titel: "Opgaverne", tekst: "Én opgave ad gangen. Du kan altid vælge en løst opgave igen." },
            { sel: ".faneknapper", titel: "De andre faner", tekst: "På fane 3 og 4 forklarer du indgreb med Y og K." }
        ],
        "fane-i": [
            { sel: "#i-skort", titel: "Opgaven", tekst: "Kortet øverst siger, hvad du skal nu. Vælg et svar på et spørgsmål, og tryk Indsend svar. Blinker kortet, skal du først gøre det, kortet siger." },
            { sel: "#i-anker-figur", titel: "Arket", tekst: "Reaktionsskemaet og reaktionsbrøken Y. Orange viser indgrebet, og blåt viser, hvad reaktionen gør." },
            { sel: "#i-anker-tallinje", titel: "Tallinjen", tekst: "Y er brøkens værdi lige nu. K er brøkens værdi ved ligevægt. Reaktionen forløber, til Y står ved K." },
            { sel: "#i-tavle", titel: "Forklaringen", tekst: "Forklaringen vokser med én linje ad gangen. I de sidste opgaver vælger du selv ordene." },
            { sel: "#i-status", titel: "Hjælpen", tekst: "Knappen Giv et hint giver ét hint ad gangen og til sidst svaret." },
            { sel: "#i-rad", titel: "Opgaverne", tekst: "Én opgave ad gangen. Du kan altid vælge en løst opgave igen." },
            { sel: ".faneknapper", titel: "De andre faner", tekst: "På fane 4 regner du Y ud." }
        ],
        "fane-r": [
            { sel: "#r-skort", titel: "Opgaven", tekst: "Kortet øverst siger, hvad du skal nu. Vælg et svar på et spørgsmål, og tryk Indsend svar. Blinker kortet, skal du først gøre det, kortet siger." },
            { sel: "#r-anker-figur", titel: "Arket", tekst: "Koncentrationerne og reaktionsbrøken Y. Når kortet beder om det, klikker du tallene ind i brøken ét ad gangen." },
            { sel: "#r-anker-tallinje", titel: "Tallinjen", tekst: "Når du har regnet Y ud, står Y på tallinjen ved siden af K." },
            { sel: "#r-tavle", titel: "Forklaringen", tekst: "Forklaringen vokser med én linje ad gangen." },
            { sel: "#r-status", titel: "Hjælpen", tekst: "Knappen Giv et hint giver ét hint ad gangen og til sidst svaret." },
            { sel: "#r-rad", titel: "Opgaverne", tekst: "Én opgave ad gangen. Du kan altid vælge en løst opgave igen." },
            { sel: ".faneknapper", titel: "De andre faner", tekst: "På fane 1 og 2 kan du øve indgreb uden Y og K." }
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
