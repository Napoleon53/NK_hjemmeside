/* =====================================================================
   scene.js - scenen paa de tre faner (18. dec. 2026)

   Scenen er 1200 x 400 enheder (../../superanimationer/faelles/opgavemotor.js).
   Fra venstre:
     * Jordens bane om Solen (fane 2 og 3, slidens andet billede). Jorden
       traekkes rundt i banen, og datoen og deklinationen foelger med
     * Jorden med personen (slidens figur 4.9): aekvator, breddegraden L,
       horisonten, solstraalerne, deklinationen δ og solhoejden β. Zenit,
       jordaksen og laengdegraden er taget ud (Niels 18. dec. 2026: "man
       bliver bombarderet med fagord"). Personen traekkes langs Jordens overflade
     * hoejre spalte: bakken med fagord (fane 1, lag 1-3), tavlen med
       formlen og regningen, og udsigten ved middag (personen, horisonten,
       solen, β og skyggen) eller grafen over hele aaret

   Fane 1 er Byg figuren: delene staar graa med en gul plads, og en del faar
   farve, naar fagordet sidder (som i byg_figuren_c1). Ordene traekkes eller
   klikkes fra bakken og bedoemmes, naar de slippes (R9).

   Opgaverne (js/opgaver.js) styrer scenen gennem metoderne her.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, S = NK.Sol, RAD = S.RAD;
    var rundt = NK.Opgavemotor.rundt;

    /* ----- Pladserne i scenen ------------------------------------------------------- */
    var G1 = { cx: 270, cy: 200, R: 118, D: 420, tan: 74, s: 1.1, solR: 32, par: 160, straale: 200 };
    /* Fane 2 og 3: Jorden til venstre og banen med Solen til hoejre, saa solstraalerne
       kommer fra Solens side (foer stod Solen til venstre, og straalerne kom fra hoejre).
       Straalerne begynder lige foran banen (D). */
    var G2 = { cx: 214, cy: 204, R: 114, D: 236, tan: 64, s: 1.0, solR: 24, par: 132, straale: 172 };
    var BANE = { cx: 624, cy: 194, a: 124, b: 56 };
    var RUM = { x: -4, y: 0, b: 802, h: 400 };
    var TAVLE = { x: 808, y: 6, b: 386, h: 172 };
    var UDSIGT = { x: 808, y: 188, b: 386, h: 206 };
    var BAKKE = { x: 846, y: 34, b: 330, h: 318 };
    var ORD_B = 250, ORD_H = 42, BOKS_B = 160, BOKS_H = 34;

    var F = { PAPIR: "#fbfaf6", PAPIR_K: "#d9d4c6", TEKST: "#1d2433", MAT: "#6b6658", GUL_L: "#fff8e1", GUL_K: "#e0a91a", GUL_M: "#8a6510",
              LYS: "#e9eef4", GRAA: "#727b88", L: "#ff9f43", D: "#b48cff", B: "#7be0a0", B_M: "#2b8a57", HOR: "#8ccfff", SOL: "#ffd54a" };

    /* Fagordene i fane 1 og det, de betyder (forklaringen, naar et ord sidder forkert) */
    var ORD = {
        aekv: { t: "ækvator", forkl: "Ækvator er cirklen midt mellem Nordpolen og Sydpolen." },
        bredde: { t: "breddegraden", sym: "L", forkl: "Breddegraden er vinklen fra ækvator op til stedet. Den måles ved Jordens centrum." },
        horisont: { t: "horisonten", forkl: "Horisonten er den vandrette linje, personen står på." },
        dekl: { t: "deklinationen", sym: "δ", forkl: "Deklinationen er vinklen mellem solstrålen og ækvators plan." },
        sol: { t: "solhøjden", sym: "β", forkl: "Solhøjden er vinklen mellem horisonten og solstrålen." }
    };
    /* Pladserne i figuren, i den raekkefoelge figuren bygges (tre lag) */
    var PLADSER = [
        { id: "aekv", ord: "aekv", lag: 1, x: 4, y: 183, del: "aekv" },
        { id: "bredde", ord: "bredde", lag: 1, x: 222, y: 250, del: "L" },
        { id: "horisont", ord: "horisont", lag: 1, x: 446, y: 184, del: "horisont" },
        { id: "dekl", ord: "dekl", lag: 2, x: 480, y: 72, del: "d" },
        { id: "sol", ord: "sol", lag: 2, x: 454, y: 130, del: "b" }
    ];
    var LAG_ORD = { 1: ["aekv", "bredde", "horisont"], 2: ["dekl", "sol"] };
    var DEL_LAG = { akse: 1, aekv: 1, L: 1, horisont: 1, sol: 2, par: 2, d: 2, b: 2 };
    var SIDSTE_LAG = 2;

    /* Breddegrader, personen "klikker" fast paa, og deklinationer, solen klikker fast paa */
    var MAGNET_L = [0, 23.5, -23.5, 66.5, -66.5, 56, -34, 71, 50, 45];
    var MAGNET_D = [0, 23.5, -23.5];

    /* ----- ChatGPT-figurerne (R27, 18. dec. 2026) ------------------------------------
       Kloden, solen, personen, jorden i udsigten og stjernehimlen er ChatGPT-figurer
       i bil/. Prompterne, originalerne og vaerktoej/proces.py ligger i
       ~/NK_Undervisning/animationsforslag/solhoejde-figurer/. Billederne er beskaaret,
       saa kloden og solskiven fylder kvadratet (midten er midten), og personens fodsaaler
       staar midt paa billedets underkant. MAAL er maalt af proces.py. Er et billede ikke
       hentet endnu, tegnes den gamle figur. Vinkler, linjer, tal og navne tegnes stadig
       her, saa de kan aendre sig. */
    var BIL_V = "?v=sol18c";
    var MAAL = {
        jorden: { r: 0.5 },                  /* klodens radius i forhold til billedets bredde */
        sol: { r: 0.2608 },                  /* solskivens radius i forhold til billedets bredde (gloeden fylder resten) */
        person: { h: 1, fod: 0.4162 },       /* hoejden er hele billedet; foedderne staar ved fod * bredden */
        /* jordpladen i udsigten: toppens ellipse (midte cx, cy og halvakse rx i forhold til
           billedets bredde og hoejde) og k = ellipsens hoejde / bredde paa skaermen */
        plade: { cx: 0.5036, cy: 0.4945, rx: 0.4667, k: 0.335 }
    };
    var BIL = {};
    ["jorden", "jorden_oest", "sol", "person", "plade", "rum"].forEach(function (n) {
        var im = new Image();
        im.src = "bil/" + n + ".webp" + BIL_V;
        BIL[n] = im;
    });
    function klar(n) { var im = BIL[n]; return !!im && im.complete && im.naturalWidth > 0; }

    /* ----- Smaa tegnehjaelpere ------------------------------------------------------- */
    function font(px, v) { return (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif"; }
    function tekst(ctx, t, x, y, px, farve, just, v, kant) {
        ctx.save();
        ctx.font = font(px, v || "500");
        ctx.textAlign = just || "center";
        ctx.textBaseline = "middle";
        if (kant) {
            ctx.lineWidth = 4;
            ctx.lineJoin = "round";
            ctx.strokeStyle = "rgba(8, 12, 24, 0.85)";
            ctx.strokeText(t, x, y);
        }
        ctx.fillStyle = farve || F.LYS;
        ctx.fillText(t, x, y);
        ctx.restore();
    }
    var maaler = null;
    function bredde(t, px, v) {
        if (!maaler) maaler = document.createElement("canvas").getContext("2d");
        maaler.font = font(px, v);
        return maaler.measureText(t).width;
    }
    function inde(pt, r, luft) {
        luft = luft || 0;
        return !!r && !!pt && pt.x >= r.x - luft && pt.x <= r.x + r.b + luft && pt.y >= r.y - luft && pt.y <= r.y + r.h + luft;
    }
    function afst(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
    /* Et punkt i retningen a (grader mod uret fra hoejre, y op) */
    function pkt(c, r, a) { return { x: c.x + r * Math.cos(a * RAD), y: c.y - r * Math.sin(a * RAD) }; }
    function bue(ctx, c, r, a0, a1) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, r, -a0 * RAD, -a1 * RAD, a1 > a0);
    }
    function sektor(ctx, c, r, a0, a1) {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.arc(c.x, c.y, r, -a0 * RAD, -a1 * RAD, a1 > a0);
        ctx.closePath();
    }
    /* En vinkel som farvet flade (fra radius r0 til r1) med en tyk bue yderst */
    function vinkelFlade(ctx, c, r0, r1, a0, a1, farve) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(c.x, c.y, r1, -a0 * RAD, -a1 * RAD, a1 > a0);
        if (r0 > 0) ctx.arc(c.x, c.y, r0, -a1 * RAD, -a0 * RAD, a1 <= a0);
        else ctx.lineTo(c.x, c.y);
        ctx.closePath();
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = farve;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = farve;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(c.x, c.y, r1, -a0 * RAD, -a1 * RAD, a1 > a0);
        ctx.stroke();
        ctx.restore();
    }
    /* En breddekreds set lidt fra oven: forreste halvdel fuld, bageste svag */
    var ELL = 0.17;
    function kreds(ctx, cx, y, rx, farve, lw, bagFarve, stiplet) {
        ctx.save();
        ctx.lineWidth = lw;
        ctx.strokeStyle = bagFarve;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(cx, y, Math.max(rx, 0.1), Math.max(rx * ELL, 0.1), 0, Math.PI, 2 * Math.PI);
        ctx.stroke();
        ctx.strokeStyle = farve;
        ctx.setLineDash(stiplet || []);
        ctx.beginPath();
        ctx.ellipse(cx, y, Math.max(rx, 0.1), Math.max(rx * ELL, 0.1), 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
    }
    function streg(ctx, a, b, farve, lw, stiplet) {
        ctx.save();
        ctx.strokeStyle = farve;
        ctx.lineWidth = lw || 2;
        ctx.lineCap = "round";
        if (stiplet) ctx.setLineDash(stiplet);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
    }
    function pilehoved(ctx, spids, retning, str, farve) {
        var v = Math.atan2(retning.y, retning.x);
        ctx.save();
        ctx.fillStyle = farve;
        ctx.beginPath();
        ctx.moveTo(spids.x, spids.y);
        ctx.lineTo(spids.x - str * Math.cos(v - 0.42), spids.y - str * Math.sin(v - 0.42));
        ctx.lineTo(spids.x - str * Math.cos(v + 0.42), spids.y - str * Math.sin(v + 0.42));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    /* En pille med tekst. spm: den tomme plads med "?" og gul ramme (R4, R13) */
    function pille(ctx, t, x, y, o) {
        o = o || {};
        var px = o.px || 15, v = o.v || "600";
        var b = bredde(t, px, v) + 18, h = px + 12;
        var x0 = o.just === "left" ? x : (o.just === "right" ? x - b : x - b / 2), y0 = y - h / 2;
        ctx.save();
        rundt(ctx, x0, y0, b, h, h / 2);
        if (o.spm) {
            ctx.fillStyle = F.GUL_L;
            ctx.fill();
            ctx.strokeStyle = F.GUL_K;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        } else {
            ctx.fillStyle = o.bg || "rgba(12, 17, 30, 0.86)";
            ctx.fill();
            ctx.strokeStyle = o.kant || "rgba(255, 255, 255, 0.22)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }
        ctx.restore();
        tekst(ctx, t, x0 + b / 2, y + 1, px, o.spm ? F.GUL_M : (o.farve || F.LYS), "center", o.spm ? "700" : v);
        return { x: x0, y: y0, b: b, h: h };
    }
    function papir(ctx, r) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = F.PAPIR;
        rundt(ctx, r.x, r.y, r.b, r.h, 10);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = F.PAPIR_K;
        ctx.lineWidth = 1.5;
        rundt(ctx, r.x, r.y, r.b, r.h, 10);
        ctx.stroke();
        ctx.restore();
    }
    /* En rolig gul ring om det, spoergsmaalet handler om */
    function omRing(ctx, r, m) {
        m = m === undefined ? 6 : m;
        ctx.save();
        rundt(ctx, r.x - m, r.y - m, r.b + 2 * m, r.h + 2 * m, 12);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "rgba(242, 197, 61, 0.22)";
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#d39d12";
        ctx.stroke();
        ctx.restore();
    }
    /* Et led i en regning: negative tal i parentes */
    function led(v) { var s = S.grad(v); return S.rund1(v) < 0 ? "(" + s + ")" : s; }
    function blandFarve(a, b, t) {
        return "rgb(" + Math.round(NK.lerp(a[0], b[0], t)) + "," + Math.round(NK.lerp(a[1], b[1], t)) + "," + Math.round(NK.lerp(a[2], b[2], t)) + ")";
    }
    /* Himlens farver (top og bund) efter solhoejden */
    function himmel(b) {
        var nat = [[10, 16, 36], [26, 36, 66]], gry = [[52, 76, 128], [236, 152, 96]], dag = [[56, 126, 204], [170, 214, 245]];
        var a, c, t;
        if (b <= -6) { a = c = nat; t = 0; } else if (b < 2) { a = nat; c = gry; t = (b + 6) / 8; } else if (b < 22) { a = gry; c = dag; t = (b - 2) / 20; } else { a = c = dag; t = 0; }
        return [blandFarve(a[0], c[0], t), blandFarve(a[1], c[1], t)];
    }

    /* Personen: foedderne i (0, 0), hovedet op ad -y. Vender mod +x (spejl: mod -x) */
    function tegnPerson(ctx, x, y, vinkel, s, spejl) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(vinkel);
        ctx.scale(spejl ? -s : s, s);
        if (klar("person")) {
            /* ChatGPT-personen er 36 enheder hoej (den tegnede er 33) og ser mod +x */
            var im = BIL.person, h = 36 / MAAL.person.h, b = h * im.naturalWidth / im.naturalHeight;
            ctx.drawImage(im, -MAAL.person.fod * b, -h, b, h);
            ctx.restore();
            return;
        }
        ctx.lineCap = "round";
        ctx.strokeStyle = "#24324d";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-3, 0); ctx.lineTo(-2, -12);
        ctx.moveTo(3, 0); ctx.lineTo(2, -12);
        ctx.stroke();
        ctx.strokeStyle = "#d9483b";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-4, -21); ctx.lineTo(-7, -13);
        ctx.moveTo(4, -21); ctx.lineTo(9, -26);
        ctx.stroke();
        ctx.fillStyle = "#e05446";
        rundt(ctx, -5, -23, 10, 12, 3.5);
        ctx.fill();
        ctx.fillStyle = "#f3cda5";
        ctx.beginPath();
        ctx.arc(0, -28, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#5a3b22";
        ctx.beginPath();
        ctx.arc(0, -28.6, 4.9, Math.PI * 1.05, Math.PI * 1.95);
        ctx.fill();
        ctx.restore();
    }

    /* Stjernerne staar stille (R23): faste pladser fra en lille talraekke */
    var STJERNER = (function () {
        var a = [], x = 7;
        function r() { x = (x * 16807) % 2147483647; return x / 2147483647; }
        for (var i = 0; i < 70; i++) a.push({ x: r() * 796, y: r() * 398, r: 0.6 + r() * 1.1, a: 0.25 + r() * 0.45 });
        return a;
    }());

    /* =================================================================================== */
    function SimSol(fane) {
        this.fane = fane;                   /* 1-3 */
        this.bordY = 4000;                  /* intet bord i rummet */
        this.tid = 0;
        this.rekt = {};
        this.nulstil(0, null, {});
    }
    var P = SimSol.prototype;
    SimSol.ORD = ORD;
    SimSol.PLADSER = PLADSER;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.fri = false;
        this.greb = null;
        this.tw = {};
        this.valgt = null;
        this.overPlads = null;
        this.L = this.fane === 1 ? 45 : 56;
        this.d1 = 23.5;                     /* deklinationen i fane 1 (solen traekkes) */
        this.lam = S.lamAfDag(172);          /* Jordens plads i banen (fane 2 og 3) */
        this.lag = SIDSTE_LAG;
        this.pl = PLADSER.map(function (p) { return { id: p.id, ord: p.ord, lag: p.lag, del: p.del, boks: { x: p.x, y: p.y, b: BOKS_B, h: BOKS_H }, sat: true }; });
        this.ord = [];
        this.vis = this.fane === 1 ? { L: "ingen", d: "ingen", b: "vis" } : { L: "vis", d: "vis", b: "vis" };
        this.tavle = this.fane === 1 ? null : { formel: true, linjer: [] };
        this.udsigt = this.fane !== 1;
        this.graf = null;
        this.maerke = null;
        this.om = null;
        this.flyttet = false;               /* Jorden er flyttet (fødselsdagen) */
        if (this.o.opsaet) this.o.opsaet(this);
    };

    /* ----- Tilstanden ----------------------------------------------------------------- */
    P.G = function () { return this.fane === 1 ? G1 : G2; };
    P.delta = function () { return this.fane === 1 ? S.rund1(this.d1) : S.deltaAfLam(this.lam); };
    P.dag = function () { return S.helDag(this.lam); };
    P.Lr = function () { return Math.round(this.L * 2) / 2; };
    P.beta = function () { return S.beta(this.Lr(), this.delta()); };
    P.etiketter = function () { return this.fane !== 1 || this.fri; };

    P.geo = function () {
        var G = this.G(), L = this.L, d = this.delta();
        var c = { x: G.cx, y: G.cy };
        var rh = { x: Math.cos(L * RAD), y: -Math.sin(L * RAD) };   /* radialt ud: zenit */
        var th = { x: Math.sin(L * RAD), y: Math.cos(L * RAD) };    /* vandret mod syd (mod aekvator) */
        var u = { x: Math.cos(d * RAD), y: -Math.sin(d * RAD) };    /* mod solen */
        var Pp = { x: c.x + G.R * rh.x, y: c.y + G.R * rh.y };
        return { G: G, c: c, R: G.R, L: L, d: d, rh: rh, th: th, u: u, P: Pp,
                 sol: { x: c.x + G.D * u.x, y: c.y + G.D * u.y }, side: S.side(this.Lr(), d) };
    };

    /* Delenes tilstand i fane 1: skjult (senere lag), graa (ordet sidder ikke) eller farve */
    P.stat = function (del) {
        if (this.etiketter()) return "farve";
        if ((DEL_LAG[del] || 1) > this.lag) return "skjult";
        for (var i = 0; i < this.pl.length; i++) if (this.pl[i].del === del && !this.pl[i].sat) return "graa";
        return "farve";
    };
    P.farve = function (del, f) { return this.stat(del) === "graa" ? F.GRAA : f; };

    /* ----- Fane 1: lagene og fagordene ------------------------------------------------- */
    P.byggeLag = function (n) {
        this.L = 45;
        this.d1 = 23.5;
        this.lag = n;
        this.pl.forEach(function (p) { p.sat = p.lag < n; });
        var mig = this;
        this.ord = NK.bland(LAG_ORD[n]).map(function (k, i) {
            var h = mig.ordHjem(i);
            return { id: k, x: h.x, y: h.y, i: i, sat: null, anim: null };
        });
    };
    /* Hele figuren bygget (opgave 4 og 5, og en loest opgave) */
    P.bygget = function () {
        this.lag = SIDSTE_LAG;
        this.pl.forEach(function (p) { p.sat = true; });
        this.ord = [];
    };
    P.ordHjem = function (i) { return { x: BAKKE.x + (BAKKE.b - ORD_B) / 2, y: BAKKE.y + 52 + i * (ORD_H + 14) }; };
    P.ordR = function (o) { return { x: o.x, y: o.y, b: ORD_B, h: ORD_H }; };
    P.ordMidte = function (o) { return { x: o.x + ORD_B / 2, y: o.y + ORD_H / 2 }; };
    P.ordAf = function (id) {
        var k = String(id).replace(/^ord-/, "");
        for (var i = 0; i < this.ord.length; i++) if (this.ord[i].id === k) return this.ord[i];
        return null;
    };
    P.pladsAf = function (id) {
        var k = String(id).replace(/^plads-/, "");
        for (var i = 0; i < this.pl.length; i++) if (this.pl[i].id === k) return this.pl[i];
        return null;
    };
    P.lagFyldt = function (n) {
        return this.pl.every(function (p) { return p.lag !== n || p.sat; }) && !this.ord.some(function (o) { return o.anim; });
    };
    P.aabnePladser = function () {
        var mig = this;
        return this.pl.filter(function (p) { return p.lag === mig.lag && !p.sat; });
    };
    P.loseOrd = function () {
        if (this.lagFyldt(this.lag)) return [];
        return this.ord.filter(function (o) { return !o.sat; });
    };
    P.tilladOrd = function () {
        var l = ["bakke"];
        this.loseOrd().forEach(function (o) { l.push("ord-" + o.id); });
        this.aabnePladser().forEach(function (p) { l.push("plads-" + p.id); });
        return l;
    };
    /* Et ord slippes paa en plads: rigtigt ord saettes fast, forkert glider tilbage (R9, R11) */
    P.proev = function (o, p) {
        this.valgt = null;
        if (!o || !p || p.sat) { this.hjem(o); return; }
        if (p.ord === o.id) {
            p.sat = true;
            o.sat = p.id;
            o.anim = { fx: o.x, fy: o.y, tx: p.boks.x + (BOKS_B - ORD_B) / 2, ty: p.boks.y + (BOKS_H - ORD_H) / 2, t: 0, T: 0.22 };
            return;
        }
        this.hjem(o);
        if (this.motor) this.motor.sceneFejl(ORD[o.id].forkl);
    };
    P.hjem = function (o) {
        if (!o) return;
        var h = this.ordHjem(o.i);
        if (Math.abs(o.x - h.x) + Math.abs(o.y - h.y) < 1) { o.x = h.x; o.y = h.y; return; }
        o.anim = { fx: o.x, fy: o.y, tx: h.x, ty: h.y, t: 0, T: 0.32 };
    };
    /* Vis svaret: alle ord i laget saettes paa plads */
    P.fyldLag = function (n) {
        var mig = this;
        this.pl.forEach(function (p) {
            if (p.lag > n || p.sat) return;
            var o = mig.ordAf(p.ord);
            if (o) mig.proev(o, p); else p.sat = true;
        });
    };
    P.pladsVed = function (pt) {
        var bedst = null, bA = 1e9, mig = this;
        this.aabnePladser().forEach(function (p) {
            var r = p.boks;
            if (!inde(pt, r, 36)) return;
            var a = afst(pt, { x: r.x + r.b / 2, y: r.y + r.h / 2 });
            if (a < bA) { bA = a; bedst = p; }
        });
        void mig;
        return bedst;
    };

    /* ----- Faelles: personen, solen og Jorden ------------------------------------------ */
    /* Tilgivende traek (Niels 18. dec. 2026): det sted, opgaven beder om, har en bred
       magnet (trinets magnet: { L }, { d } eller { dag }). De andre steder har en smal
       magnet, saa man stadig kan stille alt andet i Fri leg */
    var BRED = { L: 5, d: 5, dag: 10 }, SMAL = { L: 1.5, d: 2.5, dag: 4 };
    P.magnet = function (k) {
        var m = this.motor, t = m && m.tilstand === "trin" && m.trin ? m.trin() : null;
        return t && t.type === "handling" && t.magnet && t.magnet[k] !== undefined ? t.magnet[k] : null;
    };
    function naermest(v, liste, luft) {
        var bedst = null;
        liste.forEach(function (m) { if (Math.abs(v - m) <= luft && (bedst === null || Math.abs(v - m) < Math.abs(v - bedst))) bedst = m; });
        return bedst;
    }
    P.saetLFra = function (pt) {
        var G = this.G(), vx = Math.abs(pt.x - G.cx), vy = -(pt.y - G.cy);
        var L = Math.atan2(vy, vx) / RAD, m = this.magnet("L"), n;
        if (m !== null && Math.abs(L - m) <= BRED.L) n = m;
        else { n = naermest(L, MAGNET_L, SMAL.L); if (n === null) n = Math.round(L); }
        this.L = NK.klamp(n, -90, 90);
    };
    P.saetDFra = function (pt) {
        var G = this.G(), d = NK.klamp(Math.atan2(-(pt.y - G.cy), pt.x - G.cx) / RAD, -23.5, 23.5);
        var m = this.magnet("d");
        if (m !== null && Math.abs(d - m) <= BRED.d) { this.d1 = m; return; }
        var n = naermest(d, MAGNET_D, SMAL.d);
        this.d1 = n !== null ? n : Math.round(d * 2) / 2;
    };
    P.saetJordFra = function (pt) {
        var vx = (pt.x - BANE.cx) / BANE.a, vy = -(pt.y - BANE.cy) / BANE.b;
        var n = S.helDag(Math.atan2(vy, vx) / RAD - 90), foer = this.dag(), mal = this.magnet("dag");
        var dage = function (a, b) { var dd = Math.abs(a - b); return Math.min(dd, 365 - dd); };
        if (mal !== null && dage(n, mal) <= BRED.dag) n = mal;
        else S.MARK.forEach(function (m) { if (dage(n, m.n) <= SMAL.dag) n = m.n; });
        this.lam = S.lamAfDag(n);
        if (n !== foer) this.flyttet = true;
        if (this.graf) this.markerDage(foer, n);
    };
    P.saetDag = function (n) { this.lam = S.lamAfDag(n); };

    /* Bevaegelser (film), der kun sker, naar eleven har klikket eller svaret (R5) */
    P.anim = function (noegle, til, sek) {
        var fra = this[noegle];
        if (noegle === "lam") {
            while (til < fra - 1e-9) til += 360;
        }
        if (Math.abs(til - fra) < 1e-9) { this[noegle] = til; return; }
        this.tw[noegle] = { fra: fra, til: til, t: 0, T: sek || 1 };
    };
    P.animL = function (til, sek) { this.anim("L", til, sek || 1.1); };
    P.animD = function (til, sek) { this.anim("d1", til, sek || 1.1); };
    P.animDag = function (n, sek) { this.anim("lam", S.lamAfDag(n), sek || 1.3); };

    /* ----- Tavlen -------------------------------------------------------------------- */
    P.linje = function (i, navn, tekstFoer, svar, tilstand) {
        if (!this.tavle) this.tavle = { formel: false, linjer: [] };
        this.tavle.linjer[i] = { navn: navn, tekst: tekstFoer, svar: svar, tilstand: tilstand || "spm" };
    };
    P.visLinje = function (i) { var l = this.tavle && this.tavle.linjer[i]; if (l) l.tilstand = "vis"; };

    /* ----- Grafen over hele aaret (fane 2, opgave 4) ------------------------------------ */
    P.startGraf = function () { this.graf = { dage: {}, forskel: "ingen" }; this.markerDage(this.dag(), this.dag()); };
    P.markerDage = function (fra, til) {
        if (!this.graf) return;
        var frem = ((til - fra) % 365 + 365) % 365, i, n;
        if (frem <= 182) { for (i = 0; i <= frem; i++) { n = ((fra - 1 + i) % 365 + 365) % 365 + 1; this.graf.dage[n] = 1; } }
        else { frem = 365 - frem; for (i = 0; i <= frem; i++) { n = ((fra - 1 - i) % 365 + 365) % 365 + 1; this.graf.dage[n] = 1; } }
    };
    P.grafAntal = function () { return this.graf ? Object.keys(this.graf.dage).length : 0; };
    P.grafFaerdig = function () { return this.grafAntal() >= 360; };
    P.fyldGraf = function () { for (var n = 1; n <= 365; n++) this.graf.dage[n] = 1; };

    /* ----- Fri leg ------------------------------------------------------------------- */
    P.friStart = function () {
        this.nulstil(0, null, {});
        this.fri = true;
        this.bygget();
        this.vis = { L: "vis", d: "vis", b: "vis" };
        this.tavle = { formel: true, linjer: [], live: true };
        this.udsigt = true;
        this.L = 56;
    };

    /* ----- Musen --------------------------------------------------------------------- */
    P.personMidte = function (g) {
        return { x: g.P.x + g.rh.x * 15 * g.G.s, y: g.P.y + g.rh.y * 15 * g.G.s };
    };
    P.jordPos = function () { return this.banePkt(this.lam); };
    P.banePkt = function (lam) {
        var f = (lam + 90) * RAD;
        return { x: BANE.cx + BANE.a * Math.cos(f), y: BANE.cy - BANE.b * Math.sin(f) };
    };
    P.bakkeR = function () {
        var l = this.loseOrd();
        if (!l.length) return { x: BAKKE.x + 20, y: BAKKE.y + 40, b: BAKKE.b - 40, h: 60 };
        var y0 = 1e9, y1 = -1e9, mig = this;
        l.forEach(function (o) { var h = mig.ordHjem(o.i); y0 = Math.min(y0, h.y); y1 = Math.max(y1, h.y + ORD_H); });
        return { x: BAKKE.x + (BAKKE.b - ORD_B) / 2, y: y0, b: ORD_B, h: y1 - y0 };
    };

    P.hvad = function (pt) {
        var i, g = this.geo();
        if (this.fane === 1 && !this.etiketter()) {
            var l = this.loseOrd();
            for (i = l.length - 1; i >= 0; i--) if (inde(pt, this.ordR(l[i]))) return "ord-" + l[i].id;
            var ap = this.aabnePladser();
            for (i = 0; i < ap.length; i++) if (inde(pt, ap[i].boks, 4)) return "plads-" + ap[i].id;
            if (l.length && inde(pt, BAKKE)) return "bakke";
        }
        if (this.fane === 1 && this.stat("sol") !== "skjult" && afst(pt, g.sol) <= g.G.solR + 12) return "sol";
        if (afst(pt, this.personMidte(g)) <= 26 * g.G.s) return "person";
        if (this.fane !== 1 && afst(pt, this.jordPos()) <= 30) return "jord";
        return null;
    };
    P.traekkes = function (id) { return /^ord-/.test(id || "") || id === "person" || id === "sol" || id === "jord"; };

    P.grib = function (id, pt) {
        this.greb = { id: id, x0: pt.x, y0: pt.y, flyttet: false };
        var o = /^ord-/.test(id) ? this.ordAf(id) : null;
        if (o) {
            o.anim = null;
            this.greb.dx = pt.x - o.x;
            this.greb.dy = pt.y - o.y;
            this.ord.push(this.ord.splice(this.ord.indexOf(o), 1)[0]);
            if (this.motor) this.motor.brugt.bakke = true;
        }
    };
    P.flyt = function (id, pt) {
        var gr = this.greb;
        if (!gr) return;
        if (Math.abs(pt.x - gr.x0) + Math.abs(pt.y - gr.y0) > 6) gr.flyttet = true;
        if (/^ord-/.test(id)) {
            var o = this.ordAf(id);
            if (o) { o.x = pt.x - gr.dx; o.y = pt.y - gr.dy; }
            this.overPlads = gr.flyttet ? this.pladsVed(pt) || this.pladsVed(this.ordMidte(o)) : null;
            return;
        }
        if (!gr.flyttet) return;
        if (id === "person") this.saetLFra(pt);
        else if (id === "sol") this.saetDFra(pt);
        else if (id === "jord") this.saetJordFra(pt);
    };
    P.slip = function (id, pt) {
        var gr = this.greb;
        this.greb = null;
        this.overPlads = null;
        if (!gr || !/^ord-/.test(id)) return;
        var o = this.ordAf(id);
        if (!gr.flyttet) {
            /* Et klik paa et ord vaelger det (gul ring), og et klik paa en plads saetter det */
            this.valgt = this.valgt === o.id ? null : o.id;
            this.hjem(o);
            return;
        }
        /* Tilgivende: baade musen og ordets midte kan ramme pladsen */
        var p = this.pladsVed(pt) || this.pladsVed(this.ordMidte(o));
        if (p) this.proev(o, p); else { this.valgt = null; this.hjem(o); }
    };
    P.klik = function (id) {
        if (/^plads-/.test(id || "") && this.valgt) { this.proev(this.ordAf(this.valgt), this.pladsAf(id)); return; }
        if (/^plads-/.test(id || "") && this.motor) this.motor.sceneFejl("Træk et fagord fra bakken hen på pladsen.");
    };

    P.sted = function (id) {
        var g = this.geo(), G = g.G, r;
        if (id === "bakke") { r = this.bakkeR(); r.side = "under"; return r; }
        if (/^ord-/.test(id || "")) { var o = this.ordAf(id); return o ? this.ordR(o) : null; }
        if (/^plads-/.test(id || "")) { var p = this.pladsAf(id); return p ? p.boks : null; }
        if (id === "sol") return { x: g.sol.x - G.solR, y: g.sol.y - G.solR, b: 2 * G.solR, h: 2 * G.solR, side: "venstre", luft: 8 };
        if (id === "person") {
            var pc = this.personMidte(g), rr = 21 * G.s;
            return { x: pc.x - rr, y: pc.y - rr, b: 2 * rr, h: 2 * rr, side: "venstre" };
        }
        if (id === "jord") {
            var E = this.jordPos();
            return { x: E.x - 24, y: E.y - 30, b: 48, h: 60, side: E.y < BANE.cy ? "over" : "under" };
        }
        if (id === "udsigt") return UDSIGT;
        if (id === "tavle") return TAVLE;
        if (id === "bane") return { x: BANE.cx - BANE.a - 30, y: BANE.cy - BANE.b - 30, b: 2 * BANE.a + 60, h: 2 * BANE.b + 60 };
        r = this.rekt[id];
        return r ? { x: r.x, y: r.y, b: r.b, h: r.h } : null;
    };

    P.iGang = function () {
        if (this.greb) return true;
        for (var k in this.tw) if (this.tw.hasOwnProperty(k)) return true;
        for (var i = 0; i < this.ord.length; i++) if (this.ord[i].anim) return true;
        return false;
    };

    P.opdater = function (dt) {
        this.tid += dt;
        for (var k in this.tw) {
            if (!this.tw.hasOwnProperty(k)) continue;
            var w = this.tw[k], foer = this.dag();
            w.t += dt;
            this[k] = w.fra + (w.til - w.fra) * NK.blod(w.t / w.T);
            if (w.t >= w.T) {
                this[k] = w.til;
                delete this.tw[k];
                if (k === "lam") this.lam = ((this.lam % 360) + 360) % 360;
            }
            if (k === "lam" && this.graf) this.markerDage(foer, this.dag());
        }
        this.ord.forEach(function (o) {
            var a = o.anim;
            if (!a) return;
            a.t += dt;
            var u = NK.blod(a.t / a.T);
            o.x = NK.lerp(a.fx, a.tx, u);
            o.y = NK.lerp(a.fy, a.ty, u);
            if (a.t >= a.T) { o.x = a.tx; o.y = a.ty; o.anim = null; }
        });
    };

    /* ================================================================================= */
    /* Tegningen                                                                         */
    /* ================================================================================= */
    P.tegn = function (ctx, tid, over) {
        this.rekt = {};
        /* Rummet med banen og Jorden: solstraalerne stopper ved kanten */
        ctx.save();
        rundt(ctx, RUM.x, RUM.y, RUM.b, RUM.h, 14);
        ctx.clip();
        this.tegnRum(ctx);
        if (this.fane !== 1) this.tegnBane(ctx, over);
        var g = this.geo();
        this.tegnGlobus(ctx, g, over);
        if (!this.etiketter()) this.tegnPladser(ctx, g);
        ctx.restore();
        if (this.fane === 1 && !this.etiketter() && this.loseOrd().length) this.tegnBakke(ctx);
        if (this.tavle && (this.tavle.formel || this.tavle.live || this.tavle.linjer.length)) this.tegnTavle(ctx);
        if (this.graf) this.tegnGraf(ctx);
        else if (this.udsigt) this.tegnUdsigt(ctx);
        if (this.fane === 1 && !this.etiketter()) this.tegnOrd(ctx, over);
        if (this.om) { var r = this.sted(this.om); if (r) omRing(ctx, r, 6); }
    };

    /* Rummet bag Jorden og banen: moerkt med stjerner, der staar stille */
    P.tegnRum = function (ctx) {
        ctx.save();
        var g = ctx.createLinearGradient(0, 0, 0, 400);
        g.addColorStop(0, "#0b1020");
        g.addColorStop(1, "#111a30");
        ctx.fillStyle = g;
        rundt(ctx, RUM.x, RUM.y, RUM.b, RUM.h, 14);
        ctx.fill();
        if (klar("rum")) {
            /* ChatGPT-stjernehimlen dækker rummet (beskåret i midten) */
            var im = BIL.rum, sk = Math.max(RUM.b / im.naturalWidth, RUM.h / im.naturalHeight);
            var bw = im.naturalWidth * sk, bh = im.naturalHeight * sk;
            ctx.drawImage(im, RUM.x + (RUM.b - bw) / 2, RUM.y + (RUM.h - bh) / 2, bw, bh);
            ctx.restore();
            return;
        }
        STJERNER.forEach(function (s) {
            ctx.globalAlpha = s.a;
            ctx.fillStyle = "#dfe8ff";
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    };

    /* ----- Jorden med personen (figur 4.9) ---------------------------------------------- */
    P.tegnGlobus = function (ctx, g, over) {
        var G = g.G, c = g.c, R = g.R, mig = this;
        var vis = function (del) { return mig.stat(del) !== "skjult"; };
        var solVis = vis("sol");
        var rL = 0.42 * R, rB = 0.45 * R, rD = 0.86 * R, rD0 = 0.58 * R;
        var Lr = this.Lr(), d = g.d, b = S.beta(Lr, d);
        var hA = g.side === "nord" ? g.L + 90 : g.L - 90;    /* horisonten paa solens side */

        /* Solstraalerne: parallelle linjer fra solen. De, der rammer Jorden, stopper ved overfladen */
        if (solVis) this.tegnStraaler(ctx, g);

        /* Gule felter om de dele, der mangler et fagord (Byg figuren) */
        if (!this.etiketter()) this.aabnePladser().forEach(function (p) { mig.tegnOmr(ctx, g, p.del, rL, rB, rD); });

        /* Jorden */
        ctx.save();
        ctx.beginPath();
        ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
        ctx.clip();
        if (klar("jorden")) {
            /* ChatGPT-kloden: Nordpolen opad, Amerika i midten og Danmark ved højre rand.
               Ved Sydney er kloden set fra Det Indiske Ocean, så Australien står ved randen */
            var rr = R / MAAL.jorden.r / 2, kl = this.maerke && this.maerke.klode === "oest" && klar("jorden_oest") ? BIL.jorden_oest : BIL.jorden;
            ctx.drawImage(kl, c.x - rr, c.y - rr, 2 * rr, 2 * rr);
        } else {
            var jg = ctx.createRadialGradient(c.x + R * 0.3, c.y - R * 0.35, R * 0.1, c.x, c.y, R * 1.05);
            jg.addColorStop(0, "#5aa8e2");
            jg.addColorStop(1, "#1d4b82");
            ctx.fillStyle = jg;
            ctx.fillRect(c.x - R, c.y - R, 2 * R, 2 * R);
            /* Svage breddekredse, saa Jorden ligner en globus */
            [-60, -30, 30, 60].forEach(function (lat) {
                kreds(ctx, c.x, c.y - R * Math.sin(lat * RAD), R * Math.cos(lat * RAD), "rgba(255, 255, 255, 0.16)", 1, "rgba(255, 255, 255, 0.07)");
            });
        }
        if (solVis) {
            /* Nattesiden vender vaek fra solen. En blød overgang, så skyggegrænsen ikke
               ligner en vinkel eller en linje i figuren */
            ctx.translate(c.x, c.y);
            ctx.rotate(-d * RAD);
            var ng = ctx.createLinearGradient(-R, 0, R, 0);
            ng.addColorStop(0, "rgba(3, 7, 20, 0.62)");
            ng.addColorStop(0.42, "rgba(3, 7, 20, 0.5)");
            ng.addColorStop(0.56, "rgba(3, 7, 20, 0)");
            ctx.fillStyle = ng;
            ctx.fillRect(-R - 2, -R - 2, 2 * R + 4, 2 * R + 4);
        }
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = "rgba(190, 220, 255, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        /* Aekvator: kredsen midt paa Jorden og dens plan ud til personens side */
        if (vis("aekv")) {
            var fae = this.farve("aekv", "rgba(233, 238, 244, 0.9)");
            kreds(ctx, c.x, c.y, R, fae, 2.2, "rgba(233, 238, 244, 0.3)", [8, 6]);
            streg(ctx, c, { x: c.x + R, y: c.y }, fae, 1.5);
        }
        /* Jordaksen med N og en lille pil for Jordens rotation */
        if (vis("akse")) {
            var fa = this.farve("akse", F.LYS), top = c.y - R - 44, bund = c.y + R + 26;
            streg(ctx, { x: c.x, y: top }, { x: c.x, y: bund }, fa, 2.5);
            ctx.save();
            ctx.strokeStyle = fa;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(c.x, top + 14, 13, 4.5, 0, 0.15 * Math.PI, 1.85 * Math.PI);
            ctx.stroke();
            ctx.restore();
            pilehoved(ctx, { x: c.x + 12.4, y: top + 14 - 1.5 }, { x: 0.3, y: 1 }, 7, fa);
            tekst(ctx, "N", c.x, top - 12, 16, fa, "center", "700");
        }
        /* Parallellen gennem personen (aekvators plan) */
        if (vis("par")) streg(ctx, g.P, { x: g.P.x + G.par, y: g.P.y }, "rgba(233, 238, 244, 0.8)", 1.8, [6, 5]);

        /* Breddegraden L: radius og vinkel ved centrum */
        if (vis("L")) {
            var fL = this.farve("L", F.L), wP = R * Math.cos(g.L * RAD);
            /* Breddekredsen gennem personen: alle steder med samme breddegrad */
            kreds(ctx, c.x, g.P.y, wP, fL, 2.4, this.stat("L") === "graa" ? "rgba(114, 123, 136, 0.5)" : "rgba(255, 159, 67, 0.45)");
            streg(ctx, c, g.P, fL, 2.2);
            vinkelFlade(ctx, c, 0, rL, 0, g.L, fL);
        }
        /* Deklinationen δ: mellem parallellen og solstraalen */
        if (vis("d") && Math.abs(d) > 0.05) vinkelFlade(ctx, g.P, rD0, rD, 0, d, this.farve("d", F.D));
        /* Solhoejden β: mellem horisonten og solstraalen */
        if (vis("b") && b > 0.05) vinkelFlade(ctx, g.P, 0, rB, hA, d, this.farve("b", F.B));
        /* Horisonten (tangenten) og den rette vinkel */
        if (vis("horisont")) {
            var fh = this.farve("horisont", F.HOR);
            streg(ctx, { x: g.P.x - G.tan * g.th.x, y: g.P.y - G.tan * g.th.y }, { x: g.P.x + G.tan * g.th.x, y: g.P.y + G.tan * g.th.y }, fh, 5);
            var k = 9, a1 = { x: g.P.x + k * g.rh.x, y: g.P.y + k * g.rh.y };
            ctx.save();
            ctx.strokeStyle = this.farve("horisont", "rgba(233, 238, 244, 0.8)");
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(a1.x, a1.y);
            ctx.lineTo(a1.x + k * g.th.x, a1.y + k * g.th.y);
            ctx.lineTo(g.P.x + k * g.th.x, g.P.y + k * g.th.y);
            ctx.stroke();
            ctx.restore();
        }
        /* Solstraalen til personen */
        if (solVis) streg(ctx, g.P, { x: g.P.x + G.straale * g.u.x, y: g.P.y + G.straale * g.u.y }, "rgba(255, 220, 110, 0.95)", 2.2, [7, 5]);
        if (solVis && this.fane === 1) this.tegnSol(ctx, g.sol, G.solR, over === "sol");

        /* Personen og et markeret sted (Danmark) */
        if (this.maerke) this.tegnMaerke(ctx, g);
        /* ChatGPT-personen er slank, så den står lidt større på kloden end den tegnede */
        tegnPerson(ctx, g.P.x, g.P.y, (90 - g.L) * RAD, G.s * (klar("person") ? 1.2 : 1), g.side === "nord");
        if (over === "person") {
            var pm = this.personMidte(g);
            ctx.save();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, 22 * G.s, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        if (this.etiketter()) this.tegnEtiketter(ctx, g, rL, rB, rD);
        else if (this.vis.L !== "ingen") {
            /* Fane 1, Formlen: tallet L ved centrum, saa eleven kan se, at β + L = 90° */
            var mL1 = pkt(g.c, rL + 28, Math.max(g.L / 2, 12));
            this.vaerdi(ctx, "L", "L", S.grad(this.Lr()), mL1.x, mL1.y, F.L);
        }
    };

    P.tegnStraaler = function (ctx, g) {
        var G = g.G, R = g.R, n = { x: Math.sin(g.d * RAD), y: Math.cos(g.d * RAD) };
        var oP = (g.P.x - g.c.x) * n.x + (g.P.y - g.c.y) * n.y, sp = 0.36 * R, t1 = G.D - G.solR * 0.6;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 213, 74, 0.38)";
        ctx.fillStyle = "rgba(255, 213, 74, 0.5)";
        ctx.lineWidth = 1.6;
        for (var k = -4; k <= 4; k++) {
            var o = oP + k * sp;
            if (k === 0 || Math.abs(o) > R * 1.2) continue;
            var t0 = Math.abs(o) < R ? Math.sqrt(R * R - o * o) : -R * 0.2;
            var a = { x: g.c.x + o * n.x + t1 * g.u.x, y: g.c.y + o * n.y + t1 * g.u.y };
            var e = { x: g.c.x + o * n.x + t0 * g.u.x, y: g.c.y + o * n.y + t0 * g.u.y };
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(e.x, e.y);
            ctx.stroke();
            var m = { x: NK.lerp(a.x, e.x, 0.55), y: NK.lerp(a.y, e.y, 0.55) };
            pilehoved(ctx, m, { x: -g.u.x, y: -g.u.y }, 8, "rgba(255, 213, 74, 0.55)");
        }
        ctx.restore();
    };

    P.tegnSol = function (ctx, s, r, over) {
        ctx.save();
        if (klar("sol")) {
            /* ChatGPT-solen: skiven har radius r, gløden fylder resten af billedet */
            var rr = r / MAAL.sol.r / 2;
            ctx.drawImage(BIL.sol, s.x - rr, s.y - rr, 2 * rr, 2 * rr);
            if (over) {
                ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(s.x, s.y, r + 6, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
            return;
        }
        var gl = ctx.createRadialGradient(s.x, s.y, r * 0.6, s.x, s.y, r * 2.3);
        gl.addColorStop(0, "rgba(255, 210, 80, 0.38)");
        gl.addColorStop(1, "rgba(255, 210, 80, 0)");
        ctx.fillStyle = gl;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 2.3, 0, Math.PI * 2);
        ctx.fill();
        var sg = ctx.createRadialGradient(s.x - r * 0.3, s.y - r * 0.3, r * 0.1, s.x, s.y, r);
        sg.addColorStop(0, "#fff8cf");
        sg.addColorStop(0.55, "#ffd54a");
        sg.addColorStop(1, "#f29a2e");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
        if (over) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(s.x, s.y, r + 6, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    };

    P.tegnMaerke = function (ctx, g) {
        var m = this.maerke, q = pkt(g.c, g.R, m.L);
        /* Staar personen paa stedet, staar breddegraden allerede ved L */
        var paa = this.etiketter() && Math.abs(this.Lr() - m.L) < 0.6;
        ctx.save();
        ctx.fillStyle = "#ffdf6b";
        ctx.strokeStyle = "#3a2e08";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        var t = pkt(g.c, g.R - 12, m.L);
        if (!paa) tekst(ctx, m.navn, t.x - 4, t.y + (m.L >= 0 ? 4 : -4), 14, "#ffe9a3", "right", "600", true);
    };

    /* Navne og tal paa figuren (fane 2 og 3, og fri leg) */
    P.tegnEtiketter = function (ctx, g, rL, rB, rD) {
        var G = g.G, c = g.c, R = g.R, Lr = this.Lr(), d = g.d, b = S.beta(Lr, d);
        tekst(ctx, "Ækvator", c.x - R - 8, c.y, 14, "rgba(233, 238, 244, 0.85)", "right", "500", true);
        /* Horisont kun paa den store Jord (fane 1). Paa den lille Jord i fane 2 og 3 er der ikke
           plads ved L og δ, og udsigten viser horisonten */
        if (this.fane === 1) {
            var h = { x: g.P.x + (G.tan + 12) * g.th.x, y: g.P.y + (G.tan + 12) * g.th.y + 12 };
            tekst(ctx, "Horisont", h.x, h.y, 14, F.HOR, "left", "600", true);
        }
        /* L ved centrum, δ ved solstraalen og β som symbol (tallet staar i udsigten) */
        var mL = pkt(c, rL + 34, g.L / 2);
        this.vaerdi(ctx, "L", "L", S.bredde(Lr), mL.x, mL.y, F.L);
        /* δ staar paa den anden side af parallellen end solstraalen, uden for β og horisonten */
        var mD = pkt(g.P, 1.2 * R, d < 0 ? 18 : -12), bD = bredde("δ = " + S.gradFortegn(d), 15, "600") + 18;
        var xD = Math.min(mD.x, RUM.x + RUM.b - 6 - bD / 2), skub = mD.x - xD;   /* ved kanten: lidt laengere vaek fra parallellen */
        this.vaerdi(ctx, "d", "δ", S.gradFortegn(d), xD, mD.y + (d < 0 ? -skub : skub), F.D);
        if (Math.abs(d) > 0.05) { var gD = pkt(g.P, rD + 11, d / 2); tekst(ctx, "δ", gD.x + 4, gD.y, 15, F.D, "center", "700", true); }
        if (b > 0.05) {
            var mB = pkt(g.P, rB + 13, ((g.side === "nord" ? g.L + 90 : g.L - 90) + d) / 2);
            tekst(ctx, "β", mB.x, mB.y, 15, F.B, "center", "700", true);
        }
    };
    /* Et tal i scenen: kun symbolet, "?" eller tallet (R13) */
    P.vaerdi = function (ctx, noegle, sym, vt, x, y, farve, just) {
        var st = this.vis[noegle] || "ingen";
        if (st === "ingen") return;
        var r;
        if (st === "spm") r = pille(ctx, sym + " = ?", x, y, { spm: true, just: just });
        else if (st === "vis") r = pille(ctx, sym + " = " + vt, x, y, { farve: farve, just: just });
        else r = pille(ctx, sym, x, y, { farve: farve, just: just });
        this.rekt[noegle] = r;
    };

    /* Det gule felt om den del, en plads handler om */
    P.tegnOmr = function (ctx, g, del, rL, rB, rD) {
        var G = g.G, c = g.c, R = g.R, d = g.d;
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.32)";
        ctx.fillStyle = "rgba(242, 197, 61, 0.26)";
        ctx.lineCap = "round";
        ctx.lineWidth = 18;
        ctx.beginPath();
        if (del === "akse") { ctx.moveTo(c.x, c.y - R - 40); ctx.lineTo(c.x, c.y + R + 22); ctx.stroke(); }
        else if (del === "aekv") { ctx.ellipse(c.x, c.y, R - 4, (R - 4) * ELL, 0, 0, 2 * Math.PI); ctx.stroke(); }
        else if (del === "horisont") { ctx.moveTo(g.P.x - G.tan * g.th.x, g.P.y - G.tan * g.th.y); ctx.lineTo(g.P.x + G.tan * g.th.x, g.P.y + G.tan * g.th.y); ctx.stroke(); }
        else if (del === "L") { sektor(ctx, c, rL + 12, Math.min(0, g.L) - 4, Math.max(0, g.L) + 4); ctx.fill(); }
        else if (del === "d") { sektor(ctx, g.P, rD + 12, Math.min(0, d) - 4, Math.max(0, d) + 4); ctx.fill(); }
        else if (del === "b") {
            var hA = g.side === "nord" ? g.L + 90 : g.L - 90;
            sektor(ctx, g.P, rB + 12, Math.min(hA, d) - 3, Math.max(hA, d) + 3); ctx.fill();
        }
        ctx.restore();
    };

    /* Hvor stregen fra en plads peger hen */
    P.maalPkt = function (g, del) {
        var G = g.G, c = g.c, R = g.R, d = g.d;
        if (del === "akse") return { x: c.x, y: c.y - R - 22 };
        if (del === "aekv") return { x: c.x - R + 20, y: c.y };
        if (del === "L") return pkt(c, 0.3 * R, g.L / 2);
        if (del === "horisont") return { x: g.P.x + 0.8 * G.tan * g.th.x, y: g.P.y + 0.8 * G.tan * g.th.y };
        if (del === "d") return pkt(g.P, 0.72 * R, d / 2);
        if (del === "b") return pkt(g.P, 0.3 * R, ((g.side === "nord" ? g.L + 90 : g.L - 90) + d) / 2);
        return c;
    };

    /* ----- Fane 1: pladserne, bakken og ordene ------------------------------------------- */
    P.tegnPladser = function (ctx, g) {
        var mig = this, traek = this.greb && /^ord-/.test(this.greb.id) ? this.ordAf(this.greb.id) : null;
        this.pl.forEach(function (p) {
            if (p.lag > mig.lag) return;
            var r = p.boks, m = mig.maalPkt(g, p.del), o = p.sat ? mig.ordAf(p.ord) : null;
            var aaben = !p.sat || (o && o.anim);
            var q = { x: NK.klamp(m.x, r.x, r.x + r.b), y: NK.klamp(m.y, r.y, r.y + r.h) };
            streg(ctx, q, m, aaben ? "rgba(242, 197, 61, 0.95)" : "rgba(233, 238, 244, 0.55)", 2);
            ctx.save();
            ctx.fillStyle = aaben ? "#ffdf6b" : F.LYS;
            ctx.beginPath();
            ctx.arc(m.x, m.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            ctx.save();
            rundt(ctx, r.x, r.y, r.b, r.h, 8);
            if (aaben) {
                var lys = mig.overPlads === p;
                ctx.fillStyle = lys ? "#fff1b8" : F.GUL_L;
                ctx.fill();
                ctx.strokeStyle = F.GUL_K;
                ctx.lineWidth = lys ? 4 : 2.5;
                ctx.stroke();
                ctx.restore();
                if (lys && traek) tekst(ctx, ORD[traek.id].t, r.x + r.b / 2, r.y + r.h / 2 + 1, 16, "rgba(138, 101, 16, 0.55)", "center", "600");
                else if (!p.sat) tekst(ctx, "?", r.x + r.b / 2, r.y + r.h / 2 + 1, 19, F.GUL_M, "center", "700");
            } else {
                ctx.fillStyle = F.PAPIR;
                ctx.fill();
                ctx.strokeStyle = "#a3abb6";
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.restore();
                var w = ORD[p.ord];
                tekst(ctx, w.t + (w.sym ? " " + w.sym : ""), r.x + r.b / 2, r.y + r.h / 2 + 1, 16, F.TEKST, "center", "600");
            }
        });
    };
    P.tegnBakke = function (ctx) {
        papir(ctx, BAKKE);
        tekst(ctx, "Fagord", BAKKE.x + BAKKE.b / 2, BAKKE.y + 24, 16, F.MAT, "center", "600");
        var mig = this;
        this.loseOrd().forEach(function (o) {
            var h = mig.ordHjem(o.i);
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = "rgba(107, 102, 88, 0.35)";
            ctx.lineWidth = 1.5;
            rundt(ctx, h.x, h.y, ORD_B, ORD_H, 9);
            ctx.stroke();
            ctx.restore();
        });
    };
    P.tegnOrd = function (ctx, over) {
        var mig = this, fyldt = this.lagFyldt(this.lag);
        this.ord.forEach(function (o) {
            if (o.sat && !o.anim) return;
            if (!o.sat && fyldt) return;
            var r = mig.ordR(o), greb = mig.greb && mig.greb.id === "ord-" + o.id, valgt = mig.valgt === o.id;
            ctx.save();
            ctx.shadowColor = "rgba(0, 0, 0, " + (greb ? 0.45 : 0.22) + ")";
            ctx.shadowBlur = greb ? 16 : 6;
            ctx.shadowOffsetY = greb ? 6 : 2;
            ctx.fillStyle = "#ffffff";
            rundt(ctx, r.x, r.y, r.b, r.h, 9);
            ctx.fill();
            ctx.restore();
            ctx.save();
            rundt(ctx, r.x, r.y, r.b, r.h, 9);
            ctx.strokeStyle = valgt ? "#e0a91a" : (over === "ord-" + o.id ? "#8a8578" : "#c9c3b3");
            ctx.lineWidth = valgt ? 4 : 1.5;
            ctx.stroke();
            if (valgt) {
                ctx.strokeStyle = "rgba(242, 197, 61, 0.35)";
                ctx.lineWidth = 10;
                ctx.stroke();
            }
            ctx.restore();
            tekst(ctx, ORD[o.id].t, r.x + r.b / 2, r.y + r.h / 2 + 1, 18, F.TEKST, "center", "600");
        });
    };

    /* ----- Tavlen: formlen og regningen linje for linje (R24) ---------------------------- */
    P.tegnTavle = function (ctx) {
        var t = this.tavle, r = TAVLE, y = r.y + 12, mig = this;
        papir(ctx, r);
        if (t.formel) {
            tekst(ctx, "β = 90° − L + δ", r.x + r.b / 2, y + 20, 25, F.TEKST, "center", "600");
            y += 44;
            streg(ctx, { x: r.x + 18, y: y }, { x: r.x + r.b - 18, y: y }, "rgba(107, 102, 88, 0.25)", 1);
            y += 6;
        }
        var linjer = t.live ? [this.liveLinje()] : t.linjer;
        linjer.forEach(function (l, i) {
            if (!l) return;
            tekst(ctx, l.navn, r.x + 18, y + 11, 13.5, F.MAT, "left", "500");
            var px = 19, fuld = l.tekst + (l.tilstand === "vis" ? l.svar : "") , plads = r.b - 36 - (l.tilstand === "vis" ? 0 : 56);
            while (px > 13 && bredde(fuld, px, "500") > plads) px -= 0.5;
            tekst(ctx, l.tekst, r.x + 18, y + 34, px, F.TEKST, "left", "500");
            var x1 = r.x + 18 + bredde(l.tekst, px, "500");
            if (l.tilstand === "vis") tekst(ctx, l.svar, x1, y + 34, px, F.TEKST, "left", "700");
            else {
                var q = { x: x1 + 2, y: y + 20, b: 50, h: 28 };
                ctx.save();
                rundt(ctx, q.x, q.y, q.b, q.h, 6);
                ctx.fillStyle = F.GUL_L;
                ctx.fill();
                ctx.strokeStyle = F.GUL_K;
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.restore();
                tekst(ctx, "?", q.x + q.b / 2, q.y + q.h / 2 + 1, 17, F.GUL_M, "center", "700");
                mig.rekt["tavle-" + i] = q;
            }
            y += 52;
        });
    };
    /* Fri leg: regningen foelger personen og aarstiden */
    P.liveLinje = function () {
        var L = this.Lr(), d = this.delta(), b = S.beta(L, d), side = S.side(L, d);
        if (side === "nord") return { navn: "Solen står mod nord, så β = 90° − (δ − L)", tekst: "β = 90° − " + led(d - L) + " = ", svar: S.grad(b), tilstand: "vis" };
        return { navn: "Ved middag" + (this.fane !== 1 ? " " + S.dato(this.dag()) : ""), tekst: "β = 90° − " + led(L) + " + " + led(d) + " = ", svar: S.grad(b), tilstand: "vis" };
    };

    /* ----- Udsigten ved middag, set skraat oppefra fra oest (Niels 18. dec. 2026) --------
       Foer var udsigten tegnet lige fra siden, og det var svaert at se, om personen saa mod
       syd, og om solen stod i syd eller i oest ("er det 2D?"). Nu staar personen midt paa en
       rund jordplade med Nord, Syd, Oest og Vest, set skraat oppefra fra oest. Nord-syd-linjen
       gaar vandret (Nord til venstre, Syd til hoejre), og Oest vender mod eleven.

       Projektionen er skraa (kabinet): en lodret flade gennem nord-syd-linjen tegnes i sand
       stoerrelse, saa solhoejden β ved middag ses med sin rigtige vinkel. Et punkt (syd, oest,
       op) tegnes i (F0.x + syd, F0.y − op + oest * k), hvor k er pladens hoejde/bredde.
       Solens bane over dagen er en svag prikket bue (fra solopgang til solnedgang). */
    var PLADE = { r: 120, op: 152 };     /* pladens radius og hvor langt nede i udsigten midten staar */
    P.tegnUdsigt = function (ctx) {
        var U = UDSIGT, L = this.Lr(), d = this.delta(), b = S.beta(L, d), side = S.side(L, d);
        var k = MAAL.plade.k, rP = PLADE.r, F0 = { x: U.x + U.b / 2, y: U.y + PLADE.op }, s = side === "nord" ? -1 : 1, Ds = rP;
        function proj(syd, oest, op) { return { x: F0.x + syd, y: F0.y - op + oest * k }; }
        var hp = himmel(b);
        ctx.save();
        rundt(ctx, U.x, U.y, U.b, U.h, 12);
        ctx.clip();
        var hg = ctx.createLinearGradient(0, U.y, 0, U.y + U.h);
        hg.addColorStop(0, hp[0]);
        hg.addColorStop(1, hp[1]);
        ctx.fillStyle = hg;
        ctx.fillRect(U.x, U.y, U.b, U.h);

        /* Staar solen under horisonten, tegnes den bag pladen */
        var sol = proj(s * Ds * Math.cos(b * RAD), 0, Ds * Math.sin(b * RAD));
        if (b <= 0.05 && b > -8) this.tegnSol(ctx, sol, 13, false);
        /* Jordpladen (ChatGPT-figur): toppens ellipse er rP bred og rP * k hoej */
        if (klar("plade")) {
            var pm = BIL.plade, M = MAAL.plade, pb = 2 * rP / (2 * M.rx), ph = pb * pm.naturalHeight / pm.naturalWidth;
            ctx.drawImage(pm, F0.x - M.cx * pb, F0.y - M.cy * ph, pb, ph);
        } else {
            ctx.fillStyle = "#5b3d24";
            ctx.beginPath();
            ctx.ellipse(F0.x, F0.y + 8, rP, rP * k, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#5e8f3e";
            ctx.beginPath();
            ctx.ellipse(F0.x, F0.y, rP, rP * k, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        /* Verdenshjoernerne: nord-syd-linjen vandret, oest-vest-linjen ind i dybden */
        streg(ctx, proj(-rP + 6, 0, 0), proj(rP - 6, 0, 0), "rgba(255, 255, 255, 0.75)", 1.8, [7, 5]);
        streg(ctx, proj(0, rP - 6, 0), proj(0, -rP + 6, 0), "rgba(255, 255, 255, 0.45)", 1.4, [5, 5]);
        /* Navnene staar under linjerne, saa en lav sol og β ikke daekker dem. Vest staar paa
           den side af personen, hvor solen ikke er */
        tekst(ctx, "Nord", F0.x - rP + 8, F0.y + 12, 14, "#ffffff", "left", "700", true);
        tekst(ctx, "Syd", F0.x + rP - 8, F0.y + 12, 14, "#ffffff", "right", "700", true);
        var pO = proj(0, rP - 10, 0), pV = proj(0, -rP + 8, 0);
        tekst(ctx, "Øst", pO.x - 8, pO.y - 1, 13, "#ffffff", "right", "600", true);
        tekst(ctx, "Vest", pV.x - s * 10, pV.y + 3, 12, "rgba(255, 255, 255, 0.85)", s > 0 ? "right" : "left", "600", true);
        this.rekt.skygge = { x: F0.x - 80, y: F0.y - 16, b: 160, h: 32 };

        /* Solens bane over dagen (timevinklen H fra −180° til 180°), kun over horisonten */
        var fi = L * RAD, de = d * RAD;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 232, 140, 0.8)";
        ctx.lineWidth = 2;
        ctx.setLineDash([2, 5]);
        ctx.beginPath();
        var inde = false;
        for (var H = -180; H <= 180; H += 3) {
            var h = H * RAD;
            var op = Math.sin(fi) * Math.sin(de) + Math.cos(fi) * Math.cos(de) * Math.cos(h);
            var syd = Math.sin(fi) * Math.cos(de) * Math.cos(h) - Math.cos(fi) * Math.sin(de);
            var oest = -Math.cos(de) * Math.sin(h);
            if (op < 0) { inde = false; continue; }
            var q = proj(Ds * syd, Ds * oest, Ds * op);
            if (inde) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
            inde = true;
        }
        ctx.stroke();
        ctx.restore();

        /* Skyggen ligger langs nord-syd-linjen, vaek fra solen: personens hoejde / tan β */
        if (b > 0.3) {
            var ls = Math.min(76 / Math.tan(b * RAD), rP - 8), xs = F0.x - s * ls;
            ctx.save();
            ctx.fillStyle = "rgba(12, 24, 10, 0.45)";
            ctx.beginPath();
            ctx.moveTo(F0.x + s * 4, F0.y - 3);
            ctx.lineTo(xs, F0.y - 1.2);
            ctx.lineTo(xs, F0.y + 1.2);
            ctx.lineTo(F0.x + s * 4, F0.y + 3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        /* Solen ved middag staar i den lodrette flade gennem nord-syd-linjen */
        if (b > 0.05) this.tegnSol(ctx, sol, 13, false);
        if (b > 0.05) {
            streg(ctx, F0, sol, "rgba(255, 226, 120, 0.95)", 2, [6, 5]);
            var a0 = s > 0 ? 0 : 180, a1 = s > 0 ? b : 180 - b;
            ctx.save();
            ctx.globalAlpha = 0.32;
            ctx.fillStyle = F.B;
            sektor(ctx, F0, 52, a0, a1);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = F.B;
            ctx.lineWidth = 3;
            bue(ctx, F0, 52, a0, a1);
            ctx.stroke();
            ctx.restore();
        }
        tegnPerson(ctx, F0.x, F0.y, 0, 2.1, s < 0);
        tekst(ctx, "Middag set fra øst", U.x + 12, U.y + 16, 13.5, "rgba(255, 255, 255, 0.95)", "left", "600", true);
        if (b <= 0.05) tekst(ctx, b < -0.05 ? "Solen står ikke op" : "Solen står i horisonten", F0.x, U.y + 44, 16, "#ffe9a3", "center", "600", true);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 1.5;
        rundt(ctx, U.x, U.y, U.b, U.h, 12);
        ctx.stroke();
        ctx.restore();
        /* Tallet ved buen, eller oeverst, naar solen ikke staar op */
        var vb = b < 24 ? 34 : b / 2;   /* ved lav sol staar tallet over buen, ikke ved solen */
        var lp = b > 0.05 ? pkt(F0, 84, s > 0 ? vb : 180 - vb) : { x: F0.x + 96, y: U.y + 74 };
        if (b > 0.05) lp.x = NK.klamp(lp.x, U.x + 70, U.x + U.b - 70);
        this.vaerdi(ctx, "b", "β", S.grad(b), lp.x, lp.y, F.B);
    };

    /* ----- Grafen: solhoejden ved middag i Danmark hele aaret (fane 2) ------------------- */
    P.tegnGraf = function (ctx) {
        var U = UDSIGT, gr = this.graf, mig = this;
        papir(ctx, U);
        var x0 = U.x + 50, x1 = U.x + U.b - 64, y0 = U.y + U.h - 30, y1 = U.y + 44;
        function X(n) { return x0 + (n - 1) / 364 * (x1 - x0); }
        function Y(b) { return y0 - b / 70 * (y0 - y1); }
        tekst(ctx, "Solhøjden β ved middag i Danmark", U.x + 16, U.y + 18, 14, F.TEKST, "left", "600");
        ctx.save();
        ctx.strokeStyle = "rgba(29, 36, 51, 0.12)";
        ctx.lineWidth = 1;
        [0, 20, 40, 60].forEach(function (v) {
            ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.stroke();
            tekst(ctx, v + "°", x0 - 8, Y(v), 12.5, F.MAT, "right", "500");
        });
        ctx.restore();
        streg(ctx, { x: x0, y: y0 }, { x: x1, y: y0 }, F.TEKST, 1.5);
        streg(ctx, { x: x0, y: y0 }, { x: x0, y: y1 - 6 }, F.TEKST, 1.5);
        var M = "JFMAMJJASOND", start = 1;
        [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach(function (dg, i) {
            tekst(ctx, M[i], X(start + dg / 2), y0 + 14, 12.5, F.MAT, "center", "500");
            start += dg;
        });
        var punkter = [];
        for (var n = 1; n <= 365; n++) if (gr.dage[n]) punkter.push({ n: n, b: S.beta(56, S.deltaAfDag(n)) });
        if (this.grafFaerdig()) {
            ctx.save();
            ctx.strokeStyle = F.B_M;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            punkter.forEach(function (p, i) { if (i) ctx.lineTo(X(p.n), Y(p.b)); else ctx.moveTo(X(p.n), Y(p.b)); });
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.save();
            ctx.fillStyle = F.B_M;
            punkter.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p.n), Y(p.b), 2.2, 0, Math.PI * 2); ctx.fill(); });
            ctx.restore();
        }
        /* Dagen lige nu */
        var nu = this.dag(), bn = S.beta(56, this.delta());
        ctx.save();
        ctx.fillStyle = "#e05446";
        ctx.beginPath();
        ctx.arc(X(nu), Y(bn), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        /* Hoejeste og laveste solhoejde */
        if (gr.dage[172]) tekst(ctx, "57,5°", X(172), Y(57.5) - 13, 13.5, F.B_M, "center", "700");
        if (gr.dage[355]) tekst(ctx, "10,5°", X(355) - 6, Y(10.5) + 13, 13.5, F.B_M, "right", "700");
        if (gr.forskel !== "ingen" && gr.dage[172] && gr.dage[355]) {
            var xb = x1 + 22;
            streg(ctx, { x: X(172), y: Y(57.5) }, { x: xb, y: Y(57.5) }, "rgba(29, 36, 51, 0.45)", 1.2, [4, 4]);
            streg(ctx, { x: X(355), y: Y(10.5) }, { x: xb, y: Y(10.5) }, "rgba(29, 36, 51, 0.45)", 1.2, [4, 4]);
            streg(ctx, { x: xb, y: Y(57.5) + 7 }, { x: xb, y: Y(10.5) - 7 }, F.TEKST, 1.8);
            pilehoved(ctx, { x: xb, y: Y(57.5) }, { x: 0, y: -1 }, 8, F.TEKST);
            pilehoved(ctx, { x: xb, y: Y(10.5) }, { x: 0, y: 1 }, 8, F.TEKST);
            var ym = (Y(57.5) + Y(10.5)) / 2;
            this.rekt["graf-forskel"] = gr.forskel === "spm" ? pille(ctx, "?", xb, ym, { spm: true, px: 16 }) : pille(ctx, "47°", xb, ym, { bg: F.PAPIR, farve: F.TEKST, kant: "#a3abb6", px: 14 });
        }
        void mig;
    };

    /* ----- Jordens bane om Solen (fane 2 og 3) ------------------------------------------- */
    P.tegnBane = function (ctx, over) {
        var B = BANE, n = this.dag(), mig = this;
        ctx.save();
        ctx.strokeStyle = "rgba(200, 215, 240, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(B.cx, B.cy, B.a, B.b, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        /* Retningen i banen (mod uret set fra nord) */
        var f = 300 * RAD, pa = { x: B.cx + B.a * Math.cos(f), y: B.cy - B.b * Math.sin(f) };
        pilehoved(ctx, pa, { x: -B.a * Math.sin(f), y: -B.b * Math.cos(f) }, 10, "rgba(200, 215, 240, 0.8)");
        /* De fire pladser */
        S.MARK.forEach(function (m) {
            var p = mig.banePkt(m.lam), her = m.n === n;
            ctx.save();
            ctx.fillStyle = her ? "#ffdf6b" : "rgba(200, 215, 240, 0.8)";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            var y = m.id === "foraar" ? p.y - 62 : p.y + 40;
            if (m.id === "efteraar") y = p.y + 44;
            /* Navnene ved banens yderpunkter holdes inde i rummet */
            var xm = NK.klamp(p.x, RUM.x + 70, RUM.x + RUM.b - 66);
            tekst(ctx, m.navn, xm, y, 14, her ? "#ffe9a3" : F.LYS, "center", her ? "700" : "600", true);
            tekst(ctx, m.dato.replace("september", "sept.").replace("december", "dec."), xm, y + 16, 13, her ? "#ffe9a3" : "rgba(233, 238, 244, 0.75)", "center", "500", true);
        });
        this.tegnSol(ctx, { x: B.cx, y: B.cy }, 22, false);
        /* Jorden med nattesiden og den skraa akse */
        var E = this.jordPos(), re = 15 + 3 * (E.y - B.cy) / B.b;
        ctx.save();
        if (klar("jorden")) {
            /* Samme ChatGPT-klode som den store, drejet, saa Nordpolen hælder 23,5° som aksen */
            ctx.save();
            ctx.translate(E.x, E.y);
            ctx.rotate(S.EPS * RAD);
            var rj = re / MAAL.jorden.r / 2;
            ctx.drawImage(BIL.jorden, -rj, -rj, 2 * rj, 2 * rj);
            ctx.restore();
        } else {
            var jg = ctx.createRadialGradient(E.x - re * 0.3, E.y - re * 0.3, re * 0.1, E.x, E.y, re);
            jg.addColorStop(0, "#6bb6ec");
            jg.addColorStop(1, "#1f5390");
            ctx.fillStyle = jg;
            ctx.beginPath();
            ctx.arc(E.x, E.y, re, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.translate(E.x, E.y);
        ctx.rotate(Math.atan2(B.cy - E.y, B.cx - E.x));
        ctx.fillStyle = "rgba(3, 7, 20, 0.55)";
        ctx.beginPath();
        ctx.arc(0, 0, re, Math.PI / 2, Math.PI * 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        var ax = { x: Math.sin(S.EPS * RAD), y: -Math.cos(S.EPS * RAD) }, la = re + 10;
        streg(ctx, { x: E.x - la * ax.x, y: E.y - la * ax.y }, { x: E.x + la * ax.x, y: E.y + la * ax.y }, F.LYS, 2);
        tekst(ctx, "N", E.x + (la + 8) * ax.x, E.y + (la + 8) * ax.y, 12, F.LYS, "center", "700", true);
        if (over === "jord") {
            ctx.save();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(E.x, E.y, re + 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        tekst(ctx, S.dato(n), B.cx, 366, 20, F.LYS, "center", "600", true);
        this.rekt.dato = { x: B.cx - 80, y: 352, b: 160, h: 28 };
    };

    NK.SimSol = SimSol;
}());
