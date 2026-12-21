/* =====================================================================
   hj.js - det, de tre scener har til faelles: arket, skiltene, etiketterne,
   grafen og koeen af bevaegelser (sb1.1's hj.js, T22). Runde T24 (3. dec.
   2026): uden partiklerne og med ChatGPT-figurerne i bil/.
   ===================================================================== *//* =====================================================================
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
        /* "\n" giver flere linjer i samme etiket (5. dec. 2026: fire glas er for smalle til én lang linje) */
        var linjer = String(tekst).split("\n"), lh = px * 1.2;
        var b = Math.max.apply(null, linjer.map(function (l) { return ctx.measureText(l).width; })) + px * 0.9, h = px * 1.55 + lh * (linjer.length - 1);
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        rundt(ctx, x - b / 2 + 2, y - h / 2 + 3, b, h, 5);
        ctx.fill();
        /* spm: true giver den gule "?"-etiket, "ok" den grønne med et svar */
        var ok = spm === "ok";
        ctx.fillStyle = ok ? "#e3f3ea" : spm ? "#fff8e1" : "#fbfaf5";
        rundt(ctx, x - b / 2, y - h / 2, b, h, 5);
        ctx.fill();
        ctx.strokeStyle = ok ? "#7fb99a" : spm ? "#e0a91a" : "#b9b4a2";
        ctx.lineWidth = spm && !ok ? 2.5 : 1;
        ctx.stroke();
        ctx.fillStyle = ok ? "#1f6b43" : "#14181f";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        linjer.forEach(function (l, k) { ctx.fillText(l, x, y + 1 + (k - (linjer.length - 1) / 2) * lh); });
        ctx.restore();
        return { x: x - b / 2, y: y - h / 2, b: b, h: h };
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

    /* ----- Fotoudstyret i foto/ (19. dec. 2026, R27) -----------------------------------------
       Baegerglasset set skraat oppefra, maaleglasset, stopuret, termometeret, papiret og krydset er
       fotos uden den gamle tegning som forlaeg (NK_Undervisning/animationsforslag/loeft-19-dec,
       ret_thiosulfat.py). Bordet set oppefra er faelles/fotorum.js med data-rum="oppefra". */
    /* -----------------------
       Hentes alle med det samme; tegnefunktionerne i forsoeg.js tegner en enkel figur,
       indtil billedet er klar. Prompter og originaler: NK_Undervisning/animationsforslag/sb1.4-figurer. */
    var BIL = {};
    H.bil = function (navn) {
        var b = BIL[navn];
        if (!b) { b = BIL[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b;
    };
    H.klar = function (im) { return !!im && im.complete && im.naturalWidth > 0; };
    ["baegerglas_oppefra", "maaleglas", "stopur", "papir", "kryds", "termometer"].forEach(H.bil);

    /* Et kommatal med n decimaler: 0.0833 -> "0,083" */
    H.k = function (v, n) { return (v < 0 ? "−" : "") + Math.abs(v).toFixed(n === undefined ? 1 : n).replace(".", ","); };

    NK.Hj = H;
}());
