/* =====================================================================
   fagordsaet.js - fagordsudgaven af Kemihammeren (Niels 2. dec. 2026)

   "der skal være en udgave til alle kapitler i fagordpanelerne.. hvor
   man vælger.. fag.. Hvis man tager hele kapitlet (altså fx c.1.1-1.4),
   så skal der også være en highscore til hvert kapitel."

   Forklaringen staar paa det groenne baand, og fagordene dukker op i
   hullerne. Eleven slaar det fagord, der passer. Et saet fagord kommer
   to steder fra:
     #c1 til #c8, #b1 til #b8   hele kapitlet fra js/fagord.js (en kopi
                                af Bundfalds, lavet af bogens lister).
                                Kun her er der top 10.
     #kort=<saet>               de fagord, der er valgt paa bogens
                                fagordsside (samme tekst som Kort og godt
                                og Bundfald, se Kemibogen/stil/fagord.html)

   Et saet: { fagord, noegle, navn, kortNavn, bog, top10, ord, niveauer }.
   Niveauerne er bogens afsnit. Et afsnit med faerre end 5 fagord laegges
   sammen med det naeste (5.2 til 5.4), saa et niveau ikke er for kort.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var F = NK.Fagord = {};
    var BOEGER = (NK.FAGORD && NK.FAGORD.boeger) || [];

    F.MINDST = 4;          /* som Kort og godt og Bundfald */
    F.NIV_MINDST = 5;
    F.NIV_MAKS = 16;       /* et lille afsnit laegges kun sammen, saa laenge niveauet holder sig herunder */
    F.STYKKE = 12;         /* fagord uden afsnit (et link med egne fagord) deles i stykker af 12 */

    /* Ord, der betyder det samme i bogen, staar aldrig som forkerte kort for
       hinanden (salt er ikke forkert, naar forklaringen er ionforbindelses).
       Fundet i Bundfalds synonymer (sc_spil_bundfald/js/synonymer.js), hvor
       begge ord er fagord i samme kapitel. Selvtesten tjekker listen. Fra 2. dec.
       2026 staar de fleste som synonymer i bogens lister ("ionforbindelse (salt)",
       se F.del); parrene bliver her til links, der er lavet foer det. */
    F.SAMME = [
        ["ionforbindelse", "salt"], ["fedtstof", "triglycerid"], ["cis-form", "Z"], ["trans-form", "E"],
        ["R-form", "R"], ["tyndtlagschromatografi", "TLC"], ["mobil fase", "løbevæske"]
    ];

    var SMAA = {
        "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
        "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
        "₊": "+", "⁺": "+", "₋": "-", "⁻": "-", "−": "-"
    };
    /* Store og smaa bogstaver, mellemrum og bindestreger er ligegyldige (som i Bundfald) */
    F.norm = function (s) {
        s = String(s || "").toLowerCase().replace(/[₀-₉⁰¹²³⁴-⁹₊₋⁺⁻−]/g, function (c) { return SMAA[c] || c; });
        s = s.replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa").replace(/é/g, "e");
        return s.replace(/[^a-z0-9+α-ω]/g, "");
    };
    var samme = {};
    F.SAMME.forEach(function (p) {
        var a = F.norm(p[0]), b = F.norm(p[1]);
        samme[a + "|" + b] = samme[b + "|" + a] = true;
    });
    /* Synonymer i bogens lister (2. dec. 2026): "mobil fase (løbevæske)". En parentes til sidst
       med mellemrum foran er synonymer, adskilt af komma; hovedordet er teksten foran " (".
       "jern(II)ion" har ingen mellemrum foran parentesen og er bare et fagord. */
    F.del = function (s) {
        s = String(s || "").trim();
        var i = s.lastIndexOf(" (");
        if (i <= 0 || s.charAt(s.length - 1) !== ")") return { hoved: s, syn: [] };
        var inde = s.slice(i + 2, -1);
        if (/[()]/.test(inde) || !inde.trim()) return { hoved: s, syn: [] };
        return { hoved: s.slice(0, i).trim(), syn: inde.split(",").map(function (x) { return x.trim(); }).filter(Boolean) };
    };
    F.samme = function (x, y) {
        var a = x.alle || [x.n], b = y.alle || [y.n];
        return a.some(function (p) { return b.some(function (q) { return p === q || samme[p + "|" + q]; }); });
    };

    /* De forkerte kort til en forklaring: helst fra samme niveau, aldrig fagordet selv eller
       et ord, der betyder det samme */
    F.forkerte = function (saet, o, antal) {
        var andre = saet.ord.filter(function (k) { return k !== o && k.n !== o.n && !F.samme(k, o); });
        var naer = andre.filter(function (k) { return k.niv === o.niv; }), fjern = andre.filter(function (k) { return k.niv !== o.niv; });
        var ud = NK.bland(naer).slice(0, antal);
        return ud.length < antal ? ud.concat(NK.bland(fjern).slice(0, antal - ud.length)) : ud;
    };

    /* Kortet viser hovedordet; synonymerne staar kun med, naar ordet forklares */
    function kort(ord, om, lang, afsnit) {
        var d = F.del(ord), n = F.norm(d.hoved);
        return {
            id: "f:" + n, n: n, t: d.hoved, fuld: ord.trim(), syn: d.syn, alle: [n].concat(d.syn.map(F.norm)),
            om: om, lang: lang || om, afsnit: afsnit, fagord: true, mol: false
        };
    }
    /* Afsnittets nummer: 1.1, B4.7 eller T2.5 (null, hvis titlen ikke har et) */
    function nummer(titel) { return (/^([A-Z]?\d+(?:\.\d+)*)\s/.exec(titel) || [])[1] || null; }

    /* Afsnittene bliver til niveauer. grupper: [{ titel, ord }] */
    function samle(grupper) {
        var ud = [], cur = null;
        grupper.forEach(function (g) {
            if (cur && cur.ord.length < F.NIV_MINDST && cur.ord.length + g.ord.length <= F.NIV_MAKS) {
                cur.titler.push(g.titel);
                cur.ord = cur.ord.concat(g.ord);
            } else {
                cur = { titler: [g.titel], ord: g.ord.slice() };
                ud.push(cur);
            }
        });
        var n = ud.length;
        if (n > 1 && ud[n - 1].ord.length < F.NIV_MINDST && ud[n - 2].ord.length + ud[n - 1].ord.length <= F.NIV_MAKS) {
            ud[n - 2].titler = ud[n - 2].titler.concat(ud[n - 1].titler);
            ud[n - 2].ord = ud[n - 2].ord.concat(ud[n - 1].ord);
            ud.pop();
        }
        ud.forEach(function (x) {
            var nr = x.titler.map(nummer).filter(Boolean), fra = nr[0], til = nr[nr.length - 1];
            if (x.titler.length === 1) x.navn = x.titler[0];
            else if (!nr.length) x.navn = x.titler[0];
            else x.navn = (fra === til ? fra : fra + " til " + til) + (nr.length < x.titler.length ? " og andre fagord" : "");
        });
        return ud;
    }

    /* Et fagord staar kun én gang i et saet (molekyle staar i baade 1 og 3) */
    function lavSaet(grupper, info) {
        var set = {}, rene = [];
        grupper.forEach(function (g) {
            var o = g.ord.filter(function (k) { if (set[k.n]) return false; set[k.n] = true; return true; });
            if (o.length) rene.push({ titel: g.titel, ord: o });
        });
        var niveauer = samle(rene), alle = [];
        niveauer.forEach(function (n, i) { n.ord.forEach(function (k) { k.niv = i; alle.push(k); }); });
        info.fagord = true;
        info.ord = alle;
        info.niveauer = niveauer;
        return info;
    }

    /* ----- Hele kapitler fra bogens lister --------------------------------- */
    var KAP = [];
    BOEGER.forEach(function (b) {
        b.kapitler.forEach(function (k) {
            var m = /^(c|b)-kapitel-b?(\d+)$/.exec(k.id);
            if (m) KAP.push({ noegle: m[1] + m[2], bog: m[1], nr: k.nr, navn: k.navn, k: k });
        });
    });
    F.kapitler = function (bog) { return KAP.filter(function (x) { return !bog || x.bog === bog; }); };
    F.findes = function (noegle) { return KAP.some(function (x) { return x.noegle === noegle; }); };

    var cache = {};
    F.kapitel = function (noegle) {
        if (cache[noegle]) return cache[noegle];
        var x = KAP.filter(function (k) { return k.noegle === noegle; })[0];
        if (!x) return null;
        var grupper = x.k.afsnit.map(function (a) {
            return { titel: a.titel, ord: a.ord.map(function (o) { return kort(o[0], o[1], o[2], a.titel); }) };
        });
        cache[noegle] = lavSaet(grupper, {
            noegle: noegle, bog: x.bog, top10: true, link: false,
            navn: "Fagord til kapitel " + x.nr + ": " + x.navn, kortNavn: x.nr + " " + x.navn
        });
        return cache[noegle];
    };
    F.naeste = function (noegle) {
        var l = KAP.map(function (k) { return k.noegle; }), i = l.indexOf(noegle);
        return i >= 0 && i + 1 < l.length && KAP[i + 1].bog === KAP[i].bog ? l[i + 1] : null;
    };

    /* ----- Et link fra bogens fagordsside ----------------------------------- */
    F.fraLink = function (kode) {
        try {
            var b = String(kode).replace(/-/g, "+").replace(/_/g, "/");
            while (b.length % 4) b += "=";
            return decodeURIComponent(escape(window.atob(b)));
        } catch (e) {
            return null;
        }
    };
    F.tilLink = function (tekst) {
        var b = window.btoa(unescape(encodeURIComponent(String(tekst))));
        return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    };
    /* "Sæt: navn", "Sider: ..." og en linje pr. fagord (fagord, tabulator, forklaring) */
    F.fraTekst = function (tekst) {
        var navn = "", ord = [];
        String(tekst || "").replace(/\r/g, "").split("\n").forEach(function (raa) {
            var l = raa.trim(), m;
            if (!l) return;
            if ((m = /^(sæt|saet|titel)\s*:\s*([^\t]*)$/i.exec(l))) { navn = m[2].trim(); return; }
            if (/^(sider|side)\s*:/i.test(l)) return;
            var d = l.indexOf("\t") >= 0 ? "\t" : (l.indexOf("|") >= 0 ? "|" : null);
            if (!d) return;
            var p = l.indexOf(d), a = l.slice(0, p).trim(), b = l.slice(p + 1).trim();
            if (a && b && a.length <= 60 && b.length <= 220) ord.push({ ord: a, tekst: b });
        });
        return { navn: navn, ord: ord.slice(0, 300) };
    };
    F.aftryk = function (tekst) {
        var h = 2166136261;
        for (var i = 0; i < tekst.length; i++) {
            h ^= tekst.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h.toString(36);
    };

    /* Hvert fagord i bogens lister: hvilket afsnit det staar i, og den lange forklaring */
    var opslag = null;
    function slaaOp(n, tekst) {
        if (!opslag) {
            opslag = { praecis: {}, ord: {} };
            var rk = 0;
            BOEGER.forEach(function (b) {
                b.kapitler.forEach(function (k) {
                    k.afsnit.forEach(function (a) {
                        var info = { noegle: k.id + "|" + a.titel, titel: a.titel, rk: rk++ };
                        a.ord.forEach(function (o) {
                            var x = { afsnit: info, lang: o[2] || o[1] }, nn = F.norm(F.del(o[0]).hoved);
                            opslag.praecis[nn + "|" + o[1]] = opslag.praecis[nn + "|" + o[1]] || x;
                            opslag.ord[nn] = opslag.ord[nn] || x;
                        });
                    });
                });
            });
        }
        return opslag.praecis[n + "|" + tekst] || null;
    }

    F.linkSaet = function (kode) {
        var tekst = F.fraLink(kode);
        if (!tekst) return null;
        var p = F.fraTekst(tekst);
        if (p.ord.length < F.MINDST) return null;
        var grupper = {}, raekke = [], oevrige = [];
        p.ord.forEach(function (o) {
            var f = slaaOp(F.norm(F.del(o.ord).hoved), o.tekst);
            var k = kort(o.ord, o.tekst, f ? f.lang : null, f ? f.afsnit.titel : "");
            if (!f) { oevrige.push(k); return; }
            var g = grupper[f.afsnit.noegle];
            if (!g) { g = grupper[f.afsnit.noegle] = { titel: f.afsnit.titel, ord: [], rk: f.afsnit.rk }; raekke.push(g); }
            g.ord.push(k);
        });
        raekke.sort(function (a, b) { return a.rk - b.rk; });
        /* Fagord, bogens lister ikke kender, deles i lige store stykker paa hoejst 12 */
        var stykker = Math.ceil(oevrige.length / F.STYKKE), stor = Math.ceil(oevrige.length / Math.max(1, stykker));
        for (var i = 0; i < oevrige.length; i += stor) {
            var stk = oevrige.slice(i, i + stor);
            raekke.push({ titel: stykker > 1 ? "Fagord " + (i + 1) + " til " + (i + stk.length) : (raekke.length ? "Andre fagord" : "Fagordene"), ord: stk });
        }
        var navn = (p.navn || "Fagord fra et link").replace(/^Kemibogen [ABC]\s*:\s*/, "");
        return lavSaet(raekke, {
            noegle: "f-" + F.aftryk(tekst), bog: /^Kemibogen B/.test(p.navn) ? "b" : "c", top10: false, link: true,
            navn: navn, kortNavn: navn.replace(/^Fagord til /, "")
        });
    };
}());
