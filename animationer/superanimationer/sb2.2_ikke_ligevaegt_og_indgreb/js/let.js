/* =====================================================================
   let.js - det, alle fire faner har til faelles ud over fane.js

   Den lette ramme (30. nov. 2026): opgaverne staar i en raekke oeverst og
   ikke i et panel, kortet stiller ét spoergsmaal ad gangen, figuren staar
   paa et lyst ark, og til hoejre vokser en forklaring med én linje ad
   gangen. Orange er indgrebet, blaat er det, ligevaegten goer.

   NK.Let.paa(P, valg) laegger det paa fanens prototype (oven paa NK.Fane).
   Fanen selv skal have: bygDOM (kald bygFaelles), nyOpgave (kald
   nulstilLet), linjer() (forklaringens tre linjer: navn, kl, t og tegn),
   layout (kald arkene), synkEgen() og tegnEgen(ctx).

   Felter (en del, der ikke er et spoergsmaal med svarknapper): slags
   "linjer" er ordene i forklaringen; fanen har sine egne slags med
   egneFelterKlar(), egneFelterTjek() (giver "" eller fejlen) og
   egneFelterSvar().
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var FARVE = { ORANGE: "#d9730d", ORANGE_M: "#a85405", BLAA: "#1f6fb5", BLAA_M: "#15508a",
        GROEN: "#0f766e", PAPIR: "#fbfaf6", KANT: "#d9d4c6", TEKST: "#1d2433", MAT: "#6b6656" };
    function font(v, px) { return v + " " + px + "px 'Lexend', 'Segoe UI', sans-serif"; }

    /* En tyk pil i tekstens farve: op, ned, hoejre eller venstre */
    function pilSVG(vej) {
        var grad = { op: 0, hoejre: 90, ned: 180, venstre: 270 }[vej];
        return '<svg class="lt-svg" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(' + grad +
            ' 12 12)" d="M12 1.5 21.5 12H15.6v10.5H8.4V12H2.5Z" fill="currentColor"/></svg>';
    }

    /* Ordene indgreb og modvirke har pilenes farver i al tekst, men aldrig paa
       knapperne: en farve paa et svar kunne pege paa det rigtige */
    function farv(html) {
        return String(html || "").replace(/(<button[\s\S]*?<\/button>)|(<[^>]*>)|([^<]+)/g, function (m, knap, maerke, txt) {
            if (knap || maerke) return m;
            return txt.replace(/([Ii]ndgreb(?:et)?|[Mm]odvirke(?:r|de|t)?)/g, function (o) {
                return '<span class="' + (/^i/i.test(o) ? "ord-ind" : "ord-mod") + '">' + o + "</span>";
            });
        });
    }

    function paa(P, valg) {
        NK.Fane.paa(P, valg);
        var navn = valg.navn;
        function el(id) { return NK.el(navn + "-" + id); }

        var kortFoer = P.kortHTML, beskedFoer = P.besked;
        P.kortHTML = function () { return farv(kortFoer.call(this)); };
        P.besked = function (html, klasse) { beskedFoer.call(this, farv(html), klasse); };

        /* Handlingen og spoergsmaalet staar halvfedt paa deres egen linje */
        P.tekstHTML = function (del, spm) {
            return '<p class="sk-tekst"><span class="sk-chip">' + this.chip(spm) + "</span>" + NK.html(del.intro || "") + "</p>" +
                '<p class="sk-tekst sk-spm-linje"><span class="sk-spm">' + NK.html(del.tekst) + "</span></p>";
        };

        /* Kortet har en fast plads under opgaveraekken */
        P.kortTop = function () { return window.innerHeight <= 720 ? 40 : 46; };
        P.kortZone = function () { return this.kortTop() + (window.innerHeight <= 720 ? 168 : 196); };

        /* ----- Opgaverne i raekken oeverst ------------------------------------ */
        P.bygListe = function () {
            var mig = this;
            this.el.liste.innerHTML = "";
            this.chips = [];
            this.opgaver.forEach(function (o, i) {
                var knap = document.createElement("button");
                knap.type = "button";
                knap.className = "or-knap";
                knap.innerHTML = '<span class="or-nr">' + (i + 1) + '</span><span class="or-navn"></span>';
                knap.addEventListener("click", function () { if (mig.aabenOpgave(i)) mig.vaelg(i); });
                mig.el.liste.appendChild(knap);
                mig.chips[i] = knap;
            });
        };

        P.visListe = function () {
            var mig = this;
            this.status.forEach(function (s, i) {
                var c = mig.chips[i], o = mig.opgaver[i], aaben = mig.aabenOpgave(i);
                c.querySelector(".or-navn").textContent = aaben ? o.navn + (s.loest ? " ✓" : "") : "";
                c.querySelector(".or-navn").hidden = !aaben;
                c.disabled = !aaben;
                c.setAttribute("aria-label", aaben ? o.navn : "Opgave " + (i + 1) + ", kommer senere");
                c.className = "or-knap" + (aaben ? "" : " laast") + (i === mig.nr ? " valgt" : "") + (s.loest ? " loest" : "");
            });
        };

        /* ----- Forklaringen og den faelles tilstand --------------------------- */
        P.bygFaelles = function () {
            var mig = this;
            this.dom = { tavle: el("tavle") };
            this.dom.tavle.addEventListener("click", function (ev) {
                var b = ev.target.closest ? ev.target.closest("[data-ord]") : null;
                if (!b || b.disabled) return;
                mig.saetOrd(parseInt(b.getAttribute("data-linje"), 10), parseInt(b.getAttribute("data-ord"), 10));
            });
        };

        P.nulstilLet = function () {
            this.anim = null;
            this.indDel = 0;            /* 0-1: saa meget af indgrebet er lavet */
            this.modDel = 0;            /* 0-1: saa langt er ligevaegten kommet */
            this.indFaerdig = false;
            this.modFaerdig = false;
            this.klarT = 0;
            this.linjeValg = [-1, -1, -1];
            this.linjeFejl = [false, false, false];
            this._noegle = "";
        };

        P.slags = function () {
            var d = this.opg ? this.del() : null;
            return (d && d.slags) || "";
        };

        /* Den del af scenen, der venter paa eleven lige nu */
        P.venterPaa = function (slags) {
            return !this.faerdig && !this.venter && this.slags() === slags && !this.anim && !this.klarT;
        };

        P.klikSaet = function (slags) {
            if (this.spaer()) return;
            if (!this.venterPaa(slags)) { this.kortBlink(); return; }
            this.nulstilHjaelp();
            this.anim = { slags: slags, t: 0 };
            this.naesteLinje("", "");
        };
        P.klikInd = function () { this.klikSaet("ind"); };
        P.klikMod = function () { this.klikSaet("mod"); };

        /* Ventetiden, efter at en bevaegelse er faerdig */
        P.klarNu = function (dt) {
            if (!this.klarT) return;
            this.klarT = Math.max(0, this.klarT - dt);
            if (!this.klarT && this.iForsoeg()) this.forsoegKlaret(this.del().set, "");
        };

        P.sceneLinje = function () { return ""; };
        P.nyFase = P.efterDel = P.efterOpgave = function () { this._noegle = ""; };

        /* ----- Felter: ordene i forklaringen og fanens egne -------------------- */
        P.saetOrd = function (i, j) {
            if (!this.venterPaa("linjer")) { this.kortBlink(); return; }
            this.linjeValg[i] = j;
            this.linjeFejl[i] = false;
            this.visKnap();
            this.synk(true);
        };

        P.felterKlar = function () {
            if (this.slags() === "linjer") return this.linjeValg.every(function (v) { return v >= 0; });
            return this.egneFelterKlar ? this.egneFelterKlar() : false;
        };

        P.indsendFelter = function () {
            var mig = this, o = this.opg.o, fejl = "";
            if (!this.felterKlar()) {
                this.kortBlink();
                this.kortBesked(this.slags() === "linjer" ? "Vælg et ord i alle tre linjer først." : this.mangler(), 3.5);
                return;
            }
            if (this.slags() === "linjer") {
                o.valg.forEach(function (v, i) {
                    var ok = mig.linjeValg[i] === v.ok;
                    mig.linjeFejl[i] = !ok;
                    if (!ok && !fejl) fejl = v.f;
                });
            } else fejl = this.egneFelterTjek();
            if (fejl) { this.synk(true); this.fejlLinje(fejl); return; }
            this.felterLoest("selv");
        };

        P.felterLoest = function (maade) {
            var g = this.opg;
            if (g.fi >= g.faser.length - 1) { this.loest(maade, g.o.loest); return; }
            this.mellemsvar(maade, this.del().godt);
        };

        P.felterSvar = function (o) {
            var mig = this;
            if (this.slags() === "linjer") o.valg.forEach(function (v, i) { mig.linjeValg[i] = v.ok; mig.linjeFejl[i] = false; });
            else this.egneFelterSvar();
            this.felterLoest("svar");
        };

        /* Den linje i forklaringen, kortet spoerger om lige nu */
        P.aktivLinje = function () {
            if (this.faerdig || this.venter) return -1;
            var d = this.del(), vis = d.vis || [];
            if (d.del !== "spm" && d.slags !== "tal") return -1;
            for (var i = 0; i < 3; i++) if (vis.indexOf("linje" + (i + 1)) >= 0) return i;
            return -1;
        };

        P.tavleHTML = function () {
            var o = this.opg.o, mig = this;
            var vaelger = !this.faerdig && !this.venter && this.slags() === "linjer";
            var html = "<h2>" + (o.sted || "Forklaring") + "</h2>", aktiv = this.aktivLinje();
            this.linjer().forEach(function (l, i) {
                var vist = mig.synlig("linje" + (i + 1));
                var kl = "lt-linje " + l.kl + (vaelger ? " vaelg" + (mig.linjeFejl[i] ? " fejl" : "") : (vist ? " vist" : (aktiv === i ? " aktiv" : " tom")));
                html += '<div class="' + kl + '">';
                if (vist || aktiv === i || vaelger) html += '<span class="lt-navn">' + l.navn + "</span>";
                if (vaelger) {
                    var v = o.valg[i];
                    html += "<p>" + v.foer + ' <span class="lt-valg">' + v.ord.map(function (ord, j) {
                        return '<button type="button" data-linje="' + i + '" data-ord="' + j + '" class="' +
                            (mig.linjeValg[i] === j ? "valgt" : (mig.linjeValg[i] < 0 ? "mangler" : "")) + '">' + ord + "</button>";
                    }).join("") + "</span>" + (v.efter === "." ? "" : " ") + v.efter + "</p>";
                } else if (vist) {
                    html += "<p>" + l.t + "</p>" + (l.tegn ? '<b class="lt-tegn">' + l.tegn + "</b>" : "");
                } else if (aktiv === i) html += "<p>?</p>";
                html += "</div>";
            });
            return html;
        };

        /* ----- Arkene: figuren til venstre og forklaringen til hoejre ----------- */
        P.arkene = function (raekker, brMaks) {
            var W = this.L.b, H = this.L.h;
            var y0 = this.kortZone() + 6, bund = H - 10;
            var B = Math.min(W - 24, Math.max(1240, H * 1.42));
            var x0 = Math.round((W - B) / 2);
            var tb = Math.round(NK.klamp(B * 0.285, 262, 410));
            var fb = B - tb - 12;
            var s = NK.klamp(fb / 884, 0.88, 1.2);
            var rhMaks = NK.klamp(fb * 0.054, 36, 60);
            var fh = NK.klamp(bund - y0, 200, raekker ? raekker * rhMaks + 130 * s : brMaks * s);
            return { W: W, H: H, s: s, rhMaks: rhMaks, F: { x: x0, y: y0, b: fb, h: fh }, T: { x: x0 + fb + 12, y: y0, b: tb, h: fh } };
        };

        P.placerTavle = function () {
            var t = this.lay.T, e = this.dom.tavle;
            e.style.left = t.x + "px"; e.style.top = t.y + "px";
            e.style.width = Math.round(t.b) + "px"; e.style.height = Math.round(t.h) + "px";
            e.style.fontSize = NK.klamp(t.b / 20.5, 13.5, 19) + "px";
            var f = this.lay.F;
            this.saetAnker("figur", f.x, f.y, f.b, f.h);
        };

        P.synk = function (tving) {
            if (!this.opg || !this.lay) return;
            var g = this.opg;
            var noegle = [this.nr, g.fi, this.faerdig, this.venter, !!this.anim, this.klarT > 0, this.indFaerdig, this.modFaerdig, this.egenNoegle ? this.egenNoegle() : ""].join("|");
            if (!tving && noegle === this._noegle) return;
            this._noegle = noegle;
            NK.saetHTML(navn + "-tavle", this.tavleHTML());
            this.dom.tavle.classList.toggle("om", this.omNu().indexOf("tavle") >= 0);
            this.synkEgen();
        };

        P.tegnPapir = function (ctx) {
            var f = this.lay.F;
            NK.rundtRekt(ctx, f.x, f.y, f.b, f.h, 12);
            ctx.fillStyle = FARVE.PAPIR;
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = FARVE.KANT;
            ctx.stroke();
        };

        P.tegn = function () {
            if (!this.lay) return;
            this.synk(false);
            this.L.ryd("#14141a");
            this.tegnPapir(this.L.ctx);
            this.tegnEgen(this.L.ctx);
        };

        P.overScene = function () { return null; };
    }

    NK.Let = { paa: paa, pilSVG: pilSVG, farv: farv, FARVE: FARVE, font: font };
}());
