/* =====================================================================
   ord.js - fagordene som tekst: sammenligning, stavning og saet

   NK.Ord.norm laver det, eleven skriver, om til en form, hvor store og
   smaa bogstaver, mellemrum, bindestreger og skraastreger er ligegyldige,
   og hvor ae, oe og aa er det samme som æ, ø og å (H₂O og H2O ens).
   Graeske bogstaver kan skrives som navnet eller som bogstavet (alfa-helix
   og a-helix).

   NK.Ord.find afgoer, hvilken forklaring et svar passer til:
     ens     fagordet selv (en, et, den, det og de foran er ligegyldigt)
     ogsaa   et andet ord for det samme (js/synonymer.js: E for trans-form)
     boejet  en anden boejning (isotop for isotoper, polære for polær)
     stavet  en stavefejl eller en anden stavemaade (klorid for chlorid)
   En stavefejl godtages aldrig, naar svaret er et andet fagord fra boegerne
   eller er lige saa taet paa et: alken er ikke en stavefejl for alkan.
   NK.Ord.taet siger, om et forkert svar var taet paa. Det koster ikke noget.

   NK.Ord.fraTekst laeser et saet i Quizlets format (fagord, tabulator og
   forklaring, en linje pr. fagord), det samme som Kort og godt og
   Kemibogens link bruger. Lodret streg og semikolon deler ogsaa.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK = window.NK || {};
    var O = NK.Ord = {};

    O.MINDST = 4;
    O.MAKS = 300;
    O.MAKS_ORD = 60;
    O.MAKS_TEKST = 220;

    var SMAA = {
        "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
        "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
        "₊": "+", "⁺": "+", "₋": "-", "⁻": "-", "−": "-", "–": "-", "—": "-"
    };
    var GRAESK = {
        "α": ["alfa", "a"], "β": ["beta", "b"], "γ": ["gamma", "g"], "δ": ["delta", "d"],
        "π": ["pi", "p"], "σ": ["sigma", "s"], "µ": ["mikro", "u"], "μ": ["mikro", "u"],
        "λ": ["lambda", "l"], "ω": ["omega", "o"], "ε": ["epsilon", "epsilon"]
    };
    var BOGSTAVER = [["æ", "ae"], ["ø", "oe"], ["å", "aa"], ["é", "e"], ["è", "e"], ["ê", "e"], ["ö", "oe"],
                     ["ä", "ae"], ["ü", "u"], ["â", "a"], ["’", "'"], ["´", "'"]];

    function grund(s) {
        s = String(s || "").toLowerCase();
        s = s.replace(/[₀-₉⁰¹²³⁴-⁹₊₋⁺⁻−–—]/g, function (c) { return SMAA[c] || c; });
        BOGSTAVER.forEach(function (p) { s = s.split(p[0]).join(p[1]); });
        return s;
    }
    function graesk(s, hvilken) {
        Object.keys(GRAESK).forEach(function (g) { s = s.split(g).join(GRAESK[g][hvilken]); });
        return s;
    }
    function kun(s) { return s.replace(/[^a-z0-9+]/g, ""); }

    /* En artikel foran er ligegyldig: det periodiske system = periodiske system. */
    function udenArtikel(s) { return s.replace(/^\s*(en|et|den|det|de|at)\s+(?=\S)/, ""); }

    function unikke(liste) {
        return liste.filter(function (f, i) { return f && liste.indexOf(f) === i; });
    }

    O.norm = function (skrevet) { return kun(graesk(grund(skrevet), 0)); };

    /* De former, et fagord kan skrives paa. */
    O.former = function (fagord) {
        var s = grund(fagord), u = udenArtikel(s);
        return unikke([kun(graesk(s, 0)), kun(graesk(s, 1)), kun(graesk(u, 0)), kun(graesk(u, 1))]);
    };

    /* Stavemaader, der lyder ens: ph og f, th og t, ch og k, x og ks, c som k
       eller s, dobbelte og enkelte konsonanter (koeficient, klorid, etanol).
       Vokaler roeres ikke, for de skiller alkan fra alken, og romertallene i
       jern(II)ion bliver staaende. */
    O.lyd = function (n) {
        if (n.length < 4) return n;
        return n.replace(/ph/g, "f").replace(/th/g, "t").replace(/ch/g, "k").replace(/ck/g, "k")
            .replace(/cc/g, "k").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k")
            .replace(/x/g, "ks").replace(/qu/g, "kv").replace(/w/g, "v")
            .replace(/([bdfgjklmnprstv])\1+/g, "$1");
    };

    /* ----- Boejninger --------------------------------------------------- */
    var ENDELSER = ["", "e", "n", "r", "s", "t", "en", "et", "er", "es", "ne", "te", "de", "rne", "ene", "erne",
                    "ens", "ets", "ers", "ede", "ende", "ernes"];
    function stammer(w) {
        var ud = {};
        ENDELSER.forEach(function (e) {
            if (w.length - e.length >= 3 && w.slice(w.length - e.length) === e) ud[w.slice(0, w.length - e.length)] = e;
        });
        return ud;
    }
    /* To ord er boejninger af hinanden, naar de har samme stamme. Er ingen af
       dem stammen selv (isotoper og isotopen), skal stammen have 4 bogstaver,
       saa ether og ethen ikke regnes for det samme. */
    function sammeOrd(a, b) {
        if (a === b) return true;
        var sa = stammer(a), sb = stammer(b);
        return Object.keys(sa).some(function (st) {
            if (!(st in sb)) return false;
            return st.length >= ((sa[st] === "" || sb[st] === "") ? 3 : 4);
        });
    }
    function ordene(tekst, hvilken) {
        return graesk(udenArtikel(grund(tekst)), hvilken).split(/[\s\-\/]+/).map(kun)
            .filter(function (w) { return w; }).map(O.lyd);
    }
    function boejet(a, b) {
        for (var h = 0; h < 2; h++) {
            var x = ordene(a, 0), y = ordene(b, h);
            if (x.length && x.length === y.length && x.every(function (w, i) { return sammeOrd(w, y[i]); })) return true;
            if (x.length && y.length && sammeOrd(O.lyd(x.join("")), O.lyd(y.join("")))) return true;
        }
        return false;
    }

    /* Afstanden mellem to ord: indsat, slettet, skiftet eller to bogstaver,
       der har byttet plads, taeller hver én. */
    O.afstand = function (a, b) {
        var n = a.length, m = b.length, i, j;
        if (!n) return m;
        if (!m) return n;
        var d = [];
        for (i = 0; i <= n; i++) { d[i] = [i]; }
        for (j = 0; j <= m; j++) { d[0][j] = j; }
        for (i = 1; i <= n; i++) {
            for (j = 1; j <= m; j++) {
                var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
                d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
                if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
                    d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
                }
            }
        }
        return d[n][m];
    };

    /* Hvor mange fejl et ord af denne laengde maa have, og hvor mange der er
       taet paa. */
    O.graense = function (n) { return n >= 17 ? 4 : (n >= 12 ? 3 : (n >= 8 ? 2 : (n >= 4 ? 1 : 0))); };
    O.graenseTaet = function (n) {
        return n >= 12 ? Math.min(6, Math.floor(n / 3)) : (n >= 8 ? 3 : (n >= 5 ? 2 : (n >= 3 ? 1 : 0)));
    };

    /* ----- Et fagord med alt det, det sammenlignes paa --------------------- */
    function liste(t) {
        return t ? t.split(";").map(function (x) { return x.trim(); }).filter(function (x) { return x; }) : [];
    }
    function tabel(navn) {
        var t = NK[navn] || {}, ud = {};
        Object.keys(t).forEach(function (k) { ud[O.norm(k)] = t[k]; });
        return ud;
    }
    var SYN = null, TAET = null;
    function alleFormer(tekster) {
        var ud = [];
        tekster.forEach(function (t) { ud = ud.concat(O.former(t)); });
        return unikke(ud);
    }

    /* Synonymer i parentes efter fagordet: "mobil fase (løbevæske)" (Kemibogen fra 2. dec. 2026).
       Hovedordet er teksten foer " (", og synonymerne er lige saa rigtige som hovedordet. I
       jern(II)ion staar der intet mellemrum foer parentesen, saa det er ikke et synonym. */
    var PARENTES = /^(.*\S)\s+\(([^()]+)\)\s*$/;
    O.hoved = function (fagord) {
        var m = PARENTES.exec(String(fagord));
        return m ? m[1] : String(fagord);
    };
    O.synonymer = function (fagord) {
        var m = PARENTES.exec(String(fagord));
        return m ? m[2].split(",").map(function (s) { return s.trim(); }).filter(Boolean) : [];
    };

    O.lav = function (fagord) {
        if (!SYN) { SYN = tabel("SYNONYMER"); TAET = tabel("TAET"); }
        var hoved = O.hoved(fagord), n = O.norm(hoved), ogsaa = liste(SYN[n]);
        var d = { ord: fagord, former: alleFormer([hoved].concat(O.synonymer(fagord))), ogsaaTekst: ogsaa, ogsaa: alleFormer(ogsaa), taet: [] };
        (TAET[n] || []).forEach(function (t) { d.taet.push({ former: alleFormer(liste(t[0])), vink: t[1] }); });
        d.lyd = unikke(d.former.map(O.lyd));
        d.ogsaaLyd = unikke(d.ogsaa.map(O.lyd));
        d.alt = d.former.concat(d.ogsaa);
        return d;
    };

    /* Alle fagord i boegerne og en raekke andre ord, saa en stavefejl ikke
       godtages, naar svaret er et andet fagligt ord (nitrit for nitrat). */
    var forraad = null;
    O.ordforraad = function () {
        if (forraad) return forraad;
        forraad = [];
        var set = {};
        function med(t) {
            var n = O.norm(t);
            if (!n || set[n]) return;
            set[n] = true;
            forraad.push(O.lav(t));
        }
        (NK.FAGORD ? NK.FAGORD.boeger : []).forEach(function (b) {
            b.kapitler.forEach(function (k) {
                k.afsnit.forEach(function (a) { a.ord.forEach(function (o) { med(o[0]); }); });
            });
        });
        (NK.ANDRE_ORD || "").split(/\s+/).forEach(med);
        return forraad;
    };

    function deler(a, b) { return a.some(function (x) { return b.indexOf(x) >= 0; }); }
    function sammeBegreb(a, b) { return deler(a.alt, b.alt); }

    /* Afstanden uden en endelse, saa en stavefejl i et boejet ord ogsaa
       genkendes (isotoberne for isotoper). Korte ord beholder endelsen. */
    function stub(w) {
        var m = /^(.{5,}?)(erne|ene|er|en|et|e)$/.exec(w);
        return m ? m[1] : w;
    }
    function fejlAntal(t, f) { return Math.min(O.afstand(t, f), O.afstand(stub(t), stub(f))); }

    function naermest(t, former) {
        var bedst = Infinity;
        former.forEach(function (f) {
            if (Math.abs(f.length - t.length) - 4 >= bedst) return;
            bedst = Math.min(bedst, fejlAntal(t, f));
        });
        return bedst;
    }
    /* De andre ord end d, et svar kan forveksles med. */
    function andreEnd(d, data) {
        return data.concat(O.ordforraad()).filter(function (x) { return x !== d && !sammeBegreb(x, d); });
    }
    function skrevneFormer(skrevet) {
        var s = graesk(grund(skrevet), 0);
        return unikke([kun(s), kun(udenArtikel(s))]);
    }
    function erAndetOrd(t, d, data) {
        return andreEnd(d, data).some(function (x) { return deler(t, x.alt); });
    }

    /* skrevet: elevens tekst. mulige: de fagord, svaret kan passe til (indeks i
       saettet). data: alle saettets fagord (O.lav), indeks som saettet.
       Giver { i, maade } eller null. */
    O.find = function (skrevet, mulige, data) {
        var t = skrevneFormer(skrevet), lyd = t.map(O.lyd), r;
        if (!t.length || !mulige.length) return null;
        function soeg(maade, test) {
            for (var n = 0; n < mulige.length; n++) if (test(data[mulige[n]])) return { i: mulige[n], maade: maade };
            return null;
        }
        r = soeg("ens", function (x) { return deler(t, x.former); }) ||
            soeg("ogsaa", function (x) { return deler(t, x.ogsaa); }) ||
            soeg("stavet", function (x) { return deler(lyd, x.lyd) && !erAndetOrd(t, x, data); }) ||
            soeg("ogsaa", function (x) { return deler(lyd, x.ogsaaLyd) && !erAndetOrd(t, x, data); }) ||
            soeg("boejet", function (x) {
                return [O.hoved(x.ord)].concat(O.synonymer(x.ord)).some(function (o) { return boejet(skrevet, o); }) &&
                    !erAndetOrd(t, x, data);
            }) ||
            soeg("ogsaa", function (x) {
                return x.ogsaaTekst.some(function (o) { return boejet(skrevet, o); }) && !erAndetOrd(t, x, data);
            });
        if (r) return r;

        var bedst = null, bedstD = Infinity;
        mulige.forEach(function (m) {
            data[m].lyd.concat(data[m].ogsaaLyd).forEach(function (f) {
                lyd.forEach(function (l) {
                    var a = fejlAntal(l, f);
                    if (a <= O.graense(Math.min(f.length, l.length + 1)) && a < bedstD) { bedstD = a; bedst = m; }
                });
            });
        });
        if (bedst === null) return null;
        var forveksles = andreEnd(data[bedst], data).some(function (x) {
            return deler(t, x.alt) ||
                lyd.some(function (l) { return naermest(l, x.lyd.concat(x.ogsaaLyd)) <= bedstD; });
        });
        return forveksles ? null : { i: bedst, maade: "stavet" };
    };

    /* Et forkert svar, der var taet paa. Giver { i, vink } eller null. */
    O.taet = function (skrevet, mulige, data) {
        var t = skrevneFormer(skrevet), lyd = t.map(O.lyd);
        if (!t.length) return null;
        function foerste(f) {
            for (var n = 0; n < mulige.length; n++) {
                var vink = f(data[mulige[n]]);
                if (vink) return { i: mulige[n], vink: vink };
            }
            return null;
        }
        function alleI(x, y) {
            return x.every(function (w) { return y.some(function (v) { return sammeOrd(w, v); }); });
        }
        return foerste(function (d) {
            var x = d.taet.filter(function (y) { return deler(t, y.former); })[0];
            return x && x.vink;
        }) || foerste(function (d) {
            /* Kun en del af fagordet (syre for stærk syre), eller for meget */
            var a = ordene(skrevet, 0), b = ordene(O.hoved(d.ord), 0);
            if (a.length && a.length < b.length && a.join("").length >= 3 && alleI(a, b)) return "Tæt på. Fagordet er længere.";
            if (a.length && a.join("").length >= 5 && d.ogsaaTekst.some(function (o) {
                var c = ordene(o, 0);
                return a.length < c.length && alleI(a, c);
            }) && !erAndetOrd(t, d, data)) return "Tæt på. Fagordet er længere.";
            if (b.length && b.length < a.length && b.join("").length >= 4 && alleI(b, a) && !erAndetOrd(t, d, data)) {
                return "Tæt på. Fagordet er kortere.";
            }
            return null;
        }) || foerste(function (d) {
            if (andreEnd(d, data).some(function (x) { return deler(t, x.former); })) return null;
            if (t[0].length >= 5 && d.former.some(function (f) {
                return f.length > t[0].length && (f.indexOf(t[0]) === 0 || f.slice(-t[0].length) === t[0]);
            })) return "Tæt på. Fagordet er længere.";
            if (erAndetOrd(t, d, data)) return null;
            var afst = Math.min.apply(null, lyd.map(function (l) { return naermest(l, d.lyd); }));
            if (afst > O.graenseTaet(Math.min(d.lyd[0].length, lyd[0].length + 1))) return null;
            var andre = andreEnd(d, data).some(function (x) {
                return lyd.some(function (l) { return naermest(l, x.lyd) < afst; });
            });
            return andre ? null : "Tæt på. Tjek stavningen.";
        });
    };

    /* Hjaelpen halvvejs nede: foerste bogstav i hvert ord og en streg for
       hvert af de andre. Ord paa et eller to bogstaver faar kun streger. */
    O.skelet = function (fagord) {
        return String(fagord).split(" ").map(function (del) {
            var bogstaver = (del.match(/[\p{L}\p{N}₀-₉⁰¹²³⁴-⁹]/gu) || []).length;
            var foerste = bogstaver > 2;
            return del.replace(/[\p{L}\p{N}₀-₉⁰¹²³⁴-⁹]/gu, function (c) {
                if (foerste) { foerste = false; return c; }
                return "_";
            });
        }).join("   ");
    };

    O.bland = function (liste, rnd) {
        rnd = rnd || Math.random;
        var a = liste.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(rnd() * (i + 1));
            var x = a[i]; a[i] = a[j]; a[j] = x;
        }
        return a;
    };

    /* ----- Saet som tekst ------------------------------------------------ */
    var HOVED = /^(sæt|saet|titel)\s*:\s*([^\t]*)$/i;
    var SIDER = /^(sider|side)\s*:/i;

    function skilletegn(linje) {
        if (linje.indexOf("\t") >= 0) return "\t";
        if (linje.indexOf("|") >= 0) return "|";
        if (linje.indexOf(";") >= 0) return ";";
        return null;
    }

    /* Giver { navn, ord: [{ ord, tekst }], fejl: [tekst] }. */
    O.fraTekst = function (tekst) {
        var navn = "", ord = [], fejl = [], set = {};
        String(tekst || "").replace(/\r/g, "").split("\n").forEach(function (raa, nr) {
            var l = raa.replace(/(^|\s)\/\/.*$/, "$1").trim();
            var m;
            if (!l) return;
            if ((m = HOVED.exec(l))) { navn = m[2].trim(); return; }
            if (SIDER.test(l)) return;
            var d = skilletegn(l);
            if (!d) { fejl.push("Linje " + (nr + 1) + ": der mangler et tabulatortegn eller | mellem fagord og forklaring."); return; }
            var p = l.indexOf(d);
            var a = l.slice(0, p).trim(), b = l.slice(p + 1).trim();
            if (!a || !b) { fejl.push("Linje " + (nr + 1) + ": fagordet eller forklaringen mangler."); return; }
            if (a.length > O.MAKS_ORD) { fejl.push("Linje " + (nr + 1) + ": fagordet er over " + O.MAKS_ORD + " tegn."); return; }
            if (b.length > O.MAKS_TEKST) { fejl.push("Linje " + (nr + 1) + ": forklaringen er over " + O.MAKS_TEKST + " tegn."); return; }
            var n = O.norm(a);
            if (!n) { fejl.push("Linje " + (nr + 1) + ": fagordet har ingen bogstaver."); return; }
            if (set[n]) { fejl.push("Linje " + (nr + 1) + ": \"" + a + "\" står også på linje " + set[n] + "."); return; }
            set[n] = nr + 1;
            ord.push({ ord: a, tekst: b });
        });
        if (ord.length > O.MAKS) {
            fejl.push("Der er " + ord.length + " fagord. Der er plads til " + O.MAKS + ".");
            ord = ord.slice(0, O.MAKS);
        }
        return { navn: navn, ord: ord, fejl: fejl };
    };

    /* Linket: index.html#kort=<teksten i base64>, som Kort og godt. */
    O.tilLink = function (tekst) {
        var b = window.btoa(unescape(encodeURIComponent(String(tekst))));
        return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    };
    O.fraLink = function (kode) {
        try {
            var b = String(kode).replace(/-/g, "+").replace(/_/g, "/");
            while (b.length % 4) b += "=";
            return decodeURIComponent(escape(window.atob(b)));
        } catch (e) {
            return null;
        }
    };

    /* Et kort tal for et saet (rekorden hoerer til saettet). */
    O.aftryk = function (tekst) {
        var h = 2166136261;
        for (var i = 0; i < tekst.length; i++) {
            h ^= tekst.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h.toString(36);
    };
}());
