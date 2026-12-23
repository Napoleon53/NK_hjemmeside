/* =====================================================================
   ukendt.js - fanen Ukendt salt (22. dec. 2026)

   Fire svaerhedsgrader paa samme bord:
     Let      ét ukendt salt i flaske X, fire salte paa listen. Efter hvert
              forsoeg siger eleven, hvilke salte der ikke passer.
     Middel   seks salte paa listen, fem reagenser. Bundfaldets farve taeller med.
     Svaer    ingen liste. Eleven skriver selv saltets formel. Flammeprøven er med.
     Kemi-OL  seks flasker uden etiket, der kun kan blandes med hinanden, og to
              hjaelpemidler. Paa tid eller uden tid.

   Et svar godkendes foerst, naar elevens egne forsoeg kan afgoere det. Saa
   kan man ikke gaette sig til det, og beskeden roeber ikke noget.

   Kemien og opgaverne ligger i ukendt_kemi.js, fotoene i foto.js. Her er
   scenen (Bord), kortet, panelet og forloebet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, U = NK.Ukendt, Foto = NK.Foto, Fo = NK.Formel;
    var SKRIFT = "'Lexend', 'Segoe UI', sans-serif";
    var NIVEAUER = [
        { id: "let", navn: "Let", under: "4 mulige salte" },
        { id: "middel", navn: "Middel", under: "6 mulige salte" },
        { id: "svaer", navn: "Svær", under: "ingen liste" },
        { id: "ol", navn: "Kemi-OL", under: "6 flasker uden etiket" }
    ];
    /* Highscoren: 1000 point minus ét for hvert sekund, og 60 for en forkert aflevering */
    var OL_POINT = 1000, OL_STRAF = 60, OL_MINDST = 50;
    /* To kategorier med hver sin liste (Niels 23. dec. 2026: "meget nemmere at få en god score med flammefarver").
       Resultaterne fra foer delingen ligger i listen med flammeproeve. */
    var KAT = {
        uden: { navn: "Uden flammeprøve", liste: "faeldning-ol-uden" },
        med: { navn: "Med flammeprøve", liste: "faeldning-ol" }
    };
    var ADRESSE = "https://script.google.com/macros/s/AKfycbz7CVe8KVRM-EB3oaiRYC8ezwq3th65d-eJ4NHq_J5L3eyO1mN8mRi04AhjqnAkCAXr/exec";
    var GEM = "nk-faeldning-ukendt";

    function stort(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function salt(k) { return U.salt(k); }
    function ion(i) { return D.ionTekst(i); }
    function ogListe(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " og " + l[l.length - 1]; }
    function tid(sek) { sek = Math.max(0, Math.floor(sek)); return Math.floor(sek / 60) + ":" + ("0" + sek % 60).slice(-2); }
    /* En ion som farvet maerke (som i ../faeldningsreaktioner/js/opgave.js) */
    NK.ionChip = function (ion) { return '<span class="ion ' + (ion.q > 0 ? "kat" : "an") + '">' + NK.Data.ionTekst(ion) + "</span>"; };
    function laes() { try { return JSON.parse(window.localStorage.getItem(GEM)) || {}; } catch (e) { return {}; } }
    function skriv(o) { try { window.localStorage.setItem(GEM, JSON.stringify(o)); } catch (e) { /* ingen hukommelse */ } }
    function tal(v) { return typeof v === "number" && isFinite(v) && v > 0 ? Math.floor(v) : 0; }

    /* ================================================================== */
    /* BORDET: lærredet med flasker, glas og apparater                     */
    /* ================================================================== */
    /* En flaske: { id, tekst (paa etiketten), farve, x, hjem, ... }. Alle maal er i
       bordets egne enheder: hoejden er altid 400, og k er skalaen til skaermen. */
    var HB = 400, BORD = 318;
    function Bord() {
        this.flasker = []; this.glas = []; this.ting = [];
        this.haeld = null; this.koe = []; this.hjemad = []; this.fart = 1;
        this.t = 0; this.W = 1000; this.k = 1;
        this.over = null; this.peg = null;
        this.flamme = null; this.papir = null;
    }
    var B = Bord.prototype;

    B.maal = function (W, H) {
        this.k = Math.min(H / HB, W / (this.minB || 940));
        this.W = W / this.k; this.H = H / this.k;
        this.bord = this.H - (HB - BORD);
    };
    B.optaget = function () { return !!this.haeld || this.koe.length > 0 || (this.flamme && this.flamme.t < 1.6) || (this.papir && this.papir.t < 0.4) || false; };
    /* fri: der kan klikkes, mens der haeldes (Middel, Svaer og Kemi-OL) */
    B.laast = function () { return !this.fri && this.optaget(); };
    /* Kemi-OL: et nyt klik venter ikke. Det, der er i gang, bliver faerdigt med det samme,
       og flasken flyver hjem, mens den naeste tager over. */
    B.skynd = function () {
        var h = this.haeld || this.koe.shift(), st;
        while (h) {
            if (!h.ramt) { h.ramt = true; if (h.naar) h.naar(); }
            st = this.stilling(h.f);
            if (st && st.p > 0.02) this.hjemad.push({ f: h.f, g: { x: h.g.x, y: h.g.y, h: h.g.h, fyld: h.g.fyld, loeft: h.g.loeft }, p: st.p });
            h = this.haeld = this.koe.shift() || null;
        }
    };
    B.iLuften = function (f) { return !!(f && (this.haeld && this.haeld.f === f || this.hjemad.some(function (x) { return x.f === f; }))); };
    /* Staar scenen stille? (et bundfald, der falder, taeller med) */
    B.iGang = function () { return !!this.optaget() || this.glas.some(function (g) { return g.vis && g.vis.falder(); }); };

    /* Haeld: flasken loeftes hen over glasset og drypper. naar kaldes, naar draaberne rammer */
    B.dryp = function (flaske, glas, naar) { this.koe.push({ f: flaske, g: glas, naar: naar, t: 0, ramt: false }); };

    function flaskeStr(b) { return { h: b.FH, b: b.FH * 260 / 813 }; }

    B.opdater = function (dt) {
        this.t += dt;
        if (!this.haeld && this.koe.length) {
            var ny = this.haeld = this.koe.shift(), paaVej = this.hjemad.filter(function (x) { return x.f === ny.f; })[0];
            ny.p0 = paaVej ? paaVej.p : 0;
            this.hjemad = this.hjemad.filter(function (x) { return x !== paaVej; });
        }
        this.hjemad.forEach(function (x) { x.p -= dt * 4; });
        this.hjemad = this.hjemad.filter(function (x) { return x.p > 0; });
        var h = this.haeld;
        if (h) {
            h.t += dt * this.fart * (1 + this.koe.length);   /* jo laengere koe, jo hurtigere */
            if (!h.ramt && h.t > 0.95) { h.ramt = true; if (h.naar) h.naar(); }
            if (h.t > 2.05) this.haeld = null;
        }
        this.glas.forEach(function (g) {
            g.fyldMaal = g.fyldMaal === undefined ? g.fyld : g.fyldMaal;
            g.fyld += (g.fyldMaal - g.fyld) * Math.min(1, dt * 3);
            if (g.maalX !== undefined) g.x += (g.maalX - g.x) * Math.min(1, dt * 5);
            if (g.maalLoeft !== undefined) g.loeft = (g.loeft || 0) + (g.maalLoeft - (g.loeft || 0)) * Math.min(1, dt * 4);
            if (g.vis) g.vis.opdater(dt);
        });
        if (this.flamme) { this.flamme.t += dt; if (this.flamme.t > 5 && !this.flamme.bliv) this.flamme.ude = Math.min(1, (this.flamme.ude || 0) + dt); }
        if (this.papir) this.papir.t += dt;
    };

    /* Flaskens stilling, mens den hældes: 0 hjemme, 1 over glasset */
    B.stilling = function (f) {
        var h = this.haeld;
        if (!h || h.f !== f) {
            var x = this.hjemad.filter(function (y) { return y.f === f; })[0];
            return x ? { p: NK.blod(x.p), g: x.g, t: 9 } : null;
        }
        var ud = NK.lerp(h.p0 || 0, 1, NK.blod(h.t / 0.55)), hjem = NK.blod((h.t - 1.5) / 0.55);
        return { p: ud * (1 - hjem), g: h.g, t: h.t };
    };

    B.etiket = function (c, f, b, h) {
        /* Etiketten er 0,519-0,882 af flaskens hoejde */
        var y0 = h * 0.519, y1 = h * 0.882, midt = (y0 + y1) / 2;
        var stor = f.stor, px = stor ? h * 0.2 : h * 0.082;
        c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#16181d";
        c.font = (stor ? "700 " : "600 ") + px + "px " + SKRIFT;
        var br = c.measureText(f.tekst).width;
        if (br > b * 0.93) { px *= b * 0.93 / br; c.font = "600 " + px + "px " + SKRIFT; }
        c.fillText(f.tekst, b / 2, midt + px * 0.04);
    };
    B.tegnFlaske = function (c, f) {
        var st = flaskeStr(this), b = f.b || st.b, h = f.h || st.h, x = f.x, y = this.bord, s = this.stilling(f), mig = this;
        function krop() {
            /* (0,0) er flaskens oeverste venstre hjoerne */
            var vt = h * 0.43;
            c.save();
            c.beginPath();
            c.rect(b * 0.035, vt, b * 0.93, h * 0.55);
            c.clip();
            c.fillStyle = "rgba(170, 200, 226, 0.22)"; c.fillRect(0, vt, b, h);
            if (f.farve) { c.fillStyle = "rgba(" + f.farve.join(",") + ",0.62)"; c.fillRect(0, vt, b, h); }
            c.restore();
            Foto.tegn(c, "xflaske", 0, 0, b, h);
            mig.etiket(c, f, b, h);
        }
        c.save();
        if (!s) {
            if (NK.Fotorum) NK.Fotorum.skygge(c, x, y - 1, b * 1.25);
            /* Et lille hop, naar saltet i flasken er fundet */
            var ht = f.hop === undefined ? 9 : this.t - f.hop;
            c.translate(x - b / 2, y - h - (ht < 1 ? Math.abs(Math.sin(ht * Math.PI * 2)) * 16 * (1 - ht) : 0));
            if (f.daempet) c.globalAlpha = 0.4;
            krop();
            c.restore();
            if (this.over === f && !this.laast()) this.ring(c, x - b / 2 - 4, y - h - 4, b + 8, h + 8, "rgba(255,255,255,0.75)");
            if (this.peg === "flasker" && !f.x0 && !f.daempet && !this.laast()) this.ring(c, x - b / 2 - 4, y - h - 4, b + 8, h + 8, "#f2c53d");
            return;
        }
        /* Spidsen foelger en bue fra hjemmet til lige over glassets munding */
        var tx = s.g.x + 1, ty = s.g.y - (s.g.loeft || 0) - 12, p = s.p;
        var sx = NK.lerp(x, tx, p), sy = NK.lerp(y - h, ty, p) - Math.sin(Math.PI * p) * 24;
        c.translate(sx, sy);
        c.rotate(NK.lerp(0, (s.g.x > this.W * 0.62 ? -1 : 1) * 2.35, p));
        c.translate(-b / 2, 0);
        krop();
        c.restore();
        /* Fire draaber */
        if (s.t > 0.6 && s.t < 1.5) {
            for (var i = 0; i < 4; i++) {
                var dt = s.t - 0.6 - i * 0.17;
                if (dt < 0 || dt > 0.32) continue;
                var yy = ty + 6 + 900 * dt * dt * 1.6, bund = s.g.y - (s.g.loeft || 0) + s.g.h * (1 - 0.86 * s.g.fyld);
                if (yy > bund) continue;
                c.beginPath(); c.arc(tx, yy, 3.1, 0, Math.PI * 2);
                c.fillStyle = f.farve ? "rgb(" + f.farve.join(",") + ")" : "rgba(214, 232, 248, 0.92)"; c.fill();
            }
        }
    };
    B.ring = function (c, x, y, b, h, farve) {
        c.save();
        c.strokeStyle = farve; c.lineWidth = 2.5;
        c.beginPath();
        if (c.roundRect) c.roundRect(x, y, b, h, 9); else c.rect(x, y, b, h);
        c.stroke();
        c.restore();
    };

    B.tekst = function (c, t, x, y, px, farve, vaegt, just) {
        c.font = (vaegt || 500) + " " + px + "px " + SKRIFT;
        c.textAlign = just || "center"; c.textBaseline = "alphabetic";
        c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(10, 11, 15, 0.8)";
        c.strokeText(t, x, y);
        c.fillStyle = farve || "#f2f3f5"; c.fillText(t, x, y);
    };
    /* Deler en tekst i linjer, der hoejst er b brede */
    B.linjer = function (c, t, b, px, vaegt) {
        c.font = (vaegt || 500) + " " + px + "px " + SKRIFT;
        var ud = [], l = "";
        t.split(" ").forEach(function (o) {
            if (l && c.measureText(l + " " + o).width > b) { ud.push(l); l = o; } else l = l ? l + " " + o : o;
        });
        if (l) ud.push(l);
        return ud;
    };

    B.tegnTing = function (c, T) {
        var y = this.bord, x = T.x, f, h, b, mig = this;
        if (T.slags === "flamme") {
            h = T.h; b = h * 330 / 511;
            var bx = x - b * 0.389, by = y - h;                /* roeret staar over x */
            if (NK.Fotorum) NK.Fotorum.skygge(c, x, y - 2, b * 0.9);
            var fl = this.flamme, styrke = fl ? NK.blod((fl.t - 0.7) / 0.5) * (1 - (fl.ude || 0)) : 0;
            c.save(); c.globalCompositeOperation = "lighter";
            var fh = h * 0.8, v = 1 + Math.sin(this.t * 7) * 0.012;
            c.globalAlpha = 1 - 0.75 * (fl && fl.fil ? styrke : 0);
            Foto.tegn(c, "flamme_blaa", x - fh * 0.075, by - fh * v + 3, fh * 0.15, fh * v);
            c.restore();
            if (fl && fl.fil && styrke > 0.01) {
                c.save(); c.globalAlpha = styrke;
                if (Foto.klar("flamme_" + fl.fil)) {
                    var im = Foto.bil("flamme_" + fl.fil), H = h * 1.08 * (1 + Math.sin(this.t * 6) * 0.015), W = H * im.naturalWidth / im.naturalHeight * 1.12;
                    c.drawImage(im, x - W / 2, by - H + 4, W, H);
                }
                c.restore();
            }
            Foto.tegn(c, "braender", bx, by, b, h);
            if (fl && fl.t < 5.6) {
                var p = NK.blod(fl.t / 0.7) * (1 - NK.blod((fl.t - 4.6) / 0.8)), sb = h * 0.95;
                c.save(); c.globalAlpha = Math.min(1, p * 3);
                c.translate(x + 2 + (1 - p) * 70, by - h * 0.2); c.rotate(-0.12);
                Foto.tegn(c, "splint", 0, -sb * 0.018, sb, sb * 0.036);
                c.restore();
            }
            T.boks = { x: bx, y: by - fh * 0.5, b: b, h: h + fh * 0.5 };
        } else if (T.slags === "varme") {
            b = T.b; var ph = b * 0.34, bb = b * 0.66, bh = bb * 690 / 640;
            if (NK.Fotorum) NK.Fotorum.skygge(c, x, y - 1, b * 1.05);
            Foto.tegn(c, "varmeplade", x - b / 2, y - ph, b, ph);
            var gx = x - bb / 2, gy = y - ph - bh + 5;
            T.gy = gy; T.gh = bh;
            c.fillStyle = "rgba(150, 195, 230, 0.26)";
            c.fillRect(gx + bb * 0.105, gy + bh * 0.3, bb * 0.8, bh * 0.655);
            T.for_ = function () {
                Foto.tegn(c, "varmebad", gx, gy, bb, bh);
                /* Lidt damp */
                for (var i = 0; i < 3; i++) {
                    var q = (mig.t * 0.22 + i / 3) % 1;
                    c.beginPath(); c.ellipse(x - 14 + i * 14 + Math.sin(mig.t + i) * 4, gy + bh * 0.24 - q * 42, 9 + q * 9, 13, 0, 0, Math.PI * 2);
                    c.fillStyle = "rgba(225, 235, 245, " + (0.07 * Math.sin(Math.PI * q)).toFixed(3) + ")"; c.fill();
                }
            };
            T.boks = { x: x - b / 2, y: gy - 4, b: b, h: y - gy + 6 };
        } else if (T.slags === "ph") {
            b = T.b; h = b * 277 / 360;
            if (NK.Fotorum) NK.Fotorum.skygge(c, x - b * 0.13, y - 1, b * 0.7);
            Foto.tegn(c, "phrulle", x - b / 2, y - h + 2, b, h);
            T.boks = { x: x - b / 2, y: y - h, b: b, h: h };
        } else {
            f = T.flaske;
            h = T.h; b = h * 360 / 666;
            if (NK.Fotorum) NK.Fotorum.skygge(c, x, y - 1, b * 1.05);
            var s = this.stilling(f);
            c.save();
            if (s) {
                var tx = s.g.x + 6, ty = s.g.y - (s.g.loeft || 0) - 4;
                c.translate(NK.lerp(x, tx + h * 0.3, s.p), NK.lerp(y - h / 2, ty - h * 0.42, s.p));
                c.rotate(-1.95 * s.p); c.translate(-b / 2, -h / 2);
            } else c.translate(x - b / 2, y - h);
            c.fillStyle = "rgba(170, 200, 226, 0.25)"; c.fillRect(b * 0.05, h * 0.42, b * 0.9, h * 0.55);
            Foto.tegn(c, "flaske", 0, 0, b, h);
            c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#16181d"; c.font = "600 " + h * 0.115 + "px " + SKRIFT;
            c.fillText(f.tekst, b / 2, h * 0.68);
            c.restore();
            if (s && s.t > 0.62 && s.t < 1.45) {
                c.strokeStyle = "rgba(214, 232, 248, 0.75)"; c.lineWidth = 3; c.lineCap = "round";
                c.beginPath(); c.moveTo(s.g.x + 2, s.g.y - 4); c.lineTo(s.g.x + 1, s.g.y + s.g.h * (1 - 0.86 * s.g.fyld)); c.stroke();
            }
            T.boks = { x: x - b / 2, y: y - h, b: b, h: h };
        }
        if (T.boks) {
            var r = T.boks;
            if (this.over === T && !this.laast()) this.ring(c, r.x - 4, r.y - 4, r.b + 8, r.h + 8, "rgba(255,255,255,0.75)");
            if (T.navn) this.linjer(c, T.navn, 130, 14, 600).forEach(function (l, i) { mig.tekst(c, l, x, y + 24 + i * 17, 14, "#f2f3f5", 600); });
        }
    };

    B.tegnStativ = function (c, x0, x1) {
        /* Trærammen: stolperne har samme bredde, og skinnerne strækkes */
        if (!Foto.klar("stativ")) return;
        var im = Foto.bil("stativ"), W = im.naturalWidth, H = im.naturalHeight, h = 118, s = h / H, st = Math.round(W * 0.06), y = this.bord - h;
        if (NK.Fotorum) { NK.Fotorum.skygge(c, x0 + 8, this.bord - 1, 40); NK.Fotorum.skygge(c, x1 - 8, this.bord - 1, 40); }
        c.drawImage(im, 0, 0, st, H, x0, y, st * s, h);
        c.drawImage(im, st, 0, W - 2 * st, H, x0 + st * s, y, x1 - x0 - 2 * st * s, h);
        c.drawImage(im, W - st, 0, st, H, x1 - st * s, y, st * s, h);
    };

    B.tegn = function (L) {
        var c = L.ctx, mig = this;
        this.maal(L.b, L.h);
        L.ryd();
        if (this.laeg) this.laeg(this);
        c.save();
        c.scale(this.k, this.k);
        if (NK.Fotorum) NK.Fotorum.tegn(c, this.W, this.H, this.bord, 1);
        if (this.stativ) this.tegnStativ(c, this.stativ[0], this.stativ[1]);
        var h = this.haeld, bade = [];
        this.ting.forEach(function (T) { if (!mig.iLuften(T.flaske)) mig.tegnTing(c, T); if (T.for_) bade.push(T); });
        this.flasker.forEach(function (f) { if (!mig.iLuften(f)) mig.tegnFlaske(c, f); });
        this.glas.forEach(function (g) {
            if (g.alfa === 0) return;
            if (!g.loeft && !mig.stativ && NK.Fotorum) NK.Fotorum.skygge(c, g.x, mig.bord - 1, g.b);
            Foto.proeveglas(c, { x: g.x, y: g.y - (g.loeft || 0), b: g.b, h: g.h, fyld: g.fyld, vis: g.vis });
        });
        bade.forEach(function (T) { T.for_(); T.for_ = null; });
        if (this.efter) this.efter(c, this);
        /* Flasken, der hælder, er forrest */
        this.hjemad.concat(h ? [h] : []).forEach(function (l) {
            var T = mig.ting.filter(function (x) { return x.flaske === l.f; })[0];
            if (T) mig.tegnTing(c, T); else mig.tegnFlaske(c, l.f);
        });
        if (this.boble && !this.optaget()) this.tegnBoble(c, this.boble);
        this.tegnFyr(c);
        c.restore();
    };
    /* Et kort fyrvaerkeri i flammefarverne: seks, naar Kemi-OL er loest, ellers tre */
    B.fyr = function (antal) {
        this.gnister = [];
        if (window.NK_ROLIG) return;
        var f = ["255,196,60", "196,140,255", "255,104,60", "190,240,90", "60,230,170"];
        antal = antal || 6;
        for (var i = 0; i < antal; i++) {
            var x = this.W * (antal === 6 ? 0.14 + 0.145 * i : 0.25 + 0.25 * i), y = 70 + (i % 2) * 55;
            for (var j = 0; j < 46; j++) {
                var v = j / 46 * Math.PI * 2, r = 70 + (j % 3) * 34;
                this.gnister.push({ x: x, y: y, vx: Math.cos(v) * r, vy: Math.sin(v) * r, t: -i * 0.38, f: f[i % 5] });
            }
        }
        this.fyrT = this.t;
    };
    B.tegnFyr = function (c) {
        if (!this.gnister || !this.gnister.length) return;
        var t0 = this.t - this.fyrT;
        if (t0 > 4.6) { this.gnister = null; return; }
        c.save();
        c.globalCompositeOperation = "lighter";
        this.gnister.forEach(function (g) {
            var t = t0 + g.t;
            if (t < 0 || t > 2) return;
            var d = (1 - Math.exp(-t * 2.2)) / 2.2 * 1.6, a = Math.pow(1 - t / 2, 1.4);
            c.fillStyle = "rgba(" + g.f + "," + a.toFixed(3) + ")";
            c.beginPath(); c.arc(g.x + g.vx * d, g.y + g.vy * d + 26 * t * t, 2.3, 0, Math.PI * 2); c.fill();
        });
        c.restore();
    };
    B.tegnBoble = function (c, b) {
        c.save();
        c.font = "600 15px " + SKRIFT;
        var w = c.measureText(b.tekst).width + 24, x = b.x, y = b.y;
        c.fillStyle = "#f2c53d";
        c.beginPath();
        if (c.roundRect) c.roundRect(x - w / 2, y - 40, w, 28, 8); else c.rect(x - w / 2, y - 40, w, 28);
        c.fill();
        c.beginPath(); c.moveTo(x - 8, y - 13); c.lineTo(x + 8, y - 13); c.lineTo(x, y - 3); c.closePath(); c.fill();
        c.fillStyle = "#1b1b21"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(b.tekst, x, y - 25);
        c.restore();
    };
    /* Hvad er der under musen? */
    B.sted = function (px, py) {
        var x = px / this.k, y = py / this.k, i, st = flaskeStr(this);
        for (i = 0; i < this.flasker.length; i++) {
            var f = this.flasker[i], b = f.b || st.b, h = f.h || st.h;
            if (f.fast || f.daempet) continue;
            if (Math.abs(x - f.x) < b / 2 + 5 && y > this.bord - h - (this.boble && this.boble.f === f ? 44 : 6) && y < this.bord + 6) return f;
        }
        for (i = 0; i < this.ting.length; i++) {
            var r = this.ting[i].boks;
            if (r && x > r.x - 5 && x < r.x + r.b + 5 && y > r.y - 5 && y < r.y + r.h + 24) return this.ting[i];
        }
        return null;
    };

    /* ================================================================== */
    /* FORLOEBET                                                           */
    /* ================================================================== */
    var gemt = laes();
    if (!gemt || typeof gemt !== "object" || Array.isArray(gemt)) gemt = {};
    var S = {
        niveau: "let", loest: { "let": tal(gemt["let"]), middel: tal(gemt.middel), svaer: tal(gemt.svaer), ol: tal(gemt.ol) },
        kat: null, rekord: { med: tal(gemt.rekord), uden: tal(gemt.rekordUden) }, rekordTid: { med: tal(gemt.rekordTid), uden: tal(gemt.rekordTidUden) },
        spil: {}, aktiv: false, laerred: null, liste: {}
    };
    function gem() {
        skriv({ "let": S.loest.let, middel: S.loest.middel, svaer: S.loest.svaer, ol: S.loest.ol, rekord: S.rekord.med, rekordTid: S.rekordTid.med, rekordUden: S.rekord.uden, rekordTidUden: S.rekordTid.uden });
    }
    function G() { return S.spil[S.niveau]; }

    /* ----- Let, Middel og Svaer ------------------------------------------------ */
    function nyt(niveau, opg) {
        if (niveau === "ol") return nytOL(null);
        var foer = S.spil[niveau], o = opg || U.lav(niveau, foer ? foer.seneste : []);
        var g = {
            id: niveau, o: o, gjort: [], streget: {}, felt: "", besked: null, hint: 0, hintForsoeg: null, faerdig: false, vist: false,
            spoerg: null, valgt: {}, gaet: false, bord: new Bord(), seneste: (foer ? foer.seneste : []).concat([o.x]).slice(-6)
        };
        var b = g.bord, n = o.reagenser.length, X = salt(o.x);
        b.FH = 212;
        b.fri = niveau !== "let";
        var sb = niveau === "svaer" ? 71 : 80, sg = niveau === "svaer" ? 76 : 108;
        /* Saa bred skal scenen mindst vaere, for at hele raekken kan ses */
        b.minB = 112 + n * sb + 26 + n * sg + (o.flamme ? 118 : 0) + 34;
        b.laeg = function (b) {
            /* X til venstre, reagenserne, stativet og evt. braenderen; hele raekken staar midt paa bordet */
            var fri = o.flamme ? 118 : 0, bred = 112 + n * sb + 26 + n * sg + fri, ekstra = Math.max(0, b.W - bred - 30);
            var luft = Math.min(60, ekstra / 3), x = (b.W - bred - 2 * luft) / 2;
            b.flasker[0].x = x + 52;
            for (var i = 0; i < n; i++) b.flasker[i + 1].x = x + 112 + luft + sb * (i + 0.5);
            var x1 = x + 112 + luft + n * sb + 26 + luft * 0.6;
            for (i = 0; i < n; i++) { b.glas[i].x = x1 + sg * (i + 0.5); b.glas[i].y = b.bord - 6 - b.glas[i].h; }
            b.stativ = [x1 - 8, x1 + n * sg + 8];
            if (o.flamme) b.ting[0].x = x1 + n * sg + 52;
            if (g.boble && b.flasker[1]) b.boble = { tekst: "Klik", x: b.flasker[g.boble].x, y: b.bord - b.FH - 4, f: b.flasker[g.boble] };
            else b.boble = null;
        };
        b.flasker.push({ id: "X", tekst: "X", stor: true, x: 60, h: 252, b: 252 * 260 / 813, fast: true, farve: D.OPL_FARVE[X.kat.id] });
        o.reagenser.forEach(function (r) {
            var s = salt(r), v = new NK.Glasindhold();
            v.saet(U.se({ a: X, b: null }), true);
            b.flasker.push({ id: r, tekst: s.formel, navn: s.navn, x: 0, farve: D.OPL_FARVE[s.kat.id] });
            b.glas.push({ id: r, x: 0, y: 0, b: 50, h: 208, fyld: 0, fyldMaal: 0.42, vis: v });
        });
        if (o.flamme) b.ting.push({ id: "flamme", slags: "flamme", x: 0, h: 150, navn: "" });
        b.efter = function (c, b) { tegnTekster(c, b, g); };
        g.boble = niveau === "let" ? 1 : 0;
        return g;
    }
    /* Reagensens navn og iagttagelsen under hvert glas */
    function tegnTekster(c, b, g) {
        var bred = g.id === "svaer" ? 74 : 104;
        b.glas.forEach(function (gl) {
            var lavet = g.gjort.indexOf(gl.id) >= 0 && !(b.haeld && b.haeld.g === gl) && !b.koe.some(function (h) { return h.g === gl; });
            b.tekst(c, g.gjort.indexOf(gl.id) >= 0 ? (g.id === "svaer" ? "+ " : "X + ") + salt(gl.id).formel : "X", gl.x, b.bord + 20, g.id === "svaer" ? 12.5 : 13.5, lavet ? "#f2c53d" : "#c8ced6", 600);
            if (!lavet) return;
            var o = U.se({ a: salt(g.o.x), b: salt(gl.id) });
            b.linjer(c, kortOrd(o), bred, 13, 500).forEach(function (l, i) { b.tekst(c, l, gl.x, b.bord + 38 + i * 15.5, 13, "#f2f3f5", 500); });
        });
        var T = b.ting[0];
        if (T) {
            var br = g.gjort.indexOf("flamme") >= 0, tx = T.x + 6;
            b.tekst(c, br ? "X i flammen" : "Flammeprøve", tx, b.bord + 20, 12.5, br ? "#f2c53d" : "#c8ced6", 600);
            if (br && (!b.flamme || b.flamme.t > 1)) b.linjer(c, U.flamme(salt(g.o.x)).ord, 96, 13, 500).forEach(function (l, i) { b.tekst(c, l, tx, b.bord + 38 + i * 15.5, 13, "#f2f3f5", 500); });
        }
    }
    function kortOrd(o) { return U.ord(o).replace(/, .* væske$/, ""); }

    function forsoeg(id) {
        var g = G(), b = g.bord;
        if (g.faerdig || g.spoerg || b.laast() || g.gjort.indexOf(id) >= 0) return false;
        if (g.id === "let" && g.gaet) return false;
        g.boble = 0;
        if (g.gaet) { g.gaet = false; g.valgt = {}; g.fejl = null; }
        g.besked = null; g.hint = 0; g.hintForsoeg = null;
        g.gjort.push(id);
        if (id === "flamme") {
            b.flamme = { t: 0, fil: U.flamme(salt(g.o.x)).fil, bliv: true };
            if (g.id === "svaer") visAlt();
            return true;
        }
        var fl = b.flasker.filter(function (f) { return f.id === id; })[0], gl = b.glas.filter(function (x) { return x.id === id; })[0];
        fl.daempet = false;
        b.dryp(fl, gl, function () {
            gl.fyldMaal = 0.56;
            gl.vis.saet(U.se({ a: salt(g.o.x), b: salt(id) }));
            fl.brugt = true;
        });
        if (g.id === "let") g.spoerg = { f: id, vent: true };
        visAlt();
        return true;
    }
    function udsagn(id) { return U.ord(U.se({ a: salt(G().o.x), b: salt(id) })); }
    function rest(g) { return g.o.liste.filter(function (k) { return !g.streget[k]; }); }

    /* Hvorfor passer (eller passer ikke) saltet y med forsoeget f? */
    function begrund(y, f) {
        var Y = salt(y);
        if (f === "farve") {
            return D.OPL_FARVE[Y.kat.id] ? "En opløsning med " + ion(Y.kat) + " er " + U.OPL_ORD[Y.kat.id] + ", og det er flaske X ikke."
                : "En opløsning af " + Y.formel + " er farveløs, og det er flaske X ikke.";
        }
        if (f === "flamme") {
            var o = U.flamme(Y).ord;
            return ion(Y.kat) + (U.FLAMME[Y.kat.id] ? " giver en " + o + " flamme" : " giver ingen tydelig flammefarve") + ".";
        }
        var R = salt(f), s = U.se({ a: Y, b: R }), T = [[Y.kat, R.an], [R.kat, Y.an]].filter(function (p) {
            return D.opl(p[0].id, p[1].id) === "T";
        }), x = [[Y.kat, R.an], [R.kat, Y.an]].filter(function (p) { return D.opl(p[0].id, p[1].id) === "x"; })[0];
        if (T.length) return ion(T[0][0]) + " og " + ion(T[0][1]) + " står med T, så " + Y.formel + " giver et " + s.farveOrd + " bundfald med " + R.formel + ".";
        if (x) return ion(x[0]) + " og " + ion(x[1]) + " står med ÷. " + Y.formel + " giver " + U.ord(s) + " med " + R.formel + ".";
        return Y.formel + " giver intet bundfald med " + R.formel + ", fordi begge nye par står med L.";
    }
    /* Det foerste forsoeg, y ikke passer med */
    function modstrid(g, y) {
        if (!U.sammeFarve(y, g.o.x)) return "farve";
        return g.gjort.filter(function (f) { return !U.passer(y, g.o.x, f); })[0] || null;
    }
    function maerke(f) { return f === "flamme" ? (U.flamme(salt(G().o.x)).fil ? "Flammen blev " + U.flamme(salt(G().o.x)).ord : "Flammen fik ingen tydelig farve") : "Glasset med " + salt(f).formel + " gav " + udsagn(f); }

    /* Let: Hvilke salte passer ikke med dette forsoeg? */
    function letSvar() {
        if (G().gaet) { gaetSvar(); return; }
        if (!G().spoerg) return;
        var g = G(), f = g.spoerg.f, r = rest(g), valgt = Object.keys(g.valgt).filter(function (k) { return g.valgt[k]; });
        if (!valgt.length) { g.besked = { kl: "peger", t: "Klik på de salte, der ikke passer, og tryk så Indsend svar." }; visKort(); return; }
        var ikke = r.filter(function (y) { return !U.passer(y, g.o.x, f); });
        var forkert = valgt.filter(function (k) { return k !== "alle" && ikke.indexOf(k) < 0; });
        if (forkert.length || (valgt.indexOf("alle") >= 0 && ikke.length)) {
            var y = forkert[0] || ikke[0];
            g.besked = { kl: "skidt", t: begrund(y, f) + (forkert.length ? " Det passer med glasset." : " Det passer ikke med glasset.") };
            g.fejl = forkert.length ? forkert : ["alle"];
            g.valgt = {}; g.brugtFejl = true;
            visKort();
            return;
        }
        if (ikke.length > valgt.length) {
            g.besked = { kl: "peger", t: "Rigtigt valgt, men der er flere salte, der ikke passer. Slå de nye par op i fældningstabellen." };
            visKort();
            return;
        }
        ikke.forEach(function (k) { g.streget[k] = true; });
        g.spoerg = null; g.valgt = {}; g.fejl = null; g.hint = 0;
        if (rest(g).length === 1) { g.gaet = true; g.besked = null; g.boble = 0; visAlt(); return; }
        g.besked = { kl: "god", t: ikke.length ? ogListe(ikke.map(function (k) { return salt(k).formel; })) + " er streget ud. " + begrund(ikke[0], f) : "Alle saltene passer med forsøget. Vælg en anden opløsning." };
        g.boble = 0;
        b_boble(g);
        visAlt();
    }
    function b_boble(g) {
        var i = g.o.reagenser.map(function (r, j) { return g.gjort.indexOf(r) < 0 ? j + 1 : 0; }).filter(Boolean);
        g.boble = g.id === "let" && i.length ? i[0] : 0;
    }

    /* Middel og Svaer: eleven siger, hvilket salt det er */
    function doem(y) {
        var g = G(), m = modstrid(g, y), t = U.tilbage(g.o.liste, g.o.x, g.gjort);
        if (m) {
            g.besked = { kl: "skidt", t: begrund(y, m) + (m === "farve" ? "" : " " + maerke(m) + ".") };
            g.brugtFejl = true;
        } else if (t.length > 1) {
            var andet = t.filter(function (k) { return k !== y; });
            g.besked = { kl: "peger", t: salt(y).formel + " passer med dine forsøg, men det gør " + salt(andet[0]).formel + " også. Lav et forsøg, der kan skille dem ad." };
        } else { klaret(false); return; }
        visKort();
    }
    /* Let til sidst og Middel: eleven vaelger selv, hvilket salt X er */
    function gaetSvar() {
        var g = G(), y = Object.keys(g.valgt).filter(function (k) { return g.valgt[k]; })[0];
        if (!g.gaet) return;
        if (!y) { g.besked = { kl: "peger", t: "Klik på det salt, der er i flaske X, og tryk så Indsend svar." }; visKort(); return; }
        g.valgt = {}; g.fejl = null;
        doem(y);
        if (!g.faerdig && g.besked.kl === "skidt") { g.fejl = [y]; visKort(); }
    }
    function svaerSvar() {
        var g = G(), r = Fo.laes(g.felt), i;
        if (r.tom) { g.besked = { kl: "peger", t: "Skriv formlen for saltet i feltet, og tryk så Indsend svar." }; visKort(); fokus(); return; }
        for (i = 0; i < D.KAT_ORDEN.length; i++) for (var j = 0; j < D.AN_ORDEN.length; j++) {
            var P = D.salt(D.KAT_ORDEN[i], D.AN_ORDEN[j]);
            if (r.krop === P.ascii && r.ladning === null) {
                var kode = D.opl(P.kat.id, P.an.id);
                if (kode === "L" && P.noegle !== "NH4-CO3") { doem(P.noegle); fokus(); return; }
                g.besked = { kl: "skidt", t: kode === "T" ? P.formel + " er tungtopløseligt, så det kan ikke være opløst i flaske X." : (kode === "L" ? P.formel + " lugter kraftigt af ammoniak. Det gør flaske X ikke." : P.formel + " findes ikke. Der står ÷ i fældningstabellen.") };
                visKort(); fokus(); return;
            }
        }
        var fejl = null;
        D.KAT_ORDEN.forEach(function (k) { D.AN_ORDEN.forEach(function (a) { if (!fejl && D.opl(k, a) === "L") fejl = D.formelKatalog(D.salt(k, a))[r.krop]; }); });
        g.besked = { kl: "skidt", t: r.ladning !== null ? "Et salt er neutralt, så ladningerne skrives ikke i formlen." : (fejl || "Formlen skal bestå af én positiv og én negativ ion fra fældningstabellen.") };
        visKort(); fokus();
    }
    function klaret(vist) {
        var g = G(), X = salt(g.o.x);
        g.faerdig = true; g.vist = vist; g.spoerg = null; g.besked = null; g.boble = 0;
        g.o.liste.forEach(function (k) { if (k !== g.o.x) g.streget[k] = true; });
        if (!vist) { S.loest[g.id]++; gem(); }
        g.slut = "Flaske X indeholder " + X.navn + ", " + X.formel + ".";
        /* Etiketten faar formlen, og er saltet fundet, bliver det fejret */
        g.gaet = false; g.valgt = {}; g.fejl = null;
        g.bord.flasker[0].tekst = X.formel;
        if (!vist) { g.bord.flasker[0].hop = g.bord.t; g.bord.fyr(3); }
        visAlt();
    }

    /* Hint: det bedste naeste forsoeg, eller et salt, der ikke passer. Tredje gang vises svaret */
    function hint() {
        var g = G(), t;
        if (g.faerdig) return;
        if (g.id === "let" && g.gaet) {
            if (g.hint >= 1) { klaret(true); return; }
            g.besked = { kl: "hint", t: "Tre af saltene er streget ud, fordi de ikke passer med dine forsøg." };
            g.hint++; visKort(); return;
        }
        if (g.id === "let" && g.spoerg) {
            if (g.hint >= 1) {
                var ikke = rest(g).filter(function (y) { return !U.passer(y, g.o.x, g.spoerg.f); });
                g.valgt = {}; if (ikke.length) ikke.forEach(function (k) { g.valgt[k] = true; }); else g.valgt.alle = true;
                g.besked = { kl: "hint", t: "Svaret er markeret. Tryk Indsend svar." };
            } else {
                var R = salt(g.spoerg.f);
                g.besked = { kl: "hint", t: R.formel + " indeholder " + ion(R.kat) + " og " + ion(R.an) + ". Slå " + ion(R.kat) + " op med saltets negative ion og " + ion(R.an) + " med saltets positive ion." };
            }
            g.hint++; visKort(); return;
        }
        if (g.hint >= 2) { klaret(true); return; }
        var kan = g.o.reagenser.concat(g.o.flamme ? ["flamme"] : []).filter(function (f) { return g.gjort.indexOf(f) < 0; });
        t = U.tilbage(g.o.liste, g.o.x, g.gjort);
        if (t.length > 1) {
            var bedst = kan.map(function (f) { return { f: f, n: U.tilbage(g.o.liste, g.o.x, g.gjort.concat([f])).length }; }).sort(function (a, b) { return a.n - b.n; })[0];
            g.besked = { kl: "hint", t: bedst.f === "flamme" ? "Prøv flammeprøven. Metallet i saltet farver flammen." : "Prøv " + salt(bedst.f).navn + ", " + salt(bedst.f).formel + ". Den opløsning skiller flest af de salte ad, der er tilbage." };
        } else {
            var y = rest(g).filter(function (k) { return k !== g.o.x && modstrid(g, k); });
            /* Et salt, der ligner: samme positive eller negative ion som svaret */
            var X = salt(g.o.x), naer = y.filter(function (k) { return salt(k).kat === X.kat || salt(k).an === X.an; });
            var v = NK.tilfaeldig(naer.length ? naer : y);
            g.besked = { kl: "hint", t: "Dine forsøg er nok til at finde saltet." + (v ? " Det er ikke " + salt(v).formel + ": " + begrund(v, modstrid(g, v)) : " Der er kun ét salt tilbage.") };
        }
        g.hint++;
        visKort();
    }

    /* ----- Kemi-OL --------------------------------------------------------------- */
    /* fase: start, spil, slut. glas: { i, j, syre, nh3, varm, kold } med flaskernes numre */
    function nytOL(tid_) {
        var g = { id: "ol", fase: tid_ === null ? "start" : "spil", paaTid: !!tid_, bord: new Bord(), gjort: [], svar: [], ude: {}, besked: null, straf: 0, hint: 0, start: Date.now(), brugt: 0, celle: null };
        g.kat = S.kat;
        var par = U.OL_PAR.filter(function (p) { return !g.kat || (p.indexOf("flamme") >= 0) === (g.kat === "med"); });
        g.o = U.lavOL(NK.tilfaeldig(par));
        var b = g.bord, o = g.o;
        b.FH = 208;
        b.fri = true; b.fart = 1.7;
        g.glas = null;
        b.flasker = o.flasker.map(function (k, i) { return { id: i, tekst: String(i + 1), stor: true, x: 0, farve: D.OPL_FARVE[salt(k).kat.id] }; });
        b.glas = [{ x: 0, y: 0, b: 72, h: 228, fyld: 0, fyldMaal: 0, vis: null, alfa: 1 }];
        o.hj.forEach(function (h) {
            if (h === "syre" || h === "nh3") b.ting.push({ id: h, slags: "flaske", h: 178, navn: U.HJAELP_NAVN[h], flaske: { id: h, tekst: h === "syre" ? "HNO₃" : "NH₃" } });
            if (h === "varme") b.ting.push({ id: h, slags: "varme", b: 172, navn: U.HJAELP_NAVN[h] });
            if (h === "ph") b.ting.push({ id: h, slags: "ph", b: 128, navn: U.HJAELP_NAVN[h] });
            if (h === "flamme") b.ting.push({ id: h, slags: "flamme", h: 138, navn: U.HJAELP_NAVN[h] });
        });
        var BR = { flaske: 124, varme: 180, ph: 140, flamme: 124 };
        b.minB = 6 * 74 + 170 + b.ting.reduce(function (s, T) { return s + BR[T.slags]; }, 0) + 20;
        b.laeg = function (b) {
            var sb = 74, tb = b.ting.reduce(function (s, T) { return s + BR[T.slags]; }, 0), bred = 6 * sb + 170 + tb;
            var luft = Math.max(0, Math.min(70, (b.W - bred - 20) / 3)), x = Math.max(6, (b.W - bred - 2 * luft) / 2);
            b.flasker.forEach(function (f, i) { f.x = x + sb * (i + 0.5); });
            var gx = x + 6 * sb + luft + 78, tx = x + 6 * sb + 2 * luft + 170, bad = null;
            b.ting.forEach(function (T) {
                T.x = tx + BR[T.slags] / 2 - (T.slags === "flamme" ? 8 : 0); tx += BR[T.slags];
                if (T.slags === "varme") bad = T;
            });
            var gl = b.glas[0], iBad = bad && g.glas && g.glas.varm;
            gl.hjem = gx; gl.y = b.bord - 4 - gl.h;
            gl.maalX = iBad ? bad.x : gx; gl.maalLoeft = iBad ? 74 : 0;
            if (!gl.sat) { gl.x = gx; gl.sat = true; }
            b.gx = gx;
        };
        b.efter = function (c, b) { tegnOL(c, b, g); };
        return g;
    }
    function nr(i) { return "flaske " + (i + 1); }
    function glasSe(g, x) {
        x = x || g.glas;
        return U.se({ a: salt(g.o.flasker[x.i]), b: x.j === undefined ? null : salt(g.o.flasker[x.j]), syre: x.syre, nh3: x.nh3, varm: x.varm, kold: x.kold });
    }
    function glasNavn(x) {
        var t = String(x.i + 1) + (x.j === undefined ? "" : " + " + (x.j + 1));
        if (x.syre) t += " + HNO₃";
        if (x.nh3) t += " + NH₃";
        if (x.varm) t += ", varm";
        if (x.kold) t += ", kølet af";
        return t;
    }
    function tegnOL(c, b, g) {
        var gl = b.glas[0], x = g.glas, y = b.bord + 24;
        if (!x) {
            if (g.fase === "spil") b.tekst(c, "Tomt glas", gl.x, y, 14, "#c8ced6", 600);
            return;
        }
        if (b.papir) {
            /* Papiret haenger i glassets munding */
            var ph = b.papir.ph, f = PHFARVE[ph], px = gl.x - 2, py = gl.y - 36;
            c.save();
            c.translate(px, py); c.rotate(0.1);
            c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
            c.fillStyle = "#ecd36a"; c.fillRect(0, 0, 17, 40);
            c.shadowColor = "transparent";
            c.fillStyle = f; c.globalAlpha = NK.blod((b.papir.t - 0.05) / 0.25); c.fillRect(0, 26, 17, 46);
            c.restore();
            if (b.papir.t > 0.3) b.tekst(c, "pH " + ph, gl.x + gl.b * 0.5 + 12, gl.y + 26, 17, "#f2f3f5", 700, "left");
        }
        b.tekst(c, glasNavn(x), gl.hjem, y, 15, "#f2c53d", 600);
        if (b.haeld || b.koe.length) return;
        var t = x.j === undefined && !x.syre && !x.nh3 ? U.ord(glasSe(g)).replace("intet bundfald, ", "") : U.ord(glasSe(g));
        if (x.j === undefined && !x.syre && !x.nh3 && t === "intet bundfald") t = "farveløs væske";
        b.linjer(c, t, 165, 14, 500).forEach(function (l, i) { b.tekst(c, l, gl.hjem, y + 19 + i * 17, 14, "#f2f3f5", 500); });
    }
    var PHFARVE = { 2: "#e0402e", 3: "#ea6a2c", 4: "#f0922f", 5: "#f1b63a", 6: "#dcc84a", 7: "#8fb84a", 11: "#2f6db0", 12: "#33489c", 13: "#3b2f7c" };

    function samme(a, b) { return ["i", "j", "syre", "nh3", "varm", "kold", "ph", "flamme"].every(function (n) { return (a[n] || 0) === (b[n] || 0) || (a[n] === undefined && b[n] === undefined); }); }
    /* Skriver forsoeget i skemaet. i er altid mindre end j */
    function noter(g, x) {
        var y = {};
        Object.keys(x).forEach(function (n) { if (x[n] !== undefined && x[n] !== null && x[n] !== false) y[n] = x[n]; });
        if (y.j !== undefined && y.j < y.i) { var h = y.i; y.i = y.j; y.j = h; }
        if (!g.gjort.some(function (z) { return samme(z, y); })) g.gjort.push(y);
        g.celle = y.j === undefined ? [y.i, y.i] : [y.i, y.j];
    }
    function toem(g) {
        var gl = g.bord.glas[0];
        g.glas = null; g.bord.papir = null; g.bord.flamme = null;
        gl.fyld = 0; gl.fyldMaal = 0; gl.vis = null; gl.sat = false; gl.loeft = 0;
    }
    /* Et glas faar hoejst to flasker. Et klik paa en tredje, eller paa en af de to igen, begynder paa et nyt glas */
    function olFlaske(i) {
        var g = G(), b = g.bord, gl = b.glas[0], fl = b.flasker[i], x = g.glas;
        if (g.fase !== "spil") return false;
        b.skynd(); x = g.glas;
        g.besked = null; lukMenu();
        if (x && (x.syre || x.nh3 || x.varm || x.kold || b.papir || b.flamme || x.j !== undefined)) { toem(g); x = null; }
        if (x && x.j === undefined && x.i === i) { g.besked = { kl: "peger", t: "Glasset har allerede flaske " + (i + 1) + ". Klik på en anden flaske for at blande dem." }; visKort(); return false; }
        if (!x) {
            b.dryp(fl, gl, function () {
                g.glas = { i: i }; gl.vis = new NK.Glasindhold(); gl.vis.saet(glasSe(g), true); gl.fyldMaal = 0.34; noterVis(g);
            });
            visAlt();
            return true;
        }
        b.dryp(fl, gl, function () { x.j = i; gl.fyldMaal = 0.56; gl.vis.saet(glasSe(g)); noter(g, x); noterVis(g); });
        visAlt();
        return true;
    }
    /* Et klik i skemaet: blandingen staar i glasset med det samme, og bundfaldet falder. Med h bliver
       hjaelpemidlet brugt paa flasken alene, saa proeven kun koster ét klik. */
    function olVis(i, j, h) {
        var g = G(), b = g.bord, gl = b.glas[0];
        if (g.fase !== "spil") return false;
        b.skynd(); toem(g); lukMenu();
        g.besked = null;
        g.glas = { i: i };
        gl.vis = new NK.Glasindhold(); gl.vis.saet(glasSe(g), true);
        gl.fyld = gl.fyldMaal = 0.34;
        if (j !== undefined && j !== i) { g.glas.j = j; gl.vis.saet(glasSe(g)); gl.fyld = gl.fyldMaal = 0.56; }
        g.celle = [i, j === undefined ? i : j];
        if (h) return olTing(h);
        visAlt();
        return true;
    }
    /* Skemaet og kortet opdateres, naar draaberne har ramt */
    function noterVis() { if (S.aktiv && S.niveau === "ol") visAlt(); }
    function olTing(id) {
        var g = G(), b = g.bord, gl = b.glas[0], x = g.glas;
        if (g.fase !== "spil") return false;
        b.skynd(); x = g.glas;
        g.besked = null; lukMenu();
        if (!x) { g.besked = { kl: "peger", t: "Glasset er tomt. Klik først på en af flaskerne." }; visKort(); return false; }
        if (id === "ph" || id === "flamme") {
            if (x.j !== undefined || x.syre || x.nh3) { g.besked = { kl: "peger", t: (id === "ph" ? "pH-papiret" : "Flammeprøven") + " bruges på én opløsning ad gangen. Tøm glasset, og klik på en flaske." }; visKort(); return false; }
            var X = salt(g.o.flasker[x.i]);
            if (id === "ph") { b.papir = { t: 0, ph: U.pH(X) }; noter(g, { i: x.i, ph: true }); }
            else { b.flamme = { t: 0, fil: U.flamme(X).fil }; noter(g, { i: x.i, flamme: true }); }
            visAlt();
            return true;
        }
        if (id === "varme") {
            if (x.syre || x.nh3) { g.besked = { kl: "peger", t: "Der er allerede tilsat " + (x.syre ? "syre" : "ammoniakvand") + ". Lav et nyt glas til vandbadet." }; visKort(); return false; }
            if (!x.varm) { x.varm = true; x.kold = false; gl.fyldMaal = Math.max(gl.fyldMaal, 0.72); }
            else { x.varm = false; x.kold = true; }
            gl.vis.saet(glasSe(g));
            if (x.j !== undefined) noter(g, x);
            visAlt();
            return true;
        }
        if (x[id]) return false;
        if (x.syre || x.nh3 || x.varm || x.kold) { g.besked = { kl: "peger", t: "Lav et nyt glas først. Hvert glas får kun ét hjælpemiddel." }; visKort(); return false; }
        var T = b.ting.filter(function (t) { return t.id === id; })[0];
        b.dryp(T.flaske, gl, function () { x[id] = true; gl.fyldMaal = Math.min(0.92, gl.fyldMaal + 0.16); gl.vis.saet(glasSe(g)); noter(g, x); noterVis(g); });
        visAlt();
        return true;
    }
    function olTid(g) { return (g.fase === "spil" ? (Date.now() - g.start) / 1000 : g.brugt); }
    function olPoint(g) { return Math.max(OL_MINDST, OL_POINT - Math.floor(olTid(g)) - g.straf); }
    /* Kategorien vaelges paa startkortet. Bordet skifter hjaelpemidler med det samme */
    function olKat(kat) { S.kat = kat; S.spil.ol = nytOL(null); lukMenu(); visAlt(); }
    function olStart(paaTid) {
        if (!S.kat) { G().besked = { kl: "peger", t: "Vælg først med eller uden flammeprøve." }; visKort(); return; }
        var g = S.spil.ol = nytOL(paaTid), n = g.o.flasker.length;
        /* Skemaet er udfyldt fra start (Niels 23. dec. 2026: "det er mere en grubler, end det handler om at være
           hurtigt med kliks"). Kun de 15 blandinger: med flamme og pH paa forhaand ville de fleste opgaver vaere loest. */
        for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) noter(g, { i: i, j: j });
        g.celle = null;
        lukMenu();
        visAlt();
    }
    function olAflever() {
        var g = G(), n = g.o.flasker.length;
        lukMenu();
        for (var i = 0; i < n; i++) if (!g.svar[i]) { g.besked = { kl: "peger", t: "Giv alle seks flasker et salt, før du afleverer. Klik på feltet under flasken." }; visKort(); return; }
        var ok = g.o.flasker.filter(function (k, j) { return g.svar[j] === k; }).length;
        if (ok < n) {
            g.afleveret = (g.afleveret || 0) + 1;
            if (g.paaTid) g.straf += OL_STRAF;
            g.besked = { kl: "skidt", t: ok + " af 6 flasker er rigtige." + (g.paaTid ? " Afleveringen koster " + OL_STRAF + " point." : "") };
            visKort();
            return;
        }
        olSlut(false);
    }
    function olSlut(opgivet) {
        var g = G();
        g.brugt = olTid(g); g.fase = "slut"; g.opgivet = opgivet; g.besked = null; g.nyRekord = false;
        lukMenu();
        g.o.flasker.forEach(function (k, i) { g.svar[i] = k; });
        g.point = opgivet || !g.paaTid ? 0 : olPoint(g);
        if (!opgivet) {
            S.loest.ol++;
            if (g.paaTid && g.point > S.rekord[g.kat]) { S.rekord[g.kat] = g.point; S.rekordTid[g.kat] = Math.round(g.brugt); g.nyRekord = true; }
            gem();
        }
        if (g.point > 0) sendPoint(g);
        if (!opgivet) g.bord.fyr();
        visAlt();
    }
    /* Hint uden tid: foerst en flaske, forsoegene allerede kan afgoere, ellers det bedste naeste forsoeg */
    function olHint() {
        var g = G(), o = g.o, m = U.muligeNu(o.flasker, o.liste, g.gjort, 4000), i;
        if (g.hintFlaske !== undefined && g.hintFlaske !== null && g.svar[g.hintFlaske] !== o.flasker[g.hintFlaske]) {
            i = g.hintFlaske; g.hintFlaske = null; g.svar[i] = o.flasker[i];
            o.flasker.forEach(function (k, j) { if (j !== i && g.svar[j] === o.flasker[i]) g.svar[j] = null; });
            g.besked = { kl: "hint", t: "Flaske " + (i + 1) + " er " + salt(o.flasker[i]).navn + ", " + salt(o.flasker[i]).formel + "." };
            visAlt(); return;
        }
        for (i = 0; i < o.flasker.length; i++) {
            if (g.svar[i] === o.flasker[i]) continue;
            if (m.every(function (l) { return l[i] === o.flasker[i]; })) {
                g.hintFlaske = i; g.celle = [i, i];
                g.besked = { kl: "hint", t: "Dine forsøg er nok til at finde salt nummer " + (i + 1) + ". Sammenlign rækken i skemaet med saltene på listen." };
                visAlt(); return;
            }
        }
        var bedst = null, n = o.flasker.length;
        function proev(t, tekst, vaegt) {
            var r = {};
            m.forEach(function (l) { var k = U.forsoegKode(t, l[t.i], t.j === undefined ? null : l[t.j]); r[k] = (r[k] || 0) + 1; });
            var stoerst = Math.max.apply(null, Object.keys(r).map(function (k) { return r[k]; })) * vaegt;
            if (Object.keys(r).length > 1 && (!bedst || stoerst < bedst.n)) bedst = { n: stoerst, t: tekst };
        }
        for (i = 0; i < n; i++) {
            if (o.hj.indexOf("ph") >= 0) proev({ i: i, ph: true }, "Brug pH-papiret på flaske " + (i + 1) + ".", 1);
            if (o.hj.indexOf("flamme") >= 0) proev({ i: i, flamme: true }, "Brug flammeprøven på flaske " + (i + 1) + ".", 1);
            if (o.hj.indexOf("syre") >= 0) proev({ i: i, syre: true }, "Kom flaske " + (i + 1) + " i et nyt glas, og tilsæt salpetersyre.", 1.1);
            if (o.hj.indexOf("nh3") >= 0) proev({ i: i, nh3: true }, "Kom flaske " + (i + 1) + " i et nyt glas, og tilsæt ammoniakvand.", 1.1);
            for (var j = i + 1; j < n; j++) {
                var p = (i + 1) + " og " + (j + 1);
                proev({ i: i, j: j }, "Bland flaske " + p + ".", 1);
                if (o.hj.indexOf("syre") >= 0) proev({ i: i, j: j, syre: true }, "Bland flaske " + p + ", og tilsæt salpetersyre.", 1.2);
                if (o.hj.indexOf("nh3") >= 0) proev({ i: i, j: j, nh3: true }, "Bland flaske " + p + ", og tilsæt ammoniakvand.", 1.2);
                if (o.hj.indexOf("varme") >= 0) proev({ i: i, j: j, varm: true }, "Bland flaske " + p + ", og sæt glasset i vandbadet.", 1.2);
            }
        }
        g.besked = { kl: "hint", t: bedst ? bedst.t + " Det forsøg skiller flest muligheder ad." : "Dine forsøg er nok. Sammenlign skemaet med listen." };
        visKort();
    }

    /* ----- Highscoren paa nettet (vises foerst, naar scriptet kender listen) ------ */
    function kan() { return !!window.fetch && !NK.ingenNet && !/[?&]ingenNet\b/.test(window.location.search); }
    function hentListe() {
        if (!kan()) return;
        Object.keys(KAT).forEach(function (kat) {
            window.fetch(ADRESSE + "?spil=" + KAT[kat].liste).then(function (r) { return r.json(); }).then(function (d) {
                if (d && !d.fejl && d.alle) { S.liste[kat] = { uge: d.uge || [], alle: d.alle || [] }; if (S.aktiv && S.niveau === "ol" && G().fase !== "spil" && !G().venterNavn) visAlt(); }
            }).catch(function () { /* ingen forbindelse */ });
        });
    }
    function paaListen(kat, p) {
        var l = S.liste[kat];
        return !!l && p > 0 && [l.uge, l.alle].some(function (r) { return r.length < 10 || p > Math.min.apply(null, r.slice(0, 10).map(function (x) { return Number(x.point) || 0; })); });
    }
    function sendPoint(g) { g.venterNavn = paaListen(g.kat, g.point); }
    function sendNavn() {
        var g = G(), f = NK.el("uk-navn"), n = String(f ? f.value : "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 20);
        if (!g.venterNavn) return;
        g.venterNavn = false;
        if (NK.Highscore && NK.Highscore.navn) NK.Highscore.navn(n);
        window.fetch(ADRESSE, { method: "POST", keepalive: true, body: JSON.stringify({ spil: KAT[g.kat].liste, navn: n || "Anonym", point: g.point, niveau: 6, sekunder: Math.floor(g.brugt) }) })
            .then(function (r) { return r.json(); }).then(function (d) { if (d && d.alle) { S.liste[g.kat] = { uge: d.uge || [], alle: d.alle }; } visAlt(); }).catch(function () { visAlt(); });
        visAlt();
    }

    /* ================================================================== */
    /* KORTET OG PANELET                                                   */
    /* ================================================================== */
    function spm(chip, ind, s) {
        return '<p class="sk-tekst"><span class="sk-chip">' + chip + "</span>" + (ind ? '<span class="uk-ind">' + ind + "</span> " : "") + '<span class="sk-spm sk-linje">' + s + "</span></p>";
    }
    function bund(b, knapper) {
        var kl = b ? { god: "god bliv", skidt: "skidt", hint: "hint", peger: "peger" }[b.kl] : "tom";
        return '<div class="sk-bund ' + kl + '"><p class="st-tekst">' + (b ? b.t : "") + "</p>" + knapper + "</div>";
    }
    function k(navn, h, kl, slukket) { return '<button type="button" class="knap ' + (kl || "") + '" data-uk="' + h + '"' + (slukket ? " disabled" : "") + ">" + navn + "</button>"; }
    function chips(g, liste, klar) {
        return '<div class="sk-svar chips uk-chips">' + liste.map(function (y) {
            var strg = g.streget[y], v = g.valgt[y], f = g.fejl && g.fejl.indexOf(y) >= 0;
            return '<button type="button" class="sk-knap' + (strg ? " uk-streg" : "") + (v ? " valgt" : "") + (f ? " forkert" : "") + (g.faerdig && !strg ? (g.vist ? " svar-vist" : " rigtig") : "") + '" data-salt="' + y + '"' + (klar ? "" : " disabled") + ">" + salt(y).formel + (g.id === "let" ? "<small>" + ion(salt(y).kat) + " og " + ion(salt(y).an) + "</small>" : "") + "</button>";
        }).join("") + (g.spoerg && !g.spoerg.vent ? '<button type="button" class="sk-knap uk-alle' + (g.valgt.alle ? " valgt" : "") + (g.fejl && g.fejl.indexOf("alle") >= 0 ? " forkert" : "") + '" data-salt="alle">Alle passer</button>' : "") + "</div>";
    }
    function valgtEt(g) { return Object.keys(g.valgt).some(function (x) { return g.valgt[x]; }); }
    function kortHTML() {
        var g = G(), h = "";
        if (g.id === "ol") return olKort(g);
        var navn = NIVEAUER.filter(function (n) { return n.id === g.id; })[0].navn;
        if (g.faerdig) {
            h = spm(navn, "", g.vist ? "Svaret er vist" : "Hvilket salt er der i flaske X?");
            if (g.id !== "svaer") h += chips(g, g.o.liste, false);
            return h + '<div class="sk-bund bliv ' + (g.vist ? "svar" : "god") + '"><p class="st-tekst">' + (g.vist ? "" : '<span class="b-maerke">Rigtigt</span> ') + g.slut + '</p><button type="button" class="sk-videre" data-uk="nyt">Nyt ukendt salt →</button></div>';
        }
        var hj = k(g.id === "let" && g.spoerg ? (g.hint ? "Vis svaret" : "Giv et hint") : (g.hint >= 2 ? "Vis svaret" : (g.hint ? "Næste hint" : "Giv et hint")), "hint", "hjaelp");
        if (g.id === "let") {
            if (g.spoerg && !g.spoerg.vent) {
                h = spm("Forsøg " + g.gjort.length, "X og " + salt(g.spoerg.f).navn + " gav " + udsagn(g.spoerg.f) + ".", "Hvilke af saltene passer ikke med forsøget?");
                return h + chips(g, rest(g), true) + bund(g.besked, hj + k("Indsend svar", "send", "indsend" + (Object.keys(g.valgt).some(function (x) { return g.valgt[x]; }) ? "" : " ikke-klar")));
            }
            if (g.gaet) {
                h = spm(navn, "Dine forsøg er nok til at afgøre det.", "Hvilket salt er der i flaske X?");
                return h + chips(g, g.o.liste, true) + bund(g.besked, k(g.hint ? "Vis svaret" : "Giv et hint", "hint", "hjaelp") + k("Indsend svar", "send", "indsend" + (valgtEt(g) ? "" : " ikke-klar")));
            }
            h = spm(navn, g.gjort.length ? "" : "Flaske X indeholder et af de fire salte.", g.spoerg ? "Se, hvad der sker i glasset." : (g.gjort.length ? "Klik på en ny dråbeflaske, og dryp den i X." : "Klik på en dråbeflaske, og dryp den i X."));
            return h + chips(g, g.o.liste, false) + bund(g.besked, g.spoerg ? "" : hj);
        }
        if (g.id === "middel") {
            h = spm(navn, g.gaet ? "" : "Dryp de fem opløsninger i X. Du kan strege salte ud på listen undervejs.", "Hvilket salt er der i flaske X?");
            /* Svarene er der, men skjult, saa kortet har samme hoejde */
            if (!g.gaet) return h + chips(g, g.o.liste, false).replace("uk-chips", "uk-chips uk-skjult") + bund(g.besked, hj + k("Jeg er klar til at gætte", "gaet", "indsend"));
            return h + chips(g, g.o.liste, true) + bund(g.besked, k("Tilbage", "tilbage", "hjaelp") + k("Indsend svar", "send", "indsend" + (valgtEt(g) ? "" : " ikke-klar")));
        }
        h = spm(navn, "Dryp i glassene, og brug flammen. I fældningstabellen kan du klikke på en ion for at strege den ud.", "Skriv formlen for saltet i flaske X.");
        return h + '<div class="uk-feltraekke"><input type="text" id="uk-felt" class="uk-felt" value="' + NK.html(g.felt) + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Formlen for saltet i flaske X" placeholder="Skriv formlen her"></div>'
            + bund(g.besked, hj + k("Indsend svar", "send", "indsend"));
    }
    function olKort(g) {
        if (g.fase === "start") {
            return spm("Kemi-OL", "", "Hvilket salt er der i hver af de seks flasker?")
                + '<p class="uk-regler">Flaskerne er blandet med hinanden to og to, og et skema viser, hvad der skete. Listen har otte salte, så to af dem er ikke i flaskerne. Skemaet er ikke nok til at finde alle seks, så du får også brug for begge hjælpemidler på bordet.</p>'
                + '<div class="sk-svar chips uk-chips uk-kat">' + ["uden", "med"].map(function (x) { return '<button type="button" class="sk-knap' + (S.kat === x ? " valgt" : "") + '" data-kat="' + x + '" aria-pressed="' + (S.kat === x) + '">' + KAT[x].navn + "</button>"; }).join("") + "</div>"
                + bund(!S.kat ? g.besked || { kl: "peger", t: "Vælg med eller uden flammeprøve. De har hver sin highscore." } : { kl: "peger", t: (S.rekord[S.kat] ? "Din rekord er " + S.rekord[S.kat] + " point på " + tid(S.rekordTid[S.kat]) + ". " : "") + "Uret går i gang, når du ser skemaet. Du har " + OL_POINT + " point og mister ét for hvert sekund." }, k("Øv uden tid", "oev", "hjaelp" + (S.kat ? "" : " ikke-klar")) + k("Start og se udfyldt skema", "tid", "indsend" + (S.kat ? "" : " ikke-klar")));
        }
        var liste = '<div class="uk-olliste">' + g.o.liste.map(function (y) {
            var i = g.svar.indexOf(y);
            return '<span class="uk-olsalt' + (i >= 0 ? " brugt" : "") + '"><b>' + salt(y).formel + "</b>" + (i >= 0 ? "<i>" + (i + 1) + "</i>" : "") + "</span>";
        }).join("") + "</div>";
        if (g.fase === "slut") {
            var h = spm("Kemi-OL " + KAT[g.kat].navn.toLowerCase(), "", g.opgivet ? "Løsningen står under flaskerne" : "Alle seks flasker er rigtige") + liste;
            if (g.venterNavn) return h + '<div class="sk-bund bliv god"><p class="st-tekst"><span class="b-maerke">' + g.point + ' point</span> Du er på top 10. Navn til listen <input type="text" id="uk-navn" maxlength="20" placeholder="Anonym" value="' + NK.html(NK.Highscore && NK.Highscore.navn ? NK.Highscore.navn() : "") + '"></p><button type="button" class="sk-videre" data-uk="navn">Sæt mit navn på listen</button></div>';
            var t = g.opgivet ? "Se på reaktionerne i panelet, før du prøver igen." : (g.paaTid ? '<span class="b-maerke">' + g.point + " point</span> på " + tid(g.brugt) + (g.nyRekord ? ". Ny rekord!" : ". Din rekord er " + S.rekord[g.kat] + " point.") : '<span class="b-maerke">Rigtigt</span> Du fandt alle seks salte.');
            return h + '<div class="sk-bund bliv ' + (g.opgivet ? "svar" : "god") + '"><p class="st-tekst">' + t + "</p>" + k("Skift kategori", "kat", "hjaelp") + k("Øv uden tid", "oev", "hjaelp") + '<button type="button" class="sk-videre" data-uk="tid">' + (g.paaTid ? "Prøv igen på tid" : "Spil på tid") + "</button></div>";
        }
        var klar = g.o.flasker.every(function (x, i) { return g.svar[i]; });
        return spm(g.paaTid ? '<span id="uk-ur">' + tid(olTid(g)) + "</span>" : "Uden tid", g.glas ? "" : "Klik på et felt i skemaet for at se blandingen i glasset.", "Hvilket salt er der i hver af de seks flasker?") + liste
            + bund(g.besked, (g.glas ? k("Tøm glasset", "toem", "hjaelp") : "") + (g.paaTid ? "" : k("Giv et hint", "hint", "hjaelp")) + k("Giv op", "giv-op", "hjaelp") + k("Aflever", "aflever", "indsend" + (klar ? "" : " ikke-klar")));
    }
    function visKort() {
        if (!S.aktiv) return;
        var kort = NK.el("uk-kort"), g = G();
        kort.innerHTML = kortHTML();
        
        kort.classList.toggle("loest", !!(g.faerdig || g.fase === "slut") && !g.vist && !g.opgivet);
        kort.classList.toggle("svar", !!(g.vist || g.opgivet));
        /* Kortet bliver aldrig lavere i samme opgave, saa bordet ikke hopper */
        kort.style.minHeight = "";
        if (g.bredde !== kort.offsetWidth) { g.bredde = kort.offsetWidth; g.hoejde = 0; }
        g.hoejde = Math.max(g.hoejde || 0, kort.offsetHeight);
        kort.style.minHeight = g.hoejde + "px";
    }
    function fokus() { var f = NK.el("uk-felt"); if (f) { try { f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); } catch (e) { /* aeldre browsere */ } } }

    /* ----- Panelet ------------------------------------------------------------- */
    function panelHTML() {
        var g = G(), h = "";
        if (g.id === "ol") return olPanel(g);
        if (g.id === "svaer") {
            h = '<div class="kort"><h2>Flammefarver</h2><ul class="uk-flammer">' + ["Na", "K", "Ca", "Ba", "Cu"].map(function (i) {
                return '<li><i class="fl-' + U.FLAMME[i].fil + '"></i>' + ion(D.ion(i)) + " <span>" + U.FLAMME[i].ord + "</span></li>";
            }).join("") + "</ul></div>";
            return h;
        }
        /* Let: saltene staar kun paa kortet */
        if (g.id === "let") return "";
        h = '<div class="kort"><h2>Mulige salte <span class="taeller">klik for at strege ud</span></h2><ul class="uk-liste">' + g.o.liste.map(function (y) {
            var s = salt(y);
            return '<li data-streg="' + y + '" class="' + (g.streget[y] ? "streg" : "") + '"><b>' + s.formel + "</b><span>" + s.navn + "</span>" + NK.ionChip(s.kat) + NK.ionChip(s.an) + "</li>";
        }).join("") + "</ul></div>";
        return h;
    }
    function celleHTML(g, i, j) {
        if (i === j) return '<td class="uk-diag"></td>';
        var a = Math.min(i, j), b = Math.max(i, j), l = g.gjort.filter(function (x) { return x.i === a && x.j === b; }), m = g.celle && g.celle[0] === a && g.celle[1] === b;
        if (!l.length) return '<td data-celle="' + a + "-" + b + '" class="uk-tom' + (m ? " valgt" : "") + '"></td>';
        var o = glasSe(g, { i: a, j: b }), farve = o.bund.length ? o.bund.filter(function (x) { return x.ord === o.farveOrd; })[0].farve : null;
        var ekstra = l.some(function (x) { return x.syre || x.nh3 || x.varm || x.kold; });
        var ind = farve ? '<i style="background:rgb(' + farve.join(",") + ')"></i>' : "";
        if (o.iod) ind += '<i style="background:rgb(150,78,16)" class="v"></i>';
        if (o.gas) ind += '<em title="bobler">◦◦</em>';
        if (o.lugt) ind += '<em title="lugt af ammoniak">NH₃</em>';
        return '<td data-celle="' + a + "-" + b + '" class="' + (m ? "valgt" : "") + '" title="' + (a + 1) + " + " + (b + 1) + ": " + U.ord(o) + '">' + (ind || "–") + (ekstra ? "<sup>+</sup>" : "") + "</td>";
    }
    function enkeltHTML(g, i, h) {
        var x = g.gjort.filter(function (z) { return z.i === i && z.j === undefined && (h === "ph" ? z.ph : (h === "flamme" ? z.flamme : z[h])); })[0];
        if (h === "varme") return "";
        var enk = ' data-enk="' + i + "-" + h + '"';
        if (!x) return '<td class="uk-tom"' + enk + ' title="' + { ph: "Mål pH i flaske ", flamme: "Hold flaske ", syre: "Tilsæt salpetersyre til flaske ", nh3: "Tilsæt ammoniakvand til flaske " }[h] + (i + 1) + (h === "flamme" ? " ind i flammen" : "") + '">?</td>';
        var S_ = salt(g.o.flasker[i]);
        if (h === "ph") return "<td" + enk + '><b style="background:' + PHFARVE[U.pH(S_)] + '">' + U.pH(S_) + "</b></td>";
        if (h === "flamme") { var f = U.flamme(S_); return "<td" + enk + ' title="' + f.ord + '">' + (f.fil ? '<i class="fl-' + f.fil + '"></i>' : "–") + "</td>"; }
        var o = glasSe(g, x);
        return "<td" + enk + " title=\"" + U.ord(o) + '">' + (o.dyb ? '<i style="background:rgb(28,44,190)" class="v dyb"></i>' : (o.bund.length ? '<i style="background:rgb(' + o.bund[0].farve.join(",") + ')"></i>' : (o.gas ? "<em title=\"bobler\">◦◦</em>" : "–"))) + "</td>";
    }
    function celleTekst(g) {
        var c = g.celle;
        if (!c && g.fase === "slut") return "Klik på et felt for at se reaktionen på listen.";
        if (!c) return "Klik på et felt for at se blandingen i glasset." + (g.o.hj.some(function (h) { return h !== "varme"; }) ? " Klik på et spørgsmålstegn for at lave prøven." : "");
        var l = g.gjort.filter(function (x) { return c[0] === c[1] ? x.i === c[0] && x.j === undefined : x.i === c[0] && x.j === c[1]; });
        if (!l.length) return c[0] === c[1] ? "Flaske " + (c[0] + 1) + " er ikke undersøgt alene." : (c[0] + 1) + " og " + (c[1] + 1) + " er ikke blandet" + (g.fase === "slut" ? "." : " endnu.");
        return l.map(function (x) {
            var S_ = salt(g.o.flasker[x.i]);
            if (x.ph) return "<b>" + (x.i + 1) + "</b> har pH " + U.pH(S_);
            if (x.flamme) return "<b>" + (x.i + 1) + "</b> i flammen: " + U.flamme(S_).ord;
            return "<b>" + glasNavn(x) + "</b>: " + U.ord(glasSe(g, x));
        }).join(". ") + ".";
    }
    function top(l, navn) {
        return "<div><h3>" + navn + "</h3><ol>" + (l.length ? l.slice(0, 5).map(function (x) { return "<li><span>" + NK.html(x.navn) + "</span><b>" + (Math.floor(Number(x.point)) || 0) + "</b></li>"; }).join("") : "<li>Ingen endnu</li>") + "</ol></div>";
    }
    function olPanel(g) {
        if (g.fase === "start") {
            return '<div class="kort"><h2>Sådan gør du</h2><ol class="uk-saadan"><li>Se i skemaet, hvad der skete, da flaskerne blev blandet to og to.</li><li>Brug fældningstabellen til at finde ud af, hvilke salte der passer.</li><li>Klik på et felt i skemaet for at se blandingen i glasset. Du kan også blande flaskerne selv.</li><li>Brug de to hjælpemidler, når skemaet ikke er nok.</li><li>Vælg et salt under hver flaske, og tryk Aflever.</li></ol></div>'
                + (S.kat && S.liste[S.kat] ? '<div class="kort uk-top"><h2>Top 5 ' + KAT[S.kat].navn.toLowerCase() + "</h2><div>" + top(S.liste[S.kat].uge, "Denne uge") + top(S.liste[S.kat].alle, "Alle tider") + "</div></div>" : "");
        }
        var n = g.o.flasker.length, enk = g.o.hj.filter(function (h) { return h !== "varme"; }), h, i, j;
        h = "";
        /* Skemaet bliver staaende under reaktionerne, naar loesningen vises (Niels 22. dec. 2026) */
        if (g.fase === "slut") h = '<div class="kort uk-loesning"><h2>Reaktionerne i dine flasker</h2><ul>' + reaktioner(g).map(function (x) {
            var valgt = g.celle && g.celle[0] !== g.celle[1] && x.n.indexOf((g.celle[0] + 1) + " + " + (g.celle[1] + 1)) >= 0;
            return "<li" + (valgt ? ' class="valgt"' : "") + "><b>" + x.n.map(function (n) { return n.replace(/ /g, ""); }).join(", ") + "</b><span>" + x.t.replace(/(\d) (?=[A-Z])/g, "$1\u00a0") + "</span></li>"; }).join("") + "</ul></div>";
        h += '<div class="kort uk-skemakort"><h2>' + (g.fase === "slut" ? "Dit skema" : "Skemaet") + ' <button type="button" class="uk-saerlig" data-uk="ark">Særlige reaktioner</button></h2><table class="uk-skema"><thead><tr class="uk-over"><th></th><th colspan="' + n + '">Flaske blandet med flaske</th>' + (enk.length ? '<th colspan="' + enk.length + '">Prøv selv</th>' : "") + "</tr><tr><th></th>";
        for (i = 0; i < n; i++) h += "<th>" + (i + 1) + "</th>";
        enk.forEach(function (x) { h += '<th class="hj">' + { ph: "pH", flamme: "Flamme", syre: "HNO₃", nh3: "NH₃" }[x] + "</th>"; });
        h += "</tr></thead><tbody>";
        for (i = 0; i < n; i++) {
            h += '<tr><th data-celle="' + i + "-" + i + '">' + (i + 1) + "</th>";
            for (j = 0; j < n; j++) h += celleHTML(g, i, j);
            enk.forEach(function (x) { h += enkeltHTML(g, i, x); });
            h += "</tr>";
        }
        return h + '</tbody></table><p class="uk-tegn"><span><i></i> bundfald</span><span><b>–</b> intet bundfald</span>' + (/title="bobler"/.test(h) ? "<span><b>◦◦</b> bobler</span>" : "") + (/title="lugt af/.test(h) ? "<span><b>NH₃</b> lugt af ammoniak</span>" : "") + (/class="v"/.test(h) ? '<span><i class="brun"></i> brun væske</span>' : "") + (/<sup>/.test(h) ? '<span><b class="gul">+</b> du har tilsat mere</span>' : "") + '</p><p class="uk-celletekst">' + celleTekst(g) + "</p></div>";
    }
    /* Alle reaktioner mellem flaskerne; dem, faeldningstabellen ikke viser, staar foerst */
    function reaktioner(g) {
        var fl = g.o.flasker, ud = [], set = {};
        /* Giver flere par samme reaktion, staar alle parrene ved den */
        function laeg(n, t, v) {
            if (!set[t]) { set[t] = { n: [], t: t, v: v }; ud.push(set[t]); }
            /* Sker den med én flaske alene, er parrene overfloedige */
            if (!set[t].n.length || (set[t].n[0].length > 1 && set[t].n.indexOf(n) < 0)) set[t].n.push(n);
        }
        for (var i = 0; i < fl.length; i++) {
            if (g.o.hj.indexOf("syre") >= 0) glasSe(g, { i: i, syre: true }).nyt.forEach(function (t) { laeg(String(i + 1), t, 0); });
            if (g.o.hj.indexOf("nh3") >= 0) glasSe(g, { i: i, nh3: true }).nyt.forEach(function (t) { if (/Ag\(NH₃\)|Cu\(NH₃\)/.test(t)) laeg(String(i + 1), t, 0); });
        }
        for (i = 0; i < fl.length; i++) {
            for (var j = i + 1; j < fl.length; j++) {
                var a = { i: i, j: j }, n = (i + 1) + " + " + (j + 1), s = glasSe(g, a);
                s.skemaer.forEach(function (t) { laeg(n, t, /CO₂|Ag₂O|I₂\(aq\)|NH₃/.test(t) ? 1 : 2); });
                if (g.o.hj.indexOf("varme") >= 0) glasSe(g, { i: i, j: j, varm: true }).nyt.forEach(function (t) { laeg(n, t, 0); });
                if (g.o.hj.indexOf("nh3") >= 0) glasSe(g, { i: i, j: j, nh3: true }).nyt.forEach(function (t) { if (/Ag\(NH₃\)|Cu\(NH₃\)/.test(t)) laeg(n, t, 0); });
            }
        }
        return ud.sort(function (x, y) { return x.v - y.v; }).slice(0, 14);
    }

    /* ----- Felterne under flaskerne i Kemi-OL ------------------------------------- */
    function lukMenu() { var m = NK.el("uk-menu"); if (m) m.hidden = true; var g = S.spil.ol; if (g) g.menu = null; }
    /* Elevens egen udstregning pr. flaske. Spillet streger aldrig selv noget ud */
    function erUde(g, i, y) { return !!(g.ude[i] && g.ude[i][y]); }
    function mulige(g, i) { return g.o.liste.filter(function (y) { return !erUde(g, i, y); }); }
    function stregUd(y) {
        var g = G(), i = g.menu;
        if (i === null || i === undefined || g.fase !== "spil") return;
        g.ude[i] = g.ude[i] || {};
        g.ude[i][y] = !g.ude[i][y];
        if (g.ude[i][y] && g.svar[i] === y) g.svar[i] = null;
        g.besked = null;
        visAlt();
        g.menu = null; visMenu(i);
    }
    /* Er der hoejst to salte tilbage, staar de i feltet med spoergsmaalstegn, til eleven vaelger */
    function feltHTML(g, i) {
        var m = mulige(g, i);
        if (g.svar[i]) return salt(g.svar[i]).formel;
        return m.length && m.length < 3 ? m.map(function (y) { return "<span>" + salt(y).formel + "?</span>"; }).join("") : "?";
    }
    function visFelter() {
        var lag = NK.el("uk-lag"), g = G();
        if (g.id !== "ol" || g.fase === "start") { lag.innerHTML = ""; lukMenu(); return; }
        lag.innerHTML = g.o.flasker.map(function (x, i) {
            var v = g.svar[i], ind = feltHTML(g, i);
            return '<button type="button" class="uk-svar' + (v ? " sat" : (ind !== "?" ? " maaske" : "")) + (g.fase === "slut" ? " slut" : "") + '" data-flaske="' + i + '"' + (g.fase === "slut" ? " disabled" : "") + ' aria-label="Salt i flaske ' + (i + 1) + '">' + ind + "</button>";
        }).join("");
        placer();
    }
    function placer() {
        var g = G(), b = g.bord, l = NK.el("uk-lag").children;
        for (var i = 0; i < l.length; i++) {
            var f = b.flasker[i], sp = l[i].children, lgd = 4;
            (sp.length ? Array.prototype.slice.call(sp) : [l[i]]).forEach(function (e) { var t = e.textContent; lgd = Math.max(lgd, t.replace(/[₀-₉]/g, "").length + 0.6 * (t.match(/[₀-₉]/g) || []).length); });
            l[i].style.left = (f.x * b.k).toFixed(1) + "px";
            l[i].style.top = ((b.bord + 9) * b.k).toFixed(1) + "px";
            l[i].style.width = (70 * b.k).toFixed(1) + "px";
            /* En lang formel som Ca(NO₃)₂ faar mindre skrift, saa den kan vaere i feltet */
            l[i].style.fontSize = Math.min(NK.klamp(15 * b.k, 12, 22), 70 * b.k / (0.72 * lgd)).toFixed(1) + "px";
        }
    }
    function visMenu(i) {
        var g = G(), m = NK.el("uk-menu"), b = g.bord;
        if (g.menu === i) { lukMenu(); return; }
        g.menu = i;
        m.innerHTML = "<p>Flaske " + (i + 1) + "<small>Vælg et salt, eller streg ud med ✕</small></p>" + g.o.liste.map(function (y) {
            var hvor = g.svar.indexOf(y), ude = erUde(g, i, y);
            return '<div class="uk-valgmulighed' + (ude ? " ude" : "") + '"><button type="button" data-vaelg="' + y + '" class="' + (g.svar[i] === y ? "valgt" : (hvor >= 0 ? "brugt" : "")) + '"><b>' + salt(y).formel + "</b><span>" + salt(y).navn + (hvor >= 0 && hvor !== i ? " (flaske\u00a0" + (hvor + 1) + ")" : "") + '</span></button><button type="button" class="uk-x" data-ude="' + y + '" aria-pressed="' + ude + '" title="' + (ude ? "Tag saltet med igen" : "Streg saltet ud") + '" aria-label="' + (ude ? "Tag " + salt(y).navn + " med igen" : "Streg " + salt(y).navn + " ud") + '">' + (ude ? "↶" : "✕") + "</button></div>";
        }).join("") + (g.svar[i] ? '<button type="button" data-vaelg="">Fjern saltet</button>' : "");
        m.hidden = false;
        var W = NK.el("uk-omraade").clientWidth;
        m.style.left = NK.klamp(b.flasker[i].x * b.k + 40 * b.k, 8, W - m.offsetWidth - 8) + "px";
        m.style.bottom = "10px";
    }
    function vaelg(y) {
        var g = G(), i = g.menu;
        if (i === null || i === undefined) return;
        if (y) g.svar.forEach(function (v, j) { if (v === y) g.svar[j] = null; });
        g.svar[i] = y || null;
        if (y && g.ude[i]) g.ude[i][y] = false;
        lukMenu();
        g.besked = null;
        visAlt();
    }

    /* ----- Arket med de saerlige reaktioner --------------------------------------- */
    /* Et skema med en raekke pr. reaktion (Niels 22. dec. 2026). Det, man ser, kommer fra U.se, saa arket
       og glasset altid siger det samme */
    /* Farvekoden i teorien og paa arket: en prik i bundfaldets eller vaeskens farve foran ordene */
    var VAESKE = { "dybblå væske": [28, 44, 190], "brun væske": [150, 78, 16], "gyldne krystaller": [226, 176, 40], "hvide nåle": [244, 244, 242] };
    function prik(farve, slags) { return '<i class="uk-prik' + (slags ? " " + slags : "") + '" style="background:rgb(' + farve.join(",") + ')"></i>'; }
    function farvet(tekst, o) {
        if (o && o.bund.length) {
            var b = o.bund.filter(function (x) { return x.ord === o.farveOrd; })[0];
            tekst = tekst.replace(o.farveOrd + " bundfald", function (m) { return prik(b.farve) + m; });
        }
        for (var n in VAESKE) if (VAESKE.hasOwnProperty(n)) tekst = tekst.replace(n, function (m) { return prik(VAESKE[n], /væske/.test(n) ? "v" : "") + m; });
        return tekst;
    }
    /* Alle bundfald, der ikke er hvide, hentet fra de samme data som glassene */
    function teoriFarver() {
        var ud = [];
        ["Ag", "Pb", "Cu", "Fe2", "Fe3"].forEach(function (k) {
            var r = [];
            D.AN_ORDEN.forEach(function (a) {
                var x = U.SAERLIG[k + "-" + a], b = null;
                if (x && k === "Ag" && x.bund) b = x.bund;
                else if (D.opl(k, a) === "T") { b = D.bundfald(k, a); b = { formel: D.salt(k, a).formel, farve: b.farve, ord: b.ord }; }
                if (b && b.ord !== "hvidt") r.push("<span>" + prik(b.farve) + "<b>" + b.formel + "</b> " + b.ord + "</span>");
            });
            ud.push('<div><em>' + D.ionTekst(D.ion(k)) + "</em>" + r.join("") + "</div>");
        });
        /* Natriumsulfid er med i Dråbeforsøg */
        ud.push("<div><em>S²⁻</em>" + ["Ag₂S", "CuS", "Fe₂S₃"].map(function (f) { return "<span>" + prik([30, 30, 32]) + "<b>" + f + "</b> sort</span>"; }).join("") + "</div>");
        NK.el("teori-farver").innerHTML = ud.join("");
        var pb = D.bundfald("Pb", "I");
        NK.el("teori-farve-eks").innerHTML = prik(pb.farve) + pb.ord + " bundfald";
    }
    function arkHTML(g) {
        var hj = g.o.hj, ud = "";
        function ser(a, b, x) { var o = { a: salt(a), b: b ? salt(b) : null }; for (var n in x || {}) o[n] = x[n]; o = U.se(o); return farvet(U.ord(o), o); }
        function del(navn, r) {
            ud += '<tbody><tr class="hoved"><th>' + navn + "</th><th>Det ser du</th><th>Reaktionsskema</th></tr>"
                + r.map(function (x) { return "<tr><td>" + x[0] + "</td><td>" + x[1] + "</td><td>" + (x[2] || "ingen reaktion") + "</td></tr>"; }).join("") + "</tbody>";
        }
        function sk(k) { return U.SAERLIG[k].skema; }
        function nyt(a, b, x) { var o = { a: salt(a), b: b ? salt(b) : null }; for (var n in x) o[n] = x[n]; return U.se(o).nyt[0]; }
        del("÷ i fældningstabellen", [
            ["NH₄⁺ og OH⁻", ser("NH4-Cl", "Na-OH"), sk("NH4-OH")],
            ["Ag⁺ og OH⁻", ser("Ag-NO3", "Na-OH"), sk("Ag-OH")],
            ["Al³⁺ og CO₃²⁻", ser("Al-Cl", "Na-CO3"), sk("Al-CO3")],
            ["Fe³⁺ og CO₃²⁻", ser("Fe3-Cl", "Na-CO3"), sk("Fe3-CO3")],
            ["Fe³⁺ og I⁻", ser("Fe3-Cl", "K-I"), sk("Fe3-I")],
            ["Cu²⁺ og I⁻", ser("Cu-SO4", "K-I"), sk("Cu-I")]
        ]);
        if (hj.indexOf("syre") >= 0) del("Salpetersyre til", [
            ["CO₃²⁻", "bobler", "CO₃²⁻(aq) + 2 H₃O⁺(aq) → CO₂(g) + 3 H₂O(l)"],
            ["bundfald med CO₃²⁻", "opløses med bobler", "CaCO₃(s) + 2 H₃O⁺(aq) → Ca²⁺(aq) + CO₂(g) + 3 H₂O(l)"],
            ["bundfald med OH⁻", "opløses", nyt("Mg-Cl", "Na-OH", { syre: true })],
            ["bundfald med PO₄³⁻", "opløses", "Ca₃(PO₄)₂(s) + 6 H₃O⁺(aq) → 3 Ca²⁺(aq) + 2 H₃PO₄(aq) + 6 H₂O(l)"],
            ["andre bundfald", "bliver", ""]
        ]);
        if (hj.indexOf("nh3") >= 0) del("Ammoniakvand til", [
            ["Cu²⁺", ser("Cu-SO4", null, { nh3: true }), nyt("Cu-SO4", null, { nh3: true })],
            ["AgCl", "opløses", nyt("Ag-NO3", "Na-Cl", { nh3: true })],
            ["Ag₂CO₃", "opløses", "Ag₂CO₃(s) + 4 NH₃(aq) → 2 Ag(NH₃)₂⁺(aq) + CO₃²⁻(aq)"],
            ["Ag₃PO₄", "opløses", "Ag₃PO₄(s) + 6 NH₃(aq) → 3 Ag(NH₃)₂⁺(aq) + PO₄³⁻(aq)"],
            ["AgBr og AgI", "bliver", ""]
        ].concat(["Mg", "Al", "Pb", "Fe2", "Fe3"].map(function (k) {
            var a = k === "Fe2" ? "Fe2-SO4" : k + "-NO3";
            return [D.ionTekst(D.ion(k)) + (k === "Mg" ? " uden NH₄⁺" : ""), ser(a, null, { nh3: true }), nyt(a, null, { nh3: true })];
        })));
        if (hj.indexOf("varme") >= 0) del("Vandbad til", [
            ["PbCl₂", farvet("opløses, hvide nåle ved afkøling"), nyt("Pb-NO3", "Na-Cl", { varm: true })],
            ["PbBr₂", farvet("opløses, hvide nåle ved afkøling"), nyt("Pb-NO3", "K-Br", { varm: true })],
            ["PbI₂", farvet("opløses, gyldne krystaller ved afkøling"), nyt("Pb-NO3", "K-I", { varm: true })],
            ["Cu(OH)₂", ser("Cu-SO4", "Na-OH", { varm: true }), nyt("Cu-SO4", "Na-OH", { varm: true })]
        ]);
        if (hj.indexOf("ph") >= 0) del("pH-papir i", [
            ["CO₃²⁻ og PO₄³⁻", "pH 11-12", "CO₃²⁻(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + OH⁻(aq)"],
            ["OH⁻", "pH 13", "OH⁻ er i opløsningen fra start"],
            ["Fe³⁺ og Al³⁺", "pH 2-3", "Fe(H₂O)₆³⁺(aq) + H₂O(l) ⇌ Fe(H₂O)₅OH²⁺(aq) + H₃O⁺(aq)"],
            ["Cu²⁺, Pb²⁺ og Fe²⁺", "pH 4", "Cu(H₂O)₆²⁺(aq) + H₂O(l) ⇌ Cu(H₂O)₅OH⁺(aq) + H₃O⁺(aq)"],
            ["NH₄⁺", "pH 5", "NH₄⁺(aq) + H₂O(l) ⇌ NH₃(aq) + H₃O⁺(aq)"],
            ["andre salte", "pH 6-7", ""]
        ]);
        ud = '<table class="uk-arkskema">' + ud + "</table>";
        if (hj.indexOf("flamme") >= 0) ud += '<div class="uk-arkflamme"><b>Flammefarver</b>' + ["Na", "K", "Ca", "Ba", "Cu"].map(function (k) {
            return '<span><i class="fl-' + U.FLAMME[k].fil + '"></i>' + D.ionTekst(D.ion(k)) + " " + U.FLAMME[k].ord + "</span>";
        }).join("") + "</div>";
        return ud;
    }

    /* ----- Det hele ------------------------------------------------------------------ */
    function visPanel() {
        NK.el("uk-panel").innerHTML = panelHTML();
        NK.el("fane-ukendt").classList.toggle("ol", S.niveau === "ol");
        NK.el("fane-ukendt").classList.toggle("ol-slut", S.niveau === "ol" && G().fase === "slut");
        visTabel();
    }
    function visTabel() {
        var g = G(), t = NK.tabel;
        if (!t) return;
        t.marker({});
        var st = g.id === "svaer" ? (g.ioner = g.ioner || {}) : {};
        D.KAT_ORDEN.concat(D.AN_ORDEN).forEach(function (i) {
            t.kanter[i].classList.toggle("uk-ud", !!st[i]);
            t.kanter[i].classList.toggle("uk-klik", g.id === "svaer" && !g.faerdig);
        });
        for (var n in t.celler) if (t.celler.hasOwnProperty(n)) { var d = n.split("-"); t.celler[n].classList.toggle("uk-ud", !!(st[d[0]] || st[d[1]])); }
        t.hvile = g.id === "svaer" ? "Klik på en ion i kanten af tabellen for at strege den ud." : "Hold musen over et felt.";
        t.over(null, null);
    }
    function visValg() {
        NK.el("uk-valg").innerHTML = NIVEAUER.map(function (n) {
            return '<button type="button" role="tab" data-niv="' + n.id + '" class="' + (n.id === S.niveau ? "aktiv" : "") + (n.id === "ol" ? " ol" : "") + '" aria-selected="' + (n.id === S.niveau) + '"><b>' + n.navn + "</b><small>" + n.under + (S.loest[n.id] ? ", " + S.loest[n.id] + " løst" : "") + "</small></button>";
        }).join("") + '<button type="button" class="uk-nyt" data-uk="nyt"' + (S.niveau === "ol" ? " hidden" : "") + '>↺ Nyt ukendt salt</button>';
    }
    function visAlt() {
        if (!S.aktiv) return;
        visValg(); visKort(); visPanel(); visFelter();
    }

    function skiftNiveau(id) {
        if (!NIVEAUER.some(function (n) { return n.id === id; })) return;
        S.niveau = id;
        lukMenu();
        if (!S.spil[id]) S.spil[id] = nyt(id);
        if (id === "ol" && !(S.liste.med && S.liste.uden)) hentListe();
        visAlt();
        if (id === "svaer") fokus();
    }
    function handling(h) {
        if (h === "nyt") { S.spil[S.niveau] = nyt(S.niveau); visAlt(); if (S.niveau === "svaer") fokus(); }
        else if (h === "hint") { if (S.niveau === "ol") olHint(); else hint(); }
        else if (h === "send") { if (S.niveau === "let") letSvar(); else if (S.niveau === "middel") gaetSvar(); else svaerSvar(); }
        else if (h === "tid") olStart(true);
        else if (h === "oev") olStart(false);
        else if (h === "kat") olKat(null);
        else if (h === "aflever") olAflever();
        else if (h === "giv-op") olSlut(true);
        else if (h === "toem") { G().bord.skynd(); toem(G()); G().besked = null; visAlt(); }
        else if (h === "gaet") { var gg = G(); gg.gaet = true; gg.valgt = {}; gg.fejl = null; gg.besked = null; visAlt(); }
        else if (h === "tilbage") { var gt = G(); gt.gaet = false; gt.valgt = {}; gt.fejl = null; gt.besked = null; visAlt(); }
        else if (h === "navn") sendNavn();
        else if (h === "ark") { NK.el("uk-ark-ind").innerHTML = arkHTML(G()); NK.el("uk-ark").classList.add("vis"); }
    }
    /* Giv op skal holdes nede i 1 sekund. Tiden taelles i billede(), saa det virker, selv om kortet tegnes om imens */
    var HOLD = 1;
    function givOp() { return document.querySelector('#uk-kort [data-uk="giv-op"]'); }
    function holdVis() { var e = givOp(); if (e) e.style.setProperty("--hold", (S.hold ? Math.min(1, S.hold / HOLD) * 100 : 0).toFixed(1) + "%"); }
    function holdStart() { if (G().fase === "spil" && !S.hold) { S.hold = 0.001; holdVis(); } }
    function holdTip() { var g = G(); if (g.id !== "ol" || g.fase !== "spil") return; g.besked = { kl: "peger", t: "Hold Giv op nede i 1 sekund." }; visKort(); }
    function holdSlip(tip) { if (!S.hold) return; S.hold = 0; holdVis(); if (tip) holdTip(); }
    function holdTaeller(dt) {
        if (!S.hold) return;
        if (S.niveau !== "ol" || G().fase !== "spil") { S.hold = 0; return; }
        S.hold += dt;
        if (S.hold >= HOLD) { S.hold = 0; handling("giv-op"); } else holdVis();
    }
    function klikSted(f) {
        var g = G();
        if (!f) { lukMenu(); return; }
        if (g.id === "ol") {
            /* Et dobbeltklik ved et uheld taeller som ét klik */
            var nu = Date.now();
            if (g.sidst && g.sidst.f === f && nu - g.sidst.t < 180) return;
            g.sidst = { f: f, t: nu };
            if (f.slags) olTing(f.id); else olFlaske(f.id);
            return;
        }
        if (g.faerdig) return;
        if (g.id === "let" && g.gaet) { blink(); return; }
        if (g.spoerg && !g.spoerg.vent) { blink(); return; }
        if (g.gjort.indexOf(f.id) >= 0 && !g.bord.laast()) { g.besked = { kl: "peger", t: f.id === "flamme" ? "Flammeprøven er lavet. Farven står under brænderen." : "Forsøget med " + salt(f.id).navn + " er lavet. Resultatet står under glasset." }; visKort(); return; }
        forsoeg(f.id);
    }
    function blink() {
        var kort = NK.el("uk-kort");
        kort.classList.remove("uk-blink"); void kort.offsetWidth; kort.classList.add("uk-blink");
    }

    /* Knappen Highscore i toplinjen (../faelles/highscoreknap.js) */
    NK.aktivHighscore = function () { 
        if (!S.aktiv || S.niveau !== "ol") return null;
        return { liste: "faeldning-ol-begge", navn: "Kemi-OL", nr: S.kat === "med" ? 1 : 0, valg: ["uden", "med"].map(function (x) { return { liste: KAT[x].liste, navn: KAT[x].navn, rekord: S.rekord[x] }; }) };
    };

    NK.UkendtFane = {
        S: S, U: U, nyt: nyt, skift: skiftNiveau, handling: handling, forsoeg: forsoeg, olFlaske: olFlaske, olVis: olVis, olTing: olTing, vis: visAlt,
        letSvar: letSvar, spil: G, saetSpil: function (g) { S.spil[g.id] = g; visAlt(); }, nytOL: nytOL, vaelg: vaelg, visMenu: visMenu, stregUd: stregUd, olKat: olKat,
        aktiv: function () { return S.aktiv; },
        nyOpgave: function () { if (S.niveau !== "ol") handling("nyt"); },
        aabn: function () {
            S.aktiv = true;
            NK.el("fane").classList.remove("aktiv");
            NK.el("fane-ukendt").classList.add("aktiv");
            Foto.hent(["xflaske", "reagensglas", "stativ", "bundfald_lag", "bundfald_uro", "guldregn", "braender", "flamme_blaa", "flamme_gul", "flamme_violet", "flamme_roed", "flamme_groen", "flamme_blaagroen", "splint", "phrulle", "varmebad", "varmeplade", "flaske"]);
            skiftNiveau(S.niveau);
        },
        luk: function () {
            if (!S.aktiv) return;
            S.aktiv = false; S.hold = 0;
            lukMenu();
            NK.el("fane-ukendt").classList.remove("aktiv");
            NK.el("fane").classList.add("aktiv");
        },
        lukOverlay: function () { lukMenu(); },
        billede: function (dt) {
            var g = G(), b = g.bord;
            S.laerred.tilpas();
            b.opdater(dt);
            b.tegn(S.laerred);
            holdTaeller(dt);
            if (g.id === "ol") {
                placer();
                var ur = NK.el("uk-ur");
                if (ur && g.paaTid && g.fase === "spil") { var t = tid(olTid(g)); if (ur.textContent !== t) ur.textContent = t; }
            }
            /* Let: spoergsmaalet kommer, naar bundfaldet er faldet til ro */
            if (g.spoerg && g.spoerg.vent && !b.iGang()) { g.spoerg.vent = false; visAlt(); }
        }
    };

    NK.UkendtFane.init = function () {
        teoriFarver();
        S.laerred = new NK.Laerred(NK.el("uk-laerred"));
        var cv = NK.el("uk-laerred"), fane = NK.el("fane-ukendt");
        function punkt(e) { var r = cv.getBoundingClientRect(), z = window.NK_SKALA || 1; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; }
        cv.addEventListener("click", function (e) { var p = punkt(e); klikSted(G().bord.sted(p[0], p[1])); });
        cv.addEventListener("pointermove", function (e) {
            var p = punkt(e), g = G(), f = g.bord.sted(p[0], p[1]);
            if (g.id === "ol" && g.fase !== "spil") f = null;
            if (g.faerdig || (g.id === "let" && g.gaet) || (g.spoerg && !g.spoerg.vent)) f = null;
            g.bord.over = f;
            cv.style.cursor = f && !g.bord.laast() ? "pointer" : "default";
            cv.title = f && f.navn && !f.slags ? f.navn : "";
        });
        cv.addEventListener("pointerleave", function () { G().bord.over = null; });
        fane.addEventListener("click", function (e) {
            var b = e.target.closest ? e.target.closest("button, [data-celle], [data-enk], [data-streg], th.uk-klik") : null, g = G();
            if (!b) return;
            if (b.disabled) return;
            if (b.getAttribute("data-uk") === "giv-op") { if (!e.detail) holdTip(); }   /* selve klikket goer intet: se holdStart */
            else if (b.hasAttribute("data-uk")) handling(b.getAttribute("data-uk"));
            else if (b.hasAttribute("data-kat")) olKat(b.getAttribute("data-kat"));
            else if (b.hasAttribute("data-niv")) skiftNiveau(b.getAttribute("data-niv"));
            else if (b.hasAttribute("data-flaske")) visMenu(+b.getAttribute("data-flaske"));
            else if (b.hasAttribute("data-vaelg")) vaelg(b.getAttribute("data-vaelg"));
            else if (b.hasAttribute("data-ude")) stregUd(b.getAttribute("data-ude"));
            else if (b.hasAttribute("data-streg")) { if (!g.faerdig) { var z = b.getAttribute("data-streg"); g.streget[z] = !g.streget[z]; visAlt(); } }
            else if (b.hasAttribute("data-celle")) { var c_ = b.getAttribute("data-celle").split("-").map(Number); if (!olVis(c_[0], c_[1])) { g.celle = c_; visPanel(); } }
            else if (b.hasAttribute("data-enk")) { var e_ = b.getAttribute("data-enk").split("-"); if (!olVis(+e_[0], undefined, e_[1])) { g.celle = [+e_[0], +e_[0]]; visPanel(); } }
            else if (b.classList.contains("uk-klik")) {
                var i = b.getAttribute("data-kat") || b.getAttribute("data-an");
                g.ioner[i] = !g.ioner[i]; visTabel();
            } else if (b.hasAttribute("data-salt")) {
                var y = b.getAttribute("data-salt");
                g.fejl = null; g.besked = null;
                if (g.gaet) { g.valgt = {}; g.valgt[y] = true; }
                else if (g.id === "let") { if (y === "alle") { g.valgt = { alle: !g.valgt.alle }; } else { g.valgt[y] = !g.valgt[y]; g.valgt.alle = false; } }
                visKort(); visPanel();
            }
        });
        function paaGivOp(e) { return !!(e.target.closest && e.target.closest('[data-uk="giv-op"]')); }
        fane.addEventListener("pointerdown", function (e) { if (e.button === 0 && paaGivOp(e)) holdStart(); });
        fane.addEventListener("pointerout", function (e) { if (paaGivOp(e) && !(e.relatedTarget && paaGivOp({ target: e.relatedTarget }))) holdSlip(false); });
        fane.addEventListener("contextmenu", function (e) { if (paaGivOp(e)) e.preventDefault(); });
        window.addEventListener("pointerup", function () { holdSlip(true); });
        window.addEventListener("pointercancel", function () { holdSlip(false); });
        window.addEventListener("blur", function () { holdSlip(false); });
        fane.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && paaGivOp(e)) { e.preventDefault(); if (!e.repeat) holdStart(); } });
        fane.addEventListener("keyup", function (e) { if ((e.key === "Enter" || e.key === " ") && paaGivOp(e)) { e.preventDefault(); holdSlip(true); var k_ = givOp(); if (k_) k_.focus(); } });
        fane.addEventListener("input", function (e) {
            if (e.target.id !== "uk-felt") return;
            var pos = e.target.selectionStart, ny = Fo.formater(e.target.value);
            if (ny !== e.target.value) { pos += ny.length - e.target.value.length; e.target.value = ny; try { e.target.setSelectionRange(pos, pos); } catch (x) { /* aeldre browsere */ } }
            G().felt = e.target.value;
        });
        fane.addEventListener("keydown", function (e) {
            if (e.key !== "Enter") return;
            if (e.target.id === "uk-felt") { e.preventDefault(); handling("send"); }
            if (e.target.id === "uk-navn") { e.preventDefault(); handling("navn"); }
        });
        NK.el("uk-ark").addEventListener("click", function (e) { if (e.target === NK.el("uk-ark") || e.target.id === "uk-ark-luk") NK.el("uk-ark").classList.remove("vis"); });
    };
}());
