/* =====================================================================
   overslag.js - et overslag over log P og log D ud fra en tegning
   (fane 3 Tegn et lægemiddel, 18. dec. 2026)

   Molekylet er molekylemotorens graf (NK.Molekyle). Overslaget finder
   grupperne i tegningen og lægger deres bidrag sammen (en gruppebidrags-
   metode, som Hanschs π-metode og Rekkers fragmentmetode):

     log P ≈ summen af bidragene fra carbonatomerne og grupperne

   Bidragene er afstemt efter målte log P-værdier for simple stoffer:
     CH₃ 0,9 og CH₂ 0,53      (ethan 1,81, hexan 3,90)
     C i en benzenring 0,355  (benzen 2,13)
     OH −1,65                 (ethanol −0,31, butan-1-ol 0,88)
     COOH −1,1                (ethansyre −0,17, hexansyre 1,92)
     NH₂ −1,55                (ethylamin −0,13, butylamin 0,97)
     keton −2,05, ester −1,6, ether −1,95, amid −2,15
   Sidder gruppen på en benzenring, er bidraget et andet (phenol 1,46,
   anilin 0,90, benzoesyre 1,87, chlorbenzen 2,84).

   Overslaget rammer typisk inden for ± 0,5. To rettelser 18. dec. 2026:
   en ester med O paa benzenringen (acetylsalicylsyre) faar −1,2, saa
   acetylsalicylsyre rammer bogens 1,2, og OH ved siden af COOH paa en
   ring (salicylsyre) faar +1,0 for hydrogenbindingen inde i molekylet.

   pKₛ kan ikke regnes ud af tegningen. Hver syre- eller basegruppe får
   den typiske værdi for sin slags:
     carboxylsyre 4,8 (på en benzenring 4,2), phenol 10,0,
     amin 10,5 (på en benzenring 4,6); for aminer på en carbonkæde
     rettes efter naboerne (se aminPKs: lidocain 7,9, amfetamin 9,9)
   Amider, alkoholer, ethere, estere, ketoner og aldehyder regnes som
   hverken syrer eller baser, som i bogen.

   log D = log P − Σ log(1 + 10^(pH − pKₛ))   for hver syregruppe
                 − Σ log(1 + 10^(pKₛ − pH))   for hver basegruppe
   Det er bogens formel (opgave B8.2.12), brugt på hver gruppe for sig:
   Kun det helt uladede molekyle går over i octan-1-ol.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var O = {};

    var HALOGEN = { F: true, Cl: true, Br: true, I: true };
    var HAL_AROM = { F: 0.5, Cl: 1.07, Br: 1.21, I: 1.48 };
    var HAL_ALIF = { F: -0.2, Cl: 0.1, Br: 0.25, I: 0.55 };

    O.PKS = { syre: 4.8, syreArom: 4.2, phenol: 10.0, amin: 10.5, aminArom: 4.6 };

    function log10(x) { return Math.log(x) / Math.LN10; }

    /* ----- Grafen uden tegnede H-atomer ------------------------------------------------- */
    function Graf(mol) {
        var mig = this;
        this.mol = mol;
        this.tunge = mol.atomer.filter(function (a) { return a.el !== "H"; });
        this.nb = {};       /* id -> [{ id, el, orden }] (kun tunge naboer) */
        this.h = {};        /* id -> antal H (tegnede og ikke tegnede) */
        this.tunge.forEach(function (a) {
            var liste = [], h = mol.implicitH(a.id);
            mol.bindingerTil(a.id).forEach(function (bd) {
                var andet = mol.atom(bd.a === a.id ? bd.b : bd.a);
                if (!andet) return;
                if (andet.el === "H") h++;
                else liste.push({ id: andet.id, el: andet.el, orden: bd.orden, q: andet.q || 0 });
            });
            mig.nb[a.id] = liste;
            mig.h[a.id] = h;
        });
        this.arom = this.findArom();
    }
    var G = Graf.prototype;

    G.atom = function (id) { return this.mol.atom(id); };
    G.dobbelt = function (id) { return this.nb[id].some(function (n) { return n.orden === 2; }); };

    /* Atomer i en benzenring: en ring med seks C, der hver har én dobbeltbinding i ringen */
    G.findArom = function () {
        var mig = this, arom = {};
        var kand = {};
        this.tunge.forEach(function (a) { if (a.el === "C" && mig.dobbelt(a.id)) kand[a.id] = true; });
        function soeg(start, sti) {
            var sidst = sti[sti.length - 1];
            mig.nb[sidst].forEach(function (n) {
                if (!kand[n.id]) return;
                if (n.id === start && sti.length === 6) {
                    var dob = 0;
                    for (var i = 0; i < 6; i++) {
                        var bd = mig.mol.binding(sti[i], sti[(i + 1) % 6]);
                        if (bd && bd.orden === 2) dob++;
                    }
                    if (dob === 3) sti.forEach(function (id) { arom[id] = true; });
                    return;
                }
                if (sti.length >= 6 || sti.indexOf(n.id) >= 0) return;
                soeg(start, sti.concat([n.id]));
            });
        }
        Object.keys(kand).forEach(function (id) { id = parseInt(id, 10); if (!arom[id]) soeg(id, [id]); });
        return arom;
    };

    /* Sidder atomet (eller en af de givne naboer) på en benzenring? */
    G.vedArom = function (id, undtagen) {
        var mig = this;
        return this.nb[id].some(function (n) { return n.id !== undtagen && mig.arom[n.id]; });
    };

    /* ----- Overslaget --------------------------------------------------------------------- */
    /* Giver { ok, grund, logP, bidrag: [{ navn, v }], grupper: [{ slags, navn, pKs, arom }], slags } */
    O.beregn = function (mol) {
        if (!mol || mol.tom()) return { ok: false, grund: "tom" };
        var tunge = mol.atomer.filter(function (a) { return a.el !== "H"; });
        if (mol.fragmenter().length > 1) return { ok: false, grund: "flere" };
        if (!tunge.some(function (a) { return a.el === "C"; })) return { ok: false, grund: "ingenC" };

        var g = new Graf(mol), brugt = {}, poster = [], grupper = [];
        function post(noegle, navn, v, ids) { poster.push({ noegle: noegle, navn: navn, v: v, ids: ids || [] }); }
        function gruppe(slags, navn, pKs) { grupper.push({ slags: slags, navn: navn, pKs: pKs }); }
        function nb(id) { return g.nb[id]; }

        /* 1. Carbonatomer med =O: carboxylsyre, ester, amid, aldehyd, keton */
        tunge.forEach(function (c) {
            if (c.el !== "C" || brugt[c.id] || g.arom[c.id]) return;
            var dobO = nb(c.id).filter(function (n) { return n.el === "O" && n.orden === 2 && nb(n.id).length === 1; });
            if (dobO.length !== 1) return;
            var enkO = nb(c.id).filter(function (n) { return n.el === "O" && n.orden === 1 && !brugt[n.id]; });
            var enkN = nb(c.id).filter(function (n) { return n.el === "N" && n.orden === 1 && !brugt[n.id] && !(n.q > 0); });
            var arom = g.vedArom(c.id);
            brugt[c.id] = true;
            brugt[dobO[0].id] = true;
            if (enkO.length === 1 && !enkN.length) {
                var o = enkO[0];
                brugt[o.id] = true;
                if (nb(o.id).length === 1) {
                    post("cooh", "COOH", arom ? 0.10 : -1.1, [c.id]);
                    gruppe("syre", "COOH", arom ? O.PKS.syreArom : O.PKS.syre);
                } else {
                    /* En ester paa en benzenring: med C=O paa ringen (methylbenzoat 2,12) −0,55, med O paa
                       ringen (phenylethanoat 1,49, acetylsalicylsyre 1,19) −1,2 (18. dec. 2026, Niels: bogens 1,2) */
                    post("ester", "ester", g.vedArom(o.id, c.id) ? -1.2 : (arom ? -0.55 : -1.6), [c.id, o.id]);
                }
                return;
            }
            if (enkN.length === 1 && !enkO.length) {
                var n = enkN[0], hN = g.h[n.id];
                brugt[n.id] = true;
                var aromN = arom || g.vedArom(n.id, c.id);
                post("amid", "amid", hN >= 2 ? (aromN ? -1.13 : -2.15) : (hN === 1 ? (aromN ? -1.5 : -2.85) : (aromN ? -2.1 : -3.47)), [c.id, n.id]);
                return;
            }
            if (enkO.length || enkN.length) {
                /* Carbonat, carbamat, urinstof: ét samlet, groft bidrag */
                enkO.concat(enkN).forEach(function (x) { brugt[x.id] = true; });
                post("andet", "C=O med O eller N", -1.6 - 0.5 * (enkO.length + enkN.length - 1), [c.id]);
                return;
            }
            if (g.h[c.id] >= 1) post("aldehyd", "aldehyd", arom ? -0.3 : -1.0, [c.id]);
            else post("keton", "keton", arom ? -1.1 : -2.05, [c.id]);
        });

        /* pKₛ for en amin paa en carbonkaede (18. dec. 2026, Niels: lidocain og morfin skal ramme bogen).
           Udgangspunkt: primaer 10,5, sekundaer 10,8, tertiaer 9,8 (methylamin 10,6, dimethylamin 10,7,
           trimethylamin 9,8). Elektrontiltraekkende naboer taet paa N saenker pKₛ:
             benzenring 2 bindinger vaek (benzylamin 9,3)        −1,2
             benzenring 3 bindinger vaek (amfetamin 9,9)         −0,6
             C=O 2 bindinger vaek (lidocain 7,9)                 −1,9
             O (OH eller ether) 3 bindinger vaek (ethanolamin 9,5) −1,1
             C=C 2 bindinger vaek (allylamin 9,5)                −1,1
             C=C 3 bindinger vaek                                −0,5
           Hver slags taelles én gang. Morfin faar 8,7 (bogen 8,2). */
        function aminPKs(nId, nC) {
            var v = nC <= 1 ? O.PKS.amin : (nC === 2 ? 10.8 : 9.8);
            var dist = {}, koe = [nId], i;
            dist[nId] = 0;
            for (i = 0; i < koe.length; i++) {
                var id = koe[i];
                if (dist[id] >= 3) continue;
                nb(id).forEach(function (x) { if (dist[x.id] === undefined) { dist[x.id] = dist[id] + 1; koe.push(x.id); } });
            }
            var korr = {};
            Object.keys(dist).forEach(function (k) {
                var id = parseInt(k, 10), d = dist[id], a = g.atom(id);
                if (!a || d === 0) return;
                if (a.el === "C" && g.arom[id]) { if (d === 2) korr.arom = Math.min(korr.arom || 0, -1.2); else if (d === 3) korr.arom = Math.min(korr.arom || 0, -0.6); }
                if (a.el === "C" && d === 2 && nb(id).some(function (x) { return x.el === "O" && x.orden === 2; })) korr.co = -1.9;
                if (a.el === "O" && d === 3 && nb(id).every(function (x) { return x.orden === 1; })) korr.o = -1.1;   /* ikke O i C=O */
                if (a.el === "C" && !g.arom[id] && nb(id).some(function (x) { return x.el === "C" && x.orden === 2; })) { if (d === 2) korr.cc = Math.min(korr.cc || 0, -1.1); else if (d === 3) korr.cc = Math.min(korr.cc || 0, -0.5); }
            });
            Object.keys(korr).forEach(function (k) { v += korr[k]; });
            return Math.round(Math.max(6.5, v) * 10) / 10;
        }

        /* 2. Nitrogen: nitro, nitril, aminer */
        tunge.forEach(function (n) {
            if (n.el !== "N" || brugt[n.id]) return;
            brugt[n.id] = true;
            var naboO = nb(n.id).filter(function (x) { return x.el === "O"; });
            var arom = g.vedArom(n.id);
            if (naboO.length >= 2) {
                naboO.forEach(function (x) { brugt[x.id] = true; });
                post("nitro", "NO₂", arom ? 0.08 : -0.85, [n.id]);
                return;
            }
            var tripel = nb(n.id).filter(function (x) { return x.orden === 3 && x.el === "C"; })[0];
            if (tripel) {
                brugt[tripel.id] = true;
                post("nitril", "C≡N", g.vedArom(tripel.id, n.id) ? -0.21 : -0.84, [tripel.id]);
                return;
            }
            if (nb(n.id).some(function (x) { return x.orden === 2; })) { post("andet", "C=N", -1.0, [n.id]); return; }
            var nC = nb(n.id).length;
            if (arom) {
                post("amin", nC <= 1 ? "NH₂" : "amin", nC <= 1 ? -0.87 : (nC === 2 ? -1.02 : -1.27), [n.id]);
                gruppe("base", nC <= 1 ? "NH₂" : "amin", O.PKS.aminArom);
            } else {
                post("amin", nC <= 1 ? "NH₂" : "amin", nC <= 1 ? -1.55 : (nC === 2 ? -2.25 : -2.7), [n.id]);
                gruppe("base", nC <= 1 ? "NH₂" : "amin", aminPKs(n.id, nC));
            }
        });

        /* 3. Oxygen med enkeltbindinger: phenol, alkohol, ether */
        tunge.forEach(function (o) {
            if (o.el !== "O" || brugt[o.id]) return;
            brugt[o.id] = true;
            var liste = nb(o.id), arom = g.vedArom(o.id);
            if (liste.length <= 1) {
                if (liste.length === 1 && liste[0].orden === 2) { post("andet", "=O", -1.0, [o.id]); return; }
                if (arom) { post("phenol", "OH", -0.31, [o.id]); gruppe("syre", "OH", O.PKS.phenol); }
                else post("oh", "OH", -1.65, [o.id]);
            } else post("ether", "ether", arom ? -0.56 : -1.95, [o.id]);
        });

        /* 4. Halogener og andre grundstoffer */
        tunge.forEach(function (x) {
            if (brugt[x.id] || x.el === "C") return;
            brugt[x.id] = true;
            if (HALOGEN[x.el]) post("hal" + x.el, x.el, g.vedArom(x.id) ? HAL_AROM[x.el] : HAL_ALIF[x.el]);
            else post("andet", x.el, 0);
        });

        /* 5. Carbonatomerne, der er tilbage: benzenringe og carbonkæder */
        var ring = 0, nRing = 0, kaede = 0, nKaede = 0;
        tunge.forEach(function (c) {
            if (c.el !== "C" || brugt[c.id]) return;
            var h = g.h[c.id];
            if (g.arom[c.id]) { ring += h ? 0.355 : 0; nRing++; return; }
            nKaede++;
            if (nb(c.id).some(function (n) { return n.orden >= 2; })) kaede += h >= 2 ? 0.6 : (h === 1 ? 0.35 : 0.1);
            else kaede += h >= 4 ? 1.09 : (h === 3 ? 0.9 : (h === 2 ? 0.53 : (h === 1 ? 0.25 : 0)));
        });

        /* Hydrofile grupper taet paa hinanden (hoejst fire bindinger imellem) deler vandmolekylerne
           omkring sig. Den stoerste taeller fuldt, de andre halvt (naerhedskorrektionen i Rekkers
           og Leos metoder, groft): glycerol −2,0 mod maalt −1,8 og citronsyre −2,2 mod −1,7. */
        function afstand(a, b) {
            var set = {}, koe = [], i;
            a.forEach(function (id) { set[id] = 0; koe.push(id); });
            for (i = 0; i < koe.length; i++) {
                var id = koe[i];
                if (b.indexOf(id) >= 0) return set[id];
                if (set[id] >= 4) continue;
                nb(id).forEach(function (n) { if (set[n.id] === undefined) { set[n.id] = set[id] + 1; koe.push(n.id); } });
            }
            return 99;
        }
        /* OH ved siden af COOH paa en benzenring (salicylsyre 2,26): hydrogenbindingen inde i molekylet
           goer stoffet mere hydrofobt, end grupperne hver for sig siger */
        var phenoler = poster.filter(function (p) { return p.noegle === "phenol"; }), syrerArom = poster.filter(function (p) { return p.noegle === "cooh" && p.v > 0; });
        var hbind = 0;
        phenoler.forEach(function (ph) {
            var ringC = nb(ph.ids[0]).map(function (n) { return n.id; });
            syrerArom.forEach(function (sy) {
                var ringC2 = nb(sy.ids[0]).map(function (n) { return n.id; });
                if (ringC.some(function (a) { return ringC2.some(function (b) { return !!g.mol.binding(a, b); }); })) hbind += 1.0;
            });
        });
        var hydrofile = poster.filter(function (p) { return p.v < 0 && p.ids.length; }).sort(function (a, b) { return a.v - b.v; });
        var naer = 0;
        /* En amin og en anden gruppe hoejst 2 bindinger fra hinanden (lidocain: N-CH2-C=O) deler kun
           en fjerdedel, saa lidocain rammer bogens 2,4 (18. dec. 2026) */
        hydrofile.forEach(function (p, i) {
            for (var j = 0; j < i; j++) {
                var d = afstand(hydrofile[j].ids, p.ids);
                if (d > 4) continue;
                var amin = p.noegle === "amin" || hydrofile[j].noegle === "amin";
                naer += -p.v * (amin && d <= 2 ? 0.25 : 0.5);
                return;
            }
        });

        /* Saml bidragene til faa linjer: carbonkæden, benzenringen og hver slags gruppe */
        var bidrag = [];
        if (nKaede) bidrag.push({ noegle: "kaede", navn: nKaede + " C i carbonkæden", antal: nKaede, v: kaede });
        if (nRing) bidrag.push({ noegle: "ring", navn: nRing === 6 ? "benzenring" : (nRing % 6 === 0 ? nRing / 6 + " benzenringe" : nRing + " C i benzenringe"), antal: nRing, v: ring });
        poster.forEach(function (p) {
            var f = bidrag.filter(function (b) { return b.noegle === p.noegle; })[0];
            if (f) { f.v += p.v; f.antal++; }
            else bidrag.push({ noegle: p.noegle, navn: p.navn, antal: 1, v: p.v });
        });
        bidrag.forEach(function (b) {
            if (b.noegle !== "kaede" && b.noegle !== "ring" && b.noegle !== "naer" && b.noegle !== "hbind") b.navn = (b.antal > 1 ? b.antal + " " : "") + b.navn + (/^[A-Z]/.test(b.navn) ? "" : (b.antal > 1 ? "grupper" : "gruppe"));
        });
        if (naer > 0.005) bidrag.push({ noegle: "naer", navn: "grupper tæt på hinanden", antal: 1, v: naer });
        if (hbind > 0) bidrag.push({ noegle: "hbind", navn: "hydrogenbinding i molekylet", antal: 1, v: hbind });
        var logP = bidrag.reduce(function (s, b) { return s + b.v; }, 0);
        var syrer = grupper.filter(function (x) { return x.slags === "syre"; }).length, baser = grupper.length - syrer;
        return { ok: true, logP: logP, bidrag: bidrag, grupper: grupper, nC: nKaede + nRing,
            slags: syrer && baser ? "amfolyt" : (syrer ? "syre" : (baser ? "base" : "neutral")) };
    };

    /* log D ved pH for et overslag (eller et stof med { logP, grupper }) */
    O.logD = function (r, pH) {
        var v = r.logP;
        (r.grupper || []).forEach(function (x) {
            v -= log10(1 + Math.pow(10, x.slags === "syre" ? pH - x.pKs : x.pKs - pH));
        });
        return v;
    };

    /* Den del af stoffet i vandet, der er helt uladet */
    O.uladet = function (r, pH) { return Math.pow(10, O.logD(r, pH) - r.logP); };

    NK.Overslag = O;
}());
