/* =====================================================================
   _selvtest_t28.js - faelles paastande til selvtestene (runde T28c, 5. dec. 2026)

   Udviklerværktøj. Indgår ikke i animationerne. Hentes af _selvtest.html i
   animationerne på opgavemotor.js og tjekker reglerne fra 5. dec. 2026:
   highscoren på sin egen fane med Spil på tid og Øv uden tid (R26),
   ekstraopgaver og spørgsmålsloftet (R14), slutfejringen (R30), Nulstil alt
   (R31), og at fanerne kan være i toplinjen.

   NK_T28(W, o, paastand, overskrift)
     W        vinduet med animationen (iframe)
     o.M      motorerne pr. fane ({ kar: ..., spil: ... })
     o.lister opgaverne pr. fane
     o.faner  fanernes navne i rækkefølge (highscorefanen hedder "spil")
     o.runde  function (m, ok): én runde i spillet, rigtigt eller forkert
     o.loft   evt. { fane: tal } for faner, der må have flere spørgsmål

   Skyderen Hjælpetrin (27. dec. 2026): har en fane regnSelv.hjaelpetrin, spilles hver af
   dens opgaver igennem i begge stillinger med rigtige svar. Der skal være færre skridt med
   hjælpetrin fra, så eleven ikke bliver snydt. Der er intet at sætte op i animationen.
   ===================================================================== */
window.NK_T28 = function (W, o, paastand, overskrift) {
    var NK = W.NK, d = W.document, OM = NK.Opgavemotor, M = o.M, lister = o.lister;
    var faglige = o.faner.filter(function (f) { return f !== "spil"; });
    var spil = o.faner.indexOf("spil") >= 0;
    function frem(m, sek) { for (var t = 0; t < sek; t += 0.05) m.opdater(0.05); }
    function fjernSlut() { var l = d.querySelectorAll(".om-slutlag"); for (var q = 0; q < l.length; q++) l[q].parentNode.removeChild(l[q]); }
    /* Løs opgave i med hint og Vis svaret (virker for alle trintyper) */
    function visSvaret(m, i) {
        m.aabn(i, true); m.opdater(0.05);
        var opg = m.opg[i];
        /* Regn selv (R33, 19. dec. 2026): hint og Vis svaret felt for felt, til tavlen er fuld */
        if (m.regnAktiv) {
            for (var r = 0; r < 200 && m.tilstand === "trin"; r++) m.hjaelpKlik();
            for (r = 0; r < 2000 && m.tilstand !== "bliv"; r++) m.opdater(0.05);
            return;
        }
        for (var j = 0; j < opg.trin.length; j++) {
            var t = opg.trin[j], w;
            for (var k = 0; k < 4; k++) m.hjaelpKlik();
            /* En linje paa tavlen (trinvis, 20. dec. 2026) har flere skridt med hver sine hint */
            for (k = 0; t.type === "tavle" && k < 200 && m.tilstand === "trin"; k++) { m.opdater(0.05); m.hjaelpKlik(); }
            if (t.type === "handling" && !t.erSvar) { for (w = 0; w < 2000 && m.trin() === t && m.nr === i; w++) m.opdater(0.05); continue; }
            for (w = 0; w < 2000 && m.tilstand !== "bliv"; w++) m.opdater(0.05);
            if (j < opg.trin.length - 1) m.videre();
        }
    }
    var rekKey = null;

    /* ----- Skyderen Hjælpetrin (27. dec. 2026) ------------------------------------------- */
    /* Ligger svaret paa en brik (formelbrikker.js), er det brikkens navn og ikke facitteksten, der skal i feltet */
    function rigtigtSvar(m, f) {
        var facit = m.regnFacit(f);
        if (f.slags !== "formel" || typeof f.tjek !== "function" || f.tjek(facit, m.sim) === true) return facit;
        var valg = [];
        Array.prototype.forEach.call(m.lag.querySelectorAll("[data-svarfelt], [data-brik]"), function (e) {
            if (e.hasAttribute("data-brik")) valg.push(e.getAttribute("data-brik"));
            else if (e.getAttribute("data-svarfelt") === f.id) valg.push(e.getAttribute("data-v"));
        });
        valg = valg.filter(function (v) { return f.tjek(v, m.sim) === true; });
        return valg.length ? valg[0] : facit;
    }
    /* Et skridt er ét tryk på Indsend svar eller Beregn. Handlinger i scenen tælles ikke med */
    function taelSkridt(m, i, maade) {
        W.localStorage.setItem(m.opt.regnSelv.gem, maade);
        m.status = {}; m.aabn(i, true); m.opdater(0.05);
        var opg = m.opg[i], n = 0, fejl = "", w, k;
        for (var r = 0; r < 400 && !fejl; r++) {
            for (w = 0; w < 4000 && (m.tilstand === "film" || m.sim.iGang()); w++) m.opdater(0.05);
            if (m.tilstand === "bliv") {
                if (m.regnAktiv || m.trinNr >= opg.trin.length - 1) break;
                m.videre(); m.opdater(0.05);
                continue;
            }
            var t = m.trin(), foer = Object.keys(m.regnSt.ok).length;
            if (t.type === "handling" && !t.erSvar) {
                for (k = 0; k < 4 && m.trin() === t; k++) m.hjaelpKlik();
                for (w = 0; w < 4000 && m.tilstand === "trin" && m.trin() === t; w++) m.opdater(0.05);
                continue;
            }
            n++;
            if (t.type === "regn" || t.type === "tavle") {
                m.regnGruppe().forEach(function (f) { if (!(f.id in m.regnSt.ok)) m.regnSt.udkast[f.id] = rigtigtSvar(m, f); });
                m.regnVis();
                m.indsend();
                if (Object.keys(m.regnSt.ok).length <= foer) fejl = "de rigtige svar godtages ikke: " + m.eBesked.textContent;
            } else {
                for (k = 0; k < 5 && m.tilstand === "trin" && m.trin() === t; k++) m.hjaelpKlik();
                if (m.tilstand === "trin" && m.trin() === t) fejl = "trinet kan ikke løses";
            }
        }
        if (m.tilstand !== "bliv" && !fejl) fejl = "opgaven bliver ikke løst";
        return { n: n, fejl: fejl };
    }
    var medSkyder = faglige.filter(function (f) { return M[f].opt.regnSelv && M[f].opt.regnSelv.hjaelpetrin; });
    if (medSkyder.length) overskrift("Skyderen Hjælpetrin: færre skridt, når den er slået fra");
    medSkyder.forEach(function (f) {
        var m = M[f], gem = m.opt.regnSelv.gem, regn = lister[f].filter(function (x) { return x.regn; });
        NK.visFane("fane-" + f);
        lister[f].forEach(function (x, i) {
            if (!x.regn) return;
            var til = taelSkridt(m, i, "trin"), fra = taelSkridt(m, i, "regn");
            paastand(f + ", " + x.navn + ": " + til.n + " skridt med hjælpetrin og " + fra.n + " uden", !til.fejl && !fra.fejl && fra.n < til.n, til.fejl || fra.fejl || fra.n + " mod " + til.n);
        });
        W.localStorage.removeItem(gem);
        m.status = {};
        paastand(f + ": den første opgave begynder med hjælpetrin og de næste uden", regn.every(function (x, q) { return x.maade || m.maadeFor(lister[f].indexOf(x)) === (q ? "regn" : "trin"); }));
        var i0 = lister[f].indexOf(regn[0]), knap;
        m.aabn(i0, true); m.opdater(0.05);
        knap = m.eMaade.querySelector("[role=switch]");
        paastand(f + ": skyderen er synlig, hedder Hjælpetrin og er slået til", !m.eMaade.hidden && !!knap && knap.textContent === "Hjælpetrin" && knap.getAttribute("aria-checked") === "true", m.eMaade.textContent);
        knap.click(); m.opdater(0.05);
        paastand(f + ": et klik slår hjælpetrin fra, og valget huskes", m.regnAktiv && knap.getAttribute("aria-checked") === "false" && W.localStorage.getItem(gem) === "regn", W.localStorage.getItem(gem));
        /* Et skift midt i en opgave bevarer det, eleven har skrevet: et svar i den første gruppe og et halvt i den næste */
        var g = m.regnGruppe(), f0 = g[0], f1 = g[g.length - 1];
        m.regnSt.udkast[f0.id] = m.regnFacit(f0); m.regnSt.udkast[f1.id] = "12"; m.regnVis();
        knap.click(); frem(m, 0.1);
        var mid = m.regnSt.udkast[f0.id] && m.regnSt.udkast[f1.id] === "12" && !m.regnAktiv;
        knap.click(); frem(m, 0.1);
        paastand(f + ": et skift midt i en opgave bevarer det, eleven har skrevet", !!mid && m.regnAktiv && !!m.regnSt.udkast[f0.id] && m.regnSt.udkast[f1.id] === "12");
        W.localStorage.removeItem(gem);
        m.status = {}; m.aabn(0, true);
    });

    /* ----- Highscoren på sin egen fane (R26) ----------------------------------------- */
    if (spil) {
        overskrift("T28c. Highscoren på sin egen fane med Spil på tid og Øv uden tid (R26)");
        var mt = M.spil, sp = lister.spil[0].trin[0].spil, id = lister.spil[0].id, n, w;
        rekKey = "nk-rekord-" + sp.liste;
        NK.visFane("fane-spil");
        mt.status = {}; mt.aabn(0, true); mt.opdater(0.05);
        /* o.friFane: animationen har Fri leg som sin egen fane efter Highscore (R18) */
        var kn = d.querySelectorAll(".faneknap"), sidstK = kn[kn.length - (o.friFane ? 2 : 1)];
        if (o.friFane) paastand("Fri leg er den sidste fane", kn[kn.length - 1].getAttribute("data-fane") === "fane-fri" && /Fri leg/.test(kn[kn.length - 1].textContent));
        paastand("highscoren har sin egen fane uden opgaverække", lister.spil.length === 1 && !!mt.opt.spilfane && mt.liste.hidden && mt.trin().type === "spil");
        paastand(o.friFane ? "fanen hedder Highscore og står lige før Fri leg" : "fanen hedder Highscore og er den sidste", sidstK.getAttribute("data-fane") === "fane-spil" && /Highscore/.test(sidstK.textContent), sidstK.textContent);
        paastand("ingen faglig fane har et spil", faglige.every(function (f) { return lister[f].every(function (x) { return x.trin.every(function (t) { return t.type !== "spil"; }); }); }));
        var ms = M[faglige[faglige.length - 1]];
        paastand("den sidste faglige fane peger videre til Highscore", !!ms.opt.naeste && ms.opt.naeste.id === "fane-spil" && ms.opt.naeste.navn === "Highscore");
        paastand("startkortet har Spil på tid og Øv uden tid", mt.kVidere.textContent === "Spil på tid" && !mt.kAnden.hidden && mt.kAnden.textContent === "Øv uden tid", mt.kVidere.textContent + " | " + mt.kAnden.textContent);
        paastand("intet kan klikkes, før spillet er startet", !(sp.tillad || []).some(function (x) { return mt.tillad(x); }));
        mt.videre(); mt.opdater(0.05);
        paastand("Spil på tid: tidsbjælken kører, og scenen kan klikkes", mt.spil.fase === "spil" && !mt.spil.uden && !!mt.eBesked.querySelector(".om-bar") && (sp.tillad || []).some(function (x) { return mt.tillad(x); }));
        if (sp.runder === 1) {
            /* Ét forsøg ad gangen (runder: 1, 19. dec. 2026) */
            frem(mt, 2); o.runde(mt, true); frem(mt, 0.2);
            paastand("ét rigtigt forsøg på tid giver 300 til 1000 point, en rekord og en stjerne med det samme", mt.spil.fase === "slut" && mt.spil.score >= 300 && mt.spil.score <= 1000 && mt.spil.rekord >= mt.spil.score && mt.status[id] === "stjerne" && /✓ Rigtigt/.test(mt.eBesked.textContent), mt.spil.fase + " " + mt.spil.score);
            paastand("resultatet har tiden, og knapperne er Prøv igen og Øv uden tid", /Tid 0:02/.test(mt.kort.textContent) && mt.kVidere.textContent === "Prøv igen" && mt.kAnden.textContent === "Øv uden tid", mt.kort.textContent);
            var bedst = W.localStorage.getItem(rekKey);
            mt.videre(); mt.opdater(0.05); o.runde(mt, false); frem(mt, 0.2);
            paastand("et forkert forsøg giver 0 point, en forklaring og rører ikke rekorden", mt.spil.fase === "slut" && mt.spil.score === 0 && /Ikke rigtigt/.test(mt.eBesked.textContent) && mt.spil.dom.tekst.length > 15 && W.localStorage.getItem(rekKey) === bedst);
            mt.status = {}; mt.aabn(0, true); mt.anden(); mt.opdater(0.05);
            paastand("Øv uden tid: ingen tidsbjælke, og chippen siger Uden tid", mt.spil.uden && mt.spil.fase === "spil" && !mt.eBesked.querySelector(".om-bar") && /Uden tid/.test(mt.kort.textContent));
            frem(mt, 30);
            paastand("Øv uden tid: uret står stille", mt.spil.t === 0 && mt.spil.fase === "spil", mt.spil.t);
            o.runde(mt, true); frem(mt, 0.2);
            paastand("Øv uden tid giver ✓ Rigtigt uden point, rekord, liste og stjerne", mt.spil.fase === "slut" && mt.spil.dom.ok && mt.spil.score === 0 && W.localStorage.getItem(rekKey) === bedst && mt.status[id] !== "stjerne" && /ikke på listen/.test(mt.kort.textContent), mt.spil.fase + " " + mt.status[id]);
            paastand("efter øvelsen: Øv igen og Spil på tid", mt.kVidere.textContent === "Øv igen" && mt.kAnden.textContent === "Spil på tid", mt.kVidere.textContent + " | " + mt.kAnden.textContent);
        } else {
        for (n = 0; n < 10; n++) { o.runde(mt, true); for (w = 0; w < 80 && mt.spil.fase === "dom"; w++) mt.opdater(0.05); }
        paastand("ti rigtige på tid giver 500 til 1000 point og en rekord", mt.spil.fase === "slut" && mt.spil.rigtige === 10 && mt.spil.score >= 500 && mt.spil.score <= 1000 && mt.spil.rekord >= mt.spil.score, mt.spil.fase + " " + mt.spil.rigtige + " " + mt.spil.score);
        paastand("spillet på tid giver en stjerne", mt.status[id] === "stjerne", mt.status[id]);
        paastand("efter spillet: Prøv igen og Øv uden tid", mt.kVidere.textContent === "Prøv igen" && mt.kAnden.textContent === "Øv uden tid", mt.kVidere.textContent + " | " + mt.kAnden.textContent);
        var rekFoer = W.localStorage.getItem(rekKey), rekord = mt.spil.rekord;
        mt.status = {}; mt.aabn(0, true); mt.anden(); mt.opdater(0.05);
        paastand("Øv uden tid: ingen tidsbjælke, og chippen siger Uden tid", mt.spil.uden && mt.spil.fase === "spil" && !mt.eBesked.querySelector(".om-bar") && /Uden tid/.test(mt.kort.textContent));
        frem(mt, 30);
        paastand("Øv uden tid: uret står stille", mt.spil.t === 0 && mt.spil.fase === "spil", mt.spil.t);
        o.runde(mt, false); frem(mt, 3);
        paastand("Øv uden tid: et forkert svar forklares og venter på Næste", mt.spil.fase === "dom" && !mt.spil.dom.ok && !mt.kVidere.hidden && mt.spil.dom.tekst.length > 15, mt.spil.fase);
        mt.videre();
        for (n = 1; n < 10; n++) {
            o.runde(mt, true); frem(mt, 3);
            if (n === 1) paastand("Øv uden tid: et rigtigt svar giver ✓ Rigtigt uden point, og eleven trykker selv Næste", mt.spil.fase === "dom" && mt.spil.dom.ok && mt.spil.dom.p === 0 && /✓ Rigtigt/.test(mt.eBesked.textContent) && /Næste/.test(mt.kVidere.textContent), mt.spil.fase + " " + mt.kVidere.textContent);
            mt.videre();
        }
        paastand("Øv uden tid: 9 af 10 rigtige uden point, rekord og liste", mt.spil.fase === "slut" && mt.spil.rigtige === 9 && mt.spil.score === 0 && W.localStorage.getItem(rekKey) === rekFoer && mt.spil.rekord === rekord && /ikke på listen/.test(mt.kort.textContent), mt.spil.fase + " " + mt.spil.rigtige + " " + mt.spil.score);
        paastand("Øv uden tid giver ingen stjerne", mt.status[id] !== "stjerne", mt.status[id]);
        paastand("efter øvelsen: Øv igen og Spil på tid", mt.kVidere.textContent === "Øv igen" && mt.kAnden.textContent === "Spil på tid", mt.kVidere.textContent + " | " + mt.kAnden.textContent);
        }
        mt.status = {}; mt.aabn(0, true);
    }

    /* ----- Spørgsmålsloftet og ekstraopgaverne (R14, R29) ------------------------------ */
    overskrift("T28c. Spørgsmålsloftet og ekstraopgaverne (R14, R29)");
    faglige.forEach(function (f) {
        var m = M[f], obl = lister[f].filter(function (x) { return !x.frivillig; }), ek = lister[f].filter(function (x) { return x.frivillig; });
        var antal = obl.reduce(function (s, x) { return s + x.trin.filter(function (t) { return t.type !== "handling" || t.erSvar; }).length; }, 0);
        if (m.opt.bord) {
            /* Ved bordet vælger eleven: det obligatoriske er opgaverne før bordet og den største af bordets */
            var b = m.opt.bord, foer = lister[f].slice(0, b.fra), ved = lister[f].slice(b.fra);
            var tael = function (x) { return x.trin.filter(function (t) { return t.type !== "handling" || t.erSvar; }).length; };
            antal = foer.reduce(function (s, x) { return s + tael(x); }, 0) + Math.max.apply(null, ved.map(tael)) * (b.krav || 1);
        }
        var loft = (o.loft && o.loft[f]) || 12;
        paastand(f + ": " + antal + " spørgsmål i det obligatoriske (loftet er ca. " + loft + ")", antal <= loft, antal);
        if (!ek.length) return;
        /* En fane, hvor alle opgaver er frivillige, er fri leg med valgfrie opgaver (log_p_og_log_d fane 1,
           18. dec. 2026): intet er laast, og der er ingen "sidste obligatoriske opgave" */
        if (!obl.length) { paastand(f + ": alle opgaver er frivillige, og fanen er klaret fra start", m.alle()); return; }
        var forst = lister[f].indexOf(ek[0]);
        paastand(f + ": ekstraopgaverne står sidst i rækken", lister[f].slice(forst).every(function (x) { return x.frivillig; }));
        NK.visFane("fane-" + f); m.status = {}; m.aabn(0, true);
        paastand(f + ": ekstraopgaverne er låst og har +", ek.every(function (x) { var k = m.knapper[lister[f].indexOf(x)]; return k.disabled && k.classList.contains("ekstra") && /\+/.test(k.textContent); }));
        obl.forEach(function (x) { m.status[x.id] = "loest"; });
        paastand(f + ": fanen er klaret uden ekstraopgaverne", m.alle());
        m.aabn(forst - 1);
        var forv = ek[0].knap || "Ekstraopgave →";
        paastand(f + ": efter den sidste obligatoriske opgave tilbyder kortet " + forv, m.tilstand === "bliv" && !m.kAnden.hidden && m.kAnden.textContent === forv, m.tilstand + " " + m.kAnden.textContent);
        paastand(f + ": ekstraopgaven er låst op", !m.knapper[forst].disabled);
        m.anden();
        paastand(f + ": knappen åbner ekstraopgaven", m.nr === forst && m.tilstand === "trin");
        fjernSlut(); OM.fejret = 0;
        m.status = {}; m.aabn(0, true);
    });

    /* ----- Slutfejringen (R30) ---------------------------------------------------------- */
    overskrift("T28c. Slutfejringen (R30)");
    fjernSlut(); OM.fejret = 0;
    var so = OM.slutOpt;
    paastand("animationen har et slutkort med tre til fire punkter", !!so && so.punkter.length >= 3 && so.punkter.length <= 4 && !!so.tekst);
    if (spil) paastand("slutkortets knap går til Highscore", !!so.knap && so.knap.id === "fane-spil" && so.knap.navn === "Highscore");
    var sidstF = faglige[faglige.length - 1], mf = M[sidstF], iS = mf.sidsteObl(), idS = lister[sidstF][iS].id;
    function alleLoest() { faglige.forEach(function (f) { var m = M[f]; m.status = {}; lister[f].forEach(function (x) { if (!x.frivillig) m.status[x.id] = "loest"; }); }); }
    alleLoest(); if (spil) M.spil.status = {};
    delete mf.status[idS];
    paastand("ikke alt er klaret, før den sidste opgave på " + sidstF + " er løst", !OM.altKlaret());
    paastand("alt er klaret uden highscoren og ekstraopgaverne", (function () { mf.status[idS] = "loest"; var a = OM.altKlaret(); delete mf.status[idS]; return a; })());
    W.NK_ROLIG = false;
    NK.visFane("fane-" + sidstF);
    visSvaret(mf, iS);
    var lag = d.querySelector(".om-slutlag");
    paastand("den sidste obligatoriske opgave giver fyrværkeri og slutkort", OM.fejret === 1 && !!lag && !!lag.querySelector("canvas.om-fyrvaerkeri") && /Du har klaret hele animationen/.test(lag.textContent) && lag.querySelectorAll("li").length === so.punkter.length, OM.fejret + " " + mf.status[idS]);
    if (lag && spil) {
        paastand("slutkortet har knapperne Highscore og Luk", /Highscore/.test(lag.querySelector(".om-slut-ja").textContent) && !!lag.querySelector(".om-slut-luk"));
        lag.querySelector(".om-slut-ja").click();
        paastand("Highscore lukker kortet og går til highscorefanen", !d.querySelector(".om-slutlag") && d.getElementById("fane-spil").classList.contains("aktiv"));
    } else if (lag) lag.querySelector(".om-slut-luk").click();
    NK.visFane("fane-" + sidstF);
    visSvaret(mf, iS);
    paastand("den samme opgave igen giver ikke en ny slutfejring", OM.fejret === 1 && !d.querySelector(".om-slutlag"), OM.fejret);
    fjernSlut(); OM.fejret = 0;
    W.NK_ROLIG = true;
    alleLoest(); delete mf.status[idS];
    visSvaret(mf, iS);
    lag = d.querySelector(".om-slutlag");
    paastand("med Rolig fart kommer kun slutkortet uden fyrværkeri", OM.fejret === 1 && !!lag && !lag.querySelector("canvas"), OM.fejret);
    W.NK_ROLIG = false;
    fjernSlut(); OM.fejret = 0;

    /* ----- Nulstil alt (R31) og toplinjen ----------------------------------------------- */
    overskrift("T28c. Nulstil alt (R31) og toplinjen");
    var nk = d.getElementById("nulstilknap"), hj = d.getElementById("hjaelpknap") || d.getElementById("teoriknap");   /* uden ?-knap staar Nulstil alt efter Teori (som i opgavemotor.js) */
    paastand("Nulstil alt står yderst til højre i toplinjen", !!nk && nk.textContent === "Nulstil alt" && hj.nextElementSibling === nk);
    o.faner.forEach(function (f) { var m = M[f]; lister[f].forEach(function (x) { m.status[x.id] = "stjerne"; }); m.gem(); });
    if (rekKey) W.localStorage.setItem(rekKey, "777");
    nk.click();
    var lagN = d.querySelector(".om-nulstillag");
    paastand("Nulstil alt spørger først", !!lagN && /Nulstil alt\?/.test(lagN.textContent) && Object.keys(M[o.faner[0]].status).length > 0);
    if (lagN) lagN.querySelector(".om-slut-luk").click();
    paastand("Fortryd lader alt være", !d.querySelector(".om-nulstillag") && o.faner.every(function (f) { return Object.keys(M[f].status).length > 0; }));
    NK.visFane("fane-" + o.faner[1]);
    nk.click();
    var ja = d.querySelector(".om-nulstillag .om-slut-ja");
    if (ja) ja.click();
    paastand("Nulstil alt sletter fremskridtet på alle " + o.faner.length + " faner", o.faner.every(function (f) { var g = W.localStorage.getItem(M[f].opt.gem); return !Object.keys(M[f].status).length && (!g || g === "{}"); }));
    /* En fane 1, hvor alle opgaver er frivillige, staar i fri leg i stedet (log_p_og_log_d, 18. dec. 2026) */
    var m1 = M[o.faner[0]], fri1 = lister[o.faner[0]].every(function (x) { return x.frivillig; });
    paastand("efter Nulstil alt står fane 1 på opgave 1" + (fri1 ? " (fri leg)" : ""), d.getElementById("fane-" + o.faner[0]).classList.contains("aktiv") && (fri1 ? m1.erFri() : (m1.nr === 0 && m1.trinNr === 0)));
    if (rekKey) { paastand("rekorden i highscoren bliver", W.localStorage.getItem(rekKey) === "777"); W.localStorage.removeItem(rekKey); }
    var ramme = document.getElementById("ramme"), bw = ramme.style.width, bh = ramme.style.height;
    [[1229, 552], [1536, 690], [1920, 1080]].forEach(function (g) {
        ramme.style.width = g[0] + "px"; ramme.style.height = g[1] + "px";
        void ramme.offsetHeight;
        W.dispatchEvent(new W.Event("resize"));
        var tl = d.querySelector("header [role=tablist]");
        paastand(g.join(" x ") + ": fanerne kan være i toplinjen", tl.scrollWidth <= tl.clientWidth + 1, tl.scrollWidth + " > " + tl.clientWidth);
    });
    ramme.style.width = bw; ramme.style.height = bh;
    W.dispatchEvent(new W.Event("resize"));
};
