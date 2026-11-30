/* =====================================================================
   sim_brok.js - fane 3 (Y og K) og fane 4 (Regn på Y)

   Ét lyst ark med reaktionsskemaet, reaktionsbroeken og en tallinje med Y
   og K. Ingen molekyler. NK.lavBrok(C) laver en fane: C.navn, C.maal,
   C.regn (fane 4: koncentrationerne staar paa arket og saettes ind).

   Et maal: r (reaktionen i D.REAK), Y0 (Y fra start, naar blandingen ikke
   er i ligevaegt), ind { s, vej, knap, Y } (et indgreb), linjer, trin.
   Paa fane 4 ogsaa c (koncentrationerne), efter (dem efter indgrebet) og
   Y (svaret).

   Trinene: forsoeg "ind" og "mod", spm, felter "saet" (klik tallene ind i
   broeken, uden Indsend svar), "tal" (skriv Y paa kortet) og "linjer".
   vis "y" viser Y paa tallinjen, "retning" den blaa pil, "res" resultatet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, L = NK.Let, FV = L.FARVE, font = L.font;

    var IND_S = 1.4, Y_S = 2.0, MOD_S = 6.5, EFTER = 0.8;

    NK.lavBrok = function (C) {
        var navn = C.navn;
        function el(id) { return NK.el(navn + "-" + id); }

        function Sim() {
            this.bygDOM();
            this.startFane(C.maal);
        }
        var P = Sim.prototype;
        L.paa(P, C);

        P.bygDOM = function () {
            var mig = this;
            this.bygFaelles();
            this.dom.ark = el("ark");
            this.dom.ark.addEventListener("click", function (ev) {
                var b = ev.target.closest ? ev.target.closest("button") : null;
                if (!b || b.disabled) return;
                if (b.hasAttribute("data-ind")) mig.klikInd();
                else if (b.hasAttribute("data-mod")) mig.klikMod();
                else if (b.hasAttribute("data-chip")) mig.klikChip(b.getAttribute("data-chip"));
            });
            el("skort").addEventListener("input", function (ev) {
                if (ev.target && ev.target.id === navn + "-tal") { mig.talTekst = ev.target.value; mig.visKnap(); }
            });
            el("skort").addEventListener("keydown", function (ev) {
                if (ev.key === "Enter" && ev.target && ev.target.id === navn + "-tal") { ev.preventDefault(); mig.indsendKlik(); }
            });
        };

        /* ----- Opgaven ----------------------------------------------------- */
        P.nyOpgave = function () {
            this.nulstilLet();
            this.yT = 0;
            this.sat = 0;               /* saa mange felter i broeken er fyldt */
            this.talTekst = "";
            this.chipFejl = "";
        };

        P.reak = function () { return D.REAK[this.opg.o.r]; };
        P.led = function () { var r = this.reak(); return r.over.concat(r.under); };
        P.konc = function () { var o = this.opg.o; return this.indFaerdig && o.efter ? o.efter : o.c; };

        /* Et tal med to betydende cifre, dansk komma */
        P.tal = function (v) { return NK.betydende(v, 2); };
        P.enhed = function () { var e = this.reak().enhed; return e ? " " + e : ""; };

        P.Yefter = function () { var o = this.opg.o; return o.ind ? o.ind.Y : (C.regn ? o.Y : o.Y0); };

        /* Y's plads paa tallinjen: null, naar den ikke kan ses endnu */
        P.yNu = function () {
            var o = this.opg.o, K = this.reak().K, Y1 = this.Yefter(), v;
            var kendt = this.synlig("y");
            if (o.ind && !kendt) return this.indFaerdig ? (C.regn ? null : { Y: K, ukendt: true }) : { Y: K };
            if (!o.ind && C.regn && !kendt) return null;
            var u = o.ind ? NK.blod(this.yT / Y_S) : 1;
            v = Math.log(K) + (Math.log(Y1) - Math.log(K)) * u * (1 - this.modDel);
            return { Y: Math.exp(v) };
        };

        P.opdaterScene = function (dt) {
            var a = this.anim;
            if (this.synlig("y") && this.yT < Y_S) this.yT = Math.min(Y_S, this.yT + dt);
            if (a) {
                a.t += dt;
                var T = a.slags === "ind" ? IND_S : MOD_S;
                var u = NK.blod(a.t / T);
                if (a.slags === "ind") this.indDel = u; else this.modDel = u;
                if (a.t >= T) {
                    if (a.slags === "ind") this.indFaerdig = true; else this.modFaerdig = true;
                    this.anim = null;
                    this.klarT = EFTER;
                }
            } else this.klarNu(dt);
        };

        P.forsoegSvar = function () {
            this.anim = null;
            this.klarT = 0;
            if (this.slags() === "ind") { this.indDel = 1; this.indFaerdig = true; }
            else { this.yT = Y_S; this.modDel = 1; this.modFaerdig = true; }
            return "";
        };

        /* ----- Felter: tallene ind i broeken, og Y som et tal ----------------- */
        P.udenIndsend = function () { return this.slags() === "saet"; };

        P.klikChip = function (s) {
            if (!this.venterPaa("saet")) { this.kortBlink(); return; }
            var led = this.led(), maal = led[this.sat];
            if (s !== maal.s) {
                var f = led.filter(function (x) { return x.s === s; })[0];
                this.chipFejl = s;
                this.fejlLinje("Det gule felt hører til [" + maal.f + "]. Du klikkede på [" + f.f + "].");
                this.synk(true);
                return;
            }
            this.chipFejl = "";
            this.nulstilHjaelp();
            this.pegKnap = false;
            this.naesteLinje("", "");
            this.sat++;
            this.visKnap();
            if (this.sat >= led.length) this.felterLoest("selv");
            this.synk(true);
        };

        P.kortEkstra = function () {
            if (this.slags() !== "tal" || this.venter || this.faerdig) return "";
            var e = this.reak().enhed;
            return '<div class="ba-talrad"><label for="' + navn + '-tal">Y =</label><input id="' + navn + '-tal" type="text" inputmode="decimal" autocomplete="off" aria-label="Y">' +
                (e ? "<span>" + e + "</span>" : "") + "</div>";
        };

        P.fokusFelt = function () {
            var f = el("tal");
            if (f && this.slags() === "tal" && !this.venter && !this.faerdig) f.focus();
        };

        P.tolk = function (t) {
            var s = String(t || "").trim().replace(/[Mm]$/, "").trim().replace(",", ".");
            return /^\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
        };

        P.egneFelterKlar = function () { return this.slags() === "tal" && !!String(this.talTekst).trim(); };
        P.mangler = function () { return "Skriv Y i feltet først."; };

        P.egneFelterTjek = function () {
            var o = this.opg.o, v = this.tolk(this.talTekst);
            function taet(a, b) { return Math.abs(a - b) <= 0.015 * Math.abs(b); }
            if (isNaN(v)) return "Skriv kun et tal, fx 1,5.";
            if (taet(v, o.Y)) return "";
            if (taet(v, 1 / o.Y)) return "Brøken er vendt. Divider det øverste tal med det nederste.";
            var i, led = this.led(), c = this.konc(), alt = 1, ud = 1, r = this.reak();
            led.forEach(function (d) { alt *= Math.pow(c[d.s], d.n); ud *= c[d.s]; });
            if (taet(v, alt)) return "Tallene under brøkstregen skal der divideres med.";
            for (i = 0; i < led.length; i++) if (led[i].n > 1) {
                var uk = 1;
                r.over.forEach(function (d) { uk *= c[d.s]; });
                r.under.forEach(function (d) { uk /= c[d.s]; });
                if (taet(v, uk)) return "Husk, at [" + led[i].f + "] står i anden.";
            }
            void ud;
            return o.fTal;
        };

        P.egneFelterSvar = function () {
            if (this.slags() === "saet") this.sat = this.led().length;
            else this.talTekst = this.tal(this.opg.o.Y);
        };

        /* ----- Forklaringen --------------------------------------------------- */
        P.linjer = function () { return this.opg.o.linjer; };
        P.egenNoegle = function () { return [this.sat, this.chipFejl, this.modDel > 0, this.yT >= Y_S].join("-"); };

        /* ----- Arket ------------------------------------------------------------- */
        P.vej = function () { return this.Yefter() < this.reak().K ? 1 : -1; };

        /* En koncentration i broeken: orange efter indgrebet, blaa pile bagefter */
        P.koncHTML = function (d, over) {
            var o = this.opg.o, kl = "ba-konc", pil = "";
            if (o.ind && o.ind.s === d.s && this.indFaerdig) {
                kl += " ind";
                pil += '<i class="ba-p ind">' + L.pilSVG(o.ind.vej > 0 ? "op" : "ned") + "</i>";
            }
            if (this.modDel > 0) pil += '<i class="ba-p mod">' + L.pilSVG((over ? 1 : -1) * this.vej() > 0 ? "op" : "ned") + "</i>";
            return '<span class="' + kl + '">[' + d.f + "]" + (d.n > 1 ? "<sup>" + d.n + "</sup>" : "") + pil + "</span>";
        };

        P.brokHTML = function (om) {
            var mig = this, r = this.reak();
            return '<span class="lt-brok' + (om ? " om" : "") + '"><span class="lb-t">' + r.over.map(function (d) { return mig.koncHTML(d, true); }).join('<span class="ba-g">·</span>') +
                '</span><span class="lb-n">' + r.under.map(function (d) { return mig.koncHTML(d, false); }).join('<span class="ba-g">·</span>') + "</span></span>";
        };

        /* Broeken med tal: felterne fyldes ét ad gangen */
        P.talbrokHTML = function (om) {
            var mig = this, r = this.reak(), c = this.konc(), nr = 0;
            var saetter = this.venterPaa("saet");
            function felt(d) {
                var i = nr++;
                if (i < mig.sat) return '<span class="ba-felt fyldt">' + (d.n > 1 ? "(" : "") + mig.tal(c[d.s]) + " M" + (d.n > 1 ? ")<sup>" + d.n + "</sup>" : "") + "</span>";
                return '<span class="ba-felt' + (saetter && i === mig.sat ? " aktiv" : "") + '">?</span>';
            }
            var t = r.over.map(felt).join('<span class="ba-g">·</span>');
            var n = r.under.map(felt).join('<span class="ba-g">·</span>');
            return '<span class="lt-brok' + (om ? " om" : "") + '"><span class="lb-t">' + t + '</span><span class="lb-n">' + n + "</span></span>";
        };

        P.arkHTML = function () {
            var o = this.opg.o, r = this.reak(), mig = this;
            var ind = this.venterPaa("ind"), mod = this.venterPaa("mod");
            var boble = '<span class="lt-boble inde">Klik</span>';
            var indknap = ind ? '<button type="button" class="ba-indknap" data-ind="1">' + o.ind.knap + "</button>" + boble : "";
            var h = '<div class="ba-skema">' + r.skema + "</div>";
            h += '<div class="ba-retning">';
            if (this.synlig("retning")) {
                h += '<button type="button" class="lt-pil mod ' + (this.vej() > 0 ? "hoejre" : "venstre") + (mod ? " klar" : "") + '" data-mod="1"' + (mod ? "" : " disabled") + ">" +
                    (this.vej() > 0 ? "mod højre" : "mod venstre") + "</button>" + (mod ? boble : "");
            } else if (this.omNu().indexOf("midt") >= 0) h += '<span class="ba-plads">← ? →</span>';
            h += "</div>";
            if (C.regn) {
                var c = this.konc(), saetter = this.venterPaa("saet"), brugt = this.led().slice(0, this.sat).map(function (d) { return d.s; });
                h += '<div class="ba-chips">' + r.orden.map(function (s) {
                    var d = mig.led().filter(function (x) { return x.s === s; })[0];
                    var aendret = mig.indFaerdig && o.ind && o.ind.s === s;
                    var kan = saetter && brugt.indexOf(s) < 0;
                    return '<button type="button" class="ba-chip' + (kan ? " kan" : "") + (aendret ? " ind" : "") + (mig.chipFejl === s ? " fejl" : "") + '" data-chip="' + s + '"' + (kan ? "" : " disabled") + ">[" + d.f + "] = " + mig.tal(c[s]) + " M</button>";
                }).join("") + indknap + "</div>";
                var tb = this.synlig("talbrok") || this.slags() === "saet", om = this.omNu().indexOf("midtrad") >= 0;
                h += '<div class="ba-midt"><span class="ba-y">Y =</span>' + this.brokHTML(om && !tb);
                if (tb) h += '<span class="ba-y">=</span>' + this.talbrokHTML(om);
                if (this.synlig("res")) h += '<span class="ba-y">= <b>' + this.tal(o.Y) + this.enhed() + "</b></span>";
                h += "</div>";
            } else {
                h += '<div class="ba-midt stor"><span class="ba-side">' + indknap + '</span><span class="ba-y">Y =</span>' + this.brokHTML(this.omNu().indexOf("brok") >= 0) + '<span class="ba-side"></span></div>';
            }
            return h;
        };

        P.layout = function () {
            var l = this.lay = this.arkene(0, 500);
            var fs = NK.klamp(l.F.h / 19.5, 15.5, 25);
            l.fs = fs;
            /* Tallinjen nederst paa arket */
            l.ly = l.F.y + l.F.h - Math.round(NK.klamp(l.F.h * 0.13, 42, 62));
            l.mx = l.F.x + l.F.b / 2;
            l.half = l.F.b / 2 - 66;
            var e = this.dom.ark;
            e.style.left = l.F.x + "px"; e.style.top = l.F.y + "px";
            e.style.width = Math.round(l.F.b) + "px";
            e.style.height = Math.round(l.ly - l.F.y - 60) + "px";
            e.style.fontSize = fs.toFixed(1) + "px";
            this.placerTavle();
            this.saetAnker("tallinje", l.F.x + 12, l.ly - 66, l.F.b - 24, 66 + (l.F.y + l.F.h - l.ly) - 6);
            this.synk(true);
        };

        P.synkEgen = function () { NK.saetHTML(navn + "-ark", this.arkHTML()); };

        /* ----- Tallinjen ----------------------------------------------------------- */
        P.px = function (Y) {
            var v = Math.log(Y / this.reak().K) / Math.LN10 / 0.75;
            return this.lay.mx + NK.klamp(v, -1, 1) * this.lay.half;
        };

        function vandretPil(ctx, x1, x2, y, farve, stiplet) {
            var d = x2 > x1 ? 1 : -1, l = Math.abs(x2 - x1);
            if (l < 6) return;
            var hoved = Math.min(l, 15);
            ctx.save();
            ctx.fillStyle = ctx.strokeStyle = farve;
            ctx.lineWidth = 6;
            if (stiplet) ctx.setLineDash([7, 6]);
            ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - d * hoved, y); ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - d * hoved, y - 9); ctx.lineTo(x2 - d * hoved, y + 9); ctx.closePath(); ctx.fill();
            ctx.restore();
        }

        P.tegnEgen = function (ctx) {
            var l = this.lay, o = this.opg.o, r = this.reak(), y = l.ly, s = l.s;
            var om = this.omNu();
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            /* Paa fane 4 kommer tallinjen foerst, naar Y er regnet ud */
            if (C.regn && !this.synlig("y")) return;
            /* Linjen */
            ctx.strokeStyle = "#8d8776";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(l.mx - l.half, y); ctx.lineTo(l.mx + l.half, y); ctx.stroke();
            ctx.font = font("400", 14.5 * s);
            ctx.fillStyle = FV.MAT;
            ctx.textAlign = "left"; ctx.fillText("lille Y", l.mx - l.half, y - 16);
            ctx.textAlign = "right"; ctx.fillText("stor Y", l.mx + l.half, y - 16);
            ctx.textAlign = "center";
            /* K */
            ctx.strokeStyle = FV.GROEN;
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(l.mx, y - 40); ctx.lineTo(l.mx, y + 9); ctx.stroke();
            ctx.font = font("600", 18 * s);
            ctx.fillStyle = FV.GROEN;
            ctx.fillText("K = " + r.Ktekst, l.mx, y - 52);

            var ny = this.yNu();
            if (ny) {
                var x = this.px(ny.Y), x1 = this.px(this.Yefter());
                /* Den orange pil: indgrebet flyttede Y vaek fra K */
                if (o.ind && this.synlig("y")) {
                    var xo = this.modDel > 0 ? x1 : x;
                    vandretPil(ctx, l.mx, xo, y - 15, FV.ORANGE);
                    if (this.yT >= Y_S) {
                        ctx.font = font("600", 15 * s);
                        ctx.fillStyle = FV.ORANGE_M;
                        ctx.textAlign = x1 < l.mx ? "right" : "left";
                        ctx.fillText("indgreb", x1 + (x1 < l.mx ? -8 : 8), y - 15);
                    }
                }
                /* Den blaa pil: reaktionen bringer Y tilbage til K */
                if (this.synlig("retning") && this.yT >= (o.ind ? Y_S : 0)) {
                    if (this.modDel < 1) vandretPil(ctx, x1, l.mx - (x1 < l.mx ? 4 : -4), y - 33, "#9cc2e4", true);
                    if (this.modDel > 0) vandretPil(ctx, x1, x - (x1 < l.mx ? 3 : -3), y - 33, FV.BLAA);
                    if (o.ind) {
                        ctx.font = font("600", 15 * s);
                        ctx.fillStyle = FV.BLAA_M;
                        ctx.textAlign = x1 < l.mx ? "right" : "left";
                        ctx.fillText("modvirker", x1 + (x1 < l.mx ? -8 : 8), y - 34);
                    }
                }
                /* Y */
                ctx.beginPath();
                ctx.arc(x, y, 9, 0, Math.PI * 2);
                ctx.fillStyle = ny.ukendt ? FV.PAPIR : "#1d2433";
                ctx.fill();
                ctx.lineWidth = 2.5;
                ctx.setLineDash(ny.ukendt ? [4, 3] : []);
                ctx.strokeStyle = "#1d2433";
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.font = font("600", 18 * s);
                ctx.fillStyle = FV.TEKST;
                ctx.textAlign = "center";
                ctx.fillText(ny.ukendt ? "Y = ?" : "Y = " + this.tal(ny.Y) + this.enhed(), x, y + 25);
            }
            if (om.indexOf("tallinje") >= 0) NK.Tegn.omRing(ctx, l.F.x + 16, y - 62, l.F.b - 32, 62 + (l.F.y + l.F.h - y) - 10, 12);
        };

        P.klikScene = function () { };

        NK["Sim_" + navn] = Sim;
        return Sim;
    };
}());
