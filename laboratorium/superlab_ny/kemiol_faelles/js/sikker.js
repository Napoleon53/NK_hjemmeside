/* =====================================================================
   sikker.js - Sikker vejledning (bygget til oevelse 4 den 26. dec. 2026)

   I Sikker vejledning kan kun det udstyr, der skal bruges lige nu, tages,
   og det kan kun slippes det rigtige sted. Resten er nedtonet. Haandvaerket
   er elevens: Der kan stadig overtitreres, spildes, afvejes for meget og
   fyldes over maerket, og saa viser planen vejen videre. I Frit
   laboratorium er intet spaerret.

   Tilstanden findes kun i de forsoeg, hvis js/forsoeg.js har
     sikker(id, b, g, H)  giver planen for trinnet id ud fra det, der STAAR
                          paa bordet lige nu, eller null (intet skal tages)
   Planen er data, og H herunder har byggestenene:
     par     [{ tag, maal, tekst, peg, hvor, ned, mL, navn }]  tag maa traekkes til
             maal. Det foerste par faar pilene. tekst er pilen ved maalet, peg
             den ting, den staar over, mL det, der skrives i Fyld op til, og
             navn et kortere navn til tag
     fri     [{ tag, maal }]  det samme uden pile
     klik    [{ gg, tekst, goer, hvor }]  det, der maa klikkes paa
     hane    true: hanen maa bruges. hanetekst: pilen ved hanen
     tekst   staar i stedet for trinnets tekst, naar trinnet har flere led
     knap    en knap i panelet, der skal trykkes paa (teksten siger det)
     vent    { gg, tekst }  intet skal goeres; pilen siger, hvad der ventes paa
     ryst    { gg, tekst }  glasset maa tages for at blive rystet
     haneAaben  pilen ved hanen, mens den er aaben (haner, der aabnes og
             lukkes med et klik)

   Filen bruges baade af de fire titreringer (app.js) og af de aeldre
   oevelser (vejledning.js). De sidste har ingen NK.MAALING med kolber, saa
   byggestenene fra afvej til under er titreringernes, og de aeldres staar i
   vejledning.js.

   Spaerringen ligger om bordets egne funktioner. Det, der allerede svaever,
   og koekkenrullen til en pyt kan altid bruges, og hanen kan altid lukkes.
   Valget huskes i browseren. Med ?proeve er tilstanden slaaet fra, medmindre
   der staar &sikker=1.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, P = NK.Bord.prototype, M = NK.MAALING, FS = NK.FORSOEG, T = NK.TEKST.sikker, TP = NK.TEKST.pil;
    var S = NK.SIKKER = { findes: !!FS.sikker };
    if (!S.findes) return;

    var NOEGLE = "nk-kemiol-sikker", soeg = window.location.search, valg = /[?&]sikker=([01])/.exec(soeg), til;
    if (valg) til = valg[1] === "1";
    else if (/[?&]proeve/.test(soeg)) til = false;
    else { try { til = window.localStorage.getItem(NOEGLE) !== "nej"; } catch (e) { til = true; } }
    S.til = function () { return til; };
    S.saet = function (ja) {
        til = !!ja;
        gemt = null;
        if (!/[?&]proeve/.test(soeg)) try { window.localStorage.setItem(NOEGLE, til ? "ja" : "nej"); } catch (e) { /* uden lager */ }
    };

    function stor(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function udfyld(t, o) { Object.keys(o).forEach(function (n) { t = t.split("{" + n + "}").join(o[n]).split("{" + stor(n) + "}").join(stor(o[n])); }); return t; }

    /* ----- Byggestenene -------------------------------------------------- */
    var H = S.H = {
        tekst: udfyld,
        V: function (c) { return B.volumen(c); },
        par: function (tag, maal, o) {
            var p = { tag: tag, maal: maal }, ud = { par: [p] };
            Object.keys(o || {}).forEach(function (n) { if (/^(tekst|peg|hvor|ned|mL|skriv|navn)$/.test(n)) p[n] = o[n]; });
            if (o && o.led) ud.tekst = o.led;
            return ud;
        },
        /* Indholdet skal vaek: det kan ikke bruges */
        toem: function (b, c, led) { return H.par(c, b.g.dunk, { tekst: udfyld(T.toem, { glas: c.titel }), led: led }); },
        proppet: function (b, c) { return b.liste.filter(function (x) { return x.kan.prop && x.i === c; })[0] || null; },
        propAf: function (b, c) {
            var pr = H.proppet(b, c);
            return pr ? { klik: [{ gg: pr, tekst: T.propAf }], tekst: udfyld(T.led.propAf, { glas: c.titel }) } : null;
        },
        /* Afvejningen i vejebaaden: { min, max } og et forslag (skriv) i
           FS.masse. flaske er glasset med det faste stof */
        afvej: function (b, flaske) {
            var g = b.g, m = FS.masse, x = NK.Stof.gram(g.baad.indhold, m.stof), o = { min: M.komma(m.min, 3), max: M.komma(m.max, 3), skriv: M.komma(m.skriv, 3) };
            if (B.volumen(g.baad) > 0.05 || x > m.max + 0.0004) return H.toem(b, g.baad, udfyld(B.volumen(g.baad) > 0.05 ? T.led.vaad : T.led.forTung, o));
            if (g.baad.paa !== g.vaegt && !g.baad.svaev) return H.par(g.baad, g.vaegt, { tekst: T.paaVaegt, led: T.led.paaVaegt });
            if (x >= m.min - 0.0004) return { fri: [{ tag: flaske, maal: g.baad }], tekst: x > 0 ? udfyld(T.led.skrivMasse, o) : null };
            return H.par(flaske, g.baad, { tekst: T.pulver, skriv: udfyld(T.skrivMasse, o) });
        },
        /* Det, der sidder tilbage i vejebaaden, skylles ned i c. null: baaden er ren */
        skylBaad: function (b, c) {
            var g = b.g;
            if (B.volumen(g.baad) > 0.05) return H.par(g.baad, c, { tekst: TP.skyl, led: udfyld(T.led.skylNed, { glas: c.titel }) });
            return NK.TRIN.baadTom(b) ? null : H.par(g.vand, g.baad, { tekst: TP.sproejt, led: T.led.skylBaad });
        },
        /* Stamkolben (g.maalekolbe) fra skylningen til vendingen. for faa: massen
           af standarden, der mindst skal vaere tilbage */
        stamgalt: function (b, andre) {
            var g = b.g, k = g.maalekolbe, m = FS.masse, over = B.volumen(k) > 251.2 && !(k.blandetV > 20),
                igen = [k].concat(andre || []).reduce(function (s, c) { return s + (c === g.baad ? NK.Stof.gram(c.indhold, m.stof) : m.gram(c)); }, 0), x;
            if ((!over && igen > 0.6 * m.min) || !M.harMasse("b1")) return null;
            x = over ? k : (andre || []).concat(k).filter(function (c) { return B.volumen(c) > 0.3 || B.fastIalt(c) > 1; })[0];
            return x ? H.toem(b, x, over ? T.led.overMaerket : T.led.spildt) : {};
        },
        vend: function (b) {
            var g = b.g;
            return H.proppet(b, g.maalekolbe) ?
                { klik: [{ gg: g.maalekolbe, tekst: T.vend, goer: function (bo) { bo.vendKolbe(g.maalekolbe, 10); } }], tekst: T.led.vend } :
                H.par(g.prop, g.maalekolbe, { tekst: T.propI, led: T.led.propI, navn: T.prop });
        },
        /* Er buretten klar med mindst mL? Ellers det naeste skridt derhen */
        buret: function (b, mL) {
            var g = b.g, bu = g.buret, a = b.buretAflaesning(bu), V = B.volumen(bu);
            if (a && V >= mL && !(bu.luft > 0) && a.raa >= -0.08) return null;
            if (M.glas(b) !== g.affald) return H.par(g.affald, bu, { tekst: T.stilHer, peg: g.roerer, led: T.led.affald });
            if (V < mL) return H.par(g[FS.titrantflaske || "titrant"], bu, { tekst: T.fyldBuret, led: T.led.fyld });
            return { hane: true, hanetekst: T.hane };
        },
        /* mL af stof maales op i maaleglasset og haeldes i til. navn er ubestemt og
           bestemt form og evt. en saetning om, hvorfor det skal i */
        opmaal: function (b, flaske, stof, navn, mL, c) {
            var mg = b.g.maaleglas, V = B.volumen(mg), o = { stof: navn[0], stoffet: navn[1], glas: c.titel, flaske: flaske.titel, v: String(Math.round(V)), mL: String(mL) };
            if (V > 0.3 && M.n(mg, stof) < 100 * V) return H.toem(b, mg, T.led.andet);
            if (V > mL * 1.4) return H.toem(b, mg, udfyld(T.led.forMeget, o));
            if (V < mL * 0.88) return H.par(flaske, mg, { mL: mL, navn: flaske.titel, tekst: udfyld(T.maalOp, o), led: udfyld(T.led.maalOp, o) });
            return H.par(mg, c, { tekst: udfyld(T.haeldStof, o), led: udfyld(T.led.haeldStof, o) + (navn[2] ? " " + navn[2] : "") });
        },
        /* En fuld pipette fra ét glas til et andet */
        pipette: function (b, pip, fra, c, led) {
            if (pip.last && pip.last.fra !== fra.navn) return H.toem(b, pip, T.led.pipette);
            if (pip.last) return H.par(pip, c, { tekst: T.toemPip, led: udfyld(led ? led[1] : T.led.pipTil, { glas: c.titel, fra: fra.titel }) });
            return H.propAf(b, fra) || H.par(pip, fra, { tekst: T.fyldPip, led: udfyld(led ? led[0] : T.led.pipFra, { glas: c.titel, fra: fra.titel }) });
        },
        /* En kolbe til en ny portion: en tom, helst nr. foerst. Er begge brugt,
           toemmes den, der ikke staar under buretten. halv(c): en portion, der
           er begyndt. Giver { kolbe } eller { plan } */
        kolbe: function (b, foerst, halv) {
            var alle = M.kolber(b).slice(), under = M.glas(b), x;
            if (foerst === 1) alle.reverse();
            x = alle.filter(function (c) { return halv && halv(c); })[0] || alle.filter(function (c) { return B.volumen(c) < 0.3 && !B.fastIalt(c); })[0];
            if (x) return { kolbe: x };
            x = alle.filter(function (c) { return c !== under; })[0] || alle[0];
            return { plan: H.toem(b, x, udfyld(T.led.brugt, { glas: x.titel })) };
        },
        /* Portionen c stilles under buretten, og omroereren taendes */
        under: function (b, c) {
            var g = b.g, o = { glas: c.titel };
            if (M.glas(b) !== c) return H.par(c, g.buret, { tekst: udfyld(TP.stil, o), peg: g.roerer, led: udfyld(T.led.stil, o) });
            if (!g.roerer.omroerer) return { klik: [{ gg: g.roerer, tekst: TP.taend, hvor: 0.72 }], tekst: T.led.taend };
            return null;
        }
    };

    /* ----- Planen lige nu ------------------------------------------------- */
    var gemt = null, tid = -1, TOM = { par: [], fri: [], klik: [], tom: true };
    function side() { return NK.Side.nu; }
    S.aktiv = function (b) { return til && !!side() && !!side().forloeb && side().bord() === b && !NK.Rundvisning.aktiv(); };
    S.plan = function (b) {
        if (!S.aktiv(b)) return null;
        var t = side().forloeb.nuTrin();
        if (!t) return null;                    /* alt er gjort: bordet er frit */
        /* Mens noget flyver, haeldes eller suges op, staar planen fast */
        if (gemt && (b.koer.optaget() || (tid === b.tid && gemt.trin === t.id))) return gemt;
        tid = b.tid;
        var p = FS.sikker(t.id, b, b.g, H) || TOM;
        p.par = p.par || []; p.fri = p.fri || []; p.klik = p.klik || [];
        p.trin = t.id;
        return (gemt = p);
    };
    function alle(p) { return p.par.concat(p.fri); }
    function maaTages(b, p, gg) {
        return !!gg.svaev || (!!p.ryst && p.ryst.gg === gg) || (gg.kan.papir && b.pytter.length > 0) || alle(p).some(function (x) { return x.tag === gg; });
    }
    function maaHen(p, gg, c) { return alle(p).some(function (x) { return x.tag === gg && x.maal === c; }); }
    function traek(x) { return udfyld(T.traek, { a: x.navn || (x.tag.kan.sproejter ? TP.vand : x.tag.titel), b: x.maal.kan.buret && x.peg ? T.under : x.maal.titel }); }
    /* Hvad eleven skal i stedet, i én saetning */
    function naeste(p) {
        return p.par[0] ? traek(p.par[0]) + "." : p.klik[0] ? p.klik[0].tekst + "." : p.vent || p.ryst ? (p.vent || p.ryst).tekst + "." : p.hanetekst ? p.hanetekst + "." : p.knap && p.tekst || T.vejledning;
    }
    function nej(b, gg, p) {
        b.besked(udfyld(T.ikkeNu, { glas: gg.titel }) + " " + naeste(p), "advarsel");
        return false;
    }

    /* ----- Spaerringen --------------------------------------------------- */
    function omkring(navn, fn) { if (P[navn]) P[navn] = fn(P[navn]); }
    omkring("grebbar", function (foer) {
        return function (navn) {
            var p = S.plan(this), gg = this.g[navn];
            return foer.call(this, navn) && (!p || maaTages(this, p, gg));
        };
    });
    omkring("kanModtage", function (foer) {
        return function (gg, c) {
            if (!foer.call(this, gg, c)) return false;
            var p = S.plan(this);
            return !p || !!c.kan.ophaeng || maaHen(p, gg, c);
        };
    });
    /* Der er kun ét rigtigt sted, saa et slip hvor som helst paa det, eller med
       tingen hen over det, er godt nok */
    omkring("maalVed", function (foer) {
        return function (gg, pt) {
            var m = foer.call(this, gg, pt), p = !m && pt && gg ? S.plan(this) : null, mig = this, r, x;
            if (!p) return m;
            r = this.rekt(gg, 0);
            x = alle(p).filter(function (y) {
                return y.tag === gg && [y.maal, y.peg].some(function (c) {
                    var q = c && mig.synlig(c) ? mig.rekt(c, 10) : null;
                    return !!q && ((pt.x > q.x && pt.x < q.x + q.b && pt.y > q.y && pt.y < q.y + q.h) ||
                        (r.x + r.b / 2 > q.x && r.x + r.b / 2 < q.x + q.b && r.y < q.y + q.h && r.y + r.h > q.y));
                }) && mig.kanModtage(gg, y.maal);
            })[0];
            return x ? x.maal.navn : null;
        };
    });
    /* Klik og klik virker for alt, der maa traekkes */
    omkring("genvejTil", function (foer) {
        return function (kl, c) {
            var p = S.plan(this);
            if (p && kl && c && maaHen(p, kl, c)) return this.synlig(kl) && this.kanModtage(kl, c);
            return foer.call(this, kl, c);
        };
    });
    omkring("ned", function (foer) {
        return function (pt) {
            var p = S.plan(this), gg = p ? this.g[this.hvad(pt)] : null;
            if (gg && gg.kan.spatler) return nej(this, gg, p);
            return foer.call(this, pt);
        };
    });
    omkring("klik", function (foer) {
        return function (navn, pt) {
            var p = S.plan(this), gg = p && this.g[navn], x, kl;
            if (!gg || !this.synlig(gg) || this.baerer || this.koer.optaget()) return foer.call(this, navn, pt);
            kl = this.klar ? this.g[this.klar] : null;
            if (kl && kl !== gg) {
                x = alle(p).filter(function (y) { return y.tag === kl; })[0] || null;
                if (x && x.maal !== gg && x.peg !== gg && !maaTages(this, p, gg)) {
                    this.besked(T.forkert + " " + traek(x) + ".", "advarsel");      /* kl er stadig klar */
                    return false;
                }
                if (x && x.maal !== gg && x.peg === gg) return foer.call(this, x.maal.navn, null);
                return foer.call(this, navn, pt);
            }
            x = p.klik.filter(function (y) { return y.gg === gg; })[0];
            if (x) return x.goer ? (x.goer(this), true) : foer.call(this, navn, pt);
            if (gg.kan.buret || maaTages(this, p, gg)) return foer.call(this, navn, pt);
            /* Et glas maa man altid kigge i */
            if (gg.kan.holder && !gg.kan.pulver) this.vaelg(navn);
            if (alle(p).some(function (y) { return y.maal === gg || y.peg === gg; })) { this.besked(naeste(p)); return false; }
            return nej(this, gg, p);
        };
    });
    function hane(foer, naar) {
        return function (bu, aaben) {
            var p = naar && !naar(bu, aaben) ? null : S.plan(this);
            if (p && !p.hane) { this.besked(T.ingenHane + " " + naeste(p), "advarsel"); return false; }
            return foer.apply(this, arguments);
        };
    }
    omkring("haneNed", function (foer) { return hane(foer); });
    omkring("buretDraabe", function (foer) { return hane(foer); });
    omkring("buretHane", function (foer) { return hane(foer, function (bu, aaben) { return aaben === undefined ? !bu.taendt : !!aaben; }); });

    /* Det, der svaever og ikke skal bruges mere, gaar hjem af sig selv, saa
       hverken flasken eller feltet Fyld op til staar i vejen for det naeste */
    omkring("opdater", function (foer) {
        return function (dt) {
            foer.call(this, dt);
            var p = S.plan(this), sv = p && this.svaevende();
            if (!sv || this.baerer || this.koer.igang() || alle(p).some(function (x) { return x.tag === sv; })) return;
            if (this.klar === sv.navn) this.klar = null;
            if (sv.kan.pulver || sv.kan.pipette || (sv.spec && sv.spec.bliverPaa)) { this.stilSvaevendeNed(); return; }
            sv.svaev = null;
            this.koer.start([NK.Koer.hjemTil(sv, 0.6, 30)], "hjem");
        };
    });

    /* ----- Nedtoningen ----------------------------------------------------- */
    var SVAG = 0.3;
    function bruges(b, p, gg) {
        if (gg === b.baerer || gg.svaev || gg.autoFor || b.koer.flytter(gg) || gg.kan.ting || gg.kan.lup) return true;
        if (gg.kan.papir && b.pytter.length > 0) return true;
        if (p.ryst && p.ryst.gg === gg) return true;
        if (b.g.buret && M.glas && /^(fyld|spids|start|titrer|slut)/.test(p.trin) && (gg === b.g.buret || gg === M.glas(b) || gg.kan.omroerer)) return true;
        if (p.vent && p.vent.gg === gg) return true;
        if (alle(p).some(function (x) { return x.tag === gg || x.maal === gg || x.peg === gg || x.tag.paa === gg || x.maal.paa === gg; })) return true;
        if (p.klik.some(function (x) { return x.gg === gg || x.gg.i === gg; })) return true;
        return !!gg.i && bruges(b, p, gg.i);
    }
    omkring("tegnGenstand", function (foer) {
        return function (ctx, gg, t) {
            var p = S.plan(this), maal = p && !bruges(this, p, gg) ? SVAG : 1, a = gg.toning === undefined ? maal : gg.toning;
            /* Toner over et halvt sekund. Uret er bordets */
            var dt = NK.klamp(this.tid - (gg.toningTid === undefined ? this.tid : gg.toningTid), 0, 0.1);
            gg.toningTid = this.tid;
            gg.toning = a = Math.abs(maal - a) < 0.01 ? maal : NK.mod(a, maal, 7, dt);
            if (a >= 1) return foer.call(this, ctx, gg, t);
            ctx.save();
            ctx.globalAlpha = a;
            foer.call(this, ctx, gg, t);
            ctx.restore();
        };
    });

    /* ----- Pilene og teksten (app.js spoerger her) ---------------------------- */
    /* { tag: [ting, tekst, hvor], til: [ting, tekst, hvor, ned], felt: tekst, ring: tekst, hane: tekst }. Der er kun
       én pil ad gangen: foerst den ting, der skal tages, og saa stedet */
    S.pile = function (b) {
        var p = S.plan(b), x = p && p.par[0], y, sv;
        if (!p) return null;
        if (b.baerer) return x && b.baerer === x.tag ? { til: [x.peg || x.maal, x.tekst, x.hvor, x.ned], maal: x.maal } : {};
        if (x) {
            sv = (x.tag.svaev && x.tag.svaev.maal === x.maal) || (x.maal.kan.hane && x.tag.vedHane === x.maal);
            if (sv && b.fyldOpNu && b.fyldOpNu()) return { felt: x.skriv || (x.mL ? udfyld(T.skriv, { mL: String(x.mL) }) : T.skrivFrit) };
            if (b.klar === x.tag.navn) return { til: [x.peg || x.maal, x.tekst, x.hvor, x.ned] };
            /* Den haenger over maalet, og der skal mere i: ringen ved siden af giver det */
            return sv && b.svaevRing() ? { ring: T.mere } : { tag: [x.tag, traek(x)] };
        }
        if ((y = p.klik[0])) return { til: [y.gg, y.tekst, y.hvor] };
        if (p.vent) return { til: [p.vent.gg, p.vent.tekst] };
        if (p.ryst) return { til: [p.ryst.gg, p.ryst.tekst] };
        if (p.haneAaben && b.g.buret.taendt) return { hane: p.haneAaben };
        if (p.hanetekst && !b.g.buret.taendt && !b.haneHoldt) return { hane: p.hanetekst };
        return {};
    };
    S.tekst = function (b) { var p = S.plan(b); return p && p.tekst || null; };

    /* ----- Knapperne i vejledningen ------------------------------------------- */
    S.start = function (s, efter) {
        var kort = NK.el("forloeb-kort"), e = document.createElement("div");
        e.className = "tilstand"; e.id = "tilstand";
        e.setAttribute("role", "group"); e.setAttribute("aria-label", T.gruppe);
        ["sikker", "frit"].forEach(function (n) {
            var k = document.createElement("button");
            k.type = "button"; k.id = "tilstand-" + n; k.textContent = T[n]; k.title = T[n + "Titel"];
            k.addEventListener("click", function () {
                if (til === (n === "sikker")) return;
                S.saet(n === "sikker"); vis();
                s.bord().klar = null;
                s.besked(T[n + "Titel"], "info", 5);
                efter();
            });
            e.appendChild(k);
        });
        kort.insertBefore(e, kort.children[1]);
        function vis() { ["sikker", "frit"].forEach(function (n) { NK.el("tilstand-" + n).setAttribute("aria-pressed", String(til === (n === "sikker"))); }); }
        vis();
    };
}());
