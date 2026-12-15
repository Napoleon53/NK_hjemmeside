/* =====================================================================
   sim_typer.js - scenen paa fane 2 Hvad dannes?

   Runde T27 (5. dec. 2026). Til venstre et ark med bogens figur
   b4-oxidation-oversigt, der bygges op én raekke ad gangen: alkoholen,
   typen, H paa carbonatomet med OH-gruppen, pilene og produkterne med
   stofklassen. Til hoejre et reagensglas med alkoholen i en traeklods og en
   draabeflaske med kaliumpermanganat i neutral opløsning (ChatGPT-figurerne i
   bil/, R27). Et klik paa flasken drypper permanganat i glasset: violet, der
   bliver brunt med en brun sky og et brunt bundfald af mangan(IV)oxid (MnO₂),
   naar alkoholen oxideres, og naeste stof kommer frem i raekken. Indtil
   14. dec. 2026 var det sur opløsning (violet til farveloese mangan(II)ioner);
   Niels slettede sur opløsning i B4.2 og bad om neutral opløsning her. Kan stoffet ikke oxideres, bliver draaberne
   violette. Indtil 9. dec. 2026 var det kaliumdichromat (orange til groen);
   Niels: ingen dichromat i B-bogen og dens animationer.

   Spillet (opgave 5) bruger arket som svar: raekkerne kan klikkes, og den
   nye alkohol staar paa et kort til hoejre, hvor laboratoriet stod.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data, H = NK.Hj, F = H.FARVE, K = NK.Kemi;

    var ROW_Y = [12, 136, 260], RH = 118, RX = 30, RB = 752;
    var MX = [252, 480, 696], ARR = [[322, 410], [552, 630]];
    var ZS = 33, MY = 50, BUND = 80, TOP = 4;
    var BORD = 372;
    var TUBE = { x: 930, y0: 176, b: 60, h: 200 };
    var MAAL = document.createElement("canvas").getContext("2d");
    var FL = { b: 62, h: 204, hjem: { x: 1117, y: 168, rot: 0 }, dryp: { x: 942, y: 148, rot: -2.25 } };
    var FARVE = { alk: "#d9e6ee", alkL: "#ffffff", lilla: "#6d2a8f", lillaL: "#b06ad6", brun: "#a8844f", brunL: "#d4b483" };
    var A_ALK = 0.42, A_LILLA = 0.9;                  /* farveloes vaeske og violet permanganat (brun som paa fane 3) */
    /* Den brune sky stiger og lægger sig, og bundfaldet vokser (som glas A og B paa fane 3) */
    function sky(u) { return u < 0.5 ? NK.klamp(u * 2, 0, 1) * 0.9 : NK.lerp(0.9, 0.22, (u - 0.5) * 2); }
    var KLODS = { forhold: 0.1629, hulY: 0.1333 };

    /* ----- Molekylerne: zigzag med den funktionelle gruppe i groenblaa -------------------- */
    function gruppe(mol) {
        var ids = [], c = null;
        mol.atomer.forEach(function (a) {
            if (a.el !== "O") return;
            ids.push(a.id);
            mol.naboer(a.id).forEach(function (n) {
                if (mol.atom(n).el !== "C") return;
                if (c === null) c = n;
                if (ids.indexOf(n) < 0) ids.push(n);
            });
        });
        return { c: c, ids: ids };
    }

    /* Retningerne til H paa et atom: i det stoerste hul mellem bindingerne */
    function hRetninger(mol, id, n) {
        var a = mol.atom(id), nb = mol.naboer(id), v = [];
        if (!n) return [];
        nb.forEach(function (x) { var b = mol.atom(x); v.push({ v: Math.atan2(b.y - a.y, b.x - a.x), o: b.el === "O" }); });
        if (!v.length) return [{ x: 0, y: -1 }];
        v.sort(function (p, q) { return p.v - q.v; });
        var bedst = null;
        v.forEach(function (p, i) {
            var q = v[(i + 1) % v.length], hul = q.v - p.v + (i === v.length - 1 ? Math.PI * 2 : 0);
            if (v.length === 1) hul = Math.PI * 2;
            /* Ved lige store huller: det, der vender mest opad, saa navnet under formlen er frit */
            var midt = p.v + hul / 2;
            var score = Math.round(hul * 20) * 10 - Math.sin(midt);
            if (!bedst || score > bedst.score) bedst = { score: score, fra: p.v, hul: hul };
        });
        var ud = [];
        for (var k = 1; k <= n; k++) {
            var t = bedst.fra + bedst.hul * k / (n + 1);
            ud.push({ x: Math.cos(t), y: Math.sin(t) });
        }
        return ud;
    }

    var GEO = {};
    function geo(navn, cx, cy, s) {
        var k = navn + "|" + cx + "|" + cy + "|" + s;
        if (GEO[k]) return GEO[k];
        var mol = H.mol(navn).kopi(), gr = gruppe(mol);
        /* Den funktionelle gruppe til hoejre som i bogen: spejl molekylet, hvis den sidder til venstre */
        if (gr.c !== null) {
            var mx = 0, nC = 0;
            mol.atomer.forEach(function (a) { if (a.el === "C") { mx += a.x; nC++; } });
            if (nC > 1 && mol.atom(gr.c).x < mx / nC - 0.1) mol.atomer.forEach(function (a) { a.x = -a.x; });
        }
        /* Aldehydets H tegnes som i bogen */
        if (gr.c !== null && mol.implicitH(gr.c) === 1 && K.cNaboer(mol, gr.c).length <= 1) {
            var dobbelt = mol.naboer(gr.c).some(function (n) { return mol.atom(n).el === "O" && mol.binding(gr.c, n).orden === 2; });
            if (dobbelt) {
                var c = mol.atom(gr.c), f = hRetninger(mol, gr.c, 1)[0], h = mol.tilfoej("H", c.x + f.x, c.y + f.y);
                mol.bind(gr.c, h.id, 1);
                gr.ids.push(h.id);
            }
        }
        var g = H.zigzag(null, navn, cx, cy, s, { mol: mol, fremhaev: gr.ids });
        GEO[k] = { g: g, mol: mol, c: gr.c, navn: navn };
        return GEO[k];
    }
    function tegnGeo(ctx, G, alfa) {
        ctx.save();
        if (alfa !== undefined) ctx.globalAlpha *= alfa;
        NK.Struktur.tegnGeo(ctx, G.g);
        ctx.restore();
    }

    /* Formlen staar, saa dens bund (med H'erne paa alkoholen) er over navnet */
    var RG = {};
    function rowGeo(r, i) {
        var k = r + "|" + i;
        if (RG[k]) return RG[k];
        var navn = D.RAEKKER[r].stoffer[i], y = ROW_Y[r], G = geo(navn, MX[i], y + MY, ZS), bund = G.g.y1, top = G.g.y0;
        if (i === 0) hPladser(G).liste.forEach(function (q) { bund = Math.max(bund, q.y + 9); top = Math.min(top, q.y - 9); });
        var flyt = Math.max(0, bund - (y + BUND));
        flyt = Math.min(flyt, Math.max(0, top - (y + TOP)));
        if (flyt > 0.5) G = geo(navn, MX[i], y + MY - flyt, ZS);
        RG[k] = G;
        return G;
    }

    /* De H, der sidder paa carbonatomet med OH-gruppen (vises efter spoergsmaalet) */
    function hPladser(G) {
        var n = G.mol.implicitH(G.c), p = G.g.P[G.c], ud = [], sx = 0, sy = 0;
        hRetninger(G.mol, G.c, n).forEach(function (u) {
            sx += u.x; sy += u.y;
            ud.push({ x0: p.x, y0: p.y, x: p.x + u.x * ZS * 0.9, y: p.y + u.y * ZS * 0.9, ux: u.x, uy: u.y });
        });
        /* Midten af H'erne (eller til hoejre for molekylet, hvis der ingen er) */
        var m = n ? { x: p.x + sx / n * ZS * 1.0, y: p.y + sy / n * ZS * 1.0 } : { x: G.g.x1 + 34, y: p.y + 4 };
        return { n: n, p: p, m: m, liste: ud };
    }

    function Sim() {
        this.koe = new H.Koe();
        this.t = 0;
        this.nulstil(0);
    }
    var P = Sim.prototype;
    P.bordY = BORD;

    function nyRaekke() { return { vis: 0, type: 0, h: 0, stoffer: 1, pile: 0, kl: [0, 0, 0], slut: 0, aPil: [1, 1], aMol: [1, 1, 1] }; }

    function glas(navn) { return { navn: navn, top: 134, c: FARVE.alk, l: FARVE.alkL, a: A_ALK, band: 0, bc: FARVE.lilla, bl: FARVE.lillaL, ba: A_LILLA, sky: 0, bund: 0 }; }

    P.nulstil = function (nr, tal, o) {
        /* Spillet har sin egen fane (T28c) og faar arket med alle tre raekker */
        if (o && o.trin && o.trin[0].type === "spil") nr = 4;
        this.koe.tom();
        this.lys = null;
        this.draaber = null;
        this.fl = { x: FL.hjem.x, y: FL.hjem.y, rot: 0 };
        this.spil = null;
        this.lab = true;
        this.foer = null;
        this.rows = [nyRaekke(), nyRaekke(), nyRaekke()];
        for (var k = 0; k < nr; k++) this.faerdig(k);
        this.dryppet = 0;
        if (nr === 0) { this.raekke = 0; this.rows[0].vis = 1; this.glas = glas("propan-1-ol"); }
        if (nr === 1) { this.raekke = 0; this.glas = glas("propan-1-ol"); this.brunt(this.glas); this.dryppet = 1; }
        if (nr === 2) { this.raekke = 1; this.rows[1].vis = 1; this.glas = glas("propan-2-ol"); }
        if (nr === 3) { this.raekke = 2; this.rows[2].vis = 1; this.glas = glas("2-methylpropan-2-ol"); }
        if (nr === 4) this.spilKlar();
    };

    /* Glasset efter en oxidation: permanganat er blevet til et brunt bundfald af mangan(IV)oxid */
    P.brunt = function (g) { g.c = FARVE.brun; g.l = FARVE.brunL; g.a = A_LILLA; g.sky = 0.22; g.bund = 1; g.top = 126; };

    /* Raekken, som den staar efter opgave k */
    P.faerdig = function (k) {
        this.koe.spring();
        this.lys = null;
        var R;
        if (k === 0 || k === 1) {
            R = this.rows[0];
            R.vis = 1; R.type = 2; R.h = 2; R.stoffer = k === 0 ? 2 : 3; R.pile = R.stoffer - 1; R.kl = [0, 2, k === 0 ? 0 : 2];
            if (this.glas) { this.brunt(this.glas); if (k === 1) { this.glas.top = 118; this.glas.bund = 1.25; } }
        }
        if (k === 2) {
            R = this.rows[1];
            R.vis = 1; R.type = 2; R.h = 2; R.stoffer = 2; R.pile = 1; R.kl = [0, 2, 0]; R.slut = 2;
            if (this.glas) { var g2 = this.glas; this.brunt(g2); g2.top = 118; g2.band = 8; g2.bc = FARVE.lilla; g2.bl = FARVE.lillaL; g2.ba = A_LILLA; }
        }
        if (k === 3) {
            R = this.rows[2];
            R.vis = 1; R.type = 2; R.h = 2; R.stoffer = 1; R.pile = 0; R.slut = 2;
            if (this.glas) { var g = this.glas; g.c = FARVE.lilla; g.l = FARVE.lillaL; g.a = A_LILLA; g.top = 126; }
        }
        if (k === 4) this.spilKlar();
    };

    P.vis = function (r, del, v) {
        var R = this.rows[r];
        R.vis = 1;
        if (del === "kl1") R.kl[1] = v;
        else if (del === "kl2") R.kl[2] = v;
        else R[del] = v;
    };

    /* ----- Draaberne -------------------------------------------------------------------- */
    P.gem = function () { return JSON.stringify({ g: this.glas, r: this.rows, d: this.dryppet }); };
    P.gendan = function (s) { var o = JSON.parse(s); this.glas = o.g; this.rows = o.r; this.dryppet = o.d; };

    P.dryp = function (igen) {
        if (this.koe.gang() || !this.glas || !this.lab) return;
        if (igen) { if (!this.foer) return; this.gendan(this.foer); }
        else this.foer = this.gem();
        var mig = this, r = this.raekke, R = this.rows[r], g = this.glas, fl = this.fl;
        var reagerer = R.stoffer < D.RAEKKER[r].stoffer.length, forste = this.dryppet === 0;
        var top0 = g.top, c0 = g.c, l0 = g.l, a0 = g.a, b0 = g.bund || 0;
        function stilling(fra, til, u) { fl.x = NK.lerp(fra.x, til.x, u); fl.y = NK.lerp(fra.y, til.y, u); fl.rot = NK.lerp(fra.rot, til.rot, u); }
        this.koe.paa(0.8, function (u) { stilling(FL.hjem, FL.dryp, u); })
            .paa(1.0, function (u, raa) {
                mig.draaber = [0, 1, 2].map(function (k) {
                    var t = NK.klamp((raa - k * 0.25) / 0.42, 0, 1);
                    return { t: t, y: NK.lerp(FL.dryp.y + 4, TUBE.y0 + g.top, t * t) };
                });
                var del = NK.klamp(raa * 1.2, 0, 1);
                g.top = top0 - 8 * del;
                if (forste) {
                    g.c = H.bland(c0, FARVE.lilla, del); g.l = H.bland(l0, FARVE.lillaL, del); g.a = NK.lerp(a0, A_LILLA, del);
                } else { g.band = 8 * del; g.bc = FARVE.lilla; g.bl = FARVE.lillaL; g.ba = A_LILLA; }
            }, function () { mig.draaber = null; })
            .paa(0.7, function (u) { stilling(FL.dryp, FL.hjem, u); });
        if (reagerer) {
            /* Violet bliver brunt: en brun sky stiger og lægger sig, og bundfaldet vokser */
            this.koe.paa(2.6, function (u) {
                if (forste) { g.c = H.bland(FARVE.lilla, FARVE.brun, NK.klamp(u * 2, 0, 1)); g.l = H.bland(FARVE.lillaL, FARVE.brunL, NK.klamp(u * 2, 0, 1)); g.sky = sky(u); }
                else { g.bc = H.bland(FARVE.lilla, FARVE.brun, NK.klamp(u * 2, 0, 1)); g.bl = H.bland(FARVE.lillaL, FARVE.brunL, NK.klamp(u * 2, 0, 1)); g.sky = 0.22 + 0.45 * Math.sin(Math.PI * u); }
                g.bund = b0 + (forste ? 1 : 0.25) * NK.klamp((u - 0.35) / 0.65, 0, 1);
            }, function () { if (!forste) g.band = 0; })
                .paa(0.6, function (u) { R.aPil[R.pile - 1] = u; }, null, function () { R.pile++; R.aPil[R.pile - 1] = 0; })
                .paa(0.7, function (u) { R.aMol[R.stoffer - 1] = u; }, null, function () {
                    R.stoffer++; R.aMol[R.stoffer - 1] = 0; R.kl[R.stoffer - 1] = 1;
                });
        } else this.koe.paa(0.8, null);
        this.koe.paa(0.2, null, function () { mig.dryppet++; });
    };

    /* ----- Spillet ---------------------------------------------------------------------- */
    P.spilKlar = function () {
        this.koe.tom();
        for (var k = 0; k < 4; k++) this.faerdig(k);
        this.lab = false;
        this.lys = null;
        this.spil = { alk: null, liste: null, valgt: -1, dom: null };
    };
    P.spilNy = function (nr) {
        if (!this.spil) this.spilKlar();
        var s = this.spil;
        if (nr === 0 || !s.liste) s.liste = NK.bland(D.SPIL_ALK.slice());
        s.alk = K.alkohol(s.liste[nr % s.liste.length]);
        s.valgt = -1;
        s.dom = null;
    };
    P.spilKlik = function (id) {
        var s = this.spil, r = +id.charAt(1), mig = this;
        if (!s || !s.alk || s.dom) return;
        var a = s.alk, ok = D.RAEKKER[r].type === a.type;
        s.valgt = r;
        s.dom = ok ? "ok" : "fejl";
        var navn = a.navn, T = D.TYPER[a.type], tekst;
        tekst = "Carbonatomet med OH-gruppen i " + navn + " er bundet til " + T.antal + ", så " + navn + " er en " + T.navn + " alkohol.";
        tekst += a.type === "primaer" ? " En primær alkohol oxideres til et aldehyd og videre til en carboxylsyre." :
            (a.type === "sekundaer" ? " En sekundær alkohol oxideres til en keton." : " En tertiær alkohol oxideres ikke.");
        this.koe.paa(0.25, null, function () { if (mig.motor) mig.motor.spilSvar(ok, tekst); });
    };

    P.iGang = function () { return this.koe.gang(); };
    P.opdater = function (dt) { this.t += dt; this.koe.opdater(dt); };

    /* ----- Steder ----------------------------------------------------------------------- */
    P.sted = function (id) {
        var m;
        if (id === "flaske") {
            /* Rammen gaar uden om flasken og navneskiltet over den, saa boblen ikke daekker navnet */
            MAAL.font = H.font(14, "600");
            var fb = Math.max(FL.b, MAAL.measureText("kaliumpermanganat").width + 14) + 10;
            return { x: FL.hjem.x - fb / 2, y: FL.hjem.y - 34, b: fb, h: FL.h + 36, side: "over" };
        }
        if (id === "glas") return { x: TUBE.x - 26, y: TUBE.y0, b: 52, h: BORD - TUBE.y0 };
        if ((m = /^r(\d)$/.exec(id || ""))) return { x: RX, y: ROW_Y[+m[1]], b: RB, h: RH };
        if ((m = /^type(\d)$/.exec(id || ""))) return { x: RX + 10, y: ROW_Y[+m[1]] + 7, b: 150, h: 26 };
        if ((m = /^hc(\d)$/.exec(id || ""))) {
            var hp = hPladser(rowGeo(+m[1], 0));
            return { x: hp.m.x - 26, y: hp.m.y - 14, b: 52, h: 28 };
        }
        if ((m = /^kl(\d)_(\d)$/.exec(id || ""))) return { x: MX[+m[2]] - 60, y: ROW_Y[+m[1]] + 97, b: 120, h: 22 };
        return null;
    };

    P.hvad = function (pt) {
        if (this.spil) {
            for (var r = 0; r < 3; r++) if (H.inden(pt, this.sted("r" + r))) return "r" + r;
            return null;
        }
        if (this.lab && H.inden(pt, this.sted("flaske"), 4)) return "flaske";
        return null;
    };
    P.klik = function (id) {
        if (this.spil && /^r\d$/.test(id || "")) { this.spilKlik(id); return; }
        if (id === "flaske") this.dryp();
    };

    /* ----- Tegning ---------------------------------------------------------------------- */
    P.tegn = function (ctx, tid, over) {
        H.papir(ctx, 20, 8, 770, 380);
        for (var r = 0; r < 3; r++) this.tegnRaekke(ctx, r, over);
        if (this.lab) this.tegnLab(ctx, over);
        if (this.spil) this.tegnSpil(ctx);
    };

    P.tegnRaekke = function (ctx, r, over) {
        var R = this.rows[r], y = ROW_Y[r], RK = D.RAEKKER[r], T = D.TYPER[RK.type], s = this.spil;
        if (!R.vis) return;
        ctx.save();
        var kant = "#cfe0d9", lw = 1.4;
        if (s && s.dom && (s.valgt === r || (s.dom === "fejl" && RK.type === s.alk.type))) {
            kant = RK.type === s.alk.type ? "#2b9a5a" : "#c0392b"; lw = 4;
        } else if (s && over === "r" + r) { kant = "#e0a91a"; lw = 4; }
        H.rundt(ctx, RX, y, RB, RH, 10);
        ctx.fillStyle = "#eef5f2";
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.lineWidth = lw;
        ctx.stroke();
        ctx.restore();

        if (R.type === 1) H.spm(ctx, RX + 85, y + 20, 16, 140);
        if (R.type === 2) H.tekst(ctx, T.Navn + " alkohol", RX + 14, y + 20, 17, F.TEAL, "left", "700");

        for (var j = 0; j < R.pile; j++) {
            var ap = R.aPil[j];
            if (ap <= 0) continue;
            var a0 = ARR[j][0], a1 = NK.lerp(a0 + 20, ARR[j][1], ap);
            H.pil(ctx, a0, a1, y + MY, F.TEKST, "oxidation", null, Math.min(1, ap * 2), 2.2);
        }
        for (var i = 0; i < R.stoffer; i++) {
            var G = rowGeo(r, i), a = R.aMol[i];
            if (a <= 0) continue;
            var lys = this.lys && this.lys.r === r && this.lys.i === i;
            if (lys && G.c !== null) { var pc = G.g.P[G.c]; H.ring(ctx, pc.x, pc.y, 15, "#e0a91a", "rgba(242, 197, 61, 0.34)", 2.5); }
            tegnGeo(ctx, G, a);
            H.tekst(ctx, RK.stoffer[i], MX[i], y + 92, 16, F.TEKST, "center", "700", a);
            if (R.kl[i] === 1) H.spm(ctx, MX[i], y + 108, 12, 84);
            if (R.kl[i] === 2) H.tekst(ctx, RK.klasser[i], MX[i], y + 108, 14, F.MAT, "center", "500", a);
            if (i === 0) this.tegnH(ctx, r, G);
        }
        if (R.slut === 2) {
            var sx = R.stoffer === 1 ? MX[0] + 140 : MX[R.stoffer - 1] + 92;
            H.tekst(ctx, RK.slut, sx, y + MY, 16, F.MAT, "left", "600");
        }
    };

    /* H paa carbonatomet med OH-gruppen: "?" (trin 2) eller de blaa H med deres bindinger */
    P.tegnH = function (ctx, r, G) {
        var R = this.rows[r];
        if (!R.h) return;
        var hp = hPladser(G);
        if (R.h === 1) {
            var st = this.sted("hc" + r);
            H.spm(ctx, st.x + st.b / 2, st.y + st.h / 2, 14, 40);
            return;
        }
        if (!hp.n) {
            H.tekst(ctx, "intet H", hp.m.x, hp.m.y, 15, H.ATOM.H, "center", "700");
            return;
        }
        ctx.save();
        ctx.strokeStyle = H.ATOM.H;
        ctx.lineWidth = 1.8;
        hp.liste.forEach(function (q) {
            ctx.beginPath();
            ctx.moveTo(q.x0 + q.ux * 3, q.y0 + q.uy * 3);
            ctx.lineTo(q.x - q.ux * 8, q.y - q.uy * 8);
            ctx.stroke();
            H.tekst(ctx, "H", q.x, q.y + 1, 15, H.ATOM.H, "center", "700");
        });
        ctx.restore();
    };

    P.tegnLab = function (ctx, over) {
        var g = this.glas, T = TUBE, kb = 44.94 * T.b / 60 * 1.56, kh = kb * KLODS.forhold, ky = BORD - kh;
        /* Klodsen bag glasset, glasset, forkanten foran */
        H.figur(ctx, "traeklods", T.x - kb / 2, ky, kb, kh, function (c, x, y, b, h) { c.fillStyle = "#a8743f"; c.fillRect(x, y, b, h); });
        H.reagensglas(ctx, T.x - T.b / 2, T.y0, T.b, T.h, { farve: g.c, lys: g.l, top: g.top, alfa: g.a, sky: g.sky, bund: g.bund,
            band: g.band ? { h: g.band, farve: g.bc, lys: g.bl, alfa: g.ba === undefined ? A_LILLA : g.ba } : null });
        H.figur(ctx, "traeklods_forkant", T.x - kb / 2, ky + kh * KLODS.hulY, kb, kh * (1 - KLODS.hulY));
        H.skilt(ctx, g.navn, T.x, T.y0 - 18, 15);

        /* Draaberne */
        if (this.draaber) this.draaber.forEach(function (d) {
            if (d.t <= 0 || d.t >= 1) return;
            ctx.save();
            ctx.fillStyle = FARVE.lilla;
            ctx.beginPath();
            ctx.ellipse(FL.dryp.x, d.y, 3.2, 4.4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        /* Flasken: spidsen er (fl.x, fl.y), og flasken drejes om den */
        var fl = this.fl, lys = over === "flaske";
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.rotate(fl.rot);
        if (lys) { ctx.shadowColor = "rgba(242, 197, 61, 0.9)"; ctx.shadowBlur = 16; }
        H.figur(ctx, "draabeflaske", -FL.b / 2, 0, FL.b, FL.h, function (c, x, y, b, h) {
            c.fillStyle = "#6b3a17"; c.fillRect(x, y + h * 0.3, b, h * 0.7); c.fillStyle = "#eee"; c.fillRect(x + b * 0.4, y, b * 0.2, h * 0.3);
        });
        ctx.shadowBlur = 0;
        var e0 = 0.5596 * FL.h, e1 = 0.8558 * FL.h;
        /* Kun KMnO₄ som paa fane 3 (mærkaten "(sur)" er væk fra 14. dec. 2026: neutral opløsning) */
        H.tekst(ctx, "KMnO₄", 0, (e0 + e1) / 2, 12, F.TEKST, "center", "700");
        ctx.restore();
        if (fl.rot === 0) H.skilt(ctx, "kaliumpermanganat", fl.x, fl.y - 18, 14);
    };

    P.tegnSpil = function (ctx) {
        var s = this.spil, sp = this.motor && this.motor.spil, spiller = sp && sp.fase !== "start" && sp.fase !== "slut";
        H.papir(ctx, 818, 40, 362, 300);
        if (!spiller || !s.alk) {
            H.tekst(ctx, "Ny alkohol", 999, 170, 22, F.MAT, "center", "600");
            H.plads(ctx, 929, 200, 140, 70);
            return;
        }
        var gr = gruppe(s.alk.mol);
        H.zigzag(ctx, s.alk.navn, 999, 165, 42, { mol: s.alk.mol, fremhaev: gr.ids });
        H.tekst(ctx, s.alk.navn, 999, 292, 21, F.TEKST, "center", "700");
    };

    NK.SimTyper = Sim;
}());
