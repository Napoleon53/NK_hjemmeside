/* =====================================================================
   fabrik_forloeb.js - fane 1 foer ordrerne (Niels 17. dec. 2026)

   Fabrikken begyndte foer direkte med ordre 1. Nu kommer to opgaver i
   bogens raekkefoelge (C 4.6) foerst, og eleven klikker sig selv videre
   til ordrerne ("lad overgangen til ordrene vaere noget man selv klikker
   sig ind i.. saa man pludselig ikke bliver forvirret"):

     1. Fedtsyrerne      En fedtsyre ad gangen staar stort i scenen.
                         Eleven klikker paa dobbeltbindingerne og giver
                         fedtsyren navnet mættet, monoumættet eller
                         polyumættet. Navnet kommer paa flisen paa bordet.
     2. Byg et fedtstof  Glycerol kommer frem. Eleven traekker fedtsyrer op
                         paa OH-grupperne, og vandmolekylerne bliver staaende
                         ved siden af, saa de kan taelles.
     Overgangen          Et kort med "Nu skal du bygge fedtstoffer til fem
                         kunder." og knappen Foerste ordre. Kortet Dit
                         fedtstof i panelet kommer frem med gul kant.

   Trinene staar i D.FORLOEB (js/data.js). fase er "forloeb", "overgang"
   eller "ordrer". Fremskridtet (klaret) gemmes sammen med ordrerne; har
   eleven leveret en ordre foer, begynder fanen i ordrerne.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var F = NK.Fedt;
    var Tg = NK.Tegn;
    var P = NK.SimFabrik.prototype;
    var GUL = "#f2c53d";

    function afstTilLinje(p, a, b) {
        var vx = b.x - a.x, vy = b.y - a.y, wx = p.x - a.x, wy = p.y - a.y;
        var c1 = vx * wx + vy * wy;
        if (c1 <= 0) return Math.sqrt(wx * wx + wy * wy);
        var c2 = vx * vx + vy * vy;
        if (c2 <= c1) return Math.sqrt((p.x - b.x) * (p.x - b.x) + (p.y - b.y) * (p.y - b.y));
        var t = c1 / c2, dx = p.x - (a.x + t * vx), dy = p.y - (a.y + t * vy);
        return Math.sqrt(dx * dx + dy * dy);
    }

    /* ----- Start og fremskridt ---------------------------------------------------- */
    P.forloebStart = function (gemt) {
        var k = gemt && Array.isArray(gemt.klaret) ? gemt.klaret : [];
        this.klaret = [k[0] === true, k[1] === true];
        if (this.leveret.length) this.klaret = [true, true];
        this.parkVand = [];
        this.stor = null;
        this.typer = {};
        this.hjF = 0;
        if (this.klaret[1]) {
            this.fase = "ordrer";
            this.alleTyper();
        } else {
            this.startOpgaveF(this.klaret[0] ? 1 : 0);
        }
    };

    P.alleTyper = function () {
        var t = this.typer;
        D.SYRER.forEach(function (s) { t[s.id] = s.slags; });
    };

    P.trinF = function () {
        var o = D.FORLOEB[this.opgNr];
        return this.fase === "forloeb" && o ? o.trin[this.trinNr] : null;
    };

    /* Opgave n begynder forfra: glycerol uden fedtsyrer, intet vand */
    P.startOpgaveF = function (n) {
        var mig = this;
        this.fase = "forloeb";
        this.opgNr = n;
        this.koe = [];
        this.traek = null;
        this.slots.forEach(function (s, i) {
            if (!s.syre) return;
            if (mig.lay) mig.tagAf(i, true);
            else { s.syre = null; s.t = 1; }
        });
        this.vande = [];
        this.parkVand = [];
        this.vandNavn = false;
        this.typer = {};
        if (n > 0) this.alleTyper();
        this.stor = null;
        this.startTrin(0);
        this.visFedt();
    };

    P.startTrin = function (t) {
        this.trinNr = t;
        var tr = this.trinF();
        this.tilst = "spm";
        this.valgtJ = null;
        this.forkerte = {};
        this.hjF = 0;
        this.vist = false;
        this.fundne = {};
        this.trinVent = -1;
        this.noteTid = 0;
        this.besked("", "");
        if (tr && tr.syre && (!this.stor || this.stor.id !== tr.syre)) this.stor = { id: tr.syre, t: 0 };
        if (this.opgNr !== 0) this.stor = null;
        this.visOrdre();
    };

    /* ----- Svarene ------------------------------------------------------------------- */
    P.valgF = function (j) {
        var tr = this.trinF();
        if (!tr || tr.type !== "valg" || this.tilst !== "spm" || this.forkerte[j]) return;
        this.valgtJ = j;
        if (this.beskedKlasse === "skidt") this.besked("", "");
        this.visOrdre();
    };

    P.indsendF = function () {
        var tr = this.trinF();
        if (!tr || this.tilst !== "spm") return;
        if (tr.type !== "valg" || this.valgtJ === null) { this.sk.blink(); return; }
        var v = tr.svar[this.valgtJ];
        if (v.ok) { this.rigtigF(false); return; }
        this.forkerte[this.valgtJ] = true;
        this.valgtJ = null;
        this.besked(NK.html(v.nej), "skidt");
        this.visOrdre();
    };

    P.rigtigF = function (vist) {
        var tr = this.trinF(), mig = this;
        this.tilst = "bliv";
        this.vist = !!vist;
        if (tr.navngiv) Object.keys(tr.navngiv).forEach(function (id) { mig.typer[id] = tr.navngiv[id]; });
        if (tr.vandNavn) this.vandNavn = true;
        this.besked("", "");
        this.visOrdre();
    };

    P.videreF = function () {
        if (this.tilst !== "bliv") return;
        var o = D.FORLOEB[this.opgNr];
        if (this.trinNr + 1 < o.trin.length) { this.startTrin(this.trinNr + 1); return; }
        this.klaret[this.opgNr] = true;
        this.gemFremskridt();
        if (this.opgNr + 1 < D.FORLOEB.length) this.startOpgaveF(this.opgNr + 1);
        else this.overgang();
    };

    /* Giv hint -> Naeste hint -> Vis svaret */
    P.hintF = function () {
        var tr = this.trinF();
        if (!tr || this.tilst !== "spm") return;
        var hint = tr.hint || [];
        if (this.hjF < hint.length) {
            this.hjF++;
            this.besked("<b>Hint:</b> " + NK.html(hint[this.hjF - 1]), "gul");
            this.visOrdre();
            return;
        }
        this.visSvarF();
    };

    P.visSvarF = function () {
        var tr = this.trinF(), mig = this;
        if (tr.type === "valg") {
            tr.svar.forEach(function (v, j) { if (v.ok) mig.valgtJ = j; });
            this.rigtigF(true);
        } else if (tr.type === "db") {
            F.kaede(tr.syre, 1).dobbelt.forEach(function (k) { mig.fundne[k] = true; });
            this.rigtigF(true);
        } else if (tr.type === "traek") {
            /* Fedtsyrerne saettes paa én ad gangen; trinnet gaar selv videre */
            var bud = ["O", "S", "L"], mangler = tr.n - this.slots.filter(function (s) { return s.syre; }).length;
            this.koe = [];
            this.slots.forEach(function (s, i) {
                if (!s.syre && mangler > 0) { mig.koe.push({ nr: i, id: bud[i] }); mangler--; }
            });
            this.koeVent = 0.1;
            this.besked("<b>Sådan:</b> " + (tr.n === 1 ? "Fedtsyren sættes på glycerol." : "Fedtsyrerne sættes på glycerol."), "gul");
        }
    };

    /* Et klik paa den store fedtsyre: en dobbeltbinding, en enkeltbinding eller C=O */
    P.dbKlik = function (u) {
        var tr = this.trinF();
        if (!tr || tr.type !== "db" || this.tilst !== "spm") { this.sk.blink(); return; }
        if (u.co) {
            this.besked("Det er dobbeltbindingen mellem C og O i syregruppen. Find en dobbeltbinding mellem to carbonatomer.", "skidt");
            this.visOrdre();
            return;
        }
        var db = F.kaede(tr.syre, 1).dobbelt;
        if (db.indexOf(u.k) < 0) {
            this.besked("Det er en enkeltbinding. En dobbeltbinding tegnes med to streger.", "skidt");
            this.visOrdre();
            return;
        }
        if (this.fundne[u.k]) return;
        this.fundne[u.k] = true;
        var mig = this;
        if (db.every(function (k) { return mig.fundne[k]; })) { this.rigtigF(false); return; }
        this.besked("", "");
        this.besked("Dobbeltbindingen er fundet. Find den næste.", "");
        this.visOrdre();
    };

    /* Maa eleven saette endnu en fedtsyre paa glycerol lige nu? */
    P.maaTilfoeje = function () {
        var tr = this.trinF();
        if (!tr) return this.fase === "ordrer";
        if (tr.type !== "traek" || this.tilst !== "spm" || this.koe.length) return false;
        return this.slots.filter(function (s) { return s.syre; }).length < tr.n;
    };

    /* Musen under opgaverne. true: klikket er brugt (eller kortet blinker) */
    P.forloebNed = function (u) {
        if (u && (u.slags === "laerer" || u.slags === "kop")) return false;
        if (this.fase === "overgang") {
            if (u && (u.slags === "flise" || u.slags === "kaede")) { this.sk.blink(); return true; }
            return false;
        }
        var tr = this.trinF();
        if (!tr) return false;
        if (u && u.slags === "stor") { this.dbKlik(u); return true; }
        if (tr.type === "traek" && this.tilst === "spm") {
            if (u && u.slags === "flise") {
                if (this.maaTilfoeje()) return false;
                this.sk.blink();
                return true;
            }
            if (u && u.slags === "kaede") {
                this.besked("Fedtsyren bliver siddende i denne opgave. Sæt de næste fedtsyrer på de ledige OH-grupper.", "");
                return true;
            }
            return false;
        }
        this.sk.blink();
        return true;
    };

    /* ----- Overgangen og ordrerne ----------------------------------------------------- */
    P.overgang = function () {
        var mig = this;
        this.fase = "overgang";
        this.klaret[1] = true;
        this.gemFremskridt();
        /* Vandmolekylerne svaever vaek */
        this.parkVand.forEach(function (pv, i) {
            var p = mig.parkPos(i);
            mig.vande.push({ ind: false, x: p.x, y: p.y, t: 0, vx: 10 + i * 4 });
        });
        this.parkVand = [];
        this.besked("", "");
        this.visOrdre();
        this.visFedt();
    };

    P.tilOrdrer = function () {
        this.fase = "ordrer";
        this.alleTyper();
        this.frileg = this.leveret.length >= D.ORDRER.length;
        this.ordreNr = 0;
        this.naesteLedige();
        this.nyOrdre();
    };

    /* En raekke i panelet: opgave 0, 1 eller "ordrer" */
    P.gaaTil = function (hvad) {
        if (hvad === "ordrer") {
            if (!this.klaret[1]) return;
            if (this.fase !== "ordrer") this.tilOrdrer();
            return;
        }
        var n = +hvad;
        if (n === 1 && !this.klaret[0]) return;
        this.startOpgaveF(n);
    };

    /* ----- Kortet og panelet ----------------------------------------------------------- */
    P.visForloeb = function () {
        var mig = this;
        if (this.fase === "overgang") {
            this.sk.vis({ kl: "opgave", chip: "Ordrerne",
                tekst: '<span class="sk-spm">' + NK.html(D.OVERGANG.spm) + '</span><span class="sk-ctx">' + NK.html(D.OVERGANG.tekst) + "</span>" });
            this.sk.bliv(null);
            this.sk.knapper({ hint: null, indsend: true, klar: true, indsendTekst: D.OVERGANG.knap });
            this.visRaekker();
            return;
        }
        var o = D.FORLOEB[this.opgNr], tr = this.trinF(), bliv = this.tilst === "bliv";
        var svar = null;
        if (tr.type === "valg") {
            svar = tr.svar.map(function (v, j) {
                return {
                    j: j, t: NK.html(v.t),
                    valgt: !bliv && mig.valgtJ === j,
                    rigtig: bliv && v.ok && !mig.vist,
                    svarVist: bliv && v.ok && mig.vist,
                    forkert: !!mig.forkerte[j],
                    dim: bliv && !v.ok
                };
            });
        }
        this.sk.vis({ kl: "opgave", chip: o.navn + ", trin " + (this.trinNr + 1) + " af " + o.trin.length,
            tekst: '<span class="sk-spm">' + NK.html(tr.spm) + "</span>", svar: svar, laast: bliv });
        if (bliv) {
            var sidst = this.trinNr === o.trin.length - 1;
            var knap = !sidst ? "Næste" : (this.opgNr + 1 < D.FORLOEB.length ? "Videre til " + D.FORLOEB[this.opgNr + 1].navn.toLowerCase() + " →" : "Videre til ordrerne →");
            this.sk.bliv(NK.html(tr.slut), this.vist ? "Svaret" : "Rigtigt", knap, this.vist ? "svar" : "god");
        } else {
            this.sk.bliv(null);
            var hint = tr.hint || [];
            this.sk.knapper({
                hint: this.koe.length ? null : (this.hjF < hint.length ? (this.hjF === 0 ? "Giv hint" : "Næste hint") : "Vis svaret"),
                peg: this.beskedKlasse === "skidt",
                indsend: tr.type === "valg",
                klar: this.valgtJ !== null
            });
        }
        this.visRaekker();
    };

    P.visRaekker = function () {
        var mig = this, html = "";
        var nu = this.fase === "forloeb" ? this.opgNr : 2;
        D.FORLOEB.forEach(function (o, i) {
            var klar = mig.klaret[i], aaben = klar || i === nu;
            html += '<button type="button" class="fl-rk' + (i === nu ? " nu" : "") + (klar ? " klar" : "") + '" data-opg="' + i + '"' +
                (aaben ? "" : " disabled") + '><span class="fl-nr">' + (klar && i !== nu ? "✓" : (i + 1)) + "</span>" +
                (aaben ? '<span class="fl-navn">' + NK.html(o.navn) + "</span>" : '<span class="fl-streg"></span>') + "</button>";
        });
        var oAaben = this.klaret[1], alle = this.leveret.length >= D.ORDRER.length;
        html += '<button type="button" class="fl-rk' + (nu === 2 ? " nu" : "") + (alle ? " klar" : "") + '" data-opg="ordrer"' +
            (oAaben ? "" : " disabled") + '><span class="fl-nr">' + (alle && nu !== 2 ? "✓" : "3") + "</span>" +
            (oAaben ? '<span class="fl-navn">Ordrerne</span>' : '<span class="fl-streg"></span>') +
            '<span class="pips" id="fabrik-pips"' + (this.fase === "ordrer" ? "" : " hidden") + "></span></button>";
        if (this.raekkeHtml !== html) {
            this.raekkeHtml = html;
            NK.el("fabrik-forloeb").innerHTML = html;
            this.pipsHtml = null;
        }
        NK.saetHTML("fabrik-taeller", this.fase !== "ordrer" ? "" :
            (this.frileg ? "alle " + D.ORDRER.length + " leveret" : "<b>" + this.leveret.length + "</b>/" + D.ORDRER.length + " leveret"));
    };

    /* ----- Tegningen ----------------------------------------------------------------- */
    /* Den store fedtsyre i opgave 1 (pixels) */
    P.storGeo = function () {
        var st = this.stor, lay = this.lay;
        if (!st || !lay) return null;
        var kd = F.kaede(st.id, 1);
        var navnH = 34;
        var top = lay.zone + navnH, bund = lay.bordY - 14, venstre = lay.kant + 24, hoejre = lay.W - lay.kant - 24;
        /* En kaede med knaek drejes lidt opad, saa halen bruger bredden, og
           molekylet kan blive stoerre paa en lav skaerm. Syregruppen staar fast. */
        var bedst = null;
        [0, 8, 16].forEach(function (grader) {
            var v = grader * Math.PI / 180, co = Math.cos(v), si = Math.sin(v);
            var pkt = kd.pkt.map(function (p) { return { x: p.x * co + p.y * si, y: -p.x * si + p.y * co }; });
            var x0 = -2.2, x1 = 0, y0 = -1.35, y1 = 0.4;
            pkt.forEach(function (p) { x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
            x1 += 0.45;
            y1 += 0.45;
            var b = Math.min(46, (hoejre - venstre) / (x1 - x0), (bund - top) / (y1 - y0));
            if (!bedst || b > bedst.b * 1.08) bedst = { b: b, pkt: pkt, x0: x0, x1: x1, y0: y0, y1: y1 };
        });
        var b = bedst.b, x0 = bedst.x0, x1 = bedst.x1, y0 = bedst.y0, y1 = bedst.y1;
        var cx = venstre + ((hoejre - venstre) - (x1 - x0) * b) / 2 - x0 * b;
        var cy = top + ((bund - top) - (y1 - y0) * b) / 2 - y0 * b;
        return {
            b: b, cx: cx, cy: cy, oy: cy - b, dobbelt: kd.dobbelt,
            pkt: bedst.pkt.map(function (p) { return { x: cx + p.x * b, y: cy + p.y * b }; }),
            top: cy + y0 * b, venstre: cx + x0 * b, hoejre: cx + x1 * b
        };
    };

    P.storUnder = function (pt) {
        var g = this.storGeo();
        if (!g || this.opgNr !== 0) return null;
        var gr = Math.max(10, g.b * 0.34), bedst = null;
        for (var k = 0; k < g.pkt.length - 1; k++) {
            var d = afstTilLinje(pt, g.pkt[k], g.pkt[k + 1]);
            if (d < gr && (!bedst || d < bedst.d)) bedst = { k: k, d: d };
        }
        var dco = afstTilLinje(pt, { x: g.cx, y: g.cy }, { x: g.cx, y: g.oy });
        if (dco < gr && (!bedst || dco < bedst.d)) return { slags: "stor", co: true };
        return bedst ? { slags: "stor", k: bedst.k } : null;
    };

    P.tegnStor = function (ctx) {
        var g = this.storGeo();
        if (!g) return;
        var s = D.syre(this.stor.id), b = g.b, mig = this, tr = this.trinF();
        var k = NK.blod(Math.min(1, this.stor.t));
        var px = NK.klamp(b * 0.6, 13, 24), lw = NK.klamp(b * 0.085, 2, 3.6), afst = NK.klamp(b * 0.2, 4, 8);
        ctx.save();
        ctx.globalAlpha *= k;
        ctx.translate(0, (1 - k) * 24);
        function streg(d, farve, bredde) {
            var a = g.pkt[d], c = g.pkt[d + 1];
            ctx.save();
            ctx.strokeStyle = farve;
            ctx.lineWidth = bredde;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(c.x, c.y);
            ctx.stroke();
            ctx.restore();
        }
        /* De fundne dobbeltbindinger lyser gult bag kaeden */
        g.dobbelt.forEach(function (d) { if (mig.fundne[d]) streg(d, "rgba(242, 197, 61, 0.85)", lw * 4.5); });
        /* Musen over en binding, mens eleven leder */
        var ov = this.over;
        if (tr && tr.type === "db" && this.tilst === "spm" && ov && ov.slags === "stor" && !ov.co && !this.fundne[ov.k]) {
            streg(ov.k, "rgba(255, 255, 255, 0.16)", lw * 6);
        }
        Tg.kaede(ctx, g.pkt, g.dobbelt, s.farve, lw, afst);
        /* Syregruppen: C=O og OH paa C1 */
        Tg.dobbeltBinding(ctx, g.cx, g.cy, g.cx, g.oy, 0, px * 0.5, lw, afst);
        Tg.atom(ctx, "O", g.cx, g.oy, px, Tg.O_FARVE);
        Tg.binding(ctx, g.cx - b, g.cy, g.cx, g.cy, px * 0.5, 0, lw);
        Tg.atom(ctx, "O", g.cx - b, g.cy, px, Tg.O_FARVE);
        Tg.atom(ctx, "H", g.cx - b - px * 0.78, g.cy, px, Tg.C_FARVE);
        /* Navnet og "?" eller mættet/monoumættet/polyumættet */
        var fs = NK.klamp(b * 0.46, 15, 20), y = g.top - fs * 0.7;
        var type = this.typer[s.id];
        ctx.font = Tg.font("700", fs);
        var nB = ctx.measureText(s.Navn).width;
        ctx.font = Tg.font("600", fs);
        var tT = type || "?", tB = ctx.measureText(tT).width + 18;
        var x = (g.venstre + g.hoejre) / 2 - (nB + 12 + tB) / 2;
        NK.tekst(ctx, s.Navn, x, y, { font: Tg.font("700", fs), farve: "#f2f3f5" });
        var bx = x + nB + 12, by = y - fs * 0.95, bh = fs * 1.35;
        ctx.save();
        NK.rundtRekt(ctx, bx, by, tB, bh, 6);
        if (type) {
            ctx.fillStyle = Tg.rgba(s.farve, 0.18);
            ctx.fill();
        } else {
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = GUL;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
        ctx.restore();
        NK.tekst(ctx, tT, bx + tB / 2, y, { font: Tg.font("600", fs), justering: "center", farve: type ? s.farve : GUL });
        ctx.restore();
    };

    /* Vandmolekylerne fra opgave 2 staar i en soejle til hoejre */
    /* Vandet staar lige til hoejre for fedtstoffet som i et reaktionsskema
       ("+ ?"): det foerste ud for glycerols midte, det naeste over, det sidste under.
       Brugeren 17. dec. 2026: "hvorfor ikke bare ligge det ved siden som om det var
       et normalt reaktionsskema". */
    P.parkPos = function (i) {
        var lay = this.lay, geo = this.geo(), px = geo.px, c1 = geo.slot[1].C1;
        var hoejre = 0;
        F.kaede("S", 1).pkt.forEach(function (p) { hoejre = Math.max(hoejre, p.x); });
        var x = Math.min(c1.x + hoejre * this.b + px * 5.2, lay.W - lay.kant - px * 2);
        var dy = [0, -1, 1][i] || 0;
        return { x: x, y: geo.slot[1].y + dy * px * 3.1 };
    };

    P.tegnParkVand = function (ctx) {
        if (!this.parkVand.length || !this.lay) return;
        var mig = this, px = this.geo().px;
        var p1 = mig.parkPos(0);
        NK.tekst(ctx, "+", p1.x - px * 2.9, p1.y + px * 0.45, { font: Tg.font("700", px * 1.4), justering: "center", farve: "#d8dde6" });
        this.parkVand.forEach(function (pv, i) {
            var p = mig.parkPos(i), k = NK.blod(Math.min(1, pv.t));
            var x = NK.lerp(pv.x0, p.x, k), y = NK.lerp(pv.y0, p.y, k);
            if (mig.vandNavn) { Tg.vand(ctx, x, y, px * 0.95, 1); return; }
            ctx.save();
            ctx.fillStyle = "rgba(124, 196, 242, 0.25)";
            ctx.beginPath();
            ctx.arc(x, y, px * 1.3, 0, Math.PI * 2);
            ctx.fill();
            NK.tekst(ctx, "?", x, y + px * 0.38, { font: Tg.font("700", px * 1.05), justering: "center", farve: GUL });
            ctx.restore();
        });
    };

    function gulRamme(ctx, x, y, b, h) {
        ctx.save();
        ctx.strokeStyle = GUL;
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        NK.rundtRekt(ctx, x, y, b, h, 10);
        ctx.stroke();
        ctx.restore();
    }

    /* Gul ramme om det, kortet spoerger om eller beder eleven bruge (R6, R20) */
    P.tegnOpfordring = function (ctx) {
        var tr = this.trinF(), lay = this.lay;
        this.bobleData = null;
        if (!tr || !lay || this.tilst !== "spm") return;
        if (tr.type === "traek" && this.maaTilfoeje() && !(this.traek && this.traek.flyttet)) {
            var f0 = lay.fliser[0], f3 = lay.fliser[3];
            gulRamme(ctx, f0.x - 5, f0.y - 5, f3.x + f3.b - f0.x + 10, f0.h + 10);
            this.bobleData = { x: (f0.x + f3.x + f3.b) / 2, y: f0.y - 14, tekst: "Træk en fedtsyre op" };
        } else if (this.opgNr === 1 && this.trinNr === 0) {
            var geo = this.geo(), b = geo.b;
            gulRamme(ctx, this.molX - 1.3 * b, geo.slot[0].y - 1.1 * b, 3.9 * b, geo.slot[2].y - geo.slot[0].y + 2.2 * b);
        } else if (tr.type === "valg" && this.parkVand.length && this.trinNr === D.FORLOEB[1].trin.length - 1) {
            var px = this.geo().px, n = this.parkVand.length, yo = this.parkPos(n > 1 ? 1 : 0).y, yn = this.parkPos(n > 2 ? 2 : 0).y, p0 = this.parkPos(0);
            gulRamme(ctx, p0.x - px * 1.8, yo - px * 1.8, px * 3.6, yn - yo + px * 3.6);
        }
    };

    /* Boblen over fliserne (DOM, saa et klik paa den taeller som et klik paa flisen) */
    P.visBobleF = function () {
        var e = NK.el("fabrik-boble"), b = this.bobleData;
        if (!e) return;
        if (!b) { if (!e.hidden) e.hidden = true; return; }
        if (e.textContent !== b.tekst) e.textContent = b.tekst;
        e.hidden = false;
        e.style.left = Math.round(b.x) + "px";
        e.style.top = Math.round(b.y) + "px";
    };

    /* ----- Tiden ----------------------------------------------------------------------- */
    P.opdaterForloeb = function (dt) {
        if (this.stor) this.stor.t = Math.min(1, this.stor.t + dt / 0.6);
        this.parkVand.forEach(function (pv) { pv.t = Math.min(1, pv.t + dt / 0.35); });
        var tr = this.trinF();
        if (!tr || tr.type !== "traek" || this.tilst !== "spm") return;
        var bundet = this.slots.filter(function (s) { return s.syre && s.t >= 1; }).length;
        var vandFremme = this.parkVand.length >= tr.n && this.parkVand.every(function (pv) { return pv.t >= 1; });
        if (bundet < tr.n || !vandFremme || this.koe.length) { this.trinVent = -1; return; }
        /* Scenen staar stille: kortet gaar selv videre til spoergsmaalet og blinker (R10) */
        if (this.trinVent < 0) this.trinVent = 0.5;
        this.trinVent -= dt;
        if (this.trinVent <= 0) {
            this.startTrin(this.trinNr + 1);
            this.sk.blink();
        }
    };
}());
