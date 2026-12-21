/* =====================================================================
   tavle.js - tavlen og pH-skalaen (19. dec. 2026)

   Niels om regnevejen med kasser og pile: "meget indforstaaet og ikke
   saerligt paedagogisk i forhold til hvilke stoerrelser man arbejder med
   især [H₃O⁺]", og han savnede "en lidt mere spaendende og flot
   opskrivning paa tavlen, der viser hvordan opgaverne skal skrives op".

   NK.Tavle(p, h)   tavlen i scenen (#p-tavle). Én raekke pr. stoerrelse
                    som i bogens eksempler (C 7.4): nummeret, stoerrelsens
                    fulde navn og beregningen, delt i formlen, tallet sat
                    ind og svaret. Nederst konklusionen.
                    h: { indsend, hjaelp, videre, skrevet }
     vis(o)         tegner tavlen; DOM'en roeres kun, naar noget skifter:
       fri          true: opgaven, felterne, hint og knapperne staar paa
                    tavlen (Regn selv). false: papirkortet har dem.
       chip, foer, spm   opgavens nummer, det, den giver, og spoergsmaalet paa
                    sin egen linje (kun fri)
       herSidst     maerket "Skriv svaret her" staar ved den sidste linje i
                    stedet for den foerste tomme (kun fri)
       kendt        { navn, html, ekstra }: det, opgaven giver
       raekker      [{ nr, navn, v, dele: [[html, navn]], antal, spoerg,
                       felt, status, note }]
                    antal: saa mange dele er skrevet. spoerg: "= ?" bagefter.
                    felt: HTML til feltet i stedet for "?". status: aaben,
                    loest, vist eller fejl
       konklusion   HTML eller ""
       besked       { html, klasse }, hint { tekst, ... }, indsend { klar },
                    videre "Ny opgave →" (kun fri)
     passer(o)      finder den skrift, hvor hele den faerdige opskrivning
                    kan vaere paa tavlen, saa skriften ikke skifter undervejs

   NK.Phskala(p)    bogens pH-skala (figuren i C 7.3) under tavlen: pH,
                    [H₃O⁺] / M og [OH⁻] / M over hinanden, og en streg dér,
                    hvor opgavens vaeske ligger.
     vis(o)         { oh, sted, ph, h, ohv }: oh viser raekken med [OH⁻];
                    sted er pH (eller null); ph, h og ohv er teksterne i
                    maerkerne ("?" for det, der skal findes, null for intet)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;

    function del(d, visNavn) {
        return '<span class="td"><span class="td-h">' + d[0] + "</span>" +
            (visNavn ? '<span class="td-n">' + d[1] + "</span>" : "") + "</span>";
    }

    var PAA_LINJE = 16;      /* px: saa lille maa skriften blive for at holde hver beregning paa én linje */

    /* ----- Tavlen --------------------------------------------------------------- */
    function Tavle(p, h) {
        var mig = this;
        this.h = h;
        this.rod = NK.el(p + "-tavle");
        this.rod.innerHTML = '<div class="tv-flade"><div class="tv-ind"></div><div class="tv-bund"></div></div><div class="tv-flade tv-maal" aria-hidden="true"></div>';
        this.flade = this.rod.querySelector(".tv-flade");
        this.ind = this.rod.querySelector(".tv-ind");
        this.bund = this.rod.querySelector(".tv-bund");
        this.maaler = this.rod.querySelector(".tv-maal");
        this.skrevet = {};       /* de dele, der allerede staar paa tavlen */
        this.gemt = {};          /* det, eleven har skrevet i felterne, ogsaa efter et skift af maade */
        this.sidst = {};
        this.rod.addEventListener("click", function (e) {
            var k = e.target.closest ? e.target.closest("[data-tv]") : null;
            if (!k || k.disabled) return;
            mig.h[k.getAttribute("data-tv")]();
        });
        this.rod.addEventListener("keydown", function (e) {
            if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); mig.h.indsend(); }
        });
        this.rod.addEventListener("input", function () { mig.h.skrevet(); mig.visHer(); });
    }

    var P = Tavle.prototype;

    /* En ny opgave: alt skrives forfra */
    P.vaskAf = function () { this.skrevet = {}; this.sidst = {}; this.gemt = {}; this.ind.innerHTML = ""; };

    P.raekke = function (r, o, maal) {
        var mig = this, html = "";
        var antal = maal ? r.dele.length : r.antal;
        html += '<div class="tv-r ' + (r.status || "aaben") + (r.aktiv ? " aktiv" : "") + '" data-i="' + r.i + '">' +
            '<span class="tv-nr">' + r.nr + '</span><span class="tv-navn">' + r.navn + '</span><span class="tv-lign">' +
            '<span class="td"><span class="td-h">' + r.v + "</span></span>";
        var nyt = 0;
        r.dele.slice(0, antal).forEach(function (d, j) {
            var n = r.i + ":" + j, ny = !maal && !mig.skrevet[n];
            if (!maal) mig.nye.push(n);
            html += '<span class="tv-led' + (j === r.dele.length - 1 && antal === r.dele.length ? " svar" : "") + (ny ? ' ny" style="animation-delay:' + (nyt++ * 0.45).toFixed(2) + 's"' : '"') +
                '><span class="tv-lig">=</span>' + del(d, o.navne) +
                (j === r.dele.length - 1 && (maal || antal === r.dele.length && r.status === "loest") ? '<span class="tv-ok" aria-label="rigtigt">✓</span>' : "") + "</span>";
        });
        if (r.felt && !maal) html += '<span class="tv-led"><span class="tv-lig">=</span>' + r.felt + "</span>";
        else if (r.spoerg && !maal) html += '<span class="tv-led"><span class="tv-lig">=</span><span class="tv-hvad">?</span></span>';
        html += "</span></div>";
        return html;
    };

    P.indHtml = function (o, maal) {
        var mig = this, html = "";
        if (o.fri) html += '<p class="tv-opg"><span class="tv-chip">' + o.chip + "</span> " + o.foer + ' <b class="tv-spm">' + o.spm + "</b></p>";
        html += '<div class="tv-raekker"><div class="tv-r kendt"><span class="tv-nr"></span><span class="tv-navn">' + o.kendt.navn + '</span><span class="tv-lign"><span class="td"><span class="td-h">' + o.kendt.html + "</span></span>" +
            (o.kendt.ekstra ? '<span class="tv-ekstra">' + (maal ? o.kendt.ekstraFuld || o.kendt.ekstra : o.kendt.ekstra) + "</span>" : "") + "</span></div>";
        o.raekker.forEach(function (r) { html += mig.raekke(r, o, maal); });
        if (o.konklusion || maal) {
            var ny = !maal && !this.skrevet.konklusion;
            if (!maal) this.nye.push("konklusion");
            html += '<div class="tv-r konklusion' + (ny ? " ny" : "") + '"><span class="tv-nr"></span><span class="tv-navn">Konklusion</span><span class="tv-lign">' + (maal ? o.konklusionFuld : o.konklusion) + "</span></div>";
        }
        return html + "</div>";
    };

    P.bundHtml = function (o) {
        if (!o.fri) return "";
        var b = o.besked || { html: "", klasse: "" };
        var html = '<p class="tv-besked ' + (b.klasse || "") + '" aria-live="polite">' + (b.html || "") + '</p><div class="tv-knapper">';
        if (o.hint) html += '<button type="button" class="tv-knap hint' + (o.hint.peg ? " peg" : "") + '" data-tv="hjaelp"' + (o.hint.laast ? " disabled" : "") + ">" + o.hint.tekst + "</button>";
        if (o.indsend) html += '<button type="button" class="tv-knap indsend ' + (o.indsend.klar ? "klar" : "ikke-klar") + '" data-tv="indsend">Indsend svar</button>';
        if (o.videre) html += '<button type="button" class="tv-knap videre" data-tv="videre">' + o.videre + "</button>";
        return html + "</div>";
    };

    P.vis = function (o) {
        var mig = this;
        this.nye = [];
        this.saetKl("tavle" + (o.fri ? " fri" : "") + (o.laeg ? " " + o.laeg : ""));
        this.herSidst = !!o.herSidst;
        var html = this.indHtml(o, false);
        if (this.sidst.noegle !== html.replace(/ ny"( style="[^"]*")?/g, '"')) {
            this.saetInd(html);
            this.sidst.noegle = html.replace(/ ny"( style="[^"]*")?/g, '"');
            this.nye.forEach(function (n) { mig.skrevet[n] = true; });
            this.visHer();
        }
        var bund = this.bundHtml(o);
        if (this.sidst.bund !== bund) {
            var fokus = this.bund.contains(document.activeElement);
            this.bund.innerHTML = bund;
            this.sidst.bund = bund;
            var v = this.bund.querySelector('[data-tv="videre"]');
            if (v && (fokus || o.fokusVidere)) v.focus({ preventScroll: true });
        }
    };

    P.saetKl = function (kl) { if (this.rod.className !== kl) this.rod.className = kl; };

    /* Det skrevne, markoeren og fokus bliver staaende, naar tavlen tegnes om */
    P.saetInd = function (html) {
        var gemt = this.gemt, fokus = null, sted = 0;
        Array.prototype.forEach.call(this.ind.querySelectorAll("input"), function (i) {
            gemt[i.getAttribute("data-k")] = i.value;
            if (document.activeElement === i) { fokus = i.getAttribute("data-k"); sted = i.selectionStart; }
        });
        this.ind.innerHTML = html;
        Array.prototype.forEach.call(this.ind.querySelectorAll("input"), function (i) {
            var k = i.getAttribute("data-k");
            if (gemt[k] !== undefined) i.value = gemt[k];
            if (k === fokus) { i.focus({ preventScroll: true }); try { i.setSelectionRange(sted, sted); } catch (e) { /* ingen markoer */ } }
        });
    };

    /* "Skriv svaret her" staar ved én linje ad gangen: den foerste, der ikke er
       skrevet faerdig (5,0 uden eksponent er ikke faerdig, men 0,000050 er). De
       tomme felter i linjen har gul kant. Er maerket roeget ned under feltet,
       peger det opad. */
    P.visHer = function () {
        var linjer = Array.prototype.slice.call(this.ind.querySelectorAll(".tv-r")).filter(function (l) { return l.querySelector("input"); });
        function tom(l) { return !Array.prototype.some.call(l.querySelectorAll("input"), function (i) { return i.value.trim(); }); }
        function mangler(l) {
            var i = l.querySelectorAll("input");
            return tom(l) || i.length > 1 && !(i[1].value.trim() || /^\s*0[,.]/.test(i[0].value));
        }
        var sidste = linjer[linjer.length - 1], her = null;
        if (this.herSidst && linjer.every(tom)) her = sidste;
        else if (!this.herSidst || tom(sidste)) her = linjer.filter(mangler)[0] || null;
        linjer.forEach(function (l) {
            l.classList.toggle("her", l === her);
            Array.prototype.forEach.call(l.querySelectorAll("input"), function (i) { i.classList.toggle("tom", !i.value.trim()); });
            var m = l.querySelector(".tv-her"), f = l.querySelector(".tv-felt");
            if (m && f) m.classList.toggle("under", m.offsetTop >= f.offsetTop + f.offsetHeight - 2);
        });
    };

    P.felter = function (i) { return this.ind.querySelectorAll('.tv-r[data-i="' + i + '"] input'); };

    /* Den stoerste skrift mellem lav og hoej, hvor alt er paa tavlen (0: ingen) */
    P.proev = function (lav, hoej, enLinje) {
        var m = this.maaler, bedst = 0;
        while (hoej - lav >= 0) {
            var px = Math.round(lav + hoej) / 2;
            this.rod.style.fontSize = px + "px";
            var ok = m.scrollHeight <= m.clientHeight + 1 && m.scrollWidth <= m.clientWidth + 1;
            if (ok && enLinje) ok = !Array.prototype.some.call(m.querySelectorAll(".tv-r:not(.kendt):not(.konklusion) .tv-lign"), function (l) {
                var led = l.querySelectorAll(".tv-led");
                return led.length > 1 && Math.abs(led[led.length - 1].offsetTop + led[led.length - 1].offsetHeight - led[0].offsetTop - led[0].offsetHeight) > px * 1.2;
            });
            if (ok) { bedst = px; lav = px + 0.5; } else hoej = px - 0.5;
        }
        return bedst;
    };

    /* Den skrift, hvor hele den faerdige opskrivning kan vaere paa tavlen */
    P.passer = function (o, mindst, stoerst) {
        var m = this.maaler, fuld = this.indHtml(o, true);
        if (o.fri) fuld += '<div class="tv-bund"><p class="tv-besked gul">Hint: Her skal der være plads til et hint, der fylder to hele linjer på tavlen, og det gør denne tekst næsten altid, når den bliver så lang.</p><div class="tv-knapper"><button type="button" class="tv-knap hint" tabindex="-1">Giv hint</button><button type="button" class="tv-knap indsend" tabindex="-1">Indsend svar</button></div></div>';
        this.saetKl("tavle" + (o.fri ? " fri" : "") + (o.laeg ? " " + o.laeg : ""));
        m.innerHTML = fuld;
        /* Foerst med hver beregning paa én linje, naar skriften ikke bliver under
           PAA_LINJE; ellers maa en beregning fortsaette paa naeste linje ved et = */
        var bedst = this.proev(Math.max(mindst, PAA_LINJE), stoerst, true) || this.proev(mindst, stoerst, false) || mindst;
        this.rod.style.fontSize = bedst + "px";
        this.visHer();
        this.passede = m.scrollHeight <= m.clientHeight + 1;
        m.innerHTML = "";
        return bedst;
    };

    NK.Tavle = Tavle;

    /* ----- pH-skalaen -------------------------------------------------------------
       Farverne er bogens (figuren i C 7.3), pH 0 til 14 */
    var BAAND = ["#a02c24", "#c23a30", "#cf5a4c", "#de7c6e", "#ea9d90", "#f2bfb6", "#f9e0db", "#f4f6f8", "#dce8f8", "#bcd2f1", "#9cbcea", "#759de0", "#4f7cd0", "#3b62b6", "#2a4f9c"];

    function Phskala(p) {
        this.rod = NK.el(p + "-skala");
        var pH = "", h = "", oh = "";
        for (var i = 0; i <= 14; i++) {
            pH += '<span style="background:' + BAAND[i] + ";color:" + (i < 4 || i > 10 ? "#ffffff" : "#1b2230") + '"><i>' + i + "</i></span>";
            h += "<span><i>10" + NK.haevet(i ? -i : 0) + "</i></span>";
            oh += "<span><i>10" + NK.haevet(i < 14 ? i - 14 : 0) + "</i></span>";
        }
        this.rod.innerHTML = '<div class="ps-over"><span class="ps-m ph"></span></div>' +
            '<div class="ps-r ph"><b>pH</b><div class="ps-felter">' + pH + "</div></div>" +
            '<div class="ps-r h"><b>[H₃O⁺] / M</b><div class="ps-felter">' + h + "</div></div>" +
            '<div class="ps-r oh"><b>[OH⁻] / M</b><div class="ps-felter">' + oh + "</div></div>" +
            '<div class="ps-under"><span class="ps-m konc"></span></div><i class="ps-streg"></i>';
        this.o = {};
    }

    var S = Phskala.prototype;

    S.vis = function (o) {
        var n = JSON.stringify(o), r = this.rod;
        if (n === this.sidst) return;
        this.sidst = n;
        this.o = o;
        r.classList.toggle("med-oh", !!o.oh);
        r.classList.toggle("med-sted", o.sted !== null);
        r.querySelector(".ps-m.ph").innerHTML = o.ph === null ? "" : "pH = " + spoerg(o.ph);
        r.querySelector(".ps-m.konc").innerHTML = (o.h === null ? "" : '<span class="h">[H₃O⁺] = ' + spoerg(o.h) + "</span>") +
            (o.ohv === null ? "" : '<span class="oh">[OH⁻] = ' + spoerg(o.ohv) + "</span>");
        this.placer();
    };

    function spoerg(t) { return t === "?" ? '<i class="ps-hvad">?</i>' : t; }

    /* Stregen og maerkerne: maerkerne holder sig inden for skalaen */
    S.placer = function () {
        var o = this.o, r = this.rod, b = r.clientWidth;
        if (o.sted === null || o.sted === undefined || !b) return;
        var felter = r.querySelector(".ps-felter");
        var x0 = felter.offsetLeft, fb = felter.offsetWidth;
        var x = x0 + fb * (NK.klamp(o.sted, -0.4, 14.4) + 0.5) / 15;
        r.querySelector(".ps-streg").style.left = x.toFixed(1) + "px";
        Array.prototype.forEach.call(r.querySelectorAll(".ps-m"), function (m) {
            var mb = m.offsetWidth;
            m.style.left = NK.klamp(x - mb / 2, 4, Math.max(4, b - mb - 4)).toFixed(1) + "px";
        });
    };

    NK.Phskala = Phskala;
}());
