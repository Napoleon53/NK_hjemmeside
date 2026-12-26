/* =====================================================================
   opstilling.js - bordet i sc2.7

   Stofferne, reaktionerne og PbI2's oploselighed staar i den faelles
   tabel ../../../laboratoriet/js/stoftabel.js. Her vaelges kun, hvad der
   staar paa bordet. Kemien i forsoeget er:

       Pb²⁺(aq) + 2 I⁻(aq)  ⇌  PbI₂(s)

   med oploselighedsproduktet K(T), der stiger kraftigt med temperaturen
   (ΔH og ΔCp i stoftabellen): 0,044 / 0,069 / 0,41 g PbI2 pr. 100 mL ved
   0 / 20 / 100 °C. Eleven henter 100 mL vand ved hanen i maaleglasset
   (M27), afvejer ca. 0,100 g Pb(NO3)2 og samme masse KI,
   haelder dem i vandet, varmer bundfaldet i oploesning og noterer
   temperaturen, naar de foerste krystaller kommer igen. Tre gange, med ca.
   0,050 g mere af hvert stof hver gang: ca. 52, 70 og 83 °C.

   M(Pb(NO3)2) = 331,2 g/mol er naesten 2 · M(KI) = 332 g/mol, saa samme
   masse giver forholdet 1 : 2 - det, faeldningen skal bruge.

   Afvejningen er som i den gamle sc2.7 (din beslutning): en spatelspids
   er 0,038-0,062 g, forskellig hver gang (spatelGram paa pulverglassene),
   og en tom spatel tager 0,004-0,016 g af igen fra vejebaaden (spatelGram
   paa den). Vaegten viser tre decimaler og er tareret med vejebaaden fra
   start. Hvilke masser der maa haeldes i, er forsoegets regel (js/app.js,
   NK.MAALING.regel): foerste gang 0,090-0,110 g Pb(NO3)2, derefter
   0,040-0,060 g, og KI samme masse som Pb(NO3)2, hoejst 0,010 g fra.

   Varmepladen har en magnetomroerer (kan.omroerer, hoejre knap) og en
   effekt paa 1100 W: 100 mL vand stiger 2,6 °C i sekundet, som i den
   gamle, og pladen er varm i 2,2 s efter, at der er slukket (traeghed).
   Afkoelingen mod stuen har motorens tidskonstant (40 s).
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    function opl(V, mM) { return { V: V, T: 20, mM: mM }; }

    /* Pulverglassene er halvanden gang saa store som motorens (F73), saa
       formlen og faremaerkerne kan laeses. Paa etiketten staar kun formlen;
       navnet staar i panelet, naar glasset er valgt. */
    var PULVER_SKALA = 1.45;
    /* M8: en post, der gaar sin egen vej, skal sige hvorfor - som data og
       ikke kun i en kommentar, saa _geometri.html kan kraeve grunden */
    var PULVER_FORDI = "etiketten og faremærkerne på et 30 mL pulverglas kan ikke læses i forgrundens målestok (F73)";
    function pulver(navn, x, y, etiket, titel, stof, overskrift) {
        var u = {};
        u[stof] = 30000;
        return { navn: navn, type: "pulverglas", x: x, y: y, skala: PULVER_SKALA, skalaFordi: PULVER_FORDI, etiket: etiket, titel: titel,
                 overskrift: overskrift,
                 indhold: { V: 0, T: 20, umol: u }, pulverMaks: 30000,
                 spatelGram: SPATEL.spids };
    }

    /* M29 (din beslutning 21. september): hanen er motorens egen, i
       motorens egen stoerrelse. Den var en overgang tegnet halvanden gang
       saa stor, fordi maaleglasset er 216 hoejt og ikke kan staa i kummen
       under en tud, der sidder 126 enheder over foden. Men en rigtig
       vandhane ER ikke hoej nok til et 100 mL maaleglas, og en hane, der
       raekker op i hylden, goer rummet mindre kompakt og giver to
       stoerrelser af det samme udstyr i to forsoeg. F99 (din beslutning
       23. september): glasset har en fast plads ved hanen med aabningen
       under tuden, et slip giver ikke vand, og vandet kommer med »Fyld op
       til«. Maaleglasset er for hoejt til at staa paa kummens bund og
       saenkes ned i kummen, hvor det, der er nede i den, ikke tegnes
       (bord.js, hanePlads). Ingen skala paa hanen her. */

    /* Spatlen (som den gamle sc2.7's SPATEL): en spatelspids og det, en
       tom spatel tager af igen, i gram */
    var SPATEL = { spids: [0.038, 0.062], af: [0.004, 0.016] };
    NK.SPATEL = SPATEL;

    /* ----- Bordets maal (M31) ---------------------------------------
       Laboratoriet var 1040 x 650 som sb2.4's. Det er nu 760 x 580: det
       smalle format, escaperoommet skal bygges paa, proevet af paa et
       rigtigt forsoeg. Tallene staar her og skrives ind i NK.BORD_VALG
       fra dem, saa der kun er ét sted at rette. Zoomen staar ved
       BORD_VALG nederst. */
    var BREDDE = 760;
    var HOEJDE = 580;
    var BORD = 430;               /* bordpladens bagkant */
    var DYBDE = 64;               /* som foer: to raekker paa pladen */
    var FORREST = BORD + DYBDE;   /* forreste raekke, 494 */

    /* Det oeverste venstre hjoerne er zoomboblens (BOBLE).

       M31, DIN BESLUTNING 22. september: BOBLEN SKALERER IKKE MED BORDET.
       Den er en LAESEFLADE, og dens nytte maales i skaermpixels, inte i
       bordenheder - bliver bordet smallere, stiger zoomen, og saa kan den
       samme radius blive stoerre paa skaermen. Det eneste, radius koster i
       bordenheder, er hjoernet: kassen er 2R hoej plus 26 til navnet under,
       og det, der staar under den paa bordpladen, skal vaere lavere end
       BORD minus kassens underkant. Kassens top skal samtidig holde sig
       under loftet i 30, altsaa y >= R + 30.

       Maalt i dette bord (760 x 580, zoom 1,232 ved 1366 x 768):

       | R   | y   | kassen  | fri under | paa skaermen |
       |-----|-----|---------|-----------|--------------|
       | 100 | 130 |  30-256 | 174       | 246 px       |
       | 120 | 150 |  30-296 | 134       | 296 px       |
       | 125 | 155 |  30-306 | 124       | 308 px       |
       | 135 | 165 |  30-326 | 104       | 333 px       |

       120 er valgt, fordi det er den stoerste, der stadig lader
       AFFALDSDUNKEN (130 hoej) staa i hjoernet under boblen - over 120
       skal dunken ud paa midten af bordpladen, og en affaldsdunk hoerer i
       enden. Det giver 296 px mod 243 px i det gamle bord, altsaa en
       STOERRE boble end foer, i et smallere rum. Vaegten (62) gaar fri ved
       enhver af dem. */
    var BOBLE = { x: 146, y: 150 };
    var BOBLE_R = 120;
    var HYLDE = 230;
    /* Kemichaels plan bag bordet, som i sb2.4 (K3 prøver, om planet er
       generisk nok): halsen i 358, saa issen naar op under hylden. Hylden
       bliver i 230, og halsen bliver i 358, selv om bordpladen er rykket
       op: saa staar hans hoved praecis som foer i forhold til hylden, og
       det er lidt mindre af overkroppen, der er synlig over bordkanten.
       M8: stoerrelsen staar ét sted, NK.PLAN.bagBord i kerne.js, og
       opstillingen siger kun, hvilket plan han staar i. */
    var KEMICHAEL = { y: 358, skala: NK.PLAN.bagBord };

    NK.OPSTILLING = [
        /* ----- Bageste raekke (uden y, altsaa y = BORD) -----------------
           Venstre ende: dunken til tungmetalaffald og vaegten med
           vejebaaden, tareret fra start. De to staar under zoomboblen: den
           slutter i 296, bordpladen er 430, saa der er 134 at staa i, og
           dunken er 130 og vaegten 62. */
        { navn: "dunk", type: "affaldsdunk", x: 62, etiket: ["TUNGMETAL", "affald"], titel: "dunken til tungmetalaffald", overskrift: "dunk til tungmetalaffald" },
        { navn: "vaegt", type: "vaegt", p: { x: 130, y: BORD - 62, v: 0 }, decimaler: 3, tareret: true },
        { navn: "baad", type: "vejebaad", paa: "vaegt", x: 200, spatelGram: SPATEL.af, fyldGram: true },

        /* M31: maaleglasset er 220 hoejt og naar op i 210 - hoejere end
           hylden (230) og ind i boblens kasse, hvis det staar til venstre.
           Det staar derfor i det eneste stykke vaeg, der er frit hele
           vejen op: mellem boblen (slutter i 266) og hylden (begynder i
           530). */
        { navn: "maaleglas", type: "maaleglas", x: 330, haeldMl: 100 },

        /* Varmepladen med magnetomroerer og bægerglasset paa den. Et tryk
           fra maaleglasset giver hele dets indhold (modtager, haeldMl).
           Bægerglasset paa pladen naar op i 252 og skal derfor staa fri af
           hyldens braet (230-251): pladen slutter i 570, hylden begynder i
           530, men glasset staar midt paa pladen og naar kun til 516. */
        { navn: "plade", type: "varmeplade", p: { x: 390, y: BORD - 72, v: 0 }, effekt: 1100, traeghed: 2.2,
          kan: { omroerer: true }, titel: "varmepladen" },
        { navn: "baeger", type: "baegerLille", paa: "plade", x: 480, titel: "bægerglasset", modtager: 100 },

        /* M27: haandvasken i hoejre ende af bordet - kummen forrest i
           bordpladen og hanen bag den, hvor den bageste raekke staar.
           Typerne er motorens (F53, kumme og vandhane), saa det er data
           og ikke kode. Hanen er 170 hoej og naar op i 260, lige under
           hyldens braet. */
        { navn: "hane", type: "vandhane", x: 650,
          titel: "hanen med demineraliseret vand" },
        { navn: "vask", type: "kumme", x: 650, y: FORREST - 8, titel: "vasken" },

        /* ----- Hylden --------------------------------------------------
           De to pulverglas. Kaffen staar ved plakaten (BORD_VALG.kaffe).
           Koekkenrullen er flyttet ned paa bordpladen: den er 44 hoej og
           hoerer derfor i forreste raekke, og hylden er kort i et bord paa
           760. */
        pulver("pb", 560, HYLDE, "Pb(NO₃)₂", "glasset med bly(II)nitrat, Pb(NO₃)₂", "Pb(NO3)2(s)", "glas med bly(II)nitrat, Pb(NO₃)₂"),
        pulver("ki", 622, HYLDE, "KI", "glasset med kaliumiodid, KI", "KI(s)", "glas med kaliumiodid, KI"),

        /* ----- Ophaenget (M5) -------------------------------------------
           Spatlen og termometeret haenger paa et ophaeng paa vaeggen til
           hoejre for hanen, under hylden - fri af hanens haandtag og af
           feltet »Fyld op til«, som staar til venstre for glasset ved
           hanen (F99). Bordpladen er tom for vaerktoej. */
        { navn: "ophaeng", type: "ophaeng", p: { x: 708, y: 256, v: 0 }, pladser: 2 },

        /* ----- Forreste raekke (y = FORREST) ---------------------------
           Kurven til snavset udstyr og boetten med rene spatler til
           venstre (F44, F52) og koekkenrullen.
           F93's regel: forrest staar kun det, der er lavere end de 64
           enheders dybde, saa intet bagerst kan blive daekket. Kurven (50)
           og spatelboetten (74) er den gamle undtagelse - de to staar paa
           hver sin linje, saa de maa overlappe hinanden paa tegningen. */
        { navn: "kurv", type: "kurv", x: 58, y: FORREST, etiket: ["SNAVSET", "udstyr"] },
        { navn: "spatler", type: "spatelboette", x: 118, y: FORREST - 2 },
        { navn: "spatel", type: "spatel", ophaeng: "ophaeng", krog: 0 },
        { navn: "termometer", type: "termometer", ophaeng: "ophaeng", krog: 1 },
        { navn: "papir", type: "koekkenrulle", x: 560, y: FORREST }
    ];

    /* Scenen: tegnebordet 760 x 580 forneden i laerredet, en bordplade
       med dybde, zoomboblen i hjoernet og Kemichael bag bordet.
       Boblens skala: 1 mM giver 6 kugler (partikelRef), saa 0,3 mM Pb2+
       i et glas med 0,1 g Pb(NO3)2 giver to, og krystallen i bunden er
       Stof.gitter. Tilskuerionerne er K+ og NO3- (alt andet end de
       centrale). */
    /* ----- Bord og zoom (M19, M31) ---------------------------------------
       Zoom er laerredets bredde delt med bordets - eller hoejden delt med
       hoejden, hvis den binder foerst. Bordet var 1040 x 650 og staar nu i
       760 x 580. Maalt 21. september i Chromium:

       | vindue      | laerred    | 1040 x 650 | 760 x 580 |
       |-------------|------------|------------|-----------|
       | 1280 x 720  |  850 x 667 | 0,82       | 1,12      |
       | 1366 x 768  |  936 x 715 | 0,90       | 1,23      |
       | 1400 x 900  |  970 x 847 | 0,93       | 1,28      |
       | 1920 x 1080 | 1490 x 1027| 1,43       | 1,77      |

       580 er valgt, fordi det er dér, de to binder lige ved 1366 x 768
       (936 / 760 = 1,2316 og 715 / 580 = 1,2328): lavere hoejde giver
       ikke mere zoom, og hoejere giver mindre. Med en holdermenu (P10) paa
       72 px nederst falder laerredet til 643, og saa binder hoejden:
       643 / 580 = 1,11. Skal menuen vaere gratis ogsaa her, skal hoejden
       ned paa 520 - og det kan sc2.7 ikke (se nedenfor).

       520 I ET RUM, DER ER PLANLAGT TIL DET. Med hoejden i 520 ligger
       bordpladen i 370, og tre ting paa vaeggen skal flytte med (regnet
       efter 22. september, efter at et foerste, for pessimistisk regnestykke
       blev rettet):

         * Kemichaels hals staar i 358 og ville give 12 enheders overkrop
           over bordkanten mod 72 nu. Halsen skal op i ca. 298.
         * Hans hoved er ca. 128 hoejt, saa issen ville naa 170, og hylden
           i 230 ville skaere gennem den. Hylden skal op i ca. 165.
         * Boblens kasse slutter i 296, saa der er 74 fri under den mod 134
           nu: dunken (130) skal ud af hjoernet, eller boblen skal mindre.

       Intet af det er motorkode - det er tal i opstillingen. Plakaten og
       uret kan ogsaa flytte, og URET KAN SLUKKES HELT (`ur: false`), som
       et escaperoom sandsynligvis vil. Saa 520 med et inventory nederst er
       ikke en graense, det er et rumdesign: et rum, der er planlagt til
       520 fra begyndelsen, kan have baade fuld zoom og en holdermenu. Det,
       520 ikke kan, er at vaere sc2.7's vaeg trykket sammen.

       DET, DER KOSTEDE MEST: maaleglasset paa 220 skulle flyttes ud, hvor
       der hverken er hylde eller boble over det, og boblens radius skulle
       vejes op mod hjoernet (se BOBLE ovenfor - den skalerer IKKE med
       bordet). Den bageste raekke fylder nu
       kun 500 af de 760 (dunk 90, vaegt 140, maaleglas 44, plade 180,
       hane 70 med god luft imellem), og den forreste 366 plus
       koekkenrullen. (Siden M5 haenger spatlen og termometeret paa et
       ophaeng til hoejre for hanen, saa den forreste raekke er kurven,
       spatelboetten og koekkenrullen.)

       DET, DER IKKE KUNNE BLIVE VED: taleboblen er 355 bred, og der findes
       intet frit stykke vaeg saa bredt i et bord paa 760. Den ligger
       derfor hen over bordpladen, mens han taler, i stedet for paa fri
       vaeg som foer. Reglen er uaendret (F78), og et klik springer
       replikken som foer; selvtesten finder nu selv et frit punkt paa
       boblen i stedet for at regne med hjoernet. */
    NK.BORD_VALG = {
        bredde: BREDDE, hoejde: HOEJDE, bord: BORD, bordDybde: DYBDE, lodret: "bund",
        hylder: [
            { x0: 530, x1: 752, y: HYLDE }
        ],
        plakat: { x: 600, y: 40 },
        /* Hylden er kort i et bord paa 760, saa kaffekoppen faar sin plads
           skrevet i stedet for at blive sat af sig selv under plakaten
           (F58): dér ville den lande oven i KI-glasset. Uret saettes
           stadig af sig selv, over plakaten. */
        kaffe: { x: 700, y: HYLDE },
        bagBord: KEMICHAEL,
        boble: BOBLE, bobleR: BOBLE_R, bobleViger: true, bobleIndhold: 0.9, partikler: 6, partikelRef: 1,
        /* Bægerglasset staar paa en varmeplade og ser ud praecis som et
           koldt, naar det er varmt. Over 50 °C rykker haanden, og der
           skvulper ud, som i den gamle sc2.7 (K3, bord.js forVarm). */
        varmGraense: 50,
        tilskuere: { centrale: ["Pb2+", "I-", "PbI2(s)"] }
    };
}());
