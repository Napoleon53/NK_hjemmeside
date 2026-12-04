/* =====================================================================
   hj.js - det, de tre scener har til faelles: arket, skiltene, ionerne,
   luppen og koeen af bevaegelser (sc6.2's hj.js; T18 2. dec. 2026 med
   Ag⁺ og CrO₄²⁻ og uden baegerglassene og sukkeret)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, Tg = NK.Tegn, rundt = NK.Opgavemotor.rundt;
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

    /* ----- Ionerne (R22): blanke kugler med formlen inde i -----------------------------------
       Kationer er røde og gule, anioner er blaa og grønne (som figuren i Kemibogen 6.2).
       r er radius i scenens maal. */
    H.ION = {
        Ag: { a: "#f4f6f8", b: "#aab3bd", k: "#5b6570", tf: "#1c232b", r: 20 },
        Na: { a: "#ffe1d8", b: "#f09a84", k: "#a8452f", tf: "#4d1509", r: 20 },
        Cl: { a: "#dcebfd", b: "#85b0ec", k: "#2b5fa8", tf: "#0b2447", r: 20 },
        Cr: { a: "#fff4b8", b: "#f0cf3a", k: "#9a7d08", tf: "#3f3200", r: 23 },
        NO3: { a: "#ece4fc", b: "#b59fe8", k: "#5a3fa5", tf: "#241052", r: 24 }
    };
    /* Farverne til søjler og skilte */
    H.SALTFARVE = { a: "#cfd5db", k: "#7d8792", tf: "#2b323b" };

    H.ion = function (ctx, x, y, id, r, alfa, lys) {
        var I = H.ION[id], t = NK.Data.ion(id).t;
        if (!I) return;
        ctx.save();
        ctx.globalAlpha *= alfa === undefined ? 1 : NK.klamp(alfa, 0, 1);
        if (lys > 0.02) {
            ctx.strokeStyle = "rgba(242, 197, 61, " + (0.95 * lys) + ")";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(x, y, r + 3, 0, Math.PI * 2);
            ctx.stroke();
        }
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.12, x, y, r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.35, I.a);
        g.addColorStop(1, I.b);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = I.k;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = I.tf;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        NK.passendeSkrift(ctx, t, r * 1.78, r * 0.86, 9, "600");
        ctx.fillText(t, x, y + 1);
        ctx.restore();
    };

    /* En samling partikler i en lup med radius R. Pladserne er i scenens maal fra luppens midte. */
    H.Ioner = function (froe, R) {
        this.p = [];
        this.R = R || 130;
        this.rnd = Tg.froe(froe || 3);
        this.skala = 1;
        this.traek = 0;             /* hvor staerkt partiklerne trækkes hen mod deres maal (mx, my) */
    };
    H.Ioner.prototype.r = function (q) { return H.ION[q.id].r * this.skala; };
    /* Den bedste af en del tilfaeldige pladser: længst fra de andre */
    H.Ioner.prototype.fri = function (r, optaget) {
        var bedst = null;
        for (var k = 0; k < 60; k++) {
            var v = this.rnd() * 6.283, d = Math.sqrt(this.rnd()) * (this.R - r - 6), x = Math.cos(v) * d, y = Math.sin(v) * d, n0 = 999;
            optaget.forEach(function (o) { n0 = Math.min(n0, Math.hypot(o.x - x, o.y - y) - o.r - r); });
            if (!bedst || n0 > bedst.n0) bedst = { x: x, y: y, n0: n0 };
            if (n0 > 26) break;
        }
        return bedst;
    };
    /* antal: { Na: 2, Cl: 2 } */
    H.Ioner.prototype.saet = function (antal) {
        var mig = this;
        Object.keys(H.ION).forEach(function (id) {
            var n = antal[id] || 0, lev = mig.p.filter(function (q) { return q.id === id && !q.doer; }), i;
            for (i = lev.length; i < n; i++) {
                var r = H.ION[id].r * mig.skala;
                var pl = mig.fri(r, mig.p.map(function (q) { return { x: q.x, y: q.y, r: mig.r(q) }; }));
                mig.p.push({ id: id, x: pl.x, y: pl.y, vx: 0, vy: 0, f: mig.rnd() * 6.283, a: 0, doer: false, fri: true, lys: 0 });
            }
            for (i = n; i < lev.length; i++) lev[i].doer = true;
        });
    };
    H.Ioner.prototype.opdater = function (dt) {
        var p = this.p, i, j, mig = this;
        for (i = 0; i < p.length; i++) {
            var q = p[i];
            q.a = NK.klamp(q.a + (q.doer ? -dt * 2.5 : dt * 2.5), 0, 1);
            if (!q.fri) continue;
            q.f += dt * 0.5;
            var ax = Math.cos(q.f) * 2.2, ay = Math.sin(q.f * 1.3) * 2.2, rq = this.r(q);
            if (this.traek && q.mx !== undefined) { ax += (q.mx - q.x) * this.traek; ay += (q.my - q.y) * this.traek; }
            for (j = 0; j < p.length; j++) {
                if (i === j) continue;
                var dx = q.x - p[j].x, dy = q.y - p[j].y, d = Math.hypot(dx, dy) || 0.01, m = (rq + this.r(p[j])) * 1.1;
                if (d < m) { var s = (m - d) / m * 160; ax += dx / d * s; ay += dy / d * s; }
            }
            q.vx = (q.vx + ax * dt * 3) * Math.pow(0.12, dt);
            q.vy = (q.vy + ay * dt * 3) * Math.pow(0.12, dt);
            q.x += q.vx * dt * 2.4;
            q.y += q.vy * dt * 2.4;
            var rad = Math.hypot(q.x, q.y), maks = this.R - rq - 4;
            if (rad > maks) { q.x *= maks / rad; q.y *= maks / rad; }
        }
        this.p = p.filter(function (x) { return !(x.doer && x.a <= 0); });
        void mig;
    };
    H.Ioner.prototype.tegn = function (ctx, x, y) {
        var mig = this;
        this.p.forEach(function (q) {
            H.ion(ctx, x + q.x, y + q.y, q.id, mig.r(q), q.a, q.lys);
        });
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

    NK.Hj = H;
}());
