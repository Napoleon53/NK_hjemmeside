/* =====================================================================
   titrering.js - det, de tre faner har til faelles (runde T30, 5. dec. 2026)

   * NK.Tit.Opstilling: den gamle simulators bord (js/bord.js) og apparat
     (js/apparat.js med fotoudstyret fra 19. dec. 2026) tegnet i et
     felt til venstre i scenen (1200 x 400). Kemien er js/kemi.js, som
     loeser ladningsbalancen, saa alle pH-vaerdier er regnet, ikke tegnet.
   * NK.Tit.Graf: titrerkurven paa lyst papir som bogens figur
     b6-titrerkurve (pH 0-14, tilsat volumen paa foersteaksen).
   * NK.Tit.lup: luppen med partiklerne som piller med formlen indeni (R22).
   * NK.Tit.flaske: en draabeflaske med indikator (foto).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, Kemi = NK.Kemi, H = NK.Hj, rundt = NK.Opgavemotor.rundt;
    var T = NK.Tit = {};

    /* ----- Stofferne med bogens tal (B6.2 og B6.6) ----------------------------- */
    function stof(o) { if (o.modion === undefined) o.modion = -(o.z + o.k); return o; }
    T.STOF = {
        ethansyre: stof({ navn: "ethansyre", formel: "CH₃COOH", pKa: [4.76], z: -1, k: 1 }),
        methansyre: stof({ navn: "methansyre", formel: "HCOOH", pKa: [3.75], z: -1, k: 1 }),
        ammoniak: stof({ navn: "ammoniak", formel: "NH₃", pKa: [9.25], z: 0, k: 0 }),
        hcl: stof({ navn: "saltsyre", formel: "HCl", pKa: [-7], z: -1, k: 1 }),
        naoh: Kemi.findStof("naoh")
    };
    T.IND = {
        ingen: Kemi.findIndikator("ingen"),
        mo: Kemi.findIndikator("methylorange"),
        mr: Kemi.findIndikator("methylroedt"),
        btb: Kemi.findIndikator("bromthymolblaat"),
        pp: Kemi.findIndikator("phenolphthalein")
    };
    /* Baandene paa kurven: farven ved den sure og den basiske ende */
    T.BAAND = {
        mo: { navn: "methylorange", fra: 3.1, til: 4.4, tekst: "#a3360f" },
        mr: { navn: "methylrødt", fra: 4.4, til: 6.2, tekst: "#a3202b" },
        btb: { navn: "bromthymolblåt", fra: 6.0, til: 7.6, tekst: "#1f4f9e" },
        pp: { navn: "phenolphthalein", fra: 8.2, til: 10.0, tekst: "#a3176b" }
    };

    T.ops = function (proeve, c, V0, titrator, cT, Vmaks) {
        return { proeve: [{ stof: proeve, c: c }], V0: V0, titrator: { stof: titrator, c: cT }, Vmaks: Vmaks };
    };
    T.tal = function (v, d) { return NK.tal(v, d === undefined ? 2 : d); };

    /* ----- Opstillingen ---------------------------------------------------------- */
    /* Tegnebordet (520 x 680) i scenen. De oeverste 65 enheder er tomme og skaeres
       fra, saa opstillingen bliver saa stor som muligt i scenens 400 i hoejden */
    var A = NK.Apparat, TOP = 65;
    var SK = { s: 400 / (680 - TOP), dx: 0, dy: -TOP * 400 / (680 - TOP) };
    var FELT = { x: 0, y: 0, b: 520 * SK.s, h: 400 };
    T.fraBord = function (x, y) { return { x: FELT.x + SK.dx + x * SK.s, y: FELT.y + SK.dy + y * SK.s }; };
    T.BORDY = FELT.y + SK.dy + 646 * SK.s;
    function kasse(x0, y0, x1, y1, ekstra) {
        var a = T.fraBord(x0, y0), b = T.fraBord(x1, y1), o = { x: a.x, y: a.y, b: b.x - a.x, h: b.y - a.y };
        for (var k in ekstra) if (Object.prototype.hasOwnProperty.call(ekstra, k)) o[k] = ekstra[k];
        return o;
    }
    T.HANE = kasse(144, 366, 222, 426, { side: "venstre", luft: 4 });
    T.PHMETER = kasse(A.PHMETER.x0, A.PHMETER.y0, A.PHMETER.x1, A.PHMETER.y1, { side: "hoejre", luft: 4 });
    T.BAEGER = kasse(156, 424, 296, 606, { side: "under", luft: 4 });
    T.LUPFRA = T.fraBord(284, 560);

    T.Opstilling = function (ops, ind, navne) {
        this.bord = new NK.Bord();
        this.bord.ind = ind || T.IND.ingen;
        this.navne = navne || {};
        this.saet(ops);
    };
    T.Opstilling.prototype.saet = function (ops, ind, navne) {
        if (ind) this.bord.ind = ind;
        if (navne) this.navne = navne;
        this.ops = ops;
        this.bord.saetOps(ops);
        this.bord.omroerer = true;
    };
    T.Opstilling.prototype.V = function () { return this.bord.V; };
    T.Opstilling.prototype.pH = function () { return this.bord.pH; };
    T.Opstilling.prototype.iGang = function () { return this.bord.aaben || this.bord.draaber.length > 0; };
    /* Hanen loeber til V. Det tager ca. 2-3 sekunder, uanset hvor langt (R5) */
    T.Opstilling.prototype.koerTil = function (V, sek) {
        var dV = V - this.bord.V;
        if (dV <= 0) return;
        this.bord.flow = Math.max(1.2, dV / (sek || 2.4));
        this.bord.koerTil(V);
    };
    /* Springer direkte til V (Vis svaret, en opgave loest foer, gemte fremskridt) */
    T.Opstilling.prototype.hop = function (V) {
        this.bord.nulstil();
        if (V > 0) this.bord.tilfoej(V);
        this.bord.draaber.length = 0; this.bord.ringe.length = 0; this.bord.skyer.length = 0;
        this.bord.pHVist = this.bord.pH;
    };
    T.Opstilling.prototype.opdater = function (dt) { this.bord.opdater(dt); };
    T.Opstilling.prototype.tegn = function (ctx, opt) {
        opt = opt || {};
        var s = this.bord.tilstand({});
        if (opt.udenPH) s.pH = NaN;
        ctx.save();
        ctx.translate(FELT.x + SK.dx, FELT.y + SK.dy);
        A.tegn(ctx, 520 * SK.s, 680 * SK.s, s);
        ctx.restore();
        /* Etiketterne paa buretten og baegerglasset med store sorte bogstaver (R21) */
        var n = this.navne, b = T.fraBord(196, 192.5), g = T.fraBord(226, 456);
        if (n.titrator) T.etiket(ctx, b.x + 4, b.y, n.titrator[0], n.titrator[1], "venstre", 33);
        if (n.proeve) T.etiket(ctx, g.x, g.y, n.proeve[0], n.proeve[1], "midt");
        if (opt.haneLys) {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.5)";
            ctx.lineWidth = 2;
            rundt(ctx, T.HANE.x, T.HANE.y, T.HANE.b, T.HANE.h, 8);
            ctx.stroke();
            ctx.restore();
        }
    };

    /* En lille papiretiket med navn og koncentration */
    T.etiket = function (ctx, x, y, navn, c, just, hoej) {
        ctx.save();
        ctx.font = "700 15px Lexend, 'Segoe UI', sans-serif";
        var b = Math.max(ctx.measureText(navn).width, 60) + 14, h = hoej || (c ? 40 : 24);
        var x0 = just === "midt" ? x - b / 2 : x;
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(x0 + 2, y + 2, b, h);
        ctx.fillStyle = "#fbfaf5"; ctx.fillRect(x0, y, b, h);
        ctx.strokeStyle = "#a79e88"; ctx.lineWidth = 1; ctx.strokeRect(x0, y, b, h);
        ctx.fillStyle = "#14181f"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(navn, x0 + b / 2, y + (hoej ? 10 : 12));
        if (c) { ctx.font = "600 13.5px Lexend, 'Segoe UI', sans-serif"; ctx.fillStyle = "#9a4f0c"; ctx.fillText(c, x0 + b / 2, y + (hoej ? 24.5 : 29)); }
        ctx.restore();
    };

    /* ----- Kurven paa papir ------------------------------------------------------- */
    T.Graf = function (o) {
        this.o = o;                                  /* x, y, b, h, Vmaks, Vtrin, xtitel */
        this.px = o.x + 58; this.py = o.y + 40;
        this.pb = o.b - 58 - 22; this.ph = o.h - 40 - 62;
    };
    var G = T.Graf.prototype;
    G.X = function (V) { return this.px + this.pb * V / this.o.Vmaks; };
    G.Y = function (pH) { return this.py + this.ph * (1 - NK.klamp(pH, 0, 14) / 14); };
    G.V = function (x) { return (x - this.px) / this.pb * this.o.Vmaks; };
    G.inde = function (pt) { return pt.x >= this.px - 6 && pt.x <= this.px + this.pb + 6 && pt.y >= this.py - 6 && pt.y <= this.py + this.ph + 6; };
    G.sted = function () { return { x: this.px, y: this.py, b: this.pb, h: this.ph, luft: 4, side: "over" }; };

    G.papir = function (ctx) {
        var o = this.o, mig = this, i;
        H.papir(ctx, o.x, o.y, o.b, o.h);
        ctx.save();
        ctx.strokeStyle = "#e3e0d6";
        ctx.lineWidth = 1;
        for (i = 0; i <= 14; i += 2) { ctx.beginPath(); ctx.moveTo(this.px, this.Y(i)); ctx.lineTo(this.px + this.pb, this.Y(i)); ctx.stroke(); }
        for (i = 0; i <= o.Vmaks + 1e-9; i += o.Vtrin) { ctx.beginPath(); ctx.moveTo(this.X(i), this.py); ctx.lineTo(this.X(i), this.py + this.ph); ctx.stroke(); }
        ctx.strokeStyle = "#2c3340";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(this.px, this.py - 8); ctx.lineTo(this.px, this.py + this.ph); ctx.lineTo(this.px + this.pb + 6, this.py + this.ph);
        ctx.stroke();
        ctx.restore();
        for (i = 0; i <= 14; i += 2) H.tekst(ctx, String(i), this.px - 10, this.Y(i), 15, "#1d2433", "right", "500");
        for (i = 0; i <= o.Vmaks + 1e-9; i += o.Vtrin) H.tekst(ctx, String(i), this.X(i), this.py + this.ph + 15, 15, "#1d2433", "center", "500");
        /* Aksetitlerne: fede og sorte, pH vandret over aksen */
        H.tekst(ctx, "pH", this.px - 30, this.py - 22, 17, "#111", "left", "700");
        H.tekst(ctx, o.xtitel, this.px + this.pb / 2, this.py + this.ph + 42, 17, "#111", "center", "700");
        void mig;
    };

    G.kurve = function (ctx, punkter, farve, bredde) {
        if (!punkter || punkter.length < 2) return;
        ctx.save();
        ctx.strokeStyle = farve || "#0f766e";
        ctx.lineWidth = bredde || 3.5;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        for (var i = 0; i < punkter.length; i++) {
            var p = punkter[i];
            if (i) ctx.lineTo(this.X(p.V), this.Y(p.pH)); else ctx.moveTo(this.X(p.V), this.Y(p.pH));
        }
        ctx.stroke();
        ctx.restore();
    };

    /* Stiplede linjer fra et punkt ned til foersteaksen og ind til andenaksen */
    G.stiplet = function (ctx, V, pH, ned, ind, farve) {
        ctx.save();
        ctx.strokeStyle = farve || "#5b6270";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        if (ned) { ctx.moveTo(this.X(V), this.Y(pH)); ctx.lineTo(this.X(V), this.py + this.ph); }
        if (ind) { ctx.moveTo(this.X(V), this.Y(pH)); ctx.lineTo(this.px, this.Y(pH)); }
        ctx.stroke();
        ctx.restore();
    };

    /* Et punkt paa kurven som i bogens figur: en groen kugle og evt. et nummer */
    G.punkt = function (ctx, V, pH, lys) {
        var x = this.X(V), y = this.Y(pH);
        ctx.save();
        if (lys) {
            ctx.fillStyle = "rgba(242, 197, 61, 0.45)";
            ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
        }
        var g = ctx.createRadialGradient(x - 2.5, y - 2.5, 1, x, y, 8);
        g.addColorStop(0, "#7fd3c4"); g.addColorStop(1, "#0f766e");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
        return { x: x, y: y };
    };
    G.nr = function (ctx, x, y, n) {
        ctx.save();
        ctx.fillStyle = "#0f766e";
        ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        H.tekst(ctx, String(n), x, y + 1, 15, "#fff", "center", "700");
    };

    /* Omslagsomraadet som et farvet baand med navnet (bogens figur b6-indikatorer) */
    G.baand = function (ctx, id, lys, venstre) {
        var b = T.BAAND[id], ind = T.IND[id];
        var y0 = this.Y(b.til), y1 = this.Y(b.fra), x0 = this.px, x1 = this.px + this.pb;
        var gr = ctx.createLinearGradient(0, y1, 0, y0);
        var fs = Kemi.indikatorPaaHvid(ind, b.fra - 0.3), ft = Kemi.indikatorPaaHvid(ind, b.til + 0.3);
        if (id === "pp") fs = Kemi.indikatorPaaHvid(ind, b.fra + 0.6);
        gr.addColorStop(0, "rgba(" + fs.map(Math.round).join(",") + ",0.55)");
        gr.addColorStop(1, "rgba(" + ft.map(Math.round).join(",") + ",0.75)");
        ctx.save();
        ctx.fillStyle = gr;
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        if (lys) {
            ctx.strokeStyle = "#e0a91a"; ctx.lineWidth = 3;
            ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
        }
        ctx.restore();
        var t = b.navn + " " + NK.tal(b.fra, 1) + " til " + NK.tal(b.til, 1);
        ctx.save();
        ctx.font = "600 15px Lexend, 'Segoe UI', sans-serif";
        ctx.textAlign = venstre ? "left" : "right"; ctx.textBaseline = "middle";
        var tx = venstre ? x0 + 8 : x1 - 8;
        ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineJoin = "round";
        ctx.strokeText(t, tx, (y0 + y1) / 2);
        ctx.fillStyle = b.tekst;
        ctx.fillText(t, tx, (y0 + y1) / 2);
        ctx.restore();
    };

    /* En tekst paa papiret med hvid kant, saa den kan laeses oven paa nettet */
    T.papirTekst = function (ctx, t, x, y, px, farve, just, v) {
        ctx.save();
        ctx.font = (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif";
        ctx.textAlign = just || "left"; ctx.textBaseline = "middle";
        ctx.lineWidth = 5; ctx.strokeStyle = "rgba(251, 250, 246, 0.95)"; ctx.lineJoin = "round";
        ctx.strokeText(t, x, y);
        ctx.fillStyle = farve || "#1d2433";
        ctx.fillText(t, x, y);
        ctx.restore();
        ctx.save();
        ctx.font = (v || "600") + " " + px + "px Lexend, 'Segoe UI', sans-serif";
        var b = ctx.measureText(t).width;
        ctx.restore();
        return { x: just === "right" ? x - b : (just === "center" ? x - b / 2 : x), y: y - px * 0.7, b: b, h: px * 1.4 };
    };

    /* ----- Luppen med partiklerne -------------------------------------------------- */
    var PARTIKEL = {
        HA: { fyld: "#f4dcb4", kant: "#b98a46", tekst: "#4a3010" },
        A: { fyld: "#a9cdf3", kant: "#3f78b5", tekst: "#123a63" },
        OH: { fyld: "#d4b8f2", kant: "#7a4fb0", tekst: "#3d1f63" },
        B: { fyld: "#a9cdf3", kant: "#3f78b5", tekst: "#123a63" },
        BH: { fyld: "#f6c2bd", kant: "#b5463f", tekst: "#5e1612" },
        H3O: { fyld: "#f6c2bd", kant: "#b5463f", tekst: "#5e1612" }
    };
    /* 10 pladser, to i hver raekke, saa ingen formel ligger oven i en anden eller rammer kanten */
    var PLADS = [[-45, -33], [45, -33], [-45, 0], [45, 0], [-45, 33], [45, 33], [-45, -66], [45, -66], [-28, 66], [28, 66]];
    T.pille = function (ctx, x, y, slags, tekst) {
        var f = PARTIKEL[slags];
        ctx.save();
        ctx.font = "600 14px Lexend, 'Segoe UI', sans-serif";
        var b = Math.max(36, ctx.measureText(tekst).width + 14), h = 26;
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        rundt(ctx, x - b / 2 + 1.5, y - h / 2 + 2.5, b, h, 13);
        ctx.fill();
        var g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
        g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, f.fyld); g.addColorStop(1, f.fyld);
        ctx.fillStyle = g;
        rundt(ctx, x - b / 2, y - h / 2, b, h, 13);
        ctx.fill();
        ctx.strokeStyle = f.kant; ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = f.tekst;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(tekst, x, y + 1);
        ctx.restore();
    };
    /* liste: [[slags, tekst], ...] i pladsernes raekkefoelge */
    T.lup = function (ctx, x, y, r, liste, tid, lys) {
        H.lup(ctx, x, y, r, function (c) {
            c.fillStyle = "rgba(205, 228, 245, 0.55)";
            c.fillRect(x - r, y - r, 2 * r, 2 * r);
            for (var i = 0; i < liste.length && i < PLADS.length; i++) {
                var p = PLADS[i], v = tid * 0.6 + i * 1.7;
                T.pille(c, x + p[0] + Math.sin(v) * 2.5, y + p[1] + Math.cos(v * 0.8) * 2, liste[i][0], liste[i][1]);
            }
        }, lys);
    };

    /* ----- Draabeflasken med indikator ---------------------------------------------- */
    var FLASKE = new Image();
    FLASKE.src = "foto/draabeflaske.webp?v=19dec";
    T.FLASKE_B = 45; T.FLASKE_H = 187;
    T.flaske = function (ctx, x, bund, id, lys) {
        var b = T.FLASKE_B, h = T.FLASKE_H, y = bund - h, ind = T.IND[id];
        if (FLASKE.complete && FLASKE.naturalWidth > 0) ctx.drawImage(FLASKE, x - b / 2, y, b, h);
        else {
            ctx.fillStyle = "#6b3a17"; ctx.fillRect(x - b / 2, y + h * 0.3, b, h * 0.7);
            ctx.fillStyle = "#eee"; ctx.fillRect(x - b * 0.1, y, b * 0.2, h * 0.3);
        }
        /* Etiketten med indikatorens farve i den basiske form */
        var e0 = y + 0.672 * h, e1 = y + 0.918 * h;
        ctx.save();
        var f = Kemi.indikatorPaaHvid(ind, id === "pp" ? 9.6 : 3.0), f2 = Kemi.indikatorPaaHvid(ind, id === "pp" ? 7 : 11);
        ctx.fillStyle = "rgb(" + f.map(Math.round).join(",") + ")";
        ctx.fillRect(x - b / 2 + 7, e0 + 7, (b - 14) / 2, e1 - e0 - 14);
        ctx.fillStyle = "rgb(" + f2.map(Math.round).join(",") + ")";
        ctx.fillRect(x, e0 + 7, (b - 14) / 2, e1 - e0 - 14);
        ctx.restore();
        if (lys) {
            ctx.save();
            ctx.strokeStyle = "rgba(242, 197, 61, 0.55)"; ctx.lineWidth = 2;
            rundt(ctx, x - b / 2 - 4, y - 4, b + 8, h + 8, 8);
            ctx.stroke();
            ctx.restore();
        }
        return { x: x - b / 2, y: y, b: b, h: h };
    };
}());
