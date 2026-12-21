/* =====================================================================
   sim_krystal.js - fane 1 (Opløsningen) paa faelles/opgavemotor.js

   Runde T32 (8. dec. 2026, generation 3). Til venstre staar et
   baegerglas paa en varmeplade med termometer og en krukke (eller en
   morter) ved siden af. Lupen over kornet i glasset viser udsnittet til
   hoejre, ion for ion: vandmolekylerne finder en ion i overfladen, vender
   den rigtige ende ind mod den, og naar fire har fat, river de den loes og
   bliver siddende om den som dens vandskal.

   Fysikken er den samme som i anden generation (git foer 8. dec. 2026,
   js/sim_oploes.js). Det nye:
     * scenen staar i motorens faste maal (1200 x 400) uden panel
     * kornet kommer foerst i vandet, naar eleven klikker paa krukken,
       og lupen kommer foerst frem, naar kornet ligger paa bunden (R13)
     * omroeringen knuser ikke laengere krystallen (det laerte eleven
       noget forkert). Den goer vandet hurtigere. Knust salt laves i
       morteren (opgave 4)
     * varmeknappen gaar slukket -> varm -> max -> slukket; koldt vand
       er vaek. Overkogningen paa max er der stadig, men uden Kemichael
     * et lille papir "Opløst efter" samler tiderne
     * opløsningsskemaet staar stort oeverst i lupen i opgave 2
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var T = NK.Tegn;
    var S = NK.Sprites;

    var PAAKRAEVET = 4;          /* saa mange skal have fat, foer ionen slipper */
    var RAEKKER = 5;
    var MAKS_HOLD = 4;           /* hold af vandmolekyler, der kan arbejde paa én gang */
    var MAKS_SYNLIGE = 6;        /* frie ioner i lupen, foer de aeldste driver videre ud i glasset */
    var FART_ENHED = 34;         /* hastighederne er afstemt til en celle paa 34 px */
    var KOGE_OVER_SEK = 30;      /* saa laenge paa max, foer opløsningen koger over */
    var SLUKKET = -2.2;          /* knappernes vinkel, naar de er slukket */
    var LUNKENT_SEK = 25;        /* maalt for NaCl i lunkent vand uden omroering (README) */

    /* De fire pladser om en ion ligger alle paa den aabne side af den. */
    var PLADS_VINKLER = [-0.95, -0.32, 0.32, 0.95];

    /* Varmeknappen: slukket (lunkent vand fra hanen) -> varm -> max */
    var TEMPERATURER = [
        { id: "lunken", temp: 20,  gloed: 0,    knap: SLUKKET },
        { id: "varm",   temp: 70,  gloed: 0.75, knap: 0.4 },
        { id: "max",    temp: 100, gloed: 1,    knap: 2.2 }
    ];
    function temperatur(id) {
        for (var i = 0; i < TEMPERATURER.length; i++) if (TEMPERATURER[i].id === id) return TEMPERATURER[i];
        return TEMPERATURER[0];
    }
    /* Vandmolekylernes fart efter temperaturen (20 °C: 1, 70 °C: 1,95, 100 °C: 2,1) */
    function fartVed(t) {
        if (t <= 20) return 1;
        if (t <= 70) return 1 + (t - 20) / 50 * 0.95;
        return 1.95 + (t - 70) / 30 * 0.15;
    }

    function frac(v) { return v - Math.floor(v); }

    /* Morteren knuser kornet i tre snit. Hvert snit deler de stykker, der
       er, efter ionens plads i gitteret (k = antal kolonner). */
    var SNIT = [
        { del: function (o, k) { return o.c < k / 2; } },
        { del: function (o) { return o.r < 2; } },
        { del: function (o, k) { return (o.c % (k / 2)) < k / 4; } }
    ];

    /* Scenens faste maal (motoren skalerer det hele som én helhed) */
    var BORD = 372;
    var ZOOM = { x: 418, y: 4, b: 774, h: 362 };
    var KRUKKE = { x: 34, y: BORD - 116, b: 90, h: 116 };
    var MORTER = { x: 10, y: BORD - 65, b: 132, h: 66 };
    var TIDER = { x: 4, y: 6, b: 150 };
    var LEX = "'Lexend', 'Segoe UI', sans-serif";
    var PAPIR = "#fbfaf6", PAPIR_KANT = "#d9d4c6", BLAEK = "#1d2433", BLAEK_SVAG = "#4a5160";
    var FRI_SALTE = ["NaCl", "KNO3", "CaCl2", "CuSO4", "CaCO3", "AgCl"];

    /* Fotoene i foto/ (morteren, pistillen og saltet); null, til fotoet er hentet */
    var BILLEDER = {};
    NK.bil = NK.bil || function (navn) {
        var b = BILLEDER[navn];
        if (!b) { b = BILLEDER[navn] = new Image(); b.src = "foto/" + navn + ".webp?v=19dec"; }
        return b.complete && b.naturalWidth ? b : null;
    };
    NK.bil("morter"); NK.bil("pistil");

    /* Saltkrystallerne i glasset, i luften og i morteren er fotos: én hel
       krystal og seks stykker til knust salt. Farvede salte (CuSO₄) toenes med
       saltets pulverfarve. Den tegnede sekskant er reserve, til billedet er hentet. */
    var STYKKER = 6;
    NK.bil("krystal"); NK.bil("bundfald"); NK.bil("saltfyld");
    for (var nr = 1; nr <= STYKKER; nr++) NK.bil("krystal_stykke" + nr);
    var TONET = {};
    function krystalBillede(navn, farve) {
        var im = NK.bil(navn);
        if (!im || !farve) return im;
        var noegle = navn + farve;
        if (TONET[noegle]) return TONET[noegle];
        var c = document.createElement("canvas");
        c.width = im.naturalWidth;
        c.height = im.naturalHeight;
        var x = c.getContext("2d");
        x.drawImage(im, 0, 0);
        x.globalCompositeOperation = "multiply";
        x.fillStyle = farve;
        x.fillRect(0, 0, c.width, c.height);
        x.globalCompositeOperation = "destination-in";
        x.drawImage(im, 0, 0);
        TONET[noegle] = c;
        return c;
    }
    NK.tonBillede = krystalBillede;

    /* Saltet i en krukke: fotoet saltfyld klippet ind i
       rektanglet. Billedet svarer til 140 enheder i bredden, saa kornene er
       lige store i alle krukker. */
    NK.tegnSaltFyld = function (ctx, salt, x, y, b, h, r) {
        var im = krystalBillede("saltfyld", salt.pulver || null);
        if (!im) return false;
        var k = im.width / 140;
        var sb = Math.min(im.width, b * k), sh = Math.min(im.height, h * k);
        ctx.save();
        NK.rundtRekt(ctx, x, y, b, h, r);
        ctx.clip();
        ctx.drawImage(im, (im.width - sb) / 2, (im.height - sh) / 2, sb, sh, x, y, b, h);
        ctx.restore();
        return true;
    };

    /* Et bundfald eller en lille bunke salt: fotoet bundfald
       med bunden paa linjen fra x0 til x1 og toppen hoejde over. Er bunken
       lav, ses kun toppen af den, saa en lille maengde bliver en lille bunke
       midt paa bunden. */
    NK.tegnSaltBunke = function (ctx, salt, x0, x1, bund, hoejde) {
        var im = krystalBillede("bundfald", salt.pulver || null);
        if (!im) return false;
        if (hoejde <= 0) return true;
        var bredde = x1 - x0, k = Math.max(bredde / im.width, hoejde / im.height);
        var w = im.width * k, h = im.height * k;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, bund - hoejde - 1, bredde, hoejde + 1);
        ctx.clip();
        ctx.drawImage(im, (x0 + x1) / 2 - w / 2, bund - hoejde, w, h);
        ctx.restore();
        return true;
    };

    function stykkeNavn(i) { return "krystal_stykke" + (1 + ((i % STYKKER) + STYKKER) % STYKKER); }
    /* Tegner krystallen med bunden midt paa (cx, bund) og bredden b */
    function tegnKrystal(ctx, navn, salt, cx, bund, b, vinkel) {
        var im = krystalBillede(navn, salt.pulver || null);
        if (!im) return false;
        var h = b * im.height / im.width;
        ctx.save();
        ctx.translate(cx, bund - h / 2);
        if (vinkel) ctx.rotate(vinkel);
        ctx.drawImage(im, -b / 2, -h / 2, b, h);
        ctx.restore();
        return true;
    }

    /* Tiderne, eleven har maalt i dette besoeg (deles af opgaverne) */
    var MAALT = { lunkent: null };

    function SimKrystal() {
        this.bordY = BORD;
        this.tid = 0;
        this.salt = D.salt("NaCl");
        this.nulstil(0, null, {});
    }
    NK.SimKrystal = SimKrystal;
    var P = SimKrystal.prototype;

    NK.SimKrystal.MAALT = MAALT;
    NK.SimKrystal.ZOOM = ZOOM;
    NK.SimKrystal.temperatur = temperatur;

    /* ----- Motorens indgang ----------------------------------------------- */
    P.nulstil = function (nr, tal, o) {
        o = o || {};
        this.o = o;
        this.fri = false;
        this.salt = D.salt(o.salt || "NaCl");
        this.tempValg = temperatur(o.varm ? "varm" : "lunken");
        this.vandTemp = this.tempValg.temp;
        this.omroering = false;
        this.roerStyrke = 0;
        this.roerFase = 0;
        this.knapVarme = this.tempValg.knap;
        this.knapRoer = SLUKKET;
        this.krukkeVis = !o.morter;
        this.morterVis = !!o.morter;
        this.morterT = -1;           /* > -1: morteren er i gang */
        this.kornFlyv = -1;          /* > -1: kornet er paa vej ned i glasset */
        this.kornI = false;
        this.knust = false;
        this.venterPaa = null;       /* en handling venter paa, at noget sker i lupen */
        this.lys = null;
        this.skema = o.skema ? { s: null, aq: null, aktiv: null } : null;
        this.skemaSted = {};
        this.tider = o.tider ? o.tider.map(function (r) { return { navn: r.navn, tid: r.tid === undefined ? null : r.tid, maal: !!r.maal }; }) : null;
        this.byg();
        if (o.start === "korn" || o.start === "oploest") this.springKorn();
        if (o.start === "oploest") this.spolFrem(this.faerdig.bind(this), 90);
    };

    P.friStart = function () {
        this.nulstil(0, null, { salt: "NaCl" });
        this.fri = true;
        this.tider = null;
        this.springKorn();
    };

    P.iGang = function () {
        if (this.kornFlyv >= 0 || this.morterT >= 0) return true;
        if (Math.abs(this.vandTemp - this.tempValg.temp) > 1.5 && this.venterPaa === "varm") return true;
        if (this.kornI && this.venterPaa === "to" && this.frie < 2) return true;
        if (this.kornI && this.venterPaa === "opløst" && this.tilbage() > 0) return true;
        return false;
    };

    P.klik = function (id) {
        if (id === "krukke") this.tilsaetKorn();
        else if (id === "morter") this.knusKorn();
        else if (id === "varme" || id === "roer") this.drejKnap(id);
        else if (/^salt-/.test(id)) {
            this.salt = D.salt(id.slice(5));
            this.byg();
            this.springKorn();
        }
    };

    /* ----- Handlingerne ---------------------------------------------------- */
    P.tilsaetKorn = function () {
        if (this.kornI || this.kornFlyv >= 0) return;
        this.kornFlyv = 0;
    };
    P.springKorn = function () {
        this.kornFlyv = -1;
        this.morterT = -1;
        this.kornI = true;
        this.uret = 0;
        this.slutTid = null;
    };
    P.knusKorn = function () {
        if (this.kornI || this.morterT >= 0) return;
        this.morterT = 0;
    };
    /* Kornet er knust i morteren: alle tre snit paa én gang, stykkerne side om side */
    P.knusAlt = function () {
        while (this.knusTrin < SNIT.length) this.knus();
        this.placerStykker(true);
        this.knust = true;
    };
    P.springKnust = function () {
        if (!this.knust) this.knusAlt();
        this.springKorn();
    };

    P.saetTemp = function (t) { this.tempValg = t; };
    P.saetOmroering = function (til) { this.omroering = !!til; };
    P.drejKnap = function (navn) {
        if (navn === "roer") { this.saetOmroering(!this.omroering); return; }
        var id = this.tempValg.id;
        this.saetTemp(temperatur(id === "lunken" ? "varm" : (id === "varm" ? "max" : "lunken")));
    };

    /* ----- Hvad er under musen, og hvor staar tingene ---------------------------- */
    function inde(pt, r) { return pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h; }
    function chip(i) { return { x: TIDER.x + 6 + (i % 2) * 72, y: TIDER.y + 30 + Math.floor(i / 2) * 36, b: 66, h: 30 }; }

    P.hvad = function (pt) {
        var m = this.makro;
        if (this.fri) for (var i = 0; i < FRI_SALTE.length; i++) if (inde(pt, chip(i))) return "salt-" + FRI_SALTE[i];
        var navne = ["varme", "roer"];
        for (var j = 0; j < navne.length; j++) {
            var k = T.pladeKnap(m.pladeX, m.pladeY, m.pladeB, navne[j]);
            if (Math.hypot(pt.x - k.x, pt.y - k.y) <= Math.max(k.r * 1.7, 18)) return navne[j];
        }
        if (this.krukkeVis && inde(pt, KRUKKE)) return "krukke";
        if (this.morterVis && inde(pt, { x: MORTER.x, y: MORTER.y - 40, b: MORTER.b, h: MORTER.h + 40 })) return "morter";
        return null;
    };

    P.sted = function (id) {
        var m = this.makro;
        if (id === "krukke") return { x: KRUKKE.x, y: KRUKKE.y, b: KRUKKE.b, h: KRUKKE.h, side: "over" };
        if (id === "morter") return { x: MORTER.x, y: MORTER.y - 30, b: MORTER.b, h: MORTER.h + 30, side: "over" };
        if (id === "varme" || id === "roer") {
            var k = T.pladeKnap(m.pladeX, m.pladeY, m.pladeB, id);
            return { x: k.x - k.r - 4, y: k.y - k.r - 4, b: 2 * k.r + 8, h: 2 * k.r + 26, side: "over" };
        }
        if (id === "lup") return { x: ZOOM.x, y: ZOOM.y, b: ZOOM.b, h: ZOOM.h };
        if (this.skemaSted[id]) return this.skemaSted[id];
        var tm = /^tid-(\d)$/.exec(id);
        if (tm) return { x: TIDER.x + TIDER.b - 58, y: TIDER.y + 30 + (+tm[1]) * 26, b: 52, h: 22 };
        return null;
    };

    /* ----- Krystallen ---------------------------------------------------- */
    /* Moensteret gentager sig med p + n felter pr. raekke og er forskudt én
       plads for hver raekke. Med et lige antal felter pr. raekke giver det
       praecis forholdet i formlen: 1:1 bliver et skakbraet, 1:2 bliver to
       negative for hver positiv. */
    P.byg = function () {
        var salt = this.salt;
        var k = salt.p + salt.n;
        var kolonner = k * Math.max(2, Math.round(6 / k));

        this.ioner = [];
        this.optaget = {};           /* "r:c" -> nummeret paa det stykke, ionen sidder i */
        this.kolonner = kolonner;
        this.raekker = RAEKKER;

        for (var r = 0; r < RAEKKER; r++) {
            for (var c = 0; c < kolonner; c++) {
                var positiv = (c + r) % k < salt.p;
                this.ioner.push({
                    r: r, c: c,
                    ion: D.ion(positiv ? salt.kat : salt.an),
                    tilstand: "fast",        /* fast, paavej, fri, ud, vaek */
                    stykke: 0,
                    x: 0, y: 0, hvileX: 0, hvileY: 0,
                    maalX: 0, maalY: 0, vx: 0, vy: 0,
                    baerere: [], reserveret: 0,
                    skal: null, skalfase: 0, alder: 0, alpha: 1,
                    /* Hver ion svinger roligt om sin plads med sin egen fase */
                    svX: Math.random() * Math.PI * 2, svY: Math.random() * Math.PI * 2,
                    svF: 0.8 + Math.random() * 0.4
                });
                this.optaget[r + ":" + c] = 0;
            }
        }

        this.stykker = { 0: { dx: 0, dy: 0, mdx: 0, mdy: 0 } };
        this.stykkeOrden = [0];
        this.naesteStykke = 1;
        this.knusTrin = 0;
        this.roerTid = 0;
        this.knaekUr = 0;

        this.vand = [];
        this.baggrund = [];
        for (var j = 0; j < 30; j++) {
            this.baggrund.push({
                x: Math.random(), y: Math.random(),
                fx: (Math.random() - 0.5) * 12,
                fy: (Math.random() - 0.5) * 12,
                vinkel: Math.random() * Math.PI * 2,
                drej: (Math.random() - 0.5) * 0.5,
                skala: 0.45 + Math.random() * 0.25
            });
        }

        this.bygget = salt.id;
        this.knust = false;
        this.visDelta = true;
        this.frie = 0;
        this.paabegyndt = 0;         /* frie + dem, der er ved at blive revet loes */
        this.uret = 0;               /* hvor laenge opløsningen har staaet paa */
        this.slutTid = null;
        this.pause = false;
        this.pauseUr = 0;
        this.hvil = false;

        /* Kogning og overkogning */
        this.kogeTid = 0;
        this.overkog = 0;            /* 0-1: hvor hoejt skummet staar */
        this.overkogStart = null;
        this.laererKom = false;
        this.vandTab = 0;            /* mL, der er kogt over */
        this.spild = 0;              /* 0-1: det spildte paa varmepladen */
        this.bobler = [];
        this.lupBobler = [];
        this.damp = [];

        this.celle = 0;
        this.layout();
        this.justerHold();
    };

    /* ----- Maal: alt staar fast i scenens 1200 x 400 ------------------------ */
    P.layout = function () {
        var z = this.zoom = { x: ZOOM.x, y: ZOOM.y, b: ZOOM.b, h: ZOOM.h };
        this.overflade = z.y + 4;
        this.gulv = z.y + z.h - 16;
        var celleB = z.b / (2 * this.kolonner + 3);
        var celleH = (z.h * 0.48) / this.raekker;
        this.celle = NK.klamp(Math.min(celleB, celleH), 14, 60);
        this.vandSkala = this.celle / 38;

        var bredde = this.celle * this.kolonner;
        this.gitterX = z.x + (z.b - bredde) / 2 + this.celle / 2;
        this.gitterY = this.gulv - this.celle * this.raekker + this.celle / 2;
        this.gitterTop = this.gitterY - this.celle / 2;

        var luft = this.celle * 1.5;
        this.frit = {
            x0: z.x + luft, x1: z.x + z.b - luft,
            y0: this.overflade + luft,
            y1: Math.max(this.overflade + luft + 20, this.gitterTop - this.celle * 2.3)
        };
        this.fritVand = {
            x0: z.x + this.celle, x1: z.x + z.b - this.celle,
            y0: this.overflade + this.celle,
            y1: Math.max(this.overflade + this.celle + 20, this.gitterTop - this.celle)
        };
        this.layoutMakro();
        for (var i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            o.hvileX = this.gitterX + o.c * this.celle;
            o.hvileY = this.gitterY + o.r * this.celle;
        }
        this.placerStykker(true);
        this.opdaterFrit();
        for (i = 0; i < this.ioner.length; i++) {
            var p = this.ioner[i];
            var st = this.stykker[p.stykke];
            p.x = p.hvileX + st.dx;
            p.y = p.hvileY + st.dy;
        }
    };

    /* Glasset paa varmepladen mellem krukken og lupen */
    P.layoutMakro = function () {
        var MB = S.MAAL.baegerglas, MP = S.MAAL.varmeplade, MT = S.MAAL.termometer;
        var m = {};
        m.bw = 180;
        m.s = m.bw / MB.b;
        m.pladeB = m.bw * 1.2;
        m.pladeH = m.pladeB * MP.h / MP.b;
        m.pladeY = BORD - m.pladeH;
        m.x = 178;
        m.y = m.pladeY - (MB.fod - 3) * m.s;
        m.glasX = m.x + MB.indV * m.s;
        m.glasB = (MB.indH - MB.indV) * m.s;
        m.bund = m.y + MB.bund * m.s;
        m.overflade = m.y + MB.ml100 * m.s;
        m.pladeX = m.x + m.bw / 2 - m.pladeB / 2;
        m.kornX = m.glasX + m.glasB * 0.74;
        m.lupR = m.bw * 0.17;
        m.lupX = m.kornX;
        m.lupY = m.bund - m.lupR * 0.75;
        m.roerX = m.glasX + m.glasB * 0.36;
        m.termoH = (MB.bund - 6 + 14) * m.s;
        m.termoB = m.termoH * MT.b / MT.h;
        m.termoX = m.x + 82 * m.s - m.termoB / 2;
        m.termoY = m.y - 14 * m.s;
        this.makro = m;
    };


    /* Stykkerne af krystallen ligger side om side paa bunden. Et stykke,
       der ikke naar ned til bunden, falder ned ved siden af de andre. */
    P.placerStykker = function (straks) {
        var info = {}, liste = [], id, i;
        for (i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand !== "fast") continue;
            var f = info[o.stykke];
            if (!f) f = info[o.stykke] = { id: o.stykke, minC: 99, maxC: -1, maxR: -1 };
            f.minC = Math.min(f.minC, o.c);
            f.maxC = Math.max(f.maxC, o.c);
            f.maxR = Math.max(f.maxR, o.r);
        }
        for (id in info) {
            if (Object.prototype.hasOwnProperty.call(info, id)) liste.push(info[id]);
        }

        var mig = this, k = this.kolonner, c = this.celle, z = this.zoom;
        liste.forEach(function (f) {
            var midt = (f.minC + f.maxC) / 2;
            var falder = f.maxR < mig.raekker - 1;
            f.noegle = midt + (falder ? (midt < (k - 1) / 2 ? -0.5 : 0.5) : 0);
        });
        liste.sort(function (a, b) { return a.noegle - b.noegle; });

        var total = 0;
        liste.forEach(function (f) { total += (f.maxC - f.minC + 1) * c; });
        var n = liste.length;
        var mellem = n > 1 ? NK.klamp((z.b * 0.9 - total) / (n + 1), 3, c * 1.1) : 0;
        var x = z.x + (z.b - total - mellem * (n - 1)) / 2;

        this.stykkeOrden = [];
        liste.forEach(function (f) {
            var st = mig.stykker[f.id];
            if (!st) st = mig.stykker[f.id] = { dx: 0, dy: 0, mdx: 0, mdy: 0 };
            st.mdx = x - (mig.gitterX + f.minC * c - c / 2);
            st.mdy = (mig.raekker - 1 - f.maxR) * c;
            if (straks) { st.dx = st.mdx; st.dy = st.mdy; }
            x += (f.maxC - f.minC + 1) * c + mellem;
            mig.stykkeOrden.push(f.id);
        });
    };

    /* Det frie vand begynder, hvor krystallen slutter. Bliver krystallen
       lavere, faar de frie ioner mere plads. */
    P.opdaterFrit = function () {
        var top = this.gulv;
        for (var i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand !== "fast") continue;
            var st = this.stykker[o.stykke];
            top = Math.min(top, o.hvileY + (st ? st.mdy : 0) - this.celle / 2);
        }
        this.frit.y1 = Math.max(this.frit.y0 + 20, top - this.celle * 2.3);
        this.fritVand.y1 = Math.max(this.fritVand.y0 + 20, top - this.celle);
    };

    /* ----- Vandmolekylerne -------------------------------------------------- */
    function nytVand() {
        return {
            x: 0, y: 0, hjemX: 0, hjemY: 0,
            vinkel: Math.random() * Math.PI * 2, tilstand: "hjemme",
            maal: null, plads: 0, afX: 0, afY: 0,
            fade: 1                           /* toner op, naar molekylet er nyt et sted */
        };
    }

    /* Hvor langt ud en ion med vandskal fylder. */
    P.skalRadius = function (o) {
        return this.ionRadius(o) + 36 * this.vandSkala;
    };

    /* Et nyt sted at svoemme hen: det bedste af nogle tilfaeldige steder,
       dvs. det sted, der ligger laengst fra ioner med vandskal og fra de
       andre ledige vandmolekyler. */
    P.nytHjem = function (v) {
        var f = this.fritVand || this.frit, mig = this, vs = this.vandSkala || 1;
        var hindringer = [];
        this.ioner.forEach(function (o) {
            if ((o.tilstand === "fri" || o.tilstand === "paavej") && o.skal) {
                hindringer.push({ x: o.x, y: o.y, r: mig.skalRadius(o) });
            }
        });
        this.vand.forEach(function (w) {
            if (w !== v && w.fade > 0.2 && w.tilstand !== "fast") hindringer.push({ x: w.x, y: w.y, r: 22 * vs });
        });
        var bedst = null, bedstPlads = -Infinity;
        for (var n = 0; n < 12; n++) {
            var x = f.x0 + Math.random() * Math.max(10, f.x1 - f.x0);
            var y = f.y0 + Math.random() * Math.max(10, f.y1 - f.y0);
            var plads = Infinity;
            for (var i = 0; i < hindringer.length; i++) {
                plads = Math.min(plads, Math.hypot(x - hindringer[i].x, y - hindringer[i].y) - hindringer[i].r);
            }
            if (plads > bedstPlads) { bedstPlads = plads; bedst = { x: x, y: y }; }
            if (plads > 26 * vs) break;
        }
        v.hjemX = bedst.x;
        v.hjemY = bedst.y;
    };

    /* Et molekyle, der er faerdigt, toner op et nyt sted. Naar det har
       baaret en ion ud, er det de samme molekyler, der bliver siddende om
       ionen (se lavSkal) - der er vand overalt i glasset, og et nyt
       molekyle tager over. */
    P.sendVaek = function (v) {
        this.nytHjem(v);
        v.x = v.hjemX;
        v.y = v.hjemY;
        v.maal = null;
        v.tilstand = "hjemme";
        v.vinkel = Math.random() * Math.PI * 2;
        v.fade = 0;
    };

    P.antalStykker = function () {
        var set = {}, n = 0;
        for (var i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand === "fast" && !set[o.stykke]) { set[o.stykke] = true; n++; }
        }
        return n;
    };

    /* Jo flere stykker, jo flere steder kan vandet tage fat paa én gang:
       to hold pr. stykke, hoejst MAKS_HOLD. Molekyler, der ikke laengere
       er brug for, fjernes kun, mens de ikke arbejder. */
    P.justerHold = function () {
        var hold = NK.klamp(2 * this.antalStykker(), 2, MAKS_HOLD);
        var oensket = hold * PAAKRAEVET;
        while (this.vand.length < oensket) {
            var v = nytVand();
            this.sendVaek(v);
            this.vand.push(v);
        }
        for (var i = this.vand.length - 1; i >= 0 && this.vand.length > oensket; i--) {
            if (this.vand[i].tilstand === "hjemme") this.vand.splice(i, 1);
        }
    };

    /* ----- Hvem kan angribes? --------------------------------------------- */
    /* De sider af en ion, der vender ud mod vandet. Bunden af glasset
       taeller ikke som vand. Retningen er gennemsnittet af de aabne sider. */
    P.aabning = function (o) {
        var s = o.stykke, op = this.optaget, sx = 0, sy = 0, n = 0;
        var tom = function (r, c) {
            var v = op[r + ":" + c];
            return v === undefined || v !== s;
        };
        if (tom(o.r - 1, o.c)) { sy -= 1; n++; }
        if (tom(o.r, o.c - 1)) { sx -= 1; n++; }
        if (tom(o.r, o.c + 1)) { sx += 1; n++; }
        var st = this.stykker[s];
        var underkant = o.hvileY + (st ? st.dy : 0) + this.celle * 1.5;
        if (tom(o.r + 1, o.c) && underkant < this.gulv + 1) { sy += 1; n++; }
        return { n: n, vinkel: (sx === 0 && sy === 0) ? -Math.PI / 2 : Math.atan2(sy, sx) };
    };

    /* Kun ioner i overfladen: en ion inde midt i krystallen er daekket paa
       alle sider, og der er ikke plads til vand omkring den. */
    P.iOverfladen = function (o) {
        return this.aabning(o).n > 0;
    };

    P.maxFrie = function () {
        return D.frieIoner(this.salt, this.vandTemp);
    };

    P.faerdig = function () {
        return this.tilbage() === 0 || this.frie >= this.maxFrie();
    };

    P.tilbage = function () {
        var n = 0;
        for (var i = 0; i < this.ioner.length; i++) if (this.ioner[i].tilstand === "fast") n++;
        return n;
    };

    P.synligeFrie = function () {
        var n = 0;
        for (var i = 0; i < this.ioner.length; i++) if (this.ioner[i].tilstand === "fri") n++;
        return n;
    };

    /* Den ion, der er naermest og allerede har flest vandmolekyler paa vej -
       saa bliver en paabegyndt ion faerdig, i stedet for at mange ioner
       staar halvfaerdige paa én gang. Et nyt hold starter ikke lige ved
       siden af et hold, der er i gang, saa de to hold ikke staar oven i
       hinanden. */
    P.naermesteFrie = function (v) {
        var afstand = this.celle * 1.5;
        var igang = this.ioner.filter(function (o) { return o.tilstand === "fast" && o.reserveret > 0; });
        for (var mangler = PAAKRAEVET - 1; mangler >= 0; mangler--) {
            var bedst = null, bedstAfstand = Infinity;
            for (var i = 0; i < this.ioner.length; i++) {
                var o = this.ioner[i];
                if (o.tilstand !== "fast" || o.reserveret !== mangler) continue;
                if (!this.iOverfladen(o)) continue;
                if (mangler === 0 && igang.some(function (a) { return Math.hypot(a.x - o.x, a.y - o.y) < afstand; })) continue;
                var d = Math.hypot(o.x - v.x, o.y - v.y);
                if (d < bedstAfstand) { bedstAfstand = d; bedst = o; }
            }
            if (bedst) return bedst;
        }
        return null;
    };

    /* ----- Omroeringen ------------------------------------------------------ */
    /* En enkelt hvirvel, der fylder hele lupen: vandet loeber mod hoejre
       foroven og mod venstre forneden. Den er tegnet, saa intet vand
       loeber ud gennem kanterne. */
    P.stroem = function (x, y) {
        var z = this.zoom;
        var W = z.b, H = Math.max(1, this.gulv - z.y);
        var u = (x - z.x) / W, w = (y - z.y) / H;
        var A = 70 * this.roerStyrke;
        return [
            A * Math.sin(Math.PI * u) * Math.cos(Math.PI * w),
            -A * (H / W) * Math.cos(Math.PI * u) * Math.sin(Math.PI * w)
        ];
    };

    /* Ét snit gennem alle stykkerne. De nye stykker starter, hvor det
       gamle laa, og glider saa paa plads. */
    P.knus = function () {
        var snit = SNIT[this.knusTrin++];
        var k = this.kolonner, mig = this;
        var gamle = this.stykker, nye = {}, noegler = {};

        this.ioner.forEach(function (o) {
            if (o.tilstand !== "fast") return;
            var noegle = o.stykke + (snit.del(o, k) ? "a" : "b");
            if (!(noegle in noegler)) {
                var id = mig.naesteStykke++;
                noegler[noegle] = id;
                var g = gamle[o.stykke];
                nye[id] = { dx: g.dx, dy: g.dy, mdx: g.dx, mdy: g.dy };
            }
            o.stykke = noegler[noegle];
            mig.optaget[o.r + ":" + o.c] = o.stykke;
        });

        this.stykker = nye;
        this.placerStykker(false);
        this.knaekUr = 0.6;
        this.justerHold();
    };

    /* ----- Opdatering ------------------------------------------------------ */
    P.opdater = function (dt) {
        this.tid += dt;
        var i, id, z = this.zoom, m = this.makro;

        /* Kornet paa vej fra krukken (eller morteren) ned i glasset */
        if (this.kornFlyv >= 0) {
            this.kornFlyv += dt;
            if (this.kornFlyv >= 1.3) this.springKorn();
        }
        if (this.morterT >= 0) {
            this.morterT += dt;
            if (this.morterT >= 1.4 && !this.knust) this.knusAlt();
            if (this.morterT >= 2.1) { this.morterT = -1; this.kornFlyv = 0.35; }
        }

        this.opdaterKogning(dt);
        this.vandTemp = NK.mod(this.vandTemp, this.tempValg.temp, 1.6, dt);
        this.knapVarme = NK.mod(this.knapVarme, this.tempValg.knap, 12, dt);
        this.knapRoer = NK.mod(this.knapRoer, this.omroering ? 0.9 : SLUKKET, 12, dt);
        this.roerStyrke = NK.mod(this.roerStyrke, this.omroering ? 1 : 0, 1.6, dt);
        this.roerFase += dt * 16 * this.roerStyrke;

        /* Foer kornet er i vandet, staar lupen stille */
        if (!this.kornI) return;

        var fart = fartVed(this.vandTemp) * (1 + 0.5 * this.roerStyrke);
        var enhed = this.celle / FART_ENHED;

        if (!this.faerdig()) { this.uret += dt; this.slutTid = null; }
        else if (this.slutTid === null) {
            this.slutTid = this.uret;
            /* Den maalte tid til papiret "Opløst efter" */
            if (this.tilbage() === 0 && this.salt.id === "NaCl" && !this.knust && !this.omroering && this.tempValg.id === "lunken" && this.uret > 5) MAALT.lunkent = this.uret;
            if (this.tider) {
                for (i = 0; i < this.tider.length; i++) if (this.tider[i].maal && this.tider[i].tid === null) this.tider[i].tid = this.uret;
            }
        }
        if (this.knaekUr > 0) this.knaekUr -= dt;

        for (id in this.stykker) {
            if (!Object.prototype.hasOwnProperty.call(this.stykker, id)) continue;
            var st = this.stykker[id];
            st.dx = NK.mod(st.dx, st.mdx, 4, dt);
            st.dy = NK.mod(st.dy, st.mdy, 6, dt);
        }

        this.justerHold();
        this.opdaterFrit();

        /* Ionerne */
        /* Ionerne i krystallen svinger blødt om deres plads (før: et nyt
           tilfældigt ryk i hvert billede, som Niels 8. dec. 2026 syntes var
           for voldsomt). Varmere vand giver lidt større og hurtigere sving. */
        var sving = (0.45 + fart * 0.3) * Math.max(1, enhed * 0.7);
        this.svFase = (this.svFase || 0) + dt * (1.6 + fart * 0.8);   /* fasen laegges sammen, saa den ikke hopper, naar farten skifter */
        var synlige = 0, aeldste = null;
        for (i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand === "fast") {
                var s = this.stykker[o.stykke];
                o.x = o.hvileX + s.dx + Math.sin(this.svFase * o.svF + o.svX) * sving;
                o.y = o.hvileY + s.dy + Math.sin(this.svFase * o.svF * 1.13 + o.svY) * sving;
            } else if (o.tilstand === "paavej") {
                var dx = o.maalX - o.x, dy = o.maalY - o.y;
                var d = Math.hypot(dx, dy);
                var skridt = 95 * fart * enhed * dt;
                o.skalfase += dt * 0.35;
                this.slapSkal(o, dt);
                if (d > skridt) {
                    o.x += (dx / d) * skridt;
                    o.y += (dy / d) * skridt;
                } else {
                    this.slipFri(o);
                }
            } else if (o.tilstand === "fri" || o.tilstand === "ud") {
                var sp = this.stroem(o.x, o.y);
                o.x += (o.vx * fart * enhed + sp[0]) * dt;
                o.y += (o.vy * fart * enhed + sp[1]) * dt;
                o.skalfase += dt * 0.35;
                o.alder += dt;
                this.slapSkal(o, dt);
                if (o.tilstand === "fri") {
                    var f = this.frit;
                    if (o.x < f.x0) { o.x = f.x0; o.vx = Math.abs(o.vx); }
                    if (o.x > f.x1) { o.x = f.x1; o.vx = -Math.abs(o.vx); }
                    if (o.y < f.y0) { o.y = f.y0; o.vy = Math.abs(o.vy); }
                    if (o.y > f.y1) { o.y = f.y1; o.vy = -Math.abs(o.vy); }
                    synlige++;
                    if (!aeldste || o.alder > aeldste.alder) aeldste = o;
                } else {
                    o.alpha -= dt / 2.2;
                    if (o.alpha <= 0) { o.alpha = 0; o.tilstand = "vaek"; }
                }
            }
        }

        this.skubFra(dt);

        /* Er der for mange frie ioner i lupen, driver den aeldste videre ud
           i resten af glasset. Den er stadig opløst. Mens kortet spoerger om
           en fri ion, bliver de, hvor de er. */
        if (synlige > MAKS_SYNLIGE && aeldste && !this.lys) {
            aeldste.tilstand = "ud";
            aeldste.vx = (aeldste.x < z.x + z.b / 2 ? -1 : 1) * 55;
            aeldste.vy = -18;
        }

        /* Vandmolekylerne */
        for (i = 0; i < this.vand.length; i++) this.opdaterVand(this.vand[i], 190 * fart * enhed * dt, dt);
        this.skubVand(dt);

        /* Baggrundsvandet */
        for (i = 0; i < this.baggrund.length; i++) {
            var g = this.baggrund[i];
            var sg = this.stroem(z.x + g.x * z.b, z.y + g.y * z.h);
            g.x += (g.fx * fart + sg[0]) * dt / z.b;
            g.y += (g.fy * fart + sg[1]) * dt / z.h;
            g.vinkel += g.drej * dt * fart;
            if (g.x < -0.05) g.x = 1.05; else if (g.x > 1.05) g.x = -0.05;
            if (g.y < -0.05) g.y = 1.05; else if (g.y > 1.05) g.y = -0.05;
        }
        void m;
    };

    /* De frie ioner skubber blidt til hinanden, saa vandskallerne ikke
       ligger oven i hinanden. En ion paa vej ud flytter sig ikke, men de
       frie viger for den. */
    P.skubFra = function (dt) {
        var frie = [], paaVej = [];
        this.ioner.forEach(function (o) {
            if (o.tilstand === "fri") frie.push(o);
            else if (o.tilstand === "paavej") paaVej.push(o);
        });
        var ekstra = 78 * this.vandSkala, k = Math.min(1, dt * 8);
        var i, j, a, b, dx, dy, d, min;
        for (i = 0; i < frie.length; i++) {
            a = frie[i];
            for (j = i + 1; j < frie.length; j++) {
                b = frie[j];
                dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || 0.01;
                min = this.ionRadius(a) + this.ionRadius(b) + ekstra;
                if (d >= min) continue;
                var skub = (min - d) * k / 2;
                dx /= d; dy /= d;
                a.x -= dx * skub; a.y -= dy * skub;
                b.x += dx * skub; b.y += dy * skub;
            }
            for (j = 0; j < paaVej.length; j++) {
                b = paaVej[j];
                dx = a.x - b.x; dy = a.y - b.y; d = Math.hypot(dx, dy) || 0.01;
                min = this.ionRadius(a) + this.ionRadius(b) + ekstra;
                if (d >= min) continue;
                a.x += dx / d * (min - d) * k;
                a.y += dy / d * (min - d) * k;
            }
        }
    };

    /* De ledige vandmolekyler viger for ionernes vandskal og for hinanden. */
    P.skubVand = function (dt) {
        var vs = this.vandSkala, k = Math.min(1, dt * 6), f = this.fritVand, mig = this, i, j;
        var ioner = this.ioner.filter(function (o) { return (o.tilstand === "fri" || o.tilstand === "paavej") && o.skal; });
        var ledige = this.vand.filter(function (v) { return v.tilstand === "hjemme"; });
        for (i = 0; i < ledige.length; i++) {
            var v = ledige[i];
            for (j = 0; j < ioner.length; j++) {
                var o = ioner[j];
                var dx = v.x - o.x, dy = v.y - o.y, d = Math.hypot(dx, dy) || 0.01;
                var min = mig.skalRadius(o) + 20 * vs;
                if (d < min) {
                    v.x += dx / d * (min - d) * k;
                    v.y += dy / d * (min - d) * k;
                }
            }
            for (j = i + 1; j < ledige.length; j++) {
                var w = ledige[j];
                var ex = w.x - v.x, ey = w.y - v.y, e = Math.hypot(ex, ey) || 0.01;
                var mn = 44 * vs;
                if (e < mn) {
                    var sk = (mn - e) * k / 2;
                    v.x -= ex / e * sk; v.y -= ey / e * sk;
                    w.x += ex / e * sk; w.y += ey / e * sk;
                }
            }
        }
        ledige.forEach(function (v) {
            v.x = NK.klamp(v.x, f.x0, f.x1);
            v.y = NK.klamp(v.y, f.y0, f.y1);
        });
    };

    P.opdaterVand = function (v, skridt, dt) {
        var o = v.maal;

        /* Mens opgaven "find fejlen" venter paa et roligt billede, toner de
           ledige molekyler ud. */
        if (this.hvil && v.tilstand === "hjemme") v.fade = Math.max(0, v.fade - dt * 3);
        else if (v.fade < 1) v.fade = Math.min(1, v.fade + dt * 3);

        switch (v.tilstand) {
        case "hjemme": {
            o = this.tilbage() === 0 || this.hvil ? null : this.naermesteFrie(v);
            /* En ion, der ikke er begyndt endnu, taeller med i graensen med
               det samme. Ellers ville de ioner, der allerede er i gang,
               naa at komme ud, efter graensen var naaet - og et
               tungtoploeseligt salt ville slippe flere ioner end det maa. */
            if (o && o.reserveret === 0) {
                if (this.paabegyndt >= this.maxFrie()) o = null;
                else this.paabegyndt++;
            }
            if (o) {
                v.plads = o.reserveret;
                o.reserveret++;
                v.maal = o;
                v.tilstand = "soeger";
            } else {
                v.vinkel += 0.25 * dt;
                var sp = this.stroem(v.x, v.y);
                v.x = NK.klamp(v.x + sp[0] * dt * 0.6, this.fritVand.x0, this.fritVand.x1);
                v.y = NK.klamp(v.y + sp[1] * dt * 0.6, this.fritVand.y0, this.fritVand.y1);
            }
            break;
        }

        case "soeger": {
            if (!o || o.tilstand !== "fast") { this.sendVaek(v); break; }
            var positiv = o.ion.q > 0;
            var vinkel = this.aabning(o).vinkel + PLADS_VINKLER[v.plads % PLADS_VINKLER.length];
            var afstand = this.ionRadius(o) + (positiv ? 12 : 7) * this.vandSkala * 1.08;
            var maalX = o.x + Math.cos(vinkel) * afstand;
            var maalY = o.y + Math.sin(vinkel) * afstand;
            var dx = maalX - v.x, dy = maalY - v.y;
            var d = Math.hypot(dx, dy);

            v.vinkel = T.vendMod(v.x, v.y, o.x, o.y, positiv);

            if (d > skridt) {
                v.x += (dx / d) * skridt;
                v.y += (dy / d) * skridt;
            } else {
                v.x = maalX; v.y = maalY;
                v.afX = v.x - o.x;
                v.afY = v.y - o.y;
                v.tilstand = "fast";
                o.baerere.push(v);
                if (o.baerere.length >= PAAKRAEVET) this.rivLoes(o);
            }
            break;
        }

        case "fast":
            if (!o) { this.sendVaek(v); break; }
            v.x = o.x + v.afX;
            v.y = o.y + v.afY;
            v.vinkel = T.vendMod(v.x, v.y, o.x, o.y, o.ion.q > 0);
            break;
        }
    };

    /* Ionen rives loes. Baererne bliver med det samme til dens vandskal,
       og ionen svoemmer ud til et sted med plads. */
    P.rivLoes = function (o) {
        o.tilstand = "paavej";
        delete this.optaget[o.r + ":" + o.c];
        this.frie++;
        var sted = this.fritSted();
        o.maalX = sted.x;
        o.maalY = sted.y;
        this.lavSkal(o);
        this.faldNed();
    };

    /* Det bedste af nogle tilfaeldige steder i det frie vand: det, der
       ligger laengst fra de andre ioner med vandskal. */
    P.fritSted = function () {
        var f = this.frit, mig = this, bedst = null, bedstPlads = -Infinity;
        var andre = this.ioner.filter(function (o) { return o.tilstand === "fri" || o.tilstand === "paavej"; });
        for (var n = 0; n < 14; n++) {
            var x = f.x0 + Math.random() * Math.max(10, f.x1 - f.x0);
            var y = f.y0 + Math.random() * Math.max(10, f.y1 - f.y0);
            var plads = Infinity;
            for (var i = 0; i < andre.length; i++) {
                var a = andre[i];
                var ax = a.tilstand === "paavej" ? a.maalX : a.x;
                var ay = a.tilstand === "paavej" ? a.maalY : a.y;
                plads = Math.min(plads, Math.hypot(x - ax, y - ay) - 2 * mig.skalRadius(a));
            }
            if (plads > bedstPlads) { bedstPlads = plads; bedst = { x: x, y: y }; }
        }
        return bedst;
    };

    /* Er den nederste raekke i et stykke gaaet i opløsning, falder resten
       af stykket ned paa bunden. Stykkerne flytter sig kun lodret, saa de
       ikke glider rundt, mens vandet arbejder paa dem. */
    P.faldNed = function () {
        var nederst = {}, i, id;
        for (i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand !== "fast") continue;
            nederst[o.stykke] = Math.max(nederst[o.stykke] === undefined ? -1 : nederst[o.stykke], o.r);
        }
        for (id in nederst) {
            if (Object.prototype.hasOwnProperty.call(nederst, id) && this.stykker[id]) {
                this.stykker[id].mdy = (this.raekker - 1 - nederst[id]) * this.celle;
            }
        }
    };

    /* De molekyler, der rev ionen loes, bliver siddende som dens vandskal -
       praecis dér, hvor de sad - og glider saa jaevnt ud hele vejen rundt.
       Arbejdsmolekylerne selv starter forfra et andet sted, saa et nyt
       hold kan tage over. */
    P.lavSkal = function (o) {
        o.alder = 0;
        o.skalfase = 0;

        var vinkler = o.baerere.map(function (v) { return Math.atan2(v.y - o.y, v.x - o.x); });
        var sx = 0, sy = 0;
        vinkler.forEach(function (a) { sx += Math.cos(a); sy += Math.sin(a); });
        var midt = Math.atan2(sy, sx);
        var afvig = vinkler.map(function (a) {
            var dv = a - midt;
            while (dv > Math.PI) dv -= Math.PI * 2;
            while (dv < -Math.PI) dv += Math.PI * 2;
            return dv;
        }).sort(function (a, b) { return a - b; });

        var n = afvig.length;
        o.skal = afvig.map(function (dv, i) {
            return { vinkel: midt + dv, maal: midt + (i - (n - 1) / 2) * (Math.PI * 2 / n), forkert: false, ring: null };
        });

        var baerere = o.baerere;
        o.baerere = [];
        for (var b = 0; b < baerere.length; b++) this.sendVaek(baerere[b]);
    };

    /* Ionen er ude i vandet og begynder at svoemme frit. */
    P.slipFri = function (o) {
        o.x = o.maalX;
        o.y = o.maalY;
        o.tilstand = "fri";
        o.alder = 0;
        o.vx = (Math.random() - 0.5) * 26;
        o.vy = (Math.random() - 0.5) * 26;
    };

    P.slapSkal = function (o, dt) {
        if (!o.skal) return;
        var t = 1 - Math.exp(-1.6 * dt);
        for (var i = 0; i < o.skal.length; i++) {
            o.skal[i].vinkel += (o.skal[i].maal - o.skal[i].vinkel) * t;
        }
    };

    /* Ionerne fylder naesten hele cellen, saa de roerer hinanden i krystallen
       (Niels 8. dec. 2026: med 0,40 lignede gitteret ioner, der allerede var
       opløst). Na⁺ + Cl⁻ = 0,88 celle; kun CaCl₂'s to Cl⁻ ved siden af hinanden
       overlapper en smule. */
    var ION_STR = 0.52;
    P.ionRadius = function (o) {
        return this.celle * ION_STR * o.ion.r;
    };

    /* ----- Kogning og overkogning ------------------------------------------ */
    P.opdaterKogning = function (dt) {
        var i;
        var max = this.tempValg.id === "max";
        if (max) {
            this.kogeTid += dt;
        } else {
            this.kogeTid = 0;
            this.overkogStart = null;
        }
        if (max && this.kogeTid >= KOGE_OVER_SEK && this.overkogStart === null) this.overkogStart = this.tid;

        var koger = max && this.kogeTid > 2;
        this.overkog = NK.mod(this.overkog, this.overkogStart !== null ? 1 : 0, 1.4, dt);
        if (this.overkog > 0.7) {
            this.vandTab = Math.min(45, this.vandTab + dt * 1.5);
            this.spild = Math.min(1, this.spild + dt * 0.2);
        } else if (!max) {
            this.spild = Math.max(0, this.spild - dt * 0.01);
        }


        /* Bobler i glasset og i lupen, damp over glasset */
        var styrke = koger ? NK.klamp((this.kogeTid - 2) / 6, 0.2, 1) : 0;
        if (koger && Math.random() < dt * 30 * styrke) {
            this.bobler.push({ u: 0.08 + Math.random() * 0.84, h: 2, r: 1.5 + Math.random() * 2.5, fart: 60 + Math.random() * 60 });
        }
        var top = 121 - this.vandTab * 1.2;
        for (i = this.bobler.length - 1; i >= 0; i--) {
            var b = this.bobler[i];
            b.h += b.fart * dt;
            b.r += dt * 1.5;
            if (b.h > top) this.bobler.splice(i, 1);
        }

        var z = this.zoom;
        if (koger && z && Math.random() < dt * 1.6 * styrke) {
            this.lupBobler.push({
                x: z.x + z.b * (0.1 + Math.random() * 0.8), y: this.gulv - 10,
                r: this.celle * (0.25 + Math.random() * 0.35), fart: 120 + Math.random() * 80, fase: Math.random() * 6
            });
        }
        for (i = this.lupBobler.length - 1; i >= 0; i--) {
            var lb = this.lupBobler[i];
            lb.y -= lb.fart * dt;
            lb.r += dt * 4;
            lb.x += Math.sin(this.tid * 3 + lb.fase) * 12 * dt;
            if (!z || lb.y < z.y - lb.r) this.lupBobler.splice(i, 1);
        }

        if (koger && Math.random() < dt * 8 * styrke) {
            this.damp.push({ x: (Math.random() - 0.5) * 0.6, y: 0, r: 4 + Math.random() * 4, liv: 1 });
        }
        for (i = this.damp.length - 1; i >= 0; i--) {
            var dp = this.damp[i];
            dp.y += 34 * dt;
            dp.r += 9 * dt;
            dp.liv -= dt * 0.7;
            if (dp.liv <= 0) this.damp.splice(i, 1);
        }
    };

    /* ----- Hjaelp til opgaverne ---------------------------------------------- */
    /* Lader tiden gaa uden at tegne, til betingelsen er opfyldt. */
    P.spolFrem = function (betingelse, maksSek) {
        for (var t = 0; t < maksSek; t += 0.05) {
            this.opdater(0.05);
            if (betingelse()) return true;
        }
        return false;
    };

    /* ----- Tegning ------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        var salt = this.salt;
        if (this.kornI) {
            this.tegnLupbillede(ctx, salt);
            this.tegnLupLinjer(ctx);
        } else {
            this.tegnLupPlads(ctx);
        }
        this.tegnMakro(ctx, salt, over);
        if (this.kornI) this.tegnLup(ctx);
        this.tegnFlyvendeKorn(ctx, salt);
        if (this.krukkeVis) this.tegnKrukke(ctx, salt, over === "krukke");
        if (this.morterVis) this.tegnMorter(ctx, salt, over === "morter");
        if (this.fri) this.tegnSaltValg(ctx, over);
        else if (this.tider) this.tegnTider(ctx);
        if (this.skema && this.kornI) this.tegnSkema(ctx);
    };

    /* Foer kornet er i vandet: lupens plads som en stiplet ramme med "?" (R13) */
    P.tegnLupPlads = function (ctx) {
        var z = ZOOM;
        ctx.save();
        ctx.setLineDash([8, 7]);
        ctx.strokeStyle = "rgba(180, 192, 208, 0.38)";
        ctx.lineWidth = 2;
        NK.rundtRekt(ctx, z.x + 60, z.y + 30, z.b - 120, z.h - 60, 16);
        ctx.stroke();
        ctx.restore();
        NK.tekst(ctx, "?", z.x + z.b / 2, z.y + z.h / 2, {
            justering: "center", linje: "middle", farve: "rgba(200, 210, 222, 0.55)", font: "600 46px " + LEX
        });
    };

    /* Det, lupen viser: vand, krystalstykker, ioner og vandmolekyler. */
    P.tegnLupbillede = function (ctx, salt) {
        var z = this.zoom, vs = this.vandSkala, mig = this, i;

        ctx.save();
        NK.rundtRekt(ctx, z.x, z.y, z.b, z.h, 16);
        var vg = ctx.createLinearGradient(0, z.y, 0, z.y + z.h);
        vg.addColorStop(0, "#1a3650");
        vg.addColorStop(1, "#142b42");
        ctx.fillStyle = vg;
        ctx.fill();
        ctx.clip();

        if (salt.vandfarve && this.frie > 0) {
            ctx.globalAlpha = NK.klamp(this.frie / 14, 0, 1) * 0.35;
            ctx.fillStyle = salt.vandfarve;
            ctx.fillRect(z.x, z.y, z.b, z.h);
            ctx.globalAlpha = 1;
        }

        /* Bunden af glasset */
        ctx.fillStyle = "rgba(200, 225, 245, 0.10)";
        ctx.fillRect(z.x, this.gulv, z.b, z.y + z.h - this.gulv);
        ctx.strokeStyle = "rgba(200, 225, 245, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(z.x, this.gulv);
        ctx.lineTo(z.x + z.b, this.gulv);
        ctx.stroke();

        /* Baggrundsvand - antyder de mange molekyler, der ikke er tegnet. Det
           toner vaek, hvor der ligger ioner eller andre vandmolekyler. */
        var hind = [];
        this.ioner.forEach(function (o) {
            if (o.tilstand === "fast") hind.push({ x: o.x, y: o.y, r: mig.celle * 0.75 });
            else if (o.skal && o.tilstand !== "vaek") hind.push({ x: o.x, y: o.y, r: mig.skalRadius(o) });
        });
        this.vand.forEach(function (w) { if (w.fade > 0.2) hind.push({ x: w.x, y: w.y, r: 24 * vs }); });
        for (i = 0; i < this.baggrund.length; i++) {
            var g = this.baggrund[i];
            var gx = z.x + g.x * z.b, gy = z.y + g.y * z.h, a = 1;
            for (var h = 0; h < hind.length && a > 0; h++) {
                var afst = Math.hypot(gx - hind[h].x, gy - hind[h].y) - hind[h].r;
                if (afst < 18 * vs) a = Math.min(a, Math.max(0, afst / (18 * vs)));
            }
            if (a > 0.02) T.vand(ctx, gx, gy, g.vinkel, vs * g.skala, { alpha: 0.16 * a });
        }

        /* Dampbobler, naar vandet koger */
        if (this.lupBobler.length) {
            ctx.save();
            ctx.strokeStyle = "rgba(225, 238, 250, 0.5)";
            ctx.fillStyle = "rgba(225, 238, 250, 0.07)";
            ctx.lineWidth = 2;
            this.lupBobler.forEach(function (b) {
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
            ctx.restore();
        }

        /* Krystalstykkerne */
        for (i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand !== "fast") continue;
            T.ion(ctx, o.x, o.y, o.ion, this.ionRadius(o), { fremhaev: o.reserveret > 0 });
        }

        /* Et kort lysglimt langs kanterne, lige naar krystallen knaekker */
        if (this.knaekUr > 0) this.tegnKnaek(ctx);
        if (this.lys === "overflade") this.tegnKnaek(ctx, true);

        /* De frie ioner med deres vandskal */
        for (i = 0; i < this.ioner.length; i++) {
            var f = this.ioner[i];
            if (f.tilstand === "fri" || f.tilstand === "ud") this.tegnHydratiseret(ctx, f, false, this.lys === "kat" && f.ion.q > 0 && f.tilstand === "fri");
        }

        /* Arbejdsmolekylerne */
        for (i = 0; i < this.vand.length; i++) {
            var v = this.vand[i];
            if (v.fade < 0.02) continue;
            var arbejder = v.tilstand === "soeger" || v.tilstand === "fast";
            T.vand(ctx, v.x, v.y, v.vinkel, vs, {
                delta: this.visDelta,
                alpha: (arbejder ? 1 : 0.6) * v.fade,
                spidsH: v.maal ? v.maal.ion.q < 0 : false
            });
        }

        /* Ioner paa vej ud tegnes oeverst */
        for (i = 0; i < this.ioner.length; i++) {
            if (this.ioner[i].tilstand === "paavej") this.tegnHydratiseret(ctx, this.ioner[i], true);
        }
        ctx.restore();

        ctx.save();
        NK.rundtRekt(ctx, z.x, z.y, z.b, z.h, 16);
        ctx.strokeStyle = "rgba(201, 211, 222, 0.55)";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        this.tegnUr(ctx);
    };

    /* En ion med sin vandskal. */
    P.tegnHydratiseret = function (ctx, f, fremhaev, ring) {
        var r = this.ionRadius(f);
        if (ring) {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(f.x, f.y, this.skalRadius(f) + 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        if (f.skal) {
            for (var j = 0; j < f.skal.length; j++) {
                var s = f.skal[j];
                T.skalVand(ctx, f.x, f.y, r, s.vinkel + f.skalfase, this.vandSkala, f.ion.q > 0, {
                    alpha: 0.95 * f.alpha,
                    forkert: s.forkert,
                    ring: s.ring
                });
            }
        }
        T.ion(ctx, f.x, f.y, f.ion, r, { alpha: f.alpha, fremhaev: fremhaev });
    };

    P.tegnKnaek = function (ctx, gul) {
        var kasser = {}, c = this.celle, i, id;
        for (i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand !== "fast") continue;
            var k = kasser[o.stykke];
            if (!k) k = kasser[o.stykke] = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
            k.x0 = Math.min(k.x0, o.x - c / 2); k.x1 = Math.max(k.x1, o.x + c / 2);
            k.y0 = Math.min(k.y0, o.y - c / 2); k.y1 = Math.max(k.y1, o.y + c / 2);
        }
        ctx.save();
        ctx.globalAlpha = gul ? 1 : NK.klamp(this.knaekUr / 0.6, 0, 1);
        ctx.strokeStyle = gul ? "rgba(242, 197, 61, 0.95)" : "#ffffff";
        ctx.lineWidth = gul ? 3.5 : 2.5;
        for (id in kasser) {
            if (!Object.prototype.hasOwnProperty.call(kasser, id)) continue;
            var b = kasser[id];
            NK.rundtRekt(ctx, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 6);
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Uret i lupens hjoerne: hvor lang tid opløsningen har staaet paa */
    P.tegnUr = function (ctx) {
        var z = this.zoom;
        var stoppet = this.slutTid !== null;
        var sek = stoppet ? this.slutTid : this.uret;
        var tekst = "Tid: " + Math.floor(sek) + " s";
        var bb = 112, hh = 34, xx = z.x + z.b - bb - 12, yy = z.y + 12;
        ctx.save();
        ctx.fillStyle = "rgba(10, 14, 20, 0.72)";
        NK.rundtRekt(ctx, xx, yy, bb, hh, 8);
        ctx.fill();
        ctx.restore();
        NK.tekst(ctx, tekst, xx + bb / 2, yy + hh / 2 + 1, {
            justering: "center", linje: "middle",
            farve: stoppet ? "#7ee0a8" : "#e9eef4", font: "600 16px " + LEX
        });
    };

    /* Glasset, som man ville se det paa bordet. */
    P.tegnMakro = function (ctx, salt, over) {
        var m = this.makro, tv = temperatur(this.tempValg.id);
        var max = tv.id === "max";
        var gloed = max ? 0.9 + 0.1 * Math.sin(this.tid * 9) : (tv.gloed || 0);

        T.varmeplade(ctx, m.pladeX, m.pladeY, m.pladeB, gloed, this.omroering, {
            varmeVinkel: this.knapVarme, roerVinkel: this.knapRoer, hover: over === "varme" || over === "roer" ? over : null
        });

        /* Knappernes navne */
        var kv = T.pladeKnap(m.pladeX, m.pladeY, m.pladeB, "varme");
        var kr = T.pladeKnap(m.pladeX, m.pladeY, m.pladeB, "roer");
        var ly = m.pladeY + m.pladeH + 15;
        NK.tekst(ctx, max ? "varme: max" : "varme", kv.x, ly, {
            justering: "center", font: "600 12px 'Segoe UI', sans-serif",
            farve: max ? "#ff8a5c" : "rgba(200, 212, 226, 0.75)"
        });
        NK.tekst(ctx, "omrøring", kr.x, ly, {
            justering: "center", font: "600 12px 'Segoe UI', sans-serif", farve: "rgba(200, 212, 226, 0.75)"
        });

        var x0 = m.glasX, x1 = m.glasX + m.glasB;
        var overflade = m.overflade + this.vandTab * 1.2 * m.s;
        var rand = m.y + S.MAAL.baegerglas.rand * m.s;
        var koger = max && this.kogeTid > 2;

        ctx.save();
        T.vandSti(ctx, x0, x1, overflade, m.bund + 4 * m.s, 14 * m.s);
        var v = ctx.createLinearGradient(0, overflade, 0, m.bund);
        v.addColorStop(0, "rgba(58, 110, 150, 0.34)");
        v.addColorStop(1, "rgba(30, 66, 96, 0.52)");
        ctx.fillStyle = v;
        ctx.fill();
        if (salt.vandfarve && this.frie > 0) {
            ctx.globalAlpha = NK.klamp(this.frie / 14, 0, 1) * 0.45;
            ctx.fillStyle = salt.vandfarve;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        ctx.clip();

        /* Isterninger i det kolde vand */
        if (tv.id === "kold") {
            ctx.fillStyle = "rgba(225, 242, 255, 0.55)";
            ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
            ctx.lineWidth = 1;
            var terning = 16 * m.s;
            [[0.34, -0.2], [0.52, 0.1]].forEach(function (p, i) {
                ctx.save();
                ctx.translate(x0 + m.glasB * p[0], overflade + terning * 0.35);
                ctx.rotate(p[1] + i * 0.3);
                NK.rundtRekt(ctx, -terning / 2, -terning / 2, terning, terning, 3);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            });
        }

        /* Kornet ligger foerst i glasset, naar eleven har kommet det i (Niels 8. dec.
           2026: "Det ligner generelt at der er salt i før man tilsætter") */
        if (this.kornI) this.tegnKorn(ctx, salt);

        /* Magneten fra omroereren. Den ses fra siden, saa den bliver
           kortere og laengere, mens den drejer. */
        var lang = m.glasB * 0.24, tyk = Math.max(3, 7 * m.s);
        var synlig = Math.max(0.22, Math.abs(Math.cos(this.roerFase)));
        ctx.fillStyle = "#f2f4f7";
        NK.rundtRekt(ctx, m.roerX - lang * synlig / 2, m.bund - tyk - 1, lang * synlig, tyk, tyk / 2);
        ctx.fill();

        /* Bobler, naar vandet koger */
        if (this.bobler.length) {
            ctx.strokeStyle = "rgba(235, 245, 255, 0.75)";
            ctx.lineWidth = 1;
            this.bobler.forEach(function (b) {
                ctx.beginPath();
                ctx.arc(x0 + b.u * m.glasB, m.bund - b.h * m.s, b.r * m.s * 1.2, 0, Math.PI * 2);
                ctx.stroke();
            });
        }
        ctx.restore();

        /* Overfladen - urolig, naar vandet koger */
        if (!koger) T.overflade(ctx, x0, x1, overflade, 4.5);
        else {
            ctx.save();
            ctx.strokeStyle = "rgba(215, 236, 255, 0.6)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (var i = 0; i <= 24; i++) {
                var sx = x0 + m.glasB * i / 24;
                var sy = overflade + Math.sin(this.tid * 11 + i * 1.7) * 1.6 * m.s;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            }
            ctx.stroke();
            ctx.restore();
        }

        T.termometer(ctx, m.termoX, m.termoY, m.termoB, this.vandTemp);
        T.streger(ctx, m.x, m.y, m.s);
        S.tegn(ctx, "baegerglas", m.x, m.y, m.bw);

        this.tegnOverkog(ctx, m, x0, overflade, rand);
    };

    /* Skum, der vaelter ud over kanten, stroemme ned ad glasset, spild paa
       pladen og damp. */
    P.tegnOverkog = function (ctx, m, x0, overflade, rand) {
        var i;
        if (this.spild > 0.01) {
            ctx.save();
            var cx = m.x + m.bw / 2, py = m.pladeY + 2 * m.s;
            var rx = m.pladeB * (0.3 + 0.35 * this.spild), ry = (2.5 + 3.5 * this.spild) * m.s;
            ctx.globalAlpha = NK.klamp(this.spild * 4, 0, 0.8);
            ctx.fillStyle = "rgba(170, 210, 240, 0.8)";
            ctx.beginPath();
            ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            if (rx > m.pladeB * 0.5) {
                var drypH = m.pladeH * NK.klamp((rx - m.pladeB * 0.5) / (m.pladeB * 0.15), 0, 1);
                var tykD = Math.max(2, 3 * m.s);
                NK.rundtRekt(ctx, m.pladeX - tykD / 2, py, tykD, drypH, tykD / 2);
                ctx.fill();
                NK.rundtRekt(ctx, m.pladeX + m.pladeB - tykD / 2, py, tykD, drypH, tykD / 2);
                ctx.fill();
            }
            ctx.restore();
        }

        if (this.overkog > 0.02) {
            var skumTop = overflade - this.overkog * (overflade - rand + 14 * m.s);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x0 - 6 * m.s, skumTop - 20 * m.s, m.glasB + 12 * m.s, overflade - skumTop + 20 * m.s);
            ctx.clip();
            for (i = 0; i < 46; i++) {
                var u = frac(Math.sin(i * 12.9898) * 43758.5453);
                var w = frac(Math.sin(i * 78.233) * 12345.6789);
                var r = (3 + 4 * frac(i * 0.618)) * m.s * 1.2;
                var bx = x0 + u * m.glasB + (skumTop < rand ? (u - 0.5) * 10 * m.s * this.overkog : 0);
                var by = skumTop + w * (overflade - skumTop) + Math.sin(this.tid * 6 + i) * 1.5 * m.s;
                ctx.fillStyle = "rgba(240, 246, 252, 0.88)";
                ctx.beginPath();
                ctx.arc(bx, by, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "rgba(160, 185, 205, 0.55)";
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.restore();

            var a = NK.klamp((this.overkog - 0.75) / 0.25, 0, 1);
            if (a > 0) {
                ctx.save();
                ctx.globalAlpha = a * 0.8;
                ctx.fillStyle = "rgba(200, 228, 248, 0.9)";
                var tyk = Math.max(3, 5 * m.s);
                var tilY = m.pladeY + 2 * m.s;
                NK.rundtRekt(ctx, m.x + 20 * m.s - tyk, rand, tyk, tilY - rand, tyk / 2);
                ctx.fill();
                NK.rundtRekt(ctx, m.x + 180 * m.s, rand + 8 * m.s, tyk, tilY - rand - 8 * m.s, tyk / 2);
                ctx.fill();
                ctx.restore();
            }
        }

        if (this.damp.length) {
            ctx.save();
            var mx = m.x + m.bw / 2;
            this.damp.forEach(function (d) {
                ctx.globalAlpha = 0.28 * d.liv;
                ctx.fillStyle = "#f2f5f8";
                ctx.beginPath();
                ctx.arc(mx + d.x * m.glasB, rand - 6 - d.y, d.r * m.s * 1.2, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.restore();
        }
    };

    /* Saltkornet i glasset: ét korn pr. stykke af krystallen, og hvert
       korn bliver mindre, efterhaanden som ionerne gaar i opløsning. */
    P.tegnKorn = function (ctx, salt) {
        var m = this.makro, tael = {}, i;
        for (i = 0; i < this.ioner.length; i++) {
            var o = this.ioner[i];
            if (o.tilstand === "fast") tael[o.stykke] = (tael[o.stykke] || 0) + 1;
        }
        var ids = this.stykkeOrden.filter(function (id) { return tael[id]; });
        var n = ids.length, total = this.ioner.length;
        var maksR = m.lupR * 0.62, spred = m.lupR * 1.0;
        var hel = n === 1 && !this.knust;

        ctx.save();
        ctx.fillStyle = D.pulverfarve(salt);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 1;
        ids.forEach(function (id, j) {
            var r = Math.max(1.4, maksR * Math.sqrt(tael[id] / total));
            var x = m.kornX + (n > 1 ? (j / (n - 1) - 0.5) * spred : 0);
            var y = m.bund - r * 0.75;
            if (tegnKrystal(ctx, hel ? "krystal" : stykkeNavn(id), salt, x, m.bund + 1, r * (hel ? 1.9 : 2.2), 0)) return;
            ctx.beginPath();
            for (var h = 0; h < 6; h++) {
                var a = h * Math.PI / 3 + id * 0.7;
                var rr = r * (0.82 + 0.22 * Math.sin(id * 3.1 + h * 2.3));
                var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8;
                if (h === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });
        ctx.restore();
    };

    /* Kornet paa vej fra krukken (eller morteren) ned i glasset */
    P.tegnFlyvendeKorn = function (ctx, salt) {
        if (this.kornFlyv < 0) return;
        var m = this.makro, t = this.kornFlyv;
        var fra = this.morterVis ? { x: MORTER.x + MORTER.b / 2, y: MORTER.y + 10 } : { x: KRUKKE.x + KRUKKE.b / 2, y: KRUKKE.y + 10 };
        var top = { x: m.kornX - 20, y: m.y - 24 };
        var x, y;
        if (t < 0.7) {
            var u = NK.blod(t / 0.7);
            x = fra.x + (top.x - fra.x) * u;
            y = fra.y + (top.y - fra.y) * u - Math.sin(u * Math.PI) * 70;
        } else {
            var w = NK.blod(Math.min(1, (t - 0.7) / 0.6));
            x = top.x + (m.kornX - top.x) * w;
            y = top.y + (m.bund - 8 - top.y) * w;
        }
        var n = this.knust ? 6 : 1;
        ctx.save();
        ctx.fillStyle = D.pulverfarve(salt);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        for (var i = 0; i < n; i++) {
            var r = n > 1 ? 3.5 : 9, dx = n > 1 ? (i - 2.5) * 6 : 0, dy = n > 1 ? ((i * 7) % 5) - 2 : 0;
            if (tegnKrystal(ctx, n > 1 ? stykkeNavn(i) : "krystal", salt, x + dx, y + dy + r * 0.8, n > 1 ? 9 : 20, n > 1 ? (i - 2.5) * 0.25 : 0)) continue;
            ctx.beginPath();
            for (var h = 0; h < 6; h++) {
                var a = h * Math.PI / 3 + i;
                var px = x + dx + Math.cos(a) * r, py = y + dy + Math.sin(a) * r * 0.8;
                if (h === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    };

    /* Krukken med saltet */
    P.tegnKrukke = function (ctx, salt, over) {
        var MG = S.MAAL.pulverglas, s = KRUKKE.b / MG.b, x = KRUKKE.x, y = KRUKKE.y;
        var fx = x + MG.pulverV * s, fy = y + MG.pulverTop * s, fb = (MG.pulverH - MG.pulverV) * s, fh = (MG.pulverBund - MG.pulverTop) * s;
        T.skygge(ctx, x + KRUKKE.b / 2, y + KRUKKE.h - 1, KRUKKE.b);
        if (!NK.tegnSaltFyld(ctx, salt, fx, fy, fb, fh, 6 * s)) {
            ctx.save();
            ctx.fillStyle = D.pulverfarve(salt);
            ctx.globalAlpha = 0.9;
            NK.rundtRekt(ctx, fx, fy, fb, fh, 6 * s);
            ctx.fill();
            ctx.restore();
        }
        if (!S.tegn(ctx, "pulverglas", x, y, KRUKKE.b)) {
            ctx.save();
            ctx.strokeStyle = "rgba(220, 230, 240, 0.7)";
            ctx.lineWidth = 2;
            NK.rundtRekt(ctx, x + 6, y + 14, KRUKKE.b - 12, KRUKKE.h - 16, 8);
            ctx.stroke();
            ctx.restore();
        }
        T.etiket(ctx, salt.formel, x, y, s);
        if (over) ramme(ctx, x, y, KRUKKE.b, KRUKKE.h);
    };

    function ramme(ctx, x, y, b, h) {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, 0.6)";
        ctx.lineWidth = 3;
        NK.rundtRekt(ctx, x - 2, y - 4, b + 4, h + 6, 10);
        ctx.stroke();
        ctx.restore();
    }

    /* Morteren med et korn og pistillen. Et klik knuser kornet (1,4 s), og
       pulveret haeldes i glasset. */
    P.tegnMorter = function (ctx, salt, over) {
        var t = this.morterT, x = MORTER.x, y = MORTER.y, b = MORTER.b, h = MORTER.h;
        var im = NK.bil("morter"), pi = NK.bil("pistil");
        var cx = x + b * 0.475, top = y + h * 0.11;
        /* Kornet eller pulveret i morteren (tegnes, saa det ses over kanten) */
        var knust = this.knust || (t >= 0 && t > 1.4);
        var tom = this.kornI || this.kornFlyv >= 0;
        T.skygge(ctx, cx, y + h - 1, b * 0.62);
        if (im) ctx.drawImage(im, x, y, b, b * im.naturalHeight / im.naturalWidth);
        else {
            ctx.save();
            ctx.fillStyle = "#e9edf1";
            ctx.beginPath();
            ctx.ellipse(cx, top, b / 2 - 4, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        /* Det, der er nede i morteren, klippes af den forreste kant */
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - 40, y - 200);
        ctx.lineTo(x - 40, top);
        ctx.lineTo(cx - b * 0.435, top);
        ctx.ellipse(cx, top, b * 0.435, h * 0.1, 0, Math.PI, 0, true);
        ctx.lineTo(x + b + 80, top);
        ctx.lineTo(x + b + 80, y - 200);
        ctx.closePath();
        ctx.clip();
        if (!tom) {
            ctx.save();
            ctx.fillStyle = D.pulverfarve(salt);
            ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
            if (knust) {
                if (!NK.tegnSaltBunke(ctx, salt, cx - b * 0.3, cx + b * 0.3, top + 9, 14)) {
                    ctx.beginPath();
                    ctx.ellipse(cx, top + 3, b * 0.26, 5, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (tegnKrystal(ctx, "krystal", salt, cx - 14, top + 5, 20, 0)) {
                /* den hele krystal */
            } else {
                ctx.beginPath();
                for (var k = 0; k < 6; k++) {
                    var a = k * Math.PI / 3, r = 9;
                    var px = cx + Math.cos(a) * r, py = top - 2 + Math.sin(a) * r * 0.8;
                    if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
            ctx.restore();
        }
        /* Pistillen: hviler skraat i morteren, gnider frem og tilbage, mens der knuses */
        var gnid = t >= 0 && t < 1.4 ? Math.sin(t * 14) : 0;
        var pb = 26, ph = 120;
        ctx.save();
        ctx.translate(cx + 18 + gnid * 10, top + 14);
        ctx.rotate(0.5 + gnid * 0.12);
        if (pi) ctx.drawImage(pi, -pb / 2, -ph, pb, ph);
        else {
            ctx.fillStyle = "#eef1f4";
            NK.rundtRekt(ctx, -5, -ph, 10, ph, 5);
            ctx.fill();
        }
        ctx.restore();
        ctx.restore();
        if (over) ramme(ctx, x, y - 30, b, h + 30);
    };

    /* Papiret med tiderne. En raekke kommer frem, naar den bruges (R13), og en
       tid, der ikke er maalt endnu, staar som "?" */
    P.tegnTider = function (ctx) {
        var r = this.tider, x = TIDER.x, y = TIDER.y, b = TIDER.b, rh = 26;
        var h = 34 + r.length * rh;
        papir(ctx, x, y, b, h);
        NK.tekst(ctx, "Opløst efter", x + 10, y + 20, { farve: BLAEK, font: "500 13px " + LEX });
        for (var i = 0; i < r.length; i++) {
            var ry = y + 30 + i * rh;
            NK.tekst(ctx, r[i].navn, x + 10, ry + 16, { farve: BLAEK_SVAG, font: "400 13px " + LEX });
            if (r[i].tid === null) {
                ctx.save();
                ctx.strokeStyle = r[i].maal && this.kornI ? "rgba(214, 160, 20, 0.95)" : "rgba(74, 81, 96, 0.5)";
                ctx.setLineDash(r[i].maal && this.kornI ? [] : [4, 3]);
                ctx.lineWidth = 1.6;
                NK.rundtRekt(ctx, x + b - 50, ry + 2, 42, 21, 5);
                ctx.stroke();
                ctx.restore();
                NK.tekst(ctx, "?", x + b - 29, ry + 13, { justering: "center", linje: "middle", farve: BLAEK, font: "600 14px " + LEX });
            } else {
                NK.tekst(ctx, Math.round(r[i].tid) + " s", x + b - 10, ry + 16, { justering: "right", farve: BLAEK, font: "600 14px " + LEX });
            }
        }
    };

    function papir(ctx, x, y, b, h) {
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        NK.rundtRekt(ctx, x, y, b, h, 8);
        ctx.fillStyle = PAPIR;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = PAPIR_KANT;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }
    NK.SimKrystal.papir = papir;

    /* Fri leg: seks salte at vaelge imellem paa et lille papir */
    P.tegnSaltValg = function (ctx, over) {
        var x = TIDER.x, y = TIDER.y, b = TIDER.b, mig = this;
        papir(ctx, x, y, b, 30 + 3 * 36 + 4);
        NK.tekst(ctx, "Vælg et salt", x + 10, y + 20, { farve: BLAEK, font: "500 13px " + LEX });
        FRI_SALTE.forEach(function (id, i) {
            var c = chip(i), salt = D.salt(id), valgt = mig.salt.id === id;
            ctx.save();
            NK.rundtRekt(ctx, c.x, c.y, c.b, c.h, 6);
            ctx.fillStyle = valgt ? "#2a76ac" : (over === "salt-" + id ? "#efe9d6" : "#f3f1ea");
            ctx.fill();
            ctx.strokeStyle = valgt ? "#2a76ac" : "#cfc9b9";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, salt.formel, c.x + c.b / 2, c.y + c.h / 2 + 1, {
                justering: "center", linje: "middle", farve: valgt ? "#ffffff" : BLAEK, font: "600 14px " + LEX
            });
        });
    };

    /* Opløsningsskemaet stort oeverst i lupen (opgave 2). Tilstandssymbolerne
       staar som "?", til eleven har svaret, og det, kortet spoerger om, har
       gul ramme (R4, R24). */
    P.tegnSkema = function (ctx) {
        var sk = this.skema, z = this.zoom, salt = this.salt;
        var dele = [
            { t: salt.formel }, { id: "skema-s", v: sk.s },
            { t: "  →  " },
            { t: D.ionTekst(D.ion(salt.kat)) }, { id: "skema-aq", v: sk.aq },
            { t: "  +  " },
            { t: D.ionTekst(D.ion(salt.an)) }, { id: "skema-aq2", v: sk.aq }
        ];
        var px = 30, font = "600 " + px + "px " + LEX, boks = 50;
        ctx.save();
        ctx.font = font;
        var bredde = 0;
        dele.forEach(function (d) { bredde += d.t !== undefined ? ctx.measureText(d.t).width : (d.v ? ctx.measureText(d.v).width + 4 : boks + 8); });
        ctx.restore();
        var b = bredde + 48, h = 62, x = z.x + (z.b - b) / 2, y = z.y + 14;
        papir(ctx, x, y, b, h);
        var cx = x + 24, cy = y + h / 2 + 1, mig = this;
        dele.forEach(function (d) {
            if (d.t !== undefined) {
                NK.tekst(ctx, d.t, cx, cy, { linje: "middle", farve: BLAEK, font: font });
                ctx.save(); ctx.font = font; cx += ctx.measureText(d.t).width; ctx.restore();
                return;
            }
            if (d.v) {
                NK.tekst(ctx, d.v, cx + 2, cy, { linje: "middle", farve: "#2e7a4c", font: font });
                ctx.save(); ctx.font = font; cx += ctx.measureText(d.v).width + 4; ctx.restore();
                return;
            }
            var aktiv = sk.aktiv === d.id || (sk.aktiv === "skema-aq" && d.id === "skema-aq2");
            mig.skemaSted[d.id] = { x: cx + 4, y: cy - 20, b: boks, h: 40 };
            ctx.save();
            ctx.strokeStyle = aktiv ? "rgba(214, 160, 20, 0.95)" : "rgba(74, 81, 96, 0.45)";
            ctx.setLineDash(aktiv ? [] : [5, 4]);
            ctx.lineWidth = aktiv ? 2.6 : 1.6;
            NK.rundtRekt(ctx, cx + 4, cy - 20, boks, 40, 6);
            ctx.stroke();
            ctx.restore();
            NK.tekst(ctx, "?", cx + 4 + boks / 2, cy, { justering: "center", linje: "middle", farve: BLAEK, font: "600 24px " + LEX });
            cx += boks + 8;
        });
    };

    P.tegnLupLinjer = function (ctx) {
        var m = this.makro, z = this.zoom;
        ctx.save();
        ctx.strokeStyle = "rgba(201, 211, 222, 0.32)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(m.lupX, m.lupY - m.lupR);
        ctx.lineTo(z.x + 10, z.y + 2);
        ctx.moveTo(m.lupX, m.lupY + m.lupR);
        ctx.lineTo(z.x + 10, z.y + z.h - 2);
        ctx.stroke();
        ctx.restore();
    };

    /* Lupen er drejet, saa skaftet peger op mod hoejre - vaek fra
       knapperne paa varmepladen. */
    P.tegnLup = function (ctx) {
        var m = this.makro, ML = S.MAAL.lup;
        var b = m.lupR * ML.b / ML.linseR, k = b / ML.b;
        ctx.save();
        ctx.translate(m.lupX, m.lupY);
        ctx.rotate(-Math.PI / 2);
        S.tegn(ctx, "lup", -ML.linseX * k, -ML.linseY * k, b);
        ctx.restore();
    };
}());
