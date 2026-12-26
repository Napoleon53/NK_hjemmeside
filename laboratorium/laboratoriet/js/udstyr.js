/* =====================================================================
   udstyr.js - kataloget over laboratoriets udstyr

   Hver type udstyr har ét sted, hvad den er, og hvad den kan:
     sprite            navn i NK.Sprites (fil, b, h registreres her) eller
                       null, naar genstanden tegnes i koden
     anker             ankerpunktet i spritets egne koordinater: for
                       beholdere aabningens midte, saa en positur { x, y, v }
                       drejer glasset om aabningen, naar der haeldes
     kan               egenskaber, som bordet afgoer moeder efter:
                         holder     rummer vaeske og fast stof
                         haelder    kan haelde sit indhold i noget andet
                         drypper    giver draaber (draabeflaske)
                         sproejter  giver en sjat vand (sproejteflaske)
                         pulver     fast stof, der tages med spatlen
                         spatel     baerer en spatelspids
                         roerer     roerer rundt (glasstav)
                         knuser     knuser det, der ligger i en morter
                                    (pistillen, K9)
                         morter     det, der ligger i den, kan knuses (K9)
                         filter     en tragt med filtrerpapir: det faste
                                    bliver, vaesken loeber igennem (K9)
                         filterstativ  stativet, tragten sidder i; en skaal
                                    stilles paa foden under den (K9)
                         maaler     maaler temperatur (termometer)
                         varmer     varmer det, der staar paa den
                         stoette    holder glas i huller (stativ, stativ2)
                         affald     tager imod alt, der haeldes i
                         vask       tager imod alt, der haeldes i
                         papir      toerrer pytter op
                         kurv       tager imod tomt, snavset udstyr (F44)
                         hane       giver demineraliseret vand til det
                                    glas, der staar paa dens plads (F53,
                                    F99): et slip stiller glasset dér, og
                                    vandet kommer med »Fyld op til«
                         spatler    en boette, man tager nye spatler fra
                         ting       en ting, der ikke er laboratorieudstyr
                                    (noeglen, P10): den kan tages op,
                                    saettes ned og baeres med i holderen,
                                    og intet andet
                         fast       kan ikke tages op (staar fast paa bordet)
     fylder            hvor mange af holderens pladser genstanden fylder
                       (P10): et reagensglas én, en kolbe fire. Staar i
                       tabellen FYLDER nederst, og uden en post er det én
     kilde             en beholder, man haelder FRA (kolben, maaleglasset,
                       vejebaaden - flasker er det altid). Klik som genvej
                       (M16) haelder kun fra en kilde i et andet glas; et
                       glas, man kigger i, flyttes kun med klik
     intetkoen         navnet er intetkoen (glasset, termometeret): saa
                       siger beskeder »det« og ikke »den«
     fyldOp            glasudstyr, man maaler rumfang i (baegerglas,
                       maaleglas, konisk kolbe): haenger en flaske over
                       det, kan man skrive, hvor meget der skal fyldes op
                       til (F42). Ikke reagensglas og petriskaale
     indre             indersiden som polygon i spritets koordinater
     mlPrAreal         areal i tegneenheder pr. mL. UDLEDES af indersiden og
                       maks, saa vaesken staar praecis til kanten, naar
                       beholderen er fuld. Skrives kun i typen for vinduer.
     maks              rumfang i mL, foer det loeber over. For aabent
                       glasudstyr er det rumfanget af den tegnede form
                       (se _geometri.html); for vinduer et rigtigt tal.
     vindue            indersiden er kun et kig ind i beholderen, ikke hele
                       dens rum (flasker og pulverglas med etiket). Saa
                       udledes rumfanget ikke af tegningen.
     rund              false for det, der ikke er et omdrejningslegeme
                       (vejebaaden). Saa maales det ikke.
     skalaklasse       hvor tro mod skalaen tegningen er (M7). Staar i
                       tabellen SKALAKLASSE nederst, saa hele
                       klassifikationen kan laeses ét sted:
                         maalt   maalene er UDLEDT af tegningen og
                                 haandhaeves af _geometri.html. Det er
                                 glasudstyret, man aflaeser et rumfang paa
                         iPlan   tegnet i sit plans maalestok, men ikke
                                 maalt: moebler, vaerktoej, flasker
                         fri     bevidst uden for skala, fordi det ellers
                                 ikke kan laeses eller bruges. Skal have en
                                 grund i FRI_FORDI
                       Reglen bag dem: det, man aflaeser et maal paa, skal
                       have indbyrdes trovaerdige maal; alt andet skal bare
                       vaere laesbart.
     tud               hvor vaesken forlader beholderen, naar den haelder,
                       og hvor meget den haelder (radianer)
     haeldMl           hvor meget en haeldning giver (0 = alt)
     vejlaengde        lysvej i forhold til et reagensglas (til farven).
                       UDLEDES af indersidens bredde og LYSVEJ_DAEMPNING
     etiket            feltet til etiketten paa flasker og pulverglas
     etiketFyld        hvor stor en del af etiketfeltets hoejde én linje
                       tekst maa fylde (standard 0,5; pulverglassets
                       formel 0,9, F73)
     maerkeFelt        feltet, faremaerkerne staar i paa etiketten.
                       Uden staar de i en raekke under etiketten
     pulverfelt        feltet, hvor pulveret ligger i et pulverglas
     omrids            sti i spritets koordinater til et moerkt omrids,
                       saa glasset ogsaa ses mod en lys baggrund
     huller            x-positioner (i spritets koordinater) for glas i et
                       stativ, og hulY: hvor glassets aabning staar.
                       bundY: stativets (eller badets) bund. Et glas, der
                       er for kort til at naa den fra hullet eller kanten
                       (et reagensglas tegnet i mindre maalestok), synker
                       ned, til indersidens bund staar dér, som et rigtigt
                       glas i et rigtigt stativ
     streger           inddelingen paa glasudstyr: { hver, smaa, til, lang,
                       kort, luft | x, str, tekst: "venstre"|"hoejre",
                       navn: { x, y, str } }. Stregerne og rumfanget
                       (»600 mL«) staar ikke i spriten, men tegnes af
                       tegning.js der, hvor vaesken naar op til ved det
                       rumfang (NK.Udstyr.streger), saa de altid passer til
                       det, motoren regner. hver: mL mellem stregerne med
                       tal; smaa: mellem de korte; til: den oeverste streg
                       (ellers den stoerste under 85 % af maks); lang, kort:
                       stregernes laengde; luft: afstand til indersidens
                       hoejre side, eller x: fast venstre ende; str:
                       skriftens stoerrelse; navn: hvor rumfanget staar;
                       nominel: rumfanget, der staar paa glasset, hvis det
                       ikke er maks (maaleglasset: 100 mL, men der er luft
                       over den oeverste streg, saa maks er til kanten).
                       Alt i spritets enheder foer skalering
     ikkeOvenfra       en grund (tekst) til, at beholderen aldrig ses ovenfra,
                       saa dens lysvej ovenfra ikke holdes fast af
                       _geometri.html (K9: morteren og tragten er ikke
                       glas med lodrette sider og skal ikke vaere det)
     kogFart           mL pr. sekund, der koger bort (standard 0,15). En
                       flad skaal damper hurtigere (K9, beholder.js)
     traefBund         de nederste enheder af tegningen, som musen ikke
                       rammer (reagensglasset: bunden staar nede i stativet,
                       og det, der stilles foran det, skal ikke ramme det)
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function pts(liste) { return liste.map(function (p) { return { x: p[0], y: p[1] }; }); }

    var GLAS_INDRE = (function () {
        var l = [[6, 4], [24, 4], [24, 143]];
        for (var i = 1; i < 12; i++) {
            var v = Math.PI * i / 12;
            l.push([15 + 9 * Math.cos(v), 143 + 9 * Math.sin(v)]);
        }
        l.push([6, 143]);
        return pts(l);
    }());

    var BAEGER_LILLE_INDRE = pts([[6, 6], [66, 6], [66, 100], [62, 104], [10, 104], [6, 100]]);
    var BAEGER_STOR_INDRE = pts([[8, 8], [104, 8], [104, 121], [99, 126], [13, 126], [8, 121]]);
    var KOLBE_INDRE = pts([[37.8, 4], [37.8, 41.6], [8.3, 113.3], [8.6, 119.5], [14.1, 123.5], [81.9, 123.5], [87.4, 119.5], [87.7, 113.3], [58.2, 41.6], [58.2, 4]]);
    var MAALEGLAS_INDRE = pts([[7, 8], [37, 8], [37, 197], [34, 200], [10, 200], [7, 197]]);

    /* K7: maaleglasset paa hovedet, der opsamler gas. Det er maaleglassets
       egen tegning, vendt om (foden oeverst, aabningen nederst), i den
       stoerrelse, der rummer 60 mL: 0,8159 i hver retning, for rumfanget
       gaar med tredje potens (110,46 mL · 0,8159³ = 60,0 mL). Indersiden
       staar i den vendte tegnings koordinater, saa traefningen, foden (=
       aabningen) og geometriproeven ser glasset, som det staar. */
    var GASGLAS_K = 0.8159, GASGLAS_H = 220 * GASGLAS_K;
    /* Maalekolben (Kemiolympiaden): kugleformet krop og smal hals, saa 100 mL
       ender midt paa halsen */
    var MAALEKOLBE_INDRE = pts([[27.3, 6], [27.3, 104.2], [19.8, 108.4], [13.6, 114.1], [8.8, 121.1], [5.8, 129.4], [4.7, 139], [5.6, 148.9], [8.3, 157.9], [12.2, 165.2], [17.3, 170], [23, 171.8],
        [43, 171.8], [48.7, 170], [53.8, 165.2], [57.7, 157.9], [60.4, 148.9], [61.3, 139], [60.2, 129.4], [57.2, 121.1], [52.4, 114.1], [46.2, 108.4], [38.7, 104.2], [38.7, 6]]);
    var MAALEGLAS50_K = 0.8;
    /* Maalekolben paa 250 mL er den paa 100 mL, 2,5 gange saa stor i rumfang */
    /* 100 mL af de 250: baegerglasset i 0,74 gange maalene */
    var BAEGER100_K = Math.pow(0.4, 1 / 3);
    var KOLBE250_K = Math.pow(2.5, 1 / 3);
    var KOLBE250_INDRE = MAALEKOLBE_INDRE.map(function (q) { return { x: q.x * KOLBE250_K, y: q.y * KOLBE250_K }; });
    var GASGLAS_INDRE = MAALEGLAS_INDRE.map(function (q) { return { x: q.x * GASGLAS_K, y: GASGLAS_H - q.y * GASGLAS_K }; }).reverse();
    var FLASKE_INDRE = pts([[5, 34], [37, 34], [37, 92], [32, 97], [10, 97], [5, 92]]);
    var PULVER_INDRE = pts([[4, 12], [34, 12], [34, 47], [31, 49], [7, 49], [4, 47]]);

    /* Det store baegerglas og badet deler sprite og inddeling */
    var STREGER_STOR = { hver: 100, smaa: 50, lang: 14, kort: 8, luft: 8, str: 6, navn: { x: 40, y: 118, str: 6 } };

    var TYPER = {
        reagensglas: {
            sprite: "reagensglas", fil: "reagensglas.svg", b: 30, h: 160,
            anker: { x: 15, y: 2 }, traefBund: 24,
            kan: { holder: true, haelder: true }, intetkoen: true,
            indre: GLAS_INDRE, maks: 30, haeldMl: 0,
            tud: { x: 4, y: 3, v: -2.0 },
            vejlaengde: 1, titel: "reagensglasset", overskrift: "reagensglas",
            omrids: function (ctx) {
                ctx.moveTo(3, 3);
                ctx.lineTo(3, 143);
                ctx.arc(15, 143, 12, Math.PI, 0, true);
                ctx.lineTo(27, 3);
            }
        },
        baegerLille: {
            sprite: "baegerLille", fil: "baegerglas_100.svg", b: 72, h: 110,
            anker: { x: 36, y: 4 },
            streger: { hver: 50, smaa: 25, lang: 12, kort: 7, luft: 4, str: 6, navn: { x: 30, y: 99, str: 5.6 } },
            kan: { holder: true, haelder: true }, intetkoen: true, fyldOp: true,
            indre: BAEGER_LILLE_INDRE, maks: 250, haeldMl: 20,
            tud: { x: 1, y: 3.5, v: -1.15 },
            vejlaengde: 2, titel: "bægerglasset", overskrift: "bægerglas", valgtMaerke: { x: 60, y: -8 },
            omrids: function (ctx) {
                ctx.moveTo(3, 4);
                ctx.lineTo(3, 101);
                ctx.quadraticCurveTo(3, 109, 11, 109);
                ctx.lineTo(61, 109);
                ctx.quadraticCurveTo(69, 109, 69, 101);
                ctx.lineTo(69, 4);
            }
        },
        baegerStor: {
            sprite: "baegerStor", fil: "baegerglas.svg", b: 112, h: 132,
            anker: { x: 56, y: 6 },
            streger: STREGER_STOR,
            kan: { holder: true, haelder: true }, intetkoen: true, fyldOp: true,
            indre: BAEGER_STOR_INDRE, maks: 600, haeldMl: 25,
            tud: { x: 3, y: 6, v: -1.1 },
            vejlaengde: 3, titel: "det store bægerglas", overskrift: "stort bægerglas", valgtMaerke: { x: 96, y: -8 },
            omrids: function (ctx) {
                ctx.moveTo(4, 6);
                ctx.lineTo(4, 122);
                ctx.quadraticCurveTo(4, 130, 12, 130);
                ctx.lineTo(100, 130);
                ctx.quadraticCurveTo(108, 130, 108, 122);
                ctx.lineTo(108, 6);
            }
        },
        /* Et bad: et stort baegerglas, der staar fast, og som man saetter
           reagensglas ned i. Glasset i badet tager badets temperatur.
           Uden mere: det er bare et baegerglas med vand, saa et bad paa en
           varmeplade bliver et rigtigt vandbad, naar pladen taendes. Med
           holdT i opstillingen holdes badet paa en fast temperatur (is,
           der fyldes efter, eller en termostat). */
        bad: {
            sprite: "baegerStor", fil: "baegerglas.svg", b: 112, h: 132,
            anker: { x: 56, y: 6 },
            streger: STREGER_STOR,
            kan: { holder: true, haelder: false, bad: true, fast: true },
            indre: BAEGER_STOR_INDRE, maks: 600, haeldMl: 0,
            vejlaengde: 3, titel: "badet", overskrift: "bad", valgtMaerke: { x: 96, y: -8 },
            plade: { x0: 14, x1: 98, y: 20 },
            /* Her staar et reagensglas' bund i badet (et glas i fuld
               stoerrelse naar den fra kanten; et kortere synker ned til
               den, saa indholdet kommer ned i vandet) */
            bundY: 108,
            omrids: function (ctx) {
                ctx.moveTo(4, 6);
                ctx.lineTo(4, 122);
                ctx.quadraticCurveTo(4, 130, 12, 130);
                ctx.lineTo(100, 130);
                ctx.quadraticCurveTo(108, 130, 108, 122);
                ctx.lineTo(108, 6);
            }
        },
        kolbe: {
            sprite: "kolbe", fil: "kolbe.svg", b: 96, h: 128,
            anker: { x: 48, y: 2.5 },
            streger: { hver: 50, lang: 7.7, x: 41, str: 5.1, tekst: "hoejre", bred: 0.9, navn: { x: 48, y: 119, str: 4.8 } },
            kan: { holder: true, haelder: true }, kilde: true, fyldOp: true,
            indre: KOLBE_INDRE, maks: 200, haeldMl: 40,
            tud: { x: 40, y: 3, v: -1.95 },
            vejlaengde: 3, titel: "kolben", overskrift: "kolbe",
            omrids: function (ctx) {
                ctx.moveTo(35.2, 3.8);
                ctx.lineTo(35.2, 41);
                ctx.lineTo(5.1, 114);
                ctx.quadraticCurveTo(2.6, 126.7, 14, 126.7);
                ctx.lineTo(82, 126.7);
                ctx.quadraticCurveTo(93.4, 126.7, 90.9, 114);
                ctx.lineTo(60.8, 41);
                ctx.lineTo(60.8, 3.8);
            }
        },
        maaleglas: {
            sprite: "maaleglas", fil: "maaleglas.svg", b: 44, h: 220,
            anker: { x: 22, y: 4 },
            streger: { hver: 20, smaa: 10, til: 100, nominel: 100, lang: 12, kort: 8, luft: 4, str: 4.6, bred: 0.8, navn: { x: 22, y: 196, str: 4.4 } },
            kan: { holder: true, haelder: true }, kilde: true, intetkoen: true, fyldOp: true,
            indre: MAALEGLAS_INDRE, maks: 110, haeldMl: 10,
            tud: { x: 2, y: 3.5, v: -1.3 },
            vejlaengde: 1.3, titel: "måleglasset", overskrift: "måleglas",
            omrids: function (ctx) {
                ctx.moveTo(5, 6);
                ctx.lineTo(5, 202);
                ctx.moveTo(39, 202);
                ctx.lineTo(39, 6);
            }
        },
        /* Maaleglas paa 50 mL: det samme glas i 0,8 gange maalene, og saa
           rummer det 0,8³ gange saa meget */
        maaleglas50: {
            sprite: "maaleglas50", fil: "maaleglas.svg", b: 44 * MAALEGLAS50_K, h: 220 * MAALEGLAS50_K,
            anker: { x: 22 * MAALEGLAS50_K, y: 4 * MAALEGLAS50_K },
            streger: { hver: 10, smaa: 5, til: 50, nominel: 50, lang: 10, kort: 6.5, luft: 3, str: 4.4, bred: 0.8, navn: { x: 22 * MAALEGLAS50_K, y: 157, str: 4.2 } },
            kan: { holder: true, haelder: true }, kilde: true, intetkoen: true, fyldOp: true,
            indre: MAALEGLAS_INDRE.map(function (q) { return { x: q.x * MAALEGLAS50_K, y: q.y * MAALEGLAS50_K }; }), maks: 56, haeldMl: 0,
            tud: { x: 2 * MAALEGLAS50_K, y: 3.5 * MAALEGLAS50_K, v: -1.3 },
            vejlaengde: 1.1, titel: "måleglasset", overskrift: "måleglas",
            omrids: function (ctx) {
                ctx.moveTo(4, 5);
                ctx.lineTo(4, 161);
                ctx.moveTo(31.2, 161);
                ctx.lineTo(31.2, 5);
            }
        },
        /* Baegerglas paa 100 mL: baegerLille i mindre maal */
        baeger100: {
            sprite: "baeger100", fil: "baegerglas_100.svg", b: 72 * BAEGER100_K, h: 110 * BAEGER100_K,
            anker: { x: 36 * BAEGER100_K, y: 4 * BAEGER100_K },
            streger: { hver: 20, smaa: 10, lang: 10, kort: 6, luft: 3, str: 5.4, navn: { x: 30 * BAEGER100_K, y: 99 * BAEGER100_K, str: 5 } },
            kan: { holder: true, haelder: true }, intetkoen: true, fyldOp: true,
            indre: BAEGER_LILLE_INDRE.map(function (q) { return { x: q.x * BAEGER100_K, y: q.y * BAEGER100_K }; }), maks: 100, haeldMl: 20,
            tud: { x: 1 * BAEGER100_K, y: 3.5 * BAEGER100_K, v: -1.15 },
            vejlaengde: 1.5, titel: "bægerglasset", overskrift: "bægerglas", valgtMaerke: { x: 60 * BAEGER100_K, y: -8 },
            omrids: function (ctx) {
                ctx.scale(BAEGER100_K, BAEGER100_K);
                ctx.moveTo(3, 4);
                ctx.lineTo(3, 101);
                ctx.quadraticCurveTo(3, 109, 11, 109);
                ctx.lineTo(61, 109);
                ctx.quadraticCurveTo(69, 109, 69, 101);
                ctx.lineTo(69, 4);
                ctx.scale(1 / BAEGER100_K, 1 / BAEGER100_K);
            }
        },
        /* ----- Udstyr til praecise titreringer (Kemiolympiaden) -------------
           Maalekolben, fuldpipetterne, magnetomroereren, pH-elektroden og
           glassene med pufferoploesning. Det, de kan ud over at vaere glas,
           staar i titrerudstyr.js, som kun de forsoeg indlaeser, der bruger
           dem; uden den fil er de almindeligt glas og vaerktoej. */
        maalekolbe: {
            sprite: "maalekolbe", fil: "maalekolbe.svg", b: 66, h: 176,
            anker: { x: 33, y: 3 },
            streger: { hver: 100, til: 100, nominel: 100, lang: 11.4, x: 27.3, str: 0.01, bred: 1.1, navn: { x: 33, y: 146, str: 8 } },
            kan: { holder: true, haelder: true, maalekolbe: true }, kilde: true, fyldOp: true,
            indre: MAALEKOLBE_INDRE, maks: 113.4, haeldMl: 25,
            tud: { x: 25.5, y: 3, v: -1.95 },
            vejlaengde: 3, titel: "målekolben", overskrift: "målekolbe",
            omrids: function (ctx) {
                ctx.moveTo(25.5, 4);
                ctx.lineTo(25.5, 103);
                ctx.bezierCurveTo(12, 109, 2.5, 122, 2.5, 139);
                ctx.bezierCurveTo(2.5, 158, 12, 174, 23, 174);
                ctx.lineTo(43, 174);
                ctx.bezierCurveTo(54, 174, 63.5, 158, 63.5, 139);
                ctx.bezierCurveTo(63.5, 122, 54, 109, 40.5, 103);
                ctx.lineTo(40.5, 4);
            }
        },
        maalekolbe250: {
            sprite: "maalekolbe250", fil: "maalekolbe.svg", b: 66 * KOLBE250_K, h: 176 * KOLBE250_K,
            anker: { x: 33 * KOLBE250_K, y: 3 * KOLBE250_K },
            streger: { hver: 250, til: 250, nominel: 250, lang: 11.4 * KOLBE250_K, x: 27.3 * KOLBE250_K, str: 0.01, bred: 1.1, navn: { x: 33 * KOLBE250_K, y: 146 * KOLBE250_K, str: 10 } },
            kan: { holder: true, haelder: true, maalekolbe: true }, kilde: true, fyldOp: true,
            indre: KOLBE250_INDRE, maks: 283.5, haeldMl: 25,
            tud: { x: 25.5 * KOLBE250_K, y: 3 * KOLBE250_K, v: -1.95 },
            vejlaengde: 4, titel: "målekolben", overskrift: "målekolbe"
        },
        /* Elkedlen (kun som foto). Den staar taendt og holder vandet varmt:
           postens holderT (titrerudstyr.js). Man kan ikke se ind i den. */
        kedel: {
            sprite: "foto_kedel", fil: "foto/kedel.webp", foto: true, b: 121, h: 135,
            anker: { x: 45, y: 10 },
            kan: { holder: true, haelder: true, flaske: true }, vindue: true, skjulIndhold: true,
            indre: pts([[12, 12], [78, 12], [84, 122], [10, 122]]), mlPrAreal: 0.14, maks: 1100, haeldMl: 50,
            tud: { x: 2, y: 14, v: -1.0 },
            vejlaengde: 4, titel: "elkedlen", overskrift: "elkedel"
        },
        pufferglas: {
            sprite: "pufferglas", fil: "pufferglas.svg", b: 58, h: 78,
            anker: { x: 29, y: 3 },
            kan: { holder: true }, intetkoen: true, vindue: true,
            indre: pts([[5, 5], [53, 5], [53, 70], [50, 74], [8, 74], [5, 70]]), mlPrAreal: 40, maks: 80, haeldMl: 0,
            tud: { x: 1, y: 3, v: -1.2 },
            vejlaengde: 1.8, titel: "glasset med pufferopløsning", overskrift: "glas med pufferopløsning",
            etiket: { x: 8, y: 40, b: 42, h: 27 }, skjulIndhold: true
        },
        /* Fuldpipetten: mL er rumfanget til maerket, spredning den stoerste
           afvigelse ved én afmaaling. Tegnes i koden (T.tegnPipette). */
        fuldpipette1: {
            sprite: null, b: 14, h: 176, anker: { x: 0, y: 0 },
            kan: { pipette: true }, mL: 1, spredning: 0.006, laengde: 176, krop: { y0: 88, y1: 108, b: 6 },
            titel: "pipetten på 1 mL", overskrift: "fuldpipette, 1 mL"
        },
        fuldpipette10: {
            sprite: null, b: 14, h: 196, anker: { x: 0, y: 0 },
            kan: { pipette: true }, mL: 10, spredning: 0.02, laengde: 196, krop: { y0: 84, y1: 122, b: 11 },
            titel: "pipetten på 10 mL", overskrift: "fuldpipette, 10 mL"
        },
        fuldpipette25: {
            sprite: null, b: 14, h: 214, anker: { x: 0, y: 0 },
            kan: { pipette: true }, mL: 25, spredning: 0.03, laengde: 214, krop: { y0: 82, y1: 138, b: 14 },
            titel: "pipetten på 25 mL", overskrift: "fuldpipette, 25 mL"
        },
        /* Magnetomroereren uden varme, lav nok til at staa paa burettens
           fod (burettens post siger hvilken: roerer). Et klik taender og
           slukker omroeringen. Tegnes i koden (T.tegnMagnetroerer). */
        magnetroerer: {
            sprite: null, flade: true, b: 104, h: 22, anker: { x: 52, y: 22 },
            kan: { fast: true, omroerer: true },
            titel: "magnetomrøreren", overskrift: "magnetomrører"
        },
        /* pH-meterets elektrode: laengere end phmeter, saa den naar ned til
           25 mL i en konisk kolbe paa 250 mL. dybde: hvor langt spidsen
           staar under glassets aabning, naar der maales. */
        phelektrode: {
            sprite: null, b: 16, h: 165, anker: { x: 0, y: 0 },
            kan: { maaler: true, ph: true }, intetkoen: true, laengde: 165, dybde: 113,
            titel: "pH-meteret", overskrift: "pH-meter"
        },
        flaske: {
            sprite: "flaske", fil: "flaske.svg", b: 42, h: 100,
            anker: { x: 21, y: 3 },
            kan: { holder: true, haelder: true, flaske: true },
            vindue: true,
            indre: FLASKE_INDRE, mlPrAreal: NK.polyAreal(FLASKE_INDRE) / 250, maks: 250, haeldMl: 10,
            tud: { x: 15, y: 3, v: -1.9 },
            vejlaengde: 1.5, titel: "flasken", overskrift: "flaske",
            etiket: { x: 6, y: 61, b: 30, h: 23 }
        },
        draabeflaske: {
            sprite: "draabeflaske", fil: "draabeflaske.svg", b: 46, h: 110,
            anker: { x: 23, y: 0 },
            kan: { holder: true, drypper: true, flaske: true },
            vindue: true,
            indre: pts([[6, 44], [40, 44], [40, 104], [36, 108], [10, 108], [6, 104]]), mlPrAreal: 30, maks: 60, haeldMl: 0,
            tud: { x: 23, y: 0, v: 0 },
            vejlaengde: 1, titel: "dråbeflasken", overskrift: "dråbeflaske",
            etiket: { x: 5, y: 60, b: 36, h: 32 }, skjulIndhold: true
        },
        /* Tegnet 25 % stoerre end spriten (F29): alle maal herunder er
           ganget med 1,25, og mlPrAreal med 1,25², saa 500 mL fylder den
           samme del af flasken */
        sproejteflaske: {
            sprite: "sproejteflaske", fil: "sproejteflaske.svg", b: 57.5, h: 150,
            anker: { x: 55, y: 11.25 },
            kan: { holder: true, sproejter: true },
            vindue: true,
            indre: pts([[5, 37.5], [52.5, 37.5], [52.5, 145], [47.5, 148.75], [10, 148.75], [5, 145]]), mlPrAreal: 9.375, maks: 500, haeldMl: 10,
            tud: { x: 55, y: 11.25, v: 0.55 },
            vejlaengde: 1, titel: "sprøjteflasken", overskrift: "sprøjteflaske", skjulIndhold: true
        },
        pulverglas: {
            sprite: "pulverglas", fil: "pulverglas.svg", b: 38, h: 52,
            anker: { x: 19, y: 4 },
            kan: { holder: true, pulver: true }, intetkoen: true,
            vindue: true,
            indre: PULVER_INDRE, mlPrAreal: 20, maks: 30, haeldMl: 0,
            vejlaengde: 1, titel: "pulverglasset", overskrift: "pulverglas",
            /* F73: etiketten fylder mere, formlen staar stort (etiketFyld), og
               faremaerkerne staar inde paa etiketten (maerkeFelt) */
            etiket: { x: 4.5, y: 17.6, b: 29, h: 8.6 }, etiketFyld: 0.9, maerkeFelt: { x: 5, y: 26.4, b: 28, h: 7.2 },
            pulverfelt: { x0: 4, x1: 34, y: 49, top: 36 }, skjulIndhold: true
        },
        spatel: {
            sprite: "spatel", fil: "spatel.svg", b: 96, h: 12,
            anker: { x: 12, y: 6 },
            kan: { spatel: true },
            titel: "spatlen", overskrift: "spatel", ske: { x: 12, y: 3.5 }
        },
        glasstav: {
            /* F46: lang nok til at naa bunden af et reagensglas (160) */
            sprite: null, b: 8, h: 190,
            anker: { x: 0, y: 0 },
            kan: { roerer: true },
            laengde: 190, titel: "glasstaven", overskrift: "glasstav"
        },
        termometer: {
            sprite: null, b: 14, h: 120,
            anker: { x: 0, y: 0 },
            kan: { maaler: true }, intetkoen: true,
            laengde: 120, titel: "termometeret", overskrift: "termometer"
        },
        stativ: {
            sprite: "stativ", fil: "stativ8.svg", b: 362, h: 100,
            anker: { x: 0, y: 0 },
            kan: { stoette: true, fast: true },
            huller: [34, 76, 118, 160, 202, 244, 286, 328], hulY: -54, bundY: 88,
            titel: "stativet", overskrift: "stativ"
        },
        /* M36: stativet til to glas - som stativet, men med to huller og
           tallene 1 og 2 malet paa bunden. Spriten er den gamle sc6.8's
           (og den gamle sc2.6's; filen er den samme). sc6.8 og sc2.6 byggede
           det hver i sin opstilling, indtil det fik to kunder. */
        stativ2: {
            sprite: "stativ2", fil: "stativ_2.svg", b: 150, h: 100,
            anker: { x: 0, y: 0 },
            kan: { stoette: true, fast: true },
            huller: [45, 105], hulY: -54, bundY: 88,
            titel: "stativet", overskrift: "stativ"
        },
        varmeplade: {
            sprite: "varmeplade", fil: "varmeplade.svg", b: 180, h: 72,
            anker: { x: 0, y: 0 },
            kan: { varmer: true, fast: true },
            plade: { x0: 20, x1: 160, y: 4 }, temperatur: 250,
            titel: "varmepladen", overskrift: "varmeplade"
        },
        affaldsdunk: {
            sprite: "affaldsdunk", fil: "affaldsdunk.svg", b: 90, h: 130,
            anker: { x: 45, y: 12 },
            kan: { affald: true, fast: true },
            etiket: { x: 12, y: 46, b: 66, h: 40 },
            titel: "affaldsdunken", overskrift: "affaldsdunk"
        },
        /* F44: kurven til snavset udstyr (et tomt glas, en spatel, en
           glasstav eller et termometer i kurven forsvinder, og et rent staar
           paa dets plads) og boetten med rene spatler */
        kurv: {
            sprite: "kurv", fil: "kurv.svg", b: 110, h: 50,
            anker: { x: 55, y: 6 },
            kan: { kurv: true, fast: true },
            etiket: { x: 32, y: 15, b: 46, h: 24 },
            titel: "kurven til snavset udstyr", overskrift: "kurv til snavset udstyr"
        },
        spatelboette: {
            sprite: "spatelboette", fil: "spatelboette.svg", b: 40, h: 74,
            anker: { x: 20, y: 30 },
            kan: { spatler: true, fast: true },
            titel: "bøtten med spatler", overskrift: "bøtte med spatler"
        },
        /* F53: haandvasken som to maal - kummen i bordpladen, hvor man
           tømmer et glas (kan.vask), og hanen med demineraliseret vand,
           hvor man fylder det (kan.hane). Hanens tud er (14, 44). */
        kumme: {
            sprite: "kumme", fil: "kumme.svg", b: 110, h: 26,
            anker: { x: 55, y: 13 },
            /* kumme: kummens aabning i spritets enheder omkring ankeret
               (F99: et glas i kummen ses kun i den og over den) */
            kan: { vask: true, fast: true }, kumme: { rx: 46, ry: 9, dy: 0.5 },
            titel: "vasken", overskrift: "vask"
        },
        /* F99: roer er roerets venstre kant. Et glas paa hanens plads
           staar med aabningen under tuden og holdes fri af roeret, saa det
           ikke daekker hanen (bord.js, hanePlads). */
        vandhane: {
            sprite: "vandhane", fil: "vandhane.svg", b: 70, h: 170,
            anker: { x: 35, y: 170 },
            kan: { hane: true, fast: true },
            tud: { x: 14, y: 44 }, ror: 34, haeldMl: 25,
            titel: "hanen med demineraliseret vand", overskrift: "hane med demineraliseret vand"
        },
        vask: {
            sprite: "vask", fil: "vask.svg", b: 110, h: 160,
            anker: { x: 55, y: 90 },
            kan: { vask: true, fast: true },
            titel: "vasken", overskrift: "vask"
        },
        koekkenrulle: {
            sprite: "koekkenrulle", fil: "koekkenrulle.svg", b: 72, h: 44,
            anker: { x: 36, y: 22 },
            kan: { papir: true },
            titel: "køkkenrullen", overskrift: "køkkenrulle"
        },
        /* Maaleudstyr */
        vaegt: {
            sprite: "vaegt", fil: "vaegt.svg", b: 140, h: 62,
            anker: { x: 0, y: 0 },
            kan: { vaegt: true, fast: true },
            plade: { x0: 30, x1: 110, y: 0 }, display: { x: 22, y: 30, b: 70, h: 20 },
            titel: "vægten", overskrift: "vægt"
        },
        vejebaad: {
            sprite: "vejebaad", fil: "vejebaad.svg", b: 64, h: 14,
            anker: { x: 32, y: 2 },
            kan: { holder: true, haelder: true }, kilde: true,
            /* Vejebaaden er en rektangulaer skaal, ikke et omdrejningslegeme */
            rund: false,
            /* Spriten er hvid, uigennemsigtig plast og daekker hele
               indersiden, saa den skal tegnes BAG indholdet (F94) */
            spriteBag: true,
            indre: pts([[4, 3], [60, 3], [58, 12], [6, 12]]), mlPrAreal: 100, maks: 4, haeldMl: 0,
            tud: { x: 4, y: 3, v: -1.4 },
            vejlaengde: 0.3, titel: "vejebåden", overskrift: "vejebåd", masse: 1.5
        },
        braender: {
            sprite: "braender", fil: "braender.svg", b: 50, h: 75,
            anker: { x: 0, y: 0 },
            kan: { varmer: true, flamme: true, fast: true },
            plade: { x0: -8, x1: 58, y: -25 }, temperatur: 600, flammePunkt: { x: 25, y: 7 },
            /* K9: saa mange sekunder staar et brandfarligt oploesnings-
               middel over flammen, foer dampene antaendes (den gamle
               sc6.9's BRAND.tid, bord.js opdaterBrand) */
            antaender: 1.6,
            titel: "brænderen", overskrift: "brænder"
        },
        podetraad: {
            sprite: null, b: 8, h: 90,
            anker: { x: 0, y: 0 },
            kan: { dypper: true },
            laengde: 90, titel: "podetråden", overskrift: "podetråd"
        },
        phmeter: {
            sprite: null, b: 16, h: 100,
            anker: { x: 0, y: 0 },
            kan: { maaler: true, ph: true }, intetkoen: true,
            laengde: 100, titel: "pH-meteret", overskrift: "pH-meter"
        },
        /* ----- Ophaenget til vaerktoej (M5) ---------------------------
           En skinne paa vaeggen med klemmer, som stativets huller: det er
           vaerktoejets hjem, saa det ikke ligger og roder paa bordpladen.
           Et termometer, en glasstav, et pH-meter og en podetraad haenger
           lodret i en klemme; spatlen haenger med skaftet op. Antallet af
           klemmer staar paa posten (pladser, standard 3), og skinnen er
           saa lang, som de kraever (NK.Udstyr.ophaeng); posten kan ogsaa
           give en anden afstand mellem klemmerne. Med fod: true paa
           posten staar ophaenget paa bordet paa en stang og en fod i
           stedet for at haenge paa vaeggen - saa kan det staa i den
           bageste raekke, hvor der ikke er fri vaeg (sb2.4). Tegnes i
           koden (tegning.js, T.tegnOphaeng); flade: den rammes som en
           kasse. */
        ophaeng: {
            sprite: null, flade: true, b: 60, h: 12,
            anker: { x: 0, y: 0 },
            kan: { ophaeng: true, fast: true },
            pladser: 3, afstand: 20, kant: 10, krogY: 9,
            titel: "ophænget", overskrift: "ophæng til værktøj"
        },
        /* ----- Lyset som vilkaar (K5) --------------------------------
           En arbejdslampe paa en arm. Den er en STOETTE som stativet -
           den har ét hul, og et reagensglas stilles ned i det - og
           samtidig en lyskilde: et glas i hullet faar lampens lys, saa
           laenge den er taendt (bord.js, P.lysPaa), og en reaktion med
           fartLys loeber. Det er den samme vej som varmen fra en
           varmeplade: det, glasset staar i, bestemmer dets omgivelser,
           og saa er der ingen geometri at gaette paa.
           `lampe` er skaermens aabning, som lyskeglen tegnes ud fra, og
           `knap` er kontakten paa foden. `lys` er styrken (0-1). */
        lampe: {
            sprite: "lampe", fil: "lampe.svg", b: 220, h: 300,
            anker: { x: 165, y: 296 },
            kan: { lampe: true, stoette: true, fast: true },
            huller: [70], hulY: 138, bundY: 284,
            lampe: { x: 70, y: 100 }, knap: { x: 190, y: 282 }, lys: 1,
            titel: "lampen", overskrift: "lampe"
        },
        /* Rullen med alufolie. Den pakker det glas ind, den bruges paa, og
           pakker det ud igen; et indpakket glas faar intet lys (K5). */
        folie: {
            sprite: "folie", fil: "alufolie.svg", b: 76, h: 44,
            anker: { x: 38, y: 22 },
            kan: { folie: true },
            titel: "alufolien", overskrift: "rulle alufolie"
        },
        /* Gummiproppen til et reagensglas. Den saetter sig i glassets
           aabning som et termometer (gg.i) og bliver siddende, ogsaa mens
           glasset baeres og rystes - det er hele meningen med den: et
           proppet glas skvulper ikke ud (K5).
           springer: rystes et proppet glas voldsommere end fart (musens
           fart i tegneenheder pr. sekund) i tid sekunder, springer
           proppen af, og indholdet sproejter ud (bord.propSpringer). Én
           post pr. gang: anden gang skal der mere til, og naar listen er
           brugt op, sidder den fast. Det er den gamle sc6.8's paaskeaeg,
           og tallene er valgt, saa foerste gang er den fart, der ellers
           knuser et aabent glas (RYST.KNUS_FART), bare lidt laengere. Et
           proppet glas knuses aldrig i haanden - det er proppen, der
           giver sig. */
        prop: {
            sprite: "prop", fil: "prop_lille.svg", b: 26, h: 26,
            anker: { x: 13, y: 26 },
            kan: { prop: true },
            springer: { fart: [1300, 1700], tid: [0.5, 0.7] },
            titel: "proppen", overskrift: "prop"
        },
        /* ----- Gas opsamlet over vand (K7, sc1.3 knaldgas) ------------
           Trykflasken giver en portion gas med et klik (bord.gasUd). Gassen
           gaar gennem en slange til det pneumatiske kar, som flasken naevner
           (slange paa posten), og bobler op under hullet i karrets hylde - ind
           i det glas, der staar paa hovedet over hullet, eller op til
           overfladen, hvis intet staar der. portion: mL gas ved stuens
           temperatur og 1 atm pr. klik. maerker: FLASKENS egne
           piktogrammer (GHS04, gas under tryk) ud over gassens egne fra
           stoftabellen. udgang: slangestudsen; manometer: urets midte og
           radius; papir: etiketten, som koden skriver paa. Tallene er den
           gamle sc1.3's sprite (150 x 420) gange 0,8. En lille trykflaske
           paa 1 L: kroppen er 7 cm bred og 30 cm hoej. */
        trykflaske: {
            sprite: "trykflaske", fil: "trykflaske.svg", b: 120, h: 336,
            anker: { x: 0, y: 0 },
            kan: { trykflaske: true, fast: true },
            udgang: { x: 83.2, y: 16 }, manometer: { x: 28.8, y: 44.8, r: 12.4 },
            papir: { x: 33.6, y: 156.8, b: 52.8, h: 86.4 },
            skulder: { x0: 22.4, x1: 97.6, top: 73.6, y: 126.4 },
            portion: 10, maerker: ["gas"],
            /* K7, tredje session: hoej og ikke gennemsigtig - Kemichael
               stiller sig ikke bag den, naar han taler (laererOptagetAf i
               kemichael.js). Glas paa bordpladen kan han ses igennem. */
            daekker: true,
            titel: "trykflasken", overskrift: "trykflaske"
        },
        /* Det pneumatiske kar: et glaskar med vand og en hylde med et hul,
           som et glas staar paa hovedet over (bord.iKar). Tegnes OVEN PAA
           glasset og slangerne, saa det, der er under vand, faar vandets
           farve. vand: overfladen; hylde: hyldens overside, hvor glassets
           aabning hviler; hulX: hullets midte; bund: karrets bund;
           flade: vandets bredde. Den gamle sc1.3's vandbad (280 x 140)
           gange 300/280. */
        kar: {
            sprite: "kar", fil: "pneumatisk_kar.svg", b: 300, h: 150,
            anker: { x: 0, y: 0 },
            kan: { kar: true, fast: true },
            vand: 36.43, hylde: 85.71, hulX: 150, bund: 140.36, flade: { x0: 8.57, x1: 291.43 },
            titel: "karret", overskrift: "pneumatisk kar"
        },
        /* Maaleglasset paa hovedet (se GASGLAS_INDRE). Det rummer ingen
           vaeske som et glas, men et GASRUM (Stof.gasrum), og resten af
           det er vand, saa laenge aabningen er under vand i karret. Loeftes
           det op, loeber vandet ud, og luft loeber ind (bord.js). Ankeret
           er aabningen, nederst. Stregerne regnes for gassen fra den
           lukkede ende (T.tegnGasglas): hver 10 mL med tal. Spriten er
           maaleglassets egen og registreres ikke igen (ingen fil). */
        gasglas: {
            sprite: "maaleglas", b: 44 * GASGLAS_K, h: GASGLAS_H, omvendt: true,
            anker: { x: 22 * GASGLAS_K, y: GASGLAS_H - 4 * GASGLAS_K },
            kan: { opsamler: true }, intetkoen: true,
            indre: GASGLAS_INDRE, maks: 60,
            gasStreger: { hver: 10, smaa: 5, lang: 9, kort: 5 },
            titel: "måleglasset", overskrift: "måleglas"
        },
        /* ----- Buretten (K8, sc8.6 jern i staaluld) ----------------------
           En buret paa 50 mL i sit eget stativ: en tung fod med en hvid
           flise, en stang og en klemme. Den staar fast; en kolbe eller et
           baegerglas stilles paa flisen under spidsen (bord.stilUnderBuret),
           og en flaske, der slippes over tragten, fylder den til lidt over
           nulstregen (bord.fyldBuret). Hanen aabnes og lukkes med et klik
           paa den (bord.buretHane), og det, der loeber ud, lander i glasset
           paa flisen som draaber - eller paa flisen, hvis der ikke staar et.

           Skalaen gaar fra 0 foroven til 30 forneden, og aflaesningen er
           nominel minus rumfanget over 30-stregen: 31,2 mL i buretten er
           -1,2 mL, menisken over nulstregen (bord.buretAflaesning). Den er
           rundet til aflaesning (0,05 mL: sidste ciffer 0 eller 5).
           nul: 0-stregens y; prMl: tegneenheder pr. mL paa skalaen; talHver:
           mL mellem tallene; spids:
           spidsens aabning; hane: hanens midte; flise: flisens overside.
           flow: mL pr. sekund, naar hanen er aaben, i de tre farter; draabe:
           mL i én draabe (knappen Draabe). fang: lukkes hanen mindre end saa
           mange mL fra nulstregen, laegger menisken sig paa 0,00 - den gamle
           sc8.6's hjaelp, saa nulstillingen kan naas med musen.

           Tegnes i koden (T.tegnBuret). Buretten er FRI: en rigtig er 75 cm
           hoej, og skalaen alene er over en halv meter - i forgrundens
           maalestok ville den gaa gennem loftet. Den er tegnet i sin
           rigtige bredde (inderside 0,9 cm) og i knap en tredjedel af
           hoejden, og skalaen aflaeses i zoomboblen (skjulRumfang: panelet
           skriver ikke rumfanget, for det er det, eleven skal aflaese). */
        buret: {
            sprite: null, flade: true, b: 130, h: 390,
            anker: { x: 80, y: 8 },
            kan: { holder: true, buret: true, fast: true },
            vindue: true, rund: false,
            indre: pts([[75, 26], [85, 26], [85, 212], [75, 212]]), mlPrAreal: 20.4, maks: 32.8,
            nominel: 30, nul: 42, prMl: 170 / 30, talHver: 5, aflaesning: 0.05,
            tragt: { y0: 8, y1: 26, b: 26 }, ror: { x: 80, halv: 5, bund: 218 },
            hane: { x: 80, y: 232, r: 5, greb: 20 }, spids: { x: 80, y: 262 },
            stang: { x: 18, b: 6, top: 20 }, klemme: { y: 100 },
            fod: { y: 380, h: 10 }, flise: { x0: 34, x1: 126, y: 374 },
            flow: { fin: 0.3, langsom: 1, hurtig: 4 }, draabe: 0.05, fang: 0.12,
            vejlaengde: 0.55, skjulRumfang: true,
            /* Musen rammer tragten, roeret, hanen og spidsen - ikke stangen
               og flisen, hvor kolben staar (bord.inden) */
            traef: function (x, y, pad) {
                var p = (pad || 0) + 3, h = this.hane;
                if (y > this.tragt.y0 - p && y < this.tragt.y1 && Math.abs(x - this.ror.x) < this.tragt.b / 2 + p) return true;
                if (y > this.tragt.y1 - p && y < this.spids.y + p && Math.abs(x - this.ror.x) < this.ror.halv + 2 + p) return true;
                return x > this.ror.x - h.r - p && x < this.ror.x + h.r + h.greb + p && y > h.y - h.greb / 2 - p && y < h.y + h.greb / 2 + p;
            },
            titel: "buretten", overskrift: "buret"
        },
        /* ----- Fedt i chips (K9, sc6.9) ----------------------------------
           Morteren, pistillen, petriskaalen, tragten i sit stativ og posen
           med chips - spritene er den gamle sc6.9's.

           MORTEREN er en beholder som vejebaaden: chipsene haeldes i og
           ud igen (kilde), og det, der ligger i den, knuses af pistillen
           (kan.morter). Porcelaenet er ikke gennemsigtigt, saa det, der
           ligger i morteren, ses kun gennem aabningen, lidt fra oven:
           indersiden er den flade skaal lige under kanten (en ellipse om
           (50, 9)), og spriten tegnes BAG indholdet (spriteBag, som
           vejebaaden, F94). Rumfanget er den skaals, og det er ikke noget,
           nogen aflaeser. */
        morter: {
            sprite: "morter", fil: "morter.svg", b: 100, h: 56,
            anker: { x: 50, y: 9 },
            kan: { holder: true, haelder: true, morter: true }, kilde: true,
            spriteBag: true,
            indre: pts([[8, 9], [92, 9], [88, 15], [78, 20], [64, 23], [50, 24], [36, 23], [22, 20], [12, 15]]),
            maks: 52, haeldMl: 0,
            tud: { x: 7, y: 9, v: -1.2 },
            ikkeOvenfra: "en morter ses kun fra siden, og der er ingen vaeske i den at sammenligne ovenfra",
            skjulRumfang: true,
            /* K9: knuses der videre, naar der naesten ikke er mere at
               knuse (over), springer krummer ud: 1-2 pr. tur med
               pistillen, gram hver, hoejst maks i alt (den gamle sc6.9's
               KNUS.krummeMasse og maksKrummer). De er tabt (bord.stoed) */
            spring: { over: 0.9, gram: 0.02, maks: 8 },
            titel: "morteren", overskrift: "morter"
        },
        /* PISTILLEN knuser det, der ligger i morteren (kan.knuser, som
           glasstaven roerer): et slip eller et klik paa morteren, og den
           goer tre ture rundt (bord.stoed). Ankeret er hovedets bund, og
           den staar paa hovedet, naar den ikke bruges. */
        pistil: {
            sprite: "pistil", fil: "pistil.svg", b: 22, h: 96,
            anker: { x: 11, y: 92 },
            kan: { knuser: true },
            titel: "pistillen", overskrift: "pistil"
        },
        /* PETRISKAALEN i glas: filtratet opsamles i den, den inddampes, og
           den vejes tom og med resten. Tegnet 1,2 gange den gamles sprite
           (80 x 22), saa den er en skaal paa 9 cm og rummer det, der
           kommer gennem filteret, ogsaa efter en skylning. kogFart: en
           flad skaal har en stor overflade og damper hurtigere end et glas
           (beholder.js). */
        petriskaal: {
            sprite: "petriskaal", fil: "petriskaal.svg", b: 96, h: 26.4,
            anker: { x: 48, y: 7.2 },
            kan: { holder: true, haelder: true },
            indre: pts([[2.4, 7.2], [93.6, 7.2], [93.6, 19.2], [2.4, 19.2]]),
            maks: 78, haeldMl: 0, kogFart: 0.4,
            tud: { x: 3, y: 7.5, v: -0.9 },
            titel: "petriskålen", overskrift: "petriskål"
        },
        /* FILTERSTATIVET: en stang med en ring til tragten og en fodplade,
           som skaalen stilles paa under tragten (plade, som en
           varmeplade - bord.paaPlade). Ringens midte er (58, 130). */
        filterstativ: {
            sprite: "filterstativ", fil: "filterstativ.svg", b: 90, h: 250,
            anker: { x: 0, y: 0 },
            kan: { filterstativ: true, fast: true },
            plade: { x0: 0, x1: 90, y: 238 },
            titel: "filterstativet", overskrift: "filterstativ"
        },
        /* TRAGTEN med filtrerpapir i ringen paa filterstativet. Det, der
           haeldes i, bliver i tragten, og vaesken loeber igennem til skaalen
           under den (bord.opdaterFilter): det faste bliver i filteret, og
           filteret holder saa meget vaeske tilbage, som papiret og
           filterkagen kan suge - papir mL plus kage mL pr. gram fast stof.
           Uden en skaal under drypper det ned paa stativets fod. gennem:
           mL pr. sekund; spids: stilkens spids. Tragten staar fast i
           ringen (posens filterstativ). */
        tragt: {
            sprite: "tragt", fil: "tragt.svg", b: 76, h: 110,
            anker: { x: 38, y: 4 },
            kan: { holder: true, filter: true, fast: true },
            indre: pts([[6, 5], [70, 5], [39, 50], [37, 50]]),
            maks: 50, haeldMl: 0,
            filter: { papir: 0.5, kage: 0.75, gennem: 1.5, spids: { x: 38, y: 108 }, pap: pts([[7, 5], [69, 5], [38, 50]]) },
            ikkeOvenfra: "en tragt er en kegle og ses kun fra siden; vaesken i den er paa vej igennem",
            titel: "tragten", overskrift: "tragt med filtrerpapir"
        },
        /* POSEN med chips er et pulverglas (kan.pulver): en ren spatel tager
           en chip ad gangen (spatelGram paa posten). Varedeklarationen staar
           paa spriten; indholdet ses ikke. */
        pose: {
            sprite: "pose", fil: "pose.svg", b: 100, h: 140,
            anker: { x: 50, y: 14 },
            kan: { holder: true, pulver: true },
            vindue: true, skjulIndhold: true,
            indre: pts([[14, 30], [86, 30], [86, 120], [14, 120]]), mlPrAreal: 10, maks: 600, haeldMl: 0,
            titel: "posen med chips", overskrift: "pose med chips"
        },
        /* Lugen: et gennemraekningsskab mellem to rum. Det, der stilles paa
           hylden, sendes til det andet rum med et klik (NK.Rum) */
        luge: {
            sprite: "luge", fil: "luge.svg", b: 170, h: 160,
            anker: { x: 0, y: 0 },
            kan: { luge: true, fast: true },
            plade: { x0: 24, x1: 146, y: 128 }, skilt: { x: 40, y: 10, b: 90, h: 12 }, knap: { x: 159, y: 70 },
            titel: "lugen", overskrift: "luge"
        },
        /* ----- Faeldning paa en folie, set ovenfra (K10, sc2.5) ------------
           Den gamle sc2.5 er et draabeforsoeg: en plastlomme med sort
           papir og et skema, draaber, der dryppes i felterne, og en lup,
           der viser ionerne i én draabe. Bordet er set OVENFRA
           (BORD_VALG.plan = "ovenfra", NK.PLAN.ovenfra), og de fire typer
           her er det, det bord har brug for.

           DRAABEFLASKEN AF KLAR PLAST er den gamle sc2.5's: blød plast, som
           man kan se vaesken igennem (kobber(II)sulfat er blaat), i
           samme stoerrelse som motorens brune draabeflaske (10 cm).
           Vaesken falder mod spidsen, naar flasken vendes, for indersiden
           er et vindue, og vaeskens flade er vandret i verden
           (T.tegnVaeske). */
        draabeflaskeKlar: {
            sprite: "draabeflaskeKlar", fil: "draabeflaske_klar.svg", b: 46, h: 115,
            anker: { x: 23, y: 1.5 },
            kan: { holder: true, drypper: true, flaske: true },
            vindue: true,
            indre: pts([[6.9, 50.6], [39.1, 50.6], [39.1, 109.7], [6.9, 109.7]]), mlPrAreal: 30, maks: 60, haeldMl: 0,
            tud: { x: 23, y: 1.5, v: 0 },
            vejlaengde: 1, titel: "dråbeflasken", overskrift: "dråbeflaske",
            etiket: { x: 6.1, y: 69, b: 33.7, h: 27.6 }
        },
        /* ET FELT i skemaet er en beholder: draaberne lander i det, og det
           er dét, zoomboblen kigger ind i. Det staar fast paa plastlommen
           (posten siger lomme, soejle og raekke - bord.tilfoej), og b og h
           er feltets stoerrelse, 8 x 5 cm, som ogsaa er skemaets celler
           (NK.Udstyr.lomme). Ankeret er feltets midte, dér hvor draaben
           ligger. maks er fire draaber: en femte faar draaben til at loebe
           ud i nabofeltet (bord.draabeLoeberOver), som i den gamle.
           vejlaengde er et modelbillede og ikke draabens hoejde: en draabe
           er 3-4 mm hoej (0,2 reagensglas), og paa sort papir ville en
           draabe kobber(II)sulfat med den vej vaere naesten farveloes. 0,8
           giver den gamle sc2.5's lyseblaa draabe.
           draabeR er draabens radius i cm for 0,05 mL: en halvkugle paa
           0,05 mL har radius 0,29 cm (r = (3V / 2pi)^(1/3)), og forstoer
           er, hvor meget bredere den tegnes (se FRI_FORDI). */
        draabe: {
            sprite: null, flade: true, b: 86, h: 54,
            anker: { x: 43, y: 27 },
            kan: { holder: true, draabe: true, fast: true },
            vindue: true, rund: false, skjulRumfang: true,
            maks: 0.2, haeldMl: 0, vejlaengde: 0.8, forstoer: 3.2,
            ikkeOvenfra: "et felt paa folien er en draabe og ikke et glas; dens farve ovenfra er dens egen hoejde (vejlaengde)",
            titel: "feltet", overskrift: "felt"
        },
        /* PLASTLOMMEN med sort papir og skemaet. Den tegnes i koden
           (T.tegnPlastlomme) og er saa stor, som skemaet kraever: et
           hoved til hver soejle og raekke plus felterne (NK.Udstyr.lomme,
           med draabens b og h som celle). rand: plastlommens rand om
           papiret; strimmel: strimlen med huller til ringbindet til venstre;
           hoved: bredden af raekkernes navne og hoejden af soejlernes. */
        plastlomme: {
            sprite: null, flade: true, b: 300, h: 200,
            anker: { x: 0, y: 0 },
            kan: { lomme: true, fast: true },
            rand: 7, strimmel: 20, hoved: { b: 70, h: 28 },
            titel: "plastlommen", overskrift: "plastlomme med skema"
        },
        /* LUPPEN: den gamle sc2.5's. Den laegges over en draabe (eller
           flyver derhen, naar draaben klikkes, bord.lupTil), og saa viser
           zoomboblen den draabe, og linsen forstoerrer folien under sig.
           Ankeret er linsens midte; linseR er dens inderradius. */
        lup: {
            sprite: "lupStor", fil: "lup_stor.svg", b: 91.4, h: 91.4,
            anker: { x: 33.1, y: 33.1 },
            kan: { lup: true },
            linseR: 24, skaft: 72, forstoer: 1.8,
            /* Musen rammer linsen og skaftet - ikke hele spritens kasse,
               der ellers ville daekke naboernes draaber (bord.inden) */
            traef: function (x, y, pad) {
                var dx = x - this.anker.x, dy = y - this.anker.y, p = pad || 0, R = this.linseR * 1.2 + p;
                if (dx * dx + dy * dy < R * R) return true;
                var t = (dx + dy) * Math.SQRT1_2;
                if (t < 0 || t > this.skaft) return false;
                var hx = dx - t * Math.SQRT1_2, hy = dy - t * Math.SQRT1_2, b = this.linseR * 0.25 + p;
                return hx * hx + hy * hy < b * b;
            },
            titel: "luppen", overskrift: "lup"
        },
        /* ----- Ting, der ikke er laboratorieudstyr (P10) ----------------
           NOEGLEN er den foerste: en messingnoegle paa 6 cm, der ligger paa
           siden. Den kan tages op, saettes ned og baeres med i holderen -
           og det er alt. At den aabner en doer, er ikke noeglens evne, men
           doerens vilkaar: { har: "noegle" } paa rummet i planen er sandt,
           naar den ligger i holderen eller er i haanden (vilkaar.js, rum.js).
           En seddel eller en etiket er en type mere af samme slags. */
        noegle: {
            sprite: "noegle", fil: "noegle.svg", b: 64, h: 24,
            anker: { x: 32, y: 12 },
            kan: { ting: true },
            titel: "nøglen", overskrift: "nøgle"
        }
    };

    /* ----- Glassets egen masse (M3) -------------------------------------
       Massen i gram af den TOMME beholder. Vaegten laegger indholdet til
       (B.masse), saa det er kun glasset selv, der staar her.

       Tallene er katalogmaal for skoleudstyr i borosilikat 3.3 og for
       plast, hvor beholderen er af plast. De hoerer sammen med det
       rumfang, typen siger, den har (`maks`, eller `streger.nominel`, hvor
       glasset er maerket med mindre) - derfor staar rumfanget ved hver
       linje. **AEndres et glas' rumfang, skal massen med**; det var
       praecis det, der ikke skete, da baegerglassene blev rettet efter
       tegningen, og et 600 mL baegerglas blev staaende paa 100 g (M3).
       _geometri.html viser derfor massen i samme raekke som maks, saa de
       to tal ses sammen. */
    var MASSE = {
        reagensglas: 20,        /*  30 mL, 18 x 150 mm borosilikat        */
        baegerLille: 100,       /* 250 mL baegerglas, lav form            */
        baegerStor: 180,        /* 600 mL baegerglas, lav form            */
        bad: 180,               /* badet ER et 600 mL baegerglas          */
        kolbe: 130,             /* 200 mL konisk kolbe                    */
        maaleglas: 145,         /* 100 mL maaleglas af glas med fod       */
        flaske: 200,            /* 250 mL reagensflaske med laag          */
        draabeflaske: 20,       /*  60 mL draabeflaske af plast           */
        sproejteflaske: 50,     /* 500 mL sproejteflaske af plast         */
        pulverglas: 40,         /*  30 mL glas med skruelaag og etiket    */
        morter: 420,            /* morter i porcelaen, 10 cm (K9)         */
        petriskaal: 35,         /* petriskaal i glas, 9 cm (K9); posten   */
                                /* giver hver skaal sin egen masse        */
        tragt: 60,              /* glastragt, 7,5 cm (K9)                 */
        pose: 3,                /* chipspose af plastfolie (K9)           */
        vejebaad: 1.5,          /* vejebaad af plast                      */
        gasglas: 90,            /*  60 mL maaleglas af glas med fod (K7)  */
        maalekolbe: 60, maalekolbe250: 110, kedel: 950, maaleglas50: 90, pufferglas: 40, baeger100: 50
    };
    Object.keys(MASSE).forEach(function (n) { TYPER[n].masse = MASSE[n]; });

    /* ----- Skalaklasser (M7) ---------------------------------------------
       »Samtlige dimser behoever ikke skalere op til rigtig stoerrelse. Det
       ville bare vaere skoert, hvis glas med maal ikke har en nogenlunde
       almindelig logik.« Altsaa: **det, man aflaeser et maal paa, skal have
       indbyrdes trovaerdige maal; alt andet skal bare vaere laesbart.**

       Foer stod den regel kun i et notat, og de eneste undtagelser i koden
       var `vindue` og `rund: false` - to flag, der siger, at noget ikke kan
       maales, men ikke hvorfor. Nu siger hver type det selv:

         maalt   maalene er UDLEDT af tegningen. _geometri.html regner
                 rumfang, vaeskehoejde og lysvej af indersiden og klager,
                 hvis de ikke passer. Det er glasudstyret, eleven aflaeser
                 et rumfang paa, og de seks er indbyrdes trovaerdige.
         iPlan   tegnet i sit plans maalestok, men ikke maalt. Ingen
                 aflaeser noget paa en varmeplade, men den skal se ud som
                 en varmeplade ved siden af et baegerglas. Det er den
                 klasse, personer og moebler faar, naar planerne kommer
                 (M8).
         fri     bevidst uden for skala, fordi det ellers ikke kan laeses
                 eller bruges. Et rigtigt termometer er tyndt og 30 cm
                 langt; tegnet i skala ville soejlen vaere en streg paa to
                 pixel. Hver af dem skal sige hvorfor i FRI_FORDI, saa den
                 staar som et valg og ikke som noget, vaerktoejet burde
                 have fanget.

       Tabellen skal naevne hver eneste type - _geometri.html klager over en,
       der mangler, saa en ny type ikke kan smutte ind uden at tage stilling.
       Den staar her og ikke i hver type af samme grund som MASSE: en
       klassifikation skal kunne laeses paa én gang. */
    var SKALAKLASSE = {
        /* Det, man aflaeser et rumfang paa */
        reagensglas: "maalt", baegerLille: "maalt", baegerStor: "maalt",
        bad: "maalt", kolbe: "maalt", maaleglas: "maalt",
        /* K7: gassen i maaleglasset paa hovedet aflaeses paa stregerne */
        gasglas: "maalt",
        /* K9: skaalen, morteren og tragten er omdrejningslegemer, og
           rumfanget er tegningens */
        morter: "maalt", petriskaal: "maalt", tragt: "maalt",

        /* Tegnet i forgrundens maalestok, men ikke maalt */
        flaske: "iPlan", draabeflaske: "iPlan", sproejteflaske: "iPlan",
        pulverglas: "iPlan", spatel: "iPlan", glasstav: "iPlan",
        stativ: "iPlan", stativ2: "iPlan", varmeplade: "iPlan", affaldsdunk: "iPlan",
        spatelboette: "iPlan", vandhane: "iPlan", koekkenrulle: "iPlan",
        vaegt: "iPlan", vejebaad: "iPlan", braender: "iPlan",
        podetraad: "iPlan", lampe: "iPlan", folie: "iPlan", prop: "iPlan",
        ophaeng: "iPlan",
        /* K7: en trykflaske paa 1 L og et pneumatisk kar paa 28 cm */
        trykflaske: "iPlan", kar: "iPlan",
        /* K9: pistillen, stativet og posen. Morteren, petriskaalen og
           tragten staar under maalt: ingen aflaeser dem, men deres rumfang
           ER udledt af tegningen, og saa skal det holdes fast */
        pistil: "iPlan", filterstativ: "iPlan", pose: "iPlan",

        /* Bevidst uden for skala */
        termometer: "fri", phmeter: "fri", kumme: "fri", vask: "fri",
        kurv: "fri", luge: "fri",
        /* K8 */
        buret: "fri",
        /* K10: plastlommen, luppen og draabeflasken af klar plast er tegnet
           i deres plans maalestok; draaben er stoerre end en draabe */
        draabeflaskeKlar: "iPlan", plastlomme: "iPlan", lup: "iPlan",
        draabe: "fri",
        /* P10: noeglen er 6 cm lang i forgrundens maalestok */
        noegle: "iPlan",
        /* Udstyret til praecise titreringer */
        maalekolbe: "maalt", maalekolbe250: "maalt", maaleglas50: "maalt", baeger100: "maalt", pufferglas: "iPlan", kedel: "fri", fuldpipette1: "fri",
        magnetroerer: "fri", fuldpipette10: "fri", fuldpipette25: "fri", phelektrode: "fri"
    };

    var FRI_FORDI = {
        termometer: "tegnet dobbelt så tykt og en tredjedel så langt som et rigtigt, så søjlen og tallet kan aflæses",
        phmeter: "som termometeret: displayet skal kunne læses ved siden af et glas",
        kumme: "håndvasken fylder et hjørne af bordpladen og ikke en hel væg",
        vask: "håndvasken fylder et hjørne af bordpladen og ikke en hel væg",
        kurv: "kurven til snavset udstyr skal kunne stå på bordpladen ved siden af glassene",
        luge: "lugen er et hul i væggen mellem to rum, tegnet efter det, den skal kunne sende igennem",
        buret: "en rigtig buret er 75 cm høj, og skalaen alene er over en halv meter; den er tegnet i sin rigtige bredde og knap en tredjedel af højden, og skalaen aflæses i zoomboblen",
        draabe: "en dråbe på 0,05 mL er 6 mm bred og ville være en prik på folien; den tegnes 3,2 gange så bred, så farven og bundfaldet kan ses (feltet omkring den er 8 x 5 cm)",
        magnetroerer: "den skal kunne stå på burettens fod med en kolbe under spidsen, så den er tegnet fladere end en rigtig",
        kedel: "en elkedel er 22 cm høj; den er tegnet mindre, så der er plads til resten af udstyret",
        fuldpipette1: "en fuldpipette på 1 mL er over 30 cm lang; den er tegnet i knap halv længde, så den kan hænge på skinnen",
        fuldpipette10: "en fuldpipette er 45 cm lang; den er tegnet i knap halv længde, så den kan hænge på skinnen",
        fuldpipette25: "en fuldpipette er over 50 cm lang; den er tegnet i knap halv længde, så den kan hænge på skinnen",
        phelektrode: "som pH-meteret: displayet skal kunne læses ved siden af et glas"
    };

    Object.keys(SKALAKLASSE).forEach(function (n) {
        if (TYPER[n]) {
            TYPER[n].skalaklasse = SKALAKLASSE[n];
            if (FRI_FORDI[n]) TYPER[n].friFordi = FRI_FORDI[n];
        }
    });

    /* ----- Pladserne i holderen (P10) -----------------------------------
       Holderen er det, man baerer med sig mellem rummene: seks pladser i
       en menu nederst i animationen (rum.js, side.js). Hver type fylder et
       antal af dem, og det er et tal HER og ikke en regel i koden - det er
       din beskrivelse 19. september: »En stor kolbe fylder fire pladser,
       så man ikke kan slæbe et helt laboratorium med sig.«

       Tallene er omtrent fodaftrykket paa en bordplade: det smalle (et
       reagensglas, et pulverglas, en draabeflaske og vaerktoejet) er én
       plads, det, der er to-tre gange saa bredt eller hoejt (et lille
       baegerglas, en flaske, maaleglasset, en petriskaal), to, og det
       store (kolben og det store baegerglas) fire. Det, der staar fast,
       kommer aldrig i holderen og har ingen post. En type uden post
       fylder én (et forsoegs egen type). */
    var FYLDER = {
        reagensglas: 1, pulverglas: 1, draabeflaske: 1, draabeflaskeKlar: 1,
        spatel: 1, glasstav: 1, termometer: 1, phmeter: 1, podetraad: 1,
        pistil: 1, prop: 1, vejebaad: 1, lup: 1, noegle: 1,
        baegerLille: 2, flaske: 2, maaleglas: 2, gasglas: 2, petriskaal: 2,
        koekkenrulle: 2, folie: 2,
        sproejteflaske: 3, morter: 3, pose: 3,
        kolbe: 4, baegerStor: 4,
        maalekolbe: 3, maalekolbe250: 4, kedel: 4, maaleglas50: 2, baeger100: 1, pufferglas: 1, fuldpipette1: 1, fuldpipette10: 1, fuldpipette25: 1, phelektrode: 1
    };
    Object.keys(FYLDER).forEach(function (n) { if (TYPER[n]) TYPER[n].fylder = FYLDER[n]; });

    /* Sprites registreres, saa NK.Sprites.start() henter dem */
    Object.keys(TYPER).forEach(function (navn) {
        var t = TYPER[navn];
        t.navn = navn;
        t.kan = t.kan || {};
        if (t.sprite && t.fil) NK.Sprites.tilfoej(t.sprite, { fil: t.fil, b: t.b, h: t.h });
    });
    NK.Sprites.tilfoej("haand", { fil: "haand.svg", b: 96, h: 84 });
    NK.Sprites.tilfoej("lup", { fil: "lup.svg", b: 40, h: 40 });
    /* Kost og fejeblad til laereren, naar et glas er knust; trefoden til braenderen */
    NK.Sprites.tilfoej("kost", { fil: "kost.svg", b: 130, h: 56 });
    NK.Sprites.tilfoej("fejeblad", { fil: "fejeblad.svg", b: 120, h: 54 });
    /* K6: sprayflasken med natriumthiosulfat, som laereren uskadeliggoer
       brom paa bordet med, foer han toerrer op (den gamle sc2.6's sprite,
       halv stoerrelse: dysen sidder i (1,5; 9) og peger mod venstre) */
    NK.Sprites.tilfoej("spray", { fil: "sprayflaske.svg", b: 32, h: 70 });
    NK.Sprites.tilfoej("trefod", { fil: "trefod.svg", b: 70, h: 100 });
    /* K9: brandtaeppet, Kemichael kaster over ilden (den gamle sc6.9's;
       toppens midte, ankeret, er (75, 6)) */
    NK.Sprites.tilfoej("brandtaeppe", { fil: "brandtaeppe.svg", b: 150, h: 100 });

    /* Det, der er af glas, knuses, hvis det tabes paa gulvet eller
       rystes ekstremt voldsomt */
    ["reagensglas", "baegerLille", "baegerStor", "kolbe", "maaleglas", "flaske", "glasstav", "termometer", "phmeter",
        "maalekolbe", "maalekolbe250", "maaleglas50", "baeger100", "pufferglas", "fuldpipette1", "fuldpipette10", "fuldpipette25", "phelektrode"].forEach(function (n) { TYPER[n].glas = true; });

    /* ----- Udstyr i mindre maalestok ---------------------------------------
       En genstand i opstillingen kan faa en skala, og saa bruger den en
       skaleret udgave af sin type. Det er et rent tegnemaal: rumfanget
       (maks), lysvejen, massen og temperaturen er de samme, saa kemien er
       uaendret. Et bægerglas i halv stoerrelse er stadig et 100 mL
       bægerglas, og vaesken staar lige saa hoejt i det. Derfor ganges
       mlPrAreal med skala², saa den mindre inderside svarer til de samme mL.

       Nye maal i en type skal skrives ind i listerne herunder, ellers
       bliver de ikke skaleret med. */
    var SKALA_TAL = ["b", "h", "hulY", "bundY", "laengde", "traefBund", "ror", "linseR", "skaft", "rand", "strimmel"];
    var SKALA_PUNKTER = ["anker", "tud", "ske", "flammePunkt", "valgtMaerke", "knap", "lampe"];
    var SKALA_REKTER = ["etiket", "maerkeFelt", "display", "skilt"];

    function skaleret(t, k) {
        if (!(k > 0) || k === 1) return t;
        var ud = {}, n;
        for (n in t) if (Object.prototype.hasOwnProperty.call(t, n)) ud[n] = t[n];
        SKALA_TAL.forEach(function (f) { if (typeof t[f] === "number") ud[f] = t[f] * k; });
        SKALA_PUNKTER.forEach(function (f) { if (t[f]) ud[f] = { x: t[f].x * k, y: t[f].y * k, v: t[f].v }; });
        SKALA_REKTER.forEach(function (f) { if (t[f]) ud[f] = { x: t[f].x * k, y: t[f].y * k, b: t[f].b * k, h: t[f].h * k }; });
        if (t.pulverfelt) ud.pulverfelt = { x0: t.pulverfelt.x0 * k, x1: t.pulverfelt.x1 * k, y: t.pulverfelt.y * k, top: t.pulverfelt.top * k };
        if (t.plade) ud.plade = { x0: t.plade.x0 * k, x1: t.plade.x1 * k, y: t.plade.y * k };
        if (t.hoved) ud.hoved = { b: t.hoved.b * k, h: t.hoved.h * k };
        if (t.huller) ud.huller = t.huller.map(function (x) { return x * k; });
        if (t.indre) ud.indre = t.indre.map(function (q) { return { x: q.x * k, y: q.y * k }; });
        if (typeof t.mlPrAreal === "number") ud.mlPrAreal = t.mlPrAreal * k * k;
        if (t.omrids) ud.omrids = function (ctx) { ctx.save(); ctx.scale(k, k); t.omrids(ctx); ctx.restore(); };
        ud.skala = k;
        ud.grund = t;
        return ud;
    }

    /* ----- Glassets geometri ------------------------------------------------
       Alt glasudstyr er omdrejningslegemer: en silhuet, drejet om sin egen
       lodrette akse. Derfor er baade rumfanget og lysvejen givet af den
       tegnede inderside og ét tal - hvor mange tegneenheder der gaar paa en
       centimeter. De behoever ikke staa som frie tal, der kan komme til at
       modsige hinanden og tegningen.

         rumfang   V = integral pi (w/2)^2 dy / SKALA^3
         lysvej    w / SKALA, altsaa indersidens bredde i cm

       SKALA er sat, saa reagensglassets inderside bliver 1,6 cm bred, som
       et rigtigt 16 mm reagensglas. Det er det udstyr, der er tegnet mest
       trofast, og alt andet maales mod det.

       Et udstyr, der ikke er et omdrejningslegeme (vejebaaden er en
       rektangulaer skaal), saettes med rund: false og maales ikke. */
    var SKALA = 10.7;

    /* Indersidens venstre og hoejre side ved hoejden y, eller null */
    function kanter(poly, y) {
        var xs = [], i, a, b;
        for (i = 0; i < poly.length; i++) {
            a = poly[i];
            b = poly[(i + 1) % poly.length];
            if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
                xs.push(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x));
            }
        }
        if (xs.length < 2) return null;
        return { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs) };
    }

    /* Indersidens bredde ved hoejden y */
    function bredde(poly, y) {
        var k = kanter(poly, y);
        return k ? k.x1 - k.x0 : 0;
    }

    var husketMaal = {};

    /* { V, A, wMid, wMax, h } i tegneenheder, plus V_mL og vejlaengde_cm */
    function maal(t) {
        if (!t.indre) return null;
        if (husketMaal[t.navn]) return husketMaal[t.navn];
        var ys = t.indre.map(function (p) { return p.y; });
        var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        var n = 400, dy = (y1 - y0) / n, V = 0, A = 0, wSum = 0, wN = 0, wMax = 0, i, y, w;
        for (i = 0; i < n; i++) {
            y = y0 + dy * (i + 0.5);
            w = bredde(t.indre, y);
            V += Math.PI * w * w / 4 * dy;
            A += w * dy;
            if (w > 0.5) { wSum += w; wN++; if (w > wMax) wMax = w; }
        }
        var m = {
            V: V, A: A, h: y1 - y0,
            wMid: wN ? wSum / wN : 0, wMax: wMax,
            V_mL: V / (SKALA * SKALA * SKALA),
            vej_cm: (wN ? wSum / wN : 0) / SKALA
        };
        husketMaal[t.navn] = m;
        return m;
    }

    /* Lysvejen, som geometrien giver den, i reagensglas-enheder.
       Bruges ikke af tegningen endnu: den staar som tal i typerne, saa en
       aendring af farvedybden er en beslutning og ikke en bivirkning. */
    /* Dæmpningen af lysvejen. Den rene geometri giver et 600 mL bægerglas
       en vej paa 5,6 reagensglas, og saa staar en almindelig skoleopløsning
       naesten sort i det. Det er fysisk rigtigt - saadan ser den ogsaa ud i
       virkeligheden - men en animation skal kunne aflaeses. Vejen trykkes
       derfor sammen mod reagensglassets:

           vej = 1 + (geometri - 1) * DAEMPNING

       0,45 er valgt, fordi den rammer de haandsatte tal, bordene blev
       bygget med (baegerglas 2,0 og 3,0), naesten praecist. Det er den
       eneste knap paa farvedybden: skru paa den ene og faa hele
       laboratoriet med, i stedet for syv frie tal, der kan komme til at
       modsige hinanden. */
    var LYSVEJ_DAEMPNING = 0.45;

    /* Reagensglassets inderside i cm. Den er baade det, SKALA er sat
       efter, og den enhed, lysvejen maales i: vejlaengde 1 betyder vejen
       gennem et reagensglas. */
    var REF_CM = 1.6;

    function lysvej(t) {
        var m = maal(t);
        if (!m || t.rund === false) return t.vejlaengde || 1;
        return 1 + (m.vej_cm / REF_CM - 1) * LYSVEJ_DAEMPNING;
    }

    /* ----- Udstyr i en anden stoerrelse ------------------------------------
       skaleret er et tegnemaal: rumfang og lysvej staar fast. I en rigtig
       mindre udgave af et glas foelger de tegningen, som de goer for
       typerne selv (samme SKALA): et reagensglas, der rummer to
       tredjedele, er (2/3)^(1/3) = 87 % saa stort i hver retning, og lyset
       gaar gennem en smallere vaeske. Bruges af en opstilling med
       rumfangFoelger: true ved siden af skala (F33, sb2.4's reagensglas). */
    function mindre(t, k) {
        var ud = skaleret(t, k);
        if (ud === t) return t;
        if (t.maks && t.indre && !t.vindue && t.rund !== false && t.mlPrAreal) {
            ud.maks = t.maks * k * k * k;
            ud.mlPrAreal = t.mlPrAreal / k;       /* areal k², rumfang k³ */
        }
        if (t.indre && t.rund !== false) ud.vejlaengde = 1 + (k * maal(t).vej_cm / REF_CM - 1) * LYSVEJ_DAEMPNING;
        ud.rumfangFoelger = true;
        return ud;
    }

    /* ----- Undervejs mellem to planer (M8) ---------------------------------
       Det, der krydser et plan, skal skalere undervejs. Her er skalaen et
       RENT tegnemaal: det er det samme glas med det samme rumfang, den
       samme vaeske og den samme masse - kun tegnet mindre, fordi det er
       laengere vaek. Derfor `skaleret` og ikke `mindre`, og derfor peger
       `grund` paa hviletypen, saa rumfanget og lysvejen stadig regnes af
       den og ikke af den formindskede tegning.

       Tallet rundes til hundrededele, og udgaverne huskes: ellers ville
       hver eneste ramme lave en ny type og et nyt saet streger. */
    var husketPlan = {};

    function iPlan(t, k) {
        k = Math.round(NK.klamp(k, 0.05, 1) * 100) / 100;
        if (k >= 1) return t;
        var noegle = (t.navn || "?") + "|" + (t.skala || 1) + "|" + k;
        if (husketPlan[noegle]) return husketPlan[noegle];
        var ud = skaleret(t, k);
        ud.skala = (t.skala || 1) * k;   /* stregerne og traefningen maales i den */
        ud.grund = t;                    /* rumfanget og lysvejen er hviletypens */
        delete ud.rumfangFoelger;
        husketPlan[noegle] = ud;
        return ud;
    }

    /* ----- Lysvejen ovenfra -------------------------------------------------
       Ses der NED i et glas, gaar lyset gennem vaeskens dybde og ikke
       gennem glassets bredde. Det er ikke en detalje. Fortyndes et glas
       til det dobbelte rumfang, halveres koncentrationen, men dybden
       fordobles, og de to ophaever hinanden: et farvestof, der bare bliver
       fortyndet, staar praecis lige saa kraftigt ovenfra. Bliver
       blandingen alligevel lysere, er der blevet faerre farvede
       molekyler - og saa har ligevaegten flyttet sig. Det er hele pointen
       i en fortyndingsproeve, og den kan kun ses ovenfra.

       Dybden maales paa tegningen paa samme maade som inddelingen:
       overfladen ved V mL er NK.vaeskeNiveau af indersiden, og bunden er
       indersidens laveste punkt. Saa kan vejen ovenfra ikke komme til at
       modsige hverken stregerne eller den vaeske, tegning.js tegner, og
       den passer af sig selv til enhver form - ogsaa kolben, der er
       bredest forneden.

       Her daempes der IKKE. Daempningen fra siden trykker vejen mod 1, og
       den ville braekke det hele: en ren fortynding ville aendre farven
       ovenfra, og saa var proeven ingenting vaerd. Vejen ovenfra er et
       forhold mellem to laengder, og det forhold skal staa. */
    function vejOvenfra(t, V) {
        /* Maalene er de samme i mindre maalestok (se skaleret) - medmindre
           rumfanget foelger tegningen (mindre), saa er det dens egne */
        var g = t.rumfangFoelger ? t : (t.grund || t);
        if (!g.indre || !g.mlPrAreal || !(V > 0)) return 0;
        var bund = -Infinity;
        for (var i = 0; i < g.indre.length; i++) bund = Math.max(bund, g.indre[i].y);
        var top = NK.vaeskeNiveau(g.indre, V * g.mlPrAreal);
        return Math.max(0, bund - top) / SKALA / REF_CM;
    }

    /* ----- Inddelingen -----------------------------------------------------
       En streg for V mL staar i den hoejde, vaesken naar op til, naar der
       er V mL i glasset. Den regnes paa samme maade, som tegning.js tegner
       vaesken: arealet af indersiden under stregen er V * mlPrAreal
       (NK.vaeskeNiveau). Saa passer stregerne altid til det, motoren
       regner, ogsaa hvis maks eller tegningen aendres, og aflaeser eleven
       100 mL, er der 100 mL. Giver [{ mL, y, x0, x1, tal }] i spritets
       koordinater (typens skala er regnet med); tal: stregen har et tal. */
    var husketStreger = {};

    function streger(t) {
        var s = t.streger;
        if (!s || !t.indre || !t.mlPrAreal || !t.maks) return [];
        var noegle = t.navn + "|" + (t.skala || 1);
        if (husketStreger[noegle]) return husketStreger[noegle];
        var k = t.skala || 1, ud = [];
        var til = s.til || Math.floor(t.maks * 0.85 / s.hver) * s.hver;
        var trin = s.smaa || s.hver;
        for (var n = 1; n * trin <= til + 1e-9; n++) {
            var V = n * trin;
            var y = NK.vaeskeNiveau(t.indre, V * t.mlPrAreal);
            var kant = kanter(t.indre, y) || { x0: 0, x1: t.b };
            var tal = Math.abs(V / s.hver - Math.round(V / s.hver)) < 1e-6;
            var L = (tal ? s.lang : (s.kort || s.lang)) * k;
            var x0 = s.x !== undefined ? s.x * k : kant.x1 - s.luft * k - L;
            ud.push({ mL: V, y: y, x0: x0, x1: x0 + L, tal: tal });
        }
        husketStreger[noegle] = ud;
        return ud;
    }

    /* ----- Maalene udledes af tegningen -------------------------------------
       mlPrAreal og vejlaengde stod foer som frie tal i hver type. De
       beskriver begge den samme tegnede form, saa de kan udledes af den, og
       saa kan de ikke komme til at modsige hverken tegningen eller
       hinanden. mlPrAreal saettes, saa vaesken staar praecis til kanten ved
       maks, og vejlaengden af indersidens bredde.

       En beholder med vindue: true er undtaget for rumfangets vedkommende:
       flasker og pulverglas har en etiket over det meste af sig, saa den
       tegnede inderside er et kig ind i beholderen og ikke hele dens rum.
       Deres maks staar derfor stadig som et tal. */
    Object.keys(TYPER).forEach(function (navn) {
        var t = TYPER[navn];
        if (!t.indre || !t.maks) return;
        var m = maal(t);
        if (!t.vindue && t.rund !== false) t.mlPrAreal = m.A / t.maks;
        if (t.rund !== false) t.vejlaengde = lysvej(t);
    });

    /* ----- Navnet i ubestemt form (M26) ----------------------------------
       En genstand har to navne. `titel` staar i BESTEMT form, fordi den
       indgaar i saetninger: »Træk kolben væk«, »Måleglasset er tomt«.
       Overskriften over det valgte glas og navnet under zoomboblen er
       derimod etiketter og ikke saetninger, og en etiket staar i UBESTEMT
       form: »Måleglas«, »Flaske med KI«. Typen kender begge former.

       En posts titel begynder naesten altid med typens bestemte form
       (»flasken med KI«, »pulverglasset med NaCl«), og saa byttes den
       foerste del ud med typens ubestemte. Passer titlen ikke i moenstret
       - »glasset med magnesium«, »isbadet« - skriver posten selv sin
       `overskrift`. Oevelsestjekket klager, hvis en overskrift er blevet
       staaende i bestemt form. */
    function overskriftAf(titel, t, egen) {
        if (egen) return egen;
        if (!titel) return titel;
        var ub = t && t.overskrift;
        if (!ub || !t.titel) return titel;
        if (titel === t.titel) return ub;
        if (titel.indexOf(t.titel) === 0) return ub + titel.slice(t.titel.length);
        return titel;
    }

    /* M5: et ophaeng med n klemmer. Klemmernes x staar i kroge, og
       skinnen er kant + (n - 1) * afstand + kant lang. */
    function ophaengMed(t, n, afstand) {
        n = Math.max(1, Math.round(n || t.pladser || 3));
        var a = afstand > 0 ? afstand : t.afstand, kant = Math.min(t.kant, a / 2 + 1);
        var ud = {}, k;
        for (k in t) if (Object.prototype.hasOwnProperty.call(t, k)) ud[k] = t[k];
        ud.pladser = n;
        ud.afstand = a;
        ud.kant = kant;
        ud.kroge = [];
        for (var i = 0; i < n; i++) ud.kroge.push(kant + i * a);
        ud.b = 2 * kant + (n - 1) * a;
        return ud;
    }

    /* K10: plastlommen med et skema paa soejler x raekker. Cellerne er
       et felts b og h (typen draabe, i samme skala som lommen), og lommen
       er hovedet plus cellerne plus randen og hulstrimlen. papir er det
       sorte papirs rektangel og skema cellernes, begge i lommens egne
       koordinater. */
    function lommeMed(t, soejler, raekker) {
        var ud = {}, n;
        for (n in t) if (Object.prototype.hasOwnProperty.call(t, n)) ud[n] = t[n];
        var k = t.skala || 1, fe = TYPER.draabe;
        var cb = fe.b * k, ch = fe.h * k;
        ud.soejler = Math.max(1, soejler || 1);
        ud.raekker = Math.max(1, raekker || 1);
        ud.celle = { b: cb, h: ch };
        var x0 = t.strimmel + t.rand, y0 = t.rand;
        ud.skema = { x0: x0 + t.hoved.b, y0: y0 + t.hoved.h, x1: x0 + t.hoved.b + ud.soejler * cb, y1: y0 + t.hoved.h + ud.raekker * ch };
        ud.papir = { x0: x0, y0: y0, x1: ud.skema.x1, y1: ud.skema.y1 };
        ud.b = ud.papir.x1 + t.rand;
        ud.h = ud.papir.y1 + t.rand;
        return ud;
    }

    NK.Udstyr = {
        TYPER: TYPER,
        ophaeng: ophaengMed,
        lomme: lommeMed,
        overskrift: overskriftAf,
        HAAND_ANKER: { x: 40, y: 46 },
        SKALA: SKALA,
        /* M7: de tre skalaklasser, som _geometri.html og tjek.js læser */
        KLASSER: ["maalt", "iPlan", "fri"],
        REF_CM: REF_CM,
        maal: maal,
        streger: streger,
        kanter: kanter,
        lysvej: lysvej,
        vejOvenfra: vejOvenfra,
        skaleret: skaleret,
        mindre: mindre,
        /* M8: den samme genstand tegnet i et andet plan */
        iPlan: iPlan,
        /* P10: hvor mange af holderens pladser typen fylder (FYLDER) */
        FYLDER: FYLDER,
        fylder: function (t) {
            if (!t) return 1;
            if (typeof t.fylder === "number") return t.fylder;
            if (t.grund && typeof t.grund.fylder === "number") return t.grund.fylder;
            return 1;
        },

        type: function (navn) {
            if (!TYPER[navn]) throw new Error("ukendt udstyr: " + navn);
            return TYPER[navn];
        },

        /* Et forsoeg kan tilfoeje sit eget udstyr (med egne sprites) */
        tilfoej: function (navn, t) {
            t.navn = navn;
            t.kan = t.kan || {};
            if (t.sprite && t.fil) NK.Sprites.tilfoej(t.sprite, { fil: t.fil, b: t.b, h: t.h, mappe: t.mappe });
            TYPER[navn] = t;
            return t;
        }
    };
}());
