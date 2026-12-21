/* =====================================================================
   sprites.js - indlaeser og tegner fotoene fra mappen foto/ og de to
   molekyler fra sprites/ (19. dec. 2026; foer var alt flade SVG-figurer).
   Billederne hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://).
   Nogle fotos er ark med flere figurer (ARK og UDSNIT). Prompter,
   originaler og vaerktoej (lav_intro.py, ret_ligevaegt_intro.py):
   ~/NK_Undervisning/animationsforslag/loeft-19-dec/.
   Hvis en fil mangler, tegnes en simpel reservefigur i stedet, saa
   animationen aldrig gaar i staa.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};
    var antalIalt = 0;
    var antalKlar = 0;

    var MAPPE = "foto/";
    var UDGAVE = "?v=19dec";

    /* Navn -> fil */
    var FILER = {
        luft:      "luft.webp",        /* Lillebaelt set fra oven */
        broNy:     "bro_ny.webp",
        broGl:     "bro_gl.webp",
        lastbil:   "lastbil.webp",
        ur:        "stationsur.webp",
        fjeld:     "fjeld.webp",
        torv:      "torv.webp",
        bod:       "bod.webp",
        hoejbed:   "hoejbed.webp",
        tavle:     "tavle.webp",
        cylinder:  "cylinder.webp",
        stempel:   "stempel.webp",
        stang:     "stang.webp",
        termometer: "../../faelles/foto/kammer/termometer.webp",
        n2o4:      "../sprites/molekyle_n2o4.svg",
        no2:       "../sprites/molekyle_no2.svg"
    };

    /* Ark med flere figurer: navn -> [fil, kolonner, raekker] */
    var ARK = {
        biler:  ["biler.webp", 5, 1],
        ren:    ["ren.webp", 3, 2],
        lav:    ["lav.webp", 3, 1],
        groent: ["groent.webp", 3, 1],
        kunder: ["kunder.webp", 4, 3]
    };
    /* Figur -> [ark, nummer paa arket]. ren1/ren2 gaar, ren3 staar, ren4
       graesser; a og b er de to gangstillinger. */
    var UDSNIT = {
        bilBlaa: ["biler", 0], bilOrange: ["biler", 1], bilRoed: ["biler", 2], bilHvid: ["biler", 3], bilGroen: ["biler", 4],
        ren1a: ["ren", 0], ren1b: ["ren", 1], ren2a: ["ren", 2], ren2b: ["ren", 3], ren3: ["ren", 4], ren4: ["ren", 5],
        lav1: ["lav", 0], lav2: ["lav", 1], lav3: ["lav", 2],
        tomat: ["groent", 0], aert: ["groent", 1], jordbaer: ["groent", 2]
    };
    for (var nr = 0; nr < 12; nr++) UDSNIT["kunde" + (Math.floor(nr / 2) + 1) + (nr % 2 ? "b" : "a")] = ["kunder", nr];

    function klip(navn) {
        var u = UDSNIT[navn], a = ARK[u[0]], p = lager[u[0]];
        if (!p || !p.klar) return null;
        var b = p.img.naturalWidth / a[1], h = p.img.naturalHeight / a[2];
        return { img: p.img, klar: true, forhold: h / b, x: (u[1] % a[1]) * b, y: Math.floor(u[1] / a[1]) * h, b: b, h: h };
    }
    function hent(navn) {
        if (!lager[navn] && UDSNIT[navn]) {
            var k = klip(navn);
            if (k) lager[navn] = k;
        }
        return lager[navn];
    }

    function indlaes(navn, fil) {
        var post = { img: new Image(), klar: false, fejlet: false, forhold: 1 };
        lager[navn] = post;
        antalIalt++;
        post.img.addEventListener("load", function () {
            post.klar = true;
            post.forhold = post.img.naturalHeight / (post.img.naturalWidth || 1);
            antalKlar++;
        });
        post.img.addEventListener("error", function () {
            post.fejlet = true;
            antalKlar++;
            if (window.console) console.warn("sb2.0: kunne ikke indlaese " + MAPPE + fil);
        });
        post.img.src = MAPPE + fil + UDGAVE;
    }

    function mal(ctx, p, x, y, b, h) {
        if (p.b) ctx.drawImage(p.img, p.x, p.y, p.b, p.h, x, y, b, h);
        else ctx.drawImage(p.img, x, y, b, h);
    }

    /* En bloed skygge paa jorden: en flad ellipse, gemt som et lille billede */
    var plet = null;
    function skyggeplet() {
        if (plet) return plet;
        plet = document.createElement("canvas");
        plet.width = plet.height = 64;
        var c = plet.getContext("2d"), g = c.createRadialGradient(32, 32, 4, 32, 32, 32);
        g.addColorStop(0, "rgba(0, 0, 0, 1)");
        g.addColorStop(0.5, "rgba(0, 0, 0, 0.55)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 64);
        return plet;
    }

    NK.Sprites = {
        /* Skyggen under en figur med foedderne i (x, y): b bred, h hoej */
        skygge: function (ctx, x, y, b, h, alfa) {
            ctx.save();
            ctx.globalAlpha = alfa;
            ctx.drawImage(skyggeplet(), x - b / 2, y - h / 2, b, h);
            ctx.restore();
        },

        /* Startes en gang ved sideindlaesning. */
        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn)) {
                    indlaes(navn, FILER[navn]);
                }
            }
            for (navn in ARK) indlaes(navn, ARK[navn][0]);
        },

        klar: function (navn) {
            var p = hent(navn);
            return !!(p && p.klar);
        },

        /* Selve billedet, naar det er hentet (ellers null) */
        bil: function (navn) {
            var p = lager[navn];
            return p && p.klar ? p.img : null;
        },
        /* Hvor mange billeder der er hentet; bruges som noegle til faste lag */
        antal: function () { return antalKlar; },

        /* Andel indlaest, 0-1. Bruges til den lille indlaesningstekst. */
        andel: function () {
            return antalIalt === 0 ? 1 : antalKlar / antalIalt;
        },

        /* Hoejden et sprite faar, hvis det tegnes med den givne bredde. */
        hoejde: function (navn, bredde) {
            var p = hent(navn);
            return bredde * (p && p.klar ? p.forhold : 1);
        },

        /* Tegner et sprite centreret i (x, y).
           bredde:  oensket bredde i CSS-pixels (hoejden foelger med)
           vinkel:  radianer, 0 = som filen er tegnet
           alfa:    0-1, valgfri
           reserve: farve til en simpel figur, hvis filen mangler */
        tegn: function (ctx, navn, x, y, bredde, vinkel, alfa, reserve) {
            var p = hent(navn);
            if (!p || !p.klar) {
                if (reserve) {
                    ctx.save();
                    if (alfa !== undefined && alfa !== null) ctx.globalAlpha = alfa;
                    ctx.fillStyle = reserve;
                    ctx.beginPath();
                    ctx.arc(x, y, bredde * 0.32, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
                return false;
            }
            var h = bredde * p.forhold;
            ctx.save();
            if (alfa !== undefined && alfa !== null) ctx.globalAlpha = alfa;
            if (vinkel) {
                ctx.translate(x, y);
                ctx.rotate(vinkel);
                mal(ctx, p, -bredde / 2, -h / 2, bredde, h);
            } else {
                mal(ctx, p, x - bredde / 2, y - h / 2, bredde, h);
            }
            ctx.restore();
            return true;
        },

        /* Som tegn(), men (x, y) er FODEN af figuren - praktisk til
           traeer, rensdyr, kunder og andet, der staar paa jorden. */
        tegnStaaende: function (ctx, navn, x, gulvY, bredde, alfa, reserve) {
            var h = NK.Sprites.hoejde(navn, bredde);
            return NK.Sprites.tegn(ctx, navn, x, gulvY - h / 2, bredde, 0, alfa, reserve);
        }
    };
}());
