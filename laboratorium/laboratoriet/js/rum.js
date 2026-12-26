/* =====================================================================
   rum.js - laboratoriet som flere rum, man gaar imellem

   Et laboratorium er en raekke rum. Hvert rum er et bord (NK.Bord) med
   sin egen opstilling, og alle rum deler ét laerred: kun det rum, man
   staar i, tegnes og tager imod musen. De andre rum gaar stille videre
   (varmeplader, reaktioner, termometre), saa et glas, man har sat paa
   pladen i det ene rum, koger, mens man er i det andet.

   Man gaar med pilene i siderne af scenen eller med piletasterne. Det,
   man baerer i haanden, kommer med. En luge (udstyr "luge") er et
   gennemraekningsskab: det, der staar i den, sendes til lugen i det
   andet rum med et klik paa knappen.

   Plan:
     new NK.Rum(canvas, {
         start: "bord",
         rum: [
             { navn: "forrum", titel: "Forrummet", valg: {...}, opstilling: [...] },
             { navn: "bord",   titel: "Prøvebordet", valg: {...}, opstilling: [...] },
             ...
         ]
     })
   Rummene ligger paa raekke i listens orden (venstre-hoejre), medmindre
   et rum selv siger { venstre: navn, hoejre: navn }. En luge i
   opstillingen skriver, hvor den foerer hen: { type: "luge", til: "bord" }.

   EN ANIMATION HAR ÉN BORDBREDDE, OG DEN GAELDER ALLE DENS RUM (M22).
   Maalene - bredde, hoejde, bord og bordDybde - er animationens og ikke
   rummets. Grunden er, at NK.Scene er ét globalt objekt: under et skift
   tegnes begge rum, men scenen er allerede det nye rums, saa et rum med
   sin egen maalestok ville blive tegnet i naborummets - i dens zoom, med
   dens gulv og klippet ved dens bredde. Reglen fjerner den fejl i stedet
   for at rette den, og den holder ogsaa oejet i ro: to nabo-rum kan ikke
   skifte stoerrelse under et skridt til siden. NK.Rum ser efter det ved
   opbygningen (maalStrid) og klager i konsollen; proeverummets selvtest
   holder det fast.

   Vil man en dag have rum af forskellig stoerrelse - et lille skab ved
   siden af et stort rum - er vejen at lade bord.tegn bruge sit eget valg
   frem for den globale NK.Scene. Det roerer mange steder og skal have
   sit eget punkt den dag, behovet er der; det er ikke det, vagten her
   staar i vejen for.

   LAASTE DOERE (P9). Et rum kan vaere laast:
       { navn: "lager", titel: "Lageret", laast: { flag: "noegle",
         besked: "Lageret er låst. Nøglen hænger vist i forrummet." }, ... }
   laast er det vilkaar (vilkaar.js), der LAASER OP: man kan ikke komme
   ind i rummet - hverken med pilen, piletasterne eller rumknapperne -
   foer det er sandt, og saa laenge det er sandt, er doeren aaben.
   laast: true er altid laast. Det er doeren IND i rummet, der er laast,
   ikke vejen ud: den, der staar derinde, kan altid gaa tilbage, ogsaa
   hvis flaget ryddes igen. Vilkaaret spoerges om verden, som den ER:
   forloebets flag (NK.Forloeb.nu, som quizzens og tegneseriens laase) og
   det rum, man staar i - aldrig om, hvordan man kom dertil, saa et gemt
   spil aabner de samme doere, naar flagene er hentet. Uden et forloeb er
   et flag aldrig sat. besked paa vilkaaret er det, der siges, naar man
   proever; uden den siger motoren »Døren til lageret er låst.« Pilen
   til et laast rum har en haengelaas (T.tegnRumpil). Lugen er ikke en
   doer: den sender ogsaa til et laast rum.

   PILEN TIL NAESTE RUM (P12). Et rum kan have den store pil paa vaeggen
   fra F43 (valg.pil i rummets valg: { x, y, b, h, tekst, til }). I en
   plan er det rummets vej frem: pilen er fremme, naar doeren ind i det
   rum, den foerer til, er aaben, og et klik gaar derhen som pilen i
   siden. Det er P9's vilkaar og ikke et nyt - P9 siger, hvornaar man MAA
   gaa videre, og pilen siger, at man KAN - saa den er skjult, til
   rummet er gjort (flaget, der laaser naeste rum op), og vaek igen, hvis
   doeren gaar i laas. Den foerer til naborummet til hoejre, eller til
   pil.til. En pil til et rum uden laast er altid fremme. Rumknapperne
   og pilene i siderne er som foer: pilen er vejen frem, knapperne vejen
   tilbage.

   HOLDEREN (P10). En plan kan have en holder - det, man baerer med sig
   mellem rummene, ud over det, man har i haanden:
       { start: "bord", holder: { pladser: 6 }, rum: [...] }
   Den er en menu nederst i animationen med seks pladser (side.js), og en
   genstand fylder saa mange af dem, som dens type siger (FYLDER i
   udstyr.js): et reagensglas én, en kolbe fire. Man traekker noget ned i
   menuen, eller klikker paa det og saa paa menuen (klik som genvej, M16),
   og op igen paa samme maade: et traek fra menuen er genstanden i
   haanden, et klik goer den klar, og et klik paa bordet stiller den
   dér - som et slip. Menuen siger fra, naar der ikke er plads, og hvorfor.
   Det, der ligger i holderen, hoerer ikke til noget bord. Derfor FRYSER
   det (din beslutning): intet reagerer, koeler af eller damper, mens det
   ligger der, og det er, som det var, naar det tages op igen - rummene
   gaar videre, men holderen staar stille. Et glas med vaeske, der er
   varmere end holderens graense (varmGraense paa holderen, ellers
   forsoegets, ellers 40 °C), kommer ikke i (din beslutning: alt maa med,
   men ikke varmt). Start forfra toemmer holderen, og den gemmes ikke -
   bordene gemmes ikke (M6). Alle rummets borde faar holderen som
   bord.holder, saa et vilkaar kan spoerge, om man har noget med sig:
   { har: "noegle" } (vilkaar.js) - og saa kan en noegle, der er taget op
   i ét rum, aabne en doer i et andet (P9's laast). Lugen er den anden
   vej: den sender det, der staar i den, uden at man gaar med.

   Hooks, som siden saetter (kaldes for det aktive rum):
     vedBesked, vedAendring, vedHaendelse   som paa NK.Bord
     vedSkift(rum, forrige)                 man er kommet ind i et rum
     vedLaas(rum, laast)                    et rums doer er gaaet i
                                            laas eller op (P9) - kun rum
                                            med laast, saa rumknapperne
                                            kan vise det
     vedHolder()                            holderen har faaet noget i,
                                            mistet noget, eller en ting i
                                            den er gjort klar (P10)
     vedHolderSigte(s)                      det baarne er over menuen:
                                            { gg, ok, grund }, eller null
     overHolder(ev)                         er musen over menuen? (siden
                                            kender menuen; rummet spoerger)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var T = NK.Tegning;

    var PIL_Y = 200;      /* pilenes hoejde paa vaeggen */
    var PIL_R = 30;       /* traefning */
    var SKIFT_TID = 0.55; /* sekunder for at glide til naborummet */
    var LUGE_TID = 0.6;   /* sekunder: vejen ud af lugen i det rum, den kommer til */

    function glat(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

    /* P10: holderen. Seks pladser er din beskrivelse 19. september; 40 °C
       er graensen for et glas med vaeske, naar hverken holderen eller
       forsoeget siger en (sc2.7 siger 50) */
    var HOLDER_PLADSER = 6;
    var HOLDER_VARM = 40;
    var TAL = ["ingen", "én", "to", "tre", "fire", "fem", "seks", "syv", "otte", "ni", "ti"];
    function talOrd(n) { return n >= 0 && n < TAL.length ? TAL[n] : String(n); }
    function stor(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function pron(gg) { return gg.type.intetkoen ? "det" : "den"; }
    function kopi(p) { return { x: p.x, y: p.y, v: p.v }; }
    /* Genstanden oprejst med grebet i m - saadan er den i haanden, naar
       den tages op af holderen. Grebet er midt paa og en tredjedel nede,
       dér hvor man tager et glas (musen rammer et glas i dets oeverste
       halvdel, F86), saa et glas, der slippes over et stativ, staar, som
       naar det er taget fra bordet */
    var GREB = 0.3;
    function gribTil(gg, m) {
        var t = gg.type;
        if (t.sprite || t.flade) gg.p = { x: m.x - t.b / 2 + gg.anker.x, y: m.y - t.h * GREB + gg.anker.y, v: 0 };
        else gg.p = { x: m.x, y: m.y - (t.laengde || 100) * GREB, v: 0 };
    }

    /* ----- Vagten om én bordbredde pr. animation (M22) ------------------
       De fire maal, der skal vaere ens i alle en animations rum, med den
       vaerdi, NK.Bord.saetScene bruger, naar rummet ikke selv siger den.
       Standarden staar med, saa et rum, der udelader bordDybde, og et,
       der skriver 0, er enige. */
    var MAAL = [
        { felt: "bredde", standard: 1120 },
        { felt: "hoejde", standard: 600 },
        { felt: "bord", standard: 500 },
        { felt: "bordDybde", standard: 0 }
    ];

    function maalAf(spec) {
        var valg = (spec && spec.valg) || {}, ud = {};
        MAAL.forEach(function (m) { ud[m.felt] = valg[m.felt] === undefined ? m.standard : valg[m.felt]; });
        return ud;
    }

    /* Planens rum holdt op mod det foerste. Én linje pr. maal, der gaar
       sin egen vej; tom liste betyder, at planen holder reglen. */
    function maalStrid(plan) {
        var rum = (plan && plan.rum) || [];
        if (rum.length < 2) return [];
        var foerste = maalAf(rum[0]), klager = [];
        rum.slice(1).forEach(function (spec) {
            var her = maalAf(spec);
            MAAL.forEach(function (m) {
                if (her[m.felt] === foerste[m.felt]) return;
                klager.push("rummet »" + (spec.navn || "uden navn") + "« har " + m.felt + " " + her[m.felt] +
                            ", men »" + (rum[0].navn || "uden navn") + "« har " + foerste[m.felt] +
                            ". En animation har én bordbredde, og den gælder alle dens rum (M22).");
            });
        });
        return klager;
    }

    NK.Rum = function (canvas, plan) {
        var mig = this;
        this.canvas = canvas;
        this.plan = plan;
        this.rum = [];
        this.ved = {};
        this.skift = null;
        this.veje = [];       /* det, der er paa vej ud af en luge (M8) */
        this.pilAlfa = 0;
        this.tid = 0;
        this.vedBesked = null;
        this.vedAendring = null;
        this.vedHaendelse = null;
        this.vedSkift = null;
        this.vedLaas = null;
        /* P10: holderen og menuens kroge (se hovedet) */
        this.holder = null;
        this.holderKlar = null;
        this.holderSigte = null;
        this.vedHolder = null;
        this.vedHolderSigte = null;
        this.overHolder = null;

        /* Maalene er animationens, ikke rummets (M22) */
        this.maalKlager = maalStrid(plan);
        this.maalKlager.forEach(function (k) {
            if (window.console) console.error("laboratoriet: " + k);
        });

        plan.rum.forEach(function (spec, i) {
            var bord = new NK.Bord(canvas, spec.valg || {});
            bord.byg(spec.opstilling || []);
            var r = { navn: spec.navn, titel: spec.titel || spec.navn, spec: spec, bord: bord, i: i };
            bord.rum = r;
            mig.rum.push(r);
            mig.ved[spec.navn] = r;
            bord.vedBesked = function (t, s) { if (mig.nu === r && mig.vedBesked) mig.vedBesked(t, s); };
            bord.vedAendring = function (grund) { if (mig.vedAendring) mig.vedAendring(grund, r); };
            bord.vedHaendelse = function (type, data) { if (mig.vedHaendelse) mig.vedHaendelse(type, data, r); };
            bord.vedLuge = function (luge) { return mig.send(luge); };
            /* P12: den store pil paa vaeggen foerer til naeste rum. Den
               kan kun klikkes, naar den er fremme (opdaterPil), og et
               rum uden pil faar aldrig klikket */
            bord.vedPil = function () { return mig.gaaPil(r); };
        });
        this.rum.forEach(function (r, i) {
            var s = r.spec;
            r.venstre = s.venstre ? mig.ved[s.venstre] : (i > 0 ? mig.rum[i - 1] : null);
            r.hoejre = s.hoejre ? mig.ved[s.hoejre] : (i < mig.rum.length - 1 ? mig.rum[i + 1] : null);
        });
        this.nu = this.ved[plan.start] || this.rum[0];
        this.nu.bord.saetScene();
        this.opdaterPil();
        /* P10: kun en plan med holder faar en */
        if (plan.holder) this.saetHolder(plan.holder);
    };

    /* Vagten kan ogsaa spoerges om en plan, der ikke er bygget (selvtesten) */
    NK.Rum.maalStrid = maalStrid;

    var P = NK.Rum.prototype;

    P.aktiv = function () { return this.nu.bord; };
    P.find = function (navn) { return this.ved[navn] || null; };
    P.alle = function () { return this.rum.map(function (r) { return r.bord; }); };

    /* ----- At gaa ------------------------------------------------------------ */
    P.nabo = function (retning) {
        return retning === "venstre" ? this.nu.venstre : this.nu.hoejre;
    };

    P.gaa = function (retning) {
        var til = this.nabo(retning);
        if (!til || this.skift) return false;
        return this.gaaTil(til, retning === "venstre" ? -1 : 1);
    };

    /* ----- Laaste doere (P9) ---------------------------------------------------
       Er doeren ind i rummet r laast lige nu? Se hovedet. Et rum uden laast
       er aldrig laast, og saa spoerges der slet ikke. */
    P.harLaas = function (r) {
        if (typeof r === "string") r = this.ved[r];
        var v = r && r.spec ? r.spec.laast : undefined;
        return v !== undefined && v !== null && v !== false;
    };

    P.laast = function (r) {
        if (typeof r === "string") r = this.ved[r];
        if (!this.harLaas(r)) return false;
        if (r.spec.laast === true) return true;
        return !NK.Vilkaar.opfyldt(r.spec.laast, this.nu.bord, NK.Forloeb && NK.Forloeb.nu);
    };

    /* Det, der siges, naar man proever en laast doer */
    P.laastBesked = function (r) {
        if (typeof r === "string") r = this.ved[r];
        var v = r && r.spec ? r.spec.laast : null;
        if (v && typeof v === "object" && !Array.isArray(v) && v.besked) return v.besked;
        return "Døren til " + r.titel.toLowerCase() + " er låst.";
    };

    /* ----- Pilen til naeste rum (P12) -----------------------------------------
       Det rum, pilen paa vaeggen i r foerer til: pil.til, ellers
       naborummet til hoejre. null, naar rummet ingen pil har. */
    P.pilTil = function (r) {
        if (typeof r === "string") r = this.ved[r];
        var pil = r && r.bord.pil;
        if (!pil) return null;
        return pil.til ? (this.ved[pil.til] || null) : (r.hoejre || null);
    };

    /* Pilen i det rum, man staar i, er fremme, naar doeren, den foerer
       til, er aaben - spurgt som P9 spoerger, om det rum, man staar i.
       De andre rums pile spoerges, naar man kommer ind (gaaTil). */
    P.opdaterPil = function () {
        var b = this.nu.bord;
        if (!b.pil) return;
        var til = this.pilTil(this.nu);
        b.visPil(!!til && til !== this.nu && !this.laast(til));
    };

    /* Et klik paa pilen: som pilen i siden, naar den foerer til en nabo */
    P.gaaPil = function (r) {
        r = r || this.nu;
        if (r !== this.nu || this.skift) return false;
        var til = this.pilTil(r);
        if (!til) return false;
        var d = til === r.hoejre ? 1 : (til === r.venstre ? -1 : (til.i < r.i ? -1 : 1));
        return this.gaaTil(til, d);
    };

    /* Skifter rum. d: -1 (rummet ligger til venstre), 1 (til hoejre), 0 (spring) */
    P.gaaTil = function (til, d) {
        if (typeof til === "string") til = this.ved[til];
        if (!til || til === this.nu || this.skift) return false;
        var fra = this.nu, b = fra.bord;
        /* P9: doeren er laast. Det, man baerer, bliver i haanden, og man
           bliver, hvor man er. */
        if (this.laast(til)) {
            b.besked(this.laastBesked(til));
            b.haendelse("laast", { fra: fra, til: til });
            return false;
        }
        if (b.laererOptaget && b.laererOptaget()) { b.besked("Vent, til Kemichael er færdig."); return false; }
        if (b.koer.optaget()) return false;

        /* Det, man har i haanden, kommer med */
        var baerer = b.baerer, holdt = b.holdt;
        if (baerer) {
            b.haeldning = null;
            b.straale = null;
            b.slipMaal = null;
            var med = b.tagUd(baerer);
            med.forEach(function (x) { til.bord.tagImod(x); });
            til.bord.baerer = baerer;
            til.bord.holdt = holdt ? { navn: baerer.navn, start: holdt.start, dx: holdt.dx, dy: holdt.dy, flyttet: true, sidst: holdt.sidst, t: holdt.t } : null;
            til.bord.valgt = baerer.kan.holder ? baerer.navn : null;
        }
        b.hover = null;
        this.nu = til;
        til.bord.saetScene();
        this.opdaterPil();
        if (d) {
            this.skift = { fra: fra, til: til, t: 0, d: d };
            fra.bord.forskyd = 0;
            til.bord.forskyd = d * NK.Scene.BREDDE;
        }
        this.pilAlfa = 0;
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        this.opdaterSus();
        if (this.vedSkift) this.vedSkift(til, fra);
        if (this.vedAendring) this.vedAendring("rum", til);
        return true;
    };

    /* Udsugningen suser, mens man staar i et rum med stinkskab
       (stinkskab.lyd: false slaar det fra) */
    P.opdaterSus = function () {
        if (!NK.Lyd || !NK.Lyd.udsugning) return;
        var sk = this.nu.bord.stinkskab;
        NK.Lyd.udsugning(!!(sk && sk.lyd !== false && sk.taendt !== false));
    };

    /* ----- Lugen ------------------------------------------------------------- */
    P.lugeModsat = function (luge) {
        var tilNavn = luge.spec && luge.spec.til;
        var til = tilNavn ? this.ved[tilNavn] : null;
        if (!til) return null;
        var fraNavn = null;
        this.rum.forEach(function (r) { if (r.bord.g[luge.navn] === luge) fraNavn = r.navn; });
        var modsat = null;
        til.bord.liste.forEach(function (x) {
            if (x.kan.luge && x.spec && x.spec.til === fraNavn && !modsat) modsat = x;
        });
        return modsat ? { rum: til, luge: modsat } : null;
    };

    /* Sender det, der staar i lugen, til lugen i det andet rum */
    P.send = function (luge) {
        var mig = this, b = this.nu.bord;
        var ind = b.paaLuge(luge);
        if (!ind.length) { b.besked("Der står ikke noget i lugen."); return false; }
        var m = this.lugeModsat(luge);
        if (!m) { b.besked("Lugen fører ingen steder hen."); return false; }
        var t = m.luge.type, p0 = m.luge.p.x - m.luge.anker.x;
        var x0 = p0 + t.plade.x0, x1 = p0 + t.plade.x1;
        ind.forEach(function (gg, i) {
            /* Sendes noget tilbage, mens det stadig er paa vej ud af lugen,
               slutter den tur foerst - ellers staar to om den samme plads */
            mig.lugeSlut(gg);
            var med = b.tagUd(gg);
            med.forEach(function (x) { m.rum.bord.tagImod(x); });
            var cx = ind.length === 1 ? (x0 + x1) / 2 : NK.lerp(x0 + gg.type.b / 2, x1 - gg.type.b / 2, i / (ind.length - 1));
            m.rum.bord.paaPlade(gg, m.luge, cx, true);
            /* Termometeret bliver siddende i glasset */
            med.forEach(function (x) { if (x !== gg && x.rel) { x.i = gg; x.p.x = gg.p.x + x.rel.dx; x.p.y = gg.p.y + x.rel.dy; } });
            mig.lugeVej(m.rum.bord, gg, m.luge);
        });
        luge.lys = 1;
        m.luge.lys = 1;
        if (NK.Lyd && NK.Lyd.kontakt) NK.Lyd.kontakt();
        b.besked(ind.length === 1 ? ind[0].titel.charAt(0).toUpperCase() + ind[0].titel.slice(1) + " er sendt til " + m.rum.titel.toLowerCase() + "." : ind.length + " ting er sendt til " + m.rum.titel.toLowerCase() + ".");
        b.haendelse("luge", { fra: this.nu, til: m.rum, ting: ind });
        b.aendret("luge");
        return true;
    };

    /* ----- Vejen gennem lugen (M8) -------------------------------------------
       Lugen er et hul i bagvaeggen, og det, der raekkes igennem, kommer UD
       af hullet: det staar dybt inde i lugen i vaeggens plan
       (NK.PLAN.vaeg) og vokser til forgrundens stoerrelse, mens det
       glider ud paa hylden. Skalaen er et rent tegnemaal - det er det
       samme glas med den samme vaeske i - saa det er NK.Udstyr.iPlan og
       ikke mindre(), der bruges.

       Selve flytningen er sket, FOER turen begynder: lugen sender med det
       samme, og turen er kun det, oejet ser. Derfor er der ingen vej i
       det rum, man sender FRA: dér er glasset vaek, saa snart doeren har
       drejet - det er ogsaa saadan, et rigtigt gennemraekningsskab ser
       ud fra den side, man stiller ind ad.

       Rummene gaar videre, mens man er vaek, saa turen koerer ogsaa i et
       rum, man ikke staar i - som alt andet dér. Undervejs er genstanden
       `fast`, saa den ikke kan tages op midt i luften. */
    P.lugeVej = function (bord, gg, luge) {
        if (!NK.Udstyr.iPlan || !NK.PLAN) return;
        var t = luge.type, p0 = luge.p.x - luge.anker.x;
        var v = {
            bord: bord, gg: gg,
            hvile: gg.type, hvileSkala: gg.skala, hvileFast: gg.kan.fast,
            cx0: p0 + (t.plade.x0 + t.plade.x1) / 2,
            cx1: gg.p.x - gg.anker.x + gg.type.b / 2,
            bund: gg.p.y - gg.anker.y + gg.type.h,
            t: 0
        };
        gg.kan.fast = true;
        this.veje.push(v);
        this.lugeRamme(v, 0);
    };

    /* En ramme af turen: e = 0 er inde i lugen, e = 1 er paa plads */
    P.lugeRamme = function (v, e) {
        var gg = v.gg;
        var k = NK.planSkala("vaeg", 1 - e);
        var t = NK.Udstyr.iPlan(v.hvile, k);
        gg.type = t;
        gg.anker = t.anker;
        gg.skala = t === v.hvile ? v.hvileSkala : t.skala;
        var cx = NK.lerp(v.cx0, v.cx1, e);
        gg.p = { x: cx - t.b / 2 + t.anker.x, y: v.bund - t.h + t.anker.y, v: 0 };
        /* Det, der sidder i glasset (termometeret), foelger med */
        v.bord.liste.forEach(function (x) {
            if (x.i === gg && x.rel) { x.p.x = gg.p.x + x.rel.dx; x.p.y = gg.p.y + x.rel.dy; }
        });
    };

    /* Slutter turen for gg (eller alle), saa genstanden staar i hvile */
    P.lugeSlut = function (gg) {
        var mig = this;
        this.veje = this.veje.filter(function (v) {
            if (gg && v.gg !== gg) return true;
            mig.lugeRamme(v, 1);
            v.gg.kan.fast = v.hvileFast;
            return false;
        });
    };

    /* ----- Holderen (P10) ------------------------------------------------------
       Se hovedet. holder er { pladser, varmGraense, ting: [{ gg, med }] },
       hvor med er det, der fulgte med genstanden (proppen, der sidder i
       glasset - tagUd). Det er det samme objekt paa alle rummets borde
       (bord.holder), saa vilkaaret har kan spoerge det. */
    P.saetHolder = function (valg) {
        var mig = this;
        this.holder = valg ? { pladser: valg.pladser || HOLDER_PLADSER, varmGraense: valg.varmGraense, ting: [] } : null;
        this.holderKlar = null;
        this.holderSigte = null;
        this.rum.forEach(function (r) {
            r.bord.holder = mig.holder;
            r.bord.holderKan = mig.holder ? function (gg) { return !!gg && !gg.kan.fast; } : null;
        });
        if (this.vedHolder) this.vedHolder();
        return this.holder;
    };

    P.fylder = function (gg) { return NK.Udstyr.fylder(gg.type); };

    P.holderBrugt = function () {
        var mig = this;
        return this.holder ? this.holder.ting.reduce(function (s, x) { return s + mig.fylder(x.gg); }, 0) : 0;
    };

    P.holderLedig = function () { return this.holder ? this.holder.pladser - this.holderBrugt() : 0; };

    /* Hvorfor gg ikke kan komme i holderen - eller null, naar den kan */
    P.holderGrund = function (gg, b) {
        b = b || this.nu.bord;
        if (!this.holder) return "Der er ingen holder her.";
        if (gg.kan.fast) return stor(gg.titel) + " står fast.";
        var g = this.holder.varmGraense !== undefined ? this.holder.varmGraense : (b.valg.varmGraense || HOLDER_VARM);
        if (b.forVarm(gg, g)) return stor(gg.titel) + " er over " + String(g).replace(".", ",") + " °C. Lad " + pron(gg) + " køle af, før " + pron(gg) + " kommer i holderen.";
        var fy = this.fylder(gg), fri = this.holderLedig();
        if (fy <= fri) return null;
        var f = stor(gg.titel) + " fylder " + talOrd(fy) + " " + (fy === 1 ? "plads" : "pladser");
        if (fy > this.holder.pladser) return f + ", og holderen har kun " + talOrd(this.holder.pladser) + ".";
        return f + ", og der er " + (fri <= 0 ? "ingen ledige" : "kun " + talOrd(fri) + " " + (fri === 1 ? "ledig" : "ledige")) + ".";
    };

    /* Kan der tages i holderen lige nu? null: ja. "" eller en besked: nej */
    P.holderVent = function (b) {
        if (this.skift) return "";
        if (b.laererOptaget && b.laererOptaget()) return "Vent, til Kemichael er færdig.";
        if (b.koer.optaget()) return "";
        return null;
    };

    /* gg, der staar paa bordet, kommer i holderen (et klik paa den og saa
       paa menuen) */
    P.iHolder = function (gg) {
        var b = this.nu.bord;
        if (!this.holder || !gg || b.liste.indexOf(gg) < 0 || b.baerer) return false;
        var vent = this.holderVent(b);
        if (vent !== null) { if (vent) b.besked(vent); return false; }
        if (!b.grebbar(gg.navn)) return false;
        var grund = this.holderGrund(gg, b);
        b.klar = null;
        b.genvejMaal = null;
        if (grund) { b.besked(grund, "advarsel"); return false; }
        var sv = b.svaevende();
        if (sv && sv !== gg) b.stilSvaevendeNed();
        b.startBaer(gg);
        b.baerer = null;
        b.baerAnker = null;
        this.iHolderNu(b, gg);
        return true;
    };

    /* Det baarne slippes over menuen (side.js spoerger overHolder) */
    P.slipIHolder = function () {
        var mig = this, b = this.nu.bord, gg = b.baerer;
        if (!this.holder || !gg) return false;
        var grund = this.holderGrund(gg, b);
        this.saetHolderSigte(null);
        if (grund) {
            b.stopBaerTil(function (x) { this.stilTilbage(x); });
            b.besked(grund, "advarsel");
            return false;
        }
        b.stopBaerTil(function (x) { mig.iHolderNu(this, x); });
        return true;
    };

    P.iHolderNu = function (b, gg) {
        var med = b.tagUd(gg);
        /* Den er ikke valgt i holderen - og ikke i det rum, den kommer ud i */
        med.forEach(function (x) { x.valgt = false; });
        this.holder.ting.push({ gg: gg, med: med });
        this.holderKlar = null;
        var fri = this.holderLedig();
        b.besked(stor(gg.titel) + " er i holderen. " + (fri > 0 ? "Der er " + talOrd(fri) + " " + (fri === 1 ? "plads" : "pladser") + " tilbage." : "Nu er den fuld."));
        if (NK.Lyd && NK.Lyd.klik) NK.Lyd.klik();
        b.haendelse("holder", { gg: gg, ind: true });
        b.aendret("holder");
        if (this.vedHolder) this.vedHolder();
    };

    /* Ting nr. i tages ud af holderen og ind paa bordet b med grebet i m.
       Det, der fulgte med (proppen), sidder, hvor det sad. */
    P.udAf = function (b, i, m) {
        var e = this.holder.ting.splice(i, 1)[0], gg = e.gg;
        this.holderKlar = null;
        e.med.forEach(function (x) { b.tagImod(x); });
        gribTil(gg, m);
        e.med.forEach(function (x) {
            if (x !== gg && x.i === gg && x.rel) { x.p.x = gg.p.x + x.rel.dx; x.p.y = gg.p.y + x.rel.dy; }
        });
        /* Hjemme er her, ikke i det rum, den kom fra */
        gg.hjem = b.ledigtSted(gg, NK.klamp(m.x, 40, NK.Scene.BREDDE - 40)) || kopi(gg.p);
        b.haendelse("holder", { gg: gg, ind: false });
        b.aendret("holder");
        if (this.vedHolder) this.vedHolder();
        return gg;
    };

    /* Et traek fra menuen: ting nr. i er i haanden med grebet under
       musen (pt i bordets enheder - under laerredet, hvor menuen er) */
    P.udAfHolder = function (i, pt) {
        var b = this.nu.bord, e = this.holder && this.holder.ting[i], S = NK.Scene;
        if (!e || b.baerer || b.holdt) return false;
        var vent = this.holderVent(b);
        if (vent !== null) { if (vent) b.besked(vent); return false; }
        var sv = b.svaevende();
        if (sv) b.stilSvaevendeNed();
        b.klar = null;
        b.genvejMaal = null;
        /* Grebet er dér, hvor man tager den (gribTil), ogsaa naar musen er
           nede i menuen under bordet: saa foelger den musen op, og til da
           staar den ved bordets underkant, hvor flyt ogsaa holder den
           (baerAnker) */
        var gg = this.udAf(b, i, { x: NK.klamp(pt.x, 20, S.BREDDE - 20), y: pt.y });
        b.startBaer(gg);
        b.holdt = { navn: gg.navn, start: pt, dx: pt.x - gg.p.x, dy: pt.y - gg.p.y, flyttet: true, sidst: pt, t: Date.now() };
        gg.p.y = NK.klamp(gg.p.y, 40, S.FORKANT + 90);
        b.baerAnker = { x: gg.p.x, y: gg.p.y };
        return true;
    };

    /* Et klik paa en ting i menuen goer den klar (et klik mere fortryder);
       null fortryder */
    P.vaelgIHolder = function (i) {
        var b = this.nu.bord;
        if (i === null || i === undefined || this.holderKlar === i) {
            var varKlar = this.holderKlar !== null;
            this.holderKlar = null;
            if (varKlar && i !== null && i !== undefined) b.besked("Fortrudt.");
        } else {
            var e = this.holder && this.holder.ting[i];
            if (!e) return false;
            b.klar = null;
            b.genvejMaal = null;
            this.holderKlar = i;
            b.besked(stor(e.gg.titel) + " er klar. Klik på bordet dér, hvor " + pron(e.gg) + " skal hen, eller træk " + pron(e.gg) + " derop.");
        }
        if (this.vedHolder) this.vedHolder();
        return true;
    };

    /* Den klare ting fra holderen stilles dér, hvor der blev klikket paa
       bordet: den kommer op nedefra og slippes dér, som var den trukket
       derhen - i et stativ, paa en hylde, i et glas eller paa bordpladen */
    P.udAfHolderTil = function (pt) {
        var b = this.nu.bord, i = this.holderKlar, S = NK.Scene;
        var e = this.holder && i !== null ? this.holder.ting[i] : null;
        this.holderKlar = null;
        if (this.vedHolder) this.vedHolder();
        if (!e || b.baerer) return false;
        var vent = this.holderVent(b);
        if (vent !== null) { if (vent) b.besked(vent); return false; }
        var sv = b.svaevende();
        if (sv) b.stilSvaevendeNed();
        var maal = { x: NK.klamp(pt.x, 40, S.BREDDE - 40), y: Math.min(pt.y, S.FORKANT) };
        var gg = this.udAf(b, i, { x: maal.x, y: S.HOEJDE + 80 });
        var fra = gg.p;
        gribTil(gg, maal);
        var til = gg.p;
        gg.p = fra;
        b.koer.start([
            { flyt: gg, til: til, tid: 0.5, loeft: 24 },
            { kald: function () {
                this.startBaer(gg);
                this.baerer = null;
                this.baerAnker = null;
                this.slip(gg, maal);
                this.aendret("holder");
            } }
        ], "holder");
        return true;
    };

    /* Et klik paa menuen, ikke paa en ting i den: det, der er gjort klar
       paa bordet (M16), kommer i holderen. Er en ting fra holderen klar,
       fortryder klikket. */
    P.holderKlik = function () {
        var b = this.nu.bord;
        if (!this.holder) return false;
        if (this.holderKlar !== null) { this.vaelgIHolder(null); b.besked("Fortrudt."); return false; }
        var kl = b.klar ? b.g[b.klar] : null;
        if (kl) return this.iHolder(kl);
        b.besked(this.holder.ting.length ? "Træk noget herned for at tage det med, eller klik på det og så her." : "Træk udstyr herned for at tage det med til et andet rum.");
        return false;
    };

    /* Det baarne over menuen: siden faar at vide, om det kan komme i */
    P.holderFoelg = function (ev) {
        var b = this.nu.bord, gg = b.holdt && b.holdt.flyttet ? b.baerer : null;
        var over = !!(gg && this.overHolder && this.overHolder(ev));
        if (over) {
            b.slipMaal = null;
            if (b.haeldning) b.haeldning.maal = null;
        }
        var grund = over ? this.holderGrund(gg, b) : null;
        this.saetHolderSigte(over ? { gg: gg, ok: !grund, grund: grund } : null);
    };

    P.saetHolderSigte = function (s) {
        var f = this.holderSigte;
        if (!f && !s) return;
        if (f && s && f.gg === s.gg && f.ok === s.ok && f.grund === s.grund) return;
        this.holderSigte = s;
        if (this.vedHolderSigte) this.vedHolderSigte(s);
    };

    /* ----- Tid og tegning ---------------------------------------------------- */
    P.opdater = function (dt) {
        var mig = this;
        if (dt > 0.1) dt = 0.1;
        this.tid += dt;
        this.rum.forEach(function (r) {
            if (r === mig.nu) r.bord.opdater(dt);
            else r.bord.opdaterStille(dt);
            r.bord.liste.forEach(function (gg) { if (gg.lys > 0) gg.lys = Math.max(0, gg.lys - dt * 0.6); });
        });
        for (var i = this.veje.length - 1; i >= 0; i--) {
            var v = this.veje[i];
            v.t += dt;
            if (v.t >= LUGE_TID) this.lugeSlut(v.gg);
            else this.lugeRamme(v, glat(v.t / LUGE_TID));
        }
        var sk = this.skift;
        if (sk) {
            sk.t += dt;
            var e = glat(Math.min(1, sk.t / SKIFT_TID)), B = NK.Scene.BREDDE;
            sk.fra.bord.forskyd = -sk.d * B * e;
            sk.til.bord.forskyd = sk.d * B * (1 - e);
            if (sk.t >= SKIFT_TID) {
                sk.fra.bord.forskyd = 0;
                sk.til.bord.forskyd = 0;
                this.skift = null;
            }
        }
        var vis = !this.skift && !this.nu.bord.baerer;
        this.pilAlfa = NK.mod(this.pilAlfa, vis ? 1 : (this.skift ? 0 : 0.45), 4, dt);
        this.opdaterLaase();
        this.opdaterPil();
    };

    /* P9: siden faar besked, naar en doer gaar i laas eller op, saa
       rumknapperne kan vise det. Kun rum med laast spoerges. Foerste gang
       et rum spoerges, er det ogsaa en besked - det er dér, siden faar
       tilstanden at vide. */
    P.opdaterLaase = function () {
        var mig = this;
        this.rum.forEach(function (r) {
            if (!mig.harLaas(r)) return;
            var laast = mig.laast(r);
            if (r.erLaast === laast) return;
            r.erLaast = laast;
            if (mig.vedLaas) mig.vedLaas(r, laast);
        });
    };

    P.tilpas = function () { return this.nu.bord.tilpas(); };

    P.tegn = function () {
        var sk = this.skift;
        if (sk) {
            sk.fra.bord.tegn();
            sk.til.bord.tegn(true);
        } else this.nu.bord.tegn();
        this.tegnPile();
    };

    P.tegnPile = function () {
        if (this.pilAlfa < 0.01) return;
        var L = this.nu.bord.laerred, ctx = L.ctx, S = NK.Scene;
        var sk = S.skala(L.b, L.h);
        ctx.save();
        ctx.translate(sk.dx, sk.dy);
        ctx.scale(sk.s, sk.s);
        if (this.nu.venstre) T.tegnRumpil(ctx, "venstre", PIL_Y, this.nu.venstre.titel, this.pilAlfa * (this.hoverPil === "venstre" ? 1 : 0.8), this.tid, this.laast(this.nu.venstre));
        if (this.nu.hoejre) T.tegnRumpil(ctx, "hoejre", PIL_Y, this.nu.hoejre.titel, this.pilAlfa * (this.hoverPil === "hoejre" ? 1 : 0.8), this.tid, this.laast(this.nu.hoejre));
        ctx.restore();
    };

    P.tegnBoble = function (ctx, cx, cy) { return this.nu.bord.tegnBoble(ctx, cx, cy); };

    /* ----- Mus og tastatur ---------------------------------------------------- */
    P.pilVed = function (pt) {
        var S = NK.Scene;
        if (this.nu.venstre && Math.hypot(pt.x - 40, pt.y - PIL_Y) < PIL_R) return "venstre";
        if (this.nu.hoejre && Math.hypot(pt.x - (S.BREDDE - 40), pt.y - PIL_Y) < PIL_R) return "hoejre";
        return null;
    };

    P.bindMus = function () {
        var mig = this, c = this.canvas;
        c.addEventListener("pointerdown", function (ev) {
            if (ev.button !== undefined && ev.button !== 0) return;
            if (mig.skift) return;
            var b = mig.nu.bord, pt = b.tilBord(ev);
            var pil = mig.pilVed(pt);
            if (pil && !b.holdt) { mig.gaa(pil); ev.preventDefault(); return; }
            /* P10: en ting fra holderen er klar - et klik paa bordet
               stiller den dér. Et klik paa zoomboblen, pilen, uret eller
               kontakten fortryder og goer, hvad det altid har gjort. */
            if (mig.holderKlar !== null && !b.holdt) {
                var hv = b.hvad(pt);
                if (["boble", "naestepil", "ur", "udsugning", "svaevring"].indexOf(hv) >= 0) mig.vaelgIHolder(null);
                else { mig.udAfHolderTil(pt); ev.preventDefault(); return; }
            }
            if (b.ned(pt)) {
                try { c.setPointerCapture(ev.pointerId); } catch (fejl) {}
                ev.preventDefault();
            }
        });
        c.addEventListener("pointermove", function (ev) {
            var b = mig.nu.bord, pt = b.tilBord(ev);
            if (mig.skift) return;
            b.flyt(pt, ev.timeStamp || Date.now());
            /* P10: det baarne over holdermenuen */
            if (mig.holder) mig.holderFoelg(ev);
            mig.hoverPil = b.holdt ? null : mig.pilVed(pt);
            var hv = b.hover;
            var greb = hv && b.grebbar(hv);
            c.style.cursor = b.holdt ? "grabbing" : (mig.hoverPil ? "pointer" : (greb ? "grab" : (hv ? "pointer" : "default")));
        });
        c.addEventListener("pointerup", function (ev) {
            /* P10: slippes det baarne over holdermenuen, kommer det i
               holderen - ellers er det et slip paa bordet som altid */
            var b = mig.nu.bord;
            if (mig.holder && mig.overHolder && b.baerer && b.holdt && b.holdt.flyttet && mig.overHolder(ev)) { mig.slipIHolder(); return; }
            b.op();
            if (mig.holder) mig.saetHolderSigte(null);
        });
        c.addEventListener("pointercancel", function () { mig.nu.bord.op(); });
        c.addEventListener("pointerleave", function () { var b = mig.nu.bord; if (!b.holdt) b.hover = null; mig.hoverPil = null; });
        c.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    };

    /* Piletasterne. Returnerer true, hvis tasten blev brugt. */
    P.tast = function (e) {
        if (e.key === "ArrowLeft") { this.gaa("venstre"); return true; }
        if (e.key === "ArrowRight") { this.gaa("hoejre"); return true; }
        return false;
    };

    /* ----- Start forfra ---------------------------------------------------------- */
    P.nulstil = function () {
        var mig = this;
        this.skift = null;
        this.lugeSlut();
        this.veje = [];
        /* P10: holderen toemmes - det, der laa i den, stilles op forfra
           paa sit bord med resten */
        if (this.holder) this.holder.ting = [];
        this.holderKlar = null;
        this.holderSigte = null;
        this.rum.forEach(function (r) {
            r.bord.holdt = null;
            r.bord.baerer = null;
            r.bord.forskyd = 0;
            r.bord.nulstil();
        });
        var start = this.ved[this.plan.start] || this.rum[0];
        var forrige = this.nu;
        this.nu = start;
        start.bord.saetScene();
        this.opdaterPil();
        this.opdaterSus();
        if (forrige !== start && this.vedSkift) this.vedSkift(start, forrige);
        if (this.holder && this.vedHolder) this.vedHolder();
    };

    /* Alle uheld i alle rum */
    P.antalUheld = function () {
        return this.rum.reduce(function (n, r) { return n + r.bord.antalUheld; }, 0);
    };
}());
