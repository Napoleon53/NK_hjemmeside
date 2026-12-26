/* =====================================================================
   app.js - forsoegets side

   Skallen (tegneloekke, panel, zoomboble, lyd, intro, rundvisning,
   noter, forloebskort og Start forfra) ligger i
   ../../laboratoriet/js/side.js. Her staar kun det, der er saerligt for
   titreringen: feltet under trinnet, stopuret,
   resultatskemaet, journalen og titrerkurven.
   ===================================================================== */
(function () {
    "use strict";
    var NK = window.NK, B = NK.Beholder, M = NK.MAALING, R = NK.REGN, K = NK.KURVE, T = NK.TEKST, TK = T.knapper, SP = NK.SPRING, SI = NK.SIKKER || {};
    var side = null, vist = { felt: null, fejl: "", del: "" }, sikker = null;

    function el(id) { return NK.el(id); }
    function skjul(id, ja) { var e = el(id); if (e && e.hidden !== !!ja) e.hidden = !!ja; }
    function skriv(id, t) { var e = el(id); if (e && e.textContent !== t) e.textContent = t; }
    function fri() { return !(NK.Rundvisning.aktiv() || document.querySelector(".overlay.vis")); }

    /* Navnet fra linket: kun bogstaver, hoejst 20 tegn, altid som tekst */
    function navnFraLink() {
        var m = /[?&]navn=([^&#]*)/.exec(window.location.search), n = "";
        if (!m) return "";
        try { n = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { return ""; }
        return n.replace(/[^\p{L}]/gu, "").slice(0, 20);
    }

    /* ----- Kortet Vejledning ------------------------------------------------ */
    function skjult(x) { return SP.skjult(x) || (!!x.ekstra && !M.ekstra(x.ekstra)) || (!!x.udgave && (x.udgave === "fortyndet") !== M.fortyndet()) || (/^[be][12]v$/.test(x.felt || "") && M.fraNul(x.felt.slice(0, 2))); }
    /* Del 1 og Del 2: den aktuelle er fremhaevet, og de faerdige
       har flueben */
    function visDelbar(s, af) {
        var h = NK.FORMAAL.DELE.map(function (d) {
            var gjort = d !== af && s.forloeb.trin.every(function (x) { return x.afsnit !== d || skjult(x) || s.forloeb.erGjort(x.id); });
            if (SP.er() && d === NK.FORMAAL.DELE[0]) return '<li class="sprunget" title="' + T.delbar[d] + " er " + T.spring.del + '">' + T.delbar[d] + '<span class="skjult-tekst"> ' + T.spring.del + "</span></li>";
            return "<li" + (d === af ? ' class="nu" aria-current="step"' : gjort ? ' class="gjort"' : "") + ">" + T.delbar[d] +
                (gjort ? '<span class="skjult-tekst"> ' + T.delbar.faerdig + "</span>" : "") + "</li>";
        }).join(""), e = el("delbar");
        if (e.dataset.sidst !== h) { e.dataset.sidst = h; e.innerHTML = h; }
    }
    /* Fra udfoerelse til beregning i samme del: en rolig toning og én linje
       paa scenen */
    function visSkift(s, af, del) {
        var skift = !!af && vist.del === af + "-udfoerelse" && del === "beregning", e = el("forloeb-dele");
        vist.del = af ? af + "-" + del : "";
        if (del !== "beregning") e.classList.remove("skiftet");
        if (!skift) return;
        e.classList.add("skiftet");
        el("skema-kort").open = true;
        s.besked(T.nuBeregning, "god", 4.5);
    }
    function visTrin(s) {
        var med = s.forloeb.trin.filter(function (x) { return !skjult(x); });
        skriv("forloeb-taeller", med.filter(function (x) { return s.forloeb.erGjort(x.id); }).length + "/" + med.length);
        var t = s.forloeb.nuTrin(), af = t ? t.afsnit : null;
        skriv("forloeb-afsnit", af ? T.afsnit[af] : "");
        skjul("forloeb-afsnit", !af);
        /* Listen viser kun trinnene i det afsnit, eleven er i */
        var li = el("forloeb-liste").children;
        var del = t ? t.del || "udfoerelse" : null, sidst = null;
        s.forloeb.trin.forEach(function (x, i) {
            if (!li[i]) return;
            li[i].hidden = (!!af && x.afsnit !== af) || skjult(x);
            if (skjult(x)) return;
            var d = x.afsnit + (x.del || "udfoerelse");
            if (d !== sidst) li[i].dataset.del = T.dele[x.del || "udfoerelse"];
            sidst = d;
        });
        visDelbar(s, af);
        visSkift(s, af, del);
        NK.FORMAAL.puls(af, fri());
        skjul("forloeb-dele", !del);
        el("panel").classList.toggle("beregner", del === "beregning");
        ["udfoerelse", "beregning"].forEach(function (d) {
            skriv("del-" + d, T.dele[d]);
            el("del-" + d).classList.toggle("nu", d === del);
        });
        el("trin-kort").hidden = !af;
        skjul("journalknap2", !(t && /^(regn|aflaes)/.test(t.id)));
        var kan = kanTilvaelge(t), id0 = t ? t.id : "";
        skjul("ekstraknap", !kan);
        skjul("del2knap", !SP.kan(s));
        skriv("del2knap", SP.knaptekst());
        /* Sikker vejledning: et trin med flere led siger ét ad gangen */
        var led = t && SI.findes ? SI.tekst(s.bord()) : null;
        if (t && SI.findes) skriv("forloeb-tekst", led || t.tekst);
        if (id0 === "fyldE" && SP.er() && !led) skriv("forloeb-tekst", T.spring.fyldE);
        /* Kurven mangler et stykke, og portionen kan ikke bruges */
        if (/^(skylK|elektrode|titrer3)$/.test(id0) && !led && K.spildt(s.bord())) skriv("forloeb-tekst", T.kurve.spildt);
        skjul("hintknap", !t || !!led);
        NK.HINT.opdater();
        NK.TUSCH.opdater(t); NK.FORSTAA.opdater(!t);
        if (kan) skriv("ekstraknap", TK.ekstra[kan]);
        var valg = !!t && t.afsnit === "eddike" && /^(pip10|maerke|vend|fyldE|pip2|vand2|klar3)$/.test(t.id) && M.kanSkifte();
        skjul("udgaveknap", !valg);
        if (valg) skriv("udgaveknap", TK[M.fortyndet() ? "direkte" : "fortynd"]);
        var id = t && t.felt ? t.felt : null;
        /* Titreringen er i gang, men et tal fra foer den mangler */
        if (id && /^[be][12][ms]$/.test(id) && M.TILSTAND["begyndt_" + id.slice(0, 2)]) skriv("forloeb-tekst", T.husk.mangler);
        skjul("svar", !id);
        if (id && id !== vist.felt) {
            var f = T.felter[id];
            skriv("svar-spm", f.spm); skriv("svar-enhed", f.enhed); skriv("svar-eks", f.eks + (f.enhed ? " " + f.enhed : ""));
            el("svar-felt").value = ""; el("svar-felt").setAttribute("aria-label", f.spm);
            fejl("");
            /* Skal buretten aflaeses, viser forstoerrelsen skalaen */
            if (laesesPaaBuret(id) && !s.bord().baerer) s.bord().vaelg("buret");
        }
        vist.felt = id;
    }
    /* Fortynding eller ej: med knappen, eller fordi eleven bare goer det */
    function skift(s, ja) {
        if (!M.saetFortyndet(ja, s.forloeb)) return;
        vist.felt = null;
        s.besked(T.udgave[ja ? "fortyndet" : "direkte"], "info", 4);
        opdaterAlt(s);
    }
    /* Under beregningerne kan titreringen gentages, hvis eleven vil */
    function kanTilvaelge(t) {
        if (!t || t.del !== "beregning") return null;
        var k = t.afsnit === "naoh" ? "b" : t.afsnit === "eddike" ? "e" : null;
        return k && !M.ekstra(k) && M.har(k === "e" ? "e1v" : "b1e") ? k : null;
    }
    /* ----- Et trin er gjort rigtigt: et stort groent flueben dér, hvor det
       skete, med en linje om hvad. Trin, der var gjort, foer siden blev
       aabnet, tæller ikke, og kommer flere paa én gang, vises det sidste. */
    var kendt = null, rigtigtUr = null;
    function visRigtigt(s) {
        var nye = [], G = {};
        s.forloeb.trin.forEach(function (x) {
            if (!s.forloeb.erGjort(x.id)) return;
            G[x.id] = true;
            /* Et tal, bordet selv har skrevet, er ikke elevens */
            if (kendt && !kendt[x.id] && !skjult(x) && !(M.TILSTAND.auto || {})[x.felt]) nye.push(x);
        });
        kendt = G;
        var x = nye.pop(), t = x && (T.rigtigt[x.id] || (laesesPaaBuret(x.felt) ? T.rigtigt.aflaest : null));
        /* Kortet om naeste del siger det selv */
        if (!t || NK.FORMAAL.aaben()) return;
        var e = el("rigtigt"), sted = stedPaaScenen(s, t[1]);
        skriv("rigtigt-tekst", t[0]);
        e.classList.remove("vis");
        void e.offsetWidth;
        e.style.left = NK.klamp(sted.x, e.offsetWidth / 2 + 10, el("scene").clientWidth - e.offsetWidth / 2 - 10) + "px";
        e.style.top = Math.max(sted.y, 90) + "px";
        var kort = SI.findes && SI.til();
        e.classList.toggle("kort", !!kort);
        e.classList.add("vis");
        el("forloeb-kort").classList.remove("blinkgroen");
        void el("forloeb-kort").offsetWidth;
        el("forloeb-kort").classList.add("blinkgroen");
        if (NK.Lyd) NK.Lyd.succes();
        window.clearTimeout(rigtigtUr);
        rigtigtUr = window.setTimeout(function () { e.classList.remove("vis"); el("forloeb-kort").classList.remove("blinkgroen"); }, kort ? 1500 : 2600);
    }
    /* Et sted paa bordet i pixels: boblen, glasset under buretten, en ting
       eller midt paa scenen */
    function stedPaaScenen(s, navn) {
        var b = s.bord(), sk = NK.Scene.skala(b.laerred.b, b.laerred.h), v = NK.BORD_VALG.boble, gg = navn === "glas" ? M.glas(b) : b.g[navn], r;
        if (navn === "glas" && (!gg || gg === b.g.affald)) gg = b.valgtBeholder() || b.g.kolbe1;
        if (navn === "boble") r = { x: v.x, y: v.y };
        else if (gg) { r = b.rekt(gg, 0); r = { x: r.x + r.b / 2, y: gg === b.g.buret ? r.y + 90 : r.y - 24 }; }
        else r = { x: NK.BORD_VALG.bredde / 2, y: NK.BORD_VALG.hoejde * 0.42 };
        return { x: sk.dx + r.x * sk.s, y: sk.dy + r.y * sk.s };
    }

    /* ----- Pilene: den ene siger, hvad der skal tages, og den anden, hvor
       det skal hen. De kommer ved haeldningerne og skylningen og ved
       omroereren ------------------------------------------------------------- */
    function visPil(s) {
        var b = s.bord(), g = b.g, t = s.forloeb.nuTrin(), id = t ? t.id : "", til = null, tag = null, k, P = T.pil, sp = SI.findes ? SI.plan(b) : null, f, felt = null, hane = null, ring = null;
        /* Sikker vejledning har sin egen plan (sikker.js) */
        if (SI.findes && sikkerSidst !== (sp ? sp.trin + "|" + (sp.tekst || "") : "")) {
            sikkerSidst = sp ? sp.trin + "|" + (sp.tekst || "") : "";
            s.opdaterForloeb();
        }
        if (sp) {
            b.ventetMaal = null;
            /* Pilen venter, til det groenne flueben er vaek */
            if (fri() && !b.koer.igang() && !NK.FORMAAL.aaben() && (b.baerer || !el("rigtigt").classList.contains("vis"))) {
                f = SI.pile(b);
                tag = f.tag; til = f.til; felt = f.felt; hane = f.hane; ring = f.ring;
                b.ventetMaal = f.maal || null;
            }
        } else if (fri() && !b.koer.igang() && !NK.FORMAAL.aaben()) {
            /* Kolben med den portion, der er ved at blive gjort klar */
            var portion = M.kolber(b).filter(function (c) { return M.benz(c) > 1000 && M.titrant(c) < 0.03; })[0];
            if (id === "portion1" && M.benz(g.baad) > 1000) { tag = g.baad; til = [g.kolbe1, P.haeld]; }
            else if (id === "skyl1") { tag = g.ethanol; til = [g.baad, P.sproejt]; }
            else if (id === "skylv1" && B.volumen(g.baad) > 0.05) { tag = g.baad; til = [portion || g.kolbe1, P.skyl]; }
            else if (/^skyl[74K]$/.test(id)) { tag = g.vand; til = [g.phmeter, P.elektrode, 0, 46]; }
            else if (/^kal[74]$/.test(id) && g.phmeter.i !== g["puffer" + id.slice(3)]) { tag = g.phmeter; til = [g["puffer" + id.slice(3)], P.ned]; }
            else if (id === "elektrode" && M.glas(b)) { tag = g.phmeter; if (b.baerer === tag) til = [M.glas(b), P.ned]; }
            if (!til && !b.baerer) {
                if (id === "oploes1" || id === "klar2") k = portion && B.volumen(portion) > 30 ? portion : null;
                else if (id === "klar3" || id === "klar4") k = M.kolber(b).filter(function (c) {
                    return M.portionOk(c) && M.titrant(c) < 0.03 && B.volumen(c) > 15 && M.indikator(c) > 2.5;
                })[0];
                if (k && M.glas(b) !== k) til = [g.roerer, P.stil.replace("{glas}", k.titel)];
                else if (!g.roerer.omroerer && ((k && id === "oploes1") || /^(start|titrer)[1-4]$/.test(id)) && M.kolonne(b)) til = [g.roerer, P.taend, 0.72];
            }
            b.ventetMaal = til && tag && b.baerer === tag ? til[0] : null;
            /* Baeres noget andet, er pilen i vejen */
            if (tag && b.baerer && b.baerer !== tag) tag = til = null;
            if (b.baerer) tag = null;
        }
        stilPil(b, "pegepil", til && til[0], til && til[1], til && til[2], til && til[3]);
        if (sp) stilPil(b, "tagpil", tag && tag[0], tag && tag[1]);
        else stilPil(b, "tagpil", tag, tag && P.tag.replace("{glas}", tag === g.vand ? P.vand : tag === g.phmeter ? (id === "elektrode" ? P.kolbe : P.phmeter) : tag.titel));
        if (felt) feltPil(felt);
        if (hane) hanePil(b, hane);
        if (ring) ringPil(b, ring);
    }
    var sikkerSidst = "";
    /* Pilen over feltet Fyld op til, og pilen ved burettens hane */
    function pilVed(x, y, tekst) {
        var e = el("pegepil");
        skriv("pegepil-tekst", tekst);
        e.hidden = false;
        var x2 = NK.klamp(x, e.offsetWidth / 2 + 8, el("scene").clientWidth - e.offsetWidth / 2 - 8);
        e.style.left = x2 + "px"; e.style.top = y + "px";
        e.lastElementChild.style.marginLeft = 2 * (x - x2) + "px";
    }
    function feltPil(tekst) {
        var f = el("fyldop");
        if (f && !f.hidden) pilVed(f.offsetLeft + f.offsetWidth / 2, f.offsetTop - 4, tekst);
    }
    function ringPil(b, tekst) {
        var r = b.svaevRing(), sk = NK.Scene.skala(b.laerred.b, b.laerred.h);
        if (r) pilVed(sk.dx + r.x * sk.s, sk.dy + (r.y - r.r - 3) * sk.s, tekst);
    }
    function hanePil(b, tekst) {
        var bu = b.g.buret, t = bu.type, sk = NK.Scene.skala(b.laerred.b, b.laerred.h), v = NK.tilVerden(bu.p, bu.anker, t.ror.x + 7, t.ror.bund - 2);
        pilVed(sk.dx + v.x * sk.s, sk.dy + v.y * sk.s, tekst);
    }
    function stilPil(b, id, gg, tekst, hvor, ned) {
        if (gg) {
            var e = el(id), sk = NK.Scene.skala(b.laerred.b, b.laerred.h), r = b.rekt(gg, 0), top = r.y;
            /* Pilen skal ramme glassets aabning og ikke luften over den */
            if (gg.kan.holder && !gg.kan.flaske && !gg.kan.sproejter) top = B.aabning(gg).y;
            skriv(id + "-tekst", tekst);
            /* Teksten holder sig inde paa scenen, og pilen bliver over glasset */
            e.hidden = false;
            var x = sk.dx + (r.x + r.b * (hvor || 0.5)) * sk.s, x2 = NK.klamp(x, e.offsetWidth / 2 + 8, el("scene").clientWidth - e.offsetWidth / 2 - 8);
            e.style.left = x2 + "px";
            e.lastElementChild.style.marginLeft = 2 * (x - x2) + "px";
            e.style.top = sk.dy + (top + (hvor ? 2 : -6) + (ned || 0)) * sk.s + "px";
        }
        skjul(id, !gg);
    }
    function fejl(t) { skriv("svar-hint", t); skjul("svar-hint", !t); }

    function indsend(s) {
        var id = vist.felt;
        if (!id) return;
        s.bord().vaelg && laesesPaaBuret(id) && s.bord().vaelg("buret");
        var r = M.noter(id, el("svar-felt").value, s.bord());
        if (r.fejl) { fejl(r.fejl); return; }
        opdaterAlt(s);
        visTrin(s);
        if (r.forbrug) s.besked(T.maaling.fraNul.replace("{v}", r.forbrug) + (/beregning$/.test(vist.del) ? " " + T.maaling.nuBeregning : ""), "god", 6);
        if (vist.felt && !el("svar").hidden && !laesesPaaBuret(vist.felt)) el("svar-felt").focus({ preventScroll: true });
    }
    /* ----- Paamindelsen, naar et maaleresultat mangler at blive skrevet ned ----
       Den staar over forstoerrelsen, hvor den intet daekker, og viser hen til
       feltet. Den venter et halvt sekund, saa den ikke blinker. */
    var huskSiden = 0;
    function visHusk(s) {
        var e = el("husk"), b = s.bord(), h = fri() && !el("svar").hidden && !el("svar-felt").value ? M.husk(vist.felt, b) : null;
        huskSiden = h ? huskSiden + 1 : 0;
        var frem = huskSiden > 4;
        if (frem) {
            skriv("husk", h.vist ? T.husk.vist[h.slags].replace("{m}", h.vist) : T.husk[h.slags]);
            skjul("husk", false);       /* bredden kan foerst maales, naar den er fremme */
            var sk = NK.Scene.skala(b.laerred.b, b.laerred.h), v = NK.BORD_VALG.boble;
            e.style.left = Math.max(e.offsetWidth / 2 + 8, sk.dx + v.x * sk.s) + "px";
            e.style.top = sk.dy + (v.y - NK.BORD_VALG.bobleR + 14) * sk.s + "px";
        }
        skjul("husk", !frem);
        skriv("skrivned", T.husk.maerke); skjul("skrivned", !frem);
        el("svar").classList.toggle("mangler", frem);
        skjul("hentknap", !hentKolonne(b));
    }
    /* Titreringen er faerdig, men tal fra den blev ikke skrevet ned i tide */
    function hentKolonne(b) {
        var k = /^[be][12][mse]$/.test(vist.felt || "") ? vist.felt.slice(0, 2) : null;
        return k && M.kanHentes(k, b) ? k : null;
    }
    function hentTal(s) {
        var k = hentKolonne(s.bord());
        if (!k) return;
        M.hent(k);
        opdaterAlt(s); visTrin(s);
        s.besked(T.husk.hentet, "god", 5);
    }
    function laesesPaaBuret(id) { return /^[be][12][se]$/.test(id || ""); }
    function opdaterAlt(s) { s.forloeb.opdater(); s.opdaterForloeb(); s.opdaterPanel(); }

    /* Portionen er haeldt et forkert sted hen: dens tal slettes */
    function tabt(s) {
        var k = M.tabt(s.bord()), b = s.bord(), G = s.forloeb.gjort;
        /* Maalekolben er toemt, foer der er pipetteret fra den: eddiken skal i igen */
        if (!k && M.fortyndet() && G.pip10 && !M.over("e1") && !b.koer.igang() && !b.baerer && B.volumen(b.g.maalekolbe) < 0.3 && !b.g.pipette25.last && !b.g.pipette10.last &&
            !M.kolber(b).some(function (c) { return M.eddike(c) > 500; })) {
            ["pip10", "maerke", "vend"].forEach(function (id) { delete G[id]; });
            opdaterAlt(s);
        }
        if (!k) return;
        M.sletKolonne(k, s.forloeb);
        vist.felt = null;
        s.besked(T.maaling[k.charAt(0) === "b" ? "tabtBenz" : "tabtEddike"], "advarsel");
        opdaterAlt(s);
    }

    /* ----- Resultatskemaet: som paa papiret ---------------------------------- */
    function skema(medKnapper) {
        var S = T.skema, EB = M.ekstra("b"), EE = M.ekstra("e"),
            UDEN = !!SP.er() && !M.har("b1e"), K4 = (UDEN ? [] : ["b1"]).concat(EB ? ["b2"] : [], ["e1"], EE ? ["e2"] : []);
        function v(id) { return M.POSTER[id] ? M.POSTER[id].tekst : ""; }
        function raekke(navn, x) {
            /* Den foerste titrering af eddike har kun forbruget, aflaest paa kurven */
            if (x !== "v" && K4.join() === "e1") return "";
            return "<tr><th>" + navn + "</th>" + K4.map(function (k) {
                return (x === "m" && k.charAt(0) === "e") || (k === "e1" && x !== "v") ? '<td class="ikke"></td>' : '<td data-post="' + k + x + '">' + v(k + x) + "</td>";
            }).join("") + "</tr>";
        }
        var h = '<table class="resultatskema"><tr><td></td>' + (UDEN ? "" : '<th colspan="' + (EB ? 2 : 1) + '">' + S.benz + '</th>') + '<th colspan="' + (EE ? 2 : 1) + '">' + S.edd + "</th></tr>" +
            (EB || EE ? "<tr><td></td>" + K4.map(function (k) { return "<th>" + (k.charAt(1) === "1" ? S.t1 : S.t2) + "</th>"; }).join("") + "</tr>" : "") +
            (UDEN ? "" : raekke(S.m, "m")) + raekke(S.s, "s") + raekke(S.e, "e") + raekke(S.v, "v");
        if (medKnapper) h += '<tr class="omraekke"><td></td>' + K4.map(function (k) { return "<td>" + (M.har(k + "s") || M.har(k + "m") || (k === "e1" && M.naaet(k)) ? omknap(k) : "") + "</td>"; }).join("") + "</tr>";
        h += '</table><table class="resultatskema lille">' + (EE ? "<tr><th>" + S.gen + ' (mL)</th><td data-post="gen">' + v("gen") + "</td></tr>" : "") +
            (SP.er() ? "<tr><th>" + SP.formel() + '</th><td data-post="oplyst">' + SP.er().tekst + "</td></tr>" : "") +
            ["halv", "phalv"].map(function (id) {
                return "<tr><th>" + S[id] + '</th><td data-post="' + id + '">' + (R.har(id) ? R.SVAR[id].tekst.replace(/ ?mL/, "") : "") + "</td></tr>";
            }).join("") + "<tr><th>" + S.flaske + " (%)</th><td>" + (R.har("flaske") ? R.SVAR.flaske.tekst.replace(/ ?%/, "") : "") + "</td></tr></table>";
        return h;
    }
    function omknap(k) {
        var navn = T.kolonner[k];
        return '<button class="knap lilleknap" type="button" data-om="' + k + '" aria-label="' + TK.omLabel.replace("{navn}", navn) + '" title="' + TK.omLabel.replace("{navn}", navn) + '">' +
            (sikker === k ? TK.sikker : TK.om) + "</button>";
    }
    function visSkema() {
        var h = skema(true), e = el("skema");
        if (e.dataset.sidst !== h) { e.dataset.sidst = h; e.innerHTML = h; }
    }
    function lavOm(k) {
        if (sikker !== k) {
            sikker = k; visSkema();
            window.setTimeout(function () { if (sikker === k) { sikker = null; visSkema(); } }, 4000);
            return;
        }
        sikker = null;
        M.sletKolonne(k, side.forloeb);
        vist.felt = null;
        side.besked(T.maaling.slettet.replace("{navn}", T.kolonner[k]));
        opdaterAlt(side);
    }

    /* ----- Journalen ------------------------------------------------------------ */
    function visJournal() {
        el("journal-skema").innerHTML = skema(false);
        R.vis(el("regnestykker"), function () { el("journal-skema").innerHTML = skema(false); opdaterAlt(side); });
    }
    function aabnJournal() {
        side.lukOverlay && side.lukOverlay();
        if (M.hentAlt()) { vist.felt = null; opdaterAlt(side); }
        el("journal").classList.add("vis");      /* foer kurven tegnes, saa den kender sin bredde */
        visJournal();
        var aktiv = el("regnestykker").querySelector(".aktiv");
        if (aktiv) aktiv.scrollIntoView({ block: "center" });
        else el("journal").firstElementChild.scrollTop = 0;
        el("journal-luk").focus({ preventScroll: true });
    }
    function lukJournal() { el("journal").classList.remove("vis"); opdaterAlt(side); }

    /* ----- Knapperne og noterne i panelet ------------------------------------------ */
    function panel(s) {
        var b = s.bord(), u = M.ur, g = b.g;
        /* Er buretten valgt, viser forstoerrelsen det hele */
        skjul("glas-kort", b.valgt === "buret");
        var k = M.aktiv(), t = "";
        if (k && M.TILSTAND["omslag_" + k]) t = T.stopur.faerdig;
        else if (k && u.siden !== null) t = T.stopur.gaar.replace("{s}", Math.floor(u.sek));
        else if (k && u.forsvandt) t = T.stopur.vaek;
        skriv("stopur", t); skjul("stopur", !t);
        var prop = b.liste.some(function (x) { return x.kan.prop && x.i === g.maalekolbe; });
        skjul("vendknap", !(prop && B.volumen(g.maalekolbe) > 1 && !(g.maalekolbe.blandetV > 20)));
        var c = g.phmeter.i, p = c && c.spec && c.spec.puffer;
        skjul("kalknap", !(p && b.phRolig(g.phmeter) && !g.phmeter.kal[p < 5.5 ? "p4" : "p7"]));
        visSkema();
        visKurve(s);
    }
    /* Kurven kommer frem, naar elektroden er i kolben, og bliver staaende */
    function visKurve(s) {
        var b = s.bord(), t = s.forloeb.nuTrin(), frem = K.DATA.punkter.length > 0 || K.iKolben(b);
        skjul("kurve-kort", !frem);
        /* Under titreringen staar den lige under vejledningen */
        el("panel").classList.toggle("kurven", frem && !!t && /^(titrer3|aflaes3|regnp)$/.test(t.id));
        if (!frem) return;
        var tx = K.tekst(b);
        skriv("kurve-tekst", tx); skjul("kurve-tekst", !tx);
        skriv("kurve-nu", K.nu());
    }

    /* Der sidder altid lidt benzoesyre tilbage i vejebaaden, naar den er
       haeldt ud toer. Den skylles med ned i kolben. */
    function restIBaad(bord, til) {
        var o = B.samlet(til), har = o.n["benzoesyre(s)"] || 0, baad = bord.g.baad;
        if (!baad.indhold || har < 300) return;
        var rest = Math.min(har * 0.05, 35 + Math.random() * 45);
        til.indhold.n["benzoesyre(s)"] -= rest;
        baad.indhold.n["benzoesyre(s)"] = (baad.indhold.n["benzoesyre(s)"] || 0) + rest;
    }

    /* Kortene i panelet kan foldes; valget huskes */
    function folder() {
        var gemt = {};
        try { gemt = JSON.parse(window.localStorage.getItem("nk-kemiol1-fold")) || {}; } catch (e) { /* uden lager */ }
        ["glas-kort", "trin-kort", "skema-kort"].forEach(function (id) {
            var e = el(id);
            if (id in gemt) e.open = gemt[id];
            e.querySelector("summary").addEventListener("click", function () {
                gemt[id] = !e.open;
                try { window.localStorage.setItem("nk-kemiol1-fold", JSON.stringify(gemt)); } catch (x) { /* uden lager */ }
            });
        });
    }
    /* Med ?klar i linket er begge titreringer maalt, og journalen staar aaben */
    function maaltPaaForhaand(s) {
        var F = NK.FLASKER, m = 0.176;
        function p(id, x, d) { POST[id] = { tal: M.rund(x, d), tekst: M.komma(x, d) }; }
        var POST = M.POSTER;
        p("b1m", m, 3); p("b1s", 0, 1); p("b1e", m / 122.12 / F.c * 1000, 1);
        POST.b1v = POST.b1e;
        M.TILSTAND.omslag_b1 = M.TILSTAND.omslag_e1 = true;
        M.TILSTAND.fortynd = false; NK.saetUdgave(false);
        /* Kurven regnes af ladningsbalancen for eddikesyre med pKs 4,76 */
        K.DATA.k = "e1"; K.DATA.punkter = [];
        for (var x = 0; x <= 20.2; x += 0.1) {
            var V = 27 + x, C = 2 * F.eddikeMM() / 1000 / V, na = F.c * x / V, lo = 0, hi = 14;
            for (var i = 0; i < 40; i++) { var q = (lo + hi) / 2, h = Math.pow(10, -q); if (na + h - 1e-14 / h - C * 1.738e-5 / (1.738e-5 + h) > 0) lo = q; else hi = q; }
            K.DATA.punkter.push({ x: M.rund(x, 2), y: M.rund(lo, 2) });
        }
        ["naoh", "eddike"].forEach(function (d) { M.TILSTAND["formaal_" + d] = true; });
        s.forloeb.trin.forEach(function (x) { if (x.del !== "beregning") s.forloeb.gjort[x.id] = true; });
        window.setTimeout(aabnJournal, 0);
    }

    NK.Side.start({
        navn: "kemiol1",
        forfraHold: 1000,           /* Start forfra skal holdes nede i 1 sekund */
        introPaaKnap: true,         /* kortet om formaalet kommer i stedet */
        opstilling: NK.OPSTILLING,
        valg: NK.BORD_VALG,
        tekster: T,
        tomTekst: T["glas-tom-start"],
        forloeb: NK.FORLOEB,
        historik: ["spild", "voldsom", "affald", "forurenet"],
        historie: { poster: M.POSTER, tilstand: M.TILSTAND, regn: R.SVAR, kurve: K.DATA },

        /* Mellemrum er hanen (keyup i efterStart), D giver en draabe, J
           aabner journalen */
        tast: function (e) {
            var k = (e.key || "").toLowerCase();
            if (k === "d") { this.draabe(); return true; }
            if (k === " ") { if (!e.repeat && fri()) this.bord().haneNed(this.bord().g.buret); return true; }
            if (k === "j" && fri()) { aabnJournal(); return true; }
            return false;
        },

        vedHaendelse: function (type, data) {
            var b = this.bord();
            if (type === "fast" && data && data.fra === b.g.baad && data.til && data.til.kan.holder) restIBaad(b, data.til);
            if (type === "pipetteFyldt" && data.ublandet) this.besked(T.ublandet, "advarsel");
            if (type === "pipetteret" && data.fra === "eddike") {
                if (data.til === b.g.maalekolbe) skift(this, true);
                else if (M.kolber(b).indexOf(data.til) >= 0 && data.mL < 5) skift(this, false);
            }
            /* Titreringen er i gang: forstoerrelsen viser kolben */
            if (type === "buretHane" && data && data.aaben && (M.aktiv() || K.iKolben(b))) {
                var under = M.glas(b);
                if (under) b.vaelg(under.navn);
            }
            if (/^(buretHane|hanefart|spidsFyldt|kalibreret|maalt|vendt|proppet|prop_af|omroering|elektrodeSkyllet)$/.test(type)) this.opdaterPanel();
        },

        vedAendring: function (grund) {
            if (grund !== "nulstil") return;
            var b = this.bord();
            M.nulstil(); R.nulstil(); K.nulstil();
            NK.FLASKER.nye();
            b.g.naoh.indhold = NK.Stof.lav(NK.FLASKER.naoh());
            b.g.eddike.indhold = NK.Stof.lav(NK.FLASKER.eddike());
            NK.OPSTILLING.forEach(function (x) {
                if (x.navn === "naoh") x.indhold = NK.FLASKER.naoh();
                if (x.navn === "eddike") x.indhold = NK.FLASKER.eddike();
            });
            if (NK.KemichaelFormelt) NK.KemichaelFormelt.nulstil();
            vist.felt = null; vist.del = ""; M.ur.forsvandt = false;
            NK.FORMAAL.nulstil();
        },

        signatur: function (s) {
            var b = s.bord(), bu = b.g.buret, ph = b.g.phmeter;
            return [bu.taendt, bu.luft > 0, B.volumen(bu) < 0.001, M.ur.siden === null ? "" : Math.floor(M.ur.sek), M.ur.forsvandt,
                b.valgt === "buret", Object.keys(M.TILSTAND).length, Object.keys(M.POSTER).length, Object.keys(R.SVAR).length, ph.i ? ph.i.navn + b.phRolig(ph) : "",
                b.g.maalekolbe.blandetV > 20, K.DATA.punkter.length, K.iKolben(b) ? K.tekst(b) : "", K.spildt(b)].join("|");
        },

        panel: panel,
        graf: function () { return K.graf(); },

        efterStart: function (s) {
            side = s;
            M.tabtPuls = function () { tabt(s); };
            NK.HINT.start(s);
            var grund = s.opdaterForloeb;
            s.opdaterForloeb = function () { grund.call(s); visTrin(s); visRigtigt(s); };
            function buret(fn) { return function () { if (!fri()) return; fn(s.bord(), s.bord().g.buret); s.opdaterPanel(); }; }
            s.draabe = buret(function (b, bu) { b.buretDraabe(bu); });
            klik("hentknap", function () { hentTal(s); });
            klik("husk", function () { el("svar-felt").focus(); });
            document.addEventListener("keyup", function (e) { if (e.key === " " && s.bord().haneSlip()) e.preventDefault(); });
            window.addEventListener("blur", function () { s.bord().haneSlip(); });
            function klik(id, fn) { el(id).addEventListener("click", fn); }
            klik("vendknap", function () { s.bord().vendKolbe(s.bord().g.maalekolbe, 10); s.opdaterPanel(); });
            klik("kalknap", function () { s.bord().kalibrer(s.bord().g.phmeter); opdaterAlt(s); });
            function tilDel2() {
                if (SP.klik(s, function () { visTrin(s); NK.FORMAAL.vis(); })) { vist.felt = null; opdaterAlt(s); }
            }
            klik("del2knap", tilDel2); klik("formaal-del2knap", tilDel2);
            klik("ekstraknap", function () {
                var k = kanTilvaelge(s.forloeb.nuTrin());
                if (k) { M.tilvaelg(k, s.forloeb); vist.felt = null; opdaterAlt(s); }
            });
            klik("udgaveknap", function () { skift(s, !M.fortyndet()); });
            /* Skyllevaesken vejer med */
            s.bord().regel = function (gg, c) {
                return c === this.g.baad && B.volumen(c) > 0.05 && (gg.kan.pulver || (gg.kan.spatel && gg.last)) ? T.vaadBaad : null;
            };
            klik("journalknap", aabnJournal); klik("journalknap2", aabnJournal);
            klik("journal-luk", lukJournal); klik("journal-luk2", lukJournal);
            /* Journalen lukkes kun med sine knapper: ikke ved et klik ved siden
               af, ikke med en tast, og Tab bliver inde i den */
            window.addEventListener("keydown", function (e) {
                var j = el("journal");
                if (!j.classList.contains("vis")) return;
                /* Grafen, der kan zoomes, har sine egne taster */
                if (e.key !== "Tab" && e.target.closest && e.target.closest(".zoomgraf canvas")) return;
                e.stopPropagation();
                if (e.key !== "Tab") return;
                var f = Array.prototype.filter.call(j.querySelectorAll("button, input, canvas[tabindex]"), function (x) { return !x.disabled && x.offsetParent; });
                var i = f.indexOf(document.activeElement), n = f.length;
                if (!n) return;
                e.preventDefault();
                f[i < 0 ? 0 : (i + (e.shiftKey ? n - 1 : 1)) % n].focus();
            }, true);
            el("skema").addEventListener("click", function (e) { var k = e.target.closest("[data-om]"); if (k) lavOm(k.dataset.om); });
            el("svar").addEventListener("submit", function (e) { e.preventDefault(); indsend(s); });
            /* Skal buretten aflaeses, viser forstoerrelsen skalaen */
            el("svar-felt").addEventListener("focus", function () { if (laesesPaaBuret(vist.felt)) s.bord().vaelg("buret"); });

            var n = navnFraLink();
            if (n) { el("journal-navn").textContent = n; el("journal-navn").hidden = false; }

            if (M.genopret(s.forloeb)) s.besked(T.maaling.genopret, "info", 7);
            K.genopret(); folder();
            NK.TUSCH.start(s); NK.FORSTAA.start(s);
            if (SI.findes) SI.start(s, function () { sikkerSidst = null; opdaterAlt(s); });
            if (/[?&]klar\b/.test(window.location.search)) maaltPaaForhaand(s);
            NK.FORMAAL.lav(s);
            /* Mens buretten loeber, maales der saa tit, at det stejle stykke faar punkter nok */
            window.setInterval(function () { var b = s.bord(); if (b.g.buret.taendt) K.puls(b); }, 25);
            window.setInterval(function () {
                var b = s.bord(), foer = M.ur.siden, skift = M.puls(b), k = M.aktiv();
                /* Farven var der, men holdt ikke */
                if (foer !== null && M.ur.siden === null) M.ur.forsvandt = !!k && !b.g.buret.taendt && !M.TILSTAND["omslag_" + k];
                else if (M.ur.siden !== null || b.g.buret.taendt || !k) M.ur.forsvandt = false;
                if (K.puls(b)) skift = true;
                M.tabtPuls();
                visPil(s);
                if (skift) opdaterAlt(s);
                if (M.nyAuto) {
                    /* Tallet kan vaere slettet igen, fx af Start forfra */
                    if (M.har(M.nyAuto)) s.besked(T.maaling.auto.replace("{v}", M.POSTER[M.nyAuto].tekst), "god", 6);
                    M.nyAuto = null;
                }
                visHusk(s);
                /* Er journalen eller teorien lige lukket, kan kortet komme nu */
                var t = s.forloeb.nuTrin();
                NK.FORMAAL.puls(t ? t.afsnit : null, fri());
            }, 100);
            opdaterAlt(s);
        }
    });
}());
