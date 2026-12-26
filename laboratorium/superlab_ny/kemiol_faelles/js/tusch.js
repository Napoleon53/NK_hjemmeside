/* =====================================================================
   tusch.js - eleven skriver paa maalekolben (klorin, haardhed, eddikesyre)

   Naar maalekolben er vendt, kan eleven skrive op til ti tegn paa glasset.
   Det er frivilligt. Feltet staar i panelet i det naeste trin, og siden
   altid, naar maalekolben er valgt.

   Teksten tegnes paa laerredet og bliver aldrig til HTML. Den ligger i
   M.TILSTAND.tusch, altsaa kun i elevens egen browser sammen med resten af
   forloebet, og Start forfra sletter den. I hydrogenperoxid er der ingen
   maalekolbe, og saa goer filen intet.

     NK.TUSCH.start(side)      efter indlaesningen
     NK.TUSCH.opdater(trin)    naar trinnet vises
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, T = NK.TEKST.tusch, KOLBE = "maalekolbe", MAKS = 10, side = null, skrevet = null, lukket = false;
    var SKRIFT = "\"Segoe Print\", \"Bradley Hand\", \"Chalkboard SE\", \"Marker Felt\", Caveat, \"Comic Sans MS\", cursive";

    /* Kun det, der kan ses, og hoejst ti tegn */
    function rens(t) { return Array.from(String(t || "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim()).slice(0, MAKS).join(""); }
    function kolbe() { return side && side.bord().g[KOLBE] || null; }
    function el(id) { return NK.el(id); }

    var S = NK.TUSCH = {
        MAKS: MAKS,
        rens: rens,
        tekst: function () { return rens(M.TILSTAND.tusch); },
        skriv: function (t) {
            t = rens(t);
            if (t) M.TILSTAND.tusch = t; else delete M.TILSTAND.tusch;
            return t;
        },
        opdater: function (trin) {
            var e = el("tusch"), k = kolbe();
            if (!e || !k) return;
            /* Trinnet lige efter vendingen */
            var id = trin ? trin.id : "", ny = k.blandetV > 20 && !S.tekst() && skrevet !== id && /^(pip25|fyldE)$/.test(id) && !!side.forloeb.erGjort("vend");
            /* Efter Skriv gaar feltet vaek, til kolben vaelges igen */
            var valgt = side.bord().valgt === KOLBE && k.blandetV > 20;
            if (!valgt) lukket = false;
            var vis = (ny || (valgt && !lukket)) && !NK.FORMAAL.aaben();
            if (e.hidden === !vis) return;
            e.hidden = !vis;
            if (vis) el("tusch-felt").value = S.tekst();
        },
        start: function (s) {
            side = s;
            if (!kolbe() || el("tusch")) return;
            var f = document.createElement("form");
            f.className = "tusch"; f.id = "tusch"; f.hidden = true; f.autocomplete = "off";
            f.innerHTML = '<label for="tusch-felt"></label><div class="svarraekke"><input type="text" id="tusch-felt" maxlength="' + MAKS + '" autocomplete="off" spellcheck="false"><button class="knap" type="submit"></button></div>';
            f.querySelector("label").textContent = T.spm;
            f.querySelector("input").placeholder = T.eksempel;
            f.querySelector("button").textContent = T.knap;
            f.addEventListener("submit", function (e) {
                e.preventDefault();
                var t = S.skriv(el("tusch-felt").value), tr = s.forloeb.nuTrin();
                skrevet = tr ? tr.id : null; lukket = true;
                s.besked(t ? T.skrevet : T.vaek, "god", 3);
                if (NK.Lyd && t) NK.Lyd.succes();
                el("tusch-felt").blur();
                S.opdater(tr);
            });
            el("hintboks").parentNode.insertBefore(f, el("hintboks").nextSibling);
        }
    };

    /* Paa glassets bug, over "250 mL". Skriften bliver mindre, til den er
       inde paa glasset, og foelger kolben, naar den vendes */
    var P = NK.Bord.prototype, foer = P.tegnGenstandHer, MIDT = { x: 33, y: 133, b: 51, str: 15 };
    P.tegnGenstandHer = function (ctx, gg, tid) {
        foer.call(this, ctx, gg, tid);
        var t = gg.navn === KOLBE && !gg.skjult ? S.tekst() : "", k, str, l;
        if (!t) return;
        /* To ord, der ellers blev smaa, faar hver sin linje */
        l = t.length > 6 && t.indexOf(" ") > 0 ? [t.slice(0, t.indexOf(" ")), t.slice(t.indexOf(" ") + 1)] : [t];
        k = gg.type.b / 66;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(MIDT.x * k - gg.anker.x, MIDT.y * k - gg.anker.y);
        ctx.rotate(-0.07);
        ctx.font = "700 100px " + SKRIFT;
        str = l.reduce(function (s, x) { return Math.min(s, (l.length > 1 ? 45 : MIDT.b) * k * 100 / ctx.measureText(x).width); }, (l.length > 1 ? 11.5 : MIDT.str) * k);
        ctx.font = "700 " + str.toFixed(2) + "px " + SKRIFT;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineJoin = "round"; ctx.lineWidth = str * 0.16;
        ctx.strokeStyle = "rgba(14, 18, 26, 0.55)";
        ctx.fillStyle = "#ffffff";
        l.forEach(function (x, i) {
            var y = l.length > 1 ? (i - 0.95) * str * 1.0 : 0;
            ctx.strokeText(x, 0, y); ctx.fillText(x, 0, y);
        });
        ctx.restore();
    };
}());
