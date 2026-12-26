/* =====================================================================
   fotoudstyr.js - titrerudstyret som fotografier

   Indlaeses kun af de forsoeg, der skal se saadan ud - efter
   titrerudstyr.js. Filen skifter tegningerne ud og roerer ikke fysikken:
   hvert foto er lagt til rette i typens egne maal (bredde, hoejde og
   inderside i udstyr.js), saa rumfang, inddeling, hane og traefning er de
   samme. Fotoerne ligger i sprites/foto og laves af
   NK_Undervisning/animationsforslag/lab-foto-25dec/vaerktoej/byg.py.

     pH-meteret     posten til elektroden kan have meter: { x, y }, dér hvor
                    selve apparatet sidder. Tallet staar i dets skaerm, og
                    ledningen gaar bag om alt andet til elektroden
     Laagene        reagensflasker og pulverglas staar med laag paa (LAAG)
     Ophaenget      paaStativ: x  et lille beslag paa en stang ved x i
                    stedet for en skinne paa vaeggen
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, Stof = NK.Stof, T = NK.Tegning, P = NK.Bord.prototype, TYPER = NK.Udstyr.TYPER;
    var F = "'Segoe UI', sans-serif";
    var METER = { b: 61, h: 90, skaerm: { x: 3.9, y: 5.9, b: 51.7, h: 52 } };

    function foto(navn, b, h) { NK.Sprites.tilfoej("foto_" + navn, { fil: "foto/" + navn + ".webp", b: b, h: h }); return "foto_" + navn; }
    function tegn(ctx, navn, x, y, b, h) { NK.Sprites.tegn(ctx, "foto_" + navn, x, y, b, h); }
    /* Spriten skiftes; opt er de faa maal, der foelger fotoet */
    function skift(type, navn, opt) {
        var t = TYPER[type], n, f = NK.Sprites.FILER["foto_" + navn];
        t.sprite = foto(navn, t.b, t.h);
        /* To typer med det samme foto i hver sin stoerrelse: hver sin post */
        if (f && f.b !== t.b) {
            NK.Sprites.tilfoej("foto_" + navn, f);
            t.sprite = "foto_" + type;
            NK.Sprites.tilfoej(t.sprite, { fil: "foto/" + navn + ".webp", b: t.b, h: t.h });
        }
        t.omrids = null;
        t.fil = null;      /* en kopi af typen skal ikke hente den gamle tegning igen */
        t.foto = true;
        for (n in opt || {}) t[n] = opt[n];
    }
    skift("kolbe", "kolbe");
    skift("baegerLille", "baeger");
    skift("baeger100", "baeger");
    skift("pufferglas", "pufferglas", { skjulIndhold: false });
    skift("maalekolbe", "maalekolbe");
    skift("maalekolbe250", "maalekolbe");
    skift("maaleglas50", "maaleglas");
    skift("flaske", "flaske", { etiket: { x: 5.5, y: 57, b: 31, h: 22 } });
    skift("draabeflaske", "draabeflaske", { etiket: { x: 5, y: 62, b: 36, h: 30 } });
    skift("sproejteflaske", "sproejteflaske", { anker: { x: 55.5, y: 35 }, tud: { x: 55.5, y: 35, v: 0.35 }, etiket: { x: 6.5, y: 69, b: 43, h: 42 } });
    skift("pulverglas", "pulverglas", { pulverfelt: { x0: 2.6, x1: 35.4, y: 49.4, top: 33 } });
    skift("spatel", "spatel");
    NK.Sprites.tilfoej("spatel", { fil: "foto/spatel.webp", b: 96, h: 12 });   /* T.tegnSpatel bruger navnet */
    skift("spatelboette", "spatelboette");
    skift("affaldsdunk", "dunk", { etiket: { x: 14.5, y: 41, b: 61, h: 21 } });
    skift("kurv", "kurv", { etiket: { x: 30, y: 14, b: 47, h: 21 } });
    skift("vask", "vask", { anker: { x: 55, y: 112 } });
    skift("koekkenrulle", "papir");
    skift("vaegt", "vaegt", { display: { x: 13, y: 21.4, b: 74, h: 21.6 } });
    skift("vejebaad", "vejebaad");
    skift("prop", "prop");
    /* Elektroden skraaner lidt mere, saa den gaar fri af burettens spids */
    TYPER.phelektrode.haeld = -0.28;
    TYPER.phelektrode.dybde = 120;

    foto("omroerer", 104, 22); foto("elektrode", 16, 165); foto("phmeter", METER.b, METER.h); foto("bold", 18, 29);
    foto("buret", 40, 262); foto("hanegreb", 26, 6); foto("stativ", 130, 390); foto("hylde", 396, 38); foto("skinne", 104, 7.4);
    foto("vaeg", 1536, 1024);
    ["fuldpipette1", "fuldpipette2", "fuldpipette10", "fuldpipette25"].forEach(function (n) {
        foto(n.replace("fuld", ""), 20, { fuldpipette1: 176, fuldpipette2: 180, fuldpipette10: 196, fuldpipette25: 214 }[n]);
    });

    /* ----- Vaeggen, bordpladen og hylden --------------------------------- */
    /* Billedets raekker: bordets bagkant, forkanten og fronten */
    var RK = { bag: 788, for: 910, front: 926 };
    T.tegnBaggrund = function (ctx) {
        var S = NK.Scene, m = ctx.getTransform(), c = ctx.canvas;
        var x0 = Math.min(-2, -m.e / m.a - 2), x1 = Math.max(S.BREDDE + 2, (c.width - m.e) / m.a + 2);
        var y0 = Math.min(-2, -m.f / m.d - 2), y1 = Math.max(S.HOEJDE + 2, (c.height - m.f) / m.d + 2), b = x1 - x0;
        /* Lyset staar midt over bordet, ogsaa naar vinduet er bredere */
        var im = NK.Sprites.billede && NK.Sprites.billede("foto_vaeg");
        ctx.imageSmoothingQuality = "high";
        if (!im) { ctx.fillStyle = "#23272f"; ctx.fillRect(x0, y0, b, y1 - y0); }
        else {
            ctx.drawImage(im, 0, 0, 1536, RK.bag, x0, y0, b, S.BORD - y0);
            ctx.drawImage(im, 0, RK.bag, 1536, RK.for - RK.bag, x0, S.BORD, b, S.FORKANT - S.BORD);
            ctx.drawImage(im, 0, RK.for, 1536, RK.front - RK.for, x0, S.FORKANT, b, 9);
            ctx.drawImage(im, 0, RK.front + 4, 1536, 1024 - RK.front - 4, x0, S.FORKANT + 9, b, y1 - S.FORKANT - 9);
            /* Pladen daempes lidt, saa hvide etiketter og glas staar frem */
            ctx.fillStyle = "rgba(16, 20, 27, 0.34)";
            ctx.fillRect(x0, S.BORD, b, S.FORKANT - S.BORD + 9);
        }
        (S.HYLDER || []).forEach(function (H) { tegn(ctx, "hylde", H.x0, H.y - 1, H.x1 - H.x0, 38); });
    };

    /* ----- Glas med pulver: pulveret ligger bag glasset ------------------- */
    var pulver = T.tegnPulver, beholder = T.tegnBeholder, bag = false;
    T.tegnPulver = function (ctx, gg) { if (!gg.type.foto || bag) pulver(ctx, gg); };
    T.tegnBeholder = function (ctx, gg) {
        if (gg.type.foto && gg.type.pulverfelt) { bag = true; T.tegnPulver(ctx, gg); bag = false; }
        return beholder.apply(T, arguments);
    };

    /* ----- Vaegten --------------------------------------------------------- */
    T.tegnVaegt = function (ctx, gg, tekst, stabil) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, D = t.display;
        T.skygge(ctx, x + t.b / 2, t.b / 2, 0.35, y + t.h - 2);
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        NK.tekst(ctx, tekst, x + D.x + D.b - 5, y + D.y + D.h / 2 + 1, { font: "600 16px " + F, justering: "right", linje: "middle", farve: "#dff3ff" });
        if (stabil) NK.kugle(ctx, x + D.x + 4.5, y + D.y + 5, 1.4, "#8ff0b8", "#3fb574");
        NK.tekst(ctx, "TARA", x + 110.6, y + 32.4, { font: "700 6px " + F, justering: "center", linje: "middle", farve: "#ffffff" });
    };

    /* ----- Skinnen til pipetterne og beslaget til elektroden ---------------- */
    function klemme(ctx, x, y) {
        ctx.strokeStyle = "#15181d"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(x, y, 4.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.strokeStyle = "#aab2ba"; ctx.lineWidth = 1.2; ctx.stroke();
    }
    T.tegnOphaeng = function (ctx, gg) {
        var t = gg.type, x0 = gg.p.x - gg.anker.x, y0 = gg.p.y - gg.anker.y, st = gg.spec && gg.spec.paaStativ;
        ctx.save();
        if (st) {
            /* En kort arm i staal med en muffe om stangen */
            var x = x0 + t.kroge[0], g = ctx.createLinearGradient(0, y0 + 2, 0, y0 + 6);
            g.addColorStop(0, "#e2e5e8"); g.addColorStop(0.5, "#9aa1a8"); g.addColorStop(1, "#5b6168");
            ctx.fillStyle = g;
            ctx.fillRect(st, y0 + 2, x - st, 3.4);
            ctx.fillStyle = "#1b1e23";
            NK.rundtRekt(ctx, st - 5.5, y0 - 1.5, 11, 10.5, 2);
            ctx.fill();
            NK.kugle(ctx, st - 7.5, y0 + 3.7, 2.6, "#e4e7ea", "#777f87");
        } else tegn(ctx, "skinne", x0 - 2, y0 - 1.5, t.b + 4, 7.4);
        ctx.restore();
    };

    /* ----- Pipetterne -------------------------------------------------------- */
    T.tegnPipette = function (ctx, gg) {
        var t = gg.type, L = t.laengde, k = t.krop, h = k.b / 2 - 0.9, rh = 1.3, m = k.y0 - 18;
        var f = gg.last || gg.fyldt ? (gg.fyldt === undefined ? 1 : gg.fyldt) : 0;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        if (f > 0.01) {
            var fo = gg.last && Stof.farve(gg.last.opl, 1) || Stof.VAND, top = L - (L - m) * f;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(-rh, m);
            ctx.lineTo(-rh, k.y0);
            ctx.quadraticCurveTo(-h, k.y0 + 3, -h, k.y0 + 8);
            ctx.lineTo(-h, k.y1 - 8);
            ctx.quadraticCurveTo(-h, k.y1 - 3, -rh, k.y1);
            ctx.lineTo(-0.7, L); ctx.lineTo(0.7, L); ctx.lineTo(rh, k.y1);
            ctx.quadraticCurveTo(h, k.y1 - 3, h, k.y1 - 8);
            ctx.lineTo(h, k.y0 + 8);
            ctx.quadraticCurveTo(h, k.y0 + 3, rh, k.y0);
            ctx.lineTo(rh, m);
            ctx.clip();
            ctx.fillStyle = NK.css({ r: fo.r, g: fo.g, b: fo.b, a: Math.max(0.6, fo.a) });
            ctx.fillRect(-h - 1, top, 2 * h + 2, L - top);
            ctx.restore();
        }
        tegn(ctx, "pipette" + t.mL, -10, 0, 20, L);
        /* Rumfanget ved siden af kroppen, hvor det kan laeses */
        if (Math.abs(gg.p.v) < 0.6) NK.tekst(ctx, t.mL + " mL", k.b / 2 + 3, (k.y0 + k.y1) / 2, { font: "600 8.5px " + F, linje: "middle", farve: "#e8eef4" });
        tegn(ctx, "bold", -9, -1, 18, 29);
        ctx.restore();
    };

    /* ----- Magnetomroereren ---------------------------------------------------- */
    T.tegnMagnetroerer = function (ctx, gg) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, til = !!gg.omroerer, lx = x + 36, ly = y + 11.6;
        ctx.save();
        T.skygge(ctx, x + t.b / 2, t.b * 0.52, 0.35, y + t.h);
        tegn(ctx, "omroerer", x, y, t.b, t.h);
        if (til) NK.skaer(ctx, lx, ly, 9, "rgba(90, 240, 130, 0.9)", 0.75);
        NK.kugle(ctx, lx, ly, 1.8, til ? "#d8ffe2" : "#6a7178", til ? "#2fc15c" : "#33383d");
        NK.tekst(ctx, "Omrører", x + 73, y + 12, { font: "600 6.5px " + F, linje: "middle", farve: "#30363d" });
        ctx.restore();
    };

    /* ----- Buretten i sit stativ -------------------------------------------------- */
    T.tegnBuret = function (ctx, gg) {
        var t = gg.type, x0 = gg.p.x - gg.anker.x, y0 = gg.p.y - gg.anker.y;
        var V = gg.indhold ? B.volumen(gg) : 0, rx = t.ror.x, rh = t.ror.halv, bund = t.ror.bund, top = t.tragt.y1, h = t.hane;
        T.skygge(ctx, x0 + t.b / 2, t.b * 0.5, 0.35, y0 + t.h - 2);
        ctx.save();
        ctx.translate(x0, y0);
        tegn(ctx, "stativ", 0, 0, t.b, t.h);

        /* Vaesken: fra menisken til hanen, og spidsen, naar den er fyldt */
        var fo = V > 0.005 ? T.buretFarve(gg, 110) : null;
        if (fo) {
            var yv = Math.max(top, Math.min(t.nul + t.nominel * t.prMl, T.buretNiveau(t, V)));
            /* En farveloes vaeske er lyseblaa, saa den kan ses i roeret */
            ctx.fillStyle = fo.a > 0.9 ? NK.css({ r: fo.r, g: fo.g, b: fo.b, a: 0.94 }) : "rgba(150, 206, 240, 0.5)";
            ctx.beginPath();
            ctx.moveTo(rx - rh, yv);
            ctx.lineTo(rx - rh, bund - 4);
            ctx.quadraticCurveTo(rx - rh, bund + 2, rx - 1.4, h.y - h.r);
            ctx.lineTo(rx + 1.4, h.y - h.r);
            ctx.quadraticCurveTo(rx + rh, bund + 2, rx + rh, bund - 4);
            ctx.lineTo(rx + rh, yv);
            ctx.fill();
            if (!(gg.luft > 0.02)) ctx.fillRect(rx - 0.9, h.y + 3, 1.8, t.spids.y - h.y - 3);
            if (V > 0.05 && yv > top + 0.5) {
                ctx.strokeStyle = "rgba(8, 24, 40, 0.85)";
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(rx - rh, yv);
                ctx.quadraticCurveTo(rx, yv + 2.2, rx + rh, yv);
                ctx.stroke();
            }
        }
        /* Tragten sidder kun paa, mens der fyldes */
        if (!gg.tragtAf) {
            var tb = t.tragt.b / 2, ty = t.tragt.y0;
            ctx.fillStyle = "rgba(225, 238, 247, 0.22)";
            ctx.strokeStyle = "rgba(236, 244, 250, 0.85)";
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(rx - tb, ty - 4);
            ctx.lineTo(rx - 2.6, top - 8);
            ctx.lineTo(rx - 2.2, top + 4);
            ctx.lineTo(rx + 2.2, top + 4);
            ctx.lineTo(rx + 2.6, top - 8);
            ctx.lineTo(rx + tb, ty - 4);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(rx, ty - 4, tb, 1.6, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        tegn(ctx, "buret", rx - 20, 0, 40, 262);

        /* Skalaen */
        ctx.strokeStyle = "rgba(246, 250, 253, 0.95)";
        for (var m = 0; m <= t.nominel; m++) {
            var y = t.nul + m * t.prMl, l = m % 10 === 0 ? 7 : (m % 5 === 0 ? 5 : 3);
            ctx.lineWidth = m % 5 === 0 ? 0.7 : 0.4;
            ctx.beginPath();
            ctx.moveTo(rx - rh, y);
            ctx.lineTo(rx - rh + l, y);
            ctx.stroke();
            if (m % (t.talHver || 10) === 0) NK.tekst(ctx, String(m), rx - rh - 5, y, { font: "700 8.5px " + F, justering: "right", linje: "middle", farve: "#f2f6f9" });
        }
        if (gg.taendt && gg.stroemTil && fo) {
            ctx.strokeStyle = NK.css({ r: fo.r, g: fo.g, b: fo.b, a: Math.max(0.6, fo.a) });
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(rx, t.spids.y);
            ctx.lineTo(rx, gg.stroemTil - y0);
            ctx.stroke();
        }
        /* Grebet: paa tvaers er lukket, langs med roeret er aaben */
        ctx.translate(rx, h.y);
        if (gg.taendt) ctx.rotate(Math.PI / 2);
        tegn(ctx, "hanegreb", -13, -3, 26, 6);
        ctx.restore();
    };

    /* ----- pH-meteret ----------------------------------------------------------------
       Elektroden er det, eleven flytter. Apparatet sidder fast og viser tallet */
    function meterAf(bord) { return bord.liste.filter(function (x) { return x.kan.ph && x.spec && x.spec.meter && bord.synlig(x); })[0] || null; }
    function tegnMeter(ctx, gg, maaler) {
        var m = gg.spec.meter, D = METER.skaerm, x = m.x, y = m.y, cx = x + D.x + D.b / 2;
        /* Ledningen: op fra apparatet og over til toppen af elektroden */
        var a = { x: x + METER.b * 0.62, y: y + 2 }, e = NK.tilVerden(gg.p, { x: 0, y: 0 }, 0, 1), o = NK.tilVerden(gg.p, { x: 0, y: 0 }, 0, -34);
        var lang = Math.min(70, 30 + Math.abs(e.x - a.x) * 0.1);
        ctx.save();
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(a.x, a.y - lang, o.x, o.y, e.x, e.y);
        ctx.strokeStyle = "#07090b"; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = "#4a525b"; ctx.lineWidth = 1; ctx.stroke();
        /* Beslaget ind til stangen */
        if (m.stang) {
            ctx.fillStyle = "#1b1e23";
            NK.rundtRekt(ctx, x + METER.b - 3, y + 30, m.stang - x - METER.b + 8, 8, 2);
            ctx.fill();
            NK.rundtRekt(ctx, m.stang - 5.5, y + 27, 11, 14, 2);
            ctx.fill();
        }
        tegn(ctx, "phmeter", x, y, METER.b, METER.h);
        var tal = maaler && gg.pH !== undefined && gg.pH !== null, dec = gg.spec.decimaler || 1;
        if (maaler) NK.skaer(ctx, cx, y + D.y + D.h / 2, 30, "rgba(70, 150, 210, 0.55)", 0.5);
        NK.tekst(ctx, "pH", x + D.x + 5, y + D.y + 10, { font: "600 10px " + F, linje: "middle", farve: maaler ? "#9fd4f5" : "#5f7382" });
        NK.tekst(ctx, tal ? gg.pH.toFixed(dec).replace(".", ",") : "–,––", cx, y + D.y + 28, { font: "600 " + (tal && gg.pH >= 10 ? 19 : 22) + "px " + F, justering: "center", linje: "middle", farve: tal ? "#f2faff" : "#52626f" });
        /* De to kalibreringer */
        if (gg.kal) [["7", gg.kal.p7], ["4", gg.kal.p4]].forEach(function (k, i) {
            var kx = cx - 11 + 22 * i, ky = y + D.y + 44;
            ctx.fillStyle = k[1] ? "#2c9c62" : "rgba(255, 255, 255, 0.10)";
            NK.rundtRekt(ctx, kx - 9, ky - 4.8, 18, 9.6, 4.8);
            ctx.fill();
            NK.tekst(ctx, k[0] + (k[1] ? " ✓" : ""), kx, ky + 0.3, { font: "700 7.5px " + F, justering: "center", linje: "middle", farve: k[1] ? "#ffffff" : "#93a1ad" });
        });
        ctx.restore();
    }
    T.tegnPHelektrode = function (ctx, gg) {
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        tegn(ctx, "elektrode", -8, 0, 16, gg.type.laengde);
        ctx.restore();
    };

    /* ----- Etiketterne ------------------------------------------------------
       Koden tegner hele etiketten oven paa fotoets tomme papir: navnet,
       koncentrationen og faremaerkerne staar paa det samme stykke papir, og
       hver linje goeres saa stor, som der er plads til. Intet kan gaa ud
       over kanten. PAPIR er papirets plads i typens egne maal. */
    var PAPIR = {
        flaske: { x: 2.6, y: 47, b: 36.8, h: 41 },
        draabeflaske: { x: 2.2, y: 60, b: 41.6, h: 40 },
        draabeflaskeKlar: { x: 3.4, y: 64, b: 39.2, h: 38 },
        sproejteflaske: { x: 1.8, y: 69, b: 49.8, h: 47 },
        pufferglas: TYPER.pufferglas.etiket,
        pulverglas: { x: 1.6, y: 17, b: 34.8, h: 21 },
        affaldsdunk: { x: 11, y: 38, b: 68, h: 42, maerker: ["miljoe"] },
        kurv: { x: 27, y: 12, b: 56, h: 26 }
    };
    var MAALT = {};
    /* Den stoerste skrift, der faar teksten ind paa bredden b */
    function passer(ctx, tekst, vaegt, b, maks) {
        var n = vaegt + tekst;
        if (!MAALT[n]) { ctx.font = vaegt + " 100px " + F; MAALT[n] = ctx.measureText(tekst).width / 100; }
        return Math.min(maks, b / MAALT[n]);
    }
    var etiket = T.tegnEtiket;
    T.tegnEtiket = function (ctx, gg) {
        var t = gg.type, e = PAPIR[t.navn], k = t.skala || 1;
        var linjer = gg.etiket || (t.navn === "sproejteflaske" ? ["H₂O", "vand"] : null);
        if (!t.foto || !e || !linjer) { etiket(ctx, gg); return; }
        linjer = (Array.isArray(linjer) ? linjer : [linjer]).filter(Boolean);
        var kilde = gg.fase2 ? B.samlet(gg) : gg.indhold, maerker = e.maerker || (kilde ? Stof.faremaerker(kilde) : []);
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);
        ctx.scale(k, k);
        /* Papiret buer om flasken: lidt moerkere ude i siderne */
        var g = ctx.createLinearGradient(e.x, 0, e.x + e.b, 0);
        g.addColorStop(0, "#d3d7dc"); g.addColorStop(0.14, "#f6f7f8"); g.addColorStop(0.5, "#ffffff"); g.addColorStop(0.86, "#f3f4f6"); g.addColorStop(1, "#cbd0d6");
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, e.x, e.y, e.b, e.h, 1.4);
        ctx.fill();
        ctx.strokeStyle = "rgba(20, 28, 40, 0.35)"; ctx.lineWidth = 0.5; ctx.stroke();
        var cx = e.x + e.b / 2, b = e.b - 4, lav = e.h < 24;
        /* Maerkerne faar en raekke nederst */
        var s = maerker.length ? Math.min(e.h * (lav ? 0.21 : 0.17), b / (maerker.length * 2.2)) : 0;
        var plads = e.h - 3 - (s ? 2 * s + 0.6 : 0), oppe = 0;
        /* Vandflasken i stinkskabet: teksten staar under ribben i ruden */
        if (!gg.etiket) { oppe = 13; plads -= oppe; }
        var str = linjer.map(function (l, i) { return passer(ctx, l, i ? 600 : 700, b, plads / linjer.length * (i ? 0.74 : 0.86)); });
        /* To halve af det samme ord (phenol-/phthalein) er lige store */
        if (/-$/.test(linjer[0]) && linjer.length > 1) str[0] = str[1] = Math.min(str[0], str[1]);
        else if (linjer.length > 1) { str[0] = Math.min(str[0], 13); str[1] = Math.min(str[1], str[0] * 0.88); }
        else str[0] = Math.min(str[0], 13);
        var ialt = str.reduce(function (a, x) { return a + x * 1.12; }, 0), y = e.y + 1.5 + oppe + (plads - ialt) / 2;
        linjer.forEach(function (l, i) {
            y += str[i] * 1.12;
            NK.tekst(ctx, l, cx, y - str[i] * 0.27, { font: (i ? 600 : 700) + " " + str[i].toFixed(2) + "px " + F, justering: "center", farve: "#14181e" });
        });
        maerker.forEach(function (m, i) { T.tegnPiktogram(ctx, m, cx + (i - (maerker.length - 1) / 2) * s * 2.2, e.y + e.h - 1.3 - s, s); });
        ctx.restore();
    };

    var her = P.tegnGenstandHer;
    P.tegnGenstandHer = function (ctx, gg, tid) {
        /* Apparatet og ledningen er bag alt paa bordet */
        if (gg.kan.buret) { var ph = meterAf(this); if (ph) tegnMeter(ctx, ph, !!ph.i || this.baerer === ph); }
        her.call(this, ctx, gg, tid);
    };

    /* ----- Laagene ------------------------------------------------------------
       En reagensflaske og et pulverglas har laag paa, naar de staar. Laaget gaar
       af sig selv af, naar flasken tages, eller noget er paa vej ned i den, og
       det ligger saa dér, hvor flasken stod. Naar den staar igen, kommer laaget
       paa. Det er kun en tegning: Intet i fysikken spoerger om laaget, og
       eleven skal ikke goere noget. Maalene er i typens egne enheder; fotoerne
       laves af NK_Undervisning/animationsforslag/lab-foto-laag. */
    var LAAG = {
        foto_flaske: { foto: foto("laag_flaske", 25.6, 15.4), type: 42, x: 21, y: -0.8, b: 25.6, h: 15.4 },
        foto_pulverglas: { foto: foto("laag_pulverglas", 33.6, 9.9), type: 38, x: 19, y: -1.5, b: 33.6, h: 9.9 }
    };
    /* Er noget paa vej ned i flasken: en pipette, en spatel, en elektrode ... */
    function paaVejNed(bord, gg) {
        var o = B.aabning(gg);
        if (bord.baerer && bord.baerer !== gg && bord.slipMaal === gg.navn) return true;
        return bord.liste.some(function (x) {
            if (x === gg || x.kan.holder || x.kan.fast || x.skjult) return false;
            if (x.i === gg) return !x.kan.prop;
            if (x.svaev && x.svaev.maal === gg) return true;
            if (x !== bord.baerer && !bord.koer.flytter(x)) return false;
            var q = x.type.laengde ? NK.tilVerden(x.p, x.anker, 0, x.type.laengde) : x.p;
            return Math.abs(q.x - o.x) < 34 && q.y > o.y - 80 && q.y < o.y + 100;
        });
    }
    function laagAf(bord, gg) { return bord.baerer === gg || !!gg.svaev || bord.koer.flytter(gg) || paaVejNed(bord, gg); }
    function fod(gg) { return { x: gg.p.x - gg.anker.x + gg.type.b / 2, y: gg.p.y - gg.anker.y + gg.type.h - 1 }; }
    /* Laaget ved siden af en flaske, der bliver staaende: den side med mest plads */
    function vedSiden(bord, gg, f, L) {
        var ud = (gg.type.b + L.b * gg.type.b / L.type) / 2 + 1, naer = { h: 999, v: 999 };
        bord.liste.forEach(function (x) {
            if (x === gg || x.skjult || !bord.synlig(x)) return;
            var q = fod(x), d = q.x - f.x;
            if (Math.abs(q.y - f.y) < 30) { if (d > 0) naer.h = Math.min(naer.h, d - x.type.b / 2); else naer.v = Math.min(naer.v, -d - x.type.b / 2); }
        });
        /* Staar flasken paa en hylde, er der kun plads ud til hyldens ender */
        (NK.Scene.HYLDER || []).forEach(function (H) {
            if (Math.abs(H.y - f.y) > 12 || f.x < H.x0 || f.x > H.x1) return;
            naer.h = Math.min(naer.h, H.x1 - f.x); naer.v = Math.min(naer.v, f.x - H.x0);
        });
        return { x: f.x + (naer.h >= naer.v ? ud : -ud), y: f.y };
    }
    function tegnLaag(bord, ctx, gg, L) {
        var s = gg.laag || (gg.laag = { af: 0, tid: bord.tid, sted: fod(gg), laa: null }), af = laagAf(bord, gg), k = gg.type.b / L.type;
        var dt = NK.klamp(bord.tid - s.tid, 0, 0.1);
        s.tid = bord.tid;
        if (!af) s.sted = fod(gg);
        if (af && !s.laa) s.laa = bord.baerer === gg || gg.svaev || bord.koer.flytter(gg) ? { x: s.sted.x, y: s.sted.y } : vedSiden(bord, gg, s.sted, L);
        s.af = NK.klamp(s.af + (af ? dt : -dt) / 0.3, 0, 1);
        if (!af && s.af === 0) s.laa = null;
        /* u: 0 paa flasken, 1 paa bordet. Undervejs i en lille bue */
        var u = s.af * s.af * (3 - 2 * s.af), b = L.b * k, h = L.h * k, til = s.laa || s.sted;
        var paa = NK.tilVerden(gg.p, gg.anker, L.x * k, (L.y + L.h / 2) * k);
        var x = paa.x + (til.x - paa.x) * u, y = paa.y + (til.y - h / 2 - paa.y) * u - Math.sin(Math.PI * u) * 10;
        ctx.save();
        if (s.af === 1) T.skygge(ctx, til.x, b * 0.45, 0.3, til.y);
        ctx.translate(x, y);
        ctx.rotate(gg.p.v * (1 - u));
        NK.Sprites.tegn(ctx, L.foto, -b / 2, -h / 2, b, h);
        ctx.restore();
    }
    var udenLaag = P.tegnGenstandHer;
    P.tegnGenstandHer = function (ctx, gg, tid) {
        udenLaag.call(this, ctx, gg, tid);
        var L = LAAG[gg.type.sprite];
        if (L && gg.kan.holder && !gg.skjult) tegnLaag(this, ctx, gg, L);
    };
}());
