/* =====================================================================
   forstaa.js - "Forstaa forsoeget": spoergsmaal om farverne og kemien

   Ét spoergsmaal ad gangen i sit eget vindue. Eleven vaelger et svar og
   trykker Indsend svar. Er det forkert, kommer der et hint om netop det
   svar, og der kan proeves igen. Er det rigtigt, kommer forklaringen.
   Delen er frivillig og kan aabnes hele tiden; naar titreringen er
   faerdig, bliver kortet i panelet fremhaevet.

   Filen kender ingen af forsoegets ord. De staar i js/tekst.js:
     forstaa: {
       om: "...", kan: ["...", ...],
       spm: [{ sp, figur: [{ mM, navn }], fast: true, efter: "forklaring",
               valg: [{ t, mM, hint }] }]
     }
   Det rigtige svar er det, der ikke har et hint. Med mM vises svaret som en
   kolbe med det indhold, tegnet af bordet selv, saa farven er den, eleven
   ser i forsoeget. fast: svarene blandes ikke.

     NK.FORSTAA.start(side), .opdater(faerdig), .aabn()
   Det, der er svaret, staar i M.TILSTAND.forstaa = { nr: antal forsoeg }.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, T = NK.TEKST.forstaaord, D = NK.TEKST.forstaa, side = null, nu = null, sidstFaerdig = false;
    function el(id) { return NK.el(id); }
    function stand() { return M.TILSTAND.forstaa || {}; }
    function antal() { return Object.keys(stand()).length; }
    function foerste() { for (var i = 0; i < D.spm.length; i++) if (!stand()[i]) return i; return D.spm.length; }
    function lav(slags, klasse, tekst) { var e = document.createElement(slags); if (klasse) e.className = klasse; if (tekst !== undefined) e.textContent = tekst; return e; }

    /* En kolbe med indholdet mM. Den er bordets egen, bare paa et lille laerred */
    function kolbe(mM) {
        var c = document.createElement("canvas"), g = side.bord().g.kolbe1, t = g.type, k = g.skala || 1, px = 2, luft = 6, H = 128, z = H / (t.h * k + 2 * luft);
        c.width = Math.round((t.b * k + 2 * luft) * z * px); c.height = H * px;
        c.style.height = H + "px";
        var gg = Object.create(g), ctx = c.getContext("2d");
        gg.p = { x: g.anker.x * k + luft, y: g.anker.y * k + luft, v: 0 };
        gg.indhold = NK.Stof.lav({ V: 130, T: 20, mM: mM });
        gg.lag = null; gg.fase2 = null; gg.bund = 0; gg.nr = null; gg.flager = null; gg.svaev = null;
        ctx.scale(z * px, z * px);
        NK.Tegning.tegnBeholder(ctx, gg, 0, {});
        c.setAttribute("aria-hidden", "true");
        return c;
    }
    function bland(v) { for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = v[i]; v[i] = v[j]; v[j] = x; } return v; }

    function vis(i) {
        nu = { i: i, valgt: null, forsoeg: 0, faerdig: false };
        var krop = el("forstaa-krop"), q = D.spm[i];
        krop.textContent = "";
        el("forstaa-nr").textContent = q ? T.nr.replace("{i}", i + 1).replace("{n}", D.spm.length) : "";
        if (!q) { slut(krop); return; }
        krop.appendChild(lav("p", "forstaa-sp", q.sp));
        if (q.figur) {
            var f = lav("div", "forstaa-figur");
            q.figur.forEach(function (x) { var b = lav("figure"); b.appendChild(kolbe(x.mM)); if (x.navn) b.appendChild(lav("figcaption", "", x.navn)); f.appendChild(b); });
            krop.appendChild(f);
        }
        var billeder = !!q.valg[0].mM, liste = lav("div", "forstaa-valg" + (billeder ? " kolber" : ""));
        liste.setAttribute("role", "radiogroup"); liste.setAttribute("aria-label", q.sp);
        (q.fast || billeder ? q.valg.slice() : bland(q.valg.slice())).forEach(function (v) {
            var k = lav("button", "forstaa-svar");
            k.type = "button"; k.setAttribute("role", "radio"); k.setAttribute("aria-checked", "false");
            if (v.mM) k.appendChild(kolbe(v.mM));
            k.appendChild(lav("span", "", v.t));
            k.addEventListener("click", function () {
                if (nu.faerdig || k.disabled) return;
                nu.valgt = { v: v, k: k };
                Array.prototype.forEach.call(liste.children, function (x) { x.setAttribute("aria-checked", String(x === k)); });
                el("forstaa-hint").hidden = true;
                el("forstaa-knap").disabled = false;
            });
            liste.appendChild(k);
        });
        krop.appendChild(liste);
        var h = lav("p", "svar-hint"); h.id = "forstaa-hint"; h.hidden = true; h.setAttribute("aria-live", "polite"); krop.appendChild(h);
        var r = lav("div", "forstaa-rigtigt"); r.id = "forstaa-rigtigt"; r.hidden = true; r.setAttribute("aria-live", "polite"); krop.appendChild(r);
        var kn = el("forstaa-knap");
        kn.textContent = T.indsend; kn.disabled = true;
        el("forstaa").firstElementChild.scrollTop = 0;
    }
    function svar() {
        if (nu.i >= D.spm.length) { luk(); return; }
        if (nu.faerdig) { vis(nu.i + 1); return; }
        if (!nu.valgt) return;
        nu.forsoeg++;
        var x = nu.valgt, q = D.spm[nu.i], h = el("forstaa-hint"), r = el("forstaa-rigtigt");
        nu.valgt = null;
        if (x.v.hint) {
            x.k.classList.add("forkert"); x.k.disabled = true; x.k.setAttribute("aria-checked", "false");
            h.textContent = x.v.hint; h.hidden = false;
            el("forstaa-knap").disabled = true;
            return;
        }
        nu.faerdig = true;
        x.k.classList.add("ret");
        h.hidden = true;
        r.appendChild(lav("b", "", T.rigtigt)); r.appendChild(lav("p", "", q.efter));
        r.hidden = false;
        if (NK.Lyd) NK.Lyd.succes();
        var st = M.TILSTAND.forstaa = stand();
        if (!st[nu.i]) st[nu.i] = nu.forsoeg;
        el("forstaa-knap").textContent = nu.i === D.spm.length - 1 ? T.sidste : T.naeste;
        el("forstaa-knap").focus({ preventScroll: true });
        r.scrollIntoView({ block: "nearest" });
        kortet();
    }
    function slut(krop) {
        var st = stand(), foerst = Object.keys(st).filter(function (i) { return st[i] === 1; }).length;
        krop.appendChild(lav("p", "forstaa-sp", T.kan));
        var u = lav("ul", "forstaa-kan");
        D.kan.forEach(function (t) { u.appendChild(lav("li", "", t)); });
        krop.appendChild(u);
        krop.appendChild(lav("p", "", T.foerst.replace("{a}", foerst).replace("{n}", D.spm.length)));
        var k = lav("button", "knap", T.igen);
        k.type = "button"; k.id = "forstaa-igen";
        k.addEventListener("click", function () { delete M.TILSTAND.forstaa; kortet(); vis(0); });
        krop.appendChild(k);
        el("forstaa-knap").textContent = T.luk; el("forstaa-knap").disabled = false;
    }
    function luk() { el("forstaa").classList.remove("vis"); }
    function kortet() {
        var a = antal(), n = D.spm.length;
        el("forstaa-antal").textContent = a ? a + "/" + n : "";
        el("forstaa-aabn").textContent = !a ? T.begynd : a < n ? T.fortsaet : T.se;
    }

    NK.FORSTAA = {
        aabn: function () { side.lukOverlay(); vis(foerste()); el("forstaa").classList.add("vis"); },
        nu: function () { return nu; },
        opdater: function (faerdig) {
            if (!side) return;
            kortet();
            if (faerdig === sidstFaerdig) return;
            sidstFaerdig = faerdig;
            el("forstaa-kort").classList.toggle("fremhaev", faerdig && antal() < D.spm.length);
            el("panel").classList.toggle("forstaar", faerdig);
            if (faerdig) el("forstaa-kort").open = true;
        },
        start: function (s) {
            side = s;
            if (el("forstaa")) { kortet(); return; }
            var o = lav("div", "overlay"), k = lav("details", "kort foldkort");
            o.id = "forstaa";
            o.innerHTML = '<div class="overlay-boks forstaa-boks" role="dialog" aria-labelledby="forstaa-titel"><button class="ikonknap journal-kryds" id="forstaa-luk" type="button">&times;</button>' +
                '<h2 id="forstaa-titel"></h2><p class="forstaa-nr" id="forstaa-nr"></p><div id="forstaa-krop"></div><div class="knapper"><button class="knap blaa" id="forstaa-knap" type="button"></button></div></div>';
            document.body.appendChild(o);
            k.id = "forstaa-kort";
            k.innerHTML = '<summary><h2><span></span> <span class="taeller" id="forstaa-antal"></span></h2></summary><p class="besked" id="forstaa-om"></p><button class="knap blaa" id="forstaa-aabn" type="button"></button>';
            k.querySelector("h2 span").textContent = T.titel;
            el("skema-kort").parentNode.insertBefore(k, el("skema-kort"));
            el("forstaa-titel").textContent = T.titel;
            el("forstaa-luk").title = T.luk; el("forstaa-luk").setAttribute("aria-label", T.luk);
            el("forstaa-om").textContent = D.om;
            el("forstaa-luk").addEventListener("click", luk);
            el("forstaa-knap").addEventListener("click", svar);
            el("forstaa-aabn").addEventListener("click", NK.FORSTAA.aabn);
            kortet();
        }
    };
}());
