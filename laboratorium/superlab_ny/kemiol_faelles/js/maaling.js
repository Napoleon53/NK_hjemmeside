/* =====================================================================
   maaling.js - resultatskemaet, felterne og farven, der skal holde
   (oevelse 2-4; oevelse 1 har sin egen, som denne er lavet efter)

   Motoren maaler (vaegten og buretten), og eleven skriver. Et tal
   bedoemmes mod det, bordet viser i svaroejeblikket, og et forbrug mod
   elevens egne aflaesninger. Er omslaget overskredet, bliver tallet taget
   for gode varer; fejlen viser sig foerst i beregningen.

   Alt, der er saerligt for det ene forsoeg, staar i NK.FORSOEG
   (forsoegets js/forsoeg.js):
     id            til lageret, fx "kemiol2"
     masse         { stamme, stof, M, min, max, i(bord), gram(glas) }
                   stamme: true  én afvejning til maalekolben (post s0m),
                   ellers én til hver titrering (b1m og b2m).
                   i er de glas, det afvejede kan vaere haeldt i, og gram er
                   massen af det i glasset
     vejeglas      navnet paa det, der vejes af i. Uden: vejebaaden (baad).
                   Mohrtitreringen vejer af direkte i kolben
     kolonneAf(c)  "b" (standarden), "e" (proeven) eller null
     mangler(c,s)  noeglen til teksten om det, portionen mangler, foer der
                   titreres (tekst.js, maaling), ellers null
     titrant(c)    mL fra buretten, der er kommet i glasset
     omslag(c)     er farven ved omslaget der?
     kraever       { b, e } mL i buretten til en hel titrering
     genskab(bord, m)  maalekolben, som den stod efter vendingen

   Posterne: s0m/b1m masse, b1s start, b1e omslag, b1v forbrug, og det
   samme for b2, e1 og e2; gen er gennemsnittet af e1v og e2v.
   POSTER og TILSTAND er data og gemmes med forloebet (valg.historie).
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, FS = NK.FORSOEG;
    var T = NK.TEKST, TM = T.maaling;

    /* Kolonnen, den afvejede portion hoerer til: standarden i Del 1 ("b"),
       eller proeven i Del 2 (masse.del: "e", som chips i kemiol_mohr) */
    var MD = FS.masse.del || "b";
    var KOLONNER = { b1: [], b2: [], e1: [], e2: [] }, TITR = ["b1", "b2", "e1", "e2"];
    TITR.forEach(function (k) {
        if (k.charAt(0) === MD && !FS.masse.stamme) KOLONNER[k].push(k + "m");
        ["s", "e", "v"].forEach(function (x) { KOLONNER[k].push(k + x); });
    });
    if (FS.masse.stamme) KOLONNER.s0 = ["s0m"];

    var POSTER = {};
    var TILSTAND = {};      /* omslag_b1: true ... */

    var M = NK.MAALING = {
        KOLONNER: KOLONNER, POSTER: POSTER, TILSTAND: TILSTAND,
        HOLDER: 30, TEMPO: 10,     /* de 30 sekunder gaar ti gange saa hurtigt */
        ur: { siden: null, sek: 0, var: false }, sidsteMasse: null
    };

    M.tal = function (id) { return POSTER[id] ? POSTER[id].tal : null; };
    M.har = function (id) { return !!POSTER[id]; };
    /* Titrering 2 af standarden (b) eller proeven (e) er frivillig */
    M.ekstra = function (k) { return !!TILSTAND["ekstra_" + k]; };
    M.tilvaelg = function (k, forloeb) {
        if (M.ekstra(k)) return;
        TILSTAND["ekstra_" + k] = true;
        M.sletKolonne(k + "2", forloeb);
    };
    /* Forbruget til proeven, som beregningerne bruger, i mL */
    M.forbrug = function () { return M.ekstra("e") ? M.tal("gen") : M.tal("e1v"); };
    M.rund = function (x, d) { var f = Math.pow(10, d); return Math.round(x * f + 1e-9) / f; };
    M.komma = function (x, d) { return NK.Journal.komma(x, d); };

    /* ----- Hvad der er i et glas ------------------------------------------ */
    /* µmol af et eller flere stoffer */
    M.n = function (gg) {
        if (!gg || !gg.indhold) return 0;
        var o = B.samlet(gg), s = 0;
        for (var i = 1; i < arguments.length; i++) s += o.n[arguments[i]] || 0;
        return s;
    };
    M.titrant = function (gg) { return gg && gg.indhold ? FS.titrant(gg) : 0; };
    M.glas = function (bord) { return bord.underBuret(bord.g.buret); };
    M.kolber = function (bord) { return [bord.g.kolbe1, bord.g.kolbe2].filter(Boolean); };
    /* Det, der vejes af i: vejebaaden, eller kolben selv (FS.vejeglas) */
    M.baad = function (bord) { return bord.g[FS.vejeglas || "baad"]; };
    /* Farven ved omslaget: titreringen er i gang, og draaben er roert ud */
    M.omslag = function (gg) {
        return !!gg && !!gg.indhold && !(gg.lag && gg.lag.V > 0.001) && M.titrant(gg) > 1 && FS.omslag(gg);
    };
    /* Er portionen klar til at blive titreret? */
    M.klarPortion = function (c, s) { return !!c && FS.kolonneAf(c) === s && !FS.mangler(c, s); };

    /* Kolonnen, der titreres lige nu: start er skrevet, omslaget ikke */
    M.aktiv = function () {
        var k = NK.Side.nu && NK.Side.nu.bord ? M.kolonne(NK.Side.nu.bord()) : null;
        return k && (M.har(k + "s") || M.vist(k + "s") !== null) ? k : null;
    };

    /* ----- Det, bordet har vist -----------------------------------------------
       Hvert maaleresultat huskes, naar det kan aflaeses, ogsaa selv om eleven
       glemmer at skrive det ned. Saa kan det skrives bagefter, og intet skal
       laves om. begyndt_k: portionen er ved at blive titreret. */
    M.vist = function (id) { var v = TILSTAND.vist; return v && typeof v[id] === "number" ? v[id] : null; };
    M.over = function (k) { return !!TILSTAND["begyndt_" + k] || M.har(k + "s") || M.har(k + "e"); };
    function husk(id, x) { (TILSTAND.vist = TILSTAND.vist || {})[id] = x; }
    function glem(ids) { if (TILSTAND.vist) ids.forEach(function (id) { delete TILSTAND.vist[id]; }); }
    /* Kolonnen, som glasset under buretten hoerer til */
    M.kolonne = function (bord) {
        var c = M.glas(bord), s = c && c !== bord.g.affald ? FS.kolonneAf(c) : null;
        if (!s) return null;
        return !M.har(s + "1e") ? s + "1" : M.ekstra(s) && !M.har(s + "2e") ? s + "2" : null;
    };
    /* Posten til den masse, der skal afvejes nu */
    M.massePost = function () {
        if (FS.masse.stamme) return M.har("b1e") ? null : "s0m";
        return !M.har(MD + "1e") ? MD + "1m" : M.ekstra(MD) && !M.har(MD + "2e") ? MD + "2m" : null;
    };
    /* Posten til den masse, kolonnen k bygger paa */
    M.masseTil = function (k) { return FS.masse.stamme ? "s0m" : k + "m"; };
    M.harMasse = function (k) { var id = M.masseTil(k); return M.har(id) || M.vist(id) !== null; };

    function huskPuls(bord, ny) {
        var k = M.kolonne(bord), c = M.glas(bord), mp = M.massePost();
        /* Massen: portionen er haeldt fra vejebaaden */
        if (mp && ny === null && M.sidsteMasse !== null && !M.har(mp)) FS.masse.i(bord).forEach(function (x) {
            if (M.titrant(x) < 0.03 && Math.abs(FS.masse.gram(x) - M.sidsteMasse) < 0.08 * M.sidsteMasse) husk(mp, M.sidsteMasse);
        });
        if (!k) return;
        var t = M.titrant(c), s = k + "s", raa = bord.buretAflaesning(bord.g.buret), start = M.har(s) ? M.tal(s) : M.vist(s);
        /* Vaelges den ekstra titrering til, staar den gamle kolbe stadig under
           buretten. Den er ikke begyndelsen paa den nye */
        if (t > 0.5 && (k.charAt(1) === "1" || start !== null)) TILSTAND["begyndt_" + k] = true;
        if (buretFejl(bord)) return;
        raa = M.rund(Math.max(0, raa.raa), 1);
        if (t < 0.03) {
            husk(s, raa);
            /* En ny portion: den forrige titrering gaelder ikke laengere */
            if (!M.har(k + "e")) { glem([k + "e"]); delete TILSTAND["omslag_" + k]; delete TILSTAND["begyndt_" + k]; }
        } else if (TILSTAND["omslag_" + k] && start !== null && M.omslag(c) && Math.abs(raa - start - t) <= 0.4) husk(k + "e", raa);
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
        if (KOLONNER.s0 && !M.har("s0m") && M.vist("s0m") !== null && TILSTAND.omslag_b1) { M.hent("s0"); hentet = true; }
        TITR.forEach(function (k) {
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
        if (!k || (M.har(id) && !auto[id])) return;
        if (M.har(id)) {
            x = bord.buretAflaesning(bord.g.buret);
            if (M.titrant(c) < 0.03 && !bord.g.buret.taendt && x && M.rund(Math.max(0, x.raa), 1) !== M.tal(id)) { delete POSTER[id]; delete auto[id]; }
            return;
        }
        if (k.charAt(0) === (FS.masse.stamme ? "b" : MD) && !M.harMasse(k)) return;
        /* Noget skal maales foerst (oevelse 3: temperaturen). Ellers sprang
           det trin over sig selv, saa snart kolben stod under buretten */
        if (FS.foerStart && FS.foerStart(bord, k)) return;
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
        var c = M.glas(bord), s = k.charAt(0), f;
        if (!c || c === bord.g.affald) return TM.intetGlas;
        if (FS.kolonneAf(c) !== s) return TM[s === "b" ? "forkertB" : "forkertE"];
        f = M.titrant(c) < 0.03 ? FS.mangler(c, s) : null;
        return f ? TM[f] : null;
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
        if (n < fra || n > til) return { fejl: dec === 3 ? TM.dec3 : dec === 1 ? TM.dec1 : TM.dec12 };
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
            if (tal < FS.masse.min) return TM.vaegtLidt;
            if (tal > FS.masse.max) return TM.vaegtMeget;
            return null;
        }
        if (slags === "v") return Math.abs(tal - (M.tal(k + "e") - M.tal(k + "s"))) <= 0.0051 ? null : TM.forbrug;
        /* Resten er aflaesninger af buretten */
        if ((f = buretFejl(bord))) return f;
        if ((f = glasFejl(bord, k))) return f;
        c = M.glas(bord);
        if (slags === "s") {
            if (M.titrant(c) > 0.03) return TM.harTitrant;
            if (B.volumen(bu) < FS.kraever[k.charAt(0)]) return TM.forLidt;
            return aflaesFejl(bord, tal);
        }
        /* Omslaget */
        if (!M.omslag(c)) return TM.farve;
        if (!TILSTAND["omslag_" + k]) return TM.holder;
        if (Math.abs((bord.buretAflaesning(bu).raa - M.tal(k + "s")) - M.titrant(c)) > 0.4) return TM.brud;
        return aflaesFejl(bord, tal);
    };

    /* Det, vaegten viser, naar vejebaaden med stoffet staar paa den */
    M.masseNu = function (bord) {
        var g = bord.g, baad = M.baad(bord);
        if (baad.paa !== g.vaegt || bord.baerer === baad || NK.Stof.gram(baad.indhold, FS.masse.stof) < 0.02) return null;
        /* Er der kommet vand i kolben, viser vaegten ikke laengere massen af stoffet */
        if (FS.vejeglas && B.volumen(baad) > 0.05) return null;
        return parseFloat(bord.vaegtTekst(g.vaegt).replace("−", "-").replace(",", "."));
    };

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

    /* ----- Farven skal holde i 30 sekunder med hanen lukket ------------------ */
    M.puls = function (bord) {
        var ny = M.masseNu(bord), c = M.glas(bord), u = M.ur, k = M.aktiv(), skift = false;
        if (ny !== null) M.sidsteMasse = ny;
        huskPuls(bord, ny);
        autoStart(bord);
        if (M.nyAuto) skift = true;
        var der = !!k && !bord.g.buret.taendt && c !== bord.g.affald && M.omslag(c);
        if (!der) {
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
    /* Er portionen i et af de andre glas paa bordet, er den ikke tabt: den kan
       haeldes tilbage, og massen gaelder stadig */
    M.andreGlas = function (bord) {
        var g = bord.g, i = FS.masse.i(bord);
        return bord.liste.filter(function (c) {
            return c.kan.holder && !c.kan.flaske && !c.kan.pulver && !c.kan.sproejter && !c.kan.affald && !c.kan.vask && !c.kan.buret &&
                c !== g.affald && c !== M.baad(bord) && c !== g.postevand && i.indexOf(c) < 0;
        });
    };
    /* Mangler titreringen sin portion, og staar der noget i en kolbe, som ikke
       kan bruges (FS.gal), eller er den kun halvt fyldt (FS.halv)? Eleven maa
       tage den kolbe, han vil, saa hjaelpen foelger kolben og ikke nummeret
       (Niels sad fast i Del 2, 26. dec. 2026). s er slagsen, trinnet mangler */
    M.kolbehjaelp = function (bord, t) {
        var s = t && /^[be][12]$/.test(t.kol || "") && t.del !== "beregning" ? t.kol.charAt(0) : null;
        function fri(c) { return M.titrant(c) < 0.03 && B.volumen(c) > 0.5; }
        if (!s || (!FS.gal && !FS.halv)) return null;
        var k = M.kolber(bord), u = M.glas(bord);
        /* En titrering, der er i gang, eller en portion, der er god */
        if (k.some(function (c) { return FS.kolonneAf(c) === s && (M.titrant(c) < 0.03 || (c === u && M.har(t.kol + "s"))); })) return null;
        var h = k.filter(function (c) { return FS.halv && fri(c) && FS.halv(c, s); })[0];
        if (h) return { slags: "halv", kolbe: h, tekst: hjaelpetekst("halv", s, h) };
        h = k.filter(function (c) { return FS.gal && fri(c) && !FS.kolonneAf(c) && FS.gal(c, s); })[0];
        return h ? { slags: "gal", kolbe: h, tekst: hjaelpetekst("gal", s, h) } : null;
    };
    function hjaelpetekst(slags, s, kolbe) { return (NK.TEKST.husk[slags + s] || NK.TEKST.husk[slags]).replace(/\{glas\}/g, kolbe.titel); }
    /* Det glas, stamopløsningen er havnet i ved en fejl */
    M.forkertGlas = function (bord) {
        var m = FS.masse;
        if (!m.stamme || M.over("b1") || !M.harMasse("b1")) return null;
        return M.andreGlas(bord).filter(function (c) { return M.titrant(c) < 0.03 && B.volumen(c) > 1 && M.n(c, m.stof) < 8 && m.gram(c) > 0.3 * m.min; })[0] || null;
    };
    function ibaad(bord) { return NK.Stof.gram(M.baad(bord).indhold, FS.masse.stof) > 0.5 * FS.masse.min; }
    M.tabt = function (bord) {
        var k = null, m = FS.masse;
        if (m.stamme && !M.har("b1e") && M.vist("b1e") === null && M.har("s0m") && !M.over("b1") && !!M.forkertGlas(bord) === ibaad(bord) &&
            !m.i(bord).some(function (c) { return m.gram(c) > 0.3 * m.min; })) k = "s0";
        if (!k) k = TITR.filter(function (x) {
            var s = x.charAt(0);
            return !M.har(x + "e") && M.vist(x + "e") === null && (M.over(x) || (KOLONNER[x].indexOf(x + "m") >= 0 && M.har(x + "m"))) &&
                !M.kolber(bord).concat(M.andreGlas(bord)).some(function (c) { return FS.kolonneAf(c) === s; }) && !(s === MD && !m.stamme && ibaad(bord));
        })[0];
        if (!k || bord.koer.igang() || bord.baerer) { tabtSiden = null; return null; }
        if (tabtSiden === null || bord.tid < tabtSiden) tabtSiden = bord.tid;
        return bord.tid - tabtSiden > 1.5 ? k : null;
    };

    /* ----- Kolonnen laves om --------------------------------------------------
       Trinnene siger selv, hvilken kolonne de hoerer til (kol, forloeb.js) */
    M.sletKolonne = function (k, forloeb) {
        KOLONNER[k].forEach(function (id) { delete POSTER[id]; if (TILSTAND.auto) delete TILSTAND.auto[id]; });
        delete TILSTAND["omslag_" + k]; delete TILSTAND["begyndt_" + k];
        glem(KOLONNER[k]);
        if (k.charAt(0) === "e") delete POSTER.gen;
        if (forloeb) {
            NK.FORLOEB.trin.forEach(function (x) {
                if (x.kol === k || (x.id === "regne" && (!FS.fast || k.charAt(0) === "e")) || (k.charAt(0) === "e" && x.id === "gen") || (k.charAt(0) !== "e" && x.id === "regnc")) delete forloeb.gjort[x.id];
            });
            forloeb.faerdig = false;
        }
        if (NK.REGN) NK.REGN.sletFor(k);
        /* En ny opløsning i maalekolben: titreringerne af den gamle falder med */
        if (k === "s0") ["b1", "b2"].forEach(function (x) { M.sletKolonne(x, forloeb); });
    };

    M.nulstil = function () {
        Object.keys(POSTER).forEach(function (x) { delete POSTER[x]; });
        Object.keys(TILSTAND).forEach(function (x) { delete TILSTAND[x]; });
        M.sidsteMasse = null;
        M.ur.siden = null; M.ur.sek = 0;
    };

    /* Siden er aabnet igen: tallene er der, men glassene er tomme. En halv
       titrering begynder forfra, og buretten skal fyldes. En titrering, der
       naaede omslaget, gaelder stadig, og maalekolben staar med den opløsning,
       eleven havde lavet. Giver sand, hvis noget skal laves om. */
    M.genopret = function (forloeb, bord) {
        var om = false;
        function naaet(k) { return M.har(k + "e") || M.vist(k + "e") !== null; }
        function begyndt(k) {
            return KOLONNER[k].some(M.har) || NK.FORLOEB.trin.some(function (x) { return x.kol === k && forloeb.gjort[x.id]; });
        }
        if (KOLONNER.s0) {
            /* Massen gaelder ogsaa, naar den kun er vist og ikke skrevet ned */
            if (forloeb.gjort.vend && M.harMasse("b1")) FS.genskab(bord, M.har("s0m") ? M.tal("s0m") : M.vist("s0m"));
            else if (begyndt("s0")) { M.sletKolonne("s0", forloeb); om = true; }
        }
        TITR.forEach(function (k) {
            if (k.charAt(1) === "2" && !M.ekstra(k.charAt(0))) return;
            if (naaet(k)) return;
            if (begyndt(k)) { M.sletKolonne(k, forloeb); om = true; }
        });
        if (!naaet("b1") || (M.ekstra("b") && !naaet("b2"))) ["fyld", "spids"].forEach(function (id) { delete forloeb.gjort[id]; });
        else if (!naaet("e1") || (M.ekstra("e") && !naaet("e2"))) delete forloeb.gjort.fyldE;
        return om;
    };
}());
