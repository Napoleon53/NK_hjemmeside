/* =====================================================================
   ukendt_kemi.js - hvad man ser, naar to opløsninger blandes, og
   opgaverne til fanen Ukendt salt (22. dec. 2026)

   Kemien er data og nogle faa regler. Alt, hvad eleven kan se i et glas,
   regnes ud af U.se(glas), baade til tegningen, til journalen og til
   selve opgaven: Generatoren bruger de samme iagttagelser til at sikre,
   at opgaven har praecis én løsning.

   Et glas:
     { a: salt, b: salt eller null,
       syre: bool, nh3: bool, varm: bool, kold: bool }
   Alle opløsninger er 0,1 M (aluminiumsulfat 0,05 M), og to flasker
   blandes i lige store portioner. Overskud af den ene (Al(OH)₃ i mere
   NaOH) var med til og med 22. dec. 2026, men forvirrede.

   Let, Middel og Svaer bruger kun faeldningstabellen (Svaer ogsaa ÷ og
   flammefarverne). Resten af kemien (syre, ammoniakvand,
   opvarmning og pH) bruges kun i Kemi-OL.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK, D = NK.Data;
    var U = {};
    NK.Ukendt = U;

    function s(k) { var d = k.split("-"); return D.salt(d[0], d[1]); }
    U.salt = s;

    /* ----- Det, faeldningstabellen skriver ÷ ved ------------------------------- */
    /* bund: formel, farve og ord. gas: CO₂. lugt: ammoniak. iod: brun væske */
    var HVID = [240, 240, 236];
    var SAERLIG = {
        "NH4-OH": { lugt: true, skema: "NH₄⁺(aq) + OH⁻(aq) → NH₃(aq) + H₂O(l)" },
        "Ag-OH": { bund: { formel: "Ag₂O", farve: [104, 74, 52], ord: "brunt", hyd: true }, skema: "2 Ag⁺(aq) + 2 OH⁻(aq) → Ag₂O(s) + H₂O(l)" },
        "Al-CO3": { bund: { formel: "Al(OH)₃", farve: HVID, ord: "hvidt", hyd: true }, gas: true, skema: "2 Al³⁺(aq) + 3 CO₃²⁻(aq) + 3 H₂O(l) → 2 Al(OH)₃(s) + 3 CO₂(g)" },
        "Fe3-CO3": { bund: { formel: "Fe(OH)₃", farve: [150, 72, 30], ord: "rødbrunt", hyd: true }, gas: true, skema: "2 Fe³⁺(aq) + 3 CO₃²⁻(aq) + 3 H₂O(l) → 2 Fe(OH)₃(s) + 3 CO₂(g)" },
        "Fe3-I": { iod: true, skema: "2 Fe³⁺(aq) + 2 I⁻(aq) → 2 Fe²⁺(aq) + I₂(aq)" },
        "Cu-I": { bund: { formel: "CuI", farve: [226, 214, 196], ord: "hvidt" }, iod: true, skema: "2 Cu²⁺(aq) + 4 I⁻(aq) → 2 CuI(s) + I₂(aq)" }
    };
    U.SAERLIG = SAERLIG;

    /* Salte, der ligger paa graensen (L/T i Kemibogen). De bruges aldrig til at
       afgoere en opgave: det, eleven ser, passer med begge muligheder. */
    var GRAENSE = { "Ag-SO4": 1, "Ca-SO4": 1 };
    U.graense = function (k, a) { return !!GRAENSE[k + "-" + a]; };

    U.OPL_ORD = { Cu: "blå", Fe3: "gulbrun", Fe2: "svagt grøn" };
    U.FLAMME = {
        Na: { ord: "gul", fil: "gul" }, K: { ord: "violet", fil: "violet" }, Ca: { ord: "rødorange", fil: "roed" },
        Ba: { ord: "gulgrøn", fil: "groen" }, Cu: { ord: "blågrøn", fil: "blaagroen" }
    };
    U.flamme = function (salt) { return U.FLAMME[salt.kat.id] || { ord: "ingen tydelig farve", fil: null }; };

    /* pH i en 0,1 M opløsning, som pH-papiret viser den */
    var PH_AN = { OH: 13, PO4: 12, CO3: 11 }, PH_KAT = { Fe3: 2, Al: 3, Cu: 4, Pb: 4, Fe2: 4, NH4: 5, Ag: 6 };
    U.pH = function (salt) { return PH_AN[salt.an.id] || PH_KAT[salt.kat.id] || 7; };
    /* Det, opgaven maa bygge paa: papiret kan ikke skelne 12 fra 13 sikkert */
    U.pHgruppe = function (p) { return p >= 11 ? "basisk" : (p >= 6 ? "neutral" : (p >= 4 ? "svagt sur" : "sur")); };

    /* ----- Hvad ses der i glasset? ---------------------------------------------- */
    var TUNGEST = ["sort", "rødbrunt", "brunt", "grønt", "blågrønt", "lyseblåt", "gult", "lysegult", "gulhvidt", "gråhvidt", "hvidt"];

    U.se = function (g) {
        var dele = g.b ? [g.a, g.b] : [g.a];
        var ud = { bund: [], gas: false, lugt: false, iod: false, dyb: false, guld: false, naale: false, opl: null, skemaer: [], nyt: [] };
        var kat = {}, an = {}, opbrugt = {};
        dele.forEach(function (x) { kat[x.kat.id] = true; an[x.an.id] = true; });

        function bund(k, a, x) {
            x.k = k; x.a = a;
            ud.bund.push(x);
            opbrugt[k] = true;
        }
        /* 1. De to nye par */
        if (g.b) {
            [[g.a.kat, g.b.an], [g.b.kat, g.a.an]].forEach(function (p) {
                var k = p[0].id, a = p[1].id, kode = D.opl(k, a);
                if (g.a.kat === g.b.kat || g.a.an === g.b.an) { if (k === g.a.kat.id && a === g.a.an.id || k === g.b.kat.id && a === g.b.an.id) return; }
                if (kode === "T") {
                    var P = D.salt(k, a), f = D.bundfald(k, a);
                    bund(k, a, { formel: P.formel, farve: f.farve, ord: f.ord, hyd: a === "OH", lidt: U.graense(k, a) });
                    ud.skemaer.push(D.ionskema(P));
                } else if (kode === "x") {
                    var x = SAERLIG[k + "-" + a];
                    if (x.bund) bund(k, a, { formel: x.bund.formel, farve: x.bund.farve, ord: x.bund.ord, hyd: !!x.bund.hyd });
                    if (x.gas) ud.gas = true;
                    if (x.lugt) ud.lugt = true;
                    if (x.iod) { ud.iod = true; opbrugt[k] = true; }
                    ud.skemaer.push(x.skema);
                }
            });
        }
        function fjern(proeve) {
            var vaek = ud.bund.filter(proeve);
            ud.bund = ud.bund.filter(function (x) { return !proeve(x); });
            vaek.forEach(function (x) { delete opbrugt[x.k]; });
            return vaek;
        }
        /* 2. Salpetersyre: carbonat bruser, og bundfald med OH⁻, CO₃²⁻ og PO₄³⁻ gaar i opløsning */
        if (g.syre) {
            ud.gas = !!an.CO3 && !(g.b && SAERLIG[g.a.kat.id + "-" + g.b.an.id] && SAERLIG[g.a.kat.id + "-" + g.b.an.id].gas)
                && !(g.b && SAERLIG[g.b.kat.id + "-" + g.a.an.id] && SAERLIG[g.b.kat.id + "-" + g.a.an.id].gas);
            if (an.CO3) ud.gas = true;
            if (ud.gas) ud.nyt.push("CO₃²⁻(aq) + 2 H₃O⁺(aq) → CO₂(g) + 3 H₂O(l)");
            fjern(function (x) { return x.hyd || x.a === "CO3" || x.a === "PO4"; }).forEach(function (x) {
                if (x.a === "OH" && x.k !== "Ag") ud.nyt.push(D.salt(x.k, "OH").formel + "(s) + " + (D.ion(x.k).q > 1 ? D.ion(x.k).q + " " : "") + "H₃O⁺(aq) → " + D.ionTekst(D.ion(x.k)) + "(aq) + " + 2 * D.ion(x.k).q + " H₂O(l)");
            });
            ud.lugt = false;
        }
        /* 3. Ammoniakvand i overskud */
        if (g.nh3) {
            ud.gas = false;
            if (kat.Cu) {
                fjern(function (x) { return x.k === "Cu"; });
                opbrugt.Cu = true;
                ud.dyb = true;
                ud.nyt.push("Cu²⁺(aq) + 4 NH₃(aq) → Cu(NH₃)₄²⁺(aq)");
            }
            if (kat.Ag) {
                fjern(function (x) { return x.k === "Ag" && x.a !== "Br" && x.a !== "I"; }).forEach(function (x) {
                    if (x.a === "Cl") ud.nyt.push("AgCl(s) + 2 NH₃(aq) → Ag(NH₃)₂⁺(aq) + Cl⁻(aq)");
                    else ud.nyt.push("Ag⁺(aq) + 2 NH₃(aq) → Ag(NH₃)₂⁺(aq)");
                });
            }
            ["Mg", "Al", "Fe2", "Fe3", "Pb"].forEach(function (k) {
                if (!kat[k] || ud.bund.some(function (x) { return x.k === k; })) return;
                if (k === "Mg" && kat.NH4) return;
                var P = D.salt(k, "OH"), f = D.bundfald(k, "OH");
                bund(k, "OH", { formel: P.formel, farve: f.farve, ord: f.ord, hyd: true });
                ud.nyt.push(D.ionTekst(P.kat) + "(aq) + " + P.kat.q + " NH₃(aq) + " + P.kat.q + " H₂O(l) → " + P.formel + "(s) + " + P.kat.q + " NH₄⁺(aq)");
            });
        }
        /* 4. Varmt vand: PbCl₂, PbBr₂ og PbI₂ gaar i opløsning, Cu(OH)₂ bliver sort */
        if (g.varm || g.kold) {
            ud.gas = ud.gas && !!g.syre;
            var bly = ud.bund.filter(function (x) { return x.k === "Pb" && (x.a === "Cl" || x.a === "Br" || x.a === "I"); });
            if (bly.length && !g.kold) {
                fjern(function (x) { return bly.indexOf(x) >= 0; });
                ud.nyt.push(bly[0].formel + "(s) → Pb²⁺(aq) + 2 " + D.ionTekst(D.ion(bly[0].a)) + "(aq)");
            }
            if (bly.length && g.kold) {
                if (bly[0].a === "I") ud.guld = true; else ud.naale = true;
            }
            ud.bund.forEach(function (x) {
                if (x.k === "Cu" && x.a === "OH") {
                    x.formel = "CuO"; x.farve = [40, 36, 38]; x.ord = "sort";
                    ud.nyt.push("Cu(OH)₂(s) → CuO(s) + H₂O(l)");
                }
            });
        }
        /* 5. Væskens farve: de farvede ioner, der er tilbage */
        ["Cu", "Fe3", "Fe2"].forEach(function (k) {
            if (kat[k] && !opbrugt[k] && !(ud.dyb && k === "Cu")) ud.opl = ud.opl || { ion: k, farve: D.OPL_FARVE[k], ord: U.OPL_ORD[k] };
        });
        ud.farveOrd = ud.bund.length ? TUNGEST.filter(function (o) { return ud.bund.some(function (x) { return x.ord === o; }); })[0] : "";
        ud.lidt = ud.bund.length > 0 && ud.bund.every(function (x) { return x.lidt; });
        ud.skemaer = ud.skemaer.filter(function (x, i, l) { return l.indexOf(x) === i; });
        ud.nyt = ud.nyt.filter(function (x, i, l) { return l.indexOf(x) === i; });
        return ud;
    };

    /* Iagttagelsen i ord, som i journalen: "hvidt bundfald og bobler" */
    U.ord = function (o) {
        var d = [];
        if (o.guld) d.push("gyldne krystaller");
        else if (o.naale) d.push("hvide nåle");
        else if (o.bund.length) d.push((o.lidt ? "lidt " : "") + o.farveOrd + " bundfald");
        if (o.dyb) d.push("dybblå væske");
        if (o.iod) d.push("brun væske");
        if (o.gas) d.push("bobler");
        if (o.lugt) d.push("lugt af ammoniak");
        if (!d.length) return o.opl ? "intet bundfald, " + o.opl.ord + " væske" : "intet bundfald";
        return d.length === 1 ? d[0] : d.slice(0, -1).join(", ") + " og " + d[d.length - 1];
    };
    /* Det samme som en kode, opgaverne sammenligner med. Uden bundfald taeller
       væskens farve med; med bundfald er den svaer at se. */
    U.kode = function (o) {
        return [o.farveOrd, o.dyb ? "dyb" : "", o.iod ? "iod" : "", o.gas ? "gas" : "", o.lugt ? "lugt" : "", o.guld ? "guld" : (o.naale ? "naale" : ""),
            !o.bund.length && !o.dyb && !o.iod && o.opl ? o.opl.ion : ""].join("|");
    };
    U.kodeFor = function (g) { return U.kode(U.se(g)); };

    /* ----- Let, Middel og Svaer: ét ukendt salt og reagenser ------------------- */
    U.REAGENSER = ["Ag-NO3", "Ba-Cl", "Ba-NO3", "Ca-Cl", "Na-OH", "Na-CO3", "Na-SO4", "K-I", "Na-Cl", "Mg-NO3", "Cu-SO4", "Pb-NO3", "Na-PO4", "Al-NO3"];
    U.UKENDTE = D.OPLOESNINGER.map(function (x) { return x.noegle; }).filter(function (k) { return k !== "NH4-CO3"; });

    function blanding(x, r) { return { a: s(x), b: s(r) }; }
    function samme(x, r) { return x === r; }
    /* Har x og r et par paa graensen eller med ÷? */
    function par(x, r) { var A = s(x), B = s(r); return [[A.kat.id, B.an.id], [B.kat.id, A.an.id]]; }
    function harGraense(x, r) { return par(x, r).some(function (p) { return U.graense(p[0], p[1]); }); }
    function harX(x, r) { return par(x, r).some(function (p) { return D.opl(p[0], p[1]) === "x"; }); }
    U.harGraense = harGraense;

    /* Et forsoeg er en reagens-noegle eller "flamme" */
    U.svar = function (x, f) {
        if (f === "flamme") return U.flamme(s(x)).ord;
        return U.kodeFor(blanding(x, f));
    };
    var svarLager = {};
    function svar(x, f) { var n = x + ">" + f; return svarLager[n] === undefined ? (svarLager[n] = U.svar(x, f)) : svarLager[n]; }
    /* Kan saltet y vaere i flasken, naar x er det, og forsoeget f er lavet? Er saltet paa
       graensen, kan ingen af dem udelukkes. */
    U.passer = function (y, x, f) {
        if (f !== "flamme" && (harGraense(x, f) || harGraense(y, f))) return true;
        return svar(y, f) === svar(x, f) && (s(y).kat.id in D.OPL_FARVE ? s(y).kat.id : "") === (s(x).kat.id in D.OPL_FARVE ? s(x).kat.id : "");
    };
    U.sammeFarve = function (x, y) {
        var a = s(x).kat.id, b = s(y).kat.id;
        return (D.OPL_FARVE[a] ? a : "") === (D.OPL_FARVE[b] ? b : "");
    };
    U.tilbage = function (liste, x, forsoeg) {
        return liste.filter(function (y) { return U.sammeFarve(x, y) && forsoeg.every(function (f) { return U.passer(y, x, f); }); });
    };
    /* Det mindste antal forsoeg, der peger x ud */
    U.mindst = function (liste, x, muligeForsoeg) {
        var n = muligeForsoeg.length, i;
        for (var k = 0; k <= n; k++) {
            var valg = [];
            for (i = 0; i < k; i++) valg.push(i);
            for (;;) {
                if (U.tilbage(liste, x, valg.map(function (j) { return muligeForsoeg[j]; })).length === 1) return k;
                for (i = k - 1; i >= 0 && valg[i] === n - k + i; i--) { /* baglaens */ }
                if (i < 0) break;
                valg[i]++;
                for (i++; i < k; i++) valg[i] = valg[i - 1] + 1;
            }
        }
        return -1;
    };

    function udtag(liste, n) { return NK.bland(liste).slice(0, n); }

    /* Let: fire farveløse salte og tre reagenser. Hvert forsoeg er bundfald eller
       intet bundfald, og intet forsoeg kan afgoere det alene. */
    function lavLet() {
        var pulje = U.UKENDTE.filter(function (k) { return !D.OPL_FARVE[s(k).kat.id] && ["Na", "K", "Ca", "Ba", "Mg", "Ag"].indexOf(s(k).kat.id) >= 0; });
        for (var f = 0; f < 20000; f++) {
            var kand = udtag(pulje, 4), rea = udtag(U.REAGENSER.slice(0, 10), 3);
            if (rea.some(function (r) { return kand.indexOf(r) >= 0; })) continue;
            if (rea.indexOf("Ba-Cl") >= 0 && rea.indexOf("Ba-NO3") >= 0) continue;
            var ok = rea.every(function (r) {
                var ord = {}, ja = 0;
                for (var i = 0; i < 4; i++) {
                    if (harGraense(kand[i], r) || harX(kand[i], r)) return false;
                    var o = U.se(blanding(kand[i], r));
                    if (o.bund.length) { ja++; ord[o.farveOrd] = 1; }
                }
                return ja >= 1 && ja <= 3 && Object.keys(ord).length === 1;
            });
            if (!ok) continue;
            var x = NK.tilfaeldig(kand);
            if (U.tilbage(kand, x, rea).length !== 1) continue;
            if (rea.some(function (r) { return U.tilbage(kand, x, [r]).length < 2; })) continue;
            return { niveau: "let", liste: kand, reagenser: rea, x: x, flamme: false };
        }
        return null;
    }
    /* Middel: seks salte og fem reagenser. Bundfaldets farve taeller med. */
    function lavMiddel() {
        var pulje = U.UKENDTE.filter(function (k) { return s(k).kat.id !== "NH4"; });
        for (var f = 0; f < 20000; f++) {
            var kand = udtag(pulje, 6), rea = udtag(U.REAGENSER.slice(0, 13), 5);
            if (rea.some(function (r) { return kand.indexOf(r) >= 0; })) continue;
            if (rea.indexOf("Ba-Cl") >= 0 && rea.indexOf("Ba-NO3") >= 0) continue;
            if (kand.some(function (k) { return rea.some(function (r) { return harGraense(k, r) || harX(k, r); }); })) continue;
            if (kand.filter(function (k) { return D.OPL_FARVE[s(k).kat.id]; }).length > 1) continue;
            var x = NK.tilfaeldig(kand);
            if (D.OPL_FARVE[s(x).kat.id]) continue;
            if (U.tilbage(kand, x, rea).length !== 1 || U.mindst(kand, x, rea) < 2) continue;
            /* Hvert reagens skal kunne skille mindst ét af de seks salte fra de andre */
            if (rea.some(function (r) { return kand.every(function (k) { return svar(k, r) === svar(kand[0], r); }); })) continue;
            /* Farven skal bruges mindst ét sted */
            var farver = rea.some(function (r) {
                var o = {};
                kand.forEach(function (k) { var t = U.se(blanding(k, r)); if (t.bund.length) o[t.farveOrd] = 1; });
                return Object.keys(o).length > 1;
            });
            if (!farver) continue;
            return { niveau: "middel", liste: kand, reagenser: rea, x: x, flamme: false };
        }
        return null;
    }
    /* Svaer: ingen liste. Alle letopløselige salte i faeldningstabellen er mulige, og
       eleven skriver selv formlen. Selvtesten tjekker, at forsoegene kan skille dem alle. */
    U.SVAER_REAGENSER = ["Ag-NO3", "Ba-NO3", "Al-NO3", "Na-OH", "Na-CO3", "K-I"];
    U.ALLE = [];
    D.KAT_ORDEN.forEach(function (k) {
        D.AN_ORDEN.forEach(function (a) { if (D.opl(k, a) === "L" && k + a !== "NH4CO3") U.ALLE.push(k + "-" + a); });
    });
    var svaerListe = null;
    U.svaerListe = function () {
        var f = U.SVAER_REAGENSER.concat(["flamme"]);
        return svaerListe || (svaerListe = U.UKENDTE.filter(function (x) {
            return U.tilbage(U.ALLE, x, f).length === 1 && U.mindst(U.ALLE, x, f) > 1;
        }));
    };
    function lavSvaer(seneste) {
        var l = U.svaerListe().filter(function (k) { return !seneste || seneste.indexOf(k) < 0; });
        return { niveau: "svaer", liste: U.ALLE.slice(), reagenser: U.SVAER_REAGENSER.slice(), x: NK.tilfaeldig(l), flamme: true };
    }
    U.lav = function (niveau, seneste) {
        if (niveau === "let") return lavLet();
        if (niveau === "middel") return lavMiddel();
        if (niveau === "svaer") return lavSvaer(seneste);
        return U.lavOL();
    };

    /* ----- Kemi-OL: seks flasker uden etiket ----------------------------------- */
    /* Flaskerne blandes med hinanden. Listen har otte salte, og to af dem er ikke i
       flaskerne. Paa bordet staar to af de fem hjaelpemidler. Opgaven har praecis én
       løsning, og den kan ikke findes med faeldningstabellen alene. */
    U.HJAELP = ["syre", "nh3", "varme", "ph", "flamme"];
    U.HJAELP_NAVN = { syre: "Salpetersyre", nh3: "Ammoniakvand", varme: "Vandbad", ph: "pH-papir", flamme: "Flammeprøve" };

    /* Par, der ikke maa vaere paa samme liste: Dér er virkeligheden ikke entydig
       (graensetilfaelde, sølv af Ag⁺ og Fe²⁺, AlPO₄ og FePO₄ i basisk phosphat, ammoniak
       af NH₄⁺ i carbonat og phosphat) */
    var FORBUDT = [["Ca", "SO4"], ["Ag", "SO4"], ["Ag", "Fe2"], ["Al", "PO4"], ["Fe3", "PO4"], ["NH4", "CO3"], ["NH4", "PO4"]];
    var FORBUDT_MED = { nh3: [["Cu", "I"], ["Fe3", "I"], ["Ag", "Br"]], varme: [["Ca", "OH"]] };
    U.maaVaere = function (liste, hj) {
        var i = {};
        liste.forEach(function (k) { i[s(k).kat.id] = i[s(k).an.id] = true; });
        var f = FORBUDT.slice();
        hj.forEach(function (h) { f = f.concat(FORBUDT_MED[h] || []); });
        return !f.some(function (p) { return i[p[0]] && i[p[1]]; });
    };

    var olLager = {};
    function husk(n, fn) { return olLager[n] === undefined ? (olLager[n] = fn()) : olLager[n]; }
    /* Alt, hvad man kan se med flasken x alene */
    U.enkelt = function (x, hj, kunTabel) {
        return husk("1" + x + hj + !!kunTabel, function () {
            var S = s(x), d = [D.OPL_FARVE[S.kat.id] ? S.kat.id : ""];
            if (kunTabel) return d.join("/");
            if (hj.indexOf("ph") >= 0) d.push(U.pHgruppe(U.pH(S)));
            if (hj.indexOf("flamme") >= 0) d.push(U.flamme(S).ord);
            if (hj.indexOf("syre") >= 0) d.push(U.kodeFor({ a: S, b: null, syre: true }));
            if (hj.indexOf("nh3") >= 0) d.push(U.kodeFor({ a: S, b: null, nh3: true }));
            return d.join("/");
        });
    };
    /* Alt, hvad man kan se, naar x og y blandes (raekkefoelgen taeller) */
    U.dobbelt = function (x, y, hj, kunTabel) {
        return husk("2" + x + ">" + y + hj + !!kunTabel, function () {
            var A = s(x), B = s(y), d = [U.kodeFor({ a: A, b: B })];
            if (kunTabel) return d.join("/");
            if (hj.indexOf("syre") >= 0) d.push(U.kodeFor({ a: A, b: B, syre: true }));
            if (hj.indexOf("nh3") >= 0) d.push(U.kodeFor({ a: A, b: B, nh3: true }));
            if (hj.indexOf("varme") >= 0) { d.push(U.kodeFor({ a: A, b: B, varm: true })); d.push(U.kodeFor({ a: A, b: B, kold: true })); }
            return d.join("/");
        });
    };
    /* Ét opslag pr. hjaelpemidler, saa der ikke bygges en lang noegle hver gang */
    var paraLager = {};
    function lager(hj, kunTabel) { var n = hj.join() + "|" + !!kunTabel; return paraLager[n] || (paraLager[n] = { en: {}, to: {} }); }
    /* Hvor mange maader kan saltene paa listen fordeles i flaskerne, saa alt passer? */
    U.loesninger = function (flasker, liste, hj, kunTabel, loft) {
        var n = flasker.length, ud = [], brugt = {}, valgt = [], L = lager(hj, kunTabel);
        function en(x) { var v = L.en[x]; return v === undefined ? (L.en[x] = U.enkelt(x, hj, kunTabel)) : v; }
        function to(x, y) { var r = L.to[x] || (L.to[x] = {}), v = r[y]; return v === undefined ? (r[y] = U.dobbelt(x, y, hj, kunTabel)) : v; }
        (function gaa(i) {
            if (ud.length >= (loft || 1e9)) return;
            if (i === n) { ud.push(valgt.slice()); return; }
            liste.forEach(function (y) {
                if (brugt[y] || en(y) !== en(flasker[i])) return;
                for (var j = 0; j < i; j++) if (to(valgt[j], y) !== to(flasker[j], flasker[i])) return;
                brugt[y] = true; valgt.push(y);
                gaa(i + 1);
                valgt.pop(); brugt[y] = false;
            });
        }(0));
        return ud;
    };
    /* Det samme, men kun ud fra de forsoeg, eleven har lavet. Et forsoeg er
       { i, j, syre, nh3, varm, kold } med flaskernes numre, eller { i, ph } og { i, flamme }. */
    U.forsoegKode = function (t, saltI, saltJ) {
        if (t.ph) return U.pHgruppe(U.pH(s(saltI)));
        if (t.flamme) return U.flamme(s(saltI)).ord;
        return husk(["f", saltI, saltJ, !!t.syre, !!t.nh3, !!t.varm, !!t.kold].join(), function () {
            return U.kodeFor({ a: s(saltI), b: saltJ ? s(saltJ) : null, syre: t.syre, nh3: t.nh3, varm: t.varm, kold: t.kold });
        });
    };
    U.muligeNu = function (flasker, liste, gjort, loft) {
        var n = flasker.length, ud = [], valgt = [], brugt = {};
        var ved = flasker.map(function () { return []; });
        gjort.forEach(function (t) { ved[t.j === undefined ? t.i : Math.max(t.i, t.j)].push(t); });
        (function gaa(i) {
            if (ud.length >= (loft || 1e9)) return;
            if (i === n) { ud.push(valgt.slice()); return; }
            liste.forEach(function (y) {
                if (brugt[y] || !U.sammeFarve(y, flasker[i])) return;
                valgt[i] = y;
                var ok = ved[i].every(function (t) {
                    return U.forsoegKode(t, valgt[t.i], t.j === undefined ? null : valgt[t.j]) === U.forsoegKode(t, flasker[t.i], t.j === undefined ? null : flasker[t.j]);
                });
                if (ok) { brugt[y] = true; gaa(i + 1); brugt[y] = false; }
                valgt.length = i;
            });
        }(0));
        return ud;
    };
    U.OL_FLASKER = 6;
    U.OL_LISTE = 8;
    /* To hjaelpemidler. Syre og ammoniakvand, vandbad, papir og flamme */
    U.OL_PAR = [["syre", "nh3"], ["syre", "varme"], ["syre", "flamme"], ["nh3", "varme"], ["nh3", "ph"], ["nh3", "flamme"], ["varme", "ph"], ["varme", "flamme"], ["syre", "ph"]];
    U.lavOL = function (hj) {
        var h = hj || NK.tilfaeldig(U.OL_PAR);
        for (var f = 0; f < 400000; f++) {
            var liste = udtag(U.UKENDTE, U.OL_LISTE);
            if (!U.maaVaere(liste, h)) continue;
            /* Faa lister duer, saa alle 28 valg af de to salte, der ikke er i flaskerne, proeves */
            for (var a = 0; a < liste.length; a++) for (var b = a + 1; b < liste.length; b++) {
                var fl = liste.filter(function (k, i) { return i !== a && i !== b; });
                if (!U.godOL(fl, liste, h)) continue;
                var orden = liste.slice().sort(function (x, y) { return s(x).navn.localeCompare(s(y).navn, "da"); });
                return { niveau: "ol", flasker: fl, liste: orden, hj: h.slice() };
            }
        }
        return null;
    };
    U.godOL = function (fl, liste, h) {
        /* Hoejst én farvet flaske, og mindst seks blandinger, hvor der sker noget */
        if (fl.filter(function (k) { return D.OPL_FARVE[s(k).kat.id]; }).length > 1) return false;
        var sker = 0, i, j;
        for (i = 0; i < fl.length; i++) for (j = i + 1; j < fl.length; j++) {
            var o = U.se({ a: s(fl[i]), b: s(fl[j]) });
            if (o.bund.length || o.gas || o.lugt || o.iod) sker++;
        }
        if (sker < 6) return false;
        /* Faeldningstabellen alene efterlader mindst fire muligheder, og hjaelpemidlerne
           brugt paa flaskerne hver for sig kan heller ikke afgoere det */
        var ens = {};
        liste.forEach(function (k) { var e = U.enkelt(k, h); ens[e] = (ens[e] || 0) + 1; });
        if (fl.filter(function (k) { return ens[U.enkelt(k, h)] > 1; }).length < 4) return false;
        if (U.loesninger(fl, liste, h, true, 4).length < 4) return false;
        if (U.loesninger(fl, liste, h, false, 2).length !== 1) return false;
        /* Intet hjaelpemiddel er til pynt: uden det er der mindst én flaske, man ikke kan afgoere */
        return h.every(function (x) { return U.loesninger(fl, liste, h.filter(function (y) { return y !== x; }), false, 2).length > 1; });
    };
}());
