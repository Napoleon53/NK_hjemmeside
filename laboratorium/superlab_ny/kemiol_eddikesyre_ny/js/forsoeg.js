/* =====================================================================
   forsoeg.js - Sikker vejledning i oevelse 1

   Motoren er den, oevelse 2-4 bruger (kemiol_faelles/js/sikker.js), og
   her er planen: hvad maa tages lige nu? Den afgoeres af, hvad der STAAR
   paa bordet. Resten af oevelsens regler staar i maaling.js og forloeb.js.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, M = NK.MAALING;

    NK.FORSOEG = {
        id: "kemiol1", titrantflaske: "naoh",
        masse: { stof: "benzoesyre(s)", min: 0.15, max: 0.2, skriv: 0.175 },

        sikker: function (id, b, g, H) {
            var T = NK.TEKST.sikker, L = T.led, P = NK.TEKST.pil, V = H.V, ph = g.phmeter, k = g.maalekolbe, F = M.fortyndet(), x, o;
            function slags(c) {
                return M.benz(c) >= 1000 && M.eddike(c) <= 50 ? "b" : M.portionOk(c) && M.benz(c) <= 20 ? "e" : null;
            }
            if (/^afvej/.test(id)) return H.afvej(b, g.benzoesyre);
            if (id === "fyld" || id === "spids") return H.buret(b, 20);
            if (id === "fyldE") return H.buret(b, M.krav("e1"));
            if (/^(slut|aflaes|forbrug|regn|gen)/.test(id)) return null;

            /* ----- pH-meteret ----- */
            if (/^skyl[74K]$/.test(id)) return H.par(g.vand, ph, { tekst: P.elektrode, ned: 46 });
            if (/^kal[74]$/.test(id)) {
                x = g["puffer" + id.slice(3)];
                if (ph.i !== x) return H.par(ph, x, { tekst: P.ned, navn: P.phmeter });
                return b.phRolig(ph) ? { knap: "kalknap", tekst: L.kalibrer } : { vent: { gg: x, tekst: T.ventPH }, tekst: L.ventPH };
            }

            /* ----- Fortyndingen i maalekolben (frivillig) ----- */
            if (/^(pip10|maerke|vend)$/.test(id)) {
                if (V(k) > 101 && !(k.blandetV > 20)) return H.toem(b, k, L.overE);
                if (M.eddike(k) < 7000) return V(k) > 0.3 ? H.toem(b, k, L.galE) : H.pipette(b, g.pipette10, g.eddike, k, L.pip10);
                if (V(k) < 99.4) return H.par(g.vand, k, { tekst: P.maerke, mL: 100 });
                return H.vend(b);
            }

            /* ----- Titreringerne. Det foerste, der mangler, er det naeste ----- */
            var s = /[34]$|^(pip2|vand2|elektrode)$/.test(id) ? "e" : "b", u = M.glas(b);
            if (id === "titrer3" && NK.KURVE.spildt(b)) return H.toem(b, u, L.spildt);
            if (/^titrer/.test(id) && u && u !== g.affald && slags(u) === s && M.titrant(u) >= 0.03) return H.under(b, u) || { hane: true };
            if ((x = H.buret(b, M.krav(s === "b" ? "b1" : /4$/.test(id) ? "e2" : "e1")))) return x;
            var c = M.kolber(b).filter(function (y) { return slags(y) === s && M.titrant(y) < 0.03; })[0];
            if (!c) {
                x = H.kolbe(b, s === "e" ? 1 : 0);
                if (x.plan) return x.plan;
                o = { glas: x.kolbe.titel };
                if (s === "b") return M.benz(g.baad) > 400 ? H.par(g.baad, x.kolbe, { tekst: P.haeld, led: H.tekst(L.portion, o) }) : null;
                return F ? H.pipette(b, g.pipette25, k, x.kolbe) : H.pipette(b, g.pipette2, g.eddike, x.kolbe, L.pip2);
            }
            o = { glas: c.titel };
            if (s === "b") {
                /* Resten i vejebaaden skylles med ned */
                if (V(g.baad) > 0.05) return H.par(g.baad, c, { tekst: P.skyl, led: H.tekst(L.skylNed, o) });
                if (M.benz(g.baad) >= 12 || V(c) < 1) return H.par(g.ethanol, g.baad, { tekst: P.sproejt, navn: g.ethanol.titel, led: L.skylBaad });
                if (V(c) < 31) return H.opmaal(b, g.ethanol, "EtOH", T.stof.ethanol, 40, c);
                if ((x = H.under(b, c))) return x;
                if (M.uoploest(c) >= 4) return { vent: { gg: c, tekst: P.vent }, tekst: L.oploes };
            } else if (!F && V(c) < 16) return H.par(g.vand, c, { mL: 25, tekst: T.vand, led: H.tekst(L.vand, o) });
            if (M.indikator(c) < 3.6) return H.par(g.phph, c, { tekst: T.phph, led: H.tekst(L.phph, o) });
            if ((x = H.under(b, c))) return x;
            if (id === "elektrode") return H.par(ph, c, { tekst: P.ned, navn: P.phmeter });
            return { hane: true, hanetekst: /^titrer/.test(id) ? T.haneTitrer : null };
        }
    };
    /* µmol af et stof i et glas; sikker.js spoerger som i oevelse 2-4 */
    M.n = function (gg, stof) { return gg && gg.indhold ? B.samlet(gg).n[stof] || 0 : 0; };
}());
