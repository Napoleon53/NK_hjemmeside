/* =====================================================================
   formaal.js - kortet, der siger, hvad hver del gaar ud paa

   Oeverst til venstre staar forsoegets spoergsmaal og den aktuelle del i to
   linjer hele tiden. Kortet staar oeverst til hoejre paa scenen. Det kommer af sig selv, naar
   en ny del begynder, og ligger derefter bag knappen Laes mere i
   linjen til venstre. Hvad der er set, staar i M.TILSTAND (formaal_del1 ...) og
   gemmes med forloebet. Teksterne staar i js/tekst.js (formaal).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, M = NK.MAALING, R = NK.REGN, T = NK.TEKST.formaal, TS = NK.TEKST.spring, SP = NK.SPRING;
    /* En oevelse uden dele har kun del1 i tekst.js (Mohrtitreringen) */
    var DELE = ["del1", "del2"].filter(function (d) { return !!T.dele[d]; });
    var nu = null;          /* { del, i, igen }, naar kortet er fremme */
    var del = DELE[0];      /* den del, knappen Formaal aabner */
    var set = {};           /* et kort kommer kun af sig selv én gang, ogsaa efter Start forfra */
    var tur = false;        /* under rundvisningen er kortet lagt vaek */

    function el(id) { return NK.el(id); }
    /* Elevens egne tal fra den del, der lige er faerdig */
    function udfyld(t) {
        var S = R.SVAR, c = SP.konc();
        return t.replace("{c}", c ? c.tekst : "").replace("{mp}", S.mp ? S.mp.tekst : "");
    }
    /* En lang ligning deles kun ved reaktionspilen */
    function ligning(t) { return "<span>" + t.replace(" → ", "</span> <span>→ ") + "</span>"; }
    function kaede(nr) {
        return '<ol class="formaal-kaede">' + T.kaede.map(function (l, i) {
            return "<li" + (i === nr ? ' class="nu"' : "") + "><b>" + l[0] + "</b>" + l[1] + "</li>";
        }).join("") + "</ol>";
    }
    function vis() {
        el("formaal").hidden = !nu || tur;
        el("formaalknap").hidden = !!nu && !tur;
        el("maalet").hidden = !!nu && !tur;
        el("maalet-spm").innerHTML = T.linje[del];
        el("maalet-nu").innerHTML = udfyld(T.nu[del]);
        if (!nu) return;
        el("rigtigt").classList.remove("vis");     /* kortet siger selv, at delen er faerdig */
        var D = T.dele[nu.del], s = D.trin[nu.i], sidst = nu.i === D.trin.length - 1;
        /* Er Del 1 sprunget over, er koncentrationen oplyst og ikke bestemt */
        if (SP.er() && nu.del === DELE[1] && !nu.i) s = { titel: TS.titel, tekst: [TS.tekst].concat(s.tekst.slice(1)) };
        el("formaal-del").innerHTML = D.titel;
        el("formaal-titel").textContent = s.titel;
        el("formaal-tekst").innerHTML = s.tekst.map(function (x) {
            return typeof x === "object" && "kaede" in x ? kaede(x.kaede) : x.tal ? '<p class="formaal-tal">' + udfyld(x.tal) + "</p>" : x.ligning ? '<p class="formaal-ligning">' + ligning(x.ligning) + "</p>" : "<p>" + udfyld(x) + "</p>";
        }).join("");
        el("formaal-nr").textContent = T.nr.replace("{i}", nu.i + 1).replace("{n}", D.trin.length);
        el("formaal-spring").textContent = T.luk;
        el("formaal-spring").hidden = sidst;
        el("formaal-forrige").hidden = !nu.i;
        el("formaal-del2").hidden = DELE.length < 2 || nu.del !== DELE[0] || del !== DELE[0];
        el("formaal-del2knap").textContent = SP.knaptekst();
        el("formaal-del2tekst").textContent = TS.forklar;
        el("formaal-naeste").textContent = !sidst ? T.naeste : nu.igen ? T.luk : D.begynd;
        el("formaal-tekst").scrollTop = 0;
    }
    function luk() {
        if (nu) set[nu.del] = M.TILSTAND["formaal_" + nu.del] = true;
        nu = null;
        vis();
    }

    NK.FORMAAL = {
        DELE: DELE,
        aaben: function () { return nu ? nu.del : null; },
        aabn: function () { nu = { del: del, i: 0, igen: !!M.TILSTAND["formaal_" + del] || !!set[del] }; vis(); },
        luk: luk,
        vis: vis,
        /* Kortet til en ny del, ogsaa naar det har vaeret fremme foer */
        nyDel: function (d) { del = d; nu = { del: d, i: 0, igen: false }; vis(); },
        nulstil: function () { nu = null; del = DELE[0]; vis(); },
        /* Kaldes med delen, eleven er i (null, naar alt er gjort). fri er
           sand, naar intet andet daekker scenen, fx journalen */
        puls: function (d, fri) {
            if (tur !== NK.Rundvisning.aktiv()) { tur = !tur; vis(); }
            if (d && nu && nu.del !== d) {
                /* Tilbage til en tidligere del: kortet kommer igen, naar den er gjort om */
                if (DELE.indexOf(d) < DELE.indexOf(nu.del)) { nu = null; vis(); } else luk();
            }
            if (del !== (d || DELE[DELE.length - 1])) { del = d || DELE[DELE.length - 1]; vis(); }
            if (d && !nu && fri && !M.TILSTAND["formaal_" + d] && !set[d]) this.aabn();
        },
        lav: function (s) {
            DELE.forEach(function (d) { if (M.TILSTAND["formaal_" + d]) set[d] = true; });
            function klik(id, fn) { el(id).addEventListener("click", fn); }
            el("formaalknap").textContent = T.laes;
            klik("formaalknap", this.aabn);
            klik("formaal-spring", luk);
            klik("formaal-forrige", function () { nu.i--; vis(); });
            klik("formaal-naeste", function () {
                if (nu.i === T.dele[nu.del].trin.length - 1) luk();
                else { nu.i++; vis(); }
            });
            /* Hele teorien i stor visning, ved det afsnit, delen handler om */
            klik("formaal-teori", function () {
                var h = nu ? DELE.indexOf(nu.del) : 0;
                s.aabnTeori();
                h = el("teori-indhold").querySelectorAll("h3")[h];
                if (h) h.scrollIntoView({ block: "start" });
            });
            vis();
        }
    };
}());
