/* =====================================================================
   foto.js - fotoene i foto/ og det, koden tegner med dem (22. dec. 2026)

   Bundfaldet er et foto af hvidt bundfald. Koden farver det med saltets
   egen farve, saa det samme foto er AgCl, PbI₂ og Fe(OH)₃:
     Foto.farvet(navn, [r, g, b])     fotoet farvet (gemmes)
     Foto.lag(c, x, bund, b, h, f)    bundfaldet, der har lagt sig
     Foto.uro(c, x, y, b, h, f, a, t) bundfaldet, der hvirvler
     Foto.proeveglas(c, g)            et reagensglas med indhold
   Prompter og originaler: NK_Undervisning/animationsforslag/
   faeldningsreaktioner-figurer.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, billeder = {}, farvede = {};
    var F = NK.Foto = {};

    F.bil = function (navn) {
        var b = billeder[navn];
        if (!b) { b = billeder[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=22dec"; }
        return b;
    };
    F.klar = function (navn) { var b = F.bil(navn); return b.complete && b.naturalWidth > 0; };
    F.hent = function (navne) { navne.forEach(F.bil); };
    F.tegn = function (c, navn, x, y, b, h) { if (F.klar(navn)) c.drawImage(F.bil(navn), x, y, b, h); };

    F.farvet = function (navn, farve) {
        if (!F.klar(navn)) return null;
        var n = navn + farve.join(",");
        if (farvede[n]) return farvede[n];
        var b = F.bil(navn), l = document.createElement("canvas"), c = l.getContext("2d");
        l.width = b.naturalWidth; l.height = b.naturalHeight;
        c.drawImage(b, 0, 0);
        c.globalCompositeOperation = "multiply";
        c.fillStyle = "rgb(" + farve.join(",") + ")";
        c.fillRect(0, 0, l.width, l.height);
        c.globalCompositeOperation = "destination-in";
        c.drawImage(b, 0, 0);
        farvede[n] = l;
        return l;
    };

    /* Laget paa bunden: x er midten, bund er underkanten */
    F.lag = function (c, x, bund, b, h, farve) {
        var im = F.farvet("bundfald_lag", farve);
        if (!im || h < 1) return;
        /* Et udsnit med samme forhold, saa fnuggene ikke bliver mast */
        var sh = im.height, sb = Math.min(im.width, sh * b / h * 0.8);
        c.drawImage(im, (im.width - sb) * 0.4, 0, sb, sh, x - b / 2, bund - h, b, h);
    };

    /* Skyen: synker langsomt og bliver tyndere */
    F.uro = function (c, x, y, b, h, farve, alfa, t) {
        var im = F.farvet("bundfald_uro", farve);
        if (!im || alfa < 0.01) return;
        c.save();
        c.globalAlpha *= Math.min(1, alfa);
        var s = Math.max(b * 1.5 / im.width, h * 1.25 / im.height), w = im.width * s, hh = im.height * s;
        var dx = Math.sin(t * 0.5) * b * 0.12, dy = Math.sin(t * 0.33 + 1) * h * 0.08;
        c.drawImage(im, x + b / 2 - w / 2 + dx, y + h / 2 - hh / 2 + dy, w, hh);
        c.restore();
    };

    /* ----- Reagensglasset ------------------------------------------------------ */
    /* g: { x midten, y toppen, b, h, fyld 0-1, vis: NK.Glasindhold }. Fotoet deles i
       rand, vaeg og bund, saa glasset kan have alle hoejder uden at bunden bliver mast. */
    function indre(c, x, y, r, bund) {
        c.beginPath();
        c.moveTo(x - r, y);
        c.lineTo(x + r, y);
        c.lineTo(x + r, bund - r);
        c.arc(x, bund - r, r, 0, Math.PI);
        c.closePath();
    }
    F.proeveglas = function (c, g) {
        var b = g.b, r = b * 0.415, bund = g.y + g.h - b * 0.055, v = g.vis;
        var fuld = g.h * 0.86, top = bund - fuld * (g.fyld || 0);
        c.save();
        if (g.fyld > 0.01) {
            c.save();
            indre(c, g.x, top, r, bund);
            c.clip();
            c.fillStyle = "rgba(150, 190, 226, 0.2)";
            c.fillRect(g.x - r, top, 2 * r, bund - top);
            if (v) v.tegn(c, g.x - r, top, 2 * r, bund - top);
            /* Lyset gennem vaesken */
            var gr = c.createLinearGradient(g.x - r, 0, g.x + r, 0);
            gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(0.3, "rgba(255,255,255,0)");
            gr.addColorStop(0.8, "rgba(0,0,0,0.05)"); gr.addColorStop(1, "rgba(0,0,0,0.22)");
            c.fillStyle = gr;
            c.fillRect(g.x - r, top, 2 * r, bund - top);
            c.restore();
            c.beginPath();
            c.ellipse(g.x, top, r - 0.5, r * 0.13, 0, 0, Math.PI * 2);
            c.fillStyle = "rgba(225, 238, 250, 0.26)";
            c.fill();
            c.strokeStyle = "rgba(232, 242, 252, 0.65)";
            c.lineWidth = 1.1;
            c.stroke();
        }
        if (F.klar("reagensglas")) {
            var im = F.bil("reagensglas"), W = im.naturalWidth, H = im.naturalHeight, s = b / W;
            var ht = Math.round(H * 0.06), hb = Math.round(H * 0.2), x0 = g.x - b / 2;
            c.drawImage(im, 0, 0, W, ht, x0, g.y, b, ht * s);
            c.drawImage(im, 0, ht, W, H - ht - hb, x0, g.y + ht * s, b, g.h - (ht + hb) * s + 0.5);
            c.drawImage(im, 0, H - hb, W, hb, x0, g.y + g.h - hb * s, b, hb * s);
        }
        c.restore();
    };

    /* ----- Indholdet af et glas ------------------------------------------------ */
    /* Det, eleven ser, bevaeger sig roligt hen til iagttagelsen (NK.Ukendt.se):
       Bundfaldet hvirvler op, samler sig og synker. */
    NK.Glasindhold = function () {
        this.t = Math.random() * 9;
        this.farve = null; this.fa = 0;            /* vaeskens farve */
        this.bfarve = null; this.bund = 0; this.maalBund = 0;
        this.uro = 0; this.gas = 0; this.guld = 0; this.naale = 0; this.sky = 0; this.nyFarve = null;
        this.maal = null;
        this.bobler = [];
        for (var i = 0; i < 26; i++) this.bobler.push({ u: Math.random(), v: Math.random(), r: 0.5 + Math.random(), f: 0.35 + Math.random() * 0.4 });
    };
    var P = NK.Glasindhold.prototype;

    function vaeskefarve(o) {
        if (o.dyb) return { f: [28, 44, 190], a: 0.8 };
        if (o.iod) return { f: [150, 78, 16], a: 0.72 };
        if (o.opl) return { f: o.opl.farve, a: { Cu: 0.5, Fe3: 0.55, Fe2: 0.34 }[o.opl.ion] };
        return null;
    }
    function bundfarve(o) {
        if (!o.bund.length) return null;
        return o.bund.filter(function (x) { return x.ord === o.farveOrd; })[0].farve;
    }
    /* straks: glasset stod saadan i forvejen */
    P.saet = function (o, straks) {
        var foer = this.maal, v = vaeskefarve(o), f = bundfarve(o);
        this.maal = o;
        this.maalFarve = v;
        this.maalBund = f && !o.guld && !o.naale ? (o.lidt ? 0.45 : 1) : 0;
        if (straks) {
            this.farve = v ? v.f.slice() : null; this.fa = v ? v.a : 0;
            this.bfarve = f; this.bund = this.maalBund; this.uro = 0;
            this.guld = o.guld ? 1 : 0; this.naale = o.naale ? 1 : 0;
            return;
        }
        var nyt = f && (!foer || !bundfarve(foer) || bundfarve(foer).join() !== f.join());
        if (nyt) {
            if (this.bund > 0.05 && this.bfarve) this.nyFarve = f; else { this.bfarve = f; this.bund = 0; }
            this.uro = 1.25;
        } else if (!f && this.bund > 0.05) this.uro = Math.max(this.uro, 0.7);
        if (o.gas) this.gas = 1;
        if (v && !this.farve) this.farve = v.f.slice();
    };
    P.falder = function () { return this.uro > 0.12 || Math.abs(this.bund - this.maalBund) > 0.06; };
    P.opdater = function (dt) {
        if (!this.maal) return;
        this.t += dt;
        var k = Math.min(1, dt * 1.6), i, o = this.maal, v = this.maalFarve;
        if (v) for (i = 0; i < 3; i++) this.farve[i] += (v.f[i] - this.farve[i]) * k;
        this.fa += ((v ? v.a : 0) - this.fa) * k;
        if (this.nyFarve) {
            this.bfarve = this.bfarve.map(function (x, j) { return Math.round(x + (this.nyFarve[j] - x) * Math.min(1, dt * 2.2)); }, this);
            if (this.bfarve.every(function (x, j) { return Math.abs(x - this.nyFarve[j]) < 6; }, this)) { this.bfarve = this.nyFarve; this.nyFarve = null; }
        }
        this.uro = Math.max(0, this.uro - dt * (this.maalBund ? 0.36 : 0.55));
        if (this.bund < this.maalBund) this.bund = Math.min(this.maalBund, this.bund + dt * 0.34 * (this.uro < 1.05 ? 1 : 0.15));
        else this.bund = Math.max(this.maalBund, this.bund - dt * 0.6);
        this.gas = o.gas ? Math.max(0.28, this.gas - dt * 0.1) : Math.max(0, this.gas - dt * 0.8);
        this.guld += ((o.guld ? 1 : 0) - this.guld) * Math.min(1, dt * 0.9);
        this.naale += ((o.naale ? 1 : 0) - this.naale) * Math.min(1, dt * 0.9);
    };
    P.tegn = function (c, x, y, b, h) {
        if (this.farve && this.fa > 0.01) {
            c.fillStyle = "rgba(" + this.farve.map(Math.round).join(",") + "," + this.fa.toFixed(3) + ")";
            c.fillRect(x, y, b, h);
        }
        if (this.bfarve) {
            F.uro(c, x, y, b, h, this.bfarve, this.uro, this.t);
            /* Den svage taage, der bliver haengende over laget */
            if (this.bund > 0.02) {
                c.fillStyle = "rgba(" + this.bfarve.join(",") + "," + (0.1 * this.bund).toFixed(3) + ")";
                c.fillRect(x, y, b, h);
                F.lag(c, x + b / 2, y + h + 1, b * 1.04, h * (0.1 + 0.27 * this.bund) + b * 0.16, this.bfarve);
            }
        }
        var gn = Math.max(this.guld, this.naale);
        if (gn > 0.02) {
            var im = this.guld >= this.naale ? (F.klar("guldregn") ? F.bil("guldregn") : null) : F.farvet("bundfald_uro", [236, 240, 246]);
            if (im) {
                var W = im.width || im.naturalWidth, H = im.height || im.naturalHeight, s = Math.max(b * 1.25 / W, h * 0.62 / H), hh = H * s, off = (this.t * 7) % hh;
                c.save();
                c.globalAlpha *= gn * (this.guld >= this.naale ? 1 : 0.45);
                for (var yy = y - hh + off; yy < y + h; yy += hh) c.drawImage(im, x + b / 2 - W * s / 2, yy, W * s, hh);
                c.restore();
            }
        }
        if (this.gas > 0.02) {
            c.save();
            for (var i = 0; i < this.bobler.length * this.gas; i++) {
                var q = this.bobler[i], v = (q.v + this.t * q.f * 0.55) % 1;
                var bx = x + b * (0.1 + 0.8 * q.u) + Math.sin(this.t * 3 + i) * 1.2, by = y + h * (1 - v), r = b * 0.028 * q.r * (0.7 + v * 0.7);
                c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2);
                c.fillStyle = "rgba(255,255,255,0.28)"; c.fill();
                c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 0.9; c.stroke();
            }
            c.restore();
        }
    };
}());
