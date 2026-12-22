/* =====================================================================
   draabe_hjaelp.js - navnerummet NKD til fanen Dråbeforsøg (22. dec. 2026)

   De to faner har hver sin kemi: Dråbeforsøget har de ni flasker, Ukendt salt
   har fældningstabellen fra ../faeldningsreaktioner/js/data.js. NKD arver alt
   fra NK (el, klamp, lerp, Foto, Fotorum, Laerred ...) og har sine egne Data,
   Scene og Mikro. Navnerummet hedder derfor NK inde i draabe-filerne.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NKD = Object.create(window.NK);

    /* Blød bevaegelse mod et maal, uafhaengigt af billedraten */
    NK.mod = function (nu, maal, hastighed, dt) { return nu + (maal - nu) * (1 - Math.exp(-hastighed * dt)); };
    /* +3, −2, 0 */
    NK.fortegn = function (q) { return q === 0 ? "0" : (q > 0 ? "+" : "−") + Math.abs(q); };
    NK.rgba = function (f, a) { return "rgba(" + Math.round(f[0]) + ", " + Math.round(f[1]) + ", " + Math.round(f[2]) + ", " + a + ")"; };
    NK.rundtRekt = function (c, x, y, b, h, r) {
        c.beginPath();
        c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath();
    };
    /* opt: str, vaegt, justering, linje, farve, kant, maks (skriften skrumper, til den kan vaere der) */
    NK.tekst = function (c, t, x, y, o) {
        var str = o.str || 14, v = o.vaegt || 600;
        c.save();
        c.font = v + " " + str + "px 'Segoe UI', sans-serif";
        while (o.maks && str > 8 && c.measureText(t).width > o.maks) { str -= 0.5; c.font = v + " " + str + "px 'Segoe UI', sans-serif"; }
        c.textAlign = o.justering || "center";
        c.textBaseline = o.linje || "middle";
        if (o.kant) { c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(10, 11, 15, 0.85)"; c.strokeText(t, x, y); }
        c.fillStyle = o.farve || "#ffffff";
        c.fillText(t, x, y);
        c.restore();
    };
}());
