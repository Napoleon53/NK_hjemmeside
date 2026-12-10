/* =====================================================================
   bord.js - scenen, som begge faner deler

   Et bord med hvide fliser bag, et stativ med to reagensglas (vand til
   venstre, heptan til hoejre), et proeveglas med stoffet og en pipette
   (vaesker) eller en spatel (faste stoffer), og kortet med
   strukturformlen paa vaeggen.

   Pipetten traekkes ned i et glas; slippes den over glasset, flyver den
   paa plads og drypper. Et klik paa et glas er det samme (fanen
   bestemmer). Fanerne kobles paa med NK.Bord.kobl(Prototype, valg) og
   kan give disse kroge:
     maaTilsaette(i)     maa stoffet i glas i nu?
     slipPaaGlas(i)      pipetten er sluppet over glas i (ellers sendTil)
     efterTilsaet(i)     stoffet er i glasset
     klikGlas(i)         klik paa glas i
     klikProeve()        klik paa pipetten eller proeveglasset
     klikKort(pt)        klik paa kortet
     tegnKortet(ctx)     kortet med formlen (lay.formel) og evt. soejlen
     visTraekPil()       den gule pil ved pipetten
     skjulProeve()       proeveglasset og pipetten er ikke fremme endnu
     visPraedikat(opl)   0-1: maerket polaert/upolaert over glasset (1 = helt fremme)
   valg.soejle: plads under formlen til soejlen (fane 2)
   valg.prefix: begyndelsen paa id'erne for ankerne og tekstboksen

   Kortet paa vaeggen har navnet foroven og formlen (lay.formel), paa
   fane 2 ogsaa soejlen. Spoergsmaalene staar paa papirkortet oeverst i
   midten af scenen (js/tekstboks.js, brugerens oensker 23. okt. og 4. nov.
   2026), og alt andet begynder under kortZone(). Der er ingen linje nederst.

   Over hvert glas staar navnet og under det, om vaesken er polaer
   eller upolaer (brugerens oenske 22. okt. 2026: "Disse praedikater maa
   gerne komme ind paa tegningen").
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.Tegn;
    var S = NK.Sprites;
    var M = NK.Molekyle;

    var FLYV = 0.3, HJEM = 0.35;
    var VENSTRE_PLADS = 165;      /* til maerkaterne til venstre for vandglasset */
    var MAERKE_PLADS = 46;        /* over glassene: navnet og polaert/upolaert */
    var SOEJLE_H = 40;            /* soejlen under formlen (fane 2) */
    var FORMEL_MIN = 90;          /* under det viger soejlen for formlen */
    var FORMEL_NOK = 90;          /* under det bruges det smalle layout */

    /* Vaesken i pipetten (pipettens enheder): glassets inderside fra
       S.BIL_MAAL.pipette.ind, lys som i den gamle SVG og med stoffets farve */
    function tegnPipVaeske(ctx, s) {
        var ind = S.BIL_MAAL.pipette.ind;
        ctx.beginPath();
        ind.forEach(function (r, i) { if (i === 0) ctx.moveTo(r[1], r[0]); else ctx.lineTo(r[1], r[0]); });
        for (var i = ind.length - 1; i >= 0; i--) ctx.lineTo(ind[i][2], ind[i][0]);
        ctx.closePath();
        ctx.fillStyle = "rgba(207, 227, 243, 0.55)";
        ctx.fill();
        if (s && s.tint) {
            var t = s.tint;
            ctx.fillStyle = "rgba(" + t[0] + "," + t[1] + "," + t[2] + "," + Math.min(0.6, t[3] * 2.6) + ")";
            ctx.fill();
        }
        ctx.beginPath();
        ctx.moveTo(ind[0][1], ind[0][0]);
        ctx.lineTo(ind[0][2], ind[0][0]);
        ctx.strokeStyle = "rgba(95, 113, 130, 0.6)";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    /* Kortets hoved (navn og formel): samme maal som T.kort i js/tegning.js */
    function hovedHoejde(b) { return 26 + 0.8 * NK.klamp(b * 0.045, 15, 20); }

    function kobl(P, valg) {
        valg = valg || {};

        P.bordStart = function () {
            this.glas = D.OPL.map(function (o) { return new NK.Glas(o); });
            this.pip = { tilstand: "hjemme", t: 0, fra: null, til: -1, pos: null, hop: 0 };
            this.over = -1;
            this.tryk = null;
            this.bordMus();
        };

        /* Nye glas: begge glas tømmes, og pipetten er hjemme */
        P.nyeGlas = function () {
            this.glas.forEach(function (g) { g.nulstil(); });
            this.pip.tilstand = "hjemme";
            this.pip.til = -1;
            this.over = -1;
            this.tryk = null;
        };

        P.redskab = function () {
            var s = D.stof(this.stof);
            return s && s.tilstand === "fast" ? "spatel" : "pipette";
        };

        /* ----- Layout ---------------------------------------------------------
           Bred scene: glassene til venstre, kortet til hoejre for dem.
           Smal scene: kortet foroven i hele bredden, glassene under det.
           Bliver formlen paa et bredt layout for lille, bruges det smalle. */
        P.bordLayout = function () {
            var lay = this.beregnLayout(true);
            if (lay.bred && lay.formel.h < FORMEL_NOK) {
                var smal = this.beregnLayout(false);
                if (smal.formel.h > lay.formel.h) lay = smal;
            }
            this.lay = lay;

            var p = valg.prefix, glasY = lay.glas[0].y;
            if (p) {
                this.saetAnker(p + "-anker-glas", lay.rack.x - 8, glasY - MAERKE_PLADS, lay.rack.b + 16, lay.bordY - glasY + MAERKE_PLADS + 4);
                this.saetAnker(p + "-anker-proeve", lay.vial.x - 8, lay.pipTop - 8, lay.vial.b + 16, lay.bordY - lay.pipTop + 12);
                this.saetAnker(p + "-anker-kort", lay.kort.x, lay.kort.y, lay.kort.b, lay.kort.h);
            }
            if (this.efterLayout) this.efterLayout();
        };

        /* Den hoejde, papirkortet har faaet sat af oeverst i scenen. Selvtesten
           maaler kortet med de laengste tekster i en almindelig og en lav skaerm. */
        P.kortZone = function () {
            var W = this.L ? this.L.b : 900;
            var z = window.innerHeight / (window.NK_SKALA || 1) <= 720 ? 162 : 180;
            if (W < 450) z += 124;
            else if (W < 600) z += 44;
            else if (W < 760) z += 22;
            return z;
        };

        P.beregnLayout = function (vilBred) {
            var W = this.L.b, H = this.L.h;
            var lay = { W: W, H: H };
            var m = NK.klamp(W * 0.02, 8, 18);
            lay.m = m;
            var top0 = this.kortZone() + 8;
            lay.top0 = top0;
            lay.bordY = Math.round(H - NK.klamp(H * 0.12, 40, 92));
            var soejle = valg.soejle ? SOEJLE_H : 0;

            var tH = NK.klamp(Math.min(H * 0.52, lay.bordY * 0.66), 110, 390);
            var k = tH / 360;
            /* Glassene og navnene over dem holder sig under papirkortet */
            k = Math.max(0.3, Math.min(k, (lay.bordY - top0 - MAERKE_PLADS) / 375));
            var rackX = Math.max(m + VENSTRE_PLADS + 120 * k, W * 0.27);
            var kortX = rackX + 80 * k + 30;
            lay.bred = vilBred && W - m - kortX >= 300;

            if (!lay.bred) {
                /* Kortet foroven i hele bredden; tekstboksen ved siden af
                   formlen, naar der er bredde til det */
                var smalB = W - 2 * m;
                var ch = NK.klamp(H * 0.3, 130, 240) + soejle;
                /* Kortet maa ikke tage pladsen fra glassene i mindste skala */
                ch = Math.min(ch, Math.max(110, lay.bordY - top0 - MAERKE_PLADS - 6 - 0.3 * 375));
                lay.kort = { x: m, y: top0, b: smalB, h: ch };
                var kMaks = (lay.bordY - (lay.kort.y + ch) - MAERKE_PLADS - 6) / 375;
                k = Math.max(0.3, Math.min(k, kMaks));
                rackX = Math.max(m + VENSTRE_PLADS * 0.85 + 120 * k, W * 0.3);
            }
            lay.k = k;
            lay.rack = { x: rackX - 120 * k, y: lay.bordY - 230 * k, b: 240 * k, h: 230 * k };
            var glasY = lay.bordY - 375 * k;
            lay.glas = [-1, 1].map(function (side) {
                var cx = rackX + side * 50 * k;
                return { cx: cx, x: cx - 30 * k, y: glasY, side: side };
            });

            var vk = Math.max(1.2 * k, 0.9);   /* proeveglasset kan ikke blive mindre, saa etiketten kan laeses */
            var vb = 90 * vk, vh = 110 * vk;
            var vx = rackX + 120 * k + 170;   /* plads til maerkaterne ved heptanglasset */
            vx = Math.min(vx, W - m - vb - 6);
            lay.vial = { x: vx, y: lay.bordY - vh, k: vk, b: vb, h: vh, cx: vx + vb / 2 };
            /* Pipettens top, naar den staar i proeveglasset */
            lay.pipTop = lay.vial.y + 88 * vk - 170 * k;

            if (lay.bred) {
                var kb = Math.min(W - m - kortX, 640);
                var kx = kortX + (W - m - kortX - kb) / 2;
                /* Kortet gaar ned over fliserne, men holder sig over pipetten og
                   over skiltene ved heptanglasset (hoejst tre portioner i glasset) */
                var kBund = Math.min(lay.pipTop - 14, glasY + (NK.Glas.BUND - 160) * k - 40);
                lay.kort = { x: kx, y: top0, b: kb, h: Math.max(140, Math.min(kBund - top0, 520)) };
            }
            lay.fliseTop = Math.round(Math.max(lay.kort.y + 30, glasY + 150 * k));
            if (!lay.bred) lay.fliseTop = Math.round(glasY + 150 * k);

            kortDele(lay, soejle);
            return lay;
        };

        /* Kortets dele: hovedet, formlen og soejlen (fane 2). Soejlen viger,
           naar formlen ellers bliver for lav; tallene staar ogsaa paa papirkortet. */
        function kortDele(lay, soejle) {
            var r = lay.kort, hoved = hovedHoejde(r.b);
            var fh = r.h - hoved - 12;
            if (fh - soejle < FORMEL_MIN) soejle = 0;
            lay.formel = { x: r.x + 16, y: r.y + hoved, b: r.b - 32, h: fh - soejle };
            lay.soejle = soejle ? { x: lay.formel.x, y: lay.formel.y + lay.formel.h + 2, b: lay.formel.b, h: soejle - 6 } : null;
        }

        P.saetAnker = function (id, x, y, b, h) {
            var e = NK.el(id);
            if (!e) return;
            e.style.left = Math.round(x) + "px";
            e.style.top = Math.round(y) + "px";
            e.style.width = Math.round(b) + "px";
            e.style.height = Math.round(h) + "px";
        };

        P.tilpas = function () {
            if (this.L.tilpas() || !this.lay) this.bordLayout();
        };

        /* ----- Pipetten (eller spatlen) ------------------------------------------ */
        P.pipHjem = function () {
            var v = this.lay.vial;
            if (this.redskab() === "spatel") return { x: v.cx - 12 * v.k, y: v.y + 84 * v.k, v: -1.15 };
            return { x: v.cx + 4 * v.k, y: v.y + 88 * v.k, v: 0.08 };
        };

        /* Over glas i: pipettens spids lige nede i mundingen, spatlen ved kanten */
        P.pipOver = function (i) {
            var g = this.lay.glas[i], k = this.lay.k;
            if (this.redskab() === "spatel") return { x: g.cx + 3 * k, y: g.y + 2 * k, v: -0.38 };
            return { x: g.cx, y: g.y + 34 * k, v: 0 };
        };

        function mellem(a, b, t) {
            return { x: NK.lerp(a.x, b.x, t), y: NK.lerp(a.y, b.y, t), v: NK.lerp(a.v, b.v, t) };
        }

        P.pipPos = function () {
            var p = this.pip;
            switch (p.tilstand) {
                case "traek": return p.pos;
                case "flyv": return mellem(p.fra, this.pipOver(p.til), NK.blod(p.t));
                case "dryp": return this.pipOver(p.til);
                case "hjem": return mellem(p.fra, this.pipHjem(), NK.blod(p.t));
                default:
                    var h = this.pipHjem();
                    return { x: h.x, y: h.y - Math.sin(Math.PI * p.hop) * 14 * this.lay.k, v: h.v };
            }
        };

        P.sendTil = function (i) {
            if (this.pip.tilstand !== "hjemme" && this.pip.tilstand !== "traek") return false;
            this.pip.fra = this.pipPos();
            this.pip.tilstand = "flyv";
            this.pip.t = 0;
            this.pip.til = i;
            return true;
        };

        P.sendHjem = function () {
            this.pip.fra = this.pipPos();
            this.pip.tilstand = "hjem";
            this.pip.t = 0;
        };

        P.pipHjemme = function () { return this.pip.tilstand === "hjemme"; };

        P.opdaterPip = function (dt) {
            var p = this.pip;
            p.hop = Math.max(0, p.hop - dt * 2.5);
            if (p.tilstand === "flyv") {
                p.t += dt / FLYV;
                if (p.t >= 1) {
                    var g = this.glas[p.til];
                    if (g.tilsaet(this.stof)) {
                        p.tilstand = "dryp";
                        p.t = 0;
                    } else {
                        this.sendHjem();
                    }
                }
            } else if (p.tilstand === "dryp") {
                p.t += dt;
                if (this.glas[p.til].tilsaetT < 0) {
                    var i = p.til;
                    this.sendHjem();
                    if (this.efterTilsaet) this.efterTilsaet(i);
                }
            } else if (p.tilstand === "hjem") {
                p.t += dt / HJEM;
                if (p.t >= 1) { p.tilstand = "hjemme"; p.til = -1; }
            }
        };

        P.bordOpdater = function (dt) {
            this.glas.forEach(function (g) { g.opdater(dt); });
            this.opdaterPip(dt);
        };

        /* ----- Hvor er musen? --------------------------------------------------------- */
        P.glasVed = function (pt) {
            var lay = this.lay;
            if (!lay) return -1;
            for (var i = 0; i < 2; i++) {
                var g = lay.glas[i];
                if (Math.abs(pt.x - g.cx) <= 30 * lay.k + 8 && pt.y >= g.y - 6 && pt.y <= lay.bordY) return i;
            }
            return -1;
        };

        P.overProeve = function (pt) {
            var lay = this.lay;
            if (!lay || (this.skjulProeve && this.skjulProeve())) return false;
            var v = lay.vial;
            if (pt.x >= v.x - 4 && pt.x <= v.x + v.b + 4 && pt.y >= v.y - 4 && pt.y <= lay.bordY) return true;
            var p = this.pipPos(), k = lay.k;
            if (this.redskab() === "spatel") {
                var ex = Math.cos(p.v), ey = Math.sin(p.v);
                var dx = pt.x - p.x, dy = pt.y - p.y;
                var langs = dx * ex + dy * ey, tvaers = Math.abs(-dx * ey + dy * ex);
                return langs >= -20 * k && langs <= 140 * k && tvaers <= 14 * k + 4;
            }
            return Math.abs(pt.x - p.x) <= 16 * k + 4 && pt.y <= p.y && pt.y >= p.y - 170 * k;
        };

        P.overKort = function (pt) {
            var r = this.lay && this.lay.kort;
            return !!r && pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h;
        };

        /* Glasset under pipettens spids, mens den traekkes */
        P.glasUnderSpids = function () {
            var p = this.pipPos(), lay = this.lay;
            for (var i = 0; i < 2; i++) {
                var g = lay.glas[i];
                if (Math.abs(p.x - g.cx) <= 44 * lay.k + 12 && p.y < lay.bordY && p.y > g.y - 190 * lay.k) {
                    return (!this.maaTilsaette || this.maaTilsaette(i)) ? i : -1;
                }
            }
            return -1;
        };

        /* ----- Musen -------------------------------------------------------------------- */
        P.bordMus = function () {
            var mig = this, c = this.L.canvas;
            c.style.touchAction = "none";

            c.addEventListener("pointerdown", function (e) {
                var pt = mig.L.punkt(e);
                mig.tryk = { x: pt.x, y: pt.y, flyttet: false };
                if (mig.laererUnder && mig.laererUnder(pt.x, pt.y)) return;
                if (mig.pipHjemme() && mig.overProeve(pt) && (!mig.maaTraekke || mig.maaTraekke())) {
                    var p = mig.pipPos();
                    mig.tryk.proeve = true;
                    mig.tryk.dx = p.x - pt.x;
                    mig.tryk.dy = p.y - pt.y;
                    /* Proeveglasset: grib pipetten, ikke glasset */
                    if (pt.y > p.y - 10) { mig.tryk.dx = 0; mig.tryk.dy = 30 * mig.lay.k; }
                    try { c.setPointerCapture(e.pointerId); } catch (x) { /* ingen capture */ }
                }
            });

            c.addEventListener("pointermove", function (e) {
                var pt = mig.L.punkt(e), t = mig.tryk;
                if (t && t.proeve) {
                    if (!t.flyttet && Math.abs(pt.x - t.x) + Math.abs(pt.y - t.y) > 6) {
                        t.flyttet = true;
                        mig.pip.tilstand = "traek";
                    }
                    if (mig.pip.tilstand === "traek") {
                        mig.pip.pos = {
                            x: NK.klamp(pt.x + t.dx, 10, mig.L.b - 10),
                            y: NK.klamp(pt.y + t.dy, 40, mig.lay.bordY - 4),
                            v: mig.redskab() === "spatel" ? -0.38 : 0
                        };
                        mig.over = mig.glasUnderSpids();
                    }
                    c.style.cursor = "grabbing";
                    return;
                }
                c.style.cursor = mig.markoer(pt);
            });

            function slip(e, afbrudt) {
                var t = mig.tryk;
                mig.tryk = null;
                if (!t) return;
                var pt = mig.L.punkt(e);
                if (t.proeve && mig.pip.tilstand === "traek") {
                    var i = afbrudt ? -1 : mig.over;
                    mig.over = -1;
                    if (i >= 0) {
                        if (mig.slipPaaGlas) mig.slipPaaGlas(i);
                        else mig.sendTil(i);
                        if (mig.pip.tilstand === "traek") mig.sendHjem();
                    } else {
                        mig.sendHjem();
                        if (mig.slipVed) mig.slipVed(pt);
                    }
                    return;
                }
                if (afbrudt || Math.abs(pt.x - t.x) + Math.abs(pt.y - t.y) > 8) return;
                mig.bordKlik(pt);
            }
            c.addEventListener("pointerup", function (e) { slip(e, false); });
            c.addEventListener("pointercancel", function (e) { slip(e, true); });
        };

        P.bordKlik = function (pt) {
            if (this.laererIntroKlik && this.laererIntroKlik(pt.x, pt.y)) return;
            if (this.laererKlik && this.laererKlik(pt.x, pt.y)) return;
            var i = this.glasVed(pt);
            if (i >= 0) { if (this.klikGlas) this.klikGlas(i); return; }
            if (this.overProeve(pt)) {
                if (this.pipHjemme()) this.pip.hop = 1;
                if (this.klikProeve) this.klikProeve();
                return;
            }
            if (this.overKort(pt)) { if (this.klikKort) this.klikKort(pt); return; }
            if (this.klikAndet) this.klikAndet(pt);
        };

        P.markoer = function (pt) {
            if (this.laererUnder && this.laererUnder(pt.x, pt.y)) return "pointer";
            if (this.pipHjemme() && this.overProeve(pt) && (!this.maaTraekke || this.maaTraekke())) return "grab";
            if (this.glasVed(pt) >= 0) return "pointer";
            if (this.overKort(pt) && this.kortMarkoer) return this.kortMarkoer(pt);
            return "default";
        };

        /* ----- Tegningen ------------------------------------------------------------------ */
        P.bordTegn = function () {
            var ctx = this.L.ctx, lay = this.lay, k = lay.k, mig = this;
            var s = D.stof(this.stof);
            T.rum(ctx, lay.W, lay.H, lay.fliseTop, lay.bordY + 6);

            if (this.tegnKortet) this.tegnKortet(ctx);
            else if (s) {
                T.kort(ctx, lay.kort, s, {});
                var mol = M.laes(s);
                M.tegn(ctx, mol, M.plan(mol, lay.formel, 46), {});
            }

            T.bord(ctx, 0, lay.W, lay.bordY, lay.H + 10);

            /* Stativet, glassene og stativets forkant */
            S.tegn(ctx, "stativ", lay.rack.x, lay.rack.y, lay.rack.b, lay.rack.h);
            this.glas.forEach(function (g, i) {
                var gl = lay.glas[i];
                var lys = mig.over === i || (mig.maalGlas && mig.maalGlas() === i);
                if (lys) {
                    ctx.save();
                    ctx.fillStyle = "rgba(242, 197, 61, " + (0.28 + 0.12 * Math.sin(mig.tid * 6)) + ")";
                    NK.rundtRekt(ctx, gl.x - 9, gl.y - 8, 60 * k + 18, 360 * k + 12, 12);
                    ctx.fill();
                    ctx.restore();
                }
                ctx.save();
                ctx.translate(gl.x + 30 * k, gl.y + 160 * k);
                ctx.rotate(g.vinkel());
                ctx.scale(k, k);
                ctx.translate(-30, -160);
                g.tegn(ctx);
                S.tegn(ctx, "reagensglas", 0, 0, 60, 360);
                ctx.restore();
            });
            S.tegn(ctx, "stativ_forkant", lay.rack.x, lay.rack.y + 22 * k, lay.rack.b, 14 * k);

            this.tegnMaerker(ctx);

            this.glas.forEach(function (g, i) { mig.tegnIagttagelse(ctx, g, i); });

            /* Proeveglasset; pipetten staar i det, naar den er hjemme */
            if (this.skjulProeve && this.skjulProeve()) return;
            var hjemme = this.pipHjemme();
            T.proeveglas(ctx, lay.vial.x, lay.vial.y, lay.vial.k, s, hjemme ? function () { mig.tegnPip(ctx); } : null);
            if (!hjemme) this.tegnPip(ctx);

            if (this.visTraekPil && this.visTraekPil() && hjemme) {
                T.traekPil(ctx, lay.vial.x - 20, lay.vial.y - 14 * k, this.tid, -1);
            }
        };

        /* Over hvert glas: navnet og under det polaert eller upolaert.
           Staar glassene taet (lille skala), rykkes maerkerne ud til siderne. */
        P.maerker = function (ctx) {
            var lay = this.lay, k = lay.k;
            var px = NK.klamp(14 * k + 2, 13, 16), ppx = 13;
            var ud = D.OPL.map(function (opl, i) {
                var navn = D.stof(opl).navn, pol = D.polaritet(opl);
                ctx.save();
                ctx.font = T.font("700", px);
                var bn = ctx.measureText(navn).width;
                ctx.restore();
                var bp = T.praedikatBredde(ctx, pol, ppx);
                return { navn: navn, pol: pol, polaer: D.polaer(opl), b: Math.max(bn, bp), bp: bp, cx: lay.glas[i].cx, y: lay.glas[i].y, px: px, ppx: ppx };
            });
            var mangler = (ud[0].b + ud[1].b) / 2 + 10 - (ud[1].cx - ud[0].cx);
            if (mangler > 0) { ud[0].cx -= mangler / 2; ud[1].cx += mangler / 2; }
            ud.forEach(function (mk) {
                mk.navnY = mk.y - 31;
                mk.polY = mk.y - 14;
            });
            return ud;
        };

        /* Maerket kommer frem, naar fanen siger det (visPraedikat: 0 til 1);
           det vokser frem fra midten, saa man ser, at det er nyt */
        P.tegnMaerker = function (ctx) {
            var mig = this;
            this.maerker(ctx).forEach(function (mk, i) {
                NK.tekst(ctx, mk.navn, mk.cx, mk.navnY, {
                    justering: "center", font: T.font("700", mk.px), farve: "#eef2f6", kant: true
                });
                var vis = mig.visPraedikat ? mig.visPraedikat(D.OPL[i]) : 1;
                if (vis <= 0) return;
                ctx.save();
                ctx.translate(mk.cx, mk.polY);
                var sk = vis >= 1 ? 1 : NK.pop(vis);
                ctx.scale(sk, sk);
                T.praedikat(ctx, 0, 0, mk.pol, mk.polaer, mk.ppx);
                ctx.restore();
            });
        };

        P.tegnPip = function (ctx) {
            var navn = this.redskab(), p = this.pipPos(), k = this.lay.k;
            var mf = S.MAAL[navn];
            var s = D.stof(this.stof);
            /* ChatGPT-pipetten er tom; vaesken i den nederste del tegnes her
               bag glasset (i SVG'en var den tegnet i filen) */
            var vaeske = navn === "pipette" && S.bil("pipette") ? function (c) { tegnPipVaeske(c, s); } : null;
            S.tegnPositur(ctx, navn, p, mf.anker, 1, k, vaeske);
            var fuld = this.pip.tilstand !== "hjem" && !(this.pip.tilstand === "dryp" && this.pip.t > 0.25);
            if (navn === "spatel" && s && fuld) {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.v);
                ctx.scale(k, k);
                ctx.translate(-mf.anker.x, -mf.anker.y);
                T.spatelIndhold(ctx, s);
                ctx.restore();
            }
        };

        /* Skiltet med iagttagelsen og navnene paa lagene ved siden af glasset */
        P.tegnIagttagelse = function (ctx, g, i) {
            if (!g.resultat) return;
            var lay = this.lay, gl = lay.glas[i], k = lay.k, side = gl.side;
            /* Uden for stativets stolpe, saa stregen gaar ind til laget */
            var kant = side < 0 ? Math.min(gl.cx - 30 * k - 10, lay.rack.x - 4) : Math.max(gl.cx + 30 * k + 10, lay.rack.x + lay.rack.b + 4);
            var ind = gl.cx + side * 16 * k;
            var ny = function (y) { return gl.y + y * k; };
            var top = ny(g.overflade());
            T.skilt(ctx, kant, top - 22, g.resultat.obs, g.resultat.blandes, side);
            var s = g.s();
            if (s.tilstand === "vaeske" && !g.resultat.blandes) {
                g.lagMidter().forEach(function (l) {
                    T.lagNavn(ctx, kant + side * 4, ny(l.y), ind, l.navn, side);
                });
            } else if (s.tilstand === "fast" && !g.resultat.blandes) {
                T.lagNavn(ctx, kant + side * 4, ny(NK.Glas.BUND - 8), ind, s.navn, side);
            }
        };
    }

    NK.Bord = { kobl: kobl };
}());
