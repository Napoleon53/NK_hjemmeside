/* =====================================================================
   bonus.js - den aabne bonusopgave: Hvor meget natriumchlorid er der i
   oejenskyllevandet?

   Kortet staar altid i panelet, og flasken staar altid paa hylden. Der er
   ingen trin og ingen pile. Eleven titrerer selv og skriver sin
   masseprocent. Tallet bedoemmes mod elevens egen titrering, og et gaet
   uden en titrering bliver afvist. app.js kalder start og puls.

   M.TILSTAND.bonus er masseprocenten i den seneste titrering af
   oejenskyllevand, der naaede omslaget. R.SVAR.bonus er elevens svar.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, FS = NK.FORSOEG, T = NK.TEKST.bonus, side = null, hint = false, sidst = null, faerdigFoer = null;

    function el(id) { return NK.el(id); }
    function skriv(id, t) { if (el(id).textContent !== t) el(id).textContent = t; el(id).hidden = !t; }

    /* Masseprocenten, som titreringen under buretten viser lige nu */
    function maaltNu(b) {
        var c = M.glas(b), mL = c && c !== b.g.affald ? FS.oeje(c) : 0;
        if (mL < 1 || b.g.buret.taendt || !M.omslag(c)) return null;
        return M.titrant(c) * NK.FLASKER.c / 1000 * 58.44 / mL * 100;
    }
    function resultat(x) {
        return T.slut.replace("{x}", M.komma(x, 2)) + (Math.abs(x - 0.9) > 0.06 ? " " + T.slutStor : "");
    }
    function vis(faerdig) {
        var loest = R.har("bonus"), laast = !faerdig && !!NK.SIKKER && !!NK.SIKKER.findes && NK.SIKKER.til();
        var h = [loest, laast, hint].join();
        if (h === sidst) return;
        sidst = h;
        el("bonus-form").hidden = loest;
        el("bonus-hintknap").hidden = loest;
        el("bonus-hintknap").textContent = NK.TEKST.knapper[hint ? "skjulHint" : "hint"];
        el("bonus-hintknap").setAttribute("aria-expanded", String(hint));
        skriv("bonus-hint", hint && !loest ? T.hint : "");
        skriv("bonus-laast", laast && !loest ? T.laast : "");
        el("bonus-rigtigt").hidden = !loest;
        el("bonus-resultat").textContent = loest ? resultat(R.SVAR.bonus.tal) : "";
    }
    function indsend() {
        var s = el("bonus-felt").value.replace(/\s|%/g, "").replace(".", ","), x = parseFloat(s.replace(",", ".")), maalt = M.TILSTAND.bonus;
        if (!/^\d+(,\d+)?$/.test(s)) return skriv("bonus-fejl", T.tom);
        if (typeof maalt !== "number") return skriv("bonus-fejl", T.foerst);
        if (!/,\d\d/.test(s)) return skriv("bonus-fejl", T.dec);
        if (Math.abs(x - maalt) > 0.03 * maalt + 0.005) return skriv("bonus-fejl", T.forkert);
        skriv("bonus-fejl", "");
        R.SVAR.bonus = { tal: x, tekst: s + " %" };
        if (NK.Lyd) NK.Lyd.succes();
        side.opdaterPanel();
        side.gemNu();
        vis(true);
    }

    NK.BONUS = {
        start: function (s) {
            var k = document.createElement("details"), F = NK.TEKST.forstaaord, R0 = NK.TEKST.regn;
            side = s;
            k.className = "kort foldkort"; k.id = "bonus-kort";
            k.innerHTML = '<summary><h2><span id="bonus-titel"></span></h2></summary><p class="bonus-spm" id="bonus-spm"></p><p class="besked" id="bonus-tekst"></p>' +
                '<p class="besked" id="bonus-laast" hidden></p>' +
                '<form class="svarform" id="bonus-form"><p class="spm" id="bonus-feltspm"></p><div class="svarraekke"><input type="text" id="bonus-felt" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="enhed">%</span>' +
                '<button class="knap blaa" type="submit" id="bonus-indsend"></button></div><p class="svar-hint" id="bonus-fejl" hidden aria-live="polite"></p></form>' +
                '<div class="knaprad"><button class="knap" type="button" id="bonus-hintknap" aria-controls="bonus-hint"></button></div><p class="hintboks" id="bonus-hint" hidden></p>' +
                '<div class="forstaa-rigtigt" id="bonus-rigtigt" hidden aria-live="polite"><b></b><p id="bonus-resultat"></p></div>';
            el("skema-kort").parentNode.insertBefore(k, el("skema-kort"));
            el("bonus-titel").textContent = T.titel; el("bonus-spm").textContent = T.spm; el("bonus-tekst").textContent = T.tekst;
            el("bonus-feltspm").textContent = T.felt; el("bonus-felt").placeholder = R0.pladsholder; el("bonus-felt").setAttribute("aria-label", T.felt);
            el("bonus-indsend").textContent = R0.indsend; el("bonus-rigtigt").firstChild.textContent = F.rigtigt;
            el("bonus-form").addEventListener("submit", function (e) { e.preventDefault(); indsend(); });
            el("bonus-hintknap").addEventListener("click", function () { hint = !hint; vis(!side.forloeb.nuTrin()); });
            vis(!s.forloeb.nuTrin());
        },
        /* Ti gange i sekundet, med det aktuelle trin (null: alt er gjort) */
        puls: function (b, trin) {
            var x = maaltNu(b), f = !trin;
            if (x !== null) M.TILSTAND.bonus = x;
            /* Er chipsene klaret, aabner kortet sig selv. Start forfra lukker det */
            if (f !== faerdigFoer) {
                el("bonus-kort").open = f;
                if (!f) { hint = false; el("bonus-felt").value = ""; skriv("bonus-fejl", ""); }
                faerdigFoer = f;
            }
            vis(f);
        }
    };
}());
