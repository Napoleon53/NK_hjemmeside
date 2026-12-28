/* =====================================================================
   formelbrikker.js - eleven samler en formel af brikker paa tavlen
   (gen 3, 24. dec. 2026, lavet til ph_i_syrer_og_baser; tilvalg)

   Til Regn selv med regn.trinvis (opgavemotor.js). Et felt er en plads i
   formlen, og eleven lægger en brik paa den: traek den derop, eller klik
   paa brikken, saa den gaar til den foerste tomme plads. Et klik paa en
   fyldt plads lægger brikken tilbage. Hver brik kan bruges flere gange.
   Motoren bedoemmer pladsen som ethvert andet felt.

     feltet     { id, linje, gruppe, slags: "formel", tjek: NK.Brikker.tjek(rigtig, fejl), ... }
                rigtig er brikkens navn eller en liste; fejl er { brik: tekst, andet: tekst }
     scenen     this.brikker = new NK.Brikker(eTavle, function () { return motor; });
                hver gang motoren kalder regnTavle(st): this.brikker.st = st
     tavlen     this.brikker.plads(id, faerdigHTML)          pladsen i formlen
                this.brikker.bakke([{ id, h }], "Læg ...")   brikkerne under formlen
     knapper    <button data-svarfelt="felt" data-v="vaerdi"> er et valg mellem store
                felter, fx tre fremgangsmaader; klassen valgt saettes med this.brikker.har(felt, v)

   Brikkens navn maa ikke have punktum (motoren laver det til komma).
   Brikkerne ligger i st.udkast, saa Indsend svar, hint og Vis svaret
   virker uden aendringer i motoren.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};

    var CSS = ".fb-plads { pointer-events: auto; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-width: 3em; height: 1.75em; padding: 0 0.4em; margin: 1px 2px; border: 2px dashed #c8912a; border-radius: 8px; background-color: #ffffff; color: #1d2433; font: inherit; line-height: 1.1; font-weight: 600; vertical-align: middle; cursor: pointer; touch-action: none; user-select: none; }" +
        ".fb-plads.fyldt { border-style: solid; border-color: #2a76ac; background-color: #eaf3fb; cursor: grab; }" +
        ".fb-plads.forkert { border-style: solid; border-color: #c4493c; background-color: #fdf0ee; }" +
        ".fb-plads.under { background-color: #fff1c2; border-color: #e0a91a; }" +
        ".fb-plads[disabled] { opacity: 0.6; cursor: default; }" +
        ".fb-bakke { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 8px 0 0; padding: 7px 10px; border-radius: 10px; background-color: #ece8dd; }" +
        ".fb-bakke-navn { margin-right: 4px; color: #4b5260; font-size: 15px; font-weight: 500; }" +
        ".fb-brik { pointer-events: auto; display: inline-flex; align-items: center; min-height: 1.8em; padding: 1px 0.7em; border: 2px solid #8fa9c4; border-radius: 8px; background-color: #ffffff; color: #1d2433; font: inherit; line-height: 1.15; font-weight: 600; cursor: grab; touch-action: none; user-select: none; box-shadow: 0 2px 0 #c3cfdb; }" +
        ".fb-brik:hover:not([disabled]) { border-color: #2a76ac; }" +
        ".fb-brik.traek, .fb-plads.traek { position: relative; z-index: 9; cursor: grabbing; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35); pointer-events: none; }" +
        ".fb-brik:focus-visible, .fb-plads:focus-visible { outline: 3px solid #3d9ee0; outline-offset: 1px; }" +
        ".fb-brik sub, .fb-brik sup, .fb-plads sub, .fb-plads sup { font-size: 0.7em; line-height: 0; }" +
        ".fb-brik[disabled] { opacity: 0.6; cursor: default; }";

    function css() {
        if (document.getElementById("fb-css")) return;
        var s = document.createElement("style");
        s.id = "fb-css";
        s.textContent = CSS;
        document.head.appendChild(s);
    }

    function Brikker(tavle, motor) {
        var mig = this;
        css();
        this.tavle = tavle;
        this.motor = motor;
        this.st = null;
        this.html = {};
        this.greb = null;
        tavle.addEventListener("pointerdown", function (e) { mig.ned(e); });
        window.addEventListener("pointermove", function (e) { mig.flytter(e); });
        window.addEventListener("pointerup", function (e) { mig.op(e); });
        window.addEventListener("pointercancel", function () { mig.fortryd(); });
        /* Tastaturet: Enter og mellemrum giver et klik uden musetryk (detail 0) */
        tavle.addEventListener("click", function (e) {
            var v = e.target.closest ? e.target.closest("[data-svarfelt]") : null;
            if (v && !v.disabled) { mig.saet(v.getAttribute("data-svarfelt"), v.getAttribute("data-v")); return; }
            if (e.detail !== 0) return;
            var k = e.target.closest ? e.target.closest("[data-brik], [data-plads]") : null;
            if (k && !k.disabled) mig.klik(k);
        });
    }
    var P = Brikker.prototype;

    /* ----- Tavlens HTML ----- */
    P.aaben = function (id) { return !!this.st && !this.st.laast && !!this.st.aabne && this.st.aabne.indexOf(id) >= 0 && !(id in this.st.ok); };
    P.har = function (id, v) { return !!this.st && this.st.udkast[id] === v; };
    P.plads = function (id, faerdig) {
        var st = this.st;
        if (!st || id in st.ok) return faerdig;
        var v = st.udkast[id] || "";
        return '<button type="button" class="fb-plads' + (v ? " fyldt" : "") + (st.fejl[id] ? " forkert" : "") + '" data-plads="' + id + '"' + (this.aaben(id) ? "" : " disabled") +
            ' aria-label="' + (v ? "Plads med en brik. Klik for at tage brikken væk" : "Tom plads i formlen") + '">' + (v ? "<span>" + (this.html[v] || "") + "</span>" : "") + "</button>";
    };
    P.bakke = function (brikker, navn) {
        var mig = this;
        return '<div class="fb-bakke">' + (navn ? '<span class="fb-bakke-navn">' + navn + "</span>" : "") + brikker.map(function (b) {
            mig.html[b.id] = b.h;
            return '<button type="button" class="fb-brik" data-brik="' + b.id + '"' + (mig.st && mig.st.laast ? " disabled" : "") + "><span>" + b.h + "</span></button>";
        }).join("") + "</div>";
    };
    /* Pladserne skal kende brikkernes udseende, foer bakken er tegnet */
    P.kend = function (brikker) { var mig = this; brikker.forEach(function (b) { mig.html[b.id] = b.h; }); };

    /* ----- Svaret ----- */
    P.saet = function (id, v) {
        var m = this.motor();
        if (!m || !m.regnSt || !this.aaben(id)) return;
        m.regnSt.udkast[id] = v;
        delete m.regnSt.fejl[id];
        if (m.besked.kl === "skidt" || m.besked.kl === "peger") m.sig("", "");
        m.regnVis();
        m.visKnapper();
    };
    P.pladser = function () { return Array.prototype.slice.call(this.tavle.querySelectorAll("[data-plads]:not([disabled])")); };
    P.klik = function (k) {
        var id = k.getAttribute("data-plads"), v = k.getAttribute("data-brik"), mig = this;
        if (id) { this.saet(id, ""); return; }
        var alle = this.pladser(), tom = alle.filter(function (p) { return !mig.st.udkast[p.getAttribute("data-plads")]; })[0];
        if (!tom) tom = alle.filter(function (p) { return p.classList.contains("forkert"); })[0] || (alle.length === 1 ? alle[0] : null);
        if (tom) this.saet(tom.getAttribute("data-plads"), v);
    };

    /* ----- Traek ----- */
    P.ned = function (e) {
        var k = e.target.closest ? e.target.closest("[data-brik], [data-plads]") : null;
        if (!k || k.disabled || (e.button !== undefined && e.button > 0)) return;
        e.preventDefault();
        var id = k.getAttribute("data-plads"), v = id ? this.st.udkast[id] : k.getAttribute("data-brik");
        this.greb = { k: k, fra: id, v: v, x: e.clientX, y: e.clientY, flyttet: false, s: (k.getBoundingClientRect().width / k.offsetWidth) || 1 };
    };
    P.naermeste = function (x, y) {
        var bedst = null, min = 1e9;
        this.pladser().forEach(function (p) {
            var r = p.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.sqrt(dx * dx + dy * dy);
            if (d < min) { min = d; bedst = p; }
        });
        return min <= 34 ? bedst : null;
    };
    P.flytter = function (e) {
        var g = this.greb;
        if (!g || !g.v) return;
        var dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (!g.flyttet && Math.abs(dx) + Math.abs(dy) < 6) return;
        g.flyttet = true;
        g.k.classList.add("traek");
        g.k.style.transform = "translate(" + dx / g.s + "px," + dy / g.s + "px)";
        var n = this.naermeste(e.clientX, e.clientY);
        this.pladser().forEach(function (p) { p.classList.toggle("under", p === n && p !== g.k); });
    };
    P.slipGreb = function () {
        var g = this.greb;
        this.greb = null;
        if (g) { g.k.classList.remove("traek"); g.k.style.transform = ""; }
        this.pladser().forEach(function (p) { p.classList.remove("under"); });
        return g;
    };
    P.fortryd = function () { this.slipGreb(); };
    P.op = function (e) {
        if (!this.greb) return;
        var n = this.greb.flyttet ? this.naermeste(e.clientX, e.clientY) : null, g = this.slipGreb();
        if (!document.body.contains(g.k)) return;
        if (!g.flyttet) { this.klik(g.k); return; }
        var til = n ? n.getAttribute("data-plads") : null;
        if (til === g.fra && til) return;
        if (g.fra) this.saet(g.fra, til ? this.st.udkast[til] || "" : "");
        if (til) this.saet(til, g.v);
    };

    /* Bedoemmelsen af en plads */
    Brikker.tjek = function (rigtig, fejl) {
        var ok = Array.isArray(rigtig) ? rigtig : [rigtig];
        return function (raa) { return ok.indexOf(raa) >= 0 ? true : (fejl && (fejl[raa] || fejl.andet)) || "Brikken hører ikke til på den plads."; };
    };
    /* Indsend svar venter, til alle den aabne gruppes pladser er fyldt */
    Brikker.bind = function (motor) {
        var klar = motor.klar;
        motor.klar = function () {
            if (!klar.call(this)) return false;
            if (!this.trinvis() || !this.paaTavlen()) return true;
            var st = this.regnSt;
            return this.regnGruppe().every(function (f) { return f.slags !== "formel" || f.id in st.ok || !!st.udkast[f.id]; });
        };
    };

    NK.Brikker = Brikker;
}());
