/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Fane 1 slutter med at pege paa de andre faner. Samme kode
   som i sc1.1, sc5.1, sc5.2 og sc5.4; kun TURE er ny.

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
        "fane-kar": [
            { sel: "#kar-skort", titel: "Opgaven", tekst: "Kortet siger, hvad du skal gøre, eller stiller et spørgsmål. Vælg et svar, og tryk på Indsend svar." },
            { sel: "#kar-laerred", titel: "Forsøget", tekst: "Det, du skal bruge nu, har en gul ramme. Arket til højre viser stofmængden, volumenet og koncentrationen." },
            { sel: "#fane-kar .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#kar-raekke", titel: "Opgaverne", tekst: "Opgaverne låses op én ad gangen. Start forfra begynder opgaven igen. En stjerne betyder, at du løste den uden fejl og uden at se svaret." }
        ],
        "fane-glas": [
            { sel: "#glas-skort", titel: "Opgaven", tekst: "Kortet siger, hvad du skal gøre, eller stiller et spørgsmål. Vælg et svar, og tryk på Indsend svar." },
            { sel: "#glas-laerred", titel: "Forsøget", tekst: "Kuglerne i et glas viser stofmængden. Luppen viser lige meget væske fra hvert glas, så ionerne i den viser koncentrationen." },
            { sel: "#fane-glas .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#glas-raekke", titel: "Opgaverne", tekst: "Opgaverne låses op én ad gangen. Start forfra begynder opgaven igen. En stjerne betyder, at du løste den uden fejl og uden at se svaret." }
        ],
        "fane-kolbe": [
            { sel: "#kolbe-skort", titel: "Opgaven", tekst: "Kortet siger, hvad du skal gøre, eller stiller et spørgsmål. Vælg et svar, og tryk på Indsend svar." },
            { sel: "#kolbe-laerred", titel: "Forsøget", tekst: "Arket til højre viser beregningen linje for linje. Feltet med spørgsmålstegn er det, du skal finde." },
            { sel: "#fane-kolbe .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#kolbe-raekke", titel: "Opgaverne", tekst: "Opgaverne låses op én ad gangen. Start forfra begynder opgaven igen. En stjerne betyder, at du løste den uden fejl og uden at se svaret." }
        ],
        "fane-fortynd": [
            { sel: "#fortynd-skort", titel: "Opgaven", tekst: "Kortet siger, hvad du skal gøre, eller stiller et spørgsmål. Vælg et svar, og tryk på Indsend svar." },
            { sel: "#fortynd-laerred", titel: "Forsøget", tekst: "Kuglerne er det opløste stof. Der er lige mange før og efter fortyndingen." },
            { sel: "#fane-fortynd .om-knapper", titel: "Hint", tekst: "Sidder du fast, så tryk på Giv et hint. Efter tre hint kan du se svaret." },
            { sel: "#fortynd-raekke", titel: "Opgaverne", tekst: "Opgaverne låses op én ad gangen. Start forfra begynder opgaven igen. En stjerne betyder, at du løste den uden fejl og uden at se svaret." }
        ],
        "fane-spil": [
            { sel: "#spil-skort", titel: "Spillet", tekst: "Vælg en pipette og en målekolbe, så fortyndingen giver koncentrationen på kortet. Spil på tid giver point og en plads på listen. Øv uden tid har intet tidspres." },
            { sel: "#spil-laerred", titel: "Pipetterne og kolberne", tekst: "Opløsningen bliver lige så mange gange tyndere, som kolben er større end pipetten." }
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
