/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Samme kode som i sc5.2; kun TURE er ny. Dele af laerredet
   (glassene, proeven og kortet) har et usynligt felt oven paa sig, som
   bordet selv flytter paa plads (saetAnker i js/bord.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var TURE = {
        "fane-forsoeg": [
            { sel: "#forsoeg-tb", titel: "Papirkortet", tekst: "Papirkortet øverst i scenen siger, hvad du skal gøre. Vælg et svar, og tryk Indsend svar. Giv et hint giver et hint." },
            { sel: "#forsoeg-anker-glas", titel: "Glassene", tekst: "Vand til venstre, heptan til højre. Mærket over glasset siger, om væsken er polær eller upolær. Klik på et glas for at ryste det." },
            { sel: "#forsoeg-anker-proeve", titel: "Prøven", tekst: "Træk pipetten (eller spatlen) ned i et af glassene." },
            { sel: "#forsoeg-anker-kort", titel: "Formlen", tekst: "Strukturformlen for stoffet. Her klikker du på de polære grupper." },
            { sel: "#forsoeg-skema", titel: "Skemaet", tekst: "Det, du ser i glassene, og dit svar skrives her. Klik på et stof for at teste det." },
            { sel: "#teoriknap", titel: "Teori", tekst: "Polære grupper og carbonkæder kort forklaret." },
            { sel: ".faneknapper", titel: "Fane 2", tekst: "På fanen Gæt polaritet gætter du først, og så viser forsøget svaret." }
        ],
        "fane-gaet": [
            { sel: "#gaet-anker-kort", titel: "Formlen", tekst: "Klik på de polære grupper. Søjlen tæller de polære grupper og C-atomerne." },
            { sel: "#gaet-tb", titel: "Papirkortet", tekst: "Vælg polært eller upolært på papirkortet, og tryk Indsend svar. Giv et hint giver et hint og derefter svaret." },
            { sel: "#gaet-anker-glas", titel: "Glassene", tekst: "Test dit svar ved at trække pipetten ned i det glas, som svaret passer til. Forsøget viser, om du har ret." },
            { sel: "#gaet-runde", titel: "Runden", tekst: "En runde har ti stoffer, fem polære og fem upolære. Rekorden huskes." },
            { sel: "#gaet-sorteret", titel: "Sorteret", tekst: "Stofferne, du har testet, sorteret i polære og upolære." }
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
        /* skala.js: maalene er i skaermens punkter, siden i uskalerede */
        var z = window.NK_SKALA || 1;
        top /= z; left /= z; right /= z; bottom /= z;
        return { top: top, left: left, right: right, bottom: bottom, width: right - left, height: bottom - top };
    }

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
        TURE: TURE,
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
