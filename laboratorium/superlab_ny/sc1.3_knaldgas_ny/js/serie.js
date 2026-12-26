/* =====================================================================
   serie.js - sc1.3 som tegneserie

   Rammen staar i ../../laboratoriet/js/tegneserie.js: ruden, udsnittet af
   tegnebordet, oejebliksbilledet, pilen, etiketten og skemaet. Her staar
   kun, HVILKE ruder sc1.3 har, og ordene staar i js/tekst.js under
   noeglen "serie".

   Den gamle sc1.3 havde ingen tegneserie. Ruderne er forsoegets egne
   iagttagelser: det foerste glas, der blev fyldt, det kraftigste knald og
   duggen bagefter, to blandinger med overskud af hver sin gas, de rene
   gasser, der ikke knalder, og en blanding med luft i, hvis den blev
   antaendt. Et uheld faar sin roede rude, som i de andre forsoeg - ogsaa
   paaskeaegget, glasset, der knaekkede ved det kraftigste knald (K7's
   tredje session). Til sidst grafen og et resultatskema for alle syv.

   To slags kilder:

     * journalen »knald« (js/maaling.js): hver af de syv blandinger har
       sin post med lydstyrken og et oejebliksbillede - mL H2, mL O2,
       styrken og energien. Det, der skete i glasset, regnes af verden:
       ruden laegger blandingen i et gasrum og antaender det
       (Stof.antaend), saa vandet, der blev dannet, og det, der var
       tilbage, er motorens tal og ikke nogen skrevet i forvejen.
     * oejeblikkene her i filen: glassets gas, da det foerste gang var
       fuldt (forloebets udloeser »se_fuldt« kalder SE), og det foerste
       knald med luft i (app.js kalder KNALD ved haendelsen, for en
       blanding med luft i noteres ikke i journalen). Hvor glasset var,
       da vandet loeb ud paa bordet, og blandingen i knaldet, der
       knaekkede det, husker bordet selv (bord.oejeblik, M40).

   Glasset staar tilbage i karret, fyldt med vand, laenge foer tegneserien
   aabnes. Derfor tegnes hver rude af en loesreven kopi af glasset med den
   gemte gas i - aldrig af bordet, som det ser ud nu.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var TS = NK.Tegneserie;
    var St = NK.Stof, T = NK.Tegning;

    var TEK = NK.TEKST.serie || {};
    var R = TEK.ruder || {};
    var E = TEK.etiketter || {};
    var ALT = TEK.alt || {};
    var K = TEK.skema || {};

    var H2 = "H2(g)", O2 = "O2(g)", N2 = "N2(g)";
    var FULD = 60;
    var STUE = 20;

    /* Blandingerne, ruderne tager fra journalen: den bedste, de to med
       overskud af hver sin gas (begge 50 %, 30 mL tilbage) og de rene */
    var BEDST = "40:20", MEGET_H2 = "50:10", MEGET_O2 = "20:40", RENT_H2 = "60:0", RENT_O2 = "0:60";

    /* Farverne paa etiketterne: gassernes egne fra tegningen og knaldets gule */
    var GUL = "#f2c53d", ROED = "#f0918a", GRAA = "#c8ced6";

    /* ----- Tal og ord ------------------------------------------------------ */
    function komma(x, n) {
        return (Math.round(x * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n).replace(".", ",");
    }
    /* Et rumfang: 30 og ikke 30,0, men 6,3 */
    function ml(V) {
        return Math.abs(V - Math.round(V)) < 0.05 ? String(Math.round(V)) : komma(V, 1);
    }
    function saet(t, v) {
        t = t || "";
        Object.keys(v).forEach(function (k) { t = t.split("{" + k + "}").join(String(v[k])); });
        return t;
    }
    function formel(navn) { return St.stof(navn).formel; }

    /* ----- Verdens tal for en blanding --------------------------------------
       Blandingen laegges i et gasrum og antaendes (Stof.antaend): det er den
       samme regning, bordet gjorde, da det knaldede. */
    function rumAf(h, o, luft) {
        var rum = St.gasrum({ T: STUE });
        St.gasTil(rum, H2, h);
        St.gasTil(rum, O2, o);
        if (luft) St.gasTil(rum, "luft", luft);
        return rum;
    }
    function efterKnald(h, o) {
        var rum = rumAf(h, o);
        var res = St.antaend(rum);
        return {
            rum: rum,
            vand: res.fortaettet.H2O || 0,                     /* µmol */
            mg: (res.fortaettet.H2O || 0) * 18.015e-3,
            h: St.gasMl(rum, H2),
            o: St.gasMl(rum, O2),
            energi: res.energi
        };
    }
    /* Blandingen i en journalpost: »40:20« er 40 mL H2 og 20 mL O2 */
    function blandingAf(id) {
        var d = String(id).split(":");
        return { h: +d[0], o: +d[1] };
    }

    /* ----- Oejeblikkene ----------------------------------------------------
       Gemmes én gang hver og ryddes med bordet (js/app.js). De gemmes med
       forloebet (M6), saa tegneserien ikke staar tom efter en
       genindlaesning. */
    var OEJEBLIKKE = {};

    function gasKopi(n) {
        var ud = {};
        Object.keys(n || {}).forEach(function (s) { ud[s] = n[s]; });
        return ud;
    }

    /* Glassets gas og vand lige nu (forloebets udloeser »se_fuldt«). Kun
       mens glasset staar i karret: er det allerede loeftet, er det ikke
       glasset i karret, ruden skal vise. */
    function se(navn, bord) {
        bord = bord || (NK.Side.nu && NK.Side.nu.bord());
        var gg = bord && bord.g.glas;
        if (!gg || !gg.gasrum || !gg.iKar || OEJEBLIKKE[navn]) return null;
        OEJEBLIKKE[navn] = { n: gasKopi(gg.gasrum.n), T: gg.gasrum.T, vand: gg.vand || 0 };
        return OEJEBLIKKE[navn];
    }

    /* Et knald (haendelsen fra bordet, js/app.js). Journalen noterer kun de
       syv blandinger; det foerste knald med luft i gemmes her, for det er
       dét, der sker, naar glasset loeftes for tidligt. */
    function knald(data) {
        if (OEJEBLIKKE.luft || !data || !data.foer || !data.foer.n) return null;
        var n = data.foer.n, Vm = St.molrumfang(STUE);
        if (!((n[N2] || 0) * Vm > 0.5)) return null;
        OEJEBLIKKE.luft = { n: gasKopi(n), styrke: data.styrke, energi: data.energi };
        return OEJEBLIKKE.luft;
    }

    /* ----- Kopierne ------------------------------------------------------- */

    /* Glassets plads i karret: aabningen paa hyldens hul */
    function iKarret(bord) {
        var m = bord.karMaal(bord.g.kar);
        return { x: m.hulX, y: m.hylde, v: 0 };
    }

    /* Flammens top og glassets plads i den (bord.antaend): aabningen 26
       over flammepunktet */
    function flamme(bord) {
        var br = bord.g.braender, t = br.type;
        return { x: br.p.x - br.anker.x + t.flammePunkt.x, y: br.p.y - br.anker.y + t.flammePunkt.y };
    }
    function vedFlammen(bord) {
        var f = flamme(bord);
        return { x: f.x, y: f.y - 26, v: 0 };
    }

    /* Maaleglasset paa hovedet med en gas i og resten vand - eller uden
       vand, naar det er oppe af karret (valg.vand: 0) */
    function glasSom(bord, n, p, valg) {
        valg = valg || {};
        var gg = bord.g.glas;
        if (!gg) return null;
        var k = TS.kopi(gg, p);
        k.gasrum = St.gasrum({ T: STUE, umol: n });
        var V = St.gasMl(k.gasrum);
        k.vand = valg.vand !== undefined ? valg.vand : Math.max(0, gg.type.maks - V);
        k.dug = valg.dug || 0;
        if (valg.front !== undefined) { k.front = valg.front; k.frontAlfa = 1; }
        return k;
    }

    function braender(bord, taendt) {
        var k = TS.kopi(bord.g.braender);
        if (k) k.taendt = !!taendt;
        return k;
    }

    /* Aabningens punkt paa tegnebordet */
    function aabning(k) {
        return NK.tilVerden(k.p, k.anker, k.type.b / 2, k.type.h);
    }

    /* En etiket over glasset, i rudens pixels */
    function over(ctx, pt, k, tekst, farve) {
        var q = pt(k.p.x, k.p.y - k.anker.y - 14);
        TS.etiket(ctx, tekst, q.x, Math.max(14, q.y), { farve: farve || GRAA });
    }

    /* Knaldet, som bord.knald laver det, er rammens (TS.knald, M37) */

    /* ----- Ruderne -------------------------------------------------------- */
    function ruder(bord) {
        var J = NK.MAALING.journal;
        var ud = [];
        ud.push(rudeFuldt(bord));
        ud.push(rudeKnald(bord, J));
        ud.push(rudeDug(bord, J));
        ud.push(rudeOverskud(J));
        ud.push(rudeIngen(bord, J));
        ud.push(rudeLuft(bord));
        uheldsruder(bord).forEach(function (r) { ud.push(r); });
        ud.push(rudeGraf(J));
        ud.push(rudeSkema(J));
        return ud;
    }

    /* 1. Gas over vand: flaskerne, slangerne og karret med det foerste
       glas, der blev fyldt. Gassen har skubbet vandet ud; den sidste boble
       er oppe, og stregerne viser, hvor meget der er. */
    function rudeFuldt(bord) {
        var o = OEJEBLIKKE.fuldt;
        if (!o || !bord.g.kar) return null;
        var g = glasSom(bord, o.n, iKarret(bord));
        var kar = TS.kopi(bord.g.kar);
        var h2 = TS.kopi(bord.g.h2), o2 = TS.kopi(bord.g.o2);
        if (!g || !kar) return null;
        var gasser = [H2, O2].filter(function (s) { return St.gasMl(g.gasrum, s) > 0.5; });
        kar.slanger = bord.slangerTil(bord.g.kar).map(function (s) {
            return { sti: s.sti, flow: 0, farve: s.farve };
        });
        var tekstGas = gasser.map(function (s) { return saet(TEK.gas, { v: ml(St.gasMl(g.gasrum, s)), formel: formel(s) }); }).join(TEK.og || " og ");
        var ting = [h2, o2, g, kar].filter(function (k) { return !!k; });
        /* Udsnittet er karret og glasset; flaskerne staar i kanten, og
           slangerne kommer ind fra dem */
        return {
            tekst: saet(R.fuldt, { gasser: tekstGas }),
            froe: 1,
            udsnit: TS.omkring([g, kar], 34),
            ting: ting,
            oven: function (ctx, pt) {
                over(ctx, pt, g, gasser.map(function (s) {
                    return saet(TEK.gas, { v: ml(St.gasMl(g.gasrum, s)), formel: formel(s) });
                }).join(E.plus || " + "), GUL);
            },
            alt: ALT.fuldt
        };
    }

    /* 2. Det kraftigste knald: 40 mL H2 og 20 mL O2 i flammen, lige efter
       antaendingen - flammefronten farer op gennem glasset, og knaldet
       staar ud af aabningen */
    function rudeKnald(bord, J) {
        var p = J.post(BEDST);
        if (!p || !bord.g.braender) return null;
        var b = blandingAf(BEDST), styrke = Number(p.svar) / 100;
        var foer = rumAf(b.h, b.o);
        var g = glasSom(bord, foer.n, vedFlammen(bord), { vand: 0, front: 0.55 });
        var br = braender(bord, true);
        var ting = [br, g];
        var e = efterKnald(b.h, b.o);
        return {
            tekst: saet(R.knald, { h: b.h, o: b.o, styrke: p.svar, energi: Math.round(e.energi) }),
            froe: 2,
            udsnit: TS.omkring(ting, 60),
            ting: ting,
            tegn: function (ctx) { TS.knald(ctx, aabning(g), styrke); },
            oven: function (ctx, pt) { over(ctx, pt, g, saet(E.knald, { styrke: p.svar }), GUL); },
            alt: ALT.knald
        };
    }

    /* 3. Duggen: det samme glas bagefter. Vandet er det, antaendingen
       dannede, og gassen er det, der var tilbage, og luft */
    function rudeDug(bord, J) {
        var p = J.post(BEDST);
        if (!p || !bord.g.braender) return null;
        var b = blandingAf(BEDST), e = efterKnald(b.h, b.o);
        var rum = St.gasrum({ T: STUE, umol: e.rum.n });
        St.gasTil(rum, "luft", FULD - St.gasMl(rum));
        var g = glasSom(bord, rum.n, vedFlammen(bord), { vand: 0, dug: e.vand });
        var ting = [braender(bord, true), g];
        return {
            tekst: saet(R.dug, { mg: Math.round(e.mg) }),
            froe: 3,
            udsnit: TS.omkring(ting, 60),
            ting: ting,
            oven: function (ctx, pt) {
                var t = g.type, midt = pt(g.p.x, g.p.y - g.anker.y + t.h * 0.45);
                var s = pt(g.p.x + t.b, g.p.y).x - pt(g.p.x, g.p.y).x;
                TS.lup(ctx, midt.x, midt.y, s * 1.35, GUL);
                TS.etiket(ctx, E.dug, midt.x + s * 1.35 + 8, midt.y, { justering: "left", farve: GUL });
            },
            alt: ALT.dug
        };
    }

    /* 4. Overskud: 50 : 10 og 20 : 40 paa en tavle. Hver gas er en soejle:
       svag for det, der var i glasset, fuld for det, der var tilbage. Begge
       giver 50 % og har 30 mL tilbage - af hver sin gas. */
    function rudeOverskud(J) {
        var pa = J.post(MEGET_H2), pb = J.post(MEGET_O2);
        if (!pa || !pb) return null;
        var a = blandingAf(MEGET_H2), b = blandingAf(MEGET_O2);
        var ea = efterKnald(a.h, a.o), eb = efterKnald(b.h, b.o);
        var rest = Math.max(ea.h + ea.o, eb.h + eb.o);
        function soejle(ctx, y, navn, foer, efter, farve) {
            var x0 = 44, b0 = 150;
            TS.etiket(ctx, navn, 16, y, { justering: "left", font: "700 12px 'Segoe UI', sans-serif", farve: farve });
            ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
            NK.rundtRekt(ctx, x0, y - 6, b0, 12, 6);
            ctx.fill();
            if (foer > 0.05) {
                ctx.globalAlpha = 0.28;
                ctx.fillStyle = farve;
                NK.rundtRekt(ctx, x0, y - 6, Math.max(12, b0 * foer / FULD), 12, 6);
                ctx.fill();
                ctx.globalAlpha = 1;
            }
            if (efter > 0.05) {
                ctx.fillStyle = farve;
                NK.rundtRekt(ctx, x0, y - 6, Math.max(12, b0 * efter / FULD), 12, 6);
                ctx.fill();
            }
            TS.etiket(ctx, saet(E.foerEfter, { f: ml(foer), e: ml(efter) }), 290, y, { justering: "right", font: "600 12px 'Segoe UI', sans-serif" });
        }
        function blok(ctx, y0, bl, e, svar) {
            TS.etiket(ctx, saet(E.blanding, { h: bl.h, o: bl.o, s: svar }), 16, y0, { justering: "left", farve: GUL });
            soejle(ctx, y0 + 28, E.h2, bl.h, e.h, T.GASFARVE[H2]);
            soejle(ctx, y0 + 54, E.o2, bl.o, e.o, T.GASFARVE[O2]);
        }
        return {
            tekst: saet(R.overskud, { h1: a.h, o1: a.o, s1: pa.svar, h2: b.h, o2: b.o, s2: pb.svar, rest: ml(rest) }),
            ren: true,
            froe: 4,
            oven: function (ctx) {
                blok(ctx, 22, a, ea, pa.svar);
                blok(ctx, 118, b, eb, pb.svar);
                TS.etiket(ctx, E.foerEfterForklaring, 150, 204, { font: "600 11px 'Segoe UI', sans-serif", farve: GRAA });
            },
            alt: ALT.overskud
        };
    }

    /* 5. De rene gasser: glasset med rent H2 i flammen, og der sker intet */
    function rudeIngen(bord, J) {
        var ph = J.post(RENT_H2), po = J.post(RENT_O2);
        if (!ph || !po || !bord.g.braender) return null;
        var b = blandingAf(RENT_H2);
        var g = glasSom(bord, rumAf(b.h, b.o).n, vedFlammen(bord), { vand: 0 });
        var ting = [braender(bord, true), g];
        return {
            tekst: R.ingen,
            froe: 5,
            udsnit: TS.omkring(ting, 60),
            ting: ting,
            oven: function (ctx, pt) { over(ctx, pt, g, E.intet, GRAA); },
            alt: ALT.ingen
        };
    }

    /* 6. Luft i glasset: glasset blev loeftet, foer det var fuldt, og det
       knaldede alligevel - svagere - men blandingen taeller ikke. Kun hvis
       det skete. Roed: det er en fejl i fremgangsmaaden. */
    function rudeLuft(bord) {
        var o = OEJEBLIKKE.luft;
        if (!o || !bord.g.braender) return null;
        var rum = St.gasrum({ T: STUE, umol: o.n });
        var g = glasSom(bord, rum.n, vedFlammen(bord), { vand: 0, front: o.styrke > 0 ? 0.55 : undefined });
        var ting = [braender(bord, true), g];
        var luft = St.gasMl(rum, N2) / St.LUFT[N2];
        var pct = Math.round((o.styrke || 0) * 100);
        return {
            tekst: saet(R.luft, { luft: ml(luft), styrke: pct }),
            fejl: true,
            froe: 6,
            udsnit: TS.omkring(ting, 60),
            ting: ting,
            tegn: o.styrke > 0 ? function (ctx) { TS.knald(ctx, aabning(g), o.styrke); } : undefined,
            oven: function (ctx, pt) { over(ctx, pt, g, E.luft + "  " + saet(E.knald, { styrke: pct }), ROED); },
            alt: ALT.luft
        };
    }

    /* 7. Uheldene: én roed rude for hvert. Rammen tegner dem
       (TS.uheldsruder i ../../laboratoriet/js/tegneserie.js, M37) og
       kender glasset, der opsamler: vandet paa bordet, hvor glasset blev
       holdt, flammen, der gik ud, og knaldet, der knaekkede det, med
       gassen i knaldet i teksten ({H2(g)} og {O2(g)}). Bordet husker
       oejeblikket selv (bord.oejeblik, M40). Her staar kun, at Kemichael
       staar i 0,8, og at pytten er 40 bred og daekket 0,85. */
    function uheldsruder(bord) {
        return TS.uheldsruder(bord, {
            tekster: TEK,
            figur: 0.8,
            pyt: { rx: 40, alfa: 0.85 }
        });
    }

    /* 8. Grafen i en bred rude: den samme som i panelet (M9) */
    function rudeGraf(J) {
        var def = NK.MAALING.graf();
        if (!def) return null;
        var bedst = null;
        J.svarede().forEach(function (id) { if (!bedst || Number(J.svar(id)) > Number(J.svar(bedst))) bedst = id; });
        var b = blandingAf(bedst);
        return {
            tekst: saet(R.graf, { bedst: saet(K.blanding, { h: b.h, o: b.o }) }),
            bred: true,
            ren: true,
            froe: 8,
            oven: function (ctx, pt, m) { NK.Graf.tegnPaa(ctx, m.b, m.h, def); },
            alt: ALT.graf
        };
    }

    /* 9. Resultatskemaet: alle syv, med verdens tal for vandet og det, der
       var tilbage. Lydstyrken er den maalte. */
    function rudeSkema(J) {
        var raekker = [K.hoved || []];
        NK.MAALING.BLANDINGER.forEach(function (id) {
            var b = blandingAf(id), p = J.post(id);
            var celle = saet(K.blanding, { h: b.h, o: b.o });
            if (!p) { raekker.push([celle, K.ikke || "", "", ""]); return; }
            var e = efterKnald(b.h, b.o);
            var rest = [H2, O2].filter(function (s) { return St.gasMl(e.rum, s) > 0.5; })
                .map(function (s) { return saet(K.tilbage, { v: ml(St.gasMl(e.rum, s)), formel: formel(s) }); });
            raekker.push([
                celle,
                saet(K.procent, { v: p.svar }),
                saet(K.mg, { v: komma(e.mg, 1) }),
                rest.length ? rest.join(TEK.og || " og ") : (K.intet || "")
            ]);
        });
        var alle = J.faerdig();
        return {
            tekst: K.titel || "",
            uden: true,
            bred: true,
            dom: function (div) {
                div.appendChild(TS.tabel(raekker));
                var p = document.createElement("p");
                p.textContent = alle ? (K.konklusion || "") : (K.konklusionUden || "");
                div.appendChild(p);
            }
        };
    }

    NK.SERIE = {
        OEJEBLIKKE: OEJEBLIKKE,
        se: se,
        knald: knald,
        efterKnald: efterKnald,
        nulstil: function () { Object.keys(OEJEBLIKKE).forEach(function (n) { delete OEJEBLIKKE[n]; }); },
        ruder: ruder
    };
}());
