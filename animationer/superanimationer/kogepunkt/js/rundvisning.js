/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Fane 1 slutter med at pege paa de andre faner. Samme kode
   som i sc1.1, sc1.2, sc5.1 og sc5.2; kun TURE er ny.

   Hvert trin er en CSS-selector plus en titel og en kort tekst. Dele af
   laerredet (hylden, kammeret, termometeret, zoomvinduerne og badet) har
   et usynligt felt oven paa sig, som fanen selv flytter paa plads
   (saetAnker i sim_varm.js, sim_form.js og sim_spil.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var TURE = {
        "fane-varm": [
            { sel: "#varm-raekke", titel: "Opgaverne", tekst: "Fanen har fem opgaver. En ny opgave låses op, når den forrige er løst. Fri leg giver adgang til alle glassene." },
            { sel: "#varm-anker-hylde", titel: "Hylden", tekst: "Elleve alkaner i glas med prop ved stuetemperatur. En gas fylder hele glasset. I opgave 2 sætter du dem selv frem på hylden, én række ad gangen." },
            { sel: "#varm-anker-kammer", titel: "Kammeret", tekst: "Glasset i kammeret har den temperatur, termometeret viser. Når stoffet koger, fylder gassen ballonen." },
            { sel: "#varm-anker-termometer", titel: "Termometeret", tekst: "Træk i håndtaget for at varme op eller køle ned, når kortet beder om det. Piletasterne ændrer temperaturen én grad ad gangen, og med Skift ti grader." },
            { sel: "#varm-anker-zoom", titel: "Molekylerne", tekst: "Hver kugle er et C-atom med dets H-atomer. Grå er fast stof, orange væske og blå gas." },
            { sel: "#varm-kurve-ark", titel: "Kurven", tekst: "Når du har fundet et kogepunkt, trækker du det ind på kurven. Den grønne linje er stuetemperatur." },
            { sel: "#varm-skort", titel: "Kortet", tekst: "Kortet stiller ét spørgsmål ad gangen. Knappen Indsend svar sender dit svar, og den gule knap giver et hint og derefter svaret." },
            { sel: "#teoriknap", titel: "Teori", tekst: "Kogepunkt, londonbindinger, kædelængde og form kort forklaret." },
            { sel: ".faneknapper", titel: "De andre faner", tekst: "På fanen Forgrenede kæder undersøger du tre stoffer med samme formel. På fanen Hvem koger først? gætter du, hvilket stof i en blanding der koger først." }
        ],
        "fane-form": [
            { sel: "#form-raekke", titel: "Opgaverne", tekst: "Fanen har tre opgaver om stoffer med formlen C₅H₁₂. En ny opgave låses op, når den forrige er løst." },
            { sel: "#form-skort", titel: "Kortet", tekst: "Kortet stiller ét spørgsmål ad gangen. Knappen Indsend svar sender dit svar, og den gule knap giver et hint og derefter svaret." },
            { sel: "#form-anker-stativ", titel: "Stativet", tekst: "Et glas, der venter, står i stativet. Du trækker det selv ned i vandbadet." },
            { sel: "#form-anker-bad", titel: "Vandbadet", tekst: "Glassene i vandbadet har samme temperatur. Når et stof koger, fylder gassen ballonen på glasset." },
            { sel: "#form-anker-zoom", titel: "Molekylerne", tekst: "Hvert vindue viser molekylerne i ét glas. Over vinduet står stoffets navn og zigzagformel og kogepunktet, når det kendes." },
            { sel: "#form-anker-termometer", titel: "Termometeret", tekst: "Når kortet beder dig varme vandbadet op, kommer der et håndtag på termometeret. Træk det op." }
        ],
        "fane-spil": [
            { sel: "#spil-anker-zoom", titel: "Blandingen", tekst: "Glasset indeholder to eller tre alkaner, og hver alkan har sin egen farve." },
            { sel: "#spil-skort", titel: "Papirkortet", tekst: "Kortet øverst i scenen spørger, hvilket stof der koger først. Du kan også vælge ved at klikke på et molekyle." },
            { sel: "#spil-anker-kammer", titel: "Kammeret", tekst: "Når du har indsendt dit svar, varmer kammeret op, til det første stof er kogt væk." },
                        { sel: "#spil-runde", titel: "Runden", tekst: "En runde består af ni blandinger på tre niveauer, og din rekord bliver gemt." }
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
