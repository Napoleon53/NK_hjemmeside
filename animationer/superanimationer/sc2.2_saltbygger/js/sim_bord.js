/* =====================================================================
   sim_bord.js - klodsbordet paa fane 1 (Byg salte) og fane 3 (Ukendt ion)

   Runde T44 (4. dec. 2026). Kemibogens figur med ladningsklodserne (C 2.3)
   gjort levende: de positive ioner ligger i den roede raekke foroven, de
   negative i den blaa forneden, og hver klods er lige saa mange enheder
   bred, som ionen har ladning. Hvert plus moeder et minus i lynlaasen
   imellem. Taender uden partner lyser gult, og skiltet til hoejre viser
   den samlede ladning. Formlen passer, naar raekkerne er lige lange.

   Fane 1 ("byg"): eleven klikker paa klodsen til venstre (kilden), og en
   ny klods flyver ind i raekken. Krukken til hoejre har saltets navn, og
   formlen flyver op paa etiketten, naar eleven har svaret.
   Fane 3 ("ukendt"): formlen staar paa krukken. Et klik paa krukken deler
   formlen i ioner. Den ukendte ion har "?" og bliver bredere eller
   smallere, naar eleven traekker i den, til lynlaasen lukker.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, I = NK.Ioner, F = H.F;
    var U = 62, KH = 70, X0 = 350;
    var RY = { kat: 98, an: 98 + KH + 14 };
    var ZIP = RY.kat + KH + 7;
    var PAPIR = { x: 20, y: 16, b: 880, h: 332 };
    /* Puljerne (Niels 5. dec. 2026: "længere mellem puljen af Ca²⁺ og Cl⁻"): til venstre for en
       stiplet skillelinje, den positive højere oppe og den negative længere nede end rækkerne */
    var KILDE = 44;                     /* puljens venstre kant mindst */
    var POOL = { hoejre: 290, y: { kat: 62, an: 218 }, skel: 320 };
    var KRUKKE = { x: 958, y: 146, b: 178, h: 226 };
    var BADGE = { x: 862, y: ZIP };
    var SUMX = 728;
    var MAKS = 7;                       /* enheder pr. raekke */
    var FLYV = 0.6;
    var CHIP = { b: 62, h: 38, g: 6, y: { kat: 34, an: RY.an + KH + 22 } };

    function SimBord(slags) {
        this.slags = slags;             /* "byg" eller "ukendt" */
        this.bordY = 372;
        this.U = U;
        this.nulstil(0, null, null);
    }
    var P = SimBord.prototype;
    SimBord.MAAL = { U: U, KH: KH, X0: X0, RY: RY, ZIP: ZIP, PAPIR: PAPIR, KRUKKE: KRUKKE, BADGE: BADGE, MAKS: MAKS };

    /* ----- Opgaven begynder -------------------------------------------------------------- */
    P.nulstil = function (nr, tal, o) {
        o = o || {};
        this.o = o;
        this.fri = false;
        var s = o.salt || ["Ca", "Cl"];
        this.kat = I.ion(s[0]);
        this.an = I.ion(s[1]);
        this.rad = { kat: [], an: [] };
        this.loese = [];
        this.film = 0;
        this.slot = null;
        this.sumVis = { kat: false, an: false };
        this.sumSpm = null;
        this.kilderVis = this.slags === "byg" && !o.skjulKilder;
        this.kildeKun = null;
        this.bygNu = false;
        this.kilderSpm = false;
        this.besked = "";
        this.formelPlads = null;
        this.uk = null;
        this.delt = false;
        this.greb = null;
        this.vandt = false;
        this._lig = undefined;          /* første billede husker kun, om der er lige op */
        this.popT = null;
        this.antalSpm = false;          /* fane 3: hvor mange af den ukendte ion? */
        this.antalVis = false;
        var f = I.forhold(this.kat, this.an);
        this.p = f.p; this.n = f.n;
        if (this.slags === "ukendt") {
            this.etiket = { formel: I.formel(this.kat, this.an), navn: null, spmF: false, spmN: false };
            this.uk = { side: o.ukendt || "kat", q: 1, w: null, vist: false, aktiv: false, maal: Math.abs((o.ukendt === "an" ? this.an : this.kat).q) };
        } else {
            this.etiket = { formel: null, navn: I.navn(this.kat, this.an), spmF: false, spmN: false };
        }
        if (o.foer) {
            var mig = this;
            for (var i = 0; i < o.foer[0]; i++) this.rad.kat.push({ side: "kat", i: i, t: 1, fra: null });
            for (i = 0; i < o.foer[1]; i++) this.rad.an.push({ side: "an", i: i, t: 1, fra: null });
            void mig;
        }
    };

    P.friStart = function () {
        this.nulstil(0, null, { salt: ["Ca", "Cl"] });
        this.fri = true;
        this.etiket = { formel: null, navn: I.navn(this.kat, this.an) };
    };

    /* ----- Regnskabet ------------------------------------------------------------------- */
    P.q = function (side) {
        if (this.uk && this.uk.side === side) return this.uk.q;
        return Math.abs((side === "kat" ? this.kat : this.an).q);
    };
    P.bredde = function (side) {          /* enheder pr. klods, ogsaa midt i et traek */
        if (this.uk && this.uk.side === side && this.uk.w !== null) return this.uk.w / U;
        return this.q(side);
    };
    P.landet = function (side) { return this.rad[side].filter(function (k) { return k.t >= 1; }).length; };
    P.antal = function (side) { return this.rad[side].length; };
    P.plus = function () { return this.landet("kat") * this.q("kat"); };
    P.minus = function () { return this.landet("an") * this.q("an"); };
    P.enheder = function (side) { return this.antal(side) * this.q(side); };
    P.lige = function () {
        return !this.iGang() && this.landet("kat") > 0 && this.landet("an") > 0 && this.plus() === this.minus();
    };
    P.forkortet = function () { return this.lige() && NK.gcd(this.landet("kat"), this.landet("an")) === 1; };
    P.iGang = function () {
        if (this.film > 0) return true;
        if (this.loese.length) return true;
        var alle = this.rad.kat.concat(this.rad.an);
        for (var i = 0; i < alle.length; i++) if (alle[i].t < 1) return true;
        return false;
    };

    /* ----- Pladserne -------------------------------------------------------------------- */
    P.slotXY = function (side, i) { return { x: X0 + i * this.bredde(side) * U, y: RY[side] }; };
    P.kildeXY = function (side) {
        var b = this.q(side) * U;
        return { x: Math.max(KILDE, POOL.hoejre - b), y: POOL.y[side] };
    };
    P.krukkeXY = function () { var e = H.etiketKasse(KRUKKE); return { x: e.x + e.b / 2 - 40, y: e.y }; };
    P.pos = function (k) {
        var m = this.slotXY(k.side, k.i);
        if (k.t >= 1 || !k.fra) return m;
        var u = H.ease(k.t);
        return { x: k.fra.x + (m.x - k.fra.x) * u, y: k.fra.y + (m.y - k.fra.y) * u - Math.sin(u * Math.PI) * 30 };
    };

    /* ----- Handlingerne ----------------------------------------------------------------- */
    P.tilfoej = function (side, fra) {
        if (this.enheder(side) + this.q(side) > MAKS) { this.besked = "Der er ikke plads til flere ioner i rækken."; return false; }
        var r = this.rad[side];
        r.push({ side: side, i: r.length, t: 0, fra: fra || this.kildeXY(side) });
        if (this.slot === side) this.slot = null;
        this.besked = "";
        return true;
    };
    /* Et forkert valg: klodsen flyver hen paa pladsen og roligt tilbage igen (R11) */
    P.forkert = function (side) {
        var fra = this.kildeXY(side), til = this.slotXY(side, this.antal(side));
        this.loese.push({ side: side, t: 0, fra: fra, til: til, slags: "tilbage" });
    };
    P.fjernSidste = function (side) {
        var r = this.rad[side];
        if (!r.length) return;
        var k = r.pop(), p = this.pos(k);
        this.loese.push({ side: side, t: 0, fra: p, til: { x: p.x, y: p.y + (side === "kat" ? -40 : 40) }, slags: "ud", ion: side === "kat" ? this.kat : this.an, q: this.q(side) });
    };
    P.ryd = function (side) { while (this.rad[side].length) this.fjernSidste(side); };

    /* Fane 1: byg, til ladningerne gaar lige op. Den korteste raekke skal have en ion mere. */
    P.byggeKlik = function (id) {
        var side = id === "kilde-kat" ? "kat" : (id === "kilde-an" ? "an" : null);
        if (!side) return;
        var plus = this.enheder("kat"), minus = this.enheder("an");
        var ret = plus === minus ? true : (side === "kat" ? plus < minus : minus < plus);
        if (plus === 0 && side === "kat" && minus === 0) ret = true;
        if (ret) { this.tilfoej(side); return; }
        this.forkert(side);
        if (this.motor) this.motor.sceneFejl(side === "kat"
            ? "Der er allerede flere plusser end minusser. Det er minus, der mangler."
            : "Der er allerede flere minusser end plusser. Det er plus, der mangler.");
    };
    /* Fane 3: et klik paa krukken deler formlen i ioner */
    P.delFormel = function () {
        if (this.delt) return;
        this.delt = true;
        var fra = this.krukkeXY(), i;
        for (i = 0; i < this.p; i++) this.rad.kat.push({ side: "kat", i: i, t: -i * 0.18, fra: fra });
        for (i = 0; i < this.n; i++) this.rad.an.push({ side: "an", i: i, t: -0.3 - i * 0.18, fra: fra });
    };
    P.springDel = function () { this.delFormel(); this.alleLand(); };
    P.alleLand = function () { this.rad.kat.concat(this.rad.an).forEach(function (k) { k.t = 1; }); this.loese = []; this.film = 0; };
    /* Vis svaret paa en byggeopgave: raekkerne fyldes til det mindste forhold */
    P.springByg = function (antalKat, antalAn) {
        var mig = this;
        if (antalKat === undefined) { antalKat = this.p; antalAn = this.n; }
        while (this.rad.kat.length < antalKat) this.tilfoej("kat");
        while (this.rad.an.length < antalAn) this.tilfoej("an");
        void mig;
    };
    P.springTraek = function () { this.uk.vist = true; this.uk.q = this.uk.maal; this.uk.w = null; };
    /* Fane 3, sidste opgave: kaliumionerne gaar, og Ba²⁺ venter til venstre */
    P.tilBarium = function () {
        this.ryd("kat");
        this.kat = I.ion("Ba");
        this.sumVis = { kat: false, an: false };
        this.kilderVis = true;
        this.kildeKun = "kat";
        this.formelPlads = { navn: "bariumchromat", formel: null };
    };
    P.bariumInd = function () {
        this.tilfoej("kat");
        this.formelPlads.formel = "BaCrO₄";
        this.kilderVis = false;
        this.kildeKun = null;
    };
    /* ----- Fri leg --------------------------------------------------------------------- */
    P.chipKasse = function (side, i) {
        var liste = side === "kat" ? I.FRI_KAT : I.FRI_AN;
        var bAlle = liste.length * (CHIP.b + CHIP.g) - CHIP.g;
        return { x: (POOL.skel + 10 + PAPIR.x + PAPIR.b) / 2 - bAlle / 2 + i * (CHIP.b + CHIP.g), y: CHIP.y[side], b: CHIP.b, h: CHIP.h };
    };
    P.friKlik = function (id) {
        var m = /^chip-(kat|an)-(.+)$/.exec(id);
        if (m) {
            var side = m[1], ion = I.ion(m[2]);
            if ((side === "kat" ? this.kat : this.an) === ion) return;
            this.ryd(side);
            if (side === "kat") this.kat = ion; else this.an = ion;
            var f = I.forhold(this.kat, this.an);
            this.p = f.p; this.n = f.n;
            this.etiket.navn = I.navn(this.kat, this.an);
            return;
        }
        if (id === "kilde-kat" || id === "kilde-an") { this.tilfoej(id.slice(6)); return; }
        if (id === "rad-kat" || id === "rad-an") this.fjernSidste(id.slice(4));
    };

    P.klik = function (id) {
        if (this.fri) { this.friKlik(id); return; }
        if (id === "krukke" && this.slags === "ukendt") { this.delFormel(); return; }
        if (id === "kilde-kat" || id === "kilde-an") this.tilfoej(id.slice(6));
    };

    /* ----- Traek i den ukendte ion (fane 3) ---------------------------------------------- */
    P.traekkes = function (id) { return id === "uk"; };
    /* Klodsen springer ikke, naar den gribes midt paa: afstanden til hoejre kant huskes */
    P.grib = function (id, pt) {
        var n = Math.max(1, this.antal(this.uk.side));
        this.greb = id;
        this.uk.vist = true;
        this.grebDx = X0 + n * this.bredde(this.uk.side) * U - pt.x;
        this.flyt(id, pt);
    };
    P.flyt = function (id, pt) {
        if (!this.uk || this.greb !== "uk") return;
        var n = Math.max(1, this.antal(this.uk.side));
        var w = (pt.x + (this.grebDx || 0) - X0) / n;
        this.uk.w = Math.max(0.6 * U, Math.min(4.4 * U, w));
        this.uk.q = Math.max(1, Math.min(4, Math.round(this.uk.w / U)));
    };
    P.slip = function () { this.greb = null; if (this.uk) this.uk.w = null; };
    P.ukLige = function () { return !!this.uk && this.uk.vist && !this.greb && this.uk.q === this.uk.maal && this.lige(); };

    /* ----- Tiden ----------------------------------------------------------------------- */
    P.opdater = function (dt) {
        var mig = this;
        this.rad.kat.concat(this.rad.an).forEach(function (k) { if (k.t < 1) k.t = Math.min(1, k.t + dt / FLYV); });
        this.loese = this.loese.filter(function (k) {
            k.t += dt / (k.slags === "tilbage" ? 1.4 : 0.7);
            return k.t < 1;
        });
        if (this.film > 0) this.film = Math.max(0, this.film - dt);
        /* Skiltet hopper og lyser grønt, i det øjeblik ladningerne går lige op (Niels 5. dec.
           2026: "tydligere når man har løst en delopgave") */
        var lig = this.lige() && (!this.uk || this.uk.vist) && !this.greb;
        if (lig && this._lig === false) this.popT = 0;
        this._lig = lig;
        if (this.popT !== null && this.popT !== undefined) { this.popT += dt; if (this.popT > 1.2) this.popT = null; }
        void mig;
    };

    /* ----- Hvad er under musen, og hvor staar tingene ---------------------------------- */
    function inde(pt, r, m) { m = m || 0; return pt.x >= r.x - m && pt.x <= r.x + r.b + m && pt.y >= r.y - m && pt.y <= r.y + r.h + m; }
    P.kildeKasse = function (side) {
        var p = this.kildeXY(side);
        return { x: p.x - 8, y: p.y - 8, b: this.q(side) * U + 10, h: KH + 16 };
    };
    P.radKasse = function (side) {
        var n = Math.max(1, this.antal(side));
        return { x: X0, y: RY[side], b: Math.max(U, n * this.bredde(side) * U), h: KH };
    };
    P.hvad = function (pt) {
        var i;
        if (this.fri) {
            for (i = 0; i < I.FRI_KAT.length; i++) if (inde(pt, this.chipKasse("kat", i))) return "chip-kat-" + I.FRI_KAT[i];
            for (i = 0; i < I.FRI_AN.length; i++) if (inde(pt, this.chipKasse("an", i))) return "chip-an-" + I.FRI_AN[i];
            if (this.antal("kat") && inde(pt, this.radKasse("kat"))) return "rad-kat";
            if (this.antal("an") && inde(pt, this.radKasse("an"))) return "rad-an";
        }
        if (this.slags === "ukendt") {
            if (inde(pt, KRUKKE)) return "krukke";
            if (this.uk && this.delt && inde(pt, this.radKasse(this.uk.side), 10)) return "uk";
            return null;
        }
        if (this.kilderVis && inde(pt, this.kildeKasse("kat"))) return "kilde-kat";
        if (this.kilderVis && inde(pt, this.kildeKasse("an"))) return "kilde-an";
        return null;
    };
    P.sted = function (id) {
        var e = H.etiketKasse(KRUKKE);
        if (id === "kilde-kat") { var a = this.kildeKasse("kat"); return { x: a.x + 6, y: a.y + 6, b: a.b - 10, h: a.h - 12, side: "over" }; }
        if (id === "kilde-an") { var b = this.kildeKasse("an"); return { x: b.x + 6, y: b.y + 6, b: b.b - 10, h: b.h - 12, side: "under" }; }
        if (id === "kilder") return { x: POOL.hoejre - 2 * U, y: POOL.y.kat, b: 2 * U, h: POOL.y.an + KH - POOL.y.kat };
        if (id === "krukke") return { x: KRUKKE.x + 10, y: KRUKKE.y, b: KRUKKE.b - 20, h: KRUKKE.h, side: "over" };
        if (id === "etiket") return { x: e.x + e.b / 2 - 44, y: e.y + e.h * 0.36 - 19, b: 88, h: 38 };
        if (id === "etiket-navn") return { x: e.x + 8, y: e.y + e.h * 0.76 - 15, b: e.b - 16, h: 30 };
        if (id === "sum-kat" || id === "sum-an") {
            var s = id.slice(4);
            return { x: SUMX, y: RY[s] + KH / 2 - 18, b: 80, h: 36 };
        }
        if (id === "uk" && this.uk) {
            var r = this.radKasse(this.uk.side);
            return { x: r.x, y: r.y, b: r.b, h: r.h, side: this.uk.side === "kat" ? "over" : "under", luft: 8 };
        }
        if (id === "formelplads") return { x: 560, y: 286, b: 120, h: 40 };
        return null;
    };

    /* ----- Tegningen --------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        var mig = this, i;
        H.papir(ctx, PAPIR.x, PAPIR.y, PAPIR.b, PAPIR.h);
        if (this.fri) this.tegnChips(ctx, over);
        this.tegnKilder(ctx, over);
        this.tegnLynlaas(ctx);
        /* Pladsen til den naeste klods (R13), kun naar kortet beder om den */
        if (this.slot) {
            var sp = this.slotXY(this.slot, this.antal(this.slot));
            H.stiplet(ctx, sp.x + 3, sp.y, this.q(this.slot) * U - 6, KH);
        }
        var tand = this.taender();
        ["kat", "an"].forEach(function (side) {
            var ion = side === "kat" ? mig.kat : mig.an, ukSide = mig.uk && mig.uk.side === side;
            mig.rad[side].forEach(function (k, j) {
                if (k.t < 0) return;
                var p = mig.pos(k), n = mig.bredde(side);
                H.klods(ctx, ion, side, p.x, p.y, n, U, KH, {
                    ukendt: ukSide && !mig.uk.vist, tand: k.t >= 1 ? tand[side].slice(Math.round(j * mig.q(side)), Math.round((j + 1) * mig.q(side))) : null,
                    lys: over === "rad-" + side,
                    label: ukSide && mig.uk.vist ? ion.formel + NK.ladningHaevet((ion.q > 0 ? 1 : -1) * mig.uk.q) : null
                });
            });
        });
        /* Fane 3: antallet af den ukendte ion, foerst som "?" og gul ramme, saa som skilt */
        if (this.uk && this.delt && (this.antalSpm || this.antalVis)) {
            var ar = this.radKasse(this.uk.side), ay = ar.y + KH / 2, an = this.antal(this.uk.side);
            if (this.antalSpm) {
                ctx.save();
                ctx.strokeStyle = "rgba(242, 197, 61, 0.95)";
                ctx.lineWidth = 3.5;
                H.rundt(ctx, ar.x - 4, ar.y - 5, ar.b + 8, ar.h + 10, 11);
                ctx.stroke();
                ctx.restore();
                H.spm(ctx, X0 - 92, ay - 18, 70, 36, 22);
            } else H.skilt(ctx, an + (an === 1 ? " ion" : " ioner"), X0 - 57, ay, 17, this.uk.side);
        }
        /* Grebet paa den ukendte ion (fane 3) */
        if (this.uk && this.uk.aktiv && this.delt && !this.vandt) {
            var r = this.radKasse(this.uk.side), gx = r.x + r.b - 3, gy = r.y + KH / 2;
            ctx.save();
            ctx.fillStyle = over === "uk" || this.greb ? "#ffd84d" : "#f2c53d";
            H.rundt(ctx, gx - 7, gy - 22, 14, 44, 6);
            ctx.fill();
            ctx.strokeStyle = "#8a6510";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.strokeStyle = "rgba(90, 60, 0, 0.7)";
            for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(gx - 3, gy + i * 7); ctx.lineTo(gx + 3, gy + i * 7); ctx.stroke(); }
            ctx.restore();
            H.tekst(ctx, "↔", gx + 22, gy, 22, "#f2c53d", "center", "700");
        }
        this.loese.forEach(function (k) {
            var u = H.ease(k.slags === "tilbage" ? (k.t < 0.4 ? k.t / 0.4 : (k.t < 0.6 ? 1 : 1 - (k.t - 0.6) / 0.4)) : k.t);
            var x = k.fra.x + (k.til.x - k.fra.x) * u, y = k.fra.y + (k.til.y - k.fra.y) * u;
            var ion = k.ion || (k.side === "kat" ? mig.kat : mig.an);
            H.klods(ctx, ion, k.side, x, y, k.q || mig.q(k.side), U, KH, { alpha: k.slags === "ud" ? 1 - k.t : 0.85 });
        });
        this.tegnRegnskab(ctx);
        this.tegnKrukke(ctx, over);
        if (this.formelPlads) this.tegnFormelPlads(ctx);
        if (this.besked) H.pille(ctx, this.besked, (X0 + 820) / 2, PAPIR.y + PAPIR.h - 22, 15, "#fff3d6", "#6b4e0a", "#e0a91a");
    };

    /* Taender uden partner lyser: { kat: [..], an: [..] } pr. enhed */
    P.taender = function () {
        var plus = this.plus(), minus = this.minus(), ud = { kat: [], an: [] }, i;
        var vis = !this.uk || this.uk.vist;
        for (i = 0; i < plus; i++) ud.kat.push(vis && i >= minus);
        for (i = 0; i < minus; i++) ud.an.push(vis && i >= plus);
        return ud;
    };

    P.tegnLynlaas = function (ctx) {
        var plus = this.plus(), minus = this.minus(), i;
        var vis = !this.uk || this.uk.vist;
        ctx.save();
        ctx.setLineDash([6, 7]);
        ctx.strokeStyle = "rgba(95, 90, 76, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(X0 - 14, ZIP);
        ctx.lineTo(X0 + MAKS * U + 6, ZIP);
        ctx.stroke();
        ctx.setLineDash([]);
        if (vis && !this.greb) {
            var m = Math.min(plus, minus);
            ctx.strokeStyle = "#1f9d6b";
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            for (i = 0; i < m; i++) {
                var x = X0 + (i + 0.5) * U;
                ctx.beginPath();
                ctx.moveTo(x, RY.kat + KH - 4);
                ctx.lineTo(x, RY.an + 4);
                ctx.stroke();
            }
            if (m > 0) {
                ctx.beginPath();
                ctx.moveTo(X0 + 0.5 * U, ZIP);
                ctx.lineTo(X0 + (m - 0.5) * U, ZIP);
                ctx.stroke();
            }
        }
        ctx.restore();
    };

    /* Skiltet til hoejre: den samlede ladning, og summerne ved raekkerne */
    P.tegnRegnskab = function (ctx) {
        var mig = this;
        ["kat", "an"].forEach(function (side) {
            var y = RY[side] + KH / 2;
            if (mig.sumSpm === side) H.spm(ctx, SUMX, y - 18, 80, 36, 22);
            else if (mig.sumVis[side]) {
                var t = (side === "kat" ? "+" : "−") + (side === "kat" ? mig.plus() : mig.minus());
                H.skilt(ctx, t, SUMX + 40, y, 20, side);
            }
        });
        if (this.uk && !this.uk.vist) return;
        if (!this.landet("kat") && !this.landet("an")) return;
        if (this.iGang() && !this.greb) return;
        var d = this.plus() - this.minus(), ok = d === 0 && this.landet("kat") > 0 && this.landet("an") > 0;
        var x = BADGE.x, y = BADGE.y, r = 27, pop = ok && this.popT !== null && this.popT !== undefined ? this.popT : null;
        if (pop !== null) {
            r *= 1 + 0.32 * Math.sin(Math.PI * Math.min(1, pop / 0.7));
            ctx.save();
            ctx.strokeStyle = "rgba(31, 157, 107, " + (0.55 * (1 - pop / 1.2)).toFixed(2) + ")";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(x, y, 27 + pop * 46, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = ok ? F.GROEN_L : (d > 0 ? F.KAT : (d < 0 ? F.AN : "#eeeae0"));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ok ? F.GROEN : (d > 0 ? F.KAT_K : (d < 0 ? F.AN_K : F.PAPIR_K));
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        H.tekst(ctx, NK.fortegn(d), x, y + 1, Math.round(21 * r / 27), ok ? F.GROEN : (d > 0 ? F.KAT_T : F.AN_T), "center", "700");
        H.tekst(ctx, ok ? "neutral" : "i alt", x, y + r + 14, 14, ok ? F.GROEN : F.MAT, "center", "600");
    };

    P.tegnKilder = function (ctx, over) {
        var mig = this;
        if (!this.kilderVis && !this.kilderSpm) return;
        /* Skillelinjen mellem puljerne og arket, hvor saltet bygges */
        ctx.save();
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = "rgba(95, 90, 76, 0.35)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(POOL.skel, PAPIR.y + 22);
        ctx.lineTo(POOL.skel, PAPIR.y + PAPIR.h - 22);
        ctx.stroke();
        ctx.restore();
        ["kat", "an"].forEach(function (side) {
            var ion = side === "kat" ? mig.kat : mig.an, p = mig.kildeXY(side), b = mig.q(side) * U;
            if (mig.kildeKun && mig.kildeKun !== side) return;
            var lx = POOL.hoejre - Math.max(b, 2 * U) / 2, ly = POOL.y[side] + KH + 22;
            H.tekst(ctx, side === "kat" ? "Positive ioner" : "Negative ioner", lx, ly, 15, F.MAT, "center", "600");
            if (!mig.kilderVis) {
                if (mig.kilderSpm) H.stiplet(ctx, POOL.hoejre - 2 * U + 3, POOL.y[side], 2 * U - 6, KH);
                return;
            }
            /* En lille stak: to klodser bag den forreste */
            H.klods(ctx, ion, side, p.x - 8, p.y + (side === "kat" ? -8 : 8), mig.q(side), U, KH, { alpha: 0.35 });
            H.klods(ctx, ion, side, p.x - 4, p.y + (side === "kat" ? -4 : 4), mig.q(side), U, KH, { alpha: 0.6 });
            H.klods(ctx, ion, side, p.x, p.y, mig.q(side), U, KH, { lys: over === "kilde-" + side || (mig.bygNu && !mig.lige()) });
            void b;
        });
    };

    P.tegnChips = function (ctx, over) {
        var mig = this;
        ["kat", "an"].forEach(function (side) {
            var liste = side === "kat" ? I.FRI_KAT : I.FRI_AN, valgt = side === "kat" ? mig.kat : mig.an;
            liste.forEach(function (id, i) {
                var c = mig.chipKasse(side, i), ion = I.ion(id), v = ion === valgt;
                ctx.save();
                ctx.fillStyle = v ? (side === "kat" ? F.KAT : F.AN) : "#f1eee6";
                H.rundt(ctx, c.x, c.y, c.b, c.h, 8);
                ctx.fill();
                ctx.strokeStyle = v ? (side === "kat" ? F.KAT_K : F.AN_K) : (over === "chip-" + side + "-" + id ? "#e0a91a" : F.PAPIR_K);
                ctx.lineWidth = v ? 2.5 : 1.5;
                ctx.stroke();
                ctx.restore();
                var t = I.ionTekst(ion), px = 17;
                while (px > 12 && H.formelBredde(ctx, t, px, "700") > c.b - 8) px -= 1;
                H.formel(ctx, t, c.x + c.b / 2, c.y + c.h / 2 + 2, px, side === "kat" ? F.KAT_T : F.AN_T, "center", "700");
            });
        });
    };

    P.tegnKrukke = function (ctx, over) {
        var e = this.etiket, fyld = 0.6, farve = I.farve(this.kat, this.an), et = e;
        if (this.fri) {
            var navn = I.navn(this.kat, this.an), ok = this.forkortet();
            et = { formel: ok ? I.formel(this.kat, this.an) : null, navn: navn };
            if (this.lige() && !ok) this.besked = "Ladningerne går lige op, men formlen viser det mindste forhold.";
            else if (this.besked && this.besked.indexOf("mindste") >= 0) this.besked = "";
        }
        H.krukke(ctx, KRUKKE, fyld, farve, et);
        if (over === "krukke") {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.6)";
            ctx.lineWidth = 3;
            H.rundt(ctx, KRUKKE.x + 6, KRUKKE.y - 4, KRUKKE.b - 12, KRUKKE.h + 6, 12);
            ctx.stroke();
            ctx.restore();
        }
    };

    P.tegnFormelPlads = function (ctx) {
        var f = this.formelPlads, y = 306;
        H.tekst(ctx, f.navn, 548, y, 19, F.TEKST, "right", "600");
        if (f.formel) H.formel(ctx, f.formel, 562, y, 28, F.TEKST, "left", "700");
        else H.spm(ctx, 560, y - 20, 120, 40, 24);
    };

    P.tilstandTekst = function () {
        return (this.kat ? this.kat.id : "") + " " + this.antal("kat") + ", " + (this.an ? this.an.id : "") + " " + this.antal("an") +
            ", plus " + this.plus() + ", minus " + this.minus();
    };

    NK.SimBord = SimBord;
}());
