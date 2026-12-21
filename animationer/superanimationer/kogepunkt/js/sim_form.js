/* =====================================================================
   sim_form.js - fane 2: Forgrenede kaeder

   Ombygget 12. dec. 2026 efter Niels: "Der sker for meget på den
   animaiton fane 2.. man kommer ind og så skal man forholde sig til alt
   muligt.. og måske skal der være byg figuren elementer.. jeg synes den
   her vibrerer for meget". Fanen har nu opgaverne i en raekke oeverst
   og trinene paa kortet, som fane 1 (js/varm_opgaver.js), og intet panel.
   Opgaverne staar i D.OPG_FORM (js/data.js):

     1. Samme formel: pentan staar i vandbadet. Eleven saetter selv
        2,2-dimethylpropan i, ser formen, gaetter, varmer op og ser, at
        det forgrenede stof koger ved den laveste temperatur.
     2. Kontaktfladen: vinduerne viser to molekyler af hvert stof. Eleven
        laegger dem op ad hinanden og ser kontaktfladen lyse op som i
        bogens figur (kogepunkt-kontakt.svg). Saa spoergsmaalet hvorfor.
     3. 2-methylbutan: eleven saetter det tredje glas i midten, forudsiger
        kogepunktet, maaler det og bygger parret. Til sidst staar bogens
        figur med alle tre par.

   Kun det, en opgave bruger, er fremme (R13): glassene venter i et lille
   stativ til venstre for vandbadet, til eleven traekker dem i, og et
   vindue kommer foerst, naar glasset staar i badet.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var D = NK.Data;
    var Tg = NK.Tegn;

    var NOEGLE = "nk-sc4.1-form";
    var KASSE = { W: 30, H: 15 };       /* dobbelt saa bred som hoej (foer 20 x 22): vinduerne staar under kortet, og kuglerne bliver stoerre */
    var ANTAL = 14;
    var FARVER = ["#e35d4f", "#e8c547", "#4fc3b0"];
    var START = 0;
    var RAEKKE = 46;                    /* opgaveraekken oeverst; kortet staar under den */
    var GLID = 0.5;                     /* sekunder, et glas glider fra stativet ned i badet */
    var SNAP = 2.2;                     /* et molekyle sluppet saa taet paa sin plads (kugleradier) saetter sig */
    var KOEL = 6;                       /* °C pr. sekund, naar vandbadet koeles ned efter en maaling */
    var KOEL_VENT = 0.6;                /* sekunder, foer det begynder (efter Naeste) */
    var PAR_FADE = 0.4;                 /* sekunder, et vindue glider over fra vaesken til parret */

    /* Zigzagformlerne over vinduerne, tegnet som i bogen (figurer/isomerer-c5.svg).
       Punkterne er C-atomerne i bindingslaengder, y nedad. 12. dec. 2026 efter
       Niels: "Jeg savner en lille smule, at man også kan se molekylernes
       zigzagformel.. over boldmodellen (der hvor der nu bare står pentan)". */
    var ZIGZAG = [
        { p: [[0, 0.5], [0.866, 0], [1.732, 0.5], [2.598, 0], [3.464, 0.5]], bind: [[0, 1], [1, 2], [2, 3], [3, 4]] },
        { p: [[0, 0.5], [0.866, 0], [1.732, 0.5], [2.598, 0], [0.866, -1]], bind: [[0, 1], [1, 2], [2, 3], [1, 4]] },
        { p: [[0, 0.5], [0.866, 0], [1.732, 0.5], [0.306, -0.829], [1.426, -0.829]], bind: [[0, 1], [1, 2], [1, 3], [1, 4]] }
    ].map(function (z) {
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        z.p.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
        z.x0 = x0; z.y1 = y1; z.bred = x1 - x0; z.hoej = y1 - y0;
        return z;
    });

    /* Zigzagformel nr. i med hoejre kant i xH og bunden i yB, bindingslaengde L */
    function tegnZigzag(ctx, i, xH, yB, L) {
        var z = ZIGZAG[i];
        var ox = xH - (z.bred + z.x0) * L, oy = yB - z.y1 * L;
        ctx.save();
        ctx.strokeStyle = "#e3e8ee";
        ctx.lineWidth = NK.klamp(L * 0.14, 1.8, 2.6);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        z.bind.forEach(function (bd) {
            var a = z.p[bd[0]], c = z.p[bd[1]];
            ctx.moveTo(ox + a[0] * L, oy + a[1] * L);
            ctx.lineTo(ox + c[0] * L, oy + c[1] * L);
        });
        ctx.stroke();
        ctx.restore();
    }

    function SimForm() {
        this.L = new NK.Laerred(NK.el("form-laerred"));
        this.tid = 0;
        this.lay = null;
        this.over = null;
        this.traek = null;
        this.termo = new NK.Termostat(D.T_FORM, START);
        /* Ingen kop paa denne fane: vandbadet fylder bordet */
        this.g = { kaffekop: { skjult: true, iHaand: false } };
        /* Parrene regnes nu, saa der ikke kommer et hak, naar de vises */
        D.ISOMERER.forEach(function (st) { NK.Form.bedstePar(st); });
        this.rost = !!(NK.hent(NOEGLE, {}) || {}).loest;
        this.e = { kort: NK.el("form-skort"), boble: NK.el("form-boble") };
        this.parVis = [false, false, false];
        this.parSat = [false, false, false];
        this.parPos = [null, null, null];
        this.parTid = [-10, -10, -10];
        this.parVisTid = [-10, -10, -10];
        this.forsoeg([0, 1, 2], []);
        this.koblMus();
        if (this.laererStart) this.laererStart();
        this.opgaver = new NK.KogOpgaver(this, D.OPG_FORM, {
            pre: "form", gem: "nk-sc4.1-form-opg", videreFane: "fane-spil",
            resultat: "Et forgrenet molekyle er mere kugleformet og har en mindre kontaktflade. Derfor har det et lavere kogepunkt.",
            videre: "Videre til Hvem koger først? →",
            fri: "Varm vandbadet op, eller køl det ned. Opgaven venter, til du går tilbage."
        });
        this.opgaver.start();
    }

    var P = SimForm.prototype;

    /* ----- Forsoeget ------------------------------------------------------------- */
    /* Et nyt forsoeg ved 0 °C: iBad er de glas, der staar i vandbadet,
       venter dem, der staar i stativet ved siden af */
    P.forsoeg = function (iBad, venter) {
        var mig = this;
        this.termo.saet(START);
        this.termo.roert = false;
        this.iBadet = [0, 1, 2].map(function (i) { return iBad.indexOf(i) >= 0; });
        this.venter = [0, 1, 2].map(function (i) { return venter.indexOf(i) >= 0; });
        this.indTid = {};
        this.indFra = {};
        this.proever = D.ISOMERER.map(function (st) {
            return new NK.Proeve({ W: KASSE.W, H: KASSE.H, T: mig.termo.T, stoffer: [{ st: st, n: ANTAL }] });
        });
        this.raekke = [];
        this.gaettet = null;
        this.kendt = [false, false, false];
        this.koelUr = 0;
        this.skjulPar();
        this.traek = null;
    };

    /* Kogepunkterne, eleven kender fra en tidligere opgave, staar over
       vinduerne (12. dec. 2026 efter Niels: "kogepunkterne skal fremgå på
       de 2 andre, når det er meningen man skal gætte på mellem 2 tal") */
    P.kendKp = function (liste) {
        var mig = this;
        liste.forEach(function (i) { mig.kendt[i] = true; });
    };

    P.kpKendt = function (i) { return this.kogt(i) || this.kendt[i]; };

    /* Efter en maaling koeles vandbadet roligt ned til 0 °C igen, saa
       termometeret staar paa 0, naar det ikke maa bruges (12. dec. 2026) */
    P.koelNed = function () { this.koelUr = KOEL_VENT; };

    /* Glasset i saettes i vandbadet: det glider fra stativet (eller fra
       der, hvor eleven slap det) ned paa sin plads */
    P.saetIBad = function (i, fra) {
        if (this.iBadet[i]) return;
        this.iBadet[i] = true;
        this.venter[i] = false;
        this.indTid[i] = this.tid;
        this.indFra[i] = fra || this.stativPlads(i);
        this.proever[i] = new NK.Proeve({ W: KASSE.W, H: KASSE.H, T: this.termo.T, stoffer: [{ st: D.ISOMERER[i], n: ANTAL }] });
    };

    /* Hvor langt er glasset gledet (0-1)? */
    P.ind = function (i) {
        var t0 = this.indTid[i];
        if (t0 === undefined) return 1;
        return NK.klamp((this.tid - t0) / GLID, 0, 1);
    };

    P.iBad = function (i) { return this.iBadet[i] && this.ind(i) >= 1; };
    P.kogt = function (i) { return this.raekke.indexOf(i) >= 0; };
    P.varmTil = function (T, fart) { this.termo.roert = true; this.termo.animerTil(T, fart); };

    /* ----- Parrene: to molekyler, der laegges op ad hinanden --------------------- */
    /* Vinduet glider roligt over fra vaesken til parret (PAR_FADE) */
    P.visPar = function (liste) {
        var mig = this;
        liste.forEach(function (i) {
            if (mig.parVis[i]) return;
            mig.parVis[i] = true;
            mig.parVisTid[i] = mig.tid;
        });
    };

    /* Parrene, der allerede er lagt sammen, kommer frem ét ad gangen */
    P.visFaerdigePar = function (liste) {
        var mig = this;
        liste.forEach(function (i, n) {
            if (mig.parVis[i]) return;
            mig.parVis[i] = true;
            mig.parVisTid[i] = mig.tid + 0.6 + n * 0.8;
            mig.saetPar(i, true);
        });
    };

    /* Hvor langt er vindue i gledet over til parret (0-1)? */
    P.parFade = function (i) {
        if (!this.parVis[i]) return 0;
        return NK.klamp((this.tid - this.parVisTid[i]) / PAR_FADE, 0, 1);
    };

    P.skjulPar = function () {
        this.parVis = [false, false, false];
        this.parSat = [false, false, false];
        this.parPos = [null, null, null];
        this.parTid = [-10, -10, -10];
        this.parVisTid = [-10, -10, -10];
    };

    P.saetPar = function (i, straks) {
        if (this.parSat[i]) return;
        this.parSat[i] = true;
        this.parPos[i] = null;
        this.parTid[i] = straks ? -10 : this.tid;
    };

    P.parKlar = function (i) { return this.parSat[i]; };

    /* Parrets geometri i vindue i: de to molekyler drejet, saa parret
       ligger vandret. Det andet molekyle begynder et stykke fra det
       foerste, ud ad linjen mellem dem og til hoejre, saa parret bruger
       det brede vindue. Alle tre par har samme maalestok, saa
       kontaktfladerne kan sammenlignes (som i bogens figur). */
    var PARGEO = [];
    function parRaa(i) {
        if (PARGEO[i]) return PARGEO[i];
        var st = D.ISOMERER[i];
        var f = NK.Form.form(st), par = NK.Form.bedstePar(st);
        var ka0 = NK.Form.kugler(f, 0, 0, 0), kb0 = NK.Form.kugler(f, par.x, par.y, par.a);
        var alle = ka0.concat(kb0), mx = 0, my = 0;
        alle.forEach(function (p) { mx += p[0]; my += p[1]; });
        mx /= alle.length;
        my /= alle.length;
        var sxx = 0, syy = 0, sxy = 0;
        alle.forEach(function (p) {
            var dx = p[0] - mx, dy = p[1] - my;
            sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
        });
        var drej = -0.5 * Math.atan2(2 * sxy, sxx - syy);
        var c = Math.cos(drej), sn = Math.sin(drej);
        function rot(p) { var x = p[0] - mx, y = p[1] - my; return [x * c - y * sn, x * sn + y * c]; }
        var A = rot([0, 0]), B = rot([par.x, par.y]);
        var ux = B[0] - A[0], uy = B[1] - A[1], ul = Math.sqrt(ux * ux + uy * uy) || 1;
        ux /= ul; uy /= ul;
        /* Det andet molekyle venter nedenfor eller til hoejre */
        if (uy < -0.3 || (Math.abs(uy) <= 0.3 && ux < 0)) { ux = -ux; uy = -uy; }
        var Bs = [B[0] + ux * 1.8 + 4.2, B[1] + uy * 1.8];
        var ka = ka0.map(rot), kb = kb0.map(rot);
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        function med(p) {
            x0 = Math.min(x0, p[0] - 1); x1 = Math.max(x1, p[0] + 1);
            y0 = Math.min(y0, p[1] - 1); y1 = Math.max(y1, p[1] + 1);
        }
        ka.forEach(med);
        kb.forEach(med);
        var parMin = [x0, y0], parMax = [x1, y1];
        kb.forEach(function (p) { med([p[0] + Bs[0] - B[0], p[1] + Bs[1] - B[1]]); });
        /* Kontaktfladen: midtpunkterne mellem kugler, der roerer hinanden */
        var kontakt = [];
        ka.forEach(function (p) {
            kb.forEach(function (q) {
                var d = Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]));
                if (d < NK.Form.KONTAKT) kontakt.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
            });
        });
        PARGEO[i] = { f: f, aA: drej, aB: drej + par.a, A: A, B: B, Bs: Bs, kontakt: kontakt,
                      R: f.R, min: [x0, y0], max: [x1, y1], parMin: parMin, parMax: parMax };
        return PARGEO[i];
    }

    P.parGeo = function (i) {
        var z = this.lay.zoom[i], g = parRaa(i), s = 1e9;
        [0, 1, 2].forEach(function (j) {
            var q = parRaa(j);
            s = Math.min(s, z.b * 0.86 / (q.max[0] - q.min[0]), z.h * 0.8 / (q.max[1] - q.min[1]));
        });
        var ud = {};
        Object.keys(g).forEach(function (k) { ud[k] = g[k]; });
        ud.s = s;
        ud.z = z;
        /* Naar parret sidder, glider det roligt ind midt i vinduet */
        var k = this.parSat[i] ? blid(NK.klamp((this.tid - this.parTid[i] - 0.3) / 0.8, 0, 1)) : 0;
        var cx = (g.min[0] + g.max[0]) / 2 * (1 - k) + (g.parMin[0] + g.parMax[0]) / 2 * k;
        var cy = (g.min[1] + g.max[1]) / 2 * (1 - k) + (g.parMin[1] + g.parMax[1]) / 2 * k;
        ud.ox = z.x + z.b / 2 - cx * s;
        ud.oy = z.y + z.h / 2 - cy * s;
        return ud;
    };

    /* Hvor staar det andet molekyle nu (i parrets enheder)? */
    P.parB = function (i, g) {
        if (this.parSat[i]) return g.B;
        var tr = this.traek;
        if (tr && tr.slags === "par" && tr.i === i) return [tr.x, tr.y];
        return this.parPos[i] || g.Bs;
    };

    /* ----- Det, opgaverne bruger --------------------------------------------------- */
    P.maa = function (hvad) { return !this.opgaver || this.opgaver.tillad(hvad); };
    P.fri = function () { return this.opgaver && this.opgaver.erFri(); };

    /* Alle tre opgaver er loest: Kemichael roser (kun foerste gang) */
    P.alleLoest = function () {
        NK.gem(NOEGLE, { loest: true });
        if (this.rost) return;
        this.rost = true;
        this.ventRos = 2.4;             /* naar de sidste par er kommet frem (1,8 s) */
    };

    /* Den fri leg (eller fanen er gennemfoert): alle tre glas i badet */
    P.friStart = function () {
        this.forsoeg([0, 1, 2], []);
        this.termo.roert = true;
    };

    /* ----- Layout ------------------------------------------------------------------ */
    P.layout = function () {
        var W = this.L.b, H = this.L.h;
        var lay = { W: W, H: H };
        var kant = NK.klamp(W * 0.014, 8, 16);
        lay.kant = kant;
        lay.bordY = Math.round(H * 0.93);

        /* Kortet under raekken, midt i scenen og med en fast hoejde (R3) */
        var kb = Math.min(880, W - 2 * kant);
        var ks = this.e.kort.style;
        ks.left = Math.round((W - kb) / 2) + "px";
        ks.width = Math.round(kb) + "px";
        ks.right = "auto";
        ks.margin = "0";
        var zone = D.ZONE.form[window.innerHeight <= 720 ? 1 : 0];
        var luft = RAEKKE + zone + 10;
        lay.kortTop = luft;
        /* Over hvert vindue: navnet og kogepunktet, naar det kendes, og
           zigzagformlen til hoejre (12. dec. 2026) */
        var fs = NK.klamp(H * 0.022, 12, 15);
        var zigL = NK.klamp(H * 0.022, 12, 22);
        var titel = Math.round(Math.max(fs * 1.3 + 8, 1.5 * zigL + 6));
        lay.fs = fs;
        lay.zigL = zigL;
        var raad = lay.bordY - luft - titel;

        /* De tre zoomvinduer fylder det meste. Glassene staar smaa i et lavt
           vandbad nederst, hvert under sit vindue, og et lille stativ til
           venstre holder de glas, der venter. Termometeret staar til hoejre
           med kuglen nede i badet. */
        var tx = W - kant - 58;
        var gab = NK.klamp(W * 0.022, 12, 24);
        var R = NK.klamp(raad * 0.3, 80, 220);
        var gh = R * 0.68, hBakke = gh * 0.5;
        var under = gh * 1.47 + 6;       /* glasset, ballonen og lidt luft under vinduet (14 foer zigzagformlerne) */
        var stativB = Math.round(NK.klamp(gh * 0.9, 56, 110));
        var omr0 = kant + stativB + gab, omr1 = tx - 42;
        var zb = (omr1 - omr0 - 2 * gab) / 3, zh = zb * KASSE.H / KASSE.W;
        var maksZh = raad - under;
        if (zh > maksZh) { zh = maksZh; zb = zh * KASSE.W / KASSE.H; }
        var x0 = omr0 + (omr1 - omr0 - 3 * zb - 2 * gab) / 2;
        /* Yderst til venstre staar Kemichael, naar han roser til sidst (ca.
           255 enheder fra kanten, js/laerer.js). Er der luft til overs,
           rykker vinduerne til hoejre for ham; de bliver aldrig mindre for
           hans skyld, saa paa en bred skaerm daekker han en kort stund en
           del af det foerste vindue. */
        var mand = this.laererLaerredSkala ? 255 * this.laererLaerredSkala() + gab : 0;
        x0 = Math.max(x0, Math.min(mand, omr1 - 3 * zb - 2 * gab));
        /* Er der luft til overs (paa en stor skaerm), staar vinduerne midt i den */
        var zy = lay.bordY - under - zh;
        zy -= Math.max(0, zy - (luft + titel)) * 0.45;
        lay.zoom = [0, 1, 2].map(function (i) {
            return { x: Math.round(x0 + i * (zb + gab)), y: Math.round(zy), b: Math.round(zb), h: Math.round(zh) };
        });
        lay.titel = titel;

        lay.bad = Tg.badMaal(lay.zoom[0].x, tx + 34, lay.bordY, hBakke);
        var B = lay.bad;
        lay.gh = gh;
        lay.glas = lay.zoom.map(function (z) { return Tg.glasMaal(z.x + z.b / 2, B.glas.bund - 3, gh); });
        lay.termo = Tg.termoMaal(tx, B.glas.bund - 4, B.glas.bund - 4 - (luft + titel), D.T_FORM);
        /* Stativet staar paa bordet lige til venstre for vandbadet */
        lay.stativ = { x: B.glas.x - gab - stativB / 2, b: stativB, y: lay.bordY };
        lay.kop = { x: -200, y: lay.bordY };
        this.lay = lay;

        var z0 = lay.zoom[0], z2 = lay.zoom[2];
        this.saetAnker("form-anker-zoom", z0.x, z0.y - titel, z2.x + z2.b - z0.x, zh + titel);
        this.saetAnker("form-anker-bad", B.glas.x, lay.glas[0].top - 0.35 * gh, B.glas.b, lay.bordY - lay.glas[0].top + 0.35 * gh);
        this.saetAnker("form-anker-termometer", lay.termo.venstre - 6, lay.termo.top, lay.termo.b + 50, lay.termo.h);
        this.saetAnker("form-anker-stativ", lay.stativ.x - stativB / 2, lay.glas[0].top - 0.35 * gh, stativB, lay.bordY - lay.glas[0].top + 0.35 * gh);
    };

    /* Glassets plads i stativet: bunden staar paa stativets hylde */
    P.stativPlads = function () {
        var S = this.lay.stativ;
        return { x: S.x, y: S.y - 6 };
    };

    P.saetAnker = function (id, x, y, b, h) {
        var e = NK.el(id);
        if (!e) return;
        e.style.left = Math.round(x) + "px";
        e.style.top = Math.round(y) + "px";
        e.style.width = Math.round(b) + "px";
        e.style.height = Math.round(h) + "px";
    };

    P.tilpas = function () {
        if (this.L.tilpas() || !this.lay) this.layout();
    };

    /* ----- Kortet og tasterne -------------------------------------------------------- */
    P.visKort = function () { if (this.opgaver) this.opgaver.visKort(); };
    P.knap = function () { this.opgaver.enter(); };
    P.enter = function () { this.opgaver.enter(); };
    P.fokus = function () {};

    /* R: opgaven forfra; i den fri leg et nyt forsoeg ved 0 °C */
    P.nulstil = function () {
        if (this.fri()) { this.friStart(); return; }
        this.opgaver.forfra();
    };

    P.tast = function (tast, e) {
        if ((tast === "p" || tast === "P") && this.fri()) {
            var pause = !this.proever[0].pause;
            this.proever.forEach(function (p) { p.pause = pause; });
            return true;
        }
        if (/^Arrow(Up|Down)$/.test(tast) && !this.maa("termo")) { this.opgaver.spaer(); return true; }
        if (this.termo.tast(tast, e && e.shiftKey)) { this.opgaver.brug("termo"); return true; }
        return false;
    };

    /* ----- Kogningen ------------------------------------------------------------------- */
    /* Stoffer, der begynder at koge i samme billede (termometeret er
       trukket langt op i ét hug), kommer i raekke efter kogepunktet: det
       er den raekkefoelge, de ville koge i, hvis man varmede jaevnt op. */
    P.haendelser = function () {
        var mig = this, nye = [];
        this.proever.forEach(function (p, i) {
            p.hentHaendelser().forEach(function (h) {
                if (!mig.iBadet[i]) return;
                if (h.slags === "koge" && mig.raekke.indexOf(i) < 0 && nye.indexOf(i) < 0) nye.push(i);
            });
        });
        if (!nye.length) return;
        nye.sort(function (a, b) { return D.ISOMERER[a].kp - D.ISOMERER[b].kp; });
        this.raekke = this.raekke.concat(nye);
        if (this.opgaver && this.opgaver.erFri()) {
            var st = D.ISOMERER[nye[0]];
            this.opgaver.friBesked(st.Navn + " koger ved " + D.gradTekst(st.kp) + ".");
        }
    };

    /* ----- Tegneloekken ------------------------------------------------------------------ */
    P.opdater = function (dt) {
        this.tid += dt;
        var mig = this;
        if (this.koelUr > 0 && !this.termo.traekker) {
            this.koelUr -= dt;
            if (this.koelUr <= 0 && !this.maa("termo")) this.termo.animerTil(START, KOEL);
        }
        this.termo.opdater(dt);
        this.proever.forEach(function (p, i) {
            p.T = mig.termo.T;
            if (mig.iBadet[i] || mig.venter[i]) p.opdater(dt);
        });
        this.haendelser();
        if (this.ventRos > 0) {
            this.ventRos -= dt;
            if (this.ventRos <= 0 && this.laererFaerdig) this.laererFaerdig();
        }
        if (this.opdaterLaerer) this.opdaterLaerer(dt);
        this.opgaver.opdater(dt);
    };

    function gulRamme(ctx, x, y, b, h, tid) {
        var a = 0.7 + 0.3 * Math.sin(tid * 4);
        ctx.save();
        ctx.strokeStyle = "rgba(242, 197, 61, " + a + ")";
        ctx.lineWidth = 2.5;
        NK.rundtRekt(ctx, x, y, b, h, 7);
        ctx.stroke();
        ctx.restore();
    }

    function blid(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

    P.tegn = function () {
        var ctx = this.L.ctx, lay = this.lay;
        if (!lay) return;
        var mig = this, B = lay.bad, opf = this.opgaver.opfordring(), boble = null;
        Tg.rum(ctx, lay.W, lay.H, lay.bordY + 6);
        Tg.bord(ctx, 0, lay.W, lay.bordY, lay.H + 10);

        /* Stativet med de glas, der venter */
        var S = lay.stativ, sp = this.stativPlads();
        var nogenVenter = this.venter.some(function (v) { return v; });
        var tr = this.traek;
        if (nogenVenter) Tg.stativ(ctx, S.x - S.b / 2, S.x + S.b / 2, S.y, lay.gh * 0.55, [S.x]);
        /* Rundvisningen viser kun stativet, naar der staar et glas i det */
        var ank = NK.el("form-anker-stativ");
        if (ank && ank.hidden === nogenVenter) ank.hidden = !nogenVenter;

        /* Pladsen i badet til det glas, der venter: stiplet og med "?" (R13) */
        this.venter.forEach(function (v, i) {
            if (!v) return;
            var G = lay.glas[i];
            ctx.save();
            ctx.strokeStyle = "#5a5f6c";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            NK.rundtRekt(ctx, G.venstre - 6, G.top - 6, G.b + 12, G.bund - G.top + 8, 8);
            ctx.stroke();
            ctx.setLineDash([]);
            NK.tekst(ctx, "?", G.mund.x, (G.top + G.bund) / 2, { font: "700 20px Lexend, 'Segoe UI', sans-serif", farve: "#8a909c", justering: "center", linje: "middle" });
            ctx.restore();
        });

        /* Glassene i vandet og bakken over dem */
        function glasHer(i) {
            var G = lay.glas[i], k = mig.ind(i);
            if (k >= 1) return G;
            var fra = mig.indFra[i], e = blid(k);
            var x = fra.x + (G.mund.x - fra.x) * e, y = fra.y + (G.bund - fra.y) * e - Math.sin(k * Math.PI) * lay.gh * 0.25;
            return Tg.glasMaal(x, y, lay.gh);
        }
        this.proever.forEach(function (p, i) {
            if (!mig.iBadet[i]) return;
            var over = mig.over && mig.over.slags === "glas" && mig.over.i === i;
            Tg.glas(ctx, glasHer(i), p.makro(), mig.tid, { ballonFarve: FARVER[i], lys: over ? 1 : 0, udenBallon: true });
        });
        Tg.vandbad(ctx, B, this.tid, this.termo.T);
        this.proever.forEach(function (p, i) {
            if (!mig.iBadet[i]) return;
            var G = glasHer(i);
            Tg.ballon(ctx, G.mund.x, G.mund.y, G.s, p.makro().ballon, mig.tid + i, FARVER[i], {});
        });

        /* Glassene i stativet (eller i haanden), med navnet under */
        this.venter.forEach(function (v, i) {
            if (!v) return;
            var her = tr && tr.slags === "glas" && tr.i === i && tr.flyttet ? { x: tr.x, y: tr.y + lay.gh * 0.5 } : sp;
            var G = Tg.glasMaal(her.x, her.y, lay.gh), p = mig.proever[i];
            Tg.glas(ctx, G, p.makro(), mig.tid, { ballonFarve: FARVER[i], udenBallon: true });
            Tg.ballon(ctx, G.mund.x, G.mund.y, G.s, p.makro().ballon, mig.tid + i, FARVER[i], {});
            ctx.font = "600 " + NK.klamp(lay.W * 0.0095, 12, 14) + "px Lexend, 'Segoe UI', sans-serif";
            Tg.skilt(ctx, Math.max(sp.x, ctx.measureText(D.ISOMERER[i].navn).width / 2 + 6), S.y + 14, [D.ISOMERER[i].navn], { px: NK.klamp(lay.W * 0.0095, 12, 14), lexend: true, farve: "#eef2f6" });
            if (opf && opf.el === "glas:" + i && !(tr && tr.slags === "glas")) {
                var top = G.top - 26 * G.s;
                var rb = Math.max(G.b + 22, S.b * 0.9);
                gulRamme(ctx, sp.x - rb / 2, top, rb, S.y + 9 - top, mig.tid);
                var M = lay.glas[i];
                Tg.buePil(ctx, sp.x + rb / 2 + 2, top + 22, M.mund.x - 6, M.top - 4, mig.tid,
                    (sp.x + M.mund.x) / 2, Math.min(top, M.top) - lay.gh * 0.5);
                boble = { x: sp.x, y: top - 8, tekst: opf.tekst, min: 4, max: lay.W - 4 };
            }
        });

        /* Termometeret i vandbadet. Haandtaget er der kun, naar termometeret
           maa bruges (REGELSAET 19a, som paa fane 1), og saa har det gul
           ramme, pil og boble. 12. dec. 2026 efter Niels: "kan det ikke bare
           stå på 0, når man ikke må pille ved det.. og så lad det være
           tydeligt, når man må pille ved det." */
        var trT = this.traek && this.traek.slags === "termo";
        var termoOpf = !!(opf && opf.el === "termo");
        var hd = Tg.termometer(ctx, lay.termo, this.termo.T, {
            trin: 5, store: 10, tid: this.tid,
            haandtag: this.over && this.over.slags === "termo", traekker: trT,
            puls: termoOpf, udenHaandtag: !this.maa("termo") && !trT
        });
        if (termoOpf && !trT) {
            var TM = lay.termo;
            var tH = Math.min(lay.W - 3, TM.x + 18 * TM.s + 30);
            gulRamme(ctx, TM.venstre - 8, TM.yTop - 14, tH - TM.venstre + 8, TM.bund - TM.yTop + 18, this.tid);
            Tg.traekPil(ctx, hd.x, hd.y, hd.r * 2 + 18, this.tid);
            boble = { x: TM.venstre - 14, y: hd.y, kl: "venstre", tekst: opf.tekst };
        }

        /* Zoomvinduerne med navnet over: kun for glas i badet, og foerst
           naar glasset er landet. Over vinduet staar navnet og kogepunktet,
           naar det kendes, og til hoejre zigzagformlen. Er der ikke plads til
           ordet kogepunkt, staar kun temperaturen; ellers skrumper skriften
           (mindst 10 px). Der regnes altid med plads til kogepunktet, saa
           skriften ikke hopper, naar det kommer. */
        var fs = lay.fs, zigL = lay.zigL;
        function kpTekst(i, form) { return (form ? "" : "kogepunkt ") + D.gradTekst(D.ISOMERER[i].kp); }
        ctx.save();
        function bred(i, form, f) {
            ctx.font = Tg.font("700", f);
            var b = ctx.measureText(D.ISOMERER[i].navn + "   ").width;
            ctx.font = Tg.font("600", f);
            return b + ctx.measureText(kpTekst(i, form)).width;
        }
        function plads(i) { return lay.zoom[i].b - 17 - ZIGZAG[i].bred * zigL - 12; }
        var iBad = [0, 1, 2].filter(function (i) { return mig.iBadet[i]; });
        var form = iBad.every(function (i) { return fs * plads(i) / bred(i, 0, fs) >= 12; }) ? 0 : 1;
        var fsE = fs;
        iBad.forEach(function (i) { fsE = Math.min(fsE, Math.floor(fs * plads(i) / bred(i, form, fs) * 2) / 2); });
        fsE = Math.max(10, fsE);
        ctx.restore();

        this.proever.forEach(function (p, i) {
            if (!mig.iBadet[i]) return;
            var z = lay.zoom[i], G = lay.glas[i], k = mig.ind(i), st = D.ISOMERER[i];
            if (k < 1) return;
            var alfa = NK.klamp((mig.tid - mig.indTid[i] - GLID) / 0.4, 0, 1);
            if (mig.indTid[i] === undefined) alfa = 1;
            ctx.save();
            ctx.globalAlpha *= alfa;
            var fra = { x: G.ind.x0, y: G.ind.bund - G.fuld - 4 * G.s, b: G.ind.x1 - G.ind.x0, h: G.fuld + 4 * G.s };
            Tg.zoomLinjerOp(ctx, fra, z);
            var pf = mig.parFade(i);
            if (pf < 1) Tg.zoomKasse(ctx, z, p, { lys: mig.over && mig.over.slags === "zoom" && mig.over.i === i ? 0.6 : 0 });
            if (pf > 0) {
                ctx.save();
                ctx.globalAlpha *= pf;
                mig.tegnPar(ctx, i, opf, function (b) { boble = b; });
                ctx.restore();
            }
            /* Navnet med ballonens farve, kogepunktet og zigzagformlen */
            var ym = z.y - 5 - fsE * 0.6;
            ctx.fillStyle = FARVER[i];
            ctx.beginPath();
            ctx.arc(z.x + 7, ym, 5, 0, Math.PI * 2);
            ctx.fill();
            NK.tekst(ctx, st.navn, z.x + 17, ym, { font: Tg.font("700", fsE), farve: "#eef2f6", linje: "middle" });
            if (mig.kpKendt(i)) {
                ctx.font = Tg.font("700", fsE);
                var nb = ctx.measureText(st.navn + "   ").width;
                NK.tekst(ctx, kpTekst(i, form), z.x + 17 + nb, ym, { font: Tg.font("600", fsE), farve: "#c8ced6", linje: "middle" });
            }
            tegnZigzag(ctx, i, z.x + z.b - 6, z.y - 5, zigL);
            ctx.restore();
        });

        if (this.laererTegnOver) this.laererTegnOver(ctx);
        this.visBoble(boble);
    };

    /* Et vindue med to molekyler. Det andet kan traekkes op ad det foerste;
       naar det sidder, lyser kontaktfladen op som i bogens figur. */
    P.tegnPar = function (ctx, i, opf, saetBoble) {
        var z = this.lay.zoom[i], g = this.parGeo(i), s = g.s;
        ctx.save();
        ctx.fillStyle = "#0b0d12";
        NK.rundtRekt(ctx, z.x, z.y, z.b, z.h, 10);
        ctx.fill();
        ctx.beginPath();
        NK.rundtRekt(ctx, z.x, z.y, z.b, z.h, 10);
        ctx.clip();
        var Bp = this.parB(i, g);
        if (!this.parSat[i]) {
            /* Pladsen, det andet molekyle skal laegges paa: stiplede ringe (R13) */
            ctx.save();
            ctx.strokeStyle = "rgba(224, 123, 46, 0.55)";
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            NK.Form.kugler(g.f, g.B[0], g.B[1], g.aB).forEach(function (q) {
                ctx.beginPath();
                ctx.arc(g.ox + q[0] * s, g.oy + q[1] * s, s * 0.95, 0, Math.PI * 2);
                ctx.stroke();
            });
            ctx.restore();
        }
        Tg.molekyle(ctx, g.f, g.A[0], g.A[1], g.aA, s, g.ox, g.oy, "#ffb74d");
        Tg.molekyle(ctx, g.f, Bp[0], Bp[1], g.aB, s, g.ox, g.oy, "#e07b2e");
        /* Kontaktfladen */
        if (this.parSat[i]) {
            var a = NK.klamp((this.tid - this.parTid[i]) / 0.6, 0, 1);
            var pk = g.kontakt.slice().sort(function (p, q) { return p[0] - q[0]; });
            var x0 = pk[0][0], x1 = pk[pk.length - 1][0], ym = 0;
            pk.forEach(function (p) { ym += p[1]; });
            ym /= pk.length;
            var halv = Math.max((x1 - x0) / 2 + 0.35, 0.45);
            var cx = (x0 + x1) / 2;
            ctx.save();
            ctx.globalAlpha *= 0.9 * a;
            ctx.shadowColor = "rgba(255, 196, 70, 0.95)";
            ctx.shadowBlur = s * 1.1;
            ctx.strokeStyle = "#ffc247";
            ctx.lineCap = "round";
            ctx.lineWidth = Math.max(4, s * 0.55);
            ctx.beginPath();
            ctx.moveTo(g.ox + (cx - halv) * s, g.oy + ym * s);
            ctx.lineTo(g.ox + (cx + halv) * s, g.oy + ym * s);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
        var over = this.over && this.over.slags === "par" && this.over.i === i;
        ctx.strokeStyle = over ? "rgba(242, 197, 61, 0.9)" : "#3d4252";
        ctx.lineWidth = over ? 2.5 : 2;
        NK.rundtRekt(ctx, z.x, z.y, z.b, z.h, 10);
        ctx.stroke();
        /* Gul ramme om molekylet, der skal traekkes */
        var tr = this.traek;
        if (opf && opf.el === "par:" + i && !this.parSat[i] && !(tr && tr.slags === "par")) {
            var r = (g.R + 0.4) * s;
            gulRamme(ctx, g.ox + Bp[0] * s - r, g.oy + Bp[1] * s - r, 2 * r, 2 * r, this.tid);
            saetBoble({ x: g.ox + Bp[0] * s, y: Math.min(z.y + z.h - 4, g.oy + Bp[1] * s + r + 10), kl: "under", tekst: opf.tekst,
                        min: z.x - 40, max: z.x + z.b + 40 });
        }
    };

    /* Boblen med pil ved det, eleven skal bruge (som paa fane 1) */
    P.visBoble = function (b) {
        var e = this.e.boble;
        if (!e) return;
        if (!b || !b.tekst) { if (!e.hidden) e.hidden = true; return; }
        if (e.textContent !== b.tekst) e.textContent = b.tekst;
        var kl = "varm-boble" + (b.kl ? " " + b.kl : "");
        if (e.className !== kl) e.className = kl;
        e.hidden = false;
        var x = b.x, pil = 0;
        if (b.kl !== "venstre" && b.min !== undefined) {
            var halv = e.offsetWidth / 2 + 4;
            var cx = NK.klamp(x, b.min + halv, Math.max(b.min + halv, b.max - halv));
            pil = NK.klamp(x - cx, -halv + 14, halv - 14);
            x = cx;
        }
        e.style.left = Math.round(x) + "px";
        e.style.top = Math.round(b.y) + "px";
        e.style.setProperty("--pil", Math.round(pil) + "px");
    };

    /* ----- Musen ---------------------------------------------------------------------------- */
    P.hvadErUnder = function (pt) {
        var lay = this.lay, i;
        if (!lay) return null;
        if (this.laererUnder && this.laererUnder(pt.x, pt.y)) return { slags: "laerer" };
        if (this.termo.rammer(pt, lay.termo)) return { slags: "termo" };
        /* Glasset i stativet */
        var sp = this.stativPlads();
        for (i = 0; i < 3; i++) {
            if (!this.venter[i]) continue;
            var Gs = Tg.glasMaal(sp.x, sp.y, lay.gh);
            if (Math.abs(pt.x - sp.x) <= Math.max(Gs.b, lay.stativ.b) / 2 + 6 && pt.y >= Gs.top - Gs.h * 0.35 && pt.y <= lay.stativ.y + 26) return { slags: "stativ", i: i };
        }
        /* Det andet molekyle i et par */
        for (i = 0; i < 3; i++) {
            if (this.parFade(i) < 1 || this.parSat[i] || !this.iBad(i)) continue;
            var g = this.parGeo(i), Bp = this.parB(i, g);
            var bx = g.ox + Bp[0] * g.s, by = g.oy + Bp[1] * g.s;
            if (Math.hypot(pt.x - bx, pt.y - by) <= (g.R + 0.6) * g.s) return { slags: "par", i: i };
        }
        for (i = 0; i < 3; i++) {
            if (!this.iBadet[i]) continue;
            var G = lay.glas[i];
            if (pt.x >= G.venstre - 6 && pt.x <= G.venstre + G.b + 6 && pt.y >= G.top - G.h * 0.35 && pt.y <= G.bund) return { slags: "glas", i: i };
        }
        for (i = 0; i < 3; i++) {
            if (!this.iBadet[i]) continue;
            var z = lay.zoom[i];
            if (pt.x >= z.x && pt.x <= z.x + z.b && pt.y >= z.y - lay.titel && pt.y <= z.y + z.h) return { slags: "zoom", i: i };
        }
        return null;
    };

    /* Maa det under musen bruges nu? Kun det, kortet beder om (R17, R20) */
    P.maaBruge = function (u) {
        if (!u) return false;
        if (u.slags === "termo") return this.maa("termo");
        if (u.slags === "stativ") return this.maa("glas:" + u.i);
        if (u.slags === "par") return this.maa("par:" + u.i);
        return true;
    };

    P.overBadet = function (pt) {
        var B = this.lay.bad.glas;
        return pt.x >= B.x && pt.x <= B.x + B.b && pt.y >= this.lay.zoom[0].y + this.lay.zoom[0].h && pt.y <= this.lay.bordY + 10;
    };

    P.klikInfo = function (u) {
        if (!this.fri() || !u.i && u.i !== 0) return;
        var st = D.ISOMERER[u.i];
        if (u.slags === "zoom") this.opgaver.friBesked(st.Navn + ", C₅H₁₂. Hver kugle er et C-atom med dets H-atomer.");
        else if (u.slags === "glas") this.opgaver.friBesked(st.Navn + ", C₅H₁₂. " + (this.kogt(u.i) ? st.Navn + " koger ved " + D.gradTekst(st.kp) + "." : st.Navn + " har ikke kogt endnu."));
    };

    P.koblMus = function () {
        var mig = this, c = this.L.canvas;
        c.addEventListener("pointerdown", function (e) {
            var pt = mig.L.punkt(e);
            var u = mig.hvadErUnder(pt);
            if (!u) return;
            if (u.slags === "laerer") { if (mig.laererKlik) mig.laererKlik(pt.x, pt.y); return; }
            if (!mig.maaBruge(u)) { mig.opgaver.spaer(); return; }
            if (u.slags === "termo") {
                if (mig.termo.start(pt, mig.lay.termo)) {
                    mig.traek = { slags: "termo" };
                    mig.opgaver.brug("termo");
                }
            } else if (u.slags === "stativ") {
                mig.traek = { slags: "glas", i: u.i, start: pt, x: pt.x, y: pt.y, flyttet: false };
                mig.opgaver.brug("glas:" + u.i);
            } else if (u.slags === "par") {
                var g = mig.parGeo(u.i), Bp = mig.parB(u.i, g);
                mig.traek = { slags: "par", i: u.i, dx: Bp[0] - (pt.x - g.ox) / g.s, dy: Bp[1] - (pt.y - g.oy) / g.s, x: Bp[0], y: Bp[1] };
                mig.opgaver.brug("par:" + u.i);
            } else {
                mig.klikInfo(u);
                return;
            }
            try { c.setPointerCapture(e.pointerId); } catch (x) { /* ikke vigtigt */ }
        });
        c.addEventListener("pointermove", function (e) {
            var pt = mig.L.punkt(e), tr = mig.traek;
            if (tr) {
                if (tr.slags === "termo") { mig.termo.flyt(pt, mig.lay.termo); c.style.cursor = "ns-resize"; return; }
                if (tr.slags === "glas") {
                    tr.x = pt.x; tr.y = pt.y;
                    if (!tr.flyttet && Math.abs(pt.x - tr.start.x) + Math.abs(pt.y - tr.start.y) > 6) tr.flyttet = true;
                }
                if (tr.slags === "par") {
                    var g = mig.parGeo(tr.i);
                    tr.x = NK.klamp((pt.x - g.ox) / g.s + tr.dx, g.min[0] - 1, g.max[0] + 1);
                    tr.y = NK.klamp((pt.y - g.oy) / g.s + tr.dy, g.min[1] - 1, g.max[1] + 1);
                }
                c.style.cursor = "grabbing";
                return;
            }
            var u = mig.hvadErUnder(pt);
            mig.over = mig.maaBruge(u) ? u : null;
            var s = mig.over && mig.over.slags;
            c.style.cursor = !s ? "default" : (s === "termo" ? "ns-resize" : (s === "stativ" || s === "par" ? "grab" : "pointer"));
        });
        c.addEventListener("pointerleave", function () { if (!mig.traek) { mig.over = null; c.style.cursor = "default"; } });
        c.addEventListener("pointercancel", function () { mig.slipTraek(null); });
        c.addEventListener("pointerup", function (e) { mig.slipTraek(mig.L.punkt(e)); });
    };

    /* Et traek bedoemmes, naar det slippes (R9) */
    P.slipTraek = function (pt) {
        var tr = this.traek;
        this.traek = null;
        if (!tr) return;
        if (tr.slags === "termo") {
            this.termo.slip();
        } else if (tr.slags === "glas") {
            /* Et klik eller et glas sluppet over vandbadet saettes i */
            if (!tr.flyttet) this.saetIBad(tr.i);
            else if (pt && this.overBadet(pt)) this.saetIBad(tr.i, { x: pt.x, y: pt.y + this.lay.gh * 0.5 });
            else this.opgaver.brugt["glas:" + tr.i] = false;
        } else if (tr.slags === "par") {
            var g = this.parGeo(tr.i);
            if (Math.hypot(tr.x - g.B[0], tr.y - g.B[1]) <= SNAP) {
                this.saetPar(tr.i);
            } else {
                this.parPos[tr.i] = [tr.x, tr.y];
                this.opgaver.brugt["par:" + tr.i] = false;
            }
        }
    };

    NK.SimForm = SimForm;
}());
