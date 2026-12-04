/* =====================================================================
   hj.js - det, de tre scener har til faelles: arket, skiltene, partiklerne,
   kalenderen, luppen og koeen af bevaegelser (sc7.2's hj.js; T20 3. dec.
   2026 med metalatomer, ioner, elektroner, O₂, N₂ og H₂O)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, rundt = NK.Opgavemotor.rundt;
    var H = {};

    /* Arket: et stykke lyst papir i HTML-laget. saet(html) roerer kun DOM'en,
       naar teksten er ny. */
    H.Ark = function (lag, x, y, b) {
        this.e = document.createElement("div");
        this.e.className = "om-ark";
        this.e.style.left = x + "px";
        this.e.style.top = y + "px";
        this.e.style.width = b + "px";
        lag.appendChild(this.e);
        this.sidst = null;
    };
    H.Ark.prototype.saet = function (h) {
        if (h === this.sidst) return;
        this.sidst = h;
        this.e.innerHTML = h;
        this.e.hidden = !h;
    };
    H.Ark.prototype.find = function (id) { return this.e.querySelector('[data-id="' + id + '"]'); };

    H.rig = NK.Opgavemotor.rig;
    /* Et tal paa arket i stoerrelsens farve, eller "?" med gul ramme */
    H.tal = function (kl, tekst, spm, id) {
        return '<span class="om-tal ' + kl + (spm ? " spm" : "") + '"' + (id ? ' data-id="' + id + '"' : "") + ">" + (spm ? "?" : H.rig(tekst)) + "</span>";
    };
    H.linje = function (navn, regn, foer) {
        return '<div class="om-linje"><span class="om-navn">' + H.rig(navn) + (foer ? ' <span class="om-foer">' + H.rig(foer) + "</span>" : "") + "</span>" +
            [].concat(regn).map(function (r) { return '<span class="om-regn">' + r + "</span>"; }).join("") + "</div>";
    };
    H.broek = function (a, b) { return '<span class="om-broek"><span>' + a + "</span><span>" + b + "</span></span>"; };
    H.i = function (s) { return "<i>" + s + "</i>"; };

    /* Farverne paa stoerrelserne: de samme i scenen og paa arket */
    H.FARVE = { n: ["#e1eefb", "#1a5a94"], V: ["#def3ef", "#12665a"], c: ["#fdeedd", "#9a4f0c"], m: ["#f1e6fb", "#6a3d99"], p: ["#e3f3ea", "#1f6b43"], spm: ["#fff8e1", "#8a6510"] };

    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    H.font = font;

    /* Et skilt i scenen: "0,50 L". slags: n, V, c eller spm. (x, y) er midten. */
    H.skilt = function (ctx, tekst, x, y, slags, px) {
        px = px || 19;
        ctx.save();
        ctx.font = font(px);
        var b = Math.max(px * 2.4, ctx.measureText(tekst).width + px * 1.1), h = px * 1.7, f = H.FARVE[slags] || H.FARVE.n;
        ctx.fillStyle = f[0];
        rundt(ctx, x - b / 2, y - h / 2, b, h, 7);
        ctx.fill();
        if (slags === "spm") {
            ctx.strokeStyle = "#e0a91a";
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        ctx.fillStyle = f[1];
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, x, y + 1);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    H.tekst = function (ctx, t, x, y, px, farve, just, v) {
        ctx.save();
        ctx.font = font(px, v || "500");
        ctx.fillStyle = farve || "#dfe6ee";
        ctx.textAlign = just || "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t, x, y);
        ctx.restore();
    };

    /* En stiplet linje med en tekst (et maal eller niveauet foer) */
    H.stiplet = function (ctx, x0, x1, y, farve, tekst, side) {
        ctx.save();
        ctx.strokeStyle = farve;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x1, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        if (tekst) H.tekst(ctx, tekst, side === "venstre" ? x0 - 8 : x1 + 8, y, 17, farve, side === "venstre" ? "right" : "left", "600");
    };

    /* Et stiplet omrids uden navn med "?" (R13). rund: en cirkel med midten (x, y) og radius b */
    H.plads = function (ctx, x, y, b, h, rund) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.6)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 7]);
        if (rund) { ctx.beginPath(); ctx.arc(x, y, b, 0, Math.PI * 2); }
        else rundt(ctx, x, y, b, h, 12);
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "?", rund ? x : x + b / 2, (rund ? y : y + h / 2) + 2, 34, "#f2c53d", "center", "600");
    };

    /* Feltet med "?" og gul ramme, dér hvor svaret skal være */
    H.spmFelt = function (ctx, x, y, b, h, px) {
        ctx.save();
        ctx.fillStyle = "#fff8e1";
        rundt(ctx, x, y, b, h, 8);
        ctx.fill();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.35)";
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.strokeStyle = "#e0a91a";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "?", x + b / 2, y + h / 2 + 1, px || 20, "#8a6510", "center", "600");
    };

    /* Et stykke lyst papir paa lærredet */
    H.papir = function (ctx, x, y, b, h) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        rundt(ctx, x + 4, y + 6, b, h, 12);
        ctx.fill();
        ctx.fillStyle = "#fbfaf6";
        rundt(ctx, x, y, b, h, 12);
        ctx.fill();
        ctx.strokeStyle = "#d9d4c6";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    };

    /* En seddel (et skilt af papir) med et par linjer: [[tekst, px, farve]]. (x, y) er midten */
    H.seddel = function (ctx, x, y, b, h, linjer, spm, v) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(v || 0);
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(-b / 2 + 3, -h / 2 + 5, b, h);
        ctx.fillStyle = spm ? "#fff8e1" : "#fbfaf5";
        ctx.fillRect(-b / 2, -h / 2, b, h);
        ctx.strokeStyle = spm ? "#e0a91a" : "#b9b4a2";
        ctx.lineWidth = spm ? 3 : 1;
        ctx.strokeRect(-b / 2, -h / 2, b, h);
        var sum = linjer.reduce(function (a, l) { return a + l[1] * 1.28; }, 0), yy = -sum / 2;
        linjer.forEach(function (l) {
            var px = NK.passendeSkrift(ctx, l[0], b - 12, l[1], 12, "600");
            H.tekst(ctx, l[0], 0, yy + l[1] * 0.64 + 1, px, l[2] || "#1c1f26", "center", "600");
            yy += l[1] * 1.28;
        });
        ctx.restore();
    };

    /* ----- Reaktionsskemaet paa lærredet, stykke for stykke -------------------------------
       dele: [{ t, spm }]. Et stykke med spm er feltet med "?". Giver felternes pladser. */
    H.skema = function (ctx, x, y, maxB, dele, px) {
        function bredde(d, p) {
            ctx.font = font(p, "500");
            return d.spm ? Math.max(p * 1.6, d.b || 0) : ctx.measureText(d.t).width;
        }
        ctx.save();
        var p = px || 20, sum;
        do {
            sum = 0;
            for (var i = 0; i < dele.length; i++) sum += bredde(dele[i], p);
            if (sum <= maxB) break;
            p -= 0.5;
        } while (p > 13);
        var xx = x - sum / 2, ud = {};
        dele.forEach(function (d) {
            var b = bredde(d, p);
            if (d.spm) {
                H.spmFelt(ctx, xx + 2, y - 17, b - 4, 34, p);
                ud[d.id || "spm"] = { x: xx + 2, y: y - 17, b: b - 4, h: 34 };
            } else H.tekst(ctx, d.t, xx, y + 1, p, d.farve || "#1d2433", "left", "500");
            xx += b;
        });
        ctx.restore();
        return ud;
    };

    /* ----- Partiklerne (R22): blanke kugler med formlen inde i ------------------------------
       Kationer er roede og gule, anioner blaa (som figurerne i Kemibogen T5.6).
       Metalatomerne har metallets farve fra K.METAL. r er radius i scenens maal. */
    H.ION = {
        Fe: { t: "Fe²⁺", a: "#ffe1d8", b: "#f09a84", k: "#a8452f", tf: "#4d1509" },
        Zn: { t: "Zn²⁺", a: "#fff4c8", b: "#ecd36a", k: "#9a7d08", tf: "#3f3200" },
        Mg: { t: "Mg²⁺", a: "#ffe9f1", b: "#eea3c0", k: "#a3446b", tf: "#4a0f27" },
        Cu: { t: "Cu²⁺", a: "#ffe6cf", b: "#f2b37a", k: "#a6591c", tf: "#46200a" },
        Na: { t: "Na⁺", a: "#fff0dc", b: "#f3c98c", k: "#a8752f", tf: "#4d3209" },
        OH: { t: "OH⁻", a: "#e1edfd", b: "#8fb3ec", k: "#2b5fa8", tf: "#0b2447" },
        Cl: { t: "Cl⁻", a: "#e3f5dc", b: "#9fd38c", k: "#3f7f2b", tf: "#123b09" }
    };

    function kugle(ctx, x, y, r, a, b, k, alfa) {
        ctx.save();
        ctx.globalAlpha *= alfa === undefined ? 1 : NK.klamp(alfa, 0, 1);
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.12, x, y, r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.35, a);
        g.addColorStop(1, b);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = k;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    }
    H.kugle = kugle;

    function midtTekst(ctx, t, x, y, maksB, px, farve, alfa) {
        ctx.save();
        ctx.globalAlpha *= alfa === undefined ? 1 : NK.klamp(alfa, 0, 1);
        ctx.fillStyle = farve;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var s = px;
        do { ctx.font = font(s, "600"); if (ctx.measureText(t).width <= maksB) break; s -= 0.5; } while (s > 12);
        ctx.fillText(t, x, y + 1);
        ctx.restore();
    }

    /* En ion: id er Fe, Zn, Mg, Cu, Na, OH eller Cl */
    H.ion = function (ctx, x, y, id, r, alfa, lys) {
        var I = H.ION[id];
        if (!I) return;
        if (lys > 0.02) H.ring(ctx, x, y, r + 4, lys);
        kugle(ctx, x, y, r, I.a, I.b, I.k, alfa);
        midtTekst(ctx, I.t, x, y, r * 1.8, Math.max(13.5, r * 0.8), I.tf, alfa);
    };

    /* Et metalatom med symbolet */
    H.atom = function (ctx, x, y, sym, r, alfa, lys) {
        var F = NK.Kemi.METAL[sym];
        if (lys > 0.02) H.ring(ctx, x, y, r + 4, lys);
        kugle(ctx, x, y, r, H.lysere(F.farve, 0.35), F.farve, F.kant, alfa);
        midtTekst(ctx, sym, x, y, r * 1.6, Math.max(13.5, r * 0.85), F.tekst === "#ffffff" ? "#10151b" : F.tekst, alfa);
    };

    /* En elektron: lille blaa kugle med e⁻ (som bogens figur) */
    H.elektron = function (ctx, x, y, alfa, r) {
        r = r || 11;
        kugle(ctx, x, y, r, "#cfe0fb", "#4f7fd8", "#1f4a99", alfa);
        midtTekst(ctx, "e⁻", x, y, r * 1.9, 13.5, "#0b2152", alfa);
    };

    /* Et molekyle af to ens atomer: O₂ (roed) eller N₂ (blaagraa). v er vinklen. */
    H.diatom = function (ctx, x, y, slags, r, v, alfa, lys) {
        var f = slags === "O" ? ["#ffd2cc", "#e2483b", "#8f241b", "#ffffff"] : ["#dfe6f2", "#7d8db0", "#3e4c6d", "#ffffff"];
        var dx = Math.cos(v || 0) * r * 0.62, dy = Math.sin(v || 0) * r * 0.62;
        if (lys > 0.02) H.ring(ctx, x, y, r * 1.75, lys);
        kugle(ctx, x - dx, y - dy, r, f[0], f[1], f[2], alfa);
        kugle(ctx, x + dx, y + dy, r, f[0], f[1], f[2], alfa);
        midtTekst(ctx, slags, x - dx, y - dy, r * 1.6, Math.max(13.5, r * 0.95), f[3], alfa);
        midtTekst(ctx, slags, x + dx, y + dy, r * 1.6, Math.max(13.5, r * 0.95), f[3], alfa);
    };

    /* Et vandmolekyle: roed O med to hvide H */
    H.vand = function (ctx, x, y, r, v, alfa) {
        var a1 = (v || 0) - 0.95, a2 = (v || 0) + 0.95, h = r * 0.62, d = r * 0.95;
        kugle(ctx, x + Math.cos(a1) * d, y + Math.sin(a1) * d, h, "#ffffff", "#dfe3e8", "#8b939c", alfa);
        kugle(ctx, x + Math.cos(a2) * d, y + Math.sin(a2) * d, h, "#ffffff", "#dfe3e8", "#8b939c", alfa);
        kugle(ctx, x, y, r, "#ffd2cc", "#e2483b", "#8f241b", alfa);
        midtTekst(ctx, "O", x, y, r * 1.6, 13.5, "#ffffff", alfa);
    };

    /* Den gule ring om det, kortet spoerger om */
    H.ring = function (ctx, x, y, r, lys) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, " + (0.95 * (lys === undefined ? 1 : lys)) + ")";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* En farve lidt lysere (f > 0) eller moerkere (f < 0) */
    H.lysere = function (hex, f) {
        var n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        c = c.map(function (v) { return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); });
        return "rgb(" + c.join(",") + ")";
    };

    /* En etiket PAA en ting (R21): hvidt skilt med store sorte bogstaver. (x, y) er midten. */
    H.etiket = function (ctx, tekst, x, y, px, spm) {
        px = px || 18;
        ctx.save();
        ctx.font = font(px, "600");
        var b = ctx.measureText(tekst).width + px * 0.9, h = px * 1.55;
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        rundt(ctx, x - b / 2 + 2, y - h / 2 + 3, b, h, 5);
        ctx.fill();
        ctx.fillStyle = spm ? "#fff8e1" : "#fbfaf5";
        rundt(ctx, x - b / 2, y - h / 2, b, h, 5);
        ctx.fill();
        ctx.strokeStyle = spm ? "#e0a91a" : "#b9b4a2";
        ctx.lineWidth = spm ? 2.5 : 1;
        ctx.stroke();
        ctx.fillStyle = "#14181f";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, x, y + 1);
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
    };

    /* Kalenderen paa vaeggen: (x, y) er oeverste venstre hjoerne. enhed: "År" eller "Dag".
       tal: det, der staar paa bladet. vend: 0-1, mens et blad vendes. */
    H.kalender = function (ctx, x, y, b, h, enhed, tal, vend, lys) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
        rundt(ctx, x + 4, y + 6, b, h, 8);
        ctx.fill();
        ctx.fillStyle = "#fbfaf5";
        rundt(ctx, x, y, b, h, 8);
        ctx.fill();
        ctx.strokeStyle = lys ? "#e0a91a" : "#b9b4a2";
        ctx.lineWidth = lys ? 3 : 1.2;
        ctx.stroke();
        ctx.fillStyle = "#c2412f";
        rundt(ctx, x, y, b, h * 0.28, 8);
        ctx.fill();
        ctx.fillRect(x, y + h * 0.16, b, h * 0.12);
        /* Ringene foroven */
        ctx.fillStyle = "#3b404c";
        [0.3, 0.7].forEach(function (f) { ctx.beginPath(); ctx.arc(x + b * f, y + 3, 4.5, 0, Math.PI * 2); ctx.fill(); });
        ctx.restore();
        H.tekst(ctx, enhed, x + b / 2, y + h * 0.15, Math.round(h * 0.14), "#ffffff", "center", "600");
        var s = 1 - Math.sin(Math.min(1, vend || 0) * Math.PI) * 0.85;
        ctx.save();
        ctx.translate(x + b / 2, y + h * 0.63);
        ctx.scale(1, s);
        H.tekst(ctx, tal, 0, 0, Math.round(h * 0.4), "#14181f", "center", "600");
        ctx.restore();
    };

    /* Luppen: rammen og vandet. indhold(ctx) tegner det, der er i den. */
    H.lup = function (ctx, x, y, r, indhold, lys) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.arc(x + 4, y + 6, r + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#e4eff8";
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
        if (indhold) indhold(ctx);
        ctx.restore();
        ctx.strokeStyle = lys ? "#e0a91a" : "#c9d3de";
        ctx.lineWidth = Math.max(4, r * 0.045);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#6f7b89";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    };

    /* Keglen fra punktet (x0, y0) i vaesken til luppen */
    H.kegle = function (ctx, x0, y0, x, y, r) {
        var d = Math.hypot(x - x0, y - y0);
        if (d <= r) return;
        var v = Math.atan2(y - y0, x - x0), a = Math.asin(Math.min(1, r / d)), l = Math.sqrt(d * d - r * r);
        ctx.save();
        ctx.fillStyle = "rgba(223, 230, 238, 0.09)";
        ctx.strokeStyle = "rgba(223, 230, 238, 0.4)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + Math.cos(v - a) * l, y0 + Math.sin(v - a) * l);
        ctx.lineTo(x0 + Math.cos(v + a) * l, y0 + Math.sin(v + a) * l);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x0, y0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    /* En koe af korte bevaegelser, én ad gangen: [sekunder, fn(u), slut] */
    H.Koe = function () { this.l = []; };
    H.Koe.prototype.paa = function (dur, fn, slut, start) { this.l.push({ d: dur, fn: fn, slut: slut, start: start, t: 0 }); return this; };
    H.Koe.prototype.opdater = function (dt) {
        var a = this.l[0];
        if (!a) return;
        if (!a.i) { a.i = true; if (a.start) a.start(); }
        a.t += dt / a.d;
        if (a.fn) a.fn(NK.blod(Math.min(1, a.t)));
        if (a.t >= 1) { this.l.shift(); if (a.slut) a.slut(); }
    };
    H.Koe.prototype.gang = function () { return this.l.length > 0; };
    H.Koe.prototype.tom = function () { this.l = []; };

    H.inden = function (pt, s, luft) {
        luft = luft || 0;
        return s && pt.x >= s.x - luft && pt.x <= s.x + s.b + luft && pt.y >= s.y - luft && pt.y <= s.y + s.h + luft;
    };

    /* ----- ChatGPT-figurerne i bil/ (runde T20b, 3. dec. 2026) -----------------------
       Hentes alle med det samme; tegnefunktionerne tegner den gamle figur,
       indtil billedet er klar. Kilder og prompts: NK_Undervisning/animationsforslag/sc8.7-figurer. */
    /* Spændingsrækken på arket; vis: de metaller, der fremhæves (runde T20c: arket viser kun den) */
    H.raekke = function (vis) {
        return '<div class="rk-navn">Spændingsrækken</div><div class="rk-raekke">' + NK.Kemi.RAEKKE.map(function (s) {
            return '<span class="' + (vis[s] ? "rk-vis rk-" + s : "") + '">' + s + "</span>";
        }).join("") + '</div><div class="rk-pil"><span>uædel</span><span>ædel</span></div>';
    };
    /* Det trin, kortet står ved (null i fri leg og på bordet) */
    H.trin = function (sim) { return sim.motor && sim.motor.trin ? sim.motor.trin() : null; };

    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "bil/" + navn + ".webp"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["vaeg_cu", "vaeg_fe", "vaeg_zn", "muffe_messing", "muffe_plast", "skib", "kaj", "kasse", "klods_Zn", "klods_Cu", "klods_Mg",
     "plade", "pipette", "saltboesse", "klokke", "rust_0", "rust_1", "rust_2", "rust_3", "rust_4", "rust_5"].forEach(H.bil);

    NK.Hj = H;
}());
