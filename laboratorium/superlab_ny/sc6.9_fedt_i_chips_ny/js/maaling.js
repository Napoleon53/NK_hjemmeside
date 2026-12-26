/* =====================================================================
   maaling.js - de tre vejninger og beregningen i sc6.9

   Journalen »fedt« (M12, laboratoriet/js/journal.js) har de fire poster,
   den gamle sc6.9's skema havde: m(chips), m(tom petriskål), m(petriskål
   med rest) og fedtindholdet. De tre foerste er MAALINGER - noteret af
   det, eleven goer, og bedoemt mod det, vaegten viste. Det fjerde er
   elevens eget regnestykke, og dets facit regnes af elevens egne tre tal,
   saa et forsoeg, hvor noget gik galt, stadig har sit eget rigtige svar.
   Fejltyperne og deres hint er den gamle sc6.9's (model.js, tjek): en
   broekdel i stedet for procent, massen af fedtet, skaalen ikke trukket
   fra og divisionen vendt om. Ordene staar i js/tekst.js.

   CHIPSENE noteres, naar vejebaaden haeldes i morteren (eller direkte i
   baegerglasset): det er den masse, der kom i (haendelsen »fast«), som i
   sc8.6. Haeldes der mere i, laegges det til. Vejebaaden er saa brugt, og
   den stilles ved siden af vaegten, og vaegten nulstilles - den gamles
   »parkeret« - saa petriskaalen kan staa alene paa vaegten.

   PETRISKAALEN noteres, naar den stilles paa vaegten (haendelsen
   »plade«): det, vaegten viser. Er skaalen tom, er det m(tom petriskål);
   ligger der en toer rest i den, er det m(petriskål med rest). Er der
   stadig vaeske i den, noteres intet, og scenen siger det. Begge kan
   vejes om, til fedtindholdet er beregnet.

   OEJEBLIKSBILLEDET (K9's anden session): med hver vejning gemmer
   journalen det, tegneserien (js/serie.js) tegner ruden af, og som
   quizzens laas spoerger (js/app.js). Chipsene: hvor vejebaaden stod paa
   vaegten - den er tom, naar massen noteres, og ruden regner indholdet af
   massen, som i sc8.6. Petriskaalen: dens indhold som opskrift
   (Stof.opskrift) og dens plads, og hvor meget fedt og salt der laa i
   den (g og µmol Na+). Ren data, saa det gemmes med journalen (M6).

   RESULTATERNE AF FLERE FORSOEG (K9's tredje session): den gamle lod
   resultaterne staa ved siden af hinanden, saa forsoegene kunne
   sammenlignes - Nyt forsoeg startede forfra med nye chips. Paa motoren
   sletter Start forfra alt (M6), saa listen har sin egen noegle i
   localStorage (nk-sc69-resultater, og -proeve for proeverne, saa en
   selvtest hverken arver elevens liste eller skriver i den). Et
   fedtindhold, der er fundet, skrives i den (forloebets udloeser
   »resultat«), og en brand skrives som »brand - intet resultat«, som i
   den gamle. Listen staar under beregningen og i tegneseriens skema, og
   »Ryd listen« sletter den.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var B = NK.Beholder;
    var T = function (n) { return NK.TEKST.maaling[n]; };
    var BT = function () { return NK.TEKST.beregning; };

    function afrund(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }
    function komma(x, d) { return NK.Journal.komma(x, d); }
    function mFedt(s, r) { return afrund(r - s, 2); }
    function fedtprocent(m, s, r) { return mFedt(s, r) / m * 100; }

    var M = {
        /* Det, vaegten viste, da noget blev noteret - journalens facit */
        aflaest: {},
        /* Massen af chips, der er haeldt fra vejebaaden */
        masse: 0,

        nulstil: function () { M.aflaest = {}; M.masse = 0; },

        beregnet: function () { return M.journal.rigtig("procent") === true; },

        /* Det, vaegten viser, som et tal med vaegtens decimaler */
        visning: function (bord, vaegt) {
            var d = (vaegt.spec && vaegt.spec.decimaler) || 2;
            var m = afrund(bord.masseePaa(vaegt) - (vaegt.tara || 0), d);
            return m === 0 ? 0 : m;
        },

        /* Vejebaaden er haeldt i morteren eller baegerglasset (haendelsen
           »fast«). Massen noteres, og den tomme vejebaad stilles til side,
           saa vaegten er fri til petriskaalen: dens hjem bliver pladsen ved
           siden af vaegten, og den flyver dertil i koreografiens sidste trin
           (hjemTil) - og vaegten nulstilles. */
        vedFast: function (data, side) {
            var bord = side.bord(), g = bord.g;
            if (!data || !data.fra || data.fra.type.navn !== "vejebaad") return null;
            if (data.til !== g.morter && data.til !== g.baeger) return null;
            if (!(data.g > 0.005)) return null;
            M.masse = afrund(M.masse + data.g, 2);
            M.aflaest.mChips = M.masse;
            var post = M.journal.noter("mChips", M.masse, bord);
            side.besked(T("chips").replace("{m}", komma(M.masse, 2)), "gjort");
            M.parker(bord, data.fra);
            return post;
        },

        /* Den tomme vejebaad ved siden af vaegten, og vaegten nulstillet */
        parker: function (bord, baad) {
            var vaegt = baad.paa || (baad.hjemPaa && baad.hjemPaa.plade);
            var pl = NK.PARKERING && NK.PARKERING.baad;
            if (!vaegt || !vaegt.kan.vaegt || !pl || !B.tom(baad)) return;
            baad.paa = null;
            baad.hjemPaa = null;
            var t = baad.type;
            baad.hjem = { x: pl.x - t.b / 2 + baad.anker.x, y: pl.y - t.h + baad.anker.y, v: 0 };
            vaegt.tara = bord.masseePaa(vaegt);
        },

        /* Petriskaalen er stillet paa vaegten (haendelsen »plade«) */
        vedPlade: function (gg, side) {
            var bord = side.bord();
            if (!gg || gg !== bord.g.skaal || !gg.paa || !gg.paa.kan.vaegt) return null;
            if (M.beregnet()) { side.besked(T("beregnet"), "info"); return null; }
            if (B.volumen(gg) > 0.05) { side.besked(T("vaad"), "advarsel"); return null; }
            var m = M.visning(bord, gg.paa);
            var id = B.toerstof(gg) > B.TOER_MIN ? "mRest" : "mSkaal";
            M.aflaest[id] = m;
            var post = M.journal.noter(id, m, bord);
            side.besked(T(id).replace("{m}", komma(m, 2)), "gjort");
            return post;
        },

        /* Oejebliksbilledet ved en vejning (se hovedet). Vejebaadens plads
           paa vaegten er dens hjem, foer den stilles til side; en anden
           haeldning fra den - efter at den er stillet til side - beholder
           pladsen fra den foerste. */
        billede: function (id, bord) {
            var g = bord.g;
            if (id === "mChips") {
                var bd = g.baad, paaV = bd && bd.hjemPaa && bd.hjemPaa.plade && bd.hjemPaa.plade.kan.vaegt;
                var foer = M.journal.billede("mChips");
                var p = paaV && bd.hjem ? { x: bd.hjem.x, y: bd.hjem.y, v: bd.hjem.v || 0 } : (foer && foer.baad) || null;
                return p ? { baad: p } : null;
            }
            if (id !== "mSkaal" && id !== "mRest") return null;
            var s = g.skaal;
            if (!s || !s.indhold) return null;
            /* Den plads, den er stillet paa: haendelsen »plade« kommer, mens
               den stadig er paa vej derhen (bord.paaPlade) */
            var o = B.samlet(s), q = s.paa && s.hjem ? s.hjem : s.p;
            return {
                skaal: {
                    navn: s.navn, p: { x: q.x, y: q.y, v: q.v || 0 },
                    opl: NK.Stof.opskrift(s.indhold),
                    lag: s.lag ? NK.Stof.opskrift(s.lag) : null,
                    fase2: s.fase2 ? NK.Stof.opskrift(s.fase2) : null
                },
                fedt: NK.Stof.gram(o, "fedt") + NK.Stof.gram(o, "fedt(s)"),
                salt: o.n["Na+"] || 0
            };
        }
    };

    /* ----- Journalen »fedt« --------------------------------------------- */
    M.journal = NK.Journal.lav({
        id: "fedt",
        kraevede: ["mChips", "mSkaal", "mRest", "procent"],
        /* Maalingerne bedoemmes mod det, vaegten viste */
        facit: function (id) { return M.aflaest[id]; },
        tolerance: 0.006,
        billede: function (id, bord) { return M.billede(id, bord); },
        poster: {
            mChips: { navn: "m(chips)", enhed: "g", dec: 2, tal: true },
            mSkaal: { navn: "m(tom petriskål)", enhed: "g", dec: 2, tal: true },
            mRest: { navn: "m(petriskål med rest)", enhed: "g", dec: 2, tal: true },
            procent: {
                enhed: "%", dec: 1,
                af: ["mChips", "mSkaal", "mRest"],
                facit: function (m, s, r) { return fedtprocent(m, s, r); },
                /* Den gamles: 0,15 procentpoint eller 1 % */
                tolerance: { rel: 0.01, abs: 0.15 },
                fejl: [
                    { id: "broek", udtryk: function (m, s, r, f) { return f / 100; }, tolerance: { abs: 0.0051, rel: 0.02 } },
                    { id: "gram", udtryk: function (m, s, r) { return mFedt(s, r); }, tolerance: 0.02 },
                    { id: "skaal", udtryk: function (m, s, r) { return [r / m * 100, s / m * 100]; }, tolerance: 3 },
                    { id: "skaal", udtryk: function (m, s, r) { return r / m; }, tolerance: 0.05 },
                    { id: "omvendt", udtryk: function (m, s, r) { var x = mFedt(s, r); return x > 0.001 ? m / x * 100 : null; },
                      tolerance: function (x) { return Math.max(2, x / 100); } },
                    { id: "omvendt", udtryk: function (m, s, r) { var x = mFedt(s, r); return x > 0.001 ? m / x : null; }, tolerance: 0.1 }
                ]
            }
        }
    });

    /* Ordene fra tekst.js skrives ind i posterne */
    (function () {
        var b = BT(), P = M.journal.valg.poster;
        P.procent.hint = b.hint;
        P.procent.tom = b.tom;
        P.procent.fejl.forEach(function (f) { f.hint = b[f.id]; });
        Object.keys(b.navn).forEach(function (id) { if (P[id] && id !== "procent") P[id].navn = b.navn[id]; });
    }());

    /* ----- Resultaterne af flere forsoeg (se hovedet) ------------------- */
    function noegle() {
        return "nk-sc69-resultater" + (/[?&]proeve/.test(window.location.search) ? "-proeve" : "");
    }
    function hentResultater() {
        try {
            var v = JSON.parse(window.localStorage.getItem(noegle()));
            if (Array.isArray(v)) return v;
        } catch (e) { /* file:// eller privat browsing */ }
        return [];
    }
    function gemResultater() {
        try { window.localStorage.setItem(noegle(), JSON.stringify(M.resultater)); } catch (e) { /* som ovenfor */ }
    }
    M.resultater = hentResultater();

    /* Forsoegets oploesningsmiddel, som baegerglasset havde det (serie.js) */
    function midl(side) {
        return NK.SERIE && NK.SERIE.forsoegetsMidl ? NK.SERIE.forsoegetsMidl(side.bord()) : "ingen";
    }

    /* Fedtindholdet er fundet: det skrives i listen, med elevens egne tal */
    M.noterResultat = function (side) {
        var J = M.journal, p = fedtprocent(J.svar("mChips"), J.svar("mSkaal"), J.svar("mRest"));
        if (!isFinite(p)) return null;
        var r = { nr: M.resultater.length + 1, midl: midl(side), procent: afrund(p, 1) };
        M.resultater.push(r);
        gemResultater();
        M.visResultater();
        return r;
    };

    /* Branden: forsoeget har intet resultat */
    M.noterBrand = function (side) {
        var r = { nr: M.resultater.length + 1, midl: midl(side), procent: null, brand: true };
        M.resultater.push(r);
        gemResultater();
        M.visResultater();
        return r;
    };

    M.rydResultater = function () {
        M.resultater = [];
        gemResultater();
        M.visResultater();
    };

    /* Listen under beregningen */
    M.visResultater = function () {
        var el = document.getElementById("resultater");
        if (!el) return;
        var RT = NK.TEKST.resultater, liste = M.resultater;
        el.hidden = !liste.length;
        el.innerHTML = "";
        if (!liste.length) return;
        var h = document.createElement("h3");
        h.textContent = RT.titel;
        el.appendChild(h);
        var ul = document.createElement("ul");
        liste.forEach(function (r) {
            var li = document.createElement("li");
            var m = RT.midler[r.midl] || r.midl;
            li.textContent = (r.brand ? RT.brand : RT.raekke).replace("{n}", r.nr).replace("{midl}", m)
                .replace("{p}", r.procent === null ? "" : komma(r.procent, 1));
            if (r.brand) li.className = "brand";
            ul.appendChild(li);
        });
        el.appendChild(ul);
        var b = document.createElement("button");
        b.type = "button";
        b.className = "knap lille";
        b.textContent = RT.ryd;
        b.addEventListener("click", function () { M.rydResultater(); });
        el.appendChild(b);
    };

    M.komma = komma;
    M.fedtprocent = fedtprocent;
    NK.REGNEVINDUE.tal(M);
    NK.MAALING = M;
}());
