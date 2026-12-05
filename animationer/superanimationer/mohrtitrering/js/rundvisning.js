/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Fane 1 slutter med at pege paa de andre faner. Samme kode
   som i sc1.1, sc5.1, sc5.2, sc5.4 og sc6.2; kun TURE er ny.

   Hvert trin er en CSS-selector plus en titel og en kort tekst. Dele af
   laerredet har et usynligt felt oven paa sig, som fanen selv flytter paa
   plads (saetAnker i fane.js og sim_*.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    /* Siden kan vaere skaleret (../faelles/skala.js) */
    function rekt(e) {
        var r = e.getBoundingClientRect(), z = window.NK_SKALA || 1;
        return { left: r.left / z, top: r.top / z, right: r.right / z, bottom: r.bottom / z, width: r.width / z, height: r.height / z };
    }

    var TURE = {
        "fane-tit": [
            { sel: "#tit-skort", titel: "Opgaven", tekst: "Kortet siger, hvad du skal gøre, eller stiller et spørgsmål. Vælg et svar, og tryk på Indsend svar." },
            { sel: "#tit-laerred", titel: "Titreringen", tekst: "Det, du skal bruge nu, har en gul ramme. Kolben viser Cl⁻ og indikatoren, og arket til højre samler det, du har fundet ud af." },
            { sel: "#fane-tit .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#tit-raekke", titel: "Opgaverne", tekst: "Opgaverne låses op én ad gangen. Start forfra begynder opgaven igen. En stjerne betyder, at du løste den uden fejl og uden at se svaret." },
            { sel: ".indikatorvalg", titel: "Indikatoren", tekst: "I dag bruges dichlorfluorescein, som bliver lyserød. Mohr brugte kaliumchromat, som bliver rødbrun." }
        ],
        "fane-ber": [
            { sel: "#ber-skort", titel: "Opgaven", tekst: "Kortet stiller et spørgsmål. Skriv tallet i feltet, og tryk på Indsend svar." },
            { sel: "#ber-laerred", titel: "Beregningen", tekst: "Tallene står på skiltene i samme farve som på arket. Arket viser beregningen i fire trin. Feltet med spørgsmålstegn er det, du skal finde." },
            { sel: "#fane-ber .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#ber-raekke", titel: "Opgaverne", tekst: "Efter chipsene vælger du selv prøverne på bordet. Én prøve er nok til at gå videre. Nye tal giver en ny måling, når opgaven er løst." }
        ],
        "fane-fejl": [
            { sel: "#fejl-skort", titel: "Opgaven", tekst: "Kortet siger, hvad du skal gøre, eller stiller et spørgsmål. Vælg et svar, og tryk på Indsend svar." },
            { sel: "#fejl-laerred", titel: "Kolbe A og kolbe B", tekst: "Kolbe A er titreret rigtigt. Du hælder selv bægerglasset i kolbe B og titrerer den. Tabellen til højre sammenligner de to kolber." },
            { sel: "#fane-fejl .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#fejl-raekke", titel: "Opgaverne", tekst: "Opgaverne låses op én ad gangen. Start forfra begynder opgaven igen. En stjerne betyder, at du løste opgaven uden at se svaret." }
        ],
        "fane-spil": [
            { sel: "#spil-skort", titel: "Spillet", tekst: "Åbn hanen, og luk den, når der kommer farvede skyer. Tilsæt derefter én dråbe ad gangen, og klik på kolben ved omslaget. Spil på tid giver point og en plads på listen. Øv uden tid har intet tidspres." },
            { sel: "#spil-laerred", titel: "Buretten og kolben", tekst: "Hver prøve har sit eget forbrug. Omslaget er den første dråbe, der giver farve." }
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
        var r = rekt(liste[0]);
        var top = r.top, left = r.left, right = r.right, bottom = r.bottom;
        for (var i = 1; i < liste.length; i++) {
            var r2 = rekt(liste[i]);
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
        var z = window.NK_SKALA || 1, vb = window.innerWidth / z, vh = window.innerHeight / z;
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
        aktiv: function () { return erAktiv; },
        ture: TURE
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
