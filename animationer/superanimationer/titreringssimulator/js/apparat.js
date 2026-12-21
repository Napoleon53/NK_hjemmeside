/* =====================================================================
   apparat.js - selve opstillingen, tegnet i canvas

   Stativer, buret, baegerglas, magnetomroerer, pH-meter og elektrode er
   fotos i foto/ (19. dec. 2026, se nedenfor); de tegnede figurer her i
   koden er reserve, til fotoene er hentet. Vaesken, inddelingen,
   draaberne og tallene tegnes altid her.

   Alt tegnes i et fast "tegnebord" paa 520 x 680 enheder, som skaleres
   og centreres i det laerred, der nu er. Saa ser opstillingen ens ud i
   alle vinduesstoerrelser, og koordinaterne nedenfor kan laeses som en
   tegning.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var Apparat = {};
    NK.Apparat = Apparat;

    var BREDDE = 520;
    var HOEJDE = 680;

    Apparat.BREDDE = BREDDE;
    Apparat.HOEJDE = HOEJDE;

    /* --- Buretten ---------------------------------------------------- */
    var B_MIDT = 182;          /* midterlinje */
    var B_HALV = 14;           /* halv udvendig bredde af roeret */
    var B_TOP = 84;            /* roerets top */
    var B_SKALA_TOP = 100;     /* 0 paa inddelingen */
    var B_SKALA_BUND = 352;    /* kapaciteten paa inddelingen */
    var B_KEGLE = 366;         /* her begynder keglen ned mod hanen */
    var B_HANE = 384;          /* hanens overkant */
    var B_SPIDS = 408;         /* spidsens overkant */
    var B_DRYP = 442;          /* her slipper draaben */

    /* --- Baegerglasset ----------------------------------------------- */
    var G_VENSTRE = 164;
    var G_HOEJRE = 288;
    var G_TOP = 434;
    var G_BUND = 605;
    var G_VAEG = 5;
    var G_KAPACITET = 250;     /* mL ved kanten, hvis intet andet er sagt */
    var G_INDRE_BUND = 590;
    var G_INDRE_TOP = G_TOP + 14;

    Apparat.dryphoejde = B_DRYP;
    Apparat.drypX = B_MIDT;

    /* ----- Fotoudstyret i foto/ (19. dec. 2026) -----------------------------
       Det samme udstyr som i Titrering af eddike (titrering_eddike) og
       pH-skalaen. Prompter, originaler og vaerktoej:
       ~/NK_Undervisning/animationsforslag/loeft-19-dec/ (ret_titsim.py).
       Maalene er i fotoenes pixels. Vaesken, menisken, inddelingen, tallene,
       draaberne og skiltene tegnes her.

       Buretten: FB enheder pr. pixel, saa roerets ydre bredde (x 484-541) er
       28 enheder, og aksen x 512,3 er B_MIDT. Hanens midte (raekke 1331) er
       HANE_M, og spidsen (raekke 1518) ender i B_DRYP. Roeret og spidsen er
       strakt, kanten og hanen har deres naturlige form. */
    var BIL = {};
    ["buret", "klemme", "stang", "fod", "greb", "greb_lys", "omroerer", "baeger", "phmeter", "elektrode"].forEach(function (n) {
        var im = new Image();
        im.src = "foto/" + n + ".webp?v=19dec";
        BIL[n] = im;
    });
    function bil() {
        for (var i = 0; i < arguments.length; i++) {
            var im = BIL[arguments[i]];
            if (!im || !im.complete || !(im.naturalWidth > 0)) return false;
        }
        return true;
    }
    Apparat.bilKlar = function () { return bil.apply(null, Object.keys(BIL)); };
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }

    var FB = 28 / 57, HANE_M = B_HANE + 12, BORD = 648;
    function bx(X) { return B_MIDT + (X - 512.3) * FB; }
    var IV = 491, IH = 534;                 /* roerets inderside */
    var yA0 = B_TOP + (14 - 17) * FB, yA1 = B_TOP + (120 - 17) * FB;
    var yC0 = HANE_M - (1331 - 1270) * FB, yC1 = HANE_M + (1370 - 1331) * FB;
    var sD = (B_DRYP - yC1) / (1518 - 1370);
    var SKIVER = [[14, 120, yA0, yA1], [120, 1270, yA1, yC0], [1270, 1370, yC0, yC1], [1370, 1522, yC1, yC1 + 152 * sD]];
    var BUR_IND = [[bx(IV), B_TOP + 6], [bx(IH), B_TOP + 6], [bx(IH), yC0], [bx(524), yC0 + 26 * FB], [bx(524), yC1],
                   [bx(517), yC1 + 144 * sD], [bx(507), yC1 + 144 * sD], [bx(500), yC1], [bx(500), yC0 + 26 * FB], [bx(IV), yC0]];
    var GREB = { b: 64, h: 64 * 70 / 307 };
    /* Klemmen (560 x 62): muffe og skrue om stangen (0-131, stangen i 94), armen
       (146-314, strakt) og baandet foran buretten (350-560, midt i 480) */
    var KL = { b: 560, h: 62, s: 0.36, sE: 0.22 };
    /* To stativer: buretten til venstre, pH-metret og elektroden til hoejre */
    var ST1 = { x: 62, top: 92, klemme: 142, f0: 16, f1: 142 };
    var ST2 = { x: 428, top: 120, klemme: 408, f0: 372, f1: 486 };
    /* Elektroden (68 x 737) haenger i klemmen med kuglen nede i vaesken */
    var EL = { x: 264, top: 386, l: 198 };
    /* pH-metret er spaendt paa det hoejre stativ. Displayet er maalt i fotoet som broekdele */
    var PH = { x: 428, y: 92, h: 252, b: 252 * 256 / 560, dV: 0.169, dH: 0.828, dT: 0.167, dB: 0.515, stikY: 0.004 };
    Apparat.PHMETER = { x0: PH.x - PH.b / 2, y0: PH.y, x1: PH.x + PH.b / 2, y1: PH.y + PH.h };
    /* Baegerglasset (620 x 856): midten af glasset er 0,532 af bredden */
    var BG = { b: 138, h: 138 * 856 / 620, midt: 0.532 };
    var OMR = { b: 173, h: 173 * 170 / 669 };

    /* Vaeskeoverfladens hoejde for et rumfang i mL.
       Glasset skaleres efter forsoeget: et 20 mL proevemaal i et
       rigtigt 250 mL baegerglas ville vaere en stribe i bunden, og saa
       kunne man ikke se niveauet stige undervejs. Maalestregerne paa
       glasset viser stadig rigtige mL. */
    Apparat.overflade = function (mL, kapacitet) {
        var f = NK.klamp(mL / (kapacitet || G_KAPACITET), 0.04, 1);
        return G_INDRE_BUND - f * (G_INDRE_BUND - G_INDRE_TOP);
    };

    /* Omregner en position paa tegnebordet til laerredets pixels.
       Bruges af musen, hvis der senere skal klikkes paa hanen. */
    Apparat.skala = function (b, h) {
        var s = Math.min(b / BREDDE, h / HOEJDE);
        return { s: s, dx: (b - BREDDE * s) / 2, dy: (h - HOEJDE * s) / 2 };
    };

    /* Hvor tit skal buretten have en talmaerket streg, og hvor tit en
       lille imellem? Valgt saa det matcher rigtige bureter i hver
       stoerrelse - en 30 mL buret har tal for hver 5 mL og streg for
       hver 1 mL, en 250 mL for hver 25 hhv. 5 mL, og saa videre. */
    function buretTrin(kap) {
        if (kap <= 50) return { label: 5, minor: 1 };
        if (kap <= 100) return { label: 10, minor: 2 };
        if (kap <= 250) return { label: 25, minor: 5 };
        return { label: 50, minor: 10 };
    }

    /* ----- Smaa tegnehjaelpere --------------------------------------- */
    function glasFyld(ctx, x0, y0, x1, y1) {
        var g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, "rgba(226, 240, 250, 0.10)");
        g.addColorStop(0.35, "rgba(226, 240, 250, 0.05)");
        g.addColorStop(1, "rgba(180, 205, 225, 0.13)");
        return g;
    }

    function glaskant(ctx, bredde) {
        ctx.strokeStyle = "rgba(198, 222, 240, 0.6)";
        ctx.lineWidth = bredde || 1.6;
        ctx.stroke();
    }

    /* Lodret hvid stribe, der faar glasset til at se rundt ud. */
    function genskin(ctx, x, y0, y1, bredde, styrke) {
        var g = ctx.createLinearGradient(x - bredde, 0, x + bredde, 0);
        g.addColorStop(0, "rgba(255, 255, 255, 0)");
        g.addColorStop(0.5, "rgba(255, 255, 255, " + (styrke || 0.28) + ")");
        g.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - bredde, y0, bredde * 2, y1 - y0);
    }

    function maerkat(ctx, tekst, x, y, farve, justering) {
        ctx.font = "700 18px Lexend, 'Segoe UI', sans-serif";
        var w = ctx.measureText(tekst).width + 16;
        var vx = justering === "hoejre" ? x - w : (justering === "midt" ? x - w / 2 : x);
        NK.rundtRekt(ctx, vx, y - 13, w, 26, 6);
        ctx.fillStyle = "rgba(16, 18, 24, 0.82)";
        ctx.fill();
        ctx.strokeStyle = farve;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        NK.tekst(ctx, tekst, vx + 8, y + 1, {
            font: "700 18px Lexend, 'Segoe UI', sans-serif",
            linje: "middle", farve: farve
        });
        return w;
    }

    /* ================================================================
       BAGGRUND: bordplade og vaeg
       ================================================================ */
    /* Baggrunden gaar langt ud til siderne, saa den ogsaa fylder laerredet,
       naar tegningen er lille (fane 4 tegner den under papirkortet). */
    function tegnBaggrund(ctx) {
        if (NK.Fotorum && NK.Fotorum.klar()) return;     /* motoren har tegnet fotoet af laboratoriet */
        var g = ctx.createLinearGradient(0, 0, 0, HOEJDE);
        g.addColorStop(0, "#191a22");
        g.addColorStop(0.62, "#20222c");
        g.addColorStop(0.64, "#2a2d39");
        g.addColorStop(1, "#1a1c24");
        ctx.fillStyle = g;
        ctx.fillRect(-4000, -200, BREDDE + 8000, HOEJDE + 400);

        /* Bordplade */
        ctx.fillStyle = "#33374a";
        ctx.fillRect(-4000, 646, BREDDE + 8000, 8);
        ctx.fillStyle = "#232633";
        ctx.fillRect(-4000, 654, BREDDE + 8000, HOEJDE);

        /* Blødt lys bag opstillingen */
        var r = ctx.createRadialGradient(226, 420, 20, 226, 420, 340);
        r.addColorStop(0, "rgba(120, 160, 200, 0.10)");
        r.addColorStop(1, "rgba(120, 160, 200, 0)");
        ctx.fillStyle = r;
        ctx.fillRect(-4000, -200, BREDDE + 8000, HOEJDE + 400);
    }

    /* ================================================================
       STATIV MED KLEMME
       ================================================================ */
    function tegnStativ(ctx) {
        /* Fod */
        NK.rundtRekt(ctx, 14, 604, 124, 20, 5);
        var g = ctx.createLinearGradient(0, 604, 0, 624);
        g.addColorStop(0, "#5c6274");
        g.addColorStop(1, "#343846");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "#22252f";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        /* Stang */
        NK.rundtRekt(ctx, 40, 92, 14, 514, 3);
        var s = ctx.createLinearGradient(40, 0, 54, 0);
        s.addColorStop(0, "#414659");
        s.addColorStop(0.4, "#6e7488");
        s.addColorStop(1, "#3a3e4e");
        ctx.fillStyle = s;
        ctx.fill();

        /* Klemme */
        NK.rundtRekt(ctx, 48, 196, 118, 15, 4);
        var k = ctx.createLinearGradient(0, 196, 0, 211);
        k.addColorStop(0, "#666c80");
        k.addColorStop(1, "#3a3e4e");
        ctx.fillStyle = k;
        ctx.fill();
        ctx.strokeStyle = "#252833";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        /* Kæbe om buretten */
        NK.rundtRekt(ctx, 158, 188, 26, 32, 6);
        ctx.fillStyle = "#4a4f61";
        ctx.fill();
        ctx.stroke();

        /* Skrue */
        ctx.beginPath();
        ctx.arc(58, 203, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#7b8199";
        ctx.fill();
        ctx.strokeStyle = "#2b2e39";
        ctx.stroke();
    }

    /* ================================================================
       BURETTEN
       ================================================================ */
    function tegnBuret(ctx, s) {
        var kap = s.kapacitet || 50;
        var i;

        /* Selve roeret */
        ctx.beginPath();
        ctx.moveTo(B_MIDT - B_HALV, B_TOP);
        ctx.lineTo(B_MIDT - B_HALV, B_KEGLE);
        ctx.lineTo(B_MIDT - 5, B_HANE);
        ctx.lineTo(B_MIDT + 5, B_HANE);
        ctx.lineTo(B_MIDT + B_HALV, B_KEGLE);
        ctx.lineTo(B_MIDT + B_HALV, B_TOP);
        ctx.closePath();
        ctx.fillStyle = glasFyld(ctx, B_MIDT - B_HALV, 0, B_MIDT + B_HALV, 0);
        ctx.fill();

        /* Vaesken i buretten: fra meniskens hoejde og ned */
        var brok = NK.klamp(s.V / kap, 0, 1);
        var menisk = B_SKALA_TOP + brok * (B_SKALA_BUND - B_SKALA_TOP);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(B_MIDT - B_HALV + 2, B_TOP);
        ctx.lineTo(B_MIDT - B_HALV + 2, B_KEGLE);
        ctx.lineTo(B_MIDT - 4, B_HANE);
        ctx.lineTo(B_MIDT + 4, B_HANE);
        ctx.lineTo(B_MIDT + B_HALV - 2, B_KEGLE);
        ctx.lineTo(B_MIDT + B_HALV - 2, B_TOP);
        ctx.closePath();
        ctx.clip();
        var v = ctx.createLinearGradient(B_MIDT - B_HALV, 0, B_MIDT + B_HALV, 0);
        v.addColorStop(0, "rgba(150, 205, 240, 0.55)");
        v.addColorStop(0.4, "rgba(205, 235, 250, 0.75)");
        v.addColorStop(1, "rgba(120, 175, 215, 0.6)");
        ctx.fillStyle = v;
        ctx.fillRect(B_MIDT - B_HALV, menisk, B_HALV * 2, B_HANE - menisk + 2);
        /* Menisk: en lille bue, som man aflaeser bunden af */
        ctx.beginPath();
        ctx.moveTo(B_MIDT - B_HALV, menisk - 4);
        ctx.quadraticCurveTo(B_MIDT, menisk + 5, B_MIDT + B_HALV, menisk - 4);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        /* Inddeling: 0 foroven, kapaciteten forneden. Talmaerkerne staar
           paa runde mL-tal (5, 10, 25 ...), ikke paa en brøkdel af
           kapaciteten - saa de er til at laese, uanset hvor stor
           buretten er. */
        var t = buretTrin(kap);
        ctx.textBaseline = "middle";
        for (i = 0; i * t.minor <= kap + 1e-9; i++) {
            var mL = i * t.minor;
            var y = B_SKALA_TOP + (mL / kap) * (B_SKALA_BUND - B_SKALA_TOP);
            var lang = (mL % t.label === 0);
            ctx.beginPath();
            ctx.moveTo(B_MIDT + B_HALV - (lang ? 11 : 6), y);
            ctx.lineTo(B_MIDT + B_HALV - 1, y);
            ctx.strokeStyle = lang ? "rgba(230, 242, 252, 0.85)" : "rgba(210, 230, 245, 0.45)";
            ctx.lineWidth = lang ? 1.3 : 0.9;
            ctx.stroke();
            if (lang) {
                NK.tekst(ctx, NK.tal(mL, 0), B_MIDT - B_HALV - 4, y, {
                    font: "600 10px 'Segoe UI', sans-serif",
                    justering: "right", linje: "middle",
                    farve: "rgba(215, 232, 245, 0.85)"
                });
            }
        }

        genskin(ctx, B_MIDT - 7, B_TOP + 4, B_KEGLE, 3, 0.22);
        ctx.beginPath();
        ctx.moveTo(B_MIDT - B_HALV, B_TOP);
        ctx.lineTo(B_MIDT - B_HALV, B_KEGLE);
        ctx.lineTo(B_MIDT - 5, B_HANE);
        ctx.lineTo(B_MIDT + 5, B_HANE);
        ctx.lineTo(B_MIDT + B_HALV, B_KEGLE);
        ctx.lineTo(B_MIDT + B_HALV, B_TOP);
        glaskant(ctx, 1.6);

        /* Aabning foroven */
        ctx.beginPath();
        ctx.ellipse(B_MIDT, B_TOP, B_HALV, 4.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(200, 225, 245, 0.35)";
        ctx.fill();
        glaskant(ctx, 1.4);

        /* Hanen */
        NK.rundtRekt(ctx, B_MIDT - 23, B_HANE, 46, 24, 6);
        var h = ctx.createLinearGradient(0, B_HANE, 0, B_HANE + 24);
        h.addColorStop(0, "rgba(226, 240, 250, 0.3)");
        h.addColorStop(1, "rgba(150, 180, 205, 0.25)");
        ctx.fillStyle = h;
        ctx.fill();
        glaskant(ctx, 1.5);

        /* Grebet drejer, naar hanen er aaben */
        ctx.save();
        ctx.translate(B_MIDT, B_HANE + 12);
        ctx.rotate(s.aaben ? Math.PI / 2 : 0);
        NK.rundtRekt(ctx, -6, -24, 12, 48, 5);
        ctx.fillStyle = s.aaben ? "#3fae72" : "#8d94a8";
        ctx.fill();
        ctx.strokeStyle = "rgba(12, 14, 20, 0.6)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#cdd4e2";
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* Spidsen */
        ctx.beginPath();
        ctx.moveTo(B_MIDT - 5, B_HANE + 24);
        ctx.lineTo(B_MIDT - 4, B_SPIDS + 22);
        ctx.lineTo(B_MIDT - 2.2, B_DRYP);
        ctx.lineTo(B_MIDT + 2.2, B_DRYP);
        ctx.lineTo(B_MIDT + 4, B_SPIDS + 22);
        ctx.lineTo(B_MIDT + 5, B_HANE + 24);
        ctx.closePath();
        ctx.fillStyle = "rgba(210, 232, 248, 0.22)";
        ctx.fill();
        glaskant(ctx, 1.3);

        /* Aflaesning ud for menisken */
        ctx.save();
        maerkat(ctx, NK.tal(s.V, 2) + " mL", B_MIDT + B_HALV + 10, menisk, "#f2c53d");
        ctx.restore();

        /* Hvad staar der i buretten - over roeret, saa den aldrig
           lander oven i aflaesningen ved menisken */
        if (s.titratorNavn) {
            maerkat(ctx, s.titratorNavn, B_MIDT, B_TOP - 30, "#7fc4f2", "midt");
        }
    }

    /* ================================================================
       BAEGERGLAS MED VAESKE
       ================================================================ */
    function baegerSti(ctx, indre) {
        var m = indre ? G_VAEG : 0;
        var x0 = G_VENSTRE + m, x1 = G_HOEJRE - m;
        var y0 = G_TOP + (indre ? 8 : 0), y1 = indre ? G_INDRE_BUND + 2 : G_BUND;
        var r = 12;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0, y1 - r);
        ctx.quadraticCurveTo(x0, y1, x0 + r, y1);
        ctx.lineTo(x1 - r, y1);
        ctx.quadraticCurveTo(x1, y1, x1, y1 - r);
        ctx.lineTo(x1, y0);
    }

    function tegnBaeger(ctx, s) {
        /* Glasset bagfra */
        baegerSti(ctx, false);
        ctx.closePath();
        ctx.fillStyle = glasFyld(ctx, G_VENSTRE, 0, G_HOEJRE, 0);
        ctx.fill();
        tegnBaegerVaeske(ctx, s);
        tegnBaegerFor(ctx, s);
    }

    /* Vaesken, skyerne, hvirvlerne og magnetstaven (klippet til indersiden) */
    function tegnBaegerVaeske(ctx, s) {
        var i;

        /* Vaesken */
        var kap = s.glasKapacitet || G_KAPACITET;
        var overflade = Apparat.overflade(s.rumfang, kap);
        ctx.save();
        baegerSti(ctx, true);
        ctx.closePath();
        ctx.clip();

        /* Farveloes vaeske er gennemsigtig. En indikator faar hvid bund under farven, saa den staar rigtigt */
        ctx.fillStyle = "rgba(176, 208, 232, 0.3)";
        ctx.fillRect(G_VENSTRE, overflade, G_HOEJRE - G_VENSTRE, G_BUND - overflade);
        ctx.fillStyle = "rgba(236, 243, 248, " + (s.farve ? Math.min(0.85, s.farve[3] * 1.1) : 0).toFixed(3) + ")";
        ctx.fillRect(G_VENSTRE, overflade, G_HOEJRE - G_VENSTRE, G_BUND - overflade);
        if (s.farve) {
            ctx.fillStyle = NK.Kemi.rgba(s.farve, 0.92);
            ctx.fillRect(G_VENSTRE, overflade, G_HOEJRE - G_VENSTRE, G_BUND - overflade);
        }

        /* Skyer af netop tilsat titrator - det lokale farveglimt */
        for (i = 0; s.skyer && i < s.skyer.length; i++) {
            var sky = s.skyer[i];
            var g = ctx.createRadialGradient(sky.x, sky.y, 1, sky.x, sky.y, sky.r);
            g.addColorStop(0, NK.Kemi.rgba(sky.farve, sky.styrke));
            g.addColorStop(1, NK.Kemi.rgba(sky.farve, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sky.x, sky.y, sky.r, 0, Math.PI * 2);
            ctx.fill();
        }

        /* Hvirvler fra magnetomroereren */
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.strokeStyle = "#dfeaf3";
        ctx.lineWidth = 1.6;
        for (i = 0; i < 3; i++) {
            var rr = 18 + i * 15;
            ctx.beginPath();
            ctx.ellipse(226, G_INDRE_BUND - 16, rr, rr * 0.28,
                Math.sin(s.omroering * 0.7 + i) * 0.12, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();

        /* Tragten i midten, naar der roeres rundt */
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.ellipse(226, overflade + 5, 30, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctx.fill();
        ctx.restore();

        /* Overfladen */
        ctx.beginPath();
        ctx.ellipse(226, overflade, (G_HOEJRE - G_VENSTRE) / 2 - G_VAEG, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.26)";
        ctx.fill();

        /* Ringe, hvor draaberne ramte */
        for (i = 0; s.ringe && i < s.ringe.length; i++) {
            var ring = s.ringe[i];
            ctx.beginPath();
            ctx.ellipse(ring.x, overflade, ring.r, ring.r * 0.3, 0, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255, 255, 255, " + ring.styrke.toFixed(3) + ")";
            ctx.lineWidth = 1.4;
            ctx.stroke();
        }
        ctx.restore();

        /* Magnetstaven paa bunden - bredden skifter, saa den ser ud
           til at dreje rundt */
        ctx.save();
        var bred = Math.abs(Math.cos(s.omroering)) * 30 + 6;
        NK.rundtRekt(ctx, 226 - bred / 2, G_INDRE_BUND - 12, bred, 9, 4.5);
        ctx.fillStyle = "#e6eaf2";
        ctx.fill();
        ctx.strokeStyle = "rgba(40, 50, 60, 0.5)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }

    /* Maalestreger paa glasset - rigtige mL, uanset skaleringen */
    function tegnBaegerStreger(ctx, s) {
        var i, kap = s.glasKapacitet || G_KAPACITET;
        var streg = NK.paenTrin(kap / 4);
        for (i = 1; i * streg < kap * 0.99; i++) {
            var mL = i * streg;
            var y = Apparat.overflade(mL, kap);
            ctx.beginPath();
            ctx.moveTo(G_VENSTRE + G_VAEG + 2, y);
            ctx.lineTo(G_VENSTRE + G_VAEG + (i % 2 === 0 ? 26 : 16), y);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            if (i % 2 === 0) {
                NK.tekst(ctx, NK.tal(mL, streg < 1 ? 1 : 0), G_VENSTRE + G_VAEG + 30, y, {
                    font: "600 9px 'Segoe UI', sans-serif",
                    linje: "middle", farve: "rgba(255, 255, 255, 0.5)"
                });
            }
        }
    }

    /* Glasset forfra (den tegnede figur) */
    function tegnBaegerFor(ctx, s) {
        var i;
        var kap = s.glasKapacitet || G_KAPACITET;

        /* Glasset forfra: kant, inddeling og genskin */
        baegerSti(ctx, false);
        glaskant(ctx, 2);

        /* Haeldetud */
        ctx.beginPath();
        ctx.moveTo(G_VENSTRE, G_TOP + 2);
        ctx.quadraticCurveTo(G_VENSTRE - 11, G_TOP - 3, G_VENSTRE - 3, G_TOP - 11);
        ctx.strokeStyle = "rgba(198, 222, 240, 0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();

        /* Maalestreger paa glasset - rigtige mL, uanset skaleringen */
        var streg = NK.paenTrin(kap / 4);
        for (i = 1; i * streg < kap * 0.99; i++) {
            var mL = i * streg;
            var y = Apparat.overflade(mL, kap);
            ctx.beginPath();
            ctx.moveTo(G_VENSTRE + G_VAEG + 2, y);
            ctx.lineTo(G_VENSTRE + G_VAEG + (i % 2 === 0 ? 26 : 16), y);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            if (i % 2 === 0) {
                NK.tekst(ctx, NK.tal(mL, streg < 1 ? 1 : 0), G_VENSTRE + G_VAEG + 30, y, {
                    font: "600 9px 'Segoe UI', sans-serif",
                    linje: "middle", farve: "rgba(255, 255, 255, 0.5)"
                });
            }
        }

        genskin(ctx, G_VENSTRE + 16, G_TOP + 12, G_BUND - 12, 5, 0.20);
        genskin(ctx, G_HOEJRE - 14, G_TOP + 12, G_BUND - 12, 3, 0.12);

        /* Kanten foroven */
        ctx.beginPath();
        ctx.ellipse(226, G_TOP, (G_HOEJRE - G_VENSTRE) / 2, 8, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(214, 234, 248, 0.7)";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    /* ================================================================
       MAGNETOMROERER
       ================================================================ */
    function tegnOmroerer(ctx, s) {
        NK.rundtRekt(ctx, 118, 612, 216, 36, 7);
        var g = ctx.createLinearGradient(0, 612, 0, 648);
        g.addColorStop(0, "#d8dce6");
        g.addColorStop(0.18, "#aeb5c6");
        g.addColorStop(1, "#5d6376");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "#2b2f3b";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        /* Pladen */
        ctx.beginPath();
        ctx.ellipse(226, 616, 74, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#c3c9d8";
        ctx.fill();

        /* Drejeknap */
        ctx.save();
        ctx.translate(306, 630);
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fillStyle = "#3b4050";
        ctx.fill();
        ctx.strokeStyle = "#20242e";
        ctx.stroke();
        ctx.rotate(s.omroering * 0.25);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -8);
        ctx.strokeStyle = "#f2c53d";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        /* Lampe */
        ctx.beginPath();
        ctx.arc(140, 630, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#3fae72";
        ctx.fill();
        ctx.shadowColor = "rgba(63, 174, 114, 0.8)";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        NK.tekst(ctx, "MAGNETOMRØRER", 158, 632, {
            font: "700 8px 'Segoe UI', sans-serif",
            linje: "middle", farve: "rgba(30, 34, 44, 0.7)"
        });
    }

    /* ================================================================
       ELEKTRODE OG pH-METER
       ================================================================ */
    function tegnElektrode(ctx, s, udenLedning) {
        var oeverst = 424, nederst = 584;
        var xTop = 268, xBund = 262;

        /* Ledning op til maaleren */
        if (!udenLedning) {
            ctx.beginPath();
            ctx.moveTo(xTop, oeverst + 4);
            ctx.bezierCurveTo(300, 400, 320, 396, 352, 392);
            ctx.strokeStyle = "#20242e";
            ctx.lineWidth = 4.5;
            ctx.lineCap = "round";
            ctx.stroke();
            ctx.strokeStyle = "#454b5c";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        /* Selve staven */
        ctx.beginPath();
        ctx.moveTo(xTop - 7, oeverst);
        ctx.lineTo(xBund - 6, nederst);
        ctx.lineTo(xBund + 6, nederst);
        ctx.lineTo(xTop + 7, oeverst);
        ctx.closePath();
        var g = ctx.createLinearGradient(xTop - 7, 0, xTop + 7, 0);
        g.addColorStop(0, "rgba(180, 200, 220, 0.35)");
        g.addColorStop(0.4, "rgba(240, 248, 255, 0.5)");
        g.addColorStop(1, "rgba(150, 175, 200, 0.35)");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "rgba(200, 222, 240, 0.6)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        /* Hoved med kabelsko */
        NK.rundtRekt(ctx, xTop - 10, oeverst - 20, 20, 22, 4);
        ctx.fillStyle = "#3b4050";
        ctx.fill();
        ctx.strokeStyle = "#20242e";
        ctx.stroke();

        /* Glaspaeren */
        ctx.beginPath();
        ctx.arc(xBund, nederst + 5, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 240, 250, 0.55)";
        ctx.fill();
        ctx.strokeStyle = "rgba(200, 222, 240, 0.7)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(xBund - 3, nederst + 2, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.fill();
    }

    function tegnPHmeter(ctx, s) {
        var x = 348, y = 286, b = 158, h = 112;

        NK.rundtRekt(ctx, x, y, b, h, 9);
        var g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "#454b5e");
        g.addColorStop(1, "#262a36");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "#191c25";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        /* Display */
        NK.rundtRekt(ctx, x + 12, y + 12, b - 24, 56, 5);
        ctx.fillStyle = "#0e1a14";
        ctx.fill();
        ctx.strokeStyle = "#0a0d12";
        ctx.stroke();

        var tekst = isFinite(s.pH) ? NK.tal(NK.klamp(s.pH, -1.99, 15.99), 2) : "--,--";
        NK.tekst(ctx, tekst, x + b - 20, y + 44, {
            font: "700 30px 'Cascadia Mono', Consolas, monospace",
            justering: "right", linje: "alphabetic",
            farve: "#6ef2a8"
        });
        NK.tekst(ctx, "pH", x + 22, y + 44, {
            font: "700 15px 'Segoe UI', sans-serif",
            farve: "rgba(110, 242, 168, 0.65)"
        });
        NK.tekst(ctx, "25,0 °C", x + b - 20, y + 62, {
            font: "600 9px 'Cascadia Mono', Consolas, monospace",
            justering: "right", farve: "rgba(110, 242, 168, 0.5)"
        });

        /* Et lille maerkat under displayet - ingen knapper. Instrumentet
           skal se ud som noget, man laeser af, ikke noget, man klikker
           paa. */
        NK.tekst(ctx, "pH-METER", x + b / 2, y + 90, {
            font: "700 9px 'Segoe UI', sans-serif",
            justering: "center", farve: "rgba(255, 255, 255, 0.25)"
        });
    }

    /* ================================================================
       DRAABER
       ================================================================ */
    function tegnDraaber(ctx, s) {
        if (!s.draaber) return;
        for (var i = 0; i < s.draaber.length; i++) {
            var d = s.draaber[i];
            var r = d.r || 4;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y - r * 1.7);
            ctx.quadraticCurveTo(d.x + r, d.y - r * 0.4, d.x + r, d.y);
            ctx.arc(d.x, d.y, r, 0, Math.PI);
            ctx.quadraticCurveTo(d.x - r, d.y - r * 0.4, d.x, d.y - r * 1.7);
            ctx.closePath();
            var g = ctx.createLinearGradient(d.x - r, d.y - r, d.x + r, d.y + r);
            g.addColorStop(0, "rgba(235, 248, 255, 0.95)");
            g.addColorStop(1, "rgba(150, 195, 230, 0.85)");
            ctx.fillStyle = g;
            ctx.fill();
        }
    }

    /* ================================================================
       FOTOUDSTYRET (19. dec. 2026)
       ================================================================ */
    function stativ(ctx, S, retning, ks, maalX) {
        var fb = S.f1 - S.f0, fh = fb * 32 / 424, kl = BIL.klemme, ky = S.klemme - KL.h / 2 * ks;
        skygge(ctx, (S.f0 + S.f1) / 2, BORD, fb);
        ctx.drawImage(BIL.stang, S.x - 6, S.top, 12, BORD - S.top - fh * 0.5);
        ctx.drawImage(BIL.fod, S.f0, BORD - fh, fb, fh);
        /* Muffen om stangen og armen hen mod buretten eller elektroden; baandet tegnes foran */
        ctx.save();
        ctx.translate(S.x, 0);
        ctx.scale(retning, 1);
        var aV = (131 - 94) * ks, aH = Math.abs(maalX - S.x) - (480 - 350) * ks;
        ctx.drawImage(kl, 0, 0, 131, KL.h, -94 * ks, ky, 131 * ks, KL.h * ks);
        ctx.drawImage(kl, 146, 0, 168, KL.h, aV - 0.5, ky, Math.max(1, aH - aV + 1), KL.h * ks);
        ctx.restore();
    }
    function baand(ctx, x, y, retning, ks) {
        ctx.save();
        ctx.translate(x, 0);
        ctx.scale(retning, 1);
        ctx.drawImage(BIL.klemme, 350, 0, 210, KL.h, -130 * ks, y - KL.h / 2 * ks, 210 * ks, KL.h * ks);
        ctx.restore();
    }

    function tegnBuretBil(ctx, s) {
        var kap = s.kapacitet || 50;
        var i;
        var brok = NK.klamp(s.V / kap, 0, 1);
        var menisk = B_SKALA_TOP + brok * (B_SKALA_BUND - B_SKALA_TOP);

        /* Vaesken bag glasset, klippet til indersiden */
        ctx.save();
        ctx.beginPath();
        BUR_IND.forEach(function (p, j) { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = "rgba(150, 196, 236, 0.62)";
        ctx.fillRect(B_MIDT - B_HALV, menisk, B_HALV * 2, B_DRYP - menisk + 2);
        ctx.restore();

        /* Glasset i fire skiver */
        SKIVER.forEach(function (k) {
            ctx.drawImage(BIL.buret, 0, k[0] - 14, 144, k[1] - k[0], bx(440), k[2], 144 * FB, k[3] - k[2] + 0.5);
        });

        /* Menisk: en lille bue, som man aflaeser bunden af */
        ctx.beginPath();
        ctx.moveTo(bx(IV), menisk - 4);
        ctx.quadraticCurveTo(B_MIDT, menisk + 4, bx(IH), menisk - 4);
        ctx.strokeStyle = "rgba(235, 245, 252, 0.9)";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        /* Inddeling: 0 foroven, kapaciteten forneden */
        var t = buretTrin(kap);
        for (i = 0; i * t.minor <= kap + 1e-9; i++) {
            var mL = i * t.minor;
            var y = B_SKALA_TOP + (mL / kap) * (B_SKALA_BUND - B_SKALA_TOP);
            var lang = (mL % t.label === 0);
            ctx.beginPath();
            ctx.moveTo(bx(IH) - (lang ? 11 : 6), y);
            ctx.lineTo(bx(IH), y);
            ctx.strokeStyle = lang ? "rgba(244, 249, 253, 0.9)" : "rgba(244, 249, 253, 0.6)";
            ctx.lineWidth = lang ? 1.4 : 1;
            ctx.stroke();
            if (lang) {
                NK.tekst(ctx, NK.tal(mL, 0), B_MIDT - B_HALV - 5, y, {
                    font: "600 12px Lexend, 'Segoe UI', sans-serif",
                    justering: "right", linje: "middle",
                    farve: "rgba(232, 240, 247, 0.95)"
                });
            }
        }
        baand(ctx, B_MIDT, ST1.klemme, 1, KL.s);

        /* Grebet: vandret er lukket, og langs roeret er aabent */
        ctx.save();
        ctx.translate(B_MIDT, HANE_M);
        ctx.rotate(s.aaben ? -Math.PI / 2 : 0);
        ctx.drawImage(s.aaben ? BIL.greb_lys : BIL.greb, -GREB.b / 2, -GREB.h / 2, GREB.b, GREB.h);
        ctx.restore();

        if (s.titratorNavn) maerkat(ctx, s.titratorNavn, B_MIDT, B_TOP - 30, "#7fc4f2", "midt");
    }

    function tegnOmroererBil(ctx) {
        skygge(ctx, 226, BORD, OMR.b);
        ctx.drawImage(BIL.omroerer, 226 - OMR.b / 2, BORD - OMR.h, OMR.b, OMR.h);
    }

    function tegnBaegerGlasBil(ctx, s) {
        ctx.drawImage(BIL.baeger, 226 - BG.midt * BG.b, G_BUND + 1 - BG.h, BG.b, BG.h);
        tegnBaegerStreger(ctx, s);
    }

    /* Ledningen fra pH-metrets stik i en bue ned til elektrodens haette, og elektroden */
    function tegnElektrodeBil(ctx) {
        var sy = PH.y + PH.stikY * PH.h + 2;
        ctx.save();
        ctx.lineCap = "round";
        [["#0c0d10", 5], ["#34383f", 1.6]].forEach(function (f) {
            ctx.beginPath();
            ctx.moveTo(PH.x, sy);
            ctx.bezierCurveTo(PH.x, sy - 34, 350, sy - 30, 346, sy + 40);
            ctx.bezierCurveTo(338, sy + 190, 352, EL.top - 60, 318, EL.top - 34);
            ctx.bezierCurveTo(290, EL.top - 18, EL.x, EL.top - 44, EL.x, EL.top + 4);
            ctx.strokeStyle = f[0];
            ctx.lineWidth = f[1];
            ctx.stroke();
        });
        ctx.restore();
        var b = EL.l * 68 / 737;
        ctx.drawImage(BIL.elektrode, EL.x - b / 2, EL.top, b, EL.l);
    }

    function tegnPHmeterBil(ctx, s) {
        var x = PH.x - PH.b / 2, d0 = x + PH.dV * PH.b, d1 = x + PH.dH * PH.b, dy0 = PH.y + PH.dT * PH.h, dy1 = PH.y + PH.dB * PH.h;
        ctx.drawImage(BIL.phmeter, x, PH.y, PH.b, PH.h);
        var tekst = isFinite(s.pH) ? NK.tal(NK.klamp(s.pH, -1.99, 15.99), 2) : "--,--";
        NK.tekst(ctx, "pH", d0 + 7, dy0 + 17, { font: "700 15px Lexend, 'Segoe UI', sans-serif", linje: "middle", farve: "#26331f" });
        ctx.save();
        ctx.fillStyle = "#1a2417";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var px = 34;
        ctx.font = "700 " + px + "px Consolas, 'Courier New', monospace";
        var b = ctx.measureText(tekst).width, plads = (d1 - d0) * 0.92;
        if (b > plads) ctx.font = "700 " + (px * plads / b) + "px Consolas, 'Courier New', monospace";
        ctx.fillText(tekst, (d0 + d1) / 2, dy0 + (dy1 - dy0) * 0.6);
        ctx.restore();
    }

    /* ================================================================
       SAMLET TEGNING
       ================================================================ */
    /* s = { V, kapacitet, rumfang, pH, farve, aaben, omroering,
            draaber, ringe, skyer, titratorNavn, proeveNavn } */
    Apparat.tegn = function (ctx, b, h, s) {
        var m = Apparat.skala(b, h);
        ctx.save();
        ctx.translate(m.dx, m.dy);
        ctx.scale(m.s, m.s);

        tegnBaggrund(ctx);
        if (Apparat.bilKlar()) {
            /* Fotoudstyret: elektroden staar i vaesken bag glasset */
            stativ(ctx, ST1, 1, KL.s, B_MIDT);
            stativ(ctx, ST2, -1, KL.sE, EL.x);
            tegnBuretBil(ctx, s);
            tegnOmroererBil(ctx);
            tegnDraaber(ctx, s);
            tegnBaegerVaeske(ctx, s);
            tegnElektrodeBil(ctx);
            baand(ctx, EL.x, ST2.klemme, -1, KL.sE);
            tegnPHmeterBil(ctx, s);
            tegnBaegerGlasBil(ctx, s);
            /* Aflaesningen ud for menisken, oven paa ledningen */
            maerkat(ctx, NK.tal(s.V, 2) + " mL", B_MIDT + B_HALV + 10,
                B_SKALA_TOP + NK.klamp(s.V / (s.kapacitet || 50), 0, 1) * (B_SKALA_BUND - B_SKALA_TOP), "#f2c53d");
        } else {
            tegnStativ(ctx);
            tegnPHmeter(ctx, s);
            tegnBuret(ctx, s);
            tegnDraaber(ctx, s);
            tegnOmroerer(ctx, s);
            tegnBaeger(ctx, s);
            tegnElektrode(ctx, s);
        }

        /* Navneskilt under bordet */
        if (s.proeveNavn) {
            maerkat(ctx, s.proeveNavn, 226, 668, "#7ee0a8", "midt");
        }

        ctx.restore();
    };
}());
