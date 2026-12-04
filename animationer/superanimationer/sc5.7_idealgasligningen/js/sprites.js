/* =====================================================================
   sprites.js - indlaeser SVG-sprites fra mappen sprites/

   Sprites hentes med <img>, ikke med fetch, saa de ogsaa virker, naar
   siden aabnes direkte fra harddisken (file://). Er en fil ikke klar
   endnu, springes den bare over i det billede.

   MAAL er de koordinater, der staar i kommentaren oeverst i hver
   SVG-fil. Aendres en fil, skal tallene her foelge med. _sprites.html
   viser dem alle alene.
   Cylinderen, stemplet og partiklerne tegnes i js/tegning.js, fordi de
   skifter stoerrelse med gassen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var lager = {};

    var MAPPE = "sprites/";

    var MAAL = {
        /* Et lod paa 1 bar: kroppen fra y 6 til bunden */
        lod: { b: 80, h: 28, krop: 6 },
        /* Manometeret: skivens midte og radius, stilken nederst */
        manometer: { b: 120, h: 150, cx: 60, cy: 60, r: 46, stilkX: 60, bund: 150 },
        /* Gasflasken: haandhjulet, dysen og feltet til etiketten */
        gasflaske: { b: 70, h: 200, hjulX: 35, hjulY: 5, dyseX: 68, dyseY: 18,
                     etiketV: 9, etiketH: 61, etiketTop: 92, etiketBund: 150 },
        /* Varmepladen: pladen foroven, displayet og de to knapper */
        varmeplade: { b: 260, h: 60, pladeV: 10, pladeH: 250, pladeTop: 1,
                      dispV: 80, dispH: 180, dispTop: 18, dispBund: 46,
                      koelX: 40, varmX: 220, knapY: 32, knapR: 12 }
    };

    /* ----- ChatGPT-figurerne (figurrunde 4. dec. 2026) --------------------------
       Billederne i bil/ er tegnet af ChatGPT (prompter, originaler og proces.py:
       ~/NK_Undervisning/animationsforslag/gas-figurer/). manometer, varmeplade,
       gasflaske og lod er foldet ind i samme kasse som SVG-filen med samme navn, saa
       tallene i MAAL passer til begge; er billedet hentet, tegner tegn() det i stedet
       for SVG-filen. tekst: det, SVG-filen havde skrevet paa (loddets "1 bar"), og
       som billedet ikke har. glas (cylinderens glas) og stempel (skiven, stangen og
       haandtaget) har ingen SVG-fil: de strækkes af tegnGlas() og tegnStempel(), og
       tallene er spritets pixel (de samme filer som i sb2.6). Er et billede ikke
       hentet, tegnes SVG-filen eller den gamle tegning som hidtil. */
    var BIL = {
        manometer: {},
        varmeplade: {},
        /* udtaget (dyseX, dyseY) og den tomme etiket i billedet */
        gasflaske: { dyseX: 64.2, dyseY: 22.8, etiketV: 9.6, etiketH: 60.4, etiketTop: 91, etiketBund: 147.4 },
        lod: { tekst: { t: "1 bar", x: 40, y: 18.2, px: 11, farve: "#e9edf2" } },
        /* Glasset: ydervaeggene ydV/ydH, inderkanterne indV/indH, felternes graenser
           kolV/kolH (genskinnene er med i hjoernefelterne), randens top, baandene
           (randen til baandT, bunden fra baandB), indersidens bund og bunden */
        glas: { W: 495, H: 812, ydV: 21, indV: 40.5, kolV: 96, kolH: 418.5, indH: 454.5, ydH: 473.2,
                top: 7.5, baandT: 40.5, baandB: 753, indBund: 765, bund: 800.2 },
        /* Stemplet: haandtaget (hV-hH, hT-hB), stangen (sV-sH), skiven (dV-dH, dT-dB)
           og skivens ender (til kapV og fra kapH), som ikke strækkes */
        stempel: { W: 235, H: 376, hV: 35.5, hH: 201.5, hT: 3, hB: 26.5, sV: 107, sH: 128,
                   dV: 3, dH: 231.5, dT: 305.5, dB: 373.5, kapV: 26, kapH: 208.5 }
    };
    var bilLager = {};

    function bilKlar(navn) {
        var im = bilLager[navn];
        return !!(im && im.complete && im.naturalWidth > 0);
    }

    var FILER = {};
    Object.keys(MAAL).forEach(function (navn) {
        FILER[navn] = { fil: navn + ".svg", b: MAAL[navn].b, h: MAAL[navn].h };
    });

    /* Har en post sin egen mappe, hentes filen derfra. */
    function indlaes(navn, f) {
        var sti = (f.mappe || MAPPE) + f.fil;
        var post = { img: new Image(), klar: false };
        lager[navn] = post;
        post.img.addEventListener("load", function () { post.klar = true; });
        post.img.addEventListener("error", function () {
            if (window.console) console.warn("sc5.6: kunne ikke indlaese " + sti);
        });
        post.img.src = sti;
    }

    NK.Sprites = {
        FILER: FILER,
        MAAL: MAAL,

        BIL: BIL,

        start: function () {
            for (var navn in FILER) {
                if (Object.prototype.hasOwnProperty.call(FILER, navn) && !lager[navn]) indlaes(navn, FILER[navn]);
            }
            Object.keys(BIL).forEach(function (n) {
                if (bilLager[n]) return;
                bilLager[n] = new Image();
                bilLager[n].src = "bil/" + n + ".webp";
            });
        },

        /* ChatGPT-billedet, naar det er hentet, ellers null */
        bil: function (navn) {
            return bilKlar(navn) ? bilLager[navn] : null;
        },

        /* Glasset i ni felter: hjoernerne (randens ender og bundens hjoerner) i fast
           skala f, vaeggene strakt lodret og randen og bunden strakt vandret. Glassets
           inderkanter lander i xIndV og xIndH, randens top i yTop og indersidens bund i
           yIndBund. f: skalaen for hjoernerne (standard: bredden passer), fb: bundens
           lodrette skala (standard f). Giver false, hvis billedet ikke er hentet. */
        tegnGlas: function (ctx, xIndV, xIndH, yTop, yIndBund, f, fb) {
            var im = this.bil("glas"), A = BIL.glas;
            if (!im) return false;
            if (!f) f = (xIndH - xIndV) / (A.indH - A.indV);
            if (!fb) fb = f;
            var xs = [0, A.kolV, A.kolH, A.W], ys = [0, A.baandT, A.baandB, A.H];
            var x0 = xIndV - A.indV * f, x1 = x0 + A.kolV * f;
            var x3 = xIndH + (A.W - A.indH) * f, x2 = x3 - (A.W - A.kolH) * f;
            if (x2 < x1) { x1 = x2 = (x1 + x2) / 2; }
            var y0 = yTop - A.top * f, y1 = y0 + A.baandT * f;
            var y3 = yIndBund + (A.H - A.indBund) * fb, y2 = y3 - (A.H - A.baandB) * fb;
            if (y2 < y1) { y1 = y2 = (y1 + y2) / 2; }
            var xd = [x0, x1, x2, x3], yd = [y0, y1, y2, y3];
            for (var i = 0; i < 3; i++) {
                for (var j = 0; j < 3; j++) {
                    if (xd[i + 1] - xd[i] < 0.5 || yd[j + 1] - yd[j] < 0.5) continue;
                    ctx.drawImage(im, xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j],
                                  xd[i], yd[j], xd[i + 1] - xd[i] + 0.4, yd[j + 1] - yd[j] + 0.4);
                }
            }
            return true;
        },

        /* Stemplets skive i (x, y, b, h): enderne i skivens egen skala, midten strakt.
           stang: { b, h } tegner stangen (b bred, h hoej) og haandtaget { hb, hh } oven paa
           skiven. Giver false, hvis billedet ikke er hentet. */
        tegnStempel: function (ctx, x, y, b, h, stang) {
            var im = this.bil("stempel"), A = BIL.stempel;
            if (!im) return false;
            var k = h / (A.dB - A.dT);
            var kv = (A.kapV - A.dV) * k, kh = (A.dH - A.kapH) * k;
            if (kv + kh > b * 0.6) { kv = kh = b * 0.3; }
            if (stang) {
                var cx = x + b / 2, sb = stang.b, top = y - stang.h;
                ctx.drawImage(im, A.sV, A.hB, A.sH - A.sV, A.dT - A.hB, cx - sb / 2, top, sb, stang.h + 1);
                ctx.drawImage(im, A.hV, A.hT, A.hH - A.hV, A.hB - A.hT, cx - stang.hb / 2, top - stang.hh + 1, stang.hb, stang.hh);
            }
            ctx.drawImage(im, A.dV, A.dT, A.kapV - A.dV, A.dB - A.dT, x, y, kv, h);
            ctx.drawImage(im, A.kapV, A.dT, A.kapH - A.kapV, A.dB - A.dT, x + kv, y, b - kv - kh, h);
            ctx.drawImage(im, A.kapH, A.dT, A.dH - A.kapH, A.dB - A.dT, x + b - kh, y, kh, h);
            return true;
        },


        klar: function (navn) {
            var p = lager[navn];
            return !!(p && p.klar);
        },

        /* Tegner spritet med oeverste venstre hjoerne i (x, y). Uden h
           foelger hoejden af filens eget forhold; uden b bruges filens
           egen stoerrelse. */
        tegn: function (ctx, navn, x, y, b, h) {
            var p = lager[navn], f = FILER[navn];
            if (!p || !p.klar || !f) return false;
            if (b === undefined) b = f.b;
            if (h === undefined) h = b * f.h / f.b;
            if (BIL[navn] && bilKlar(navn)) {
                /* ChatGPT-billedet i SVG'ens kasse, og teksten, SVG'en havde */
                ctx.drawImage(bilLager[navn], x, y, b, h);
                var t = BIL[navn].tekst;
                if (t) {
                    var sx = b / f.b, sy = h / f.h;
                    ctx.save();
                    ctx.fillStyle = t.farve;
                    ctx.font = "700 " + (t.px * sy).toFixed(1) + "px 'Segoe UI', Arial, sans-serif";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(t.t, x + t.x * sx, y + t.y * sy);
                    ctx.restore();
                }
                return true;
            }
            ctx.drawImage(p.img, x, y, b, h);
            return true;
        },

        /* Tegner spritet drejet om ankerpunktet, der staar i positur p. */
        tegnPositur: function (ctx, navn, p, anker, alfa, skala) {
            var f = FILER[navn];
            if (!f) return;
            var k = skala || 1;
            ctx.save();
            if (alfa !== undefined) ctx.globalAlpha *= NK.klamp(alfa, 0, 1);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.v);
            ctx.scale(k, k);
            NK.Sprites.tegn(ctx, navn, -anker.x, -anker.y, f.b, f.h);
            ctx.restore();
        }
    };
}());
