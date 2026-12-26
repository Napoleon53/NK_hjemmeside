/* =====================================================================
   beholder.js - det, en beholder paa bordet kan: rumme, blande, haelde

   En beholder er en genstand (fra bord.js) med
     indhold   den blandede oploesning (NK.Stof)
     lag       et lag, der endnu ikke er blandet ind: det, der lige er
               haeldt eller dryppet i (oeverst), eller det, der er
               oploest fra fast stof i bunden (lagBund)
     fase2     en anden vaeskefase i det samme glas (M14): en oploesning
               med sol sat til et oploesningsmiddel i stoftabellen.
               gg.indhold er ALTID den vandige fase - ogsaa naar den er
               tom - saa alt det, der spoerger om indholdet, svarer som
               foer. Uden fase2 er intet i denne fil anderledes end foer.
               Raekkefoelgen paa skaermen kommer af massefylden: hexan
               (0,66) ligger oeverst, vand nederst
     bund      hvor meget bundfaldet har lagt sig (0-1); rystning
               hvirvler det op igen
     niveau    vaeskens overflade paa tegnebordet, sat af tegningen
     flager    glinsende krystaller af et fast stof med glimmer (PbI2,
               »den gyldne regn«, K3): { u, v } er broekdele af glassets
               bredde og vaeskens hoejde, saa tegningen kan saette dem ind
   Alt fast stof ligger i oploesningens n som stoffer med fase "s".
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var Stof = NK.Stof;
    var B = {};
    NK.Beholder = B;

    B.BLAND = { diffusion: 0.06, ryst: 3, roer: 4, bobler: 1.5, lagMaks: 3,
        /* M14: farten mod fordelingsligevaegten (1/s). I et glas, der staar
           stille, sker det kun gennem graensefladen og tager et minut; naar
           der rystes, er det sekunder. Det er hele pointen i »prop i og
           ryst«, saa forskellen skal kunne maerkes. */
        fordel: 0.05, fordelRyst: 2.4, fordelRoer: 0.8 };
    /* tauFase: de to faser roerer hinanden og gaar mod samme temperatur */
    B.TEMP = { stue: 20, tauLuft: 40, tauVarme: 10, kog: 100, tauFase: 3 };

    /* Glinsende krystaller (K3, som den gamle sc2.7): et fast stof med
       glimmer ses som flager, der daler ned gennem vaesken og glimter, saa
       de foerste krystaller kan ses, laenge foer der er et bundfald. 5
       flager fra den foerste krystal, én mere pr. 2,5 mg, hoejst 80. Under
       omroering hvirvler de rundt; i ro daler de til bunds. Kun til
       tegningen: kemien staar i indholdet. */
    B.opdaterFlager = function (gg, dt, urolig) {
        var o = gg.indhold, m = 0, n = 0, farve = null;
        if (o && o.V > 0.5) {
            Stof.faste(o).forEach(function (f) {
                if (!f.stof.glimmer) return;
                n += f.umol;
                m += f.umol * (f.stof.M || 0) * 1e-6;
                farve = farve || f.stof.farve;
            });
        }
        /* Under 0,5 µmol er der intet fast stof (som fastIalt) */
        var antal = n >= 0.5 ? Math.min(80, 5 + Math.round(m * 400)) : 0;
        if (!antal && !(gg.flager && gg.flager.length)) return;
        var fl = gg.flager = gg.flager || [], r = NK.r, i, f, levende = 0;
        if (farve) gg.flageFarve = farve;
        for (i = 0; i < fl.length; i++) if (!fl[i].doed) levende++;
        for (; levende < antal; levende++) {
            fl.push({ u: r(0.1, 0.9), v: r(0.12, 0.9), a: r(0, 6.28), s: r(0.016, 0.032), alfa: 0,
                      fart: r(1.5, 4.5), fase: r(0, 6.28), vv: r(0.1, 0.22), ru: r(0.08, 0.38), th: r(0, 6.28), vmaal: r(0.05, 0.9) });
        }
        for (i = fl.length - 1; i >= 0 && levende > antal; i--) if (!fl[i].doed) { fl[i].doed = true; levende--; }
        var bund = 0.02 + 0.04 * (gg.bund || 0);
        for (i = fl.length - 1; i >= 0; i--) {
            f = fl[i];
            if (f.doed) {
                f.alfa -= dt * 2.5;
                if (f.alfa <= 0.02) { fl.splice(i, 1); continue; }
            } else f.alfa = Math.min(1, f.alfa + dt * 2);
            if (urolig) {
                f.th += dt * 4;
                f.u = NK.mod(f.u, 0.5 + f.ru * Math.sin(f.th), 6, dt);
                if (Math.random() < dt * 0.5) f.vmaal = r(0.05, 0.9);
                f.v = NK.mod(f.v, f.vmaal, 1.5, dt);
                f.a += dt * 3;
            } else if (f.v > bund) {
                f.v = Math.max(bund, f.v - f.vv * dt);
                f.u = NK.klamp(f.u + Math.sin(f.fase + f.v * 9) * 0.03 * dt, 0.06, 0.94);
                f.a += dt * 0.8;
            }
        }
    };

    B.er = function (gg) {
        return !!(gg && gg.kan && gg.kan.holder && gg.indhold);
    };

    /* ----- To vaeskefaser (M14) ------------------------------------------
       Vaeskelagene i glasset, den oeverste foerst. Uden en anden fase er
       der én post, og den er gg.indhold - den vandige, ogsaa naar et
       organisk oploesningsmiddel er det eneste, der er i glasset. En fase
       uden rumfang er ikke med, saa den, der loeber ud ved en haeldning,
       altid er den oeverste, der faktisk er noget af. */
    B.faser = function (gg) {
        var ud = [];
        var Vv = gg.indhold ? gg.indhold.V + (gg.lag ? gg.lag.V : 0) : 0;
        if (gg.indhold && Vv > 1e-9) ud.push({ o: gg.indhold, sol: null, mf: 1, V: Vv });
        if (gg.fase2 && gg.fase2.V > 1e-9) {
            var sv = Stof.solvent(gg.fase2.sol);
            ud.push({ o: gg.fase2, sol: gg.fase2.sol, mf: sv ? sv.massefylde : 0.8, V: gg.fase2.V });
        }
        /* Letteste oeverst */
        ud.sort(function (a, b) { return a.mf - b.mf; });
        if (!ud.length && gg.indhold) ud.push({ o: gg.indhold, sol: null, mf: 1, V: 0 });
        return ud;
    };

    /* Den nederste fase, der HAR vaeske i sig - dér, hvor det faste stof
       ligger (M13). Er den vandige fase toer, og staar der en organisk
       oven paa, ligger kornene i den: en ekstraktion i rent heptan skal
       kunne komme i gang, og et korn kan ikke ligge i ingenting. */
    B.bundfase = function (gg) {
        var fs = B.faser(gg);
        var ned = fs[fs.length - 1];
        return ned && ned.V > 0.02 ? ned.o : gg.indhold;
    };

    /* Fasens egen farve, som den tegnes. Er der intet oploest i en
       organisk fase, er det oploesningsmidlets egen tone fra
       stoftabellen - ellers stoffernes, som i vandet. */
    B.faseFarve = function (gg, fase, retning) {
        return Stof.farve(fase.o, B.lysvej(gg, retning)) || Stof.basisfarve(fase.o);
    };

    /* Den fase, en vaeske med oploesningsmidlet sol hoerer til. To
       organiske vaesker blander sig med hinanden, saa der er hoejst to
       faser i et glas; fasen hedder den, der er mest af. */
    function tilFase(gg, sol) {
        if (!sol) return gg.indhold;
        if (!gg.fase2) gg.fase2 = Stof.ny(gg.indhold ? gg.indhold.T : B.TEMP.stue, sol);
        return gg.fase2;
    }

    function fasenErTom(f) {
        if (!f || f.V >= 0.001) return false;
        for (var x in f.n) if (Object.prototype.hasOwnProperty.call(f.n, x) && Math.abs(f.n[x]) > 1e-6) return false;
        return true;
    }

    B.volumen = function (gg) {
        if (!gg.indhold) return 0;
        return gg.indhold.V + (gg.lag ? gg.lag.V : 0) + (gg.fase2 ? gg.fase2.V : 0);
    };

    B.fastIalt = function (gg) {
        return (gg.indhold ? Stof.fastIalt(gg.indhold) : 0) + (gg.lag ? Stof.fastIalt(gg.lag) : 0)
            + (gg.fase2 ? Stof.fastIalt(gg.fase2) : 0);
    };

    /* M13: en inddampet petriskaal med 1,5 g fedt i er ikke tom, selv om
       der hverken er vaeske eller bundfald i den. TOER_MIN er et halvt
       milligram - under det er der ikke noget at veje. */
    B.TOER_MIN = 0.0005;

    B.tom = function (gg) {
        return B.volumen(gg) < 0.05 && B.fastIalt(gg) < 0.5 && B.toerstof(gg) < B.TOER_MIN;
    };

    /* Massen i gram af alt det, der ikke er oploesningsmiddel */
    B.toerstof = function (gg) {
        if (!gg.indhold) return 0;
        return Stof.masse(gg.indhold) + (gg.lag ? Stof.masse(gg.lag) : 0)
            + (gg.fase2 ? Stof.masse(gg.fase2) : 0);
    };

    /* Massen i gram af ét stof, og af en bestanddel (bundet som fri) */
    B.gram = function (gg, navn) {
        if (!gg.indhold) return 0;
        return Stof.gram(gg.indhold, navn) + (gg.lag ? Stof.gram(gg.lag, navn) : 0)
            + (gg.fase2 ? Stof.gram(gg.fase2, navn) : 0);
    };

    B.gramAf = function (gg, del) {
        if (!gg.indhold) return 0;
        return Stof.gramAf(gg.indhold, del) + (gg.lag ? Stof.gramAf(gg.lag, del) : 0)
            + (gg.fase2 ? Stof.gramAf(gg.fase2, del) : 0);
    };

    /* Tager en broekdel af indholdet ud (M13): det, morteren slynger ud,
       det, filteret holder tilbage, det, der bliver siddende paa
       glasvaeggen. hvad: "fast", "oploest" eller "alt" - se Stof.tagUd.
       Alle faser og laget giver deres del, saa massen er bevaret. */
    B.tagUd = function (gg, broek, hvad) {
        var ud = Stof.ny(gg.indhold ? gg.indhold.T : B.TEMP.stue);
        if (!gg.indhold) return ud;
        /* Skal vaesken med, er det en haeldning, og saa gaelder reglen om
           den oeverste fase (M14) - ikke en blanding paa papiret */
        if (hvad === "alt") return B.udtag(gg, B.volumen(gg) * NK.klamp(broek, 0, 1));
        [gg.indhold, gg.lag, gg.fase2].forEach(function (x) {
            if (!x) return;
            Stof.bland(ud, Stof.tagUd(x, broek, hvad));
        });
        if (gg.lag && gg.lag.V < 0.001 && Stof.fastIalt(gg.lag) < 0.5) { gg.lag = null; gg.lagBund = false; }
        return ud;
    };

    /* Inddampning til toerhed: oploesningsmidlet gaar, stofferne bliver
       staaende. Det er den handling, en ekstraktion slutter med. */
    B.inddamp = function (gg) {
        if (!gg.indhold) return;
        [gg.indhold, gg.lag, gg.fase2].forEach(function (x) { if (x) x.V = 0; });
        if (gg.lag) { Stof.bland(gg.indhold, gg.lag); gg.lag = null; gg.lagBund = false; }
        if (gg.fase2) { gg.fase2.sol = null; Stof.bland(gg.indhold, gg.fase2); gg.fase2 = null; }
        delete gg.indhold.soler;
        Stof.toerInd(gg.indhold);
        gg.koger = false;
    };

    /* Hele indholdet, som om det var blandet (kopi). Med to faser er det
       en blanding PAA PAPIRET: den er rigtig om rumfang, masse,
       temperatur og stofmaengder, og det er dem, den bruges til. Farven
       og tegningen spoerger faserne hver for sig (B.faser). */
    B.samlet = function (gg) {
        var o = Stof.kopi(gg.indhold);
        if (gg.lag) Stof.bland(o, Stof.kopi(gg.lag));
        if (gg.fase2) Stof.bland(o, Stof.kopi(gg.fase2));
        return o;
    };

    /* pH i glasset, som et pH-meter maaler den (F96): i den vandige
       fase, for det er dér, elektroden sidder, og dér H⁺ er. En blanding
       paa papiret (B.samlet) lader hexanens rumfang fortynde H⁺, og med
       5 mL vand og 5 mL hexan gav det 0,3 for hoej en pH. Er der kun én
       fase med vaeske i, og er den vand, er svaret det samme som foer,
       byte for byte. Panelet, aflaesningen, meteret og vilkaaret spoerger
       alle her.
       F112: et glas, hvis vaeske er et organisk oploesningsmiddel, har
       ingen pH. Er der en anden fase, og er vandfasen (indholdet plus
       laget) under PH_VAND, er svaret null, som for et toert glas - foer
       stod flasken med heptan og filtratet i petriskaalen med »pH 7,0«.
       Et glas uden anden fase svarer som foer, ogsaa med meget lidt vand. */
    B.PH_VAND = 0.05;
    B.pH = function (gg) {
        if (!gg.indhold) return null;
        if (gg.fase2 && gg.fase2.V > 1e-9 && gg.indhold.V + (gg.lag ? gg.lag.V : 0) < B.PH_VAND) return null;
        if (!gg.fase2 || B.faser(gg).length < 2) return Stof.pH(B.samlet(gg));
        var vand = Stof.kopi(gg.indhold);
        if (gg.lag) Stof.bland(vand, Stof.kopi(gg.lag));
        return Stof.pH(vand);
    };

    B.toem = function (gg) {
        gg.indhold = Stof.ny(gg.indhold ? gg.indhold.T : B.TEMP.stue);
        gg.lag = null;
        gg.lagBund = false;
        gg.fase2 = null;
        gg.bund = 0;
    };

    /* Vaeske kommer i. Haeldes der (blandet = true), blander straalen det
       meste ind med det samme. Dryppes der, lander draaben i et lag i
       toppen sammen med lidt af det, der var i forvejen, og reagerer
       der, til laget blandes ind ved diffusion, rystning eller omroering. */
    B.haeldI = function (gg, d, blandet) {
        if (d.V <= 0 && Stof.fastIalt(d) <= 0) return;
        /* M14: en vaeske, der ikke er vandig, laegger sig i sin egen fase.
           Den blandes aldrig ind i vandet - heller ikke naar der haeldes,
           og heller ikke naar glasset er tomt. */
        if (d.sol) {
            var f = tilFase(gg, d.sol);
            if (f.sol !== d.sol && d.V > f.V) f.sol = d.sol;
            Stof.bland(f, d);
            return;
        }
        if (blandet || gg.indhold.V < 0.5 || (gg.lag && gg.lagBund)) {
            if (gg.lag && !gg.lagBund) { Stof.bland(gg.indhold, gg.lag); gg.lag = null; }
            Stof.bland(gg.indhold, d);
            return;
        }
        if (!gg.lag) {
            gg.lag = Stof.del(gg.indhold, Math.min(B.BLAND.lagMaks, gg.indhold.V * 0.4));
            gg.lagBund = false;
        }
        Stof.bland(gg.lag, d);
        if (gg.lag.V > gg.indhold.V * 0.8) {
            Stof.bland(gg.indhold, gg.lag);
            gg.lag = null;
        }
    };

    /* Fast stof lander i bunden og oploeses i et lag dernede */
    B.tilsaetFast = function (gg, navn, umol) {
        if (gg.indhold.V < 0.5) { Stof.tilsaet(gg.indhold, navn, umol); return; }
        if (gg.lag && !gg.lagBund) { Stof.bland(gg.indhold, gg.lag); gg.lag = null; }
        if (!gg.lag) {
            gg.lag = Stof.del(gg.indhold, Math.min(B.BLAND.lagMaks, gg.indhold.V * 0.3));
            gg.lagBund = true;
        }
        Stof.tilsaet(gg.lag, navn, umol);
    };

    /* Tager mL ud fra toppen: foerst laget i toppen, saa resten.
       M14: er der to faser, loeber den OEVERSTE ud, og der kommer kun én
       vaeske ud ad gangen. En haeldning, der vil have mere, end den
       oeverste fase rummer, faar kun den - vil man have den nederste,
       skal den oeverste haeldes af foerst, praecis som i laboratoriet. */
    B.udtag = function (gg, mL) {
        /* K6: fast stof i stykker (kobberspaaner) bliver i glasset. Det
           tages ud af hver del af glasset foer haeldningen og laegges
           tilbage samme sted bagefter, saa resten af funktionen er
           uaendret - og uden et stof med stykker sker der ingenting */
        var gemt = gemStykker(gg);
        var ud = udtagVaeske(gg, mL);
        if (gemt) gemt.forEach(function (g) {
            /* Er laget eller den anden fase haeldt helt ud, ligger
               stykkerne i bunden af glasset - i den vandige fase */
            var o = g.o === gg.lag || g.o === gg.fase2 ? g.o : gg.indhold;
            o.n[g.s] = (o.n[g.s] || 0) + g.n;
        });
        return ud;
    };

    function gemStykker(gg) {
        var gemt = null;
        [gg.indhold, gg.lag, gg.fase2].forEach(function (o) {
            if (!o || !o.n) return;
            for (var s in o.n) {
                if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
                var st = Stof.STOFFER[s];
                if (!st || !st.stykker) continue;
                (gemt = gemt || []).push({ o: o, s: s, n: o.n[s] });
                delete o.n[s];
            }
        });
        return gemt;
    }

    function udtagVaeske(gg, mL) {
        var ud = Stof.ny(gg.indhold.T);
        if (B.volumen(gg) <= 0 || mL <= 0) return ud;
        if (gg.fase2 && gg.fase2.V > 1e-9) {
            var oeverst = B.faser(gg)[0];
            if (oeverst.o === gg.fase2) {
                var u2 = Stof.del(gg.fase2, Math.min(mL, gg.fase2.V));
                if (fasenErTom(gg.fase2) && Stof.fastIalt(gg.fase2) < 0.5) gg.fase2 = null;
                return u2;
            }
            mL = Math.min(mL, gg.indhold.V + (gg.lag ? gg.lag.V : 0));
            if (mL <= 0) return ud;
        }
        if (gg.lag && !gg.lagBund) {
            var fraLag = Stof.del(gg.lag, Math.min(mL, gg.lag.V));
            Stof.bland(ud, fraLag);
            mL -= fraLag.V;
            if (gg.lag.V < 0.001) gg.lag = null;
        }
        if (mL > 1e-6) Stof.bland(ud, Stof.del(gg.indhold, mL));
        if (gg.lag && gg.lagBund && gg.indhold.V < 0.001 && mL > 1e-6) {
            Stof.bland(ud, Stof.del(gg.lag, Math.min(mL, gg.lag.V)));
            if (gg.lag.V < 0.001) gg.lag = null;
        }
        return ud;
    };

    /* Alt indhold tages ud (til affald, vask eller en pyt) */
    B.udtagAlt = function (gg) {
        var ud = B.samlet(gg);
        B.toem(gg);
        return ud;
    };

    /* Lysvejen gennem beholderen, i reagensglas-enheder (vejlaengde 1).
       Fra siden er den glassets egen, og den staar fast. Ovenfra er den
       vaeskens dybde, og den vokser altsaa med rumfanget: derfor ser en
       ren fortynding ens ud ovenfra og lysere fra siden.
       Se NK.Udstyr.vejOvenfra. */
    B.lysvej = function (gg, retning) {
        if (retning === "ovenfra") return NK.Udstyr.vejOvenfra(gg.type, B.volumen(gg));
        return gg.type.vejlaengde || 1;
    };

    /* Farven af vaesken, set gennem denne beholder.
       retning: "ovenfra" for kigget ned i glasset, ellers gennem siden. */
    B.farve = function (gg, retning) {
        if (!gg.indhold || B.volumen(gg) < 0.02) return null;
        /* M14: det, der loeber ud af glasset, kommer fra den oeverste fase,
           saa straalen har dens farve og ikke en blanding af to */
        var fs = B.faser(gg);
        if (fs.length > 1) return B.faseFarve(gg, fs[0], retning);
        return Stof.farve(B.samlet(gg), B.lysvej(gg, retning)) || Stof.VAND;
    };

    /* Tidens gang i beholderen.
       s = { T: omgivelsernes temperatur, tau, ryst (0-1), roer (bool),
             effekt: W fra en varmeplade med effekt (K3) }
       Med effekt varmes vaesken af pladens effekt i stedet for at naerme
       sig pladens temperatur: dT/dt = P/(V·c), saa 100 mL paa en plade med
       1100 W stiger 2,6 °C i sekundet, og et lille glas stiger hurtigere.
       Imens afgiver den varme til luften som ellers (tau). */
    B.skridt = function (gg, dt, s, reaktioner) {
        var o = gg.indhold;
        if (!o) return;
        var blandFart = B.BLAND.diffusion + (s.ryst || 0) * B.BLAND.ryst + (s.roer ? B.BLAND.roer : 0);
        /* K9: toerT (bordets varmToer) - et toert glas med noget i har
           ogsaa en temperatur: det varmes paa pladen og koeler af i luften
           som glasset selv. Glas husker varme laenge. Uden er et toert
           glas som foer: det har den temperatur, det havde. */
        var toerT = !!s.toerT && !(o.V > 0) && B.toerstof(gg) > B.TOER_MIN;
        [o, gg.lag, gg.fase2].forEach(function (x) {
            if (!x) return;
            if (x.V > 0 || (toerT && x === o)) x.T = s.T + (x.T - s.T) * Math.exp(-dt / (s.tau || B.TEMP.tauLuft));
            if (s.effekt && x === o && x.V > 0.05) x.T += s.effekt * dt / (x.V * Stof.VARMEKAP);
            Stof.skridt(x, dt, reaktioner, s);
        });
        /* M13: det faste stof ligger i bunden - i den nederste fase, der
           har vaeske i sig. Normalt er det vandet, og saa flytter intet
           sig; er vandet toert, og staar der hexan oven paa, ligger
           kornene dér. */
        if (gg.fase2) {
            var bund2 = B.bundfase(gg);
            [o, gg.fase2].forEach(function (x) {
                if (x === bund2) return;
                Stof.faste(x).forEach(function (f) {
                    Stof.tilsaet(bund2, f.navn, f.umol);
                    Stof.tilsaet(x, f.navn, -f.umol);
                });
            });
        }
        /* M14: de to faser roerer hinanden, saa de gaar mod samme
           temperatur, og stofferne fordeler sig mellem dem. Rystning
           fremskynder begge dele - det er graensefladen, der bliver stor. */
        if (gg.fase2) {
            if (gg.fase2.V > 0.02 && o.V > 0.02) {
                var Vt = o.V + gg.fase2.V;
                var Tm = (o.T * o.V + gg.fase2.T * gg.fase2.V) / Vt;
                var kT = 1 - Math.exp(-dt / B.TEMP.tauFase);
                o.T += (Tm - o.T) * kT;
                gg.fase2.T += (Tm - gg.fase2.T) * kT;
            }
            Stof.fordel(o, gg.fase2, dt,
                B.BLAND.fordel + (s.ryst || 0) * B.BLAND.fordelRyst + (s.roer ? B.BLAND.fordelRoer : 0));
            /* Gassen fra den anden fase samles i beholderens egen */
            if (gg.fase2.gas) {
                var g2 = Stof.tapGas(gg.fase2);
                o.gas = o.gas || {};
                for (var gn2 in g2) if (Object.prototype.hasOwnProperty.call(g2, gn2)) o.gas[gn2] = (o.gas[gn2] || 0) + g2[gn2];
            }
            if (fasenErTom(gg.fase2) && Stof.fastIalt(gg.fase2) < 0.5) gg.fase2 = null;
        }
        /* Gas fra laget samles i beholderens gas. Bobler roerer rundt. */
        if (gg.lag && gg.lag.gas) {
            var g = Stof.tapGas(gg.lag);
            o.gas = o.gas || {};
            for (var navn in g) {
                if (!Object.prototype.hasOwnProperty.call(g, navn)) continue;
                o.gas[navn] = (o.gas[navn] || 0) + g[navn];
                if (g[navn] > 0.01) blandFart += B.BLAND.bobler;
            }
        }
        if (o.gas) {
            for (var gn in o.gas) if (Object.prototype.hasOwnProperty.call(o.gas, gn) && o.gas[gn] > 0.01) { blandFart += B.BLAND.bobler; break; }
        }
        if (gg.lag) {
            var f = 1 - Math.exp(-blandFart * dt);
            if (gg.lagBund && Stof.fastIalt(gg.lag) > 0.5) f *= 0.3;
            Stof.bland(o, Stof.del(gg.lag, gg.lag.V * f));
            if (gg.lag.V < 0.02 && Stof.fastIalt(gg.lag) < 0.5) {
                Stof.bland(o, gg.lag);
                gg.lag = null;
                gg.lagBund = false;
            }
        }
        /* Bundfaldet laegger sig, naar der er ro */
        var urolig = (s.ryst || 0) > 0.15 || s.roer;
        gg.bund = urolig ? Math.max(0, (gg.bund || 0) - dt * 2) : Math.min(1, (gg.bund || 0) + dt * 0.25);
        B.opdaterFlager(gg, dt, urolig);
        /* Kogning: damp og fordampning. M13: naar det sidste vand er
           kogt bort, bliver stofferne STAAENDE. Foer blev n toemt, naar
           rumfanget naaede nul - det var en bekvemmelighed (»et
           tomkogt glas er tomt«), og det er netop den, en inddampning
           ikke maa have: hele pointen er, at der ligger noget tilbage,
           som kan vejes. */
        var kogeT = B.kogepunkt(o);
        gg.koger = o.V > 0.001 && o.T >= kogeT - 0.5;
        /* K9: en flad skaal har en stor overflade og damper hurtigere end
           et glas (kogFart paa typen, mL pr. sekund); ellers 0,15 som altid */
        var kogFart = (gg.type && gg.type.kogFart) || 0.15;
        if (gg.koger) {
            o.V = Math.max(0, o.V - Math.min(o.V, dt * kogFart));
            if (o.V < 0.05) { o.V = 0; Stof.toerInd(o); }
        }
        /* En anden vaeskefase koger ved sit eget kogepunkt (M13, M14):
           hexan ved 69 grader, heptan ved 98. Stofferne i den bliver og
           falder ned i glasset. */
        if (gg.fase2 && gg.fase2.V > 0) {
            var k2 = B.kogepunkt(gg.fase2);
            if (gg.fase2.T >= k2 - 0.5) {
                gg.koger = true;
                gg.fase2.V = Math.max(0, gg.fase2.V - Math.min(gg.fase2.V, dt * kogFart));
                if (gg.fase2.V < 0.05) {
                    gg.fase2.V = 0;
                    /* Vaesken ER dampet bort, saa den skal ikke blive
                       staaende i soler og sige brandfarlig bagefter */
                    gg.fase2.sol = null;
                    Stof.toerInd(gg.fase2);
                    /* K9: det, der bliver tilbage, har fasens temperatur -
                       ikke den tomme vandfases (stuens) */
                    if (s.toerT && !(o.V > 0)) o.T = gg.fase2.T;
                    Stof.bland(o, gg.fase2);
                    gg.fase2 = null;
                }
            }
            /* K9: mens den koger, bliver den ved kogepunktet - varmen gaar
               til at fordampe den. Foer steg heptanen i petriskaalen mod
               pladens 130 °C og »kogte« ved 125. Vandet holder bordet ved
               100 (TEMP.kog), som det altid har gjort. */
            if (gg.fase2 && gg.fase2.V > 0 && gg.fase2.T > k2) gg.fase2.T = k2;
        }
    };

    /* Vaeskens kogepunkt: vandets 100 grader, eller oploesningsmidlets
       eget, hvis stoftabellen giver det (M13) */
    B.kogepunkt = function (o) {
        var sv = o && o.sol && Stof.solvent(o.sol);
        return sv && sv.kogepunkt !== undefined ? sv.kogepunkt : B.TEMP.kog;
    };

    /* Massen i gram: glasset selv, vandet (1 g/mL) og stofferne (µmol · M).
       M14: en anden vaeskefase vejer sin egen massefylde - 20 mL hexan er
       13,2 g og ikke 20. */
    B.masse = function (gg) {
        /* K9: et glas kan have sin egen masse (masse paa posten, bord.js):
           hver petriskaal i sc6.9 vejer noget forskelligt, som i den gamle,
           saa den tomme skaal skal vejes. Uden den er det typens */
        var m = gg.masse !== undefined ? gg.masse : (gg.type.masse || 0);
        if (!gg.indhold) return m;
        var o = B.samlet(gg);
        m += o.V;
        if (gg.fase2 && gg.fase2.V > 0) {
            var sv = Stof.solvent(gg.fase2.sol);
            m -= gg.fase2.V * (1 - (sv ? sv.massefylde : 1));
        }
        for (var s in o.n) {
            if (!Object.prototype.hasOwnProperty.call(o.n, s)) continue;
            var st = Stof.STOFFER[s];
            if (st && st.M) m += o.n[s] * st.M * 1e-6;
        }
        return m;
    };

    /* Aabningen paa tegnebordet: ankeret sidder i aabningens midte */
    B.aabning = function (gg) {
        return { x: gg.p.x, y: gg.p.y };
    };

    /* Punktet, vaesken loeber fra, naar beholderen haelder */
    B.tudVerden = function (gg) {
        var t = gg.type.tud || { x: gg.anker.x, y: gg.anker.y };
        return NK.tilVerden(gg.p, gg.anker, t.x, t.y);
    };

    /* Positur for gg, saa tuden staar lidt over aabningen paa maal.
       Tuden i lokale koordinater drejes med tud.v om ankeret. */
    B.haeldPositur = function (gg, maal, over) {
        var o = B.aabning(maal);
        var t = gg.type.tud || { x: gg.anker.x, y: gg.anker.y, v: -1.6 };
        var v = t.v, co = Math.cos(v), si = Math.sin(v);
        var dx = t.x - gg.anker.x, dy = t.y - gg.anker.y;
        var loeft = over === undefined ? 14 : over;
        return { x: o.x + 4 - (dx * co - dy * si), y: o.y - loeft - (dx * si + dy * co), v: v };
    };

    /* Positur, hvor en genstand haenger lige over aabningen (draabeflaske,
       sproejteflaske, spatel, stav) */
    B.overAabning = function (gg, maal, dx, dy, v) {
        var o = B.aabning(maal);
        return { x: o.x + (dx || 0), y: o.y + (dy === undefined ? -20 : dy), v: v || 0 };
    };

    /* Loeber beholderen over? Returnerer det, der loeb over, eller null. */
    B.overloeb = function (gg) {
        var maks = gg.type.maks || 100;
        var V = B.volumen(gg);
        if (V <= maks) return null;
        return B.udtag(gg, V - maks + Math.max(1, maks * 0.06));
    };
}());
