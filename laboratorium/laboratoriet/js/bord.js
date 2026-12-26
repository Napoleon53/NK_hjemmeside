/* =====================================================================
   bord.js - laboratoriebordet: genstandene, musen og moederne

   Bordet er et fast tegnebord (NK.Scene.BREDDE x HOEJDE), der skaleres
   ind i laerredet. Alt udstyr er genstande af en type fra udstyr.js:

     { navn, type, anker, p: { x, y, v }, hjem, kan, titel, etiket,
       indhold (NK.Stof), lag, bund, niveau, T, taendt, last, sted, paa, i }

   Reglerne for frihed:
     * Alt, der ikke staar fast, kan tages op med musen og saettes ned,
       hvor man vil. Det bliver staaende der.
     * Slippes en genstand over en anden, afgoer deres egenskaber (kan),
       hvad der sker: det, der kan haelde, haelder i det, der kan rumme;
       draabeflasken drypper; spatlen tager fra pulverglasset og giver
       til glasset; glasstaven roerer; termometeret maaler; stativet og
       varmepladen tager imod glas; affald og vask tager imod alt.
     * Ingen handling afvises, naar den kan lade sig goere. Rystes et
       aabent glas voldsomt, skvulper det ud. Loeber et glas over,
       bliver der en pyt. Saettes et reagensglas paa bordet, vaelter det.
     * Det, der lige er brugt (flaske, draabeflaske, sproejteflaske,
       spatel), bliver haengende over det, det blev brugt paa. Et klik
       paa pilen ved siden af gentager handlingen; resten af bordet
       venter, til det traekkes vaek. En portion er hoejst en femtedel af
       glasset, eller det, glasset selv siger (modtager i opstillingen).
       En fuld spatel over pulverglasset har ingen pil (den kan
       ikke tage mere); en tom spatel over et glas henter selv en
       spatelspids mere i pulverglasset og kommer tilbage med den.
     * Et glas med sit rumfang skrevet paa (maaleglasset) fyldes kun med
       »Fyld op til«: et slip holder kilden klar over det, og der er
       ingen pil (M28). Ved hanen er det det samme: et slip stiller
       glasset paa hanens faste plads, og vandet kommer med feltet eller
       et klik paa hanen (F99). Feltet spoerger fyldOpNu, hvad det gaelder.

   Bordets maal og udseende i valg (NK.BORD_VALG):
     bredde, hoejde, bord   tegnebordet og bordpladens bagkant (y)
     bordDybde              bordpladens dybde nedad paa tegningen. Med
                            dybde kan noget stilles foran det, der staar
                            ved bagkanten; det forreste tegnes forrest.
                            0 (standard) er en smal kant som foer.
     lodret                 "midt" (standard) eller "bund": hvor
                            tegnebordet staar i et hoejere laerred. Med
                            "bund" bliver den tomme plads over bordet, og
                            laereren slutter ved laerredets kant.
     gulv                   y'et, hvor en person slutter forneden
                            (standard: scenens bund). Kitlen fortsaetter
                            ikke laengere ned end dertil, saa han slutter
                            ved gulvet og ikke ved laerredets kant.
     underlag               [{ x0, x1, y0, y1, tekst, vis }]: hvidt papir
                            paa bordpladen med en paaskrift forrest, fx
                            under et par baegerglas (F32). Tegnes foer alt
                            paa bordet og kan hverken rammes eller flyttes.
                            vis() afgoer, om det ses (fx kun i del 2).
     plakat                 { x, y }: sikkerhedsplakatens oeverste venstre
                            hjoerne (stoerrelsen: T.plakatMaal, F59)
     stinkskab              { x0, x1, top, aabning }: et stinkskab paa
                            vaeggen, der suger dampene op (tegnet i
                            tegning.js). Med kontakt: { x, y } har det et
                            panel med en vippekontakt paa hoejre stolpe, og
                            udsugningen kan slukkes med et klik. Saa lukker
                            det dampene ud i lokalet (opdaterUdsugning, K5);
                            uden kontakt er det taendt, som det altid har
                            vaeret
     ur, kaffe              F57/F58: uret { x, y, r } (eller false: intet
                            ur) og kaffekoppen { x, y }. Uden dem staar de
                            selv ved plakaten (urSted, kaffeSted)
     bagBord                { x, y, skala }: laererens faste plads BAG
                            bordet. Med den staar han der i hvile, tegnes
                            i sit eget plan (skala) og klippes ved bordets
                            bagkant, saa pladen daekker hans underkrop. Han
                            kommer kun om for enden af bordet, naar en
                            scene beder om det (foran: true - oprydning).
                            Uden bagBord staar han foran bordet som foer.
     boble                  zoomboblen paa scenen: { x, y } er dens
                            centrum paa tegnebordet. Den skalerer med
                            resten af laboratoriet, viser glassets navn
                            under sig og en stiplet streg ned til glasset.
                            Uden boble tegner siden den selv, fx i panelet.
     bobleR                 zoomboblens radius paa tegnebordet
     bobleIndhold           stoerrelsen af det, der er inde i boblen
                            (kugler og skrift), 1 er standard; se mikro.js
     bobleMolekyler         DE stoffer, der ses som svage molekyler i
                            BAGGRUNDEN af boblen - ét navn ("H2O") eller
                            en liste (["H2O"]). En fase faar dem kun,
                            hvis dens eget oploesningsmiddel staar paa
                            listen; de andre faar de svage pletter, som
                            boblen altid har haft (M10). Det er valget
                            mellem »vand som molekyler« og »vand som
                            baggrund«, og det er forsoegets. Uden posten
                            er boblen som foer
     bobleSolvent           { hexan: 3 }: oploesningsmidlet selv som
                            almindelige partikler i FORGRUNDEN, saa mange
                            ad gangen. Det staar ikke i n (det ER fasen),
                            men i en ekstraktion er hexanen det relevante
                            i laget - og foerst som partikel kan den vaere
                            med i en reaktion i boblen (M10: et Br, der
                            saetter sig paa kaeden). Tallet er fast:
                            oploesningsmidlet er i overskud
     bobleMindst            0-1: hvor lille en del af fasens stoerste
                            stof et stof maa vaere og stadig faa kugler.
                            Reglen om mindst én kugle pr. stof (F9) er
                            rigtig, naar stoffet ER der - men et produkt,
                            der lige er begyndt at blive til, roeber
                            reaktionen paa mikroniveauet, laenge foer
                            nogen kunne se den i glasset. Bundfald er
                            undtaget. 0 (standard) = som foer
     bobleIon               stoerrelsen af de kugler, der IKKE har en
                            molekylemodel (ionerne), 1 er standard.
                            Under 1 i en boble, hvor der ogsaa er
                            molekyler: dér skal ionerne maales mod
                            molekylernes ATOMER og ikke mod hinanden
                            Et klik paa boblen paa scenen viser den stor
                            midt paa scenen (aabnStorBoble); et klik hvor
                            som helst eller Esc lukker den (lukStorBoble)
     bobleUdefra            ["MnO4-"]: titranten - det, der kommer i en
                            draabe ad gangen og er brugt op i samme
                            oejeblik. Viser tallene, at en reaktion med
                            den er sket, kommer en partikel ind oppefra og
                            reagerer, og de stoffer, den reagerer med,
                            aendrer sig kun ved en haendelse, mens der
                            titreres (mikro.js, TITRANTEN, K8)
     bobleIOverskud         ["H+"]: det, der er i saa stort overskud, at en
                            haendelse i boblen tager af det uden en
                            partikel - syren i en titrering, der er
                            tilskuer i boblen. Uden de to poster er
                            boblen som foer
     bobleGas               hvor mange molekyler et fuldt glas, der
                            opsamler gas, er i boblen (standard 12: den
                            gamle sc1.3's to pr. 10 mL i 60 mL). Et glas
                            med gas har sin egen boble (opdaterGasBoble,
                            K7): molekyler, der flyver, og vandet i bunden
     tilskuere              true: find tilskuerionerne ud fra opstillingen
                            (Stof.tilskuerioner), eller en liste. Er der
                            mere end tre slags ioner i et glas, skjules de
                            i boblen og staar for sig i panelets tabel, til
                            visTilskuere saettes (fluebenet i panelet). Et
                            klik paa en af dem i panelet loefter den op for
                            hele forsoeget (loeft, loeftede)
   Nye poster i opstillingen (K3, sc2.7):
     varmeplade { effekt: W, traeghed: s, kan: { omroerer: true } }
                            en plade med effekt varmer glasset med en fast
                            effekt (B.skridt) i stedet for at give det sin
                            temperatur; traeghed er pladens tidskonstant,
                            saa den er varm lidt tid efter, at der er
                            slukket. Med omroerer er hoejre knap en
                            magnetomroerer: et klik paa den (eller omroer)
                            taender og slukker, og glasset paa pladen
                            roeres (s.roer), saa bundfald hvirvler rundt og
                            oploeses hurtigere (fartOploes i stof.js)
     vaegt { decimaler: 3, tareret: true }
                            tre decimaler, og vaegten er tareret med det,
                            der staar paa den fra start (vejebaaden)
     pulverglas, vejebaad { spatelGram: [min, maks] }
                            en spatelspids er et tilfaeldigt antal gram
                            mellem min og maks. Paa en vejebaad betyder det,
                            at en tom spatel kan tage lidt af igen
   Forsoegets regel for fremgangsmaaden: bord.regel(gg, c) kan give en
   tekst, og saa sker moedet ikke - genstanden gaar hjem, og teksten
   staar paa scenen (sc2.7: vejebaaden haeldes kun i, naar afvejningen
   passer). Uden regel afvises intet, der kan lade sig goere.
     partikler, partikelRef boblens skala: et stof med koncentrationen
                            partikelRef (mM, standard 100) faar partikler
                            kugler (standard 6); se Stof.partikelTal.
                            Hoejst Stof.PARTIKEL_LOFT (20) kugler i alt

   Hooks, som siden saetter:
     vedBesked(tekst, slags)   korte beskeder til scenen
     vedHaneKlik(gg, hane)     et klik paa hanen med glasset gg paa dens
                               plads: siden kender feltet »Fyld op til«
                               og goer det samme som Fyld (F99)
     vedAendring(grund)        noget i tilstanden aendrede sig
     vedHaendelse(type, data)  haeldt, dryppet, spild, overloeb, vaeltet,
                               affald, roert, maalt, taendt, stativ, plade
   Og fra NK.Rum, naar planen har en holder (P10):
     holder                    holderen, som alle rummets borde deler
                               ({ pladser, ting }), saa et vilkaar kan
                               spoerge, hvad man har med (har)
     holderKan(gg)             kan gg komme i holderen? Saa er holderen et
                               maal for klik som genvej (goerKlar): et klik
                               paa det, der skal med, og saa paa menuen.
                               Uden holder er begge null, og intet er
                               aendret
   Hooks fra laereren (../kemichael/kemichael.js og forsoegets laerer.js)
   er frivillige: laererStart, laererNyt, opdaterLaerer, tegnLaerer,
   overLaerer, klikLaerer, klikKop, laererOptaget, laererUheld(slags, gg).
   Med bagBord bruges tre lag i stedet for ét: tegnLaererBag (bag alt paa
   bordet), tegnLaerer (foran bordet) og tegnLaererBoble (taleboblen, der
   altid er oeverste lag, ogsaa over zoomboblen). laererBagBord() siger,
   om han staar bag bordet lige nu, saa et klik paa ham foerst gaelder,
   naar intet paa bordet ligger under musen.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var Stof = NK.Stof;
    var B = NK.Beholder;
    var T = NK.Tegning;
    var U = NK.Udstyr;
    var r = NK.r;

    /* Tegnebordets maal findes allerede ved indlaesning, fordi
       ../kemichael/kemichael.js laeser NK.Scene, naar laereren kobles paa */
    NK.Scene = NK.Scene || { BREDDE: 1120, HOEJDE: 600, BORD: 500, ANKER: {} };

    /* Rystning: ved SPILD_FART i SPILD_TID sekunder skvulper det ud; ved
       KNUS_FART i KNUS_TID sekunder knuses et glas i haanden. Sidder der
       en prop i, er det proppens type, der siger, hvornaar den springer
       (prop.springer i udstyr.js, K5) */
    var RYST = { FULD: 900, SPILD_FART: 650, SPILD_TID: 0.35, KNUS_FART: 1300, KNUS_TID: 0.4 };
    /* Et slukket stinkskab: saa mange sekunder med dampe i lokalet, foer
       det er et uheld (den gamle sc6.8's 1,6 s), og den mindste
       koncentration (mM) af et stof med damp i et glas' oeverste fase,
       der damper (K5) */
    var DAMP_UHELD = 1.6, DAMP_MIN = 0.5;
    var SPATELSPIDS = 1500;   /* µmol fast stof paa en spatelspids, naar pulverglasset ikke siger andet */
    var DRAABE = 0.05;        /* mL */
    var SPROEJT = 10;         /* mL fra sproejteflasken */

    function kopi(p) { return { x: p.x, y: p.y, v: p.v }; }

    /* K10, tredje session: en plastlommes skema har navne paa soejlerne
       og raekkerne (draabeflaskerne) - eller bare et antal, naar der
       intet staar paa kanten (det frie forsoeg: soejler: 3, raekker: 4) */
    function navne(x) { return Array.isArray(x) ? x : []; }
    function skemaAntal(sk, hvad) {
        var x = sk && sk[hvad];
        return typeof x === "number" ? x : navne(x).length;
    }
    /* mL med hoejst én decimal og komma: 5 -> "5", 4,25 -> "4,3" */
    function mlTekst(mL) {
        var x = Math.round(mL * 10) / 10;
        return (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1)).replace(".", ",");
    }

    function udvid(a, b) {
        var ud = {};
        [a, b].forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { ud[k] = o[k]; }); });
        return ud;
    }

    /* ----- Uret og kaffekoppen ved plakaten (F57, F58) ------------------
       Kaffekoppen og uret staar altid ved sikkerhedsplakaten, hvor den
       end haenger. valg.kaffe: { x, y } (koppens midte og den flade, den
       staar paa) og valg.ur: { x, y, r } - eller ur: false - kan saette
       dem; ellers regnes de ud af plakaten:
         * uret over plakaten, midt for, hvis der er plads under loftet;
           ellers til venstre for den, ud for dens oeverste del
         * koppen paa den hylde, der er naermest under plakaten, ud for den
           del af plakaten, der vender ind mod rummets midte (saa den holder
           sig fra kanten, hvor et rum har sine pile); er der ingen hylde
           lige under, faar koppen en lille hylde under plakaten (den kommer
           med i NK.Scene.HYLDER og tegnes som de andre).
       Uden plakat staar koppen paa den foerste hylde som foer, og der er
       intet ur. */
    var UR_R = 20;              /* urets radius */
    var LOFT = 30;              /* loftet slutter her paa tegnebordet */
    var KOP_PLADS = 58;         /* koppens hoejde og luft til plakaten */
    function plakatRekt(pl) {
        if (!pl) return null;
        var m = T.plakatMaal ? T.plakatMaal() : { b: 132, h: 128 };
        return { x: pl.x, y: pl.y, b: m.b, h: m.h };
    }
    function kaffeSted(valg, S) {
        if (valg.kaffe) return { x: valg.kaffe.x, y: valg.kaffe.y };
        var R = plakatRekt(valg.plakat);
        if (!R) return null;
        var mx = R.x + R.b / 2, bund = R.y + R.h, bedst = null;
        S.HYLDER.forEach(function (h) {
            if (h.x0 < mx && h.x1 > mx && h.y >= bund + 40 && h.y <= bund + 110 && (!bedst || h.y < bedst.y)) bedst = h;
        });
        var indad = mx > S.BREDDE / 2;     /* plakaten til hoejre: koppen under dens venstre del */
        if (bedst) return { x: NK.klamp(indad ? R.x + 22 : R.x + R.b - 22, bedst.x0 + 24, bedst.x1 - 24), y: bedst.y };
        var hy = indad ? { x0: Math.max(R.x - 6, 2), x1: R.x + 68, y: bund + KOP_PLADS, kaffe: true }
                       : { x0: R.x + R.b - 68, x1: Math.min(R.x + R.b + 6, S.BREDDE - 2), y: bund + KOP_PLADS, kaffe: true };
        return { x: (hy.x0 + hy.x1) / 2, y: hy.y, hylde: hy };
    }
    function urSted(valg) {
        if (valg.ur === false) return null;
        if (valg.ur) return { x: valg.ur.x, y: valg.ur.y, r: valg.ur.r || UR_R };
        var R = plakatRekt(valg.plakat);
        if (!R) return null;
        if (R.y - 2 * UR_R - 10 >= LOFT + 6) return { x: R.x + R.b / 2, y: R.y - UR_R - 8, r: UR_R };
        return { x: R.x - UR_R - 14, y: R.y + UR_R + 4, r: UR_R };
    }

    NK.Bord = function (canvas, valg) {
        valg = valg || {};
        this.valg = valg;
        this.saetScene();

        this.canvas = canvas;
        this.laerred = canvas.nkLaerred || (canvas.nkLaerred = new NK.Laerred(canvas));
        /* Forskydning paa tegnebordet, naar et rum glider ind eller ud (NK.Rum) */
        this.forskyd = 0;
        this.stinkskab = valg.stinkskab || null;
        this.plakat = valg.plakat || null;
        this.ur = urSted(valg);
        /* F43: en stor pil paa vaeggen til naeste del eller rum. Den staar
           der, naar forsoeget beder om det (visPil), blinker og foerer
           videre med et klik (vedPil). valg.pil: { x, y, b, h, tekst } */
        this.pil = valg.pil || null;
        this.pilAktiv = false;
        this.vedPil = null;
        this.underlag = valg.underlag || [];
        this.reaktioner = valg.reaktioner || null;
        this.stue = valg.stue || B.TEMP.stue;
        this.specs = [];
        this.g = {};
        this.liste = [];
        this.koer = new NK.Koer(this);
        this.koer.vedAendring = function (grund) { this.aendret(grund); };
        /* Hver beholder faar sin egen zoombobbel, naar den vaelges foerste
           gang; this.mikro er den valgte beholders */
        this.bobleR = valg.bobleR || 120;
        this.bobleIndhold = valg.bobleIndhold || 1;
        this.tilskuere = [];
        this.centrale = null;
        this.visTilskuere = !!valg.visTilskuere;
        this.loeftede = [];
        this.mikro = new NK.Mikro(this.bobleR, this.bobleIndhold, this.valg.bobleIon);
        this.boble = valg.boble || null;
        this.vedBesked = null;
        this.vedAendring = null;
        this.vedHaendelse = null;
        this.nulstilTilstand();
        if (this.laererStart) this.laererStart();
        if ((NK.Scene.HYLDE || NK.Scene.KAFFE) && NK.Sprites.FILER.kaffekop) this.lavKaffekop();
    };

    var P = NK.Bord.prototype;
    /* K10: en draabes rumfang, saa en ramme kan regne paa én draabe (lommeskema.js) */
    NK.Bord.DRAABE = DRAABE;

    /* NK.Scene er faelles for alle borde. Et rum kalder saetScene(), naar det
       bliver det aktive, saa tegning og traefning bruger dets maal. */
    P.saetScene = function () {
        var valg = this.valg;
        var S = NK.Scene = NK.Scene || {};
        S.BREDDE = valg.bredde || 1120;
        S.HOEJDE = valg.hoejde || 600;
        S.BORD = valg.bord || 500;
        S.DYBDE = valg.bordDybde || 0;
        S.FORKANT = S.BORD + S.DYBDE;
        S.LODRET = valg.lodret || "midt";
        /* K10: det plan, bordet ses i (NK.PLAN). "ovenfra" er bordpladen
           set lige oppefra - uden vaeg, loft og forkant - og alt udstyr
           tegnes i planets faktor (tilfoej). Uden plan er det forgrunden,
           som altid. */
        S.PLAN = valg.plan || "forgrund";
        /* K5: lokalets eget lys (0-1), det et glas faar, naar det bare
           staar paa bordet. 0 som standard, saa intet aeldre forsoeg
           faar lys, det ikke har bedt om. */
        S.LYS = valg.rumLys || 0;
        /* K8: bordets egen farvestyrke for et stof (BORD_VALG.farveK,
           stof.js). Uden er det tabellens for alle stoffer. */
        if (Stof.saetFarveK) Stof.saetFarveK(valg.farveK || null);
        /* Gulvet, en person slutter ved, og hans plads bag bordet (S8) */
        S.GULV = valg.gulv === undefined ? S.HOEJDE : valg.gulv;
        S.BAGBORD = valg.bagBord || null;
        S.HYLDER = (valg.hylder || (valg.hylde === undefined ? [{ x0: 16, x1: 116, y: 268 }] : (valg.hylde ? [valg.hylde] : []))).slice();
        S.HYLDE = S.HYLDER[0] || null;
        /* F58: kaffekoppens plads ved plakaten (og evt. en lille hylde) */
        S.KAFFE = kaffeSted(valg, S);
        if (S.KAFFE && S.KAFFE.hylde) S.HYLDER.push(S.KAFFE.hylde);
        S.ANKER = S.ANKER || {};
        if (NK.Kemichael) Object.keys(NK.Kemichael.ANKER).forEach(function (n) { S.ANKER[n] = NK.Kemichael.ANKER[n]; });
        S.skala = function (b, h) {
            var s = Math.min(b / S.BREDDE, h / S.HOEJDE);
            var dy = S.LODRET === "bund" ? h - S.HOEJDE * s : (h - S.HOEJDE * s) / 2;
            return { s: s, dx: (b - S.BREDDE * s) / 2, dy: dy };
        };
    };

    P.nulstilTilstand = function () {
        this.tid = 0;
        this.utaalmodigKlik = [];   /* M20: klik paa pilen, mens spatlen arbejder */
        this.spatelNr = 1;
        this.holdt = null;
        this.baerer = null;
        this.storBoble = false;
        this.storAlfa = 0;
        this.hover = null;
        this.slipMaal = null;
        this.klar = null;         /* det, et klik har gjort klar til genvejen (M16) */
        this.genvejMaal = null;   /* det maal, musen er over, mens noget er klar */
        this.haeldning = null;
        this.valgt = null;
        this.mark = null;
        this.straale = null;
        this.draaber = [];
        this.dampe = [];
        this.pytter = [];
        /* K8: pletterne bliver resten af sessionen - ogsaa efter Start
           forfra, som i den gamle sc8.6 (efterladPlet) */
        this.pletter = this.pletter || [];
        this.skaar = [];
        this.tilsat = [];         /* F64: de groenne »5 mL tilsat« over glassene */
        /* F57: uret begynder ved det rigtige klokkeslaet og gaar med bordet */
        var nu = new Date(Date.now());
        this.urStart = nu.getHours() * 60 + nu.getMinutes() + nu.getSeconds() / 60;
        this.sprunget = 0;        /* sekunder, uret har sprunget frem */
        this.spring = null;       /* { rest, fart, ialt } mens det springer */
        this.knusTid = 0;
        /* K5: proppen, der springer af (opdaterRyst), og et stinkskab,
           der er slukket (opdaterUdsugning). Start forfra taender det
           igen: bordet bygges op fra sin opstilling. */
        this.propTid = 0;
        this.propSprunget = 0;
        /* K6: et glas, der glider ud af haanden (glider paa posten) */
        this.glidTid = 0;
        this.glidt = 0;
        this.taage = 0;
        this.taageFarve = null;
        this.dampTid = 0;
        this.dampUr = 0;
        this.dampUheld = false;
        this.dampKilde = null;
        if (this.stinkskab && this.stinkskab.kontakt) this.stinkskab.taendt = true;
        this.musFart = 0;
        this.baerAnker = null;   /* ankeret paa det baarne, som det staar oprejst */
        this.tudHjaelp = { x: 0, y: 0 };   /* se foerTud */
        this.musVx = 0;
        this.vold = 0;
        this.uro = 0;
        this.spildTid = 0;
        this.ryst = 0;
        this.skvulpUr = 0;
        this.rystes = null;       /* glasset, knappen eller tasten R ryster (rystValgt) */
        this.rystUr = 0;
        this.rystSlut = null;
        this.ryk = 0;
        this.haandAlfa = 0;
        this.bobleAlfa = 0;
        this.bobleBeholder = null;
        this.antalUheld = 0;
        this.uheldListe = [];     /* F56: { nr, slags, navn, kort } pr. uheld */
        this.haendt = {};
        /* F41: hvem der ryddede op efter hvert uheld (samme noegle som
           haendt): "laerer", naar laereren greb ind, "elev", naar eleven
           selv toerrede op med koekkenrullen */
        this.opryddet = {};
        /* M40: uheldets oejeblik (samme noegle som haendt) - hvor glasset
           var, hvad der var i det, og den pyt, der lige blev lavet - saa
           tegneseriens roede rude tegner uheldet, som det saa ud
           (oejeblikAf). sidstePyt er den pyt, nyPyt lige har lavet. */
        this.oejeblik = {};
        this.sidstePyt = null;
        this.roerer = null;
        /* K9: den morter, pistillen knuser i lige nu (knus) */
        this.knuser = null;
        /* K7: knaldet fra en gas, der blev antaendt (knald, opdaterKnald) */
        this.knaldFx = null;
        /* K9: branden (opdaterBrand). Soden paa stinkskabets bagvaeg og det,
           Kemichael har konfiskeret, bliver resten af sessionen - ogsaa
           efter Start forfra, som pletterne (K8) */
        this.brand = null;
        this.sod = this.sod || 0;
        this.sodSted = this.sodSted || null;
        this.konfiskeret = this.konfiskeret || [];
        /* K9: en haand, der tager en chip af posen (spis) */
        this.spiseHaand = null;
    };

    /* ----- Genstande ------------------------------------------------------ */
    function staar(t, x, y) {
        return { x: x - t.b / 2 + t.anker.x, y: y - t.h + t.anker.y, v: 0 };
    }

    P.lavKaffekop = function () {
        var S = NK.Scene, F = NK.Sprites.FILER.kaffekop;
        var t = { navn: "kaffekop", sprite: "kaffekop", b: F.b, h: F.h, anker: S.ANKER.kaffekop, kan: { fast: true }, titel: "kaffekoppen", overskrift: "kaffekop" };
        var kop = { navn: "kaffekop", type: t, anker: t.anker, kan: t.kan, titel: t.titel, overskrift: t.overskrift, skjult: false, iHaand: false };
        var ks = S.KAFFE || { x: S.HYLDE.x0 + 44, y: S.HYLDE.y };
        kop.p = staar(t, ks.x, ks.y);
        kop.hjem = kopi(kop.p);
        this.g.kaffekop = kop;
        this.liste.push(kop);
    };

    /* spec: { navn, type, x, y, etiket, titel, nr, indhold: { V, T, mM, umol },
              stativ: navn, hul: i, paa: navn (varmeplade), p, taendt, kan, pulverMaks,
              spatelspids: µmol pr. spatelspids fra dette pulverglas (ellers SPATELSPIDS) } */
    P.tilfoej = function (spec) {
        var S = NK.Scene;
        var t = typeof spec.type === "string" ? U.type(spec.type) : spec.type;
        /* Genstanden kan staa i en anden maalestok: mindre (reagensglassene
           i sb2.4) eller stoerre (pulverglassene i sb2.4 og sc2.7, F73, saa
           etiketten kan laeses). Det, der staar i eller paa noget andet,
           arver dets skala, saa glas passer i stativets huller og
           bægerglasset staar rigtigt paa pladen. */
        /* K10: et bord i et andet plan (BORD_VALG.plan) tegner ALT sit
           udstyr i planets faktor - én gang, her, og ikke i hver post.
           Det, der arver sin skala fra et stativ eller en plade, har den
           i forvejen. Uden plan er faktoren 1, og alt er som foer. */
        var planK = this.valg.plan && NK.PLAN[this.valg.plan] ? NK.PLAN[this.valg.plan] : 1;
        var k = spec.skala === undefined ? undefined : spec.skala * planK;
        if (k === undefined && spec.stativ && this.g[spec.stativ]) k = this.g[spec.stativ].skala;
        if (k === undefined && spec.paa && this.g[spec.paa]) k = this.g[spec.paa].skala;
        if (k === undefined && spec.lomme && this.g[spec.lomme]) k = this.g[spec.lomme].skala;
        k = NK.klamp(k === undefined ? planK : k, 0.25, 2);
        /* rumfangFoelger: en rigtig mindre udgave, hvor rumfang og lysvej
           foelger tegningen (NK.Udstyr.mindre); ellers er skala et rent
           tegnemaal */
        if (k !== 1) t = spec.rumfangFoelger ? U.mindre(t, k) : U.skaleret(t, k);
        /* M5: et ophaeng faar saa mange klemmer, som posten siger */
        if (t.kan && t.kan.ophaeng) t = U.ophaeng(t, spec.pladser, spec.afstand);
        /* K10: plastlommen er saa stor, som dens skema kraever */
        if (t.kan && t.kan.lomme) t = U.lomme(t, skemaAntal(spec.skema, "soejler"), skemaAntal(spec.skema, "raekker"));
        var gg = {
            navn: spec.navn, type: t, anker: t.anker, skala: k, kan: udvid(t.kan, spec.kan),
            titel: spec.titel || t.titel || spec.navn, etiket: spec.etiket || null, nr: spec.nr || 0,
            /* M26: navnet i ubestemt form til overskriften og til boblen */
            overskrift: U.overskrift(spec.titel || t.titel || spec.navn, t, spec.overskrift),
            skjult: false, p: null, hjem: null, sted: null, paa: null, i: null, rel: null,
            T: this.stue, taendt: !!spec.taendt, last: null, indhold: null, lag: null, lagBund: false,
            bund: 0, korn: [], niveau: null, pulverMaks: spec.pulverMaks || 0, valgt: false, svaev: null, spec: spec,
            /* K5: alufolien om glasset og hvor meget af den, der er viklet
               paa (0-1, saa den kan vikles og vikles af) */
            folie: false, folieVis: 0,
            /* M14: en anden vaeskefase i det samme glas. Null i alt, der
               ikke selv beder om den. */
            fase2: null
        };
        if (gg.kan.holder) gg.indhold = spec.indhold ? Stof.lav(spec.indhold) : Stof.ny(this.stue);
        /* M14: staar der sol i opstillingens indhold, er vaesken ikke
           vandig, og saa er den den ANDEN fase - gg.indhold er altid den
           vandige, ogsaa naar den er tom. */
        if (gg.indhold && gg.indhold.sol) { gg.fase2 = gg.indhold; gg.indhold = Stof.ny(gg.fase2.T); }
        if (gg.kan.holder && spec.fase2) B.haeldI(gg, Stof.lav(spec.fase2), true);
        if (gg.kan.stoette) gg.glas = t.huller.map(function () { return null; });
        /* K7: trykflasken kender sin gas og sine piktogrammer (gassens egne
           og flaskens, GHS04); karret har et glas over hullet, gas paa vej
           gennem slangerne og bobler; et glas, der opsamler gas, har et
           gasrum, vand og dug */
        if (gg.kan.trykflaske) {
            gg.gas = spec.gas || null;
            gg.flow = 0;
            var gn = {};
            if (gg.gas) gn[gg.gas] = 1;
            gg.maerker = Stof.gasFaremaerker({ n: gn }, t.maerker);
        }
        if (gg.kan.kar) { gg.gasglas = null; gg.tilstroem = []; gg.bobler = []; }
        if (gg.kan.opsamler) {
            gg.gasrum = Stof.gasrum(spec.gasrum || { T: this.stue });
            gg.vand = 0; gg.dug = 0; gg.front = -1; gg.frontAlfa = 0;
            gg.iKar = null; gg.hjemKar = null; gg.vedFlamme = null; gg.spildt = 0;
        }
        if (gg.kan.ophaeng) gg.haenger = t.kroge.map(function () { return null; });
        /* K8: buretten - hanen er lukket (taendt: false, som vandhanen, der
           er taendt, mens den loeber), farten er posten (standard langsom),
           og intet glas staar under den endnu. Zoomboblen viser skalaen og
           ikke partikler (tegnBuretSkala). */
        if (gg.kan.buret) {
            gg.taendt = false;
            gg.fart = spec.fart || "langsom";
            gg.glas = null;
            gg.ude = 0;
            gg.stroemTil = null;
            var mig0 = this;
            gg.mikro = { tegn: function (ctx, x, y, alfa, tid, peg) { T.tegnBuretSkala(ctx, gg, x, y, mig0.bobleR, alfa, peg); } };
        }
        /* K9: et glas med sin egen masse (B.masse). En liste [fra, til]
           trækkes, hver gang bordet stilles op, rundet til 0,01 g: hver
           petriskaal i sc6.9 vejer noget forskelligt, som i den gamle, saa
           den tomme skaal skal vejes */
        if (typeof spec.masse === "number") gg.masse = spec.masse;
        else if (spec.masse && spec.masse.length === 2) gg.masse = Math.round(r(spec.masse[0], spec.masse[1]) * 100) / 100;
        /* K9: tragten med filtrerpapir drypper ned i det, der staar paa
           dens stativs fod (opdaterFilter) */
        if (gg.kan.filter) { gg.drypUr = 0; gg.drypper = false; }
        if (spec.p) gg.p = kopi(spec.p);
        else if (spec.stativ) gg.p = { x: 0, y: 0, v: 0 };
        else if (spec.paa || spec.ophaeng || spec.kar || spec.lomme) gg.p = { x: 0, y: 0, v: 0 };
        else if (t.sprite || t.flade) gg.p = staar(t, spec.x, spec.y === undefined ? S.BORD : spec.y);
        else gg.p = { x: spec.x, y: (spec.y === undefined ? S.BORD : spec.y) - 3, v: -Math.PI / 2 };
        gg.hjem = kopi(gg.p);
        this.g[spec.navn] = gg;
        this.liste.push(gg);
        if (spec.stativ) {
            var st = this.g[spec.stativ];
            if (!this.iStativ(gg, st, spec.hul, true)) {
                var h = st ? this.ledigtHul(st) : -1;
                if (h < 0 || !this.iStativ(gg, st, h, true)) this.vaelt(gg, spec.x || NK.Scene.BREDDE / 2);
            }
        }
        if (spec.paa) this.paaPlade(gg, this.g[spec.paa], spec.x, true);
        /* K10: et felt i plastlommens skema */
        if (spec.lomme) this.iLomme(gg, this.g[spec.lomme], spec.soejle || 0, spec.raekke || 0);
        /* K8: et glas, der staar paa flisen under buretten fra start */
        if (spec.underBuret && this.g[spec.underBuret]) this.stilUnderBuret(gg, this.g[spec.underBuret], true);
        /* K7: et glas, der staar paa hovedet i et pneumatisk kar */
        if (spec.kar && gg.kan.opsamler) {
            gg.hjemKar = this.g[spec.kar] || null;
            if (!this.saetIKar(gg, gg.hjemKar, true)) {
                var friK = this.ledigtSted(gg, S.BREDDE / 2);
                if (friK) { gg.p = friK; gg.hjem = kopi(friK); }
            }
        }
        /* M5: vaerktoej, der haenger paa et ophaeng. Er dets klemme
           optaget (en ren glasstav fra kurven, mens en anden haenger
           der), tager det den naermeste ledige - og er der ingen, laegges
           det paa bordpladen. */
        if (spec.ophaeng) {
            var oh = this.g[spec.ophaeng];
            if (!this.paaKrog(gg, oh, spec.krog, true)) {
                var kr = oh ? this.ledigKrog(oh) : -1;
                if (kr < 0 || !this.paaKrog(gg, oh, kr, true)) {
                    var fri = this.ledigtSted(gg, oh ? oh.p.x : S.BREDDE / 2);
                    if (fri) { gg.p = fri; gg.hjem = kopi(fri); }
                }
            }
        }
        return gg;
    };

    /* Genstanden fjernes fra bordet (den tages med til et andet rum).
       Det, der sidder i den, foelger med. Returnerer listen af det fjernede. */
    P.tagUd = function (gg) {
        var mig = this, ud = [gg];
        this.liste.forEach(function (x) { if (x.i === gg) ud.push(x); });
        this.frigoer(gg);
        if (this.baerer === gg) { this.baerer = null; this.holdt = null; this.haeldning = null; this.straale = null; }
        if (this.valgt === gg.navn) this.valgt = null;
        if (this.bobleBeholder === gg) this.bobleBeholder = null;
        if (this.roerer === gg) this.roerer = null;
        if (this.knuser === gg) this.knuser = null;
        this.koer.slipFri(gg);
        ud.forEach(function (x) {
            var i = mig.liste.indexOf(x);
            if (i >= 0) mig.liste.splice(i, 1);
            if (mig.g[x.navn] === x) delete mig.g[x.navn];
            x.svaev = null;
        });
        this.aendret("tagUd");
        return ud;
    };

    /* En genstand fra et andet bord kommer ind. Hedder noget andet det
       samme her, faar den nyt navn. */
    P.tagImod = function (gg) {
        var navn = gg.navn, k = 2;
        while (this.g[navn]) navn = gg.navn + "#" + (k++);
        gg.navn = navn;
        this.g[navn] = gg;
        this.liste.push(gg);
        this.aendret("tagImod");
        return gg;
    };

    /* Et knust glas erstattes af et nyt paa dets oprindelige plads */
    P.genopstil = function (gg) {
        var i = this.liste.indexOf(gg);
        if (i >= 0) this.liste.splice(i, 1);
        delete this.g[gg.navn];
        var ny = this.tilfoej(gg.spec);
        var j = this.liste.indexOf(ny);
        if (i >= 0 && j >= 0 && j !== i) { this.liste.splice(j, 1); this.liste.splice(Math.min(i, this.liste.length), 0, ny); }
        this.haendelse("nyt", ny);
        this.aendret("genopstil");
        return ny;
    };

    P.byg = function (specs) {
        var mig = this;
        this.specs = specs.slice();
        specs.forEach(function (s) { mig.tilfoej(s); });
        this.ordnDybde();
        this.tarer();
        this.findTilskuere();
    };

    /* En vaegt med tareret: true er tareret med det, der staar paa den fra
       start (K3) */
    P.tarer = function () {
        var mig = this;
        this.liste.forEach(function (gg) { if (gg.kan.vaegt && gg.spec && gg.spec.tareret) gg.tara = mig.masseePaa(gg); });
    };

    /* Tilskuerionerne i forsoeget: se valg.tilskuere i hovedkommentaren.
       Tre former:
         true              motoren finder dem selv (Stof.tilskuerioner)
         [ "K+", "NO3-" ]  forsoeget siger dem
         { centrale: [] }  forsoeget siger, hvad der er HOVEDPERSONER, og
                           alt andet ionisk er tilskuer
         { ogsaa: [] }     som true, plus disse
         { centrale: [], ogsaaFaa: true }
                           som centrale, og i et glas med en af dem
                           skjules tilskuerne ogsaa, naar der kun er tre
                           slags ioner (K8): kolben i sc8.6 er jern(II)
                           i 1 M svovlsyre, og H+ og sulfat tog ellers
                           loftet, til den foerste draabe kom

         { centrale: [], med: ["EtOH"] }
                           som centrale, og de naevnte stoffer (ogsaa
                           molekyler) er tilskuere i et glas, der har en
                           hovedperson i sig, oploest eller fast. Alene i
                           sin flaske er stoffet ikke tilskuer

       Den tredje er den, der holder i laengden. Motoren kan regne ud,
       hvilke ioner der ikke tager del i nogen reaktion, men ikke hvilke
       der ikke betyder noget I DETTE FORSOEG: H+ er tilskuer i en
       ligevaegt mellem to ioner og hovedperson i en titrering, hvor den
       er i stort overskud og alligevel er det hele. Det ved forsoeget,
       og motoren kan ikke gaette det. */
    P.findTilskuere = function () {
        var v = this.valg.tilskuere;
        this.centrale = null;
        if (!v) { this.tilskuere = []; return; }
        if (Array.isArray(v)) { this.tilskuere = v.slice(); return; }
        var arter = {};
        this.liste.forEach(function (gg) {
            if (!B.er(gg)) return;
            var o = B.samlet(gg);
            Object.keys(o.n).forEach(function (n) { if (o.n[n] > 0) arter[n] = true; });
        });
        var navne = Object.keys(arter);
        if (v.centrale) {
            /* centrale gaelder ogsaa det, der endnu ikke findes: H+ kommer
               foerst, naar redoxen loeber, og skal vaere tilskuer med det
               samme. Derfor spoerges der levende i tilskuereI, og listen
               her er kun dem, der staar paa bordet fra start. */
            this.centrale = v.centrale.slice();
            var c = this.centrale;
            this.tilskuere = navne.filter(function (n) {
                var s = Stof.STOFFER[n];
                return s && s.q && s.fase === "aq" && c.indexOf(n) < 0;
            });
            return;
        }
        this.tilskuere = Stof.tilskuerioner(navne);
        if (v.ogsaa) {
            var t = this.tilskuere;
            v.ogsaa.forEach(function (n) { if (t.indexOf(n) < 0) t.push(n); });
        }
    };

    /* Tilskuerionerne i oploesningen o, der staar for sig: kun naar der er
       mere end tre slags ioner i den. Med én til tre ioner hoerer de med
       (en flaske AgNO3 har baade Ag+ og NO3-). En ion, eleven har loeftet
       op (loeft), er ikke tilskuer i hele forsoeget, foer den saettes ned
       igen; med `ogsaaLoeftede` kommer den med alligevel, saa panelet kan
       vise den i tilskuerlinjen, hvor den saettes ned (F27). */
    P.tilskuereI = function (o, ogsaaLoeftede) {
        var alle = this.tilskuereUden(o).concat(this.tilskuereMed(o)), l = this.loeftede;
        return ogsaaLoeftede ? alle : alle.filter(function (n) { return l.indexOf(n) < 0; });
    };

    /* Loeft en tilskuerion op i tabellen og boblen, eller saet den ned
       igen. Gaelder hele forsoeget; Start forfra saetter alle ned. */
    P.loeft = function (navn) {
        var i = this.loeftede.indexOf(navn);
        if (i < 0) this.loeftede.push(navn); else this.loeftede.splice(i, 1);
        this.aendret("tilskuere");
        return i < 0;
    };

    /* Det, boblen skal vide: hvem der er tilskuer i FORSOEGET, uanset
       hvad der staar i glasset lige nu. Samme to former som valg.tilskuere,
       og en ion, eleven har loeftet op, er ikke tilskuer (F83). */
    P.tilskuerIon = function () {
        var l = this.loeftede;
        if (this.centrale) return { centrale: this.centrale.concat(l) };
        return this.tilskuere.filter(function (n) { return l.indexOf(n) < 0; });
    };

    P.tilskuereMed = function (o) {
        var med = this.valg.tilskuere && this.valg.tilskuere.med, c = this.centrale;
        if (!o || !med || !c || !c.some(function (n) { return Stof.synlig(o, n); })) return [];
        return med.filter(function (n) { return Stof.synlig(o, n); });
    };

    /* bobleUsynlig: { "OH-": ["HBz", "HAc"] } - titranten vises ikke i
       boblen, saa laenge der er noget af det, den reagerer med: draaben er
       brugt op, i samme oejeblik den er blandet. Haendelsen ses uden den
       (som med bobleIOverskud) */
    P.usynligeI = function (o) {
        var u = this.valg.bobleUsynlig;
        if (!u || !o) return [];
        return Object.keys(u).filter(function (n) { return u[n].some(function (x) { return Stof.synlig(o, x); }); });
    };

    P.tilskuereUden = function (o) {
        if (!o || (!this.tilskuere.length && !this.centrale)) return [];
        var ioner = Object.keys(o.n).filter(function (n) {
            var s = Stof.STOFFER[n];
            return s && s.q && s.fase !== "s" && Stof.synlig(o, n);
        });
        var c = this.centrale, t = this.tilskuere;
        /* K8: ogsaaFaa - et glas med en hovedperson skjuler sine tilskuere,
           ogsaa naar der er faa slags ioner. Ellers skiftede kolben i sc8.6
           fra syre med lidt jern til jern alene, da den foerste draabe kom
           (og kaliumionen blev den fjerde), og jern(II) faldt ned oppefra
           midt i titreringen. Uden ogsaaFaa er det som foer. */
        var faa = !!(c && this.valg.tilskuere && this.valg.tilskuere.ogsaaFaa &&
                     ioner.some(function (n) { return c.indexOf(n) >= 0; }));
        if (ioner.length <= 3 && !faa) return [];
        return ioner.filter(function (n) { return c ? c.indexOf(n) < 0 : t.indexOf(n) >= 0; });
    };

    /* Det, der ikke vises i boblen og tabellen lige nu */
    P.skjulteI = function (o) {
        return this.visTilskuere ? [] : this.tilskuereI(o);
    };

    /* Start forfra: alt staar, som da bordet blev bygget */
    P.nulstil = function () {
        var mig = this;
        this.koer.afbryd();
        this.nulstilTilstand();
        this.loeftede = [];
        this.mikro = new NK.Mikro(this.bobleR, this.bobleIndhold, this.valg.bobleIon);
        this.g = {};
        this.liste = [];
        if (NK.Sprites.FILER.kaffekop && (NK.Scene.HYLDE || NK.Scene.KAFFE)) this.lavKaffekop();
        this.specs.forEach(function (s) { mig.tilfoej(s); });
        this.ordnDybde();
        this.tarer();
        /* K9: det, Kemichael har konfiskeret, kommer ikke igen */
        this.konfiskeret.forEach(function (n) { if (mig.g[n]) mig.g[n].skjult = true; });
        if (this.laererNyt) this.laererNyt();
        this.koppenVaek = false;
        this.aendret("nulstil");
    };

    P.beholdere = function () {
        return this.liste.filter(function (gg) { return B.er(gg) && !gg.skjult; });
    };

    P.synlig = function (gg) {
        return !!(gg && !gg.skjult && !(gg.navn === "kaffekop" && gg.iHaand));
    };

    /* ----- Positioner og traefning ------------------------------------- */

    /* Genstandens rektangel paa tegnebordet */
    P.rekt = function (gg, pad) {
        pad = pad || 0;
        var t = gg.type, hj;
        if (t.sprite || t.flade) {
            hj = [[-pad, -pad], [t.b + pad, -pad], [t.b + pad, t.h + pad], [-pad, t.h + pad]];
        } else {
            var L = t.laengde || 100;
            hj = [[-7 * (t.skala || 1) - pad, -pad], [7 * (t.skala || 1) + pad, -pad], [7 * (t.skala || 1) + pad, L + pad], [-7 * (t.skala || 1) - pad, L + pad]];
        }
        var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        hj.forEach(function (h) {
            var w = NK.tilVerden(gg.p, gg.anker, h[0], h[1]);
            x0 = Math.min(x0, w.x); y0 = Math.min(y0, w.y);
            x1 = Math.max(x1, w.x); y1 = Math.max(y1, w.y);
        });
        return { x: x0, y: y0, b: x1 - x0, h: y1 - y0 };
    };

    /* Ligger punktet paa genstanden? */
    /* Glassets vaeg i tegneenheder: saa meget ligger ydersiden uden for
       den tegnede inderside */
    var VAEG = 4;

    P.inden = function (gg, pt, pad) {
        pad = pad || 0;
        var t = gg.type;
        var l = NK.tilLokal(gg.p, gg.anker, pt.x, pt.y);
        /* K8: en type med sin egen traefning (buretten: roeret, tragten og
           hanen - ikke stangen og flisen, hvor kolben staar) */
        if (t.traef) return t.traef(l.x, l.y, pad);
        /* Et omdrejningslegeme uden etiket over sig rammes dér, hvor der
           ER glas: indersiden er tegningens egen silhuet, og ydersiden er
           den plus vaeggen. For et reagensglas og et baegerglas er det
           naesten den samme kasse som foer, men kolben er en kolbe - og
           saa snyder hjoernerne ikke laengere den, der sigter paa den.
           En flaske eller et pulverglas har etiket over det meste af sig,
           saa deres inderside er kun et kig ind i beholderen; de rammes
           som foer. */
        if (t.indre && !t.vindue && t.rund !== false) {
            if (t.traefBund && l.y > t.h - t.traefBund) return false;
            return NK.iNaerPoly(t.indre, l.x, l.y, VAEG * (t.skala || 1) + pad);
        }
        if (t.sprite || t.flade) return l.x > -pad && l.x < t.b + pad && l.y > -pad && l.y < (t.traefBund ? t.h - t.traefBund : t.h + pad);
        var L = t.laengde || 100;
        var halv = 7 * (t.skala || 1);
        return l.x > -halv - pad && l.x < halv + pad && l.y > -pad && l.y < L + pad;
    };

    P.tilBord = function (ev) {
        var rect = this.canvas.getBoundingClientRect();
        var sk = NK.Scene.skala(this.laerred.b, this.laerred.h);
        return { x: (ev.clientX - rect.left - sk.dx) / sk.s, y: (ev.clientY - rect.top - sk.dy) / sk.s };
    };

    /* Hvad ligger under punktet? Det oeverste foerst. */
    P.hvad = function (pt) {
        /* Zoomboblen ligger over alt; er den stor, er den alt */
        if (this.overBoble(pt)) return "boble";
        /* Staar laereren bag bordet, ligger han bag alt paa det, og et klik
           paa ham gaelder foerst, naar intet andet er under musen */
        var bagBordet = !!(this.laererBagBord && this.laererBagBord());
        var pl = this.pilAktiv && this.pil;
        if (pl && pt.x >= pl.x && pt.x <= pl.x + pl.b && pt.y >= pl.y && pt.y <= pl.y + pl.h) return "naestepil";
        if (this.overLaerer && !bagBordet) {
            var l = this.overLaerer(pt);
            if (l) return l;
        }
        var ring = this.svaevRing();
        if (ring && Math.hypot(pt.x - ring.x, pt.y - ring.y) < ring.r + 6) return "svaevring";
        /* Det, der svaever (flasken, man er i gang med), har foerste prioritet */
        var sv = this.svaevende();
        if (sv && this.synlig(sv) && this.inden(sv, pt, 8)) return sv.navn;
        /* K7: glasset paa hovedet i karret tegnes bag karrets forvaeg, men
           det er glasset, man sigter paa - karret staar fast */
        for (var j = 0; j < this.liste.length; j++) {
            var ik = this.liste[j];
            if (ik.iKar && this.synlig(ik) && this.inden(ik, pt, 5)) return ik.navn;
        }
        for (var i = this.liste.length - 1; i >= 0; i--) {
            var gg = this.liste[i];
            if (!this.synlig(gg)) continue;
            if (this.inden(gg, pt, gg.kan.fast ? 2 : 5)) return gg.navn;
        }
        if (this.overLaerer && bagBordet) {
            var lb = this.overLaerer(pt);
            if (lb) return lb;
        }
        /* Uret haenger paa vaeggen bag alt (F57) */
        if (this.ur && Math.hypot(pt.x - this.ur.x, pt.y - this.ur.y) < this.ur.r + 3) return "ur";
        /* K5: stinkskabets kontakt sidder paa dets stolpe, ogsaa bag alt */
        if (this.overKontakt(pt)) return "udsugning";
        return null;
    };

    /* Er punktet over stinkskabets panel med kontakten? (K5) */
    var KONTAKT = { b: 36, h: 64 };
    P.overKontakt = function (pt) {
        var sk = this.stinkskab, k = sk && sk.kontakt;
        if (!k) return false;
        return Math.abs(pt.x - k.x) <= KONTAKT.b / 2 + 3 && Math.abs(pt.y - k.y) <= KONTAKT.h / 2 + 3;
    };

    P.grebbar = function (navn) {
        var gg = this.g[navn];
        if (!gg || gg.kan.fast || !this.synlig(gg)) return false;
        if (this.koer.optaget() && this.koer.flytter(gg)) return false;
        return true;
    };

    /* ----- Mus og beroering ------------------------------------------------ */
    P.ned = function (pt) {
        if (NK.Lyd) NK.Lyd.laasOp();
        var navn = this.hvad(pt);
        /* S14: taleboblen er oeverste lag. Et klik paa den springer videre;
           men et traek, der begynder paa den, tager det, der staar under
           den, saa en boble aldrig spaerrer for et glas. */
        var paaTaleboble = !!(this.overLaererBoble && this.overLaererBoble(pt));
        if (!navn && paaTaleboble) { this.klik("taleboble"); return false; }
        if (!navn) {
            if (this.klar) { this.klar = null; this.genvejMaal = null; }
            /* K10: set ovenfra er draabeflasken i haanden, til man klikker
               ved siden af, som i den gamle sc2.5 - saa gaar den hjem */
            var svN = NK.Scene.PLAN === "ovenfra" ? this.svaevende() : null;
            if (svN && svN.kan.drypper && !this.koer.optaget()) {
                svN.svaev = null;
                this.koer.start([NK.Koer.hjemTil(svN, 0.6, 30)], "hjem");
            }
            return false;
        }
        if (navn === "boble" || navn === "svaevring" || navn === "naestepil" || navn === "ur" || navn === "udsugning") { this.klik(paaTaleboble ? "taleboble" : navn); return false; }
        var laererOpt = this.laererOptaget && this.laererOptaget();
        /* F44: i boetten tages en ny, ren spatel. Traekkes der, er den i
           haanden; et klik laegger den frem og goer den klar (op) */
        var bo = this.g[navn];
        if (bo && bo.kan.spatler && !paaTaleboble && !laererOpt && !this.koer.optaget() && !this.baerer) {
            var ny = this.nySpatel(bo);
            if (ny) {
                this.holdt = { navn: ny.navn, start: pt, dx: pt.x - ny.p.x, dy: pt.y - ny.p.y, flyttet: false, sidst: pt, t: Date.now(), fraBoette: true };
                return true;
            }
        }
        if (!laererOpt && !this.koer.optaget() && !this.baerer && this.grebbar(navn)) {
            var gg = this.g[navn];
            this.koer.slipFri(gg);
            this.holdt = { navn: navn, start: pt, dx: pt.x - gg.p.x, dy: pt.y - gg.p.y, flyttet: false, sidst: pt, t: Date.now(), taleboble: paaTaleboble };
            return true;
        }
        /* F78: staar der en genstand under boblen, gaelder klikket
           genstanden - eleven skal kunne arbejde videre, mens han taler.
           Rammer klikket kun boblen (eller ham bag den), springer det
           replikken videre (S14). */
        this.klik(paaTaleboble && !this.g[navn] ? "taleboble" : navn, pt);
        return false;
    };

    P.flyt = function (pt, nu) {
        var h = this.holdt;
        if (!h) {
            this.hover = this.hvad(pt);
            this.genvejMaal = this.klar && this.hover && this.genvejTil(this.g[this.klar], this.g[this.hover]) ? this.hover : null;
            return;
        }
        var gg = this.g[h.navn];
        if (nu === undefined) nu = Date.now();
        if (!h.flyttet) {
            if (Math.abs(pt.x - h.start.x) + Math.abs(pt.y - h.start.y) < 8) return;
            h.flyttet = true;
            h.sidst = pt;
            h.t = nu;
            this.rystes = null;
            this.klar = null;
            this.genvejMaal = null;
            /* F35: tager man fat i noget andet, stilles det, der svaever,
               ned paa det naermeste ledige sted paa bordet - det maa aldrig
               spaerre for det naeste */
            var sv0 = this.svaevende();
            if (sv0 && sv0 !== gg) this.stilSvaevendeNed();
            /* K3: er glasset for varmt at tage i, bliver det aldrig taget
               op - haanden rykker til, og der skvulper ud */
            if (this.forVarm(gg)) { this.varmtGlas(gg); return; }
            this.startBaer(gg, h.start);
            /* Blev den rettet op, sidder den nu anderledes i haanden */
            h.dx = h.start.x - gg.p.x;
            h.dy = h.start.y - gg.p.y;
        }
        var dts = Math.max(4, nu - h.t) / 1000;
        var dx = pt.x - h.sidst.x, dy = pt.y - h.sidst.y;
        this.musVx = NK.lerp(this.musVx, dx / dts, 0.5);
        this.musFart = NK.lerp(this.musFart, Math.sqrt(dx * dx + dy * dy) / dts, 0.35);
        h.sidst = pt;
        h.t = nu;
        var S = NK.Scene;
        this.baerAnker = { x: NK.klamp(pt.x - h.dx, 20, S.BREDDE - 20), y: NK.klamp(pt.y - h.dy, 40, S.FORKANT + 90) };
        gg.p.x = this.baerAnker.x;
        gg.p.y = this.baerAnker.y;
        this.slipMaal = this.maalVed(gg, pt);
        this.folgHaeldning(gg);
        if (gg.kan.drypper) this.vendDrypper(gg);
        else this.foerTud(gg);
    };

    /* ----- Haeldning med haanden -------------------------------------------
       Holdes en beholder stille over et glas, vipper den efter et oejeblik og
       haelder, saa laenge den holdes der. Straalen lander, hvor tuden er:
       ved siden af glasset haeldes der paa bordet. Draabeflasken drypper og
       sproejteflasken sproejter paa samme maade. Et hurtigt slip giver
       stadig én standardportion (moede).

       Draabeflasken er lille og vender hurtigere (vipDryp), og den drypper
       foerst, naar den staar paa hovedet (drypVip). Den vender om sin midte
       og ikke om spidsen: se vendDrypper.

       Den groenne ramme holder, hvad den lover: mens flasken vipper, foeres
       tuden ind over glassets aabning (foerTud), og der haeldes kun, naar
       straalen rammer. Man kan altsaa ikke komme til at haelde ved siden af
       et glas, der har den groenne ramme. */
    /* medHaanden: F36 slog haeldning med haanden fra. At bære en flaske
       langsomt hen over et glas talte som at holde den stille, og saa
       haeldte den - ogsaa i det forkerte glas. Nu haeldes der kun, naar
       eleven beder om det: et slip over glasset giver én portion, og pilen
       giver mere. Resten af maskineriet herunder staar, som det stod, og
       kan slaas til igen med medHaanden: true. */
    var HAELD = { medHaanden: false, dvael: 0.3, vipTid: 0.5, vipDryp: 0.3, drypVip: 0.85, fart: { reagensglas: 12, baegerLille: 25, baegerStor: 35, kolbe: 30, maaleglas: 15, flaske: 15, vejebaad: 900, sproejteflaske: 8 }, dryp: 0.45 };

    P.kanHaelde = function (gg) {
        var k = gg.kan;
        return !!(k.haelder || k.drypper || k.sproejter) && (B.volumen(gg) > 0.05 || ((gg.type.navn === "vejebaad" || k.morter) && B.fastIalt(gg) > 0.5));
    };

    P.folgHaeldning = function (gg) {
        var maal = this.slipMaal && this.slipMaal.indexOf("pyt:") < 0 ? this.g[this.slipMaal] : null;
        if (!maal || !maal.kan.holder || !this.kanHaelde(gg)) {
            if (this.haeldning) this.haeldning.maal = null;
            return;
        }
        if (!this.haeldning || this.haeldning.maal !== maal) {
            this.haeldning = { maal: maal, dvael: 0, vip: this.haeldning ? this.haeldning.vip : 0, harHaeldt: this.haeldning ? this.haeldning.harHaeldt : false, spildt: 0, drypUr: 0, lydUr: 0, stoppet: false };
        }
    };

    /* Der haeldes nu med haanden i c: glasset vaelges, saa panelet og
       zoomboblen viser det, der sker i det (som ved et slip) */
    P.haeldBegyndt = function (h, c) {
        h.harHaeldt = true;
        if (h.valgt === c) return;
        h.valgt = c;
        if (this.aaben(c)) this.vaelg(c.navn);
    };

    P.opdaterHaeldning = function (dt) {
        var h = this.haeldning, gg = this.baerer;
        if (!h) return;
        if (!gg || !h.maal || !this.kanHaelde(gg)) {
            h.vip = NK.mod(h.vip, 0, 8, dt);
            if (h.vip < 0.02) { this.haeldning = null; if (this.straale && this.straale.haand) this.straale = null; }
            return;
        }
        var stille = this.musFart < 160;
        h.dvael = stille ? h.dvael + dt : Math.max(0, h.dvael - dt * 2);
        /* Loeb glasset over, stopper man med at haelde, til flasken flyttes */
        var maalVip = HAELD.medHaanden && h.dvael > HAELD.dvael && !h.stoppet ? 1 : 0;
        var vipTid = gg.kan.drypper ? HAELD.vipDryp : HAELD.vipTid;
        h.vip = NK.mod(h.vip, maalVip, maalVip ? 1 / vipTid * 1.6 : 8, dt);
        var c = h.maal, k = gg.kan, t = gg.type;
        /* Aabningen i glasset: det indre mellem x0 og x1 */
        var v = c.type.indre ? T.indreVerden(c) : null;
        var x0 = Infinity, x1 = -Infinity;
        if (v) v.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); });
        var o = B.aabning(c);
        /* Hvor tuden skal foeres hen: ind over aabningen, lidt inden for
           kanten; en flaskehals rammes i midten */
        if (!k.drypper) {
            var ax0 = v && !c.kan.flaske ? x0 + 5 : o.x, ax1 = v && !c.kan.flaske ? x1 - 5 : o.x;
            if (ax0 > ax1) ax0 = ax1 = (ax0 + ax1) / 2;
            h.aabning = { x0: ax0, x1: ax1, y: o.y };
        }
        /* Draabeflasken glider ind over aabningen, mens den vender */
        if (k.drypper) {
            var sigte = this.draabeSigte(gg);
            h.draabeMaal = {
                x: v ? NK.klamp(sigte.x, Math.min(o.x, x0 + 6), Math.max(o.x, x1 - 6)) : o.x,
                y: Math.min(sigte.y, o.y - 14)
            };
        }
        if (h.vip < 0.5) { if (this.straale && this.straale.haand) this.straale = null; return; }
        var tud = B.tudVerden(gg);
        /* Rammer straalen glasset? */
        var rammer = v ? tud.x > x0 - 4 && tud.x < x1 + 4 && tud.y < o.y + 6 : Math.abs(tud.x - o.x) < 20;
        var flade = rammer ? (c.niveau === null || c.niveau === undefined ? o.y + 40 : c.niveau) : NK.Scene.BORD;
        if (k.drypper) {
            /* Foerst naar spidsen peger lige ned (under 10 grader skaevt) */
            if (h.vip < HAELD.drypVip || Math.cos(gg.p.v) > -0.985) return;
            this.haeldBegyndt(h, c);
            h.drypUr -= dt;
            if (h.drypUr <= 0) {
                h.drypUr = HAELD.dryp;
                var d = Stof.del(gg.indhold, DRAABE);
                var fo = Stof.farve(d, 3) || Stof.VAND;
                this.draaber.push({ x: tud.x, y: tud.y + 2, vx: 0, vy: 30, rad: 3.2, liv: 1, farve: { r: fo.r, g: fo.g, b: fo.b, a: fo.a }, c: rammer ? c : null, opl: rammer ? d : null, fysik: !rammer });
                if (NK.Lyd && NK.Lyd.plip) NK.Lyd.plip();
                if (!rammer) this.smaaSpild(h, tud.x, DRAABE, fo, d);
            }
            return;
        }
        /* Der haeldes foerst, naar tuden er foert ind over aabningen */
        if (!rammer) { if (this.straale && this.straale.haand) this.straale = null; return; }
        this.haeldBegyndt(h, c);
        var fart = (HAELD.fart[t.navn] || 15) * (h.vip - 0.5) * 2;
        if (t.navn === "vejebaad") {
            var liste = Stof.faste(gg.indhold);
            if (!liste.length) return;
            var mig = this;
            liste.forEach(function (f) {
                var umol = Math.min(f.umol, fart * dt);
                Stof.tilsaet(gg.indhold, f.navn, -umol);
                if (rammer) B.tilsaetFast(c, f.navn, umol);
                if (Math.random() < 0.5) mig.draaber.push({ x: tud.x + r(-3, 3), y: tud.y, vx: r(-8, 8), vy: r(20, 60), rad: 1.5, liv: 1, farve: f.stof.farve || { r: 230, g: 230, b: 230 }, korn: true, c: rammer ? c : null, fysik: !rammer });
            });
            return;
        }
        var dV = Math.min(B.volumen(gg), fart * dt);
        if (dV <= 0) return;
        var ud = k.sproejter ? Stof.del(gg.indhold, dV) : B.udtag(gg, dV);
        var farve = Stof.farve(ud, gg.type.vejlaengde) || Stof.VAND;
        if (rammer) {
            B.haeldI(c, ud, true);
            if (this.tjekOverloeb(c)) h.stoppet = true;
        } else this.smaaSpild(h, tud.x, ud.V, farve, ud);
        this.straale = { fra: tud, til: { x: tud.x + (rammer ? 0 : 0), y: flade }, farve: farve, bredde: k.sproejter ? 2 : (t.maks > 100 ? 3 : 2), haand: true };
        h.lydUr -= dt;
        if (h.lydUr <= 0 && NK.Lyd && NK.Lyd.haeld) { NK.Lyd.haeld(0.5); h.lydUr = 0.45; }
        this.aendret("haeldning");
    };

    /* Det, der haeldes ved siden af, samler sig til en pyt paa bordet.
       o: det, der loeb ud (F115) - pytten ser det gennem sin egen
       tykkelse og husker, om det damper eller pletter, som alle andre */
    P.smaaSpild = function (h, x, mL, farve, o) {
        h.spildt += mL;
        if (h.spildt > 0.8 && !h.pyt) {
            h.pyt = true;
            this.nyPyt(x, 40, { r: farve.r, g: farve.g, b: farve.b, a: 0.8 }, undefined, o);
            this.uheld("spild", this.baerer, "Det løber ved siden af.");
        }
    };

    P.op = function () {
        var h = this.holdt;
        if (!h) return;
        this.holdt = null;
        if (!h.flyttet && h.fraBoette) {
            /* Et klik paa boetten: den nye spatel laegges frem og er klar */
            var ns = this.g[h.navn];
            if (ns) {
                var sted = this.ledigtSted(ns, ns.p.x) || ns.p;
                ns.p = kopi(sted); ns.hjem = kopi(sted);
                this.ordnDybde();
                this.goerKlar(ns);
                this.besked("En ren spatel. Klik på et pulverglas, eller træk den derhen.");
                this.aendret("spatel");
            }
            return;
        }
        /* F78: et klik paa noget, der kan gribes, gaelder genstanden - ogsaa
           naar taleboblen staar hen over den. Boblen tager kun de klik, der
           ikke rammer noget. */
        if (!h.flyttet) { this.klik(h.navn); return; }
        this.stopBaer(h.sidst);
    };

    P.bindMus = function () {
        var mig = this, c = this.canvas;
        c.addEventListener("pointerdown", function (ev) {
            if (ev.button !== undefined && ev.button !== 0) return;
            if (mig.ned(mig.tilBord(ev))) {
                try { c.setPointerCapture(ev.pointerId); } catch (fejl) {}
                ev.preventDefault();
            }
        });
        c.addEventListener("pointermove", function (ev) {
            mig.flyt(mig.tilBord(ev), ev.timeStamp || Date.now());
            var hv = mig.hover;
            var greb = hv && mig.grebbar(hv);
            var tb = !greb && !mig.holdt && mig.overLaererBoble && mig.overLaererBoble(mig.tilBord(ev));
            c.style.cursor = mig.holdt ? "grabbing" : (greb ? "grab" : (hv || tb ? "pointer" : "default"));
        });
        c.addEventListener("pointerup", function () { mig.op(); });
        c.addEventListener("pointercancel", function () { mig.op(); });
        c.addEventListener("pointerleave", function () { if (!mig.holdt) mig.hover = null; });
        c.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    };

    /* ----- At baere ------------------------------------------------------------ */
    P.startBaer = function (gg, greb) {
        var mig = this;
        this.baerer = gg;
        this.baerAnker = null;
        this.tudHjaelp = { x: 0, y: 0 };
        this.spildTid = 0;
        /* F54: tages pulverglasset, ryger dets automatiske spatel i kurven;
           tages spatlen selv, er den elevens og ikke laengere automatisk */
        if (gg.svaev && gg.svaev.spatel) {
            var ryd = this.slipAutoSpatel(gg.svaev.spatel);
            if (ryd.length) this.koer.start(ryd, "hjem");
        }
        if (gg.autoFor) {
            if (gg.autoFor.svaev && gg.autoFor.svaev.spatel === gg) gg.autoFor.svaev.spatel = null;
            gg.autoFor = null;
        }
        gg.svaev = null;
        this.frigoer(gg);
        /* Et vaeltet glas eller en vendt draabeflaske rettes op, naar man
           tager det: om punktet, der blev grebet i (ellers om midten), saa
           det bliver under haanden og ikke springer */
        if (gg.type.sprite && gg.p.v) {
            var l = greb ? NK.tilLokal(gg.p, gg.anker, greb.x, greb.y) : { x: gg.type.b / 2, y: gg.type.h / 2 };
            var w = NK.tilVerden(gg.p, gg.anker, l.x, l.y);
            gg.p.v = 0;
            gg.p.x = w.x - (l.x - gg.anker.x);
            gg.p.y = w.y - (l.y - gg.anker.y);
        }
        /* Det, der sidder i glasset, falder hjem, naar glasset tages op.
           K5: PROPPEN er undtagelsen - den bliver siddende, for det er
           netop det, en prop er til: at glasset kan loeftes og rystes med
           indholdet i behold. Den tages af ved at traekke den ud. */
        this.liste.forEach(function (x) {
            if (x.i === gg && !x.kan.prop) { x.i = null; x.rel = null; mig.koer.start([NK.Koer.hjemTil(x, 0.5, 20)], "hjem"); }
        });
        if (gg.kan.holder) this.vaelg(gg.navn);
        if (this.laererBaer) this.laererBaer(gg);
        this.aendret("baer");
    };

    /* Loesner genstanden fra stativ, plade eller det glas, den sad i */
    P.frigoer = function (gg) {
        /* K7: glasset forlader karret, eller flammen, det blev holdt i */
        if (gg.iKar) {
            if (gg.iKar.gasglas === gg) gg.iKar.gasglas = null;
            gg.iKar = null;
        }
        if (gg.vedFlamme) gg.vedFlamme = null;
        if (gg.sted) {
            var st = gg.sted.stativ;
            if (st && st.glas[gg.sted.hul] === gg) st.glas[gg.sted.hul] = null;
            gg.sted = null;
        }
        if (gg.paa) gg.paa = null;
        if (gg.i) { gg.i = null; gg.rel = null; }
        /* K10: luppen forlader det felt, den laa over */
        if (gg.over) gg.over = null;
        /* M5: klemmen paa ophaenget */
        if (gg.paaKrog) {
            var oh = gg.paaKrog.ophaeng;
            if (oh.haenger && oh.haenger[gg.paaKrog.krog] === gg) oh.haenger[gg.paaKrog.krog] = null;
            gg.paaKrog = null;
        }
        this.slipHane(gg);
        this.slipBuret(gg);
    };

    /* F99: glasset forlader hanens plads */
    P.slipHane = function (gg) {
        if (!gg.vedHane) return;
        if (gg.vedHane.glas === gg) gg.vedHane.glas = null;
        gg.vedHane = null;
        gg.iKumme = null;
    };
    /* Kummen, glasset staar i lige nu - ogsaa naar det er kommet tilbage
       til pladsen ved hanen efter en haeldning (saa er det ikke laengere
       under hanen, men det staar stadig nede i kummen) */
    P.kummeOm = function (gg) {
        if (gg.vedHane && gg.iKumme) return gg.iKumme;
        var kp = gg.kummePlads;
        return kp && Math.abs(gg.p.x - kp.p.x) < 0.5 && Math.abs(gg.p.y - kp.p.y) < 0.5 ? kp.kumme : null;
    };

    P.stopBaer = function (pt) {
        var gg = this.baerer;
        this.baerer = null;
        this.musFart = 0;
        this.vold = 0;
        this.uro = 0;
        this.spildTid = 0;
        this.knusTid = 0;
        if (gg) this.slip(gg, pt);
        this.baerAnker = null;
        this.aendret("baer");
    };

    /* P10: baeringen slutter, uden at det baarne slippes paa bordet - det
       gaar et andet sted hen (holderen, NK.Rum). fn(gg) afgoer hvor. Det
       er stopBaer uden slip: haanden er tom, og en haeldning med haanden
       er slut. */
    P.stopBaerTil = function (fn) {
        var gg = this.baerer;
        this.holdt = null;
        this.baerer = null;
        this.musFart = 0;
        this.vold = 0;
        this.uro = 0;
        this.spildTid = 0;
        this.knusTid = 0;
        this.slipMaal = null;
        this.haeldning = null;
        if (this.straale && this.straale.haand) this.straale = null;
        if (gg) fn.call(this, gg);
        this.baerAnker = null;
        this.aendret("baer");
    };

    /* P10: det, holderen ikke tog imod, stilles tilbage paa bordet - ikke
       dér, hvor musen er, for den er nede i menuen under bordet, og et
       slip dér ville tabe det paa gulvet. Et reagensglas gaar i et
       stativ (helst sit eget hul), vaerktoej paa sit ophaeng, og alt andet
       paa det ledige sted naermest dér, hvor det kom fra, som det, der
       svaever (F35) - eller hjem, hvis der ingen plads er. */
    P.stilTilbage = function (gg) {
        var sp = gg.spec || {};
        if (gg.type.navn === "reagensglas") {
            var st = sp.stativ && this.g[sp.stativ] && this.g[sp.stativ].kan.stoette ? this.g[sp.stativ] : this.foersteMed("stoette");
            if (st && st.glas) {
                var hul = sp.hul !== undefined && !st.glas[sp.hul] ? sp.hul : this.ledigtHul(st, gg.p.x);
                if (hul >= 0 && this.iStativ(gg, st, hul)) { this.aendret("tilbage"); return true; }
            }
        }
        var oh = sp.ophaeng && this.g[sp.ophaeng] && this.g[sp.ophaeng].kan.ophaeng ? this.g[sp.ophaeng] : null;
        if (oh && this.paaKrog(gg, oh, sp.krog !== undefined && !oh.haenger[sp.krog] ? sp.krog : this.ledigKrog(oh, gg.p.x))) return true;
        var til = this.ledigtSted(gg, NK.klamp(gg.hjem ? gg.hjem.x : gg.p.x, 40, NK.Scene.BREDDE - 40)) || gg.hjem;
        gg.hjem = kopi(til);
        this.koer.start([NK.Koer.hjemTil(gg, 0.5, 16)], "hjem");
        this.tilFront(gg);
        this.ordnDybde();
        this.aendret("tilbage");
        return true;
    };

    P.aaben = function (gg) {
        return !!(gg.kan.holder && !gg.kan.flaske && !gg.kan.sproejter && !gg.kan.pulver && !gg.kan.drypper);
    };

    /* Draabeflasken holdes i haanden og vender om sin midte, ikke om
       spidsen (ankeret): holdes den med bunden over et glas, ender spidsen
       dér, hvor bunden var. Mens den vender, glider den ind over aabningen
       (haeldning.draabeMaal), saa draaberne rammer. baerAnker er ankerets
       plads, som flasken ville staa oprejst i haanden; flyt saetter den. */
    function midtAf(gg) {
        return { x: gg.type.b / 2 - gg.anker.x, y: gg.type.h / 2 - gg.anker.y };
    }

    P.vendDrypper = function (gg) {
        var P0 = this.baerAnker;
        if (!P0 || !gg.type.sprite) return;
        var d = midtAf(gg), h = this.haeldning;
        var C = { x: P0.x + d.x, y: P0.y + d.y };
        var T = h && h.draabeMaal;
        if (T) {
            var w = NK.blod(h.vip);
            C.x += (T.x - d.x - C.x) * w;
            C.y += (T.y - d.y - C.y) * w;
        }
        var co = Math.cos(gg.p.v), si = Math.sin(gg.p.v);
        gg.p.x = C.x - (d.x * co - d.y * si);
        gg.p.y = C.y - (d.x * si + d.y * co);
    };

    /* Der, hvor spidsen kommer til at vaere, naar flasken er vendt: det er
       dér, der sigtes fra (bunden af den oprejste flaske) */
    P.draabeSigte = function (gg) {
        var d = midtAf(gg), P0 = this.baerAnker || gg.p;
        return { x: P0.x + 2 * d.x, y: P0.y + 2 * d.y };
    };

    /* En hjaelpende haand: mens en flaske (et glas, sproejteflasken,
       vejebaaden) vipper over et maal, foeres tuden ind over aabningen
       (haeldning.aabning) og op over kanten. Den fulde hjaelp er naaet,
       naar der begynder at blive haeldt (vip 0,5). Forskydningen
       (tudHjaelp) glider, saa flasken ikke springer, naar maalet skifter
       eller haeldningen holder op. Uden dt (fra flyt) bruges den, som den
       er. */
    P.foerTud = function (gg, dt) {
        var P0 = this.baerAnker;
        if (!P0) return;
        var h = this.haeldning, hj = this.tudHjaelp, mx = 0, my = 0;
        if (h && h.maal && h.aabning && this.kanHaelde(gg)) {
            var t = gg.type.tud || gg.anker, a = gg.anker;
            var co = Math.cos(gg.p.v), si = Math.sin(gg.p.v), dx = t.x - a.x, dy = t.y - a.y;
            var nx = P0.x + dx * co - dy * si, ny = P0.y + dx * si + dy * co;
            var A = h.aabning, w = NK.blod(NK.klamp(h.vip * 2, 0, 1));
            mx = (NK.klamp(nx, A.x0, A.x1) - nx) * w;
            my = (Math.min(ny, A.y - 8) - ny) * w;
        }
        if (dt) {
            hj.x = NK.mod(hj.x, mx, 14, dt);
            hj.y = NK.mod(hj.y, my, 14, dt);
        }
        gg.p.x = P0.x + hj.x;
        gg.p.y = P0.y + hj.y;
    };

    /* Staar haanden stille, vaelges det naermeste maal uden hysterese.
       Hysteresen er der kun, for at rammen ikke skal flimre, mens man
       bevaeger sig; naar man er standset, er det glasset, man er naermest,
       man mener. Foer det vipper. */
    P.faldTilRo = function (gg) {
        if (!this.holdt || this.musFart > 100) return;
        if (this.haeldning && this.haeldning.vip > 0.05) return;
        var foer = this.slipMaal;
        this.slipMaal = null;
        this.slipMaal = this.maalVed(gg, this.holdt.sidst);
        if (this.slipMaal !== foer) this.folgHaeldning(gg);
    };

    /* Hvor meget rystning der skal til, foer det skvulper: 1 er motorens
       egen graense. valg.roligHaand haever den, og jo mindre der er i
       glasset, des mere taaler det - en kolbe er smal foroven og taaler mest */
    P.skvulpTaal = function (gg) {
        var rolig = this.valg.roligHaand;
        if (!rolig || !gg) return 1;
        var luft = 1 - NK.klamp(B.volumen(gg) / (gg.type.maks || 1), 0, 1);
        return rolig * (1 + luft * (gg.type.navn === "kolbe" || gg.kan.maalekolbe ? 1.6 : 0.8));
    };
    /* Rystning og spild, mens noget baeres */
    P.opdaterRyst = function (dt) {
        var bb = this.baerer;
        var maal = 0, taal = this.skvulpTaal(bb);
        this.uro = 0;
        if (bb) {
            this.musFart *= Math.exp(-4 * dt);
            this.musVx *= Math.exp(-5 * dt);
            this.vold = NK.mod(this.vold, this.musFart, 4, dt);
            maal = NK.klamp(this.musFart / RYST.FULD, 0, 1);
            /* K5: en prop i glasset er netop det, der goer, at man TOER
               ryste det. Et proppet glas spilder ikke, hvor voldsomt der
               end rystes - det maa gerne kunne rystes for haardt, men
               foelgerne af det hoerer forsoeget til (den gamle sc6.8 lod
               proppen springe af), og motoren kender kun det lukkede glas. */
            var harVaeske = this.aaben(bb) && B.volumen(bb) > 0.1 && !this.proppet(bb);
            if (harVaeske) {
                if (this.vold > RYST.SPILD_FART * taal) this.spildTid += dt;
                else this.spildTid = Math.max(0, this.spildTid - dt);
                this.uro = NK.klamp(this.spildTid / RYST.SPILD_TID, 0, 1);
            }
            /* K5, tredje session: sidder der en prop i, er det PROPPEN, der
               giver sig, og ikke glasset. Proppens type siger, hvor voldsomt
               og hvor laenge der skal rystes, foer den springer (springer:
               { fart: [...], tid: [...] }, én post pr. gang - anden gang
               skal der mere til), og naar listen er brugt op, sidder den
               fast. Et proppet glas knuses altsaa ikke i haanden. En prop
               uden springer er som foer: saa er det glasset, der giver sig. */
            /* K6, sc2.6's paaskeaeg: et glas med glider paa sin post kan
               glide ud af haanden, naar det rystes MEGET voldsomt - over
               glider.fart i glider.tid sekunder, én post pr. gang, og
               naar listen er brugt op, holder haanden fast. Det er over
               proppens graense, og mens der rystes saa haardt, staar
               proppens ur stille: det er haanden og ikke proppen, der
               giver sig. Uden glider er alt som foer. */
            var glid = this.glidGraense(bb);
            if (glid) {
                if (this.vold > glid.fart) this.glidTid += dt;
                else this.glidTid = Math.max(0, this.glidTid - dt);
                /* Glasset vakler i haanden lige foer */
                this.uro = Math.max(this.uro, NK.klamp((this.vold / glid.fart - 0.8) / 0.2, 0, 1));
                if (this.glidTid >= glid.tid) {
                    this.glid(bb);
                    return;
                }
            }
            var prop = this.propI(bb);
            var springer = !!(prop && prop.type.springer);
            var spring = springer ? this.propGraense(prop) : null;
            if (spring) {
                if (this.vold > spring.fart && !(glid && this.vold > glid.fart)) this.propTid += dt;
                else this.propTid = Math.max(0, this.propTid - dt);
                /* Glasset kommer i uro lige foer, saa det kan maerkes */
                this.uro = Math.max(this.uro, NK.klamp((this.vold / spring.fart - 0.7) / 0.3, 0, 1));
                if (this.propTid >= spring.tid) {
                    this.propSpringer(bb, prop);
                    return;
                }
            }
            var hv = bb.type.sprite ? 0 : -Math.PI / 2;
            /* Vippet, naar der haeldes med haanden */
            var vip = this.haeldning && this.haeldning.maal ? this.haeldning.vip : 0;
            if (vip > 0.01) {
                var tv = bb.kan.drypper ? Math.PI : (bb.type.tud ? bb.type.tud.v : -1.4);
                hv = hv + (tv - hv) * NK.blod(vip);
            }
            bb.p.v = NK.mod(bb.p.v, hv + NK.klamp(-this.musVx * 0.0004, -0.4, 0.4) * (1 - vip), 12, dt) + (Math.random() - 0.5) * 0.14 * this.uro;
            if (bb.kan.drypper) this.vendDrypper(bb);
            else this.foerTud(bb, dt);
            this.faldTilRo(bb);
            if (harVaeske && this.spildTid > 0.08 && Math.random() < dt * 14) {
                var fo = B.farve(bb) || Stof.VAND;
                var a = B.aabning(bb);
                this.draaber.push({ x: a.x + r(-3, 3), y: a.y, vx: r(-90, 90), vy: -r(60, 160), rad: r(1.4, 2.4), liv: 1, farve: { r: fo.r, g: fo.g, b: fo.b, a: 0.8 }, fysik: true });
            }
            if (harVaeske && this.spildTid >= RYST.SPILD_TID) {
                this.spild(bb, "rystet");
                return;
            }
            /* Glas taaler ikke alt - medmindre det er proppen, der giver sig */
            if (bb.type.glas && !springer) {
                if (this.vold > RYST.KNUS_FART * taal) this.knusTid += dt;
                else this.knusTid = Math.max(0, this.knusTid - dt);
                if (this.knusTid >= RYST.KNUS_TID) {
                    this.knus(bb, "haand");
                    return;
                }
            }
        }
        this.ryst = NK.mod(this.ryst, maal, maal > this.ryst ? 6 : 3, dt);
        this.skvulpUr -= dt;
        var harIndhold = bb && this.aaben(bb) && B.volumen(bb) > 0.1;
        if (harIndhold && this.ryst > 0.3 && this.skvulpUr <= 0 && NK.Lyd && NK.Lyd.skvulp) {
            NK.Lyd.skvulp(this.ryst);
            this.skvulpUr = 0.55 - 0.2 * this.ryst;
        }
    };

    /* ----- Proppen, der springer af (K5, tredje session) -----------------------
       Den gamle sc6.8's paaskeaeg: rystes et proppet glas meget voldsomt i
       lidt tid, springer proppen af, og det, der stod oeverst i glasset,
       sproejter ud. Anden gang skal der mere til, og derefter sidder den
       fast. Hvor voldsomt og hvor laenge staar paa proppens type
       (springer i udstyr.js) - det er en egenskab ved proppen og ikke ved
       forsoeget. Tallet, der taeller, er bordets: Start forfra nulstiller
       det. */
    P.propI = function (gg) {
        for (var i = 0; i < this.liste.length; i++) {
            var x = this.liste[i];
            if (x.kan.prop && x.i === gg) return x;
        }
        return null;
    };

    /* Hvor voldsomt skal der rystes, foer proppen springer? null, naar den
       ikke kan springe (mere). */
    P.propGraense = function (prop) {
        var s = prop && prop.type.springer, n = this.propSprunget || 0;
        if (!s || !s.fart || n >= s.fart.length) return null;
        return { fart: s.fart[n], tid: s.tid[Math.min(n, s.tid.length - 1)] };
    };

    /* Proppen flyver op i en bue og lander paa bordpladen, hvor den
       bliver liggende og kan tages op igen. Indholdet sproejter ud som
       efter en for voldsom rystning af et aabent glas: en tiendedel af det,
       der staar oeverst (spild), og det er et uheld af slagsen "prop". */
    P.propSpringer = function (gg, prop) {
        var S = NK.Scene;
        this.propSprunget++;
        this.propTid = 0;
        var a = B.aabning(gg);
        this.frigoer(prop);
        prop.p = { x: a.x, y: a.y + 3, v: gg.p.v };
        var sk = this.stinkskab;
        var x0 = sk ? sk.x0 + 20 : 40, x1 = sk ? sk.x1 - 20 : S.BREDDE - 40;
        prop.flyver = {
            vx: r(-90, 90), vy: -r(300, 380), va: r(-12, 12),
            gulv: S.FORKANT - r(0, Math.min(20, S.DYBDE * 0.4)), x0: x0, x1: x1
        };
        this.tilFront(prop);
        if (NK.Lyd && NK.Lyd.pop) NK.Lyd.pop();
        this.haendelse("prop_sprang", { gg: prop, fra: gg });
        this.spild(gg, "prop", "Proppen sprang af, og indholdet sprøjtede ud.");
        return true;
    };

    /* Det, der flyver (proppen), falder med tyngden og lander paa
       bordpladen. Tages det i luften, er det i haanden og flyver ikke mere. */
    P.opdaterFlyvende = function (dt) {
        var mig = this;
        this.liste.forEach(function (gg) {
            var f = gg.flyver;
            if (!f) return;
            if (mig.baerer === gg || gg.i) { gg.flyver = null; return; }
            f.vy += 900 * dt;
            gg.p.x = NK.klamp(gg.p.x + f.vx * dt, f.x0, f.x1);
            gg.p.y += f.vy * dt;
            gg.p.v += f.va * dt;
            if (f.vy > 0 && gg.p.y >= f.gulv) {
                gg.p.y = f.gulv;
                gg.p.v = r(-0.25, 0.25);
                gg.flyver = null;
                gg.hjem = kopi(gg.p);
                if (NK.Lyd && NK.Lyd.dunk) NK.Lyd.dunk();
                mig.aendret("prop");
            }
        });
    };

    /* ----- Glasset, der glider ud af haanden (K6, sc2.6's paaskeaeg) -----------
       Den gamle sc2.6 lod kolben glide ud af haanden, naar den blev rystet
       meget voldsomt i lidt tid; anden gang skulle der mere til, og efter
       to gange kunne den ikke gaa i stykker. Det er data paa glassets post
       i opstillingen, som proppens springer er data paa proppens type:
       glider: { fart: [1500, 1900], tid: [0.35, 0.5] }. Tallet, der
       taeller, er bordets: Start forfra nulstiller det. */
    P.glidGraense = function (gg) {
        var s = gg && gg.spec && gg.spec.glider, n = this.glidt || 0;
        if (!s || !s.fart || n >= s.fart.length) return null;
        return { fart: s.fart[n], tid: s.tid[Math.min(n, s.tid.length - 1)] };
    };

    /* Glasset flyver ud af haanden i en bue, drejer rundt og knuses paa
       bordpladen under sig. Det, der sad i det (proppen), flyver af, naar
       det rammer (knus). */
    P.glid = function (gg) {
        var mig = this, S = NK.Scene, t = gg.type;
        this.glidt++;
        this.glidTid = 0;
        this.propTid = 0;
        var retning = this.musVx < 0 ? -1 : 1;
        this.holdt = null;
        this.baerer = null;
        this.slipMaal = null;
        this.musFart = 0;
        this.vold = 0;
        this.uro = 0;
        this.spildTid = 0;
        this.knusTid = 0;
        this.frigoer(gg);
        var fod = this.fod(gg);
        var linje = this.bordLinje(fod.y);
        var til = t.sprite
            ? { x: NK.klamp(gg.p.x + retning * r(30, 70), 80, S.BREDDE - 80), y: linje - (t.h - gg.anker.y) * 0.45, v: gg.p.v + retning * r(1.1, 1.5) }
            : { x: gg.p.x + retning * 40, y: linje - 3, v: -Math.PI / 2 + retning * 1.2 };
        if (NK.Lyd && NK.Lyd.skvulp) NK.Lyd.skvulp(1);
        this.haendelse("glidt", gg);
        /* Er noget andet paa vej hjem (spatlen til kurven), er det fremme
           med det samme: kolben venter ikke i luften paa den */
        for (var n = 0; n < 30 && this.koer.navn() === "hjem"; n++) this.koer.opdater(1);
        this.koer.start([
            { flyt: gg, til: til, tid: 0.42, loeft: 70 },
            { kald: function () { mig.knus(gg, "glid"); } }
        ], "tab");
        return true;
    };

    /* ----- Glas, der falder og knuses ------------------------------------------ */
    function skaarForm(rad) {
        var n = Math.random() < 0.5 ? 3 : 4, pts = [];
        for (var j = 0; j < n; j++) {
            var vv = j / n * Math.PI * 2 + r(-0.4, 0.4), rr = rad * r(0.5, 1);
            pts.push({ x: Math.cos(vv) * rr, y: Math.sin(vv) * rr });
        }
        return pts;
    }

    /* Genstanden blev sluppet foran bordkanten: den falder paa gulvet.
       Glas knuses; andet bliver liggende og kan tages op igen. */
    P.tab = function (gg) {
        var mig = this, S = NK.Scene, t = gg.type;
        var gulv = S.HOEJDE - 6;
        var til = t.sprite
            ? { x: gg.p.x, y: gulv - (t.h - gg.anker.y), v: gg.p.v + (Math.random() < 0.5 ? -0.5 : 0.5) }
            : { x: gg.p.x, y: gulv - 3, v: -Math.PI / 2 };
        this.frigoer(gg);
        this.koer.start([
            { flyt: gg, til: til, tid: 0.32, loeft: -8 },
            { kald: function () {
                if (t.glas) { mig.knus(gg, "gulv"); return; }
                gg.hjem = kopi(gg.p);
                mig.tilFront(gg);
                if (NK.Lyd && NK.Lyd.dunk) NK.Lyd.dunk();
                mig.besked(gg.titel.charAt(0).toUpperCase() + gg.titel.slice(1) + " faldt på gulvet.");
                mig.haendelse("tabt", gg);
            } }
        ], "tab");
        return true;
    };

    /* Glasset knuses: indholdet loeber ud, skaarene ligger tilbage, og
       glasset er vaek, til laereren har fejet og stillet et nyt frem */
    P.knus = function (gg, slags, tekst) {
        var S = NK.Scene, t = gg.type, i;
        this.holdt = null;
        this.baerer = null;
        this.slipMaal = null;
        this.knusTid = 0;
        this.spildTid = 0;
        this.musFart = 0;
        this.vold = 0;
        this.uro = 0;
        var paaGulv = slags === "gulv";
        var fod = this.fod(gg);
        var gulv = paaGulv ? S.HOEJDE - 6 : this.bordLinje(fod.y);
        var x = NK.klamp(fod.x, 60, S.BREDDE - 60);
        var stykker = [];
        if (gg.kan.holder && !B.tom(gg)) {
            var fo = B.farve(gg) || Stof.VAND;
            var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.85 };
            var alt = B.samlet(gg);
            sproejt(this, x, gulv - 10, farve, 20, gulv);
            this.nyPyt(x, (t.maks || 0) > 100 ? 70 : 50, farve, gulv, alt);
            gg.spildtFarer = Stof.farer(alt);
            /* K6: fast stof i stykker (kobberspaanerne) ligger mellem
               skaarene i sin egen farve og fejes op med dem */
            Object.keys(alt.n || {}).forEach(function (navn) {
                var st = Stof.STOFFER[navn];
                if (st && st.stykker && alt.n[navn] >= 1 && st.farve) stykker.push(st.farve);
            });
            B.toem(gg);
        }
        /* K6: det, der sad i glasset - proppen, et termometer - falder ud,
           naar glasset knuses, og lander paa bordpladen, hvor det kan tages
           op igen. Foer blev det haengende i luften, dér hvor glasset var. */
        var mig = this;
        this.liste.forEach(function (x2) {
            if (x2.i !== gg) return;
            mig.frigoer(x2);
            x2.flyver = { vx: r(-90, 90), vy: -r(220, 320), va: r(-10, 10),
                          gulv: S.FORKANT - r(0, Math.min(20, S.DYBDE * 0.4)), x0: 40, x1: S.BREDDE - 40 };
            mig.tilFront(x2);
        });
        var n = t.sprite ? Math.round(6 + (t.b * t.h) / 900) : 6;
        for (i = 0; i < Math.min(n, 18); i++) {
            this.skaar.push({ x: x + r(-14, 14), y: gulv - 6 - r(0, 24), vx: r(-220, 220), vy: -r(60, 260), a: r(0, 6.28), va: r(-9, 9), pts: skaarForm(r(3, 8)), alfa: 1, hvile: false, gulv: gulv + r(-2, 2) });
        }
        stykker.forEach(function (fa) {
            for (var q = 0; q < 10; q++) {
                mig.skaar.push({ x: x + r(-12, 12), y: gulv - 4 - r(0, 12), vx: r(-140, 140), vy: -r(40, 180), a: r(0, 6.28), va: r(-9, 9), pts: skaarForm(r(1.8, 3.2)), alfa: 1, hvile: false, gulv: gulv + r(-2, 2), farve: fa });
            }
        });
        this.frigoer(gg);
        gg.skjult = true;
        gg.knust = true;
        if (this.valgt === gg.navn) this.vaelg(null);
        if (NK.Lyd && NK.Lyd.knus) NK.Lyd.knus();
        var titel = gg.titel.charAt(0).toUpperCase() + gg.titel.slice(1);
        this.uheld("knust", gg, tekst || (paaGulv ? titel + " faldt på gulvet og knustes."
            : (slags === "glid" ? titel + " gled ud af hånden og knustes."
            : (slags === "knald" ? titel + " knækkede ved knaldet." : titel + " knustes i hånden."))));
        return true;
    };

    /* En voldsom reaktion: det koger over og sproejter */
    P.voldsom = function (c) {
        var fo = B.farve(c) || Stof.VAND;
        var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.8 };
        var o = B.aabning(c);
        sproejt(this, o.x, o.y, farve, 16);
        for (var i = 0; i < 8; i++) this.dampe.push({ x: o.x + r(-10, 10), y: o.y - 4, vx: r(-14, 14), vy: r(-40, -20), rad: r(7, 12), liv: 1 });
        this.ryk = 3;
        if (NK.Lyd && NK.Lyd.plask) NK.Lyd.plask();
        this.besked("Det bliver kogende varmt og sprøjter!", "advarsel");
        this.haendt_voldsom = true;
        this.haendelse("voldsom", c);
        this.aendret("voldsom");
    };

    P.opdaterSkaar = function (dt) {
        var S = NK.Scene;
        for (var i = 0; i < this.skaar.length; i++) {
            var s = this.skaar[i];
            if (s.hvile) continue;
            s.vy += 1300 * dt;
            s.x = NK.klamp(s.x + s.vx * dt, 20, S.BREDDE - 20);
            s.y += s.vy * dt;
            s.a += s.va * dt;
            if (s.y > s.gulv) {
                s.y = s.gulv;
                if (Math.abs(s.vy) > 90) { s.vy = -s.vy * 0.3; s.vx *= 0.6; s.va *= 0.5; }
                else {
                    s.vy = 0;
                    s.vx *= Math.max(0, 1 - 8 * dt);
                    s.va *= Math.max(0, 1 - 10 * dt);
                    if (Math.abs(s.vx) < 5 && Math.abs(s.va) < 0.4) s.hvile = true;
                }
            }
        }
    };

    /* ----- Slip: moede eller saet ned ------------------------------------- */

    /* Kan maal tage imod gg, naar gg slippes over det? */
    P.kanModtage = function (gg, maal) {
        if (!gg || !maal || gg === maal || !this.synlig(maal)) return false;
        var k = gg.kan, m = maal.kan;
        /* K7: et glas, der opsamler gas, kan kun to ting: staa paa hovedet
           i et kar (ét glas pr. kar) og holdes ind i en taendt flamme */
        if (k.opsamler) return !!((m.kar && (!maal.gasglas || maal.gasglas === gg)) || (m.flamme && maal.taendt));
        /* K8: buretten fyldes fra en flaske, og et glas stilles paa flisen
           under den. Intet andet tager den imod. */
        if (m.buret) return this.kanTilBuret(gg, maal);
        if (m.holder && !m.pulver) {
            /* Fast stof haeldes fra vejebaaden - og fra morteren (K9) */
            if (k.haelder && (B.volumen(gg) > 0.05 || ((gg.type.navn === "vejebaad" || k.morter) && B.fastIalt(gg) > 0.5))) return true;
            if (k.drypper && B.volumen(gg) > 0.05) return true;
            if (k.sproejter && B.volumen(gg) > 0.05) return true;
            if (k.spatel && gg.last) return true;
            /* F85: glasstaven og termometeret gaar ikke ned i en
               stamflaske, en draabeflaske eller sproejteflasken - det, der
               kommer i dem, kommer i alt det, der siden haeldes af dem */
            if ((k.roerer || k.maaler) && (m.flaske || m.drypper || m.sproejter)) return false;
            if (k.roerer || k.maaler) return B.volumen(maal) > 0.1 || k.maaler;
        }
        /* K9: pistillen knuser det, der ligger i morteren */
        if (k.knuser) return !!(m.morter && B.fastIalt(maal) > 0.5);
        /* K9: skaalen stilles paa filterstativets fod under tragten - ét
           glas ad gangen */
        if (m.filterstativ) return !!(k.holder && !k.fast && !k.flaske && !k.drypper && !k.sproejter && !k.pulver &&
            gg.type.sprite && gg.type.navn !== "reagensglas" && (!this.underFilter(maal) || this.underFilter(maal) === gg));
        if (m.pulver && k.spatel && !gg.last) return true;
        /* K3: en tom spatel tager lidt af igen fra en toer beholder med fast
           stof, der har spatelGram (vejebaaden paa vaegten) */
        if (k.spatel && !gg.last && this.kanTageAf(maal)) return true;
        /* F54: et pulverglas over et glas - en ren spatel goer arbejdet */
        if (k.pulver && m.holder && !m.pulver && !m.affald && !m.vask && Stof.faste(gg.indhold).length && this.kanFaaSpatel(gg)) return true;
        if ((m.affald || m.vask) && k.holder && !B.tom(gg)) return true;
        if (m.hane && k.holder && !k.pulver && !k.flaske && !k.drypper && !k.sproejter && B.volumen(gg) < gg.type.maks - 0.5 &&
            (!this.vedHanen(maal) || maal.glas === gg)) return true;
        if (m.kurv && !k.fast && !k.pulver && !k.flaske && !k.drypper && !k.sproejter && (k.holder || k.spatel || k.roerer || k.maaler)) return true;
        if (m.stoette && gg.type.navn === "reagensglas") return this.ledigtHul(maal) >= 0;
        if (m.bad && gg.type.navn === "reagensglas") return this.ledigPlads(maal) !== null;
        if (m.varmer && k.holder && !k.flaske && !k.drypper && !k.sproejter && !k.pulver && gg.type.navn !== "reagensglas") return true;
        /* Et pulverglas stilles ikke paa en vaegt, der har en vejebaad (eller
           et glas) paa sig: saa er det den, det holdes over for at give en
           spatelspids (K3). Alt andet kan staa ved siden af paa vaegten. */
        if (m.vaegt && k.holder && gg.type.navn !== "reagensglas" &&
            !(k.pulver && this.liste.some(function (x) { return x !== gg && x.paa === maal && x.kan.holder; }))) return true;
        if (m.luge && !k.fast && gg.type.navn !== "reagensglas" && gg.type.sprite) return true;
        if (m.holder && k.dypper && B.volumen(maal) > 0.05) return true;
        if (m.flamme && k.dypper && gg.last) return true;
        /* M5: vaerktoej haenges op, naar der er en ledig klemme - en fuld
           spatel dog ikke, for saa falder spatelspidsen af */
        if (m.ophaeng) return !!(k.roerer || k.maaler || k.dypper || (k.spatel && !gg.last)) && this.ledigKrog(maal) >= 0;
        /* K5: proppen saettes i et aabent glas, og folien pakker det ind -
           eller pakker det ud igen, saa den samme rulle goer begge dele */
        if (m.holder && k.prop && this.aaben(maal) && !this.proppet(maal)) return true;
        if (m.holder && k.folie && this.aaben(maal)) return true;
        /* K10: luppen laegges over et felt, og koekkenrullen toerrer en
           draabe af - eller hele folien, naar den slippes paa lommen */
        if (k.lup) return !!m.draabe;
        if (k.papir && m.draabe) return !B.tom(maal);
        if (k.papir && m.lomme) return this.felterI(maal).some(function (f) { return !B.tom(f); });
        return false;
    };

    P.kanTageAf = function (c) {
        return !!(c && c.kan.holder && !c.kan.pulver && c.spec && c.spec.spatelGram &&
            B.volumen(c) < 0.05 && Stof.faste(c.indhold).length);
    };

    P.ledigtHul = function (st, naerX) {
        var bedst = -1, afst = Infinity;
        for (var i = 0; i < st.glas.length; i++) {
            if (st.glas[i]) continue;
            var d = naerX === undefined ? i : Math.abs(this.hulX(st, i) - naerX);
            if (d < afst) { afst = d; bedst = i; }
        }
        return bedst;
    };

    P.hulX = function (st, i) { return st.p.x - st.anker.x + st.type.huller[i]; };

    /* Genstandens fod: midten af dens underkant paa tegnebordet */
    P.fod = function (gg) {
        var t = gg.type;
        if (t.sprite) return NK.tilVerden(gg.p, gg.anker, t.b / 2, t.h);
        return NK.tilVerden(gg.p, gg.anker, 0, t.laengde || 100);
    };

    /* ----- Slipmaalet ---------------------------------------------------------
       Hvad under det baarne vil tage imod det? Alle, der bestaar kanModtage,
       er kandidater, og de scores efter, hvor taet det, man sigter med, staar
       paa det, man sigter efter: tuden mod aabningen, naar der haeldes; foden
       mod hullet eller pladen, naar noget stilles; ellers musen mod
       genstanden. Den naermeste vinder. Foer var det den oeverst tegnede af
       dem, der overhovedet blev ramt - i praksis den, man sidst havde roert.

       Traefzonerne er som foer (SIGTE), paa nær flaskehalsen: en flaske
       rammes nu inden for SIGTE.hals enheder af halsen i stedet for 6, som
       var et par skaermpixels. Er man tydeligt ved siden af, saettes det
       baarne stadig ned mellem flaskerne.

       Hysterese: det maal, der allerede er valgt (slipMaal), beholdes,
       medmindre et andet er tydeligt bedre, saa den groenne ramme ikke
       flimrer mellem to glas, mens musen bevaeger sig lidt. */
    var SIGTE = {
        hals: 16, halsOp: 40, halsNed: 10,     /* tuden over en flaskehals */
        glasSide: 14, glasOp: 90,              /* tuden over et glas */
        tudNed: 6,                             /* tuden hoejst saa langt under aabningen */
        musNed: 50, musNedAndel: 0.5,          /* musen paa et glas: den oeverste halvdel (F86) */
        vaeske: 12,                            /* vaerktoej rammer ned til lige under overfladen (F85) */
        ophaeng: 16, ophaengNed: 110,          /* musen ved ophaengets skinne og under den (M5) */
        stativ: 12, plade: 30,                 /* foden i stativet, paa pladen */
        holder: 10, andet: 6,                  /* musen paa genstanden */
        hysterese: 10
    };

    /* Afstanden fra det, man sigter med, til det, man sigter efter paa c -
       eller null, hvis c slet ikke er inden for raekkevidde */
    P.sigteScore = function (gg, c, pt, fod, tud, stiller) {
        var m = c.kan;
        /* K7: glasset paa hovedet sigter med sin aabning (foden): ned i
           karrets vand, naermest hullet vinder, eller ind i flammen */
        if (gg.kan.opsamler) {
            var kx = c.p.x - c.anker.x, ky = c.p.y - c.anker.y, ct = c.type;
            if (m.kar) {
                if (fod.x > kx + ct.flade.x0 && fod.x < kx + ct.flade.x1 && fod.y > ky - 70 && fod.y < ky + ct.bund) return Math.abs(fod.x - (kx + ct.hulX)) * 0.5;
                return null;
            }
            if (m.flamme && ct.flammePunkt) {
                var fx = kx + ct.flammePunkt.x, fy = ky + ct.flammePunkt.y;
                if (Math.abs(fod.x - fx) < 45 && fod.y > fy - 110 && fod.y < fy + 25) return Math.abs(fod.x - fx);
                return null;
            }
            return null;
        }
        /* M5: ophaenget afgoeres af musen ved skinnen og i det, der haenger
           under den - naermeste ledige klemme vinder */
        if (m.ophaeng) {
            var ro = this.rekt(c, 0);
            if (pt.x < ro.x - SIGTE.ophaeng || pt.x > ro.x + ro.b + SIGTE.ophaeng || pt.y < ro.y - 30 || pt.y > ro.y + SIGTE.ophaengNed) return null;
            var kr = this.ledigKrog(c, pt.x);
            return kr < 0 ? null : Math.abs(this.krogX(c, kr) - pt.x) + Math.max(0, pt.y - ro.y) * 0.1;
        }
        /* K8: buretten - flaskens tud ved tragten, eller glassets aabning
           under spidsen */
        if (m.buret) return this.buretScore(gg, c, fod, tud);
        var plads = m.stoette || m.varmer || m.vaegt || m.luge || m.filterstativ;
        var rk = this.rekt(c, 0);
        var midt = { x: rk.x + rk.b / 2, y: rk.y + rk.h / 2 };
        /* Det, noget stilles i eller paa, afgoeres af foden */
        if (plads) {
            if (!this.inden(c, fod, m.stoette ? SIGTE.stativ : SIGTE.plade)) return null;
            if (m.stoette) {
                var hul = this.ledigtHul(c, fod.x);
                return hul < 0 ? null : Math.abs(this.hulX(c, hul) - fod.x);
            }
            return Math.abs(fod.x - midt.x) + Math.abs(fod.y - rk.y) * 0.5;
        }
        /* F53: hanen - glassets aabning lige under tuden; kummen - musen i
           soejlen over kummen. Staar glasset under tuden, vinder hanen. */
        if (m.hane) {
            var ht = B.tudVerden(c), ga = B.aabning(gg);
            if (Math.abs(ga.x - ht.x) < 26 && ga.y > ht.y - 16 && ga.y < ht.y + 110) return Math.abs(ga.x - ht.x);
            return null;
        }
        if (m.vask && c.type.kumme) {
            if (pt.x > rk.x - 6 && pt.x < rk.x + rk.b + 6 && pt.y > rk.y - 190 && pt.y < rk.y + rk.h + 12) return Math.abs(pt.x - midt.x) + 30;
            return null;
        }
        /* Braenderen: foden paa trefodens plade, som ligger over spriten */
        if (m.flamme && c.type.plade) {
            var px = c.p.x - c.anker.x, py = c.p.y - c.anker.y + c.type.plade.y;
            if (fod.x > px + c.type.plade.x0 - 24 && fod.x < px + c.type.plade.x1 + 24 && fod.y > py - 60 && fod.y < py + 70) {
                return Math.abs(fod.x - (px + (c.type.plade.x0 + c.type.plade.x1) / 2));
            }
        }
        /* Haeldning: tuden mod aabningen. Der haeldes ovenfra: en tud under
           glassets kant ville haelde ved siden af, saa det sigter ikke.
           Draabeflasken sigter med bunden, som bliver spidsen, naar den
           vender (draabeSigte); den maa gerne gaa lidt ned i glasset, for
           den loeftes op over aabningen, mens den vender. */
        var ob = B.aabning(c);
        if (tud && m.holder) {
            var dx = Math.abs(tud.x - ob.x);
            var bund = gg.kan.drypper ? rk.y + rk.h * 0.6 : ob.y + SIGTE.tudNed;
            if (m.flaske || m.sproejter || m.pulver) {
                if (dx < SIGTE.hals && tud.y > ob.y - SIGTE.halsOp && tud.y < ob.y + SIGTE.halsNed) return dx;
            } else if (tud.x > rk.x - SIGTE.glasSide && tud.x < rk.x + rk.b + SIGTE.glasSide &&
                       tud.y > rk.y - SIGTE.glasOp && tud.y < bund) {
                return dx;
            }
        }
        /* Et pulverglas over et glas (F54) sigter med foden, som en tud
           ovenfra: holdes det over vejebaaden, er det den, der faar en
           spatelspids, ogsaa naar musen er et stykke over den lave baad (K3) */
        if (gg.kan.pulver && m.holder && !m.pulver && fod.y < ob.y + SIGTE.tudNed && fod.y > rk.y - SIGTE.glasOp &&
            fod.x > rk.x - SIGTE.glasSide && fod.x < rk.x + rk.b + SIGTE.glasSide) {
            return Math.abs(fod.x - ob.x);
        }
        /* Ellers musen mod genstanden; paa et glas kun ved aabningen, saa
           det, der stilles paa bordet foran et glas, ikke haelder i det -
           og slet ikke, naar det baarne har foden paa bordpladen (stiller) */
        if (m.holder && stiller) return null;
        if (!this.inden(c, pt, m.holder ? SIGTE.holder : SIGTE.andet)) return null;
        if (m.holder && pt.y > ob.y + this.musNed(gg, c, rk, ob)) return null;
        var maal = m.holder ? ob : midt;
        return Math.abs(pt.x - maal.x) + Math.abs(pt.y - maal.y) * 0.7;
    };

    /* Hvor langt under aabningen musen maa vaere og stadig ramme et glas.
       F86: den oeverste HALVDEL af det, der er tegnet - foer var det fast
       50 enheder, og saa rammer man kun den oeverste fjerdedel af et
       maaleglas paa 220. Et lavt glas beholder de 50, saa intet rammes
       daarligere end foer.
       F85: vaerktoej, der skal NED i vaesken (glasstaven, termometeret,
       pH-meteret, podetraaden), rammer ned til lige under overfladen. Man
       sigter paa vaesken: i sb2.4's vandbad staar vandet 74 enheder under
       randen, og dér var der intet maal, saa staven blev lagt paa bordet.
       Overfladen er den, der sidst blev tegnet (c.niveau); er glasset
       ikke tegnet endnu, regnes med fire femtedele af hoejden. */
    P.musNed = function (gg, c, rk, ob) {
        var ned = Math.max(SIGTE.musNed, SIGTE.musNedAndel * rk.h);
        var k = gg.kan;
        if ((k.roerer || k.maaler || k.dypper) && B.volumen(c) > 0.05) {
            var flade = c.niveau === null || c.niveau === undefined ? rk.y + rk.h * 0.8 : c.niveau;
            ned = Math.max(ned, Math.min(flade + SIGTE.vaeske, rk.y + rk.h) - ob.y);
        }
        return ned;
    };

    /* Alle, der vil tage imod gg, med deres score, naermeste foerst */
    P.sigteKandidater = function (gg, pt) {
        var ud = [];
        var fod = this.fod(gg);
        /* Staar foden lige paa en hylde, er det den, man stiller noget
           paa: saa haeldes der ikke i glassene under hylden */
        var hylde = this.hyldeVed(this.fodOprejst(gg));
        var tud = gg.kan.drypper && gg.type.sprite ? this.draabeSigte(gg)
            : (gg.kan.haelder || gg.kan.drypper || gg.kan.sproejter) ? B.tudVerden(gg) : null;
        /* Staar foden paa bordpladen (et bord med dybde), er det den, man
           stiller det baarne paa: saa haelder musen alene ikke i et glas,
           den er ud for. Tuden sigter stadig, saa en flaske kan haelde i et
           glas, der er kortere end den selv (S31: reagensglassene i sb2.4
           er lavere end flaskerne, saa musen, der holder en flaske i
           toppen, er ved glassets aabning, naar flasken staar foran det). */
        var S = NK.Scene, fo = this.fodOprejst(gg);
        var stiller = !!tud && !!S.DYBDE && fo.y >= S.BORD && fo.y <= S.FORKANT + 4;
        for (var i = 0; i < this.liste.length; i++) {
            var c = this.liste[i];
            if (c === gg || !this.synlig(c) || !this.kanModtage(gg, c)) continue;
            if (hylde && c.kan.holder && this.rekt(c, 0).y > hylde.y - 1) continue;
            var s = this.sigteScore(gg, c, pt, fod, tud, stiller);
            if (s !== null) ud.push({ navn: c.navn, score: s });
        }
        ud.sort(function (a, b) { return a.score - b.score; });
        return ud;
    };

    /* Foden paa det baarne, som det ville staa oprejst i haanden */
    P.fodOprejst = function (gg) {
        var t = gg.type, P0 = this.baerAnker;
        if (!P0 || !t.sprite) return this.fod(gg);
        return { x: P0.x + t.b / 2 - gg.anker.x, y: P0.y + t.h - gg.anker.y };
    };

    /* Hylden, foden er ved at blive stillet paa: lige over hyldens
       overflade (hoejst 20 enheder) og inden for dens bredde */
    P.hyldeVed = function (fod) {
        var ud = null;
        (NK.Scene.HYLDER || []).forEach(function (H) {
            if (fod.x > H.x0 - 10 && fod.x < H.x1 + 10 && fod.y > H.y - 20 && fod.y < H.y + 4) ud = H;
        });
        return ud;
    };

    P.maalVed = function (gg, pt) {
        if (!pt || !gg) return null;
        if (gg.kan.papir) {
            for (var k = 0; k < this.pytter.length; k++) {
                var py = this.pytter[k];
                if (py.vaad > 0.05 && Math.abs(pt.x - py.x) < py.rx + 30 && pt.y > (py.y || NK.Scene.BORD) - 60) return "pyt:" + k;
            }
            /* K10: en draabe paa folien - eller folien selv */
            var fe = this.feltVed(pt);
            if (fe && this.kanModtage(gg, fe)) return fe.navn;
            var lo = this.lommeVed(pt);
            if (lo && this.kanModtage(gg, lo)) return lo.navn;
            return null;
        }
        var kand = this.sigteKandidater(gg, pt);
        if (!kand.length) return null;
        var bedst = kand[0];
        var forrige = this.slipMaal;
        if (forrige && forrige !== bedst.navn) {
            for (var i = 1; i < kand.length; i++) {
                if (kand[i].navn === forrige && kand[i].score <= bedst.score + SIGTE.hysterese) return forrige;
            }
        }
        return bedst.navn;
    };

    P.slip = function (gg, pt) {
        var maal = this.slipMaal || this.maalVed(gg, pt);
        this.slipMaal = null;
        var h = this.haeldning;
        this.haeldning = null;
        if (this.straale && this.straale.haand) this.straale = null;
        if (maal && maal.indexOf("pyt:") === 0) { this.toerOp(gg, +maal.slice(4)); return; }
        var c = maal ? this.g[maal] : null;
        /* Er der allerede haeldt med haanden, gives ingen portion oveni */
        if (c && h && h.harHaeldt && c.kan.holder && (gg.kan.haelder || gg.kan.drypper || gg.kan.sproejter)) {
            gg.svaev = null;
            this.koer.start(this.svaevVed(gg, c, gg.kan.drypper ? { dx: 0, dy: -26, v: Math.PI } : null), "svaev");
            if (gg.kan.drypper) this.besked(flereDraaber(gg));
            this.aendret("haeldt");
            return;
        }
        if (c && this.moede(gg, c, pt)) return;
        this.saetNed(gg, pt);
    };

    /* Genstanden gg bruges paa c. Returnerer true, hvis der skete noget. */
    P.moede = function (gg, c, pt) {
        var k = gg.kan, m = c.kan;
        /* Forsoegets regel for fremgangsmaaden (bord.regel): siger den
           nej, gaar genstanden hjem, og grunden staar paa scenen */
        if (this.regel) {
            var nej = this.regel(gg, c);
            if (nej) {
                this.besked(nej, "advarsel");
                this.koer.start([NK.Koer.hjemTil(gg, 0.6, 30)], "hjem");
                this.haendelse("regel", { gg: gg, til: c, tekst: nej });
                this.aendret("regel");
                return true;
            }
        }
        /* F99: et glas, der bruges paa noget andet end hanen - haeldes i
           et glas, toemmes i vasken - forlader hanens plads. Traekkes det
           vaek, goer frigoer det samme. */
        if (gg.vedHane && c !== gg.vedHane) this.slipHane(gg);
        /* K7: glasset paa hovedet saettes i karret eller holdes i flammen */
        if (k.opsamler) {
            if (m.kar) return this.iKar(gg, c);
            if (m.flamme) return this.antaend(gg, c);
            return false;
        }
        /* K10: luppen laegges over et felt, og koekkenrullen toerrer af */
        if (k.lup && m.draabe) return this.lupPaa(gg, c);
        if (k.papir && (m.draabe || m.lomme)) return this.toerFelt(gg, c);
        /* K5: et lukket glas haelder heller ikke. Proppen og folien skal
           af, foer der kan toemmes - ogsaa i affaldsdunken, for saadan er
           det ved bordet. Stativet, lampen og badet staar udenfor: dér
           STILLES glasset, og saa skal proppen blive siddende. */
        if ((m.holder || m.affald || m.vask || m.kurv) && !m.stoette) {
            if (this.proppet(gg)) return this.lukket(gg, c, "Der sidder en prop i " + gg.titel + ". Tag den af først.");
            if (gg.folie) return this.lukket(gg, c, stor(gg.titel) + " er pakket ind i alufolie. Pak det ud først.");
        }
        /* K5: proppen og folien gaar foer alt andet - de virker PAA
           glasset og ikke i det */
        if (m.holder && k.prop) return this.saetProp(gg, c);
        if (m.holder && k.folie) return this.folieOm(gg, c);
        /* Og saa er et proppet eller indpakket glas lukket: der kommer
           ikke noget i, og der maales ikke i det, foer proppen eller
           folien er af igen. Affaldsdunken og kurven staar foer, saa et
           glas altid kan toemmes og ryddes op. */
        if (m.holder && !m.pulver && (k.haelder || k.drypper || k.sproejter || k.pulver || k.spatel || k.roerer || k.maaler || k.dypper)) {
            if (this.proppet(c)) return this.lukket(gg, c, "Der sidder en prop i " + c.titel + ". Tag den af først.");
            if (c.folie) return this.lukket(gg, c, stor(c.titel) + " er pakket ind i alufolie. Pak det ud først.");
        }
        if (m.affald || m.vask) return this.toemI(gg, c);
        if (m.kurv) return this.iKurv(gg, c);
        if (m.ophaeng) return this.paaKrog(gg, c, this.ledigKrog(c, pt ? pt.x : undefined));
        if (m.hane && k.holder) return this.fyldFraHane(gg, c);
        /* K8: en flaske fylder buretten; et glas stilles under den */
        if (m.buret) return k.flaske ? this.fyldBuret(gg, c) : this.stilUnderBuret(gg, c);
        if (m.stoette && gg.type.navn === "reagensglas") return this.iStativ(gg, c, this.ledigtHul(c, pt ? pt.x : undefined));
        /* Et reagensglas, der slippes over et bad, stilles ned i det. Det
           skal staa foer m.holder, ellers ville glasset haelde sit indhold
           i badet i stedet. */
        if (m.bad && gg.type.navn === "reagensglas") return this.iBad(gg, c, pt ? pt.x : undefined);
        if (m.flamme && k.dypper) return this.flammeproeve(gg, c);
        if ((m.varmer || m.vaegt) && k.holder) return this.paaPlade(gg, c, pt ? pt.x : undefined);
        /* K9: skaalen under tragten, og pistillen i morteren */
        if (m.filterstativ && k.holder) return this.stilUnderTragt(gg, c);
        if (k.knuser && m.morter) return this.stoed(gg, c);
        if (m.luge && !k.fast && gg.type.sprite) return this.paaPlade(gg, c, pt ? pt.x : undefined);
        if (m.pulver && k.spatel) return this.fyldSpatel(gg, c);
        if (k.spatel && !gg.last && this.kanTageAf(c)) return this.fyldSpatel(gg, c);
        if (k.pulver && m.holder && !m.pulver) return this.autoSpatel(gg, c);
        /* M28: et glas med sit rumfang skrevet paa (maaleglasset) fyldes
           kun med »Fyld op til«: et slip holder kilden klar over det, uden
           at der kommer noget i */
        if (m.holder && this.aflaesesBevidst(c) && this.kanFyldeOp(gg, c)) return this.holdKlar(gg, c);
        if (m.holder) {
            if (k.dypper) return this.dyp(gg, c);
            if (k.spatel && gg.last) return this.toemSpatel(gg, c);
            if (k.drypper) return this.draabe(gg, c);
            if (k.sproejter) return this.sproejt(gg, c);
            if (k.haelder) return this.haeld(gg, c, this.portion(gg, c));
            if (k.roerer) return this.roer(gg, c);
            if (k.maaler) return this.maal(gg, c);
        }
        return false;
    };

    P.brug = P.moede;

    /* Genstanden saettes ned der, hvor den blev sluppet. Slippes den
       foran bordkanten, falder den paa gulvet. */
    P.saetNed = function (gg, pt) {
        var S = NK.Scene, t = gg.type;
        /* Genstanden lander der, hvor den er, ikke der, hvor musen er: den
           kan vaere grebet i kanten */
        var fod = this.fod(gg);
        if (pt && pt.y > S.FORKANT + 30) return this.tab(gg);
        var x = NK.klamp(t.sprite ? fod.x : gg.p.x, 40, S.BREDDE - 40);
        var linje = this.bordLinje(fod.y);
        /* Paa en hylde, hvis foden er lige over den */
        var hylde = null;
        (S.HYLDER || []).forEach(function (H) {
            if (fod.x > H.x0 - 10 && fod.x < H.x1 + 10 && fod.y > H.y - 60 && fod.y < H.y + 40) hylde = H;
        });
        if (hylde && t.sprite && t.navn !== "reagensglas") {
            gg.p = staar(t, NK.klamp(x, hylde.x0 + t.b / 2, hylde.x1 - t.b / 2), hylde.y);
            gg.hjem = kopi(gg.p);
            this.tilFront(gg);
            this.haendelse("satNed", gg);
            return true;
        }
        if (t.navn === "reagensglas") {
            var fod = this.fod(gg);
            for (var i = 0; i < this.liste.length; i++) {
                var st = this.liste[i];
                if (!st.kan.stoette || !this.synlig(st)) continue;
                var hul = this.ledigtHul(st, fod.x);
                var hulFod = st.p.y - st.anker.y + st.type.hulY + t.h - t.anker.y;
                if (hul >= 0 && Math.abs(this.hulX(st, hul) - fod.x) < 26 && Math.abs(fod.y - hulFod) < 70) return this.iStativ(gg, st, hul);
            }
            this.vaelt(gg, x, linje);
            return true;
        }
        if (t.sprite) gg.p = staar(t, x, linje);
        else gg.p = { x: x, y: linje - 3, v: -Math.PI / 2 };
        gg.hjem = kopi(gg.p);
        this.tilFront(gg);
        this.ordnDybde();
        this.haendelse("satNed", gg);
        return true;
    };

    /* Den linje paa bordpladen, noget stilles paa, naar foden er i y:
       bagkanten, forkanten eller et sted imellem */
    P.bordLinje = function (y) {
        var S = NK.Scene;
        return NK.klamp(y, S.BORD, S.FORKANT);
    };

    /* Hvor noget roerer bordet: underkanten af det, der staar frit */
    P.dybdeAf = function (gg) {
        var S = NK.Scene;
        /* F99: et glas paa hanens plads staar i kummen og tegnes lige
           efter den, saa det, der er nede i kummen, kan skjules */
        var iKm = this.kummeOm(gg);
        if (iKm) return this.dybdeAf(iKm) + 0.5;
        /* K7: et glas i karret tegnes lige FOER det, saa vandet i karret
           farver den del af glasset, der er under vand */
        if (gg.iKar) return this.dybdeAf(gg.iKar) - 0.5;
        /* K10: det, der ligger fladt paa bordet set ovenfra, ligger under
           alt andet: plastlommen foerst, saa draaberne i den og saa
           luppen, naar den ligger over en af dem */
        if (gg.kan.lomme) return S.BORD - 1;
        if (gg.iLomme) return this.dybdeAf(gg.iLomme) + 0.5;
        if (gg.kan.lup && gg.over) return this.dybdeAf(gg.over) + 0.6;
        if (!S.DYBDE || gg.sted || gg.paa || gg.i || gg.paaKrog || gg.skjult) return S.BORD;
        var bund = gg.type.sprite ? gg.p.y - gg.anker.y + gg.type.h : gg.p.y + 3;
        return bund > S.BORD + 1 && bund <= S.FORKANT + 1 ? bund : S.BORD;
    };

    /* Tegne- og traefraekkefoelgen i dybden: alt ved bagkanten beholder sin
       indbyrdes orden (det sidst roerte oeverst), og det, der staar
       laengere fremme, kommer efter, det forreste sidst. Uden dybde goer
       den ingenting. */
    P.ordnDybde = function () {
        if (!NK.Scene.DYBDE) return;
        var mig = this;
        var noegle = this.liste.map(function (gg, i) { return { gg: gg, i: i, d: mig.dybdeAf(gg) }; });
        noegle.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
        this.liste = noegle.map(function (n) { return n.gg; });
    };

    P.tilFront = function (gg) {
        var i = this.liste.indexOf(gg);
        if (i >= 0) { this.liste.splice(i, 1); this.liste.push(gg); }
    };

    /* Et reagensglas, der saettes paa bordet, vaelter */
    P.vaelt = function (gg, x, linje) {
        var S = NK.Scene;
        if (linje === undefined) linje = S.BORD;
        var mod = x > S.BREDDE / 2 ? -1 : 1;
        gg.p = { x: x, y: linje - 9, v: mod * Math.PI / 2 };
        gg.hjem = kopi(gg.p);
        this.tilFront(gg);
        this.ordnDybde();
        if (!B.tom(gg)) {
            var fo = B.farve(gg) || Stof.VAND;
            var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.85 };
            var a = B.aabning(gg);
            sproejt(this, a.x, a.y, farve, 14, linje);
            this.nyPyt(a.x, 40, farve, linje, B.samlet(gg));
            gg.spildtMaerker = Stof.faremaerker(B.samlet(gg));
            gg.spildtFarer = Stof.farer(B.samlet(gg));
            B.toem(gg);
            this.uheld("vaeltet", gg, gg.titel + " væltede, og indholdet løb ud.");
            return;
        }
        this.besked(gg.titel + " væltede. Sæt det i stativet.", "advarsel");
        this.haendelse("vaeltet", gg);
    };

    /* ----- Pladser: stativ og varmeplade ------------------------------------- */

    /* Et glas, der er for kort til at naa bunden af det, det staar i
       (stativets eller badets bundY), synker ned, til indersidens bund
       staar dér. y er ankerets hoejde, som stedet ellers ville give; et
       glas i fuld stoerrelse naar bunden og beholder det. */
    function synkTil(gg, sted, y) {
        var t = gg.type;
        if (typeof sted.type.bundY !== "number" || !t.indre) return y;
        var ib = -Infinity;
        t.indre.forEach(function (q) { ib = Math.max(ib, q.y); });
        return Math.max(y, sted.p.y - sted.anker.y + sted.type.bundY - (ib - gg.anker.y));
    }
    P.iStativ = function (gg, st, hul, stille) {
        if (!st || hul < 0 || hul === undefined || st.glas[hul]) return false;
        this.frigoer(gg);
        st.glas[hul] = gg;
        gg.sted = { stativ: st, hul: hul };
        var til = { x: this.hulX(st, hul), y: st.p.y - st.anker.y + st.type.hulY, v: 0 };
        /* Et glas, der er for kort til at naa stativets bund fra hullet,
           synker ned, til indersidens bund staar paa bunden (bundY). Et
           glas i fuld stoerrelse naar bunden og staar, som det altid har. */
        til.y = synkTil(gg, st, til.y);
        gg.hjem = kopi(til);
        if (stille) gg.p = kopi(til);
        else this.koer.start([{ flyt: gg, til: til, tid: 0.35, loeft: 0 }], "hjem");
        /* Glasset tegnes lige efter stativet */
        var i = this.liste.indexOf(gg), j = this.liste.indexOf(st);
        if (i >= 0 && j >= 0 && i < j) { this.liste.splice(i, 1); this.liste.splice(this.liste.indexOf(st) + 1, 0, gg); }
        this.haendelse("stativ", gg);
        return true;
    };

    /* ----- Ophaenget (M5) -----------------------------------------------
       Vaerktoejets hjem: klemmer paa en skinne paa vaeggen, som stativets
       huller. Et vaerktoej i en klemme haenger lodret fra den - spatlen
       med skaftet op og skeen nedad - og gaar hjem dertil ved Start
       forfra. Det tages ned ved at traekke det, og det haenges op igen ved
       at slippe det ved en ledig klemme. */
    P.krogX = function (o, i) { return o.p.x - o.anker.x + o.type.kroge[i]; };

    P.ledigKrog = function (o, naerX) {
        if (!o || !o.haenger) return -1;
        var bedst = -1, afst = Infinity;
        for (var i = 0; i < o.haenger.length; i++) {
            if (o.haenger[i]) continue;
            var d = naerX === undefined ? i : Math.abs(this.krogX(o, i) - naerX);
            if (d < afst) { afst = d; bedst = i; }
        }
        return bedst;
    };

    /* Vaerktoejets positur i klemme i: toppen i klemmen. En stav peger
       lige ned (v = 0 - som i et glas); spatlen vendes med skaftet op, saa
       enden af skaftet sidder i klemmen og skeen haenger nederst. */
    P.krogPositur = function (gg, o, i) {
        var x = this.krogX(o, i), y = o.p.y - o.anker.y + o.type.krogY;
        var t = gg.type;
        if (!t.sprite) return { x: x, y: y - 4, v: 0 };
        var p = { x: x, y: y, v: -Math.PI / 2 };
        var top = NK.tilVerden(p, gg.anker, t.b - 4, t.h / 2);
        return { x: x + (x - top.x), y: y + (y - top.y), v: -Math.PI / 2 };
    };

    P.paaKrog = function (gg, o, i, stille) {
        if (!o || !o.haenger || i === undefined || i < 0 || i >= o.haenger.length || o.haenger[i]) return false;
        this.frigoer(gg);
        o.haenger[i] = gg;
        gg.paaKrog = { ophaeng: o, krog: i };
        gg.svaev = null;
        var til = this.krogPositur(gg, o, i);
        gg.hjem = kopi(til);
        if (stille) gg.p = kopi(til);
        else this.koer.start([{ flyt: gg, til: til, tid: 0.4, loeft: 10 }], "hjem");
        /* Vaerktoejet tegnes efter ophaenget */
        var a = this.liste.indexOf(gg), b = this.liste.indexOf(o);
        if (a >= 0 && b >= 0 && a < b) { this.liste.splice(a, 1); this.liste.splice(this.liste.indexOf(o) + 1, 0, gg); }
        if (!stille) {
            this.haendelse("ophaeng", gg);
            this.aendret("ophaeng");
        }
        return true;
    };

    P.paaPlade = function (gg, plade, x, stille) {
        if (!plade) return false;
        var t = plade.type, p0 = plade.p.x - plade.anker.x, top = plade.p.y - plade.anker.y + t.plade.y;
        var cx = NK.klamp(x === undefined ? p0 + t.b / 2 : x, p0 + t.plade.x0 + gg.type.b / 2, p0 + t.plade.x1 - gg.type.b / 2);
        this.frigoer(gg);
        gg.paa = plade;
        var til = staar(gg.type, cx, top);
        gg.hjem = kopi(til);
        gg.hjemPaa = { plade: plade, p: kopi(til) };
        if (stille) gg.p = kopi(til);
        else this.koer.start([{ flyt: gg, til: til, tid: 0.35, loeft: 10 }], "hjem");
        this.tilFront(gg);
        this.haendelse("plade", gg);
        return true;
    };

    /* ----- Badet -------------------------------------------------------------
       Et bad (udstyr "bad") er et stort baegerglas, der staar fast, og som
       man saetter reagensglas ned i. Glasset i badet tager badets
       temperatur, saa et bad paa en taendt varmeplade er et vandbad, og et
       bad med holdT i opstillingen er et isbad. Der er plads til de glas,
       der kan staa ved siden af hinanden paa badets plade.

       Badet er det samme moenster som stativet og varmepladen: pladsen
       afgoeres af geometrien, ikke af en liste over, hvad der maa staa i
       hvad. Derfor kan ethvert forsoeg stille et bad op uden ny kode. */
    P.badPladser = function (bad) {
        var t = bad.type, b = 34 * (bad.skala || 1);
        var n = Math.max(1, Math.floor((t.plade.x1 - t.plade.x0) / b));
        var p0 = bad.p.x - bad.anker.x, ud = [];
        for (var i = 0; i < n; i++) ud.push(p0 + t.plade.x0 + b * (i + 0.5));
        return ud;
    };

    P.iBadet = function (bad) {
        return this.liste.filter(function (x) { return x.paa === bad; });
    };

    /* Den ledige plads naermest x, eller null hvis badet er fuldt */
    P.ledigPlads = function (bad, naerX) {
        var pladser = this.badPladser(bad);
        var optaget = this.iBadet(bad).map(function (x) { return x.p.x; });
        var bedst = null, afst = Infinity;
        pladser.forEach(function (x, i) {
            if (optaget.some(function (o) { return Math.abs(o - x) < 8; })) return;
            var d = naerX === undefined ? i : Math.abs(x - naerX);
            if (d < afst) { afst = d; bedst = x; }
        });
        return bedst;
    };

    P.iBad = function (gg, bad, x, stille) {
        if (!bad) return false;
        var cx = this.ledigPlads(bad, x);
        if (cx === null) { this.besked("Der er ikke plads til flere glas i " + bad.titel + "."); return false; }
        this.frigoer(gg);
        gg.paa = bad;
        /* Glasset staar nede i vaesken: aabningen bliver over badets kant.
           Et kortere glas synker ned, til bunden staar, hvor et fuldt glas'
           bund staar (bundY), ellers kommer indholdet ikke ned i vandet */
        var til = { x: cx, y: bad.p.y - bad.anker.y + bad.type.plade.y - 62 * (gg.skala || 1), v: 0 };
        til.y = synkTil(gg, bad, til.y);
        gg.hjem = kopi(til);
        gg.hjemPaa = { plade: bad, p: kopi(til) };
        if (stille) gg.p = kopi(til);
        else this.koer.start([{ flyt: gg, til: til, tid: 0.35, loeft: 14 }], "hjem");
        this.tilFront(gg);
        this.haendelse("bad", gg);
        this.aendret("bad");
        return true;
    };

    /* En portion: flaskens standardportion, dog hoejst en femtedel af det
       glas, der haeldes i. 0 = alt (fx fra et reagensglas i et baegerglas).
       Et glas kan selv sige, hvor meget det tager i én haeldning:
       modtager paa dets post i opstillingen (mL). Det bruges, naar
       femtedelen ikke passer til forsoeget - i sb2.4 er reagensglassene
       tegnet mindre, men rummer stadig 30 mL (skala er et rent tegnemaal),
       og der skal 4 mL i pr. tryk, ikke 6. */
    P.portion = function (gg, c) {
        /* K3: kilden kan selv sige, hvor meget den giver (haeldMl paa
           posten): maaleglasset i sc2.7 haeldes ud i én haeldning */
        var p = gg.spec && gg.spec.haeldMl !== undefined ? gg.spec.haeldMl : (gg.type.haeldMl || 0);
        var m = c && c.spec && c.spec.modtager;
        var kap = m > 0 ? m : (c && c.type.maks ? c.type.maks / 5 : 0);
        if (!kap) return p;
        return p ? Math.min(p, kap) : kap;
    };

    /* F29: fyld glasset c op til maalMl med sproejteflasken gg i én
       sproejtning - aldrig over glassets rumfang og aldrig mere, end
       flasken har. Returnerer de mL, der gives (0, hvis glasset allerede
       staar der). */
    /* F42: kan gg fylde c op til et rumfang? Kilden haelder vaeske
       (sproejteflasken, en flaske, kolben, et glas), og maalet er
       glasudstyr, man maaler rumfang i (fyldOp paa typen) */
    P.kanFyldeOp = function (gg, c) {
        /* Et glas paa hanens plads fyldes af hanen (F53). F99: ethvert
           glas, der kan staa der - ogsaa et reagensglas, for »Fyld op til«
           er nu den eneste vej til vand */
        if (gg && c && c.kan.hane) {
            var kg = gg.kan;
            return !!(kg.holder && !kg.pulver && !kg.flaske && !kg.drypper && !kg.sproejter);
        }
        if (!gg || !c || gg === c || !c.kan.holder || !c.type.fyldOp) return false;
        if (B.volumen(gg) < 0.05) return false;
        return !!(gg.kan.sproejter || (gg.kan.haelder && gg.type.navn !== "vejebaad"));
    };

    /* M25, M28: et glas med sit rumfang skrevet paa (streger.nominel -
       maaleglassets »100 mL«) er et glas, man aflaeser med vilje. Feltet
       giver det intet forslag, og der kommer kun noget i det gennem feltet */
    P.aflaesesBevidst = function (c) {
        return !!(c && c.type.streger && c.type.streger.nominel);
    };

    /* M28: kilden holdes klar over glasset, som efter en haeldning, men
       der kommer intet i: feltet »Fyld op til« staar ved den, tomt */
    P.holdKlar = function (gg, c) {
        if (this.aaben(c)) this.vaelg(c.navn);
        var pose = gg.kan.sproejter ? { dx: -12, dy: -44, v: 0.55 } : null;
        this.koer.start(this.svaevVed(gg, c, pose), "svaev");
        this.besked("Skriv, hvor mange mL der skal være i " + c.titel + ", og tryk Fyld.");
        this.haendelse("klar", { fra: gg, til: c });
        return true;
    };

    /* Det, feltet »Fyld op til« gaelder for gg lige nu - eller null:
       { kilde, maal, glas, portion, x, y }. kilde og maal er det, der gives
       til fyldOpTil; glas er det, der fyldes op; portion er det, pilen
       ville have givet (til forslaget i feltet, F61); x og y er, hvor feltet
       staar. To tilfaelde: kilden svaever over et glas (F42), eller glasset
       staar paa hanens plads (F99). */
    P.fyldOpFor = function (gg) {
        if (!gg || !this.synlig(gg)) return null;
        var r;
        if (gg.vedHane && this.vedHanen(gg.vedHane) === gg && this.kanFyldeOp(gg, gg.vedHane)) {
            /* Feltet staar i kummens hoejde paa den side af glasset, hvor
               der er mest bord - over glasset ville det daekke skalaen og
               tuden, og til hoejre for et glas i bordets hoejre ende er der
               ikke plads (venstre: feltets hoejre kant ved x) */
            var hane = gg.vedHane, km = gg.iKumme || this.kummeVed(hane);
            r = this.rekt(gg, 0);
            var hr = this.rekt(hane, 0), venstre = r.x + r.b / 2 > NK.Scene.BREDDE / 2;
            return { kilde: gg, maal: hane, glas: gg,
                     portion: Math.max(0, Math.min(this.portion(hane, gg), gg.type.maks - 0.1 - B.volumen(gg))),
                     x: venstre ? r.x - 33 : hr.x + hr.b - 17, y: km ? km.p.y : hr.y + hr.h - 20, venstre: venstre };
        }
        if (this.kanFyldeGram(gg, gg.svaev && gg.svaev.maal)) {
            r = this.rekt(gg, 0);
            return { kilde: gg, maal: gg.svaev.maal, glas: gg.svaev.maal, gram: true, portion: 0, x: r.x + r.b + 22, y: r.y + r.h * 0.5 };
        }
        if (!gg.svaev || !gg.svaev.maal || !this.kanFyldeOp(gg, gg.svaev.maal)) return null;
        r = this.rekt(gg, 0);
        return { kilde: gg, maal: gg.svaev.maal, glas: gg.svaev.maal,
                 portion: this.pilMl(gg), x: r.x + r.b + 22, y: r.y + r.h * 0.5 };
    };

    /* Det, feltet gaelder lige nu: det, der svaever, ellers glasset ved
       hanen. Siden spoerger her, saa feltet ogsaa staar der, naar der
       ingen pil er (M28, F99). */
    P.fyldOpNu = function () {
        if (this.baerer) return null;
        var sv = this.svaevende();
        if (sv && this.koer.flytter(sv)) return null;
        return this.fyldOpFor(sv) || this.fyldOpFor(this.vedHanen());
    };

    /* »Fyld op til [ ] g«: et pulverglas over en vejebaad paa en vaegt, naar
       baadens post har fyldGram: true (26. dec. 2026). fyldGram: { maks: 10 }
       flytter graensen for, hvad der kan skrives (5 g). */
    P.kanFyldeGram = function (gg, c) {
        return !!(gg && c && gg.kan.pulver && c.spec && c.spec.fyldGram && c.paa && c.paa.kan.vaegt && Stof.faste(gg.indhold).length);
    };
    var GRAM_MAKS = 5;
    /* Spatlen giver det, der mangler, i nogle faa hurtige spatelfulde. Det
       rammer ikke helt: baaden ender inden for ca. 2 % af det, der blev
       skrevet, saa vaegten stadig skal aflaeses. Giver de g, der kom i. */
    P.fyldGram = function (jar, c, gram) {
        var mig = this, f = Stof.faste(jar.indhold)[0], sp = jar.svaev && jar.svaev.spatel, M = f && f.stof.M;
        if (!M) return 0;
        var maks = c.spec.fyldGram.maks || GRAM_MAKS, dec = c.paa.spec.decimaler || 3;
        if (gram > maks) { this.besked("Skriv massen i gram, fx " + (0.75 * maks / 5).toFixed(dec).replace(".", ",") + ".", "advarsel"); return 0; }
        var har = Stof.gram(c.indhold, f.navn), mangler = gram - har;
        if (mangler < 0.002) { this.besked(stor(c.titel) + " har allerede " + har.toFixed(dec).replace(".", ",") + " g."); return 0; }
        mangler = Math.min(mangler + r(-0.02, 0.02) * Math.min(mangler, 0.2), f.umol * M / 1e6);
        if (sp && (this.liste.indexOf(sp) < 0 || sp.last || this.baerer === sp)) sp = null;
        var ny = !sp;
        if (!sp) sp = this.hentRenSpatel();
        if (!sp) return 0;
        sp.autoFor = jar;
        jar.svaev.spatel = sp;
        if (this.aaben(c)) this.vaelg(c.navn);
        var antal = Math.max(1, Math.min(4, Math.ceil(mangler / 0.06))), del = mangler / antal * 1e6 / M, trin = [];
        function tur() {
            var ur = 0;
            trin.push({ flyt: sp, til: function () { return B.overAabning(sp, jar, 6, 6, 0.55); }, tid: 0.16, loeft: 8 },
                { kald: function () {
                    mig.tjekForurening(sp, jar, f.navn);
                    Stof.tilsaet(jar.indhold, f.navn, -del);
                    sp.fraPulver = jar;
                    sp.last = { navn: f.navn, umol: del, farve: f.stof.farve || { r: 230, g: 230, b: 230 } };
                } },
                { flyt: sp, til: function () { return B.overAabning(sp, c, 0, -12, -0.5); }, tid: 0.2, loeft: 14 },
                { tid: 0.16, hver: function (t) {
                    if (t < ur) return;
                    ur = t + 0.2;
                    var m = NK.tilVerden(sp.p, sp.anker, sp.type.ske.x, sp.type.ske.y);
                    mig.draaber.push({ x: m.x + r(-3, 3), y: m.y, vx: r(-8, 8), vy: r(20, 60), rad: 1.5, liv: 1, farve: f.stof.farve || { r: 230, g: 230, b: 230 }, korn: true, c: c });
                } },
                { kald: function () { sp.last = null; B.tilsaetFast(c, f.navn, del); mig.aendret("fast"); } });
        }
        if (ny) trin.push({ flyt: sp, til: function () { return B.overAabning(sp, jar, 6, -26, 0.55); }, tid: 0.4, loeft: 40 });
        for (var i = 0; i < antal; i++) tur();
        this.koer.start(trin.concat([
            { flyt: sp, til: function () { return B.overAabning(sp, jar, 8, 4, 0.6); }, tid: 0.25, loeft: 14 },
            { kald: function () { mig.haendelse("fast", { til: c, stof: f.navn, g: mangler }); mig.aendret("svaev"); } }
        ]), "spatel");
        return mangler;
    };

    P.fyldOpTil = function (gg, c, maalMl) {
        if (this.kanFyldeGram(gg, c)) return this.koer.optaget() ? 0 : this.fyldGram(gg, c, maalMl);
        if (!this.kanFyldeOp(gg, c) || this.koer.optaget()) return 0;
        if (c.kan.hane) {
            var mangl = Math.min(maalMl, gg.type.maks - 0.1) - B.volumen(gg);
            if (!(mangl > 0.05)) { this.besked(stor(gg.titel) + " har allerede " + Math.round(B.volumen(gg)) + " mL."); return 0; }
            return this.fyldFraHane(gg, c, mangl) ? mangl : 0;
        }
        /* Lige under kanten: fylder man til randen, loeber det over */
        var mangler = Math.min(maalMl, c.type.maks - 0.1) - B.volumen(c);
        if (!(mangler > 0.05)) {
            this.besked(c.titel + " har allerede " + Math.round(B.volumen(c)) + " mL.");
            return 0;
        }
        var mL = Math.min(mangler, B.volumen(gg));
        if (gg.kan.sproejter) return this.sproejt(gg, c, mL) ? mL : 0;
        return this.haeld(gg, c, mL) ? mL : 0;
    };

    /* Det, der svaever over noget lige nu (noget skjult svaever ikke) */
    P.svaevende = function () {
        for (var i = 0; i < this.liste.length; i++) if (this.liste[i].svaev && this.synlig(this.liste[i])) return this.liste[i];
        return null;
    };

    /* F35: det, der svaever over noget, stilles ned paa det naermeste
       ledige sted paa bordpladen: naar man tager fat i noget andet, og naar
       bordet skifter del. straks: uden en bue (bordet skifter). Er der
       ikke plads nogen steder, gaar det hjem. */
    var LUFT = 12;                         /* afstand til andet udstyr */
    P.stilSvaevendeNed = function (straks) {
        var sv = null;
        for (var i = 0; i < this.liste.length; i++) if (this.liste[i].svaev) sv = this.liste[i];
        if (!sv) return null;
        var autoSp = sv.svaev && sv.svaev.spatel;
        sv.svaev = null;
        this.koer.slipFri(sv);
        /* F54: pulverglasset gaar hjem paa hylden, og den automatiske
           spatel ryger i kurven */
        if (sv.kan.pulver) {
            var trinP = this.slipAutoSpatel(autoSp, !!straks);
            if (straks) sv.p = kopi(sv.hjem);
            else this.koer.start(trinP.concat([NK.Koer.hjemTil(sv, 0.6, 30)]), "hjem");
            this.haendelse("satNed", sv);
            this.aendret("svaev");
            return sv;
        }
        /* Et reagensglas kan ikke staa paa bordet:
           det gaar tilbage i stativet, helst i sit eget hul */
        if (sv.type.navn === "reagensglas") {
            var st = sv.spec && sv.spec.stativ ? this.g[sv.spec.stativ] : this.foersteMed("stoette");
            if (st) {
                var hul = sv.spec && sv.spec.hul !== undefined && !st.glas[sv.spec.hul] ? sv.spec.hul : this.ledigtHul(st, sv.p.x);
                if (hul >= 0 && this.iStativ(sv, st, hul, !!straks)) { this.aendret("svaev"); return sv; }
            }
        }
        var til = this.ledigtSted(sv, sv.p.x) || sv.hjem;
        sv.hjem = kopi(til);
        if (straks) sv.p = kopi(til);
        else this.koer.start([{ flyt: sv, til: til, tid: 0.4, loeft: 8 }], "hjem");
        this.tilFront(sv);
        this.ordnDybde();
        this.haendelse("satNed", sv);
        this.aendret("svaev");
        return sv;
    };

    /* Det naermeste sted paa bordpladen, set fra x, hvor gg kan staa uden
       at dens omrids kommer inden for LUFT af andet synligt udstyr. Paa et
       bord med dybde stilles den et stykke fremme paa pladen. null, hvis
       der ikke er plads. */
    P.ledigtSted = function (gg, x0) {
        var S = NK.Scene, t = gg.type, mig = this;
        var linje = S.DYBDE ? S.BORD + Math.round(S.DYBDE * 0.6) : S.BORD;
        var gammel = gg.p, fundet = null;
        for (var k = 0; k <= 400 && !fundet; k++) {
            var x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 4;
            if (x < 40 || x > S.BREDDE - 40) continue;
            gg.p = t.sprite ? staar(t, x, linje) : { x: x, y: linje - 3, v: -Math.PI / 2 };
            var r = this.rekt(gg, LUFT);
            if (r.x < 4 || r.x + r.b > S.BREDDE - 4) continue;
            var fri = this.liste.every(function (o) {
                if (o === gg || !mig.synlig(o)) return true;
                var q = mig.rekt(o, 0);
                return r.x + r.b <= q.x || q.x + q.b <= r.x || r.y + r.h <= q.y || q.y + q.h <= r.y;
            });
            if (fri) fundet = kopi(gg.p);
        }
        gg.p = gammel;
        return fundet;
    };

    /* Den gule ring med pilen ved siden af det, der svaever: et klik paa
       den gentager handlingen, og den siger hvilken, naar musen er over
       den. Et klik paa selve flasken goer det ikke (klik). hvad giver
       navnet "svaevring". */
    P.svaevRing = function () {
        var sv = this.svaevende();
        if (!sv || this.koer.flytter(sv) || !this.kanGentage(sv)) return null;
        var r = this.rekt(sv, 0);
        return { x: r.x + r.b + 22, y: r.y + r.h * 0.5, r: 15, navn: sv.navn, tekst: this.pilenGiver(sv).navn };
    };

    /* Kan det, der svaever, gentage? En fuld spatel over pulverglasset kan
       ikke tage mere, og en tom spatel over et glas kan kun, hvis den har
       et pulverglas at hente i. */
    P.kanGentage = function (sv) {
        /* M28: pilen gav en portion uden om feltet »Fyld op til« - ved et
           glas, man aflaeser bevidst, er den derfor vaek. Et reagensglas
           faar stadig sin draabe, og en spatel sin spatelspids. */
        var m = sv.svaev && sv.svaev.maal;
        if (m && m.kan.holder && this.aflaesesBevidst(m) && this.kanFyldeOp(sv, m)) return false;
        if (!sv.kan.spatel) return true;
        if (sv.svaev && sv.svaev.maal && sv.svaev.maal.kan.pulver) return false;
        return !sv.last && !!this.pulverAtHente(sv);
    };

    /* F62: hvor mange mL et klik paa pilen giver: en portion fra flasken
       eller kolben eller en sjat fra sproejteflasken. null, hvis pilen ikke
       giver en maengde vaeske (draabe, spatel, glasstav ...). Hanen har
       ingen pil laengere (F99); dens portion staar i fyldOpFor. */
    P.pilMl = function (sv) {
        if (!sv || !sv.svaev || !sv.svaev.maal) return null;
        var m = sv.svaev.maal, k = sv.kan;
        if (k.sproejter) return Math.min(SPROEJT, B.volumen(sv));
        if (k.haelder && !k.drypper && !k.spatel && m.kan.holder) {
            var p = this.portion(sv, m);
            return p > 0 ? Math.min(p, B.volumen(sv)) : B.volumen(sv);
        }
        return null;
    };

    /* Hvad pilen giver: navn ved pilen og »for ...« i beskeden. Giver den
       en maengde vaeske, siger den hvor meget (F62: »5 mL mere«). */
    P.pilenGiver = function (gg) {
        var k = gg.kan, mL = this.pilMl(gg);
        if (mL > 0.05) {
            var n = mlTekst(mL) + " mL mere";
            return { navn: stor(n), besked: "for " + n };
        }
        if (k.drypper) return { navn: "En dråbe mere", besked: "for en dråbe mere" };
        if (k.sproejter) return { navn: "En sjat mere", besked: "for en sjat mere" };
        if (k.spatel || k.pulver) return { navn: "En spatelspids mere", besked: "for en spatelspids mere" };
        if (k.roerer) return { navn: "Rør igen", besked: "for at røre igen" };
        if (k.knuser) return { navn: "Knus igen", besked: "for at knuse igen" };
        if (k.dypper) return { navn: "Dyp igen", besked: "for at dyppe igen" };
        return { navn: "Hæld mere", besked: "for at hælde mere" };
    };

    /* Koreografitrin: gg lander svaevende over c og bliver der, til det
       traekkes vaek. pose: { dx, dy, v } i forhold til aabningen; uden pose
       bliver gg i haeldepositur med tuden over aabningen, saa det er
       tydeligt, at der haeldes. */
    P.svaevVed = function (gg, c, pose) {
        var mig = this;
        function positur() {
            if (pose) return B.overAabning(gg, c, pose.dx, pose.dy, pose.v);
            return B.haeldPositur(gg, c);
        }
        return [
            { flyt: gg, til: positur, tid: 0.45, loeft: 12 },
            { kald: function () { gg.svaev = { maal: c, ur: Infinity }; mig.tilFront(gg); mig.aendret("svaev"); } }
        ];
    };

    /* ----- Beskeder, valg, markering ------------------------------------------ */
    P.besked = function (tekst, slags) {
        if (this.vedBesked) this.vedBesked(tekst, slags || "info");
    };

    P.aendret = function (grund) {
        if (this.vedAendring) this.vedAendring(grund);
    };

    P.haendelse = function (type, data) {
        this.visTilsat(type, data);
        if (this.vedHaendelse) this.vedHaendelse(type, data);
        if (this.laererHaendelse) this.laererHaendelse(type, data);
    };

    /* F56: uheldet med én kort linje til listen under Noter */
    function uheldKort(slags, gg, tekst) {
        var t = stor(gg.titel);
        if (slags === "vaeltet") return t + " væltede, og indholdet løb ud";
        if (slags === "overloeb") return t + " løb over";
        if (slags === "rystet") return t + " blev rystet så voldsomt, at det skvulpede ud";
        /* K5: proppen sprang af, og dampene fra et slukket stinkskab */
        if (slags === "prop") return "Proppen sprang af " + gg.titel + ", og indholdet sprøjtede ud";
        if (slags === "dampe") return "Stinkskabet var slukket, og dampene fra " + gg.titel + " kom ud i lokalet";
        if (slags === "spild" && tekst === "Det løber ved siden af.") return "Hældt ved siden af fra " + gg.titel;
        /* K8: buretten skvulper ikke - den loeber ned paa flisen */
        if (slags === "spild" && gg.kan && gg.kan.buret) return t + " løb ned på flisen, og der stod intet glas under";
        /* K9: tragten drypper ned paa stativets fod */
        if (slags === "spild" && gg.kan && gg.kan.filter) return t + " dryppede ned på stativets fod, og der stod intet glas under";
        if (slags === "spild") return t + " skvulpede ud";
        if (tekst) return tekst.replace(/[.!]+$/, "");
        return t + ": " + slags;
    }

    P.uheld = function (slags, gg, tekst) {
        var n = slags + "_" + gg.navn;
        this.antalUheld++;
        this.uheldListe.push({ nr: this.antalUheld, slags: slags, navn: gg.navn, kort: uheldKort(slags, gg, tekst) });
        /* M40: oejeblikket - kun det foerste pr. noegle, og kun den pyt,
           der blev lavet i samme billede som uheldet */
        var sp = this.sidstePyt;
        this.sidstePyt = null;
        if (!this.oejeblik) this.oejeblik = {};
        if (!this.oejeblik[n]) {
            var py = sp && sp.tid === this.tid ? sp.py : null;
            this.oejeblik[n] = this.oejeblikAf(slags, gg, py);
            if (py) py.oejeblik = n;
        }
        this.haendt[n] = true;
        this.ryk = 4;
        if (NK.Lyd && NK.Lyd.plask) NK.Lyd.plask();
        if (tekst) this.besked(tekst, "advarsel");
        this.haendelse(slags, gg);
        if (this.laererUheld) this.laererUheld(slags, gg);
        this.aendret("uheld");
    };

    /* ----- Uheldets oejeblik (M40) ---------------------------------------------
       Bordet husker ikke kun, AT et uheld skete (haendt), men ogsaa, hvordan
       det saa ud i det oejeblik:

         hvor    genstandens fod (sc1.3: hvor glasset blev holdt)
         indhold opskrifter paa det, der var i den (Stof.opskrift), og paa
         fase2   den anden vaeskefase og det ublandede lag, som de var, da
         lag     uheldet skete - efter det, der loeb ud
         gas     et glas, der opsamler: gassen i det, og i et glas, der
                 knaekkede ved et knald, gassen i knaldet (knaekGas)
         pyt     den pyt, der lige blev lavet: farven, om den dampede, og
                 siden, om den blev gjort uskadelig (neutral) - null, hvis
                 der ingen pyt blev

       Tegneseriens roede rude tegner af det (TS.uheldsruder), saa pytten har
       den farve, pytten paa bordet havde, og glasset det indhold, det havde -
       ogsaa naar det er toemt, knust eller stillet frem paa ny bagefter. Det
       er ren data, saa det gemmes med historien (side.js, M6), og det ryddes
       med haendt. */
    P.oejeblikAf = function (slags, gg, py) {
        var f = this.fod(gg);
        var m = { hvor: { x: f.x, y: f.y }, pyt: null };
        if (B.er(gg) && gg.indhold) {
            m.indhold = Stof.opskrift(gg.indhold);
            m.fase2 = gg.fase2 ? Stof.opskrift(gg.fase2) : null;
            m.lag = gg.lag ? Stof.opskrift(gg.lag) : null;
            m.lagBund = !!gg.lagBund;
        }
        if (gg.gasrum) {
            var gas = slags === "knust" && gg.knaekGas ? gg.knaekGas : gg.gasrum.n, n = {};
            Object.keys(gas || {}).forEach(function (s) { n[s] = gas[s]; });
            m.gas = { T: gg.gasrum.T, n: n };
        }
        if (py) {
            var fa = py.farve0 || py.farve;
            m.pyt = { farve: { r: fa.r, g: fa.g, b: fa.b, a: fa.a === undefined ? 1 : fa.a },
                      damp: py.damp ? { stof: py.damp.stof, c: py.damp.c } : null,
                      neutral: py.neutral || 0 };
        }
        return m;
    };

    P.vaelg = function (navn) {
        if (this.valgt === navn) return;
        var mig = this;
        this.valgt = navn;
        this.liste.forEach(function (gg) { gg.valgt = gg.navn === navn; });
        this.aendret("valg");
    };

    P.valgtBeholder = function () {
        var c = this.valgt ? this.g[this.valgt] : null;
        return c && this.synlig(c) && B.er(c) ? c : null;
    };

    /* Ryst glasset (knappen og tasten R, S16): det valgte glas rystes,
       hvor det staar, saa det, der ligger i bunden, blandes op. Det
       spilder aldrig - det goer kun musen, naar den ryster voldsomt.
       Flasker paa hylden, bade og fast udstyr rystes ikke. sek: hvor
       laenge (ellers til rystValgt(false)). */
    /* F43: vis eller skjul pilen til naeste del (tekst kan skiftes) */
    P.visPil = function (til, tekst) {
        if (!this.pil) return false;
        if (tekst) this.pil.tekst = tekst;
        if (this.pilAktiv !== !!til) { this.pilAktiv = !!til; this.aendret("pil"); }
        return true;
    };

    P.kanRystes = function (c) {
        /* Vejebaaden og pulverglassene rystes ikke: de er ikke et glas med
           noget, der skal blandes (K3, F76). Morteren heller ikke (K9) */
        return !!(c && c.kan.holder && !c.kan.bad && !c.kan.flaske && !c.kan.fast && !c.kan.pulver && !c.kan.morter && c.type.navn !== "vejebaad" &&
            this.synlig(c) && c !== this.baerer);
    };

    P.rystValgt = function (til, sek) {
        if (!til) { this.rystes = null; return false; }
        var c = this.valgtBeholder();
        if (this.rystes && this.rystes === c) { if (sek) this.rystSlut = this.rystUr + sek; return true; }
        if (!c) { this.besked("Klik på et glas for at vælge det."); return false; }
        if (!this.kanRystes(c)) { this.besked(stor(c.titel) + " skal ikke rystes."); return false; }
        if (this.holdt || this.koer.optaget()) return false;
        this.rystes = c;
        this.rystUr = 0;
        this.rystSlut = sek ? sek : null;
        this.aendret("ryst");
        return true;
    };

    P.opdaterRystKnap = function (dt) {
        var c = this.rystes;
        if (!c) return;
        this.rystUr += dt;
        if ((this.rystSlut !== null && this.rystUr >= this.rystSlut) || !this.kanRystes(c) || this.holdt) { this.rystes = null; return; }
        this.skvulpUr -= dt;
        if (B.volumen(c) > 0.1 && this.skvulpUr <= 0 && NK.Lyd && NK.Lyd.skvulp) {
            NK.Lyd.skvulp(0.5);
            this.skvulpUr = 0.4;
        }
    };

    P.markér = function (navn, sek) {
        this.mark = { navn: navn, ur: sek || 3 };
    };

    P.markeret = function (navn) {
        return !!(this.mark && this.mark.navn === navn && this.mark.ur > 0);
    };

    P.optaget = function () {
        return this.koer.optaget();
    };

    /* ----- Klik --------------------------------------------------------------
       Klik viser, traek goer. Et klik vaelger det, der rummer noget, til
       aflaesning og zoom; handlinger sker kun ved at traekke. Undtagelser:
       kontakten paa varmepladen, og en draabeflaske, der allerede haenger
       over et glas (klik igen giver en draabe mere). */
    /* K3: magnetomroereren paa en varmeplade taendes og slukkes. til:
       true/false, eller udeladt for at skifte */
    P.omroer = function (gg, til) {
        if (!gg || !gg.kan.omroerer) return false;
        gg.omroerer = til === undefined ? !gg.omroerer : !!til;
        if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
        this.besked(gg.omroerer ? "Omrøringen er tændt." : "Omrøringen er slukket.");
        this.haendelse("omroering", gg);
        this.aendret("omroering");
        return true;
    };

    /* Pladens temperatur: mod dens egen, naar den er taendt, ellers mod
       stuen. Med traeghed (s) er det én tidskonstant begge veje (K3). */
    P.pladeT = function (gg, dt) {
        /* K8: posten kan give pladen sin egen temperatur (sc8.6: 90 °C, saa
           syren ikke koger) */
        var maalT = gg.taendt ? (gg.spec && gg.spec.temperatur !== undefined ? gg.spec.temperatur : gg.type.temperatur) : this.stue;
        var tau = gg.spec && gg.spec.traeghed;
        gg.T = NK.mod(gg.T, maalT, tau ? 1 / tau : (gg.taendt ? 0.12 : 0.06), dt);
    };

    /* En genstand, der er kommet hjem (NK.Koer.hjemTil), staar igen paa
       det, den stod paa, da hjemmet blev sat (vaegten, pladen, badet) */
    P.hjemme = function (gg) {
        /* K7: et glas, der opsamler gas, er hjemme i sit kar - og fyldes
           med vand dér (saetIKar) */
        if (gg.kan.opsamler && gg.hjemKar && !gg.iKar && this.baerer !== gg &&
            Math.abs(gg.p.x - gg.hjem.x) < 0.5 && Math.abs(gg.p.y - gg.hjem.y) < 0.5) {
            this.saetIKar(gg, gg.hjemKar, false);
            return;
        }
        /* K8: et glas, hvis hjem er flisen under buretten */
        var hb = gg.hjemBuret;
        if (hb && !gg.underBuret && this.baerer !== gg && this.liste.indexOf(hb) >= 0 && (!hb.glas || hb.glas === gg) &&
            Math.abs(gg.p.x - gg.hjem.x) < 0.5 && Math.abs(gg.p.y - gg.hjem.y) < 0.5) {
            hb.glas = gg;
            gg.underBuret = hb;
            this.aendret("hjemme");
            return;
        }
        var hp = gg.hjemPaa;
        if (!hp || gg.paa || this.baerer === gg || this.liste.indexOf(hp.plade) < 0) return;
        if (Math.abs(gg.hjem.x - hp.p.x) > 0.5 || Math.abs(gg.hjem.y - hp.p.y) > 0.5) return;
        gg.paa = hp.plade;
        this.aendret("hjemme");
    };

    P.klik = function (navn, pt) {
        if (NK.Lyd) NK.Lyd.laasOp();
        if (navn === "taleboble") return this.springReplik ? this.springReplik() : false;
        if (navn === "naestepil") { if (this.pilAktiv && this.vedPil) { this.vedPil(); return true; } return false; }
        if (navn === "boble") return this.storBoble ? this.lukStorBoble() : this.aabnStorBoble();
        if (navn === "laerer") return this.klikLaerer ? this.klikLaerer() : false;
        if (navn === "kaffekop") return this.klikKop ? this.klikKop() : false;
        if (navn === "ur") return this.springTid();
        /* K5: kontakten virker ogsaa, mens laereren er paa vej derhen */
        if (navn === "udsugning") return this.skiftUdsugning();
        /* K8: buretten har sin egen - en aaben hane kan altid lukkes */
        var bu = this.g[navn];
        if (bu && bu.kan && bu.kan.buret && this.synlig(bu)) return this.klikBuret(bu, pt);
        if (this.laererOptaget && this.laererOptaget()) return false;
        /* K9: forsoeget kan tage et klik, foer bordet faar det (side.js,
           vedKlik): posen, naar chipsene er afvejet, er noget at spise */
        if (this.vedKlik && !this.baerer && this.g[navn] && this.vedKlik(navn)) return true;
        if (this.baerer) return false;
        if (navn === "svaevring") {
            this.klar = null;
            var sv = this.svaevende();
            /* M20: paaskeaegget - se utaalmodig */
            if (sv && this.koer.optaget() && this.utaalmodig(sv)) return true;
            if (!sv || this.koer.optaget() || !this.kanGentage(sv)) return false;
            if (sv.kan.spatel) return this.hentOgGiv(sv, sv.svaev.maal);
            return this.moede(sv, sv.svaev.maal) || false;
        }
        var gg = this.g[navn];
        if (!gg || !this.synlig(gg)) return false;
        var k = gg.kan;
        /* K10: set ovenfra er draabeflasken i haanden (draabe goer den
           klar igen efter hver draabe). Et klik paa en ANDEN draabeflaske
           tager den i stedet, som i den gamle sc2.5 - den i haanden gaar
           hjem - og drypper ikke i den */
        var klOv = this.klar && NK.Scene.PLAN === "ovenfra" ? this.g[this.klar] : null;
        if (klOv && klOv !== gg && klOv.kan.drypper && k.drypper) {
            this.klar = null;
            this.genvejMaal = null;
            if (klOv.svaev && !this.koer.optaget()) { klOv.svaev = null; this.koer.start([NK.Koer.hjemTil(klOv, 0.6, 30)], "hjem"); }
        }
        /* M16: det, der er gjort klar, bruges paa det, der klikkes paa */
        if (this.klar) {
            var kl = this.g[this.klar];
            this.klar = null;
            this.genvejMaal = null;
            if (kl === gg) { this.besked("Fortrudt."); return false; }
            if (kl && !this.koer.optaget() && this.genvejTil(kl, gg)) return this.genvej(kl, gg);
        }
        /* K7: et klik paa trykflasken giver en portion gas */
        if (k.trykflaske) {
            if (this.koer.optaget()) return false;
            return this.gasUd(gg);
        }
        /* K7: et klik paa glasset paa hovedet vaelger det, saa panelet viser
           gassen, og goer det klar til karret eller flammen */
        if (k.opsamler) {
            this.vaelg(navn);
            var klarG = this.goerKlar(gg);
            this.besked(stor(gg.titel) + " er valgt. " + (klarG ? "Klik på flammen eller karret, eller træk det derhen." : "Tag fat i det for at flytte det."));
            return true;
        }
        if (k.varmer) {
            if (this.koer.optaget()) return false;
            /* K3: paa en plade med magnetomroerer er hoejre halvdel knappen
               til omroeringen */
            if (k.omroerer && pt && NK.tilLokal(gg.p, gg.anker, pt.x, pt.y).x > gg.type.b / 2) return this.omroer(gg);
            gg.taendt = !gg.taendt;
            if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
            var T = gg.titel.charAt(0).toUpperCase() + gg.titel.slice(1);
            this.besked(gg.taendt ? T + " er tændt." : T + " er slukket.");
            this.haendelse("taendt", gg);
            this.aendret("plade");
            return true;
        }
        /* K5: lampen taendes og slukkes som en varmeplade. Den er
           samtidig en stoette med ét hul, saa glasset i den staar der
           uanset om der er lys. */
        if (k.lampe) {
            if (this.koer.optaget()) return false;
            gg.taendt = !gg.taendt;
            if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
            this.besked(gg.taendt ? stor(gg.titel) + " er tændt." : stor(gg.titel) + " er slukket.");
            this.haendelse("taendt", gg);
            this.aendret("lampe");
            return true;
        }
        /* K5: et klik paa en prop, der sidder i et glas, tager den af */
        if (k.prop && gg.i) {
            if (this.koer.optaget()) return false;
            return this.propAf(gg);
        }
        if (k.luge) {
            if (this.koer.optaget()) return false;
            if (this.vedLuge) return this.vedLuge(gg);
            this.besked("Lugen fører ingen steder hen.");
            return false;
        }
        if (k.vaegt) {
            gg.tara = this.masseePaa(gg);
            if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
            this.besked("Vægten er tareret.");
            this.aendret("tara");
            return true;
        }
        /* F99: et klik paa hanen fylder glasset paa dens plads, som Fyld */
        if (k.hane) {
            if (this.koer.optaget()) return false;
            return this.klikHane(gg);
        }
        /* Det, der svaever, gentager kun med pilen; et klik paa selve
           flasken siger, hvordan man faar mere, eller at den skal traekkes
           vaek */
        /* K10: et felt paa folien vaelges, og luppen flyver derhen */
        if (k.draabe) {
            this.vaelg(navn);
            var lupFlyver = this.lupTil(gg);
            this.besked(stor(gg.titel) + " er valgt. " + (B.tom(gg) ? "Klik på en dråbeflaske og så på feltet for at dryppe." : (lupFlyver ? "Luppen viser dråben." : "Zoomboblen viser dråben.")));
            return true;
        }
        if (k.lup) {
            this.goerKlar(gg);
            this.besked("Klik på en dråbe, eller træk luppen derhen.");
            return false;
        }
        var pron = gg.type.intetkoen ? "det" : "den";
        if (gg.svaev) {
            var klarSv = this.goerKlar(gg);
            if (!this.kanGentage(gg) && this.fyldOpFor(gg)) this.besked("Skriv i feltet, hvor mange mL der skal være i " + gg.svaev.maal.titel + ", og tryk Fyld. Eller træk " + gg.titel + " væk.");
            else if (!this.kanGentage(gg)) this.besked(k.spatel && gg.last ? "Spatlen er fuld. Klik på et glas, eller træk den derhen." : "Træk " + gg.titel + " væk" + (klarSv ? ", eller klik der, hvor " + pron + " skal hen." : "."));
            else this.besked("Klik på pilen " + this.pilenGiver(gg).besked + (klarSv ? ", på et andet glas" : "") + ", eller træk " + gg.titel + " væk.");
            return false;
        }
        if (k.holder) {
            this.vaelg(navn);
            var klarH = this.goerKlar(gg);
            if (k.pulver && klarH) this.besked(stor(gg.titel) + " er valgt. Klik på det glas, en spatelspids skal i, eller træk " + pron + " derhen.");
            else this.besked(stor(gg.titel) + " er valgt. " + (klarH ? "Klik der, hvor " + pron + " skal hen, eller træk " + pron + "." : "Tag fat i udstyret for at bruge det."));
            return true;
        }
        var klarV = this.goerKlar(gg);
        if (k.spatel) this.besked(gg.last ? "Klik på det glas, spatelspidsen skal i, eller træk spatlen derhen." : "Klik på et pulverglas for at tage en spatelspids, eller træk spatlen derhen.");
        else if ((k.roerer || k.maaler) && klarV) this.besked("Klik på det glas, " + gg.titel + " skal i, eller træk " + pron + " derhen.");
        else if (k.roerer || k.maaler) this.besked("Slip " + gg.titel + " over et glas.");
        else if (k.knuser && klarV) this.besked("Klik på morteren, eller træk pistillen derhen.");
        else if (k.knuser) this.besked("Slip pistillen over morteren, når der er noget i den.");
        /* K10: set ovenfra kan koekkenrullen ogsaa toerre en draabe af */
        else if (k.papir && klarV) this.besked("Klik på den dråbe, der skal tørres af, eller træk køkkenrullen derhen. Slippes den på plastlommen, tørres hele folien af.");
        else if (k.papir) this.besked("Slip køkkenrullen over en pyt.");
        else if (k.stoette) this.besked("Slip et reagensglas over stativet.");
        else if (k.ophaeng) this.besked("Hæng værktøjet op her: træk det hen til en ledig klemme, og slip det.");
        else if (k.luge) this.besked("Stil noget i lugen, og klik på knappen for at sende det.");
        else if (k.affald || k.vask) this.besked("Slip et glas over " + gg.titel + " for at tømme det.");
        /* P10: en ting (noeglen) kan kun tages med */
        else if (k.ting && klarV) this.besked("Klik på holderen forneden, eller træk " + gg.titel + " derned.");
        return false;
    };

    /* ----- Klik som genvej (M16) -------------------------------------------
       Klik viser, traek goer - og et klik paa det, der skal bruges, og saa
       paa maalet goer det samme som et traek og slip over maalet (M11).
       Foerste klik vaelger som foer og goer genstanden klar (this.klar);
       andet klik paa et maal, der kan tage imod, udfoerer handlingen
       gennem moede, og et klik paa noget, der ikke kan, vaelger bare det i
       stedet. Et klik paa det klare igen, et traek, et klik ved siden af
       eller Esc fortryder. Mens noget er klar, faar det maal, musen er
       over, den groenne ramme (genvejMaal).
       Et glas, man kigger i, haeldes ikke i et andet glas med klik - det
       goer kun en kilde (flasker, kolben, maaleglasset, vejebaaden,
       udstyrets `kilde`) og vaerktoej. Et glas kan flyttes med klik: i
       stativet, i et bad og i affaldet. Varmepladen, vaegten og lugen er
       ikke maal: et klik paa dem goer det, det altid har gjort. */
    function kilde(gg) {
        var k = gg.kan;
        return !k.holder || !!k.flaske || !!k.drypper || !!k.sproejter || !!k.pulver || !!gg.type.kilde || !!(gg.spec && gg.spec.kilde);
    }

    function stor(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

    P.genvejTil = function (kl, c) {
        if (!kl || !c || kl === c || !this.synlig(kl) || !this.synlig(c)) return false;
        var m = c.kan;
        /* K7: glasset paa hovedet flyttes med klik til karret og flammen */
        if (kl.kan.opsamler) return !!(m.kar || m.flamme) && kl.iKar !== c && this.kanModtage(kl, c);
        if (m.varmer || m.vaegt || m.luge || m.flamme && !kl.kan.dypper) return false;
        if (kl.sted && kl.sted.stativ === c) return false;
        if (kl.paa === c) return false;
        if (!this.kanModtage(kl, c)) return false;
        if (m.holder && !m.pulver && !kilde(kl) && !(m.bad && kl.type.navn === "reagensglas")) return false;
        return true;
    };

    /* Goer gg klar, hvis der er noget, den kan bruges paa med et klik */
    P.goerKlar = function (gg) {
        var mig = this;
        this.klar = null;
        if (!this.grebbar(gg.navn) || (this.laererOptaget && this.laererOptaget())) return false;
        var noget = this.liste.some(function (c) { return mig.genvejTil(gg, c); });
        /* P10: i en plan med en holder er holderen ogsaa et maal - et
           klik paa det, der skal med, og saa paa menuen (NK.Rum). Uden
           holder er holderKan null, og intet er aendret. */
        if (!noget && this.holderKan && this.holderKan(gg)) noget = true;
        if (noget) this.klar = gg.navn;
        return noget;
    };

    /* Udfoer genvejen: kl bruges paa c, som om den var trukket derhen og
       sluppet. Til stativet og et bad flyver den foerst derop, saa den ikke
       glider gennem det, der staar imellem; alt andet flyver moede selv. */
    P.genvej = function (kl, c) {
        var mig = this, m = c.kan;
        var sv = this.svaevende();
        if (sv && sv !== kl) this.stilSvaevendeNed();
        /* K3: den samme regel med klik som med traek */
        if (this.forVarm(kl)) { this.varmtGlas(kl); return true; }
        this.genvejMaal = null;
        if (!(m.stoette || m.bad)) return this.genvejSlip(kl, c, null);
        var r = this.rekt(c, 0), t = kl.type, x;
        if (m.stoette) { var hul = this.ledigtHul(c); x = hul >= 0 ? this.hulX(c, hul) : r.x + r.b / 2; }
        else { var px = this.ledigPlads(c); x = px === null ? r.x + r.b / 2 : px; }
        var til = { x: x - t.b / 2 + kl.anker.x, y: r.y - 16 - (t.h - kl.anker.y), v: 0 };
        this.koer.start([
            { flyt: kl, til: til, tid: 0.6, loeft: 30 },
            { kald: function () { mig.genvejSlip(kl, c, { x: x, y: r.y }); } }
        ], "genvej");
        return true;
    };

    P.genvejSlip = function (kl, c, pt) {
        this.startBaer(kl);
        this.baerer = null;
        this.baerAnker = null;
        var ok = this.synlig(c) && this.kanModtage(kl, c) && this.moede(kl, c, pt);
        if (!ok) this.koer.start([NK.Koer.hjemTil(kl, 0.6, 30)], "hjem");
        this.aendret("genvej");
        return !!ok;
    };

    /* ----- Haandvasken (F53, M29, F99) -----------------------------------
       F99 (din beslutning 23. september): ET SLIP VED HANEN GIVER IKKE
       VAND. Glasset stilles paa hanens faste plads og vaelges - intet
       andet. Vandet kommer med »Fyld op til«: Fyld taender hanen, vandet
       loeber som en synlig straale, til rumfanget er naaet, og hanen
       slukker igen af sig selv. Et klik paa hanen goer det samme som Fyld
       (siden saetter vedHaneKlik, fordi det er den, der kender feltet).
       Der er ingen fri taend/sluk - at ramme 100 mL med en hane, man selv
       slukker, er svaert med en mus og giver ikke eleven andet, end feltet
       giver - og ingen pil ved hanen: den gav en portion uden om feltet
       (M28).

       Pladsen er fast, som et hul i et stativ: det samme sted hver gang,
       uanset hvor glasset blev sluppet. Aabningen staar under tuden, og
       glasset holdes fri af roeret (vandhane.ror), saa det ikke daekker
       hanen. Et bredt glas staar derfor lidt til venstre for tuden, og
       straalen rammer dets hoejre halvdel - det goer ikke noget. Men det
       flyttes aldrig saa langt, at straalen rammer ved siden af: kolbens
       hals er smal, saa dens brede bund daekker en del af roeret.

       Bunden staar i kummen. Et glas, der er for hoejt til at staa dér med
       randen under tuden - et maaleglas paa 220, og en rigtig hane er
       heller ikke hoej nok (M29) - saenkes ned i kummen, som man goer ved en
       rigtig vask, og det, der er nede i kummen, tegnes ikke: kummens
       forkant og bordpladen skjuler det (tegnGenstand). Saa haenger intet
       ud over bordkanten, og hanen staar, som den er, i alle rum.

       HANE_LOEFT er, hvor meget et glas maa mangle, foer det saenkes, saa
       der er en synlig straale (HANE_FALD fra tuden til randen); et glas,
       der kun mangler lidt (kolben i sb2.4 mangler halvanden enhed), saenkes
       kun saa meget, at randen er 10 under tuden. HANE_LUFT er luften
       mellem glasset og roeret. */
    var HANE_LOEFT = 25, HANE_LUFT = 2, HANE_FALD = 30;

    /* Halvdelen af aabningens bredde: indersidens oeverste bredde. En
       kolbe har en smal hals og kan kun flyttes lidt, foer straalen
       rammer ved siden af - saa daekker dens brede bund en del af roeret. */
    function aabningHalv(t) {
        if (!t.indre || !t.indre.length) return t.b * 0.3;
        var y0 = Infinity, x0 = Infinity, x1 = -Infinity;
        t.indre.forEach(function (q) { y0 = Math.min(y0, q.y); });
        t.indre.forEach(function (q) { if (q.y <= y0 + 1.5) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); } });
        return (x1 - x0) / 2;
    }

    /* Kummen under hanen, hvis der er en */
    P.kummeVed = function (hane) {
        var tud = B.tudVerden(hane), kumme = null;
        this.liste.forEach(function (x) { if (x.kan.vask && x.type.kumme && Math.abs(x.p.x - tud.x) < 80) kumme = x; });
        return kumme;
    };

    /* Det glas, der staar paa hanens plads */
    P.vedHanen = function (hane) {
        if (!hane) hane = this.foersteMed("hane");
        var gg = hane && hane.glas;
        return gg && gg.vedHane === hane && this.liste.indexOf(gg) >= 0 && this.synlig(gg) ? gg : null;
    };

    /* Glassets positur paa hanens plads, og hvor meget det er saenket ned
       i kummen: { p, kumme, saenket } */
    P.hanePlads = function (gg, hane) {
        var t = gg.type, tud = B.tudVerden(hane), kumme = this.kummeVed(hane);
        var bundY = kumme ? kumme.p.y + 2 : hane.p.y;
        var gammel = gg.p;
        /* Staaende, med aabningen lige under tuden */
        gg.p = t.sprite ? staar(t, tud.x, bundY) : { x: tud.x, y: bundY - 3, v: 0 };
        gg.p.x += tud.x - B.aabning(gg).x;
        /* Fri af roeret, men med tuden stadig over aabningen */
        var r = this.rekt(gg, 0);
        var ror = NK.tilVerden(hane.p, hane.anker, hane.type.ror === undefined ? hane.type.b / 2 : hane.type.ror, 0).x;
        var over = r.x + r.b - (ror - HANE_LUFT);
        if (over > 0) gg.p.x -= Math.min(over, Math.max(0, aabningHalv(t) - 4));
        /* For hoejt: ned i kummen */
        var mangler = tud.y + 10 - B.aabning(gg).y, saenket = 0;
        if (mangler > 0) {
            saenket = mangler + (mangler > HANE_LOEFT ? HANE_FALD - 10 : 0);
            gg.p.y += saenket;
        }
        var p = kopi(gg.p);
        gg.p = gammel;
        return { p: p, kumme: kumme, saenket: saenket };
    };

    P.fyldFraHane = function (gg, hane, mL) {
        var mig = this;
        if (hane.glas && hane.glas !== gg && this.vedHanen(hane)) {
            this.besked("Der står allerede " + hane.glas.titel + " ved hanen.");
            return false;
        }
        var trin = [];
        if (gg.vedHane !== hane) {
            var pl = this.hanePlads(gg, hane);
            this.frigoer(gg);
            gg.svaev = null;
            hane.glas = gg;
            gg.vedHane = hane;
            gg.iKumme = null;
            gg.hjem = kopi(pl.p);
            trin.push({ flyt: gg, til: pl.p, tid: 0.6, loeft: 30 });
            trin.push({ kald: function () {
                /* Foerst nu staar det i kummen: under flugten tegnes det helt */
                if (gg.vedHane === hane) {
                    gg.iKumme = pl.kumme;
                    gg.kummePlads = pl.kumme ? { kumme: pl.kumme, p: kopi(pl.p) } : null;
                }
                mig.tilFront(gg);
                mig.ordnDybde();
                mig.haendelse("vedHane", gg);
                mig.aendret("vedHane");
            } });
        }
        if (this.aaben(gg)) this.vaelg(gg.navn);
        /* F99: et slip stiller bare glasset klar */
        if (mL === undefined) {
            this.koer.start(trin, "hane");
            this.besked(stor(gg.titel) + " står ved hanen. Skriv, hvor mange mL der skal være i " + (gg.type.intetkoen ? "det" : "den") + ", og tryk Fyld.");
            return true;
        }
        var plads = gg.type.maks - 0.1 - B.volumen(gg);
        mL = Math.min(mL, plads);
        if (!(mL > 0.05)) {
            if (trin.length) this.koer.start(trin, "hane");
            this.besked(stor(gg.titel) + " er fuldt.");
            return false;
        }
        var tid = NK.klamp(mL / 20, 0.6, 2.5), givet = 0;
        trin.push({ kald: function () {
            hane.taendt = true;
            if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
            if (NK.Lyd && NK.Lyd.haeld) NK.Lyd.haeld(tid);
        } });
        trin.push({ tid: tid, hver: function (t) {
            var nu = mL * t;
            if (nu > givet) {
                B.haeldI(gg, Stof.lav({ V: nu - givet, T: 20, mM: {} }), true);
                givet = nu;
            }
            /* Straalen falder lodret fra tuden ned i glasset og ender ved
               overfladen - eller ved kummens midte, hvis overfladen er
               nede i kummen, hvor den ikke ses */
            var fra = B.tudVerden(hane);
            var flade = gg.niveau === null || gg.niveau === undefined ? B.aabning(gg).y + 40 : gg.niveau;
            if (gg.iKumme) flade = Math.min(flade, gg.iKumme.p.y);
            mig.straale = { fra: fra, til: { x: fra.x, y: Math.max(flade, fra.y + 4) }, farve: Stof.VAND, bredde: 2.2 };
        } });
        trin.push({ kald: function () {
            mig.straale = null;
            hane.taendt = false;
            if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
            mig.haendelse("hane", { til: gg, mL: givet });
            mig.aendret("hane");
        } });
        this.koer.start(trin, "hane");
        return true;
    };

    /* F99: et klik paa hanen. Siden kender feltet og goer det samme som
       Fyld (vedHaneKlik); uden en side siger bordet, hvordan det goeres. */
    P.klikHane = function (hane) {
        var gg = this.vedHanen(hane);
        if (gg && this.vedHaneKlik) return this.vedHaneKlik(gg, hane);
        if (gg) this.besked("Skriv, hvor mange mL der skal være i " + gg.titel + ", og tryk Fyld.");
        else this.besked("Stil et glas ved hanen: træk det derhen, og slip det. Skriv så, hvor mange mL der skal i, og tryk Fyld.");
        return false;
    };

    /* ----- Buretten (K8, sc8.6) --------------------------------------------
       En buret i sit eget stativ (udstyr.js, buret) er en beholder, der
       staar fast og giver sit indhold fra sig gennem en hane forneden.
       Tre ting kan den: fyldes fra en flaske over tragten (fyldBuret), have
       et glas staaende paa flisen under spidsen (stilUnderBuret, ét ad
       gangen, som vandhanens plads), og give draaber - en ad gangen med
       knappen (buretDraabe) eller saa laenge hanen er aaben (opdaterBuret).
       Det, der loeber ud, lander i glasset under den; staar der intet,
       lander det paa flisen, og det er et spild.

       Hvad buretten VISER, er aflaesningen: nominel minus rumfanget over
       50-stregen (buretAflaesning). 0,00 er nulstregen; en negativ
       aflaesning er en menisk over den. Motoren skriver den ingen steder -
       panelet viser ikke burettens rumfang (skjulRumfang), og zoomboblen
       viser skalaen tæt paa (T.tegnBuretSkala). Det er forsoeget, der
       beslutter, hvad en aflaesning er (sc8.6's js/maaling.js). */

    /* Spidsen og flisen paa tegnebordet */
    P.buretSpids = function (bu) { return NK.tilVerden(bu.p, bu.anker, bu.type.spids.x, bu.type.spids.y); };
    P.buretFlise = function (bu) { return NK.tilVerden(bu.p, bu.anker, bu.type.spids.x, bu.type.flise.y); };

    /* Det glas, der staar paa flisen under buretten, eller null */
    P.underBuret = function (bu) {
        var gg = bu && bu.glas;
        return gg && gg.underBuret === bu && this.liste.indexOf(gg) >= 0 && this.synlig(gg) && this.baerer !== gg ? gg : null;
    };

    /* Et glas kan altid stilles paa flisen: staar der et andet, saettes
       det til side (stilUnderBuret) */
    P.kanTilBuret = function (gg, bu) {
        var k = gg.kan;
        if (k.flaske) return !!k.haelder && B.volumen(gg) > 0.05;
        return !!(k.holder && !k.pulver && !k.drypper && !k.sproejter && !k.fast && gg.type.sprite);
    };

    /* Flaskens tud ved tragten, eller glassets aabning lige under spidsen
       (eller foden paa flisen) */
    P.buretScore = function (gg, bu, fod, tud) {
        var t = bu.type;
        if (gg.kan.flaske) {
            var ob = B.aabning(bu);
            if (tud && Math.abs(tud.x - ob.x) < 22 && tud.y > ob.y - 50 && tud.y < ob.y + 16) return Math.abs(tud.x - ob.x);
            return null;
        }
        var sp = this.buretSpids(bu), ga = B.aabning(gg);
        if (Math.abs(ga.x - sp.x) < 36 && ga.y > sp.y - 50 && ga.y < sp.y + 130) return Math.abs(ga.x - sp.x);
        var fl = this.buretFlise(bu);
        var x0 = bu.p.x - bu.anker.x + t.flise.x0, x1 = bu.p.x - bu.anker.x + t.flise.x1;
        if (fod && fod.x > x0 - 10 && fod.x < x1 + 10 && fod.y > fl.y - 60 && fod.y < fl.y + 30) return Math.abs(fod.x - sp.x) + 10;
        return null;
    };

    /* Glassets positur paa flisen med aabningen under spidsen */
    P.buretPlads = function (gg, bu) {
        var t = gg.type, sp = this.buretSpids(bu), fl = this.buretFlise(bu);
        var gammel = gg.p;
        gg.p = staar(t, sp.x, fl.y);
        gg.p.x += sp.x - B.aabning(gg).x;
        var p = kopi(gg.p);
        gg.p = gammel;
        return p;
    };

    /* Glasset stilles paa flisen. Staar der et andet, flyttes det til side
       paa bordet - som i laboratoriet, hvor affaldsbaegeret skubbes vaek,
       naar kolben skal ind. straks: fra start, uden tur */
    P.stilUnderBuret = function (gg, bu, straks) {
        var mig = this, pl = this.buretPlads(gg, bu);
        var der = this.underBuret(bu);
        var flyttet = null, trin = [];
        if (der && der !== gg) {
            var fri = this.ledigtSted(der, bu.p.x + 120);
            if (!fri) { this.besked("Der står allerede " + der.titel + " under buretten."); return false; }
            this.slipBuret(der);
            der.hjem = kopi(fri);
            der.hjemBuret = null;
            flyttet = der;
            /* Det, der stod der, flyttes foerst - i samme koreografi, for en
               ny koreografi afbryder den, der koerer */
            if (!straks) trin.push({ flyt: der, til: fri, tid: 0.45, loeft: 26 }, { kald: function () { mig.ordnDybde(); } });
            else der.p = kopi(fri);
        }
        this.frigoer(gg);
        gg.svaev = null;
        bu.glas = gg;
        gg.underBuret = bu;
        gg.hjem = kopi(pl);
        gg.hjemBuret = bu;
        if (straks) { gg.p = kopi(pl); return true; }
        if (this.aaben(gg)) this.vaelg(gg.navn);
        this.koer.start(trin.concat([
            { flyt: gg, til: pl, tid: 0.6, loeft: 30 },
            { kald: function () {
                mig.tilFront(gg);
                mig.ordnDybde();
                mig.haendelse("underBuret", { til: gg, buret: bu, flyttet: flyttet });
                mig.aendret("underBuret");
            } }
        ]), "buret");
        this.besked(stor(gg.titel) + " står under buretten." + (flyttet ? " " + stor(flyttet.titel) + " er sat til side." : ""));
        return true;
    };

    /* Glasset forlader flisen (frigoer) */
    P.slipBuret = function (gg) {
        if (!gg.underBuret) return;
        if (gg.underBuret.glas === gg) gg.underBuret.glas = null;
        gg.underBuret = null;
    };

    /* En flaske over tragten fylder buretten til lidt over nulstregen
       (fyldTil: -1,6 til -0,8 mL, den gamle sc8.6's tal). Er den fuld i
       forvejen, loeber den over (tjekOverloeb i haeld). */
    P.fyldBuret = function (gg, bu) {
        var t = bu.type, V = B.volumen(bu);
        var maal = t.nominel + r(0.8, 1.6);
        var mL = V > t.nominel - 0.2 ? 4 : Math.max(0.5, maal - V);
        return this.haeld(gg, bu, Math.min(mL, B.volumen(gg)));
    };

    /* Rammer punktet hanen og dens greb? */
    P.paaHane = function (bu, pt) {
        var t = bu.type, h = t.hane;
        var l = NK.tilLokal(bu.p, bu.anker, pt.x, pt.y);
        return l.x > t.ror.x - h.r - 4 && l.x < t.ror.x + h.r + h.greb + 4 && l.y > h.y - h.greb / 2 - 4 && l.y < h.y + h.greb / 2 + 4;
    };

    P.klikBuret = function (bu, pt) {
        var paaHane = !!(pt && this.paaHane(bu, pt));
        /* En aaben hane kan altid lukkes - ogsaa mens laereren rydder op,
           og mens noget andet er klar */
        if (paaHane && bu.taendt) { this.klar = null; this.genvejMaal = null; return this.buretHane(bu, false); }
        if (this.laererOptaget && this.laererOptaget()) return false;
        if (this.baerer) return false;
        /* M16: det, der er gjort klar (kolben, flasken), bruges paa buretten */
        if (this.klar) {
            var kl = this.g[this.klar];
            this.klar = null;
            this.genvejMaal = null;
            if (kl && kl !== bu && !this.koer.optaget() && this.genvejTil(kl, bu)) return this.genvej(kl, bu);
        }
        if (paaHane) return this.buretHane(bu, true);
        this.vaelg(bu.navn);
        this.besked(B.volumen(bu) > 0.05 ? "Buretten er valgt. Zoomboblen viser skalaen ved menisken." : "Buretten er tom. Fyld den fra flasken: træk flasken hen over tragten.");
        this.haendelse("buretKlik", bu);
        return true;
    };

    /* Indholdet ganges med f (fang: menisken laegger sig paa nulstregen) */
    function skalerIndhold(o, f) {
        if (!o) return;
        o.V *= f;
        Object.keys(o.n).forEach(function (x) { o.n[x] *= f; });
    }

    /* Hanen aabnes eller lukkes. Buretten vaelges, saa zoomboblen viser
       skalaen, mens den nulstilles. Lukkes hanen mindre end fang mL fra
       nulstregen, laegger menisken sig paa 0,00. */
    P.buretHane = function (bu, aaben) {
        var t = bu.type;
        if (aaben === undefined) aaben = !bu.taendt;
        if (aaben === !!bu.taendt) return false;
        if (aaben && B.volumen(bu) < 0.01) { this.besked("Buretten er tom. Fyld den fra flasken."); return false; }
        bu.taendt = aaben;
        if (!aaben) {
            bu.stroemTil = null;
            var V = B.volumen(bu), R = t.nominel - V;
            if (t.fang && Math.abs(R) < t.fang && V > 0.5) {
                var f = t.nominel / V;
                skalerIndhold(bu.indhold, f);
                if (bu.lag) skalerIndhold(bu.lag, f);
            }
        } else this.vaelg(bu.navn);
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.besked(aaben ? "Hanen er åben." : "Hanen er lukket.");
        this.haendelse("buretHane", { buret: bu, aaben: aaben });
        this.aendret("hane");
        return true;
    };

    /* Hanens fart: "fin", "langsom" eller "hurtig" (type.flow) */
    P.buretFart = function (bu, fart) {
        if (!bu || !bu.type.flow[fart] || bu.fart === fart) return false;
        bu.fart = fart;
        this.aendret("hanefart");
        return true;
    };

    /* Én draabe (knappen Draabe): kun med lukket hane */
    P.buretDraabe = function (bu) {
        var t = bu.type;
        if (bu.taendt) { this.besked("Hanen er åben. Luk den, og giv så én dråbe ad gangen."); return false; }
        if (B.volumen(bu) < t.draabe) { this.besked("Buretten er tom. Fyld den fra flasken."); return false; }
        if (this.tid - (bu.sidsteDraabe || -99) < 0.12) return false;
        bu.sidsteDraabe = this.tid;
        this.buretDryp(bu, B.udtag(bu, t.draabe), true);
        if (NK.Lyd && NK.Lyd.plip) NK.Lyd.plip();
        this.aendret("buretDraabe");
        return true;
    };

    /* En draabe falder fra spidsen: ned i glasset under buretten, eller
       ned paa flisen */
    P.buretDryp = function (bu, d, enkelt) {
        var sp = this.buretSpids(bu), c = this.underBuret(bu);
        var fo = Stof.farve(d, 1) || Stof.VAND;
        this.draaber.push({ x: sp.x, y: sp.y + 1, vx: 0, vy: 30, rad: 2.2, liv: 1, farve: { r: fo.r, g: fo.g, b: fo.b, a: fo.a },
                            c: c, opl: d, buret: bu, enkelt: !!enkelt, gulv: this.buretFlise(bu).y });
    };

    /* Hanen er aaben: den fine og den langsomme fart giver draaber, den
       hurtige en tynd straale, der ender i vaesken i glasset under */
    P.opdaterBuret = function (bu, dt) {
        var t = bu.type;
        if (!bu.taendt) { bu.stroemTil = null; return; }
        var V = B.volumen(bu);
        if (V < 0.001) {
            bu.taendt = false;
            bu.stroemTil = null;
            this.besked("Buretten er tom.");
            this.haendelse("buretHane", { buret: bu, aaben: false, tom: true });
            this.aendret("hane");
            return;
        }
        var flow = t.flow[bu.fart] || t.flow.langsom;
        var c = this.underBuret(bu);
        if (flow <= t.flow.langsom + 1e-9) {
            bu.stroemTil = null;
            bu.ude += Math.min(V, flow * dt);
            while (bu.ude >= t.draabe - 1e-9 && B.volumen(bu) > 1e-6) {
                bu.ude -= t.draabe;
                this.buretDryp(bu, B.udtag(bu, Math.min(t.draabe, B.volumen(bu))), false);
            }
            return;
        }
        var d = B.udtag(bu, Math.min(V, flow * dt));
        var sp = this.buretSpids(bu);
        if (c) {
            /* En straale blander sig selv ind (som en haeldning); draaberne
               lander i laget i toppen og ligger dér som en sky, til glasset
               rystes (beholder.js) */
            B.haeldI(c, d, true);
            this.tjekOverloeb(c);
            bu.stroemTil = c.niveau === null || c.niveau === undefined ? B.aabning(c).y + 60 : Math.max(sp.y + 4, c.niveau);
            this.haendelse("buretDraabe", { til: c, fra: bu, mL: d.V });
        } else {
            bu.stroemTil = this.buretFlise(bu).y;
            this.buretSpild(bu, d);
        }
    };

    /* Det, der lander paa flisen: en pyt, og naar der er en halv mL, et
       uheld - Kemichael toerrer op */
    P.buretSpild = function (bu, d) {
        var fl = this.buretFlise(bu), mig = this;
        var fo = Stof.farve(d, 1) || Stof.VAND;
        var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.8 };
        var py = null;
        this.pytter.forEach(function (p) { if (p.buret === bu && p.vaad > 0.05) py = p; });
        if (!py) {
            this.nyPyt(fl.x, 10, farve, fl.y, d);
            py = this.pytter[this.pytter.length - 1];
            py.buret = bu;
            py.spildt = 0;
        }
        py.spildt += d.V;
        py.rxMaal = NK.klamp(10 + py.spildt * 8, 10, 44);
        if (py.spildt >= 0.5 && !py.uheld) {
            py.uheld = true;
            bu.spildtMaerker = Stof.faremaerker(d);
            /* M40: pytten er lavet et par draaber tidligere */
            mig.sidstePyt = { py: py, tid: mig.tid };
            mig.uheld("spild", bu, "Det løber ned på flisen. Der står ikke noget glas under buretten.");
        }
    };

    /* Aflaesningen: { R, raa, over } i mL - R rundet til typens
       aflaesning (0,05), raa den, der er, og over, naar menisken staar
       over nulstregen. null, naar buretten er tom. */
    P.buretAflaesning = function (bu) {
        var t = bu.type, V = B.volumen(bu);
        if (V < 0.001) return null;
        var raa = t.nominel - V, a = t.aflaesning || 0.05;
        var R = Math.round(Math.round(raa / a) * a * 100) / 100;
        if (R === 0) R = 0;
        return { R: R, raa: raa, over: raa < -1e-9 && R < 0 };
    };

    /* Zoomboblen, naar buretten er valgt: skalaen og ingen partikler */
    P.opdaterBuretBoble = function (dt, bu) {
        var vis = B.volumen(bu) > 0.05 && this.koer.navn() !== "affald";
        this.bobleBeholder = bu;
        this.bobleAlfa = NK.mod(this.bobleAlfa, vis ? 1 : 0, 5, dt);
        if (!vis && this.storBoble) this.lukStorBoble();
        this.storAlfa = NK.mod(this.storAlfa, this.storBoble ? 1 : 0, 7, dt);
        if (!this.storBoble && this.storAlfa < 0.003) this.storAlfa = 0;
    };

    /* ----- Morteren og filteret (K9, sc6.9) -----------------------------------
       PISTILLEN knuser det, der ligger i morteren (P.stoed - P.knus er
       glasset, der gaar i stykker): den gaar ned i morteren og tre ture
       rundt (1,6 s), og saa laenge den er dér, har morterens
       omgivelser knus: 1 (omgivelser). Det er kemien, der knuser: en
       reaktion med fartKnus (chips -> chipskrummer i stoftabellen), saa
       hvor godt chipsene er knust, er en tilstand i morteren - andelen af
       krummer - og ikke et tal, bordet holder styr paa.

       TRAGTEN med filtrerpapir sidder i ringen paa sit filterstativ
       (posten siger hvilket: filterstativ). Det, der haeldes i den, bliver
       i den, og vaesken loeber igennem (opdaterFilter) ned i det glas,
       der staar paa stativets fod (underFilter) - eller ned paa foden, og
       saa er det et spild. Det faste bliver i filteret, og filteret holder
       saa meget vaeske tilbage, som papiret og filterkagen kan suge
       (filterHolder: papir mL plus kage mL pr. gram fast stof). Det er
       den vaeske, der stadig har fedt i sig, og det er det, en skylning
       vasker ud: ny vaeske blandes med den, der blev holdt tilbage, og
       loeber igennem, til filteret igen holder det samme rumfang - nu
       med mindre fedt i. Der er ingen »skyllet«-tilstand at huske. */

    P.stoed = function (gg, c) {
        var mig = this;
        if (B.fastIalt(c) < 0.5) { this.besked(stor(c.titel) + " er tom."); return false; }
        if (this.aaben(c)) this.vaelg(c.navn);
        var o = B.aabning(c);
        /* Hovedet ned i skaalen, lige under det, der ligger i den:
           ankeret er hovedets bund */
        var dybst = -Infinity;
        (c.type.indre || []).forEach(function (q) { dybst = Math.max(dybst, q.y); });
        var bund = NK.tilVerden(c.p, c.anker, c.anker.x, isFinite(dybst) ? dybst + 2 : c.type.h - 16);
        var dy = bund.y - o.y;
        /* K9: er der naesten ikke mere at knuse, springer krummer ud */
        var foer = this.knust(c);
        this.koer.start([
            { flyt: gg, til: function () { return { x: o.x, y: o.y + dy, v: 0.2 }; }, tid: 0.45, loeft: 26 },
            { kald: function () { mig.knuser = c; if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik(); } },
            { tid: 1.6, hver: function (t) {
                var oo = B.aabning(c), w = t * 3 * Math.PI * 2 / 1.6;
                gg.p.x = oo.x + Math.sin(w) * 22;
                gg.p.y = oo.y + dy - Math.abs(Math.cos(w)) * 3;
                gg.p.v = 0.2 * Math.sin(w) + 0.05;
            } },
            { kald: function () {
                mig.knuser = null;
                if (foer !== null && c.type.spring && foer >= c.type.spring.over) mig.springKrummer(c);
                mig.haendelse("knust", { til: c });
                mig.aendret("knust");
            } },
            NK.Koer.hjemTil(gg, 0.6, 30)
        ], "stoed");
        return true;
    };

    /* Hvor godt det i beholderen er knust (0-1): massen af de faste
       stoffer, der knuses TIL (hoejre side af en reaktion med fartKnus),
       mod dem, der knuses FRA og TIL. null, naar der ikke er noget at
       knuse. Spoerges af forsoeget (sc6.9's trin) og af proeverne. */
    P.knust = function (gg) {
        if (!gg || !gg.indhold) return null;
        var o = B.samlet(gg), fra = 0, til = 0;
        (this.reaktioner || Stof.REAKTIONER).forEach(function (rx) {
            if (!rx.fartKnus) return;
            rx.venstre.forEach(function (l) { fra += Stof.gram(o, l[1]); });
            rx.hoejre.forEach(function (l) { til += Stof.gram(o, l[1]); });
        });
        return fra + til > 1e-4 ? til / (fra + til) : null;
    };

    /* Filterstativet til en tragt, og det glas, der staar paa dets fod */
    P.filterstativ = function (tr) {
        var n = tr && tr.spec && tr.spec.filterstativ;
        return n && this.g[n] ? this.g[n] : null;
    };
    P.underFilter = function (st) {
        if (!st) return null;
        for (var i = 0; i < this.liste.length; i++) {
            var gg = this.liste[i];
            if (gg.paa === st && gg.kan.holder && this.synlig(gg) && this.baerer !== gg) return gg;
        }
        return null;
    };
    /* Det glas, tragten tr drypper ned i, eller null */
    P.underTragt = function (tr) {
        return this.underFilter(this.filterstativ(tr));
    };

    /* Glasset stilles paa stativets fod under tragten (moede) */
    P.stilUnderTragt = function (gg, st) {
        var der = this.underFilter(st);
        if (der && der !== gg) { this.besked("Der står allerede " + der.titel + " under tragten."); return false; }
        var ok = this.paaPlade(gg, st);
        if (ok) {
            this.besked(stor(gg.titel) + " står under tragten.");
            this.haendelse("underTragt", { til: gg, stativ: st });
            this.aendret("underTragt");
        }
        return ok;
    };

    /* Stilkens spids paa tegnebordet */
    P.filterSpids = function (tr) {
        var sp = tr.type.filter.spids;
        return NK.tilVerden(tr.p, tr.anker, sp.x, sp.y);
    };

    /* Den vaeske, filteret holder tilbage (mL): papiret og filterkagen */
    P.filterHolder = function (tr) {
        var f = tr.type.filter, fast = 0;
        [tr.indhold, tr.lag, tr.fase2].forEach(function (o) {
            if (!o) return;
            Stof.faste(o).forEach(function (x) { fast += x.umol * ((x.stof && x.stof.M) || 0) * 1e-6; });
        });
        return f.papir + f.kage * fast;
    };

    /* mL vaeske gennem filteret: den nederste fase foerst, og det faste
       bliver. Giver en liste af portioner, én pr. fase, saa hver kan
       haeldes i for sig (en heptanfase er stadig heptan paa den anden side) */
    function gennemFilter(tr, mL) {
        var ud = [], rest = mL;
        var faser = B.faser(tr).slice().reverse();
        faser.forEach(function (f) {
            var o = f.o;
            if (rest <= 1e-9 || !o || o.V <= 1e-9) return;
            /* Laget i vandet er vand */
            if (o === tr.indhold && tr.lag) { Stof.bland(o, tr.lag); tr.lag = null; tr.lagBund = false; }
            var faste = Stof.faste(o).map(function (x) { return { navn: x.navn, n: o.n[x.navn] }; });
            faste.forEach(function (x) { delete o.n[x.navn]; });
            var d = Stof.del(o, Math.min(rest, o.V));
            faste.forEach(function (x) { o.n[x.navn] = (o.n[x.navn] || 0) + x.n; });
            rest -= d.V;
            if (d.V > 1e-9) ud.push(d);
        });
        return ud;
    }

    /* Vaesken loeber gennem filteret, til filteret kun holder det, det kan
       suge. effekter: draaberne fra stilken og pytten (ikke under et
       tidsspring, P.fysik) */
    P.opdaterFilter = function (tr, dt, effekter) {
        var f = tr.type.filter, V = B.volumen(tr), hold = this.filterHolder(tr);
        var foer = tr.drypper;
        tr.drypper = false;
        /* Det begynder foerst at dryppe igen, naar der er lidt at dryppe
           med: filterkagen bliver lettere, mens det sidste traekkes ud af
           den, og uden den lille rest ville den dryppe og holde op i
           hvert billede */
        if (V <= hold + (foer ? 1e-4 : 0.05)) {
            if (foer) { this.haendelse("filtreret", { fra: tr }); this.aendret("filtreret"); }
            /* Et nyt spild er et nyt uheld, foerst naar filteret har
               holdt op med at dryppe */
            tr.spildUheld = false;
            return;
        }
        var c = this.underTragt(tr), mig = this;
        /* Under et tidsspring drypper det kun ned i et glas: en pyt og et
           uheld hoerer til det, der sker, mens man ser paa */
        if (!c && effekter === false) return;
        /* Farten falder, naar der kun er lidt tilbage over det, filteret
           holder: det sidste siver */
        var mL = Math.min(V - hold, f.gennem * dt * (0.4 + 0.6 * NK.klamp((V - hold) / 10, 0, 1)));
        var portioner = gennemFilter(tr, mL);
        if (!portioner.length) return;
        portioner.forEach(function (d) { if (c) B.haeldI(c, d, true); });
        tr.drypper = true;
        if (!foer) { this.haendelse("filtrerer", { til: c, fra: tr }); this.aendret("filtrerer"); }
        if (c) this.tjekOverloeb(c);
        else portioner.forEach(function (d) { mig.filterSpild(tr, d); });
        if (effekter === false) return;
        /* Draaber fra stilken - kun til oejet; vaesken er allerede i glasset */
        tr.drypUr -= dt;
        if (tr.drypUr <= 0) {
            tr.drypUr = 0.18;
            var sp = this.filterSpids(tr);
            var fo = Stof.farve(portioner[0], 1) || Stof.VAND;
            var gulv = c ? (c.niveau !== null && c.niveau !== undefined ? c.niveau : B.aabning(c).y + 6)
                : this.filterFod(tr).y;
            this.draaber.push({ x: sp.x, y: sp.y + 1, vx: 0, vy: 40, rad: 1.8, liv: 1,
                                farve: { r: fo.r, g: fo.g, b: fo.b, a: Math.max(0.5, fo.a || 0.5) }, fysik: true, gulv: gulv });
        }
    };

    /* Stativets fod under stilken */
    P.filterFod = function (tr) {
        var st = this.filterstativ(tr), sp = this.filterSpids(tr);
        if (!st) return { x: sp.x, y: NK.Scene.BORD };
        return { x: sp.x, y: st.p.y - st.anker.y + st.type.plade.y };
    };

    /* Det, der drypper ned paa stativets fod uden et glas under: en pyt,
       og naar der er en halv mL, et uheld - Kemichael toerrer op */
    P.filterSpild = function (tr, d) {
        var fod = this.filterFod(tr);
        var fo = Stof.farve(d, 1) || Stof.VAND;
        var py = null;
        this.pytter.forEach(function (p) { if (p.filter === tr && p.vaad > 0.05) py = p; });
        if (!py) {
            this.nyPyt(fod.x, 10, { r: fo.r, g: fo.g, b: fo.b, a: 0.8 }, fod.y, d);
            py = this.pytter[this.pytter.length - 1];
            py.filter = tr;
            py.spildt = 0;
            /* En ny pyt, mens det stadig drypper fra det samme uheld, er
               en del af det */
            py.uheld = !!tr.spildUheld;
        }
        py.spildt += d.V;
        py.rxMaal = NK.klamp(10 + py.spildt * 6, 10, 44);
        /* Det er ét uheld, saa laenge filteret drypper: toerrer Kemichael
           op, mens det stadig drypper, bliver det en ny pyt, men ikke et
           nyt uheld (spildUheld nulstilles, naar det holder op) */
        if (py.spildt >= 0.5 && !py.uheld && !tr.spildUheld) {
            py.uheld = true;
            tr.spildUheld = true;
            tr.spildtMaerker = Stof.faremaerker(d);
            tr.spildtFarer = Stof.farer(d);
            /* M40: pytten er lavet et par draaber tidligere */
            this.sidstePyt = { py: py, tid: this.tid };
            this.uheld("spild", tr, "Det drypper ned på stativets fod. Der står ingen skål under tragten.");
        }
    };

    /* ----- Krummer, der springer ud af morteren (K9, tredje session) -----------
       Den gamle sc6.9: »Knuses der meget voldsomt, springer krummer ud af
       morteren, og de er tabt.« Her knuser en tur med pistillen altid
       lige meget, saa det, der er for voldsomt, er at blive ved, naar der
       ikke er mere at knuse (spring.over paa morterens type). 1-2 krummer
       pr. tur, spring.gram hver: de forlader morteren (massen er vaek, og
       fedtet i dem med) og lander paa bordet mellem skaarene, hvor de
       fejes op. c.sprunget taeller dem, og forsoeget kan spoerge. */
    P.springKrummer = function (c) {
        var sp = c.type.spring, S = NK.Scene, mig = this;
        c.sprunget = c.sprunget || 0;
        if (c.sprunget >= sp.maks) return 0;
        var n = Math.min(sp.maks - c.sprunget, Math.random() < 0.5 ? 1 : 2);
        var o = B.samlet(c), fast = Stof.faste(c.indhold).filter(function (f) { return f.stof && f.stof.gram; });
        if (!fast.length) return 0;
        /* Det, der er mest af (krummerne), springer */
        fast.sort(function (a, b) { return b.umol - a.umol; });
        var f = fast[0], a = B.aabning(c);
        var fjern = Math.min(f.umol, n * sp.gram * 1e6);
        Stof.tilsaet(c.indhold, f.navn, -fjern);
        for (var i = 0; i < n; i++) {
            var retning = Math.random() < 0.5 ? -1 : 1;
            this.skaar.push({ x: a.x + retning * 20, y: a.y - 4, vx: retning * r(60, 200), vy: -r(150, 320), a: r(0, 6.28), va: r(-10, 10),
                              pts: skaarForm(r(1.8, 2.8)), alfa: 1, hvile: false, gulv: S.BORD + r(-2, Math.min(20, S.DYBDE * 0.4)),
                              farve: f.stof.farve || { r: 226, g: 190, b: 120 }, krumme: true });
        }
        c.sprunget += n;
        if (NK.Lyd && NK.Lyd.knas) NK.Lyd.knas(0.6);
        this.besked(n > 1 ? "To krummer sprang ud af " + c.titel + "." : "En krumme sprang ud af " + c.titel + ".", "advarsel");
        this.haendelse("sprang", { fra: c, antal: n, ialt: c.sprunget, g: fjern * 1e-6 });
        this.aendret("sprang");
        o = null;
        return n;
    };

    /* ----- Branden (K9, tredje session) -----------------------------------------
       Den gamle sc6.9's paaskeaeg: staar heptanfiltratet over en taendt
       braender, antaendes dampene efter lidt tid. Det er ikke heptan, der
       er saerligt, men et brandfarligt oploesningsmiddel over en aaben
       flamme: en fase, hvis oploesningsmiddel er maerket brandfarlig i
       stoftabellen (heptan, hexan, hex-1-en), i et glas, der staar paa en
       taendt braender i antaender sekunder (braenderens type). Saa
       braender det: oploesningsmidlet brænder bort, der kommer roeg og
       sod paa vaeggen bagved, roegalarmen hyler, og det er et uheld
       (slags »brand«), som Kemichael slukker med et brandtaeppe
       (laerer.js, laererBrand). Uden ham braender det ud af sig selv, naar
       der ikke er mere at braende. Soden bliver resten af sessionen. */
    var BRAND_FART = 2;          /* mL oploesningsmiddel, der braender pr. sekund */

    P.brandbar = function (c) {
        if (!c || !c.indhold) return false;
        return B.faser(c).some(function (f) {
            return !!f.sol && f.V > 0.2 && Stof.faremaerker({ V: f.V, n: {}, sol: f.sol }).indexOf("brandfarlig") >= 0;
        });
    };

    P.overFlamme = function (c) {
        var p = c && c.paa;
        return !!(p && p.kan && p.kan.flamme && p.taendt && !p.skjult);
    };

    P.opdaterBrand = function (dt) {
        var mig = this, b = this.brand;
        if (!b) {
            this.beholdere().forEach(function (c) {
                if (mig.brand) return;
                if (mig.overFlamme(c) && mig.brandbar(c)) {
                    c.brandUr = (c.brandUr || 0) + dt;
                    if (c.brandUr >= (c.paa.type.antaender || 1.6)) mig.startBrand(c, c.paa);
                } else c.brandUr = 0;
            });
            return;
        }
        var c = b.glas, o = B.aabning(c);
        b.t += dt;
        if (!b.slukket) {
            b.ild = NK.mod(b.ild, 1, 6, dt);
            /* Oploesningsmidlet braender bort; det, der er oploest i det,
               bliver liggende */
            var f2 = c.fase2;
            if (f2 && f2.sol) {
                f2.V = Math.max(0, f2.V - BRAND_FART * dt);
                if (f2.V < 0.05) {
                    if (B.volumen(c) - f2.V < 0.05) B.inddamp(c);
                    else { f2.V = 0; f2.sol = null; Stof.bland(c.indhold, f2); c.fase2 = null; }
                }
            }
            this.sod = Math.min(1, this.sod + dt * 0.28);
            if (Math.random() < dt * 14) {
                this.dampe.push({ x: o.x + r(-14, 14), y: o.y - r(20, 50), vx: r(-12, 12), vy: -r(30, 60), rad: r(6, 11), liv: 1,
                                  farve: { r: 42, g: 43, b: 46 } });
            }
            /* Braendt ud: der er ikke mere at braende */
            if (!this.brandbar(c) && b.t > 1) { b.slukket = true; b.udbraendt = true; }
        } else {
            b.ild = NK.mod(b.ild, 0, 9, dt);
            b.slukketT += dt;
            if (b.slukketT > 2.5) b.alarm = false;
        }
        if (b.alarm) {
            b.alarmUr -= dt;
            if (b.alarmUr <= 0) { b.alarmUr = 0.45; if (NK.Lyd && NK.Lyd.alarm) NK.Lyd.alarm(); }
        }
        /* Er alt slukket, og har ingen taeppe paa, er branden forbi */
        if (b.slukket && b.ild < 0.01 && !b.taeppe && !b.alarm && !b.venter) this.brand = null;
    };

    P.startBrand = function (c, br) {
        var o = B.aabning(c);
        this.brand = { glas: c, braender: br, t: 0, ild: 0, slukket: false, slukketT: 0, taeppe: null, alarm: true, alarmUr: 0,
                       venter: !!this.laererUheld };
        this.sodSted = { x: o.x, y: o.y - 110 };
        this.ryk = 9;
        if (NK.Lyd && NK.Lyd.sus) NK.Lyd.sus();
        /* uheld sender haendelsen "brand" (med glasset) */
        this.uheld("brand", c, "Dampene over " + c.titel + " er antændt!");
    };

    /* Ilden er slukket (brandtaeppet): braenderen er slukket, og der ryger */
    P.slukBrand = function () {
        var b = this.brand;
        if (!b) return;
        b.slukket = true;
        if (b.braender) b.braender.taendt = false;
        this.ryk = 6;
        var o = B.aabning(b.glas);
        for (var i = 0; i < 22; i++) {
            this.dampe.push({ x: o.x + r(-60, 60), y: o.y - r(0, 40), vx: r(-40, 40), vy: -r(10, 60), rad: r(8, 16), liv: 1,
                              farve: { r: 58, g: 60, b: 64 } });
        }
        if (NK.Lyd && NK.Lyd.dunk) NK.Lyd.dunk();
        this.besked("Ilden er slukket.");
        this.aendret("brand");
    };

    /* Kemichael tager braenderen (og det, der braendte) med sig. Det, der
       staar i konfiskeret, kommer ikke igen ved Start forfra. */
    P.konfisker = function (navne, varigt) {
        var mig = this;
        navne.forEach(function (n) {
            var gg = mig.g[n];
            if (!gg) return;
            mig.frigoer(gg);
            gg.skjult = true;
            if (mig.valgt === n) mig.vaelg(null);
            if (varigt && mig.konfiskeret.indexOf(n) < 0) mig.konfiskeret.push(n);
        });
        this.aendret("konfiskeret");
    };

    P.brandSlut = function () {
        if (!this.brand) return;
        this.brand.taeppe = null;
        this.brand.alarm = false;
        this.brand.venter = false;
    };

    P.tegnBrand = function (ctx, tid) {
        var b = this.brand, o = B.aabning(b.glas);
        if (b.ild > 0.01 && T.tegnIld) T.tegnIld(ctx, o.x, o.y + 2, b.ild, tid);
        var tp = b.taeppe;
        if (tp) NK.Sprites.tegnPositur(ctx, "brandtaeppe", { x: tp.x, y: tp.y, v: tp.v }, { x: 60, y: 4.8 }, tp.landet ? 1 : 0.8, 0.8);
    };

    /* ----- En chip til munden (K9, tredje session) -------------------------------
       Den gamle sc6.9's paaskeaeg: klikkes der paa posen, naar chipsene er
       afvejet, tager en haand en chip. Det er forsoeget, der afgoer,
       HVORNAAR et klik er at spise (side.js, vedKlik); bordet goer det: en
       haand kommer op nedefra, tager én portion (posens spatelGram) og
       gaar ned igen, og det, den tog, er vaek fra posen. Haendelsen »spist«
       giver Kemichael regel 2 paa plakaten (laerer.js). */
    P.spis = function (gg) {
        if (!gg || gg.skjult || !gg.indhold || this.spiseHaand || this.koer.optaget() || (this.laererOptaget && this.laererOptaget())) return false;
        var fast = Stof.faste(gg.indhold);
        if (!fast.length) return false;
        var f = fast[0], sg = gg.spec && gg.spec.spatelGram, g = sg ? r(sg[0], sg[1]) : 0.5;
        var a = B.aabning(gg);
        this.klar = null;
        this.spiseHaand = { t: 0, gg: gg, x: a.x, y: a.y, navn: f.navn, umol: Math.min(f.umol, g * 1e6 / ((f.stof && f.stof.M) || 1)),
                            farve: (f.stof && f.stof.farve) || { r: 226, g: 190, b: 120 }, taget: false };
        return true;
    };

    P.opdaterSpis = function (dt) {
        var h = this.spiseHaand;
        if (!h) return;
        h.t += dt;
        if (!h.taget && h.t >= 0.45) {
            h.taget = true;
            Stof.tilsaet(h.gg.indhold, h.navn, -h.umol);
            if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        }
        if (h.t >= 1) {
            this.spiseHaand = null;
            this.spist = (this.spist || 0) + 1;
            if (NK.Lyd && NK.Lyd.knas) NK.Lyd.knas(1);
            this.besked(this.spist % 3 === 2 ? "Knas, knas." : "Knas.");
            this.haendelse("spist", { fra: h.gg, antal: this.spist });
            this.aendret("spist");
        }
    };

    /* Haanden kommer op nedefra, tager en chip og gaar ned igen */
    P.tegnSpis = function (ctx) {
        var h = this.spiseHaand, S = NK.Scene, t = h.t, hx, hy, e;
        if (t < 0.5) { e = NK.blod(t / 0.5); hx = NK.lerp(h.x - 60, h.x + 6, e); hy = NK.lerp(S.HOEJDE + 80, h.y + 6, e); }
        else { e = NK.blod((t - 0.5) / 0.5); hx = NK.lerp(h.x + 6, h.x + 20, e); hy = NK.lerp(h.y + 6, S.HOEJDE + 100, e); }
        if (h.taget) {
            ctx.save();
            ctx.translate(hx - 16, hy - 26);
            ctx.rotate(0.5);
            ctx.fillStyle = NK.css(h.farve);
            ctx.strokeStyle = "rgba(120, 90, 40, 0.8)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        NK.Sprites.tegnPositur(ctx, "haand", { x: hx, y: hy, v: -0.45 }, { x: 40, y: 46 }, 1, 0.8);
    };

    /* ----- Kurven og boetten (F44) --------------------------------------
       Kurven til snavset udstyr: et tomt glas, en spatel, en glasstav eller
       et termometer, der laegges i den, forsvinder, og et nyt, rent
       eksemplar staar paa dets plads - bygget af opstillingens post, men
       uden indhold. Et glas med noget i skal i affaldet foerst. En spatel
       fra boetten har ingen plads i opstillingen og forsvinder bare. */
    P.iKurv = function (gg, kurv) {
        var mig = this;
        if (B.er(gg) && (B.volumen(gg) > 0.05 || B.fastIalt(gg) > 0.5)) {
            this.besked("Hæld " + gg.titel + " i affaldet først. Kurven er til tomt, snavset udstyr.", "advarsel");
            return false;
        }
        var o = { x: kurv.p.x - kurv.anker.x + kurv.type.b / 2, y: kurv.p.y - kurv.anker.y + 4 };
        var ned = gg.type.sprite ? gg.type.h - gg.anker.y : 0;
        this.koer.start([
            { flyt: gg, til: { x: o.x, y: o.y - 20 - ned, v: gg.type.sprite ? 0.25 : -1.3 }, tid: 0.45, loeft: 30 },
            { flyt: gg, til: { x: o.x, y: o.y + 8 - ned, v: gg.type.sprite ? 0.25 : -1.3 }, tid: 0.2, loeft: 0 },
            { kald: function () { mig.nytRent(gg); } }
        ], "kurv");
        return true;
    };

    P.nytRent = function (gg) {
        var spec = gg.spec, melding = this.vedAendring;
        /* Glasset er vaek, til det nye staar der: bordet melder foerst
           aendringen, naar det er helt igen. Ellers spurgte forsoegets
           udloesere til et glas, der ikke fandtes (Niels 27/12). */
        this.vedAendring = null;
        this.tagUd(gg);
        this.vedAendring = melding;
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.haendelse("kurv", gg);
        if (!spec || spec.ekstra) { this.aendret("kurv"); return null; }
        var ny = {}, n;
        for (n in spec) if (Object.prototype.hasOwnProperty.call(spec, n) && n !== "indhold") ny[n] = spec[n];
        var rent = this.tilfoej(ny);
        this.ordnDybde();
        /* F68: spatlen er skiftet ud med en ren, glasset med et rent */
        this.besked(stor(rent.titel) + " er skiftet ud med " + (rent.type.intetkoen ? "et rent." : "en ren."));
        this.aendret("kurv");
        return rent;
    };

    /* Boetten med spatler: en ny, ren spatel staar op af boetten */
    P.nySpatel = function (bo) {
        this.spatelNr = (this.spatelNr || 1) + 1;
        var top = { x: bo.p.x - bo.anker.x + bo.type.b / 2, y: bo.p.y - bo.anker.y };
        var sp = this.tilfoej({ navn: "spatel_" + this.spatelNr, type: "spatel", titel: "spatlen", ekstra: true,
                                 del: bo.spec && bo.spec.del, p: { x: top.x - 2, y: top.y + 24, v: -Math.PI / 2 + 0.12 } });
        sp.hjem = kopi(sp.p);
        this.tilFront(sp);
        this.aendret("spatel");
        return sp;
    };

    P.foersteMed = function (egenskab) {
        for (var i = 0; i < this.liste.length; i++) if (this.liste[i].kan[egenskab] && this.synlig(this.liste[i])) return this.liste[i];
        return null;
    };

    /* ----- Handlingerne ------------------------------------------------------- */

    /* Beholderen loeber over: det overskydende sproejter ud og bliver en pyt */
    P.tjekOverloeb = function (c) {
        if (c.kan.draabe) return this.draabeLoeberOver(c);
        var ud = B.overloeb(c);
        if (!ud) return false;
        var o = B.aabning(c);
        var fo = Stof.farve(ud, c.type.vejlaengde) || Stof.VAND;
        var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.8 };
        for (var i = 0; i < 18; i++) {
            this.draaber.push({ x: o.x + r(-8, 8), y: o.y + 2, vx: r(-120, 120), vy: -r(40, 160), rad: r(1.4, 2.6), liv: 1, farve: farve, fysik: true });
        }
        this.nyPyt(o.x, c.type.maks < 30 ? 44 : 70, farve, undefined, ud);
        c.spildtMaerker = Stof.faremaerker(ud);
        c.spildtFarer = Stof.farer(ud);
        this.uheld("overloeb", c, c.titel + " løber over.");
        return true;
    };

    /* y: underlaget (bordet, hvis det udelades). o: det, der loeb ud - saa
       ved pytten, om der er noget i den, der damper (K6), og hvilken
       farve den har (F115). vej: en fast tykkelse (se pytFarve) */
    P.nyPyt = function (x, rx, farve, y, o, vej) {
        var S = NK.Scene;
        var fo = pytFarve(o, vej);
        if (fo) farve = { r: fo.r, g: fo.g, b: fo.b, a: farve && farve.a !== undefined ? farve.a : 0.8 };
        var py = { x: NK.klamp(x, 120, S.BREDDE - 120), rx: 8, rxMaal: rx, farve: farve, vaad: 1 };
        if (y !== undefined) py.y = y;
        py.damp = o ? pytDamp(o) : null;
        py.plet = o ? pytPlet(o) : null;
        this.pytter.push(py);
        if (this.pytter.length > 6) this.pytter.shift();
        /* M40: uheldet i samme billede tager den med i sit oejeblik */
        this.sidstePyt = { py: py, tid: this.tid };
        return py;
    };

    /* ----- Pyttens farve (F115) ---------------------------------------------
       Pyttens farve er det, der loeb ud (o) - ikke glassets farve, set
       gennem glasset. Foer var 0,02 M permanganat fra en flaske en sort
       pyt, fordi flaskens lysvej er 1,5.

       Tykkelsen er et modelbillede (Niels' valg 26. september): en pyt
       ses hoejst gennem PYT_VEJ, et reagensglas, og gennem mindre, naar
       den samlede absorbans ellers ville blive over PYT_A - saa den
       aldrig bliver sort. Permanganat er lilla (gennem 0,1), brommet og
       sb2.4's stamoploesning er orange, og CuSO4 er blaa. En rigtig pyt
       er omkring 1 mm (0,1), men saa blev alt andet end permanganat
       naesten hvidt, og man kunne ikke se, hvad der var spildt. Et
       farveloest stof giver vaeskens egen tone som foer, saa en pyt af
       vand eller en farveloes oploesning er uaendret.

       Farven afhaenger af koncentrationen og ikke af, hvor meget der loeb
       ud: en portion under Stof.farve's 0,01 mL (et billede af filterets
       dryp) ses som 1 mL af det samme. vej: en fast tykkelse i stedet
       (draaberne paa folien er deres egen, K10). Uden o bruges kalderens
       farve (vandet fra et glas med gas, flammen, der slukkes). Draaberne
       i luften beholder glassets farve - de er ikke et lag. */
    var PYT_VEJ = 1, PYT_A = 5;
    function pytFarve(o, vej) {
        if (!o || !o.n || !(o.V > 1e-9)) return null;
        var p = o;
        if (o.V <= 0.01) {
            p = Stof.kopi(o);
            Object.keys(p.n).forEach(function (s) { p.n[s] = p.n[s] / o.V; });
            p.V = 1;
        }
        if (vej === undefined) {
            var A = Stof.absorbans(p, PYT_VEJ);
            vej = A > PYT_A ? PYT_VEJ * PYT_A / A : PYT_VEJ;
        }
        return Stof.farve(p, vej);
    }

    /* ----- Brom paa bordet (K6, sc2.6's paaskeaeg) -----------------------------
       En pyt husker, om der var et flygtigt stof i det, der loeb ud (damp
       i stoftabellen, over DAMP_MIN): saa stiger der dampe op af den, til
       den er uskadeliggjort eller toerret op, som i den gamle sc2.6. Et
       stinkskab, der suger, tager dampene; uden for skabet breder de sig.
       Laereren sproejter natriumthiosulfat paa, foer han toerrer op
       (proevebord/js/laerer.js): Br2 + 2 S2O3²⁻ -> 2 Br⁻ + S4O6²⁻, saa den
       orange farve gaar, og dampene holder op (neutraliserPyt). En pyt
       uden damp er, som den altid har vaeret. */
    function pytDamp(o) {
        var bedst = null;
        if (!o || !o.n || !(o.V > 1e-6)) return null;
        Object.keys(o.n).forEach(function (navn) {
            var s = Stof.STOFFER[navn];
            if (!s || !s.damp) return;
            var c = Stof.konc(o, navn);
            if (c > DAMP_MIN && (!bedst || c > bedst.c)) bedst = { stof: navn, c: c, farve: s.damp };
        });
        return bedst;
    }

    /* ----- En plet, der bliver (K8, sc8.6's paaskeaeg) -----------------------
       Permanganat gaar aldrig helt af: et stof med plet i stoftabellen, der
       er i pytten over PLET_MIN, efterlader en plet, naar pytten er toerret
       op (toerAlt, toerOp), og den bliver staaende resten af sessionen -
       ogsaa efter Start forfra, som i den gamle sc8.6. En pyt uden er, som
       den altid har vaeret. */
    var PLET_MIN = 1;         /* mM */
    var PLETTER_MAKS = 8;
    function pytPlet(o) {
        var bedst = null;
        if (!o || !o.n || !(o.V > 1e-6)) return null;
        Object.keys(o.n).forEach(function (navn) {
            var s = Stof.STOFFER[navn];
            if (!s || !s.plet) return;
            var c = Stof.konc(o, navn);
            if (c > PLET_MIN && (!bedst || c > bedst.c)) bedst = { stof: navn, c: c, farve: s.plet };
        });
        return bedst ? bedst.farve : null;
    }

    /* En pyt er toerret op: har den en plet, bliver pletten (toerAlt og
       elevens koekkenrulle, toerOp) */
    P.efterladPlet = function (py) {
        if (!py || !py.plet) return;
        this.pletter = this.pletter || [];
        this.pletter.push({ x: py.x, y: py.y, rx: Math.max(10, (py.rxMaal || py.rx) * 0.75), farve: py.plet,
                            buret: py.buret ? py.buret.navn : null });
        while (this.pletter.length > PLETTER_MAKS) this.pletter.shift();
    };

    /* De pytter, der stadig damper */
    P.pytterMedDamp = function () {
        return this.pytter.filter(function (py) { return py.damp && py.vaad > 0.05 && (py.neutral || 0) < 1; });
    };

    /* Pytten uskadeliggoeres: u fra 0 til 1. Farven gaar fra brommets mod
       en blegere tone, og ved 1 damper den ikke mere */
    P.neutraliserPyt = function (py, u) {
        if (!py) return;
        u = NK.klamp(u, 0, 1);
        if (!py.farve0) py.farve0 = py.farve;
        var f0 = py.farve0, mod = { r: 214, g: 226, b: 222 };
        py.neutral = Math.max(py.neutral || 0, u);
        py.farve = { r: Math.round(f0.r + (mod.r - f0.r) * py.neutral), g: Math.round(f0.g + (mod.g - f0.g) * py.neutral),
                     b: Math.round(f0.b + (mod.b - f0.b) * py.neutral), a: f0.a };
        if (py.neutral >= 1) py.damp = null;
        /* M40: oejeblikket husker, at pytten blev gjort uskadelig */
        var m = py.oejeblik && this.oejeblik ? this.oejeblik[py.oejeblik] : null;
        if (m && m.pyt) m.pyt.neutral = py.neutral;
    };

    function sproejt(f, x, y, farve, n, gulv) {
        for (var i = 0; i < n; i++) {
            f.draaber.push({ x: x + r(-4, 4), y: y, vx: r(-240, 240), vy: -r(120, 360), rad: r(1.6, 3), liv: 1, farve: farve, fysik: true, gulv: gulv });
        }
    }

    /* Hvor meget der skvulper ud af et aabent glas, der rystes for
       voldsomt. En tiendedel: nok til et uheld og en pyt paa bordet, men
       ikke nok til at forsoeget er tabt. Rystes der videre, sker det
       igen. */
    var SKVULP = 0.1;

    /* Et aabent glas blev rystet saa voldsomt, at indholdet sproejtede ud.
       tekst: beskeden, hvis uheldet har en anden grund end rystningen */
    P.spild = function (gg, slags, tekst) {
        this.holdt = null;
        this.baerer = null;
        this.slipMaal = null;
        this.spildTid = 0;
        this.uro = 0;
        this.musFart = 0;
        this.vold = 0;
        var fo = B.farve(gg) || Stof.VAND;
        var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.85 };
        var a = B.aabning(gg);
        var V = B.volumen(gg);
        var tabt = B.udtag(gg, V * SKVULP);
        var del = V > 0 ? tabt.V / V : 0;
        sproejt(this, a.x, a.y, farve, Math.max(8, Math.round(26 * (0.4 + del * 6))));
        this.nyPyt(gg.p.x, (gg.type.maks < 30 ? 56 : 66) * NK.klamp(0.5 + del * 5, 0.5, 1), farve, undefined, tabt);
        gg.spildtMaerker = Stof.faremaerker(tabt);
        gg.spildtFarer = Stof.farer(tabt);
        this.koer.start([NK.Koer.hjemTil(gg, 0.6, 20)], "hjem");
        this.uheld(slags || "spild", gg, tekst || "Det skvulpede ud. En tiendedel røg på bordet.");
    };

    /* ----- Et glas, der er for varmt at tage i (K3) ------------------------
       Et glas, der har staaet paa en varmeplade, ser ud praecis som et
       koldt. Tager man det alligevel, rykker haanden, og der skvulper lidt
       ud - det samme uheld som en for voldsom rystning, bare med en anden
       grund. Det er dét, den gamle sc2.7 kaldte »varmt«.

       Graensen er forsoegets valg (NK.BORD_VALG.varmGraense i °C), ikke en
       regel i motoren: i et forsoeg, hvor reagensglassene loeftes ind og ud
       af et varmt vandbad, ville reglen staa i vejen, og dér lader man den
       vaere. sc2.7 saetter den til 50 som den gamle. Kun et glas med vaeske
       i kan vaere for varmt - et tomt glas er ikke sjovt, og et termometer
       skal man kunne tage op. */
    P.forVarm = function (gg, egenGraense) {
        /* P10: holderen spoerger med sin egen graense; uden er det
           forsoegets, som foer */
        var graense = egenGraense === undefined ? this.valg.varmGraense : egenGraense;
        if (!graense || !gg || !gg.kan.holder || !gg.indhold) return false;
        /* K9: varmToer - ogsaa et toert glas med noget i, der har staaet
           paa pladen: petriskaalen med fedtet efter inddampningen. Glas
           husker varme laenge. */
        var med = B.volumen(gg) > 0.5 || (!!this.valg.varmToer && B.toerstof(gg) > B.TOER_MIN);
        return med && gg.indhold.T > graense;
    };

    /* Haanden rykker til, glasset bliver staaende, og der skvulper ud */
    P.varmtGlas = function (gg) {
        this.holdt = null;
        this.klar = null;
        this.genvejMaal = null;
        var tekst = "Av! " + stor(gg.titel) + " er over " + String(this.valg.varmGraense).replace(".", ",") + " °C.";
        /* K9: et toert glas skvulper ikke: haanden rykker til, og det
           lander, hvor det stod. Der er intet at toerre op (intetSpildt) */
        if (B.volumen(gg) <= 0.5) {
            this.baerer = null;
            this.slipMaal = null;
            gg.intetSpildt = true;
            this.koer.start([NK.Koer.hjemTil(gg, 0.4, 16)], "hjem");
            if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
            this.uheld("varmt", gg, tekst);
            return;
        }
        gg.p.x += 7;
        gg.p.y -= 14;
        gg.p.v = 0.1;
        this.spild(gg, "varmt", tekst);
    };

    /* Massen af det, der staar paa vaegten (glas og indhold) */
    P.masseePaa = function (vaegt) {
        var m = 0;
        this.liste.forEach(function (gg) { if (gg.paa === vaegt && !gg.skjult) m += B.masse(gg); });
        return m;
    };

    P.vaegtTekst = function (vaegt) {
        var m = this.masseePaa(vaegt) - (vaegt.tara || 0);
        var d = (vaegt.spec && vaegt.spec.decimaler) || 2;
        if (Math.abs(m) < 0.5 * Math.pow(10, -d)) m = 0;
        return (m < 0 ? "−" : "") + Math.abs(m).toFixed(d).replace(".", ",") + " g";
    };

    /* Fast stof haeldes fra en toer beholder (vejebaaden) i c */
    P.haeldFast = function (gg, c) {
        var mig = this;
        var liste = Stof.faste(gg.indhold);
        if (!liste.length) return false;
        if (this.aaben(c)) this.vaelg(c.navn);
        this.koer.start([
            { flyt: gg, til: function () { return B.haeldPositur(gg, c, 10); }, tid: 0.6, loeft: 30 },
            { tid: 0.6, hver: function () {
                if (Math.random() < 0.7) {
                    var tud = B.tudVerden(gg), f = liste[Math.floor(Math.random() * liste.length)];
                    mig.draaber.push({ x: tud.x + r(-3, 3), y: tud.y, vx: r(-8, 8), vy: r(20, 60), rad: 1.5, liv: 1, farve: f.stof.farve || { r: 230, g: 230, b: 230 }, korn: true, c: c });
                }
            } },
            { kald: function () {
                var gram = 0;
                liste.forEach(function (f) {
                    B.tilsaetFast(c, f.navn, f.umol);
                    Stof.tilsaet(gg.indhold, f.navn, -f.umol);
                    gram += f.umol * ((f.stof && f.stof.M) || 0) * 1e-6;
                });
                mig.haendelse("fast", { til: c, fra: gg, g: gram });
                mig.aendret("fast");
            } },
            NK.Koer.hjemTil(gg, 0.6, 30)
        ], "haeld");
        return true;
    };

    /* Podetraaden dyppes i c og tager en draabe med */
    P.dyp = function (gg, c) {
        var mig = this;
        if (B.volumen(c) < 0.05) return false;
        if (this.aaben(c)) this.vaelg(c.navn);
        var o = B.aabning(c);
        var dyb = Math.min(gg.type.laengde - 20, c.type.h * 0.5);
        this.koer.start([
            { flyt: gg, til: function () { return { x: o.x, y: o.y - (gg.type.laengde - dyb), v: 0.1 }; }, tid: 0.5, loeft: 30 },
            { tid: 0.3 },
            { kald: function () {
                gg.last = B.udtag(c, 0.02);
                gg.lastFarve = Stof.farve(gg.last, 3) || Stof.VAND;
                mig.haendelse("dyppet", { fra: c });
            } },
            NK.Koer.hjemTil(gg, 0.6, 30)
        ], "dyp");
        return true;
    };

    /* Flammeproeve: draaben i podetraadens oeje holdes ind i flammen. Farven
       er stoffernes egen (flamme i stoftabellen), vejet efter maengde. */
    P.flammeproeve = function (gg, br) {
        var mig = this;
        if (!gg.last) return false;
        if (!br.taendt) { this.besked("Brænderen er ikke tændt."); return false; }
        var t = br.type, fx = br.p.x - br.anker.x + t.flammePunkt.x, fy = br.p.y - br.anker.y + t.flammePunkt.y;
        var o = gg.last, sum = 0, fr = 0, fg = 0, fb = 0, navne = [];
        for (var s in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
            var st = Stof.STOFFER[s];
            if (!st || !st.flamme || o.n[s] <= 0) continue;
            sum += o.n[s]; fr += st.flamme.r * o.n[s]; fg += st.flamme.g * o.n[s]; fb += st.flamme.b * o.n[s];
            navne.push(s);
        }
        var farve = sum > 0 ? { r: fr / sum, g: fg / sum, b: fb / sum } : null;
        this.koer.start([
            { flyt: gg, til: { x: fx + 2, y: fy - 22 - gg.type.laengde + 14, v: 0.35 }, tid: 0.5, loeft: 20 },
            { kald: function () {
                br.flammeFarve = farve;
                br.flammeStyrke = farve ? 1 : 0;
                br.flammeUr = 3;
                mig.besked(farve ? "Flammen skifter farve." : "Flammen skifter ikke farve.");
                mig.haendelse("flammeproeve", { stoffer: navne, farve: farve });
            } },
            { tid: 2.0 },
            { kald: function () { gg.last = null; gg.lastFarve = null; mig.aendret("flamme"); } },
            NK.Koer.hjemTil(gg, 0.6, 30)
        ], "flamme");
        return true;
    };

    /* Haeldning fra gg til c. mL = 0: alt */
    P.haeld = function (gg, c, mL) {
        var mig = this;
        var V = B.volumen(gg);
        if (V < 0.05 && B.fastIalt(gg) > 0.5) return this.haeldFast(gg, c);
        if (V < 0.05) { this.besked(gg.titel + " er tom."); return false; }
        mL = Math.min(V, mL || V);
        var tid = Math.min(1.6, 0.5 + mL * 0.03);
        var givet = 0, loebOver = false;
        var farve = B.farve(gg) || Stof.VAND;
        if (this.aaben(c)) this.vaelg(c.navn);
        this.koer.start([
            { flyt: gg, til: function () { return B.haeldPositur(gg, c); }, tid: 0.75, loeft: 40 },
            { kald: function () { if (NK.Lyd && NK.Lyd.haeld) NK.Lyd.haeld(tid); } },
            { tid: tid, hver: function (t) {
                var nu = mL * t;
                if (!loebOver && nu > givet) {
                    B.haeldI(c, B.udtag(gg, nu - givet), true);
                    if (mig.tjekOverloeb(c)) loebOver = true;
                }
                givet = nu;
                var tud = B.tudVerden(gg), o = B.aabning(c);
                mig.straale = { fra: tud, til: { x: o.x, y: c.niveau === null || c.niveau === undefined ? o.y + 60 : c.niveau }, farve: farve, bredde: gg.type.maks > 100 ? 3 : 2 };
            } },
            { kald: function () {
                mig.straale = null;
                mig.haendelse("haeldt", { fra: gg, til: c, mL: givet, loebOver: loebOver });
                mig.aendret("haeldt");
            } }
        ].concat(this.svaevVed(gg, c)), "haeld");
        return true;
    };

    /* Alt haeldes i affaldsdunken eller vasken.
       F89: fast stof falder som korn og loeber ikke som vaeske. Et glas med
       kun pulver i fik foer en straale i vandets farve, fordi farven faldt
       tilbage paa Stof.VAND, naar der ingen vaeske var. Et glas med begge
       dele goer nu begge dele.
       Straalen og kornene stopper desuden ved aabningen (+4) og ikke tredive
       enheder nede: dunken har laag, og straalen loeb derfor ned foran den
       hen over etiketten, som om der blev haeldt ved siden af. */
    P.toemI = function (gg, c) {
        var mig = this;
        if (B.tom(gg)) return false;
        var harVaeske = B.volumen(gg) > 0.05;
        var farve = harVaeske ? (B.farve(gg) || Stof.VAND) : null;
        var tid = Math.min(1.5, 0.4 + (harVaeske ? B.volumen(gg) : B.fastIalt(gg) * 0.5) * 0.02);
        var o = B.aabning(c);
        var over = c.kan.vask ? 40 : 24;
        var vaek = null, korn = [];
        this.koer.start([
            { flyt: gg, til: function () { return B.haeldPositur(gg, c, over); }, tid: 0.75, loeft: 40 },
            { kald: function () {
                if (NK.Lyd && NK.Lyd.haeld) NK.Lyd.haeld(tid);
                vaek = B.udtagAlt(gg);
                /* Kun det faste stof, der er nok af til at ses: Stof.faste
                   svarer ogsaa med et fnug paa nul (et bundfald, der lige
                   er gaaet i oploesning igen) */
                korn = Stof.faste(vaek).filter(function (f) { return f.umol > 0.5; });
            } },
            { tid: tid, hver: function () {
                var tud = B.tudVerden(gg);
                if (farve) mig.straale = { fra: tud, til: { x: o.x, y: o.y + 4 }, farve: farve, bredde: 2.5 };
                for (var n = 0; n < 2 && korn.length; n++) {
                    var f = korn[(Math.random() * korn.length) | 0];
                    mig.draaber.push({ x: tud.x + r(-4, 4), y: tud.y, vx: r(-10, 10), vy: r(10, 45), rad: 1.5, liv: 1,
                        farve: f.stof.farve || { r: 230, g: 230, b: 230 }, korn: true, fysik: true, gulv: o.y + 4 });
                }
            } },
            { kald: function () {
                mig.straale = null;
                mig.haendelse(c.kan.vask ? "vask" : "affald", { fra: gg, til: c, indhold: vaek });
                mig.aendret("affald");
            } },
            NK.Koer.hjemTil(gg, 0.8, 40)
        ], "affald");
        return true;
    };

    function flereDraaber(gg) {
        /* K10: set ovenfra er flasken i haanden, til man klikker ved siden af */
        if (NK.Scene.PLAN === "ovenfra") return "Klik på et felt for en dråbe dér, eller på pilen for én mere i det samme. Klik ved siden af, når " + gg.titel + " skal tilbage.";
        return "Klik på pilen ved " + gg.titel + " for en dråbe mere, eller træk den væk.";
    }

    /* Én draabe fra draabeflasken. Flasken bliver haengende, saa der kan
       dryppes igen med et klik; det siger beskeden efter den foerste. */
    P.draabe = function (gg, c) {
        var mig = this;
        if (B.volumen(gg) < 0.05) { this.besked(gg.titel + " er tom."); return false; }
        if (this.aaben(c)) this.vaelg(c.navn);
        function dryp() {
            var tip = NK.tilVerden(gg.p, gg.anker, gg.anker.x, gg.anker.y);
            var d = Stof.del(gg.indhold, DRAABE);
            var fo = Stof.farve(d, 3) || Stof.VAND;
            mig.draaber.push({ x: tip.x, y: tip.y + 2, vx: 0, vy: 30, rad: 3.2, liv: 1, farve: { r: fo.r, g: fo.g, b: fo.b, a: fo.a }, c: c, opl: d });
            if (NK.Lyd && NK.Lyd.plip) NK.Lyd.plip();
            gg.svaev = { maal: c, ur: Infinity };
            /* K10: set ovenfra er flasken stadig i haanden: et klik paa et
               andet felt drypper dér, og et klik ved siden af sender den
               hjem (ned), som i den gamle sc2.5 */
            if (NK.Scene.PLAN === "ovenfra") mig.klar = gg.navn;
        }
        /* draaber: 4 paa flaskens post giver fire draaber for hvert klik, til
           en vejledning, der skal bruge mange (kemiol_mohr). Ellers én */
        var flere = [];
        for (var i = 1; i < (gg.spec && gg.spec.draaber || 1); i++) flere.push({ tid: 0.16 }, { kald: dryp });
        if (gg.svaev && gg.svaev.maal === c && !this.koer.optaget()) { dryp(); if (flere.length) this.koer.start(flere, "dryp"); return true; }
        this.koer.start([
            { flyt: gg, til: function () { return B.overAabning(gg, c, 0, -26, Math.PI); }, tid: 0.6, loeft: 30 },
            { tid: 0.15 },
            { kald: function () { dryp(); mig.besked(flereDraaber(gg)); } }
        ].concat(flere), "dryp");
        return true;
    };

    P.draabeLander = function (dr) {
        var c = dr.c;
        B.haeldI(c, dr.opl);
        if (c.kan.draabe) c.plask = 1;
        this.tjekOverloeb(c);
        /* K8: en draabe, mens burettens hane er aaben, er en del af
           straalen og faar ingen groen tekst; knappen Draabe faar */
        this.haendelse(dr.buret && !dr.enkelt ? "buretDraabe" : "dryppet", { til: c, fra: dr.buret || null, mL: dr.opl ? dr.opl.V : 0 });
        this.aendret("dryp");
    };

    /* En sjat vand fra sproejteflasken */
    /* maengde: mL i én sproejtning (standard SPROEJT); en stor maengde
       tager lidt laengere tid (F29, »fyld op til«) */
    P.sproejt = function (gg, c, maengde) {
        var mig = this;
        if (B.volumen(gg) < 0.05) { this.besked(gg.titel + " er tom."); return false; }
        var mL = Math.min(maengde > 0 ? maengde : SPROEJT, B.volumen(gg)), givet = 0, loebOver = false;
        var tid = NK.klamp(mL / 12, 0.8, 3);
        if (this.aaben(c)) this.vaelg(c.navn);
        this.koer.start([
            { flyt: gg, til: function () { return B.overAabning(gg, c, -12, -34, 0.55); }, tid: 0.6, loeft: 30 },
            { kald: function () { if (NK.Lyd && NK.Lyd.haeld) NK.Lyd.haeld(tid); } },
            { tid: tid, hver: function (t) {
                var nu = mL * t;
                if (!loebOver && nu > givet) {
                    B.haeldI(c, Stof.del(gg.indhold, nu - givet), true);
                    if (mig.tjekOverloeb(c)) loebOver = true;
                }
                givet = nu;
                var tud = B.tudVerden(gg), o = B.aabning(c);
                mig.straale = { fra: tud, til: { x: o.x, y: c.niveau === null || c.niveau === undefined ? o.y + 60 : c.niveau }, farve: { r: 200, g: 228, b: 245, a: 0.6 }, bredde: 2 };
            } },
            { kald: function () { mig.straale = null; mig.haendelse("haeldt", { fra: gg, til: c, mL: givet, loebOver: loebOver }); mig.aendret("sproejt"); } }
        ].concat(this.svaevVed(gg, c, { dx: -12, dy: -44, v: 0.55 })), "sproejt");
        return true;
    };

    /* Spatlen tager en spatelspids fra pulverglasset. En fuld spatel kan
       ikke tage mere: den skal gives til et glas foerst. */
    P.fyldSpatel = function (sp, jar) {
        if (sp.last) { this.besked("Spatlen er fuld. Træk den hen over et glas."); return false; }
        if (!Stof.faste(jar.indhold).length) { this.besked(jar.titel + " er tomt."); return false; }
        this.koer.start(this.fyldTrin(sp, jar).concat(this.svaevVed(sp, jar, { dx: 10, dy: -18, v: 0.35 })), "spatel");
        return true;
    };

    /* Trinene i at fylde spatlen: hen over pulverglasset, ned og op med en
       spatelspids. Spatlen husker glasset (sp.fraPulver), saa pilen kan
       hente mere derfra. */
    P.fyldTrin = function (sp, jar) {
        var mig = this;
        return [
            { flyt: sp, til: function () { return B.overAabning(sp, jar, 6, 6, 0.55); }, tid: 0.55, loeft: 30 },
            { tid: 0.25 },
            { kald: function () {
                var f = Stof.faste(jar.indhold)[0];
                if (!f) return;
                mig.tjekForurening(sp, jar, f.navn);
                /* K3: spatelGram giver en spatelspids paa et tilfaeldigt
                   antal gram mellem min og maks */
                var sg = jar.spec && jar.spec.spatelGram;
                var umol = sg && f.stof.M ? r(sg[0], sg[1]) / f.stof.M * 1e6 : ((jar.spec && jar.spec.spatelspids) || SPATELSPIDS);
                umol = Math.min(umol, f.umol);
                Stof.tilsaet(jar.indhold, f.navn, -umol);
                sp.last = { navn: f.navn, umol: umol, farve: f.stof.farve || { r: 230, g: 230, b: 230 } };
                sp.fraPulver = jar;
                mig.haendelse("spatel", { fra: jar, stof: f.navn });
                mig.aendret("spatel");
            } }
        ];
    };

    /* ----- F55: en brugt spatel i et andet stof -----------------------------
       En spatel husker de stoffer, den har vaeret i (sp.snavs: [{ stof,
       titel }]). Stikkes den i et pulverglas med et andet stof, er glasset
       forurenet: det husker hvad med (jar.forurenet, samme form), og det
       staar i indholdsbeskrivelsen, naar man klikker paa det (side.js).
       Kemien i glasset aendres ikke (din beslutning). Hændelsen
       "forurenet" giver Kemichael besked. En ren spatel - fra boetten, en
       ny efter kurven, en automatisk (F54) - har ingen snavs. */
    P.tjekForurening = function (sp, jar, stof) {
        var snavs = sp.snavs || [], nye = [];
        jar.forurenet = jar.forurenet || [];
        snavs.forEach(function (s) {
            if (s.stof === stof) return;
            if (!jar.forurenet.some(function (x) { return x.stof === s.stof; })) jar.forurenet.push({ stof: s.stof, titel: s.titel });
            nye.push(s);
        });
        if (!snavs.some(function (s) { return s.stof === stof; })) snavs.push({ stof: stof, titel: jar.titel });
        sp.snavs = snavs;
        if (!nye.length) return false;
        this.haendelse("forurenet", { jar: jar, spatel: sp, med: nye });
        this.aendret("forurenet");
        return true;
    };

    /* »ascorbinsyre (C₆H₈O₆)«: stoffets navn og formel, eller formlen alene */
    function stofNavn(stof) {
        var s = Stof.STOFFER[stof], f = Stof.formel(stof);
        return s && s.dansk && s.dansk !== f ? s.dansk + " (" + f + ")" : f;
    }
    P.stofNavn = stofNavn;

    /* Det, indholdsbeskrivelsen siger om et forurenet pulverglas, eller null */
    P.forureningTekst = function (c) {
        if (!c || !c.forurenet || !c.forurenet.length) return null;
        var navne = c.forurenet.map(function (x) { return stofNavn(x.stof); });
        var liste = navne.length > 1 ? navne.slice(0, -1).join(", ") + " og " + navne[navne.length - 1] : navne[0];
        return "Forurenet med " + liste + " fra en brugt spatel.";
    };

    /* ----- F54: pulverglasset over et glas -----------------------------------
       Slippes et pulverglas over et glas (eller klikkes det og saa glasset),
       kommer en ren spatel selv flyvende fra spatelboetten, tager en
       spatelspids og giver den til glasset. Pulverglasset bliver svaevende
       ved glasset med pilen »En spatelspids mere«, og spatlen hviler i det
       imens. Tages der fat i noget andet, gaar pulverglasset hjem paa
       hylden, og spatlen ryger i kurven til snavset udstyr (din
       beslutning). Det kraever en spatelboette paa bordet: uden den er et
       pulverglas intet slipmaal over et glas, som foer. */
    P.kanFaaSpatel = function (jar) {
        if (jar.svaev && jar.svaev.spatel && this.liste.indexOf(jar.svaev.spatel) >= 0) return true;
        return !!this.foersteMed("spatler");
    };

    P.hentRenSpatel = function () {
        var bo = this.foersteMed("spatler");
        return bo ? this.nySpatel(bo) : null;
    };

    /* Hvor pulverglasset svaever: skraat over glasset, til hoejre for
       aabningen, med bunden lidt over glassets kant */
    P.pulverVed = function (jar, c) {
        var o = B.aabning(c), rc = this.rekt(c, 0), t = jar.type;
        var x = Math.min(o.x + rc.b / 2 + t.b / 2 + 6, NK.Scene.BREDDE - t.b);
        return { x: x, y: o.y - 14 - (t.h - jar.anker.y), v: 0 };
    };

    P.autoSpatel = function (jar, c) {
        var mig = this;
        if (!Stof.faste(jar.indhold).length) { this.besked(stor(jar.titel) + " er tomt."); return false; }
        var sp = jar.svaev && jar.svaev.maal === c ? jar.svaev.spatel : null;
        if (sp && (this.liste.indexOf(sp) < 0 || sp.last || this.baerer === sp)) sp = null;
        var ny = !sp;
        if (!sp) sp = this.hentRenSpatel();
        if (!sp) {
            this.besked("Der er ingen bøtte med rene spatler. Træk en spatel hen over " + jar.titel + ".", "advarsel");
            return false;
        }
        if (jar.svaev && jar.svaev.spatel && jar.svaev.spatel !== sp) this.slipAutoSpatel(jar.svaev.spatel, true);
        sp.autoFor = jar;
        if (this.aaben(c)) this.vaelg(c.navn);
        var trin = [];
        if (!jar.svaev || jar.svaev.maal !== c) {
            trin.push({ flyt: jar, til: function () { return mig.pulverVed(jar, c); }, tid: 0.4, loeft: 12 });
        }
        trin.push({ kald: function () { jar.svaev = { maal: c, ur: Infinity, spatel: sp }; mig.tilFront(jar); mig.tilFront(sp); } });
        if (ny) trin.push({ flyt: sp, til: function () { return B.overAabning(sp, jar, 6, -26, 0.55); }, tid: 0.75, loeft: 40 });
        trin = trin.concat(this.fyldTrin(sp, jar), this.toemTrin(sp, c), [
            { flyt: sp, til: function () { return B.overAabning(sp, jar, 8, 4, 0.6); }, tid: 0.4, loeft: 14 },
            { kald: function () { mig.aendret("svaev"); } }
        ]);
        this.koer.start(trin, "spatel");
        return true;
    };

    /* Den automatiske spatel er brugt: i kurven til snavset udstyr, hvis
       der er en; ellers forsvinder den (den har ingen plads paa bordet).
       Returnerer trinene, saa de kan koeres sammen med pulverglassets
       hjemtur; straks: uden bevaegelse. */
    P.slipAutoSpatel = function (sp, straks) {
        var mig = this;
        if (!sp || this.liste.indexOf(sp) < 0) return [];
        sp.autoFor = null;
        var kurv = this.foersteMed("kurv");
        if (straks || !kurv || this.baerer === sp) {
            if (this.baerer !== sp) { this.tagUd(sp); this.aendret("kurv"); }
            return [];
        }
        var o = { x: kurv.p.x - kurv.anker.x + kurv.type.b / 2, y: kurv.p.y - kurv.anker.y + 4 };
        var ned = sp.type.h - sp.anker.y;
        return [
            { flyt: sp, til: { x: o.x, y: o.y - 20 - ned, v: 0.25 }, tid: 0.55, loeft: 40 },
            { flyt: sp, til: { x: o.x, y: o.y + 8 - ned, v: 0.25 }, tid: 0.2, loeft: 0 },
            { kald: function () {
                /* tagUd slipper koreografien, spatlen er med i; resten af
                   den (pulverglassets hjemtur) skal koere videre */
                var h = mig.koer.handling;
                if (mig.liste.indexOf(sp) >= 0) mig.nytRent(sp);
                if (h && !mig.koer.handling) mig.koer.handling = h;
            } }
        ];
    };

    /* ----- M20: paaskeaegget - hele boetten i glasset -------------------------
       Det skal man ville for at finde: et pulverglas svaever over et glas
       (F54), og der klikkes paa pilen »En spatelspids mere« igen og igen,
       mens spatlen stadig arbejder. Hvert klik er ellers tabt; det syvende
       inden for tre sekunder faar boetten til at vippe og plumpe ned i
       glasset. Glasset skal vaere aabent og bredt nok til den.

       Boetten bliver til stoffet pulverglas(s) i glasset (stoftabel.js, et
       gram-stof med glassets og pulverets masse): den ligger paa bunden,
       oploeses ikke, er én stor kugle med »glas« paa i zoomboblen og
       tegnes liggende paa bunden. Pulveret bliver i den - det er ikke
       kemien i glasset, der skal aendre sig, saa en maaling i det er
       stadig en maaling. Det er et uheld af slagsen »boette« paa boetten,
       saa det staar under Noter; Kemichael kommenterer det og stiller en
       ny boette frem (laerer.js), og glasset ryddes op som alt andet:
       i affaldet, hvor boetten ryger med (stykker). */
    var UTAALMODIG = { klik: 7, sek: 3 };

    P.boetteKan = function (jar, c) {
        if (!jar || !c || !jar.kan.pulver || !c.kan.holder || !c.indhold || !c.type.indre) return false;
        if (c.kan.pulver || c.kan.flaske || c.kan.bad || c.kan.fast || c.kan.opsamler || c.kan.buret || !this.aaben(c) || !this.synlig(c)) return false;
        var x0 = Infinity, x1 = -Infinity;
        c.type.indre.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); });
        /* type er allerede i postens skala (et pulverglas i 1,45, F73) */
        return x1 - x0 >= jar.type.b;
    };

    /* Et klik paa pilen, mens der arbejdes. Sandt, naar boetten faldt. */
    P.utaalmodig = function (sv) {
        var m = sv.svaev && sv.svaev.maal;
        if (!sv.kan.pulver || !this.boetteKan(sv, m)) return false;
        var nu = this.tid;
        var liste = (this.utaalmodigKlik || []).filter(function (t) { return nu - t < UTAALMODIG.sek; });
        liste.push(nu);
        this.utaalmodigKlik = liste;
        if (liste.length < UTAALMODIG.klik) return false;
        this.utaalmodigKlik = [];
        return this.boetteI(sv, m);
    };

    P.boetteI = function (jar, c) {
        var mig = this, sp = jar.svaev && jar.svaev.spatel;
        if (sp) this.slipAutoSpatel(sp, true);
        jar.svaev = null;
        var o = B.aabning(c), s = jar.skala || 1;
        this.koer.start([
            { flyt: jar, til: function () { return { x: o.x + 8 * s, y: o.y - 34 * s, v: 1.9 }; }, tid: 0.3, loeft: 6 },
            { flyt: jar, til: function () { return { x: o.x, y: o.y + 12 * s, v: 2.7 }; }, tid: 0.16, loeft: 0 },
            { kald: function () { mig.boetteLander(jar, c); } }
        ], "boette");
        return true;
    };

    P.boetteLander = function (jar, c) {
        var o = B.aabning(c);
        /* Glasset og pulveret i det: det er det, der nu ligger i glasset */
        var gram = B.masse(jar);
        this.frigoer(jar);
        jar.skjult = true;
        jar.iGlas = c.navn;
        B.tilsaetFast(c, "pulverglas(s)", gram * 1e6);
        if (B.volumen(c) > 0.5) {
            var fo = B.farve(c) || Stof.VAND;
            sproejt(this, o.x, o.y, { r: fo.r, g: fo.g, b: fo.b, a: 0.8 }, 8);
        }
        this.vaelg(c.navn);
        this.uheld("boette", jar, stor(jar.titel) + " faldt ned i " + c.titel + ".");
        /* Uden en laerer paa siden er der ingen til at hente en ny */
        if (!this.laerer) this.genopstil(jar);
        this.aendret("boette");
    };

    /* Spatelspidsen haeldes i glasset */
    P.toemSpatel = function (sp, c) {
        if (!sp.last) return false;
        if (this.aaben(c)) this.vaelg(c.navn);
        this.koer.start(this.toemTrin(sp, c).concat(this.svaevVed(sp, c, { dx: 0, dy: -24, v: -0.5 })), "spatel");
        return true;
    };

    /* Trinene i at give spatelspidsen: hen over glasset og drys den ned.
       Lasten laeses, naar trinene koeres, saa de kan komme lige efter
       fyldTrin. */
    P.toemTrin = function (sp, c) {
        var mig = this, last = null;
        return [
            { flyt: sp, til: function () { return B.overAabning(sp, c, 0, -12, -0.5); }, tid: 0.55, loeft: 30 },
            { tid: 0.5, hver: function (t) {
                last = last || sp.last;
                if (!last) return;
                if (Math.random() < 0.6) {
                    var m = NK.tilVerden(sp.p, sp.anker, sp.type.ske.x, sp.type.ske.y);
                    mig.draaber.push({ x: m.x + r(-3, 3), y: m.y, vx: r(-8, 8), vy: r(20, 60), rad: 1.5, liv: 1, farve: last.farve, korn: true, c: c });
                }
                if (t > 0.9) sp.last = null;
            } },
            { kald: function () {
                if (!last) return;
                B.tilsaetFast(c, last.navn, last.umol);
                sp.last = null;
                mig.haendelse("fast", { til: c, stof: last.navn, umol: last.umol });
                mig.aendret("fast");
            } }
        ];
    };

    /* Pilen ved en tom spatel over et glas: spatlen henter selv en
       spatelspids i det pulverglas, den sidst tog fra, og kommer tilbage
       og giver den til glasset. */
    P.pulverAtHente = function (sp) {
        var jar = sp.fraPulver;
        if (!jar || this.liste.indexOf(jar) < 0 || !this.synlig(jar) || this.baerer === jar) return null;
        return Stof.faste(jar.indhold).length ? jar : null;
    };

    P.hentOgGiv = function (sp, c) {
        var jar = this.pulverAtHente(sp);
        if (!jar || sp.last) return false;
        if (!Stof.faste(jar.indhold).length) { this.besked(jar.titel.charAt(0).toUpperCase() + jar.titel.slice(1) + " er tomt."); return false; }
        if (this.aaben(c)) this.vaelg(c.navn);
        this.koer.start(this.fyldTrin(sp, jar).concat(this.toemTrin(sp, c), this.svaevVed(sp, c, { dx: 0, dy: -24, v: -0.5 })), "spatel");
        return true;
    };

    /* Glasstaven roerer rundt */
    P.roer = function (gg, c) {
        var mig = this;
        if (B.volumen(c) < 0.1) { this.besked(c.titel + " er tomt."); return false; }
        if (this.aaben(c)) this.vaelg(c.navn);
        var o = B.aabning(c);
        /* Staven gaar ned til lige over bunden (F46) */
        var dyb = Math.min(gg.type.laengde - 30, c.type.h - 12);
        this.koer.start([
            { flyt: gg, til: function () { return { x: o.x, y: o.y - (gg.type.laengde - dyb), v: 0.12 }; }, tid: 0.5, loeft: 30 },
            { kald: function () { mig.roerer = c; } },
            { tid: 1.4, hver: function (t) {
                var oo = B.aabning(c);
                gg.p.x = oo.x + Math.sin(t * 22) * 5;
                gg.p.v = 0.12 + Math.cos(t * 22) * 0.1;
            } },
            { kald: function () { mig.roerer = null; mig.haendelse("roert", { til: c }); mig.aendret("roert"); } },
            NK.Koer.hjemTil(gg, 0.6, 30)
        ], "roer");
        return true;
    };

    /* Termometeret saettes i glasset og bliver der */
    P.maal = function (gg, c) {
        var mig = this;
        if (this.aaben(c)) this.vaelg(c.navn);
        var o = B.aabning(c);
        var dyb = Math.min(gg.type.laengde - 40, c.type.h * 0.6);
        var til = { x: o.x + 5, y: o.y - (gg.type.laengde - dyb), v: 0.1 };
        this.koer.start([
            { flyt: gg, til: til, tid: 0.5, loeft: 30 },
            { kald: function () {
                mig.frigoer(gg);
                gg.i = c;
                gg.rel = { dx: gg.p.x - c.p.x, dy: gg.p.y - c.p.y, v: gg.p.v };
                gg.hjem = kopi(gg.p);
                mig.tilFront(gg);
                mig.haendelse("maalt", { til: c });
                mig.aendret("maalt");
            } }
        ], "maal");
        return true;
    };

    /* ----- Proppen og folien (K5) ------------------------------------------
       Proppen saetter sig i glassets aabning paa samme maade som et
       termometer (gg.i + gg.rel), saa den foelger glasset, naar det
       baeres og rystes. Det er meningen med den: et proppet glas kan
       rystes, uden at der skvulper ud (opdaterRyst), og der kommer intet
       i det, mens den sidder der. Den tages af ved at traekke den ud.

       Folien pakker glasset ind og pakker det ud igen - den samme rulle
       goer begge dele, saa der ikke skal to genstande til det samme. Et
       indpakket glas faar intet lys (lysPaa). */
    P.saetProp = function (gg, c) {
        var mig = this;
        if (!this.aaben(c)) { this.besked("Proppen passer kun i et åbent glas."); return false; }
        if (this.proppet(c)) { this.besked("Der sidder allerede en prop i " + c.titel + "."); return false; }
        var o = B.aabning(c);
        var til = { x: o.x, y: o.y + 3, v: c.p.v };
        this.koer.start([
            { flyt: gg, til: til, tid: 0.35, loeft: 26 },
            { kald: function () {
                mig.frigoer(gg);
                gg.i = c;
                gg.rel = { dx: gg.p.x - c.p.x, dy: gg.p.y - c.p.y, v: gg.p.v - c.p.v };
                gg.hjem = kopi(gg.p);
                mig.tilFront(gg);
                if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
                mig.besked("Proppen sidder i " + c.titel + ".");
                mig.haendelse("proppet", { gg: gg, til: c });
                mig.aendret("prop");
            } }
        ], "prop");
        return true;
    };

    P.folieOm = function (gg, c) {
        var mig = this, paa = !c.folie;
        if (!this.aaben(c)) { this.besked("Folien pakkes om et glas."); return false; }
        var r = this.rekt(c, 0);
        this.koer.start([
            { flyt: gg, til: { x: r.x + r.b / 2 + gg.type.b / 2 + 6, y: r.y + r.h / 2, v: 0 }, tid: 0.35, loeft: 20 },
            { tid: 0.35, hver: function (t) { c.folieVis = paa ? t : 1 - t; } },
            { kald: function () {
                c.folie = paa;
                c.folieVis = paa ? 1 : 0;
                if (NK.Lyd && NK.Lyd.papir) NK.Lyd.papir();
                mig.besked(paa ? stor(c.titel) + " er pakket ind i alufolie." : "Folien er taget af " + c.titel + ".");
                mig.haendelse(paa ? "indpakket" : "udpakket", { gg: gg, til: c });
                mig.aendret("folie");
            } },
            NK.Koer.hjemTil(gg, 0.5, 20)
        ], "folie");
        return true;
    };

    /* Proppen tages af igen - ved et klik paa den, eller ved at traekke
       den ud (startBaer frigoer den som alt andet) */
    P.propAf = function (prop) {
        var c = prop.i;
        this.frigoer(prop);
        this.koer.start([NK.Koer.hjemTil(prop, 0.5, 26)], "hjem");
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.besked("Proppen er taget af" + (c ? " " + c.titel : "") + ".");
        this.haendelse("prop_af", { gg: prop, fra: c });
        this.aendret("prop");
        return true;
    };

    /* Et lukket glas tager ikke imod: genstanden gaar hjem, og grunden
       staar paa scenen - som forsoegets egen regel goer det (bord.regel) */
    P.lukket = function (gg, c, tekst) {
        this.besked(tekst, "advarsel");
        this.koer.start([NK.Koer.hjemTil(gg, 0.6, 30)], "hjem");
        this.aendret("lukket");
        return true;
    };

    /* Koekkenrullen toerrer en pyt op */
    P.toerOp = function (gg, k) {
        var mig = this, py = this.pytter[k];
        if (!py) { this.saetNed(gg, gg.p); return false; }
        var S = NK.Scene;
        this.koer.start([
            { flyt: gg, til: { x: py.x, y: (py.y || S.BORD) - 12, v: 0 }, tid: 0.4, loeft: 10 },
            { tid: 1.0, hver: function (t) {
                gg.p.x = py.x + Math.sin(t * 18) * py.rx * 0.5;
                py.vaad = Math.max(0, 1 - t * 1.1);
            } },
            { kald: function () {
                if (NK.Lyd && NK.Lyd.papir) NK.Lyd.papir();
                mig.efterladPlet(py);
                mig.pytter.splice(mig.pytter.indexOf(py), 1);
                /* F41: det, ingen andre har ryddet op, har eleven */
                Object.keys(mig.haendt).forEach(function (n) {
                    if (n.indexOf("_") > 0 && !mig.opryddet[n]) mig.opryddet[n] = "elev";
                });
                mig.haendelse("toerret", gg);
            } },
            NK.Koer.hjemTil(gg, 0.6, 20)
        ], "toer");
        return true;
    };

    /* Laereren eller siden toerrer alle pytter op. K8: en plet bliver
       (efterladPlet) */
    P.toerAlt = function () {
        var mig = this;
        this.pytter.forEach(function (py) { mig.efterladPlet(py); });
        this.pytter = [];
    };

    /* ----- Tidens gang -------------------------------------------------------- */
    /* Plakatens rektangel paa tegnebordet (F59: maalene kommer fra
       tegning.js, saa Kemichael og proeverne ikke har dem skrevet ind) */
    P.plakatRekt = function () { return plakatRekt(this.plakat); };

    /* F57: uret. Det viser laboratoriets klokkeslaet i minutter siden
       midnat: det rigtige klokkeslaet ved start, plus bordets tid, plus det,
       der er sprunget frem. */
    P.urMinutter = function () {
        return this.urStart + (this.tid + this.sprunget) / 60;
    };

    /* Et klik paa uret: fem minutter gaar. Viserne loeber rundt paa lidt
       over et sekund (SPRING_TID), og imens gaar fysikken i glassene
       hurtigt (fysik i skridt paa hoejst et sekund): temperaturerne naar
       derhen, hvor de skal, fast stof oploeses, og ligevaegtene
       indstiller sig. Kemichael, animationerne og musen gaar i almindelig
       fart. Hændelsen "ventet" kommer, naar springet er slut. */
    var SPRING = 300, SPRING_TID = 1.3;
    P.springTid = function (sek) {
        if (this.spring || this.baerer) return false;
        sek = sek || SPRING;
        this.spring = { rest: sek, fart: sek / SPRING_TID, ialt: sek };
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.besked(sek === SPRING ? "Der går fem minutter." : "Der går " + Math.round(sek / 60) + " minutter.");
        this.aendret("ur");
        return true;
    };

    P.opdaterSpring = function (dt) {
        var s = this.spring;
        if (!s) return;
        var d = Math.min(s.rest, s.fart * dt);
        var n = Math.max(1, Math.ceil(d - 1e-9));
        for (var i = 0; i < n; i++) this.fysik(d / n);
        this.sprunget += d;
        s.rest -= d;
        if (s.rest <= 1e-6) {
            this.spring = null;
            if (this.ur) this.tilsat.push({ x: this.ur.x, y: this.ur.y - this.ur.r, tekst: "+" + Math.round(s.ialt / 60) + " min", liv: TILSAT_LIV });
            this.haendelse("ventet", { sek: s.ialt });
            this.aendret("ur");
        }
    };

    /* Fysikken alene i et skridt paa h sekunder: pladerne, glassenes
       temperatur og kemi og termometrene - uden dampe, bobler, uheld og
       laerer. Gas, der dannes undervejs, er vaek, naar springet er slut. */
    P.fysik = function (h) {
        var mig = this;
        this.liste.forEach(function (gg) {
            if (gg.kan.varmer) mig.pladeT(gg, h);
        });
        this.beholdere().forEach(function (c) {
            B.skridt(c, h, mig.omgivelser(c), mig.reaktioner);
            if (c.indhold.T > B.TEMP.kog) c.indhold.T = B.TEMP.kog;
            c.Tsidst = c.indhold.T;
            var gas = Stof.tapGas(c.indhold);
            for (var navn in gas) if (Object.prototype.hasOwnProperty.call(gas, navn)) mig.gasIalt = (mig.gasIalt || 0) + gas[navn];
        });
        this.liste.forEach(function (gg) {
            if (gg.kan.maaler) mig.opdaterMaaler(gg, h);
            /* K9: filtreringen gaar videre, mens tiden springer */
            if (gg.kan.filter) mig.opdaterFilter(gg, h, false);
        });
    };

    /* Staar genstanden inde i stinkskabet? */
    P.iStinkskab = function (gg) {
        var sk = this.stinkskab;
        if (!sk || !gg) return false;
        var x = gg.p.x - gg.anker.x + (gg.type.sprite ? gg.type.b / 2 : 0);
        return x > sk.x0 && x < sk.x1;
    };

    /* ----- Udsugningen, der kan slukkes (K5, tredje session) ----------------
       Et stinkskab med en kontakt (valg.stinkskab.kontakt) kan slukkes og
       taendes med et klik. Slukket lukker det de dampe ud, det ellers
       suger vaek: fra hvert aabent glas og hver flaske inde i skabet, der
       har et stof med damp (stoftabellens felt damp: dampens farve) i sin
       OEVERSTE fase, stiger dampe op og breder sig i lokalet, og et sloer i
       dampens farve laegger sig over scenen (taage). Har det staaet paa i
       DAMP_UHELD sekunder, er det et uheld af slagsen "dampe" - og en
       laerer, der er koblet paa, loeber ind og taender igen
       (laererUheld). Et proppet eller indpakket glas damper ikke.

       Uden kontakt er skabet taendt, som det altid har vaeret, og intet af
       det her sker: taage er 0, og der tegnes intet ekstra. */
    P.skiftUdsugning = function (til) {
        var sk = this.stinkskab;
        if (!sk || !sk.kontakt) return false;
        var paa = til === undefined ? sk.taendt === false : !!til;
        if ((sk.taendt !== false) === paa) return false;
        sk.taendt = paa;
        /* F41: taendte eleven selv igen efter et uheld, siger tegneserien det */
        var n = this.dampKilde ? "dampe_" + this.dampKilde : null;
        if (paa && this.dampUheld && n && this.opryddet && !this.opryddet[n]) this.opryddet[n] = "elev";
        if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
        this.besked(paa ? "Udsugningen er tændt." : "Udsugningen er slukket.");
        this.haendelse("udsugning", { taendt: paa });
        this.aendret("udsugning");
        return true;
    };

    /* De aabne glas i skabet, der damper, med det stof, der damper mest */
    P.dampKilder = function () {
        var mig = this, ud = [];
        this.liste.forEach(function (gg) {
            if (!gg.kan.holder || gg.kan.pulver || gg.kan.drypper || !mig.synlig(gg)) return;
            if (gg.folie || mig.proppet(gg) || !mig.iStinkskab(gg)) return;
            var fs = B.faser(gg), top = fs[0];
            if (!top || !(top.V > 0.05)) return;
            var bedst = null;
            Object.keys(top.o.n || {}).forEach(function (navn) {
                var s = Stof.STOFFER[navn];
                if (!s || !s.damp) return;
                var c = Stof.konc(top.o, navn);
                if (c > DAMP_MIN && (!bedst || c > bedst.c)) bedst = { navn: navn, c: c, farve: s.damp };
            });
            /* n: hvor meget der er at dampe af (koncentration gange fasens
               rumfang), saa stamflasken er kilden, naar den staar der */
            if (bedst) ud.push({ gg: gg, stof: bedst.navn, c: bedst.c, n: bedst.c * top.V, farve: bedst.farve });
        });
        return ud;
    };

    P.opdaterUdsugning = function (dt) {
        var sk = this.stinkskab;
        if (!sk || !sk.kontakt) return;
        var kilder = sk.taendt === false ? this.dampKilder() : [];
        if (kilder.length) {
            /* Flere kilder, flere dampe - og de breder sig, for der er
               intet, der suger dem op */
            this.dampUr -= dt;
            if (this.dampUr <= 0) {
                this.dampUr = 0.16 / kilder.length;
                var k = kilder[Math.floor(Math.random() * kilder.length)];
                var a = B.aabning(k.gg);
                this.dampe.push({ x: a.x + r(-6, 6), y: a.y, vx: r(-32, 32), vy: r(-22, -10), rad: r(4, 8), liv: 1.3, farve: k.farve });
            }
            var st = kilder.slice().sort(function (x, y) { return y.n - x.n; })[0];
            this.taageFarve = st.farve;
            this.dampTid += dt;
            if (this.dampTid >= DAMP_UHELD && !this.dampUheld) {
                this.dampUheld = true;
                this.dampKilde = st.gg.navn;
                this.uheld("dampe", st.gg, "Dampene kommer ud i lokalet!");
            }
        } else {
            this.dampTid = 0;
            this.dampUheld = false;
        }
        this.taage = NK.mod(this.taage, kilder.length ? 1 : 0, kilder.length ? 0.25 : 0.8, dt);
        if (this.taage < 0.005 && !kilder.length) this.taage = 0;
    };

    /* Badets maaltemperatur, hvis det er termostateret (holdT i
       opstillingen). Staar badet paa en varmeplade, gaelder termostaten
       kun, mens pladen er taendt; ellers koeler badet af til stuetemperatur.
       Uden holdT foelger badet den almindelige fysik. */
    P.badT = function (bad) {
        if (!bad.kan.bad || !bad.spec || bad.spec.holdT === undefined) return null;
        if (bad.paa && bad.paa.kan.varmer && !bad.paa.taendt) return this.stue;
        return bad.spec.holdT;
    };

    /* ----- Lyset paa et glas (K5) ----------------------------------------
       Hvor meget lys der falder paa glasset lige nu (0-1). Det gaar den
       samme vej som varmen: det, glasset STAAR I, bestemmer dets
       omgivelser. Et glas i en taendt lampes holder faar lampens lys;
       ellers faar det lokalets (NK.Scene.LYS, 0 i alle andre forsoeg), og
       er det pakket ind i alufolie, faar det ingenting.

       Der gaettes altsaa ikke paa geometri: et glas, der baeres forbi
       lampen, bliver ikke belyst, og det er med vilje - lyset er et sted
       at staa, som varmepladen er det, og ikke en lyskegle, man skal
       ramme med musen. */
    P.lysPaa = function (gg) {
        if (gg.folie) return 0;
        var lys = NK.Scene.LYS || 0;
        var st = gg.sted && gg.sted.stativ;
        if (st && st.kan.lampe && st.taendt && this.synlig(st)) {
            lys = Math.max(lys, st.type.lys === undefined ? 1 : st.type.lys);
        }
        return lys;
    };

    /* Sidder der en prop i glasset? (K5) Proppen er en genstand, der
       sidder i det som et termometer, saa spoergsmaalet er en tilstand og
       ikke et flag, nogen skal huske at rydde op i. */
    P.proppet = function (gg) {
        for (var i = 0; i < this.liste.length; i++) {
            if (this.liste[i].kan.prop && this.liste[i].i === gg) return true;
        }
        return false;
    };

    P.omgivelser = function (gg) {
        var s = { T: this.stue, tau: B.TEMP.tauLuft, ryst: 0, roer: false, lys: this.lysPaa(gg) };
        /* Badet selv: termostaten bestemmer, ikke pladens 250 grader */
        var bt = gg.kan.bad ? this.badT(gg) : null;
        if (bt !== null) { s.T = bt; s.tau = 12; return s; }
        var pl = gg.paa;
        /* K3: en plade med effekt varmer med sin effekt (W), saa laenge den
           er varm, og glasset afgiver varme til luften imens */
        if (pl && pl.kan.varmer && pl.spec && pl.spec.effekt) {
            s.effekt = pl.spec.effekt * NK.klamp((pl.T - this.stue) / Math.max(1, pl.type.temperatur - this.stue), 0, 1);
        }
        else if (gg.paa && gg.paa.kan.varmer && gg.paa.taendt) { s.T = gg.paa.T; s.tau = gg.paa.kan.flamme ? 6 : B.TEMP.tauVarme; }
        else if (gg.paa && gg.paa.kan.varmer) { s.T = Math.max(this.stue, gg.paa.T); s.tau = B.TEMP.tauVarme; }
        /* Et glas nede i et bad tager badets temperatur. Vand mod glas
           leder meget bedre end luft, saa tau er kort. */
        else if (gg.paa && gg.paa.kan.bad && gg.paa.indhold && B.volumen(gg.paa) > 1) { s.T = B.samlet(gg.paa).T; s.tau = 8; }
        if (this.baerer === gg) s.ryst = this.ryst;
        if (this.rystes === gg) s.ryst = Math.max(s.ryst, 0.8);
        if (this.roerer === gg) { s.roer = true; s.ryst = Math.max(s.ryst, 0.6); }
        /* K9: pistillen knuser i morteren (fartKnus paa formalingen) */
        if (this.knuser === gg) s.knus = 1;
        /* K9: et toert glas har ogsaa en temperatur (varmToer, beholder.js) */
        if (this.valg.varmToer) s.toerT = true;
        /* K3: magnetomroereren roerer det, der staar paa pladen */
        if (pl && pl.kan.omroerer && pl.omroerer) s.roer = true;
        return s;
    };

    P.opdater = function (dt) {
        var mig = this, i;
        if (dt > 0.1) dt = 0.1;
        this.tid += dt;

        this.koer.opdater(dt);
        this.opdaterSpring(dt);
        this.opdaterRyst(dt);
        this.opdaterRystKnap(dt);
        this.opdaterHaeldning(dt);
        if (this.opdaterLaerer) this.opdaterLaerer(dt);

        if (this.mark) { this.mark.ur -= dt; if (this.mark.ur <= 0) this.mark = null; }
        this.ryk = this.ryk > 0.2 ? this.ryk * (1 - dt * 7) : 0;

        this.liste.forEach(function (gg) {
            if (gg.kan.varmer) mig.pladeT(gg, dt);
            if (gg.kan.flamme && gg.flammeUr > 0) {
                gg.flammeUr -= dt;
                if (gg.flammeUr <= 0) gg.flammeStyrke = 0;
                else if (gg.flammeUr < 0.8) gg.flammeStyrke = gg.flammeUr / 0.8;
            }
        });

        this.beholdere().forEach(function (c) {
            /* K10: en draabe paa folien ryster lidt, naar der lander en
               draabe, og bobler, naar der gaar gas af den */
            if (c.kan.draabe) {
                c.plask = Math.max(0, (c.plask || 0) - dt * 2.5);
                if (c.gasUr > 0) c.gasUr = Math.max(0, c.gasUr - dt);
            }
            var s = mig.omgivelser(c);
            /* Varmen fra haeldning og reaktioner er lagt til siden sidste billede */
            var Tsidst = c.Tsidst === undefined ? c.indhold.T : c.Tsidst;
            B.skridt(c, dt, s, mig.reaktioner);
            var o = B.aabning(c);
            var flade = c.niveau === null || c.niveau === undefined ? o.y + 20 : c.niveau;
            /* Bliver det pludselig meget varmt, koger og sproejter det. Et
               glas, der skal have varmt vand fra en elkedel, siger det selv
               med varmtVand: true i opstillingen */
            c.varmeFart = NK.mod(c.varmeFart || 0, (c.indhold.T - Tsidst) / Math.max(dt, 1e-3), 3, dt);
            if (c.indhold.T > B.TEMP.kog) c.indhold.T = B.TEMP.kog;
            c.Tsidst = c.indhold.T;
            if (!(c.spec && c.spec.varmtVand) && c.varmeFart > 8 && c.indhold.T > 70 && mig.tid - (c.voldsomTid || -99) > 6 && B.volumen(c) > 0.1) {
                c.voldsomTid = mig.tid;
                mig.voldsom(c);
            }
            if (c.koger) {
                if (Math.random() < dt * 6) mig.dampe.push({ x: o.x + r(-8, 8), y: flade - 2, vx: r(-6, 6), vy: r(-26, -14), rad: r(5, 9), liv: 0.9 });
            }
            /* Gas bobler op gennem vaesken; farvet gas bliver til dampe */
            var gas = Stof.tapGas(c.indhold);
            c.bobler = c.bobler || [];
            for (var navn in gas) {
                if (!Object.prototype.hasOwnProperty.call(gas, navn) || gas[navn] < 0.01) continue;
                if (c.kan.draabe) c.gasUr = 3;
                /* K10, tredje session: gassen stiger op gennem zoomboblen,
                   naar det er dét glas, boblen viser (bobleGasUd) */
                if (mig.valg.bobleGasUd && c.mikro && c.mikro.gasUd && mig.bobleBeholder === c) mig.gasIBoblen(c, navn, gas[navn]);
                var st = Stof.stof(navn);
                var antal = Math.min(10, Math.ceil(gas[navn] / 15));
                if (st.farve) {
                    for (var k = 0; k < antal; k++) mig.dampe.push({ x: o.x + r(-10, 10), y: o.y - 2, vx: r(-10, 10), vy: r(-30, -16), rad: r(6, 11), liv: 1.1, farve: st.farve });
                } else {
                    var v = B.er(c) && c.type.indre ? T.indreVerden(c) : null;
                    if (!v) continue;
                    var x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
                    v.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
                    for (var m = 0; m < antal; m++) c.bobler.push({ x: NK.lerp(x0 + 4, x1 - 4, Math.random()), y: y1 - 4 - r(0, 10), r: r(1.4, 3), vy: -r(40, 80) });
                }
                mig.gasIalt = (mig.gasIalt || 0) + gas[navn];
                c.sidsteGas = navn;
                mig.haendelse("gas", { fra: c, stof: navn, umol: gas[navn], iStinkskab: mig.iStinkskab(c) });
            }
            for (var i = c.bobler.length - 1; i >= 0; i--) {
                var b = c.bobler[i];
                b.y += b.vy * dt;
                b.x += Math.sin(mig.tid * 9 + i) * 8 * dt;
                if (b.y < flade + 1) c.bobler.splice(i, 1);
            }
            if (c.bobler.length > 40) c.bobler.splice(0, c.bobler.length - 40);
        });

        /* Det, der sidder i et glas, foelger det: termometeret, pH-meteret
           og - siden K5 - proppen. Foer stod flytningen inde i
           maaler-grenen, men gg.i og gg.rel er de samme to felter for
           dem alle, saa den staar nu for sig. */
        this.liste.forEach(function (gg) {
            if (gg.i && gg.rel) {
                var c = gg.i;
                gg.p.x = c.p.x + gg.rel.dx; gg.p.y = c.p.y + gg.rel.dy; gg.p.v = gg.rel.v + c.p.v;
                gg.hjem = kopi(gg.p);
            }
            if (gg.kan.maaler) {
                mig.opdaterMaaler(gg, dt);
            }
            if (gg.svaev) {
                gg.svaev.ur -= dt;
                var m = gg.svaev.maal;
                if (mig.baerer === m || mig.baerer === gg || !mig.synlig(m) || !mig.synlig(gg) || mig.liste.indexOf(m) < 0) gg.svaev.ur = 0;
                if (gg.svaev.ur <= 0 && !mig.koer.igang()) {
                    var asp = gg.svaev.spatel;
                    gg.svaev = null;
                    mig.koer.start(mig.slipAutoSpatel(asp).concat([NK.Koer.hjemTil(gg, 0.6, 40)]), "hjem");
                }
            }
        });

        this.opdaterEffekter(dt);
        /* K7: gassen i slangerne og karret, glassene paa hovedet og knaldet */
        this.liste.forEach(function (gg) {
            if (gg.kan.trykflaske && gg.flow > 0) gg.flow = Math.max(0, gg.flow - dt * 1.3);
            if (gg.kan.kar) mig.opdaterKar(gg, dt);
            if (gg.kan.opsamler) mig.opdaterGasglas(gg, dt);
            /* K8: det, der loeber ud af buretten */
            if (gg.kan.buret) mig.opdaterBuret(gg, dt);
            /* K9: det, der loeber gennem filteret */
            if (gg.kan.filter) mig.opdaterFilter(gg, dt, true);
        });
        if (this.knaldFx) this.opdaterKnald(dt);
        this.opdaterFlyvende(dt);
        this.opdaterUdsugning(dt);
        /* K9: branden og haanden, der spiser */
        this.opdaterBrand(dt);
        this.opdaterSpis(dt);

        /* K10: luppen, der baeres, viser det felt, linsen er over */
        if (this.baerer && this.baerer.kan.lup) this.lupFoelg(this.baerer);
        /* Zoomboblen viser den valgte beholder */
        var v = this.valgtBeholder();
        /* K8: buretten viser sin skala ved menisken og ikke partikler */
        if (v && v.kan.buret) { this.opdaterBuretBoble(dt, v); this.haandAlfa = 0; return; }
        if (v) {
            if (!v.mikro) v.mikro = new NK.Mikro(this.bobleR, this.bobleIndhold, this.valg.bobleIon);
            this.mikro = v.mikro;
        }
        /* K7: et glas, der opsamler gas, er ikke en beholder, men det har
           sin egen boble - gassen i det (opdaterGasBoble) */
        var gv = v ? null : this.valgtOpsamler();
        if (gv) {
            if (!gv.mikro) gv.mikro = new NK.Mikro(this.bobleR, this.bobleIndhold, this.valg.bobleIon);
            this.mikro = gv.mikro;
            this.opdaterGasBoble(dt, gv);
        } else this.opdaterBoble(dt, v);
        this.haandAlfa = 0;
    };

    /* Det faste stof, boblen skal vise gitteret for: kun naar der ikke er
       vaeske i beholderen, saa et pulverglas viser saltets gitter, mens et
       glas med vand i viser ionerne i oploesning.
       F109: et GRAM-STOF (M13) er ikke et gitter: det har ingen
       molmasse, fordi det er en blanding - chips er ikke »ens
       byggesten, der ligger taet«, staalulden i sc8.6 er det heller ikke
       (dens README siger det), og det inddampede fedt i sc6.9 er en
       blanding af triglycerider. Foer fik den toerre vejebaad og glasset
       med staaluld et gitter af »staaluld«. */
    P.fastGitter = function (v) {
        if (!v || B.volumen(v) > 0.05 || B.fastIalt(v) < 0.01) return null;
        var o = B.samlet(v), bedst = null, mest = 0;
        for (var n in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, n)) continue;
            var s = Stof.STOFFER[n];
            if (!s || s.fase !== "s" || s.gram || o.n[n] <= mest) continue;
            mest = o.n[n];
            bedst = n;
        }
        return bedst ? Stof.gitter(bedst) : null;
    };

    /* ----- Boblens faser (M10) --------------------------------------------
       Med én vaeskefase er det som foer: ét saet tal for hele indholdet.
       Med to (M14) faar hver fase sit eget saet - regnet med den SAMME
       maalestok (partikelRef), saa en hoejere koncentration i hexanen
       ogsaa er flere kugler end i vandet. Det er dét, en ekstraktion ser
       ud som. Loftet paa tyve kugler deles efter rumfang, saa den lille
       fase ikke fylder boblen - men naar et loft skaerer, skaeres begge
       faser ned med samme faktor, saa forholdet holder (F95).
       **Molekyler eller baggrund** afgoer forsoeget: `bobleMolekyler` i
       BORD_VALG er de stoffer, der ses som svage molekyler i baggrunden;
       de andre faser faar de svage pletter, boblen altid har haft.
       `bobleSolvent` saetter oploesningsmidlet i forgrunden i stedet, og
       `bobleMindst` holder de stoffer ude, der endnu kun er spor. Alle
       tre er forsoegets valg og staar i BORD_VALG (K5, anden del). */
    P.bobleFaser = function (v) {
        var mig = this, fs = B.faser(v);
        var maks = this.valg.partikler || 6, ref = this.valg.partikelRef || 100;
        /* K9: et gram-stof taelles i µg/mL og ikke i mM, saa det har sin
           egen maalestok, naar forsoeget giver den (partikelRefGram) */
        if (this.valg.partikelRefGram) ref = { mol: ref, gram: this.valg.partikelRefGram };
        var k = this.bobleIndhold;
        /* bobleMolekyler: DE stoffer, der ses som svage molekyler i
           baggrunden - ét navn eller en liste. En fase faar dem kun, hvis
           dens eget oploesningsmiddel staar paa listen; de andre faar de
           svage pletter som foer. Foer stod der ét navn, og SAA fik hver
           fase sit eget oploesningsmiddel tegnet - i sc6.8 blev de svage
           hexankaeder i baggrunden og de skarpe kaeder i forgrunden for
           ens, og laget flimrede (din dom). */
        var baggrund = this.valg.bobleMolekyler || null;
        baggrund = !baggrund ? [] : (baggrund.join ? baggrund : [baggrund]);
        function model(sol) {
            var navn = sol || baggrund[0] || null;
            if (!navn || baggrund.indexOf(navn) < 0) return null;
            return NK.Mikro.modelAf(navn, k * 0.6);
        }
        /* bobleSolvent: { hexan: 3 } - oploesningsmidlet selv som
           almindelige partikler i FORGRUNDEN. Det staar ikke i n (det ER
           fasen), men i en ekstraktion er hexanen det relevante i laget,
           og foerst med den som partikel kan substitutionen ses som dét,
           den er: et Br, der forlader sit Br2 og saetter sig paa en kaede
           (M10). Tallet er fast: et oploesningsmiddel er i overskud og
           slipper ikke op, saa der kommer en ny kaede, hver gang en er
           blevet til bromhexan. */
        var solvent = this.valg.bobleSolvent || null;
        function medSolvent(maal, sol) {
            if (solvent && sol && solvent[sol]) maal[sol] = solvent[sol];
            return maal;
        }
        /* bobleMindst: hvor lille en del af fasens stoerste stof et stof
           maa vaere og stadig faa kugler. Reglen om mindst én kugle pr.
           stof (F9) er rigtig, naar stoffet ER der - men et produkt, der
           lige er begyndt at blive til, roeber reaktionen paa
           mikroniveauet, laenge foer nogen kunne se den i glasset. I det
           moerklagte glas i sc6.8 er der omsat 0,3 %, og boblen viste en
           kugle bromhexan. Bundfald er undtaget: et bundfald er selve
           pointen, og det er altid lille. 0 (standard) = som foer. */
        var mindst = this.valg.bobleMindst || 0;
        function spor(o) {
            var skjul = mig.skjulteI(o), top = 0, ud, s, st;
            if (mig.valg.bobleUsynlig) skjul = skjul.concat(mig.usynligeI(o));
            if (!mindst) return skjul;
            for (s in o.n) {
                if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
                if (skjul.indexOf(s) >= 0 || !Stof.synlig(o, s)) continue;
                /* M20: 40 g glas er ikke fasens stoerste stof */
                if (Stof.STOFFER[s] && Stof.STOFFER[s].genstand) continue;
                top = Math.max(top, o.n[s]);
            }
            if (!(top > 0)) return skjul;
            ud = skjul.slice();
            for (s in o.n) {
                if (!Object.prototype.hasOwnProperty.call(o.n, s) || ud.indexOf(s) >= 0) continue;
                st = Stof.STOFFER[s];
                if (st && st.fase === "s") continue;
                if (o.n[s] < top * mindst) ud.push(s);
            }
            return ud;
        }
        /* K6: de stoffer, hvis tal er klippet ved maks · 2, fordi der er
           langt mere af dem - ammoniakken i sc2.6. En trinvis reaktion maa
           bruge af dem, uden at det koster (mikro.js, gevinst): der er
           altid flere. Samme regnestykke som Stof.partikelTal. */
        function overskud(o, m) {
            var ud = {};
            if (!(o.V > 1e-9)) return ud;
            Object.keys(m).forEach(function (s) {
                if (Math.round((o.n[s] || 0) / o.V / Stof.refAf(ref, s) * maks) > maks * 2) ud[s] = true;
            });
            return ud;
        }
        /* K9: STYKKET - et materiale med stykke i tabellen ses som et
           stykke af sig selv paa bunden af fasen (mikro.js). Hvor mange af
           hver bestanddel der sidder i det, regnes med den SAMME
           maalestok som det, der er oploest: saa er det fedtmolekyle, der
           gaar ud af stykket, det samme, som kommer ind i oploesningen.
           Et toert stykke viser tabellens antal. spredt er andelen af det,
           der er knust. */
        function stykkeI(o) {
            var dele = {}, masse = 0, knust = 0, bedst = null, mest = 0, s, st, b;
            for (s in o.n) {
                if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
                st = Stof.STOFFER[s];
                if (!st || !st.stykke || !st.andele || o.n[s] <= 1e-3) continue;
                masse += o.n[s];
                if (st.stykke.knust) knust += o.n[s];
                if (o.n[s] > mest) { mest = o.n[s]; bedst = st.stykke; }
                for (b in st.andele) {
                    if (!Object.prototype.hasOwnProperty.call(st.andele, b)) continue;
                    dele[b] = (dele[b] || 0) + o.n[s] * st.andele[b];
                }
            }
            if (!bedst || masse < 1e3) return null;
            Object.keys(dele).forEach(function (b) {
                var sb = Stof.STOFFER[b], n = dele[b] / ((sb && sb.M) || 1);
                if (o.V > 0.05) dele[b] = n / o.V / Stof.refAf(ref, b) * maks;
                else dele[b] = n > 0 ? ((bedst.antal && bedst.antal[b]) || 0) : 0;
            });
            return { dele: dele, spredt: knust / masse, navn: bedst.navn, farve: bedst.farve, kant: bedst.kant };
        }
        /* K9: en tragt med filtrerpapir: papiret i bunden af boblen */
        var papir = v && v.kan && v.kan.filter ? { drypper: !!v.drypper } : null;
        /* Den vandige fase er gg.indhold plus det ublandede lag i toppen */
        function vandig(f) {
            if (f.sol || !v.lag) return f.o;
            var o = Stof.kopi(f.o);
            Stof.bland(o, Stof.kopi(v.lag));
            return o;
        }
        /* F113: titranten (bobleUdefra) tager ikke plads fra de andre under
           loftet paa tyve kugler. En draabe permanganat er synlig i én
           ramme, til den har reageret, og talt med under loftet tog den en
           kugle fra jern(II) hver gang: maalet for jern(II) hoppede 18, 17,
           18 tre gange i sekundet, forspringet (mikro.js) fulgte det ned og
           ikke op igen, og titreringens foerste haendelse kom, foer glasset
           havde brugt noget. Naar staalulden gav tyve kugler jern(II) - en
           afvejning over 0,11 g, hver fjerde gang - regnede jern(II) derfor
           ned oppefra i hver anden koersel. Titrantens eget tal regnes for
           sig og staar paa sin plads i raekkefoelgen. Kun én fase: en
           titrering i to faser findes ikke. Uden bobleUdefra er det som
           foer. */
        var udefra = this.valg.bobleUdefra && this.valg.bobleUdefra.length ? this.valg.bobleUdefra : null;
        function talUnderLoft(o, skjul) {
            if (!udefra) return Stof.partikelTal(o, maks, skjul, ref);
            var alle = Object.keys(o.n);
            var andre = Stof.partikelTal(o, maks, skjul.concat(udefra), ref);
            var titrant = Stof.partikelTal(o, maks, skjul.concat(alle.filter(function (s) { return udefra.indexOf(s) < 0; })), ref);
            var ud = {};
            alle.forEach(function (s) {
                if (andre[s] !== undefined) ud[s] = andre[s];
                else if (titrant[s] !== undefined) ud[s] = titrant[s];
            });
            return ud;
        }
        if (fs.length < 2) {
            var ov = B.samlet(v), ensSol = fs[0] && fs[0].sol;
            var m1 = talUnderLoft(ov, spor(ov));
            /* K9: et toert glas har ingen vaeske at tegne i baggrunden */
            var luft = !(ov.V > 0.05) && mig.toerMikro(v);
            return [{ maal: medSolvent(m1, ensSol), solventModel: luft ? null : model(ensSol), overskud: overskud(ov, m1),
                      stykke: stykkeI(ov), papir: papir, luft: luft }];
        }
        /* F95: hver fase har sit loft efter rumfang, men tallene regnes UNDER
           ÉT (Stof.partikelTalFaser), saa to faser med kendt forhold ogsaa
           giver kugler i det forhold - foer blev den fase, der havde meget
           i sig, skaaret ned alene, og 4 mM mod 6 mM gav 10 kugler mod 10 */
        var Vi = fs[0].V + fs[1].V;
        var oer = fs.map(vandig);
        var dele = fs.map(function (f) { return NK.klamp(f.V / Vi, 0.001, 0.999); });
        var tal = Stof.partikelTalFaser(oer, maks, oer.map(spor), ref, dele.map(function (d) {
            return Math.max(5, Math.round(Stof.PARTIKEL_LOFT * d));
        }));
        return fs.map(function (f, i) {
            var o = oer[i], del = dele[i], m2 = tal[i];
            return {
                overskud: overskud(o, m2),
                maal: medSolvent(m2, f.sol),
                sol: f.sol,
                del: del,
                farve: B.faseFarve(v, f, "side"),
                solventModel: model(f.sol),
                /* K9: stykket og papiret i den nederste fase */
                stykke: i === fs.length - 1 ? stykkeI(o) : null,
                papir: i === fs.length - 1 ? papir : null
            };
        });
    };

    /* K9: et toert glas, der alligevel har noget at vise paa
       mikroniveauet: et materiale med et stykke (chipsene i morteren) eller
       et gram-stof, der er et molekyle (det toerre fedt i petriskaalen,
       der ligger paa bunden). Staaluld har ingen af delene og har stadig
       ingen boble (F109). */
    P.toerMikro = function (v) {
        if (!v || !v.indhold || B.volumen(v) > 0.05) return false;
        var o = B.samlet(v);
        for (var s in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, s) || o.n[s] < 1e3) continue;
            var st = Stof.STOFFER[s];
            if (st && st.gram && (st.stykke || st.model)) return true;
        }
        return false;
    };

    /* K8: det af bobleIOverskud, der faktisk er i glasset. Chlorid er
       kun i overskud i saltsyre; i svovlsyre er der intet chlorid, og saa
       maa en reaktion, der skal bruge det, heller ikke ske i boblen. */
    P.iOverskudI = function (v) {
        var liste = this.valg.bobleIOverskud, usynlige = v ? this.usynligeI(B.samlet(v)) : [];
        if (usynlige.length) return usynlige;
        if (!liste || !liste.length || !v) return null;
        var o = B.samlet(v);
        return liste.filter(function (n) { return Stof.synlig(o, n); });
    };

    /* K10, tredje session: gas, der gaar af vaesken i det glas, boblen
       viser, bliver til partikler, der stiger op i boblen - regnet med
       boblens egen maalestok (partikler pr. partikelRef mM), saa 5 µmol
       CO2 fra en draabe paa 0,1 mL er lige saa mange partikler, som 50 mM
       af et oploest stof ville vaere. Broekdelene gemmes til naeste gang
       (c.gasSpor). Slaaet til med bobleGasUd i BORD_VALG. */
    P.gasIBoblen = function (c, navn, umol) {
        var V = Math.max(B.volumen(c), 1e-3);
        var maks = this.valg.partikler || 6, ref = this.valg.partikelRef || 100;
        c.gasSpor = (c.gasSpor || 0) + umol / V / ref * maks;
        var hele = Math.floor(c.gasSpor);
        if (hele > 0) { c.gasSpor -= hele; c.mikro.gasUd(navn, hele); }
    };

    /* bobleViger: true i BORD_VALG: arbejdes der dér, hvor boblen er, toner
       den ud, til det er forbi (vejebaaden under boblen, 26. dec. 2026) */
    P.bobleIVejen = function () {
        if (!this.valg.bobleViger || !this.boble || this.storBoble) return false;
        var mig = this, bo = this.boble, R = this.bobleR;
        return this.liste.some(function (gg) {
            if (!mig.synlig(gg) || !(gg === mig.baerer || gg.svaev || (gg.autoFor && gg.autoFor.svaev) || mig.koer.flytter(gg))) return false;
            var q = mig.rekt(gg, 0);
            return Math.hypot(NK.klamp(bo.x, q.x, q.x + q.b) - bo.x, NK.klamp(bo.y, q.y, q.y + q.h) - bo.y) < R + 6;
        });
    };

    P.opdaterBoble = function (dt, v) {
        /* F83: forsoegets tilskuerioner tegnes halvt udfyldt i et gitter,
           saa det ikke ser unaturligt ud, naar de forsvinder ud af boblen,
           saa snart saltet er oploest. En ion, eleven har loeftet op i
           tabellen, er ikke laengere en tilskuer og tegnes helt. */
        this.mikro.saetTilskuere(this.tilskuerIon());
        /* K8: titranten og det, der er i overskud (mikro.js, TITRANTEN) */
        this.mikro.saetUdefra(this.valg.bobleUdefra, this.iOverskudI(v));
        /* Er der kun fast stof i beholderen, viser boblen stoffets gitter */
        var gitter = this.fastGitter(v);
        if ((gitter && gitter.titel) !== (this.mikro.fast && this.mikro.fast.titel)) this.mikro.visFast(gitter);
        /* F109: et toert glas med kun gram-stof i (chips, staaluld, fedt)
           har hverken et gitter eller partikler, saa boblen vises ikke.
           Alt andet fast stof har et gitter, saa for det er det som foer */
        var vis = !!v && (B.volumen(v) > 0.05 || (B.fastIalt(v) > 0.5 && !!gitter) || this.mikro.alle().length > 0 || this.toerMikro(v) ||
            (v.kan.draabe && B.volumen(v) > 0.01)) && this.koer.navn() !== "affald";
        if (vis) {
            this.bobleBeholder = v;
            this.mikro.opdaterFaser(dt, this.bobleFaser(v), { ryst: this.omgivelser(v).ryst });
        } else this.mikro.opdaterFaser(dt, [{ maal: {} }], { ryst: 0 });
        this.bobleAlfa = NK.mod(this.bobleAlfa, vis && !this.bobleIVejen() ? 1 : 0, this.valg.bobleViger ? 9 : 5, dt);
        /* Forsvinder boblen, lukker den store visning med den */
        if (!vis && this.storBoble) this.lukStorBoble();
        this.storAlfa = NK.mod(this.storAlfa, this.storBoble ? 1 : 0, 7, dt);
        if (!this.storBoble && this.storAlfa < 0.003) this.storAlfa = 0;
    };

    /* ----- Boblen i et glas med gas (K7, tredje session) ------------------
       Tallene er gassens rumfang og ikke en koncentration: et fuldt glas er
       bobleGas molekyler (12), saa lige store rumfang ogsaa ER lige mange
       molekyler - 40 mL H2 og 20 mL O2 er otte og fire. Vandet, knaldet
       dannede (duggen), taelles paa samme maade, som om det var en gas, saa
       otte H2 og fire O2 bliver til otte H2O. Resten af glasset er vand, og
       gassens varme efter et knald (hede) goer molekylerne hurtigere. */
    var GAS_FULD = 12;

    P.gasMaal = function (gg) {
        var rum = gg.gasrum, ud = {};
        var pr = (gg.type.maks || 60) / (this.valg.bobleGas || GAS_FULD);   /* mL pr. molekyle */
        var Vm = Stof.molrumfang(rum.T);
        Object.keys(rum.n).forEach(function (s) {
            var t = Math.round(rum.n[s] * Vm / pr);
            if (t > 0) ud[s] = t;
        });
        var dug = Math.round((gg.dug || 0) * Vm / pr);
        if (dug > 0) ud.H2O = dug;
        return ud;
    };

    /* Gassens temperatur i forhold til stuens, som en fart: kvadratroden af
       forholdet mellem de absolutte temperaturer */
    P.gasFartFaktor = function (gg) {
        var T0 = gg.gasrum.T + 273.15;
        return Math.sqrt((T0 + (gg.hede || 0)) / T0);
    };

    P.opdaterGasBoble = function (dt, gg) {
        var vis = this.koer.navn() !== "affald";
        this.bobleBeholder = gg;
        this.mikro.opdaterGas(dt, {
            maal: vis ? this.gasMaal(gg) : {},
            vand: (gg.vand || 0) / (gg.type.maks || 60),
            fart: this.gasFartFaktor(gg)
        });
        this.bobleAlfa = NK.mod(this.bobleAlfa, vis ? 1 : 0, 5, dt);
        if (!vis && this.storBoble) this.lukStorBoble();
        this.storAlfa = NK.mod(this.storAlfa, this.storBoble ? 1 : 0, 7, dt);
        if (!this.storBoble && this.storAlfa < 0.003) this.storAlfa = 0;
    };

    /* Et termometer (eller pH-meter) i et glas. F45: det glider roligt mod
       glassets temperatur (tau ca. 1,4 s), og det tal, der vises (visT),
       skifter hoejst fire gange i sekundet og kun, naar det har flyttet
       sig en halv grad. Foer rykkede tallet ti gange i sekundet, og
       skiltet skiftede bredde med det. Baares det, staar det stille. */
    P.opdaterMaaler = function (gg, dt) {
        var c = gg.i;
        if (c) gg.T = NK.mod(gg.T, B.volumen(c) > 0.1 ? c.indhold.T : this.stue, 0.7, dt);
        else if (this.baerer !== gg) gg.T = NK.mod(gg.T, this.stue, 0.25, dt);
        if (gg.kan.ph) gg.pH = c && B.volumen(c) > 0.1 ? B.pH(c) : null;
        gg.visUr = (gg.visUr || 0) - dt;
        if (gg.visT === undefined) gg.visT = Math.round(gg.T * 2) / 2;
        if (gg.visUr <= 0 && Math.abs(gg.T - gg.visT) >= 0.5) { gg.visT = Math.round(gg.T * 2) / 2; gg.visUr = 0.25; }
    };

    /* Bordet, mens man er i et andet rum: pladerne, kemien og termometrene
       gaar videre, men uden dampe, bobler, uheld og laerer. */
    P.opdaterStille = function (dt) {
        var mig = this;
        if (dt > 0.1) dt = 0.1;
        this.tid += dt;
        this.liste.forEach(function (gg) {
            if (gg.kan.varmer) mig.pladeT(gg, dt);
            if (gg.kan.flamme && gg.flammeUr > 0) { gg.flammeUr -= dt; if (gg.flammeUr <= 0) gg.flammeStyrke = 0; }
        });
        this.beholdere().forEach(function (c) {
            B.skridt(c, dt, mig.omgivelser(c), mig.reaktioner);
            if (c.indhold.T > B.TEMP.kog) c.indhold.T = B.TEMP.kog;
            c.Tsidst = c.indhold.T;
            var gas = Stof.tapGas(c.indhold);
            for (var navn in gas) if (Object.prototype.hasOwnProperty.call(gas, navn)) mig.gasIalt = (mig.gasIalt || 0) + gas[navn];
            c.bobler = [];
        });
        this.liste.forEach(function (gg) {
            if (gg.kan.maaler) mig.opdaterMaaler(gg, dt);
        });
        this.dampe = [];
        this.pytter.forEach(function (py) { py.rx = NK.mod(py.rx, py.rxMaal, 3, dt); });
    };

    P.opdaterEffekter = function (dt) {
        var S = NK.Scene, i;
        for (i = this.draaber.length - 1; i >= 0; i--) {
            var dr = this.draaber[i];
            dr.vy += 900 * dt;
            dr.y += dr.vy * dt;
            dr.x += (dr.vx || 0) * dt;
            if (dr.fysik) {
                if (dr.y > (dr.gulv || S.BORD) - 1) this.draaber.splice(i, 1);
                continue;
            }
            var c = dr.c;
            /* K8: en draabe fra buretten uden et glas under sig lander paa
               flisen */
            if (!c && dr.buret && dr.opl) {
                if (dr.y > dr.gulv - 1) { this.draaber.splice(i, 1); this.buretSpild(dr.buret, dr.opl); }
                continue;
            }
            if (!c) { if (dr.y > S.BORD - 1) this.draaber.splice(i, 1); continue; }
            var flade = c.niveau !== null && c.niveau !== undefined ? c.niveau : B.aabning(c).y + Math.min(60, c.type.h * 0.5);
            if (dr.y >= flade) {
                this.draaber.splice(i, 1);
                if (dr.opl) this.draabeLander(dr);
            }
        }
        this.pytter.forEach(function (py) { py.rx = NK.mod(py.rx, py.rxMaal, 3, dt); });
        /* K6: en pyt med brom i damper, til den er uskadeliggjort */
        var mig = this;
        this.pytter.forEach(function (py) {
            if (!py.damp || py.vaad <= 0.1 || (py.neutral || 0) >= 0.9) return;
            py.dampUr = (py.dampUr || 0) - dt;
            if (py.dampUr > 0) return;
            py.dampUr = 0.18;
            var y0 = py.y === undefined ? S.BORD : py.y;
            mig.dampe.push({ x: py.x + r(-0.8, 0.8) * py.rx, y: y0 - 2, vx: r(-6, 6), vy: r(-30, -14), rad: r(5, 9),
                             liv: 0.9 * (1 - (py.neutral || 0)) * Math.min(1, py.vaad), farve: py.damp.farve });
        });
        this.opdaterSkaar(dt);
        var sk = this.stinkskab;
        for (i = this.dampe.length - 1; i >= 0; i--) {
            var p = this.dampe[i];
            if (sk && sk.taendt !== false && p.x > sk.x0 && p.x < sk.x1) {
                /* Udsugningen trækker dampene op og ind mod midten */
                p.vy -= 160 * dt;
                p.vx += ((sk.x0 + sk.x1) / 2 - p.x) * 0.8 * dt;
                p.liv -= dt * 0.9;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rad += 6 * dt;
            p.liv -= dt * 0.5;
            if (p.liv <= 0) this.dampe.splice(i, 1);
        }
        if (this.dampe.length > 60) this.dampe.splice(0, this.dampe.length - 60);
        for (i = this.tilsat.length - 1; i >= 0; i--) {
            this.tilsat[i].liv -= dt;
            if (this.tilsat[i].liv <= 0) this.tilsat.splice(i, 1);
        }
    };

    /* ----- F64: »5 mL tilsat« ----------------------------------------------
       Uanset hvordan der kommer noget i et glas - haeldt, sproejtet, fra
       hanen, med »Fyld op til«, en draabe eller en spatelspids - staar der
       kort en groen tekst over glasset. Draaber, der kommer hurtigt efter
       hinanden, taelles sammen (»3 dråber tilsat«). Affaldet og vasken
       faar ingen tekst. */
    var TILSAT_LIV = 1.9;
    P.visTilsat = function (type, d) {
        var c = d && d.til;
        if (!c || !c.kan || !c.kan.holder || c.kan.affald || c.kan.vask || c.kan.pulver) return;
        var tekst = null, draaber = 0;
        if ((type === "haeldt" || type === "hane") && d.mL > 0.05) tekst = mlTekst(d.mL) + " mL tilsat";
        else if (type === "dryppet") draaber = 1;
        else if (type === "fast" && d.umol !== undefined) tekst = "1 spatelspids tilsat";
        else if (type === "fast" && d.g > 0.005) tekst = d.g.toFixed(2).replace(".", ",") + " g tilsat";
        else if (type === "fast") tekst = "Fast stof tilsat";
        if (draaber) {
            var sidst = this.tilsat[this.tilsat.length - 1];
            if (sidst && sidst.c === c && sidst.draaber && sidst.liv > TILSAT_LIV - 1.2) {
                sidst.draaber++;
                sidst.tekst = sidst.draaber + " dråber tilsat";
                sidst.liv = TILSAT_LIV;
                return;
            }
            tekst = "1 dråbe tilsat";
        }
        if (!tekst) return;
        this.tilsat.push({ c: c, tekst: tekst, liv: TILSAT_LIV, draaber: draaber });
    };

    P.tegnTilsat = function (ctx) {
        var mig = this;
        this.tilsat.forEach(function (t) {
            if (t.c && !mig.synlig(t.c)) return;
            var q = t.c ? mig.rekt(t.c, 0) : { x: t.x, y: t.y + 4, b: 0 }, alder = TILSAT_LIV - t.liv;
            var a = Math.min(1, alder / 0.15) * Math.min(1, t.liv / 0.5);
            ctx.save();
            ctx.globalAlpha = a;
            NK.tekst(ctx, t.tekst, q.x + q.b / 2, q.y - 10 - alder * 16,
                { font: "800 15px 'Segoe UI', sans-serif", justering: "center", linje: "bottom", farve: "#6ee48f", kant: true, kantBredde: 3.5, kantFarve: "rgba(8, 20, 12, 0.75)" });
            ctx.restore();
        });
    };

    /* ----- Gas opsamlet over vand og antaendt (K7, sc1.3 knaldgas) ----------
       Trykflasken giver en portion gas med et klik (gasUd). Gassen gaar
       gennem sin slange og bobler op under hullet i karrets hylde - ind i
       det glas, der staar paa hovedet over hullet, og fortraenger vandet
       i det, eller op til overfladen, hvis intet glas staar der, eller
       glasset er fuldt (opdaterKar). Glasset paa hovedet har et gasrum
       (Stof.gasrum) og vand: i karret er vandet det, gassen ikke fylder.
       Loeftes det op, loeber vandet ud af aabningen, og luft loeber ind
       (opdaterGasglas) - over karret falder vandet tilbage i det, over
       bordet bliver det en pyt, og over en taendt flamme slukker det den.
       Holdes glasset ind i en flamme (antaend), antaendes gassen, og en
       blanding, der kan, knalder (knald): Stof.antaend siger energien,
       og styrken er den delt med det stoerste, et glas af samme rumfang kan
       give. Vandet, der dannes, saetter sig som dug; den varme gas
       udvider sig og stroemmer delvis ud, og luft fylder resten.
       Saettes glasset tilbage i karret, vendes det under vandet og fyldes
       med vand igen (saetIKar): den gas, der var i det, bobler op. */
    var VAND_UD = 70;          /* mL pr. sekund ud af et loeftet glas */
    var GAS_TID = 0.6;         /* sekunder, en portion bobler om at komme op */
    var SLANGE_TID = 0.35;     /* sekunder gennem slangen */
    var VED_FLAMME = 6;        /* sekunder, glasset bliver ved flammen efter knaldet */
    /* K7, tredje session: gassens varme efter et knald. Den kraftigste
       knaldgas naar omkring 3000 K (den adiabatiske flammetemperatur), saa
       farten stiger godt tre gange - den gamle sc1.3's tal. Varmen gaar
       ud i glasset paa et par sekunder. Den er kun farten i zoomboblen:
       gasrummets T er stuens, for rumfanget af den varme gas er det, der
       stroemmede ud (gasUd), og det er allerede regnet. */
    var HEDE = 2700;           /* K over stuens ved styrke 1 */
    var HEDE_TAU = 0.6;        /* sekunder */
    var KNAEK_TID = 0.13;      /* sekunder fra knaldet, til glasset knaekker */

    function stor1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

    /* Det valgte glas, hvis det opsamler gas (panelet, side.js) */
    P.valgtOpsamler = function () {
        var c = this.valgt ? this.g[this.valgt] : null;
        return c && this.synlig(c) && c.kan.opsamler ? c : null;
    };

    /* Karrets hul og vandflade paa tegnebordet */
    P.karMaal = function (kar) {
        var t = kar.type, x0 = kar.p.x - kar.anker.x, y0 = kar.p.y - kar.anker.y;
        return { hulX: x0 + t.hulX, hylde: y0 + t.hylde, vand: y0 + t.vand, bund: y0 + t.bund,
                 x0: x0 + t.flade.x0, x1: x0 + t.flade.x1 };
    };

    /* Slangerne til et kar: én pr. trykflaske, der naevner det (slange
       paa flaskens post). Den, der staar laengst vaek, gaar yderst
       (T.slangeSti). */
    P.slangerTil = function (kar) {
        var mig = this, fl = this.liste.filter(function (g) { return g.kan.trykflaske && g.spec && g.spec.slange === kar.navn && mig.synlig(g); });
        var mx = this.karMaal(kar).hulX;
        fl.sort(function (a, b) { return Math.abs(b.p.x - mx) - Math.abs(a.p.x - mx); });
        return fl.map(function (f, nr) {
            var u = f.type.udgang, fra = { x: f.p.x - f.anker.x + u.x, y: f.p.y - f.anker.y + u.y };
            var s = T.slangeSti(fra, kar, nr);
            f.slangeEnde = s.ende;
            return { sti: s.sti, flow: f.flow || 0, farve: T.GASFARVE[f.gas] };
        });
    };

    /* Hvor slangen fra flasken ender (under hullet i karrets hylde) */
    P.slangeEnde = function (fl, kar) {
        if (!fl.slangeEnde) this.slangerTil(kar);
        return fl.slangeEnde || { x: this.karMaal(kar).hulX, y: this.karMaal(kar).hylde + 20 };
    };

    /* Er glassets aabning nede i vandet i et kar? Saa loeber der hverken
       vand ud eller luft ind. Giver karret eller null. */
    P.karUnder = function (gg) {
        var a = this.fod(gg);
        for (var i = 0; i < this.liste.length; i++) {
            var k = this.liste[i];
            if (!k.kan.kar || !this.synlig(k)) continue;
            var m = this.karMaal(k);
            if (a.x > m.x0 && a.x < m.x1 && a.y > m.vand + 2 && a.y < m.bund) return k;
        }
        return null;
    };

    /* Glasset saettes paa hovedet over hullet i karret: flyver derhen og
       fyldes med vand (saetIKar) */
    P.iKar = function (gg, kar) {
        if (!gg || !kar || !kar.kan.kar || (kar.gasglas && kar.gasglas !== gg)) return false;
        var mig = this, m = this.karMaal(kar);
        var til = { x: m.hulX, y: m.hylde, v: 0 };
        gg.hjem = kopi(til);
        this.koer.start([
            { flyt: gg, til: til, tid: 0.45, loeft: 16 },
            { kald: function () { mig.saetIKar(gg, kar, false); } }
        ], "kar");
        return true;
    };

    /* Glasset staar i karret: aabningen paa hyldens hul, og det er vendt
       under vandet og fyldt med vand. Den gas, der var i det, bobler op
       (ikke naar bordet stilles op: stille). */
    P.saetIKar = function (gg, kar, stille) {
        if (!gg || !kar || !kar.kan.kar || (kar.gasglas && kar.gasglas !== gg)) return false;
        var m = this.karMaal(kar);
        this.frigoer(gg);
        gg.p = { x: m.hulX, y: m.hylde, v: 0 };
        gg.hjem = kopi(gg.p);
        gg.hjemKar = gg.hjemKar || kar;
        gg.iKar = kar;
        kar.gasglas = gg;
        var ud = Stof.gasMl(gg.gasrum);
        gg.gasrum = Stof.gasrum({ T: this.stue });
        gg.vand = gg.type.maks;
        gg.dug = 0;
        gg.front = -1;
        gg.spildt = 0;
        gg.hede = 0;
        gg.slukkede = null;
        /* Gassen slipper ud under kanten, mens glasset vendes: boblerne
           stiger ved siden af det */
        if (!stille && ud > 0.5) this.boblerOp(kar, m.hulX + (Math.random() < 0.5 ? -1 : 1) * r(26, 34), ud, m.vand, 0);
        this.ordnDybde();
        if (!stille) {
            if (ud > 0.5) this.besked(stor1(gg.titel) + " er fyldt med vand igen. Gassen i det boblede op.");
            this.haendelse("iKar", { glas: gg, kar: kar });
            this.aendret("kar");
        }
        return true;
    };

    /* Bobler i karret, der stiger fra (x, y0) og op til y1 */
    P.boblerOp = function (kar, x, mL, y1, vent, y0) {
        var m = this.karMaal(kar), n = Math.min(14, Math.max(3, Math.round(mL / 2)));
        for (var i = 0; i < n; i++) {
            kar.bobler.push({ x0: x + r(-4, 4), x: x + r(-4, 4), y: y0 === undefined ? m.hylde + r(-4, 8) : y0, r: r(2, 4.2),
                              v: r(70, 115), fase: r(0, 6), vent: (vent || 0) + i * 0.06, til: y1 });
        }
        if (kar.bobler.length > 80) kar.bobler.splice(0, kar.bobler.length - 80);
    };

    /* Et klik paa trykflasken: en portion gas ud i slangen til karret */
    P.gasUd = function (fl) {
        var kar = fl.spec && fl.spec.slange ? this.g[fl.spec.slange] : this.foersteMed("kar");
        if (!kar || !fl.gas) { this.besked("Der går ingen slange fra " + fl.titel + "."); return false; }
        var mL = (fl.spec && fl.spec.portion) || fl.type.portion || 10;
        fl.flow = 1;
        kar.tilstroem.push({ stof: fl.gas, mL: mL, rest: mL, vent: SLANGE_TID, fra: fl, boble: 0, sagt: false });
        if (NK.Lyd && NK.Lyd.gas) NK.Lyd.gas();
        this.haendelse("gasUd", { fra: fl, til: kar, stof: fl.gas, mL: mL });
        this.aendret("gas");
        return true;
    };

    /* Gassen i slangerne naar frem og bobler op: ind i glasset over hullet,
       saa langt der er plads, og resten op forbi kanten. Boblerne stiger. */
    P.opdaterKar = function (kar, dt) {
        var mig = this, m = this.karMaal(kar), gg = kar.gasglas;
        if (gg && (gg.iKar !== kar || this.liste.indexOf(gg) < 0)) { kar.gasglas = null; gg = null; }
        for (var i = kar.tilstroem.length - 1; i >= 0; i--) {
            var p = kar.tilstroem[i];
            if (p.vent > 0) { p.vent -= dt; continue; }
            var ende = this.slangeEnde(p.fra, kar);
            var nu = Math.min(p.rest, p.mL / GAS_TID * dt);
            p.rest -= nu;
            var ind = 0, formel = Stof.stof(p.stof).formel;
            if (gg) {
                var plads = Math.max(0, gg.type.maks - Stof.gasMl(gg.gasrum));
                ind = Math.min(nu, plads);
                if (ind > 0) {
                    Stof.gasTil(gg.gasrum, p.stof, ind);
                    gg.vand = Math.max(0, gg.type.maks - Stof.gasMl(gg.gasrum));
                }
            }
            if (!p.sagt) {
                p.sagt = true;
                if (!gg) this.besked("Der står intet glas over slangen i " + kar.titel + ". Gassen bobler op og forsvinder.", "advarsel");
                else if (ind < nu - 1e-6) {
                    /* K7: hvor mange portioner der er boblet ud under kanten
                       af et fuldt glas - et forloeb kan spoerge om det */
                    kar.overfyldt = (kar.overfyldt || 0) + 1;
                    this.besked(stor1(gg.titel) + " er fuldt. Gassen bobler ud under kanten.", "advarsel");
                    this.haendelse("overfyldt", { glas: gg, kar: kar, stof: p.stof });
                } else this.tilsat.push({ c: gg, tekst: Math.round(p.mL) + " mL " + formel + " tilsat", liv: TILSAT_LIV });
            }
            /* Boblerne: ind i glasset til gassens graense, ellers op til
               overfladen - forbi glassets kant, hvis det er fuldt */
            p.boble -= dt;
            if (p.boble <= 0) {
                p.boble = 0.07;
                var fuld = gg && ind < nu - 1e-6;
                var mod = gg && !fuld ? NK.tilVerden(gg.p, gg.anker, gg.type.b / 2, T.gasGraense(gg.type, Stof.gasMl(gg.gasrum))).y : m.vand;
                var x0 = fuld ? m.hulX + (ende.x < m.hulX ? -1 : 1) * r(26, 32) : (gg ? m.hulX : ende.x);
                kar.bobler.push({ x0: x0 + r(-2, 2), x: ende.x + r(-2, 2), y: ende.y, r: r(2, 4.5), v: r(70, 115), fase: r(0, 6), vent: 0, til: mod });
            }
            if (p.rest <= 1e-6) {
                kar.tilstroem.splice(i, 1);
                this.aendret("gas");
            }
        }
        for (var b = kar.bobler.length - 1; b >= 0; b--) {
            var bo = kar.bobler[b];
            if (bo.vent > 0) { bo.vent -= dt; continue; }
            bo.y -= bo.v * dt;
            bo.x = NK.lerp(bo.x, bo.x0, NK.klamp(dt * 6, 0, 1)) + Math.sin(this.tid * 9 + bo.fase) * 1.6;
            /* En boble ind i glasset stiger til gassens graense, ogsaa over
               karrets vandflade: vandet i glasset staar hoejere end i
               karret. De andre stiger til overfladen. */
            if (bo.y <= bo.til + bo.r * 0.5) kar.bobler.splice(b, 1);
        }
    };

    /* Glasset paa hovedet, hvert billede: i karret fylder vandet det,
       gassen ikke fylder; ude af vandet loeber vandet ud af aabningen, og
       luft loeber ind. Flammefronten efter et knald, og glasset gaar hjem
       i karret, naar det har staaet ved flammen et stykke tid. */
    P.opdaterGasglas = function (gg, dt) {
        /* Et knust glas venter paa, at laereren har fejet og stillet et
           nyt frem (genopstil): det gaar ikke hjem i karret (K7) */
        if (gg.knust) return;
        if (gg.hede > 0) {
            gg.hede *= Math.exp(-dt / HEDE_TAU);
            if (gg.hede < 1) gg.hede = 0;
        }
        /* K7: paaskeaegget - glasset knaekker lige efter knaldet */
        if (gg.knaekUr > 0) {
            gg.knaekUr -= dt;
            if (gg.knaekUr <= 0) { gg.knaekUr = 0; this.knus(gg, "knald"); return; }
        }
        if (gg.front >= 0) {
            gg.front += dt / 0.16;
            if (gg.front >= 1) {
                gg.front = 1;
                gg.frontAlfa -= dt * 4;
                if (gg.frontAlfa <= 0) gg.front = -1;
            }
        }
        if (gg.iKar) { gg.vand = Math.max(0, gg.type.maks - Stof.gasMl(gg.gasrum)); return; }
        if (gg.vedFlamme && this.baerer !== gg && !this.koer.flytter(gg)) {
            gg.vedFlamme.ur -= dt;
            if (gg.vedFlamme.ur <= 0 && !this.koer.igang()) {
                gg.vedFlamme = null;
                if (gg.hjemKar && !gg.hjemKar.gasglas) {
                    gg.hjem = { x: this.karMaal(gg.hjemKar).hulX, y: this.karMaal(gg.hjemKar).hylde, v: 0 };
                    this.koer.start([NK.Koer.hjemTil(gg, 0.9, 40)], "hjem");
                }
            }
        }
        if (gg.vand <= 0.01 || this.karUnder(gg)) return;
        var ud = Math.min(gg.vand, VAND_UD * dt);
        gg.vand -= ud;
        Stof.gasTil(gg.gasrum, "luft", ud);
        this.vandUdAf(gg, ud);
    };

    /* Vandet, der loeber ud af et loeftet glas: draaber fra aabningen, og
       hvor det lander - i karret (intet), i en taendt flamme (den slukker)
       eller paa bordet (en pyt, naar det hele er loebet ud) */
    P.vandUdAf = function (gg, mL) {
        var S = NK.Scene, a = this.fod(gg), mig = this;
        var br = null;
        /* Ogsaa den braender, vandet fra DETTE glas lige har slukket:
           resten af vandet lander dér og ikke paa bordet som et uheld mere
           (K7, tredje session) */
        this.liste.forEach(function (c) {
            if (!c.kan.flamme || !(c.taendt || gg.slukkede === c) || !c.type.flammePunkt || !mig.synlig(c)) return;
            var fx = c.p.x - c.anker.x + c.type.flammePunkt.x, fy = c.p.y - c.anker.y + c.type.flammePunkt.y;
            if (Math.abs(a.x - fx) < 28 && a.y < fy + 6 && a.y > fy - 160) br = c;
        });
        var kar = null;
        this.liste.forEach(function (c) {
            if (!c.kan.kar || !mig.synlig(c)) return;
            var m = mig.karMaal(c);
            if (a.x > m.x0 && a.x < m.x1 && a.y < m.vand) kar = c;
        });
        var gulv = br ? br.p.y - br.anker.y + br.type.flammePunkt.y : (kar ? this.karMaal(kar).vand : S.BORD + (S.DYBDE ? S.DYBDE * 0.4 : 0));
        var n = Math.max(1, Math.round(mL / 1.2));
        for (var i = 0; i < n && this.draaber.length < 160; i++) {
            this.draaber.push({ x: a.x + r(-7, 7), y: a.y + r(-2, 2), vx: r(-12, 12), vy: r(20, 90), r: r(1.4, 2.4), rad: r(1.4, 2.4),
                                liv: 1, farve: { r: Stof.VAND.r, g: Stof.VAND.g, b: Stof.VAND.b, a: 0.55 }, fysik: true, gulv: gulv });
        }
        if (br) { if (br.taendt) this.slukFlamme(br, gg); else gg.spildt = 0; return; }
        if (kar) return;
        gg.spildt = (gg.spildt || 0) + mL;
        if (gg.vand <= 0.01 && gg.spildt > 1) {
            var V = gg.spildt;
            gg.spildt = 0;
            this.nyPyt(a.x, NK.klamp(20 + V * 0.8, 24, 66), { r: Stof.VAND.r, g: Stof.VAND.g, b: Stof.VAND.b, a: 0.85 });
            this.uheld("spild", gg, "Vandet løb ud af " + gg.titel + " og ned på bordet.");
        }
    };

    /* Vandet rammer flammen, og den gaar ud */
    P.slukFlamme = function (br, gg) {
        if (!br.taendt) return;
        br.taendt = false;
        var fx = br.p.x - br.anker.x + br.type.flammePunkt.x, fy = br.p.y - br.anker.y + br.type.flammePunkt.y;
        for (var i = 0; i < 12; i++) this.dampe.push({ x: fx + r(-12, 12), y: fy - r(0, 24), vx: r(-20, 20), vy: r(-50, -18), rad: r(5, 10), liv: 1.1 });
        this.nyPyt(fx, 40, { r: Stof.VAND.r, g: Stof.VAND.g, b: Stof.VAND.b, a: 0.85 });
        if (gg) { gg.spildt = 0; gg.slukkede = br; }
        if (NK.Lyd && NK.Lyd.sus) NK.Lyd.sus();
        this.haendelse("slukket", { glas: gg, braender: br });
        this.uheld("slukket", gg || br, "Vandet fra " + (gg ? gg.titel : "glasset") + " slukkede flammen.");
    };

    /* Glasset holdes ind i flammen: det flyver derhen, med aabningen i
       flammens top, og gassen antaendes (knald) */
    P.antaend = function (gg, br) {
        var mig = this, t = br.type;
        var fx = br.p.x - br.anker.x + t.flammePunkt.x, fy = br.p.y - br.anker.y + t.flammePunkt.y;
        var til = { x: fx, y: fy - 26, v: 0 };
        var d = Math.hypot(gg.p.x - til.x, gg.p.y - til.y);
        this.koer.start([
            { flyt: gg, til: til, tid: NK.klamp(0.25 + d / 700, 0.3, 1.1), loeft: Math.min(40, d * 0.15) },
            { kald: function () { mig.knald(gg, br); } }
        ], "antaend");
        return true;
    };

    /* Gassen i glasset antaendes. Kan blandingen, knalder den: jo mere
       vand, der dannes, jo kraftigere. Glasset bliver ved flammen et
       stykke tid (VED_FLAMME) og gaar saa hjem i karret. */
    P.knald = function (gg, br) {
        var S = NK.Scene;
        gg.vedFlamme = { braender: br, ur: VED_FLAMME };
        if (!br.taendt) {
            this.besked("Flammen er slukket.", "advarsel");
            gg.vedFlamme.ur = 1.2;
            return false;
        }
        var rum = gg.gasrum;
        var foer = { V: Stof.gasMl(rum), vand: gg.vand, n: {} };
        Object.keys(rum.n).forEach(function (s) { foer.n[s] = rum.n[s]; });
        var res = Stof.antaend(rum);
        var maks = Stof.antaendMaks(gg.type.maks, rum.T);
        var styrke = maks > 0 ? NK.klamp(res.energi / maks, 0, 1) : 0;
        gg.dug = (gg.dug || 0) + (res.fortaettet.H2O || 0);
        var a = this.fod(gg);
        if (styrke > 0) {
            /* Den varme gas udvider sig og stroemmer delvis ud af aabningen */
            Stof.gasUd(rum, 0.25 + 0.5 * styrke);
            gg.hede = HEDE * styrke;
            /* K7, paaskeaegget (den gamle sc1.3's knaekChance): et glas med
               knaekker paa sin post kan knaekke ved et knald, der er mindst
               saa kraftigt - én post pr. gang, som glider og springer */
            var kn = gg.spec && gg.spec.knaekker;
            if (kn && styrke >= (kn.styrke || 0) && Math.random() < (kn.chance === undefined ? 1 : kn.chance)) {
                gg.knaekUr = KNAEK_TID;
                /* M40: uheldets oejeblik er knaldet, ikke glasset bagefter */
                gg.knaekGas = foer.n;
            }
            gg.front = 0;
            gg.frontAlfa = 1;
            this.ryk = Math.max(this.ryk, 16 * styrke);
            var e = this.knaldFx = this.knaldFx || { ringe: [], roeg: [], gnister: [] };
            e.x = a.x; e.y = a.y; e.styrke = styrke; e.blink = 1; e.stik = 1;
            e.ringe.push({ x: a.x, y: a.y, r: 10, liv: 1 });
            if (styrke > 0.6) e.ringe.push({ x: a.x, y: a.y, r: 2, liv: 1.15 });
            var n = Math.round(10 + 70 * styrke), i;
            for (i = 0; i < n; i++) {
                var v = r(0, Math.PI * 2), fart = r(50, 140 + 360 * styrke);
                e.gnister.push({ x: a.x, y: a.y + 5, vx: Math.cos(v) * fart, vy: Math.sin(v) * fart * 0.8 + 50, liv: r(0.5, 1), r: r(1, 2.8),
                                 farve: "hsl(" + Math.round(r(25, 55)) + ", 100%, " + Math.round(r(55, 75)) + "%)" });
            }
            for (i = 0; i < Math.round(4 + 9 * styrke); i++) e.roeg.push({ x: a.x + r(-10, 10), y: a.y + r(0, 12), vx: r(-26, 26), vy: r(-36, -10), r: r(5, 10), liv: r(0.8, 1.2) });
        }
        /* Resten af glasset fyldes med luft: den gas, der stroemmede ud, og
           det vand, der blev dannet, gav plads */
        var luft = gg.type.maks - Stof.gasMl(rum) - (gg.vand || 0);
        if (luft > 0.01) Stof.gasTil(rum, "luft", luft);
        if (NK.Lyd && NK.Lyd.knald) NK.Lyd.knald(styrke);
        this.besked(styrke > 0 ? "Knald!" : "Der skete ingenting.", styrke > 0 ? "gjort" : "info");
        this.haendelse("knald", { glas: gg, braender: br, styrke: styrke, energi: res.energi, foer: foer, reaktioner: res.reaktioner });
        this.aendret("knald");
        return true;
    };

    /* Knaldets gnister, roeg og trykboelge */
    P.opdaterKnald = function (dt) {
        var e = this.knaldFx, i;
        e.blink = Math.max(0, e.blink - dt * 3);
        e.stik = Math.max(0, e.stik - dt * 2.6);
        for (i = e.ringe.length - 1; i >= 0; i--) {
            e.ringe[i].r += dt * (220 + 440 * e.styrke);
            e.ringe[i].liv -= dt * 2.2;
            if (e.ringe[i].liv <= 0) e.ringe.splice(i, 1);
        }
        for (i = e.gnister.length - 1; i >= 0; i--) {
            var g = e.gnister[i];
            g.vx *= 1 - dt * 1.8;
            g.vy += 900 * 0.35 * dt;
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            g.liv -= dt * 1.4;
            if (g.liv <= 0) e.gnister.splice(i, 1);
        }
        for (i = e.roeg.length - 1; i >= 0; i--) {
            var p = e.roeg[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.r += dt * 16;
            p.liv -= dt * 0.6;
            if (p.liv <= 0) e.roeg.splice(i, 1);
        }
        if (e.blink <= 0 && e.stik <= 0 && !e.ringe.length && !e.gnister.length && !e.roeg.length) this.knaldFx = null;
    };

    /* ----- Tegning ------------------------------------------------------------ */
    P.tilpas = function () {
        return this.laerred.tilpas();
    };

    P.staarPaaBord = function (gg) {
        var S = NK.Scene;
        if (!gg.type.sprite || gg.sted || gg.i) return false;
        var bund = gg.p.y - gg.anker.y + gg.type.h;
        if (Math.abs(gg.p.v) >= 0.05) return false;
        if (bund > S.BORD - 3 && bund < S.FORKANT + 3 && !gg.paa) return true;
        var underlag = [S.BORD];
        if (gg.paa) underlag.push(gg.paa.p.y - gg.paa.anker.y + gg.paa.type.plade.y);
        (S.HYLDER || []).forEach(function (H) { underlag.push(H.y); });
        return underlag.some(function (u) { return Math.abs(bund - u) < 3; });
    };

    P.paaLuge = function (luge) {
        return this.liste.filter(function (x) { return x.paa === luge; });
    };

    /* ----- Faeldning paa en folie, set ovenfra (K10, sc2.5) -----------------
       Plastlommen har et skema (posten: skema: { soejler, raekker }, navnene
       paa draabeflaskerne), og hvert felt er sin egen beholder med
       lomme, soejle og raekke paa posten (typen draabe). Draaberne lander
       i feltets midte. Luppen laegges over et felt - eller flyver derhen,
       naar feltet klikkes - og saa viser zoomboblen den draabe, og linsen
       forstoerrer folien under sig. Koekkenrullen toerrer en draabe af,
       eller hele folien, naar den slippes paa lommen. En draabe, der
       bliver for stor (over maks), loeber ud i nabofeltet og bliver til
       en pyt paa folien, som alt andet spild. */
    P.iLomme = function (gg, lomme, soejle, raekke) {
        if (!lomme || !lomme.type.skema) return false;
        var t = lomme.type, x0 = lomme.p.x - lomme.anker.x, y0 = lomme.p.y - lomme.anker.y;
        gg.p = { x: x0 + t.skema.x0 + (soejle + 0.5) * t.celle.b, y: y0 + t.skema.y0 + (raekke + 0.5) * t.celle.h, v: 0 };
        gg.hjem = kopi(gg.p);
        /* Draabens overflade er, set ovenfra, dens midte: dér lander en
           draabe (opdaterEffekter), ogsaa foer feltet er tegnet */
        gg.niveau = gg.p.y;
        gg.iLomme = lomme;
        gg.felt = { soejle: soejle, raekke: raekke };
        gg.froe = 11 + 37 * (raekke * t.soejler + soejle);
        return true;
    };

    P.felterI = function (lomme) {
        return this.liste.filter(function (x) { return x.iLomme === lomme; });
    };

    /* Feltet, punktet er i, eller null */
    P.feltVed = function (pt) {
        for (var i = this.liste.length - 1; i >= 0; i--) {
            var f = this.liste[i];
            if (!f.kan.draabe || !this.synlig(f)) continue;
            var r = this.rekt(f, 0);
            if (pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h) return f;
        }
        return null;
    };

    P.lommeVed = function (pt) {
        for (var i = this.liste.length - 1; i >= 0; i--) {
            var l = this.liste[i];
            if (!l.kan.lomme || !this.synlig(l)) continue;
            var r = this.rekt(l, 0);
            if (pt.x >= r.x && pt.x <= r.x + r.b && pt.y >= r.y && pt.y <= r.y + r.h) return l;
        }
        return null;
    };

    /* Formlerne paa lommens kant: etiketten paa den draabeflaske, soejlen
       og raekken er navngivet efter. K10, tredje session: et skema uden
       navne (det frie forsoeg) har intet paa kanten (navne). */
    P.lommeTekster = function (lomme) {
        var mig = this, sk = (lomme.spec && lomme.spec.skema) || {};
        function tekst(n) {
            var fl = mig.g[n], e = fl && fl.etiket;
            return Array.isArray(e) ? e[0] : (e || n);
        }
        return { soejler: navne(sk.soejler).map(tekst), raekker: navne(sk.raekker).map(tekst) };
    };

    /* Den soejle og raekke, flasken i haanden hoerer til */
    P.lommeFremhaev = function (lomme) {
        var sk = (lomme.spec && lomme.spec.skema) || {};
        var fl = this.baerer || (this.klar ? this.g[this.klar] : null) || this.svaevende();
        if (!fl || !fl.kan.drypper) return null;
        return { soejle: navne(sk.soejler).indexOf(fl.navn), raekke: navne(sk.raekker).indexOf(fl.navn) };
    };

    /* Nabofeltet i samme raekke: til hoejre, eller til venstre i den sidste soejle */
    P.naboFelt = function (c) {
        if (!c.iLomme || !c.felt) return null;
        var mig = this, n = c.iLomme.type.soejler, s = c.felt.soejle < n - 1 ? c.felt.soejle + 1 : c.felt.soejle - 1;
        var ud = null;
        this.felterI(c.iLomme).forEach(function (f) { if (f.felt.raekke === c.felt.raekke && f.felt.soejle === s && mig.synlig(f)) ud = f; });
        return ud;
    };

    /* En draabe over maks loeber ud i nabofeltet: de to draaber bliver
       til én pyt paa folien med det hele i, og det er et uheld som alt
       andet spild (den gamle sc2.5's »loeberOver«). */
    P.draabeLoeberOver = function (c) {
        if (B.volumen(c) <= c.type.maks + 1e-6) return false;
        var nabo = this.naboFelt(c);
        var ud = B.udtagAlt(c);
        if (nabo && !B.tom(nabo)) Stof.bland(ud, B.udtagAlt(nabo));
        var x = nabo ? (c.p.x + nabo.p.x) / 2 : c.p.x, y = c.p.y;
        var fo = Stof.farve(ud, c.type.vejlaengde) || Stof.VAND;
        var farve = { r: fo.r, g: fo.g, b: fo.b, a: 0.8 };
        var cel = c.type.b;
        for (var i = 0; i < 12; i++) {
            this.draaber.push({ x: c.p.x + r(-6, 6), y: y, vx: r(-90, 90), vy: -r(30, 110), rad: r(1.4, 2.4), liv: 1, farve: farve, fysik: true, gulv: y + 4 });
        }
        /* F115: en pyt paa folien er draaberne selv, saa den ses gennem
           draabens vejlaengde, som draaberne blev tegnet med */
        this.nyPyt(x, cel * 0.75, farve, y, ud, c.type.vejlaengde);
        var py = this.pytter[this.pytter.length - 1];
        py.x = x;
        py.ry = c.type.h * 0.28;
        py.felter = nabo ? [c, nabo] : [c];
        c.spildtMaerker = Stof.faremaerker(ud);
        c.spildtFarer = Stof.farer(ud);
        this.uheld("overloeb", c, stor(c.titel) + (nabo ? " løb over i " + nabo.titel + "." : " løb over."));
        return true;
    };

    /* Koekkenrullen toerrer en draabe af - eller hele folien */
    P.toerFelt = function (gg, c) {
        var mig = this, felter = c.kan.lomme ? this.felterI(c).filter(function (f) { return !B.tom(f); }) : [c];
        if (!felter.length) { this.koer.start([NK.Koer.hjemTil(gg, 0.6, 20)], "hjem"); return false; }
        var trin = [];
        felter.forEach(function (f) {
            trin.push({ flyt: gg, til: { x: f.p.x - 30, y: f.p.y, v: -0.2 }, tid: 0.25, loeft: 8 });
            trin.push({ flyt: gg, til: { x: f.p.x + 30, y: f.p.y + 2, v: 0.1 }, tid: 0.3 });
            trin.push({ kald: function () { B.toem(f); f.gasUr = 0; mig.haendelse("toerret", f); mig.aendret("toer"); } });
        });
        trin.push({ kald: function () { if (NK.Lyd && NK.Lyd.papir) NK.Lyd.papir(); } });
        trin.push(NK.Koer.hjemTil(gg, 0.6, 20));
        this.koer.start(trin, "toer");
        return true;
    };

    /* Luppen laegges over et felt: zoomboblen viser det */
    P.lupPaa = function (lup, c) {
        lup.p = { x: c.p.x, y: c.p.y, v: 0 };
        lup.hjem = kopi(lup.p);
        lup.over = c;
        this.ordnDybde();
        this.vaelg(c.navn);
        this.haendelse("lup", { til: c });
        this.aendret("lup");
        return true;
    };

    /* Luppen flyver hen over et felt, der er klikket paa (klik er en
       genvej til det, et traek ville goere, M11) */
    P.lupTil = function (c) {
        var mig = this, lup = null;
        this.liste.forEach(function (x) { if (!lup && x.kan.lup && mig.synlig(x) && mig.baerer !== x) lup = x; });
        if (!lup || lup.over === c || this.koer.optaget()) return !!(lup && lup.over === c);
        this.frigoer(lup);
        this.koer.start([
            { flyt: lup, til: { x: c.p.x, y: c.p.y, v: 0 }, tid: 0.45, loeft: 6 },
            { kald: function () { mig.lupPaa(lup, c); } }
        ], "lup");
        return true;
    };

    /* Mens luppen baeres, viser boblen det felt, linsen er over */
    P.lupFoelg = function (lup) {
        var f = this.feltVed(lup.p);
        var nu = this.valgt ? this.g[this.valgt] : null;
        if (f && f.navn !== this.valgt) this.vaelg(f.navn);
        else if (!f && nu && nu.kan.draabe) this.vaelg(null);
    };

    P.tegnLupHer = function (ctx, gg, tid) {
        var mig = this, lomme = this.lommeVed(gg.p);
        T.tegnLup(ctx, gg, lomme ? function (c2) {
            mig.liste.forEach(function (x) {
                if ((x === lomme || x.iLomme === lomme) && mig.synlig(x)) mig.tegnGenstandHer(c2, x, tid);
            });
            mig.pytter.forEach(function (py) { if (py.felter) T.tegnPyt(c2, py); });
        } : null, this.hover === gg.navn);
    };

    /* Et glas, der rystes med knappen, loeftes lidt og vugger om sit anker */
    P.tegnGenstand = function (ctx, gg, tid) {
        /* F99: et glas paa hanens plads staar i kummen. Det tegnes kun over
           kummens midte og i dens aabning: forkanten og bordpladen skjuler
           det, der er nede i kummen - ogsaa et maaleglas, der er saenket
           ned, fordi det er for hoejt til hanen */
        var km = this.baerer !== gg ? this.kummeOm(gg) : null;
        if (km) {
            var kh = km.type.kumme, ks = km.skala || 1;
            ctx.save();
            ctx.beginPath();
            ctx.rect(-10000, -10000, 20000, 10000 + km.p.y);
            ctx.ellipse(km.p.x, km.p.y + (kh.dy || 0) * ks, (kh.rx || 46) * ks, (kh.ry || 9) * ks, 0, 0, Math.PI * 2);
            ctx.clip();
        }
        if (this.rystes !== gg) this.tegnGenstandHer(ctx, gg, tid);
        else {
            var w = this.rystUr * 17;
            ctx.save();
            ctx.translate(gg.p.x + Math.sin(w) * 4, gg.p.y - 10 + Math.abs(Math.cos(w)) * 3);
            ctx.rotate(Math.cos(w) * 0.12);
            ctx.translate(-gg.p.x, -gg.p.y);
            this.tegnGenstandHer(ctx, gg, tid);
            ctx.restore();
        }
        if (km) ctx.restore();
    };

    P.tegnGenstandHer = function (ctx, gg, tid) {
        var t = gg.type, k = gg.kan;
        if (gg.navn === "kaffekop") {
            if (!gg.skjult && !gg.iHaand) NK.Sprites.tegnPositur(ctx, "kaffekop", gg.p, gg.anker);
            return;
        }
        if (this.staarPaaBord(gg) && !k.fast && !k.lup) T.skygge(ctx, gg.p.x - gg.anker.x + t.b / 2, t.b * 0.45, 0.3, gg.p.y - gg.anker.y + t.h - 3);
        if (k.flamme) T.tegnBraender(ctx, gg, tid);
        /* K7: trykflasken, karret med slangerne og glasset paa hovedet */
        else if (k.trykflaske) T.tegnTrykflaske(ctx, gg, tid, gg.maerker);
        else if (k.kar) T.tegnKar(ctx, gg, tid, this.slangerTil(gg));
        else if (k.opsamler) T.tegnGasglas(ctx, gg, tid);
        /* K8: buretten i sit stativ */
        else if (k.buret) T.tegnBuret(ctx, gg, tid);
        else if (k.lampe) T.tegnLampe(ctx, gg, tid);
        else if (k.varmer) T.tegnVarmeplade(ctx, gg, tid);
        else if (k.vaegt) T.tegnVaegt(ctx, gg, this.vaegtTekst(gg), !this.baerer || this.baerer.paa !== gg);
        else if (k.luge) T.tegnLuge(ctx, gg, gg.skilt || (gg.spec && gg.spec.skilt) || "", gg.lys || 0, tid);
        else if (k.ophaeng) T.tegnOphaeng(ctx, gg);
        else if (k.dypper) T.tegnPodetraad(ctx, gg);
        else if (k.ph) T.tegnPHmeter(ctx, gg, !!gg.i || this.baerer === gg);
        /* K10: plastlommen, draaberne paa den og luppen (set ovenfra) */
        else if (k.lomme) T.tegnPlastlomme(ctx, gg, this.lommeTekster(gg), this.lommeFremhaev(gg));
        else if (k.draabe) { T.tegnFelt(ctx, gg, tid); gg.niveau = gg.p.y; }
        else if (k.lup) this.tegnLupHer(ctx, gg, tid);
        else if (k.holder) {
            /* K3: et glas paa en magnetomroerer har magneten i bunden, og
               vaesken hvirvler, naar den roerer */
            var pl = gg.paa && gg.paa.kan && gg.paa.kan.omroerer ? gg.paa : (this.roererUnder ? this.roererUnder(gg) : null);
            var magnet = pl && B.volumen(gg) > 0.5 && !(gg.spec && gg.spec.magnet === false) ? { roterer: !!pl.omroerer } : null;
            var boelge = this.baerer === gg ? this.ryst * 1.5 : (this.roerer === gg ? 0.8 : (this.rystes === gg ? 1.2 : (magnet && magnet.roterer ? 0.5 : 0)));
            gg.niveau = T.tegnBeholder(ctx, gg, tid, { boelge: boelge, magnet: magnet });
            /* K5: alufolien om glasset, tegnet oven paa det */
            if (gg.folieVis > 0) T.tegnFolie(ctx, gg);
            /* Et isbad har is i vandet (is: true paa posten, F40) */
            if (gg.spec && gg.spec.is && T.tegnIs) T.tegnIs(ctx, gg, gg.niveau);
            if (gg.bobler && gg.bobler.length && !t.skjulIndhold) T.tegnBobler(ctx, gg, gg.bobler);
        }
        else if (k.spatel) T.tegnSpatel(ctx, gg);
        else if (k.roerer) T.tegnStav(ctx, gg);
        else if (k.maaler) T.tegnTermometer(ctx, gg, !!gg.i || this.baerer === gg);
        else if (t.sprite) {
            if (k.fast) T.skygge(ctx, gg.p.x - gg.anker.x + t.b / 2, t.b * 0.45, 0.3, gg.p.y - gg.anker.y + t.h - 3);
            NK.Sprites.tegnPositur(ctx, t.sprite, gg.p, gg.anker, undefined, gg.skala);
            T.tegnEtiket(ctx, gg);
        }
        if (this.markeret(gg.navn)) T.tegnMarkering(ctx, this.rekt(gg, 0), tid, undefined, gg);
    };

    P.tegn = function (udenRyd) {
        var L = this.laerred, ctx = L.ctx, S = NK.Scene, mig = this;
        var tid = this.tid;
        L.friskTransform();
        if (!udenRyd) ctx.clearRect(0, 0, L.b, L.h);
        var sk = S.skala(L.b, L.h);
        ctx.save();
        ctx.translate(sk.dx, sk.dy);
        ctx.scale(sk.s, sk.s);
        if (this.forskyd) {
            /* Rummet glider: kun dets egen bredde tegnes */
            ctx.beginPath();
            ctx.rect(0, -2000, S.BREDDE, S.HOEJDE + 4000);
            ctx.clip();
            ctx.translate(this.forskyd, 0);
        }
        if (this.ryk > 0) ctx.translate((Math.random() - 0.5) * this.ryk, (Math.random() - 0.5) * this.ryk);

        var lv = this.laererVisning ? this.laererVisning() : {};
        T.tegnBaggrund(ctx, { plakat: this.plakat ? { x: this.plakat.x, y: this.plakat.y, regel: lv.plakatRegel || 0 } : null });
        if (this.ur && T.tegnUr) T.tegnUr(ctx, this.ur, this.urMinutter(), this.hover === "ur" || !!this.spring);
        if (this.pil && this.pilAktiv && T.tegnPil) T.tegnPil(ctx, this.pil, tid, this.hover === "naestepil");
        if (this.stinkskab) T.tegnStinkskabBag(ctx, this.stinkskab, tid, this.hover === "udsugning");
        /* K9: soden efter branden, paa vaeggen bag braenderen */
        if (this.sod > 0.01 && this.sodSted && T.tegnSod) T.tegnSod(ctx, this.sodSted, this.sod);

        /* Staar laereren bag bordet, tegnes han her: efter vaeggen og
           hylderne, foer alt paa bordet, og klippet ved bordets bagkant */
        if (this.tegnLaererBag) this.tegnLaererBag(ctx, tid);

        this.underlag.forEach(function (u) { if (!u.vis || u.vis()) T.tegnUnderlag(ctx, u); });
        /* K8: en pyt og en plet paa en burets flise tegnes med buretten
           (efter den), for flisen er en del af stativet og daekkede dem */
        var paaFlise = function (x) { return !!x.buret; };
        (this.pletter || []).forEach(function (pl) { if (!paaFlise(pl)) T.tegnPlet(ctx, pl); });
        this.pytter.forEach(function (py) { if (!paaFlise(py)) T.tegnPyt(ctx, py); });
        T.tegnSkaar(ctx, this.skaar);

        var sidst = [];
        this.liste.forEach(function (gg) {
            if (!mig.synlig(gg)) return;
            if (gg === mig.baerer || (gg.i && gg.i === mig.baerer)) { sidst.push(gg); return; }
            mig.tegnGenstand(ctx, gg, tid);
            if (gg.kan.buret) {
                (mig.pletter || []).forEach(function (pl) { if (pl.buret === gg.navn) T.tegnPlet(ctx, pl); });
                mig.pytter.forEach(function (py) { if (py.buret === gg) T.tegnPyt(ctx, py); });
            }
        });

        /* M16: det, der er klar, pulserer (et glas har allerede sin gule
           ramme), og maalet under musen faar den groenne */
        var kl = this.klar ? this.g[this.klar] : null;
        if (kl && this.synlig(kl) && !kl.kan.holder && !this.markeret(kl.navn)) T.tegnMarkering(ctx, this.rekt(kl, 0), tid, undefined, kl);
        if (kl && this.genvejMaal && this.g[this.genvejMaal]) T.tegnSlipMaal(ctx, this.rekt(this.g[this.genvejMaal], 0), tid, this.g[this.genvejMaal]);

        if (this.slipMaal) {
            if (this.slipMaal.indexOf("pyt:") === 0) {
                var py = this.pytter[+this.slipMaal.slice(4)];
                if (py) T.tegnSlipMaal(ctx, { x: py.x - py.rx, y: (py.y || S.BORD) - 8, b: py.rx * 2, h: 14 }, tid);
            } else {
                var m = this.g[this.slipMaal];
                if (m) T.tegnSlipMaal(ctx, this.rekt(m, 0), tid, m);
            }
        }

        if (this.straale) T.tegnStraale(ctx, this.straale.fra, this.straale.til, this.straale.farve, this.straale.bredde, tid);
        /* K9: ilden over glasset og taeppet, der slukker den */
        if (this.brand) this.tegnBrand(ctx, tid);
        sidst.forEach(function (gg) { mig.tegnGenstand(ctx, gg, tid); });
        if (this.spiseHaand) this.tegnSpis(ctx);
        T.tegnDraaber(ctx, this.draaber);
        T.tegnDampe(ctx, this.dampe);
        /* K7: knaldet fra en gas, der blev antaendt */
        if (this.knaldFx && T.tegnKnald) T.tegnKnald(ctx, this.knaldFx);
        if (this.stinkskab) T.tegnStinkskabFor(ctx, this.stinkskab);
        var ring = this.svaevRing();
        if (ring) T.tegnSvaevRing(ctx, ring, tid, this.hover === "svaevring");
        this.tegnTilsat(ctx);
        if (this.ur && this.hover === "ur" && !this.spring && !this.holdt && T.tegnUrSkilt) T.tegnUrSkilt(ctx, this.ur, "Vent 5 minutter");

        if (this.tegnLaerer) this.tegnLaerer(ctx, tid, { udenBoble: true });
        /* K5: dampene fra et slukket stinkskab slaar et sloer over lokalet.
           Kun et skab med kontakt kan slukkes, saa taage er 0 overalt ellers */
        if (this.taage > 0.01 && T.tegnTaage) T.tegnTaage(ctx, this.taage, this.taageFarve);

        /* Zoomboblen paa scenen, hvis bordet er sat op med boble: { x, y };
           ellers tegner siden den selv med tegnBoble, fx i panelet */
        var vb = this.bobleBeholder;
        if (this.boble && vb && this.bobleAlfa > 0.01) this.tegnBobleIScenen(ctx, tid);
        /* Taleboblen er oeverste lag: den skal kunne laeses, ogsaa naar
           den ellers ville havne under zoomboblen (F5) */
        if (this.tegnLaererBoble) this.tegnLaererBoble(ctx, tid);
        ctx.restore();
    };

    /* Zoomboblen paa scenen: en del af laboratoriet, der skalerer med det.
       En stiplet streg viser, hvilket glas den kigger ind i, og glassets
       navn staar under den. En lille lup paa kanten viser, at den kan
       klikkes stor. Den store visning vokser ud af hjoernet (storAlfa) og
       tegnes over alt andet paa en moerk flade; indholdet skaleres, saa
       kugler og skrift bliver lige saa skarpe, bare stoerre. */
    /* K7: et glas med gas har luft og ikke vand bag molekylerne, og den
       stiplede streg gaar til glassets midte og ikke til dets aabning, der
       sidder forneden - nede i karret */
    var GAS_BAGGRUND = { r: 40, g: 46, b: 56 };
    function bobleFarve(vb) {
        if (vb.kan && vb.kan.opsamler) return GAS_BAGGRUND;
        var fo = B.farve(vb) || Stof.VAND;
        return { r: fo.r * 0.35, g: fo.g * 0.35, b: fo.b * 0.35 };
    }
    function boblePeg(vb) {
        if (vb.kan && vb.kan.opsamler) return NK.tilVerden(vb.p, vb.anker, vb.type.b / 2, vb.type.h * 0.4);
        /* K8: buretten - stregen gaar til menisken */
        if (vb.kan && vb.kan.buret) {
            var bt = vb.type, Vb = B.volumen(vb);
            return NK.tilVerden(vb.p, vb.anker, bt.ror.x - bt.ror.halv, Math.max(bt.tragt.y1, Math.min(T.buretNiveau(bt, Vb), bt.nul + bt.nominel * bt.prMl)));
        }
        return B.aabning(vb);
    }

    P.tegnBobleIScenen = function (ctx, tid) {
        var vb = this.bobleBeholder, bo = this.boble, R = this.bobleR;
        var mik = vb.mikro || this.mikro;
        var farve = bobleFarve(vb);
        /* M26: under boblen staar glassets navn i ubestemt form, som i
           panelets overskrift - det er en etiket og ikke en saetning */
        var bn = vb.overskrift || vb.titel;
        var titel = bn.charAt(0).toUpperCase() + bn.slice(1);
        var e = NK.blod(this.storAlfa);
        if (e < 0.005) {
            mik.tegn(ctx, bo.x, bo.y, this.bobleAlfa, tid, this.synlig(vb) ? boblePeg(vb) : null, farve);
            ctx.save();
            ctx.globalAlpha = this.bobleAlfa;
            NK.tekst(ctx, titel, bo.x, bo.y + R + 14,
                { font: "700 14px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#f2c53d", kant: true, kantBredde: 3, kantFarve: "rgba(0,0,0,0.6)" });
            tegnLup(ctx, bo.x + R * 0.66, bo.y + R * 0.66, this.hover === "boble");
            ctx.restore();
            return;
        }
        var st = this.storBobleMaal();
        var x = bo.x + (st.x - bo.x) * e, y = bo.y + (st.y - bo.y) * e, r = R + (st.r - R) * e;
        ctx.save();
        ctx.globalAlpha = 0.62 * e;
        ctx.fillStyle = "#07090d";
        ctx.fillRect(-5000, -5000, 10000, 10000);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = this.bobleAlfa * e;
        ctx.fillStyle = "#101318";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(r / R, r / R);
        mik.tegn(ctx, 0, 0, this.bobleAlfa, tid, null, farve);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = this.bobleAlfa * e;
        NK.tekst(ctx, titel, x, y + r + 22,
            { font: "700 18px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#f2c53d", kant: true, kantBredde: 3, kantFarve: "rgba(0,0,0,0.6)" });
        tegnLuk(ctx, x + r * 0.74, y - r * 0.74);
        ctx.restore();
    };

    /* Luppen paa den lille boble og krydset paa den store */
    function tegnLup(ctx, x, y, hover) {
        ctx.fillStyle = hover ? "rgba(242, 197, 61, 0.95)" : "rgba(20, 24, 31, 0.85)";
        ctx.strokeStyle = hover ? "#14181e" : "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x - 1.5, y - 1.5, 5, 0, Math.PI * 2);
        ctx.moveTo(x + 2, y + 2);
        ctx.lineTo(x + 6.5, y + 6.5);
        ctx.stroke();
    }

    function tegnLuk(ctx, x, y) {
        ctx.fillStyle = "rgba(20, 24, 31, 0.9)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5);
        ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5);
        ctx.stroke();
    }

    /* ----- Den store zoomboble ---------------------------------------------
       Som luppen i den gamle sc6.8: et klik paa boblen i hjoernet viser den
       stor midt paa scenen, over alt andet, og imens kan intet andet
       roeres. Et klik hvor som helst lukker den, og siden lukker den med
       Esc. Den viser stadig det valgte glas og lever videre. */
    /* Midt i den synlige del af laerredet (i scenens koordinater), med
       plads under sig til navnet og beskeden */
    P.storBobleMaal = function () {
        var S = NK.Scene, x0 = 0, y0 = 0, b = S.BREDDE, h = S.HOEJDE;
        if (this.laerred && this.laerred.b) {
            var sk = S.skala(this.laerred.b, this.laerred.h);
            x0 = -sk.dx / sk.s; y0 = -sk.dy / sk.s;
            b = this.laerred.b / sk.s; h = this.laerred.h / sk.s;
        }
        return { x: x0 + b / 2, y: y0 + h * 0.45, r: Math.max(this.bobleR, Math.min(b * 0.36, h * 0.38)) };
    };

    P.bobleVises = function () {
        return !!(this.boble && this.bobleBeholder && this.bobleAlfa > 0.5);
    };

    P.overBoble = function (pt) {
        if (this.storBoble) return true;
        if (!this.bobleVises() || !pt) return false;
        return Math.hypot(pt.x - this.boble.x, pt.y - this.boble.y) < this.bobleR + 4;
    };

    P.aabnStorBoble = function () {
        if (this.storBoble || !this.bobleVises() || this.baerer) return false;
        this.storBoble = true;
        this.besked("Klik hvor som helst, eller tryk Esc, for at lukke den store visning.");
        this.aendret("boble");
        return true;
    };

    P.lukStorBoble = function () {
        if (!this.storBoble) return false;
        this.storBoble = false;
        this.aendret("boble");
        return true;
    };

    /* Den plads, zoomboblen og dens navn optager paa tegnebordet:
       { x, y, b, h }, eller null uden boble paa scenen. Opstillingen skal
       holde den fri. */
    P.bobleRekt = function () {
        if (!this.boble) return null;
        var R = this.bobleR;
        return { x: this.boble.x - R, y: this.boble.y - R, b: 2 * R, h: 2 * R + 26 };
    };

    /* Zoomboblen tegnet paa et andet laerred med centrum i (cx, cy) */
    P.tegnBoble = function (ctx, cx, cy) {
        var vb = this.bobleBeholder;
        if (!vb || this.bobleAlfa < 0.01) return false;
        (vb.mikro || this.mikro).tegn(ctx, cx, cy, this.bobleAlfa, this.tid, null, bobleFarve(vb));
        return true;
    };
}());
