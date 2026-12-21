/* =====================================================================
   fotorum.js - laboratoriet om aftenen som baggrund (19. dec. 2026)

   Tilvalg: Indlaes filen efter animationens kerne.js, saa tegner
   opgavemotoren fotoet i stedet for den ensfarvede vaeg og bordplade.
   Animationer uden motoren kalder NK.Fotorum.tegn selv i deres T.rum.

   tegn(ctx, W, H, bordY, k, forkant)   bordY: linjen, tingene staar paa. Bordets
                               bagkant ligger 34 k over den, saa tingene
                               staar inde paa pladen. Svarer false, til
                               fotoet er hentet (saa tegnes det gamle).
                               forkant (valgfri): bordets forreste kant, naar der skal
                               staa to raekker ting paa et dybt bord (sim.forkant)
   skygge(ctx, x, y, b)        den bloede skygge, hvor en ting staar
   <script ... data-rum="koekken"> giver et koekken i stedet for laboratoriet, og
   data-rum="oppefra" laboratoriebordet set skraat oppefra.
   Fotoet: prompt og original i NK_Undervisning/animationsforslag/loeft-19-dec.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK = window.NK || {};
    var mig = document.currentScript, mappe = (mig && mig.src || "../faelles/fotorum.js").replace(/fotorum\.js.*$/, "foto/");
    /* Fotoets maal, bordets bagkant og hvor moerkt der er foroven */
    var RUM = {
        lab: { fil: "bord_moerk.webp", b: 1536, h: 1024, bag: 731, foran: 896, top: [0.82, 0.5, 0.1], x: 0.42 },
        /* Bordet set skraat oppefra: bordY er her selve bagkanten (ned: 0) */
        oppefra: { fil: "bord_oppefra.webp", b: 1536, h: 1024, bag: 256, ned: 0, top: [0.75, 0.45, 0.1], x: 0.3 },
        koekken: { fil: "koekken_moerk.webp", b: 1536, h: 1024, bag: 852, top: [0.5, 0.2, 0], x: 0.5 }
    };
    var R = RUM[mig && mig.getAttribute("data-rum")] || RUM.lab;
    var im = new Image();
    im.src = mappe + R.fil + "?v=19dec";
    var B = R.b, H0 = R.h, BAG = R.bag;

    NK.Fotorum = {
        klar: function () { return im.complete && im.naturalWidth > 0; },
        tegn: function (ctx, W, H, bordY, k, forkant) {
            if (!NK.Fotorum.klar()) return false;
            var by = bordY - (R.ned === undefined ? 34 : R.ned) * (k || 1);
            var s = Math.max(W / B, by / BAG, (H - by) / (H0 - BAG));
            var x0 = (W - B * s) * R.x;
            if (forkant && R.foran) {
                /* Det dybe bord: bordfladen strækkes, saa forkanten kommer ned til forkant */
                s = Math.max(W / B, by / BAG);
                x0 = (W - B * s) * R.x;
                ctx.drawImage(im, 0, 0, B, BAG, x0, by - BAG * s, B * s, BAG * s);
                ctx.drawImage(im, 0, BAG, B, R.foran - BAG, x0, by, B * s, forkant - by);
                ctx.drawImage(im, 0, R.foran, B, H0 - R.foran, x0, forkant, B * s, Math.max(1, H - forkant));
            } else ctx.drawImage(im, x0, by - BAG * s, B * s, H0 * s);
            /* Roligt og moerkt foroven, hvor kortet og linjerne staar */
            var g = ctx.createLinearGradient(0, 0, 0, by);
            g.addColorStop(0, "rgba(14, 16, 23, " + R.top[0] + ")");
            g.addColorStop(0.45, "rgba(14, 16, 23, " + R.top[1] + ")");
            g.addColorStop(1, "rgba(14, 16, 23, " + R.top[2] + ")");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, by);
            /* og forneden, hvor skiltene under tingene staar */
            g = ctx.createLinearGradient(0, bordY, 0, H);
            g.addColorStop(0, "rgba(10, 12, 16, 0)");
            g.addColorStop(1, "rgba(10, 12, 16, 0.6)");
            ctx.fillStyle = g;
            ctx.fillRect(0, bordY, W, H - bordY);
            return true;
        },
        skygge: function (ctx, x, y, b) {
            if (!NK.Fotorum.klar()) return;
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(1, 0.075);
            var g = ctx.createRadialGradient(0, 0, b * 0.2, 0, 0, b * 0.6);
            g.addColorStop(0, "rgba(0, 0, 0, 0.85)");
            g.addColorStop(0.7, "rgba(0, 0, 0, 0.5)");
            g.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, b * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    };
}());
