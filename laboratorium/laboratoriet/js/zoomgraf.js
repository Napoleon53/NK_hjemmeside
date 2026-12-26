/* =====================================================================
   zoomgraf.js - en maalt kurve, der kan zoomes og aflaeses

   Bygger paa graf.js. Zoomet er kun vandret: y-aksen retter sig efter det
   stykke af kurven, der ses, saa baade et fladt og et stejlt stykke kan
   aflaeses. Et klik paa kurven saetter hjaelpelinjer fra kurven til de to
   akser. Der staar ingen tal ved dem, for aflaesningen er elevens.

       var z = NK.ZoomGraf({
           punkter: [{ x, y }],              stigende x
           x: { navn, min, max, trin }, y: { navn, min, max, trin },
           maerker: [{ x, navn }],           punkter paa kurven (kan udelades)
           tekst: { ind, ud, hele, hjaelp, label },
           syn: {}                           huskes af den, der kalder:
       });                                   { bredde, fra, sigte, loest }
       boks.appendChild(z.el); z.tegn();     foerst naar den er paa siden

   Knapper, musehjul (naar grafen er valgt med et klik), traek til siden og
   tasterne pil til siderne, + og -. Bruges den ikke, koster den intet:
   filen indlaeses kun af de forsoeg, der har brug for den.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, SPAND = [10, 5, 2, 1];

    function rund(x) { return Math.round(x * 1e4) / 1e4; }

    NK.ZoomGraf = function (def) {
        var p = def.punkter, syn = def.syn || {}, T = def.tekst, HELE = def.x.max - def.x.min;
        var el = document.createElement("div"), lr = document.createElement("canvas"), rk = document.createElement("div"), hj = document.createElement("p");
        var maal = null, traek = null, z = { el: el, laerred: lr, syn: syn };
        el.className = "zoomgraf"; rk.className = "zoomgraf-knapper"; hj.className = "zoomgraf-hjaelp";
        lr.tabIndex = 0; lr.setAttribute("role", "img"); lr.setAttribute("aria-label", T.label);
        hj.textContent = T.hjaelp;
        function knap(tekst, fn) {
            var b = document.createElement("button");
            b.type = "button"; b.className = "knap"; b.textContent = tekst;
            b.addEventListener("click", fn); rk.appendChild(b);
            return b;
        }
        var ind = knap(T.ind, function () { z.zoom(1); }), ud = knap(T.ud, function () { z.zoom(-1); }), hele = knap(T.hele, function () { syn.bredde = null; z.tegn(); });
        if (T.hjaelp && !syn.loest) el.appendChild(hj);
        el.appendChild(lr); el.appendChild(rk);

        /* Kurvens y ved x, eller null uden for maalingerne */
        z.y = function (x) {
            for (var i = 1; i < p.length; i++) {
                if (p[i].x >= x && p[i - 1].x <= x) return p[i - 1].y + (p[i].y - p[i - 1].y) * (x - p[i - 1].x) / Math.max(1e-6, p[i].x - p[i - 1].x);
            }
            return null;
        };
        function trin(b) { return b / 10; }
        /* Vinduet begynder paa en streg, saa tallene paa aksen er runde */
        function flyt(fra) {
            var t = trin(syn.bredde);
            syn.fra = rund(NK.klamp(Math.round((fra - def.x.min) / t) * t + def.x.min, def.x.min, def.x.max - syn.bredde));
        }
        /* n: 1 er ind, -1 er ud. om: stedet, der bliver staaende */
        z.zoom = function (n, om) {
            var liste = SPAND.filter(function (s) { return s < HELE; }), i = syn.bredde ? liste.indexOf(syn.bredde) : -1, ny = NK.klamp(i + n, -1, liste.length - 1);
            if (om === undefined) om = typeof syn.sigte === "number" ? syn.sigte : syn.bredde ? syn.fra + syn.bredde / 2 : def.x.min + HELE / 2;
            if (ny === i) return;
            syn.bredde = ny < 0 ? null : liste[ny];
            if (syn.bredde) flyt(om - syn.bredde / 2);
            z.tegn();
        };
        z.sigt = function (x) {
            syn.sigte = NK.klamp(x, p[0].x, p[p.length - 1].x);
            if (syn.bredde && (syn.sigte < syn.fra || syn.sigte > syn.fra + syn.bredde)) flyt(syn.sigte - syn.bredde / 2);
            z.tegn();
        };

        /* Definitionen til NK.Graf for det, der ses nu */
        z.graf = function () {
            var x0 = syn.bredde ? syn.fra : def.x.min, x1 = syn.bredde ? rund(syn.fra + syn.bredde) : def.x.max, ax = { navn: def.x.navn, enhed: "", min: x0, max: x1, trin: syn.bredde ? trin(syn.bredde) : def.x.trin };
            var ay = { navn: def.y.navn, enhed: "", min: def.y.min, max: def.y.max, trin: def.y.trin }, s = [], inde = p.filter(function (q) { return q.x >= x0 && q.x <= x1; }), ses = inde.slice();
            [x0, x1].forEach(function (x) { var y = z.y(x); if (y !== null) ses.push({ x: x, y: y }); });
            if (syn.bredde && ses.length) {
                var ys = ses.map(function (q) { return q.y; }), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), luft = Math.max((hi - lo) * 0.08, (0.5 - (hi - lo)) / 2), t = Math.max(0.1, NK.Graf.rundtTrin(hi - lo + 2 * luft, 7));
                ay.trin = t; ay.min = rund(Math.floor((lo - luft) / t) * t); ay.max = rund(Math.ceil((hi + luft) / t) * t);
            }
            s.push({ type: "kurve", punkter: ses });
            var sy = typeof syn.sigte === "number" && syn.sigte >= x0 && syn.sigte <= x1 ? z.y(syn.sigte) : null;
            if (sy !== null) {
                s.push({ type: "kurve", stiplet: true, bredde: 1.6, farve: "#f2c53d", punkter: [{ x: syn.sigte, y: ay.min }, { x: syn.sigte + 1e-6, y: sy }] });
                s.push({ type: "kurve", stiplet: true, bredde: 1.6, farve: "#f2c53d", punkter: [{ x: x0, y: sy }, { x: syn.sigte, y: sy }] });
            }
            /* Taet paa ses de enkelte maalinger */
            if (syn.bredde && syn.bredde <= 5) s.push({ type: "punkter", radius: 3, farve: NK.Graf.FARVER.kurve, punkter: inde });
            if (sy !== null) s.push({ type: "punkter", radius: 5, punkter: [{ x: syn.sigte, y: sy }] });
            (def.maerker || []).forEach(function (m) {
                var y = z.y(m.x);
                if (y !== null && m.x >= x0 && m.x <= x1) s.push({ type: "punkter", radius: 6, farve: m.farve, punkter: [{ x: m.x, y: y }], navn: m.navn });
            });
            return { str: 13, x: ax, y: ay, serier: s };
        };
        z.tegn = function () {
            maal = z.maal = NK.Graf.tegn(lr, z.graf());
            ind.disabled = syn.bredde === SPAND[SPAND.length - 1];
            ud.disabled = hele.disabled = !syn.bredde;
        };

        /* ----- Musen, fingeren og tasterne ------------------------------------ */
        function xVed(e) {
            var r = lr.getBoundingClientRect(), f = maal.felt;
            return maal.x.min + (e.clientX - r.left - f.x0) / (f.x1 - f.x0) * (maal.x.max - maal.x.min);
        }
        /* Det sted paa kurven, der er naermest klikket. Paa et stejlt stykke er
           det hoejden og ikke kun siden, der afgoer det */
        function naermest(e) {
            var r = lr.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, bedst = xVed(e), afst = Infinity;
            for (var i = 1; i < p.length; i++) {
                if (p[i].x < maal.x.min || p[i - 1].x > maal.x.max) continue;
                var ax = maal.tilX(p[i - 1].x), ay = maal.tilY(p[i - 1].y), dx = maal.tilX(p[i].x) - ax, dy = maal.tilY(p[i].y) - ay;
                var u = NK.klamp(((mx - ax) * dx + (my - ay) * dy) / Math.max(1e-9, dx * dx + dy * dy), 0, 1), d = Math.hypot(ax + u * dx - mx, ay + u * dy - my);
                if (d < afst) { afst = d; bedst = p[i - 1].x + u * (p[i].x - p[i - 1].x); }
            }
            /* Et klik langt fra kurven gaelder stedet paa x-aksen */
            return afst < 40 ? NK.klamp(bedst, maal.x.min, maal.x.max) : xVed(e);
        }
        lr.addEventListener("pointerdown", function (e) {
            if (e.button) return;
            traek = { px: e.clientX, fra: syn.fra, flyttet: false };
            try { lr.setPointerCapture(e.pointerId); } catch (x) { /* en gammel browser */ }
        });
        lr.addEventListener("pointermove", function (e) {
            if (!traek) return;
            if (Math.abs(e.clientX - traek.px) > 4) traek.flyttet = true;
            if (!traek.flyttet) return;
            if (!syn.bredde) { z.sigt(xVed(e)); return; }
            var f = maal.felt;
            flyt(traek.fra - (e.clientX - traek.px) / (f.x1 - f.x0) * syn.bredde);
            z.tegn();
        });
        lr.addEventListener("pointerup", function (e) {
            if (traek && !traek.flyttet) z.sigt(naermest(e));
            traek = null;
        });
        lr.addEventListener("pointercancel", function () { traek = null; });
        lr.addEventListener("wheel", function (e) {
            /* Ellers ruller siden */
            if (document.activeElement !== lr && !e.ctrlKey) return;
            e.preventDefault();
            var nu = Date.now();
            if (!e.deltaY || nu - (z.hjul || 0) < 120) return;
            z.hjul = nu;
            z.zoom(e.deltaY < 0 ? 1 : -1, xVed(e));
        }, { passive: false });
        lr.addEventListener("keydown", function (e) {
            var d = (syn.bredde || HELE) / 100, midt = maal.x.min + (maal.x.max - maal.x.min) / 2, s = typeof syn.sigte === "number" ? syn.sigte : midt;
            if (e.key === "Tab") return;
            e.stopPropagation();
            if (e.key === "ArrowLeft") z.sigt(s - d);
            else if (e.key === "ArrowRight") z.sigt(s + d);
            else if (e.key === "+") z.zoom(1);
            else if (e.key === "-") z.zoom(-1);
            else return;
            e.preventDefault();
        });
        return z;
    };
}());
