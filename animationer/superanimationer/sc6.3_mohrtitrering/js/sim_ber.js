/* =====================================================================
   sim_ber.js - fane 2: Beregningen (regning)

   Proeven paa bordet (chips, havvand eller øjenskyllevand), buretten og
   kolben efter titreringen og arket med bogens fire trin (C 6.3, figuren
   titrering-beregning). Tallene staar paa skilte i scenen i samme farve
   som paa arket: volumen groenblaa, koncentration orange, masse lilla.
   Arket viser "?", til eleven har svaret; saa kommer regnestykket (R24).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, Tg = NK.Tegn;
    var BORD = 372, CX = 300;

    function SimBer() {
        this.bordY = BORD;
        this.g = Tg.kolbeGeo(CX, BORD, 168, 262, 30);
        this.bg = Tg.buretGeo(CX, 2, 14, 6.3, 186);
        this.arkR = [];
        this.vej = 0;
        this.tid = 0;
    }
    var P = SimBer.prototype;

    P.byg = function (lag) { this.ark = new H.Ark(lag, 486, 6, 706); this.ark.e.classList.add("ber-ark"); };

    P.nulstil = function (nr, tal, o) {
        this.opg = o;
        this.t = tal;
        var t = tal, f = this.f = {}, C = D.C, r3 = D.r3;
        if (o.bag) {
            f.bm = t.pct / 100 * t.m; f.bmr = r3(f.bm);
            f.bn = f.bmr / D.M_NACL; f.bnr = r3(f.bn);
            f.bV = f.bnr / C * 1000;
            f.bVr = Math.ceil((f.bV - 0.02) / D.DRAABE - 1e-6) * D.DRAABE;
            if (f.bVr <= f.bV - 0.02 + 1e-9) f.bVr += D.DRAABE;
            f.V = f.bVr;
        } else {
            f.V = t.slut !== undefined ? t.slut - t.start : t.V;
            f.n1 = C * f.V / 1000;
            f.n2 = r3(f.n1);
            f.m3 = f.n2 * D.M_NACL; f.m3r = D.r4(f.m3);       /* fire betydende cifre som i bogens eksempel (0,02805 g) */
            f.p4 = f.m3r / t.m * 100; f.p4r = r3(f.p4);
            if (t.dekl) f.afv = (f.p4r - t.dekl) / t.dekl * 100;
        }
        this.k = new NK.Kolbe({ g: this.g, bg: this.bg, N: 0, Ve: D.Ve(f.V), start: t.start || 0, vand: 28, mikro: false, froe: 3 });
        this.titreret = false;
        this.visFoer = false;
        /* Kun i foerste opgave og den baglæns titreres der; ellers er titreringen gjort */
        if (nr > 0 && !o.bag) this.straks();
        this.saetArk([], 0);
    };

    P.iGang = function () { return this.k.iGang(); };
    /* nr: det trin paa vejen, der regnes nu (1-4), 5 er alle */
    P.saetArk = function (r, nr) {
        var o = this.opg;
        this.arkR = r.filter(function (x) { return !(o && o.dekl && /^(V|n2)/.test(x)); });
        this.vej = nr || 0;
    };
    P.straks = function () { this.k.hop(this.f.V); this.titreret = true; };
    P.titrer = function () { if (this.k.iGang() || this.titreret) return; this.k.titrerSelv(); this.gaar = true; };
    P.titrerIgen = function () { this.k.hop(0); this.titreret = false; this.k.titrerSelv(); this.gaar = true; };
    P.klik = function (id) { if (id === "hane") this.titrer(); };

    /* ----- Arket -------------------------------------------------------------------------- */
    function kV(t) { return '<span class="kV">' + t + "</span>"; }
    function kc(t) { return '<span class="kc">' + t + "</span>"; }
    function km(t) { return '<span class="km">' + t + "</span>"; }

    /* En linje med trinnets nummer foran navnet (som bogens figur) */
    function linjeNr(nr, navn, regn, foer) {
        return H.linje(navn, regn, foer).replace('<span class="om-navn">', '<span class="om-navn"><b class="bv-tal">' + nr + "</b> ");
    }

    P.vejHTML = function () {
        var bag = this.opg.bag, felt = bag ? ["*m*%(NaCl)", "*m*(NaCl)", "*n*(NaCl)", "*n*(AgNO₃)", "*V*(AgNO₃)"] : ["*V*", "*n*(AgNO₃)", "*n*(NaCl)", "*m*(NaCl)", "*m*%(NaCl)"];
        var pile = bag ? ["· {*m*|100 %}", "{*m*|*M*}", "1 : 1", "{*n*|*c*}"] : ["*c* · *V*", "1 : 1", "*n* · *M*", "{*m*|*m*(prøve)}"];
        var nu = this.vej, h = '<div class="ber-vej">';
        felt.forEach(function (x, i) {
            var kl = i === nu ? " nu" : (i < nu ? " ok" : "");
            if (i) h += '<span class="bv-pil' + (i === nu ? " nu" : "") + '"><span class="bv-nr">' + i + '</span><span class="bv-regel">' + H.rig(pile[i - 1]) + "</span></span>";
            h += '<span class="bv-felt' + kl + '">' + H.rig(x) + "</span>";
        });
        return h + "</div>";
    };

    P.arkHTML = function () {
        var h = "", t = this.t, f = this.f, I = H.i, tal = H.tal, br = H.broek, bet = D.bet, to = D.to;
        if (!t || (!this.arkR.length && !this.opg)) return "";
        h += this.vejHTML();
        this.arkR.forEach(function (r) {
            var k = r.replace(/[?F]$/, ""), sl = r.slice(-1), F = sl === "F", spm = sl === "?", hel = !spm && !F;
            var VL = bet(f.V / 1000) + " L";
            if (k === "V") {
                if (t.slut !== undefined) h += H.linje("Forbruget", I("V") + " = " + kV(to(t.slut) + " mL") + " − " + kV(to(t.start) + " mL") + " = " + tal("V", to(f.V) + " mL", spm, "V"));
                else h += H.linje("Forbruget", I("V") + " = " + kV(to(f.V) + " mL") + " = " + kV(VL));
            } else if (k === "n1") {
                h += linjeNr(1, "Stofmængden af sølv(I)nitrat", F ? I("n") + "(AgNO₃) = " + tal("n", "", true, "n1") :
                    I("n") + "(AgNO₃) = " + I("c") + " · " + I("V") + " = " + kc("0,0500 M") + " · " + kV(VL) + " = " + tal("n", bet(f.n1) + " mol", spm, "n1"));
            } else if (k === "n2") {
                h += linjeNr(2, "Stofmængden af natriumchlorid", I("n") + "(NaCl) = " + I("n") + "(AgNO₃) = " + tal("n", bet(f.n2) + " mol", spm, "n2"), "(antalsforhold 1 : 1)");
            } else if (k === "m3") {
                h += linjeNr(3, "Massen af natriumchlorid", I("m") + "(NaCl) = " + I("n") + " · " + I("M") + " = " + bet(f.n2) + " mol · 58,44 g/mol = " + tal("m", bet(f.m3, 4) + " g", spm, "m3"));
            } else if (k === "p4") {
                h += linjeNr(4, "Masseprocenten", I("m") + "%(NaCl) = " + br(I("m") + "(NaCl)", I("m") + "(prøve)") + " · 100 % = " +
                    br(bet(f.m3r, 4) + " g", km(to(t.m) + " g")) + " · 100 % = " + tal("p", bet(f.p4) + " %", spm, "p4"));
            } else if (k === "afv") {
                var ds = NK.betydende(t.dekl, 2);
                h += H.linje("Afvigelse fra varedeklarationen", F ? "afvigelse = " + tal("p", "", true, "afv") :
                    "afvigelse = " + br(bet(f.p4r) + " % − " + ds + " %", ds + " %") + " · 100 % = " + tal("p", NK.betydende(f.afv, 2) + " %", spm, "afv"));
            } else if (k === "b1") {
                h += H.linje("Massen af natriumchlorid", I("m") + "(NaCl) = " + km(to(t.m) + " g") + " · " + br(to(t.pct) + " %", "100 %") + " = " + tal("m", bet(f.bm) + " g", spm, "b1"));
            } else if (k === "b2") {
                h += H.linje("Stofmængden af natriumchlorid", I("n") + "(NaCl) = " + br(I("m"), I("M")) + " = " + br(bet(f.bmr) + " g", "58,44 g/mol") + " = " + tal("n", bet(f.bn) + " mol", spm, "b2"));
            } else if (k === "b3") {
                h += H.linje("Forbruget af sølv(I)nitrat", F ? I("V") + " = " + tal("V", "", true, "b3") :
                    I("V") + " = " + br(I("n"), I("c")) + " = " + br(bet(f.bnr) + " mol", kc("0,0500 M")) + " = " + (hel ? bet(f.bV / 1000) + " L = " : "") + tal("V", bet(f.bV) + " mL", spm, "b3"), "(antalsforhold 1 : 1)");
            }
        });
        return h.replace(/(\d) (M|L|mol|g|mL|%)(?=<| )/g, "$1 $2");
    };

    /* ----- Steder ----------------------------------------------------------------------------- */
    P.hvad = function (pt) { return H.inden(pt, Tg.haneSted(this.bg), 6) ? "hane" : null; };
    P.sted = function (id) {
        if (id === "hane") return Tg.haneSted(this.bg);
        return this.motor.domSted(this.ark.find(id));
    };

    /* ----- Hvert billede ----------------------------------------------------------------------- */
    P.opdater = function (dt) {
        this.tid += dt;
        this.k.opdater(dt);
        if (this.gaar && !this.k.iGang()) { this.gaar = false; this.titreret = this.k.omslag; }
        this.ark.saet(this.arkHTML());
    };

    P.tegn = function (ctx, tid, over) {
        var t = this.t, k = this.k, bg = this.bg, o = this.opg;
        if (!t) return;
        Tg.stativ(ctx, CX - 152, 6, BORD, 58, CX);
        k.tegnBuret(ctx, { haneLys: over === "hane", foer: this.visFoer && t.start ? t.start : null });
        /* Skiltet ved buretten: stoffet og koncentrationen (til venstre, saa forbruget har plads til hoejre) */
        this.papirSkilt(ctx, CX - 134, 138, ["AgNO₃", "0,0500 M"], ["#14181f", "#9a4f0c"]);
        k.tegn(ctx, tid, {});
        /* Forbruget ved buretten */
        if (this.visFoer && t.start !== undefined) {
            H.skilt(ctx, D.to(t.start) + " mL", CX + 92, bg.y(t.start) + 6, "V", 16);
            H.tekst(ctx, "før", CX + 142, bg.y(t.start) + 6, 16, "#f5dd8a", "left", "600");
            H.skilt(ctx, D.to(k.aflaes()) + " mL", CX + 92, bg.y(k.aflaes()), "V", 16);
            H.tekst(ctx, "efter", CX + 142, bg.y(k.aflaes()), 16, "#dfe6ee", "left", "600");
        } else if (k.omslag && !k.iGang() && (this.titreret || !o.bag)) {
            H.skilt(ctx, D.to(k.aflaes()) + " mL", CX + 94, bg.y(k.aflaes()), "V", 17);
        }
        /* Proeven paa bordet */
        var px = 72, navn = D.PROVER[t.prove].navn;
        var pct = o.bag ? [D.to(t.pct) + " % NaCl"] : [];
        if (t.prove === "chips") Tg.chipsPose(ctx, px, BORD, 116, pct);
        else Tg.flaske(ctx, px, BORD, 150, t.prove === "havvand" ? [150, 196, 210] : [200, 226, 246], (t.prove === "havvand" ? ["Havvand"] : ["Øjenskylle-", "vand"]).concat(pct));
        H.skilt(ctx, D.to(t.m) + " g", px, BORD - (t.prove === "chips" ? 140 : 182), "m", 17);
        void navn;
        if (o.dekl) this.papirSkilt(ctx, px - 62, BORD - 228, ["Salt pr. 100 g", NK.betydende(t.dekl, 2) + " g"], ["#14181f", "#1f6b43"], 124);
        if (t.prove === "oeje") H.tekst(ctx, "1 mL vejer 1 g", px, BORD + 15, 15, "#dfe6ee", "center", "500");
    };

    P.papirSkilt = function (ctx, x, y, linjer, farver, b) {
        b = b || 104;
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(x + 2, y + 3, b, 46);
        ctx.fillStyle = "#fbfaf5";
        ctx.fillRect(x, y, b, 46);
        ctx.strokeStyle = "#a79e88";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x, y, b, 46);
        ctx.restore();
        H.tekst(ctx, linjer[0], x + b / 2, y + 14, NK.passendeSkrift(ctx, linjer[0], b - 10, 16, 12, "600"), farver[0], "center", "600");
        H.tekst(ctx, linjer[1], x + b / 2, y + 33, 15, farver[1], "center", "600");
    };

    NK.SimBer = SimBer;
}());
