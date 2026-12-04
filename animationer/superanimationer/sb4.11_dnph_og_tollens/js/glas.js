/* =====================================================================
   glas.js - reagensglassene med de to test (fane 1 og 3)

   Glasset er sprites/reagensglas_tom.svg (60 x 200). Vaesken, skyen af
   bundfald, kornene, der falder til bunds, soelvspejlet og vandbadet
   tegnes her under og omkring det. De faerdige glas staar hver for sig i
   sprites/ (reagensglas_dnph, _dnph_bundfald, _tollens, _soelvspejl) og
   bruges i teorien.

   NK.Glas.tilstand(test, res, t) giver glassets udseende t sekunder efter,
   at testen er sat i gang (t < 0: ikke sat i gang endnu):
     test   "dnph" eller "tollens"
     res    { dnph, tollens, farve }: true, "meget" eller "lidt" (eller
            false/null), og bundfaldets farve ("gul" eller "orange")
   NK.Glas.tegn(ctx, r, til, korn) tegner glasset i rammen r { x, y, b, h }.
   NK.Glas.pipette(ctx, r, t) tegner plastpipetten og draaben over glasset.
   NK.Glas.stativ(ctx, rammer, lag) tegner traestativet bag glassene
   (lag "bag") eller hyldens forkant foran dem (lag "for"), saa glassene
   staar i hullerne. NK.Glas.stativBund(r) er stativets underkant.

   Figurrunde 4. dec. 2026: reagensglasset, baegerglasset til vandbadet,
   traestativet og plastpipetten er tegnet af ChatGPT og ligger i bil/
   (prompterne, originalerne og proces.py i
   NK_Undervisning/animationsforslag/sb4.11-figurer). Til et billede er
   hentet, tegnes den gamle figur. Vaesken, skyen, bundfaldet,
   soelvspejlet og vandet tegnes stadig her inden i glassene (R27).
   Glassets ramme er stadig 60 x 200 enheder som det gamle
   sprites/reagensglas_tom.svg: kanten i 6, bunden i 189, vaesken fra 92.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var GF = D.GLASFARVE;

    var TOM = new Image();
    TOM.src = "sprites/reagensglas_tom.svg";
    var PIPETTE = new Image();
    PIPETTE.src = "sprites/plastpipette.svg";

    /* ----- ChatGPT-figurerne i bil/ --------------------------------------- */
    var BIL = {};
    function bil(navn) {
        if (!BIL[navn]) {
            var im = new Image();
            im.src = "bil/" + navn + ".webp";
            BIL[navn] = im;
        }
        return BIL[navn];
    }
    function klar(im) { return !!im && im.complete && im.naturalWidth > 0; }
    ["reagensglas", "baegerglas", "stativ", "stativ_for", "pipette"].forEach(bil);

    /* Maalene er i billedernes pixel (skrevet ud af proces.py).
       Reagensglasset: kroppens yderkant, hulrummet og bunden. Billedets top
       er kanten (enhed 6), og yderbunden er enhed 189 som i det gamle glas */
    var GLAS = { b: 138, h: 520, yder: [15.1, 122.8], inder: [34.7, 106.6], inderBund: 506.8, yderBund: 520 };
    var KANT = 6, BUND = 189, VAESKE = 92;
    /* Baegerglasset: kroppen er 92 enheder bred og staar med bunden i
       enhed 193, saa kanten naar op til glassets vaeske. Vandet staar i 100 */
    var BAEGER = { b: 280, h: 281, yder: [19.6, 275.2], inder: [36.1, 261.8], inderBund: 257.8, yderBund: 280.3,
        bredde: 92, bund: 193, vand: 100 };
    /* Stativet (fire huller): hullernes midte og halvakser, hyldens underkant,
       bundbraettets overside og fordybningernes midte. I glassets ramme
       ligger hullernes midtlinje i enhed 50 og fordybningen i 189 (glassets
       bund). Hylden og bundbraettet tegnes med k enheder pr. pixel, og det
       aabne stykke imellem strækkes. Hullerne klemmes til hul enheder i
       bredden (glasset er 38 enheder), og stykkerne mellem hullerne
       strækkes, saa hullerne sidder under glassene */
    var STATIV = { b: 1454, h: 275, huller: [207, 554, 900.5, 1246], hulY: 28.5, hulRx: 47, hyldeBund: 73, bundTop: 200, fordybY: 220,
        celle: 60, k: 0.45, hulMidte: 50, hul: 41 };
    /* Plastpipetten: stilken (til vaesken i den) */
    var PIP = { b: 37, h: 300, stilk: [11.2, 26.0] };

    var VARIGHED = 4.2;            /* sekunder, til glasset er faerdigt */

    function hex(h) {
        h = h.replace("#", "");
        return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
    }
    function bland(a, b, t) {
        var x = hex(a), y = hex(b);
        return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t); }).join(",") + ")";
    }
    function blandHex(a, b, t) {
        var x = hex(a), y = hex(b);
        return "#" + [0, 1, 2].map(function (i) {
            var v = Math.round(x[i] + (y[i] - x[i]) * t).toString(16);
            return v.length < 2 ? "0" + v : v;
        }).join("");
    }

    /* Kornene i bundfaldet: samme moenster hver gang (ingen tilfaeldighed),
       saa glasset ser ens ud, naar fanen tegnes igen */
    function korn(n) {
        var ud = [], s = 7;
        function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
        for (var i = 0; i < (n || 46); i++) ud.push({ x: r(), y0: r() * 0.85, v: 0.18 + r() * 0.3, st: 0.8 + r() * 0.8 });
        return ud;
    }
    var KORN = korn(46);

    function mild(t, a, b) { return NK.blod(NK.klamp((t - a) / (b - a), 0, 1)); }

    function tilstand(test, res, t) {
        var til = { farve: test === "dnph" ? GF.dnph : GF.tollens, sky: 0, skyFarve: null, bundfald: 0,
            bundfaldFarve: null, korn: null, spejl: 0, bad: 0, faerdig: t >= VARIGHED };
        if (t === null || t === undefined || t < 0) return til;
        if (test === "dnph") {
            var p = res.dnph;
            if (!p) return til;
            /* Meget: uklart glas med et tykt lag og korn, der bliver ved med at
               svaeve. Lidt (husholdningssprit): naesten klart og et tyndt lag */
            var lidt = p === "lidt", f = res.farve === "orange" ? "orange" : "gul";
            var op = mild(t, 0.7, 1.4), ned = mild(t, 1.4, 3.6);
            til.skyFarve = GF.sky[f];
            til.bundfaldFarve = GF.bundfald[f];
            til.sky = op * (lidt ? 0.14 : 0.85) * (1 - (lidt ? 0.6 : 0.45) * ned);
            til.bundfald = ned * (lidt ? 0.022 : 0.18);
            if (t > 0.9) til.korn = { tid: t - 0.9, andel: lidt ? 0.18 : 1, svaev: !lidt };
            return til;
        }
        /* Tollens' test: glasset staar i et varmt vandbad i et minut */
        til.bad = Math.min(mild(t, 0.8, 1.2), 1 - mild(t, 3.6, 4.1));
        if (res.tollens) {
            var lidtS = res.tollens === "lidt";
            til.spejl = mild(t, 1.5, 3.4) * (lidtS ? 0.45 : 1);
            til.farve = blandHex(GF.tollens, "#b9bfc6", mild(t, 1.3, 2.4) * (lidtS ? 0.4 : 1));
        }
        return til;
    }

    /* Reagensglassets billede i glassets ramme (enheder): hvor billedet staar,
       og hulrummet, som vaesken fylder. Vaesken gaar 0,6 enhed ind under de
       uigennemsigtige vaegge, saa der ingen sprække er */
    function glasMaal() {
        var k = (BUND - KANT) / GLAS.yderBund, v = 30 - (GLAS.yder[0] + GLAS.yder[1]) / 2 * k;
        var x0 = v + GLAS.inder[0] * k - 0.6, x1 = v + GLAS.inder[1] * k + 0.6, rad = (x1 - x0) / 2;
        return { x: v, y: KANT, b: GLAS.b * k, h: GLAS.h * k, x0: x0, x1: x1, rad: rad, cy: KANT + GLAS.inderBund * k + 0.6 - rad };
    }
    var GM = glasMaal();

    /* Baegerglasset i glassets ramme (enheder) */
    function baegerMaal() {
        var k = BAEGER.bredde / (BAEGER.yder[1] - BAEGER.yder[0]), v = 30 - (BAEGER.yder[0] + BAEGER.yder[1]) / 2 * k;
        var y = BAEGER.bund - BAEGER.yderBund * k;
        return { x: v, y: y, b: BAEGER.b * k, h: BAEGER.h * k, x0: v + BAEGER.inder[0] * k, x1: v + BAEGER.inder[1] * k,
            bund: y + BAEGER.inderBund * k, vand: BAEGER.vand };
    }
    var BM = baegerMaal();

    /* Vandet i baegerglasset (lag "bag" bag reagensglasset, "for" foran det) */
    function vandbad(ctx, r, bad, lag) {
        var sx = r.b / 60, sy = r.h / 200;
        var x0 = r.x + BM.x0 * sx, x1 = r.x + BM.x1 * sx, yv = r.y + BM.vand * sy, yb = r.y + BM.bund * sy, ry = Math.max(1.5, 4 * sy);
        ctx.save();
        ctx.globalAlpha = bad * (lag === "bag" ? 0.42 : 0.2);
        ctx.fillStyle = GF.vand;
        NK.rundtRekt(ctx, x0, yv, x1 - x0, yb - yv, Math.min(8 * sx, (x1 - x0) / 4));
        ctx.fill();
        if (lag === "for") {
            /* Vandets overflade som en tynd ellipse */
            ctx.globalAlpha = bad * 0.75;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(1, 1.4 * sx);
            ctx.beginPath();
            ctx.ellipse((x0 + x1) / 2, yv, (x1 - x0) / 2 - 0.5, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = bad * 0.5;
            ctx.strokeStyle = "#6fa9cf";
            ctx.lineWidth = Math.max(0.8, 1 * sx);
            ctx.beginPath();
            ctx.ellipse((x0 + x1) / 2, yv, (x1 - x0) / 2 - 0.5, ry, 0, 0, Math.PI);
            ctx.stroke();
        }
        ctx.restore();
    }

    /* Et reagensglas med vaeske. r er rammen om hele glasset (60 x 200 enheder) */
    function tegn(ctx, r, til) {
        var sx = r.b / 60, sy = r.h / 200;
        if (!(r.b > 6) || !(r.h > 20)) return;
        var nyt = klar(bil("reagensglas")), baeger = klar(bil("baegerglas"));
        var x0 = r.x + 13 * sx + 1, x1 = r.x + 47 * sx - 1, cx = r.x + 30 * sx, cy = r.y + 172 * sy, rad = Math.max(1, 17 * sx - 1);
        if (nyt) {
            /* Hulrummet i ChatGPT's glas */
            x0 = r.x + GM.x0 * sx; x1 = r.x + GM.x1 * sx; cx = (x0 + x1) / 2; rad = (x1 - x0) / 2; cy = r.y + GM.cy * sy;
        }
        var top = r.y + VAESKE * sy, bund = cy + rad, hoejde = bund - top;

        /* Vandbadet bag glasset: baegerglassets vand */
        if (til.bad > 0 && baeger) vandbad(ctx, r, til.bad, "bag");
        else if (til.bad > 0) {
            ctx.save();
            ctx.globalAlpha = til.bad * 0.55;
            ctx.fillStyle = GF.vand;
            NK.rundtRekt(ctx, r.x - 10 * sx, r.y + r.h * 0.5, r.b + 20 * sx, r.h * 0.56, 6);
            ctx.fill();
            ctx.restore();
        }

        function vaeske() {
            ctx.beginPath();
            ctx.moveTo(x0, top);
            ctx.lineTo(x1, top);
            ctx.lineTo(x1, cy);
            ctx.arc(cx, cy, rad, 0, Math.PI);
            ctx.closePath();
        }
        ctx.save();
        vaeske();
        var g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, bland(til.farve, "#000000", 0.1));
        g.addColorStop(0.45, til.farve);
        g.addColorStop(1, bland(til.farve, "#000000", 0.1));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.clip();
        /* Skyen: bundfaldet svaever i vaesken */
        if (til.sky > 0 && til.skyFarve) {
            ctx.globalAlpha = til.sky;
            ctx.fillStyle = til.skyFarve;
            ctx.fillRect(x0 - 2, top - 2, x1 - x0 + 4, hoejde + 4);
            ctx.globalAlpha = 1;
        }
        /* Kornene, der falder til bunds */
        if (til.korn && til.bundfaldFarve) {
            var graense = 1 - til.bundfald - 0.01;
            ctx.fillStyle = til.bundfaldFarve;
            var n = Math.round(KORN.length * til.korn.andel);
            for (var i = 0; i < n; i++) {
                var k = KORN[i], y = k.y0 + k.v * til.korn.tid;
                /* Hvert tredje korn svaever, saa glasset forbliver uklart */
                if (til.korn.svaev && i % 3 === 0) y = Math.min(k.y0 * 0.9 + 0.05, graense - 0.02) + 0.03 * Math.sin(til.korn.tid * 0.9 + i);
                if (y > graense) continue;
                ctx.beginPath();
                ctx.arc(x0 + 2 + k.x * (x1 - x0 - 4), top + y * hoejde, Math.max(1.1, sx * k.st * 1.5), 0, Math.PI * 2);
                ctx.fill();
            }
        }
        /* Bundfaldet i bunden */
        if (til.bundfald > 0 && til.bundfaldFarve) {
            var yb = bund - hoejde * til.bundfald;
            ctx.fillStyle = til.bundfaldFarve;
            ctx.beginPath();
            ctx.moveTo(x0 - 2, yb + 2);
            ctx.quadraticCurveTo(cx, yb - 3, x1 + 2, yb + 2);
            ctx.lineTo(x1 + 2, bund + 2);
            ctx.lineTo(x0 - 2, bund + 2);
            ctx.closePath();
            ctx.fill();
        }
        /* Soelvspejlet: blankt soelv paa glasset, saa langt op som vaesken */
        if (til.spejl > 0) {
            ctx.globalAlpha = til.spejl;
            var s = ctx.createLinearGradient(x0, 0, x1, 0);
            s.addColorStop(0, "#5f666e");
            s.addColorStop(0.18, "#9aa1a9");
            s.addColorStop(0.32, "#f4f6f8");
            s.addColorStop(0.48, "#a7aeb6");
            s.addColorStop(0.75, "#6f767e");
            s.addColorStop(1, "#4c5259");
            ctx.fillStyle = s;
            ctx.fillRect(x0 - 2, top - 3 * sy, x1 - x0 + 4, hoejde + 6);
            /* To smaa glimt */
            if (til.spejl > 0.7) {
                ctx.globalAlpha = (til.spejl - 0.7) / 0.3;
                /* Glimtene sidder samme sted i hulrummet som i det gamle glas */
                var gs = rad / (17 * sx);
                glimt(ctx, cx + 10 * sx * gs, r.y + 117 * sy, 5 * sx * gs);
                glimt(ctx, cx - 8 * sx * gs, r.y + 153 * sy, 3.6 * sx * gs);
            }
            ctx.globalAlpha = 1;
        }
        ctx.restore();
        if (nyt) ctx.drawImage(bil("reagensglas"), r.x + GM.x * sx, r.y + GM.y * sy, GM.b * sx, GM.h * sy);
        else if (TOM.complete && TOM.naturalWidth) ctx.drawImage(TOM, r.x, r.y, r.b, r.h);

        /* Vandbadets forside, saa glasset staar i vandet */
        if (til.bad > 0 && baeger) {
            vandbad(ctx, r, til.bad, "for");
            ctx.save();
            ctx.globalAlpha = til.bad;
            ctx.drawImage(bil("baegerglas"), r.x + BM.x * sx, r.y + BM.y * sy, BM.b * sx, BM.h * sy);
            ctx.restore();
        } else if (til.bad > 0) {
            ctx.save();
            ctx.globalAlpha = til.bad * 0.28;
            ctx.fillStyle = GF.vand;
            NK.rundtRekt(ctx, r.x - 10 * sx, r.y + r.h * 0.5, r.b + 20 * sx, r.h * 0.56, 6);
            ctx.fill();
            ctx.restore();
        }
    }

    function glimt(ctx, x, y, s) {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.lineTo(x + s * 0.28, y - s * 0.28);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x + s * 0.28, y + s * 0.28);
        ctx.lineTo(x, y + s);
        ctx.lineTo(x - s * 0.28, y + s * 0.28);
        ctx.lineTo(x - s, y);
        ctx.lineTo(x - s * 0.28, y - s * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    /* Plastpipetten over glasset og draaben, der falder i. Kun de foerste
       sekunder efter, at testen er sat i gang */
    function pipette(ctx, r, t) {
        if (t === null || t === undefined || t < 0 || t > 1.2) return;
        var sy = r.h / 200, ph = r.h * 0.55, pb = ph * 30 / 120;
        var spids = { x: r.x + r.b / 2, y: r.y + 30 * sy };
        var alfa = Math.min(mild(t, 0, 0.18), 1 - mild(t, 0.85, 1.2));
        ctx.save();
        ctx.globalAlpha = alfa;
        var pim = bil("pipette");
        if (klar(pim)) {
            /* ChatGPT's tomme plastpipette; stoffet i stilken tegnes her */
            var ps = ph / PIP.h, pbn = PIP.b * ps, px0 = spids.x - pbn / 2, sb = (PIP.stilk[1] - PIP.stilk[0]) * ps;
            ctx.drawImage(pim, px0, spids.y - ph, pbn, ph);
            ctx.fillStyle = "rgba(160, 196, 224, 0.55)";
            ctx.beginPath();
            ctx.moveTo(spids.x - sb * 0.3, spids.y - ph * 0.36);
            ctx.lineTo(spids.x + sb * 0.3, spids.y - ph * 0.36);
            ctx.lineTo(spids.x + sb * 0.3, spids.y - ph * 0.16);
            ctx.lineTo(spids.x + sb * 0.1, spids.y - ph * 0.03);
            ctx.lineTo(spids.x - sb * 0.1, spids.y - ph * 0.03);
            ctx.lineTo(spids.x - sb * 0.3, spids.y - ph * 0.16);
            ctx.closePath();
            ctx.fill();
        } else if (PIPETTE.complete && PIPETTE.naturalWidth) ctx.drawImage(PIPETTE, spids.x - pb / 2, spids.y - ph, pb, ph);
        ctx.restore();
        if (t > 0.22 && t < 0.72) {
            var u = (t - 0.22) / 0.5, y = spids.y + u * u * (r.y + 92 * sy - spids.y), d = Math.max(2.2, r.b * 0.06);
            ctx.save();
            ctx.fillStyle = "#cfe0ee";
            ctx.strokeStyle = "#7d8896";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(spids.x, y - d * 1.6);
            ctx.quadraticCurveTo(spids.x + d, y, spids.x, y + d);
            ctx.quadraticCurveTo(spids.x - d, y, spids.x, y - d * 1.6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
    }

    /* ----- Traestativet -------------------------------------------------------
       Stativet bygges af stykker af ChatGPT's stativ med fire huller: venstre
       gavl, et hul under hvert glas, hyldestykker imellem (strakt, saa hullerne
       sidder under glassene) og hoejre gavl. Hvert stykke tegnes i tre baand:
       hylden og bundbraettet med samme maalestok som glasset, og det aabne
       stykke imellem (kun gavlene) strakt i hoejden. rammer er glassenes
       rammer; de staar i samme hoejde og er lige store. graense { x0, x1 }
       (tavlen) klemmer gavlstykkerne, saa stativet ikke gaar ud over den */
    function stativY(r) {
        var u = r.h / 200, kk = STATIV.k * u, S = STATIV;
        var yh = r.y + S.hulMidte * u, yf = r.y + BUND * u;
        var A = S.hyldeBund + 6, B = S.bundTop - 6;
        return { kk: kk, A: A, B: B, y0: yh - S.hulY * kk, a: yh + (A - S.hulY) * kk, b: yf - (S.fordybY - B) * kk,
            y1: yf + (S.h - S.fordybY) * kk };
    }

    function stykke(ctx, im, sx0, sx1, dx0, dx1, Y, kunHylde) {
        var sb = sx1 - sx0, db = dx1 - dx0;
        if (!(sb > 0) || !(db > 0)) return;
        ctx.drawImage(im, sx0, 0, sb, Y.A, dx0, Y.y0, db, Y.a - Y.y0 + 0.6);
        if (kunHylde) return;
        ctx.drawImage(im, sx0, Y.A, sb, Y.B - Y.A, dx0, Y.a, db, Y.b - Y.a + 0.6);
        ctx.drawImage(im, sx0, Y.B, sb, STATIV.h - Y.B, dx0, Y.b, db, Y.y1 - Y.b);
    }

    function stativ(ctx, rammer, lag, graense) {
        var im = bil(lag === "for" ? "stativ_for" : "stativ");
        if (!klar(im) || !rammer || !rammer.length) return false;
        var S = STATIV, Y = stativY(rammer[0]), kk = Y.kk, n = rammer.length;
        var fx = S.hul / (2 * S.hulRx * S.k), cb = S.celle * kk * fx;
        var xs = rammer.map(function (r) { return r.x + r.b / 2; }).sort(function (a, b) { return a - b; });
        /* Hullerne: det foerste er billedets foerste og det sidste billedets
           sidste, saa gavlene passer til dem */
        var hul = xs.map(function (x, i) { return i === n - 1 && n > 1 ? 3 : i % 4; });
        ctx.save();
        xs.forEach(function (x, i) {
            var hx = S.huller[hul[i]];
            stykke(ctx, im, hx - S.celle, hx + S.celle, x - cb, x + cb, Y, lag === "for");
        });
        if (lag !== "for") {
            for (var i = 0; i + 1 < n; i++) {
                var j = Math.min(hul[i], 2);
                stykke(ctx, im, S.huller[j] + S.celle, S.huller[j + 1] - S.celle, xs[i] + cb - 0.5, xs[i + 1] - cb + 0.5, Y);
            }
            var v0 = S.huller[0] - S.celle, h0 = S.huller[3] + S.celle;
            var vb = v0 * kk, hb = (S.b - h0) * kk;
            if (graense) {
                vb = Math.max(vb * 0.5, Math.min(vb, xs[0] - cb - graense.x0));
                hb = Math.max(hb * 0.5, Math.min(hb, graense.x1 - xs[n - 1] - cb));
            }
            stykke(ctx, im, 0, v0, xs[0] - cb - vb, xs[0] - cb + 0.5, Y);
            stykke(ctx, im, h0, S.b, xs[n - 1] + cb - 0.5, xs[n - 1] + cb + hb, Y);
        }
        ctx.restore();
        return true;
    }

    /* Stativets underkant (y). Pladsen holdes ogsaa, mens billedet hentes */
    function stativBund(r) { return stativY(r).y1; }

    NK.Glas = { tilstand: tilstand, tegn: tegn, pipette: pipette, stativ: stativ, stativBund: stativBund,
        /* Saa mange enheder stikker stativet ned under glassets ramme (200) */
        STATIV_UNDER: BUND + (STATIV.h - STATIV.fordybY) * STATIV.k - 200,
        VARIGHED: VARIGHED, blandHex: blandHex };
}());
