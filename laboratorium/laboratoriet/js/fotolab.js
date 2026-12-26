/* =====================================================================
   fotolab.js - resten af laboratoriet som fotografier

   Indlaeses efter fotoudstyr.js af de forsoeg, der bruger mere end
   titrerudstyret: glas, stativer, varmeplade, stinkskab, trykflasker,
   lampe, morter osv. Som i fotoudstyr.js skiftes kun tegningerne ud.
   Hvert foto ligger i typens egne maal, saa rumfang, inddeling, traefning
   og fysik er de samme. Fotoerne laves af
   NK_Undervisning/animationsforslag/lab-foto-otte/vaerktoej/byg.py.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, T = NK.Tegning, TYPER = NK.Udstyr.TYPER;
    var F = "'Segoe UI', sans-serif";

    function foto(navn, b, h) { NK.Sprites.tilfoej("foto_" + navn, { fil: "foto/" + navn + ".webp", b: b, h: h }); return "foto_" + navn; }
    function tegn(ctx, navn, x, y, b, h) { NK.Sprites.tegn(ctx, "foto_" + navn, x, y, b, h); }
    function billede(navn) { return NK.Sprites.billede ? NK.Sprites.billede("foto_" + navn) : null; }
    function skift(type, navn, opt) {
        var t = TYPER[type], n;
        t.sprite = foto(navn, t.b, t.h);
        t.omrids = null;
        t.fil = null;      /* en kopi af typen skal ikke hente den gamle tegning igen */
        t.foto = true;
        for (n in opt || {}) t[n] = opt[n];
    }
    skift("reagensglas", "reagensglas");
    skift("baegerStor", "baegerstor");
    skift("bad", "baegerstor");
    skift("maaleglas", "maaleglas100");
    skift("stativ", "stativ8");
    skift("stativ2", "stativ2");
    skift("varmeplade", "varmeplade");
    skift("vandhane", "vandhane", { ror: 42 });
    skift("kumme", "kumme");
    skift("lampe", "lampe");
    skift("folie", "alurulle");
    skift("trykflaske", "trykflaskeh", { udgang: { x: 88, y: 19 }, manometer: { x: 24, y: 34, r: 14 }, papir: { x: 33, y: 165, b: 54, h: 79 } });
    skift("kar", "kar");
    skift("filterstativ", "filterstativ");
    skift("tragt", "tragt");
    skift("morter", "morter");
    skift("pistil", "pistil");
    skift("petriskaal", "petriskaal");
    skift("pose", "pose");
    skift("draabeflaskeKlar", "draabeflaskeklar", { etiket: { x: 6.4, y: 69.4, b: 33.2, h: 27 } });
    skift("lup", "lup");
    skift("braender", "braender");
    TYPER.flaske.etiket = { x: 7, y: 57, b: 28, h: 22 };
    TYPER.gasglas.sprite = TYPER.maaleglas.sprite;
    TYPER.gasglas.foto = true;
    foto("trykflaskeo", 120, 336); foto("stationsur", 64, 64); foto("stativ7", 320, 100); foto("stinkskab", 1024, 1024); foto("bordoven", 1536, 749);
    foto("phpen", 16, 100); foto("termometer", 14, 120); foto("glasstav", 8, 190); foto("folietekstur", 420, 420); foto("lomme", 900, 372);
    foto("is1", 16, 16); foto("is2", 16, 16); foto("is3", 16, 16);

    /* Det, laereren og braenderen henter under deres egne navne */
    [["trefod", 70, 100], ["haand", 96, 84], ["kost", 130, 56], ["fejeblad", 120, 54], ["spray", 32, 70], ["brandtaeppe", 150, 100], ["kaffekop", 42, 40]].forEach(function (s) {
        NK.Sprites.tilfoej(s[0], { fil: "foto/" + s[0] + ".webp", b: s[1], h: s[2] });
    });

    function rekt(ctx, x, y, b, h, r) { NK.rundtRekt(ctx, x, y, b, h, r); }
    function staal(ctx, x0, y0, x1, y1) {
        var g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, "#7f868d"); g.addColorStop(0.35, "#e6e9ec"); g.addColorStop(0.6, "#a4abb2"); g.addColorStop(1, "#555c63");
        return g;
    }

    /* ----- Vaeggen, hylderne og bordet ovenfra -------------------------- */
    var vaeg = T.tegnBaggrund;
    /* En kort hylde faar enderne af fotoet, saa knaegtene ikke klemmes */
    function hylde(ctx, H) {
        var im = billede("hylde"), b = H.x1 - H.x0;
        if (!im) { tegn(ctx, "hylde", H.x0, H.y - 1, b, 38); return; }
        var k = im.width / 396, fuld = Math.min(b / 2, 198), kh = im.height / 38;
        if (b < 130) {
            /* Til en kop: et stykke af pladen og én knaegt midt under den */
            ctx.drawImage(im, 150 * k, 0, b * k, 9.4 * kh, H.x0, H.y - 1, b, 9.4);
            ctx.drawImage(im, 18 * k, 9 * kh, 22 * k, 29 * kh, H.x0 + b / 2 - 11, H.y + 7.6, 22, 29);
            return;
        }
        ctx.drawImage(im, 0, 0, fuld * k, im.height, H.x0, H.y - 1, fuld, 38);
        if (b > 396) ctx.drawImage(im, 197 * k, 0, 2 * k, im.height, H.x0 + fuld - 0.3, H.y - 1, b - 396 + 0.6, 38);
        ctx.drawImage(im, im.width - fuld * k, 0, fuld * k, im.height, H.x1 - fuld, H.y - 1, fuld, 38);
    }
    T.tegnBaggrund = function (ctx, v) {
        var S = NK.Scene, liste = S.HYLDER || (S.HYLDE ? [S.HYLDE] : []), gemt = S.HYLDER;
        if (S.PLAN === "ovenfra") { T.tegnBordOvenfra(ctx); return; }
        S.HYLDER = [];
        vaeg(ctx, v);
        S.HYLDER = gemt;
        liste.forEach(function (H) { hylde(ctx, H); });
        if (v && v.plakat) T.tegnPlakat(ctx, v.plakat);
    };
    T.tegnBordOvenfra = function (ctx) {
        var S = NK.Scene, m = ctx.getTransform(), c = ctx.canvas, im = billede("bordoven");
        var x0 = Math.min(-2, -m.e / m.a - 2), x1 = Math.max(S.BREDDE + 2, (c.width - m.e) / m.a + 2);
        var y0 = Math.min(-2, -m.f / m.d - 2);
        ctx.fillStyle = "#101217";
        ctx.fillRect(-2000, S.HOEJDE, S.BREDDE + 4000, 4000);
        if (im) ctx.drawImage(im, x0, y0, x1 - x0, S.HOEJDE - y0);
        else { ctx.fillStyle = "#1c1f26"; ctx.fillRect(x0, y0, x1 - x0, S.HOEJDE - y0); }
        /* Lidt lys, saa flasker og papir faar noget at staa paa */
        ctx.fillStyle = "rgba(120, 140, 165, 0.10)";
        ctx.fillRect(x0, y0, x1 - x0, S.HOEJDE - y0);
        ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
        ctx.fillRect(x0, S.HOEJDE - 2, x1 - x0, 2);
    };

    /* ----- Vaeguret ------------------------------------------------------ */
    T.tegnUr = function (ctx, u, minutter, over) {
        var min = minutter % 60, tim = (minutter / 60) % 12;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath(); ctx.arc(u.x + 2.5, u.y + 3.5, u.r + 1, 0, Math.PI * 2); ctx.fill();
        tegn(ctx, "stationsur", u.x - u.r - 1.5, u.y - u.r - 1.5, 2 * u.r + 3, 2 * u.r + 3);
        if (over) { ctx.strokeStyle = "#f2c53d"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(u.x, u.y, u.r + 1.5, 0, Math.PI * 2); ctx.stroke(); }
        [[tim / 12, 0.5, 2.8], [min / 60, 0.76, 2]].forEach(function (z) {
            var a = z[0] * Math.PI * 2, s = Math.sin(a), k = -Math.cos(a);
            ctx.strokeStyle = "#16181b"; ctx.lineWidth = z[2]; ctx.lineCap = "butt";
            ctx.beginPath();
            ctx.moveTo(u.x - s * u.r * 0.14, u.y - k * u.r * 0.14);
            ctx.lineTo(u.x + s * u.r * z[1], u.y + k * u.r * z[1]);
            ctx.stroke();
        });
        NK.kugle(ctx, u.x, u.y, 2.1, "#d6493c", "#9c231a");
        ctx.restore();
    };

    /* ----- Stinkskabet ---------------------------------------------------- */
    /* Fotoets dele: kassen foroven, stolperne og bagvaeggen */
    var FS = { kasse: 146, lys: 166, vs: 30, hs: 995, h: 1024 };
    T.tegnStinkskabBag = function (ctx, sk, tid, hover) {
        var S = NK.Scene, BORD = S.BORD, x0 = sk.x0, x1 = sk.x1, b = x1 - x0, top = sk.top === undefined ? 92 : sk.top;
        var im = billede("stinkskab");
        ctx.save();
        if (!im) { ctx.fillStyle = "#4a4d50"; ctx.fillRect(x0 - 12, top - 50, b + 24, BORD - top + 50); }
        else {
            /* Bagvaeggen, lyset under kassen, kassen og de to stolper */
            ctx.drawImage(im, FS.vs + 2, FS.lys, FS.hs - FS.vs - 4, FS.h - FS.lys, x0, top + 5, b, BORD - top - 5);
            ctx.drawImage(im, FS.vs + 2, FS.kasse, FS.hs - FS.vs - 4, FS.lys - FS.kasse, x0, top - 2, b, 7.5);
            ctx.drawImage(im, 4, 0, 1016, FS.kasse, x0 - 12, top - 50, b + 24, 48.5);
            ctx.drawImage(im, 3, FS.lys, FS.vs - 6, FS.h - FS.lys, x0 - 12, top - 2, 12, BORD - top + 2);
            ctx.drawImage(im, FS.hs + 3, FS.lys, 1024 - FS.hs - 6, FS.h - FS.lys, x1, top - 2, 12, BORD - top + 2);
            /* Dybden: skygge i siderne og ned mod pladen */
            [[x0, 1], [x1, -1]].forEach(function (s) {
                var g = ctx.createLinearGradient(s[0], 0, s[0] + s[1] * 26, 0);
                g.addColorStop(0, "rgba(0, 0, 0, 0.42)"); g.addColorStop(1, "rgba(0, 0, 0, 0)");
                ctx.fillStyle = g;
                ctx.fillRect(Math.min(s[0], s[0] + s[1] * 26), top, 26, BORD - top);
            });
            var gb = ctx.createLinearGradient(0, top + 60, 0, BORD);
            gb.addColorStop(0, "rgba(10, 13, 18, 0.12)"); gb.addColorStop(1, "rgba(10, 13, 18, 0.5)");
            ctx.fillStyle = gb;
            ctx.fillRect(x0, top + 5, b, BORD - top - 5);
        }
        /* Ventilatoren bag sit gitter drejer, naar skabet suger */
        var vx = x0 + b / 2, vy = top - 26, k, v;
        ctx.fillStyle = "#17191c";
        ctx.beginPath(); ctx.arc(vx, vy, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#6d747b";
        for (k = 0; k < 5; k++) {
            v = tid * (sk.taendt === false ? 0 : 5) + k * Math.PI * 0.4;
            ctx.beginPath(); ctx.moveTo(vx, vy);
            ctx.arc(vx, vy, 13.5, v, v + 0.62);
            ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = "rgba(205, 211, 217, 0.85)"; ctx.lineWidth = 0.8;
        [5.5, 10.5].forEach(function (r) { ctx.beginPath(); ctx.arc(vx, vy, r, 0, Math.PI * 2); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(vx - 16, vy); ctx.lineTo(vx + 16, vy); ctx.moveTo(vx, vy - 16); ctx.lineTo(vx, vy + 16); ctx.stroke();
        ctx.strokeStyle = "#dfe3e7"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(vx, vy, 16, 0, Math.PI * 2); ctx.stroke();
        NK.tekst(ctx, "STINKSKAB", x0 + 18, top - 26, { font: "700 12px " + F, linje: "middle", farve: "#343a41" });
        /* Flaskehylden i skabet er en staalplade */
        (S.HYLDER || []).forEach(function (H) {
            if (H.x0 < x0 || H.x1 > x1) return;
            var hb = H.x1 - H.x0, g = ctx.createLinearGradient(0, H.y, 0, H.y + 7);
            g.addColorStop(0, "#e3e6e9"); g.addColorStop(0.25, "#b4bac0"); g.addColorStop(1, "#6b727a");
            ctx.fillStyle = "rgba(0, 0, 0, 0.35)"; ctx.fillRect(H.x0 + 3, H.y + 7, hb - 2, 7);
            ctx.fillStyle = "#585f66";
            [H.x0 + 14, H.x1 - 20].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, H.y + 6); ctx.lineTo(x + 6, H.y + 6); ctx.lineTo(x + 6, H.y + 18); ctx.lineTo(x + 3, H.y + 20); ctx.closePath(); ctx.fill(); });
            ctx.fillStyle = g; ctx.fillRect(H.x0, H.y, hb, 7);
        });
        ctx.restore();
        if (sk.kontakt) T.tegnUdsugningKontakt(ctx, sk, hover);
    };
    T.tegnStinkskabFor = function (ctx, sk) {
        var BORD = NK.Scene.BORD, x0 = sk.x0, x1 = sk.x1, b = x1 - x0, top = sk.top === undefined ? 92 : sk.top;
        var bund = BORD - (sk.aabning === undefined ? 150 : sk.aabning);
        if (sk.rude === false || bund <= top + 10) return;
        ctx.save();
        ctx.beginPath(); ctx.rect(x0, top + 5, b, bund - top); ctx.clip();
        ctx.fillStyle = "rgba(205, 226, 240, 0.05)";
        ctx.fillRect(x0, top + 5, b, bund - top);
        /* To skraa spejlinger i ruden */
        [[0.10, 0.10, 0.10], [0.25, 0.035, 0.07]].forEach(function (s) {
            var g = ctx.createLinearGradient(0, top, 0, bund), h = bund - top, x = x0 + b * s[0], w = b * s[1];
            g.addColorStop(0, "rgba(255, 255, 255, " + s[2] + ")"); g.addColorStop(1, "rgba(255, 255, 255, 0.01)");
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(x + h * 0.6, top); ctx.lineTo(x + h * 0.6 + w, top); ctx.lineTo(x + w, bund); ctx.lineTo(x, bund); ctx.fill();
        });
        ctx.restore();
        ctx.save();
        /* Rudens underkant i staal med et greb */
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)"; ctx.fillRect(x0, bund + 5, b, 5);
        ctx.fillStyle = staal(ctx, 0, bund - 4, 0, bund + 6); ctx.fillRect(x0, bund - 4, b, 10);
        ctx.fillStyle = "#24282d"; rekt(ctx, x0 + b / 2 - 40, bund + 5, 80, 5.5, 2.5); ctx.fill();
        ctx.restore();
    };

    /* ----- Varmepladen ----------------------------------------------------- */
    T.tegnVarmeplade = function (ctx, gg, tid) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y;
        T.skygge(ctx, x + t.b / 2, t.b / 2, 0.35, y + t.h - 3);
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        function viser(kx, til) {
            var v = -Math.PI / 2 + (til ? 1.5 : -1.5), s = Math.sin(v), c = Math.cos(v);
            ctx.strokeStyle = "#f2f5f7"; ctx.lineWidth = 1.9; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(kx + c * 4, y + 43 + s * 4); ctx.lineTo(kx + c * 10, y + 43 + s * 10); ctx.stroke();
        }
        function lampe(lx, til, lys, moerk, skaer) {
            if (til) NK.skaer(ctx, lx, y + 32, 10, skaer, 0.75);
            NK.kugle(ctx, lx, y + 32, 2, til ? lys : "#565c63", til ? moerk : "#25292d");
        }
        ctx.save();
        viser(x + 52.5, gg.taendt);
        lampe(x + 74, gg.taendt, "#ffc2b8", "#e23a28", "rgba(255, 90, 60, 0.9)");
        if (gg.kan.omroerer) {
            viser(x + 122.6, gg.omroerer);
            lampe(x + 144, gg.omroerer, "#c9e5ff", "#2f86dc", "rgba(90, 170, 255, 0.9)");
        }
        var gl = gg.taendt ? NK.klamp((gg.T - 20) / 200, 0, 1) : 0;
        if (gl > 0.02) {
            ctx.globalAlpha = gl * 0.6;
            ctx.fillStyle = "#ff5a3c";
            ctx.fillRect(x + 12, y + t.plade.y + 0.6, 153, 2.2);
        }
        ctx.restore();
    };

    /* ----- Lampen ------------------------------------------------------------ */
    T.tegnLampe = function (ctx, gg) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, lx = x + t.lampe.x, ly = y + t.lampe.y;
        T.skygge(ctx, x + 158, 58, 0.35, y + t.h - 5);
        if (gg.taendt) {
            var bund = y + t.h - 6, vid = 30 + (bund - ly) * 0.36, g = ctx.createLinearGradient(0, ly, 0, bund);
            g.addColorStop(0, "rgba(255, 244, 205, 0.46)"); g.addColorStop(0.55, "rgba(255, 240, 190, 0.17)"); g.addColorStop(1, "rgba(255, 236, 175, 0.02)");
            ctx.save();
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(lx - 38, ly - 1); ctx.lineTo(lx + 38, ly - 1); ctx.lineTo(lx + vid, bund); ctx.lineTo(lx - vid, bund); ctx.fill();
            ctx.restore();
        }
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        if (gg.taendt) {
            NK.skaer(ctx, lx, ly, 46, "rgba(255, 242, 196, 0.55)", 0.85);
            ctx.fillStyle = "rgba(255, 246, 214, 0.92)";
            ctx.beginPath(); ctx.ellipse(lx, ly - 1, 39, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        }
        /* Vippen paa foden */
        var kx = x + t.knap.x, ky = y + t.knap.y - 3;
        ctx.fillStyle = "#0b0c0e"; rekt(ctx, kx - 8, ky - 4, 16, 8, 2); ctx.fill();
        ctx.fillStyle = gg.taendt ? "#e8b13a" : "#5a6067"; rekt(ctx, gg.taendt ? kx : kx - 7, ky - 3, 7, 6, 1.4); ctx.fill();
        if (gg.taendt) NK.skaer(ctx, kx + 3.5, ky, 8, "rgba(255, 210, 110, 0.8)", 0.6);
    };

    /* ----- Alufolien om et glas ------------------------------------------------ */
    T.tegnFolie = function (ctx, gg) {
        var t = gg.type, k = t.skala || 1, d = NK.klamp(gg.folieVis, 0, 1), im = billede("folietekstur");
        if (d <= 0.001) return;
        var top = 16 * k, bund = t.h - 1.2 * k, y0 = bund - (bund - top) * d, x0 = 1.6 * k, b = t.b - 3.2 * k, r = Math.min(b / 2, bund - y0), i;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y); ctx.rotate(gg.p.v); ctx.translate(-gg.anker.x, -gg.anker.y);
        ctx.beginPath();
        ctx.moveTo(x0, bund - r);
        ctx.lineTo(x0, y0 + 2.4 * k);
        for (i = 0; i <= 7; i++) ctx.lineTo(x0 + b * i / 7, y0 + [2.6, 0.4, 2, 0, 2.8, 0.8, 2.2, 1][i] * k);
        ctx.lineTo(x0 + b, bund - r);
        ctx.ellipse(x0 + b / 2, bund - r, b / 2, r, 0, 0, Math.PI);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = "#a9adb1"; ctx.fillRect(x0, y0, b, bund - y0);
        if (im) ctx.drawImage(im, 20, 0, 150, 420, x0, top, b, bund - top);
        var g = ctx.createLinearGradient(x0, 0, x0 + b, 0);
        g.addColorStop(0, "rgba(20, 24, 30, 0.62)"); g.addColorStop(0.22, "rgba(255, 255, 255, 0.30)"); g.addColorStop(0.45, "rgba(60, 66, 74, 0.12)");
        g.addColorStop(0.68, "rgba(255, 255, 255, 0.22)"); g.addColorStop(1, "rgba(16, 20, 26, 0.68)");
        ctx.fillStyle = g; ctx.fillRect(x0, y0, b, bund - y0);
        ctx.restore();
    };

    /* ----- Trykflasken ------------------------------------------------------------ */
    T.tegnTrykflaske = function (ctx, gg, tid, maerker) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, sk = gg.spec && gg.spec.skulder;
        T.skygge(ctx, x + t.b / 2, t.b * 0.38, 0.4, y + t.h - 3);
        tegn(ctx, sk && sk.g > sk.r * 0.6 ? "trykflaskeo" : "trykflaskeh", x, y, t.b, t.h);
        var pa = t.papir, linjer = gg.etiket ? (Array.isArray(gg.etiket) ? gg.etiket : [gg.etiket]) : [], cx = x + pa.x + pa.b / 2;
        if (linjer[0]) NK.tekst(ctx, linjer[0], cx, y + pa.y + pa.h * 0.27, { str: pa.b * 0.44, vaegt: 800, justering: "center", linje: "middle", farve: "#1f2328", maks: pa.b - 6 });
        if (linjer[1]) NK.tekst(ctx, linjer[1], cx, y + pa.y + pa.h * 0.52, { str: pa.b * 0.17, vaegt: 600, justering: "center", linje: "middle", farve: "#33383f", maks: pa.b - 4 });
        if (maerker && maerker.length) {
            var ps = Math.min(pa.b / (maerker.length * 2.25), pa.h * 0.16), b = maerker.length * ps * 2.25;
            maerker.forEach(function (m, i) { T.tegnPiktogram(ctx, m, cx - b / 2 + ps * 1.125 + i * ps * 2.25, y + pa.y + pa.h * 0.8, ps); });
        }
        /* Manometeret: skalaen og viseren */
        var m2 = t.manometer, mx = x + m2.x, my = y + m2.y, i, v;
        ctx.save();
        ctx.strokeStyle = "#2b2f35"; ctx.lineWidth = 0.7;
        for (i = 0; i <= 8; i++) {
            v = Math.PI * (0.75 + 1.5 * i / 8);
            ctx.beginPath(); ctx.moveTo(mx + Math.cos(v) * m2.r * 0.62, my + Math.sin(v) * m2.r * 0.62); ctx.lineTo(mx + Math.cos(v) * m2.r * 0.82, my + Math.sin(v) * m2.r * 0.82); ctx.stroke();
        }
        v = Math.PI * 0.75 + (0.74 - 0.1 * NK.klamp(gg.flow || 0, 0, 1)) * Math.PI * 1.5;
        ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(mx - Math.cos(v) * 2, my - Math.sin(v) * 2); ctx.lineTo(mx + Math.cos(v) * m2.r * 0.7, my + Math.sin(v) * m2.r * 0.7); ctx.stroke();
        ctx.fillStyle = "#2b2f37"; ctx.beginPath(); ctx.arc(mx, my, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    };

    /* ----- Termometeret, glasstaven og pH-meteret ------------------------------------ */
    function skilt(ctx, p, y, tekst, maal, farve) {
        var w = NK.tilVerden(p, { x: 0, y: 0 }, 0, y);
        ctx.save();
        ctx.font = "700 14px " + F;
        var b = ctx.measureText(maal || tekst).width + 16;
        ctx.fillStyle = "rgba(20, 22, 28, 0.92)";
        rekt(ctx, w.x - b / 2, w.y - 12, b, 24, 12); ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"; ctx.lineWidth = 1; ctx.stroke();
        NK.tekst(ctx, tekst, w.x, w.y + 0.5, { font: "700 14px " + F, justering: "center", linje: "middle", farve: farve });
        ctx.restore();
    }
    T.tegnTermometer = function (ctx, gg, visTal) {
        var k = gg.skala || 1, L = gg.type.laengde / k, Tc = gg.T === undefined ? 20 : gg.T, t, y;
        function sy(c) { return L - 16 - (c + 10) / 120 * (L - 30); }
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y); ctx.rotate(gg.p.v); ctx.scale(k, k);
        tegn(ctx, "termometer", -7, 0, 14, L);
        ctx.strokeStyle = "rgba(30, 38, 46, 0.85)"; ctx.lineWidth = 0.6;
        for (t = 0; t <= 100; t += 10) { y = sy(t); ctx.beginPath(); ctx.moveTo(1, y); ctx.lineTo(t % 50 === 0 ? 3.7 : 2.8, y); ctx.stroke(); }
        y = sy(NK.klamp(Tc, -10, 110));
        ctx.fillStyle = "#d2281b"; ctx.fillRect(-1.1, y, 2.2, L - 6 - y);
        ctx.restore();
        if (visTal) skilt(ctx, gg.p, -18, T.temperaturTekst(gg.visT === undefined ? Tc : gg.visT), "100,5 °C", "#ffd6c9");
    };
    T.tegnStav = function (ctx, gg) {
        var k = gg.skala || 1;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y); ctx.rotate(gg.p.v);
        tegn(ctx, "glasstav", -4 * k, -1, 8 * k, gg.type.laengde + 2);
        ctx.restore();
    };
    T.tegnPHmeter = function (ctx, gg, visTal) {
        var tal = gg.pH === undefined || gg.pH === null ? "–" : (Math.round(gg.pH * 10) / 10).toFixed(1).replace(".", ",");
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y); ctx.rotate(gg.p.v);
        tegn(ctx, "phpen", -8, 0, 16, gg.type.laengde);
        ctx.restore();
        if (visTal) skilt(ctx, gg.p, -16, "pH " + tal, null, "#9fe3ff");
    };

    /* ----- Ophaenget, der staar paa bordet -------------------------------------------- */
    var ophaeng = T.tegnOphaeng;
    T.tegnOphaeng = function (ctx, gg) {
        var fod = gg.spec && gg.spec.fod, x0 = gg.p.x - gg.anker.x, y0 = gg.p.y - gg.anker.y, b = gg.type.b;
        if (fod) {
            var fy = typeof fod === "number" ? fod : NK.Scene.BORD, sx = x0 + b - 5;
            T.skygge(ctx, x0 + b / 2, b * 0.55, 0.35, fy - 2);
            ctx.save();
            ctx.fillStyle = staal(ctx, sx, 0, sx + 4.4, 0); ctx.fillRect(sx, y0 + 2, 4.4, fy - y0 - 6);
            var g = ctx.createLinearGradient(0, fy - 6, 0, fy);
            g.addColorStop(0, "#4b5057"); g.addColorStop(0.3, "#2b2f34"); g.addColorStop(1, "#131518");
            ctx.fillStyle = g; rekt(ctx, x0 - 2, fy - 6, b + 4, 6, 1.5); ctx.fill();
            ctx.restore();
        }
        ophaeng(ctx, gg);
    };

    /* ----- Isen i badet ----------------------------------------------------------------- */
    T.tegnIs = function (ctx, gg, top) {
        if (top === null || top === undefined || !gg.type.indre) return;
        var v = T.indreVerden(gg), x0 = Infinity, x1 = -Infinity, n = 5, k = gg.skala || 1, i;
        v.forEach(function (p) { if (p.y <= top + 20) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); } });
        if (!(x1 > x0 + 30)) return;
        var b = (x1 - x0 - 16) / n;
        for (i = 0; i < n; i++) {
            var s = (17 + (i * 7) % 4) * k;
            ctx.save();
            ctx.globalAlpha = 0.92;
            ctx.translate(x0 + 8 + b * (i + 0.5), top + 2 + (i % 2) * 4);
            ctx.rotate(((i * 37) % 11 - 5) * 0.07);
            tegn(ctx, "is" + (i % 3 + 1), -s / 2, -s / 2, s, s);
            ctx.restore();
        }
    };

    /* Underlaget af papir er lidt graat, saa det klare glas kan ses paa det */
    T.tegnUnderlag = function (ctx, u) {
        var b = u.x1 - u.x0, h = u.y1 - u.y0, g = ctx.createLinearGradient(0, u.y0, 0, u.y1);
        g.addColorStop(0, "#b9c0c6"); g.addColorStop(0.55, "#d3d8dc"); g.addColorStop(1, "#e6e9ec");
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)"; ctx.fillRect(u.x0 + 2, u.y0 + 3, b, h);
        ctx.fillStyle = g; ctx.fillRect(u.x0, u.y0, b, h);
        if (u.tekst) NK.tekst(ctx, u.tekst, u.x0 + b / 2, u.y1 - 6, { font: "600 " + (u.str || 14) + "px " + F, justering: "center", farve: "#1f2328" });
        ctx.restore();
    };

    /* ----- Morteren: indholdet ligger i aabningen, og stoederens hoved er bag forkanten ------ */
    var beholder = T.tegnBeholder, her = NK.Bord.prototype.tegnGenstandHer;
    var AABNING = [[8, 4], [92, 4], [88, 8], [78, 12], [64, 14], [50, 14.6], [36, 14], [22, 12], [12, 8]].map(function (q) { return { x: q[0], y: q[1] }; });
    T.tegnBeholder = function (ctx, gg) {
        var t = gg.type;
        if (t.navn !== "morter" || !t.foto) return beholder.apply(T, arguments);
        var indre = t.indre, k = t.skala || 1, ud;
        t.indre = AABNING.map(function (q) { return { x: q.x * k, y: q.y * k }; });
        try { ud = beholder.apply(T, arguments); } finally { t.indre = indre; }
        T.tegnMorterkant(ctx, gg);
        return ud;
    };
    T.tegnMorterkant = function (ctx, gg) {
        var im = billede("morter"), k = gg.type.b / 100;
        if (!im) return;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y); ctx.rotate(gg.p.v); ctx.scale(k, k); ctx.translate(-50, -9);
        ctx.beginPath(); ctx.rect(-2, 8, 104, 50); ctx.ellipse(50, 8, 46, 6.2, 0, 0, Math.PI * 2, true);
        ctx.clip("evenodd");
        ctx.beginPath(); ctx.rect(-2, 8, 104, 50); ctx.clip();
        ctx.drawImage(im, 0, 0, 100, 56);
        ctx.restore();
    };
    NK.Bord.prototype.tegnGenstandHer = function (ctx, gg, tid) {
        her.call(this, ctx, gg, tid);
        if (!gg.kan.knuser) return;
        this.liste.forEach(function (m) {
            if (m.type.navn === "morter" && m.type.foto && Math.abs(gg.p.x - m.p.x) < 42 && gg.p.y > m.p.y - 4 && gg.p.y < m.p.y + 44) T.tegnMorterkant(ctx, m);
        });
    };

    /* ----- Plastlommen: folien med hullerne ligger oven paa papiret ------------------------- */
    var lomme = T.tegnPlastlomme;
    T.tegnPlastlomme = function (ctx, gg) {
        lomme.apply(T, arguments);
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, im = billede("lomme");
        if (!im) return;
        var s = 41 / 900 * im.width;
        ctx.save();
        ctx.fillStyle = "#232932"; ctx.fillRect(x, y, t.strimmel, t.h);
        ctx.drawImage(im, 0, 0, s, im.height, x, y, t.strimmel, t.h);
        ctx.globalAlpha = 0.55;
        ctx.drawImage(im, s, 0, im.width - s, im.height, x + t.strimmel, y, t.b - t.strimmel, t.h);
        ctx.restore();
    };
}());
