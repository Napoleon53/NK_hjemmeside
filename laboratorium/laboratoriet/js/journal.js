/* =====================================================================
   journal.js - elevens egne iagttagelser og maalinger

   Et forsoeg er ikke faerdigt, fordi motoren ved, hvad der skete. Det er
   faerdigt, naar eleven har set det og skrevet det ned. Journalen er det
   sted, det skrives ned, og den er med vilje adskilt fra, hvordan det
   praesenteres: her staar posterne, svarene og bedoemmelsen, og forsoeget
   bestemmer selv, om det spoerges med knapper under et billede, med et
   felt til et tal eller noget tredje.

   En post kan vaere et valg ("moerkere", "ens", "lysere") eller et tal (en
   temperatur, et rumfang fra en burette). Begge dele bedoemmes mod
   sandheden, som regnes ud af verden i det oejeblik, eleven svarer - ikke
   af en facitliste skrevet i forvejen. Det er den samme regel som for
   trinnene: spoerg bordet, ikke opskriften.

       var J = NK.Journal.lav({
           id: "billede",
           kraevede: ["glas1", "glas2", "glas3", "glas4", "glas5", "glas6"],
           facit: function (id, bord) {
               var d = NK.Vilkaar.lysstyrke(bord.g[id]) - NK.Vilkaar.lysstyrke(bord.g.glas7);
               return d < -0.03 ? "moerkere" : (d > 0.03 ? "lysere" : "ens");
           },
           billede: function (id, bord) {
               return { farve: NK.Beholder.farve(bord.g[id]) };
           }
       });

       J.noter("glas1", "moerkere", bord);
       J.rigtig("glas1");     // true, false eller null (ikke svaret)

   ----- Tal -----------------------------------------------------------
   Er facit et tal, er svaret rigtigt, naar det ligger inden for
   tolerancen (som kan vaere et tal eller en funktion af facit):

       NK.Journal.lav({ id: "temperaturer", tolerance: 2, facit: ... });

   ----- Oejebliksbilledet ---------------------------------------------
   billede(id, bord) gemmes sammen med svaret. Eleven noterede glasset,
   som det saa ud dengang, og det er det, tegneserien og resultatskemaet
   skal vise bagefter - ikke hvordan glasset ser ud nu, efter at det er
   haeldt ud. Svaret og det, der blev svaret paa, hoerer sammen.

   ----- Grafen (M9) ---------------------------------------------------
   punkter(fn) giver posterne som punkter til NK.Graf (graf.js), i den
   raekkefoelge, de er kraevet (ellers som de blev noteret). fn(post,
   journal) giver { x, y } eller null; uden fn er x postens nummer og y
   svaret. Hvert punkt har ogsaa id, tekst (nummeret) og forkert, saa et
   forkert svar kan staa i en anden farve:

       J.punkter(function (p) { return { x: p.svar, y: p.billede.opl }; });

   ----- Gemning -------------------------------------------------------
   Journalerne gemmes med forloebet (forloeb.js), fordi de er en del af
   historien og ikke af bordene. En post er ren data (svaret, facit,
   oejebliksbilledet), saa den kan skrives som JSON og laeses igen (M6).

   ----- M12: facit af elevens egne tal ---------------------------------
   I et kvantitativt forsoeg regnes facit IKKE af verden, men af elevens
   egne aflaesninger: jernprocenten af de to buretteaflaesninger og
   vejningen. En elev, der har glemt at nulstille buretten, skal have
   sit eget rigtige svar - og se bagefter, hvor det gik galt. En post kan
   derfor have sine egne regler under poster, og facit kan vaere et
   udtryk over andre poster (af), i denne journal eller i en anden
   ("journal.post"):

       NK.Journal.lav({
           id: "jern",
           kraevede: ["mStaal", "vStart", "vSlut", "procent"],
           poster: {
               vSlut: { navn: "V(slut)", enhed: "mL", dec: 2 },
               procent: {
                   af: ["mStaal", "vStart", "vSlut"],
                   facit: function (m, v0, v1) { return 5 * 0.02 * (v1 - v0) / 1000 * 55.85 / m * 100; },
                   tolerance: { rel: 0.01, abs: 0.5 },
                   fejl: [
                       { id: "fem", udtryk: function (m, v0, v1, f) { return f / 5; },
                         tolerance: { rel: 0.02, abs: 0.2 }, hint: "Husk forholdet ..." }
                   ],
                   hint: ["Find foerst stofmaengden ...", "Jernindhold = 5 · c · V ..."],
                   tom: "Skriv jernindholdet som et tal."
               }
           }
       });

   * facit(...vaerdier) faar svarene paa af-posterne som tal, i den
     raekkefoelge de staar. Mangler én, er der intet facit (null), og
     svaret bedoemmes ikke. Facit gemmes i posten i svaroejeblikket som
     alt andet facit: aendres en aflaesning bagefter, staar svaret, som
     det blev bedoemt.
   * Et svar skrevet som tekst laeses af NK.Journal.tal: dansk komma,
     punktum, videnskabelig notation (3,56·10⁻⁴, 3,56*10^-4, 3.56e-4) og
     et procenttegn til sidst. Teksten gemmes i posten (tekst). Kan den
     ikke laeses, noteres intet, og svaret kommer tilbage med fejl "tom".
   * tolerance er et tal (absolut), en funktion af facit eller
     { rel, abs } - det stoerste af abs og |facit| · rel.
   * fejl er FEJLTYPERNE: hver med sit udtryk (de samme vaerdier plus
     facit, eller sine egne af), sin egen tolerance og sit hint. Et
     udtryk kan give et tal, en liste af tal eller null (typen gaelder
     ikke her). Den foerste, der passer, navngiver fejlen: posten faar
     fejl (typens id) og hint. Passer ingen, er fejlen "andet", og hintet
     er postens hint - en liste vaelges efter antallet af forkerte svar
     paa posten (forkerte). En journal uden poster er uaendret.
   * iRaekkefoelge: true paa journalen goer den til en BEREGNINGSGUIDE:
     en post kan kun noteres, naar alle kraevede poster foer den er
     rigtige (aaben), og hvert trin regnes af svaret i trinnet foer - saa
     en lille afrunding undervejs ikke giver fejl senere.
   Resten af poster (navn, enhed, dec, titel, formel, regning) er til
   skemaet og guiden paa siden (regning.js) og bruges ikke her.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var alle = {};

    var J = function (valg) {
        this.valg = valg || {};
        this.id = this.valg.id || "journal";
        this.kraevede = (this.valg.kraevede || []).slice();
        this.poster = {};
        alle[this.id] = this;
    };

    var P = J.prototype;

    /* ----- M12: tal, tolerancer og vaerdier -------------------------------- */
    var HAEVET_TIL = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6",
                       "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "+" };

    /* Et tal, som eleven skriver det: 12,5 · 12.5 · 1.234,5 · −0,5 · 98,7 % ·
       3,56·10⁻⁴ · 3,56*10^-4 · 3,56 × 10^(-4) · 3.56e-4. NaN, hvis det ikke
       kan laeses. */
    function tal(tekst) {
        if (typeof tekst === "number") return tekst;
        var s = String(tekst === undefined || tekst === null ? "" : tekst)
            .replace(/%\s*$/, "").replace(/\s/g, "").replace(/[−–]/g, "-")
            .replace(/[⋅∙•]/g, "·").replace(/\^\((.*)\)$/, "^$1");
        s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, function (run) {
            return "^" + run.split("").map(function (c) { return HAEVET_TIL[c]; }).join("");
        });
        /* Dansk: punktum er tusindtalsskilletegn, naar der ogsaa er komma */
        if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
        var m = /^([-+]?\d*\.?\d+)(?:(?:[·*×xX]10\^?|[eE])([-+]?\d+))?$/.exec(s);
        if (!m) return NaN;
        return parseFloat(m[1]) * (m[2] !== undefined ? Math.pow(10, parseInt(m[2], 10)) : 1);
    }

    function afrund(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }

    /* 18,55 - med d decimaler og dansk komma */
    function komma(x, d) {
        if (d === undefined) d = 2;
        return afrund(x, d).toFixed(d).replace(".", ",").replace(/^-(0,0*)$/, "$1");
    }

    /* 3,56·10⁻⁴ - mantissen med d decimaler */
    function videnskabelig(x, d) {
        if (d === undefined) d = 2;
        if (!x) return "0";
        var e = Math.floor(Math.log(Math.abs(x)) / Math.LN10);
        var m = afrund(x / Math.pow(10, e), d);
        if (Math.abs(m) >= 10) { m = afrund(m / 10, d); e++; }
        if (e === 0) return komma(m, d);
        return komma(m, d) + "·10" + NK.haevet(String(e).replace("-", "−"));
    }

    /* Et tal til en skabelon: "2" giver to decimaler, "v3" videnskabelig
       med tre, og intet giver to decimaler - eller videnskabelig, naar
       tallet er meget lille eller meget stort */
    function skriv(x, form) {
        if (form && form.charAt(0) === "v") return videnskabelig(x, form.length > 1 ? +form.slice(1) : 2);
        if (form) return komma(x, +form);
        return x && (Math.abs(x) < 0.01 || Math.abs(x) >= 1e5) ? videnskabelig(x, 2) : komma(x, 2);
    }

    /* tolerance: et tal, en funktion af x eller { rel, abs } */
    function tolAf(t, x) {
        if (t === undefined || t === null) return 0;
        if (typeof t === "number") return t;
        if (typeof t === "function") return t(x);
        return Math.max(t.abs || 0, Math.abs(x) * (t.rel || 0));
    }

    P.def = function (id) {
        return (this.valg.poster && this.valg.poster[id]) || null;
    };

    /* Svaret paa en post som tal - i denne journal eller "journal.post" i
       en anden. null, hvis der ikke er svaret, eller svaret ikke er et tal. */
    P.vaerdi = function (ref) {
        var j = this, id = String(ref), i = id.indexOf(".");
        if (i > 0 && !this.poster[id] && !this.def(id)) {
            j = alle[id.slice(0, i)];
            id = id.slice(i + 1);
        }
        var p = j && j.poster[id];
        if (!p || p.svar === null || p.svar === undefined || p.svar === "") return null;
        var x = Number(p.svar);
        return isFinite(x) ? x : null;
    };

    P.vaerdier = function (af) {
        var mig = this, ud = [];
        for (var i = 0; i < af.length; i++) {
            var x = mig.vaerdi(af[i]);
            if (x === null) return null;
            ud.push(x);
        }
        return ud;
    };

    /* En beregningsguide (iRaekkefoelge): er alle kraevede poster foer
       denne rigtige? */
    P.aaben = function (id) {
        if (!this.valg.iRaekkefoelge) return true;
        var i = this.kraevede.indexOf(id);
        for (var n = 0; n < i; n++) if (this.rigtig(this.kraevede[n]) !== true) return false;
        return true;
    };

    /* Det foerste kraevede trin, der ikke er rigtigt endnu (guiden) */
    P.naeste = function () {
        for (var n = 0; n < this.kraevede.length; n++) if (this.rigtig(this.kraevede[n]) !== true) return this.kraevede[n];
        return null;
    };

    /* Er facit stadig det, det var? En post regnet af andre poster
       bliver forkert at maale mod, hvis eleven har rettet en af dem
       bagefter. Poster uden af er altid gyldige. */
    P.gyldig = function (id) {
        var p = this.poster[id], d = this.def(id);
        if (!p || !d || !d.af || typeof d.facit !== "function") return true;
        var x = this.vaerdier(d.af), f = x ? d.facit.apply(null, x) : null;
        if (f === null || f === undefined) return p.facit === null || p.facit === undefined;
        if (typeof p.facit !== "number") return false;
        return Math.abs(f - p.facit) <= 1e-9 * Math.max(1, Math.abs(f));
    };

    /* Den foerste fejltype, der passer paa svaret, eller null */
    P.klassificer = function (id) {
        var p = this.poster[id], d = this.def(id);
        if (!p || !d || !d.fejl || p.facit === null || p.facit === undefined) return null;
        var svar = Number(p.svar);
        if (!isFinite(svar)) return null;
        for (var i = 0; i < d.fejl.length; i++) {
            var f = d.fejl[i], x = this.vaerdier(f.af || d.af || []);
            if (!x || typeof f.udtryk !== "function") continue;
            var bud = f.udtryk.apply(null, x.concat([p.facit]));
            var liste = Array.isArray(bud) ? bud : [bud];
            for (var k = 0; k < liste.length; k++) {
                var b = liste[k];
                if (b === null || b === undefined || !isFinite(b)) continue;
                if (Math.abs(svar - b) <= tolAf(f.tolerance, b)) return f;
            }
        }
        return null;
    };

    function hintAf(h, n) {
        if (Array.isArray(h)) return h.length ? h[Math.max(0, Math.min((n || 1) - 1, h.length - 1))] : null;
        return h || null;
    }

    /* ----- At notere ---------------------------------------------------- */
    P.noter = function (id, svar, bord) {
        var v = this.valg, d = this.def(id);
        /* M12: en beregningsguide tager trinnene i raekkefoelge */
        if (v.iRaekkefoelge && !this.aaben(id)) return null;
        var facit;
        if (d && d.af) {
            var x = this.vaerdier(d.af);
            facit = x && typeof d.facit === "function" ? d.facit.apply(null, x) : null;
        } else if (d && typeof d.facit === "function") facit = bord ? d.facit(id, bord) : undefined;
        else facit = v.facit && bord ? v.facit(id, bord) : undefined;

        /* Et tal skrevet som tekst laeses her. Kan det ikke laeses, er
           der intet at notere - det, der stod, bliver staaende. */
        var tekst;
        var erTal = !!(d && (d.af || d.tal)) || typeof facit === "number";
        if (erTal && typeof svar === "string") {
            tekst = svar;
            svar = tal(svar);
            if (!isFinite(svar)) return { id: id, svar: null, tekst: tekst, fejl: "tom", hint: (d && d.tom) || null };
        }
        var foer = this.poster[id];
        var post = {
            id: id,
            svar: svar,
            facit: facit,
            /* F40: de svar, der godkendes. Er en virkning lille, kan baade
               retningen og »ens« vaere rigtige iagttagelser (valg.godkendt) */
            godkendt: v.godkendt && bord ? v.godkendt(id, bord, facit) : null,
            billede: v.billede && bord ? v.billede(id, bord) : null,
            tid: Date.now()
        };
        if (tekst !== undefined) post.tekst = tekst;
        this.poster[id] = post;
        /* M12: fejltypen og hintet staar i posten, saa de gemmes med den */
        if (d) {
            var r = this.rigtig(id);
            post.forkerte = ((foer && foer.forkerte) || 0) + (r === false ? 1 : 0);
            post.fejl = null;
            post.hint = null;
            if (r === false) {
                var f = this.klassificer(id);
                post.fejl = f ? f.id : "andet";
                post.hint = f ? (f.hint || null) : hintAf(d.hint, post.forkerte);
            }
        }
        if (v.vedSvar) v.vedSvar(post, this);
        return post;
    };

    /* M12: fejltypens id ("fem", "andet") og hintet til det seneste svar */
    P.fejl = function (id) { return this.poster[id] ? this.poster[id].fejl || null : null; };
    P.hint = function (id) { return this.poster[id] ? this.poster[id].hint || null : null; };

    P.slet = function (id) { delete this.poster[id]; };

    P.post = function (id) { return this.poster[id] || null; };
    P.svar = function (id) { return this.poster[id] ? this.poster[id].svar : undefined; };
    P.billede = function (id) { return this.poster[id] ? this.poster[id].billede : null; };

    /* ----- Bedoemmelsen --------------------------------------------------
       null betyder "ikke svaret" eller "der er ingen facit at maale mod".
       Et forsoeg uden facit er en ren notesbog, og det er i orden. */
    P.rigtig = function (id) {
        var p = this.poster[id];
        if (!p || p.facit === undefined || p.facit === null) return null;
        if (typeof p.facit === "number") {
            /* M12: en post med sine egne regler har sin egen tolerance */
            var d = this.def(id);
            var tol = d && d.tolerance !== undefined ? d.tolerance : this.valg.tolerance;
            return Math.abs(Number(p.svar) - p.facit) <= tolAf(tol, p.facit);
        }
        if (Array.isArray(p.godkendt) && p.godkendt.length) return p.godkendt.indexOf(p.svar) >= 0;
        return p.svar === p.facit;
    };

    P.svarede = function () { return Object.keys(this.poster); };

    P.antal = function () { return this.svarede().length; };

    P.antalRigtige = function () {
        var mig = this, n = 0;
        this.svarede().forEach(function (id) { if (mig.rigtig(id) === true) n++; });
        return n;
    };

    P.antalForkerte = function () {
        var mig = this, n = 0;
        this.svarede().forEach(function (id) { if (mig.rigtig(id) === false) n++; });
        return n;
    };

    /* De kraevede poster, der mangler et svar */
    P.mangler = function () {
        var mig = this;
        return this.kraevede.filter(function (id) { return !mig.poster[id]; });
    };

    P.faerdig = function () {
        return this.kraevede.length > 0 && this.mangler().length === 0;
    };

    /* De kraevede poster, der er svaret forkert. Bruges af et forsoeg, der
       vil bede eleven kigge en gang til i stedet for at rette for ham. */
    P.forkerte = function () {
        var mig = this;
        return this.kraevede.filter(function (id) { return mig.rigtig(id) === false; });
    };

    /* ----- Grafen (M9) --------------------------------------------------- */
    P.punkter = function (fn) {
        var mig = this;
        var raekke = this.svarede().sort(function (a, b) {
            var ia = mig.kraevede.indexOf(a), ib = mig.kraevede.indexOf(b);
            if (ia < 0) ia = Infinity;
            if (ib < 0) ib = Infinity;
            return ia !== ib ? ia - ib : mig.poster[a].tid - mig.poster[b].tid;
        });
        var ud = [];
        raekke.forEach(function (id, i) {
            var p = mig.poster[id];
            var xy = fn ? fn(p, mig) : { x: i + 1, y: Number(p.svar) };
            if (!xy || !isFinite(xy.x) || !isFinite(xy.y)) return;
            var nr = mig.kraevede.indexOf(id);
            ud.push({ x: +xy.x, y: +xy.y, id: id, tekst: xy.tekst !== undefined ? xy.tekst : String(nr >= 0 ? nr + 1 : i + 1),
                      forkert: mig.rigtig(id) === false });
        });
        return ud;
    };

    /* ----- Gemning ------------------------------------------------------- */
    P.tilstand = function () { return { poster: this.poster }; };

    P.saetTilstand = function (t) {
        this.poster = (t && t.poster) || {};
    };

    P.nulstil = function () { this.poster = {}; };

    NK.Journal = {
        Journal: J,
        alle: alle,
        /* M12: tallene, som eleven skriver dem, og som de skrives tilbage */
        tal: tal,
        komma: komma,
        videnskabelig: videnskabelig,
        skriv: skriv,
        tolerance: tolAf,
        /* »{jern.vSlut:2} mL − {jern.vStart:2} mL =«: hvert {post:form}
           skrives med elevens eget tal (form som i skriv), og {post:form|V}
           giver V, saa laenge posten ikke er svaret. Uden journal i
           referencen spoerges j. I en guide (iRaekkefoelge) bruges et
           trin foerst, naar det er rigtigt: et forkert svar i trin 2 maa
           ikke staa i regnestykket til trin 3, som endnu er laast. */
        udfyld: function (tekst, j) {
            return String(tekst).replace(/\{([^{}:|]+)(?::([^{}|]*))?(?:\|([^{}]*))?\}/g, function (hele, ref, form, ellers) {
                var x = j ? j.vaerdi(ref) : null;
                if (x !== null && j && j.valg.iRaekkefoelge && (j.poster[ref] || j.def(ref)) && j.rigtig(ref) !== true) x = null;
                if (x === null && !j) {
                    var i = ref.indexOf(".");
                    if (i > 0 && alle[ref.slice(0, i)]) x = alle[ref.slice(0, i)].vaerdi(ref.slice(i + 1));
                }
                if (x === null) return ellers !== undefined ? ellers : "…";
                return skriv(x, form);
            });
        },
        lav: function (valg) { return new J(valg); },
        find: function (id) { return alle[id] || null; },
        nulstilAlle: function () {
            Object.keys(alle).forEach(function (id) { alle[id].nulstil(); });
        },
        tilstand: function () {
            var ud = {};
            Object.keys(alle).forEach(function (id) { ud[id] = alle[id].tilstand(); });
            return ud;
        },
        saetTilstand: function (t) {
            if (!t) return;
            Object.keys(alle).forEach(function (id) { if (t[id]) alle[id].saetTilstand(t[id]); });
        }
    };
}());
