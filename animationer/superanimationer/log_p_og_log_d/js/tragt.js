/* =====================================================================
   tragt.js - skilletragten og luppen (runde T31, 6. dec. 2026)

   Skilletragten, ringklemmen, stativet og baegerglasset er fotos i foto/
   (19. dec. 2026, R27; prompter og vaerktoej i NK_Undervisning/
   animationsforslag/loeft-19-dec, ret_logp.py). Profilen r er maalt i fotoet.
   Octan-1-ol ligger gult oeverst og vandet blaat nederst, og de to lag har
   samme rumfang (bogens b8-fordeling-octanol og b8-opg-4-former).

   TT.kasse(x, y, b, h, stativ)  kassen { x, y, s } for tragten (med eller uden stativ)
   TT.tegn(ctx, k, opt)          tragten; opt: stativ, vinkel, blandet (0-1),
                                 ph (tekst i vandet), lupPunkt, navne, kugler
   TT.pladser(k, lag, n)         n pladser til kugler i et lag (laget "o" eller "v")
   TT.Lup                        luppen ved graensen med kuglerne
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj;
    var TT = {};

    /* over: octanollagets overflade. Runde T31 sat op fra v = 96 til 80, saa der er plads
       til bogens ti kugler i octanollaget (b8-opg-4-former), naar kuglerne staar i glasset */
    var TR = { midt: 100, over: 77, U0: -62, B: 262, H: 486 };
    var BT = { akse: 0.1947, top: 0.1665, bund: 0.7265, dy: 0.005, forhold: 0.3893,
        r: [0.0774, 0.0828, 0.0933, 0.1023, 0.11, 0.1165, 0.1224, 0.1276, 0.1329, 0.1375, 0.1421, 0.1462, 0.1499, 0.1533, 0.1564, 0.1591, 0.1616, 0.1638, 0.1659, 0.1678, 0.1696, 0.1712, 0.1727, 0.1737, 0.1746, 0.1752, 0.1758, 0.1764, 0.1767, 0.1771, 0.1767, 0.1764, 0.1761, 0.1758, 0.1752, 0.1743, 0.1733, 0.1721, 0.1709, 0.1693, 0.1681, 0.1665, 0.165, 0.1632, 0.1613, 0.1594, 0.1576, 0.1554, 0.1533, 0.1511, 0.1492, 0.1474, 0.1452, 0.1431, 0.1406, 0.1384, 0.1363, 0.1344, 0.1323, 0.1301, 0.1279, 0.1258, 0.1236, 0.1211, 0.119, 0.1168, 0.1146, 0.1125, 0.1103, 0.1085, 0.1063, 0.1041, 0.102, 0.0998, 0.0976, 0.0952, 0.093, 0.0908, 0.089, 0.0868, 0.0847, 0.0825, 0.0803, 0.0782, 0.0757, 0.0735, 0.0711, 0.0689, 0.0667, 0.0646, 0.0624, 0.0603, 0.0584, 0.0562, 0.0538, 0.0513, 0.0491, 0.047, 0.0448, 0.0423, 0.0402, 0.0377, 0.0355, 0.0331, 0.0309, 0.0284, 0.0263, 0.0241, 0.0222, 0.0204, 0.0188, 0.0176, 0.0141] };
    var BT_V0 = 4, BT_H = 426;
    BT.u0 = TR.midt - BT.akse * BT_H;
    BT.b = BT.forhold * BT_H;
    TR.top = BT_V0 + BT.top * BT_H;
    TR.bund = BT_V0 + BT.bund * BT_H;
    TR.r = function (v) {
        var i = NK.klamp(((v - BT_V0) / BT_H - BT.top) / BT.dy, 0, BT.r.length - 1);
        var i0 = Math.floor(i), i1 = Math.min(BT.r.length - 1, i0 + 1);
        return (BT.r[i0] + (BT.r[i1] - BT.r[i0]) * (i - i0)) * BT_H;
    };
    (function () {
        var rum = {}, sum = 0, v;
        for (v = Math.floor(TR.bund); v >= TR.top; v--) { var r = TR.r(v); sum += r * r; rum[v] = sum; }
        var halv = rum[TR.over] / 2;
        for (v = Math.floor(TR.bund); v >= TR.top; v--) if (rum[v] >= halv) { TR.graense = v; break; }
    })();
    TT.TR = TR;
    /* Navnene paa lagene staar paa den moerke baggrund */
    TT.NAVN = { OCT: "#f5d77c", VAND: "#a9d4ff" };

    var OCT = [243, 226, 166], VAND = [207, 228, 245], BLAND = [226, 230, 205];
    function blandFarve(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
    function rgb(c, a) { return "rgba(" + c[0] + ", " + c[1] + ", " + c[2] + ", " + (a === undefined ? 1 : a) + ")"; }
    TT.OCT = OCT; TT.VAND = VAND; TT.blandFarve = blandFarve; TT.rgb = rgb;

    ["skilletragt", "fod", "stang", "ringklemme", "baegerglas"].forEach(H.bil);
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }
    function bil(navn) { var b = H.bil(navn); return H.klar(b) ? b : null; }

    var KL = { muffeCx: 0.152, armX0: 0.268, armX1: 0.6, ringX0: 0.606, ringCy: 0.455, traad: 0.13, vR: 256, uStang: -24.5 };
    function klemme(ctx, X, Y, s, del) {
        var im = bil("ringklemme");
        if (!im) return false;
        var W = im.naturalWidth, Hh = im.naturalHeight;
        var ringB = (1 - KL.ringX0) * W, indre = ringB / 2 - KL.traad * Hh;
        var c = (TR.r(KL.vR) + 6) / indre;
        var y0 = Y(KL.vR - KL.ringCy * Hh * c), hh = Hh * c * s;
        var rx = X(TR.midt - ringB / 2 * c), rb = ringB * c * s;
        if (del === "bag") {
            var mx = X(KL.uStang - KL.muffeCx * W * c), mb = KL.armX0 * W * c * s;
            ctx.drawImage(im, 0, 0, KL.armX0 * W, Hh, mx, y0, mb, hh);
            ctx.drawImage(im, KL.armX0 * W, 0, (KL.armX1 - KL.armX0) * W, Hh, mx + mb - 1, y0, rx - mx - mb + 2, hh);
            ctx.drawImage(im, KL.ringX0 * W, 0, ringB, KL.ringCy * Hh, rx, y0, rb, KL.ringCy * hh);
        } else {
            ctx.drawImage(im, KL.ringX0 * W, KL.ringCy * Hh, ringB, (1 - KL.ringCy) * Hh, rx, y0 + KL.ringCy * hh, rb, (1 - KL.ringCy) * hh);
        }
        return true;
    }
    function stativ(ctx, X, Y, s) {
        var fod = bil("fod"), stang = bil("stang");
        if (!fod || !stang) {
            ctx.save();
            ctx.fillStyle = "#3b4048";
            NK.rundtRekt(ctx, X(-62), Y(468), 236 * s, 18 * s, 4 * s);
            ctx.fill();
            ctx.fillStyle = "#9aa2ad";
            ctx.fillRect(X(-30), Y(14), 11 * s, 456 * s);
            ctx.restore();
            return;
        }
        skygge(ctx, X(56), Y(485), 250 * s);
        ctx.drawImage(stang, X(KL.uStang - 5.5), Y(14), 11 * s, 456 * s);
        ctx.drawImage(fod, X(-56), Y(467.5), 240 * s, 18.1 * s);
    }
    var BG = { b: 72, bund: 469, akse: 0.537 };
    function baegerglas(ctx, X, Y, s) {
        var im = bil("baegerglas");
        if (!im) return;
        var h = BG.b * im.naturalHeight / im.naturalWidth;
        ctx.drawImage(im, X(TR.midt - BG.b * BG.akse), Y(BG.bund - h), BG.b * s, h * s);
    }

    /* Kassen: med stativ er tragten 262 x 486 enheder (stativets fod nederst), uden stativ
       kun selve glasset (billedets bredde og hoejde, v = 4 til 430). k.s er skalaen. */
    TT.kasse = function (x, y, b, h, medStativ) {
        var k;
        if (medStativ !== false) {
            var s = Math.min(b / TR.B, h / TR.H);
            k = { x: x + (b - TR.B * s) / 2 - TR.U0 * s, y: y + (h - TR.H * s), s: s, stativ: true };
        } else {
            var s2 = Math.min(b / BT.b, h / BT_H);
            k = { x: x + (b - BT.b * s2) / 2 - BT.u0 * s2, y: y + (h - BT_H * s2) / 2 - BT_V0 * s2, s: s2, stativ: false };
        }
        return k;
    };
    function X(k, u) { return k.x + u * k.s; }
    function Y(k, v) { return k.y + v * k.s; }
    TT.X = X; TT.Y = Y;

    /* Glasset (til klik og gul ramme) */
    TT.glas = function (k) {
        return { x: X(k, BT.u0 + BT.b * 0.08), y: Y(k, BT_V0), b: BT.b * 0.84 * k.s, h: BT_H * 0.82 * k.s };
    };
    /* Laget: kassen om octanollaget eller vandlaget (til den gule kant om det, der skal taelles) */
    TT.lag = function (k, lag) {
        var v0 = lag === "o" ? TR.over : TR.graense, v1 = lag === "o" ? TR.graense : TR.bund - 4;
        var r = 0;
        for (var v = v0; v <= v1; v += 2) r = Math.max(r, TR.r(v));
        return { x: X(k, TR.midt - r - 4), y: Y(k, v0 - 4), b: (2 * r + 8) * k.s, h: (v1 - v0 + 8) * k.s };
    };
    /* Det punkt paa graensen, luppen ser paa */
    TT.lupPunkt = function (k) { return { x: X(k, TR.midt + 30), y: Y(k, TR.graense), r: 12 * k.s }; };

    TT.tegn = function (ctx, k, opt) {
        opt = opt || {};
        var s = k.s, m = opt.blandet || 0;
        function x(u) { return X(k, u); }
        function y(v) { return Y(k, v); }
        if (k.stativ) {
            stativ(ctx, x, y, s);
            klemme(ctx, x, y, s, "bag");
        }
        var cx = x(TR.midt), cy = y(200);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(opt.vinkel || 0);
        ctx.translate(-cx, -cy);

        /* Vaeskens kant ligger lidt inden for glassets profil, saa glasvaeggen kan ses (18. dec. 2026) */
        var VAEG = 2.2;
        function indre() {
            ctx.beginPath();
            for (var v = TR.top; v <= TR.bund; v += 2) ctx.lineTo(x(TR.midt - Math.max(1, TR.r(v) - VAEG)), y(v));
            for (var v2 = TR.bund; v2 >= TR.top; v2 -= 2) ctx.lineTo(x(TR.midt + Math.max(1, TR.r(v2) - VAEG)), y(v2));
            ctx.closePath();
        }
        /* Overfladerne ses lidt fra oven: ellipser med en lille hoejde (18. dec. 2026, Niels:
           "skilletragtens indhold er lidt off ... tegne den pænere") */
        var PERSP = 0.16;
        function ellipse(v, fra, til) {
            var rx = Math.max(1, TR.r(v) - VAEG) * s, ry = Math.max(1.5, rx * PERSP);
            ctx.beginPath();
            ctx.ellipse(x(TR.midt), y(v), rx, ry, 0, fra === undefined ? 0 : fra, til === undefined ? Math.PI * 2 : til);
        }
        /* Lagene */
        ctx.save();
        indre();
        ctx.clip();
        ctx.globalAlpha = 0.93;
        var cO = blandFarve(OCT, BLAND, m), cV = blandFarve(VAND, BLAND, m);
        var ryO = Math.max(1.5, Math.max(1, TR.r(TR.over) - VAEG) * s * PERSP);
        /* Vandet nederst */
        var gv = ctx.createLinearGradient(0, y(TR.graense), 0, y(TR.bund));
        gv.addColorStop(0, rgb(cV));
        gv.addColorStop(1, rgb(blandFarve(cV, [170, 200, 228], 0.5)));
        ctx.fillStyle = gv;
        ctx.fillRect(x(0), y(TR.graense) - ryO, 200 * s, (TR.bund + 2 - TR.graense) * s + ryO);
        /* Octan-1-ol oven paa, med forkanten af graensen buet nedad */
        var go = ctx.createLinearGradient(0, y(TR.over), 0, y(TR.graense));
        go.addColorStop(0, rgb(blandFarve(cO, [255, 255, 255], 0.18)));
        go.addColorStop(1, rgb(cO));
        ctx.fillStyle = go;
        ctx.fillRect(x(0), y(TR.over), 200 * s, (TR.graense - TR.over) * s);
        ellipse(TR.graense, 0, Math.PI);
        ctx.fill();
        /* Overfladen af octan-1-ol: en lys ellipse */
        ellipse(TR.over);
        ctx.fillStyle = rgb(blandFarve(cO, [255, 255, 255], 0.42));
        ctx.fill();
        if (m > 0.02) {
            /* Draaber, mens lagene er blandet */
            for (var i = 0; i < 26; i++) {
                var dv = ((i * 0.618) % 1), du = (((i * 7919) % 97) / 97) * 2 - 1;   /* spredt, ikke paa en skraa linje */
                var v = TR.over + (TR.bund - 10 - TR.over) * dv, rr = TR.r(v) * 0.85;
                ctx.beginPath();
                ctx.arc(x(TR.midt + du * rr), y(v), (3 + (i % 4)) * s, 0, Math.PI * 2);
                ctx.fillStyle = i % 2 ? rgb(OCT, 0.85 * m) : rgb(VAND, 0.85 * m);
                ctx.fill();
            }
        }
        /* Rundingen: moerkere ved siderne, en blank stribe til venstre */
        var gs = ctx.createLinearGradient(x(TR.midt - 85), 0, x(TR.midt + 85), 0);
        gs.addColorStop(0, "rgba(40, 60, 90, 0.20)");
        gs.addColorStop(0.18, "rgba(40, 60, 90, 0.04)");
        gs.addColorStop(0.26, "rgba(255, 255, 255, 0.22)");
        gs.addColorStop(0.36, "rgba(255, 255, 255, 0)");
        gs.addColorStop(0.72, "rgba(40, 60, 90, 0)");
        gs.addColorStop(1, "rgba(40, 60, 90, 0.22)");
        ctx.fillStyle = gs;
        ctx.fillRect(x(0), y(TR.over) - ryO, 200 * s, (TR.bund + 2 - TR.over) * s + ryO);
        /* Kanterne: forkanten af graensen og overfladens rand */
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.strokeStyle = "rgba(60, 90, 120, " + (0.5 * (1 - m)).toFixed(3) + ")";
        ellipse(TR.graense, 0, Math.PI);
        ctx.stroke();
        ctx.strokeStyle = "rgba(160, 130, 40, 0.45)";
        ellipse(TR.over);
        ctx.stroke();
        ctx.restore();

        /* Glasset: fotoet oven paa lagene */
        var tragt = bil("skilletragt");
        if (tragt) ctx.drawImage(tragt, x(BT.u0), y(BT_V0), BT.b * s, BT_H * s);
        else {
            ctx.save();
            ctx.strokeStyle = "#9aa8b6";
            ctx.lineWidth = Math.max(1.6, 3 * s);
            indre();
            ctx.stroke();
            ctx.restore();
        }
        /* Kuglerne direkte i glasset (fane 2, R22: glas, der sammenlignes), foran glassets genskin */
        if (opt.kugler && m < 0.05) {
            opt.kugler.forEach(function (q) { H.kugle(ctx, x(q.u), y(q.v), q.r * s, q.form, q.alfa); });
        }
        ctx.restore();

        if (k.stativ) {
            klemme(ctx, x, y, s, "for");
            baegerglas(ctx, x, y, s);
        }

        /* Navnene paa lagene ved siden af glasset (bogens b8-opg-4-former) */
        if (opt.navne && m < 0.5) {
            var fs = NK.klamp(17 * s, 13, 17), a = 1 - m * 2, ux = TR.midt + TR.r(140) + 14;
            H.tekst(ctx, "octan-1-ol", x(ux), y((TR.over + TR.graense) / 2), fs, TT.NAVN.OCT, "left", "700", a);
            H.tekst(ctx, "vand", x(ux), y(TR.graense + 44), fs, TT.NAVN.VAND, "left", "700", a);
        }
        /* pH i vandet */
        if (opt.ph && m < 0.5) H.skilt(ctx, opt.ph, x(TR.midt), y(TR.graense + 58), NK.klamp(17 * s, 13, 16), "moerk", 1 - m * 2);
        /* Den lille cirkel ved graensen, som luppen forstoerrer */
        if (opt.lupPunkt && m < 0.3) {
            var p = TT.lupPunkt(k);
            ctx.save();
            ctx.strokeStyle = "rgba(42, 51, 66, 0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
    };

    /* ----- Pladser til kugler direkte i et lag (fane 2) ------------------------------
       Raekker paa tvaers af laget i tragtens enheder. r er kuglens radius i skaermens
       enheder (k.s regnes om). Octanollaget fyldes jaevnt (bogens 3, 4, 3), vandlaget
       fra graensen og ned (bogens 4, 3, 2, 1). Giver null, hvis der ikke er plads. */
    TT.pladser = function (k, lag, n, r) {
        var rr = r / k.s, d = 2 * rr + 1.6 / k.s, dv = d * 0.865, raekker = [], v;
        var v0 = lag === "o" ? TR.over : TR.graense, v1 = lag === "o" ? TR.graense : TR.bund - 4;
        for (v = v0 + rr + 1 / k.s; v <= v1 - rr - 0.5 / k.s; v += dv) {
            var halv = Math.min(TR.r(v - rr * 0.7), TR.r(v), TR.r(v + rr * 0.7)) - rr - 1 / k.s;
            if (halv >= 0) raekker.push({ v: v, kap: Math.floor(2 * halv / d) + 1, n: 0 });
        }
        var kap = raekker.reduce(function (a, q) { return a + q.kap; }, 0);
        if (kap < n) return null;
        var rest = n, i;
        if (lag === "o") {
            /* Jaevnt: hver gang i den raekke, der har mest plads tilbage i forhold til sin stoerrelse */
            while (rest > 0) {
                var bedst = null;
                raekker.forEach(function (q) { if (q.n < q.kap && (!bedst || q.n / q.kap < bedst.n / bedst.kap - 1e-9)) bedst = q; });
                bedst.n++; rest--;
            }
            /* Ingen tomme raekker i midten: de tomme ryger ud */
            raekker = raekker.filter(function (q) { return q.n > 0; });
            var midtV = (v0 + v1) / 2, foerst = raekker.length ? raekker[0].v : midtV, sidst = raekker.length ? raekker[raekker.length - 1].v : midtV;
            var flyt = midtV - (foerst + sidst) / 2;
            raekker.forEach(function (q) { q.v += flyt; });
        } else {
            for (i = 0; i < raekker.length && rest > 0; i++) { raekker[i].n = Math.min(raekker[i].kap, rest); rest -= raekker[i].n; }
        }
        var ud = [];
        raekker.forEach(function (q) { for (var j = 0; j < q.n; j++) ud.push({ u: TR.midt + (j - (q.n - 1) / 2) * d, v: q.v }); });
        return ud;
    };

    /* =====================================================================
       Luppen: en cirkel med octan-1-ol foroven og vand forneden. De to
       halvdele er lige store rumfang, saa antallet af kugler i hver
       halvdel svarer til koncentrationen. Hver kugle har en form ("X",
       "S", "B^-", "S^+" eller "B") og en plads i sin halvdel.
       ===================================================================== */
    function Lup(cx, cy, R, r) {
        this.cx = cx; this.cy = cy; this.R = R; this.r = r;
        this.mol = [];
        this.blandet = 0;
        this.ryster = false;
        this.plads = { o: this.pladserFor("o"), v: this.pladserFor("v") };
    }
    TT.Lup = Lup;

    Lup.prototype.pladserFor = function (h) {
        var R = this.R, r = this.r, d = 2 * r + 6, ud = [], fortegn = h === "o" ? -1 : 1;
        for (var j = 0; j < 20; j++) {
            var dy = fortegn * (r + 8 + j * d * 0.87);
            if (Math.abs(dy) > R - r - 6) break;
            for (var i = -12; i <= 12; i++) {
                var dx = i * d + (j % 2 ? d / 2 : 0);
                if (Math.sqrt(dx * dx + dy * dy) <= R - r - 7) ud.push({ dx: dx, dy: dy });
            }
        }
        /* Fast, men spredt udseende raekkefoelge: de midterste foerst, let blandet */
        var frø = h === "o" ? 7 : 19;
        ud.forEach(function (p, i) { frø = (frø * 1103515245 + 12345) % 2147483648; p.n = Math.sqrt(p.dx * p.dx + p.dy * p.dy * 1.4) + (frø % 1000) / 1000 * d * 1.6; void i; });
        ud.sort(function (a, b) { return a.n - b.n; });
        return ud;
    };

    Lup.prototype.ledig = function (h) {
        var brugt = {};
        this.mol.forEach(function (m) { if (m.halv === h && m.slot >= 0) brugt[m.slot] = true; });
        for (var i = 0; i < this.plads[h].length; i++) if (!brugt[i]) return i;
        return 0;
    };

    /* Tael kuglerne: { o: { form: n }, v: { form: n } } */
    Lup.prototype.antal = function () {
        var n = { o: {}, v: {} };
        this.mol.forEach(function (m) { n[m.halv][m.form] = (n[m.halv][m.form] || 0) + 1; });
        return n;
    };

    /* Saet fordelingen: maal = { o: { "S": 10 }, v: { "S": 1, "B^-": 9 } }. Kuglerne beholder
       deres plads, hvor de kan, skifter form, hvor de er (en hydron afgives eller optages),
       og flytter ellers til den anden halvdel. straks: ingen bevaegelse. */
    Lup.prototype.saet = function (maal, straks) {
        var mig = this, rest = { o: {}, v: {} }, tot = 0;
        ["o", "v"].forEach(function (h) { Object.keys(maal[h] || {}).forEach(function (f) { rest[h][f] = maal[h][f]; tot += maal[h][f]; }); });
        while (this.mol.length < tot) this.mol.push({ halv: "v", form: "?", slot: -1, x: 0, y: 0, fase: this.mol.length * 2.39, blink: 0 });
        while (this.mol.length > tot) this.mol.pop();
        var fri = [];
        /* 1. Uaendret */
        this.mol.forEach(function (m) {
            if (rest[m.halv][m.form] > 0) { rest[m.halv][m.form]--; m.ok = true; } else { m.ok = false; fri.push(m); }
        });
        /* 2. Samme halvdel, ny form */
        fri = fri.filter(function (m) {
            var f = Object.keys(rest[m.halv]).filter(function (q) { return rest[m.halv][q] > 0; })[0];
            if (!f) return true;
            rest[m.halv][f]--;
            if (m.form !== "?" && !straks) m.blink = 0.8;
            m.form = f;
            return false;
        });
        /* 3. Over i den anden halvdel */
        fri.forEach(function (m) {
            var h = m.halv === "o" ? "v" : "o";
            if (!Object.keys(rest[h]).some(function (q) { return rest[h][q] > 0; })) h = m.halv;
            var f = Object.keys(rest[h]).filter(function (q) { return rest[h][q] > 0; })[0];
            rest[h][f]--;
            m.form = f;
            if (m.halv !== h || m.slot < 0) { m.halv = h; m.slot = -1; m.slot = mig.ledig(h); }
        });
        this.mol.forEach(function (m) {
            if (m.slot < 0) m.slot = mig.ledig(m.halv);
            if (straks) { var p = mig.plads[m.halv][m.slot] || { dx: 0, dy: 0 }; m.x = p.dx; m.y = p.dy; }
        });
    };

    Lup.prototype.opdater = function (dt) {
        var mig = this, R = this.R - this.r - 8;
        this.mol.forEach(function (m) {
            m.fase += dt * 0.9;
            if (m.blink > 0) m.blink = Math.max(0, m.blink - dt);
            if (mig.ryster) {
                m.vt = (m.vt || 0) - dt;
                if (m.vt <= 0) {
                    var v = Math.random() * Math.PI * 2, a = Math.sqrt(Math.random()) * R;
                    m.vx = Math.cos(v) * a; m.vy = Math.sin(v) * a; m.vt = 0.35 + Math.random() * 0.3;
                }
                m.x = NK.mod(m.x, m.vx, 6, dt);
                m.y = NK.mod(m.y, m.vy, 6, dt);
            } else {
                var p = mig.plads[m.halv][m.slot] || { dx: 0, dy: 0 };
                m.x = NK.mod(m.x, p.dx, 3.5, dt);
                m.y = NK.mod(m.y, p.dy, 3.5, dt);
            }
        });
    };

    Lup.prototype.iRo = function () {
        var mig = this;
        return !this.ryster && this.mol.every(function (m) {
            var p = mig.plads[m.halv][m.slot] || { dx: 0, dy: 0 };
            return Math.abs(m.x - p.dx) < 1.5 && Math.abs(m.y - p.dy) < 1.5;
        });
    };

    /* opt: gul ("o" eller "v": den halvdel, eleven skal taelle i), top og bund (navnene) */
    Lup.prototype.tegn = function (ctx, opt) {
        opt = opt || {};
        var cx = this.cx, cy = this.cy, R = this.R, m = this.blandet, r = this.r, mig = this;
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.beginPath(); ctx.arc(cx, cy, R + 5, 0, Math.PI * 2);
        ctx.fillStyle = "#c3ccd6";
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
        var cO = blandFarve(OCT, BLAND, m), cV = blandFarve(VAND, BLAND, m);
        var go = ctx.createLinearGradient(0, cy - R, 0, cy);
        go.addColorStop(0, rgb(blandFarve(cO, [255, 255, 255], 0.35)));
        go.addColorStop(1, rgb(cO));
        ctx.fillStyle = go;
        ctx.fillRect(cx - R, cy - R, 2 * R, R);
        var gv = ctx.createLinearGradient(0, cy, 0, cy + R);
        gv.addColorStop(0, rgb(cV));
        gv.addColorStop(1, rgb(blandFarve(cV, [255, 255, 255], 0.35)));
        ctx.fillStyle = gv;
        ctx.fillRect(cx - R, cy, 2 * R, R);
        ctx.strokeStyle = "rgba(60, 90, 120, " + (0.6 * (1 - m)).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.stroke();
        if (opt.gul && m < 0.05) {
            ctx.save();
            ctx.strokeStyle = "#f2c53d";
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 6]);
            ctx.beginPath();
            if (opt.gul === "o") { ctx.arc(cx, cy, R - 5, Math.PI, 2 * Math.PI); ctx.lineTo(cx - R + 5, cy - 4); }
            else { ctx.arc(cx, cy, R - 5, 0, Math.PI); ctx.lineTo(cx + R - 5, cy + 4); }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
        }
        this.mol.forEach(function (mo) {
            var x = cx + mo.x + Math.sin(mo.fase) * 1.2, y = cy + mo.y + Math.cos(mo.fase * 0.8) * 1.0;
            H.kugle(ctx, x, y, r, mo.form);
            if (mo.blink > 0) {
                ctx.save();
                ctx.globalAlpha = Math.min(1, mo.blink / 0.5) * 0.6;
                ctx.strokeStyle = "#f2c53d";
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
            }
        });
        ctx.restore();

        ctx.save();
        var ring = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        ring.addColorStop(0, "#f4f8fb"); ring.addColorStop(0.45, "#b9c4cf"); ring.addColorStop(0.6, "#8e9aa7"); ring.addColorStop(1, "#dbe3ea");
        ctx.strokeStyle = ring;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, R + 1.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        var fs = NK.klamp(R * 0.11, 14, 17);
        if (opt.top !== false) H.skilt(ctx, opt.top || "octan-1-ol", cx, cy - R - 4, fs, null, 1, "700");
        if (opt.bund !== false) H.skilt(ctx, opt.bund || "vand", cx, cy + R + 4, fs, null, 1, "700");
        void mig;
    };

    /* Keglen fra cirklen i tragten til luppen */
    TT.lupLinjer = function (ctx, p, lup) {
        ctx.save();
        var a = Math.atan2(lup.cy - p.y, lup.cx - p.x), n = a + Math.PI / 2, c = Math.cos(n), q = Math.sin(n);
        ctx.beginPath();
        ctx.moveTo(p.x + c * p.r, p.y + q * p.r); ctx.lineTo(lup.cx + c * lup.R, lup.cy + q * lup.R);
        ctx.lineTo(lup.cx - c * lup.R, lup.cy - q * lup.R); ctx.lineTo(p.x - c * p.r, p.y - q * p.r);
        ctx.closePath();
        ctx.fillStyle = "rgba(214, 228, 242, 0.13)";
        ctx.fill();
        ctx.strokeStyle = "rgba(214, 228, 242, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x + c * p.r, p.y + q * p.r); ctx.lineTo(lup.cx + c * lup.R, lup.cy + q * lup.R);
        ctx.moveTo(p.x - c * p.r, p.y - q * p.r); ctx.lineTo(lup.cx - c * lup.R, lup.cy - q * lup.R);
        ctx.stroke();
        ctx.restore();
    };

    NK.TT = TT;
}());
