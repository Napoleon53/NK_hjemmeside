/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Mangler en fil, tegner
   model3d.js en simpel reservefigur, saa animationen aldrig gaar i staa.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    /* Navn: fil og stoerrelse i tegneenheder (viewBox). */
    var FILER = {
        /* Atomkuglerne: fane 1 og 2 */
        atom_H:          { fil: "atom_h.svg", b: 128, h: 128 },
        atom_Li:         { fil: "atom_li.svg", b: 128, h: 128 },
        atom_C:          { fil: "atom_c.svg", b: 128, h: 128 },
        atom_N:          { fil: "atom_n.svg", b: 128, h: 128 },
        atom_O:          { fil: "atom_o.svg", b: 128, h: 128 },
        atom_F:          { fil: "atom_f.svg", b: 128, h: 128 },
        atom_Na:         { fil: "atom_na.svg", b: 128, h: 128 },
        atom_Cl:         { fil: "atom_cl.svg", b: 128, h: 128 },
        atom_K:          { fil: "atom_k.svg", b: 128, h: 128 },
        elektronpar:     { fil: "elektronpar.svg", b: 64, h: 110 },

        /* Fane 3: vandstraaleforsoeget */
        haner:           { fil: "haner.svg", b: 520, h: 480 },
        vask:            { fil: "vask.svg", b: 440, h: 84 },
        plastikstav:     { fil: "plastikstav.svg", b: 200, h: 14 },
        glasstav:        { fil: "glasstav.svg", b: 200, h: 14 },
        uldklud:         { fil: "uldklud.svg", b: 150, h: 56 }
    };

    /* ----- Fotoudstyret i foto/ (19. dec. 2026) --------------------------------
       Hanerne, grebet, vasken, de to stave og uldkluden paa fane 3. SVG'erne
       bruges, indtil fotoene er hentet. BILMAAL siger, hvordan de laegges i
       SVG'ernes rektangel (prompter, originaler og vaerktoej:
       ~/NK_Undervisning/animationsforslag/loeft-19-dec/):
         vask: fotoet skaeres i tre baand (hoejder ud af 401): bagkanten og det
               indre, forkanten, der ligger i scenens y 466, hvor straalen
               forsvinder, og forsiden ned til bordet.
         stavene: samme laengde og hoejde som SVG'ernes stav.
         uldklud: lidt bredere end rektanglet, med eget forhold, paa bunden.
         haner og greb tegnes af vand_tegning.js (NK.Sprites.foto). */
    var BILMAAL = {
        haner: {}, greb: {},
        vask: { baand: [[0, 66, -10.6, 10], [66, 99, 10, 20.3], [99, 401, 20.3, 88]] },
        plastikstav: { hoejde: 1 },
        glasstav: { hoejde: 1 },
        uldklud: { bredde: 1.04 }
    };
    var BIL = {};
    function bilKlar(navn) {
        var im = BIL[navn];
        return !!(im && im.complete && im.naturalWidth > 0);
    }
    function tegnBil(ctx, navn, x, y, b, h) {
        var im = BIL[navn], M = BILMAAL[navn], f = FILER[navn];
        var iw = im.naturalWidth, ih = im.naturalHeight;
        if (M.baand) {
            var k = h / f.h;
            M.baand.forEach(function (bd) {
                var sy = bd[0] * ih / 401, sh = (bd[1] - bd[0]) * ih / 401;
                ctx.drawImage(im, 0, sy, iw, sh, x, y + bd[2] * k, b, (bd[3] - bd[2]) * k);
            });
        } else if (M.hoejde) {
            ctx.drawImage(im, x, y + h * (1 - M.hoejde) / 2, b, h * M.hoejde);
        } else {
            var bb = b * M.bredde, hh = bb * ih / iw;
            ctx.drawImage(im, x - (bb - b) / 2, y + h - hh, bb, hh);
        }
    }

    /* Ankerpunkter i spritets egne enheder. */
    NK.ANKER = {
        elektronpar: { x: 32, y: 108, top: 3 }    /* spids ved atomet, top af wolken */
    };

    /* Indlaesningen startes fra app.js. */
    function indlaes(navn, f) {
        var sti = MAPPE + f.fil;
        var post = { img: new Image(), klar: false, fejlet: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            post.fejlet = true;
            if (window.console) console.warn("sc3.3: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,

        /* Et foto, eller null, til det er hentet */
        foto: function (navn) { return bilKlar(navn) ? BIL[navn] : null; },

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn)) indlaes(navn, FILER[navn]);
            }
            Object.keys(BILMAAL).forEach(function (n) {
                if (BIL[n]) return;
                BIL[n] = new Image();
                BIL[n].src = "foto/" + n + ".webp?v=19dec";
            });
        },

        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        alleKlar: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !(lager[navn] && (lager[navn].klar || lager[navn].fejlet))) return false;
            }
            return true;
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Kunne
           filen ikke hentes, tegnes en graa firkant, saa scenen ikke gaar
           i staa. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn];
            var f = FILER[navn];
            if (!f) return false;
            b = b === undefined ? f.b : b;
            h = h === undefined ? f.h : h;
            if (bilKlar(navn)) {
                tegnBil(ctx, navn, x, y, b, h);
                return true;
            }
            if (p && p.klar) {
                ctx.drawImage(p.img, x, y, b, h);
                return true;
            }
            if (!p || !p.fejlet) return false;
            ctx.save();
            ctx.fillStyle = "rgba(160, 170, 185, 0.35)";
            ctx.fillRect(x, y, b, h);
            ctx.restore();
            return false;
        },

        /* Billedet, hvis det er indlaest, ellers null. */
        billede: function (navn) {
            var p = lager[navn];
            return p && p.klar ? p.img : null;
        },

        sti: function (navn) {
            return (FILER[navn].mappe || MAPPE) + FILER[navn].fil;
        }
    };
}());
