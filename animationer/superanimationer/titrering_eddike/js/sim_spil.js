/* =====================================================================
   sim_spil.js - fane 4: highscoren Titrer paa tid (gen 3, R26)

   Faerdigheden er gen 2's titrering: aabn hanen med skyderen (lukket,
   dryp, loeb), luk den, naar de lyserøde skyer bliver lange, og dryp til
   omslaget. Én titrering ad gangen (Niels 19. dec. 2026: ti i traek er "for
   voldsomt"): 1,70-2,50 g husholdningseddike med ca. 5 % eddikesyre (4,60-5,20 %,
   Niels 24. dec. 2026),
   saa omslaget kommer mellem ca. 13 og 22 mL. Forbruget staar ikke paa
   skaermen; eleven kan selv regne det ud (Niels 19. dec. 2026). Stopuret staar paa bordet. Et klik
   paa kolben er svaret (R9): det giver point, naar forbruget er
   hoejst fem draaber fra omslaget, og hver draabe koster 100 point. Spillet selv er ../faelles/highscore.js.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemi;
    var Tg = NK.Tegn;
    var TOL = 5;                 /* draaber fra omslaget, der stadig giver point */

    function SimSpil() {
        this.t = new NK.Titrering(K.nyProeve(4.8));
        this.t.fart = 2.4;
        this.spil = null;
        this.traek = null;
    }
    var P = SimSpil.prototype;
    P.bordY = 372;

    P.nulstil = function () { this.spilKlar(); };
    P.spilKlar = function () {
        this.spil = null;
        this.t.saetProeve(K.nyProeve(4.8));
        this.t.fart = 2.4;
    };
    P.spilNy = function (nr) {
        var pr = K.nyProeve(Math.round((4.6 + Math.random() * 0.6) * 100) / 100);
        pr.m = Math.round((1.70 + Math.random() * 0.80) * 100) / 100;
        this.t.saetProeve(pr);
        this.t.fart = 2.4;
        this.spil = { nr: nr + 1, svaret: false };
    };
    P.aktiv = function () { return !!this.spil && !this.spil.svaret && this.motor && this.motor.iSpil() && this.motor.spil.fase === "spil"; };

    P.lay = function () {
        var g = Tg.opstilling(420, this.bordY, 8, 1, 1.6);
        return {
            g: g, eddike: { cx: 200, bund: this.bordY, h: 150 },
            draabe: { x: g.hane.x + 44, y: g.hane.y + 36, b: 96, h: 32, px: 16 },
            skyder: { x0: g.hane.x + 40, x1: g.hane.x + 230, y: g.hane.y - 2, px: 15 }
        };
    };
    P.sted = function (id) {
        var L = this.lay(), g = L.g;
        if (id === "kolbe") return { x: g.kolbe.x, y: g.kolbe.y, b: 150 * g.k, h: this.bordY - g.kolbe.y };
        return null;
    };
    P.hvad = function (pt) {
        var L = this.lay(), g = L.g;
        function i(r) { return pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h; }
        if (pt.y > L.skyder.y - 16 && pt.y < L.skyder.y + 16 && pt.x > L.skyder.x0 - 16 && pt.x < L.skyder.x1 + 16) return "skyder";
        if (i(L.draabe)) return "draabe";
        if (Math.abs(pt.x - g.hane.x) < 24 && Math.abs(pt.y - g.hane.y) < 18) return "hane";
        if (pt.x > g.kolbe.x && pt.x < g.kolbe.x + 150 * g.k && pt.y > g.kolbe.y && pt.y < this.bordY) return "kolbe";
        return null;
    };
    P.traekkes = function (id) { return id === "skyder"; };
    P.skyderA = function (x) { var s = this.lay().skyder; return NK.klamp((x - s.x0) / (s.x1 - s.x0), 0, 1); };
    P.grib = function (id, pt) { if (this.aktiv()) { this.traek = id; this.t.saetHane(this.skyderA(pt.x)); } };
    P.flyt = function (id, pt) { if (this.traek && this.aktiv()) this.t.saetHane(this.skyderA(pt.x)); };
    P.slip = function () { this.traek = null; };
    P.klik = function (id) {
        if (!this.aktiv()) return;
        if (id === "hane") this.t.skiftHane();
        else if (id === "draabe") this.t.enDraabe();
        else if (id === "kolbe") this.svar();
    };
    P.tast = function (e) {
        if (!this.aktiv()) return false;
        if (e.key === " ") { this.t.skiftHane(); return true; }
        if (e.key === "d" || e.key === "D") { this.t.enDraabe(); return true; }
        if (e.key === "ArrowRight") { this.t.saetHane(this.t.a + 0.1); return true; }
        if (e.key === "ArrowLeft") { this.t.saetHane(this.t.a - 0.1); return true; }
        return false;
    };
    /* Klikket paa kolben er svaret. Draaber paa vej ned taeller med. */
    P.svar = function () {
        var t = this.t, s = this.spil;
        t.saetHane(0);
        s.svaret = true;
        var n = Math.round(t.forbi() / K.DRAABE), hvor = "Omslaget var ved " + K.mL(t.vOmslag) + " mL";
        if (n < -TOL) this.motor.spilSvar(false, "For tidligt. Der er eddikesyre tilbage i kolben. " + hvor + ", og forbruget er " + K.mL(t.vUd()) + " mL.");
        else if (n > TOL) this.motor.spilSvar(false, "For sent. " + hvor + ", og der kom " + K.mL(t.forbi()) + " mL for meget i kolben.");
        else if (!n) this.motor.spilSvar(true, "Omslaget er ramt på dråben. Forbruget er " + K.mL(t.vUd()) + " mL.");
        else this.motor.spilSvar(true, ["Én dråbe", "To dråber", "Tre dråber", "Fire dråber", "Fem dråber"][Math.abs(n) - 1] + (n < 0 ? " for lidt" : " for meget") + ". " + hvor + ", og forbruget er " + K.mL(t.vUd()) + " mL.");
    };
    /* Antal draaber mellem forbruget og omslaget */
    P.afvig = function () { return Math.abs(Math.round(this.t.forbi() / K.DRAABE)); };
    P.iGang = function () { return false; };
    P.friStart = function () { };

    P.opdater = function (dt) {
        this.t.opdater(dt);
        var s = this.spil;
        if (s && !s.svaret && this.motor && this.motor.iSpil() && this.motor.spil.fase === "spil") {
            if (this.t.forbi() > 1.5 || this.t.tom) {
                this.t.saetHane(0);
                s.svaret = true;
                this.motor.spilSvar(false, "Hanen stod åben alt for længe. Omslaget var ved " + K.mL(this.t.vOmslag) + " mL. Luk hanen, når skyerne bliver lange.");
            }
        } else if (this.t.a > 0) this.t.saetHane(0);
    };

    P.tegn = function (ctx, tid, over) {
        var L = this.lay(), g = L.g, aktiv = this.aktiv();
        Tg.eddike(ctx, L.eddike.cx, L.eddike.bund, L.eddike.h, [
            { t: "Eddike", px: 16 }, { t: "ca. 5 %", px: 14, farve: "#c9412f" }
        ]);
        NK.tekst(ctx, NK.tal2(this.t.pr.m) + " g husholdningseddike med ca. 5 % eddikesyre", g.cx, this.bordY + 14, {
            font: Tg.font("600", 15), justering: "center", linje: "middle", farve: "#dde3ea", kant: true });
        this.t.tegn(ctx, g, { haneLys: aktiv && over === "hane", kolbeLys: aktiv && over === "kolbe" ? 1 : 0 });
        /* Stopuret: kun slukket i Øv uden tid */
        var sp = this.motor && this.motor.iSpil() ? this.motor.spil : null;
        Tg.stopur(ctx, 768, this.bordY, 160, sp && !sp.uden ? sp.urTekst() : "");
        Tg.pilleKnap(ctx, L.draabe, "1 dråbe", { lys: aktiv && over === "draabe", slukket: !aktiv });
        Tg.skyder(ctx, L.skyder, this.t.a, NK.Titrering.DRYP, { lys: aktiv && (over === "skyder" || !!this.traek) });
    };

    NK.SimSpil = SimSpil;
}());
