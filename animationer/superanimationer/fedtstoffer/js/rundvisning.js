/* =====================================================================
   rundvisning.js - spotlight-rundvisning paa hjaelpeknappen

   Viser rundt paa den fane, man staar paa: ét element ad gangen med en
   kort tekst. Fane 1 slutter med at pege paa fane 2. Samme kode som i
   sc1.1, sc5.2 og sc4.1; kun TURE er ny.

   Hvert trin er en CSS-selector plus en titel og en kort tekst. Dele af
   laerredet (glycerol, fliserne, glassene, skabet, vinduet og zoomvinduet)
   har et usynligt felt oven paa sig, som fanen selv flytter paa plads
   (saetAnker i sim_fabrik.js og sim_koele.js).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var TURE = {
        "fane-fabrik": [
            { sel: "#fabrik-anker-fliser", titel: "Fedtsyrerne", tekst: "Fire fedtsyrer med 18 C-atomer. Når du har fundet ud af, om en fedtsyre er mættet eller umættet, står det på dens flise." },
            { sel: "#fabrik-anker-glycerol", titel: "Glycerol", tekst: "Glycerol er en alkohol. Fedtsyrerne bindes til dens OH-grupper." },
            { sel: "#fabrik-skort", titel: "Kortet", tekst: "Kortet stiller ét spørgsmål ad gangen. I ordrerne siger kunden, hvor fedtet skal være fast eller flydende, og du trykker Indsend svar, når der sidder tre fedtsyrer på glycerol." },
            { sel: "#fabrik-ordrer", titel: "Opgaverne", tekst: "Først Fedtsyrerne og Byg et fedtstof, så de fem ordrer. Et flueben viser, at en opgave er klaret eller en ordre leveret." },
            { sel: "#fabrik-fedt-kort", titel: "Dit fedtstof", tekst: "Kortet viser smeltepunktet og tilstanden fire steder i køkkenet. Grøn betyder, at fedtet er, som kunden vil have det." },
            { sel: "#fabrik-anker-glas", titel: "Glasset", tekst: "Dit fedtstof ved 20 °C. Det følger med over på fane 2." },
            { sel: "#fabrik-forfra", titel: "Start forfra", tekst: "Knappen starter hele fanen forfra med Fedtsyrerne og tager fedtsyrerne af glycerol." },
            { sel: "#teoriknap", titel: "Teori", tekst: "Esterbindingen, mættet og umættet fedt og knækkene kort forklaret." },
            { sel: ".faneknapper", titel: "Fast eller flydende?", tekst: "På fane 2 sætter du fedtstofferne i fryseren, i køleskabet, på bordet eller i solen." }
        ],
        "fane-koele": [
            { sel: "#koele-liste", titel: "Opgaverne", tekst: "Opgaverne står i rækken. En ny opgave låses op, når den forrige er løst." },
            { sel: "#koele-skort", titel: "Opgaven", tekst: "Kortet stiller ét spørgsmål ad gangen. Gæt først, om fedtet er fast, delvist fast eller flydende. Bagefter trækker du glasset derhen og ser selv." },
            { sel: "#koele-anker-skab", titel: "Fryser og køleskab", tekst: "Fryseren er −18 °C og køleskabet 5 °C. Der er plads til to glas i fryseren og tre i køleskabet." },
            { sel: "#koele-anker-vindue", titel: "I solen", tekst: "I vindueskarmen er det 35 °C." },
            { sel: "#koele-anker-zoom", titel: "Molekylerne", tekst: "Vinduet viser molekylerne i glasset helt tæt på. Hver kæde er en fedtsyre i sin farve, og molekylerne i fast fedt ligger i rækker." },
            { sel: "#koele-dekl", titel: "Varedeklarationen", tekst: "Varedeklarationen viser, hvor mange af fedtsyrerne i glasset der er mættede, monoumættede og polyumættede. Farverne er kædernes farver i vinduet." },
            { sel: "#koele-frileg", titel: "Fri leg", tekst: "Med Fri leg kan du flytte alle glassene. Knappen bringer dig tilbage til opgaven." }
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
        /* Kun det, der er paa skaermen nu, saa tallet 3/7 passer */
        trin = liste.filter(function (t) { return !!samletRect(t.sel); });
        if (!trin.length) return;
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
