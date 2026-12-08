/* =====================================================================
   sim_vand.js - fane 3 I vand: byggepladen, glasset, tommelfingerreglen
   og luppen

   Runde T33 (8. dec. 2026): fanen er flyttet over paa
   ../faelles/opgavemotor.js. Opgaverne og teksterne er de samme, som Niels
   godkendte i T11c (28. nov. 2026); de staar nu i js/opgaver.js.
     * Fra venstre: byggepladen (js/byg.js), reagensglasset med vand og
       stoffet (js/instrument.js), og til hoejre tommelfingerreglen og
       luppen (js/lup_vand.js) under den.
     * Reglen og luppen er vaek, til de bruges (R13). Glasset kan vaere
       skjult: saa staar det tomt med et "?" under, hvor svaret kommer.
     * I luppen traekker eleven selv vandmolekylerne fra bakken hen paa
       molekylet og ordene polær og upolær ind i saetningerne. Vand, der
       slippes paa kaeden, glider roligt tilbage med en stille besked (R11).
       Et forkert ord i en saetning er et forkert svar.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F, D = NK.Data, T = NK.Tegn;
    var PLADE = { x: 8, y: 6, b: 420, h: 360 };
    var GLAS = { x: 440, y: 6, b: 150, h: 360 };
    var REGEL = { x: 606, y: 6, b: 586, h: 122 };
    var LUP = { x: 606, y: 158, b: 586, h: 208 };
    var GRUPPER = ["H", "OH", "COOH"];
    var RYST = 1.7;                       /* saa laenge rystes glasset, og lagene skilles */

    function SimVand() {
        this.bordY = 372;
        this.tid = 0;
        this.plade = new NK.Byg(PLADE, { grupper: GRUPPER, maksSkala: 34, navnH: 36 });
        this.glas = new NK.Glas();
        this.lup = new NK.LupVand();
        this.nulstil(0, null, { id: "alkohol" });
    }
    var P = SimVand.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.fri = false;
        this.greb = null;
        this.tilbage = null;
        this.vis = { kontrol: false, brikker: [], navn: 2, stil: false };
        this.glasVis = "vis";             /* "vis", "skjult" eller false */
        this.glasFilm = false;
        this.regelVis = false;
        this.lupVis = false;
        this.om = null;
        this.lupModus("vand");
        this.saet(this.o.id === "glycerol" ? D.stof("glycerol", 3) : D.stof("OH", 2), false);
        this.lup.nulstil();
        if (this.o.id === "syre" || this.o.id === "glycerol") this.glasVis = "skjult";
    };
    P.friStart = function () {
        this.nulstil(0, null, { id: "alkohol" });
        this.fri = true;
        this.vis = { kontrol: true, brikker: GRUPPER.slice(), navn: 2, stil: true };
        this.regelVis = true;
        this.lupVis = true;
        this.lupModus("fri");
    };

    /* Det, luppen lader eleven goere: vand, ord, intet (alt staar fremme) eller fri leg */
    P.lupModus = function (m) {
        this.lup.modus = {
            vand: { vand: true, ord: false, klammer: "skjul", auto: false },
            ord: { vand: false, ord: true, klammer: "ord", auto: false },
            alt: { vand: false, ord: false, klammer: "vis", auto: true },
            fri: { vand: true, ord: false, klammer: "vis", auto: false }
        }[m];
        this.modus = m;
    };

    P.stofNu = function () { return this.stof; };
    P.saet = function (s, film) {
        this.stof = s;
        this.plade.saet(s, film);
        this.glas.saet(s, !film);
        this.lup.saet(s, !film);
    };

    /* Glasset kommer frem og rystes (efter et svar) */
    P.visGlas = function (film) {
        this.glasVis = "vis";
        if (film) { this.glas.t = 0; this.glasFilm = true; }
        else this.glas.t = 9;
    };
    P.glasFaerdigt = function () { return this.glasVis === "vis" && this.glas.t >= RYST; };

    P.iGang = function () {
        var lup = this.lup, fast = false;
        for (var k in lup.fast) if (Object.prototype.hasOwnProperty.call(lup.fast, k) && lup.fast[k].t < 1) fast = true;
        return this.plade.iGang() || !!this.tilbage || (this.glasFilm && this.glas.t < RYST) || fast || lup.flyv.length > 0;
    };
    P.opdater = function (dt) {
        this.tid += dt;
        this.plade.opdater(dt);
        this.glas.opdater(dt);
        if (this.glasFilm && this.glas.t >= RYST) this.glasFilm = false;
        this.lup.opdater(dt);
        if (this.tilbage) { this.tilbage.t += dt / 0.35; if (this.tilbage.t >= 1) this.tilbage = null; }
    };

    /* ----- Byggepladen -------------------------------------------------------------------- */
    P.laengde = function (d) {
        var s = this.stof, n = s.n + d;
        if (s.g === "glycerol") return;
        if (n < 0) { this.besked(D.kortest); return; }
        if (n > D.maksN(s.g)) { this.besked(D.laengst); return; }
        this.saet(D.stof(s.g, n), true);
        if (!this.stof.organisk && this.fri) this.besked(D.PAASKE[this.stof.id]);
    };
    P.gruppe = function (g) {
        var s = this.stof, n = s.g === "glycerol" ? 3 : s.n;
        if (g === s.g) return;
        if (g === "COOH" && n > D.maksN("COOH")) n = D.maksN("COOH");
        this.saet(D.stof(g, n), true);
    };
    P.besked = function (t) {
        if (!t || !this.motor) return;
        this.motor.sig(NK.Opgavemotor.rig(t), "peger");
    };
    P.stille = function () {
        var m = this.motor;
        if (m && m.besked && (m.besked.kl === "peger" || m.besked.kl === "skidt")) m.sig("", "");
    };

    /* ----- Musen -------------------------------------------------------------------------- */
    P.hvad = function (pt) {
        this.plade.vis = this.vis;
        var h = this.plade.hvad(pt);
        if (h && h !== "formel") return h;
        if (this.lupVis) {
            var g = this.lup.hvad(LUP, pt);
            if (g) return g.slags === "vand" ? "vand" : "ord";
        }
        return h;
    };
    P.traekkes = function (id) { return id === "vand" || id === "ord" || /^brik-/.test(id || ""); };
    P.grib = function (id, pt) {
        if (id === "vand" || id === "ord") {
            var g = this.lup.hvad(LUP, pt);
            if (!g) return;
            this.greb = { lup: g, x: pt.x, y: pt.y };
            this.lup.traekker(g);
            return;
        }
        this.greb = { g: id.slice(5), x: pt.x, y: pt.y };
    };
    P.flyt = function (id, pt) { if (this.greb) { this.greb.x = pt.x; this.greb.y = pt.y; } };
    P.slip = function (id, pt) {
        var g = this.greb;
        this.greb = null;
        if (!g) return;
        if (g.lup) { this.lup.traekker(null); this.slipLup(g.lup, pt); return; }
        var b = this.plade.r.brik[g.g];
        if (Math.hypot(pt.x - (b.x + b.b / 2), pt.y - (b.y + b.h / 2)) < 30 || this.plade.slipOmraade(pt)) { this.gruppe(g.g); return; }
        this.tilbage = { g: g.g, x: pt.x, y: pt.y, t: 0 };
        this.besked("Slip gruppen på molekylet.");
    };

    /* Vandet eller et ord er sluppet i luppen (R11): vandet, der glider af, giver en stille
       besked, et forkert ord i en saetning er et forkert svar */
    P.slipLup = function (g, pt) {
        var res = this.lup.slip(LUP, g, pt), s = this.stof, B = D.VAND_BESKED;
        if (res.slags === "fast") this.stille();
        else if (res.slags === "molekyle") this.besked(s.id === "vand" ? B.andet : (!s.polaere ? B.upolaer : B.kaede));
        else if (res.slags === "optaget") this.besked(B.optaget);
        else if (res.slags === "ord") {
            if (res.ok) this.stille();
            else if (!this.fri && this.motor) this.motor.sceneFejl(res.ord === "polaer" ? B.polaerPaaKaede : B.upolaerPaaGruppe);
        }
    };

    P.klik = function (id) {
        if (id === "plus") this.laengde(1);
        if (id === "minus") this.laengde(-1);
        if (id === "stil-alle" || id === "stil-zigzag") this.plade.stil = id.slice(5);
    };

    P.sted = function (id) {
        var r = this.plade.r;
        if (id === "plus" || id === "minus") return { x: r[id].x, y: r[id].y, b: r[id].b, h: r[id].h, side: id === "plus" ? "hoejre" : "venstre" };
        if (/^brik-/.test(id || "")) { var q = r.brik[id.slice(5)]; return { x: q.x, y: q.y, b: q.b, h: q.h, side: "over" }; }
        if ((id === "vand" || id === "ord") && this.lup.cache) {
            var B = this.lup.cache.bakke;
            return { x: B.x, y: B.y, b: B.b, h: B.h, side: "venstre" };
        }
        if (id === "glas") return this.spmR();
        if (id === "regel") return REGEL;
        if (id === "lup") return LUP;
        if (id === "formel") return this.plade.formelRamme();
        return null;
    };

    /* Pladsen under glasset, hvor "Ét lag" eller "To lag" kommer til at staa */
    P.spmR = function () { return { x: GLAS.x + 12, y: GLAS.y + GLAS.h - 50, b: GLAS.b - 24, h: 32 }; };

    /* ----- Tegningen ------------------------------------------------------------------------ */
    P.tegn = function (ctx, tid, over) {
        var s = this.stof;
        this.plade.tegn(ctx, { vis: this.vis, over: over, greb: this.greb && this.greb.g ? this.greb : null, om: this.om === "formel" ? "formel" : null });

        /* Glasset */
        var gr = null;
        if (this.glasVis) {
            var skjult = this.glasVis === "skjult";
            gr = this.glas.tegn(ctx, GLAS, { skjult: skjult, skjultTekst: "", utenSpm: true });
            if (skjult) { var q = this.spmR(); H.spm(ctx, q.x, q.y, q.b, q.h, 22); }
            if (this.om === "glas" && gr) H.omRing(ctx, gr, 8);
        }

        /* Tommelfingerreglen. Pilen paa stoffets tal kommer, naar glasset kan ses */
        if (this.regelVis) {
            NK.tegnRegel(ctx, REGEL, s, { skjult: this.glasVis !== "vis" });
            if (this.om === "regel") H.omRing(ctx, REGEL, 8);
        }

        /* Luppen */
        if (this.lupVis) this.tegnLup(ctx, gr);

        /* Det, der traekkes */
        if (this.greb && this.greb.g) this.plade.tegnGreb(ctx, this.greb.g, this.greb.x, this.greb.y);
        if (this.tilbage) {
            var b = this.plade.r.brik[this.tilbage.g], u = NK.blod(this.tilbage.t);
            this.plade.tegnGreb(ctx, this.tilbage.g, this.tilbage.x + (b.x + b.b / 2 - this.tilbage.x) * u, this.tilbage.y + (b.y + b.h / 2 - this.tilbage.y) * u);
        }
    };

    /* Luppen: et lyst kort med en kegle fra et forstoerrelsesglas paa glasset */
    P.tegnLup = function (ctx, gr) {
        var s = this.stof, R = LUP;
        if (gr && this.glasVis === "vis") this.tegnKegle(ctx, gr, R);
        var titel = s.id === "vand" ? "Luppen: vandmolekyler" : "Luppen: " + s.navn + " og vand";
        H.tekst(ctx, titel, R.x + R.b / 2, R.y - 13, 16, "#e6eaef", "center", "500");
        H.papir(ctx, R.x, R.y, R.b, R.h);
        var traek = this.greb && this.greb.lup ? { g: this.greb.lup, x: this.greb.x, y: this.greb.y } : null;
        this.lup.tegn(ctx, R, traek);
        if (this.om === "lup") H.omRing(ctx, R, 8);
    };

    /* Forstoerrelsesglasset paa det oeverste lag i glasset og keglen derfra hen til luppen */
    P.tegnKegle = function (ctx, gr, R) {
        var cx = gr.x + gr.b / 2, cy = gr.y + gr.h * 0.47, r = Math.min(18, gr.b * 0.13);
        var tx = R.x, t1 = R.y + 10, t2 = R.y + R.h - 10;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.4, cy - r * 0.92);
        ctx.lineTo(tx, t1);
        ctx.lineTo(tx, t2);
        ctx.lineTo(cx + r * 0.4, cy + r * 0.92);
        ctx.closePath();
        ctx.fillStyle = "rgba(242, 197, 61, 0.07)";
        ctx.fill();
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(214, 160, 20, 0.7)";
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.4, cy - r * 0.92); ctx.lineTo(tx, t1);
        ctx.moveTo(cx + r * 0.4, cy + r * 0.92); ctx.lineTo(tx, t2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#c99400";
        ctx.stroke();
        ctx.restore();
    };

    NK.SimVand = SimVand;
    void F; void T;
}());
