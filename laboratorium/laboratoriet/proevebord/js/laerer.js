/* =====================================================================
   laerer.js - Kemichael paa proevebordet

   Selve figuren (gang, arm, ansigt, tale, klik paa ham og kaffen) staar
   i ../../../kemichael/kemichael.js. Her staar de scener, der hoerer til
   bordet.

   Uheld (laereren toerrer op):
     spild      et aabent glas blev rystet, saa det skvulpede ud
     vaeltet    et reagensglas blev sat paa bordet og vaeltede
     overloeb   en beholder loeb over
     prop       proppen sprang af under meget voldsom rystning (K5)
     slukket    vandet fra et glas slukkede flammen: han toerrer op og
                taender braenderen igen (taendIgen, K7)
     dampe      stinkskabet blev slukket med brom fremme: han loeber ind
                og taender udsugningen igen (laererUdsugning, K5)
     buret      buretten loeb ned paa flisen, fordi der ikke stod noget
                under den: han lukker hanen, foer han toerrer op
                (lukHane, K8), og buretten har sine egne ord (spildBuret,
                overloebBuret) - den gamle sc8.6's
     brom       er der brom i en pyt, han skal toerre op eller feje, sproejter
                han natriumthiosulfat paa den foerst (sprayTrin, K6): den
                orange farve gaar, og dampene holder op. Det gaelder alle
                hans oprydninger - spild, prop, knust glas

     brand      et brandfarligt oploesningsmiddel over en taendt braender
                blev antaendt: han loeber ind, kaster et brandtaeppe over,
                siger det og tager braenderen med sig resten af sessionen
                (laererBrand, K9 - den gamle sc6.9's)
     varmt      et toert glas, der var for varmt at tage i (intetSpildt,
                K9): der er intet at toerre op, saa det er en bemaerkning
                bag bordet og ikke en oprydning
     boette     paaskeaegget (M20): et pulverglas faldt ned i et glas, fordi
                der blev klikket paa pilen igen og igen, mens spatlen
                arbejdede (bord.boetteI). Han kommer ind bag bordet, siger
                noget, han ikke siger andre steder, og henter en ny boette -
                glasset med den gamle i rydder eleven selv op: i affaldet
                (laererBoette). Tavs henter han den stadig, uden at komme ind

   Bemaerkninger (bordet fortsaetter):
     spist      der blev taget en chip af en spiselig pose (bord.spis,
                K9): tredje gang regel 2 paa plakaten, sjette gang tager
                han posen
     affald     en hel flaske blev haeldt i affaldsdunken; han fylder
                den op igen, én gang
     sluklampe  lampen har staaet taendt uden glas: han slukker den
                (laererSlukLampe, kaldt af forsoegets forloeb, K5)
     dab        et saerlig godt forsoeg: han dabber (laererDab, kaldt af
                forsoegets forloeb med linjerne fra dets tekst.js, K5)

   Replikker fra forloebet (bordet fortsaetter):
     replik     forloebet (forloeb.js) har { sig } som konsekvens, eller et
                trin har sit eget sig, og side.js sender det herhen som
                laererReplik(tekst, valg, kilde). Han kommer ind, siger
                linjerne og gaar igen. valg kan have:
                  peg      navnet paa en genstand: han stiller sig ved den
                           og markerer den. Bag bordet (S8) standser han i
                           stedet dér, hvor der er plads, og peger paa den
                  glimt    id paa et glimt af hans baggrund, sagt til sidst
                  udtryk   "toer" (standard), "streng", "mild", "skeptisk"
                           eller et udtryk-objekt som i kemichael.js
                  ros      true: et forsoeg, der gik godt - det taeller i
                           regnskabet over forsoeg uden uheld (K.ros), som
                           dabbet goer (K8: »Rustfrit.«)
                Replikker venter paa hinanden i stedet for at falde sammen
                til én, og han overhoerer dem aldrig: det er forloebet, der
                har besluttet, at han skal tale. Mens han taler om en
                genstand, holder boblen sig fri af den (L.undgaa), og et
                uheld, der afbryder ham, laegger resten af replikken
                forrest i koeen, saa den bliver sagt bagefter.

   Mundkurven (M33, din afgoerelse 23. september):
     Er han gjort tavs (K.tavs() - knappen ved lyden, tasten L eller femte
     prik), kommer kun det igennem, han RYDDER OP efter: alt i laererUheld
     (spild, vaeltet, overloeb, varmt, prop), knust glas og dampene. Alt
     andet, han ville have sagt - forloebets replikker, tungmetal i vasken,
     en brugt spatel, en flaske i affaldet, det, der kogte over, lampen og
     dabbet - bliver til en linje nederst paa scenen (laererSomBesked) og
     noteres, som var det sagt, saa ingen vejledning gaar tabt. Det, han
     ville have GJORT uden for en oprydning, sker kun, hvis forloebet ellers
     ikke kan gennemfoeres: flasken i affaldet fyldes op én gang, men
     lampen bliver taendt - den var kun en bemaerkning.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = NK.Kemichael;
    var P = NK.Bord.prototype;

    var UDE = K.UDE;
    var HAENGER = K.HAENGER;

    /* Kaffen staar ved sikkerhedsplakaten (F58, kaffeSted i bord.js) -
       eller paa den foerste hylde, hvis rummet ingen plakat har - saa han
       gaar derhen, hvor koppen er, og ikke til et fast sted. Han stiller
       sig til hoejre for koppen, som han altid har gjort, hvis der er
       plads til ham dér; ellers til venstre for den, og saa raekker han
       armen mod den (kaffeArm) i stedet for op mod venstre. */
    function kopMidte(b) {
        var kop = b.g && b.g.kaffekop;
        if (!kop || !kop.type) return null;
        var r = b.rekt(kop, 0);
        return { x: r.x + r.b / 2, y: r.y + r.h * 0.4 };
    }
    function kopTilHoejre(b, m) {
        var k = b.laererSkala ? b.laererSkala() : 1;
        return m.x + 110 > NK.Scene.BREDDE - 112 * k;
    }
    K.paa(P, {
        kaffeX: function () {
            var m = kopMidte(this), H = NK.Scene.HYLDE;
            if (!m) return H ? H.x0 + 154 : 170;
            var k = this.laererSkala ? this.laererSkala() : 1;
            return kopTilHoejre(this, m) ? m.x - 100 * k : m.x + 110;
        },
        kaffeArm: function () {
            var m = kopMidte(this);
            if (!m || !kopTilHoejre(this, m)) return -0.5;
            return NK.klamp(this.pegVinkel(m.x, m.y), -1.1, 1.1);
        },
        fredet: ["spild"]
    });

    P.laererNytEkstra = function () {
        this.laererVent = [];
        this.uheldTal = {};
        this.flaskerFyldt = {};
        this.advaret = {};
    };

    /* ----- Hvad han opdager --------------------------------------------------
       Han skal ikke tale hele tiden. Uheld med farlige kemikalier og knust
       glas ser han altid; alt andet lader han passere i 60 % af tilfaeldene.
       laererAltid = true (selvtesten) slaar tilfaeldet fra. */
    var ALVORLIG = ["aetsende", "giftig", "brandfarlig", "oxiderende", "kronisk"];

    function alvorlig(maerker) {
        return !!maerker && maerker.some(function (m) { return ALVORLIG.indexOf(m) >= 0; });
    }

    function farligt(o) {
        return !!o && alvorlig(NK.Stof.faremaerker(o));
    }

    P.laererOpdager = function (farlig) {
        if (this.laererAltid || farlig) return true;
        return Math.random() < 0.4;
    };

    /* ----- Farlige kemikalier: han advarer, naar de spildes (F51) ----------
       Foer advarede han, foerste gang en farlig flaske blev taget. Nu siger
       han kun noget, naar noget farligt faktisk er kommet ud paa bordet:
       stoffets egne advarselslinjer (fare i stoftabellen) kommer, naar han
       har toerret op (laererUheld). Det, der ikke er spildt, er ikke farligt
       for nogen. */
    function farligeLinjer(farer) {
        var f = (farer || []).filter(function (x) { return x.trin.sig && alvorlig(x.trin.maerker); })[0];
        if (!f) return [];
        return (Array.isArray(f.trin.sig) ? f.trin.sig : [f.trin.sig]).map(function (t) { return sig(t); });
    }

    /* Bemaerkninger, der ventede paa, at laereren blev ledig. Noeglen
       afgoer, hvad der taeller som "den samme": som regel scenen (fn), men
       to forskellige replikker fra forloebet skal begge med. */
    P.laererKo = function (fn, arg, noegle) {
        noegle = noegle || fn;
        this.laererVent = this.laererVent || [];
        for (var i = 0; i < this.laererVent.length; i++) if (this.laererVent[i].noegle === noegle) return;
        this.laererVent.push({ fn: fn, arg: arg, noegle: noegle });
    };

    P.laererVentende = function () {
        var L = this.laerer;
        if (!L || L.scene || !this.laererVent || !this.laererVent.length) return;
        var v = this.laererVent.shift();
        if (this[v.fn]) this[v.fn](v.arg);
    };

    function sig(tekst) {
        return { sig: tekst, vis: 1.4 + tekst.length * 0.05, tid: 1.5 + tekst.length * 0.05 };
    }

    /* ----- M33: mundkurven (se hovedkommentaren) --------------------------- */
    function tavs() { return !!(K.tavs && K.tavs()); }

    /* Det, en tavs laerer ville have sagt: en linje nederst paa scenen, og
       i »Sagt i laboratoriet« paa samme vilkaar, som hvis han havde sagt
       det (scene afgoer, om siden noterer det). To linjer i samme oejeblik
       bliver til én besked og ikke til to, der overskriver hinanden. */
    P.laererSomBesked = function (linjer, scene) {
        var mig = this;
        var tekst = (Array.isArray(linjer) ? linjer : [linjer]).filter(function (l) { return !!l; }).map(function (l) {
            return NK.Vilkaar && NK.Vilkaar.udfyld ? NK.Vilkaar.udfyld(l, mig) : l;
        }).join(" ");
        if (!tekst) return false;
        if (NK.vedReplik) NK.vedReplik(tekst, { hvem: "", scene: scene || "replik" });
        var nu = this.tid || 0, sidst = this.tavsSidst;
        var vist = sidst && Math.abs(nu - sidst.tid) < 0.05 ? sidst.tekst + " " + tekst : tekst;
        this.tavsSidst = { tid: nu, tekst: vist };
        this.besked(vist);
        return true;
    };

    /* En kort bemaerkning: han kommer ind, siger replikkerne og gaar igen.
       mod er det sted paa bordet, det handler om: bag bordet standser han,
       hvor der er plads, og peger derhen i stedet for at gaa hen til det.
       foran: kun oprydningen efter et uheld bringer ham om foran bordet
       (F30); alt andet, ogsaa det, der kraever hans haender, sker bagfra. */
    function bemaerkning(mig, navn, x, udtryk, replikker, ekstra, mod, foran) {
        var trin = [{ udtryk: udtryk }, { gaa: x, mod: mod, foran: foran }];
        replikker.forEach(function (rp, i) {
            if (i > 0) trin.push({ tid: 0.2 });
            trin.push(sig(rp));
        });
        trin = trin.concat(ekstra || [], [
            { udtryk: { skeptisk: 0, briller: 0 } },
            { gaa: UDE }
        ]);
        mig.laererKoer(navn, trin, false);
    }

    /* ----- Replikker fra forloebet -------------------------------------------
       Se hovedkommentaren. Ansigtet vaelges med et navn, saa forloebet ikke
       skal kende tallene i kemichael.js. */
    var UDTRYK = {
        toer:     { vrede: 0.3, humoer: -0.3, roed: 0, skeptisk: 0.4, briller: 0 },
        streng:   { vrede: 0.7, humoer: -0.6, roed: 0.2, skeptisk: 0.5, briller: 1 },
        mild:     { vrede: 0.1, humoer: 0.3, roed: 0, skeptisk: 0, briller: 0 },
        skeptisk: { vrede: 0.3, humoer: -0.4, roed: 0, skeptisk: 0.9, briller: 1 }
    };

    P.laererReplik = function (tekst, valg, kilde) {
        if (!this.laerer) return false;
        valg = valg || {};
        var linjer = (Array.isArray(tekst) ? tekst : [tekst]).filter(function (t) { return !!t; });
        if (!linjer.length) return false;
        if (tavs()) {
            if (valg.ros && K.ros) K.ros();
            return this.laererSomBesked(linjer, "replik");
        }
        /* Samme kilde (fx en udloeser) staar kun i koeen én gang; to
           forskellige kilder staar der begge */
        var noegle = "replik:" + ((kilde && kilde.id) || linjer[0]);
        this.laererKo("laererSigReplik", { linjer: linjer, valg: valg }, noegle);
        this.laererVentende();
        return true;
    };

    /* Det sted, en replik peger paa: genstandens midte, lidt under dens
       top, saa armen peger paa den og ikke ned bag den */
    function pegPunkt(mig, gg) {
        var rk = mig.rekt(gg, 0);
        return { x: gg.p.x, y: rk.y + Math.min(24, rk.h * 0.3), rekt: rk };
    }

    P.laererSigReplik = function (a) {
        var v = a.valg || {};
        if (tavs()) {
            if (v.ros && K.ros) K.ros();
            this.laererSomBesked(a.linjer, "replik");
            return;
        }
        var udtryk = typeof v.udtryk === "string" ? UDTRYK[v.udtryk] : v.udtryk;
        udtryk = udtryk || UDTRYK.toer;
        var gg = v.peg && this.g ? this.g[v.peg] : null;
        var x = gg ? NK.klamp(gg.p.x - 180, 60, NK.Scene.BREDDE - 260)
                   : NK.klamp(NK.Scene.BREDDE * 0.35, 60, NK.Scene.BREDDE - 260);
        var ekstra = v.glimt && K.glimtTrin ? K.glimtTrin(v.glimt) : [];
        /* K8: en ros taeller i regnskabet over forsoeg uden uheld */
        if (v.ros && K.ros) ekstra = ekstra.concat(K.ros());
        var trin = [{ udtryk: udtryk }, { gaa: x, mod: gg ? pegPunkt(this, gg) : undefined }];
        if (gg) trin.push({ kald: function () { this.markér(v.peg, 4); this.laerer.undgaa = v.peg; } });
        a.linjer.forEach(function (rp, i) {
            if (i > 0) trin.push({ tid: 0.2 });
            var t = sig(rp);
            t.replikLinje = i;          /* saa en afbrudt replik ved, hvor langt den kom */
            trin.push(t);
        });
        trin = trin.concat(ekstra, [
            { kald: function () { this.laerer.undgaa = null; this.laerer.replikNu = null; } },
            { udtryk: { skeptisk: 0, briller: 0 } },
            { gaa: UDE }
        ]);
        this.laerer.replikNu = a;
        this.laererKoer("replik", trin, false);
    };

    /* Et uheld afbryder den scene, der koerer. Var det en replik fra
       forloebet, skal resten af den ikke gaa tabt: de linjer, der ikke er
       sagt, laegges forrest i koeen og siges, naar han er faerdig med at
       toerre op. Reglen om ikke at afbryde boblen gaelder stadig - det er
       scenen, der afbrydes, ikke den linje, der staar. */
    P.laererAfbryd = function () {
        var L = this.laerer;
        if (!L) return;
        var sc = L.scene, a = L.replikNu;
        if (sc && sc.navn === "replik" && a && a.linjer) {
            var sagt = 0;
            for (var j = 0; j < sc.trin.length && j <= sc.i; j++) {
                var tr = sc.trin[j];
                if (tr.replikLinje !== undefined && (j < sc.i || tr.startet)) sagt = tr.replikLinje + 1;
            }
            var rest = a.linjer.slice(sagt);
            this.laererVent = this.laererVent || [];
            if (rest.length) this.laererVent.unshift({ fn: "laererSigReplik", arg: { linjer: rest, valg: a.valg }, noegle: "replik:afbrudt" });
        }
        L.replikNu = null;
        L.undgaa = null;
        L.scene = null;
    };

    /* ----- Uheld: han toerrer op ------------------------------------------ */
    var REPLIK = {
        spild:    ["Det skal blandes, ikke kastes.", "Glasudstyr er ikke en rangle.", "Tredje gang. Køkkenrullen slipper op."],
        rystet:   ["Det skal blandes, ikke kastes.", "Glasudstyr er ikke en rangle.", "Tredje gang. Køkkenrullen slipper op."],
        vaeltet:  ["Et reagensglas kan ikke stå. Derfor stativet.", "Stativet. Lige der.", "Igen. Stativet står stadig samme sted."],
        overloeb: ["Fuldt er fuldt.", "Der står et tal på glasset. Det er et loft.", "Man kan ikke hælde to liter i en halv."],
        /* K3: et varmt glas ser ud præcis som et koldt */
        varmt:    ["Varmt glas ser ud præcis som koldt glas.", "Termometret først. Under 50 °C.", "Der hænger en tang ved pladen. Den er til netop det."],
        /* K5: proppen sprang af, fordi der blev rystet for voldsomt. Den
           kan kun springe to gange (prop.springer i udstyr.js) */
        prop:     ["Ryst med omtanke.", "Proppen er ikke en raket.", "Igen. Den sidder fast nu."],
        /* K7: vandet fra et glas slukkede flammen (den gamle sc1.3's linje
           foerst). Han taender den igen bagefter (taendIgen). */
        slukket:  ["Vand og flammer. Gæt, hvem der vinder.", "Igen. Flammen kan ikke lide vand.", "Tredje gang. Brænderen er ikke en vask."],
        /* K8: buretten har sine egne ord. Det, der loeb ned paa flisen, er
           ikke rystet ud, og det, der loeb over, er ikke haeldt forkert: den
           gamle sc8.6's »Hanen lukkes, naar der ikke staar noget under.«
           foerst. Forsoegets eget katalog kan have de samme to noegler. */
        spildBuret:    ["Hanen lukkes, når der ikke står noget under.", "Et glas under buretten. Hver gang.", "Tredje gang. Flisen er ikke et bægerglas."],
        overloebBuret: ["Buretten var fuld. Tragten er ikke et forråd.", "Fuld er fuld. Også i en buret.", "Igen. Kig på menisken, før du fylder."]
    };

    /* ----- K8: buretten loeb ned paa flisen - han lukker hanen ---------------
       Den gamle sc8.6's scene: han lukker hanen, foer han toerrer op - ellers
       loeb det bare videre, og naar han havde toerret op, kom der en ny pyt
       og et nyt uheld. At lukke hanen hoerer til oprydningen, som at taende
       udsugningen og braenderen igen, saa det sker ogsaa, naar han er tavs.
       Han staar foran bordet ved pytten og raekker op til hanen. Er den
       lukket, naar han kommer, er der intet trin. */
    function lukHane(mig, gg) {
        if (!gg || !gg.kan || !gg.kan.buret || !gg.taendt) return [];
        var t = gg.type;
        var h = NK.tilVerden(gg.p, gg.anker, t.ror.x, t.hane.y);
        return [
            { arm: function () { return this.pegVinkel(h.x, h.y); }, tid: 0.4 },
            { kald: function () { if (gg.taendt && this.buretHane) this.buretHane(gg, false); } },
            { tid: 0.3 },
            { arm: HAENGER, tid: 0.4 }
        ];
    }

    /* ----- K7: vandet slukkede flammen - han taender den igen -------------
       Den gamle sc1.3's scene: han toerrer op og taender braenderen. Han
       staar allerede ved pytten foran bordet, saa han raekker armen frem.
       Det hoerer til oprydningen, som udsugningen i sc6.8 (laererUdsugning)
       - derfor sker det ogsaa, naar han er tavs. Braenderen er den slukkede
       flamme naermest pytten; er der ingen, er der intet trin. */
    function taendIgen(mig, slags, pyt) {
        if (slags !== "slukket") return [];
        var br = null, bedst = Infinity;
        (mig.liste || []).forEach(function (c) {
            if (!c.kan || !c.kan.flamme || c.taendt || (mig.synlig && !mig.synlig(c))) return;
            var d = Math.abs(c.p.x - (pyt ? pyt.x : c.p.x));
            if (d < bedst) { bedst = d; br = c; }
        });
        if (!br) return [];
        return [
            { arm: 1.2, tid: 0.4 },
            { kald: function () {
                if (br.taendt) return;
                br.taendt = true;
                if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
                this.besked(br.titel.charAt(0).toUpperCase() + br.titel.slice(1) + " er tændt igen.");
                this.haendelse("taendt", br);
                this.aendret("plade");
            } },
            { tid: 0.4 },
            { arm: HAENGER, tid: 0.4 }
        ];
    }

    /* ----- Brom paa bordet: natriumthiosulfat foerst (K6) ----------------------
       Den gamle sc2.6's oprydning havde et trin foer koekkenrullen:
       »Uskadeliggoer bromvandet« med en sprayflaske med natriumthiosulfat.
       Br2 + 2 S2O3²⁻ -> 2 Br⁻ + S4O6²⁻, og saa kan der toerres op. Pytten ved
       selv, om den damper (bord.pytterMedDamp); er der ingen, er der intet
       trin, og scenen er, som den var. Han staar allerede foran bordet ved
       pytten, saa han raekker bare armen frem og sproejter. Anden gang
       tager han forsoegets egen vending, hvis der er en (»spray«, M18). */
    var SPRAY = ["Brom på bordet. Først natriumthiosulfat, så køkkenrulle.",
                 "Thiosulfat igen. Brommet skal gøres uskadeligt, før der tørres op.",
                 "Du kender rækkefølgen: thiosulfat, køkkenrulle, handsker af."];

    function sprayTrin(mig) {
        var pytter = mig.pytterMedDamp ? mig.pytterMedDamp() : [];
        if (!pytter.length) return [];
        mig.uheldTal = mig.uheldTal || {};
        mig.uheldTal.spray = (mig.uheldTal.spray || 0) + 1;
        var k = mig.uheldTal.spray;
        var egen = k > 1 && K.katalogReplik ? K.katalogReplik("spray") : "";
        var replik = egen || SPRAY[Math.min(k, SPRAY.length) - 1];
        return [
            { sig: replik, vis: 2.4, tid: 0.2 },
            { kald: function () { this.laerer.baerer = "spray"; } },
            { arm: 1.35, tid: 0.4 },
            { kald: function () { if (NK.Lyd && NK.Lyd.spray) NK.Lyd.spray(); } },
            { tid: 1.5, hver: function (t) {
                var b = this, S = NK.Scene;
                this.laerer.arm = 1.35 + Math.sin(t * Math.PI * 5) * 0.05;
                pytter.forEach(function (py) {
                    b.neutraliserPyt(py, NK.blod(t));
                    /* Taagen fra dysen laegger sig paa pytten */
                    if (Math.random() < 0.5) {
                        b.dampe.push({ x: py.x + NK.r(-0.8, 0.8) * py.rx, y: (py.y === undefined ? S.BORD : py.y) - NK.r(8, 26),
                                       vx: NK.r(-20, 20), vy: NK.r(4, 18), rad: NK.r(3, 6), liv: 0.6, farve: { r: 236, g: 242, b: 246 } });
                    }
                });
            } },
            { kald: function () {
                var b = this;
                if (NK.Lyd && NK.Lyd.spray) NK.Lyd.spray();
                pytter.forEach(function (py) { b.neutraliserPyt(py, 1); });
                this.laerer.baerer = null;
            } },
            { arm: HAENGER, tid: 0.3 }
        ];
    }

    P.laererUheld = function (slags, gg) {
        var mig = this;
        var L = this.laerer;
        if (!L) return;
        if (slags === "boette") return this.laererBoette(gg);
        if (slags === "knust") return this.laererKnust(gg);
        if (slags === "dampe") return this.laererUdsugning(gg);
        /* K9: branden, og et toert glas, der var for varmt at tage i */
        if (slags === "brand") return this.laererBrand(gg);
        if (gg.intetSpildt) { gg.intetSpildt = false; return this.laererIntetSpildt(slags, gg); }
        /* Det, der loeb ud: farligt indhold ser han altid */
        var maerker = gg.spildtMaerker || (gg.indhold ? NK.Stof.faremaerker(NK.Beholder.samlet(gg)) : []);
        var advarsel = farligeLinjer(gg.spildtFarer);
        gg.spildtMaerker = null;
        gg.spildtFarer = null;
        if (!this.laererOpdager(alvorlig(maerker))) return;
        /* F41: han greb ind, saa tegneserien maa sige, at han toerrede op */
        if (this.opryddet) this.opryddet[slags + "_" + gg.navn] = "laerer";
        this.laererAfbryd();
        this.uheldTal = this.uheldTal || {};
        /* K8: buretten har sine egne ord (spildBuret, overloebBuret) */
        var noegle = gg.kan && gg.kan.buret && REPLIK[slags + "Buret"] ? slags + "Buret" : slags;
        this.uheldTal[noegle] = (this.uheldTal[noegle] || 0) + 1;
        var liste = REPLIK[noegle] || REPLIK.spild;
        /* M18: foerste gang siger han det faelles. Sker det igen, tager han
           forsoegets egen vending, hvis animationen har en (tekst.js
           "kemichael") */
        var egen = this.uheldTal[noegle] > 1 && K.katalogReplik ? K.katalogReplik(noegle) : "";
        var replik = egen || liste[Math.min(this.uheldTal[noegle], liste.length) - 1];
        var pyt = this.pytter[this.pytter.length - 1];
        this.laererKoer("spild", [
            { tid: 0.5 },
            { udtryk: { vrede: 0.9, humoer: -0.8, roed: 0.3, skeptisk: slags === "overloeb" ? 0.8 : 0, briller: slags === "vaeltet" ? 1 : 0 } },
            { gaa: function () { return NK.klamp((pyt ? pyt.x : gg.p.x) - 130, 60, NK.Scene.BREDDE - 260); }, foran: true }
        ].concat(lukHane(this, gg), [
            K.suk(),
            { sig: replik, vis: 2.4, tid: 0.3 },
            { udtryk: { skeptisk: 0, briller: 0 } }
        ]).concat(sprayTrin(this), [
            /* K10: paa et bord set ovenfra staar han ved forkanten, og
               armen med papiret peger hen mod pytten. Ellers 1,8 som foer */
            { arm: function () {
                return NK.Scene.PLAN === "ovenfra" && this.pegVinkel ? this.pegVinkel(pyt ? pyt.x : gg.p.x, pyt ? pyt.y : gg.p.y) : 1.8;
            }, tid: 0.5 },
            { kald: function () { this.laerer.baerer = "papir"; if (NK.Lyd && NK.Lyd.papir) NK.Lyd.papir(); } },
            { tid: 1.8, hver: function (t) {
                this.laerer.arm = this.laerer.armTil + Math.sin(t * Math.PI * 7) * 0.14;
                this.pytter.forEach(function (p) { p.vaad = Math.min(p.vaad, 1 - t); });
                /* K8: toerAlt - en plet af permanganat bliver tilbage */
                if (t >= 0.99) { if (this.toerAlt) this.toerAlt(); else this.pytter = []; }
            } },
            { kald: function () { this.laerer.baerer = null; if (NK.Lyd && NK.Lyd.brum) NK.Lyd.brum(); } },
            { arm: HAENGER, tid: 0.4 }
        ]).concat(taendIgen(this, slags, pyt), advarsel.length ? [{ udtryk: { skeptisk: 0.6, briller: 1 } }].concat(advarsel) : [], K.uheld(), [
            { gaa: UDE }
        ]));
    };

    /* ----- Uheld: et glas er knust, han fejer og henter et nyt ------------- */
    var KNUST = ["Det var et glas. Nu er det affald.", "Glas er skrøbeligt. Det står i navnet.", "Tredje glas. Jeg har en kasse til det."];

    P.laererKnust = function (gg) {
        var L = this.laerer;
        if (this.opryddet) this.opryddet["knust_" + gg.navn] = "laerer";
        var advarsel = farligeLinjer(gg.spildtFarer);
        gg.spildtFarer = null;
        this.laererAfbryd();
        this.uheldTal = this.uheldTal || {};
        this.uheldTal.knust = (this.uheldTal.knust || 0) + 1;
        var egenKnust = this.uheldTal.knust > 1 && K.katalogReplik ? K.katalogReplik("knust") : "";
        /* K9: forsoeget kan have ord til netop den genstand (»knust_heptan«
           i sc6.9's katalog) - de kommer foerst, ogsaa foerste gang, og i
           raekkefoelge: anden gang den samme genstand knuses, er det den
           anden linje (»To petriskåle. Jeg fører regnskab.«), og derefter
           den sidste. Det taelles over hele sessionen, som i den gamle, saa
           det overlever Start forfra (laererNytEkstra roerer det ikke) */
        this.knustGenstand = this.knustGenstand || {};
        var nNavn = this.knustGenstand[gg.navn] = (this.knustGenstand[gg.navn] || 0) + 1;
        var navnListe = K.katalogNu ? K.katalogNu()["knust_" + gg.navn] : null;
        var egenNavn = navnListe && navnListe.length ? navnListe[Math.min(nNavn, navnListe.length) - 1] : "";
        var replik = egenNavn || egenKnust || KNUST[Math.min(this.uheldTal.knust, KNUST.length) - 1];
        var sx = 0;
        this.skaar.forEach(function (s) { sx += s.x; });
        sx = this.skaar.length ? sx / this.skaar.length : gg.p.x;
        var x = NK.klamp(sx - 150, 60, NK.Scene.BREDDE - 260);
        this.laererKoer("spild", [
            { tid: 0.5 },
            { udtryk: { vrede: 0.9, humoer: -0.9, roed: 0.3, briller: 1 } },
            { gaa: x, foran: true },
            K.suk(1.2),
            { sig: replik, vis: 2.4, tid: 0.3 },
            { udtryk: { briller: 0 } }
        ].concat(sprayTrin(this), [
            { kald: function () { this.laerer.baerer = "kost"; } },
            { arm: 2.0, tid: 0.5 },
            { tid: 2.4, hver: function (t) {
                this.laerer.arm = 2.0 + Math.sin(t * Math.PI * 6) * 0.25;
                var maalX = this.laerer.x + 70;
                this.skaar.forEach(function (s) {
                    s.hvile = true;
                    s.x = NK.lerp(s.x, maalX, 0.06);
                    s.alfa = Math.min(s.alfa, 1.3 - t * 1.3);
                });
                this.pytter.forEach(function (p) { p.vaad = Math.min(p.vaad, 1 - t); });
                if (t >= 0.99) { this.skaar = []; if (this.toerAlt) this.toerAlt(); else this.pytter = []; }
            } },
            { kald: function () { this.laerer.baerer = null; } },
            { arm: HAENGER, tid: 0.4 }
        ]).concat(advarsel, [
            sig("Jeg henter et nyt.")
        ].concat(K.glimtTrin("kunst"), K.uheld(), [
            { gaa: UDE },
            { kald: function () { this.genopstil(gg); if (NK.Lyd && NK.Lyd.dunk) NK.Lyd.dunk(); } }
        ])));
    };

    /* ----- M20: paaskeaegget - hele boetten i glasset -----------------------
       Linjerne findes ikke andre steder. Han kommer ind bag bordet og
       peger paa glasset (»ord bagved«): der er intet at toerre op, og
       glasset med boetten i rydder eleven selv op. Men forloebet kan ikke
       undvaere boetten, saa han henter en ny, naar han gaar - ogsaa tavs
       (M33), og saa uden at komme ind. Anden og tredje gang siger han
       noget andet; et forsoeg kan give sine egne (tekst.js, »boette«). */
    var BOETTE = [
        ["Hele bøtten?", "Glas opløses ikke. Det er derfor, vi bruger det.", "Den ryger i affaldet sammen med glasset. Jeg henter en ny."],
        ["Igen. Jeg har flere bøtter, end jeg har tålmodighed.", "Men ikke mange flere."],
        ["Nu tæller jeg bøtter i stedet for uheld."]
    ];

    P.laererBoette = function (jar) {
        var mig = this;
        this.uheldTal = this.uheldTal || {};
        var k = this.uheldTal.boette = (this.uheldTal.boette || 0) + 1;
        var egen = k > 1 && K.katalogReplik ? K.katalogReplik("boette") : "";
        var linjer = egen ? [egen] : BOETTE[Math.min(k, BOETTE.length) - 1];
        var c = jar && jar.iGlas && this.g ? this.g[jar.iGlas] : null;
        function nyBoette() { if (mig.liste.indexOf(jar) >= 0) mig.genopstil(jar); }
        if (tavs()) {
            nyBoette();
            return this.laererSomBesked(linjer, "boette");
        }
        this.laererAfbryd();
        var mod = c ? pegPunkt(this, c) : null;
        var x = NK.klamp((c ? c.p.x : NK.Scene.BREDDE / 2) - 150, 60, NK.Scene.BREDDE - 260);
        var trin = [
            { tid: 0.4 },
            { udtryk: { vrede: 0.5, humoer: -0.4, roed: 0.1, skeptisk: 0.9, briller: 1 } },
            { gaa: x, mod: mod, foran: false }
        ];
        linjer.forEach(function (l, i) {
            if (i > 0) trin.push({ tid: 0.2 });
            trin.push(sig(l));
        });
        this.laererKoer("boette", trin.concat(K.uheld(), [
            { udtryk: { skeptisk: 0, briller: 0 } },
            { gaa: UDE },
            { kald: function () { nyBoette(); if (NK.Lyd && NK.Lyd.dunk) NK.Lyd.dunk(); } }
        ]), false);
    };

    /* ----- Uheld: stinkskabet er slukket, og dampene er ude (K5) ------------
       Han loeber ind og taender udsugningen igen. Kontakten sidder paa
       stinkskabets stolpe og ikke paa bordet, saa han goer det bagfra:
       han standser, hvor der er plads, og raekker armen derop. Der er
       intet at toerre op - dampene gaar af sig selv, naar skabet suger
       igen. Replikken skifter, hvis det sker igen, som i den gamle sc6.8,
       og tredje gang tager han forsoegets egen vending, hvis der er en. */
    var UDSUGNING = ["Udsugningen er ikke pynt.", "Igen. Den skal være tændt.", "Nu bliver den stående tændt."];

    P.laererUdsugning = function (gg) {
        var sk = this.stinkskab, kt = sk && sk.kontakt;
        if (!kt || sk.taendt !== false) return;
        if (this.opryddet) this.opryddet["dampe_" + gg.navn] = "laerer";
        this.laererAfbryd();
        this.uheldTal = this.uheldTal || {};
        this.uheldTal.dampe = (this.uheldTal.dampe || 0) + 1;
        var k = this.uheldTal.dampe;
        var egen = k > 2 && K.katalogReplik ? K.katalogReplik("dampe") : "";
        var replik = egen || UDSUGNING[Math.min(k, UDSUGNING.length) - 1];
        this.laererKoer("spild", [
            { udtryk: { vrede: 0.9, humoer: -0.8, roed: 0.35, skeptisk: 0, briller: 0 } },
            /* Til venstre for panelet, saa armen raekker op mod hoejre til
               kontakten og ikke ind over ham selv */
            { gaa: kt.x - 95, loeb: true },
            { kald: function () { this.laerer.hovedMaal = this.kigVinkel ? this.kigVinkel(kt.x) : 0; } },
            { sig: replik, vis: 2.4, tid: 0.2 },
            { arm: function () { return this.pegVinkel(kt.x, kt.y); }, tid: 0.45 },
            { kald: function () { if (this.skiftUdsugning) this.skiftUdsugning(true); } },
            { tid: 1.0 },
            { arm: HAENGER, tid: 0.4 },
            K.suk()
        ].concat(K.uheld(), [
            { gaa: UDE }
        ]));
    };

    /* ----- Et toert glas, der var for varmt (K9) --------------------------------
       Der er intet at toerre op, saa han kommer ikke om foran bordet (F30):
       han siger det bagfra og peger paa glasset. Anden gang tager han
       forsoegets egen vending, som i laererUheld. */
    P.laererIntetSpildt = function (slags, gg) {
        this.uheldTal = this.uheldTal || {};
        this.uheldTal[slags] = (this.uheldTal[slags] || 0) + 1;
        var liste = REPLIK[slags] || REPLIK.spild;
        var egen = this.uheldTal[slags] > 1 && K.katalogReplik ? K.katalogReplik(slags) : "";
        var replik = egen || liste[Math.min(this.uheldTal[slags], liste.length) - 1];
        if (this.opryddet) this.opryddet[slags + "_" + gg.navn] = "laerer";
        if (tavs()) return this.laererSomBesked(replik, "spild");
        bemaerkning(this, "spild", NK.klamp(gg.p.x - 180, 60, NK.Scene.BREDDE - 260), { vrede: 0.6, humoer: -0.5, roed: 0.1, briller: 1 },
            [replik], K.uheld(), pegPunkt(this, gg), false);
    };

    /* ----- Branden (K9, den gamle sc6.9's) -------------------------------------
       Et brandfarligt oploesningsmiddel over en taendt braender blev
       antaendt (bord.startBrand). Han loeber ind foran bordet, kaster et
       brandtaeppe over, og ilden gaar ud (bord.slukBrand). Saa siger han
       det, regel 3 paa plakaten lyser, og han tager braenderen og glasset,
       der braendte, med sig (bord.konfisker): braenderen kommer ikke igen
       i den session, og forsoeget skal startes forfra. Det hoerer til
       oprydningen, saa det sker ogsaa, naar han er tavs. */
    var BRAND = ["Træd tilbage!", "Heptan og åben ild? Heller ikke i et stinkskab.", "Brænderen tager jeg."];

    P.laererBrand = function (gg) {
        var mig = this, b = this.brand, br = b && b.braender;
        if (this.opryddet) this.opryddet["brand_" + gg.navn] = "laerer";
        this.laererAfbryd();
        var L = this.laerer;
        var ord = BRAND.slice();
        var egen = K.katalogReplik ? K.katalogReplik("brand") : "";
        if (egen) ord[1] = egen;
        var o = NK.Beholder.aabning(gg);
        var tale = function (t) { return tavs() ? [{ kald: function () { mig.laererSomBesked(t, "spild"); } }] : [sig(t)]; };
        this.laererKoer("spild", [
            { tid: 0.5 },
            { udtryk: { vrede: 1, humoer: -1, roed: 0.3 } },
            { gaa: function () { return NK.klamp(o.x - 150, 60, NK.Scene.BREDDE - 260); }, foran: true, loeb: true }
        ].concat(tale(ord[0]), [
            { arm: -1.4, tid: 0.3 },
            { kald: function () {
                var h = this.laererHaand();
                if (this.brand) this.brand.taeppe = { x: h.x, y: h.y, v: -0.6, fra: { x: h.x, y: h.y }, landet: false };
            } },
            { arm: 1.1, tid: 0.55, hver: function (t) {
                var tp = this.brand && this.brand.taeppe;
                if (!tp) return;
                var e = NK.blod(t), oo = NK.Beholder.aabning(gg);
                tp.x = NK.lerp(tp.fra.x, oo.x, e);
                tp.y = NK.lerp(tp.fra.y, oo.y - 30, e) - Math.sin(Math.PI * e) * 90;
                tp.v = NK.lerp(-0.6, 0, e);
            } },
            { kald: function () {
                if (this.brand && this.brand.taeppe) this.brand.taeppe.landet = true;
                if (this.slukBrand) this.slukBrand();
            } },
            { arm: HAENGER, tid: 0.4 },
            { tid: 1.1 },
            { udtryk: { vrede: 1, humoer: -1, roed: 0.9 } },
            { kald: function () { this.laerer.plakatRegel = 3; } }
        ], tale(ord[1]), [
            { kald: function () { this.laerer.plakatRegel = 0; } }
        ], K.glimtTrin("oejenbryn"), K.uheld(), tale(ord[2]), [
            { arm: 1.38, tid: 0.55 },
            { kald: function () {
                var navne = [];
                if (br) navne.push(br.navn);
                this.konfisker(navne, true);
                this.konfisker([gg.navn], false);
                if (this.brandSlut) this.brandSlut();
                this.laerer.baerer = "brandbundt";
            } },
            { arm: 0.5, tid: 0.45 },
            { tid: 0.5 },
            { kald: function () { if (NK.Lyd && NK.Lyd.brum) NK.Lyd.brum(); } },
            { gaa: UDE },
            { kald: function () { this.laerer.baerer = null; } }
        ]));
        if (L) L.plakatRegel = 0;
    };

    /* ----- Lampen staar taendt uden glas (K5) --------------------------------
       Forsoeget beder om det (en udloeser i sc6.8's forloeb), naar lampen
       har staaet taendt uden et glas i holderen i tyve sekunder. Han
       kommer, peger paa kontakten og slukker den - bagfra, som alt andet,
       der ikke er oprydning. Glimtet er den gamle sc6.8's. */
    P.laererSlukLampe = function (navn) {
        if (!this.laerer) return false;
        this.laererKo("laererSlukLampeNu", navn || "lampe", "sluklampe");
        this.laererVentende();
        return true;
    };

    P.laererSlukLampeNu = function (navn) {
        var lampe = this.g && this.g[navn || "lampe"];
        if (!this.laerer || !lampe || !lampe.taendt) return false;
        if (tavs()) return this.laererSomBesked("Sluk lampen, når den ikke bruges.", "sluklampe");
        var kn = lampe.type.knap ? NK.tilVerden(lampe.p, lampe.anker, lampe.type.knap.x, lampe.type.knap.y) : { x: lampe.p.x, y: lampe.p.y - 20 };
        this.laererKoer("sluklampe", [
            { udtryk: { vrede: 0.8, humoer: -0.6, roed: 0.1 } },
            { gaa: kn.x, mod: { x: kn.x, y: kn.y } },
            sig("Sluk lampen, når den ikke bruges."),
            { kald: function () {
                if (!lampe.taendt) return;
                lampe.taendt = false;
                if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
                this.besked("Lampen er slukket.");
                this.haendelse("taendt", lampe);
                this.aendret("lampe");
            } },
            { tid: 0.5 },
            { kald: function () { if (NK.Lyd && NK.Lyd.brum) NK.Lyd.brum(); } },
            { arm: HAENGER, tid: 0.4 }
        ].concat(K.glimtTrin("stroem"), [
            { gaa: UDE }
        ]), false);
        return true;
    };

    /* ----- Et saerlig godt forsoeg: han dabber (K5) --------------------------
       Forsoeget afgoer, hvad der er saerlig godt (en udloeser i sc6.8's
       forloeb), og giver linjerne med fra sit tekst.js. Selve dabbet er den
       gamle sc6.8's: armen op og hovedet ind i albuen, et dunk og et nik.
       Det er en ros, saa det giver ogsaa et glimt, naar forsoeg i traek
       uden uheld naar 3, 6 eller 10 (K.ros). */
    P.laererDab = function (linjer) {
        if (!this.laerer) return false;
        /* Han venter, til han er faerdig med det, han er i gang med - som
           regel forloebets bemaerkning om bundfaldet */
        this.laererKo("laererDabNu", linjer, "dab");
        this.laererVentende();
        return true;
    };

    P.laererDabNu = function (linjer) {
        var L = this.laerer;
        if (!L) return false;
        linjer = (linjer && linjer.length ? linjer : ["Flot!", "Et rigtigt kontrolforsøg."]).slice();
        if (tavs()) { K.ros(); return this.laererSomBesked(linjer, "dab"); }
        /* Armen er hans hoejre (til hoejre paa skaermen), og v = 0 er lige
           op: 0,85 er skraat op og ud. Hovedet boejer sig den anden vej,
           ned i den albue, der ikke tegnes. Den gamle sc6.8's -2,35 pegede
           ned bag bordet med den nye figur. Hovedets drejning glider mod
           hovedMaal, saa den skal saettes dér og ikke kun i hovedV. */
        function hoved(l, e) { l.hovedMaal = -0.6 * e; l.hovedV = -0.6 * e; l.hovedDx = -20 * e; l.hovedDy = 16 * e; }
        this.laererKoer("dab", [
            { udtryk: { vrede: 0, humoer: 1, roed: 0, skeptisk: 0, briller: 0 } },
            { gaa: function () { return this.laererPlads ? this.laererPlads({ x: NK.Scene.BREDDE * 0.5 }) : NK.Scene.BREDDE * 0.4; } },
            { sig: linjer[0], vis: 1.2, tid: 0.9 },
            { kald: function () { if (NK.Lyd && NK.Lyd.bom) NK.Lyd.bom(); } },
            { arm: 0.85, tid: 0.28, hver: function (t) { hoved(this.laerer, NK.blod(t)); } },
            { tid: 1.4, hver: function (t) { this.laerer.nik = Math.sin(t * Math.PI * 4) * 2; } },
            { arm: HAENGER, tid: 0.4, hver: function (t) { hoved(this.laerer, 1 - NK.blod(t)); this.laerer.nik = 0; } }
        ].concat(linjer.slice(1).map(function (t) { return sig(t); }), K.glimtTrin("dab"), K.ros(), [
            { gaa: UDE }
        ]), false);
        return true;
    };

    /* ----- Bemaerkninger --------------------------------------------------- */
    P.laererHaendelse = function (type, data) {
        /* K9: der blev spist af en pose - det ser han tredje gang */
        if (type === "spist" && data && data.antal % 3 === 0) {
            this.laererKo("laererSpist", data, "spist");
            this.laererVentende();
        }
        /* En hel flaske i affaldet opdager han maaske; en kolbe, opstillingen
           har sagt skal fyldes igen (genopfyld), opdager han altid (S16) */
        var genopfyld = type === "affald" && data.fra && data.fra.spec && data.fra.spec.genopfyld;
        if (type === "affald" && data.fra && (data.fra.kan.flaske || genopfyld) && data.indhold && data.indhold.V > 20 && (genopfyld || this.laererOpdager(farligt(data.indhold)))) {
            this.laererKo("laererFlaskeAffald", data.fra);
            this.laererVentende();
        }
        /* F53: tungmetaller i vasken - det ser han altid */
        if (type === "vask" && data && data.indhold) {
            var metal = tungmetal(data.indhold);
            if (metal) {
                this.laererKo("laererVask", { fra: data.fra, til: data.til, metal: metal });
                this.laererVentende();
            }
        }
        /* F55: en brugt spatel i et andet stof - det ser han altid */
        if (type === "forurenet" && data && data.jar) {
            this.laererKo("laererForurenet", data);
            this.laererVentende();
        }
        if (type === "voldsom" && this.laererOpdager(farligt(data && data.indhold ? NK.Beholder.samlet(data) : null))) {
            this.laererKo("laererVoldsom", data);
            this.laererVentende();
        }
    };

    /* Det kogte over. Replikken afhaenger af, hvad der var i glasset. */
    P.laererVoldsom = function (c) {
        this.uheldTal = this.uheldTal || {};
        this.uheldTal.voldsom = (this.uheldTal.voldsom || 0) + 1;
        var k = this.uheldTal.voldsom;
        var St = NK.Stof, o = NK.Beholder.samlet(c);
        var replikker;
        if (c.sidsteGas === "NO2(g)") replikker = ["Brune dampe.", "Det er ikke en farve, man vil have i lungerne. Stinkskab."];
        else if (St.konc(o, "H+") > 2000 && !St.faste(o).length) replikker = ["Syre i vand. Ikke vand i syre.", "Og lidt ad gangen."];
        else replikker = ["Det kogte over.", "Mindre ad gangen. Metallet skal ikke have det hele på én gang."];
        if (k === 2) replikker = ["Igen. Det står på plakaten, hvis den var stor nok."];
        if (k >= 3) replikker = ["Jeg tæller ikke længere."];
        if (tavs()) return this.laererSomBesked(replikker, "voldsom");
        bemaerkning(this, "voldsom", NK.klamp(c.p.x - 180, 60, NK.Scene.BREDDE - 260), { vrede: 0.7, humoer: -0.6, roed: 0.2, briller: 1 },
            replikker, k === 1 ? K.glimtTrin("oejenbryn") : [], pegPunkt(this, c));
    };

    /* ----- Tungmetaller i vasken (F53) -------------------------------------
       Det, der ryger i kloakken, laeses af opskriften paa det, der blev
       haeldt ud: et stof, hvis atomer rummer et tungmetal, i en maengde,
       der kan ses (over et fnug). Jern er ikke med - det er et
       tungmetal paa papiret, men ikke det, man holder ude af afloebet. */
    var TUNG = { Ag: "sølv", Pb: "bly", Hg: "kviksølv", Cd: "cadmium", Cu: "kobber", Ni: "nikkel",
                 Cr: "krom", Co: "kobolt", Zn: "zink", Ba: "barium", Sn: "tin", Mn: "mangan" };
    function tungmetal(o) {
        var St = NK.Stof, ud = null, mest = 0;
        Object.keys(o.n || {}).forEach(function (navn) {
            var s = St.stof(navn), n = o.n[navn] || 0;
            if (!s || !s.atomer || n < 0.05) return;
            Object.keys(s.atomer).forEach(function (el) {
                if (!TUNG[el] || n <= mest) return;
                mest = n;
                /* F87: en ion hedder sin ion - »sølvioner i vasken«, ikke
                   »sølv i vasken«. Et stof med et dansk navn bruger det;
                   ellers grundstoffets. */
                ud = s.dansk || TUNG[el];
            });
        });
        return ud;
    }

    P.laererVask = function (a) {
        this.uheldTal = this.uheldTal || {};
        this.uheldTal.vask = (this.uheldTal.vask || 0) + 1;
        var k = this.uheldTal.vask;
        var M = a.metal.charAt(0).toUpperCase() + a.metal.slice(1);
        var replikker = k === 1 ? [M + " i vasken.", "Tungmetaller skal i affaldsdunken, ikke i kloakken."]
            /* M27: dunken staar ikke altid lige ved vasken (i sc2.7 er der
               en bordlaengde imellem), saa linjen siger ikke laengere hvor */
            : (k === 2 ? ["Igen. " + M + " i vasken.", "Dunken er der stadig."] : ["Rensningsanlægget takker."]);
        if (tavs()) return this.laererSomBesked(replikker, "vask");
        bemaerkning(this, "vask", NK.klamp(a.til.p.x - 120, 60, NK.Scene.BREDDE - 260), { vrede: 0.8, humoer: -0.7, roed: 0.2, skeptisk: 0.6, briller: 1 },
            replikker, k === 1 ? K.glimtTrin("oejenbryn") : [], pegPunkt(this, a.til), false);
    };

    /* ----- En brugt spatel i et andet stof (F55) -----------------------------
       Han skaelder ud: det, der var paa spatlen, er nu i bøtten, og det
       kan ikke goeres om. Bøtten husker det selv (bord.tjekForurening). */
    P.laererForurenet = function (a) {
        this.uheldTal = this.uheldTal || {};
        this.uheldTal.forurenet = (this.uheldTal.forurenet || 0) + 1;
        var k = this.uheldTal.forurenet;
        var s = a.med && a.med[0] ? NK.Stof.STOFFER[a.med[0].stof] : null;
        var fra = s ? (s.dansk || NK.Stof.formel(a.med[0].stof)) : "et andet stof";
        var replikker = k === 1 ? ["Stop! Den spatel har været i " + fra + ".", "Nu er " + a.jar.titel + " forurenet. Én ren spatel pr. stof."]
            : (k === 2 ? ["Igen en brugt spatel.", "Bøtten med rene spatler står lige der."] : ["Snart er der ikke en ren bøtte tilbage i laboratoriet."]);
        if (tavs()) return this.laererSomBesked(replikker, "forurenet");
        bemaerkning(this, "forurenet", NK.klamp(a.jar.p.x - 120, 60, NK.Scene.BREDDE - 260), { vrede: 0.95, humoer: -0.85, roed: 0.4, skeptisk: 0.3, briller: 1 },
            replikker, k === 1 ? K.glimtTrin("oejenbryn") : [], pegPunkt(this, a.jar), false);
    };

    /* En hel flaske i affaldsdunken: han fylder den op igen, én gang.
       Det samme for en kolbe med genopfyld i opstillingen (S16). */
    P.laererFlaskeAffald = function (fl) {
        var mig = this, ord = fl.kan.flaske ? "flaske" : "kolbe";
        this.flaskerFyldt = this.flaskerFyldt || {};
        var foer = this.flaskerFyldt[fl.navn];
        this.flaskerFyldt[fl.navn] = true;
        /* M33: tavs fylder han den stadig op én gang - uden den kan
           forloebet ikke gennemfoeres - men han kommer ikke ind */
        if (tavs()) {
            if (!foer) {
                fl.indhold = NK.Stof.lav(fl.spec.indhold);
                this.aendret("flaske");
            }
            return this.laererSomBesked(["En hel " + ord + " i affaldet.",
                foer ? "Det var den sidste." : "Den er fyldt op fra forberedelsen. Én gang."], "affald");
        }
        var ekstra = foer ? [sig("Ikke to gange.")] : [
            { arm: -0.4, tid: 0.5 },
            { tid: 0.8 },
            { kald: function () {
                fl.indhold = NK.Stof.lav(fl.spec.indhold);
                if (NK.Lyd && NK.Lyd.haeld) NK.Lyd.haeld(0.8);
                this.aendret("flaske");
            } },
            { arm: HAENGER, tid: 0.4 },
            sig("Der er mere i forberedelsen. Én gang.")
        ];
        bemaerkning(this, "affald", 150, { vrede: 1, humoer: -0.9, roed: 0.45, briller: 1 },
            ["En hel " + ord + " i affaldet.", foer ? "Det var den sidste." : "Den var til hele klassen."],
            ekstra, fl, false);
    };

    /* ----- Der spises ikke i laboratoriet (K9, den gamle sc6.9's) -----------
       Tredje chip: regel 2 paa plakaten, med en loeftet pegefinger. Sjette:
       han tager posen med sig (den er der igen efter Start forfra), og
       glimtet om frokosten. Det er bagfra - posen raekker han ind over. */
    P.laererSpist = function (data) {
        var gg = data && data.fra, n = data ? data.antal : 3;
        if (!gg || gg.skjult) return false;
        if (n <= 3) {
            if (tavs()) return this.laererSomBesked("Der spises ikke i laboratoriet.", "spist");
            this.laererKoer("spist", [
                { udtryk: { vrede: 0.9, humoer: -0.8, roed: 0.2 } },
                { gaa: NK.klamp(gg.p.x - 60, 60, NK.Scene.BREDDE - 260), mod: pegPunkt(this, gg) },
                sig("Der spises ikke i laboratoriet."),
                { arm: -0.1, tid: 0.4, hver: function () { this.laerer.plakatRegel = 2; } },
                { tid: 2.4, hver: function (t) { this.laerer.arm = -0.1 + Math.sin(t * Math.PI * 8) * 0.12; } },
                { kald: function () { this.laerer.plakatRegel = 0; if (NK.Lyd && NK.Lyd.brum) NK.Lyd.brum(); } },
                { arm: HAENGER, tid: 0.45 },
                { gaa: UDE }
            ], false);
            return true;
        }
        var tekst = n === 6 ? "Så er det nok. Posen tager jeg." : "Igen? Posen er min.";
        var tag = function () {
            this.frigoer(gg);
            gg.skjult = true;
            if (this.valgt === gg.navn) this.vaelg(null);
            if (NK.Lyd && NK.Lyd.knas) NK.Lyd.knas(0.4);
            this.aendret("pose");
        };
        if (tavs()) { tag.call(this); return this.laererSomBesked(tekst, "spist"); }
        this.laererKoer("spist", [
            { udtryk: { vrede: 1, humoer: -1, roed: 0.55 } },
            { gaa: NK.klamp(gg.p.x - 60, 60, NK.Scene.BREDDE - 260), mod: pegPunkt(this, gg) },
            sig(tekst),
            { arm: function () { var pp = pegPunkt(this, gg); return this.pegVinkel(pp.x, pp.y); }, tid: 0.55 },
            { kald: function () { tag.call(this); this.laerer.baerer = "pose"; } },
            { arm: -0.25, tid: 0.45 },
            { tid: 0.8 }
        ].concat(K.glimtTrin("frokost"), [
            { kald: function () { if (NK.Lyd && NK.Lyd.brum) NK.Lyd.brum(); } },
            { gaa: UDE },
            { kald: function () { this.laerer.baerer = null; } }
        ]));
        return true;
    };

    /* ----- Tegning ------------------------------------------------------------- */
    P.tegnBaaretEkstra = function (ctx, L, hd) {
        if (L.baerer === "papir") {
            NK.Sprites.tegnPositur(ctx, "koekkenrulle", { x: hd.x + 6, y: hd.y + 8, v: 0.2 }, { x: 36, y: 22 });
        } else if (L.baerer === "kost") {
            NK.Sprites.tegnPositur(ctx, "kost", { x: hd.x, y: hd.y, v: -0.8 + (L.arm - 2.0) * 0.8 }, { x: 120, y: 17 });
        } else if (L.baerer === "spray") {
            /* K6: sprayflasken med dysen mod pytten */
            NK.Sprites.tegnPositur(ctx, "spray", { x: hd.x + 2, y: hd.y + 4, v: 0.15 }, { x: 16, y: 34 });
        } else if (L.baerer === "pose" && NK.Sprites.FILER.pose) {
            /* K9: posen, han har taget */
            NK.Sprites.tegnPositur(ctx, "pose", { x: hd.x - 10, y: hd.y - 6, v: 0.35 }, { x: 30, y: 8.4 }, 1, 0.6);
        } else if (L.baerer === "brandbundt") {
            /* K9: braenderen med trefoden og brandtaeppet over armen */
            if (NK.Sprites.FILER.trefod) NK.Sprites.tegnPositur(ctx, "trefod", { x: hd.x + 10, y: hd.y - 10, v: 0.3 }, { x: 28, y: 0 }, 1, 0.8);
            if (NK.Sprites.FILER.braender) NK.Sprites.tegn(ctx, "braender", hd.x - 6, hd.y + 20, 42, 63);
            if (NK.Sprites.FILER.brandtaeppe) NK.Sprites.tegnPositur(ctx, "brandtaeppe", { x: hd.x + 14, y: hd.y - 30, v: 0.3 }, { x: 41, y: 3.3 }, 1, 0.55);
        }
    };
}());
