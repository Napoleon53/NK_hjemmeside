/* =====================================================================
   titrerudstyr.js - det, udstyret til praecise titreringer kan

   Typerne staar som data i udstyr.js (fuldpipette10, fuldpipette25,
   maalekolbe, magnetroerer, phelektrode, pufferglas). Her staar
   evnerne, og filen indlaeses kun af de forsoeg, der bruger dem - efter
   bord.js og tegning.js. Den laegger sig uden om bordets metoder og
   sender alt andet udstyr videre til dem, saa et bord uden dette udstyr
   er uaendret.

     Fuldpipetten   suger praecis sit maerke (plus eller minus typens
                    spredning) og toemmer det hele i det naeste glas
     Maalekolben    er foerst blandet, naar den er vendt (vendKolbe).
                    Suges der af den foer, er proeven for tynd
     Magnetroereren staar paa burettens fod: posten til buretten siger
                    hvilken (roerer: "navn"). Et klik taender den
     Buretten       posten kan slaa tre ting til:
                      skyl: mL        den foerste paafyldning er et skyl
                      loesTragt: true tragten tages af og saettes paa
                                      (og sproejteflasken kan skylle den)
                      luft: mL        saa meget skal loebe ud, foer
                                      spidsen er fyldt
                      tragtSelv: true tragten kommer paa, mens der haeldes,
                                      og af igen af sig selv
                      holdHane: true  hanen er aaben, saa laenge den holdes
                                      nede: foerst langsomt, saa hurtigt.
                                      Et kort klik giver én draabe
                      aflaesBund: true  zoomet er taettere paa, og bunden af
                                      menisken er aflaesningen (tegning.js)
                      aflaesKant: true  samme zoom til en moerk vaeske, der
                                      aflaeses ved overkanten
     Vaegten        nulstillerSelv: true  en tom skaal, der kommer paa plads,
                                      giver 0, og vaegten kan ikke
                                      nulstilles uden skaalen. Andet kan ikke
                                      stilles paa den
     Et glas        maerkat: { tekst, x, y, b }  en hvid maerkat paa glasset
                    magnet: false     faar ingen magnet paa omroereren
                    bliverPaa: true   gaar tilbage paa sin plade (vejebaaden
                                      paa vaegten), naar der er haeldt fra
                                      den, men kan ogsaa stilles paa bordet
                                      Man rammer den ogsaa over skaalen og
                                      paa det, den staar paa, og den faar
                                      kun det fra en sproejteflaske, der er
                                      plads til
                    flaskeHjem: true  flasken, der haelder i det, gaar hjem
                                      bagefter i stedet for at svaeve
                    haeldAlt: true    haelder alt ned i en maalekolbe uden
                                      feltet »Fyld op til« (med haeldMl: 0)
                    holderT: 95       elkedlen: indholdet holdes varmt
                    tauLuft: 900      koeler saa langsomt i luften (s)
     pH-elektroden  posten kan slaa kalibrering til (kalibreres: true);
                    et glas med spec.puffer er en pufferoploesning
                    skylles: { med: "vand", over: "vask" }  elektroden kan
                                      skylles med sproejteflasken: træk den
                                      ene til den anden, eller elektroden
                                      til vasken. gg.skyllet er sand, til
                                      den kommer ned i et glas
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, Stof = NK.Stof, T = NK.Tegning, P = NK.Bord.prototype;

    function r(a, b) { return a + Math.random() * (b - a); }
    function kopi(p) { return { x: p.x, y: p.y, v: p.v || 0 }; }
    function stor(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function omkring(navn, fn) { P[navn] = fn(P[navn]); }

    /* ----- Fuldpipetten ----------------------------------------------- */
    P.pipetteKan = function (gg, c) {
        var m = c.kan;
        if (m.ophaeng) return !gg.last && this.ledigKrog(c) >= 0;
        if (gg.last) return !!((m.holder && !m.pulver && !m.flaske && !m.drypper && !m.sproejter && !m.buret) || m.vask || m.affald);
        return !!(m.holder && !m.pulver && !m.drypper && !m.sproejter && !m.buret && B.volumen(c) > 0.05);
    };

    /* Ankerets positur, naar spidsen skal staa i (x, y) med haeldningen v */
    function medSpids(gg, x, y, v) {
        var L = gg.type.laengde;
        return { x: x + Math.sin(v) * L, y: y - Math.cos(v) * L, v: v };
    }

    P.pipetter = function (gg, c) {
        if (this.proppet(c)) return this.lukket(gg, c, "Der sidder en prop i " + c.titel + ". Tag den af først.");
        this.frigoer(gg);
        return gg.last ? this.toemPipette(gg, c) : this.fyldPipette(gg, c);
    };

    P.fyldPipette = function (gg, c) {
        var mig = this, t = gg.type, V = B.volumen(c);
        /* De fire portioner a 25 mL i 100 mL skal kunne tages alle fire */
        if (V < t.mL - 0.3) {
            this.besked("Der er ikke nok i " + c.titel + " til at fylde " + gg.titel + " til mærket.", "advarsel");
            this.koer.start([], "ingen");
            this.stilTilbage(gg);
            this.haendelse("pipetteLidt", { fra: c, pipette: gg });
            return true;
        }
        var mL = Math.min(V, t.mL + r(-t.spredning, t.spredning));
        var uklar = this.ublandet(c);
        if (this.aaben(c)) this.vaelg(c.navn);
        var o = B.aabning(c);
        var bund = c.p.y - c.anker.y + c.type.h - 8;
        var flade = c.niveau === null || c.niveau === undefined ? o.y + 40 : c.niveau;
        var dyb = Math.min(bund, Math.max(flade + 12, o.y + 30)) - o.y;
        /* Kroppen skal blive over aabningen */
        dyb = Math.min(dyb, t.laengde - t.krop.y1 - 2);
        gg.last = { opl: Stof.ny(c.indhold.T), mL: mL, fra: c.navn };
        gg.fyldt = 0;
        var suget = 0;
        this.koer.start([
            { flyt: gg, til: function () { return medSpids(gg, o.x, o.y - 10, 0); }, tid: 0.6, loeft: 20 },
            { flyt: gg, til: function () { return medSpids(gg, o.x, o.y + dyb, 0); }, tid: 0.4, loeft: 0 },
            { tid: 1.3, hver: function (s) {
                var nu = mL * Math.min(1, s), d = B.udtag(c, nu - suget);
                /* Er kolben ikke vendt, er den oeverste del tyndere: en del
                   af det opløste bliver i kolben */
                if (uklar) Object.keys(d.n).forEach(function (x) {
                    var bliver = d.n[x] * (1 - uklar);
                    d.n[x] -= bliver;
                    c.indhold.n[x] = (c.indhold.n[x] || 0) + bliver;
                });
                Stof.bland(gg.last.opl, d);
                suget = nu;
                gg.fyldt = Math.min(1, s);
            } },
            { kald: function () {
                gg.fyldt = 1;
                if (c.blandetV !== undefined) c.blandetV = Math.min(c.blandetV, B.volumen(c));
                mig.haendelse("pipetteFyldt", { fra: c, pipette: gg, mL: mL, ublandet: !!uklar });
                mig.aendret("pipette");
            } },
            { flyt: gg, til: function () {
                var y = o.y - 10;
                return y - t.laengde < 8 ? medSpids(gg, o.x + c.type.b / 2 + 16, Math.max(y, t.laengde + 8), 0) : medSpids(gg, o.x, y, 0);
            }, tid: 0.45, loeft: 0 },
            { kald: function () {
                gg.svaev = { maal: c, ur: Infinity };
                mig.tilFront(gg);
                mig.klar = gg.navn;       /* goerKlar siger nej, saa laenge koereplanen er i gang */
                mig.besked(stor(gg.titel) + " er fyldt til mærket. Klik på det glas, den skal tømmes i.");
                mig.aendret("svaev");
            } }
        ], "pipette");
        return true;
    };

    P.toemPipette = function (gg, c) {
        var mig = this, last = gg.last, vaek = !!(c.kan.vask || c.kan.affald);
        var o = B.aabning(c), v = c.underBuret ? 0.3 : 0.12, givet = 0;
        var farve = Stof.farve(last.opl, 1) || Stof.VAND, ialt = last.opl.V;
        if (!vaek && this.aaben(c)) this.vaelg(c.navn);
        gg.svaev = null;
        this.koer.start([
            { flyt: gg, til: function () { return medSpids(gg, o.x + (c.underBuret ? 5 : 0), o.y + (vaek ? -6 : 10), v); }, tid: 0.6, loeft: 24 },
            { tid: 1.6, hver: function (s) {
                var nu = ialt * Math.min(1, s), d = Stof.del(last.opl, Math.max(0, Math.min(nu - givet, last.opl.V)));
                if (!vaek) { B.haeldI(c, d, true); mig.tjekOverloeb(c); }
                givet = nu;
                gg.fyldt = 1 - Math.min(1, s);
                var sp = NK.tilVerden(gg.p, gg.anker, 0, gg.type.laengde);
                mig.straale = { fra: sp, til: { x: sp.x, y: vaek ? o.y + 6 : (c.niveau === null || c.niveau === undefined ? o.y + 60 : Math.max(sp.y + 2, c.niveau)) }, farve: farve, bredde: 1.6 };
            } },
            { kald: function () {
                mig.straale = null;
                gg.last = null;
                gg.fyldt = 0;
                if (mig.klar === gg.navn) mig.klar = null;
                mig.haendelse("pipetteret", { til: c, fra: last.fra, pipette: gg, mL: last.mL });
                mig.aendret("haeldt");
            } },
            { kald: function () { mig.stilTilbage(gg); } }
        ], "pipette");
        return true;
    };

    omkring("kanModtage", function (foer) {
        return function (gg, c) {
            /* Vaegten, der nulstiller sig selv, er kun til sin egen skaal */
            if (gg && c && c.spec && c.spec.nulstillerSelv && !(gg.spec && gg.spec.paa === c.navn)) return false;
            if (gg && c && gg.kan.pipette) return gg !== c && this.synlig(c) && this.pipetteKan(gg, c);
            /* Vejebaaden er til fast stof (og en skylning fra sproejteflasken).
               Flasker og glas haeldes der ikke fra: ellers tog den imod alt,
               der blev stillet i naerheden */
            if (gg && c && c.spec && c.spec.bliverPaa && gg.kan.holder && !gg.kan.pulver && !gg.kan.sproejter) return false;
            /* En kolbe med magnet i kan ikke faa sin prop paa buretten osv.:
               alt andet er bordets egen sag */
            return foer.call(this, gg, c);
        };
    });
    omkring("moede", function (foer) {
        return function (gg, c, pt) {
            if (gg.kan.pipette && !c.kan.ophaeng) return this.pipetter(gg, c);
            if (gg.kan.sproejter && c.kan.buret) {
                if (c.tragtAf) this.skiftTragt(c, false);
                c.vand = true;
                return this.sproejt(gg, c, 10) !== false;
            }
            return foer.call(this, gg, c, pt);
        };
    });
    P.brug = P.moede;
    omkring("kanGentage", function (foer) {
        return function (sv) { return sv.kan.pipette ? false : foer.call(this, sv); };
    });
    /* En pipette, der svaever, haenges paa plads i sin klemme - ogsaa fyldt */
    omkring("stilSvaevendeNed", function (foer) {
        return function (straks) {
            var sv = this.svaevende();
            if (!sv || !sv.kan.pipette) return foer.call(this, straks);
            sv.svaev = null;
            this.koer.slipFri(sv);
            this.stilTilbage(sv);
            return sv;
        };
    });
    omkring("musNed", function (foer) {
        return function (gg, c, rk, ob) {
            return gg.kan.pipette ? Math.max(60, rk.y + rk.h - ob.y) : foer.call(this, gg, c, rk, ob);
        };
    });

    /* ----- Maalekolben -------------------------------------------------- */
    /* 0, naar kolben er blandet, ellers den andel af det oploeste, en
       proeve fra toppen faar med. blandetV: rumfanget ved sidste vending */
    P.ublandet = function (c) {
        if (!c.kan.maalekolbe) return 0;
        if (B.volumen(c) <= (c.blandetV || 0) + 0.3) return 0;
        var stoffer = Object.keys(c.indhold.n).filter(function (x) { return c.indhold.n[x] > 5; });
        return stoffer.length ? r(0.6, 0.85) : 0;
    };

    P.vendKolbe = function (gg, gange) {
        var mig = this, prop = null;
        gange = gange || 10;
        this.liste.forEach(function (x) { if (x.kan.prop && x.i === gg) prop = x; });
        if (this.koer.optaget() || this.baerer) return false;
        if (!prop) { this.besked("Sæt proppen i " + gg.titel + ", før den vendes.", "advarsel"); return false; }
        if (B.volumen(gg) < 1) { this.besked(stor(gg.titel) + " er tom."); return false; }
        this.vaelg(gg.navn);
        var a = gg.anker, t = gg.type, cx = t.b / 2 - a.x, cy = t.h * 0.62 - a.y;
        var hjem = kopi(gg.p), rel = { dx: prop.rel.dx, dy: prop.rel.dy, v: prop.rel.v };
        var midt = { x: hjem.x + cx, y: Math.min(hjem.y + cy - 70, NK.Scene.BORD - 130) };
        function stil(v) {
            var c = Math.cos(v), s = Math.sin(v);
            gg.p = { x: midt.x - (cx * c - cy * s), y: midt.y - (cx * s + cy * c), v: v };
            prop.rel = { dx: rel.dx * c - rel.dy * s, dy: rel.dx * s + rel.dy * c, v: rel.v };
        }
        this.koer.start([
            { flyt: gg, til: { x: midt.x - cx, y: midt.y - cy, v: 0 }, tid: 0.5, loeft: 0 },
            { tid: gange * 0.62, hver: function (s) {
                stil(Math.PI * (1 - Math.cos(Math.min(1, s) * gange * 2 * Math.PI)) / 2);
            } },
            { kald: function () { stil(0); prop.rel = rel; } },
            { flyt: gg, til: hjem, tid: 0.5, loeft: 0 },
            { kald: function () {
                gg.blandetV = B.volumen(gg);
                if (gg.lag) { Stof.bland(gg.indhold, gg.lag); gg.lag = null; }
                mig.besked(stor(gg.titel) + " er vendt " + gange + " gange.");
                mig.haendelse("vendt", { til: gg, gange: gange });
                mig.aendret("vendt");
            } }
        ], "vend");
        return true;
    };

    omkring("haendelse", function (foer) {
        return function (type, data) {
            if (data && data.fra && data.fra.kan && data.fra.kan.maalekolbe && (type === "vask" || type === "affald")) data.fra.blandetV = 0;
            return foer.call(this, type, data);
        };
    });

    omkring("kanFyldeOp", function (foer) {
        return function (gg, c) {
            /* bord.reddes: opløsningen er havnet i et forkert glas og skal videre i ét haeld */
            if (gg && c && c.kan.maalekolbe && ((gg.spec && gg.spec.haeldAlt) || this.reddes === gg)) return false;
            return foer.call(this, gg, c);
        };
    });

    /* ----- Magnetomroereren ---------------------------------------------- */
    P.roererUnder = function (gg) {
        var bu = gg && gg.underBuret, n = bu && bu.spec && bu.spec.roerer;
        return n && this.g[n] ? this.g[n] : null;
    };
    omkring("omgivelser", function (foer) {
        return function (gg) {
            var s = foer.call(this, gg), ro = this.roererUnder(gg);
            if (ro && ro.omroerer && this.baerer !== gg) s.roer = true;
            if (gg.spec && gg.spec.holderT) { s.T = gg.spec.holderT; s.tau = 1; }
            else if (gg.spec && gg.spec.tauLuft) s.tau = gg.spec.tauLuft;
            return s;
        };
    });
    omkring("klik", function (foer) {
        return function (navn, pt) {
            var gg = this.g[navn];
            if (gg && this.synlig(gg) && !this.baerer && !(this.laererOptaget && this.laererOptaget())) {
                if (gg.kan.omroerer && !gg.kan.varmer && !this.klar) { if (NK.Lyd) NK.Lyd.laasOp(); return this.omroer(gg); }
                /* Et klik paa omroereren, mens et glas er klar, stiller
                   glasset under buretten, som den staar ved */
                if (gg.kan.omroerer && !gg.kan.varmer && this.klar) {
                    var bu = this.buretOver(gg), kl = this.g[this.klar];
                    if (bu && kl && kl.kan.holder && !kl.kan.flaske) return foer.call(this, bu.navn, null);
                }
                if (gg.kan.pipette && !this.klar && !gg.svaev) {
                    if (NK.Lyd) NK.Lyd.laasOp();
                    this.goerKlar(gg);
                    this.besked("Klik på det glas, " + gg.titel + " skal " + (gg.last ? "tømmes i." : "fyldes fra."));
                    return false;
                }
                /* Tragten paa buretten */
                if (gg.kan.buret && gg.spec.loesTragt && pt && !this.klar && this.paaTragt(gg, pt)) return this.skiftTragt(gg);
            }
            return foer.call(this, navn, pt);
        };
    });
    P.buretOver = function (ro) {
        return this.liste.filter(function (x) { return x.kan.buret && x.spec && x.spec.roerer === ro.navn; })[0] || null;
    };
    /* Et glas, der slippes paa omroereren, hoerer til under buretten */
    omkring("kanTilBuret", function (foer) {
        return function (gg, bu) {
            if (gg.kan.maalekolbe || (gg.spec && gg.spec.bliverPaa)) return false;
            /* Vandet, buretten skylles med til sidst */
            if (gg.kan.sproejter) return !!bu.spec.skyl && B.volumen(gg) > 0.05;
            return foer.call(this, gg, bu);
        };
    });
    omkring("buretScore", function (foer) {
        return function (gg, bu, fod, tud) {
            if (!gg.kan.sproejter && !gg.kan.flaske) return foer.call(this, gg, bu, fod, tud);
            /* Buretten er hoej og tragten smal: flasken maa slippes overalt
               langs roeret, og den haelder altid i tragten */
            var o = B.aabning(bu), dx = tud ? Math.abs(tud.x - o.x) : 999;
            return dx < 48 && tud.y > o.y - 60 && tud.y < this.buretSpids(bu).y ? dx * 0.5 : null;
        };
    });
    /* sigterBredt i opstillingen: musen inde over glasset er nok, saa det
       ikke er kun tuden, der sigter. Et glas, der staar bag det slupne,
       er her altid det, der skal haeldes i.
       Musen vinder over tuden: tuden sidder til siden for haanden, og er
       musen inde paa ét glas, maa der ikke haeldes i naboen. bord.ventetMaal
       er det glas, vejledningens pil peger paa (app.js); det rammes ogsaa,
       naar musen er lidt ved siden af. Der haeldes ikke tilbage i en
       flaske, der bare staar i naerheden. */
    var VENTET = 24;
    /* Staar baaden paa bordet, er der andet i naerheden, og saa skal der
       sigtes: musen paa baaden, eller det baarne loeftet ind over den. Noget,
       der stilles ved siden af, bagved eller foran, rammer den ikke */
    function paaBaaden(bord, gg, c, pt, fod, tud) {
        var a = bord.rekt(c, 0), midt = a.x + a.b / 2;
        if (pt.x > a.x - 14 && pt.x < a.x + a.b + 14 && pt.y > a.y - 16 && pt.y < a.y + a.h + 16) return Math.abs(pt.x - midt) * 0.1 - 100;
        var x = tud ? tud.x : fod.x;
        return fod.y < Math.min(a.y - 4, NK.Scene.BORD - 4) && fod.y > a.y - 90 && x > a.x - 14 && x < a.x + a.b + 14 ? 50 + Math.abs(x - midt) : null;
    }
    omkring("sigteScore", function (foer) {
        return function (gg, c, pt, fod, tud, stiller) {
            var bredt = gg.spec && gg.spec.sigterBredt, q, ved;
            if (pt && c.spec && c.spec.bliverPaa && !c.paa && c !== gg) return paaBaaden(this, gg, c, pt, fod, tud);
            if (pt && c.kan.holder && (bredt || this.ventetMaal === c)) {
                q = this.rekt(c, 0); ved = Math.abs(pt.x - q.x - q.b / 2) * 0.1;
                if (this.ventetMaal === c && pt.x > q.x - VENTET && pt.x < q.x + q.b + VENTET && pt.y > q.y - 60 && pt.y < q.y + q.h + 10) return ved - 200;
                if (bredt && (c.kan.flaske || c.kan.sproejter) && !gg.kan.flaske && !gg.kan.sproejter) return null;
                /* Foden paa bordet: saa er man ved at stille noget. Ved siden af
                   glasset, eller foran det med musen helt nede ved bunden,
                   haeldes der ikke */
                if (bredt && stiller && !(c.spec && c.spec.bliverPaa) && (pt.x <= q.x || pt.x >= q.x + q.b || pt.y > q.y + q.h * 0.78)) return null;
                if (bredt && !c.kan.flaske && !c.kan.pulver && !c.kan.drypper && !c.kan.sproejter &&
                    !(c.underBuret && c.spec && c.spec.magnet === false && gg.type.navn === "kolbe") &&
                    pt.x > q.x && pt.x < q.x + q.b && pt.y > q.y && pt.y < q.y + q.h) return ved - 100;
            }
            var s = foer.call(this, gg, c, pt, fod, tud, stiller);
            /* En kolbe, der slippes paa affaldsbaegeret under buretten, skal
               staa dér. Den skal ikke haeldes ud i baegeret */
            if (c.underBuret && c.spec && c.spec.magnet === false && gg.type.navn === "kolbe") return null;
            if (s === null && pt && c.kan.buret && gg.kan.holder && !gg.kan.flaske && !(gg.spec && gg.spec.sigterBredt)) {
                /* Kolben slippes et sted paa buretten eller paa glasset under den */
                var sp = this.buretSpids(c);
                return Math.abs(pt.x - sp.x) < 48 && pt.y > B.aabning(c).y - 20 && pt.y < this.buretFlise(c).y + 40 ? 60 + Math.abs(pt.x - sp.x) : null;
            }
            if (s === null && pt && c.spec && c.spec.bliverPaa && c.paa && c.paa !== gg) {
                /* En lav skaal er svaer at ramme: luften over den og det,
                   den staar paa, taeller med */
                var a = this.rekt(c, 0), u = this.rekt(c.paa, 0);
                if (pt.x > a.x - (stiller ? 20 : 30) && pt.x < a.x + a.b + (stiller ? 20 : 30) && pt.y > a.y - 130 && pt.y < u.y + u.h) return 50 + Math.abs(pt.x - a.x - a.b / 2);
            }
            if (s !== null || !pt || !gg.spec || !gg.spec.sigterBredt || !c.kan.holder || c.kan.flaske || c.kan.pulver || c.kan.drypper) return s;
            var rk = this.rekt(c, 0);
            if (pt.x < rk.x || pt.x > rk.x + rk.b || pt.y < rk.y || pt.y > rk.y + rk.h) return null;
            return 60 + Math.abs(pt.x - rk.x - rk.b / 2);
        };
    });

    /* Er bordet for fuldt til, at glasset under buretten kan stilles et nyt
       sted med luft omkring, stilles det tilbage, hvor det stod fra start,
       eller det bytter plads med det nye glas */
    omkring("stilUnderBuret", function (foer) {
        return function (nyt) {
            var mig = this, egen = Object.prototype.hasOwnProperty.call(this, "ledigtSted"), led = this.ledigtSted;
            this.ledigtSted = function (gg, x0) { return led.call(mig, gg, x0) || startSted(mig, gg, gg.startSted) || startSted(mig, gg, nyt.startSted, nyt) ||
                (nyt.hjem && !nyt.hjemBuret && startSted(mig, gg, nyt.hjem, nyt)) || forrest(mig, gg, x0); };
            try { return foer.apply(this, arguments); }
            finally { if (egen) this.ledigtSted = led; else delete this.ledigtSted; }
        };
    });
    /* Sidste udvej: i forreste raekke, foran det, der staar bagest. Det maa ikke
       staa i vejen for andet i forreste raekke */
    function forrest(bord, gg, x0) {
        var S = NK.Scene, linje = S.BORD + (S.DYBDE || 0) - 4, gammel = gg.p, fod = bord.fod(gg), ud = null;
        for (var k = 0; k <= 240 && !ud; k++) {
            var x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 5;
            if (x < 60 || x > S.BREDDE - 60) continue;
            gg.p = { x: gammel.x + x - fod.x, y: gammel.y + linje - fod.y, v: 0 };
            var r = bord.rekt(gg, 6);
            var fri = bord.liste.every(function (o) {
                if (o === gg || !bord.synlig(o) || bord.fod(o).y < S.BORD + 20 || o.i) return true;
                var q = bord.rekt(o, 0);
                return r.x + r.b <= q.x || q.x + q.b <= r.x;
            });
            if (fri) ud = kopi(gg.p);
        }
        gg.p = gammel;
        return ud;
    }
    function startSted(bord, gg, sted, nyt) {
        if (!sted) return null;
        /* Et andet glas' plads: samme midte og samme fod */
        if (nyt) {
            var g0 = nyt.p; nyt.p = sted;
            var f = bord.fod(nyt); nyt.p = g0;
            var h = bord.fod(gg);
            sted = kopi(gg.p); sted.x += f.x - h.x; sted.y += f.y - h.y;
        }
        var gammel = gg.p;
        gg.p = sted;
        var r = bord.rekt(gg, -4);         /* glas maa staa helt taet */
        gg.p = gammel;
        var fri = bord.liste.every(function (o) {
            if (o === gg || o === nyt || !bord.synlig(o) || o.svaev) return true;
            var q = bord.rekt(o, 0);
            return r.x + r.b <= q.x || q.x + q.b <= r.x || r.y + r.h <= q.y || q.y + q.h <= r.y;
        });
        return fri ? kopi(sted) : null;
    }

    /* Den lave baad maa ikke gemme sig bag det, der staar laengere fremme paa
       bordet (affaldsdunken, spatlerne): saa glider den ud til naermeste side */
    function visFri(bord, gg) {
        /* foran den bagerste raekke, saa omroereren heller ikke daekker den */
        gg.p.y += Math.max(0, NK.Scene.BORD + 30 - bord.fod(gg).y);
        var retning = 0;          /* samme vej hele tiden, ellers staar den og svinger */
        for (var n = 0; n < 6; n++) {
            var r = bord.rekt(gg, 0), midt = r.x + r.b / 2;
            var o = bord.liste.filter(function (u) {
                if (u === gg || u.svaev || !u.type.sprite || !bord.synlig(u) || bord.fod(u).y < NK.Scene.BORD + 31) return false;
                var q = bord.rekt(u, 0);
                return q.h > r.h && Math.min(r.x + r.b, q.x + q.b) - Math.max(r.x, q.x) > r.b * 0.25;
            })[0];
            if (!o) return;
            var k = bord.rekt(o, 0), venstre = k.x - r.b / 2 - 4, hoejre = k.x + k.b + r.b / 2 + 4;
            if (!retning) retning = midt < k.x + k.b / 2 ? -1 : 1;
            if (venstre < r.b / 2 + 10) retning = 1;
            if (hoejre > NK.Scene.BREDDE - r.b / 2 - 10) retning = -1;
            var til = retning < 0 ? venstre : hoejre;
            gg.p.x += til - midt;
        }
    }

    /* ----- Vejebaaden hoerer til paa vaegten ------------------------------ */
    function paaSinPlade(bord, gg, straks) {
        gg.svaev = null;
        gg.hjem = kopi(gg.hjemPaa.p);
        if (straks) { gg.p = kopi(gg.hjem); bord.hjemme(gg); }
        else bord.koer.start([NK.Koer.hjemTil(gg, 0.5, 24)], "hjem");
        return gg;
    }
    omkring("stilSvaevendeNed", function (foer) {
        return function (straks) {
            var sv = this.svaevende();
            if (!sv || !sv.spec || !sv.spec.bliverPaa || !sv.hjemPaa) return foer.call(this, straks);
            this.koer.slipFri(sv);
            if (sv.paaBordet) {
                /* Den stod paa bordet, og dér kommer den hen igen */
                sv.svaev = null;
                if (straks) sv.p = kopi(sv.hjem);
                else this.koer.start([NK.Koer.hjemTil(sv, 0.5, 24)], "hjem");
                return sv;
            }
            return paaSinPlade(this, sv, straks);
        };
    });
    omkring("saetNed", function (foer) {
        return function (gg, pt) {
            if (!gg.spec || !gg.spec.bliverPaa || !gg.hjemPaa) return foer.call(this, gg, pt);
            /* Sluppet over bordpladen staar den dér; hoejere oppe gaar den
               tilbage paa vaegten */
            if (pt && this.fod(gg).y > NK.Scene.BORD - 45) { gg.paaBordet = true; visFri(this, gg); return foer.call(this, gg, pt); }
            gg.paaBordet = false;
            paaSinPlade(this, gg);
            return true;
        };
    });
    omkring("sproejt", function (foer) {
        return function (gg, c, maengde) {
            if (!c.spec || !c.spec.bliverPaa) return foer.call(this, gg, c, maengde);
            var plads = c.type.maks - 0.5 - B.volumen(c);
            if (plads < 0.3) { this.besked(stor(c.titel) + " er fuld.", "advarsel"); return false; }
            return foer.call(this, gg, c, Math.min(maengde > 0 ? maengde : c.spec.modtager || 10, plads));
        };
    });
    /* En skaal, der er toemt, giver 0 paa vaegten, ogsaa naar den blev
       nulstillet med noget i */
    omkring("hjemme", function (foer) {
        return function (gg) {
            foer.call(this, gg);
            var v = gg.paa;
            if (v) gg.paaBordet = false;
            if (v && v.spec && v.spec.nulstillerSelv && B.volumen(gg) < 0.05 && B.toerstof(gg) < 0.003) v.tara = this.masseePaa(v);
        };
    });
    omkring("klik", function (foer) {
        return function (navn, pt) {
            var v = this.g[navn];
            if (v && v.spec && v.spec.nulstillerSelv && !this.klar && !this.liste.some(function (x) { return x.paa === v; })) {
                var egen = this.liste.filter(function (x) { return x.spec && x.spec.paa === v.navn; })[0];
                this.besked("Vægten nulstilles med " + (egen ? egen.titel : "vejebåden") + " på.", "advarsel");
                return false;
            }
            return foer.call(this, navn, pt);
        };
    });

    /* ----- Zoomboblen: en svag syre ------------------------------------- */
    /* H+ er for lidt til at ses i en svag syre. Boblen troede, at H+ kunne
       skaffes ved at spalte en syre mere, men den usynlige ion kom aldrig,
       og saa blev boblen fyldt med basen. Et stof, der ikke vises, kan ikke
       skaffes */
    if (NK.Mikro) (function (vejTil) {
        NK.Mikro.prototype.vejTil = function (navne, maal, c) {
            var ses = {};
            Object.keys(navne).forEach(function (n) { if (maal[n] || c[n]) ses[n] = true; });
            return vejTil.call(this, ses, maal, c);
        };
    }(NK.Mikro.prototype.vejTil));

    /* ----- Buretten: skyl, tragt og luft i spidsen ------------------------ */
    P.paaTragt = function (bu, pt) {
        var t = bu.type, l = NK.tilLokal(bu.p, bu.anker, pt.x, pt.y);
        return Math.abs(l.x - t.ror.x) < t.tragt.b / 2 + 5 && l.y > t.tragt.y0 - 6 && l.y < t.tragt.y1 + 4;
    };
    P.skiftTragt = function (bu, af) {
        var ny = af === undefined ? !bu.tragtAf : !!af;
        if (ny === !!bu.tragtAf) return false;
        bu.tragtAf = ny;
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.besked(ny ? "Tragten er taget af buretten." : "Tragten sidder på buretten.");
        this.haendelse("tragt", { buret: bu, af: ny });
        this.aendret("tragt");
        return true;
    };
    omkring("tilfoej", function (foer) {
        return function (spec) {
            var gg = foer.call(this, spec);
            if (gg.kan.buret) {
                if (spec.luft && B.volumen(gg) < 0.01) gg.luft = spec.luft;
                if (spec.skyl) gg.skyllet = false;
                if (spec.tragtSelv) gg.tragtAf = true;
            }
            if (gg.kan.ph && spec.kalibreres) nulstilElektrode(gg);
            if (spec.x !== undefined && gg.kan.holder) gg.startSted = kopi(gg.p);
            return gg;
        };
    });
    omkring("fyldBuret", function (foer) {
        return function (gg, bu) {
            if (bu.spec.tragtSelv) {
                if (B.volumen(bu) > bu.type.nominel - 1) { this.besked("Buretten er fuld."); return false; }
                bu.tragtAf = false;
            }
            if (bu.tragtAf) this.skiftTragt(bu, false);
            bu.vand = bu.vandskyllet = false;
            if (bu.spec.skyl && !bu.skyllet && B.volumen(bu) < 0.01) {
                /* Vandet, der haenger i roeret efter sidste skyl */
                B.haeldI(bu, Stof.lav({ V: 0.8, T: this.stue }), true);
                bu.skyller = true;
                return this.haeld(gg, bu, bu.spec.skyl);
            }
            return foer.call(this, gg, bu);
        };
    });
    /* Flasken gaar hjem, saa snart buretten er fyldt */
    omkring("svaevVed", function (foer) {
        return function (gg, c) {
            if (c && c.kan.buret && c.spec.tragtSelv || c && c.spec && c.spec.flaskeHjem && (gg.kan.flaske || gg.kan.sproejter)) return [NK.Koer.hjemTil(gg, 0.6, 30)];
            return foer.apply(this, arguments);
        };
    });

    /* ----- Hanen holdes nede (holdHane) ------------------------------------ */
    var KLIK = 0.25, LANGSOM = 2;           /* sekunder */
    /* Buretten, hvis hane er under punktet. Feltet er stoerre end hanen */
    P.haneUnder = function (pt) {
        var mig = this;
        if (this.hvad(pt) === "boble") return null;
        return this.liste.filter(function (x) {
            if (!x.kan.buret || !x.spec.holdHane || !mig.synlig(x)) return false;
            var l = NK.tilLokal(x.p, x.anker, pt.x, pt.y), t = x.type;
            return Math.abs(l.x - t.ror.x - 5) < 32 && l.y > t.ror.bund - 6 && l.y < t.spids.y - 2;
        })[0] || null;
    };
    P.haneNed = function (bu) {
        if (this.haneHoldt || this.baerer || bu.taendt || (this.laererOptaget && this.laererOptaget())) return false;
        if (B.volumen(bu) < 0.01) { this.besked("Buretten er tom. Fyld den fra flasken."); return false; }
        this.haneHoldt = { bu: bu, sek: 0, aabnet: false };
        return true;
    };
    P.haneSlip = function () {
        var h = this.haneHoldt;
        if (!h) return false;
        this.haneHoldt = null;
        if (h.aabnet) { if (h.bu.taendt) this.buretHane(h.bu, false); }
        else if (this.buretDraabe(h.bu)) this.haendelse("buretKlikDraabe", { buret: h.bu });
        return true;
    };
    omkring("ned", function (foer) {
        return function (pt) {
            var bu = this.klar ? null : this.haneUnder(pt);
            if (!bu) return foer.call(this, pt);
            if (NK.Lyd) NK.Lyd.laasOp();
            return this.haneNed(bu);
        };
    });
    omkring("op", function (foer) {
        return function () { return this.haneSlip() || foer.call(this); };
    });
    omkring("flyt", function (foer) {
        return function (pt) {
            foer.apply(this, arguments);
            if (!this.holdt && !this.klar) { var bu = this.haneUnder(pt); if (bu) this.hover = bu.navn; }
        };
    });
    /* Er et glas gjort klar, gaelder klikket glasset og aldrig hanen */
    omkring("klikBuret", function (foer) {
        return function (bu, pt) { return foer.call(this, bu, bu.spec.holdHane ? null : pt); };
    });

    omkring("opdaterBuret", function (foer) {
        return function (bu, dt) {
            if (bu.spec.tragtSelv && !bu.tragtAf && !this.koer.optaget()) bu.tragtAf = true;
            var ho = this.haneHoldt;
            if (ho && ho.bu === bu) {
                ho.sek += dt;
                if (!ho.aabnet && ho.sek > KLIK) { ho.aabnet = true; bu.fart = "langsom"; this.buretHane(bu, true); }
                if (bu.taendt && ho.sek > LANGSOM) bu.fart = "hurtig";
            }
            if (bu.taendt && bu.luft > 0 && B.volumen(bu) > 0.001) {
                /* Vaesken fylder foerst spidsen */
                var flow = bu.type.flow[bu.fart] || bu.type.flow.langsom;
                var d = Math.min(bu.luft, flow * dt, B.volumen(bu));
                B.udtag(bu, d);
                bu.luft -= d;
                if (bu.luft < 0.001) { bu.luft = 0; this.haendelse("spidsFyldt", { buret: bu }); }
                bu.stroemTil = null;
                return;
            }
            var foerT = bu.taendt;
            foer.call(this, bu, dt);
            if (foerT && !bu.taendt && B.volumen(bu) < 0.001) {
                if (bu.spec.luft) bu.luft = bu.spec.luft;
                /* Skyllet med vand: naeste fyldning begynder med et skyl */
                if (bu.vand) { bu.vand = false; bu.vandskyllet = true; bu.skyllet = false; this.haendelse("buretSkyllet", { buret: bu, vand: true }); this.aendret("skyllet"); }
                if (bu.skyller) { bu.skyllet = true; bu.skyller = false; this.haendelse("buretSkyllet", { buret: bu }); this.aendret("skyllet"); }
            }
        };
    });
    omkring("buretDraabe", function (foer) {
        return function (bu) {
            if (!bu.taendt && bu.luft > 0 && B.volumen(bu) > 0.1) {
                var d = Math.min(bu.luft, bu.type.draabe);
                B.udtag(bu, d);
                bu.luft = bu.luft - d < 0.001 ? 0 : bu.luft - d;
                this.aendret("buretDraabe");
                return true;
            }
            return foer.call(this, bu);
        };
    });

    /* ----- pH-elektroden ---------------------------------------------------
       Foer kalibreringen viser den forkert: en forskydning ved pH 7 og en
       haeldning, der er for lille. Kalibreringen i pH 7 retter
       forskydningen, og den i pH 4 retter haeldningen; en lille rest
       bliver. Visningen glider paa plads som et rigtigt meters. */
    function nulstilElektrode(gg) {
        gg.kal = { p7: false, p4: false };
        gg.fejl7 = r(0.16, 0.3) * (Math.random() < 0.5 ? -1 : 1);
        gg.fejlH = r(0.93, 0.96);
        gg.rest = r(-0.03, 0.03);
    }
    P.phVist = function (gg, pH) {
        if (!gg.kal || pH === null || pH === undefined) return pH;
        return 7 + (pH - 7) * (gg.kal.p4 ? 1 : gg.fejlH) + (gg.kal.p7 ? gg.rest : gg.fejl7);
    };
    /* pH, naar vaesken er blandet og reaktionerne er loebet faerdig. Mens
       buretten loeber, halter glasset et oejeblik efter, og en kurve maalt
       paa det ville ligge skaevt for tilsat volumen */
    P.phIRo = function (c) {
        var pH = B.pH(c);
        if (pH === null || c.fase2) return pH;
        var o = B.samlet(c);
        for (var i = 0; i < 15; i++) Stof.skridt(o, 0.1);
        return Stof.pH(o);
    };
    P.kalibreret = function (gg) { return !!(gg && gg.kal && gg.kal.p4 && gg.kal.p7); };
    /* Er visningen faldet til ro? */
    P.phRolig = function (gg) {
        return gg.pH !== null && gg.pH !== undefined && Math.abs(gg.pH - this.phVist(gg, B.pH(gg.i))) < 0.006;
    };
    P.kalibrer = function (gg) {
        var c = gg.i, p = c && c.spec && c.spec.puffer;
        if (!p) { this.besked("Sæt pH-meteret i en pufferopløsning først."); return false; }
        gg.kal[p < 5.5 ? "p4" : "p7"] = true;
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.haendelse("kalibreret", { maaler: gg, til: c, puffer: p });
        this.aendret("kalibreret");
        return true;
    };
    omkring("opdaterMaaler", function (foer) {
        return function (gg, dt) {
            if (!gg.kal) return foer.call(this, gg, dt);
            var foerPH = gg.pH;
            foer.call(this, gg, dt);
            if (gg.pH === null) return;
            var maal = this.phVist(gg, gg.i && gg.i.underBuret && gg.i.underBuret.taendt ? this.phIRo(gg.i) : gg.pH);
            if (foerPH === null || foerPH === undefined) foerPH = 7;
            gg.pH = Math.abs(maal - foerPH) < 0.004 ? maal : NK.mod(foerPH, maal, 2.2, dt);
        };
    });
    /* Elektroden staar dybere end phmeter og skraat til venstre, naar der
       staar en buret over glasset */
    omkring("maal", function (foer) {
        return function (gg, c) {
            if (!gg.type.dybde) return foer.call(this, gg, c);
            var mig = this, o = B.aabning(c), t = gg.type;
            if (this.aaben(c)) this.vaelg(c.navn);
            var dyb = Math.min(t.dybde, c.type.h - c.anker.y - 9);
            var v = c.underBuret ? t.haeld || -0.16 : 0, x = o.x - (c.underBuret ? 6 : 0);
            var til = { x: x + Math.sin(v) * (t.laengde - dyb), y: o.y - (t.laengde - dyb) * Math.cos(v), v: v };
            this.koer.start([
                { flyt: gg, til: { x: til.x, y: o.y - t.laengde - 6, v: v }, tid: 0.5, loeft: 20 },
                { flyt: gg, til: til, tid: 0.35, loeft: 0 },
                { kald: function () {
                    mig.frigoer(gg);
                    gg.i = c;
                    gg.rel = { dx: gg.p.x - c.p.x, dy: gg.p.y - c.p.y, v: gg.p.v };
                    gg.hjem = kopi(gg.p);
                    mig.tilFront(gg);
                    gg.beskidt = !!gg.spec.skylles && !!gg.vaad && !gg.skyllet;
                    gg.vaad = true; gg.skyllet = false;
                    mig.haendelse("maalt", { til: c });
                    mig.aendret("maalt");
                } }
            ], "maal");
            return true;
        };
    });

    /* ----- Skylningen af elektroden ------------------------------------------
       Elektroden holdes over vasken eller affaldsdunken (skylles.over), og sproejteflasken skyller den fra
       toppen og ned. Bagefter gaar begge hjem. */
    function skyllepar(b, gg, c) {
        var ph = gg && gg.spec && gg.spec.skylles ? gg : c && c.spec && c.spec.skylles ? c : null, q, andet;
        if (!ph || !c || gg === c) return null;
        q = ph.spec.skylles; andet = ph === gg ? c : gg;
        return andet.navn === q.med || (andet === c && c.navn === q.over) ? ph : null;
    }
    P.skylElektrode = function (ph) {
        var mig = this, q = ph.spec.skylles, fl = this.g[q.med], va = this.g[q.over], L = ph.type.laengde;
        if (!fl || !va) return false;
        if (B.volumen(fl) < 15) { this.besked(stor(fl.titel) + " er tom."); return false; }
        var o = B.aabning(va), spids = va.kan.vask ? { x: va.p.x - 6, y: va.p.y - 34 } : { x: o.x, y: o.y - 14 }, top = spids.y - L, farve = { r: 200, g: 228, b: 245, a: 0.6 }, naeste = 0;
        this.frigoer(ph);
        ph.svaev = fl.svaev = null;
        this.koer.start([
            { flyt: ph, til: { x: spids.x, y: top, v: 0 }, tid: 0.6, loeft: 30 },
            { flyt: fl, til: { x: spids.x - 22, y: top + 74, v: 0.16 }, tid: 0.5, loeft: 20 },
            { kald: function () { B.udtag(fl, 10); if (NK.Lyd && NK.Lyd.haeld) NK.Lyd.haeld(1.6); } },
            { tid: 1.7, hver: function (s) {
                fl.p.y = top + 74 + 52 * s;
                var t = B.tudVerden(fl);
                mig.straale = { fra: t, til: { x: spids.x - 3, y: t.y + 5 }, farve: farve, bredde: 2 };
                if (s < naeste) return;
                naeste = s + 0.05;
                mig.draaber.push({ x: spids.x + r(-3, 3), y: r(t.y + 6, spids.y), vx: r(-6, 6), vy: r(50, 110), rad: r(1.3, 2.2), liv: 1, farve: farve, fysik: true, gulv: va.kan.vask ? va.p.y + 8 : o.y + 6 });
            } },
            { kald: function () {
                mig.straale = null;
                ph.skyllet = true;
                mig.haendelse("elektrodeSkyllet", { maaler: ph });
                mig.aendret("elektrodeSkyllet");
            } },
            NK.Koer.hjemTil(fl, 0.5, 30),
            { kald: function () { mig.stilTilbage(ph); } }
        ], "skylElektrode");
        return true;
    };
    omkring("kanModtage", function (foer) {
        return function (gg, c) { return !!(gg && c && this.synlig(c) && skyllepar(this, gg, c)) || foer.call(this, gg, c); };
    });
    omkring("sigteScore", function (foer) {
        return function (gg, c, pt, fod, tud, stiller) {
            if (!pt || !skyllepar(this, gg, c)) return foer.call(this, gg, c, pt, fod, tud, stiller);
            var a = this.rekt(c, c.spec.skylles ? 26 : 6), s = Math.abs(pt.x - a.x - a.b / 2);
            return pt.x > a.x && pt.x < a.x + a.b && pt.y > a.y && pt.y < a.y + a.h ? s - 150 : null;
        };
    });
    omkring("moede", function (foer) {
        return function (gg, c, pt) {
            var ph = skyllepar(this, gg, c);
            return ph ? this.skylElektrode(ph) : foer.call(this, gg, c, pt);
        };
    });
    P.brug = P.moede;

    /* ----- Tegningen ------------------------------------------------------- */
    omkring("tegnGenstandHer", function (foer) {
        return function (ctx, gg, tid) {
            var k = gg.kan, fn = null;
            if (k.pipette) fn = T.tegnPipette;
            else if (k.omroerer && !k.varmer) fn = T.tegnMagnetroerer;
            else if (k.ph && gg.type.dybde) fn = T.tegnPHelektrode;
            if (!fn) {
                foer.call(this, ctx, gg, tid);
                if (gg.spec && gg.spec.maerkat) tegnMaerkat(ctx, gg);
                return;
            }
            fn(ctx, gg, tid, !!gg.i || this.baerer === gg);
            if (this.markeret(gg.navn)) T.tegnMarkering(ctx, this.rekt(gg, 0), tid, undefined, gg);
        };
    });

    function tegnMaerkat(ctx, gg) {
        var m = gg.spec.maerkat, h = m.h || 15;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        ctx.translate(m.x - gg.anker.x, m.y - gg.anker.y);
        ctx.fillStyle = "#fbfbf8";
        ctx.strokeStyle = "rgba(60, 70, 82, 0.7)";
        ctx.lineWidth = 0.7;
        NK.rundtRekt(ctx, -m.b / 2, -h / 2, m.b, h, 2);
        ctx.fill();
        ctx.stroke();
        NK.tekst(ctx, m.tekst, 0, 0.5, { font: "700 " + (m.str || 10.5) + "px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#16202b" });
        ctx.restore();
    }

    /* Pipettebolden, roeret med maerket, kroppen og spidsen */
    T.tegnPipette = function (ctx, gg) {
        var t = gg.type, L = t.laengde, k = t.krop, h = k.b / 2, rh = 2, bold = 30;
        ctx.save();
        ctx.translate(gg.p.x, gg.p.y);
        ctx.rotate(gg.p.v);
        function omrids() {
            ctx.beginPath();
            ctx.moveTo(-rh, bold - 4);
            ctx.lineTo(-rh, k.y0);
            ctx.quadraticCurveTo(-h, k.y0 + 3, -h, k.y0 + 9);
            ctx.lineTo(-h, k.y1 - 9);
            ctx.quadraticCurveTo(-h, k.y1 - 3, -rh, k.y1);
            ctx.lineTo(-rh, L - 14);
            ctx.lineTo(-0.9, L);
            ctx.lineTo(0.9, L);
            ctx.lineTo(rh, L - 14);
            ctx.lineTo(rh, k.y1);
            ctx.quadraticCurveTo(h, k.y1 - 3, h, k.y1 - 9);
            ctx.lineTo(h, k.y0 + 9);
            ctx.quadraticCurveTo(h, k.y0 + 3, rh, k.y0);
            ctx.lineTo(rh, bold - 4);
        }
        var maerke = k.y0 - 18, f = gg.last || gg.fyldt ? (gg.fyldt === undefined ? 1 : gg.fyldt) : 0;
        if (f > 0.01) {
            var fo = gg.last && Stof.farve(gg.last.opl, 1) || Stof.VAND;
            ctx.save();
            omrids();
            ctx.clip();
            ctx.fillStyle = NK.css({ r: fo.r, g: fo.g, b: fo.b, a: Math.max(0.5, fo.a) });
            var top = L - (L - maerke) * f;
            ctx.fillRect(-h - 1, top, 2 * h + 2, L - top);
            ctx.restore();
        }
        omrids();
        ctx.fillStyle = "rgba(225, 238, 247, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "rgba(226, 240, 250, 0.9)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = "rgba(60, 80, 95, 0.45)";
        ctx.lineWidth = 0.4;
        ctx.stroke();
        /* Maerket hele vejen rundt og rumfanget paa kroppen */
        ctx.strokeStyle = "#1f2a36";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-rh - 0.8, maerke);
        ctx.lineTo(rh + 0.8, maerke);
        ctx.stroke();
        NK.tekst(ctx, String(t.mL), 0, (k.y0 + k.y1) / 2 - 2, { font: "700 8.5px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#16202b" });
        NK.tekst(ctx, "mL", 0, (k.y0 + k.y1) / 2 + 7, { font: "700 6px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#16202b" });
        /* Pipettebolden */
        var g = ctx.createRadialGradient(-3, 9, 1, 0, 12, 12);
        g.addColorStop(0, "#e07a62");
        g.addColorStop(1, "#a2341f");
        ctx.fillStyle = g;
        ctx.strokeStyle = "rgba(70, 18, 10, 0.8)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 12, 9, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8c2c1a";
        NK.rundtRekt(ctx, -3.2, 21, 6.4, 9, 1.5);
        ctx.fill();
        ctx.restore();
    };

    /* Magnetomroereren: en flad kasse med plade, knap og en lampe */
    T.tegnMagnetroerer = function (ctx, gg, tid) {
        var t = gg.type, x = gg.p.x - gg.anker.x, y = gg.p.y - gg.anker.y, til = !!gg.omroerer;
        ctx.save();
        T.skygge(ctx, x + t.b / 2, t.b * 0.52, 0.3, y + t.h);
        var g = ctx.createLinearGradient(0, y + 4, 0, y + t.h);
        g.addColorStop(0, "#e9edf1");
        g.addColorStop(1, "#aeb7c0");
        ctx.fillStyle = g;
        ctx.strokeStyle = "rgba(60, 70, 82, 0.8)";
        ctx.lineWidth = 0.8;
        NK.rundtRekt(ctx, x + 2, y + 3, t.b - 4, t.h - 3, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fafbfc";
        NK.rundtRekt(ctx, x, y, t.b, 5, 2);
        ctx.fill();
        ctx.stroke();
        /* Knappen: stregen peger mod slukket eller taendt */
        var kx = x + t.b - 17, ky = y + 13.5, v = til ? 0.9 : -0.9;
        NK.kugle(ctx, kx, ky, 5.4, "#59616c", "#23282f");
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(kx, ky);
        ctx.lineTo(kx + Math.sin(v) * 4.4, ky - Math.cos(v) * 4.4);
        ctx.stroke();
        var lx = kx - 13;
        if (til) NK.skaer(ctx, lx, ky, 9, "rgba(90, 170, 255, 0.9)", 0.6);
        NK.kugle(ctx, lx, ky, 2.4, til ? "#bfe0ff" : "#8d97a1", til ? "#2f7fd0" : "#5b646e");
        NK.tekst(ctx, "Omrører", x + 9, ky + 0.5, { font: "600 8px 'Segoe UI', sans-serif", justering: "left", linje: "middle", farve: "#38424d" });
        ctx.restore();
    };

    /* pH-elektroden med sit tal ved siden af, saa buretten er fri */
    T.tegnPHelektrode = function (ctx, gg, tid, visTal) {
        T.tegnPHmeter(ctx, gg, false);
        if (!visTal) return;
        var w = NK.tilVerden(gg.p, { x: 0, y: 0 }, 0, 12), dec = (gg.spec && gg.spec.decimaler) || 1;
        var tekst = "pH " + (gg.pH === undefined || gg.pH === null ? "–" : gg.pH.toFixed(dec).replace(".", ","));
        ctx.save();
        ctx.font = "700 14px 'Segoe UI', sans-serif";
        var b = ctx.measureText(tekst).width + 16, x = w.x - b - 12;
        ctx.fillStyle = "rgba(20, 22, 28, 0.94)";
        NK.rundtRekt(ctx, x, w.y - 12, b, 24, 5);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();
        NK.tekst(ctx, tekst, x + b / 2, w.y + 0.5, { font: "700 14px 'Segoe UI', sans-serif", justering: "center", linje: "middle", farve: "#9fe3ff" });
        ctx.restore();
    };
}());
