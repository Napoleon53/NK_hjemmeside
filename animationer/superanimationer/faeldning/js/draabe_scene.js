/* =====================================================================
   draabe_scene.js - bordet set skraat oppefra, tegnet paa et fast tegnebord

   Alt tegnes paa et fast tegnebord, som skaleres og centreres i laerredet.
   Draabeflaskerne, folien, draaberne, bundfaldet, luppen og papiret er
   fotos (foto/). Koden skriver paa etiketterne og folien, farver bundfaldet
   og tegner stregerne i skemaet. Tilstanden ligger i draabe_forsoeg.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NKD, D = NK.Data, Foto = NK.Foto, S = NK.Scene = {};

    S.FOTOS = ["xflaske", "folie", "folie_hoej", "draabe_klar", "draabe_bund", "lup", "papir"];

    /* ----- To opstillinger --------------------------------------------------
       bred: flaskerne til venstre for folien (brede skaerme)
       smal: flaskerne i en raekke bag folien
       flasker: [spidsens x, bunden]. Draabeflaskens spids er ankerpunktet. */
    var OPSTILLING = {
        bred: {
            B: 1300, H: 500, bord: 96, folie: "folie_hoej", flaske: { B: 64, H: 178 },
            flasker: [[78, 226], [162, 226], [246, 226], [50, 452], [134, 452], [218, 452], [302, 452], [1172, 190], [1254, 190]],
            lomme: [350, 10, 770, 480], skema: [396, 1108, 24, 474, 124, 42], lup: [1213, 244], papir: [1213, 446]
        },
        smal: {
            B: 1000, H: 580, bord: 84, folie: "folie", flaske: { B: 54, H: 150 },
            flasker: [[52, 164], [134, 164], [216, 164], [330, 164], [412, 164], [494, 164], [576, 164], [738, 164], [832, 164]],
            lomme: [12, 178, 796, 398], skema: [56, 796, 192, 562, 122, 38], lup: [906, 268], papir: [906, 508]
        }
    };
    S.opstil = function (navn) {
        if (S.navn === navn) return false;
        var O = OPSTILLING[navn], K = O.skema;
        S.navn = navn;
        S.BREDDE = O.B; S.HOEJDE = O.H; S.BORD = O.bord; S.FOLIE = O.folie;
        S.FLASKE = { B: O.flaske.B, H: O.flaske.H, ETIKET: O.flaske.H * 0.69 };
        S.PLADSER = O.flasker;
        S.LOMME = { x: O.lomme[0], y: O.lomme[1], b: O.lomme[2], h: O.lomme[3] };
        S.SKEMA = { x0: K[0], x1: K[1], y0: K[2], y1: K[3], hovedB: K[4], hovedH: K[5] };
        S.SKEMA.cellB = (K[1] - K[0] - K[4]) / D.SOEJLER.length;
        S.SKEMA.cellH = (K[3] - K[2] - K[5]) / D.RAEKKER.length;
        /* I det frie forsøg er de to nederste rækker hvide, saa sorte bundfald kan ses */
        S.SKEMA.lysY = K[2] + K[5] + 2 * S.SKEMA.cellH;
        S.LUP_HVILE = { x: O.lup[0], y: O.lup[1], vinkel: Math.PI / 4 };
        S.PAPIR = { B: 128, H: 104, x: O.papir[0], y: O.papir[1] };
        return true;
    };
    S.hjem = function (i) { return { x: S.PLADSER[i][0], y: S.PLADSER[i][1] - S.FLASKE.H }; };

    /* cx, cy er draabens plads; teksten staar under den */
    S.felt = function (nr) {
        var f = D.FELTER[nr], K = S.SKEMA, x = K.x0 + K.hovedB + f.c * K.cellB, y = K.y0 + K.hovedH + f.r * K.cellH;
        return { x: x, y: y, b: K.cellB, h: K.cellH, cx: x + K.cellB / 2, cy: y + K.cellH / 2 - 10 };
    };
    S.feltVed = function (p) {
        var K = S.SKEMA, c = Math.floor((p.x - K.x0 - K.hovedB) / K.cellB), r = Math.floor((p.y - K.y0 - K.hovedH) / K.cellH);
        return c < 0 || r < 0 || c >= D.SOEJLER.length || r >= D.RAEKKER.length ? -1 : r * D.SOEJLER.length + c;
    };
    S.hvidtFelt = function (nr) { return D.FELTER[nr].r >= 2; };

    /* Flasken holdes saa hoejt over feltet, at draaben kan ses falde. */
    S.OVER_FELT = 48;

    /* ----- Luppen: linsens midte er ankerpunktet ------------------------ */
    S.LUP = { B: 150, MX: 0.331, MY: 0.334, R: 0.291 * 150, FORSTOER: 1.7, SKAFT: 140 };

    /* Luppens cirkel har sit eget laerred i panelet */
    S.ZOOM = { x: 150, y: 142, r: 137, B: 300, H: 284 };

    S.opstil("bred");
    S.skala = function (b, h) {
        var s = Math.min(b / S.BREDDE, h / S.HOEJDE);
        return { s: s, dx: (b - S.BREDDE * s) / 2, dy: (h - S.HOEJDE * s) / 2 };
    };

    /* ================================================================
       FOLIEN MED SKEMAET
       fremhaev: { felt, markoer, soejle, raekke }, side: "skema" | "frit"
       ================================================================ */
    S.tegnLomme = function (ctx, fremhaev, side) {
        var L = S.LOMME, K = S.SKEMA, frit = side === "frit";
        if (Foto.klar(S.FOLIE)) Foto.tegn(ctx, S.FOLIE, L.x, L.y, L.b, L.h);
        else { ctx.fillStyle = "#1d1e20"; ctx.fillRect(L.x, L.y, L.b, L.h); }
        if (frit) { ctx.fillStyle = "#e6e9ec"; ctx.fillRect(K.x0, K.lysY, K.x1 - K.x0, K.y1 - K.lysY); }

        if (!frit) {
            ctx.fillStyle = "rgba(242, 197, 61, 0.13)";
            if (fremhaev.soejle >= 0) ctx.fillRect(K.x0 + K.hovedB + fremhaev.soejle * K.cellB, K.y0, K.cellB, K.y1 - K.y0);
            if (fremhaev.raekke >= 0) ctx.fillRect(K.x0, K.y0 + K.hovedH + fremhaev.raekke * K.cellH, K.x1 - K.x0, K.cellH);
        }
        streger(ctx, "rgba(232, 238, 244, 0.55)", K.y0 - 2, frit ? K.lysY : K.y1 + 2);
        if (frit) streger(ctx, "rgba(40, 46, 56, 0.5)", K.lysY, K.y1 + 2);

        D.SOEJLER.forEach(function (id, n) {
            var x = K.x0 + K.hovedB + (n + 0.5) * K.cellB;
            if (!frit) NK.tekst(ctx, D.opl(id).formel, x, K.y0 + K.hovedH / 2 + 1, { str: 21, vaegt: 700, farve: fremhaev.soejle === n ? "#ffe08a" : "#f3f6f9" });
            else if (n === 1) NK.tekst(ctx, "Frit forsøg", x, K.y0 + K.hovedH / 2 + 1, { str: 17, farve: "#c9d0d8" });
        });
        D.RAEKKER.forEach(function (id, n) {
            var y = K.y0 + K.hovedH + (n + 0.5) * K.cellH;
            NK.tekst(ctx, frit ? (n < 2 ? "Sort" : "Hvid") : D.opl(id).formel, K.x0 + K.hovedB / 2, y, {
                str: frit ? 17 : 21, vaegt: frit ? 600 : 700, farve: frit ? (n < 2 ? "#c9d0d8" : "#3b424d") : (fremhaev.raekke === n ? "#ffe08a" : "#f3f6f9")
            });
        });

        [fremhaev.felt, fremhaev.markoer].forEach(function (nr, n) {
            if (!(nr >= 0)) return;
            var f = S.felt(nr);
            ctx.strokeStyle = n === 0 ? "#f2c53d" : "#3d9ee0";
            ctx.lineWidth = 2.5;
            NK.rundtRekt(ctx, f.x + 4, f.y + 4, f.b - 8, f.h - 8, 7);
            ctx.stroke();
        });
    };

    function streger(ctx, farve, fraY, tilY) {
        var K = S.SKEMA, i, x, y;
        ctx.save();
        ctx.beginPath(); ctx.rect(K.x0 - 4, fraY, K.x1 - K.x0 + 8, tilY - fraY); ctx.clip();
        ctx.strokeStyle = farve; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.rect(K.x0, K.y0, K.x1 - K.x0, K.y1 - K.y0);
        for (i = 0; i < D.SOEJLER.length; i++) { x = K.x0 + K.hovedB + i * K.cellB; ctx.moveTo(x, K.y0); ctx.lineTo(x, K.y1); }
        for (i = 0; i < D.RAEKKER.length; i++) { y = K.y0 + K.hovedH + i * K.cellH; ctx.moveTo(K.x0, y); ctx.lineTo(K.x1, y); }
        ctx.stroke();
        ctx.restore();
    }

    /* Teksten nederst i et felt: hvad der mangler, eller formlen, naar den er fundet */
    S.tegnFeltTekst = function (ctx, nr, tekst, farve, kant) {
        var f = S.felt(nr);
        NK.tekst(ctx, tekst, f.cx, f.y + f.h - 13, { str: 17, farve: farve, kant: kant, maks: f.b - 12 });
    };

    /* ================================================================
       EN DRAABE PAA FOLIEN
       d: { x, y, r, vaeske (rgb), bundfald (info), grad 0-1, siden, froe, hvid }
       ================================================================ */
    S.tegnDraabe = function (ctx, d) {
        if (d.r <= 0.5) return;
        var x = d.x, y = d.y, r = d.r, i;
        ctx.save();
        /* Skyggen paa hvidt papir og det svage lys i vaesken paa sort */
        ctx.fillStyle = d.hvid ? "rgba(60, 70, 84, 0.28)" : "rgba(0, 0, 0, 0.4)";
        ctx.beginPath(); ctx.arc(x + 1.5, y + 2.5, r * 1.02, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r * 0.985, 0, Math.PI * 2);
        ctx.fillStyle = d.vaeske ? NK.rgba(d.vaeske, 0.55) : (d.hvid ? "rgba(214, 222, 230, 0.95)" : "rgba(176, 200, 224, 0.2)");
        ctx.fill();

        if (d.bundfald && d.grad > 0) {
            var im = Foto.farvet("draabe_bund", d.bundfald.farve), t = NK.blod(d.grad) * (d.bundfald.taethed ? 0.62 + 0.38 * d.bundfald.taethed : 1);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(d.froe);
            /* Kornene breder sig ud fra midten */
            var rb = r * (0.55 + 0.43 * NK.blod(d.grad));
            ctx.globalAlpha = t;
            if (im) ctx.drawImage(im, -rb, -rb, 2 * rb, 2 * rb);
            else { ctx.fillStyle = NK.rgba(d.bundfald.farve, 1); ctx.beginPath(); ctx.arc(0, 0, rb, 0, Math.PI * 2); ctx.fill(); }
            ctx.restore();
            if (d.bundfald.gas && d.siden < 9) {
                ctx.strokeStyle = "rgba(255, 245, 230, 0.9)"; ctx.lineWidth = 0.9;
                for (i = 0; i < 9; i++) {
                    var v = i * 2.4 + d.froe, a = r * (0.2 + 0.6 * ((i * 7) % 9) / 9), fase = (d.siden * (0.35 + 0.05 * (i % 4)) + i * 0.13) % 1;
                    ctx.globalAlpha = (1 - fase) * NK.klamp(3 - d.siden / 3, 0, 1);
                    ctx.beginPath(); ctx.arc(x + Math.cos(v) * a, y + Math.sin(v) * a, 1 + fase * 3, 0, Math.PI * 2); ctx.stroke();
                }
                ctx.globalAlpha = 1;
            }
        }
        Foto.tegn(ctx, "draabe_klar", x - r * 1.01, y - r * 1.01, r * 2.02, r * 2.02);
        if (d.hvid) { ctx.strokeStyle = "rgba(70, 82, 98, 0.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
    };

    S.tegnFaldendeDraabe = function (ctx, d) {
        var r = 6.5;
        ctx.save();
        ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fillStyle = d.vaeske ? NK.rgba(d.vaeske, 0.85) : "rgba(196, 216, 236, 0.5)"; ctx.fill();
        Foto.tegn(ctx, "draabe_klar", d.x - r, d.y - r, 2 * r, 2 * r);
        ctx.restore();
    };

    /* ================================================================
       DRAABEFLASKERNE
       fl: { x, y (spidsen), vinkel, klem (0-1), opl, fremhaev, ring }
       ================================================================ */
    /* Klik-boblen som paa fanen Ukendt salt */
    function boble(ctx, x, y, tekst) {
        ctx.fillStyle = "#f2c53d";
        NK.rundtRekt(ctx, x - 26, y - 34, 52, 26, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 7, y - 9); ctx.lineTo(x + 7, y - 9); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
        NK.tekst(ctx, tekst, x, y - 20, { str: 16, vaegt: 700, farve: "#1b1b21" });
    }
    S.tegnFlaske = function (ctx, fl) {
        var F = S.FLASKE, o = D.opl(fl.opl), b = F.B, h = F.H, vt = h * 0.42;
        if (fl.iStativ && NK.Fotorum) NK.Fotorum.skygge(ctx, fl.x, fl.y + h - 2, b * 1.25);
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.rotate(fl.vinkel);
        ctx.scale(1 - 0.08 * (fl.klem || 0), 1);
        /* Vaesken falder mod spidsen, naar flasken vendes */
        var t = (1 - Math.cos(fl.vinkel)) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-b * 0.465, NK.lerp(vt, h * 0.36, t), b * 0.93, NK.lerp(h * 0.96 - vt, h * 0.5, t));
        ctx.fillStyle = o.farve ? NK.rgba(o.farve, 0.62) : "rgba(170, 200, 226, 0.22)";
        ctx.fill();
        ctx.restore();
        if (Foto.klar("xflaske")) Foto.tegn(ctx, "xflaske", -b / 2, 0, b, h);
        else { ctx.fillStyle = "#dfe6ee"; ctx.fillRect(-b / 2, h * 0.3, b, h * 0.7); }
        ctx.restore();
        if (fl.ring) boble(ctx, fl.x, fl.y - 6, "Klik");
        if (fl.fremhaev || fl.ring) {
            ctx.strokeStyle = fl.ring ? "#f2c53d" : "rgba(255, 255, 255, 0.8)"; ctx.lineWidth = 2.5;
            NK.rundtRekt(ctx, fl.x - b / 2 - 5, fl.y - 4, b + 10, h + 9, 9); ctx.stroke();
        }
        /* Formlen staar altid lige, ogsaa naar flasken er vendt */
        var x = fl.x - Math.sin(fl.vinkel) * F.ETIKET, y = fl.y + Math.cos(fl.vinkel) * F.ETIKET;
        if (Math.abs(Math.sin(fl.vinkel)) < 0.5) NK.tekst(ctx, o.formel, x, y, { str: 18, vaegt: 700, farve: "#1d222a", maks: b - 3 });
    };

    /* ================================================================
       LUPPEN OG PAPIRET
       ================================================================ */
    /* lup: { x, y, vinkel, over, fremhaev }. indhold(ctx) tegner det under linsen. */
    S.tegnLup = function (ctx, lup, indhold) {
        var L = S.LUP;
        if (indhold && lup.over) {
            ctx.save();
            ctx.beginPath(); ctx.arc(lup.x, lup.y, L.R, 0, Math.PI * 2); ctx.clip();
            ctx.translate(lup.x, lup.y); ctx.scale(L.FORSTOER, L.FORSTOER); ctx.translate(-lup.x, -lup.y);
            indhold(ctx);
            ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = lup.fremhaev ? "rgba(242, 197, 61, 0.95)" : "rgba(0, 0, 0, 0.6)";
        ctx.shadowBlur = lup.fremhaev ? 20 : 10; ctx.shadowOffsetY = lup.fremhaev ? 0 : 6;
        ctx.translate(lup.x, lup.y);
        ctx.rotate(lup.vinkel || 0);
        Foto.tegn(ctx, "lup", -L.B * L.MX, -L.B * L.MY, L.B, L.B);
        ctx.restore();
    };

    S.tegnPapir = function (ctx, p, str) {
        var b = S.PAPIR.B * (str || 0.72), h = S.PAPIR.H * (str || 0.72);
        ctx.save();
        ctx.globalAlpha = NK.klamp(p.alfa, 0, 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.vinkel);
        ctx.shadowColor = "rgba(0, 0, 0, 0.55)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
        Foto.tegn(ctx, "papir", -b / 2, -h / 2, b, h);
        ctx.restore();
    };

    /* ================================================================
       LUPPENS CIRKEL I PANELET. mikro: NK.Mikro eller null
       ================================================================ */
    S.tegnZoom = function (ctx, mikro, vaeske) {
        var Z = S.ZOOM, v = vaeske || [70, 120, 170];
        ctx.save();
        ctx.beginPath(); ctx.arc(Z.x, Z.y, Z.r, 0, Math.PI * 2);
        if (!mikro) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.04)"; ctx.fill();
            ctx.strokeStyle = "#5a5a68"; ctx.lineWidth = 2; ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, "Træk luppen hen", Z.x, Z.y - 12, { str: 16, farve: "#c8ced6" });
            NK.tekst(ctx, "over en dråbe", Z.x, Z.y + 12, { str: 16, farve: "#c8ced6" });
            return;
        }
        var g = ctx.createRadialGradient(Z.x - 40, Z.y - 50, 20, Z.x, Z.y, Z.r);
        g.addColorStop(0, NK.rgba([v[0] * 0.5 + 20, v[1] * 0.5 + 30, v[2] * 0.5 + 45], 1));
        g.addColorStop(1, NK.rgba([v[0] * 0.18 + 10, v[1] * 0.18 + 16, v[2] * 0.18 + 28], 1));
        ctx.fillStyle = g; ctx.fill(); ctx.clip();
        mikro.tegn(ctx);
        ctx.restore();
        ctx.strokeStyle = "#b9c1ca"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(Z.x, Z.y, Z.r + 1, 0, Math.PI * 2); ctx.stroke();
    };
}());
