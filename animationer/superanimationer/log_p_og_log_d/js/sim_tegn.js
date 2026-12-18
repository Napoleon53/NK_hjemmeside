/* =====================================================================
   sim_tegn.js - fane 1: Tegn et lægemiddel (18. dec. 2026)

   Fanen begynder i fri leg (Niels 18. dec. om aftenen: "tegnedelen
   (free-roam) som det allerførste ... en god illustrator til en
   gennemgang"). Opgaverne i raekken er smaa valgfrie quizzer.

   Eleven tegner et molekyle paa molekylemotorens tavle (som paa
   tegnebraettet), og animationen giver et overslag over log P og tegner
   den anslaaede kurve over log D som funktion af pH.

   Til venstre tavlen med vaerktoejerne (C, O, N, Cl, −OH, −COOH, −NH₂,
   =O og benzenring). I midten overslaget: gruppernes bidrag lagt sammen
   til log P og den typiske pKₛ for syre- og basegrupperne (js/overslag.js).
   Til hoejre grafen: kurven for tegningen, og svagt graa kurven fra foer,
   saa eleven kan se, hvad en aendring goer.

   Opgaverne (data.js, D.TEGN_OPG, alle frivillige):
     0  En carboxylsyre   COOH paa propan: kurven faar et knaek og falder
     1  Carbonkæden       to carbonatomer mere: hele kurven rykker op
     2  En amin           NH₂ paa pentan: mest ladet i blodet
     3  udfordring: Gennem membranen (en carboxylsyre med log D over 0
        i blodet)
   Kun de vaerktoejer, opgaven bruger, er fremme (R13, R18). I fri leg
   (fanens grundtilstand) er alle vaerktoejer fremme, og et navn kan
   skrives i feltet over tavlen (navnelaeseren tegner stoffet).

   Tavlen er motorens: traek fra et atom tegner en kaede, et klik saetter
   ét atom eller den valgte gruppe paa, et klik paa en binding goer den
   dobbelt, og hoejreklik sletter.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, H = NK.Hj, M = NK.Model, OV = NK.Overslag, F = H.FARVE;
    var TAVLE = { x: 8, y: 8, b: 458, h: 384 };
    var FELT = { x: TAVLE.x + 82, y: TAVLE.y + 8, b: TAVLE.b - 90, h: TAVLE.h - 62 };
    var KORT = { x: 476, y: 8, b: 232 };
    var PAPIR = { x: 718, y: 8, b: 474, h: 384 };
    var KURVE = { syre: F.SYRE, base: F.BASE, neutral: "#2b7d51", amfolyt: "#6a4fc4" };
    var SLAGS = { syre: "en syre", base: "en base", neutral: "hverken syre eller base", amfolyt: "både syre og base" };

    var VAERKTOEJ = [
        { id: "el:C", t: "C", titel: "Carbon: træk fra et atom, eller klik på et atom" },
        { id: "el:O", t: "O", titel: "Oxygen" },
        { id: "el:N", t: "N", titel: "Nitrogen" },
        { id: "el:Cl", t: "Cl", titel: "Chlor" },
        { id: "gruppe:OH", t: "−OH", titel: "OH-gruppe: klik på et atom" },
        { id: "gruppe:COOH", t: "−COOH", titel: "Carboxylgruppe: klik på et atom" },
        { id: "gruppe:NH2", t: "−NH<sub>2</sub>", titel: "Aminogruppe: klik på et atom" },
        { id: "gruppe:O", t: "=O", titel: "Oxygenatom med dobbeltbinding: klik på et carbonatom" },
        { id: "benzen", t: "Ring", titel: "Benzenring: klik på et atom eller på tavlen" }
    ];
    var ALLE = VAERKTOEJ.map(function (v) { return v.id; });

    function Sim() {
        var mig = this;
        this.bordY = 392;
        this.graf = new H.Graf({ x: PAPIR.x, y: PAPIR.y, b: PAPIR.b, h: PAPIR.h, top: 74, bund: 44, ymax: 4 });
        this.besked = null;
        this.braet = new NK.Tegnebraet({
            felt: function () { return FELT; },
            skala: function () { return 50; },
            regler: {
                kunC: false, dobbelt: true, tripel: false, ringe: true, knaek: true, flyt: false,
                maks: function () { return 60; },
                maksTekst: function () { return "Der er ikke plads til flere atomer. Slet et atom med højreklik."; }
            },
            aendret: function () { mig.aendret(); },
            toast: function (t) { mig.besked = t ? { t: t, ur: 3.5 } : null; }
        });
        this.nulstil(0);
    }
    var P = Sim.prototype;

    /* ----- HTML-delene: vaerktoejerne, navnefeltet og overslaget -------------------------- */
    P.byg = function (lag) {
        var mig = this, e;
        e = this.eVt = document.createElement("div");
        e.className = "ld-vt";
        e.style.left = (TAVLE.x + 8) + "px";
        e.style.top = (TAVLE.y + 8) + "px";
        e.innerHTML = VAERKTOEJ.map(function (v) {
            return '<button type="button" class="ld-knap" data-vt="' + v.id + '" title="' + v.titel + '">' + v.t + "</button>";
        }).join("") + '<span class="ld-streg"></span>' +
            '<button type="button" class="ld-knap ld-lille" data-goer="fortryd" title="Fortryd (Ctrl+Z)">Fortryd</button>' +
            '<button type="button" class="ld-knap ld-lille" data-goer="ryd" title="Ryd tavlen">Ryd</button>';
        e.addEventListener("click", function (ev) {
            var k = ev.target.closest ? ev.target.closest("button") : null;
            if (!k || k.disabled) return;
            if (k.getAttribute("data-vt")) mig.vaelg(k.getAttribute("data-vt"));
            else if (k.getAttribute("data-goer") === "fortryd") mig.braet.fortryd();
            else if (k.getAttribute("data-goer") === "ryd") { mig.braet.nulstil(true); mig.braet.nulstilUdsnit(); }
        });
        lag.appendChild(e);

        e = this.eNavn = document.createElement("form");
        e.className = "ld-navn";
        e.style.left = (FELT.x + 6) + "px";
        e.style.top = (TAVLE.y + 8) + "px";
        e.style.width = (FELT.b - 12) + "px";
        e.innerHTML = '<input type="text" class="om-navnefelt" placeholder="Skriv et navn, fx ibuprofen" aria-label="Skriv navnet på et stof" autocomplete="off" spellcheck="false">' +
            '<button type="submit" class="ld-knap">Tegn</button>';
        e.addEventListener("submit", function (ev) {
            ev.preventDefault();
            mig.tegnNavn(e.querySelector("input").value);
        });
        /* Bogstaverne i feltet maa ikke blive til genveje (1-3 skifter fane, R nulstiller) */
        e.addEventListener("keydown", function (ev) { ev.stopPropagation(); });
        lag.appendChild(e);

        this.ark = new H.Ark(lag, KORT.x, KORT.y, KORT.b);
        this.ark.e.classList.add("ld-overslag");
        this.visDele();
    };

    /* Skjul HTML-delene, naar tavlen ikke er i brug (bruges ikke laengere, men sim_skift.js kalder vis) */
    P.vis = function (paa) {
        this.skjult = !paa;
        this.visDele();
    };

    P.visDele = function () {
        if (!this.eVt) return;
        var mig = this, fri = H.fri(this), laast = !this.maaTegne();
        this.eVt.style.display = this.skjult ? "none" : "";
        this.eNavn.style.display = this.skjult || !fri ? "none" : "";
        var knapper = this.eVt.querySelectorAll("button");
        for (var i = 0; i < knapper.length; i++) {
            var k = knapper[i], vt = k.getAttribute("data-vt");
            if (vt) {
                k.hidden = !fri && mig.vt.indexOf(vt) < 0;
                k.classList.toggle("valgt", vt === mig.valgt);
            }
            k.disabled = laast;
        }
        var streg = this.eVt.querySelector(".ld-streg");
        if (streg) streg.hidden = false;
    };

    /* Maa der tegnes nu? I fri leg altid, i en opgave kun, naar kortet beder om det */
    P.maaTegne = function () { return !!this.motor && this.motor.tillad("tavle"); };

    /* ----- Vaerktoejet --------------------------------------------------------------------- */
    P.vaelg = function (vt) {
        var b = this.braet;
        this.valgt = vt;
        if (vt.indexOf("el:") === 0) { b.vaerktoej = "tegn"; b.grundstof = vt.slice(3); }
        else { b.vaerktoej = vt; b.grundstof = "C"; }
    };

    /* ----- Molekylet ----------------------------------------------------------------------- */
    P.molAf = function (navn) {
        var r = NK.NavnLaeser.laes(navn);
        return r && r.mol ? r.mol : null;
    };
    P.saetMol = function (navn) {
        var mol = this.molAf(navn);
        if (!mol) return false;
        mol.centrer(0, 0);
        this.braet.saet(mol, true);
        this.braet.hist = [];
        this.braet.frem = [];
        this.tilpasUdsnit(true);
        return true;
    };
    /* Et navn fra feltet i fri leg */
    P.tegnNavn = function (tekst) {
        tekst = String(tekst || "").trim();
        if (!tekst) return;
        var mol = null;
        try { mol = this.molAf(tekst); } catch (x) { mol = null; }
        if (!mol) { this.besked = { t: "Navnet kan ikke tegnes. Prøv et andet navn, eller tegn stoffet selv.", ur: 4 }; return; }
        mol.centrer(0, 0);
        this.kendt = null;
        this.braet.saet(mol);
        /* Det navn, eleven skrev, staar ved tegningen, saa laenge stoffet er det samme */
        this.kendt = this.res && this.res.ok ? { sys: this.res.navn, navn: tekst.toLowerCase() } : null;
        this.aendret();
        this.tilpasUdsnit(true);
    };

    /* Hele tegningen skal kunne ses: zoom ud, naar den naar kanten */
    P.tilpasUdsnit = function (altid) {
        var b = this.braet, g = b.mol.graenser();
        /* I fri leg ligger navnefeltet oeverst paa tavlen */
        var k = { x0: g.x0 - 1.1, y0: g.y0 - (H.fri(this) ? 2.1 : 1.1), x1: g.x1 + 1.1, y1: g.y1 + 1.1 };
        if (altid || !b.synlig(k)) b.tilpasTil(k, 1);
    };

    /* Staar stoffet i stoflisten (js/stoffer.js) med bogens eller tabellens tal? Navnene sammenlignes:
       det systematiske navn, trivialnavnet i parentesen og det navn, eleven skrev (18. dec. 2026, Niels:
       "når man tegner et stof, som indgår med tabelværdi, så kan man både se tabelværdien og den
       estimerede log D-værdi") */
    function glat(t) { return String(t || "").toLowerCase().replace(/\s+/g, ""); }
    P.findTabel = function (navn) {
        if (!navn || !NK.Stoffer) return null;
        var kand = [], m = /^(.*?)\s*\((.*)\)\s*$/.exec(navn);
        if (m) { kand.push(glat(m[1])); m[2].split(",").forEach(function (x) { kand.push(glat(x)); }); }
        else kand.push(glat(navn));
        if (this.kendt) kand.push(glat(this.kendt.navn));
        for (var i = 0; i < NK.Stoffer.liste.length; i++) {
            var st = NK.Stoffer.liste[i], n = glat(st.navn);
            if (kand.indexOf(n) >= 0) {
                var d = M.STOF[st.id];
                return { navn: st.navn, logP: d.logP, pKs: d.pKs, slags: d.slags, grupper: d.pKs !== undefined ? [{ slags: d.slags, pKs: d.pKs }] : [] };
            }
        }
        return null;
    };

    P.aendret = function () {
        var mol = this.braet.mol, r = OV.beregn(mol);
        r.navn = null;
        r.formel = "";
        if (r.ok) {
            try {
                var res = NK.Navn.analyser(mol);
                r.navn = res && res.navn ? res.navn : null;
                var tri = r.navn && NK.Trivialnavne ? NK.Trivialnavne.vis(res) : null;
                if (tri) r.navn += " (" + tri + ")";
            } catch (x) { r.navn = null; }
            if (this.kendt && this.kendt.sys === r.navn && r.navn && r.navn.toLowerCase().indexOf(this.kendt.navn) < 0) r.navn = this.kendt.navn;
            r.formel = mol.formel();
        }
        r.tabel = r.ok ? this.findTabel(r.navn) : null;
        this.res = r;
        if (!this.braet.traek) this.tilpasUdsnit(false);
    };

    P.antalC = function () { return this.braet.mol.atomer.filter(function (a) { return a.el === "C"; }).length; };
    P.harGruppe = function (noegle) { return !!this.res && this.res.ok && this.res.bidrag.some(function (b) { return b.noegle === noegle; }); };
    P.harSyre = function () { return this.harGruppe("cooh"); };
    P.harAmin = function () { return this.harGruppe("amin"); };
    P.harOH = function () { return this.harGruppe("oh"); };
    P.iRo = function () { return !this.braet.traek; };
    P.logD = function (pH) { return this.res && this.res.ok ? OV.logD(this.res, pH) : null; };
    /* Kurven fra foer bliver staaende svagt, saa aendringen kan ses */
    P.husk = function () { this.spoeg = this.res && this.res.ok ? this.res : null; };

    /* ----- Opgaverne ----------------------------------------------------------------------- */
    P.nulstilVis = function () {
        this.vt = [];
        this.valgt = null;
        this.spoeg = null;
        this.kendt = null;
        this.sp = {};            /* det, grafen viser: pks, blod, steder, maal */
        this.besked = null;
        this.startC = 0;
        this.braet.traek = null;
        this.braet.forslag = null;
    };
    /* Hver opgave begynder med sit eget stof paa tavlen */
    P.nulstil = function (nr) {
        this.nulstilVis();
        if (nr === 0) { this.saetMol("propan"); this.vt = ["gruppe:COOH"]; this.vaelg("gruppe:COOH"); }
        if (nr === 1) { this.saetMol("butansyre"); this.husk(); this.sp.pks = true; this.vt = ["el:C"]; this.vaelg("el:C"); this.startC = this.antalC(); }
        if (nr === 2) { this.saetMol("pentan"); this.vt = ["gruppe:NH2"]; this.vaelg("gruppe:NH2"); }
        if (nr >= 3) { this.saetMol("butansyre"); this.vt = ALLE; this.vaelg("el:C"); this.sp.blod = true; this.sp.maal = true; }
    };
    P.saetOp = function (nr) {
        this.nulstilVis();
        if (nr === 0) { this.saetMol("propan"); this.husk(); this.saetMol("butansyre"); this.sp.pks = true; }
        if (nr === 1) { this.saetMol("butansyre"); this.husk(); this.saetMol("hexansyre"); this.sp.pks = true; }
        if (nr === 2) { this.saetMol("pentan-1-amin"); this.sp.blod = true; this.sp.pks = true; }
        if (nr >= 3) { this.saetMol("decansyre"); this.sp.blod = true; this.sp.maal = true; }
        this.vt = [];
    };
    P.friStart = function () {
        this.nulstilVis();
        this.vt = ALLE;
        this.vaelg("el:C");
        this.sp.steder = true;
        this.sp.pks = true;
        this.saetMol("butansyre");
    };

    P.iGang = function () { return false; };

    /* ----- Musen ---------------------------------------------------------------------------- */
    P.kobl = function () {
        var mig = this, c = this.motor && this.motor.canvas;
        if (!c || this.koblet) return;
        this.koblet = true;
        /* Det, musen er over, lyser op (motoren sender kun traek videre) */
        c.addEventListener("pointermove", function (e) {
            if (mig.skjult || mig.motor.greb || !mig.maaTegne()) { mig.braet.over = null; return; }
            var pt = mig.motor.punkt(e);
            if (H.inden(pt, FELT, 0)) mig.braet.flyt(pt); else mig.braet.over = null;
        });
        c.addEventListener("pointerleave", function () { mig.braet.over = null; });
        /* Hoejreklik sletter et atom eller en binding */
        c.addEventListener("contextmenu", function (e) {
            if (mig.skjult) return;
            var pt = mig.motor.punkt(e);
            if (!H.inden(pt, FELT, 0)) return;
            e.preventDefault();
            if (mig.maaTegne()) mig.braet.ned(pt, { button: 2 });
        });
        /* Ctrl+Z og Ctrl+Y paa tavlen */
        document.addEventListener("keydown", function (e) {
            if (mig.skjult || !mig.motor.fane.classList.contains("aktiv") || !mig.maaTegne()) return;
            if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (!(e.ctrlKey || e.metaKey)) return;
            if (e.key === "z" || e.key === "Z") { mig.braet.fortryd(); e.preventDefault(); }
            if (e.key === "y" || e.key === "Y") { mig.braet.gentag(); e.preventDefault(); }
        });
    };

    P.hvad = function (pt) { return H.inden(pt, FELT, 0) ? "tavle" : null; };
    P.sted = function (id) { return id === "tavle" ? { x: FELT.x, y: FELT.y, b: FELT.b, h: FELT.h, luft: 2 } : null; };
    P.traekkes = function (id) { return id === "tavle"; };
    P.grib = function (id, pt) { this.braet.ned(pt, { button: 0 }); };
    P.flyt = function (id, pt) { this.braet.flyt(pt); };
    P.slip = function (id, pt) { this.braet.op(pt); };
    P.klik = function () { };

    /* ----- Overslaget (arket i midten) ------------------------------------------------------ */
    function fortegn(v, d) { return (v >= 0 ? "+" : "−") + H.k(Math.abs(v), d); }
    P.arkHTML = function () {
        var r = this.res, h = "";
        if (!r || !r.ok) {
            return '<div class="ld-o-navn">Overslag</div><p class="ld-o-tom">' +
                (r && r.grund === "flere" ? "Tegn ét sammenhængende molekyle." : "Tegn et molekyle med carbonatomer på tavlen.") + "</p>";
        }
        h += '<div class="ld-o-navn">' + NK.html(r.navn || "Stoffet på tavlen") + "</div>";
        h += '<div class="ld-o-formel">' + NK.html(r.formel) + '<span class="ld-o-maerke">Overslag ud fra grupperne</span></div>';
        h += '<table class="ld-bidrag">';
        r.bidrag.forEach(function (b) {
            h += "<tr><td>" + NK.html(b.navn) + "</td><td>" + fortegn(b.v, 2) + "</td></tr>";
        });
        h += '<tr class="ld-sum"><td>' + H.logP + " ≈</td><td>" + H.k(r.logP, 1) + "</td></tr>";
        if (r.tabel) h += '<tr class="ld-tabel"><td>tabelværdi</td><td>' + H.k(r.tabel.logP, 1) + "</td></tr>";
        if (this.spoeg && Math.abs(this.spoeg.logP - r.logP) > 0.04) h += '<tr class="ld-foer"><td>før</td><td>' + H.k(this.spoeg.logP, 1) + "</td></tr>";
        h += "</table>";
        if (!r.grupper.length) h += '<div class="ld-gruppe neutral">Hverken syre eller base</div>';
        r.grupper.forEach(function (g) {
            h += '<div class="ld-gruppe ' + g.slags + '">' + NK.html(g.navn.charAt(0).toUpperCase() + g.navn.slice(1)) + (g.slags === "syre" ? " er en syre" : " er en base") +
                "<br>" + H.pKs + " ≈ " + H.k(g.pKs, 1) + (r.tabel && r.tabel.pKs !== undefined && r.grupper.length === 1 ? '<span class="ld-tabel-pks">tabelværdi ' + H.k(r.tabel.pKs, 1) + "</span>" : "") + "</div>";
        });
        if (r.tabel && !r.grupper.length && r.tabel.pKs !== undefined) h += '<div class="ld-gruppe ' + r.tabel.slags + '">Tabellen: ' + (r.tabel.slags === "syre" ? "en syre" : "en base") + " med " + H.pKs + " " + H.k(r.tabel.pKs, 1) + "</div>";
        return h;
    };

    P.opdater = function (dt) {
        this.kobl();
        if (this.besked) { this.besked.ur -= dt; if (this.besked.ur <= 0) this.besked = null; }
        if (this.ark) this.ark.saet(this.skjult ? "" : this.arkHTML());
        this.visDele();
    };

    /* ----- Tegningen -------------------------------------------------------------------------- */
    P.tegn = function (ctx) {
        this.tegnTavle(ctx);
        this.tegnGraf(ctx);
    };

    P.tegnTavle = function (ctx) {
        var r = this.res;
        H.papir(ctx, TAVLE.x, TAVLE.y, TAVLE.b, TAVLE.h);
        /* Feltet, der tegnes i: et hvidt ark med fine prikker */
        ctx.save();
        ctx.fillStyle = "#ffffff";
        H.rundt(ctx, FELT.x, FELT.y, FELT.b, FELT.h, 8);
        ctx.fill();
        ctx.strokeStyle = "#e3dfd2";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.clip();
        this.braet.tegn(ctx, this.maaTegne() ? null : { udenHaandtag: true });
        ctx.restore();
        /* Navnet og molekylformlen under tegningen */
        var y = TAVLE.y + TAVLE.h - 27, cx = FELT.x + FELT.b / 2;
        if (this.besked) {
            var px = 14;
            while (px > 11 && H.bredde(ctx, this.besked.t, px, "500") > FELT.b - 8) px -= 0.5;
            H.tekst(ctx, this.besked.t, cx, y, px, F.ROED, "center", "500");
        } else if (r && r.ok) {
            var t = r.navn || r.formel, s = 19;
            while (s > 13 && H.bredde(ctx, t, s, "600") > FELT.b - 8) s -= 0.5;
            H.tekst(ctx, t, cx, y, s, F.TEKST, "center", "600");
        }
    };

    /* Aksen flytter sig kun, naar kurven ellers ikke kan ses */
    P.akser = function () {
        var g = this.graf, r = this.res, top = 4;
        if (r && r.ok) {
            /* Kurvens hoejeste punkt (for et stof, der baade er syre og base, ligger det under log P) */
            var hoej = -99, p;
            for (p = 0; p <= 14; p += 0.5) hoej = Math.max(hoej, OV.logD(r, p));
            if (this.spoeg) hoej = Math.max(hoej, this.spoeg.logP);
            if (hoej > 3.7) top = Math.ceil(hoej + 0.3);
            else if (hoej < -2) top = Math.ceil(hoej) + 2;
        }
        g.ymax = top;
        g.ymin = top - 9;
    };

    P.tegnGraf = function (ctx) {
        var g = this.graf, r = this.res, mig = this, sp = this.sp;
        this.akser();
        g.papir(ctx);
        if (sp.steder) M.STEDER.forEach(function (s) { g.sted(ctx, s.pH, s.navn, false, 1, s.id === "tarm" ? -18 : 24); });
        else if (sp.blod) g.sted(ctx, 7.4, "blod", false, 1, 0);
        if (!r || !r.ok) {
            H.tekst(ctx, "Kurven kommer, når der er et molekyle på tavlen.", (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2, 15, F.SVAG, "center", "500");
            return;
        }
        /* Kurven fra foer: svag og graa */
        if (this.spoeg) {
            var sg = this.spoeg;
            g.kurve(ctx, function (p) { return OV.logD(sg, p); }, 0, 14, "#8a93a0", 3, 0.75);
            var yf = OV.logD(sg, 0.9);
            if (yf > g.ymin + 0.4 && Math.abs(yf - OV.logD(r, 0.9)) > 0.45) H.tekst(ctx, "før", g.X(0.9), g.Y(yf) - 12, 14, F.MAT, "center", "600");
        }
        var farve = KURVE[r.slags], tb = r.tabel;
        g.kurve(ctx, function (p) { return OV.logD(r, p); }, 0, 14, farve, 3.8, 1);
        /* Tabellens kurve stiplet, saa overslaget kan sammenlignes med de maalte tal */
        if (tb) {
            g.kurve(ctx, function (p) { return OV.logD(tb, p); }, 0, 14, F.TEKST, 2.6, 0.8, true);
            var yt = OV.logD(tb, 13.1), yo = OV.logD(r, 13.1);
            if (yt > g.ymin + 0.4 && Math.abs(yt - yo) > 0.35) H.tekst(ctx, "tabel", g.X(13.1), g.Y(yt) + (yt > yo ? -12 : 16), 13, F.TEKST, "center", "600");
            if (yo > g.ymin + 0.4 && Math.abs(yt - yo) > 0.35) H.tekst(ctx, "overslag", g.X(13.1), g.Y(yo) + (yo > yt ? -12 : 16), 13, farve, "center", "600");
        }
        /* pKₛ staar ved knaekket */
        if (sp.pks) r.grupper.forEach(function (x) {
            var v = OV.logD(r, x.pKs), x0 = g.X(x.pKs);
            if (v < g.ymin || v > g.ymax) return;
            ctx.save();
            ctx.strokeStyle = farve;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 4]);
            ctx.beginPath(); ctx.moveTo(x0, g.Y(v)); ctx.lineTo(x0, g.y1); ctx.stroke();
            ctx.restore();
            H.formel(ctx, "p*K*_s", x0, g.y1 - 12, 14, farve, "center", "600");
        });
        /* Log D i blodet (og i fri leg i mavesækken og tyndtarmen) */
        var steder = sp.steder ? M.STEDER : (sp.blod ? [M.sted("blod")] : []);
        steder.forEach(function (s) {
            var v = OV.logD(r, s.pH);
            if (v < g.ymin) return;
            g.punkt(ctx, s.pH, Math.min(v, g.ymax), F.PUNKT, 6.5);
        });
        if (sp.blod || sp.steder) {
            var vb = OV.logD(r, 7.4), ok = sp.maal && mig.harSyre() && vb > 0;
            var yb = NK.klamp(g.Y(Math.max(vb, g.ymin)), g.y0 + 14, g.y1 - 14);
            var tekstB = "log *D* i blodet ≈ " + H.k(vb, 1) + (tb ? " (tabel " + H.k(OV.logD(tb, 7.4), 1) + ")" : "");
            H.skilt(ctx, tekstB, Math.min(g.X(7.4) + (tb ? 120 : 96), g.x1 - (tb ? 100 : 70)), yb - 20, 14, ok ? "god" : null, 1);
        }
        /* Slagsen oeverst paa grafen, og "overslag" ved stregen */
        var t = SLAGS[r.slags] + " (overslag)";
        H.skilt(ctx, t, g.x1 - H.bredde(ctx, t, 14, "600") / 2 - 8, PAPIR.y + 22, 14, null, 1, "600");
        ctx.save();
        ctx.strokeStyle = farve;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        var lx = g.x1 - H.bredde(ctx, t, 14, "600") - 44;
        ctx.beginPath(); ctx.moveTo(lx, PAPIR.y + 22); ctx.lineTo(lx + 16, PAPIR.y + 22); ctx.stroke();
        if (tb) {
            /* Tabellens stiplede streg til venstre for overslagets */
            var t2 = "tabelværdi", b2 = H.bredde(ctx, t2, 14, "600");
            H.skilt(ctx, t2, lx - 14 - b2 / 2 - 8, PAPIR.y + 22, 14, null, 1, "600");
            ctx.strokeStyle = F.TEKST;
            ctx.lineWidth = 2.6;
            ctx.setLineDash([5, 4]);
            var lx2 = lx - 14 - b2 - 16 - 28;
            ctx.beginPath(); ctx.moveTo(lx2, PAPIR.y + 22); ctx.lineTo(lx2 + 18, PAPIR.y + 22); ctx.stroke();
        }
        ctx.restore();
    };

    NK.SimTegn = Sim;
}());
