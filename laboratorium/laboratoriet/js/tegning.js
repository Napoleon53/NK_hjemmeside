/* =====================================================================
   tegning.js - tegning af bordet, udstyret og vaeskerne

   Alt tegnes paa et fast tegnebord (NK.Scene.BREDDE x HOEJDE), som
   bordet skalerer ind i laerredet. Funktionerne her kender kun
   genstande af den form, bord.js laver: { type, p, anker, indhold, ... }.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var Stof = NK.Stof;
    var T = {};
    NK.Tegning = T;

    function S() { return NK.Scene; }

    /* ----- Baggrund: vaeg, loft, hylde, bordplade ------------------------ */
    T.tegnBaggrund = function (ctx, v) {
        var Sc = S(), BORD = Sc.BORD, BREDDE = Sc.BREDDE, HOEJDE = Sc.HOEJDE;
        /* K10: et bord set ovenfra har hverken vaeg, loft, hylder eller
           forkant - kun bordpladen (BORD_VALG.plan = "ovenfra") */
        if (Sc.PLAN === "ovenfra") { T.tegnBordOvenfra(ctx); return; }
        var g = ctx.createLinearGradient(0, 0, 0, BORD);
        g.addColorStop(0, "#1b1f26");
        g.addColorStop(1, "#2b3039");
        ctx.fillStyle = g;
        ctx.fillRect(-2000, -2000, BREDDE + 4000, BORD + 2000);

        /* Fliser paa vaeggen bag bordet */
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
        ctx.fillRect(-2000, 300, BREDDE + 4000, BORD - 300);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var y = 300; y < BORD; y += 40) { ctx.moveTo(-2000, y); ctx.lineTo(3200, y); }
        for (var x = -2000; x < 3200; x += 40) { ctx.moveTo(x, 300); ctx.lineTo(x, BORD); }
        ctx.stroke();
        ctx.restore();

        var lys = ctx.createRadialGradient(BREDDE / 2, 40, 20, BREDDE / 2, 40, 680);
        lys.addColorStop(0, "rgba(255, 244, 220, 0.09)");
        lys.addColorStop(1, "rgba(255, 244, 220, 0)");
        ctx.fillStyle = lys;
        ctx.fillRect(-2000, -2000, BREDDE + 4000, BORD + 2000);

        /* Loft med lysstofroer */
        ctx.fillStyle = "#2c3139";
        ctx.fillRect(-2000, -2000, BREDDE + 4000, 2030);
        ctx.fillStyle = "rgba(255, 248, 225, 0.6)";
        NK.rundtRekt(ctx, BREDDE / 2 - 400, 36, 800, 5, 2.5);
        ctx.fill();
        NK.skaer(ctx, BREDDE / 2, 42, 190, "rgba(255, 248, 225, 0.1)");

        /* Hylderne */
        (Sc.HYLDER || (Sc.HYLDE ? [Sc.HYLDE] : [])).forEach(function (H) {
            ctx.fillStyle = "#6b4a2c";
            ctx.fillRect(H.x0, H.y, H.x1 - H.x0, 7);
            ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
            ctx.fillRect(H.x0, H.y, H.x1 - H.x0, 1.5);
            ctx.fillStyle = "#4a3320";
            for (var hx = H.x0 + 10; hx < H.x1 - 12; hx += 180) ctx.fillRect(hx, H.y + 7, 5, 14);
            ctx.fillRect(H.x1 - 15, H.y + 7, 5, 14);
        });

        if (v && v.plakat) T.tegnPlakat(ctx, v.plakat);

        /* Bordplade og forkant. Med dybde (Sc.DYBDE) er pladen en flade fra
           bagkanten (BORD) ned til forkanten (Sc.FORKANT), som man ser lidt
           ovenfra; uden dybde er den en smal kant som foer. */
        var FORKANT = Sc.FORKANT === undefined ? BORD : Sc.FORKANT;
        if (FORKANT > BORD) {
            var pl = ctx.createLinearGradient(0, BORD, 0, FORKANT);
            pl.addColorStop(0, "#2f343e");
            pl.addColorStop(1, "#3a3f4a");
            ctx.fillStyle = pl;
            ctx.fillRect(-2000, BORD, BREDDE + 4000, FORKANT - BORD);
            /* Skygge, hvor vaeggen moeder pladen */
            var sk = ctx.createLinearGradient(0, BORD, 0, BORD + 10);
            sk.addColorStop(0, "rgba(0, 0, 0, 0.28)");
            sk.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = sk;
            ctx.fillRect(-2000, BORD, BREDDE + 4000, 10);
        }
        ctx.fillStyle = "#3b404b";
        ctx.fillRect(-2000, FORKANT, BREDDE + 4000, 9);
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(-2000, FORKANT, BREDDE + 4000, 1.5);
        var f = ctx.createLinearGradient(0, FORKANT + 9, 0, HOEJDE);
        f.addColorStop(0, "#23262e");
        f.addColorStop(1, "#16181d");
        ctx.fillStyle = f;
        ctx.fillRect(-2000, FORKANT + 9, BREDDE + 4000, 2000);

        /* F84: under scenens bund er der gulv. Et vindue, der er hoejere
           end scenen, viser et stykke under den (lodret: "midt", altsaa
           proevebordet og proeverummet), og dér fortsatte skabsfronten,
           mens Kemichael sluttede ved gulvet - saa saa han afskaaret ud.
           Gulvet ligger ved Sc.GULV (standard scenens bund) og tegnes OVEN
           PAA skabet fra dén linje og ned, saa intet inden for scenen
           aendrer sig: et forsoeg med scenen i bunden (lodret: "bund") ser
           det aldrig. */
        var GULV = Sc.GULV === undefined ? HOEJDE : Sc.GULV;
        if (GULV > FORKANT + 9) {
            ctx.fillStyle = "#0e0f12";
            ctx.fillRect(-2000, GULV, BREDDE + 4000, 7);
            ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
            ctx.fillRect(-2000, GULV + 7, BREDDE + 4000, 1);
            var gf = ctx.createLinearGradient(0, GULV + 8, 0, GULV + 180);
            gf.addColorStop(0, "#37332e");
            gf.addColorStop(1, "#211f1c");
            ctx.fillStyle = gf;
            ctx.fillRect(-2000, GULV + 8, BREDDE + 4000, 2000);
        }
    };

    /* Plakaten med sikkerhedsreglerne. p: { x, y, regel: 0-3 (fremhaevet) }.
       F59: den fylder mindre end foer, men skriften er 1 px stoerre, og
       punkterne er korte. Maalene regnes ud af skriften (T.plakatMaal):
       bredden efter den laengste regel (inden for PL.min-PL.maks), og kan
       en regel alligevel ikke staa paa én linje, brydes den, og plakaten
       bliver hoejere. Kemichael og bordet spoerger plakatMaal om stoerrelsen
       (bord.plakatRekt), saa ingen har 132 x 128 skrevet ind. */
    T.PLAKAT_REGLER = ["Brug briller og kittel", "Ingen mad i laboratoriet", "Ingen åben ild"];
    var PL = { min: 112, maks: 156, hoved: 21, top: 13, linje: 12, mellem: 4, bund: 8, venstre: 23, hoejre: 7,
               font: "600 9.5px 'Segoe UI', sans-serif" };
    var plakatMaal = null;
    T.plakatMaal = function () {
        if (plakatMaal) return plakatMaal;
        var c = document.createElement("canvas").getContext("2d");
        c.font = PL.font;
        var bredest = 0;
        T.PLAKAT_REGLER.forEach(function (r) { bredest = Math.max(bredest, c.measureText(r).width); });
        var b = Math.round(NK.klamp(bredest + PL.venstre + PL.hoejre, PL.min, PL.maks));
        var plads = b - PL.venstre - PL.hoejre, n = 0;
        var linjer = T.PLAKAT_REGLER.map(function (r) {
            var ud = [], linje = "";
            r.split(" ").forEach(function (o) {
                var proev = linje ? linje + " " + o : o;
                if (linje && c.measureText(proev).width > plads) { ud.push(linje); linje = o; } else linje = proev;
            });
            ud.push(linje);
            n += ud.length;
            return ud;
        });
        var h = PL.hoved + PL.top + (n - 1) * PL.linje + (linjer.length - 1) * PL.mellem + PL.bund;
        plakatMaal = { b: b, h: Math.round(h), linjer: linjer };
        return plakatMaal;
    };

    T.tegnPlakat = function (ctx, p) {
        var m = T.plakatMaal(), b = m.b, h = m.h;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(p.x + 3, p.y + 3, b, h);
        ctx.fillStyle = "#e8ecef";
        ctx.fillRect(p.x, p.y, b, h);
        ctx.fillStyle = "#2b7d51";
        ctx.fillRect(p.x, p.y, b, PL.hoved);
        NK.tekst(ctx, "SIKKERHED", p.x + b / 2, p.y + 15, { font: "800 12px 'Segoe UI', sans-serif", justering: "center", farve: "#ffffff" });
        var y = p.y + PL.hoved + PL.top;
        m.linjer.forEach(function (ls, i) {
            var frem = p.regel === i + 1, farve = frem ? "#a33529" : "#2f343b";
            ctx.fillStyle = farve;
            ctx.beginPath();
            ctx.arc(p.x + 12, y - 3.5, 6.5, 0, Math.PI * 2);
            ctx.fill();
            NK.tekst(ctx, String(i + 1), p.x + 12, y, { font: "800 9px 'Segoe UI', sans-serif", justering: "center", farve: "#ffffff" });
            ls.forEach(function (l, k) {
                NK.tekst(ctx, l, p.x + PL.venstre, y + k * PL.linje, { font: PL.font, farve: farve });
            });
            y += ls.length * PL.linje + PL.mellem;
        });
        ctx.restore();
    };

    /* F57: vaeguret. u: { x, y, r }, minutter siden midnat. Med musen over
       staar der, hvad et klik goer. */
    T.tegnUr = function (ctx, u, minutter, over) {
        var i;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.beginPath();
        ctx.arc(u.x + 2.5, u.y + 3, u.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#eef1f3";
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = over ? "#f2c53d" : "#1c2026";
        ctx.stroke();
        ctx.strokeStyle = "#39404a";
        for (i = 0; i < 12; i++) {
            var va = i * Math.PI / 6, lang = i % 3 === 0 ? 7 : 5;
            ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.2;
            ctx.beginPath();
            ctx.moveTo(u.x + Math.cos(va) * (u.r - 3), u.y + Math.sin(va) * (u.r - 3));
            ctx.lineTo(u.x + Math.cos(va) * (u.r - lang), u.y + Math.sin(va) * (u.r - lang));
            ctx.stroke();
        }
        var min = minutter % 60, tim = (minutter / 60) % 12;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#1c2026";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(u.x + Math.sin(tim / 12 * Math.PI * 2) * u.r * 0.48, u.y - Math.cos(tim / 12 * Math.PI * 2) * u.r * 0.48);
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(u.x + Math.sin(min / 60 * Math.PI * 2) * u.r * 0.74, u.y - Math.cos(min / 60 * Math.PI * 2) * u.r * 0.74);
        ctx.stroke();
        ctx.fillStyle = "#c0392b";
        ctx.beginPath();
        ctx.arc(u.x, u.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* Skiltet under uret, naar musen er over det. Tegnes oeverst, saa
       intet paa bordet daekker det. */
    T.tegnUrSkilt = function (ctx, u, tekst) {
        ctx.save();
        ctx.font = "700 13px 'Segoe UI', sans-serif";
        var b = ctx.measureText(tekst).width + 16, h = 24;
        var x = NK.klamp(u.x - b / 2, 4, S().BREDDE - b - 4), y = u.y + u.r + 8;
        ctx.fillStyle = "rgba(20, 22, 28, 0.92)";
        ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
        ctx.lineWidth = 1.5;
        NK.rundtRekt(ctx, x, y, b, h, 7);
        ctx.fill();
        ctx.stroke();
        NK.tekst(ctx, tekst, x + b / 2, y + h / 2 + 0.5, { font: "700 13px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#f7f0c8" });
        ctx.restore();
    };

    /* F43: den store pil paa vaeggen til naeste del eller rum. Den
       blinker - to groenne toner og en glorie, der aander - saa det er
       tydeligt, at man skal videre. p: { x, y, b, h, tekst } */
    T.tegnPil = function (ctx, p, tid, over) {
        var puls = 0.5 + 0.5 * Math.sin(tid * 5);
        var x = p.x, y = p.y, b = p.b, h = p.h, spids = h * 0.6;
        var ky = y + h * 0.2, kh = h * 0.6;
        ctx.save();
        ctx.shadowColor = "rgba(82, 214, 145, " + (0.35 + 0.55 * puls) + ")";
        ctx.shadowBlur = 8 + 16 * puls;
        ctx.fillStyle = over ? "#4cc584" : (puls > 0.5 ? "#3fae72" : "#2b8a57");
        ctx.beginPath();
        ctx.moveTo(x, ky);
        ctx.lineTo(x + b - spids, ky);
        ctx.lineTo(x + b - spids, y);
        ctx.lineTo(x + b, y + h / 2);
        ctx.lineTo(x + b - spids, y + h);
        ctx.lineTo(x + b - spids, ky + kh);
        ctx.lineTo(x, ky + kh);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(236, 255, 244, " + (0.7 + 0.3 * puls) + ")";
        ctx.stroke();
        NK.tekst(ctx, p.tekst || "Videre", x + (b - spids) / 2 + 6, y + h / 2 + 0.5,
            { font: "800 15px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#ffffff" });
        ctx.restore();
    };

    T.skygge = function (ctx, x, rx, alfa, y) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, " + (alfa === undefined ? 0.35 : alfa) + ")";
        ctx.beginPath();
        ctx.ellipse(x, (y === undefined ? S().BORD : y) + 3, rx, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* Stiplet, pulserende ramme om det, eleven kan bruge nu. */
    /* Den stiplede ramme. Har genstanden en tegnet silhuet, foelger
       rammen den i stedet for at vaere en kasse om den: en konisk kolbe
       skal ikke se ud, som om man kan ramme dens oeverste hjoerner, for
       det kan man ikke (bord.inden spoerger den samme silhuet). */
    T.tegnMarkering = function (ctx, r, tid, farve, gg) {
        var form = gg ? T.markeringsForm(gg) : null;
        ctx.save();
        ctx.globalAlpha = 0.5 + 0.35 * Math.sin(tid * 4);
        ctx.strokeStyle = farve || "#f2c53d";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -tid * 12;
        if (form) NK.polySti(ctx, form);
        else NK.rundtRekt(ctx, r.x - 6, r.y - 6, r.b + 12, r.h + 12, 9);
        ctx.stroke();
        ctx.restore();
    };

    /* Silhuetten at tegne rammen efter, eller null. Samme regel som
       bord.inden: et omdrejningslegeme uden etiket over indersiden. */
    T.markeringsForm = function (gg) {
        var t = gg && gg.type;
        if (!t || !t.indre || t.vindue || t.rund === false) return null;
        return NK.udvidPoly(T.indreVerden(gg), 11 * (gg.skala || 1));
    };

    /* ----- Vaesker ---------------------------------------------------------- */
    function boelgeLinje(ctx, x0, x1, niveau, boelge, tid, fase) {
        ctx.moveTo(x0, niveau);
        for (var x = x0; x <= x1; x += 4) {
            ctx.lineTo(x, niveau + Math.sin(x * 0.12 + tid * 10 + fase) * boelge + Math.sin(x * 0.05 - tid * 6.5) * boelge * 0.6);
        }
    }

    /* Lysvejen gennem vaesken i hoejden y, i reagensglas-enheder: den
       foelger indersidens bredde dér. En konisk kolbe er godt dobbelt saa
       bred forneden som i gennemsnit, saa lyset gaar dobbelt saa langt
       gennem bunden, og bunden staar dobbelt saa moerk. Det er den samme
       Lambert-Beer, der giver et baegerglas set ovenfra sin dybde
       (NK.Udstyr.vejOvenfra) - her bare vandret og hoejde for hoejde.
       Giver null, hvis glasset er lige i siderne og farven altsaa er den
       samme hele vejen ned. */
    T.vejVedY = function (gg, verden) {
        var U = NK.Udstyr, t = gg.type, g = t.grund || t;
        var m = U.maal(g);
        if (!m || !(m.wMid > 0) || !verden) return null;
        var wMid = m.wMid * (gg.skala || 1);
        var vej = t.vejlaengde || 1;
        function ved(y) {
            var kant = U.kanter(verden, y);
            return kant ? vej * (kant.x1 - kant.x0) / wMid : vej;
        }
        /* Er glasset lige i siderne, er der intet at tegne forskelligt */
        var y0 = Infinity, y1 = -Infinity;
        verden.forEach(function (p) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
        var a = ved(y0 + (y1 - y0) * 0.15), b = ved(y1 - (y1 - y0) * 0.15);
        return Math.abs(a - b) > 0.1 * Math.max(a, b, 0.01) ? ved : null;
    };

    /* Ét vaeskelag i beholderen fra overfladen 'niveau' ned til 'bund'
       (eller polygonens bund). verden: indersiden paa tegnebordet.
       opt.farveVedY(y): farven i hoejden y, naar glasset ikke er lige i
       siderne. Saa bygges overgangen af flere stop i stedet for ét.
       opt.fase: boelgens fase, saa to overflader i det samme glas (M14)
       ikke svinger i takt. */
    T.tegnLag = function (ctx, verden, niveau, bund, farve, opt) {
        opt = opt || {};
        if (!farve) return;
        var x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        verden.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
        var slut = bund === null || bund === undefined ? y1 + 6 : bund;
        ctx.save();
        NK.polySti(ctx, verden);
        ctx.clip();
        ctx.beginPath();
        boelgeLinje(ctx, x0 - 4, x1 + 6, niveau, opt.boelge || 0, opt.tid || 0, opt.fase || 0);
        ctx.lineTo(x1 + 6, slut);
        ctx.lineTo(x0 - 4, slut);
        ctx.closePath();
        var g = ctx.createLinearGradient(0, niveau, 0, slut);
        if (opt.farveVedY && slut - niveau > 6) {
            /* Fem stop raekker: farven aendrer sig jaevnt med bredden */
            for (var n = 0; n <= 4; n++) {
                var f = n / 4;
                var fv = opt.farveVedY(niveau + (slut - niveau) * f) || farve;
                g.addColorStop(f, NK.css(fv, 0.9 + 0.2 * f));
            }
        } else {
            g.addColorStop(0, NK.css(farve, 0.9));
            g.addColorStop(1, NK.css(farve, 1.1));
        }
        ctx.fillStyle = g;
        ctx.fill();
        if (opt.uklar > 0.01 && opt.uklarFarve) {
            ctx.fillStyle = NK.css(opt.uklarFarve, NK.klamp(opt.uklar, 0, 1) * 0.8);
            ctx.fill();
        }
        ctx.strokeStyle = "rgba(255, 255, 255, " + (opt.kant === undefined ? 0.3 : opt.kant) + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x0, niveau);
        ctx.lineTo(x1, niveau);
        ctx.stroke();
        ctx.restore();
    };

    /* Hele vaesken: den blandede oploesning og et ublandet lag i toppen
       (eller i bunden, opt.lagBund). Returnerer overfladen. */
    T.tegnVaeske = function (ctx, verden, arealTot, arealSol, solFarve, lagFarve, opt) {
        opt = opt || {};
        if (arealTot <= 2 || !solFarve) return null;
        var top = NK.vaeskeNiveau(verden, arealTot);
        T.tegnLag(ctx, verden, top, null, solFarve, { boelge: opt.boelge, tid: opt.tid, uklar: opt.uklar, uklarFarve: opt.uklarFarve, kant: 0.35, farveVedY: opt.farveVedY });
        if (lagFarve && arealTot - arealSol > 6) {
            var x0 = Infinity, x1 = -Infinity, yBund = -Infinity;
            verden.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); yBund = Math.max(yBund, p.y); });
            var fra, til;
            if (opt.lagBund) {
                var hLag = yBund - NK.vaeskeNiveau(verden, arealTot - arealSol);
                fra = yBund;
                til = Math.max(top, yBund - hLag - 14);
            } else {
                var solNiv = arealSol > 2 ? NK.vaeskeNiveau(verden, arealSol) : top + 40;
                fra = top;
                til = Math.max(solNiv + 10, top + 8);
            }
            ctx.save();
            NK.polySti(ctx, verden);
            ctx.clip();
            var g = ctx.createLinearGradient(0, fra, 0, til);
            g.addColorStop(0, NK.css(lagFarve, 1));
            g.addColorStop(0.5, NK.css(lagFarve, 0.8));
            g.addColorStop(1, NK.css(lagFarve, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(x0 - 4, Math.max(top, Math.min(fra, til)));
            ctx.lineTo(x1 + 4, Math.max(top, Math.min(fra, til)));
            ctx.lineTo(x1 + 4, Math.max(fra, til) + 2);
            ctx.lineTo(x0 - 4, Math.max(fra, til) + 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        return top;
    };

    /* To vaeskefaser i det samme glas (M14). Den letteste ligger oeverst,
       og graensefladen ligger, hvor den nederste fases rumfang slutter.

       Raekkefoelgen er vigtig: den oeverste fase tegnes FOERST og hele
       vejen ned, og saa tegnes den nederste oven paa den fra
       graensefladen og ned. Saa er graensefladen den nederste fases egen
       boelgede overflade, og den kan ses. Tegnes de den anden vej, skjuler
       den oeverste fases lige underkant boelgen.

       Naar der rystes, blandes faserne op i et baand om graensefladen, saa
       det kan ses, at det er en emulsion og ikke to rolige lag. Baandet er
       kun tegning: fordelingen sker i beholder.js.

       faser: NK.Beholder.faser(gg), oeverste foerst. Returnerer overfladen. */
    T.tegnFaser = function (ctx, gg, verden, faser, opt) {
        opt = opt || {};
        var t = gg.type, Vtot = 0, i;
        for (i = 0; i < faser.length; i++) Vtot += faser[i].V;
        if (Vtot <= 0.02) return null;
        var B = NK.Beholder;
        var top = NK.vaeskeNiveau(verden, Vtot * t.mlPrAreal);
        var ned = faser[faser.length - 1];
        var graense = NK.vaeskeNiveau(verden, ned.V * t.mlPrAreal);
        var fOev = B.faseFarve(gg, faser[0]);
        var fNed = B.faseFarve(gg, ned);
        var uro = NK.klamp((opt.boelge || 0) / 1.5, 0, 1);
        T.tegnLag(ctx, verden, top, null, fOev, { boelge: opt.boelge, tid: opt.tid, kant: 0.35 });
        T.tegnLag(ctx, verden, graense, null, fNed, { boelge: (opt.boelge || 0) * 1.4, tid: opt.tid, fase: 2.1, kant: 0.5 });
        if (uro > 0.05) {
            var x0 = Infinity, x1 = -Infinity;
            verden.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); });
            var h = 5 + 16 * uro;
            var bl = { r: (fOev.r + fNed.r) / 2, g: (fOev.g + fNed.g) / 2, b: (fOev.b + fNed.b) / 2 };
            ctx.save();
            NK.polySti(ctx, verden);
            ctx.clip();
            var gr = ctx.createLinearGradient(0, graense - h, 0, graense + h);
            gr.addColorStop(0, NK.css(bl, 0));
            gr.addColorStop(0.5, NK.css(bl, 0.6 * uro));
            gr.addColorStop(1, NK.css(bl, 0));
            ctx.fillStyle = gr;
            ctx.fillRect(x0 - 4, Math.max(top, graense - h), x1 - x0 + 10, 2 * h);
            ctx.restore();
        }
        return top;
    };

    /* Tegner i beholderens egne koordinater, klippet til indersiden */
    function iBeholder(ctx, p, anker, verden, tegn) {
        ctx.save();
        NK.polySti(ctx, verden);
        ctx.clip();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.v);
        ctx.translate(-anker.x, -anker.y);
        tegn();
        ctx.restore();
    }

    /* Bundfald som en boelget bunke i bunden. h: hoejde i enheder */
    function tegnBundfald(ctx, gg, verden, farve, h) {
        var t = gg.type, x0 = Infinity, x1 = -Infinity, y = -Infinity;
        t.indre.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y = Math.max(y, q.y); });
        x0 += 1; x1 -= 1; y += 1;
        iBeholder(ctx, gg.p, gg.anker, verden, function () {
            ctx.beginPath();
            ctx.moveTo(x0, y + 1);
            ctx.lineTo(x0, y - h);
            for (var x = x0; x <= x1; x += 3) ctx.lineTo(x, y - h + Math.sin(x * 1.7) * 1.1);
            ctx.lineTo(x1, y + 1);
            ctx.closePath();
            ctx.fillStyle = NK.css(farve, 1);
            ctx.fill();
            ctx.strokeStyle = "rgba(120, 130, 140, 0.35)";
            ctx.lineWidth = 0.8;
            ctx.stroke();
        });
    }

    /* M20: en genstand i glasset - et pulverglas, der er faldet i - ligger
       paa bunden, tegnet med sin types sprite, FOER vaesken, saa vaesken
       ligger hen over den, som den skal. Den ligger skraat paa siden i sin
       egen stoerrelse, eller mindre, hvis glasset er for smalt til den.
       liste: de faste stoffer med genstand (Stof.faste). */
    function genstandeI(liste) {
        return liste.filter(function (f) { return !!f.stof.genstand; });
    }
    function tegnGenstande(ctx, gg, verden, liste) {
        var t = gg.type, x0 = Infinity, x1 = -Infinity, y = -Infinity;
        t.indre.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y = Math.max(y, q.y); });
        liste.forEach(function (f, i) {
            var ut = null;
            try { ut = NK.Udstyr.type(f.stof.genstand); } catch (e) { ut = null; }
            if (!ut || !ut.sprite) return;
            var v = -1.32, sv = Math.abs(Math.sin(v)), cv = Math.abs(Math.cos(v));
            var bb = ut.b * cv + ut.h * sv, hb = ut.b * sv + ut.h * cv;
            var s = Math.min(1, (x1 - x0) * 0.95 / bb);
            var cx = (x0 + x1) / 2 + i * 5, cy = y - hb * s / 2 + 1;
            iBeholder(ctx, gg.p, gg.anker, verden, function () {
                NK.Sprites.tegnPositur(ctx, ut.sprite, { x: cx, y: cy, v: v }, { x: ut.b * s / 2, y: ut.h * s / 2 }, undefined, s);
            });
        });
    }

    /* Glinsende krystaller, der daler ned gennem vaesken (K3, »den gyldne
       regn« i sc2.7): sekskanter med et skaer om, og en gang imellem et
       glimt. top er vaeskens overflade paa tegnebordet; flagerne staar i
       broekdele af glassets bredde og vaeskens hoejde (beholder.js) */
    function sekskant(ctx, s) {
        ctx.beginPath();
        for (var i = 0; i < 6; i++) {
            var v = i * Math.PI / 3;
            if (i === 0) ctx.moveTo(Math.cos(v) * s, Math.sin(v) * s * 0.7);
            else ctx.lineTo(Math.cos(v) * s, Math.sin(v) * s * 0.7);
        }
        ctx.closePath();
    }

    /* En uregelmaessig flage - forlaegget er `krumme` i den gamle sc6.9,
       hvor den var en chipskrumme. Fem hjoerner, ingen symmetri: den maa
       ikke ligne en krystal. */
    function krumme(ctx, s) {
        ctx.beginPath();
        ctx.moveTo(-s, -s * 0.3);
        ctx.lineTo(-s * 0.2, -s * 0.8);
        ctx.lineTo(s, -s * 0.2);
        ctx.lineTo(s * 0.5, s * 0.7);
        ctx.lineTo(-s * 0.6, s * 0.6);
        ctx.closePath();
    }

    /* Fast stof i en beholder UDEN vaeske (F94). Formen er med vilje den
       samme, som naar der ligger et bundfald i en vaeske: den samme
       boelgede bunke, saa et glas, der damper toert, ikke skifter udseende
       - og oven paa den de enkelte krystaller, som man faktisk kan se, naar
       der ikke er vaeske i vejen.

       Hoejden regnes af MASSEN og ikke af stofmaengden, fordi et
       gram-stof taelles i mikrogram og et salt i mikromol (M13): 5 g chips
       og 5 g salt skal fylde det samme. Et stof kan vaelge sin form med
       `form` i stoftabellen: "krystal" (standard) eller "flage" (chips og
       andet, der ikke er krystallinsk) - eller "krumme" (K9): de samme
       flager, knust til smaa stykker, og flere af dem.

       glimmer giver glimtet, som flagerne har i en vaeske - det er
       deterministisk af nummeret og tiden og bruger ingen tilstand. */
    T.tegnToertStof = function (ctx, gg, verden, liste, tid) {
        var t = gg.type, gram = 0, sum = 0, r = 0, gr = 0, bl = 0;
        liste.forEach(function (f) {
            var m = f.umol * ((f.stof.M || 0) * 1e-6);
            gram += m;
            var fa = f.stof.farve || { r: 236, g: 236, b: 232 };
            var w = Math.max(m, 1e-9);
            sum += w; r += fa.r * w; gr += fa.g * w; bl += fa.b * w;
        });
        if (gram < 0.0002 || !sum) return;
        var farve = { r: r / sum, g: gr / sum, b: bl / sum, a: 1 };
        var maks = t.maks || 100;
        /* Massen i forhold til beholderens rumfang: 5 g i en vejebaad er
           en dynge, 5 g i et 600 mL baegerglas er et lag i bunden */
        var h = NK.klamp(Math.sqrt(gram / (maks * 0.012)), 0.1, 1.25) * (maks < 30 ? 13 : 7);
        tegnBundfald(ctx, gg, verden, farve, h);
        /* Kornene oven paa bunken */
        var x0 = Infinity, x1 = -Infinity, yb = -Infinity;
        t.indre.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); yb = Math.max(yb, q.y); });
        x0 += 2; x1 -= 2;
        var b = x1 - x0;
        if (b < 4) return;
        var stoerst = liste.reduce(function (a, c) { return c.umol * (c.stof.M || 0) > a.umol * (a.stof.M || 0) ? c : a; });
        var flage = stoerst.stof.form === "flage" || stoerst.stof.form === "krumme";
        /* K9: knuste chips er smaa stykker af de samme flager, saa man kan
           se i morteren, at der er knust (formen foelger det, der er mest
           af) */
        var smaa = stoerst.stof.form === "krumme" ? 0.55 : 1;
        /* Krystallerne er en fast stoerrelse i tegneenheder som kornene i
           en vaeske (3 x 3), ikke en broekdel af glasset: ellers bliver de
           usynlige i et reagensglas og klodsede i et baegerglas. De kan dog
           ikke vaere hoejere end bunken selv. */
        var s0 = Math.min(NK.klamp(b * 0.075, 1.7, 3.0) * (flage ? 1.2 : 1), Math.max(1.2, h * 0.45)) * smaa;
        var lys = { r: Math.min(255, farve.r + 16), g: Math.min(255, farve.g + 16), b: Math.min(255, farve.b + 12) };
        var antal = Math.round(Math.min(34, 5 + Math.round(h * 2.4)) / smaa);
        iBeholder(ctx, gg.p, gg.anker, verden, function () {
            for (var i = 0; i < antal; i++) {
                var u = ((i * 7.31) % 10) / 10;
                var lag = Math.floor(i / 7);
                var kx = x0 + (0.06 + u * 0.88) * b;
                var ky = yb - 1.2 - lag * (h / 3.2) - ((i * 3.7) % 2);
                if (ky < yb - h - 1) continue;
                var s = s0 * (0.7 + ((i * 5.9) % 4) / 6);
                ctx.save();
                ctx.translate(kx, ky);
                ctx.rotate(i * 0.9);
                if (flage) krumme(ctx, s); else sekskant(ctx, s);
                ctx.fillStyle = NK.css(lys, 1);
                ctx.fill();
                ctx.strokeStyle = "rgba(90, 96, 108, 0.45)";
                ctx.lineWidth = 0.4;
                ctx.stroke();
                if (stoerst.stof.glimmer) {
                    var glimt = Math.pow(Math.max(0, Math.sin(tid * (1.6 + (i % 5) * 0.4) + i * 1.7)), 12);
                    if (glimt > 0.05) {
                        ctx.globalAlpha = glimt;
                        ctx.fillStyle = "#fffbe6";
                        if (flage) krumme(ctx, s * 0.8); else sekskant(ctx, s * 0.8);
                        ctx.fill();
                    }
                }
                ctx.restore();
            }
        });
    };

    function tegnFlager(ctx, gg, verden, top, tid) {
        var t = gg.type, x0 = Infinity, x1 = -Infinity, yb = -Infinity;
        t.indre.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); yb = Math.max(yb, q.y); });
        var yt = top - gg.p.y + gg.anker.y, b = x1 - x0, hoej = yb - yt - 2;
        if (hoej < 2) return;
        var fa = gg.flageFarve || { r: 255, g: 210, b: 46 };
        var lys = { r: Math.min(255, fa.r + 10), g: Math.min(255, fa.g + 14), b: Math.min(255, fa.b + 6) };
        iBeholder(ctx, gg.p, gg.anker, NK.klipUnder(verden, top - 0.5), function () {
            gg.flager.forEach(function (f) {
                var s = Math.max(0.8, f.s * b), alfa = NK.klamp(f.alfa, 0, 1);
                ctx.save();
                ctx.translate(x0 + f.u * b, yb - 1 - f.v * hoej);
                ctx.rotate(f.a);
                ctx.globalAlpha = alfa * 0.35;
                ctx.fillStyle = NK.css(fa, 1);
                ctx.beginPath();
                ctx.arc(0, 0, s * 1.9, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = alfa;
                sekskant(ctx, s);
                ctx.fillStyle = NK.css(lys, 1);
                ctx.fill();
                ctx.strokeStyle = "rgba(170, 110, 0, 0.6)";
                ctx.lineWidth = 0.4;
                ctx.stroke();
                var glimt = Math.pow(Math.max(0, Math.sin(tid * f.fart + f.fase)), 12);
                if (glimt > 0.05) {
                    ctx.globalAlpha = alfa * glimt;
                    ctx.fillStyle = "#fffbe6";
                    sekskant(ctx, s * 0.8);
                    ctx.fill();
                    ctx.strokeStyle = "#ffffff";
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(-s * 2.2, 0); ctx.lineTo(s * 2.2, 0);
                    ctx.moveTo(0, -s * 1.6); ctx.lineTo(0, s * 1.6);
                    ctx.stroke();
                }
                ctx.restore();
            });
        });
    }

    /* Korn af fast stof, der endnu ikke er oploest */
    function tegnKorn(ctx, gg, verden, liste) {
        var t = gg.type, x0 = Infinity, x1 = -Infinity, y = -Infinity;
        t.indre.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y = Math.max(y, q.y); });
        x0 += 3; x1 -= 3;
        var n = 0;
        iBeholder(ctx, gg.p, gg.anker, verden, function () {
            liste.forEach(function (f) {
                var m = Math.min(16, Math.ceil(f.umol / 2.5));
                var fa = f.stof.farve || { r: 230, g: 230, b: 230 };
                for (var i = 0; i < m; i++) {
                    var k = n + i;
                    var gx = x0 + ((k * 7.3) % (x1 - x0));
                    var gy = y - 2.8 - ((k * 5) % 4) - (k > 10 ? 2.5 : 0);
                    ctx.save();
                    ctx.translate(gx, gy);
                    ctx.rotate(k * 0.9);
                    ctx.fillStyle = NK.css(fa, 1);
                    ctx.fillRect(-1.5, -1.5, 3, 3);
                    ctx.strokeStyle = "rgba(90, 90, 110, 0.5)";
                    ctx.lineWidth = 0.5;
                    ctx.strokeRect(-1.5, -1.5, 3, 3);
                    ctx.restore();
                }
                n += m;
            });
        });
    }

    function omrids(ctx, gg) {
        if (!gg.type.omrids) return;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);
        ctx.strokeStyle = "rgba(55, 70, 85, 0.45)";
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        gg.type.omrids(ctx);
        ctx.stroke();
        ctx.restore();
    }

    /* Indersiden paa tegnebordet */
    T.indreVerden = function (gg) {
        return gg.type.indre.map(function (q) { return NK.tilVerden(gg.p, gg.anker, q.x, q.y); });
    };

    /* Isterninger i vandoverfladen (F40: isbadet manglede is). top er
       vaeskens overflade, som tegnBeholder giver den. Placeringen er fast,
       saa terningerne ikke hopper fra ramme til ramme. */
    T.tegnIs = function (ctx, gg, top) {
        if (top === null || top === undefined || !gg.type.indre) return;
        var v = T.indreVerden(gg), x0 = Infinity, x1 = -Infinity;
        v.forEach(function (p) { if (p.y <= top + 20) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); } });
        if (!(x1 > x0 + 30)) return;
        var n = 5, b = (x1 - x0 - 14) / n, k = gg.skala || 1;
        ctx.save();
        for (var i = 0; i < n; i++) {
            var s = (12 + (i * 7) % 5) * k;
            var x = x0 + 7 + b * (i + 0.5) + ((i * 13) % 7 - 3);
            var y = top + 1 + (i % 2) * 3;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(((i * 37) % 11 - 5) * 0.06);
            ctx.fillStyle = "rgba(236, 248, 255, 0.8)";
            ctx.strokeStyle = "rgba(150, 200, 230, 0.95)";
            ctx.lineWidth = 1;
            NK.rundtRekt(ctx, -s / 2, -s / 2, s, s, 3);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
            ctx.beginPath();
            ctx.moveTo(-s / 2 + 3, -s / 2 + 3);
            ctx.lineTo(s / 2 - 4, -s / 2 + 3);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    };

    /* Etiketten paa en flaske eller et pulverglas: 1-2 linjer tekst i
       spritets etiketfelt. gg.etiket: streng eller [linje1, linje2] */
    T.tegnEtiket = function (ctx, gg) {
        var t = gg.type, e = t.etiket;
        if (!e || !gg.etiket) return;
        var linjer = Array.isArray(gg.etiket) ? gg.etiket : [gg.etiket];
        /* F73: loftet over skriften foelger genstandens skala, saa et
           stoerre glas ogsaa faar stoerre skrift */
        var k = t.skala || 1;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);
        var cx = e.x + e.b / 2;
        var str = linjer.length > 1 ? Math.min(9 * k, e.h * 0.42) : Math.min(10 * k, e.h * (t.etiketFyld || 0.5));
        var y0 = e.y + e.h / 2 + (linjer.length > 1 ? -str * 0.35 : str * 0.36);
        linjer.forEach(function (l, i) {
            NK.tekst(ctx, l, cx, y0 + i * (str + 1.5), { str: i === 0 ? str : str * 0.8, vaegt: i === 0 ? 700 : 600, justering: "center", farve: i === 0 ? "#1f2328" : "#4a4f57", maks: t.maerkeFelt ? e.b - 2 * k : e.b - 3 });
        });
        /* Faremaerkerne: i typens maerkeFelt paa etiketten, ellers i en
           raekke under den. M17: en flaske med et oploesningsmiddel har
           det i sin anden fase (M14) - flasken med hexan har intet i
           vandfasen - saa etiketten spoerger om hele indholdet, som
           panelet goer. Uden en anden fase er det det samme som foer. */
        var kilde = gg.fase2 ? NK.Beholder.samlet(gg) : gg.indhold;
        var maerker = kilde ? Stof.faremaerker(kilde) : [];
        if (maerker.length) {
            var mf = t.maerkeFelt, s, b, mx, my;
            if (mf) {
                s = Math.min(mf.h / 2, (mf.b - k) / (maerker.length * 2.3));
                b = maerker.length * s * 2.3;
                mx = mf.x + mf.b / 2 - b / 2 + s * 1.15;
                my = mf.y + mf.h / 2;
                maerker.forEach(function (m, i) { T.tegnPiktogram(ctx, m, mx + i * s * 2.3, my, s); });
            } else {
                s = Math.min(4.2 * k, (e.b - 2) / (maerker.length * 2.4));
                b = maerker.length * s * 2.4;
                mx = cx - b / 2 + s * 1.2; my = e.y + e.h + s + 1.5;
                ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
                NK.rundtRekt(ctx, cx - b / 2 - 1.5, my - s - 1.5, b + 3, s * 2 + 3, 1.5);
                ctx.fill();
                maerker.forEach(function (m, i) { T.tegnPiktogram(ctx, m, mx + i * s * 2.4, my, s); });
            }
        }
        ctx.restore();
    };

    /* M17: faremaerkerne er de officielle GHS-piktogrammer, udgivet af FN
       og hentet fra Wikimedia Commons. De ligger i sprites/ghs/ under
       deres eget navn, saa filnavnet selv siger, hvor de kommer fra;
       kilde og licens staar i sprites/GHS-kilder.md. Motorens navn paa et
       maerke (Stof.MAERKE_NAVN) er det, eleven ser, og det er ikke rettet.
       eksplosiv (GHS01) bruges ikke af noget stof endnu, men ligger klar -
       faar et stof det, skal MAERKE_NAVN have navnet. gas (GHS04) bruges
       siden K7 af trykflasken (udstyr.js, maerker) og er FLASKENS maerke,
       ikke et stofs. */
    T.GHS = {
        eksplosiv: "explos",        /* GHS01 */
        brandfarlig: "flamme",      /* GHS02 */
        oxiderende: "rondflam",     /* GHS03 */
        gas: "bottle",              /* GHS04 */
        aetsende: "acid",           /* GHS05 */
        giftig: "skull",            /* GHS06 */
        sundhedsfare: "exclam",     /* GHS07 */
        kronisk: "silhouette",      /* GHS08 */
        miljoe: "pollu"             /* GHS09 */
    };
    if (NK.Sprites) {
        Object.keys(T.GHS).forEach(function (id) {
            NK.Sprites.tilfoej("ghs_" + id, { fil: "ghs/GHS-pictogram-" + T.GHS[id] + ".svg", b: 64, h: 64 });
        });
    }
    /* Rombens hjoerner naar ud til kanten af filens kvadrat, saa et
       kvadrat paa 2 * GHS_FYLD * s giver samme ydre stoerrelse som den
       tegnede rombe med sin roede kant (halv diagonal s plus stregen) */
    var GHS_FYLD = 1.08;

    /* Er alle maerkerne indlaest? Panelet tegner sine piktogrammer én gang
       og skal vide, om det skal tegne dem igen, naar filerne er kommet */
    T.piktogramKlar = function (maerker) {
        return !NK.Sprites || (maerker || []).every(function (m) { return !T.GHS[m] || NK.Sprites.klar("ghs_" + m); });
    };

    /* Et GHS-piktogram. s: halv bredde. Det officielle, naar filen er
       indlaest; ellers den forenklede tegning herunder (roed rombe med
       sort tegn), saa et maerke aldrig forsvinder, fordi en fil mangler */
    T.tegnPiktogram = function (ctx, id, cx, cy, s) {
        if (NK.Sprites && T.GHS[id] && NK.Sprites.klar("ghs_" + id)) {
            var h = s * GHS_FYLD;
            NK.Sprites.tegn(ctx, "ghs_" + id, cx - h, cy - h, 2 * h, 2 * h);
            return;
        }
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#c8102e";
        ctx.lineWidth = Math.max(0.7, s * 0.22);
        ctx.stroke();
        ctx.scale(s / 5, s / 5);
        ctx.fillStyle = "#111";
        ctx.strokeStyle = "#111";
        ctx.lineWidth = 0.9;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        function flamme(y) {
            ctx.beginPath();
            ctx.moveTo(0, y - 3.2);
            ctx.quadraticCurveTo(2.6, y - 1, 1.6, y + 1.2);
            ctx.quadraticCurveTo(1.2, y + 2, 0, y + 2.2);
            ctx.quadraticCurveTo(-1.4, y + 2, -1.7, y + 0.8);
            ctx.quadraticCurveTo(-2.2, y - 1, 0, y - 3.2);
            ctx.closePath();
            ctx.fill();
        }
        if (id === "brandfarlig") { flamme(0); ctx.beginPath(); ctx.moveTo(-2, 2.6); ctx.lineTo(2, 2.6); ctx.stroke(); }
        else if (id === "oxiderende") { flamme(-1.2); ctx.beginPath(); ctx.arc(0, 2.2, 1.4, 0, Math.PI * 2); ctx.stroke(); }
        else if (id === "aetsende") {
            /* to reagensglas, der drypper paa en haand og en stang */
            ctx.beginPath(); ctx.moveTo(-2.8, -2.6); ctx.lineTo(-1.2, -1.2); ctx.moveTo(2.8, -2.6); ctx.lineTo(1.2, -1.2); ctx.stroke();
            ctx.beginPath(); ctx.arc(-1.2, 0.2, 0.55, 0, Math.PI * 2); ctx.arc(1.3, 0.4, 0.55, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(-3, 2.2); ctx.lineTo(-0.4, 2.2); ctx.moveTo(0.6, 1.6); ctx.lineTo(3, 2.6); ctx.stroke();
        }
        else if (id === "giftig") {
            ctx.beginPath(); ctx.arc(0, -0.8, 1.9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath(); ctx.arc(-0.7, -1.1, 0.45, 0, Math.PI * 2); ctx.arc(0.7, -1.1, 0.45, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(-2.4, 1.2); ctx.lineTo(2.4, 3); ctx.moveTo(2.4, 1.2); ctx.lineTo(-2.4, 3); ctx.stroke();
        }
        else if (id === "gas") {
            /* K7: en gasflaske paa skraa */
            ctx.save(); ctx.rotate(-0.5);
            NK.rundtRekt(ctx, -3, -1.3, 5.2, 2.6, 1.2); ctx.fill();
            ctx.fillRect(2.2, -0.6, 0.9, 1.2); ctx.fillRect(3.1, -0.9, 0.7, 1.8);
            ctx.restore();
        }
        else if (id === "sundhedsfare") {
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, 0.8); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 2.6, 0.85, 0, Math.PI * 2); ctx.fill();
        }
        else if (id === "kronisk") {
            ctx.beginPath(); ctx.arc(-0.6, -2.4, 1, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(-2.2, 3); ctx.lineTo(-2.2, 0); ctx.quadraticCurveTo(-0.6, -1.4, 1, 0); ctx.lineTo(1, 3); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#fff";
            for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(-0.6, 1); ctx.lineTo(-0.6 + Math.cos(a) * 1.3, 1 + Math.sin(a) * 1.3); ctx.lineWidth = 0.5; ctx.strokeStyle = "#fff"; ctx.stroke(); }
        }
        else if (id === "miljoe") {
            ctx.beginPath(); ctx.moveTo(-2.6, 0.6); ctx.lineTo(-1.2, -3); ctx.lineTo(0.2, 0.6); ctx.closePath(); ctx.fill();
            ctx.fillRect(-1.6, 0.6, 0.8, 1.2);
            ctx.beginPath(); ctx.ellipse(1.6, 2.2, 1.5, 0.8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(3, 2.2); ctx.lineTo(3.6, 1.4); ctx.lineTo(3.6, 3); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
    };

    /* Pulveret i et pulverglas i stoffets farve */
    T.tegnPulver = function (ctx, gg) {
        var f = gg.type.pulverfelt;
        if (!f) return;
        var liste = gg.indhold ? Stof.faste(gg.indhold) : [];
        var farve = gg.indhold ? Stof.fastFarve(gg.indhold) : null;
        if (!liste.length || !farve) return;
        var fyld = NK.klamp(Stof.fastIalt(gg.indhold) / (gg.pulverMaks || 400), 0.15, 1);
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);
        var top = f.y - (f.y - f.top) * fyld;
        ctx.fillStyle = NK.css(farve, 1);
        ctx.beginPath();
        ctx.moveTo(f.x0, f.y);
        ctx.lineTo(f.x0, top + 3);
        ctx.quadraticCurveTo((f.x0 + f.x1) / 2, top - 4, f.x1, top + 3);
        ctx.lineTo(f.x1, f.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.restore();
    };

    /* En beholder: vaeske, bundfald, korn, omrids, sprite, etiket og
       valgmaerke. Returnerer vaeskens overflade paa tegnebordet. */
    /* K3: magneten i bunden af et glas paa en magnetomroerer - en hvid
       kapsel, der drejer rundt, naar omroeringen er taendt */
    function tegnMagnet(ctx, gg, verden, tid, roterer) {
        var bund = -Infinity, xs = [];
        verden.forEach(function (q) { bund = Math.max(bund, q.y); });
        verden.forEach(function (q) { if (q.y > bund - 1.5) xs.push(q.x); });
        if (!xs.length) return;
        var cx = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
        var k = gg.skala || 1, L = 22 * k, h = 5 * k;
        var b = roterer ? Math.max(h, L * Math.abs(Math.cos(tid * 9))) : L;
        ctx.save();
        ctx.fillStyle = "rgba(250, 250, 252, 0.95)";
        ctx.strokeStyle = "rgba(90, 100, 115, 0.8)";
        ctx.lineWidth = 0.8;
        NK.rundtRekt(ctx, cx - b / 2, bund - h - 1, b, h, h / 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    T.tegnBeholder = function (ctx, gg, tid, opt) {
        opt = opt || {};
        var t = gg.type;
        var top = null;
        var verden = t.indre ? T.indreVerden(gg) : null;
        /* F94: en UIGENNEMSIGTIG sprite skjuler alt, hvad der er i
           beholderen. Vejebaaden er en hvid plastskaal, og hverken vaeske
           eller pulver i den har nogensinde kunnet ses. En type med
           spriteBag tegnes derfor foer indholdet i stedet for efter. */
        if (t.sprite && t.spriteBag) NK.Sprites.tegnPositur(ctx, t.sprite, gg.p, gg.anker, opt.alfa, gg.skala);
        /* K9: filtrerpapiret i en tragt ligger bag vaesken og bag glasset */
        if (t.filter && t.filter.pap) tegnFilterpapir(ctx, gg);
        if (verden && gg.indhold && !t.skjulIndhold) {
            var o = gg.indhold;
            var V = NK.Beholder.volumen(gg);
            /* F94: fast stof i en toer beholder skal ogsaa kunne ses. Foer
               laa hele indholdet inde i »er der vaeske?«, saa 5 g chips i
               en vejebaad saa ud som en tom vejebaad. Et pulverglas har
               sit eget pulverfelt (T.tegnPulver) og skal ikke have en
               bunke mere. */
            /* M20: en genstand paa bunden tegnes foer alt andet i glasset */
            var alleFaste = Stof.faste(o).concat(gg.lag ? Stof.faste(gg.lag) : []).concat(gg.fase2 ? Stof.faste(gg.fase2) : []);
            var genstande = genstandeI(alleFaste);
            if (genstande.length) tegnGenstande(ctx, gg, verden, genstande);
            if (V <= 0.02 && !t.pulverfelt && NK.Beholder.fastIalt(gg) > 0.5) {
                var toert = Stof.faste(o).concat(gg.fase2 ? Stof.faste(gg.fase2) : []);
                if (genstande.length) toert = toert.filter(function (f) { return !f.stof.genstand; });
                if (toert.length) T.tegnToertStof(ctx, gg, verden, toert, tid);
            }
            if (V > 0.02) {
                /* M14: to vaeskefaser tegnes hver for sig. Er der kun én,
                   er det den samme tegning som foer. */
                var faser = NK.Beholder.faser(gg);
                if (faser.length > 1) {
                    top = T.tegnFaser(ctx, gg, verden, faser, { boelge: opt.boelge, tid: tid });
                } else {
                var solFarve = Stof.farve(o, t.vejlaengde) || Stof.VAND;
                var lagFarve = gg.lag && gg.lag.V > 0.05 ? Stof.farve(gg.lag, t.vejlaengde) : null;
                /* Er glasset ikke lige i siderne, regnes farven hoejde
                   for hoejde: lyset gaar laengere gennem den brede bund
                   end gennem den smalle hals */
                var vedY = T.vejVedY(gg, verden);
                top = T.tegnVaeske(ctx, verden, V * t.mlPrAreal, o.V * t.mlPrAreal, solFarve, lagFarve, {
                    boelge: opt.boelge, tid: tid, uklar: Stof.uklar(o) * (1 - (gg.bund || 0)), uklarFarve: Stof.fastFarve(o, true), lagBund: gg.lagBund,
                    farveVedY: vedY ? function (y) { return Stof.farve(o, vedY(y)); } : null
                });
                }
                var faste = Stof.faste(o).concat(gg.lag ? Stof.faste(gg.lag) : []).concat(gg.fase2 ? Stof.faste(gg.fase2) : []);
                /* K9: et materiale med bunke (chips) ligger som den samme
                   bunke i bunden, som naar glasset er toert - 5 g chips i
                   heptan er ikke seksten korn */
                var bunke = faste.filter(function (f) { return f.stof.bunke; });
                if (bunke.length) T.tegnToertStof(ctx, gg, verden, bunke, tid);
                var korn = faste.filter(function (f) { return f.stof.korn && !f.stof.bunke && !f.stof.genstand; });
                var bundfald = faste.filter(function (f) { return !f.stof.korn && !f.stof.bunke; });
                /* F98: et fnug, der ikke kan ses, tegnes ikke som en streg
                   paa bunden - den samme graense, som boblen og tabellen
                   bruger (Stof.bundfaldSes). Flager (glimmer) ses altid. */
                var sesM = bundfald.reduce(function (a, f) { return a + f.umol * (f.stof.daekke || 1); }, 0);
                var ses = bundfald.some(function (f) { return f.stof.glimmer; }) || Stof.bundfaldSes(sesM, NK.Beholder.volumen(gg));
                if (bundfald.length && gg.bund > 0.01 && ses) {
                    var m = 0, sum = 0, fr = 0, fg = 0, fb = 0;
                    bundfald.forEach(function (f) {
                        var fa = f.stof.farve || { r: 230, g: 230, b: 230 };
                        m += f.umol; sum += f.umol; fr += fa.r * f.umol; fg += fa.g * f.umol; fb += fa.b * f.umol;
                    });
                    tegnBundfald(ctx, gg, verden, { r: fr / sum, g: fg / sum, b: fb / sum, a: 1 }, NK.klamp(m / (t.maks * 40), 0.15, 1.4) * (t.maks < 30 ? 14 : 6) * NK.klamp(gg.bund, 0, 1));
                }
                if (korn.length) tegnKorn(ctx, gg, verden, korn);
                if (gg.flager && gg.flager.length && top !== null && Math.abs(gg.p.v) < 0.35) tegnFlager(ctx, gg, verden, top, tid);
            }
        }
        if (verden && opt.magnet) tegnMagnet(ctx, gg, verden, tid, opt.magnet.roterer);
        omrids(ctx, gg);
        if (t.sprite && !t.spriteBag) NK.Sprites.tegnPositur(ctx, t.sprite, gg.p, gg.anker, opt.alfa, gg.skala);
        if (t.streger) T.tegnStreger(ctx, gg, opt.alfa);
        if (t.pulverfelt) T.tegnPulver(ctx, gg);
        T.tegnEtiket(ctx, gg);
        if (gg.nr) {
            var m2 = NK.tilVerden(gg.p, gg.anker, -9, 14);
            ctx.save();
            ctx.fillStyle = gg.valgt ? "#f2c53d" : "rgba(45, 50, 58, 0.92)";
            ctx.strokeStyle = gg.valgt ? "#7a5a10" : "rgba(255, 255, 255, 0.4)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(m2.x, m2.y, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            /* Et skilt paa to tegn (4a, 4b) faar lidt mindre skrift */
            NK.tekst(ctx, String(gg.nr), m2.x, m2.y + 0.5, { font: "800 " + (String(gg.nr).length > 1 ? 10 : 12) + "px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: gg.valgt ? "#2a1d04" : "#dfe5ec" });
            ctx.restore();
        }
        /* Det valgte glas har en tynd gul ramme */
        if (gg.valgt && t.sprite) {
            ctx.save();
            ctx.translate(gg.p.x, gg.p.y);
            ctx.rotate(gg.p.v);
            ctx.translate(-gg.anker.x, -gg.anker.y);
            ctx.strokeStyle = "rgba(242, 197, 61, 0.75)";
            ctx.lineWidth = 1.6;
            NK.rundtRekt(ctx, -3, -3, t.b + 6, t.h + 6, 6);
            ctx.stroke();
            ctx.restore();
        }
        return top;
    };

    /* K9: filtrerpapiret, foldet som en kegle i tragten (den gamle
       sc6.9's). Det er vaadt, naar der er vaeske i tragten, og det bliver
       ved med at vaere det, saa laenge filteret holder noget tilbage. */
    function tegnFilterpapir(ctx, gg) {
        var pap = gg.type.filter.pap;
        function w(q) { return NK.tilVerden(gg.p, gg.anker, q.x, q.y); }
        var vaad = NK.Beholder.volumen(gg) > 0.05;
        ctx.save();
        NK.polySti(ctx, pap.map(w));
        ctx.fillStyle = vaad ? "rgba(232, 226, 204, 0.95)" : "rgba(244, 244, 238, 0.95)";
        ctx.fill();
        ctx.strokeStyle = "rgba(190, 190, 180, 0.9)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
        /* Foldningen: to streger fra kanten ned mod spidsen */
        var sp = w(pap[2]), a = w({ x: pap[0].x + (pap[1].x - pap[0].x) * 0.3, y: pap[0].y }), b = w({ x: pap[0].x + (pap[1].x - pap[0].x) * 0.7, y: pap[0].y });
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(sp.x, sp.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = "rgba(170, 170, 160, 0.6)";
        ctx.stroke();
        ctx.restore();
    }

    /* Inddelingen paa glasset: stregerne og rumfanget, tegnet oven paa
       glasset, hvor NK.Udstyr.streger siger. De staar ikke i spriten, saa
       de kan ikke komme ud af trit med det, motoren regner. */
    T.tegnStreger = function (ctx, gg, alfa) {
        var t = gg.type, s = t.streger, k = t.skala || 1;
        var liste = NK.Udstyr.streger(t);
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= NK.klamp(alfa, 0, 1);
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);
        ctx.strokeStyle = "rgba(238, 246, 252, 0.8)";
        ctx.lineWidth = (s.bred || 1) * k;
        ctx.lineCap = "round";
        ctx.beginPath();
        liste.forEach(function (st) { ctx.moveTo(st.x0, st.y); ctx.lineTo(st.x1, st.y); });
        ctx.stroke();
        ctx.fillStyle = "rgba(238, 246, 252, 0.8)";
        ctx.font = "600 " + (s.str * k).toFixed(2) + "px 'Segoe UI', Arial, sans-serif";
        ctx.textBaseline = "middle";
        var hoejre = s.tekst === "hoejre";
        ctx.textAlign = hoejre ? "left" : "right";
        liste.forEach(function (st) {
            if (st.tal) ctx.fillText(String(st.mL), hoejre ? st.x1 + 2.5 * k : st.x0 - 2 * k, st.y + 0.4 * k);
        });
        if (s.navn) {
            ctx.fillStyle = "rgba(238, 246, 252, 0.62)";
            ctx.font = "600 " + ((s.navn.str || s.str) * k).toFixed(2) + "px 'Segoe UI', Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "alphabetic";
            ctx.fillText((s.nominel || t.maks) + " mL", s.navn.x * k, s.navn.y * k);
        }
        ctx.restore();
    };

    /* Bobler af gas paa vej op gennem vaesken, klippet til indersiden */
    T.tegnBobler = function (ctx, gg, bobler) {
        if (!bobler || !bobler.length || !gg.type.indre) return;
        var verden = T.indreVerden(gg);
        ctx.save();
        NK.polySti(ctx, verden);
        ctx.clip();
        for (var i = 0; i < bobler.length; i++) {
            var b = bobler[i];
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(235, 245, 255, 0.35)";
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
            ctx.lineWidth = 0.9;
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Skaar af et knust glas. s: { x, y, a, pts, alfa } */
    T.tegnSkaar = function (ctx, liste) {
        if (!liste || !liste.length) return;
        ctx.save();
        for (var i = 0; i < liste.length; i++) {
            var s = liste[i];
            if (s.alfa <= 0.01) continue;
            ctx.save();
            ctx.globalAlpha = NK.klamp(s.alfa, 0, 1);
            ctx.translate(s.x, s.y);
            ctx.rotate(s.a);
            ctx.beginPath();
            for (var j = 0; j < s.pts.length; j++) {
                if (j === 0) ctx.moveTo(s.pts[j].x, s.pts[j].y);
                else ctx.lineTo(s.pts[j].x, s.pts[j].y);
            }
            ctx.closePath();
            /* K6: et stykke fast stof mellem skaarene (kobberspaaner) har
               sin egen farve; glasset er som foer */
            ctx.fillStyle = s.farve ? NK.css(s.farve, 1) : "rgba(222, 236, 246, 0.6)";
            ctx.fill();
            ctx.strokeStyle = s.farve ? "rgba(60, 30, 10, 0.6)" : "rgba(255, 255, 255, 0.75)";
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    };

    /* Spatlen med evt. en spatelspids paa */
    T.tegnSpatel = function (ctx, gg) {
        NK.Sprites.tegnPositur(ctx, "spatel", gg.p, gg.anker, undefined, gg.skala);
        if (gg.last && gg.last.farve) {
            var m = NK.tilVerden(gg.p, gg.anker, gg.type.ske.x, gg.type.ske.y);
            ctx.save();
            ctx.translate(m.x, m.y);
            ctx.rotate(gg.p.v);
            ctx.fillStyle = NK.css(gg.last.farve, 1);
            ctx.beginPath();
            ctx.ellipse(0, 0, 7, 3.4, 0, Math.PI, 0);
            ctx.fill();
            ctx.strokeStyle = "rgba(90, 90, 110, 0.5)";
            ctx.lineWidth = 0.6;
            ctx.stroke();
            ctx.restore();
        }
    };

    /* Glasstaven: en linje fra ankeret (0, 0) til (0, laengde) */
    T.stavEnde = function (gg) {
        return NK.tilVerden(gg.p, gg.anker, 0, gg.type.laengde);
    };

    T.tegnStav = function (ctx, gg) {
        var p = gg.p, e = T.stavEnde(gg), k = gg.skala || 1;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(70, 90, 105, 0.55)";
        ctx.lineWidth = 5.6 * k;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(225, 238, 247, 0.9)";
        ctx.lineWidth = 3.6 * k;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = k;
        ctx.beginPath();
        ctx.moveTo(NK.lerp(p.x, e.x, 0.08), NK.lerp(p.y, e.y, 0.08) - 1);
        ctx.lineTo(NK.lerp(p.x, e.x, 0.9), NK.lerp(p.y, e.y, 0.9) - 1);
        ctx.stroke();
        ctx.restore();
    };

    /* Termometeret: toppen er ankeret (0, 0), kuglen sidder i (0, laengde) */
    function skalaY(L, t) {
        return L - 16 - (t + 10) / 120 * (L - 30);
    }

    T.temperaturTekst = function (Tc) {
        return String(Math.round(Tc * 2) / 2).replace(".", ",") + " °C";
    };

    T.tegnTermometer = function (ctx, gg, visTal) {
        var k = gg.skala || 1;
        var L = gg.type.laengde / k, p = gg.p, Tc = gg.T === undefined ? 20 : gg.T;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.v);
        ctx.scale(k, k);
        ctx.fillStyle = "rgba(225, 238, 247, 0.6)";
        NK.rundtRekt(ctx, -4, 0, 8, L - 5, 4);
        ctx.fill();
        ctx.strokeStyle = "rgba(60, 80, 95, 0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = "rgba(40, 50, 60, 0.7)";
        ctx.lineWidth = 0.7;
        for (var t = 0; t <= 100; t += 10) {
            var y = skalaY(L, t);
            ctx.beginPath();
            ctx.moveTo(1, y);
            ctx.lineTo(t % 50 === 0 ? 4 : 2.8, y);
            ctx.stroke();
        }
        var yT = skalaY(L, NK.klamp(Tc, -10, 110));
        ctx.fillStyle = "#d93a2b";
        ctx.fillRect(-1.3, yT, 2.6, L - 6 - yT);
        NK.kugle(ctx, 0, L - 3, 5.5, "#ff8a7a", "#a3231a");
        ctx.restore();
        if (visTal) {
            var w = NK.tilVerden(p, { x: 0, y: 0 }, 0, -18);
            var tekst = T.temperaturTekst(gg.visT === undefined ? Tc : gg.visT);
            ctx.save();
            ctx.font = "700 14px 'Segoe UI', sans-serif";
            /* Fast bredde, saa skiltet ikke hopper, naar tallet skifter (F45) */
            var b = ctx.measureText("100,5 °C").width + 16;
            ctx.fillStyle = "rgba(20, 22, 28, 0.92)";
            NK.rundtRekt(ctx, w.x - b / 2, w.y - 12, b, 24, 12);
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
            ctx.lineWidth = 1;
            ctx.stroke();
            NK.tekst(ctx, tekst, w.x, w.y + 0.5, { font: "700 14px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#ffd6c9" });
            ctx.restore();
        }
    };

    /* Varmepladen med lampe, naar den er taendt */
    T.tegnVarmeplade = function (ctx, gg, tid) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y;
        T.skygge(ctx, x + t.b / 2, t.b / 2, 0.3, y + t.h - 3);
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        var kx = x + 52, ky = y + 46;
        ctx.save();
        ctx.strokeStyle = "#e9edf1";
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(kx, ky);
        var v = gg.taendt ? -Math.PI / 2 + 1.5 : -Math.PI / 2 - 1.5;
        ctx.lineTo(kx + Math.cos(v) * 6, ky + Math.sin(v) * 6);
        /* K3: magnetomroereren har sin egen knap til hoejre */
        if (gg.kan.omroerer) {
            var ox = x + 128, v2 = gg.omroerer ? -Math.PI / 2 + 1.5 : -Math.PI / 2 - 1.5;
            ctx.moveTo(ox, ky);
            ctx.lineTo(ox + Math.cos(v2) * 6, ky + Math.sin(v2) * 6);
        }
        ctx.stroke();
        ctx.restore();
        if (gg.kan.omroerer && gg.omroerer) {
            NK.skaer(ctx, x + 158, y + 38, 9, "rgba(90, 170, 255, 0.9)", 0.6 + 0.2 * Math.sin(tid * 3));
            NK.kugle(ctx, x + 158, y + 38, 2.2, "#bfe0ff", "#2f7fd0");
        }
        if (gg.taendt) {
            var lx = x + 82, ly = y + 38;
            NK.skaer(ctx, lx, ly, 9, "rgba(255, 90, 60, 0.9)", 0.6 + 0.2 * Math.sin(tid * 3));
            NK.kugle(ctx, lx, ly, 2.2, "#ffb3a8", "#c0392b");
            var gl = NK.klamp((gg.T - 20) / 200, 0, 1);
            if (gl > 0.02) {
                ctx.save();
                ctx.globalAlpha = gl * 0.5;
                ctx.fillStyle = "#ff5a3c";
                ctx.fillRect(x + t.plade.x0, y + t.plade.y, t.plade.x1 - t.plade.x0, 3);
                ctx.restore();
            }
        }
    };

    /* ----- Arbejdslampen (K5) ----------------------------------------------
       Spriten, kontakten paa foden og - naar den er taendt - lyskeglen fra
       skaermens aabning ned mod bordet.

       Keglen tegnes FOER spriten og derfor ogsaa foer det glas, der staar
       i lampens holder: lyset er den baggrund, glasset staar i, og et
       glas, der stod oven paa en gul kegle, ville se ud, som om det selv
       lyste. Skaermens egen glans tegnes bagefter, saa den ligger paa
       spriten. */
    T.tegnLampe = function (ctx, gg, tid) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y;
        var L = t.lampe || { x: t.b / 2, y: t.h / 2 };
        var lx = x + L.x, ly = y + L.y;
        T.skygge(ctx, x + t.anker.x, 52, 0.3, y + t.h - 4);
        if (gg.taendt) {
            var bund = y + t.h - 6;
            var vid = 30 + (bund - ly) * 0.36;
            ctx.save();
            var g = ctx.createLinearGradient(0, ly, 0, bund);
            g.addColorStop(0, "rgba(255, 244, 205, 0.40)");
            g.addColorStop(0.55, "rgba(255, 240, 190, 0.15)");
            g.addColorStop(1, "rgba(255, 236, 175, 0.02)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(lx - 36, ly - 2);
            ctx.lineTo(lx + 36, ly - 2);
            ctx.lineTo(lx + vid, bund);
            ctx.lineTo(lx - vid, bund);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        if (gg.taendt) {
            NK.skaer(ctx, lx, ly, 46, "rgba(255, 242, 196, 0.55)", 0.85 + 0.06 * Math.sin(tid * 2.2));
            ctx.save();
            ctx.fillStyle = "rgba(255, 246, 214, 0.9)";
            ctx.beginPath();
            ctx.ellipse(lx, ly, 40, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        /* Kontakten paa foden: en lille vippe, der staar op, naar der er
           taendt - den samme aflaesning som paa varmepladen */
        if (t.knap) {
            var kx = x + t.knap.x, ky = y + t.knap.y;
            ctx.save();
            ctx.strokeStyle = "#e9edf1";
            ctx.lineWidth = 1.8;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(kx, ky);
            var v = gg.taendt ? -Math.PI / 2 + 1.4 : -Math.PI / 2 - 1.4;
            ctx.lineTo(kx + Math.cos(v) * 6, ky + Math.sin(v) * 6);
            ctx.stroke();
            ctx.restore();
            if (gg.taendt) NK.kugle(ctx, kx + 12, ky - 2, 2.2, "#ffe9a8", "#c9932b");
        }
    };

    /* ----- Alufolien om et glas (K5) ---------------------------------------
       Folien vikles paa nedefra (gg.folieVis 0-1) og daekker glasset fra
       lidt under randen og ned. Den tegnes i glassets egen ramme, saa den
       foelger med, naar glasset loeftes og vugger - og den skjuler
       indholdet, for det er hele meningen med den.

       Den skal ligne foelie og ikke et kromroer: matte graa toner i stedet
       for blanke, en takket overkant, hvor folien er krammet om randen,
       og lodrette folder, der ikke staar helt lige. */
    T.tegnFolie = function (ctx, gg) {
        var t = gg.type, k = t.skala || 1, d = NK.klamp(gg.folieVis, 0, 1);
        if (d <= 0.001) return;
        var top = 16 * k, bund = t.h - (t.traefBund ? t.traefBund * 0.28 : 4 * k);
        var h = (bund - top) * d;
        var y0 = bund - h;
        var x0 = 0.5 * k, b = t.b - 1 * k;
        var i, fx;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);
        /* Kroppen: matte graa baand, som folie der er krammet om glasset */
        var g = ctx.createLinearGradient(x0, 0, x0 + b, 0);
        g.addColorStop(0, "#6f7681");
        g.addColorStop(0.18, "#c3c9d0");
        g.addColorStop(0.36, "#8d949d");
        g.addColorStop(0.55, "#d3d8de");
        g.addColorStop(0.74, "#9aa1aa");
        g.addColorStop(1, "#666d77");
        ctx.fillStyle = g;
        /* Takket overkant: folien er krammet om randen og staar ikke lige */
        ctx.beginPath();
        ctx.moveTo(x0, bund);
        ctx.lineTo(x0, y0 + 2.4 * k);
        for (i = 0; i <= 6; i++) {
            fx = x0 + b * i / 6;
            ctx.lineTo(fx, y0 + (i % 2 ? 0 : 2.8 * k));
        }
        ctx.lineTo(x0 + b, bund);
        ctx.closePath();
        ctx.fill();
        /* Folderne: lodrette, men ikke helt lodrette */
        ctx.strokeStyle = "rgba(58, 64, 72, 0.32)";
        ctx.lineWidth = 0.9 * k;
        ctx.beginPath();
        for (i = 1; i < 5; i++) {
            fx = x0 + b * i / 5;
            ctx.moveTo(fx, y0 + 4 * k);
            ctx.lineTo(fx + (i % 2 ? 1.4 : -1.1) * k, bund - 3 * k);
        }
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
        ctx.lineWidth = 0.7 * k;
        ctx.beginPath();
        for (i = 1; i < 5; i++) {
            fx = x0 + b * i / 5 + 1.8 * k;
            ctx.moveTo(fx, y0 + 5 * k);
            ctx.lineTo(fx + (i % 2 ? 1.2 : -0.9) * k, bund - 4 * k);
        }
        ctx.stroke();
        /* En vandret krammelinje et stykke nede, hvor folien er foldet om */
        ctx.strokeStyle = "rgba(40, 46, 54, 0.22)";
        ctx.lineWidth = 1.1 * k;
        ctx.beginPath();
        ctx.moveTo(x0 + 1 * k, y0 + h * 0.34);
        ctx.lineTo(x0 + b - 1 * k, y0 + h * 0.34 + 1.2 * k);
        ctx.stroke();
        ctx.restore();
    };

    /* Vaegten med displayet. tekst: det, den viser */
    T.tegnVaegt = function (ctx, gg, tekst, stabil) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, D = t.display;
        T.skygge(ctx, x + t.b / 2, t.b / 2, 0.3, y + t.h - 3);
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        NK.tekst(ctx, tekst, x + D.x + D.b - 6, y + D.y + D.h / 2 + 1, { font: "700 13px Consolas, 'Courier New', monospace", justering: "right", linje: "middle", farve: "#7df0a8" });
        /* Oploesningen under TARA foelger vaegtens decimaler (K3: sc2.7's
           vaegt viser tre) */
        var dec = (gg.spec && gg.spec.decimaler) || 2;
        NK.tekst(ctx, "d = 0," + new Array(dec).join("0") + "1 g", x + 115, y + 57, { font: "600 5px 'Segoe UI', Arial, sans-serif", justering: "center", linje: "middle", farve: "#5b646f" });
        if (stabil) NK.tekst(ctx, "○", x + D.x + 5, y + D.y + 6, { font: "600 6px 'Segoe UI', sans-serif", linje: "middle", farve: "#4fbf7f" });
    };

    /* Flammen fra braenderen. farve: evt. flammeproevens farve, styrke 0-1 */
    T.tegnFlamme = function (ctx, x, y, h, tid, farve, styrke) {
        var f = 1 + 0.06 * Math.sin(tid * 23) + 0.04 * Math.sin(tid * 37 + 1.3);
        h *= f;
        var sving = 1.2 * Math.sin(tid * 11);
        var s = farve ? NK.klamp(styrke === undefined ? 1 : styrke, 0, 1) : 0;
        var ydre = farve ? { r: NK.lerp(120, farve.r, s), g: NK.lerp(180, farve.g, s), b: NK.lerp(255, farve.b, s) } : { r: 120, g: 180, b: 255 };
        NK.skaer(ctx, x, y - h * 0.45, 30 + 20 * s, NK.css({ r: ydre.r, g: ydre.g, b: ydre.b, a: 0.45 }), 0.5 + 0.3 * s);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - 6, y);
        ctx.bezierCurveTo(x - 10, y - h * 0.4, x - 3 + sving, y - h * 0.8, x + sving, y - h);
        ctx.bezierCurveTo(x + 3 + sving, y - h * 0.8, x + 10, y - h * 0.4, x + 6, y);
        ctx.closePath();
        var g = ctx.createLinearGradient(0, y, 0, y - h);
        g.addColorStop(0, NK.css({ r: ydre.r, g: ydre.g, b: ydre.b, a: 0.85 }));
        g.addColorStop(0.6, NK.css({ r: NK.lerp(140, ydre.r, s), g: NK.lerp(125, ydre.g, s), b: NK.lerp(255, ydre.b, s), a: 0.55 }));
        g.addColorStop(1, NK.css({ r: NK.lerp(255, ydre.r, s), g: NK.lerp(170, ydre.g, s), b: NK.lerp(90, ydre.b, s), a: 0 }));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.quadraticCurveTo(x + sving * 0.3, y - h * 0.85, x + 4, y);
        ctx.closePath();
        ctx.fillStyle = "rgba(175, 222, 255, 0.92)";
        ctx.fill();
        ctx.restore();
    };

    /* Braenderen med trefod. gg: { taendt, flammeFarve, flammeStyrke } */
    T.tegnBraender = function (ctx, gg, tid) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y;
        T.skygge(ctx, x + t.b / 2, 38, 0.3, y + t.h - 3);
        if (gg.taendt) T.tegnFlamme(ctx, x + t.flammePunkt.x, y + t.flammePunkt.y, 30 + 12 * (gg.flammeStyrke || 0), tid, gg.flammeFarve, gg.flammeStyrke);
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        /* K7: en braender, der kun skal give en flamme (sc1.3 holder glasset
           ind i den), staar uden trefod: trefod: false paa posten */
        if (!(gg.spec && gg.spec.trefod === false)) NK.Sprites.tegn(ctx, "trefod", x + t.b / 2 - 35, y + t.h - 100);
    };

    /* K9: ild over et glas (branden, bord.js). styrke 0-1. Den gamle
       sc6.9's: et skaer og syv flammetunger, der blafrer */
    T.tegnIld = function (ctx, x, y, styrke, tid) {
        if (styrke < 0.01) return;
        NK.skaer(ctx, x, y - 50 * styrke, 170 * styrke, "rgba(255, 150, 50, 0.55)", NK.klamp(styrke, 0, 1));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (var i = 0; i < 7; i++) {
            var fase = tid * (7 + i * 1.3) + i * 2.1;
            var bx = x + (i - 3) * 9 * (0.6 + 0.4 * styrke);
            var h = styrke * (60 + 55 * Math.abs(Math.sin(fase * 0.7 + i))) * (1 - Math.abs(i - 3) * 0.12);
            var sv = Math.sin(fase) * 8 * styrke;
            var b = 9 + 5 * styrke;
            ctx.beginPath();
            ctx.moveTo(bx - b, y);
            ctx.bezierCurveTo(bx - b * 1.4, y - h * 0.45, bx - 2 + sv, y - h * 0.8, bx + sv * 1.4, y - h);
            ctx.bezierCurveTo(bx + 2 + sv, y - h * 0.8, bx + b * 1.4, y - h * 0.45, bx + b, y);
            ctx.closePath();
            var g = ctx.createLinearGradient(0, y, 0, y - h);
            g.addColorStop(0, "rgba(255, 220, 120, 0.55)");
            g.addColorStop(0.45, "rgba(255, 140, 40, 0.45)");
            g.addColorStop(1, "rgba(220, 60, 20, 0)");
            ctx.fillStyle = g;
            ctx.fill();
        }
        ctx.restore();
    };

    /* K9: sod paa vaeggen efter branden, som i den gamle sc6.9. sted er
       midten af pletten (over glasset, der braendte); sod 0-1 */
    T.tegnSod = function (ctx, sted, sod) {
        if (!sted || sod < 0.01) return;
        ctx.save();
        ctx.globalAlpha = NK.klamp(sod, 0, 1);
        var g = ctx.createRadialGradient(sted.x, sted.y + 10, 6, sted.x, sted.y, 90);
        g.addColorStop(0, "rgba(8, 8, 10, 0.85)");
        g.addColorStop(0.5, "rgba(12, 12, 14, 0.45)");
        g.addColorStop(1, "rgba(12, 12, 14, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(sted.x, sted.y, 60, 100, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* Podetraaden: en tynd traad fra ankeret (0, 0) til (0, laengde) med en
       oeje i enden. last: en draabe oploesning, der sidder i oejet */
    function rundRekt(ctx, x, y, b, h, r) {
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + b, y, x + b, y + h, r);
        ctx.arcTo(x + b, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + b, y, r);
        ctx.closePath();
    }

    /* M5: ophaenget til vaerktoej - en skinne i krom paa to beslag, med en
       fjederklemme for hver plads (type.kroge). Vaerktoejets top sidder i
       klemmen (krogY); resten haenger lodret ned fra den. */
    T.tegnOphaeng = function (ctx, gg) {
        var t = gg.type, x0 = gg.p.x - gg.anker.x, y0 = gg.p.y - gg.anker.y, b = t.b;
        var fod = gg.spec && gg.spec.fod;
        ctx.save();
        if (fod) {
            /* Et ophaeng, der staar paa bordet: en stang ned til en fod */
            var fy = typeof fod === "number" ? fod : NK.Scene.BORD;
            var sg = ctx.createLinearGradient(x0 + b - 5, 0, x0 + b, 0);
            sg.addColorStop(0, "#5d6574");
            sg.addColorStop(0.5, "#e6ebf1");
            sg.addColorStop(1, "#525a68");
            ctx.fillStyle = sg;
            ctx.fillRect(x0 + b - 5, y0 + 2, 4, fy - y0 - 6);
            ctx.fillStyle = "#39404a";
            ctx.beginPath();
            rundRekt(ctx, x0 - 2, fy - 5, b + 4, 5, 1.5);
            ctx.fill();
        } else {
            /* Beslagene paa vaeggen */
            ctx.fillStyle = "#4a515d";
            [x0 + 3, x0 + b - 9].forEach(function (x) {
                ctx.beginPath();
                rundRekt(ctx, x, y0 - 2, 6, 9, 1.5);
                ctx.fill();
            });
        }
        /* Skinnen */
        var g = ctx.createLinearGradient(0, y0, 0, y0 + 5);
        g.addColorStop(0, "#e6ebf1");
        g.addColorStop(0.5, "#aab2bd");
        g.addColorStop(1, "#5d6574");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#4a515d";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        rundRekt(ctx, x0, y0, b, 5, 2.5);
        ctx.fill();
        ctx.stroke();
        /* Klemmerne */
        (t.kroge || []).forEach(function (kx) {
            var x = x0 + kx, yb = y0 + t.krogY;
            ctx.strokeStyle = "#39404a";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x - 4, y0 + 4);
            ctx.lineTo(x - 4, yb);
            ctx.quadraticCurveTo(x, yb + 3.5, x + 4, yb);
            ctx.lineTo(x + 4, y0 + 4);
            ctx.stroke();
        });
        ctx.restore();
    };

    T.tegnPodetraad = function (ctx, gg) {
        var p = gg.p, e = NK.tilVerden(p, gg.anker, 0, gg.type.laengde);
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(210, 215, 222, 0.9)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(90, 60, 30, 0.9)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(NK.lerp(p.x, e.x, 0.3), NK.lerp(p.y, e.y, 0.3));
        ctx.stroke();
        ctx.strokeStyle = "rgba(210, 215, 222, 0.9)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 3.5, 0, Math.PI * 2);
        ctx.stroke();
        if (gg.last) {
            ctx.fillStyle = NK.css(gg.lastFarve || { r: 200, g: 228, b: 245 }, 0.85);
            ctx.beginPath();
            ctx.arc(e.x, e.y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    };

    /* pH-meteret: en sonde fra ankeret (0, 0) ned til spidsen (0, laengde),
       med et lille display oeverst */
    T.tegnPHmeter = function (ctx, gg, visTal) {
        var L = gg.type.laengde, p = gg.p;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.v);
        ctx.fillStyle = "#2d3239";
        NK.rundtRekt(ctx, -7, 0, 14, 34, 4);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#101418";
        NK.rundtRekt(ctx, -5, 4, 10, 12, 2);
        ctx.fill();
        ctx.fillStyle = "rgba(225, 238, 247, 0.55)";
        NK.rundtRekt(ctx, -3, 34, 6, L - 40, 3);
        ctx.fill();
        ctx.strokeStyle = "rgba(60, 80, 95, 0.65)";
        ctx.stroke();
        NK.kugle(ctx, 0, L - 4, 4, "#dfe8f0", "#7a8894");
        ctx.restore();
        if (visTal) {
            var w = NK.tilVerden(p, { x: 0, y: 0 }, 0, -16);
            var tekst = gg.pH === undefined || gg.pH === null ? "pH –" : "pH " + (Math.round(gg.pH * 10) / 10).toFixed(1).replace(".", ",");
            ctx.save();
            ctx.font = "700 14px 'Segoe UI', sans-serif";
            var b = ctx.measureText(tekst).width + 16;
            ctx.fillStyle = "rgba(20, 22, 28, 0.92)";
            NK.rundtRekt(ctx, w.x - b / 2, w.y - 12, b, 24, 12);
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
            ctx.lineWidth = 1;
            ctx.stroke();
            NK.tekst(ctx, tekst, w.x, w.y + 0.5, { font: "700 14px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#9fe3ff" });
            ctx.restore();
        }
    };

    /* En straale vaeske fra en aabning ned til en overflade. */
    T.tegnStraale = function (ctx, fra, til, farve, bredde, tid) {
        if (!farve) return;
        ctx.save();
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fra.x, fra.y);
        ctx.quadraticCurveTo(fra.x + (til.x - fra.x) * 0.85, fra.y + 2, til.x, til.y);
        ctx.strokeStyle = NK.css({ r: farve.r, g: farve.g, b: farve.b, a: Math.max(0.6, farve.a) });
        ctx.lineWidth = bredde;
        ctx.stroke();
        ctx.setLineDash([5, 9]);
        ctx.lineDashOffset = -tid * 90;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = Math.max(1, bredde * 0.35);
        ctx.stroke();
        ctx.restore();
    };

    /* F107 (K8): bordet skriver draabens radius i rad, men her blev d.r
       laest - samme fejl som F100 med dampene. En ellipse med radius
       undefined tegnes ikke, saa draaberne fra draabeflasken, en haeldning
       med haanden, et overloeb og et knust glas har vaeret usynlige, siden
       de blev skrevet; kun K7's vand fra glasset paa hovedet havde begge.
       rad foerst, r for det, der stadig skriver r. */
    T.tegnDraaber = function (ctx, draaber) {
        ctx.save();
        for (var i = 0; i < draaber.length; i++) {
            var d = draaber[i];
            ctx.globalAlpha = NK.klamp(d.liv === undefined ? 1 : d.liv, 0, 1);
            if (d.korn) {
                ctx.fillStyle = NK.css(d.farve, 1);
                ctx.fillRect(d.x - 1.4, d.y - 1.4, 2.8, 2.8);
                continue;
            }
            var rr = d.rad !== undefined ? d.rad : d.r;
            ctx.beginPath();
            ctx.ellipse(d.x, d.y, rr * 0.8, rr, 0, 0, Math.PI * 2);
            if (!d.farve || d.farve.a < 0.6) {
                ctx.fillStyle = "rgba(210, 230, 245, 0.18)";
                ctx.fill();
                ctx.strokeStyle = "rgba(235, 245, 255, 0.85)";
                ctx.lineWidth = 1;
                ctx.stroke();
            } else {
                ctx.fillStyle = NK.css(d.farve, 1);
                ctx.fill();
            }
        }
        ctx.restore();
    };

    /* F100: bordet skriver dampens radius i rad (r er tilfaeldighedens
       funktion i bord.js), men her blev d.r laest - og en bue med radius
       undefined tegnes ikke. Dampene fra et glas, der koger, en voldsom
       reaktion og en farvet gas har derfor vaeret usynlige, siden bord.js
       blev skrevet. rad foerst, r for det, der stadig skriver r. */
    T.tegnDampe = function (ctx, dampe) {
        ctx.save();
        for (var i = 0; i < dampe.length; i++) {
            var d = dampe[i];
            var rad = d.rad !== undefined ? d.rad : d.r;
            if (!(rad > 0)) continue;
            ctx.globalAlpha = NK.klamp(d.liv, 0, 1) * (d.farve ? 0.32 : 0.16);
            ctx.fillStyle = d.farve ? NK.css(d.farve, 1) : "#eef3f8";
            ctx.beginPath();
            ctx.arc(d.x, d.y, rad, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    };

    /* K5: dampene fra et slukket stinkskab i lokalet - et sloer i dampens
       farve over hele scenen, taettest foroven, som i den gamle sc6.8.
       styrke: 0-1 */
    T.tegnTaage = function (ctx, styrke, farve) {
        if (!(styrke > 0.01)) return;
        var Sc = S(), f = farve || { r: 190, g: 80, b: 25 };
        var rgb = Math.round(f.r) + ", " + Math.round(f.g) + ", " + Math.round(f.b);
        ctx.save();
        var g = ctx.createLinearGradient(0, 0, 0, Sc.HOEJDE);
        g.addColorStop(0, "rgba(" + rgb + ", " + (0.32 * styrke).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + rgb + ", " + (0.08 * styrke).toFixed(3) + ")");
        ctx.fillStyle = g;
        ctx.fillRect(-2000, -2000, Sc.BREDDE + 4000, Sc.HOEJDE + 4000);
        ctx.restore();
    };

    /* Pytten paa bordet efter et uheld */
    /* Et hvidt underlag paa bordpladen med en paaskrift forrest (F32):
       { x0, x1, y0, y1, tekst } i tegnebordets enheder */
    T.tegnUnderlag = function (ctx, u) {
        var b = u.x1 - u.x0, h = u.y1 - u.y0;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(u.x0 + 3, u.y0 + 3, b, h);
        ctx.fillStyle = "#f3f0e8";
        ctx.fillRect(u.x0, u.y0, b, h);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(u.x0 + 0.5, u.y0 + 0.5, b - 1, h - 1);
        if (u.tekst) {
            ctx.fillStyle = "#2a2a2a";
            ctx.font = "600 " + (u.str || 14) + "px 'Segoe UI', Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "alphabetic";
            ctx.fillText(u.tekst, u.x0 + b / 2, u.y1 - 6);
        }
        ctx.restore();
    };

    T.tegnPyt = function (ctx, pyt) {
        if (!pyt || pyt.vaad < 0.01) return;
        var BORD = pyt.y === undefined ? S().BORD : pyt.y;
        /* K10: set ovenfra er en pyt rund og ikke en streg paa bordet:
           pyt.ry er dens hoejde (uden den er den 5,5 som altid) */
        var k = pyt.ry ? pyt.ry / 5.5 : 1;
        ctx.save();
        ctx.globalAlpha = NK.klamp(pyt.vaad, 0, 1);
        ctx.fillStyle = NK.css(pyt.farve, 1);
        ctx.beginPath();
        ctx.ellipse(pyt.x, BORD + 2.5 * k, pyt.rx, 5.5 * k, 0, 0, Math.PI * 2);
        ctx.ellipse(pyt.x + pyt.rx * 0.55, BORD + 3 * k, pyt.rx * 0.45, 4.5 * k, 0, 0, Math.PI * 2);
        ctx.ellipse(pyt.x - pyt.rx * 0.6, BORD + 2 * k, pyt.rx * 0.35, 4 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctx.beginPath();
        ctx.ellipse(pyt.x - pyt.rx * 0.2, BORD + 1.5 * k, pyt.rx * 0.4, 1.3 * k, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* K8: en plet, der er blevet tilbage, efter at pytten er toerret op -
       mat, uregelmaessig og uden glans (bord.js, toerOp) */
    T.tegnPlet = function (ctx, pl) {
        if (!pl) return;
        var BORD = pl.y === undefined ? S().BORD : pl.y;
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = NK.css(pl.farve, 1);
        ctx.beginPath();
        ctx.ellipse(pl.x, BORD + 2.8, pl.rx, 4.2, 0, 0, Math.PI * 2);
        ctx.ellipse(pl.x + pl.rx * 0.5, BORD + 3.2, pl.rx * 0.4, 3.4, 0, 0, Math.PI * 2);
        ctx.ellipse(pl.x - pl.rx * 0.55, BORD + 2.4, pl.rx * 0.3, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = NK.css({ r: pl.farve.r * 0.7, g: pl.farve.g * 0.7, b: pl.farve.b * 0.7 }, 1);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(pl.x, BORD + 2.8, pl.rx, 4.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* Den groenne ramme om det, en baaret genstand vil blive brugt paa */
    T.tegnSlipMaal = function (ctx, r, tid, gg) {
        T.tegnMarkering(ctx, r, tid, "#7ee0a8", gg);
    };

    /* Haanden, der holder om et glas, mens det rystes */
    T.tegnHaand = function (ctx, p, alfa) {
        if (alfa <= 0.01) return;
        NK.Sprites.tegnPositur(ctx, "haand", p, NK.Udstyr.HAAND_ANKER, alfa);
    };

    /* Den gule ring med pilen ved siden af det, der svaever. ring: { x, y,
       r, tekst } */
    T.tegnSvaevRing = function (ctx, ring, tid, hover) {
        var puls = 1 + 0.06 * Math.sin(tid * 4);
        ctx.save();
        NK.skaer(ctx, ring.x, ring.y, ring.r * 2.2 * puls, "rgba(242, 197, 61, 0.35)");
        ctx.fillStyle = hover ? "rgba(242, 197, 61, 0.35)" : "rgba(20, 20, 26, 0.55)";
        ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r * puls, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#f2c53d";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        /* Pilen ned: "en portion til" */
        ctx.strokeStyle = "#f7f0c8";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ring.x, ring.y - 6); ctx.lineTo(ring.x, ring.y + 6);
        ctx.moveTo(ring.x - 5, ring.y + 1); ctx.lineTo(ring.x, ring.y + 6); ctx.lineTo(ring.x + 5, ring.y + 1);
        ctx.stroke();
        /* Med musen over pilen: hvad den goer (ring.tekst), til hoejre for
           den, eller til venstre, hvis der ikke er plads */
        if (hover && ring.tekst) {
            ctx.font = "700 13px 'Segoe UI', sans-serif";
            var b = ctx.measureText(ring.tekst).width + 16, h = 24;
            var x = ring.x + ring.r + 10;
            if (x + b > NK.Scene.BREDDE - 4) x = ring.x - ring.r - 10 - b;
            ctx.fillStyle = "rgba(20, 22, 28, 0.92)";
            ctx.strokeStyle = "rgba(242, 197, 61, 0.9)";
            ctx.lineWidth = 1.5;
            NK.rundtRekt(ctx, x, ring.y - h / 2, b, h, 7);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#f7f0c8";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(ring.tekst, x + 8, ring.y + 0.5);
        }
        ctx.restore();
    };

    /* ----- Rum: lugen og stinkskabet ---------------------------------------- */

    /* Lugen (gennemraekningsskabet). tekst: skiltet, fx "TIL STINKSKABET"; lys:
       0-1 naar den lige har sendt */
    T.tegnLuge = function (ctx, gg, tekst, lys, tid) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y;
        T.skygge(ctx, x + t.b / 2, t.b / 2, 0.3, y + t.h - 3);
        NK.Sprites.tegn(ctx, t.sprite, x, y);
        if (tekst) NK.tekst(ctx, tekst, x + t.skilt.x + t.skilt.b / 2, y + t.skilt.y + t.skilt.h / 2 + 0.5, { font: "800 7.5px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#e9edf1" });
        var kx = x + t.knap.x, ky = y + t.knap.y;
        NK.kugle(ctx, kx, ky, 5, "#f7f0c8", "#b99a2a");
        NK.tekst(ctx, "SEND", kx, ky + 14, { font: "800 5px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#2f343b" });
        var lampe = lys > 0.01 ? lys : 0;
        if (lampe > 0.01) NK.skaer(ctx, kx, ky + 24, 7, "rgba(126, 224, 168, 0.9)", lampe * (0.7 + 0.3 * Math.sin(tid * 8)));
        NK.kugle(ctx, kx, ky + 24, 2.2, lampe > 0.3 ? "#c8ffd9" : "#3d4a42", lampe > 0.3 ? "#3fae72" : "#243029");
    };

    /* Stinkskabet: kabinettet bag udstyret. sk: { x0, x1, top, aabning } paa bordet */
    T.tegnStinkskabBag = function (ctx, sk, tid, hover) {
        var Sc = S(), BORD = Sc.BORD, x0 = sk.x0, x1 = sk.x1, b = x1 - x0;
        var top = sk.top === undefined ? 92 : sk.top;
        ctx.save();
        /* Bagvaeg med udsugningsslidser */
        ctx.fillStyle = "#262b33";
        ctx.fillRect(x0, top, b, BORD - top);
        for (var y = top + 60; y < BORD - 30; y += 34) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
            ctx.fillRect(x0 + 24, y, b - 48, 4);
            ctx.fillStyle = "#1a1d23";
            ctx.fillRect(x0 + 24, y + 4, b - 48, 2);
        }
        /* Loftskassen med ventilator og lys */
        var g = ctx.createLinearGradient(0, top - 50, 0, top);
        g.addColorStop(0, "#8d96a2");
        g.addColorStop(1, "#5f6874");
        ctx.fillStyle = g;
        ctx.fillRect(x0 - 12, top - 50, b + 24, 52);
        ctx.fillStyle = "rgba(255, 248, 225, 0.75)";
        NK.rundtRekt(ctx, x0 + 30, top - 4, b - 60, 4, 2);
        ctx.fill();
        NK.skaer(ctx, x0 + b / 2, top + 20, 160, "rgba(255, 248, 225, 0.08)");
        /* Ventilatoren drejer, naar skabet suger */
        var vx = x0 + b / 2, vy = top - 25;
        ctx.fillStyle = "#3a4049";
        ctx.beginPath(); ctx.arc(vx, vy, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#aab3bd";
        ctx.lineWidth = 2;
        for (var k = 0; k < 4; k++) {
            var v = tid * (sk.taendt === false ? 0 : 9) + k * Math.PI / 2;
            ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + Math.cos(v) * 13, vy + Math.sin(v) * 13); ctx.stroke();
        }
        ctx.strokeStyle = "#dfe5ea";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(vx, vy, 16, 0, Math.PI * 2); ctx.stroke();
        NK.tekst(ctx, "STINKSKAB", x0 + 22, top - 25, { font: "800 11px 'Segoe UI', sans-serif", linje: "middle", farve: "#e9edf1" });
        /* Hylder inde i skabet tegnes igen oven paa bagvaeggen */
        (Sc.HYLDER || []).forEach(function (H) {
            if (H.x0 < x0 || H.x1 > x1) return;
            ctx.fillStyle = "#8d96a2";
            ctx.fillRect(H.x0, H.y, H.x1 - H.x0, 7);
            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
            ctx.fillRect(H.x0, H.y, H.x1 - H.x0, 1.5);
            ctx.fillStyle = "#5f6874";
            for (var hx = H.x0 + 10; hx < H.x1 - 12; hx += 180) ctx.fillRect(hx, H.y + 7, 5, 14);
            ctx.fillRect(H.x1 - 15, H.y + 7, 5, 14);
        });
        /* Sidestolper */
        ctx.fillStyle = "#6b747f";
        ctx.fillRect(x0 - 12, top - 50, 12, BORD - top + 50);
        ctx.fillRect(x1, top - 50, 12, BORD - top + 50);
        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.fillRect(x0 - 12, top - 50, 2, BORD - top + 50);
        ctx.fillRect(x1, top - 50, 2, BORD - top + 50);
        ctx.restore();
        if (sk.kontakt) T.tegnUdsugningKontakt(ctx, sk, hover);
    };

    /* K5: stinkskabets panel paa hoejre stolpe - en lampe, der lyser groent,
       naar udsugningen koerer, lufthastigheden og en vippekontakt (I og 0),
       som i den gamle sc6.8. sk.kontakt er panelets midte; det er 36 x 64,
       og det er det, bord.overKontakt rammer. */
    T.tegnUdsugningKontakt = function (ctx, sk, hover) {
        var k = sk.kontakt, paa = sk.taendt !== false;
        var b = 36, h = 64, x = k.x - b / 2, y = k.y - h / 2;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        NK.rundtRekt(ctx, x + 2, y + 3, b, h, 5);
        ctx.fill();
        var g = ctx.createLinearGradient(x, y, x + b, y);
        g.addColorStop(0, "#9aa3ae");
        g.addColorStop(1, "#6f7883");
        ctx.fillStyle = g;
        NK.rundtRekt(ctx, x, y, b, h, 5);
        ctx.fill();
        ctx.strokeStyle = hover ? "#f2c53d" : "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = hover ? 2 : 1;
        ctx.stroke();
        /* Lampen */
        var lx = k.x, ly = y + 11;
        if (paa) NK.skaer(ctx, lx, ly, 12, "rgba(80, 230, 140, 0.8)", 0.7);
        NK.kugle(ctx, lx, ly, 4.2, paa ? "#b9ffd6" : "#7a3a3a", paa ? "#1fae5c" : "#3b1c1c");
        /* Lufthastigheden */
        ctx.fillStyle = "#15171b";
        ctx.fillRect(x + 4, y + 19, b - 8, 10);
        NK.tekst(ctx, paa ? "0,50" : "0,00", k.x, y + 24.5, {
            font: "700 8px Consolas, 'Courier New', monospace", justering: "center", linje: "middle",
            farve: paa ? "#7df0a8" : "#3c6650"
        });
        /* Vippekontakten: den nedtrykkede halvdel er moerkest */
        var kx = k.x, ky = y + 47;
        ctx.fillStyle = "#15171b";
        NK.rundtRekt(ctx, kx - 11, ky - 15, 22, 30, 4);
        ctx.fill();
        var t = ctx.createLinearGradient(0, ky - 14, 0, ky);
        t.addColorStop(0, paa ? "#2f8f5b" : "#5b636e");
        t.addColorStop(1, paa ? "#1f6a42" : "#3a4049");
        ctx.fillStyle = t;
        NK.rundtRekt(ctx, kx - 9, ky - 13, 18, 13, 3);
        ctx.fill();
        var u = ctx.createLinearGradient(0, ky, 0, ky + 14);
        u.addColorStop(0, paa ? "#3a4049" : "#8f2f28");
        u.addColorStop(1, paa ? "#5b636e" : "#b8433a");
        ctx.fillStyle = u;
        NK.rundtRekt(ctx, kx - 9, ky + 1, 18, 13, 3);
        ctx.fill();
        NK.tekst(ctx, "I", kx, ky - 6.5, { font: "800 9px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: paa ? "#e9fff1" : "#aeb5bf" });
        NK.tekst(ctx, "0", kx, ky + 7.5, { font: "800 9px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: paa ? "#aeb5bf" : "#ffe3e0" });
        ctx.restore();
    };

    /* Stinkskabets glasrude foran udstyret. Ruden er skubbet op, saa der
       er en aabning nederst (sk.aabning, standard 150) at arbejde i */
    T.tegnStinkskabFor = function (ctx, sk) {
        var Sc = S(), BORD = Sc.BORD, x0 = sk.x0, x1 = sk.x1, b = x1 - x0;
        var top = sk.top === undefined ? 92 : sk.top;
        var bund = BORD - (sk.aabning === undefined ? 150 : sk.aabning);
        /* rude: false: ruden er skubbet helt op, saa den ikke daekker noget */
        if (sk.rude === false || bund <= top + 10) return;
        ctx.save();
        var g = ctx.createLinearGradient(x0, top, x1, bund);
        g.addColorStop(0, "rgba(200, 225, 245, 0.10)");
        g.addColorStop(0.45, "rgba(200, 225, 245, 0.03)");
        g.addColorStop(0.55, "rgba(255, 255, 255, 0.10)");
        g.addColorStop(1, "rgba(200, 225, 245, 0.05)");
        ctx.fillStyle = g;
        ctx.fillRect(x0, top, b, bund - top);
        /* Rudens ramme og haandtag */
        ctx.fillStyle = "#8d96a2";
        ctx.fillRect(x0, bund - 4, b, 10);
        ctx.fillStyle = "#dfe5ea";
        ctx.fillRect(x0, bund - 4, b, 1.5);
        ctx.fillStyle = "#5f6874";
        ctx.fillRect(x0 + b / 2 - 40, bund + 6, 80, 5);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x0 + 0.5, top + 0.5, b - 1, bund - top - 1);
        /* Refleks */
        ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x0 + b * 0.15, bund - 10); ctx.lineTo(x0 + b * 0.35, top + 10); ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0 + b * 0.22, bund - 10); ctx.lineTo(x0 + b * 0.42, top + 10); ctx.stroke();
        ctx.restore();
    };

    /* Etiketten under rumpilen (F104). Den staar midt under pilen, men
       holder sig RUMPIL_KANT inden for scenen: en lang titel
       (»Kemikaliedepotet«, 99 enheder ved 12 px) skubbes ind mod midten i
       stedet for at falde ud over kanten - i begge sider. En titel, der
       kan staa midt under pilen, staar der som foer. Bredden maales med
       den skrift, der tegnes med, for skriften er ikke den samme paa alle
       maskiner. Svarer med midten (x), grundlinjens hoejde (y) og kanterne
       (x0, x1) i scenens enheder - proeverummets selvtest spoerger ogsaa. */
    var RUMPIL_KANT = 8;
    var RUMPIL_SKRIFT = "700 12px 'Segoe UI', sans-serif";
    T.RUMPIL_KANT = RUMPIL_KANT;
    T.rumpilEtiket = function (ctx, side, y, titel) {
        var Sc = S(), x = side === "venstre" ? 40 : Sc.BREDDE - 40;
        ctx.save();
        ctx.font = RUMPIL_SKRIFT;
        var b = ctx.measureText(titel).width;
        ctx.restore();
        var cx = Math.max(RUMPIL_KANT + b / 2, Math.min(Sc.BREDDE - RUMPIL_KANT - b / 2, x));
        return { x: cx, y: y + 40, b: b, x0: cx - b / 2, x1: cx + b / 2, pil: x };
    };

    /* Pilen til naborummet. side: "venstre" | "hoejre"; alfa 0-1.
       laast (P9): doeren derind er laast - pilen pulserer ikke, er
       daempet og har en haengelaas paa kanten. Uden laast tegnes den som
       foer, streg for streg. */
    T.tegnRumpil = function (ctx, side, y, titel, alfa, tid, laast) {
        var Sc = S(), x = side === "venstre" ? 40 : Sc.BREDDE - 40;
        var puls = laast ? 1 : 1 + 0.04 * Math.sin(tid * 3);
        ctx.save();
        ctx.globalAlpha = alfa;
        NK.skaer(ctx, x, y, 34 * puls, laast ? "rgba(160, 160, 172, 0.22)" : "rgba(242, 197, 61, 0.35)");
        ctx.fillStyle = "rgba(20, 20, 26, 0.85)";
        ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = laast ? "#8a8272" : "#f2c53d";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = laast ? "rgba(247, 240, 200, 0.4)" : "#f7f0c8";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        var d = side === "venstre" ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(x - d * 8, y); ctx.lineTo(x + d * 8, y);
        ctx.moveTo(x + d * 1, y - 7); ctx.lineTo(x + d * 8, y); ctx.lineTo(x + d * 1, y + 7);
        ctx.stroke();
        if (laast) T.tegnHaengelaas(ctx, x + 16, y + 14);
        if (titel) {
            var et = T.rumpilEtiket(ctx, side, y, titel);
            NK.tekst(ctx, titel, et.x, et.y, { font: RUMPIL_SKRIFT, justering: "center", linje: "middle", farve: laast ? "#b9b3a0" : "#f7f0c8" });
        }
        ctx.restore();
    };

    /* En lille haengelaas med midten i (x, y), ca. 16 enheder hoej (P9:
       paa pilen til et laast rum). k skalerer den. */
    T.tegnHaengelaas = function (ctx, x, y, k) {
        k = k || 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(k, k);
        ctx.lineCap = "round";
        /* Boejlen */
        ctx.strokeStyle = "#14141a";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-4.5, 0); ctx.lineTo(-4.5, -3.5); ctx.arc(0, -3.5, 4.5, Math.PI, 0); ctx.lineTo(4.5, 0); ctx.stroke();
        ctx.strokeStyle = "#c9ced6";
        ctx.lineWidth = 2.4;
        ctx.stroke();
        /* Kassen med noeglehullet */
        ctx.fillStyle = "#f2c53d";
        ctx.strokeStyle = "#14141a";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-7, -1, 14, 11, 2); else ctx.rect(-7, -1, 14, 11);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#14141a";
        ctx.beginPath(); ctx.arc(0, 3.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-0.8, 4, 1.6, 3.5);
        ctx.restore();
    };
    /* =====================================================================
       Gas opsamlet over vand og knaldet (K7, sc1.3 knaldgas)
       ===================================================================== */

    /* Gassernes farve i slangen, naar de stroemmer (den gamle sc1.3's) */
    T.GASFARVE = { "H2(g)": "#dfe7ef", "O2(g)": "#ef6a5c", "N2(g)": "#9fb6d8" };

    /* Trykflasken: spriten, skulderens farve efter opstillingen (skulder:
       { r, g, b } paa posten - roed til brandfarlig gas, hvid til
       dioxygen, som paa rigtige flasker), etiketten med formlen og
       piktogrammerne og manometerets viser. flow (0-1) slaar viseren lidt
       ned, mens gassen stroemmer. maerker: piktogrammerne (bord.js). */
    T.tegnTrykflaske = function (ctx, gg, tid, maerker) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, k = t.b / 150;
        T.skygge(ctx, x + t.b / 2, t.b * 0.42, 0.35, y + t.h - 3);
        NK.Sprites.tegn(ctx, t.sprite, x, y, t.b, t.h);
        var sk = gg.spec && gg.spec.skulder;
        if (sk && t.skulder) {
            var s = t.skulder;
            ctx.save();
            ctx.translate(x, y);
            ctx.beginPath();
            ctx.moveTo(s.x0, s.y);
            ctx.bezierCurveTo(s.x0, s.top + (s.y - s.top) * 0.35, s.x0 + (s.x1 - s.x0) * 0.23, s.top, (s.x0 + s.x1) / 2, s.top);
            ctx.bezierCurveTo(s.x1 - (s.x1 - s.x0) * 0.23, s.top, s.x1, s.top + (s.y - s.top) * 0.35, s.x1, s.y);
            ctx.closePath();
            var g = ctx.createLinearGradient(s.x0, 0, s.x1, 0);
            g.addColorStop(0, NK.css({ r: sk.r * 0.35, g: sk.g * 0.35, b: sk.b * 0.35, a: 0.95 }));
            g.addColorStop(0.36, NK.css({ r: Math.min(255, sk.r * 1.08 + 10), g: Math.min(255, sk.g * 1.08 + 10), b: Math.min(255, sk.b * 1.08 + 10), a: 0.95 }));
            g.addColorStop(0.55, NK.css({ r: sk.r * 0.8, g: sk.g * 0.8, b: sk.b * 0.8, a: 0.95 }));
            g.addColorStop(1, NK.css({ r: sk.r * 0.3, g: sk.g * 0.3, b: sk.b * 0.3, a: 0.95 }));
            ctx.fillStyle = g;
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
            ctx.lineWidth = 3.5 * k;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(s.x0 + 13 * k, s.y - 6 * k);
            ctx.quadraticCurveTo(s.x0 + 16 * k, s.top + 16 * k, (s.x0 + s.x1) / 2 - 6 * k, s.top + 9 * k);
            ctx.stroke();
            ctx.restore();
        }
        /* Etiketten: formlen stort, navnet under og piktogrammerne nederst */
        var pa = t.papir, linjer = gg.etiket ? (Array.isArray(gg.etiket) ? gg.etiket : [gg.etiket]) : [];
        if (pa) {
            var cx = x + pa.x + pa.b / 2;
            if (linjer[0]) NK.tekst(ctx, linjer[0], cx, y + pa.y + pa.h * 0.3, { str: pa.b * 0.42, vaegt: 800, justering: "center", linje: "middle", farve: "#1f2328", maks: pa.b - 6 });
            if (linjer[1]) NK.tekst(ctx, linjer[1], cx, y + pa.y + pa.h * 0.52, { str: pa.b * 0.15, vaegt: 600, justering: "center", linje: "middle", farve: "#4a4f57", maks: pa.b - 6 });
            if (maerker && maerker.length) {
                var ps = Math.min(pa.b / (maerker.length * 2.25), pa.h * 0.15);
                var b = maerker.length * ps * 2.25, mx = cx - b / 2 + ps * 1.125, my = y + pa.y + pa.h * 0.8;
                maerker.forEach(function (m, i) { T.tegnPiktogram(ctx, m, mx + i * ps * 2.25, my, ps); });
            }
        }
        /* Manometerets viser */
        var m2 = t.manometer;
        if (m2) {
            var tryk = 0.74 - 0.1 * NK.klamp(gg.flow || 0, 0, 1);
            var v = Math.PI * 0.75 + tryk * Math.PI * 1.5;
            ctx.save();
            ctx.strokeStyle = "#c0392b";
            ctx.lineWidth = 1.3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x + m2.x, y + m2.y);
            ctx.lineTo(x + m2.x + Math.cos(v) * m2.r * 0.78, y + m2.y + Math.sin(v) * m2.r * 0.78);
            ctx.stroke();
            ctx.fillStyle = "#2b2f37";
            ctx.beginPath();
            ctx.arc(x + m2.x, y + m2.y, 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    };

    /* Slangens vej fra flaskens studs ned i karret og hen under hullet i
       hylden: nr 0 er den flaske, der staar laengst vaek, og den gaar
       yderst - taettest ved karrets vaeg og lavest langs bunden - saa
       slangerne ikke krydser hinanden. Giver [{ M | L | C, ... }] og enden. */
    T.slangeSti = function (fra, kar, nr) {
        var t = kar.type, x0 = kar.p.x - kar.anker.x, y0 = kar.p.y - kar.anker.y;
        var kantX = x0 + t.flade.x0 + 13 + 12 * nr;
        var bundY = y0 + t.bund - 8 - 10 * nr;
        var endeX = x0 + t.hulX + (nr ? 5 : -5);
        var endeY = y0 + t.hylde + 20;
        var bue = Math.min(fra.y, y0) - 70 + 42 * nr;
        return {
            ende: { x: endeX, y: endeY },
            sti: [
                ["M", fra.x, fra.y],
                ["C", fra.x, bue, kantX - 12, bue - 20, kantX, y0 + 12],
                ["L", kantX, bundY - 36],
                ["C", kantX, bundY, kantX + 28, bundY, kantX + 60, bundY],
                ["L", endeX - 20, bundY],
                ["C", endeX, bundY, endeX, bundY - 10, endeX, endeY]
            ]
        };
    };

    function slangeVej(ctx, sti) {
        ctx.beginPath();
        sti.forEach(function (p) {
            if (p[0] === "M") ctx.moveTo(p[1], p[2]);
            else if (p[0] === "L") ctx.lineTo(p[1], p[2]);
            else ctx.bezierCurveTo(p[1], p[2], p[3], p[4], p[5], p[6]);
        });
    }

    /* En slange. flow 0-1: gassen, der stroemmer, som en stiplet linje i
       gassens farve */
    T.tegnSlange = function (ctx, sti, flow, farve, tid) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        slangeVej(ctx, sti);
        ctx.strokeStyle = "#1b1e25";
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = "#7d8697";
        ctx.lineWidth = 4.6;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (flow > 0.01) {
            ctx.setLineDash([12, 20]);
            ctx.lineDashOffset = -tid * 170;
            ctx.strokeStyle = farve || "#dfe7ef";
            ctx.globalAlpha = NK.klamp(flow, 0, 1) * 0.9;
            ctx.lineWidth = 2.6;
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Det pneumatiske kar: slangerne (under vand), karret oven paa og
       boblerne oeverst. slanger: [{ sti, flow, farve }] */
    T.tegnKar = function (ctx, kar, tid, slanger) {
        var t = kar.type, x = kar.p.x - kar.anker.x, y = kar.p.y - kar.anker.y;
        T.skygge(ctx, x + t.b / 2, t.b * 0.52, 0.3, y + t.h - 3);
        (slanger || []).forEach(function (s) { T.tegnSlange(ctx, s.sti, s.flow, s.farve, tid); });
        NK.Sprites.tegn(ctx, t.sprite, x, y, t.b, t.h);
        var bobler = kar.bobler || [];
        if (!bobler.length) return;
        ctx.save();
        bobler.forEach(function (b) {
            if (b.vent > 0) return;
            ctx.strokeStyle = "rgba(225, 242, 252, 0.85)";
            ctx.lineWidth = 1.1;
            ctx.fillStyle = "rgba(225, 242, 252, 0.18)";
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });
        ctx.restore();
    };

    /* Hvor gassen i det omvendte maaleglas slutter: vandet staar fra
       aabningen (nederst) og op, og resten er gas. Giver y i glassets
       egne koordinater for et rumfang gas (mL). */
    T.gasGraense = function (t, gasMl) {
        var vand = Math.max(0, t.maks - gasMl);
        return NK.vaeskeNiveau(t.indre, vand * t.mlPrAreal);
    };

    /* Maaleglasset paa hovedet. gg.gasrum er gassen, gg.vand er vandet i
       glasset (mL), gg.dug det fortaettede vand paa indersiden efter et
       knald (µmol), og gg.front flammefronten (0-1), der farer op
       gennem glasset i knaldets foerste brøkdel af et sekund. Stregerne
       maaler gassen fra den lukkede ende, og tallene staar lodret til
       venstre for glasset, saa de kan laeses. */
    T.tegnGasglas = function (ctx, gg, tid) {
        var t = gg.type, gs = t.gasStreger || { hver: 10 }, k = t.b / 44;
        var ind = t.indre, x0 = Infinity, x1 = -Infinity, top = Infinity, bund = -Infinity;
        ind.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); top = Math.min(top, q.y); bund = Math.max(bund, q.y); });
        var gasMl = NK.Stof.gasMl(gg.gasrum);
        var vand = gg.vand || 0;
        var vandY = NK.vaeskeNiveau(ind, vand * t.mlPrAreal);
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(-gg.anker.x, -gg.anker.y);

        /* Indholdet klippes til indersiden */
        ctx.save();
        NK.polySti(ctx, ind);
        ctx.clip();
        if (gasMl > 0.05) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
            ctx.fillRect(x0, top - 2, x1 - x0, vandY - top + 2);
        }
        if (vand > 0.05) {
            var vg = ctx.createLinearGradient(0, vandY, 0, bund);
            vg.addColorStop(0, "rgba(120, 190, 235, 0.42)");
            vg.addColorStop(1, "rgba(70, 140, 195, 0.5)");
            ctx.fillStyle = vg;
            ctx.fillRect(x0, vandY, x1 - x0, bund - vandY + 2);
            ctx.fillStyle = "rgba(200, 235, 255, 0.7)";
            ctx.fillRect(x0, vandY - 0.8, x1 - x0, 1.6);
        }
        /* Flammefronten farer op gennem glasset ved knaldet */
        if (gg.front >= 0 && gg.front !== undefined && gg.front !== null) {
            var fy = bund - (bund - top) * gg.front;
            var fg = ctx.createLinearGradient(0, fy - 24, 0, bund);
            fg.addColorStop(0, "rgba(255, 240, 180, 0)");
            fg.addColorStop(0.15, "rgba(255, 230, 150, " + (0.9 * (gg.frontAlfa || 0)) + ")");
            fg.addColorStop(1, "rgba(255, 120, 40, " + (0.35 * (gg.frontAlfa || 0)) + ")");
            ctx.fillStyle = fg;
            ctx.fillRect(x0, fy - 24, x1 - x0, bund - fy + 24);
        }
        /* Dug: vanddamp, der er fortaettet paa indersiden. Pladserne er
           faste (et frø pr. draabe), saa duggen ikke flimrer */
        var dug = Math.min(60, Math.round((gg.dug || 0) / 30));
        if (dug > 0) {
            ctx.fillStyle = "rgba(210, 235, 250, 0.7)";
            for (var i = 0; i < dug; i++) {
                var a = Math.sin(i * 12.9898) * 43758.5453, b2 = Math.sin(i * 78.233) * 12345.678;
                var u = a - Math.floor(a), w = b2 - Math.floor(b2);
                var dx = x0 + 2 + u * (x1 - x0 - 4), dy = top + 4 + w * (bund - top - 10);
                var r = (0.8 + ((i * 7) % 5) * 0.3) * k;
                ctx.beginPath();
                ctx.ellipse(dx, dy, r * 0.8, r, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();

        /* Glasset selv: maaleglassets sprite, vendt om */
        ctx.save();
        ctx.translate(0, t.h);
        ctx.scale(1, -1);
        NK.Sprites.tegn(ctx, t.sprite, 0, 0, t.b, t.h);
        ctx.restore();

        /* Stregerne for gassen, maalt fra den lukkede ende */
        ctx.strokeStyle = "rgba(238, 246, 252, 0.85)";
        ctx.lineCap = "round";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        var trin = gs.smaa || gs.hver, til = gs.til || t.maks, tal = [];
        for (var V = trin; V <= til + 1e-9; V += trin) {
            var yS = T.gasGraense(t, V);
            var lang = Math.abs(V / gs.hver - Math.round(V / gs.hver)) < 1e-6;
            ctx.moveTo(x0 + 0.5, yS);
            ctx.lineTo(x0 + 0.5 + (lang ? gs.lang : gs.kort) * k, yS);
            if (lang) tal.push({ V: V, y: yS });
        }
        ctx.stroke();
        tal.forEach(function (s) {
            NK.tekst(ctx, String(s.V), -3, s.y, { font: "700 10.5px 'Segoe UI', sans-serif", justering: "right", linje: "middle",
                farve: "rgba(232, 240, 248, 0.95)", kant: true, kantBredde: 3 });
        });
        NK.tekst(ctx, "mL", -3, top + 3, { font: "600 8.5px 'Segoe UI', sans-serif", justering: "right", linje: "middle", farve: "rgba(232, 240, 248, 0.8)", kant: true, kantBredde: 2.6 });

        /* Det valgte glas har en tynd gul ramme */
        if (gg.valgt) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.75)";
            ctx.lineWidth = 1.6;
            NK.rundtRekt(ctx, -3, -3, t.b + 6, t.h + 6, 6);
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Knaldet: stikflammen ud af aabningen, blinket, trykboelgen, roegen
       og gnisterne. e: { x, y, styrke, stik, blink, ringe, roeg, gnister }
       fra bord.js (den gamle sc1.3's knald). */
    T.tegnKnald = function (ctx, e) {
        if (!e) return;
        var i;
        ctx.save();
        if (e.stik > 0) {
            var L = (24 + 120 * e.styrke) * e.stik, B = (14 + 36 * e.styrke) * e.stik;
            var sg = ctx.createLinearGradient(0, e.y, 0, e.y + L);
            sg.addColorStop(0, "rgba(255, 250, 215, 0.95)");
            sg.addColorStop(0.35, "rgba(255, 190, 70, 0.85)");
            sg.addColorStop(1, "rgba(255, 90, 30, 0)");
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.moveTo(e.x - B * 0.5, e.y);
            ctx.bezierCurveTo(e.x - B, e.y + L * 0.35, e.x - B * 0.3, e.y + L * 0.8, e.x, e.y + L);
            ctx.bezierCurveTo(e.x + B * 0.3, e.y + L * 0.8, e.x + B, e.y + L * 0.35, e.x + B * 0.5, e.y);
            ctx.closePath();
            ctx.fill();
        }
        if (e.blink > 0) NK.skaer(ctx, e.x, e.y, 40 + 240 * e.styrke, "rgba(255, 235, 170, 0.9)", e.blink * (0.35 + 0.65 * e.styrke));
        (e.ringe || []).forEach(function (r) {
            ctx.globalAlpha = NK.klamp(r.liv, 0, 1) * 0.55;
            ctx.strokeStyle = "#fff3d0";
            ctx.lineWidth = 3 * r.liv + 0.5;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();
        });
        for (i = 0; i < (e.roeg || []).length; i++) {
            var p = e.roeg[i];
            ctx.globalAlpha = NK.klamp(p.liv, 0, 1) * 0.28;
            ctx.fillStyle = "#dfe6ee";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
        for (i = 0; i < (e.gnister || []).length; i++) {
            var gn = e.gnister[i];
            ctx.globalAlpha = NK.klamp(gn.liv, 0, 1);
            ctx.fillStyle = gn.farve;
            ctx.beginPath();
            ctx.arc(gn.x, gn.y, gn.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    };

    /* ----- Buretten (K8) ---------------------------------------------------
       Stativet med foden og den hvide flise, stangen og klemmen, tragten,
       roeret med skalaen, hanen og spidsen - alt i typens egne
       koordinater (udstyr.js, buret). Vaesken staar fra menisken ned til
       nederste streg (nominel) og fylder keglen og spidsen under den, saa laenge der er
       noget i buretten. Skalaen er 0 foroven og nominel forneden: en streg pr.
       mL, en laengere pr. 5 og et tal pr. talHver. Tallene er smaa - det er
       zoomboblen, der skal laese dem (T.tegnBuretSkala).
       Hanens greb staar paa tvaers af roeret, naar den er lukket, og
       langs med det, naar den er aaben, som paa en rigtig hane. */
    T.buretNiveau = function (t, V) {
        return t.nul + (t.nominel - V) * t.prMl;
    };

    T.tegnBuret = function (ctx, gg, tid) {
        var t = gg.type, x0 = gg.p.x - gg.anker.x, y0 = gg.p.y - gg.anker.y;
        var B = NK.Beholder, St = NK.Stof;
        var V = gg.indhold ? B.volumen(gg) : 0;
        var rx = t.ror.x, rh = t.ror.halv, bund = t.ror.bund, top = t.tragt.y1;
        var yBund = t.nul + t.nominel * t.prMl;
        /* aflaesBund: lys skala og svagt blaa vaeske, saa den kan ses mod vaeggen */
        var lys = !!(gg.spec && gg.spec.aflaesBund);
        T.skygge(ctx, x0 + t.b / 2, t.b * 0.5, 0.3, y0 + t.h - 2);
        ctx.save();
        ctx.translate(x0, y0);

        /* Foden og flisen */
        var fg = ctx.createLinearGradient(0, t.fod.y, 0, t.fod.y + t.fod.h);
        fg.addColorStop(0, "#5b626d");
        fg.addColorStop(1, "#2c3139");
        ctx.fillStyle = fg;
        NK.rundtRekt(ctx, 0, t.fod.y, t.b, t.fod.h, 2.5);
        ctx.fill();
        ctx.fillStyle = "#f4f6f8";
        ctx.fillRect(t.flise.x0, t.flise.y, t.flise.x1 - t.flise.x0, t.fod.y - t.flise.y);
        ctx.strokeStyle = "rgba(120, 130, 140, 0.8)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(t.flise.x0 + 0.4, t.flise.y + 0.4, t.flise.x1 - t.flise.x0 - 0.8, t.fod.y - t.flise.y - 0.8);

        /* Stangen */
        var sg = ctx.createLinearGradient(t.stang.x, 0, t.stang.x + t.stang.b, 0);
        sg.addColorStop(0, "#5d6574");
        sg.addColorStop(0.5, "#e6ebf1");
        sg.addColorStop(1, "#525a68");
        ctx.fillStyle = sg;
        ctx.fillRect(t.stang.x, t.stang.top, t.stang.b, t.fod.y - t.stang.top);
        ctx.fillStyle = "#4a515d";
        ctx.fillRect(t.stang.x - 1, t.stang.top - 3, t.stang.b + 2, 4);

        /* Klemmen: en arm fra stangen og kaeber om roeret */
        var ky = t.klemme.y;
        ctx.fillStyle = "#3a4049";
        ctx.fillRect(t.stang.x + t.stang.b, ky - 3, rx - rh - 3 - t.stang.x - t.stang.b, 6);
        ctx.fillStyle = "#2f343c";
        NK.rundtRekt(ctx, t.stang.x - 3, ky - 6, t.stang.b + 6, 12, 2);
        ctx.fill();
        NK.rundtRekt(ctx, rx - rh - 5, ky - 8, 2 * rh + 10, 16, 3);
        ctx.fill();

        /* Vaesken: fra menisken til 50-stregen, og keglen og spidsen, naar
           der er noget i buretten */
        var fo = V > 0.005 ? (St.farve(B.samlet(gg), B.lysvej(gg)) || St.VAND) : null;
        if (fo) {
            var farve = lys ? "rgba(150, 206, 240, 0.55)" : NK.css({ r: fo.r, g: fo.g, b: fo.b, a: Math.max(0.35, fo.a) });
            var yv = Math.max(top, Math.min(yBund, T.buretNiveau(t, V)));
            ctx.fillStyle = farve;
            ctx.fillRect(rx - rh, yv, 2 * rh, bund - yv);
            ctx.beginPath();
            ctx.moveTo(rx - rh, bund);
            ctx.lineTo(rx + rh, bund);
            ctx.lineTo(rx + 1.4, t.hane.y - t.hane.r);
            ctx.lineTo(rx - 1.4, t.hane.y - t.hane.r);
            ctx.closePath();
            ctx.fill();
            /* luft: spidsen er ikke fyldt endnu (titrerudstyr.js) */
            if (!(gg.luft > 0.02)) ctx.fillRect(rx - 1.1, t.hane.y, 2.2, t.spids.y - t.hane.y);
            /* Menisken: en tynd, moerk bue i overfladen */
            if (V > 0.05 && yv > top + 0.5) {
                ctx.strokeStyle = "rgba(20, 10, 30, 0.8)";
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(rx - rh, yv);
                ctx.quadraticCurveTo(rx, yv + 2.2, rx + rh, yv);
                ctx.stroke();
            }
        }

        /* Glasset: tragten, roeret, keglen og spidsen */
        ctx.fillStyle = "rgba(225, 238, 247, 0.28)";
        ctx.strokeStyle = "rgba(60, 80, 95, 0.7)";
        ctx.lineWidth = 1;
        /* tragtAf: en loes tragt er taget af, og roeret ender i en lige kant
           (titrerudstyr.js) */
        var tb = gg.tragtAf ? rh + 1 : t.tragt.b / 2, ty = gg.tragtAf ? t.tragt.y0 + 6 : t.tragt.y0;
        ctx.beginPath();
        ctx.moveTo(rx - tb, ty);
        ctx.lineTo(rx - rh - 1, top);
        ctx.lineTo(rx - rh - 2, bund);
        ctx.lineTo(rx - 2.4, t.hane.y - t.hane.r);
        ctx.lineTo(rx - 2.4, t.hane.y + t.hane.r);
        ctx.lineTo(rx - 1.6, t.spids.y);
        ctx.lineTo(rx + 1.6, t.spids.y);
        ctx.lineTo(rx + 2.4, t.hane.y + t.hane.r);
        ctx.lineTo(rx + 2.4, t.hane.y - t.hane.r);
        ctx.lineTo(rx + rh + 2, bund);
        ctx.lineTo(rx + rh + 1, top);
        ctx.lineTo(rx + tb, ty);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(rx + rh - 1.2, top + 4);
        ctx.lineTo(rx + rh - 1.2, bund - 4);
        ctx.stroke();

        /* Skalaen */
        ctx.strokeStyle = lys ? "rgba(240, 246, 250, 0.95)" : "rgba(20, 28, 36, 0.85)";
        for (var m = 0; m <= t.nominel; m++) {
            var y = t.nul + m * t.prMl;
            var l = m % 10 === 0 ? 7 : (m % 5 === 0 ? 5 : 3);
            ctx.lineWidth = m % 5 === 0 ? 0.6 : 0.35;
            ctx.beginPath();
            ctx.moveTo(rx - rh, y);
            ctx.lineTo(rx - rh + l, y);
            ctx.stroke();
            if (m % (t.talHver || 10) === 0) {
                NK.tekst(ctx, String(m), rx - rh - (lys ? 4 : 3), y, { font: (lys ? "700 8px" : "600 5.5px") + " 'Segoe UI', sans-serif", justering: "right", linje: "middle", farve: lys ? "#eef4f8" : "#20262e" });
            }
        }

        /* Den hurtige straale fra spidsen ned i vaesken (bord.opdaterBuret);
           de langsomme farter er draaber, som bordet tegner */
        if (gg.taendt && gg.stroemTil && fo) {
            ctx.strokeStyle = NK.css({ r: fo.r, g: fo.g, b: fo.b, a: Math.max(0.6, fo.a) });
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(rx, t.spids.y);
            ctx.lineTo(rx, gg.stroemTil - y0);
            ctx.stroke();
        }

        /* Hanen: tappen og grebet */
        var h = t.hane, aaben = !!gg.taendt;
        NK.kugle(ctx, rx, h.y, h.r, "#ffffff", "#9aa6b2");
        ctx.save();
        ctx.translate(rx, h.y);
        ctx.fillStyle = aaben ? "#2f7fd0" : "#3b6ea5";
        ctx.strokeStyle = "#1d3b5c";
        ctx.lineWidth = 0.8;
        if (aaben) {
            NK.rundtRekt(ctx, h.r + 1, -h.greb / 2, 4, h.greb, 2);
        } else {
            NK.rundtRekt(ctx, h.r - 1, -2, h.greb, 4, 2);
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.restore();
    };

    /* Buretten tæt paa, i zoomboblen: seks mL af skalaen omkring menisken
       med en streg pr. 0,1 mL, en laengere pr. 0,5 og et tal pr. mL - det,
       man ser, naar man boejer sig ned i hoejde med menisken. Aflaesningen
       staar ingen steder: det er det, eleven skal goere.
       aflaesBund paa posten (titrerudstyr.js): til en farveloes vaeske.
       Skalaen er taettere paa, vaesken er lyseblaa, og det er BUNDEN af
       menisken, der staar ud for aflaesningen. Uden den er det kanten, som
       ved moerk permanganat. */
    /* Farven i buretten. En farvet vaeske, der er saa moerk, at den ses sort,
       (kaliumpermanganat) vises i et tyndere lag, saa farven kan ses */
    T.buretFarve = function (gg, mindst) {
        var B = NK.Beholder, o = B.samlet(gg), l = B.lysvej(gg), f = NK.Stof.farve(o, l) || NK.Stof.VAND;
        for (var i = 0; i < 40 && f.a > 0.9 && Math.max(f.r, f.g, f.b) < mindst; i++) { l *= 0.8; f = NK.Stof.farve(o, l); }
        return f;
    };
    T.tegnBuretSkala = function (ctx, gg, cx, cy, R, alfa, forbind) {
        var t = gg.type, B = NK.Beholder, St = NK.Stof;
        if (alfa < 0.02) return;
        /* Den stiplede streg til menisken, som boblens til et glas */
        if (forbind) {
            var dx = forbind.x - cx, dy = forbind.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
            ctx.save();
            ctx.globalAlpha = alfa;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 5]);
            ctx.beginPath();
            ctx.moveTo(cx + dx / d * R, cy + dy / d * R);
            ctx.lineTo(forbind.x, forbind.y);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
            ctx.beginPath();
            ctx.arc(forbind.x, forbind.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        var V = gg.indhold ? B.volumen(gg) : 0;
        var aflaest = t.nominel - V;                     /* mL paa skalaen */
        var midt = NK.klamp(aflaest, -2.2, t.nominel + 0.5);
        var bundm = !!(gg.spec && gg.spec.aflaesBund), taet = bundm || !!(gg.spec && gg.spec.aflaesKant);
        var prMl = R * (taet ? 0.5 : 0.3);               /* px pr. mL */
        var yAf = function (mL) { return cy + (mL - midt) * prMl; };
        var halv = R * (taet ? 0.25 : 0.2);
        ctx.save();
        ctx.globalAlpha = alfa;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#eef2f5";
        ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        /* Roeret og vaesken under menisken */
        var fo = V > 0.005 ? T.buretFarve(gg, 110) : null;
        var yv = yAf(aflaest);
        ctx.fillStyle = "rgba(210, 226, 238, 0.55)";
        ctx.fillRect(cx - halv, cy - R, 2 * halv, 2 * R);
        if (fo && V > 0.005) {
            ctx.fillStyle = bundm ? "#b3dcf7" : NK.css({ r: fo.r, g: fo.g, b: fo.b, a: Math.max(taet ? 0.9 : 0.45, fo.a) });
            ctx.beginPath();
            var ym = bundm ? yv - halv * 0.26 : yv, bue = bundm ? halv * 0.52 : halv * 0.5;
            ctx.moveTo(cx - halv, ym);
            ctx.quadraticCurveTo(cx, ym + bue, cx + halv, ym);
            ctx.lineTo(cx + halv, cy + R);
            ctx.lineTo(cx - halv, cy + R);
            ctx.closePath();
            ctx.fill();
            if (bundm) {
                ctx.strokeStyle = "#2a6f9e";
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(cx - halv, ym);
                ctx.quadraticCurveTo(cx, ym + bue, cx + halv, ym);
                ctx.stroke();
            }
        }
        ctx.strokeStyle = "rgba(60, 80, 95, 0.9)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - halv, cy - R);
        ctx.lineTo(cx - halv, cy + R);
        ctx.moveTo(cx + halv, cy - R);
        ctx.lineTo(cx + halv, cy + R);
        ctx.stroke();
        /* Stregerne: fra 0 til nominel, en pr. 0,1 mL */
        var fra = Math.max(0, Math.floor((midt - R / prMl) * 10)), til = Math.min(t.nominel * 10, Math.ceil((midt + R / prMl) * 10));
        for (var i = fra; i <= til; i++) {
            var y = yAf(i / 10);
            var hel = i % 10 === 0, halvt = i % 5 === 0;
            var l = hel ? halv * 1.25 : (halvt ? halv * 0.85 : halv * 0.5);
            /* Stregen er trykt paa glasset: en lys kant under den, saa den
               ses foran den moerke permanganat som foran det tomme roer */
            ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
            ctx.lineWidth = (hel ? 1.6 : 1) + 1.6;
            ctx.beginPath();
            ctx.moveTo(cx - halv, y);
            ctx.lineTo(cx - halv + l, y);
            ctx.stroke();
            ctx.strokeStyle = "#141a20";
            ctx.lineWidth = hel ? 1.6 : 1;
            ctx.beginPath();
            ctx.moveTo(cx - halv, y);
            ctx.lineTo(cx - halv + l, y);
            ctx.stroke();
            if (hel) NK.tekst(ctx, String(i / 10), cx - halv - 8, y, { font: "700 " + Math.round(R * 0.12) + "px 'Segoe UI', sans-serif", justering: "right", linje: "middle", farve: "#141a20" });
        }
        /* Glansen paa roeret */
        ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + halv * 0.7, cy - R);
        ctx.lineTo(cx + halv * 0.7, cy + R);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = alfa;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* =====================================================================
       Bordet set ovenfra (K10, sc2.5 faeldning)

       Et bord med BORD_VALG.plan = "ovenfra" er bordpladen set lige
       oppefra: ingen vaeg, intet loft og ingen forkant. Draabeflaskerne
       staar paa den og tegnes, som de ser ud skraat oppefra (deres egen
       sprite, som i den gamle sc2.5), og det, der ligger fladt - plast-
       lommen og draaberne paa den - tegnes lige oppefra.
       ===================================================================== */
    T.tegnBordOvenfra = function (ctx) {
        var Sc = S(), B0 = Sc.BREDDE, H0 = Sc.HOEJDE;
        /* K10, tredje session: scenens bund er bordets forkant, og under
           den er der gulv (F84's regel, set ovenfra) - dér staar Kemichael,
           naar han kigger ind over bordet (kemichael.js). Det ses kun i et
           vindue, der er hoejere end scenen. */
        ctx.fillStyle = "#101217";
        ctx.fillRect(-2000, H0, B0 + 4000, 4000);
        var g = ctx.createLinearGradient(0, 0, 0, H0);
        g.addColorStop(0, "#1c1f26");
        g.addColorStop(1, "#23262e");
        ctx.fillStyle = g;
        ctx.fillRect(-2000, -2000, B0 + 4000, H0 + 2000);
        var lys = ctx.createRadialGradient(B0 * 0.42, H0 * 0.55, 40, B0 * 0.42, H0 * 0.55, B0 * 0.62);
        lys.addColorStop(0, "rgba(130, 165, 205, 0.1)");
        lys.addColorStop(1, "rgba(130, 165, 205, 0)");
        ctx.fillStyle = lys;
        ctx.fillRect(-2000, -2000, B0 + 4000, H0 + 2000);
        /* Forkanten: en lys kant paa pladen og bordets skygge paa gulvet */
        ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
        ctx.fillRect(-2000, H0 - 2, B0 + 4000, 2);
        var sk = ctx.createLinearGradient(0, H0, 0, H0 + 16);
        sk.addColorStop(0, "rgba(0, 0, 0, 0.55)");
        sk.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = sk;
        ctx.fillRect(-2000, H0, B0 + 4000, 16);
        /* Svage striber i bordpladen */
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.018)";
        ctx.lineWidth = 1;
        for (var y = 8; y < H0; y += 23) {
            ctx.beginPath();
            ctx.moveTo(-40, y);
            ctx.bezierCurveTo(B0 * 0.3, y + 6, B0 * 0.7, y - 6, B0 + 40, y + 3);
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Plastlommen med det sorte papir og skemaet. gg: lommen (typen er
       NK.Udstyr.lomme, saa den kender papir, skema og celle). tekster:
       { soejler: [...], raekker: [...] } - formlerne paa kanten.
       fremhaev: { soejle, raekke } - den soejle og raekke, der passer til
       flasken i haanden (-1: ingen). */
    T.tegnPlastlomme = function (ctx, gg, tekster, fremhaev) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, k = t.skala || 1;
        var P = t.papir, K = t.skema, c = t.celle, i;
        fremhaev = fremhaev || {};
        tekster = tekster || { soejler: [], raekker: [] };
        ctx.save();
        ctx.translate(x, y);
        /* Skyggen under lommen */
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.filter = "blur(6px)";
        ctx.fillRect(6, 8, t.b, t.h);
        ctx.restore();
        /* Plastlommen: klar plast med en hulstrimmel til venstre */
        ctx.fillStyle = "rgba(214, 224, 236, 0.16)";
        NK.rundtRekt(ctx, 0, 0, t.b, t.h, 4 * k);
        ctx.fill();
        ctx.strokeStyle = "rgba(226, 234, 244, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "rgba(230, 236, 244, 0.2)";
        ctx.fillRect(0, 0, t.strimmel, t.h);
        ctx.strokeStyle = "rgba(226, 234, 244, 0.3)";
        ctx.beginPath();
        ctx.moveTo(t.strimmel, 0);
        ctx.lineTo(t.strimmel, t.h);
        ctx.stroke();
        for (i = 0; i < 4; i++) {
            var hy = t.h * (0.14 + i * 0.24);
            ctx.fillStyle = "#1c1f26";
            ctx.beginPath();
            ctx.arc(t.strimmel / 2, hy, 3.4 * k, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(226, 234, 244, 0.5)";
            ctx.stroke();
        }
        /* Det sorte papir */
        ctx.fillStyle = "#0d0f13";
        ctx.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
        /* K10, tredje session: raekker paa hvidt papir (skema: { hvide:
           [2, 3] } paa posten, det frie forsoeg) - et hvidt bundfald ses
           paa sort, et sort paa hvidt. Uden hvide er alt som foer. */
        var hvide = (gg.spec && gg.spec.skema && gg.spec.skema.hvide) || [];
        ctx.fillStyle = "#e9e7e1";
        hvide.forEach(function (r) { ctx.fillRect(P.x0, K.y0 + r * c.h, P.x1 - P.x0, c.h); });
        /* Den soejle og raekke, der passer til flasken i haanden */
        ctx.fillStyle = "rgba(242, 197, 61, 0.1)";
        if (fremhaev.soejle >= 0) ctx.fillRect(K.x0 + fremhaev.soejle * c.b, P.y0, c.b, P.y1 - P.y0);
        if (fremhaev.raekke >= 0) ctx.fillRect(P.x0, K.y0 + fremhaev.raekke * c.h, P.x1 - P.x0, c.h);
        /* Stregerne: lyse paa det sorte papir */
        ctx.strokeStyle = "rgba(232, 238, 244, 0.5)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.rect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
        for (i = 0; i <= t.soejler; i++) { ctx.moveTo(K.x0 + i * c.b, P.y0); ctx.lineTo(K.x0 + i * c.b, P.y1); }
        for (i = 0; i <= t.raekker; i++) { ctx.moveTo(P.x0, K.y0 + i * c.h); ctx.lineTo(P.x1, K.y0 + i * c.h); }
        /* Den skraa streg i hjoernet deler kanten mellem soejlernes og
           raekkernes navne - uden navne er der intet at dele */
        if ((tekster.soejler || []).length || (tekster.raekker || []).length) {
            ctx.moveTo(P.x0, P.y0);
            ctx.lineTo(K.x0, K.y0);
        }
        ctx.stroke();
        /* Paa det hvide papir er stregerne moerke */
        if (hvide.length) {
            ctx.save();
            ctx.beginPath();
            hvide.forEach(function (r) { ctx.rect(P.x0 - 1, K.y0 + r * c.h - 1, P.x1 - P.x0 + 2, c.h + 2); });
            ctx.clip();
            ctx.strokeStyle = "rgba(34, 38, 46, 0.55)";
            ctx.beginPath();
            ctx.rect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
            for (i = 0; i <= t.soejler; i++) { ctx.moveTo(K.x0 + i * c.b, P.y0); ctx.lineTo(K.x0 + i * c.b, P.y1); }
            for (i = 0; i <= t.raekker; i++) { ctx.moveTo(P.x0, K.y0 + i * c.h); ctx.lineTo(P.x1, K.y0 + i * c.h); }
            ctx.stroke();
            ctx.restore();
        }
        /* Formlerne paa kanten */
        var str = Math.round(11.5 * k * 10) / 10;
        (tekster.soejler || []).forEach(function (tx, j) {
            NK.tekst(ctx, tx, K.x0 + (j + 0.5) * c.b, (P.y0 + K.y0) / 2 + 1, {
                font: "700 " + str + "px 'Segoe UI', sans-serif", justering: "center", linje: "middle",
                farve: fremhaev.soejle === j ? "#ffe08a" : "#eef2f6", maks: c.b - 8
            });
        });
        (tekster.raekker || []).forEach(function (tx, j) {
            NK.tekst(ctx, tx, (P.x0 + K.x0) / 2, K.y0 + (j + 0.5) * c.h + 1, {
                font: "700 " + str + "px 'Segoe UI', sans-serif", justering: "center", linje: "middle",
                farve: fremhaev.raekke === j ? "#ffe08a" : "#eef2f6", maks: K.x0 - P.x0 - 8
            });
        });
        ctx.restore();
    };

    /* En draabe paa folien set ovenfra (typen draabe). Radius foelger
       rumfanget - en halvkugle, r = (3V / 2pi)^(1/3) - gange tegnets
       forstoerrelse (FRI_FORDI i udstyr.js). Vaesken er et filter over
       papiret (farvet: CuSO4 er blaa), og bundfaldet er en uklarhed og
       smaa korn i sin egen farve (stoftabellen), taettere jo mere der er
       af det pr. mL (i gram, saa 1,7 µmol Ag3PO4 og 5 µmol AgCl er
       omtrent lige meget at se paa). froe: feltets eget tal, saa kornene
       ligger stille. */
    var VAND_OVENFRA = { r: 205, g: 222, b: 240 };
    T.draabeRadius = function (gg, V) {
        var t = gg.type;
        if (!(V > 0.001)) return 0;
        var rcm = Math.pow(3 * V / (2 * Math.PI), 1 / 3);
        return rcm * NK.Udstyr.SKALA * (gg.skala || 1) * (t.forstoer || 1);
    };
    T.tegnFelt = function (ctx, gg, tid) {
        var B = NK.Beholder, o = B.samlet(gg), V = B.volumen(gg);
        var r = T.draabeRadius(gg, V);
        if (r < 0.5) return;
        var x = gg.p.x, y = gg.p.y, i;
        /* Draaben ryster lidt, lige naar der er landet en draabe */
        if (gg.plask > 0) r *= 1 + 0.07 * gg.plask * Math.sin(tid * 32);
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.ellipse(x + 2, y + 3, r * 1.02, r * 0.98, 0, 0, Math.PI * 2);
        ctx.fill();
        /* Vaesken: farvet, hvis der er et farvet stof oploest i den */
        var farvet = Object.keys(o.n).some(function (n) {
            var st = Stof.STOFFER[n];
            return st && st.farve && st.fase !== "s" && Stof.konc(o, n) > 1;
        });
        var fv = farvet ? (Stof.farve(o, gg.type.vejlaengde) || VAND_OVENFRA) : VAND_OVENFRA;
        var v = [fv.r, fv.g, fv.b];
        var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
        g.addColorStop(0, NK.rgba(v, farvet ? 0.32 : 0.08));
        g.addColorStop(0.75, NK.rgba(v, farvet ? 0.5 : 0.16));
        g.addColorStop(1, NK.rgba(v, farvet ? 0.72 : 0.3));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        /* Bundfaldet */
        var faste = Stof.faste(o).filter(function (f) { return !f.stof.korn; });
        var mSes = faste.reduce(function (a, f) { return a + f.umol * (f.stof.daekke || 1); }, 0);
        if (faste.length && Stof.bundfaldSes(mSes, V)) {
            var gram = faste.reduce(function (a, f) { return a + f.umol * (f.stof.M || 100); }, 0);   /* µg */
            var taet = NK.klamp(gram / V / 9000, 0.12, 1);
            var bf = Stof.fastFarve(o, true);
            var b3 = [bf.r, bf.g, bf.b];
            var bg = ctx.createRadialGradient(x, y + r * 0.1, r * 0.1, x, y, r * 0.98);
            bg.addColorStop(0, NK.rgba(b3, 0.92 * taet));
            bg.addColorStop(0.7, NK.rgba(b3, 0.78 * taet));
            bg.addColorStop(1, NK.rgba(b3, 0.45 * taet));
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(x, y, r * 0.98, 0, Math.PI * 2);
            ctx.fill();
            var rnd = NK.froe(gg.froe || 7);
            var antal = Math.round(30 + r * 1.5);
            var lysere = bf.r + bf.g + bf.b < 200 ? 40 : 0;
            for (i = 0; i < antal; i++) {
                var vk = rnd() * Math.PI * 2, af = Math.sqrt(rnd()) * r * 0.86;
                var kr = (0.7 + rnd() * 1.5) * (gg.skala || 1) * 0.8;
                var frem = NK.klamp(taet * 1.6 - rnd() * 0.6, 0, 1);
                var moerk = rnd() < 0.5 ? 0.82 : 1.06;
                if (frem <= 0) continue;
                ctx.fillStyle = NK.rgba([Math.min(255, bf.r * moerk + lysere), Math.min(255, bf.g * moerk + lysere), Math.min(255, bf.b * moerk + lysere)], frem);
                ctx.beginPath();
                ctx.arc(x + Math.cos(vk) * af, y + Math.sin(vk) * af, kr, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        /* Gasbobler, der stiger op og brister (gg.gasUr, bord.js) */
        if (gg.gasUr > 0) {
            var rb = NK.froe((gg.froe || 7) + 7);
            ctx.strokeStyle = "rgba(255, 245, 230, 0.9)";
            ctx.lineWidth = 0.9;
            for (i = 0; i < 7; i++) {
                var fart = 0.8 + rb() * 0.7, start = rb();
                var bv = rb() * Math.PI * 2, ba = Math.sqrt(rb()) * r * 0.7;
                var fase = (tid * fart + start) % 1;
                ctx.globalAlpha = (1 - fase) * NK.klamp(gg.gasUr / 2, 0, 1);
                ctx.beginPath();
                ctx.arc(x + Math.cos(bv) * ba, y + Math.sin(bv) * ba, 1 + fase * 3, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
        /* Kant og lysrefleks */
        ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.1, r - 1.2), 0.2, Math.PI * 1.1);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.beginPath();
        ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.28, r * 0.15, -0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctx.beginPath();
        ctx.ellipse(x + r * 0.42, y + r * 0.38, r * 0.14, r * 0.07, -0.6, 0, Math.PI * 2);
        ctx.fill();
        /* Den valgte draabe har en tynd gul ring, som et valgt glas */
        if (gg.valgt) {
            ctx.strokeStyle = "rgba(242, 197, 61, 0.75)";
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(x, y, r + 5, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Luppen: skyggen, det forstoerrede billede i linsen (indhold tegner
       det, der ligger under den, i verdens koordinater) og spriten.
       Ankeret er linsens midte. */
    T.tegnLup = function (ctx, gg, indhold, fremhaev) {
        var t = gg.type, R = t.linseR, x = gg.p.x, y = gg.p.y;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath();
        ctx.arc(x + 6, y + 9, R + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (indhold) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, R, 0, Math.PI * 2);
            ctx.clip();
            ctx.translate(x, y);
            ctx.scale(t.forstoer, t.forstoer);
            ctx.translate(-x, -y);
            indhold(ctx);
            ctx.restore();
        }
        ctx.save();
        if (fremhaev) {
            ctx.shadowColor = "rgba(242, 197, 61, 0.7)";
            ctx.shadowBlur = 16;
        }
        NK.Sprites.tegnPositur(ctx, t.sprite, gg.p, gg.anker, undefined, gg.skala);
        ctx.restore();
    };
}());
