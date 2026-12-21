/* =====================================================================
   kemi.js - modellen: pH og koncentrationerne, trinene i opgaverne og
   tjekket af elevens svar

   Alt er ved 25 °C, hvor vands ionprodukt er [H₃O⁺] · [OH⁻] = 1,0 · 10⁻¹⁴ M².
   Formlerne skrives som i Kemibogens afsnit 7.4 (let gennemgang 18. dec.
   2026): pH = −log₁₀[H₃O⁺], [H₃O⁺] = 10⁻ᵖᴴ M, [H₃O⁺] = c(HCl), og vands
   ionprodukt uden symbol, med tallet 1,0 · 10⁻¹⁴ M² over broekstregen.
   Et trin er én beregning fra én stoerrelse til den naeste paa
   vejen til svaret: [H₃O⁺] -> pH, pH -> [H₃O⁺], [H₃O⁺] -> [OH⁻] osv. Trinet
   ved selv sit facit, sin paene beregning, Maple-koden, tasterne paa
   lommeregneren og forklaringerne paa de typiske fejl.

   Koncentrationer skrives med to betydende cifre og pH med to
   decimaler, som i bogen. Et trin regner videre med det tal, der staar
   i beregningen foer det (det afrundede), saa beregningerne passer
   sammen, sadan som eleven selv ville skrive dem.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;
    var K = {};

    K.KW = 1.0e-14;

    function log10(x) { return Math.log(x) / Math.LN10; }
    K.log10 = log10;

    K.ph = function (h) { return -log10(h); };
    K.h3o = function (ph) { return Math.pow(10, -ph); };

    /* ----- Tal ------------------------------------------------------------ */
    function eksponent(v) {
        return Math.floor(log10(Math.abs(v)) + 1e-9);
    }

    /* Rundet til cifre betydende cifre (standard 2) */
    K.rund = function (v, cifre) {
        cifre = cifre || 2;
        if (!v) return 0;
        var e = eksponent(v);
        var f = Math.pow(10, cifre - 1 - e);
        return Math.round(v * f * (1 + 1e-12)) / f;
    };

    /* Tallet delt i mantisse og tierpotens: 3,8 · 10⁻⁴ -> { m: "3,8", e: -4 } */
    K.mantisse = function (v, cifre) {
        cifre = cifre || 2;
        var r = K.rund(v, cifre);
        var e = eksponent(r);
        var m = r / Math.pow(10, e);
        if (m >= 9.9999) { m /= 10; e++; }
        return { m: m.toFixed(cifre - 1).replace(".", ","), mTal: parseFloat(m.toFixed(cifre - 1)), e: e };
    };

    /* "3,8 · 10⁻⁴" */
    K.potens = function (v) {
        var p = K.mantisse(v);
        return p.m + " · 10" + NK.haevet(p.e);
    };

    /* "3,8 · 10⁻⁴ M" */
    K.konc = function (v) { return K.potens(v) + " M"; };

    /* Som kommatal med to betydende cifre: 0,050 */
    K.decimal = function (v) { return NK.betydende(v, 2); };

    /* pH med to decimaler og dansk komma */
    K.phTekst = function (ph, dec) {
        dec = dec === undefined ? 2 : dec;
        var v = Math.round(ph * Math.pow(10, dec) * (1 + 1e-12)) / Math.pow(10, dec);
        if (Math.abs(v) < 1e-9) v = 0;
        return v.toFixed(dec).replace(".", ",").replace("-", "−");
    };

    /* pH rundet, som den skrives: 2,30 */
    K.phRund = function (ph) { return Math.round(ph * 100 * (1 + 1e-12)) / 100; };

    /* Et kommatal, som eleven har skrevet det, i Maple: 5,0 -> 5.0 */
    K.mapleTal = function (tekst) {
        var t = String(tekst).replace(",", ".");
        if (t.charAt(0) === ".") t = "0" + t;
        return t;
    };

    /* En koncentration i Maple: 5.0*10^(-3) */
    K.maplePotens = function (v) {
        var p = K.mantisse(v);
        return K.mapleTal(p.m) + "*10^(" + p.e + ")";
    };

    /* Tasterne til et tal: "0,015" -> 0 , 0 1 5 */
    K.tasterTekst = function (tekst) {
        return String(tekst).replace("−", "-").split("").map(function (c) { return c === "-" ? "−" : c; });
    };

    /* Tasterne til en koncentration: 5 , 0 · 10^( − 3 ) */
    K.tasterPotens = function (v) {
        var p = K.mantisse(v);
        return K.tasterTekst(p.m).concat(["·", "10^("], K.tasterTekst(String(p.e)), [")"]);
    };

    /* HTML: 10 med en haevet eksponent, fx 10<sup>−3,42</sup> */
    K.tiI = function (eksp) {
        return "10<sup>" + eksp + "</sup>";
    };

    /* HTML: en broek med taeller over naevner */
    K.broek = function (t, n) {
        return '<span class="brok"><span class="brok-t">' + t + '</span><span class="brok-n">' + n + "</span></span>";
    };

    var KW_TEKST = "1,0 · 10⁻¹⁴";

    /* ----- Elevens svar ----------------------------------------------------
       Et felt kan indeholde "2,30", "2.3", "0,00038", "3,8e-4", "3,8·10^-4"
       osv. Tallet laeses med lommeregnerens egen parser (regner.js), saa
       det er de samme regler. d: antal decimaler i det foerste tal,
       bc: antal betydende cifre i det. */
    K.laesTal = function (tekst) {
        /* Haevede tegn (10⁻⁴) laeses af lommeregneren selv, saa de maa ikke
           laves om til almindelige tegn foerst */
        var t = String(tekst || "").replace(/\s+/g, "");
        if (!t) return null;
        var v = NK.Regner ? NK.Regner.vaerdi(t) : parseFloat(t.replace(",", "."));
        if (v === null || !isFinite(v)) return null;
        var foerste = (NK.ascii(t).match(/^[−-]?[0-9]*[.,]?[0-9]*/) || [""])[0].replace(/^[−-]/, "");
        var dele = foerste.split(/[.,]/);
        var d = dele.length > 1 ? dele[1].length : 0;
        var cifre = foerste.replace(/[.,]/g, "").replace(/^0+/, "");
        var bc = cifre.length;
        if (!bc && /0/.test(foerste)) bc = 1;
        return { v: v, d: d, bc: bc };
    };

    /* En koncentration fra to felter: mantissen og eksponenten. Er
       eksponenten tom, laeses hele tallet fra det foerste felt. */
    K.laesKonc = function (mTekst, eTekst) {
        var m = K.laesTal(mTekst);
        if (!m) return null;
        var e = NK.ascii(eTekst || "").replace(/\s+/g, "");
        if (!e) return m;
        var eTal = K.laesTal(e);
        if (!eTal || Math.round(eTal.v) !== eTal.v) return null;
        return { v: m.v * Math.pow(10, eTal.v), d: m.d, bc: m.bc };
    };

    function naerPh(a, b) { return Math.abs(a - b) <= 0.02; }
    function naerRel(a, b, tol) { return b !== 0 && isFinite(a) && Math.abs(a / b - 1) <= (tol || 0.03); }

    /* Samme cifre, forkert tierpotens */
    function potensFejl(svar, facit) {
        if (!(svar > 0) || !(facit > 0)) return false;
        var k = Math.round(log10(svar / facit));
        return k !== 0 && naerRel(svar, facit * Math.pow(10, k));
    }

    /* Den foerste kandidat, der passer: [vaerdi, besked] eller [vaerdi, besked, "abs"] */
    function find(svar, kandidater, rel) {
        for (var i = 0; i < kandidater.length; i++) {
            var k = kandidater[i];
            if (!isFinite(k[0])) continue;
            if (k[2] === "abs" ? naerPh(svar, k[0]) : (rel ? naerRel(svar, k[0]) : naerPh(svar, k[0]))) return k[1];
        }
        return null;
    }

    /* ----- Trinene -----------------------------------------------------------
       Et trin er én beregning fra én stoerrelse til den naeste:
         { slags, felt ("ph", "konc" eller "tal"), stoerrelse, spm, fra, til,
           facit, alternativ, facitTekst, beregning, maple, taster, fejl,
           formler, formelHint, tastTekst, tastHint, skrivTekst, skrivHint }
       fra og til er stoerrelserne: c, oh, h og ph.

       Trinet deles i smaa bider, som eleven tager én ad gangen:
       (dele: det, der skrives paa tavlen efter stoerrelsen, delt ved
       lighedstegnene: [[html, navn], ...], fx formlen, tallet sat ind og
       svaret. enkelt: svaret er et kommatal i ét felt, 0,020 M. rundHint: det,
       tavlen siger, naar Vis tasterne har regnet i Regn selv.)
         formel  vaelg formlen blandt tre (de forkerte er de typiske fejl)
         tast    saet tallet ind, og tast det paa lommeregneren
         skriv   rund af, og skriv svaret
       Et trin uden formler springer den foerste bid over, og et trin uden
       taster den anden. Formlerne skrives "10^{−pH}";
       K.formelHtml laver dem om til HTML. En formel med broek har sin HTML
       i fh. */

    /* HTML til en formel paa kortet: fh, hvis formlen har en broek */
    K.fHtml = function (f) { return f.fh || K.formelHtml(f.f); };

    K.formelHtml = function (f) {
        return K.hel(String(f).replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>"));
    };

    /* Et tal som 1,0 · 10⁻¹⁴ M² maa ikke deles over to linjer */
    K.hel = function (html) {
        return String(html).replace(/ · /g, " · ").replace(/([0-9⁰¹²³⁴⁵⁶⁷⁸⁹]) M(?![a-zæøå])/g, "$1 M");
    };

    var RUND_PH = "[H₃O⁺] har to betydende cifre, så pH skrives med to decimaler. Er det tredje ciffer efter kommaet 5 eller mere, runder du op.";
    var RUND_KONC = "Behold to betydende cifre, så 6,172839506 · 10⁻⁵ bliver til 6,2 · 10⁻⁵. Tallet foran · 10 skrives i det store felt, og eksponenten −5 skrives i det lille felt.";

    /* [H₃O⁺] -> pH.  ekstra: flere typiske fejl foerst, fx pOH ved baser.
       kommatal: [H₃O⁺] skrives som kommatal (0,0025) som i bogens eksempel */
    K.trinPhAfH = function (h, ekstra, kommatal) {
        var p = K.mantisse(h);
        var hT = kommatal ? K.decimal(h) : K.potens(h);
        var facit = -log10(h);
        return {
            slags: "ph_af_h", felt: "ph", stoerrelse: "pH", fra: "h", til: "ph",
            spm: "Find pH",
            facit: facit, facitTekst: K.phTekst(facit),
            beregning: "pH = −log₁₀[H₃O⁺] = −log₁₀(" + hT + ") = " + K.phTekst(facit),
            dele: [["−log₁₀[H₃O⁺]", "formlen"], ["−log₁₀(" + hT + ")", "tallet sat ind"], [K.phTekst(facit), "svaret med to decimaler"]],
            maple: "-log10(" + (kommatal ? K.mapleTal(hT) : K.maplePotens(h)) + ")",
            taster: ["−", "log("].concat(kommatal ? K.tasterTekst(hT) : K.tasterPotens(h), [")"]),
            formler: [
                { f: "pH = −log₁₀[H₃O⁺]", rigtig: true },
                { f: "pH = log₁₀[H₃O⁺]", forkl: "Uden minus bliver pH negativ. Der skal minus foran log₁₀." },
                { f: "pH = 10^{−[H₃O⁺]}", forkl: "En tierpotens bruges til den modsatte beregning, fra pH til [H₃O⁺]." }
            ].concat(ekstra ? [{ f: "pH = −log₁₀[OH⁻]", forkl: "pH regnes altid ud fra [H₃O⁺], ikke ud fra [OH⁻]." }] : []),
            formelHint: "Du kender [H₃O⁺] og skal finde pH. Den rigtige formel begynder med pH = og indeholder −log₁₀.",
            tastTekst: "Regn pH ud på lommeregneren med [H₃O⁺] = " + hT + ".",
            tastHint: "Sådan ser det ud med tallet sat ind: pH = −log₁₀(" + hT + "). Tasten log på lommeregneren er log₁₀. Husk minus foran log.",
            skrivTekst: "Rund af til to decimaler, og skriv pH i feltet.",
            skrivHint: RUND_PH,
            rundHint: "Skriv pH med to decimaler.",
            fejl: function (svar) {
                var k = (ekstra || []).concat([
                    [-facit, "Minusset foran log mangler. Tast − før log."],
                    [-Math.log(h), "Det er ln-tasten. Brug log."],
                    [Math.log(h), "Det er ln-tasten, og minusset mangler. Brug −log."]
                ].concat(kommatal ? [] : [
                    [-log10(p.mTal), "Du har kun taget log af " + p.m + ". Hele tallet " + hT + " skal stå inde i parentesen efter log."],
                    [-log10(p.mTal) + p.e, "Eksponenten skal være negativ: 10" + NK.haevet(p.e) + ", ikke 10" + NK.haevet(-p.e) + "."]
                ], [
                    [14 - facit, "Du har regnet 14 − pH. Her skal du kun bruge pH = −log[H₃O⁺]."]
                ]));
                if (!kommatal && Math.abs(p.mTal - 1) > 0.05) k.push([-p.e, "Du har kun brugt 10" + NK.haevet(p.e) + ". Tallet " + p.m + " foran skal også med."]);
                var b = find(svar, k);
                if (b) return b;
                if (svar < 0) return "pH er ikke negativ her. Tjek minusset foran log.";
                return null;
            }
        };
    };

    /* pH -> [H₃O⁺] */
    K.trinHAfPh = function (ph) {
        var pT = K.phTekst(ph);
        var facit = K.h3o(ph);
        var hel = Math.floor(ph);
        return {
            slags: "h_af_ph", felt: "konc", stoerrelse: "[H₃O⁺]", fra: "ph", til: "h",
            spm: "Find [H₃O⁺]",
            facit: facit, facitTekst: K.konc(facit),
            beregning: "[H₃O⁺] = " + K.tiI("−pH") + " M = " + K.tiI("−" + pT) + " M = " + K.konc(facit),
            dele: [[K.tiI("−pH") + " M", "formlen"], [K.tiI("−" + pT) + " M", "pH sat ind"], [K.konc(facit), "svaret med to betydende cifre"]],
            maple: "10^(-" + K.mapleTal(pT) + ")",
            taster: ["10^(", "−"].concat(K.tasterTekst(pT), [")"]),
            formler: [
                { f: "[H₃O⁺] = 10^{−pH} M", rigtig: true },
                { f: "[H₃O⁺] = 10^{pH} M", forkl: "Uden minus bliver koncentrationen kæmpestor. Der skal minus i eksponenten." },
                { f: "[H₃O⁺] = −log₁₀(pH)", forkl: "−log₁₀ bruges til den modsatte beregning, fra [H₃O⁺] til pH." }
            ],
            formelHint: "Du kender pH og skal finde [H₃O⁺]. Derfor skal −pH stå som eksponent på 10.",
            tastTekst: "Regn [H₃O⁺] ud på lommeregneren med pH = " + pT + ".",
            tastHint: "Sådan ser det ud med tallet sat ind: [H₃O⁺] = " + K.tiI("−" + pT) + " M. Tast 10ˣ, så −" + pT + ", så ) og =.",
            skrivTekst: "Rund af til to betydende cifre, og skriv [H₃O⁺].",
            skrivHint: RUND_KONC,
            rundHint: "Skriv svaret med to betydende cifre.",
            fejl: function (svar) {
                var k = [
                    [Math.pow(10, ph), "Minusset mangler: " + K.tiI("−" + pT) + ", ikke " + K.tiI(pT) + "."],
                    [Math.exp(-ph), "Det er e-tasten. Brug 10ˣ."],
                    [Math.pow(10, -(14 - ph)), "Det er [OH⁻]. [H₃O⁺] finder du med 10<sup>−pH</sup>."]
                ];
                if (ph - hel >= 0.1) k.push([Math.pow(10, -hel), "Du har kun brugt " + hel + " af pH " + pT + ". Hele " + pT + " skal op i eksponenten."]);
                var b = find(svar, k, true);
                if (b) return b;
                b = find(svar, [
                    [-log10(ph), "Du har taget log af pH. Fra pH til [H₃O⁺] skal du bruge 10ˣ.", "abs"],
                    [ph, "Det er pH-værdien. Her skal du skrive koncentrationen.", "abs"]
                ]);
                if (b) return b;
                if (potensFejl(svar, facit)) return "Cifrene passer, men eksponenten i det lille felt er forkert.";
                return null;
            }
        };
    };

    /* Fra den ene ion til den anden over vands ionprodukt.
       fra: "h" eller "oh", v: den kendte koncentration.
       kommatal: v skrives som paa flasken (0,010 M) som i bogens eksempel */
    function trinKw(fra, v, ph, kommatal) {
        var kendt = fra === "h" ? "[H₃O⁺]" : "[OH⁻]";
        var ukendt = fra === "h" ? "[OH⁻]" : "[H₃O⁺]";
        var p = K.mantisse(v);
        var vT = kommatal ? K.decimal(v) : K.potens(v);
        var facit = K.KW / K.rund(v);
        var kw = "1,0 · 10⁻¹⁴ M²";
        return {
            slags: fra === "h" ? "oh_af_h" : "h_af_oh", felt: "konc", stoerrelse: ukendt,
            fra: fra, til: fra === "h" ? "oh" : "h",
            spm: "Find " + ukendt,
            facit: facit, alternativ: K.KW / v, facitTekst: K.konc(facit),
            beregning: ukendt + " = " + K.broek(KW_TEKST + " M²", vT + " M") + " = " + K.konc(facit),
            dele: [[K.broek(kw, kendt), "vands ionprodukt"], [K.broek(kw, vT + " M"), "tallet sat ind"], [K.konc(facit), "svaret med to betydende cifre"]],
            maple: "1.0*10^(-14)/" + (kommatal ? K.mapleTal(vT) : "(" + K.maplePotens(v) + ")"),
            taster: ["1", ",", "0", "·", "10^(", "−", "1", "4", ")", "/"].concat(kommatal ? K.tasterTekst(vT) : ["("].concat(K.tasterPotens(v), [")"])),
            formler: [
                { f: ukendt + " = " + kw + " : " + kendt, fh: ukendt + " = " + K.broek(kw, kendt), rigtig: true },
                { f: ukendt + " = " + kw + " · " + kendt, forkl: "[H₃O⁺] · [OH⁻] = " + kw + ". Derfor skal du dividere, ikke gange." },
                { f: ukendt + " = " + kendt + " : " + kw, fh: ukendt + " = " + K.broek(kendt, kw), forkl: "Brøken er vendt om. " + kw + " skal stå i tælleren." }
            ],
            formelHint: "Vands ionprodukt er [H₃O⁺] · [OH⁻] = " + kw + ". Divider begge sider med " + kendt + ".",
            tastTekst: "Regn " + ukendt + " ud på lommeregneren med " + kendt + " = " + vT + " M.",
            tastHint: kommatal ? "Sådan tastes det: 1,0 · 10^(−14)/" + vT + ". Tast 10ˣ, så −14, så )." :
                "Sådan tastes det: 1,0 · 10^(−14)/(" + vT + "). Uden parentesen om nævneren dividerer lommeregneren kun med " + p.m + ".",
            skrivTekst: "Rund af til to betydende cifre, og skriv " + ukendt + ".",
            skrivHint: RUND_KONC,
            rundHint: "Skriv svaret med to betydende cifre.",
            fejl: function (svar) {
                var k = [
                    [K.KW * v, "Du har ganget, men " + kw + " skal divideres med " + kendt + "."],
                    [v / K.KW, "Du har vendt brøken om. " + kw + " skal stå i tælleren."],
                    [v, "Det er " + kendt + ". Brug vands ionprodukt til at finde " + ukendt + "."],
                    [1e14 / v, "Vands ionprodukt er " + kw + ". Minusset i eksponenten mangler."]
                ];
                if (!kommatal) k.push([K.KW / p.mTal * Math.pow(10, p.e),
                    "Lommeregneren har kun delt med " + p.m + " og ganget med 10" + NK.haevet(p.e) + " bagefter. Sæt parentes om tallet under brøkstregen: " +
                    KW_TEKST + "/(" + vT + ")."]);
                var b = find(svar, k, true);
                if (b) return b;
                if (ph !== undefined) {
                    b = find(svar, [[14 - ph, "14 − pH er ikke en koncentration. Brug vands ionprodukt til at finde " + ukendt + ".", "abs"],
                        [ph, "Det er pH. Her skal du skrive en koncentration.", "abs"]]);
                    if (b) return b;
                }
                if (potensFejl(svar, facit)) return "Cifrene passer, men eksponenten i det lille felt er forkert.";
                return null;
            }
        };
    }

    K.trinOhAfH = function (h, ph) { return trinKw("h", h, ph); };
    K.trinHAfOh = function (oh, kommatal) { return trinKw("oh", oh, undefined, kommatal); };

    /* En staerk syre: [H₃O⁺] = c.  s = { formel, navn, skema }.
       Tallet skrives som paa flasken (0,020 M) som i bogens eksempel, saa
       der er kun ét felt (enkelt) */
    K.trinHAfSyre = function (s, c) {
        var cT = K.decimal(c);
        return {
            slags: "h_af_syre", felt: "konc", enkelt: true, stoerrelse: "[H₃O⁺]", fra: "c", til: "h",
            spm: "Find [H₃O⁺]",
            skema: s.skema,
            facit: c, facitTekst: cT + " M",
            beregning: "[H₃O⁺] = c(" + s.formel + ") = " + cT + " M",
            dele: [["c(" + s.formel + ")", "syrens formelle koncentration"], [cT + " M", "svaret"]],
            maple: null,
            taster: null,
            formler: [
                { f: "[H₃O⁺] = c(" + s.formel + ")", rigtig: true },
                { f: "[H₃O⁺] = 2 · c(" + s.formel + ")", forkl: "Hvert " + s.formel + "-molekyle giver én H₃O⁺, ikke to. Se reaktionsskemaet." },
                { f: "[H₃O⁺] = 1,0 · 10⁻¹⁴ M² : c(" + s.formel + ")", fh: "[H₃O⁺] = " + K.broek("1,0 · 10⁻¹⁴ M²", "c(" + s.formel + ")"),
                  forkl: s.formel + " er en syre. Den giver H₃O⁺ direkte, så vands ionprodukt skal ikke bruges." }
            ],
            formelHint: "Hvert " + s.formel + "-molekyle giver én H₃O⁺ (se reaktionsskemaet).",
            skrivTekst: "Hvad er [H₃O⁺], når c(" + s.formel + ") = " + cT + " M?",
            skrivHint: "Hvert " + s.formel + "-molekyle giver én H₃O⁺, så de to koncentrationer er lige store.",
            fejl: function (svar) {
                var b = find(svar, [
                    [2 * c, "Hvert " + s.formel + "-molekyle giver én H₃O⁺, så [H₃O⁺] = c(" + s.formel + ")."],
                    [K.KW / c, "Det er [OH⁻]. For en stærk syre er [H₃O⁺] = c(" + s.formel + ")."]
                ], true);
                if (b) return b;
                b = find(svar, [[-log10(c), "Det er pH. Her skal du skrive koncentrationen.", "abs"]]);
                if (b) return b;
                if (potensFejl(svar, c)) return "Cifrene passer, men kommaet står forkert. På flasken står " + cT + " M.";
                return null;
            }
        };
    };

    /* En staerk base: hvor mange OH⁻ giver én formelenhed?
       b = { formel, ion, n } */
    K.trinNOh = function (b) {
        return {
            slags: "n_oh", felt: "tal", stoerrelse: "OH⁻", fra: "c", til: "oh",
            spm: "Hvor mange OH⁻ giver én " + b.formel + "?",
            skemaFoer: b.formel + "(s) → " + b.ion + "(aq) +",
            skemaEfter: "OH⁻(aq)",
            facit: b.n, facitTekst: String(b.n),
            beregning: b.formel + "(s) → " + b.ion + "(aq) + " + (b.n > 1 ? b.n + " " : "") + "OH⁻(aq)",
            dele: null,
            maple: null,
            taster: null,
            formler: null,
            spmKort: "Hvor mange OH⁻ giver én formelenhed " + b.formel + ", når den opløses i vand?",
            skrivTekst: "Tæl OH i formlen " + b.formel + ", og skriv tallet i reaktionsskemaet.",
            skrivHint: b.n > 1 ? "(OH)₂ betyder to OH. Tallet efter parentesen ganger alt inde i den." : b.formel + " har kun én OH.",
            fejl: function (svar) {
                if (b.n === 2 && svar === 1) return "Parentesen (OH)₂ betyder to OH.";
                if (b.n === 1 && svar === 2) return b.formel + " har kun én OH.";
                if (svar === 0) return "Der dannes OH⁻. Tæl OH i formlen " + b.formel + ".";
                return "Tæl OH i formlen " + b.formel + ".";
            }
        };
    };

    /* En staerk base: [OH⁻] = n · c */
    K.trinOhAfBase = function (b, c) {
        var cT = K.decimal(c);
        var facit = b.n * c;
        var cb = "c(" + b.formel + ")";
        var regn = b.n > 1 ? b.n + " · " + cb : cb;
        var tal = b.n > 1 ? b.n + " · " + cT + " M = " + K.decimal(facit) + " M" : cT + " M";
        var formler = b.n > 1 ? [
            { f: "[OH⁻] = " + b.n + " · " + cb, rigtig: true },
            { f: "[OH⁻] = " + cb, forkl: "Hver formelenhed " + b.formel + " giver " + b.n + " OH⁻. Derfor bliver der " + b.n + " gange så mange OH⁻." },
            { f: "[OH⁻] = " + cb + " : " + b.n, fh: "[OH⁻] = " + K.broek(cb, String(b.n)), forkl: "Der bliver flere OH⁻, ikke færre. Du skal gange med " + b.n + "." }
        ] : [
            { f: "[OH⁻] = " + cb, rigtig: true },
            { f: "[OH⁻] = 2 · " + cb, forkl: b.formel + " har kun én OH. Den giver én OH⁻." },
            { f: "[OH⁻] = 1,0 · 10⁻¹⁴ M² : " + cb, fh: "[OH⁻] = " + K.broek("1,0 · 10⁻¹⁴ M²", cb),
              forkl: b.formel + " er en base. Den giver OH⁻ direkte, så vands ionprodukt skal ikke bruges." }
        ];
        return {
            slags: "oh_af_base", felt: "konc", enkelt: true, stoerrelse: "[OH⁻]", fra: "c", til: "oh",
            spm: "Find [OH⁻]",
            facit: facit, facitTekst: K.decimal(facit) + " M",
            beregning: "[OH⁻] = " + regn + " = " + tal,
            dele: b.n > 1 ? [[regn, "formlen"], [b.n + " · " + cT + " M", "tallet sat ind"], [K.decimal(facit) + " M", "svaret"]] :
                [[regn, "basens formelle koncentration"], [cT + " M", "svaret"]],
            maple: b.n > 1 ? b.n + "*" + K.mapleTal(cT) : null,
            taster: b.n > 1 ? [String(b.n), "·"].concat(K.tasterTekst(cT)) : null,
            formler: formler,
            formelHint: "Én formelenhed " + b.formel + " giver " + (b.n > 1 ? b.n + " OH⁻" : "én OH⁻") + " (se reaktionsskemaet). Hvad betyder det for koncentrationen af OH⁻?",
            tastTekst: "Regn [OH⁻] ud på lommeregneren med " + cb + " = " + cT + " M.",
            tastHint: "Sådan ser det ud med tallet sat ind: [OH⁻] = " + b.n + " · " + cT + " M.",
            skrivTekst: "Hvad er [OH⁻], når " + cb + " = " + cT + " M?",
            rundHint: "Skriv svaret med to betydende cifre.",
            skrivHint: b.n > 1 ? "Hver formelenhed " + b.formel + " giver " + b.n + " OH⁻. Gang koncentrationen med " + b.n + ", og behold to betydende cifre." :
                "Hver formelenhed " + b.formel + " giver én OH⁻, så de to koncentrationer er lige store.",
            fejl: function (svar) {
                var k = b.n > 1 ? [
                    [c, "Hver formelenhed " + b.formel + " giver " + b.n + " OH⁻. Gang med " + b.n + "."],
                    [c / b.n, "Der bliver flere OH⁻, ikke færre. Gang med " + b.n + "."]
                ] : [
                    [2 * c, b.formel + " giver kun én OH⁻. [OH⁻] = " + cb + "."]
                ];
                k.push([K.KW / facit, "Det er [H₃O⁺]. Find først [OH⁻] = " + regn + "."]);
                var r = find(svar, k, true);
                if (r) return r;
                if (potensFejl(svar, facit)) return "Cifrene passer, men kommaet står forkert. På flasken står " + cT + " M.";
                return null;
            }
        };
    };

    /* ----- Tjekket af et svar ----------------------------------------------------
       tal: det, K.laesTal/K.laesKonc gav. Svar { rigtig, besked, note } */
    K.tjek = function (trin, tal) {
        var v = tal.v;
        if (trin.felt === "tal") {
            if (v === trin.facit) return { rigtig: true, besked: "" };
            return { rigtig: false, besked: trin.fejl(v) };
        }
        if (trin.felt === "ph") {
            var tol = tal.d === 1 ? 0.05 : 0.02;
            if (Math.abs(v - trin.facit) <= tol + 1e-9) {
                var note = tal.d !== 2 ? "Skriv pH med to decimaler: " + trin.facitTekst + "." : "";
                return { rigtig: true, besked: "", note: note };
            }
            return { rigtig: false, besked: trin.fejl(v) };
        }
        /* En koncentration */
        if (naerRel(v, trin.facit) || (trin.alternativ && naerRel(v, trin.alternativ))) {
            return { rigtig: true, besked: "", note: tal.bc !== 2 ? "Med to betydende cifre: " + trin.facitTekst + "." : "" };
        }
        var b = trin.fejl(v);
        if (b) return { rigtig: false, besked: b };
        if (!(v > 0)) return { rigtig: false, besked: v === 0 ? "En koncentration er større end 0." : "En koncentration kan ikke være negativ." };
        return { rigtig: false, besked: null };
    };

    NK.Kemi = K;
}());
