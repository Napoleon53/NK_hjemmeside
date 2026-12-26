/* =====================================================================
   mikro.js - partikelniveauet i zoomboblen

   Boblen viser den valgte beholder i en cirkel med radius R. Hvor mange
   partikler der skal vaere af hver slags, kommer fra oploesningen
   (NK.Stof.partikelTal). Boblen afstemmer sig selv mod de tal.

   Men den afstemmer sig ikke i stilhed. **Naar et tal aendrer sig, fordi
   der sker en reaktion, saa sker reaktionen ogsaa i boblen**: to
   partikler finder hinanden og bliver til én, én gaar i stykker til to,
   et bundfald dannes og synker. Det er dét, eleven skal se - ikke at
   kuglerne bare bliver flere eller faerre.

   ----- Haendelserne udledes af stoftabellen --------------------------
   Der staar ikke ét stofnavn i denne fil (ud over vandet i baggrunden),
   og selvtesten holder den paa det. Hvilke haendelser der kan ses, laeses
   af NK.Stof.REAKTIONER, hvor hver reaktion allerede er skrevet som data
   - her med bogstaver, fordi de rigtige navne hoerer hjemme i
   stoftabellen og ikke her:

       { venstre: [[1, "A"], [1, "B"]], hoejre: [[1, "AB"]],
         slags: "ligevaegt" }

   En **ligevaegt** kan gaa begge veje, en **faeldning**, en **fuld**
   reaktion og en **oploesning** kun den ene. Formen paa haendelsen
   foelger af tallene og faserne, ikke af hvilke stoffer det er:

       faerre partikler ud end ind            bind
       flere partikler ud end ind             split
       et fast stof blandt produkterne        faeld  (kuglen synker)
       et fast stof blandt udgangsstofferne   oploes
       lige mange, eller intet af ovenstaaende omdan

   Derfor virker det ogsaa for en reaktion, der fanger seks partikler paa
   én gang (permanganat og fem jern(II), som den gamle sc8.6 havde), uden
   at der skal skrives noget nyt: alle udgangsstofferne moedes i midten,
   og produkterne glider ud.

   ----- Dynamisk ligevaegt --------------------------------------------
   Staar alle tal i maal, sker der stadig noget: en ligevaegt faar med
   jaevne mellemrum et skub den ene vej (LIGEVAEGT_UR). Saa er der ét
   kompleks for meget, og afstemningen retter det ved at lade et andet gaa
   i stykker. Bind og split kommer altsaa lige ofte af sig selv - det er
   ikke en regel, der er skrevet ind, men foelgen af, at boblen altid
   retter mod tallene, og at den retter med en reaktion, naar der findes
   en. Efter et indgreb dominerer den ene retning, til tallene passer
   igen.

   ----- Valget mellem at reagere og at lade partikler komme og gaa -----
   Er et stof for faa eller for mange, ser boblen foerst efter en
   reaktion, der kan lukke hullet, og vaelger den vej, der samlet bringer
   flest tal taettere paa maalet (`gevinst`). Findes ingen, falder en ny
   partikel ned oppefra, eller en overfloedig toner ud, som foer.
   Et stof, som hverken staar i maalet eller findes i boblen, vises ikke
   og taeller ikke med - det er saadan, vandets egne ioner holder sig ude
   af regnestykket.

   Hver partikel er én kugle med formlen paa: en sammensat ion som NO₃⁻
   er én kugle, ikke fire, der sidder sammen. Farven er stoffets farve i
   oploesning eller graa, naar det er farveloest. Vandmolekylerne ligger
   svagt i baggrunden.

   ----- Molekyler, hvor de hoerer hjemme (M10) ------------------------
   ...med én undtagelse: et stof, der har en `model` i stoftabellen,
   tegnes som et MOLEKYLE af atomer med bindinger imellem - kaeden,
   brinterne, og hvad der sidder hvor. Valget sidder paa stoffet og ikke
   paa forsoeget, saa ascorbinsyren kan vaere en kugle med forkortelsen i
   det samme laboratorium, hvor hexanen er en kaede: eleven forventes at
   kende den enes struktur og ikke den andens. Molekylet drejer langsomt,
   og det har navngivne bindingspladser, der drejer med - det er dem, en
   substitution flytter et atom imellem. Se afsnittet MOLEKYLET nedenfor.

   ----- To vaeskefaser (M10, efter M14) -------------------------------
   Et glas kan rumme to vaesker, der ikke blander sig. Saa faar hver fase
   sit BAAND af boblen med en graenseflade imellem, sit eget saet tal og
   sin egen pulje partikler (`over` er den oeverste fases). Ionerne
   bliver i vandet, fordi kemien allerede har afgjort det; boblen
   tegner bare, hvor de er. Uden en anden fase er `baand` og `over` null,
   og alt er, som det var foer.

   Det er et modelbillede af, hvad der sker, ikke et regnskab.

   new NK.Mikro(R, k, ion): R er boblens radius, k stoerrelsen af det, der
   er inde i den (kugler, skrift, vandmolekyler, legende og gitter), hvor 1
   er standard. Et forsoeg kan altsaa goere boblen mindre og indholdet endnu
   mindre (bobleR og bobleIndhold i NK.BORD_VALG).

   ion er de KUGLERS stoerrelse, der ikke har en molekylemodel - ionerne og
   de stoffer, tabellen ikke tegner. 1 er standard og det, alle borde uden
   molekyler har. Er der molekyler i den samme boble, skal ionerne maales
   mod deres ATOMER og ikke mod hinanden: et bundet Br i et HBr er 7,6, og
   en fri Br- paa 13,3 ved siden af den saa »helt komisk« ud (din dom,
   K5). bobleIon i NK.BORD_VALG.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var Stof = NK.Stof;
    var r = NK.r;

    NK.Mikro = function (R, k, ion) {
        this.R = R || 120;
        this.k = k || 1;
        this.ionSkala = ion || 1;
        this.nulstil();
        this.foerste = true;
    };

    var P = NK.Mikro.prototype;

    P.nulstil = function () {
        this.partikler = [];
        this.haendelser = [];
        this.blink = [];
        this.taeller = { bind: 0, split: 0, faeld: 0, oploes: 0, omdan: 0 };
        this.spawnUr = 0;
        this.evUr = 0;
        this.spontanUr = 0;
        this.spilNoegle = null;
        this.spil = [];
        this.venter = null;
        this.taal = {};
        this.foerste = false;
        this.fast = null;
        this.krystalUr = 0;
        this.ionSkala = this.ionSkala || 1;
        this.tilskuere = this.tilskuere || [];
        this.centrale = this.centrale || null;
        /* K8: titranten og det, der er i overskud (saetUdefra). null = som
           foer. udenHusk er reaktionerne uden det, der er i overskud. */
        this.udefra = this.udefra || null;
        this.iOverskud = this.iOverskud || null;
        this.udenHusk = {};
        this.forspring = {};
        /* M10: baandet er den del af boblen, partiklerne holder sig i.
           null = hele cirklen, og saa er alt som foer. over er den
           oeverste vaeskefases egen pulje - null, naar der kun er én. */
        this.baand = null;
        this.over = null;
        this.graenseY = null;
        this.faseFarve = null;
        this.solventModel = this.solventModel || null;
        this.gulvY = null;
        this.s = { ryst: 0 };
        /* K7: et glas med gas (opdaterGas). null = en oploesning, som foer */
        this.gas = null;
        /* K9: et materiales stykke og filtrerpapiret (STYKKET). null = som foer */
        this.stykke = null;
        this.papir = null;
        /* K10, tredje session: gas, der stiger op og forlader vaesken
           (gasUd). Tom = som foer */
        this.opstigende = [];
    };

    /* Partiklernes rum: hele cirklen, eller fasens eget baand (M10) */
    P.omraade = function () {
        var R = this.R;
        if (!this.baand) return { y0: -R, y1: R, h: 2 * R };
        return { y0: this.baand.y0, y1: this.baand.y1, h: this.baand.y1 - this.baand.y0 };
    };

    /* Alle partikler i boblen, ogsaa den oeverste fases (M10) */
    P.alle = function () {
        return this.over ? this.partikler.concat(this.over.partikler) : this.partikler;
    };

    P.toem = function () { this.nulstil(); };

    /* Faa, store kugler: en enkelt ion er 14 enheder, lange formler op til
       22, ganget med k */
    function radius(navn, k, ion) {
        var s = Stof.STOFFER[navn];
        k = k || 1;
        ion = ion || 1;
        if (!s) return 14 * k * ion;
        /* M10: et molekyle fylder det, dets atomer fylder - det er allerede
           en stoerrelse i verden og skal ikke skaleres om */
        var mo = modelAf(navn, k);
        if (mo) return mo.rad;
        /* Et fast stof er en krystalstump og ikke en ion: den beholder sin
           stoerrelse, saa gitteret (gitterAf, uden for boblen) og den
           enkelte kugle bliver ved med at passe sammen */
        /* M20: en genstand (et pulverglas, der er faldet i) er én stor
           kugle - den er ikke en krystalstump, men et helt stykke glas */
        if (s.genstand) return 34 * k;
        if (s.fase === "s") return 16 * k;
        var l = (s.kort || s.formel).replace(/[₀-₉]/g, "").length;
        return NK.klamp(11 + l * 1.9, 14, 22) * k * ion;
    }

    /* Formlen paa en kugle: fed skrift uden kant, inde i kuglen. Moerk
       skrift paa lyse kugler og hvid paa moerke, som i sc6.8 - en sort kant
       om smaa bogstaver goer dem grynede. basis er skriftens stoerrelse;
       er formlen for bred, goeres skriften hoejst ned til mindst, og saa
       stoerre kuglen i stedet (rad i svaret), saa en lang formel som SO4 2-
       stadig kan laeses. */
    function lysstyrke(f) { return 0.299 * f.r + 0.587 * f.g + 0.114 * f.b; }

    function etiketStil(ctx, tekst, rad, farve, basis, mindst) {
        var str = basis;
        ctx.font = "700 " + str.toFixed(2) + "px 'Segoe UI', sans-serif";
        var b = ctx.measureText(tekst).width, maks = rad * 1.8;
        if (b > maks) {
            str = Math.max(mindst, str * maks / b);
            rad = Math.max(rad, b * str / basis / 1.8);
        }
        /* Farven midt paa kuglen: mellem den lyse top og den moerke kant */
        var midt = { r: farve.r * 0.82 + 36, g: farve.g * 0.82 + 36, b: farve.b * 0.82 + 36 };
        return { font: "700 " + str.toFixed(2) + "px 'Segoe UI', sans-serif", farve: lysstyrke(midt) > 150 ? "#14181e" : "#ffffff", rad: rad };
    }

    function tegnEtiket(ctx, tekst, x, y, stil) {
        ctx.font = stil.font;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = stil.farve;
        ctx.fillText(tekst, x, y + 0.5);
    }

    /* ----- Skrift med halo (K5, anden del) --------------------------------
       Et bogstav paa et ATOM staar paa en kugle, der er lys foroven og
       moerk forneden, og det hvide Br paa brommet forsvandt i den lyse
       halvdel (din dom). Haloen er skriftens modsatte tone, tegnet UNDER
       fyldet med runde hjoerner, saa bogstavet selv beholder sin form -
       en sort kant OVEN paa smaa bogstaver goer dem grynede.

       Kun molekylernes skrift har den. De frie kuglers etiket staar paa
       en flad farve, hvor der ikke er noget at vinde, og saa tegner de
       gamle borde nøjagtig som foer. */
    function hexLys(css) {
        var h = String(css).replace("#", "");
        if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
        var n = parseInt(h, 16);
        if (h.length !== 6 || isNaN(n)) return 255;
        return lysstyrke({ r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 });
    }

    function tegnSkrift(ctx, tekst, x, y, skrift, str) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.miterLimit = 2;
        ctx.lineWidth = Math.max(1.5, str * 0.24);
        ctx.strokeStyle = hexLys(skrift) > 140 ? "rgba(12, 16, 22, 0.8)" : "rgba(255, 255, 255, 0.82)";
        ctx.strokeText(tekst, x, y);
        ctx.fillStyle = skrift;
        ctx.fillText(tekst, x, y);
        ctx.restore();
    }

    /* Symbolet paa et atom: saa stort, det kan vaere paa kuglen. Foer stod
       det med faste 1,1 x radius, og et tobogstavs Br blev mindre end det
       behoevede at vaere. */
    function atomSkrift(ctx, tekst, x, y, skrift, rad) {
        var str = rad * 1.3, maks = rad * 1.7;
        ctx.font = "700 " + str.toFixed(2) + "px 'Segoe UI', sans-serif";
        var b = ctx.measureText(tekst).width;
        if (b > maks) {
            str *= maks / b;
            ctx.font = "700 " + str.toFixed(2) + "px 'Segoe UI', sans-serif";
        }
        tegnSkrift(ctx, tekst, x, y, skrift, str);
    }

    /* Farven paa en kugle. Stoffer med en rigtig farve beholder den; de
       farveloese ioner faar hver sin etiketfarve af stoftabellen, saa to
       bundfald i den samme boble kan skelnes (F83, Stof.kuglefarve). */
    function farveAf(navn) {
        return Stof.kuglefarve(navn);
    }

    /* Tilskuerionerne - dem, forsoeget ikke viser i oploesningen. De
       gaelder KUN minigitteret inde i boblen (krystallerne i en
       oploesning): der er de med, for de ER en del af saltet, men de
       tegnes halvt udfyldt - svag fyld og en tydelig ring. Saa ser det
       mindre unaturligt ud, naar et letoploeseligt salt falder fra
       hinanden og tilskuerne forsvinder ud af boblen i samme oejeblik
       (F83, din idé). Gitteret i et glas rent salt roeres der ikke ved.
       Bordet siger det paa én af to maader, som forsoeget selv gjorde:
       en liste med tilskuerne, eller { centrale: [...] } - saa er ALT
       andet ionisk tilskuer, ogsaa det, der endnu ikke findes. */
    P.saetTilskuere = function (liste) {
        if (liste && liste.centrale) {
            this.centrale = liste.centrale.slice();
            this.tilskuere = [];
            return;
        }
        this.centrale = null;
        this.tilskuere = liste && liste.length ? liste.slice() : [];
    };

    P.erTilskuer = function (navn) {
        if (this.centrale) return this.centrale.indexOf(navn) < 0;
        return this.tilskuere.length > 0 && this.tilskuere.indexOf(navn) >= 0;
    };

    /* =================================================================
       TITRANTEN (K8, tredje session)
       En titrering er en reaktion, hvor det ene udgangsstof kommer i en
       draabe ad gangen og er brugt op, i samme oejeblik det er i glasset:
       permanganaten i sc8.6. Tallene i maalet har den derfor aldrig - de
       viser bare jern(II) blive til jern(III) - og boblen lod jern(III)
       falde ned oppefra og jern(II) tone ud, uden at nogen saa, hvad der
       skete. Det, den gamle sc8.6 viste, var netop haendelsen: én MnO₄⁻
       kommer ind, fem Fe²⁺ afgiver hver én elektron, og der er fem Fe³⁺
       og én Mn²⁺.

       To lister, begge forsoegets (BORD_VALG), og uden dem er alt som
       foer:

       **iOverskud** er stoffer, der er i saa stort overskud, at en
       haendelse ikke skal have dem som partikler: syren i sc8.6 (2000 mM
       mod 35 mM jern) er tilskuer i boblen, men permanganaten skal stadig
       have sine otte H⁺. En reaktion, der roerer dem, ses i boblen uden
       dem (udenOverskud): MnO₄⁻ + 5 Fe²⁺ -> Mn²⁺ + 5 Fe³⁺. Det, der tages
       af baggrunden, taeller hverken i gevinsten eller som produkt.

       **udefra** er stoffer, der kommer udefra og bruges op med det
       samme: titranten. Er en reaktion spaerret, fordi den mangler én af
       dem, kommer den ind oppefra (hentUdefra) - draaben - og saa kan
       haendelsen ske. Og mens titranten bruges op, aendrer de stoffer, den
       reagerer med, sig KUN ved en haendelse (holdes): de bliver hverken
       flere eller faerre af sig selv, saa laenge forskellen er hoejst én
       haendelse. Ellers ville én partikel jern(II) tone ud for hver
       1,8 mL, laenge foer der var nok til fem, og haendelsen kom aldrig.
       »Mens titranten bruges op« er en tilstand og ingen historie: der er
       noget at titrere (alle de andre udgangsstoffer er i maalet), og der
       er titreret (et af produkterne er i maalet). Foer den foerste
       draabe - mens staalulden oploeses - er der intet at holde, og ved
       endepunktet er jern(II) vaek, og saa retter boblen sig efter tallene
       som altid. */
    P.saetUdefra = function (udefra, iOverskud) {
        this.udefra = udefra && udefra.length ? udefra.slice() : null;
        var ny = iOverskud && iOverskud.length ? iOverskud.slice() : null;
        if ((ny || []).join("|") !== (this.iOverskud || []).join("|")) {
            this.udenHusk = {};
            this.spilNoegle = null;
        }
        this.iOverskud = ny;
    };

    function erUdefra(mig, navn) { return !!(mig.udefra && mig.udefra.indexOf(navn) >= 0); }

    /* En titrering: titranten moeder noget, der ikke kommer udefra (fem
       jern(II)). En reaktion, hvor titranten er alene om at reagere - i
       saltsyre bliver den til Mn²⁺ med chloridet, der er i overskud - er
       ingen titrering, men en almindelig reaktion. */
    function titrering(mig, rx, retning) {
        var kilde = side(rx, retning);
        return kilde.some(function (l) { return erUdefra(mig, l[1]); }) &&
               kilde.some(function (l) { return !erUdefra(mig, l[1]); });
    }

    /* K8: glasset har brugt mindst en halv haendelses udgangsstoffer mere
       end boblen, og boblen har dem - det er tid til en draabe (titrerVej).
       F113: det samme spoergsmaal stilles af holdes. */
    function draabeTid(mig, v, maal, c) {
        return side(v.rx, v.retning).every(function (l) {
            if (erUdefra(mig, l[1])) return true;
            var bag = (c[l[1]] || 0) - (maal[l[1]] || 0);
            return (maal[l[1]] || 0) > 0 && bag >= l[0] / 2 && mig.ledige(l[1]).length >= Math.ceil(l[0]);
        });
    }

    /* Reaktionen, som boblen ser den: uden det, der er i overskud. Den
       samme kopi hver gang (udenHusk), saa venter.rx === v.rx holder. En
       reaktion, der ikke roerer noget i overskud, er sig selv. En side,
       der bliver tom, giver ingen haendelse (null). */
    P.udenOverskud = function (rx, nr) {
        var ov = this.iOverskud;
        if (!ov) return rx;
        function med(l) { return ov.indexOf(l[1]) < 0; }
        if (rx.venstre.every(med) && rx.hoejre.every(med)) return rx;
        var noegle = rx.id || ("#" + nr);
        if (Object.prototype.hasOwnProperty.call(this.udenHusk, noegle)) return this.udenHusk[noegle];
        var v = rx.venstre.filter(med), h = rx.hoejre.filter(med), ud = null;
        if (v.length && h.length) {
            ud = Object.create(rx);
            ud.venstre = v;
            ud.hoejre = h;
        }
        this.udenHusk[noegle] = ud;
        return ud;
    };

    /* Én kugle i et gitter. svag: halvt udfyldt (en tilskuerion). */
    function gitterKugle(ctx, x, y, rad, farve, svag) {
        var lys = { r: Math.min(255, farve.r + 66), g: Math.min(255, farve.g + 66), b: Math.min(255, farve.b + 66) };
        var moerk = { r: farve.r * 0.48, g: farve.g * 0.48, b: farve.b * 0.48 };
        var a = ctx.globalAlpha;
        if (svag) {
            ctx.globalAlpha = a * 0.3;
            NK.kugle(ctx, x, y, rad, NK.css(lys), NK.css(moerk));
            ctx.globalAlpha = a * 0.85;
            ctx.strokeStyle = NK.css(lys);
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(x, y, rad - 0.8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = a;
            return;
        }
        NK.kugle(ctx, x, y, rad, NK.css(lys), NK.css(moerk));
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(x, y, rad - 0.3, 0, Math.PI * 2);
        ctx.stroke();
    }

    function tekstAf(navn) {
        var s = Stof.STOFFER[navn];
        return s && s.kort ? s.kort : Stof.formel(navn);
    }

    /* =================================================================
       KRYSTALLEN (K3, ændret 21. september)
       Et bundfald er ikke én kugle med formlen på. Det er ioner, der har
       sat sig i et gitter, og det er dét, eleven skal se i det øjeblik,
       de første krystaller kommer - i sc2.7 er selve målingen det
       øjeblik. Før stod der én gul kugle med PbI2 på, og den så ud som
       endnu en partikel i opløsningen.

       **Det er ét sammenhængende 2D-iongitter** og ikke en håndfuld
       løsrevne formelenheder (din dom 21. september, efter det så AgBr i
       prøvebordet). Små kugler, der ligger tæt: anionen stor, kationen
       lille, skiftevis som i et rigtigt salt, i et kvadratisk gitter
       nede i boblen. Mønsteret er det samme, som den fulde visning
       bruger (`tegnGitter`), så de to billeder af det samme stof passer
       sammen: ionen på plads (række, søjle) er
       `celle[(række + søjle) mod cellens længde]`.

       **Ingen skrift på gitterets kugler.** De er for små til det, og de
       frie ioner i opløsningen har formlen på, så farven binder de to
       sammen: den grønne I⁻, der svømmer rundt, er den samme grønne I⁻,
       der sidder i gitteret. Formlen for selve saltet står ét sted over
       krystallen.

       Hver partikel i boblen svarer til én formelenhed og ejer altså
       `celle.length` pladser i gitteret. Afstemningen, hændelserne og
       fysikken er uberørte - det er kun tegningen og partiklens mål, der
       kender gitteret. En enhed, der er på vej ind (fældningen har lige
       dannet den), tegnes forskudt med sin egen afvigelse fra målet, så
       den flyver ind og låser på plads.

       Et fast stof uden gitter - et molekylestof, et metal uden `metal` i
       stoftabellen - er som før én kugle med formlen på. Et metal MED
       `metal` er et gitter af ens atomer (K6): kobberet i sc2.6.
       ================================================================= */

    var GITTER_ION = 0.55;      /* gitterets kugle i forhold til den samme
                                  ion frit i opløsningen */
    var GITTER_TRIN = 1.92;    /* afstand mellem to pladser, i kugleradier;
                                  under 2 giver et tæt gitter */
    var GITTER_KATION = 0.74;  /* kationen er mindre end anionen */

    /* Cellens rækkefølge: de mest talrige først, og aldrig to ens efter
       hinanden, hvis der er en anden at tage. PbI2 giver I⁻, Pb²⁺, I⁻. */
    function flet(dele) {
        var rest = dele.map(function (d) { return { navn: d.navn, n: d.antal }; });
        var ialt = rest.reduce(function (a, d) { return a + d.n; }, 0);
        var ud = [], sidst = null, i, bedst;
        for (i = 0; i < ialt; i++) {
            bedst = null;
            rest.forEach(function (d) {
                if (d.n <= 0) return;
                if (d.navn === sidst && rest.some(function (e) { return e.n > 0 && e.navn !== sidst; })) return;
                if (!bedst || d.n > bedst.n) bedst = d;
            });
            if (!bedst) break;
            bedst.n--;
            sidst = bedst.navn;
            ud.push(bedst.navn);
        }
        return ud;
    }

    /* Gitteret regnes én gang pr. stof og størrelse */
    var gitterHusk = {};
    function gitterAf(navn, k) {
        var noegle = navn + "@" + k;
        if (Object.prototype.hasOwnProperty.call(gitterHusk, noegle)) return gitterHusk[noegle];
        var g = Stof.gitter(navn), ud = null, st0 = Stof.STOFFER[navn];
        /* K6: et metal er et gitter af ens atomer. Det ligger paa bunden
           som krystallen og ikke som kugler med »Cu« paa, og det er dets
           overflade, der reagerer (se ankeret under HAENDELSERNE). Uden
           metal paa stoffet er et fast stof uden iongitter én kugle som
           foer. */
        if (g && !g.dele && st0 && st0.metal) g = { dele: [{ navn: navn, antal: 1 }] };
        if (g && g.dele && (g.dele.length > 1 || (st0 && st0.metal))) {
            var celle = flet(g.dele), stoerst = 0;
            g.dele.forEach(function (d) { stoerst = Math.max(stoerst, radius(d.navn, k)); });
            var rad = Math.max(3.6 * k, stoerst * GITTER_ION);
            ud = {
                celle: celle,
                rad: rad,
                trin: rad * GITTER_TRIN,
                farve: farveAf(navn),
                tekst: tekstAf(navn),
                /* Hver plads' farve og størrelse, regnet én gang */
                pladser: celle.map(function (nv) {
                    var st = Stof.STOFFER[nv];
                    var lille = !!(st && st.q > 0);
                    return { navn: nv, farve: farveAf(nv), rad: rad * (lille ? GITTER_KATION : 1) };
                })
            };
        }
        gitterHusk[noegle] = ud;
        return ud;
    }
    /* Selvtesten spørger om gitteret */
    NK.Mikro.gitterAf = gitterAf;

    /* =================================================================
       MOLEKYLET (M10)
       I uorganisk kemi er en partikel én kugle med formlen paa. I
       organisk kemi skal molekylet ses: kaeden, brinterne, og hvad der
       sidder hvor. Det er din beslutning 18. september, og den gamle
       sc6.8 er forlaegget - den »fungerer vildt godt«.

       **Valget sidder paa stoffet og ikke paa forsoeget.** Et stof med
       en `model` i stoftabellen tegnes som et molekyle; et stof uden
       tegnes som en kugle. Saadan kan ascorbinsyren i sb2.4 blive ved
       med at vaere en kugle med forkortelsen - eleverne forventes ikke
       at kende dens struktur - i det samme laboratorium, hvor hexanen er
       en kaede. Der staar derfor stadig ikke ét stofnavn i denne fil:
       modellen ER data, og atomernes farver er data (Stof.atom).

       **Krystallen er forlaegget for formen** (K3): en partikel kunne i
       forvejen tegnes som en enhed af flere dele ud fra data i
       stoftabellen. Et molekyle er det samme problem med bindinger i
       stedet for gitterpladser, og det er bygget paa de samme to
       skridt - regn modellen ud én gang pr. stof (`modelAf`), og tegn
       den (`tegnModel`).

       **Bindingspladserne** er navngivne lokale koordinater, der drejer
       med molekylet. En kaede faar dem gratis: plads "1" er dér, hvor
       en substituent paa C nr. 1 sidder, og dér, hvor det H sad, som den
       skubbede vaek. Det er dem, en reaktion flytter et atom imellem
       (`overfoersel` nedenfor), og det er hele pointen i en
       substitution: kuglen skifter ikke navn - atomet skifter plads.
       ================================================================= */

    /* Kaedens geometri, i molekylets egne enheder. Tallene er sc6.8's, saa
       en kaede ser ud, som den altid har gjort. */
    var KAEDE_TRIN = 5;     /* afstand mellem to C */
    var KAEDE_ZIG = 2.2;    /* op og ned i zigzagget */
    var KAEDE_H = 4.6;      /* H'et paa ydersiden */
    var KAEDE_ENDE = 3.6;   /* H'et for enden af kaeden */
    var KAEDE_SUB = 6.3;    /* en substituent paa et C inde i kaeden */
    var KAEDE_SUB_ENDE = 7.3;
    /* Molekylets enheder -> boblens, ved k = 1. Var 1,2 til og med K5's
       foerste del, og saa saa et HBr (radius 10,5) mindre ud end den H+
       (12,6), det skulle give - »helt komisk, naar HBr er et lille fint
       molekyle, og der saa kommer nogle kaempe ioner« (din dom). Ved 1,7
       staar de i den raekkefoelge, kemien siger: H+ 12,6 < Br- 13,3 <
       HBr 14,9 < Br2 16,8 << C6H14 27,4. Kun de fire stoffer med en
       model i tabellen roeres - de gamle borde har ingen. */
    var MOL_SKALA = 1.7;

    function kaedeC(j, n) {
        return {
            x: -(n - 1) * KAEDE_TRIN / 2 + j * KAEDE_TRIN,
            y: j % 2 ? -KAEDE_ZIG : KAEDE_ZIG,
            ud: j % 2 ? -1 : 1
        };
    }

    /* Bindingspladsen paa C nr. j: dér, hvor en substituent sidder, og
       dér, hvor det H sad, den skubbede vaek. Enderne peger skraat udad. */
    function kaedePlads(j, n) {
        var c = kaedeC(j, n);
        var ende = j === 0 ? -1 : (j === n - 1 ? 1 : 0);
        return { x: c.x + ende * 1.5, y: c.y + c.ud * (ende ? KAEDE_SUB_ENDE : KAEDE_SUB) };
    }

    /* Data -> atomer, bindinger og navngivne bindingspladser.
       Raekkefoelgen af atomerne ER tegnerekkefoelgen: brinterne foerst,
       saa kulstoffet oven paa dem, som i sc6.8. */
    function byggKaede(m, atomer, bindinger, pladser) {
        var n = m.kaede, paa = m.paa || {}, dob = m.dobbelt, j, c, sub, st;
        for (j = 1; j < n; j++) bindinger.push({ a: j - 1, b: j, orden: dob === j - 1 ? 2 : 1 });
        for (j = 0; j < n; j++) {
            c = kaedeC(j, n);
            sub = Object.prototype.hasOwnProperty.call(paa, j) ? paa[j] : null;
            pladser[String(j)] = kaedePlads(j, n);
            /* H'et paa ydersiden - med mindre pladsen er optaget, eller
               dobbeltbindingen har taget den */
            if (!sub && !(dob !== undefined && j === dob + 1)) {
                atomer.push({ s: "H", x: c.x, y: c.y + c.ud * KAEDE_H });
            }
            /* H'et for enden af kaeden */
            if ((j === 0 || j === n - 1) && !sub) {
                atomer.push({ s: "H", x: c.x + (j ? KAEDE_ENDE : -KAEDE_ENDE), y: c.y + (dob === 0 && !j ? -1 : 0) });
            }
            atomer.push({ s: "C", x: c.x, y: c.y, kerne: j });
        }
        /* Substituenterne oeverst, saa de ikke gemmer sig bag kaeden */
        for (j = 0; j < n; j++) {
            if (!Object.prototype.hasOwnProperty.call(paa, j)) continue;
            c = kaedePlads(j, n);
            st = Stof.atom(paa[j]);
            atomer.push({ s: paa[j], x: c.x, y: c.y, maerke: st.maerke ? paa[j] : null, plads: String(j) });
            bindinger.push({ a: -1, b: atomer.length - 1, kerne: j, orden: 1 });
        }
    }

    /* Modellen regnes én gang pr. stof og stoerrelse, som gitteret */
    var modelHusk = {};
    function modelAf(navn, k) {
        var noegle = navn + "@" + k;
        if (Object.prototype.hasOwnProperty.call(modelHusk, noegle)) return modelHusk[noegle];
        var m = Stof.model(navn), ud = null;
        if (m) {
            var atomer = [], bindinger = [], pladser = {}, i, a;
            if (m.kaede) byggKaede(m, atomer, bindinger, pladser);
            if (m.atomer) {
                m.atomer.forEach(function (rk) {
                    atomer.push({ s: rk[0], x: rk[1], y: rk[2], maerke: rk[3] ? rk[0] : null });
                });
            }
            if (m.bindinger) m.bindinger.forEach(function (b) { bindinger.push({ a: b[0], b: b[1], orden: b[2] || 1 }); });
            if (m.pladser) Object.keys(m.pladser).forEach(function (nv) { pladser[nv] = { x: m.pladser[nv][0], y: m.pladser[nv][1] }; });
            /* Kernens indeks: en binding fra en substituent peger paa det
               C, den sidder paa - efter at brinterne har taget plads i
               listen, kendes indekset foerst her */
            var kerne = {};
            for (i = 0; i < atomer.length; i++) if (atomer[i].kerne !== undefined) kerne[atomer[i].kerne] = i;
            bindinger.forEach(function (b) { if (b.a === -1 && b.kerne !== undefined) b.a = kerne[b.kerne]; });
            var s = k * MOL_SKALA, rad = 0;
            for (i = 0; i < atomer.length; i++) {
                a = atomer[i];
                a.rad = Stof.atom(a.s).rad * s;
                a.x *= s;
                a.y *= s;
                rad = Math.max(rad, Math.sqrt(a.x * a.x + a.y * a.y) + a.rad);
            }
            Object.keys(pladser).forEach(function (nv) { pladser[nv] = { x: pladser[nv].x * s, y: pladser[nv].y * s }; });
            ud = {
                atomer: atomer, bindinger: bindinger, pladser: pladser,
                rad: rad, etiket: m.etiket || false, skala: s,
                streg: Math.max(1.4, 3.2 * s)
            };
        }
        modelHusk[noegle] = ud;
        return ud;
    }
    /* Selvtesten spoerger om modellen */
    NK.Mikro.modelAf = modelAf;

    /* Et punkt i molekylets egne koordinater, som det ligger paa skaermen:
       bindingspladserne drejer med molekylet. */
    function iVerden(p, lokal) {
        var c = Math.cos(p.a || 0), s = Math.sin(p.a || 0);
        return { x: p.x + lokal.x * c - lokal.y * s, y: p.y + lokal.x * s + lokal.y * c };
    }
    NK.Mikro.pladsPunkt = function (p, navn) {
        if (!p.model || !p.model.pladser[navn]) return null;
        return iVerden(p, p.model.pladser[navn]);
    };

    /* Ét atom som en kugle med sit eget symbol i, naar det er maerket.
       kunKugle: symbolet springes over, fordi den, der kalder, selv
       tegner det bagefter - uden for molekylets drejning. */
    function tegnAtom(ctx, a, x, y, rad, kunKugle) {
        var st = Stof.atom(a.s), r = rad === undefined ? a.rad : rad;
        NK.kugle(ctx, x, y, r, st.lys, st.moerk);
        if (a.maerke && !kunKugle) atomSkrift(ctx, a.maerke, x, y + 0.5, st.skrift, r);
    }

    /* Molekylet tegnet i (x, y) drejet a. Bindingerne foerst som én
       moerk streg under atomerne - saa ligner en kaede den polylinje,
       sc6.8 tegnede, og et Br paa en kaede sidder for enden af sin egen
       streg. */
    function tegnModel(ctx, m, x, y, a, tekst, uden) {
        var i, b, p1, p2, dx, dy, d, nx, ny;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a || 0);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#3a4048";
        ctx.lineWidth = m.streg;
        for (i = 0; i < m.bindinger.length; i++) {
            b = m.bindinger[i];
            if (b.a < 0 || b.b < 0 || b.a === uden || b.b === uden) continue;
            p1 = m.atomer[b.a];
            p2 = m.atomer[b.b];
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
        }
        /* Dobbeltbindingen: en kort, tyndere streg ved siden af */
        ctx.lineWidth = m.streg * 0.5;
        for (i = 0; i < m.bindinger.length; i++) {
            b = m.bindinger[i];
            if (b.orden !== 2 || b.a < 0 || b.b < 0 || b.a === uden || b.b === uden) continue;
            p1 = m.atomer[b.a];
            p2 = m.atomer[b.b];
            dx = p2.x - p1.x;
            dy = p2.y - p1.y;
            d = Math.sqrt(dx * dx + dy * dy) || 1;
            nx = -dy / d * m.streg * 0.75;
            ny = dx / d * m.streg * 0.75;
            ctx.beginPath();
            ctx.moveTo(p1.x + nx + dx * 0.18, p1.y + ny + dy * 0.18);
            ctx.lineTo(p2.x + nx - dx * 0.18, p2.y + ny - dy * 0.18);
            ctx.stroke();
        }
        for (i = 0; i < m.atomer.length; i++) {
            if (i === uden) continue;              /* atomet er paa vej vaek (M10) */
            tegnAtom(ctx, m.atomer[i], m.atomer[i].x, m.atomer[i].y, undefined, true);
        }
        ctx.restore();
        /* Atomernes symboler staar VANDRET og drejer ikke med molekylet -
           det er den samme regel som formlens nedenfor. Foer drejede de
           med, og et Br paa en kaede, der var faldet om, stod paa hovedet
           (din dom: »de Br i molekylerne er lidt utydelige«). */
        for (i = 0; i < m.atomer.length; i++) {
            if (i === uden || !m.atomer[i].maerke) continue;
            var pm = iVerden({ x: x, y: y, a: a || 0 }, m.atomer[i]);
            atomSkrift(ctx, m.atomer[i].maerke, pm.x, pm.y + 0.5, Stof.atom(m.atomer[i].s).skrift, m.atomer[i].rad);
        }
        /* Formlen staar vandret og drejer IKKE med molekylet - den skal
           kunne laeses. Kun de smaa molekyler har den (Br2, HBr); en
           kaede kendes paa sin form, og legenden siger resten. */
        if (tekst && m.etiket) {
            var stoerst = m.atomer[0], st;
            for (i = 1; i < m.atomer.length; i++) if (m.atomer[i].rad > stoerst.rad) stoerst = m.atomer[i];
            st = Stof.atom(stoerst.s);
            /* Skriften skal kunne vaere paa det atom, den staar paa */
            var str = 7 * m.skala;
            ctx.font = "700 " + str.toFixed(2) + "px 'Segoe UI', sans-serif";
            var bred = ctx.measureText(tekst).width, maks = stoerst.rad * 2.2;
            if (bred > maks) {
                str = Math.max(str * 0.65, str * maks / bred);
                ctx.font = "700 " + str.toFixed(2) + "px 'Segoe UI', sans-serif";
            }
            tegnSkrift(ctx, tekst, x, (m.etiket === "under" ? y + m.rad + 5 * m.skala : y) + 0.5, st.skrift, str);
        }
    }
    NK.Mikro.tegnModel = tegnModel;

    /* ----- Atomet, der skifter plads ------------------------------------
       En substitution er ikke, at en kugle skifter navn. Det er ét atom,
       der forlader det ene molekyle og saetter sig paa det andet - og det
       kan laeses af stoftabellens egne atomtal, uden at boblen behoever
       at vide, hvad reaktionen handler om:

         C6H14 + Br2 -> C6H13Br + HBr

       Kaeden gaar fra H14 til H13Br: ét Br ind, ét H ud. Saa ER der et
       atom, der skifter plads, og pladsen staar i produktets egen model
       (`paa`). Kommer der ingen model, eller passer atomtallene ikke,
       sker der som foer: partiklerne moedes, og produkterne glider ud.
       ------------------------------------------------------------------ */
    function atomTal(navn) {
        var s = Stof.STOFFER[navn];
        return (s && s.atomer) || null;
    }

    /* Hvad skiller de to molekyler ad? { ind, ud } med ét atom hver vej,
       eller null, hvis det er mere end ét. */
    function atomSkift(fra, til) {
        var a = atomTal(fra), b = atomTal(til), ind = null, ud = null, fejl = false;
        if (!a || !b) return null;
        var alle = {};
        Object.keys(a).forEach(function (s) { alle[s] = true; });
        Object.keys(b).forEach(function (s) { alle[s] = true; });
        Object.keys(alle).forEach(function (s) {
            var d = (b[s] || 0) - (a[s] || 0);
            if (!d) return;
            if (d === 1 && !ind) ind = s;
            else if (d === -1 && !ud) ud = s;
            else fejl = true;
        });
        if (fejl || (!ind && !ud)) return null;
        return { ind: ind, ud: ud };
    }

    /* Pladsen, det nye atom saetter sig paa: den, produktets model har, og
       som udgangsstoffet ikke havde. */
    function nyPlads(fra, til, atom) {
        var a = Stof.model(fra), b = Stof.model(til), ud = null;
        if (!a || !b) return null;
        var paaA = a.paa || {}, paaB = b.paa || {};
        Object.keys(paaB).forEach(function (j) {
            if (paaB[j] === atom && paaA[j] !== atom && ud === null) ud = String(j);
        });
        return ud;
    }

    /* Flytter haendelsen ét atom fra ét molekyle til et andet? Svaret er
       de to partikler og den plads, atomet lander paa. */
    P.overfoersel = function (h) {
        var mig = this, svar = null;
        if (h.ind.length < 2 || !h.ud.length) return null;
        h.ind.forEach(function (p) {
            if (svar || !p.model) return;
            h.ud.forEach(function (u) {
                if (svar || !Stof.model(u.navn)) return;
                var sk = atomSkift(p.navn, u.navn);
                if (!sk || !sk.ind) return;
                var plads = nyPlads(p.navn, u.navn, sk.ind);
                if (!plads) return;
                /* Giveren er den anden indgaaende partikel, der HAR atomet */
                var giver = null;
                h.ind.forEach(function (q) {
                    if (q === p || giver) return;
                    var t = atomTal(q.navn);
                    if (t && t[sk.ind]) giver = q;
                });
                if (!giver) return;
                /* Hvilket af giverens atomer, der rejser: det foerste af
                   den slags. Saa forlader det sin egen plads i molekylet,
                   og giveren tegnes uden det - der er aldrig ét atom for
                   meget paa skaermen. */
                var fraIndeks = -1, gm = giver.model;
                if (gm) for (var gi = 0; gi < gm.atomer.length; gi++) {
                    if (gm.atomer[gi].s === sk.ind) { fraIndeks = gi; break; }
                }
                svar = { til: p, fra: giver, ind: sk.ind, ud: sk.ud, plads: plads, fraIndeks: fraIndeks };
            });
        });
        return svar;
    };

    P.ny = function (navn, x, y, vx, vy) {
        var s = Stof.STOFFER[navn];
        var p = {
            navn: navn, x: x, y: y, vx: vx || 0, vy: vy || 0, rad: radius(navn, this.k, this.ionSkala), alfa: 0,
            fast: !!(s && s.fase === "s"), tekst: tekstAf(navn), farve: farveAf(navn),
            fase: r(0, 6.28), doer: false, laast: false, falder: false
        };
        /* M10: et stof med en model er et molekyle og ikke en kugle. Det
           drejer langsomt om sig selv, saa kaeden kan ses fra alle sider -
           og saa bindingspladserne flytter sig med den. */
        p.model = modelAf(navn, this.k);
        if (p.model) { p.a = r(0, 6.28); p.va = r(-0.3, 0.3); }
        /* Et bundfald med et kendt gitter er en formelenhed i krystallen
           og ikke en kugle. Den fylder det, dens pladser fylder, saa de
           frie ioner viger for krystallen med den rigtige afstand. */
        if (p.fast) {
            p.gitter = gitterAf(navn, this.k);
            if (p.gitter) p.rad = p.gitter.trin * Math.sqrt(p.gitter.celle.length) / 2;
        }
        this.partikler.push(p);
        return p;
    };

    P.antal = function (navn) {
        var n = 0;
        for (var i = 0; i < this.partikler.length; i++) if (this.partikler[i].navn === navn && !this.partikler[i].doer) n++;
        return n;
    };

    /* Foerste gang boblen fyldes, ligger partiklerne bare fordelt i den.
       Der er ikke tilsat noget: det er en beholder, man kigger ned i, og
       saa skal indholdet ikke falde ned oppefra. Fast stof ligger i
       bunden. */
    P.fyldOp = function (maal) {
        var R = this.R, mig = this, om = this.omraade();
        Object.keys(maal).forEach(function (navn) {
            for (var i = mig.antal(navn); i < maal[navn]; i++) {
                var rad = radius(navn, mig.k, mig.ionSkala), fast = Stof.STOFFER[navn] && Stof.STOFFER[navn].fase === "s";
                var v = r(0, 6.28), d = Math.sqrt(Math.random()) * (R - rad - 6);
                var p = mig.ny(navn, Math.cos(v) * d, fast ? r(om.y0 + om.h * 0.65, om.y0 + om.h * 0.8) : Math.sin(v) * d, 0, 0);
                if (mig.baand) mig.iBaand(p);
                p.alfa = 1;
            }
        });
    };

    /* Ind i sit eget baand. Er baandet smallere end partiklen, ligger den
       midt i det - to faser i et lille glas skal stadig kunne ses. */
    P.iBaand = function (p) {
        if (!this.baand) return;
        var om = this.omraade(), rad = p.rad + 1;
        if (om.h <= rad * 2) p.y = (om.y0 + om.y1) / 2;
        else p.y = NK.klamp(p.y, om.y0 + rad, om.y1 - rad);
    };

    /* ----- Gitterets pladser ---------------------------------------------
       **Krystallen ligger på bunden af boblen** og følger dens runding:
       nederste række er kun så bred, som cirklen tillader dernede, og hver
       række ovenover er lidt bredere. Det ser ud som et bundfald, der har
       lagt sig, og ikke som en klods, der svæver.

       **Pladsen afhænger kun af sit nummer** - ikke af hvor mange der er.
       Det er det vigtigste ved den: når der kommer én enhed mere, lægger
       den sig i det første ledige hul, og ingen af de andre flytter sig.
       Før blev hele gitteret lagt om, hver gang tallet ændrede sig, og så
       flimrede krystallen, hver gang kemien rykkede en smule (F82).

       **Hvert salt får sin egen del af bunden.** Er der to bundfald i det
       samme glas, deles hver række i to, så de to krystaller ligger side
       om side i stedet for oven i hinanden. */
    P.gitterPlads = function (g, i, band, bands) {
        var R = this.R, k = this.k, trin = g.trin;
        /* Midtpunkterne skal ligge inden for denne cirkel, så kuglerne
           bliver inde i boblen */
        var Rr = R - 2 * k - g.rad;
        /* Nederste række ligger, hvor der er plads til fem kugler. Helt
           nede i bunden er der kun plads til én, og så ville krystallen
           stå på en spids i stedet for at ligge ned. */
        var yBund = Math.sqrt(Math.max(1, Rr * Rr - Math.pow(trin * 2.2, 2)));
        /* Med to faser ligger krystallen i bunden af SIN fase (M10) */
        if (this.baand) yBund = Math.min(yBund, this.baand.y1 - g.rad - 2);
        /* Og oven paa legendens baand, naar der er en legende (K6) */
        if (this.gulvY !== null && this.gulvY !== undefined) yBund = Math.min(yBund, this.gulvY - g.rad - 2 * k);
        var n = i, raekke = 0, y = yBund, cMaks, kol, fra = 0, antal = 0, j;
        bands = Math.max(1, bands || 1);
        band = NK.klamp(band || 0, 0, bands - 1);
        for (j = 0; j < 60; j++) {
            y = yBund - raekke * trin;
            cMaks = Math.abs(y) < Rr ? Math.floor(Math.sqrt(Rr * Rr - y * y) / trin) : 0;
            kol = 2 * cMaks + 1;
            fra = -cMaks + Math.floor(kol * band / bands);
            antal = Math.floor(kol * (band + 1) / bands) - Math.floor(kol * band / bands);
            if (n < antal) break;
            n -= antal;
            raekke++;
        }
        /* Midtsøgende i sin egen del af rækken, så krystallen vokser
           symmetrisk ud fra sin midte */
        var midte = fra + (antal - 1) / 2, kolonner = [], q;
        for (q = 0; q < antal; q++) kolonner.push(fra + q);
        kolonner.sort(function (a, b) { return Math.abs(a - midte) - Math.abs(b - midte) || a - b; });
        var c = antal ? kolonner[n] : 0;
        return { x: c * trin, y: y, c: c, r: raekke };
    };

    /* Midten af de pladser, partiklen ejer - dens mål i boblen */
    P.krystalMaal = function (p) {
        var g = p.gitter, L = g.celle.length;
        var i0 = (p.kIndeks || 0) * L;
        var x = 0, y = 0, j, s;
        for (j = 0; j < L; j++) {
            s = this.gitterPlads(g, i0 + j, p.kBand, p.kBands);
            x += s.x;
            y += s.y;
        }
        return { x: x / L, y: y / L };
    };

    /* Fast stof: boblen viser stoffets gitter (Stof.gitter) i stedet for
       partikler i en oploesning */
    P.visFast = function (f) {
        this.nulstil();
        this.fast = f || null;
    };

    /* =================================================================
       HAENDELSERNE
       Reaktionerne fra stoftabellen, laest som noget, der kan ses.
       ================================================================= */

    /* Roen (26. december 2026, Niels: boblen var for "bouncy", mest ved de
       tungtoploeselige salte). Partiklerne driver i bloede buer, viger for
       hinanden i stedet for at stoede sammen, og intet flytter sig hurtigere
       end VIGE_FART af sig selv. Tallene er enheder pr. sekund. */
    var DRIV_FART = 11;          /* en fri partikels fart i ro */
    var DRIV_RYST = 34;          /* og saa meget mere, naar der rystes */
    var VIGE_FART = 34;          /* hvor hurtigt to partikler glider fra hinanden */
    var KRYSTAL_RO = 2.2;        /* hvor bloedt en enhed glider paa plads i krystallen */

    var MAKS_HAENDELSER = 3;     /* hvor mange der maa vaere i gang paa én gang */
    var EV_UR = 0.3;             /* sekunder mellem to nye haendelser */
    var LIGEVAEGT_UR = 3.2;      /* sekunder mellem ligevaegtens egne skub */
    var MOEDE_FART = 48;         /* hvor hurtigt udgangsstofferne moedes */
    var GAS_MOEDE_FART = 85;     /* i en gas: et knald er hurtigt */
    var MOEDE_MAKS = 4;          /* giv op efter saa lang tid, og reagér alligevel */
    var SPLIT_TID = 0.5;         /* hvor laenge der gaar, foer én partikel deles */
    var UD_FART = 24;            /* produkternes fart vaek fra hinanden */
    var SPAWN_UR = 0.15;         /* sekunder mellem to partikler, der kommer eller gaar */
    var VENTE_UR = 5;            /* hvor laenge en spaerret vejs udgangsstoffer er fredet */
    var TAAL_UR = 5;             /* hvor laenge boblen venter paa, at noget bliver DANNET */

    function side(rx, retning) { return retning > 0 ? rx.venstre : rx.hoejre; }

    /* Maa denne reaktion gaa baglaens? Kun en ligevaegt. */
    function begge(rx) { return rx.slags === "ligevaegt"; }

    function fastStof(navn) {
        var s = Stof.STOFFER[navn];
        return !!(s && s.fase === "s");
    }

    /* Haendelsens form foelger af tallene og faserne - ikke af hvilke
       stoffer det er. Navnet bruges til farven paa glimtet og til
       taelleren, selvtesten laeser. */
    function form(rx, retning) {
        var kilde = side(rx, retning), maalSide = side(rx, -retning);
        var ind = 0, ud = 0, i;
        for (i = 0; i < kilde.length; i++) ind += kilde[i][0];
        for (i = 0; i < maalSide.length; i++) ud += maalSide[i][0];
        var udFast = maalSide.some(function (l) { return fastStof(l[1]); });
        var indFast = kilde.some(function (l) { return fastStof(l[1]); });
        if (udFast && !indFast) return "faeld";
        if (indFast && !udFast) return "oploes";
        /* Flere slags stof paa BEGGE sider: noget bliver til noget andet,
           og det er hverken en sammenlaegning eller en deling. Saadan
           kendes en redox fra en kompleksdannelse uden at vide, hvilke
           stoffer det er. */
        if (kilde.length > 1 && maalSide.length > 1) return "omdan";
        if (ud < ind) return "bind";
        if (ud > ind) return "split";
        return "omdan";
    }

    var GLIMT = {
        bind:   "255, 110, 80",
        split:  "255, 230, 150",
        faeld:  "255, 255, 255",
        oploes: "200, 230, 255",
        omdan:  "170, 240, 170"
    };

    /* De partikler af en slags, der er frie til at gaa ind i en haendelse */
    P.ledige = function (navn) {
        var ud = [];
        for (var i = 0; i < this.partikler.length; i++) {
            var p = this.partikler[i];
            if (p.navn === navn && !p.laast && !p.doer && !p.falder) ud.push(p);
        }
        return ud;
    };

    /* Optaellingen, som den BLIVER, naar de igangvaerende haendelser er
       faerdige. Ellers ville boblen bestille den samme rettelse to gange. */
    P.telle = function () {
        var c = {};
        this.partikler.forEach(function (p) { if (!p.doer) c[p.navn] = (c[p.navn] || 0) + 1; });
        this.haendelser.forEach(function (h) {
            h.ind.forEach(function (p) { c[p.navn] = (c[p.navn] || 0) - 1; });
            h.ud.forEach(function (u) { c[u.navn] = (c[u.navn] || 0) + u.n; });
        });
        return c;
    };

    P.travl = function () { return this.haendelser.length > 0; };

    /* Et stof, der hverken staar i maalet eller findes i boblen, vises
       ikke. Saadan holder vandets egne ioner sig ude af regnestykket. */
    function vises(navn, maal, c) {
        return !!(maal[navn] || c[navn]);
    }

    /* Staar alle tal, som de skal? Kun da aander ligevaegten. Er boblen
       midt i at indhente et indgreb, ville et skub den anden vej tage en
       ion, som en faeldning stod og manglede - og saa blev indgrebet ikke
       vist. */
    function iMaal(maal, c) {
        var n;
        for (n in maal) if (Object.prototype.hasOwnProperty.call(maal, n) && (c[n] || 0) !== maal[n]) return false;
        for (n in c) if (Object.prototype.hasOwnProperty.call(c, n) && (maal[n] || 0) !== c[n]) return false;
        return true;
    }

    /* Hvor meget naermere maalet kommer tallene, hvis denne vej gaas?
       Positivt betyder taettere paa. Det er hele valget: boblen behoever
       ikke at vide, hvad reaktionen handler om. */
    P.gevinst = function (rx, retning, maal, c) {
        var d = {}, i, l, over = rx.trinvis ? this.overskud : null;
        var kilde = side(rx, retning), maalSide = side(rx, -retning);
        for (i = 0; i < kilde.length; i++) { l = kilde[i]; d[l[1]] = (d[l[1]] || 0) - l[0]; }
        for (i = 0; i < maalSide.length; i++) { l = maalSide[i]; d[l[1]] = (d[l[1]] || 0) + l[0]; }
        var g = 0;
        for (var n in d) {
            if (!Object.prototype.hasOwnProperty.call(d, n) || !d[n]) continue;
            if (!Stof.STOFFER[n]) return null;
            if (!vises(n, maal, c)) continue;          /* usynligt: taeller ikke */
            /* K6: en ligand, der er langt mere af, end boblen kan vise
               (klippet ved maks · 2 - ammoniakken), koster ikke noget at
               bruge af og er ingen gevinst at faa tilbage. Ellers ville fire
               ligander for én ion aldrig betale sig, og komplekset kom bare
               dalende oppefra, mens kobberionerne tonede ud. Kun i en
               trinvis reaktion (stoftabellen). */
            if (over && over[n]) continue;
            var nu = c[n] || 0, m = maal[n] || 0;
            g += Math.abs(m - nu) - Math.abs(m - (nu + d[n]));
        }
        return g;
    };

    /* Er der partikler nok paa kildesiden? */
    P.harKilde = function (rx, retning) {
        var kilde = side(rx, retning);
        for (var i = 0; i < kilde.length; i++) {
            if (this.ledige(kilde[i][1]).length < kilde[i][0]) return false;
        }
        return true;
    };

    /* Reaktionerne, der overhovedet er i spil: mindst ét af deres stoffer
       vises i boblen. Listen regnes én gang pr. saet af stoffer og gemmes,
       saa REAKTIONER ikke gennemgaas i hver ramme. */
    P.iSpil = function (maal, c) {
        var navne = {}, n;
        for (n in maal) if (Object.prototype.hasOwnProperty.call(maal, n) && maal[n]) navne[n] = true;
        for (n in c) if (Object.prototype.hasOwnProperty.call(c, n) && c[n]) navne[n] = true;
        var noegle = Object.keys(navne).sort().join("|");
        if (this.spilNoegle === noegle) return this.spil;
        var liste = [], tilbage = [], gas = !!this.gas, mig = this;
        Stof.REAKTIONER.forEach(function (rx, nr) {
            if (rx.afledt) return;                     /* den afledte baseudgave er den samme haendelse */
            /* K8: uden det, der er i overskud (udenOverskud). Uden
               iOverskud er det reaktionen selv */
            rx = mig.udenOverskud(rx, nr);
            if (!rx) return;
            /* K7: i en gas er der ingen ioner - vandets autoprotolyse
               aander ikke i duggen, og en reaktion med ioner er ikke i spil */
            if (gas && rx.venstre.concat(rx.hoejre).some(function (l) { var st = Stof.STOFFER[l[1]]; return !!(st && st.q); })) return;
            var roert = rx.venstre.concat(rx.hoejre).some(function (l) { return navne[l[1]]; });
            if (!roert) return;
            liste.push({ rx: rx, retning: 1, form: form(rx, 1) });
            if (begge(rx)) liste.push({ rx: rx, retning: -1, form: form(rx, -1) });
            else if (rx.slags === "faeld" && rx.hoejre.length === 1) tilbage.push({ rx: rx, retning: -1, form: form(rx, -1) });
        });
        this.spilNoegle = noegle;
        this.spil = liste;
        this.spilTilbage = tilbage;
        return liste;
    };

    /* Vejene mod tallene. Er der mere bundfald i boblen end i glasset,
       slipper det sine ioner fra krystallens kant. Foer tonede enheden ud,
       mens ionerne faldt ned oppefra. Kun naar der er for meget af det:
       ellers ville boblen oploese det for at skaffe ioner til at danne det
       igen, og det overskydende hobede sig op. */
    P.veje = function (maal, c) {
        var spil = this.iSpil(maal, c), t = this.spilTilbage;
        if (!t || !t.length) return spil;
        t = t.filter(function (v) { var n = v.rx.hoejre[0][1]; return (c[n] || 0) > (maal[n] || 0); });
        return t.length ? spil.concat(t) : spil;
    };

    /* Den vej, der bringer flest tal taettest paa maalet, og som mindst
       flytter `mindst`. Findes ingen, staar boblen i maal. */
    P.bedsteVej = function (maal, c, mindst) {
        var mig = this, bedst = null, bedstG = mindst - 0.0001;
        this.veje(maal, c).forEach(function (v) {
            if (!mig.harKilde(v.rx, v.retning)) return;
            var g = mig.gevinst(v.rx, v.retning, maal, c);
            if (g === null || g <= bedstG) return;
            bedstG = g;
            bedst = v;
        });
        return bedst;
    };

    /* Den bedste vej, der er SPAERRET, fordi der mangler et udgangsstof.
       Den er vigtig: uden den ville boblen lade bundfaldet falde ned
       oppefra i stedet for at danne det, naar der ikke er frie ioner
       tilbage. Med den bliver det til en kaede - et kompleks gaar i
       stykker, saa ionen bliver fri, og saa kan faeldningen ses. */
    P.spaerretVej = function (maal, c, mindst) {
        var mig = this, bedst = null, bedstG = mindst - 0.0001;
        this.iSpil(maal, c).forEach(function (v) {
            if (mig.harKilde(v.rx, v.retning)) return;
            var g = mig.gevinst(v.rx, v.retning, maal, c);
            if (g === null || g <= bedstG) return;
            if (!mig.kanSkaffes(v, maal, c)) return;
            bedstG = g;
            bedst = v;
        });
        return bedst;
    };

    /* Det nytter kun at vente paa en spaerret vej, hvis det manglende
       faktisk er paa vej: enten staar det i maalet - saa kommer det af sig
       selv - eller ogsaa kan en anden reaktion danne det. Ellers stod
       boblen og ventede paa noget, der aldrig kom, og saa blev den tom. */
    P.kanSkaffes = function (v, maal, c) {
        var mig = this, mangler = this.mangler(v);
        return Object.keys(mangler).every(function (n) {
            if (maal[n]) return true;
            /* K8: titranten kommer udefra (hentUdefra) - i en titrering */
            if (erUdefra(mig, n) && titrering(mig, v.rx, v.retning)) return true;
            var et = {};
            et[n] = true;
            return !!mig.vejTil(et, maal, c);
        });
    };

    /* De stoffer, den spaerrede vej mangler - og dem, den allerede har.
       Begge dele skal fredes: det, der mangler, saa det ikke toner ud, saa
       snart det er skaffet, og det, den har, saa det stadig er der, naar
       resten kommer. */
    P.mangler = function (v) {
        var mig = this, ud = {};
        side(v.rx, v.retning).forEach(function (l) {
            if (mig.ledige(l[1]).length < l[0]) ud[l[1]] = true;
        });
        return ud;
    };

    P.kilden = function (v) {
        var ud = {};
        side(v.rx, v.retning).forEach(function (l) { ud[l[1]] = true; });
        return ud;
    };

    /* Er der en reaktion, der kan danne stoffet HER OG NU? Saa skal den
       have lov: et bundfald falder ikke ned oppefra, det bliver dannet.
       "Her og nu" er vigtigt - ellers ville en ion, der bliver haeldt i fra
       en flaske, ogsaa staa og vente paa en reaktion, der slet ikke har
       sine udgangsstoffer. Den vej, boblen netop nu venter paa (venter),
       taeller ogsaa med: den mangler noget, men det er paa vej. */
    P.kanDannesNu = function (navn, maal, c) {
        var mig = this;
        return this.veje(maal, c).some(function (v) {
            if (!side(v.rx, -v.retning).some(function (l) { return l[1] === navn; })) return false;
            if (mig.harKilde(v.rx, v.retning)) return true;
            /* Et bundfald venter ogsaa paa de ioner, der er paa vej ned */
            if (fastStof(navn) && side(v.rx, v.retning).every(function (l) {
                return mig.partikler.filter(function (p) { return p.navn === l[1] && !p.doer && !p.laast && !p.gitter; }).length >= l[0];
            })) return true;
            return !!(mig.venter && mig.venter.rx === v.rx && mig.venter.retning === v.retning);
        });
    };

    /* Og omvendt: de stoffer, en reaktion gerne VIL bruge. De maa ikke tone
       ud imens - saa ville boblen bruge dem op paa at rette et tal i stedet
       for at vise, hvad der sker med dem. Det er den samme pointe som
       ovenfor, bare den anden vej: et thiocyanat forsvinder ikke, det
       faelder. */
    P.brugesAf = function (maal, c) {
        var mig = this, ud = {};
        this.veje(maal, c).forEach(function (v) {
            var g = mig.gevinst(v.rx, v.retning, maal, c);
            if (g === null || g < 1) return;
            side(v.rx, v.retning).forEach(function (l) { ud[l[1]] = true; });
        });
        return ud;
    };

    /* En vej, der danner mindst ét af de manglende stoffer, og som kan gaas
       nu. Det er ét skridt frem - ikke en soegning, bare naeste led. */
    P.vejTil = function (navne, maal, c) {
        var mig = this, bedst = null, bedstG = -Infinity;
        this.iSpil(maal, c).forEach(function (v) {
            if (!mig.harKilde(v.rx, v.retning)) return;
            var giver = side(v.rx, -v.retning).some(function (l) { return navne[l[1]]; });
            if (!giver) return;
            var g = mig.gevinst(v.rx, v.retning, maal, c);
            if (g === null || g <= bedstG) return;
            bedstG = g;
            bedst = v;
        });
        return bedst;
    };

    /* K8: det, en spaerret vej mangler af titranten, kommer ind oppefra -
       draaben. Der kommer ikke flere, end vejen mangler, og en, der
       allerede er paa vej ned, taeller med. Svaret er, om noget er paa vej,
       saa afstemningen venter paa det og ikke tager en anden vej. */
    P.hentUdefra = function (v) {
        if (!this.udefra || !titrering(this, v.rx, v.retning)) return false;
        var mig = this, om = this.omraade(), paaVej = false;
        side(v.rx, v.retning).forEach(function (l) {
            if (!erUdefra(mig, l[1])) return;
            var n = l[1], falder = 0, fri = mig.ledige(n).length;
            mig.partikler.forEach(function (p) { if (p.navn === n && p.falder && !p.doer) falder++; });
            for (var j = fri + falder; j < l[0]; j++) {
                mig.ny(n, r(-mig.R * 0.3, mig.R * 0.3), om.y0 - 10, r(-10, 10), r(50, 80)).falder = true;
                falder++;
            }
            if (falder) paaVej = true;
        });
        return paaVej;
    };

    /* K8: skal stoffet staa stille, fordi en titrering er i gang (se
       TITRANTEN)? Kun med en reaktion med titranten, og kun mens der er
       noget at titrere, og der er titreret. Saa er der to tilfaelde:
       **Glasset er naaet laengere end boblen** (forskellen gaar samme vej
       som reaktionen): stoffet venter paa haendelsen, saa laenge
       forskellen er hoejst én haendelse - og kun, hvis boblen HAR det,
       haendelsen skal bruge. Ved slutningen af en titrering er der faerre
       end fem jern(II) tilbage i boblen, og saa retter tallene sig som
       altid. **Boblen er naaet laengere end glasset** (en haendelse tager
       fem ad gangen, og glasset kommer efter): stoffet venter paa, at
       glasset kommer efter, med det, boblens egne haendelser har flyttet
       den (forspringet), og altid med én (afrundingen). Titranten selv
       holdes ikke: den kommer ind, naar den skal bruges, og
       en draabe, der blev til overs, toner ud. */
    P.holdes = function (navn, maal, c) {
        if (!this.udefra || erUdefra(this, navn)) return false;
        var mig = this, afvig = (maal[navn] || 0) - (c[navn] || 0);
        if (!afvig) return false;
        return this.iSpil(maal, c).some(function (v) {
            var kilde = side(v.rx, v.retning), ud = side(v.rx, -v.retning);
            if (!titrering(mig, v.rx, v.retning)) return false;
            var noget = kilde.every(function (l) { return erUdefra(mig, l[1]) || (maal[l[1]] || 0) > 0; });
            var titreret = ud.some(function (l) { return (maal[l[1]] || 0) > 0; });
            if (!noget || !titreret) return false;
            var d = 0;
            kilde.forEach(function (l) { if (l[1] === navn) d -= l[0]; });
            ud.forEach(function (l) { if (l[1] === navn) d += l[0]; });
            if (!d) return false;
            var en = Math.ceil(Math.abs(d));
            if (afvig * d < 0) {                                        /* boblen er foran */
                /* ... med det, dens egne haendelser har flyttet den, og
                   altid én: loftet paa tyve kugler flytter et tal én op og
                   ned, naar draaben kommer og gaar, og saa regnede jern(II)
                   ned oppefra, lige efter at forspringet var brugt op */
                var fs = mig.forspring[navn];
                /* F113: er det tid til den naeste draabe, er et produkt,
                   boblen stadig har for mange af, fortyndingen og ikke
                   dens egen haendelse. Titrantens mL goer tallene i
                   maalet mindre (20 mL i 50 mL: jernet fra tyve kugler til
                   fjorten), mens boblens jern er det samme, saa jern(III)
                   blev staaende to foran - og saa kom haendelsen oven i,
                   og boblen var syv foran glasset. Nu toner det ud til
                   afrundingen (én) foerst, og draaben venter (titrerVej). */
                if (d > 0 && draabeTid(mig, v, maal, c)) return Math.abs(afvig) <= 1;
                /* F113: og én oven i forspringet og ikke kun, naar det er
                   brugt op. Afrundingen under loftet kan flytte maalet én
                   op og ned naar som helst, og forspringet foelger det kun
                   ned (opdaterForspring) - saa blev boblen staaende én
                   foran sit forspring, og jern(II) regnede ned oppefra,
                   naar der var afvejet meget staaluld. */
                return Math.abs(afvig) <= Math.min(en, (fs ? fs.n : 0) + 1);
            }
            var kan = kilde.every(function (l) {
                return erUdefra(mig, l[1]) || mig.ledige(l[1]).length >= Math.ceil(l[0]);
            });
            return kan && Math.abs(afvig) <= en;                       /* glasset er foran */
        });
    };

    /* K8: titreringens haendelse. Glasset har brugt mindst en halv
       haendelses udgangsstoffer mere end boblen (fem jern(II) pr.
       permanganat: tre), og boblen har dem: saa er det tid til en draabe.
       Det spoerges om udgangsstofferne og ikke om gevinsten: fortyndingen
       goer hvert tal lidt mindre, mens der titreres, og produkterne kommer
       derfor bagefter, uden at det er titreringens skyld. */
    P.titrerVej = function (maal, c) {
        var mig = this, bedst = null, bedstG = -Infinity;
        this.iSpil(maal, c).forEach(function (v) {
            var ud = side(v.rx, -v.retning);
            if (!titrering(mig, v.rx, v.retning)) return;
            if (!ud.some(function (l) { return (maal[l[1]] || 0) > 0; })) return;
            if (!draabeTid(mig, v, maal, c)) return;
            /* F113: et produkt, der stadig er mere end én foran glasset,
               toner ud foerst (holdes) - ellers laegger haendelsen sine
               fem oven i */
            if (ud.some(function (l) { return !erUdefra(mig, l[1]) && (c[l[1]] || 0) - (maal[l[1]] || 0) > 1; })) return;
            var g = mig.gevinst(v.rx, v.retning, maal, c);
            if (g === null || g <= bedstG) return;
            bedstG = g;
            bedst = v;
        });
        return bedst;
    };

    /* Forspringet: det, boblens egne haendelser med titranten har flyttet
       den foran glasset, pr. stof og med retningen (fortegn: +1 bliver
       flere, -1 faerre). Boblen maa vaere foran med hoejst saa meget. Naar
       stofmaengderne i boblen skifter af en anden grund - tilskuerionerne
       forsvinder, saa de andre faar deres plads under loftet - er der
       intet forspring, og saa retter tallene sig som altid. */
    P.noterForspring = function (rx, retning) {
        var mig = this, kilde = side(rx, retning), ud = side(rx, -retning);
        if (!this.udefra || !titrering(this, rx, retning)) return;
        function laeg(l, fortegn) {
            if (erUdefra(mig, l[1])) return;
            var f = mig.forspring[l[1]];
            if (!f || f.fortegn !== fortegn) f = mig.forspring[l[1]] = { n: 0, fortegn: fortegn };
            f.n += Math.ceil(l[0]);
        }
        kilde.forEach(function (l) { laeg(l, -1); });
        ud.forEach(function (l) { laeg(l, 1); });
    };

    /* Forspringet skrumper, efterhaanden som glasset kommer efter */
    P.opdaterForspring = function (maal, c) {
        var fs = this.forspring;
        Object.keys(fs).forEach(function (n) {
            var foran = ((c[n] || 0) - (maal[n] || 0)) * fs[n].fortegn;
            fs[n].n = Math.min(fs[n].n, Math.max(0, foran));
            if (!fs[n].n) delete fs[n];
        });
    };

    /* Ligevaegtens eget skub: en tilfaeldig af de veje, en ligevaegt kan gaa
       lige nu. Den RETTER ikke noget - den flytter tvaertimod ét tal væk fra
       maalet, og det er meningen. Afstemningen retter det bagefter med en
       reaktion den anden vej, og saa er bind og split kommet lige ofte. */
    P.aandedrag = function (maal, c) {
        var mig = this, veje = [];
        this.iSpil(maal, c).forEach(function (v) {
            if (!begge(v.rx) || !mig.harKilde(v.rx, v.retning)) return;
            /* Kun veje, hvor baade det, der bruges, og det, der dannes, er
               noget, boblen viser - ellers ville en usynlig partikel opstaa */
            var ok = side(v.rx, v.retning).concat(side(v.rx, -v.retning)).every(function (l) {
                return !!Stof.STOFFER[l[1]] && vises(l[1], maal, c);
            });
            if (ok) veje.push(v);
        });
        return veje.length ? veje[Math.floor(Math.random() * veje.length)] : null;
    };

    /* Et fast punkt at moedes ved (K6). To ting, der hver for sig er
       rigtig kemi, og som den gamle sc2.6 viste:
       **En enhed i en krystal svoemmer ikke ud for at moede det, den
       reagerer med.** Det er brommet, der rammer kobberoverfladen, og
       ammoniakken, der kommer hen til bundfaldet. Er en af de indgaaende
       partikler en enhed i krystallen, er den ANKERET: den bliver, hvor
       den er, de andre kommer til den, og den tages fra krystallens
       overflade (den yderste plads), saa resten af krystallen staar stille.
       **Ligander saetter sig én ad gangen.** Har reaktionen `trinvis` i
       stoftabellen, er midterpartiklen (den slags, der kun er én af)
       ankeret, og liganderne kommer én efter én og saetter sig paa hver sin
       plads, dér hvor produktets model har dem (`pladser`).
       Kun en haendelse med flere partikler kan have et anker: én partikel,
       der gaar i stykker eller oploeses, ryster som foer. Og uden krystal
       og uden trinvis er alt, som det altid har vaeret: alle traekkes mod
       midten. */
    function trinvis(rx, retning) { return !!rx.trinvis && retning > 0; }
    function ankerRang(rx, retning, l, fri) {
        if (fri.length && fri[0].gitter) return 2;
        return trinvis(rx, retning) && l[0] === 1 ? 1 : 0;
    }

    /* De partikler, haendelsen tager: én tilfaeldig at begynde ved, og
       resten de naermeste, saa moedet bliver kort og tydeligt. Har
       haendelsen et anker (K6), er det den foerste, og resten er dem,
       der er naermest den. */
    P.samlInd = function (rx, retning) {
        var kilde = side(rx, retning), ind = [], mx = 0, my = 0, i, j, mig = this;
        var ialt = 0, anker = false;
        for (i = 0; i < kilde.length; i++) ialt += kilde[i][0];
        if (ialt > 1) {
            var rang = kilde.map(function (l) { return ankerRang(rx, retning, l, mig.ledige(l[1])); });
            var top = Math.max.apply(null, rang);
            if (top > 0) {
                anker = true;
                /* Ankerets slags foerst; resten i tabellens egen raekkefoelge */
                var foerst = rang.indexOf(top);
                kilde = [kilde[foerst]].concat(kilde.filter(function (l, n) { return n !== foerst; }));
            }
        }
        for (i = 0; i < kilde.length; i++) {
            var fri = this.ledige(kilde[i][1]).filter(function (p) { return ind.indexOf(p) < 0; });
            if (fri.length < kilde[i][0]) return null;
            for (j = 0; j < kilde[i][0]; j++) {
                var valgt;
                if (!ind.length && fri[0].gitter) {
                    /* Fra krystallens overflade: den yderste plads */
                    valgt = fri.reduce(function (a, b) { return (b.kIndeks || 0) > (a.kIndeks || 0) ? b : a; });
                } else if (!ind.length) valgt = fri[Math.floor(Math.random() * fri.length)];
                else {
                    var cx = anker ? ind[0].x : mx / ind.length, cy = anker ? ind[0].y : my / ind.length, bedst = null, afst = Infinity;
                    fri.forEach(function (p) {
                        if (ind.indexOf(p) >= 0) return;
                        var d = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy);
                        if (d < afst) { afst = d; bedst = p; }
                    });
                    valgt = bedst;
                }
                if (!valgt) return null;
                ind.push(valgt);
                mx += valgt.x;
                my += valgt.y;
            }
        }
        /* K6: ankeret er den foerste, og det siges paa listen */
        if (anker) ind.anker = true;
        return ind;
    };

    /* Dér, hvor den naeste enhed af bundfaldet skal ligge: ionerne moedes
       lige over pladsen, saa enheden kun skal glide det sidste stykke */
    P.faeldSted = function (ud) {
        var u = ud.filter(function (x) { return gitterAf(x.navn, this.k); }, this)[0];
        if (!u) return null;
        var salte = this.krystalStoffer(), n = this.antal(u.navn);
        this.haendelser.forEach(function (h) { h.ud.forEach(function (x) { if (h.sted && x.navn === u.navn) n += x.n; }); });
        if (salte.indexOf(u.navn) < 0) salte.push(u.navn);
        var g = gitterAf(u.navn, this.k);
        var m = this.krystalMaal({ gitter: g, kIndeks: n, kBand: salte.indexOf(u.navn), kBands: salte.length });
        var y = m.y - g.trin, d = Math.sqrt(m.x * m.x + y * y) || 1, maks = this.R - 16 * this.k;
        return d > maks ? { x: m.x / d * maks, y: y / d * maks } : { x: m.x, y: y };
    };

    P.start = function (v, maal, c) {
        var ind = this.samlInd(v.rx, v.retning);
        if (!ind) return false;
        var maalSide = side(v.rx, -v.retning), ud = [];
        maalSide.forEach(function (l) {
            if (!Stof.STOFFER[l[1]]) return;
            if (!vises(l[1], maal, c)) return;          /* usynligt produkt tegnes ikke */
            ud.push({ navn: l[1], n: l[0] });
        });
        ind.forEach(function (p) { p.laast = true; });
        var h = { rx: v.rx, retning: v.retning, form: v.form, ind: ind, ud: ud, t: 0, u: 0 };
        if (v.form === "faeld" && !this.gas) h.sted = this.faeldSted(ud);
        /* M10: er der ét atom, der skifter plads, saa foelger oejet dét og
           ikke kuglerne. Svaret laeses af stoftabellens atomtal. */
        h.flyt = this.overfoersel(h);
        /* K6: et anker at moedes ved - en enhed i krystallen eller
           midterpartiklen i en trinvis reaktion. Trinvis faar liganderne
           hver sin plads: produktets model har dem (pladser), og ellers
           ligger de jaevnt rundt om ankeret. a0 er produktets drejning, saa
           det overtager dér, hvor liganderne sad. */
        if (ind.anker) {
            h.anker = ind[0];
            if (trinvis(v.rx, v.retning)) {
                var mig = this, sentrum = null;
                ud.forEach(function (u) {
                    var mo = modelAf(u.navn, mig.k);
                    if (!sentrum && u.n === 1 && mo && Object.keys(mo.pladser).length >= ind.length - 1) sentrum = { navn: u.navn, model: mo };
                });
                h.trinvis = { nr: 0, fra: 0, a0: r(0, 6.283), navn: sentrum ? sentrum.navn : null, model: sentrum ? sentrum.model : null };
            }
        }
        this.haendelser.push(h);
        this.taeller[v.form] = (this.taeller[v.form] || 0) + 1;
        /* K8: en haendelse med titranten flytter boblen foran glasset - saa
           meget, og ikke mere, maa den vaere foran (holdes). Fra starten,
           for optaellingen (telle) taeller den igangvaerende med. */
        this.noterForspring(v.rx, v.retning);
        return true;
    };

    P.opdaterHaendelser = function (dt) {
        for (var i = this.haendelser.length - 1; i >= 0; i--) {
            var h = this.haendelser[i];
            h.t += dt;
            var mx = 0, my = 0, j, p;
            for (j = 0; j < h.ind.length; j++) { mx += h.ind[j].x; my += h.ind[j].y; }
            mx /= h.ind.length;
            my /= h.ind.length;

            var klar;
            if (h.anker) {
                /* K6: ankeret staar stille, og de andre kommer til det */
                klar = this.moedAnker(h, dt);
                mx = h.anker.x;
                my = h.anker.y;
            } else if (h.ind.length === 1) {
                /* Én partikel, der skal dele sig: den staar stille et oejeblik */
                klar = h.t > SPLIT_TID;
            } else {
                /* Flere, der skal moedes: alle traekkes mod midten */
                var fjernest = 0;
                /* K7: i en gas moedes de med gassens egen fart */
                var moede = this.gas ? GAS_MOEDE_FART * GAS_MOEDE * this.gas.fart : MOEDE_FART * Math.min(1, h.t / 0.6);
                /* Et bundfald dannes dér, hvor det skal ligge i krystallen,
                   og ikke midt i vaesken */
                if (h.sted) { mx = h.sted.x; my = h.sted.y; }
                for (j = 0; j < h.ind.length; j++) {
                    p = h.ind[j];
                    var dx = mx - p.x, dy = my - p.y;
                    var d = Math.sqrt(dx * dx + dy * dy) || 0.01;
                    var skridt = Math.min(moede * dt, d);
                    p.x += dx / d * skridt;
                    p.y += dy / d * skridt;
                    p.vx = 0;
                    p.vy = 0;
                    fjernest = Math.max(fjernest, d - p.rad);
                }
                klar = fjernest < 2 || h.t > MOEDE_MAKS;
                /* Hvor langt moedet er naaet, 0-1: det er den, atomets
                   rejse foelger, saa det lander praecis, naar de moedes */
                if (h.d0 === undefined) h.d0 = Math.max(fjernest, 1);
                h.u = NK.klamp(1 - fjernest / h.d0, 0, 1);
            }
            if (!klar) continue;

            /* Produkterne springer ud fra midten, fordelt hele vejen rundt,
               saa de ikke ligger oven i hinanden i det oejeblik, de bliver
               til. Afstanden er den stoerste af de kugler, der gik ind. */
            var spred = 0;
            for (j = 0; j < h.ind.length; j++) spred = Math.max(spred, h.ind[j].rad);
            for (j = 0; j < h.ind.length; j++) this.fjern(h.ind[j]);
            var antal = 0;
            h.ud.forEach(function (u) { antal += u.n; });
            var nr = 0, v0 = Math.random() * 6.283;
            /* Fra krystallen er der kun plads opad */
            var fraKrystal = h.ind.length === 1 && !!h.ind[0].gitter && !h.anker;
            var mig = this, sentrum = h.trinvis && h.trinvis.navn;
            h.ud.forEach(function (u) {
                for (var m = 0; m < u.n; m++) {
                    /* K6: det trinvise produkt staar dér, hvor ankeret stod,
                       drejet som liganderne sad - de sidder, hvor de sad */
                    if (sentrum && u.navn === sentrum && m === 0) {
                        var c0 = mig.ny(u.navn, mx, my, 0, 0);
                        c0.alfa = 1;
                        if (c0.model) { c0.a = h.trinvis.a0; c0.va = r(-0.3, 0.3); }
                        continue;
                    }
                    var vink = fraKrystal ? -1.571 + ((nr + 0.5) / antal - 0.5) * (v0 > 3.14 ? 2.6 : -2.6) : antal > 1 ? v0 + (nr / antal) * 6.283 : v0;
                    var af = antal > 1 ? spred : 0;
                    var udFart = mig.gas ? 55 : UD_FART;
                    var ny = mig.ny(u.navn, mx + Math.cos(vink) * af, my + Math.sin(vink) * af,
                                    Math.cos(vink) * udFart, Math.sin(vink) * udFart);
                    /* I en vaeske toner den frem i stedet for at staa der med ét */
                    ny.alfa = mig.gas ? 1 : 0.35;
                    nr++;
                }
            });
            this.blink.push({ x: mx, y: my, liv: 1, farve: GLIMT[h.form] || GLIMT.omdan });
            this.haendelser.splice(i, 1);
        }
    };

    /* Pladsen, ligand nr. j (0-baseret) saetter sig paa: produktets egen
       plads, drejet med a0, og mindst saa langt ude, at den ikke ligger
       oven i ankeret. vink er den drejning, liganden skal have for at
       sidde, som den sidder i produktet. */
    P.ligandMaal = function (h, j) {
        var a = h.anker, t = h.trinvis, p = h.ind[j + 1], n = h.ind.length - 1;
        var pl = t.model && t.model.pladser[String(j + 1)];
        var vink = pl ? t.a0 + Math.atan2(pl.y, pl.x) : t.a0 + j / n * 6.283;
        var d = pl ? Math.sqrt(pl.x * pl.x + pl.y * pl.y) : 0;
        d = Math.max(d, a.rad + (p ? p.rad * 0.35 : 0) + 2);
        return { x: a.x + Math.cos(vink) * d, y: a.y + Math.sin(vink) * d, vink: vink };
    };

    /* Moedet ved et anker (K6). Uden trinvis kommer alle de andre paa én
       gang, til de roerer ankeret - brommet paa kobberoverfladen. Med
       trinvis kommer liganderne én ad gangen: den, der er paa vej, drejer
       sig, saa den sidder, som den skal; de, der sidder, bliver siddende;
       og de, der venter paa deres tur, svoemmer frit (venter), saa de
       ikke staar stivnede midt i boblen. Svaret er, om moedet er faerdigt. */
    P.moedAnker = function (h, dt) {
        var a = h.anker, t = h.trinvis, j, p, dx, dy, d, sk;
        var fart = MOEDE_FART * 1.4 * dt;
        if (t) {
            var n = h.ind.length - 1;
            /* En fri ion som anker glider ind fra kanten, saa produktet
               kan vaere i boblen, naar det overtager */
            if (!a.gitter) {
                var ad = Math.sqrt(a.x * a.x + a.y * a.y) || 0.01;
                var plads = this.R - (t.model ? t.model.rad : a.rad * 2) - 4;
                if (ad > plads) { var ind0 = Math.min(fart * 0.5, ad - plads); a.x -= a.x / ad * ind0; a.y -= a.y / ad * ind0; }
            }
            for (j = 0; j < n; j++) {
                p = h.ind[j + 1];
                var m = this.ligandMaal(h, j);
                if (j < t.nr) {
                    p.venter = false;
                    p.x = m.x; p.y = m.y; p.vx = 0; p.vy = 0;
                    if (p.model) { p.a = m.vink; p.va = 0; }
                    continue;
                }
                if (j > t.nr) { p.venter = true; continue; }
                p.venter = false;
                dx = m.x - p.x; dy = m.y - p.y;
                d = Math.sqrt(dx * dx + dy * dy) || 0.01;
                /* Har den ikke naaet det paa MOEDE_MAKS, skynder den sig -
                   den springer aldrig paa plads */
                sk = Math.min(fart * (h.t - t.fra > MOEDE_MAKS ? 3 : 1), d);
                p.x += dx / d * sk; p.y += dy / d * sk; p.vx = 0; p.vy = 0;
                if (p.model) {
                    /* Den korteste vej rundt til den drejning, den skal sidde med */
                    var dv = Math.atan2(Math.sin(m.vink - p.a), Math.cos(m.vink - p.a));
                    p.a += dv * Math.min(1, 7 * dt);
                    p.va = 0;
                }
                if (d - sk < 1.5) { p.x = m.x; p.y = m.y; t.nr++; t.fra = h.t; }
            }
            h.u = NK.klamp(t.nr / Math.max(n, 1), 0, 1);
            return t.nr >= n;
        }
        var fjernest = 0;
        for (j = 1; j < h.ind.length; j++) {
            p = h.ind[j];
            dx = a.x - p.x; dy = a.y - p.y;
            d = Math.sqrt(dx * dx + dy * dy) || 0.01;
            var laengde = Math.max(0, d - (a.rad + p.rad * 0.6));
            sk = Math.min(fart, laengde);
            p.x += dx / d * sk; p.y += dy / d * sk; p.vx = 0; p.vy = 0;
            fjernest = Math.max(fjernest, laengde - sk);
        }
        if (h.d0 === undefined) h.d0 = Math.max(fjernest, 1);
        h.u = NK.klamp(1 - fjernest / h.d0, 0, 1);
        return fjernest < 1.5 || h.t > MOEDE_MAKS * 1.5;
    };

    P.fjern = function (p) {
        var i = this.partikler.indexOf(p);
        if (i >= 0) this.partikler.splice(i, 1);
    };

    /* ----- Afstemningen mod maalet -------------------------------------
       Foerst en reaktion, hvis der findes en, der bringer tallene taettere
       paa. Saa en partikel, der falder ned eller toner ud. Og staar alt i
       maal, faar en ligevaegt lov at aande. */
    P.afstem = function (dt, maal) {
        var c = this.telle(), i, p, om = this.omraade();
        if (this.udefra) this.opdaterForspring(maal, c);
        this.spawnUr -= dt;
        this.evUr -= dt;
        this.spontanUr -= dt;
        if (this.venter) {
            this.venter.ur -= dt;
            if (this.venter.ur <= 0) this.venter = null;
        }

        if (this.haendelser.length < (this.gas ? GAS_HAENDELSER : MAKS_HAENDELSER) && this.evUr <= 0) {
            /* K8: titreringen foerst - en draabe, naar glasset har brugt en
               halv haendelse mere end boblen (titrerVej) */
            var tv = this.udefra ? this.titrerVej(maal, c) : null;
            if (tv) {
                if (this.harKilde(tv.rx, tv.retning) && this.start(tv, maal, c)) {
                    this.evUr = EV_UR;
                    if (this.venter && this.venter.rx === tv.rx) this.venter = null;
                    return;
                }
                this.venter = { rx: tv.rx, retning: tv.retning, navne: this.kilden(tv), ur: VENTE_UR };
                if (this.hentUdefra(tv)) { this.evUr = EV_UR; return; }
            }
            var v = this.bedsteVej(maal, c, 1);
            if (v && this.start(v, maal, c)) {
                this.evUr = this.gas ? GAS_EV_UR : EV_UR;
                if (this.venter && this.venter.rx === v.rx && this.venter.retning === v.retning) this.venter = null;
                return;
            }
            /* Ingen vej lige nu. Er der en, der ville hjaelpe, men mangler et
               udgangsstof, saa tag det skridt, der skaffer det. */
            var sp = this.spaerretVej(maal, c, 1);
            if (sp) {
                /* Hele kildesiden fredes, mens der ventes: det, der mangler,
                   saa det ikke toner ud, saa snart det er skaffet, og det,
                   vejen allerede har, saa det stadig er der, naar resten
                   kommer. Uret loeber ud af sig selv, saa boblen aldrig kan
                   staa og vente paa noget, der ikke kommer. */
                this.venter = { rx: sp.rx, retning: sp.retning, navne: this.kilden(sp), ur: VENTE_UR };
                /* K8: mangler den titranten, kommer den ind oppefra */
                if (this.hentUdefra(sp)) { this.evUr = EV_UR; return; }
                var hjaelp = this.vejTil(this.mangler(sp), maal, c);
                if (hjaelp && this.start(hjaelp, maal, c)) { this.evUr = this.gas ? GAS_EV_UR : EV_UR; return; }
            }
        }

        /* Taalmodigheden: hvor laenge et stof har staaet og vaeret for faa
           eller for mange. Er der en reaktion, der kan danne eller bruge
           det, faar den lov foerst - og foerst naar taalmodigheden slipper
           op, falder en partikel ned oppefra eller toner ud. Saadan kan
           boblen ikke staa og vente i det uendelige paa noget, der aldrig
           kommer, og den snyder ikke ved at lade et bundfald falde ned. */
        var navne = {}, n;
        Object.keys(maal).forEach(function (x) { navne[x] = true; });
        this.partikler.forEach(function (q) { navne[q.navn] = true; });
        navne = Object.keys(navne);
        for (i = 0; i < navne.length; i++) {
            n = navne[i];
            if ((c[n] || 0) !== (maal[n] || 0)) this.taal[n] = (this.taal[n] || 0) + dt;
            else this.taal[n] = 0;
        }

        /* Uden en reaktion: én partikel ad gangen, som foer */
        if (this.spawnUr <= 0) {
            var gjort = false;
            for (i = 0; i < navne.length && !gjort; i++) {
                n = navne[i];
                if ((c[n] || 0) < (maal[n] || 0)) {
                    if (this.taal[n] < TAAL_UR && this.kanDannesNu(n, maal, c)) continue;
                    /* K8: under en titrering kommer det kun ved en haendelse */
                    if (this.holdes(n, maal, c)) continue;
                    if (fastStof(n)) {
                        /* Et bundfald regner ikke ned oppefra. Naaede boblen
                           ikke at danne det hele, toner resten frem nede i
                           bunden, hvor det i forvejen ligger. */
                        this.ny(n, r(-this.R * 0.5, this.R * 0.5), r(om.y0 + om.h * 0.675, om.y0 + om.h * 0.8), 0, 0);
                    } else if (this.gas) {
                        /* K7: en gas kommer ind nedefra, gennem aabningen -
                           og ikke, mens den varme gas stroemmer ud */
                        if (!this.gasInd(n)) continue;
                    } else {
                        /* K9: sidder der én i stykket, kommer den derfra */
                        var fra = this.stykke ? this.stykkeKilde(n) : null;
                        if (fra) {
                            var q = this.ny(n, fra.x, fra.y, r(-8, 8), r(-26, -14));
                            q.alfa = 1;
                            q.vokser = fra.skala;
                            if (fra.a !== undefined && q.model) q.a = fra.a;
                        } else this.ny(n, this.ledigX(om.y0 - 10), om.y0 - 10, r(-6, 6), r(26, 38)).falder = true;
                    }
                    this.spawnUr = this.gas ? GAS_UR : SPAWN_UR;
                    gjort = true;
                }
            }
            if (!gjort) {
                var bruges = this.brugesAf(maal, c);
                for (i = this.partikler.length - 1; i >= 0; i--) {
                    p = this.partikler[i];
                    if (p.doer || p.laast) continue;
                    if (this.venter && this.venter.navne[p.navn]) continue;
                    if (bruges[p.navn] && this.taal[p.navn] < TAAL_UR) continue;
                    if ((c[p.navn] || 0) > (maal[p.navn] || 0) && this.holdes(p.navn, maal, c)) continue;
                    if ((c[p.navn] || 0) > (maal[p.navn] || 0)) { p.doer = true; this.spawnUr = this.gas ? GAS_UR : SPAWN_UR; break; }
                }
            }
        }

        /* Dynamisk ligevaegt: alt staar i maal, men ligevaegten staar ikke
           stille. Et skub den ene vej giver én for meget, og saa retter
           afstemningen ovenfor det med en reaktion den anden vej. */
        if (this.spontanUr <= 0 && !this.haendelser.length && iMaal(maal, c)) {
            this.spontanUr = LIGEVAEGT_UR * r(0.7, 1.3);
            var lige = this.aandedrag(maal, c);
            if (lige) this.start(lige, maal, c);
        }
    };

    /* Det sted foroven, hvor der er laengst til de andre */
    P.ledigX = function (y) {
        var bedst = 0, afst = -1, mig = this;
        for (var i = 0; i < 6; i++) {
            var x = r(-this.R * 0.6, this.R * 0.6), d = mig.partikler.reduce(function (a, p) {
                return p.gitter ? a : Math.min(a, (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y));
            }, Infinity);
            if (d > afst) { afst = d; bedst = x; }
        }
        return bedst;
    };

    /* Enhedernes plads i krystallen: den aeldste staar foerst. Doer én,
       rykker de andre sammen - det er den samme krystal, bare mindre. */
    P.nummererKrystal = function () {
        var tal = {}, navne = [], i, p, runde;
        /* Rækkefølgen af salte afgør, hvilken del af bunden hver krystal
           får. Den følger første forekomst, så den ikke hopper. */
        for (i = 0; i < this.partikler.length; i++) {
            p = this.partikler[i];
            if (p.gitter && navne.indexOf(p.navn) < 0) navne.push(p.navn);
        }
        /* Levende først, døende til sidst: så er det altid de yderste
           pladser, der forsvinder, og resten af krystallen står stille */
        for (runde = 0; runde < 2; runde++) {
            for (i = 0; i < this.partikler.length; i++) {
                p = this.partikler[i];
                if (!p.gitter || (runde === 0) === !!p.doer) continue;
                p.kIndeks = tal[p.navn] || 0;
                tal[p.navn] = p.kIndeks + 1;
                p.kBand = navne.indexOf(p.navn);
                p.kBands = navne.length;
            }
        }
    };

    /* En fri partikel driver i en bloed bue, der er dens egen (p.fase), og
       vender stille om, foer den naar vaeggen. Farten aendrer sig aldrig
       brat, saa oejet kan foelge den. */
    P.driv = function (p, dt, ryst) {
        var om = this.omraade(), fart = (DRIV_FART + DRIV_RYST * ryst) * this.k, t = this.krystalUr;
        var v = p.fase + (Math.sin(p.fase * 7) > 0 ? 0.22 : -0.22) * t + 0.9 * Math.sin(0.37 * t + p.fase * 3);
        var bund = Math.min(om.y1, this.friBund === undefined || this.friBund === null ? this.R : this.friBund);
        var hx = this.R - p.rad - 2, hy = Math.max(1, (bund - om.y0) / 2 - p.rad - 2);
        var ux = p.x / hx, uy = (p.y - (om.y0 + bund) / 2) / hy, u = Math.sqrt(ux * ux + uy * uy);
        var ind = 1.5 * NK.klamp((u - 0.55) / 0.45, 0, 1) / Math.max(u, 0.01);
        p.vx = NK.mod(p.vx, fart * (Math.cos(v) - ux * ind), 1.4, dt);
        p.vy = NK.mod(p.vy, fart * (Math.sin(v) - uy * ind), 1.4, dt);
    };

    /* maal: { stof: antal }. s: { ryst } */
    P.opdater = function (dt, maal, s) {
        var R = this.R, i, p, om = this.omraade();
        this.s = s || this.s;
        if (this.fast) return;
        maal = maal || {};
        var ryst = this.s.ryst || 0;
        if (this.foerste) { this.foerste = false; this.fyldOp(maal); }

        this.afstem(dt, maal);
        this.opdaterStykke(dt);
        this.krystalUr += dt;
        this.nummererKrystal();
        /* K6: legenden er gulvet - regnet én gang pr. ramme */
        this.gulvY = this.legendeGulv();

        for (i = this.partikler.length - 1; i >= 0; i--) {
            p = this.partikler[i];
            p.alfa = NK.mod(p.alfa, p.doer ? 0 : 1, 4, dt);
            if (p.doer && p.alfa < 0.03) { this.partikler.splice(i, 1); continue; }
            /* K9: den, der lige er gaaet ud af stykket, vokser til sin stoerrelse */
            if (p.vokser) { p.vokser = NK.mod(p.vokser, 1, 2.5, dt); if (p.vokser > 0.995) p.vokser = 0; }
            /* M10: et molekyle drejer langsomt - ogsaa mens det er paa vej
               ind i en haendelse, saa bindingspladsen foelger med */
            if (p.model) p.a += p.va * dt;
            /* K9: og et fast molekyle holder op med at dreje, naar det ligger */
            if (p.model && p.fast) p.va *= Math.exp(-1.5 * dt);
            /* En laast partikel er paa vej ind i en haendelse og flyttes af
               den, ikke af sin egen fart - medmindre den venter paa sin
               tur i en trinvis haendelse (K6): saa svoemmer den frit */
            if (p.laast && !p.venter) continue;
            /* K7: i en gas flyver molekylerne lige ud (gasSkridt) */
            if (this.gas && !p.gitter) { this.gasSkridt(p, dt); continue; }
            if (p.falder) {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                if (p.y > om.y0 + om.h * 0.225) p.falder = false;
                continue;
            }
            /* En enhed i krystallen glider roligt hen paa sin plads og
               ligger dér helt stille. Den sitrer kun, naar der rystes. */
            if (p.gitter && !p.doer) {
                var km = this.krystalMaal(p);
                var sk = 1.4 * ryst * this.k;
                var kx = NK.mod(p.x, km.x + Math.sin(this.krystalUr * 2.2 + p.fase) * sk, KRYSTAL_RO, dt) - p.x;
                var ky = NK.mod(p.y, km.y + Math.cos(this.krystalUr * 1.8 + p.fase * 1.7) * sk, KRYSTAL_RO, dt) - p.y;
                var kd = Math.min(1, MOEDE_FART * dt / (Math.sqrt(kx * kx + ky * ky) || 1));
                p.x += kx * kd;
                p.y += ky * kd;
                continue;
            }
            if (p.fast) {
                p.vy = Math.min(p.vy + 90 * dt, 45);
                p.vx *= Math.exp(-3 * dt);
                if (ryst > 0.3) { p.vx += r(-200, 200) * ryst * dt; p.vy -= r(0, 300) * ryst * dt; }
            } else this.driv(p, dt, ryst);
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            /* Inden for cirklen */
            var d = Math.sqrt(p.x * p.x + p.y * p.y), maks = R - p.rad - 2;
            if (d > maks) {
                var nx = p.x / d, ny = p.y / d;
                p.x = nx * maks; p.y = ny * maks;
                var dot = p.vx * nx + p.vy * ny;
                if (dot > 0) { p.vx -= dot * nx; p.vy -= dot * ny; }
                /* K9: et fast molekyle (det toerre fedt) glider ned ad
                   vaeggen og laegger sig i bunden; en fast kugle bliver,
                   hvor den rammer, som foer */
                if (p.fast && p.model) { p.vx *= 0.5; p.vy *= 0.5; }
                else if (p.fast) { p.vx *= 0.3; p.vy = Math.min(p.vy, 0); }
            }
            /* Og inden for sin egen fase (M10) */
            if (this.baand) {
                var foer = p.y;
                this.iBaand(p);
                if (p.y !== foer) p.vy = 0;
            }
            /* K9: oven paa filtrerpapiret, eller gennem en pore */
            if (this.papir && !p.fast) this.overPapir(p, dt);
        }

        /* Partiklerne skubber hinanden lidt fra sig. Dem, der er paa vej ind
           i en haendelse, skubber ikke - ellers kunne de aldrig moedes.
           Krystallen er ikke med: den holder de frie ioner ude med hele
           sin flade (holdFriUdenFor) og ikke med en kugle pr. enhed.
           I en gas stoeder de sammen i stedet (K7, gasStoed). */
        if (this.gas) this.gasStoed();
        else for (i = 0; i < this.partikler.length; i++) {
            var a = this.partikler[i];
            if ((a.laast && !a.venter) || a.falder || a.gitter) continue;
            for (var j = i + 1; j < this.partikler.length; j++) {
                var b = this.partikler[j];
                if ((b.laast && !b.venter) || b.falder || b.gitter) continue;
                var dx = b.x - a.x, dy = b.y - a.y, dd = Math.sqrt(dx * dx + dy * dy) || 0.01;
                var min = a.rad + b.rad + 1, bloed = !(a.fast || b.fast), naer = min + 26 * this.k - dd;
                /* Lidt afstand, foer de roerer hinanden: saa fordeler de sig
                   jaevnt og klumper ikke sammen */
                if (bloed && naer > 0) {
                    var sv = 26 * Math.min(1, naer / (26 * this.k)) * dt / dd;
                    a.vx -= dx * sv; a.vy -= dy * sv; b.vx += dx * sv; b.vy += dy * sv;
                }
                if (dd < min) {
                    /* To frie partikler glider fra hinanden. Faste, der
                       ligger i en bunke, holder afstanden med det samme */
                    var k = bloed ? Math.min((min - dd) * 0.5 * (1 - Math.exp(-5 * dt)), VIGE_FART * 0.5 * dt) : (min - dd) * 0.5;
                    a.x -= dx / dd * k; a.y -= dy / dd * k;
                    b.x += dx / dd * k; b.y += dy / dd * k;
                    /* K9: to faste molekyler, der ligger paa hinanden,
                       skubber ikke fart ind i hinanden - ellers voksede
                       tyngden i det, der laa oeverst, og bunken blev ved
                       med at vaelte */
                    var enx = dx / dd, eny = dy / dd, ua, ub;
                    if (a.fast && a.model) {
                        if ((ua = a.vx * enx + a.vy * eny) > 0) { a.vx -= ua * enx; a.vy -= ua * eny; }
                        a.vx *= 0.6; a.vy *= 0.6;
                    }
                    if (b.fast && b.model) {
                        if ((ub = b.vx * enx + b.vy * eny) < 0) { b.vx -= ub * enx; b.vy -= ub * eny; }
                        b.vx *= 0.6; b.vy *= 0.6;
                    }
                }
            }
        }

        this.holdFriUdenFor(dt);
        this.holdFriAfStykke();
        this.opdaterHaendelser(dt);
        if (this.opstigende.length) this.opdaterOpstigende(dt);

        for (i = this.blink.length - 1; i >= 0; i--) {
            this.blink[i].liv -= dt * (this.gas ? 2.2 : 1.4);
            if (this.blink[i].liv <= 0) this.blink.splice(i, 1);
        }
    };

    P.tegnKant = function (ctx, alfa) {
        var R = this.R;
        ctx.globalAlpha = alfa;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.stroke();
        /* F72: glansbuen i det oeverste venstre hjoerne er fjernet; den saa
           ud som en streg, der ikke hoerte til noget */
    };

    /* Kassen om hele krystallen af ét stof: alle pladser, de levende
       enheder ejer. Både skæret bagved og formlen ovenover bruger den. */
    P.krystalKasse = function (navn) {
        var kasse = null, i, j, p, g, L, i0, s;
        for (i = 0; i < this.partikler.length; i++) {
            p = this.partikler[i];
            g = p.gitter;
            if (!g || p.navn !== navn || p.alfa < 0.35 || p.falder) continue;
            L = g.celle.length;
            i0 = (p.kIndeks || 0) * L;
            for (j = 0; j < L; j++) {
                s = this.gitterPlads(g, i0 + j, p.kBand, p.kBands);
                if (!kasse) kasse = { x0: s.x, x1: s.x, y0: s.y, y1: s.y, rad: g.rad, tekst: g.tekst, farve: g.farve, alfa: p.alfa };
                else {
                    kasse.x0 = Math.min(kasse.x0, s.x);
                    kasse.x1 = Math.max(kasse.x1, s.x);
                    kasse.y0 = Math.min(kasse.y0, s.y);
                    kasse.y1 = Math.max(kasse.y1, s.y);
                    kasse.alfa = Math.max(kasse.alfa, p.alfa);
                }
            }
        }
        return kasse;
    };

    /* De stoffer, der har en krystal i boblen lige nu */
    P.krystalStoffer = function () {
        var set = {}, ud = [], i, p;
        for (i = 0; i < this.partikler.length; i++) {
            p = this.partikler[i];
            if (p.gitter && !set[p.navn]) { set[p.navn] = true; ud.push(p.navn); }
        }
        return ud;
    };

    /* **Gitteret er 2D** (F82): ingen fri ion kan svømme hen over det. En
       ion, der er kommet ind over krystallen, skubbes ud ad den korteste
       vej - helst opad, for krystallen ligger på bunden - og bliver inde
       i boblen. */
    P.holdFriUdenFor = function (dt) {
        var mig = this, R = this.R, kasser = [], i, j, p, b;
        this.krystalStoffer().forEach(function (navn) {
            var kasse = mig.krystalKasse(navn);
            if (kasse) kasser.push(kasse);
        });
        /* De frie partiklers rum er det, krystallen lader tilbage (driv) */
        this.friBund = kasser.reduce(function (a, b) { return Math.min(a, b.y0 - b.rad); }, R);
        if (!kasser.length) return;
        for (i = 0; i < this.partikler.length; i++) {
            p = this.partikler[i];
            if (p.gitter || (p.laast && !p.venter)) continue;
            for (j = 0; j < kasser.length; j++) {
                b = kasser[j];
                var x0 = b.x0 - b.rad - p.rad, x1 = b.x1 + b.rad + p.rad;
                var y0 = b.y0 - b.rad - p.rad, y1 = b.y1 + b.rad + p.rad;
                if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
                /* Den glider ud ad den korteste vej og springer ikke. Ved
                   boblens kant er der kun plads opad */
                var op = p.y - y0, venstre = p.x - x0, hoejre = x1 - p.x, maks = R - p.rad - 2;
                if (x0 * x0 + p.y * p.y > maks * maks) venstre = Infinity;
                if (x1 * x1 + p.y * p.y > maks * maks) hoejre = Infinity;
                var m = Math.min(op, venstre, hoejre), skridt = dt === undefined ? m : Math.min(m, VIGE_FART * dt);
                if (m === venstre) { p.x -= skridt; p.vx = Math.min(p.vx, 0); }
                else if (m === hoejre) { p.x += skridt; p.vx = Math.max(p.vx, 0); }
                else { p.y -= skridt; p.vy = Math.min(p.vy, 0); }
            }
        }
    };

    /* =================================================================
       STYKKET (K9, tredje session)
       Et materiale er ikke en partikel i boblen (M13) - chips har ingen
       formel at skrive paa en kugle, og 5 g ved siden af 60 µmol salt
       ville give én kugle salt. Men den gamle sc6.9 viste chipsene som
       det, de er paa mikroniveauet: kaeder af stivelse med fedtmolekyler
       imellem og en lille saltkrystal - og knusningen delte stykket i
       tre, heptanen traak fedtet ud, og vandet opløste kun saltet.

       Det er et materiale med `stykke` i stoftabellen. Stykket er ikke
       en partikel og taeller ikke med under loftet paa tyve kugler: det
       ligger paa bunden, som krystallen, og bordet giver det, hvor mange
       af hver bestanddel (andele) der sidder i det (saetStykke). **De
       molekyler, der sidder i stykket, er dem, der gaar ud af det:** skal
       boblen have ét fedtmolekyle mere i oploesningen, og sidder der et i
       stykket, kommer det derfra og ikke ned oppefra - det yderste
       foerst, som i den gamle (stykkeKilde, kaldt fra afstem). En salt-
       krystal i stykket giver sine ioner paa samme maade. Resten af
       tiden foelger stykket tallene: kommer der mere materiale i, fylder
       det op, og tager en filtrering noget, toner det ud.

       Knuses materialet (knust paa stykket i tabellen), falder det fra
       hinanden i tre dele - og det bliver det ved med i det glas, ogsaa
       naar krummerne har givet deres fedt fra sig og er blevet til en
       rest, der ikke selv ved, at den var knust (spredt kan kun vokse).

       Tallene er den gamles: otte kaeder, ti pladser til fedt fra yderst
       til inderst, og en krystal paa to raekker. Der staar ikke ét
       stofnavn her - bestanddelene er materialets andele, og en
       bestanddel med et iongitter (salt) er en krystal af sine ioner.
       ================================================================= */
    var STYKKE_KAEDER = [
        [-30, -24, 0.25, 0], [8, -30, -0.15, 2], [40, -12, 0.6, 1], [-42, 6, -0.45, 0],
        [-2, -2, 0.12, 2], [32, 16, -0.25, 1], [-22, 32, 0.35, 0], [16, 40, -0.3, 1]
    ];
    var STYKKE_PLADSER = [
        [50, -2], [-54, -12], [0, -48], [-4, 54], [38, 34], [-40, 26], [24, -22], [-18, -12], [16, 22], [-8, 14]
    ];
    var STYKKE_KRYSTAL = [-34, 44];
    var STYKKE_RETNING = [[-1, -0.35], [1, -0.15], [0.1, -1]];
    /* Delenes midter og radius (i stykkets enheder): det, de frie
       partikler holdes uden for */
    var STYKKE_DELE = [[-31, 5, 30], [29, 15, 30], [3, -16, 26]];
    var STYKKE_MOL = 0.5;         /* et molekyle i stykket, mod et frit */

    /* Hvilken del en plads hoerer til: den naermeste kaede */
    function stykkeDel(x, y) {
        var bedst = 0, afst = Infinity;
        STYKKE_KAEDER.forEach(function (k) {
            var d = (k[0] - x) * (k[0] - x) + (k[1] - y) * (k[1] - y);
            if (d < afst) { afst = d; bedst = k[3]; }
        });
        return bedst;
    }

    /* st: { dele: { bestanddel: antal }, spredt, navn, farve, kant } fra
       bordet, eller null. Uden stykke toner det, der er, ud. */
    P.saetStykke = function (st) {
        var s = this.stykke;
        if (!st) { if (s) s.maal = null; return; }
        if (!s) {
            s = this.stykke = { alfa: 0, spredt: 0, spredtVist: 0, maal: null, mol: null, salt: null,
                                pladser: STYKKE_PLADSER.map(function (p, i) { return { i: i, x: p[0], y: p[1], del: stykkeDel(p[0], p[1]), a: i * 1.7, alfa: 0, fuld: false }; }),
                                ioner: [], skifteUr: 0 };
        }
        s.maal = st;
        s.spredt = Math.max(s.spredt, NK.klamp(st.spredt || 0, 0, 1));
        /* Bestanddelene: den foerste, der er en krystal (et salt med et
           gitter), og den foerste, der er noget andet (et molekyle) */
        var mig = this;
        s.mol = null;
        s.salt = null;
        Object.keys(st.dele || {}).forEach(function (b) {
            var sb = Stof.STOFFER[b], g = sb && sb.fase === "s" ? Stof.gitter(b) : null;
            if (g && g.dele && !s.salt) s.salt = { navn: b, ioner: g.dele.map(function (d) { return d.navn; }), antal: st.dele[b] };
            else if (!g && !s.mol) s.mol = { navn: b, antal: st.dele[b], model: modelAf(b, mig.k) };
        });
        /* Krystallens kugler: to raekker, skiftevis de to ioner */
        if (s.salt && (!s.ioner.length || s.ioner[0].navn !== s.salt.ioner[0] && s.ioner[0].navn !== s.salt.ioner[1])) {
            s.ioner = [];
            for (var j = 0; j < 6; j++) {
                var r0 = Math.floor(j / 3), c0 = j % 3;
                s.ioner.push({ navn: s.salt.ioner[(r0 + c0) % s.salt.ioner.length], x: STYKKE_KRYSTAL[0] + (c0 - 1) * 7, y: STYKKE_KRYSTAL[1] + (r0 - 0.5) * 7,
                               alfa: 0, fuld: false, farve: farveAf(s.salt.ioner[(r0 + c0) % s.salt.ioner.length]) });
            }
        }
    };

    /* Stykkets maalestok og midte i boblen. Det ligger paa gulvet - paa
       legendens baand, paa filtrerpapiret eller paa cirklens bund - og i
       sin egen fase, naar der er to. */
    P.stykkeSkala = function () { return 0.9 * this.k * this.R / 100; };
    P.stykkeMidte = function () {
        var R = this.R, sk = this.stykkeSkala();
        var gulv = R * 0.94;
        if (this.gulvY !== null && this.gulvY !== undefined) gulv = Math.min(gulv, this.gulvY);
        if (this.baand) gulv = Math.min(gulv, this.baand.y1 - 2);
        if (this.papir) gulv = Math.min(gulv, this.papirTop());
        return { x: 0, y: gulv - 56 * sk };
    };

    /* En plads i stykket (stykkets enheder) paa boblen: delens forskydning,
       naar det er knust, og en lille uro, naar der roeres */
    P.stykkePunkt = function (x, y, del) {
        var s = this.stykke, sk = this.stykkeSkala(), m = this.stykkeMidte();
        var d = STYKKE_RETNING[del] || [0, 0], k = s ? s.spredtVist : 0;
        var ryst = this.s.ryst || 0, t = this.krystalUr || 0;
        var ux = Math.sin(t * 3 + del * 2.1) * 4 * ryst, uy = Math.cos(t * 2.6 + del) * 3 * ryst;
        return { x: m.x + (x + d[0] * 34 * k + ux) * sk, y: m.y + (y + d[1] * 26 * k + uy) * sk };
    };

    /* Stykket foelger tallene: en plads fyldes eller toner ud, én ad gangen */
    P.opdaterStykke = function (dt) {
        var s = this.stykke;
        if (!s) return;
        s.alfa = NK.mod(s.alfa, s.maal ? 1 : 0, 4, dt);
        if (!s.maal && s.alfa < 0.02) { this.stykke = null; return; }
        s.spredtVist = NK.mod(s.spredtVist, s.spredt, 3, dt);
        var molMaal = s.maal && s.mol ? Math.min(s.pladser.length, Math.max(0, Math.round(s.mol.antal))) : 0;
        var saltMaal = s.maal && s.salt ? Math.min(3, Math.max(0, Math.round(s.salt.antal))) : 0;
        /* De inderste pladser er fyldt: den yderste fyldte gaar foerst */
        var N = s.pladser.length, fyldte = s.pladser.filter(function (p) { return p.fuld; }).length;
        s.skifteUr -= dt;
        if (fyldte < molMaal) {
            for (var i = N - 1; i >= 0; i--) if (!s.pladser[i].fuld) { s.pladser[i].fuld = true; break; }
        } else if (fyldte > molMaal && s.skifteUr <= 0) {
            for (var j = 0; j < N; j++) if (s.pladser[j].fuld) { s.pladser[j].fuld = false; break; }
            s.skifteUr = 0.25;
        }
        s.pladser.forEach(function (p) { p.alfa = NK.mod(p.alfa, p.fuld ? 1 : 0, 5, dt); });
        /* Krystallen: saltMaal enheder, hver af én af hver ion */
        var ioner = s.salt ? s.salt.ioner : [];
        ioner.forEach(function (navn) {
            var mine = s.ioner.filter(function (q) { return q.navn === navn; });
            var n = mine.filter(function (q) { return q.fuld; }).length;
            if (n < saltMaal) { for (var a = 0; a < mine.length; a++) if (!mine[a].fuld) { mine[a].fuld = true; break; } }
            else if (n > saltMaal) { for (var b = mine.length - 1; b >= 0; b--) if (mine[b].fuld) { mine[b].fuld = false; break; } }
        });
        s.ioner.forEach(function (q) { q.alfa = NK.mod(q.alfa, q.fuld ? 1 : 0, 5, dt); });
    };

    /* En ny partikel af navn skal ind i oploesningen. Sidder der én i
       stykket, kommer den derfra: pladsen toemmes med det samme, og svaret
       er, hvor den sad. Ellers null, og den falder ned oppefra som foer. */
    P.stykkeKilde = function (navn) {
        var s = this.stykke;
        if (!s || !s.maal || s.alfa < 0.5) return null;
        var i;
        if (s.mol && s.mol.navn === navn) {
            for (i = 0; i < s.pladser.length; i++) {
                var p = s.pladser[i];
                if (!p.fuld || p.alfa < 0.5) continue;
                p.fuld = false;
                p.alfa = 0;
                /* Maalet taeller den, der gik, saa pladsen ikke fyldes igen */
                s.mol.antal = Math.max(0, s.mol.antal - 1);
                var pt = this.stykkePunkt(p.x, p.y, p.del);
                return { x: pt.x, y: pt.y, a: p.a, skala: STYKKE_MOL };
            }
        }
        for (i = s.ioner.length - 1; i >= 0; i--) {
            var q = s.ioner[i];
            if (q.navn !== navn || !q.fuld || q.alfa < 0.5) continue;
            q.fuld = false;
            q.alfa = 0;
            var qt = this.stykkePunkt(q.x, q.y, 0);
            return { x: qt.x, y: qt.y, skala: 0.5 };
        }
        return null;
    };

    /* De frie partikler holdes uden for stykkets tre dele - de er faste
       stoffer, man kan se paa, og ikke noget, der svoemmer igennem */
    P.holdFriAfStykke = function () {
        var s = this.stykke;
        if (!s || s.alfa < 0.3) return;
        var sk = this.stykkeSkala(), R = this.R, mig = this, dele;
        dele = STYKKE_DELE.map(function (d, i) {
            var c = mig.stykkePunkt(d[0], d[1], i);
            return { x: c.x, y: c.y, r: d[2] * sk };
        });
        for (var i = 0; i < this.partikler.length; i++) {
            var p = this.partikler[i];
            if (p.gitter || p.falder || (p.laast && !p.venter)) continue;
            for (var j = 0; j < dele.length; j++) {
                var c = dele[j], dx = p.x - c.x, dy = p.y - c.y, d = Math.sqrt(dx * dx + dy * dy);
                var min = c.r + p.rad * 0.55;
                if (d >= min) continue;
                if (d < 0.01) { dx = 0; dy = -1; d = 1; }
                p.x = c.x + dx / d * min;
                p.y = c.y + dy / d * min;
                if (p.vy > 0 && dy < 0) p.vy = -Math.abs(p.vy) * 0.4;
                var dd = Math.sqrt(p.x * p.x + p.y * p.y), maks = R - p.rad - 2;
                if (dd > maks) { p.x *= maks / dd; p.y *= maks / dd; }
            }
        }
    };

    /* Stivelsens kaede: fire ringe med et led imellem */
    function tegnRingKaede(ctx, x, y, v, sk, farve, kant) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(v);
        ctx.scale(sk, sk);
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = kant;
        for (var k = 0; k < 4; k++) {
            var cx = -18 + k * 12, cy = (k % 2 ? 2 : -2);
            if (k < 3) {
                ctx.beginPath();
                ctx.moveTo(cx + 5, cy);
                ctx.lineTo(cx + 7, (k % 2 ? -2 : 2));
                ctx.stroke();
            }
            tegnRing(ctx, cx, cy, 5.6, farve, kant);
        }
        ctx.restore();
    }
    function tegnRing(ctx, cx, cy, rr, farve, kant) {
        ctx.beginPath();
        for (var j = 0; j < 6; j++) {
            var v = Math.PI / 6 + j * Math.PI / 3;
            var px = cx + Math.cos(v) * rr, py = cy + Math.sin(v) * rr;
            if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = farve;
        ctx.fill();
        ctx.strokeStyle = kant;
        ctx.stroke();
    }

    P.tegnStykke = function (ctx, alfa) {
        var s = this.stykke;
        if (!s || s.alfa < 0.01 || !s.maal && s.alfa < 0.01) return;
        var mig = this, sk = this.stykkeSkala();
        var st = s.maal || s.sidst || {};
        if (s.maal) s.sidst = s.maal;
        var farve = NK.css(st.farve || { r: 239, g: 230, b: 207 }), kant = NK.css(st.kant || { r: 170, g: 150, b: 104 });
        ctx.globalAlpha = alfa * s.alfa;
        STYKKE_KAEDER.forEach(function (kd) {
            var pt = mig.stykkePunkt(kd[0], kd[1], kd[3]);
            tegnRingKaede(ctx, pt.x, pt.y, kd[2], sk, farve, kant);
        });
        /* Bestanddelene, der sidder imellem kaederne */
        var model = s.mol ? s.mol.model : null;
        s.pladser.forEach(function (p) {
            if (p.alfa < 0.02) return;
            var pt = mig.stykkePunkt(p.x, p.y, p.del);
            ctx.globalAlpha = alfa * s.alfa * p.alfa;
            if (model) {
                ctx.save();
                ctx.translate(pt.x, pt.y);
                ctx.scale(STYKKE_MOL, STYKKE_MOL);
                tegnModel(ctx, model, 0, 0, p.a, null);
                ctx.restore();
            } else if (s.mol) {
                NK.kugle(ctx, pt.x, pt.y, 6 * mig.k, NK.css(farveAf(s.mol.navn)), "rgba(0,0,0,0.4)");
            }
        });
        s.ioner.forEach(function (q) {
            if (q.alfa < 0.02) return;
            var pt = mig.stykkePunkt(q.x, q.y, 0);
            ctx.globalAlpha = alfa * s.alfa * q.alfa;
            gitterKugle(ctx, pt.x, pt.y, 3.6 * sk * 1.6, q.farve, false);
        });
        ctx.globalAlpha = alfa;
    };

    /* Til selvtesten: hvor mange af hver der sidder i stykket lige nu */
    P.stykkeTal = function () {
        var s = this.stykke, ud = { mol: 0, ioner: 0, alfa: 0, spredt: 0 };
        if (!s) return ud;
        ud.alfa = s.alfa;
        ud.spredt = s.spredtVist;
        ud.navn = s.mol ? s.mol.navn : null;
        s.pladser.forEach(function (p) { if (p.fuld) ud.mol++; });
        s.ioner.forEach(function (q) { if (q.fuld) ud.ioner++; });
        return ud;
    };

    /* =================================================================
       FILTRERPAPIRET (K9, tredje session)
       I en tragt med filtrerpapir ligger papiret som et fibret baand i
       bunden af boblen med porer imellem fibrene (den gamles). Stykket
       ligger oven paa det, og vaesken - de frie partikler - kan kun
       komme igennem en pore. Mens tragten drypper, driver de nedad og
       gaar igennem porerne; det, der er gaaet igennem, er ude af tragten,
       og en ny kommer ind oppefra: koncentrationen i tragten er den
       samme, mens den drypper, saa tallene staar stille - det er
       stroemmen, der ses, ikke et regnskab.
       ================================================================= */
    var PORER = [-0.62, -0.26, 0.1, 0.46, 0.76];

    P.saetPapir = function (p) {
        this.papir = p || null;
    };

    P.papirTop = function () {
        var R = this.R, k = this.k;
        var gulv = R * 0.96;
        if (this.gulvY !== null && this.gulvY !== undefined) gulv = Math.min(gulv, this.gulvY);
        return gulv - 16 * k;
    };

    /* En fri partikel over papiret: den hviler paa det, eller gaar
       gennem en pore, mens tragten drypper */
    P.overPapir = function (p, dt) {
        var R = this.R, k = this.k, top = this.papirTop(), bund = top + 16 * k, om = this.omraade();
        if (p.gennem) {
            p.y += 70 * k * dt;
            p.vx = 0;
            p.vy = 0;
            if (p.y > bund + p.rad) {
                /* Ude af tragten: en ny kommer ind oppefra */
                p.gennem = false;
                p.x = r(-R * 0.5, R * 0.5);
                p.y = om.y0 + p.rad + 4;
                p.alfa = 0;
            }
            return;
        }
        if (this.papir.drypper) p.vy += 30 * k * dt;
        if (p.y + p.rad > top) {
            var pore = null;
            for (var i = 0; i < PORER.length; i++) if (Math.abs(p.x - PORER[i] * R) < 5 * k) pore = PORER[i] * R;
            if (this.papir.drypper && pore !== null) { p.gennem = true; p.x = pore; return; }
            p.y = top - p.rad;
            if (p.vy > 0) p.vy = -p.vy * 0.3;
            /* Mens det drypper, soeger de mod den naermeste pore */
            if (this.papir.drypper) {
                var bedst = PORER[0] * R;
                PORER.forEach(function (q) { if (Math.abs(q * R - p.x) < Math.abs(bedst - p.x)) bedst = q * R; });
                p.vx += (bedst - p.x) * 3 * dt;
            }
        }
    };

    P.tegnPapir = function (ctx, alfa) {
        if (!this.papir) return;
        var R = this.R, k = this.k, top = this.papirTop(), h = 16 * k, i;
        ctx.globalAlpha = alfa;
        ctx.fillStyle = "rgba(236, 232, 222, 0.9)";
        ctx.fillRect(-R, top, R * 2, h);
        /* Fibrene: faste, saa papiret ikke flimrer */
        ctx.strokeStyle = "rgba(170, 160, 140, 0.8)";
        ctx.lineWidth = 1.1 * k;
        for (i = 0; i < 26; i++) {
            var x0 = -R + (i * 37 % 100) / 100 * R * 2, y0 = top + ((i * 53) % 100) / 100 * h;
            var v = ((i * 29) % 100) / 100 * Math.PI - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x0 + Math.cos(v) * 22 * k, NK.klamp(y0 + Math.sin(v) * 5 * k, top + 1, top + h - 1));
            ctx.stroke();
        }
        /* Porerne: huller gennem papiret */
        ctx.fillStyle = "rgba(20, 26, 34, 0.85)";
        PORER.forEach(function (q) { ctx.fillRect(q * R - 3 * k, top, 6 * k, h); });
    };

    /* Krystallen: ét sammenhængende iongitter. Hver partikel tegner de
       pladser, den ejer, med sin egen gennemsigtighed, så en enhed, der
       er på vej ind eller på vej ud, toner for sig selv. Pladserne ligger
       på gitterets absolutte koordinater, så gitteret er nøjagtigt
       uanset hvor partiklen står; det, der flyver ind, forskydes med sin
       egen afvigelse fra målet og låser på plads, når den er fremme. */
    P.tegnKrystal = function (ctx, alfa) {
        var i, j, p, g, L, i0, m, dx, dy, s, pl;
        for (i = 0; i < this.partikler.length; i++) {
            p = this.partikler[i];
            g = p.gitter;
            if (!g) continue;
            L = g.celle.length;
            i0 = (p.kIndeks || 0) * L;
            m = this.krystalMaal(p);
            dx = p.x - m.x;
            dy = p.y - m.y;
            ctx.globalAlpha = alfa * p.alfa;
            for (j = 0; j < L; j++) {
                s = this.gitterPlads(g, i0 + j, p.kBand, p.kBands);
                /* Ionen på pladsen følger gitterets mønster (række + søjle),
                   ikke partiklens egen rækkefølge - ellers ville to naboer
                   kunne blive ens */
                pl = g.pladser[(((s.r + s.c) % L) + L) % L];
                gitterKugle(ctx, s.x + dx, s.y + dy, pl.rad, pl.farve, this.erTilskuer(pl.navn));
            }
        }
    };
    /* Formlen står ét sted over hver krystal - ikke på hver kugle, for de
       er for små til skrift. Farven binder gitterets ioner sammen med de
       frie af samme slags, der svømmer rundt med formlen på. */
    P.tegnKrystalNavne = function (ctx, alfa) {
        var mig = this, R = this.R, k = this.k, satte = [];
        this.krystalStoffer().forEach(function (navn) {
            var b = mig.krystalKasse(navn);
            if (!b) return;
            var h = 15 * k;
            ctx.font = "700 " + (12 * k).toFixed(1) + "px 'Segoe UI', sans-serif";
            var bredde = ctx.measureText(b.tekst).width + 12 * k;
            var x = NK.klamp((b.x0 + b.x1) / 2, -R + bredde / 2 + 6, R - bredde / 2 - 6);
            var y = NK.klamp(b.y0 - b.rad - h * 1.2, -R + h, R - h);
            /* To bundfald ved siden af hinanden: navnene maa ikke ligge
               oven i hinanden, saa det nederste skubbes op (F83) */
            for (var v = 0; v < satte.length; v++) {
                var s = satte[v];
                if (Math.abs(s.x - x) < (s.bredde + bredde) / 2 && Math.abs(s.y - y) < h * 1.1) {
                    y = NK.klamp(s.y - h * 1.15, -R + h, R - h);
                    v = -1;
                }
            }
            satte.push({ x: x, y: y, bredde: bredde });
            ctx.globalAlpha = alfa * b.alfa;
            ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
            NK.rundtRekt(ctx, x - bredde / 2, y - h / 2, bredde, h, h / 2);
            ctx.fill();
            NK.tekst(ctx, b.tekst, x, y + 0.5, {
                font: "700 " + (12 * k).toFixed(1) + "px 'Segoe UI', sans-serif",
                justering: "center", linje: "middle", farve: "#ffffff"
            });
        });
    };

    /* Et udsnit af det faste stof: iongitteret med stoffets eget
       formelforhold, eller ens byggesten, der ligger taet.
       Her er ALLE kugler helt udfyldte: et glas rent salt er ikke en
       oploesning, saa der er ingen tilskuerioner at tone ned (F83). */
    P.tegnGitter = function (ctx) {
        var R = this.R, k = this.k, f = this.fast, x, y;
        var celle = [];
        if (f.dele) f.dele.forEach(function (d) { for (var i = 0; i < d.antal; i++) celle.push(d.navn); });
        var mol = f.molekyle || null;
        var trin = R * 0.27 * k;
        var rad = mol ? trin * 0.5 : trin * 0.44;
        var raekkeH = mol ? trin * 0.87 : trin;
        var raekke = 0;
        for (y = -R - trin; y < R + trin; y += raekkeH, raekke++) {
            var soejle = 0;
            for (x = -R - trin + (mol && raekke % 2 ? trin / 2 : 0); x < R + trin; x += trin, soejle++) {
                var navn = mol || celle[(raekke + soejle) % celle.length];
                var fa = farveAf(navn);
                gitterKugle(ctx, x, y, rad, fa, false);
                var st = Stof.STOFFER[navn];
                var tekst = st && st.kort ? st.kort : Stof.formel(navn);
                var basis = tekst.length > 5 ? rad * 0.5 : (tekst.length > 3 ? rad * 0.62 : rad * 0.78);
                tegnEtiket(ctx, tekst, x, y, etiketStil(ctx, tekst, rad, fa, basis, rad * 0.4));
            }
        }
    };

    /* Forklaringen staar inde i boblen, hvor der er bredde nok til den.
       F77: i to linjer (»Iongitter: …« og »i forholdet …«) og lidt hoejere
       oppe, saa den hverken gaar ud over boblens kant eller ind under
       luppen i hjoernet (bord.js, R · 0,66) */
    P.tegnGitterTekst = function (ctx, alfa) {
        var R = this.R, k = this.k, ly0 = R * 0.38;
        var tekst = this.fast.tekst, i = tekst.indexOf(" i forholdet ");
        if (!tekst) return;      /* kun et iongitter har en forklaring */
        var linjer = i > 0 ? [tekst.slice(0, i), tekst.slice(i + 1)] : [tekst];
        var lh = 15 * k, h = lh * linjer.length + 8 * k;
        ctx.globalAlpha = alfa;
        ctx.fillStyle = "rgba(0, 0, 0, 0.74)";
        ctx.fillRect(-R, ly0, R * 2, h);
        linjer.forEach(function (l, n) {
            NK.tekst(ctx, l, 0, ly0 + 4 * k + lh * (n + 0.5), { str: 11 * k, vaegt: 600, maks: R * 1.05, justering: "center", linje: "middle", farve: "#f2f4f7" });
        });
    };

    /* Boblen tegnes med centrum i (cx, cy). forbind: punktet, den hoerer til */
    P.tegn = function (ctx, cx, cy, alfa, tid, forbind, farve) {
        if (alfa < 0.02) return;
        var R = this.R, k = this.k, i;
        ctx.save();
        ctx.globalAlpha = alfa;

        if (forbind) {
            var dx = forbind.x - cx, dy = forbind.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 5]);
            ctx.beginPath();
            ctx.moveTo(cx + dx / d * R, cy + dy / d * R);
            ctx.lineTo(forbind.x, forbind.y);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
            ctx.beginPath();
            ctx.arc(forbind.x, forbind.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.translate(cx, cy);
        var g = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
        var f = farve || { r: 40, g: 60, b: 80 };
        g.addColorStop(0, NK.css({ r: f.r + 30, g: f.g + 30, b: f.b + 30, a: 0.96 }));
        g.addColorStop(1, NK.css({ r: f.r * 0.6, g: f.g * 0.6, b: f.b * 0.6, a: 0.96 }));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.clip();

        /* Fast stof: gitteret i stedet for partikler i vand */
        if (this.fast) {
            this.tegnGitter(ctx);
            this.tegnGitterTekst(ctx, alfa);
            ctx.restore();
            this.tegnKant(ctx, alfa);
            ctx.restore();
            return;
        }

        /* K7: et glas med gas - luften, varmen og vandet i bunden */
        if (this.gas) {
            this.tegnGas(ctx, alfa, tid);
            ctx.restore();
            this.tegnKant(ctx, alfa);
            ctx.restore();
            return;
        }

        /* To vaeskefaser: hver fase faar sit baand af boblen, og
           graensefladen tegnes imellem dem (M10). Med én fase tegnes
           indholdet som foer, i hele cirklen. */
        if (this.over) {
            var gy = this.graenseY === null ? 0 : this.graenseY;
            var ff = this.faseFarve || [];
            ctx.save();
            ctx.beginPath();
            ctx.rect(-R, -R - 1, R * 2, gy + R + 1);
            ctx.clip();
            if (ff[0]) { ctx.fillStyle = NK.css({ r: ff[0].r * 0.35, g: ff[0].g * 0.35, b: ff[0].b * 0.35, a: 0.55 }); ctx.fillRect(-R, -R, R * 2, R * 2); }
            this.over.tegnIndhold(ctx, alfa, tid, true);
            ctx.restore();
            ctx.save();
            ctx.beginPath();
            ctx.rect(-R, gy, R * 2, R - gy + 1);
            ctx.clip();
            if (ff[1]) { ctx.fillStyle = NK.css({ r: ff[1].r * 0.35, g: ff[1].g * 0.35, b: ff[1].b * 0.35, a: 0.55 }); ctx.fillRect(-R, -R, R * 2, R * 2); }
            this.tegnIndhold(ctx, alfa, tid, true);
            ctx.restore();
            this.tegnGraense(ctx, alfa, tid, gy);
            this.tegnLegende(ctx, alfa);
        } else this.tegnIndhold(ctx, alfa, tid, false);

        ctx.restore();
        this.tegnKant(ctx, alfa);
        ctx.restore();
    };

    /* Alt det, der ligger inde i boblen: baggrunden, haendelserne,
       krystallen og partiklerne. Er der to faser, kaldes den én gang pr.
       fase med lærredet klippet til fasens baand (M10). */
    P.tegnIndhold = function (ctx, alfa, tid, udenLegende) {
        var R = this.R, k = this.k, i;

        /* Vand i baggrunden. Har fasen et oploesningsmiddel med en model,
           og beder forsoeget om det, ses molekylerne i stedet for de
           svage pletter - det er valget mellem »vand som baggrund« og
           »vand som molekyler« (M10, BORD_VALG). */
        var om = this.omraade();
        if (this.gas || this.luft) {
            /* K7: i en gas er der ingen baggrund - der er luft mellem
               molekylerne. Vandet i bunden tegner tegnGas selv. K9: et
               toert glas (chipsene i morteren) har heller ingen. */
        } else if (this.solventModel) {
            /* Store molekyler i faerre eksemplarer: fjorten kaeder ville
               fylde fasen helt, og de er baggrund og ikke handlingen */
            var antalV = this.solventModel.rad > 9 * k ? 7 : 14;
            ctx.globalAlpha = alfa * 0.5;
            for (i = 0; i < antalV; i++) {
                var mx0 = Math.sin(i * 2.7 + tid * 0.09) * R * 0.8;
                var my0 = om.y0 + om.h * (0.5 + Math.cos(i * 1.9 + tid * 0.075) * 0.4);
                tegnModel(ctx, this.solventModel, mx0, my0, i * 1.3 + tid * 0.08, null);
            }
            ctx.globalAlpha = alfa;
        } else {
            ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
            for (i = 0; i < 14; i++) {
                var wx = Math.sin(i * 2.7 + tid * 0.09) * R * 0.8, wy = Math.cos(i * 1.9 + tid * 0.075) * R * 0.8;
                ctx.beginPath();
                ctx.arc(wx, wy, 6 * k, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        /* Haendelserne: en stiplet streg mellem de partikler, der er paa
           vej mod hinanden, saa det kan ses, at de HOERER sammen - og ikke
           bare tilfaeldigvis driver tae for. Under kuglerne. */
        ctx.globalAlpha = alfa * 0.75;
        ctx.strokeStyle = "rgba(255, 244, 210, 0.75)";
        ctx.lineWidth = 1.6 * k;
        ctx.setLineDash([3 * k, 3 * k]);
        for (i = 0; i < this.haendelser.length; i++) {
            var h = this.haendelser[i];
            if (h.ind.length < 2) continue;
            ctx.beginPath();
            for (var m = 1; m < h.ind.length; m++) {
                if (h.ind[m].venter) continue;            /* K6: venter paa sin tur */
                ctx.moveTo(h.ind[0].x, h.ind[0].y);
                ctx.lineTo(h.ind[m].x, h.ind[m].y);
            }
            ctx.stroke();
        }
        ctx.setLineDash([]);

        /* K9: filtrerpapiret og stykket ligger paa bunden */
        this.tegnPapir(ctx, alfa);
        this.tegnStykke(ctx, alfa);

        /* Krystallen. Ingen ramme om den (F82): gitteret er billedet. */
        this.tegnKrystal(ctx, alfa);

        /* M10: molekylerne foerst, saa kuglerne ligger oven paa dem, som
           i sc6.8 - en fri ion skal kunne ses mellem kaederne */
        var uden = this.rejsendeAtomer();
        for (i = 0; i < this.partikler.length; i++) {
            var mp = this.partikler[i];
            if (!mp.model) continue;
            ctx.globalAlpha = alfa * mp.alfa;
            /* K9: lige ude af stykket er det mindre */
            if (mp.vokser) {
                ctx.save();
                ctx.translate(mp.x, mp.y);
                ctx.scale(mp.vokser, mp.vokser);
                tegnModel(ctx, mp.model, 0, 0, mp.a, null);
                ctx.restore();
                continue;
            }
            /* Er et atom vaek, er formlen ikke sand imens - den kommer
               igen med produktet */
            tegnModel(ctx, mp.model, mp.x, mp.y, mp.a, uden.has(mp) ? null : mp.tekst, uden.get(mp));
        }

        /* Atomet, der skifter plads (M10) */
        this.tegnOverfoersel(ctx, alfa);

        for (i = 0; i < this.partikler.length; i++) {
            var p = this.partikler[i];
            if (p.gitter || p.model) continue;
            ctx.globalAlpha = alfa * p.alfa;
            if (!p.etiket) {
                var basis = (p.tekst.length > 5 ? 11 : (p.tekst.length > 3 ? 13 : 15)) * k;
                p.etiket = etiketStil(ctx, p.tekst, p.rad, p.farve, basis, basis * 0.8);
                p.rad = p.etiket.rad;
            }
            var lys = { r: Math.min(255, p.farve.r + 60), g: Math.min(255, p.farve.g + 60), b: Math.min(255, p.farve.b + 60) };
            var moerk = { r: p.farve.r * 0.55, g: p.farve.g * 0.55, b: p.farve.b * 0.55 };
            /* K9: en ion lige ude af stykkets krystal er mindre */
            if (p.vokser) {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.scale(p.vokser, p.vokser);
                ctx.translate(-p.x, -p.y);
            }
            NK.kugle(ctx, p.x, p.y, p.rad, NK.css(lys), NK.css(moerk));
            /* En tynd kant giver kuglen et skarpt omrids mod baggrunden;
               fast stof har en lys kant */
            ctx.strokeStyle = p.fast ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.45)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.rad - 0.5, 0, Math.PI * 2);
            ctx.stroke();
            tegnEtiket(ctx, p.tekst, p.x, p.y, p.etiket);
            if (p.vokser) ctx.restore();
        }

        /* K10, tredje session: gassen, der stiger op og forsvinder */
        if (this.opstigende.length) this.tegnOpstigende(ctx, alfa);

        /* Formlen staar ét sted over krystallen - ikke paa hver kugle */
        this.tegnKrystalNavne(ctx, alfa);

        /* Glimtet dér, hvor en haendelse skete */
        for (i = 0; i < this.blink.length; i++) {
            var bl = this.blink[i];
            NK.skaer(ctx, bl.x, bl.y, (13 + 12 * (1 - bl.liv)) * k, "rgba(" + bl.farve + ", 0.9)", alfa * bl.liv * (this.gas ? 0.9 : 0.3));
        }

        if (!udenLegende) this.tegnLegende(ctx, alfa);
    };

    /* ----- GAS, DER FORLADER VAESKEN (K10, tredje session) ---------------
       En reaktion i en vaeske, der danner en gas - jern(III) og carbonat
       giver Fe(OH)3 og CO2 - giver ingen gas i boblens maal: gassen er
       ikke i vaesken, den gaar af den (Stof.skridt), og det er dét, der
       skal ses. Bordet siger det (gasUd, bobleGasUd i BORD_VALG), naar
       der gaar gas af det glas, boblen viser, og saa stiger gassens
       partikler op gennem vaesken og forsvinder over den - den gamle
       sc2.5's CO2 i luppen. De er ikke med i optaellingen og roeres ikke
       af afstemningen eller af de andre partikler: de er paa vej ud.
       Uden gasUd er listen tom, og alt er som foer. */
    var OPSTIG_MAKS = 12;

    P.gasUd = function (navn, antal) {
        var om = this.omraade(), R = this.R;
        for (var i = 0; i < antal && this.opstigende.length < OPSTIG_MAKS; i++) {
            var rad = radius(navn, this.k, this.ionSkala);
            this.opstigende.push({
                navn: navn, x: r(-R * 0.55, R * 0.55), y: r(om.y0 + om.h * 0.45, om.y0 + om.h * 0.85),
                vx: r(-4, 4), vy: -r(36, 50), rad: rad, alfa: 0, ud: false,
                tekst: tekstAf(navn), farve: farveAf(navn), fase: r(0, 6.28)
            });
        }
    };

    P.opdaterOpstigende = function (dt) {
        var R = this.R, om = this.omraade();
        for (var i = this.opstigende.length - 1; i >= 0; i--) {
            var p = this.opstigende[i];
            p.fase += dt * 2;
            p.x += (p.vx + Math.sin(p.fase) * 5) * dt;
            p.y += p.vy * dt;
            /* Inden for cirklen, som bliver smallere mod toppen */
            var maks = Math.max(0, R - p.rad - 2), bred = Math.sqrt(Math.max(0, maks * maks - p.y * p.y));
            p.x = NK.klamp(p.x, -bred, bred);
            /* Over vaesken er den ude: den toner ud */
            if (p.y < om.y0 + p.rad * 2.2) p.ud = true;
            p.alfa = NK.mod(p.alfa, p.ud ? 0 : 1, p.ud ? 6 : 5, dt);
            if (p.ud && p.alfa < 0.03) this.opstigende.splice(i, 1);
        }
    };

    P.tegnOpstigende = function (ctx, alfa) {
        for (var i = 0; i < this.opstigende.length; i++) {
            var p = this.opstigende[i];
            ctx.globalAlpha = alfa * p.alfa;
            if (!p.etiket) {
                var basis = (p.tekst.length > 5 ? 11 : (p.tekst.length > 3 ? 13 : 15)) * this.k;
                p.etiket = etiketStil(ctx, p.tekst, p.rad, p.farve, basis, basis * 0.8);
                p.rad = p.etiket.rad;
            }
            var lys = { r: Math.min(255, p.farve.r + 60), g: Math.min(255, p.farve.g + 60), b: Math.min(255, p.farve.b + 60) };
            var moerk = { r: p.farve.r * 0.55, g: p.farve.g * 0.55, b: p.farve.b * 0.55 };
            NK.kugle(ctx, p.x, p.y, p.rad, NK.css(lys), NK.css(moerk));
            ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.rad - 0.5, 0, Math.PI * 2);
            ctx.stroke();
            tegnEtiket(ctx, p.tekst, p.x, p.y, p.etiket);
        }
        ctx.globalAlpha = alfa;
    };

    /* De atomer, der lige nu er paa rejse: partikel -> indeks i dens
       model, som IKKE skal tegnes, fordi atomet er undervejs (M10) */
    P.rejsendeAtomer = function () {
        var ud = new Map();
        for (var i = 0; i < this.haendelser.length; i++) {
            var h = this.haendelser[i];
            if (h.flyt && h.u > 0.02 && h.flyt.fraIndeks >= 0) ud.set(h.flyt.fra, h.flyt.fraIndeks);
        }
        return ud;
    };

    /* Atomet paa vej fra det ene molekyle til det andet. Det forlader
       giveren og saetter sig paa modtagerens bindingsplads, og det atom,
       der sad der, gaar den modsatte vej ud - en substitution set som
       dét, den er. Tegningen aendrer intet: naar moedet er faerdigt,
       springer produkterne ud som altid, og de har atomet paa sig. */
    P.tegnOverfoersel = function (ctx, alfa) {
        var k = this.k, i, h, f, maal, u, x, y, st, rad;
        for (i = 0; i < this.haendelser.length; i++) {
            h = this.haendelser[i];
            f = h.flyt;
            if (!f || !h.u) continue;
            maal = NK.Mikro.pladsPunkt(f.til, f.plads);
            if (!maal) continue;
            u = NK.blod(h.u);
            st = Stof.atom(f.ind);
            rad = st.rad * k * MOL_SKALA;
            ctx.globalAlpha = alfa;
            /* Det atom, der kommer - fra den plads, det sad paa */
            var fra = f.fraIndeks >= 0 && f.fra.model
                ? iVerden(f.fra, f.fra.model.atomer[f.fraIndeks]) : f.fra;
            x = fra.x + (maal.x - fra.x) * u;
            y = fra.y + (maal.y - fra.y) * u;
            NK.kugle(ctx, x, y, rad, st.lys, st.moerk);
            if (st.maerke) atomSkrift(ctx, f.ind, x, y + 0.5, st.skrift, rad);
            /* Og det, der maa vige: den anden vej ud, halvt saa langt */
            if (f.ud) {
                var su = Stof.atom(f.ud);
                var vx = maal.x - (maal.x - fra.x) * u * 0.9;
                var vy = maal.y - (maal.y - fra.y) * u * 0.9;
                ctx.globalAlpha = alfa * (1 - u * 0.4);
                NK.kugle(ctx, maal.x * 2 - vx, maal.y * 2 - vy, su.rad * k * MOL_SKALA, su.lys, su.moerk);
                ctx.globalAlpha = alfa;
            }
        }
    };

    /* ----- Legenden nederst i boblen -------------------------------------
       De forkortede navne har altid staaet her. Molekylerne kommer med
       (M10): et lille billede af hvert af dem ved siden af sin formel,
       tegnet med de samme funktioner i lille skala, som sc6.8's
       forklaring under boblen. Er der et billede i listen, staar hele
       listen venstrestillet med plads til det; er der ingen, staar den
       midt i boblen som foer. */
    P.legendeListe = function () {
        var legende = [], set = {}, i, billeder = false;
        var alle = this.alle();
        for (i = 0; i < alle.length; i++) {
            var q = alle[i], sq = Stof.STOFFER[q.navn];
            if (!sq || set[q.navn] || q.alfa <= 0.2) continue;
            if (q.model) {
                set[q.navn] = true;
                billeder = true;
                /* K9: et stof uden formel (fedt) staar med sit navn én gang */
                var fo = sq.formel === q.navn ? sq.dansk : Stof.formel(q.navn);
                legende.push({ tekst: fo === sq.dansk ? fo : fo + " = " + sq.dansk, kort: fo, model: q.model, navn: q.navn });
            } else if (sq.kort) {
                set[q.navn] = true;
                legende.push({ tekst: sq.kort + " = " + sq.dansk, kort: sq.kort, model: null, navn: q.navn });
            }
        }
        /* K9: stykket - kaederne og det, der sidder i dem */
        var sy = this.stykke;
        if (sy && sy.alfa > 0.2 && (sy.maal || sy.sidst)) {
            var sm = sy.maal || sy.sidst;
            if (sy.mol && sy.mol.model && !set[sy.mol.navn] && sy.pladser.some(function (p) { return p.fuld; })) {
                set[sy.mol.navn] = true;
                billeder = true;
                var sq2 = Stof.STOFFER[sy.mol.navn], fo2 = sq2.formel === sy.mol.navn ? sq2.dansk : Stof.formel(sy.mol.navn);
                legende.push({ tekst: fo2 === sq2.dansk ? fo2 : fo2 + " = " + sq2.dansk, kort: fo2, model: sy.mol.model, navn: sy.mol.navn });
            }
            billeder = true;
            legende.push({ tekst: sm.navn || "", kort: sm.navn || "", model: null, ring: { farve: NK.css(sm.farve || { r: 239, g: 230, b: 207 }), kant: NK.css(sm.kant || { r: 170, g: 150, b: 104 }) }, navn: null });
        }
        var lh = (billeder ? 17 : 14) * this.k;
        return { linjer: legende, billeder: billeder, lh: lh, ly0: this.R - 10 * this.k - legende.length * lh };
    };

    /* K6: legendens baand er boblens gulv. Krystallen ligger oven paa det
       og ikke under det - foer laa kobbergitteret i kolben og bundfaldet
       af kobber(II)hydroxid skjult bag »Br₂ = dibrom« og ammoniakkens
       linjer. Uden legende er gulvet cirklens bund som foer. */
    P.legendeGulv = function () {
        var l = this.legendeListe();
        return l.linjer.length ? l.ly0 - 6 * this.k : null;
    };

    P.tegnLegende = function (ctx, alfa) {
        var R = this.R, k = this.k, ll = this.legendeListe();
        var legende = ll.linjer, billeder = ll.billeder;
        if (!legende.length) return;
        ctx.globalAlpha = alfa;
        var lh = ll.lh, ly0 = ll.ly0;
        /* Baandet er moerkere, naar der staar billeder i legenden: fire
           linjer med molekyler daekker den nederste tredjedel af boblen,
           og partiklerne bagved gjorde skriften uroligt at laese. */
        ctx.fillStyle = billeder ? "rgba(0, 0, 0, 0.6)" : "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(-R, ly0 - 6 * k, R * 2, R - ly0 + 6 * k);
        var font = "600 " + (11 * k).toFixed(1) + "px 'Segoe UI', sans-serif";
        legende.forEach(function (l, j) {
            var y = ly0 + j * lh + lh / 2;
            if (!billeder) {
                NK.tekst(ctx, l.tekst, 0, y, { font: font, justering: "center", linje: "middle", farve: "#f2f4f7" });
                return;
            }
            /* Linjen skal vaere INDE i cirklen og staa midt i den. Foer
               laa billedet fast paa -0,86 R, og nederst i boblen - hvor
               den er smallere end paa midten - blev det klippet af
               kanten (set paa skaermen, K5). Nu maales cirklens halve
               bredde i linjens egen hoejde, og billede og tekst
               centreres under ét, saa de fire linjer staar som en
               blok. */
            var halv = Math.sqrt(Math.max(R * R - y * y, 1));
            ctx.font = font;
            var plads = Math.max(30, 2 * halv - 26 * k), tekst = l.tekst, lf = font;
            var bred = ctx.measureText(tekst).width;
            /* K6: en linje, der ikke kan vaere i sin bredde, faar mindre
               skrift, og er den stadig for lang, staar kun formlen. Foer
               loeb »[Cu(NH₃)₄]²⁺ = tetraamminkobber(II)ioner« ud over
               boblens kant: maks virker ikke, naar skriften er givet som
               font. En linje, der kan vaere der, er uaendret. */
            if (bred > plads) {
                lf = "600 " + (11 * k * Math.max(0.8, plads / bred)).toFixed(1) + "px 'Segoe UI', sans-serif";
                ctx.font = lf;
                bred = ctx.measureText(tekst).width;
                if (bred > plads && l.kort) { tekst = l.kort; bred = ctx.measureText(tekst).width; }
            }
            var tb = Math.min(bred, plads);
            var x = Math.max(-R * 0.86, -(14 * k + tb) / 2);
            if (l.model) {
                ctx.save();
                ctx.translate(x, y);
                ctx.scale(0.5, 0.5);
                tegnModel(ctx, l.model, 0, 0, 0, null);
                ctx.restore();
            } else if (l.ring) {
                /* K9: stykkets kaede - én ring */
                ctx.lineWidth = 1.2;
                tegnRing(ctx, x, y, 5.5 * k, l.ring.farve, l.ring.kant);
            } else {
                NK.kugle(ctx, x, y, 5 * k, NK.css(Stof.kuglefarve(l.navn)), "rgba(0,0,0,0.4)");
            }
            NK.tekst(ctx, tekst, x + 14 * k, y, { font: lf, linje: "middle", farve: "#f2f4f7", maks: tb });
        });
    };

    /* ----- Graensefladen mellem to vaeskefaser (M10) ----------------------
       Den bugter sig som en rigtig overflade, og rystningen kaster den op
       og lader de to farver blande sig i et baand om den - som
       T.tegnFaser goer det i glasset (M14). Den er ikke en streg mellem
       to billeder: det ER stedet, hvor et stof gaar fra den ene fase til
       den anden, og eleven skal kunne se, at det gaar DERIGENNEM. */
    P.tegnGraense = function (ctx, alfa, tid, gy) {
        var R = this.R, k = this.k, ryst = this.s.ryst || 0;
        var boelge = (0.5 + 4 * ryst) * k, x, y;
        ctx.globalAlpha = alfa;
        if (ryst > 0.05) {
            ctx.fillStyle = "rgba(220, 235, 250, " + (0.12 * ryst).toFixed(3) + ")";
            ctx.fillRect(-R, gy - 9 * k * ryst - boelge, R * 2, (18 * k * ryst) + 2 * boelge);
        }
        ctx.strokeStyle = "rgba(220, 235, 250, 0.45)";
        ctx.lineWidth = 1.5 * k;
        ctx.beginPath();
        for (x = -R; x <= R; x += 5) {
            y = gy + Math.sin(x * 0.11 / k + tid * 2) * boelge;
            if (x === -R) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
    };

    /* ----- De to vaeskefaser (M10) ----------------------------------------
       faser: [{ maal, sol, del, solventModel }], den oeverste foerst -
       samme raekkefoelge som B.faser giver dem. Med én fase (eller ingen)
       er det den gamle opdater, og boblen er uaendret. Med to holder hver
       fase sin egen pulje partikler i sit eget baand: reaktionerne loeber
       hver for sig (kemien har allerede afgjort HVOR de loeber, iFase),
       og tallene kommer hver for sig fra partikelTal - med den samme
       maalestok, saa en hoejere koncentration i den ene fase ogsaa er
       flere kugler. Det er hele billedet af en ekstraktion. */
    P.opdaterFaser = function (dt, faser, s) {
        var R = this.R;
        /* K9: stykket og papiret hoerer til den nederste fase */
        var bund = faser && faser.length ? faser[faser.length - 1] : null;
        this.saetStykke(bund ? bund.stykke || null : null);
        this.saetPapir(bund ? bund.papir || null : null);
        this.luft = !!(bund && bund.luft);
        if (!faser || faser.length < 2) {
            this.over = null;
            this.baand = null;
            this.graenseY = null;
            this.solventModel = faser && faser[0] ? faser[0].solventModel || null : null;
            this.faseFarve = null;
            this.overskud = faser && faser[0] ? faser[0].overskud || null : null;
            return this.opdater(dt, (faser && faser[0] && faser[0].maal) || {}, s);
        }
        var maal = NK.klamp(-R + 2 * R * NK.klamp(faser[0].del || 0.5, 0.12, 0.88), -R + 14, R - 14);
        this.graenseY = this.graenseY === null ? maal : NK.mod(this.graenseY, maal, 4, dt);
        if (!this.over) this.over = new NK.Mikro(this.R, this.k, this.ionSkala);
        this.over.tilskuere = this.tilskuere;
        this.over.centrale = this.centrale;
        this.over.saetUdefra(this.udefra, this.iOverskud);
        this.over.solventModel = faser[0].solventModel || null;
        this.solventModel = faser[1].solventModel || null;
        this.over.baand = { y0: -R, y1: this.graenseY };
        this.baand = { y0: this.graenseY, y1: R };
        this.faseFarve = [faser[0].farve || null, faser[1].farve || null];
        this.over.overskud = faser[0].overskud || null;
        this.overskud = faser[1].overskud || null;
        this.over.opdater(dt, faser[0].maal || {}, s);
        this.opdater(dt, faser[1].maal || {}, s);
    };

    /* =================================================================
       GAS (K7, tredje session)
       Et glas, der opsamler gas - et maaleglas paa hovedet i et
       pneumatisk kar - er ikke en oploesning, og boblen viser det ikke som
       en. Molekylerne flyver lige ud, stoeder sammen og mod vaeggen, og
       farten er deres egen: ved samme temperatur har alle molekyler i
       gennemsnit den samme kinetiske energi, saa farten er omvendt
       proportional med kvadratroden af molmassen (Stof.molmasse).
       Dihydrogen flyver fire gange saa hurtigt som dioxygen og tre gange
       saa hurtigt som vandet. Det enkelte molekyles fart er tilfaeldig
       omkring middelvaerdien (Maxwell-Boltzmann i to dimensioner) og
       traekkes paa ny, hver gang det stoeder ind i et andet. Tallene er
       den gamle sc1.3's.

       **Varmen goer dem alle hurtigere paa én gang** (gas.fart er
       kvadratroden af T over stuens T). Mens gassen er varm, stroemmer det,
       der er for meget af, ud gennem aabningen forneden, og der suges
       intet ind; naar den er koelet af, kommer det, der mangler, ind
       nedefra - luften. **Et stof, der ikke er en gas ved stuetemperatur,
       flyver med, mens det er varmt, og saetter sig paa vaeggen, naar det
       koeles**: det er duggen. Reaktionen selv er ikke skrevet her; den
       er en haendelse som alle andre (bind), men i en gas er de alle i gang
       paa én gang, og udgangsstofferne moedes med gassens egen fart.

       **Resten af glasset er vand** (gas.vand, 0-1). Det ligger i bunden af
       boblen med en vandflade over sig, og gassen holder sig over den -
       saadan ser det ud, naar gassen skubber vandet ud af glasset.

       opdaterGas(dt, { maal, vand, fart }): maal som i opdater. Uden
       opdaterGas er gas null, og intet i boblen er aendret.
       ================================================================= */
    var GAS_FART = 20;          /* middelfarten ved M = 18 og stuens T, tegneenheder pr. sekund */
    var GAS_M = 18;
    var GAS_HAENDELSER = 12;    /* en eksplosion er alle haendelserne paa én gang */
    var GAS_EV_UR = 0.02;
    var GAS_MOEDE = 4;          /* moedet gaar med gassens fart og ikke med vaeskens */
    var GAS_KOLD = 1.15;        /* under saa meget af stuens fart er gassen koelet af */
    var GAS_UD = 260;           /* det, der stroemmer ud, falder mod aabningen (enheder/s²) */
    var GAS_UR = 0.04;          /* en gas stroemmer: et molekyle ind eller ud saa ofte */

    /* Tilfaeldig fart med middelvaerdi 1 (Rayleigh-fordelingen, den gamle
       sc1.3's), klippet til 0,25-3, saa ingen staar stille */
    function maxwell() {
        return NK.klamp(0.798 * Math.sqrt(-2 * Math.log(1 - Math.random())), 0.25, 3);
    }

    function molmasse(navn) {
        var M = Stof.molmasse ? Stof.molmasse(navn) : 0;
        return M > 0 ? M : GAS_M;
    }

    /* Et stof, der ikke er en gas ved stuetemperatur: det kondenserer */
    function kondenserer(navn) {
        var st = Stof.STOFFER[navn];
        return !!st && st.fase !== "g";
    }

    P.opdaterGas = function (dt, g) {
        var R = this.R;
        g = g || {};
        this.gas = { fart: g.fart || 1, vand: NK.klamp(g.vand || 0, 0, 1) };
        this.over = null;
        this.faseFarve = null;
        this.solventModel = null;
        this.overskud = null;
        /* Vandfladen: gassen fylder boblen fra toppen - glassets lukkede
           ende - og vandet ligger under den */
        var maal = -R + 2 * R * (1 - this.gas.vand);
        this.graenseY = this.graenseY === null ? maal : NK.mod(this.graenseY, maal, 4, dt);
        this.baand = this.graenseY < R - 0.5 ? { y0: -R, y1: this.graenseY } : null;
        return this.opdater(dt, g.maal || {}, { ryst: 0 });
    };

    /* Den fart, molekylet soeger mod: massen, varmen og dets egen andel */
    P.gasFart = function (p) {
        if (!p.M) p.M = molmasse(p.navn);
        if (!p.fk) p.fk = maxwell();
        return GAS_FART * this.k * Math.sqrt(GAS_M / p.M) * (this.gas ? this.gas.fart : 1) * p.fk;
    };

    /* Kommer der noget ind? Gassen gennem aabningen nedefra, en damp
       direkte paa vaeggen - og intet, mens gassen er varm og stroemmer ud. */
    P.gasInd = function (n) {
        var g = this.gas, om = this.omraade(), p;
        if (!g || g.fart > GAS_KOLD) return false;
        if (kondenserer(n)) {
            p = this.ny(n, 0, -this.R * 0.5, 0, 0);
            p.dug = this.dugPlads(p);
            p.x = p.dug.x;
            p.y = p.dug.y;
            return true;
        }
        p = this.ny(n, r(-this.R * 0.4, this.R * 0.4), om.y1 - 4, 0, 0);
        var v = this.gasFart(p), a = r(-2.4, -0.74);
        p.vx = Math.cos(a) * v;
        p.vy = Math.sin(a) * v;
        return true;
    };

    /* Et sted paa vaeggen til en draabe dug: dér, hvor molekylet er paa vej
       hen, men over legenden og vandfladen, og ikke oven i en anden. Er
       vaeggen fuld, lægger den sig indenfor. */
    P.dugPlads = function (p) {
        var R = this.R, Rw = R - p.rad - 1, mig = this;
        var bund = Math.min(this.gulvY === null || this.gulvY === undefined ? R : this.gulvY,
                            this.baand ? this.baand.y1 : R) - p.rad - 2;
        var a0 = Math.atan2(p.y, p.x), trin = (p.rad * 1.9) / Rw, i;
        function fri(a, rr) {
            var x = Math.cos(a) * rr, y = Math.sin(a) * rr;
            if (y > bund) return null;
            for (var j = 0; j < mig.partikler.length; j++) {
                var q = mig.partikler[j], m = q.dug || q.dugMod;
                if (q === p || !m || q.doer) continue;
                if ((m.x - x) * (m.x - x) + (m.y - y) * (m.y - y) < Math.pow(p.rad + q.rad, 2) * 0.8) return null;
            }
            return { x: x, y: y };
        }
        for (var runde = 0; runde < 3; runde++) {
            var rr = Rw - runde * p.rad * 2;
            for (i = 0; i < 80; i++) {
                var sted = fri(a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * trin, rr);
                if (sted) return sted;
            }
        }
        return { x: Math.cos(a0) * Rw * 0.5, y: Math.min(bund, Math.sin(a0) * Rw * 0.5) };
    };

    /* Ét molekyle i en gas, én ramme */
    P.gasSkridt = function (p, dt) {
        var R = this.R, g = this.gas, d, dx, dy;
        if (p.dug) {
            /* Duggen sidder paa vaeggen */
            p.x = NK.mod(p.x, p.dug.x, 8, dt);
            p.y = NK.mod(p.y, p.dug.y, 8, dt);
            p.vx = 0;
            p.vy = 0;
            return;
        }
        if (p.doer) {
            /* Det, der er for meget af, stroemmer ud gennem aabningen */
            p.vy += GAS_UD * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            return;
        }
        if (p.model) p.a += p.va * dt * (g.fart - 1);
        /* Koelet af: dampen soeger mod vaeggen og bliver dér */
        if (kondenserer(p.navn) && g.fart < GAS_KOLD) {
            if (!p.dugMod) p.dugMod = this.dugPlads(p);
            dx = p.dugMod.x - p.x;
            dy = p.dugMod.y - p.y;
            d = Math.sqrt(dx * dx + dy * dy);
            if (d < 1.5) { p.dug = p.dugMod; p.dugMod = null; p.x = p.dug.x; p.y = p.dug.y; p.vx = 0; p.vy = 0; return; }
            var sk = Math.min(d, Math.max(250 * this.k, this.gasFart(p)) * dt);
            p.vx = dx / d * sk / dt;
            p.vy = dy / d * sk / dt;
            p.x += dx / d * sk;
            p.y += dy / d * sk;
            return;
        }
        p.dugMod = null;
        var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (v < 0.01) {
            var a0 = r(0, 6.283);
            p.vx = Math.cos(a0);
            p.vy = Math.sin(a0);
            v = 1;
        }
        var ny = NK.mod(v, this.gasFart(p), 3, dt);
        p.vx *= ny / v;
        p.vy *= ny / v;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        /* Vaeggen: et elastisk stoed */
        d = Math.sqrt(p.x * p.x + p.y * p.y);
        var maks = R - p.rad - 2;
        if (d > maks) {
            var nx = p.x / d, nyy = p.y / d;
            p.x = nx * maks;
            p.y = nyy * maks;
            var dot = p.vx * nx + p.vy * nyy;
            if (dot > 0) { p.vx -= 2 * dot * nx; p.vy -= 2 * dot * nyy; }
        }
        /* Vandfladen: gassen holder sig over den */
        if (this.baand && p.y > this.baand.y1 - p.rad) {
            p.y = Math.max(this.baand.y0 + p.rad, this.baand.y1 - p.rad);
            if (p.vy > 0) p.vy = -p.vy;
        }
    };

    /* Molekylerne stoeder sammen: retningen efter stoedet er et elastisk
       stoeds med deres egne masser, og duggen paa vaeggen staar fast. Men
       FARTEN er temperaturens og massens og ikke stoedets: hvert molekyle
       beholder sin, og stoedet giver det en ny andel af middelfarten
       (maxwell), som det soeger mod. Et rent elastisk stoed i en boble med
       tolv store molekyler flyttede saa meget fart fra dihydrogenet til
       dioxygenet, at forholdet gik fra 4 til 2,9 - og det er forholdet,
       boblen skal vise. */
    P.gasStoed = function () {
        var ps = this.partikler, i, j, a, b;
        for (i = 0; i < ps.length; i++) {
            a = ps[i];
            if ((a.laast && !a.venter) || a.doer || a.gitter) continue;
            for (j = i + 1; j < ps.length; j++) {
                b = ps[j];
                if ((b.laast && !b.venter) || b.doer || b.gitter || (a.dug && b.dug)) continue;
                /* Den, der er ved at saette sig som dug, stoeder ikke: ellers
                   kunne en draabe ved siden af skubbe den vaek fra sin plads */
                if (a.dugMod || b.dugMod) continue;
                var dx = b.x - a.x, dy = b.y - a.y, dd = Math.sqrt(dx * dx + dy * dy) || 0.01;
                var min = a.rad + b.rad + 1;
                if (dd >= min) continue;
                var nx = dx / dd, ny = dy / dd, ind = min - dd;
                var ma = a.M || molmasse(a.navn), mb = b.M || molmasse(b.navn);
                var fa = a.dug ? 0 : (b.dug ? 1 : mb / (ma + mb));
                a.x -= nx * ind * fa;
                a.y -= ny * ind * fa;
                b.x += nx * ind * (1 - fa);
                b.y += ny * ind * (1 - fa);
                var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                if (rv >= 0) continue;
                if (a.dug) { b.vx -= 2 * rv * nx; b.vy -= 2 * rv * ny; }
                else if (b.dug) { a.vx += 2 * rv * nx; a.vy += 2 * rv * ny; }
                else {
                    var J = 2 * rv / (1 / ma + 1 / mb);
                    var va = Math.sqrt(a.vx * a.vx + a.vy * a.vy), vb = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
                    a.vx += J / ma * nx;
                    a.vy += J / ma * ny;
                    b.vx -= J / mb * nx;
                    b.vy -= J / mb * ny;
                    var va2 = Math.sqrt(a.vx * a.vx + a.vy * a.vy) || 1, vb2 = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
                    a.vx *= va / va2; a.vy *= va / va2;
                    b.vx *= vb / vb2; b.vy *= vb / vb2;
                }
                if (!a.dug) a.fk = maxwell();
                if (!b.dug) b.fk = maxwell();
            }
        }
    };

    /* Luften, varmen og vandet i bunden. Boblens farve (luft) har bordet
       givet; mens gassen er varm, gloeder den. */
    P.tegnGas = function (ctx, alfa, tid) {
        var R = this.R, k = this.k, g = this.gas, i;
        var gy = this.graenseY === null ? R : this.graenseY;
        var hed = NK.klamp((g.fart - 1) / 2.2, 0, 1);
        if (hed > 0.01) {
            ctx.globalAlpha = alfa;
            ctx.fillStyle = "rgba(255, 150, 60, " + (0.32 * hed).toFixed(3) + ")";
            ctx.fillRect(-R, -R, R * 2, R * 2);
        }
        if (gy < R - 0.5) {
            var V = Stof.VAND;
            ctx.save();
            ctx.globalAlpha = alfa;
            ctx.beginPath();
            ctx.rect(-R, gy, R * 2, R - gy + 1);
            ctx.clip();
            ctx.fillStyle = NK.css({ r: V.r * 0.35, g: V.g * 0.35, b: V.b * 0.35, a: 0.94 });
            ctx.fillRect(-R, gy, R * 2, R - gy + 1);
            ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
            for (i = 0; i < 14; i++) {
                var wx = Math.sin(i * 2.7 + tid * 0.09) * R * 0.8, wy = Math.cos(i * 1.9 + tid * 0.075) * R * 0.8;
                ctx.beginPath();
                ctx.arc(wx, wy, 6 * k, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
            this.tegnGraense(ctx, alfa, tid, gy);
        }
        this.tegnIndhold(ctx, alfa, tid, false);
    };
}());
