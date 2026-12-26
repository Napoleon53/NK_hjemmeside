/* =====================================================================
   stof.js - stoffer, oploesninger og reaktioner

   En oploesning beskrives med stofmaengder i µmol og volumen i mL, saa
   µmol/mL er det samme som mM:
     { V, T, n: { stof: µmol, ... }, gas: { stof: µmol } }
   Fast stof (bundfald, pulver og metal) ligger i n med fase "s". Gas,
   der dannes, flyttes til gas, som bordet toemmer og viser som bobler.
   Vand er oploesningsmidlet (fase "l") og taelles ikke i n.

   Stofferne registreres med NK.Stof.def:
     NK.Stof.def("Cu2+", { formel: "Cu", q: 2, farve: { r: 60, g: 140, b: 220 }, k: 0.02 });
     formel     formlen uden ladning; ladningen bygges med ladningHaevet,
                saa ±1 bliver + og −, aldrig 1+ og 1−
     q          ladning
     fase       "aq" (standard), "s" fast, "l" vaeske (oploesningsmiddel),
                "g" gas
     farve, k   farven i oploesning og farvestyrken: absorbansen ved
                spektrets top pr. mM pr. vejlaengde (0 = farveloes)
     korn       fast stof, der tegnes som korn (pulver, metal)
     bunke      et materiale, der ogsaa i en vaeske ligger som den bunke,
                det er i en toer beholder (K9: chips i heptan er ikke
                seksten korn, tegning.js)
     daekke     hvor staerkt et bundfald farver vaesken, naar det
                hvirvler rundt, pr. µmol (standard 1). PbI2 er 6 (K3)
     glimmer    bundfaldet ses ogsaa som glinsende flager, der daler ned
                gennem vaesken (PbI2, »den gyldne regn«, K3)
     dHfort     fortyndingsvarme i kJ/mol (negativ = varmer), fx
                koncentreret svovlsyre
     indikator  { pKa, syre: farve|null, base: farve|null }: farven
                afhaenger af pH
     navn       dansk navn til beskeder. Et grundstof med mere end ét
                oxidationstrin faar det med - baade i ionen og i
                forbindelsen: »bly(II)ioner«, »bly(II)iodid«,
                »kobber(II)ioner«, »kobber(II)sulfat«, »jern(III)nitrat«
                (F87, F92). Et grundstof med kun ét (soelv, zink,
                magnesium, barium, natrium, kalium) faar intet tal, og
                grundstoffet selv hedder bare »bly« og »kobber«. Det er
                ogsaa det navn, Kemichael bruger, naar noget ryger i
                vasken - han siger ikke »sølv« om en oploesning
     solvent    { massefylde, farve }: stoffet er et oploesningsmiddel,
                der laegger sig som sin EGEN vaeskefase i glasset (M14).
                Skal have fase: "l". Vand er massefylde 1; hexan (0,66)
                laegger sig oeven paa. farve er fasens egen tone, naar
                der intet er oploest i den, og den staar HER og ikke i
                stoffets farve: en farve paa et stof, der ikke er fast,
                gaar ind i kuglefarvernes »taget«-liste og flytter rundt
                paa alle de farveloese ioners kugler (F83)
     sen        true: et farvet stof, der er kommet til senere. Farven
                gaar ikke ind i »taget«-listen, saa de aeldre ioners
                kugler beholder deres farver
     kugle      { r, g, b }: farven paa kuglen i zoomboblen, naar den ikke
                er stoffets farve (en indikator skifter jo farve)
     former     [navne]: en indikator, der findes baade fri og bundet. Der
                er saa lidt af den, at boblen kun viser den form, der er
                mest af - det er den, der giver opløsningen farve
     fordeling  { hexan: D }: fordelingstallet mellem vandet og den
                navngivne fase (M14), D = [stof]organisk/[stof]vandig ved
                ligevaegt. Uden en post er D = 0: stoffet bliver i
                vandet, og det er det rigtige for alle ioner. D = 32 og
                to lige store faser er de 97 % i den organiske fase, som
                den gamle sc6.8 regner med
     gram       stoffet maales i GRAM og ikke i mol (M13): chips, fedt,
                staaluld - bulkstof, der ikke har en molmasse, man kan
                regne med. Motoren taeller stadig i n, men enheden er
                mikrogram, og derfor saetter def selv M = 1: massen er
                n · M · 1e-6 som for alt andet, og tabellen skriver
                ingen falsk molmasse
     andele     { fedt: 0,34, "NaCl(s)": 0,013 }: stoffet er et
                MATERIALE, og dets masse er sammensat af de navngivne
                bestanddele plus en rest, der ingen navn har (M13). En
                bestanddel kan selv vaere et gram-stof (fedt) eller et
                almindeligt stof med molmasse (NaCl). Et materiale er
                ikke en partikel og vises ikke i zoomboblen
     toert      navnet paa stoffets TOERRE form (M13). Naar det sidste
                oploesningsmiddel er dampet bort, bliver det oploeste
                til den: fedt i hexan bliver til fedt(s) i petriskaalen.
                Kun gram-stoffer laeses for det, og massen er bevaret.
                Et stof uden toert bliver staaende, som det er - ioner
                har ingen toer form, foer nogen skriver saltet
     form       hvordan et fast stof ser ud, naar det ligger toert i en
                beholder (F94): "krystal" (standard, en sekskant) eller
                "flage" (en uregelmaessig flage - chips og andet, der
                ikke er krystallinsk). I en vaeske er formen uaendret
     bestanddel hvilken bestanddel stoffet ER i en massebalance (M13).
                fedt(s) har bestanddel "fedt", saa det toerre udtraek og
                det oploeste taelles som det samme fedt. Uden feltet er
                stoffet sin egen bestanddel
     damp       { r, g, b }: stoffet er FLYGTIGT, og det er dampens farve
                (K5). Et aabent glas med stoffet i sin oeverste fase
                damper, naar det staar i et stinkskab, der er slukket
                (bord.opdaterUdsugning). Br2 har den; ingen andre endnu
     stykker    fast stof i STYKKER - spaaner, traad, granulat - der
                bliver liggende i glasset, naar vaesken haeldes fra
                (K6). Kobberet i sc2.6 bliver i kolben, naar
                kobberbromidet haeldes over i reagensglassene; et
                bundfald og et pulver gaar med, som foer. Det gaelder en
                haeldning og et skvulp (B.udtag), ikke en toemning i
                affaldet (B.udtagAlt), for dér ryger det hele. Uden
                feltet er alt som foer. Cu(s) har det; ingen andre endnu
     genstand   stoffet er ÉN GENSTAND og ikke en maengde partikler:
                navnet paa den udstyrstype, det er (M20, »pulverglas«).
                I zoomboblen er det altid én stor kugle, der ikke taeller
                i loftet, og som hverken skubber de andre stoffer ud af
                boblen eller selv falder under bobleMindst (partikelTal).
                Glasset tegner typens sprite liggende paa bunden
                (tegning.js). Sammen med korn og stykker er det hverken
                uklarhed, bundfald eller noget, der haeldes fra. Uden
                feltet er alt som foer. pulverglas(s) har det
     metal      fast stof, der ER et metal: et gitter af ens atomer.
                I zoomboblen ligger det paa bunden som en krystal af
                ens kugler med formlen over, ligesom et bundfalds
                iongitter, i stedet for at svoemme rundt som kugler med
                »Cu« paa (K6). Uden feltet er et fast stof uden
                iongitter én kugle som foer. Cu(s) har det; ingen andre
                endnu
     model      stoffets MOLEKYLE, tegnet af atomer i zoomboblen i
                stedet for som én kugle med formlen paa (M10). Uden en
                model er partiklen en kugle som foer - og det er det
                rigtige for ioner og for de store molekyler, eleven ikke
                forventes at kende strukturen af (ascorbinsyre,
                indikatorer). Formen:
                  { kaede: 6 }                 en kaede af 6 C i zigzag
                  { kaede: 6, paa: { 1: "Br" } } med Br paa C nr. 1 (0-
                                               baseret) i stedet for et H
                  { kaede: 6, dobbelt: 0 }     dobbeltbinding mellem C 0 og 1
                  { atomer: [["O", 0, 0], ["H", -4.2, 4]],
                    bindinger: [[0, 1]] }      atomerne med lokale
                                               koordinater og bindingerne
                                               mellem dem
                  etiket: true                 stoffets formel skrives i
                                               midten af molekylet (Br₂,
                                               HBr); "under" skriver den
                                               under (H₃O⁺). Uden den staar
                                               der ingenting paa molekylet
                En kaede faar selv navngivne BINDINGSPLADSER - "0", "1",
                ... - lokale koordinater, der drejer med molekylet. Det
                er dem, en reaktion flytter et atom imellem, og de er
                grunden til, at substitutionen kan ses: Br sætter sig paa
                en plads, og det H, der sad der, gaar fri

   Reaktionerne registreres med NK.Stof.reaktion:
     { id, venstre: [[1, "Ag+"], [1, "Cl-"]], hoejre: [[1, "AgCl(s)"]], slags, K, fart, dH, betingelse }
     slags      "fuld"       loeber til den ene side er brugt op
                "ligevaegt"  indstiller sig efter K (mM-enheder)
                "faeld"      bundfald: K er oploselighedsproduktet (mM)
                "oploes"     fast stof paa venstre oploeses til hoejre
     fart       hastighed i 1/s
     dH         reaktionsvarme i kJ/mol (negativ = varmer op)
     betingelse fn(o) -> bool, fx koncentreret syre: konc(o, "HNO3") > 5000
     min        { stof: mM }: samme som betingelse, men som tabel
     dCp        varmekapaciteten af reaktionen i J/(mol·K): saa foelger ΔH
                selv temperaturen, ΔH(T) = ΔH + ΔCp·(T - 20 °C). Til en
                reaktion, hvis K ikke kan beskrives med ét ΔH fra 0 til
                100 °C (PbI2's oploselighed, K3)
     fartOploes { uden, med }: et bundfald, der oploeses igen, goer det
                med denne fart (1/s) uden og med omroering (magnetomroerer,
                glasstav, rystning). Uden den gaelder fart begge veje
     fartRoer   tillaeg til farten, mens der roeres (magnetomroerer eller
                glasstav, s.roer). 0 som standard: benzoesyren i
                kemiol_eddikesyre ligger naesten stille, til omroereren
                taendes
     fartRyst   tillaeg til farten pr. enhed rystning (M14): farten er
                fart + fartRyst · ryst, hvor ryst (0-1) kommer fra
                beholderens omgivelser. 0 som standard, saa en reaktion,
                der ikke naevner den, er uaendret
     fartLys    tillaeg til farten pr. enhed LYS (K5), paa samme form:
                fart + fartLys · lys, hvor lys (0-1) kommer fra
                beholderens omgivelser som rystningen. Det er
                drivkraften i en fotokemisk reaktion - sc6.8's
                substitution loeber, naar der falder lys paa glasset, og
                slet ikke i alufolien. En reaktion med fart: 0 og
                fartLys > 0 staar derfor helt stille i moerke, uden at
                nogen skal skrive en betingelse. 0 som standard
     fartKnus   tillaeg til farten pr. enhed KNUSNING (K9), paa samme
                form: fart + fartKnus · knus, hvor knus (0-1) kommer fra
                beholderens omgivelser - 1, mens en pistil knuser i
                morteren (bord.stoed). Det er formalingen i sc6.9:
                chips -> chipskrummer staar helt stille, til nogen
                knuser. 0 som standard
     toer       true: reaktionen loeber ogsaa uden vaeske (K9). Alle
                deltagerne skal vaere faste stoffer - formalingen sker i
                en toer morter, og uden feltet springer skridtReaktion en
                oploesning uden rumfang over, som den altid har gjort
     Ea         aktiveringsenergien i kJ/mol (K8): farten foelger
                temperaturen efter Arrhenius,
                  fart(T) = fart · exp(-Ea/R · (1/T - 1/293,15)),
                saa fart er farten ved 20 °C, og en reaktion, der ikke
                naevner Ea, er uaendret. Eksponenten begraenses til ±6 som
                van 't Hoff. Det er det, der goer staalulden i sc8.6 naesten
                uoploeselig i kold syre og faerdig paa et halvt minut paa
                varmepladen: Ea = 48 kJ/mol giver 25 gange saa hurtigt ved
                80 °C som ved 22 °C, den gamle sc8.6's to tal
     fase       hvilken vaeskefase reaktionen loeber i (M14): navnet paa
                et oploesningsmiddel, "vand" om vandfasen, eller "alle".
                Uden den afgoer stofferne det - en reaktion med en ion
                eller med oploesningsmidlet selv loeber kun i vandet, og
                en reaktion mellem neutrale molekyler loeber i begge.
                Staar den der, gaelder den ogsaa vandet (K5):
                substitutionen i sc6.8 har hexanen som reagens og loeber
                kun dér, hvor der ER hexan
     antaendes  true: reaktionen loeber ikke i en oploesning, men i et
                glas' GASRUM, naar det antaendes ved en flamme (K7,
                knaldgas). Alle udgangsstofferne skal vaere gasser. Den
                loeber til ende paa én gang (antaend), og energien er
                knaldet. fart: 0, saa den aldrig loeber i en vaeske
     brandbar   { stof: andel }: den mindste andel af al gassen, hvert
                udgangsstof skal have, for at blandingen kan antaendes
                (K7: 4 % H2 og 5 % O2 - det sidste giver ogsaa de oevre
                graenser, 95 % H2 i dioxygen og 75 % i luft)
     trinvis    true: liganderne saetter sig én ad gangen (K6). Ligevaegten
                er stadig én reaktion med alle ligander - det er kun
                zoomboblen, der viser trinene: midterpartiklen bliver,
                hvor den er, og liganderne kommer til den én efter én og
                saetter sig paa hver sin plads i produktets model. Uden
                feltet moedes alle udgangsstofferne i midten som foer
   For et bundfald ("faeld") gaelder K og ΔH OPLOESNINGEN, som i en tabel:
   K er oploselighedsproduktet, og ΔH er oploesningsvarmen (positiv, naar
   saltet bliver mere oploeseligt i varmen). Faeldningen afgiver derfor
   -ΔH.

   Redox skrives ikke som reaktioner, men som par med standardpotentiale:
     NK.Stof.par({ ox: "Cu2+", red: "Cu(s)", e: 2, E0: 0.34 });
   Reaktionen mellem to par afledes automatisk: den staerkeste oxidant
   (hoejest E0) oxiderer den svageste reduktant, naar reduktanten er et
   fast stof. Reaktionsvarmen foelger af forskellen i E0.

   Alle reaktioner koeres i NK.Stof.skridt(o, dt). Farven af en
   oploesning regnes som lysfiltre oven paa hinanden. pH regnes af H⁺,
   som syre-base-ligevaegtene (inkl. vandets autoprotolyse) holder
   ved lige.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var STOFFER = {};
    var REAKTIONER = [];
    var PAR = [];

    var VAND = { r: 200, g: 228, b: 245, a: 0.55 };
    var VARMEKAP = 4.18;   /* J pr. mL pr. K */

    function def(navn, e) {
        var s = {
            navn: navn,
            formel: e.formel || navn,
            q: e.q || 0,
            fase: e.fase || "aq",
            farve: e.farve || null,
            sen: !!e.sen,
            kugle: e.kugle || null,
            former: e.former || null,
            k: e.k || 0,
            dansk: e.navn || e.formel || navn,
            M: e.M || 0,
            korn: !!e.korn,
            bunke: !!e.bunke,
            daekke: e.daekke || 1,
            glimmer: !!e.glimmer,
            atomer: e.atomer || null,
            dHfort: e.dHfort || 0,
            /* cRef: koncentrationen (mM), som dHfort regnes fra (flaskens) */
            cRef: e.cRef || 0,
            /* fare: [{ over: mM (0 for faste stoffer), maerker: [...], sig: [...] }],
               det foerste trin, hvis koncentration er naaet, gaelder */
            fare: e.fare || null,
            /* kort: forkortelsen paa kuglen i zoomboblen (legenden viser det fulde navn) */
            kort: e.kort || null,
            indikator: e.indikator || null,
            /* flamme: farven, stoffet giver en flamme (flammeproeve) */
            flamme: e.flamme || null,
            /* solvent: stoffet er en vaeskefase for sig (M14) */
            solvent: e.solvent || null,
            /* fordeling: { fase: D } mellem vandet og en anden fase (M14) */
            fordeling: e.fordeling || null,
            /* gram: maengden maales i gram (M13). andele: materialets
               bestanddele som masseandele */
            gram: !!e.gram,
            andele: e.andele || null,
            toert: e.toert || null,
            bestanddel: e.bestanddel || null,
            form: e.form || null,
            /* model: molekylet tegnet af atomer i zoomboblen (M10) */
            model: e.model || null,
            /* damp: dampens farve - stoffet er flygtigt, og dampen ses,
               naar et slukket stinkskab lukker den ud (K5, bord.js) */
            damp: e.damp || null,
            /* stykker: fast stof, der bliver i glasset ved en haeldning
               (K6, beholder.js) */
            stykker: !!e.stykker,
            /* metal: et gitter af ens atomer i zoomboblen (K6, mikro.js) */
            metal: !!e.metal,
            /* stykke: et materiale ses i zoomboblen som et stykke af sig
               selv - kaeder med sine bestanddele (andele) imellem (K9,
               mikro.js STYKKET). Uden er et materiale usynligt i boblen */
            stykke: e.stykke || null,
            /* plet: farven paa den plet, stoffet efterlader paa bordet,
               naar en pyt med det er toerret op (K8, bord.js toerOp) */
            plet: e.plet || null,
            /* genstand: stoffet er én genstand (M20) - én stor kugle i
               boblen, typens sprite paa bunden af glasset */
            genstand: e.genstand || null
        };
        /* M13: et gram-stof taelles i mikrogram, saa massen (n · M · 1e-6)
           bliver rigtig uden en eneste undtagelse i regnestykket. M er 1
           pr. definition og saettes HER, saa ingen skriver en falsk
           molmasse i tabellen. */
        if (s.gram) s.M = 1;
        STOFFER[navn] = s;
        return s;
    }

    function stof(navn) {
        if (!STOFFER[navn]) throw new Error("ukendt stof: " + navn);
        return STOFFER[navn];
    }

    /* Indgaar stoffet i reaktionsbroeken? Fast stof, oploesningsmiddel og
       gas har aktivitet 1 (eller er vaek). */
    function iBroek(navn) {
        return stof(navn).fase === "aq";
    }

    /* Formlen, som den skrives paa skaermen: Cu²⁺, NO₃⁻, PbI₂ */
    function formel(navn, medFase) {
        var s = stof(navn);
        return s.formel + NK.ladningHaevet(s.q) + (medFase ? "(" + s.fase + ")" : "");
    }

    /* Vandets ionprodukt i mM²: 10⁻¹⁴ M² */
    var KW = 1e-8;

    function reaktion(rx) {
        rx.slags = rx.slags || "fuld";
        rx.fart = rx.fart === undefined ? 4 : rx.fart;
        rx.fartRyst = rx.fartRyst || 0;
        rx.fartLys = rx.fartLys || 0;
        rx.fartKnus = rx.fartKnus || 0;
        rx.fartRoer = rx.fartRoer || 0;
        rx.dH = rx.dH || 0;
        /* K9: en toer reaktion er kun for faste stoffer. Siger den det om
           andet, er det en fejl i tabellen og ikke noget, der skal
           gaettes paa - saa loeber den kun i en vaeske som alle andre */
        if (rx.toer && !rx.venstre.concat(rx.hoejre).every(function (l) { var st = STOFFER[l[1]]; return st && st.fase === "s"; })) {
            if (window.console) console.warn("laboratoriet: reaktionen " + rx.id + " er ikke kun faste stoffer og kan ikke vaere toer");
            rx.toer = false;
        }
        if (rx.min && !rx.betingelse) {
            rx.betingelse = function (o) {
                for (var s in rx.min) if (Object.prototype.hasOwnProperty.call(rx.min, s) && konc(o, s) < rx.min[s]) return false;
                return true;
            };
        }
        REAKTIONER.push(rx);
        /* En syres dissociation HA ⇌ H⁺ + A⁻ faar automatisk sin udgave med
           base: HA + OH⁻ ⇌ A⁻ + H₂O, K = Ka/Kw. Ellers ville H⁺ vaere saa
           faa, at neutralisationen af en svag syre sneg sig frem. */
        var giverH = rx.slags === "ligevaegt" && !rx.afledt && rx.hoejre.some(function (l) { return l[1] === "H+" && l[0] === 1; }) && !rx.venstre.some(function (l) { return l[1] === "H2O"; });
        if (giverH) {
            reaktion({
                id: rx.id + "_base",
                venstre: rx.venstre.concat([[1, "OH-"]]),
                hoejre: rx.hoejre.filter(function (l) { return l[1] !== "H+"; }).concat([[1, "H2O"]]),
                slags: "ligevaegt", K: rx.K / KW, fart: rx.fart, fartRyst: rx.fartRyst, fartLys: rx.fartLys, dH: (rx.dH || 0) - 57, afledt: true
            });
        }
        return rx;
    }

    function gcd(a, b) { return b ? gcd(b, a % b) : a; }

    /* Et redoxpar: ox + e·e⁻ -> red. oxKoef/redKoef, hvis der er flere
       end én af hver (2 H⁺ + 2 e⁻ -> H₂). */
    function par(p) {
        p.oxKoef = p.oxKoef || 1;
        p.redKoef = p.redKoef || 1;
        PAR.forEach(function (q) { afledRedox(p, q); });
        PAR.push(p);
        return p;
    }

    /* Reaktionen mellem to par: oxidanten i det hoejeste par oxiderer
       reduktanten i det laveste, hvis reduktanten er fast stof (metal). */
    function afledRedox(a, b) {
        var hoej = a.E0 >= b.E0 ? a : b, lav = a.E0 >= b.E0 ? b : a;
        var dE = hoej.E0 - lav.E0;
        if (dE < 0.05) return;
        if (stof(lav.red).fase !== "s") return;
        var L = hoej.e * lav.e / gcd(hoej.e, lav.e);
        var kh = L / hoej.e, kl = L / lav.e;
        reaktion({
            id: "redox_" + hoej.ox + "_" + lav.red,
            venstre: [[kh * hoej.oxKoef, hoej.ox], [kl * lav.redKoef, lav.red]],
            hoejre: [[kh * hoej.redKoef, hoej.red], [kl * lav.oxKoef, lav.ox]],
            slags: "fuld",
            fart: NK.klamp(dE * 1.2, 0.15, 3),
            dH: -dE * L * 96.5,
            redox: true
        });
    }

    /* ----- Regnskab -------------------------------------------------------- */
    function regnskab(side) {
        var atomer = {}, q = 0;
        side.forEach(function (led) {
            var s = stof(led[1]);
            var f = s.atomer || {};
            for (var a in f) if (Object.prototype.hasOwnProperty.call(f, a)) atomer[a] = (atomer[a] || 0) + led[0] * f[a];
            q += led[0] * s.q;
        });
        return { atomer: atomer, q: q };
    }

    /* Er ladningen afstemt? (Atomerne kun, hvis stofferne har atomer) */
    function afstemt(rx) {
        var v = regnskab(rx.venstre), h = regnskab(rx.hoejre);
        if (v.q !== h.q) return false;
        var ok = true;
        Object.keys(v.atomer).concat(Object.keys(h.atomer)).forEach(function (a) {
            if ((v.atomer[a] || 0) !== (h.atomer[a] || 0)) ok = false;
        });
        return ok;
    }

    function ligning(rx, medFase) {
        function side(liste) {
            return liste.map(function (led) { return (led[0] > 1 ? led[0] + " " : "") + formel(led[1], medFase); }).join(" + ");
        }
        var pil = rx.slags === "ligevaegt" ? "⇌" : "→";
        return side(rx.venstre) + " " + pil + " " + side(rx.hoejre);
    }

    /* ----- Oploesninger ------------------------------------------------------ */
    /* sol: navnet paa det oploesningsmiddel, oploesningen ER (M14).
       undefined betyder vand, saa enhver oploesning, der fandtes foer,
       er uaendret. */
    function ny(T, sol) {
        var o = { V: 0, T: T === undefined ? 20 : T, n: {}, gas: {} };
        if (sol) o.sol = sol;
        return o;
    }

    function kopi(o) {
        var k = ny(o.T, o.sol);
        k.V = o.V;
        for (var s in o.n) if (Object.prototype.hasOwnProperty.call(o.n, s)) k.n[s] = o.n[s];
        return k;
    }

    function tilsaet(o, navn, umol) {
        var s = stof(navn);
        if (s.fase === "l") return;
        o.n[navn] = (o.n[navn] || 0) + umol;
        if (o.n[navn] < 1e-9) delete o.n[navn];
    }

    /* Koncentration i mM (fast stof taelles ikke som oploest) */
    function konc(o, navn) {
        if (o.V <= 1e-9) return 0;
        return (o.n[navn] || 0) / o.V;
    }

    /* Tager mL ud af o og giver dem som en ny oploesning. Fast stof
       (bundfald) foelger med i samme forhold, som om det var ophvirvlet. */
    function del(o, mL) {
        var ud = ny(o.T, o.sol);
        if (o.V <= 1e-9 || mL <= 0) return ud;
        var f = Math.min(1, mL / o.V);
        ud.V = o.V * f;
        o.V -= ud.V;
        for (var s in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
            ud.n[s] = o.n[s] * f;
            o.n[s] -= ud.n[s];
        }
        if (f >= 1) { o.V = 0; o.n = {}; }
        return ud;
    }

    /* Fortyndingsvarmen er en tilstandsfunktion af koncentrationen: n µmol
       ved c mM har afgivet -dHfort · n · (1 - c/cRef) siden flasken (cRef).
       Ved blanding frigives forskellen, saa syre i syre giver ingen varme,
       og syre haeldt i smaa portioner giver det samme som paa én gang. */
    function fortyndingsTilstand(st, n, c) {
        if (!n || !st.cRef) return 0;
        return -st.dHfort * 1000 * n * 1e-6 * (1 - Math.min(1, c / st.cRef));
    }

    /* Varmen (J), naar til og d blandes til V mL */
    function fortyndingsVarme(til, d, V) {
        var J = 0, set = {};
        [til, d].forEach(function (o) { for (var s in o.n) if (Object.prototype.hasOwnProperty.call(o.n, s)) set[s] = true; });
        for (var s in set) {
            if (!Object.prototype.hasOwnProperty.call(set, s)) continue;
            var st = STOFFER[s];
            if (!st || !st.dHfort) continue;
            var n1 = til.n[s] || 0, n2 = d.n[s] || 0;
            if (n1 + n2 <= 0 || V <= 1e-9) continue;
            var foer = fortyndingsTilstand(st, n1, til.V > 1e-9 ? n1 / til.V : st.cRef) + fortyndingsTilstand(st, n2, d.V > 1e-9 ? n2 / d.V : st.cRef);
            var efter = fortyndingsTilstand(st, n1 + n2, (n1 + n2) / V);
            J += efter - foer;
        }
        return J;
    }

    /* Blander d ind i til. Temperaturen bliver det vejede gennemsnit plus
       fortyndingsvarmen. */
    function bland(til, d) {
        var V = til.V + d.V;
        var J = fortyndingsVarme(til, d, V);
        if (V > 1e-9) til.T = (til.T * til.V + d.T * d.V) / V + J / (V * VARMEKAP);
        til.V = V;
        for (var s in d.n) if (Object.prototype.hasOwnProperty.call(d.n, s)) tilsaet(til, s, d.n[s]);
        /* M14: et oploesningsmiddel staar ikke i n (det taelles ikke som
           stofmaengde), saa en blanding paa papiret ville glemme, at der
           var hexan i glasset - og dermed at det er brandfarligt. Derfor
           husker den, hvilke andre oploesningsmidler der er blandet ind. */
        if (d.sol && d.sol !== til.sol) {
            til.soler = til.soler || [];
            if (til.soler.indexOf(d.sol) < 0) til.soler.push(d.sol);
        }
    }

    /* En oploesning fra en opskrift: { V, T, mM: { stof: mM }, umol: { stof: µmol } } */
    function lav(spec) {
        var o = ny(spec.T, spec.sol);
        o.V = spec.V || 0;
        var s;
        if (spec.mM) for (s in spec.mM) if (Object.prototype.hasOwnProperty.call(spec.mM, s)) tilsaet(o, s, spec.mM[s] * o.V);
        if (spec.umol) for (s in spec.umol) if (Object.prototype.hasOwnProperty.call(spec.umol, s)) tilsaet(o, s, spec.umol[s]);
        return o;
    }

    /* Det omvendte af lav(): en opskrift i ren data, som kan gemmes og
       laves om til den samme oploesning igen. Journalens oejebliksbillede
       bruger den, saa tegneserien kan tegne glasset, som det saa ud,
       dengang eleven noterede det - og ikke som det ser ud nu, efter at
       det er haeldt ud. µmol og ikke mM, saa et tomt glas med et fnug
       bundfald i ogsaa kan gemmes. */
    function opskrift(o) {
        var ud = { V: o.V, T: o.T, umol: {} };
        if (o.sol) ud.sol = o.sol;
        for (var s in o.n) {
            if (Object.prototype.hasOwnProperty.call(o.n, s) && Math.abs(o.n[s]) > 1e-12) ud.umol[s] = o.n[s];
        }
        return ud;
    }

    function faste(o) {
        var ud = [];
        for (var s in o.n) {
            if (Object.prototype.hasOwnProperty.call(o.n, s) && stof(s).fase === "s" && o.n[s] > 1e-6) ud.push({ navn: s, umol: o.n[s], stof: STOFFER[s] });
        }
        return ud;
    }

    function fastIalt(o) {
        return faste(o).reduce(function (sum, f) { return sum + f.umol; }, 0);
    }

    /* pH af H⁺ (eller OH⁻, hvis der ikke er H⁺). Rent vand: 7. */
    function pH(o) {
        if (o.V <= 1e-9) return null;
        var H = konc(o, "H+") / 1000, OH = konc(o, "OH-") / 1000;
        if (H > 1e-15) return NK.klamp(-Math.log(H) / Math.LN10, -1, 15);
        if (OH > 1e-15) return NK.klamp(14 + Math.log(OH) / Math.LN10, -1, 15);
        return 7;
    }

    /* Gas, der er dannet siden sidst; nulstilles */
    function tapGas(o) {
        var g = o.gas || {};
        o.gas = {};
        return g;
    }

    /* ----- Masse som maengde (M13) ----------------------------------------

       Motoren regner i mol, fordi kemien goer det. Men et materiale har
       ingen molmasse: chips er fedt, salt og en rest, staaluld er jern med
       noget fedt paa, og et udtraek vejes i en petriskaal. For dem er
       GRAMMET maengden, og det er ikke en anden slags bogholderi - det er
       den samme n med en anden enhed. Et gram-stof taelles i mikrogram, og
       def saetter M = 1, saa massen (n · M · 1e-6) er rigtig overalt: i
       B.masse, paa vaegten, i en udtagning og i en blanding.

       Et MATERIALE har dertil masseandele: chips er 0,34 fedt og 0,013
       salt, og resten har intet navn. Bestanddelene ligger IKKE i n som
       egne stoffer, saa laenge de sidder i materialet - de kommer fri, naar
       noget traekker dem ud. Derfor skal massebalancen kunne spoerges begge
       veje: hvor meget fedt er der i glasset, baade det bundne og det frie?
       Det er gramAf.

       **Selve udtraekket er en almindelig reaktion.** Naar alle tre stoffer
       taelles i gram, ER koefficienterne masseandele, og massen er dermed
       bevaret af sig selv:

           { venstre: [[1, "chips"]],
             hoejre:  [[0.34, "fedt"], [0.66, "chipsrest"]], slags: "oploes" }

       Det er ogsaa svaret paa, hvorfor andele ikke aendrer sig undervejs: et
       materiale, der har givet sit fedt fra sig, ER et andet materiale
       (chipsrest) med sine egne andele. Farten, og hvad der skal til - hvor
       knust, hvilket oploesningsmiddel, hvor laenge der roeres - er
       forsoegets og hoerer i K9. */

    /* Maales stoffets maengde i gram? */
    function erGram(navn) {
        var st = STOFFER[navn];
        return !!(st && st.gram);
    }

    /* Materialets masseandele, eller null */
    function andele(navn) {
        var st = STOFFER[navn];
        return (st && st.andele) || null;
    }

    /* Massen i gram af stoffet navn i oploesningen - det, der staar i n */
    function gram(o, navn) {
        var st = STOFFER[navn];
        if (!o || !st) return 0;
        return (o.n[navn] || 0) * (st.M || 0) * 1e-6;
    }

    /* Den samlede masse i gram af ALT i n - oploesningsmidlet taelles ikke
       med, det er beholderens arbejde (B.masse) */
    function masse(o) {
        var m = 0;
        if (!o) return 0;
        for (var x in o.n) if (Object.prototype.hasOwnProperty.call(o.n, x)) m += gram(o, x);
        return m;
    }

    /* Massen i gram af bestanddelen del: det, der ligger frit i n, PLUS
       det, der stadig sidder bundet i et materiale med en andel af den.
       Det er den balance, en ekstraktion skal kunne holdes op mod. */
    function gramAf(o, del) {
        if (!o) return 0;
        var m = 0;
        for (var x in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, x)) continue;
            var st = STOFFER[x];
            if (!st) continue;
            /* Stoffet ER bestanddelen - i toer eller oploest form */
            if (x === del || st.bestanddel === del) { m += gram(o, x); continue; }
            /* Eller det sidder stadig bundet i et materiale */
            var a = st.andele;
            if (a && a[del]) m += gram(o, x) * a[del];
        }
        return m;
    }

    /* Inddampning til toerhed: oploesningsmidlet er vaek, og det oploeste
       bliver til sin toerre form, hvis det har en. Det, der ikke har en
       (ioner, gas), bliver staaende som det er - massen er der stadig, og
       ingen har lovet, hvad et inddampet saltvand hedder. */
    function toerInd(o) {
        if (!o) return;
        Object.keys(o.n).forEach(function (x) {
            var st = STOFFER[x];
            if (!st || !st.gram || !st.toert || !STOFFER[st.toert]) return;
            var n = o.n[x];
            if (!(Math.abs(n) > 1e-9)) return;
            /* Massen er bevaret: n·M er det samme paa begge sider */
            var ny2 = n * (st.M || 0) / (STOFFER[st.toert].M || 1);
            delete o.n[x];
            tilsaet(o, st.toert, ny2);
        });
    }

    /* Den navnloese rest i et materiale: det, ingen andel har taget */
    function restAndel(navn) {
        var a = andele(navn);
        if (!a) return 0;
        var sum = 0;
        for (var d in a) if (Object.prototype.hasOwnProperty.call(a, d)) sum += a[d];
        return Math.max(0, 1 - sum);
    }

    /* Tager en broekdel af indholdet ud og giver det som en ny oploesning.
       hvad:
         "fast"    kun det faste - det, en morter slynger ud, og det, et
                   filter holder tilbage
         "oploest" kun det oploeste - det, der bliver siddende i
                   filterpapiret, uden at vaesken foelger med
         "alt"     ogsaa vaesken, i samme forhold (som del(), men skrevet
                   som en broekdel)
       Rumfanget foelger KUN med ved "alt". Massen er bevaret: det, der
       kommer ud, plus det, der blev tilbage, er det, der var. */
    function tagUd(o, broek, hvad) {
        var ud = ny(o.T, o.sol);
        var f = NK.klamp(broek, 0, 1);
        if (f <= 0) return ud;
        if (hvad === "alt") return del(o, o.V * f);
        var faste = hvad !== "oploest";
        var oploest = hvad !== "fast";
        for (var x in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, x)) continue;
            var st = STOFFER[x];
            if (!st) continue;
            var erFast = st.fase === "s";
            if (erFast ? !faste : !oploest) continue;
            var t = o.n[x] * f;
            ud.n[x] = (ud.n[x] || 0) + t;
            o.n[x] -= t;
            if (Math.abs(o.n[x]) < 1e-9) delete o.n[x];
        }
        return ud;
    }

    /* Maengden, som den skrives paa skaermen: gram for et gram-stof,
       ellers mmol (eller µmol under 10). Ét sted, saa panelet, vilkaaret
       og journalen ikke kan blive uenige. */
    function maengdeTekst(o, navn) {
        var st = STOFFER[navn];
        if (!st) return "";
        function komma(x, d) { return x.toFixed(d).replace(".", ","); }
        if (st.gram) return komma(gram(o, navn), 3) + " g";
        var n = o.n[navn] || 0;
        if (st.fase !== "s" && o.V > 1e-9) return komma(n / o.V, n / o.V < 1 ? 2 : 1) + " mM";
        return n < 10 ? komma(n, 1) + " \u00b5mol" : komma(n / 1000, 2) + " mmol";
    }

    /* ----- To vaeskefaser (M14) -------------------------------------------

       Et glas kan rumme en vaeske mere, som ikke blander sig med vandet.
       Den anden fase er en almindelig oploesning med sol sat til
       oploesningsmidlets navn, saa alt det, en oploesning kan, kan den
       ogsaa: rumme stoffer, have en temperatur og en farve og loebe
       reaktioner (dem, iFase siger ja til).

       Det, der er nyt, er FORDELINGEN. Et stof, der kan vaere begge
       steder, fordeler sig efter sit fordelingstal
           D = [stof]organisk / [stof]vandig
       og ligevaegten er derfor
           n_org = n_ialt · D·V_org / (D·V_org + V_vand).
       Den er en TILSTAND og ikke en vej: det er ligegyldigt, om stoffet
       kom i gennem vandet eller gennem hexanen, og det er netop det, en
       ekstraktion bygger paa. Farten afgoer kun, hvor lang tid der gaar,
       foer ligevaegten er der - og den er langsom i et glas, der staar
       stille, og hurtig i et, der rystes.

       Ioner har intet fordelingstal og bliver derfor i vandet. Det er
       ikke en undtagelse, men det almindelige svar: D er 0, naar
       stoftabellen ikke siger andet. */

    /* Er stoffet et oploesningsmiddel med sin egen fase? Giver dataene. */
    function solvent(navn) {
        var st = navn && STOFFER[navn];
        return st && st.solvent ? st.solvent : null;
    }

    /* Fordelingstallet mellem vandet og fasen sol. 0: stoffet bliver i
       vandet (alle ioner og alt, tabellen ikke naevner). */
    function fordelingstal(navn, sol) {
        var st = STOFFER[navn];
        if (!st || !st.fordeling || !sol) return 0;
        return st.fordeling[sol] || 0;
    }

    /* Stofmaengden i den organiske fase ved ligevaegt (µmol) */
    function fordelingsMaal(nIalt, Vvand, Vorg, D) {
        var naevner = D * Vorg + Vvand;
        if (!(naevner > 1e-12)) return 0;
        return nIalt * D * Vorg / naevner;
    }

    /* Ét skridt mod fordelingsligevaegten mellem den vandige fase a og
       den anden fase b. k er farten (1/s): lille i et glas, der staar
       stille, stor naar der rystes. Fast stof og gas bliver, hvor de er. */
    function fordel(a, b, dt, k) {
        if (!a || !b || !b.sol) return;
        if (a.V < 0.02 && b.V < 0.02) return;
        var f = 1 - Math.exp(-Math.max(0, k) * dt);
        var navne = {}, x;
        for (x in a.n) if (Object.prototype.hasOwnProperty.call(a.n, x)) navne[x] = true;
        for (x in b.n) if (Object.prototype.hasOwnProperty.call(b.n, x)) navne[x] = true;
        for (x in navne) {
            if (!Object.prototype.hasOwnProperty.call(navne, x)) continue;
            var st = STOFFER[x];
            if (!st || st.fase !== "aq") continue;
            var D = fordelingstal(x, b.sol);
            var na = a.n[x] || 0, nb = b.n[x] || 0, N = na + nb;
            if (N <= 1e-12) continue;
            /* Er der ikke vand at gaa tilbage til, bliver stoffet, hvor
               det er: ellers ville en ion faa uendelig koncentration i et
               rumfang paa nul */
            if (a.V < 0.02 && D <= 0) continue;
            if (b.V < 0.02 && D > 0 && nb <= 1e-12) continue;
            var flyt = (fordelingsMaal(N, a.V, b.V, D) - nb) * f;
            if (Math.abs(flyt) < 1e-12) continue;
            tilsaet(b, x, flyt);
            tilsaet(a, x, -flyt);
        }
    }

    /* ----- Reaktioner ---------------------------------------------------------- */

    /* Hvor langt reaktionen kan gaa mod hoejre (positivt) og mod venstre
       (negativt), begraenset af stofmaengderne. Oploesningsmidlet er der
       altid; gas er vaek. */
    function graenser(o, rx) {
        var maks = Infinity, min = -Infinity;
        rx.venstre.forEach(function (led) {
            var f = stof(led[1]).fase;
            if (f === "l") return;
            maks = Math.min(maks, (o.n[led[1]] || 0) / led[0]);
        });
        rx.hoejre.forEach(function (led) {
            var f = stof(led[1]).fase;
            if (f === "l" || f === "g") { min = 0; return; }
            min = Math.max(min, -(o.n[led[1]] || 0) / led[0]);
        });
        if (min === -Infinity) min = 0;
        /* Kun oploesningsmiddel paa venstre side (autoprotolysen): et
           rigeligt, men endeligt loft, saa der kan halveres */
        if (maks === Infinity) maks = Math.max(o.V, 1e-3) * 2000;
        return { min: Math.min(0, min), maks: Math.max(0, maks) };
    }

    function anvend(o, rx, xi) {
        if (Math.abs(xi) < 1e-12) return;
        rx.venstre.forEach(function (led) { tilsaet(o, led[1], -led[0] * xi); });
        rx.hoejre.forEach(function (led) { tilsaet(o, led[1], led[0] * xi); });
        /* For et bundfald er ΔH oploesningens, og reaktionen er skrevet
           som faeldningen: den afgiver varmen -ΔH */
        var dH = rx.slags === "faeld" ? -rx.dH : rx.dH;
        if (dH && o.V > 0.05) o.T += -dH * xi * 1e-3 / (o.V * VARMEKAP);
    }

    /* Reaktionsbroeken i mM, naar reaktionen er gaaet xi µmol laengere. */
    function broek(o, rx, xi) {
        var V = Math.max(o.V, 1e-9);
        var t = 1, n = 1;
        rx.hoejre.forEach(function (led) {
            if (!iBroek(led[1])) return;
            t *= Math.pow(Math.max(0, ((o.n[led[1]] || 0) + led[0] * xi) / V), led[0]);
        });
        rx.venstre.forEach(function (led) {
            if (!iBroek(led[1])) return;
            n *= Math.pow(Math.max(0, ((o.n[led[1]] || 0) - led[0] * xi) / V), led[0]);
        });
        return { t: t, n: n };
    }

    /* Den xi, hvor reaktionsbroeken er K. t/n stiger med xi, saa der
       kan halveres. For et bundfald er K oploselighedsproduktet, dvs.
       ionproduktet n alene, saa betingelsen t/n = 1/K bruges. */
    /* ----- Ligevaegtskonstanten ved en anden temperatur ---------------------
       van 't Hoff: K(T) = K(T0) · exp(-ΔH/R · (1/T - 1/T0)).

       Tabellens K'er gaelder ved 20 °C. En exoterm reaktion (ΔH < 0) faar
       et mindre K, naar det bliver varmere, saa ligevaegten flytter mod
       venstre; en endoterm det modsatte. Det er Le Chateliers princip som
       fysik i stedet for som en regel, der skal skrives ind pr. reaktion:
       en reaktion, der allerede har et ΔH i stoftabellen, faar
       temperaturafhaengigheden gratis.

       Det gaelder ogsaa oploselighedsprodukter og vandets autoprotolyse,
       som begge vokser med temperaturen. Ved 20 °C er faktoren 1, saa
       intet aendrer sig i et forsoeg ved stuetemperatur.

       Eksponenten begraenses til ±6, saa en reaktion med et stort ΔH ikke
       giver absurde tal lige under kogepunktet.

       NK.Stof.vantHoff = false slaar det fra.

       Med dCp (J/(mol·K)) foelger ΔH selv temperaturen,
       ΔH(T) = ΔH + ΔCp·(T - T0), og saa er
         ln K(T) = ln K(T0) - ΔH/R·(1/T - 1/T0) + ΔCp/R·(ln(T/T0) + T0/T - 1).
       PbI2's oploselighed (0,044 / 0,069 / 0,41 g pr. 100 mL ved 0 / 20 /
       100 °C) kan ikke beskrives med ét ΔH - det ville give 0,28 g ved
       100 °C - men med ΔH = 47,6 kJ/mol og ΔCp = 356 J/(mol·K) rammer den
       tabellen inden for en halv procent hele vejen (K3). */
    var T0 = 293.15;            /* 20 °C i kelvin */
    var R = 8.314;              /* J/(mol·K) */

    function Kved(rx, T) {
        if (NK.Stof.vantHoff === false || (!rx.dH && !rx.dCp) || typeof T !== "number") return rx.K;
        var Tk = T + 273.15;
        var eks = -((rx.dH || 0) * 1000) / R * (1 / Tk - 1 / T0);
        if (rx.dCp) eks += rx.dCp / R * (Math.log(Tk / T0) + T0 / Tk - 1);
        return rx.K * Math.exp(NK.klamp(eks, -6, 6));
    }

    /* Ionproduktet af en faeldning, som hvis alt var oploest: hver ion
       regnes med det, der er bundet i bundfaldet (i mM). Er det over
       K(T), er oploesningen overmaettet ved T (K3) */
    function ionprodukt(o, rx) {
        if (!(o.V > 1e-9)) return 0;
        var Q = 1;
        rx.venstre.forEach(function (led) {
            var n = o.n[led[1]] || 0;
            rx.hoejre.forEach(function (h) { n += led[0] * (o.n[h[1]] || 0) * h[0]; });
            Q *= Math.pow(Math.max(0, n / o.V), led[0]);
        });
        return Q;
    }

    /* Den temperatur (°C), hvor et bundfald netop er i ligevaegt med alt
       det, der er i oploesningen, hvis det hele var oploest: ionproduktet
       af den samlede maengde af hvert ion er K(T). Det er den temperatur,
       de foerste krystaller kommer ved, naar en klar oploesning koeles af
       (K3). Stofferne til venstre regnes med det, der er bundet i
       bundfaldet. null, hvis ionproduktet er under K ved lav eller over K
       ved hoej (saa er der ingen saadan temperatur i omraadet). */
    function maetningsT(o, rx, lav, hoej) {
        if (!rx || rx.slags !== "faeld" || !(o.V > 1e-9)) return null;
        lav = lav === undefined ? 0 : lav;
        hoej = hoej === undefined ? 100 : hoej;
        var Q = ionprodukt(o, rx);
        if (Q <= Kved(rx, lav) || Q >= Kved(rx, hoej)) return null;
        var a = lav, b = hoej;
        for (var i = 0; i < 50; i++) {
            var m = (a + b) / 2;
            if (Kved(rx, m) < Q) a = m; else b = m;
        }
        return (a + b) / 2;
    }

    /* K8: Arrhenius - farten ved T (°C) i forhold til farten ved 20 °C for
       en reaktion med aktiveringsenergien Ea (kJ/mol). Samme graense paa
       eksponenten som Kved. */
    function arrhenius(Ea, T) {
        if (!Ea || typeof T !== "number") return 1;
        var Tk = T + 273.15;
        return Math.exp(NK.klamp(-Ea * 1000 / R * (1 / Tk - 1 / T0), -6, 6));
    }

    function ligevaegtXi(o, rx, g) {
        var a = g.min, b = g.maks;
        if (b - a < 1e-15) return 0;
        var K0 = Kved(rx, o.T);
        var K = rx.slags === "faeld" ? 1 / K0 : K0;
        for (var i = 0; i < 60; i++) {
            var m = (a + b) / 2;
            var q = broek(o, rx, m);
            var over = q.t >= K * q.n;
            if (over) b = m; else a = m;
        }
        return (a + b) / 2;
    }

    function skridtReaktion(o, rx, dt, s) {
        /* K9: en toer reaktion (formalingen) loeber ogsaa i en beholder
           uden vaeske - alle dens deltagere er faste stoffer */
        if (o.V <= 1e-9 && !rx.toer) return;
        if (rx.betingelse && !rx.betingelse(o)) return;
        var g = graenser(o, rx);
        var maal = 0;
        /* M14: rystning er et vilkaar, kemien kan laese. En reaktion med
           fartRyst loeber hurtigere, jo kraftigere glasset rystes - det er
           sammenstoedene, der bliver flere, og det er den samme ryst (0-1),
           som blander de to faser og faar glasset til at skvulpe over.
           K5: lyset er det samme én gang til. En reaktion med fartLys
           loeber kun, naar der falder lys paa glasset - fotonen er
           reagenset, og uden den er farten den, der staar i fart (0 for
           substitutionen i sc6.8). Baade ryst og lys kommer fra
           beholderens omgivelser, saa kemien spoerger ét sted.

           En reaktion, der ikke er gaaet gennem St.reaktion - en proeve,
           der laver sit eget objekt og giver det til St.skridt - har
           hverken fartRyst eller fartLys sat, og undefined · 0 er NaN.
           Derfor »|| 0« paa dem begge: en krog, der ikke er naevnt, skal
           vaere slaaet fra og ikke vaelte regnestykket. */
        var fart = rx.fart + (rx.fartRyst || 0) * (s && s.ryst || 0) + (rx.fartLys || 0) * (s && s.lys || 0);
        /* K9: formalingen - pistillen i morteren (s.knus fra bordet) */
        if (rx.fartKnus) fart += rx.fartKnus * (s && s.knus || 0);
        if (rx.fartRoer && s && s.roer) fart += rx.fartRoer;
        /* K8: en reaktion med en aktiveringsenergi er hurtigere, jo
           varmere det er (Arrhenius). Uden Ea er faktoren 1. */
        if (rx.Ea) fart *= arrhenius(rx.Ea, o.T);
        var f = 1 - Math.exp(-fart * dt);
        if (rx.slags === "fuld" || rx.slags === "oploes") {
            maal = g.maks;
            if (maal <= 1e-9) return;
            /* Fast stof, der oploeses, har to bidrag (F34): et relativt,
               der afhaenger af, hvor meget der er tilbage (fart), og et
               konstant, der er ens for alle salte (OPLOES_K0 µmol/s). Uden
               det konstante gik den sidste rest mod nul uden at blive
               faerdig. Det er ikke kinetik, men en behagelig fart: en
               spatelspids paa 60 µmol er vaek paa omkring 6 s i stedet for
               over et halvt minut. Mere end der er, oploeses aldrig. */
            var k0 = rx.slags === "oploes" ? (NK.Stof.OPLOES_K0 || 0) * dt : 0;
            anvend(o, rx, maal < 1e-3 ? maal : Math.min(maal, maal * f + k0));
            return;
        }
        if (rx.slags === "ligevaegt" || rx.slags === "faeld") {
            var q = broek(o, rx, 0);
            var harFast = rx.hoejre.some(function (led) { return stof(led[1]).fase === "s" && (o.n[led[1]] || 0) > 1e-9; });
            if (rx.slags === "faeld" && q.n < Kved(rx, o.T) && !harFast) return;
            maal = ligevaegtXi(o, rx, g);
            /* Et bundfald, der oploeses igen (maal < 0), goer det med sin
               egen fart, hurtigst naar der roeres (fartOploes) */
            if (rx.slags === "faeld" && maal < 0 && rx.fartOploes) {
                var roert = !!(s && (s.roer || (s.ryst || 0) > 0.15));
                f = 1 - Math.exp(-(roert ? rx.fartOploes.med : rx.fartOploes.uden) * dt);
            }
            anvend(o, rx, Math.abs(maal) < 1e-3 ? maal : maal * f);
        }
    }

    /* Loeber reaktionen i vaeskefasen sol (M14)? Vandets egne reaktioner
       (dem, der har oploesningsmidlet med) og alt med ioner hoerer til
       vandfasen: et organisk oploesningsmiddel har hverken autoprotolyse
       eller ioner, og uden den proeve ville vandets ionprodukt lave H+ og
       OH- i hexanen, som fordelingen saa skulle trille tilbage igen.
       Tilbage er reaktionerne mellem neutrale molekyler - substitutionen i
       sc6.8. Svaret afhaenger kun af reaktionen, saa det huskes. */
    function iFase(rx, sol) {
        /* K5: siger reaktionen selv, hvilken fase den loeber i, gaelder
           det ogsaa vandet - vandfasen hedder "vand". Foer blev rx.fase
           aldrig proevet paa vandet, fordi skridt kun spurgte, naar der
           var et oploesningsmiddel; saa kunne en reaktion med
           fase: "hexan" stadig loebe i vandet. Substitutionen i sc6.8 har
           hexanen som REAGENS (C6H14 + Br2), og et oploesningsmiddel
           taelles ikke i n, saa uden det svar ville den ogsaa loebe i en
           vandfase, hvor der ikke er noget hexan. */
        if (rx.fase) return rx.fase === "alle" || rx.fase === (sol || "vand");
        if (!sol) return true;
        if (rx._neutral === undefined) {
            rx._neutral = rx.venstre.concat(rx.hoejre).every(function (l) {
                var st = STOFFER[l[1]];
                return st && !st.q && st.fase !== "l";
            });
        }
        return rx._neutral;
    }

    /* Tidens gang i oploesningen: alle reaktioner (eller listen), og gas
       forlader vaesken */
    /* s: { roer, ryst } fra beholderen - om der roeres (fartOploes) */
    function skridt(o, dt, liste, s) {
        (liste || REAKTIONER).forEach(function (rx) {
            if (!iFase(rx, o.sol)) return;
            skridtReaktion(o, rx, dt, s);
        });
        o.gas = o.gas || {};
        /* navn og ikke s: s er omgivelserne (K3) */
        for (var navn in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, navn)) continue;
            if (STOFFER[navn].fase === "g") {
                o.gas[navn] = (o.gas[navn] || 0) + o.n[navn];
                delete o.n[navn];
            }
        }
    }

    /* ----- Farve ------------------------------------------------------------- */

    /* K8: et bord kan saette sin egen farvestyrke for et stof
       (BORD_VALG.farveK, bord.js): { "Fe3+": 0.003 }. Tabellens k er
       det, alle andre borde bruger; et forsoeg, der har brug for et andet
       modelbillede, siger det selv. Fe3+ er gjort mere gult i tabellen
       for sb2.4's skyld (F21) - med det tal er 36 mM jern(III) i sc8.6's
       kolbe moerkebrun, og endepunktets svage lyserøde farve kan ikke
       ses. Uden farveK er alt som foer. */
    var farveKMap = null;
    function saetFarveK(m) { farveKMap = m || null; }
    function kAf(st) {
        return farveKMap && st && farveKMap[st.navn] !== undefined ? farveKMap[st.navn] : st.k;
    }

    /* Farven og styrken af et stof lige nu (indikatorer afhaenger af pH) */
    function farveAf(st, o, ph) {
        if (st.indikator) {
            var f = ph === null ? 0 : 1 / (1 + Math.pow(10, st.indikator.pKa - ph));
            var sy = st.indikator.syre, ba = st.indikator.base;
            if (!sy && !ba) return null;
            if (!sy) return { farve: ba, k: kAf(st) * f };
            if (!ba) return { farve: sy, k: kAf(st) * (1 - f) };
            return { farve: { r: NK.lerp(sy.r, ba.r, f), g: NK.lerp(sy.g, ba.g, f), b: NK.lerp(sy.b, ba.b, f) }, k: kAf(st) };
        }
        if (!st.farve || !kAf(st)) return null;
        return { farve: st.farve, k: kAf(st) };
    }

    /* Oploesningens lag: hvert farvet stof med sin absorbans gennem
       lysvejen l (i reagensglas-enheder). Farverne laegges sammen som lys
       i farvemodel.js, ikke som absorbans pr. RGB-kanal: ellers gaar
       enhver blanding af to farver mod sort. */
    function lag(o, l) {
        var ud = [], ialt = 0;
        var ph = pH(o);
        for (var s in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
            var st = STOFFER[s];
            if (!st || st.fase !== "aq") continue;
            var fa = farveAf(st, o, ph);
            if (!fa || fa.k <= 0) continue;
            var a = fa.k * (o.n[s] / o.V) * (l || 1);
            ialt += a;
            ud.push({ sp: NK.Farvemodel.spektrum(fa.farve), A: a });
        }
        return { lag: ud, ialt: ialt };
    }

    /* Det lys, der slipper IGENNEM vaesken, mod hvidt (0-255). Det er
       farven paa hvidt papir: en vaeske er et filter, ikke et lag maling,
       og en fortyndet oploesning skal blive lysere UDEN at miste sin
       kuloer. Bruges, hvor der ses gennem vaesken mod noget lyst - fx ned
       i et glas, der staar paa hvidt papir. */
    function gennem(o, l) {
        if (!o || o.V <= 0.01) return { r: 255, g: 255, b: 255 };
        var V0 = basis(o);
        var d = lag(o, l);
        if (!d.lag.length) return { r: V0.r, g: V0.g, b: V0.b };
        var c = NK.Farvemodel.lys(d.lag);
        var t = vandTone(d.ialt);
        return { r: NK.lerp(255, V0.r, t) * c.r / 255,
                 g: NK.lerp(255, V0.g, t) * c.g / 255,
                 b: NK.lerp(255, V0.b, t) * c.b / 255 };
    }

    /* Vaeskens egen tone, naar der intet er oploest i den. Vandets svage
       blaa - eller oploesningsmidlets egen, naar fasen ikke er vandig
       (M14): en fase hexan skal ikke tegnes vandblaa. */
    function basis(o) {
        var sv = o && o.sol && solvent(o.sol);
        return (sv && sv.farve) || VAND;
    }

    /* Hvor meget vandets egen svage blaa tone slaar igennem. Den er der,
       naar glasset er naesten rent vand, og viger, jo mere farve der er i:
       ellers ville den tage kuloeren fra enhver fortyndet oploesning og
       goere den mat - en fortyndet ligevaegtsblanding skal gaa mod
       orange og gult, ikke mod graat. */
    function vandTone(ialt) { return Math.exp(-ialt * 25); }

    /* Oploesningens farve, som den tegnes: kuloeren og hvor meget den
       daekker. l: vejlaengde i forhold til et reagensglas (baegerglas ca. 2). */
    function farve(o, l) {
        if (o.V <= 0.01) return null;
        var V0 = basis(o);
        var d = lag(o, l);
        if (!d.lag.length) return { r: V0.r, g: V0.g, b: V0.b, a: V0.a };
        var c = NK.Farvemodel.lys(d.lag);
        var t = vandTone(d.ialt);
        return {
            r: NK.lerp(255, V0.r, t) * c.r / 255,
            g: NK.lerp(255, V0.g, t) * c.g / 255,
            b: NK.lerp(255, V0.b, t) * c.b / 255,
            a: 1 - (1 - V0.a) * Math.exp(-d.ialt)
        };
    }

    /* Uklarhed 0-1 fra fast stof, der svaever i vaesken. Et stof med
       daekke (K3) farver vaesken staerkere pr. µmol: PbI2 er intenst gult,
       saa 0,06 g i 100 mL ses tydeligt, naar det hvirvler rundt */
    function uklar(o) {
        if (o.V <= 0.01) return 0;
        var m = 0;
        faste(o).forEach(function (f) { if (!f.stof.korn) m += f.umol * (f.stof.daekke || 1); });
        return 1 - Math.exp(-m / o.V * 0.08);
    }

    /* Farven af det faste stof, vejet efter maengde. udenKorn: kun det, der
       svaever (uklarhedens farve) - ellers ville de hvide saltkorn, der
       endnu ikke er oploest, blege det gule bundfald (K3) */
    function fastFarve(o, udenKorn) {
        var liste = faste(o).filter(function (f) { return !udenKorn || !f.stof.korn; });
        if (!liste.length) return null;
        var sum = 0, r = 0, g = 0, b = 0;
        liste.forEach(function (f) {
            var fa = f.stof.farve || { r: 230, g: 230, b: 230 };
            var w = f.umol * (udenKorn ? (f.stof.daekke || 1) : 1);
            sum += w; r += fa.r * w; g += fa.g * w; b += fa.b * w;
        });
        return { r: r / sum, g: g / sum, b: b / sum, a: 1 };
    }

    /* Antal partikler af hver slags til zoomboblen. Med ref (mM) er
       skalaen fast: et stof med koncentrationen ref faar 'maks' partikler,
       saa et stof, der bliver mere af, faar flere kugler, ogsaa naar der
       samtidig kommer et stort overskud af noget andet (FeSCN2+ bliver
       flere, naar Fe(NO3)3 tilsaettes, i stedet for at forsvinde). Uden
       ref faar den stoerste slags 'maks'. Hvert synligt stof faar mindst
       én kugle og hoejst det dobbelte af maks, og der er hoejst LOFT
       kugler i alt (20): er der flere, skaleres alle ned i samme forhold,
       saa boblen ikke bliver en myretue ved hoeje koncentrationer, og
       forholdet mellem stofferne stadig kan ses. Et oploest stof under
       PARTIKEL_MIN (10⁻⁵ M) vises ikke, fx vandets egne ioner (10⁻⁷ M) i
       rent vand eller H⁺ i en neutral oploesning. Det er koncentrationen,
       der taeller, ikke stofmaengden, saa et stort vandbad er lige saa tomt
       som et lille glas vand: kun vandmolekylerne i baggrunden. En
       indikator er der lidt af, men den farver alt: altid én kugle. */
    var PARTIKEL_MIN = 0.01;   /* mM */
    var FAST_MIN = 0.5;        /* µmol: et fnug bundfald under det vises ikke */
    var LOFT = 20;             /* hoejst saa mange kugler i boblen i alt */
    /* F98: FAST_MIN er graensen for, at der ER fast stof - ikke for, at det
       kan ses. Et bundfald i en vaeske skal ogsaa vaere saa meget, at
       glasset tegner det: 0,125 mM (vejet med daekke) er dér, hvor
       uklarheden (uklar) naar 0,01, og glasset begynder at tegne den. Foer
       stod 1,2 µmol Fe(OH)₃ i en flaske paa 200 mL (0,006 mM) som en krystal
       i boblen og som »0,00 mmol« i tabellen - og som en haarfin streg paa
       flaskens bund. Korn, metalstykker og et toert glas ses altid, og et
       stof med glimmer (PbI₂) ses fra FAST_MIN som flager (beholder.js) -
       i sc2.7 skal den foerste krystal i boblen komme i samme oejeblik
       som flagerne i glasset, for det er dér, maalingen laves. */
    var SE_MIN = 0.125;        /* mM */

    /* Kan et bundfald paa umol µmol (vejet med daekke) ses i V mL vaeske? */
    function bundfaldSes(umol, V) {
        return !(V > 0.01) || umol / V >= SE_MIN;
    }

    /* Er der nok af stoffet til at vise det (i boblen og i tabellen)? */
    function synlig(o, s) {
        if (!Object.prototype.hasOwnProperty.call(o.n, s) || o.n[s] <= 1e-3) return false;
        var st = STOFFER[s];
        /* M13: et materiale er bulkstof og ikke en partikel. Boblen viser
           det mikroskopiske, og chips har ingen formel at skrive paa en
           kugle - bestanddelene dukker op, naar noget traekker dem ud. Det
           holder ogsaa maalestokken ren: et gram-stof taelles i mikrogram,
           og 5 g ved siden af 60 µmol salt ville give én kugle salt. */
        if (st && st.andele) return false;
        if (st && st.fase === "s") return o.n[s] >= FAST_MIN && (!!st.korn || !!st.glimmer || bundfaldSes(o.n[s] * (st.daekke || 1), o.V));
        if (!(o.V > 1e-9)) return true;
        if (st && st.former) return st.former.every(function (f) { return (o.n[f] || 0) <= o.n[s]; });
        return o.n[s] / o.V >= PARTIKEL_MIN || !!(st && st.indikator);
    }

    /* skjul: stofnavne, der ikke skal vises (tilskuerioner).
       loft: hoejst saa mange kugler i alt (standard LOFT) */
    function partikelTal(o, maks, skjul, ref, loft) {
        var ialt = 0;
        maks = maks || 6;
        loft = loft || LOFT;
        var r = raaTal(o, maks, skjul, ref), ud = r.ud;
        r.navne.forEach(function (s) {
            ud[s] = NK.klamp(Math.round(ud[s]), 1, maks * 2);
            ialt += ud[s];
        });
        if (ialt > loft) skalerNed(ud, r.navne, ialt, loft);
        r.enkelte.forEach(function (s) { ud[s] = 1; });
        return ud;
    }

    /* K9: maalestokken for ét stof. ref er et tal (mM pr. maks kugler),
       eller { mol, gram }, naar et forsoeg har gram-stoffer i boblen: et
       gram-stof taelles i mikrogram (M13), saa dets n/V er µg/mL og ikke
       mM, og det skal have sin egen maalestok - 1,6 g fedt i 20 mL er
       80 000 »mM«, og saltet i vand 53 mM. Uden gram er det som foer. */
    function refAf(ref, s) {
        if (!ref || typeof ref !== "object") return ref;
        var st = STOFFER[s];
        return st && st.gram && ref.gram ? ref.gram : ref.mol;
    }

    /* Tallene, foer de er rundet og klippet: andel · maks for hvert synligt
       stof, der ikke er skjult */
    function raaTal(o, maks, skjul, ref) {
        var ud = {}, top = 0, s, synlige = [], enkelte = [];
        for (s in o.n) {
            if (!synlig(o, s) || (skjul && skjul.indexOf(s) >= 0)) continue;
            /* M20: en genstand er én kugle for sig - uden for maalestokken
               og loftet, saa 40 g glas ikke fylder boblen */
            if (STOFFER[s] && STOFFER[s].genstand) { enkelte.push(s); continue; }
            synlige.push(s);
            top = Math.max(top, o.n[s]);
        }
        var fast = ref && o.V > 1e-9;
        synlige.forEach(function (s) {
            var andel = fast ? o.n[s] / o.V / refAf(ref, s) : o.n[s] / top;
            ud[s] = andel * maks;
        });
        return { ud: ud, navne: synlige, enkelte: enkelte };
    }

    /* F95: flere faser under ét. Meningen med to faser i boblen er, at en
       hoejere koncentration i den ene fase ogsaa ER flere kugler (M10) -
       men regnet hver for sig med hvert sit loft blev den fase, der havde
       meget i sig, skaaret ned, og den anden ikke: 4 mM brom i hexanen og
       6 mM i vandet gav 10 kugler mod 10, og 8,4 mM mod 1,5 mM gav 10 mod 6.
       Her regnes alle faser foerst uden loft og uden klip, og saa skaleres
       det hele ned med ÉN faktor, til hver fase er under sit eget loft
       (lofter[i]). Foerst derefter klippes et stof, der stadig har mere end
       maks · 2, og med samme faktor i alle faser. Klippet kommer sidst med
       vilje: i sc6.8 er alt det interessante over maks · 2 (partikelRef er
       1,6 mM, og brommet er 10 mM), saa et klip foerst ville goere 9,6 mM
       bromhexan og 6,2 mM bromid til lige mange kugler. Forholdet mellem
       faserne - og mellem stofferne - overlever derfor, og et stof, der ER
       i en fase, faar stadig mindst én kugle dér, saa den lille fase aldrig
       forsvinder helt. oer: oploesningerne, én pr. fase; skjul: en liste
       pr. fase; lofter: hoejst saa mange kugler i hver fase. */
    function partikelTalFaser(oer, maks, skjul, ref, lofter) {
        maks = maks || 6;
        var r = oer.map(function (o, i) { return raaTal(o, maks, skjul && skjul[i], ref); });
        var stoerst = {}, f = 1;
        function loftI(i) { return (lofter && lofter[i]) || LOFT; }
        r.forEach(function (x, i) {
            var sum = 0;
            x.navne.forEach(function (s) { sum += x.ud[s]; });
            if (sum > loftI(i)) f = Math.min(f, loftI(i) / sum);
        });
        r.forEach(function (x) {
            x.navne.forEach(function (s) {
                x.ud[s] *= f;
                stoerst[s] = Math.max(stoerst[s] || 0, x.ud[s]);
            });
        });
        return r.map(function (x, i) {
            var ud = {}, sum = 0, loft = loftI(i);
            x.navne.forEach(function (s) {
                var y = stoerst[s] > maks * 2 ? x.ud[s] * maks * 2 / stoerst[s] : x.ud[s];
                ud[s] = Math.max(1, Math.round(y));
                sum += ud[s];
            });
            /* Afrundingen og mange smaa slags, der hver fik én, kan have
               skubbet fasen over sit loft */
            while (sum > loft) {
                var stoerste = x.navne.reduce(function (a, b) { return ud[b] > ud[a] ? b : a; });
                if (ud[stoerste] <= 1) break;
                ud[stoerste]--;
                sum--;
            }
            x.enkelte.forEach(function (s) { ud[s] = 1; });
            return ud;
        });
    }

    /* Ned til loftet i samme forhold: hver faar sin del rundet ned (mindst
       én), og resten gives til dem med den stoerste brøkdel. Er der flere
       slags end loftet, faar hver én. */
    function skalerNed(ud, navne, ialt, loft) {
        var f = loft / ialt, sum = 0, rest = [];
        navne.forEach(function (s) {
            var x = ud[s] * f;
            ud[s] = Math.max(1, Math.floor(x));
            sum += ud[s];
            rest.push({ s: s, broek: x - ud[s] });
        });
        rest.sort(function (a, b) { return b.broek - a.broek || (a.s < b.s ? -1 : 1); });
        for (var i = 0; sum < loft && i < rest.length; i++) { ud[rest[i].s]++; sum++; }
        /* Mange smaa slags, der hver fik én, kan have skubbet summen over */
        while (sum > loft) {
            var stoerst = navne.reduce(function (a, b) { return ud[b] > ud[a] ? b : a; });
            if (ud[stoerst] <= 1) break;
            ud[stoerst]--;
            sum--;
        }
    }

    /* Tilskuerioner: de ioner, der ikke tager del i nogen af de reaktioner,
       der kan ske med det, et forsoeg har at arbejde med. start: stofnavne
       i opstillingen (flaskerne, pulverglassene, glassene). Reaktionerne,
       der kan ske, findes paa papiret: en reaktion kan ske, naar alt paa
       dens venstre side er der (en ligevaegt og et bundfald ogsaa, naar
       alt paa hoejre side er der), og saa er dens produkter der ogsaa, saa
       de kan tage del i den naeste. Oploesningen af et fast stof goer ikke
       dets ioner aktive. De ioner, der kun kommer og staar, er tilskuere:
       i sb2.4 K+ og NO3-. Vand er der altid. Betingelser (fx koncentreret
       syre) regnes som opfyldt: saa hellere vise en ion for meget. */
    function tilskuerioner(start) {
        var har = { "H2O": true }, aktiv = {}, brugt = [], nyt = true;
        start.forEach(function (s) { har[s] = true; });
        function alle(side) { return side.every(function (l) { return har[l[1]]; }); }
        while (nyt) {
            nyt = false;
            REAKTIONER.forEach(function (rx, i) {
                if (brugt[i]) return;
                var begge = rx.slags === "ligevaegt" || rx.slags === "faeld";
                if (!alle(rx.venstre) && !(begge && alle(rx.hoejre))) return;
                brugt[i] = true;
                nyt = true;
                rx.venstre.concat(rx.hoejre).forEach(function (l) {
                    har[l[1]] = true;
                    if (rx.slags !== "oploes") aktiv[l[1]] = true;
                });
            });
        }
        return Object.keys(har).filter(function (s) {
            var st = STOFFER[s];
            return st && st.q && !aktiv[s];
        }).sort();
    }

    /* Det faste stofs indre, som zoomboblen viser det. Et salt er et
       iongitter med sit eget formelforhold, og forholdet staar allerede i
       stoffets egen reaktion: NaCl(s) -> Na+ + Cl- giver 1:1, og
       Pb(NO3)2(s) -> Pb2+ + 2 NO3- giver 1:2. Alt andet fast stof (metaller,
       molekylestoffer) er ens byggesten, der ligger taet. Et nyt salt faar
       altsaa sit gitter af sin egen reaktion, ikke af ny kode.

       **To slags reaktioner siger det samme** (K3): en *oploesning*, hvor
       stoffet staar alene til venstre, og en *faeldning*, hvor det staar
       alene til hoejre. Pb2+ + 2 I- -> PbI2(s) siger lige saa tydeligt, at
       gitteret er Pb2+ og I- i forholdet 1:2. Foer blev kun oploesningen
       laest, og et bundfald, der aldrig staar i et glas som pulver, blev
       derfor kaldt »ens byggesten«, selv om tabellen vidste bedre.
       Oploesningen gaar foerst, hvis begge findes: den er det udtrykkelige
       udsagn.

       **Ét stof paa den anden side er ikke et gitter:** Asc(s) -> C6H8O6 er
       et molekylestof, der loesner sig fra sine egne naboer, ikke et salt,
       der falder fra hinanden i to slags ioner. Saa er det ens byggesten -
       ellers stod der »Iongitter: C6H8O6 i forholdet 1«. */
    function gitter(navn) {
        var s = STOFFER[navn];
        if (!s || s.fase !== "s") return null;
        var dele = null;
        REAKTIONER.forEach(function (r) {
            if (dele || r.slags !== "oploes") return;
            if (r.venstre.length === 1 && r.venstre[0][1] === navn && r.venstre[0][0] === 1) dele = r.hoejre;
        });
        REAKTIONER.forEach(function (r) {
            if (dele || r.slags !== "faeld") return;
            if (r.hoejre.length === 1 && r.hoejre[0][1] === navn && r.hoejre[0][0] === 1) dele = r.venstre;
        });
        if (!dele || dele.length < 2) return { molekyle: navn, titel: formel(navn, true), tekst: "" };
        dele = dele.map(function (l) { return { navn: l[1], antal: l[0] }; });
        return {
            dele: dele, titel: formel(navn, true),
            tekst: "Iongitter: " + dele.map(function (d) { return formel(d.navn); }).join(" og ") +
                " i forholdet " + dele.map(function (d) { return d.antal; }).join(":")
        };
    }

    /* ----- Kuglens farve i zoomboblen (F83) -------------------------------
       Et stof, der HAR en farve i oploesning, beholder den: Fe3+ er gul,
       Cu2+ blaa, MnO4- violet. Det er kemi, og det er den samme farve,
       vaesken har.

       De farveloese ioner faar en farve, der kun er en **etiket**: den
       siger, hvilken ion det er, og intet om stoffet. Foer havde alle
       kationer den samme sandfarve og alle anioner den samme lyseblaa, og
       saa var to bundfald i den samme boble umulige at skelne fra hinanden.

       Farven vaelges **graadigt over hele farvecirklen**: hver ion faar den
       kandidat, der ligger laengst fra alle de farver, der allerede er i
       brug, ogsaa stoffernes egne. Saa er to ioner garanteret forskellige,
       og det er tabellen, der bestemmer, ikke tilfaeldet. Raekkefoelgen er
       stoftabellens egen, saa den samme ion har den samme farve hver gang.

       **Ladningen vises ikke med farven.** Et foersteudkast gav kationer
       varme toner og anioner kolde, men der er ikke otte tydeligt
       forskellige varme toner - to blege gule kugler ligner hinanden,
       uanset hvad tallene siger. Ladningen staar i forvejen paa kuglen
       (Pb²⁺, I⁻), og i et gitter er kationen tegnet mindre end anionen.
       Hele cirklen er derfor ledig, og det er den, der giver forskellen.

       Farven bruges KUN i zoomboblen. Vaeskens farve er `farve` og
       `fastFarve` som foer - en farveloes ion farver ikke en oploesning,
       selv om dens kugle er gul. */
    function hsl(h, s, l) {
        h = (((h % 360) + 360) % 360) / 60;
        var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h % 2 - 1)), m = l - c / 2, r, g, b;
        if (h < 1) { r = c; g = x; b = 0; }
        else if (h < 2) { r = x; g = c; b = 0; }
        else if (h < 3) { r = 0; g = c; b = x; }
        else if (h < 4) { r = 0; g = x; b = c; }
        else if (h < 5) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
    }

    /* Kandidaterne: hele farvecirklen. Hverken
       naesten hvide eller naesten sorte, saa formlen kan laeses paa dem, og
       ikke saa maettede, at en ion raaber »fare«. */
    function palet(h0, h1) {
        var ud = [], h, l, s;
        for (h = h0; h <= h1; h += 5) {
            for (l = 0.55; l <= 0.7401; l += 0.095) {
                for (s = 0.34; s <= 0.5601; s += 0.11) ud.push(hsl(h, s, l));
            }
        }
        return ud;
    }
    var ALLE = null;

    /* Hvor forskellige to farver ser ud. Groent vejer tungest, blaat
       mindst - som oejet. */
    function farveAfstand(a, b) {
        var dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
        return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db);
    }

    var kugleHusk = null, kugleAntal = -1;
    function kuglefarver() {
        var antal = Object.keys(STOFFER).length;
        if (kugleHusk && kugleAntal === antal) return kugleHusk;
        if (!ALLE) ALLE = palet(0, 354);
        var ud = {}, taget = [];
        Object.keys(STOFFER).forEach(function (n) {
            var s = STOFFER[n];
            if (s.farve && s.fase !== "s" && !s.sen) taget.push(s.farve);
        });
        Object.keys(STOFFER).forEach(function (n) {
            var s = STOFFER[n];
            if (!s.q || s.fase === "s" || s.farve || s.kugle) return;
            var kand = ALLE, bedst = null, bedstD = -1;
            kand.forEach(function (f) {
                var d = Infinity;
                taget.forEach(function (t) { d = Math.min(d, farveAfstand(f, t)); });
                if (d > bedstD) { bedstD = d; bedst = f; }
            });
            taget.push(bedst);
            ud[n] = bedst;
        });
        kugleHusk = ud;
        kugleAntal = antal;
        return ud;
    }

    function kuglefarve(navn) {
        var s = STOFFER[navn];
        if (s && s.kugle) return s.kugle;
        if (s && s.farve) return s.farve;
        if (!s || !s.q) return { r: 190, g: 196, b: 205 };
        return kuglefarver()[navn] || { r: 190, g: 196, b: 205 };
    }

    /* ----- Atomerne (M10) ------------------------------------------------
       Et molekyle tegnes af atomer, og et atom ser ens ud, uanset hvilket
       molekyle det sidder i: kulstof graat, ilt roedt, brint hvidt, brom
       orange. Det er kemi og hoerer derfor i stoftabellen som data - ikke
       i mikro.js, der ikke maa kende ét stof. Atomernes udseende staar
       her i stedet for i hvert enkelt molekyle, saa det Br, der sidder
       paa en kaede, og det Br, der svoemmer frit i et Br2, har samme
       farve - det er dét, der goer overfoerslen laeselig.

       rad er atomets radius i molekylets egne enheder (en kaede af seks C
       er cirka 30 bred). maerke: symbolet skrives i atomet, naar det
       sidder alene paa et molekyle som en substituent.
       Atomer, tabellen ikke naevner, tegnes i en neutral graa - saa kan en
       ny model tegnes, foer nogen har taget stilling til farven. */
    var ATOMER = {};
    var ATOM_STD = { rad: 4, lys: "#c8ced6", moerk: "#5a626c", skrift: "#1a1d22", maerke: false };

    function defAtom(symbol, e) {
        ATOMER[symbol] = {
            symbol: symbol,
            rad: e.rad || ATOM_STD.rad,
            lys: e.lys || ATOM_STD.lys,
            moerk: e.moerk || ATOM_STD.moerk,
            skrift: e.skrift || ATOM_STD.skrift,
            maerke: !!e.maerke,
            /* K7: atommassen i u. Den bruges kun, hvor et stof ikke har sin
               egen M (molmasse nedenfor) - gasserne og vandet */
            u: e.u || 0
        };
        return ATOMER[symbol];
    }

    function atom(symbol) {
        return ATOMER[symbol] || ATOM_STD;
    }

    /* Molmassen i g/mol (K7): stoffets egen M, eller summen af atomernes
       masser, naar tabellen ikke giver den - gasserne og vandet har ingen
       M, for de vejes aldrig. Et gram-stof og et stof med et atom, tabellen
       ikke kender massen af, giver 0. Zoomboblen i et glas med gas bruger
       den: ved samme temperatur er farten omvendt proportional med
       kvadratroden af molmassen. */
    function molmasse(navn) {
        var s = STOFFER[navn], sum = 0, a;
        if (!s || s.gram) return 0;
        if (s.M > 0) return s.M;
        for (a in (s.atomer || {})) {
            if (!Object.prototype.hasOwnProperty.call(s.atomer, a)) continue;
            if (!ATOMER[a] || !ATOMER[a].u) return 0;
            sum += ATOMER[a].u * s.atomer[a];
        }
        return sum;
    }

    /* Stoffets molekylemodel, eller null. Ioner og store molekyler, der
       ikke har en, tegnes som kugler med formlen paa - som foer M10. */
    function model(navn) {
        var s = STOFFER[navn];
        return s && s.model ? s.model : null;
    }

    /* ----- Faremaerkning ------------------------------------------------------ */
    /* K7: gas (GHS04, gas under tryk) staar efter oxiderende, i GHS'
       egen raekkefoelge. Det er FLASKENS maerke og ikke stoffets: det
       saettes af trykflasken i udstyr.js (maerker), og intet stof i
       tabellen har det. En liste uden gas er filtreret som foer. */
    var MAERKER = ["brandfarlig", "oxiderende", "gas", "aetsende", "giftig", "sundhedsfare", "kronisk", "miljoe"];
    /* Piktogrammernes danske navne, som de staar under dem i panelet (F74) */
    var MAERKE_NAVN = {
        brandfarlig: "Brandfarlig", oxiderende: "Brandnærende", gas: "Gas under tryk", aetsende: "Ætsende", giftig: "Akut giftig",
        sundhedsfare: "Sundhedsskadelig", kronisk: "Alvorlig sundhedsfare", miljoe: "Miljøfare"
    };

    /* Faretrinnet for hvert stof i oploesningen, som er naaet */
    function farer(o) {
        var ud = [];
        if (!o) return ud;
        for (var s in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
            var st = STOFFER[s];
            if (!st || !st.fare || o.n[s] <= 0.5) continue;
            var c = st.fase === "s" ? Infinity : (o.V > 1e-9 ? o.n[s] / o.V : Infinity);
            for (var i = 0; i < st.fare.length; i++) {
                /* K8: med - trinnet gaelder kun, naar ogsaa det stof er der
                   (saltsyre er H+ MED Cl-; 1 M svovlsyre er ikke saltsyre) */
                var med = st.fare[i].med;
                if (med && !((o.n[med] || 0) > 0.5)) continue;
                if (c >= (st.fare[i].over || 0)) { ud.push({ stof: s, trin: st.fare[i] }); break; }
            }
        }
        /* M14: en fase hexan er brandfarlig, uanset hvad der er oploest i
           den. Oploesningsmidlet staar i sol (og i soler efter en blanding
           paa papiret), ikke i n, saa det spoerges der om her. */
        if (o.V > 0.05) {
            [o.sol].concat(o.soler || []).forEach(function (sn) {
                var sst = sn && STOFFER[sn];
                if (sst && sst.fare && sst.fare.length) ud.push({ stof: sn, trin: sst.fare[0] });
            });
        }
        return ud;
    }

    /* Piktogrammerne paa etiketten, i fast raekkefoelge */
    function faremaerker(o) {
        var set = {};
        farer(o).forEach(function (f) { (f.trin.maerker || []).forEach(function (m) { set[m] = true; }); });
        return MAERKER.filter(function (m) { return set[m]; });
    }

    /* ----- Gas i et glas (K7) ---------------------------------------------
       En oploesning holder ikke paa en gas: det, der dannes, bobler ud
       (tapGas). Et glas, der OPSAMLER gas - et maaleglas paa hovedet i et
       pneumatisk kar - har i stedet et GASRUM:

           { n: { "H2(g)": µmol, ... }, T }

       Gassen er en idealgas ved 1 atm, saa rumfanget foelger af
       stofmaengden alene: V = n · Vm(T), 24,06 mL pr. mmol ved 20 °C. Lige
       store rumfang gas indeholder lige mange molekyler (Avogadro), og det
       er hele pointen i knaldgas: 40 mL H2 og 20 mL O2 er to til en.

       Luft er 21 % O2 og 79 % N2 (argonen regnet med til N2). Den loeber
       ind i glasset, naar vandet loeber ud (bord.js), og dens dioxygen er
       lige saa god til et knald som flaskens - kun er der mindre af den.

       En reaktion med antaendes i stoftabellen (knaldgas) loeber IKKE i en
       oploesning, men i et gasrum, naar det antaendes ved en flamme:
       antaend loeber den til ende paa én gang og siger, hvor meget energi
       der blev frigivet. brandbar paa reaktionen er den mindste andel af
       gassen, hvert udgangsstof skal have, for at den kan antaendes; er
       der mindre, sker der ingenting. Styrken er energien delt med den stoerste, et glas af
       samme rumfang kan give (antaendMaks): 1 er den bedste blanding. */
    var LUFT = { "O2(g)": 0.21, "N2(g)": 0.79 };

    /* mL pr. µmol idealgas ved T °C og 1 atm (22,414 mL/mmol ved 0 °C) */
    function molrumfang(T) {
        return 22.414e-3 * ((T === undefined ? 20 : T) + 273.15) / 273.15;
    }

    function gasrum(e) {
        var rum = { n: {}, T: e && typeof e.T === "number" ? e.T : 20 };
        var u = (e && e.umol) || {};
        for (var s in u) if (Object.prototype.hasOwnProperty.call(u, s) && u[s] > 0) rum.n[s] = u[s];
        return rum;
    }

    /* Rumfanget i mL af én gas (navn) eller af hele gassen */
    function gasMl(rum, navn) {
        if (!rum || !rum.n) return 0;
        var Vm = molrumfang(rum.T), sum = 0;
        if (navn) return (rum.n[navn] || 0) * Vm;
        for (var s in rum.n) if (Object.prototype.hasOwnProperty.call(rum.n, s)) sum += rum.n[s];
        return sum * Vm;
    }

    function gasUmol(mL, T) { return mL / molrumfang(T); }

    /* Laeg mL af en gas (eller af luft: navn "luft") i rummet */
    function gasTil(rum, navn, mL) {
        if (!(mL > 0)) return;
        var u = gasUmol(mL, rum.T);
        if (navn === "luft") {
            for (var s in LUFT) if (Object.prototype.hasOwnProperty.call(LUFT, s)) rum.n[s] = (rum.n[s] || 0) + u * LUFT[s];
            return;
        }
        rum.n[navn] = (rum.n[navn] || 0) + u;
    }

    /* Tag en broekdel af hele gassen ud (den bobler ud eller stroemmer ud
       af aabningen). Returnerer det, der blev taget ud, som et nyt rum. */
    function gasUd(rum, broek) {
        var ud = { n: {}, T: rum.T };
        broek = Math.max(0, Math.min(1, broek));
        for (var s in rum.n) {
            if (!Object.prototype.hasOwnProperty.call(rum.n, s)) continue;
            ud.n[s] = rum.n[s] * broek;
            rum.n[s] -= ud.n[s];
            if (rum.n[s] < 1e-6) delete rum.n[s];
        }
        return ud;
    }

    /* Faremaerkerne paa en gas: maerkerne fra hver gas, der er mere end
       en procent af, i fast raekkefoelge. ekstra: flaskens egne (gas). */
    function gasFaremaerker(rum, ekstra) {
        var set = {}, ialt = 0, s;
        (ekstra || []).forEach(function (m) { set[m] = true; });
        if (rum && rum.n) {
            for (s in rum.n) if (Object.prototype.hasOwnProperty.call(rum.n, s)) ialt += rum.n[s];
            for (s in rum.n) {
                if (!Object.prototype.hasOwnProperty.call(rum.n, s) || !(rum.n[s] > 0.01 * ialt)) continue;
                var st = STOFFER[s];
                if (st && st.fare && st.fare[0]) (st.fare[0].maerker || []).forEach(function (m) { set[m] = true; });
            }
        }
        return MAERKER.filter(function (m) { return set[m]; });
    }

    /* De reaktioner, der kan antaendes: alle udgangsstoffer er gasser */
    function antaendelige() {
        return REAKTIONER.filter(function (rx) {
            return rx.antaendes && rx.venstre.every(function (l) { return STOFFER[l[1]] && STOFFER[l[1]].fase === "g"; });
        });
    }

    /* Gassen i rummet antaendes. Hver reaktion, der kan, loeber til ende,
       og rummet aendres: udgangsstofferne bruges, og produkter, der er
       gasser, bliver i rummet. Det, der ikke er gas (vandet), kommer ud i
       svaret som fortaettet, µmol pr. stof. Svaret:
         { energi: J, fortaettet: { H2O: µmol }, reaktioner: [{ id, xi }] } */
    function antaend(rum) {
        var ud = { energi: 0, fortaettet: {}, reaktioner: [] };
        if (!rum || !rum.n) return ud;
        antaendelige().forEach(function (rx) {
            var ialt = 0, s;
            for (s in rum.n) if (Object.prototype.hasOwnProperty.call(rum.n, s)) ialt += rum.n[s];
            if (!(ialt > 0)) return;
            var bb = rx.brandbar, lav = false;
            if (bb) for (s in bb) if (Object.prototype.hasOwnProperty.call(bb, s) && (rum.n[s] || 0) / ialt < bb[s]) lav = true;
            if (lav) return;
            var xi = Infinity;
            rx.venstre.forEach(function (l) { xi = Math.min(xi, (rum.n[l[1]] || 0) / l[0]); });
            if (!(xi > 1e-6)) return;
            rx.venstre.forEach(function (l) {
                rum.n[l[1]] -= xi * l[0];
                if (rum.n[l[1]] < 1e-6) delete rum.n[l[1]];
            });
            rx.hoejre.forEach(function (l) {
                var st = STOFFER[l[1]];
                if (st && st.fase === "g") rum.n[l[1]] = (rum.n[l[1]] || 0) + xi * l[0];
                else ud.fortaettet[l[1]] = (ud.fortaettet[l[1]] || 0) + xi * l[0];
            });
            ud.energi += xi * 1e-6 * Math.abs(rx.dH) * 1000;
            ud.reaktioner.push({ id: rx.id, xi: xi });
        });
        return ud;
    }

    /* Den stoerste energi (J), et glas med mL gas kan give: den bedste
       blanding af udgangsstofferne i den reaktion, der giver mest */
    function antaendMaks(mL, T) {
        var n = gasUmol(mL, T), bedst = 0;
        antaendelige().forEach(function (rx) {
            var sum = 0;
            rx.venstre.forEach(function (l) { sum += l[0]; });
            bedst = Math.max(bedst, n / sum * 1e-6 * Math.abs(rx.dH) * 1000);
        });
        return bedst;
    }

    NK.Stof = {
        MAERKER: MAERKER,
        MAERKE_NAVN: MAERKE_NAVN,
        farer: farer,
        faremaerker: faremaerker,
        STOFFER: STOFFER,
        REAKTIONER: REAKTIONER,
        PAR: PAR,
        VAND: VAND,
        VARMEKAP: VARMEKAP,
        KW: KW,
        vantHoff: true,
        Kved: Kved,
        ionprodukt: ionprodukt,
        maetningsT: maetningsT,
        def: def,
        stof: stof,
        formel: formel,
        reaktion: reaktion,
        par: par,
        afstemt: afstemt,
        ligning: ligning,
        ny: ny,
        kopi: kopi,
        lav: lav,
        opskrift: opskrift,
        tilsaet: tilsaet,
        konc: konc,
        del: del,
        bland: bland,
        faste: faste,
        fastIalt: fastIalt,
        pH: pH,
        tapGas: tapGas,
        skridt: skridt,
        farve: farve,
        basisfarve: basis,
        gennem: gennem,
        /* F115: den samlede absorbans gennem lysvejen l - det tal, farve()
           regner med. Bruges af bordet til at vaelge en pyts tykkelse */
        absorbans: function (o, l) { return o && o.V > 0 ? lag(o, l).ialt : 0; },
        /* K8: bordets egen farvestyrke for et stof (BORD_VALG.farveK) */
        saetFarveK: saetFarveK,
        kAf: kAf,
        arrhenius: arrhenius,
        uklar: uklar,
        fastFarve: fastFarve,
        partikelTal: partikelTal,
        partikelTalFaser: partikelTalFaser,
        refAf: refAf,
        bundfaldSes: bundfaldSes,
        SE_MIN: SE_MIN,
        synlig: synlig,
        tilskuerioner: tilskuerioner,
        PARTIKEL_MIN: PARTIKEL_MIN,
        PARTIKEL_LOFT: LOFT,
        /* Det konstante bidrag til oploesningen af fast stof, µmol/s (F34) */
        OPLOES_K0: 3,
        gitter: gitter,
        kuglefarve: kuglefarve,
        farveAfstand: farveAfstand,
        /* Masse som maengde (M13) */
        erGram: erGram,
        andele: andele,
        restAndel: restAndel,
        gram: gram,
        gramAf: gramAf,
        masse: masse,
        toerInd: toerInd,
        tagUd: tagUd,
        maengdeTekst: maengdeTekst,
        /* To vaeskefaser (M14) */
        solvent: solvent,
        fordelingstal: fordelingstal,
        fordelingsMaal: fordelingsMaal,
        fordel: fordel,
        iFase: iFase,
        /* Molekylet i zoomboblen (M10) */
        defAtom: defAtom,
        atom: atom,
        molmasse: molmasse,
        ATOMER: ATOMER,
        model: model,
        /* Gas i et glas (K7) */
        LUFT: LUFT,
        molrumfang: molrumfang,
        gasrum: gasrum,
        gasMl: gasMl,
        gasUmol: gasUmol,
        gasTil: gasTil,
        gasUd: gasUd,
        gasFaremaerker: gasFaremaerker,
        antaendelige: antaendelige,
        antaend: antaend,
        antaendMaks: antaendMaks
    };

    /* Vand kender alle forsoeg. Modellen er ét O med to H - den bruges
       kun, hvor et forsoeg beder om at se vandet som molekyler (M10). */
    def("H2O", {
        formel: "H₂O", q: 0, fase: "l", navn: "vand", atomer: { H: 2, O: 1 },
        model: { atomer: [["H", -4.2, 4], ["H", 4.2, 4], ["O", 0, 0]], bindinger: [[2, 0], [2, 1]] }
    });
}());
