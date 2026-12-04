/* =====================================================================
   tegning.js - det, der tegnes paa alle tre faner

   TLC-pladen, karret (sprites i lag: bagvaeg, løbevæske, plade, forside
   og laag), flaskerne, UV-kassen (som bogens figur i B8.6), linealen,
   gule ringe og skilte. Alt maales i px; pladen i cm gange s (px pr. cm).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var S = function () { return NK.Sprites; };

    var Tg = {};

    var BLYANT = "#6f747c";
    var UV_PLET = "#2f3640";

    /* ----- Scenens baggrund: en vaeg og et laboratoriebord ------------------- */
    Tg.baggrund = function (ctx, W, H, bordY) {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#1d1f27");
        g.addColorStop(1, "#16171d");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        if (bordY === undefined || bordY >= H) return;
        var b = ctx.createLinearGradient(0, bordY, 0, H);
        b.addColorStop(0, "#3a3d47");
        b.addColorStop(0.08, "#2c2f37");
        b.addColorStop(1, "#22242b");
        ctx.fillStyle = b;
        ctx.fillRect(0, bordY, W, H - bordY);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(0, bordY, W, 1.5);
    };

    /* ----- TLC-pladen ---------------------------------------------------------
       (x, y) er pladens oeverste venstre hjoerne, s er px pr. cm.
       opt: uv (0-1: hvor meget UV-lyset er taendt), ringe (blyantsringe om
       pletterne), navne (tal under banerne), skjul (pletter, der ikke
       tegnes), pletter (en faerdig liste i stedet for pladens egne). */
    Tg.pladeY = function (plade, y, s, h) {
        return y + (plade.hoejde - h) * s;
    };

    Tg.plade = function (ctx, plade, x, y, s, opt) {
        opt = opt || {};
        var B = Math.max(1, plade.bredde * s), Hh = Math.max(1, plade.hoejde * s);
        var uv = opt.uv || 0;
        ctx.save();
        /* Skygge og selve pladen */
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = "#d9dde2";
        NK.rundtRekt(ctx, x - 1, y - 1, B + 2, Hh + 2, 3);
        ctx.fill();
        ctx.shadowColor = "transparent";
        var g = ctx.createLinearGradient(x, y, x + B * 0.4, y + Hh);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, "#eceeea");
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, x, y, B, Hh, 2);
        ctx.fill();
        /* UV-lys: laget lyser groent */
        if (uv > 0) {
            ctx.globalAlpha = uv;
            var gu = ctx.createRadialGradient(x + B / 2, y + Hh * 0.45, 0, x + B / 2, y + Hh * 0.45, Math.max(B, Hh) * 0.78);
            gu.addColorStop(0, "#e2ffd2");
            gu.addColorStop(0.55, "#b3f39a");
            gu.addColorStop(1, "#7fdc68");
            ctx.fillStyle = gu;
            NK.rundtRekt(ctx, x, y, B, Hh, 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        /* Den vaade del af pladen */
        var vaad = plade.status === "klar" ? 0 : 1 - plade.toer;
        if (vaad > 0 && plade.top > 0) {
            var yTop = Tg.pladeY(plade, y, s, plade.top);
            ctx.fillStyle = "rgba(120, 160, 196, " + (0.24 * vaad).toFixed(3) + ")";
            ctx.fillRect(x, yTop, B, y + Hh - yTop);
            ctx.strokeStyle = "rgba(90, 130, 170, " + (0.5 * vaad).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (var k = 0; k <= 12; k++) {
                var xx = x + B * k / 12, yy = yTop + Math.sin(k * 1.7 + plade.t * 3) * 0.8;
                if (k === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
            }
            ctx.stroke();
        }
        ctx.beginPath();
        NK.rundtRekt(ctx, x, y, B, Hh, 2);
        ctx.clip();
        /* Startlinjen med blyant (eller kuglepen) og smaa streger ved banerne */
        var yS = Tg.pladeY(plade, y, s, plade.start);
        var stregFarve = plade.kuglepen ? "#3346c9" : (uv > 0.5 ? "#4f6b47" : BLYANT);
        ctx.strokeStyle = stregFarve;
        ctx.lineWidth = plade.kuglepen ? 1.8 : 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + 0.25 * s, yS);
        ctx.lineTo(x + B - 0.25 * s, yS);
        for (var i = 0; i < plade.baner.length; i++) {
            var bx = x + plade.banePos(i) * s;
            ctx.moveTo(bx, yS - 3.5);
            ctx.lineTo(bx, yS + 3.5);
        }
        ctx.stroke();
        /* Væskefronten med blyant, naar pladen er taget op */
        if (plade.markeret && opt.front !== false) {
            var yF = Tg.pladeY(plade, y, s, plade.start + plade.front);
            ctx.strokeStyle = uv > 0.5 ? "#4f6b47" : BLYANT;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x + 0.25 * s, yF);
            ctx.lineTo(x + B - 0.25 * s, yF);
            ctx.stroke();
        }
        /* Kuglepennens blaek loeber med op som farvede baand (paaskeaegget) */
        if (plade.kuglepen && plade.front > 0) {
            ["blaek1", "blaek2"].forEach(function (id) {
                var st = NK.Data.STOF[id];
                var z = NK.Model.rf(st, plade.loeb) * plade.front;
                var ry = Math.sqrt(0.014 + 0.016 * z) * s;
                var yb = Tg.pladeY(plade, y, s, plade.start + z);
                var gb = ctx.createLinearGradient(0, yb - ry, 0, yb + ry);
                gb.addColorStop(0, "rgba(0,0,0,0)");
                gb.addColorStop(0.5, NK.Tegn.rgba(st.farve, 0.55));
                gb.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = gb;
                ctx.fillRect(x + 0.25 * s, yb - ry, B - 0.5 * s, ry * 2);
            });
        }
        /* Pletterne */
        var pl = opt.pletter || plade.pletter();
        pl.forEach(function (p, j) {
            if (opt.skjul && opt.skjul(p, j)) return;
            var px = x + p.x * s, py = Tg.pladeY(plade, y, s, plade.start + p.z);
            Tg.plet(ctx, px, py, p.rx * s, p.ry * s, p.stof, p.mgd, uv, opt.dagslys !== false);
            if (opt.ringe) {
                ctx.strokeStyle = BLYANT;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.ellipse(px, py, p.rx * s + 4, p.ry * s + 4, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        });
        ctx.restore();
        ctx.strokeStyle = uv > 0.5 ? "#5d8f4f" : "rgba(120,126,136,0.9)";
        ctx.lineWidth = 1;
        NK.rundtRekt(ctx, x, y, B, Hh, 2);
        ctx.stroke();
    };

    /* En plet: farvet i dagslys, moerk i UV-lys. Et farveløst stof ses kun i UV-lys. */
    Tg.plet = function (ctx, x, y, rx, ry, stof, mgd, uv, dagslys) {
        var styrke = 0.55 + 0.45 * (mgd === undefined ? 1 : mgd);
        var farve = null, a = 0;
        if (stof.farve && dagslys) { farve = stof.farve; a = styrke * (1 - 0.5 * uv); }
        if (stof.uv && uv > 0) {
            var au = styrke * uv;
            if (au > a) { farve = stof.farve ? Tg.bland(stof.farve, UV_PLET, 0.55) : UV_PLET; a = au; }
        }
        if (!farve || a <= 0.01) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, ry / rx);
        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, Tg.rgba(farve, 0.95 * a));
        g.addColorStop(0.55, Tg.rgba(farve, 0.82 * a));
        g.addColorStop(1, Tg.rgba(farve, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* ----- Farver ------------------------------------------------------------ */
    function hex(f) {
        var h = f.replace("#", "");
        return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
    }

    Tg.rgba = function (f, a) {
        var c = hex(f);
        return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + NK.klamp(a, 0, 1).toFixed(3) + ")";
    };

    Tg.bland = function (f1, f2, t) {
        var a = hex(f1), b = hex(f2);
        var c = a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); });
        return "#" + c.map(function (v) { return (v < 16 ? "0" : "") + v.toString(16); }).join("");
    };

    /* ChatGPT-billederne i bil/ (figurrunden 4. dec. 2026). bil(navn) giver billedet,
       naar det er hentet, ellers null, og saa tegnes den gamle figur. */
    var BIL = {};
    function bil(navn) {
        var im = BIL[navn];
        if (!im) { im = BIL[navn] = new Image(); im.src = "bil/" + navn + ".webp"; }
        return im.complete && im.naturalWidth > 0 ? im : null;
    }
    Tg.bil = bil;
    ["flaske", "kar", "laag", "laag_knop", "lineal"].forEach(bil);

    /* ----- Karret --------------------------------------------------------------
       K = { x, y, b, h }: spritets rektangel. Indersiden og randen i px.
       Figurrunden 4. dec. 2026 (R27): karret og laaget er ChatGPT-tegninger (bil/kar.webp,
       bil/laag.webp og bil/laag_knop.webp; prompterne ligger i NK_Undervisning/
       animationsforslag/sb8.6-figurer, og proces.py maaler dem). KAR er maalene som
       broekdele af billedet: randens midte og forreste kant, den indre rands halve hoejde,
       bundens midte (dér staar pladen) og forreste kant, glassets indre kanter og de tre
       lodrette dele. Karret fylder K; kanterne tegnes i ret skala, og midten strakkes i
       bredden. Er billederne ikke hentet, tegnes de gamle SVG-sprites. */
    var KAR = { b: 1008, h: 1310, randC: 0.0496, randFor: 0.0985, indreRy: 0.0313, bundC: 0.9336, bundFor: 0.9664,
        x0: 0.0446, x1: 0.9643, venstre: 0.0496, hoejre: 0.9593 };
    /* LAAG: hoejde, fladens midte og halve hoejde, kantens tykkelse og knoppen, alt som
       broekdele af laagets bredde. Laaget er vredet, saa fladen har karrets perspektiv. */
    var LAAG = { forhold: 0.1898, c: 0.1009, ry: 0.0636, tyk: 0.0215, knopX: -0.045, knopY: -0.0577, knopB: 0.088, knopH: 0.0609 };

    /* Karrets skala (px i skaermen pr. px i billedet) og kanternes bredde */
    function karMaal(K) {
        var u = K.h / KAR.h;
        return { u: u, v: KAR.venstre * KAR.b * u, h: (1 - KAR.hoejre) * KAR.b * u };
    }

    Tg.karInde = function (K) {
        if (bil("kar")) {
            var m = karMaal(K);
            return {
                x0: K.x + KAR.x0 * KAR.b * m.u, x1: K.x + K.b - (1 - KAR.x1) * KAR.b * m.u,
                bund: K.y + KAR.bundC * K.h, rand: K.y + KAR.randC * K.h,
                randRy: KAR.indreRy * K.h, randYdre: (KAR.randFor - KAR.randC) * K.h
            };
        }
        return {
            x0: K.x + K.b * 18 / 240, x1: K.x + K.b * 222 / 240,
            bund: K.y + K.h * 284 / 300, rand: K.y + K.h * 24 / 300,
            randRy: K.h * 9 / 300, randYdre: K.h * 12 / 300
        };
    };

    /* Karret i tre lodrette dele: venstre kant, midten (strakt) og hoejre kant */
    function karBil(ctx, K, im) {
        var m = karMaal(K), iw = im.naturalWidth, ih = im.naturalHeight;
        var sv = KAR.venstre * iw, sh = KAR.hoejre * iw;
        ctx.drawImage(im, 0, 0, sv, ih, K.x, K.y, m.v, K.h);
        ctx.drawImage(im, sv, 0, sh - sv, ih, K.x + m.v, K.y, K.b - m.v - m.h, K.h);
        ctx.drawImage(im, sh, 0, iw - sh, ih, K.x + K.b - m.h, K.y, m.h, K.h);
    }

    Tg.karBag = function (ctx, K) {
        var im = bil("kar");
        if (!im) return S().tegn(ctx, "kar_bag", K.x, K.y, K.b, K.h);
        karBil(ctx, K, im);
    };

    /* Løbevæsken i bunden af karret: dybde i px over bunden. I ChatGPT-karret er væsken
       en cylinder: fra bundens ellipse op til overfladens ellipse. */
    Tg.karVaeske = function (ctx, K, dybde, farve) {
        K.dybde = Math.max(0, dybde);
        if (dybde <= 0) return;
        var I = Tg.karInde(K);
        var yv = I.bund - dybde;
        ctx.save();
        var g = ctx.createLinearGradient(0, yv, 0, I.bund);
        g.addColorStop(0, farve || "rgba(178, 212, 238, 0.42)");
        g.addColorStop(1, "rgba(140, 182, 214, 0.55)");
        ctx.fillStyle = g;
        if (bil("kar")) {
            var cx = (I.x0 + I.x1) / 2, rx = (I.x1 - I.x0) / 2, ry = I.randRy;
            ctx.beginPath();
            ctx.ellipse(cx, yv, rx, ry, 0, Math.PI, Math.PI * 2);
            ctx.lineTo(I.x1, I.bund);
            ctx.ellipse(cx, I.bund, rx, ry, 0, 0, Math.PI);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "rgba(205, 228, 246, 0.35)";
            ctx.beginPath();
            ctx.ellipse(cx, yv, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }
        NK.rundtRekt(ctx, I.x0, yv, I.x1 - I.x0, dybde, 3);
        ctx.fill();
        ctx.strokeStyle = "rgba(225, 240, 252, 0.75)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse((I.x0 + I.x1) / 2, yv, (I.x1 - I.x0) / 2, Math.max(2, I.randRy * 0.45), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* Forsiden: det af karret, der er foran pladen. I ChatGPT-karret er det den forreste
       rand, vaeggene og den forreste del af bunden (samme billede, klippet). Den forreste
       halvdel af løbevæsken laegges svagt over pladen, saa pladen staar i væsken. */
    Tg.karFor = function (ctx, K) {
        var im = bil("kar");
        if (!im) return S().tegn(ctx, "kar_for", K.x, K.y, K.b, K.h);
        var I = Tg.karInde(K), cx = (I.x0 + I.x1) / 2, rx = (I.x1 - I.x0) / 2, ry = I.randRy;
        ctx.save();
        if (K.dybde > 0) {
            var yv = I.bund - K.dybde;
            ctx.fillStyle = "rgba(160, 200, 230, 0.22)";
            ctx.beginPath();
            ctx.moveTo(I.x0, yv);
            ctx.lineTo(I.x1, yv);
            ctx.lineTo(I.x1, I.bund);
            ctx.ellipse(cx, I.bund, rx, ry, 0, 0, Math.PI);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "rgba(225, 240, 252, 0.8)";
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.ellipse(cx, yv, rx, ry, 0, 0, Math.PI);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.rect(K.x - 2, I.rand, K.b + 4, I.randYdre + 3);
        ctx.rect(K.x - 2, I.rand, I.x0 - K.x + 3, K.h);
        ctx.rect(I.x1 - 1, I.rand, K.x + K.b - I.x1 + 3, K.h);
        ctx.rect(K.x - 2, I.bund, K.b + 4, K.y + K.h - I.bund + 2);
        ctx.clip();
        karBil(ctx, K, im);
        ctx.restore();
    };

    /* Laaget: paa (0) eller taget af (1). Paa vej paa kommer det ned ovenfra
       og bliver tydeligere; taget af tegnes det ikke. ChatGPT-laaget ligger paa randen
       og er 3 % bredere end karret; knoppen tegnes i ret skala midt paa fladen. */
    Tg.laag = function (ctx, K, loeft) {
        var u = NK.klamp(loeft || 0, 0, 1);
        var im = bil("laag"), kn = bil("laag_knop");
        if (im && kn && bil("kar")) {
            var I = Tg.karInde(K), lb = K.b * 1.03, lx = K.x + (K.b - lb) / 2;
            var sv = I.randYdre * 1.03 / (LAAG.ry * lb);           /* fladen faar randens hoejde */
            var lh = LAAG.forhold * lb * sv;
            var yc = I.rand - LAAG.tyk * lb * sv - u * K.h * 0.22;   /* fladens midte */
            var ly = yc - LAAG.c * lb * sv;
            var ky = yc + LAAG.knopY * lb;
            if (u < 1) {
                ctx.save();
                ctx.globalAlpha = 1 - u;
                ctx.drawImage(im, lx, ly, lb, lh);
                ctx.drawImage(kn, K.x + K.b / 2 + LAAG.knopX * lb, ky, LAAG.knopB * lb, LAAG.knopH * lb);
                ctx.restore();
            }
            var top = Math.min(ly, ky);
            return { x: lx, y: top, b: lb, h: ly + lh - top, af: u >= 1 };
        }
        var b = K.b * 252 / 240, h = K.h * 34 / 300;
        var x = K.x - K.b * 6 / 240;
        var y = K.y + K.h * 24 / 300 - h * 30 / 34 - u * K.h * 0.22;
        if (u < 1) {
            ctx.save();
            ctx.globalAlpha = 1 - u;
            S().tegn(ctx, "laag", x, y, b, h);
            ctx.restore();
        }
        return { x: x, y: y, b: b, h: h, af: u >= 1 };
    };

    /* ----- Flasken med løbevæske ------------------------------------------------
       (x, y) er flaskens oeverste venstre hjoerne, b dens bredde. Etiketten
       har to linjer: navnet stort og forklaringen smaat.
       Figurrunden 4. dec. 2026 (R27): flasken er en ChatGPT-tegning med en tom etiket
       (bil/flaske.webp; prompten ligger i NK_Undervisning/animationsforslag/sb8.6-figurer).
       Væsken tegnes bag glasset i kroppen, og navnet skrives paa etiketten. FLASKE er
       maalene i billedet som broekdele (proces.py): krop = hulrummets venstre kant, skulder,
       hoejre kant og bund; etiket = venstre, top, hoejre og bund. Er navnet for langt til
       etiketten, tegnes den gamle, bredere etiket ovenpaa. */
    var FLASKE = { forhold: 0.4587, krop: [0.0772, 0.3199, 0.9198, 0.966], etiket: [0.0091, 0.5385, 0.9894, 0.8105] };

    Tg.flaske = function (ctx, x, y, b, navn, under, opt) {
        opt = opt || {};
        var im = bil("flaske");
        if (!im) return Tg.flaskeTegnet(ctx, x, y, b, navn, under, opt);
        var s = b / 100, h = 210 * s, fb = h * FLASKE.forhold, fx = x + (b - fb) / 2, K = FLASKE.krop, E = FLASKE.etiket;
        ctx.save();
        if (opt.svag) ctx.globalAlpha = 0.45;
        /* Væsken bag glasset: fra 43 % af hoejden ned til bunden af hulrummet */
        var vx = fx + (K[0] - 0.03) * fb, vb = (K[2] - K[0] + 0.06) * fb, vy = y + 0.43 * h, vh = y + K[3] * h - vy;   /* lidt ind under glassets vaeg */
        var g = ctx.createLinearGradient(0, vy, 0, vy + vh);
        g.addColorStop(0, "rgba(190, 220, 242, 0.32)");
        g.addColorStop(1, "rgba(150, 190, 222, 0.48)");
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, vx, vy, vb, vh, 8 * s);
        ctx.fill();
        ctx.drawImage(im, fx, y, fb, h);
        /* Etiketten: navnet paa den tomme etiket; valgt giver gul kant */
        var ex = fx + E[0] * fb, ey = y + E[1] * h, eb = (E[2] - E[0]) * fb, eh = (E[3] - E[1]) * h;
        var tb = eb * 0.84;
        var fs = NK.passendeSkrift(ctx, navn, tb, Math.max(11, 17 * s), 9, "800");
        if (ctx.measureText(navn).width > tb + 0.5) {
            ctx.restore();
            return Tg.flaskeTegnet(ctx, x, y, b, navn, under, opt, true);
        }
        if (opt.valgt) {
            ctx.fillStyle = "rgba(255, 236, 160, 0.55)";
            ctx.strokeStyle = "#f2c53d";
            ctx.lineWidth = 2;
            NK.rundtRekt(ctx, ex + 1, ey + 1, eb - 2, eh - 2, 3);
            ctx.fill();
            ctx.stroke();
        }
        ctx.fillStyle = "#23262c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(navn, ex + eb / 2, ey + eh * (under ? 0.38 : 0.5));
        if (under) {
            NK.passendeSkrift(ctx, under, tb, Math.max(9, fs * 0.62), 8, "600");
            ctx.fillStyle = "#5b5f67";
            ctx.fillText(under, ex + eb / 2, ey + eh * 0.74);
        }
        ctx.restore();
        return { x: x, y: y, b: b, h: h };
    };

    /* Den gamle flaske (SVG-spritet og en etiket tegnet med kode). Med kunEtiket er
       ChatGPT-flasken allerede tegnet, og kun den bredere etiket kommer ovenpaa. */
    Tg.flaskeTegnet = function (ctx, x, y, b, navn, under, opt, kunEtiket) {
        opt = opt || {};
        var s = b / 100, h = 210 * s;
        ctx.save();
        if (opt.svag) ctx.globalAlpha = 0.45;
        /* Væsken bag glasset */
        if (!kunEtiket) {
        var g = ctx.createLinearGradient(0, y + 90 * s, 0, y + 204 * s);
        g.addColorStop(0, "rgba(190, 220, 242, 0.32)");
        g.addColorStop(1, "rgba(150, 190, 222, 0.48)");
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, x + 9 * s, y + 90 * s, 82 * s, 114 * s, 6 * s);
        ctx.fill();
        S().tegn(ctx, "flaske_klar", x, y, b, h);
        }
        /* Etiketten: bredere end flasken, hvis navnet ellers bliver for smaat */
        var eb = 72 * s, eh = 54 * s;
        ctx.font = "800 10px 'Segoe UI', sans-serif";
        eb = Math.min(Math.max(eb, ctx.measureText(navn).width + 8), b * 1.2);
        var ex = x + b / 2 - eb / 2, ey = y + 112 * s;
        ctx.fillStyle = opt.valgt ? "#fff6d6" : (kunEtiket ? "#efe8dc" : "#f4f1e8");   /* som ChatGPT-etiketten */
        ctx.strokeStyle = opt.valgt ? "#f2c53d" : (kunEtiket ? "#cfc6b4" : "#b9b3a2");
        ctx.lineWidth = opt.valgt ? 2 : 1;
        NK.rundtRekt(ctx, ex, ey, eb, eh, 3);
        ctx.fill();
        ctx.stroke();
        var fs = NK.passendeSkrift(ctx, navn, eb - 6, Math.max(11, 17 * s), 9, "800");
        ctx.fillStyle = "#23262c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(navn, ex + eb / 2, ey + eh * (under ? 0.38 : 0.5));
        if (under) {
            NK.passendeSkrift(ctx, under, eb - 6, Math.max(9, fs * 0.62), 8, "600");
            ctx.fillStyle = "#5b5f67";
            ctx.fillText(under, ex + eb / 2, ey + eh * 0.74);
        }
        ctx.restore();
        return { x: x, y: y, b: b, h: h };
    };

    /* ----- UV-kassen (som bogens figur i B8.6) -----------------------------------
       En moerk kasse med en lampe foroven. taendt: 0-1. Giver rektanglet,
       hvor pladen ligger. */
    Tg.uvKasse = function (ctx, x, y, b, h, taendt, opt) {
        opt = opt || {};
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        var g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "#222b38");
        g.addColorStop(1, "#121820");
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, x, y, b, h, 14);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#0b0f14";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        /* Lampen */
        var lb = b * 0.68, lh = Math.max(9, h * 0.035), lx = x + (b - lb) / 2, ly = y + h * 0.06;
        if (taendt > 0) {
            ctx.globalAlpha = taendt;
            var kegle = ctx.createLinearGradient(0, ly + lh, 0, y + h * 0.3);
            kegle.addColorStop(0, "rgba(167,124,255,0.30)");
            kegle.addColorStop(1, "rgba(167,124,255,0.02)");
            ctx.fillStyle = kegle;
            ctx.beginPath();
            ctx.moveTo(lx + 2, ly + lh);
            ctx.lineTo(x + b * 0.08, y + h * 0.3);
            ctx.lineTo(x + b * 0.92, y + h * 0.3);
            ctx.lineTo(lx + lb - 2, ly + lh);
            ctx.closePath();
            ctx.fill();
            ctx.shadowColor = "rgba(167,124,255,0.9)";
            ctx.shadowBlur = 18;
            ctx.globalAlpha = 1;
        }
        var gl = ctx.createLinearGradient(0, ly, 0, ly + lh);
        if (taendt > 0.5) {
            gl.addColorStop(0, "#f4ecff");
            gl.addColorStop(0.5, "#c7a8ff");
            gl.addColorStop(1, "#8a5ce8");
        } else {
            gl.addColorStop(0, "#5a5f6c");
            gl.addColorStop(1, "#353945");
        }
        ctx.fillStyle = gl;
        NK.rundtRekt(ctx, lx, ly, lb, lh, lh / 2);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = taendt > 0.5 ? "#6b45c4" : "#2a2e38";
        ctx.lineWidth = 1;
        ctx.stroke();
        /* Navnet paa lampen */
        ctx.fillStyle = taendt > 0.5 ? "#e7dcff" : "#9aa3b2";
        ctx.font = "700 " + Math.round(NK.klamp(h * 0.032, 10, 13)) + "px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(taendt > 0.5 ? "UV-lampe · tændt" : "UV-lampe · slukket", x + b / 2, ly - 3);
        ctx.restore();
        return { lampe: { x: lx, y: ly - 18, b: lb, h: lh + 22 } };
    };

    /* ----- Linealen -------------------------------------------------------------
       Lodret lineal. x: venstre kant, yNul: hoejden af 0, s: px pr. cm,
       fra og til: det, linealen viser, i cm. Tallene staar til venstre for
       stregerne, som peger ind mod pladen til hoejre. */
    Tg.LINEAL_B = 40;

    /* LINEAL: ChatGPT-linealen af trae (bil/lineal.webp). top og bund er de afrundede
       enders hoejde som broekdele af bredden; midten strakkes i laengden. Stregerne og
       tallene tegnes ovenpaa med kode. */
    var LINEAL = { top: 0.1595, bund: 0.1718 };

    Tg.lineal = function (ctx, x, yNul, s, fra, til, opt) {
        opt = opt || {};
        var b = Tg.LINEAL_B * (opt.skala || 1);
        var yTop = yNul - til * s, yBund = yNul - fra * s;
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        var im = bil("lineal");
        if (im) {
            var iw = im.naturalWidth, ih = im.naturalHeight, y0 = yTop - 8, lh = yBund - yTop + 16;
            var et = LINEAL.top * iw, eb = LINEAL.bund * iw, k = b / iw;
            ctx.drawImage(im, 0, 0, iw, et, x, y0, b, et * k);
            ctx.drawImage(im, 0, et, iw, ih - et - eb, x, y0 + et * k, b, lh - (et + eb) * k);
            ctx.drawImage(im, 0, ih - eb, iw, eb, x, y0 + lh - eb * k, b, eb * k);
            ctx.shadowColor = "transparent";
        } else {
            var g = ctx.createLinearGradient(x, 0, x + b, 0);
            g.addColorStop(0, "#f3e7c4");
            g.addColorStop(1, "#e6d6a8");
            ctx.fillStyle = g;
            NK.rundtRekt(ctx, x, yTop - 8, b, yBund - yTop + 16, 3);
            ctx.fill();
            ctx.shadowColor = "transparent";
            ctx.strokeStyle = "#b39f66";
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        ctx.strokeStyle = "#3a3324";
        ctx.fillStyle = "#3a3324";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.font = "700 " + Math.round(11 * (opt.skala || 1)) + "px 'Segoe UI', sans-serif";
        var start = Math.ceil(fra * 10 - 1e-6), slut = Math.floor(til * 10 + 1e-6);
        for (var mm = start; mm <= slut; mm++) {
            var yy = yNul - mm / 10 * s;
            var l = mm % 10 === 0 ? b * 0.42 : (mm % 5 === 0 ? b * 0.3 : b * 0.18);
            ctx.lineWidth = mm % 10 === 0 ? 1.3 : 0.9;
            ctx.beginPath();
            ctx.moveTo(x + b, yy);
            ctx.lineTo(x + b - l, yy);
            ctx.stroke();
            if (mm % 10 === 0) ctx.fillText(String(mm / 10), x + b - l - 3, yy);
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.font = "700 " + Math.round(10 * (opt.skala || 1)) + "px 'Segoe UI', sans-serif";
        ctx.fillStyle = "#e6d6a8";
        ctx.fillText("cm", x + b / 2, yTop - 10);
        ctx.restore();
        return { x: x, y: yTop - 8, b: b, h: yBund - yTop + 16 };
    };

    /* ----- Gule ringe og skilte -------------------------------------------------- */
    /* En rolig gul ring om det, kortet handler om. Den staar stille (ingen puls). */
    Tg.ring = function (ctx, x, y, b, h, t, r) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        NK.rundtRekt(ctx, x - 6, y - 6, b + 12, h + 12, r === undefined ? 10 : r);
        ctx.stroke();
        ctx.restore();
    };

    /* Et gult skilt, der siger, hvad et klik goer. pil: "ned", "op", "venstre"
       eller "hoejre" (skiltet peger den vej paa tingen). Skiltet staar stille. */
    Tg.skilt = function (ctx, tekst, x, y, t, pil) {
        ctx.save();
        ctx.font = "700 14px 'Segoe UI', sans-serif";
        var b = ctx.measureText(tekst).width + 22, h = 28;
        var bx = x - b / 2, by = y - h / 2;
        if (pil === "venstre") { bx = x + 10; }
        if (pil === "hoejre") { bx = x - b - 10; }
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#f2c53d";
        NK.rundtRekt(ctx, bx, by, b, h, 8);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.beginPath();
        if (pil === "ned") { ctx.moveTo(x - 7, by + h); ctx.lineTo(x + 7, by + h); ctx.lineTo(x, by + h + 8); }
        else if (pil === "op") { ctx.moveTo(x - 7, by); ctx.lineTo(x + 7, by); ctx.lineTo(x, by - 8); }
        else if (pil === "venstre") { ctx.moveTo(bx, y - 7); ctx.lineTo(bx, y + 7); ctx.lineTo(bx - 8, y); }
        else if (pil === "hoejre") { ctx.moveTo(bx + b, y - 7); ctx.lineTo(bx + b, y + 7); ctx.lineTo(bx + b + 8, y); }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#33290a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, bx + b / 2, by + h / 2 + 0.5);
        ctx.restore();
        return { x: bx, y: by, b: b, h: h };
    };

    /* En lille etiket med moerk baggrund (navne under banerne, delenes navne) */
    Tg.etiket = function (ctx, tekst, x, y, opt) {
        opt = opt || {};
        ctx.save();
        ctx.font = (opt.font || "600 12px 'Segoe UI', sans-serif");
        var b = ctx.measureText(tekst).width + (opt.pad === undefined ? 12 : opt.pad), h = opt.h || 20;
        var bx = opt.venstre ? x : x - b / 2;
        ctx.fillStyle = opt.bund || "rgba(20, 22, 28, 0.86)";
        NK.rundtRekt(ctx, bx, y - h / 2, b, h, 5);
        ctx.fill();
        if (opt.kant) {
            ctx.strokeStyle = opt.kant;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
        ctx.fillStyle = opt.farve || "#e8ecf1";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, bx + b / 2, y + 0.5);
        ctx.restore();
        return { x: bx, y: y - h / 2, b: b, h: h };
    };

    /* "Rf" med saenket f i canvas. Giver bredden. */
    Tg.rf = function (ctx, x, y, str) {
        ctx.save();
        ctx.font = "italic 700 " + str + "px 'Segoe UI', sans-serif";
        ctx.textBaseline = "alphabetic";
        ctx.fillText("R", x, y);
        var w = ctx.measureText("R").width;
        ctx.font = "700 " + Math.round(str * 0.7) + "px 'Segoe UI', sans-serif";
        ctx.fillText("f", x + w, y + str * 0.22);
        var w2 = ctx.measureText("f").width;
        ctx.restore();
        return w + w2;
    };

    NK.Tegn = Tg;
}());
