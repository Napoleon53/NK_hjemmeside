/* =====================================================================
   mikro.js - det, luppen viser: kalkens overflade i syren, trin for trin

   Samme tegning som figurerne kalk-trin-1 til -3 i Kemibogen C 7.2
   (Niels 19. dec. 2026: "mere sigende mikrofigurer ... langsomt og i
   trin sammen med et reaktionsskema"): kuglemodeller med atomernes
   bogstaver, Ca²⁺ med formlen inde i kuglen, hydronerne i orange hele
   vejen og hullerne i kalken, hvor ionerne sad.

     trin 1   CO₃²⁻ + 2 H₃O⁺ → H₂CO₃ + 2 H₂O   (og en Ca²⁺ gaar ud i opløsningen)
     trin 2   H₂CO₃ → H₂O + CO₂
     trin 3   CaCO₃ + 2 H₃O⁺ → Ca²⁺ + CO₂ + 3 H₂O   (de to trin i ét)

   Alt er en funktion af tiden i trinnet (fase), saa et trin kan vises
   igen, og intet ryster. Enheden er bogens: luppens radius er 150, og
   kalkens overflade ligger i y = 0 med opløsningen over (negativ y).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var M = {};
    var SKRIFT = "'Segoe UI', sans-serif";
    var RO = 16.8, RC = 15.6, RH = 12.2, RCA = 25.8;   /* kuglernes radier */
    var CO = 28.2, OH = 24;                            /* afstand C-O og O-H */
    var GIT = 72, RK2 = 62, YC = 36;                   /* gitteret */
    M.R = 150;
    M.CY = -18;                                        /* luppens midte */

    var FARVE = {
        O: ["#f7a79b", "#d23b2f", "#8f1d16"], C: ["#8b929a", "#3d4349", "#16191c"],
        H: ["#ffffff", "#e6eaee", "#a9b1b9"], Hyd: ["#ffe3b3", "#f5a63c", "#b8650f"],
        Ca: ["#fff0eb", "#f9c9bd", "#e39a89"]
    };

    function klamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function glat(t, a, b) { var u = klamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }
    function mel(a, b, u) { return a + (b - a) * u; }
    function ret(v, d) { var r = v * Math.PI / 180; return [d * Math.cos(r), d * Math.sin(r)]; }

    /* ----- Trinnenes tid (sekunder) ------------------------------------------
       a: H₃O⁺ glider hen til kalken, p: pilene, h: hydronerne overfoeres,
       l: kulsyren, vandet og Ca²⁺ forlader gitteret, m: den ene hydron
       flytter, s: kulsyren gaar i stykker, g: CO₂ stiger op */
    M.TID = { 1: 9.5, 2: 8.6, 3: 12.5, film: 18 };
    M.fase = function (trin, t) {
        if (trin === 1) {
            return { a: glat(t, 0.3, 2.6), p: glat(t, 2.6, 3.4) * (1 - glat(t, 6.0, 6.6)), h: glat(t, 3.9, 6.2),
                l: glat(t, 6.7, 9.5), m: 0, s: 0, g: 0, vaek: 0 };
        }
        if (trin === 2) {
            return { a: 1, p: 0, h: 1, l: 1, m: glat(t, 1.4, 3.4), s: glat(t, 3.5, 5.6), g: glat(t, 5.6, 8.6), vaek: glat(t, 0, 1.1) };
        }
        if (trin === 3) {
            return { a: glat(t, 0.6, 2.4), p: glat(t, 2.2, 2.8) * (1 - glat(t, 4.4, 4.9)), h: glat(t, 2.8, 4.6), l: glat(t, 4.9, 7.0),
                m: glat(t, 7.1, 8.4), s: glat(t, 8.4, 10.0), g: glat(t, 10.0, 12.5), vaek: 0, gul: 1 - glat(t, 2.8, 3.8), alle: 1 };
        }
        /* den lille lup: hele reaktionen om og om igen, endnu langsommere */
        var u = M.fase(3, t * 0.8);
        u.gul = 0;
        u.alfa = glat(t, 0, 1.2) * (1 - glat(t, 16.8, 18));
        return u;
    };

    /* ----- Kuglerne ---------------------------------------------------------- */
    function kugle(ctx, x, y, r, slags, tekst, hvid, k) {
        var f = FARVE[slags];
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.38, r * 0.08, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(slags === "Ca" ? 0.7 : 0.55, f[1]);
        g.addColorStop(1, f[2]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = slags === "Ca" ? "#b5604d" : "rgba(20, 20, 25, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (!tekst) return;
        /* Bogstaverne er mindst 12,5 px paa skaermen, men fylder aldrig mere end kuglen */
        var px = Math.min(slags === "Ca" ? 16.5 : r * 1.25, Math.max(15, 12.5 / k));
        if (px * k < 9) return;
        skriv(ctx, tekst, x, y + px * 0.04, px, hvid ? "#ffffff" : "#1d232a");
    }
    function skriv(ctx, t, x, y, px, farve, kursiv) {
        ctx.font = (kursiv ? "italic " : "") + "700 " + px + "px " + SKRIFT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = farve;
        ctx.fillText(t, x, y);
    }
    function O(ctx, x, y, k, uden) { kugle(ctx, x, y, RO, "O", uden ? "" : "O", true, k); }
    function C(ctx, x, y, k, uden) { kugle(ctx, x, y, RC, "C", uden ? "" : "C", true, k); }
    function H(ctx, x, y, k, hyd) { kugle(ctx, x, y, RH, hyd ? "Hyd" : "H", "H", false, k); }
    function Ca(ctx, x, y, k, uden) { kugle(ctx, x, y, RCA, "Ca", uden ? "" : "Ca²⁺", false, k); }

    /* Ladningens skaer: roedt for positiv, blaat for negativ */
    function skaer(ctx, x, y, r, pos, a) {
        if (a <= 0.01) return;
        var g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r), c = pos ? "224, 72, 60" : "52, 96, 214";
        g.addColorStop(0, "rgba(" + c + "," + 0.42 * a + ")");
        g.addColorStop(1, "rgba(" + c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    function medAlfa(ctx, a, f) {
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha *= a;
        f();
        ctx.restore();
    }

    /* En carbonation, der bliver siddende i gitteret */
    function carbonat(ctx, x, y, k, rand) {
        skaer(ctx, x, y + 3, 48, false, 1);
        C(ctx, x, y, k, rand);
        [210, 330, 90].forEach(function (v) { var d = ret(v, CO); O(ctx, x + d[0], y + d[1], k, rand); });
    }

    /* ----- Kalken: to raekker ioner. Midt i oeverste raekke sidder den CO₃²⁻ og den
       Ca²⁺, der reagerer; de tegnes for sig, og hullet efter dem er stiplet */
    function gitter(ctx, k, f) {
        ctx.fillStyle = "#efe8da";
        ctx.fillRect(-170, 0, 340, 160);
        ctx.strokeStyle = "#b5aa90";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.stroke();
        medAlfa(ctx, f.gul || 0, function () {
            NK.rundtRekt(ctx, -43, 3, 146, 80, 16);
            ctx.fillStyle = "#fff4bf"; ctx.fill();
            ctx.strokeStyle = "#d9a400"; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]); ctx.stroke();
        });
        medAlfa(ctx, f.l, function () {
            ctx.fillStyle = "#f9f6ef"; ctx.strokeStyle = "#9a9480"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.arc(0, YC + 4, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(GIT, YC, RCA, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        for (var rk = 1; rk >= 0; rk--) {
            for (var n = -2; n <= 2; n++) {
                if (rk === 0 && (n === 0 || n === 1)) continue;
                var x = n * GIT, y = YC + rk * RK2, rand = rk === 1 || Math.abs(n) === 2;
                if ((n % 2 === 0) === (rk === 0)) carbonat(ctx, x, y, k, rand);
                else Ca(ctx, x, y, k, rk === 1 && n !== 0);
            }
        }
    }

    /* Pilen, der foelger hydronen: vandret ind over carbonationen og lodret ned paa et O */
    function hydronpil(ctx, s) {
        var hx = s * 46, hy = -41, tx = s * 24, ty = 3, r = 7;
        ctx.strokeStyle = "#b8530f"; ctx.fillStyle = "#b8530f"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(hx, hy); ctx.lineTo(tx + s * r, hy); ctx.quadraticCurveTo(tx, hy, tx, hy + r); ctx.lineTo(tx, ty - 10);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 6, ty - 11); ctx.lineTo(tx + 6, ty - 11); ctx.closePath(); ctx.fill();
    }

    /* ----- De ioner og molekyler, der reagerer ----------------------------------------- */
    function reaktion(ctx, k, f, trin) {
        var rest = 1 - f.vaek;                       /* vandet og Ca²⁺ fra trin 1 hoerer ikke til trin 2 */

        /* Ca²⁺ gaar ud i opløsningen */
        var cax = GIT + 8 * Math.sin(f.l * Math.PI / 2), cay = mel(YC, -94, f.l);
        medAlfa(ctx, rest, function () { Ca(ctx, cax, cay, k); });

        /* Kulsyrens midte, og hvor vandet og CO₂ ender */
        var cx = 0, cy = mel(YC, -32, f.l);
        var vand = f.alle ? [-30, -36] : [-58, -42], co2 = f.alle ? [0, -66, -112] : [48, -58, -98];
        var vx = mel(cx + ret(210, CO)[0], vand[0], f.s), vy = mel(cy + ret(210, CO)[1], vand[1], f.s);
        var qx = mel(cx, co2[0], f.s), qy = mel(mel(cy, co2[1], f.s), co2[2], f.g);
        var oh = ret(mel(330, 360, f.s), CO), on = ret(mel(90, 180, f.s), CO);
        var ohx = qx + oh[0], ohy = qy + oh[1];

        /* H₃O⁺ til venstre og til hoejre. Hydronen peger mod kalken */
        [-1, 1].forEach(function (s) {
            var slut = s < 0 ? [-100, -44] : [103, -34];
            var x = mel(mel(s * 66, s * 84, f.a), slut[0], f.l), y = mel(mel(-112, -50, f.a), slut[1], f.l);
            function vin(v) { return s < 0 ? v : 180 - v; }
            function at(v, d) { var p = ret(vin(v), d); return [x + p[0], y + p[1]]; }
            medAlfa(ctx, rest, function () {
                skaer(ctx, x, y, 44, true, 1 - f.h);
                var h1 = at(142, OH), h2 = at(mel(262, 398, f.l), OH);
                H(ctx, h2[0], h2[1], k);
                O(ctx, x, y, k);
                H(ctx, h1[0], h1[1], k);
                medAlfa(ctx, 1 - klamp(f.h * 1.6), function () { skriv(ctx, "+", x - s * 33, y - 25, 19, "#b3261e"); });
            });
            /* Hydronens vej: fra H₃O⁺, over kalken og ned paa et O, og siden med kulsyren */
            var fra = at(22, OH);
            var mod = [cx + s * ret(330, CO)[0], cy + ret(330, CO)[1]], til = ret(s < 0 ? 252 : 288, OH);
            var u = f.h, px, py, kx = s * 26, ky = -50;
            til = [mod[0] + til[0], mod[1] + til[1]];
            px = (1 - u) * (1 - u) * fra[0] + 2 * u * (1 - u) * kx + u * u * til[0];
            py = (1 - u) * (1 - u) * fra[1] + 2 * u * (1 - u) * ky + u * u * til[1];
            if (f.m > 0 || f.s > 0) {
                /* Vandet dannes: den hoejre hydron flytter over til det andet O */
                var sl = s < 0 ? ret(mel(252, 142, f.s), OH) : ret(mel(322, 398, f.s), OH);
                sl = [vx + sl[0], vy + sl[1]];
                if (s < 0) { px = sl[0]; py = sl[1]; } else {
                    var w = f.m, kk = [mel(til[0], sl[0], 0.5), Math.min(til[1], sl[1]) - 26];
                    px = (1 - w) * (1 - w) * til[0] + 2 * w * (1 - w) * kk[0] + w * w * sl[0];
                    py = (1 - w) * (1 - w) * til[1] + 2 * w * (1 - w) * kk[1] + w * w * sl[1];
                }
            }
            if (s < 0) f._hv = [px, py]; else f._hh = [px, py];
        });

        /* Carbonationen, der bliver til kulsyre og saa til vand og CO₂ */
        skaer(ctx, cx, cy + 3, 48, false, 1 - f.h);
        function hydroner() { H(ctx, f._hv[0], f._hv[1], k, true); H(ctx, f._hh[0], f._hh[1], k, true); }
        if (f.h >= 1) hydroner();
        C(ctx, qx, qy, k);
        O(ctx, vx, vy, k);
        O(ctx, ohx, ohy, k);
        O(ctx, qx + on[0], qy + on[1], k);
        if (f.s > 0.5) hydroner();
        medAlfa(ctx, 1 - klamp(f.h * 1.6), function () { skriv(ctx, "2−", 0, -9, 17, "#1f45b8"); });
        medAlfa(ctx, f.p, function () { hydronpil(ctx, -1); hydronpil(ctx, 1); });
        if (f.h < 1) hydroner();
        if (trin !== "film") {
            medAlfa(ctx, f.p, function () { skriv(ctx, "to hydroner overføres", 0, -112, 15.5, "#b8530f", true); });
        }
        /* CO₂ er en gas og stiger op */
        medAlfa(ctx, glat(f.g, 0.55, 1), function () {
            ctx.strokeStyle = "#1d232a"; ctx.fillStyle = "#1d232a"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(qx, qy - 21); ctx.lineTo(qx, qy - 33); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(qx, qy - 44); ctx.lineTo(qx - 6, qy - 32); ctx.lineTo(qx + 6, qy - 32); ctx.closePath(); ctx.fill();
        });
    }

    /* Kalken er vaek: Ca²⁺ og vand bliver i opløsningen, og der er H₃O⁺ tilbage,
       fordi syren er i overskud */
    function tomt(ctx, k) {
        Ca(ctx, -66, -92, k); Ca(ctx, 74, 18, k); Ca(ctx, -30, 90, k);
        [[6, -122], [-6, -42], [-92, 34], [2, 34], [52, 78]].forEach(function (p) {
            var h1 = ret(38, OH), h2 = ret(142, OH);
            O(ctx, p[0], p[1], k);
            H(ctx, p[0] + h1[0], p[1] + h1[1], k); H(ctx, p[0] + h2[0], p[1] + h2[1], k);
        });
        [[84, -62], [-96, -30]].forEach(function (p) {
            skaer(ctx, p[0], p[1], 44, true, 1);
            var bag = ret(262, OH);
            H(ctx, p[0] + bag[0], p[1] + bag[1], k);
            O(ctx, p[0], p[1], k);
            [22, 142].forEach(function (v) { var d = ret(v, OH); H(ctx, p[0] + d[0], p[1] + d[1], k); });
            skriv(ctx, "+", p[0] + 27, p[1] - 24, 19, "#b3261e");
        });
    }

    /* Indholdet af luppen med midte (cx, cy) og radius r. trin: 1-3, "film" eller "tomt" */
    M.tegn = function (ctx, cx, cy, r, trin, t) {
        var k = r / M.R;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.scale(k, k);
        ctx.translate(0, -M.CY);
        var g = ctx.createLinearGradient(0, -170, 0, 130);
        g.addColorStop(0, "#d6e6f1");
        g.addColorStop(1, "#e9f3f9");
        ctx.fillStyle = g;
        ctx.fillRect(-170, -190, 340, 360);
        if (trin === "tomt") tomt(ctx, k);
        else {
            var f = M.fase(trin, t);
            if (f.alfa !== undefined && f.alfa < 1) {
                /* Filmen begynder forfra: den naeste carbonation i overfladen */
                gitter(ctx, k, { l: 0 });
                carbonat(ctx, 0, YC, k);
                Ca(ctx, GIT, YC, k);
            }
            medAlfa(ctx, f.alfa === undefined ? 1 : f.alfa, function () { gitter(ctx, k, f); reaktion(ctx, k, f, trin); });
        }
        ctx.restore();
        /* Glassets skygge langs ringen */
        ctx.save();
        var s = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r);
        s.addColorStop(0, "rgba(20, 35, 50, 0)");
        s.addColorStop(1, "rgba(20, 35, 50, 0.34)");
        ctx.fillStyle = s;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    };

    /* ----- Reaktionsskemaet under luppen -------------------------------------------------
       Hvert led: formlen, navnet og den fase, hvor det er dannet. Produkterne staar
       som "?", til de er dannet i luppen. */
    M.SKEMA = {
        1: { foer: [["CO₃²⁻", "carbonation"], ["2 H₃O⁺", "oxonium"]], efter: [["H₂CO₃", "kulsyre", "h"], ["2 H₂O", "vand", "h"]] },
        2: { foer: [["H₂CO₃", "kulsyre"]], efter: [["H₂O", "vand", "s"], ["CO₂", "carbondioxid", "s"]] },
        3: { foer: [["CaCO₃", "kalk"], ["2 H₃O⁺", "oxonium"]], efter: [["Ca²⁺", "calciumion", "l"], ["CO₂", "carbondioxid", "s"], ["3 H₂O", "vand", "s"]] }
    };
    M.skema = function (ctx, x, y, b, h, trin, t) {
        var S = M.SKEMA[trin], f = M.fase(trin, t);
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.45)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
        ctx.fillStyle = "#fbfaf6";
        NK.rundtRekt(ctx, x, y, b, h, 12); ctx.fill();
        ctx.shadowColor = "transparent";
        var n = S.foer.length + S.efter.length, px = NK.klamp(Math.min(h * 0.4, b / 17), 15, 32), px2 = NK.klamp(px * 0.54, 12, 16);
        var led, bredde;
        function maal(tekst, navn) {
            ctx.font = "700 " + px + "px " + SKRIFT; var a = ctx.measureText(tekst).width;
            ctx.font = "600 " + px2 + "px " + SKRIFT; return Math.max(a, ctx.measureText(navn).width) + px * 0.5;
        }
        function tegnled(tekst) { ctx.font = "700 " + px + "px " + SKRIFT; var w = ctx.measureText(tekst).width + px * 0.5; led.push({ tegn: tekst, b: w }); bredde += w; }
        function stof(s) { var w = maal(s[0], s[1]); led.push({ s: s, b: w }); bredde += w; }
        function saet() {
            led = []; bredde = 0;
            S.foer.forEach(function (s, i) { if (i) tegnled("+"); stof(s); });
            tegnled("→");
            S.efter.forEach(function (s, i) { if (i) tegnled("+"); stof(s); });
        }
        /* Et langt skema faar mindre skrift, til det kan staa paa arket */
        saet();
        while (bredde > b - 20 && px > 12) { px -= 0.5; px2 = NK.klamp(px * 0.54, 11.5, 16); saet(); }
        var xx = x + b / 2 - bredde / 2, my = y + h * 0.38, ny = y + h * 0.77;
        led.forEach(function (l) {
            var mx = xx + l.b / 2;
            if (l.tegn) skriv(ctx, l.tegn, mx, my, px, "#4b5363");
            else {
                var dannet = l.s[2] ? glat(f[l.s[2]], 0.75, 1) : 1;
                if (dannet < 1) medAlfa(ctx, 1 - klamp(dannet * 2), function () {
                    ctx.strokeStyle = "#b9b2a0"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
                    NK.rundtRekt(ctx, mx - px * 0.8, my - px * 0.66, px * 1.6, px * 1.32, 6); ctx.stroke();
                    skriv(ctx, "?", mx, my, px * 0.8, "#8f8873");
                });
                medAlfa(ctx, klamp(dannet * 2 - 1), function () {
                    skriv(ctx, l.s[0], mx, my, px, "#1d232a");
                    ctx.font = "600 " + px2 + "px " + SKRIFT; ctx.fillStyle = "#4b5363"; ctx.fillText(l.s[1], mx, ny);
                });
            }
            xx += l.b;
        });
        ctx.restore();
        return { bredde: bredde, led: n };
    };

    NK.Mikro = M;
}());
