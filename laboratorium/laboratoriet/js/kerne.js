/* =====================================================================
   kerne.js - faelles hjaelpefunktioner for laboratoriets forsoeg

   Alt bor i det globale objekt NK. Ingen moduler og ingen fetch:
   mappen skal ogsaa virke, naar index.html aabnes direkte fra
   harddisken (file://).

   Filen er foreningen af de kerner, forsoegene havde hver for sig.
   Alt herfra maa bruges i ethvert forsoeg; ingen funktion maa faa
   aendret betydning, uden at alle forsoeg er tjekket.
   ===================================================================== */
var NK = window.NK || {};
window.NK = NK;

(function () {
    "use strict";

    NK.el = function (id) {
        return document.getElementById(id);
    };

    NK.klamp = function (v, lav, hoej) {
        return v < lav ? lav : (v > hoej ? hoej : v);
    };

    NK.lerp = function (a, b, t) {
        return a + (b - a) * t;
    };

    /* S-kurve paa tallet 0-1: glidende start og stop. */
    NK.blod = function (t) {
        t = NK.klamp(t, 0, 1);
        return t * t * (3 - 2 * t);
    };

    /* ----- Planerne i billedet (M8) --------------------------------------
       Billedet har dybde, og dybden har faa, faste trin. Hvert trin er et
       PLAN med ÉT tal: hvor stort noget i det plan tegnes i forhold til
       forgrunden. Tallet staar her og ikke hos den enkelte figur, fordi to
       stoerrelser i samme plan altid fanger hjernen - en mand bag bordet,
       der er lidt mindre end en anden mand bag bordet, laeses som en fejl
       og ikke som dybde.

         forgrund   bordpladen og alt, der staar paa den. Her gaelder
                    NK.Udstyr.SKALA, og det maalte glasudstyr har
                    indbyrdes trovaerdige maal (M7)
         bagBord    gulvet bag bordet, hvor personerne staar og taler.
                    Bordets forkant daekker underkroppen, og DET er
                    dybdemaerket, der goer en mindre mand trovaerdig
         vaeg       bagvaeggen: hylderne, plakaten og lugens hul. Det,
                    der raekkes gennem lugen, kommer ud herinde fra
         ovenfra    bordpladen SET OVENFRA (K10, sc2.5): man staar lige
                    over den og kigger ned paa draaber paa en folie, saa
                    alt er naermere end forgrunden. Et bord med
                    BORD_VALG.plan = "ovenfra" tegner HELE sit udstyr i
                    det plans faktor (bord.tilfoej), saa ingen post skal
                    have sit eget tal - det er ét plan, og det har ét
                    tal. 1,4 giver en draabeflaske paa 15 cm og et A4-ark
                    paa 445 x 315, som den gamle sc2.5's

       En afvigelse fra planets tal skal vaere motiveret af et synligt
       dybdemaerke; ellers er en lille mand bare en fejl. En post i en
       opstilling, der alligevel gaar sin egen vej, skal sige hvorfor i
       `skalaFordi` - _geometri.html kraever det, ligesom en type uden for
       skala skal sige hvorfor i FRI_FORDI.

       Det, der KRYDSER et plan, skal skalere undervejs, ellers springer
       det i stoerrelse. Kemichael glider mellem forgrunden og bagBord,
       naar han gaar om for enden af bordet (L.plan i kemichael.js), og et
       glas, der raekkes gennem lugen, glider mellem vaeg og forgrund
       (NK.Rum.lugeVej). Det er den samme interpolation: NK.planSkala. */
    NK.PLAN = { forgrund: 1, bagBord: 0.82, vaeg: 0.7, ovenfra: 1.4 };

    /* Skalaen et sted paa vejen: t = 0 er forgrunden, t = 1 er planet. */
    NK.planSkala = function (plan, t) {
        var s = NK.PLAN[plan];
        return NK.lerp(1, s === undefined ? 1 : s, NK.klamp(t, 0, 1));
    };

    /* Blod bevaegelse mod et maal, uafhaengigt af billedraten. */
    NK.mod = function (nu, maal, hastighed, dt) {
        return nu + (maal - nu) * (1 - Math.exp(-hastighed * dt));
    };

    NK.r = function (a, b) {
        return a + Math.random() * (b - a);
    };

    NK.tilfaeldig = function (liste) {
        return liste[Math.floor(Math.random() * liste.length)];
    };

    NK.bland = function (liste) {
        var a = liste.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    };

    /* Tilfaeldige tal, der altid er de samme for den samme kerne, saa
       fx bundfaldet i et felt ikke flimrer fra billede til billede. */
    NK.froe = function (kerne) {
        var s = (kerne * 9301 + 49297) % 233280;
        return function () {
            s = (s * 9301 + 49297) % 233280;
            return s / 233280;
        };
    };

    NK.gcd = function (a, b) {
        a = Math.abs(a); b = Math.abs(b);
        while (b) { var t = a % b; a = b; b = t; }
        return a;
    };

    /* ----- Kemisk notation ------------------------------------------- */
    var HAEVET = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "−": "⁻" };
    var SAENKET = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };

    NK.haevet = function (s) {
        return String(s).split("").map(function (c) { return HAEVET[c] || c; }).join("");
    };

    NK.saenket = function (s) {
        return String(s).split("").map(function (c) { return SAENKET[c] || c; }).join("");
    };

    /* Ladningen, som den staar i bogen: 0, +, 2−.
       En ion med ladning 1 hedder ikke "1+", men bare "+". */
    NK.ladningstekst = function (q) {
        if (q === 0) return "0";
        var stoerrelse = Math.abs(q);
        return (stoerrelse === 1 ? "" : stoerrelse) + (q > 0 ? "+" : "−");
    };

    /* Samme, men haevet til brug efter et symbol: Ag⁺, Cu²⁺ */
    NK.ladningHaevet = function (q) {
        if (q === 0) return "";
        var stoerrelse = Math.abs(q);
        return (stoerrelse === 1 ? "" : NK.haevet(stoerrelse)) + (q > 0 ? "⁺" : "⁻");
    };

    /* Samlet ladning med fortegn foran: +3, −2, 0 */
    NK.fortegn = function (q) {
        if (q === 0) return "0";
        return (q > 0 ? "+" : "−") + Math.abs(q);
    };

    /* ----- Tekst-opdatering med cache -------------------------------- */
    var tekstCache = {};
    NK.saetTekst = function (id, tekst) {
        if (tekstCache[id] === tekst) return;
        var e = NK.el(id);
        if (!e) return;
        e.textContent = tekst;
        tekstCache[id] = tekst;
    };

    /* ----- Farver ------------------------------------------------------ */
    NK.blandFarve = function (a, b, t) {
        t = NK.klamp(t, 0, 1);
        return {
            r: NK.lerp(a.r, b.r, t),
            g: NK.lerp(a.g, b.g, t),
            b: NK.lerp(a.b, b.b, t),
            a: NK.lerp(a.a === undefined ? 1 : a.a, b.a === undefined ? 1 : b.a, t)
        };
    };

    /* Farve som { r, g, b, a } til CSS-streng */
    NK.css = function (f, alfa) {
        var a = (f.a === undefined ? 1 : f.a) * (alfa === undefined ? 1 : alfa);
        return "rgba(" + Math.round(f.r) + ", " + Math.round(f.g) + ", " + Math.round(f.b) + ", " + a.toFixed(3) + ")";
    };

    /* Farve som [r, g, b] til CSS-streng */
    NK.rgba = function (rgb, a) {
        return "rgba(" + Math.round(rgb[0]) + ", " + Math.round(rgb[1]) + ", " + Math.round(rgb[2]) + ", " + a + ")";
    };

    /* ----- Positurer ------------------------------------------------------
       En positur er { x, y, v }: hvor ankerpunktet staar paa tegnebordet,
       og hvor meget genstanden er drejet om det. */
    NK.tilVerden = function (p, anker, lx, ly) {
        var c = Math.cos(p.v), s = Math.sin(p.v);
        var dx = lx - anker.x, dy = ly - anker.y;
        return { x: p.x + dx * c - dy * s, y: p.y + dx * s + dy * c };
    };

    NK.tilLokal = function (p, anker, wx, wy) {
        var c = Math.cos(-p.v), s = Math.sin(-p.v);
        var dx = wx - p.x, dy = wy - p.y;
        return { x: dx * c - dy * s + anker.x, y: dx * s + dy * c + anker.y };
    };

    /* ----- Polygoner og vaeskeniveau ---------------------------------- */
    NK.polyAreal = function (pts) {
        var a = 0;
        for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            a += (pts[j].x + pts[i].x) * (pts[j].y - pts[i].y);
        }
        return Math.abs(a / 2);
    };

    /* Den del af polygonen, der ligger under linjen y (stoerre y). */
    NK.klipUnder = function (pts, y) {
        var ud = [];
        for (var i = 0; i < pts.length; i++) {
            var a = pts[i], b = pts[(i + 1) % pts.length];
            var aInde = a.y >= y, bInde = b.y >= y;
            if (aInde) ud.push(a);
            if (aInde !== bInde) {
                var t = (y - a.y) / (b.y - a.y);
                ud.push({ x: a.x + (b.x - a.x) * t, y: y });
            }
        }
        return ud;
    };

    /* Vandret vaeskeoverflade: den hoejde paa tegnebordet, hvor netop
       arealet 'areal' af beholderens inderside ligger under overfladen.
       Virker for enhver haeldning, saa vaesken altid lægger sig vandret. */
    NK.vaeskeNiveau = function (verdenPts, areal) {
        var lav = Infinity, hoej = -Infinity;
        for (var i = 0; i < verdenPts.length; i++) {
            lav = Math.min(lav, verdenPts[i].y);
            hoej = Math.max(hoej, verdenPts[i].y);
        }
        if (areal <= 0) return hoej;
        var a = lav, b = hoej;
        for (var n = 0; n < 18; n++) {
            var m = (a + b) / 2;
            if (NK.polyAreal(NK.klipUnder(verdenPts, m)) > areal) a = m; else b = m;
        }
        return (a + b) / 2;
    };

    /* ----- Laerred: canvas med korrekt skarphed paa alle skaerme ------ */
    NK.Laerred = function (canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.b = 1;
        this.h = 1;
        this._dpr = 0;
    };

    NK.Laerred.prototype.tilpas = function () {
        var r = this.canvas.getBoundingClientRect();
        var dpr = window.devicePixelRatio || 1;
        var b = Math.max(1, Math.round(r.width));
        var h = Math.max(1, Math.round(r.height));
        if (b === this.b && h === this.h && dpr === this._dpr) return false;
        this.b = b;
        this.h = h;
        this._dpr = dpr;
        this.canvas.width = Math.round(b * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return true;
    };

    /* Glemmer stoerrelsen, saa naeste tilpas() saetter laerredet op paa ny.
       Det nulstiller ogsaa alt, hvad der er gemt med save() og clip(). */
    NK.Laerred.prototype.nulstil = function () {
        this._dpr = 0;
    };

    /* Begynd en ramme fra bunden. En tegnefunktion, der kaster midt i en
       save(), efterlader gemmestakken i ubalance, og saa tegner den
       naeste ramme oven i den forrige transform - alt glider og vokser,
       mens musen stadig regner rigtigt, saa billedet og det, man kan
       ramme, ikke laengere er det samme. Én linje her, og en daarlig
       ramme kan ikke smitte af paa den naeste. */
    NK.Laerred.prototype.friskTransform = function () {
        var dpr = this._dpr || window.devicePixelRatio || 1;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /* Ligger punktet inde i polygonen? (stráleskydning) */
    NK.iPoly = function (pts, x, y) {
        var inde = false, n = pts.length, i, j;
        for (i = 0, j = n - 1; i < n; j = i++) {
            var a = pts[i], b = pts[j];
            if ((a.y > y) !== (b.y > y) &&
                x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inde = !inde;
        }
        return inde;
    };

    /* Korteste afstand fra punktet til polygonens kant */
    NK.afstandTilPoly = function (pts, x, y) {
        var bedst = Infinity, n = pts.length, i, j;
        for (i = 0, j = n - 1; i < n; j = i++) {
            var a = pts[i], b = pts[j];
            var dx = b.x - a.x, dy = b.y - a.y;
            var l2 = dx * dx + dy * dy;
            var t = l2 > 0 ? ((x - a.x) * dx + (y - a.y) * dy) / l2 : 0;
            t = t < 0 ? 0 : (t > 1 ? 1 : t);
            var px = a.x + t * dx - x, py = a.y + t * dy - y;
            var d = Math.sqrt(px * px + py * py);
            if (d < bedst) bedst = d;
        }
        return bedst;
    };

    /* Polygonen skubbet m ud ad alle kanter. Hvert punkt flyttes langs
       gennemsnittet af sine to kanters normaler (en almindelig
       geringsforskydning), og meget skarpe hjoerner faar et loft, saa de
       ikke skyder ud i det uendelige. Bruges til at tegne en ramme, der
       foelger formen i stedet for et rektangel om den. */
    NK.udvidPoly = function (pts, m) {
        var n = pts.length, i, sum = 0;
        if (n < 3) return pts.slice();
        for (i = 0; i < n; i++) {
            var a0 = pts[i], b0 = pts[(i + 1) % n];
            sum += (b0.x - a0.x) * (b0.y + a0.y);
        }
        /* Skolisseformlen med y nedad: en negativ sum er med uret.
           Normalen skal pege UD, og de to slags polygoner i kataloget er
           tegnet hver sin vej (baegerglasset med uret fra oeverste venstre,
           kolben mod uret ned ad venstre side). */
        var vend = sum > 0 ? -1 : 1;
        function normal(a, b) {
            var dx = b.x - a.x, dy = b.y - a.y;
            var l = Math.sqrt(dx * dx + dy * dy) || 1;
            return { x: (dy / l) * vend, y: (-dx / l) * vend };
        }
        var ud = [];
        for (i = 0; i < n; i++) {
            var f = pts[(i - 1 + n) % n], p = pts[i], e = pts[(i + 1) % n];
            var v1 = normal(f, p), v2 = normal(p, e);
            var d = 1 + (v1.x * v2.x + v1.y * v2.y);
            if (d < 0.4) d = 0.4;
            ud.push({ x: p.x + (v1.x + v2.x) / d * m, y: p.y + (v1.y + v2.y) / d * m });
        }
        return ud;
    };

    /* Inde i polygonen - eller hoejst m uden for den */
    NK.iNaerPoly = function (pts, x, y, m) {
        if (NK.iPoly(pts, x, y)) return true;
        return m > 0 && NK.afstandTilPoly(pts, x, y) <= m;
    };

    /* ----- Tegnehjaelpere -------------------------------------------- */
    NK.rundtRekt = function (ctx, x, y, b, h, r) {
        var m = Math.max(0, Math.min(r, b / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + m, y);
        ctx.lineTo(x + b - m, y);
        ctx.quadraticCurveTo(x + b, y, x + b, y + m);
        ctx.lineTo(x + b, y + h - m);
        ctx.quadraticCurveTo(x + b, y + h, x + b - m, y + h);
        ctx.lineTo(x + m, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - m);
        ctx.lineTo(x, y + m);
        ctx.quadraticCurveTo(x, y, x + m, y);
        ctx.closePath();
    };

    NK.polySti = function (ctx, pts) {
        ctx.beginPath();
        for (var i = 0; i < pts.length; i++) {
            if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
            else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
    };

    /* Tekst, evt. med moerk kant, saa den kan laeses paa enhver baggrund.
       Skriften vaelges med opt.font eller med opt.str (px) og opt.vaegt.
       opt.maks: teksten skrumper, til den kan vaere i den bredde. */
    NK.tekst = function (ctx, tekst, x, y, opt) {
        opt = opt || {};
        ctx.save();
        if (opt.font) {
            ctx.font = opt.font;
        } else {
            var str = opt.str || 13;
            var vaegt = opt.vaegt || 600;
            ctx.font = vaegt + " " + str + "px 'Segoe UI', sans-serif";
            if (opt.maks) {
                while (str > 7 && ctx.measureText(tekst).width > opt.maks) {
                    str -= 0.5;
                    ctx.font = vaegt + " " + str + "px 'Segoe UI', sans-serif";
                }
            }
        }
        ctx.textAlign = opt.justering || "left";
        ctx.textBaseline = opt.linje || "alphabetic";
        if (opt.kant) {
            ctx.lineWidth = opt.kantBredde || 3.5;
            ctx.strokeStyle = opt.kantFarve || "rgba(10, 10, 16, 0.85)";
            ctx.lineJoin = "round";
            ctx.strokeText(tekst, x, y);
        }
        ctx.fillStyle = opt.farve || "#ffffff";
        ctx.fillText(tekst, x, y);
        ctx.restore();
    };

    /* Et blødt lysskaer. */
    NK.skaer = function (ctx, x, y, r, farve, styrke) {
        if (r <= 0) return;
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, farve);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.save();
        ctx.globalAlpha = styrke === undefined ? 1 : styrke;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    NK.kugle = function (ctx, x, y, r, lys, moerk) {
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        g.addColorStop(0, lys);
        g.addColorStop(1, moerk);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    };

    /* ----- I laboratoriepanelet (../../index.html) ------------------------
       Panelet aabner forsoeget med ?panel. Saa giver toplinjen plads til
       panelets knap i hjoernet (.samling-fuld i grund.css), og panelet faar
       at vide, om forsoeget er begyndt og gennemfoert. Kun de to ting
       sendes, og kun naar de aendrer sig. Uden ?panel sker der intet. */
    if (window.parent !== window && /[?&]panel(&|=|$)/.test(window.location.search)) {
        document.documentElement.classList.add("samling-fuld");
        var meldt = "";
        window.setInterval(function () {
            var f = NK.Forloeb && NK.Forloeb.nu;
            if (!f || !f.trin.length) return;
            var m = { nk: "forloeb", antal: f.trin.filter(function (t) { return f.gjort[t.id]; }).length ? 1 : 0, faerdig: f.alleGjort() };
            if (JSON.stringify(m) === meldt) return;
            meldt = JSON.stringify(m);
            window.parent.postMessage(m, "*");
        }, 500);
    }
}());
