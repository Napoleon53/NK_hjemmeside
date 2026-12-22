/* =====================================================================
   draabe.js - fanen Dråbeforsøg: kortet, panelet, knapperne og tastaturet
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NKD, D = NK.Data, S = NK.Scene;
    var f, opg, frit, lupL, sidste = "", ur = null, fejret = false;
    var Fane = window.NK.DraabeFane = {};

    function vis() {
        var h = f.side === "frit" ? frit.html() : opg.html(), kort = NK.el("df-kort");
        if (h !== vis.h) { kort.innerHTML = h; vis.h = h; }
        var iFrit = f.side === "frit", felt = f.valgt >= 0 ? f.felter[f.valgt] : null;
        NK.saetTekst("df-luptekst", felt ? D.indholdNavn(felt.draaber) : "");
        NK.saetTekst("df-fyldt", f.antalUdfoert() + " af " + D.FELTER.length);
        NK.saetTekst("df-loest", opg.antalLoest() + " af " + opg.ANTAL);
        NK.el("df-toer").disabled = f.valgt < 0;
        NK.el("df-toer-alt").disabled = !f.felter.some(function (x) { return x.antal > 0; });
        NK.el("df-side").hidden = !f.bonus;
        [["skema", !iFrit], ["frit", iFrit]].forEach(function (p) { var b = NK.el("df-side-" + p[0]); b.classList.toggle("aktiv", p[1]); b.setAttribute("aria-pressed", p[1] ? "true" : "false"); });
        f.ringe = !iFrit;
        f.pegLup = false;
        sidste = signatur();
    }
    function signatur() {
        return [f.side, f.bonus, f.valgt, f.haand, f.brugt].concat(f.felter.map(function (x, i) { return f.status(i) + x.antal + x.loest; })).join("|");
    }

    /* Beskeden paa scenen, naar noget gaar galt */
    function besked(tekst) {
        var el = NK.el("df-besked");
        el.textContent = tekst;
        el.classList.add("vis");
        window.clearTimeout(ur);
        ur = window.setTimeout(function () { el.classList.remove("vis"); }, 5000);
    }

    function skiftSide(side) { f.saetTilbage(); f.skiftSide(side); vis(); }
    function handling(h) {
        if (h === "send") { opg.tjek(); if (opg.antalLoest() === opg.ANTAL && !fejret) { fejret = true; f.fyr(7); } }
        else if (h === "hint") opg.hint();
        else if (h === "svar") opg.visSvar();
        else if (h === "igen") opg.nulstilBygger();
        else if (h === "formel") opg.tilFormel();
        else if (h === "naeste") opg.naeste();
        else if (h === "laeg") f.vaelgFelt(-1);
        else if (h === "toer") f.toerAf(f.valgt);
        else if (h === "frit-send") { if (frit.tjek()) f.fyr(4); }
        else if (h === "frit" || h === "skema") skiftSide(h);
        vis();
    }

    function tast(e) {
        var tal = Number(e.key), n = D.SOEJLER.length, pil = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (tal >= 1 && tal <= D.OPLOESNINGER.length) { if (f.haand === tal - 1) f.saetTilbage(); else f.tagFlaske(tal - 1); }
        else if (pil) {
            e.preventDefault();
            var m = f.markoer;
            f.markoer = m < 0 ? 0 : NK.klamp(Math.floor(m / n) + pil[1], 0, D.RAEKKER.length - 1) * n + NK.klamp(m % n + pil[0], 0, n - 1);
        } else if (e.key === " " || e.key === "Enter") {
            if (e.target && e.target.tagName === "BUTTON") return;
            e.preventDefault();
            if (f.markoer < 0) f.markoer = 0;
            else if (f.haand >= 0) f.drypI(f.markoer);
            else f.vaelgFelt(f.markoer);
        } else if (e.key === "Delete" || e.key === "Backspace") {
            var nr = f.markoer >= 0 ? f.markoer : f.valgt;
            if (nr >= 0) f.toerAf(nr);
        } else if (e.key === "f" || e.key === "F") { if (f.bonus) skiftSide(f.side === "frit" ? "skema" : "frit"); }
        else return;
        vis();
    }

    Fane.init = function () {
        NK.Fotorum = window.NK.FotorumOppefra;
        NK.Foto.hent(S.FOTOS);
        f = NK.forsoeg = Fane.forsoeg = new NK.Forsoeg(NK.el("df-laerred"));
        opg = Fane.opgave = new NK.Opgave(f);
        frit = Fane.frit = new NK.FritOpgave(f);
        lupL = new NK.Laerred(NK.el("df-lup"));
        f.vedAendring = vis;
        f.vedBesked = besked;
        NK.el("fane").addEventListener("click", function (e) {
            var b = e.target.closest ? e.target.closest("button") : null;
            if (!b || b.disabled) return;
            if (b.hasAttribute("data-df")) handling(b.getAttribute("data-df"));
            else if (b.hasAttribute("data-ion")) { opg.vaelgIon(b.getAttribute("data-ion")); vis(); }
            else if (b.hasAttribute("data-tal")) { opg.skiftIndeks(b.getAttribute("data-tal")); vis(); }
            else if (b.hasAttribute("data-salt")) { frit.skift(b.getAttribute("data-salt")); vis(); }
        });
        NK.el("df-toer-alt").addEventListener("click", function () { f.toerAlt(); });
        vis();
    };
    Fane.vis = vis;
    Fane.tast = tast;
    Fane.handling = handling;
    Fane.skiftSide = skiftSide;
    Fane.esc = function () { if (!f.saetTilbage()) f.vaelgFelt(-1); vis(); };
    Fane.billede = function (dt) {
        f.tilpas();
        lupL.tilpas();
        f.opdater(dt);
        try { f.tegn(); } catch (fejl) { if (window.console) console.error(fejl); f.laerred._dpr = 0; }
        f.tegnLup(lupL);
        if (signatur() !== sidste) vis();
    };
}());
