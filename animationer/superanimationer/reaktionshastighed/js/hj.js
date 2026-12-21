/* =====================================================================
   hj.js - det, de tre scener har til faelles: arket, skiltene, partiklerne,
   grafen, glasset og koeen af bevaegelser (sc8.7's hj.js; T22 3. dec. 2026
   med brilliant blue, ClO⁻, H⁺, Mg, H₂, N₂ og NH₃)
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
        var f = slags === "O" ? ["#ffd2cc", "#e2483b", "#8f241b", "#ffffff"] : ["#c9d3e8", "#5b6e98", "#2c3a5c", "#ffffff"];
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
        ctx.strokeStyle = "rgba(214, 146, 18, " + (0.95 * (lys === undefined ? 1 : lys)) + ")";   /* rav, synlig på den lyse væske */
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

    /* Det trin, kortet står ved (null i fri leg) */
    H.trin = function (sim) { return sim.motor && sim.motor.trin ? sim.motor.trin() : null; };

    /* ----- Partiklerne i sb1.1 (T22, 3. dec. 2026) -------------------------------------
       E: brilliant blue (E133), blå. P: det farveløse produkt. ClO: hypochloritionen.
       Hp: H⁺. Mg: et magnesiumatom. Samme farver i scenen og på arket. */
    H.PART = {
        E:   { t: "E133", a: "#cfe0ff", b: "#2f6fe0", k: "#173f8f", tf: "#ffffff" },
        P:   { t: "",     a: "#ffffff", b: "#d3d9e0", k: "#7d8792", tf: "#5b6470" },
        ClO: { t: "ClO⁻", a: "#eef8d8", b: "#a9d36a", k: "#557f1c", tf: "#20360a" },
        Hp:  { t: "H⁺",   a: "#ffe1dc", b: "#f08c7c", k: "#a33a2a", tf: "#4d1109" },
        Mg:  { t: "Mg",   a: "#f4f6f8", b: "#b4bcc6", k: "#5e6873", tf: "#1d232b" },
        Mg2: { t: "Mg²⁺", a: "#ffe9f1", b: "#eea3c0", k: "#a3446b", tf: "#4a0f27" },
        S:   { t: "S₂O₃²⁻", a: "#fff6cf", b: "#e9cf5e", k: "#8f7608", tf: "#3a3000" }
    };
    H.partikel = function (ctx, x, y, slags, r, alfa, lys) {
        var I = H.PART[slags];
        if (!I) return;
        if (lys > 0.02) H.ring(ctx, x, y, r + 4, lys);
        kugle(ctx, x, y, r, I.a, I.b, I.k, alfa);
        if (I.t) midtTekst(ctx, I.t, x, y, r * 1.85, Math.max(13.5, r * 0.78), I.tf, alfa);
    };
    /* H₂ (hvid), N₂ (blågrå) og NH₃ */
    H.h2 = function (ctx, x, y, r, v, alfa) {
        var dx = Math.cos(v || 0) * r * 0.6, dy = Math.sin(v || 0) * r * 0.6;
        kugle(ctx, x - dx, y - dy, r, "#ffffff", "#dfe3e8", "#8b939c", alfa);
        kugle(ctx, x + dx, y + dy, r, "#ffffff", "#dfe3e8", "#8b939c", alfa);
        midtTekst(ctx, "H", x - dx, y - dy, r * 1.6, Math.max(13.5, r * 0.95), "#3b434c", alfa);
        midtTekst(ctx, "H", x + dx, y + dy, r * 1.6, Math.max(13.5, r * 0.95), "#3b434c", alfa);
    };
    H.nh3 = function (ctx, x, y, r, v, alfa) {
        for (var i = 0; i < 3; i++) {
            var a = (v || 0) + Math.PI / 2 + (i - 1) * 2.1, d = r * 1.05;
            kugle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.62, "#ffffff", "#dfe3e8", "#8b939c", alfa);
            midtTekst(ctx, "H", x + Math.cos(a) * d, y + Math.sin(a) * d, r, 13.5, "#3b434c", alfa);
        }
        kugle(ctx, x, y, r, "#c9d3e8", "#5b6e98", "#2c3a5c", alfa);
        midtTekst(ctx, "N", x, y, r * 1.6, Math.max(13.5, r * 0.95), "#ffffff", alfa);
    };

    /* ----- Bægerglasset (R21): tykt glas, synlig væske, etiket på glasset -----------------
       (x, y) er øverste venstre hjørne. fyld 0-1, farve er væskens farve (rgba). Giver det
       indre af glasset, hvor partiklerne er. */
    H.glas = function (ctx, x, y, b, h, fyld, farve, lys) {
        var top = y + h * (1 - fyld);
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        rundt(ctx, x + 5, y + 8, b, h, 14);
        ctx.fill();
        ctx.fillStyle = "rgba(210, 225, 240, 0.08)";
        rundt(ctx, x, y, b, h, 14);
        ctx.fill();
        ctx.save();
        rundt(ctx, x + 5, y, b - 10, h - 5, 11);
        ctx.clip();
        ctx.fillStyle = farve;
        ctx.fillRect(x, top, b, y + h - top);
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.fillRect(x, top, b, 2.5);
        ctx.restore();
        ctx.strokeStyle = lys ? "#e0a91a" : "rgba(222, 232, 242, 0.85)";
        ctx.lineWidth = lys ? 5 : 5;
        ctx.beginPath();
        ctx.moveTo(x - 6, y);
        ctx.lineTo(x, y + 6);
        ctx.lineTo(x, y + h - 14);
        ctx.quadraticCurveTo(x, y + h, x + 14, y + h);
        ctx.lineTo(x + b - 14, y + h);
        ctx.quadraticCurveTo(x + b, y + h, x + b, y + h - 14);
        ctx.lineTo(x + b, y + 6);
        ctx.lineTo(x + b + 6, y);
        ctx.stroke();
        /* Glansen */
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x + 16, y + 20);
        ctx.lineTo(x + 16, y + h - 26);
        ctx.stroke();
        ctx.restore();
        return { x: x + 8, y: top + 6, b: b - 16, h: y + h - top - 14 };
    };

    /* ----- Fotoudstyret i foto/ (19. dec. 2026, R27) --------------------------------------
       Baegerglas, glaskar, gaskammer, flaske og laboratorieur er fotos uden den gamle tegning
       som forlaeg (NK_Undervisning/animationsforslag/loeft-19-dec, ret_reaktion.py). Glassene er
       gennemsigtige: vaesken, partiklerne og farverne tegnes foerst, og glasset laegges ovenpaa.
       MAAL er glassenes inderside som broekdele af billedet. Indtil et foto er hentet, tegnes
       den gamle figur. */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b.complete && b.naturalWidth ? b : null;
    };
    ["baegerglas", "glas_bredt", "beholder", "flaske", "stopur"].forEach(H.bil);
    H.MAAL = {
        baegerglas: { v: 0.118, h: 0.955, bund: 0.928, top: 0.06, oval: 0.028 },
        glas_bredt: { v: 0.07, h: 0.942, bund: 0.9426, top: 0.0294 },
        beholder: { v: 0.073, h: 0.927, bund: 0.895, top: 0.312 },
        stopur: { x0: 0.108, x1: 0.892, y0: 0.167, y1: 0.5125, forhold: 480 / 332 },
        flaske: { etiket: 0.567, hals: 0.117, forhold: 640 / 228 }
    };
    /* Glaskarret: partiklernes plads (glas_bredt ovenfor) er uaendret, saa forsoegene giver de samme
       tal. Fotoet laegges uden om den plads; det her er fotoets egne indre maal. */
    var KAR = { v: 0.036, h: 0.964, top: 0.03, bund: 0.93, glasbund: 0.952 };
    H.karRekt = function (x, y, b, h) {
        var I = H.inderside("glas_bredt", x, y, b, h), fb = I.b / (KAR.h - KAR.v), fh = I.h / (KAR.bund - KAR.top);
        return { x: I.x - KAR.v * fb, y: I.y - KAR.top * fh, b: fb, h: fh };
    };
    function skygge(ctx, x, y, b) { if (NK.Fotorum) NK.Fotorum.skygge(ctx, x, y, b); }
    /* Glassets inderside i scenen, når billedet fylder (x, y, b, h) */
    H.inderside = function (navn, x, y, b, h) {
        var M = H.MAAL[navn];
        return { x: x + M.v * b, y: y + M.top * h, b: (M.h - M.v) * b, h: (M.bund - M.top) * h };
    };
    /* Væsken (eller gassen) i glasset; giver det område tilbage, hvor partikler kan være.
       Uden billede tegnes den gamle figur med væsken. */
    H.vaeske = function (ctx, navn, x, y, b, h, fyld, farve, lys) {
        if (!H.bil(navn)) return H.glas(ctx, x, y, b, h, fyld, farve, lys);
        var I = H.inderside(navn, x, y, b, h), top = I.y + I.h * (1 - fyld), oval = (H.MAAL[navn].oval || 0) * b * 1.4;
        var bund = I.y + I.h;
        if (navn === "glas_bredt") { var R = H.karRekt(x, y, b, h); bund = R.y + KAR.glasbund * R.h; skygge(ctx, R.x + R.b / 2, R.y + R.h, R.b * 1.02); }
        else skygge(ctx, I.x + I.b / 2, y + h - 2, I.b * 1.15);
        if (fyld > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(I.x, top);
            ctx.lineTo(I.x + I.b, top);
            if (oval) {
                /* Det runde baegerglas: buet bund og en blank overflade */
                ctx.lineTo(I.x + I.b, bund);
                ctx.ellipse(I.x + I.b / 2, bund, I.b / 2, oval, 0, 0, Math.PI);
            } else {
                ctx.lineTo(I.x + I.b, bund - 4);
                ctx.quadraticCurveTo(I.x + I.b, bund, I.x + I.b - 4, bund);
                ctx.lineTo(I.x + 4, bund);
                ctx.quadraticCurveTo(I.x, bund, I.x, bund - 4);
            }
            ctx.closePath();
            ctx.fillStyle = farve;
            ctx.fill();
            ctx.clip();
            /* Dybden: lidt moerkere mod siderne og bunden */
            var g = ctx.createLinearGradient(I.x, 0, I.x + I.b, 0);
            g.addColorStop(0, "rgba(16, 26, 46, 0.3)"); g.addColorStop(0.09, "rgba(16, 26, 46, 0)");
            g.addColorStop(0.91, "rgba(16, 26, 46, 0)"); g.addColorStop(1, "rgba(16, 26, 46, 0.3)");
            if (fyld < 0.995) { ctx.fillStyle = g; ctx.fillRect(I.x, top, I.b, bund - top + oval); }
            g = ctx.createLinearGradient(0, top, 0, bund);
            g.addColorStop(0, "rgba(255, 255, 255, 0.12)"); g.addColorStop(0.5, "rgba(255, 255, 255, 0)"); g.addColorStop(1, "rgba(16, 26, 46, 0.16)");
            if (fyld < 0.995) { ctx.fillStyle = g; ctx.fillRect(I.x, top, I.b, bund - top + oval); }
            ctx.restore();
            ctx.save();
            if (fyld < 0.995 && oval) {
                ctx.beginPath();
                ctx.ellipse(I.x + I.b / 2, top, I.b / 2, oval, 0, 0, Math.PI * 2);
                ctx.fillStyle = farve; ctx.fill();
                ctx.fillStyle = "rgba(255, 255, 255, 0.2)"; ctx.fill();
                ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"; ctx.lineWidth = 1.2; ctx.stroke();
            } else if (fyld < 0.995) { ctx.fillStyle = "rgba(255, 255, 255, 0.55)"; ctx.fillRect(I.x, top, I.b, 2); }
            ctx.restore();
        }
        return { x: I.x + 4, y: top + 4, b: I.b - 8, h: I.y + I.h - top - 8 };
    };
    /* Glasset ovenpå væsken og partiklerne; gul ramme, når musen er over det */
    H.glasOver = function (ctx, navn, x, y, b, h, lys) {
        var im = H.bil(navn);
        if (!im) return;
        if (navn === "glas_bredt") { var R = H.karRekt(x, y, b, h); x = R.x; y = R.y; b = R.b; h = R.h; }
        ctx.drawImage(im, x, y, b, h);
        if (lys) {
            ctx.save();
            ctx.strokeStyle = "#e0a91a";
            ctx.lineWidth = 4;
            rundt(ctx, x - 5, y - 5, b + 10, h + 10, 10);
            ctx.stroke();
            ctx.restore();
        }
    };
    /* Stopuret med tallet i displayet: (x, y) er øverste venstre hjørne, b bredden */
    H.stopur = function (ctx, x, y, b, tekst) {
        var im = H.bil("stopur"), M = H.MAAL.stopur, h = b * M.forhold;
        if (!im) { H.etiket(ctx, tekst, x + b / 2, y + h / 2, 15); return; }
        skygge(ctx, x + b / 2, y + h - 1, b * 1.05);
        ctx.drawImage(im, x, y, b, h);
        var dx = x + b * (M.x0 + M.x1) / 2, dy = y + h * (M.y0 + M.y1) / 2, db = b * (M.x1 - M.x0);
        ctx.save();
        var px = Math.min(h * (M.y1 - M.y0) * 0.62, 24);
        ctx.font = font(px, "600");
        var w = ctx.measureText(tekst).width;
        if (w > db * 0.88) { px *= db * 0.88 / w; ctx.font = font(px, "600"); }
        ctx.fillStyle = "#1f2a22";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tekst, dx, dy + 1);
        ctx.restore();
    };

    /* Flasken: (x, y) er bunden i midten, v er hældningen i radianer. Mens der hældes, er
       låget skruet af, og strålen kommer fra halsen, FLASKE_HALS over bunden. */
    H.FLASKE_H = 190;
    H.FLASKE_HALS = H.FLASKE_H * (1 - H.MAAL.flaske.hals);
    H.FLASKE_B = H.FLASKE_H / H.MAAL.flaske.forhold;
    H.flaske = function (ctx, x, y, v, navn, lys) {
        var im = H.bil("flaske");
        if (!im) return H.flaskeTegnet(ctx, x, y, v, navn, lys);
        var M = H.MAAL.flaske, fh = H.FLASKE_H, fb = fh / M.forhold;
        if (!v) skygge(ctx, x, y - 1, fb * 1.1);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(v || 0);
        if (v) {
            /* Uden låg: billedet skæres over lige under låget */
            var sk = M.hals * im.naturalHeight;
            ctx.drawImage(im, 0, sk, im.naturalWidth, im.naturalHeight - sk, -fb / 2, -fh + M.hals * fh, fb, fh * (1 - M.hals));
        } else ctx.drawImage(im, -fb / 2, -fh, fb, fh);
        if (lys) {
            ctx.strokeStyle = "#e0a91a";
            ctx.lineWidth = 4;
            rundt(ctx, -fb / 2 - 6, -fh - 6, fb + 12, fh + 12, 10);
            ctx.stroke();
        }
        var t = navn || "klorin", px = 18;
        ctx.font = font(px, "600");
        var w = ctx.measureText(t).width;
        if (w > fb * 0.86) px = Math.max(11, px * fb * 0.86 / w);
        H.tekst(ctx, t, 0, -fh * (1 - M.etiket), px, "#1d4a2f", "center", "600");
        ctx.restore();
    };
    H.flaskeTegnet = function (ctx, x, y, v, navn, lys) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(v || 0);
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        rundt(ctx, -30 + 4, -118 + 6, 60, 118, 12);
        ctx.fill();
        ctx.fillStyle = "#f4f6f8";
        rundt(ctx, -30, -118, 60, 118, 12);
        ctx.fill();
        ctx.strokeStyle = lys ? "#e0a91a" : "#9aa3ad";
        ctx.lineWidth = lys ? 4 : 1.5;
        ctx.stroke();
        ctx.fillStyle = "#f4f6f8";
        ctx.fillRect(-11, -142, 22, 26);
        ctx.strokeStyle = "#9aa3ad";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-11, -142, 22, 26);
        ctx.fillStyle = "#2f8f5b";
        ctx.fillRect(-13, -152, 26, 12);
        ctx.fillStyle = "#e7f3ea";
        ctx.fillRect(-26, -86, 52, 44);
        ctx.restore();
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(v || 0);
        H.tekst(ctx, navn || "klorin", 0, -64, 15, "#1d4a2f", "center", "600");
        ctx.restore();
    };

    /* ----- Grafen på lyst papir (aksetitler fede og sorte, y-titlen vandret over aksen) ----
       o: x, y, b, h (selve plotfeltet), xm, ym (aksernes største værdi), xs, ys (afstand
       mellem stregerne), xt, yt (aksetitlerne), yf(v) (tallet ved en streg) */
    H.Graf = function (o) { for (var k in o) this[k] = o[k]; };
    H.Graf.prototype.px = function (t) { return this.x + t / this.xm * this.b; };
    H.Graf.prototype.py = function (c) { return this.y + this.h - c / this.ym * this.h; };
    H.Graf.prototype.tegn = function (ctx) {
        var G = this, v;
        H.papir(ctx, this.x - 74, this.y - 46, this.b + 104, this.h + 104);
        ctx.save();
        ctx.strokeStyle = "#e4e0d4";
        ctx.lineWidth = 1;
        for (v = this.xs; v <= this.xm + 1e-9; v += this.xs) { ctx.beginPath(); ctx.moveTo(G.px(v), G.y); ctx.lineTo(G.px(v), G.y + G.h); ctx.stroke(); }
        for (v = this.ys; v <= this.ym + 1e-9; v += this.ys) { ctx.beginPath(); ctx.moveTo(G.x, G.py(v)); ctx.lineTo(G.x + G.b, G.py(v)); ctx.stroke(); }
        ctx.strokeStyle = "#1c1f26";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(G.x, G.y - 6);
        ctx.lineTo(G.x, G.y + G.h);
        ctx.lineTo(G.x + G.b + 6, G.y + G.h);
        ctx.stroke();
        ctx.restore();
        for (v = 0; v <= this.xm + 1e-9; v += this.xs) H.tekst(ctx, String(Math.round(v)), G.px(v), G.y + G.h + 16, 15, "#2a2f38", "center", "500");
        for (v = 0; v <= this.ym + 1e-9; v += this.ys) H.tekst(ctx, this.yf ? this.yf(v) : String(v), G.x - 10, G.py(v), 15, "#2a2f38", "right", "500");
        H.tekst(ctx, this.xt, G.x + G.b / 2, G.y + G.h + 40, 17, "#14181f", "center", "700");
        H.tekst(ctx, this.yt, G.x - 60, G.y - 26, 17, "#14181f", "left", "700");
    };
    /* Kurven for f(t) fra t0 til t1 */
    H.Graf.prototype.kurve = function (ctx, f, t0, t1, farve, bredde, streg) {
        if (t1 <= t0) return;
        ctx.save();
        ctx.strokeStyle = farve;
        ctx.lineWidth = bredde || 3.5;
        ctx.lineJoin = "round";
        if (streg) ctx.setLineDash(streg);
        ctx.beginPath();
        var n = Math.max(2, Math.ceil((t1 - t0) / this.xm * 160));
        for (var i = 0; i <= n; i++) {
            var t = t0 + (t1 - t0) * i / n;
            if (i) ctx.lineTo(this.px(t), this.py(f(t))); else ctx.moveTo(this.px(t), this.py(f(t)));
        }
        ctx.stroke();
        ctx.restore();
    };
    H.Graf.prototype.punkt = function (ctx, t, c, farve, r) {
        ctx.save();
        ctx.fillStyle = farve || "#14181f";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.px(t), this.py(c), r || 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    };
    /* Den stiplede hjælpelinje fra aksen op til punktet og ind til y-aksen */
    H.Graf.prototype.aflaes = function (ctx, t, c, farve) {
        ctx.save();
        ctx.strokeStyle = farve || "#6a7280";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(this.px(t), this.y + this.h);
        ctx.lineTo(this.px(t), this.py(c));
        ctx.lineTo(this.x, this.py(c));
        ctx.stroke();
        ctx.restore();
    };
    H.Graf.prototype.linje = function (ctx, t0, c0, t1, c1, farve, bredde, streg) {
        ctx.save();
        ctx.strokeStyle = farve;
        ctx.lineWidth = bredde || 3;
        ctx.lineCap = "round";
        if (streg) ctx.setLineDash(streg);
        ctx.beginPath();
        ctx.moveTo(this.px(t0), this.py(c0));
        ctx.lineTo(this.px(t1), this.py(c1));
        ctx.stroke();
        ctx.restore();
    };

    /* Et kommatal med n decimaler: 0.0833 -> "0,083" */
    H.k = function (v, n) { return (v < 0 ? "−" : "") + Math.abs(v).toFixed(n === undefined ? 1 : n).replace(".", ","); };

    NK.Hj = H;
}());
