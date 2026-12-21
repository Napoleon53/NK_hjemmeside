/* =====================================================================
   hj.js - det, de tre scener har til faelles: klodserne, kuglerne,
   krukken, arket, skiltene og fotoudstyret i foto/

   Runde T44 (4. dec. 2026): sc2.2 bygget om paa ../faelles/opgavemotor.js.
   Klodserne er Kemibogens figur (ladningsblokke.svg i C 2.3): en roed
   klods med ét plus pr. ladning, en blaa klods med ét minus pr. ladning.
   Formlen passer, naar de roede og de blaa raekker er lige lange.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = NK.Hj = {};

    H.F = { KAT: "#fbd9d3", KAT_K: "#c0392b", KAT_T: "#7f1d12", AN: "#d9e6fb", AN_K: "#2b5fc7", AN_T: "#163c86",
            PAPIR: "#fbfaf6", PAPIR_K: "#d9d4c6", TEKST: "#1d2433", MAT: "#5f5a4c", GUL: "#f2c53d", GUL_L: "#fff8e1",
            GUL_M: "#8a6510", GROEN: "#0f766e", GROEN_L: "#dcf2ee", LYS: "#e9eef4" };
    var F = H.F;

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;
    H.rundt = rundt;

    H.tekst = function (ctx, t, x, y, px, farve, just, v) {
        ctx.save();
        ctx.font = font(px, v || "500");
        ctx.fillStyle = farve || F.LYS;
        ctx.textAlign = just || "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y);
        ctx.restore();
    };
    H.bredde = function (ctx, t, px, v) {
        ctx.save();
        ctx.font = font(px, v);
        var b = ctx.measureText(t).width;
        ctx.restore();
        return b;
    };

    /* En pille med tekst: "går lige op", "+1" */
    H.pille = function (ctx, t, x, y, px, bg, fg, kant) {
        ctx.save();
        ctx.font = font(px, "600");
        var b = ctx.measureText(t).width + px * 1.1, h = px * 1.7;
        ctx.fillStyle = bg;
        rundt(ctx, x - b / 2, y - h / 2, b, h, h / 2);
        ctx.fill();
        if (kant) { ctx.strokeStyle = kant; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = fg;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y + 1);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* Den tomme plads med "?" og gul ramme (R4, R13) */
    H.spm = function (ctx, x, y, b, h, px) {
        ctx.save();
        ctx.fillStyle = F.GUL_L;
        rundt(ctx, x, y, b, h, 7);
        ctx.fill();
        ctx.strokeStyle = "#e0a91a";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "?", x + b / 2, y + h / 2 + 1, px || 22, F.GUL_M, "center", "700");
    };

    /* Et stiplet omrids uden navn med "?" (R13: kun den naeste plads) */
    H.stiplet = function (ctx, x, y, b, h, farve) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = farve || "rgba(120, 110, 90, 0.7)";
        ctx.lineWidth = 2;
        rundt(ctx, x, y, b, h, 9);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        H.tekst(ctx, "?", x + b / 2, y + h / 2, 24, farve || "rgba(120, 110, 90, 0.8)", "center", "600");
    };

    /* Arket paa vaeggen, som klodserne ligger paa (lyst papir som i bogen) */
    H.papir = function (ctx, x, y, b, h) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = F.PAPIR;
        rundt(ctx, x, y, b, h, 10);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = F.PAPIR_K;
        ctx.lineWidth = 1.5;
        rundt(ctx, x, y, b, h, 10);
        ctx.stroke();
        ctx.restore();
    };

    /* ----- En formel med haevet og saenket skrift ----------------------------------------
       Teksten er almindelig unicode (Ca²⁺, Al₂(SO₄)₃); tallene tegnes mindre og forskudt,
       saa de kan laeses tydeligt ogsaa i en skrift uden de smaa tegn. */
    var SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", SUPN = "0123456789+−";
    function dele(t) {
        var ud = [], i, c, k;
        for (i = 0; i < t.length; i++) {
            c = t[i];
            if ((k = SUB.indexOf(c)) >= 0) ud.push({ t: String(k), s: "sub" });
            else if ((k = SUP.indexOf(c)) >= 0) ud.push({ t: SUPN[k], s: "sup" });
            else ud.push({ t: c, s: "n" });
        }
        /* Saml naboer af samme slags */
        var saml = [];
        ud.forEach(function (d) {
            if (saml.length && saml[saml.length - 1].s === d.s) saml[saml.length - 1].t += d.t;
            else saml.push({ t: d.t, s: d.s });
        });
        return saml;
    }
    H.formelBredde = function (ctx, t, px, v) {
        var b = 0;
        dele(t).forEach(function (d) {
            ctx.save();
            ctx.font = font(d.s === "n" ? px : Math.round(px * 0.66), v || "600");
            b += ctx.measureText(d.t).width;
            ctx.restore();
        });
        return b;
    };
    /* just: "center" | "left" | "right". Giver bredden. */
    H.formel = function (ctx, t, x, y, px, farve, just, v) {
        var b = H.formelBredde(ctx, t, px, v), x0 = just === "left" ? x : (just === "right" ? x - b : x - b / 2);
        ctx.save();
        ctx.fillStyle = farve || F.TEKST;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        dele(t).forEach(function (d) {
            var lille = d.s !== "n";
            ctx.font = font(lille ? Math.round(px * 0.66) : px, v || "600");
            var dy = d.s === "sub" ? px * 0.32 : (d.s === "sup" ? -px * 0.38 : 0);
            ctx.fillText(d.t, x0, y + dy);
            x0 += ctx.measureText(d.t).width;
        });
        ctx.restore();
        return b;
    };

    /* ----- Klodserne (Kemibogens figur) ----------------------------------------------------
       ion: ionen, x, y: oeverste venstre hjoerne, n: antal enheder (ladningens stoerrelse),
       U: bredden af én enhed, KH: hoejden. opt: ukendt (tegn "?" i stedet for taender),
       alpha, lys (gul kant), tand: [true/false pr. enhed] (taender uden partner lyser),
       label (teksten paa klodsen, ellers ionens formel og ladning) */
    H.klods = function (ctx, ion, side, x, y, n, U, KH, opt) {
        opt = opt || {};
        var kat = side === "kat", b = n * U - 6;
        ctx.save();
        ctx.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
        ctx.fillStyle = kat ? F.KAT : F.AN;
        rundt(ctx, x + 3, y, b, KH, 9);
        ctx.fill();
        ctx.strokeStyle = kat ? F.KAT_K : F.AN_K;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3.5;
            rundt(ctx, x - 1, y - 4, b + 8, KH + 8, 11);
            ctx.stroke();
        }
        var tf = kat ? F.KAT_T : F.AN_T, tk = kat ? F.KAT_K : F.AN_K;
        var label = opt.label || (ion.formel + (opt.ukendt ? "" : NK.ladningHaevet(ion.q)));
        var px = n === 1 ? (H.formelBredde(ctx, label, 21) > U - 14 ? 17 : 21) : 23;
        var ly = kat ? y + KH * 0.36 : y + KH * 0.64;
        var lb = H.formel(ctx, label, x + 3 + b / 2 - (opt.ukendt ? 6 : 0), ly, px, tf, "center", "700");
        if (opt.ukendt) H.tekst(ctx, "?", x + 3 + b / 2 + lb / 2 + 2, ly - px * 0.34, Math.round(px * 0.8), "#b7791f", "center", "800");
        /* Taenderne: ét plus eller minus pr. enhed, ind mod lynlaasen */
        var ty = kat ? y + KH - 15 : y + 15;
        if (opt.ukendt) H.tekst(ctx, "?", x + 3 + b / 2, ty, 22, "#b7791f", "center", "800");
        for (var i = 0; i < Math.round(n); i++) {
            var tx = x + (i + 0.5) * (b + 6) / Math.round(n);
            if (opt.ukendt) continue;
            if (opt.tand && opt.tand[i]) {
                ctx.fillStyle = "rgba(242, 197, 61, 0.55)";
                ctx.beginPath();
                ctx.arc(tx, ty, 13, 0, Math.PI * 2);
                ctx.fill();
            }
            H.tekst(ctx, kat ? "+" : "−", tx, ty + (kat ? 0 : -1), 24, tk, "center", "700");
        }
        ctx.restore();
    };

    /* ----- Kuglerne i luppen (R22: én blank kugle pr. ion med formlen inde i) -------------- */
    var KUGLE = { kat: ["#ff9f92", "#c23a2d"], an: ["#93d2ff", "#1c68a6"] };
    H.kugle = function (ctx, ion, x, y, r, opt) {
        opt = opt || {};
        var f = KUGLE[ion.q > 0 ? "kat" : "an"];
        ctx.save();
        ctx.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, f[0]);
        g.addColorStop(1, f[1]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (opt.lys) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x, y, r + 4, 0, Math.PI * 2);
            ctx.stroke();
        }
        /* Ladningen staar paa kuglen (Niels 5. dec. 2026: "forvirrende at der ikke er tegnet
           ioner på"), saa det ses, at det er ioner og ikke atomer */
        var t = NK.Ioner.ionTekst(ion), px = r * (ion.formel.length > 2 ? 0.66 : 0.86);
        px = Math.max(13.5, Math.min(px, 1.8 * r / Math.max(1, H.formelBredde(ctx, t, px, "700") / px)));
        H.formel(ctx, t, x, y + px * 0.02, px, "#ffffff", "center", "700");
        ctx.restore();
    };

    /* ----- Fotoudstyret i foto/ (19. dec. 2026, R27) ------------------------------------------
       Samme udstyr som i Koncentration. Prompter, originaler og vaerktoej:
       NK_Undervisning/animationsforslag/loeft-19-dec (ret_saltbygger.py). */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.skygge = function (ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); };
    H.klar = function (im) { return im && im.complete && im.naturalWidth > 0; };
    ["baegerglas", "pulverglas", "spatel", "varmeplade", "saltbunke", "glasstav"].forEach(H.bil);

    /* Saltbunken i en farve (multiply paa et lille laerred), gemt pr. farve */
    var TONET = {};
    H.bunke = function (farve) {
        var im = H.bil("saltbunke");
        if (!H.klar(im)) return null;
        if (!farve) return im;
        if (TONET[farve]) return TONET[farve];
        var c = document.createElement("canvas");
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        var x = c.getContext("2d");
        x.drawImage(im, 0, 0);
        x.globalCompositeOperation = "multiply";
        x.fillStyle = farve;
        x.fillRect(0, 0, c.width, c.height);
        x.globalCompositeOperation = "destination-in";
        x.drawImage(im, 0, 0);
        TONET[farve] = c;
        return c;
    };

    /* ----- Krukken: pulverglasset med salt og en etiket ----------------------------------
       Maal i broekdele af fotoet (400 x 526). Etiketten tegnes her. */
    H.KRUKKE = { ind0: 0.0574, ind1: 0.9426, top: 0.309, bund: 0.904, fod: 0.982, e0x: 0.04, e1x: 0.96, e0y: 0.42, e1y: 0.775, hb: 1.314 };
    /* Krukken staar paa bunden af kassen k og beholder fotoets form */
    H.krukkeKasse = function (k) {
        var b = Math.min(k.b, k.h / H.KRUKKE.hb / H.KRUKKE.fod), h = b * H.KRUKKE.hb;
        return { x: k.x + (k.b - b) / 2, y: k.y + k.h - h * H.KRUKKE.fod, b: b, h: h };
    };
    H.etiketKasse = function (k) {
        var M = H.KRUKKE;
        k = H.krukkeKasse(k);
        return { x: k.x + k.b * M.e0x, y: k.y + k.h * M.e0y, b: k.b * (M.e1x - M.e0x), h: k.h * (M.e1y - M.e0y) };
    };
    /* k = { x, y, b, h }, salt: { farve } eller null (tom), fyld 0-1,
       etiket: { navn, formel } (null = "?" med gul ramme, "" = tom linje) */
    H.krukke = function (ctx, k, fyld, farve, etiket, opt) {
        opt = opt || {};
        var hel = k;
        k = H.krukkeKasse(k);
        var M = H.KRUKKE, im = H.bil("pulverglas");
        H.skygge(ctx, k.x + k.b / 2, k.y + k.h * M.fod - 1, k.b);
        var ix = k.x + k.b * M.ind0, ib = k.b * (M.ind1 - M.ind0), iy = k.y + k.h * M.top, ibund = k.y + k.h * M.bund;
        ctx.save();
        ctx.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
        if (fyld > 0) {
            /* Saltet: bunken stort og beskaaret, saa krukken ser fyldt ud med en let hvaelvet top */
            var bu = H.bunke(farve), lvl = ibund - (ibund - iy) * fyld;
            ctx.save();
            rundt(ctx, ix + 2, iy, ib - 4, ibund - iy, 10);
            ctx.clip();
            ctx.fillStyle = farve || "#eef0f2";
            ctx.globalAlpha *= 0.92;
            ctx.fillRect(ix, lvl + 14, ib, ibund - lvl);
            ctx.globalAlpha /= 0.92;
            if (bu) {
                var bb = ib * 1.5, bh = bb * bu.height / bu.width;
                ctx.drawImage(bu, ix + ib / 2 - bb / 2, lvl - 4, bb, bh);
                ctx.drawImage(bu, ix + ib / 2 - bb / 2, lvl + bh * 0.45, bb, bh);
            }
            ctx.restore();
        }
        if (H.klar(im)) ctx.drawImage(im, k.x, k.y, k.b, k.h);
        else {
            ctx.strokeStyle = "rgba(220, 235, 245, 0.7)";
            ctx.lineWidth = 3;
            rundt(ctx, ix, iy, ib, ibund - iy, 12);
            ctx.stroke();
            ctx.fillStyle = "#9aa0a8";
            ctx.fillRect(k.x + k.b * 0.1, k.y, k.b * 0.8, k.h * 0.22);
        }
        if (etiket) {
            var e = H.etiketKasse(hel), ru = Math.max(2, k.b * 0.025);
            ctx.fillStyle = "#f7f4ea";
            rundt(ctx, e.x, e.y, e.b, e.h, ru);
            ctx.fill();
            var midt = e.x + e.b / 2, enLinje = etiket.navn === "", fy = enLinje ? e.y + e.h / 2 + 1 : e.y + e.h * 0.36;
            if (etiket.formel === null) {
                if (etiket.spmF) H.spm(ctx, midt - 44, fy - 19, 88, 38, 24);
                else H.tekst(ctx, "?", midt, fy, 26, "#9a937f", "center", "700");
            } else if (etiket.formel) {
                var px = Math.min(28, e.h * 0.42);
                while (px > 10 && H.formelBredde(ctx, etiket.formel, px, "700") > e.b - 10) px -= 1;
                H.formel(ctx, etiket.formel, midt, fy, px, F.TEKST, "center", "700");
            }
            var ny = e.y + e.h * 0.76;
            if (etiket.navn === null) {
                if (etiket.spmN) H.spm(ctx, e.x + 8, ny - 15, e.b - 16, 30, 18);
                else H.tekst(ctx, "?", midt, ny, 18, "#9a937f", "center", "700");
            } else if (etiket.navn) {
                var np = 15;
                while (np > 10 && H.bredde(ctx, etiket.navn, np, "500") > e.b - 10) np -= 0.5;
                H.tekst(ctx, etiket.navn, midt, ny, np, "#3d3a32", "center", "500");
            }
            /* Papiret foelger krukkens runding */
            var pg = ctx.createLinearGradient(e.x, 0, e.x + e.b, 0);
            pg.addColorStop(0, "rgba(40, 46, 60, 0.42)");
            pg.addColorStop(0.1, "rgba(40, 46, 60, 0.08)");
            pg.addColorStop(0.3, "rgba(40, 46, 60, 0)");
            pg.addColorStop(0.72, "rgba(40, 46, 60, 0.03)");
            pg.addColorStop(0.9, "rgba(40, 46, 60, 0.14)");
            pg.addColorStop(1, "rgba(40, 46, 60, 0.46)");
            ctx.fillStyle = pg;
            rundt(ctx, e.x, e.y, e.b, e.h, ru);
            ctx.fill();
        }
        ctx.restore();
    };

    /* Et lille skilt paa scenens vaeg: "går lige op" og lignende */
    H.skilt = function (ctx, t, x, y, px, slags) {
        var bg = F.PAPIR, fg = F.TEKST, kant = F.PAPIR_K;
        if (slags === "ok") { bg = F.GROEN_L; fg = F.GROEN; kant = F.GROEN; }
        if (slags === "kat") { bg = F.KAT; fg = F.KAT_T; kant = F.KAT_K; }
        if (slags === "an") { bg = F.AN; fg = F.AN_T; kant = F.AN_K; }
        if (slags === "spm") { bg = F.GUL_L; fg = F.GUL_M; kant = "#e0a91a"; }
        ctx.save();
        ctx.font = font(px, "600");
        var b = Math.max(px * 2.2, H.formelBredde(ctx, t, px, "600") + px * 1.1), h = px * 1.8;
        ctx.fillStyle = bg;
        rundt(ctx, x - b / 2, y - h / 2, b, h, 8);
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.lineWidth = slags === "spm" ? 3 : 1.8;
        ctx.stroke();
        H.formel(ctx, t, x, y + 1, px, fg, "center", "600");
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* Bevaegelse fra a til b paa tiden t (0-1), blod start og stop */
    H.ease = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

    /* Et fast "tilfaeldigt" tal ud fra et froe, saa scenen er ens hver gang (selvtesten) */
    H.froe = function (s) {
        var x = s >>> 0;
        return function () {
            x = (x + 0x6D2B79F5) >>> 0;
            var t = x;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    };
}());
