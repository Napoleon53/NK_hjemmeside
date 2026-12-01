/* =====================================================================
   hj.js - det, de fire scener har til faelles: arket, skiltene og luppen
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
    H.FARVE = { n: ["#e1eefb", "#1a5a94"], V: ["#def3ef", "#12665a"], c: ["#fdeedd", "#9a4f0c"], spm: ["#fff8e1", "#8a6510"] };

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

    /* Et stiplet omrids uden navn med "?" (R13) */
    H.plads = function (ctx, x, y, b, h) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.75)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 7]);
        rundt(ctx, x, y, b, h, 12);
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, "?", x + b / 2, y + h / 2 + 2, 34, "#f2c53d", "center", "600");
    };

    /* En kugle af det opløste stof (fane 2 og 4) */
    H.kugle = function (ctx, x, y, r, lys) {
        ctx.save();
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(1, lys > 0.05 ? "#f2c53d" : "#f3e9c4");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = lys > 0.05 ? "#8a6510" : "#16395e";
        ctx.lineWidth = lys > 0.05 ? 2.6 : 1.6;
        ctx.stroke();
        ctx.restore();
    };

    /* ----- Luppen med ionerne (R22) --------------------------------------------------
       Cu²⁺ og SO₄²⁻ som blanke kugler med formlen inde i, uden forklaring
       ved siden af. Ionerne svaever langsomt og skubber blidt til hinanden. */
    var IONER = [{ t: "Cu²⁺", a: "#8fc6f4", b: "#2f86d6", tf: "#08243d" }, { t: "SO₄²⁻", a: "#fffbe2", b: "#d9c884", tf: "#3a3109" }];

    H.Ioner = function (froe) {
        this.p = [];
        this.rnd = Tg.froe(froe || 3);
    };
    H.Ioner.prototype.saet = function (n) {
        var mig = this;
        [0, 1].forEach(function (type) {
            var lev = mig.p.filter(function (q) { return q.type === type && !q.doer; });
            for (var i = lev.length; i < n; i++) {
                var bedst = null;
                for (var k = 0; k < 14; k++) {
                    var v = mig.rnd() * 6.283, d = Math.sqrt(mig.rnd()) * 0.8, x = Math.cos(v) * d, y = Math.sin(v) * d, n0 = 9;
                    mig.p.forEach(function (q) { n0 = Math.min(n0, Math.hypot(q.x - x, q.y - y)); });
                    if (!bedst || n0 > bedst.n0) bedst = { x: x, y: y, n0: n0 };
                }
                mig.p.push({ type: type, x: bedst.x, y: bedst.y, vx: 0, vy: 0, f: mig.rnd() * 6.283, a: 0, doer: false });
            }
            for (i = n; i < lev.length; i++) lev[i].doer = true;
        });
    };
    H.Ioner.prototype.opdater = function (dt, rel) {
        var p = this.p, i, j;
        for (i = 0; i < p.length; i++) {
            var q = p[i];
            q.f += dt * 0.5;
            var ax = Math.cos(q.f) * 0.02, ay = Math.sin(q.f * 1.3) * 0.02;
            for (j = 0; j < p.length; j++) {
                if (i === j) continue;
                var dx = q.x - p[j].x, dy = q.y - p[j].y, d = Math.hypot(dx, dy) || 0.01, m = rel * 2.12;
                if (d < m) { var s = (m - d) / m * 1.4; ax += dx / d * s; ay += dy / d * s; }
            }
            q.vx = (q.vx + ax * dt * 3) * Math.pow(0.12, dt);
            q.vy = (q.vy + ay * dt * 3) * Math.pow(0.12, dt);
            q.x += q.vx * dt * 2.4;
            q.y += q.vy * dt * 2.4;
            var r = Math.hypot(q.x, q.y), maks = 1 - rel - 0.03;
            if (r > maks) { q.x *= maks / r; q.y *= maks / r; }
            q.a = NK.klamp(q.a + (q.doer ? -dt * 2.5 : dt * 2), 0, 1);
        }
        this.p = p.filter(function (x) { return !(x.doer && x.a <= 0); });
    };

    H.antalIoner = function (c) { return Math.round(c / NK.Data.PRIK + 1e-9); };

    /* r: luppens radius, ir: ionernes radius */
    H.lup = function (ctx, x, y, r, ioner, farve, ir, spm) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.arc(x + 4, y + 6, r + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#e9f3fb";
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = farve;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
        ctx.globalAlpha = 1;
        ioner.p.forEach(function (q) {
            var I = IONER[q.type], px = x + q.x * r, py = y + q.y * r, rr = ir;
            ctx.globalAlpha = q.a;
            var g = ctx.createRadialGradient(px - rr * 0.35, py - rr * 0.4, rr * 0.15, px, py, rr);
            g.addColorStop(0, I.a);
            g.addColorStop(1, I.b);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, rr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.fillStyle = I.tf;
            ctx.font = font(q.type ? Math.max(13.5, ir * 0.66) : Math.max(13.5, ir * 0.74));
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(I.t, px, py + 1);
        });
        ctx.restore();
        ctx.strokeStyle = spm ? "#e0a91a" : "#c9d3de";
        ctx.lineWidth = 6;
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
