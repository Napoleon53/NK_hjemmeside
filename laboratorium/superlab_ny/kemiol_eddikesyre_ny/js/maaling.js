/* =====================================================================
   maaling.js - resultatskemaet, felterne og stopuret

   Motoren maaler (vaegten, buretten, pH-meteret), og eleven skriver.
   Et tal bedoemmes mod det, bordet viser i svaroejeblikket, og et
   forbrug mod elevens egne aflaesninger. Er omslaget overskredet, bliver
   tallet taget for gode varer; fejlen viser sig foerst i beregningen,
   som paa et rigtigt laboratorium.

   Posterne: b1/b2 er benzoesyre, e1/e2 er eddike:
     m masse, s start, e omslag, v forbrug
     e1 har kun v: forbruget aflaeses i aekvivalenspunktet paa titrerkurven
     (js/kurve.js), og omslag_e1 betyder, at hele kurven er maalt
     gen gennemsnittet af e1v og e2v
   POSTER og TILSTAND er data og gemmes med forloebet (valg.historie).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder;
    var T = NK.TEKST, TM = T.maaling;

    var RAEKKE = ["b1m", "b1s", "b1e", "b1v", "b2m", "b2s", "b2e", "b2v",
                  "e1v", "e2s", "e2e", "e2v", "gen"];
    var KOLONNER = {
        b1: ["b1m", "b1s", "b1e", "b1v"], b2: ["b2m", "b2s", "b2e", "b2v"],
        e1: ["e1v"], e2: ["e2s", "e2e", "e2v"]
    };
    /* Trinnene, der hoerer til en kolonne, og som aabnes igen med den */
    var KOLONNETRIN = {
        b1: ["afvej1", "portion1", "skyl1", "skylv1", "ethanol1", "oploes1", "indikator1", "start1", "titrer1", "slut1", "forbrug1"],
        b2: ["afvej2", "klar2", "start2", "titrer2", "slut2", "forbrug2"],
        e1: ["pip2", "vand2", "klar3", "skylK", "elektrode", "titrer3", "aflaes3"],
        e2: ["klar4", "start4", "titrer4", "slut4", "forbrug4"]
    };

    var POSTER = {};
    var TILSTAND = {};      /* omslag_b1: true ... og flasken: true */

    var M = NK.MAALING = {
        RAEKKE: RAEKKE, KOLONNER: KOLONNER, POSTER: POSTER, TILSTAND: TILSTAND,
        HOLDER: 30, TEMPO: 10,     /* stopurets 30 sekunder gaar ti gange saa hurtigt */
        ur: { siden: null, sek: 0, var: false }, sidsteMasse: null
    };

    M.tal = function (id) { return POSTER[id] ? POSTER[id].tal : null; };
    M.har = function (id) { return !!POSTER[id]; };
    /* Titrering 2 af benzoesyre (b) eller eddike (e) er frivillig */
    M.ekstra = function (k) { return !!TILSTAND["ekstra_" + k]; };
    M.tilvaelg = function (k, forloeb) {
        if (M.ekstra(k)) return;
        TILSTAND["ekstra_" + k] = true;
        M.sletKolonne(k + "2", forloeb);
    };
    /* Eddiken titreres direkte paa 2,00 mL, eller den fortyndes foerst, og
       der titreres paa 25,00 mL. Valget kan aendres, indtil den foerste
       titrering af eddike er i gang (js/tekst.js har teksterne) */
    M.fortyndet = function () { return !!TILSTAND.fortynd; };
    M.kanSkifte = function () {
        return !["e1", "e2"].some(function (k) { return M.over(k) || M.har(k + "s") || M.vist(k + "e") !== null; });
    };
    var UDGAVETRIN = ["pip10", "maerke", "vend", "pip2", "vand2", "klar3", "klar4"];
    M.saetFortyndet = function (ja, forloeb) {
        if (!!ja === M.fortyndet() || !M.kanSkifte()) return false;
        TILSTAND.fortynd = !!ja;
        if (forloeb) UDGAVETRIN.forEach(function (id) { delete forloeb.gjort[id]; });
        NK.saetUdgave(ja);
        return true;
    };
    /* Er portionen af eddike den, der skal titreres? 2,00 mL eddike er
       omkring 1670 µmol, og 25,00 mL fortyndet er omkring 2080 µmol */
    M.portionOk = function (gg) {
        var x = M.eddike(gg);
        return M.fortyndet() ? x >= 1800 && x <= 2800 : x >= 1200 && x < 1800;
    };
    /* Er titreringen k faerdig, saa resten er aflaesning og beregning? Et
       forloeb, der er gemt, foer hele kurven blev maalt, har kun tallet */
    M.naaet = function (k) {
        if (k === "e1") return M.har("e1v") || (!!TILSTAND.omslag_e1 && NK.KURVE.hel());
        return M.har(k + "e") || M.vist(k + "e") !== null;
    };
    /* mL natriumhydroxid, der skal vaere i buretten foer titreringen k */
    M.krav = function (k) { return k.charAt(0) === "b" ? 17 : k === "e1" ? (M.fortyndet() ? 26 : 21) : M.fortyndet() ? 22.5 : 18.5; };
    /* Forbruget til eddike, som beregningerne bruger, i mL */
    M.forbrug = function () { return M.ekstra("e") ? M.tal("gen") : M.tal("e1v"); };
    M.rund = function (x, d) { var f = Math.pow(10, d); return Math.round(x * f + 1e-9) / f; };
    M.komma = function (x, d) { return NK.Journal.komma(x, d); };

    /* ----- Hvad der er i et glas ------------------------------------------ */
    function n(gg, id) { return gg && gg.indhold ? (B.samlet(gg).n[id] || 0) : 0; }
    M.benz = function (gg) { return n(gg, "benzoesyre(s)") + n(gg, "HBz") + n(gg, "Bz-"); };
    M.uoploest = function (gg) { return n(gg, "benzoesyre(s)"); };
    M.eddike = function (gg) { return n(gg, "HAc") + n(gg, "Ac-"); };
    M.indikator = function (gg) { return n(gg, "phph"); };
    /* mL natriumhydroxid, der er kommet i glasset */
    M.titrant = function (gg) { return n(gg, "Na+") / (NK.FLASKER.c * 1000); };
    M.glas = function (bord) { return bord.underBuret(bord.g.buret); };
    M.kolber = function (bord) { return [bord.g.kolbe1, bord.g.kolbe2]; };

    /* Er opløsningen svagt lyserød eller mere? Phenolphthaleins basiske
       form er mindst 12 %, og draaben er rørt ud */
    M.lyseroed = function (gg) {
        if (!gg || M.indikator(gg) < 1 || (gg.lag && gg.lag.V > 0.001)) return false;
        var pH = B.pH(gg);
        return pH !== null && 1 / (1 + Math.pow(10, 9.4 - pH)) > 0.12;
    };

    /* Kolonnen, der titreres lige nu: start er skrevet, omslaget ikke */
    M.aktiv = function () {
        var k = NK.Side.nu && NK.Side.nu.bord ? M.kolonne(NK.Side.nu.bord()) : null;
        return k && (M.har(k + "s") || M.vist(k + "s") !== null) ? k : null;
    };

    /* ----- Det, bordet har vist -----------------------------------------------
       Hvert maaleresultat huskes, naar det kan aflaeses, ogsaa selv om eleven
       glemmer at skrive det ned. Saa kan det skrives bagefter, og intet skal
       laves om. begyndt_k: der er tilsat natriumhydroxid til portionen. */
    M.vist = function (id) { var v = TILSTAND.vist; return v && typeof v[id] === "number" ? v[id] : null; };
    M.over = function (k) { return !!TILSTAND["begyndt_" + k] || M.har(k + "s") || M.har(k + "e"); };
    function husk(id, x) { (TILSTAND.vist = TILSTAND.vist || {})[id] = x; }
    function glem(ids) { if (TILSTAND.vist) ids.forEach(function (id) { delete TILSTAND.vist[id]; }); }
    /* Kolonnen, som glasset under buretten hoerer til */
    M.kolonne = function (bord) {
        var c = M.glas(bord), s, k;
        if (!c || c === bord.g.affald) return null;
        if (M.benz(c) >= 1000 && M.eddike(c) <= 50) s = "b";
        else if (M.portionOk(c) && M.benz(c) <= 20) s = "e";
        else return null;
        k = !(s === "e" ? M.naaet("e1") : M.har("b1e")) ? s + "1" : M.ekstra(s) && !M.har(s + "2e") ? s + "2" : null;
        return k;
    };
    function huskPuls(bord, ny) {
        var k = M.kolonne(bord), c = M.glas(bord), kb = !M.har("b1e") ? "b1" : M.ekstra("b") && !M.har("b2e") ? "b2" : null;
        /* Massen: portionen er haeldt fra vejebaaden i en kolbe */
        if (kb && ny === null && M.sidsteMasse !== null && !M.har(kb + "m")) M.kolber(bord).forEach(function (x) {
            if (M.benz(x) > 1000 && M.titrant(x) < 0.03 && Math.abs(M.benz(x) * 122.12e-6 - M.sidsteMasse) < 0.015) husk(kb + "m", M.sidsteMasse);
        });
        if (!k) return;
        var t = M.titrant(c), s = k + "s", raa = bord.buretAflaesning(bord.g.buret), start = M.har(s) ? M.tal(s) : M.vist(s);
        if (t > 0.5 && (k.charAt(1) === "1" || start !== null)) TILSTAND["begyndt_" + k] = true;
        /* Den foerste titrering af eddike aflaeses paa kurven */
        if (k === "e1") return;
        if (buretFejl(bord)) return;
        raa = M.rund(Math.max(0, raa.raa), 1);
        if (t < 0.03) {
            husk(s, raa);
            /* En ny portion: den forrige titrering gaelder ikke laengere */
            if (!M.har(k + "e")) { glem([k + "e"]); delete TILSTAND["omslag_" + k]; delete TILSTAND["begyndt_" + k]; }
        } else if (TILSTAND["omslag_" + k] && start !== null && M.lyseroed(c) && Math.abs(raa - start - t) <= 0.4) husk(k + "e", raa);
    }
    /* Titreringen k er naaet til omslaget, men mangler tal i skemaet, som
       ikke laengere kan aflaeses: de kan hentes */
    M.kanHentes = function (k, bord) {
        if (!k || !TILSTAND["omslag_" + k]) return false;
        var mangler = KOLONNER[k].filter(function (id) { return id.charAt(2) !== "v" && !M.har(id); });
        return mangler.length > 0 && mangler.every(function (id) { return M.vist(id) !== null; }) &&
            mangler.some(function (id) { var h = M.husk(id, bord); return !h || !!h.vist; });
    };
    M.hent = function (k) {
        KOLONNER[k].forEach(function (id) {
            var x = M.vist(id);
            if (id.charAt(2) !== "v" && !M.har(id) && x !== null) skrivPost(id, x, id.charAt(2) === "m" ? 3 : 1);
        });
    };
    /* Journalen aabnes: alt, hvad bordet har vist i en faerdig titrering,
       staar i skemaet, ogsaa forbruget. Giver sand, hvis noget blev hentet */
    M.hentAlt = function () {
        var hentet = false;
        ["b1", "b2", "e2"].forEach(function (k) {
            var m = KOLONNER[k].filter(function (id) { return !M.har(id); });
            if (!m.length || !(TILSTAND["omslag_" + k] || M.har(k + "e")) ||
                m.some(function (id) { return id.charAt(2) !== "v" && M.vist(id) === null; })) return;
            M.hent(k);
            if (!M.har(k + "v")) skrivPost(k + "v", M.rund(M.tal(k + "e") - M.tal(k + "s"), 1), 1);
            hentet = true;
        });
        return hentet;
    };
    /* Staar buretten omkring 0 ved start, skriver bordet selv tallet i
       skemaet, og eleven skal kun aflaese den ved omslaget. Rykker menisken
       sig, foer titreringen begynder, slettes tallet igen. */
    var OMKRING_NUL = 0.2;
    M.nyAuto = null;
    function autoStart(bord) {
        var k = M.kolonne(bord), c = M.glas(bord), id = k + "s", auto = TILSTAND.auto = TILSTAND.auto || {}, x;
        if (!k || k === "e1" || (M.har(id) && !auto[id])) return;
        if (M.har(id)) {
            x = bord.buretAflaesning(bord.g.buret);
            if (M.titrant(c) < 0.03 && !bord.g.buret.taendt && x && M.rund(Math.max(0, x.raa), 1) !== M.tal(id)) { delete POSTER[id]; delete auto[id]; }
            return;
        }
        if (k.charAt(0) === "b" && !M.har(k + "m") && M.vist(k + "m") === null) return;
        if (k.charAt(0) === "e" && !M.fortyndet() && B.volumen(c) < 15) return;
        /* Kolben skal have faaet indikatoren, for ellers er trinnet med den sprunget over */
        if (M.titrant(c) < 0.03 && (glasFejl(bord, k) || M.indikator(c) <= 3.5)) return;
        x = M.vist(id);
        if (x === null || x > OMKRING_NUL || bord.baerer || M.bedoem(id, x, bord)) return;
        skrivPost(id, x, 1);
        auto[id] = true;
        M.nyAuto = id;
    }

    function skrivPost(id, tal, dec) {
        var k = id.slice(0, 2);
        POSTER[id] = { tal: tal, tekst: M.komma(tal, dec) };
        /* Fra 0,0 mL er forbruget aflaesningen ved omslaget */
        if (/^[be][12][se]$/.test(id) && M.fraNul(k) && M.har(k + "e")) {
            POSTER[k + "v"] = { tal: M.tal(k + "e"), tekst: POSTER[k + "e"].tekst };
            return POSTER[k + "v"].tekst;
        }
        return null;
    }

    /* ----- Er buretten og kolben klar til en aflaesning? ------------------- */
    function buretFejl(bord) {
        var bu = bord.g.buret, a = bord.buretAflaesning(bu);
        if (!a) return TM.buretTom;
        if (bu.taendt) return TM.haneAaben;
        if (!bu.tragtAf) return TM.tragt;
        if (bu.luft > 0) return TM.spids;
        if (a.raa < -0.08) return TM.overNul;
        return null;
    }
    function glasFejl(bord, k) {
        var c = M.glas(bord);
        if (!c || c === bord.g.affald) return TM.intetGlas;
        if (k.charAt(0) === "b") {
            if (M.benz(c) < 1000 || M.eddike(c) > 50) return TM.forkertBenz;
            if (M.uoploest(c) > 4) return TM.ikkeOploest;
        } else if (!M.portionOk(c) || M.benz(c) > 20) return TM.forkertEddike;
        if (M.indikator(c) < 2.5) return TM.ingenIndikator;
        return null;
    }
    M.buretFejl = buretFejl;
    M.klar = function (bord, k) {
        var c = M.glas(bord);
        return !glasFejl(bord, k) && M.titrant(c) < 0.03;
    };

    function aflaesFejl(bord, tal) {
        var raa = bord.buretAflaesning(bord.g.buret).raa;
        if (Math.abs(tal - raa) <= 0.105) return null;
        /* Laest nedefra: 14,3 i stedet for 15,7 */
        if (Math.abs(tal - (2 * Math.ceil(raa) - raa)) <= 0.11 || Math.abs(tal - (bord.g.buret.type.nominel - raa)) <= 0.11) return TM.omvendt;
        return TM.aflaes;
    }

    /* Teksten i feltet -> { tal } eller { fejl } */
    M.laes = function (tekst, dec) {
        var s = String(tekst || "").replace(/\s/g, "").replace(/(mL|ml|g)$/, "").replace(".", ",");
        if (!/^\d+(,\d+)?$/.test(s)) return { fejl: TM.tom };
        /* dec er et antal eller [mindst, hoejst] */
        var n = (s.split(",")[1] || "").length, fra = dec.length ? dec[0] : dec, til = dec.length ? dec[1] : dec;
        if (n < fra || n > til) return { fejl: dec === 3 ? TM.dec3 : dec === 1 ? TM.dec1 : dec.length ? TM.dec12 : TM.dec2 };
        return { tal: parseFloat(s.replace(",", ".")), dec: n };
    };

    /* Bedoemmer et svar. null er rigtigt, ellers teksten om fejlen */
    M.bedoem = function (id, tal, bord) {
        var k = id.slice(0, 2), slags = id.charAt(2), f, c, bu = bord.g.buret;
        /* Tallet er det, bordet viste, da det kunne aflaeses */
        if (M.vist(id) !== null && Math.abs(tal - M.vist(id)) <= (slags === "m" ? 0.0006 : 0.105)) return null;
        if (id === "gen") return Math.abs(tal - (M.tal("e1v") + M.tal("e2v")) / 2) <= 0.051 ? null : TM.gen;
        if (slags === "m") {
            var vist = M.masseNu(bord);
            if (vist === null) vist = M.sidsteMasse;
            if (vist === null || vist < 0.0005) return TM.vaegtTom;
            if (Math.abs(tal - vist) > 0.0006) return TM.vaegt;
            if (tal < 0.15) return TM.vaegtLidt;
            if (tal > 0.2) return TM.vaegtMeget;
            return null;
        }
        if (slags === "v") return Math.abs(tal - (M.tal(k + "e") - M.tal(k + "s"))) <= 0.0051 ? null : TM.forbrug;
        /* Resten er aflaesninger af buretten */
        if ((f = buretFejl(bord))) return f;
        if ((f = glasFejl(bord, k))) return f;
        c = M.glas(bord);
        if (slags === "s") {
            if (M.titrant(c) > 0.03) return TM.harBase;
            if (B.volumen(bu) < M.krav(k)) return TM.forLidt;
            return aflaesFejl(bord, tal);
        }
        /* Omslaget */
        if (!M.lyseroed(c)) return TM.farve;
        if (!TILSTAND["omslag_" + k]) return TM.holder;
        if (Math.abs((bord.buretAflaesning(bu).raa - M.tal(k + "s")) - M.titrant(c)) > 0.4) return TM.brud;
        return aflaesFejl(bord, tal);
    };

    /* Det glas, der vejes af i (kemiol_faelles/js/maaling.js har den samme) */
    M.baad = function (bord) { return bord.g.baad; };

    /* Det, vaegten viser, naar vejebaaden med benzoesyre staar paa den */
    M.masseNu = function (bord) {
        var g = bord.g;
        if (g.baad.paa !== g.vaegt || bord.baerer === g.baad || NK.Stof.gram(g.baad.indhold, "benzoesyre(s)") < 0.02) return null;
        return parseFloat(bord.vaegtTekst(g.vaegt).replace("−", "-").replace(",", "."));
    };

    /* Forbruget, som eleven har aflaest paa kurven (js/regnestykke.js) */
    M.skrivForbrug = function (k, tal, dec) { skrivPost(k + "v", tal, dec); };

    M.noter = function (id, tekst, bord) {
        var l = M.laes(tekst, T.felter[id].dec);
        if (l.fejl) return { fejl: l.fejl };
        var f = M.bedoem(id, l.tal, bord);
        if (f) return { fejl: f };
        var forbrug = skrivPost(id, l.tal, l.dec);
        if (id.charAt(2) === "m") M.sidsteMasse = null;
        return { tal: l.tal, forbrug: forbrug };
    };

    /* Begyndte titreringen k ved 0,0 mL, spoerges der ikke om forbruget */
    M.fraNul = function (k) { return M.har(k + "s") && M.tal(k + "s") === 0; };

    /* Staar der et maaleresultat klar, som eleven mangler at skrive i feltet
       id? Det goer der, naar det rigtige tal ville blive godtaget nu. Kan
       tallet ikke laengere aflaeses, er vist det, bordet viste. */
    M.husk = function (id, bord) {
        var slags = id ? id.charAt(2) : "", tal = null, a, navn, x;
        if (!id || id === "gen" || slags === "v") return null;
        navn = slags === "m" ? "masse" : slags === "s" ? "start" : "slut";
        if (slags === "m") tal = M.masseNu(bord);
        else { a = bord.buretAflaesning(bord.g.buret); tal = a ? M.rund(Math.max(0, a.raa), 1) : null; }
        if (typeof tal === "number" && !M.bedoem(id, tal, bord)) return { slags: navn };
        x = M.vist(id);
        /* Titreres der videre efter omslaget, er tallet ikke endeligt */
        if (x === null || (navn === "slut" && bord.g.buret.taendt)) return null;
        return { slags: navn, vist: M.komma(x, slags === "m" ? 3 : 1) };
    };

    /* ----- Stopuret: farven skal holde i 30 sekunder med hanen lukket -------- */
    M.puls = function (bord) {
        var ny = M.masseNu(bord), c = M.glas(bord), u = M.ur, k = M.aktiv(), skift = false;
        if (ny !== null) M.sidsteMasse = ny;
        huskPuls(bord, ny);
        autoStart(bord);
        if (M.nyAuto) skift = true;
        var pink = !!k && !bord.g.buret.taendt && c !== bord.g.affald && M.titrant(c) > 1 && M.lyseroed(c);
        u.vaek = false;
        if (!pink) {
            if (u.siden !== null && !bord.g.buret.taendt && k && !TILSTAND["omslag_" + k]) skift = true;
            u.siden = null; u.sek = 0;
        } else {
            if (u.siden === null || bord.tid < u.siden) u.siden = bord.tid;
            u.sek = Math.min(M.HOLDER, (bord.tid - u.siden) * M.TEMPO);
            if (u.sek >= M.HOLDER && !TILSTAND["omslag_" + k]) { TILSTAND["omslag_" + k] = true; skift = true; }
        }
        return skift;
    };

    /* Er portionen til en titrering, der er i gang, haeldt i et forkert glas
       eller smidt ud? Saa skal dens tal vaek, ellers sidder eleven fast.
       Giver kolonnen, naar det har staaet paa i 1,5 sekund. */
    var tabtSiden = null;
    /* Ogsaa i et forkert glas er benzoesyren der endnu og kan haeldes tilbage */
    function glasser(bord) {
        return bord.liste.filter(function (c) { return c.kan.holder && !c.kan.flaske && !c.kan.pulver && !c.kan.sproejter && !c.kan.affald && !c.kan.vask && !c.kan.buret && c !== bord.g.affald && c !== bord.g.baad; });
    }
    M.tabt = function (bord) {
        var k = ["b1", "b2", "e1", "e2"].filter(function (k) {
            return !M.naaet(k) && (M.over(k) || M.har(k + (k.charAt(0) === "b" ? "m" : "s")));
        })[0];
        var vaek = !!k && !bord.koer.igang() && !bord.baerer && !(k.charAt(0) === "b" ? glasser(bord) : M.kolber(bord)).some(function (c) {
            /* En kolbe, der er flyttet fra buretten, er ikke tabt */
            return k.charAt(0) === "b" ? M.benz(c) > 1000 : M.eddike(c) > 1200;
        }) && !(k.charAt(0) === "b" && M.benz(bord.g.baad) > 1000);
        if (!vaek) { tabtSiden = null; return null; }
        if (tabtSiden === null || bord.tid < tabtSiden) tabtSiden = bord.tid;
        return bord.tid - tabtSiden > 1.5 ? k : null;
    };

    /* ----- Kolonnen laves om -------------------------------------------------- */
    M.sletKolonne = function (k, forloeb) {
        KOLONNER[k].forEach(function (id) { delete POSTER[id]; if (TILSTAND.auto) delete TILSTAND.auto[id]; });
        delete TILSTAND["omslag_" + k]; delete TILSTAND["begyndt_" + k];
        glem(KOLONNER[k]);
        var trin = KOLONNETRIN[k].slice();
        /* Det, der er regnet af tallene, falder med */
        if (k === "e1" || k === "e2") {
            delete POSTER.gen;
            trin.push("gen", "regnp");
            if (NK.KURVE && NK.KURVE.DATA.k === k) NK.KURVE.nulstil();
        }
        trin.push("regne");
        if (k.charAt(0) === "b") trin.push("regnc");
        if (forloeb) { trin.forEach(function (id) { delete forloeb.gjort[id]; }); forloeb.faerdig = false; }
        if (NK.REGN) NK.REGN.sletFor(k);
    };

    M.nulstil = function () {
        Object.keys(POSTER).forEach(function (x) { delete POSTER[x]; });
        Object.keys(TILSTAND).forEach(function (x) { delete TILSTAND[x]; });
        M.sidsteMasse = null;
        M.ur.siden = null; M.ur.sek = 0;
        TILSTAND.fortynd = false;
        NK.saetUdgave(false);
    };

    /* Siden er aabnet igen: tallene er der, men glassene er tomme. En
       halv titrering begynder forfra, og buretten skal fyldes. En
       titrering, der naaede omslaget, gaelder stadig. Giver sand, hvis
       noget skal laves om. */
    M.genopret = function (forloeb) {
        var om = false;
        /* Et forloeb fra foer valget fandtes, begyndte altid med fortyndingen */
        if (TILSTAND.fortynd === undefined) TILSTAND.fortynd = !M.kanSkifte();
        NK.saetUdgave(TILSTAND.fortynd);
        var naaet = M.naaet;
        ["b1", "b2", "e1", "e2"].forEach(function (k) {
            if (k.charAt(1) === "2" && !M.ekstra(k.charAt(0))) return;
            var ids = KOLONNER[k], faa = ids.filter(M.har).length;
            if (naaet(k)) return;
            var paaVej = faa > 0;
            if (!paaVej && !faa) paaVej = KOLONNETRIN[k].some(function (id) { return forloeb.gjort[id]; });
            if (paaVej) { M.sletKolonne(k, forloeb); om = true; }
        });
        if (!naaet("b1") || (M.ekstra("b") && !naaet("b2"))) ["fyld", "spids"].forEach(function (id) { delete forloeb.gjort[id]; });
        else if (!naaet("e1") || (M.ekstra("e") && !naaet("e2"))) delete forloeb.gjort.fyldE;
        if (!naaet("e1")) ["pip10", "maerke", "vend", "pip2", "vand2", "skyl7", "kal7", "skyl4", "kal4", "skylK", "elektrode"].forEach(function (id) { delete forloeb.gjort[id]; });
        return om;
    };
}());
