/* =====================================================================
   sim_spil.js - elevens liste (fane 3) og spillet (fane 4) i den samlede Ioner

   Ny 5. dec. 2026 i Ionernes navne, flyttet hertil samme dag, da de to
   animationer blev samlet. Slags scene (o.slags):
     "spil"  - highscore paa tid (R26): en ion eller et navn stort i
               midten og tre svarplader. Klikket er svaret (R9). Hver
               anden runde gaar fra formel til navn og omvendt.
     "fejl"  - Find fejlen, sidste opgave paa fane 3: en elevs liste med
               fire navne, hvor ét er forkert. Eleven klikker paa linjen.
               Bagefter kommer en femte linje med bly, Pb²⁺ (Niels: kun
               "den danner både Pb²⁺ og Pb⁴⁺", ingen hovedgruppe).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, F = H.F;
    var PAPIR = { x: 60, y: 12, b: 1080, h: 352 };
    var PLADE = { y: 238, b: 280, h: 84, x: [150, 460, 770] };

    /* Ionerne i spillet: formel, ladning, navn, to forkerte navne og to forkerte formler.
       De forkerte er typiske fejl: romertal, hvor der ikke skal være et, intet romertal, hvor
       der skal, -id på en positiv ion, grundstoffets navn, forkert fortegn og forkert symbol. */
    var ION = [
        ["Na⁺", 1, "natriumion", ["natrium", "natrium(I)ion"], ["Na⁻", "N⁺"]],
        ["K⁺", 1, "kaliumion", ["kalium", "kalium(I)ion"], ["K⁻", "Ka⁺"]],
        ["Mg²⁺", 2, "magnesiumion", ["magnesium(II)ion", "magnesium"], ["Mg⁺", "Mn²⁺"]],
        ["Ca²⁺", 2, "calciumion", ["calcium(II)ion", "calcium"], ["Ca⁺", "Ca²⁻"]],
        ["Al³⁺", 3, "aluminiumion", ["aluminium(III)ion", "aluminid"], ["Al³⁻", "Al⁺"]],
        ["Fe²⁺", 2, "jern(II)ion", ["jernion", "jern(III)ion"], ["Fe³⁺", "Fe²⁻"]],
        ["Fe³⁺", 3, "jern(III)ion", ["jern(II)ion", "jernion"], ["Fe²⁺", "Fe³⁻"]],
        ["Cu⁺", 1, "kobber(I)ion", ["kobberion", "kobber(II)ion"], ["Cu²⁺", "Co⁺"]],
        ["Cu²⁺", 2, "kobber(II)ion", ["kobber(I)ion", "kobberion"], ["Cu⁺", "Cu²⁻"]],
        ["Ag⁺", 1, "sølv(I)ion", ["sølv(II)ion", "sølv"], ["Ag²⁺", "Au⁺"]],
        ["Zn²⁺", 2, "zink(II)ion", ["zink(I)ion", "zinkid"], ["Zn⁺", "Zn²⁻"]],
        ["Cl⁻", -1, "chlorid", ["chlor", "chlor(I)id"], ["Cl⁺", "Cl₂"]],
        ["F⁻", -1, "fluorid", ["fluor", "fluor(I)id"], ["F⁺", "Fl⁻"]],
        ["Br⁻", -1, "bromid", ["brom", "brom(I)id"], ["Br⁺", "B⁻"]],
        ["I⁻", -1, "iodid", ["iod", "iod(I)id"], ["I⁺", "Io⁻"]],
        ["O²⁻", -2, "oxid", ["oxygen", "oxygenid"], ["O²⁺", "O₂"]],
        ["S²⁻", -2, "sulfid", ["svovlid", "sulfat"], ["S²⁺", "SO₄²⁻"]],
        ["N³⁻", -3, "nitrid", ["nitrogenid", "nitrat"], ["N³⁺", "NO₃⁻"]],
        ["OH⁻", -1, "hydroxid", ["oxid", "hydrogenoxid"], ["OH²⁻", "H₂O"]],
        ["NO₃⁻", -1, "nitrat", ["nitrid", "nitrogenoxid"], ["NO₃²⁻", "N³⁻"]],
        ["CO₃²⁻", -2, "carbonat", ["carbid", "carbondioxid"], ["CO₂", "CO₃⁻"]],
        ["SO₄²⁻", -2, "sulfat", ["sulfid", "sulfit"], ["S²⁻", "SO₄⁻"]],
        ["PO₄³⁻", -3, "phosphat", ["phosphid", "phosphor"], ["P³⁻", "PO₄²⁻"]],
        ["NH₄⁺", 1, "ammonium", ["ammoniak", "ammoniumid"], ["NH₃", "NH₄⁻"]]
    ].map(function (r) { return { f: r[0], q: r[1], navn: r[2], fejlNavn: r[3], fejlF: r[4] }; });
    SimSpil.ION = ION;

    /* Fane 3 kommer foer de sammensatte ioner, saa listen har kun ioner af ét atom */
    var LISTE = [
        { f: "Cu²⁺", navn: "kobber(II)ion", ok: true, hvorfor: "Kobber står i en undergruppe, og romertallet II er ladningen." },
        { f: "O²⁻", navn: "oxid", ok: true, hvorfor: "Navnet på en negativ ion ender på -id." },
        { f: "Ca²⁺", navn: "calcium(II)ion", ok: false },
        { f: "Al³⁺", navn: "aluminiumion", ok: true, hvorfor: "Aluminium står i hovedgruppe 3 og danner kun én slags ion." }
    ];
    SimSpil.LISTE = LISTE;

    function SimSpil() {
        this.bordY = 372;
        this.nulstil(0, null, { slags: "spil" });
    }
    var P = SimSpil.prototype;

    P.nulstil = function (nr, tal, o) {
        this.o = o || {};
        this.slags = this.o.slags || "spil";
        this.runde = null;
        this.pop = null;
        this.fundet = false;
        this.rettet = false;
        this.blyVist = false;
        this.blyLinje = false;      /* femte linje paa listen: Pb²⁺ */
        this.film = 0;
        this.hist = [];
    };
    P.iGang = function () { return this.film > 0; };
    P.opdater = function (dt) {
        if (this.film > 0) this.film = Math.max(0, this.film - dt);
        if (this.pop !== null) { this.pop += dt; if (this.pop > 0.6) this.pop = null; }
    };

    /* ----- Spillet ------------------------------------------------------------------------- */
    P.spilKlar = function () { this.runde = null; this.hist = []; };
    P.spilNy = function (nr) {
        if (nr === 0) this.hist = [];
        var kand = ION.filter(function (x) { return this.hist.indexOf(x.f) < 0; }, this);
        var ion = kand[Math.floor(Math.random() * kand.length)];
        this.hist.push(ion.f);
        var tilNavn = nr % 2 === 0;
        var svar = tilNavn ? [ion.navn].concat(ion.fejlNavn) : [ion.f].concat(ion.fejlF);
        var orden = NK.bland([0, 1, 2]);
        this.runde = { ion: ion, tilNavn: tilNavn, svar: orden.map(function (i) { return { t: svar[i], ok: i === 0 }; }), valgt: -1 };
        this.pop = 0;
    };
    P.spilSpm = function () {
        var r = this.runde;
        if (!r) return "";
        return r.tilNavn ? "Hvad hedder ionen " + r.ion.f + "?" : "Hvilken formel har " + r.ion.navn + "?";
    };
    P.pladeKasse = function (i) { return { x: PLADE.x[i], y: PLADE.y, b: PLADE.b, h: PLADE.h }; };

    /* ----- Find fejlen ------------------------------------------------------------------- */
    P.linjeKasse = function (i) { return { x: 330, y: 78 + i * 54, b: 540, h: 44 }; };

    P.hvad = function (pt) {
        var i;
        if (this.slags === "spil" && this.runde) for (i = 0; i < 3; i++) if (H.inde(pt, this.pladeKasse(i))) return "svar-" + i;
        if (this.slags === "fejl" && !this.fundet) for (i = 0; i < LISTE.length; i++) if (H.inde(pt, this.linjeKasse(i))) return "linje-" + i;
        return null;
    };
    P.klik = function (id) {
        if (this.slags === "spil" && this.runde && /^svar-\d$/.test(id)) {
            var i = +id.slice(5), r = this.runde;
            if (r.valgt >= 0) return;
            r.valgt = i;
            var tekst = r.ion.f + " hedder " + r.ion.navn + ".";
            if (this.motor) this.motor.spilSvar(r.svar[i].ok, tekst);
        }
    };
    P.sted = function (id) {
        var m = /^svar-(\d)$/.exec(id || "");
        if (m) return this.pladeKasse(+m[1]);
        if (/^linje-\d$/.test(id || "")) return this.linjeKasse(+id.slice(6));
        if (id === "liste") return { x: 330, y: 78, b: 540, h: 4 * 54 - 10 };
        if (id === "ret") return { x: 880, y: 78 + 2 * 54, b: 220, h: 44 };
        if (id === "bly") return this.blyKasse();
        return null;
    };

    P.tegn = function (ctx, tid, over) {
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        if (this.slags === "spil") this.tegnSpil(ctx, over);
        if (this.slags === "fejl") this.tegnFejl(ctx, over);
    };

    P.tegnSpil = function (ctx, over) {
        var r = this.runde, mig = this;
        if (!r) {
            H.tekst(ctx, "Ti runder. Hver anden runde går fra formel til navn og omvendt.", 600, 130, 22, F.MAT, "center", "500");
            for (var k = 0; k < 3; k++) { var pk = this.pladeKasse(k); H.stiplet(ctx, pk.x, pk.y, pk.b, pk.h, null, true); }
            return;
        }
        var s = this.pop !== null ? NK.pop(Math.min(1, this.pop / 0.4)) : 1;
        ctx.save();
        ctx.translate(600, 120); ctx.scale(s, s); ctx.translate(-600, -120);
        if (r.tilNavn) H.kugle(ctx, r.ion.f, r.ion.q, 600, 120, 72, { px: r.ion.f.length > 3 ? 34 : 40 });
        else H.formel(ctx, r.ion.navn, 600, 120, 46, r.ion.q > 0 ? F.KAT_K : F.AN_K, "center", "700");
        ctx.restore();
        r.svar.forEach(function (x, i) {
            var k = mig.pladeKasse(i), valgt = r.valgt === i, vis = r.valgt >= 0;
            var bg = "#ffffff", kant = "#c9cdd4";
            if (vis && x.ok) { bg = F.GROEN_L; kant = F.GROEN; }
            else if (valgt && !x.ok) { bg = "#fde2df"; kant = "#c0392b"; }
            else if (over === "svar-" + i) kant = "rgba(242, 197, 61, 0.95)";
            ctx.save();
            ctx.fillStyle = bg;
            H.rundt(ctx, k.x, k.y, k.b, k.h, 12);
            ctx.fill();
            ctx.strokeStyle = kant;
            ctx.lineWidth = over === "svar-" + i || (vis && (x.ok || valgt)) ? 3.5 : 2;
            ctx.stroke();
            ctx.restore();
            H.formel(ctx, x.t, k.x + k.b / 2, k.y + k.h / 2 + 2, r.tilNavn ? 28 : 34, F.TEKST, "center", "700");
        });
    };

    P.blyKasse = function () {
        var k = this.linjeKasse(4), ctx = H.maalCtx();
        return { x: k.x + 24 + H.formelBredde(ctx, "Pb²⁺ hedder ", 24, "600") + 6, y: k.y + 4, b: 200, h: k.h - 8 };
    };
    P.tegnFejl = function (ctx, over) {
        var mig = this;
        H.tekst(ctx, "Elevens liste over ioner", 600, 44, 24, F.TEKST, "center", "700");
        LISTE.forEach(function (l, i) {
            var k = mig.linjeKasse(i), fejl = !l.ok && mig.fundet;
            ctx.save();
            ctx.fillStyle = fejl ? "#fde2df" : (over === "linje-" + i ? F.GUL_L : "#ffffff");
            H.rundt(ctx, k.x, k.y, k.b, k.h, 8);
            ctx.fill();
            ctx.strokeStyle = fejl ? "#c0392b" : (over === "linje-" + i ? "rgba(242, 197, 61, 0.95)" : "#d9d4c6");
            ctx.lineWidth = fejl || over === "linje-" + i ? 3 : 1.5;
            ctx.stroke();
            ctx.restore();
            H.formel(ctx, l.f + " hedder " + l.navn, k.x + 24, k.y + k.h / 2 + 1, 24, F.TEKST, "left", "600");
            if (fejl) {
                ctx.save();
                ctx.strokeStyle = "#c0392b";
                ctx.lineWidth = 3;
                var x1 = k.x + 24 + H.formelBredde(ctx, l.f + " hedder ", 24, "600"), x2 = k.x + 24 + H.formelBredde(ctx, l.f + " hedder " + l.navn, 24, "600");
                ctx.beginPath(); ctx.moveTo(x1 - 3, k.y + k.h / 2 + 1); ctx.lineTo(x2 + 3, k.y + k.h / 2 + 1); ctx.stroke();
                ctx.restore();
            }
        });
        if (this.fundet) {
            var r = this.sted("ret");
            if (this.rettet) H.skilt(ctx, "calciumion", r.x + r.b / 2, r.y + r.h / 2, 22, "ok", r.b);
            else H.spm(ctx, r.x, r.y, r.b, r.h, 22);
        }
        /* Den femte linje: bly (Niels 5. dec. 2026: ingen hovedgruppe, kun at bly danner baade Pb²⁺ og Pb⁴⁺) */
        if (this.blyLinje) {
            var k = this.linjeKasse(4), b = this.blyKasse();
            ctx.save();
            ctx.fillStyle = "#ffffff";
            H.rundt(ctx, k.x, k.y, k.b, k.h, 8);
            ctx.fill();
            ctx.strokeStyle = "#d9d4c6";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
            H.formel(ctx, "Pb²⁺ hedder " + (this.blyVist ? "bly(II)ion" : ""), k.x + 24, k.y + k.h / 2 + 1, 24, this.blyVist ? F.GROEN : F.TEKST, "left", "600");
            if (!this.blyVist) H.spm(ctx, b.x, b.y, b.b, b.h, 20);
            H.tekst(ctx, "Bly danner både", 1010, k.y + k.h / 2 - 11, 16, F.MAT, "center", "500");
            H.formel(ctx, "Pb²⁺ og Pb⁴⁺", 1010, k.y + k.h / 2 + 12, 17, F.MAT, "center", "600");
        }
    };

    P.tilstandTekst = function () { return this.slags + (this.runde ? " " + this.runde.ion.f : ""); };

    NK.SimSpil = SimSpil;
}());
